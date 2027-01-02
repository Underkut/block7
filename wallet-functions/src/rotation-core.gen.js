/* ⚠️ 만들어진 파일 — 손으로 고치지 말 것. tools/make-rotapush-core.sh 가 rotation/index.html 의 <script id="rotation-core"> 에서 떼어 만든다.
 * 교역자 로테이션 알림 서버(rotapush.js)가 앱과 같은 판단(알림 글 · 보낼 때 · 시트 표 읽기)을 쓰려고. */
module.exports = (function () {

// 교역자 로테이션 — 화면 없이 도는 판단. tests/test_rotation.js 가 이것만 떼어 시험한다.
// ⚠️ 여기 이름 · 숙소는 넣지 말 것(공개 저장소). 실제 자료는 HB 파이어베이스 rota/{uid} 에만 산다.
//
// 자료 모양(book) — 1114-R '정해 둔 것':
//   people : 교역자 · 성도 인도자 { id, name, kind?:'lay', roles:['preach','offer','lead','busan'], no:['sun1|preach', 'fri1|preach' (AWAKE · fri2 REVIVED · fri3 ENCOUNTER · friw WORSHIP NIGHT, 1128-3), …], at, by, del? }
//            kind 'lay' = 교역자가 아니라 성도로서 예배인도를 하는 분(HB 11/14). 없으면 교역자.
//            away:[{from,to,note}] = 안 되는 날(부재, R5) · pin:['성찬주'] = 그 표시가 있는 주에는 분당에 있어야 함(고정 조건, R5)
//            no = 그 일을 맡아도 안 들어가는 예배(HB 11/14). 없으면 모든 예배 — 예전 자료도 그대로 '모두'.
//   slots  : 분당 예배 자리 (옛 이름 판교)   { id:'날짜|예배|역할', date, svc, role, who:[사람 id], txt:'담임목사님' 같은 글, lock, at, by, del? }
//   visits : 부산 방문       { id:'v|날짜', date, who:[사람 id], days:'금토일', lead?:{ fri|sun|ll: { m, p? } }, stay:[], travel:[], mates?:[{ n, p? }], meet?:{ k, … }, note, at, by, del? }
//            동행 mates · 모임 meet 은 1116-2 B 부터 — 그 전의 글 세 칸(staff 동행 · group 주일모임 · edu 교육)은 읽을 때 옮긴다(normVisit).
//            날짜는 보통 주일이지만 성탄(목) · 송구영신(수)처럼 다른 날도 된다(시트 2025-12 실제). 한 주에 방문이 여럿일 수 있다.
//   marks  : 그 주 교회 일정 { id:'m|주일', sun, tags:['성찬주'], note, at, by, del? }
//   opts   : 고르는 목록 { id:'o|종류|…', type:'stay'(숙소)|'mode'(교통편)|'cat'(특이사항 갈래), name, kind?, cost?(숙소 1박 평소 금액), ord, at, by, del? }
//            목록이 한 번도 손대지 않은 종류는 저장하지 않고 기본값을 보여 준다(optList). 처음 고칠 때 기본값을 정해진 id 로 적는다(ensureOpts).
//   visits[].issues : 특이사항 [{ cat:'예배팀', text }] — 메모(note)와 따로 (HB 11/14). visits[].hot : 메모 '중요'(빨강, 목록에도) · note : 메모 '일반'(판 안에서만, 1117-Z 5b). 나중에 교회 보고서의 부산 보고서를 여기에 잇는다(R7).
// 모든 줄은 at(고친 때) · by(누가 — 처음엔 HB, R6 부터 교역자 각자)를 갖는다. 지우면 내용을 비우고 del:true 만 남긴다(표지).
// 부산 교역자는 visits 한 곳에만 적는다. 예배 구성의 '부산 교역자' 줄은 visits 에서 읽어 보여 준다.
const APP_VERSION = 'v. 27-0102-2';
const DOW = ['일', '월', '화', '수', '목', '금', '토'];
// 보여 줄 때 일요일 **하루만** 쓸 땐 '주일' (HB 11/16) — '토일' · '금토일' 처럼 묶을 땐 '일' 그대로(1116-2 A). 자료(days 글자 · 교통 시각)는 '일'
const DOWS = DOW.map(c => (c === '일' ? '주일' : c));
function dayS(s) { s = String(s || ''); return s === '일' ? '주일' : s; }
function timeS(t) { return String(t || '').replace(/^일/, '주일'); }
// 예배 — off: 그 주 주일에서 며칠 뒤인가. ⚠️ 모든 주간은 **주일에 시작**한다(HB 11/14): 주일 → 화 → 수 → 금 → 토
const SVC = {
  sun1: { label: '1부', short: '1부', off: 0 }, sun2: { label: '2부', short: '2부', off: 0 }, sun3: { label: '3부', short: '3부', off: 0 },
  ll: { label: '라이프라인', short: 'LL', off: 0 }, fri: { label: '금요예배', short: '금요', off: 5 }, wed: { label: '수요예배', short: '수요', off: 3 },
  tue: { label: '화요예배', short: '화요', off: 2, past: true },   // 2026-05 까지 (그 뒤 수요예배로) — 옛 기록을 담으려고만 둔다
};
const SUN4 = ['sun1', 'sun2', 'sun3', 'll'];
const ROLE = { preach: '설교', offer: '헌금인도', lead: '예배인도', notice: '광고' };   // notice = WN 광고(매월 마지막 금요일, HB 11/14)
// 시트 '예배 구성' 에 실제 있는 칸만 (예배 × 역할)
const GRID = [
  ['sun1', 'preach'], ['sun2', 'preach'], ['sun3', 'preach'], ['ll', 'preach'],
  ['sun1', 'offer'], ['sun2', 'offer'], ['sun3', 'offer'], ['ll', 'offer'],
  ['sun2', 'lead'], ['ll', 'lead'],
  ['fri', 'preach'], ['fri', 'offer'], ['fri', 'notice'],
  ['wed', 'preach'], ['wed', 'offer'],
  ['tue', 'preach'], ['tue', 'offer'],
];
const PROLES = { preach: '설교', offer: '헌금', lead: '예배인도', busan: '부산' };
// 일마다 있는 예배 (시트 '예배 구성' 칸 그대로)
const ROLE_SVCS = { preach: ['sun1', 'sun2', 'sun3', 'll', 'fri', 'wed'], offer: ['sun1', 'sun2', 'sun3', 'll', 'fri', 'wed'], lead: ['sun2', 'll'] };
const DAYS = ['토일', '토일월', '금토일', '금토일월', '목금토일', '수목', '목'];
const MARK_TAGS = ['성찬주', '극동방송', '종려주일', '부활주일', '성탄', '송구영신'];
/* 숙소 상태 (1116-2 C, HB 11/16) — 호텔과 성도님 댁이 다르다. 값은 둘이 같은 말: '' 미정 · pre 예약 전 / 대화 전 · ask 대화 중(댁만) · done 예약 완료 / 대화 완료 · cancel 취소.
   옛 값('' · ask · done · cancel)은 그대로 읽힌다 — 다만 호텔의 ask(예전 글자 '대화 중')는 '예약 전'(pre)으로 옮겨 읽는다(normStay). */
const STAY_ST = {
  hotel: [['', '미정'], ['pre', '예약 전'], ['done', '예약 완료'], ['cancel', '취소']],
  home: [['', '미정'], ['pre', '대화 전'], ['ask', '대화 중'], ['done', '대화 완료'], ['cancel', '취소']],
};
function stayStOf(kind, status) { const l = STAY_ST[kind === 'home' ? 'home' : 'hotel']; if (l.some(x => x[0] === status)) return status; return status === 'ask' ? 'pre' : ''; }
function stayStName(s) { const k = s && s.kind === 'home' ? 'home' : 'hotel', st = stayStOf(k, s && s.status); return STAY_ST[k].find(x => x[0] === st)[1]; }
// 숙소 쓰는 사람 (1116-2 C) — 동행 스텝이 있을 때만 묻는다. 값은 예전 그대로('' · 남 · 여)
const STAY_FOR = [['', '함께'], ['남', '남 숙소'], ['여', '여 숙소']];
function stayForAsk(v, i, d) { return !!(((v && v.mates) || []).length || (d && d.for) || ((v && v.stay) || []).some((s, k) => k !== i && s.status !== 'cancel')); }
// 성도님 댁은 취소 기한 · 예약 화면이 없다 — 화면에서 감추고, 알림 · 표에서도 호텔 것만 본다
function stayHotel(s) { return !!s && s.kind !== 'home'; }

// 칸 이름 — 주일은 '1부 헌금인도', 주중은 짧게 '수요 헌금'(줄바꿈 안 되게, HB 11/14), 마지막 금요일 광고는 'WN 광고'
function slotLabel(svc, role) {
  if (isSpec(svc)) return '특별 ' + (role === 'lead' ? '예배인도' : role === 'offer' ? '헌금' : ROLE[role]);   // 이름은 slotLabelB(책을 아는 곳)
  if (role === 'notice') return 'WN 광고';
  if (role === 'offer' && SVC[svc].off !== 0) return SVC[svc].short + ' 헌금';
  return SVC[svc].short + ' ' + (role === 'lead' ? '예배인도' : ROLE[role]);
}
// 부산 금요예배 이름 — 시트의 금1 · 금2 · 금3 (HB 11/14: 풀네임으로)
const FRI_NAMES = ['', 'AWAKE', 'REVIVED', 'ENCOUNTER'];
function friName(sun) { return FRI_NAMES[busanFri(sun)] || ''; }
// 첫째 금요일(AWAKE)만 '금요예배'가 아니라 '금요기도회', 그 날 '설교'는 '기도인도' (HB 12/2 · 1202 A나 2) — 자료 이름(fri1 · preach)은 그대로, 화면 글자만
function friPray(date) { return dowOf(date) === 5 && busanFri(addDays(date, 2)) === 1; }
function friWord(date) { return friPray(date) ? '금요기도회' : '금요예배'; }
function roleWord(role, svc, date) { return role === 'preach' && svc === 'fri' && date && friPray(date) ? '기도인도' : ROLE[role]; }
// 그 달의 마지막 금요일인가 (WN 광고 칸이 있는 날)
function isLastFri(ymd) { return dowOf(ymd) === 5 && addDays(ymd, 7).slice(0, 7) !== ymd.slice(0, 7); }

/* ---- 분당 특별예배 (1116-2 E, HB 11/17) ----
   성탄 전야(목 저녁) · 성탄(금 오전) · 송구영신처럼 정해진 예배(주일 · 수 · 금) 밖의 분당 예배. 예배 하나 = specs 한 줄:
   { id: 'x|날짜|k'(k = 그 날 몇 번째, 1~9), date, t?: 때(새벽 · 오전 · 오후 · 저녁 · 'HH:MM'), n: 예배 이름, roles: 자리(설교 · 헌금 · 예배인도 중), rest?: 그 날 정해진 수요 · 금요예배는 쉼 }.
   자리 사람은 보통 자리(slots)와 같은 모양 — id '날짜|xk|역할'(svc = 'x1' ~ 'x9'). 그래서 고르기 판 · 겹침(부산에 있는 날) · 내 일정 · 사람 × 주 · 월 달력이 그대로 따라온다.
   예배를 지우면 그 자리들도 지운다(dropSpec). 고치는 것은 HB 만(교역자 칸에 없음). */
const SPEC_ROLES = ['preach', 'offer', 'lead'], SPEC_NAMES = ['성탄 전야 예배', '성탄 예배', '송구영신 예배'];
function isSpec(svc) { return /^x[1-9]$/.test(String(svc || '')); }
// SVC 를 찾을 때 특별예배도 깨지지 않게 — 정해진 예배가 아니면 '특별'
function svcI(svc) { return SVC[svc] || { label: '특별예배', short: '특별', off: -1, spec: true }; }
function specId(date, k) { return 'x|' + date + '|' + k; }
function normSpec(o) {
  if (!o || typeof o !== 'object') return null;
  const [x, date, k] = String(o.id || '').split('|'); if (x !== 'x' || !isYmd(date) || !/^[1-9]$/.test(k || '')) return null;
  const b = base(o); b.date = date; b.k = +k; if (b.del) return b;
  b.n = str(o.n, 40); if (!b.n) return null;
  const t = str(o.t, 10); if (t) b.t = t;
  b.roles = Array.isArray(o.roles) ? SPEC_ROLES.filter(r => o.roles.includes(r)) : ['preach', 'offer'];
  if (o.rest && [3, 5].includes(dowOf(date))) b.rest = true;   // 그 날 정해진 수요 · 금요예배는 쉼
  return b;
}
function specOf(book, date, svc) { return isSpec(svc) ? live(book.specs || []).find(x => x.date === date && x.k === +svc.slice(1)) || null : null; }
// 기간 안의 특별예배 — 날짜 · 때 순
function specsIn(book, from, to) { return live(book.specs || []).filter(x => x.date >= from && x.date <= to).sort((a, b) => (a.date !== b.date ? (a.date < b.date ? -1 : 1) : evTKey(a.t) < evTKey(b.t) ? -1 : evTKey(a.t) > evTKey(b.t) ? 1 : a.k - b.k)); }
// 그 날 정해진 예배가 쉬는가 — 쉬게 한 특별예배
function restOn(book, date) { return live(book.specs || []).find(x => x.date === date && x.rest) || null; }
// 자리 이름 — 특별예배면 그 예배 이름: '성탄 예배 설교'
function slotLabelB(book, date, svc, role) { const sp = specOf(book, date, svc); return sp ? sp.n + ' ' + (role === 'lead' ? '예배인도' : ROLE[role]) : svc === 'fri' && role === 'preach' && friPray(date) ? '금요 기도인도' : slotLabel(svc, role); }
function nextSpecK(book, date) { for (let k = 1; k <= 9; k++) if (!(book.specs || []).some(x => x.id === specId(date, k))) return k; return 0; }
// 특별예배 지우기 — 예배 줄과 그 자리들(지운 표지)
function dropSpec(book, id, by, now) {
  const sp = (book.specs || []).find(x => x.id === id && !x.del); if (!sp) return false;
  for (const r of SPEC_ROLES) drop(book, 'slots', slotId(sp.date, 'x' + sp.k, r), by, now);
  return drop(book, 'specs', id, by, now);
}

/* ---- 날짜 (서울 날짜 문자열 'YYYY-MM-DD' 만 다룬다) ---- */
const isYmd = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z'));
function ymdUTC(d) { return d.toISOString().slice(0, 10); }
function addDays(ymd, n) { const d = new Date(ymd + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return ymdUTC(d); }
function dowOf(ymd) { return new Date(ymd + 'T00:00:00Z').getUTCDay(); }
function mdOf(ymd) { return (+ymd.slice(5, 7)) + '/' + (+ymd.slice(8, 10)); }
function sunOf(ymd) { return addDays(ymd, -dowOf(ymd)); }   // 그 날이 속한 주의 **시작** 주일 (주일 ~ 토)
// 부산 방문은 '금토일' 처럼 주일에 끝난다 — 방문 날짜에서 그 주일(그 날이거나 다음 주일)을 찾을 때만 쓴다
function visitSun(ymd) { return addDays(ymd, (7 - dowOf(ymd)) % 7); }
// 그 주(주일 시작)의 금요일에 있는 부산 금요예배 이름
function weekFriName(sun) { return friName(addDays(sun, 7)); }
function nthOf(ymd) { return Math.ceil(+ymd.slice(8, 10) / 7); }
function svcDate(sun, svc) { return addDays(sun, SVC[svc].off); }
// 그 주 부산 금요예배 — 그 달의 첫째 · 둘째 · 셋째 금요일에만 있다 (시트 '금1 · 금2 · 금3', 2025-01 ~ 2026-05 모두 맞음)
function busanFri(sun) { const n = nthOf(addDays(sun, -2)); return n <= 3 ? n : 0; }
// 그 달의 주일들
function monthSundays(ym) {
  let d = ym + '-01'; d = addDays(d, (7 - dowOf(d)) % 7);
  const out = []; while (d.slice(0, 7) === ym) { out.push(d); d = addDays(d, 7); }
  return out;
}
function addMonths(ym, n) { const y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1 + n; const d = new Date(Date.UTC(y, m, 1)); return ymdUTC(d).slice(0, 7); }

/* ---- 다듬기: 모르는 값은 버린다. 클라우드 · 기기 어느 쪽에서 와도 같은 모양이 되게 ---- */
const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const num = (v) => (typeof v === 'number' && isFinite(v) && v > 0 ? Math.floor(v) : 0);
const ids = (v) => (Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string' && x).map(x => x.slice(0, 40)))].slice(0, 6) : []);
function base(o) { const b = { id: str(o.id, 80), at: num(o.at), by: str(o.by, 64) }; if (o.del) b.del = true; return b; }
function ranges(v) { return (Array.isArray(v) ? v : []).filter(x => x && isYmd(x.from) && isYmd(x.to || x.from)).map(x => { const a = { from: x.from, to: x.to && x.to >= x.from ? x.to : x.from }; const n = str(x.note, 40); if (n) a.note = n; return a; })
    .sort((a, c) => (a.from < c.from ? -1 : 1)).slice(-40); }
/* 칸마다 고친 때 (R6): 줄 전체의 at 으로 겨루면 HB 가 같은 방문의 메모만 고쳐도 교역자가 적은 숙소가 밀린다.
   그래서 교역자도 적는 칸(숙소 · 교통 · 부재 · 가능 일정)은 따로 f+'At'(고친 때) · f+'By'(교역자가 적었으면 그 사람 id) 를 둔다. */
function fieldStamp(b, o, f) { const at = num(o[f + 'At']); if (at) { b[f + 'At'] = at; const by = str(o[f + 'By'], 40); if (by) b[f + 'By'] = by; } }
function normPerson(o) {
  if (!o || typeof o !== 'object' || !str(o.id, 80)) return null;
  const b = base(o); if (b.del) return b;
  b.name = str(o.name, 30); if (!b.name) return null;
  if (o.kind === 'lay' || o.kind === 'other') b.kind = o.kind;   // lay = 성도 인도자 · other = 담임 · 초청(담임목사님 · 사모님 · 강사)
  const al = Array.isArray(o.alias) ? [...new Set(o.alias.map(x => str(x, 30)).filter(Boolean))].slice(0, 6) : [];
  if (al.length) b.alias = al;   // 시트에 다르게 적힌 이름 (글 → 사람 옮기기에 씀)
  const em = str(o.email, 80).toLowerCase(); if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) b.email = em;   // 로그인 계정 (내 일정 · R6)
  // 부재(away) · 가능 일정(can, R6) — 같은 모양: 기간 + 까닭. 칸마다 고친 때(awayAt · canAt)와 누가(awayBy · canBy, 교역자가 적었으면 그 사람 id)
  for (const f of ['away', 'can']) { const r = ranges(o[f]); if (r.length) b[f] = r; fieldStamp(b, o, f); }
  const pin = Array.isArray(o.pin) ? [...new Set(o.pin.map(t => str(t, 20)).filter(Boolean))].slice(0, 6) : [];
  if (pin.length) b.pin = pin;
  if (o.bul === true) b.bul = true;   // 주보 담당 순번에 듦 (1117-Z 2c)
  b.roles = Array.isArray(o.roles) ? Object.keys(PROLES).filter(r => o.roles.includes(r)) : [];
  const noKeys = GRID.map(g => g[0] + '|' + g[1]).concat(FRI4.flatMap(f => ['preach', 'offer'].map(r => f[0] + '|' + r)));   // 금요 네 갈래 칸(1128-3)도 허락
  const no = Array.isArray(o.no) ? o.no.filter(k => typeof k === 'string' && noKeys.includes(k)) : [];
  if (no.length) b.no = noKeys.filter(k => no.includes(k));
  return b;
}
// 그 사람이 그 예배의 그 일을 맡나 — 일(roles)을 맡고, 그 예배를 빼 두지(no) 않았으면
// 금요예배 네 갈래(1128-3, HB 11/28) — 설교 · 헌금을 AWAKE · REVIVED · ENCOUNTER · WORSHIP NIGHT 마다 따로 정한다.
// 첫 · 둘 · 셋째 금요일 = 부산 주간 금요(busanFri), 매월 마지막 금요일 = WN(첫 셋이 먼저). 그 밖의 금요일(다섯 번 있는 달의 넷째)은 이름이 없어 옛 칸 'fri|일' 하나로 본다.
// 옛 칸 'fri|일' 은 '금요 전부 뺌' — 읽을 때만 네 칸 모두 뺀 것으로 보고, 사람이 눌러 고칠 때 네 칸으로 풀어 적는다(friNoOpen).
const FRI4 = [['fri1', 'AWAKE'], ['fri2', 'REVIVED'], ['fri3', 'ENCOUNTER'], ['friw', 'WORSHIP NIGHT']];
const FRI4K = FRI4.map(f => f[0]);
function friKey(date) { if (dowOf(date) !== 5) return ''; const n = busanFri(addDays(date, 2)); return n ? 'fri' + n : isLastFri(date) ? 'friw' : ''; }
// 판에 보이는 예배 칸 — 일(설교 · 헌금)의 '금요' 는 네 갈래로 펼친다
function roleSvcsUI(r) { return (ROLE_SVCS[r] || []).flatMap(x => x === 'fri' && (r === 'preach' || r === 'offer') ? FRI4K : [x]); }
function svcShortUI(k) { const f = FRI4.find(x => x[0] === k); return f ? f[1] : SVC[k].short; }
function friNoOpen(no, r) { return no.includes('fri|' + r) ? no.filter(k => k !== 'fri|' + r).concat(FRI4K.map(k => k + '|' + r)) : no; }
// date 를 주면 금요는 그 날의 갈래로 본다(없으면 옛 칸 'fri' 만)
function canDo(p, svc, role, date) { if (role === 'notice') role = 'offer';   // WN 광고는 헌금 맡는 분들이
  if (!p || p.del || !p.roles.includes(role)) return false; if (role === 'busan') return true;
  const no = p.no || [], fk = svc === 'fri' && date ? friKey(date) : '';
  return !no.includes(svc + '|' + role) && !(fk && no.includes(fk + '|' + role)) && !(FRI4K.includes(svc) && no.includes('fri|' + role)); }
// 주일 설교 접기 — 비어 있지 않은 설교가 모두 같으면(빈 칸은 셈하지 않음) 접어도 된다 (HB 11/14: 빈 칸 때문에 안 접히던 것)
function preachFold(book, plan, pm) { const g = groupRole(book, plan, 'preach', SUN4, pm); return g.length <= 1; }
// 글 → 사람: 그 사람 이름(띄어쓰기 무시)이나 다른 이름으로 시작하는 글 자리를 사람으로 바꾼다. 남는 괄호 글은 그대로 둔다('(녹화)').
function textToPerson(book, pid, by, now) {
  const p = book.people.find(x => x.id === pid && !x.del); if (!p) return 0;
  const keys = [p.name].concat(p.alias || []).map(x => x.replace(/\s+/g, '')).filter(Boolean);
  let n = 0;
  for (const s of live(book.slots)) { if (!s.txt) continue; const t = s.txt.replace(/\s+/g, ''), k = keys.find(x => t.startsWith(x)); if (!k) continue;
    const rest = t.slice(k.length).trim(); if (rest && !/^\(.*\)$/.test(rest)) continue;
    if (put(book, 'slots', Object.assign({}, s, { who: s.who.includes(pid) ? s.who : s.who.concat(pid), txt: rest }), by, now)) n++; }
  return n;
}
function countTextFor(book, pid) { const p = book.people.find(x => x.id === pid); if (!p) return 0; const keys = [p.name].concat(p.alias || []).map(x => x.replace(/\s+/g, ''));
  return live(book.slots).filter(s => s.txt && keys.some(k => { const t = s.txt.replace(/\s+/g, ''); if (!t.startsWith(k)) return false; const r = t.slice(k.length); return !r || /^\(.*\)$/.test(r); })).length; }
// 그 달에 자료가 있을 때만 보이는 예배 (화요예배 — 옛 기록)
function svcShown(book, svc, dates) { return !SVC[svc].past || live(book.slots).some(x => x.svc === svc && dates.includes(sunOf(x.date))); }
function slotId(date, svc, role) { return date + '|' + svc + '|' + role; }
function normSlot(o) {
  if (!o || typeof o !== 'object') return null;
  const [date, svc, role] = String(o.id || '').split('|');
  if (isSpec(svc)) {   // 분당 특별예배 자리 (1116-2 E) — 아무 날 · 설교 · 헌금 · 예배인도
    if (!isYmd(date) || !SPEC_ROLES.includes(role)) return null;
    const b = base(o); b.date = date; b.svc = svc; b.role = role; if (b.del) return b;
    b.who = ids(o.who); b.txt = str(o.txt, 30); if (o.lock) b.lock = true;
    return b;
  }
  if (!isYmd(date) || !SVC[svc] || !ROLE[role] || !GRID.some(g => g[0] === svc && g[1] === role)) return null;
  if (svcDate(sunOf(date), svc) !== date) return null;   // 수요 자리가 수요일이 아니면 버린다
  if (role === 'notice' && !isLastFri(date)) return null;  // WN 광고는 마지막 금요일에만
  const b = base(o); b.date = date; b.svc = svc; b.role = role; if (b.del) return b;
  b.who = ids(o.who); b.txt = str(o.txt, 30); if (o.lock) b.lock = true;
  return b;
}
function visitId(date) { return 'v|' + date; }
/* 부산에서 누가 인도하나 (R11 → R12 A, HB 11/16) — 금요예배 · 주일예배 · 라이프라인 셋 다 같은 세 갈래, 머무는 날과는 따로 받는다.
   lead = { fri | sun | ll: { m, p? } } — m: staff(내려간 교역자) · lay(성도 인도자, p = 그분 id) · relay(중계 = 분당 예배를 화면으로 받음, 인도자 없음).
   칸이 없으면 '비움'(아직 안 정함). 기본은 비움.
   옛 모양(R11 · b8)은 읽을 때 옮긴다: fri · ll = true → 교역자 · sunLead 'staff' | 'lay'(+ sunLay). 쓸 때는 lead 하나만(옛 칸은 다시 쓰지 않는다). */
const LEAD_SVC = ['fri', 'sun', 'll'], LEAD_MODE = ['staff', 'lay', 'relay'];
const LEAD_NAME = { fri: '금요예배', sun: '주일예배', ll: '라이프라인' }, LEAD_MNAME = { staff: '교역자', lay: '성도', relay: '중계' };
function normLead(o) {
  const out = {}, one = (x) => { if (!x || typeof x !== 'object' || !LEAD_MODE.includes(x.m)) return null;
    const r = { m: x.m }; if (x.m === 'lay') { const pid = str(x.p, 80); if (pid) r.p = pid; } return r; };
  if (o.lead && typeof o.lead === 'object' && !Array.isArray(o.lead)) { for (const k of LEAD_SVC) { const r = one(o.lead[k]); if (r) out[k] = r; } return out; }
  if (o.fri) out.fri = { m: 'staff' };
  if (o.sunLead === 'staff' || o.sunLead === 'lay') out.sun = one({ m: o.sunLead, p: o.sunLay });
  if (o.ll) out.ll = { m: 'staff' };
  return out;
}
function leadOf(v, svc) { return (v && v.lead && v.lead[svc]) || null; }
function leadIs(v, svc, m) { const l = leadOf(v, svc); return !!l && l.m === m; }
// 숙소 한 줄 — cancelBy(취소 기한 날짜) · cancelAt(시각, 고를 때만) · nofree(환불 불가) · ref(예약번호) · imgs(예약 화면 사진 id, 사진은 rota/{uid}/img/{id} 에)
function normStay(o) {
  if (!o || typeof o !== 'object') return null;
  const kind = o.kind === 'home' ? 'home' : 'hotel';
  const b = { kind, name: str(o.name, 60), status: stayStOf(kind, typeof o.status === 'string' ? o.status : ''), cost: num(o.cost), nights: num(o.nights), for: str(o.for, 20) };
  if (isYmd(o.cancelBy)) b.cancelBy = o.cancelBy;
  if (b.cancelBy && typeof o.cancelAt === 'string' && /^\d\d:\d\d$/.test(o.cancelAt)) b.cancelAt = o.cancelAt;
  if (o.nofree) b.nofree = true;
  const rf = str(o.ref, 40); if (rf) b.ref = rf;   // 예약번호(R9 — 사진 · 메일에서 읽은 것)
  const im = Array.isArray(o.imgs) ? o.imgs.filter(x => typeof x === 'string' && /^[a-z0-9]{6,40}$/.test(x)).slice(0, 4) : [];
  if (im.length) b.imgs = im;
  return b;
}
function normTravel(o) { return o && typeof o === 'object' ? { dir: o.dir === 'up' ? 'up' : 'down', mode: str(o.mode, 20), time: str(o.time, 30), who: str(o.who, 40) } : null; }
/* ---- 교통 예비 후보 (1221, HB — 숙소처럼 내려감 · 올라옴마다 여러 개) ----
   정한 교통(1순위)은 예전 그대로 방문 줄 travel 에. 예비는 책의 새 목록 trva(한 줄 = 한 부산 일정, id 'ta|날짜', a = [{ dir, mode, time }] 차례 = 예비 차례).
   ⚠️ 방문 줄(visits[].travel)에 칸을 더하지 않은 까닭은 예약처(sbk) · 토요 모임과 같다 — 낡은 앱은 모르는 칸을 떨군 채 교통 줄을 통째로 다시 써서, 예비가 확정으로 둔갑한다.
   새 목록 열쇠는 낡은 앱이 안 쓰니 계정에 남는다 → WRITE_FIELD 그대로(b18). 고치는 사람은 HB 만(교역자 칸 · absorb 에 없음). 도착 셈 · 챙길 것 · 알림은 정한 줄(travel)만 본다 — 예비는 후보일 뿐. */
const trvaId = (date) => 'ta|' + date;
function normTrva(o) {
  if (!o || typeof o !== 'object') return null;
  const m = /^ta\|(\d{4}-\d\d-\d\d)$/.exec(String(o.id || '')); if (!m || !isYmd(m[1])) return null;
  const b = base(o); if (b.del) return b;
  b.a = (Array.isArray(o.a) ? o.a : []).slice(0, 6).map(x => (x && typeof x === 'object' ? { dir: x.dir === 'up' ? 'up' : 'down', mode: str(x.mode, 20), time: str(x.time, 30) } : null)).filter(x => x && (x.mode || x.time));
  return b.a.length ? b : null;
}
const trvAlts = (book, v) => { const r = live(book && book.trva).find(x => v && x.id === trvaId(v.date)); return r ? r.a : []; };
// 보이는 줄 — 방향은 정한 줄에 나온 차례, 방향 안에서 정한 줄 먼저 · 예비 뒤. { t, alt, top(그 방향 맨 앞 정한 줄 = 1순위), n(그 방향 예비 수) }
function trvRows(book, v) {
  const main = (v && v.travel) || [], alts = trvAlts(book, v), dirs = [];
  for (const t of main) if (!dirs.includes(t.dir)) dirs.push(t.dir);
  const out = [];
  for (const d of dirs) { const ms = main.filter(t => t.dir === d), as = alts.filter(t => t.dir === d);
    ms.forEach((t, i) => out.push({ t, alt: false, top: i === 0, n: i === 0 ? as.length : 0 })); as.forEach(t => out.push({ t, alt: true, top: false, n: 0 })); }
  return out;
}
// 예비 저장 — 정한 줄이 없는 방향의 예비는 저장하지 않는다(맨 앞 예비를 정한 줄로 올리는 것은 trvSplit). 바뀐 것이 없으면 false
function trvaSet(book, v, alts, by, now) {
  if (!v || !isYmd(v.date)) return false; if (!book.trva) book.trva = [];
  const a = (alts || []).map(x => ({ dir: x.dir === 'up' ? 'up' : 'down', mode: str(x.mode, 20), time: str(x.time, 30) })).filter(x => x.mode || x.time).slice(0, 6);
  const id = trvaId(v.date), old = live(book.trva).find(x => x.id === id);
  if (!a.length) return old ? drop(book, 'trva', id, by, now) : false;
  if (old && JSON.stringify(old.a) === JSON.stringify(a)) return false;
  return put(book, 'trva', { id, a }, by, now);
}
// 고치는 판의 줄(정한 줄 + alt:true 예비)을 저장 모양으로 가른다 — 한 방향에 예비만 남았으면 맨 앞 예비를 정한 줄로 올린다
//   pics(1222) = 줄마다 붙은 사진을 저장 자리(trvi)로 — 정한 줄 · 예비에는 사진 칸을 넣지 않는다
function trvSplit(rows) {
  const r = (rows || []).filter(x => x.mode || /\d\d:\d\d/.test(x.time || '')).map(x => Object.assign({}, x));
  for (const d of ['down', 'up']) { if (r.some(x => x.dir === d && !x.alt)) continue; const f = r.find(x => x.dir === d && x.alt); if (f) delete f.alt; }
  const main = r.filter(x => !x.alt), alts = r.filter(x => x.alt);
  const pics = trvSlots(main, alts).filter(o => (o.t.imgs || []).length).map(o => ({ d: o.d, s: o.s, k: trvK(o.t), imgs: o.t.imgs.slice(0, TRV_IMG_MAX) }));
  return { main: main.map(x => { const y = Object.assign({}, x); delete y.imgs; delete y.alt; return y; }), alts: alts.map(x => ({ dir: x.dir, mode: x.mode, time: x.time })), pics };
}
/* ---- 교통 사진 (1222, HB 12/21 — 숙소와 같은 사진 붙이기 · 줄마다 · 줄당 TRV_IMG_MAX장 · 기차표 읽어 채우기는 없음) ----
   책의 새 목록 trvi(한 줄 = 한 부산 일정, id 'ti|날짜', p = [{ d: 방향, s: 자리, k: '교통편|시각', imgs }]). 사진은 rota/{HB}/img/{id}(숙소와 같은 칸 · 보안 규칙 그대로).
   자리 s = '0' 1순위 · '1'.. 예비 차례 · 'w1'.. 따로 움직이는 분 줄 차례.
   ⚠️ 방문 줄 travel · 예비 trva 에 사진 칸을 더하지 않은 까닭은 trva 와 같다 — 낡은 앱(교역자 기기 포함)이 교통을 저장하면 모르는 칸을 떨군다. 새 목록 열쇠는 낡은 앱이 안 쓴다 → WRITE_FIELD 그대로.
   읽을 때 줄 찾기(trvPicRows): ① 같은 방향 · 자리 · k ② 같은 방향 · k(낡은 앱이 '1순위로' 로 맞바꾼 줄) ③ 같은 방향 · 자리(시각만 고친 줄).
   교역자가 교통을 고쳐도 사진은 이 목록에 남는다(교역자는 쓰지 않음 · absorb ✗). HB 만 쓴다. */
const TRV_IMG_MAX = 5, trviId = (date) => 'ti|' + date, TRV_SLOT = /^(?:\d|w\d)$/;
const trvK = (t) => str(t && t.mode, 20) + '|' + str(t && t.time, 30);
const trvImgs = (a) => (Array.isArray(a) ? a : []).filter(id => typeof id === 'string' && /^[a-z0-9]{6,40}$/.test(id)).slice(0, TRV_IMG_MAX);
function normTrvi(o) {
  if (!o || typeof o !== 'object') return null;
  const m = /^ti\|(\d{4}-\d\d-\d\d)$/.exec(String(o.id || '')); if (!m || !isYmd(m[1])) return null;
  const b = base(o); if (b.del) return b;
  b.p = (Array.isArray(o.p) ? o.p : []).slice(0, 20).map(x => { if (!x || typeof x !== 'object' || !TRV_SLOT.test(String(x.s))) return null;
    const imgs = trvImgs(x.imgs); return imgs.length ? { d: x.d === 'up' ? 'up' : 'down', s: String(x.s), k: str(x.k, 60), imgs } : null; }).filter(Boolean);
  return b.p.length ? b : null;
}
// 저장 자리 매기기 — 방향마다 정한 줄(첫 줄 '0' · 나머지 'w1'..) · 예비('1'..)
function trvSlots(main, alts) {
  const out = [];
  for (const d of ['down', 'up']) { let w = 0;
    (main || []).filter(t => t && t.dir === d).forEach((t, i) => out.push({ d, s: i === 0 ? '0' : 'w' + (++w), t, alt: false }));
    (alts || []).filter(t => t && t.dir === d).forEach((t, i) => out.push({ d, s: String(i + 1), t, alt: true })); }
  return out;
}
function trvPicRows(book, v) {
  const rows = trvSlots((v && v.travel) || [], trvAlts(book, v)), r = live(book && book.trvi).find(x => v && x.id === trviId(v.date)), ps = r ? r.p : [], used = new Set();
  const take = (row, f) => { if (row.imgs) return; const k = ps.findIndex((p, j) => !used.has(j) && p.d === row.d && f(p)); if (k >= 0) { used.add(k); row.imgs = ps[k].imgs.slice(); } };
  for (const row of rows) take(row, p => p.s === row.s && p.k === trvK(row.t));
  for (const row of rows) take(row, p => p.k === trvK(row.t));
  for (const row of rows) take(row, p => p.s === row.s);
  for (const row of rows) if (!row.imgs) row.imgs = [];
  return rows;
}
function trvPics(book, v) { const o = []; for (const r of trvPicRows(book, v)) for (const id of r.imgs) if (!o.includes(id)) o.push(id); return o; }
// 부산 일정의 사진 전부 — 숙소 다음 교통(카드 사진 아이콘 · 사진 빼기 · 사진 칸 치우기가 함께 본다)
function visitPicsAll(book, v) { const o = visitPics(v); for (const id of trvPics(book, v)) if (!o.includes(id)) o.push(id); return o; }
/* ---- 내 부산 예약 사진 (27-0102-1, HB 1/2 '호텔 · 교통 사진을 찾기 어려워 하네' → 시안 A + B '탭에 따라 하나씩') ----
   그분이 든 부산 일정 중 아직 안 끝난 가장 이른 것(떠나기 MYTP_AHEAD 일 전부터 · 마지막 날까지). 사진이 있는 칸만: 내려가는 편 → 숙소 → 올라오는 편.
   칸 안 차례 = 내 것(따로 움직이는 분 줄 · 남녀 숙소) → 나머지 → 예비. on = 오늘 머무는 중(다른 탭 띠는 이때만). 읽기만 · 새 저장 칸 없음. 사진이 하나도 없으면 null. */
const MYTP_AHEAD = 7;
function myTripPics(book, pid, today) {
  if (!pid) return null;
  const end = v => { const ds = stayDates(v).concat((v.evs || []).map(e => e.d)).sort(); return [ds[0] || v.date, ds[ds.length - 1] || v.date]; };   // v.date(대표 날 = 주일)는 머무는 날이 아닐 수 있다 — 금 · 토만 머물면 주일엔 이미 돌아왔다(27-0102-2)
  const v = live(book && book.visits).filter(x => (x.who || []).includes(pid) && end(x)[1] >= today).sort((a, b) => (a.date < b.date ? -1 : 1))[0]; if (!v) return null;
  const [from, to] = end(v); if (addDays(today, MYTP_AHEAD) < from) return null;
  const nm = (live(book.people).find(p => p.id === pid) || {}).name || '', gd = (live(book.gend).find(g => g.id === 'g|' + pid) || {}).s || '';
  const mine = w => !!w && ((!!nm && w.includes(nm)) || (gd === 'm' && w === '남') || (gd === 'f' && w === '여')), rank = (w, alt) => (alt ? 9 : 0) + (mine(w) ? 0 : w ? 2 : 1);
  const slot = (g, label, rows) => { const o = { g, label, name: '', pics: [] };
    rows.filter(x => x.imgs.length).map((x, i) => ({ x, i })).sort((a, b) => rank(a.x.who, a.x.alt) - rank(b.x.who, b.x.alt) || a.i - b.i).forEach(({ x }) => { if (!o.pics.length) o.name = x.name;
      for (const id of x.imgs) if (!o.pics.some(p => p.id === id)) o.pics.push({ id, t: [x.alt ? '예비' : '', x.who, x.name].filter(Boolean).join(' ') }); }); return o; };
  const tr = trvPicRows(book, v), way = d => tr.filter(r => r.d === d).map(r => ({ imgs: r.imgs, who: r.t.who || '', alt: r.alt, name: [r.t.mode, String(r.t.time || '').replace(/^[일월화수목금토]\s*/, '')].filter(Boolean).join(' ') }));
  const slots = [slot('down', '내려가는 편', way('down')),
    slot('stay', '숙소', (v.stay || []).filter(x => x.status !== 'cancel').map(x => ({ imgs: x.imgs || [], who: x.for || '', alt: false, name: x.name || (x.kind === 'home' ? '성도님 댁' : '호텔') }))),
    slot('up', '올라오는 편', way('up'))].filter(x => x.pics.length);
  return slots.length ? { id: v.id, from, to, on: from <= today && today <= to, slots } : null;
}
function trviSet(book, v, pics, by, now) {
  if (!v || !isYmd(v.date)) return false; if (!book.trvi) book.trvi = [];
  const p = (pics || []).map(x => ({ d: x.d === 'up' ? 'up' : 'down', s: String(x.s), k: str(x.k, 60), imgs: trvImgs(x.imgs) })).filter(x => x.imgs.length && TRV_SLOT.test(x.s)).slice(0, 20);
  const id = trviId(v.date), old = live(book.trvi).find(x => x.id === id);
  if (!p.length) return old ? drop(book, 'trvi', id, by, now) : false;
  if (old && JSON.stringify(old.p) === JSON.stringify(p)) return false;
  return put(book, 'trvi', { id, p }, by, now);
}
function normDays(s) { return [...str(s, 10)].filter(c => DOW.includes(c)).join(''); }
function normVisit(o) {
  if (!o || typeof o !== 'object') return null;
  const date = String(o.id || '').slice(2); if (String(o.id).slice(0, 2) !== 'v|' || !isYmd(date)) return null;
  const b = base(o); b.date = date; if (b.del) return b;
  b.who = ids(o.who); b.days = normDays(o.days);
  const ld = normLead(o); if (Object.keys(ld).length) b.lead = ld;   // 부산 예배 인도(R12 A) — 비면 칸 자체가 없다(옛 방문과 같은 모양)
  const tt = str(o.title, 12); if (tt) b.title = tt;   // 부산 일정 이름(1116-2 D) — 성탄 · 송구영신 · 특별예배 … 비면 그냥 '부산'
  const ev = normEvs(o.evs, date); if (ev.length) b.evs = ev;   // 더한 예배(1116-2 D) — 정해진 셋(금요 · 주일 · LL) 밖의 것
  b.stay = (Array.isArray(o.stay) ? o.stay : []).map(normStay).filter(Boolean).slice(0, 8);
  b.travel = (Array.isArray(o.travel) ? o.travel : []).map(normTravel).filter(Boolean).slice(0, 8);
  fieldStamp(b, o, 'stay'); fieldStamp(b, o, 'travel');
  // 동행 · 모임 (1116-2 B) — 새 칸이 있으면 그것, 없으면 옛 글(staff · group · edu)을 옮겨 읽는다. 비면 칸 자체가 없다
  const ms = Array.isArray(o.mates) ? o.mates.map(normMate).filter(Boolean).slice(0, 8) : legacyMates(o.staff); if (ms.length) b.mates = ms;
  const mt = o.meet !== undefined ? normMeet(o.meet) : legacyMeet(o.group, o.edu); if (mt) b.meet = mt;
  fieldStamp(b, o, 'meet');
  b.note = str(o.note, 1000);
  const hot = str(o.hot, 1000); if (hot) b.hot = hot;   // 메모 '중요'(1117-Z 5b, HB 11/18) — 목록 · 표에 빨간 글자로. note = '일반'(판 안에서만)
  const is = (Array.isArray(o.issues) ? o.issues : []).map(x => x && typeof x === 'object' ? { cat: str(x.cat, 20), text: str(x.text, 600) } : null).filter(x => x && x.cat && x.text).slice(0, 20);
  if (is.length) b.issues = is;
  return b;
}
/* ---- 특별예배 (1116-2 D, HB 11/17) ----
   성탄(목 저녁 · 금 오전) · 송구영신처럼 주일이 아닌 날 중심의 부산 일정. 새 '종류' 를 만들지 않고 방문에 두 칸만 더한다:
   title = 이름(12자, TITLE_CHIPS 또는 직접) · evs = 더한 예배 [{ d: 날짜, t?: 때(새벽 · 오전 · 오후 · 저녁 · 'HH:MM'), n: 예배 이름, m?: staff | lay | relay, p?: 성도 인도자 id }].
   m 이 없으면 '인도 미정'(예배는 있다). 날짜는 방문 날짜 앞 닷새 ~ 다음 날(머무는 요일 고르기와 같은 범위) — 밖이면 버린다.
   정해진 인도 셋(lead)은 그대로 두고, 화면의 '예배' 칸에 함께 보인다(visitLeads 가 둘을 한 목록으로). 고치는 것은 HB 만(교역자 칸 STAFF_VISIT 에 없음).
   화면 용어(HB 11/17): 방문 → '부산 일정'(늘 '부산' 을 붙여 — 내 일정 · 가능 일정 · 교회 일정과 갈리게), 집회 → '예배'. 자료 이름(visits · v|날짜)은 그대로. */
const TITLE_CHIPS = ['성탄', '송구영신', '특별예배'], EV_TIMES = ['새벽', '오전', '오후', '저녁'];
const EV_TKEY = { 새벽: '05:00', 오전: '10:00', 오후: '14:00', 저녁: '19:00' };
function evTKey(t) { return EV_TKEY[t] || (/^\d\d:\d\d$/.test(t || '') ? t : '12:00'); }
function evOk(date, d) { return isYmd(d) && d >= addDays(date, -5) && d <= addDays(date, 1); }
// 예배 날짜로 고를 수 있는 날 — 방문 날짜 앞 닷새 ~ 다음 날 (dayChoices 와 같은 범위)
function evDates(date) { const out = []; for (let k = -5; k <= 1; k++) out.push(addDays(date, k)); return out; }
function normEv(x, date) {
  if (!x || typeof x !== 'object' || !evOk(date, x.d)) return null;
  const n = str(x.n, 40); if (!n) return null;
  const r = { d: x.d }, t = str(x.t, 10); if (t) r.t = t; r.n = n;
  if (LEAD_MODE.includes(x.m)) { r.m = x.m; if (x.m === 'lay') { const pid = str(x.p, 80); if (pid) r.p = pid; } }
  return r;
}
function normEvs(a, date) {
  return (Array.isArray(a) ? a : []).map(x => normEv(x, date)).filter(Boolean).slice(0, 8)
    .map((x, i) => ({ x, i })).sort((a, b) => (a.x.d !== b.x.d ? (a.x.d < b.x.d ? -1 : 1) : evTKey(a.x.t) !== evTKey(b.x.t) ? (evTKey(a.x.t) < evTKey(b.x.t) ? -1 : 1) : a.i - b.i)).map(o => o.x);
}
function evTime(t) { return t || ''; }
// 교역자가 인도하는 예배 날은 머무는 날이어야 한다 — 빠진 요일을 더한 days 와 더한 날짜들 (저장할 때 저절로, 토스트로 알림)
function evFixDays(date, days, evs) {
  const cur = sortDays(date, days || defaultDays(date)), have = new Set(stayDates({ date, days: cur })), add = [];
  for (const e of normEvs(evs, date)) if (e.m === 'staff' && !have.has(e.d)) { have.add(e.d); add.push(e.d); }
  return { days: sortDays(date, cur + add.map(d => DOW[dowOf(d)]).join('')), added: add };
}
// 주일에 머무는 부산 일정인가 — 그 주일(주일 광고 · 부산 상영 · '두 주 연속' 이 보는 날), 아니면 ''
function vSun(v) { const s = visitSun(v.date); return stayDates(v).includes(s) ? s : ''; }
// 새 부산 일정의 이름 짐작 — 그 주 교회 일정 표시에 성탄 · 송구영신이 있고 주일이 아닌 날이면
function titleGuess(book, date) {
  if (dowOf(date) === 0) return '';
  const m = book.marks.find(x => x.id === markId(sunOf(date)) && !x.del) || book.marks.find(x => x.id === markId(visitSun(date)) && !x.del);
  return (m && TITLE_CHIPS.find(t => m.tags.includes(t))) || '';
}
// 예배 이름 알약 — 같은 이름의 지난 부산 일정에서 많이 쓴 순 + '이름 예배'
function evNameChips(book, title) {
  const cnt = new Map();
  for (const v of live(book.visits)) if ((v.title || '') === (title || '')) for (const e of v.evs || []) cnt.set(e.n, (cnt.get(e.n) || 0) + 1);
  const out = [...cnt.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko')).map(x => x[0]);
  const base = title && title !== '특별예배' ? title + ' 예배' : '';
  if (base && !out.includes(base)) out.push(base);
  return out.slice(0, 6);
}

/* ---- 동행 · 모임 (1116-2 B, HB 11/16) ----
   예전엔 글 세 칸이었다(staff 동행 · group 주일모임 · edu 새가족 · 침례교육). 이제 둘로:
   mates = [{ n: 이름 글, p?: 성도 인도자 id }] — 이름을 칠 때 성도 인도자('사람' 탭 kind 'lay')와 맞으면 그분 id 로 잇는다(이름이 바뀌어도 따라감).
   meet  = { k: dept(부서모임) | new(새가족교육) | bapt(침례교육), g?: 청년셀 · 장년셀 · 기타(부서모임), who?: 새가족 이름 글(새가족교육), n?: 1~6 차(교육), memo? } — 한 방문에 하나.
   옛 글은 읽을 때 옮긴다: 동행 글은 ' · ' / ',' 로 나눠 한 줄씩 · 주일모임 · 교육 글은 메모에 그대로(잃지 않게). 쓸 때는 새 칸만 — 옛 칸은 다시 쓰지 않는다.
   모임은 그 방문 교역자도 고친다(HB 11/16) → 칸마다 고친 때 meetAt · meetBy (absorb · STAFF_VISIT). 동행은 HB 만. */
const MEET_K = { dept: '부서모임', new: '새가족교육', bapt: '침례교육' }, MEET_G = ['청년셀', '장년셀', '기타'];
function normMate(x) { if (!x || typeof x !== 'object') return null; const n = str(x.n, 120); if (!n) return null; const r = { n }, p = str(x.p, 80); if (p) r.p = p; return r; }
function legacyMates(t) { return str(t, 120).split(/\s*[·,、]\s*/).map(n => n.trim()).filter(Boolean).slice(0, 8).map(n => ({ n })); }
function normMeet(x) {
  if (!x || typeof x !== 'object' || Array.isArray(x) || !MEET_K[x.k]) return null;
  const r = { k: x.k };
  if (x.k === 'dept' && MEET_G.includes(x.g)) r.g = x.g;
  if (x.k === 'new') { const w = str(x.who, 60); if (w) r.who = w; }
  if (x.k !== 'dept') { const n = num(x.n); if (n >= 1 && n <= 6) r.n = n; }
  const m = str(x.memo, 240); if (m) r.memo = m;
  return r;
}
function legacyMeet(group, edu) {
  const g = str(group, 120), e = str(edu, 120); if (!g && !e) return null;
  const n = (t) => { const m = /([1-6])\s*차/.exec(t); return m ? +m[1] : 0; };
  if (g) return normMeet({ k: 'dept', g: /청년/.test(g) ? '청년셀' : /장년/.test(g) ? '장년셀' : '기타', memo: [g, e].filter(Boolean).join(' / ') });
  return normMeet({ k: /침례/.test(e) ? 'bapt' : 'new', n: n(e), memo: e });
}
function meetText(m) {
  if (!m || !MEET_K[m.k]) return '';
  const head = m.k === 'dept' ? (m.g || MEET_K.dept) : MEET_K[m.k] + (m.n ? ' ' + m.n + '차' : '');
  return [head, m.who, m.memo].filter(Boolean).join(' · ');
}
// 이름 → 성도 인도자 id (띄어쓰기 무시 · 다른 이름도). 교역자 · 지운 분은 잇지 않는다. 없으면 ''
function mateLink(book, name) { const k = String(name || '').replace(/\s+/g, ''); if (!k) return '';
  const p = live(book.people).find(x => x.kind === 'lay' && [x.name].concat(x.alias || []).some(a => a.replace(/\s+/g, '') === k)); return p ? p.id : ''; }
// 저장할 때: 맞는 이름은 잇고, 같은 분 · 같은 이름 두 번은 한 번
function linkMates(book, list) {
  const out = [], seen = new Set();
  for (const x of list || []) { const m = normMate(x); if (!m) continue; if (!m.p) { const p = mateLink(book, m.n); if (p) m.p = p; }
    const key = m.p ? 'p:' + m.p : 'n:' + m.n.replace(/\s+/g, ''); if (seen.has(key)) continue; seen.add(key); out.push(m); }
  return out.slice(0, 8);
}
function mateName(book, m) { const p = m.p && live(book.people).find(x => x.id === m.p); return p ? p.name : m.n; }
function mateText(book, v) { return ((v && v.mates) || []).map(m => mateName(book, m)).join(' · '); }
/* 부산 요약 표의 칸 → 고칠 판 (1116-2 B). sec = 방문 판의 항목 · i = 숙소 번호(-1 = 새 숙소) · focus = 판에서 먼저 보일 자리.
   금액 → 금액 있는 호텔(없으면 호텔 · 숙소 아무거나) · 취소 기한 → 표에 보이는 가장 이른 기한의 숙소(없으면 환불 불가 · 첫 숙소). 취소한 숙소는 표에 안 보이므로 빼고. */
const STAFF_COLS = ['stay', 'meet', 'travel'];   // travel = 알림 판 '교통 미정' 줄 (1117-Z 2c)
   // 교역자가 자기 방문에서 바로 고칠 수 있는 칸 — 나머지는 요약(보기)으로. 금액 · 취소 기한은 HB 전용(1117-Z 1)이라 교역자 표에 열이 없다
function colTarget(v, col, i) {
  const st = (v.stay || []).map((x, k) => ({ x, k })).filter(o => o.x.status !== 'cancel'), first = (f) => { const o = st.find(f); return o ? o.k : -1; };
  if (col === 'who' || col === 'days') return { sec: 'who', i: -1, focus: col };
  if (col === 'lead') return { sec: 'ev', i: -1, focus: 'lead' };   // 예배 인도는 '예배' 판에 (1116-2 D)
  if (col === 'mate' || col === 'meet') return { sec: col, i: -1, focus: col };
  if (col === 'issue') return { sec: 'issue', i: -1, focus: '' };   // 부산 요약 맨 왼쪽 특이사항 칸 (1117-Z 5b R)
  if (col === 'stay') return { sec: 'stay', i: v.stay && v.stay[+i] ? +i : -1, focus: 'stay' };
  if (col === 'cost') { let k = first(o => o.x.kind === 'hotel' && o.x.cost); if (k < 0) k = first(o => o.x.kind === 'hotel'); if (k < 0) k = first(() => true); return { sec: 'stay', i: k, focus: 'cost' }; }
  if (col === 'travel') return { sec: 'travel', i: -1, focus: '' };   // 알림 판 '교통 미정' (1117-Z 2)
  if (col === 'sat') return { sec: 'sat', i: -1, focus: i ? 'sat-' + String(i).slice(3) : '' };   // 알림 판 '토요 모임에 늦음' — 그 모임 자리 (1128 D)
  if (col === 'cancel' && i !== undefined && i !== null && i !== '' && st.some(o => o.k === +i)) return { sec: 'stay', i: +i, focus: 'cancel' };   // 알림 판 — 그 숙소의 기한 (1117-Z 2)
  if (col === 'cancel') { const cb = st.filter(o => stayHotel(o.x) && o.x.cancelBy).sort((a, b) => (a.x.cancelBy < b.x.cancelBy ? -1 : a.x.cancelBy > b.x.cancelBy ? 1 : 0))[0];
    let k = cb ? cb.k : first(o => stayHotel(o.x) && o.x.nofree); if (k < 0) k = first(o => stayHotel(o.x)); if (k < 0) k = first(() => true); return { sec: 'stay', i: k, focus: 'cancel' }; }
  return null;
}
/* ---- 고르는 목록(opts): 숙소 · 교통편 · 특이사항 갈래 ---- */
const OPT_TYPES = ['stay', 'mode', 'cat'];
const OPT_DEFAULTS = { mode: ['KTX', '자차', '버스'], cat: ['예배팀', '장년부', '청년부', '중고등부', '초등부', '영유아유치부', '교회행사', '시설', '새가족', '방문자'] };
function hashStr(t) { let h = 2166136261; for (const c of t) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }
function optId(type, name, kind) { return 'o|' + type + '|' + hashStr((kind || '') + '/' + name); }
function normOpt(o) {
  if (!o || typeof o !== 'object') return null;
  const m = /^o\|(stay|mode|cat)\|[a-z0-9]{1,40}$/.exec(String(o.id || '')); if (!m) return null;
  const b = base(o); b.type = m[1]; if (b.del) return b;
  b.name = str(o.name, 60); if (!b.name) return null;
  if (b.type === 'stay') { b.kind = o.kind === 'home' ? 'home' : 'hotel'; b.cost = num(o.cost); if (o.more) b.more = 1; }   // more = '더 보기' 줄 아래(숙소 판에서 접힘, 1117-Z 5)
  b.ord = typeof o.ord === 'number' && isFinite(o.ord) ? Math.max(0, Math.min(9999, Math.round(o.ord))) : 999;
  return b;
}
// 그 종류의 목록 — 저장된 것이 하나도 없으면(지운 표지도 없으면) 기본값: 교통편 · 갈래는 OPT_DEFAULTS, 숙소는 지금까지 방문에 적힌 이름(많이 쓴 순)
function optDefaults(book, type) {
  if (type !== 'stay') return OPT_DEFAULTS[type].map((name, i) => ({ id: optId(type, name), type, name, ord: i }));
  const n = {};
  for (const v of live(book.visits)) for (const st of v.stay) if (st.name && st.status !== 'cancel') { const k = st.kind + '/' + st.name; n[k] = n[k] || { kind: st.kind, name: st.name, c: 0 }; n[k].c++; }
  return Object.values(n).sort((a, b) => b.c - a.c || a.name.localeCompare(b.name, 'ko')).slice(0, 40).map((x, i) => ({ id: optId('stay', x.name, x.kind), type: 'stay', name: x.name, kind: x.kind, cost: 0, ord: i }));
}
const MODE_BUS = '버스', MODE_BUS_ID = optId('mode', MODE_BUS);
function optList(book, type) {
  if (type === 'satm') return satList(book);   // 토요 모임(1128 D) — 목록 관리 판 · 끌어 차례를 함께 쓴다(자료는 책의 satm 목록)
  if (type === 'bkm') return bkmList(book);   // 숙소 예약처(1207-R R4) — 책의 bkm 목록
  const own = (book.opts || []).filter(o => o.type === type);
  const list = own.length ? own.filter(o => !o.del) : optDefaults(book, type);
  if (type === 'mode' && own.length && !own.some(o => o.id === MODE_BUS_ID)) list.push({ id: MODE_BUS_ID, type, name: MODE_BUS, ord: list.reduce((m, o) => Math.max(m, o.ord), -1) + 1 });   // 버스(1212) — 이미 저장된 목록에도 보인다 · 지운 표지가 있으면 안 나타남
  return list.slice().sort((a, b) => a.ord - b.ord || a.name.localeCompare(b.name, 'ko'));
}
// 처음 고칠 때: 기본값을 정해진 id 로 적어 둔다 (두 기기가 따로 해도 같은 줄이 된다)
function ensureOpts(book, type, by, now) {
  if (type === 'satm') return satEnsure(book, by, now);
  if (type === 'bkm') return bkmEnsure(book, by, now);
  if ((book.opts || []).some(o => o.type === type)) {
    if (type === 'mode' && !(book.opts || []).some(o => o.id === MODE_BUS_ID)) { const v = optList(book, type).find(o => o.id === MODE_BUS_ID); if (v) put(book, 'opts', v, by, now); }   // 보이던 버스를 줄로 적어 둔다(고치기 · 지우기가 닿게)
    return;
  }
  for (const o of optDefaults(book, type)) put(book, 'opts', o, by, now);
}
function optAdd(book, type, name, extra, by, now) {
  if (type === 'satm') return satAdd(book, name, by, now);
  if (type === 'bkm') return bkmAdd(book, name, by, now);
  name = str(name, 60); if (!name) return null; ensureOpts(book, type, by, now);
  const kind = type === 'stay' ? ((extra && extra.kind) === 'home' ? 'home' : 'hotel') : '';
  const same = optList(book, type).find(o => o.name === name && (o.kind || '') === kind); if (same) return same.id;
  const id = optId(type, name, kind), ord = optList(book, type).reduce((m, o) => Math.max(m, o.ord), -1) + 1;
  put(book, 'opts', Object.assign({ id, name, ord }, type === 'stay' ? { kind, cost: num(extra && extra.cost) } : {}), by, now);
  return id;
}
// 순서 바꾸기: 지금 순서대로 0,1,2… 를 매기고 이웃과 맞바꾼다
function optMove(book, type, id, dir, by, now) {
  ensureOpts(book, type, by, now);
  const list = optList(book, type), i = list.findIndex(o => o.id === id), j = i + dir; if (i < 0 || j < 0 || j >= list.length) return false;
  [list[i], list[j]] = [list[j], list[i]];
  list.forEach((o, k) => { if (o.ord !== k) put(book, 'opts', Object.assign({}, o, { ord: k }), by, now); });
  return true;
}
// 끌어서 순서 바꾸기 (1116-2 C): ids = 화면에 보인 차례(숙소는 호텔 · 댁 한쪽만). 그 줄들이 있던 자리에 새 차례로 넣고 0,1,2… 를 다시 매긴다
// 숙소 목록 관리의 '더 보기' 줄(1117-Z 5): ids 안에 OPT_MORE 가 있으면 그 뒤 줄은 more = 1(숙소 판에서 접힘), 앞 줄은 more 없앰. 없으면 more 는 그대로.
const OPT_MORE = '-more-';
const optStore = (type) => (type === 'satm' || type === 'bkm' ? type : 'opts');   // 그 종류가 사는 책의 목록
function optReorder(book, type, ids, by, now) {
  ensureOpts(book, type, by, now);
  const raw = ids || [], cut = type === 'stay' ? raw.indexOf(OPT_MORE) : -1;
  const list = optList(book, type), want = raw.filter((id, k, a) => a.indexOf(id) === k && list.some(o => o.id === id));
  const set = new Set(want), slots = list.map((o, k) => (set.has(o.id) ? k : -1)).filter(k => k >= 0), next = list.slice();
  slots.forEach((k, j) => { next[k] = list.find(o => o.id === want[j]); });
  const below = new Set(cut >= 0 ? raw.slice(cut + 1) : []), moreOf = (o) => (cut < 0 || !set.has(o.id) ? !!o.more : below.has(o.id));
  if (!next.some((o, k) => o !== list[k] || moreOf(o) !== !!o.more)) return false;   // 차례 · 더 보기가 그대로면 아무것도 안 쓴다
  next.forEach((o, k) => { const mo = moreOf(o); if (o.ord === k && mo === !!o.more) return;
    const n = Object.assign({}, o, { ord: k }); if (mo) n.more = 1; else delete n.more; put(book, optStore(type), n, by, now); });
  return true;
}
// 이름(· 평소 금액 · 종류) 고치기 — 숙소는 지난 방문 기록의 이름도 같이, 특이사항 갈래는 적힌 특이사항의 갈래도 같이
function optEdit(book, id, patch, by, now) {
  const L = String(id || '').startsWith('bk|') ? 'bkm' : 'opts', cur = (book[L] || []).find(o => o.id === id && !o.del); if (!cur) return 0;
  const next = Object.assign({}, cur, patch); next.name = str(next.name, L === 'bkm' ? 30 : 60) || cur.name;
  put(book, L, next, by, now); if (L === 'bkm') return 0;   // 예약처는 id 로 이어져 지난 기록을 고칠 것이 없다
  return next.name !== cur.name || (next.kind || '') !== (cur.kind || '') ? renameInVisits(book, cur.type, cur.name, cur.kind, next.name, next.kind, by, now) : 0;
}
function renameInVisits(book, type, from, fromKind, to, toKind, by, now) {
  let n = 0;
  for (const v of live(book.visits)) { const nv = JSON.parse(JSON.stringify(v)); let hit = false;
    if (type === 'stay') for (const st of nv.stay) if (st.name === from && st.kind === fromKind) { st.name = to; st.kind = toKind || st.kind; hit = true; }
    if (type === 'cat') for (const x of nv.issues || []) if (x.cat === from) { x.cat = to; hit = true; }
    if (type === 'mode') for (const t of nv.travel) if (t.mode === from) { t.mode = to; hit = true; }
    if (hit) { put(book, 'visits', nv, by, now); n++; } }
  if (type === 'mode') for (const r of live(book.trva)) if (r.a.some(x => x.mode === from)) put(book, 'trva', { id: r.id, a: r.a.map(x => (x.mode === from ? Object.assign({}, x, { mode: to }) : x)) }, by, now);   // 예비 교통편 이름도 따라(1221)
  if (type === 'stay' && fromKind === 'hotel') for (const r of live(book.sbk)) if (r.a.some(x => x && x.n === from))   // 예약처 줄의 숙소 이름도 따라 (1207-R R4)
    put(book, 'sbk', { id: r.id, a: r.a.map(x => (x && x.n === from ? { n: to, o: x.o } : x)) }, by, now);
  return n;
}
// 합치기: A 를 B 로 — 지난 기록의 A 를 모두 B 로 바꾸고 A 는 목록에서 지운다
function optMerge(book, fromId, toId, by, now) {
  const a = (book.opts || []).find(o => o.id === fromId && !o.del), b = (book.opts || []).find(o => o.id === toId && !o.del); if (!a || !b || a.type !== b.type || a === b) return -1;
  const n = renameInVisits(book, a.type, a.name, a.kind, b.name, b.kind, by, now);
  drop(book, 'opts', a.id, by, now); return n;
}
// 목록에 없는데 방문 기록에만 있는 숙소 이름 (손으로 적었거나 옛 기록)
function strayStays(book) {
  const have = new Set(optList(book, 'stay').map(o => o.kind + '/' + o.name)), n = {};
  for (const v of live(book.visits)) for (const st of v.stay) if (st.name && !have.has(st.kind + '/' + st.name)) { const k = st.kind + '/' + st.name; n[k] = n[k] || { kind: st.kind, name: st.name, c: 0 }; n[k].c++; }
  return Object.values(n).sort((a, b) => b.c - a.c);
}
/* ---- 숙소 예약처 (1207-R R4 2-5, HB 12/7 '어디서 예약했는지도 알약으로') ----
   예약처 목록 = 책의 새 목록 bkm(한 줄 = 한 곳, id 'bk|해시', 처음 둘 agoda · Trip.com) — 숙소 알약과 같은 결(+ 추가 · 꾹 눌러 고침 · 끌어 차례 · 목록 관리).
   고른 값 = 책의 새 목록 sbk(한 줄 = 한 부산 일정, id 'sb|날짜', a = 숙소 줄 차례대로 { n: 숙소 이름, o: 예약처 id } | null).
   ⚠️ 방문 줄(visits[].stay)에 칸을 더하지 않은 까닭은 토요 모임 · 성별과 같다 — 낡은 앱 · 교역자 앱은 모르는 칸을 떨군 채 숙소 목록을 통째로 다시 쓴다.
   새 목록 열쇠는 낡은 앱이 안 쓰니 계정(set merge)에 남는다 → WRITE_FIELD 그대로(b18). 고치는 사람은 HB 만(교역자 칸 · absorb 에 없음).
   숙소 줄은 차례가 바뀌거나 빠질 수 있어(교역자가 빼고 더함 · 이 숙소 빼기) 읽을 때 이름으로 다시 맞춘다(stayBks) — 이름이 다르면 짐작하지 않는다. 호텔만. */
const BKM_DEFAULTS = ['agoda', 'Trip.com'];
function bkmId(name) { return 'bk|' + hashStr('/' + name); }
function normBkm(o) {
  if (!o || typeof o !== 'object' || !/^bk\|[a-z0-9]{1,40}$/.test(String(o.id || ''))) return null;
  const b = base(o); if (b.del) return b;
  b.name = str(o.name, 30); if (!b.name) return null;
  b.ord = typeof o.ord === 'number' && isFinite(o.ord) ? Math.max(0, Math.min(9999, Math.round(o.ord))) : 999;
  return b;
}
// 예약처 목록 — 저장된 것이 하나도 없으면(지운 표지도 없으면) 처음 둘
function bkmList(book) {
  const own = (book && book.bkm) || [];
  const list = own.length ? own.filter(o => !o.del) : BKM_DEFAULTS.map((name, i) => normBkm({ id: bkmId(name), name, ord: i }));
  return list.slice().sort((a, b) => a.ord - b.ord || a.name.localeCompare(b.name, 'ko'));
}
function bkmEnsure(book, by, now) { if ((book.bkm || []).length) return; if (!book.bkm) book.bkm = []; for (const o of bkmList(book)) put(book, 'bkm', o, by, now); }
function bkmAdd(book, name, by, now) {
  name = str(name, 30); if (!name) return null; bkmEnsure(book, by, now);
  const same = bkmList(book).find(o => o.name.toLowerCase() === name.toLowerCase()); if (same) return same.id;   // 'Agoda' = 'agoda'
  const id = bkmId(name), ord = bkmList(book).reduce((m, o) => Math.max(m, o.ord), -1) + 1;
  put(book, 'bkm', { id, name, ord }, by, now);
  return id;
}
function sbkId(date) { return 'sb|' + date; }
function normSbk(o) {
  if (!o || typeof o !== 'object') return null;
  const m = /^sb\|(\d{4}-\d\d-\d\d)$/.exec(String(o.id || '')); if (!m || !isYmd(m[1])) return null;
  const b = base(o); if (b.del) return b;
  b.a = (Array.isArray(o.a) ? o.a : []).slice(0, 8).map(x => (x && typeof x === 'object' && /^bk\|[a-z0-9]{1,40}$/.test(String(x.o || '')) && str(x.n, 60) ? { n: str(x.n, 60), o: x.o } : null));
  while (b.a.length && !b.a[b.a.length - 1]) b.a.pop();
  return b.a.length ? b : null;
}
// 숙소 줄마다 예약처 id('' = 없음) — 같은 자리 · 같은 이름이 먼저, 아니면 이름이 같은 남은 줄. 성도님 댁 · 이름이 다르면 비움
function stayBks(book, v) {
  const st = (v && v.stay) || [], out = st.map(() => ''), r = live(book && book.sbk).find(x => v && x.id === sbkId(v.date)); if (!r) return out;
  const used = new Set(), ok = (s) => s.kind === 'hotel' && !!s.name;
  st.forEach((s, i) => { const x = r.a[i]; if (ok(s) && x && x.n === s.name) { out[i] = x.o; used.add(i); } });
  st.forEach((s, i) => { if (out[i] || !ok(s)) return; const j = r.a.findIndex((x, k) => x && !used.has(k) && x.n === s.name); if (j >= 0) { out[i] = r.a[j].o; used.add(j); } });
  return out;
}
// 그 숙소 줄의 예약처 이름 — 목록에서 지운 곳이면 ''(지난 기록의 글은 남기지 않는다 — 알약 하나라 이름만 보임)
function stayBkName(book, v, i) { const id = stayBks(book, v)[i]; const o = id && (book.bkm || []).find(x => x.id === id && !x.del); return o ? o.name : ''; }
// 고르기 — v = 고친 뒤 방문(숙소 줄이 이미 들어간), i = 그 숙소 줄(-1 = 고른 값은 그대로 두고 자리만 다시 맞춤), oid = 예약처 id 또는 ''. 바뀐 것이 없으면 false
function setStayBk(book, v, i, oid, by, now) {
  if (!v || !isYmd(v.date)) return false; if (!book.sbk) book.sbk = [];
  const cur = stayBks(book, v), st = v.stay || []; if (i >= 0 && i < st.length) cur[i] = st[i].kind === 'hotel' && /^bk\|/.test(oid || '') ? oid : '';
  const a = st.map((s, k) => (cur[k] ? { n: s.name, o: cur[k] } : null)); while (a.length && !a[a.length - 1]) a.pop();
  const id = sbkId(v.date), old = live(book.sbk).find(x => x.id === id);
  if (!a.length) return old ? drop(book, 'sbk', id, by, now) : false;
  if (old && JSON.stringify(old.a) === JSON.stringify(a)) return false;
  return put(book, 'sbk', { id, a }, by, now);
}
/* ---- 토요 모임 · 늦은 도착 (1128 D, HB 11/28) ----
   부산 도착 = 그 부산 일정의 '내려감' 교통편 출발 시각 + 교통편별 이동 시간(ARRIVE_BY — KTX 3시간 30분 · 버스 6시간 · 자차 5시간, 이름을 모르면 ARRIVE_H 4시간). 토요일에 머무는 부산 일정에서 도착이 (모임 시작 − 여유)보다 늦으면
   모임마다 알림 판 '급함' 에 한 줄. 대처를 적으면(그 모임의 대처 규칙대로 다 차면) 그 모임 줄만 빠진다. 교통편 시각이 없으면 짐작하지 않는다(교통 미정 줄이 따로 있다).
   자료는 책의 새 목록 둘 — satm(모임 목록, 목록 관리에서 HB 가 고침) · sats(대처 기록, 부산 일정 × 모임 한 줄씩).
   ⚠️ 방문 줄(visits)이나 opts 안에 두지 않은 까닭: 낡은 앱은 모르는 칸 · 종류를 떨군 채 그 목록을 통째로 다시 쓴다. 새 목록은 낡은 앱이 아예 안 쓰는 열쇠라
   계정 문서(set merge)에 그대로 남는다 — 그래서 쓰는 칸(WRITE_FIELD)을 새로 열지 않았다(새로 열면 그 칸을 모르는 알림 서버가 책을 못 읽는다).
   고치는 사람은 HB 만(교역자 칸 STAFF_VISIT 에 없음 · 교역자는 책을 쓰지 않는다). */
const ARRIVE_H = 4;   // 교통편 이름을 모르거나 비었을 때(옛 기록) 도착 = 내려가는 교통편 출발 + 4시간
// 교통편별 이동 시간(분, 1212 HB) — 도착 = 출발 + 이동. 여유 30분은 모임마다 pad. KTX = 기차 2.5 + 택시 1 · 버스 = 5 + 택시 1 · 자차 5. 바뀌면 이 표 하나만
const ARRIVE_BY = [{ k: 'KTX', min: 210, re: /KTX|SRT|기차|열차|철도|train/i }, { k: '버스', min: 360, re: /버스|bus/i }, { k: '자차', min: 300, re: /자차|자가용|내 ?차/ }];
const arriveHow = (mode) => ARRIVE_BY.find(x => x.re.test(String(mode || ''))) || null;
/* ---- 교통 안전 시간 설정 (1214-1, HB 12/14) ----
   교통편 관리에서 KTX · 자차 · 버스마다 이동 · 택시 · 여유(분)를 정한다. 기본값 = 지금까지의 값
   (KTX 150+60+30=240 · 자차 300+0+30=330 · 버스 300+60+30=390)이라 설정이 없으면 옛 동작 그대로.
   저장은 책의 새 목록 trvs 한 줄(id 'w', pnw 와 같은 결 — 낡은 앱이 안 쓰는 열쇠라 남고 WRITE_FIELD 그대로). HB 만 쓴다.
   ⚠️ 여유 이중 계산 금지: 도착 = 출발 + (이동+택시)만. 여유는 모임 pad(기본 30)가 이미 세므로,
   점검에서는 pad 에 (설정 여유 − 30)만 더한다 — 기본 30이면 옛 셈과 같고, 여유를 늘리면 그만큼 일찍 와야 한다. */
const TRV_SAFE_DEF = { ktx: { travel: 150, taxi: 60, buffer: 30 }, car: { travel: 300, taxi: 0, buffer: 30 }, bus: { travel: 300, taxi: 60, buffer: 30 } };
const TRV_SAFE_KEYS = ['ktx', 'car', 'bus'];
const TRV_SAFE_NAME = { ktx: 'KTX', car: '자차', bus: '버스' };
const trvMinOk = (x, fb, zero) => { x = Math.round(Number(x)); return isFinite(x) && x >= (zero ? 0 : 1) && x <= 1440 ? x : fb; };
function normTrvs(o) {
  if (!o || typeof o !== 'object' || o.id !== 'w') return null;
  const b = base(o); if (b.del) return b;
  for (const k of TRV_SAFE_KEYS) { const r = o[k] && typeof o[k] === 'object' ? o[k] : {}, d = TRV_SAFE_DEF[k];
    b[k] = { travel: trvMinOk(r.travel, d.travel, false), taxi: trvMinOk(r.taxi, d.taxi, true), buffer: trvMinOk(r.buffer, d.buffer, true) }; }
  const tp = trvKtTplNorm(o.tpl);   // 카톡 글 양식(1214-2 · 교통편별 1214-3) — 같은 줄에 함께(HB 만)
  if (tp) b.tpl = tp;
  return b;
}
// 지금 설정 — 저장된 줄이 없으면 기본값(깊은 사본이라 고쳐도 기본값이 안 바뀜)
function trvSafe(book) {
  const r = ((book && book.trvs) || []).find(x => x.id === 'w' && !x.del), out = {};
  for (const k of TRV_SAFE_KEYS) out[k] = r && r[k] ? { travel: r[k].travel, taxi: r[k].taxi, buffer: r[k].buffer } : { ...TRV_SAFE_DEF[k] };
  return out;
}
const trvSafeTotal = (c) => c.travel + c.taxi + c.buffer;
// 설정 저장(HB) — 같은 값이면 false. 이상한 값은 기본값으로 다듬어 넣는다(normTrvs)
function trvSafePut(book, cfg, by, now) {
  if (!book.trvs) book.trvs = [];
  const n = normTrvs(Object.assign({ id: 'w' }, cfg)), cur = trvSafe(book);
  if (TRV_SAFE_KEYS.every(k => ['travel', 'taxi', 'buffer'].every(f => n[k][f] === cur[k][f]))) return false;
  const row = { id: 'w', ktx: n.ktx, car: n.car, bus: n.bus }; const tp = trvKtTpls(book); if (tp) row.tpl = tp; return put(book, 'trvs', row, by, now);
}
// 교통편 이름 → 설정 열쇠(ktx · car · bus) · 모르면 ''
const trvSafeKey = (mode) => { const x = arriveHow(mode); return x ? { KTX: 'ktx', '버스': 'bus', '자차': 'car' }[x.k] : ''; };
// 도착까지 걸리는 분 = 이동 + 택시(여유는 여기 넣지 않음 — 위 ⚠️). 모르는 이름은 옛 4시간
const arriveMin = (mode, book) => { const k = trvSafeKey(mode); if (!k) return ARRIVE_H * 60; const c = trvSafe(book)[k]; return c.travel + c.taxi; };
// 그 교통편의 여유(분) — 모르는 이름은 기본 30
const arriveBuf = (mode, book) => { const k = trvSafeKey(mode); return k ? trvSafe(book)[k].buffer : SAT_PAD; };
/* ---- 교통 확인 카톡 글 (1214-1 · 양식 1214-2, HB 12/14) ----
   관리자가 교통 판에서 복사해 교역자에게 보내는 문구. 오늘부터 달력 기준 두 달 이내(진행 중 포함)
   그 교역자의 모든 부산 일정. 교통편은 팝업에서 고른 하나를 모든 항목에 적용한다.
   양식은 교통편마다 HB 가 편집(1214-3) — 전체 `부산 {{items}} 다 샀지요~?` · 항목 `{{date}} {{weekday}} {{transport}}` 가 기본.
   저장은 안전 시간과 같은 책 목록 trvs 한 줄의 tpl 교통편별(ktx·bus·car, HB 만). 옛 단일 양식은 셋 모두의 초기값으로 이어받는다. 필수 토큰이 빠지면 저장 거부. */
const TRV_KT_DEF = { outer: '부산 {{items}} 다 샀지요~?', item: '{{date}} {{weekday}} {{transport}}' };
const TRV_KT_MODES = [['기차표', 'KTX'], ['버스표', '버스'], ['자차', '자가용']];
// 양식 검사 — 필수 토큰이 없으면 까닭 글, 있으면 ''
function trvKtTplErr(outer, item) {
  outer = String(outer || ''); item = String(item || '');
  if (!outer.includes('{{items}}')) return '전체 양식에 {{items}} 가 있어야 합니다';
  for (const t of ['{{date}}', '{{weekday}}', '{{transport}}']) if (!item.includes(t)) return '항목 양식에 ' + t + ' 가 있어야 합니다';
  return '';
}
// 교통편 이름 → 양식 열쇠(기차표 ktx · 버스표 bus · 자차 car)
const trvKtKey = (mode) => ({ '기차표': 'ktx', '버스표': 'bus', '자차': 'car' })[mode] || 'ktx';
// 저장된 양식 다듬기 — 교통편별 { ktx, bus, car } 만 남기고, 옛 단일 양식 { outer, item } 은 셋 모두의 초기값으로 이어받는다(1214-3)
function trvKtTplNorm(tp) {
  if (!tp || typeof tp !== 'object') return null;
  const one = (x) => x && typeof x === 'object' && !trvKtTplErr(x.outer, x.item)
    ? { outer: String(x.outer).slice(0, 300), item: String(x.item).slice(0, 200) } : null;
  const legacy = one(tp); if (legacy) return { ktx: legacy, bus: { ...legacy }, car: { ...legacy } };
  const out = {}; for (const k of ['ktx', 'bus', 'car']) { const v = one(tp[k]); if (v) out[k] = v; }
  return Object.keys(out).length ? out : null;
}
// 저장된 교통편별 양식 전부 — 없으면 null
function trvKtTpls(book) {
  const r = ((book && book.trvs) || []).find(x => x.id === 'w' && !x.del);
  return r ? trvKtTplNorm(r.tpl) : null;
}
// 지금 양식(그 교통편) — 저장된 것이 없거나 이상하면 기본값(saved = 저장된 양식인지)
function trvKtTpl(book, mode) {
  const all = trvKtTpls(book), tp = all && all[trvKtKey(mode)];
  if (tp) return { ...tp, saved: true };
  return { ...TRV_KT_DEF, saved: false };
}
// 양식 저장(HB, 그 교통편만) — 필수 토큰이 빠지면 { err } 로 거부, 같은 값이면 { same: true }
function trvKtTplPut(book, mode, outer, item, by, now) {
  const err = trvKtTplErr(outer, item); if (err) return { err };
  outer = String(outer).slice(0, 300); item = String(item).slice(0, 200);
  const cur = trvKtTpl(book, mode); if (cur.saved && cur.outer === outer && cur.item === item) return { same: true };
  if (!book.trvs) book.trvs = [];
  const cfg = trvSafe(book), tpl = trvKtTpls(book) || {};
  tpl[trvKtKey(mode)] = { outer, item };
  return { ok: put(book, 'trvs', { id: 'w', ktx: cfg.ktx, car: cfg.car, bus: cfg.bus, tpl }, by, now) };
}
function trvKtParts(ds) {
  const a = ds[0], b = ds[ds.length - 1], dow = ds.map(d => DOW[dowOf(d)]).join('');
  const md = (d) => +d.slice(5, 7) + '/' + +d.slice(8);
  const date = a === b ? md(a) : a.slice(0, 7) === b.slice(0, 7) ? md(a) + '-' + +b.slice(8) : md(a) + '-' + md(b);
  return { date, weekday: dow };
}
// → { text, n } · 두 달 안에 일정이 없으면 n = 0, text = ''
function trvKtMsg(book, pid, today, transport, tpl) {
  if (!pid || !isYmd(today)) return { text: '', n: 0 };
  const t = tpl && !trvKtTplErr(tpl.outer, tpl.item) ? tpl : TRV_KT_DEF;
  const ym = addMonths(today.slice(0, 7), 2), end0 = ym + '-' + today.slice(8), end = end0 > ymEnd(ym) ? ymEnd(ym) : end0;
  const rows = live(book && book.visits).filter(v => (v.who || []).includes(pid))
    .map(v => stayDates(v)).filter(ds => ds.length && ds[ds.length - 1] >= today && ds[0] <= end)
    .sort((a, b) => (a[0] < b[0] ? -1 : 1));
  if (!rows.length) return { text: '', n: 0 };
  const items = rows.map(ds => { const p = trvKtParts(ds);
    return t.item.split('{{date}}').join(p.date).split('{{weekday}}').join(p.weekday).split('{{transport}}').join(String(transport || '기차표')); }).join(', ');
  return { text: t.outer.split('{{items}}').join(items), n: rows.length };
}
const arriveBasis = (ar) => '출발 + ' + arriveHText(ar.mv) + (ar.how ? '(' + ar.how + ')' : '');   // 화면 글 — 도착을 어떻게 셌나
function arriveHText(min) { const h = Math.floor(min / 60), m = min % 60; return m ? h + '시간 ' + m + '분' : h + '시간'; }
const SAT_PAD = 30;   // 모임 시작 몇 분 전까지는 와 있어야 하나 — 처음 값(모임마다 고침)
// 대처 방식 — l = 이름 · n = 적어야 할 이름 수 · memo = 메모가 있어야 해결 · ask = 알림 판의 부탁 글(이것 하나만 고른 모임일 때)
const SAT_FIX = {
  names: { l: '대체 기도인도자 두 분', n: 2, pray: 1, ask: '부산 성도분들 중에 기도 인도를 맡길 2명을 대화하시고 적어 주세요' },
  move: { l: '날짜 · 시간 조정', memo: 1 },
  skip: { l: '이번 주 스킵' },
  time: { l: '모임 시간 전체 조정' },
  sub: { l: '대체 기도인도자', n: 1, pray: 1 },
  late: { l: '기도 순서만 뒤로', pray: 1 },
  talk: { l: '부산 예배팀과 상의', memo: 1 },
  other: { l: '다른 대안', memo: 1 },
};
const SAT_FIX_KEYS = Object.keys(SAT_FIX);
const SAT_DEFAULTS = [
  { name: '오벧에돔', t: '15:30', fix: ['names'] },
  { name: '중고등부 교사 모임', t: '17:00', fix: ['move', 'skip', 'other'] },
  { name: '예배팀 모임', t: '19:30', fix: ['time', 'sub', 'late', 'talk'], note: '7:30 기도 · 8:30 리허설 · 연습' },
];
function satmId(name) { return 'sm|' + hashStr('/' + name); }
const hmOk = (t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t || '');
const hmMin = (t) => +t.slice(0, 2) * 60 + +t.slice(3, 5);
const dayNum = (d) => Math.round(Date.parse(d + 'T00:00:00Z') / 86400000);
function normSatm(o) {
  if (!o || typeof o !== 'object' || !/^sm\|[a-z0-9]{1,40}$/.test(String(o.id || ''))) return null;
  const b = base(o); if (b.del) return b;
  b.name = str(o.name, 30); if (!b.name) return null;
  const t = str(o.t, 5); b.t = hmOk(t) ? t : '15:00';
  b.pad = typeof o.pad === 'number' && isFinite(o.pad) ? Math.max(0, Math.min(180, Math.round(o.pad))) : SAT_PAD;
  const fx = (Array.isArray(o.fix) ? o.fix : []).filter((k, i, a) => SAT_FIX[k] && a.indexOf(k) === i);
  b.fix = fx.length ? SAT_FIX_KEYS.filter(k => fx.includes(k)) : ['other'];   // 차례는 정해진 차례 — 기기마다 같은 글자가 되게
  const nt = str(o.note, 60); if (nt) b.note = nt;
  b.ord = typeof o.ord === 'number' && isFinite(o.ord) ? Math.max(0, Math.min(9999, Math.round(o.ord))) : 999;
  return b;
}
// 대처 기록 한 줄 — id 'sa|부산 일정 날짜|모임 열쇠' · c = 고른 대처 · names = 이름들 · memo · n = 적을 때의 모임 이름(모임을 목록에서 지워도 글이 남게)
function satsId(date, mid) { return 'sa|' + date + '|' + String(mid || '').slice(3); }
function normSat(o) {
  if (!o || typeof o !== 'object') return null;
  const m = /^sa\|(\d{4}-\d\d-\d\d)\|([a-z0-9]{1,40})$/.exec(String(o.id || '')); if (!m || !isYmd(m[1])) return null;
  const b = base(o); b.date = m[1]; if (b.del) return b;
  b.m = 'sm|' + m[2];
  b.n = str(o.n, 30);
  b.c = SAT_FIX[o.c] ? o.c : '';
  b.names = (Array.isArray(o.names) ? o.names : []).map(x => str(x, 20)).slice(0, 4);
  while (b.names.length && !b.names[b.names.length - 1]) b.names.pop();
  b.memo = str(o.memo, 300);
  return b.c || b.names.length || b.memo ? b : null;
}
/* ---- 교역자 성별 · 숙소 (1130 ② HB 3, HB 11/30) ----
   남자 교역자는 호텔, 여자 교역자는 성도님 댁 — 아니면 그 부산 일정 줄이 빨강 · 알림 판 '급함'(겹침 검사 conflicts 의 kind 'sex').
   자료는 책의 새 목록 gend(한 줄 = 한 사람, id 'g|사람 id', s = 'm' | 'f'). 사람 줄(people)에 칸을 더하지 않은 까닭은 토요 모임과 같다 —
   낡은 앱은 모르는 칸을 떨군 채 사람 목록을 통째로 다시 쓴다. 새 목록 열쇠는 낡은 앱이 안 쓰니 계정(set merge)에 남는다 → WRITE_FIELD 그대로(b18).
   고치는 사람은 HB 만(교역자 칸 · absorb 에 없음). 숙소 판단: 동행 몫(for 가 적힌 줄) · 취소한 숙소는 빼고 본다 · 숙소가 없으면 짐작하지 않는다(숙소 미정 줄이 따로). */
const SEX_STAY = { m: 'hotel', f: 'home' }, SEX_NAME = { m: '남', f: '여' };
function gendId(pid) { return 'g|' + String(pid || ''); }
function normGend(o) {
  if (!o || typeof o !== 'object' || !/^g\|.{1,78}$/.test(String(o.id || ''))) return null;
  const b = base(o); if (b.del) return b;
  if (o.s !== 'm' && o.s !== 'f') return null; b.s = o.s;
  return b;
}
function sexOf(book, pid) { const g = live(book && book.gend).find(x => x.id === gendId(pid)); return g ? g.s : ''; }
// 고르기 — 같은 것을 한 번 더 누르면 비움(지우기 표지). 바뀐 것이 없으면 false
function setSex(book, pid, s, by, now) {
  if (!book.gend) book.gend = [];
  const cur = sexOf(book, pid), next = s === 'm' || s === 'f' ? (s === cur ? '' : s) : '';
  if (next === cur) return false;
  return next ? put(book, 'gend', { id: gendId(pid), s: next }, by, now) : drop(book, 'gend', gendId(pid), by, now);
}
// 교통 줄의 때 글('토 10:00') — 요일은 그대로 두고 시각만 바꾼다(빈 시각이면 요일만) (1130 ② — 시각 칸이 다시 그리지 않고 부름)
function trvTimeSet(time, hm) { const m = /^([일월화수목금토])/.exec(time || ''); return ((m ? m[1] + ' ' : '') + (/^\d\d:\d\d$/.test(hm || '') ? hm : '')).trim(); }
// 성별과 안 맞는 숙소 줄 번호 모음 — 카드 · 표에서 그 숙소 글만 빨강(1130 ②-2)
function sexBadSet(book, v) { return new Set(sexStayMiss(book, v).flatMap(x => x.bad)); }
// 부산 일정 '교역자' 고르기 목록 (1130 ② 사용자 2) — mine = '부산' 을 맡는 교역자 + 담임 · 초청 중 '부산' 을 켠 분, other = '부산' 을 안 맡는 교역자.
//   예전엔 교역자(!kind)만 걸러 담임목사님(kind 'other')은 '부산' 을 켜도 목록에 없었다. 성도 인도자(lay)는 '예배' 칸에서 고른다.
function busanWhoList(book) {
  const ps = live(book.people).filter(p => !p.kind || (p.kind === 'other' && p.roles.includes('busan'))).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  return { mine: ps.filter(p => p.roles.includes('busan')), other: ps.filter(p => !p.roles.includes('busan')) };
}
// 그 부산 일정에서 성별과 숙소가 안 맞는 교역자 [{ pid, s, bad: [숙소 줄 번호] }] — 성별을 모르는 분 · 숙소 없는 일정은 빈 목록
function sexStayMiss(book, v) {
  const st = ((v && v.stay) || []).map((s, i) => ({ s, i })).filter(x => !x.s.for && x.s.status !== 'cancel'); if (!st.length) return [];
  const out = [];
  for (const pid of (v.who || [])) { const sx = sexOf(book, pid); if (!sx) continue;
    const bad = st.filter(x => (x.s.kind === 'home' ? 'home' : 'hotel') !== SEX_STAY[sx]).map(x => x.i);
    if (bad.length) out.push({ pid, s: sx, bad }); }
  return out;
}
/* ---- 불가한 날 — 부산(매주) · 분당(한 달에 한 번) (1130 ⑨-2 → 1207-R R7, HB 12/7) ----
   교역자가 못 맡는 날을 달력에서 누른다. 안 적으면 모두 가능으로 본다 — HB 는 그것으로 로테이션을 짠다.
   부재(away)와 따로다: 부재는 부산 · 분당을 다 막지만, 부산 불가는 부산 일정만 · 분당 불가는 분당 자리만 본다.
   ⚠️ 사람 줄(people) · 이미 있는 bnos 줄에 칸을 더하지 않는다(낡은 앱이 떨군다) → 새 목록만 · WRITE_FIELD 그대로(b18).

   부산 (R7 바뀜 — KTX 표가 두 달 전에 열려 그 2주 전까지 받는다, HB 12/7):
     날 = 책 bnos(한 줄 = 한 사람 × 한 달, id 'n|YYYY-MM|사람 id', d = 불가한 날들, ok = 예전 '그 달 체크 완료' 때 — 이제는 읽기만).
     매주 월요일 m 에 '물을 끝 날' = nobHorizon(m) — m + 14일의 두 달 뒤 날, 그 날이거나 다음 주일(12/7 → 2/21).
     체크 완료 = '그 날까지 봤음' → 책 새 목록 bnok(한 줄 = 한 사람, id 'k|사람 id', t = 날짜). 예전 ok 가 있는 달은 그 달 끝까지 본 것으로 읽는다(nobThru).
   분당 (R7 새로 — 한 달에 한 번, HB 12/7):
     날 = 책 새 목록 pnos(id 'q|YYYY-MM|사람 id', d · ok = 그 달 체크 완료 때). 대상 달 = 다음 달 · 기간 = 앞 달 o일 ~ c일
     (책 새 목록 pnw 한 줄 'w' — HB 가 설정 창에서, 없으면 PNO_WIN 10 ~ 20).
   교역자는 자기 칸 staff/{uid} 의 nob 에 적고 absorb 가 책으로 옮긴다: nob[YYYY-MM] = { d, ok, at(부산 날), p, pk, pat(분당 날 · 완료 · 고친 때) } · nob.thru = { t, at }.
   보안 규칙은 staff 칸 맨 위 이름(nob)만 보므로 안의 칸이 늘어도 규칙은 그대로. HB 본인은 책에 바로.
   ⚠️ 서버(rotapush.js)와 한 벌 — 알림 때 · 대상 · 글은 rotation-core.gen.js 로 쓴다. */
const NOB_H = '10:00';   // 알림 시각(한국) — 부산 = 매주 월요일 · 분당 = 여는 날 · 마감 전날
const NOB_LEAD_D = 14, NOB_TRAIN_M = 2;   // KTX 표가 두 달 전에 열린다 · 그 2주 전까지 받는다
const PNO_WIN = { o: 10, c: 20 };          // 분당 받는 기간 처음 값 — 앞 달 10일 ~ 20일
const PNO_ROLES = ['preach', 'offer', 'lead', 'notice'];
function nthDow(ym, dow, n) { const f = ym + '-01'; return addDays(f, ((dow - dowOf(f) + 7) % 7) + (n - 1) * 7); }
function ymEnd(ym) { return addDays(addMonths(ym, 1) + '-01', -1); }
// 지금 체크할 달(분당) — 오늘이 든 달의 다음 달(열리기 전에 미리 적어도 된다)
function nobTarget(today) { return addMonths(String(today).slice(0, 7), 1); }
function bnoId(ym, pid) { return 'n|' + ym + '|' + String(pid || ''); }
function pnoId(ym, pid) { return 'q|' + ym + '|' + String(pid || ''); }
function bnokId(pid) { return 'k|' + String(pid || ''); }
function nobDays(a, ym) { return [...new Set((Array.isArray(a) ? a : []).filter(x => isYmd(x) && (!ym || x.slice(0, 7) === ym)))].sort().slice(0, 31); }
function normNoRow(o, pre) {
  if (!o || typeof o !== 'object') return null;
  const m = new RegExp('^' + pre + '\\|(\\d{4}-\\d\\d)\\|([A-Za-z0-9_-]{1,40})$').exec(String(o.id || '')); if (!m || !YM_RE.test(m[1])) return null;
  const b = base(o); b.ym = m[1]; b.p = m[2]; if (b.del) return b;
  b.d = nobDays(o.d, m[1]); b.ok = num(o.ok);
  return b.d.length || b.ok ? b : null;
}
function normBno(o) { return normNoRow(o, 'n'); }
function normPno(o) { return normNoRow(o, 'q'); }
function normBnok(o) {
  if (!o || typeof o !== 'object') return null;
  const m = /^k\|([A-Za-z0-9_-]{1,40})$/.exec(String(o.id || '')); if (!m) return null;
  const b = base(o); b.p = m[1]; if (b.del) return b;
  return isYmd(o.t) ? Object.assign(b, { t: o.t }) : null;
}
function normPnw(o) {
  if (!o || typeof o !== 'object' || o.id !== 'w') return null;
  const b = base(o); if (b.del) return b;
  const d = (x, f) => { x = Math.round(Number(x)); return x >= 1 && x <= 28 ? x : f; };
  b.o = d(o.o, PNO_WIN.o); b.c = d(o.c, PNO_WIN.c); if (b.c < b.o) b.c = b.o;
  return b;
}
function nobRec(book, pid, ym) { return ((book && book.bnos) || []).find(x => x.id === bnoId(ym, pid) && !x.del) || null; }
function pnoRec(book, pid, ym) { return ((book && book.pnos) || []).find(x => x.id === pnoId(ym, pid) && !x.del) || null; }
// 그 날 그 사람이 부산 · 분당 불가인가 — 적은 날이면(체크 완료 전이어도) 그 줄
function nobOn(book, pid, date) { const r = isYmd(date) ? nobRec(book, pid, date.slice(0, 7)) : null; return r && r.d.includes(date) ? r : null; }
function pnoOn(book, pid, date) { const r = isYmd(date) ? pnoRec(book, pid, date.slice(0, 7)) : null; return r && r.d.includes(date) ? r : null; }
// 대상 — 부산: 부산 맡는 교역자 · 분당: 분당 자리(설교 · 헌금 · 예배인도 · 광고) 하나라도 맡는 교역자. 성도 인도자 · 담임 · 초청은 뺌, 이름순
const byName = (a, b) => a.name.localeCompare(b.name, 'ko');
function nobTargets(book) { return live(book && book.people).filter(p => !p.kind && (p.roles || []).includes('busan')).sort(byName); }
function pnoTargets(book) { return live(book && book.people).filter(p => !p.kind && (p.roles || []).some(r => PNO_ROLES.includes(r))).sort(byName); }

// ── 부산(매주) ──
// 그 주 월요일에 물을 끝 날 — 월요일 + 14일의 두 달 뒤 날(그 달에 없으면 달 끝), 그 날이거나 다음 주일
function nobHorizon(today) {
  const t = addDays(monOf(today), NOB_LEAD_D), ym = addMonths(t.slice(0, 7), NOB_TRAIN_M), end = ymEnd(ym);
  const d = ym + '-' + t.slice(8) > end ? end : ym + '-' + t.slice(8);
  return addDays(d, (7 - dowOf(d)) % 7);
}
// 어디까지 봤나 — bnok 의 t 와 예전 '그 달 체크 완료'(ok) 의 달 끝 중 늦은 것. 없으면 ''
function nobThru(book, pid) {
  let t = ''; const k = ((book && book.bnok) || []).find(x => x.id === bnokId(pid) && !x.del); if (k && k.t > t) t = k.t;
  for (const r of (book && book.bnos) || []) if (!r.del && r.ok && r.p === pid) { const e = ymEnd(r.ym); if (e > t) t = e; }
  return t;
}
// 상태 셋 — done(물을 끝 날까지 봤음) · wait(월요일 — 오늘이 마감) · late(화 ~ 주일 — 이번 주 마감이 지남, 안 적은 주말은 모두 가능)
function nobState(book, pid, today) { return nobThru(book, pid) >= nobHorizon(today) ? 'done' : dowOf(today) === 1 ? 'wait' : 'late'; }
// 이 사람이 적은 부산 불가한 날 — 오늘부터 끝 날까지
function nobAhead(book, pid, today, to) { return ((book && book.bnos) || []).filter(r => !r.del && r.p === pid).flatMap(r => r.d).filter(d => d >= today && (!to || d <= to)).sort(); }
// 현황 — HB 판 · 띠. rows = [{ p, st, n(오늘 ~ 끝 날 불가 수), mail }]
function nobStatus(book, today) {
  const to = nobHorizon(today);
  const rows = nobTargets(book).map(p => ({ p, st: nobState(book, p.id, today), n: nobAhead(book, p.id, today, to).length, mail: !!p.email }));
  return { to, mon: monOf(today), rows, done: rows.filter(r => r.st === 'done').length, total: rows.length };
}
// 띠를 보일까 — 대상이고 아직이면(월요일이 지나도 — '지금이라도')
function nobBand(book, pid, today) { if (!pid || !nobTargets(book).some(p => p.id === pid) || nobState(book, pid, today) === 'done') return null;
  return { to: nobHorizon(today), mon: monOf(today), late: dowOf(today) !== 1 }; }
// HB 책에 바로 — 체크 완료(그 날까지 봤음). 같은 값이면 false
function nobThruPut(book, pid, t, by, now) {
  if (!book.bnok) book.bnok = []; if (!isYmd(t)) return false;
  const cur = book.bnok.find(x => x.id === bnokId(pid) && !x.del); if (cur && cur.t === t) return false;
  return put(book, 'bnok', { id: bnokId(pid), t }, by, now);
}

// ── 분당(한 달에 한 번) ──
function pnoWin(book) { const w = ((book && book.pnw) || []).find(x => x.id === 'w' && !x.del); return w ? { o: w.o, c: w.c } : { o: PNO_WIN.o, c: PNO_WIN.c }; }
function pnoDay(book, ym, k) { return addMonths(ym, -1) + '-' + String(pnoWin(book)[k]).padStart(2, '0'); }
function pnoOpen(book, ym) { return pnoDay(book, ym, 'o'); }
function pnoDue(book, ym) { return pnoDay(book, ym, 'c'); }
function pnoState(book, pid, ym, today) { const r = pnoRec(book, pid, ym); return r && r.ok ? 'done' : today > pnoDue(book, ym) ? 'late' : 'wait'; }
function pnoStatus(book, ym, today) {
  const rows = pnoTargets(book).map(p => { const r = pnoRec(book, p.id, ym); return { p, st: pnoState(book, p.id, ym, today), n: r ? r.d.length : 0, mail: !!p.email }; });
  return { ym, open: pnoOpen(book, ym), due: pnoDue(book, ym), rows, done: rows.filter(r => r.st === 'done').length, total: rows.length };
}
// 띠 — 여는 날 ~ 마감(그 날까지)이고 아직이면
function pnoBand(book, pid, today) { const ym = nobTarget(today); if (!pid || !pnoTargets(book).some(p => p.id === pid)) return null;
  return today >= pnoOpen(book, ym) && today <= pnoDue(book, ym) && pnoState(book, pid, ym, today) === 'wait' ? { ym, due: pnoDue(book, ym) } : null; }
// 받는 기간 바꾸기(HB 설정 창) — 1 ~ 28일, 마감이 여는 날보다 앞이면 같은 날로
function pnoWinPut(book, o, c, by, now) {
  if (!book.pnw) book.pnw = []; const n = normPnw({ id: 'w', o, c }), cur = pnoWin(book);
  if (n.o === cur.o && n.c === cur.c) return false;
  return put(book, 'pnw', { id: 'w', o: n.o, c: n.c }, by, now);
}

// ── 둘 다 ──
// 하루 누르기 — 있으면 빼고 없으면 더함. 여럿(주말 · 그 요일 모두) 한 번에: 모두 있으면 모두 뺌
function nobToggle(days, dates) { const s = new Set(days || []), all = dates.every(d => s.has(d)); for (const d of dates) { if (all) s.delete(d); else s.add(d); } return [...s].sort(); }
// 그 달의 주말 — 토 · 주일 짝(달 경계에서 잘린 짝은 한 날만). 그 주말에 든 부산 일정이 금토일이면 금토일(그 달 안의 날만, R7 HB 12/7)
function nobWeekends(ym, book) { const out = [], vs = live(book && book.visits);
  for (let d = ym + '-01'; d.slice(0, 7) === ym; d = addDays(d, 1)) {
    if (dowOf(d) === 0 && d === ym + '-01') { out.push([d]); continue; }
    if (dowOf(d) !== 6) continue;
    let w = [d, addDays(d, 1)];
    const v = vs.find(x => stayDates(x).includes(d) && stayDates(x).includes(addDays(d, -1)));
    if (v) w = [...new Set(stayDates(v).filter(x => x >= addDays(d, -1) && x <= addDays(d, 1)).concat(w))].sort();
    out.push(w.filter(x => x.slice(0, 7) === ym)); }
  return out; }
// 그 달의 그 요일 모두(분당 '주일 모두 · 수요 모두 · 금요 모두')
function nobDowAll(ym, dow) { const out = []; for (let d = ym + '-01'; d.slice(0, 7) === ym; d = addDays(d, 1)) if (dowOf(d) === dow) out.push(d); return out; }
// HB 책에 바로 적기(HB 본인) — list 'bnos'(부산 날 — ok 는 예전 값 그대로) · 'pnos'(분당 날 · 완료). 같은 값이면 false
function nobPut(book, pid, ym, d, ok, by, now, list) {
  list = list === 'pnos' ? 'pnos' : 'bnos'; if (!book[list]) book[list] = [];
  const idf = list === 'pnos' ? pnoId : bnoId, cur = (list === 'pnos' ? pnoRec : nobRec)(book, pid, ym), dd = nobDays(d, ym), o = num(ok);
  if (cur && JSON.stringify(cur.d) === JSON.stringify(dd) && !!cur.ok === !!o) return false;
  if (!dd.length && !o) return cur ? drop(book, list, idf(ym, pid), by, now) : false;
  return put(book, list, { id: idf(ym, pid), d: dd, ok: o }, by, now);
}
// 알림 때 — 날마다 10시(틱이 늦어도 RP_LATE 안이면). 무엇을 보낼지는 그 팀 책을 읽은 뒤 nobNeed 가 정한다(분당 기간이 팀마다 달라서)
//   → { day, key } | null (key = 그 날 — rotapush 문서 nob 에 둬 같은 날 한 번)
function nobRemind(now) {
  const today = rpYmd(now), at = rpMs(today, NOB_H);
  return now >= at && now < at + RP_LATE ? { day: today, key: today } : null;
}
// 그분께 보낼 것 — staff = 그분의 staff 칸(HB 는 null — 책에 바로 적음). 책 줄과 칸 중 나중 것(부산 끝 날은 늦은 것)
//   → { bs: 물을 끝 날 | '', pg: 대상 달 | '', k: 'open' | 'eve' | '', due } — 둘 다 비면 안 보냄
function nobNeed(book, email, staff, today) {
  book = normBook(book); const p = personByEmail(book, email), out = { bs: '', pg: '', k: '', due: '' }; if (!p) return out;
  const s = normStaff(staff), sn = (s && s.nob) || {};
  if (dowOf(today) === 1 && nobTargets(book).some(x => x.id === p.id)) {
    const to = nobHorizon(today), st = sn.thru && sn.thru.t > nobThru(book, p.id) ? sn.thru.t : nobThru(book, p.id);
    if (st < to) out.bs = to;
  }
  const ym = nobTarget(today), o = pnoOpen(book, ym), due = pnoDue(book, ym), k = today === o ? 'open' : today === addDays(due, -1) ? 'eve' : '';
  if (k && pnoTargets(book).some(x => x.id === p.id)) {
    const e = sn[ym], r = pnoRec(book, p.id, ym), ok = e && e.pat && (!r || e.pat > r.at) ? e.pk : r ? r.ok : 0;
    if (!ok) { out.pg = ym; out.k = k; out.due = due; }
  }
  return out;
}
const dmd = (d) => +d.slice(5, 7) + '월 ' + +d.slice(8) + '일';
function nobMsg(need) {
  const bs = need.bs ? dmd(need.bs) + '까지의 부산 일정 중 불가한 날짜를 오늘까지 체크해주세요.' : '';
  let pg = '';
  if (need.pg) { const m = +need.pg.slice(5, 7), dl = mdOf(need.due) + '(' + DOWS[dowOf(need.due)] + ')';
    pg = need.k === 'eve' ? '내일(' + dl + ')이 ' + m + '월 분당 불가한 날 마감입니다.' : m + '월 분당 자리를 못 맡는 날을 ' + dl + '까지 체크해주세요.'; }
  if (!bs && !pg) return null;
  return { title: bs && pg ? '불가한 날 체크' : bs ? '부산 불가한 날 체크' : +need.pg.slice(5, 7) + '월 분당 불가한 날 체크', body: [bs, pg].filter(Boolean).join('\n'),
    link: RP_APP + '?nob=' + (bs ? 'bs' : 'pg'), tag: 'rota-nob-' + (bs ? 'bs' : 'pg') };   // 부산 · 분당 알림이 서로 덮지 않게(같은 갈래는 새 것이 옛 것을 덮음)
}
function nobLinkRead(search) { const q = /[?&]nob=(bs|pg)\b/.exec(String(search || '')); return q ? q[1] : ''; }
// 모임 목록 — 저장된 것이 하나도 없으면(지운 표지도 없으면) 처음 셋
function satList(book) {
  const own = book.satm || [];
  const list = own.length ? own.filter(o => !o.del) : SAT_DEFAULTS.map((x, i) => normSatm(Object.assign({ id: satmId(x.name), ord: i }, x)));
  return list.slice().sort((a, b) => a.ord - b.ord || a.name.localeCompare(b.name, 'ko'));
}
function satEnsure(book, by, now) { if ((book.satm || []).length) return; for (const o of satList(book)) put(book, 'satm', o, by, now); }
function satAdd(book, name, by, now) {
  name = str(name, 30); if (!name) return null; satEnsure(book, by, now);
  const same = satList(book).find(o => o.name === name); if (same) return same.id;
  const id = satmId(name), ord = satList(book).reduce((m, o) => Math.max(m, o.ord), -1) + 1;
  put(book, 'satm', { id, name, t: '15:00', pad: SAT_PAD, fix: ['other'], ord }, by, now);
  return id;
}
// 이름 · 시작 · 여유 · 대처 · 메모 고치기 (지난 대처 기록은 그대로 — 기록의 n 은 적을 때 이름)
function satEdit(book, id, patch, by, now) {
  satEnsure(book, by, now); const cur = (book.satm || []).find(o => o.id === id && !o.del); if (!cur) return false;
  const next = Object.assign({}, cur, patch); next.name = str(next.name, 30) || cur.name;
  if (!next.note) delete next.note;
  if (JSON.stringify(normSatm(next)) === JSON.stringify(cur)) return false;
  return put(book, 'satm', next, by, now);
}
// 내려가는 교통편으로 센 도착 — { abs(분, 날 수 × 1440 + 분), date, t('HH:MM'), dep('토 14:38') } · 시각이 적힌 내려감이 없으면 null.
//   교통편 시각 글: '토 14:38' (요일 + 시각) · 요일이 없으면 머무는 첫날 · '주일' 도 읽는다. 내려감이 여럿이면 가장 이른 도착(먼저 닿는 분이 맡는다)
function arriveOf(v, book) {
  const ds = stayDates(v); let best = null;
  for (const t of (v && v.travel) || []) {
    if (t.dir !== 'down') continue;
    const m = /^(주일|[일월화수목금토])?\s*(\d{1,2}):(\d\d)/.exec(String(t.time || '').trim()); if (!m || +m[2] > 23 || +m[3] > 59) continue;
    const ch = m[1] === '주일' ? '일' : m[1], date = ch ? addDays(v.date, dayOff(v.date, ch)) : ds[0];
    const mv = arriveMin(t.mode, book), abs = dayNum(date) * 1440 + +m[2] * 60 + +m[3] + mv;
    if (!best || abs < best.abs) best = { abs, mv, buf: arriveBuf(t.mode, book), how: (arriveHow(t.mode) || {}).k || '', dep: (ch ? ch + ' ' : '') + String(+m[2]).padStart(2, '0') + ':' + m[3] };
  }
  if (!best) return null;
  const dn = Math.floor(best.abs / 1440), mm = best.abs - dn * 1440;
  return Object.assign(best, { date: ymdUTC(new Date(dn * 86400000)), t: String(Math.floor(mm / 60)).padStart(2, '0') + ':' + String(mm % 60).padStart(2, '0') });
}
// 그 부산 일정의 토요일(머무는 날에 토요일이 없으면 '')
function satDayOf(v) { return v && v.days && v.days.includes('토') ? stayDates(v).find(d => dowOf(d) === 6) || '' : ''; }
function satRec(book, date, mid) { return (book.sats || []).find(x => x.id === satsId(date, mid) && !x.del) || null; }
// 해결됐나 — 고른 대처의 규칙대로 다 찼나 (이름 수 · 메모). 모임이 대처를 하나만 두면 고르지 않아도 그것으로 본다
function satDone(m, rec) {
  if (!rec) return false; const c = rec.c || (m && m.fix.length === 1 ? m.fix[0] : ''), f = SAT_FIX[c]; if (!f) return false;
  if (f.n && rec.names.filter(Boolean).length < f.n) return false;
  if (f.memo && !rec.memo) return false;
  return true;
}
function satText(rec, m) {
  if (!rec) return ''; const c = rec.c || (m && m.fix.length === 1 ? m.fix[0] : ''), f = SAT_FIX[c];
  return [(f ? f.l : '') + (rec.names.filter(Boolean).length ? ' ' + rec.names.filter(Boolean).join(' · ') : ''), rec.memo].filter(Boolean).join(' — ');
}
// 알림 판 글 — 큰 줄('…어려워 보입니다') · 부탁 줄(대처 방식에 맞게). 교역자 판에는 'HB 께 알려 주세요'(교역자는 대처를 못 적는다)
function satMain(m) { return '부산에 늦게 도착하여 ' + m.name + ' ' + (m.fix.some(k => SAT_FIX[k].pray) ? '기도인도가' : '참석이') + ' 어려워 보입니다'; }
function satAsk(m, staff) {
  const one = m.fix.length === 1 && SAT_FIX[m.fix[0]].ask;
  const ask = one || m.fix.map(k => SAT_FIX[k].l).join(' · ') + ' 가운데 하나를 정해 적어 주세요';
  return staff ? ask.replace(/적어 주세요$/, 'HB 께 알려 주세요') : ask;
}
// 그 부산 일정의 토요 모임 판단 — 모임마다 { m, sat, need(늦지 않으려면 이 시각까지), late, rec, done } · 도착을 모르면 late 는 null(짐작하지 않음)
function satCheck(book, v) {
  const sat = satDayOf(v); if (!sat) return { sat: '', arrive: null, rows: [] };
  const ar = arriveOf(v, book);
  const rows = satList(book).map(m => { const need = dayNum(sat) * 1440 + hmMin(m.t) - m.pad - (ar ? ar.buf - SAT_PAD : 0), rec = satRec(book, v.date, m.id);   // 여유는 pad 가 이미 셈 — 설정 여유와 기본 30의 차이만(1214-1)
    return { m, sat, need, late: ar ? ar.abs > need : null, rec, done: satDone(m, rec) }; });
  return { sat, arrive: ar, rows };
}
// 부산 일정 판 · 목록에 보일 대처 기록 — 지금 목록의 모임 + 목록에서 지운 모임의 지난 기록(적을 때 이름으로).
//   today 를 주면 지난 토요일의 '늦음 · 대처 미정' 은 빼고 적은 기록만(지난 일정 목록이 빨강으로 차지 않게)
function satNotes(book, v, today) {
  const have = new Set(satList(book).map(m => m.id)), out = [];
  for (const r of satCheck(book, v).rows) if (r.rec || (r.late && !(today && r.sat < today))) out.push({ name: r.m.name, id: r.m.id, late: !!r.late, done: r.done, text: satText(r.rec, r.m) });
  for (const x of live(book.sats)) if (x.date === v.date && !have.has(x.m)) out.push({ name: x.n || '토요 모임', id: x.m, late: false, done: true, gone: true, text: satText(x, null) });
  return out;
}
// 박수는 머무는 요일에서 (토일 = 1박, 금토일 = 2박, 하루면 1박)
function autoNights(v) { return Math.max(1, stayDates(v).length - 1); }
function markId(sun) { return 'm|' + sun; }
function normMark(o) {
  if (!o || typeof o !== 'object') return null;
  const sun = String(o.id || '').slice(2); if (String(o.id).slice(0, 2) !== 'm|' || !isYmd(sun) || dowOf(sun) !== 0) return null;
  const b = base(o); b.sun = sun; if (b.del) return b;
  b.tags = Array.isArray(o.tags) ? [...new Set(o.tags.map(t => str(t, 20)).filter(Boolean))].slice(0, 6) : [];
  b.note = str(o.note, 300);
  return b;
}
/* 부산 상영 (R12 C4b, HB 11/16) — 주일마다 한 줄: shows = [{ id: 's|주일', sun, bs: same | diff | none }]. 줄이 없으면 '아직 안 고름'.
   광고(영상 · 구두)는 책에 넣지 않는다(매번 Monday 에서 새로 읽음, 이 기기 사본만) — 사람이 고른 상영 하나만 계정에.
   교역자는 자기 칸의 그 방문 줄(visits[방문 id])에 bs · bsAt 를 적고(보안 규칙이 이미 허락하는 칸 안), absorb 가 그 방문의 주일 줄로 옮긴다. */
function showId(sun) { return 's|' + sun; }
function normShow(o) {
  if (!o || typeof o !== 'object') return null;
  const sun = String(o.id || '').slice(2); if (String(o.id).slice(0, 2) !== 's|' || !isYmd(sun) || dowOf(sun) !== 0) return null;
  const b = base(o); b.sun = sun; if (b.del) return b;
  if (!ADS_BS[o.bs]) return null;
  b.bs = o.bs; return b;
}
function showOf(book, sun) { const r = ((book && book.shows) || []).find(x => x.id === showId(sun) && !x.del); return r ? r.bs : ''; }
/* 전달용 텍스트 (1117-Z 4, HB 11/18) — 카톡 글을 사람이 고쳤으면 주일마다 한 줄: adtx = [{ id: 't|주일', sun, tx }].
   줄이 없으면(또는 지우기 표지면) 앱이 만든 글(adsText). ↻ = 지우기 표지. 다른 기기 · 교역자까지 공통(HB 답).
   고치는 사람 = 상영을 고르는 사람(HB · 그 주일 부산 교역자 · 그 달 주보 담당) — 교역자는 자기 칸 그 방문 줄 tx · txAt → absorb.
   상영 줄(shows)과 따로 둔다: 줄 하나에 두 사람의 칸이 들면 나중에 고친 줄이 다른 칸까지 덮는다. */
const ADTX_MAX = 3000;
function adtxId(sun) { return 't|' + sun; }
const adtxClean = (t) => String(t == null ? '' : t).replace(/\r\n?/g, '\n').slice(0, ADTX_MAX);
function normAdtx(o) {
  if (!o || typeof o !== 'object') return null;
  const sun = String(o.id || '').slice(2); if (String(o.id).slice(0, 2) !== 't|' || !isYmd(sun) || dowOf(sun) !== 0) return null;
  const b = base(o); b.sun = sun; if (b.del) return b;
  const tx = adtxClean(o.tx); if (!tx.trim()) return null;
  b.tx = tx; return b;
}
function adtxOf(book, sun) { const r = ((book && book.adtx) || []).find(x => x.id === adtxId(sun) && !x.del); return r ? r.tx : ''; }
// 화면 · 복사에 쓸 글 — 고친 글이 있으면 그것, 없으면 만든 글. edited = 고친 글이고 만든 글과 다름
function adtxPick(book, sun, auto) { const t = adtxOf(book, sun); return t && t !== auto ? { text: t, edited: true } : { text: auto || '', edited: false }; }
/* ---- 주보 담당 (1117-Z 2c, HB 11/18) — 한 달씩 ㄱㄴㄷ 순으로 돈다 ----
   people[].bul = 순번에 듦. buls = 달마다 직접 정한 담당 [{ id: 'u|YYYY-MM', ym, p }].
   정하지 않은 달은 그 앞에서 가장 가까운 정한 달부터 ㄱㄴㄷ(이름) 순으로 센다. 정한 달이 하나도 없으면 아무도 아님.
   그 달 주보 담당은 그 달 주일의 부산 상영을 보고 고른다(bsCan · absorb). */
const YM_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
function bulId(ym) { return 'u|' + ym; }
function normBul(o) {
  if (!o || typeof o !== 'object') return null;
  const ym = String(o.id || '').slice(2); if (String(o.id).slice(0, 2) !== 'u|' || !YM_RE.test(ym)) return null;
  const b = base(o); b.ym = ym; if (b.del) return b;
  b.p = str(o.p, 40); return b.p ? b : null;
}
function bulOrder(book) { return live(book.people).filter(p => p.bul).sort((a, c) => a.name.localeCompare(c.name, 'ko')); }
function monthDiff(a, b) { return (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7)); }
// 그 달(YYYY-MM)의 주보 담당 사람 id — 없으면 ''
function bulOf(book, ym) {
  if (!YM_RE.test(String(ym || ''))) return '';
  const set = live(book.buls || []).filter(x => x.ym <= ym).sort((a, c) => (a.ym < c.ym ? 1 : -1))[0]; if (!set) return '';
  if (set.ym === ym) return set.p;
  const ord = bulOrder(book); if (!ord.length) return '';
  let at = ord.findIndex(p => p.id === set.p);
  if (at < 0) { const a = live(book.people).find(p => p.id === set.p); if (!a) return ''; at = ord.filter(p => p.name.localeCompare(a.name, 'ko') < 0).length - 1; }   // 순번에서 빠진 분이면 그 이름 다음 분부터
  return ord[(((at + monthDiff(set.ym, ym)) % ord.length) + ord.length) % ord.length].id;
}
const LISTS = { people: normPerson, slots: normSlot, visits: normVisit, marks: normMark, opts: normOpt, shows: normShow, specs: normSpec, buls: normBul, adtx: normAdtx, satm: normSatm, sats: normSat, gend: normGend, bnos: normBno, bkm: normBkm, sbk: normSbk, pnos: normPno, bnok: normBnok, pnw: normPnw, trvs: normTrvs, trva: normTrva, trvi: normTrvi };   // satm · sats = 토요 모임 · 대처 기록(1128 D) · gend = 교역자 성별(1130 ②) · bnos = 부산 불가한 날(1130 ⑨-2) · bkm · sbk = 숙소 예약처 목록 · 고른 값(1207-R R4) · pnos · bnok · pnw = 분당 불가한 날 · 부산 '어디까지 봤나' · 분당 받는 기간(1207-R R7) · trvs = 교통 안전 시간(1214-1) · trva = 교통 예비 후보(1221) · trvi = 교통 사진(1222)
function normBook(o) {
  const b = { v: 1, at: num(o && o.at) };
  for (const [k, fn] of Object.entries(LISTS)) {
    const seen = new Map();
    for (const x of (o && Array.isArray(o[k]) ? o[k] : [])) { const n = fn(x); if (n) seen.set(n.id, newer(seen.get(n.id), n)); }
    b[k] = [...seen.values()].sort((a, c) => (a.id < c.id ? -1 : a.id > c.id ? 1 : 0));
  }
  return b;
}

/* ---- 기기 사본 ↔ 계정 맞추기 ----
   줄마다 따로: 같은 id 면 나중에 고친 것(at)이 이긴다. 한쪽에만 있는 줄은 그대로 남는다 — 그래서 **맞추기는 아무것도 지우지 않는다.**
   지우는 것은 사람이 누른 '지우기' 표지(del)뿐이다. 표지는 버리지 않는다(버리면 낡은 기기의 줄이 되살아난다).
   at 이 같으면 **긴 쪽**(칸이 더 많은 쪽 — 낡은 앱이 모르는 칸을 떨군 사본이 이기지 못하게), 그래도 같으면 글자로 큰 쪽.
   두 기기가 어느 순서로 맞춰도 같은 답이 나오게. */
function newer(a, b) {
  if (!a) return b; if (!b) return a;
  if (a.at !== b.at) return a.at > b.at ? a : b;
  const ja = JSON.stringify(a), jb = JSON.stringify(b);
  if (ja.length !== jb.length) return ja.length > jb.length ? a : b;
  return ja >= jb ? a : b;
}
function mergeBook(x, y) {
  const a = normBook(x), c = normBook(y);
  const o = { at: Math.max(a.at, c.at) }; for (const k of Object.keys(LISTS)) o[k] = [...a[k], ...c[k]];
  return normBook(o);
}
function sameBook(x, y) { const a = normBook(x), c = normBook(y); a.at = c.at = 0; return JSON.stringify(a) === JSON.stringify(c); }
function isEmptyBook(x) { const b = normBook(x); return !Object.keys(LISTS).some(k => b[k].length); }
// 계정에서 받은 것과 이 기기 것 — 합친 결과와, 계정에 다시 올려야 하는지
function pickBook(local, cloud) {
  if (!cloud) return { book: normBook(local), push: !isEmptyBook(local) };
  const m = mergeBook(local, cloud);
  return { book: m, push: !sameBook(m, cloud) };
}
/* 계정 문서 rota/{uid} 의 칸들 — 모양이 바뀔 때마다 새 칸을 연다 (낡은 앱이 모르는 칸을 떨군 채 덮어쓰지 못하게):
   book = R1(v. 26-1114-1) · b2 = R2 ~ v. 26-1114-4 · b3 = v. 26-1114-5 부터(성도 인도자 · 숙소 취소 기한 · 사진 · 요일 하나씩).
   읽을 때는 모두 합친다(맞추기는 지우지 않으니 옛 칸에만 있는 것도 살아난다). 쓸 때는 WRITE_FIELD 하나 + 옛 칸은 지운다(OLD_FIELDS) —
   문서 한 장 1MB 에 같은 책이 여러 벌 쌓이지 않게. 낡은 앱이 다시 옛 칸에 써도 다음에 또 합치고 지운다. */
const OLD_FIELDS = ['book', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9', 'b10', 'b11', 'b12', 'b13', 'b14', 'b15', 'b16', 'b17'], WRITE_FIELD = 'b18';   // b7 = v. 26-1115-1 부터(칸마다 고친 때 · 가능 일정 — R6) · b8 = v. 26-1116-3 부터(부산 주일예배 · LL 인도 — R11) · b9 = v. 26-1116-4 부터(인도 세 갈래 lead — R12 A) · b10 = v. 26-1116-11 부터(부산 상영 shows — R12 C4b) · b11 = v. 26-1117-1 부터(동행 mates · 모임 meet — 1116-2 B) · b12 = v. 26-1117-2 부터(숙소 상태 '예약 전 / 대화 전' pre — 1116-2 C, 낡은 앱은 pre 를 '미정' 으로 떨군다) · b13 = v. 26-1117-4 부터(부산 일정 이름 title · 더한 예배 evs — 1116-2 D) · b14 = v. 26-1117-6 부터(분당 특별예배 specs · 그 자리 '날짜|xk|역할' — 1116-2 E, 낡은 앱은 둘 다 떨군다) · b15 = v. 26-1118-4 부터(주보 담당 people[].bul · buls — 1117-Z 2c) · b16 = v. 26-1118-10 부터(전달용 텍스트 adtx — 1117-Z 4) · b17 = v. 26-1118-11 부터(숙소 목록 '더 보기' 아래 표시 opts[].more — 1117-Z 5) · b18 = v. 26-1118-12 부터(메모 '중요' visits[].hot — 1117-Z 5b)
function pickDoc(local, doc) {
  const cur = doc && doc[WRITE_FIELD] ? doc[WRITE_FIELD] : null;
  const olds = OLD_FIELDS.map(k => doc && doc[k]).filter(Boolean);
  if (!cur && !olds.length) return pickBook(local, null);
  let m = normBook(local); for (const o of olds) m = mergeBook(m, o); if (cur) m = mergeBook(m, cur);
  // ⚠️ 옛 칸이 있다는 것만으로는 다시 쓰지 않는다 (1117-Z 2 고침, 11/18): 낡은 앱이 다른 기기 · 숨은 탭에 열려 있으면
  //   낡은 앱이 옛 칸에 씀 → 새 앱이 지우며 씀 → 낡은 앱이 또 씀 … 이 끝없이 돌아 1초에 수십 번 다시 그렸다(목록 스크롤이 맨 위로).
  //   합친 책이 지금 칸과 같으면 그대로 둔다 — 옛 칸은 다음에 실제로 고칠 때(cloudSave) 함께 지운다.
  return { book: m, push: !cur || !sameBook(m, cur) };
}


/* ---- 함께 쓰기 (R6) ----
   HB 책(rota/{HB uid})은 옮기지 않는다. 사람 탭 '계정 이메일' 이 든 분만 읽을 수 있게 그 목록(team)을 문서에 붙이고,
   교역자는 자기 칸 rota/{HB uid}/staff/{자기 uid} 에만 쓴다(보안 규칙은 '자기 uid · 자기 이메일' 만 본다 — 책 안의 어느 줄인지는 규칙이 못 가린다).
   무엇을 받아들일지는 여기서 정한다(absorb): 그 이메일의 사람 한 분 · 그 분이 든 부산 방문의 숙소 · 교통 · 그 분의 부재 · 가능 일정만.
   칸마다 고친 때로 겨뤄 나중 것이 이긴다. 교역자 칸은 지우지 않으니, 어느 기기가 늦게 받아도 다시 맞춰진다. */
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
function teamOf(book) { return [...new Set(live(normBook(book).people).map(p => p.email).filter(Boolean))].sort().slice(0, 60); }
// 교역자가 자기 방문에 적는 칸 → 다듬기(모양이 틀리면 undefined = 버림). 모임은 null = 비움 (1116-2 B)
const STAFF_VISIT = {
  stay: (a) => (Array.isArray(a) ? a.map(normStay).filter(Boolean).slice(0, 8) : undefined),
  travel: (a) => (Array.isArray(a) ? a.map(normTravel).filter(Boolean).slice(0, 8) : undefined),
  meet: (x) => (x === null || (x && typeof x === 'object' && !Array.isArray(x)) ? normMeet(x) : undefined),
};
function normStaff(o) {
  if (!o || typeof o !== 'object') return null;
  const email = str(o.email, 80).toLowerCase(); if (!EMAIL_RE.test(email)) return null;
  const s = { email, at: num(o.at), visits: {} };
  const vs = o.visits && typeof o.visits === 'object' && !Array.isArray(o.visits) ? o.visits : {};
  for (const k of Object.keys(vs).filter(k => /^v\|/.test(k) && isYmd(k.slice(2))).sort().slice(-200)) {
    const e = vs[k]; if (!e || typeof e !== 'object') continue; const n = {};
    for (const f of Object.keys(STAFF_VISIT)) { const val = f in e ? STAFF_VISIT[f](e[f]) : undefined; if (val !== undefined && num(e[f + 'At'])) { n[f] = val; n[f + 'At'] = num(e[f + 'At']); } }
    if (ADS_BS[e.bs] && num(e.bsAt)) { n.bs = e.bs; n.bsAt = num(e.bsAt); }   // 부산 상영 (C4b) — 그 방문의 주일 줄로 간다
    if (typeof e.tx === 'string' && num(e.txAt)) { n.tx = adtxClean(e.tx); n.txAt = num(e.txAt); }   // 전달용 텍스트 (1117-Z 4) — '' = 원래 글로
    if (Object.keys(n).length) s.visits[k] = n;
  }
  for (const f of ['away', 'can']) if (Array.isArray(o[f]) && num(o[f + 'At'])) { s[f] = ranges(o[f]); s[f + 'At'] = num(o[f + 'At']); }
  // 불가한 날 (1130 ⑨-2 · 1207-R R7) — nob = { 'YYYY-MM': { d, ok, at(부산) · p, pk, pat(분당) }, thru: { t, at }(부산 어디까지 봤나) }, 달은 최근 여섯
  const nb = o.nob && typeof o.nob === 'object' && !Array.isArray(o.nob) ? o.nob : null;
  if (nb) for (const ym of Object.keys(nb).filter(k => YM_RE.test(k)).sort().slice(-6)) { const e = nb[ym]; if (!e || typeof e !== 'object' || !(num(e.at) || num(e.pat))) continue;
    const n = { d: nobDays(e.d, ym), ok: num(e.ok), at: num(e.at) }; if (num(e.pat)) Object.assign(n, { p: nobDays(e.p, ym), pk: num(e.pk), pat: num(e.pat) });
    (s.nob = s.nob || {})[ym] = n; }
  if (nb && nb.thru && typeof nb.thru === 'object' && isYmd(nb.thru.t) && num(nb.thru.at)) (s.nob = s.nob || {}).thru = { t: nb.thru.t, at: num(nb.thru.at) };
  return s;
}
// 교역자 칸들 → 책. 바뀐 줄 id 를 함께 돌려준다(바뀐 게 없으면 같은 책). 넣는 책은 고치지 않는다.
function absorb(book, staffs) {
  book = normBook(book);
  const byEmail = {}; for (const p of live(book.people)) if (p.email) byEmail[p.email] = p;
  const best = {};   // '목록|줄 id' → { 칸: { val, at, by } } — 모두 모은 뒤 한 번에 넣는다(교역자 순서와 상관없이 같은 결과)
  const shows = {};  // 부산 상영(C4b): 주일 줄 id → { bs, at, by } — 줄 하나에 칸 하나라 줄의 고친 때(at)로 겨룬다
  const txs = {};    // 전달용 텍스트(1117-Z 4): 주일 줄 id → { tx, at, by } — 상영과 같은 사람 · 같은 겨룸
  const nobs = {};   // 불가한 날(1130 ⑨-2 · R7): 줄 id 'n|달|사람'(부산) · 'q|달|사람'(분당) · 'k|사람'(부산 어디까지) → { …, at, by } — 그 이메일의 사람 줄만 · 줄의 고친 때(at)로 겨룬다
  const offer = (list, row, f, val, at, by) => {
    if (!(at > (row[f + 'At'] || 0))) return;
    const k = list + '|' + row.id, b = best[k] || (best[k] = {});
    if (!b[f] || at > b[f].at || (at === b[f].at && by < b[f].by)) b[f] = { val, at, by };
  };
  for (const raw of staffs || []) {
    const s = normStaff(raw); if (!s) continue;
    const p = byEmail[s.email]; if (!p) continue;   // 사람 탭에 그 이메일이 없으면 받지 않는다
    for (const f of ['away', 'can']) if (s[f + 'At']) offer('people', p, f, s[f], s[f + 'At'], p.id);
    const nobOffer = (list, id, row) => { const cur = book[list].find(x => x.id === id), b = nobs[id];
      if (row.at > ((cur && cur.at) || 0) && (!b || row.at > b.at)) nobs[id] = Object.assign({ list, by: p.id }, row); };
    for (const ym of Object.keys(s.nob || {})) { if (!YM_RE.test(ym)) continue; const e = s.nob[ym];
      if (e.at) nobOffer('bnos', bnoId(ym, p.id), { d: e.d, ok: e.ok, at: e.at });
      if (e.pat) nobOffer('pnos', pnoId(ym, p.id), { d: e.p, ok: e.pk, at: e.pat }); }
    if (s.nob && s.nob.thru) nobOffer('bnok', bnokId(p.id), { t: s.nob.thru.t, at: s.nob.thru.at });
    for (const vid of Object.keys(s.visits)) {
      const v = book.visits.find(x => x.id === vid); if (!v || v.del) continue;
      const mine = v.who.includes(p.id), bulMe = !!vSun(v) && bulOf(book, vSun(v).slice(0, 7)) === p.id;   // 그 달 주보 담당은 상영만 (1117-Z 2c)
      if (!mine && !bulMe) continue;   // 자기가 든 방문만
      const e = s.visits[vid];
      if (mine) for (const f of Object.keys(STAFF_VISIT)) if (e[f + 'At']) offer('visits', v, f, f === 'stay' ? stayKeep(v.stay, e.stay) : e[f], e[f + 'At'], p.id);   // 숙소의 금액 · 기한은 HB 책 것 그대로 (1117-Z 1)
      if (e.bsAt && vSun(v)) { const id = showId(vSun(v)), cur = book.shows.find(x => x.id === id), b = shows[id];
        if (e.bsAt > ((cur && cur.at) || 0) && (!b || e.bsAt > b.at || (e.bsAt === b.at && p.id < b.by))) shows[id] = { bs: e.bs, at: e.bsAt, by: p.id }; }
      if (e.txAt && vSun(v)) { const id = adtxId(vSun(v)), cur = book.adtx.find(x => x.id === id), b = txs[id];
        if (e.txAt > ((cur && cur.at) || 0) && (!b || e.txAt > b.at || (e.txAt === b.at && p.id < b.by))) txs[id] = { tx: e.tx, at: e.txAt, by: p.id }; }
    }
  }
  const changed = [];
  for (const k of Object.keys(best).sort()) {
    const [list, id] = [k.slice(0, k.indexOf('|')), k.slice(k.indexOf('|') + 1)];
    const cur = book[list].find(x => x.id === id), n = Object.assign({}, cur); let top = 0;
    for (const f of Object.keys(best[k])) { const b = best[k][f];
      if (Array.isArray(b.val) && !b.val.length && list === 'people') delete n[f]; else n[f] = b.val;
      n[f + 'At'] = b.at; n[f + 'By'] = b.by; top = Math.max(top, b.at); }
    n.at = Math.max((cur.at || 0) + 1, top); n.by = 'staff:' + (best[k][Object.keys(best[k])[0]].by);
    const nn = LISTS[list](n); if (!nn) continue;
    book[list] = book[list].map(x => (x.id === id ? nn : x));
    book.at = Math.max(book.at || 0, nn.at); changed.push(id);
  }
  for (const id of Object.keys(shows).sort()) { const b = shows[id], n = normShow({ id, at: b.at, by: 'staff:' + b.by, bs: b.bs }); if (!n) continue;
    book.shows = book.shows.filter(x => x.id !== id).concat(n).sort((a, c) => (a.id < c.id ? -1 : 1)); book.at = Math.max(book.at || 0, n.at); changed.push(id); }
  for (const id of Object.keys(txs).sort()) { const b = txs[id], cur = book.adtx.find(x => x.id === id);
    const n = b.tx.trim() ? normAdtx({ id, at: b.at, by: 'staff:' + b.by, tx: b.tx }) : { id, at: b.at, by: 'staff:' + b.by, del: true, sun: id.slice(2) };
    if (!n || (n.del && (!cur || cur.del))) continue;   // 없는 글을 되돌리기는 할 일이 없다
    book.adtx = book.adtx.filter(x => x.id !== id).concat(n).sort((a, c) => (a.id < c.id ? -1 : 1)); book.at = Math.max(book.at || 0, n.at); changed.push(id); }
  for (const id of Object.keys(nobs).sort()) { const b = nobs[id], L = b.list, cur = book[L].find(x => x.id === id);
    const tomb = L === 'bnok' ? { p: id.slice(2) } : { ym: id.slice(2, 9), p: id.slice(10) };
    const n = LISTS[L]({ id, at: b.at, by: 'staff:' + b.by, d: b.d, ok: b.ok, t: b.t }) || Object.assign({ id, at: b.at, by: 'staff:' + b.by, del: true }, tomb);   // 모두 비우면 지우기 표지
    if (n.del && (!cur || cur.del)) continue;
    book[L] = book[L].filter(x => x.id !== id).concat(n).sort((a, c) => (a.id < c.id ? -1 : 1)); book.at = Math.max(book.at || 0, n.at); changed.push(id); }
  return { book, changed };
}
/* ---- 숙소 금액 · 취소 기한은 HB 전용 (1117-Z 1, HB 11/17) ----
   금액(cost) · 취소 기한(cancelBy · cancelAt) · 환불 불가(nofree) · 숙소 목록의 평소 금액.
   교역자 앱은 받은 책에서 이것을 걷어 내고 그린다(hidePriv — staffView 한 곳).
   예약 화면 사진(imgs)은 1207-R R5(HB 12/7 '모든 교역자에게 다 열람')부터 교역자 화면에도 남긴다 — 보기만, 고치기 · 올리기는 그대로 HB 만(STAY_HB).
   교역자 칸에서 온 값(금액 · 기한 · 사진)은 받지 않는다 —
   absorb 가 숙소를 받을 때 이 칸들은 HB 책의 같은 숙소(종류 + 이름) 것을 그대로 둔다(stayKeep). 이미 책에 든 값은 지우지 않는다.
   ⚠️ 보안 규칙상 교역자는 HB 책 전체를 읽을 수 있다 — 이것은 '화면 감춤' 이다. 자료까지 막으려면 책 밖(HB 만 읽는 칸)으로 옮겨야 한다. */
const STAY_PRIV = ['cost', 'cancelBy', 'cancelAt', 'nofree'];   // 교역자 화면에서 걷어 냄
const STAY_HB = STAY_PRIV.concat('imgs');   // 교역자가 쓰지 못하는 칸 — 사진은 보기만 (1207-R R5)
function stayPub(s) { const o = Object.assign({}, s); for (const f of STAY_HB) delete o[f]; o.cost = 0; return o; }   // 교역자 쓰기 조각 · 받아들이기
function stayShow(s) { const o = Object.assign({}, s); for (const f of STAY_PRIV) delete o[f]; o.cost = 0; return o; }   // 교역자 화면 (사진 남김)
// 부산 카드 사진 아이콘 — 그 부산 일정 숙소 사진 전부(겹치면 한 번). HB · 교역자 같음 (1119 H · 1207-R R5)
function visitPics(v) { const o = []; for (const s of (v && v.stay) || []) for (const id of s.imgs || []) if (!o.includes(id)) o.push(id); return o; }
// 교역자가 보낸 숙소 목록(next)에 HB 책(cur)의 금액 · 기한을 되입힌다 — 같은 종류 + 같은 이름(이름이 비면 같은 자리)의 숙소만. 맞는 것이 없으면 비운다.
function stayKeep(cur, next) {
  cur = cur || []; const used = new Set();
  return (next || []).map((s0, i) => { const s = stayPub(s0);
    let k = s.name ? cur.findIndex((c, j) => !used.has(j) && c.kind === s.kind && c.name === s.name) : (cur[i] && !cur[i].name && cur[i].kind === s.kind && !used.has(i) ? i : -1);
    if (k < 0) return s; used.add(k);
    for (const f of STAY_HB) if (cur[k][f] !== undefined) s[f] = Array.isArray(cur[k][f]) ? cur[k][f].slice() : cur[k][f];
    return s; });
}
// 교역자 화면용 책 — 숙소의 금액 · 기한, 목록의 평소 금액을 걷어 낸다(사진은 남김 — 1207-R R5). 넣은 책은 고치지 않는다.
function hidePriv(book) {
  const b = Object.assign({}, book);
  b.visits = (book.visits || []).map(v => (v.del || !Array.isArray(v.stay) ? v : Object.assign({}, v, { stay: v.stay.map(stayShow) })));
  b.opts = (book.opts || []).map(o => (o.type === 'stay' && o.cost ? Object.assign({}, o, { cost: 0 }) : o));
  return b;
}
// 교역자 앱이 자기 칸에 쓸 조각 — set(…, { merge: true }) 로 그 방문 · 그 칸만 바뀐다
function staffPatch(email, kind, key, val, now) {
  if (kind === 'stay') return { email, at: now, visits: { [key]: { stay: (val || []).map(stayPub), stayAt: now } } };   // 금액 · 기한은 싣지 않는다(HB 전용, 1117-Z 1)
  if (kind === 'travel') return { email, at: now, visits: { [key]: { [kind]: val, [kind + 'At']: now } } };
  // 모임 — 칸을 모두 적는다: Firestore 합치기(merge)는 객체 안으로 들어가 합치므로, 빠진 칸이 있으면 옛 값(메모 등)이 남는다
  if (kind === 'meet') { const m = normMeet(val); return { email, at: now, visits: { [key]: { meet: m ? { k: m.k, g: m.g || '', who: m.who || '', n: m.n || 0, memo: m.memo || '' } : null, meetAt: now } } }; }
  if (kind === 'bs') return ADS_BS[val] ? { email, at: now, visits: { [key]: { bs: val, bsAt: now } } } : null;   // 부산 상영 — 그 방문 줄 안(규칙이 허락하는 visits 칸)
  if (kind === 'tx') { const t = adtxClean(val); return { email, at: now, visits: { [key]: { tx: t.trim() ? t : '', txAt: now } } }; }   // 전달용 텍스트 — '' = 원래 글로 (1117-Z 4)
  if (kind === 'away' || kind === 'can') return { email, at: now, [kind]: val, [kind + 'At']: now };
  if (kind === 'nob') return YM_RE.test(key) ? { email, at: now, nob: { [key]: { d: nobDays(val && val.d, key), ok: num(val && val.ok), at: now } } } : null;   // 부산 불가한 날 (1130 ⑨-2) — 그 달 한 칸
  if (kind === 'pno') return YM_RE.test(key) ? { email, at: now, nob: { [key]: { p: nobDays(val && val.d, key), pk: num(val && val.ok), pat: now } } } : null;   // 분당 불가한 날 (R7) — 같은 달 칸 안 p · pk · pat(합치기가 부산 칸을 남긴다)
  if (kind === 'nobt') return isYmd(val) ? { email, at: now, nob: { thru: { t: val, at: now } } } : null;   // 부산 체크 완료 = 그 날까지 봤음 (R7)
  if (kind === 'ui') return { email, at: now, ui: normUi(Object.assign({}, val, { at: now }), true) };   // 내 화면 취향 — 책에는 안 들어간다 (R8b)
  return null;
}
// 그 조각을 이 기기 사본에 합친다 (Firestore 의 merge 와 같은 모양: 객체는 안으로, 배열 · 값은 통째로)
function staffMerge(doc, patch) {
  const out = JSON.parse(JSON.stringify(doc || {}));
  (function into(t, p) { for (const k of Object.keys(p)) { const v = p[k];
    if (v && typeof v === 'object' && !Array.isArray(v)) { if (!t[k] || typeof t[k] !== 'object' || Array.isArray(t[k])) t[k] = {}; into(t[k], v); } else t[k] = v; } })(out, patch || {});
  return out;
}
// 교역자 앱이 방문을 고쳤을 때 자기 칸에 쓸 것 — 숙소 · 교통 · 모임 중 바뀐 것만 (다른 칸은 교역자가 못 고친다 — 바뀌었어도 버린다)
function staffEdits(oldV, newV) {
  const a = normVisit(oldV), b = normVisit(newV); if (!a || !b || a.del || b.del || a.id !== b.id) return [];
  return Object.keys(STAFF_VISIT).filter(f => JSON.stringify(a[f]) !== JSON.stringify(b[f])).map(f => ({ kind: f, val: b[f] }));
}
// 로그인한 이메일의 사람 (교역자 앱 · 내 일정)
function personByEmail(book, email) { email = String(email || '').toLowerCase(); return email ? live(book.people).find(p => p.email === email) || null : null; }
/* ---- 한 줄 바꾸기 (화면이 부른다) ---- */
// 교역자도 적는 칸 — 바뀌면 그 칸의 고친 때를 지금으로, '누가(교역자)' 표시는 지운다 (R6, absorb 와 겨룸)
const STAMPED = { visits: ['stay', 'travel', 'meet'], people: ['away', 'can'] };
function put(book, list, item, by, now) {
  const fn = LISTS[list]; const it = Object.assign({}, item, { at: now, by });
  if (STAMPED[list]) { const n0 = fn(it), cur = book[list].find(x => x.id === it.id);
    if (n0 && !n0.del) for (const f of STAMPED[list]) if (JSON.stringify(n0[f] || []) !== JSON.stringify((cur && !cur.del && cur[f]) || [])) { it[f + 'At'] = now; delete it[f + 'By']; } }
  const n = fn(it);
  if (!n) return false;
  book[list] = book[list].filter(x => x.id !== n.id).concat(n).sort((a, c) => (a.id < c.id ? -1 : 1));
  book.at = Math.max(book.at || 0, now);
  return true;
}
function drop(book, list, id, by, now) {
  const cur = book[list].find(x => x.id === id); if (!cur || cur.del) return false;
  const t = { id, at: now, by, del: true };   // 다듬은 줄과 같은 칸 순서 — 기기마다 글자까지 같게
  if (list === 'slots') { const [date, svc, role] = id.split('|'); Object.assign(t, { date, svc, role }); }
  if (list === 'visits') t.date = id.slice(2);
  if (list === 'marks' || list === 'shows' || list === 'adtx') t.sun = id.slice(2);
  if (list === 'specs') { t.date = id.split('|')[1]; t.k = +id.split('|')[2]; }
  if (list === 'buls') t.ym = id.slice(2);
  if (list === 'opts') t.type = id.split('|')[1];
  if (list === 'sats') t.date = id.split('|')[1];
  if (list === 'bnos' || list === 'pnos') { t.ym = id.slice(2, 9); t.p = id.slice(10); }
  if (list === 'bnok') t.p = id.slice(2);
  book[list] = book[list].map(x => (x.id === id ? t : x)); book.at = Math.max(book.at || 0, now);
  return true;
}
const live = (list) => (list || []).filter(x => !x.del);
function newPersonId(now, rnd) { return 'p' + now.toString(36) + Math.floor(rnd * 1e6).toString(36); }
// 자리에 사람을 넣거나 뺀다 — 비면 지우기 표지로 (빈 줄을 남기지 않는다)
function setSlot(book, id, who, txt, by, now) {
  who = ids(who); txt = str(txt, 30);
  const cur = book.slots.find(x => x.id === id && !x.del);
  if (!who.length && !txt) return cur ? drop(book, 'slots', id, by, now) : false;
  if (cur && !(slotImp(cur) && now >= SLOT_IMP_AT) && JSON.stringify(cur.who) === JSON.stringify(who) && cur.txt === txt) return false;   // 옛 시트 줄은 같은 사람을 다시 골라도 앱 값으로 굳힌다 — 예배팀 값보다 앞서게 (1202-U ②)
  return put(book, 'slots', Object.assign({}, cur || {}, { id, who, txt }), by, now);
}

/* ---- 시트 기록 가져오기 (R3) ----
   가져오기 파일(JSON, kind 'rota-import')은 HB 의 두 구글 시트에서 뽑은 것이다 — ⚠️ 실제 이름이 들어 있어 저장소에 두지 않는다.
   이름 → 사람: 같은 이름이 있으면 그 사람, 없으면 새로(맡는 일 없음 — 옛 교역자 · 다른 분이라 고르기 판에는 아래에 선다).
   새 사람 id 는 이름에서 정해지게(pn+해시) — 두 기기에서 따로 가져와도 한 사람이 된다.
   모든 줄은 at = 1 로 넣는다 → 이미 앱에서 적은 칸(at 이 더 큼)은 그대로 이기고, 지운 칸도 되살아나지 않는다.
   맞추기와 같은 길(mergeBook)이라 **가져오기는 아무것도 지우지 않는다.** 두 번 가져와도 같다. */
function personIdFor(name) { let h = 2166136261; for (const c of name) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return 'pn' + h.toString(36); }
function importBook(book, imp, by) {
  if (!imp || imp.kind !== 'rota-import' || ![1, 2, 3].includes(imp.v)) return null;
  const IMPORT_AT = imp.v;   // 2판은 1판(at 1)을 덮고, 앱에서 고친 것(at = 고친 때)에는 진다
  book = normBook(book);
  const add = { people: [], slots: [], visits: [], marks: [], opts: [] }, byName = {}, created = [];
  for (const p of live(book.people)) byName[p.name] = p.id;
  const idOf = (n) => { n = str(n, 30); if (!n) return null;
    if (!byName[n]) { const id = personIdFor(n); byName[n] = id;
      if (!book.people.some(p => p.id === id)) { add.people.push({ id, name: n, roles: [], at: IMPORT_AT, by }); created.push(n); } }
    return byName[n]; };
  const names = (a) => (Array.isArray(a) ? a : []).map(idOf).filter(Boolean);
  for (const v of imp.visits || []) if (isYmd(v.date)) add.visits.push(Object.assign({}, v, { id: visitId(v.date), who: names(v.names), at: IMPORT_AT, by }));
  for (const x of imp.slots || []) add.slots.push({ id: x.id, who: names(x.names), txt: x.txt, at: IMPORT_AT, by });
  for (const m of imp.marks || []) if (isYmd(m.sun)) add.marks.push({ id: markId(m.sun), tags: m.tags, note: m.note, at: IMPORT_AT, by });
  // 숙소 목록(3판): 정리된 이름 · 종류 · 평소 금액. 목록을 이미 손댄 종류면(더 나중) 그쪽이 이긴다
  (imp.opts || []).forEach((o, i) => { if (o && o.type === 'stay' && o.name) add.opts.push({ id: optId('stay', str(o.name, 60), o.kind === 'home' ? 'home' : 'hotel'), name: o.name, kind: o.kind, cost: o.cost, ord: i, at: IMPORT_AT, by }); });
  // 사람 구분(성도 인도자 등) — 가져오기 때 생긴 사람(at 이 이번 판보다 작음)만 고친다. 앱에서 손댄 사람은 그대로.
  for (const p of imp.people || []) { const id = idOf(p.name); const cur = book.people.find(x => x.id === id) || add.people.find(x => x.id === id);
    if (cur && !cur.del && cur.at < IMPORT_AT) add.people.push(Object.assign({}, cur, { kind: p.kind, at: IMPORT_AT, by })); else if (cur && cur.at === IMPORT_AT && add.people.includes(cur)) cur.kind = p.kind; }
  const nb = normBook(add), counts = {};
  // 셈: 새로 · 고침(앞 판으로 들어온 줄을 이번 판이 바꿈) · 그대로(앱에서 고친 줄, 또는 같은 내용)
  for (const k of ['visits', 'slots', 'marks']) {
    const have = new Map(book[k].map(x => [x.id, x])); let n = 0, u = 0;
    for (const x of nb[k]) { const h = have.get(x.id); if (!h) n++; else if (h.at < IMPORT_AT && !h.del && JSON.stringify(Object.assign({}, h, { at: 0, by: '' })) !== JSON.stringify(Object.assign({}, x, { at: 0, by: '' }))) u++; }
    counts[k] = n; counts[k + 'Upd'] = u; counts[k + 'Kept'] = nb[k].length - n - u;
  }
  return { book: mergeBook(book, nb), created, counts, v: imp.v };
}

/* ---- 읽기 ---- */
function peopleMap(book) { const m = {}; for (const p of book.people) m[p.id] = p; return m; }
function whoText(book, ids, txt, pm) {
  pm = pm || peopleMap(book);
  const names = (ids || []).map(id => (pm[id] && !pm[id].del ? pm[id].name : '(지운 사람)'));
  if (txt) names.push(txt);
  return names.join(' · ');
}
// 그 주(월~주일)의 부산 방문들 — 날짜순
function weekVisits(book, sun) { const sat = addDays(sun, 6); return live(book.visits).filter(v => v.date >= sun && v.date <= sat).sort((a, b) => (a.date < b.date ? -1 : 1)); }
// 그 주에 머무는 날이 하루라도 걸친 방문 — '금토일' 방문은 금 · 토가 앞 주, 주일이 다음 주라 두 주에 다 보인다 ('이번 주' 화면용)
function weekStays(book, sun) { const sat = addDays(sun, 6); return live(book.visits).filter(v => stayDates(v).some(d => d >= sun && d <= sat)).sort((a, b) => (a.date < b.date ? -1 : 1)); }
// 한 주(그 주일 기준)의 모든 것
// ⚠️ 책 전체를 한 번만 훑는다(1123-B B3d): 예전엔 칸마다(스무 번) 책의 모든 자리를 훑으며 줄마다 날짜 · 열쇠를 다시 셈 —
//   지난 기록이 쌓일수록(3년치 ≈ 300KB) 주간 화면 한 번 그리기가 0.2초(아이패드 느린 쪽 1초)를 먹어 '맞추는 중…' 이 오래 남았다. 고르는 결과는 예전과 같다(같은 id 중 지우지 않은 첫 줄).
function weekPlan(book, sun) {
  const want = new Map(), got = new Map(), slots = {};
  for (const [svc, role] of GRID) want.set(slotId(svcDate(sun, svc), svc, role), svc + '|' + role);
  for (const x of book.slots) { if (x.del) continue; const k = want.get(x.id); if (k && !got.has(k)) got.set(k, x); }
  for (const k of want.values()) if (got.has(k)) slots[k] = got.get(k);   // 칸 차례는 예전처럼 GRID 차례
  const visits = weekVisits(book, sun);
  const mid = markId(sun), mark = book.marks.find(x => x.id === mid && !x.del) || null;
  return { sun, wed: svcDate(sun, 'wed'), fri: svcDate(sun, 'fri'), busanFri: busanFri(addDays(sun, 7)), slots, visits, stays: weekStays(book, sun), mark };
}
// 같은 역할을 여러 예배가 같은 사람으로 맡으면 한 줄로 묶는다: '담임목사님 (1부 · 2부 · 3부 · LL)'
function groupRole(book, plan, role, svcs, pm) {
  const out = [];
  for (const svc of svcs) {
    const s = plan.slots[svc + '|' + role]; if (!s) continue;
    const t = whoText(book, s.who, s.txt, pm); if (!t) continue;
    const g = out.find(x => x.text === t); if (g) g.svcs.push(svc); else out.push({ text: t, svcs: [svc] });
  }
  return out;
}
// 부산 방문 한 줄 요약 (취소한 숙소는 빼고)
function stayText(v) {
  const st = v ? v.stay.filter(s => s.status !== 'cancel') : [];
  return st.map(s => (s.for ? s.for + ' ' : '') + (s.name || (s.kind === 'home' ? '성도님 댁' : '호텔'))).join(' · ');
}
function stayState(v) {
  const st = v ? v.stay.filter(s => s.status !== 'cancel') : [];
  if (!st.length) return 'none';
  if (st.some(s => s.status !== 'done')) return 'open';   // 미정 · 예약 전 · 대화 전 · 대화 중
  return 'done';
}

/* ---- 머무는 날 ----
   days 글자('금토일월')를 실제 날짜로: 글자마다 방문 날짜에서 '앞으로 하루 · 뒤로 엿새' 안의 그 요일.
   (주일 방문의 월 = 다음 날, 목 = 사흘 전 · 수요일 방문의 목 = 다음 날) 요일을 하나씩 골라도(이어지지 않아도) 맞다.
   비어 있으면 주일 방문은 '토일', 다른 날 방문은 그 날 하루. */
function defaultDays(date) { return dowOf(date) === 0 ? '토일' : DOW[dowOf(date)]; }
function dayOff(date, ch) { const k = (DOW.indexOf(ch) - dowOf(date) + 7) % 7; return k > 1 ? k - 7 : k; }
function sortDays(date, chars) { return [...new Set([...chars].filter(c => DOW.includes(c)))].sort((a, b) => dayOff(date, a) - dayOff(date, b)).join(''); }
function stayDates(v) { return [...sortDays(v.date, v.days || defaultDays(v.date))].map(c => addDays(v.date, dayOff(v.date, c))); }
// 고르기 판에 늘어놓을 요일 — 방문 날짜 기준 앞 닷새 ~ 다음 날
function dayChoices(date) { const out = []; for (let k = -5; k <= 1; k++) out.push(DOW[dowOf(addDays(date, k))]); return out; }
// 그 주(주일~토) 이름: '11/15~21', 달이 넘어가면 '11/29~12/5'
// 머무는 기간 글 (R10) — 날짜는 대표 날(주일)로 적지만 보여 줄 때는 머무는 날에서 셈한 기간: '11/13(금)~15(주일)'. 달이 바뀌면 '11/28(토)~12/1(월)', 하루면 그 날만.
function stayPeriod(v) {
  const ds = stayDates(v).slice().sort(), a = ds[0] || v.date, b = ds[ds.length - 1] || v.date, w = (d) => '(' + DOWS[dowOf(d)] + ')';
  return a === b ? mdOf(a) + w(a) : mdOf(a) + w(a) + '~' + (a.slice(0, 7) === b.slice(0, 7) ? +b.slice(8, 10) : mdOf(b)) + w(b);
}
// 그 방문의 부산 예배 인도 — 알약 글 (R11 → R12 A). 인도 예배의 날: 금요 = 방문 주일 이틀 전, 주일 · LL = 방문 주일.
//   교역자 인도는 그 날 머물 때만 보인다(요일을 줄였는데 남은 옛 자료). 성도 · 중계는 교역자가 없는 날일 수 있어 방문의 요일 범위(앞 닷새 ~ 뒤 하루) 안이면 보인다.
//   금요는 금1~3 주에만(부산 금요예배가 있는 주). k(알약 색): fri 보라 · sun 주황 · ll 황토(교역자) / lay 무채색(성도) / relay 옅은 테두리(중계)
function leadDate(v, svc) { const sun = visitSun(v.date); return svc === 'fri' ? addDays(sun, -2) : sun; }
function leadOpen(v, svc) { const d = leadDate(v, svc); return (svc !== 'fri' || !!busanFri(visitSun(v.date))) && d >= addDays(v.date, -5) && d <= addDays(v.date, 1); }
function visitLeads(book, v) {
  const ds = stayDates(v), sun = visitSun(v.date), out = [];
  for (const svc of LEAD_SVC) {
    const l = leadOf(v, svc), d = leadDate(v, svc); if (!l || !leadOpen(v, svc)) continue;
    if (l.m === 'staff' && !ds.includes(d)) continue;
    const nm = svc === 'fri' ? (friName(sun) || '금요') : svc === 'sun' ? '주일예배' : 'LL';
    const p = l.m === 'lay' && l.p ? live(book.people).find(x => x.id === l.p) : null;
    out.push({ k: l.m === 'staff' ? svc : l.m, svc, m: l.m, p: l.p || '', date: d,
      text: l.m === 'staff' ? nm + ' 인도' : l.m === 'lay' ? nm + ' · ' + (p ? p.name : '성도 인도자') : nm + ' 중계' });
  }
  // 더한 예배(1116-2 D) — 머무는 날과 상관없이 늘 보인다(교역자 인도 날은 저장할 때 머무는 날에 더한다). 인도 미정 = k 'none'
  (v.evs || []).forEach((e, i) => {
    const p = e.m === 'lay' && e.p ? live(book.people).find(x => x.id === e.p) : null, pre = DOWS[dowOf(e.d)] + (e.t ? ' ' + e.t : '') + ' ';
    const bare = e.m === 'staff' ? e.n + ' 인도' : e.m === 'lay' ? e.n + ' · ' + (p ? p.name : '성도 인도자') : e.m === 'relay' ? e.n + ' 중계' : e.n;
    out.push({ k: e.m === 'staff' ? 'ev' : e.m || 'none', svc: 'ev' + i, ev: true, m: e.m || '', p: e.p || '', date: e.d, t: e.t || '', n: e.n, bare, text: pre + bare });
  });
  return out;
}
// 머무는 날이 끊김 없이 이어지는가 — 이어지면 기간만 보여 주고, 끊기면(수 · 토 · 주일) '머무는 날' 글자도 함께 보여 준다
function stayWhole(v) { const ds = stayDates(v).slice().sort(); return ds.every((d, i) => !i || d === addDays(ds[i - 1], 1)); }
function weekLabel(sun) { const sat = addDays(sun, 6); return mdOf(sun) + '~' + (sat.slice(5, 7) === sun.slice(5, 7) ? +sat.slice(8, 10) : mdOf(sat)); }
// 그 날 그 사람이 부재인가 — 있으면 그 기간
// 가능 일정(R6 — 교역자가 직접 적음): 그 날 '맡을 수 있다' 고 한 분. 고르기 판에 '가능 일정' 으로 보인다
function canOn(book, pid, date) { const p = book.people.find(x => x.id === pid); return (p && !p.del && (p.can || []).find(a => date >= a.from && date <= a.to)) || null; }
function awayOn(book, pid, date) { const p = book.people.find(x => x.id === pid); return (p && !p.del && (p.away || []).find(a => date >= a.from && date <= a.to)) || null; }
// 그 주에 그 사람이 분당에 있어야 하나(고정 조건) — 있으면 걸린 표시
function pinOn(book, pid, sun) { const p = book.people.find(x => x.id === pid), m = book.marks.find(x => x.id === markId(sun) && !x.del);
  return (p && !p.del && m && (p.pin || []).find(t => m.tags.includes(t))) || null; }
// 그 날 그 사람이 부산에 있나 — 있으면 그 방문
function busyOn(book, pid, date) { return live(book.visits).find(v => v.who.includes(pid) && stayDates(v).includes(date)) || null; }

/* ---- 겹침 검사 ----
   bad(빨강, 둘 다 할 수 없음): 부산에 머무는 날 분당 자리를 맡음 — 주일 · 금요 · 수요 모두 '머무는 날' 글자로 판단한다.
   warn(노랑, 확인 필요): 맡지 않는 일 · 지운 사람 · 두 주 연속 부산 · 2주 안인데 숙소 미정 · 극동방송 주인데 동행 없음.
   부재(R5) · 고정 조건은 아직 없다. */
function conflicts(book, from, to, today, ext) {
  const sh = leadShadow(book, ext, from, to);   // 예배팀 값에 밀린 옛 시트 인도 자리는 그 사람이 맡은 것이 아니다 (1202-U ②)
  const out = [], pm = peopleMap(book), vs = live(book.visits), ss = live(book.slots).filter(s => !sh.has(s.id));
  // 노랑(확인 거리)은 이번 주부터만 — 지난 기록(시트에서 가져온 옛 자리)에 노랑을 깔지 않는다. 빨강은 지난 것도 보인다.
  const mon = today ? sunOf(today) : '';   // 이번 주의 시작(주일)
  const inR = (d) => d >= from && d <= to, inW = (d) => inR(d) && (!mon || d >= mon);
  for (const v of vs) {
    const ds = stayDates(v);
    for (const pid of v.who) for (const d of ds) if (inR(d)) for (const s of ss) if (s.date === d && s.who.includes(pid)) out.push({ level: 'bad', kind: 'overlap', date: d, pid, slot: s.id, visit: v.id });
    // 성도 인도자가 그 날 부산 예배를 인도하는데 분당 자리도 맡음 (R12 A)
    for (const x of visitLeads(book, v)) if (x.m === 'lay' && x.p && inR(x.date)) for (const s of ss) if (s.date === x.date && s.who.includes(x.p)) out.push(Object.assign({ level: 'bad', kind: 'overlap', date: x.date, pid: x.p, slot: s.id, visit: v.id, lead: x.svc }, x.ev ? { lname: x.n } : {}));
  }
  // 부재(빨강) — 지난 기록에도
  for (const s of ss) if (inR(s.date)) for (const pid of s.who) { const a = awayOn(book, pid, s.date); if (a) out.push({ level: 'bad', kind: 'away', date: s.date, pid, slot: s.id, note: a.note || '' }); }
  for (const v of vs) for (const pid of v.who) { const d = stayDates(v).find(x => inR(x) && awayOn(book, pid, x)); if (d) out.push({ level: 'bad', kind: 'away', date: d, pid, visit: v.id, note: awayOn(book, pid, d).note || '' }); }
  // 부산 불가한 날(빨강, 1130 ⑨-2) — 본인이 적은 날이 머무는 날에 들면. 부재와 따로(분당 자리는 안 봄)
  for (const v of vs) for (const pid of v.who) { const ds = stayDates(v).filter(x => inR(x) && nobOn(book, pid, x)); if (ds.length) out.push({ level: 'bad', kind: 'bno', date: ds[0], pid, visit: v.id, days: ds }); }
  // 분당 불가한 날(빨강, 1207-R R7) — 본인이 적은 날에 분당 자리를 맡음. 부산 일정은 안 봄
  for (const s of ss) if (inR(s.date)) for (const pid of s.who) if (pnoOn(book, pid, s.date)) out.push({ level: 'bad', kind: 'pno', date: s.date, pid, slot: s.id });
  for (const s of ss) if (inW(s.date)) for (const pid of s.who) {
    const p = pm[pid];
    if (!p || p.del) out.push({ level: 'warn', kind: 'gone', date: s.date, pid, slot: s.id });
    else if (!canDo(p, s.svc, s.role, s.date)) out.push({ level: 'warn', kind: 'role', date: s.date, pid, slot: s.id });
  }
  for (const v of vs) if (inW(v.date)) {
    for (const pid of v.who) {
      const p = pm[pid];
      if (!p || p.del) out.push({ level: 'warn', kind: 'gone', date: v.date, pid, visit: v.id });
      else if (!p.roles.includes('busan')) out.push({ level: 'warn', kind: 'role', date: v.date, pid, visit: v.id });
      const pin = pinOn(book, pid, sunOf(v.date)); if (pin) out.push({ level: 'warn', kind: 'pin', date: v.date, pid, visit: v.id, tag: pin });
      // 두 주 연속은 주말 순번을 보는 것 — 주일에 머물지 않는 부산 일정(특별예배만)은 셈하지 않는다 (1116-2 D, HB 11/17)
      const prev = vSun(v) && vs.find(w => w !== v && vSun(w) && w.who.includes(pid) && sunOf(w.date) === addDays(sunOf(v.date), -7));
      if (prev) out.push({ level: 'warn', kind: 'twice', date: v.date, pid, visit: v.id, prev: prev.date });
    }
    if (today && v.date >= today && v.date <= addDays(today, 14) && stayState(v) !== 'done') out.push({ level: 'warn', kind: 'stay', date: v.date, visit: v.id });
    for (const x of sexStayMiss(book, v)) out.push({ level: 'bad', kind: 'sex', date: v.date, pid: x.pid, visit: v.id, sx: x.s, i: x.bad[0] });   // 남자 = 호텔 · 여자 = 성도님 댁 (1130 ② HB 3)
  }
  for (const m of live(book.marks)) if (inW(m.sun) && m.tags.includes('극동방송')) {
    const wv = vs.filter(v => sunOf(v.date) === m.sun);
    if (!wv.length || wv.every(v => !(v.mates || []).length)) out.push({ level: 'warn', kind: 'staff', date: m.sun, visit: wv.length ? wv[0].id : visitId(m.sun) });
  }
  return out.sort((a, b) => (a.level !== b.level ? (a.level === 'bad' ? -1 : 1) : a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}
function conflictText(book, c, pm) {
  pm = pm || peopleMap(book);
  const nm = c.pid ? (pm[c.pid] && !pm[c.pid].del ? pm[c.pid].name : '지운 사람') : '';
  const lab = c.slot ? (() => { const [date, svc, role] = c.slot.split('|'); return slotLabelB(book, date, svc, role); })() : '';
  switch (c.kind) {
    case 'overlap': return `${nm} — ${mdOf(c.date)}(${DOWS[dowOf(c.date)]}) ${c.lead ? '부산 ' + (c.lname || LEAD_NAME[c.lead]) + ' 인도인데' : '부산에 있는데'} 분당 ${lab}`;
    case 'role': return c.slot ? `${nm} — ${lab}에 들어가지 않는 분인데 ${mdOf(c.date)}` : `${nm} — '부산' 을 맡지 않는 분인데 ${mdOf(c.date)} 부산 일정`;
    case 'gone': return `${mdOf(c.date)} ${c.slot ? lab : '부산 일정'} — 지운 사람이 들어 있습니다`;
    case 'twice': return `${nm} — 두 주 연속 부산 (${mdOf(c.prev)} · ${mdOf(c.date)})`;
    case 'stay': return `${mdOf(c.date)} 부산 숙소가 아직 정해지지 않았습니다`;
    case 'bno': return `${nm} — ${c.days.map(mdOf).join(' · ')} 부산 불가로 적었는데 부산 일정`;
    case 'pno': return `${nm} — ${mdOf(c.date)}(${DOWS[dowOf(c.date)]}) 분당 불가로 적었는데 분당 ${lab}`;
    case 'away': return `${nm} — ${mdOf(c.date)} 부재${c.note ? '(' + c.note + ')' : ''}인데 ${c.slot ? '분당 ' + lab : '부산 일정'}`;
    case 'pin': return `${nm} — ${c.tag} 주에는 분당에 있어야 하는데 부산 일정 (${mdOf(c.date)})`;
    case 'staff': return `${mdOf(c.date)} 극동방송 주인데 동행 스텝이 비어 있습니다`;
    case 'sex': return `${nm} — ${mdOf(c.date)} 부산 숙소가 ${c.sx === 'f' ? '성도님 댁이 아닙니다(여자 교역자)' : '호텔이 아닙니다(남자 교역자)'}`;
    case 'leadoffer': return `${nm} — ${mdOf(c.date)} ${svcI(c.svc).short} 예배인도${c.ws ? '(예배팀 일정)' : ''}와 헌금인도를 함께 맡음`;
    case 'worship': return `${nm} — ${mdOf(c.date)}(${DOWS[dowOf(c.date)]}) 부산에 있는데 분당 ${c.service} 예배팀(${c.part})${c.tentative ? ' · 예배팀 로테이션 미정' : ''}`;
  }
  return '';
}
/* ---- 예배팀 일정 (R13) — 서버(gcal-functions 의 worship)가 2시간마다 받아 rota/{HB}/ext/worship 에 둔 것 ----
   ext = { at, from, to, services: [{ date, time, sid, service, special, status, leaders:[{ w, name, pid? }], members:[{ pid, part }] }], dup, err? }
   members 는 서버가 이미 우리 명단(wkeys) 분만 남겼다. 겹침: 그 날 부산에 머무는데 분당 예배팀에 듦 → 빨강(미정이면 노랑).
   wkeys = 서버가 이름을 맞출 때 쓰는 명단(사람 id → 이름 · 다른 이름) — HB 앱이 문서 맨 위에 적는다(책 밖). */
function wkeysOf(book) { const o = {}; for (const p of live(normBook(book).people).slice(0, 200)) { const n = [p.name].concat(p.alias || []).filter(Boolean); if (n.length) o[p.id] = n; } return o; }
// 계정에서 온 명단과 같은가 — 칸 차례는 보지 않는다 (1117-3). 파이어베이스는 칸을 이름순으로 돌려주는데 wkeysOf 는 사람 목록 차례라,
//   차례로 견주면 언제나 '다르다' → 저장 → 받음 → 또 저장이 끝없이 돌아 1초에 수십 번 다시 그렸다(터치가 먹히지 않고 화면이 깜박인 까닭, R13 부터)
function sameWkeys(a, b) { const x = a || {}, y = b && typeof b === 'object' ? b : {}, kx = Object.keys(x).sort(), ky = Object.keys(y).sort();
  return kx.length === ky.length && kx.every((k, i) => k === ky[i] && JSON.stringify(x[k]) === JSON.stringify(y[k])); }
function worshipOn(ext, pid, date) {
  const out = [];
  for (const s of (ext && Array.isArray(ext.services) ? ext.services : [])) if (s && s.date === date) {
    const parts = [];
    if ((s.leaders || []).some(x => x && x.pid === pid)) parts.push('리더');
    for (const m of s.members || []) if (m && m.pid === pid && m.part && m.part !== '리더' && !parts.includes(m.part)) parts.push(m.part);
    if (parts.length) out.push({ s, parts });
  }
  return out;
}
function worshipClash(book, ext, from, to) {
  const out = []; if (!ext || !Array.isArray(ext.services)) return out;
  for (const v of live(book.visits)) for (const pid of v.who) for (const d of stayDates(v)) if (d >= from && d <= to)
    for (const { s, parts } of worshipOn(ext, pid, d)) out.push({ level: s.status === 'tentative' ? 'warn' : 'bad', kind: 'worship', date: d, pid, visit: v.id, service: s.service || '예배', part: parts.join(' · '), tentative: s.status === 'tentative' });
  return out;
}
/* ---- 분당 주일 2부 · LL 인도를 예배팀 일정에서 (1129 C, HB 11/29) ----
   예배 이름으로 갈래를 본다 — 'LL' · '라이프라인' = ll, 그 밖에 '2부' = sun2 (모르는 이름은 짐작하지 않음).
   인도자(leaders)는 서버가 이름을 맞춘 분(pid, 지운 사람 ✗)만 넣고, 못 맞춘 이름은 miss 로 — 짐작해 넣지 않는다.
   HB 가 그 자리에 적은 값이 있으면 그것이 이긴다(own). 가져온 것은 책에 저장하지 않는다(화면 표시만). */
function wsLeadSvc(name) { const n = String(name || '').replace(/\s+/g, '');
  if (/LL|라이프라인|lifeline/i.test(n)) return 'll';
  if (/2부/.test(n)) return 'sun2';
  return ''; }
function wsLead(book, ext, date, svc) {
  const out = { pids: [], miss: [], tentative: false, n: 0 };
  if ((svc !== 'sun2' && svc !== 'll') || !ext || !Array.isArray(ext.services)) return out;
  const pm = {}; for (const p of book.people || []) pm[p.id] = p;
  for (const s of ext.services) if (s && s.date === date && wsLeadSvc(s.service) === svc) {
    out.n++; if (s.status === 'tentative') out.tentative = true;
    for (const x of Array.isArray(s.leaders) ? s.leaders : []) if (x) {
      if (x.pid && pm[x.pid] && !pm[x.pid].del) { if (!out.pids.includes(x.pid)) out.pids.push(x.pid); }
      else { const nm = String(x.name || '').trim().slice(0, 30); if (nm && !out.miss.includes(nm)) out.miss.push(nm); }
    }
  }
  return out;
}
/* ---- 인도 값의 우선순위 (1202-U ②, HB 12/2) — 앱에서 직접 적은 값 > 예배팀 일정 > 구글 시트에서 가져온 옛 값 ----
   시트 기록 가져오기(R3 importBook)로 들어온 자리는 at 이 가져오기 판 번호(1 ~ 3)라 앱에서 적은 자리(at = 고친 때, ms)와 가려진다.
   예배팀에 그 예배 인도자가 있으면(이름이 안 맞아 비운 것 = miss 도) 옛 시트 값은 물러난다 — 예배팀 배치가 최종(HB 11/29).
   책은 그대로 둔다(옛 값을 지우거나 예배팀 값을 저장하지 않음) — 화면 · 챙길 것 · 겹침이 모두 이 한 곳을 따른다. */
const SLOT_IMP_AT = 1e9;   // 이보다 작은 at = 시트에서 가져온 줄(가져오기 판 번호). 앱에서 고친 때는 1.7e12 쯤
function slotImp(s) { return !!s && (s.at || 0) < SLOT_IMP_AT; }
// src: own(앱에서 적음) · ws(예배팀, 맞춘 분 있음) · miss(예배팀 인도자 이름이 안 맞아 비움) · imp(옛 시트 값) · none
function leadEff(book, ext, date, svc) {
  const s = (book.slots || []).find(x => x.id === slotId(date, svc, 'lead') && !x.del), has = !!(s && ((s.who || []).length || s.txt));
  if (has && !slotImp(s)) return { src: 'own', pids: s.who || [], txt: s.txt || '', miss: [], tentative: false };
  const w = wsLead(book, ext, date, svc);
  if (w.pids.length) return { src: 'ws', pids: w.pids, txt: '', miss: w.miss, tentative: w.tentative };
  if (w.miss.length) return { src: 'miss', pids: [], txt: '', miss: w.miss, tentative: w.tentative };
  if (has) return { src: 'imp', pids: s.who || [], txt: s.txt || '', miss: [], tentative: false };
  return { src: 'none', pids: [], txt: '', miss: [], tentative: false };
}
// 예배팀 값에 밀린 옛 시트 인도 자리 id — 겹침(conflicts)이 이 자리의 사람은 그 날 맡은 것으로 보지 않는다
function leadShadow(book, ext, from, to) {
  const out = new Set(); if (!ext || !Array.isArray(ext.services)) return out;
  for (const s of live(book.slots)) if (s.role === 'lead' && (s.svc === 'sun2' || s.svc === 'll') && s.date >= from && s.date <= to && slotImp(s)) {
    const e = leadEff(book, ext, s.date, s.svc); if (e.src === 'ws' || e.src === 'miss') out.add(s.id); }
  return out;
}
// 칸 하나에 무엇을 보일까 — own(책의 값: 앱에서 적음 · 또는 예배팀에 없는 옛 시트 값) · ws(예배팀에서, 읽기 전용) · miss(이름이 안 맞아 비움) · none
function wsLeadCell(book, ext, date, svc) {
  const e = leadEff(book, ext, date, svc);
  if (e.src === 'own' || e.src === 'imp') return { mode: 'own' };
  if (e.src === 'ws' || e.src === 'miss') return { mode: e.src, pids: e.pids, miss: e.miss, tentative: e.tentative };
  return { mode: 'none' };
}
/* ---- 같은 예배에서 예배인도 + 헌금인도 한 사람 ✗ (1129 D, HB 11/29) ----
   2부 · LL 만(인도 자리가 있는 예배). 인도자 = HB 가 적은 값, 비었으면 예배팀 일정에서 맞춘 분(wsLead — 미정이어도 빨강, HB).
   헌금은 책 자리만. 한 겹침에 두 자리(slot = 헌금 · slot2 = 인도) — 칸 둘 다 빨강, 알림은 한 줄. */
function leadsFor(book, ext, date, svc) { const e = leadEff(book, ext, date, svc);   // 우선순위는 leadEff 한 곳 (1202-U ②)
  return { pids: e.pids, ws: e.src === 'ws' || e.src === 'miss' }; }
function leadOfferClash(book, ext, from, to) {
  const out = [];
  for (const sun of Array.from(new Set(live(book.slots).filter(x => x.date >= from && x.date <= to).map(x => sunOf(x.date))).values()).concat(
    ext && Array.isArray(ext.services) ? ext.services.filter(x => x && x.date >= from && x.date <= to).map(x => x.date) : []))
    for (const svc of ['sun2', 'll']) { const d = svcDate(sun, svc); if (d < from || d > to) continue;
      const o = (book.slots || []).find(x => x.id === slotId(d, svc, 'offer') && !x.del); if (!o) continue;
      const L = leadsFor(book, ext, d, svc);
      for (const pid of L.pids) if ((o.who || []).includes(pid) && !out.some(c => c.slot === o.id && c.pid === pid))
        out.push({ level: 'bad', kind: 'leadoffer', date: d, pid, slot: o.id, slot2: slotId(d, svc, 'lead'), svc, ws: L.ws });
    }
  return out;
}
// 칸마다 가장 센 표시 — { 자리 id 또는 방문 id: 'bad' | 'warn' }
function levelMap(list) {
  const m = {};
  for (const c of list) if (c.kind !== 'sex') for (const k of [c.slot, c.slot2, c.visit]) if (k && m[k] !== 'bad') m[k] = c.level;   // 성별 · 숙소(1130 ②)는 줄을 칠하거나 '겹침' 을 달지 않는다 — 그 숙소 글만 빨강 + 급함(HB 11/30)
  return m;
}
// 고르기 판: 그 사람을 이 자리(들)에 넣으면 무엇이 걸리나 (부산에 있음 / 맡지 않는 일 · 예배)
function pickNote(book, pid, date, role, svcs, ext) {
  const a = awayOn(book, pid, date); if (a) return { level: 'bad', text: '부재' + (a.note ? ' · ' + a.note : '') };
  if (pnoOn(book, pid, date)) return { level: 'bad', text: '분당 불가 ' + mdOf(date) };   // 1207-R R7 — 막지 않고 보이기만
  const v = busyOn(book, pid, date); if (v) return { level: 'bad', text: mdOf(v.date) + ' 부산' };
  for (const sv of (svcs || []).filter(x => x === 'sun2' || x === 'll')) {   // 같은 예배 예배인도 ↔ 헌금인도 (1129 D)
    if (role === 'lead') { const o = (book.slots || []).find(x => x.id === slotId(date, sv, 'offer') && !x.del); if (o && (o.who || []).includes(pid)) return { level: 'bad', text: svcI(sv).short + ' 헌금인도' }; }
    if (role === 'offer') { const L = leadsFor(book, ext, date, sv); if (L.pids.includes(pid)) return { level: 'bad', text: svcI(sv).short + ' 예배인도' + (L.ws ? '(예배팀)' : '') }; }
  }
  const p = book.people.find(x => x.id === pid), r0 = role === 'notice' ? 'offer' : role;   // WN 광고는 헌금 맡는 분
  if (p && !p.roles.includes(r0)) return { level: 'warn', text: "'" + PROLES[r0] + "' 안 맡음" };
  const off = (svcs || []).filter(s => p && !canDo(p, s, role, date));
  if (off.length) return { level: 'warn', text: off.map(s => svcI(s).short).join(' · ') + ' 안 들어감' };
  const c = canOn(book, pid, date); if (c) return { level: 'ok', text: '가능 일정' + (c.note ? ' · ' + c.note : '') };
  return null;
}
/* ---- R5: 챙길 것 · 지난 방문 복사 · 사람 한눈에 ---- */
// 챙길 것 — 오늘부터 3주 안 방문의 숙소 미정, 사흘 안에 다가온 취소 기한(예약 완료인 숙소). 날짜순.
//   ⚠️ 화면은 1117-Z 2 부터 알림 판(alertsOf — 두 달 · 7일 기준 하나)을 쓴다. 이것은 옛 시험(⑲ · ㊵)을 위해서만 남김 — 화면에 다시 쓰지 말 것.
function chores(book, today) {
  const out = [];
  for (const v of live(book.visits)) {
    if (v.date >= today && v.date <= addDays(today, 21) && stayState(v) !== 'done') out.push({ kind: 'stay', date: v.date, visit: v.id });
    for (const st of v.stay) if (st.status === 'done' && stayHotel(st) && st.cancelBy && st.cancelBy >= today && st.cancelBy <= addDays(today, 3)) out.push({ kind: 'cancel', date: st.cancelBy, at: st.cancelAt || '', visit: v.id, name: st.name || '숙소' });
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}
/* ---- 알림 판 (1117-Z 2, HB 11/17) — 네 탭 맨 위(넓으면 오른쪽 기둥) 한 판. 판단은 여기 한 곳 ----
   오늘부터 두 달(같은 날짜, 그 날 포함) 안의 '정해지지 않은 것' 을 네 갈래로:
     urgent 급함(빨강) = 취소 기한 7일 안(오늘 포함 · 예약 완료 호텔만 — 성도님 댁 · 취소한 숙소 빼고) + 겹침(빨강) + 3주 안 숙소 미정(1207-R R4 · staySoon)
     busan 부산 = 교역자 · 숙소(3주 뒤) · 교통 · 예배 인도 미정 · 부산 일정 없는 주일 · 부산 상영 미정(o.bs — 이 기기에서 읽은 광고로 bsWarnSun 이 고른 주일만, 짐작 안 함)
     bd 분당 = 빈 자리(주일 설교 · 헌금 · 2부 / LL 인도 · 수요 · 금요 설교 · 헌금 · WN 광고 · 특별예배 자리 — 그 날 쉬는 예배는 빼고)
     chk 확인(노랑) = 겹침 검사의 노랑(숙소 미정은 부산 갈래 한 곳에만)
   줄 = { cat, kind, date, t, main, sub, go(가는 곳 이름), to, dd(며칠 남음) } — to: { visit, col, i } | { pick, all } | { newvisit } | { ads, vid }
   ⚠️ 교역자 화면에는 판이 없다(화면이 !isStaff() 로 거름) — 취소 기한 · 금액은 HB 전용(1117-Z 1). */
/* ---- 알림 판 기간 (1117-Z 2b, HB 11/18) — 부산 · 분당 따로, 계정마다(ui.al — HB 는 rota/{uid}.ui, 교역자는 자기 칸 ui. 책에 넣지 않는다) ----
   한 갈래 = { m: 'weeks', w: 1~26 }(이번 주 포함 w 주 — 그 주 토요일까지) | { m: 'month', cut: 2~28 }(cut 일 전이면 이번 달 말일, cut 일부터 다음 달 말일) | { m: 'date', d }(그 날까지, 지나면 처음 값).
   처음 값(HB 11/18): 부산 8주 · 분당 '20일까지 이번 달 / 21일부터 다음 달'. 프리셋(pre) = 사용자가 만든 것(날짜 고정은 안 됨) 6개까지. 겹침 · 확인은 둘 중 긴 쪽. */
const AL_DEF = { busan: { m: 'weeks', w: 8 }, bd: { m: 'month', cut: 21 } };
const AL_PRESETS = [{ m: 'weeks', w: 8 }, { m: 'month', cut: 21 }, { m: 'weeks', w: 13 }];
function normAlC(o) {
  if (!o || typeof o !== 'object') return null;
  if (o.m === 'weeks') { const w = Math.round(+o.w); return w >= 1 && w <= 26 ? { m: 'weeks', w } : null; }
  if (o.m === 'month') { const c = Math.round(+o.cut); return c >= 2 && c <= 28 ? { m: 'month', cut: c } : null; }
  if (o.m === 'date') return isYmd(o.d) ? { m: 'date', d: o.d } : null;
  return null;
}
function normAl(o) {
  if (!o || typeof o !== 'object') return null; const out = {};
  for (const k of ['busan', 'bd']) { const c = normAlC(o[k]); if (c) out[k] = c; }
  const seen = new Set(), pre = (Array.isArray(o.pre) ? o.pre : []).map(normAlC).filter(c => c && c.m !== 'date' && !AL_PRESETS.some(b => JSON.stringify(b) === JSON.stringify(c)) && !seen.has(JSON.stringify(c)) && seen.add(JSON.stringify(c))).slice(0, 6);
  if (pre.length) out.pre = pre;
  return Object.keys(out).length ? out : null;
}
// 그 갈래의 쓰는 값 — 없거나 고른 날짜가 지났으면 처음 값
function alCfg(al, k, today) { const c = normAlC(al && al[k]); return !c || (c.m === 'date' && c.d < today) ? AL_DEF[k] : c; }
function monthEndOf(today, cut) { const y = +today.slice(0, 4), m = +today.slice(5, 7) - 1 + (+today.slice(8, 10) >= cut ? 1 : 0); return ymdUTC(new Date(Date.UTC(y, m + 1, 0))); }
function alEnd(c, today) { return c.m === 'weeks' ? addDays(sunOf(today), 7 * c.w - 1) : c.m === 'month' ? monthEndOf(today, c.cut) : c.d; }
function alLabel(c) { return c.m === 'weeks' ? c.w + '주' : c.m === 'month' ? '이번 달까지 · ' + c.cut + '일부터 다음 달' : mdOf(c.d) + '까지'; }
const ALERT_CATS = [['urgent', '급함'], ['busan', '부산'], ['bd', '분당'], ['chk', '확인']];
/* 급함 → 확인 옮기기 (1212-C, HB 12/12 '챙길 것의 급함에 있는 항목들을 롱터치/우클릭 해서 4번째 알약인 확인으로 옮길 수 있게')
   항목은 alertsOf 가 매번 계산하니 저장하는 것은 '옮긴 줄의 열쇠' 뿐 — 사람마다 자기 화면 취향 ui.chk (책 · 교역자 칸 absorb 가 아니다 → WRITE_FIELD · 규칙 그대로).
   열쇠 = 갈래 | 날짜 | 가리키는 곳(고르기 칸 · 부산 일정 + 칸 · 광고 …) | 글 해시 — 글이나 날짜가 바뀐 줄은 다른 줄이라 급함으로 돌아온다(숨기는 쪽이 아니라 드러내는 쪽으로 틀림). */
const CHK_MAX = 60;
function alKey(x) {
  const t = (x && x.to) || {}, g = t.pick ? String(t.pick) : t.visit ? t.visit + '~' + (t.col || '') + (t.i === undefined ? '' : '~' + t.i) : t.newvisit ? 'nv' + t.newvisit : t.ads ? 'ad' + t.ads : t.gs ? 'gs' + t.gs : t.batt ? 'ba' + t.batt.d + t.batt.k : '';
  return (x.kind + '|' + x.date + '|' + g).replace(/[^\w|~.:-]/g, '_').slice(0, 80) + '|' + hashStr(String(x.main || ''));
}
function chkNorm(a) { return (Array.isArray(a) ? a : []).filter(x => typeof x === 'string' && /^[\w|~.:-]{1,100}$/.test(x)).filter((x, i, s) => s.indexOf(x) === i).slice(-CHK_MAX); }
// 옮김 목록 정리 — 지금 계산된 줄(items)에 없고 날짜가 이미 지난 열쇠만 버린다(앞날 줄은 시트 · 예배팀을 아직 못 읽어 잠깐 안 보일 수 있어 남김)
function chkPrune(keys, items, today) { const live = new Set((items || []).map(alKey)); return chkNorm(keys).filter(k => live.has(k) || !(k.split('|')[1] < today)); }
// 옮기기 · 되돌리기(on = 옮김)
function chkSet(keys, key, on) { const cur = chkNorm(keys).filter(k => k !== key); return chkNorm(on ? cur.concat(key) : cur); }
// 숙소 미정이 급함이 되는 때 (1207-R R4 2-4, HB 12/7 '3주 안') — 부산 일정 날짜가 오늘부터 21일 안(오늘 포함, 그 날 포함). 그 밖은 예전처럼 '부산' 갈래
const STAY_URGENT_D = 21;
function staySoon(v, today) { return !!v && soonIn(v.date, today, STAY_URGENT_D); }
// 다가온 미정 → 급함 (1207-R R4b, HB 12/7) — '갈래:종류' 마다 며칠 안(오늘 · 그 날 포함)이면 급함으로 올린다. 표에 없는 것은 그대로.
//   부산 미정 2주(교역자 · 교통 · 예배 인도 · 부산 일정 없음) · 숙소 3주 · 상영 1주 / 분당 빈 자리 1주(HB '가') / 확인: 맡지 않는 일 1주 · 극동방송 동행 2주.
//   그대로(HB 12/7): 두 주 연속 · 예배팀 미정 · 시트와 다름 · 지운 사람 · 고정 조건(뜻을 여쭤 둔 것). 올린 줄은 up — 급함 안에서 겹침 · 취소 기한 아래(HB '나').
const ALERT_SOON = { 'busan:who': 14, 'busan:stay': STAY_URGENT_D, 'busan:travel': 14, 'busan:lead': 14, 'busan:novisit': 14, 'busan:show': 7, 'bd:*': 7, 'chk:role': 7, 'chk:staff': 14 };
function soonIn(date, today, n) { return isYmd(date) && isYmd(today) && date >= today && date <= addDays(today, n); }
function alertSoonDays(cat, kind) { const n = ALERT_SOON[cat + ':' + kind]; return n !== undefined ? n : ALERT_SOON[cat + ':*'] || 0; }
// 기간 없이 늘 급함(HB 12/7 2차): 지운 사람이 자리에 남음(C2) · 고정 조건(그 주는 분당) 어김(C4) — 미정이 아니라 잘못이라 올린 미정(up)이 아니고 겹침과 같은 급함
const ALERT_NOW = ['chk:gone', 'chk:pin'];
function alertCatOf(cat, kind, date, today) { if (ALERT_NOW.includes(cat + ':' + kind)) return 'urgent'; const n = alertSoonDays(cat, kind); return n && soonIn(date, today, n) ? 'urgent' : cat; }
// '시트와 다름' 줄 글 (HB 12/7 '좀 더 이해하기 쉽게') — 무엇이 · 앱은 · 시트는 · 누르면 무엇이 되는지
function gsAlertText(x) {
  const why = x.why ? String(x.why).replace(/\n/g, ' — ') : '';
  const sheet = (x.sheet || []).map(s => s.label + ' 시트: ' + (s.text || '비움'));
  const next = x.want ? "'앱에 반영' 을 누르면 앱 값이 바뀝니다: " + x.want + (why ? ' (' + why + ')' : '') : why ? '아직 반영 못 함 — ' + why : '';
  return { main: x.label + ' — 앱과 구글 시트가 다릅니다', sub: ['앱: ' + (x.app || '비움')].concat(sheet, next ? [next] : []).join(' · ') };
}
const CANCEL_DAYS = 7;   // 취소 기한 빨강 — 오늘 포함 7일(D-day ~ D-6)
function cancelSoon(s, today) { return !!s && stayHotel(s) && s.status === 'done' && isYmd(s.cancelBy) && isYmd(today) && s.cancelBy >= today && s.cancelBy <= addDays(today, CANCEL_DAYS - 1); }
// 두 달 뒤 같은 날(그 달에 없는 날이면 그 달 마지막 날): 11/18 → 1/18 · 12/31 → 2/28
function alertEnd(today) { const y = +today.slice(0, 4), m0 = +today.slice(5, 7) - 1 + 2, yy = y + Math.floor(m0 / 12), mm = m0 % 12 + 1;
  const last = new Date(Date.UTC(yy, mm, 0)).getUTCDate(); return yy + '-' + String(mm).padStart(2, '0') + '-' + String(Math.min(+today.slice(8, 10), last)).padStart(2, '0'); }
function dDay(today, date) { return Math.round((Date.parse(date + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 86400000); }
function ddText(n) { return n === 0 ? '오늘' : n > 0 ? 'D-' + n : 'D+' + -n; }
// '이번 주' 탭이 보여 줄 날(1119-W, HB 11/19) — up: 오늘부터 7일(두 달력 주에 걸칠 수 있다) · cal: 그 주 주일 ~ 토
function weekWindow(mode, today, sun) { const from = mode === 'up' ? today : sun, to = addDays(from, 6), a = sunOf(from), b = sunOf(to); return { from, to, suns: a === b ? [a] : [a, b] }; }
// 카드 오른쪽 위 알약 — 오늘 · 내일 · N일 뒤(두 주 안). 지난 날 · 먼 날은 비움
function soonText(today, date) { const n = dDay(today, date); return n === 0 ? '오늘' : n === 1 ? '내일' : n > 1 && n < 14 ? n + '일 뒤' : ''; }
const AL_SUB = { overlap: '겹침', away: '부재', role: '맡지 않는 일', gone: '지운 사람', twice: '두 주 연속', pin: '고정 조건', staff: '극동방송 동행', leadoffer: '인도 · 헌금', sex: '숙소 · 성별', bno: '부산 불가', pno: '분당 불가' };
const AL_COL = { bno: 'who', pno: 'who', away: 'who', role: 'who', gone: 'who', twice: 'who', pin: 'who', staff: 'mate', worship: 'who', sex: 'stay' };
function alertsOf(book, today, o) {
  o = o || {}; const e0 = alertEnd(today), endB = isYmd(o.endB) ? o.endB : e0, endD = isYmd(o.endD) ? o.endD : e0;   // 갈래마다 끝날(2b) — 없으면 두 달
  const end = endB > endD ? endB : endD, pm = peopleMap(book), out = [], inR = (d) => isYmd(d) && d >= today && d <= end;   // 겹침 · 확인은 긴 쪽
  const st = typeof o.staff === 'string' && o.staff ? o.staff : null;   // 교역자 판(1117-Z 2c · 1204 ②): 자기 겹침 · 확인 + 자기 부산 일정 교통편 · 상영만 — 금액 · 취소 기한 · 숙소 · 분당 빈 자리 · 인도 · 일정 없는 주일은 HB 만
  const add = (cat, kind, date, main, sub, go, to, t) => { const c = alertCatOf(cat, kind, date, today), x = { cat: c, kind, date, t: t || '', main, sub: sub || '', go, to, dd: dDay(today, date) }; if (c !== cat && !ALERT_NOW.includes(cat + ':' + kind)) { x.up = true; x.from = cat; } out.push(x); };   // 다가온 미정 → 급함(R4b)
  const vs = live(book.visits), who = (v) => whoText(book, v.who, '', pm), vsub = (v) => [mdOf(v.date) + ' 부산', who(v), v.title].filter(Boolean).join(' · ');
  // 급함 — 취소 기한 (숙소마다)
  if (!st) for (const v of vs) v.stay.forEach((s, i) => { if (cancelSoon(s, today)) add('urgent', 'cancel', s.cancelBy, (s.name || '숙소') + ' 취소 기한' + (s.cancelAt ? ' ' + s.cancelAt : ''), vsub(v), '숙소 판', { visit: v.id, col: 'cancel', i }, s.cancelAt); });
  // 겹침(빨강 → 급함) · 확인 거리(노랑 → 확인)
  for (const c of conflicts(book, today, end, today, o.ext).concat(leadOfferClash(book, o.ext, today, end), worshipClash(book, o.ext, today, end))) {
    if (c.kind === 'stay' || !inR(c.date)) continue;   // 숙소 미정은 부산 갈래에서 (기준 하나: 두 달)
    if (st && !(c.pid ? c.pid === st : c.visit && vs.some(v => v.id === c.visit && v.who.includes(st)))) continue;   // 교역자 판은 자기 것만(1204 ②, HB 12/4) — 남의 숙소 · 성별 · 겹침 ✗ · 사람이 없는 줄(극동방송 동행)은 자기 부산 일정일 때만
    const to = c.slot ? { pick: c.slot } : vs.some(v => v.id === c.visit) ? Object.assign({ visit: c.visit, col: AL_COL[c.kind] || '' }, c.kind === 'sex' ? { i: c.i } : {}) : { newvisit: c.date };
    add(c.level === 'bad' ? 'urgent' : 'chk', c.kind, c.date, conflictText(book, c, pm), c.kind === 'worship' ? (c.tentative ? '예배팀 미정' : '예배팀') : AL_SUB[c.kind] || '',
      to.pick ? '고르기 판' : to.newvisit ? '부산 일정 더하기' : '부산 일정 판', to);
  }
  // 부산
  for (const v of vs) { if (!inR(v.date) || v.date > endB || (st && !v.who.includes(st))) continue;
    const sub = [who(v), v.title].filter(Boolean).join(' · '), to = (col, i) => (i === undefined ? { visit: v.id, col } : { visit: v.id, col, i });
    if (!st && !v.who.length) add('busan', 'who', v.date, '교역자 미정', v.title || '', '교역자 · 요일', to('who'));
    const ss = stayState(v);
    if (!st && (ss === 'open' || (ss === 'none' && stayDates(v).length > 1))) add('busan', 'stay', v.date, '숙소 미정', sub, '숙소 판', to('stay', v.stay.findIndex(s => s.status !== 'done' && s.status !== 'cancel')));   // 하루만 머무는 일정(숙소 없음)은 묻지 않는다
    const miss = ['down', 'up'].filter(dir => !v.travel.some(t => t.dir === dir && (t.mode || t.time)));
    if (miss.length) add('busan', 'travel', v.date, '교통 미정' + (miss.length === 1 ? ' · ' + (miss[0] === 'down' ? '내려감' : '올라옴') : ''), sub, '교통 판', to('travel'));
    const lm = LEAD_SVC.filter(k => leadOpen(v, k) && !leadOf(v, k)).map(k => (k === 'fri' ? friName(visitSun(v.date)) || '금요' : k === 'sun' ? '주일예배' : 'LL'))
      .concat((v.evs || []).filter(e => !e.m).map(e => e.n));
    if (!st && lm.length) add('busan', 'lead', v.date, '예배 인도 미정', [lm.join(' · '), sub].filter(Boolean).join(' — '), '예배 판', to('lead'));
    // 토요 모임에 늦음(1128 D) — 모임마다 급함 한 줄, 대처가 다 찬 모임은 빠짐. 도착을 모르면(교통편 시각 없음) 짐작하지 않는다 · 교역자 판에는 자기 부산 일정만
    const sc = satCheck(book, v);
    for (const r of sc.rows) if (r.late && !r.done && inR(r.sat)) add('urgent', 'satm', r.sat, satMain(r.m), satAsk(r.m, !!st) + ' — 도착 약 ' + sc.arrive.t + ' · 모임 ' + r.m.t + (sub ? ' · ' + sub : ''), '토요 모임 판', to('sat', r.m.id), r.m.t);
  }
  // 출석 미입력(1207-3, HB 12/7) — 부산 일정 하나에 한 줄 · 예배 날부터 D-Day · 적힐 때까지 D+n(지난 일정도). o.att = baHave(…) — 없거나 모르면 짐작하지 않음
  if (typeof o.att === 'function') for (const v of vs) { if (st && !v.who.includes(st)) continue; const m = baMissing(book, v, today, o.att);
    if (m) add('urgent', 'batt', m.d, '출석 미입력', m.list.map(x => x.n).join(' · '), '출석 판', { batt: { d: m.d, k: m.k } }); }
  if (!st) for (let s = visitSun(today); s <= endB; s = addDays(s, 7)) if (!vs.some(v => v.date === s || vSun(v) === s)) add('busan', 'novisit', s, '부산 일정이 아직 없습니다', '', '부산 일정 더하기', { newvisit: s });
  if (inR(o.bs) && o.bs <= endB) { const v = vs.find(x => vSun(x) === o.bs); add('busan', 'show', o.bs, '부산 상영 미정', v ? who(v) : '', '광고', { ads: o.bs, vid: v ? v.id : '' }); }
  // 시트와 다름(1121-G G4) — HB 만 · 부산 기간 안 · 넘긴 줄은 빼고. 누르면 '시트와 맞춰 보기' 판
  if (!st && o.gs) { const sk = new Set(o.gs.skip || []);
    for (const x of gsDiff(book, o.gs.team, o.gs.serve, today, endB)) if (!sk.has(x.key)) { const g = gsAlertText(x); add('chk', 'gs', x.date, g.main, g.sub, '시트와 맞춰 보기', { gs: x.id }); } }
  // 분당 빈 자리
  const empty = (id) => { const s = book.slots.find(x => x.id === id && !x.del); return !s || (!s.who.length && !s.txt); };
  if (!st) for (let s = sunOf(today); s <= endD; s = addDays(s, 7)) {
    if (inR(s)) {
      for (const role of ['preach', 'offer']) { const e = SUN4.filter(sv => empty(slotId(s, sv, role)));
        if (e.length) add('bd', role, s, '주일 ' + ROLE[role], e.length === SUN4.length ? '1~3부 · LL' : e.map(sv => SVC[sv].short).join(' · '), '고르기 판', { pick: slotId(s, e[0], role), all: e.length === SUN4.length }); }
      for (const sv of ['sun2', 'll']) { const e = leadEff(book, o.ext, s, sv); if (!e.pids.length && !e.txt) add('bd', 'lead', s, SVC[sv].short + ' 예배인도', '', '고르기 판', { pick: slotId(s, sv, 'lead') }); }   // 비었나는 leadEff 우선순위로 (1202-U ②)
    }
    for (const sv of ['wed', 'fri']) { const d = svcDate(s, sv); if (!inR(d) || d > endD || restOn(book, d)) continue;
      for (const role of ['preach', 'offer'].concat(sv === 'fri' && isLastFri(d) ? ['notice'] : [])) if (empty(slotId(d, sv, role))) add('bd', role, d, role === 'notice' ? 'WN 광고' : (sv === 'fri' ? friWord(d) : SVC[sv].label) + ' ' + roleWord(role, sv, d), '', '고르기 판', { pick: slotId(d, sv, role) }); }
  }
  if (!st) for (const sp of specsIn(book, today, endD)) for (const r of sp.roles) { const id = slotId(sp.date, 'x' + sp.k, r);
    if (empty(id)) add('bd', r, sp.date, slotLabelB(book, sp.date, 'x' + sp.k, r), sp.t || '', '고르기 판', { pick: id }, sp.t); }
  // 교역자 판(R4b, HB 12/7 '해당 주 해당 교역자는 그 주의 모든 급함을 관리자와 공유'): 내가 든 부산 일정의 주(월 ~ 주일)에 HB 판의 급함을 모두 — 같은 줄은 한 번.
  //   교역자 책은 hidePriv 를 거쳐 취소 기한 · 금액이 없으니 그 줄은 생기지 않는다.
  if (st && !o._hb) { const wk = new Set(vs.filter(v => v.who.includes(st)).map(v => visitSun(v.date))), seen = new Set(out.map(x => x.kind + '|' + x.date + '|' + x.main));
    if (wk.size) for (const x of alertsOf(book, today, Object.assign({}, o, { staff: '', _hb: 1, gs: null, chk: null })).items) if (x.cat === 'urgent' && wk.has(visitSun(x.date)) && !seen.has(x.kind + '|' + x.date + '|' + x.main)) { seen.add(x.kind + '|' + x.date + '|' + x.main); out.push(Object.assign({ hb: true }, x)); } }
  //   ⚠️ 위 재귀 호출에는 옮김 목록을 넘기지 않는다 — 넘기면 공유 줄이 먼저 '확인'이 돼 수집 조건(urgent)에서 빠져 목록에서 사라진다(Codex #1421). 옮김은 합친 결과에만.
  if (Array.isArray(o.chk) && o.chk.length) { const mv = new Set(o.chk); for (const x of out) if (x.cat === 'urgent' && mv.has(alKey(x))) { x.cat = 'chk'; x.mv = true; } }   // 사람이 급함 → 확인으로 옮긴 줄(1212-C) — 원래 갈래(from)는 그대로
  const items = out.map((x, k) => [x, k]).sort((a, b) => a[0].date !== b[0].date ? (a[0].date < b[0].date ? -1 : 1) : evTKey(a[0].t) !== evTKey(b[0].t) ? (evTKey(a[0].t) < evTKey(b[0].t) ? -1 : 1) : a[1] - b[1]).map(x => x[0]);   // 날짜순 하나(HB 12/17 '날짜순으로 바꿔줘' — 올린 미정을 아래 덩어리로 나누던 1207 '나' 폐기)
  const n = {}; for (const [k] of ALERT_CATS) n[k] = items.filter(x => x.cat === k).length;
  return { from: today, to: end, toB: endB, toD: endD, items, n };
}
// 지난 방문에서 복사 — 숙소(이름 · 종류 · 남녀 · 박 · 금액, 상태는 '미정' 으로 · 기한 · 사진은 빼고) · 교통 · 동행 · 부서모임. 날짜 · 사람 · 요일 · 메모는 그대로.
//   새가족 · 침례교육은 가져오지 않는다(차수가 이어지므로 같은 것을 다시 적으면 틀린다).
function copyVisit(src, dst) {
  const out = JSON.parse(JSON.stringify(dst));
  out.stay = src.stay.filter(x => x.status !== 'cancel').map(x => ({ kind: x.kind, name: x.name, status: '', cost: x.cost, nights: x.nights, for: x.for }));
  out.travel = src.travel.map(t => Object.assign({}, t));
  if ((src.mates || []).length && !(dst.mates || []).length) out.mates = JSON.parse(JSON.stringify(src.mates));
  if (src.meet && src.meet.k === 'dept' && !dst.meet) out.meet = Object.assign({}, src.meet);
  return out;
}
// 사람 한눈에 — 마지막 부산 · 석 달 부산 횟수 · 다가오는 자리 셋 · 앞으로의 부재
function personStats(book, pid, today, ext) {
  const bs = live(book.visits).filter(v => v.who.includes(pid)).map(v => v.date).sort();
  const past = bs.filter(d => d < today), next = myItems(book, pid, today, addDays(today, 90), ext).slice(0, 3);
  const p = book.people.find(x => x.id === pid);
  return { last: past[past.length - 1] || '', busan3: past.filter(d => d >= addDays(today, -91)).length, next, away: ((p && p.away) || []).filter(a => a.to >= today) };
}

// 월 달력 필터(R5b): 그 날 그 갈래(설교 · 헌금 · 예배인도 · 부산)의 줄들 — 주일 네 예배는 예배마다 한 줄
function dayLines(book, date, cat, pm) {
  pm = pm || peopleMap(book);
  if (cat === 'busan') { const out = live(book.visits).filter(v => stayDates(v).includes(date)).map(v => ({ label: '', text: whoText(book, v.who, '', pm) + (v.title ? ' · ' + v.title : ''), id: v.id, grp: 'bs' }));
    // 더한 예배(1116-2 D)는 그 날 칸에 예배 이름도 — 정해진 인도(금요 · 주일 · LL)는 넣지 않는다
    for (const v of live(book.visits)) for (const x of visitLeads(book, v)) if (x.ev && x.date === date) out.push({ label: '', text: (x.t ? x.t + ' ' : '') + x.bare, id: v.id, grp: 'bs', ev: true });
    return out; }
  const role = cat === 'preach' ? 'preach' : cat === 'offer' ? 'offer' : 'lead';
  return live(book.slots).filter(s => s.date === date && (s.role === role || (cat === 'offer' && s.role === 'notice')))
    .sort((a, b) => GRID.findIndex(g => g[0] === a.svc && g[1] === a.role) - GRID.findIndex(g => g[0] === b.svc && g[1] === b.role))
    .filter(s => !isSpec(s.svc) || specOf(book, s.date, s.svc)).map(s => ({ label: s.role === 'notice' ? 'WN' : svcI(s.svc).short, text: whoText(book, s.who, s.txt, pm), id: s.id, grp: s.role === 'lead' ? 'lead' : svcGroup(s.svc) }));
}
// 금요 · 수요 표의 날들(R5b): 그 달 안의 그 요일만 + 앞으로 before 주, 뒤로 after 주
function weekdayRows(ym, svc, before, after) {
  const off = SVC[svc].off, first = ym + '-01', want = (7 + off) % 7;
  let d = addDays(first, (want - dowOf(first) + 7) % 7); const out = [];
  while (d.slice(0, 7) === ym) { out.push(d); d = addDays(d, 7); }
  for (let i = 0; i < (before || 0); i++) out.unshift(addDays(out[0], -7));
  for (let i = 0; i < (after || 0); i++) out.push(addDays(out[out.length - 1], 7));
  return out;
}

// 표에서 칠할 칸(HB 11/14): 오늘 = 'tdy', 오늘 뒤 엿새 안 = 'soon', 그 밖 = ''
function nearCls(date, today) { return !today || !date ? '' : date === today ? 'tdy' : date > today && date <= addDays(today, 6) ? 'soon' : ''; }
// 그 금요일(부산에 머무는 날)에 내려가 있는 방문들
function busanOn(book, date) { return live(book.visits).filter(v => stayDates(v).includes(date)); }

/* ---- 보기 틀(R4b)이 쓰는 읽기 ---- */
const TAGCH = { preach: '설', offer: '헌', lead: '인', notice: '광' };
const svcGroup = (svc) => (SUN4.includes(svc) ? 'sun' : isSpec(svc) ? 'sp' : svc);   // 특별예배는 한 무리 'sp' (1116-2 E)   // 주일 네 예배는 한 무리 (색 · 묶음)
// ④ 사람 × 주: 그 주(주일~토)에 그 사람이 맡은 일 — 주일 네 예배의 같은 일은 하나로
function weekTags(book, pid, sun) {
  const sat = addDays(sun, 6), out = [];
  for (const s of live(book.slots)) if (s.date >= sun && s.date <= sat && s.who.includes(pid) && (!isSpec(s.svc) || specOf(book, s.date, s.svc))) {
    const g = svcGroup(s.svc) + '|' + s.role + '|' + s.date;
    if (!out.some(t => t.g === g)) out.push({ g, t: TAGCH[s.role], svc: svcGroup(s.svc), id: s.id, date: s.date });
  }
  for (const v of live(book.visits)) if (v.date >= sun && v.date <= sat && v.who.includes(pid)) out.push({ g: v.id, t: '부', svc: 'bs', id: v.id, date: v.date });
  const ro = { 설: 0, 헌: 1, 광: 2, 인: 3, 부: 4 };   // 같은 날이면 설교 → 헌금 → 인도 → 부산 (시트 순서)
  return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : ro[a.t] - ro[b.t]));
}
// ③ 내 일정: 그 사람이 맡은 것 날짜순 — 같은 날 같은 일의 주일 예배들은 한 줄('1부 · 3부 헌금')
// 예배팀 일정에서 그 사람이 맡은 분당 2부 · LL 인도 자리(앱에서 적은 값이 없는 칸만 — leadEff 차례, 1202-U ②) — 책의 자리 줄과 같은 꼴
function wsLeadSlots(book, ext, pid, from, to) {
  const out = []; if (!ext || !Array.isArray(ext.services)) return out;
  for (const d of [...new Set(ext.services.filter(x => x && x.date >= from && x.date <= to).map(x => x.date))].sort())
    for (const svc of ['sun2', 'll']) { if (svcDate(sunOf(d), svc) !== d) continue; const e = leadEff(book, ext, d, svc);
      if (e.src === 'ws' && (!pid || e.pids.includes(pid))) out.push({ id: slotId(d, svc, 'lead'), date: d, svc, role: 'lead', who: e.pids, txt: '', ws: true }); }
  return out;
}
// 내 일정 · 맡은 횟수가 보는 자리 — 책의 자리에서 예배팀 값에 밀린 옛 시트 인도 자리는 빼고, 예배팀 인도 자리를 더한다 (1202-U ②)
function slotsFor(book, ext, pid, from, to) {
  const sh = leadShadow(book, ext, from, to);
  return live(book.slots).filter(s => s.date >= from && s.date <= to && !sh.has(s.id) && (!pid || s.who.includes(pid))).concat(wsLeadSlots(book, ext, pid, from, to));
}
function myItems(book, pid, from, to, ext) {
  const rows = [];
  for (const s of slotsFor(book, ext, pid, from, to)) {
    if (isSpec(s.svc) && !specOf(book, s.date, s.svc)) continue;   // 예배가 지워진 자리
    const r = rows.find(x => x.kind === 'slot' && x.date === s.date && x.role === s.role && x.grp === svcGroup(s.svc) && !isSpec(s.svc));
    if (r) { r.svcs.push(s.svc); r.ids.push(s.id); } else rows.push(Object.assign({ kind: 'slot', date: s.date, role: s.role, grp: svcGroup(s.svc), svcs: [s.svc], ids: [s.id], id: s.id }, isSpec(s.svc) ? { name: (specOf(book, s.date, s.svc) || {}).n || '특별예배' } : {}));
  }
  for (const v of live(book.visits)) if (v.who.includes(pid)) { const ds = stayDates(v); if (ds[ds.length - 1] >= from && ds[0] <= to) rows.push({ kind: 'visit', date: ds[0], end: ds[ds.length - 1], id: v.id, v }); }
  // 성도 인도자(R12 B): 내가 이름으로 든 부산 예배 인도 — 그 예배 날에 한 줄(방문에 들지 않아도)
  for (const v of live(book.visits)) for (const x of visitLeads(book, v)) if (x.m === 'lay' && x.p === pid && x.date >= from && x.date <= to) rows.push({ kind: 'blead', date: x.date, role: 'lead', grp: 'bs', svc: x.svc, text: x.text.split(' · ')[0] + ' 인도', id: v.id, v });
  for (const r of rows) if (r.svcs) r.svcs.sort((a, b) => GRID.findIndex(g => g[0] === a) - GRID.findIndex(g => g[0] === b));
  const ro = { preach: 0, offer: 1, notice: 2, lead: 3 };
  return rows.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.kind === 'visit' ? -1 : b.kind === 'visit' ? 1 : ro[a.role] - ro[b.role]));
}
// ⑤ 월 달력: 그 날의 자리(예배마다 설교 먼저)와 그 날 부산에 머무는 방문
function dayItems(book, date) {
  const slots = live(book.slots).filter(s => s.date === date).sort((a, b) => GRID.findIndex(g => g[0] === a.svc && g[1] === a.role) - GRID.findIndex(g => g[0] === b.svc && g[1] === b.role));
  const visits = live(book.visits).filter(v => stayDates(v).includes(date));
  return { slots, visits };
}

// 그 달에 그 역할을 몇 번 맡았나 (고르기 판에 보여 줘 고르게 나누도록)
function countRole(book, pid, role, ym, ext) {
  if (role === 'busan') return live(book.visits).filter(v => v.date.slice(0, 7) === ym && v.who.includes(pid)).length;
  return new Set(slotsFor(book, ext, pid, ym + '-01', ym + '-31').filter(s => s.role === role).map(s => s.date)).size;   // 인도는 leadEff 차례 (1202-U ②)   // 날 수 (주일 네 예배는 한 번)
}
/* ---- 예약 읽기 (R9 — HB 11/15 '3+1') ----
   아고다 · 트립닷컴 예약 화면 사진(R9a)이나 예약 확인 메일(R9b)을 AI(제미나이)가 읽은 답을 다듬고, 맞는 부산 방문을 찾고, 숙소 초안에 채운다.
   ⚠️ 책을 바로 고치지 않는다 — 언제나 초안까지만. HB 가 보고 '저장' 을 눌러야 들어간다(부산 판 규칙 그대로). */
function bookingPrompt(src) {
  return [(src === 'mail' ? '아래는 숙소 예약 사이트(아고다 · 트립닷컴 등)에서 온 메일이다.' : '이 그림은 숙소 예약 사이트(아고다 · 트립닷컴 등)의 예약 화면이다.') +
    ' 숙소 예약을 찾아 JSON 배열로만 답하라. 예약이 아니면(광고 · 리뷰 요청 등) [] 를 답하라.',
    '칸: {"hotel": 숙소 이름(한국어 이름이 보이면 한국어), "checkIn": "YYYY-MM-DD", "checkOut": "YYYY-MM-DD", "total": 결제 총액 숫자(통화 기호 · 쉼표 빼고), "currency": "KRW" 같은 세 글자,',
    ' "ref": 예약번호, "cancelBy": 무료 취소 마감 "YYYY-MM-DD"(없으면 ""), "cancelAt": 그 시각 "HH:MM"(없으면 ""), "nofree": 환불 불가면 true, "cancelled": 예약이 취소된 메일 · 화면이면 true}',
    '모르는 칸은 "" 로 둔다. 짐작해서 채우지 말 것.'].join('\n');
}
function normBooking(o) {
  if (!o || typeof o !== 'object') return null;
  const ymd = (v) => { const t = String(v || '').trim().replace(/[./]/g, '-').slice(0, 10); return isYmd(t) ? t : ''; };
  const b = { hotel: str(o.hotel, 60), checkIn: ymd(o.checkIn), checkOut: ymd(o.checkOut), ref: str(String(o.ref == null ? '' : o.ref), 40),
    currency: /^[A-Z]{3}$/.test(String(o.currency || '').trim().toUpperCase()) ? String(o.currency).trim().toUpperCase() : '',
    total: num(typeof o.total === 'string' ? Number(o.total.replace(/[^\d.]/g, '')) : o.total), cancelBy: ymd(o.cancelBy), cancelAt: '', nofree: o.nofree === true, cancelled: o.cancelled === true };
  if (b.cancelBy && /^\d{1,2}:\d\d$/.test(String(o.cancelAt || '').trim())) b.cancelAt = String(o.cancelAt).trim().padStart(5, '0');
  if (b.checkOut && b.checkIn && b.checkOut <= b.checkIn) b.checkOut = '';
  if (b.nofree) { b.cancelBy = ''; b.cancelAt = ''; }
  return b.hotel || b.checkIn ? b : null;
}
// AI 답(글) → 예약 목록. ```json 울타리 · 앞뒤 말이 붙어 와도 [ … ] 또는 { … } 만 떼어 읽는다
function parseBookings(text) {
  const t = String(text || ''); let j = null;
  for (const [a, z] of [['[', ']'], ['{', '}']]) { const i = t.indexOf(a), k = t.lastIndexOf(z); if (i >= 0 && k > i) { try { j = JSON.parse(t.slice(i, k + 1)); break; } catch (_) { } } }
  return (Array.isArray(j) ? j : j ? [j] : []).map(normBooking).filter(Boolean).slice(0, 20);
}
function bookingNights(bk) { return bk.checkIn && bk.checkOut ? Math.max(1, dayGap(bk.checkIn, bk.checkOut)) : 0; }
// 맞는 방문: 체크인 날이 머무는 날 안(또는 첫날 하루 전)인 방문. 여럿이면 첫날이 가장 가까운 것
function bookingVisit(book, bk) {
  if (!bk || !bk.checkIn) return null; let best = null, bd = 99;
  for (const v of live(book.visits)) { const ds = stayDates(v); if (!ds.length) continue;
    if (bk.checkIn < addDays(ds[0], -1) || bk.checkIn > ds[ds.length - 1]) continue;
    const g = Math.abs(dayGap(ds[0], bk.checkIn)); if (g < bd) { bd = g; best = v; } }
  return best;
}
// 이미 넣은 예약인가(예약번호가 같은 숙소 줄이 있음)
function bookingSeen(book, bk) { return !!(bk && bk.ref) && live(book.visits).some(v => v.stay.some(s => s.ref === bk.ref)); }
const hotelKey = (t) => String(t || '').toLowerCase().normalize('NFC').replace(/[\s·()\-_,.]|호텔|hotel/g, '');
// 초안에 채우기 — 목록에 같은 숙소가 있으면 그 이름으로, 없으면 '새 호텔'. 원화가 아니면 금액은 그대로 둔다(HB 가 적는다)
function bookingToDraft(d, bk, list) {
  const o = Object.assign({}, d), k = hotelKey(bk.hotel);
  const hit = k ? (list || []).filter(x => x.kind === 'hotel').find(x => { const xk = hotelKey(x.name); return xk && (xk === k || k.includes(xk) || xk.includes(k)); }) : null;
  o.kind = 'hotel';
  if (hit) { o.name = hit.name; o._new = false; } else if (bk.hotel) { o.name = bk.hotel; o._new = true; }
  const n = bookingNights(bk); if (n) o.nights = n;
  if (bk.total && (!bk.currency || bk.currency === 'KRW')) o.cost = bk.total;
  o.status = bk.cancelled ? 'cancel' : 'done';
  if (bk.nofree) { o.nofree = true; delete o.cancelBy; delete o.cancelAt; }
  else if (bk.cancelBy) { o.cancelBy = bk.cancelBy; if (bk.cancelAt) o.cancelAt = bk.cancelAt; else delete o.cancelAt; delete o.nofree; }
  if (bk.ref) o.ref = bk.ref;
  return o;
}
function bookingLine(bk) {
  return [bk.hotel || '숙소', bk.checkIn ? bk.checkIn.slice(5).replace('-', '/') + (bk.checkOut ? '~' + bk.checkOut.slice(5).replace('-', '/') : '') : '',
    bk.total ? (bk.currency && bk.currency !== 'KRW' ? bk.currency + ' ' + bk.total : bk.total.toLocaleString('en-US') + '원') : '', bk.cancelled ? '취소됨' : ''].filter(Boolean).join(' · ');
}
// R9b 메일 — 지메일 찾기 말 · 메일 글 다듬기 · 여러 통 합치기 · 화면 줄
const MAIL_Q = 'from:(agoda.com OR trip.com OR ctrip.com) (예약 OR 취소 OR booking OR reservation OR cancel OR cancellation) newer_than:365d';
function htmlText(h) {
  return String(h || '').replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d|table)>/gi, '\n').replace(/<\/t[dh]>/gi, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/[ \t ]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
// AI 로 보내기 전: 메일 주소 · 전화번호 · 링크를 지우고 길이를 줄인다(예약번호 같은 이어진 숫자는 남는다)
function mailClean(t, max) {
  return String(t || '').replace(/https?:\/\/\S+/g, ' ').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '(메일)').replace(/\+?\d{1,3}[-\s.]\d{2,4}[-\s.]\d{3,4}([-\s.]\d{3,4})?/g, '(전화)')
    .replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max || 5000);
}
function mailPrompt() { return bookingPrompt('mail') + '\n메일이 여러 통이다(=== 메일 n === 으로 나뉨). 예약마다 "mail": 그 메일 번호(숫자)를 넣어라.'; }
// 여러 메일의 예약 → 하나로: 같은 예약번호(없으면 숙소 + 체크인)는 **나중 메일**이 이긴다(예약 뒤 취소 메일 → 취소됨). 체크인 순
function mailBookings(mails) {
  const by = {};
  for (const m of mails || []) for (const b of (m && m.b) || []) { const bk = normBooking(b); if (!bk) continue;
    const k = bk.ref || (hotelKey(bk.hotel) + '|' + bk.checkIn); if (!by[k] || (m.at || 0) >= by[k].at) by[k] = { at: m.at || 0, bk }; }
  return Object.values(by).map(x => x.bk).sort((a, b) => (a.checkIn || '9') < (b.checkIn || '9') ? -1 : 1);
}
// 화면 줄: 지난 예약(체크인이 이레 넘게 지남)은 뺀다. 맞는 방문 · 이미 넣었는지
function mailRows(book, bks, today) {
  return (bks || []).filter(b => !b.checkIn || b.checkIn >= addDays(today, -7)).map(bk => ({ bk, visit: bookingVisit(book, bk), seen: bookingSeen(book, bk) }));
}
// 넣을 자리: 같은 예약번호의 숙소 → 아직 예약 완료가 아닌 호텔 줄 → 새 줄(-1)
function mailSlot(v, bk) {
  let i = bk.ref ? v.stay.findIndex(s => s.ref === bk.ref) : -1; if (i >= 0) return i;
  i = v.stay.findIndex(s => s.kind === 'hotel' && s.status !== 'done' && s.status !== 'cancel' && !s.ref); return i;
}
/* ---- 내 일정 (R8b) ----
   목록 = 오늘 · 다음 차례 · 가까운 부산 준비 · 그다음(myAhead), 격자 = 한 줄이 한 주(myWeeks). 둘 다 달 구분 없이 n주. */
function dayGap(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5); }
function myAhead(book, pid, today, weeks, ext) {
  const to = addDays(sunOf(today), (weeks || 8) * 7 - 1), rows = myItems(book, pid, today, to, ext);
  const trip = rows.find(r => r.kind === 'visit' && r.date <= addDays(today, 21)) || null;   // 3주 안에 떠나거나 지금 머무는 방문
  const todays = rows.filter(r => r.kind === 'slot' && r.date === today);
  const next = rows.find(r => r.kind === 'slot' && r.date > today) || null;   // 다음 차례 = 오늘 뒤 가장 가까운 분당 자리
  const rest = rows.filter(r => r !== trip && r !== next && !todays.includes(r));
  const tally = { preach: 0, offer: 0, lead: 0, busan: 0 };
  for (const r of rows) tally[r.kind === 'visit' ? 'busan' : r.role === 'notice' ? 'offer' : r.role]++;
  return { from: today, to, todays, next, trip, rest, tally };
}
// 한 줄이 한 주(주일~토): 주일 · 주중(수 · 옛 화) · 금 · 부산 · 내가 적은 부재. 주를 넘는 부산(금토 + 다음 주일)은 떠나는 주에 적고 다음 주에는 cont 로만
function myWeeks(book, pid, sun0, n, ext) {
  const p = book.people.find(x => x.id === pid), out = [];
  for (let i = 0; i < n; i++) {
    const sun = addDays(sun0, i * 7), sat = addDays(sun, 6), rows = myItems(book, pid, sun, sat, ext);
    const of = (f) => rows.filter(r => r.kind === 'slot' && f(r.grp));
    out.push({ sun, sunItems: of(g => g === 'sun'), mid: of(g => g !== 'sun' && g !== 'fri'), fri: of(g => g === 'fri'),
      bs: rows.filter(r => r.kind === 'visit').map(r => ({ id: r.id, v: r.v, date: r.date, end: r.end, cont: r.date < sun })), bl: rows.filter(r => r.kind === 'blead'),
      away: ((p && !p.del && p.away) || []).filter(a => a.from <= sat && a.to >= sun) });
  }
  return out;
}
// 부산 준비 — 그 방문에서 그 사람이 챙길 것. state: done(됨) · todo(아직) · bad(겹침) · info(알림만, 셈에 안 넣음)
function tripChecks(book, v, pid) {
  const ds = stayDates(v), items = [], ss = stayState(v), st = v.stay.filter(s => s.status !== 'cancel');
  const by = st.filter(stayHotel).map(s => s.cancelBy).filter(Boolean).sort()[0] || '';
  items.push({ key: 'stay', state: ss === 'done' ? 'done' : 'todo', text: stayText(v), open: ss === 'open', cancelBy: by });
  for (const dir of ['down', 'up']) { const t = v.travel.filter(x => x.dir === dir && (x.mode || x.time));
    items.push({ key: dir, state: t.length ? 'done' : 'todo', text: t.map(x => [x.mode, timeS(x.time)].filter(Boolean).join(' ')).join(' · ') }); }
  if (leadIs(v, 'fri', 'staff') && friName(visitSun(v.date))) items.push({ key: 'fri', state: 'info', text: friName(visitSun(v.date)) });
  const evl = visitLeads(book, v).filter(x => x.ev);   // 더한 예배(1116-2 D) — 알림만
  if (evl.length) items.push({ key: 'ev', state: 'info', text: evl.map(x => x.text).join(' · ') });
  const m = book.marks.find(x => x.id === markId(sunOf(v.date)) && !x.del);
  if ((v.mates || []).length) items.push({ key: 'staff', state: 'done', text: mateText(book, v) });
  else if (m && m.tags.includes('극동방송')) items.push({ key: 'staff', state: 'todo', text: '' });
  for (const r of satCheck(book, v).rows) if (r.late) items.push({ key: 'sat', state: r.done ? 'done' : 'todo', name: r.m.name, text: r.m.name + ' ' + r.m.t + ' · ' + (r.done ? satText(r.rec, r.m) : '늦게 도착 — 대처 미정') });   // 토요 모임에 늦음 (1128 D)
  const hit = live(book.slots).filter(s => ds.includes(s.date) && s.who.includes(pid)).sort((a, b) => (a.id < b.id ? -1 : 1));
  const aw = ds.find(d => awayOn(book, pid, d));
  items.push({ key: 'clash', state: hit.length || aw ? 'bad' : 'done', slots: hit.map(s => s.id), away: aw || '' });
  const cnt = items.filter(x => x.state !== 'info');
  return { items, done: cnt.filter(x => x.state === 'done').length, total: cnt.length };
}

/* ---- 내 화면 취향(ui · R8b): 첫 화면 + 내 이름 보이는 모양 ----
   책(b7)과 따로다 — HB 는 rota/{uid} 의 맨 위 ui 칸, 교역자는 자기 칸 staff/{uid} 의 ui. absorb 는 이것을 읽지 않는다(normStaff 가 아는 칸만 짓는다). */
const HOMES = ['last', 'today', 'week', 'month:sheet', 'month:grid', 'month:mine', 'month:matrix', 'month:cal', 'month:busan', 'month:bteam', 'month:bserve', 'busan', 'people'];
const NAME_COLORS = ['', 'red', 'orange', 'green', 'blue', 'purple'], NAME_HLS = ['', 'yellow', 'green', 'blue', 'pink', 'gray'];
function normUi(o, staff) {
  o = o && typeof o === 'object' ? o : {}; const n = o.name && typeof o.name === 'object' ? o.name : null;
  const home = HOMES.includes(o.home) && !(staff && o.home === 'people') ? o.home : 'today';   // 처음 값: 모두 '오늘'(1212-T) — 이미 정해 둔 사람은 그대로(예전 처음 값 'last' · 'month:mine' 도 저장돼 있으면 유지)
  const al = normAl(o.al);   // 알림 판 기간(1117-Z 2b) — 있을 때만
  const gsk = staff ? [] : gsSkipNorm(o.gsk);   // 시트와 맞춰 보기에서 넘긴 줄(1121-G G4) — HB 만, 있을 때만
  const chk = chkNorm(o.chk);   // 급함 → 확인으로 옮긴 줄 열쇠(1212-C) — 사람마다 자기 것(HB · 교역자 모두), 있을 때만
  const nt = o.noti && typeof o.noti === 'object' ? { on: !!o.noti.on, devs: Math.max(0, Math.min(9, num(o.noti.devs))), at: num(o.noti.at) } : null;   // 1220 알림 켜짐 여부 — 교역자 펼침에서 HB 가 본다
  return Object.assign({ home, name: n ? { b: !!n.b, c: NAME_COLORS.includes(n.c) ? n.c : '', h: NAME_HLS.includes(n.h) ? n.h : '' } : { b: true, c: '', h: 'yellow' }, at: num(o.at) }, al ? { al } : {}, gsk.length ? { gsk } : {}, chk.length ? { chk } : {}, nt && nt.at ? { noti: nt } : {});
}
function homeTo(home) { if (!HOMES.includes(home) || home === 'last') return null; const [tab, mview] = home.split(':'); return mview ? { tab, mview } : { tab }; }
// 글 안에서 내 이름 자리 [시작, 끝) — 앞뒤가 한글이면 다른 이름 · 낱말의 일부로 보고 건너뛴다
function nameSpans(text, name) {
  const out = [], han = (c) => !!c && /[가-힣]/.test(c); text = String(text || ''); name = String(name || ''); if (!name) return out;
  for (let i = text.indexOf(name); i >= 0; i = text.indexOf(name, i + name.length)) if (!han(text[i - 1]) && !han(text[i + name.length])) out.push([i, i + name.length]);
  return out;
}

/* ---- 부산 주일 광고 (R12 C) — Monday 에서 서버(gcal-functions 의 monday)가 읽어 준 것 ----
   o = { sun, busan: { found, group, spoken: [{ n, title }], video: [제목], check: [제목] }, video: [{ title, url, link, notes: [묶음], rep }] }
   묶음(C4a) = { id, at, tm, text, link, replies: [{ at, tm, text }] } — Monday 업데이트 하나와 그 답글. 묶음 중 하나라도 '부산' 이면 서버가 묶음째 준다.
   link = Monday 에서 그 아이템 · 업데이트를 여는 주소('Monday에서 보기 ↗'). 옛 서버의 { at, text } 한 줄도 답글 없는 묶음으로 읽는다.
   rep = 그 영상에 리포터가 배정됐나(true/false, 서버가 모르면 null) — 이름은 오지 않는다.
   카톡용 글은 HB 양식(11/16):  날짜 · 1부/2부 내려간 교역자 · 0: (영상) 제목 + 분당/부산 상영 · 구두 광고 번호(1부터 다시) · 리포터에 따라 영상내 포함/비포함.
   ⚠️ '부산 관련 Monday 글'(업데이트 · 답글) · '확인 필요' · 유튜브 주소는 화면에만 — 카톡 글에 넣지 않는다. */
const ADS_BS = { same: '분당 있음 / 부산 있음 (1부 중계, 2부 파일)', diff: '분당 있음 / 부산 버전 따로 있음 (1부 파일, 2부 파일)', none: '분당 있음 / 부산 없음' };
const MON_LINK = /^https:\/\/[a-z0-9-]+\.monday\.com\/[^\s"'<>]*$/i;
const monLink = (v) => (typeof v === 'string' && MON_LINK.test(v) ? v.slice(0, 300) : '');
function normNote(x) {
  const tm = (v) => (typeof v === 'string' && /^\d\d:\d\d$/.test(v) ? v : '');
  const re = (Array.isArray(x.replies) ? x.replies : []).filter(r => r && str(r.text, 1600)).slice(0, 10).map(r => ({ at: str(r.at, 10), tm: tm(r.tm), who: str(r.who, 30), text: str(r.text, 1600) }));
  return { id: /^\d{1,20}$/.test(String(x.id || '')) ? String(x.id) : '', at: str(x.at, 10), tm: tm(x.tm), who: str(x.who, 30), text: str(x.text, 1600), link: monLink(x.link), replies: re };
}
function normAds(o) {
  o = o && typeof o === 'object' ? o : {}; const b = o.busan && typeof o.busan === 'object' ? o.busan : {};
  const strs = (a, n) => (Array.isArray(a) ? a : []).map(x => str(x, 200)).filter(Boolean).slice(0, n);
  return {
    sun: str(o.sun, 10),
    busan: { found: !!b.found, group: str(b.group, 20),
      spoken: (Array.isArray(b.spoken) ? b.spoken : []).filter(x => x && str(x.title, 200)).map(x => ({ n: num(x.n), title: str(x.title, 200) })).sort((x, y) => x.n - y.n).slice(0, 30),
      video: strs(b.video, 20), check: strs(b.check, 20) },
    video: (Array.isArray(o.video) ? o.video : []).filter(v => v && str(v.title, 200)).slice(0, 5).map(v => ({ title: str(v.title, 200),
      url: /^https?:\/\//.test(String(v.url || '')) ? str(v.url, 300) : '',
      link: monLink(v.link),
      notes: (Array.isArray(v.notes) ? v.notes : []).filter(x => x && typeof x === 'object').map(normNote).filter(x => x.text || x.replies.length).slice(0, 6),
      rep: typeof v.rep === 'boolean' ? v.rep : null })),
  };
}
// 리포터 → 구두 광고가 영상 안에 드나: true(하나라도 배정) · false(영상이 없거나 모두 비었음) · null(서버가 모름 — 옛 서버)
/* 부산 상영 경고 (C4b ②-3) — 금 · 토 · 주일에, 그 주일(금 · 토는 다가오는 주일)에 영상 광고가 있는데 상영을 안 골랐으면 그 주일.
   영상 광고가 있는지는 이 기기에서 마지막으로 읽은 광고(cache = rota_ads_v1 모양 { 주일: { at, o } })로만 본다 — 읽은 적 없는 주는 경고하지 않는다(짐작 금지). */
function bsWarnSun(book, today, cache) {
  if (!isYmd(today) || ![5, 6, 0].includes(dowOf(today))) return '';
  const sun = visitSun(today), c = cache && cache[sun], o = c && c.o;
  if (!o || !Array.isArray(o.video) || !o.video.length) return '';
  return showOf(book, sun) ? '' : sun;
}
function adsRep(a) { if (!a.video.length) return false; if (a.video.some(v => v.rep === true)) return true; return a.video.every(v => v.rep === false) ? false : null; }
// opt = { who: '1부 · 2부에 적을 이름(내려간 교역자)', bs: 'same' | 'diff' | 'none' (부산 상영 — 고르기 전이면 '부산 상영 미정', C4a ②-2) }
const ADS_NOGROUP = '(부산 주보에 아직 이 주일 그룹이 없습니다. 부산 주보 담당 교역자와 확인해주세요)';
function adsText(o, opt) {
  const a = normAds(o); if (!a.sun) return ''; opt = opt || {};
  const who = str(opt.who, 120) || '미정', bs = ADS_BS[opt.bs] ? opt.bs : '';
  const L = [mdOf(a.sun) + '(주일) 부산 주일예배 광고', '', '1부: ' + who, '2부: ' + who, ''];
  if (a.video.length) { a.video.forEach(v => L.push('0: (영상) ' + v.title)); L.push(bs ? ADS_BS[bs] : '부산 상영 미정'); }
  else L.push('0: (영상) 없음', '분당 없음 / 부산 없음');
  L.push('');
  // 부산 주보 그룹이 없으면 리포터 줄도 뺀다 — 구두 광고가 무엇인지 모르니 '해야 함' 도 말할 수 없다 (C4a ⑤)
  if (!a.busan.found) { L.push(ADS_NOGROUP); return L.join('\n'); }
  a.busan.spoken.forEach((x, i) => L.push((i + 1) + '. ' + x.title));
  const rep = adsRep(a);
  if (rep === true) L.push('> 모두 영상내 포함', '>> 구두광고 슬라이드 필요없음');
  else if (rep === false) L.push('> 모두 영상내 비포함', '>> 구두광고 및 슬라이드 필요 @');
  else L.push('> 리포터 배정을 읽지 못했습니다 (서버를 다시 올려 주세요)');
  return L.join('\n');
}
// Monday 글 → 조각들 (화면에서 글 · 링크 · 멘션을 따로 그리게)  [{ k: 't', v } | { k: 'a', v: 주소, label } | { k: '@', v }]
//   링크 규칙(C4a ③): 파란 글 + ↗ · 긴 주소(30자 넘음)는 사이트 이름만 · http(s) 만 링크로. 멘션은 앞이 빈칸 · 줄 처음인 '@이름'.
function adsLinkLabel(url) {
  const bare = String(url).replace(/^https?:\/\//i, '').replace(/\/$/, '');
  if (bare.length <= 30) return bare;
  return bare.split(/[/?#]/)[0].replace(/^(www|m)\./i, '');
}
function adsRich(text) {   // ⚠️ 뒤돌아보기 정규식((?<=…))은 옛 아이폰에서 깨진다 — 앞 글자를 함께 잡아 글로 돌린다
  const out = [], s = String(text || ''), re = /(https?:\/\/[^\s<>"]+)|(^|\s)(@[^\s@,.!?:;()\[\]<>"']{1,30})/g;
  const put = (x) => { const l = out[out.length - 1]; if (x.k === 't' && l && l.k === 't') l.v += x.v; else if (x.v) out.push(x); };
  let i = 0, m;
  while ((m = re.exec(s))) {
    put({ k: 't', v: s.slice(i, m.index) });
    if (m[1]) {
      const t = /[.,!?;:)\]'"]+$/.exec(m[1]), v = t ? m[1].slice(0, -t[0].length) : m[1];
      put({ k: 'a', v, label: adsLinkLabel(v) }); if (t) put({ k: 't', v: t[0] });
    } else { put({ k: 't', v: m[2] }); put({ k: '@', v: m[3] }); }
    i = m.index + m[0].length;
  }
  put({ k: 't', v: s.slice(i) });
  return out;
}
// 묶음을 날짜(묶음 머리 날짜)별로 — 위가 가장 오래된 날, 같은 날도 이른 것부터 (HB 11/16: 아래로 갈수록 최신)
function adsByDay(notes) {
  const days = [];
  (notes || []).slice().sort((a, b) => ((a.at + a.tm) > (b.at + b.tm) ? 1 : (a.at + a.tm) < (b.at + b.tm) ? -1 : 0)).forEach(n => {
    const d = days.find(x => x.at === n.at); if (d) d.notes.push(n); else days.push({ at: n.at, notes: [n] });
  });
  return days;
}
/* ---------- 구글 자료 — 부산 예배팀 · 예배위원 시트 읽기 (1121-G G1, HB 11/21) ----------
   HB 가 매달 새 탭(이름 `26년 11월 1117-1` = 해 · 달 · 고친 날-번호)으로 만드는 두 구글 시트를 **읽기만** 한다.
   칸 자리(A1 주소)가 아니라 **글자**('주 일 예 배' · '1부' · '구분' · '금요예배')로 줄 · 열을 찾는다 — 매달 줄이 늘거나 열이 밀려도 깨지지 않게.
   못 찾으면 짐작하지 않고 warn 에 적는다. 칸 '판교중계' = 그 예배는 분당 중계(relay) — 이름으로 읽지 않는다.
   ⛔ 시트에 쓰지 않는다 · 앱 책(book)을 바꾸지 않는다 · R13(분당 예배팀, 서버가 받는 것)과 섞지 않는다.
   ⚠️ 여기 · 시험에는 지어낸 이름만. 읽은 표(성도 이름)는 G1 에서는 화면 메모리에만 — 계정 저장 · 보안 규칙은 G2.
   한 탭을 읽은 모양: { kind, ym, sun:[{ date, svc:'1'|'2'|'3'|'LL', relay, cells:{ 역할: [이름…] } }],
                       fri:[{ date, name:'어웨이크'…, relay, cells }], roles:{ sun:[{ k, label }], fri:[…] }, warn:[글] } */
const GS_SRC = [{ k: 'bteam', name: '부산 예배팀' }, { k: 'bserve', name: '부산 예배위원' }];
// 월간 · 주간 · 부산 일정의 원본 시트 둘 (1225-C, HB 12/25) — 이 화면들은 앱의 책이 원본이라 시트는 **열기만** 한다(읽기 ✗ · 쓰기 ✗ · 책에 넣기 ✗). 주소는 HB 가 한 번 붙여 넣음(gsoParse)
const LN_SRC = [{ k: 'wor', name: '예배 구성' }, { k: 'brot', name: '부산 교역자 로테이션' }];
// 붙여 넣은 글에서 구글 시트 주소 → { wor?, brot? }. 둘을 함께 넣어도 됨: 주소 앞에 적힌 이름으로 가르고, 이름이 없으면 넣은 칸(k)의 것
function gsoParse(text, k) { const o = {}, re = /docs\.google\.com\/spreadsheets\/(?:u\/\d+\/)?d\/([\w-]{20,120})/g, t = String(text || ''); let m, from = 0;
  while ((m = re.exec(t))) { const lab = t.slice(from, m.index), w = /부산|로테이션/.test(lab) ? 'brot' : /예배/.test(lab) ? 'wor' : k; from = re.lastIndex; if (w && !o[w]) o[w] = m[1]; } return o; }
const GS_RELAY = '판교중계';
// 중계 표지 글(⑨-1b 2-1, HB 12/1) — '분당 중계' 는 사람이 아니라 '그 예배는 분당 중계라 이 역할이 필요 없음'. 띄어쓰기 없이 견줌(합친 칸 '분당\n중계' 도).
//   이 글들만 거른다 — 이름을 짐작해 바꾸지 않는다(김분당 · 중계팀 같은 글은 그대로)
const GS_RELAY_WORDS = ['판교중계', '분당중계', '분당', '중계'];
function gsRelayWord(t) { return GS_RELAY_WORDS.includes(gsN(t)); }
// 한 칸 글이 중계 표지뿐인가 — 칸 전체 또는 나눈 조각이 모두 표지 글
function gsRelayCell(t) { const s = String(t == null ? '' : t).trim(); if (!s) return false; if (gsRelayWord(s)) return true;
  const xs = s.split(/[\s,，、·]+/).filter(Boolean); return !!xs.length && xs.every(gsRelayWord); }
const GS_MAX = { rows: 150, cols: 80, names: 8, len: 20, roles: 40 };   // 이상한 시트가 와도 이만큼만 본다
const GS_SVC_NAME = { '1': '1부', '2': '2부', '3': '3부', LL: '라이프라인' };
function gsN(s) { return String(s == null ? '' : s).replace(/\s+/g, ''); }
function gsAt(g, r, c) { const v = (g[r] || [])[c]; return v == null ? '' : String(v).trim(); }
// 탭 이름 → { ym, ver, rank }. 고친 판(MMDD-N)은 없어도 된다. '…의 사본' 처럼 다른 꼴은 null (읽지 않음)
function gsTabInfo(title) {
  // 고친 판은 'MMDD-N' 또는 'YY-MMDD-N'(2026년 1 · 2월 탭이 이 꼴 — 실제 시트 11/21)
  const m = /^\s*(\d{2})\s*년\s*(\d{1,2})\s*월(?:\s+(?:(\d{2})-)?(\d{2})(\d{2})(?:\s*-\s*(\d{1,3}))?)?\s*$/.exec(String(title || ''));
  if (!m || +m[2] < 1 || +m[2] > 12) return null;
  const y = 2000 + +m[1], mo = +m[2], ym = y + '-' + String(mo).padStart(2, '0');
  if (!m[4]) return { ym, ver: '', rank: 0 };
  const vm = +m[4]; let vy = m[3] ? 2000 + +m[3] : y; if (!m[3]) { if (vm - mo > 6) vy--; else if (mo - vm > 6) vy++; }   // 1월 탭을 12월에 만들면(1228-1) 그 해는 앞 해
  return { ym, ver: (m[3] ? m[3] + '-' : '') + m[4] + m[5] + (m[6] ? '-' + m[6] : ''), rank: (vy * 10000 + vm * 100 + +m[5]) * 1000 + (+m[6] || 0) };
}
// 읽을 탭: 이번 달 · 다음 달 하나씩. 같은 달이 여럿이면 **맨 뒤 판** = 고친 날 · 번호가 큰 것.
// 판 이름이 같으면 시트에서 **앞(왼쪽)** 것 — HB 는 새 탭을 맨 앞에 둔다(실제 시트 11/21: '26년 11월 1117-1' 이 첫 탭)
function gsPickTabs(titles, today) {
  const want = [today.slice(0, 7), addMonths(today.slice(0, 7), 1)], best = {};
  (titles || []).forEach((t, i) => { const x = gsTabInfo(t); if (!x || !want.includes(x.ym)) return;
    const b = best[x.ym]; if (!b || x.rank > b.rank) best[x.ym] = { title: String(t), ver: x.ver, rank: x.rank, i }; });
  return want.map(ym => ({ ym, title: best[ym] ? best[ym].title : '', ver: best[ym] ? best[ym].ver : '' }));
}
// 합친 칸 펴기 — 구글은 합친 칸의 글을 왼쪽 위 한 칸에만 준다. merges = 시트 정보의 merges(끝 번호는 안 듦)
function gsFill(values, merges) {
  const g = (Array.isArray(values) ? values : []).slice(0, GS_MAX.rows).map(r => (Array.isArray(r) ? r : []).slice(0, GS_MAX.cols).map(c => (c == null ? '' : String(c))));
  for (const mg of Array.isArray(merges) ? merges : []) {
    const r0 = +mg.startRowIndex || 0, c0 = +mg.startColumnIndex || 0, r1 = Math.min(+mg.endRowIndex || 0, GS_MAX.rows), c1 = Math.min(+mg.endColumnIndex || 0, GS_MAX.cols);
    const v = gsAt(g, r0, c0); if (!v) continue;
    for (let r = r0; r < r1; r++) { while (g.length <= r) g.push([]); for (let c = c0; c < c1; c++) { while (g[r].length < c) g[r].push(''); g[r][c] = v; } }
  }
  return g;
}
// 칸 글 → { date, rest } — 앞머리의 날짜와 뒤에 붙은 글. 해는 탭의 달에서(12월 탭의 '1/3' = 다음 해 1월 3일).
// 특별예배는 칸에 '12/24(수) 8PM 워십나잇' · '12/19 7:30PM 크리스마스 콘서트' 처럼 적는다(실제 2025-12 탭) → rest = '8PM 워십나잇'. 못 읽으면 date ''
function gsDateRest(text, ym) {
  const s = String(text == null ? '' : text).trim(); let y = +ym.slice(0, 4), mo, d, m, rest;
  if ((m = /^(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})(?![\d:])\s*일?\.?(?:\s*\([^)]{1,4}\))?([\s\S]*)$/.exec(s))) { y = +m[1]; mo = +m[2]; d = +m[3]; rest = m[4]; }
  else if ((m = /^(\d{1,2})\s*[/.월]\s*(\d{1,2})(?![\d:])\s*일?(?:\s*\([^)]{1,4}\))?([\s\S]*)$/.exec(s))) { mo = +m[1]; d = +m[2]; rest = m[3]; const tm = +ym.slice(5, 7); if (mo - tm > 6) y--; else if (tm - mo > 6) y++; }
  else return { date: '', rest: '' };
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return { date: '', rest: '' };
  const dt = new Date(Date.UTC(y, mo - 1, d)); if (dt.getUTCMonth() !== mo - 1) return { date: '', rest: '' };   // 2/30 같은 날은 버린다
  return { date: y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0'), rest: String(rest || '').replace(/\s+/g, ' ').trim().slice(0, 40) };
}
function gsDate(text, ym) { return gsDateRest(text, ym).date; }
// 예배 칸 머리 → '1' · '2' · '3' · 'LL' ('2부 예배 (안내: 4층만)' 도 '2')
function gsSvc(text) { const s = gsN(text).replace(/\(.*$/, ''); return /^1부/.test(s) ? '1' : /^2부/.test(s) ? '2' : /^3부/.test(s) ? '3' : /^(라이프라인|LL)/i.test(s) ? 'LL' : ''; }
// 한 칸의 이름들 — 쉼표 · 빈칸 · 줄바꿈으로 나눔. '김가람A' 같은 표시는 그대로 둔다(사람에 억지로 잇지 않음). '판교중계' 는 이름이 아니다
function gsNames(text) { if (gsRelayWord(text)) return []; return String(text == null ? '' : text).split(/[\s,，、·]+/).map(x => x.trim()).filter(x => x && !gsRelayWord(x)).slice(0, GS_MAX.names).map(x => x.slice(0, GS_MAX.len)); }
function gsRoleOf(label) { const t = String(label || '').replace(/\s+/g, ' ').trim(); return { k: gsN(t).replace(/위원$/, ''), label: t.replace(/\s*위원$/, '') }; }
function gsFind(g, pred) { for (let r = 0; r < g.length; r++) for (let c = 0; c < (g[r] || []).length; c++) if (pred(gsN(g[r][c]))) return [r, c]; return null; }
// 역할 줄: from 줄부터 왼쪽 이름 칸(c0)이 빌 때까지. 같은 이름 줄이 또 있으면 '#2' 를 붙여 가른다
function gsRoleRows(g, from, c0, stop) {
  const out = [], seen = {};
  for (let r = from; r < g.length && out.length < GS_MAX.roles; r++) {
    const t = gsAt(g, r, c0); if (!t || (stop && gsN(t) === stop)) break;
    const ro = gsRoleOf(t); seen[ro.k] = (seen[ro.k] || 0) + 1; if (seen[ro.k] > 1) ro.k += '#' + seen[ro.k];
    out.push(Object.assign({ r }, ro));
  }
  return out;
}
function gsCells(g, rows, c) {
  const cells = {}, rl = []; let relay = false;
  for (const ro of rows) { const t = gsAt(g, ro.r, c); if (gsRelayCell(t)) { relay = true; if (!rl.includes(ro.k)) rl.push(ro.k); } const n = gsNames(t); if (n.length) cells[ro.k] = n; }
  return rl.length ? { relay, cells, rl } : { relay, cells };   // rl = 중계 표지가 적힌 역할(시트의 합친 칸) — 없으면 칸을 두지 않음(지문이 예전 그대로)
}
const gsMd = ymd => +ymd.slice(5, 7) + '/' + +ymd.slice(8, 10);
// 부산 예배팀 — 주일 판(날짜 줄 + 1부 · 2부 · 라이프라인 줄 + 역할 줄) · 금요 판(예배 이름 줄 + 날짜 줄 + 역할 줄)
function gsReadTeam(values, merges, ym) {
  const g = gsFill(values, merges), warn = [], out = { kind: 'bteam', ym, sun: [], fri: [], roles: { sun: [], fri: [] }, warn };
  const S = gsFind(g, t => t === '주일예배');
  if (!S) warn.push("'주 일 예 배' 칸을 찾지 못했습니다");
  else {
    const [r0, c0] = S; let sr = -1, dr = -1;
    for (let r = r0; r <= r0 + 4 && sr < 0; r++) for (let c = c0 + 1; c < (g[r] || []).length; c++) if (gsSvc(gsAt(g, r, c))) { sr = r; break; }
    for (let r = sr - 1; r >= r0 && dr < 0; r--) for (let c = c0 + 1; c < (g[r] || []).length; c++) if (gsDate(gsAt(g, r, c), ym)) { dr = r; break; }
    if (sr < 0) warn.push("주일 판에서 '1부 · 2부 · 라이프라인' 줄을 찾지 못했습니다");
    else if (dr < 0) warn.push('주일 판에서 날짜 줄을 찾지 못했습니다');
    else {
      const rows = gsRoleRows(g, sr + 1, c0, '금요예배'); let last = '';
      out.roles.sun = rows.map(x => ({ k: x.k, label: x.label }));
      for (let c = c0 + 1; c < Math.max((g[sr] || []).length, (g[dr] || []).length); c++) {
        const st = gsAt(g, sr, c), dt = gsAt(g, dr, c), sv = gsSvc(st);
        if (!st && !dt) { if (out.sun.length) break; continue; }   // 빈 칸이 나오면 주일 판 끝 — 오른쪽 옆 표(준비물 …)는 그 너머라 안 읽는다
        const d = gsDate(dt, ym) || last; last = d; if (!d) continue;   // 합친 날짜 칸(펴지 못했을 때)은 왼쪽 날짜를 잇는다
        if (!sv) { const w = gsMd(d) + " '" + (st || dt).replace(/\s+/g, ' ') + "' 칸은 읽지 않았습니다 (1부 · 2부 · 라이프라인이 아님)"; if (!warn.includes(w)) warn.push(w); continue; }   // 짐작하지 않고 알린다
        out.sun.push(Object.assign({ date: d, svc: sv }, gsCells(g, rows, c)));
      }
      if (!out.sun.length) warn.push('주일 판에서 예배 칸을 하나도 읽지 못했습니다');
    }
  }
  const F = gsFind(g, t => t === '금요예배');
  if (!F) warn.push("'금 요 예 배' 칸을 찾지 못했습니다");
  else {
    const [r0, c0] = F; let dr = -1;
    for (let r = r0; r <= r0 + 2 && dr < 0; r++) if (gsDate(gsAt(g, r, c0 + 1), ym)) dr = r;
    if (dr < 0) warn.push('금요 판에서 날짜 줄을 찾지 못했습니다');
    else {
      const rows = gsRoleRows(g, dr + 1, c0, '');
      out.roles.fri = rows.map(x => ({ k: x.k, label: x.label }));
      for (let c = c0 + 1; c < (g[dr] || []).length; c++) {
        const x = gsDateRest(gsAt(g, dr, c), ym), name = (dr > r0 ? gsAt(g, r0, c) : '').replace(/\s+/g, ' ') || x.rest; if (!x.date) break;   // 날짜가 끊기면 금요 판 끝(오른쪽 청소 당번 표는 빈 칸 너머)
        out.fri.push(Object.assign({ date: x.date, name }, gsCells(g, rows, c)));   // 금요일이 아닌 날(성탄 전야 · 송구영신)도 그대로 — 이름이 붙어 온다
      }
      // 금요 판 오른쪽의 특별예배 판(1225-D ⑤, 실제 2026-12 탭) — 빈 칸 너머, 역할 이름 줄(첫 역할이 금요 판과 같은 칸)이 다시 나오고 그 옆에 날짜가 있는 칸들. 청소 당번 표는 역할 이름이 없어 안 걸린다
      if (rows.length) for (let c0b = c0 + 2; c0b < (g[dr] || []).length; c0b++) {
        if (gsAt(g, dr, c0b) || gsRoleOf(gsAt(g, dr + 1, c0b)).k !== rows[0].k || !gsDate(gsAt(g, dr, c0b + 1), ym)) continue;
        const rw = gsRoleRows(g, dr + 1, c0b, ''), es = []; let c = c0b + 1;
        for (; c < (g[dr] || []).length; c++) { const x = gsDateRest(gsAt(g, dr, c), ym); if (!x.date) break; es.push(Object.assign({ date: x.date, name: (dr > r0 ? gsAt(g, r0, c) : '') || x.rest }, gsCells(g, rw, c))); }
        gsSpPut(out, es, rw); c0b = c;
      }
    }
  }
  return out;
}
// 부산 예배위원 — 주일 판(주일 · 구분 · 1부 · 2부 · 라이프라인 머리 + 날짜마다 안내 · 헌금 · 봉독 · 광고 줄) · 오른쪽 금요 판('금요예배' 아래 날짜 · 옆에 헌금 · 안내)
function gsReadServe(values, merges, ym) {
  const g = gsFill(values, merges), warn = [], out = { kind: 'bserve', ym, sun: [], fri: [], roles: { sun: [], fri: [] }, warn };
  const H = gsFind(g, t => t === '구분');
  if (!H) warn.push("주일 판에서 '구분' 칸을 찾지 못했습니다");
  else {
    const [rh, cr] = H, row = g[rh] || []; let cd = row.findIndex(x => gsN(x) === '주일'); if (cd < 0) cd = cr - 1;
    const cols = []; for (let c = cr + 1; c < row.length; c++) { const t = gsAt(g, rh, c); if (!t) break; const sv = gsSvc(t);
      if (sv) cols.push({ c, svc: sv }); else warn.push("'" + t.replace(/\s+/g, ' ') + "' 칸은 읽지 않았습니다 (1부 · 2부 · 라이프라인이 아님)"); }
    if (!cols.length) warn.push("주일 판에서 '1부 · 2부 · 라이프라인' 머리를 찾지 못했습니다");
    else {
      const by = {}, order = [], roleSeen = {}; let date = '', blank = 0;
      for (let r = rh + 1; r < g.length; r++) {
        const lab = gsAt(g, r, cr), d = gsDate(gsAt(g, r, cd), ym); if (d) date = d;
        if (!lab) { if (++blank >= 2) break; continue; } blank = 0;
        if (!date) continue;
        const ro = gsRoleOf(lab); if (!roleSeen[ro.k] && Object.keys(roleSeen).length < GS_MAX.roles) { roleSeen[ro.k] = 1; out.roles.sun.push(ro); }
        if (!roleSeen[ro.k]) continue;
        for (const x of cols) { const id = date + '|' + x.svc;
          if (!by[id]) { by[id] = { date, svc: x.svc, relay: false, cells: {} }; order.push(id); }
          const t = gsAt(g, r, x.c); if (gsRelayCell(t)) { const o = by[id]; o.relay = true; o.rl = o.rl || []; if (!o.rl.includes(ro.k)) o.rl.push(ro.k); }
          const n = gsNames(t); if (n.length) by[id].cells[ro.k] = n; }
      }
      out.sun = order.map(id => by[id]);   // 주일이 아닌 날(성탄 12/25)도 시트에 있으면 그대로
      if (!out.sun.length) warn.push('주일 판에서 날짜를 하나도 읽지 못했습니다');
    }
  }
  const F = gsFind(g, t => t === '금요예배');
  if (!F) warn.push("'금요예배' 칸을 찾지 못했습니다");
  else {
    const [rf, cf] = F, cols = [];
    for (let c = cf + 1; c < GS_MAX.cols; c++) {
      const a = gsAt(g, rf, c), lab = a && gsN(a) !== '금요예배' ? a : gsAt(g, rf - 1, c); if (!lab) break;   // 머리(헌금 위원 · 안내 위원)는 '금요예배' 와 같은 줄이나 한 줄 위
      cols.push(Object.assign({ c }, gsRoleOf(lab)));
    }
    out.roles.fri = cols.map(x => ({ k: x.k, label: x.label }));
    if (!cols.length) warn.push("금요 판에서 '헌금 · 안내' 머리를 찾지 못했습니다");
    else { let r = rf + 1; for (; r < g.length; r++) {
      const x = gsDateRest(gsAt(g, r, cf), ym); if (!x.date) break;   // 빈 줄이 나오면 끝(그 아래 안내 글은 안 읽음)
      const cells = {}, rl = []; for (const k of cols) { const t = gsAt(g, r, k.c); if (gsRelayCell(t) && !rl.includes(k.k)) rl.push(k.k); const n = gsNames(t); if (n.length) cells[k.k] = n; }
      out.fri.push(Object.assign({ date: x.date, name: x.rest, relay: !!rl.length, cells }, rl.length ? { rl } : {}));   // '12/24(수) 8PM 워십나잇' → 이름 '8PM 워십나잇'
    }
      // 그 아래 특별예배 줄(1225-D ⑤, 실제 2026-12 탭) — 이름 줄('크리스마스 이브 예배') 바로 아래 날짜 줄, 옆 칸에 역할(안내위원 · 헌금위원) · 그 옆에 이름
      const es = [], rw = [];
      for (; r < g.length; r++) { const t = gsAt(g, r, cf), x = gsDateRest(gsAt(g, r + 1, cf), ym); if (!t || gsDate(t, ym) || !x.date) continue;
        const cells = {}, rl = []; let q = r;
        for (; q < g.length && (q < r + 2 || !gsAt(g, q, cf)); q++) { const lab = gsAt(g, q, cf + 1); if (!lab) { if (q < r + 2) continue; break; }
          const ro = gsRoleOf(lab), tx = gsAt(g, q, cf + 2), n = gsNames(tx); if (!rw.some(y => y.k === ro.k)) rw.push(ro); if (gsRelayCell(tx) && !rl.includes(ro.k)) rl.push(ro.k); if (n.length) cells[ro.k] = n; }
        es.push(Object.assign({ date: x.date, name: t, relay: !!rl.length, cells }, rl.length ? { rl } : {})); r = q - 1; }
      gsSpPut(out, es, rw); }
  }
  return out;
}
/* 특별예배(1225-D ⑤, HB 12/25 '시트의 성탄 예배 섬김이 카드에 없음') — 성탄 전야 · 성탄 · 송구영신처럼 금요 · 주일 판 밖에 따로 적힌 예배 = 세 번째 갈래 'sp'(있을 때만 둔다 — 없는 달은 사본 지문이 예전 그대로).
   시트의 날짜 칸은 틀릴 수 있다(실제: '크리스마스 오전예배 (금)' 의 날짜가 12/31). 이름표의 요일 · 해마다 같은 날(이브 12/24 · 성탄 12/25 · 송구영신 12/31)로 셋을 견주어:
     요일이 날짜와 맞으면 그대로 · 날짜만 어긋나고 이름의 날이 요일과 맞으면 그 날로 읽고 알림 · 그 밖에 서로 어긋나면 **붙이지 않고** 알림(구글 자료 판 '확인해 주세요') — 다른 날 사람을 조용히 붙이지 않는다 */
const GS_SP_DAYS = [[/이브|전야/, '12-24'], [/송구영신/, '12-31'], [/성탄|크리스마스/, '12-25']];
function gsSpName(t) { let dow = -1; const n = String(t || '').replace(/\(\s*([일월화수목금토])(?:요일)?(?=[\s)])[^)]*\)/, (_, d) => { dow = '일월화수목금토'.indexOf(d); return ' '; }).replace(/\s+/g, ' ').trim(); return { name: n.slice(0, 40), dow }; }
function gsSpDate(title, date) {
  const { name, dow } = gsSpName(title), f = GS_SP_DAYS.find(x => x[0].test(name)), fx = f ? date.slice(0, 4) + '-' + f[1] : '', W = '일월화수목금토', q = "'" + name + "' ";
  const other = fx && fx !== date && GS_SP_DAYS.some(x => x[1] === date.slice(5));   // 날짜가 다른 특별예배의 날(성탄 예배에 12/31)
  if (dow < 0 ? !other : dowOf(date) === dow && !other) return { name, date, warn: '' };
  if (dow >= 0 && fx && dowOf(fx) === dow) return { name, date: fx, warn: q + '시트 날짜 ' + gsMd(date) + '(' + W[dowOf(date)] + ') 를 ' + gsMd(fx) + '(' + W[dow] + ') 로 읽었습니다' };
  return { name, date: '', warn: q + '날짜 ' + gsMd(date) + ' 와 이름이 맞지 않아 붙이지 않았습니다' };
}
function gsSpPut(out, es, rows) {
  const ok = []; for (const e of es) { const x = gsSpDate(e.name, e.date); if (x.warn) out.warn.push(x.warn); if (x.date) ok.push(Object.assign({}, e, { date: x.date, name: x.name })); }
  if (!ok.length) return; out.sp = (out.sp || []).concat(ok); out.roles.sp = out.roles.sp || [];
  for (const ro of rows) if (!out.roles.sp.some(y => y.k === ro.k)) out.roles.sp.push({ k: ro.k, label: ro.label });
}
const GS_SIDES = ['sun', 'fri', 'sp'], GS_SORD = { sp: 0, fri: 1, sun: 2 };   // 같은 날이면 특별 → 금요 → 주일
const gsSpKey = n => gsN(n).replace(/예배|중계|[()·.,]/g, '');   // 이름 견주기 — '크리스마스 이브 예배 중계' = '크리스마스 이브예배'
function gsRead(kind, values, merges, ym) { return kind === 'bserve' ? gsReadServe(values, merges, ym) : gsReadTeam(values, merges, ym); }
// 두 달 판을 하나로 — 같은 날 · 같은 예배가 두 판에 있으면 그 날의 달 판이 이긴다. 날짜순(같은 날은 1부 · 2부 · 3부 · LL)
function gsJoin(parts) {
  const seen = {}, out = { sun: [], fri: [], roles: { sun: [], fri: [] } };
  for (const p of parts || []) { if (!p) continue;
    for (const side of GS_SIDES) { if (side === 'sp' && !(p.sp || []).length) continue; if (!out.roles[side]) out.roles[side] = [];
      for (const ro of (p.roles && p.roles[side]) || []) if (!out.roles[side].some(x => x.k === ro.k)) out.roles[side].push({ k: ro.k, label: ro.label });
      for (const e of p[side] || []) { const id = side + '|' + e.date + '|' + (side === 'sp' ? gsSpKey(e.name) : e.svc || ''), own = e.date.slice(0, 7) === p.ym, prev = seen[id];
        if (prev && (prev.own || !own)) continue; seen[id] = { own, e }; } } }
  const ownSp = new Set(Object.keys(seen).filter(id => /^sp/.test(id) && seen[id].own).map(id => seen[id].e.date));   // 특별예배는 이름이 조금 달라도 그 날의 달 판 것만
  for (const id of Object.keys(seen).sort()) { const x = seen[id], k = id.split('|')[0]; if (k === 'sp' && !x.own && ownSp.has(x.e.date)) continue; (out[k] = out[k] || []).push(x.e); }
  return out;
}
// 한 줄 요약: '주일 5 · 금요 4 · 특별 3' (주일은 날짜 수)
function gsCount(j) { const s = new Set(((j && j.sun) || []).map(e => e.date)).size, f = ((j && j.fri) || []).length, p = ((j && j.sp) || []).length; return [s ? '주일 ' + s : '', f ? '금요 ' + f : '', p ? '특별 ' + p : ''].filter(Boolean).join(' · ') || '읽은 날이 없습니다'; }
// 한 예배(주일 칸 · 금요 칸)를 글 한 줄로: '예배 인도 가람 · 싱어1 나래' — 중계면 '분당 중계' 를 앞에
function gsLine(e, roles) {
  const parts = []; if (e.relay) parts.push('분당 중계');
  for (const ro of roles || []) { const n = (e.cells || {})[ro.k]; if (n && n.length) parts.push(ro.label + ' ' + n.join(' ')); }
  return parts.join(' · ');
}
// 미리보기(?demo=1) · 시험용 — 실제 시트와 같은 꼴(합친 칸 · 오른쪽 옆 표 · 빈 줄)의 지어낸 탭. 이름은 모두 지어낸 것
function gsDemo(kind, ym) {
  const suns = monthSundays(ym), fris = [0, 1, 2, 3, 4].map(w => addDays(ym + '-01', (5 - dowOf(ym + '-01') + 7) % 7 + w * 7)).filter(d => d.slice(0, 7) === ym);   // 그 달 금요일 전부
  const N = ['가람', '나래', '다온', '라온', '마루', '바다', '사랑', '아라', '자람', '차오', '하늘', '한별'], pick = i => '김' + N[i % N.length];
  const md = d => +d.slice(5, 7) + '/' + +d.slice(8, 10), v = [], mg = [];
  const set = (r, c, x) => { while (v.length <= r) v.push([]); while (v[r].length < c) v[r].push(''); v[r][c] = x; };
  const merge = (r0, c0, r1, c1) => mg.push({ startRowIndex: r0, endRowIndex: r1, startColumnIndex: c0, endColumnIndex: c1 });
  if (kind === 'bteam') {
    const R = ['예배 인도', '싱어1', '싱어2', '메인 건반', '드럼', '조명', '음향 & 중계', '자막', '봉독', '교역자', '토요모임'];
    set(0, 1, '최종'); set(2, 1, '주  일  예  배'); set(3, 1, ym.replace('-', '.')); merge(3, 1, 5, 2);
    suns.forEach((s, w) => { const c = 2 + w * 3; set(3, c, md(s)); merge(3, c, 4, c + 3); ['1부', '2부', '라이프라인'].forEach((x, k) => set(4, c + k, x));
      R.forEach((ro, i) => { const r = 5 + i; set(r, 1, ro);
        if (i <= 4) { set(r, c + 1, pick(w + i)); if (w % 2) set(r, c + 2, pick(w + i + 3)); }
        if (ro === '조명' || ro === '음향 & 중계') { set(r, c, pick(w + 7)); set(r, c + 1, pick(w + 8)); }
        if (ro === '자막') { set(r, c, pick(9)); set(r, c + 1, pick(9)); }
        if (ro === '봉독') set(r, c + 1, pick(w + 2));
        if (ro === '교역자') set(r, c + 1, '박목사' + (w + 1));
        if (ro === '토요모임') set(r, c + 1, '기도회, 곡연습'); });
      set(5, c, GS_RELAY); merge(5, c, 10, c + 1);
      if (!(w % 2)) { set(5, c + 2, GS_RELAY); merge(5, c + 2, 10, c + 3); } });
    set(4, 2 + suns.length * 3 + 8, '어쿠스틱'); set(3, 2 + suns.length * 3 + 8, '예배 인도');   // 오른쪽 준비물 표(읽지 않음)
    const fr = 5 + R.length + 1, FN = ['어웨이크', '리바이브드', '인카운터', '워십나잇', ''];
    set(fr, 1, '금 요 예 배'); fris.forEach((d, i) => { const c = 2 + i; set(fr, c, i === fris.length - 1 ? '워십나잇' : FN[i]); set(fr + 1, c, md(d));
      R.slice(0, 8).forEach((ro, k) => { set(fr + 2 + k, 1, ro); if (i % 3 === 0 && k < 5) { if (k === 0) { set(fr + 2, c, GS_RELAY); merge(fr + 2, c, fr + 7, c + 1); } } else if (k !== 7) set(fr + 2 + k, c, pick(i + k + 1)); }); });
    if (/-12$/.test(ym)) { const c = 2 + fris.length; R.slice(0, 8).forEach((ro, k) => set(fr + 2 + k, c, ro));   // 금요 판 오른쪽 특별예배 판(1225-D ⑤ — 실제 2026-12 탭과 같은 꼴)
      [['크리스마스\n이브예배', '24', ' 저녁'], ['크리스마스\n오전예배', '25', ''], ['송구영신', '31', '']].forEach(([n, d, t], i) => { const x = c + 1 + i, y = ym + '-' + d; set(fr, x, n + ' (' + '일월화수목금토'[dowOf(y)] + t + ')'); set(fr + 1, x, md(y));
        if (i === 1) { set(fr + 2, x, GS_RELAY); merge(fr + 2, x, fr + 7, x + 1); set(fr + 8, x, pick(8)); } else R.slice(0, 8).forEach((ro, k) => set(fr + 2 + k, x, pick(i * 3 + k))); }); }
    set(fr, 2 + fris.length + 4, '예배팀 청소(토요일)'); set(fr + 1, 2 + fris.length + 5, md(addDays(fris[0], 1)));   // 오른쪽 청소 당번 표(읽지 않음)
  } else {
    set(1, 1, ym.slice(0, 4) + '년 ' + +ym.slice(5) + '월 예배 위원_부산 캠퍼스'); merge(1, 1, 2, 8);
    ['주일', '구분', '1부 예배', '2부 예배\n(안내: 4층만)', '라이프라인 예배'].forEach((x, k) => set(3, 1 + k, x));
    set(3, 8, '헌금 위원'); set(3, 9, '안내 위원'); set(4, 7, '금요예배');
    suns.forEach((s, w) => { const r = 4 + w * 4; set(r, 1, md(s)); merge(r, 1, r + 4, 2);
      ['안내위원', '헌금위원', '봉독위원', '광고위원'].forEach((ro, k) => { set(r + k, 2, ro);
        if (k === 0) { set(r, 4, pick(w)); set(r, 5, pick(w + 1)); }
        if (k === 1) { set(r + 1, 3, pick(w + 2)); set(r + 1, 4, pick(w + 3) + ' ' + pick(w + 4)); set(r + 1, 5, pick(w + 5)); }
        if (k === 2) set(r + 2, 4, pick(w + 6));
        if (k === 3) { set(r + 3, 3, '박목사' + (w + 1)); set(r + 3, 4, '박목사' + (w + 1)); } }); });
    fris.forEach((d, i) => { set(5 + i, 7, md(d)); set(5 + i, 8, pick(i + 2) + (i === 1 ? ', ' + pick(i + 6) : '')); if (i > 1) set(5 + i, 9, pick(i + 4)); });
    if (/-12$/.test(ym)) [['크리스마스 이브 예배', '24'], ['크리스마스 \n전 성도 연합예배', '25'], ['송구영신 예배', '31']].forEach(([n, d], i) => { const r = 6 + fris.length + i * 2;   // 금요 줄 아래 특별예배(1225-D ⑤)
      set(r, 7, n); set(r, 8, '안내위원'); set(r, 9, pick(i * 2 + 1)); set(r + 1, 7, md(ym + '-' + d)); set(r + 1, 8, '헌금위원'); set(r + 1, 9, pick(i + 5) + ', ' + pick(i + 9)); });
    for (let i = 0; i < 6; i++) set(4 + i, 11, pick(i));   // 맨 오른쪽 이름 줄(읽지 않음)
  }
  return { title: (ym.slice(2, 4)) + '년 ' + +ym.slice(5) + '월 ' + ym.slice(5) + '01-1', values: v, merges: mg };
}
/* ---- 계정에 두기 (1121-G G2, HB 결정 ① 가 · ② 가 · 11/21) ----
   읽은 표는 rota/{HB uid}/gs/{bteam|bserve} 한 장씩 — HB 가 쓰고 팀 교역자는 읽기만(보안 규칙 gs).
   고른 파일(id · 이름)은 rota/{HB uid}/gs/src — HB 만 읽는다. 교역자의 원본 열기 단추 재료(id · 탭 번호)는 gs/link(1225-B, HB 12/25 '교역자도 보이게').
   ⚠️ 시트의 '사본' 이다: 시트가 바뀌면 다음 읽기에서 통째로 바꿔 끼운다. 책(book)과 섞지 않고 absorb 도 읽지 않는다.
   ⚠️ 견줄 때 계정 문서를 JSON.stringify 차례로 견주지 말 것(1117-F) — 쓸 때 만든 지문(h)끼리만 견준다. */
const GS_READ_V = 2;   // 읽는 규칙의 판(1225-D ⑤ 특별예배 = 2) — 사본에 적어 두고, 더 옛 규칙으로 읽은 사본은 한 시간을 기다리지 않고 다시 읽는다(gsOld). 지문(h) 밖
const GS_DOC_V = 1, GS_ENTRY_MAX = 400, GS_STALE_MS = 60 * 60 * 1000;
// 칸 이름 차례와 상관없는 글 — 지문용
function gsCanon(x) {
  if (Array.isArray(x)) return '[' + x.map(gsCanon).join(',') + ']';
  if (x && typeof x === 'object') return '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + gsCanon(x[k])).join(',') + '}';
  return JSON.stringify(x === undefined ? null : x);
}
function gsHash(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8) + '-' + str.length.toString(36); }
const gsStr = (x, n) => String(x == null ? '' : x).slice(0, n || GS_MAX.len);
function gsYmdOk(d) { return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d); }
// 한 예배 칸 다듬기 — 계정에서 온 것도 · 올릴 것도 같은 꼴로(모르는 칸 · 긴 글 · 틀린 날짜는 버림)
function gsEntry(e, side) {
  if (!e || typeof e !== 'object' || !gsYmdOk(e.date)) return null;
  const cells = {}, rl = []; let nk = 0;
  for (const k of Array.isArray(e.rl) ? e.rl : []) if (typeof k === 'string' && k && rl.length < GS_MAX.roles && !rl.includes(gsStr(k, 40))) rl.push(gsStr(k, 40));
  for (const k of Object.keys(e.cells && typeof e.cells === 'object' ? e.cells : {})) {
    if (nk >= GS_MAX.roles) break; const v = e.cells[k]; if (!Array.isArray(v)) continue;
    const all = v.filter(x => typeof x === 'string' && x.trim());
    // 예전 판이 이름으로 읽어 둔 중계 표지('분당' · '중계')는 걸러 그 역할을 중계로(⑨-1b 2-1) — 계정의 옛 사본도 화면에서 바로 맞게
    const n = all.filter(x => !gsRelayWord(x)).slice(0, GS_MAX.names).map(x => gsStr(x.trim()));
    if (!n.length) { if (all.length && rl.length < GS_MAX.roles && !rl.includes(gsStr(k, 40))) rl.push(gsStr(k, 40)); continue; }
    cells[gsStr(k, 40)] = n; nk++;
  }
  const o = { date: e.date, relay: e.relay === true || rl.length > 0, cells }; if (rl.length) o.rl = rl;
  if (side === 'sun') { if (!GS_SVC_NAME[e.svc]) return null; o.svc = e.svc; } else o.name = gsStr(e.name, 40);
  return o;
}
const gsDisp = t => String(t == null ? '' : t).replace(/봉독/g, '합독');   // 봉독 → 합독 (1212 HB) — 시트에는 아직 '봉독' 이 적혀 있어 화면 글만 바꾼다(열쇠 · 찾는 글은 그대로)
function gsRoles(list) { return (Array.isArray(list) ? list : []).filter(r => r && typeof r.k === 'string' && r.k).slice(0, GS_MAX.roles).map(r => ({ k: gsStr(r.k, 40), label: gsDisp(gsStr(r.label || r.k, 40)) })); }
// 한 시트를 읽은 것(gsReadOne 결과) → 계정에 둘 문서. n = 예배 칸 수, h = 내용 지문(읽은 때 at 은 빼고)
function gsPack(res, at) {
  const j = (res && res.joined) || {}, body = {
    tabs: ((res && res.tabs) || []).filter(t => t && /^\d{4}-\d{2}$/.test(t.ym)).slice(0, 4).map(t => ({ ym: t.ym, title: gsStr(t.title, 60), ver: gsStr(t.ver, 20) })),
    sun: (j.sun || []).map(e => gsEntry(e, 'sun')).filter(Boolean).slice(0, GS_ENTRY_MAX),
    fri: (j.fri || []).map(e => gsEntry(e, 'fri')).filter(Boolean).slice(0, GS_ENTRY_MAX),
    roles: { sun: gsRoles(j.roles && j.roles.sun), fri: gsRoles(j.roles && j.roles.fri) },
    warn: ((res && res.parts) || []).flatMap(p => (p.warn || []).map(w => gsStr((p.tab ? p.tab + ' — ' : '') + w, 200))).slice(0, 30),
  };
  const sp = (j.sp || []).map(e => gsEntry(e, 'sp')).filter(Boolean).slice(0, GS_ENTRY_MAX); if (sp.length) { body.sp = sp; body.roles.sp = gsRoles(j.roles && j.roles.sp); }   // 있을 때만 — 없는 달의 지문은 예전 그대로
  return Object.assign({ v: GS_DOC_V, rv: GS_READ_V, at: +at || 0, n: body.sun.length + body.fri.length + sp.length, h: gsHash(gsCanon(body)) }, body);
}
// 계정에서 온 문서 → { tabs, joined, warn, at, n, h } (모양이 틀리면 null — 화면은 '아직 없음' 으로)
function gsUnpack(d) {
  if (!d || typeof d !== 'object' || d.v !== GS_DOC_V || typeof d.h !== 'string') return null;
  const p = gsPack({ tabs: d.tabs, joined: { sun: d.sun, fri: d.fri, sp: d.sp, roles: d.roles }, parts: [] }, d.at);
  return { tabs: p.tabs, joined: Object.assign({ sun: p.sun, fri: p.fri, roles: p.roles }, p.sp ? { sp: p.sp } : {}), rv: +d.rv || 0, warn: (Array.isArray(d.warn) ? d.warn : []).filter(x => typeof x === 'string').slice(0, 30), at: +d.at || 0, n: p.n, h: d.h };
}
// 달마다 예배 칸 수
function gsPerYm(x) { const o = {}; for (const side of GS_SIDES) for (const e of ((x && (x.joined || x)) || {})[side] || []) { const ym = e.date.slice(0, 7); o[ym] = (o[ym] || 0) + 1; } return o; }
// 올릴까? prev = 계정의 것(gsUnpack), next = gsPack. force = HB 가 '그래도 올리기' 를 눌렀을 때.
// 시트 사본이라 지워져도 시트에는 남지만, 잘못 읽은 한 번이 교역자 화면을 비우지 않게 큰 줄어듦은 사람에게 묻는다(외부 자료로 지우기엔 상한 — CLAUDE.md)
function gsSaveCheck(prev, next, force) {
  if (!next) return { ok: false, why: '' };
  if (prev && prev.h === next.h) return { ok: false, same: true, why: '' };
  if (force) return { ok: true };
  if (!next.n && prev && prev.n) return { ok: false, why: '이번에 읽은 날이 하나도 없어\n계정의 지난 표를 그대로 두었습니다' };
  const a = gsPerYm(prev), b = gsPerYm(next);
  for (const ym of Object.keys(a)) if (b[ym] !== undefined && b[ym] * 2 < a[ym]) return { ok: false, why: `${+ym.slice(5)}월 칸이 ${a[ym]} → ${b[ym]} 으로 절반 넘게 줄어\n계정의 지난 표를 그대로 두었습니다` };
  return { ok: true };
}
// 고른 파일 — { bteam:{id,name}, bserve:{id,name}, at } + 사역 자료 문서 · 시트(MT_SRC — mtl · minfo · myouth · mnewf, 1130 ⑨-1) + 열기만 하는 원본(LN_SRC — wor · brot, 1225-C). id 는 구글 파일 id 꼴만
function gsSrcNorm(d) {
  const o = { at: (d && +d.at) || 0 };
  for (const x of GS_SRC.concat(MT_SRC, LN_SRC)) { const f = d && d[x.k]; if (f && typeof f.id === 'string' && /^[\w-]{1,120}$/.test(f.id)) o[x.k] = { id: f.id, name: gsStr(f.name || x.name, 80) }; }
  return o;
}
// 이 기기 · 계정 중 나중 것 (같으면 이 기기)
function gsSrcPick(local, cloud) { const a = gsSrcNorm(local), b = gsSrcNorm(cloud); return b.at > a.at ? b : a; }
// 다시 읽을 때인가 — 계정 표가 없거나 한 시간 넘었으면
function gsOld(doc) { return !!doc && (doc.rv || 0) < GS_READ_V; }
function gsStale(doc, now) { return !doc || !(doc.at > 0) || now - doc.at > GS_STALE_MS; }
/* ---- 화면에 보이기 (1121-G G3 · G3b, HB 11/21) ----
   계정의 표 둘(gsUnpack 꼴 — 또는 joined 만)을 읽어 화면이 그릴 모양으로만 바꾼다. 책(book)은 보지도 고치지도 않는다.
   '부산 주' = 월 ~ 주일, visitSun(날짜) 이 그 주일인 날들 — 금요예배(금) · 성탄 전야(수 · 목)가 그 주일 부산 일정에 붙는다. */
const GS_ORD = ['2', '1', 'LL', '3'];   // 부산은 2부가 본 예배 — 먼저
const GS_NOCOUNT = ['토요모임'];   // 사람이 아니라 할 일(기도회 · 곡연습)이 적히는 줄 — 횟수 · 내 일정에 안 넣음
const gsJ = d => (d && (d.joined || d)) || null;
const gsRk = k => String(k || '').replace(/#\d+$/, '');   // 같은 이름 두 번째 줄('싱어#2')의 뿌리
// 한 주 예배 차례 = 시간 차례(HB 11/23): 날짜 → 같은 날은 금요 칸 먼저 → 주일은 1부 · 2부 · 3부 · 라이프라인 (수 → 금 → 주일). 본 예배(2부) 고르기는 gsMain 이 따로
const GS_TIME = ['1', '2', '3', 'LL'];
function gsSvcOrd(a, b) { return (a.date < b.date ? -1 : a.date > b.date ? 1 : 0) || GS_SORD[a.side] - GS_SORD[b.side] || GS_TIME.indexOf(a.svc) - GS_TIME.indexOf(b.svc); }
// 한 부산 주의 예배들 — 예배팀 · 예배위원을 예배마다 나란히. [{ id, side, date, svc, name, label, relay, team:{cells}|null, serve:{cells}|null, rl:{ team:[역할], serve:[역할] } }]
//   rl = 중계 표지가 적힌 역할(⑨-1b 2-1 — 그 역할은 분당 중계라 필요 없음)
function gsWeek(team, serve, sun) {
  const list = [], at = {};
  for (const [src, d] of [['team', team], ['serve', serve]]) { const j = gsJ(d); if (!j) continue;
    for (const side of ['sun', 'fri']) for (const e of j[side] || []) { if (!e || !e.date || visitSun(e.date) !== sun) continue;
      const id = side + '|' + e.date + '|' + (side === 'sun' ? e.svc : '');
      let x = at[id]; if (!x) { x = at[id] = { id, side, date: e.date, svc: side === 'sun' ? e.svc : '', name: '', relay: false, team: null, serve: null, rl: { team: [], serve: [] } }; list.push(x); }
      x[src] = e.cells || {}; x.rl[src] = Array.isArray(e.rl) ? e.rl.slice() : []; if (e.relay) x.relay = true; if (side === 'fri' && !x.name && e.name) x.name = e.name; } }
  // 특별예배(1225-D ⑤) — 두 시트의 예배 이름이 달라서(예배팀 '크리스마스 오전예배' · 예배위원 '전 성도 연합예배') 날짜로 짝짓는다: 이름이 같은 것끼리 먼저 · 그 날 남은 것이 하나씩이면 짝 · 아니면 따로
  const sp = d => ((gsJ(d) || {}).sp || []).filter(e => e && e.date && visitSun(e.date) === sun), T = sp(team), V = sp(serve), used = new Set();
  const add = (t, v) => { const e = t || v, rl = x => (x && Array.isArray(x.rl) ? x.rl.slice() : []); list.push({ id: 'sp|' + e.date + '|' + gsSpKey(e.name), side: 'sp', date: e.date, svc: '', name: e.name, names: [t && t.name, v && v.name].filter(Boolean), relay: !!((t && t.relay) || (v && v.relay)), team: t ? t.cells || {} : null, serve: v ? v.cells || {} : null, rl: { team: rl(t), serve: rl(v) } }); };
  const mate = T.map(t => { const v = V.find(y => !used.has(y) && y.date === t.date && gsSpKey(y.name) === gsSpKey(t.name)); if (v) used.add(v); return v || null; });
  T.forEach((t, i) => { let v = mate[i]; if (!v) { const a = V.filter(y => y.date === t.date && !used.has(y)), b = T.filter((y, j) => y.date === t.date && !mate[j]); if (a.length === 1 && b.length === 1) { v = a[0]; used.add(v); } } add(t, v); });
  V.forEach(v => { if (!used.has(v)) add(null, v); });
  list.sort(gsSvcOrd);
  for (const x of list) x.label = x.side === 'sp' ? x.name || '특별 ' + gsMd(x.date) : x.side === 'sun' ? (x.date === sun ? '' : gsMd(x.date) + ' ') + GS_SVC_NAME[x.svc] : (x.name || '금요 ' + gsMd(x.date));
  return list;
}
// 처음 고를 예배 — 그 주일 2부, 없으면 그 주일의 중계 아닌 예배, 없으면 맨 앞
function gsMain(wk, sun) { return wk.find(x => x.date === sun && x.svc === '2' && !x.relay) || wk.find(x => x.date === sun && x.side === 'sun' && !x.relay) || wk[0] || null; }
// 카드에 붙일 한 줄: '예배 인도 가람 · 봉독 나래' (그 주일 본 예배 기준). 읽은 것이 없으면 ''
function gsSum(team, serve, sun) {
  const m = gsMain(gsWeek(team, serve, sun), sun); if (!m || m.side !== 'sun') return '';
  const t = m.team || {}, s = m.serve || {}, lead = t['예배인도'], read = s['봉독'] || t['봉독'] || s['합독'] || t['합독'], out = [];
  if (m.relay) out.push('분당 중계'); if (lead && lead.length) out.push('예배 인도 ' + lead.join(' ')); if (read && read.length) out.push('합독 ' + read.join(' '));
  return out.join(' · ');
}
/* 앱의 특별예배(부산 일정에 더한 예배 evs) ↔ 시트의 예배(1225-D ⑤) — 그 날짜 것끼리만. 이름이 같거나 한쪽이 다른 쪽을 품으면 짝(두 시트 이름 어느 것이든 · 짝이 하나일 때만) →
   남은 앱 예배가 하나이고 남은 시트 특별예배도 하나면 짝. 그 밖은 null(짐작하지 않음). 금요 판에 적힌 예배(성탄 워십나잇)는 이름으로만 */
function gsEvMap(evs, wk) {
  const out = (evs || []).map(() => null), used = new Set(), c = x => wk.filter(y => y.side !== 'sun' && y.date === x.d && !used.has(y));
  const eq = (a, b) => a && a === b, inc = (a, b) => a.length > 1 && b.length > 1 && (a.includes(b) || b.includes(a)), ks = y => (y.names || [y.name]).map(gsSpKey);
  for (const f of [eq, inc]) evs.forEach((e, i) => { if (out[i]) return; const k = gsSpKey(e.n), m = c(e).filter(y => ks(y).some(z => f(k, z)));
    if (m.length === 1 && !evs.some((o, j) => j !== i && !out[j] && o.d === e.d && ks(m[0]).some(z => f(gsSpKey(o.n), z)))) { out[i] = m[0]; used.add(m[0]); } });
  evs.forEach((e, i) => { if (out[i]) return; const m = c(e).filter(y => y.side === 'sp'); if (m.length === 1 && evs.filter((o, j) => !out[j] && o.d === e.d).length === 1) { out[i] = m[0]; used.add(m[0]); } });
  return out;
}
// 부산 일정 하나에 붙일 특별예배 줄 — [{ id, sun, label, text }] 시간 차례. 그 일정에 더한 예배와 짝이 된 것 + 머무는 날의 시트 특별예배(그 날 예배를 더해 둔 다른 일정이 있으면 그쪽 몫)
function gsSpecLines(book, v, team, serve) {
  const evs = (v.evs || []).filter(e => e && gsYmdOk(e.d)), days = [...new Set(evs.map(e => e.d).concat(stayDates(v)))].sort(), out = [];
  for (const d of days) { const wk = gsWeek(team, serve, visitSun(d)).filter(x => x.date === d && x.side !== 'sun'), mine = evs.filter(e => e.d === d); if (!wk.length) continue;
    const m = gsEvMap(mine, wk), els = !mine.length && live(book.visits || []).some(o => o.id !== v.id && (o.evs || []).some(e => e && e.d === d));
    wk.filter(x => m.includes(x) || (x.side === 'sp' && !els)).forEach(x => out.push({ id: x.id, sun: visitSun(d), label: x.label, text: gsSpText(x) })); }
  return out;
}
// 특별예배 한 줄 글 — '분당 중계 · 예배 인도 가람 · 안내 나래 · 헌금 다온 외 2' (인도가 분당이면 음향도). 다 비었으면 '아직 비어 있음'
function gsSpText(x) {
  const b = gsBriefParts(x), has = b.parts.some(p => p.role === '예배 인도'), want = ['예배 인도', '합독', '안내', '헌금'].concat(has ? [] : ['음향']);
  const ps = GS_BRIEF.map(g => b.parts.find(p => p.role === g[0])).filter(p => p && want.includes(p.role));
  return (x.relay ? ['분당 중계'] : []).concat(ps.map(p => p.role + ' ' + (p.names.length > 3 ? p.names.slice(0, 2).join(' ') + ' 외 ' + (p.names.length - 2) : p.names.join(' ')))).join(' · ') || '아직 비어 있음';
}
// 한 사람의 이름 열쇠(이름 + 다른 이름, 띄어쓰기 없이) — 다른 사람과 같은 열쇠는 뺀다(같은 이름 둘은 억지로 잇지 않음)
function gsKeys(book, pid) {
  const ps = live(book.people), p = ps.find(x => x.id === pid); if (!p) return [];
  const ks = x => [x.name].concat(x.alias || []).map(gsN).filter(Boolean), other = new Set(ps.filter(x => x.id !== pid).flatMap(ks));
  return [...new Set(ks(p))].filter(k => !other.has(k));
}
// 내 일정 — from ~ to 에 시트에서 내 이름이 든 자리. 날마다 [{ date, sun, items:[{ whats:['1부','2부'], roles:['광고'] }] }]
//   '교역자' 줄은 뺀다(부산 일정 줄이 이미 말함) · 토요모임도 뺀다. 같은 역할 묶음의 예배는 한 줄로 모은다
function gsMine(team, serve, keys, from, to) {
  const ks = new Set((keys || []).map(gsN).filter(Boolean)), by = {}; if (!ks.size) return [];
  for (const d of [team, serve]) { const j = gsJ(d); if (!j) continue;
    for (const side of GS_SIDES) { const lab = {}; for (const r of (j.roles || {})[side] || []) lab[r.k] = gsDisp(r.label);
      for (const e of j[side] || []) { if (!e || e.date < from || e.date > to) continue;
        const what = side === 'sun' ? GS_SVC_NAME[e.svc] : (e.name || (side === 'sp' ? '특별' : '금요'));
        for (const k of Object.keys(e.cells || {})) { const rk = gsRk(k); if (rk === '교역자' || GS_NOCOUNT.includes(rk)) continue;
          if (!(e.cells[k] || []).some(n => ks.has(gsN(n)))) continue;
          const w = (by[e.date] = by[e.date] || { order: [], roles: {} }), rl = String(lab[k] || rk).replace(/#\d+$/, ''); if (!w.roles[what]) { w.roles[what] = []; w.order.push({ what, side, svc: e.svc || '' }); }
          if (!w.roles[what].includes(rl)) w.roles[what].push(rl); } } } }
  return Object.keys(by).sort().map(date => { const w = by[date], items = [];
    w.order.sort((a, b) => GS_SORD[a.side] - GS_SORD[b.side] || GS_ORD.indexOf(a.svc) - GS_ORD.indexOf(b.svc));
    for (const o of w.order) { const key = w.roles[o.what].join('|'), it = items.find(x => x.key === key); if (it) it.whats.push(o.what); else items.push({ key, whats: [o.what], roles: w.roles[o.what] }); }
    return { date, sun: visitSun(date), items: items.map(x => ({ whats: x.whats, roles: x.roles })) }; });
}
// 한 부산 주의 '사람별' (1123-B B1, HB 11/23) — 예배 순서 판의 두 번째 알약. 그 주 예배팀 · 예배위원에 적힌 분을 이름순으로,
//   한 분이 맡은 것을 한 줄로: [{ name, n, parts:[{ whats:['2부','1부'], roles:['헌금'] }] }]. 같은 역할 묶음의 예배는 모은다(gsMine 과 같은 결).
//   토요모임(할 일이 적히는 줄)은 뺀다 · 예배팀 봉독 = 예배위원 봉독은 한 번 · 이름은 띄어쓰기 없이 같으면 한 분(글자는 처음 본 그대로)
function gsWeekPeople(team, serve, sun) {
  const wk = gsWeek(team, serve, sun), P = {}, labOf = {};
  for (const [src, d] of [['team', team], ['serve', serve]]) { const j = gsJ(d); if (!j) continue;
    for (const side of GS_SIDES) for (const r of (j.roles || {})[side] || []) labOf[src + side + r.k] = gsDisp(String(r.label || r.k).replace(/#\d+$/, '')); }
  wk.forEach((x, wi) => { for (const src of ['team', 'serve']) { const cells = x[src] || {};
    for (const k of Object.keys(cells)) { const rk = gsRk(k); if (GS_NOCOUNT.includes(rk)) continue;
      const rl = labOf[src + x.side + k] || rk;
      for (const n of cells[k] || []) { const nk = gsN(n); if (!nk) continue;
        const p = (P[nk] = P[nk] || { name: n, by: {} }), w = (p.by[wi] = p.by[wi] || []); if (!w.includes(rl)) w.push(rl); } } } });
  return Object.values(P).map(p => { const parts = [];
    for (const wi of Object.keys(p.by).map(Number).sort((a, b) => a - b)) { const key = p.by[wi].join('|'), it = parts.find(y => y.key === key);
      if (it) it.whats.push(wk[wi].label); else parts.push({ key, whats: [wk[wi].label], roles: p.by[wi] }); }
    return { name: p.name, n: Object.keys(p.by).length, parts: parts.map(y => ({ whats: y.whats, roles: y.roles })) }; })
    .sort((a, b) => a.name.localeCompare(b.name, 'ko'));
}
// 사람별 한 줄 글: '어웨이크 · 1부 헌금 / 2부 싱어2, 봉독' — 예배 묶음은 ' / ', 한 예배의 여러 역할은 ', ' (같은 점으로 이으면 어느 예배의 역할인지 헷갈림 — 미리보기에서 봄)
function gsPartsText(parts) { return (parts || []).map(y => y.whats.join(' · ') + ' ' + y.roles.join(', ')).join(' / '); }
// 한 예배를 한 줄 명단으로 (1123-B B2 A, HB 11/23) — 내 일정 카드에 예배마다 한 줄: '예배 인도 한별 · 싱어 나래, 다온 · 봉독 고은결 · 헌금 박새봄'.
//   정해 둔 여덟 갈래만(GS_BRIEF — 칸 이름에 든 글자로 찾음: 싱어1 · 싱어2 는 '싱어' 하나로, '음향 & 중계' 는 '음향'), 교역자 · 토요모임 줄은 뺌. 중계면 '분당 중계' 를 앞에.
//   같은 이름은 한 번(예배팀 봉독 = 예배위원 봉독). 이름 사이는 ', ' · 갈래 사이는 ' · '
const GS_BRIEF = [['예배 인도', /인도/], ['싱어', /^싱어/], ['건반', /건반/], ['음향', /음향|중계/], ['합독', /봉독|합독/], ['안내', /안내/], ['헌금', /헌금/], ['광고', /광고/]];
//   화면은 역할 · 이름을 다른 모양으로 그린다(1123-B B2b 시안 B1 — 역할 흐리게 · 이름 진하게, '역할 이름 · 역할 이름' 이 한 덩어리로 읽혀서). 글은 시험 · 복사용
//   rr = 중계 표지가 적힌 역할(여덟 갈래 이름으로 · 아니면 시트 칸 이름, 한 번씩 — 교역자 · 토요모임 뺌) — 카드는 이름 적힌 역할 먼저, 줄 바꿔 '분당 중계 — 예배 인도 · 싱어 · 건반' (⑨-1b 2-1)
function gsRelayRoles(x) {
  const out = []; if (!x || !x.rl) return out;
  for (const src of ['team', 'serve']) for (const k of x.rl[src] || []) { const rk = gsRk(k); if (rk === '교역자' || GS_NOCOUNT.includes(rk)) continue;
    const b = GS_BRIEF.find(([, re]) => re.test(rk)), l = b ? b[0] : rk; if (!out.includes(l)) out.push(l); }
  return GS_BRIEF.map(b => b[0]).filter(l => out.includes(l)).concat(out.filter(l => !GS_BRIEF.some(b => b[0] === l)));
}
function gsBriefParts(x) {
  const o = { relay: !!(x && x.relay), parts: [], rr: gsRelayRoles(x) }; if (!x) return o; const used = new Set();
  for (const [lab, re] of GS_BRIEF) { const ns = [];
    for (const src of ['team', 'serve']) for (const k of Object.keys(x[src] || {})) { const rk = gsRk(k);
      if (used.has(src + k) || rk === '교역자' || GS_NOCOUNT.includes(rk) || !re.test(rk)) continue; used.add(src + k);
      for (const n of x[src][k] || []) if (gsN(n) && !ns.some(m => gsN(m) === gsN(n))) ns.push(n); }
    if (ns.length) o.parts.push({ role: lab, names: ns }); }
  return o;
}
function gsBrief(x) { const b = gsBriefParts(x); return b.parts.map(y => y.role + ' ' + y.names.join(', ')).concat(b.relay ? ['분당 중계' + (b.rr.length ? ' — ' + b.rr.join(' · ') : '')] : []).join(' · '); }
// 한 부산 주의 예배마다 한 줄 — [{ id, label, text, relay, parts }] (적힌 것이 없는 예배는 뺌). 차례는 gsWeek 그대로(시간 차례: 수 · 금 → 1부 → 2부 → 3부 → 라이프라인)
function gsWeekBrief(team, serve, sun) { return gsWeek(team, serve, sun).map(x => Object.assign({ id: x.id, label: x.label, text: gsBrief(x) }, gsBriefParts(x))).filter(y => y.text); }
// 예배 순서 판 '예배별' = 한 장 표 (1123-B B2b, HB 11/23 시안 A2) — 열 = 그 주 예배(금요 → 2부 → 1부 → 라이프라인), 줄 = 역할.
//   알약으로 예배를 바꿔 끼우던 것을 없앴다: 아이패드에서 오른쪽 절반이 비고(A) 예배마다 판 높이가 달라 위가 오르내렸다(C).
//   묶음 둘(예배팀 · 예배위원), 줄은 시트의 역할 차례(주일 칸 → 금요에만 있는 칸), 그 주 내내 빈 줄은 숨김.
//   중계 예배는 예배팀 맨 위부터 이어진 빈 줄 수(fold)를 '분당 중계' 한 칸으로 접는다(gsMonthTeam · 시트의 합친 칸과 같은 꼴). 토요모임은 이름이 아닌 할 일(note)
//   { cols:[{ id, label, sub, side, date, relay, main }], groups:[{ name, rows:[{ k, label, note, cells:[[이름]] }], fold:[열마다] }] }
// 예배팀 안 세 덩어리(1212 HB — 이름표 없이 바탕 결로만): 1 = 예배인도 ~ 드럼(인도 · 싱어 · 악기) · 2 = 조명 ~ 자막(조명 · 음향 · 중계 · 자막 · 영상) · 3 = 합독 ~ 토요모임(합독 · 교역자 · 토요 모임).
//   역할 이름으로 경계를 판단한다 — 이름이 조금 달라도(봉독 · 음향 & 중계) · 빠져 있어도 깨지지 않게, 모르는 이름은 앞 줄 덩어리를 따라가고 덩어리 번호는 줄어들지 않는다(시트 차례 그대로 이어 붙은 덩어리).
function gsRoleChunk(label) { const t = gsN(label);
  if (/합독|봉독|교역자|토요|모임/.test(t)) return 3;
  if (/조명|음향|중계|자막|영상|방송|사진|카메라/.test(t)) return 2;
  if (/인도|싱어|건반|피아노|기타|베이스|드럼|퍼커|악기|밴드|워십|보컬|코러스/.test(t)) return 1;
  return 0; }
function gsChunkRows(rows) { let ck = 1; return rows.map(r => { const c = gsRoleChunk(r.label); if (c > ck) ck = c; return ck; }); }
//   part 'sp' = 특별예배만 · 'reg' = 그 밖(금요 · 주일) — 성탄 주처럼 예배가 여섯이면 폰 폭에 한 표로 안 들어가 판이 표를 둘로 나눈다(26-1225-9)
function gsWeekTable(team, serve, sun, part) {
  const all = gsWeek(team, serve, sun), m = gsMain(all, sun), groups = [], wk = part ? all.filter(x => (x.side === 'sp') === (part === 'sp')) : all;
  const cols = wk.map(x => ({ id: x.id, label: x.label, sub: x.side === 'fri' ? gsMd(x.date) + ' 금' : x.side === 'sp' ? gsMd(x.date) + ' ' + '일월화수목금토'[dowOf(x.date)] : x.date === sun ? '주일' : gsMd(x.date), side: x.side, date: x.date, relay: !!x.relay, main: !!m && x.id === m.id }));
  for (const [src, d, name] of [['team', team, '예배팀'], ['serve', serve, '예배위원']]) { const j = gsJ(d); if (!j) continue;
    const order = [], lab = {};
    for (const side of GS_SIDES) for (const r of (j.roles || {})[side] || []) if (!(r.k in lab)) { lab[r.k] = gsDisp(String(r.label || r.k)); order.push(r.k); }
    for (const x of wk) for (const k of Object.keys(x[src] || {})) if (!(k in lab)) { lab[k] = gsRk(k); order.push(k); }
    const rows = order.map(k => ({ k, label: lab[k], note: GS_NOCOUNT.includes(gsRk(k)), cells: wk.map(x => ((x[src] || {})[k] || []).slice()) })).filter(r => r.cells.some(c => c.length));
    if (!rows.length) continue;
    const fold = wk.map((x, i) => { let f = 0; const rl = (x.rl && x.rl[src]) || [];
      if ((src === 'team' && x.relay) || rl.length) while (f < rows.length && !rows[f].note && !rows[f].cells[i].length && (src === 'team' || rl.includes(rows[f].k))) f++; return f; });
    const cks = src === 'team' ? gsChunkRows(rows) : rows.map(() => 1); rows.forEach((r, i) => { r.ck = cks[i]; });
    groups.push({ name, src, rows, fold }); }
  return { cols, groups };
}
// 그 사람이 그 부산 주(월 ~ 주일, visitSun)의 부산 일정에 들었나 — 주일에 안 머무는 일정(금요만)도 그 주
function gsInWeek(book, pid, sun) { return !!pid && !!sun && live(book.visits).some(v => visitSun(v.date) === sun && (v.who || []).includes(pid)); }
// 주간 탭 맨 위 띠 (1123-B B2 C) — 그 주 시트 표가 있을 때만. { sun, n: 섬기는 분 수, mine: 내 부산 주 } | null. 모든 교역자 · HB
function gsBand(book, team, serve, sun, pid) {
  if (!sun || !gsWeek(team, serve, sun).length) return null;
  return { sun, n: gsWeekPeople(team, serve, sun).length, mine: gsInWeek(book, pid, sun) };
}
// 내 일정 목록에 붙일 주 (1123-B B2 A) — trip = '부산 준비' 카드의 그 부산 주(카드 아래 명단), week = 내가 안 내려가는 이번 주의 '이번 주 부산' 카드.
//   이번 주가 준비 카드의 주이거나 내가 이번 주 부산 일정에 들었으면 week 는 '' (같은 명단을 두 번 보이지 않음)
function gsMyWeeks(book, pid, today, tripV) {
  const trip = tripV ? visitSun(tripV.date) : '', wk = visitSun(today);
  return { trip, week: wk === trip || gsInWeek(book, pid, wk) ? '' : wk };
}
/* ---- 카톡 글 프리셋 (1123-B B3, HB 결정 D1 · D3 · 11/23) ----
   예배 순서 판의 세 번째 알약. 문장 틀의 {칸} 을 그 주 시트 이름으로 채우고, **빈 칸이 든 줄은 통째로 뺀다**(중계 · 안 적힌 역할).
   칸: {날} = 복사하는 날 기준(오늘 · 내일 · 이번 주일 …, 일주일 밖이면 '11월 29일 주일' — D3) · {날짜} = 언제나 날짜 ·
       {본문} = 그 주 판에 손으로(B3b 에서 Monday) · {교역자} = 그 주 부산 일정에 든 분(책 visits 한 곳) ·
       {예배 역할} = 예배(금요 · 1부 · 2부 · 3부 · LL/라이프라인) + 역할(여덟 갈래 GS_BRIEF 이름 또는 시트 칸 이름) · {금요} 혼자 = 그 예배 이름.
   {날} 은 그 줄에 든 예배의 날 → 없으면 틀에서 처음 나온 예배의 날 → 없으면 그 주일. 모르는 칸(예배 이름이 아닌 것)은 글 그대로 둔다(틀을 고칠 수 있게).
   저장(D1): HB 것 rota/{HB}/kt/hb(전부, HB 만) + kt/share(함께 쓰기 켠 것만 — 팀이 읽음) · 교역자 것 kt/{자기 uid}. 책(b16) · ui · staff 칸에 넣지 않는다.
   한 문서 = { v, items: { id: { n, t, ord, share, del, at } } } — 프리셋 한 줄씩 합쳐 쓰고(set merge), 지우기는 표지(del, 글은 비움). 칸은 언제나 다 적는다(합쳐 쓰기가 옛 글을 남기지 않게). */
const KT_MAX = { list: 40, name: 20, tpl: 1000, txt: 80 };
const KT_BASE = [
  { id: 'b1', n: '합독위원', t: '{날} 합독위원은 {2부 합독} 성도님이십니다.\n\n본문은 {본문}입니다.' },
  { id: 'b2', n: '안내위원', t: '{날} 안내위원 섬겨 주실 분들입니다^^\n1부 {1부 안내}\n2부 {2부 안내}\n라이프라인 {LL 안내}' },
  { id: 'b3', n: '헌금위원', t: '{날} 헌금위원 섬겨 주실 분들입니다.\n1부 {1부 헌금}\n2부 {2부 헌금}\n라이프라인 {LL 헌금}\n수고해 주셔서 감사합니다!' },
  { id: 'b4', n: '예배팀 인도', t: '{날} 예배 인도입니다.\n2부 {2부 예배 인도}\n라이프라인 {LL 예배 인도}\n중계 음향은 {2부 음향} 형제님이 섬겨 주십니다.' },
  { id: 'b5', n: '금요예배', t: '{날} {금요} 예배 인도는 {금요 예배 인도}입니다.\n음향은 {금요 음향}입니다.' }];
const KT_SVC_RE = /^(금요(?:예배)?|[123]부|LL|라이프라인)\s*(.*)$/i;
const KT_DOW = ['주일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
// 끼울 칸 단추 — 그 주에 있는 예배 · 적힌 갈래만(없으면 기본 칸만). [{ k:'2부 봉독', g:'2부' }]
//   verses(B3b)가 있으면 Monday 에 본문이 있는 예배마다 '{예배} 본문' 도 (그 예배의 역할 단추 앞)
function ktTokens(team, serve, sun, verses) {
  const out = [{ k: '날', g: '' }, { k: '본문', g: '' }, { k: '교역자', g: '' }];
  for (const x of gsWeek(team, serve, sun)) { const s = ktSvcName(x); if (!s || out.some(y => y.g === s)) continue;
    if (x.side === 'fri') out.push({ k: s, g: s });
    if (verses) { const mv = ktMonVerse(verses, x, sun); if (mv && mv.ko) out.push({ k: s + ' 본문', g: s }); }
    for (const p of gsBriefParts(x).parts) out.push({ k: s + ' ' + p.role, g: s }); }
  return out;
}
function ktSvcName(x) { return !x ? '' : x.side === 'fri' ? '금요' : x.svc === 'LL' ? 'LL' : GS_SVC_NAME[x.svc] || ''; }
// 칸 이름 → 그 주의 예배 하나. '금요' 는 그 주 금요(성탄 전야처럼 둘이면 앞의 것)
function ktSvc(wk, s, sun) {
  const k = gsN(s).toUpperCase();
  if (/^금요/.test(k)) return wk.find(x => x.side === 'fri') || null;
  const svc = k === 'LL' || k === '라이프라인' ? 'LL' : /^[123]부$/.test(k) ? k[0] : ''; if (!svc) return null;
  return wk.find(x => x.side === 'sun' && x.svc === svc && x.date === sun) || wk.find(x => x.side === 'sun' && x.svc === svc) || null;
}
// 그 예배 그 역할 이름들 — 여덟 갈래 이름이면 그 갈래(싱어 = 싱어1 · 싱어2, 음향 = 음향 & 중계), 아니면 시트 칸 이름이 같은 것. 예배팀 · 예배위원 같은 이름은 한 번
function ktNames(x, role) {
  if (!x) return []; const r = gsN(role).replace('봉독', '합독'), b = GS_BRIEF.find(([lab]) => gsN(lab) === r), ns = [];
  for (const src of ['team', 'serve']) for (const k of Object.keys(x[src] || {})) { const rk = gsRk(k);
    if (GS_NOCOUNT.includes(rk)) continue;
    if (!(b ? rk !== '교역자' && b[1].test(rk) : gsN(rk) === r)) continue;
    for (const n of x[src][k] || []) if (gsN(n) && !ns.some(m => gsN(m) === gsN(n))) ns.push(n); }
  return ns;
}
// {날} — 복사하는 날(today) 기준. rel=false 면 언제나 날짜
function ktDay(date, today, rel) {
  if (!gsYmdOk(date)) return ''; const dw = KT_DOW[new Date(date + 'T00:00:00Z').getUTCDay()];
  if (rel && gsYmdOk(today)) { const n = Math.round((Date.parse(date) - Date.parse(today)) / 864e5);
    if (n === 0) return '오늘'; if (n === 1) return '내일'; if (n >= 2 && n <= 6) return '이번 ' + dw; }
  return +date.slice(5, 7) + '월 ' + +date.slice(8, 10) + '일 ' + dw;
}
// 칸 하나 풀기 → { known, v, x(예배) }
function ktTok(raw, wk, c) {
  const k = String(raw || '').trim();
  if (k === '본문') { const t = String(c.txt || '').trim(); return t ? { known: true, v: t, vs: 'hand' } : { known: true, v: null, vs: 'mon' }; }   // 손으로 적은 것이 이김(B3b)
  if (k === '교역자') return { known: true, v: (c.staff || []).filter(Boolean).join(', ') };
  if (k === '날' || k === '날짜') return { known: true, v: null, day: k };
  const m = KT_SVC_RE.exec(k); if (!m) return { known: false };
  const x = ktSvc(wk, m[1], c.sun), role = m[2].trim();
  if (gsN(role) === '본문') {   // {2부 본문} · {LL 본문} · {금요 본문} — 그 예배의 Monday 본문(시트 표가 없어도)
    const s = gsN(m[1]).toUpperCase(), y = x || (/^금요/.test(s) ? { side: 'fri', svc: '', date: gsYmdOk(c.sun) ? addDays(c.sun, -2) : '' } : { side: 'sun', svc: s === 'LL' || s === '라이프라인' ? 'LL' : s[0], date: c.sun });
    const mv = ktMonVerse(c.verses, y, c.sun); return { known: true, x: x || null, v: mv ? mv.ko : '', mv: mv, vx: y }; }
  if (!x) return { known: true, v: '' };
  return { known: true, x, v: role ? ktNames(x, role).join(', ') : (x.side === 'fri' ? x.label : ktSvcName(x)) };
}
// 틀 채우기 — c = { team, serve, sun, today, txt, staff:[이름], verses: Monday 본문 목록(B3b) }. → { text, drop: 뺀 줄 수, unknown:[모르는 칸], verse:[{ label, hand, ko, raw, n }] 쓴 본문(판 안내용) }
function ktFill(tpl, c) {
  c = c || {}; const wk = gsWeek(c.team, c.serve, c.sun), re = /\{([^{}\n]{1,30})\}/g, unknown = [];
  const src = String(tpl || '').slice(0, KT_MAX.tpl).replace(/\r\n?/g, '\n');
  let first = null; for (const mm of src.matchAll(re)) { const r = ktTok(mm[1], wk, c); if (r.x) { first = r.x; break; } }
  let drop = 0; const out = [], verse = [];
  const vput = (x, mv, hand) => { const label = hand ? '' : x ? (x.side === 'fri' ? (x.label || x.name || '금요') : ktSvcName(x) || '') : '2부';
    if (!verse.some(y => y.label === label && y.hand === hand)) verse.push({ label, hand, ko: hand || (mv ? mv.ko : ''), raw: mv ? mv.raw : '', n: mv ? mv.n : '', u: mv ? mv.u : '' }); };
  for (const line of src.split('\n')) {
    let lx = null, empty = false; const toks = [...line.matchAll(re)].map(mm => ktTok(mm[1], wk, c));
    for (const r of toks) if (r.x) { lx = r.x; break; }
    let i = 0; const s = line.replace(re, (all, k) => { const r = toks[i++];
      if (!r.known) { if (!unknown.includes(k.trim())) unknown.push(k.trim()); return all; }
      let v = r.v;
      if (r.day) v = ktDay((lx || first || { date: c.sun }).date, c.today, r.day === '날');
      else if (r.vs === 'hand') vput(null, null, v);
      else if (r.vs === 'mon') { const x = lx || first || null, mv = ktMonVerse(c.verses, x, c.sun); v = mv ? mv.ko : ''; vput(x, mv, ''); }   // 그 줄 예배 → 틀의 첫 예배 → 그 주일 2부
      else if (r.vx) vput(r.vx, r.mv, '');
      if (!v) empty = true; return v || ''; });
    if (empty) { drop++; continue; } out.push(s);
  }
  return { text: out.join('\n').replace(/\n{3,}/g, '\n\n').trim(), drop, unknown, verse };
}
// 한 줄 다듬기 — 계정에서 온 것도 · 올릴 것도 같은 꼴. 칸은 언제나 다 적는다(지우기 표지는 글을 비움)
function ktItem(o, at) {
  if (!o || typeof o !== 'object') return null; const del = o.del === true;
  return { n: del ? '' : gsStr(String(o.n || '').trim(), KT_MAX.name).trim(), t: del ? '' : gsStr(o.t, KT_MAX.tpl), ord: Number.isFinite(+o.ord) ? +o.ord : 0, share: !del && o.share === true, del, at: +(at !== undefined ? at : o.at) || 0 };
}
function ktIdOk(id) { return typeof id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(id); }
// 계정 문서 → { id: item } (모르는 칸 · 틀린 id 버림, 많으면 앞의 것만)
function ktDoc(d) {
  const o = {}, it = d && typeof d === 'object' && d.items && typeof d.items === 'object' ? d.items : {};
  for (const id of Object.keys(it).slice(0, KT_MAX.list * 3)) { if (!ktIdOk(id)) continue; const x = ktItem(it[id]); if (x) o[id] = x; }
  return o;
}
// 보이는 목록 — base(기본 다섯, '함께 쓰기' 처음 켬) 위에 계정 줄을 덮고(지우기 표지는 숨김), mine 을 뒤에. [{ id, n, t, share, own, base }]
//   HB: ktList(hbDoc, null, true) · 교역자: ktList(shareDoc, myDoc, false) — 교역자는 HB 것을 못 고친다(own=false)
function ktList(main, mine, hb) {
  const A = ktDoc(main), B = ktDoc(mine), out = [], seen = new Set();
  KT_BASE.forEach((b, i) => { const x = A[b.id]; seen.add(b.id); if (x && x.del) return;
    out.push(Object.assign({ id: b.id, base: true, own: !!hb }, x ? { n: x.n || b.n, t: x.t, share: x.share, ord: x.ord } : { n: b.n, t: b.t, share: true, ord: i - KT_BASE.length })); });
  for (const id of Object.keys(A)) { const x = A[id]; if (seen.has(id) || x.del || !x.n) continue; out.push({ id, base: false, own: !!hb, n: x.n, t: x.t, share: x.share, ord: x.ord }); }
  if (!hb) for (const id of Object.keys(B)) { const x = B[id]; if (A[id] || KT_BASE.some(b => b.id === id) || x.del || !x.n) continue; out.push({ id, base: false, own: true, n: x.n, t: x.t, share: false, ord: x.ord + 1e6 }); }
  return out.sort((a, b) => a.ord - b.ord).slice(0, KT_MAX.list).map(({ ord, ...y }) => y);
}
// 쓸 것 — HB: { hb: 줄, share: 줄 } (함께 쓰기를 끄거나 지우면 share 쪽은 지우기 표지) · 교역자: { mine: 줄 }. 바깥은 items.{id} 로 합쳐 쓴다
function ktPut(id, o, hb, at) {
  if (!ktIdOk(id)) return null; const x = ktItem(o, at); if (!x) return null;
  if (!hb) return { mine: Object.assign({}, x, { share: false }) };
  return { hb: x, share: x.share && !x.del ? x : ktItem({ del: true, ord: x.ord }, x.at) };
}
// 새 프리셋 차례 — 지금 목록 맨 뒤
function ktNextOrd(main, mine) { const xs = Object.values(ktDoc(main)).concat(Object.values(ktDoc(mine))).map(x => x.ord).concat(0); return Math.max(...xs) + 1; }
// 그 주 부산 일정에 든 분 — {교역자} 칸 (부산 교역자는 visits 한 곳 — CLAUDE.md)
function ktStaff(book, sun) {
  const pm = {}; for (const p of live(book.people || [])) pm[p.id] = p.name; const out = [];
  for (const v of live(book.visits || [])) { if (visitSun(v.date) !== sun) continue; for (const id of v.who || []) if (pm[id] && !out.includes(pm[id])) out.push(pm[id]); }
  return out;
}
/* ---- 설교 본문 — Monday 'Bible verse for worship service' (1123-B B3b, HB 결정 D2 · 11/23) ----
   서버 monday 의 /verses 가 그 부산 주(월 ~ 주일)의 [{ d: 날짜, k: sun · ll · fri · wed · tue · sp, bu: 주일 오전이 부마다 다를 때 ['1','3'], n: 아이템 이름, v: 본문 글 }] 를 읽어 준다.
   본문 글은 'Matt. 9:9-13' · '2 Samuel 3:1-39 (whole chapter)' · '[약1:12-27]' · '마가복음 5장 25-41절' 처럼 영어 · 한글 · 줄임말이 섞여 있다(실제 보드 11/24).
   → verseKo 가 66권 표(BV_BOOKS)로 '마태복음 9:9-13' 꼴로 바꾼다. **AI 에 맡기지 않는다** — 표에 없는 이름 · 모양이면 ''(그 줄은 빠지고 판에 원문을 보여 손으로 적게).
   {본문} = 손으로 적은 본문이 있으면 그것(이김) → 없으면 그 줄의 예배(없으면 틀에서 처음 나온 예배, 그것도 없으면 그 주일 2부)의 Monday 본문.
   {2부 본문} · {LL 본문} · {금요 본문} = 그 예배의 Monday 본문(손으로 적은 칸은 {본문} 만 채운다). 결과는 책에 넣지 않는다(이 기기 사본만). */
// [한글 이름, 한글 줄임, 영어 이름들(번호 없이 · 소문자), 번호(같은 영어 이름을 1 · 2 · 3 으로 가르는 책)]
const BV_BOOKS = [
  ['창세기', '창', 'genesis gen gn'], ['출애굽기', '출', 'exodus exod exo ex'], ['레위기', '레', 'leviticus lev lv'], ['민수기', '민', 'numbers number num nm'],
  ['신명기', '신', 'deuteronomy deut deu dt'], ['여호수아', '수', 'joshua josh jos'], ['사사기', '삿', 'judges judg jdg'], ['룻기', '룻', 'ruth rut'],
  ['사무엘상', '삼상', 'samuel sam', 1], ['사무엘하', '삼하', 'samuel sam', 2], ['열왕기상', '왕상', 'kings kgs king', 1], ['열왕기하', '왕하', 'kings kgs king', 2],
  ['역대상', '대상', 'chronicles chron chr', 1], ['역대하', '대하', 'chronicles chron chr', 2], ['에스라', '스', 'ezra ezr'], ['느헤미야', '느', 'nehemiah neh'],
  ['에스더', '에', 'esther esth est'], ['욥기', '욥', 'job jb'], ['시편', '시', 'psalms psalm psa pss ps'], ['잠언', '잠', 'proverbs proverb prov prv'],
  ['전도서', '전', 'ecclesiastes eccles eccl ecc qoh'], ['아가', '아', 'song_of_solomon song_of_songs songs song sos'], ['이사야', '사', 'isaiah isa'], ['예레미야', '렘', 'jeremiah jer'],
  ['예레미야애가', '애', 'lamentations lam'], ['에스겔', '겔', 'ezekiel ezek eze ezk'], ['다니엘', '단', 'daniel dan dn'], ['호세아', '호', 'hosea hos'],
  ['요엘', '욜', 'joel jl'], ['아모스', '암', 'amos'], ['오바댜', '옵', 'obadiah obad ob'], ['요나', '욘', 'jonah jon jnh'],
  ['미가', '미', 'micah mic'], ['나훔', '나', 'nahum nah'], ['하박국', '합', 'habakkuk hab'], ['스바냐', '습', 'zephaniah zeph zep'],
  ['학개', '학', 'haggai hag'], ['스가랴', '슥', 'zechariah zech zec'], ['말라기', '말', 'malachi mal'],
  ['마태복음', '마', 'matthew matt mat mt'], ['마가복음', '막', 'mark mrk mk'], ['누가복음', '눅', 'luke luk lk'], ['요한복음', '요', 'john jhn jn joh'],
  ['사도행전', '행', 'acts act'], ['로마서', '롬', 'romans roman rom rm'], ['고린도전서', '고전', 'corinthians cor', 1], ['고린도후서', '고후', 'corinthians cor', 2],
  ['갈라디아서', '갈', 'galatians gal'], ['에베소서', '엡', 'ephesians ephes eph'], ['빌립보서', '빌', 'philippians phil php'], ['골로새서', '골', 'colossians col'],
  ['데살로니가전서', '살전', 'thessalonians thess thes', 1], ['데살로니가후서', '살후', 'thessalonians thess thes', 2], ['디모데전서', '딤전', 'timothy tim', 1], ['디모데후서', '딤후', 'timothy tim', 2],
  ['디도서', '딛', 'titus tit'], ['빌레몬서', '몬', 'philemon philem phlm phm'], ['히브리서', '히', 'hebrews hebrew heb'], ['야고보서', '약', 'james jas jam'],
  ['베드로전서', '벧전', 'peter pet pt', 1], ['베드로후서', '벧후', 'peter pet pt', 2], ['요한일서', '요일', 'john jhn jn joh', 1], ['요한이서', '요이', 'john jhn jn joh', 2],
  ['요한삼서', '요삼', 'john jhn jn joh', 3], ['유다서', '유', 'jude jud'], ['요한계시록', '계', 'revelation revelations rev']];
// 한글로 더 받는 이름 (줄임 · '서' 빠진 꼴) → 한글 이름
const BV_KO_MORE = { 출애굽: '출애굽기', 레위: '레위기', 민수: '민수기', 룻: '룻기', 욥: '욥기', 잠언서: '잠언', 전도: '전도서', 아가서: '아가', 이사야서: '이사야', 예레미야서: '예레미야', 애가: '예레미야애가',
  에스겔서: '에스겔', 다니엘서: '다니엘', 호세아서: '호세아', 요엘서: '요엘', 아모스서: '아모스', 오바댜서: '오바댜', 요나서: '요나', 미가서: '미가', 나훔서: '나훔', 하박국서: '하박국', 스바냐서: '스바냐',
  학개서: '학개', 스가랴서: '스가랴', 말라기서: '말라기', 마태: '마태복음', 마가: '마가복음', 누가: '누가복음', 요한: '요한복음', 행전: '사도행전', 로마: '로마서', 갈라디아: '갈라디아서', 에베소: '에베소서',
  빌립보: '빌립보서', 골로새: '골로새서', 디도: '디도서', 빌레몬: '빌레몬서', 히브리: '히브리서', 야고보: '야고보서', 유다: '유다서', 계시록: '요한계시록' };
const BV = (() => {
  const ko = {}, en = {}, num = { '1': 1, '2': 2, '3': 3, i: 1, ii: 2, iii: 3, first: 1, second: 2, third: 3, '1st': 1, '2nd': 2, '3rd': 3 };
  for (const [k, a, e, n] of BV_BOOKS) { ko[k] = k; ko[a] = k; for (const w of e.split(' ')) { const key = w.replace(/_/g, ' '); (en[key] = en[key] || {})[n || 0] = k; } }
  Object.assign(ko, BV_KO_MORE);
  const alt = xs => xs.sort((a, b) => b.length - a.length).map(x => x.replace(/ /g, '\\s+')).join('|');
  // 영어: (번호) 이름(.) — 앞뒤가 글자가 아니고 뒤에 장 숫자가 와야 책 이름
  //   번호: 1 · 2 · 3(1st …)은 붙여도 되고, I · II · First … 는 띄어야 한다('Isa 6' 을 'I Sa 6' 으로 읽지 않게)
  const EN = new RegExp('(?<![A-Za-z0-9])(?:([123])(?:st|nd|rd)?\\s*|(iii|ii|i|first|second|third)\\s+)?(' + alt(Object.keys(en)) + ')(?![A-Za-z])\\.?\\s*(?=\\d)', 'gi');
  const KO = new RegExp('(?<![가-힣])(' + alt(Object.keys(ko)) + ')(?![가-힣])\\.?\\s*(?=\\d)', 'g');
  return { ko, en, num, EN, KO };
})();
// s 의 i 자리부터 처음 나오는 책 → { at, end, book } | null (영어 번호 책인데 번호가 없거나 맞지 않으면 책이 아님)
function bvBook(s, i) {
  let best = null;
  for (const re of [BV.EN, BV.KO]) { re.lastIndex = i; let m;
    while ((m = re.exec(s))) { let book = '';
      if (re === BV.KO) book = BV.ko[m[1]];
      else { const e = BV.en[m[3].toLowerCase().replace(/\s+/g, ' ')] || {}, p = m[1] || m[2], n = p ? BV.num[p.toLowerCase()] : 0;
        book = e[n] || e[0] || ''; }   // 번호 책(사무엘 …)에 번호가 없으면 책이 아님 · 번호 없는 책 앞의 숫자는 무시
      if (book) { if (!best || m.index < best.at) best = { at: m.index, end: re.lastIndex, book }; break; } } }
  return best;
}
// 장 · 절 하나 — '9:9-13' · '5장 25-41절' · '27편' · '2:15-3:9' · '10-12'(장 여럿)
const BV_SPEC = /(\d{1,3})\s*(?:(?:장|편)\s*(?:(\d{1,3})\s*절?)?|[:.]\s*(\d{1,3}))?(?:\s*-\s*(\d{1,3})(?:\s*(?:[:.]|장)\s*(\d{1,3}))?\s*(?:절|장|편)?)?/y;
function bvSpec(s, i) {
  BV_SPEC.lastIndex = i; const m = BV_SPEC.exec(s); if (!m) return null;
  const ch = +m[1], va = m[2] || m[3] ? +(m[2] || m[3]) : 0, e1 = m[4] ? +m[4] : 0, e2 = m[5] ? +m[5] : 0;
  if (!ch || ch > 150 || /^\s*-\s*\d/.test(s.slice(BV_SPEC.lastIndex, BV_SPEC.lastIndex + 4))) return null;   // '10-12-11-1' 처럼 읽는 길이 둘이면 모름
  return { end: BV_SPEC.lastIndex, ch, va, e1, e2 };
}
// 영어 · 한글 · 줄임말이 섞인 본문 글 → '마태복음 9:9-13' (여럿은 ', ' · 같은 책은 이름 한 번). 책을 하나도 못 찾으면 ''
function verseKo(raw) {
  const s = String(raw == null ? '' : raw).slice(0, 400).replace(/[‐-―−~～]/g, '-').replace(/[：]/g, ':').replace(/\s+/g, ' ')
    .replace(/([가-힣])\s+(전서|후서|일서|이서|삼서)/g, '$1$2').replace(/(사무엘|열왕기|역대)\s+(상|하)(?![가-힣])/g, '$1$2');
  const out = []; let i = 0, last = '';
  for (let b = bvBook(s, 0); b; b = bvBook(s, i)) {
    let j = b.end, vmode = false, sep = ''; const parts = [], chOnly = b.book === '시편' ? '편' : '장';
    for (;;) { const sp = bvSpec(s, j); if (!sp) break;
      if (sep === ',' && vmode && !sp.va && !sp.e2) parts.push(sp.ch + (sp.e1 ? '-' + sp.e1 : ''));   // 11:1,2,8-10 — 같은 장의 절
      else { parts.push(sp.va ? sp.ch + ':' + sp.va + (sp.e2 ? '-' + sp.e1 + ':' + sp.e2 : sp.e1 ? '-' + sp.e1 : '') : sp.ch + (sp.e1 ? '-' + sp.e1 : '') + chOnly); vmode = !!sp.va; }
      j = sp.end;
      const re = /(?:\s*\([^()]{0,40}\))?\s*([,;/&])\s*/y; re.lastIndex = j; const m = re.exec(s); if (!m || !/\d/.test(s[re.lastIndex] || '')) break;   // '(whole chapter); 11:1-28' — 괄호 덧말은 건너뜀
      const nb = bvBook(s, re.lastIndex); if (nb && nb.at === re.lastIndex) break;   // '; 1 John 3:1' — 다음 책
      sep = m[1]; j = re.lastIndex; }
    if (parts.length) { out.push((b.book === last ? '' : b.book + ' ') + parts.join(', ')); last = b.book; }
    i = Math.max(j, b.end);
  }
  const t = out.join(', '); return t.length > 160 ? '' : t;
}
// 그 예배(x — gsWeek 한 줄 또는 { side, svc, date })의 Monday 본문 → { ko, raw, n } | null.  x 가 없으면 그 주일 2부
function ktMonVerse(list, x, sun) {
  const L = Array.isArray(list) ? list.filter(v => v && typeof v.d === 'string' && typeof v.v === 'string') : [];
  const side = x ? x.side : 'sun', svc = x ? x.svc : '2', date = x ? x.date : sun; let hit = null;
  if (side === 'fri') hit = L.find(v => v.k === 'fri' && v.d === date) || L.find(v => v.k === 'fri' && visitSun(v.d) === sun);
  else if (svc === 'LL') hit = L.find(v => v.k === 'll' && v.d === date);
  else hit = L.find(v => v.k === 'sun' && v.d === date && (v.bu || []).includes(svc)) || L.find(v => v.k === 'sun' && v.d === date && !(v.bu || []).length)
    || L.find(v => v.k === 'sp' && v.d === date);
  return hit ? { ko: verseKo(hit.v), raw: hit.v, n: String(hit.n || ''), u: hit.u || '' } : null;
}
// 서버 /verses 답 다듬기 — 모르는 갈래 · 틀린 날짜 버림, 글은 자름(이 기기 사본도 같은 꼴)
const KT_VK = ['sun', 'll', 'fri', 'wed', 'tue', 'sp'];
function ktVerses(list) {
  return (Array.isArray(list) ? list : []).slice(0, 50).filter(v => v && gsYmdOk(v.d) && KT_VK.includes(v.k) && typeof v.v === 'string' && v.v.trim())
    .map(v => ({ d: v.d, k: v.k, bu: (Array.isArray(v.bu) ? v.bu : []).filter(b => typeof b === 'string' && /^[1-3]$/.test(b)), n: String(v.n || '').slice(0, 60), v: v.v.slice(0, 300), u: monLink(v.u) }));
}
// 본문 칸 아래 안내 — verse = 손으로 적은 본문을 **빼고** 채운 ktFill 의 verse(Monday 가 무엇을 줄지) · st = 읽기 상태('' 읽음 · busy · nokey · old · err) · hand = 본문 칸에 적었나
function ktVerseNote(verse, st, hb, hand) {
  const mon = (verse || []).filter(v => !v.hand), H = hand ? '손으로 적은 본문을 씁니다' : '';
  if (st === 'busy' && !mon.some(v => v.raw)) return H || 'Monday 에서 본문을 읽는 중…';
  if (st === 'nokey') return H || (hb ? 'Monday 연결이 없어 본문을 못 가져왔습니다 · 광고 판에서 연결할 수 있습니다' : 'Monday 본문을 못 가져왔습니다 · 본문 칸에 적어 주세요');
  if (st === 'old') return H || 'Monday 본문 가져오기는 서버를 다시 올린 뒤에 됩니다 · 그 전에는 본문 칸에 적어 주세요';
  const lab = v => (v.label ? v.label + ' ' : '');
  const got = mon.filter(v => v.ko), bad = mon.filter(v => !v.ko && v.raw), none = mon.filter(v => !v.raw);
  const out = [];
  if (H) out.push(H);
  if (got.length) out.push((H ? '비우면 Monday 본문 — ' : 'Monday 본문 — ') + got.map(v => lab(v) + v.ko).join(' · '));
  if (bad.length) out.push('Monday 본문을 한글로 바꾸지 못했습니다 — ' + bad.map(v => lab(v) + '\'' + v.raw.replace(/\s+/g, ' ').slice(0, 40) + '\'').join(' · ') + ' · 본문 칸에 적어 주세요');
  if (none.length && st !== 'busy') out.push((st === 'err' ? 'Monday 를 읽지 못했습니다' : 'Monday 에 이 주 본문이 아직 없습니다') + (none.some(v => v.label) ? ' (' + none.map(v => v.label).filter(Boolean).join(' · ') + ')' : ''));
  return out.join('\n');
}
/* ---- 연락처 — 이름을 눌러 전화 · 문자 (1123-T, HB 11/23) ----
   HB 가 넣은 연락처 파일(.vcf)을 부산 시트 이름 · 사람 탭 이름과 맞춰 **이름 · 번호만** 계정 rota/{HB}/gs/phones 에(파일 내용은 두지 않음).
   읽는 사람은 구글 자료 표와 같다 — HB 쓰기 · 팀 교역자 읽기(규칙 gs/{k}). 셀 inside 가 맞춘 셀원 번호(cellbook 의 phones)도 같은 이름이면 쓴다(읽기만).
   vCard 읽기는 셀 inside 의 parseVcf 와 같은 규칙(자모로 풀린 한글 NFC · 안드로이드 QUOTED-PRINTABLE · 접힌 줄). */
const PH_MAX = 800, PH_V = 1;
const PH_TITLES = ['목사님', '목사', '전도사님', '전도사', '사모님', '사모', '장로님', '장로', '권사님', '권사', '집사님', '집사', '형제님', '형제', '자매님', '자매', '선생님', '성도님', '성도', '청년', '셀리더', '리더', '간사', '님'];
const PH_TITLE_RE = new RegExp('\\s*(?:' + PH_TITLES.join('|') + ')$');
function phNorm(s) { let d = String(s || '').replace(/[^\d+]/g, ''); if (d.startsWith('+82')) d = '0' + d.slice(3).replace(/^0/, ''); return d.replace(/\D/g, ''); }
function phFmt(s) {
  const d = phNorm(s);
  if (/^01\d{8,9}$/.test(d)) return d.length === 10 ? d.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3') : d.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
  if (/^02\d{7,8}$/.test(d)) return d.length === 9 ? d.replace(/(\d{2})(\d{3})(\d{4})/, '$1-$2-$3') : d.replace(/(\d{2})(\d{4})(\d{4})/, '$1-$2-$3');
  if (/^0\d{9,10}$/.test(d)) return d.length === 10 ? d.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3') : d.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
  return String(s || '').trim();
}
function phQp(v) {
  const bytes = [];
  for (let i = 0; i < v.length; i++) { if (v[i] === '=' && /^[0-9A-Fa-f]{2}$/.test(v.slice(i + 1, i + 3))) { bytes.push(parseInt(v.slice(i + 1, i + 3), 16)); i += 2; } else for (const b of new TextEncoder().encode(v[i])) bytes.push(b); }
  try { return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes)); } catch (_) { return v; }
}
// .vcf 글 → [{ name, tels:['010-…'] }] (번호 없는 사람은 버림)
function phParseVcf(text) {
  const src = String(text || '').normalize('NFC').replace(/\r\n?/g, '\n').split('\n'), lines = [];
  for (const l of src) { const prev = lines[lines.length - 1];
    if (prev != null && /^[ \t]/.test(l)) lines[lines.length - 1] = prev + l.slice(1);
    else if (prev != null && /ENCODING=QUOTED-PRINTABLE/i.test(prev.split(':')[0]) && /=$/.test(prev)) lines[lines.length - 1] = prev.slice(0, -1) + l;
    else lines.push(l); }
  const out = []; let cur = null;
  const val = l => { const i = l.indexOf(':'); let v = l.slice(i + 1); if (/ENCODING=QUOTED-PRINTABLE/i.test(l.slice(0, i))) v = phQp(v); return v.replace(/\\,/g, ',').replace(/\;/g, ';').trim().normalize('NFC'); };
  for (const l of lines) { const key = l.split(':')[0].toUpperCase(), name = key.split(';')[0].replace(/^ITEM\d+\./, '');
    if (name === 'BEGIN' && /VCARD/i.test(l)) cur = { name: '', n: '', n2: '', tels: [] };
    else if (name === 'END' && cur) { const nm = cur.name || cur.n; if (nm && cur.tels.length) out.push(Object.assign({ name: nm, tels: [...new Set(cur.tels)] }, cur.n ? { n: cur.n } : {}, cur.n2 && cur.n2 !== cur.n ? { n2: cur.n2 } : {})); cur = null; }
    else if (cur && name === 'FN') cur.name = val(l);
    else if (cur && name === 'N') { const p = val(l).split(';'); cur.n = ((p[0] || '') + (p[1] || '')).trim(); cur.n2 = ((p[1] || '') + (p[0] || '')).trim(); }
    else if (cur && name === 'TEL') { const t = phFmt(val(l)); if (phNorm(t).length >= 8) cur.tels.push(t); } }
  return out;
}
// 맞출 열쇠 — 셀 inside 의 normName 과 같은 결(HB 11/23 사진: 이름이 같거나 메모가 덧붙었을 뿐인데 24분을 못 찾음):
//   괄호 속 글 · 기호를 걷고, 끝의 직분(띄었든 붙었든 '집사님' · '권사' …)을 두 번까지 떼고, 띄어쓰기 없이 · 작은 글자로.
//   sheet = 시트 쪽 이름 — 시트가 같은 이름을 가르려 붙인 끝 글자('김미선A' · '김미선2')도 뗀다(연락처에는 그 글자가 없다)
function phKey(name, sheet) {
  let t = String(name || '').normalize('NFC').replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').replace(/[^\p{L}\p{N}]/gu, ' ').trim();
  t = t.replace(PH_TITLE_RE, '').trim().replace(PH_TITLE_RE, '').trim();
  if (sheet) t = t.replace(/([가-힣])\s*[A-Za-z0-9]{1,2}$/, '$1');
  return t.replace(/\s+/g, '').toLowerCase();
}
// 연락처 하나의 열쇠들 — 통째(k) · 낱말마다(w) · 성 · 이름이 바뀐 꼴(alt: N 칸 뒤집기 · '하나 김')
//   HB 11/23: 연락처마다 성 · 이름 칸이 제각각 — ① 성 한 글자 + 이름 두 글자(N 칸 '김;미선') ② 거꾸로 넣은 것('미선;김') ③ 성이나 이름 칸 하나에 세 글자를 통째로('김미선;' · ';김미선')
//   → 표시 이름(FN)만 보지 말고 N 칸의 성+이름 · 이름+성을 모두 열쇠로. 표시 이름이 '미선 김' 처럼 뒤집혔거나, '미선김' 처럼 끝 글자가 성인 것도(셀 inside swapKeys)
function phPrep(c) {
  const names = [c.name, c.n].filter(Boolean), k = phKey(c.name), alt = new Set(), w = new Set(), rot = new Set();   // rot = 끝 글자를 앞으로 — 꼭 같을 때만 씀(비슷한 것 찾기에 넣으면 엉뚱한 후보가 늘어남)
  for (const nm of names) { const raw = String(nm).normalize('NFC');
    raw.replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').split(/[^\p{L}\p{N}]+/u).map(x => phKey(x)).filter(Boolean).forEach(x => w.add(x));
    alt.add(phKey(raw)); const ps = raw.trim().split(/\s+/); if (ps.length === 2) alt.add(phKey(ps[1] + ps[0]));
    const one = phKey(raw); if (/^[가-힣]{3,4}$/.test(one)) rot.add(one.slice(-1) + one.slice(0, -1)); }
  if (c.n2) alt.add(phKey(c.n2));
  alt.delete(k); alt.delete(''); for (const x of [k, ...alt]) rot.delete(x); return { k, w: [...w], alt: [...alt], rot: [...rot] };
}
// 맞출 이름들 — 부산 시트 두 표의 이름(할 일 줄 · 토요모임 빼고) + 사람 탭(교역자 · 성도 인도자). 처음 본 글자 그대로, 열쇠로 한 번씩
//   more = 다른 자료의 이름 목록들([[이름], …]) — 앞으로 판교 예배위원 · 조명팀 · 사진팀 · 예배팀 등을 불러오면 그 이름을 여기 더해 **같은 맞추기 · 고르기 · 저장**을 탄다(HB 11/23 — ROADMAP 1123-T '다음 자료')
function phNames(team, serve, book, more) {
  const out = [], seen = new Set(), add = n => { const k = gsN(n); if (k && !seen.has(k)) { seen.add(k); out.push(String(n).trim()); } };
  for (const list of more || []) for (const n of list || []) if (typeof n === 'string') add(n);
  for (const d of [team, serve]) { const j = gsJ(d); if (!j) continue;
    for (const side of GS_SIDES) for (const e of j[side] || []) for (const k of Object.keys(e.cells || {})) if (!GS_NOCOUNT.includes(gsRk(k))) (e.cells[k] || []).forEach(add); }
  for (const p of live((book && book.people) || [])) if (p.kind !== 'other') add(p.name);
  return out;
}
// 이름들 ↔ 연락처 (셀 inside autoFill 과 같은 결 · 번호가 하나로 모일 때만 넣는다)
//   ① 열쇠가 꼭 같은 연락처(성 · 이름 바뀐 꼴 포함) → 번호가 하나면 넣음(how 'same'), 여럿이면 multi(동명이인 · 집 · 휴대폰)
//   ② 없으면 연락처 이름 속에 그 이름이 통째로 든 것('조윤정 부산청년' · '하나엄마 김하나' — 세 글자 넘으면 이어진 글 속, 두 글자면 낱말 하나로) → 번호가 하나면 넣음(how 'near', 화면에 연락처 이름을 보여 확인), 여럿이면 multi
//   시트에서 다른 이름(김미선A · 김미선B)이 같은 열쇠가 되면 누구 번호인지 몰라 둘 다 multi.
//   → { hit:{ 시트이름열쇠(gsN):{ n, p, src, how } }, multi:[이름], miss:[이름] }
// 연락처 목록을 한 번 다듬어 둔다(5천 개 넘는 파일 — 고르기 · 찾기마다 다시 하지 않게). [{ c, k, w, alt, tels: Map(숫자 → '010-…') }]
function phPrepAll(contacts) {
  if (contacts && contacts.prepped) return contacts;
  const cs = (contacts || []).map(c => Object.assign({ c, tels: new Map() }, phPrep(c)));
  for (const x of cs) for (const t of x.c.tels || []) { const d = phNorm(t); if (d.length >= 8 && !x.tels.has(d)) x.tels.set(d, phFmt(t)); }
  const out = cs.filter(x => x.tels.size); out.prepped = true; return out;
}
function phEdit1(a, b) { const m = a.length, n = b.length; if (Math.abs(m - n) > 1) return 9; let i = 0, j = 0, e = 0;
  while (i < m && j < n) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return 9; if (m > n) i++; else if (n > m) j++; else { i++; j++; } }
  return e + (m - i) + (n - j); }
// 고르기 후보 (1123-T T2, HB 11/23 '못 찾으면 후보를 보여줘서 고를 수 있게') — 셀 inside matchContacts 결.
//   꼭 같은 이름 1 · 한쪽이 다른 쪽에 든 것 0.8 · 한 글자 다른 것(세 글자 넘을 때) 0.6. 연락처마다 번호를 모두 싣는다(한 연락처 안의 여러 번호 중 고르게)
//   → [{ name, tels:['010-…'], score }] 점수 · 짧은 이름 차례, n 개까지
function phCands(name, contacts, n) {
  const k = phKey(name, true), out = []; if (!k) return out;
  for (const x of phPrepAll(contacts)) {
    let sc = x.k === k || x.alt.includes(k) || x.rot.includes(k) ? 1 : 0;
    if (!sc && [x.k].concat(x.alt).some(y => Math.min(k.length, y.length) >= 2 && (y.includes(k) || k.includes(y)))) sc = 0.8;
    if (!sc && k.length < 3 && x.w.includes(k)) sc = 0.8;
    if (!sc && [x.k].concat(x.alt).some(y => Math.min(k.length, y.length) >= 3 && phEdit1(k, y) === 1)) sc = 0.6;
    if (sc) out.push({ name: x.c.name, tels: [...x.tels.values()], score: sc }); }
  return out.sort((a, b) => b.score - a.score || a.name.length - b.name.length || a.name.localeCompare(b.name, 'ko')).slice(0, n || 6);
}
// 내 연락처에서 찾기 — 이름(직분 · 괄호 떼고, 이름 속 어디든) 또는 번호 숫자 세 자리 넘게. [{ name, tels }] n 개까지
function phSearch(q, contacts, n) {
  const k = phKey(q), dg = String(q || '').replace(/\D/g, ''), out = []; if (!k && dg.length < 3) return out;
  for (const x of phPrepAll(contacts)) { if ((k && [x.k].concat(x.alt).some(y => y.includes(k))) || (dg.length >= 3 && [...x.tels.keys()].some(d => d.includes(dg)))) out.push({ name: x.c.name, tels: [...x.tels.values()] }); if (out.length >= (n || 20)) break; }
  return out;
}
function phMatch(names, contacts) {
  const cs = phPrepAll(contacts);
  const exact = {}; for (const x of cs) if (x.tels.size) for (const k of [x.k].concat(x.alt, x.rot)) if (k) (exact[k] = exact[k] || []).push(x);
  const keyN = {}; for (const n of names || []) { const k = phKey(n, true); if (k) keyN[k] = (keyN[k] || 0) + 1; }
  const hit = {}, multi = [], miss = [];
  for (const n of names || []) { const k = phKey(n, true); if (!k) { miss.push(n); continue; }
    let found = exact[k] || [], how = 'same';
    if (!found.length) { how = 'near'; found = cs.filter(x => x.tels.size && (k.length >= 3 ? [x.k].concat(x.alt).some(y => y.includes(k)) : x.w.includes(k))); }
    const tels = new Map(); for (const x of found) for (const [d, f] of x.tels) if (!tels.has(d)) tels.set(d, { f, src: x.c.name });
    if (!tels.size) miss.push(n); else if (tels.size > 1 || keyN[k] > 1) multi.push(n);
    else { const [t] = [...tels.values()]; hit[gsN(n)] = { n, p: t.f, src: t.src, how }; } }
  return { hit, multi, miss };
}
// 셀 inside 의 셀원 번호({ 셀원id:{ n, p } }) → 연락처 꼴
function phFromCell(phones) { return Object.values(phones && typeof phones === 'object' ? phones : {}).filter(x => x && x.n && x.p).map(x => ({ name: String(x.n), tels: [String(x.p)] })); }
// 계정 문서 다듬기 — { v, at, by:{ 열쇠:{ n, p, src } } } (모르는 칸 · 긴 글 · 번호 아닌 것은 버림). 모양이 틀리면 빈 것
function phDoc(d) {
  const by = {}; let n = 0;
  if (d && typeof d === 'object' && d.v === PH_V && d.by && typeof d.by === 'object') for (const k of Object.keys(d.by)) { if (n >= PH_MAX) break;
    const x = d.by[k]; if (!x || typeof x.p !== 'string' || phNorm(x.p).length < 8 || !/^[^\s]{1,30}$/.test(k)) continue;
    by[k] = Object.assign({ n: gsStr(x.n || k, 30), p: phFmt(x.p).slice(0, 20), src: gsStr(x.src || '', 40) }, x.how === 'pick' ? { how: 'pick' } : {}); n++; }   // how 'pick' = HB 가 손으로 고른 번호(1122-V S2d) — 저절로 맞춘 것이 덮지 않게 계정에 남긴다
  return { v: PH_V, at: (d && +d.at) || 0, by };
}
// 새로 맞춘 것을 계정 것에 더하기 — 같은 이름은 새것이 이긴다(지우지 않음). changed = 올릴 까닭이 있나 · keys = 바뀌는 이름 열쇠
//   ⚠️ 고른 것이 이긴다(1123-T 원칙 · 1122-V S2d, HB 11/26): 계정에 HB 가 고른 번호(how 'pick')가 있으면 저절로 맞춘 것은 덮지 않는다 — 다시 고른 것만 바꾼다.
//   저절로 맞춘 번호(how 없음)는 연락처 번호가 바뀌면 따라간다.
function phMerge(prev, hit, at) {
  const a = phDoc(prev), by = Object.assign({}, a.by), keys = [];
  for (const k of Object.keys(hit || {})) { const x = hit[k], o = by[k], pk = x.how === 'pick';
    if (o && o.how === 'pick' && !pk) continue;
    if (!o || o.p !== x.p || o.n !== x.n || (o.how === 'pick') !== pk) { by[k] = Object.assign({ n: x.n, p: x.p, src: x.src || '' }, pk ? { how: 'pick' } : {}); keys.push(k); } }
  return { doc: phDoc({ v: PH_V, at, by }), changed: keys.length > 0, keys };
}
// 연락처 판에 무엇을 보일까 (1122-V S2d, HB 11/26 '골라 저장해도 다시 열면 28명이 없음') — 맞춘 결과(R) + 계정 문서(doc) + 지금 고르는 것(pick)
//   예전 판은 R 의 multi · miss 만 보고 '아직 번호가 없는 분' 을 그려, 계정에 둔 번호(손으로 고른 것)가 다시 열 때마다 · 새로 고침 · 다른 기기에서 '없음' 으로 돌아왔다.
//   open = 계정에도 · 고르는 중에도 번호가 없는 분 [[이름, 까닭]] · near = 조금 달라 맞춘 분(계정에 고른 번호가 있으면 빼고) ·
//   kept = 연락처 맞추기로는 못 정하거나 고른 번호가 이기는 분 — 계정 번호로 씀 { n, p, src, how } · all = 올릴 것 · newN = 계정과 달라질 이름 수
function phPlan(R, doc, pick) {
  const by = (doc && doc.by) || {}, pk = pick || {}, open = [], near = [], kept = [], kp = (n, o) => kept.push({ n, p: o.p, src: o.src || '', how: o.how || '' });
  if (R) {
    for (const [list, why] of [[R.multi, '번호가 여럿'], [R.miss, '못 찾음']]) for (const n of list || []) { const k = gsN(n); if (pk[k]) continue; if (by[k]) kp(n, by[k]); else open.push([n, why]); }
    for (const h of Object.values(R.hit || {})) { const k = gsN(h.n), o = by[k]; if (pk[k]) continue;
      if (o && o.how === 'pick' && o.p !== h.p) kp(h.n, o); else if (h.how === 'near') near.push(h); }
  }
  const all = Object.assign({}, R ? R.hit : {}, pk);
  return { open, near, kept, all, newN: phMerge(doc, all, 0).keys.length };
}
// 글 한 조각에서 번호 있는 이름 자리들 — [[시작, 끝, 이름]] (긴 이름 먼저 · 겹치지 않게 · 앞뒤가 한글이면 다른 낱말로 보고 건너뜀 — nameSpans)
function phSpans(text, names) {
  const out = [];
  for (const n of (names || []).slice().sort((a, b) => b.length - a.length)) for (const [a, b] of nameSpans(text, n)) if (!out.some(x => a < x[1] && b > x[0])) out.push([a, b, n]);
  return out.sort((x, y) => x[0] - y[0]);
}
// 이름 → 번호 ('' = 없음)
function phOf(doc, name) { const x = doc && doc.by && doc.by[gsN(name)]; return x ? x.p : ''; }
// 그 달에 고를 수 있는 알약 — 주일 2부 · 1부 · 라이프라인 · 3부(있을 때) · 금요(있을 때)
function gsModes(d, ym) {
  const j = gsJ(d); if (!j) return [];
  const sv = new Set((j.sun || []).filter(e => e.date.slice(0, 7) === ym).map(e => e.svc));
  return GS_ORD.filter(s => sv.has(s)).concat(['fri', 'sp'].filter(k => (j[k] || []).some(e => e.date.slice(0, 7) === ym)));
}
// 월간 '부산 예배팀' — 줄 = 역할 · 열 = 주(그 예배). 그 달 내내 빈 역할 줄은 숨김.
//   중계 열: 맨 위부터 이어진 빈 줄 수(fold) — 화면이 그만큼을 '중계' 한 칸으로 접는다(시트의 합친 칸과 같은 모양)
function gsMonthTeam(d, ym, mode) {
  const j = gsJ(d); if (!j) return { cols: [], rows: [] };
  const side = mode === 'fri' || mode === 'sp' ? mode : 'sun';
  const es = (j[side] || []).filter(e => e.date.slice(0, 7) === ym && (side !== 'sun' || e.svc === mode)).slice().sort((a, b) => (a.date < b.date ? -1 : 1));
  const rows = ((j.roles || {})[side] || []).map(r => ({ k: r.k, label: gsDisp(r.label), cells: es.map(e => (e.cells || {})[r.k] || []) })).filter(r => r.cells.some(c => c.length));
  const cols = es.map((e, i) => { let fold = 0; if (e.relay) while (fold < rows.length && !rows[fold].cells[i].length) fold++;
    return { date: e.date, sun: visitSun(e.date), label: gsMd(e.date), name: side !== 'sun' ? (e.name || '') : '', relay: !!e.relay, fold }; });
  return { cols, rows };
}
// 월간 '부산 예배위원' — 줄 = 날(그 예배) · 열 = 역할(안내 · 헌금 · 봉독 · 광고). 그 달 내내 빈 열은 숨김
function gsMonthServe(d, ym, mode) {
  const j = gsJ(d); if (!j) return { cols: [], rows: [] };
  const side = mode === 'fri' || mode === 'sp' ? mode : 'sun';
  const es = (j[side] || []).filter(e => e.date.slice(0, 7) === ym && (side !== 'sun' || e.svc === mode)).slice().sort((a, b) => (a.date < b.date ? -1 : 1));
  const cols = ((j.roles || {})[side] || []).filter(r => es.some(e => ((e.cells || {})[r.k] || []).length)).map(r => ({ k: r.k, label: gsDisp(r.label) }));
  return { cols, rows: es.map(e => ({ date: e.date, sun: visitSun(e.date), label: gsMd(e.date), name: side !== 'sun' ? (e.name || '') : '', relay: !!e.relay, cells: cols.map(c => (e.cells || {})[c.k] || []) })) };
}
// 사람별 횟수 — 그 달 두 시트를 함께 센다(HB 만 보는 자리). 같은 날 · 같은 예배 · 같은 역할(예배팀 봉독 = 예배위원 봉독)은 한 번.
//   [{ name, n, parts:[{ t:'메인 건반', n }] }] — 많은 순, 같으면 이름순. 토요모임은 안 셈
function gsPeople(team, serve, ym) {
  const seen = new Set(), P = {}, wks = {};   // 특별예배는 두 시트의 이름이 다를 수 있어 gsWeek 가 짝지은 예배(id)로 같은 예배인지 본다 — 같은 날 다른 특별예배는 따로 셈
  const spId = e => { const s = visitSun(e.date), x = (wks[s] = wks[s] || gsWeek(team, serve, s)).find(y => y.side === 'sp' && y.date === e.date && y.names.includes(e.name)); return x ? x.id : e.name; };
  for (const d of [team, serve]) { const j = gsJ(d); if (!j) continue;
    for (const side of GS_SIDES) { const lab = {}; for (const r of (j.roles || {})[side] || []) lab[r.k] = gsDisp(r.label);
      for (const e of j[side] || []) { if (!e || e.date.slice(0, 7) !== ym) continue;
        for (const k of Object.keys(e.cells || {})) { const rk = gsRk(k); if (GS_NOCOUNT.includes(rk)) continue;
          for (const n of e.cells[k] || []) { const nk = gsN(n); if (!nk) continue;
            const id = e.date + '|' + side + '|' + (side === 'sp' ? spId(e) : e.svc || '') + '|' + rk + '|' + nk; if (seen.has(id)) continue; seen.add(id);
            const t = String(lab[k] || rk).replace(/#\d+$/, '');   // 역할마다 합쳐 셈(예배마다 가르면 줄이 너무 길다 — 미리보기에서 봄)
            const p = (P[nk] = P[nk] || { name: n, n: 0, parts: {} }); p.n++; p.parts[t] = (p.parts[t] || 0) + 1; } } } } }
  return Object.values(P).map(p => ({ name: p.name, n: p.n, parts: Object.entries(p.parts).map(([t, n]) => ({ t, n })).sort((a, b) => b.n - a.n || a.t.localeCompare(b.t, 'ko')) }))
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, 'ko'));
}
/* ---- 시트와 맞춰 보기 (1121-G G4, HB 결정 ③ 가 · 11/21) ----
   계정의 두 표(gsData)와 책을 견주어 **어긋난 곳만** 알린다. 견주는 곳 셋:
   ① 그 주일 부산 교역자 — 예배팀 '교역자' · 예배위원 '광고' ↔ 주일에 머무는 부산 일정(vSun)의 who
   ② 금요 인도 — 예배팀 금요 '예배 인도' · 판교중계 ↔ 방문의 lead.fri (AWAKE · REVIVED · ENCOUNTER 주만 — leadOpen)
   ③ 주일 · LL 중계 — 예배팀 2부 · 라이프라인의 판교중계 ↔ lead.sun · lead.ll (중계인지만 견준다 — 주일 이름은 견주지 않음, HB 11/22)
   이름 맞추기는 gsKeys 와 같은 규칙: 이름 + 다른 이름, 띄어쓰기 없이, 같은 열쇠가 둘이면 잇지 않음. 홀로 적힌 '목사' 같은 호칭 낱말은 이름으로 보지 않는다.
   ⛔ 책을 저절로 바꾸지 않는다 — gsFix 는 HB 가 '앱에 반영' 을 누를 때만 부른다. ⛔ 시트에 쓰지 않는다.
   넘기기: 줄마다 열쇠(key = 자리 + 앱 값 · 시트 값의 지문)를 HB 의 ui.gsk 에 — 앱이나 시트 값이 바뀌면 열쇠가 달라 다시 뜬다(이름은 열쇠에 안 든다). */
const GS_HONOR = /^(목사|전도사|강도사|사모|간사)?님?$/;   // 홀로 적힌 호칭('이가람 목사' 의 '목사')은 이름이 아니다
const GS_HONOR_TAIL = /(목사님?|전도사님?|강도사님?)$/, GS_SKIP_MAX = 60;
function gsWhoMap(book) {
  const cnt = new Map(), own = new Map();
  for (const p of live(book.people)) for (const k of new Set([p.name].concat(p.alias || []).map(gsN).filter(Boolean))) { cnt.set(k, (cnt.get(k) || 0) + 1); own.set(k, p.id); }
  const m = new Map(); for (const [k, n] of cnt) if (n === 1) m.set(k, own.get(k)); return m;
}
// 시트 이름 하나 → 사람 id ('' = 못 찾음). '이가람목사' 처럼 호칭이 붙어 있으면 떼고 한 번 더(남는 이름이 두 글자 넘을 때만)
function gsPid(map, name) { const k = gsN(name); if (map.has(k)) return map.get(k); const b = k.replace(GS_HONOR_TAIL, ''); return b !== k && b.length >= 2 && map.has(b) ? map.get(b) : ''; }
function gsResolve(map, names) { const pids = [], miss = []; for (const n of names) { const p = gsPid(map, n); if (p) { if (!pids.includes(p)) pids.push(p); } else if (!miss.includes(n)) miss.push(n); } return { pids, miss }; }
// 그 예배 칸들(같은 날 · 같은 쪽)에서 한 역할의 이름들 — '교역자#2' 같은 둘째 줄도 함께, 호칭 낱말은 뺌
function gsTake(list, pred, rk) {
  const out = []; for (const e of list || []) { if (!e || !pred(e)) continue;
    for (const k of Object.keys(e.cells || {})) if (gsRk(k) === rk) for (const n of e.cells[k] || []) if (!GS_HONOR.test(gsN(n)) && !out.includes(n)) out.push(n); }
  return out;
}
const gsSameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
function gsMissWhy(miss) { return "'" + miss.join("' · '") + "' 을(를) 사람 목록에서 찾지 못했습니다\n교역자들 탭 '다른 이름' 에 적으면 이어집니다"; }
// 시트 금요 · 주일 '예배 인도' 이름 → 앱 인도 { lead, why }. 그 부산 일정 교역자면 교역자 인도, 성도 인도자(kind lay) 한 분이면 그분
function gsLeadOf(book, map, v, ns) {
  const r = gsResolve(map, ns); if (r.pids.some(p => v.who.includes(p))) return { lead: { m: 'staff' }, why: '' };
  if (r.miss.length) return { lead: null, why: gsMissWhy(r.miss) };
  const ps = r.pids.map(id => live(book.people).find(p => p.id === id)), lay = ps.filter(p => p && p.kind === 'lay');
  if (ps.length === 1 && lay.length === 1) return { lead: { m: 'lay', p: lay[0].id }, why: '' };
  return { lead: null, why: ps.length > 1 ? '시트에 인도자가 여럿입니다 — 부산 일정 판에서 정해 주세요' : "'" + ns.join(' · ') + "' 님은 그 부산 일정 교역자도 성도 인도자도 아닙니다" };
}
function gsSameLead(a, b) { return !a && !b ? true : !a || !b ? false : a.m === b.m && (a.m !== 'lay' || (a.p || '') === (b.p || '')); }
// 어긋난 곳들 — [{ id, key, kind: 'who' | 'lead', svc, date, label, app, sheet: [{ label, text }], want, fix, why, visit }]
//   fix = '앱에 반영' 이 할 일(null = 앱에서 고칠 수 없음 → why 에 까닭) · want = 반영한 뒤 앱 값의 글
function gsDiff(book, team, serve, from, to) {
  const T = gsJ(team), V = gsJ(serve); if (!T && !V) return [];
  const map = gsWhoMap(book), vs = live(book.visits), out = [], inR = d => gsYmdOk(d) && d >= from && d <= to;
  const nm = id => { const p = book.people.find(x => x.id === id); return p && !p.del ? p.name : '(지운 사람)'; }, names = ids => ids.map(nm).join(' · ') || '비움';
  const leadT = (l, v) => !l ? '비움' : l.m === 'relay' ? '중계' : l.m === 'lay' ? (l.p ? nm(l.p) : '성도 인도자') + ' 인도' : '교역자 인도' + (v && v.who.length ? '(' + names(v.who) + ')' : '');
  const push = (x) => { x.id = x.kind === 'who' ? 'who|' + x.date : 'lead|' + x.svc + '|' + x.date; x.key = x.id + '|' + gsHash(x.app + '>' + x.sheet.map(s => s.label + ':' + s.text).join('/')); out.push(x); };
  // ① 부산 교역자
  const suns = new Set(); for (const j of [T, V]) for (const e of (j && j.sun) || []) if (e && inR(e.date) && dowOf(e.date) === 0) suns.add(e.date);
  for (const sun of [...suns].sort()) {
    const on = e => e.date === sun, src = [['예배팀 교역자', gsTake(T && T.sun, on, '교역자')], ['예배위원 광고', gsTake(V && V.sun, on, '광고')]]
      .filter(x => x[1].length).map(([label, ns]) => Object.assign({ label, names: ns }, gsResolve(map, ns)));
    if (!src.length) continue;   // 시트에 아직 안 적었으면 견주지 않는다
    const here = vs.filter(v => vSun(v) === sun), app = [...new Set(here.flatMap(v => v.who))];
    if (src.every(s => !s.miss.length && gsSameSet(s.pids, app))) continue;
    const miss = [...new Set(src.flatMap(s => s.miss))]; let fix = null, why = '';
    if (miss.length) why = gsMissWhy(miss);
    else if (src.length > 1 && !gsSameSet(src[0].pids, src[1].pids)) why = '두 시트의 교역자가 서로 다릅니다\n시트를 먼저 맞춰 주세요';
    else if (here.length > 1) why = '그 주일에 머무는 부산 일정이 둘입니다\n부산 일정 판에서 고쳐 주세요';
    else if (!here.length && vs.some(v => visitSun(v.date) === sun)) why = '그 주 부산 일정이 주일에 머물지 않습니다\n부산 일정 판에서 고쳐 주세요';
    else fix = here.length ? { visit: here[0].id, who: src[0].pids.slice(0, 6) } : { visit: visitId(sun), make: true, who: src[0].pids.slice(0, 6) };
    push({ kind: 'who', svc: '', date: sun, label: '부산 교역자', app: here.length ? names(app) : '부산 일정 없음', sheet: src.map(s => ({ label: s.label, text: s.names.join(' · ') })),
      want: fix ? (fix.make ? '새 부산 일정 · ' : '') + names(fix.who) : '', fix, why, visit: here.length === 1 ? here[0].id : '' });
  }
  // ② 금요 인도 · ③ 주일 · LL 중계 — 그 날을 맡는 부산 일정이 꼭 하나일 때만(없으면 '부산 일정이 아직 없습니다' 알림이 이미 말한다)
  const one = (svc, d) => { const h = vs.filter(v => leadDate(v, svc) === d && leadOpen(v, svc)); return h.length === 1 ? h[0] : null; };
  for (const e of (T && T.fri) || []) {
    if (!e || !inR(e.date) || dowOf(e.date) !== 5) continue; const v = one('fri', e.date); if (!v) continue;
    const ns = gsTake([e], () => true, '예배인도'); if (!e.relay && !ns.length) continue;
    const cur = leadOf(v, 'fri'), r = e.relay ? { lead: { m: 'relay' }, why: '' } : gsLeadOf(book, map, v, ns);
    if (r.lead && gsSameLead(cur, r.lead)) continue;
    let fix = r.lead ? { visit: v.id, svc: 'fri', lead: r.lead } : cur && cur.m === 'relay' ? { visit: v.id, svc: 'fri', lead: null } : null;   // 이름을 못 이어도 '중계가 아님' 은 확실하다 → 비움
    if (fix && fix.lead && fix.lead.m === 'staff' && !stayDates(v).includes(e.date)) fix.addDay = DOW[dowOf(e.date)];   // 교역자 인도 날은 머무는 날이어야 보인다(evFixDays 와 같은 결)
    push({ kind: 'lead', svc: 'fri', date: e.date, label: (friName(visitSun(e.date)) || e.name || '금요') + ' 예배 인도', app: leadT(cur, v),
      sheet: [{ label: '예배팀 예배 인도', text: e.relay ? GS_RELAY : ns.join(' · ') }], want: fix ? leadT(fix.lead, v) + (fix.addDay ? ' · 머무는 날에 ' + fix.addDay + ' 더함' : '') : '', fix, why: r.why, visit: v.id });
  }
  for (const e of (T && T.sun) || []) {
    if (!e || !inR(e.date) || dowOf(e.date) !== 0 || (e.svc !== '2' && e.svc !== 'LL')) continue;
    const svc = e.svc === '2' ? 'sun' : 'll', v = one(svc, e.date); if (!v) continue;
    const cur = leadOf(v, svc), relay = !!(cur && cur.m === 'relay'); if (!!e.relay === relay) continue;
    if (!e.relay && !Object.keys(e.cells || {}).length) continue;   // 빈 열(아직 안 적음)은 '중계 아님' 으로 읽지 않는다
    const ns = gsTake([e], () => true, '예배인도'), r = e.relay ? { lead: { m: 'relay' }, why: '' } : ns.length ? gsLeadOf(book, map, v, ns) : { lead: null, why: '' };
    const fix = { visit: v.id, svc, lead: r.lead };
    if (fix.lead && fix.lead.m === 'staff' && !stayDates(v).includes(e.date)) fix.addDay = DOW[dowOf(e.date)];
    push({ kind: 'lead', svc, date: e.date, label: (svc === 'sun' ? '주일예배(2부)' : '라이프라인') + ' 중계', app: leadT(cur, v),
      sheet: [{ label: '예배팀 ' + GS_SVC_NAME[e.svc], text: e.relay ? GS_RELAY : '중계 아님' + (ns.length ? ' · 예배 인도 ' + ns.join(' · ') : '') }],
      want: leadT(fix.lead, v) + (fix.addDay ? ' · 머무는 날에 ' + fix.addDay + ' 더함' : ''), fix, why: r.lead || e.relay ? '' : '시트가 중계가 아니어서 인도를 비워 둡니다' + (r.why ? '\n' + r.why : ''), visit: v.id });
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
// '앱에 반영' — HB 가 누를 때만. 바뀌었으면 true. 한 칸만 바꾼다(그 방문의 who · 또는 lead 한 칸, 교역자 인도면 그 요일을 머무는 날에)
function gsFix(book, f, by, now) {
  if (!f || typeof f.visit !== 'string') return false;
  const v = live(book.visits).find(x => x.id === f.visit);
  if (Array.isArray(f.who)) { if (!f.who.length) return false;
    if (!v) return !!f.make && put(book, 'visits', { id: f.visit, who: f.who }, by, now);
    return !gsSameSet(v.who, f.who) && put(book, 'visits', Object.assign({}, v, { who: f.who }), by, now); }
  if (!v || !LEAD_SVC.includes(f.svc)) return false;
  const lead = Object.assign({}, v.lead || {}); if (f.lead) lead[f.svc] = f.lead; else delete lead[f.svc];
  const nv = Object.assign({}, v, { lead }); if (f.addDay) nv.days = sortDays(v.date, (v.days || defaultDays(v.date)) + f.addDay);
  if (gsSameLead(leadOf(v, f.svc), f.lead) && nv.days === v.days) return false;
  return put(book, 'visits', nv, by, now);
}
// 넘긴 줄 열쇠 목록(ui.gsk) — 꼴이 맞는 것만, 나중 것 GS_SKIP_MAX 개
function gsSkipNorm(a) { return (Array.isArray(a) ? a : []).filter(x => typeof x === 'string' && /^[\w|-]{1,80}$/.test(x)).filter((x, i, s) => s.indexOf(x) === i).slice(-GS_SKIP_MAX); }
/* ---- 알림 (1123-B B4, HB 결정 E1 줄마다 · E2 예배 인도 · 음향 · 봉독 · E3 잠금 화면 이름 괜찮음 · 11/23) ----
   교역자마다 자기 알림을 만든다(메뉴 → 계정 → 내 알림). 서버(wallet-functions/src/rotapush.js)가 정한 때에 그 주 시트 표로 글을 만들어 보낸다.
   ⚠️ 이 판단은 서버와 **한 벌**이다 — 서버는 이 덩어리를 tools/make-rotapush-core.sh 로 떼어 쓴다(rotation-core.gen.js). 서버에 같은 규칙을 따로 쓰지 말 것.
   알림 하나 = { id, n 이름, on, svcs 예배(fri · 1 · 2 · 3 · LL), roles 갈래(교역자 + 여덟 갈래), shape lines | one | kt(+ kt 프리셋 id),
                 when [{ d 이틀 전 -2 · 전날 -1 · 당일 0, t 'HH:MM', w all | mine(내 부산 주만) }], open svc | ppl | kt | mine }
   때는 예배 날 기준 — 금요는 금요일(전날 = 목), 주일 예배는 주일(전날 = 토). 한 번에 그 날 예배들을 한 통으로. 고른 것이 그 날 표에 없으면 보내지 않는다.
   저장은 서버만 읽고 쓰는 rotapush/{uid}(보안 규칙에 없음) — 책 · ui · staff 칸에 넣지 않는다. 시각은 한국 시각. */
const RP_SVCS = [['fri', '금요'], ['1', '1부'], ['2', '2부'], ['3', '3부'], ['LL', '라이프라인']];
const RP_ROLES = ['교역자'].concat(GS_BRIEF.map(x => x[0]));   // 교역자 = 그 주 부산 일정에 든 분(책 visits — ktStaff)
const RP_SHORT = { '예배 인도': '인도' };
const RP_SHAPES = [['lines', '줄마다'], ['one', '한 줄로'], ['kt', '카톡 글 프리셋']];
const RP_OPEN = [['svc', '예배 순서 · 예배별'], ['ppl', '예배 순서 · 사람별'], ['kt', '카톡 글'], ['mine', '내 일정']];
const RP_DAYS = [[-2, '이틀 전'], [-1, '전날'], [0, '당일']];
const RP_MAX = { alerts: 6, when: 4, name: 20, body: 600, fired: 60 };
const RP_LATE = 10 * 60000;   // 틱이 늦어도 10분 안이면 보낸다 — 그보다 늦은 알림은 버린다
const RP_APP = 'https://sweeter.my/rotation/';
const RP_DEF = { id: 'a1', n: '주일 섬김', on: true, svcs: ['2'], roles: ['예배 인도', '음향', '합독'], shape: 'lines', kt: '', when: [{ d: -1, t: '20:00', w: 'all' }], open: 'svc' };
function rpHm(s) { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s == null ? '' : s).trim()); if (!m || +m[1] > 23 || +m[2] > 59) return ''; return String(+m[1]).padStart(2, '0') + ':' + m[2]; }
function rpWhen(w) { w = w || {}; return { d: RP_DAYS.some(x => x[0] === +w.d) && w.d !== '' && w.d != null ? +w.d : -1, t: rpHm(w.t) || '20:00', w: w.w === 'mine' ? 'mine' : 'all' }; }
// 한 줄 다듬기 — 모르는 값은 버리고 기본으로. id 가 틀리면 fb 로
function rpOne(o, fb) {
  if (!o || typeof o !== 'object') return null;
  const pick = (xs, list) => list.map(x => x[0] !== undefined && Array.isArray(x) ? x[0] : x).filter(k => (Array.isArray(xs) ? xs : []).includes(k));
  const svcs = pick(o.svcs, RP_SVCS), roles = pick(Array.isArray(o.roles) ? o.roles.map(x => x === '봉독' ? '합독' : x) : o.roles, RP_ROLES), seen = new Set(), when = [];
  for (const w of Array.isArray(o.when) ? o.when : []) { const x = rpWhen(w), k = x.d + '|' + x.t; if (seen.has(k)) continue; seen.add(k); when.push(x); if (when.length >= RP_MAX.when) break; }
  return { id: typeof o.id === 'string' && /^[A-Za-z0-9_-]{1,20}$/.test(o.id) ? o.id : fb || 'a1', n: String(o.n == null ? '' : o.n).replace(/\s+/g, ' ').trim().slice(0, RP_MAX.name) || '알림',
    on: o.on !== false, svcs: svcs.length ? svcs : ['2'], roles, shape: RP_SHAPES.some(x => x[0] === o.shape) ? o.shape : 'lines',
    kt: typeof o.kt === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(o.kt) ? o.kt : '', when: when.length ? when : [rpWhen({})], open: RP_OPEN.some(x => x[0] === o.open) ? o.open : 'svc' };
}
// 목록 다듬기 — 6개까지 · 같은 id 는 뒤의 것을 새 id 로
function rpNorm(list) {
  const out = [], ids = new Set();
  for (const o of Array.isArray(list) ? list : []) { let x = rpOne(o, ''); if (!x) continue;
    if (ids.has(x.id)) { let i = 1; while (ids.has('a' + i)) i++; x.id = 'a' + i; }
    ids.add(x.id); out.push(x); if (out.length >= RP_MAX.alerts) break; }
  return out;
}
function rpDefault() { return rpOne(JSON.parse(JSON.stringify(RP_DEF))); }
function rpNewId(list) { const ids = new Set(rpNorm(list).map(x => x.id)); let i = 1; while (ids.has('a' + i)) i++; return 'a' + i; }
// 한국 시각
function rpMs(ymd, hm) { return Date.parse(ymd + 'T' + hm + ':00+09:00'); }
function rpYmd(ms) { return new Date(ms + 9 * 3600e3).toISOString().slice(0, 10); }
// from < 보낼 때 <= to 인 것 — [{ id, a, w, date: 예배 날, at, key }] (때 차례). 열쇠 = 알림 · 예배 날 · 때 → 두 번 보내지 않는 데 쓴다
function rpDue(alerts, from, to) {
  const out = []; if (!(to > from)) return out;
  const d0 = rpYmd(from), d1 = addDays(rpYmd(to), 2);
  for (const a of rpNorm(alerts)) { if (!a.on) continue; const wd = new Set(a.svcs.map(s => (s === 'fri' ? 5 : 0)));
    for (let D = d0; D <= d1; D = addDays(D, 1)) { if (!wd.has(new Date(D + 'T00:00:00Z').getUTCDay())) continue;
      for (const w of a.when) { const at = rpMs(addDays(D, w.d), w.t); if (at > from && at <= to) out.push({ id: a.id, a, w, date: D, at, key: a.id + '|' + D + '|' + w.d + '|' + w.t }); } } }
  return out.sort((x, y) => x.at - y.at || (x.key < y.key ? -1 : x.key > y.key ? 1 : 0));
}
// 다음 보낼 때(ms) — 9일 안에 없으면 null(켠 알림이 없을 때)
function rpNext(alerts, now) { const xs = rpDue(alerts, now, now + 9 * 864e5); return xs.length ? xs[0].at : null; }
// 무엇을 더 읽어야 하나 — book: 교역자 · 내 부산 주만 · 카톡 글({교역자}) / kt: 카톡 글 프리셋
function rpNeeds(a) { a = rpOne(a) || rpDefault(); return { book: a.roles.includes('교역자') || a.when.some(w => w.w === 'mine') || a.shape === 'kt', kt: a.shape === 'kt' }; }
// 그 주 부산 일정에 내가 들었나 (책 visits 한 곳 · 사람은 계정 이메일로)
function rpMine(book, email, sun) { const p = personByEmail(normBook(book), email); return !!p && gsInWeek(normBook(book), p.id, sun); }
function rpSvcKey(x) { return x.side === 'fri' ? 'fri' : x.svc; }   // 특별예배(sp)는 '' — 역할별 카톡 · 문자 묶음에는 없음
function rpSvcLabel(x, short) { return x.side === 'fri' ? (x.name || '금요') : x.svc === 'LL' ? (short ? 'LL' : '라이프라인') : GS_SVC_NAME[x.svc] || ''; }
function rpDayWord(date, today) {
  const n = gsYmdOk(today) ? Math.round((Date.parse(date) - Date.parse(today)) / 864e5) : 99;
  return n === 0 ? '오늘' : n === 1 ? '내일' : n === 2 ? '모레' : mdOf(date);
}
// 알림 글 — c = { team, serve, date: 예배 날, today: 보내는 날, staff:[이름], kts:[{ id, n, t }] } → { title, body } | null(보낼 것 없음)
//   줄마다(E1): '예배 인도 한도윤\n음향 문이든\n봉독 고은결' — 그 날 예배가 여럿이면 줄 앞에 예배 이름 · 중계면 '1부 분당 중계'
//   한 줄로: '인도 한도윤 · 음향 문이든 · 봉독 고은결' / 카톡 글: 그 프리셋을 ktFill 그대로({본문} 줄은 빠짐 — 알림 서버는 Monday 를 안 읽음)
function rpMsg(a, c) {
  a = rpOne(a); c = c || {}; if (!a || !gsYmdOk(c.date)) return null;
  const sun = visitSun(c.date), wk = gsWeek(c.team, c.serve, sun).filter(x => x.date === c.date && a.svcs.includes(rpSvcKey(x)));
  if (!wk.length) return null;
  const fri = wk.every(x => x.side === 'fri'), suns = wk.filter(x => x.side === 'sun');
  const what = fri ? (wk[0].name || '금요예배') : suns.length === 1 ? '주일 ' + rpSvcLabel(suns[0], true) : '주일예배';
  const title = rpDayWord(c.date, c.today) + ' 부산 ' + what, staff = (c.staff || []).filter(Boolean);
  let body = '';
  const kt = a.shape === 'kt' ? (c.kts || []).find(y => y && y.id === a.kt && y.t) : null;
  if (kt) body = ktFill(kt.t, { team: c.team, serve: c.serve, sun, today: c.today, txt: '', staff, verses: null }).text;
  else { const one = a.shape === 'one', many = wk.length > 1, rows = [];
    const roles = a.shape === 'kt' && !a.roles.length ? RP_DEF.roles : a.roles;   // 카톡 글 프리셋이 지워졌으면 기본 셋으로
    if (roles.includes('교역자') && staff.length) rows.push('교역자 ' + staff.join(', '));
    for (const x of wk) { const lab = many ? rpSvcLabel(x, one) + ' ' : '';
      const n0 = rows.length;   // 이름 적힌 역할 먼저, 중계면 '분당 중계' 를 뒤에 (⑨-1b 2-1 — 일부 역할만 중계인 예배도 이름은 보임)
      for (const r of roles) { if (r === '교역자') continue; const ns = ktNames(x, r); if (ns.length) rows.push(lab + (one ? RP_SHORT[r] || r : r) + ' ' + ns.join(', ')); }
      if (x.relay) rows.push(lab + '분당 중계'); else if (rows.length === n0) continue; }
    body = rows.join(one ? ' · ' : '\n'); }
  body = String(body || '').trim(); if (!body) return null;
  return { title: title.slice(0, 40), body: body.length > RP_MAX.body ? body.slice(0, RP_MAX.body - 1) + '…' : body };
}
// 누르면 갈 곳 — 앱이 ?rp= 를 읽어 그 주 예배 순서 판(예배별 · 사람별 · 카톡 글) 또는 내 일정을 연다
function rpLink(a, date) { a = rpOne(a) || rpDefault(); return RP_APP + '?rp=' + a.open + (gsYmdOk(date) ? '&d=' + date : ''); }
function rpLinkRead(search) {
  const q = /[?&]rp=([a-z]+)/.exec(String(search || '')), d = /[?&]d=(\d{4}-\d{2}-\d{2})\b/.exec(String(search || ''));
  if (!q || !RP_OPEN.some(x => x[0] === q[1])) return null; return { open: q[1], date: d && gsYmdOk(d[1]) ? d[1] : '' };
}
// 미리보기 · 시험 — today 부터 5주 안에서 그 알림이 처음 말할 예배 날의 글. → { date, d, msg } | null
function rpPreview(a, c) {
  a = rpOne(a); c = c || {}; if (!a || !gsYmdOk(c.today)) return null;
  const wd = new Set(a.svcs.map(s => (s === 'fri' ? 5 : 0)));
  for (let D = c.today, i = 0; i < 36; i++, D = addDays(D, 1)) { if (!wd.has(new Date(D + 'T00:00:00Z').getUTCDay())) continue;
    const staff = typeof c.staffOf === 'function' ? c.staffOf(visitSun(D)) : c.staff;
    const msg = rpMsg(a, Object.assign({}, c, { date: D, staff })); if (msg) return { date: D, msg }; }
  return null;
}
// 목록에 보일 한 줄 — '2부 · 예배 인도 · 음향 · 봉독 · 전날 20:00'
function rpWhenText(w) { w = rpWhen(w); return (RP_DAYS.find(x => x[0] === w.d) || RP_DAYS[1])[1] + ' ' + w.t + (w.w === 'mine' ? ' · 내 부산 주만' : ''); }
function rpSummary(a) {
  a = rpOne(a) || rpDefault(); const sv = RP_SVCS.filter(x => a.svcs.includes(x[0])).map(x => x[0] === 'LL' ? 'LL' : x[1]).join(' · ');
  const what = a.shape === 'kt' ? '카톡 글' : a.roles.length ? a.roles.join(' · ') : '고른 정보 없음';
  return sv + ' — ' + what + ' — ' + a.when.map(rpWhenText).join(' / ');
}
/* ---- 내 자리 변경 알림 (1128 F1, HB 11/28) → 내 섬김 일정 변경 알림 (1207-R R6, HB 12/7) ----
   HB 가 교역자 본인의 분당 자리(slots — 설교 · 헌금 · 예배인도 · WN 광고 · 특별예배 자리)나 그분이 든 부산 일정(visits — 배정 · 빠짐 · 머무는 날)을 바꾸면,
   마지막 변경 뒤 CHG_QUIET(1시간) 동안 더 안 바뀌었을 때 그분께 한 통. 넣었다 뺀 것(되돌린 것) · 남의 자리 · 지난 날은 안 보낸다. HB 자신에게는 안 보낸다(서버).
   R6: 그분이 (전에도 지금도) 든 부산 일정의 갈래 일곱(CHG_ASP)도 — 숙소 · 교통편 · 예배 인도 · 모임 · 동행 · 중요 메모 + 특이사항 · 토요 모임 대처.
   분당 특별예배 자리는 그 예배 이름 · 시각이 바뀌어도(자리 모양 '1' + 예배 지문).
   ⛔ 숙소 금액 · 취소 기한 · 환불 불가(STAY_PRIV)는 지문에도 글에도 넣지 않는다. 일반 메모(note) · 부산 상영 · 전달 글 · 분당 자리 글 칸도 안 센다(HB 12/7).
   ⛔ 교역자 칸에서 받아들인 것(absorb)은 안 센다 — HB 앱이 기준 책에도 같이 받아들인다(chgBaseAbsorb).
   기록 = 책 문서 맨 위 chg = { '사람 id|줄 id[|갈래]': { o: 처음 모양, t: 고친 때 } } + chgAt(마지막 변경 때) — HB 앱 cloudSave 가 책과 같은 쓰기로(이름 · 글 없음, 모양은 지문 · 개수만).
   모양(chgSig) = 자리 '1'(+ 특별예배 지문) 듦 · 부산 일정 'v' + 머무는 날 · 갈래 = 글자 하나 + 개수 · 지문 · '' 안 듦. o 가 없으면(서버가 막 비운 틈에 쓴 것) 처음 모양을 몰라 지금 모양대로 알린다.
   ⚠️ 서버(rotapush.js)와 한 벌 — 서버는 rotation-core.gen.js 로 이것을 쓴다. 책의 쓰는 칸(WRITE_FIELD)과 상관없다. */
const CHG_QUIET = 60 * 60000, CHG_MAX = 400, CHG_SHOW = 3;
const CHG_PID = /^[A-Za-z0-9_-]{1,40}$/;
const CHG_ASP = { s: '숙소', t: '교통편', l: '예배 인도', m: '모임', c: '동행', n: '중요 메모 · 특이사항', w: '토요 모임 대처' };
const CHG_LISTS = ['slots', 'visits', 'specs', 'sbk', 'sats'];   // 기준 책(chgBase)에 두는 목록 — 모양을 셀 때 보는 것만
function chgH(x, n) { return hashStr(JSON.stringify(x === undefined ? null : x)).padStart(7, '0').slice(-n); }
function chgCnt(n) { return String(Math.min(9, n)); }
// 갈래 모양 — 그 부산 일정의 그 갈래만 (사람과 상관없음 — 들었는지는 chgSig 가 먼저 봄)
function chgAspSig(book, v, a) {
  if (a === 's') {
    const st = v.stay || [], bk = stayBks(book, v), ok = st.filter(s => s.status !== 'cancel');
    return 's' + chgCnt(ok.length) + chgH(ok.map(s => [s.kind, s.name, s.for]), 4)
      + chgH(st.map((s, i) => [s.status, s.nights, s.for, s.ref || '', bk[i]]), 3) + chgCnt(st.reduce((n, s) => n + ((s.imgs || []).length), 0));
  }
  if (a === 't') return 't' + chgCnt((v.travel || []).length) + chgH(v.travel || [], 6);
  if (a === 'l') return 'l' + chgH([v.lead || {}, v.evs || [], v.title || ''], 6);
  if (a === 'm') return 'm' + (v.meet ? 1 : 0) + chgH(v.meet ? [v.meet.k, v.meet.g, v.meet.n, v.meet.who, v.meet.memo] : null, 6);
  if (a === 'c') return 'c' + chgCnt((v.mates || []).length) + chgH(v.mates || [], 6);
  if (a === 'n') return 'n' + chgH([v.hot || '', v.issues || []], 6);
  if (a === 'w') return 'w' + chgH(live((book && book.sats) || []).filter(x => x.date === v.date).sort((x, y) => (x.id < y.id ? -1 : 1)).map(x => [x.m, x.c, x.names, x.memo]), 6);
  return '';
}
function chgSig(row, pid, book, asp) {
  if (!row || row.del || !Array.isArray(row.who) || !row.who.includes(pid)) return '';
  if (/^v\|/.test(row.id)) return asp ? chgAspSig(book || {}, row, asp) : 'v' + (row.days || defaultDays(row.date));
  const sp = book && specOf(book, row.date, row.id.split('|')[1]);
  return sp ? '1' + chgH([sp.n, sp.t || ''], 5) : '1';
}
// 열쇠 '사람 id|줄 id[|갈래]' → { pid, id, list, date, asp? } | null (줄 id = 자리 '날짜|예배|역할' · 부산 일정 'v|날짜', 갈래 = CHG_ASP 글자)
function chgKey(k) {
  k = String(k == null ? '' : k); const i = k.indexOf('|'); if (i < 1) return null;
  const pid = k.slice(0, i), id = k.slice(i + 1); if (!CHG_PID.test(pid)) return null;
  if (/^v\|\d{4}-\d{2}-\d{2}$/.test(id) && isYmd(id.slice(2))) return { pid, id, list: 'visits', date: id.slice(2) };
  const va = /^(v\|(\d{4}-\d{2}-\d{2}))\|([a-z])$/.exec(id);
  if (va) return isYmd(va[2]) && CHG_ASP[va[3]] ? { pid, id: va[1], list: 'visits', date: va[2], asp: va[3] } : null;
  const [date, svc, role] = id.split('|'); if (id.split('|').length !== 3 || !isYmd(date) || !(SVC[svc] || isSpec(svc)) || !ROLE[role]) return null;
  return { pid, id, list: 'slots', date };
}
// 계정 문서의 chg 다듬기 — 꼴이 틀린 줄은 버리고 CHG_MAX 개까지
function chgNorm(o) {
  const out = {}; if (!o || typeof o !== 'object' || Array.isArray(o)) return out; let n = 0;
  for (const k of Object.keys(o).sort()) { const e = o[k]; if (!chgKey(k) || !e || typeof e !== 'object') continue;
    const x = { t: num(e.t) }; if (typeof e.o === 'string' && e.o.length <= 12) x.o = e.o; out[k] = x; if (++n >= CHG_MAX) break; }
  return out;
}
// 옛 책 → 새 책에서 사람마다 바뀐 모양 — [{ k, o, n }] (오늘 앞 날짜는 안 셈). 두 책은 normBook 한 것(또는 chgBase)
function chgOf(a, b, today) {
  const out = [], asps = Object.keys(CHG_ASP);
  for (const list of ['slots', 'visits']) {
    const A = new Map(((a && a[list]) || []).map(x => [x.id, x])), B = new Map(((b && b[list]) || []).map(x => [x.id, x]));
    for (const id of new Set([...A.keys(), ...B.keys()])) {
      const x = A.get(id), y = B.get(id);
      const row = y || x; if (!row || !isYmd(row.date) || (today && row.date < today)) continue;
      const ps = new Set([...((x && !x.del && x.who) || []), ...((y && !y.del && y.who) || [])]);
      for (const p of ps) { if (!CHG_PID.test(p)) continue; const o = chgSig(x, p, a), n = chgSig(y, p, b); if (o !== n && chgKey(p + '|' + id)) out.push({ k: p + '|' + id, o, n });
        if (list === 'visits' && o && n) for (const s of asps) { const ao = chgSig(x, p, a, s), an = chgSig(y, p, b, s); if (ao !== an) out.push({ k: p + '|' + id + '|' + s, o: ao, n: an }); } }   // 갈래는 전에도 지금도 든 분만 — 새로 배정된 분은 '배정' 한 줄로
    }
  }
  return out.sort((x, y) => (x.k < y.k ? -1 : x.k > y.k ? 1 : 0));
}
// 기준 책에 교역자 칸을 받아들인 모양 — HB 앱이 받아들인 것(교역자가 적은 숙소 · 교통 · 모임)을 변경으로 세지 않게. base = chgBase, book = 지금 책(사람 · 이메일)
function chgBaseAbsorb(base, book, staffs) {
  if (!base) return base; const mix = Object.assign({}, book); for (const l of CHG_LISTS) mix[l] = base[l] || [];
  const r = absorb(mix, staffs); return r.changed.length ? chgBase(r.book) : base;
}
function chgBase(book) { const o = {}; for (const l of CHG_LISTS) o[l] = (book && book[l]) || []; return JSON.parse(JSON.stringify(o)); }
// 이번 바뀐 것 → 계정에 합쳐 쓸 조각(set merge). 이미 기다리는 줄은 처음 모양(o)을 그대로 두고 때만 — 그래야 되돌린 것을 알아본다
function chgPut(pend, list, now) {
  pend = chgNorm(pend); const patch = {}; let n = Object.keys(pend).length;
  for (const c of list || []) { if (!c || !chgKey(c.k)) continue;
    if (pend[c.k]) patch[c.k] = { t: now };
    else if (n < CHG_MAX) { patch[c.k] = { o: String(c.o || ''), t: now }; n++; } }
  return patch;
}
// 글에 쓰는 날짜 — '12/19(토)'
function chgDay(d) { return mdOf(d) + '(' + DOWS[dowOf(d)] + ')'; }
// 머무는 날 → '12/19(토) ~ 12/20(주일)' (하루면 하나)
function chgSpan(date, days) { const ds = stayDates({ date, days }); return ds.length > 1 ? chgDay(ds[0]) + ' ~ ' + chgDay(ds[ds.length - 1]) : chgDay(ds[0] || date); }
// 숙소 이름 — 호텔은 이름, 성도님 댁은 '성도님 댁'만(잠금 화면에 집 주인 이름이 뜨지 않게, HB 12/7)
function chgStayNames(v) { return (v.stay || []).filter(s => s.status !== 'cancel').map(s => (s.for ? s.for + ' ' : '') + (s.kind === 'home' ? '성도님 댁' : s.name || '호텔')).join(' · '); }
function chgTravel(v) { return (v.travel || []).map(t => [t.dir === 'up' ? '↑' : '↓', t.time, t.mode].filter(Boolean).join(' ')).join(' · '); }
function chgMeet(m) { return !m ? '' : m.k === 'dept' ? m.g || MEET_K.dept : MEET_K[m.k] + (m.n ? ' ' + m.n + '차' : ''); }   // 새가족 이름 · 메모는 안 씀
const chgP = (t) => (t ? '(' + t + ')' : '');
// 갈래 한 줄 — o · n 은 그 갈래 모양
function chgAspText(v, a, o, n) {
  const oc = o ? +o[1] : -1, nc = +n[1];
  if (a === 's') { const nm = chgStayNames(v);
    if (!nc) return '부산 숙소가 비었습니다';
    if (oc === 0) return '부산 숙소가 정해졌습니다' + chgP(nm);
    if (o && o.slice(2, 6) !== n.slice(2, 6)) return '부산 숙소가 바뀌었습니다' + chgP(nm);
    if (o && o.slice(6, 9) === n.slice(6, 9) && +n[9] > +o[9]) return '부산 숙소 예약 사진이 올라왔습니다' + chgP(nm);
    return '부산 숙소 정보가 바뀌었습니다' + chgP(nm); }
  if (a === 't') { if (!nc) return '부산 교통편이 비었습니다'; return (oc === 0 ? '부산 교통편이 정해졌습니다' : '부산 교통편이 바뀌었습니다') + chgP(chgTravel(v)); }
  if (a === 'm') { if (!nc) return '부산 모임이 빠졌습니다'; return (oc === 0 ? '부산 모임이 정해졌습니다' : '부산 모임이 바뀌었습니다') + chgP(chgMeet(v.meet)); }
  if (a === 'l') return '부산 예배 인도가 바뀌었습니다';
  if (a === 'c') return '부산 동행이 바뀌었습니다';
  if (a === 'n') return '부산 일정 중요 메모 · 특이사항이 바뀌었습니다';
  return '토요 모임 대처가 바뀌었습니다';
}
// 한 사람 몫 알림 줄 — 지금 책과 처음 모양을 다시 맞춰 되돌린 것은 뺌 → [{ date, k, text }] (날짜 차례 · 같은 날은 열쇠 차례)
function chgLines(book, chg, pid, today) {
  book = normBook(book); const out = [], c = chgNorm(chg), asps = Object.keys(CHG_ASP);
  for (const k of Object.keys(c)) { const K = chgKey(k); if (!K || K.pid !== pid || (today && K.date < today)) continue;
    const row = book[K.list].find(x => x.id === K.id), o = c[k].o;
    if (K.asp) {   // 갈래 — 지금 든 일정만 · 이번에 새로 배정된 일정은 '배정' 한 줄로(갈래 줄은 안 붙임)
      if (!chgSig(row, pid)) continue; const m = c[pid + '|' + K.id]; if (m && m.o === '') continue;
      const n = chgSig(row, pid, book, K.asp); if (o !== undefined && o === n) continue;
      out.push({ date: K.date, k, text: chgDay(K.date) + ' ' + chgAspText(row, K.asp, o, n), r: 2 + asps.indexOf(K.asp) }); continue; }
    const n = chgSig(row, pid, book);
    if (o !== undefined && (o === n || (o === '1' && n[0] === '1'))) continue;   // 넣었다 뺀 것 · 머무는 날을 되돌린 것 (옛 '1' 은 특별예배 지문 없이 적은 것 — 같은 자리)
    const d = chgDay(K.date) + ' ';
    let text;
    if (K.list === 'slots') { const [, svc, role] = K.id.split('|'), lb = slotLabelB(book, K.date, svc, role);
      text = !n ? d + lb + '에서 빠지셨습니다' : o && o[0] === '1' ? d + lb + ' 예배 이름 · 시각이 바뀌었습니다' : d + lb + '에 배정되었습니다'; }
    else if (!n) text = d + '부산 일정에서 빠지셨습니다';
    else if (o && o[0] === 'v') text = '부산 일정 머무는 날이 ' + chgSpan(K.date, n.slice(1)) + '로 바뀌었습니다';
    else text = chgSpan(K.date, n.slice(1)) + ' 부산 일정에 배정되었습니다';
    out.push({ date: K.date, k, text, r: K.list === 'slots' ? 0 : 1 });
  }
  return out.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : x.r !== y.r ? x.r - y.r : x.k < y.k ? -1 : 1)).map(x => ({ date: x.date, k: x.k, text: x.text }));
}
// 알림 글 — 세 건까지는 다 · 넘으면 두 줄 + '외 n건'. 누르면 내 일정
function chgMsg(lines) {
  if (!lines || !lines.length) return null;
  const body = lines.length <= CHG_SHOW ? lines.map(x => x.text) : lines.slice(0, 2).map(x => x.text).concat('외 ' + (lines.length - 2) + '건');
  return { title: '내 섬김 일정이 바뀌었습니다', body: body.join('\n'), link: RP_APP + '?rp=mine&d=' + lines[0].date, tag: 'rota-chg' };
}
/* ---- 종 알림 목록 (1207-R R6b, HB 12/7 — 시안 C 목록 + A 누름 · 표지 글자 'NEW') ----
   서버(rotaChg)가 변경 알림을 보낼 때 같은 줄을 rota/{HB}/bell/{교역자 uid} 에 함께 남긴다(bellAdd) — 그분 본인만 읽고, 읽음 표시(rd)만 그분이 쓴다(보안 규칙).
   폰 알림을 껐거나 놓쳐도 종에 쌓인다(푸시 스위치 · 기기와 상관없이 남김 — 팀이고 그 책에 이메일이 맞는 분만).
   문서 = { ls: [{ k: 줄 열쇠(사람 id 를 뗀 chg 열쇠 — 분당 '날짜|예배|역할' · 부산 'v|날짜' · 'v|날짜|갈래 글자'), x: 알림 글 한 줄, t: 보낸 때 }] (옛 → 새, BELL_MAX 줄 · BELL_DAYS 일),
            rd: { 카드 열쇠: 읽은 줄의 가장 늦은 t }, at }
   카드 = 일정 하나 — 부산 'v|날짜' · 분당 'b|날짜'(그 날 내 자리 모두). 같은 일정의 변경은 한 카드에 줄로 쌓인다. 안 읽은 줄 = t 가 rd[카드] 보다 늦은 줄.
   ⛔ 금액 · 취소 기한 · 성도님 댁 주인 이름 · 일반 메모는 chgLines 가 애초에 글에 안 넣는다 — 여기서 글을 더 만들지 않는다. 바뀌기 전 값도 남기지 않는다(B 시안 '전 → 후' 를 피한 까닭). */
const BELL_DAYS = 90, BELL_MAX = 200, BELL_RD = 300, BELL_X = 200;
const BELL_NEW = { s: ['stay'], t: ['travel'], l: ['ev'], m: ['meet'], c: ['mate'], n: ['issue', 'note'], w: ['sat'] };   // 갈래 글자 → 부산 일정 판 칸(data-vsec) · 갈래 없는 줄(배정 · 빠짐 · 머무는 날)은 'who'
// 줄 열쇠 → 카드 열쇠 ('v|날짜' · 'b|날짜') | ''
function bellCard(k) { const K = chgKey('p|' + String(k == null ? '' : k)); return !K ? '' : (K.list === 'visits' ? 'v|' : 'b|') + K.date; }
const bellCardOk = (c) => /^[vb]\|\d{4}-\d{2}-\d{2}$/.test(c) && isYmd(c.slice(2));
// 계정 문서 다듬기 — 꼴이 틀린 줄 · 모르는 카드의 읽음 표시는 버림
function bellNorm(d) {
  d = d && typeof d === 'object' ? d : {};
  const ls = (Array.isArray(d.ls) ? d.ls : []).filter(l => l && typeof l.k === 'string' && bellCard(l.k) && typeof l.x === 'string' && l.x && Number.isFinite(l.t))
    .map(l => ({ k: l.k, x: l.x.slice(0, BELL_X), t: l.t }));
  const cards = new Set(ls.map(l => bellCard(l.k))), rd = {};
  const r = d.rd && typeof d.rd === 'object' && !Array.isArray(d.rd) ? d.rd : {};
  for (const c of Object.keys(r)) if (cards.has(c) && Number.isFinite(r[c])) rd[c] = r[c];
  return { ls, rd };
}
// 서버: 이번에 보낸 한 사람 몫 줄(chgLines — 열쇠에 사람 id) → 새 문서(통째로 씀). 90일 지난 줄 · 넘친 줄(오래된 것부터)은 버리고, 사라진 카드의 읽음 표시도 뺌
function bellAdd(d, lines, pid, now) {
  const n = bellNorm(d), add = [];
  for (const l of lines || []) { const k = String((l && l.k) || ''); if (k.indexOf(pid + '|') !== 0) continue; const kk = k.slice(pid.length + 1);
    if (bellCard(kk) && l.text) add.push({ k: kk, x: String(l.text).slice(0, BELL_X), t: now }); }
  const ls = n.ls.concat(add).filter(l => l.t >= now - BELL_DAYS * 864e5).slice(-BELL_MAX);
  const cards = new Set(ls.map(l => bellCard(l.k))), rd = {};
  for (const c of Object.keys(n.rd)) if (cards.has(c)) rd[c] = n.rd[c];
  return { ls, rd, at: now };
}
// 카드 안 줄 글 — 카드 머리에 날짜 · 부산이 있으니 줄 앞 '12/19(토) ' · '12/19(토) ~ 12/20(주일) ' 과 '부산 '(뒤가 '일정' 이 아니면)을 뗌
function bellShort(x) {
  const s = String(x || '').replace(/^\d{1,2}\/\d{1,2}\([^)]{1,2}\)( ~ \d{1,2}\/\d{1,2}\([^)]{1,2}\))? /, '');
  return /^부산 (?!일정)/.test(s) ? s.slice(3) : s;
}
// 카드들 — [{ key, kind: 'bs'(부산) | 'bd'(분당), date, title, lines: [{ k, x, t, un }](새 것 먼저), last, un(안 읽은 줄 수), past }]
//   차례: 다가오는 것(오늘 · 앞 날) 날짜 이른 차례 → 지난 것 날짜 늦은 차례. book = 지금 책(부산 일정 머무는 날로 머리 글을 씀 — 없으면 그 날만)
function bellCards(d, book, today) {
  const n = bellNorm(d), by = new Map();
  for (const l of n.ls) { const c = bellCard(l.k); let g = by.get(c); if (!g) by.set(c, g = { key: c, kind: c[0] === 'v' ? 'bs' : 'bd', date: c.slice(2), lines: [] }); g.lines.push(l); }
  const vs = new Map(((book && book.visits) || []).filter(v => v && !v.del).map(v => [v.id, v]));
  const out = [...by.values()].map(g => { const rd = n.rd[g.key] || 0;
    const lines = g.lines.slice().sort((a, b) => b.t - a.t).map(l => ({ k: l.k, x: l.x, t: l.t, un: l.t > rd })), v = vs.get('v|' + g.date);
    return { key: g.key, kind: g.kind, date: g.date, lines, last: lines[0].t, un: lines.filter(l => l.un).length, past: !!today && g.date < today,
      title: (g.kind === 'bs' ? (v ? chgSpan(g.date, v.days || defaultDays(g.date)) : chgDay(g.date)) + ' 부산' : chgDay(g.date) + ' 분당') }; });
  const up = out.filter(c => !c.past).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : b.last - a.last));
  const past = out.filter(c => c.past).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.last - a.last));
  return up.concat(past);
}
// 종 숫자 = 안 읽은 줄 수 (책 없이 셈) · 보이는 글 = '' | '1' ~ '9' | '9+'
function bellUnread(d) { const n = bellNorm(d); return n.ls.filter(l => l.t > (n.rd[bellCard(l.k)] || 0)).length; }
function bellBadge(n) { n = Math.max(0, Math.floor(+n || 0)); return !n ? '' : n > 9 ? '9+' : String(n); }
// 맨 위 탭 셈 — 카드 수 [전체 | 부산 | 분당]
function bellTabs(cards) { const c = cards || []; return { all: c.length, bs: c.filter(x => x.kind === 'bs').length, bd: c.filter(x => x.kind === 'bd').length }; }
// 카드를 눌러 연 판에서 'NEW' 를 붙일 칸 — 안 읽은 줄(없으면 그 카드의 마지막 알림 한 통)의 열쇠에서.
//   부산 → { vsec: 판 칸 이름들 }, 분당 → { slots: 자리 id 들(날짜|예배|역할) }
function bellNewOf(card) {
  const ls = (card && card.lines) || [], un = ls.filter(l => l.un), pick = un.length ? un : ls.filter(l => l.t === (card.last || 0));
  const vsec = new Set(), slots = new Set();
  for (const l of pick) { const K = chgKey('p|' + l.k); if (!K) continue;
    if (K.list === 'slots') slots.add(K.id); else for (const s of (K.asp ? BELL_NEW[K.asp] : ['who']) || []) vsec.add(s); }
  return { vsec: [...vsec], slots: [...slots] };
}
// 카드 하나를 읽음으로 — 새 rd(그 카드 = 그 카드 줄의 가장 늦은 때 · 기기 시계와 상관없이). 보안 규칙이 rd 칸만 허락
function bellRead(d, key) {
  const n = bellNorm(d), ts = n.ls.filter(l => bellCard(l.k) === key).map(l => l.t); if (!ts.length) return n.rd;
  const rd = Object.assign({}, n.rd, { [key]: Math.max(...ts) }), ks = Object.keys(rd);
  if (ks.length > BELL_RD) for (const k of ks.sort((a, b) => rd[a] - rd[b]).slice(0, ks.length - BELL_RD)) delete rd[k];
  return rd;
}
/* ---------- 사역 자료 (1130 ⑨-1, HB 12/1 확정 'A 자리 + D 타일') ----------
   부산 탭 [부산 일정 | 사역 자료] 의 둘째 판 — 다섯 묶음(차례 고정) · 묶음 안 타일. 화면 없이 도는 판단만 여기(test_rotation (1130-9)).
   문서 · 시트는 HB 가 고른 파일만(drive.file — 1121-G 와 같은 길) 읽어 계정 사본 rota/{HB}/gs/{mtl · minfo · myouth · mnewf} 에(HB 쓰기 · 팀 교역자 읽기,
   gs/bteam 결 — 보안 규칙 gs 그대로). 고른 파일 id 는 gs/src(HB 만). ⛔ 문서 · 시트에 쓰지 않는다 · 교회 보고서 함수는 부르지 않는다(⑨-3).
   ⚠️ 시험 · 미리보기는 지어낸 이름만 — 실제 문서 · 시트에는 성도 · 아이 이름이 있다. */
const MT_SRC = [{ k: 'mtl', name: '사역 타임라인', type: 'doc', q: '타임라인' }, { k: 'minfo', name: '사역 필요 정보', type: 'doc', q: '필요 정보' },
  { k: 'myouth', name: '중고등부 보고', type: 'sheet', kind: 'youth', q: '중고등부' }, { k: 'mnewf', name: '새가족 교육 보고', type: 'sheet', kind: 'newf', q: '새가족' },
  { k: 'att', name: '부산 예배 출석부', type: 'att', q: '출석부' }];   // 출석 현황(1201-A) — 첫 탭(응답) · '명단' · '가정' 을 읽어 지문으로(attModel)
// 다섯 묶음 — 차례 · 번호는 HB 기획 그대로(셋째 판 피드백 ①). 타일 번호는 묶음 안 숫자만, 글자색 = 묶음 색. 3 · 4 는 한 띠(pair)
//   st: doc · sheet = 고른 파일 사본 · rot = 예배위원 탭 부산 판 · ch = 교회 보고서(⑨-3a, 열 때마다 읽기) · cc = 셀 케어(⑨-4, 열 때마다 읽기 + 본인만 보는 사본) · soon = 준비 중 · slot = 자리만. wide = 넓은 타일(이어받을 내용 — 번호 없음)
const MT_GROUPS = [
  { n: '1', name: '사역 매뉴얼', c: '--bs', tiles: [{ id: 'mtl', no: 1, name: '사역 타임라인', ic: 'clock', c: '--bs', st: 'doc' }, { id: 'minfo', no: 2, name: '사역 필요 정보', ic: 'note', c: '--tx2', st: 'doc' }] },
  { n: '2', name: '각종 로테이션', c: '--lead', tiles: [{ id: 'bteam', no: 1, name: '예배팀', ic: 'harp', c: '--lead', st: 'rot' }, { id: 'bserve', no: 2, name: '예배위원', ic: 'gent', c: '--sun', st: 'rot' }] },
  { n: '3', name: '교역자 보고', c: '--wed', pair: true, tiles: [{ id: 'hand', no: 0, name: '이어받을 내용', ic: 'baton', c: '--warn', st: 'ch', wide: true, what: "주간 보고 속 '다음 교역자 숙지' 줄이 여기 모입니다" },
    { id: 'wrep', no: 1, name: '주간 보고', ic: 'rep', c: '--wed', st: 'ch', what: '교회 보고서의 부산 보고 — 제출 · 확인 끝난 것만' },
    { id: 'news', no: 2, name: '성도 동정', ic: 'who', c: '--tue', st: 'cc', what: '셀 케어의 부산 성도 동정 — 내가 볼 수 있는 것만' },
    { id: 'att', no: 3, name: '출석 현황', ic: 'chart', c: '--tue', st: 'sheet' }] },   // 1201-A — 고른 출석부 시트 사본(gs/att)
  { n: '4', name: '성도 보고', c: '--sp', pair: true, tiles: [{ id: 'cellr', no: 1, name: '셀 보고', ic: 'cell', c: '--sp', st: 'cc', what: '셀 케어의 부산 셀 보고 — 내가 볼 수 있는 것만' },
    { id: 'myouth', no: 2, name: '중고등부 보고', ic: 'youth', c: '--sun', st: 'sheet' }, { id: 'mnewf', no: 3, name: '새가족 교육 보고', ic: 'newp', c: '--bs', st: 'sheet' }] },
  { n: '5', name: '앱 바로가기', c: '--tue', apps: true, tiles: [] }
];
// 앱 바로가기(HB ⑤) — 코레일+ · 카카오T 는 누를 때만 앱으로(⑨-1b 3): 안드로이드 = intent(없으면 플레이 스토어), 아이폰 = 스킴 → 1.5초 안 넘어가면 앱스토어, PC = 스토어. 아고다 · 트립닷컴은 웹 주소(HB 만)
const MT_APPS = [{ k: 'korail', name: '코레일+', ic: 'train', c: '--wed', u: 'https://www.korail.com/', pkg: 'com.korail.talk', sch: 'korailtalk://', ios: '1000558562' },
  { k: 'kakaot', name: '카카오T', ic: 'car', c: '--warn', u: 'https://t.kakao.com/', pkg: 'com.kakao.taxi', sch: 'kakaot://', ios: '981110422' },
  { k: 'agoda', name: '아고다', ic: 'bed', c: '--bs', u: 'https://www.agoda.com/ko-kr/', hb: true }, { k: 'trip', name: '트립닷컴', ic: 'plane', c: '--fri', u: 'https://kr.trip.com/', hb: true }];
// 기기 알아보기 — os: 'android' | 'ios' | 'pc', inApp: 카카오톡 · 네이버 앱 안 브라우저
function mtEnvOf(ua, plat, touch) { ua = String(ua || '');
  return { os: /Android/i.test(ua) ? 'android' : (/iPhone|iPad|iPod/i.test(ua) || (/Mac/i.test(String(plat || '')) && touch > 1)) ? 'ios' : 'pc', inApp: /KAKAOTALK|NAVER\(inapp|NAVER\b.*inapp/i.test(ua) }; }
// 어디로 갈지 — { act: 'web' | 'warn' | 'intent' | 'scheme' | 'store', url, fb(아이폰 스킴 실패 때 앱스토어) }
function mtAppGo(a, env) { env = env || { os: 'pc' };
  if (!a || !a.pkg) return { act: 'web', url: a ? a.u : '' };
  const play = 'https://play.google.com/store/apps/details?id=' + a.pkg, istore = 'https://apps.apple.com/kr/app/id' + a.ios;
  if (env.inApp) return { act: 'warn', url: '' };
  if (env.os === 'android') return { act: 'intent', url: 'intent://#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=' + a.pkg + ';S.browser_fallback_url=' + encodeURIComponent(play) + ';end' };
  if (env.os === 'ios') return { act: 'scheme', url: a.sch, fb: istore };
  return { act: 'store', url: play };
}
const MT_FOLD0 = ['3'];   // 폰 처음 펼친 묶음(최종 확정 ④) — 나머지는 접힘. 5 는 접지 않음
const MT_MAX = { secs: 8, items: 60, notes: 40, len: 600, cards: 300, flen: 2000, links: 6 };
function mtTile(id) { for (const g of MT_GROUPS) for (const t of g.tiles) if (t.id === id) return Object.assign({ g: g.n, gc: g.c }, t); return null; }
// 칸 폭 — 폰 2열 · 아이패드 3열에서 묶음마다 빈칸이 안 남게(셋째 · 넷째 판). '' · 'w'(두 칸) · 'f'(한 줄 전부)
//   넓은 타일(이어받을 내용)은 폰 w · 아이패드 f. 나머지 수가 열에 안 맞으면 앞 타일을 넓힘(폰 홀수 → 첫째 w, 아이패드 3으로 나눠 1 남음 → f · 2 남음 → w)
function mtSpans(tiles, pad) {
  const out = tiles.map(t => (t.wide ? (pad ? 'f' : 'w') : '')), rest = tiles.map((t, i) => (t.wide ? -1 : i)).filter(i => i >= 0), cols = pad ? 3 : 2, r = rest.length % cols;
  if (rest.length && r) out[rest[0]] = pad ? (r === 1 ? 'f' : 'w') : 'w';
  return out;
}
// 폰 묶음 접기 — 이 기기에 기억(PREF.mfold = 펼친 묶음 번호들). 처음엔 MT_FOLD0. 5 는 늘 펼침
function mtOpenSet(saved) { return new Set(Array.isArray(saved) ? saved.filter(n => MT_GROUPS.some(g => g.n === n && !g.apps)) : MT_FOLD0); }
function mtFoldFlip(saved, n) { const s = mtOpenSet(saved); if (s.has(n)) s.delete(n); else s.add(n); return MT_GROUPS.map(g => g.n).filter(x => s.has(x)); }
// 암송 구절 글 → 성경 자리만(1202-U ③ 9-2 '공과 본문' — 시트에 본문 칸이 따로 없어 암송 구절 칸에서, 12/2 열어 봄).
//   [요1:14] 대괄호 → '책 N장 M절' · '책 N:M'(범위 ~ -) 꼴 → 못 찾으면 첫 줄을 짧게(짐작해 고치지 않음)
function mtVerseRef(q) {
  const x = String(q == null ? '' : q); let m = x.match(/\[([^\]\n]{2,30})\]/);
  if (m && /\d/.test(m[1])) return m[1].trim();
  m = x.match(/[가-힣]{1,8}\s*\d{1,3}\s*(?:장\s*\d{1,3}(?:\s*[~\-–]\s*\d{1,3})?\s*절|:\s*\d{1,3}(?:\s*[~\-–]\s*\d{1,3})?)/);
  if (m) return m[0].trim();
  return mtShort(x.split('\n').map(s => s.trim()).filter(Boolean)[0] || '', 24);
}
function mtShort(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); n = n || 10; if (s.length <= n) return s; const cut = s.slice(0, n), sp = cut.lastIndexOf(' '); return (sp >= n * 0.5 ? cut.slice(0, sp) : cut) + '…'; }

/* ---- 문서 → 시각 목록 ----
   실제 문서(12/1 열어 봄): 제목 1('토요일' · '주일') 아래 번호 목록 — 첫 겹 = 시각마다 할 일, 아래 겹 = 설명. 필요 정보는 제목 없이 첫 겹 = 묶음(경비 · 기차표 · 파일 모음).
   글 안에 마크다운 기호가 그대로 적혀 있다('## **PM 3:30 …**' · '[**로테이션표 링크**](주소)' · '<주소>') → 기호를 걷고 링크로 바꾼다(mtClean).
   진짜 링크(구글 문서 링크)는 textRun 의 link.url. 아는 파일(예배팀 · 예배위원 · 중고등부 · 새가족 · 두 문서)로 가는 링크는 앱 안 판(go)으로. */
const MT_GO = [[/예배팀/, 'bteam'], [/예배\s*위원/, 'bserve'], [/중고등부|공과/, 'myouth'], [/새가족\s*(교육\s*)?보고/, 'mnewf'], [/타임라인/, 'mtl'], [/필요\s*정보/, 'minfo']];
function mtFileId(u) { const m = String(u || '').match(/docs\.google\.com\/(?:spreadsheets|document)\/(?:u\/\d+\/)?d\/([\w-]{20,})/); return m ? m[1] : ''; }
// 글 다듬기 → { x, ln:[{ l, u }] }
function mtClean(s) {
  let t = String(s == null ? '' : s).replace(/\u000b/g, '\n').replace(/\r/g, '').replace(/\\([\\#*_[\]<>~`])/g, '$1');
  const ln = [];
  t = t.replace(/\[([^\]\n]*)\]\((https?:\/\/[^)\s]+)\)/g, (_, l, u) => { const lab = l.replace(/\*+/g, '').trim(); ln.push({ l: lab, u }); return lab; });
  t = t.replace(/<(https?:\/\/[^>\s]+)>/g, (_, u) => { ln.push({ l: '', u }); return ''; });
  t = t.replace(/https?:\/\/[^\s<>()]+/g, (u) => { ln.push({ l: '', u }); return ''; });
  t = t.split('\n').map(x => x.replace(/^\s*#{1,6}\s+/, '').replace(/\*{2,}/g, '').replace(/[ \t]+/g, ' ').trim()).filter(Boolean).join('\n');
  t = t.replace(/(링크|link)\s*>{1,3}\s*$/gim, '$1').replace(/\s*>{2,}\s*$/gm, '');
  return { x: t.slice(0, MT_MAX.len), ln: ln.slice(0, MT_MAX.links) };
}
// 시각 뗌 — 'PM 3:30 오벧에돔' → 15:30 · '7:30까지 교회 도착' → 07:30(글은 그대로) · 시각 없으면 t ''
function mtTime(s) {
  const x = String(s || '').trim(); let m = x.match(/^(AM|PM|오전|오후)\s*(\d{1,2})(?::(\d{2}))?\s*/i), h, mi, tok;
  if (m) { h = +m[2]; mi = +(m[3] || 0); const pm = /^(PM|오후)$/i.test(m[1]); if (pm && h < 12) h += 12; if (!pm && h === 12) h = 0; tok = m[0]; }
  else if ((m = x.match(/^(\d{1,2}):(\d{2})(?:\s*[~\-–]\s*\d{1,2}:\d{2})?\s*/))) { h = +m[1]; mi = +m[2]; tok = m[0]; }
  if (!tok || h > 23 || mi > 59) return { t: '', rest: x };
  const t = String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0'), rest = x.slice(tok.length).trim();
  return { t, rest: !rest || /^(까지|부터|쯤|경|[~\-–])/.test(rest) || /[~\-–]/.test(tok) ? x : rest.replace(/^[,·\s]+/, '') };
}
// 앞말 굵게 — '기도인도: 교역자 혼자' → k '기도인도' · x '교역자 혼자'
function mtLead(x) { const m = String(x).match(/^([^:：\n]{1,14})[:：]\s*(\S[\s\S]*)$/); return m && !/https?$/.test(m[1]) && !(/\d$/.test(m[1]) && /^\d/.test(m[2])) ? { k: m[1].trim(), x: m[2] } : { k: '', x }; }   // 'PM 4:30까지' 는 앞말 아님
// 문단 차례로 펴기 — 표 칸 안 문단도(구글 문서 tabs · body 둘 다)
function mtParas(doc) {
  const out = [], walk = (content, tab) => { for (const el of content || []) {
    if (el.paragraph) { const p = el.paragraph, runs = (p.elements || []).map(e => e.textRun).filter(Boolean);
      out.push({ tab, style: (p.paragraphStyle && p.paragraphStyle.namedStyleType) || 'NORMAL_TEXT', lv: p.bullet ? (+p.bullet.nestingLevel || 0) : -1,
        text: runs.map(r => r.content || '').join('').replace(/\n$/, ''), links: runs.filter(r => r.textStyle && r.textStyle.link && r.textStyle.link.url).map(r => ({ l: String(r.content || '').replace(/\*+/g, '').trim(), u: r.textStyle.link.url })) }); }
    else if (el.table) for (const row of el.table.tableRows || []) for (const cell of row.tableCells || []) walk(cell.content, tab); } };
  const tabs = [], all = list => { for (const t of list || []) { tabs.push(t); all(t.childTabs); } };
  all(doc && doc.tabs);
  if (tabs.length) tabs.forEach((t, i) => walk(t.documentTab && t.documentTab.body && t.documentTab.body.content, tabs.length > 1 ? String((t.tabProperties && t.tabProperties.title) || ('탭 ' + (i + 1))) : ''));
  else walk(doc && doc.body && doc.body.content, '');
  return out;
}
// 링크가 갈 곳 — 아는 파일 id(ids: { 열쇠: 파일 id }) → 글자(링크 글 → 그 줄) 차례. 문서 · 시트 링크만(폼 · 다른 곳은 바깥으로)
function mtGoOf(lk, line, ids) {
  const id = mtFileId(lk.u); if (!id) return '';
  for (const k of Object.keys(ids || {})) if (ids[k] && ids[k] === id) return k;
  for (const s of [lk.l, line]) for (const [re, k] of MT_GO) if (re.test(s || '')) return k;
  return '';
}
// 구글 문서(API JSON) → { name, secs:[{ name, intro:[노트], items:[{ t, title, notes:[{ k, x, lv, ln }], ln }] }] }
function mtDocModel(doc, ids) {
  const name = String((doc && doc.title) || '').slice(0, 80), secs = [], titleN = name.replace(/\s+/g, '');
  let sec = null, item = null;
  const newSec = n => { sec = { name: n, intro: [], items: [] }; secs.push(sec); item = null; };
  const note = (c, lv, raw) => { const all = c.ln.concat(raw); return Object.assign(mtLead(c.x), { lv, ln: all.slice(0, MT_MAX.links) }); };
  let tabNow = null;
  for (const p of mtParas(doc)) {
    if (p.tab !== tabNow) { tabNow = p.tab; if (p.tab) newSec(p.tab.slice(0, 30)); }
    const c = mtClean(p.text); if (!c.x && !c.ln.length && !p.links.length) continue;
    const raw = p.links.filter(l => !c.ln.some(z => z.u === l.u));
    if (/^(HEADING_1|TITLE)$/.test(p.style) && p.lv < 0) { if (c.x.replace(/\s+/g, '') === titleN) continue; if (secs.length < MT_MAX.secs) newSec(c.x.split('\n')[0].slice(0, 30)); continue; }
    if (!sec) newSec('');
    if (p.lv === 0 || (p.lv < 0 && /^HEADING_[2-6]$/.test(p.style))) {
      if (sec.items.length >= MT_MAX.items) { item = null; continue; }
      const lines = c.x.split('\n'), tm = mtTime(lines[0]);
      item = { t: tm.t, title: tm.rest.slice(0, 120), notes: [], ln: [] };
      lines.slice(1).forEach(l => item.notes.push(Object.assign(mtLead(l), { lv: 1, ln: [] })));
      if (item.title || item.notes.length) { const n0 = note({ x: '', ln: c.ln }, 1, raw); item.ln = n0.ln; sec.items.push(item); } else item = null;
      continue;
    }
    if (p.lv < 0 && c.x.replace(/\s+/g, '') === titleN) continue;
    const lv = p.lv < 0 ? 1 : p.lv;
    if (!item) { if (sec.intro.length < MT_MAX.notes) sec.intro.push(note(c, 1, raw)); continue; }
    if (item.notes.length < MT_MAX.notes) item.notes.push(note(c, lv, raw));
  }
  // 빈 이름의 첫 묶음이 비면 뺌 · 링크 갈 곳: 1) 아는 id · 글자 2) 같은 문서 안에서 글자로 알아본 id 는 같은 곳으로
  const out = secs.filter(s => s.items.length || s.intro.length), seen = Object.assign({}, ids || {});
  const each = f => { for (const s of out) for (const n of s.intro) f(n, n.x); for (const s of out) for (const it of s.items) { f(it, it.title); for (const n of it.notes) f(n, n.x); } };
  each((o, line) => { for (const lk of o.ln) { lk.go = mtGoOf(lk, line, ids); const id = mtFileId(lk.u); if (lk.go && id && !seen['@' + id]) seen['@' + id] = lk.go; } });
  each(o => { for (const lk of o.ln) if (!lk.go) { const id = mtFileId(lk.u); if (id && seen['@' + id]) lk.go = seen['@' + id]; } });
  return { name, secs: out };
}
// 사역 타임라인 보여 줄 때 다듬기(1212-20, HB 12/12) — 문서 원문은 그대로 두고(저장된 사본 · 문서 건드리지 않음) 그릴 때만:
//   '적당히 점심 식사' → '점심 식사' · 끝이 '(쉬는 중)' 인 일(예: 14:00 전도팀 (쉬는 중))은 뺀다. 한 곳에서 해서 사역 자료 타임라인 · 부산 '지금' 판 · 지금 띠 · 타일 얼굴이 같다.
const MT_TL_LUNCH = /적당히\s*점심\s*식사/g, MT_TL_REST = /\(\s*쉬는\s*중\s*\)\s*$/;
function mtTlTidy(m) {
  if (!m || !Array.isArray(m.secs)) return m;
  const fx = x => typeof x === 'string' ? x.replace(MT_TL_LUNCH, '점심 식사') : x;
  return Object.assign({}, m, { secs: m.secs.map(s => Object.assign({}, s, {
    intro: (s.intro || []).map(n => Object.assign({}, n, { x: fx(n.x) })),
    items: (s.items || []).filter(it => !MT_TL_REST.test(String(it.title || '').trim())).map(it => Object.assign({}, it, { title: fx(it.title), notes: (it.notes || []).map(n => Object.assign({}, n, { x: fx(n.x) })) })) })) });
}
// 그 날의 묶음 — 토요일(6) · 주일(0). 이름에 '토' · '주일' · '일요' 가 든 묶음
function mtSecOf(m, dow) { const re = dow === 6 ? /토/ : dow === 0 ? /주일|일요/ : null; const i = re ? (m.secs || []).findIndex(s => re.test(s.name)) : -1; return i; }
function mtHm(s) { return String(s || '').slice(0, 5); }
// 지금 줄 — 토 · 주일이면 그 묶음에서 지금 시각의 일(시작한 것 중 마지막, 아직 전이면 첫 일), 아니면 다음 토요일 첫 일. 시각 없는 문서는 날마다 다른 한 묶음(필요 정보)
//   → { si, ii, now:bool, head, title, sub, chip } 또는 null
function mtNow(m, ymd, hm) {
  if (!m || !(m.secs || []).length) return null;
  const dow = dowOf(ymd), timed = m.secs.some(s => s.items.some(it => it.t));
  const face = (si, ii, head, now) => { const s = m.secs[si], it = s.items[ii], n = it.notes.filter(x => x.lv <= 1);
    return { si, ii, now, chip: s.name || '', head, title: it.title || (n[0] ? n[0].x : ''), sub: n.map(x => (x.k ? x.k + ' ' : '') + x.x).filter(x => x !== it.title).slice(it.title ? 0 : 1).join(' · ') }; };
  if (!timed) { const all = []; m.secs.forEach((s, si) => s.items.forEach((it, ii) => all.push([si, ii]))); if (!all.length) return null;
    const k = Math.floor(Date.parse(ymd + 'T00:00:00Z') / 864e5) % all.length, [si, ii] = all[k]; const it = m.secs[si].items[ii], n = it.notes;
    return { si, ii, now: false, chip: all.length + '묶음', head: it.title, title: n[0] ? (n[0].k ? n[0].k + ' ' : '') + n[0].x : '', sub: n.slice(1, 3).map(x => (x.k ? x.k + ' ' : '') + x.x).join(' · ') }; }
  let si = mtSecOf(m, dow);
  if (si >= 0) { const its = m.secs[si].items, tm = its.map((it, i) => [i, it.t]).filter(x => x[1]);
    if (tm.length) { const past = tm.filter(x => x[1] <= mtHm(hm)), last = past[past.length - 1];
      if (dow === 0 || last) { const cur = last || tm[0]; return face(si, cur[0], (last ? '지금 · ' : '다음 · ') + cur[1], !!last); }
      return face(si, tm[0][0], '다음 · ' + tm[0][1], false); } }
  si = mtSecOf(m, 6); if (si < 0) si = 0;
  const its = m.secs[si].items, f = its.findIndex(it => it.t), ii = f < 0 ? 0 : f; if (!its.length) return null;
  return face(si, ii, (dow === 6 ? '' : '다음 토요일 · ') + (its[ii].t || ''), false);
}
// 바로가기 줄 — 묶음 안 일마다 시각(없으면 짧은 이름)
function mtJumps(sec) { return ((sec && sec.items) || []).map((it, i) => ({ i, l: it.t || mtShort(it.title, 6) || String(i + 1) })); }

/* ---- 한 줄 시간표 · 부산 '지금' 화면 (1212-N, HB 12/12 시안 C) ----
   타임라인 문서의 묶음(토요일 · 주일)에 그 주말 날짜를 붙이고 일마다 지난 · 지금 · 다음을 정한다 — 사역 자료 타임라인 판(한 줄 시간표)과 '지금' 화면이 같은 판단을 쓴다.
   날짜 = 그 주말(visitSun(오늘) — 주일이면 오늘, 아니면 다가오는 주일 · 토요일은 그 앞날). 날짜 모르는 묶음(기타 등)은 상태 없음('').
   지금 = 오늘 묶음에서 시작한 일 중 마지막(mtNow 와 같은 규칙) · 아직 아무것도 시작 전이면 모두 다음.
   ⛔ 지난 · 지금 · 지금 예배 판단은 여기 한 곳(화면은 그리기만) */
function mtSecDate(name, today) { const sun = visitSun(today); return /토/.test(name || '') ? addDays(sun, -1) : /주일|일요/.test(name || '') ? sun : ''; }
const mtTimed = it => /^\d\d:\d\d/.test((it && it.t) || '');
function mtTlDays(m, today, hm) {
  if (!m || !(m.secs || []).length) return [];
  const H = mtHm(hm);
  return m.secs.map((s, si) => { const date = mtSecDate(s.name, today); let cur = -1;
    if (date === today) s.items.forEach((it, i) => { if (mtTimed(it) && mtHm(it.t) <= H) cur = i; });
    const st = s.items.map((it, i) => !date ? '' : date < today ? 'past' : date > today || cur < 0 ? 'next' : i < cur ? 'past' : i === cur ? 'cur' : 'next');
    return { si, name: s.name, date, cur, st }; });
}
// 그 교역자가 오늘 부산에 있나 — 내가 든 부산 일정 중 오늘이 머무는 날인 것(없으면 null)
function nowVisit(book, pid, today) { if (!pid || !book) return null; return live(book.visits || []).find(v => (v.who || []).includes(pid) && stayDates(v).includes(today)) || null; }
// 지금 예배 — 그 부산 주 예배(gsWeek) 중 오늘 · 시작(BA_START) 60분 전 ~ 100분 뒤 안, 시작에 가장 가까운 것. 섬기는 분은 예배위원(big) · 예배팀(team) 따로
const NOW_SVC_PRE = 60, NOW_SVC_POST = 100;
function nowSvcKey(x) { return x.side === 'sp' ? 'X' : x.side === 'fri' ? 'F' : x.svc === 'LL' ? 'L' : x.svc; }
function nowMin(s) { const m = /^(\d\d):(\d\d)/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : NaN; }   // hmMin(토요 모임)과 달리 시각 꼴이 아니면 NaN
function nowSvc(wk, today, hm, evs) {   // evs = 그 부산 일정에 더한 예배 — 특별예배 시작 시각은 여기에만 있다(1225-D ⑤)
  const X = (evs || []).filter(e => e && e.d === today), mp = X.length ? gsEvMap(X, wk || []) : [], tOf = x => (x.side === 'sp' ? (X[mp.indexOf(x)] || {}).t || '' : BA_START[nowSvcKey(x)]);
  const n = nowMin(mtHm(hm)); let best = null, bd = Infinity; if (isNaN(n)) return null;
  for (const x of wk || []) { if (x.date !== today) continue; const s = nowMin(tOf(x)); if (isNaN(s)) continue;
    const d = n - s; if (d < -NOW_SVC_PRE || d > NOW_SVC_POST) continue; if (Math.abs(d) < bd) { bd = Math.abs(d); best = x; } }
  return best ? nowSvcOf(best, n, tOf(best)) : null;
}
// 한 부산 예배의 섬기는 분 한 덩어리 — 지금 판 · 지금 탭(가장 가까운 앞날 예배 포함)이 같이 씀. n = 지금 분(그 날이 아니면 NaN → started 거짓)
function nowSvcOf(best, n, t) {
  const k = nowSvcKey(best), st = best.side === 'sp' ? t || '' : BA_START[k], nm = best.side === 'sp' ? best.label || best.name : best.side === 'fri' ? (/금요/.test(best.name || '') ? best.name : '금요' + (best.name ? ' ' + best.name : '')) : '주일 ' + (GS_SVC_NAME[best.svc] || best.svc);
  const sv = gsBriefParts({ serve: best.serve || {}, rl: { team: [], serve: best.rl.serve } }).parts, tm = gsBriefParts({ team: best.team || {}, rl: { team: best.rl.team, serve: [] } }).parts;
  return { id: best.id, k, label: nm, start: st, started: n >= nowMin(st), serve: sv, team: tm, relay: !!best.relay, rr: gsRelayRoles(best) };
}
// '지금' 화면 한 장 — o = { book, pid, today, hm, tl(mtDocModel), team, serve } → null(오늘 부산 아님) 또는
//   { v, sec:{ si, name, date } | null, ahead(오늘 묶음이 없어 다음 묶음 — 금요일이면 토요일), items:[{ …일, i, st }], ci(크게 펼칠 일 · -1), head('지금 · 10:40' | '다음 · 10:00'), svc }
function nowModel(o) {
  o = o || {}; const v = nowVisit(o.book, o.pid, o.today); if (!v) return null;
  const days = mtTlDays(o.tl, o.today, o.hm), ds = stayDates(v); let d = days.find(x => x.date === o.today) || null, ahead = false;
  if (!d) { d = days.filter(x => x.date && x.date > o.today && ds.includes(x.date)).sort((a, b) => (a.date < b.date ? -1 : 1))[0] || null; ahead = !!d; }
  const items = d ? o.tl.secs[d.si].items.map((it, i) => Object.assign({}, it, { i, st: d.st[i] })) : [];
  let ci = -1, head = '';
  if (d && !ahead) { if (d.cur >= 0) { ci = d.cur; head = '지금 · ' + mtHm(items[ci].t); } else { const f = items.findIndex(mtTimed); if (f >= 0) { ci = f; head = '다음 · ' + mtHm(items[f].t); } } }
  return { v, sec: d ? { si: d.si, name: d.name, date: d.date } : null, ahead, items, ci, head, svc: nowSvc(gsWeek(o.team, o.serve, visitSun(o.today)), o.today, o.hm, v.evs) };
}

/* ---- 지금 탭 (1212-T 1단계 '오늘' → 1212-T2 '지금', HB 12/12 "알약 없애고 탭 이름도 그냥 '지금'") ----
   맨 앞 탭(저장 이름 today 는 그대로 — 첫 화면에 '오늘' 을 저장한 기기가 그대로 열림). 시기 알약(준비 · 확인 · 지금 · 기록)은 없앴다.
   규칙(HB): 현시간 기준 '지금에 해당하는' 정보가 가장 크게, 없으면 미래에서 가장 가까운 정보가 가장 크게.
     지금 = 예배 시작 2시간 전(TD_PRE) ~ 시작 + 100분(NOW_SVC_POST) — 겹치면 이미 시작한 것 중 가장 최근 것 · 시작 전이면 가장 가까운 것. 없으면 오늘 아직 안 끝난 예배 → 앞날 예배 중 가장 이른 것(최대 TD_SPAN 일).
     예배 시각을 모르면(설정에 없음) 그 날 끝까지 안 끝난 것으로 본다(svNow 와 같은 규칙) — '지금' 으로는 치지 않음.
   카드 = 성도: 내 섬김(가장 큼) · 이번 주 명단 / 교역자: 내 섬김 · 분당 섬기는 분 · 부산 섬기는 분 / 관리자: 교역자 + 챙길 것 급함(맨 아래, 작게).
   ⛔ 판단은 여기 한 곳(화면은 그리기만) · 아무것도 저장하지 않는다 · 새 편집 화면 없음. */
const TD_PRE = 120;
const TD_SVC_DOW = { 0: ['1', '2', '3', 'LL'], 3: ['W'], 5: ['F'] };   // 분당 예배 열쇠(예배위원 설정 times 의 열쇠) — 주일 · 수 · 금
const TD_HM = /^\d\d:\d\d$/;
function tdEvents(o) {
  o = o || {}; const today = o.today, book = o.book || {}, times = o.times || {}, pid = o.pid || '', out = [];
  const from = Number.isInteger(o.from) ? o.from : -1, to = Number.isInteger(o.to) ? o.to : 1;   // 지금 탭은 오늘부터 TD_SPAN 일 앞까지(가장 가까운 앞날 예배를 찾으려고)
  for (let i = from; i <= to; i++) {
    const d = addDays(today, i), dw = dowOf(d);
    const vs = o.bsAll ? [{ evs: [] }] : pid ? live(book.visits || []).filter(v => (v.who || []).includes(pid) && stayDates(v).includes(d)) : [];   // bsAll = 부산 성도(부산 예배만)
    if (vs.length) {   // 부산에 머무는 날 = 부산 예배 기준(금 · 주일 · 더한 예배)
      if (dw === 5) out.push({ d, t: BA_START.F, k: 'bsF', main: true });
      if (dw === 0) for (const k of ['1', '2', 'L']) out.push({ d, t: BA_START[k], k: 'bs' + k, main: true });
      for (const v of vs) for (const e of v.evs || []) if (e.d === d) out.push({ d, t: TD_HM.test(e.t || '') ? e.t : '', k: 'bsX', n: String(e.n || ''), main: true });
      continue;
    }
    const ks = TD_SVC_DOW[dw]; if (!ks) continue;
    const ts = ks.filter(k => TD_HM.test(String(times[k] || ''))).map(k => ({ d, t: times[k], k, main: dw === 0 }));
    if (ts.length) out.push(...ts); else out.push({ d, t: '', k: ks[0], main: dw === 0 });
  }
  return out;
}
function tdEvLabel(e) {
  if (!e) return '';
  if (e.k === 'bsX') return '부산 ' + (e.n || '특별예배');
  if (/^bs/.test(e.k)) return e.k === 'bsF' ? '부산 금요예배' : '부산 주일 ' + (e.k === 'bsL' ? '라이프라인' : GS_SVC_NAME[e.k.slice(2)]);
  return e.k === 'W' ? '수요예배' : e.k === 'F' ? '금요예배' : '주일 ' + (GS_SVC_NAME[e.k] || e.k);
}
const tdKnown = e => TD_HM.test((e && e.t) || '');
const tdEnded = (e, n) => tdKnown(e) && !isNaN(n) && n > nowMin(e.t) + NOW_SVC_POST;
const tdOrd = (a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : (a.t || '99') < (b.t || '99') ? -1 : (a.t || '99') > (b.t || '99') ? 1 : 0);
// 그 날의 자리 줄 — 책의 자리 + 인도(2부 · LL)는 leadEff 우선순위(앱에서 적은 값 > 예배팀 > 옛 시트 값, 1202-U ②)로 — 예배팀에만 있는 인도자도 줄이 생긴다 (1212 Codex 리뷰 #1417 P1)
function tdDaySlots(book, ext, date) {
  const out = live(book.slots).filter(s => s.date === date && !(s.role === 'lead' && (s.svc === 'sun2' || s.svc === 'll')));
  for (const svc of ['sun2', 'll']) { if (dowOf(date) !== 0 || svcDate(sunOf(date), svc) !== date) continue;
    const e = leadEff(book, ext, date, svc); if (e.pids.length || e.txt) out.push({ id: slotId(date, svc, 'lead'), date, svc, role: 'lead', who: e.pids.slice(), txt: e.txt, ws: e.src === 'ws' }); }
  return out.sort((a, b) => GRID.findIndex(g => g[0] === a.svc && g[1] === a.role) - GRID.findIndex(g => g[0] === b.svc && g[1] === b.role));
}
const TD_SPAN = 14;   // 가까운 앞날 예배를 찾는 날 수
const TD_SVC_KEY = { sun1: '1', sun2: '2', sun3: '3', ll: 'LL', wed: 'W', fri: 'F' };   // 책 자리의 예배 이름 → 예배위원 설정 times 의 열쇠
const TD_SLOT_SVC = { '1': 'sun1', '2': 'sun2', '3': 'sun3', LL: 'll', W: 'wed', F: 'fri' };
// 지금 · 가장 가까운 예배 — o = { today, hm, evs } → { state: 'now' | 'next' | '', ev, started? }
function tdPick(o) {
  o = o || {}; const n = nowMin(o.hm), today = o.today, evs = (o.evs || []).slice().sort(tdOrd);
  let hit = null, hk = null;
  if (!isNaN(n)) for (const e of evs) { if (e.d !== today || !tdKnown(e)) continue; const s = nowMin(e.t); if (n < s - TD_PRE || n > s + NOW_SVC_POST) continue;
    const k = n >= s ? [0, n - s] : [1, s - n]; if (!hk || k[0] < hk[0] || (k[0] === hk[0] && k[1] < hk[1])) { hit = e; hk = k; } }   // 이미 시작한 예배(가장 최근) 먼저, 없으면 곧 시작할 예배(가장 가까운)
  if (hit) return { state: 'now', ev: hit, started: hk[0] === 0 };
  const nx = evs.find(e => e.d > today || (e.d === today && !tdEnded(e, n)));
  return nx ? { state: 'next', ev: nx } : { state: '', ev: null };
}
// 내 섬김 — 지금 · 가장 가까운 것 하나. o = { today, hm, times, rows(myItems 의 줄), busanNow(오늘 내 부산 지금 판이 있음) } → { state: 'now' | 'next' | '', row, ev?, busan? }
//   지금 = 부산에 머무는 중(visit) · 오늘 내 자리 예배가 지금 창 안. 다음 = 아직 안 끝난 오늘 자리 · 앞날의 자리 · 부산 일정 중 가장 이른 것. 끝난 오늘 자리는 뺀다.
function tdMyPick(o) {
  o = o || {}; const today = o.today, n = nowMin(o.hm), times = o.times || {}, rows = o.rows || [];
  const stay = rows.find(r => r.kind === 'visit' && r.date <= today && (r.end || r.date) >= today);
  if (stay || o.busanNow) return { state: 'now', row: stay || null, busan: true };
  let now = null, best = null, bk = '';
  for (const r of rows) {
    if (r.date < today) continue;
    let evs = [];
    if (r.kind === 'slot') evs = (r.svcs || []).map(sv => { const t = times[TD_SVC_KEY[sv]]; return { d: r.date, t: TD_HM.test(t || '') ? t : '', k: TD_SVC_KEY[sv] || sv }; }).sort(tdOrd);
    let first = evs[0] || { d: r.date, t: '' };
    if (r.date === today && r.kind === 'slot' && evs.length) {
      const p = tdPick({ today, hm: o.hm, evs });
      if (p.state === 'now') { if (!now) now = { state: 'now', row: r, ev: p.ev, started: p.started }; continue; }
      if (p.state === '') continue;   // 오늘 자리가 모두 끝남
      first = p.ev;
    }
    const k = r.date + ' ' + (first.t || '99:99') + ' ' + (r.kind === 'visit' ? '0' : '1');
    if (!best || k < bk) { best = { state: 'next', row: r, ev: first }; bk = k; }
  }
  return now || best || { state: '', row: null };
}
// 카드 차례 — o = { role: 'owner' | 'staff' | 'serve', f: { alert(급함 개수), side(넓은 화면 옆 기둥이 이미 챙길 것을 보임), bsFirst(내가 지금 부산에 머무는 중 — 부산 성도 섬김이 분당보다 위) } } → 열쇠 목록. 첫 카드가 화면의 주인공(tdHero)
//   성도 = 내 섬김 · 이번 주 명단 두 장뿐(관리자 · 교역자 자료 열쇠를 절대 주지 않음 · 모르는 역할도 성도) / 교역자 = 내 섬김 · 분당 · 부산 / 관리자 = 교역자 + 급함(맨 아래)
function tdPlan(o) {
  o = o || {}; const f = o.f || {};
  if (o.role !== 'owner' && o.role !== 'staff') return ['serve', 'roster'];
  return f.bsFirst ? ['my', 'bs', 'bd'] : ['my', 'bd', 'bs'];   // 챙길 것 띠는 다른 페이지와 같이 맨 위에(1218 HB) — 아래 급함 카드는 중복이라 뺌
}
// 가장 크게 그릴 카드 — 자료가 있는 첫 카드(내 섬김이 비면 그다음 캠퍼스 카드). 급함 · 명단은 주인공이 되지 않는다
function tdHero(o) {
  o = o || {}; const f = o.f || {};
  return (o.keys || []).find(k => k === 'serve' ? true : k === 'my' || k === 'bd' || k === 'bs' ? !!f[k] : false) || '';
}

/* ---- 시트(폼 응답) → 카드 ----
   응답 한 줄 = 카드 한 장, 최근부터. 칸은 사람이 읽는 차례로(시안 ④): 날짜 · 진도 → 출석(알약) → 암송(인용) → 전한 말씀 → 잘 받음 · 어려움 → 간식 · 제안.
   머리 글자로 칸을 찾는다(자리 ✗ — 폼에 칸이 더해져도). 모르는 칸은 머리 글 그대로 맨 뒤에(버리지 않음). */
const MT_SHEET = {
  youth: { ts: [/타임스탬프|timestamp/i], date: [/공과\s*날짜/, /날짜/], who: [/작성자/], title: [/진도/], kids: [/출석\s*학생/, /출석/], quote: [/암송/], unit: '공과',
    f: [['교사', [/참석\s*교사/, /교사/]], ['전한 말씀', /중점\s*메시지|전달하고자/], ['잘 받음', /잘\s*받고|따라와/], ['어려움', /어려워|잘\s*받지/], ['간식', /간식/], ['제안', /제안/]] },
  newf: { ts: [/타임스탬프|timestamp/i], date: [/교육\s*날짜/, /날짜/], who: [/작성자/], title: [/새가족\s*이름/, /이름/], unit: '교육',
    f: [['교역자', /교역자/], ['진도', /진도/], ['나눈 이야기', /나눈\s*내용/], ['소식 · 기도제목', /소식|기도\s*제목/]] }
};
// 날짜 글 → YYYY-MM-DD. '2026. 11. 22' · '2026-11-22' · '2026/11/22 …' · 해 없는 '11. 22' · '11/22'(ref 날 기준 — ref 보다 뒤면 지난해)
function mtDate(s, ref) {
  const x = String(s || '').trim(); let m = x.match(/(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})/), y, mo, d;
  if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else if ((m = x.match(/^(\d{1,2})\s*[.\-/월]\s*(\d{1,2})/))) { mo = +m[1]; d = +m[2]; const r = ref && /^\d{4}-\d{2}-\d{2}/.test(ref) ? ref : ''; if (!r) return ''; y = +r.slice(0, 4); if (mo * 100 + d > +r.slice(5, 7) * 100 + +r.slice(8, 10) + 7) y--; }
  else return '';
  if (!(mo >= 1 && mo <= 12 && d >= 1 && d <= 31)) return '';
  return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
}
// 폼 타임스탬프 → 'YYYY-MM-DD HH:MM' (차례 · 해 짐작용)
function mtStamp(s) {
  const d = mtDate(s, ''); if (!d) return '';
  const m = String(s).match(/(오전|오후|AM|PM)?\s*(\d{1,2}):(\d{2})/i); if (!m) return d + ' 00:00';
  let h = +m[2]; if (m[1] && /오후|PM/i.test(m[1]) && h < 12) h += 12; if (m[1] && /오전|AM/i.test(m[1]) && h === 12) h = 0;
  return d + ' ' + String(h).padStart(2, '0') + ':' + m[3];
}
function mtSheetModel(values, kind, name) {
  const spec = MT_SHEET[kind] || { f: [] }, rows = Array.isArray(values) ? values : [], head = (rows[0] || []).map(h => String(h || '').trim());
  const col = {}, used = new Set(), find = res => { for (const re of [].concat(res || [])) { const i = head.findIndex((h, j) => !used.has(j) && re.test(h)); if (i >= 0) { used.add(i); return i; } } return -1; };   // 앞의 글자부터(새가족 이름 → 이름)
  for (const k of ['ts', 'date', 'who', 'title', 'kids', 'quote']) col[k] = find(spec[k]);
  const fs = spec.f.map(([l, re]) => [l, find(re)]).filter(x => x[1] >= 0);
  head.forEach((h, j) => { if (!used.has(j) && h) fs.push([mtShort(h, 14), j]); });
  const cell = (r, j) => (j >= 0 ? String(r[j] == null ? '' : r[j]).replace(/\r/g, '').trim() : '');
  const cards = [];
  for (const r of rows.slice(1)) { if (!Array.isArray(r) || !r.some(v => String(v == null ? '' : v).trim())) continue;
    const ts = mtStamp(cell(r, col.ts)), d = mtDate(cell(r, col.date), ts) || ts.slice(0, 10);
    const kids = cell(r, col.kids).split(/[,，、\/\n]+/).map(s => s.trim()).filter(Boolean).slice(0, 20);
    const c = { d, ts, who: cell(r, col.who).slice(0, 30), title: cell(r, col.title).slice(0, 120), kids, quote: cell(r, col.quote).slice(0, 400),
      f: fs.map(([l, j]) => ({ k: l, v: cell(r, j).slice(0, MT_MAX.flen) })).filter(x => x.v) };   // 파이어베이스는 배열 속 배열을 받지 않아 { k, v } (⑨-1b 1)
    if (!c.title && !c.f.length && !c.kids.length) continue; cards.push(c); }
  cards.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : a.ts < b.ts ? 1 : a.ts > b.ts ? -1 : 0));
  return { name: String(name || '').slice(0, 80), kind: MT_SHEET[kind] ? kind : '', unit: spec.unit || '', cards: cards.slice(0, MT_MAX.cards) };
}
// 거르기 알약 — 해(최근부터) · 쓴 분(많이 쓴 분부터)
function mtFilters(cards) {
  const ys = [...new Set((cards || []).map(c => c.d.slice(0, 4)).filter(Boolean))].sort().reverse(), cnt = {};
  for (const c of cards || []) if (c.who) cnt[c.who] = (cnt[c.who] || 0) + 1;
  return { years: ys, who: Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || a.localeCompare(b, 'ko')) };
}
function mtPickCards(cards, f) { f = f || {}; return (cards || []).filter(c => (!f.y || c.d.slice(0, 4) === f.y) && (!f.who || c.who === f.who)); }

/* ---- 계정 사본 (gs/{mtl · minfo · myouth · mnewf}) ----
   { v, k, type, at, h, m } — h = 내용 지문(gsHash · 칸 차례 무관). 같은 지문이면 안 씀 · 비거나 절반 넘게 줄면 멈추고 HB 에게 묻기(gsSaveCheck 결) */
const MT_DOC_V = 1;
function mtPack(k, m, at) { const src = MT_SRC.find(x => x.k === k); if (!src || !m) return null; return { v: MT_DOC_V, k, type: src.type, at: +at || 0, h: gsHash(gsCanon(m)), m }; }
function mtUnpack(d) {
  if (!d || typeof d !== 'object' || !d.m || typeof d.m !== 'object') return null;
  const src = MT_SRC.find(x => x.k === d.k); if (!src) return null;
  const m = d.m, ok = src.type === 'doc' ? Array.isArray(m.secs) : src.type === 'att' ? Array.isArray(m.ppl) && typeof m.held === 'string' : Array.isArray(m.cards); if (!ok) return null;
  return { v: +d.v || 0, k: d.k, type: src.type, at: +d.at || 0, h: String(d.h || ''), m };
}
function mtSize(p) { if (!p || !p.m) return 0; if (p.type === 'att') return p.m.ppl.reduce((a, x) => a + [...String(x.a || '')].filter(c => c !== '0').length, 0);   // 출석부 = 온 (사람 × 주) 수 — 창이 한 주씩 밀려도 절반으로 줄지 않음
  return p.type === 'doc' ? p.m.secs.reduce((a, s) => a + s.items.length, 0) : p.m.cards.length; }
function mtSaveCheck(prev, next, force) {
  if (!next) return { ok: false, why: '' };
  if (prev && prev.h === next.h) return { ok: false, same: true, why: '' };
  if (force) return { ok: true };
  const a = mtSize(prev), b = mtSize(next);
  if (!b && a) return { ok: false, why: '이번에 읽은 것이 비어 있어\n계정의 지난 사본을 그대로 두었습니다' };
  if (a >= 4 && b * 2 < a) return { ok: false, why: `${a} → ${b} 으로 절반 넘게 줄어\n계정의 지난 사본을 그대로 두었습니다` };
  return { ok: true };
}

/* ---- 타일 얼굴 · 알약 값 ----
   face = { chip(오른쪽 위 알약), head(작은 머리), title(큰 줄), sub(작은 줄), foot(아래 왼쪽), dots, pill(접힌 알약 값) }
   o = { data: { 열쇠: mtUnpack }, team, serve(gs 사본), today, hm, owner, files(고른 파일 열쇠들), attv(출석 현황), ch(교회 연결 상태 — chFace), cc(셀 케어 — ccFace) } */
/* 사본이 아직 없을 때의 한 줄 — 단계마다 다른 말(1204): 계정에서 받는 중 → (HB) 구글 연결 필요 · 구글에서 읽는 중 · 읽기 준비 / (교역자) 아직 올라온 자료 없음.
   o.heard = 계정 칸 중 이미 소식을 들은 열쇠들(없으면 들은 것으로 침) · o.reading = 지금 구글에서 읽는 중 · o.conn = 구글 연결 상태('no' · 'scope' = 연결 필요) */
function mtWait(t, o) {
  const n = (title, sub) => ({ state: 'none', chip: '', head: '', title, sub: sub || '', foot: '', pill: '' });
  if (o.heard && !o.heard.includes(t.id)) return n('계정에서 받는 중입니다');
  if (!o.owner) return n('아직 올라온 자료가 없습니다', 'HB 가 읽어 올리면 보입니다');
  if (o.reading) return n('구글에서 읽는 중입니다');
  if (o.conn === 'no' || o.conn === 'scope') return n('구글 연결이 필요합니다', '메뉴 → 개발 → 구글 자료');
  return n('읽기를 준비하는 중입니다');
}
function mtFace(t, o) {
  o = o || {}; const p = (o.data || {})[t.id];
  if (t.st === 'ch') return chCpMark(chFace(t, o.ch, t.id === 'hand' && o.attv ? attHand(o.attv) : null, o.today), o.ch);   // ⑨-3a 교회 보고 — 이어받을 내용엔 출석 현황 자동 한 줄(A3)도 함께
  if (t.st === 'cc') return chCpMark(ccFace(t, o.cc, o.today), o.cc, 'cc');   // ⑨-4 셀 케어 — 셀 보고 · 성도 동정
  if (t.st === 'soon') return { state: 'soon', chip: '준비 중', head: '', title: t.what || '', sub: '', foot: '교회 연결 뒤', pill: '준비 중' };
  if (t.st === 'slot') return { state: 'slot', chip: '자리만', head: '', title: t.what || '', sub: '', foot: '', pill: '자리만' };
  if (t.st === 'rot') {
    const has = !!gsJ(t.id === 'bteam' ? o.team : o.serve);
    if (!has) return { state: 'none', chip: '', head: '', title: o.heard && !o.heard.includes(t.id) ? '계정에서 받는 중입니다' : o.owner ? '아직 읽은 시트가 없습니다' : '아직 올라온 표가 없습니다', sub: '', foot: '', pill: '' };
    const d = mtRotDeck(t, o); return d.slides[d.start];
  }
  if (!p) return o.owner && !(o.files || []).includes(t.id) ? { state: 'pick', chip: '고르기', head: '', title: '구글 ' + (t.st === 'doc' ? '문서' : '시트') + '를 골라 주세요', sub: '고른 파일만 읽습니다(쓰지 않음)', foot: '', pill: '고르기' }
    : mtWait(t, o);
  if (p.type === 'doc') { const d = mtDocDeck(p.m, o.today, o.hm); return d ? d.slides[d.start] : { state: 'ok', chip: '', head: '', title: '비어 있는 문서', sub: '', foot: '', pill: '' }; }
  if (p.type === 'att') return attFace(attView(p.m, o.attc));   // 띄엄띄엄 기준 = 이 기기 설정(1202-2 ③ — 출석 현황 판과 같은 수)
  if (!p.m.cards[0]) return { state: 'ok', chip: '', head: '', title: '아직 보고가 없습니다', sub: '', foot: '0편', pill: '' };
  return mtSheetSlide(t, p, 0);
}
// 시트 보고 한 편 → 타일 한 장(1207-R R3 — 4-2 · 4-3 카드 넘기기의 장 · mtFace 는 맨 앞 편). ci = 보고 자리(판의 msc-ci 로 굴러감)
function mtSheetSlide(t, p, ci) {
  const c = p.m.cards[ci];
  // 1202-U ③(HB 12/2): 중고등부 = 셋째 줄 출석 학생 수 · 이름(교사 ✗) · 넷째 줄 공과 본문(암송 구절 칸의 성경 자리) / 새가족 교육 = 작성 성도 · 인도 교역자 · 진도
  const fv = k => (c.f.find(x => x.k === k) || {}).v || '', youth = t.id === 'myouth', newf = t.id === 'mnewf';
  return { state: 'ok', chip: ci ? (c.d ? mdOf(c.d) : '') : '최근', head: (c.d ? mdOf(c.d) + ' ' : '') + (p.m.unit || ''), title: c.title || (c.f[0] ? c.f[0].v : ''),
    sub: youth ? (c.kids.length ? c.kids.length + '명 · ' + c.kids.join(', ') : '') : newf ? [c.who, fv('교역자')].filter(Boolean).join(' · ') : [c.kids.length ? c.kids.length + '명' : '', c.who].filter(Boolean).join(' · '),
    foot: youth ? mtVerseRef(c.quote) : newf ? mtShort(fv('진도'), 30) : p.m.cards.length + '편', dots: Math.min(p.m.cards.length, 5), pill: c.d ? mdOf(c.d) : '', ci, jump: 'msc-' + ci };
}

/* ---- 카드 넘기기 (1207-R R2, HB 12/7) — Sweeter 홈 카드처럼 타일 안에서 좌우로 여러 장 ----
   mtDeck(t, o) → { start, slides:[얼굴] } — slides[start] 가 첫 장(= mtFace · 접힌 알약 값). 장 하나뿐인 타일은 mtFace 그대로 한 장.
   · 문서 — 시각 있는 문서(타임라인) = 모든 일 차례대로, 첫 장 = 지금 줄(mtNow) · 앞 = 지난 일 · 뒤 = 다음 일 / 시각 없는 문서(필요 정보) = 갈래(일)마다 한 장, 첫 장 = 맨 앞
   · 예배팀 · 예배위원 — 그 부산 주(visitSun(오늘) — 월요일 0시에 다음 주로)의 예배 시간 차례(금요 → 1부 → 2부 → LL), 첫 장 = mtWorStart
   ⛔ 장 차례 · 첫 장 판단은 여기 한 곳(화면은 그리기만) · 1부는 첫 장이 되지 않는다(넘길 때만) */
// 예배팀 · 예배위원 첫 장 — 월 ~ 금 = 그 주 금요(오늘 이후 · 없으면 본 예배) · 토요일 0시 ~ 주일 13시 전 = 본 예배(2부, gsMain) · 주일 13시부터 = 라이프라인(없으면 본 예배)
function mtWorStart(wk, sun, today, hm) {
  if (!wk || !wk.length) return 0;
  const mi = Math.max(0, wk.indexOf(gsMain(wk, sun))), dow = dowOf(today);
  if (dow >= 1 && dow <= 5) { const f = wk.findIndex(x => x.side === 'fri' && x.date >= today); return f >= 0 ? f : mi; }
  if (dow === 0 && today === sun && mtHm(hm) >= '13:00') { const l = wk.findIndex(x => x.date === sun && x.svc === 'LL'); return l >= 0 ? l : mi; }
  return mi;
}
function mtRotDeck(t, o) {
  const sun = visitSun(o.today), wk = gsWeek(t.id === 'bteam' ? o.team : null, t.id === 'bserve' ? o.serve : null, sun);
  if (!wk.length) return { start: 0, slides: [{ state: 'ok', chip: mdOf(sun), head: (o.today === sun ? '오늘' : '이번 주일'), title: '아직 비어 있음', sub: '', foot: '', pill: mdOf(sun) }] };
  const slides = wk.map(x => { const b = gsBriefParts(x), parts = b.parts.map(y => y.role + ' ' + y.names.join(' ')), md = mdOf(x.date);
    const day = x.date === o.today ? '오늘' : x.date === sun ? '이번 주일' : DOW[dowOf(x.date)] + '요일', lab = /^금요/.test(x.label || '') ? '' : x.label;   // '금요 12/11'(이름 없는 금요) 은 칩 날짜와 겹쳐 뺌
    return { state: 'ok', chip: md, head: day + (lab ? ' · ' + lab : ''), title: b.relay && !parts.length ? '분당 중계' : parts[0] || '아직 비어 있음', sub: parts.slice(1, 3).join(' · '),
      foot: '그 주 예배 ' + wk.length, wid: x.id, pill: md + (b.parts[0] ? ' ' + b.parts[0].names[0] : '') }; });
  return { start: mtWorStart(wk, sun, o.today, o.hm), slides };
}
function mtDocDeck(m, ymd, hm) {
  if (!m || !(m.secs || []).length) return null;
  const all = []; m.secs.forEach((s, si) => s.items.forEach((it, ii) => all.push([si, ii]))); if (!all.length) return null;
  const timed = m.secs.some(s => s.items.some(it => it.t)), line = x => (x.k ? x.k + ' ' : '') + x.x;
  if (!timed) return { start: 0, slides: all.map(([si, ii]) => { const it = m.secs[si].items[ii], n = it.notes;
    return { state: 'ok', si, ii, now: false, chip: '', head: it.title, title: n[0] ? line(n[0]) : '', sub: n.slice(1, 3).map(line).join(' · '), foot: all.length + '갈래', pill: mtShort(n[0] ? line(n[0]) : it.title, 8) }; }) };
  const nw = mtNow(m, ymd, hm); let start = nw ? all.findIndex(x => x[0] === nw.si && x[1] === nw.ii) : 0; if (start < 0) start = 0;
  const slides = all.map(([si, ii], k) => { const s = m.secs[si], it = s.items[ii], nt = it.notes.filter(x => x.lv <= 1);
    const f = k === start && nw ? { chip: nw.chip, head: nw.head, title: nw.title, sub: nw.sub, now: nw.now }
      : { chip: s.name || '', head: [k === start + 1 ? '다음' : k < start ? '지난' : '', it.t || ''].filter(Boolean).join(' · '), title: it.title || (nt[0] ? nt[0].x : ''), sub: nt.map(line).filter(x => x !== it.title).slice(it.title ? 0 : 1).join(' · '), now: false };
    return Object.assign({ state: 'ok', si, ii, foot: '할 일 ' + all.length, pill: mtShort((it.t ? it.t + ' ' : '') + f.title, it.t ? 13 : 8) }, f); });
  return { start, slides };
}
function mtDeck(t, o) {
  o = o || {}; const p = (o.data || {})[t.id];
  if (t.st === 'rot' && gsJ(t.id === 'bteam' ? o.team : o.serve)) return mtRotDeck(t, o);
  let d = null;
  if (t.st === 'ch') d = t.id === 'wrep' ? mtRepDeck(o.ch, o.today) : null;   // 이어받을 내용(hand)은 한 장 그대로
  else if (t.st === 'cc') d = t.id === 'news' ? mtNewsDeck(o.cc, o.today) : mtCellDeck(o.cc, o.today);
  else if (t.st !== 'rot' && p && p.type === 'doc') d = mtDocDeck(p.m, o.today, o.hm);
  else if (p && p.type === 'att') d = mtAttDeck(o.attv || attView(p.m, o.attc));
  else if (p && p.type === 'sheet' && p.m.cards.length) d = { start: 0, slides: p.m.cards.map((c, i) => mtSheetSlide(t, p, i)) };
  if (d && (t.st === 'ch' || t.st === 'cc')) { const src = t.st === 'ch' ? o.ch : o.cc; d = { start: d.start, slides: d.slides.map(f => chCpMark(f, src, t.st === 'cc' ? 'cc' : 'ch')) }; }   // 넘기는 장도 사본이면 '사본 · 까닭'(1208-C2 — 주간 보고 · 셀 보고 장에 빠져 로그인이 풀린 줄 몰랐다)
  return d && d.slides.length ? d : { start: 0, slides: [mtFace(t, o)] };
}
/* ---- 카드 넘기기 R3 (1207-R R3, HB 12/7 원문 + 시안 답) — 보고 · 출석 타일. 첫 장은 모두 맨 앞(start 0) — 가장 최근 것 · 판의 첫 섹션
   3-1 주간 보고 = **가장 최근 주** 보고 안의 섹션 하나씩(사역 방향 → 장년부 → 청년부 → 중고등부 … = chView 차례 · 적은 것 없는 칸은 뺌, 주마다 한 장 ✗) ·
   3-2 성도 동정 = 한 건씩 최근 차례 · 4-1 셀 보고 = 셀 하나의 보고씩(최근 주 먼저 · 그 주 안은 늦게 낸 것 먼저) ·
   3-3 출석 현황 = 판의 섹션 여섯(갑자기 빠진 분 · 새가족(마지막 오신 때) · 오랜만에 오신 분 · 오래 안 오시는 분(판에서 켠 사유 알약 그대로 '이름 n주') · 띄엄띄엄 · 최근 예배 달라진 분) — '지금 카드' 첫 장 ✗(HB 12/7) ·
   4-2 · 4-3 시트 보고 = 한 편씩(mtSheetSlide). 장마다 jump = 판을 열 때 굴러갈 자리(판의 id) · wk = 판의 주 알약 자리 */
const mtJid = s => String(s == null ? '' : s).replace(/[^\w-]/g, '_').slice(0, 80);   // 판 id 로 쓰는 글(교회 · 셀 케어 id · 칸 이름)
function mtRepDeck(ch, today) {
  if (!ch || ch.st !== 'ok') return null; const w = (ch.weeks || [])[0]; if (!w) return null;
  const wl = today && w.week === sunOf(today) ? '이번 주' : mdOf(w.week) + ' 주', slides = [];
  w.reps.forEach((r, ri) => { const V = chView(r);
    V.dir.concat(...V.groups.map(g => g.rows)).forEach(x => { const L = chLines(x.x).lines;
      slides.push({ state: 'ok', chip: mdOf(w.week), head: x.l, title: L[0] || '', sub: L.slice(1).join(' · '), foot: [wl, r.who].filter(Boolean).join(' · '), wk: 0, jump: 'wr-' + ri + '-' + mtJid(x.k), pill: mdOf(w.week) + ' ' + x.l }); }); });
  return slides.length ? { start: 0, slides } : null;
}
function mtNewsDeck(cc, today) {
  if (!cc || cc.st !== 'ok') return null; const all = (cc.notes || []).reduce((a, w) => a.concat(w.notes), []); if (!all.length) return null;
  return { start: 0, slides: all.map(a => ({ state: 'ok', chip: ccNeed(a) ? '확인 필요' : agoLabel(a.date, today), warn: ccNeed(a), head: [mdOf(a.date), a.how].filter(Boolean).join(' · '),
    title: [a.who, a.cat].filter(Boolean).join(' · ') || '성도 동정', sub: mtShort(a.x, 60), foot: a.by ? a.by + ' 씀' : '', wk: 0, jump: 'nw-' + mtJid(a.id), pill: mdOf(a.date) + (a.who ? ' ' + a.who : '') })) };
}
function mtCellDeck(cc, today) {
  if (!cc || cc.st !== 'ok') return null; const slides = [];
  (cc.rep || []).forEach((w, wi) => {
    w.reps.slice().sort((a, b) => (b.sAt || '').localeCompare(a.sAt || '') || chT(b.uAt) - chT(a.uAt) || ccCellRank(a.cell) - ccCellRank(b.cell)).forEach(r => {
      const tag = ccCellTag(r.cell, '', cc.ccl), nm = ccCellName(r.cell), md = ccMeetDate(r, cc.rep);   // 1208-D D1 · D2: 모인 날짜(없으면 날짜 없이) · 칩 = 주일 + '주간'
      slides.push({ state: 'ok', chip: r.hot ? '관심 ' + r.hot : wkLab(w.week), warn: !!r.hot, head: [md ? mdOf(md) : '', tag !== nm ? nm : ''].filter(Boolean).join(' · '), title: tag,
        sub: (r.held === false ? ['모이지 못함', r.cancel] : ['참석 ' + r.nP, r.nA ? '결석 ' + r.nA : '', r.notes.length ? '셀원 소식 ' + r.notes.length : '']).filter(Boolean).join(' · '),
        foot: r.sAt ? mdOf(r.sAt) + ' 제출' : '', wk: wi, jump: 'cc-' + mtJid(r.id), pill: mdOf(ccSun(w.week)) + ' ' + nm }); }); });
  return slides.length ? { start: 0, slides } : null;
}
function mtAttDeck(v) {
  if (!v) return null;
  const C = v.C, f1 = n => n.toFixed(1), foot = mdOf(v.lastD || v.last) + ' 기록까지', ls = (a, f) => a.map(x => x.n + (f ? ' ' + f(x) : '')).join(', ');
  const on = v.whyTabs ? v.whyTabs.filter(x => x.on).map(x => x.n) : [];
  const S = [
    ['at-s1', '갑자기 빠진 분', v.drop, x => attSpan(x.gap) + '째', '꾸준하다가 ' + attDropTxt() + ' 안 보이심', '요즘 갑자기 빠진 분이 없습니다', true],
    ['at-s2', '새가족', v.newf, x => (x.last >= 0 ? attAgo(x.gap) : ''), '마지막으로 오신 때 · 최근 ' + ATT_C.newW + '주에 처음 오신 분', '최근 ' + ATT_C.newW + '주에 처음 오신 분이 없습니다'],
    ['at-s3', '오랜만에 오신 분', v.ret, x => attSpan(x.bk.away + 1) + (x.bk.far ? '+' : '') + ' 만에', '오래 빠지셨다가 다시 오신 분', '이 기준에 맞는 분이 없습니다'],
    ['at-s4', '오래 안 오시는 분', v.longShow, x => (x.last >= 0 ? attSpan(x.gap) : '1년 넘게'), v.whyTabs ? (on.length ? on.join(' · ') + ' 알약' : '켠 알약 없음') : '', v.whyTabs && !on.length ? '판에서 보일 알약을 켜 주세요' : '오래 안 오시는 분이 없습니다'],
    ['at-s5sp', '띄엄띄엄 꾸준히', v.sparse, x => x.spEvery + '주마다', '1년 ' + C.sparse + '~' + C.sparseHi + '번 · 간격 차이 ' + f1(C.rlo) + '~' + f1(C.rhi) + '배', '띄엄띄엄 꾸준히 오시는 분이 없습니다'],
    ['at-s5mv', '최근 예배 달라진 분', v.up.concat(v.down), x => (v.up.includes(x) ? '→ 저녁까지' : '→ 주일만'), '저녁 예배(금요 · LL) 앞 8주 → 최근 8주', '최근 예배가 달라진 분이 없습니다']];
  return { start: 0, slides: S.map(([jump, name, a, f, sub, none, warn]) => ({ state: 'ok', chip: a.length ? a.length + '명' : '', warn: !!(warn && a.length), head: name,
    title: a.length ? ls(a, f) : none, sub, foot, jump, pill: name + ' ' + a.length })) };
}

// 알림 켜기 띠(최종 확정 ⑥) — '' 없음 · 'off' 알림 꺼짐([알림 켜기]) · 'inst' 아이폰 · 아이패드인데 홈 화면 앱이 아님('홈 화면에 추가' 안내)
//   o = { can(로그인 · 팀), on(이 기기 켜짐), ios, standalone, support(알림을 받을 수 있는 브라우저) }
function mtNotiBand(o) {
  o = o || {}; if (!o.can || o.on) return '';
  if (o.ios && !o.standalone) return 'inst';
  return o.support ? 'off' : '';
}
// 미리보기(?demo=1) · 시험용 — 실제 문서 · 시트와 같은 꼴(마크다운 기호 섞인 글 · 번호 겹 · 진짜 링크). 이름은 모두 지어낸 것
function mtDemo(k) {
  const P = (text, lv, o) => ({ paragraph: Object.assign({ elements: [{ textRun: { content: text + '\n', textStyle: (o && o.link) ? { link: { url: o.link } } : {} } }], paragraphStyle: { namedStyleType: (o && o.style) || 'NORMAL_TEXT' } }, lv >= 0 ? { bullet: { listId: 'a', nestingLevel: lv } } : {}) });
  if (k === 'mtl') return { title: '부산 주말 타임라인(미리보기)', body: { content: [
    P('토요일', -1, { style: 'HEADING_1' }), P('## **AM 10:00 SRT 탑승, 12:30 부산역 도착**', 0), P('## **PM 3:30 오벧에돔 기도회 @대예배실**', 0), P('**기도인도**: 교역자 혼자. 늦으면 성도 두 분께 미리 부탁', 1), P('**기도제목**: 주일예배를 위한 중보기도', 1), P('PM 4:30까지', 1),
    P('## **PM 5:00 중고등부 교사 모임 @ 교역자실**', 0), P('### [**중고등부 공과 및 활동 보고 링크**](https://docs.google.com/spreadsheets/d/demo-youth-0000000000000/edit)', 1), P('내려가기 전 최근 공과 · 이슈를 미리 확인', 1),
    P('## **PM 7:30 예배팀 모임**', 0), P('### 예배팀 로테이션 구글 링크>> <https://docs.google.com/spreadsheets/d/demo-team-00000000000000/edit>', 1), P('### **주일 예배 중보기도 / 30~50분**', 1),
    P('## **기타**', 0), P('교역자실 우편물 보관함 확인', 1),
    P('주일', -1, { style: 'HEADING_1' }), P('## **7:30까지 교회 도착하여 확인하고 상황대처**', 0), P('당일 음향/중계 담당 확인 [로테이션표 링크](https://docs.google.com/spreadsheets/u/0/d/demo-team-00000000000000/edit)', 1),
    P('## **8:40 구두로 부산 광고 및 헌금인도**', 0), P('## **10:40 주일 2부 예배 시작**', 0), P('### **예배위원** [**로테이션표 링크**](https://docs.google.com/spreadsheets/d/demo-serve-0000000000000/edit)', 1),
    P('출석부 구글폼 제출', 1, { link: 'https://docs.google.com/forms/d/e/demo-form/viewform' }), P('## **18:00 라이프라인 중계 시작**', 0), P('## **판교 복귀 출발 (택시 to 부산역)**', 0), P('22:20~22:30 사이 택시로 부산역행', 1)] } };
  if (k === 'minfo') return { title: '부산 사역 필요 정보(미리보기)', body: { content: [P('부산 사역 필요 정보(미리보기)', -1),
    P('## **교역자 경비 재정**', 0), P('### **식대**', 1), P('주일은 점심 저녁', 2), P('한 끼는 13000원', 2),
    P('## **기차표**', 0), P('### **예매 시기**', 1), P('KTX 기차표는 2달 전에 열립니다', 2), P('주말 · 명절은 금방 매진', 2),
    P('## **각종 구글 파일**', 0), P('[부산 예배팀 로테이션](https://docs.google.com/spreadsheets/d/demo-team-00000000000000/edit)', 2), P('[새가족 보고 결과지](https://docs.google.com/spreadsheets/d/demo-newf-00000000000000/edit)', 2)] } };
  if (k === 'myouth') return [['타임스탬프', '작성자 이름', '공과 날짜', '출석 학생', '참석 교사', '오늘 나간 진도 (챕터명, 페이지 등)', '오늘 나간 암송 구절 (다음주에 확인 할)', '아이들에게 전달하고자 했던 중점 메시지', '아이들이 잘 받고 따라와준 부분 있으면 나눠주세요', '아이들이 어려워하거나 잘 받지 못한 부분 있으면 적어주세요', '오늘 간식', '공과 시간 혹은 중고등부에 대한 제안'],
    ['2026. 11. 27 오전 11:55:16', '새봄 선생님', '11. 22', '다은, 시우', '새봄', '3과 왕께 드리는 경배', '마태복음 2:11', '동방박사들이 왕께 드린 경배처럼 우리도 삶을 드린다.\n예수님을 왕으로 모신다.', '예배와 식전 기도를 이어 가기로', '삶에서 기도하는 것이 어렵다고 나눔', '샌드위치', ''],
    ['2026. 10. 21 오후 11:29:39', '새봄 선생님', '10. 18', '다은', '새봄', '12과 성화', '에베소서 4:14', '성화는 거룩하게 되어 가는 과정', '한 주 동안 실천해 보기로', '하나님과의 관계를 어려워함', '김밥', '']];
  if (k === 'mnewf') return [['타임스탬프', '교육날짜', '작성자 이름', '교역자 이름', '새가족 이름', '새가족 성도가 교육 때 나눈 내용', '새가족 성도의 이번주 소식(대화내용) 및 기도제목', '새가족 교육 교육 진도'],
    ['2026. 11. 25 오후 2:57:55', '2026. 11. 22', '하람 집사', '가온 목사', '나래', '예배가 길어 힘들었는데 요즘은 몰입된다고 나눔', '가정을 위한 기도', '수료'],
    ['2026. 11. 18 오후 9:10:00', '2026. 11. 15', '하람 집사', '가온 목사', '나래', '교회의 중요성을 새로 알게 됨', '직장 일정', '4과']];
  return null;
}
/* ---------- 부산 출석 현황 (1201-A A1 · A2 · A3, HB 12/1) ----------
   'TLCB 예배 출석부' 구글폼 응답 시트(HB 가 고른 파일)를 읽어 사람 × 주 × 예배 지문으로 계정 사본 gs/att 에 둔다(HB 쓰기 · 팀 교역자 읽기 — 규칙 gs 그대로, 새 규칙 없음).
   시트 모양(11/21 · 12/1 열어 봄 — 짐작 아님): 첫 탭 한 줄 = 예배 하나 — 타임스탬프 · 예배 날짜('11. 15', 해 없음) · 작성자 · 예배 이름 · 출석 인원 · 이름마다 한 칸(O) ·
   가운데 '특이 사항' · 그 뒤 나중에 더한 이름 칸. 같은 예배가 두 줄이면 타임스탬프가 늦은 줄. '명단' 탭(이름 · 통화 필요 A/B · 안오는 성도) · '가정' 탭(가족 1 ~ 5)도 읽는다.
   특이 사항 · 작성자 · 아이 엄마/아빠 칸은 사본에 두지 않는다. 예배 스텝 탭(섬김)은 출석이 아니라 안 읽는다.
   주 = 그 주일(금요 예배는 다음 주일 주 — visitSun). 예배 넷 = 비트(금 1 · 1부 2 · 2부 4 · LL 8) → 한 주 한 글자(16진).
   특별예배(1225-D ①) = x — 온 것은 '오신 것'(마지막 온 날 · 안 오신 기간 · 그 주 인원 · 많은 순 · 출석 지문)으로 세고, 안 온 것은 아무 데도 세지 않는다(누구나 오는 예배가 아님) · 예배별 출석률 · 저녁 셈 · 꾸준 판정에는 안 넣는다.
   ⚠️ 기록 없는 예배(폼을 안 적은 날)는 결석으로 세지 않는다 — held 에 없는 예배는 셈 밖. 기준(HB 12/1 — 시안 값 그대로)은 ATT_C · 판단은 attView 한 곳.
   ⛔ 시트 · 폼에 쓰지 않는다 · 부산 성도에게 열지 않는다(규칙 gs 의 bsPart 는 bteam · bserve 만) · 책(b18)에 넣지 않는다 · 시험 · 미리보기는 지어낸 이름만. */
const ATT_SVC = [{ k: 'F', l: '금', b: 1, re: /금요/ }, { k: '1', l: '1부', b: 2, re: /1\s*부/ }, { k: '2', l: '2부', b: 4, re: /2\s*부/ }, { k: 'L', l: 'LL', b: 8, re: /라이프\s*라인|\bLL\b/i }];
const ATT_SUN = 6, ATT_EVE = 9, ATT_W = 52;   // 주일(1부 · 2부) · 저녁(금요 · LL) · 사본에 두는 주 수
// 기준 — 꾸준 = 최근 8주 중 주일 6번+ · 저녁까지 = 같은 8주 금요 또는 LL 4번+ · 갑자기 = 앞 12주 주일 6번+ 이던 분이 2 ~ 6주 안 보임(넘으면 '오래') ·
//   새가족 = 시트에서 처음 O 찍힌 주가 최근 12주 · 드물게 = 26주 중 5번 이하. 기록 없는 주가 끼면 그 주를 빼고 같은 비율로(need)
//   띄엄띄엄 꾸준히(1202-2 ③, HB 12/2) = 52주 중 sparse ~ sparseHi 번 오심 · 온 주끼리 간격(기록 있는 주로 셈)의 가운데 값이 spMed(2)주+ ·
//   간격 차이(③-c, HB 12/3) = 그 간격 중 rtMiss(2)주 이상 빠진 것(간격 3+)들의 가장 긴 것 ÷ 가장 짧은 것(배, 소수 한 자리)이 rlo ~ rhi — 그런 간격이 둘 이상일 때만 셈(격주로 오시는 분은 셈 없음 = 아님) ·
//   지금 빈 기간이 평소 간격 × spWait 안 → '갑자기' · '오래' · 챙길 분에서 빼고 '4 꾸준' 안에 따로. 횟수 · 간격 차이 범위는 HB 가 화면 슬라이더로 바꿈(이 기기 PREF.attc → attCfg), 나머지는 고정
const ATT_C = { s8: 8, sNeed: 6, eNeed: 4, pre: 12, preNeed: 6, dMin: 2, dMax: 6, newW: 12, view: 26, rare: 5, chart: 7, sparse: 3, spLo: 3, spHi: 52, spMed: 2, rtMiss: 2, rlo: 1, rhi: 5, rMin: 1, rMax: 5, spWait: 1.5, rank: 12, rankEve: 2, bkLo: 0, bkHi: 2, bkMin: 0, bkMax: 12, awLo: 4, awHi: 52, awMin: 2, awMax: 52 };   // chart = '언제 빠졌나' 주 수(갑자기는 6주까지라 7주면 다 보임)
// 화면에서 바꾸는 기준(이 기기 설정) 다듬기 — 없거나 글자면 기본값(1207-R R3, HB 12/7 '처음 사용자' = 띄엄띄엄 두 슬라이더 모두 끝까지: 3 ~ 52번 · 1.0 ~ 5.0배). 횟수 sparse ~ sparseHi = 정수 · spLo ~ spHi(기본 sparse ~ spHi) · 간격 차이 rlo ~ rhi = 0.1 배 단위 · rMin ~ rMax · 아래 > 위면 맞바꿈(옛 cv 칸은 무시)
//   오랜만에 오신 분(1204 ③, HB 12/4) — 오신 때 bkLo ~ bkHi 주 전(0 ~ 12, 기본 0 ~ 2) · 그 전 연속 빠진 주 awLo ~ awHi(2 ~ 52, 기본 4 ~ 52) · 정수
function attCfg(o) {
  const num = k => (o && o[k] != null && o[k] !== '' && isFinite(+o[k]) ? +o[k] : null), cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const int = (k, d, lo, hi) => cl(num(k) == null ? d : Math.round(num(k)), lo == null ? ATT_C.spLo : lo, hi == null ? ATT_C.spHi : hi), dec = (k, d) => cl(num(k) == null ? d : Math.round(num(k) * 10) / 10, ATT_C.rMin, ATT_C.rMax);
  const a = int('sparse', ATT_C.sparse), b = int('sparseHi', ATT_C.spHi), c = dec('rlo', ATT_C.rlo), d = dec('rhi', ATT_C.rhi);
  const e = int('bkLo', ATT_C.bkLo, ATT_C.bkMin, ATT_C.bkMax), f = int('bkHi', ATT_C.bkHi, ATT_C.bkMin, ATT_C.bkMax), g = int('awLo', ATT_C.awLo, ATT_C.awMin, ATT_C.awMax), h = int('awHi', ATT_C.awHi, ATT_C.awMin, ATT_C.awMax);
  return { sparse: Math.min(a, b), sparseHi: Math.max(a, b), rlo: Math.min(c, d), rhi: Math.max(c, d), bkLo: Math.min(e, f), bkHi: Math.max(e, f), awLo: Math.min(g, h), awHi: Math.max(g, h) };
}
// 기간 글(1225-D ④, HB '5주 초과부터는 n달이나 n달반 같은 어림 달로') — 5주까지 'n주' · 넘으면 가장 가까운 반 달(6주 = 1달 반 · 20주 = 4달 반 · 21주 = 5달) · 12달부터 'n년 (m달)'.
//   안 오신 기간을 보이는 곳은 모두 이 함수 하나(줄 · 사람 판 · 타일 · 점 그림 눈금 · 설명 글). attAgo = 오신 때(이번 주 · 지난주 · n주 전)
const ATT_WM = 30.44 / 7;   // 한 달 = 몇 주
function attSpan(w) {
  w = Math.max(0, Math.round(+w || 0)); if (w <= 5) return w + '주';
  const h = Math.round(w / ATT_WM * 2) / 2, m = Math.round(w / ATT_WM);
  return h < 12 ? Math.floor(h) + '달' + (h % 1 ? ' 반' : '') : Math.floor(m / 12) + '년' + (m % 12 ? ' ' + (m % 12) + '달' : '');
}
function attDropTxt() { return ATT_C.dMin + '주~' + attSpan(ATT_C.dMax); }   // '갑자기' 의 범위 글(2주~1달 반)
function attAgo(n) { return !n ? '이번 주' : n === 1 ? '지난주' : attSpan(n) + ' 전'; }
// 줄 글 'n주 전 m주 만에' — m = 빠진 주 + 1(앞서 오신 주부터 센 주) · 창(52주) 앞에만 오셨던 분은 아는 만큼 '넘게' · 그 뒤 또 오셨으면 '그 뒤 n번 더'
// ⓘ 설명 글(1204 ③, HB '설명 글은 ⓘ 팝업으로') — 묶음마다 한 덩어리. 기준 값(이 기기 attCfg 포함)이 글에 들어간다 — 화면은 이 글을 팝업으로만 보인다
function attInfo(v) {
  const C = (v && v.C) || Object.assign({}, ATT_C, attCfg(null)), R = v && v.rank, f1 = n => n.toFixed(1), wk = n => (n ? n + '주 전' : '이번 주');
  const aw = C.awHi >= C.awMax ? C.awLo + '주 이상' : C.awLo + ' ~ ' + C.awHi + '주', bk = C.bkLo === C.bkHi ? wk(C.bkLo) : wk(C.bkLo) + ' ~ ' + wk(C.bkHi);
  return {
    s0: "'오신 분' = 그 주 금요 · 주일 · LL · 특별예배 중 한 번이라도(여러 예배에 와도 한 번). 평균은 앞 11주(기록 없는 주는 빼고). 기록 없는 예배는 셈에서 뺍니다. 예배 칸을 누르면 주마다 몇 명, 누가 오셨는지 자세히 봅니다.",
    s1: `앞 ${C.pre}주에 주일 ${C.preNeed}번 넘게 꾸준하시던 분이 ${attDropTxt()} 동안 안 보이시는 분입니다. 기간은 폼을 적은 주만 세고, 5주가 넘으면 반 달 단위로 어림해 적습니다. 특별예배에 오신 것도 오신 것으로 봅니다. 'n번 연속 빠짐' = 그분이 다니던 예배가 그동안 열린 횟수(특별예배는 안 셈). ${attSpan(C.dMax)}(${C.dMax}주)이 넘으면 '4 오래 안 오시는 분' 으로 갑니다.`,
    s2: `시트에서 처음 O 가 찍힌 주가 최근 ${C.newW}주 안인 분입니다. 처음 오신 뒤 2주 넘게 안 보이시면 챙길 분에 듭니다.`,
    s3: `그 전 ${aw} 빠지셨다가 ${bk}에 오신 분입니다. 'n주 전 m주 만에' = n주 전에 오셨고, 앞서 오신 때부터 m주 만(빠진 주 + 1 · 5주 넘으면 반 달 단위). 기록 없는 주는 빼고 셉니다. 1년 기록 앞에만 오셨던 분은 아는 만큼 '넘게'. 새가족 · 띄엄띄엄 꾸준히 오시는 분(평소 간격)은 뺍니다. 손잡이를 끌어 바꾸면 이 기기에만 저장됩니다.`,
    s4: `${attSpan(C.dMax)}(${C.dMax}주) 넘게 안 보이시거나, 26주 중 ${C.rare}번 이하로 드물게 오시다 3주 넘게 안 보이시는 분입니다. 점 그림은 왼쪽일수록 오래 · 아래일수록 드물게(옅은 칸 = ${attSpan(C.dMax)} 넘게). 사유를 정한 분은 위 알약으로 켜고 끕니다(이 기기).`,
    s5: `꾸준함 = 최근 8주 중 주일 ${C.sNeed}번 이상. 저녁까지 = 같은 8주에 금요 또는 LL ${C.eNeed}번 이상(특별예배는 여기 셈에 안 넣음). 옮김 = 앞선 8주와 견줌(화살표 아래 이름). 기록 없는 주는 빼고 같은 비율로 봅니다.`,
    rk: R ? `기록 있는 주 ${R.h}주 기준(기록 없는 주는 빼고 구간 경계를 같은 비율로). 격자 = 주일(1부 · 2부)${R.x ? '이나 특별예배에' : ''} 온 주 수 × 같은 기간 저녁(금요 · LL) ${R.eve}번 이상 여부. 처음 오신 새가족 · 1년 넘게 기록 없는 분은 뺐습니다. 이름을 누르면 그분 출석 판.` : `최근 ${C.rank}주 기록이 없어 순서를 못 셉니다.`,
    sp: `1년(52주)에 ${C.sparse} ~ ${C.sparseHi}번 오시고, 2주 이상 빠지셨던 간격들 가운데 가장 긴 것 ÷ 가장 짧은 것(간격 차이)이 ${f1(C.rlo)} ~ ${f1(C.rhi)}배인 분입니다. 1.0배 = 늘 같은 간격(예: 4주마다 오시면 3주씩 빠지심). 2주 이상 빠진 적이 두 번이 안 되면(격주로 오시는 분 등) 간격 차이를 셀 수 없어 넣지 않습니다. 지금 안 보이신 기간이 평소 간격의 ${C.spWait}배 안이면 '갑자기 빠진 분' · '오래 안 오시는 분' · 챙길 분에 넣지 않습니다. 손잡이를 끌어 바꾸면 이 기기에만 저장됩니다.`
  };
}
function attBackTxt(x) { const b = x && x.bk; return b ? attAgo(b.ago) + ' ' + attSpan(b.away + 1) + (b.far ? ' 넘게' : '') + ' 만에' + (b.after ? ' · 그 뒤 ' + b.after + '번 더' : '') : ''; }
const ATT_MAX = { people: 300, fams: 80, name: 30 };
const ATT_STAGE = ['처음 오심', '두 번째', '세 번', '네 번 넘게', '저녁까지'];
const attKey = s => String(s == null ? '' : s).replace(/\s+/g, '');
const attBits = n => (n & 1) + (n >> 1 & 1) + (n >> 2 & 1) + (n >> 3 & 1);
const attCell = v => String(v == null ? '' : v).trim();
// 특별예배(1225-D ①, HB 12/25 '특별 출석이 안 들어감') — 네 예배가 아니고 이름에 '특별' 이 든 줄. 비트가 없다(b 0): 한 주에 둘일 수 있어(12/24 · 12/25) 날짜마다 따로 둔다
const ATT_X = { k: 'X', l: '특별', b: 0, re: /특별/ };
function attSvcOf(s) { const x = String(s || ''); for (const v of ATT_SVC) if (v.re.test(x)) return v; return ATT_X.re.test(x) ? ATT_X : null; }
// 칸 표시 — O(동그라미 · 영) = 1 · 빈칸 = 0 · 그 밖 = -1(모르는 표시 — 세지 않고 알림)
function attMark(v) { const x = attCell(v); if (!x) return 0; return /^[OoＯｏ○◯ㅇ0●]$/.test(x) ? 1 : -1; }

// 첫 탭(응답) → { ok, last, lastD, lastSvc, wk0, held, x:[특별 날짜], ppl:[{ n, a, f, l, x? }], other, odd, warn }
//   머리 글자로 칸을 찾는다(자리 ✗). 이름 칸 = 나머지 머리 글 전부(특이 사항 뒤에 더한 칸까지). f · l = 시트 전체에서 처음 · 마지막 온 주(창 밖도)
function attReadResp(values) {
  const rows = Array.isArray(values) ? values : [], head = (rows[0] || []).map(h => attCell(h).replace(/\s+/g, ' '));
  const fix = { ts: -1, date: -1, who: -1, svc: -1, cnt: -1, note: -1 };
  head.forEach((h, j) => { const k = /타임스탬프|timestamp/i.test(h) ? 'ts' : /날짜/.test(h) ? 'date' : /작성자/.test(h) ? 'who' : /예배\s*이름/.test(h) ? 'svc' : /인원/.test(h) ? 'cnt' : /특이\s*사항|비고/.test(h) ? 'note' : '';
    if (k && fix[k] < 0) fix[k] = j; });
  if ((fix.date < 0 && fix.ts < 0) || fix.svc < 0) return { ok: false, warn: ["첫 탭에서 '예배 날짜' · '예배 이름' 칸을 찾지 못했습니다"] };
  const skip = new Set(Object.values(fix).filter(j => j >= 0)), cols = [];
  head.forEach((h, j) => { if (!skip.has(j) && h) cols.push({ j, n: h.slice(0, ATT_MAX.name), k: attKey(h) }); });
  const pick = new Map(); let other = 0, odd = 0;
  rows.slice(1).forEach((r, i) => {
    if (!Array.isArray(r) || !r.some(v => attCell(v))) return;
    const ts = mtStamp(r[fix.ts]), d = mtDate(r[fix.date], ts) || ts.slice(0, 10), sv = attSvcOf(r[fix.svc]);
    if (!d || !sv) { other++; return; }
    const w = visitSun(d), key = (sv.b ? w : d) + '|' + sv.k, o = pick.get(key);
    if (!o || ts > o.ts || (ts === o.ts && i > o.i)) pick.set(key, { w, d, sv, ts, i, r });   // 같은 예배 두 줄 = 늦게 적은 줄
  });
  if (!pick.size) return { ok: false, warn: ['읽을 예배 기록이 없습니다'] };
  const recs = [...pick.values()], held = new Map(), by = new Map();
  let lastR = null;
  for (const x of recs) {
    held.set(x.w, (held.get(x.w) || 0) | x.sv.b);
    if (!lastR || x.d > lastR.d || (x.d === lastR.d && x.sv.b > lastR.sv.b)) lastR = x;
    for (const c of cols) {
      const mk = attMark(x.r[c.j]); if (mk < 0) { odd++; continue; }
      let p = by.get(c.k); if (!p) { p = { n: c.n, wk: new Map(), f: '', l: '' }; by.set(c.k, p); }
      if (!mk) continue;
      if (x.sv.b) p.wk.set(x.w, (p.wk.get(x.w) || 0) | x.sv.b); else (p.x = p.x || new Set()).add(x.d);
      if (!p.f || x.w < p.f) p.f = x.w; if (!p.l || x.w > p.l) p.l = x.w;
    }
  }
  const last = recs.reduce((a, x) => (x.w > a ? x.w : a), ''), wk0 = addDays(last, -7 * (ATT_W - 1));
  const str = f => { let s = ''; for (let i = 0; i < ATT_W; i++) s += (f(addDays(wk0, 7 * i)) & 15).toString(16); return s; };
  const x = recs.filter(q => !q.sv.b && q.w >= wk0).map(q => q.d).sort();   // 특별예배 날짜(창 안 · 옛날부터) — 사람마다 x = 같은 차례의 0 · 1 글(온 적 있을 때만)
  const ppl = [...by.values()].map(p => { const o = { n: p.n, a: str(w => p.wk.get(w) || 0), f: p.f, l: p.l }; if (p.x && x.some(d => p.x.has(d))) o.x = x.map(d => (p.x.has(d) ? 1 : 0)).join(''); return o; });
  return { ok: true, last, lastD: lastR.d, lastSvc: lastR.sv.k, wk0, held: str(w => held.get(w) || 0), x, ppl, other, odd, warn: [] };
}
// '명단' 탭 → { 열쇠: { n, c: 'A'|'B'|'', g: 안오는 성도 1|0 } } — '이름' 머리줄을 찾아서. 특이 사항 · 아이 엄마/아빠 칸은 안 읽음
function attReadRoster(values) {
  const rows = Array.isArray(values) ? values : [], o = {};
  const hi = rows.findIndex(r => Array.isArray(r) && r.some(v => attCell(v) === '이름')); if (hi < 0) return o;
  const h = rows[hi].map(v => attKey(v)), ni = h.indexOf('이름'), ci = h.findIndex(x => /통화/.test(x)), gi = h.findIndex(x => /안오는/.test(x));
  for (const r of rows.slice(hi + 1)) {
    const n = attCell((r || [])[ni]), k = attKey(n); if (!k) continue;
    const c = ci >= 0 ? attCell(r[ci]).toUpperCase().charAt(0) : '';
    o[k] = { n: n.slice(0, ATT_MAX.name), c: /^[AB]$/.test(c) ? c : '', g: gi >= 0 && attCell(r[gi]) ? 1 : 0 };
  }
  return o;
}
// '가정' 탭 → [[열쇠 …]] — '가족 1' · '가족 2' … 머리줄을 찾아서 한 줄 = 한 가정
function attReadFam(values) {
  const rows = Array.isArray(values) ? values : [], isF = v => /^가족\s*\d+$/.test(attCell(v));
  const hi = rows.findIndex(r => Array.isArray(r) && r.filter(isF).length >= 2); if (hi < 0) return [];
  const js = rows[hi].map((v, j) => (isF(v) ? j : -1)).filter(j => j >= 0), out = [];
  for (const r of rows.slice(hi + 1)) { const ks = js.map(j => attKey((r || [])[j])).filter(Boolean); if (ks.length) out.push(ks); }
  return out;
}
// 셋을 합쳐 계정 사본 모양 — { name, last, lastD, lastSvc, wk0, held, x:[특별 날짜], ppl:[{ n, a, f, l, x?, c?, g? }], fam:[{ m:[이름] }], other, odd }
//   명단에만 있는 분도 넣는다(기록 없음). 가정은 사본에 있는 분이 둘 넘는 것만(아이 등 시트에 없는 이름은 버림)
function attModel(resp, roster, fams, name) {
  if (!resp || !resp.ok) return null;
  roster = roster || {}; const by = new Map(resp.ppl.map(p => [attKey(p.n), p])), zero = '0'.repeat(resp.held.length);
  for (const k of Object.keys(roster)) if (!by.has(k)) by.set(k, { n: roster[k].n, a: zero, f: '', l: '' });
  const ppl = [...by.entries()].map(([k, p]) => { const r = roster[k], o = { n: p.n, a: p.a, f: p.f, l: p.l }; if (p.x) o.x = p.x; if (r && r.c) o.c = r.c; if (r && r.g) o.g = 1; return o; })
    .sort((a, b) => a.n.localeCompare(b.n, 'ko')).slice(0, ATT_MAX.people);
  const known = new Map(ppl.map(p => [attKey(p.n), p.n]));
  const fam = (fams || []).map(f => [...new Set(f)].filter(k => known.has(k)).map(k => known.get(k))).filter(f => f.length >= 2).slice(0, ATT_MAX.fams).map(m => ({ m }));   // { m } — 파이어베이스는 배열 속 배열을 받지 않는다(⑨-1b)
  return { name: String(name || '').slice(0, 80), last: resp.last, lastD: resp.lastD, lastSvc: resp.lastSvc, wk0: resp.wk0, held: resp.held, x: resp.x || [], ppl, fam, other: resp.other || 0, odd: resp.odd || 0 };
}

/* ---- 부산 캠퍼스 출석 입력 (1207-3, HB 12/7) — 심방 노트 '출석 한꺼번에'(care-core bulk…)를 거의 그대로 ----
   한 번 저장 = 그 날짜 · 예배의 **전체 명단**을 시트에 한 줄(폼으로 다시 내는 것과 같음 — attReadResp 는 늦게 적은 줄을 읽는다).
   이미 적힌 분 = 그 날짜 · 예배의 가장 늦은 줄(서버 /state). 미리 눌러 두기 = 계정 사본(gs/att)에서 앞 BA_WIN 주 같은 예배에 온 분.
   누름 상태 st = { 열쇠: 'me'(내가 누름) | 'off'(미리 눌린 것을 뺌) | 'del'(이미 적힌 분을 뺄 예정) } — 화면 메모리에만.
   ⛔ 시트 · 서버에 이름을 짐작해 합치지 않는다 · 실제 이름은 저장소에 두지 않는다(명단은 계정 gs/attnames). */
const BA_SVC = [{ k: 'F', l: '금요' }, { k: '1', l: '주일 1부' }, { k: '2', l: '주일 2부' }, { k: 'L', l: '라이프라인' }, { k: 'X', l: '특별' }];   // 차례 = HB 4-4
const BA_BIT = { F: 1, 1: 2, 2: 4, L: 8 };   // 사본(attModel) 비트 — 특별은 비트가 아니라 날짜(x)
const BA_MAX = 150, BA_WIN = 12, BA_WIN_DEF = 4, BA_BACK = 56;   // 한 번에 적는 사람 · 미리 눌러 두기 주 수 · '출석 미입력' 을 돌아보는 날 수
function baKindOf(d) { const w = dowOf(d); return w === 5 ? 'F' : w === 0 ? '1' : 'X'; }   // 처음 고를 예배 — 금 · 주일, 그 밖은 특별
// 출석 입력 판을 열 때 처음 고를 날짜 · 예배 (1213-7, HB 12/13) — 지금 탭과 같은 기준(tdPick: 시작 2시간 전 ~ 시작 + 100분, 겹치면 이미 시작한 것 중 가장 최근)을 부산 예배 시각(BA_START)에 그대로 쓴다.
//   지금 창에 든 예배가 없으면 오늘 남은 예배 중 가장 가까운 것 → 다 끝났으면 다음 금 · 주일 예배(날짜도 함께). 특별예배는 이 기본 고르기에 넣지 않는다(시각이 일정마다 다름). → { d, k }
function baNowPick(today, hm) {
  const evs = []; for (let i = 0; i <= 7; i++) { const d = addDays(today, i), w = dowOf(d); if (w === 5) evs.push({ d, t: BA_START.F, k: 'F' }); if (w === 0) ['1', '2', 'L'].forEach(k => evs.push({ d, t: BA_START[k], k })); }
  const r = tdPick({ today, hm, evs });
  if (r.ev && r.ev.d <= today) return { d: r.ev.d, k: r.ev.k };
  // 오늘 안에 고를 예배가 없으면 **가장 최근에 끝난 예배**(앞날 ✗ — 출석은 지난 · 오늘 것만 적고 판의 다음 꺽쇠도 오늘이 끝이다. 앞날로 열면 이전 꺽쇠가 막혔던 사고, 1213-8)
  const past = []; for (let i = -7; i <= 0; i++) { const d = addDays(today, i), w = dowOf(d); if (w === 5) past.push({ d, t: BA_START.F, k: 'F' }); if (w === 0) ['1', '2', 'L'].forEach(k => past.push({ d, t: BA_START[k], k })); }
  past.sort(tdOrd); const last = past[past.length - 1]; return last ? { d: last.d, k: last.k } : { d: today, k: baKindOf(today) };
}
function baLabel(k) { return (BA_SVC.find(x => x.k === k) || {}).l || ''; }
// 이미 적힌 분 — recs(/state 의 줄들 { d, k, n, ts })에서 그 날짜 · 예배의 가장 늦은 줄 → { m: { 열쇠: 이름 }, has }
function baDone(recs, d, k) {
  let best = null; for (const r of recs || []) if (r && r.d === d && r.k === k && (!best || (+r.ts || 0) > (+best.ts || 0))) best = r;
  const m = {}; if (best) (best.n || []).forEach(n => { const x = attKey(n); if (x && !m[x]) m[x] = String(n).trim(); });
  return { m, has: !!best };
}
// 1207-3 ⑨ (HB 피드백 R 8) — 특이 사항 글. 그 날 · 그 예배의 가장 늦은 줄 글이 지금 값(줄 하나 = 그 예배 전체 — 늦은 줄이 이긴다)
const BA_NOTE_MAX = 500;
function baNote(recs, d, k) { let best = null; for (const r of recs || []) if (r && r.d === d && r.k === k && (!best || (+r.ts || 0) > (+best.ts || 0))) best = r; return best ? String(best.t || '') : ''; }
// 보낼 글 — 손대지 않았으면(mine === undefined) 저장 직전 다시 읽은 글을 그대로 이어 적는다(다른 분이 그사이 적은 글을 지우지 않게) · 고쳤으면 내 글
function baNoteSend(fresh, mine) { return (mine === undefined ? String(fresh || '') : String(mine)).replace(/\r\n?/g, '\n').trim().slice(0, BA_NOTE_MAX); }
// 미리 눌러 두기 — 사본의 주 지문(52글자 16진)에서 그 날 앞 win 주 같은 예배. → { 열쇠: { name, n, of, f } }
function baPre(copy, d, k, win) {
  const out = {}, b = BA_BIT[k]; if (!copy || !b || !isYmd(copy.wk0) || typeof copy.held !== 'string' || !isYmd(d)) return out;
  const i = Math.round((Date.parse(visitSun(d)) - Date.parse(copy.wk0)) / 6048e5), w = win || BA_WIN, js = [];
  for (let j = Math.max(0, i - w); j < Math.min(i, copy.held.length); j++) if (parseInt(copy.held[j], 16) & b) js.push(j);
  if (!js.length) return out;
  for (const p of copy.ppl || []) { const c = js.filter(j => parseInt((p.a || '')[j] || '0', 16) & b).length; if (!c) continue;
    const q = c / js.length; out[attKey(p.n)] = { name: p.n, n: c, of: js.length, f: q > 2 / 3 ? 3 : q > 1 / 3 ? 2 : 1 }; }
  return out;
}
// 1207-3 ⑦ (HB 12/7) — 알약 아래 = 마지막으로 온 날(그 날짜 앞 · 예배 갈래 무관). 사본 지문(금 = 그 주일 -2일) + 읽은 시트 줄(같은 날 · 예배는 늦게 적은 줄).
//   → { 열쇠: 'YYYY-MM-DD' }
function baLast(copy, recs, d) {
  const out = {}; if (!isYmd(d)) return out;
  const put = (n, y) => { const k = attKey(n); if (k && y < d && (!out[k] || out[k] < y)) out[k] = y; };
  if (copy && isYmd(copy.wk0)) for (const p of copy.ppl || []) { const a = p.a || '';
    (copy.x || []).forEach((y, j) => { if ((p.x || '')[j] === '1') put(p.n, y); });   // 특별예배(1225-D ①)
    for (let j = a.length - 1; j >= 0; j--) { const v = parseInt(a[j], 16) || 0; if (!v) continue;
      const sun = addDays(copy.wk0, 7 * j), y = (v & 14) && sun < d ? sun : (v & 1) ? addDays(sun, -2) : sun;
      if (y < d) { put(p.n, y); break; } } }
  const best = {}; for (const r of recs || []) if (r && isYmd(r.d)) { const q = r.d + '|' + r.k; if (!best[q] || (+r.ts || 0) > (+best[q].ts || 0)) best[q] = r; }
  Object.values(best).forEach(r => (r.n || []).forEach(n => put(n, r.d)));
  return out;
}
// 1207-3 ⑤ (HB 피드백 P) — 미리 눌러 두지 않는다. 알약은 켜짐(강조색) · 꺼짐 둘뿐: 처음 = 이미 적힌 분만 켜짐, 누르면 뒤집힘(sel 에 남김).
//   저장 뒤에도 적힌 분은 켜진 채(회색 ✗). 고친 것 = 켜졌는데 안 적힌 분(더함) · 꺼졌는데 적힌 분(뺌) — baDelta.
function baOn(key, done, sel) { const v = (sel || {})[key]; return v === undefined ? !!(done || {})[key] : !!v; }
function baTap(key, done, sel) { const v = !baOn(key, done, sel); return v === !!(done || {})[key] ? undefined : v; }   // 처음 모양으로 돌아오면 지움
function baSet(key, done, v) { return !!v === !!(done || {})[key] ? undefined : !!v; }   // 문지르기 — 첫 알약과 같은 상태로
function baDelta(done, sel, names) {   // → { add:[이름], del:[열쇠] } — names = 화면 명단(찾아서 누른 분 포함)
  const add = [], del = [], seen = new Set();
  (names || []).forEach(n => { const k = attKey(n); if (!k || seen.has(k)) return; seen.add(k); if (!(done || {})[k] && baOn(k, done, sel)) add.push(String(n).trim()); });
  Object.keys(done || {}).forEach(k => { if (!baOn(k, done, sel)) del.push(k); });
  return { add, del };
}
// 예배 알약은 그 날 요일에 맞을 때만 — 금요 = 금 · 주일 1부 · 2부 · 라이프라인 = 주일 · 특별 = 아무 날
function baDayOk(d, k) { const w = dowOf(d); return k === 'F' ? w === 5 : k === '1' || k === '2' || k === 'L' ? w === 0 : k === 'X'; }
function baNames(base, pre, done) {   // 화면 명단 = 바탕 명단 + 미리 눌린 분 + 이미 적힌 분, 띄어쓰기 무시로 하나씩 · 가나다
  const seen = new Set(), out = [], add = n => { n = String(n == null ? '' : n).trim(); const k = attKey(n); if (k && !seen.has(k)) { seen.add(k); out.push(n.slice(0, ATT_MAX.name)); } };
  (base || []).forEach(add); Object.keys(pre || {}).forEach(k => add(pre[k].name)); Object.keys(done || {}).forEach(k => add(done[k]));
  return out.sort((a, b) => a.localeCompare(b, 'ko'));
}
function baTop(names, pre, skip, abc) {   // 위 모음 — 기간 안에 이 예배에 온 분(skip 빼고) · 자주 온 순(같으면 가나다) 또는 가나다
  return (names || []).filter(n => { const k = attKey(n); return pre[k] && !(skip || {})[k]; }).sort((a, b) => (abc ? 0 : pre[attKey(b)].n - pre[attKey(a)].n) || a.localeCompare(b, 'ko'));
}
// 저장 계획 — 적을 전체 명단 = 이미 적힌 분(뺄 예정 빼고) + 새로 고른 분. → { names, add, del, same, over }
function baPlan(done, picked, st) {
  const seen = new Set(), names = [], push = n => { const k = attKey(n); if (k && !seen.has(k)) { seen.add(k); names.push(String(n).trim()); } };
  const keep = Object.keys(done || {}).filter(k => (st || {})[k] !== 'del'), del = Object.keys(done || {}).length - keep.length;
  keep.forEach(k => push(done[k])); let add = 0; (picked || []).forEach(n => { const k = attKey(n); if (k && !seen.has(k)) { add++; push(n); } });
  return { names, add, del, same: !add && !del, over: names.length > BA_MAX };
}
/* ---- 부산 출석부 표 · 이름 보기 (1213-5, HB 12/13) — 출석 입력 판 좌상단 '표' 단추가 여는 **읽기만** 하는 판. 아무것도 저장하지 않는다.
   표 = 이름 행 × (날짜 · 예배) 열 — 시트 첫 탭을 옆으로 눕힌 꼴(열 = 서버 /state 의 줄, 최근 BX_WEEKS 주, 기록 있는 예배만 · 없는 예배를 짐작해 넣지 않는다).
   이름 보기 = 날짜 묶음 → 예배 줄(이름 · 인원) → 온 분 이름만(심방 노트 출석 탭 결). 이름 색: 표 기간 꾸준히 오신 분만 --bs + 굵게(칼라 꺼짐에서도 굵기로 구분).
   제외 명단(HB 12/13 추천안) = 표 본문에서 빼 맨 아래 접힌 묶음에: ① 시트 '오른쪽' 이름(머리줄에서 '특이 사항' 칸 오른쪽 · 명단 탭 '안오는 성도' 표시) 이면서 표 기간 기록이 없음
   ② 사본 지문 최근 BX_LONG 주 기록이 없고 표 기간에도 없음. 둘 중 하나. 표 기간에 한 번이라도 오신 분은 오른쪽 칸이어도 표에 둔다(앱이 맨 오른쪽에 새로 더한 분이 숨지 않게).
   ⛔ 사본(gs/att)이 없으면 ② 는 판단하지 않는다(모르는 것을 '안 오는 분' 으로 짐작하지 않음). 이름은 시험 · 문서에 지어낸 것만. */
const BX_WEEKS = 8, BX_LONG = 26, BX_REG = 0.75, BX_REG_MIN = 3;   // 표 기간(주) · 오래 안 온 분(주) · 꾸준 = 기록 있는 주의 3/4 이상(주가 3번 넘게 있을 때)
const BX_SHORT = { F: '금', 1: '1부', 2: '2부', L: 'LL', X: '특별' };
// 열 — recs 에서 from ~ to 날짜 · 예배마다 가장 늦은 줄. 오른쪽으로 갈수록 옛날(최근이 이름 옆). → [{ d, k, names:[이름], keys:Set, cnt, first }]
function bxCols(recs, from, to) {
  const best = new Map();
  for (const r of recs || []) { if (!r || !isYmd(r.d) || r.d < from || r.d > to || !BX_SHORT[r.k]) continue; const q = r.d + '|' + r.k, o = best.get(q); if (!o || (+r.ts || 0) > (+o.ts || 0)) best.set(q, r); }
  const ord = k => BA_SVC.findIndex(x => x.k === k), out = [];
  [...best.values()].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : ord(a.k) - ord(b.k))).forEach(r => {
    const seen = new Set(), names = []; (r.n || []).forEach(n => { n = String(n == null ? '' : n).trim(); const k = attKey(n); if (k && !seen.has(k)) { seen.add(k); names.push(n); } });
    out.push({ d: r.d, k: r.k, names, keys: seen, cnt: names.length, first: !out.length || out[out.length - 1].d !== r.d });
  });
  return out;
}
// 사본 지문에서 최근 w 주(사본 마지막 주까지) 한 번이라도 온 분 열쇠 — 사본이 없으면 null(판단하지 않음)
function bxActive(copy, w) {
  if (!copy || !Array.isArray(copy.ppl) || typeof copy.held !== 'string' || !copy.held.length) return null;
  const W = copy.held.length, set = new Set();
  for (const p of copy.ppl) { const a = String(p.a || ''); for (let j = Math.max(0, W - w); j < W; j++) if ((parseInt(a[j], 16) || 0) > 0) { set.add(attKey(p.n)); break; }
    if ((copy.x || []).some((d, j) => (p.x || '')[j] === '1' && d > addDays(copy.last, -7 * w))) set.add(attKey(p.n)); }
  return set;
}
// 시트 '오른쪽' 이름 열쇠 — all(머리줄 이름 전부 · 열 차례) 중 main(= '특이 사항' 앞 이름)에 없는 분 + 사본 명단 탭 '안오는 성도' 표시(g). 특이 사항 칸이 없으면(main = all) 오른쪽은 없음
function bxRight(all, main, copy) {
  const set = new Set(), mk = new Set((main || []).map(attKey));
  if ((main || []).length && (all || []).length > (main || []).length) (all || []).forEach(n => { if (!mk.has(attKey(n))) set.add(attKey(n)); });
  ((copy && copy.ppl) || []).forEach(p => { if (p && p.g) set.add(attKey(p.n)); });
  return set;
}
// 표 자료 — st = { recs, all, main }(서버 /state) · copy = 사본(attModel) · today. → { from, to, cols, rows(표에 둘 분), ex(제외 명단), reg:Set, weeks }
//   rows 차례 = 시트 열 차례(머리줄) · 시트 이름이 없으면 열에 나온 이름 → 그래도 없으면 사본 명단
function bxModel(st, copy, today) {
  st = st || {}; const from = addDays(today, -7 * BX_WEEKS), cols = bxCols(st.recs, from, today);
  const seen = new Set(), names = [], add = n => { n = String(n == null ? '' : n).trim(); const k = attKey(n); if (k && !seen.has(k)) { seen.add(k); names.push(n); } };
  (st.all && st.all.length ? st.all : st.main || []).forEach(add); cols.forEach(c => c.names.forEach(add));
  if (!names.length) ((copy && copy.ppl) || []).forEach(p => add(p.n));
  const act = bxActive(copy, BX_LONG), right = bxRight(st.all, st.main, copy), wks = new Set(cols.map(c => visitSun(c.d))), reg = new Set(), rows = [], ex = [];
  for (const n of names) {
    const k = attKey(n), marks = cols.map(c => (c.keys.has(k) ? 1 : 0)), cnt = marks.reduce((a, b) => a + b, 0), my = new Set();
    cols.forEach((c, i) => { if (marks[i]) my.add(visitSun(c.d)); });
    const isReg = wks.size >= BX_REG_MIN && my.size / wks.size >= BX_REG; if (isReg) reg.add(k);
    const far = right.has(k) && !cnt, quiet = !!act && !act.has(k) && !cnt, row = { n, k, marks, cnt, reg: isReg };
    if (far || quiet) { row.why = far && quiet ? 'both' : far ? 'right' : 'quiet'; ex.push(row); } else rows.push(row);
  }
  return { from, to: today, cols, rows, ex, reg, weeks: wks.size };
}
// 이름 보기 — 날짜 묶음(최근이 위) → 예배 줄 → 온 분 가나다. reg = 꾸준한 분 열쇠. → [{ d, svcs:[{ k, label, cnt, names:[{ n, reg }] }] }]
function bxDays(cols, reg) {
  const out = [];
  for (const c of cols || []) {
    let day = out[out.length - 1]; if (!day || day.d !== c.d) { day = { d: c.d, svcs: [] }; out.push(day); }
    day.svcs.push({ k: c.k, label: baLabel(c.k), cnt: c.cnt, names: c.names.slice().sort((a, b) => a.localeCompare(b, 'ko')).map(n => ({ n, reg: !!(reg && reg.has(attKey(n))) })) });
  }
  return out;
}
// 그 부산 일정 안 예배 — 금요(금1~3 주 · 그 금요일에 머물 때) · 주일 1부 · 2부 · LL(주일에 머물 때) · 더한 예배(특별) → [{ d, k, n }]
function baSvcs(book, v) {
  if (!v) return []; const sun = visitSun(v.date), ds = stayDates(v), out = [], f = addDays(sun, -2);
  if (busanFri(sun) && ds.includes(f)) out.push({ d: f, k: 'F', n: '금요' + (friName(sun) ? ' ' + friName(sun) : '') });
  if (ds.includes(sun)) out.push({ d: sun, k: '1', n: '주일 1부' }, { d: sun, k: '2', n: '주일 2부' }, { d: sun, k: 'L', n: '라이프라인' });
  (v.evs || []).forEach(e => { if (e && isYmd(e.d)) out.push(Object.assign({ d: e.d, k: 'X', n: e.n || '특별예배' }, /^\d\d:\d\d$/.test(e.t || '') ? { t: e.t } : {})); });   // t = 그 예배 시작(1204 ⑤ 알림 — 시각 글 'HH:MM' 만, '저녁' 같은 말은 짐작 ✗)
  return out.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : BA_SVC.findIndex(x => x.k === a.k) - BA_SVC.findIndex(x => x.k === b.k)));
}
// 적혔나 — 1 있음 · 0 없음 · -1 모름. 서버에서 읽은 날짜 창(st = { cov:[[from, to]], recs })이 먼저, 없으면 사본(금 · 1부 · 2부 · LL 만 — 사본 마지막 주까지)
function baHave(copy, st) {
  return (d, k) => {
    if (st && (st.cov || []).some(r => d >= r[0] && d <= r[1])) return (st.recs || []).some(r => r.d === d && r.k === k) ? 1 : 0;
    const b = BA_BIT[k]; if (!b || !copy || !isYmd(copy.wk0) || typeof copy.held !== 'string' || !isYmd(copy.last)) return -1;
    const s = visitSun(d); if (s > copy.last || s < copy.wk0) return -1;
    return parseInt(copy.held[Math.round((Date.parse(s) - Date.parse(copy.wk0)) / 6048e5)] || '0', 16) & b ? 1 : 0;
  };
}
// '출석 미입력' 줄 — 부산 일정 하나에 한 줄. 예배 날부터(D-Day) 적힐 때까지(D+n). 모르는 예배(-1)는 짐작하지 않는다
function baMissing(book, v, today, have) {
  const xs = baStarted(book, v, rpMs(addDays(today, 1), '00:00') - 1).filter(x => x.d >= addDays(today, -BA_BACK)); if (!xs.length || typeof have !== 'function') return null;
  const miss = baGap(xs, have); return miss.length ? { d: miss[0].d, k: miss[0].k, list: miss } : null;
}
/* ---- 출석부 입력 알림 (1204 ⑤, HB 12/8 — ROADMAP 1204 '⑤ 정한 것') — 앱 챙길 것(baMissing)과 서버 알림(rotapush.js rotaAttAlarm)이 같은 '안 적힘'(baStarted · baGap)을 쓴다.
   알림 때 = 그 부산 일정에서 **가장 늦게 시작한 예배의 시각표 하나만**(다음 예배가 시작하면 앞 예배의 남은 때는 버림) → 여러 예배가 비어도 한 때에 한 통, 글은 그때까지 시작한 예배 중 안 적힌 것 모두.
   ⛔ 알림 글에 성도 이름 · 출석 내용을 싣지 않는다(예배 이름 · 건수만). 특별예배는 시작 시각('HH:MM')이 적힌 것만 제 1 · 2차를 둔다(없으면 그 날이 끝난 뒤 알림에 함께). */
const BA_START = { F: '20:00', 1: '08:20', 2: '10:40', L: '18:00' };   // 부산 예배 시작(HB 12/8) — 특별예배는 부산 일정 예배 칸의 때
const BA_REM = { F: [90, 150], 1: [60, 90], 2: [60, 90], L: [90, 150], X: [90, 150] };   // 1차 · 2차 = 시작 + 분(HB 2-1 · 특별 = 금요 · 라이프라인과 같게 12/8)
const BA_AFTER = { F: [[1, '10:00'], [1, '14:00'], [1, '22:00']], 1: [], 2: [[0, '15:00'], [0, '17:00']],   // 예배 후(HB 2-2-1 ~ 2-2-4) — [그 예배 날부터 며칠 뒤, 시각]
  L: [[0, '23:05'], [1, '00:05'], [1, '10:00'], [1, '14:00'], [1, '17:00'], [2, '10:00']], X: [[1, '10:00'], [1, '14:00'], [1, '22:00']] };   // 1부 뒤는 2부 1 · 2차가 잇는다 · 라이프라인은 화 10시가 마지막
const BA_ALATE = 30 * 60e3;   // 서버 틱이 늦어도 30분 안이면 보낸다(그보다 늦은 때는 버림 — 다음 때가 잇는다)
const BA_TICK = 5;   // 서버는 5분마다만 묻는다(알림 때가 모두 5분 단위)
function baStartMs(x) { const t = x.k === 'X' ? x.t : BA_START[x.k]; return /^\d\d:\d\d$/.test(t || '') ? rpMs(x.d, t) : rpMs(addDays(x.d, 1), '00:00') - 60000; }   // 시각 모르는 특별예배 = 그 날 끝
function baStarted(book, v, until) { return baSvcs(book, v).filter(x => baStartMs(x) <= until); }
function baGap(xs, have) { return typeof have === 'function' ? (xs || []).filter(x => have(x.d, x.k) === 0) : []; }   // 안 적힘 = 0 만(모름 -1 은 짐작 ✗)
function baKindTxt(n) { return n === 1 ? '1차' : n === 2 ? '2차' : '예배 후'; }
// 그 부산 일정의 알림 때 → [{ at, id, d, k, n(1 | 2 | 'a1'…) }] 때 순. 담당(who)이 없으면 없음
function baSlots(book, v) {
  if (!v || v.del || !(v.who || []).length) return [];
  const xs = baSvcs(book, v).filter(x => x.k !== 'X' || x.t).map(x => Object.assign({ s: baStartMs(x) }, x)).sort((a, b) => a.s - b.s), out = [];
  xs.forEach((x, i) => {
    const end = i + 1 < xs.length ? xs[i + 1].s : Infinity, id = x.d + '|' + x.k + (x.k === 'X' ? x.t : '');
    const all = BA_REM[x.k].map((m, j) => ({ at: x.s + m * 60000, n: j + 1 })).concat(BA_AFTER[x.k].map((a, j) => ({ at: rpMs(addDays(x.d, a[0]), a[1]), n: 'a' + (j + 1) })));
    all.forEach(o => { if (o.at > x.s && o.at < end) out.push({ at: o.at, id: id + '|' + o.n, d: x.d, k: x.k, n: o.n }); });
  });
  return out.sort((a, b) => a.at - b.at);
}
// 지금 보낼 때 — 부산 일정마다 (now − BA_ALATE, now] 안의 가장 늦은 때 하나 → [{ v, slot }]
function baAlarm(book, now) {
  book = normBook(book); const out = [];
  for (const v of live(book.visits)) { const due = baSlots(book, v).filter(o => o.at <= now && o.at > now - BA_ALATE); if (due.length) out.push({ v, slot: due[due.length - 1] }); }
  return out;
}
// 다음 알림 때(지금 뒤 가장 이른 때) — 서버가 그때 깨어나게 책 문서 맨 위 attAt 에 둔다(없으면 null)
function baNextAlarm(book, now) {
  book = normBook(book); let best = null;
  for (const v of live(book.visits)) { if (v.date < addDays(rpYmd(now), -5)) continue; for (const o of baSlots(book, v)) if (o.at > now && (best === null || o.at < best)) { best = o.at; break; } }
  return best;
}
// 그 때 안 적힌 예배(그때까지 시작한 것 · 지난 BA_BACK 일) — have(d, k) 는 서버가 그 부산 일정 날짜 창을 읽은 것
function baAlarmMiss(book, v, at, have) { return baGap(baStarted(book, v, at).filter(x => x.d >= addDays(rpYmd(at), -BA_BACK)), have); }
function baWhenTxt(at, now) { const d = rpYmd(at), hm = new Date(at + 9 * 3600e3).toISOString().slice(11, 16); return (d === rpYmd(now) ? '오늘' : mdOf(d) + '(' + DOWS[dowOf(d)] + ')') + ' ' + (+hm.slice(0, 2)) + ':' + hm.slice(3); }
// 교역자께 가는 글 — 예배 이름 · 건수만. 누르면 가장 앞의 빈 예배로 출석 판
function baAlarmMsg(v, miss) {
  if (!miss || !miss.length) return null; const f = miss[0];
  return { title: '출석부 미작성 ' + miss.length + '건', body: miss.map(x => x.n).join(' · ') + ' 출석을 아직 적지 않았습니다.\n누르면 바로 적을 수 있습니다.',
    link: RP_APP + '?ba=' + f.d + '.' + f.k, tag: 'rota-att-' + v.date };
}
// HB 께 가는 글(2-3-1) — who = [{ name, ok }] (ok = 그분 기기에 보냄 · 아니면 알림을 안 켬). 누르면 그 부산 일정 현황판
function baHbMsg(v, who, m) {
  if (!m || !(who || []).length) return null;
  const ok = who.filter(w => w.ok).map(w => w.name + ' 교역자'), no = who.filter(w => !w.ok).map(w => w.name + ' 교역자'), q = "'" + m.title + ' — ' + m.body.split('\n')[0].replace(/ 출석을 아직 적지 않았습니다\.$/, '') + "'";
  return { title: ok.length ? ok.join(' · ') + '에게 알림을 보냈습니다' : no.join(' · ') + '는 알림을 켜지 않았습니다',
    body: (ok.length ? q : '보내지 못한 글: ' + q) + (ok.length && no.length ? '\n' + no.join(' · ') + '는 알림을 켜지 않아 보내지 못했습니다' : ''),
    link: RP_APP + '?atw=' + v.date, tag: 'rota-atw-' + v.date };
}
// 알림을 누르고 들어온 주소 — ?ba=날짜.예배(교역자 → 출석 판) · ?atw=부산 일정 날짜(HB → 현황판) · ?attv=1(HB → 3-3 출석 현황)
function baLinkRead(search) {
  const q = String(search || ''), a = /[?&]ba=(\d{4}-\d\d-\d\d)\.([F12LX])\b/.exec(q), w = /[?&]atw=(\d{4}-\d\d-\d\d)\b/.exec(q);
  return a && isYmd(a[1]) ? { ba: { d: a[1], k: a[2] } } : w && isYmd(w[1]) ? { atw: w[1] } : /[?&]attv=1\b/.test(q) ? { attv: true } : null;
}
function attFreq(n26) { if (!n26) return '26주 동안 없음'; const f = Math.round(ATT_C.view / n26); return f <= 1 ? '거의 매주' : f <= 2 ? '격주쯤' : f <= 5 ? '한 달에 한 번쯤' : Math.round(f / 4.3) + '달에 한 번쯤'; }
function attNames(list, n) { const a = (list || []).map(x => (typeof x === 'string' ? x : x.n)); n = n || 3; return a.slice(0, n).join(' · ') + (a.length > n ? ' 외 ' + (a.length - n) : ''); }

// 점 곁에 이름 놓기(1202-2) — 오른쪽 · 왼쪽 · 위 · 아래 · 대각선 순으로, 다른 이름 · 다른 점과 겹치지 않는 첫 자리. pts = [{ x, y, t }], box = 놓을 수 있는 칸
function attLabels(pts, box) {
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const dots = pts.map(p => ({ x: p.x - 6, y: p.y - 6, w: 12, h: 12 })), put = [];
  pts.forEach((p, i) => {
    const w = Math.max(14, Math.round([...String(p.t)].length * 11.5)), h = 12, r = 7;
    const C = [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]].map(([dx, dy]) => {
      const x = dx > 0 ? p.x + r + 2 : dx < 0 ? p.x - r - 2 - w : p.x - w / 2, y = dy < 0 ? p.y - r - h : dy > 0 ? p.y + r : p.y - h / 2;
      return { x, y, w, h, a: dx > 0 ? 'start' : dx < 0 ? 'end' : 'middle', tx: dx > 0 ? x : dx < 0 ? x + w : x + w / 2, ty: y + h - 2 };
    });
    const inX = c => c.x >= box.x0 && c.x + c.w <= box.x1, ok = c => inX(c) && c.y >= box.y0 && c.y + c.h <= box.y1 && !put.some(q => hit(c, q)) && !dots.some((d, j) => j !== i && hit(c, d));
    put.push(C.find(ok) || C.find(inX) || C[0]);
  });
  return put;
}
// 사본 → 화면이 쓸 묶음(0 전체 · 1 갑자기 · 2 새가족 · 3 오래 · 4 꾸준 + 띄엄띄엄). 계정에 두지 않고 그때그때 셈. cfg = 이 기기 기준(attCfg — 띄엄띄엄 횟수)
//   why = 안 오심 사유(1202-2 ④ — gs/attwhy, HB 만 · 없으면 예전 그대로) → 사유가 정해진 분은 '오래' · '1년 가까이' 에서 빼고 whyL(사유별 명단)에
//   show = '3 오래' 알약 줄에서 켠 묶음(④-b — whyShow · 이 기기). whyTabs = [미정 n] + 사람이 있는 사유 차례대로 · longShow = 켠 묶음의 분(카드 · 점 그림) — 셈(챙길 분 · long 수)과는 상관없음
// 최근 12주 출석 많은 순(1202-2 ⑤, HB 12/2 E안) — 구간 경계는 '기록 있는 주 11' 기준 시안 값(11 · 9~10 · 6~8 · 3~5 · 1~2 · 0)을 기록 있는 주 수 h 에 같은 비율로(need 와 같은 올림).
//   막대(온 주 수)와 격자(주일 횟수 · 저녁 2번+)가 같은 사람 몫이라 모든 횟수는 구간 하나 · 칸 하나에만 든다(시험이 지킴). h = 0 이면 구간 없음
const ATT_RK = { base: 11, hi: 9, mid: 6, low: 3, sun: [9, 6] };
function attRankBands(h) {
  if (!(h >= 1)) return [];
  const B = ATT_RK, cut = c => Math.ceil(h * c / B.base), lows = [h, cut(B.hi), cut(B.mid), cut(B.low), 1, 0];
  for (let i = 1; i < 5; i++) lows[i] = Math.max(1, Math.min(lows[i], lows[i - 1] - 1));   // 줄어든 h 에서 구간이 겹치지 않게(비면 hi < lo)
  const L = ['매주', '거의 매주', '자주', '가끔', '드물게', '0번'];
  return lows.map((lo, i) => ({ k: 'b' + i, l: L[i], lo, hi: i === 0 ? h : i === 5 ? 0 : lows[i - 1] - 1 })).filter(b => b.lo <= b.hi);
}
function attRankRows(hS) {
  const B = ATT_RK, kk = Math.max(1, Math.ceil(hS * B.sun[0] / B.base)), jj = Math.min(kk, Math.max(1, Math.ceil(hS * B.sun[1] / B.base)));
  return [{ k: 'r0', l: '꾸준', lo: kk, hi: Math.max(kk, hS) }, { k: 'r1', l: '자주', lo: jj, hi: kk - 1 }, { k: 'r2', l: '가끔', lo: 1, hi: jj - 1 }, { k: 'r3', l: '안 오심', lo: 0, hi: 0 }].filter(b => b.lo <= b.hi);
}
function attView(m, cfg, why, show) {
  if (!m || !Array.isArray(m.ppl) || typeof m.held !== 'string' || !m.held.length) return null;
  const WY = why ? whyNorm(why) : null;
  const C = Object.assign({}, ATT_C, attCfg(cfg)), W = m.held.length, E = W - 1, H = [...m.held].map(c => parseInt(c, 16) || 0), wk = i => addDays(m.wk0, 7 * i);
  const need = (n, of, all) => Math.ceil(n * of / all), sum = a => a.reduce((x, y) => x + y, 0);
  const rkA = Math.max(0, E - C.rank + 1), hAll = H.slice(rkA).filter(b => b).length, hSun = H.slice(rkA).filter(b => b & ATT_SUN).length;   // 12주 창 안 기록 있는 주(⑤)
  // 특별예배(1225-D ①) — 날짜마다 어느 주인지. XW[i] = 그 주 특별예배 날짜 차례들
  const XD = (Array.isArray(m.x) ? m.x : []).filter(isYmd), xi = XD.map(d => Math.round((Date.parse(visitSun(d)) - Date.parse(m.wk0)) / 6048e5)), XW = H.map(() => []); xi.forEach((i, j) => { if (XW[i]) XW[i].push(j); });
  const xR = xi.some(i => i >= rkA && i <= E);
  const fams = (m.fam || []).map(f => (f && Array.isArray(f.m) ? f.m : [])), famIx = new Map(); fams.forEach((f, i) => f.forEach(n => famIx.set(n, i)));
  const P = m.ppl.map(p => {
    const A = [...String(p.a || '').padEnd(W, '0').slice(0, W)].map((c, i) => (parseInt(c, 16) || 0) & H[i]);
    const rng = (a, b, f) => { let n = 0; for (let i = Math.max(0, a); i <= Math.min(E, b); i++) if (f(i)) n++; return n; };
    const X = XD.map((d, j) => String(p.x || '')[j] === '1'), S = XW.map(js => js.some(j => X[j])), B = A.map((a, i) => a || (S[i] ? 16 : 0));   // B = 그 주에 어떤 예배든(특별 포함) 오셨나
    let last = -1; for (let i = E; i >= 0; i--) if (B[i]) { last = i; break; }
    const gap = last >= 0 ? rng(last + 1, E, i => H[i]) : null;   // 그 뒤 기록 있는 주 수(기록 없는 주는 안 셈)
    const s8 = rng(E - 7, E, i => A[i] & ATT_SUN), h8 = rng(E - 7, E, i => H[i] & ATT_SUN);
    const e8 = rng(E - 7, E, i => A[i] & ATT_EVE), he8 = rng(E - 7, E, i => H[i] & ATT_EVE);
    const ep = rng(E - 15, E - 8, i => A[i] & ATT_EVE), hep = rng(E - 15, E - 8, i => H[i] & ATT_EVE);
    const rk12 = Math.min(hAll, rng(rkA, E, i => B[i])), rs12 = Math.min(hSun, rng(rkA, E, i => (A[i] & ATT_SUN) || S[i])), re12 = rng(rkA, E, i => A[i] & ATT_EVE);   // 12주 중 온 주 · 주일(이나 특별) 온 주 · 저녁 온 주(⑤) — 특별만 있던 주는 '기록 있는 주' 가 아니라서 많아야 기록 있는 주 수
    const n26 = rng(E - C.view + 1, E, i => B[i]), cnt = rng(0, E, i => B[i]), xn = X.filter((on, j) => on && xi[j] > E - C.view).length;
    const steady = h8 >= 4 && s8 >= need(h8, C.sNeed, C.s8), eve = he8 >= 2 && e8 >= need(he8, C.eNeed, C.s8);
    const sp = last >= 0 ? rng(last - C.pre + 1, last, i => A[i] & ATT_SUN) : 0, hsp = last >= 0 ? rng(last - C.pre + 1, last, i => H[i] & ATT_SUN) : 0;
    let used = 0, missed = 0, next = '';
    if (last >= 0) { for (let i = Math.max(0, last - C.pre + 1); i <= last; i++) used |= A[i]; for (let i = last + 1; i <= E; i++) { missed += attBits(H[i] & used); if (!next && H[i]) next = wk(i); } }
    const isNew = !!p.f && p.f > addDays(m.last, -7 * C.newW);
    // 띄엄띄엄(1202-2 ③) — 52주 창 안 온 주끼리 간격 = 그 사이 기록 있는 주 수(매주 = 1, 기록 없는 주는 안 셈 — gap 과 같은 셈)
    const its = [], ix = []; let pv = -1, n52 = 0;
    for (let i = 0; i <= E; i++) if (B[i]) { n52++; ix.push(i); if (pv >= 0) its.push(Math.max(1, rng(pv + 1, i, j => H[j]))); pv = i; }
    // 오랜만에 오신 때(1204 ③) — 가장 최근의 '그 전 awLo 주 이상 빠졌다가 오신 주'. 빠진 주 = 그 사이 기록 있는 주(gap 과 같은 셈) · 창 앞에 오신 적이 있으면(p.f) far — 창 안 만큼만 앎
    let bk = null;
    for (let k = ix.length - 1; k >= 0; k--) { const i = ix[k], far = k === 0, away = far ? (p.f && p.f < m.wk0 ? rng(0, i - 1, j => H[j]) : -1) : rng(ix[k - 1] + 1, i - 1, j => H[j]);
      if (away >= C.awLo) { bk = { i, away, far, ago: rng(i + 1, E, j => H[j]), after: ix.length - 1 - k }; break; } }
    const srt = [...its].sort((a, b) => a - b), k2 = srt.length >> 1, med = srt.length ? (srt.length % 2 ? srt[k2] : (srt[k2 - 1] + srt[k2]) / 2) : 0;
    const rt = its.filter(d => d - 1 >= C.rtMiss), ratio = rt.length >= 2 ? Math.round(10 * Math.max(...rt) / Math.min(...rt)) / 10 : null;   // 간격 차이(③-c) — 2주 이상 빠진 간격만
    const spOk = !isNew && !steady && last >= 0 && n52 >= C.sparse && n52 <= C.sparseHi && ratio != null && ratio >= C.rlo && ratio <= C.rhi && med >= C.spMed && gap + 1 <= Math.ceil(med * C.spWait);
    const tags = [];
    if (last >= 0) {
      let eL = -1; for (let i = last; i >= 0; i--) if (A[i] & ATT_EVE) { eL = i; break; }
      if (eL >= 0 && rng(eL + 1, last, i => H[i] & ATT_EVE) >= 2 && rng(0, eL, i => A[i] & ATT_EVE) >= 4) tags.push('저녁 먼저 끊김');
      const b8 = []; for (let i = last - 7; i <= last; i++) b8.push(i >= 0 ? attBits(A[i]) + (S[i] ? 1 : 0) : 0);
      const alt = []; for (let i = last - 5; i <= last; i++) alt.push(i >= 0 && H[i] & ATT_SUN ? (A[i] & ATT_SUN ? 1 : 0) : -1);
      tags.push(alt.every((v, j) => v === j % 2) ? '격주로 오다 끊김' : sum(b8.slice(4)) < sum(b8.slice(0, 4)) * 0.65 ? '서서히 줄다 끊김' : '갑자기 끊김');
    }
    const fi = famIx.has(p.n) ? famIx.get(p.n) : -1;
    // 마지막으로 오신 날 — 여느 주는 그 주일 그대로. 마지막 주에 오신 것이 특별예배뿐(또는 금요 + 특별)이면 그 가운데 늦은 날
    const lx = last >= 0 && S[last] && !(A[last] & 14) ? XW[last].filter(j => X[j]).map(j => XD[j]).concat(A[last] & 1 ? [addDays(wk(last), -2)] : []).sort().pop() : '';
    return { n: p.n, c: p.c || '', g: !!p.g, why: WY ? whyOf(WY, p.n) : null, A, X, B, xn, used, last, sp: spOk, bk, spEvery: Math.round(med), spRatio: ratio, n52, lastW: lx || (last >= 0 ? wk(last) : (p.l || '')), gap, missed, next, s8, h8, e8, he8, ep, hep, n26, rk12, rs12, re12, cnt, steady, eve, isNew, f: p.f || '', l: p.l || '',
      preOk: hsp >= 4 && sp >= need(hsp, C.preNeed, C.pre), tags, fam: fi >= 0 ? fams[fi][0] + ' 가정' : '', fi,
      away: last < 0 && p.l ? Math.round((Date.parse(m.last) - Date.parse(p.l)) / 6048e5) : null };
  });
  const drop = P.filter(x => !x.isNew && !x.sp && x.last >= 0 && x.gap >= C.dMin && x.gap <= C.dMax && x.preOk);   // 띄엄띄엄인 분은 평소 간격 안이라 '갑자기' 아님
  for (const x of drop) if (x.fi >= 0 && P.some(y => y !== x && y.fi === x.fi && y.last === x.last && y.gap >= C.dMin)) x.tags.push('가족 함께');
  drop.sort((a, b) => b.gap - a.gap || b.missed - a.missed || a.n.localeCompare(b.n, 'ko'));
  const newf = P.filter(x => x.isNew).map(x => { x.stage = x.gap >= 2 && x.cnt <= 2 ? -1 : x.e8 >= 2 && x.cnt >= 4 ? 4 : x.cnt >= 4 ? 3 : x.cnt >= 3 ? 2 : x.cnt >= 2 ? 1 : 0; return x; })
    .sort((a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : a.n.localeCompare(b.n, 'ko')));
  const long = P.filter(x => !x.isNew && !x.sp && !x.why && !drop.includes(x) && x.last >= 0 && (x.gap > C.dMax || (x.n26 >= 1 && x.n26 <= C.rare && x.gap > 3))).sort((a, b) => b.gap - a.gap || a.n.localeCompare(b.n, 'ko'));
  const old = P.filter(x => !x.isNew && !x.why && x.last < 0).sort((a, b) => (a.l < b.l ? 1 : a.l > b.l ? -1 : a.n.localeCompare(b.n, 'ko')));
  const sparse = P.filter(x => x.sp).sort((a, b) => a.spEvery - b.spEvery || a.n.localeCompare(b.n, 'ko'));
  // 3 오랜만에 오신 분(1204 ③) — 오신 때 bkLo ~ bkHi 주 전 · 그 전 빠진 주 awLo ~ awHi. 새가족(2 번 몫) · 띄엄띄엄(평소 간격)은 뺌 · 최근에 오신 차례 → 오래 빠진 분 먼저
  const ret = P.filter(x => !x.isNew && !x.sp && x.bk && x.bk.away <= C.awHi && x.bk.ago >= C.bkLo && x.bk.ago <= C.bkHi)
    .sort((a, b) => a.bk.ago - b.bk.ago || b.bk.away - a.bk.away || a.n.localeCompare(b.n, 'ko'));
  const steady = P.filter(x => !x.isNew && x.steady), eveC = steady.filter(x => x.eve), sunC = steady.filter(x => !x.eve);
  const up = steady.filter(x => x.eve && x.hep >= 4 && x.ep < 3), down = steady.filter(x => !x.eve && x.e8 < 2 && x.hep >= 4 && x.ep >= 5);
  const care = drop.concat(newf.filter(x => x.stage === -1));
  // ⑤ 맨 앞 카드 — 새가족(2 번 몫) · 1년 넘게 기록 없는 분(접는 줄 몫)은 뺀다. 사유가 있는 분은 그대로(셈은 사유와 무관)
  const rkL = P.filter(x => !x.isNew && x.last >= 0), rkSort = (a, b) => b.rk12 - a.rk12 || a.n.localeCompare(b.n, 'ko');
  const rank = hAll ? { N: rkL.length, h: hAll, hS: hSun, eve: C.rankEve, x: xR,
    bands: attRankBands(hAll).map(b => Object.assign({}, b, { list: rkL.filter(x => x.rk12 >= b.lo && x.rk12 <= b.hi).sort(rkSort) })),
    rows: attRankRows(hSun).map(r => { const l = rkL.filter(x => x.rs12 >= r.lo && x.rs12 <= r.hi).sort((a, b) => b.rs12 - a.rs12 || rkSort(a, b)); return Object.assign({}, r, { c: [l.filter(x => x.re12 < C.rankEve), l.filter(x => x.re12 >= C.rankEve)] }); }) } : null;
  // 0 전체 — 이번 주(마지막 기록 주) 한 번이라도 오신 분 · 앞 11주 평균(기록 없는 주 빼고) · 예배마다
  const face = i => (H[i] || XW[i].length ? P.filter(x => x.B[i]).length : null), avgOf = a => { const v = a.filter(x => x != null); return v.length ? Math.round(sum(v) / v.length) : null; };
  const last12 = []; for (let i = E - 11; i <= E; i++) last12.push(i >= 0 ? face(i) : null);
  const lanes = ATT_SVC.map(s => { const v = []; for (let i = E - 11; i <= E; i++) v.push(i >= 0 && H[i] & s.b ? P.filter(x => x.A[i] & s.b).length : null); return { k: s.k, l: s.l, v, now: v[11], avg: avgOf(v.slice(0, 11)) }; });
  const spec = XD.map((d, j) => ({ d, i: xi[j], n: P.filter(x => x.X[j]).length }));   // 특별예배 — 날짜 · 어느 주 · 몇 분
  const cl = {}; for (const x of drop) if (x.next) cl[x.next] = (cl[x.next] || 0) + 1;
  const big = Object.entries(cl).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1))[0];
  // 사유별 명단(④) — 사유 차례대로 · 안에서는 오래 안 오신 차례(1년 넘게 기록 없는 분은 맨 뒤). 다시 오신 분(back = 최근 2주 안)은 HB 가 되돌리게 표시만 — 저절로 풀지 않는다
  const whyL = WY ? WY.kinds.map(k => ({ id: k.id, n: k.n, list: P.filter(x => x.why && x.why.id === k.id).sort((a, b) => (a.last < 0) - (b.last < 0) || (b.gap || 0) - (a.gap || 0) || a.n.localeCompare(b.n, 'ko')) })).filter(g => g.list.length) : [];
  for (const g of whyL) for (const x of g.list) x.back = x.last >= 0 && x.gap <= 1;
  // 알약 줄(④-b) — 미정(= 지금 '오래') 맨 앞 · 사람이 있는 사유만(0명은 숨김 — 폰에서 줄이 넘치지 않게, 차례 확인은 항목 관리 판). 켠 묶음의 분을 오래된 차례로 섞음(다시 오신 분 · 1년 넘게 기록 없는 분은 뒤)
  const SH = whyShow(show, WY && WY.kinds), whyTabs = WY ? [{ id: '', n: '미정', c: long.length, on: SH.includes('') }].concat(whyL.map(g => ({ id: g.id, n: g.n, c: g.list.length, on: SH.includes(g.id) }))) : null;
  const longShow = !whyTabs ? long : (whyTabs[0].on ? long : []).concat(...whyL.filter(g => SH.includes(g.id)).map(g => g.list))
    .sort((a, b) => (a.last < 0) - (b.last < 0) || !!a.back - !!b.back || (b.gap || 0) - (a.gap || 0) || a.n.localeCompare(b.n, 'ko'));
  return { W, E, H, wk, last: m.last, lastD: m.lastD, lastSvc: m.lastSvc, C, P, drop, newf, ret, long, old, steady, sparse, eveC, sunC, up, down, care, rank, whyL, whyN: whyL.reduce((a, g) => a + g.list.length, 0), whyK: WY ? WY.kinds : null,
    whyTabs, longShow, whyOn: !whyTabs || whyTabs[0].on,
    now: last12[11], avg: avgOf(last12.slice(0, 11)), last12, lanes, spec, cluster: big && big[1] > 1 ? { w: big[0], n: big[1] } : null };
}
// 예배 하나 자세히(1225-D ③, HB '누르면 각각의 데이터가 제대로 알아볼 수 있게') — k = F · 1 · 2 · L · X(특별).
//   cols = 주마다 한 칸(옛날 → 최근 · 26주 · 처음 기록 앞은 버림) { i, d(그 예배 날짜 — 금요는 금요일), n(null = 기록 없음 — 0명과 다름), names(가나다) } · 특별은 날짜마다 한 칸(1년).
//   avg = 전체 한눈에 칸의 평균과 같은 값(앞 11주) · top = 가장 많은 날 · at = 처음 고를 칸(마지막 기록) · 기록이 하나도 없으면 null
function attLane(v, k) {
  if (!v) return null; const X = k === 'X', s = X ? ATT_X : ATT_SVC.find(x => x.k === k); if (!s) return null;
  const nm = f => v.P.filter(f).map(x => x.n).sort((a, b) => a.localeCompare(b, 'ko')), cols = [];
  if (X) v.spec.forEach((q, j) => { const names = nm(x => x.X[j]); cols.push({ i: q.i, d: q.d, n: names.length, names }); });
  else for (let i = Math.max(0, v.E - v.C.view + 1); i <= v.E; i++) { const on = v.H[i] & s.b, names = on ? nm(x => x.A[i] & s.b) : [];
    if (on || cols.length) cols.push({ i, d: k === 'F' ? addDays(v.wk(i), -2) : v.wk(i), n: on ? names.length : null, names }); }
  const held = cols.filter(c => c.n != null); if (!held.length) return null;
  const L = X ? null : v.lanes.find(x => x.k === k), last = held[held.length - 1], top = held.reduce((a, c) => (c.n >= a.n ? c : a), held[0]);
  return { k, l: s.l, name: { F: '금요예배', 1: '주일 1부', 2: '주일 2부', L: '라이프라인', X: '특별예배' }[k], cols, held: held.length, last, top, avg: L ? L.avg : null, max: top.n, at: cols.lastIndexOf(last) };
}
// 3-3 타일 얼굴(A2) — 챙길 분 수(경고 알약) · 새가족 이름(HB ③ — 숫자만 ✗)
function attFace(v) {
  if (!v) return { state: 'ok', chip: '', head: '', title: '읽은 기록이 없습니다', sub: '', foot: '', pill: '' };
  const n = v.care.length, d = v.now != null && v.avg != null ? v.now - v.avg : null;
  return { state: 'ok', chip: n ? '챙길 분 ' + n : '', warn: !!n,
    head: v.now != null ? '이번 주 ' + v.now + '명' + (d == null ? '' : Math.abs(d) <= 2 ? ' · 평소와 비슷' : ' · 평소보다 ' + Math.abs(d) + '명 ' + (d > 0 ? '많음' : '적음')) : '',
    title: n ? attNames(v.care, 3) : '챙길 분 없음', sub: v.newf.length ? '새가족 ' + attNames(v.newf, 3) : '',
    foot: mdOf(v.lastD || v.last) + ' 기록까지', pill: n ? '챙길 분 ' + n : v.newf.length ? '새가족 ' + attNames(v.newf, 1) : '' };
}
// '이어받을 내용' 의 자동 한 줄(A3, HB 제안 8번만) — 이번 주 챙길 분(갑자기 빠진 분 · 처음 오신 뒤 안 보이는 새가족). 없으면 null
function attHand(v) {
  if (!v || !v.care.length) return null;
  const nd = v.drop.length, ns = v.care.length - nd;
  return { n: v.care.length, line: '이번 주 챙길 분 ' + v.care.length + ' · ' + attNames(v.care, 3), names: attNames(v.care, 3),
    sub: [nd ? '갑자기 빠진 분 ' + nd : '', ns ? '새가족 ' + ns : ''].filter(Boolean).join(' · ') + ' — 출석 현황에서 저절로' };
}
// 안 오심 사유(1202-2 ④, HB 12/2) — HB 만 읽고 쓰는 계정 칸 rota/{HB}/gs/attwhy 한 장(보안 규칙 gs 에서 attwhy 는 HB 만):
//   { v, kinds: [{ id, n }], who: { 이름 열쇠(attKey): { k: 사유 id, at } }, at }. kinds 가 없으면 처음 여섯(ATT_WHY0) · 사유 id 는 고정(이름을 고쳐도 정해 둔 분은 그대로).
//   사유가 정해진 분은 '오래 안 오시는 분' · '1년 가까이 기록 없는 분' 에서 접고 사유별 명단(whyL)에 — 되돌리면(사유 없음) 예전 자리로. 사유를 지우면 그 사유의 분도 되돌림.
//   ⛔ 책(b18) · 사본 gs/att · 시트 · 폼에 두지 말 것 · 사유 글을 시트(특이 사항 칸)에서 읽어 오지 말 것. 교역자 앱은 이 칸을 못 읽어 예전 그대로 본다
const ATT_WHY0 = [{ id: 'bd', n: '분당' }, { id: 'mv', n: '이사' }, { id: 'out', n: '나감' }, { id: 'mil', n: '군대' }, { id: 'abr', n: '유학' }, { id: 'etc', n: '기타' }];
const ATT_WHY_MAX = { kinds: 20, name: 12, who: 400 };
const whyName = n => String(n == null ? '' : n).replace(/\s+/g, ' ').trim().slice(0, ATT_WHY_MAX.name);
function whyNorm(d) {
  d = d && typeof d === 'object' ? d : {};
  const kinds = [], ids = new Set(), names = new Set(), who = {};
  for (const k of (Array.isArray(d.kinds) ? d.kinds : ATT_WHY0)) {
    const id = String((k && k.id) || '').replace(/[^\w-]/g, '').slice(0, 16), n = whyName(k && k.n);
    if (!id || !n || ids.has(id) || names.has(n) || kinds.length >= ATT_WHY_MAX.kinds) continue;
    ids.add(id); names.add(n); kinds.push({ id, n });
  }
  let c = 0;
  if (d.who && typeof d.who === 'object') for (const key of Object.keys(d.who).sort()) {
    const x = d.who[key], k2 = attKey(key).slice(0, ATT_MAX.name);
    if (!k2 || !x || !ids.has(x.k) || who[k2] || c >= ATT_WHY_MAX.who) continue;   // 지운 사유를 가리키는 줄은 버림(= 되돌림)
    who[k2] = { k: x.k, at: +x.at || 0 }; c++;
  }
  return { v: 1, kinds, who, at: +d.at || 0 };
}
function whyOf(w, name) { const x = w && w.who && w.who[attKey(name)]; return x ? (w.kinds.find(k => k.id === x.k) || null) : null; }
// 한 분의 사유 정하기 · 바꾸기 · 되돌리기(id = '' · null) → { ok, doc, why }
function whySet(w, name, id, now) {
  w = whyNorm(w); const key = attKey(name).slice(0, ATT_MAX.name); if (!key) return { ok: false, why: '이름이 없습니다' };
  if (id && !w.kinds.some(k => k.id === id)) return { ok: false, why: '없는 사유입니다' };
  const who = Object.assign({}, w.who); if (id) who[key] = { k: id, at: now }; else delete who[key];
  if (id && !w.who[key] && Object.keys(who).length > ATT_WHY_MAX.who) return { ok: false, why: '더 넣을 수 없습니다(' + ATT_WHY_MAX.who + '명까지)' };
  return { ok: true, doc: whyNorm({ kinds: w.kinds, who, at: now }) };
}
// 항목 관리 — 사유 이름 더하기 · 고치기 · 지우기 → { ok, doc, why, n(지울 때 되돌린 분 수) }
function whyKindAdd(w, name, now) {
  w = whyNorm(w); const n = whyName(name);
  if (!n) return { ok: false, why: '사유 이름을 적어 주세요' };
  if (w.kinds.some(k => k.n === n)) return { ok: false, why: "'" + n + "' 사유가 이미 있습니다" };
  if (w.kinds.length >= ATT_WHY_MAX.kinds) return { ok: false, why: '사유는 ' + ATT_WHY_MAX.kinds + '개까지입니다' };
  let id = 'k' + Math.max(0, Math.floor(+now || 0)).toString(36), i = 1; while (w.kinds.some(k => k.id === id)) id = 'k' + Math.floor(+now || 0).toString(36) + (i++);
  return { ok: true, id, doc: whyNorm({ kinds: w.kinds.concat([{ id, n }]), who: w.who, at: now }) };
}
function whyKindRen(w, id, name, now) {
  w = whyNorm(w); const n = whyName(name), k = w.kinds.find(x => x.id === id);
  if (!k) return { ok: false, why: '없는 사유입니다' };
  if (!n) return { ok: false, why: '사유 이름을 적어 주세요' };
  if (k.n === n) return { ok: true, same: true, doc: w };
  if (w.kinds.some(x => x.id !== id && x.n === n)) return { ok: false, why: "'" + n + "' 사유가 이미 있습니다" };
  return { ok: true, doc: whyNorm({ kinds: w.kinds.map(x => (x.id === id ? { id, n } : x)), who: w.who, at: now }) };
}
function whyKindDel(w, id, now) {
  w = whyNorm(w); if (!w.kinds.some(k => k.id === id)) return { ok: false, why: '없는 사유입니다' };
  const n = Object.values(w.who).filter(x => x.k === id).length;
  return { ok: true, n, doc: whyNorm({ kinds: w.kinds.filter(k => k.id !== id), who: w.who, at: now }) };
}
// 사유 차례 바꾸기(④-b, HB 12/3 — 항목 관리 판 손잡이) — id 를 to 자리(0 부터)로. 넘치면 끝 · 모자라면 처음 · 같은 자리면 same. 차례 = kinds 배열 차례(문서 모양 그대로)
function whyKindMove(w, id, to, now) {
  w = whyNorm(w); const i = w.kinds.findIndex(k => k.id === id); if (i < 0) return { ok: false, why: '없는 사유입니다' };
  const j = Math.max(0, Math.min(w.kinds.length - 1, Math.round(+to) || 0));
  if (i === j) return { ok: true, same: true, doc: w };
  const ks = w.kinds.slice(), [k] = ks.splice(i, 1); ks.splice(j, 0, k);
  return { ok: true, doc: whyNorm({ kinds: ks, who: w.who, at: now }) };
}
// '3 오래' 알약 줄에서 켠 묶음(④-b) — '' = 미정 · 나머지 = 사유 id. 이 기기 PREF.attws(계정 ✗).
//   값이 없으면(처음 사용자 — 1207-R R3, HB 12/7) 미정 + 이름이 '군대' · '장거리' 인 사유(HB 가 만든 이름과 꼭 같을 때만 — 없으면 미정만). kinds = 사유 항목(whyNorm 의 kinds)
const ATT_WHY_FIRST = ['군대', '장거리'];
function whyShow(s, kinds) { return Array.isArray(s) ? [...new Set(s.filter(x => typeof x === 'string' && x.length <= 16))]
  : [''].concat((Array.isArray(kinds) ? kinds : []).filter(k => k && ATT_WHY_FIRST.includes(k.n)).map(k => k.id)); }
// 미리보기(?demo=1) · 시험용 출석부 — 실제 시트와 같은 꼴(첫 탭 · '명단' · '가정'). 이름은 모두 지어낸 것. end = 마지막 주일
function attDemo(end) {
  const W = 26, wkS = i => addDays(end, -7 * (W - 1 - i)), held = (w, s) => (s === 1 ? w >= 19 : !(s === 0 && (w === 9 || w === 17)));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, p = x => rnd() < x;
  const P = [], add = (n, fn) => { const a = []; for (let w = 0; w < W; w++) a.push([0, 1, 2, 3].map(s => (held(w, s) && fn(w, s) ? 1 : 0))); P.push({ n, a }); };
  const sunOnly = (r, s1) => (w, s) => (s === (s1 && w >= 19 ? 1 : 2) ? p(r) : false), allIn = (r, e) => (w, s) => (s === 2 ? p(r) : s === 1 ? false : p(e));
  ['고은솔', '나태린', '민서준', '방하진', '성유나', '안도겸', '여채원', '위준서', '장하린', '전시우', '조은재', '천가온'].forEach(n => add(n, sunOnly(0.9)));
  ['홍예담', '구민호'].forEach(n => add(n, sunOnly(0.88, true)));
  ['권다솜', '길도하', '노유찬', '맹서아', '변지율', '설하은', '양시현', '엄태윤', '용다인', '추은호', '하지안'].forEach(n => add(n, allIn(0.93, 0.86)));
  add('표다온', (w, s) => w <= 21 && (s === 2 ? p(0.95) : s !== 1 && p(0.9)));
  add('남궁민', (w, s) => { if (w >= 22) return false; if (s === 2) return w < 19 ? p(0.95) : p(0.7); if (s === 1) return false; return w < 15 ? p(0.85) : w < 18 ? p(0.35) : false; });
  add('한예준', (w, s) => w <= 22 && (s === 2 ? p(0.95) : s === 3 && p(0.7)));
  add('한소율', (w, s) => w <= 22 && (s === 2 ? p(0.95) : s === 3 && p(0.7)));
  add('오지후', (w, s) => s === 2 && (w < 18 ? p(0.92) : w % 2 === 0 && w <= 22));
  add('강예솔', (w, s) => w <= 22 && (s === 2 ? p(0.95) : s === 0 && p(0.8)));
  add('차은결', (w, s) => s === 2 && [1, 4, 8].includes(w));
  add('류하람', (w, s) => s === 2 && [2, 6, 10, 14].includes(w));
  add('도윤슬', (w, s) => s === 2 && w <= 3 && w % 2 === 1);
  add('모해든', (w, s) => s === 2 && [0, 5, 11, 17].includes(w));
  add('진서우', (w, s) => (s === 2 ? p(0.95) : s === 1 ? false : w >= 18 ? p(0.9) : p(0.06)));
  add('연하율', (w, s) => (s === 2 ? p(0.95) : s === 3 ? (w >= 19 ? p(0.95) : false) : false));
  add('백서진', (w, s) => (s === 2 ? p(0.95) : s === 1 ? false : w < 18 ? p(0.9) : false));
  add('문채온', (w, s) => (s === 2 ? p(0.93) : s === 1 ? false : w < 19 ? p(0.85) : p(0.1)));
  add('편소이', (w, s) => (w < 18 ? s === 2 && p(0.9) : s === 1 && p(0.95)));
  add('소다윤', (w, s) => s === 2 && (w <= 8 || w === 25));            // 오랜만에 오신 분(1204 ③) — 무작위 없이(뒤 사람들의 무작위 값이 그대로 남게)
  add('채이든', (w, s) => s === 2 && ((w >= 3 && w <= 12) || w === 23 || w === 25));
  const cut = P.length;   // 여기서부터 '특이 사항' 뒤에 나중에 더한 칸(새가족)
  add('윤가람', (w, s) => w >= 18 && (s === 2 ? p(0.95) : s === 3 ? w >= 22 && p(0.95) : false));
  add('탁이안', (w, s) => s === 2 && [21, 22, 24, 25].includes(w));
  add('예린솔', (w, s) => s === 2 && w === 23);
  add('범지호', (w, s) => (s === 2 || s === 3) && w >= 24);
  const SV = ['금요 예배', '주일 1부 대예배', '주일 2부 대예배', '라이프라인 예배'], AU = ['가온 목사', '나래 전도사', '다온 목사'];
  const md2 = d => +d.slice(5, 7) + '. ' + +d.slice(8, 10), stamp = (d, h, mi) => d.slice(0, 4) + '. ' + +d.slice(5, 7) + '. ' + +d.slice(8, 10) + ' ' + (h < 12 ? '오전 ' : '오후 ') + ((h % 12) || 12) + ':' + String(mi).padStart(2, '0') + ':00';
  const head = ['타임스탬프', '예배 날짜', '작성자', '예배 이름', '출석\n인원'].concat(P.slice(0, cut).map(x => x.n), ['특이 사항 (결석, 온라인 참석 등)'], P.slice(cut).map(x => x.n)), rows = [head];
  const row = (w, s, ts, drop) => { const d = s === 0 ? addDays(wkS(w), -2) : wkS(w), on = P.map(x => (x.a[w][s] && !(drop && drop.includes(x.n)) ? 'O' : ''));
    return [ts, md2(d), AU[w % 3], SV[s], String(on.filter(Boolean).length)].concat(on.slice(0, cut), [w === 24 && s === 2 ? '한 분 온라인 참석' : ''], on.slice(cut)); };
  for (let w = W - 1; w >= 0; w--) for (let s = 3; s >= 0; s--) {
    if (!held(w, s)) continue; const d = s === 0 ? addDays(wkS(w), -2) : wkS(w);
    rows.push(row(w, s, stamp(s === 3 ? addDays(d, 1) : d, s === 0 ? 21 : s === 1 ? 9 : s === 2 ? 12 : 10, 5)));
    if (w === 23 && s === 2) rows.push(row(w, s, stamp(d, 10, 50), ['고은솔', '나태린']));   // 같은 예배를 먼저 덜 적은 줄 — 늦은 줄이 이김
  }
  [[W - 1, -3, 2], [W - 1, -2, 3]].forEach(([w, o, k]) => { const d = addDays(wkS(w), o), on = P.map((x, i) => (x.a[w][2] && i % k !== 1 ? 'O' : ''));   // 한 주에 특별예배 둘(1225-D ①) — 그 주 2부에도 오신 분만(다른 묶음의 사람이 바뀌지 않게)
    rows.push([stamp(d, 21, 30), md2(d), AU[1], k === 2 ? '크리스마스 이브 특별예배' : '특별예배', String(on.filter(Boolean).length)].concat(on.slice(0, cut), [''], on.slice(cut))); });
  rows.push([stamp(addDays(end, -4), 21, 0), md2(addDays(end, -4)), AU[0], '수요 예배', '15']);   // 모르는 예배 — 셈에서 뺌
  const roster = [['', '이름', '가정 구분', '통화 필요\n성도', '아이 엄마\n성도', '아이 아빠\n성도', '안오는\n성도', '특이\n사항', ''],
    ['', '표다온', '1', 'A', '', '', '', '', '주일 11시'], ['', '류하람', '1', 'B', '', '', '', '', ''], ['', '한예준', '2', '', '', 'O', '', '', ''], ['', '한소율', '2', '', 'O', '', '', '', ''],
    ['', '서다빈', '1', '', '', '', 'O', '', ''], ['', '마은호', '1', 'B', '', '', '', '', ''], ['', '육하늘', '1', '', '', '', '', '', '']];
  const fam = [['', '가정 수', '4'], ['등록여부', '레벨', '가족 1', '가족 2', '가족 3', '가족 4', '가족 5', '카드 & 씨디'],
    ['등록자', 'A', '한예준', '한소율', '한아린', '', '', 'O'], ['등록자', 'A', '강예솔', '강도윤', '', '', '', 'O'], ['등록자', 'B', '권다솜', '길도하', '', '', '', ''], ['등록자', 'A', '고은솔', '', '', '', '', 'O']];
  return { title: '부산 예배 출석부(미리보기)', resp: rows, roster, fam };
}
function attDemoModel(end) { const d = attDemo(end); return attModel(attReadResp(d.resp), attReadRoster(d.roster), attReadFam(d.fam), d.title); }
/* ---------- 교회 연결 (1130 ⑨-3a, HB 12/2) ----------
   교회 보고서(Supabase, 셀 케어와 같은 곳)의 부산 함수를 **열 때마다 읽기만**(사본 없음 — 계정 · 이 기기에 보고 내용을 두지 않는다, 사본 12주는 ⑨-3b).
   로그인 = 6자리 코드(signInWithOtp + verifyOtp, shouldCreateUser: false) — 셀 inside 와 같은 꼴. 로그인 사본은 **제 저장 이름 CH_STORE** 에만:
   셀 inside 는 Supabase 기본 이름을 쓴다 — 같은 sweeter.my 출처라 같은 이름이면 갱신 열쇠를 돌려 써 셀 케어가 둘 다 끊는다.
   부르는 것은 CH_FNS 일곱뿐(지금 쓰는 것 = busan_reports · busan_handover_list · 쓰기 busan_handover_set_done 하나 · 셀 케어 읽기 busan_cell_reports · busan_pastoral_notes — ⑨-4).
   ⛔ busan_handover_mark(숙지 표시 — 교회 화면 몫) · 명세에 없는 함수 · 테이블을 부르지 않는다. 구조를 짐작해 탐색하지 않는다 — 모르는 칸은 감춘다.
   응답 꼴은 교회 담당자가 준 시험 자료(tests/fixtures/church-busan-sample.json, 12/2 — 지어낸 이름)와 같게: 시각은 UTC → 한국 시각으로, week = 그 주 주일,
   보고 글 details.texts 키(youth · young_adults · adults · visitors · direction · facilities · served · others)와 숙지 줄 section_key(교회 화면 칸)는 다르다.
   ⚠️ 시험 · 미리보기는 지어낸 이름만. */
const CH_URL = 'https://mcbbhsvvzqvtrxlbdcks.supabase.co';
const CH_KEY = 'sb_publishable_hs84BPU44TEcr2wM6boXIw_Saktd9p3';
const CH_STORE = 'rota-church-auth';   // ⚠️ 셀 inside 의 기본 이름(sb-…-auth-token)과 달라야 한다
const CH_SCHEMA = 'report';
const CH_FNS = ['busan_reports', 'busan_handover_list', 'minister_roster', 'weekly_submission_status', 'busan_handover_set_done', 'busan_cell_reports', 'busan_pastoral_notes'];   // 뒤 둘 = 셀 케어(⑨-4, 읽기만)
const CH_WEEKS = 8;   // 주간 보고는 이번 주일까지 여덟 주를 읽는다
// 보고 글 칸(details.texts — 교회 설명서 차례). 예전 보고(report_mode 'sections')의 details.sections 는 교회 화면 칸 키일 수 있어 CH_DEPT 도 함께 본다
const CH_TEXTS = { youth: '중고등부', young_adults: '청년부', adults: '장년부', visitors: '새가족 현황', direction: '사역 방향', facilities: '시설', served: '섬김 받은 것', others: '그 외' };
// 칸 키 → 화면 이름(HB 12/2 — HB 가 쓴 이름이 교회 section_label 보다 앞섬). sections 키(교회 답 12/2): worship 예배팀 · school 영·유아·유치·초등 = '초등부 이하' · obed_edom · welcome · training
const CH_DEPT = { direction: '사역 방향', worship: '예배팀', adults: '장년부', young_adults: '청년부', school: '초등부 이하', obed_edom: '오벧에돔', newcomers: '새가족 현황',
  welcome: '웰컴팀', training: '새가족 교육', facilities: '시설', served: '섬김 받은 것', others: '그 외' };
// 보고 칸 차례(HB 12/2 2-1 ~ 2-4): 사역 방향 → 장년 · 청년 · 중고등 · 교회학교 → 새가족 현황 · 교육 · 웰컴팀 · 오벧에돔 → 시설 · 그 외 · 섬김. 표에 없는 키는 맨 뒤
const CH_ORDER = ['direction', 'adults', 'young_adults', 'youth', 'school', 'worship', 'visitors', 'newcomers', 'training', 'welcome', 'obed_edom', 'facilities', 'others', 'served'];
// 묶음(시안 A, HB 12/2): 0 사역 방향(옅은 바탕) · 1 부서 · 2 섬김 부서 · 3 기타 — 모르는 키는 기타
const CH_GROUP = { direction: 0, worship: 2, adults: 1, young_adults: 1, youth: 1, school: 1, visitors: 2, newcomers: 2, training: 2, welcome: 2, obed_edom: 2, facilities: 3, others: 3, served: 3 };
const CH_GNAME = ['', '부서', '섬김 부서', '기타'];
function chGroup(k) { return k in CH_GROUP ? CH_GROUP[k] : 3; }
// 타일에 쓰는 짧은 제목(3-2)
const CH_SHORT = { direction: '전체 방향' };
const CH_COUNTS = { train: '기차', bus: '버스', taxi: '택시', parking: '주차', meals: '식사' };   // details.counts — 0 ~ 99 또는 null(빈칸)
const CH_INFO = [['companion', '동행'], ['depart_pangyo', '분당 출발'], ['depart_busan', '부산 출발'], ['lodging', '숙소'], ['saturday', '토요일'], ['offerings', '헌금'], ['counts', '횟수']];
// 오류 → { k, msg } — k: net · expired · forbidden · gone · code · email · rate · other. ph = 'send'(코드 보내기) · 'verify' · 'call'(함수)
//   교회 시험 자료: 부산 담당 밖 = P0001 'forbidden' · 로그인 안 함 = 42501 permission denied · 없는 id = P0001 'not found'
function chErr(e, ph) {
  const m = String((e && (e.message || e.error_description || e.msg || e.code)) || e || ''), code = String((e && e.code) || ''), mc = m + ' ' + code;
  if (/Failed to fetch|NetworkError|Load failed|network/i.test(m)) return { k: 'net', msg: '인터넷 연결을 확인해 주세요' };
  if (/응답이 없습니다/.test(m)) return { k: 'slow', msg: '교회 보고서가 응답하지 않습니다\n잠시 뒤 다시 읽기를 눌러 주세요' };   // chWait(1208)
  if (ph === 'send') {
    if (/rate|security purposes|seconds|too many/i.test(m)) return { k: 'rate', msg: '메일을 너무 자주 요청했습니다\n잠시 후 다시 시도해 주세요' };
    if (/signup|not allowed|not found|Signups|NOT_APPROVED|Database error|user/i.test(m)) return { k: 'email', msg: '교회 보고서에 등록된 이메일이 아닙니다\n교회 보고서에서 쓰시는 이메일인지 확인해 주세요' };
    return { k: 'other', msg: '메일을 보내지 못했습니다 (' + m.slice(0, 80) + ')' };
  }
  if (ph === 'verify') return { k: 'code', msg: '코드가 맞지 않거나 시간이 지났습니다\n메일을 다시 받아 주세요' };
  if (/\bforbidden\b/i.test(m)) return { k: 'forbidden', msg: '부산 담당 교역자만 볼 수 있습니다\n교회 보고서에서 허락한 분만 열립니다' };
  if (/\bnot found\b/i.test(m)) return { k: 'gone', msg: '그 줄을 교회 보고서에서 찾지 못했습니다\n지워졌을 수 있습니다 — 다시 읽어 주세요' };
  if (/JWT|jwt expired|invalid claim|not logged|session|refresh token|PGRST30\d|\b401\b|42501|permission denied/i.test(mc)) return { k: 'expired', msg: '교회 로그인이 필요합니다\n다시 로그인해 주세요' };
  return { k: 'other', msg: '교회 보고서를 읽지 못했습니다 (' + m.slice(0, 80) + ')' };
}
// 이메일 · 코드 다듬기
function chEmailOk(s) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(s || '').trim()); }
function chCode(s) { const c = String(s || '').replace(/\D/g, ''); return c.length >= 6 && c.length <= 8 ? c : ''; }
// 주간 보고 읽을 범위 — 이번 주(주일 ~ 토)의 주일까지 n 주. 주차 = 그 주 주일(교회 설명서)
function chRange(today, n) { const end = sunOf(today); return { p_since: addDays(end, -7 * ((n || CH_WEEKS) - 1)), p_until: end }; }
const CH_YMD = /^\d{4}-\d{2}-\d{2}/;
function chYmd(v) { const s = String(v || ''); return CH_YMD.test(s) ? s.slice(0, 10) : ''; }
// 시각(UTC '+00:00') → 한국 날짜. 날짜만 온 글(YYYY-MM-DD)은 그대로
function chKst(v) { const s = String(v || ''); if (!CH_YMD.test(s)) return ''; if (s.length <= 10) return s.slice(0, 10);
  const t = Date.parse(s); return isNaN(t) ? s.slice(0, 10) : new Date(t + 9 * 3600000).toISOString().slice(0, 10); }
function chT(v) { const t = Date.parse(String(v || '')); return isNaN(t) ? 0 : t; }
function chDay(ymd) { return ymd ? mdOf(ymd) + '(' + '일월화수목금토'[dowOf(ymd)] + ')' : ''; }
// 칸 값 → 글. 글 · 숫자는 그대로(날짜 글은 'M/D(요일)'), 목록은 쉼표로, 묶음은 '이름 값'(모르는 꼴은 빈 글 — 짐작해 꾸미지 않음)
function chText(v, deep) {
  if (v == null || v === false) return '';
  if (typeof v === 'string') { const s = v.trim(); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? chDay(s) : s; }
  if (typeof v === 'number') return String(v);
  if (v === true) return '예';
  if ((deep || 0) > 2) return '';
  if (Array.isArray(v)) return v.map(x => chText(x, (deep || 0) + 1)).filter(Boolean).join(', ');
  if (typeof v === 'object') return Object.keys(v).map(k => { const x = chText(v[k], (deep || 0) + 1); return x ? (CH_TEXTS[k] || CH_DEPT[k] || k) + ' ' + x : ''; }).filter(Boolean).join(' · ');
  return '';
}
// 횟수(counts) — 0 · 빈칸은 빼고 '기차 2 · 택시 1'. 모르는 키는 이름 그대로
function chCounts(v) { if (!v || typeof v !== 'object' || Array.isArray(v)) return chText(v);
  return Object.keys(CH_COUNTS).filter(k => k in v).concat(Object.keys(v).filter(k => !(k in CH_COUNTS))).map(k => (typeof v[k] === 'number' && v[k] > 0 ? (CH_COUNTS[k] || k) + ' ' + v[k] : '')).filter(Boolean).join(' · '); }
// 보고 한 편 다듬기 — 제출 · 확인만(교회도 그것만 준다, 한 번 더 거름). 부서 글은 texts, 예전 보고는 sections — 둘 다 읽는다(교회 시험 자료 참고)
function chReport(r) {
  if (!r || typeof r !== 'object' || !r.id) return null;
  const st = String(r.status || ''); if (st !== 'submitted' && st !== 'reviewed') return null;
  const det = r.details && typeof r.details === 'object' ? r.details : {};
  const info = CH_INFO.map(([k, l]) => { const x = [k === 'counts' ? chCounts(det[k]) : chText(det[k]), chText(det[k + '_other'])].filter(Boolean).join(' · '); return x ? { l, x } : null; }).filter(Boolean);
  const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), src = Object.assign({}, obj(det.sections), obj(det.texts)), lab = Object.assign({}, CH_DEPT, CH_TEXTS);
  const order = CH_ORDER.concat(Object.keys(CH_TEXTS), Object.keys(CH_DEPT)), keys = order.filter((k, i) => k in src && order.indexOf(k) === i).concat(Object.keys(src).filter(k => !order.includes(k)));
  const rows = keys.map(k => { const x = chText(src[k]); return x ? { k, l: lab[k] || k, x } : null; }).filter(Boolean);
  const cmt = c => { if (!c || typeof c !== 'object') return null; const x = chText(c.body);
    return x ? { who: chText(c.author_name), at: chKst(c.created_at), x, re: (Array.isArray(c.replies) ? c.replies : []).map(cmt).filter(Boolean) } : null; };
  const cm = (Array.isArray(r.comments) ? r.comments : []).map(cmt).filter(Boolean);
  return { id: String(r.id), week: chYmd(r.week) || (chYmd(r.meeting_date) ? sunOf(chYmd(r.meeting_date)) : ''), date: chYmd(r.meeting_date), who: chText(r.author_name), st,
    sAt: chKst(r.submitted_at), rAt: chKst(r.reviewed_at), uAt: String(r.updated_at || ''), edited: chT(r.updated_at) > chT(r.submitted_at) + 60000 && chT(r.updated_at) > chT(r.reviewed_at) + 60000,
    info, rows, cm, ncm: cm.reduce((a, c) => a + 1 + c.re.length, 0),
    none: keys.filter(k => !chText(src[k])).map(k => lab[k] || k), counts: det.counts && typeof det.counts === 'object' && !Array.isArray(det.counts) ? det.counts : null };
}
// 주간 보고 한 편 화면 꼴(1202-U ⑤ 8-1) — 사역 방향 · 묶음(부서 · 섬김 부서 · 기타)별 칸 · 적은 것 없는 칸 이름 · 횟수 숫자 한 줄 · 그 밖의 기타 사역 정보 · 나온 분
//   '없음 · 없습니다 · -' 만 적힌 칸도 '적은 것 없음' 으로. 횟수(counts)는 접지 않고 숫자만(0 · 빈칸 뺌)
function chIsNone(x) { return /^\s*(없음|없습니다|해당 없음|-|x)\s*\.?\s*$/i.test(String(x == null ? '' : x)); }
function chView(r) {
  r = r || {}; const rows = (r.rows || []).filter(x => !chIsNone(x.x)), dir = rows.filter(x => chGroup(x.k) === 0), groups = [];
  for (const g of [1, 2, 3]) { const it = rows.filter(x => chGroup(x.k) === g); if (it.length) groups.push({ g, name: CH_GNAME[g], rows: it }); }
  const c = r.counts || {}, nums = Object.keys(CH_COUNTS).filter(k => k in c).concat(Object.keys(c).filter(k => !(k in CH_COUNTS))).filter(k => typeof c[k] === 'number' && c[k] > 0).map(k => [CH_COUNTS[k] || k, c[k]]);
  const info = (r.info || []).filter(x => x.l !== '횟수'), all = dir.concat(rows.filter(x => chGroup(x.k) !== 0)).map(x => x.x).concat((r.cm || []).map(x => x.x)).join('\n');
  return { dir, groups, none: (r.none || []).concat((r.rows || []).filter(x => chIsNone(x.x)).map(x => x.l)), nums, info, names: chNames(all) };
}
// 보고 목록 → 주차 묶음(새 주 먼저 · 주 안은 모임 날 늦은 것 먼저)
function chWeeks(list) {
  const reps = (Array.isArray(list) ? list : []).map(chReport).filter(Boolean), by = {};
  for (const r of reps) (by[r.week] = by[r.week] || []).push(r);
  return Object.keys(by).sort().reverse().map(w => ({ week: w, reps: by[w].sort((a, b) => (b.date || '').localeCompare(a.date || '') || chT(b.uAt) - chT(a.uAt)) }));
}
// 이어받을 내용 — 열린 것(done_at 없음)과 이어받은 것(되돌리기 몫, 최근 10). raw = 교회 id 그대로(set_done 의 p_item)
// 숙지 줄 소제목 떼기(3-1 · 교회 답 12/2) — 칸 글 = sections 글 → 빈 줄 → texts 글, texts 글 첫 줄 맨 앞에만 '제목: '(딱 넷). 줄 맨 앞의 그 넷만 뗀다(짐작 ✗)
// 제목 = HB 이름(CH_DEPT[key]). school 칸은 초등(sections) + 중고등(texts youth, '중고등부 소식: ') — 둘 다면 '중고등부 · 초등부 이하'
const CH_PFX = { '장년부 관련 소식이나 대화: ': 'adults', '청년부 모임과 성도 소식, 대화: ': 'young_adults', '중고등부 소식: ': 'youth', '새가족 관련 보고: ': 'newcomers' };
function chSub(l, x, key, rep) {
  x = String(x || ''); let youth = false, before = '';
  const lines = x.split('\n'), out = lines.map((ln, i) => { for (const p of Object.keys(CH_PFX)) if (ln.startsWith(p)) { if (CH_PFX[p] === 'youth') { youth = true; before = lines.slice(0, i).join('\n').trim(); } return ln.slice(p.length); } return ln; });
  let lab = CH_DEPT[key] || String(l || '');
  if (key === 'school') {   // 접두어가 없으면(한 줄 표시) 그 보고 글에서 어느 쪽 줄인지 찾는다 — 못 찾으면 '교회학교'(짐작 ✗)
    const det = rep && rep.details && typeof rep.details === 'object' ? rep.details : {}, has = (t, ln) => typeof t === 'string' && ln && t.split('\n').some(z => z.trim() === ln);
    const ls = out.map(z => z.trim()).filter(Boolean), inY = ls.length && ls.every(z => has((det.texts || {}).youth, z)), inS = ls.length && ls.every(z => has((det.sections || {}).school, z));
    lab = youth ? (before ? '중고등부 · 초등부 이하' : '중고등부') : inY && !inS ? '중고등부' : inS && !inY ? '초등부 이하' : '교회학교'; }
  return { l: lab, x: out.join('\n') };
}
function chHand(list, reps) {
  const byId = {}; for (const r of Array.isArray(reps) ? reps : []) if (r && r.id != null) byId[String(r.id)] = r;
  const all = (Array.isArray(list) ? list : []).filter(h => h && typeof h === 'object' && h.id != null).map(h => ({
    id: String(h.id), raw: h.id, rid: String(h.report_id || ''), week: chYmd(h.week), date: chYmd(h.meeting_date), by: chText(h.report_author), key: String(h.section_key || ''),
    l: chText(h.section_label) || CH_DEPT[h.section_key] || '', x: chText(h.excerpt), ck: chText(h.checked_by_name), ckAt: chKst(h.checked_at),
    dn: chText(h.done_by_name), dnAt: h.done_at ? String(h.done_at) : '', dnDay: chKst(h.done_at), chg: !!(h.report_updated_at && h.checked_at && chT(h.report_updated_at) > chT(h.checked_at)) }));
  for (const h of all) Object.assign(h, chSub(h.l, h.x, h.key, byId[h.rid]));
  const open = all.filter(h => !h.dnAt).sort((a, b) => b.week.localeCompare(a.week) || chT(a.ckAt) - chT(b.ckAt));
  const done = all.filter(h => h.dnAt).sort((a, b) => chT(b.dnAt) - chT(a.dnAt)).slice(0, 10);
  return { open, done, all };
}
// 타일 얼굴(3 묶음 이어받을 내용 · 주간 보고) — ch = { st: 'out' | 'busy' | 'ok' | 'err', err, weeks, hand }. 출석 현황 자동 한 줄(attHand)은 로그인과 상관없이
function chFace(t, ch, h, today) {
  ch = ch || { st: 'out' }; const st = ch.st;
  if (t.id === 'hand') {
    const auto = h ? '출석 현황 챙길 분 ' + h.n : '';
    if (st === 'ok') { const o = ch.hand ? ch.hand.open : [];
      if (o.length) { const a = o[0]; return { state: 'ok', chip: o.length + '건', warn: true, head: '이어받을 것 ' + o.length + (a.week ? ' · ' + mdOf(a.week) + ' 주' : ''), title: mtShort([...new Set(o.map(x => CH_SHORT[x.key] || x.l || '보고'))].join(' · '), 44), sub: [a.by, a.ck ? a.ck + ' 숙지 표시' : ''].filter(Boolean).join(' · '), foot: auto || '교회 보고 · 다음 교역자 숙지', badge: o.length + (h ? h.n : 0), pill: '' }; }
      if (h) return { state: 'ok', chip: '자동', head: '이번 주 챙길 분 ' + h.n, title: h.names, sub: h.sub, foot: '교회 보고 · 이어받을 것 없음', badge: h.n, pill: '' };
      return { state: 'ok', chip: '없음', head: '', title: '지금 이어받을 것이 없습니다', sub: '교회 보고 · 다음 교역자 숙지', foot: '', pill: '없음' };
    }
    const why = st === 'busy' ? '교회 보고서를 읽는 중입니다' : st === 'err' ? String(ch.err || '').split('\n')[0] : '교회 로그인이 필요합니다';
    if (h) return { state: 'ok', chip: '자동', head: '이번 주 챙길 분 ' + h.n, title: h.names, sub: h.sub, foot: why, badge: h.n, pill: '' };
    return { state: st === 'out' ? 'login' : st, chip: st === 'out' ? '로그인' : st === 'err' ? '오류' : '', warn: st === 'err', head: '', title: why, sub: st === 'out' ? "보고 속 '다음 교역자 숙지' 줄이 여기 모입니다" : '', foot: st === 'out' ? '이메일로 받은 6자리 코드' : '', pill: st === 'out' ? '로그인' : '' };
  }
  if (st !== 'ok') return { state: st === 'out' ? 'login' : st, chip: st === 'out' ? '로그인' : st === 'err' ? '오류' : '', warn: st === 'err', head: '',
    title: st === 'busy' ? '교회 보고서를 읽는 중입니다' : st === 'err' ? String(ch.err || '').split('\n')[0] : '교회 로그인이 필요합니다',
    sub: st === 'out' ? '교회 보고서의 부산 보고 — 제출 · 확인 끝난 것만' : st === 'err' ? String(ch.err || '').split('\n').slice(1).join(' ') : '', foot: st === 'out' ? '이메일로 받은 6자리 코드' : '', pill: st === 'out' ? '로그인' : '' };
  const W = ch.weeks || [], n = W.reduce((a, w) => a + w.reps.length, 0);
  if (!n) return { state: 'ok', chip: '', head: '', title: '최근 ' + CH_WEEKS + '주 부산 보고가 없습니다', sub: '제출 · 확인 끝난 보고만 보입니다', foot: '', pill: '없음' };
  const w = W[0], r = w.reps[0], cur = today && w.week === sunOf(today);
  return { state: 'ok', chip: mdOf(w.week), head: (cur ? '이번 주' : mdOf(w.week) + ' 주') + ' 보고' + (w.reps.length > 1 ? ' ' + w.reps.length + '편' : ''), title: [r.who, r.st === 'reviewed' ? '확인됨' : '제출'].filter(Boolean).join(' · '),
    sub: chDirLine(r), foot: r.sAt ? mdOf(r.sAt) + ' 제출' : '', dots: Math.min(W.length, 6), pill: mdOf(w.week) + (r.who ? ' ' + r.who : '') };   // 1202-U ③ 11: 사역 방향 글만 한 줄(넘치면 … 은 .ts) · 제출일
}
// 주간 보고 카드 셋째 줄(1202-U ③ 11-1) — '사역 방향' 글만, 줄바꿈은 빈칸(한 줄). 없으면 비움(다른 칸으로 채우지 않음)
// 사본으로 그린 타일(1208 교회 보고 멈춤, HB 12/8) — 교회에서 새로 읽지 못해 저장된 사본을 보일 때 아래 줄을 '사본 · 까닭' 으로 바꾸고 주황 테.
//   예전엔 사본을 말없이 보여 줘 새 보고(12/6 주)가 안 들어온 줄 몰랐다. why = 'login' | 'err' | 'busy'
const CH_CP_WHY = { login: '관리자에게 문의', err: '새로 읽지 못했습니다', busy: '새로 읽는 중입니다' };
//   1208-D F(HB 12/8): '사본' 은 말뜻을 알 수 없다 → '업데이트 멈춤' · 로그인이 필요하면 교회 보고(주간 보고 · 이어받을 내용)는 '관리자에게 문의'(관리자 = 눌러 연락처),
//   셀 케어(성도 동정 · 셀 보고, kind 'cc')는 '셀케어 로그인 필요'. footBad = 붉은 글씨 · footAdm = '관리자' 밑줄 + 누르면 연락처 팝업. 새로 읽는 중은 멈춘 것이 아니라 붉게 하지 않는다
//   1222 HB(피드백 ①): 잠깐 끊긴 것(인터넷 · 응답 없음 · 그 밖)은 몇 초 뒤 저절로 다시 읽는다(CH_RETRY_MS) — 그동안(src.soft)은 붉지 않게 작게.
//   다 실패하면 '업데이트 멈춤 · 까닭'(src.ek → CH_EK_WHY, 모르는 까닭은 예전 글). 로그인 · 권한은 다시 읽어도 안 되니 바로 멈춤.
const CH_RETRY_MS = [8000, 20000, 45000];
function chRetryDelay(k, n) { return ['net', 'slow', 'other'].includes(k) ? CH_RETRY_MS[n] || 0 : 0; }
const CH_EK_WHY = { net: '인터넷 연결 안 됨', slow: '응답 없음', forbidden: '볼 권한 없음', gone: '찾지 못함' };
const CH_SOFT = '잠깐 연결 안 됨 · 곧 다시 읽습니다';
function chCpMark(f, src, kind) { if (!f || !src || !src.cp) return f; const busy = src.why === 'busy', login = src.why === 'login', cc = kind === 'cc';
  if (src.soft && !login) return Object.assign({}, f, { foot: CH_SOFT, footBad: false, footAdm: false, warn: false });
  const foot = busy ? CH_CP_WHY.busy : '업데이트 멈춤 · ' + (login ? (cc ? '셀케어 로그인 필요' : CH_CP_WHY.login) : CH_EK_WHY[src.ek] || CH_CP_WHY.err);
  return Object.assign({}, f, { foot, footBad: !busy, footAdm: login && !cc, warn: !busy }); }
function chDirLine(r) { const d = ((r && r.rows) || []).find(x => x.k === 'direction'); return d ? mtShort(d.x, 160) : '';
}
// 미리보기(?demo=1) · 시험용 — 교회 시험 자료와 같은 꼴(칸 이름 · UTC 시각 · texts 키). 이름은 모두 지어낸 것
/* 보고 사본 12주(1130 ⑨-3b, HB 12/2 — 담임목사님 YES) — rota/{HB}/chr/{r_보고 id | hand}, 한 장 = 교회가 준 꼴 그대로(j, 글)
   읽는 분 = HB + HB 가 고른 분(문서 맨 위 chp = 사람 id → chm = 그분들 이메일, 보안 규칙 inCh 가 봄). 교회 로그인해 읽을 때 바뀐 것만 쓰고(원본 updated_at 따라감),
   이번 주 포함 12주 지난 보고는 지운다. 교회가 돌려준 기간 안에서 사라진 보고(원본 지움 · 제출 취소)도 지우되 한 번에 CH_DEL_MAX 까지 — 넘거나 받은 것이 비면 지우지 않는다(바깥 자료로 지우기 상한) */
const CH_KEEP_W = 12, CH_DEL_MAX = 3;
function chmOf(book, ids) { const set = new Set(Array.isArray(ids) ? ids : []); return [...new Set(live(normBook(book).people).filter(p => set.has(p.id) && p.email).map(p => String(p.email)))].sort().slice(0, 20); }
function chKeepFrom(today) { return addDays(sunOf(today), -7 * (CH_KEEP_W - 1)); }   // 이 주일부터 남김(이번 주 포함 12주)
function chCopyId(r) { return 'r_' + String(r.id).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 80); }
function chCopyPlan(liveList, copies, today, since) {
  const L = (Array.isArray(liveList) ? liveList : []).filter(r => chReport(r)), C = (Array.isArray(copies) ? copies : []).filter(c => c && c.id && c.id !== 'hand');
  const keep = chKeepFrom(today), have = {}, ids = new Set(L.map(chCopyId)); for (const c of C) have[c.id] = c;
  const put = L.filter(r => { const c = have[chCopyId(r)]; return chReport(r).week >= keep && (!c || c.u !== String(r.updated_at || '')); });
  const old = C.filter(c => !c.week || c.week < keep).map(c => c.id);
  const gone = C.filter(c => c.week >= keep && since && c.week >= since && !ids.has(c.id)).map(c => c.id), hold = gone.length > CH_DEL_MAX || (!L.length && gone.length > 0);
  return { put, del: old.concat(hold ? [] : gone), held: hold ? gone.length : 0 };
}
function chFromCopies(docs, today) {
  const keep = chKeepFrom(today), reps = []; let hand = null, at = 0;
  for (const d of Array.isArray(docs) ? docs : []) { if (!d || typeof d.j !== 'string') continue; let v; try { v = JSON.parse(d.j); } catch (_) { continue; }
    at = Math.max(at, +d.at || 0);
    if (d.id === 'hand') { if (Array.isArray(v)) hand = v; } else if (v && typeof v === 'object' && d.week >= keep) reps.push(v); }
  return { reps, hand, at };
}
function chDemo(today) {
  const s0 = sunOf(today), wk = i => addDays(s0, -7 * i), ts = (d, h) => d + 'T' + String(h).padStart(2, '0') + ':00:00.000+00:00', id = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0');
  const rep = (i, who, st, texts, cm) => ({ id: id(100 + i), week: wk(i), meeting_date: wk(i), author_id: id(who.length), author_name: who, status: st,
    submitted_at: ts(addDays(wk(i), 1), 2), reviewed_at: st === 'reviewed' ? ts(addDays(wk(i), 2), 1) : null, updated_at: ts(addDays(wk(i), st === 'reviewed' ? 2 : 1), st === 'reviewed' ? 1 : 9),
    details: { report_mode: 'legacy', companion: i % 2 ? '나래 전도사' : '없음', depart_pangyo: addDays(wk(i), -1), depart_busan: wk(i), offerings: ['금요', '주일 1부', '주일 2부'], offerings_other: '',
      counts: { train: 2, bus: 0, taxi: i % 2, parking: 0, meals: 3 }, lodging: i % 2 ? '숙소 지출 안 함 (성도 가정에 묵음)' : '숙소 지출 1박', saturday: ['곡 연습', '기도회'], saturday_other: '', sections: i === 2 ? {} : { worship: '찬양 인도자가 1월부터 바뀝니다.', school: '유치부 네 명 · 초등부 일곱 명.', obed_edom: '성탄 장식 준비 모임.', welcome: '방문자 세 분 안내.', training: '새가족 교육 2주차(두 분).' }, texts },
    comments: cm || [] });
  const reports = [
    rep(0, '가온 목사', 'submitted', { youth: '중등부 교사 한 분이 다음 달부터 쉬십니다.\n학생 수련회 장소 후보 두 곳을 다음 교역자가 봐 주시면 좋겠습니다.', young_adults: '청년부 일곱 명.\n주일에 누리온 형제가 오랜만에 왔습니다.', adults: '- 표다래 성도님 가정이 다음 달 이사 예정입니다.\n- 무릎 수술 뒤 회복 중이신 분이 있어 셀원들이 반찬을 나누고 있습니다. 다음 교역자께서 전화로 안부를 여쭤 주시면 좋겠습니다.', visitors: '새가족 두 가정.', direction: '성탄 예배 순서를 둘째 주까지 정하기로 했습니다.', facilities: '본당 앞 조명 하나가 깜빡입니다.', served: '토요일 저녁을 한 가정이 섬겨 주셨습니다.', others: '없음' }),
    rep(1, '나래 전도사', 'reviewed', { youth: '중고등부 여섯 명.', young_adults: '수련회 날짜 투표 중.', adults: '셀 모임 두 곳.\n한 셀은 리더가 바뀌어 다음 교역자가 인사해 주시면 좋겠습니다.', visitors: '새가족 없음.', direction: '감사 주일 예배를 함께 드렸습니다.', facilities: '없음', served: '역 픽업 섬김 받음.', others: '없음' },
      [{ id: id(201), author_name: '다온 목사', body: '리더 바뀐 셀은 제가 다음 주에 찾아뵙겠습니다.', created_at: ts(addDays(wk(1), 1), 11), replies: [{ author_name: '나래 전도사', body: '감사합니다.', created_at: ts(addDays(wk(1), 1), 12) }] }]),
    rep(2, '다온 목사', 'reviewed', { youth: '겨울 성경학교 일정 셋째 주로.', direction: '교사 모임에 집중했습니다.', facilities: '유아실 난방기 점검 필요.', others: '없음' })];
  const hd = (n, i, key, lab, ex, ck, done) => ({ id: id(300 + n), report_id: id(100 + i), week: wk(i), meeting_date: wk(i), report_author: reports[i].author_name, section_key: key, section_label: lab, excerpt: ex,
    checked_by: id(2), checked_by_name: ck, checked_at: ts(addDays(wk(i), 1), 3), done_by: done ? id(4) : null, done_by_name: done || null, done_at: done ? ts(addDays(wk(i), 6), 8) : null, report_updated_at: reports[i].updated_at });
  const hand = [hd(1, 0, 'school', '교회학교', '유치부 네 명 · 초등부 일곱 명.\n\n중고등부 소식: 중등부 교사 한 분이 다음 달부터 쉬십니다.\n학생 수련회 장소 후보 두 곳을 다음 교역자가 봐 주시면 좋겠습니다.', '가온 목사'),
    hd(2, 0, 'facilities', '시설 관련 사항', '본당 앞 조명 하나가 깜빡입니다.', '가온 목사'),
    hd(4, 1, 'adults', '장년부', '한 셀은 리더가 바뀌어 다음 교역자가 인사해 주시면 좋겠습니다.', '나래 전도사', '다온 목사')];
  return { reports, hand };
}
/* ---------- 셀 케어 연결 (1130 ⑨-4, HB 12/2) ----------
   셀 케어(교회 보고서와 같은 Supabase · 같은 로그인 CH_STORE)의 부산 함수 둘을 **읽기만** — busan_cell_reports(부산 셀 보고 · 제출된 것만, 출석 · 셀원 소식 포함) ·
   busan_pastoral_notes(부산 성도 동정). 부르기는 chRpc 한 곳(CH_FNS 에 두 이름). 셀 케어에 쓰는 함수는 없다(설명서 12/2).
   ⚠️ 같은 함수라도 부르는 교역자마다 결과가 다르다(셀 케어의 지금 권한 그대로) → 사본은 **받은 교역자 본인만**(HB 12/2 고름 —
   rota/{HB}/cc/{내 uid}/d/{c_ · n_ + 그 주 월요일}, 규칙이 그 uid 만 허락 · HB 도 남의 사본은 못 읽음). 12주 · 원본 따라감(주마다 받은 꼴 그대로 바꿔 끼움).
   주 = 셀 케어의 주(**월요일 시작** — 교회 보고서는 주일 시작이라 다르다). 시각은 UTC → 한국 날짜(chKst).
   응답 꼴의 기준 = 셀 케어 담당자가 준 시험 자료(tests/fixtures/cellcare-busan-sample.json — 지어낸 이름 · 가짜 id). 모르는 값은 글 그대로(짐작해 꾸미지 않음).
   ⛔ 기도제목 · 셀리더 연락 요청 · 동정을 보는 분 목록은 셀 케어가 주지 않는다 — 다른 길로 구하지 말 것. ⚠️ 시험 · 미리보기는 지어낸 이름만. */
const CC_WEEKS = 12, CC_KEEP_W = 12, CC_DEL_MAX = 3, CC_J_MAX = 250000;   // 한 주 글 상한(규칙 260000 — 한글 3바이트라도 문서 1MB 안)
const CC_ST = { submitted: '제출 완료', revision_requested: '수정 요청' };   // 작성 중은 오지 않는다(오면 버림)
const CC_RV = { pending: '확인 전', reviewed: '확인 완료', not_required: '확인 없이 제출 완료' };
const CC_ATT = { present: '참석', absent: '결석', unknown: '미확인' };
const CC_CAT = { update: '근황', prayer: '기도제목', faith: '신앙', health: '건강', family: '가정', work_school: '직장 / 학업', relationship: '관계', long_absence: '장기결석', care_needed: '돌봄 필요', other: '기타' };
const CC_HOW = { in_person: '대면 심방', phone: '전화 심방', text: '문자 심방', other: '기타' };
function monOf(ymd) { return addDays(ymd, -((dowOf(ymd) + 6) % 7)); }   // 셀 케어의 주 — 그 날이 든 주의 월요일(월 ~ 일)
// 읽을 범위 — 이번 주(월 ~ 일)까지 n 주. 셀 보고는 week_start, 동정은 met_on 기준(설명서)
function ccRange(today, n) { const m = monOf(today); return { p_since: addDays(m, -7 * ((n || CC_WEEKS) - 1)), p_until: addDays(m, 6) }; }
function ccLab(map, v) { const k = v == null ? '' : String(v); return map[k] || k; }   // 모르는 값은 글 그대로
function ccHm(v) { const m = String(v || '').match(/^(\d{1,2}):(\d{2})/); return m ? m[1].padStart(2, '0') + ':' + m[2] : chText(v); }
// 셀 보고 한 편 — 제출(submitted) · 수정 요청(revision_requested)만. 셀원 소식은 '교역자 관심 필요' 먼저(나머지는 받은 차례)
function ccReport(r) {
  if (!r || typeof r !== 'object' || r.id == null) return null;
  const st = String(r.status || ''), week = chYmd(r.week_start); if (!(st in CC_ST) || !week) return null;
  const att = (Array.isArray(r.attendance) ? r.attendance : []).filter(a => a && typeof a === 'object' && chText(a.name))
    .map(a => ({ name: chText(a.name), st: String(a.status || ''), sl: ccLab(CC_ATT, a.status), why: chText(a.absence_reason) }));
  const notes = (Array.isArray(r.care_notes) ? r.care_notes : []).filter(c => c && typeof c === 'object' && (chText(c.content) || chText(c.name))).map(c => {
    const rn = chText(c.related_name), rk = chText(c.relation_kind);
    return { id: String(c.id == null ? '' : c.id), name: chText(c.name), cats: (Array.isArray(c.categories) ? c.categories : []).map(x => ccLab(CC_CAT, x)).filter(Boolean),
      x: chText(c.content), rel: rn ? rn + (rk ? '(' + rk + ')' : '') : rk, hot: c.needs_attention === true, at: chKst(c.created_at) }; });
  const hotFirst = notes.filter(c => c.hot).concat(notes.filter(c => !c.hot)), n = k => att.filter(a => a.st === k).length;
  return { id: String(r.id), cell: chText(r.cell_name) || '셀', week, st, stl: CC_ST[st], rv: String(r.review_status || ''), rvl: r.review_status ? ccLab(CC_RV, r.review_status) : '',
    held: r.meeting_held === true ? true : r.meeting_held === false ? false : null, date: chYmd(r.meeting_date), time: ccHm(r.meeting_time), place: chText(r.meeting_place), cancel: chText(r.meeting_cancel_reason),
    grace: chText(r.grace_notes), graceNone: r.grace_none === true, sAt: chKst(r.submitted_at), rAt: chKst(r.reviewed_at), uAt: String(r.updated_at || ''),
    edited: chT(r.updated_at) > chT(r.submitted_at) + 60000 && chT(r.updated_at) > chT(r.reviewed_at) + 60000,
    att, nP: n('present'), nA: n('absent'), nU: n('unknown'), notes: hotFirst, hot: notes.filter(c => c.hot).length };
}
// 셀 보고 → 주 묶음(새 주 먼저 · 주 안은 셀 차례 CC_ORDER — 청년1 → 여장년2, 그 밖은 뒤에 이름순, 1202-U ⑤)
function ccWeeks(list) {
  const by = {}; for (const r of (Array.isArray(list) ? list : []).map(ccReport).filter(Boolean)) (by[r.week] = by[r.week] || []).push(r);
  return Object.keys(by).sort().reverse().map(w => ({ week: w, reps: by[w].sort((a, b) => ccCellRank(a.cell) - ccCellRank(b.cell) || a.cell.localeCompare(b.cell, 'ko')) }));
}
// 성도 동정 한 건 — 주 = 만난 날(met_on)이 든 월요일 주
function ccNote(x) {
  if (!x || typeof x !== 'object' || x.id == null) return null;
  const date = chYmd(x.met_on); if (!date) return null;
  return { id: String(x.id), date, week: monOf(date), who: chText(x.person_name), cat: x.category ? ccLab(CC_CAT, x.category) : '', x: chText(x.content), hot: x.needs_pastor === true,
    how: x.visit_method ? ccLab(CC_HOW, x.visit_method) : '', by: chText(x.author_name), ack: chText(x.acknowledged_name), ackAt: chKst(x.acknowledged_at), at: chKst(x.created_at), atT: chT(x.created_at) };
}
function ccNoteWeeks(list) {
  const by = {}; for (const n of (Array.isArray(list) ? list : []).map(ccNote).filter(Boolean)) (by[n.week] = by[n.week] || []).push(n);
  return Object.keys(by).sort().reverse().map(w => ({ week: w, notes: by[w].sort((a, b) => b.date.localeCompare(a.date) || b.atT - a.atT) }));
}
// 셀리더 표시(1202-U ③ · HB 12/2 A가 13-2 · 8-2-2) — 규칙은 여기 한 곳. 교역자가 맡는 셀(CC_STAFF_CELLS — HB: 남장년2)은 받은 이름과 상관없이 '교역자'.
//   ⚠️ 셀 케어 응답(담당자 시험 자료 12/2)에는 셀리더 이름 칸이 없다 — 칸 이름을 짐작해 읽지 말 것(담당자께 받은 뒤 그 칸을 leader 로 넘긴다).
//   이름을 모르면 셀 이름 그대로(ccCellTag). 셀 이름 맞추기 = 빈칸 · 앞 '부산' · 끝 '셀' 을 걷음
const CC_STAFF_CELLS = ['남장년2'];
function ccCellKey(cell) { return String(cell == null ? '' : cell).replace(/\s+/g, '').replace(/^부산/, '').replace(/셀$/, ''); }
//   차례(1202-U ⑤ B, HB 12/2): 교역자 셀 > 셀 케어가 준 이름(칸이 생기면) > HB 가 앱에 적은 임시 이름(ccl — rota/{HB} 맨 위, { 셀 키: 이름 }) > 없음(셀 이름만)
function ccLeader(cell, leader, ccl) {
  const k = ccCellKey(cell); if (CC_STAFF_CELLS.includes(k)) return '교역자';
  return chText(leader) || (ccl && typeof ccl === 'object' && typeof ccl[k] === 'string' ? ccl[k].trim() : '');
}
function ccCellTag(cell, leader, ccl) { const l = ccLeader(cell, leader, ccl); return l ? l + ' 셀' : chText(cell) || '셀'; }
// 임시 셀리더 이름 다듬기(1202-U ⑤ B) — 키는 ccCellKey · 이름 20자 · 빈 것 버림 · 교역자 셀 버림 · 많아야 30셀. 실제 이름은 HB 가 앱에서만 적는다(저장소 ✗)
const CCL_MAX = 30, CCL_LEN = 20;
function cclClean(o) {
  const out = {}; if (!o || typeof o !== 'object' || Array.isArray(o)) return out;
  for (const k0 of Object.keys(o)) { const k = ccCellKey(k0), v = typeof o[k0] === 'string' ? o[k0].replace(/\s+/g, ' ').trim().slice(0, CCL_LEN) : '';
    if (!k || !v || CC_STAFF_CELLS.includes(k) || Object.keys(out).length >= CCL_MAX) continue; out[k] = v; }
  return out;
}
// 셀 차례(1202-U ⑤ 8-2-3, HB 12/2) — 이 차례 밖의 셀은 뒤에 이름순
const CC_ORDER = ['청년1', '청년2', '남장년1', '남장년2', '여장년1', '여장년2'];
function ccCellRank(cell) { const i = CC_ORDER.indexOf(ccCellKey(cell)); return i < 0 ? CC_ORDER.length : i; }
function ccCellName(cell) { const k = ccCellKey(cell); return k ? k + ' 셀' : chText(cell) || '셀'; }   // 화면 이름 '청년1 셀'(앞 '부산' · 끝 '셀' 걷고 한 칸)
// 출석 세 줄(8-2-4) — 참석 · 결석(사유) · 미확인, 빈 줄은 뺌. 모르는 상태는 미확인 줄에 그 글과 함께(짐작 ✗)
function ccAttLines(r) {
  const att = (r && r.att) || [], L = [['P', '참석', a => a.st === 'present'], ['A', '결석', a => a.st === 'absent'], ['U', '미확인', a => a.st !== 'present' && a.st !== 'absent']];
  return L.map(([k, l, f]) => { const who = att.filter(f).map(a => ({ name: a.name, why: k === 'A' ? a.why : k === 'U' && a.st && a.st !== 'unknown' ? a.sl : '' })); return who.length ? { k, l, n: who.length, who } : null; }).filter(Boolean);
}
// 한 주 요약(8-2-6) — 셀 수(같은 셀 두 편은 하나) · 모임 · 못 모임 · 참석 · 관심 필요
function ccWeekSum(reps) {
  const R = Array.isArray(reps) ? reps : [];
  return { cells: new Set(R.map(r => ccCellKey(r.cell))).size, met: R.filter(r => r.held !== false).length, miss: R.filter(r => r.held === false).length,
    nP: R.reduce((a, r) => a + (r.nP || 0), 0), hot: R.reduce((a, r) => a + (r.hot || 0), 0) };
}
// 이 주 보고가 안 보이는 셀(물음 5) — 차례의 여섯 셀 가운데. '안 냄' 인지 '못 봄' 인지는 모른다(셀 케어는 교역자마다 보이는 셀이 다름)
function ccMissCells(reps) { const got = new Set((Array.isArray(reps) ? reps : []).map(r => ccCellKey(r.cell))); return CC_ORDER.filter(k => !got.has(k)); }
// 성도 동정 날짜 알약(물음 6) — 맨 앞 '전체'(동정이 있는 주를 주마다 묶어) + 동정이 있는 주만
//   1208-D E(HB 12/8): 성도 동정은 '주간' 이 필요 없다 — 알약은 작성한 날(MM/DD)마다, 개수 표시 없음. 전체 = 그 날들을 모두(새 날 먼저)
function ccNewsTabs(weeks) { const W = Array.isArray(weeks) ? weeks : [], all = W.reduce((a, w) => a.concat(w.notes), []); if (!all.length) return [];
  const by = {}; all.forEach(n => (by[n.date] = by[n.date] || []).push(n));
  const days = Object.keys(by).sort().reverse();
  return [{ week: 'all', all: true, notes: all, n: days.length }].concat(days.map(d => ({ week: d, date: d, notes: by[d] }))); }
/* 셀 케어 주 → 화면 날짜(1208-D D, HB 12/8) — 셀 케어의 주 열쇠는 월요일이지만 화면에는 **그 주 주일(주일이 주의 첫날)** + ' 주간' 으로 보인다.
   11/30(월) 주 → '11/29 주간' · 범위 '11/29 ~ 12/5'. 모임 날짜(ccMeetDate): 적힌 날짜가 있으면 그것, '모이지 못함' 이면 그 셀 지난 기록에서
   가장 자주 모인 요일을 제출 주의 같은 요일로(기록이 없으면 '' — 날짜 없이). 짐작은 거기까지 — 보고에 날짜가 있는 것은 고치지 않는다. */
const ccSun = mon => addDays(mon, -1);
const wkLab = mon => mdOf(ccSun(mon)) + ' 주간';
const wkSpan = mon => mdOf(ccSun(mon)) + ' ~ ' + mdOf(addDays(mon, 5));
function ccMeetDate(r, W) {
  if (!r) return ''; if (r.date) return r.date; if (r.held !== false || !r.week) return '';
  const key = ccCellKey(r.cell), cnt = {}, last = {};
  (Array.isArray(W) ? W : []).forEach(w => ((w && w.reps) || []).forEach(x => { if (x === r || x.held === false || !x.date || ccCellKey(x.cell) !== key) return;
    const d = dowOf(x.date); cnt[d] = (cnt[d] || 0) + 1; if (!last[d] || x.date > last[d]) last[d] = x.date; }));
  let best = -1; Object.keys(cnt).forEach(k => { const d = +k; if (best < 0 || cnt[d] > cnt[best] || (cnt[d] === cnt[best] && last[d] > last[best])) best = d; });
  return best < 0 ? '' : addDays(ccSun(r.week), best);
}
// 목사님 확인 필요인데 아직 확인 안 된 것(A — 확인 상태는 안 보이고 '필요' 만, 확인된 것은 세지 않음)
function ccNeed(n) { return !!(n && n.hot && !n.ack); }
/* 보고 글 칠하기(1202-U ⑤ 8-1 · 물음 1 · 3) — 글을 조각으로 나눠 준다(화면이 esc 해서 그림). { x, ask, nm }
   나온 분 = '이름 + 성도님 · 형제 · 자매 · 학생 · 권사님 · 집사님' 꼴만(이름 2 ~ 4자 · 앞은 한글이 아님). 끝 글자 는 · 은 · 한 · 던 · 운 · 인 · 된 · 할 · 을 · 의(HB) + 부 · 신('중고등부 학생' · '새로 오신 성도님') = 이름 ✗,
   부서 · 갈래 말('새가족 성도님' · '중고등부 학생')도 이름 ✗ — 짐작으로 찾지 않는다. ⚠️ 뒤돌아보기(?<=) 꼴은 옛 아이폰 사파리가 못 읽어 쓰지 않는다
   부탁 문장 = '~주시면 좋겠습니다 · 주시기 바랍니다 · 부탁드립니다 · 연락이 있으면 좋겠습니다' 로 끝나는 한 문장 */
const CH_NM_RE = /(^|[^가-힣])([가-힣]{2,4}) (성도님|형제|자매|학생|권사님|집사님)/g;
const CH_NM_STOP = ['우리', '모든', '여러', '다른', '이번', '다음', '어린', '새가족', '신입', '청년', '장년', '중등', '고등', '초등', '대학', '남자', '여자', '셀원', '리더', '교회', '담당', '교사', '부산', '분당'];
function chIsName(n) { return n.length >= 2 && n.length <= 4 && !/[는은한던운인된할을의부신]$/.test(n) && !CH_NM_STOP.includes(n); }
const CH_ASK_RE = /(?:[^\s.!?\n][^.!?\n]*?)?(주시면 좋겠습니다|주시면 감사하겠습니다|주시기 바랍니다|부탁드립니다|연락이 있으면 좋겠습니다)[.!]?/g;
function chNameHits(s) { const out = []; String(s || '').replace(CH_NM_RE, (m, pre, n, t, i) => { if (chIsName(n)) out.push({ i: i + pre.length, j: i + pre.length + n.length, nm: n }); return m; }); return out; }
function chNames(s) { return [...new Set(chNameHits(s).map(h => h.nm))]; }
function chMark(s) {
  s = String(s == null ? '' : s); const ask = [], cut = new Set([0, s.length]);
  s.replace(CH_ASK_RE, (m, _, i) => { ask.push([i, i + m.length]); cut.add(i); cut.add(i + m.length); return m; });
  const nms = chNameHits(s); for (const h of nms) { cut.add(h.i); cut.add(h.j); }
  const pts = [...cut].sort((a, b) => a - b), out = [];
  for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1]; if (a === b) continue;
    const h = nms.find(x => x.i === a && x.j === b); out.push({ x: s.slice(a, b), ask: ask.some(([p, q]) => a >= p && b <= q), nm: h ? h.nm : '' }); }
  return out;
}
// 보고 글 줄 나누기(8-1) — 모든 줄이 '- · •' 로 시작하면 점 목록, 아니면 문단(줄 앞 표시만 뗌)
function chLines(x) { const ls = String(x || '').split('\n').map(l => l.trim()).filter(Boolean), li = ls.length > 0 && ls.every(l => /^[-·•]\s*/.test(l));
  return { list: li, lines: ls.map(l => l.replace(/^[-·•]\s*/, '')) }; }
// 며칠 전(1202-U ③ 14, HB 12/2) — 14일까지 'N일 전' · 15일부터 'M주 전' · 12주부터 'P달 전'(달력 달) · 오늘 · 앞날 · 기준일 모름은 날짜 그대로
function agoLabel(ymd, today) {
  if (!CH_YMD.test(String(ymd || ''))) return ''; if (!CH_YMD.test(String(today || ''))) return mdOf(ymd);
  const n = dayGap(ymd, today); if (n < 0) return mdOf(ymd); if (n === 0) return '오늘'; if (n <= 14) return n + '일 전';
  const w = Math.floor(n / 7); if (w < 12) return w + '주 전';
  const mo = (+today.slice(0, 4) - +ymd.slice(0, 4)) * 12 + (+today.slice(5, 7) - +ymd.slice(5, 7)) - (+today.slice(8, 10) < +ymd.slice(8, 10) ? 1 : 0);
  return Math.max(mo, 2) + '달 전';
}
// 타일 얼굴 — cc = { st: 'out' | 'busy' | 'ok' | 'err', err, rep(ccWeeks), notes(ccNoteWeeks) }
function ccFace(t, cc, today) {
  cc = cc || { st: 'out' }; const st = cc.st, news = t.id === 'news';
  if (st !== 'ok') return { state: st === 'out' ? 'login' : st, chip: st === 'out' ? '로그인' : st === 'err' ? '오류' : '', warn: st === 'err', head: '',
    title: st === 'busy' ? '셀 케어를 읽는 중입니다' : st === 'err' ? String(cc.err || '').split('\n')[0] : '교회 로그인이 필요합니다',
    sub: st === 'out' ? (t.what || '') : st === 'err' ? String(cc.err || '').split('\n').slice(1).join(' ') : '', foot: st === 'out' ? '셀 케어와 같은 계정 · 6자리 코드' : '', pill: st === 'out' ? '로그인' : '' };
  if (news) {
    const W = cc.notes || [], all = W.reduce((a, w) => a.concat(w.notes), []), need = all.filter(ccNeed).length;
    if (!all.length) return { state: 'ok', chip: '', head: '', title: '최근 ' + CC_WEEKS + '주 부산 성도 동정이 없습니다', sub: '셀 케어에서 볼 수 있는 동정만 보입니다', foot: '', pill: '없음' };
    const a = W[0].notes[0];
    return { state: 'ok', chip: need ? '확인 필요 ' + need : agoLabel(a.date, today), warn: !!need, head: [mdOf(a.date), a.how].filter(Boolean).join(' · '), title: [a.who, a.cat].filter(Boolean).join(' · '),
      sub: mtShort(a.x, 40), foot: '동정 ' + all.length + '건', dots: Math.min(W.length, 6), badge: need || undefined, pill: mdOf(a.date) + (a.who ? ' ' + a.who : '') };
  }
  const W = cc.rep || [], n = W.reduce((a, w) => a + w.reps.length, 0);
  if (!n) return { state: 'ok', chip: '', head: '', title: '최근 ' + CC_WEEKS + '주 부산 셀 보고가 없습니다', sub: '제출된 보고만 보입니다', foot: '', pill: '없음' };
  const w = W[0], cur = today && w.week === monOf(today), hot = w.reps.reduce((a, r) => a + r.hot, 0), met = w.reps.filter(r => r.held === true).length, miss = w.reps.filter(r => r.held === false).length;
  // 1202-U ③ 13: 첫 줄 = 보고를 낸 셀 수(같은 셀 두 편은 하나) · 큰 글 = 낸 셀만 '리더 셀'(ccCellTag) · 넷째 줄 = 가장 늦은 제출일. 관심 필요는 알약 · 배지로
  const cells = [...new Map(w.reps.map(r => [ccCellKey(r.cell), r])).values()], last = w.reps.reduce((a, r) => (r.sAt > a ? r.sAt : a), '');
  return { state: 'ok', chip: hot ? '관심 ' + hot : wkLab(w.week), warn: !!hot, head: (cur ? '이번 주' : wkLab(w.week)) + ' 셀 보고 ' + cells.length + '셀',
    title: mtShort([...new Set(cells.sort((a, b) => ccCellRank(a.cell) - ccCellRank(b.cell)).map(r => ccCellTag(r.cell, '', cc.ccl)))].join(' · '), 60),
    sub: ['모임 ' + met, miss ? '못 모임 ' + miss : '', '참석 ' + w.reps.reduce((a, r) => a + r.nP, 0)].filter(Boolean).join(' · '), foot: last ? mdOf(last) + ' 제출' : '', dots: Math.min(W.length, 6),
    badge: hot || undefined, pill: mdOf(ccSun(w.week)) + ' ' + cells.length + '셀' };
}
/* 본인만 보는 사본(HB 12/2) — 한 장 = 한 주 · 한 갈래(c 셀 보고 · n 동정), j = 셀 케어가 준 꼴 그대로(글). 받을 때마다 그 주 글이 다르면 바꿔 끼우고(원본 고침 · 지움을 따라감),
   이번 주 포함 12주 지난 것은 지운다. 받은 기간 안에서 통째로 사라진 주는 지우되 한 번에 CC_DEL_MAX 까지 — 넘거나 받은 것이 비면 지우지 않는다(바깥 자료로 지우기 상한). */
function ccKeepFrom(today) { return addDays(monOf(today), -7 * (CC_KEEP_W - 1)); }
function ccWeekOf(k, x) { return k === 'c' ? (ccReport(x) || {}).week || '' : (ccNote(x) || {}).week || ''; }
function ccCopyPlan(k, live, copies, today, rng) {
  const keep = ccKeepFrom(today), by = {}, L = (Array.isArray(live) ? live : []).filter(x => ccWeekOf(k, x));
  for (const x of L) { const w = ccWeekOf(k, x); (by[w] = by[w] || []).push(x); }
  const mine = (Array.isArray(copies) ? copies : []).filter(c => c && c.k === k && c.id), have = {}; for (const c of mine) have[c.id] = c;
  const put = Object.keys(by).sort().filter(w => w >= keep).map(w => ({ id: k + '_' + w, week: w, j: JSON.stringify(by[w]) })).filter(p => p.j.length <= CC_J_MAX && (!have[p.id] || have[p.id].j !== p.j));
  const old = mine.filter(c => !c.week || c.week < keep).map(c => c.id);
  const gone = mine.filter(c => c.week >= keep && rng && c.week >= rng.p_since && c.week <= rng.p_until && !by[c.week]).map(c => c.id), hold = gone.length > CC_DEL_MAX || (!L.length && gone.length > 0);
  return { put, del: old.concat(hold ? [] : gone), held: hold ? gone.length : 0 };
}
function ccFromCopies(docs, today) {
  const keep = ccKeepFrom(today), out = { rep: [], notes: [], at: 0 };
  for (const d of Array.isArray(docs) ? docs : []) { if (!d || typeof d.j !== 'string' || !d.week || d.week < keep || (d.k !== 'c' && d.k !== 'n')) continue; let v; try { v = JSON.parse(d.j); } catch (_) { continue; }
    if (!Array.isArray(v)) continue; out.at = Math.max(out.at, +d.at || 0); (d.k === 'c' ? out.rep : out.notes).push(...v); }
  return out;
}
// 미리보기(?demo=1) · 시험용 — 셀 케어 시험 자료와 같은 칸 이름 · UTC 시각. 이름은 모두 지어낸 것
function ccDemo(today) {
  const m0 = monOf(today), wk = i => addDays(m0, -7 * i), ts = (d, h) => d + 'T' + String(h).padStart(2, '0') + ':00:00.000+00:00', id = n => '00000000-0000-4000-a000-' + String(n).padStart(12, '0');
  const A = (n, name, status, why) => ({ member_id: id(700 + n), name, status, absence_reason: why || null });
  const N = (n, mid, name, cats, content, need, rel) => ({ id: id(800 + n), member_id: id(700 + mid), name, categories: cats, content, related_name: rel ? rel[0] : null, relation_kind: rel ? rel[1] : null, needs_attention: !!need, created_at: ts(addDays(wk(0), 1), 12) });
  const R = (n, i, cell, st, rv, held, att, notes, more) => Object.assign({ id: id(500 + n), cell_id: id(10 + n), cell_name: cell, week_start: wk(i), status: st, review_status: rv, meeting_held: held,
    meeting_date: held ? addDays(wk(i), 1) : null, meeting_time: held ? '20:00' : null, meeting_place: held ? '셀리더 댁' : null, meeting_cancel_reason: held ? null : '셀리더 가족 행사로 모이지 못했습니다.',
    grace_notes: held ? '말씀을 함께 읽고 감사 제목을 나눴습니다.' : null, grace_none: !held, submitted_at: ts(addDays(wk(i), 1), 13), reviewed_at: rv === 'reviewed' ? ts(addDays(wk(i), 2), 3) : null,
    updated_at: rv === 'reviewed' ? ts(addDays(wk(i), 2), 3) : ts(addDays(wk(i), 1), 13), attendance: att, care_notes: notes }, more || {});
  const reports = [
    R(5, 0, '부산 청년1셀', 'submitted', 'reviewed', true, [A(6, '윤가상', 'present'), A(7, '차예시', 'present'), A(8, '남시험', 'unknown')],
      [N(4, 7, '차예시', ['faith'], '나의 노력이 아니라 주의 은혜가 중요하다는 것이 조금씩 실감 난다고 했습니다.')]),
    R(1, 0, '부산 여장년1셀', 'submitted', 'pending', true, [A(1, '김예시', 'present'), A(2, '이샘플', 'absent', '출장'), A(3, '박가상', 'present')],
      [N(1, 2, '이샘플', ['work_school'], '다음 달 부서 이동이 있어 바쁘다고 합니다.'), N(2, 1, '김예시', ['health', 'family'], '어머님이 다음 주 수술하십니다. 교역자님 연락이 있으면 좋겠습니다.', true, ['김어머님', '부모'])]),
    R(2, 0, '부산 남장년2셀', 'submitted', 'reviewed', false, [], []),
    R(3, 1, '부산 여장년1셀', 'revision_requested', 'pending', true, [A(1, '김예시', 'present'), A(2, '이샘플', 'present'), A(3, '박가상', 'unknown')], [N(3, 3, '박가상', ['update'], '새 직장에 적응 중입니다.')]),
    R(4, 2, '부산 청년2셀', 'submitted', 'not_required', true, [A(4, '최시험', 'present'), A(5, '정예시', 'absent', '감기')], [])];
  const P = (n, i, d, person, cat, content, need, how, by, ack) => ({ id: id(600 + n), met_on: addDays(wk(i), d), person_name: person, category: cat, content, needs_pastor: !!need, visit_method: how,
    author_name: by, acknowledged_name: ack || null, acknowledged_at: ack ? ts(addDays(wk(i), d + 1), 0) : null, created_at: ts(addDays(wk(i), d), 2) });
  const notes = [P(1, 0, 0, '최예시', 'health', '주일 예배 후 만나 뵀습니다. 허리 통증으로 오래 앉아 계시기 힘들다고 하십니다.', false, 'in_person', '박예시'),
    P(2, 1, 6, '정샘플', 'family', '자녀 진로 문제로 상담했습니다. 다음 교역자께서 한 번 더 안부를 물어 주시면 좋겠습니다.', true, 'phone', '이시험', '담임 목사님'),
    P(3, 1, 4, '한가상', 'care_needed', '혼자 지내셔서 반찬을 챙겨 드리면 좋겠습니다.', true, 'text', '박예시')];
  return { reports, notes };
}

/* ---- 교역자 화면으로 보기 (1212-V, HB 12/12) — 관리자가 그분 눈으로 미리 본다. 보기만 · 아무것도 저장하지 않는다 ----
   그분으로 로그인하는 것이 아니다 — HB 세션 안에서 책을 그분 화면 책(vaBook = 교역자 앱의 staffView 와 같은 길)으로 바꿔 그릴 뿐.
   만든 책은 깊은 사본이라 화면 쪽 어디서 고쳐도 HB 책(원본)에 닿지 않는다. 판단은 여기 한 곳 · 배선(저장 막기)은 앱 VA. */
const VA_SELF = ['bell', 'rpopen', 'notion', 'chlogin', 'chsend', 'chverify', 'chread', 'ccread', 'chout', 'login', 'glogin', 'logout'];   // 본인만 쓰는 것 — 미리보기에서는 열지 않는다(logout 은 앱이 '미리보기 나가기' 로 바꾼다)
const VA_WRITE = ['avadd', 'ktnew', 'ktedit', 'ktsave', 'ktdel', 'kttok', 'chdone', 'chundo', 'adtxedit', 'adtxreset', 'baadd', 'basave', 'baundo'];   // 쓰는 것
const VA_BA_VIEW = ['bagrid', 'baname', 'bagraph', 'gso'];   // 출석 입력 판 안에서도 읽기만 하는 표 · 현황 단추(1213-5)
const VA_PANE_VIEW = ['myavail', 'nob', 'rpush', 'batt', 'home', 'namefmt', 'alset'];   // 열어서 보기만 — 안에서는 닫기뿐
function vaStaffDoc(staffs, person) {
  const em = String((person && person.email) || '').toLowerCase(); if (!em) return null;
  return (staffs || []).find(d => d && String(d.email || '').toLowerCase() === em) || null;
}
// 그분 화면 책 = 교역자 앱과 같은 길(받아들이기 → 금액 · 기한 걷기) + 깊은 사본. 넣은 책(HB 것)은 고치지 않는다
function vaBook(book, staffs) { return JSON.parse(JSON.stringify(hidePriv(absorb(book, staffs || []).book))); }
// 그분 화면 취향 — 그분 칸(staff 문서)의 ui, 없으면 교역자 처음 값. HB 의 ui 는 건드리지 않는다
function vaUi(doc) { return normUi(doc && doc.ui, true); }
function vaNoMail(person) { return !(person && String(person.email || '').trim()); }
// 미리보기 중 누름 판단 — 막으면 '' 아닌 까닭('write' = 보기만 · 'self' = 본인만 쓰는 것). o = { act, pane(열린 판 종류), inPane, edit(방문 판 고치는 중), vsec, adsbs }
function vaClickNo(o) {
  o = o || {}; const a = String(o.act || ''), pk = String(o.pane || '');
  if (VA_SELF.includes(a)) return 'self';
  if (VA_WRITE.includes(a) || o.adsbs) return 'write';
  const shut = ['closepane', 'close', 'closelb', 'vback'].includes(a);
  if (o.inPane && VA_PANE_VIEW.includes(pk)) return shut || (pk === 'batt' && VA_BA_VIEW.includes(a)) ? '' : 'write';
  if (o.inPane && pk === 'visit') { if (o.edit) return shut ? '' : 'write'; if (o.vsec) return 'write'; }   // 방문 판 — 고치기에 들어가는 것(vsec)부터 막는다
  return '';
}
function vaBarText(name) { return `${name}님 화면으로 보는 중 · 보기만 · 저장되지 않습니다`; }

return { APP_VERSION, RP_MAX, RP_LATE, RP_APP, rpNorm, rpOne, rpDefault, rpDue, rpNext, rpNeeds, rpMine, rpMsg, rpLink, rpPreview, rpYmd, gsUnpack, pickDoc, normBook, ktList, ktStaff, visitSun, teamOf, CHG_QUIET, chgNorm, chgOf, chgPut, chgLines, chgMsg, personByEmail, bellAdd, nobRemind, nobNeed, nobMsg, nobHorizon, pnoDue, BA_ALATE, BA_TICK, baSlots, baAlarm, baNextAlarm, baAlarmMiss, baAlarmMsg, baHbMsg, baHave, baSvcs };
})();
