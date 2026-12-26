// 분당 예배위원(1122-V) 핵심 규칙 — rotation/index.html 의 <script id="serve-core"> 를 떼어 시험한다
// (rotation-core 의 gsFill · gsN · gsDate · gsSvc 를 빌려 쓰므로 그 덩어리도 함께 싣는다).
// 사람 이름은 모두 지어낸 것이다 (공개 저장소). 시트 모양은 실제 '26.11월' 탭을 본떴다(11/22 저장소 밖에서만 열어 봄).
//
// 지키는 것:
//  ① 탭 이름 '26.11월' · '23.9월' → 달 / 특별 탭('2026 고난주간')은 안 읽음 · 같은 달은 앞 탭
//  ② 구분 글 → 역할 · 자리 ('안내위원(2층 입구)' → 안내 · 2층 입구) · 모르는 글은 null
//  ③ 칸 이름 나누기: 빈칸 · 줄바꿈 · '이름(비전홀)' 은 그 자리 · '*' 뗌 · 'ㅇ' · '-' 는 이름 아님
//  ④ 탭 읽기: 세 블록(주일 · 수요 · 금요) · 합친 날짜 · 수식 날짜(FORMATTED '11월 8일') · 합친 구분 칸 중복 없음 · 옆 메모 · 아래 표 안 읽음 · 다음 달 첫 수요(12/2)
//  ⑤ 다듬기 · 맞추기: 모르는 예배 · 역할 버림 · 줄마다 나중 것 · 한쪽만 있는 칸 남음 · 지우기 표지 · 순서 무관
//  ⑥ 칸 넣고 빼기: 같은 값이면 그대로 · 비우면 지우기 표지
//  ⑦ 가져오기: 빈 칸만 · 이미 적은 칸 · 지운 칸 그대로 · 두 번 해도 같음 · 새 이름 → 명단(pools) · 같은 이름 둘이면 안 이음 · 남의 달 칸 안 넣음
//  ⑧ '지금' / '다가올 섬김'(HB 11/22): 오늘 섬김이 남았으면 지금 · 끝났거나 없으면 다음 날 · 때를 모르면 그 날 끝까지
//  ⑨ 담당 교역자 표시(HB 11/22): 설정 이름이 있으면 '담당 교역자 (이름)' · 없으면 '담당 교역자' · 코드에 실제 이름 없음
//  ⑩ 한 예배 판(함께 섬기는 분들) · 칸 이름
//  ⑫ 열람(S2): 사람 열쇠(p 없으면 'n:이름') · 월 배치표(줄 = 역할 · 자리 시트 차례, 칸 = 그 달 그 예배 날 · 빈 주도 열) · 예배 알약 · 사람별 · 지금 걸린 예배 · 모이는 때 · 시작까지 · 설정 다듬기
//  ⑬ 열람 화면(S2) — 코드에서 지킬 것: 계정에 쓰는 곳은 설정(sv/cfg) 하나 · 명단(sv/people) 안 읽음 · 교역자는 팀 문서 읽기만 · 실시간 듣기 없음
//  ⑭ 가져오기 바로잡기(S2c, HB 11/26): 그 달 탭이 있으면 그 달 날짜는 그 탭만(앞 달 탭의 11/1 '내부안내 · 내부주보' 안 씀) · 그 달 탭이 없으면 앞 · 뒤 달 탭에서 ·
//     이미 들어간 칸 정리 = 그 달 탭에 없는 가져오기 칸만 '빼야 할 칸' · 앱에서 고친 칸 · 지운 칸은 그대로 · 누를 때만 지우기 표지 · 상한을 넘으면 멈춤 · 뺀 칸은 다시 안 들어옴
//  ⑳ 분당 · 부산(1130 ③-B, HB 12/1): 분당 모양은 그대로(역할 차례 · 예배 알약 · 광고는 분당 시트에서 안 나옴) · 부산 시트 사본 → 월 판(안내 · 헌금 · 봉독 · 광고 / 예배팀 역할은 시트 글 · 차례,
//     교역자 · 토요모임 줄 뺌 · 같은 이름 둘째 줄 합침 · 사람 열쇠는 띄어쓰기 무시 · 금요 · 특별예배 이름 · 중계) · 분당 보기 함수가 그대로 돎
//  ㉑ 캠퍼스 신청(1130 ③-B2): 부산이면 갈래 하나 이상 · 옛 신청은 분당 · 부산 승인 = 시트 이름 + 갈래 · 분당 승인은 캠퍼스 칸을 분당으로 덮음 · 후보 이름 · 코드(성도는 고른 표만 들음)
//  ⑰ 로그인 신청 · 승인(S3, HB 11/26): 누가 무엇으로 서나(교역자 · 주인 · 손님) · 손님 화면 단계 · 초대 링크 · 이름 다듬기 · 신청 문서 다듬기 · 사람 후보(같은 이름 하나면 미리 고름) ·
//     명단에 이메일 잇기(다른 분에게서는 뺌) · 떼기 · 새 분 더하기 · 승인 · 거절 칸 / 코드: 성도는 책 · 명단을 안 읽고 쓰지 않음 · 손님 · 성도는 책을 저장하지 않음 · 이름 '섬김 로테이션'
const fs = require('fs'), path = require('path'), vm = require('vm');
const { makeScorer } = require('./_load');
const sc = makeScorer();

const HTML = fs.readFileSync(path.join(__dirname, '..', 'rotation', 'index.html'), 'utf8');
const core = HTML.match(/<script id="rotation-core">([\s\S]*?)<\/script>/), serve = HTML.match(/<script id="serve-core">([\s\S]*?)<\/script>/);
if (!core || !serve) { console.error('rotation-core · serve-core 덩어리를 못 찾았습니다'); process.exit(2); }
const ctx = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN };
vm.createContext(ctx);
vm.runInContext(core[1] + '\n' + serve[1] + `
this.A = { SV_SVC, SV_ROLE, svId, svLabel, svLeadLabel, svTabYm, svPickTabs, svRoleOf, svBlockSvc, svNames, svReadTab,
  svNormBoard, svMergeBoard, svSame, svSet, svLive, svNormPeople, svMergePeople, svNameMap, svImport, svMine, svNow, svService,
  svKeyOf, svHas, svFold, svNm, svGroup, svRowOrd, svRowLabel, svDays, svGrid, svSvcsIn, svWho, svFocus, svPrep, svUntil, svNormCfg,
  svOwnTab, svImportTabs, svStale, svPrune, SV_IMP, SV_DEL_MAX, svPhNames,
  svRole, svRoleRank, svRoleTitle, svFromGs, svBsKey, SV_BS_SVC,
  svJoinName, svJoinNorm, svJoinParts, svJoinCamp, svViewJoin, svCampText, svBsNames, svGateRole, svJoinStage, svHomeOf, svInvite, svJoinCands, svPoolText, svLinkEmail, svUnlinkEmail, svAddPerson, svJoinDecide };`, ctx);
const A = ctx.A, J = v => JSON.parse(JSON.stringify(v));

// ① 탭 이름
sc.eq('① 탭 이름 → 달', ['26.11월', '23.9월', '26.11 월', '25.12월'].map(A.svTabYm), ['2026-11', '2023-09', '2026-11', '2025-12']);
sc.eq('① 특별 탭 · 다른 꼴은 안 읽음', ['2026 고난주간', '26.11월의 사본', '26년 11월 1117-1', '26.13월'].map(A.svTabYm), ['', '', '', '']);
sc.eq('① 고를 탭: 달마다 하나 · 같은 달은 앞(왼쪽) · 없으면 빈칸',
  J(A.svPickTabs(['26.11월', '26.11월 ', '26.10월', '2026 고난주간'], ['2026-10', '2026-11', '2026-12'])),
  [{ ym: '2026-10', title: '26.10월' }, { ym: '2026-11', title: '26.11월' }, { ym: '2026-12', title: '' }]);

// ② 구분 글
sc.eq('② 구분 → 역할 · 자리', ['안내위원(1층)', '안내위원(2층 입구)', '헌금위원', '봉독위원', '성찬위원(1조 빵)', '안내위원(내부주보)'].map(t => J(A.svRoleOf(t))),
  [{ role: 'gd', pl: '1층' }, { role: 'gd', pl: '2층 입구' }, { role: 'of', pl: '' }, { role: 'rd', pl: '' }, { role: 'cm', pl: '1조 빵' }, { role: 'gd', pl: '내부주보' }]);
sc.eq('② 보이지 않는 글자(시트의 \\b)가 붙어도 읽음', J(A.svRoleOf('\b안내위원')), { role: 'gd', pl: '' });
sc.eq('② 모르는 구분은 null', [A.svRoleOf('자막'), A.svRoleOf(''), A.svRoleOf('1부 봉독')], [null, null, null]);
sc.eq('② 블록 이름 → 예배', ['수요 예배 위원 ', '금요 예배 위원', '화요 예배 위원 ', '주일 예배 위원'].map(A.svBlockSvc), ['W', 'F', 'T', '']);

// ③ 이름 나누기
sc.eq('③ 빈칸 · 줄바꿈 · (비전홀) 은 자리', J(A.svNames('하늘 가람\n누리(비전홀)')), [{ n: '하늘', pl: '' }, { n: '가람', pl: '' }, { n: '누리', pl: '비전홀' }]);
sc.eq('③ * 뗌 · ㅇ · - 는 이름 아님 · 빈 칸', [J(A.svNames('다온* 새벽')), J(A.svNames('ㅇ')), J(A.svNames('-')), J(A.svNames(''))],
  [[{ n: '다온', pl: '' }, { n: '새벽', pl: '' }], [], [], []]);
sc.eq('③ 이름은 여덟까지', A.svNames('가 나 다 라 마 바 사 아 자 차').length, 8);

// ④ 탭 읽기 — 실제 '26.11월' 모양을 본뜬 시험 탭(지어낸 이름). 행 · 열 번호는 0 부터(A=0)
const M = (r0, r1, c0, c1) => ({ startRowIndex: r0, endRowIndex: r1, startColumnIndex: c0, endColumnIndex: c1 });
function tab() {
  const g = []; const put = (r, c, v) => { while (g.length <= r) g.push([]); while (g[r].length <= c) g[r].push(''); g[r][c] = v; };
  put(0, 0, '최종'); put(0, 14, '미정');
  put(1, 0, '주일 예배 위원'); put(1, 7, '수요 예배 위원 '); put(1, 11, '금요 예배 위원');
  ['날짜', '구분', '1부', '2부', '3부', '라이프라인 예배', '', '날짜', '구분', '명단', '', '날짜', '구분', '명단'].forEach((v, c) => put(2, c, v));
  const sunD = ['11월 1일', '11월 8일'], wedD = ['11월 4일', '11월 11일'], friD = ['11월 6일', '11월 13일'];
  for (let w = 0; w < 2; w++) { const r = 3 + w * 5;
    put(r, 0, sunD[w]); put(r, 7, wedD[w]); put(r, 11, friD[w]);   // 날짜는 합친 칸 맨 위에만
    put(r, 1, '안내위원(1층)'); put(r, 2, '가람'); put(r, 3, '나래'); put(r, 4, '다온'); put(r, 5, '라온');
    put(r + 1, 1, '안내위원(2층 입구)'); put(r + 1, 2, '마루'); put(r + 1, 3, '바다');
    put(r + 2, 1, '안내위원(2층 내부)'); put(r + 2, 3, '사랑');
    put(r + 3, 1, '헌금위원'); put(r + 3, 2, '아라 자람'); put(r + 3, 5, '라온 차오름\n카이(비전홀)');
    put(r + 4, 1, '봉독위원'); put(r + 4, 2, w ? '타라' : '파랑'); put(r + 4, 3, '하람*');
    put(r, 8, '안내위원'); put(r, 9, '나래');   // 수요: 안내는 세 줄 합친 칸 하나
    put(r + 3, 8, '헌금위원'); put(r + 3, 9, '사랑 아라'); put(r + 4, 8, '봉독위원'); put(r + 4, 9, '바다');
    put(r, 12, '안내위원'); put(r, 13, '가람'); put(r + 1, 13, '마루'); put(r + 2, 13, '다온');   // 금요: 구분은 합쳤고 이름은 줄마다
    put(r + 3, 12, '헌금위원'); put(r + 3, 13, '자람 라온 카이(비전홀)');
  }
  put(3, 16, '나래'); put(3, 17, '1주차, 마지막주 제외');   // 옆 메모 — 안 읽음
  put(13, 0, '11월 15일'); put(13, 1, '봉독위원'); put(13, 2, '다온'); put(13, 7, '12월 2일'); put(13, 8, '봉독위원'); put(13, 9, '나래');   // 다음 달 첫 수요(12/2)
  put(17, 1, '1부 봉독'); put(17, 2, 'ㅇ'); put(25, 1, '이름'); put(25, 2, '근무');   // 아래 체크표 · 특이사항 — 빈 줄 둘 뒤라 안 읽음
  const merges = [M(1, 2, 0, 6), M(1, 2, 7, 10), M(1, 2, 11, 14)];
  for (let w = 0; w < 2; w++) { const r = 3 + w * 5; merges.push(M(r, r + 5, 0, 1), M(r, r + 5, 7, 8), M(r, r + 5, 11, 12), M(r, r + 3, 8, 9), M(r, r + 3, 9, 10), M(r, r + 3, 12, 13)); }
  return { values: g, merges };
}
const T = tab(), R = A.svReadTab(T.values, T.merges, '2026-11'), C = id => { const c = R.cells.find(x => A.svId(x.date, x.svc, x.role, x.pl) === id); return c ? c.names : null; };
sc.eq('④ 경고 없음', J(R.warn), []);
sc.eq('④ 주일 1부 안내 1층 · 2층 입구 (합친 날짜 칸)', [C('2026-11-01|1|gd|1층'), C('2026-11-01|1|gd|2층입구')], [['가람'], ['마루']]);
sc.eq('④ 둘째 주 날짜도(수식 → 11월 8일)', C('2026-11-08|2|gd|2층내부'), ['사랑']);
sc.eq('④ 헌금 두 분 · LL 비전홀은 따로 자리', [C('2026-11-01|1|of|'), C('2026-11-01|LL|of|'), C('2026-11-01|LL|of|비전홀')], [['아라', '자람'], ['라온', '차오름'], ['카이']]);
sc.eq('④ 봉독 · * 뗌', [C('2026-11-01|1|rd|'), C('2026-11-08|1|rd|'), C('2026-11-01|2|rd|')], [['파랑'], ['타라'], ['하람']]);
sc.eq('④ 수요: 합친 안내 칸이 한 번만 · 헌금 · 봉독', [C('2026-11-04|W|gd|'), C('2026-11-04|W|of|'), C('2026-11-11|W|rd|')], [['나래'], ['사랑', '아라'], ['바다']]);
sc.eq('④ 금요: 줄마다 이름이 모여 안내 셋 · 비전홀', [C('2026-11-06|F|gd|'), C('2026-11-13|F|of|'), C('2026-11-13|F|of|비전홀')], [['가람', '마루', '다온'], ['자람', '라온'], ['카이']]);
sc.eq('④ 셋째 주 · 다음 달 첫 수요(12/2)도 읽음', [C('2026-11-15|1|rd|'), C('2026-12-02|W|rd|')], [['다온'], ['나래']]);
sc.eq('④ 옆 메모 · 아래 체크표 · 특이사항은 안 읽음', R.cells.some(c => c.names.includes('근무') || c.names.includes('이름') || c.names.includes('ㅇ')) || R.cells.some(c => c.role === 'rd' && c.date === '2026-11-01' && c.svc === '1' && c.names.length !== 1), false);
sc.eq('④ 칸 수', R.cells.length, 2 * (4 + 2 + 1 + 3 + 2 + 3 + 3) + 2);
const noM = tab(); const R3 = A.svReadTab(noM.values, [], '2026-11');
sc.eq('④ 블록 이름 칸이 합쳐 있지 않아도(왼쪽에만 글) 수요 · 금요를 읽음', [R3.cells.some(c => c.svc === 'W'), R3.cells.some(c => c.svc === 'F'), R3.warn.some(w => w.includes('명단'))], [true, true, false]);
const bad = A.svReadTab([['아무 글'], ['']], [], '2026-11');
sc.eq('④ 구분 칸이 없으면 경고 · 짐작 안 함', [bad.cells.length, bad.warn.length > 0], [0, true]);
const odd = tab(); odd.values[2][4] = '청년부'; odd.values[3 + 3][1] = '자막';
const R2 = A.svReadTab(odd.values, odd.merges, '2026-11');
sc.eq('④ 모르는 예배 칸 · 구분은 경고하고 건너뜀', [R2.warn.some(w => w.includes('청년부')), R2.warn.some(w => w.includes('자막')), R2.cells.some(c => c.svc === '3')], [true, true, false]);

// ⑤ 다듬기 · 맞추기
const cell = (date, svc, role, pl, names, at, extra) => Object.assign({ date, svc, role, pl, w: names.map(n => ({ p: '', n })), at }, extra || {});
const bd = (ym, list, st) => { const o = { ym, st: st || 'draft', at: 1, cells: {} }; for (const c of list) o.cells[A.svId(c.date, c.svc, c.role, c.pl)] = c; return o; };
const nb = A.svNormBoard({ ym: '2026-11', cells: { '2026-11-01|9|gd|': cell('2026-11-01', '9', 'gd', '', ['가람'], 1), '2026-11-01|1|xx|': cell('2026-11-01', '1', 'xx', '', ['가람'], 1),
  '2026-12-06|1|rd|': cell('2026-12-06', '1', 'rd', '', ['가람'], 1), '2026-11-01|1|gd|1층': cell('2026-11-01', '1', 'gd', '1층', ['가람', '가람'], 1),
  '2026-11-01|1|gd|2층': cell('2026-11-01', '1', 'gd', '1층', ['가람'], 1) } });
sc.eq('⑤ 다듬기: 모르는 예배 · 역할 · 남의 달 · 자리 열쇠가 안 맞는 칸 버림 · 같은 이름 한 번', J(Object.keys(nb.cells)), ['2026-11-01|1|gd|1층']);
sc.eq('⑤ 다듬기: 상태는 draft · open 만', [A.svNormBoard({ ym: '2026-11', st: 'x' }).st, A.svNormBoard({ ym: '2026-11', st: 'open' }).st], ['draft', 'open']);
const a = bd('2026-11', [cell('2026-11-01', '1', 'rd', '', ['가람'], 10), cell('2026-11-08', '1', 'rd', '', ['나래'], 5)]);
const b = bd('2026-11', [cell('2026-11-01', '1', 'rd', '', ['다온'], 20), cell('2026-11-15', '1', 'rd', '', ['라온'], 5), Object.assign(cell('2026-11-08', '1', 'rd', '', [], 9), { del: true })]);
const ab = A.svMergeBoard(a, b), ba = A.svMergeBoard(b, a);
sc.eq('⑤ 맞추기: 나중 것 · 한쪽만 있는 칸 남음 · 지우기 표지가 이김', A.svLive(ab).map(c => c.date + ':' + c.w.map(x => x.n)).sort(), ['2026-11-01:다온', '2026-11-15:라온']);
sc.eq('⑤ 맞추기: 순서 무관', A.svSame(ab, ba), true);
sc.eq('⑤ 맞추기: 지운 칸은 표지로 남음(낡은 기기가 못 살림)', [!!ab.cells['2026-11-08|1|rd|'].del, A.svLive(A.svMergeBoard(ab, a)).some(c => c.date === '2026-11-08')], [true, false]);

// ⑥ 칸 넣고 빼기
const s0 = bd('2026-11', [cell('2026-11-01', '1', 'rd', '', ['가람'], 1)]);
const s1 = A.svSet(s0, { date: '2026-11-01', svc: '1', role: 'rd', pl: '' }, [{ p: '', n: '가람' }], 'hb', 50);
sc.eq('⑥ 같은 값이면 그대로(고친 때 안 바뀜)', s1.cells['2026-11-01|1|rd|'].at, 1);
const s2 = A.svSet(s0, { date: '2026-11-01', svc: '1', role: 'rd', pl: '' }, [], 'hb', 60);
sc.eq('⑥ 비우면 지우기 표지', [!!s2.cells['2026-11-01|1|rd|'].del, s2.cells['2026-11-01|1|rd|'].at, A.svLive(s2).length], [true, 60, 0]);
const s3 = A.svSet(s0, { date: '2026-11-08', svc: 'F', role: 'gd', pl: '' }, [], 'hb', 60);
sc.eq('⑥ 없던 칸을 비우면 아무것도 안 생김', Object.keys(s3.cells).length, 1);

// ⑦ 가져오기
const p0 = { people: { pa: { id: 'pa', name: '가람', alias: [], pools: ['1|gd'], at: 1 } } };
const im1 = A.svImport(null, p0, R, 'hb', 100);
sc.eq('⑦ 처음: 11월 칸만 모두 채움(12/2 는 안 넣음)', [im1.filled, im1.kept, Object.keys(im1.board.cells).every(k => k.startsWith('2026-11'))], [R.cells.length - 1, 0, true]);
sc.eq('⑦ 아는 이름은 그 사람 · 새 이름은 명단에', [im1.board.cells['2026-11-01|1|gd|1층'].w[0].p, im1.added.includes('나래'), im1.added.includes('가람')], ['pa', true, false]);
const nr = Object.values(im1.people.people).find(p => p.name === '나래');
sc.eq('⑦ 새 사람의 pools = 들어간 예배 · 역할', J(nr.pools.slice().sort()), ['2|gd', 'W|gd']);
sc.eq('⑦ 아는 사람에게 새 pool 더함', J(im1.people.people.pa.pools.includes('F|gd')), true);
const im2 = A.svImport(im1.board, im1.people, R, 'hb', 200);
sc.eq('⑦ 두 번 해도 같음(채운 칸 0 · 판 · 명단 그대로)', [im2.filled, A.svSame(im1.board, im2.board), JSON.stringify(im1.people) === JSON.stringify(im2.people)], [0, true, true]);
const edited = A.svSet(A.svSet(im1.board, { date: '2026-11-01', svc: '1', role: 'rd', pl: '' }, [{ p: '', n: '마루' }], 'app', 300), { date: '2026-11-08', svc: '1', role: 'rd', pl: '' }, [], 'app', 300);
const im3 = A.svImport(edited, im1.people, R, A.SV_IMP, 400);
sc.eq('⑦ 앱에서 고친 칸 · 지운 칸은 시트로 덮지 않음', [im3.board.cells['2026-11-01|1|rd|'].w[0].n, !!im3.board.cells['2026-11-08|1|rd|'].del, im3.filled, im3.changed], ['마루', true, 0, 0]);
const Rchg = { ym: '2026-11', cells: R.cells.map(c => c.date === '2026-11-01' && c.svc === '1' && c.role === 'gd' && c.pl === '1층' ? Object.assign({}, c, { names: ['새사람'] }) : c) };
const im5 = A.svImport(im1.board, im1.people, Rchg, A.SV_IMP, 500);
sc.eq('⑦ 1220 시트에서 사람이 바뀐 칸은 시트대로(가져오기 칸만) · diff 목록', [im5.changed, im5.board.cells['2026-11-01|1|gd|1층'].w[0].n, im5.diffs.length, im5.diffs[0].to[0]], [1, '새사람', 1, '새사람']);
const pDup = { people: { x1: { id: 'x1', name: '가람', at: 1 }, x2: { id: 'x2', name: '가 람', at: 1 } } };
const im4 = A.svImport(null, pDup, R, 'hb', 100);
sc.eq('⑦ 같은 이름이 둘이면 잇지 않고 글자로', [im4.board.cells['2026-11-01|1|gd|1층'].w[0].p, im4.dup.includes('가람')], ['', true]);
const imDec = A.svImport({ ym: '2026-12', cells: {} }, p0, R, 'hb', 100);
sc.eq('⑦ 12월 판에는 12/2 한 칸만', J(Object.keys(imDec.board.cells)), ['2026-12-02|W|rd|']);
sc.eq('⑦ 지우지 않음: 시트에 없는 앱 칸은 그대로', (() => { const x = A.svSet({ ym: '2026-11', cells: {} }, { date: '2026-11-22', svc: '1', role: 'cm', pl: '1조 빵' }, [{ p: '', n: '하늘' }], 'hb', 5); return A.svLive(A.svImport(x, p0, R, 'hb', 9).board).some(c => c.role === 'cm'); })(), true);

// ⑧ 지금 / 다가올 섬김
const nowB = [bd('2026-11', [cell('2026-11-22', '1', 'of', '', [], 1, { w: [{ p: 'me', n: '나' }, { p: 'o', n: '너' }] }), cell('2026-11-22', 'LL', 'gd', '', [], 1, { w: [{ p: 'me', n: '나' }] }),
  cell('2026-11-27', 'F', 'gd', '', [], 1, { w: [{ p: 'me', n: '나' }] }), cell('2026-11-29', '2', 'rd', '', [], 1, { w: [{ p: 'o', n: '너' }] })])];
const TM = { '1': '09:30', LL: '17:00', F: '20:00' };
const md = r => r.mode + ':' + r.date + ':' + r.items.map(c => c.svc).join(',');
sc.eq('⑧ 주일 아침: 오늘 섬김 둘 → 지금', md(A.svNow(nowB, 'me', { date: '2026-11-22', min: 9 * 60 }, TM)), 'now:2026-11-22:1,LL');
sc.eq('⑧ 1부가 끝난 낮: 남은 LL 만 지금', md(A.svNow(nowB, 'me', { date: '2026-11-22', min: 12 * 60 }, TM)), 'now:2026-11-22:LL');
sc.eq('⑧ 밤(다 끝남) → 다가올 섬김(금요)', md(A.svNow(nowB, 'me', { date: '2026-11-22', min: 22 * 60 }, TM)), 'next:2026-11-27:F');
sc.eq('⑧ 오늘 섬김 없음 → 다가올 섬김', md(A.svNow(nowB, 'me', { date: '2026-11-23', min: 600 }, TM)), 'next:2026-11-27:F');
sc.eq('⑧ 때를 모르면 그 날 끝까지 지금', md(A.svNow(nowB, 'me', { date: '2026-11-22', min: 23 * 60 }, {})), 'now:2026-11-22:1,LL');
sc.eq('⑧ 남은 섬김이 없으면 none', A.svNow(nowB, 'me', { date: '2026-11-30', min: 0 }, TM).mode, 'none');
sc.eq('⑧ 내 섬김 목록: 남의 칸 빼고 날짜 · 때 차례', A.svMine(nowB, 'me', '', '', TM).map(c => c.date.slice(8) + c.svc), ['221', '22LL', '27F']);

// ⑨ 담당 교역자 표시
sc.eq('⑨ 설정 이름이 있으면 괄호로 · 없으면 담당 교역자만', [A.svLeadLabel({ lead: '가나다 목사' }), A.svLeadLabel({}), A.svLeadLabel(null)], ['담당 교역자 (가나다 목사)', '담당 교역자', '담당 교역자']);
sc.eq('⑨ serve-core 에 성도 화면용 HB 글자 없음', /['"`][^'"`\n]*\bHB\b[^'"`\n]*['"`]/.test(serve[1].replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '')), false);

// ⑩ 한 예배 판 · 칸 이름
const svB = [bd('2026-11', [cell('2026-11-22', '1', 'rd', '', ['가람'], 1), cell('2026-11-22', '1', 'gd', '2층 입구', ['나래'], 1), cell('2026-11-22', '1', 'gd', '1층', ['다온'], 1), cell('2026-11-22', '1', 'of', '', ['라온'], 1), cell('2026-11-22', '2', 'rd', '', ['마루'], 1)])];
sc.eq('⑩ 한 예배 판: 그 예배만 · 안내 · 헌금 · 봉독 차례', A.svService(svB, '2026-11-22', '1').map(c => c.role + (c.pl ? ':' + c.pl : '')), ['gd:1층', 'gd:2층 입구', 'of', 'rd']);
sc.eq('⑩ 칸 이름', [A.svLabel({ date: '2026-11-22', svc: 'LL', role: 'of', pl: '비전홀' }, true), A.svLabel({ date: '2026-11-27', svc: 'F', role: 'gd', pl: '' })], ['11/22 라이프라인 헌금 · 비전홀', '금요 안내']);

// ⑫ 열람(S2) — 배치표 · 사람별 · 성도 화면
const vB = [bd('2026-11', [
  cell('2026-11-01', '1', 'gd', '2층 입구', [], 1, { w: [{ p: 'pa', n: '가람' }] }), cell('2026-11-01', '1', 'gd', '1층', [], 1, { w: [{ p: 'pb', n: '나래' }, { p: '', n: '다온' }] }),
  cell('2026-11-01', '1', 'rd', '', [], 1, { w: [{ p: 'pa', n: '가람' }] }), cell('2026-11-01', '1', 'of', '비전홀', [], 1, { w: [{ p: 'pc', n: '라온' }] }), cell('2026-11-01', '1', 'of', '', [], 1, { w: [{ p: 'pc', n: '라온' }] }),
  cell('2026-11-15', '1', 'gd', '1층', [], 1, { w: [{ p: 'pa', n: '가람' }] }), cell('2026-11-15', '1', 'cm', '1조 빵', [], 1, { w: [{ p: 'pb', n: '나래' }] }),
  cell('2026-11-22', '2', 'rd', '', [], 1, { w: [{ p: 'pb', n: '나래' }] }), cell('2026-11-27', 'F', 'gd', '', [], 1, { w: [{ p: '', n: '다온' }] }),
  cell('2026-11-22', '1', 'gd', '1층', [], 1, { del: true, w: [] })]), bd('2026-12', [cell('2026-12-02', 'W', 'gd', '', [], 1, { w: [{ p: 'pa', n: '가람' }] })])];
sc.eq('⑫ 사람 열쇠: p 가 있으면 p · 없으면 n:이름', [A.svKeyOf({ p: 'pa', n: '가람' }), A.svKeyOf({ p: '', n: '다온' })], ['pa', 'n:다온']);
sc.eq('⑫ svHas: 열쇠로 · 빈 열쇠는 아무도 아님', [A.svHas({ w: [{ p: '', n: '다온' }] }, 'n:다온'), A.svHas({ w: [{ p: 'pa', n: '가람' }] }, 'n:가람'), A.svHas({ w: [{ p: '', n: '' }] }, '')], [true, false, false]);
sc.eq('⑫ 그 달 그 예배 날(요일로): 11월 주일 다섯 · 수요 넷 · 모르는 예배는 없음', [A.svDays('2026-11', '1'), A.svDays('2026-11', 'W').length, A.svDays('2026-11', 'X')], [['2026-11-01', '2026-11-08', '2026-11-15', '2026-11-22', '2026-11-29'], 4, []]);
const g1 = A.svGrid(vB, '2026-11', '1');
sc.eq('⑫ 배치표 열: 배치 없는 주도 빈 열', g1.cols, ['2026-11-01', '2026-11-08', '2026-11-15', '2026-11-22', '2026-11-29']);
sc.eq('⑫ 배치표 줄: 안내(1층 → 2층 입구) · 헌금(비전홀은 따로 줄 없이 — HB 11/26 B) · 봉독 · 성찬 — 지운 칸은 줄을 안 만듦', g1.rows.map(A.svRowLabel), ['안내 1층', '안내 2층 입구', '헌금', '합독', '성찬 1조 빵']);
sc.eq('⑫ 헌금 줄에 비전홀 분을 이름(비전홀)로 — 자리 없는 분 먼저', g1.rows[2].at['2026-11-01'].w.map(A.svNm), ['라온', '라온(비전홀)']);
sc.eq('⑫ 배치표 칸: 날짜로 · 이름 차례 그대로 · 없는 날은 비움', [g1.rows[0].at['2026-11-01'].w.map(x => x.n), g1.rows[0].at['2026-11-15'].w.map(x => x.n), !!g1.rows[0].at['2026-11-22'], !!g1.rows[0].at['2026-11-08']], [['나래', '다온'], ['가람'], false, false]);
sc.eq('⑫ 다른 예배 · 다른 달 칸은 안 섞임', [A.svGrid(vB, '2026-11', '2').rows.length, A.svGrid(vB, '2026-11', 'W').rows.length, A.svGrid(vB, '2026-12', 'W').rows.length], [1, 0, 1]);
sc.eq('⑫ 예배 알약: 여섯(옛 화요는 배치 있을 때만) · 배치 있음 표시', A.svSvcsIn(vB, '2026-11').map(x => x.k + (x.has ? '*' : '')), ['1*', '2*', '3', 'LL', 'W', 'F*']);
sc.eq('⑫ 옛 화요 배치가 있는 달은 화요 알약도', A.svSvcsIn([bd('2025-03', [cell('2025-03-04', 'T', 'gd', '', ['가람'], 1)])], '2025-03').map(x => x.k), ['1', '2', '3', 'LL', 'W', 'F', 'T']);
sc.eq('⑫ 사람별: 이름 차례 · 몇 번 · 명단 없는 분도 · 그 달만', J(A.svWho(vB, '2026-11')).map(x => x.n + ':' + x.k + ':' + x.cnt), ['가람:pa:3', '나래:pb:3', '다온:n:다온:2', '라온:pc:2']);
sc.eq('⑫ 사람별: 달을 안 주면 판 전부', A.svWho(vB).find(x => x.k === 'pa').cnt, 4);
sc.eq('⑫ 내 섬김: 명단 없는 분도 열쇠로', A.svMine(vB, 'n:다온').map(c => c.date.slice(8) + c.svc + c.role), ['011gd', '27Fgd']);
sc.eq('⑫ 헌금 비전홀만 있는 날도 헌금 줄 하나', J(A.svFold([cell('2026-11-06', 'F', 'of', '비전홀', ['가람'], 1)]).map(c => [c.role, c.pl, c.w.map(A.svNm)])), [['of', '', ['가람(비전홀)']]]);
sc.eq('⑫ 한 예배 판도 헌금 자리를 붙임 · 자료(판)는 그대로', [A.svService(vB, '2026-11-01', '1').map(c => A.svRowLabel(c) + ':' + c.w.map(A.svNm).join(',')), Object.keys(vB[0].cells).some(k => k.endsWith('|of|비전홀'))],
  [['안내 1층:나래,다온', '안내 2층 입구:가람', '헌금:라온,라온(비전홀)', '합독:가람'], true]);
sc.eq('⑫ 내 섬김 묶기: 같은 날 · 같은 예배는 한 줄(역할 차례)', A.svGroup(A.svMine(vB, 'pa')).map(g => g.date.slice(8) + g.svc + ':' + g.items.map(c => c.role).join('/')), ['011:gd/rd', '151:gd', '02W:gd']);
const T2 = { '1': '09:30', '2': '11:30', F: '20:00' };
const fo = n => { const r = A.svFocus(vB, n, T2); return r ? r.date + ':' + r.svc : null; };
sc.eq('⑫ 지금 걸린 예배: 주일 아침 → 그 날 1부', fo({ date: '2026-11-01', min: 8 * 60 }), '2026-11-01:1');
sc.eq('⑫ 1부 시작 + 2시간 안은 여전히 1부(진행 중)', fo({ date: '2026-11-01', min: 11 * 60 + 29 }), '2026-11-01:1');
sc.eq('⑫ 1부가 끝나면 다음 배치(2부가 없는 날은 다음 주 1부)', fo({ date: '2026-11-01', min: 11 * 60 + 30 }), '2026-11-15:1');
sc.eq('⑫ 같은 날 둘이면 이른 시각(1부 9:30 다음 2부 11:30)', fo({ date: '2026-11-22', min: 0 }), '2026-11-22:2');
sc.eq('⑫ 때를 모르는 예배는 그 날 끝까지', A.svFocus(vB, { date: '2026-11-27', min: 23 * 60 + 50 }, {}).svc, 'F');
sc.eq('⑫ 남은 예배가 없으면 null', A.svFocus(vB, { date: '2027-01-01', min: 0 }, T2), null);
sc.eq('⑫ 모이는 때: 주일 20 · 15분 전 / LL · 금요 30 · 20분 전 / 수요 20분 전 안내 · 때 모르면 null',
  [J(A.svPrep('1', '09:30')), J(A.svPrep('F', '20:00')), J(A.svPrep('W', '10:00')), A.svPrep('2', '')],
  [{ start: '9:30', pray: '9:10', guide: '9:15' }, { start: '20:00', pray: '19:30', guide: '19:40' }, { start: '10:00', pray: '', guide: '9:40' }, null]);
const c1 = { date: '2026-11-01', svc: '1' };
sc.eq('⑫ 시작까지: 18분 뒤 · 1시간 넘으면 시간 · 진행 중 · 끝남 · 다른 날 · 때 모름은 빈칸',
  [A.svUntil(c1, { date: '2026-11-01', min: 9 * 60 + 12 }, T2), A.svUntil(c1, { date: '2026-11-01', min: 8 * 60 }, T2), A.svUntil(c1, { date: '2026-11-01', min: 10 * 60 }, T2), A.svUntil(c1, { date: '2026-11-01', min: 12 * 60 }, T2), A.svUntil(c1, { date: '2026-10-31', min: 0 }, T2), A.svUntil(c1, { date: '2026-11-01', min: 0 }, {})],
  ['18분 뒤 시작', '1시간 30분 뒤 시작', '진행 중', '끝남', '', '']);
sc.eq('⑫ 설정 다듬기: 이름 20자 · 때는 HH:MM 로 · 틀린 때 · 모르는 예배는 버림',
  J(A.svNormCfg({ lead: '  가나다   목사  ', times: { '1': '9:30', '2': '25:00', LL: '17:00 ', X: '10:00', F: 'x' }, at: 5, more: 1 })), { lead: '가나다 목사', times: { '1': '09:30', LL: '17:00' }, pray: {}, guide: {}, at: 5 });
sc.eq('⑫ 설정이 없으면 빈 설정', J(A.svNormCfg(null)), { lead: '', times: {}, pray: {}, guide: {}, at: 0 });

// ⑭ 가져오기 바로잡기(S2c, HB 11/26) — 지어낸 이름. 10월 탭에도 11/1 이 있고, 그 날 3부에 11월 탭에는 없는 '내부안내 · 내부주보' 칸이 있다
const pc = (date, svc, role, pl, names) => ({ date, svc, role, pl, names });
const P10 = { ym: '2026-10', cells: [pc('2026-10-25', '1', 'rd', '', ['가람']), pc('2026-11-01', '3', 'gd', '내부안내', ['나래']), pc('2026-11-01', '3', 'gd', '내부주보', ['다온']),
  pc('2026-11-01', '1', 'gd', '1층', ['라온']), pc('2026-11-04', 'W', 'rd', '', ['마루'])] };
const P11 = { ym: '2026-11', cells: [pc('2026-11-01', '1', 'gd', '1층', ['바다']), pc('2026-11-01', '3', 'gd', '1층', ['사랑']), pc('2026-11-08', '1', 'rd', '', ['아라']), pc('2026-12-02', 'W', 'rd', '', ['자람'])] };
const ids = b => Object.keys(b.cells).sort();
sc.eq('⑭ 그 달 탭이 있나: 그 달 칸을 하나라도 읽었을 때만', [A.svOwnTab({ '2026-11': P11 }, '2026-11'), A.svOwnTab({ '2026-11': P11 }, '2026-12'), A.svOwnTab({ '2026-11': { cells: [] } }, '2026-11'), A.svOwnTab({ '2026-11': { cells: [pc('2026-12-02', 'W', 'rd', '', ['자람'])] } }, '2026-11')], [true, false, false, false]);
const t11 = A.svImportTabs(null, { people: {} }, { '2026-10': P10, '2026-11': P11 }, '2026-11', A.SV_IMP, 100);
sc.eq('⑭ 그 달 탭이 있으면 그 달 날짜는 그 탭만 — 10월 탭의 11/1 내부안내 · 내부주보 · 11/4 는 안 들어옴', [ids(t11.board), t11.own, t11.filled],
  [['2026-11-01|1|gd|1층', '2026-11-01|3|gd|1층', '2026-11-08|1|rd|'], true, 3]);
sc.eq('⑭ 같은 칸은 그 달 탭 이름 · 앞 달 탭에만 있는 이름은 명단에도 안 들어감', [t11.board.cells['2026-11-01|1|gd|1층'].w[0].n, t11.added.includes('나래'), t11.added.includes('라온')], ['바다', false, false]);
sc.eq('⑭ 가져오기 칸의 by = imp', t11.board.cells['2026-11-08|1|rd|'].by, 'imp');
const t12 = A.svImportTabs(null, { people: {} }, { '2026-10': P10, '2026-11': P11 }, '2026-12', A.SV_IMP, 100);
sc.eq('⑭ 그 달 탭이 아직 없으면(12월) 앞 달 탭에서 — 11월 탭의 12/2', [ids(t12.board), t12.own], [['2026-12-02|W|rd|'], false]);
const P12 = { ym: '2026-12', cells: [pc('2026-12-06', '1', 'rd', '', ['차오름'])] };
const t12b = A.svImportTabs(null, { people: {} }, { '2026-11': P11, '2026-12': P12 }, '2026-12', A.SV_IMP, 100);
sc.eq('⑭ 다음 달 탭이 생기면 그 달 날짜는 그 탭만 — 11월 탭의 12/2 는 안 씀', [ids(t12b.board), t12b.own], [['2026-12-06|1|rd|'], true]);
const t11x = A.svImportTabs(null, { people: {} }, { '2026-10': P10, '2026-11': { ym: '2026-11', cells: [] } }, '2026-11', A.SV_IMP, 100);
sc.eq('⑭ 그 달 탭을 하나도 못 읽었으면(경고) 앞 달 탭에서', ids(t11x.board), ['2026-11-01|1|gd|1층', '2026-11-01|3|gd|내부안내', '2026-11-01|3|gd|내부주보', '2026-11-04|W|rd|']);
// 이미 잘못 들어간 판: S1b 가져오기(by 'hb')가 10월 탭의 칸까지 넣었고, HB 가 앱에서 고친 칸 · 지운 칸도 있다
const old11 = A.svImportTabs(null, { people: {} }, { '2026-11': P11 }, '2026-11', 'hb', 10).board;
const bad11 = A.svImport(old11, { people: {} }, { ym: '2026-11', cells: P10.cells }, 'hb', 10).board;
const hand = A.svSet(A.svSet(bad11, { date: '2026-11-04', svc: 'W', role: 'rd', pl: '' }, [{ p: '', n: '하람' }], 'hb-app', 20), { date: '2026-11-22', svc: '1', role: 'cm', pl: '1조 빵' }, [{ p: '', n: '누리' }], 'hb-app', 20);
const st = A.svStale(hand, { '2026-10': P10, '2026-11': P11 }, '2026-11');
sc.eq("⑭ 빼야 할 칸: 그 달 탭에 없는 가져오기 칸만(11/1 3부 내부안내 · 내부주보) — 앱에서 고친 칸(11/4 봉독 · 성찬)은 빼지 않음", st.map(c => c.id), ['2026-11-01|3|gd|내부안내', '2026-11-01|3|gd|내부주보']);
sc.eq('⑭ 빼야 할 칸에 날짜 · 예배 · 역할 · 자리 · 이름(화면에만)', st.map(c => A.svLabel(c, true) + ' ' + c.w.map(x => x.n).join(',')), ['11/1 3부 안내 · 내부안내 나래', '11/1 3부 안내 · 내부주보 다온']);
sc.eq('⑭ 그 달 탭이 없으면 빼야 할 칸 없음(정리하지 않음)', [A.svStale(hand, { '2026-10': P10 }, '2026-11').length, A.svStale(hand, { '2026-10': P10, '2026-11': { cells: [] } }, '2026-11').length], [0, 0]);
sc.eq('⑭ 저절로 지우지 않음: 빼야 할 칸을 찾아도 판은 그대로 · 다시 가져와도 그대로', [A.svLive(hand).length, A.svLive(A.svImportTabs(hand, { people: {} }, { '2026-10': P10, '2026-11': P11 }, '2026-11', A.SV_IMP, 30).board).length], [A.svLive(hand).length, A.svLive(hand).length]);
const pr = A.svPrune(hand, st.map(c => c.id), A.SV_IMP, 40);
sc.eq('⑭ 누르면 지우기 표지(del · 그 때) · 다른 칸 그대로', [pr.n, pr.over, !!pr.board.cells['2026-11-01|3|gd|내부안내'].del, pr.board.cells['2026-11-01|3|gd|내부주보'].at, A.svLive(pr.board).length], [2, false, true, 40, A.svLive(hand).length - 2]);
sc.eq('⑭ 뺀 칸은 다시 가져와도 안 살아남 · 빼야 할 칸 0', [A.svLive(A.svImportTabs(pr.board, { people: {} }, { '2026-10': P10, '2026-11': P11 }, '2026-11', A.SV_IMP, 50).board).length, A.svStale(pr.board, { '2026-11': P11 }, '2026-11').length], [A.svLive(hand).length - 2, 0]);
sc.eq('⑭ 맞추기에서 지우기 표지가 이김(낡은 기기의 판이 못 살림)', A.svLive(A.svMergeBoard(hand, pr.board)).some(c => c.pl === '내부안내'), false);
sc.eq('⑭ 앱에서 고친 칸 · 판에 없는 칸은 골라 보내도 안 지움', [A.svPrune(hand, ['2026-11-04|W|rd|', '2026-11-22|1|cm|1조빵', '2026-11-30|1|rd|'], A.SV_IMP, 40).n, A.svSame(A.svPrune(hand, ['2026-11-04|W|rd|'], A.SV_IMP, 40).board, hand)], [0, true]);
// ⑲ 성도 화면으로 보기(1226-1) — 고른 분의 승인된 신청 모양
{ const U = [{ uid: 'a', st: 'ok', kind: 'sv', camp: 'bd', part: [], pid: 'p1', bn: '', name: '가람' }, { uid: 'b', st: 'ok', kind: 'sv', camp: 'bs', part: ['tm'], pid: '', bn: '나린', name: '나린솔' }, { uid: 'c', st: 'ok', kind: 'staff', camp: 'bd', part: [], pid: 'p9', bn: '', name: '교역' }];
  const v = (o, l, p) => { const x = A.svViewJoin(o, l, p); return [x.ok, x.join.camp, x.join.pid, x.join.bn, [...x.join.part], x.join.st]; };
  sc.eq('⑲ 승인된 분은 그 신청 그대로(부산은 시트 이름으로 찾고 승인된 갈래만)', [v({ camp: 'bd', k: 'p1', name: '가람' }, U), v({ camp: 'bs', k: 'b:나린', name: '나린' }, U, ['sv', 'tm'])], [[true, 'bd', 'p1', '', [], 'ok'], [true, 'bs', '', '나린', ['tm'], 'ok']]);
  sc.eq('⑲ 승인 전이면 승인되었을 때의 모양 + false · 목록을 아직 모르면 null · 같은 번호의 교역자 신청은 안 씀', [v({ camp: 'bs', k: 'b:다온', name: '다온' }, U, ['sv', 'tm']), v({ camp: 'bs', k: 'b:다온', name: '다온' }, U, []), v({ camp: 'bd', k: 'p1', name: '가람' }, null), v({ camp: 'bd', k: 'p9', name: '교역' }, U)],
    [[false, 'bs', '', '다온', ['sv', 'tm'], 'ok'], [false, 'bs', '', '다온', ['sv'], 'ok'], [null, 'bd', 'p1', '', [], 'ok'], [false, 'bd', 'p9', '', [], 'ok']]);
}

const many = []; for (let i = 0; i <= A.SV_DEL_MAX; i++) many.push('2026-11-01|1|gd|x' + i);
sc.eq('⑭ 상한을 넘으면 아무것도 안 바꾸고 멈춤', [A.SV_DEL_MAX, A.svPrune(hand, many, A.SV_IMP, 40).over, A.svSame(A.svPrune(hand, many, A.SV_IMP, 40).board, hand)], [30, true, true]);

// ⑪ 가져오기 판(S1b) — 코드에서 지킬 것
const ui = HTML.slice(HTML.indexOf('/* ---------- 분당 예배위원 가져오기 (1122-V S1b)'), HTML.indexOf('/* ---------- 구글 자료 (1121-G G1'));
sc.eq('⑪ 판 구역을 찾음', ui.length > 1000, true);
sc.eq('⑪ 시트에 쓰지 않음(method · update · append · batchUpdate · clear 없음) · /off 안 부름', [/method\s*:/.test(ui), /values:(update|append|batchUpdate|clear)|:batchUpdate|valueInputOption/.test(ui), /'\/off'/.test(ui)], [false, false, false]);
sc.eq('⑪ 계정에 쓰는 곳: svmRef · svRef 의 set 뿐 · update · delete 없음 · 책(b16) · 교역자 칸 안 건드림',
  [(ui.match(/\.(set|update|delete)\(/g) || []).length === (ui.match(/(svmRef\([^)]*\)|svRef\([^)]*\))\.set\(/g) || []).length, /\.update\(|\.delete\(/.test(ui), /WRITE_FIELD|saveBook|cloudSave|collection\('staff'\)/.test(ui)], [true, false, false]);
sc.eq('⑪ HB 만(svCan = 미리보기 또는 주인)', /function svCan\(\) \{ return \(DEMO && !VA\.on\) \|\| \(!!FB\.user && FB\.role === 'owner'\); \}/.test(ui), true);
sc.eq('⑪ 메뉴 단추는 svCan 일 때만', /svCan\(\) \? dv\('svopen', 'gent'/.test(HTML), true);

// ⑬ 열람 화면(S2) — 코드에서 지킬 것
const v2 = HTML.slice(HTML.indexOf('/* ---------- 분당 예배위원 열람 (1122-V S2)'), HTML.indexOf('/* ---------- 구글 자료 (1121-G G1'));
sc.eq('⑬ 열람 구역을 찾음', v2.length > 1000, true);
sc.eq('⑬ 계정에 쓰는 곳은 설정 저장 하나(sv/cfg · 정한 칸만) · update · delete 없음 · 월 판 · 책 · 교역자 칸 안 씀',
  [(v2.match(/\.(set|update|delete|add)\(/g) || []).length, /svRef\('cfg'\)\.set\(c, \{ mergeFields: \['lead', 'times', 'pray', 'guide', 'at'\] \}\)/.test(v2), /svmRefT\([^)]*\)\.set|saveBook|cloudSave|collection\('staff'\)|WRITE_FIELD/.test(v2)], [1, true, false]);
sc.eq('⑬ 설정 저장은 HB(미리보기)만', /async function svCfgSave\(\) \{\n  if \(!svCan\(\)\) return;/.test(v2), true);
sc.eq("⑬ 명단(sv/people) · 고른 파일(sv/src)은 읽지 않음 · 실시간 듣기(onSnapshot) 없음", [/svRef\('people'\)|svRef\('src'\)/.test(v2), /onSnapshot/.test(v2)], [false, false]);
sc.eq('⑬ 월 판은 팀 문서에서(교역자 · 성도 = FB.team · HB = 자기 uid)', [/FB\.role === 'staff' \|\| FB\.role === 'serve' \? \(FB\.team \|\| ''\) : FB\.role === 'owner' \? FB\.user\.uid/.test(v2), /collection\('rota'\)\.doc\(SVV\.team\)\.collection\('svm'\)/.test(v2)], [true, true]);
sc.eq('⑬ 설정(sv/cfg)은 HB · 교역자 · 성도 모두 팀 문서에서 읽음(S3 — 규칙이 엶) · 못 읽으면 조용히 빈 설정', [/cfg = force \|\| !fresh\(SVV\.cfgAt\)/.test(v2), /collection\('rota'\)\.doc\(SVV\.team\)\.collection\('sv'\)\.doc\('cfg'\)\.get\(\)/.test(v2)], [true, true]);
sc.eq("⑬ 탭: 교역자 = '예배위원' 탭(교역자 탭 없음) · HB = '교역자' · '예배위원' 탭이 따로(1130 ③) · 성도 = 오늘 + 예배위원 두 탭(S3 · 1212-T)", [/ALL_TABS\.filter\(t => t\.id !== \(isStaff\(\) \? 'people' : ''\)\)/.test(HTML), /const base = isServe\(\) \? ALL_TABS\.filter\(t => t\.id === 'today' \|\| t\.id === 'serve'\)/.test(HTML)], [true, true]);
sc.eq('⑬ 교역자 누름 허락(staffOk)에 보기 단추만(+ 분당 · 부산 · 예배위원 · 예배팀, 1130 ③-B) · 설정 단추는 없음', [/d\.svv \|\| d\.svm \|\| d\.svdn \|\| d\.svp \|\| d\.svk \|\| d\.svday \|\| d\.svboard \|\| d\.svcamp \|\| d\.svpart\) return true;/.test(HTML), /STAFF_ACTS = new Set\(\[[^\]]*'svcfg/.test(HTML)], [true, false]);
sc.eq('⑬ 열람 구역 화면 글에 HB 없음(성도 화면 = 담당 교역자)', /['"`][^'"`\n]*\bHB\b[^'"`\n]*['"`]/.test(v2.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '')), false);

// ⑯ 1122-V S2e — 연락처 맞추기에 더할 이름(계정 명단 sv/people). 이름은 지어낸 것
{
  const people = { people: { pa: { name: '한빛솔', pools: ['2|gd'] }, pb: { name: '이가람', pools: ['3|of'] }, pc: { name: '지운이', del: true }, pd: { name: '모아솔' } } };
  sc.eq('⑯ 명단 이름(지운 분 빼고) · 빈 명단 · 이상한 id 는 버림', [A.svPhNames(people).sort(), A.svPhNames(null), A.svPhNames({ people: { 'x y': { name: '나쁜id' } } })], [['모아솔', '이가람', '한빛솔'], [], []]);
  const x = A.svImport({ ym: '2026-12', st: 'open', cells: {} }, null, { ym: '2026-12', cells: [{ date: '2026-12-06', svc: '2', role: 'gd', pl: '내부안내', names: ['새솔', '한결'] }] }, 'imp', 1);
  sc.eq('⑯ 가져오기가 만든 명단 그대로 쓸 수 있음', A.svPhNames(x.people).sort(), ['새솔', '한결']);
}

// ⑰ 1122-V S3 — 로그인 신청 · 승인. 이름 · 이메일은 지어낸 것
{
  sc.eq('⑰ 누가 무엇으로: 팀 명단에 있으면 교역자(비밀번호여도) · 비밀번호면 주인 · 구글 · 명단 밖은 손님',
    [A.svGateRole({ team: 'hb', pass: false }), A.svGateRole({ team: 'hb', pass: true }), A.svGateRole({ team: '', pass: true }), A.svGateRole({ team: '', pass: false }), A.svGateRole(null)],
    ['staff', 'staff', 'owner', 'guest', 'guest']);
  const J1 = A.svJoinNorm({ uid: 'u1', email: 'Sol@Example.com', name: '  한빛  솔 ', at: 5, st: 'wait', kind: 'zz', pid: 'x y' });
  sc.eq('⑰ 신청 문서 다듬기: 이메일 작은 글자 · 이름 빈칸 정리 · 모르는 갈래 · 틀린 pid 버림', J(J1), { uid: 'u1', email: 'sol@example.com', name: '한빛 솔', at: 5, st: 'wait', kind: '', pid: '', dat: 0, camp: 'bd', part: [], bn: '' });
  sc.eq('⑰ 이름 없는 · 글자 없는 · 틀린 uid 신청은 버림 · 모르는 상태는 wait',
    [A.svJoinNorm({ uid: 'u1', name: '' }), A.svJoinNorm({ uid: 'u1', name: '123 !!' }), A.svJoinNorm({ uid: 'a/b', name: '가람' }), A.svJoinNorm({ uid: 'u2', name: '가람', st: 'root' }).st], [null, null, null, 'wait']);
  sc.eq('⑰ 이름 20자까지 · 영문도 됨', [A.svJoinName('가'.repeat(25)).length, A.svJoinName('Sol Kim'), A.svJoinName('—')], [20, 'Sol Kim', '']);
  const st = (j, h) => A.svJoinStage(j && A.svJoinNorm(j), h);
  sc.eq('⑰ 손님 화면: 팀 모름 → 링크 · 신청 없음 → 이름 · 기다림 · 거절 · 성도 · 교역자 · 승인인데 사람이 없으면 기다림',
    [st(null, ''), st(null, 'hb'), st({ uid: 'u', name: '가', st: 'wait' }, 'hb'), st({ uid: 'u', name: '가', st: 'no' }, 'hb'), st({ uid: 'u', name: '가', st: 'ok', kind: 'sv', pid: 'p1' }, 'hb'),
      st({ uid: 'u', name: '가', st: 'ok', kind: 'staff', pid: 'p9' }, 'hb'), st({ uid: 'u', name: '가', st: 'ok', kind: 'sv' }, 'hb'), st({ uid: 'u', name: '가', st: 'ok', kind: 'sv', pid: 'p1' }, '')],
    ['link', 'name', 'wait', 'no', 'sv', 'staff', 'wait', 'link']);
  sc.eq('⑰ 초대 링크: 주소의 h= · 붙여 넣은 글 속 주소 · id 하나 · 다른 글은 빈칸',
    [A.svHomeOf('?h=AbC123xyz'), A.svHomeOf('https://sweeter.my/rotation/?demo=0&h=Team_1-xyz&x=1'), A.svHomeOf('링크: https://sweeter.my/rotation/?h=abcdefghij 입니다'), A.svHomeOf('abcdefghijklmnopqrstuvwx12'), A.svHomeOf('?h=ab'), A.svHomeOf('?h=<script>'), A.svHomeOf('')],
    ['AbC123xyz', 'Team_1-xyz', 'abcdefghij', 'abcdefghijklmnopqrstuvwx12', '', '', '']);
  sc.eq('⑰ 초대 링크 만들기 → 다시 읽으면 같은 팀', A.svHomeOf(A.svInvite('Hb9Team0001')), 'Hb9Team0001');
  const ppl = [{ id: 'p1', name: '한빛솔', sub: '2부 헌금' }, { id: 'p2', name: '이가람', alias: ['이 가람B'] }, { id: 'p3', name: '모아솔' }, { id: 'p4', name: '지운이', del: true }];
  sc.eq('⑰ 사람 후보: 같은 이름(빈칸 무시) 하나면 미리 고름 · 그분이 맨 앞 · 나머지는 가나다 · 지운 분 빠짐',
    (x => [x.pick, x.list.map(p => p.id)])(A.svJoinCands('한빛 솔', ppl)), ['p1', ['p1', 'p3', 'p2']]);
  sc.eq('⑰ 다른 이름(alias)으로도 맞음', A.svJoinCands('이가람B', ppl).pick, 'p2');
  sc.eq('⑰ 같은 이름이 둘이면 미리 고르지 않음(둘 다 맨 앞) · 없으면 빈칸',
    [(x => [x.pick, x.hit])(A.svJoinCands('한빛솔', ppl.concat({ id: 'p5', name: '한빛솔' }))), A.svJoinCands('새사람', ppl).pick, A.svJoinCands('', ppl).hit], [['', ['p1', 'p5']], '', []]);
  sc.eq('⑰ 섬김 갈래 한 줄', [A.svPoolText(['2|of', '1|gd', 'W|gd', 'F|rd']), A.svPoolText([])], ['2부 헌금 · 1부 안내 · 수요 안내', '']);
  const P0 = { people: { p1: { name: '한빛솔', email: '', pools: ['2|of'], at: 1 }, p2: { name: '이가람', email: 'sol@example.com', at: 1 }, p3: { name: '지운이', del: true } } };
  const L = A.svLinkEmail(P0, 'p1', 'Sol@Example.com', 'hb', 9);
  sc.eq('⑰ 이메일 잇기: 그분에게 · 같은 이메일을 가진 다른 분에게서는 뺌(이름을 알림) · 고친 때 · 누가',
    [L.people.people.p1.email, L.people.people.p1.at, L.people.people.p1.by, L.people.people.p2.email, L.moved], ['sol@example.com', 9, 'hb', '', ['이가람']]);
  sc.eq('⑰ 없는 분 · 지운 분 · 빈 이메일은 잇지 않음', [A.svLinkEmail(P0, 'zz', 'a@example.com', 'hb', 9), A.svLinkEmail(P0, 'p3', 'a@example.com', 'hb', 9), A.svLinkEmail(P0, 'p1', '', 'hb', 9)], [null, null, null]);
  const L2 = A.svLinkEmail(L.people, 'p1', 'sol@example.com', 'hb', 20);
  sc.eq('⑰ 이미 이어져 있으면 고친 때가 그대로(다시 써도 같은 판)', [L2.people.people.p1.at, L2.moved], [9, []]);
  sc.eq('⑰ 떼기: 그 이메일만 비움 · 없으면 null', [(x => x.people.p1.email)(A.svUnlinkEmail(L.people, 'SOL@example.com', 'hb', 30).people), A.svUnlinkEmail(P0, 'zz@example.com', 'hb', 30)], ['', null]);
  const N = A.svAddPerson(P0, ' 새 솔 ', 'hb', 40);
  sc.eq('⑰ 새 분 더하기: 새 id · 이름 · 빈 이메일 · 갈래 없음', [N.id in P0.people, N.people.people[N.id].name, N.people.people[N.id].email, N.people.people[N.id].pools], [false, '새 솔', '', []]);
  sc.eq('⑰ 같은 이름이 이미 있으면 그분 · 이름이 아니면 null', [A.svAddPerson(P0, '한빛 솔', 'hb', 41).id, A.svAddPerson(P0, '!!', 'hb', 41)], ['p1', null]);
  sc.eq('⑰ 승인 칸: 갈래 · 사람이 있어야 · 거절은 no',
    [J(A.svJoinDecide('ok', 'sv', 'p1', 'hb', 7)), A.svJoinDecide('ok', 'sv', '', 'hb', 7), A.svJoinDecide('ok', 'boss', 'p1', 'hb', 7), J(A.svJoinDecide('no', '', '', 'hb', 8)), A.svJoinDecide('zz')],
    [{ st: 'ok', kind: 'sv', pid: 'p1', dat: 7, by: 'hb', camp: 'bd', part: [], bn: '' }, null, null, { st: 'no', dat: 8, by: 'hb' }, null]);
}
// ⑰ 코드에서 지킬 것 — 로그인 문 구역
{
  const g = HTML.slice(HTML.indexOf('/* ---------- 로그인 문 · 신청 · 승인 (1122-V S3'), HTML.indexOf('/* ---------- 메뉴 — 보기 · 계정 · 개발'));
  sc.eq('⑰ 로그인 문 구역을 찾음', g.length > 2000, true);
  sc.eq('⑰ 성도 · 손님 쪽은 교역자 책(rota/{팀} 문서 자체) · 명단에 쓰지 않음 — 신청 · 자기 표지만',
    (gp => [/ref = joinRef\(G\.home, u\.uid\)/.test(gp) && /ref\.set\(/.test(gp) && !/\b(?!ref\b)\w+\.set\(\{ uid: u\.uid/.test(gp), /homeRef\([^)]*\)\.set\(/.test(gp), /WRITE_FIELD|cloudSave|saveBook|svRef\(|collection\('staff'\)|\.update\(|\.delete\(/.test(gp)])(g.slice(0, g.indexOf('/* HB 승인'))), [true, true, false]);
  sc.eq('⑰ 명단(sv/people) · 책은 HB 승인 쪽에서만(svCan 확인 뒤)', /async function jnApprove\([^)]*\) \{\n  if \(!svCan\(\)\) return;/.test(g), true);
  sc.eq('⑰ 성도 · 손님은 책을 저장하지 않음(saveBook · cloudSave 는 주인만)', [/function saveBook\(\) \{\n  if \(VA\.on\) \{[^\n]*\n  if \(FB\.role !== 'owner' && !DEMO && FB\.user\) return;/.test(HTML), /if \(DEMO \|\| !FB\.user \|\| !FB\.db \|\| FB\.role !== 'owner'\) return;/.test(HTML)], [true, true]);
  sc.eq("⑰ 성도의 팀 = FB.team · 월 판은 하나씩 읽어 막힌 달(초안)은 빈 달", [/FB\.role === 'staff' \|\| FB\.role === 'serve' \? \(FB\.team \|\| ''\)/.test(HTML), /need\.map\(svmGet\)/.test(HTML)], [true, true]);
  sc.eq("⑰ 이름은 어디서나 '섬김 로테이션'(탭 제목 · 머리 · 홈 화면)", [/<title>섬김 로테이션<\/title>/.test(HTML), /alt="">섬김 로테이션<span id="ver-top">/.test(HTML), /content="섬김 로테이션">/.test(HTML), /교역자 로테이션<\/title>|alt="">교역자 로테이션/.test(HTML)], [true, true, true, false]);
  const man = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'rotation', 'manifest.json'), 'utf8'));
  sc.eq("⑰ 홈 화면 앱 이름(manifest)도 '섬김 로테이션'", [man.name, man.short_name], ['섬김 로테이션', '섬김 로테이션']);
}

// ⑱ 1128-8 — 예배마다 기도 · 안내 시작 시각(적으면 그 시각, 비면 규칙대로) · 설정 읽기
sc.eq('⑱ 기도 · 안내를 적으면 그 시각', J(A.svPrep('1', '09:00', { pray: '08:35', guide: '8:45' })), { start: '9:00', pray: '8:35', guide: '8:45' });
sc.eq('⑱ 비우면 규칙대로(주일 20 · 15분 전)', J(A.svPrep('1', '09:00', { pray: '', guide: '' })), J(A.svPrep('1', '09:00')));
sc.eq('⑱ 한쪽만 적어도 됨', J(A.svPrep('F', '20:00', { guide: '19:30' })), { start: '20:00', pray: '19:30', guide: '19:30' });
sc.eq('⑱ 설정 읽기: pray · guide 도 예배 열쇠 · 시각 꼴만', J(A.svNormCfg({ times: { '1': '09:00' }, pray: { '1': '8:35', X: '1:00', '2': '99:00' }, guide: { LL: '15:20' } })), { lead: '', times: { '1': '09:00' }, pray: { '1': '08:35' }, guide: { LL: '15:20' }, at: 0 });
{
  const HTML = fs.readFileSync(path.join(__dirname, '..', 'rotation', 'index.html'), 'utf8');
  sc.eq('⑱ 탭 순서 = 오늘 · 주간 · 월간 · 예배위원 · 부산 · 교역자들', /const ALL_TABS = \[\{ id: 'today'[^\]]*\{ id: 'week'[^\]]*\{ id: 'month'[^\]]*\{ id: 'serve'[^\]]*\{ id: 'busan'[^\]]*\{ id: 'people'/.test(HTML), true);
  sc.eq('⑱ 로그인 문에 "예배위원 · 교역자" 줄 · 이름 안내 글 없음', [/gwho">예배위원/.test(HTML), /명단에 적힌 이름 그대로/.test(HTML)], [false, false]);
  sc.eq('⑱ 설정 시각은 시 · 분 고르기(돌아가는 time 칸 아님) · 저장은 pray · guide 포함', [/id="sv-t-\$\{s\.k\}"[^>]*type="time"/.test(HTML), /mergeFields: \['lead', 'times', 'pray', 'guide', 'at'\]/.test(HTML), /svTmSel\('sv-' \+ f/.test(HTML)], [false, true, true]);
}

// ⑲ 1128-6 — 카톡 링크 미리보기: 가로 그림(1200×630)을 따로 두고 크기를 밝힌다
{
  const HT = fs.readFileSync(path.join(__dirname, '..', 'rotation', 'index.html'), 'utf8'), png = fs.readFileSync(path.join(__dirname, '..', 'rotation', 'og.png'));
  sc.eq('⑲ og:image 는 sweeter.my 의 og.png · 크기 1200×630 · summary_large_image', [/property="og:image" content="https:\/\/sweeter\.my\/rotation\/og\.png"/.test(HT), /og:image:width" content="1200"/.test(HT), /og:image:height" content="630"/.test(HT), /twitter:card" content="summary_large_image"/.test(HT)], [true, true, true, true]);
  sc.eq('⑲ og.png 실제 크기 1200×630', [png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
}

// ⑳ 1130 ③-B — 분당 · 부산. 이름은 지어낸 것
function svB0() { return Object.values(bd('2026-11', [cell('2026-11-22', '1', 'cm', '1조 빵', ['가'], 1), cell('2026-11-22', '1', 'rd', '', ['나'], 1), cell('2026-11-22', '1', 'gd', '2층 입구', ['다'], 1), cell('2026-11-22', '1', 'of', '', ['라'], 1), cell('2026-11-22', '1', 'gd', '1층', ['마'], 1)]).cells).sort(A.svRowOrd); }
{
  // 분당 모양 고정 — 부산을 얹어도 분당 배치표 · 알약 · 역할 차례는 그대로
  sc.eq('⑳ 분당 역할 차례: 안내(자리 차례) · 헌금 · 봉독 · 성찬', svB0().map(c => c.role + (c.pl ? ':' + c.pl : '')), ['gd:1층', 'gd:2층 입구', 'of', 'rd', 'cm:1조 빵']);
  sc.eq('⑳ 분당 예배 알약(base 없음) = 1부 · 2부 · 3부 · 라이프라인 · 수요 · 금요(옛 화요는 배치가 있을 때만)', A.svSvcsIn([], '2026-11').map(x => x.k), ['1', '2', '3', 'LL', 'W', 'F']);
  sc.eq('⑳ 분당 시트 구분 글은 광고를 만들지 않음 · 모르는 역할은 그대로 null', [A.svRoleOf('광고위원'), A.svRole('xx'), A.svRole('g:'), A.svRole('g:a|b')], [null, null, null, null]);
  sc.eq('⑳ 광고는 맨 뒤 역할(분당 차례 그대로) · 섬김 이름', [A.svRoleRank('gd'), A.svRoleRank('cm'), A.svRoleRank('ad'), A.svRoleTitle('gd'), A.svRoleTitle('ad')], [0, 3, 4, '안내위원', '광고위원']);
  // 부산 예배위원 사본(gsUnpack 꼴의 joined)
  const SERVE = { joined: { roles: { sun: [{ k: '안내', label: '안내' }, { k: '헌금', label: '헌금' }, { k: '봉독', label: '봉독' }, { k: '광고', label: '광고' }], fri: [{ k: '헌금', label: '헌금' }, { k: '안내', label: '안내' }] },
    sun: [{ date: '2026-12-06', svc: '2', relay: false, cells: { 광고: ['여한결'], 봉독: ['노하은'], 헌금: ['유단비', '장새힘'], 안내: ['문소라', '배하람'] } },
      { date: '2026-12-06', svc: 'LL', relay: false, cells: { 안내: ['문 소라'] } }, { date: '2026-12-13', svc: '2', relay: false, cells: { 안내: ['신다인'] } }],
    fri: [{ date: '2026-12-24', name: '8PM 워십나잇', relay: false, cells: { 안내: ['문소라'], 헌금: ['노하은'] } }] } };
  const X = A.svFromGs(SERVE, 'bserve'), XB = Object.values(X.boards);
  sc.eq('⑳ 부산 예배위원 → 달 판 · 칸(모두 공개 판 · 쓰지 않는 표시 by gs)', [Object.keys(X.boards), XB[0].st, Object.keys(XB[0].cells).length, Object.values(XB[0].cells).every(c => c.by === 'gs')], [['2026-12'], 'open', 8, true]);
  const g2 = A.svGrid(XB, '2026-12', '2');
  sc.eq('⑳ 2부 배치표: 줄 = 안내 · 헌금 · 봉독 · 광고(분당과 같은 차례) · 열 = 12월 주일 · 칸 이름', [g2.rows.map(r => A.svRowLabel(r)), g2.cols, g2.rows[0].at['2026-12-06'].w.map(x => x.n)],
    [['안내', '헌금', '합독', '광고'], ['2026-12-06', '2026-12-13', '2026-12-20', '2026-12-27'], ['문소라', '배하람']]);
  const so = A.svWho(XB, '2026-12').find(p => p.n === '문소라' || p.n === '문 소라');
  sc.eq('⑳ 사람 열쇠는 띄어쓰기 무시(문소라 = 문 소라) · 세 번', [so.k, so.cnt, A.svBsKey('문 소라')], ['b:문소라', 3, 'b:문소라']);
  const gr = A.svGroup(A.svMine(XB, 'b:문소라', '2026-12-01', '2026-12-31'));
  sc.eq('⑳ 내 섬김: 같은 날 다른 예배는 따로 묶음 · 금요 판(수요일 특별예배)도 그 날짜', gr.map(g => g.date + ' ' + g.svc), ['2026-12-06 2', '2026-12-06 LL', '2026-12-24 F']);
  sc.eq('⑳ 금요 · 특별예배 이름 · 예배 알약(부산 base) · 한 판(svService)', [X.names['2026-12-24|F'], A.svSvcsIn(XB, '2026-12', A.SV_BS_SVC).map(x => x.k + (x.has ? '' : '-')), A.svService(XB, '2026-12-06', '2').map(c => c.role)],
    ['8PM 워십나잇', ['1-', '2', 'LL', 'F'], ['gd', 'of', 'rd', 'ad']]);
  sc.eq('⑳ 지금 · 다가올 섬김(분당 svNow 그대로) — 시각은 설정 공용', J(A.svNow(XB, 'b:문소라', { date: '2026-12-06', min: 600 }, { '2': '11:00', LL: '16:00' })).items.map(c => c.svc), ['2', 'LL']);
  // 부산 예배팀 사본 — 역할은 시트 글 그대로 · 교역자 · 토요모임 뺌 · 같은 이름 둘째 줄 합침 · 중계
  const TEAM = { joined: { roles: { sun: [{ k: '예배인도', label: '예배 인도' }, { k: '싱어1', label: '싱어1' }, { k: '싱어1#2', label: '싱어1' }, { k: '메인건반', label: '메인 건반' }, { k: '교역자', label: '교역자' }, { k: '토요모임', label: '토요모임' }], fri: [{ k: '예배인도', label: '예배 인도' }] },
    sun: [{ date: '2026-12-06', svc: '2', relay: false, cells: { 메인건반: ['다솜'], 싱어1: ['나래'], '싱어1#2': ['라온'], 예배인도: ['가온'], 교역자: ['한빛'], 토요모임: ['기도회'] } },
      { date: '2026-12-13', svc: '2', relay: true, cells: {} }], fri: [{ date: '2026-12-11', name: 'AWAKE', relay: false, cells: { 예배인도: ['가온'] } }] } };
  const T = A.svFromGs(TEAM, 'bteam'), TB = Object.values(T.boards), tg = A.svGrid(TB, '2026-12', '2');
  sc.eq('⑳ 예배팀 줄 = 시트 차례(예배 인도 · 싱어1 · 메인 건반) · 교역자 · 토요모임 없음 · 싱어1 둘째 줄 합침', [tg.rows.map(r => A.svRowLabel(r)), tg.rows[1].at['2026-12-06'].w.map(x => x.n)],
    [['예배 인도', '싱어1', '메인 건반'], ['나래', '라온']]);
  sc.eq('⑳ 예배팀 섬김 이름엔 위원 없음 · 중계 표시 · 사람별에 교역자 없음', [A.svRoleTitle('g:예배인도'), T.relay['2026-12-13|2'], A.svWho(TB, '2026-12').map(p => p.n).sort()], ['예배 인도', 1, ['가온', '나래', '다솜', '라온']]);
  sc.eq('⑳ 가온: 12/6 2부 예배 인도 · 12/11 금요(AWAKE)', A.svMine(TB, 'b:가온').map(c => A.svLabel(c, true)), ['12/6 2부 예배 인도', '12/11 금요 예배 인도']);
  sc.eq('⑳ 빈 · 이상한 사본은 빈 판 · 모르는 예배(3부 없는 날) 무시', [J(A.svFromGs(null, 'bserve')), Object.keys(A.svFromGs({ joined: { sun: [{ date: '2026-12-06', svc: '9', cells: { 안내: ['가'] } }, { date: 'x', svc: '2', cells: {} }] } }, 'bserve').boards)], [{ boards: {}, names: {}, relay: {}, rl: {} }, []]);
  // 화면 — 부산은 읽기만(시트 사본) · 새 저장 칸 없음 · 설정 단추는 분당에서만
  const v3 = HTML.slice(HTML.indexOf('/* 분당 · 부산 (1130 ③-B, HB 12/1) — 무엇을 보나'), HTML.indexOf('/* ---------- 구글 자료 (1121-G G1'));
  sc.eq('⑳ 화면: 부산 자료는 gsData(시트 사본)에서 · 계정 쓰기 새로 없음 · 부산이면 설정 단추 없음 · 설정 읽기만 함께(svvLoad([]))',
    [/gsData\(kind\)/.test(v3), (v3.match(/\.(set|update|delete|add)\(/g) || []).length, /svCan\(\) && !bsn \? `<button class="svic" data-act="svcfg"/.test(v3), /svvLoad\(bsn \? \[\] : svvYms\(\)\)/.test(v3)], [true, 1, true, true]);
}

// ㉑ 1130 ③-B2 — 캠퍼스 신청. 이름은 지어낸 것
{
  sc.eq('㉑ 신청 칸: 분당 = 갈래 없이 · 부산 = 고른 갈래(차례 정리 · 모르는 것 버림) · 부산인데 갈래 없으면 null',
    [J(A.svJoinCamp('bd', ['sv'])), J(A.svJoinCamp('bs', ['tm', 'sv', 'xx'])), A.svJoinCamp('bs', []), J(A.svJoinCamp('', null))],
    [{ camp: 'bd', part: [] }, { camp: 'bs', part: ['sv', 'tm'] }, null, { camp: 'bd', part: [] }]);
  const nj = d => J(A.svJoinNorm(Object.assign({ uid: 'u', name: '문소라', st: 'ok', kind: 'sv' }, d)));
  sc.eq('㉑ 신청 문서: 캠퍼스 칸 없는 옛 신청 = 분당(갈래 · 부산 이름 무시) · 부산은 갈래 · 이름', [(x => [x.camp, x.part, x.bn])(nj({ part: ['sv'], bn: '가' })), (x => [x.camp, x.part, x.bn])(nj({ camp: 'bs', part: ['tm', 'zz'], bn: ' 문 소라 ' }))],
    [['bd', [], ''], ['bs', ['tm'], '문 소라']]);
  const st = d => A.svJoinStage(A.svJoinNorm(Object.assign({ uid: 'u', name: '가', st: 'ok', kind: 'sv' }, d)), 'hb');
  sc.eq('㉑ 화면 단계: 부산은 시트 이름 + 갈래가 있어야 성도 · 분당은 명단 사람(pid)', [st({ camp: 'bs', part: ['sv'], bn: '문소라' }), st({ camp: 'bs', part: [], bn: '문소라' }), st({ camp: 'bs', part: ['sv'] }), st({ camp: 'bs', part: ['sv'], pid: 'p1' }), st({ pid: 'p1' })],
    ['sv', 'wait', 'wait', 'wait', 'sv']);
  sc.eq('㉑ 승인 칸: 부산 = 캠퍼스 · 갈래 · 시트 이름(pid 비움) · 이름 · 갈래 없으면 null',
    [J(A.svJoinDecide('ok', 'sv', '', 'hb', 7, { bn: '문소라', part: ['tm', 'sv'] })), A.svJoinDecide('ok', 'sv', '', 'hb', 7, { bn: '', part: ['sv'] }), A.svJoinDecide('ok', 'sv', '', 'hb', 7, { bn: '가', part: [] })],
    [{ st: 'ok', kind: 'sv', camp: 'bs', part: ['sv', 'tm'], bn: '문소라', pid: '', dat: 7, by: 'hb' }, null, null]);
  sc.eq('㉑ 교역자 승인은 캠퍼스 칸을 안 적음', J(A.svJoinDecide('ok', 'staff', 'p9', 'hb', 7)), { st: 'ok', kind: 'staff', pid: 'p9', dat: 7, by: 'hb' });
  sc.eq('㉑ 캠퍼스 한 줄', [A.svCampText({ camp: 'bs', part: ['sv', 'tm'] }), A.svCampText({ camp: 'bs', part: ['tm'] }), A.svCampText({ camp: 'bd' }), A.svCampText(null)], ['부산 · 예배위원 · 예배팀', '부산 · 예배팀', '분당', '분당']);
  const SV2 = { joined: { roles: { sun: [{ k: '안내', label: '안내' }] }, sun: [{ date: '2026-12-06', svc: '2', cells: { 안내: ['문소라', '배하람'] } }, { date: '2026-12-13', svc: '2', cells: { 안내: ['문 소라'] } }], fri: [] } };
  const TM2 = { joined: { roles: { sun: [{ k: '싱어1', label: '싱어1' }] }, sun: [{ date: '2026-12-06', svc: '2', cells: { 싱어1: ['문소라', '가온'] } }], fri: [] } };
  sc.eq('㉑ 승인 판 부산 이름 후보: 고른 갈래의 표만 · 같은 분은 한 줄(몇 번) · 가나다', [A.svBsNames(SV2, TM2, ['sv']).map(p => p.name + ':' + p.sub), A.svBsNames(SV2, TM2, ['sv', 'tm']).map(p => p.name + ':' + p.sub)],
    [['문 소라:예배위원 2번', '배하람:예배위원 1번'], ['가온:예배팀 1번', '문 소라:예배위원 2번 · 예배팀 1번', '배하람:예배위원 1번']]);
  const g2 = HTML.slice(HTML.indexOf('/* ---------- 로그인 문 · 신청 · 승인 (1122-V S3'), HTML.indexOf('/* HB 승인 (S3)'));
  sc.eq('㉑ 코드: 신청은 캠퍼스 · 갈래를 함께(정한 칸만) · 부산 성도는 승인된 갈래의 표만 듣고 쓰지 않음 · 분당 성도 · 나가면 듣기 끔',
    [/ref\.set\(Object\.assign\(\{ name \}, cp, \{ at: now, v: APP_VERSION, st: 'wait' \}\), \{ merge: true \}\)/.test(g2) && /await put\(\{ camp: pc\.camp, part: pc\.part \}\)/.test(g2), /ref\.set\(Object\.assign\(\{ uid: u\.uid, email: u\.email, name \}, cp, \{ at: now, v: APP_VERSION, st: 'wait' \}\)\)/.test(g2),
      /j\.part\.map\(k => \(k === 'tm' \? 'bteam' : 'bserve'\)\)/.test(g2), /listenGs\(team, false, keys\)/.test(g2), /gsRef\([^)]*\)\.set|collection\('gs'\)[^;]*\.(set|update|delete)\(/.test(g2), /function leaveServe\(\) \{[^\n]*serveGs\(''\)/.test(g2)],
    [true, true, true, true, false, true]);
  sc.eq('㉑ 코드: 듣는 표는 늘 정한 목록 안에서만(only 는 거르기만 — 넓히지 못함) · 부산 승인은 명단 · 책에 쓰지 않음',
    [/const keys = GS_SRC\.map\(x => x\.k\)\.concat\(\['phones'\], MT_SRC\.map\(x => x\.k\), \['attwhy', 'attnames', 'link'\], own \? \['src'\] : \[\]\)\.filter\(k => !only \|\| only\.includes\(k\)\)/.test(HTML), /if \(s\.kind === 'bs'\) \{ \/\* 부산[^}]*\*\/ \}\n    else if \(s\.kind === 'sv'\)/.test(HTML)], [true, true]);
  sc.eq('㉑ 같은 이름이면 미리 고름(빈칸 무시) · 성도 열쇠는 어느 꼴이든 같음', [A.svJoinCands('문소라', A.svBsNames(SV2, TM2, ['sv'])).pick, A.svBsKey('문 소라') === A.svBsKey('문소라')], ['문 소라', true]);
}

sc.done();
