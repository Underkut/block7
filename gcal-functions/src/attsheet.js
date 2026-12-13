/* 부산 출석 시트 쓰기 서버 — 섬김 로테이션(sweeter.my/rotation/) 1207-3 (HB 2026-12-07)
 *
 * 교역자는 구글 연결 · 시트 편집 권한 없이, 이 서버가 **HB 의 구글 열쇠(gcalTokens/{HB})** 로 대신 적는다.
 * 하는 일은 셋뿐 — 다른 시트 · 다른 탭 · 남의 줄은 건드리지 않는다.
 *   POST /state {owner, from, to}          그 날짜 창(62일까지)의 줄마다 날짜 · 예배 · O 이름 + 머리줄 이름(처음 명단 · 찾기용)
 *   POST /add   {owner, d, k, names, who, add, note}  줄 하나 더하기(폼이 만드는 꼴 그대로) — add(새 이름 칸 만들기)는 주인(HB)만
 *                note = '특이 사항' 글(1207-3 ⑨) — 머리 글자 칸이 있을 때만 그 줄에 · 없으면 안 적고 noNote 로 알림
 *   POST /undo  {owner, id}                방금 /add 로 더한 그 줄 하나만 지움(같은 사람 · 24시간 · 맞는 줄이 꼭 하나일 때)
 * /add 가 교역자 것이면 그 자리에서 HB 기기로 '작성했습니다'(1204 ⑤ 2-3-2 — hbDone · 같은 분 · 날 · 예배 6시간 안 한 번 · rotapush/{HB}.attw).
 * 시트 열기는 attread.js 한 벌 — 출석부 알림 서버(wallet rotapush.js)가 그 사본으로 같은 길을 쓴다.
 * 누가: owner 본인(HB) 또는 rota/{owner}.team 에 든 확인된 이메일.
 * 시트: rota/{owner}/gs/src 의 att.id (HB 가 사역 자료 3-3 에서 고른 파일) — 코드에 시트 id 를 박지 않는다. 그 파일의 첫 탭만.
 * 기록: attlog/{id} = 되돌리기 표(서버만 · 보안 규칙에 없음 · 이름 없이 날짜 · 예배 · 작성자 · 타임스탬프만).
 * ⛔ 로그에 이름 · 시트 내용을 남기지 않는다. 판단은 attsheet-core.js.
 */
const { onRequest } = require("firebase-functions/v2/https");
const { getFirestore } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");
const { getMessaging } = require("firebase-admin/messaging");
const crypto = require("crypto");
const C = require("./attsheet-core");
const { CLIENT_ID, CLIENT_SECRET } = require("./gkey");

const REGION = "asia-northeast3";
const db = () => getFirestore();

async function who(req) {
  const h = req.headers.authorization || "";
  if (!h.startsWith("Bearer ")) return null;
  try { return await getAuth().verifyIdToken(h.slice(7)); } catch (e) { return null; }
}
// 부를 수 있는가 — 주인 본인 · 팀 교역자(확인된 이메일)
async function allowed(owner, t) {
  if (t.uid === owner) return true;
  if (!t.email || t.email_verified !== true) return false;
  const s = await db().doc(`rota/${owner}`).get();
  const team = s.exists ? s.data().team || [] : [];
  return Array.isArray(team) && team.includes(t.email);
}

// 열쇠 받기 · 시트 부르기 · 첫 탭 읽기는 attread.js 한 벌(출석부 알림 서버도 같은 코드 — 1204 ⑤)
const RD = require("./attread")({ db, core: C, cid: () => CLIENT_ID.value(), csec: () => CLIENT_SECRET.value() });
const { SH, access, g, sheet } = RD;

// 2-3-2 (1204 ⑤) — 교역자가 적으면 HB 기기로 '○○ 교역자 · 예배 출석을 작성했습니다 · 총 N명'(N = 그 줄의 전체 명단 수). 같은 분 · 날 · 예배 6시간 안 다시는 ✗ · HB 가 알림을 안 켰으면 조용히
async function hbDone(owner, uid, b, total) {
  const ref = db().doc(`rotapush/${owner}`), now = Date.now();
  const d = await db().runTransaction(async (tx) => {
    const s = await tx.get(ref); if (!s.exists) return null;
    const x = s.data(), r = C.doneSkip(x.attw, C.doneKey(b.d, b.k, uid), now);
    tx.update(ref, { attw: r.attw }); return r.skip ? null : x;
  });
  const toks = d && d.on !== false ? Object.keys(d.tokens || {}) : [];
  if (toks.length) await getMessaging().sendEachForMulticast(C.pushOf(toks, C.doneMsg(b.who, b.d, b.k, total)));
}

const MSG = {
  nogoogle: "HB 구글 연결이 없습니다\nHB 가 다시 연결해야 합니다",
  nosheet: "출석부 시트를 아직 고르지 않았습니다\nHB 가 사역 자료 3-3 에서 고릅니다",
  nofile: "출석부 시트를 열지 못했습니다\nHB 가 시트를 다시 골라 주세요",
  shape: "출석부 첫 탭 모양이 다릅니다\n('타임스탬프' · '예배 날짜' · '예배 이름' 칸)",
  busy: "구글이 잠시 바쁩니다\n1분 뒤 다시 눌러 주세요",
  sheets: "출석부에 적지 못했습니다",
};
const kstToday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

exports.rotaAtt = onRequest({ region: REGION, cors: true, secrets: [CLIENT_ID, CLIENT_SECRET] }, async (req, res) => {
  const path = (req.path || "/").replace(/\/+$/, "") || "/";
  if (req.method !== "POST") { res.status(405).json({ error: "POST" }); return; }
  const t = await who(req);
  if (!t) { res.status(401).json({ error: "로그인이 필요합니다" }); return; }
  const b = req.body || {}, owner = String(b.owner || "");
  if (!/^[\w-]{6,64}$/.test(owner)) { res.status(400).json({ error: "주인이 맞지 않습니다" }); return; }
  try {
    if (!(await allowed(owner, t))) { res.status(403).json({ error: "이 팀 교역자만 적을 수 있습니다" }); return; }
    const isOwner = t.uid === owner;

    if (path === "/state") {
      const from = String(b.from || ""), to = String(b.to || "");
      if (!C.okYmd(from) || !C.okYmd(to) || to < from || (Date.parse(to) - Date.parse(from)) / 86400e3 > C.MAX.win) { res.status(400).json({ error: "날짜 창이 맞지 않습니다" }); return; }
      const tok = await access(owner), s = await sheet(owner, tok);
      res.json({ recs: C.statePick(s.rows, s.hi, from, to), main: s.hi.main, all: s.hi.people.map((p) => p.n), dup: s.hi.dup, note: s.hi.fix.note >= 0 });
      return;
    }

    if (path === "/add") {
      const bad = C.checkAdd(b, kstToday());
      if (bad) { res.status(400).json({ error: bad }); return; }
      if (Array.isArray(b.add) && b.add.length && !isOwner) { res.status(403).json({ error: "새 이름은 관리자만 더합니다" }); return; }
      const tok = await access(owner), s = await sheet(owner, tok);
      const plan = C.planAdd(s.hi, b.names, b.add, isOwner);
      if (!plan.ok) {
        res.status(400).json({ error: plan.why === "miss" ? "출석부에 없는 이름입니다\n" + plan.miss.join(", ") : plan.why === "many" ? "한 번에 " + C.MAX.names + "명까지 적습니다" : "적을 이름이 없습니다", miss: plan.miss || [] });
        return;
      }
      const ts = C.serialOfKst(Date.now()), first = s.rows[1] || [], dateNum = typeof first[s.hi.fix.date] === "number";
      const note = C.noteOf(b.note), row = C.rowCells(s.hi, plan, { ts, d: b.d, k: b.k, who: b.who, dateNum, note });
      const reqs = [];
      if (row.length > s.cols) reqs.push({ appendDimension: { sheetId: s.sheetId, dimension: "COLUMNS", length: row.length - s.cols } });
      for (const c of plan.newCols) reqs.push({ updateCells: { start: { sheetId: s.sheetId, rowIndex: 0, columnIndex: c.j }, rows: [{ values: [{ userEnteredValue: { stringValue: c.n } }] }], fields: "userEnteredValue" } });
      reqs.push({ appendCells: { sheetId: s.sheetId, rows: [{ values: row }], fields: "userEnteredValue,userEnteredFormat.numberFormat" } });
      // 최신이 위인 시트면 폼 뒤 모습 그대로 — 데이터 줄만 타임스탬프 내림차순(줄을 끼워 넣지 않아 다른 탭이 가리키는 칸이 밀리지 않는다)
      if (C.isDesc(s.rows, s.hi.fix.ts)) reqs.push({ sortRange: { range: { sheetId: s.sheetId, startRowIndex: 1, endRowIndex: s.rows.length + 1 }, sortSpecs: [{ dimensionIndex: s.hi.fix.ts, sortOrder: "DESCENDING" }] } });
      await g(tok, SH + s.id + ":batchUpdate", { requests: reqs });
      const id = crypto.randomBytes(12).toString("hex");
      await db().doc(`attlog/${id}`).set({ owner, uid: t.uid, sheet: s.id, ts, d: b.d, k: b.k, who: String(b.who || "").slice(0, C.MAX.who), at: Date.now() });
      if (!isOwner) await hbDone(owner, t.uid, b, plan.count).catch((e) => console.warn("rotaAtt done", String(e.message || e).slice(0, 120)));   // 알림이 안 가도 적은 것은 그대로
      res.json({ ok: true, id, n: plan.count, made: plan.newCols.map((c) => c.n), dup: plan.dup, noNote: !!note && s.hi.fix.note < 0 });
      return;
    }

    if (path === "/undo") {
      const id = String(b.id || "");
      if (!/^[0-9a-f]{24}$/.test(id)) { res.status(400).json({ error: "되돌릴 줄이 없습니다" }); return; }
      const ref = db().doc(`attlog/${id}`), snap = await ref.get(), log = snap.exists ? snap.data() : null;
      if (!log || log.owner !== owner || log.uid !== t.uid || Date.now() - log.at > C.MAX.undoMs) { res.status(404).json({ error: "되돌릴 수 있는 줄이 아닙니다" }); return; }
      const tok = await access(owner), s = await sheet(owner, tok);
      if (s.id !== log.sheet) { res.status(409).json({ error: "그사이 시트가 바뀌어 되돌리지 않았습니다" }); return; }
      const hit = C.findUndo(s.rows, s.hi, log);
      if (hit.length !== 1) { res.status(409).json({ error: hit.length ? "같은 줄이 여럿이라 되돌리지 않았습니다" : "그 줄을 찾지 못했습니다\n(이미 지웠거나 고쳤을 수 있습니다)" }); return; }
      await g(tok, SH + s.id + ":batchUpdate", { requests: [{ deleteDimension: { range: { sheetId: s.sheetId, dimension: "ROWS", startIndex: hit[0], endIndex: hit[0] + 1 } } }] });
      await ref.delete();
      res.json({ ok: true });
      return;
    }

    res.status(404).json({ error: "unknown path" });
  } catch (e) {
    const code = e.code && MSG[e.code] ? e.code : "sheets";
    if (!e.code) console.error("rotaAtt", path, String(e.message || e).slice(0, 200));
    res.status(code === "busy" ? 429 : code === "nogoogle" || code === "nosheet" ? 409 : 502).json({ error: MSG[code], code });
  }
});
