// 교역자 로테이션 알림 (1123-B B4) — 앱 rotation-core 의 rp… · 서버 wallet-functions/src/rotapush-core.js · rotapush.js
// 이름은 모두 지어낸 것이다 (공개 저장소). 날짜는 실제 달력(2026-12-04 금 · 12-06 주일).
//
// 지키는 것:
//   ① 한 벌: 서버가 쓰는 rotation-core.gen.js 는 앱 rotation-core 를 그대로 뗀 것(낡으면 실패 → ./tools/make-rotapush-core.sh)
//   ② 설정 다듬기: 기본(E1 줄마다 · E2 예배 인도 · 음향 · 봉독 · 2부 · 전날 20:00) · 모르는 값 버림 · 개수 상한 · 같은 때 한 번 · 같은 id
//   ③ 보낼 때(한국 시각): 주일 예배 전날 = 토 · 금요 전날 = 목 · 당일 · 여러 때 · 꺼진 알림 없음 · 경계(from 제외 · to 포함) · 다음 때
//   ④ 알림 글: 줄마다 · 한 줄로 · 여러 예배면 예배 이름 · 중계 · 교역자 · 카톡 글(ktFill 그대로) · 고른 것이 없으면 안 보냄 · 제목(내일 · 오늘)
//   ⑤ 서버 한 사람 처리: 그 때 보냄 · 두 번 안 보냄 · 10분 넘게 늦은 것 버림 · 내 부산 주만 · 팀에서 빠지면 끔 · 책은 필요할 때만 읽음
//   ⑥ 팀인가: 주인 · 확인된 이메일(대소문자 무관) · 확인 안 됨 · 명단 밖
//   ⑦ 서버가 쓰는 곳은 rotapush/{uid} + 책 문서의 chg · chgAt 비우기뿐 · BLOCK7 알림(users · pushTokens · b7plan)과 안 섞임 · 1분 틱에 얹음 · 책 · 시트 표는 읽기만
//   ⑨ 내 자리 변경 알림(1128 F1): 1시간 묶기 · 한 분께 한 통 · 주인 · 팀 밖 · 스위치 끔 · 기기 없음은 안 보냄 · 보내기 전 되돌림 다시 봄 · 먼저 비우고 보냄 · core 한 벌
//   ⑩ 부산 불가한 날 알림(1130 ⑨-2): 셋째 월요일 · 마감 전날 10시 창 · 아직인 분께만 · 같은 달 같은 때 한 번 · 창 밖은 아무것도 안 읽음 · HB 현황 /team(주인만 · 이메일 · 켜짐만)
//   ⑪ 종 알림 기록(1207-R R6b): 보낼 사람 = 푸시 켠 분 + 교역자 칸 이메일 · HB 몫 없음 · 남의 변경 안 섞임 · 기록은 bell/{uid} 에 bellAdd 로만
//   ⑫ 출석부 입력 알림(1204 ⑤): 5분마다만 attAt 칸 묻기 · 걸린 책만 · attAt 먼저 옮김 · 시트는 rotaAtt 와 같은 읽기(attread.gen) · 담당 교역자 + HB 요약 · 같은 때 한 번(rotapush/{HB}.atl) · 이름 · 출석 내용 없음
//   ⑧ 앱: 메뉴 → 계정 → 내 알림 · 워커 /rotation/sw.js(누르기 처리가 먼저) · 누르면 그 판(?rp=) · 교역자도 씀 · 설정은 서버에만(책 · ui · staff 안 씀)
const fs = require('fs'), path = require('path'), vm = require('vm');
const { makeScorer } = require('./_load');
const sc = makeScorer();
const RD = n => fs.readFileSync(path.join(__dirname, '..', n), 'utf8');
const HTML = RD('rotation/index.html'), GEN = RD('wallet-functions/src/rotation-core.gen.js');
const SRV = RD('wallet-functions/src/rotapush.js'), CORE = RD('wallet-functions/src/rotapush-core.js'), TICK = RD('wallet-functions/src/study.js'), IDX = RD('wallet-functions/src/index.js');
const SW = RD('rotation/sw.js');
const C = require(path.join(__dirname, '..', 'wallet-functions', 'src', 'rotapush-core.js'));
const R = C.R, J = v => JSON.parse(JSON.stringify(v));
const m = HTML.match(/<script id="rotation-core">([\s\S]*?)<\/script>/);
const ctx = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN, TextEncoder, TextDecoder };
vm.createContext(ctx);
vm.runInContext(m[1] + '\nthis.A = { rpNorm, rpOne, rpDefault, rpNewId, rpWhen, rpHm, rpDue, rpNext, rpNeeds, rpMine, rpMsg, rpLink, rpLinkRead, rpPreview, rpSummary, rpWhenText, rpYmd, RP_DEF, RP_MAX, RP_ROLES, ktFill, KT_BASE };', ctx);
const A = ctx.A;
const ms = s => Date.parse(s + '+09:00'), iso = x => new Date(x + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');

console.log('\n① 한 벌');
sc.eq('① 서버 core 는 앱 rotation-core 를 그대로 뗀 것 (다르면 ./tools/make-rotapush-core.sh)', GEN.includes(m[1].replace(/\s+$/, '')), true);
sc.eq('① 서버 core 의 판 = 앱 판 · 손으로 고치지 말라는 머리글', [R.APP_VERSION === (HTML.match(/const APP_VERSION = '([^']+)'/) || [])[1], /손으로 고치지 말 것/.test(GEN.slice(0, 300))], [true, true]);
sc.eq('① 서버는 같은 판단을 다시 쓰지 않는다(rpMsg · rpDue 는 core 에만)', [/function rp(Msg|Due|Next|Norm)\b/.test(SRV + CORE), /R\.rpMsg\(/.test(CORE), /R\.rpDue\(/.test(CORE)], [false, true, true]);
sc.eq('① 앱과 서버가 같은 답(같은 입력)', J(R.rpNorm([{ svcs: ['fri', 'x'] }])), J(A.rpNorm([{ svcs: ['fri', 'x'] }])));

console.log('\n② 설정 다듬기');
sc.eq('② 기본 = 주일 섬김 · 2부 · 예배 인도 · 음향 · 합독 · 줄마다 · 전날 20:00 · 모든 주 · 예배별 (E1 · E2)', J(A.rpDefault()),
  { id: 'a1', n: '주일 섬김', on: true, svcs: ['2'], roles: ['예배 인도', '음향', '합독'], shape: 'lines', kt: '', when: [{ d: -1, t: '20:00', w: 'all' }], open: 'svc' });
const n1 = A.rpNorm([{ id: 'x!', svcs: ['LL', 'zz', 'fri'], roles: ['봉독', '없는것', '교역자'], shape: '??', when: [{ d: 0, t: '7:05' }, { d: 0, t: '07:05' }, { d: 5, t: '25:00', w: 'mine' }], open: 'no' }]);
sc.eq('② 모르는 값 버림 · 차례는 표 차례(금요 → LL · 교역자 먼저) · 7:05 → 07:05 · 같은 때 한 번 · 틀린 날 · 시각은 기본 · 틀린 id 는 a1', J(n1[0]),
  { id: 'a1', n: '알림', on: true, svcs: ['fri', 'LL'], roles: ['교역자', '합독'], shape: 'lines', kt: '', when: [{ d: 0, t: '07:05', w: 'all' }, { d: -1, t: '20:00', w: 'mine' }], open: 'svc' });
sc.eq('② 예배를 다 빼면 2부 · 때가 없으면 전날 20:00 · 이름은 20자', (() => { const x = A.rpOne({ svcs: [], when: [], n: '가'.repeat(30) }); return [x.svcs, J(x.when), x.n.length]; })(), [['2'], [{ d: -1, t: '20:00', w: 'all' }], 20]);
sc.eq('② 알림 6개 · 때 4개까지 · 같은 id 는 새 id', (() => { const L = A.rpNorm(Array.from({ length: 9 }, () => ({ id: 'a1', when: [1, 2, 3, 4, 5, 6].map(h => ({ d: 0, t: h + ':00' })) })));
  return [L.length, L[0].when.length, L.map(x => x.id).join(',')]; })(), [6, 4, 'a1,a2,a3,a4,a5,a6']);
sc.eq('② 새 id 는 빈 번호 · 없는 목록도', [A.rpNewId([{ id: 'a1' }, { id: 'a3' }]), A.rpNewId(null)], ['a2', 'a1']);
sc.eq('② 목록 한 줄 글', [A.rpSummary(A.rpDefault()), A.rpWhenText({ d: 0, t: '07:00', w: 'mine' })], ['2부 — 예배 인도 · 음향 · 합독 — 전날 20:00', '당일 07:00 · 내 부산 주만']);

console.log('\n③ 보낼 때 (한국 시각)');
const sunA = A.rpDefault(), friA = A.rpOne({ id: 'f', svcs: ['fri'], roles: ['예배 인도'], when: [{ d: -1, t: '20:00' }, { d: 0, t: '07:00' }] });
const now0 = ms('2026-11-30T12:00'), due9 = A.rpDue([sunA, friA], now0, now0 + 9 * 864e5).map(x => [x.key, iso(x.at)]);
sc.eq('③ 9일 안(12/9 정오까지): 금요(12/4) 전날 목 20:00 · 당일 07:00 · 주일(12/6) 전날 토 20:00 — 때 차례', J(due9),
  [['f|2026-12-04|-1|20:00', '2026-12-03 20:00'], ['f|2026-12-04|0|07:00', '2026-12-04 07:00'], ['a1|2026-12-06|-1|20:00', '2026-12-05 20:00']]);
sc.eq('③ 다음 때 = 가장 가까운 것 · 켠 알림이 없으면 null', [iso(A.rpNext([sunA, friA], now0)), A.rpNext([Object.assign({}, sunA, { on: false })], now0)], ['2026-12-03 20:00', null]);
const at = ms('2026-12-05T20:00');
sc.eq('③ 경계: from 은 빼고 to 는 넣음 (한 틱이 두 번 잡지 않게)', [A.rpDue([sunA], at - 1, at).length, A.rpDue([sunA], at, at + 60e3).length, A.rpDue([sunA], at, at).length], [1, 0, 0]);
sc.eq('③ 이틀 전 · 자정 넘는 것도 한국 시각으로', iso(A.rpDue([A.rpOne({ svcs: ['2'], when: [{ d: -2, t: '23:30' }] })], now0, now0 + 9 * 864e5)[0].at), '2026-12-04 23:30');

console.log('\n④ 알림 글');
const T = { sun: [
  { date: '2026-12-06', svc: '2', relay: false, cells: { '예배인도': ['한도윤'], '싱어1': ['서하늘'], '싱어2': ['유보람'], '음향 & 중계': ['문이든'], '교역자': ['나목사'], '토요모임': ['곡 연습'] } },
  { date: '2026-12-06', svc: '1', relay: true, cells: {} },
  { date: '2026-12-06', svc: 'LL', relay: false, cells: { '예배인도': ['도하율'] } }],
  fri: [{ date: '2026-12-04', name: 'AWAKE', relay: false, cells: { '예배인도': ['이가람'], '음향 & 중계': ['문이든'] } }], roles: { sun: [], fri: [] } };
const V = { sun: [{ date: '2026-12-06', svc: '2', cells: { '봉독': ['고은결'], '안내': ['전하람'], '헌금': ['박새봄', '김라온'] } }, { date: '2026-12-06', svc: 'LL', cells: { '봉독': ['정하늘'] } }], fri: [], roles: { sun: [], fri: [] } };
const base = { team: T, serve: V, date: '2026-12-06', today: '2026-12-05' };
sc.eq('④ 줄마다(기본): 제목 \'내일 부산 주일 2부\' · 한 예배면 예배 이름 없이 · 예배팀 · 예배위원 함께', J(A.rpMsg(sunA, base)), { title: '내일 부산 주일 2부', body: '예배 인도 한도윤\n음향 문이든\n합독 고은결' });
sc.eq('④ 여러 예배면 줄 앞에 예배 이름 · 중계 예배는 \'분당 중계\' · 그 예배에 없는 갈래는 빠짐',
  A.rpMsg(A.rpOne({ svcs: ['1', '2', 'LL'], roles: ['예배 인도', '봉독'] }), base).body, '1부 분당 중계\n2부 예배 인도 한도윤\n2부 합독 고은결\n라이프라인 예배 인도 도하율\n라이프라인 합독 정하늘');
sc.eq('④ 한 줄로: 짧은 이름(인도) · 점으로 · 예배 이름은 LL', A.rpMsg(A.rpOne({ svcs: ['2', 'LL'], roles: ['예배 인도', '헌금'], shape: 'one' }), base).body, '2부 인도 한도윤 · 2부 헌금 박새봄, 김라온 · LL 인도 도하율');
sc.eq('④ 싱어 = 싱어1 · 싱어2 · 토요모임(할 일)은 이름이 아님 · 교역자 갈래는 책에서 온 이름(맨 위)',
  A.rpMsg(A.rpOne({ roles: ['교역자', '싱어'] }), Object.assign({}, base, { staff: ['가목사'] })).body, '교역자 가목사\n싱어 서하늘, 유보람');
sc.eq('④ 금요: 제목은 그 금요 이름 · 당일이면 \'오늘\'', J(A.rpMsg(friA, Object.assign({}, base, { date: '2026-12-04', today: '2026-12-04' }))), { title: '오늘 부산 AWAKE', body: '예배 인도 이가람' });
sc.eq('④ 고른 것이 그 날 표에 없으면 null (보내지 않음) · 표가 없어도 null · 날짜가 틀려도 null',
  [A.rpMsg(A.rpOne({ roles: ['광고'] }), base), A.rpMsg(sunA, { date: '2026-12-06' }), A.rpMsg(sunA, Object.assign({}, base, { date: '12/6' })), A.rpMsg(A.rpOne({ svcs: ['3'] }), base)], [null, null, null, null]);
const kts = [{ id: 'b1', n: '봉독위원', t: A.KT_BASE[0].t }, { id: 'k9', n: '인도', t: '{날} 2부 인도 {2부 예배 인도}\n교역자 {교역자}' }];
sc.eq('④ 카톡 글 모양: 프리셋을 ktFill 그대로 · {본문} 줄은 빠짐(알림 서버는 Monday 를 안 읽음) · {날} = 보내는 날 기준',
  A.rpMsg(A.rpOne({ shape: 'kt', kt: 'b1' }), Object.assign({ kts }, base)).body, '내일 합독위원은 고은결 성도님이십니다.');
sc.eq('④ 카톡 글 {교역자} = 책에서 온 이름 · 프리셋이 없으면 줄마다로(고른 갈래가 없으면 기본 셋)', [A.rpMsg(A.rpOne({ shape: 'kt', kt: 'k9' }), Object.assign({ kts, staff: ['가목사'] }, base)).body, A.rpMsg(A.rpOne({ shape: 'kt', kt: 'zz' }), Object.assign({ kts }, base)).body],
  ['내일 2부 인도 한도윤\n교역자 가목사', '예배 인도 한도윤\n음향 문이든\n합독 고은결']);
sc.eq('④ 미리보기 · 시험: 오늘부터 처음 말할 예배 날', [A.rpPreview(sunA, { team: T, serve: V, today: '2026-12-01' }).date, A.rpPreview(friA, { team: T, serve: V, today: '2026-12-01' }).date, A.rpPreview(A.rpOne({ roles: ['광고'] }), { team: T, serve: V, today: '2026-12-01' })],
  ['2026-12-06', '2026-12-04', null]);
sc.eq('④ 누르면 갈 주소 · 앱이 읽는 꼴 · 모르는 값은 무시', [A.rpLink(A.rpOne({ open: 'ppl' }), '2026-12-06'), J(A.rpLinkRead('?rp=kt&d=2026-12-06')), A.rpLinkRead('?rp=evil'), J(A.rpLinkRead('?x=1&rp=mine'))],
  ['https://sweeter.my/rotation/?rp=ppl&d=2026-12-06', { open: 'kt', date: '2026-12-06' }, null, { open: 'mine', date: '' }]);
sc.eq('④ 책을 읽어야 하는 알림만 책을 읽음(교역자 · 내 부산 주만 · 카톡 글)', [J(A.rpNeeds(sunA)), J(A.rpNeeds(A.rpOne({ roles: ['교역자'] }))), J(A.rpNeeds(A.rpOne({ when: [{ w: 'mine' }] }))), J(A.rpNeeds(A.rpOne({ shape: 'kt' })))],
  [{ book: false, kt: false }, { book: true, kt: false }, { book: true, kt: false }, { book: true, kt: true }]);

console.log('\n⑤ 서버 한 사람 처리');
const book = { people: [{ id: 'p1', name: '가목사', email: 'ga@ex.com', at: 1 }, { id: 'p2', name: '나목사', email: 'na@ex.com', at: 1 }], visits: [{ id: 'v|2026-12-06', date: '2026-12-06', who: ['p1'], at: 1 }] };
function io(o) { const n = { member: 0, tables: 0, book: 0, kts: 0 }; o = o || {};
  return { n, member: async () => (n.member++, o.member !== false), tables: async () => (n.tables++, { team: T, serve: V }), book: async () => (n.book++, book), kts: async () => (n.kts++, kts) }; }
const doc = (alerts, x) => Object.assign({ team: 'HBUID000001', email: 'ga@ex.com', ok: true, on: true, tokens: { tokA: {} }, alerts, last: at - 60e3, fired: [] }, x || {});
(async () => {
  const i1 = io(), r1 = await C.runDue(doc([sunA]), at, i1);
  sc.eq('⑤ 토 20:00 틱: 한 통 · 글 · 누르면 예배별 · 다음 때 = 다음 주 토 20:00 · 보낸 열쇠', [r1.sends.length, r1.sends[0].title, r1.sends[0].link, iso(r1.patch.at), r1.patch.fired, r1.patch.last === at],
    [1, '내일 부산 주일 2부', 'https://sweeter.my/rotation/?rp=svc&d=2026-12-06', '2026-12-12 20:00', ['a1|2026-12-06|-1|20:00'], true]);
  sc.eq('⑤ 책은 안 읽음(기본 알림) · 표는 한 번', [i1.n.book, i1.n.tables, i1.n.member], [0, 1, 1]);
  const r2 = await C.runDue(doc([sunA], { last: at - 60e3, fired: r1.patch.fired }), at + 30e3, io());
  sc.eq('⑤ 틱이 겹쳐도 두 번 안 보냄(보낸 열쇠)', r2.sends.length, 0);
  const r3 = await C.runDue(doc([sunA], { last: at - 3600e3 }), at + 11 * 60e3, io());
  sc.eq('⑤ 10분 넘게 늦은 것은 버림 — 그래도 다음 때는 셈', [r3.sends.length, iso(r3.patch.at)], [0, '2026-12-12 20:00']);
  const mine = A.rpOne({ id: 'm', roles: ['봉독'], when: [{ d: -1, t: '20:00', w: 'mine' }] });
  const r4 = await C.runDue(doc([mine]), at, io()), r5 = await C.runDue(doc([mine], { email: 'NA@ex.com' }), at, io());
  sc.eq('⑤ 내 부산 주만: 그 주 부산 일정에 든 분(가목사)만 · 이메일 대소문자 무관 · 안 든 분은 조용히(그래도 열쇠는 적음)', [r4.sends.length, r5.sends.length, r5.patch.fired.length], [1, 0, 1]);
  const i6 = io({ member: false }), r6 = await C.runDue(doc([sunA]), at, i6);
  sc.eq('⑥ 팀 명단에서 빠지면 보내지 않고 끔', [r6.sends.length, !!r6.off, r6.patch.on, r6.patch.at, i6.n.tables], [0, true, false, null, 0]);
  const i7 = io(), r7 = await C.runDue(doc([sunA]), at - 3 * 3600e3, i7);
  sc.eq('⑤ 보낼 것이 없는 틱은 아무것도 안 읽음 · 기기가 없으면 다음 때 없음', [i7.n.member + i7.n.tables + i7.n.book, (await C.runDue(doc([sunA], { tokens: {} }), at, io())).patch.at], [0, null]);
  const i8 = io(), r8 = await C.runDue(doc([A.rpOne({ id: 'k', shape: 'kt', kt: 'k9' })]), at, i8);
  sc.eq('⑤ 카톡 글: 프리셋 · 책(교역자)을 한 번씩 읽어 그 글', [r8.sends[0].body, i8.n.kts, i8.n.book], ['내일 2부 인도 한도윤\n교역자 가목사', 1, 1]);
  const t9 = await C.testMsg(friA, ms('2026-12-01T09:00'), io(), 'ga@ex.com'), t10 = await C.testMsg(A.rpOne({ roles: ['광고'] }), ms('2026-12-01T09:00'), io(), 'ga@ex.com');
  sc.eq('⑤ 시험: 다음에 말할 예배의 글을 [시험] 으로 · 없으면 그렇다고', [t9.title, t9.date, /찾지 못했습니다/.test(t10.body)], ['[시험] 12/4 부산 AWAKE', '2026-12-04', true]);
  sc.eq('⑤ 상태 글: 이 기기 포함 · 켠 기기 수 · 기기가 없으면 꺼짐', [J(C.statusOf(doc([sunA], { at: 5 }), 'tokA')), C.statusOf({}, '').on],
    [{ on: true, devices: 1, mine: true, alerts: J([sunA]), next: 5, sent: 0, err: '', chg: true }, false]);
  sc.eq('⑤ 저장: 다듬고 다음 때 · 기기가 없으면 at 없음', [iso(C.setPatch(doc([]), [{ svcs: ['2'] }], now0).at), C.setPatch({}, [{}], now0).at, C.setPatch(doc([]), [{ svcs: ['2'] }], now0).alerts[0].n], ['2026-12-05 20:00', null, '알림']);
  const f = C.fcmOf(['t'], r1.sends[0]);
  sc.eq('⑤ 메시지: Urgency high · TTL · 누르면 그 주소 · 알림마다 tag · data.type rota', [f.webpush.headers.Urgency, f.webpush.fcmOptions.link, f.webpush.notification.tag, f.data.type, f.notification.body],
    ['high', r1.sends[0].link, 'rota-a1-2026-12-06', 'rota', '예배 인도 한도윤\n음향 문이든\n합독 고은결']);

  console.log('\n⑥ 팀인가');
  const top = { team: ['ga@ex.com'] };
  sc.eq('⑥ 주인(uid 같음) · 확인된 이메일(대소문자 무관) · 확인 안 됨 · 명단 밖 · 문서 없음 · 틀린 팀 id',
    [C.memberOk(top, { uid: 'HBUID000001' }, 'HBUID000001'), C.memberOk(top, { uid: 'u2', email: 'GA@EX.COM', ok: true }, 'HBUID000001'), C.memberOk(top, { uid: 'u2', email: 'ga@ex.com', ok: false }, 'HBUID000001'),
     C.memberOk(top, { uid: 'u3', email: 'x@ex.com', ok: true }, 'HBUID000001'), C.memberOk(null, { uid: 'u2', email: 'ga@ex.com', ok: true }, 'HBUID000001'), C.memberOk(top, { uid: 'u2', email: 'ga@ex.com', ok: true }, '../x')],
    [true, true, false, false, false, false]);

  console.log('\n⑦ 서버가 하는 일');
  const writes = SRV.split('\n').filter(l => /\.(set|update)\(/.test(l));
  const CHG_CLEAR = 'tx.update(tref, { chg: FieldValue.delete(), chgAt: FieldValue.delete() });';   // 내 자리 변경 알림(1128 F1) — 책 문서에서는 기록 두 칸을 비우기만
  const ATT_AT = /(tx\.update\(tref, |await tref\.update\()\{ attAt: nx == null \? FieldValue\.delete\(\) : nx \}\)/, ATL = /tx\.(update|set)\(href, \{ (team, )?atl \}\)/;   // 출석부 알림(1204 ⑤) — 책 문서에는 다음 때 한 칸 · 기록은 rotapush/{HB}.atl
  sc.eq('⑦ 쓰는 곳은 rotapush/{uid}(ref(…)) + 책 문서의 chg · chgAt 비우기 한 줄 + attAt(다음 출석부 알림 때) 두 줄 + 종 기록 bell/{uid}(R6b) 뿐 — 책 · 시트 표 · 프리셋 · users 에 안 씀 · 문서 지우기 없음',
    [writes.length >= 7, writes.every(l => /ref\((uid|who\.uid|s\.uid)\)\.(set|update)\(|tx\.update\(ref\(uid\)|tx\.set\(bref, R\.bellAdd\(/.test(l) || l.trim().startsWith(CHG_CLEAR) || ATT_AT.test(l) || ATL.test(l)), writes.filter(l => l.includes('tref')).length, /\)\.delete\(\)/.test(SRV.replace(/FieldValue\.delete\(\)/g, ''))], [true, true, 3, false]);
  const code = x => x.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  sc.eq('⑦ BLOCK7 알림과 안 섞임(users · pushTokens · b7plan 없음 — 주석 빼고 코드에서) · rota 는 읽기만', [/users\/|pushTokens|b7plan/.test(code(SRV + CORE)), /doc\(`rota\/[^`]*`\)\.(set|update|delete)/.test(SRV)], [false, false]);
  sc.eq('⑦ 1분 틱(studyTick)에 얹음 · 함수 rotapush 내보냄 · 1분마다 at <= 지금 만 물음', [/require\("\.\/rotapush"\)\.rotaDue\(\)/.test(TICK), /exports\.rotapush = require\("\.\/rotapush"\)\.rotapush/.test(IDX), /where\("at", "<=", now\)/.test(SRV)], [true, true, true]);
  sc.eq('⑦ 책은 보낼 때 필요한 사람만(io.book) · 팀 확인은 team 칸만(fieldMask)', [/fieldMask: \["team"\]/.test(SRV), (SRV.match(/doc\(`rota\/\$\{team\}`\)\.get\(\)/g) || []).length], [true, 4]);   // 넷째 = 부산 불가한 날 알림(1130 ⑨-2) — 한 달 두 번 10분 창 안에서만(⑩)
  sc.eq('⑦ 잡기(claim) 트랜잭션 · 실패하면 15분 뒤 다시', [/runTransaction/.test(SRV), /claim: now/.test(SRV), /now \+ 15 \* 60e3/.test(SRV)], [true, true, true]);

  console.log('\n⑨ 내 자리 변경 알림 (1128 F1)');
  { const NOW = ms('2026-12-01T10:00'), TEAM = 'HBUID000001', Q = R.CHG_QUIET;
    const bk = { people: [{ id: 'p1', name: '가목사', email: 'ga@ex.com', at: 1 }, { id: 'p2', name: '나목사', email: 'na@ex.com', at: 1 }, { id: 'p0', name: '주인', email: 'hb@ex.com', at: 1 }],
      slots: [{ id: '2026-12-06|sun2|preach', who: ['p2'], at: 9 }, { id: '2026-12-13|sun1|offer', who: ['p1'], at: 9 }, { id: '2026-12-20|sun1|preach', who: ['p0'], at: 9 }], visits: [{ id: 'v|2026-12-06', who: ['p1'], days: '금토일', at: 9 }] };
    const chg = { 'p1|2026-12-06|sun2|preach': { o: '1', t: 1 }, 'p2|2026-12-06|sun2|preach': { o: '', t: 1 }, 'p1|2026-12-13|sun1|offer': { o: '', t: 1 }, 'p1|v|2026-12-06': { o: 'v토일', t: 1 },
      'p2|2026-12-13|sun1|offer': { o: '1', t: 1 }, 'p0|2026-12-20|sun1|preach': { o: '', t: 1 }, 'p2|2026-11-22|sun2|preach': { o: '1', t: 1 } };
    const top = { team: ['ga@ex.com', 'na@ex.com', 'zz@ex.com'], b18: bk, chg, chgAt: NOW - Q };
    const sub = (uid, email, x) => ({ uid, d: Object.assign({ team: TEAM, email, ok: true, on: true, tokens: { ['t-' + uid]: {} } }, x || {}) });
    const subs = [sub('u1', 'ga@ex.com'), sub('u2', 'NA@ex.com'), sub(TEAM, 'hb@ex.com'), sub('u4', 'zz@ex.com'), sub('u5', 'out@ex.com'), sub('u6', 'ga@ex.com', { chg: false }), sub('u7', 'ga@ex.com', { tokens: {} }), sub('u8', 'ga@ex.com', { ok: false })];
    const r = C.chgRun(top, subs, TEAM, NOW);
    sc.eq('⑨ 마지막 변경 뒤 1시간이 지나야 · 기록이 없으면 안 함', [C.chgDue(top, NOW), C.chgDue(Object.assign({}, top, { chgAt: NOW - Q + 1 }), NOW), C.chgDue({ team: [] }, NOW), C.chgDue(null, NOW)], [true, false, false, false]);
    sc.eq('⑨ 한 분께 한 통: 가목사 = 빠짐 · 들어감 · 머무는 날 (날짜 차례) · 누르면 내 일정', r.sends.filter(x => x.uid === 'u1').map(x => [x.toks, x.msg.title, x.msg.body, x.msg.link]),
      [[['t-u1'], '내 섬김 일정이 바뀌었습니다', '12/6(주일) 2부 설교에서 빠지셨습니다\n부산 일정 머무는 날이 12/4(금) ~ 12/6(주일)로 바뀌었습니다\n12/13(주일) 1부 헌금인도에 배정되었습니다', 'https://sweeter.my/rotation/?rp=mine&d=2026-12-06']]);
    sc.eq('⑨ 나목사 = 12/6 들어감 · 12/13 빠짐 (이메일 대소문자 무관)', r.sends.filter(x => x.uid === 'u2').map(x => x.msg.body), ['12/6(주일) 2부 설교에 배정되었습니다\n12/13(주일) 1부 헌금인도에서 빠지셨습니다']);
    sc.eq('⑨ 보내는 분 둘뿐 — HB(주인) · 사람 탭에 없는 이메일 · 팀 밖 · 스위치 끔 · 기기 없음 · 확인 안 된 이메일은 안 보냄', [r.sends.map(x => x.uid), J(r.skip)],
      [['u1', 'u2'], { owner: 1, person: 1, team: 2, switch: 1, off: 1 }]);
    const back = JSON.parse(JSON.stringify(top)); back.b18.slots[0].who = ['p1'];   // 12/6 2부 설교를 되돌림: 가목사 다시 · 나목사 빠짐
    const r2 = C.chgRun(back, [sub('u1', 'ga@ex.com'), sub('u2', 'na@ex.com')], TEAM, NOW);
    sc.eq('⑨ 보내기 전에 지금 책과 다시 맞춤 — 되돌린 것은 빠짐(나목사는 남은 것이 12/13 뿐)', r2.sends.map(x => [x.uid, x.msg.body.split('\n').length, /2부 설교/.test(x.msg.body)]), [['u1', 2, false], ['u2', 1, false]]);
    sc.eq('⑨ 지난 날 줄은 안 셈(11/22) · 기록이 없는 책 → 아무에게도', [/11\/22/.test(r.sends.map(x => x.msg.body).join()), C.chgRun(Object.assign({}, top, { chg: undefined }), subs, TEAM, NOW).sends.length], [false, 0]);
    sc.eq('⑨ 상태에 스위치(없으면 켜짐) · /chg 길은 팀 확인 뒤 · 다른 설정은 안 건드림', [C.statusOf({}, '').chg, C.statusOf({ chg: false }, '').chg,
      SRV.indexOf('p.endsWith("/chg")') > SRV.indexOf('teamCheck(who, team)'), /set\(Object\.assign\(\{\}, base, \{ chg: b\.chg !== false \}\), \{ merge: true \}\)/.test(SRV)], [true, false, true, true]);
    sc.eq('⑨ 서버: rotaDue 끝에 · chgAt 칸만 묻기(select) · 트랜잭션으로 먼저 비우고 보냄 · 팀의 rotapush 만 물음', [
      /await rotaChg\(now\)/.test(SRV), /where\("chgAt", "<=", now - R\.CHG_QUIET\)\.select\("chgAt"\)/.test(SRV),
      SRV.indexOf(CHG_CLEAR) > 0 && SRV.indexOf(CHG_CLEAR) < SRV.indexOf('C.chgRun(top, subs, team, now)'), /collection\("rotapush"\)\.where\("team", "==", team\)/.test(SRV)], [true, true, true, true]);
    sc.eq('⑨ 판단은 core 한 벌(chgLines · chgMsg 는 서버에 따로 없음)', [/function chg(Lines|Msg|Of|Put)\b/.test(SRV + CORE), /R\.chgLines\(/.test(CORE), /R\.chgMsg\(/.test(CORE)], [false, true, true]);
  }

  console.log('\n⑪ 종 알림 기록 (1207-R R6b)');
  { const NOW = ms('2026-12-01T10:00'), TEAM = 'HBUID000001';
    const bk = { people: [{ id: 'p1', name: '가목사', email: 'ga@ex.com', at: 1 }, { id: 'p2', name: '나목사', email: 'na@ex.com', at: 1 }, { id: 'p0', name: '주인', email: 'hb@ex.com', at: 1 }],
      slots: [{ id: '2026-12-06|sun2|preach', who: ['p2'], at: 9 }, { id: '2026-12-20|sun1|preach', who: ['p0'], at: 9 }], visits: [{ id: 'v|2026-12-06', who: ['p1'], days: '금토일', at: 9 }] };
    const chg = { 'p2|2026-12-06|sun2|preach': { o: '', t: 1 }, 'p1|v|2026-12-06': { o: 'v토일', t: 1 }, 'p0|2026-12-20|sun1|preach': { o: '', t: 1 } };
    const top = { team: ['ga@ex.com', 'na@ex.com', 'zz@ex.com'], b18: bk, chg, chgAt: NOW - R.CHG_QUIET };
    const who = [{ uid: 'u1', email: 'ga@ex.com', ok: true }, { uid: 'u2', email: 'NA@ex.com', ok: false }, { uid: 'u2', email: 'na@ex.com', ok: true }, { uid: TEAM, email: 'hb@ex.com', ok: true },
      { uid: 'u4', email: 'zz@ex.com', ok: true }, { uid: 'u5', email: 'out@ex.com', ok: true }];
    const b = C.bellRun(top, who, TEAM, NOW);
    sc.eq('⑪ 남길 분 = 팀 · 책에 이메일이 있는 분 · 그분 몫 줄이 있을 때 — 푸시 기기 · 스위치와 상관없이(교역자 칸 이메일로도) · HB · 팀 밖 · 사람 없음 · 확인 안 된 이메일 ✗ · 같은 uid 한 번',
      b.map(x => [x.uid, x.pid, x.lines.map(l => l.text)]), [['u1', 'p1', ['부산 일정 머무는 날이 12/4(금) ~ 12/6(주일)로 바뀌었습니다']], ['u2', 'p2', ['12/6(주일) 2부 설교에 배정되었습니다']]]);
    const doc = R.bellAdd(null, b[0].lines, b[0].pid, NOW);
    sc.eq('⑪ 기록 모양 = { ls: [{ k(사람 id 뗌) · x · t }], rd: {}, at } — 이름 · 금액 칸 없음', [J(doc), /가목사|ga@ex/.test(JSON.stringify(doc))],
      [{ ls: [{ k: 'v|2026-12-06', x: '부산 일정 머무는 날이 12/4(금) ~ 12/6(주일)로 바뀌었습니다', t: NOW }], rd: {}, at: NOW }, false]);
    sc.eq('⑪ 서버: 보내기 전에 남김 · 팀 교역자 칸은 email 만 물음(select) · 사람마다 bell 한 장 트랜잭션 · 실패해도 푸시는 감', [
      SRV.indexOf('await bellWrite(team, top, subs, now)') > 0 && SRV.indexOf('await bellWrite(team, top, subs, now)') < SRV.indexOf('C.chgRun(top, subs, team, now)'),
      /collection\(`rota\/\$\{team\}\/staff`\)\.select\("email"\)/.test(SRV), /db\(\)\.doc\(`rota\/\$\{team\}\/bell\/\$\{b\.uid\}`\)/.test(SRV), /try \{ await bellWrite/.test(SRV),
      /function bell(Add|Norm|Cards)\b/.test(SRV + CORE), /R\.chgLines\(/.test(CORE)], [true, true, true, true, false, true]);
    sc.eq('⑪ 기록이 없는 책 → 아무에게도 · 빈 who', [C.bellRun(Object.assign({}, top, { chg: undefined }), who, TEAM, NOW).length, C.bellRun(top, [], TEAM, NOW).length, C.bellRun(null, who, TEAM, NOW).length], [0, 0, 0]);
  }

  console.log('\n⑩ 불가한 날 알림 (1130 ⑨-2 · 1207-R R7)');
  {
    const TEAM = 'hbTeam001', P = [{ id: 'pa', name: '가교역', roles: ['busan'], email: 'ga@ex.com' }, { id: 'pb', name: '나교역', roles: ['busan'], email: 'na@ex.com' }, { id: 'pc', name: '다교역', roles: ['preach'], email: 'da@ex.com' }, { id: 'pd', name: '라교역', roles: ['busan', 'offer'], email: 'ra@ex.com' }];
    const top = { team: ['ga@ex.com', 'na@ex.com', 'da@ex.com', 'ra@ex.com'], b18: { people: P, bnok: [{ id: 'k|pb', t: '2027-02-21', at: 3 }] } };
    const sub = (email, o) => Object.assign({ team: TEAM, email, ok: true, on: true, tokens: { t1: { at: 1 } } }, o || {});
    const NOW = ms('2026-12-07T10:01:00'), rem = R.nobRemind(NOW);
    sc.eq('⑩ 때: 날마다 10시 창 · 열쇠 = 그 날 · 창 밖 null(읽지 않음)', [J(rem), R.nobRemind(ms('2026-12-07T11:00:00')), R.nobRemind(ms('2026-12-08T09:59:00')), J(R.nobRemind(ms('2026-12-08T10:00:00')))],
      [{ day: '2026-12-07', key: '2026-12-07' }, null, null, { day: '2026-12-08', key: '2026-12-08' }]);
    const D = (email, o, staff, now, tp) => C.nobDecide(sub(email, o), 'u-' + email[0], tp || top, staff || null, now ? R.nobRemind(now) : rem, now || NOW);
    sc.eq('⑩ 월요일 부산: 아직인 대상만 — 끝 날까지 봄(책 bnok) · 분당만 맡음(여는 날 아님) · 팀 밖 · 확인 안 된 이메일 · 꺼짐 · 기기 없음 · 오늘 이미 봄은 안 보냄',
      [D('ga@ex.com').why, D('na@ex.com').why, D('da@ex.com').why, D('zz@ex.com').why, D('ga@ex.com', { ok: false }).why, D('ga@ex.com', { on: false }).why, D('ga@ex.com', { tokens: {} }).why, D('ga@ex.com', { nob: ['2026-12-07'] }).why],
      ['send', 'none', 'none', 'team', 'team', 'off', 'off', 'done']);
    const msg = D('ga@ex.com').msg;
    sc.eq('⑩ 부산 글(HB 원문) · 누르면 부산 판', [msg.title, msg.body, msg.link], ['부산 불가한 날 체크', '2월 21일까지의 부산 일정 중 불가한 날짜를 오늘까지 체크해주세요.', 'https://sweeter.my/rotation/?nob=bs']);
    sc.eq('⑩ 교역자 칸에서 끝 날까지 봄(책에 아직 안 옮겨도) → 안 보냄 · 화요일은 부산 안 보냄', [D('ga@ex.com', {}, { email: 'ga@ex.com', nob: { thru: { t: '2027-02-21', at: 9 } } }).why, D('ga@ex.com', {}, null, ms('2026-12-08T10:00:00')).why], ['none', 'none']);
    const T10 = ms('2026-12-10T10:00:00'), T19 = ms('2026-12-19T10:00:00');
    sc.eq('⑩ 분당: 여는 날(12/10) · 마감 전날(12/19)에 분당 맡는 아직인 분만 · 교역자 칸 완료면 안 보냄 · 그 사이 날은 안 보냄',
      [D('da@ex.com', {}, null, T10).msg.body, D('da@ex.com', {}, null, T19).msg.body, D('ga@ex.com', {}, null, T10).why,
       D('da@ex.com', {}, { email: 'da@ex.com', nob: { '2027-01': { p: [], pk: 9, pat: 9 } } }, T10).why, D('da@ex.com', {}, null, ms('2026-12-15T10:00:00')).why, D('da@ex.com', {}, null, T10).msg.link],
      ['1월 분당 자리를 못 맡는 날을 12/20(주일)까지 체크해주세요.', '내일(12/20(주일))이 1월 분당 불가한 날 마감입니다.', 'none', 'none', 'none', 'https://sweeter.my/rotation/?nob=pg']);
    const top2 = { team: top.team, b18: Object.assign({}, top.b18, { pnw: [{ id: 'w', o: 14, c: 18, at: 1 }] }) }, T14 = ms('2026-12-14T10:00:00');
    const both = D('ra@ex.com', {}, null, T14, top2);
    sc.eq('⑩ 팀마다 기간(책 pnw) · 둘 다 걸리면 한 통 두 줄 · HB 주인도 대상이면 받음(책에 바로 적은 것으로 봄)',
      [D('da@ex.com', {}, null, T10, top2).why, D('da@ex.com', {}, null, T14, top2).why, both.msg.title, both.msg.body.split('\n').length, both.msg.link,
       C.nobDecide(Object.assign(sub('na@ex.com'), { team: 'hbOwner01' }), 'hbOwner01', top, null, rem, NOW).why, C.nobDecide(Object.assign(sub('ga@ex.com'), { team: 'hbOwner01' }), 'hbOwner01', top, null, rem, NOW).why],
      ['none', 'send', '불가한 날 체크', 2, 'https://sweeter.my/rotation/?nob=bs', 'none', 'send']);
    sc.eq('⑩ 본 열쇠는 14개까지 · 같은 열쇠 한 번 · 옛 열쇠는 밀려 사라짐', [C.nobKeys({ nob: ['2027-01|open', 'x'] }, '2026-12-07'), C.nobKeys({ nob: Array.from({ length: 20 }, (_, i) => 'k' + i) }, '2026-12-07').length, C.nobKeys({ nob: ['2026-12-07'] }, '2026-12-07')],
      [['2027-01|open', 'x', '2026-12-07'], 14, ['2026-12-07']]);
    sc.eq('⑩ HB 현황 /team: 이메일 · 켜짐만(주인 빼고 · 등록 번호 · 설정 안 내보냄)', J(C.teamList([{ uid: TEAM, d: sub('hb@ex.com') }, { uid: 'u1', d: sub('Na@ex.com') }, { uid: 'u2', d: sub('ga@ex.com', { on: false }) }, { uid: 'u3', d: sub('da@ex.com', { tokens: {} }) }], TEAM)),
      [{ email: 'da@ex.com', on: false }, { email: 'ga@ex.com', on: false }, { email: 'na@ex.com', on: true }]);
    const nb = SRV.slice(SRV.indexOf('async function nobOne'), SRV.indexOf('// 출석부 알림 다음 때'));
    sc.eq('⑩ 서버: rotaDue 끝에 · 창이 아니면 아무것도 안 읽음(nobRemind 먼저) · 켠 분만 물음 · 책은 팀마다 한 번 · 그분 staff 칸 읽기만 · 열쇠를 트랜잭션으로 먼저 남기고 보냄 · rotapush 말고는 안 씀',
      [/await rotaNob\(now\)/.test(SRV), nb.indexOf('R.nobRemind(now); if (!rem) return;') > 0 && nb.indexOf('R.nobRemind(now)') < nb.indexOf('collection("rotapush")'), /where\("on", "==", true\)/.test(nb),
       /tops\[team\] = tops\[team\] \|\|/.test(nb), /doc\(`rota\/\$\{team\}\/staff\/\$\{uid\}`\)\.get\(\)/.test(nb), nb.indexOf('tx.update(ref(uid), { nob:') < nb.indexOf('sendTo(uid'),
       (nb.match(/\.(set|update)\(/g) || []).length === 1 && /tx\.update\(ref\(uid\)/.test(nb)], [true, true, true, true, true, true, true]);
    const tm = SRV.slice(SRV.indexOf('p.endsWith("/team")'), SRV.indexOf('p.endsWith("/test")'));
    sc.eq('⑩ /team 은 팀 확인 뒤 · 주인만 · 판단은 core 한 벌(nob… 서버에 따로 없음) · gen 에 nob…', [SRV.indexOf('p.endsWith("/team")') > SRV.indexOf('teamCheck(who, team)'), /who\.uid !== team/.test(tm),
      /function nob(Remind|Need|Msg)\b/.test(SRV + CORE), ['nobRemind', 'nobNeed', 'nobMsg', 'nobHorizon', 'pnoDue'].every(k => typeof R[k] === 'function')], [true, true, false, true]);
  }

  console.log('\n⑫ 출석부 입력 알림 (1204 ⑤)');
  {
    const TEAM = 'hbTeam001', ms2 = s => Date.parse(s + ':00+09:00');
    const P = [{ id: 'pa', name: '가교역', email: 'ga@ex.com', at: 1 }, { id: 'pb', name: '나교역', email: 'na@ex.com', at: 1 }, { id: 'ph', name: '하주인', email: 'hb@ex.com', at: 1 }];
    const book = R.normBook({ people: P, visits: [{ id: 'v|2026-12-13', who: ['pa', 'pb'], days: '금토일', at: 1 }, { id: 'v|2026-12-20', who: ['ph'], days: '금토일', at: 1 }] });
    const top = { team: ['ga@ex.com', 'na@ex.com'], b18: book };
    const sub = (uid, email, o) => ({ uid, d: Object.assign({ team: TEAM, email, ok: true, on: true, tokens: { ['t-' + uid]: { at: 1 } } }, o || {}) });
    const subs = [sub(TEAM, 'hb@ex.com'), sub('ua', 'ga@ex.com'), sub('ub', 'na@ex.com', { on: false })];
    const have = R.baHave(null, { cov: [['2026-12-11', '2026-12-13']], recs: [{ d: '2026-12-11', k: 'F' }] });
    const NOW = ms2('2026-12-13T12:15'), due = R.baAlarm(book, NOW);
    sc.eq('⑫ core 한 벌 — gen 에 ba… · 서버에 같은 판단을 다시 쓰지 않음', [['baSlots', 'baAlarm', 'baNextAlarm', 'baAlarmMiss', 'baAlarmMsg', 'baHbMsg', 'baHave', 'baSvcs'].every(k => typeof R[k] === 'function'),
      /function ba(Slots|Alarm|NextAlarm|AlarmMsg|HbMsg)\b/.test(SRV + CORE), /R\.baAlarmMiss\(/.test(CORE) && /R\.baAlarmMsg\(/.test(CORE) && /R\.baHbMsg\(/.test(CORE)], [true, false, true]);
    const r = C.attRun(top, book, due[0], subs, TEAM, have);
    sc.eq('⑫ 2부 2차(12:10) — 켠 담당 교역자 한 분 + HB 요약 · 꺼진 분은 못 보냄으로 · 기록 = 때 id · 빈 예배 · 받는 분 id · 보냈나',
      [due.length, r.sends.map(x => x.uid + ':' + x.toks.join()), r.sends[0].msg.title, r.sends[1].msg.title, J(r.log)],
      [1, ['ua:t-ua', TEAM + ':t-' + TEAM], '출석부 미작성 2건', '가교역 교역자에게 알림을 보냈습니다', { id: due[0].slot.id, at: due[0].slot.at, n: '2', m: ['2026-12-13|1', '2026-12-13|2'], to: [{ p: 'pa', ok: 1 }, { p: 'pb', ok: 0 }] }]);
    sc.eq('⑫ HB 요약에 못 보낸 분도 적힘 · 교역자 글에 성도 이름 · 출석 내용 없음(예배 이름만)', [/나교역/.test(r.sends[1].msg.body + r.sends[1].msg.title), /가온|나래|명|출석함/.test(JSON.stringify(r.sends[0].msg))], [true, false]);
    const all = R.baHave(null, { cov: [['2026-12-11', '2026-12-13']], recs: ['F', '1', '2'].map(k => ({ d: k === 'F' ? '2026-12-11' : '2026-12-13', k })) });
    sc.eq('⑫ 다 적혔으면 안 보냄 · 모르면(시트 창 밖) 안 보냄 · 기록도 없음', [J(C.attRun(top, book, due[0], subs, TEAM, all)), J(C.attRun(top, book, due[0], subs, TEAM, () => -1))], [{ sends: [], log: null }, { sends: [], log: null }]);
    const sub2 = [subs[0], sub('ua', 'ga@ex.com', { ok: false }), sub('ux', 'zz@ex.com')];
    sc.eq('⑫ 팀 밖 · 확인 안 된 이메일은 안 보냄(HB 요약에 \'켜지 않았습니다\')', [C.attRun(top, book, due[0], sub2, TEAM, have).sends.map(x => x.uid), C.attRun(top, book, due[0], sub2, TEAM, have).sends[0].msg.title],
      [[TEAM], '가교역 교역자 · 나교역 교역자는 알림을 켜지 않았습니다']);
    const due2 = R.baAlarm(book, ms2('2026-12-20T12:15')), r2 = C.attRun(top, book, due2[0], subs, TEAM, () => 0);
    sc.eq('⑫ HB 가 담당이면 HB 는 교역자 글 한 통만(요약 ✗)', [r2.sends.length, r2.sends[0].uid, r2.sends[0].msg.title], [1, TEAM, '출석부 미작성 3건']);
    const atl = C.attLogAdd(null, '2026-12-13', r.log, NOW);
    sc.eq('⑫ 같은 때 한 번 — 두 번째는 null · 21일 지난 일정 걷음 · 일정마다 40줄', [Object.keys(atl), C.attLogAdd(atl, '2026-12-13', r.log, NOW),
      Object.keys(C.attLogAdd({ '2026-11-01': [{ id: 'x' }], '2026-12-06': [{ id: 'y' }] }, '2026-12-13', r.log, NOW)),
      C.attLogAdd({ '2026-12-13': Array.from({ length: 45 }, (_, i) => ({ id: 'k' + i })) }, '2026-12-13', r.log, NOW)['2026-12-13'].length], [['2026-12-13'], null, ['2026-12-06', '2026-12-13'], 40]);
    sc.eq('⑫ 기록에 이름 · 이메일 · 글 없음', /가교역|나교역|ga@ex|출석부/.test(JSON.stringify(atl)), false);
    const fx = SRV.slice(SRV.indexOf('async function rotaAttAlarm'), SRV.indexOf('exports.rotaAttAlarm'));
    sc.eq('⑫ 서버: rotaDue 끝에 · 5분마다만(BA_TICK 먼저) · attAt 칸만 묻기(select) · 걸린 책만 트랜잭션으로 읽고 attAt 을 먼저 다음 때로 · 그 뒤 시트(attread.gen 한 길)',
      [/await rotaAttAlarm\(now\)/.test(SRV), fx.indexOf('% R.BA_TICK) return;') > 0 && fx.indexOf('% R.BA_TICK') < fx.indexOf('collection("rota")'), /where\("attAt", "<=", now\)\.select\("attAt"\)/.test(fx),
       fx.indexOf('tx.update(tref, { attAt:') > 0 && fx.indexOf('tx.update(tref, { attAt:') < fx.indexOf('RD.window('), /require\("\.\/attread\.gen"\)/.test(SRV) && !/spreadsheets|sheets\.googleapis/.test(SRV)],
      [true, true, true, true, true]);
    sc.eq('⑫ 서버: 기록을 트랜잭션으로 먼저 남긴 뒤 보냄 · 쓰는 곳 = 책 attAt + rotapush 뿐 · 시트에 안 씀 · 이름은 have 만들 때 버림',
      [fx.indexOf('C.attLogAdd(') < fx.indexOf('sendTo('), (fx.match(/\.(set|update)\(/g) || []).length, /\.append|values:|batchUpdate/.test(fx), /recs\.map\(\(r\) => \(\{ d: r\.d, k: r\.k \}\)\)/.test(fx)], [true, 3, false, true]);
    const tk = SRV.slice(SRV.indexOf('async function rotaNob'), SRV.indexOf('exports.rotaNob'));
    sc.eq('⑫ 다음 때 맞추기는 불가한 날 창(날마다 10시)에 이미 읽은 책으로 — 새로 안 읽음 · 비밀은 studyTick 이 이미 묶은 구글 둘', [/R\.baNextAlarm\(R\.pickDoc\(null, top\)\.book, now\)/.test(tk), (tk.match(/\.get\(\)/g) || []).length, /require\("\.\/carepush"\)\.SECRETS/.test(SRV) && /secrets: require\("\.\/carepush"\)\.SECRETS/.test(TICK)],
      [true, 1, true]);
    const al = SRV.slice(SRV.indexOf('p.endsWith("/attlog")'), SRV.indexOf('p.endsWith("/test")'));
    sc.eq('⑫ /attlog 는 팀 확인 뒤 · 주인만 · 기록 + 켜짐만', [SRV.indexOf('p.endsWith("/attlog")') > SRV.indexOf('teamCheck(who, team)'), /who\.uid !== team/.test(al), /atl: d\.atl \|\| \{\}, list: C\.teamList\(/.test(al)], [true, true, true]);
  }

  console.log('\n⑧ 앱');
  const ui = HTML.slice(HTML.indexOf('/* ---------- 내 알림 (1123-B B4'), HTML.indexOf('/* ---------- 분당 예배위원 가져오기'));
  sc.eq('⑧ 화면 구역 · 메뉴 계정에 \'내 알림\' · 판 rpush · 알림을 누르고 들어오면 rpBack', [ui.length > 3000, /data-act="rpopen">내 알림/.test(HTML), /rpush: paneRpush/.test(HTML), /\nrpBack\(\);/.test(HTML)], [true, true, true, true]);
  sc.eq('⑧ 설정은 서버(rotapush 함수)에만 — 책 · staff 직접 안 씀 · ui 에는 켜짐 여부(noti)만(1220)', [/saveBook|cloudSave|staffWrite|FB\.db\.collection|\.set\(|\.update\(/.test(ui), (ui.match(/saveUi\(/g) || []).length, /saveUi\(\{ noti: nt \}\)/.test(ui), /cloudfunctions\.net\/rotapush'/.test(ui)], [false, 1, true, true]);
  sc.eq('⑧ 워커 /rotation/sw.js · 범위 /rotation/ · 같은 프로젝트 키 · BLOCK7 워커와 따로', [/register\('\/rotation\/sw\.js', \{ scope: '\/rotation\/' \}\)/.test(ui), /firebase-messaging-sw/.test(ui)], [true, false]);
  sc.eq('⑧ 워커: 누르기 처리가 importScripts 보다 먼저 · /rotation/ 밖 주소는 안 엶', [SW.indexOf("addEventListener('notificationclick'") < SW.indexOf('importScripts('), /indexOf\('\/rotation\/'\) < 0\) url = '\/rotation\/'/.test(SW)], [true, true]);
  sc.eq('⑧ 교역자도 씀(staffOk · STAFF_ACTS) · 허락은 누른 자리에서 바로(앞에 기다림 없음)', [/S\.pane\.kind === 'rpush'\)\) return true/.test(HTML), /'gsback', 'rpopen'[^\]]*\]\);/.test(HTML), /RP\.busy = true; RP\.msg = ''; rpPaint\(\);\n  try \{\n    if \(!\('serviceWorker' in navigator\)[^\n]*\n    const perm = await Notification\.requestPermission\(\)/.test(ui)], [true, true, true]);
  sc.eq('⑧ 미리보기는 core rpMsg 로(서버와 한 벌) · 글자 막대 제목 20 · 본문 80', [/rpPreview\(a, \{ team: T, serve: V/.test(ui) && /rpMsg\(a, \{ team: T/.test(ui), /\/ 20자/.test(ui) && /\/ 80자/.test(ui)], [true, true]);
  sc.done();
})();
