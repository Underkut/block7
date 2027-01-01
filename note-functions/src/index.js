/* 노트앱(sweeter.my/note/) 서버 — 다른 앱의 서버와 따로 둔 묶음(codebase: note)
 *
 * ⚠️ 노트(users/{uid}/data/note_*)를 읽거나 쓰지 않는다. 합치는 일은 앱이 한다 — 두 군데가 되면 글을 잃는다.
 * ⚠️ 받은 주소 · 글 · 사람 이름을 로그에 남기지 않는다. 저장하는 것은 맡긴 monday 열쇠와 하루 횟수뿐.
 *
 * note (HTTP, asia-northeast3) — 모두 POST, Bearer 파이어베이스 ID 토큰(이메일로 로그인한 계정)
 *   /ping                 서버가 있는가, 무엇이 되는가
 *   /yt    {v}            유튜브 제목 · 채널 · 길이 · 설명란의 챕터 (공식 Data API, yt-core.js)
 *   /page  {u}            보통 사이트의 제목과 대표 그림 한 장 (page-core.js)
 *   /mon   {op, …}        monday: mon.js. 읽기와, HB 가 확인 창에서 누른 쓰기 하나씩
 *   /mw    {op, …}        회의록 앱의 가벼운 먼데이: mw.js. /pic {a} 는 줄인 그림, /file {a} 는 첨부 그대로(글이 아니라 파일로 답한다)
 *   /apn   {op, …}        애플 메모: apn.js. 맥의 도우미가 놓은 메모를 가져가기, 보낼 글 맡기기
 *   /mac   {op, …}        맥의 도우미가 부르는 곳. ID 토큰 대신 도우미의 열쇠(X-Note-Key). 넣기와 받아 가기만 된다
 *
 * 비밀 하나: NOTE_YT_KEY (YouTube Data API 만 되는 열쇠). note-functions/setup.sh 가 만들어 넣는다.
 */
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");
const dns = require("dns"), http = require("http"), https = require("https"), zlib = require("zlib");
const Y = require("./yt-core"), P = require("./page-core"), M = require("./mon"), W = require("./mw"), A = require("./apn");

initializeApp();
const REGION = "asia-northeast3", YT_KEY = defineSecret("NOTE_YT_KEY");
const ORIGINS = ["https://sweeter.my", "https://block7.my"];   // 노트앱 · 회의록 앱
const LIMIT = { yt: 400, page: 300, mon: 3000, mw: 4000, pic: 3000, apn: 3000, mac: 4000 };      // 한 계정이 하루에
const ytKey = () => { const k = String(YT_KEY.value() || "").trim(); return k.length > 30 ? k : ""; };   // 아직 못 만들었으면 setup.sh 가 none 을 넣는다
const day = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

async function who(req) {
  const h = req.headers.authorization || ""; if (!h.startsWith("Bearer ")) return null;
  try { const t = await getAuth().verifyIdToken(h.slice(7)); return t.email && t.firebase && t.firebase.sign_in_provider !== "anonymous" ? t : null; } catch (e) { return null; }
}
async function over(uid, k) {
  const ref = getFirestore().doc(`noteUse/${uid}`), d = day();
  return getFirestore().runTransaction(async (t) => { const s = await t.get(ref), x = s.exists && s.data().d === d ? s.data() : { d }; const n = (x[k] || 0) + 1; if (n > LIMIT[k]) return true; t.set(ref, { ...x, d, [k]: n, at: FieldValue.serverTimestamp() }); return false; });
}

/* 밖의 페이지 받기: 이름을 푼 주소가 안쪽 망이면 거절, 돌려보내는 곳마다 다시 본다, 크기와 시간에 끝이 있다 */
function lookup(host, opt, cb) {
  dns.lookup(host, { all: true }, (e, l) => { if (e) return cb(e); const g = (l || []).filter((x) => !P.inner(x.address)); if (!g.length || g.length !== l.length) return cb(Object.assign(new Error("inner"), { code: "EINNER" })); return opt && opt.all ? cb(null, g) : cb(null, g[0].address, g[0].family); });
}
function get(url, max, accept, hop = 0) {
  return new Promise((yes, no) => {
    const x = P.ok(url); if (!x) return no(new Error("bad"));
    const rq = (x.protocol === "https:" ? https : http).get(x, { lookup, timeout: 6000, headers: { "User-Agent": "Mozilla/5.0 (compatible; NoteLinkPreview/1.0)", Accept: accept, "Accept-Language": "ko,en;q=0.8", "Accept-Encoding": "gzip, deflate, br" } }, (r) => {
      if ([301, 302, 303, 307, 308].includes(r.statusCode) && r.headers.location) { r.destroy(); if (hop > 4) return no(new Error("hops")); let to; try { to = new URL(r.headers.location, x).href; } catch (e) { return no(e); } return get(to, max, accept, hop + 1).then(yes, no); }
      if (r.statusCode !== 200) { r.destroy(); return no(new Error("status")); }
      const enc = String(r.headers["content-encoding"] || ""), z = /gzip/.test(enc) ? zlib.createGunzip() : /deflate/.test(enc) ? zlib.createInflate() : /br/.test(enc) ? zlib.createBrotliDecompress() : null, s = z ? r.pipe(z) : r;
      const l = []; let n = 0, fin = false; const end = (cut) => { if (fin) return; fin = true; clearTimeout(kill); yes({ url: x.href, type: String(r.headers["content-type"] || ""), body: Buffer.concat(l), cut }); };
      const kill = setTimeout(() => { fin = true; rq.destroy(); no(new Error("slow")); }, 9000);
      s.on("data", (c) => { if (fin) return; l.push(c); n += c.length; if (n > max) { end(true); rq.destroy(); } }); s.on("end", () => end(false)); s.on("error", (e) => { if (!fin) { fin = true; clearTimeout(kill); no(e); } });
    });
    rq.on("timeout", () => rq.destroy(new Error("slow"))); rq.on("error", no);
  });
}
async function page(u) {
  const r = await get(u, 1.5e6, "text/html,application/xhtml+xml,image/*;q=0.8"); let o = { n: "", s: "", p: "" }, img = null;
  if (/^image\/(jpeg|png|webp|gif|avif)/i.test(r.type) && !r.cut) img = r; else if (/html/i.test(r.type) || !r.type) { let t = ""; try { t = new TextDecoder(P.charset(r.type, r.body.subarray(0, 3000).toString("latin1"))).decode(r.body); } catch (e) { t = r.body.toString("utf8"); } o = P.read(t, r.url); }
  if (!img && o.p) try { const q = await get(o.p, 4e6, "image/avif,image/webp,image/*"); if (/^image\/(jpeg|png|webp|gif|avif)/i.test(q.type) && !q.cut) img = q; } catch (e) { /* 그림이 없으면 제목만 */ }
  return { n: o.n, s: o.s, ...(img ? { ty: img.type.split(";")[0].toLowerCase(), b: img.body.toString("base64") } : {}) };
}

// 악보 사이트의 공개 송리스트 한 쪽: 10분 기억해 두고 자주 두드리지 않는다
let SP = { at: 0, t: "" }; const songPage = async (u) => { if (SP.t && Date.now() - SP.at < 6e5) return SP.t; const r = await get(u, 3e6, "text/html"); SP = { at: Date.now(), t: new TextDecoder(P.charset(r.type, r.body.subarray(0, 3000).toString("latin1"))).decode(r.body) }; return SP.t; };

exports.note = onRequest({ region: REGION, cors: ORIGINS, secrets: [YT_KEY], memory: "512MiB", timeoutSeconds: 60, maxInstances: 5 }, async (req, res) => {
  const say = (c, o) => { res.set("Cache-Control", "no-store"); res.status(c).json(o); };
  if (req.method !== "POST") return say(405, { err: "post" });
  const b = req.body || {}, k = String(req.path || "").replace(/^\/+|\/+$/g, "");
  // 맥의 도우미: 앱의 로그인이 없다. 번호를 열쇠로 바꾸거나(join), 열쇠로 넣고 받아 간다
  if (k === "mac") try {
    if (b.op === "join") { if (await over("mac-join", "mac")) return say(429, { err: "limit" }); return say(200, await A.join(b)); }
    const u = await A.whose(req.get("X-Note-Key")); if (!u) return say(401, { err: "key" }); if (b.op !== "ask" && await over(u, "mac")) return say(429, { err: "limit" }); return say(200, await A.mac(u, b));
  } catch (e) { if (!/^(code|bad)$/.test(e.code || "")) console.error("note mac", String((e && e.message) || e).slice(0, 160)); return say(e.code === "code" ? 403 : e.code === "bad" ? 400 : 502, { err: e.code === "code" || e.code === "bad" ? e.code : "server" }); }
  const t = await who(req); if (!t) return say(401, { err: "login" });
  try {
    if (k === "ping") return say(200, { ok: 1, v: 1, mw: 1, yt: !!ytKey(), mon: await M.has(t.uid), apn: 1 });
    if (!LIMIT[k === "file" ? "pic" : k]) return say(404, { err: "path" });
    if (await over(t.uid, k === "file" ? "pic" : k)) return say(429, { err: "limit" });
    if (k === "yt") {
      if (!ytKey()) return say(200, { none: 1 });
      if (!/^[\w-]{11}$/.test(String(b.v || ""))) return say(400, { err: "v" });
      const r = await fetch("https://www.googleapis.com/youtube/v3/videos?" + new URLSearchParams({ part: "snippet,contentDetails", id: b.v, key: ytKey() })); if (!r.ok) { console.error("yt", r.status); return say(r.status === 403 ? 429 : 502, { err: "yt" }); }
      const o = Y.out(await r.json()); return say(200, o || { none: 1 });
    }
    if (k === "page") { if (!P.ok(b.u)) return say(400, { err: "u" }); try { return say(200, await page(b.u)); } catch (e) { return say(200, { none: 1 }); } }
    if (k === "mw") return say(200, await W.run(t.uid, b));
    if (k === "pic" || k === "file") { const r = await W.file(t.uid, b, k === "pic"); res.set("Cache-Control", "private, no-store"); res.set("Content-Type", r.ty); res.set("X-Content-Type-Options", "nosniff"); return res.status(200).send(r.d); }
    if (k === "apn") return say(200, await A.app(t.uid, b));
    return say(200, await M.run(t.uid, b, songPage));
  } catch (e) { if (!e.code || !/^(key|busy|monday|off|bad|none|deny|unsure|moved|big|old)$/.test(e.code)) console.error("note", k, String((e && e.message) || e).slice(0, 160)); return say(e.code === "key" || e.code === "off" || e.code === "deny" ? 403 : e.code === "busy" ? 429 : e.code === "bad" ? 400 : e.code === "none" ? 404 : e.code === "moved" ? 409 : e.code === "big" ? 413 : 502, { err: e.code || "server" }); }
});
