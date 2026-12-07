/* 교역자 로테이션 알림 서버 (1123-B B4, HB 2026-11-23 결정 E1 ~ E3) — 판단은 rotapush-core.js · 알림 글은 앱과 한 벌(rotation-core.gen.js).
 * 순서 · 까닭: docs/rotation/push-setup.md
 *
 * rotaDue()  studyTick(1분)이 함께 부른다 — rotapush 에서 at <= 지금 인 사람만 묻는다(1분마다 책 · 상태 문서를 통째로 읽지 않음).
 *   보낼 때만 읽는다: rota/{HB}/gs/bteam · gs/bserve(작은 표 둘) · 필요할 때만 책 한 번(내 부산 주만 · 교역자 · 카톡 글) · 카톡 글 프리셋.
 * rotapush (HTTP, 로그인 토큰 필요 · body.team = HB uid)
 *   POST /status {team, token?}        { on, devices, mine, alerts, next, sent, err }
 *   POST /on     {team, token, ua}     이 기기 등록 + 켜기 (알림이 하나도 없으면 기본 '주일 섬김' 하나)
 *   POST /off    {token?}              그 기기만 뺌 (설정은 남김 — 다시 켜면 그대로)
 *   POST /set    {team, alerts}        내 알림 설정 저장 → 다음 때를 다시 셈
 *   POST /test   {team, alert}         그 알림이 다음에 말할 예배의 글을 지금 이 사람 기기 모두에
 *   POST /chg    {team, chg}           '내 섬김 일정이 바뀌면 알림' 켜고 끔 (1128 F1)
 *
 * rotaChg()  rotaDue 끝에 함께 — 내 자리 변경 알림(1128 F1). rota 에서 chgAt <= 지금 − 1시간 인 책만 chgAt 칸만 물어(없으면 끝),
 *   걸린 책은 트랜잭션으로 한 번 읽고 chg · chgAt 을 지운 뒤(두 번 안 보냄) 그 팀의 rotapush 를 묻고 한 분께 한 통. 책은 읽기만 · chg 두 칸만 지운다.
 *
 *   (1207-R R6b) 보내기 전에 같은 줄을 rota/{team}/bell/{교역자 uid} 에 남긴다(앱의 종) — 그 팀 staff 칸의 email 만 묻고(select), 사람마다 bell 문서 한 장을 트랜잭션으로.
 *   푸시 · 스위치와 상관없이 남긴다. 90일 · 200줄 상한(R.bellAdd). 책은 여전히 읽기만.
 * rotaNob()  rotaDue 끝에 함께 — 불가한 날 알림(1130 ⑨-2 · R7). 날마다 10시 창(10분)에서만 rotapush where on == true 를 묻고,
 *   팀 책 · 그분 staff 칸을 읽어 아직인 분께만 한 통(부산 = 월요일 · 분당 = 여는 날 · 마감 전날, 같은 날 한 번 — rotapush 문서 nob). 창 밖 틱은 아무것도 읽지 않는다.
 * /team     HB(주인)만 — 그 팀 rotapush 의 이메일 · 켜짐(현황판 '알림 안 켠 분').
 * rotaAttAlarm()  rotaDue 끝에 함께 — 출석부 입력 알림(1204 ⑤). **5분마다만** rota where attAt <= 지금 을 attAt 칸만 묻는다(없으면 끝).
 *   attAt = 다음 알림 때(R.baNextAlarm) — HB 앱 cloudSave 가 책과 같은 쓰기로 · 이 서버가 걸린 책을 읽을 때 · 불가한 날 창(날마다 10시)에 맞춘다.
 *   걸린 책만 트랜잭션으로 한 번 읽어 attAt 을 다음 때로 옮긴 뒤(틱이 겹쳐도 한 번) 그 부산 일정 날짜 창만 시트에서 읽는다 — rotaAtt 와 같은 코드(attread.gen.js).
 *   안 적힌 예배가 있으면 담당 교역자께 한 통 + HB 께 '보냈습니다'(2-3-1). 같은 때는 한 번 — 기록 rotapush/{HB}.atl(때 id · 빈 예배 갈래 · 받는 분 사람 id · 보냈나만).
 * /attlog   HB(주인)만 — 그 기록(atl)과 팀 켜짐(현황판 '출석부 알림').
 * ⚠️ BLOCK7 알림(b7push · users/{uid}/pushTokens)과 섞지 않는다 — 등록 번호는 rotapush/{uid} 에 따로, 워커도 /rotation/sw.js 따로.
 * ⚠️ rotapush/{uid} 는 보안 규칙에 없다(서버만). 책 · 시트 표 · 프리셋은 **읽기만** 한다.
 */
const { onRequest } = require("firebase-functions/v2/https");
const { getFirestore, FieldValue, FieldPath } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");
const { getMessaging } = require("firebase-admin/messaging");
const C = require("./rotapush-core");
const [GCID, GCSEC] = require("./carepush").SECRETS;   // 구글 비밀 둘(심방 알림과 같은 것 — studyTick 이 이미 묶음)
const RD = require("./attread.gen")({ db: () => getFirestore(), core: require("./attsheet-core.gen"), cid: () => GCID.value(), csec: () => GCSEC.value() });
const R = C.R;

const REGION = "asia-northeast3";
const db = () => getFirestore();
const ref = (uid) => db().doc(`rotapush/${uid}`);
let clock = () => Date.now();   // 시험(tests/rules/rotapush.e2e.mjs)이 시계를 바꿔 끼운다 — 전체 Date.now 를 바꾸면 데이터베이스 도구가 깨진다
exports._clock = (f) => { clock = f || (() => Date.now()); };

// 읽기 묶음 — 한 사람 처리 동안 한 번씩만
function ioFor(uid, d) {
  const team = d.team, memo = {};
  const once = (k, f) => (memo[k] = memo[k] || f());
  return {
    member: () => once("m", async () => {
      if (uid === team) return (await db().doc(`rota/${team}`).get()).exists;
      const [top] = await db().getAll(db().doc(`rota/${team}`), { fieldMask: ["team"] });
      return C.memberOk(top.exists ? top.data() : null, { uid, email: d.email, ok: d.ok === true }, team);
    }),
    tables: () => once("t", async () => {
      const [a, b] = await db().getAll(db().doc(`rota/${team}/gs/bteam`), db().doc(`rota/${team}/gs/bserve`));
      return { team: a.exists ? R.gsUnpack(a.data()) : null, serve: b.exists ? R.gsUnpack(b.data()) : null };
    }),
    book: () => once("b", async () => { const s = await db().doc(`rota/${team}`).get(); return s.exists ? R.pickDoc(null, s.data()).book : null; }),
    kts: () => once("k", async () => {
      if (uid === team) { const s = await db().doc(`rota/${team}/kt/hb`).get(); return R.ktList(s.exists ? s.data() : null, null, true); }
      const [sh, my] = await db().getAll(db().doc(`rota/${team}/kt/share`), db().doc(`rota/${team}/kt/${uid}`));
      return R.ktList(sh.exists ? sh.data() : null, my.exists ? my.data() : null, false);
    }),
  };
}
async function sendTo(uid, toks, s) {
  if (!toks.length) return { total: 0, success: 0 };
  const r = await getMessaging().sendEachForMulticast(C.fcmOf(toks, s));
  r.responses.forEach((x, i) => {   // 죽은 등록은 걷어낸다
    const c = (x.error && x.error.code) || "";
    if (/registration-token-not-registered|invalid-registration-token|invalid-argument/.test(c)) ref(uid).update(new FieldPath("tokens", toks[i]), FieldValue.delete()).catch(() => {});
  });
  return { total: toks.length, success: r.successCount };
}
// 한 사람 — 먼저 잡고(claim) 나서 보낸다. 틱이 겹쳐도 두 번 보내지 않게 (b7push 와 같은 결)
async function runOne(uid, now) {
  const d = await db().runTransaction(async (tx) => {
    const s = await tx.get(ref(uid));
    if (!s.exists) return null;
    const x = s.data();
    if (x.at == null || x.at > now || (x.claim && x.claim > now - C.CLAIM_MS)) return null;
    tx.update(ref(uid), { claim: now });
    return x;
  });
  if (!d) return;
  let r;
  try { r = await C.runDue(d, now, ioFor(uid, d)); }
  catch (e) { await ref(uid).set({ claim: FieldValue.delete(), err: String(e.message || e).slice(0, 200), at: now + 15 * 60e3 }, { merge: true }); throw e; }
  let sent = 0;
  for (const s of r.sends) { try { sent += (await sendTo(uid, C.tokensOf(d), s)).success; } catch (e) { console.warn("rotapush send", uid.slice(0, 6), e.message); } }
  const patch = Object.assign({ claim: FieldValue.delete() }, r.patch, r.off ? { err: r.off } : sent ? { sent: now, err: FieldValue.delete() } : {});
  await ref(uid).set(patch, { merge: true });
}
exports.rotaDue = async function rotaDue() {
  const now = clock();
  const qs = await db().collection("rotapush").where("at", "<=", now).limit(50).get();
  for (const d of qs.docs) {
    try { await runOne(d.id, now); } catch (e) { console.warn("rotapush run", d.id.slice(0, 6), e.message); }
  }
  await rotaChg(now).catch((e) => console.warn("rotaChg", e.message));
  await rotaNob(now).catch((e) => console.warn("rotaNob", e.message));
  await rotaAttAlarm(now).catch((e) => console.warn("rotaAttAlarm", e.message));
};
// 불가한 날 알림 (1130 ⑨-2 · R7) — 날마다 10시 창(10분) 안에서만 읽는다(사람마다 하루 한 번 — 본 날 열쇠). 그 밖의 틱은 아무것도 안 읽음(R.nobRemind 는 셈만)
async function nobOne(uid, d, rem, now, tops) {
  if (C.nobSkip(d, rem) || !C.teamIdOk(d.team)) return;
  const team = d.team;
  tops[team] = tops[team] || db().doc(`rota/${team}`).get().then((s) => (s.exists ? s.data() : null));
  const top = await tops[team];
  const st = uid === team ? null : await db().doc(`rota/${team}/staff/${uid}`).get();
  const r = C.nobDecide(d, uid, top, st && st.exists ? st.data() : null, rem, now);
  // 먼저 열쇠를 남긴다(트랜잭션) — 틱이 겹쳐도 한 번만. 보낼 것이 없어도 남겨 창 안에서 다시 읽지 않는다
  const go = await db().runTransaction(async (tx) => {
    const s = await tx.get(ref(uid)); if (!s.exists || C.nobSkip(s.data(), rem)) return false;
    tx.update(ref(uid), { nob: C.nobKeys(s.data(), rem.key) }); return true;
  });
  if (!go || !r.msg) return;
  await sendTo(uid, C.tokensOf(d), r.msg);
}
async function rotaNob(now) {
  const rem = R.nobRemind(now); if (!rem) return;
  const qs = await db().collection("rotapush").where("on", "==", true).limit(200).get();
  const tops = {};
  for (const x of qs.docs) {
    try { await nobOne(x.id, x.data(), rem, now, tops); } catch (e) { console.warn("rotaNob run", x.id.slice(0, 6), e.message); }
  }
  // 출석부 알림 다음 때(1204 ⑤) — 이미 읽은 책으로 하루 한 번 맞춘다(처음 올린 뒤 · 앱이 오래 저장하지 않아도 이어지게). 새로 읽지 않는다
  for (const team of Object.keys(tops)) {
    try { const top = await tops[team]; if (!top) continue; const nx = R.baNextAlarm(R.pickDoc(null, top).book, now), tref = db().doc(`rota/${team}`);
      if ((top.attAt == null ? null : top.attAt) !== nx) await tref.update({ attAt: nx == null ? FieldValue.delete() : nx }); }
    catch (e) { console.warn("rotaNob attAt", team.slice(0, 6), e.message); }
  }
}
exports.rotaNob = () => rotaNob(clock());
// 내 자리 변경 알림 (1128 F1)
async function chgOne(team, now) {
  const tref = db().doc(`rota/${team}`);
  const top = await db().runTransaction(async (tx) => {
    const s = await tx.get(tref);
    if (!s.exists || !C.chgDue(s.data(), now)) return null;
    tx.update(tref, { chg: FieldValue.delete(), chgAt: FieldValue.delete() });   // 먼저 비운다 — 틱이 겹쳐도 한 번만
    return s.data();
  });
  if (!top) return;
  const subs = (await db().collection("rotapush").where("team", "==", team).get()).docs.map((x) => ({ uid: x.id, d: x.data() }));
  // 종 알림 기록(1207-R R6b) — 푸시를 안 켠 교역자도 앱의 종에 쌓이게, 교역자 칸(staff/{uid})의 이메일까지 본다. 보내기보다 먼저(알림을 누르고 들어오면 이미 있게)
  try { await bellWrite(team, top, subs, now); } catch (e) { console.warn("rotaChg bell", team.slice(0, 6), e.message); }
  const r = C.chgRun(top, subs, team, now);
  for (const s of r.sends) {
    try { const out = await sendTo(s.uid, s.toks, s.msg); if (out.success) await ref(s.uid).set({ chgSent: now }, { merge: true }); }
    catch (e) { console.warn("rotaChg send", s.uid.slice(0, 6), e.message); }
  }
}
async function bellWrite(team, top, subs, now) {
  const st = (await db().collection(`rota/${team}/staff`).select("email").get()).docs.map((x) => ({ uid: x.id, email: String(x.get("email") || "").toLowerCase(), ok: true }));
  const who = st.concat((subs || []).map((s) => ({ uid: s.uid, email: (s.d || {}).email, ok: (s.d || {}).ok === true })));
  for (const b of C.bellRun(top, who, team, now)) {
    const bref = db().doc(`rota/${team}/bell/${b.uid}`);
    try { await db().runTransaction(async (tx) => { const s = await tx.get(bref); tx.set(bref, R.bellAdd(s.exists ? s.data() : null, b.lines, b.pid, now)); }); }
    catch (e) { console.warn("rotaChg bell", b.uid.slice(0, 6), e.message); }
  }
}
async function rotaChg(now) {
  const qs = await db().collection("rota").where("chgAt", "<=", now - R.CHG_QUIET).select("chgAt").limit(20).get();
  for (const d of qs.docs) {
    try { await chgOne(d.id, now); } catch (e) { console.warn("rotaChg run", d.id.slice(0, 6), e.message); }
  }
}
exports.rotaChg = () => rotaChg(clock());

// 출석부 입력 알림 (1204 ⑤) — 5분마다만 묻고, 걸린 책만 읽는다
async function rotaAttAlarm(now) {
  if (Math.floor(now / 60000) % R.BA_TICK) return;
  const qs = await db().collection("rota").where("attAt", "<=", now).select("attAt").limit(20).get();
  for (const d of qs.docs) {
    try { await attOne(d.id, now); } catch (e) { console.warn("rotaAttAlarm run", d.id.slice(0, 6), e.message); }
  }
}
async function attOne(team, now) {
  const tref = db().doc(`rota/${team}`);
  const top = await db().runTransaction(async (tx) => {
    const s = await tx.get(tref);
    if (!s.exists || !(s.get("attAt") <= now)) return null;
    const nx = R.baNextAlarm(R.pickDoc(null, s.data()).book, now);
    tx.update(tref, { attAt: nx == null ? FieldValue.delete() : nx });   // 먼저 다음 때로 — 틱이 겹쳐도 한 번만
    return s.data();
  });
  if (!top) return;
  const book = R.pickDoc(null, top).book, due = R.baAlarm(book, now);
  if (!due.length) return;
  const subs = (await db().collection("rotapush").where("team", "==", team).get()).docs.map((x) => ({ uid: x.id, d: x.data() }));
  for (const x of due) {
    const xs = R.baSvcs(book, x.v).map((s) => s.d).sort(); if (!xs.length) continue;
    const from = xs[0], to = xs[xs.length - 1];
    let recs;
    try { recs = await RD.window(team, from, to); } catch (e) { console.warn("rotaAttAlarm read", team.slice(0, 6), e.code || e.message); continue; }   // 못 읽으면 보내지 않는다(짐작 ✗)
    const have = R.baHave(null, { cov: [[from, to]], recs: recs.map((r) => ({ d: r.d, k: r.k })) });   // 이름은 여기서 버린다
    const r = C.attRun(top, book, x, subs, team, have); if (!r.log) continue;
    const href = ref(team);
    const go = await db().runTransaction(async (tx) => {   // 같은 때 한 번 — 기록을 먼저 남긴다
      const s = await tx.get(href), atl = C.attLogAdd(s.exists ? s.get("atl") : null, x.v.date, r.log, now);
      if (!atl) return false;
      if (s.exists) tx.update(href, { atl }); else tx.set(href, { team, atl });
      return true;
    });
    if (!go) continue;
    for (const o of r.sends) { try { await sendTo(o.uid, o.toks, o.msg); } catch (e) { console.warn("rotaAttAlarm send", o.uid.slice(0, 6), e.message); } }
  }
}
exports.rotaAttAlarm = () => rotaAttAlarm(clock());

async function whoOf(req) {
  const h = req.headers.authorization || "";
  if (!h.startsWith("Bearer ")) return null;
  try { const t = await getAuth().verifyIdToken(h.slice(7)); return { uid: t.uid, email: String(t.email || "").toLowerCase(), ok: t.email_verified === true }; } catch (e) { return null; }
}
async function teamCheck(who, team) {
  if (!C.teamIdOk(team)) return false;
  if (who.uid === team) return (await db().doc(`rota/${team}`).get()).exists;
  const [top] = await db().getAll(db().doc(`rota/${team}`), { fieldMask: ["team"] });
  return C.memberOk(top.exists ? top.data() : null, who, team);
}
exports.rotapush = onRequest({ region: REGION, cors: true }, async (req, res) => {
  try {
    if (req.method !== "POST") { res.status(405).json({ error: "POST" }); return; }
    const who = await whoOf(req);
    if (!who) { res.status(401).json({ error: "로그인이 필요합니다" }); return; }
    const p = (req.path || "/").replace(/\/+$/, ""), b = req.body || {}, now = clock();
    const s = await ref(who.uid).get(), d = s.exists ? s.data() : {};
    const tok = String(b.token || "").slice(0, 4096);
    if (p.endsWith("/status")) { res.json(C.statusOf(d, tok)); return; }
    if (p.endsWith("/off")) {
      if (!s.exists) { res.json({ ok: true }); return; }
      if (tok && C.tokensOf(d).filter((t) => t !== tok).length) await ref(who.uid).update(new FieldPath("tokens", tok), FieldValue.delete());
      else await ref(who.uid).update({ on: false, at: null, tokens: {} });   // 설정(alerts)은 남긴다
      res.json({ ok: true });
      return;
    }
    const team = String(b.team || "");
    if (!(await teamCheck(who, team))) { res.status(403).json({ error: "이 로테이션의 팀 명단에 없습니다\nHB 께 계정 이메일을 확인해 달라고 해 주세요" }); return; }
    const base = { team, email: who.email, ok: who.ok };
    if (p.endsWith("/on")) {
      if (!tok) { res.status(400).json({ error: "기기 등록 번호가 없습니다" }); return; }
      const alerts = Array.isArray(d.alerts) ? R.rpNorm(d.alerts) : [R.rpDefault()];   // 처음이면 기본 '주일 섬김' 하나 · 일부러 다 지웠으면 그대로
      await ref(who.uid).set(Object.assign({}, base, { on: true, tokens: { [tok]: { at: now, ua: String(b.ua || "").slice(0, 80) } }, alerts, at: R.rpNext(alerts, now), last: now, err: FieldValue.delete() }), { merge: true });
      const n = await ref(who.uid).get();
      res.json(C.statusOf(n.data(), tok));
      return;
    }
    if (p.endsWith("/set")) {
      await ref(who.uid).set(Object.assign({}, base, C.setPatch(d, b.alerts, now)), { merge: true });
      const n = await ref(who.uid).get();
      res.json(C.statusOf(n.data(), tok));
      return;
    }
    if (p.endsWith("/chg")) {   // '내 섬김 일정이 바뀌면 알림' (1128 F1) — 다른 설정은 그대로
      await ref(who.uid).set(Object.assign({}, base, { chg: b.chg !== false }), { merge: true });
      const n = await ref(who.uid).get();
      res.json(C.statusOf(n.data(), tok));
      return;
    }
    if (p.endsWith("/team")) {   // HB 현황판 '알림 안 켠 분' (1130 ⑨-2) — 주인만 · 이메일 · 켜짐만
      if (who.uid !== team) { res.status(403).json({ error: "HB 만 볼 수 있습니다" }); return; }
      const subs = (await db().collection("rotapush").where("team", "==", team).get()).docs.map((x) => ({ uid: x.id, d: x.data() }));
      res.json({ list: C.teamList(subs, team) });
      return;
    }
    if (p.endsWith("/attlog")) {   // 현황판 '출석부 알림'(1204 ⑤) — 주인만 · 보낸 기록(이름 없이) · 팀 켜짐
      if (who.uid !== team) { res.status(403).json({ error: "HB 만 볼 수 있습니다" }); return; }
      const subs = (await db().collection("rotapush").where("team", "==", team).get()).docs.map((x) => ({ uid: x.id, d: x.data() }));
      res.json({ atl: d.atl || {}, list: C.teamList(subs, team) });
      return;
    }
    if (p.endsWith("/test")) {
      const toks = C.tokensOf(d);
      if (!toks.length) { res.status(400).json({ error: "등록된 기기가 없습니다\n이 기기에서 알림을 먼저 켜 주세요" }); return; }
      const m = await C.testMsg(b.alert, now, ioFor(who.uid, Object.assign({}, d, base)), who.email);
      const out = await sendTo(who.uid, toks, m);
      res.json(Object.assign({ date: m.date, title: m.title }, out));
      return;
    }
    res.status(404).json({ error: "없는 길" });
  } catch (e) { console.warn("rotapush", e.message); res.status(500).json({ error: String(e.message || "서버 오류").slice(0, 200) }); }
});
