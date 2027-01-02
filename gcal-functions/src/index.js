/* BLOCK7 구글 캘린더 연결 서버 — BLOCK7 함수(functions/)와 따로 둔 묶음(codebase: gcal)
 *
 * 하는 일은 **열쇠 맡기기** 하나뿐이다. 일정을 읽고 쓰고 합치는 일은 전부 앱이 한다.
 * ⚠️ 이 서버는 사용자 상태(users/{uid})를 절대 읽거나 쓰지 않는다 — 병합이 두 군데가 되면 깨진다.
 *
 * gcal (HTTP, asia-northeast3)
 *   POST /start  {ret, care}  (Bearer 파이어베이스 ID 토큰)  구글 동의 화면 주소를 만들어 준다
 *                       care:true 면 심방 노트(sweeter.my/care/)용 권한(drive.file)을 함께 묻는다 — 아래 CARE_SCOPES
 *   POST /fin {code,state,error}  구글이 block7.my/gcal/ 로 돌려보낸 것을 그 쪽지가 넘겨준다
 *                       → 갱신 토큰을 gcalTokens/{uid} 에 맡기고 {ret, result} (돌아갈 앱 주소)를 알려 준다
 *                       mail:true 면 교역자 로테이션(sweeter.my/rotation/, R9b)의 **메일 읽기 전용** 열쇠를 따로 받는다 — 아래 MAIL_SCOPES
 *   POST /token         (Bearer) 한 시간짜리 열쇠(access token)를 새로 받아 준다
 *   /token · /status · /off 에 {mail:true} 를 주면 메일 열쇠(gmailTokens/{uid}) 쪽을 다룬다
 *   POST /status        (Bearer) 연결됐는지 · 어느 구글 계정인지
 *   POST /off           (Bearer) 연결 끊기 — 구글에 열쇠를 돌려주고 지운다
 *
 * rotaAtt (HTTP) — 섬김 로테이션 1207-3: 부산 출석 시트에 **줄 더하기 · 방금 더한 줄 되돌리기 · 날짜 창 읽기**만 (attsheet.js · docs/rotation/att-setup.md)
 *
 * monday (HTTP) — 교역자 로테이션 R12 C: Monday 광고를 **읽기만** (monday.js · docs/rotation/monday-setup.md)
 *
 * 비밀 두 개(HB 가 Cloud Shell 에서 한 번 넣는다 — docs/gcal/setup.md):
 *   GCAL_CLIENT_ID · GCAL_CLIENT_SECRET  (구글 클라우드 '사용자 인증 정보' 의 OAuth 클라이언트)
 */
const { onRequest } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");
const crypto = require("crypto");

initializeApp();
const db = getFirestore();
const REGION = "asia-northeast3";
const { CLIENT_ID, CLIENT_SECRET } = require("./gkey");
// 붙여 넣을 때 딸려 온 빈칸·줄바꿈을 걷는다 (v26-1024 — HB 가 '401 invalid_client' 를 만났다)
const cid = () => String(CLIENT_ID.value() || "").trim();
const csec = () => String(CLIENT_SECRET.value() || "").trim();
const SCOPES = [
  "openid", "email",
  "https://www.googleapis.com/auth/calendar.calendarlist.readonly",
  "https://www.googleapis.com/auth/calendar.events",
];
// 심방 노트(sweeter.my/care/, 1106-C)가 덧붙여 묻는 권한. 열쇠는 BLOCK7 캘린더와 **한 벌**이다 —
// include_granted_scopes 로 받으므로 어느 쪽이 다시 연결해도 앞서 받은 권한이 함께 남는다.
// drive.file = HB 가 구글 파일 고르기 창에서 **고른 파일만**(심방 시트 · 심방 폼) 열 수 있다 (HB 결정 2026-11-06, '가').
//   ⚠️ 'spreadsheets' · 'drive' 처럼 모든 파일을 여는 권한으로 넓히지 말 것 — 심방 기록은 민감 정보다.
const CARE_SCOPES = ["https://www.googleapis.com/auth/drive.file"];
// 교역자 로테이션(sweeter.my/rotation/, R9b)의 '메일에서 숙소 예약 찾기' — **캘린더 · 심방 열쇠와 따로** 받고 따로 맡긴다(gmailTokens/{uid}).
//   한 벌에 섞으면 BLOCK7 · 심방 노트가 받는 열쇠까지 메일을 읽을 수 있게 된다. 그래서 include_granted_scopes 도 쓰지 않는다.
//   ⚠️ gmail.readonly(읽기만)보다 넓히지 말 것 — 보내기 · 지우기는 필요 없다.
const MAIL_SCOPES = ["openid", "email", "https://www.googleapis.com/auth/gmail.readonly"];
const APP_DEFAULT = "https://block7.my/";
// 돌아갈 주소는 BLOCK7 운영본 자리와 심방 노트 · 로테이션 · 노트앱 자리만 받는다 (아무 데로나 돌려보내는 문이 되지 않게)
const okRet = (u) => typeof u === "string" && /^https:\/\/(block7\.my|underkut\.github\.io\/block7|sweeter\.my\/(care|rotation|note))\//.test(u);
const tokDoc = (uid, mail) => db.doc(`${mail ? "gmailTokens" : "gcalTokens"}/${uid}`);
// 구글이 돌려보내는 자리는 block7.my 안에 둔다 (v26-1023-2) — 구글 '앱 게시' 는 승인된 도메인을
// HB 소유 도메인으로 요구하는데 cloudfunctions.net 은 HB 것이 아니다. 그 쪽지(gcal/index.html)가 /fin 을 부른다.
const REDIRECT_URI = "https://block7.my/gcal/";
const redirectUri = () => REDIRECT_URI;

async function uidOf(req) {
  const h = req.headers.authorization || "";
  if (!h.startsWith("Bearer ")) return null;
  try { return (await getAuth().verifyIdToken(h.slice(7))).uid; } catch (e) { return null; }
}
async function google(url, params) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params).toString(),
  });
  let j = {};
  try { j = await r.json(); } catch (e) { /* 빈 응답 */ }
  return { ok: r.ok, status: r.status, j };
}
function back(res, ret, result) {
  res.json({ ret: okRet(ret) ? ret : APP_DEFAULT, result });
}

exports.gcal = onRequest(
  { region: REGION, cors: true, secrets: [CLIENT_ID, CLIENT_SECRET] },
  async (req, res) => {
    const path = (req.path || "/").replace(/\/+$/, "") || "/";
    try {
      // ── 구글 동의 화면에서 돌아온 것 (로그인 토큰 없이 온다 → state 로 누구인지 안다)
      if (path === "/fin" && req.method === "POST") {
        const q = req.body || {};
        const st = String(q.state || "");
        const ref = st ? db.doc(`gcalStates/${st.replace(/[^a-zA-Z0-9]/g, "")}`) : null;
        const snap = ref ? await ref.get() : null;
        const s = snap && snap.exists ? snap.data() : null;
        if (ref && s) await ref.delete();
        if (!s || s.exp < Date.now()) { back(res, s && s.ret, "expired"); return; }
        if (q.error || !q.code) { back(res, s.ret, "cancel"); return; }
        const t = await google("https://oauth2.googleapis.com/token", {
          code: String(q.code), client_id: cid(), client_secret: csec(),
          redirect_uri: redirectUri(), grant_type: "authorization_code",
        });
        if (!t.ok || !t.j.refresh_token) { console.error("gcal code exchange", t.status, t.j); back(res, s.ret, "err"); return; }
        let email = "";
        try { email = JSON.parse(Buffer.from(String(t.j.id_token).split(".")[1], "base64url").toString()).email || ""; } catch (e) { /* 없어도 된다 */ }
        await tokDoc(s.uid, s.mail === true).set({ rt: t.j.refresh_token, email, at: Date.now() });
        back(res, s.ret, "ok");
        return;
      }

      if (req.method !== "POST") { res.status(405).json({ error: "POST only" }); return; }
      const uid = await uidOf(req);
      if (!uid) { res.status(401).json({ error: "no auth" }); return; }
      const mail = !!(req.body && req.body.mail === true);
      const tokRef = tokDoc(uid, mail);

      if (path === "/start") {
        const ret = okRet(req.body && req.body.ret) ? req.body.ret : APP_DEFAULT;
        const state = crypto.randomBytes(18).toString("hex");
        await db.doc(`gcalStates/${state}`).set({ uid, ret, mail, exp: Date.now() + 15 * 60e3 });
        const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
        u.search = new URLSearchParams({
          client_id: cid(), redirect_uri: redirectUri(), response_type: "code",
          scope: mail ? MAIL_SCOPES.join(" ") : SCOPES.concat(req.body && req.body.care === true ? CARE_SCOPES : []).join(" "), access_type: "offline", prompt: "consent",
          ...(mail ? {} : { include_granted_scopes: "true" }), state,
        }).toString();
        res.json({ url: u.toString(), mail });   // mail 을 돌려주는 것으로 앱이 '새 서버' 인 줄 안다 (옛 서버면 캘린더 권한을 물으니 앱이 보내지 않는다)
        return;
      }

      const snap = await tokRef.get();
      const tok = snap.exists ? snap.data() : null;

      if (path === "/status") { res.json({ connected: !!tok, email: tok ? tok.email || "" : "", note: 1 }); return; }   // note: 노트앱으로 돌려보낼 줄 아는 서버라는 표시

      if (path === "/token") {
        if (!tok) { res.status(404).json({ error: "not connected" }); return; }
        const t = await google("https://oauth2.googleapis.com/token", {
          refresh_token: tok.rt, client_id: cid(), client_secret: csec(), grant_type: "refresh_token",
        });
        if (!t.ok) {
          // 사용자가 구글 쪽에서 권한을 거둬 갔다 → 맡긴 열쇠도 버린다. 앱은 '다시 연결' 을 보여 준다
          if (t.j.error === "invalid_grant") { await tokRef.delete(); res.status(404).json({ error: "revoked" }); return; }
          console.error("gcal refresh", t.status, t.j);
          res.status(502).json({ error: "google" });
          return;
        }
        res.json({ access_token: t.j.access_token, expires_in: t.j.expires_in || 3600, email: tok.email || "", scope: t.j.scope || "" });
        return;
      }

      if (path === "/off") {
        if (tok) {
          await google("https://oauth2.googleapis.com/revoke", { token: tok.rt }).catch(() => {});
          await tokRef.delete();
        }
        res.json({ ok: true });
        return;
      }

      res.status(404).json({ error: "unknown path" });
    } catch (e) {
      console.error("gcal", path, e);
      res.status(500).json({ error: String(e.message || e) });
    }
  }
);

// 교역자 로테이션 R12 C — Monday 광고 읽기 (같은 묶음 gcal 에 함께 올라간다 · 따로 들고 있는 열쇠 mondayKeys/{uid})
exports.monday = require("./monday").monday;

// 교역자 로테이션 R13 — 예배팀 일정 받기 (같은 묶음 gcal · 열쇠는 Secret Manager SCHEDULE_API_KEY)
exports.worshipPull = require("./worship").worshipPull;
exports.worship = require("./worship").worship;

// 섬김 로테이션 1207-3 — 부산 출석 시트 쓰기 (같은 묶음 gcal · HB 구글 열쇠 gcalTokens/{HB} 를 서버가 대신 씀)
exports.rotaAtt = require("./attsheet").rotaAtt;

// 카톡 캡처 → 심방 기록 1212-K — 심방 노트 '캡처 올리기' (같은 묶음 gcal · 열쇠는 Secret Manager OPENAI_API_KEY · 모델은 배포 때 CAPTURE_MODEL)
exports.careCapture = require("./capture").careCapture;
exports.kakaoCapture = require("./capture").kakaoCapture;
exports.noteSend = require("./note-send").noteSend;
exports.noteTree = require("./note-send").noteTree;
