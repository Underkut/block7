/* 심방 녹음(plaudhub) 단계 알림 서버 (1206-2, HB 2026-12-06) — 판단은 plaudpush-core.js. 순서 · 까닭: docs/plaudhub/push-setup.md
 *
 *   POST /on      { token, ua }    이 기기 등록
 *   POST /off     { token? }       token 이 있으면 그 기기만, 없으면 모두
 *   POST /status  { token? }       { devices, mine, off }
 *   POST /set     { off }          끈 갈래 { 갈래: true } 저장
 *   POST /test                     등록된 기기 모두에 시험 알림
 *   POST /ev      { k, t, f, id }  도우미(Mac) · 계기판이 단계를 바꾼 그 자리에서 — 끈 갈래가 아니면 기기 모두에
 *
 * plaudpush/{uid} = { tokens: {토큰: {at, ua}}, off: {갈래: true}, last } — 보안 규칙에 없음 = 서버만 읽고 쓴다.
 * ⚠️ 1분 틱 · 트리거가 없다 — 부를 때만 이 문서 한 장을 읽는다. 녹음 칸(plaud/{uid}) · 전사 글 · 초안은 읽지 않는다.
 * ⚠️ BLOCK7 알림(b7push · users/{uid}/pushTokens) · 다른 앱 알림과 섞지 않는다 — 워커도 /plaudhub/sw.js 따로.
 */
const { onRequest } = require("firebase-functions/v2/https");
const { getFirestore, FieldValue, FieldPath } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");
const { getMessaging } = require("firebase-admin/messaging");
const C = require("./plaudpush-core");

const REGION = "asia-northeast3";
const db = () => getFirestore();
const ref = (uid) => db().doc(`plaudpush/${uid}`);

async function sendTo(uid, toks, ev) {
  if (!toks.length) return { total: 0, success: 0 };
  const r = await getMessaging().sendEachForMulticast(C.fcmOf(toks, ev));
  r.responses.forEach((x, i) => {   // 죽은 등록은 걷어낸다
    const c = (x.error && x.error.code) || "";
    if (/registration-token-not-registered|invalid-registration-token|invalid-argument/.test(c)) ref(uid).update(new FieldPath("tokens", toks[i]), FieldValue.delete()).catch(() => {});
  });
  return { total: toks.length, success: r.successCount };
}
async function uidOf(req) {
  const h = req.headers.authorization || "";
  if (!h.startsWith("Bearer ")) return null;
  try { return (await getAuth().verifyIdToken(h.slice(7))).uid; } catch (e) { return null; }
}
exports.plaudpush = onRequest({ region: REGION, cors: true }, async (req, res) => {
  try {
    const uid = await uidOf(req);
    if (!uid) { res.status(401).json({ error: "로그인이 필요해요" }); return; }
    const p = req.path || "", b = req.body || {}, s = await ref(uid).get(), d = s.exists ? s.data() : {};
    const toks = Object.keys(d.tokens || {});
    if (p.endsWith("/ev")) {
      const ev = C.evOf(b);
      if (!ev) { res.status(400).json({ error: "모르는 알림" }); return; }
      if (!toks.length || !C.wants(d, ev)) { res.json({ total: 0, success: 0 }); return; }
      res.json(await sendTo(uid, toks, ev));
      return;
    }
    if (p.endsWith("/on")) {
      const tok = String(b.token || "");
      if (!tok || tok.length > 4096) { res.status(400).json({ error: "기기 등록 번호가 없습니다" }); return; }
      await ref(uid).set({ tokens: { [tok]: { at: Date.now(), ua: String(b.ua || "").slice(0, 80) } } }, { merge: true });
      res.json({ ok: true, devices: new Set(toks.concat(tok)).size });
      return;
    }
    if (p.endsWith("/off")) {
      const tok = String(b.token || "");
      if (tok && toks.some((t) => t !== tok)) await ref(uid).update(new FieldPath("tokens", tok), FieldValue.delete());
      else if (s.exists) await ref(uid).update({ tokens: FieldValue.delete() });   // 마지막 기기 — 끈 갈래 설정은 남긴다
      res.json({ ok: true });
      return;
    }
    if (p.endsWith("/status")) {
      const tok = String(b.token || "");
      res.json({ devices: toks.length, mine: !!(tok && toks.includes(tok)), off: C.offOf(d.off) });
      return;
    }
    if (p.endsWith("/set")) {
      const off = C.offOf(b.off);
      await ref(uid).set({ off }, { mergeFields: ["off"] });
      res.json({ ok: true, off });
      return;
    }
    if (p.endsWith("/test")) {
      const out = await sendTo(uid, toks, C.TEST_EV);
      if (!out.total) { res.status(400).json({ error: "등록된 기기가 없습니다 (이 기기에서 알림을 먼저 켜 주세요)" }); return; }
      res.json(out);
      return;
    }
    res.status(404).send("?");
  } catch (e) { console.warn("plaudpush", e.message); res.status(500).json({ error: e.message || "서버 오류" }); }
});
