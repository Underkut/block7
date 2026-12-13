/* ⚠️ 만들어진 파일 — 손으로 고치지 말 것. tools/make-rotapush-core.sh 가 gcal-functions/src/attsheet-core.js 를 그대로 옮긴다(출석부 알림 1204 ⑤ — rotaAtt 와 같은 읽기). */
/* 부산 출석 시트 쓰기 — 판단 덩어리 (섬김 로테이션 1207-3, HB 2026-12-07)
 *
 * 'TLCB 예배 출석부(응답)' 첫 탭(폼 응답) 한 줄 = 한 번의 제출:
 *   타임스탬프 · 예배 날짜 · 작성자 · 예배 이름 · 출석 인원 · 이름마다 한 칸(O) · '특이 사항' · 그 뒤에 더한 이름 칸들
 * 칸은 **머리 글자로** 찾는다(HB 가 열 순서를 바꿔도 된다). 이름 칸 = 나머지 머리 글 전부.
 * 이 파일은 구글을 부르지 않는다 — 서버(attsheet.js)와 시험(tests/test_attsheet.js)이 함께 쓴다.
 * ⛔ 실제 성도 이름을 이 파일 · 시험에 적지 말 것(공개 저장소).
 */
const SVC = { F: "금요 예배", 1: "주일 1부 대예배", 2: "주일 2부 대예배", L: "라이프라인 예배", X: "특별예배" };
const SVC_KEYS = ["F", "1", "2", "L", "X"];
const MAX = { names: 150, name: 30, who: 20, win: 62, back: 120, undoMs: 24 * 3600e3, note: 500 };
const key = (s) => String(s == null ? "" : s).replace(/\s+/g, "");
const cell = (v) => String(v == null ? "" : v).trim();

// 예배 이름 글 → 갈래 (모르면 null)
function svcKey(s) {
  const x = String(s || "");
  if (/금요/.test(x)) return "F";
  if (/1\s*부/.test(x)) return "1";
  if (/2\s*부/.test(x)) return "2";
  if (/라이프\s*라인|\bLL\b/i.test(x)) return "L";
  if (/특별/.test(x)) return "X";
  return null;
}

// 머리줄 → 칸 자리 · 이름 칸. main = '특이 사항' 앞 이름들(처음 명단), dup = 같은 이름이 둘 넘는 칸
function headInfo(head) {
  const h = (Array.isArray(head) ? head : []).map((v) => cell(v).replace(/\s+/g, " "));
  const fix = { ts: -1, date: -1, who: -1, svc: -1, cnt: -1, note: -1 };
  h.forEach((t, j) => {
    const k = /타임스탬프|timestamp/i.test(t) ? "ts" : /날짜/.test(t) ? "date" : /작성자/.test(t) ? "who"
      : /예배\s*(이름|종류)/.test(t) ? "svc" : /인원/.test(t) ? "cnt" : /특이\s*사항|비고/.test(t) ? "note" : "";
    if (k && fix[k] < 0) fix[k] = j;
  });
  const skip = new Set(Object.values(fix).filter((j) => j >= 0)), people = [], by = new Map(), dup = [];
  h.forEach((t, j) => {
    if (skip.has(j) || !t) return;
    const k = key(t);
    if (by.has(k)) { if (!dup.includes(t)) dup.push(t); return; }   // 같은 이름 칸 둘 = 첫 칸을 쓴다
    by.set(k, j); people.push({ j, n: t, k });
  });
  const main = people.filter((p) => fix.note < 0 || p.j < fix.note).map((p) => p.n);
  const ok = fix.ts >= 0 && fix.date >= 0 && fix.svc >= 0;
  return { ok, fix, people, by, dup, main, width: h.length };
}

// 구글 시트 날짜 값(일 수, 1899-12-30 부터) ↔ 한국 시각
const DAY = 86400e3, EPOCH = Date.UTC(1899, 11, 30);
function serialOfKst(ms) { return Math.round((ms + 9 * 3600e3 - EPOCH) / 1000) / 86400; }
function ymdOfSerial(n) { return new Date(EPOCH + Math.floor(+n) * DAY).toISOString().slice(0, 10); }
function serialOfYmd(d) { return Math.round((Date.parse(d + "T00:00:00Z") - EPOCH) / DAY); }
const okYmd = (d) => { if (typeof d !== "string" || !/^\d{4}-\d\d-\d\d$/.test(d)) return false; const t = Date.parse(d + "T00:00:00Z"); return isFinite(t) && new Date(t).toISOString().slice(0, 10) === d; };
const mdOf = (d) => +d.slice(5, 7) + ". " + +d.slice(8, 10);   // '12. 6' — 폼 응답 꼴

// 예배 날짜 칸 → 'YYYY-MM-DD'. 숫자 = 날짜 값 · 글 '12. 6' (해 없음) = 타임스탬프 날짜에 가장 가까운 해
function dateOf(v, tsSerial) {
  if (typeof v === "number" && isFinite(v) && v > 20000) return ymdOfSerial(v);
  const s = cell(v);
  let m = s.match(/^(\d{4})\s*[.\-/]\s*(\d{1,2})\s*[.\-/]\s*(\d{1,2})/);
  if (m) { const d = m[1] + "-" + m[2].padStart(2, "0") + "-" + m[3].padStart(2, "0"); return okYmd(d) ? d : ""; }
  m = s.match(/^(\d{1,2})\s*[.\-/월]\s*(\d{1,2})/);
  if (!m) return "";
  const base = typeof tsSerial === "number" && tsSerial > 20000 ? ymdOfSerial(tsSerial) : "";
  if (!base) return "";
  const y = +base.slice(0, 4), mm = m[1].padStart(2, "0"), dd = m[2].padStart(2, "0");
  const c = [y - 1, y, y + 1].map((yy) => yy + "-" + mm + "-" + dd).filter(okYmd);
  c.sort((a, b) => Math.abs(Date.parse(a) - Date.parse(base)) - Math.abs(Date.parse(b) - Date.parse(base)));
  return c[0] || "";
}

// 더하기 계획 — names 는 출석한 분 전부(그 예배 전체 명단). add = 새 칸을 만들어도 되는 이름(주인만)
//   → { ok, cols:[j], newCols:[{ j, n }], miss:[이름], dup:[이름], why }
function planAdd(hi, names, add, owner) {
  if (!hi || !hi.ok) return { ok: false, why: "shape" };
  const list = [], seen = new Set();
  for (const n0 of Array.isArray(names) ? names : []) {
    const n = cell(n0).slice(0, MAX.name), k = key(n);
    if (!k || seen.has(k)) continue; seen.add(k); list.push(n);
  }
  if (!list.length) return { ok: false, why: "empty" };
  if (list.length > MAX.names) return { ok: false, why: "many" };
  const may = new Set((owner && Array.isArray(add) ? add : []).map(key));
  const cols = [], newCols = [], miss = [], dup = [];
  let next = Math.max(hi.width, 0);
  for (const n of list) {
    const k = key(n);
    if (hi.by.has(k)) { cols.push(hi.by.get(k)); if (hi.dup.some((d) => key(d) === k)) dup.push(n); continue; }
    if (!may.has(k)) { miss.push(n); continue; }
    const j = next++; newCols.push({ j, n }); cols.push(j);
  }
  if (miss.length) return { ok: false, why: "miss", miss };
  return { ok: true, cols, newCols, dup, count: cols.length };
}

// 특이 사항 글 다듬기(1207-3 ⑨, HB 피드백 R 8) — 줄바꿈은 살리고 앞뒤 빈칸만 걷음 · MAX.note 글자까지
const noteOf = (v) => String(v == null ? "" : v).replace(/\r\n?/g, "\n").trim().slice(0, MAX.note);

// 쓸 한 줄(구글 CellData) — 타임스탬프 · 날짜 · 작성자 · 예배 · 인원 · O · 특이 사항(머리 글자 칸이 있을 때만 · o.note)
//   dateNum = 앞 줄 날짜 칸이 날짜 값이면 true(같은 꼴로), 글이면 '12. 6' 글
function rowCells(hi, plan, o) {
  const width = Math.max(hi.width, ...plan.cols.map((j) => j + 1));
  const row = Array.from({ length: width }, () => ({}));
  const f = hi.fix;
  row[f.ts] = { userEnteredValue: { numberValue: o.ts }, userEnteredFormat: { numberFormat: { type: "DATE_TIME" } } };
  row[f.date] = o.dateNum
    ? { userEnteredValue: { numberValue: serialOfYmd(o.d) }, userEnteredFormat: { numberFormat: { type: "DATE", pattern: "M. d" } } }
    : { userEnteredValue: { stringValue: mdOf(o.d) } };
  if (f.who >= 0) row[f.who] = { userEnteredValue: { stringValue: cell(o.who).slice(0, MAX.who) } };
  row[f.svc] = { userEnteredValue: { stringValue: SVC[o.k] } };
  if (f.cnt >= 0) row[f.cnt] = { userEnteredValue: { numberValue: plan.count } };
  for (const j of plan.cols) row[j] = { userEnteredValue: { stringValue: "O" } };
  const nt = noteOf(o.note);
  if (nt && f.note >= 0) row[f.note] = { userEnteredValue: { stringValue: nt } };   // 칸이 없으면 적지 않음(서버가 알림) — 짐작해 다른 칸에 ✗
  return row;
}

// 데이터 줄이 최신이 위(내림차순)인가 — 맨 위 줄 타임스탬프가 맨 아래 줄보다 늦으면
function isDesc(rows, tsCol) {
  const t = (rows || []).slice(1).map((r) => (Array.isArray(r) ? r[tsCol] : null)).filter((v) => typeof v === "number");
  return t.length >= 2 && t[0] > t[t.length - 1];
}

// 날짜 창 읽기 — from ~ to 의 줄마다 { d, k, n:[이름], ts, t:특이 사항 }. O 칸만 · 모르는 예배는 뺌
function statePick(rows, hi, from, to) {
  const out = [];
  if (!hi || !hi.ok) return out;
  for (const r of (rows || []).slice(1)) {
    if (!Array.isArray(r)) continue;
    const ts = typeof r[hi.fix.ts] === "number" ? r[hi.fix.ts] : 0, d = dateOf(r[hi.fix.date], ts), k = svcKey(r[hi.fix.svc]);
    if (!d || !k || d < from || d > to) continue;
    const n = hi.people.filter((p) => /^[OoＯｏ○◯]$/.test(cell(r[p.j]))).map((p) => p.n);
    out.push({ d, k, n, ts, t: hi.fix.note >= 0 ? noteOf(r[hi.fix.note]) : "" });
  }
  return out;
}

// 되돌릴 줄 — 이 서버가 적은 타임스탬프(1초 안) · 작성자 · 예배가 같은 줄. 줄 번호(0 부터) 목록
function findUndo(rows, hi, log) {
  const out = [];
  if (!hi || !hi.ok || !log) return out;
  (rows || []).forEach((r, i) => {
    if (!i || !Array.isArray(r)) return;
    const ts = r[hi.fix.ts];
    if (typeof ts !== "number" || Math.abs(ts - log.ts) > 1 / 86400) return;
    if (cell(r[hi.fix.svc]) !== SVC[log.k]) return;
    if (hi.fix.who >= 0 && cell(r[hi.fix.who]) !== cell(log.who)) return;
    out.push(i);
  });
  return out;
}

// 받은 값 다듬기 — 날짜는 오늘 기준 MAX.back 일 전 ~ 내일
function checkAdd(b, today) {
  const d = String((b && b.d) || ""), k = String((b && b.k) || "");
  if (!okYmd(d)) return "날짜가 맞지 않습니다";
  if (!SVC[k]) return "예배가 맞지 않습니다";
  const lo = new Date(Date.parse(today) - MAX.back * DAY).toISOString().slice(0, 10), hi = new Date(Date.parse(today) + DAY).toISOString().slice(0, 10);
  if (d < lo || d > hi) return "적을 수 있는 날짜가 아닙니다";
  return "";
}

/* 2-3-2 '작성했습니다' 알림 (1204 ⑤, HB 12/8) — 교역자가 앱에서 적으면 rotaAtt /add 가 적은 그 자리에서 HB 기기로(시트를 지켜보는 서버 ✗).
 * 같은 분 · 같은 날 · 같은 예배를 6시간 안에 다시 적으면(고쳐 적기 · 되돌린 뒤 다시) 다시 알리지 않는다 — 기록은 서버만 쓰는 rotapush/{HB}.attw.
 * HB 자신이 적으면 · 되돌리기는 알리지 않는다. 글에 성도 이름 · 출석 내용 ✗(작성한 교역자 · 날 · 예배만). */
const DONE_MS = 6 * 3600e3, DONE_MAX = 60, APP = "https://sweeter.my/rotation/";
const doneKey = (d, k, uid) => d + "|" + k + "|" + uid;
function doneSkip(attw, k, now) {
  const o = {};
  Object.keys(attw || {}).filter((x) => typeof attw[x] === "number" && now - attw[x] < DONE_MS).sort((a, b) => attw[b] - attw[a]).slice(0, DONE_MAX).forEach((x) => { o[x] = attw[x]; });
  const skip = k in o; if (!skip) o[k] = now;
  return { skip, attw: o };
}
// total = 그 줄에 적힌 그 예배 전체 출석(앱이 늘 전체 명단을 보냄 · planAdd.count) — 숫자 하나만, 이름 ✗. 모르면 옛 글 그대로
function doneMsg(who, d, k, total) {
  const w = cell(who).slice(0, MAX.who) || "교역자", md = +d.slice(5, 7) + "/" + +d.slice(8, 10);
  return { title: "출석을 작성했습니다", body: w + (/교역자$/.test(w) ? "" : " 교역자") + " · " + md + " " + (SVC[k] || "예배") + " 출석을 작성했습니다" + (Number.isInteger(total) && total > 0 ? " · 총 " + total + "명" : "") + ".", link: APP + "?attv=1", tag: "rota-attv-" + d + k };
}
// FCM 메시지 — 섬김 로테이션 알림(rotapush-core fcmOf)과 같은 꼴 · 같은 등록 번호(rotapush/{HB}.tokens)
function pushOf(tokens, s) {
  return { tokens, notification: { title: s.title, body: s.body }, data: { type: "rota", url: s.link },
    webpush: { headers: { Urgency: "high", TTL: "43200" }, fcmOptions: { link: s.link }, notification: { tag: s.tag, icon: APP + "icon-192.png" } },
    android: { priority: "high", ttl: 43200e3 } };
}

module.exports = { DONE_MS, doneKey, doneSkip, doneMsg, pushOf, SVC, SVC_KEYS, MAX, key, noteOf, svcKey, headInfo, serialOfKst, ymdOfSerial, serialOfYmd, okYmd, mdOf, dateOf, planAdd, rowCells, isDesc, statePick, findUndo, checkAdd };
