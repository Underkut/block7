/* 교역자 로테이션 알림 (1123-B B4) — 서버 몫의 판단만 (파이어베이스 · 네트워크 없음). 시험: tests/test_rotapush.js
 *
 * 알림 글 · 보낼 때 · 설정 다듬기는 **앱과 한 벌**이다 — rotation/index.html 의 rotation-core 를 떼어 만든 rotation-core.gen.js 를 쓴다
 * (tools/make-rotapush-core.sh). 여기에는 서버만의 것 — 팀인가 · 무엇을 언제 읽나 · 한 사람 처리 · 상태 글 — 만 둔다.
 *
 * rotapush/{uid} = { team(HB uid), email, ok(확인된 이메일), on, tokens:{등록 번호:{at, ua}}, alerts:[…], at(다음 보낼 때 · 없으면 null),
 *                    last(마지막으로 훑은 때), fired:[열쇠 60], sent(마지막으로 보낸 때), claim?, err?,
 *                    chg?(false = '내 섬김 일정이 바뀌면 알림' 끔 — 없으면 켜짐, 1128 F1), chgSent?(마지막으로 보낸 자리 변경 알림 때),
 *                    nob?:['YYYY-MM-DD' 14개 — 불가한 날 알림을 이미 본 날, 1130 ⑨-2 · R7] }
 *   보안 규칙에 없다 = 서버만 읽고 쓴다(앱은 함수 rotapush 로만). 책 · ui · staff 칸 · users/{uid} 는 쓰지 않는다.
 */
const R = require("./rotation-core.gen.js");

const CLAIM_MS = 90e3;
const APP = R.RP_APP;
const ICON = APP + "icon-192.png";

const teamIdOk = (t) => typeof t === "string" && /^[A-Za-z0-9]{6,128}$/.test(t);
// 팀인가 — top = rota/{team} 에서 team 칸만 읽은 것(책은 안 읽음). 주인(HB)은 uid 가 같고 문서가 있을 때.
// 교역자는 확인된 이메일이 그 목록에 있을 때 — 보안 규칙 inTeam 과 같은 판단
function memberOk(top, who, team) {
  if (!top || !teamIdOk(team) || !who) return false;
  if (who.uid === team) return true;
  const em = String(who.email || "").toLowerCase();
  return !!em && who.ok === true && (Array.isArray(top.team) ? top.team : []).some((x) => String(x).toLowerCase() === em);
}
const tokensOf = (d) => Object.keys((d && d.tokens) || {});

// 한 사람 처리 — d = rotapush 문서, io = { member, tables, book, kts } (한 번씩만 읽게 memo 해서 넘긴다)
//   → { off?: 까닭, sends:[{ title, body, link, tag }], patch }
async function runDue(d, now, io) {
  const alerts = R.rpNorm(d.alerts), fired = Array.isArray(d.fired) ? d.fired.filter((x) => typeof x === "string") : [];
  const seen = new Set(fired), from = Math.max(+d.last || 0, now - R.RP_LATE);
  const due = R.rpDue(alerts, from, now).filter((x) => !seen.has(x.key));
  const sends = [], keys = [];
  if (due.length) {
    if (!(await io.member())) return { off: "팀 명단에서 빠져 알림을 껐습니다", sends: [], patch: { on: false, at: null, last: now } };
    for (const x of due) {
      keys.push(x.key);
      const need = R.rpNeeds(x.a), sun = R.visitSun(x.date);
      const book = need.book ? await io.book() : null;
      if (x.w.w === "mine" && !(book && R.rpMine(book, d.email, sun))) continue;   // 내 부산 주가 아니면 조용히
      const t = await io.tables();
      const m = R.rpMsg(x.a, { team: t.team, serve: t.serve, date: x.date, today: R.rpYmd(now), staff: book ? R.ktStaff(book, sun) : [], kts: need.kt ? await io.kts() : [] });
      if (m) sends.push({ title: m.title, body: m.body, link: R.rpLink(x.a, x.date), tag: "rota-" + x.a.id + "-" + x.date });
    }
  }
  return { sends, patch: { last: now, at: tokensOf(d).length && d.on !== false ? R.rpNext(alerts, now) : null, fired: fired.concat(keys).slice(-R.RP_MAX.fired) } };
}
// 시험 — 그 알림이 처음 말할 예배의 글을 지금. 표가 없거나 고른 것이 없으면 그렇다고 알리는 글
async function testMsg(alert, now, io, email) {
  const a = R.rpOne(alert) || R.rpDefault(), need = R.rpNeeds(a);
  const t = await io.tables(), book = need.book ? await io.book() : null, kts = need.kt ? await io.kts() : [];
  const p = R.rpPreview(a, { team: t.team, serve: t.serve, today: R.rpYmd(now), kts, staffOf: (sun) => (book ? R.ktStaff(book, sun) : []) });
  if (!p) return { title: "로테이션 시험 알림", body: "알림 길이 정상입니다.\n'" + a.n + "' 에 맞는 예배를 5주 안 시트 표에서 찾지 못했습니다.", link: R.rpLink(a, ""), tag: "rota-test", date: "" };
  const mine = a.when.some((w) => w.w === "mine") && a.when.every((w) => w.w === "mine") && !(book && R.rpMine(book, email, R.visitSun(p.date)));
  return { title: "[시험] " + p.msg.title, body: p.msg.body + (mine ? "\n(이 주는 내 부산 주가 아니라 실제로는 안 갑니다)" : ""), link: R.rpLink(a, p.date), tag: "rota-test", date: p.date };
}
// FCM 메시지 — 아이폰 홈 화면 앱에서 늦지 않게: Urgency high · TTL(12시간 넘게 늦은 알림은 버림). BLOCK7 등록 번호와 섞지 않는다
function fcmOf(tokens, s) {
  return {
    tokens, notification: { title: s.title, body: s.body }, data: { type: "rota", url: s.link },
    webpush: { headers: { Urgency: "high", TTL: "43200" }, fcmOptions: { link: s.link }, notification: { tag: s.tag, icon: ICON } },
    android: { priority: "high", ttl: 43200e3 },
  };
}
function statusOf(d, tok) {
  d = d || {};
  const toks = tokensOf(d);
  return { on: d.on !== false && toks.length > 0, devices: toks.length, mine: !!tok && toks.includes(tok), alerts: R.rpNorm(d.alerts),
    next: d.on !== false && toks.length ? d.at || null : null, sent: +d.sent || 0, err: String(d.err || ""), chg: d.chg !== false };
}
// /set — 다듬어 넣고 다음 때를 다시 셈(기기가 없으면 null — 틱에 안 걸림)
function setPatch(d, alerts, now) {
  const a = R.rpNorm(alerts), on = d.on !== false && tokensOf(d).length > 0;
  return { alerts: a, at: on ? R.rpNext(a, now) : null, last: now };
}

/* 내 자리 변경 알림 (1128 F1) — 책 문서 맨 위 chg · chgAt 을 HB 앱이 적고, 마지막 변경 뒤 R.CHG_QUIET 가 지나면 여기서 한 번에.
 * top = rota/{team} 문서(트랜잭션으로 읽고 chg 를 비운 것) · subs = rotapush where team == team 의 [{ uid, d }]
 *   → { sends: [{ uid, toks, msg }], skip: { 까닭: 수 } }   보낼 사람 = 주인 아님 · 켜짐 · 기기 있음 · 스위치 켜짐 · 팀(memberOk) · 그분 몫 줄이 있음 */
function chgDue(top, now) { return !!top && typeof top.chgAt === "number" && top.chgAt <= now - R.CHG_QUIET; }
function chgRun(top, subs, team, now) {
  const sends = [], skip = {}, no = (k) => { skip[k] = (skip[k] || 0) + 1; };
  if (!top || !top.chg) return { sends, skip };
  const book = R.pickDoc(null, top).book, today = R.rpYmd(now);
  for (const s of subs || []) {
    const d = (s && s.d) || {}, toks = tokensOf(d);
    if (!s || s.uid === team) { no("owner"); continue; }   // HB 가 바꾼 것은 HB 에게 안 보낸다
    if (d.on === false || !toks.length) { no("off"); continue; }
    if (d.chg === false) { no("switch"); continue; }
    if (!memberOk(top, { uid: s.uid, email: d.email, ok: d.ok === true }, team)) { no("team"); continue; }
    const p = R.personByEmail(book, d.email); if (!p) { no("person"); continue; }
    const msg = R.chgMsg(R.chgLines(book, top.chg, p.id, today)); if (!msg) { no("none"); continue; }
    sends.push({ uid: s.uid, toks, msg });
  }
  return { sends, skip };
}

/* 종 알림 기록 (1207-R R6b, HB 12/7) — 변경 알림을 보낼 때 같은 줄을 rota/{team}/bell/{uid} 에 남길 사람과 줄.
 * 푸시를 켰는지 · 스위치 · 기기와 상관없이(폰 알림을 껐거나 놓쳐도 앱의 종에 쌓이게) — 팀(memberOk)이고 책에 그 이메일의 사람이 있고 그분 몫 줄이 있는 분만.
 * who = [{ uid, email, ok }] (교역자 칸 staff/{uid} 의 email — 규칙이 로그인 이메일과 같게 지킴 · rotapush 의 email · ok) → [{ uid, pid, lines }]  HB(주인)는 뺀다. */
function bellRun(top, who, team, now) {
  const out = []; if (!top || !top.chg) return out;
  const book = R.pickDoc(null, top).book, today = R.rpYmd(now), seen = new Set();
  for (const w of who || []) {
    if (!w || !w.uid || w.uid === team || seen.has(w.uid) || !w.email) continue;
    if (!memberOk(top, { uid: w.uid, email: w.email, ok: w.ok === true }, team)) continue;
    const p = R.personByEmail(book, w.email); if (!p) continue;
    const lines = R.chgLines(book, top.chg, p.id, today); if (!lines.length) continue;
    seen.add(w.uid); out.push({ uid: w.uid, pid: p.id, lines });
  }
  return out;
}

/* 불가한 날 알림 (1130 ⑨-2 · 1207-R R7, HB 12/7) — 날마다 10시(R.nobRemind 가 창을 정함)에 그 팀 책을 읽고 R.nobNeed 가 정한 것만, **아직인 분께만** · 같은 날 한 번.
 *   부산 = 매주 월요일 'M월 D일까지의 부산 일정' · 분당 = 다음 달 여는 날 · 마감 전날(기간은 팀마다 책 pnw — 그래서 날마다 책을 읽는다, 하루 한 번).
 * d = rotapush 문서 · top = rota/{team} 문서 · staff = rota/{team}/staff/{uid} 문서(HB 는 null — 책에 바로 적음) · rem = R.nobRemind(now)
 *   → { msg?, why } — why: off(꺼짐 · 기기 없음) · done(이미 오늘 봄) · team(팀 밖) · none(보낼 것 없음 · 이미 체크) · send
 *   본 열쇠(rem.key = 그 날 'YYYY-MM-DD')는 rotapush 문서 nob 에 남긴다(보낼 것이 없어도 — 창 안 틱마다 다시 읽지 않게). 옛 열쇠('YYYY-MM|open')는 밀려 사라진다. */
const NOB_KEEP = 14;
function nobSkip(d, rem) {
  if (!rem) return "none";
  if (!d || d.on === false || !tokensOf(d).length) return "off";
  return (Array.isArray(d.nob) ? d.nob : []).includes(rem.key) ? "done" : "";
}
function nobDecide(d, uid, top, staff, rem, now) {
  const sk = nobSkip(d, rem); if (sk) return { why: sk };
  if (!memberOk(top, { uid, email: d.email, ok: d.ok === true }, d.team)) return { why: "team" };
  const book = R.pickDoc(null, top).book;
  const msg = R.nobMsg(R.nobNeed(book, d.email, staff, R.rpYmd(now)));
  return msg ? { why: "send", msg } : { why: "none" };
}
function nobKeys(d, key) { return (Array.isArray(d && d.nob) ? d.nob : []).filter((x) => typeof x === "string" && x !== key).concat(key).slice(-NOB_KEEP); }
// HB 현황판 '알림 안 켠 분' — 그 팀 rotapush 문서들에서 이메일 · 켜짐만(설정 · 등록 번호 · 시각은 내보내지 않는다)
function teamList(subs, team) {
  const out = [];
  for (const s of subs || []) { const d = (s && s.d) || {}; if (!s || s.uid === team || !d.email) continue;
    out.push({ email: String(d.email).toLowerCase(), on: d.on !== false && tokensOf(d).length > 0 }); }
  return out.sort((a, b) => (a.email < b.email ? -1 : a.email > b.email ? 1 : 0));
}

/* 출석부 입력 알림 (1204 ⑤, HB 12/8) — 때 · 글은 앱과 한 벌(R.baAlarm · baAlarmMiss · baAlarmMsg · baHbMsg). 여기는 받는 사람 · 기록만.
 * book = 팀 책 · due = { v, slot }(R.baAlarm 한 줄) · subs = 그 팀 rotapush 문서들 · have = 서버가 그 부산 일정 날짜 창을 시트에서 읽은 것(R.baHave)
 *   → { sends:[{ uid, toks, msg }], log | null } — 안 적힌 예배가 없으면 log 도 없다(보낼 것 없음).
 * 받는 분 = 그 부산 일정 who 의 교역자 중 팀(memberOk)이고 알림을 켠 분. HB 가 담당이면 HB 는 교역자 글만(2-3-1 겹치지 않게).
 * HB 몫(2-3-1) = 교역자마다 보냈나(ok) — 못 보냈으면 '알림을 켜지 않았습니다'. 기록 log = { id, at, n, m:['날짜|예배'], to:[{ p, ok }] } (이름 · 출석 ✗) */
function attRun(top, book, due, subs, team, have) {
  const v = due.v, slot = due.slot, miss = R.baAlarmMiss(book, v, slot.at, have);
  if (!miss.length) return { sends: [], log: null };
  const m = R.baAlarmMsg(v, miss), sends = [], who = [], to = [], hb = (subs || []).find((x) => x.uid === team), hbEm = hb && String((hb.d || {}).email || "").toLowerCase();
  const on = (d) => d && d.on !== false && tokensOf(d).length > 0;
  for (const pid of v.who || []) {
    const p = (book.people || []).find((x) => x.id === pid && !x.del); if (!p) continue;
    const em = String(p.email || "").toLowerCase();
    const sub = em ? (subs || []).find((x) => String((x.d || {}).email || "").toLowerCase() === em && memberOk(top, { uid: x.uid, email: em, ok: x.uid === team || (x.d || {}).ok === true }, team)) : null;
    const ok = !!(sub && on(sub.d));
    if (ok) sends.push({ uid: sub.uid, toks: tokensOf(sub.d), msg: m });
    to.push({ p: pid, ok: ok ? 1 : 0 });
    if (!(sub && sub.uid === team) && !(hbEm && em === hbEm)) who.push({ name: p.name || "교역자", ok });
  }
  if (hb && on(hb.d) && who.length) sends.push({ uid: team, toks: tokensOf(hb.d), msg: R.baHbMsg(v, who, m) });
  return { sends, log: { id: slot.id, at: slot.at, n: String(slot.n), m: miss.map((x) => x.d + "|" + x.k), to } };
}
// 기록 더하기 — 같은 때(id)가 이미 있으면 null(두 번 안 보냄). 부산 일정마다 40줄 · 21일 지난 일정은 걷음
const ATL_MAX = 40, ATL_DAYS = 21;
function attLogAdd(atl, vdate, log, now) {
  const out = {}, cut = R.rpYmd(now - ATL_DAYS * 864e5);
  for (const k of Object.keys(atl || {})) if (/^\d{4}-\d\d-\d\d$/.test(k) && k >= cut && Array.isArray(atl[k])) out[k] = atl[k].slice(-ATL_MAX);
  if ((out[vdate] || []).some((x) => x && x.id === log.id)) return null;
  out[vdate] = (out[vdate] || []).concat([log]).slice(-ATL_MAX);
  return out;
}

module.exports = { attRun, attLogAdd, ATL_MAX, ATL_DAYS, R, CLAIM_MS, teamIdOk, memberOk, tokensOf, runDue, testMsg, fcmOf, statusOf, setPatch, chgDue, chgRun, bellRun, nobSkip, nobDecide, nobKeys, teamList };
