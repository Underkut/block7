// 심방 녹음(plaudhub/index.html) 판단 덩어리 — <script id="plaudhub-core"> 만 떼어 시험한다. Mac 도우미(helper.mjs)도 같은 덩어리를 쓴다.
//
// 지키는 것 (이름은 모두 지어낸 것):
//  ① CLI 글 표 읽기 — recent 의 '  번호  제목  날짜  길이' (제목 안의 두 칸 띄움 · 빈 제목 · 색 글자) · 길이 꼴
//  ② 모양이 바뀌면 멈춤 — 모르는 줄 · 첫 줄 없음 · 건수 다름 · 이상한 번호 · 이상한 길이 → ok:false, 까닭에 제목을 싣지 않음
//  ③ file 상세 읽기 — 키:값 줄 · start_at 이 없으면 created_at · 모양이 바뀌면 멈춤
//  ④ 세계 표준시 → 한국 시각 (자정 넘김 · 해 넘김 · 시간대 없는 글은 Z 로)
//  ⑤ 키워드 메뉴 — 다듬기 · 겹침 · 20개 · 20자 · 빼기 · 대소문자
//  ⑥ 고르기 — 키워드 저절로 · 직접 넣기 · 빼기 · 누르면 뒤집힘 · **긴 녹음(5시간)도 빼지 않음**(HB 결정 ④)
//  ⑦ 계기판 목록 — 기간 안만 · 새것부터 · 전사 어림
//  ⑧ 두 Mac 일감 맡기 — 동시에 집으면 한 대 · 꺼진 Mac 일감은 30분 뒤 풀림 · 새로 찍으면 안 풀림 · 끝난 것 · 뺀 것 · 이어받으면 처음 단계부터
//  ⑨ 녹음 줄 계획 — 바뀐 줄만 · PLAUD 에서 사라진 줄 지움 · 한꺼번에 많이 사라지면 안 지움(규모 상한)
//  ⑩ 파이어베이스 REST 값 바꾸기 왕복
//  ⑪ 요청 이름 목록 = 보안 규칙 · 문서 덩어리 = 에뮬레이터 규칙 · 일감 칸에 제목 자리 없음
//  ⑫ 도우미 — 판 맞음 · 계기판 파일에서 덩어리를 떼어 돌림 · 연결 자리는 block7.my 에서 온 것만 · 주소 지우기
//  ⑬ 설치 한 줄 — sudo 없음 · 묻고 나서 · 두 번째 Mac 도 같은 줄 · 지우기 · users/{uid} 안 건드림
//  ⑭ Mac 카드 — 켜짐 · 꺼짐 · 낡은 도우미 · 이름 다듬기
//  ⑮ (P3) 맡기기 — 실패는 한 시간 뒤 · 하는 동안 HB 가 빼면 멈춤 · 잃으면 멈춤 · 두 Mac 이 번갈아 집어도 한 대씩 · 맡을 차례
//  ⑯ (P3) 공간 모자람 — 5시간 녹음 · 모자라면 맡지 않음 · Mac 카드 글 · 준비 상태가 모자라면 안 함
//  ⑰ (P3) 음성 주소 지우기 — 'Audio Download URL:' 다음 줄 · 명령 줄에 주소 없음(-K - 표준 입력) · 까닭 · 기록에 주소 없음 · 모르는 꼴은 멈춤
//  ⑱ (P3) 드라이브 txt — 이름 = 녹음번호.txt · 머리말(+09:00 시각) · 이미 있으면 만들지 않음 · 임시 이름 → 이름 바꾸기 · 받은 소리 · WAV 지움
//  ⑲ (P3) 전사 진행 · 모델 시험 — whisper 진행 % · '전사 중 n분째' · 잰 빠르기로 어림 고침 · 시험 요청 · 시험 글은 계정에 안 감
//  ⑳ (P3b) 파일 이름 — PLAUD 제목 날짜 'YYYY-MM-DD HH:MM:SS 글' → 'YY-MMDD HH;MM 글' · 날짜 없으면 녹음 시각 · ':' '/' 걷기 · 같은 이름 (2) · 머리말 ID 로 같은 녹음 찾기
//  ㉑ (P3b) Mac 마다 자동 전사 · 쓰는 모델은 못 지움 · 임시 파일 크기 합계 · 비우기는 전사 중에도
//  ㉓ (P3c) 녹음 목록 B2 · D1 — 탭 나누기 · 제목에서 날짜 떼기 · 시각 · 날짜 묶음(오늘 · 어제) · 지금 · txt 지우기 · 다시 전사 요청 · 드라이브에 없음(규모 상한) · 끝난 줄 · 그림 단추 · 버전 단추
//  ㉔ (P3d) 온라인 전용 드라이브 파일 — 머리말을 못 읽어도 이름으로 찾기(기억한 이름 · 녹음번호.txt · 제목 이름) · 남의 파일은 안 집음 · 틀림없을 때만 이름 바꿈
//  ㉕ (P3e) PLAUD 전사문 — file 의 transcript 줄 · 'MM-DD' 떼기 · 'p' 이름 · 6시간 기다림 · whisper 되풀이(-mc 0 · 의심) · 끝냄에 src · odd · P/W 알약
//  ㉖ (P4) AI 초안 — 모델 목록 · 기본 모델 · 지침(기본 v2.2 · 고친 것) + 늘 붙는 답 꼴 · 받은 글 읽기 · 심방 노트 규격(care-core) 통과 · 저절로(키워드만) ·
//      두 Mac 겹침 없이 집기 · 이미 보낸 것은 다시 안 만듦 · 대기함 한 줄(머리줄 차례) · 같은 녹음 확인 · 열쇠는 그 Mac 에만 · 까닭에 값 · 이름 없음
//  ㉚ (1128 ①) 지침 여럿 — 예전 지침 하나 = '심방' 기본 그대로 · 걸린 키워드의 지침(맨 위 먼저) · HB 가 고른 지침 · 지운 지침 · 목록 다듬기 · 답 꼴은 늘 · 계기판 고르기 판
//  ㉛ (1128 ④) 전사 힘 — Mac 마다 Power · Middle · Light · 일꾼 수(-t) · 우선순위(띄운 뒤 낮춤) · 시간 제한 배수 · 하는 일 글
//  ㉒ (P3b) 잠근 사본 — 암호 문구 → 키 · 맞는 암호만 열림 · 잠근 글에 평문이 없음 · 표지에 암호가 없음 · 계기판 복사(누른 자리에서 시작) · 받기 이름
//  ㉜ (1204 창 B-A) [지금] · [모두 지금 시작] — 누른 녹음은 시작될 때까지 들고 있음 · 모르는 녹음은 계정에서 읽어 옴 · 실패 뒤 기다림도 건너뜀 ·
//      끝난 녹음은 맡기(tryClaim)로 다시 안 읽음 · PLAUD 전사로 바꿔도 있던 AI 초안은 그대로(OpenAI 비용) · 기다리는 줄의 까닭 · 저절로 시작하는 때
//  ㉟ (1129-2) 이야기 대상 — 답 꼴(AI_PACKET)의 기록마다 story_about · 심방 노트 규격(care-core pkValidate)이 같은 칸을 받음 · 답 꼴에 나온 칸 이름을 규격이 모두 앎 ·
//      도우미 판을 올려 새 답 꼴 · 규격을 함께 받게(⑫)
const fs = require('fs'), path = require('path'), vm = require('vm'), http = require('http'), os = require('os');
const { makeScorer } = require('./_load');
const sc = makeScorer();

const ROOT = path.join(__dirname, '..');
const HTML = fs.readFileSync(path.join(ROOT, 'plaudhub', 'index.html'), 'utf8');
const m = HTML.match(/<script id="plaudhub-core">([\s\S]*?)<\/script>/);
if (!m) { console.error('plaudhub-core 덩어리를 못 찾았습니다'); process.exit(2); }
const ctx = { console, Math, JSON, Number, Object, Set, Map, Array, String, Date, RegExp, Promise, Error, crypto: globalThis.crypto, TextEncoder, TextDecoder, btoa, atob };
vm.createContext(ctx); vm.runInContext(m[1] + '\n;this.__PH = PH;', ctx);
const A = ctx.__PH;
const J = x => JSON.parse(JSON.stringify(x));
const ID = c => 'f_' + String(c).repeat(32).slice(0, 32);

(async () => {
// ① recent 글 표
const RECENT = '\nRecordings in the last 14 days: 4\n\n'
  + '  ' + ID('a') + '  김하늘 집사 심방  2026-11-22  48m00s\n'
  + '  ' + ID('b') + '  박소망  성도 전화심방  2026-11-21  12m03s\n'
  + '  ' + ID('c') + '    2026-11-20  6s\n'
  + '  ' + ID('d') + '  교역자 회의  2026-11-19  4h05m\n\n';
{
  const p = A.parseRecent(RECENT);
  sc.eq('① 읽힘', p.ok, true);
  sc.eq('① 네 줄', p.rows.length, 4);
  sc.eq('① 번호 · 제목 · 날짜 · 길이(초)', J(p.rows[0]), { id: ID('a'), name: '김하늘 집사 심방', date: '2026-11-22', d: 2880 });
  sc.eq('① 제목 안의 두 칸 띄움은 제목으로', p.rows[1].name, '박소망  성도 전화심방');
  sc.eq('① 빈 제목', p.rows[2].name, '');
  sc.eq('① 4시간 5분 = 14700초', p.rows[3].d, 14700);
  const color = RECENT.replace(/(f_[a-z0-9]{32})/g, '\x1b[36m$1\x1b[39m').replace(/(\d{4}-\d{2}-\d{2})/g, '\x1b[90m$1\x1b[39m');
  sc.eq('① 색 글자(터미널 꾸밈)가 섞여도 같다', J(A.parseRecent(color)), J(p));
  sc.eq('① 녹음 없음', J(A.parseRecent('No recordings in the last 14 days.\n')), { ok: true, rows: [] });
  sc.eq('① 길이 꼴', [A.durSec('1h05m'), A.durSec('12m03s'), A.durSec('45s'), A.durSec('-'), A.durSec('12:03')], [3900, 723, 45, 0, null]);
}
// ② 모양이 바뀌면 멈춤
{
  const bad = [
    ['모르는 줄', RECENT.replace('\n\n  ', '\n\n  NEW COLUMN\n  ')],
    ['첫 줄 없음', RECENT.replace('Recordings in the last 14 days: 4', '')],
    ['건수 다름', RECENT.replace(': 4', ': 5')],
    ['길이 꼴이 바뀜', RECENT.replace('48m00s', '48:00')],
    ['번호 꼴이 아님', RECENT.replace(ID('a'), 'f-a/b')],
    ['JSON 으로 바뀜', '[{"id":"' + ID('a') + '","name":"김하늘 집사 심방"}]'],
    ['빈 글', ''],
    ['없다면서 줄이 있음', 'No recordings in the last 14 days.\n  ' + ID('a') + '  x  2026-11-22  1s\n'],
  ];
  for (const [k, t] of bad) { const p = A.parseRecent(t); sc.eq('② 멈춤: ' + k, [p.ok, !!p.err], [false, true]); }
  const p = A.parseRecent(RECENT.replace('\n\n  ', '\n\n  김하늘 모르는 줄\n  '));
  sc.eq('② 까닭에 줄 내용(제목 · 이름)을 싣지 않는다', /김하늘/.test(p.err), false);
}
// ③ file 상세
const FILE = '\nFile Details:\n\n  id:           ' + ID('a') + '\n  name:         김하늘 집사 심방\n  created_at:   2026-11-22T06:53:00\n  start_at:     2026-11-22T06:05:00\n'
  + '  duration:     48m00s\n  serial_number: 8810B30000000000\n  audio:        unknown (run `plaud audio` to check)\n  transcript:   unavailable\n  summary:      unavailable\n\n';
{
  const q = A.parseFileDetail(FILE);
  sc.eq('③ 읽힘', q.ok, true);
  sc.eq('③ 시작 = start_at (세계 표준시)', q.t, Date.UTC(2026, 10, 22, 6, 5));
  sc.eq('③ 만든 때 = created_at', q.c, Date.UTC(2026, 10, 22, 6, 53));
  sc.eq('③ 길이 · 제목', [q.d, q.name], [2880, '김하늘 집사 심방']);
  sc.eq('③ start_at 이 - 이면 created_at', A.parseFileDetail(FILE.replace('2026-11-22T06:05:00', '-')).t, Date.UTC(2026, 10, 22, 6, 53));
  { const e = A.parseFileDetail(FILE.replace('  name:         김하늘 집사 심방\n', '  name:\n')); sc.eq('③ 제목 없는 녹음(name: 뒤가 빔)도 읽음', [e.ok, e.name], [true, '']); }
  sc.eq('③ 모르는 줄이 끼면 멈춤', A.parseFileDetail(FILE.replace('  summary:', 'SUMMARY\n  summary:')).ok, false);
  sc.eq('③ id 가 없으면 멈춤', A.parseFileDetail(FILE.replace(/  id: .*\n/, '')).ok, false);
  sc.eq('③ 시각을 못 읽으면 멈춤', A.parseFileDetail(FILE.replace('2026-11-22T06:53:00', '어제')).ok, false);
}
// ④ 한국 시각
{
  sc.eq('④ 시간대 없는 글은 세계 표준시', A.apiMs('2026-11-22T06:05:00'), Date.UTC(2026, 10, 22, 6, 5));
  sc.eq('④ Z · +09:00 꼴', [A.apiMs('2026-11-22T06:05:00Z'), A.apiMs('2026-11-22T15:05:00+09:00')], [Date.UTC(2026, 10, 22, 6, 5), Date.UTC(2026, 10, 22, 6, 5)]);
  sc.eq('④ 숫자 꼴(천분의 1초 · 초)', [A.apiMs('1763791500000'), A.apiMs('1763791500')], [1763791500000, 1763791500000]);
  const now = Date.UTC(2026, 10, 23, 1, 0);
  sc.eq('④ 06:05Z = 오후 3:05 (일)', A.kstLabel(Date.UTC(2026, 10, 22, 6, 5), now), '11. 22. (일) 오후 3:05');
  sc.eq('④ 16:30Z = 다음 날 오전 1:30 (월)', A.kstLabel(Date.UTC(2026, 10, 22, 16, 30), now), '11. 23. (월) 오전 1:30');
  sc.eq('④ 03:00Z = 정오 12:00', A.kstLabel(Date.UTC(2026, 10, 22, 3, 0), now), '11. 22. (일) 오후 12:00');
  sc.eq('④ 15:00Z = 자정 0시 → 오전 12:00', A.kstLabel(Date.UTC(2026, 10, 22, 15, 0), now), '11. 23. (월) 오전 12:00');
  sc.eq('④ 해가 다르면 해를 붙임 (12/31 20:00Z = 새해 1/1)', A.kstLabel(Date.UTC(2025, 11, 31, 20, 0), Date.UTC(2025, 11, 31, 10, 0)), '2026. 1. 1. (목) 오전 5:00');
  sc.eq('④ 시각 모름', A.kstLabel(NaN, now), '시각 모름');
  sc.eq('④ 길이 글', [A.durLabel(2880), A.durLabel(14700), A.durLabel(6)], ['48분', '4시간 5분', '6초']);
}
// ⑤ 키워드 메뉴
{
  sc.eq('⑤ 저장이 없으면 기본 \'심방\'', J(A.normKw(undefined)), ['심방']);
  sc.eq('⑤ 다 지운 목록은 빈 채로(직접 고른 것만)', J(A.normKw([])), []);
  sc.eq('⑤ 다듬기 · 겹침 · 빈 것', J(A.normKw(['  심방 ', '심방', '', '상담', 'PLAUD', 'plaud'])), ['심방', '상담', 'PLAUD']);
  sc.eq('⑤ 더하기', J(A.addKw(['심방'], ' 상담 ')), { list: ['심방', '상담'], err: '' });
  sc.eq('⑤ 같은 것은 안 더함', A.addKw(['심방'], '심방').err, '이미 있습니다');
  sc.eq('⑤ 빈 글자', A.addKw(['심방'], '   ').err, '빈 글자는 넣을 수 없습니다');
  sc.eq('⑤ 20개까지', A.addKw(Array.from({ length: 20 }, (_, i) => 'k' + i), 'x').err, '키워드는 20개까지입니다');
  sc.eq('⑤ 20자에서 자름', A.addKw([], '가'.repeat(30)).list[0].length, 20);
  sc.eq('⑤ 빼기', J(A.removeKw(['심방', '상담'], '심방')), ['상담']);
  sc.eq('⑤ 대소문자 없이 찾기', A.kwHit('Visit 기록', ['visit']), 'visit');
}
// ⑥ 고르기
{
  const r = (n, d) => ({ id: ID('a'), n, d: d || 60 });
  sc.eq('⑥ 제목에 키워드 → 저절로', A.pickState(r('김하늘 집사 심방'), null, ['심방']), 'auto');
  sc.eq('⑥ 키워드 없으면 안 고름', A.pickState(r('교역자 회의'), null, ['심방']), 'none');
  sc.eq('⑥ 제목 없는 녹음도 직접 넣음', A.pickState(r(''), { pick: 'in' }, ['심방']), 'in');
  sc.eq('⑥ 키워드가 있어도 직접 빼면 뺌', A.pickState(r('김하늘 집사 심방'), { pick: 'out' }, ['심방']), 'out');
  sc.eq('⑥ 누르면 뒤집힘', [A.tapPick('auto'), A.tapPick('in'), A.tapPick('out'), A.tapPick('none')], ['out', 'out', 'in', 'in']);
  // (P4c) 짧게 = 전사까지 · 길게 = 초안까지 — 쓸 칸(dr: wait 적기 · del 지우기 · '' 그대로)
  sc.eq('⑥ P4c 짧게 누르면 전사까지(pick in · dr 건드리지 않음)', [A.tapPick2('none', false, null), A.tapPick2('none', false, { id: 'x' })], [{ pick: 'in', dr: '' }, { pick: 'in', dr: '' }]);
  sc.eq('⑥ P4c 길게 누르면 pick in + dr wait(전사 전에 미리 적음)', [A.tapPick2('none', true, null), A.tapPick2('out', true, { pick: 'out' })], [{ pick: 'in', dr: 'wait' }, { pick: 'in', dr: 'wait' }]);
  sc.eq('⑥ P4c 짧게 다시 고르면 앞서 적은 dr wait 를 지움', A.tapPick2('out', false, { pick: 'out', dr: 'wait' }), { pick: 'in', dr: 'del' });
  sc.eq('⑥ P4c 골라진 줄은 길게든 짧게든 뺀다 · 미리 적은 wait 는 함께 지움 · 다른 dr(ok · sent)은 그대로', [A.tapPick2('in', false, { pick: 'in', dr: 'wait' }), A.tapPick2('auto', true, null), A.tapPick2('in', true, { pick: 'in', dr: 'sent' })], [{ pick: 'out', dr: 'del' }, { pick: 'out', dr: '' }, { pick: 'out', dr: '' }]);
  {
    const NOW = Date.parse('2026-11-25T03:00:00Z'), rc = (id, n) => ({ id, n, t: NOW - 7200e3, c: NOW - 7200e3, d: 600 }), RS = { f_a: rc('f_' + 'a'.repeat(32).slice(0, 32), '심방 하나'), f_b: rc('f_' + 'b'.repeat(32).slice(0, 32), '회의'), f_c: rc('f_' + 'c'.repeat(32).slice(0, 32), '심방 둘'), f_d: rc('f_' + 'd'.repeat(32).slice(0, 32), '회의 둘') };
    const ia = RS.f_a.id, ib = RS.f_b.id, ic = RS.f_c.id, id_ = RS.f_d.id;
    const rows = A.listView(RS, { [ib]: { id: ib, pick: 'in' }, [id_]: { id: id_, pick: 'in', dr: 'wait' }, [ic]: { id: ic, pick: 'out', dr: 'wait' } }, { kw: ['심방'] }, NOW);
    const by = Object.fromEntries(rows.map(x => [x.id, x]));
    sc.eq('⑥ P4c 모양: 키워드(초안 저절로) · 직접 + wait = 가득(full) · 직접만 = 테두리', [by[ia].full, by[ib].full, by[id_].full, by[ic].full], [true, false, true, false]);
    sc.eq('⑥ P4c 모양: AI 초안을 끄면 키워드 줄도 테두리(전사까지)', A.listView(RS, {}, { kw: ['심방'], ai: { on: false } }, NOW).find(x => x.id === ia).full, false);
  }
  // (P4d) 전사 중 줄 — Mac '하는 일' 글에서 진행 · 남은 시간
  sc.eq('⑥ P4d 전사 진행: 6분째 42% → 약 8분 남음(지난 5.5분 기준)', [A.sttInfo('전사 중 6분째 (42%)'), A.sttLabel(A.sttInfo('전사 중 6분째 (42%)'))], [{ min: 6, pct: 42, left: 8 }, '전사 중 42% · 8분 남음']);
  sc.eq('⑥ P4d 진행률이 아직 없으면 남은 시간 없이 · 끝에 가까우면 1분 · 1시간 넘으면 시간', [A.sttLabel(A.sttInfo('전사 중 1분째')), A.sttLabel(A.sttInfo('전사 중 30분째 (99%)')), A.sttLabel(A.sttInfo('전사 중 31분째 (20%)'))], ['전사 중', '전사 중 99% · 1분 남음', '전사 중 20% · 2시간 2분 남음']);
  sc.eq('⑥ P4d 전사 중이 아닌 글 · 모델 시험 글은 건드리지 않음', [A.sttInfo('쉼'), A.sttInfo('녹음 받는 중'), A.sttInfo('모델 시험 — 터보 전사 중 (50%)'), A.sttInfo('')], [null, null, null, null]);
  sc.eq('⑥ 5시간 회의도 키워드면 고름 (길이로 빼지 않음)', A.pickState(r('구역 심방 모임', 5 * 3600), null, ['심방']), 'auto');
  sc.eq('⑥ 5시간 회의를 직접 넣을 수 있음', A.isPicked(A.pickState(r('교역자 회의', 5 * 3600), { pick: 'in' }, ['심방'])), true);
  sc.eq('⑥ 설정 다듬기 (모르는 기간 · 모델은 기본 = 터보, HB 11/23)', J(A.settingsOf({ kw: ['상담'], days: 99, model: 'tiny' })), { kw: ['상담'], kwt: [], days: 14, model: 'large-v3-turbo-q5_0', pw: true, km: {} });
  sc.eq('⑥ 고른 모델은 그대로', A.settingsOf({ model: 'medium-q5_0' }).model, 'medium-q5_0');
}
// ⑦ 계기판 목록
{
  const now = Date.UTC(2026, 10, 23, 1, 0), H = 3600e3;
  const recs = {
    [ID('a')]: { id: ID('a'), n: '김하늘 집사 심방', t: now - 3 * H, c: now - 2 * H, d: 2880 },
    [ID('b')]: { id: ID('b'), n: '교역자 회의', t: now - 30 * H, c: now - 29 * H, d: 4 * 3600 },
    [ID('c')]: { id: ID('c'), n: '옛 심방', t: now - 20 * 24 * H, c: now - 20 * 24 * H, d: 60 },
  };
  const v = A.listView(recs, { [ID('b')]: { pick: 'in' } }, { kw: ['심방'], days: 14 }, now);
  sc.eq('⑦ 기간(14일) 안만', v.map(x => x.id), [ID('a'), ID('b')]);
  sc.eq('⑦ 새것부터 · 고름 표시', v.map(x => [x.st, x.picked]), [['auto', true], ['in', true]]);
  sc.eq('⑦ 한국 시각 글', v[0].when, '11. 23. (월) 오전 7:00');
  sc.eq('⑦ 전사 어림 = 길이 ÷ 모델 빠르기 + 1분 (기본 터보 = 6배)', [v[0].est, v[1].est], [Math.ceil(48 / 6) + 1, 40 + 1]);
  sc.eq('⑦ 중간 모델(4배)이면 더 길게 어림', A.estMin(4 * 3600, 'medium-q5_0'), 61);
  const v2 = A.listView(recs, {}, { kw: ['심방'], days: 14 }, now, { 'large-v3-turbo-q5_0': 3 });
  sc.eq('⑦ 잰 빠르기(모델 시험 3배)가 있으면 그것으로 어림', v2[0].est, 16 + 1);
}
// ⑧ 두 Mac 일감 맡기 — 조건부 쓰기(파이어베이스 트랜잭션과 같은 뜻)를 흉내 내는 가게
{
  const store = () => {
    const S = { docs: {}, now: 1e12 };
    S.io = mac => ({
      read: async id => ({ job: S.docs[id] ? J(S.docs[id].v) : null, ver: S.docs[id] ? S.docs[id].ver : null, now: S.now }),
      write: async (id, patch, ver) => { const cur = S.docs[id]; if ((cur ? cur.ver : null) !== ver) return false;
        S.docs[id] = { v: Object.assign({}, cur ? cur.v : {}, patch, { at: S.now }), ver: (cur ? cur.ver : 0) + 1 }; return true; },
    });
    return S;
  };
  const id = ID('a');
  // 동시에: 둘이 같은 판을 읽은 뒤 쓴다
  {
    const S = store(), home = S.io('집'), office = S.io('사무실');
    const r1 = await home.read(id), r2 = await office.read(id);
    const w1 = await home.write(id, { st: 'work', step: 'get', mac: '집' }, r1.ver), w2 = await office.write(id, { st: 'work', step: 'get', mac: '사무실' }, r2.ver);
    sc.eq('⑧ 같은 판을 읽고 둘이 쓰면 하나만 들어감', [w1, w2], [true, false]);
    const c = await A.tryClaim(office, id, '사무실');
    sc.eq('⑧ 진 쪽은 다시 읽고 \'다른 Mac 이 하는 중\' 으로 물러남', J(c), { ok: false, why: 'busy', mac: '집' });
    sc.eq('⑧ 맡은 Mac 은 그대로 집', S.docs[id].v.mac, '집');
  }
  // tryClaim 둘을 엇갈려 돌려도 한 대만
  {
    const S = store();
    const rs = await Promise.all([A.tryClaim(S.io('집'), id, '집'), A.tryClaim(S.io('사무실'), id, '사무실')]);
    sc.eq('⑧ tryClaim 둘을 함께 돌려도 한 대만 맡음', rs.filter(r => r.ok).length, 1);
  }
  // 꺼진 Mac
  {
    const S = store(); await A.tryClaim(S.io('집'), id, '집');
    S.now += 29 * 60e3; sc.eq('⑧ 29분: 아직 집 Mac 몫', (await A.tryClaim(S.io('사무실'), id, '사무실')).why, 'busy');
    S.now += 2 * 60e3; const c = await A.tryClaim(S.io('사무실'), id, '사무실');
    sc.eq('⑧ 31분: 꺼진 집 Mac 일감이 풀려 사무실이 이어받음', [c.ok, c.how, c.from, S.docs[id].v.mac], [true, 'expired', '집', '사무실']);
    sc.eq('⑧ 이어받으면 처음 단계(받기)부터', S.docs[id].v.step, 'get');
    sc.eq('⑧ 뒤늦게 깨어난 집 Mac 은 새로 찍지 못하고 멈춤', J(await A.renew(S.io('집'), id, '집', 'stt')), { ok: false, why: 'lost' });
    sc.eq('⑧ … 끝냈다고도 못 적음', (await A.finish(S.io('집'), id, '집', true)).ok, false);
  }
  // 긴 녹음 — 일하는 동안 새로 찍으면 안 풀림
  {
    const S = store(); await A.tryClaim(S.io('집'), id, '집');
    for (let i = 0; i < 12; i++) { S.now += A.RENEW_MS; await A.renew(S.io('집'), id, '집', 'stt'); }   // 1시간 전사
    sc.eq('⑧ 1시간 전사 중 5분마다 새로 찍으면 사무실이 못 가져감', (await A.tryClaim(S.io('사무실'), id, '사무실')).why, 'busy');
    sc.eq('⑧ 새로 찍을 때 단계도 적음', S.docs[id].v.step, 'stt');
    sc.eq('⑧ 같은 Mac 이 다시 켜지면 하던 단계에서', (await A.tryClaim(S.io('집'), id, '집')).step, 'stt');
    sc.eq('⑧ 끝냄', (await A.finish(S.io('집'), id, '집', true)).ok, true);
    S.now += 2 * A.LEASE_MS; sc.eq('⑧ 끝난 것은 다시 안 집음', (await A.tryClaim(S.io('사무실'), id, '사무실')).why, 'done');
  }
  sc.eq('⑧ HB 가 뺀 것은 안 집음', A.claimCheck({ pick: 'out' }, '집', 0).why, 'out');
  sc.eq('⑧ 실패는 다시 집을 수 있음', A.claimCheck({ st: 'fail', step: 'stt' }, '집', 0).ok, true);
  { const S = store(); await A.tryClaim(S.io('집'), id, '집'); await A.finish(S.io('집'), id, '집', false, 'x'.repeat(300));
    sc.eq('⑧ 실패 까닭은 120자까지 · 상태 fail', [S.docs[id].v.err.length, S.docs[id].v.st], [120, 'fail']); }
  {
    const now = 1e12, recs = { [ID('a')]: { id: ID('a'), n: '김하늘 심방', t: 3 }, [ID('b')]: { id: ID('b'), n: '회의', t: 1 }, [ID('c')]: { id: ID('c'), n: '박소망 심방', t: 2 }, [ID('d')]: { id: ID('d'), n: '이은혜 심방', t: 0 } };
    const jobs = { [ID('b')]: { pick: 'in' }, [ID('d')]: { st: 'work', mac: '사무실', at: now - 60e3 } };
    sc.eq('⑧ 맡을 차례: 고른 것 · 남이 하지 않는 것 · 오래된 것부터', J(A.wantedJobs(recs, jobs, { kw: ['심방'] }, '집', now)), [ID('b'), ID('c'), ID('a')]);
  }
}
// ⑨ 녹음 줄 계획
{
  const from = 1000, old = { [ID('a')]: { id: ID('a'), n: '김하늘 심방', t: 5, c: 2000, d: 60 }, [ID('b')]: { id: ID('b'), n: '박소망 심방', t: 5, c: 2000, d: 60 }, [ID('z')]: { id: ID('z'), n: '옛것', t: 1, c: 10, d: 1 } };
  const rows = [{ id: ID('a'), name: '김하늘 심방', t: 5, c: 2000, d: 60 }, { id: ID('c'), name: '새 녹음', t: 9, c: 3000, d: 30 }];
  const p = A.recPlan(old, rows, from);
  sc.eq('⑨ 같은 줄은 안 씀 · 새 줄만 씀', p.put.map(x => x.id), [ID('c')]);
  sc.eq('⑨ 기간 안에서 사라진 줄은 지움 · 기간 밖 옛것은 둠', [p.del, p.held], [[ID('b')], 0]);
  sc.eq('⑨ 쓰는 칸은 제목 · 시작 · 만든 때 · 길이 · PLAUD 전사 있음(p)뿐', Object.keys(p.put[0].v).sort(), ['c', 'd', 'n', 'p', 't']);
  sc.eq('⑨ 제목이 바뀌면 씀', A.recPlan(old, [{ id: ID('a'), name: '김하늘 집사 심방', t: 5, c: 2000, d: 60 }, { id: ID('b'), name: '박소망 심방', t: 5, c: 2000, d: 60 }], from).put.length, 1);
  const many = {}; for (let i = 0; i < 20; i++) many['f_' + String(i).padStart(32, '0')] = { id: 'f_' + String(i).padStart(32, '0'), n: 'x', t: 1, c: 5000, d: 1 };
  const q = A.recPlan(many, [], from);
  sc.eq('⑨ 한꺼번에 20개가 사라지면 지우지 않고 알림(규모 상한)', [q.del.length, q.held], [0, 20]);
}
// ⑩ REST 값
{
  const v = { n: '김하늘 심방', t: 1763791500000, d: 2880, f: 1.5, ok: true, no: null, kw: ['심방', '상담'], ready: { brew: true, model: false } };
  const enc = {}; for (const k of Object.keys(v)) enc[k] = A.fsEnc(v[k]);
  const back = A.fsDoc({ name: 'projects/p/databases/(default)/documents/plaud/u/rec/' + ID('a'), fields: enc, updateTime: '2026-11-23T00:00:00.000001Z' });
  sc.eq('⑩ 왕복', J(Object.assign({}, back, { id: undefined, _ut: undefined })), J(v));
  sc.eq('⑩ 문서 이름 · 판', [back.id, back._ut], [ID('a'), '2026-11-23T00:00:00.000001Z']);
  sc.eq('⑩ 큰 정수는 글로(파이어베이스 꼴)', A.fsEnc(1763791500000), { integerValue: '1763791500000' });
  sc.eq('⑩ 시각 값 → 천분의 1초', A.fsDec({ timestampValue: '2026-11-22T06:05:00Z' }), Date.UTC(2026, 10, 22, 6, 5));
}
// ⑪ 규칙 · 문서
{
  const rules = fs.readFileSync(path.join(__dirname, 'rules', 'plaud.rules'), 'utf8'), doc = fs.readFileSync(path.join(ROOT, 'docs', 'plaudhub', 'firestore-rules.md'), 'utf8');
  const blk = s => { const a = s.indexOf('    // ── PLAUD 도우미(plaud) — 여기서부터 ──'), b = s.indexOf('    // ── PLAUD 도우미 — 여기까지 ──'); return a >= 0 && b > a ? s.slice(a, b) : null; };
  sc.eq('⑪ 문서의 규칙 덩어리 = 에뮬레이터로 시험한 규칙', [!!blk(doc), blk(doc) === blk(rules)], [true, true]);
  const what = (/d\(\)\.what in \[([^\]]*)\]/.exec(rules) || [])[1] || '';
  sc.eq('⑪ 규칙이 받는 요청 이름 = 도우미가 아는 이름(INSTALLS)', what.split(',').map(s => s.trim().replace(/'/g, '')), J(A.CMD_WHAT));
  const jobKeys = (/match \/job\/\{id\}[\s\S]*?hasOnly\(\[([^\]]*)\]\)/.exec(rules) || [])[1] || '';
  sc.eq('⑪ 일감 칸에는 제목 · 전사문 자리가 없다', jobKeys.split(',').map(s => s.trim().replace(/'/g, '')), ['st', 'step', 'mac', 'at', 'pick', 'err', 'gone', 'src', 'odd', 'dr', 'dre', 'gd']);
  sc.eq('⑪ 녹음 번호 꼴 = 판단 덩어리와 같음', rules.includes("'^[A-Za-z0-9_]{8,64}$'") && String(A.ID_RE) === '/^[A-Za-z0-9_]{8,64}$/', true);
  sc.eq('⑪ 규칙은 plaud 칸만 (users 를 열지 않음)', /match \/users/.test(rules), false);
  const macKeys = (/match \/mac\/\{name\}[\s\S]*?hasOnly\(\[([^\]]*)\]\)/.exec(rules) || [])[1] || '';
  sc.eq('⑪ Mac 소식 칸: 깔린 모델 · 모델 시험 결과가 더해짐(글 자리는 없음)', macKeys.split(',').map(s => s.trim().replace(/'/g, '')), ['at', 'doing', 'ready', 'v', 'err', 'cli', 'models', 'test', 'disk', 'listed', 'aik', 'aim']);
  const setKeys = (/allow create, update: if own\(\) && d\(\)\.keys\(\)\.hasOnly\(\[([^\]]*)\]\)/.exec(rules) || [])[1] || '';
  sc.eq('⑪ (P3b) 설정 칸: Mac 마다 자동 · 잠금 표지(암호 자체는 없음)', setKeys.split(',').map(s => s.trim().replace(/'/g, '')), ['kw', 'kwt', 'days', 'model', 'auto', 'kdf', 'ai', 'res', 'gd', 'pw', 'km']);
  const txtKeys = (/match \/txt\/\{id\}[\s\S]*?hasOnly\(\[([^\]]*)\]\)/.exec(rules) || [])[1] || '';
  sc.eq('⑪ (P3b) 잠근 사본 칸: 잠근 글 · iv · 판뿐(평문 · 제목 칸 없음)', txtKeys.split(',').map(s => s.trim().replace(/'/g, '')), ['c', 'iv', 'v']);
  const drKeys = (/match \/draft\/\{id\}[\s\S]*?hasOnly\(\[([^\]]*)\]\)/.exec(rules) || [])[1] || '', cfgKeys = (/match \/cfg\/\{id\}[\s\S]*?hasOnly\(\[([^\]]*)\]\)/.exec(rules) || [])[1] || '';
  sc.eq('⑪ (P4) 초안 · 지침 칸: 잠근 글뿐(평문 · 모델 열쇠 칸 없음)', [drKeys, cfgKeys].map(x => x.split(',').map(s => s.trim().replace(/'/g, ''))), [['c', 'iv', 'v', 'fc', 'fiv'], ['c', 'iv', 'v']]);
  const aiKeys = (/d\(\)\.ai\.keys\(\)\.hasOnly\(\[([^\]]*)\]\)/.exec(rules) || [])[1] || '';
  sc.eq('⑪ (P4 · P4e) 설정 ai 칸: 켜기 · 옛 모델 · 모델 두 칸 · 단가 · 환율뿐(OpenAI 열쇠 자리 없음)', aiKeys.split(',').map(s => s.trim().replace(/'/g, '')), ['on', 'model', 'auto', 'big', 'price', 'krw']);
  sc.eq('⑪ (P4e) 전사까지만 키워드 목록 ≤ 20 · 사용량 칸은 달 이름(YYYY-MM)만 = MONTH_RE', [/d\(\)\.kwt is list && d\(\)\.kwt\.size\(\) <= 20/.test(rules), /match \/use\/\{m\}[\s\S]*?m\.matches\('\^20\[0-9\]\{2\}-\(0\[1-9\]\|1\[0-2\]\)\$'\)/.test(rules), ['2026-11', '2026-13', '26-11', '2026-1'].map(x => A.MONTH_RE.test(x))], [true, true, [true, false, false, false]]);
  sc.eq('⑪ (1212 ②) 문서 맨 위 장 = 다시 붙이기 (1212 ②)', /^# [^\n]*\n[\s\S]*?\n## ([^\n]*)/.exec(doc)[1].startsWith('다시 붙이기 (1212 ②'), true);
  sc.eq('⑪ (1128 ①) 지침 칸 cfg = guide 또는 g_… 이름표(= GD_ID_RE) · 일감 gd 도 같은 꼴 · 설정 gd · res 는 12개까지',
    [/\(id == 'guide' \|\| id\.matches\('\^g_\[a-z0-9\]\{4,20\}\$'\)\)/.test(rules), /d\(\)\.gd == 'guide' \|\| d\(\)\.gd\.matches\('\^g_\[a-z0-9\]\{4,20\}\$'\)/.test(rules), String(A.GD_ID_RE) === '/^g_[a-z0-9]{4,20}$/',
      /d\(\)\.gd is list && d\(\)\.gd\.size\(\) <= 12/.test(rules), /d\(\)\.res is map && d\(\)\.res\.size\(\) <= 12/.test(rules), A.GD_MAX], [true, true, true, true, true, 12]);
  sc.eq('⑪ (P4) 규칙의 초안 상태 = 판단 덩어리의 DR_ST', ((/d\(\)\.dr in \[([^\]]*)\]/.exec(rules) || [])[1] || '').split(',').map(s => s.trim().replace(/'/g, '')), J(A.DR_ST));
}
// ⑫ 도우미
{
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8');
  sc.eq('⑫ 도우미 판 = 계기판이 아는 최신 판', (/export const HELPER_VERSION = '([^']+)'/.exec(HELPER) || [])[1], A.HELPER_LATEST);
  sc.eq('⑫ 도우미는 판단을 두 벌로 갖지 않는다(parseRecent 를 스스로 정의하지 않음)', /function parseRecent|function claimCheck/.test(HELPER), false);
  sc.eq('⑫ 도우미는 PLAUD 사용 통계 · 새 판 알림을 끈다', /PLAUD_TELEMETRY_DISABLED = '1'/.test(HELPER) && /PLAUD_NO_UPDATE_NOTIFIER = '1'/.test(HELPER), true);
  sc.eq('⑫ 전사 길의 명령은 core 의 PIPE 표로만(도우미에 ffmpeg · curl · whisper 명령 글이 없음)', /run\(\s*'(ffmpeg|curl|whisper-cli|whisper-cpp)'|\['(ffmpeg|whisper-cli)',/.test(HELPER) || !/runP\('audio'/.test(HELPER), false);
  sc.eq('⑫ 받은 소리 · WAV 는 끝나면 지운다', /finally \{[\s\S]{0,200}rmQuiet\(ogg, wav/.test(HELPER), true);
  sc.eq('⑫ sudo 를 부르지 않는다', /['"]sudo['"]/.test(HELPER), false);
  sc.eq('⑫ 주소 지우기 (24시간 열쇠가 기록에 남지 않게)', A.clean('받기 실패 https://x.example/a.ogg?X-Amz-Signature=abc 다시'), '받기 실패 [주소] 다시');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'plaudhub-'));
  process.env.PLAUDHUB_DIR = tmp; process.env.PLAUDHUB_PORT = '47919'; process.env.PLAUDHUB_DEV_ORIGIN = 'http://127.0.0.1:8765';
  const H = await import(path.join(ROOT, 'plaudhub', 'helper.mjs'));
  const PH2 = H.runCore(H.extractCore(HTML));
  sc.eq('⑫ 도우미가 계기판 파일에서 덩어리를 떼어 돌림', [PH2.APP_VERSION, PH2.parseRecent(RECENT).rows.length], [A.APP_VERSION, 4]);
  H._setCore(PH2);
  sc.eq('⑫ 덩어리가 없으면 비었다고 함', H.extractCore('<html></html>'), '');
  let paired = null;
  const srv = H.makeServer(async j => { paired = j; });
  await new Promise(r => srv.listen(47919, '127.0.0.1', r));
  const req = (method, p, headers, body) => new Promise(res => {
    const q = http.request({ host: '127.0.0.1', port: 47919, method, path: p, headers }, r => { let b = ''; r.on('data', d => b += d); r.on('end', () => res({ code: r.statusCode, h: r.headers, b })); });
    if (body) q.write(body); q.end();
  });
  const ok = { origin: 'https://block7.my', host: '127.0.0.1:47919' };
  let r = await req('GET', '/hello', ok);
  sc.eq('⑫ block7.my 에서 온 인사에 답함', [r.code, JSON.parse(r.b).app, r.h['access-control-allow-origin'], r.h['access-control-allow-private-network']], [200, 'plaudhub', 'https://block7.my', 'true']);
  r = await req('GET', '/hello', { origin: 'https://evil.example', host: '127.0.0.1:47919' });
  sc.eq('⑫ 다른 사이트는 막음', [r.code, r.h['access-control-allow-origin']], [403, undefined]);
  r = await req('GET', '/hello', { host: '127.0.0.1:47919' });
  sc.eq('⑫ 출처 없는 요청(다른 프로그램)도 막음', r.code, 403);
  r = await req('GET', '/hello', { origin: 'https://block7.my', host: 'evil.example:47919' });
  sc.eq('⑫ 주소를 바꿔치기한 요청(DNS 바꿔치기)도 막음', r.code, 403);
  r = await req('POST', '/pair', Object.assign({ 'content-type': 'application/json' }, ok), JSON.stringify({ rt: 'x', uid: 'u', mac: '집' }));
  sc.eq('⑫ 연결 요청을 넘김', [r.code, paired && paired.mac], [200, '집']);
  r = await req('POST', '/pair', { origin: 'https://evil.example', host: '127.0.0.1:47919', 'content-type': 'application/json' }, JSON.stringify({ rt: 'y', uid: 'u', mac: '남' }));
  sc.eq('⑫ 다른 사이트의 연결 요청은 받지 않음', [r.code, paired.mac], [403, '집']);
  r = await req('OPTIONS', '/pair', ok);
  sc.eq('⑫ 미리 묻기(OPTIONS)에 답함', r.code, 204);
  srv.close();
  sc.eq('⑫ 도우미 폴더는 내 폴더 안(시스템 폴더 아님)', /path\.join\(HOME, 'Library', 'Application Support', 'plaudhub'\)/.test(HELPER), true);
  sc.eq('⑫ 열쇠 파일은 나만 읽기(600)', /writeJson\('token\.json', [^)]*, true\)/.test(HELPER) && /0o600/.test(HELPER), true);
  fs.rmSync(tmp, { recursive: true, force: true });
}
// ⑬ 설치 한 줄
{
  const SH = fs.readFileSync(path.join(ROOT, 'plaudhub', 'install.sh'), 'utf8'), code = SH.split('\n').filter(l => !/^\s*#/.test(l)).join('\n');
  sc.eq('⑬ sudo 를 쓰지 않는다', /\bsudo\s+(?!없이)/.test(code.replace(/say "[^"]*"/g, '')), false);
  sc.eq('⑬ 묻는 것은 터미널에서 직접 받는다(붙여 넣기로 돌아도)', /read -r a <\/dev\/tty/.test(SH), true);
  sc.eq('⑬ 시작 전에 묻는다', /ask "시작할까요\?"/.test(SH), true);
  sc.eq('⑬ Node 를 깔기 전에 묻는다', /ask "깔까요\?"[\s\S]*"\$BREW" install node/.test(SH), true);
  sc.eq('⑬ 자동 시작 표 이름 · 도우미 자리', /LABEL="my\.block7\.plaudhub"/.test(SH) && /Library\/Application Support\/plaudhub/.test(SH), true);
  sc.eq('⑬ 같은 줄을 다시 붙여도 됨(옛 것을 내리고 다시 켬)', /launchctl bootout[\s\S]*launchctl bootstrap/.test(SH), true);
  sc.eq('⑬ 지우기 한 줄이 있음', /"\$\{1:-\}" = "uninstall"/.test(SH), true);
  sc.eq('⑬ 계기판 설치 안내 = 실제 주소', HTML.includes("'curl -fsSL ' + SITE + 'install.sh | bash'") && A.SITE === 'https://block7.my/plaudhub/', true);
  // (P4) 계기판은 심방 노트가 고른 시트 id 를 읽으려고 users/{uid}/data/care 를 **읽기만** 한 곳 — 쓰기 · 다른 칸은 없다. 도우미는 아예 없음
  sc.eq('⑬ 계기판 · 도우미는 users/{uid} 에 쓰지 않음(계기판은 심방 노트 설정 읽기 한 곳)', [(HTML.match(/collection\('users'\)/g) || []).length, /collection\('users'\)\.doc\(FB\.user\.uid\)\.collection\('data'\)\.doc\('care'\)\.get\(\)/.test(HTML), /\/users\//.test(HTML), /users/.test(fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8'))], [1, true, false, false]);
}
// ⑭ Mac 카드
{
  const now = 1e12;
  const v = A.macView({ id: '집', at: now - 60e3, doing: '쉼', v: A.HELPER_LATEST, ready: { brew: true, whisper: false } }, now);
  sc.eq('⑭ 1분 전 소식 = 켜짐', [v.alive, v.ago, v.doing], [true, '방금', '쉼']);
  sc.eq('⑭ 준비 상태 ✓ ✗ 모름', v.ready.filter(x => ['brew', 'whisper', 'model'].includes(x.k)).map(x => x.ok), [true, false, null]);
  const w = A.macView({ id: '사무실', at: now - 13 * 60e3, doing: '목록 읽는 중', v: 'h. 26-1101-1' }, now);
  sc.eq('⑭ 7분 전 소식은 아직 켜짐(1204 — 소식이 같으면 5분마다라 12분까지)', A.macView({ id: '사무실', at: now - 7 * 60e3, doing: '쉼', v: A.HELPER_LATEST }, now).alive, true);
  sc.eq('⑭ 13분 소식 없음 = 꺼짐 · 낡은 도우미', [w.alive, w.doing, w.old], [false, '꺼짐', true]);
  sc.eq('⑭ 이름 다듬기', [A.normMac(' 집 '), A.normMac('a/b'), A.normMac(''), A.normMac('가'.repeat(13)), A.normMac('__x__')], ['집', '', '', '', '']);
  sc.eq('⑭ P4d 동그라미는 체크만 · 위 [전사까지] · [초안까지] 로 확정(길게 누르기 · 옮김 전환 · 되돌리기 줄 없음)', /data-act="commit" data-d="0"/.test(HTML) && /data-act="commit" data-d="1"/.test(HTML) && /case 'commit': return commitSel\(d\.d === '1'\)/.test(HTML) && !/LONG_MS|lvStart|unmove|contextmenu/.test(HTML), true);
  sc.eq('⑭ P4d 확정은 tapPick2(없음 · 초안이면 길게)로 pick + dr 만 쓴다', /tapPick2\('none', !!draft,/.test(HTML), true);
  sc.eq('⑭ P4d 할 것 줄 글: 전사까지 = 누런색(mdt) · 초안까지 = 녹색(mdd)', /<b class="mdt">전사까지<\/b>/.test(HTML) && /<b class="mdd">초안까지<\/b>/.test(HTML) && /\.mdt\{color:var\(--warn\)/.test(HTML) && /\.mdd\{color:var\(--ok\)/.test(HTML), true);
  sc.eq('⑭ 버전 형식 · 2번째 줄 주석', [/^v\. \d{2}-\d{4}-\d+$/.test(A.APP_VERSION), HTML.split('\n')[1]], [true, '<!-- PLAUDHUB ' + A.APP_VERSION + ' -->']);
  sc.eq('⑭ 미리보기 녹음 제목은 지어낸 이름(실제 이름 목록과 따로)', /김하늘|박소망|이은혜|최기쁨/.test(HTML), true);
}
// ⑮ (P3) 맡기기 · renew
{
  const store = () => {
    const S = { docs: {}, now: 1e12 };
    S.io = () => ({
      read: async id => ({ job: S.docs[id] ? J(S.docs[id].v) : null, ver: S.docs[id] ? S.docs[id].ver : null, now: S.now }),
      write: async (id, patch, ver) => { const cur = S.docs[id]; if ((cur ? cur.ver : null) !== ver) return false;
        S.docs[id] = { v: Object.assign({}, cur ? cur.v : {}, patch, { at: S.now }), ver: (cur ? cur.ver : 0) + 1 }; return true; },
    });
    S.hb = (id, patch) => { const cur = S.docs[id]; S.docs[id] = { v: Object.assign({}, cur ? cur.v : {}, patch), ver: (cur ? cur.ver : 0) + 1 }; };   // 계기판(HB)이 pick 을 고침 — at 은 그대로
    return S;
  };
  const id = ID('a');
  {
    const S = store(); await A.tryClaim(S.io(), id, '집'); await A.finish(S.io(), id, '집', false, '소리를 받지 못함 (curl 22)');
    sc.eq('⑮ 실패한 일감은 곧바로 다시 집지 않음(한 시간 기다림)', (await A.tryClaim(S.io(), id, '사무실')).why, 'wait');
    S.now += A.FAIL_WAIT_MS + 1000;
    const c = await A.tryClaim(S.io(), id, '사무실');
    sc.eq('⑮ 한 시간 뒤에는 어느 Mac 이든 다시 집음 · 받기부터', [c.ok, S.docs[id].v.st, S.docs[id].v.step, S.docs[id].v.mac], [true, 'work', 'get', '사무실']);
    sc.eq('⑮ 실패 까닭은 짧은 글(제목 없음)', /김하늘/.test(S.docs[id].v.err || ''), false);
  }
  {
    const S = store(); await A.tryClaim(S.io(), id, '집');
    S.hb(id, { pick: 'out' });
    sc.eq('⑮ 하는 동안 HB 가 목록에서 빼면 renew 가 \'out\' 으로 멈추게 함', J(await A.renew(S.io(), id, '집', 'stt')), { ok: false, why: 'out' });
    sc.eq('⑮ … 뺀 줄을 실패로 적을 수 있음(맡은 Mac 이 아직 나)', (await A.finish(S.io(), id, '집', false, '목록에서 뺌')).ok, true);
    sc.eq('⑮ … 뺀 것은 아무도 다시 안 집음', (await A.tryClaim(S.io(), id, '사무실')).why, 'out');
  }
  {
    const S = store(); await A.tryClaim(S.io(), id, '집');
    S.hb(id, { pick: 'in' });   // HB 가 고름을 다시 눌러도(판이 바뀜) 맡김은 그대로
    sc.eq('⑮ HB 가 pick 을 고쳐도 renew 는 다시 읽고 이어 감', (await A.renew(S.io(), id, '집', 'stt')).ok, true);
    // 맡은 Mac 이 renew 를 4번(20분) 놓쳐도 아직 안 풀림 · 31분이면 풀림
    S.now += 20 * 60e3; sc.eq('⑮ 20분 renew 가 없어도 아직 집 몫', (await A.tryClaim(S.io(), id, '사무실')).why, 'busy');
    S.now += 11 * 60e3; const c = await A.tryClaim(S.io(), id, '사무실');
    sc.eq('⑮ 31분이면 사무실이 이어받음 → 집은 renew 에서 \'lost\' 로 멈춤', [c.how, (await A.renew(S.io(), id, '집', 'stt')).why], ['expired', 'lost']);
  }
  {
    // 두 Mac 이 같은 목록을 보고 번갈아 집어도 녹음마다 한 대씩
    const S = store(), recs = {}; for (const k of 'abcde') recs[ID(k)] = { id: ID(k), n: '심방 ' + k, t: k.charCodeAt(0) };
    const got = { 집: [], 사무실: [] };
    for (let round = 0; round < 6; round++) for (const mac of ['집', '사무실']) {
      const jobs = Object.fromEntries(Object.entries(S.docs).map(([k, d]) => [k, d.v]));
      for (const x of A.wantedJobs(recs, jobs, { kw: ['심방'] }, mac, S.now)) { const c = await A.tryClaim(S.io(), x, mac); if (c.ok) { got[mac].push(x); await A.finish(S.io(), x, mac, true); break; } }
    }
    const all = got['집'].concat(got['사무실']);
    sc.eq('⑮ 다섯 녹음을 두 Mac 이 나눠 함 · 겹친 것 없음 · 빠진 것 없음', [all.length, new Set(all).size, got['집'].length > 0 && got['사무실'].length > 0], [5, 5, true]);
    sc.eq('⑮ 끝난 것은 맡을 차례에 다시 안 나옴', A.wantedJobs(recs, Object.fromEntries(Object.entries(S.docs).map(([k, d]) => [k, d.v])), { kw: ['심방'] }, '집', S.now).length, 0);
  }
  sc.eq('⑮ 요청 이름 mtest(모델 시험)는 녹음 번호를 실어야', [A.cmdFor({ mac: '집', what: 'mtest', st: 'new', arg: ID('a') }, '집', 0), A.cmdFor({ mac: '집', what: 'mtest', st: 'new', arg: 'x/y' }, '집', 0)], [true, false]);
  sc.eq('⑮ 전사 · 시험 중에 미루지 않는 요청 — 다시 보기 · 목록 읽기 · 비우기 · 지금 · txt 지우기 · 다시 전사', J(A.CMD_WHILE_BUSY), ['check', 'refresh', 'clean', 'kick', 'rmtxt', 'redo']);
}
// ⑯ (P3) 공간 모자람
{
  const five = 5 * 3600;
  sc.eq('⑯ 5시간 녹음에 필요한 공간 = 받은 소리 + WAV + 여유 2GB (약 2.7GB)', A.gbLabel(A.needBytes(five)), '2.7GB');
  sc.eq('⑯ 1GB 남은 Mac 은 48분 녹음도 맡지 않음', A.spaceCheck(1e9, 48 * 60).ok, false);
  sc.eq('⑯ 20GB 남으면 맡음', A.spaceCheck(20e9, five).ok, true);
  sc.eq('⑯ 공간을 모르면(읽지 못함) 막지 않음', A.spaceCheck(Infinity, five).ok, true);
  const msg = A.spaceMsg(A.spaceCheck(0.4e9, 48 * 60));
  sc.eq('⑯ Mac 카드 글: 남음 · 필요 · 다른 Mac 이 함', /남음 0\.4GB/.test(msg) && /필요 2\.1GB/.test(msg) && /다른 Mac/.test(msg), true);
  sc.eq('⑯ 준비 상태가 모자라면 전사를 맡지 않음(무엇이 모자란지)', J(A.workBlock({ ffmpeg: true, whisper: true, model: false, plaud: true, login: true, drive: false })), ['model', 'drive']);
  sc.eq('⑯ 다 갖추면 맡음', A.workBlock({ ffmpeg: true, whisper: true, model: true, plaud: true, login: true, drive: true }).length, 0);
}
// ⑰ (P3) 음성 주소 지우기
{
  const URL1 = 'https://plaud-audio.example.com/f/abc.ogg?X-Amz-Credential=AK%2F1&X-Amz-Signature=deadbeef';
  const AUDIO = '\n\x1b[32mAudio Download URL:\x1b[39m\n' + URL1 + '\n\n(valid for 24 hours)\n';
  const p = A.parseAudioUrl(AUDIO);
  sc.eq('⑰ \'Audio Download URL:\' 다음 줄의 주소를 읽음(색 글자 섞여도)', [p.ok, p.url], [true, URL1]);
  sc.eq('⑰ 같은 줄에 있어도 읽음', A.parseAudioUrl('Audio Download URL: ' + URL1).url, URL1);
  sc.eq('⑰ 모르는 꼴(줄 이름이 바뀜)은 멈춤', A.parseAudioUrl('Download: ' + URL1).ok, false);
  sc.eq('⑰ 주소 자리에 주소가 아닌 것은 멈춤', A.parseAudioUrl('Audio Download URL:\nnot available yet\n').ok, false);
  sc.eq('⑰ 멈춤 까닭에 주소를 싣지 않음', /amazonaws|example|deadbeef/.test(A.parseAudioUrl('Audio Download URL:\n' + URL1 + ' x\n').err || ''), false);
  const get = A.pipeArgv('get', { ogg: '/x/work/a.ogg' });
  sc.eq('⑰ 받기 명령 줄에는 주소가 없음(curl -K - 로 표준 입력에서)', [get.join(' ').includes('http'), get.slice(-4)], [false, ['-K', '-', '-o', '/x/work/a.ogg']]);
  sc.eq('⑰ curl 에 넘기는 글', A.curlConf(URL1), 'url = "' + URL1 + '"\n');
  let threw = ''; try { A.curlConf('https://x.example/a" -o /etc/x'); } catch (e) { threw = e.message; }
  sc.eq('⑰ 따옴표 · 빈칸이 든 주소는 넘기지 않음(설정 글 끼워 넣기 막기)', [!!threw, threw.includes('x.example')], [true, false]);
  sc.eq('⑰ 기록 · 화면에 남기기 전에 주소를 지움', A.clean('curl 실패 ' + URL1 + ' (22)'), 'curl 실패 [주소] (22)');
  sc.eq('⑰ 명령 표에 없는 이름 · 빈 칸은 거절', (() => { try { A.pipeArgv('rm', {}); return 'ran'; } catch (_) { } try { A.pipeArgv('wav', { ogg: '/a' }); return 'ran'; } catch (_) { return 'no'; } })(), 'no');
  sc.eq('⑰ 전사 도구 이름은 whisper-cli · whisper-cpp 만', (() => { try { A.pipeArgv('stt', { bin: 'sh', model: 'm', wav: 'w', out: 'o' }); return 'ran'; } catch (_) { return 'no'; } })(), 'no');
  sc.eq('⑰ 전사 명령: 계정 설정 모델 · 한국어 · 글 파일 · 진행 표시', A.pipeArgv('stt', { bin: 'whisper-cli', model: '/m/ggml-large-v3-turbo-q5_0.bin', wav: '/w/a.wav', out: '/w/a.whisper', t: 4 }),
    ['whisper-cli', '-m', '/m/ggml-large-v3-turbo-q5_0.bin', '-l', 'ko', '-mc', '0', '-t', '4', '-f', '/w/a.wav', '-otxt', '-of', '/w/a.whisper', '-pp']);
  sc.eq('⑰ 소리 바꾸기: 16kHz · 모노 · WAV', A.pipeArgv('wav', { ogg: 'a.ogg', wav: 'a.wav' }).join(' ').includes('-ar 16000 -ac 1 -c:a pcm_s16le a.wav'), true);
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8');
  sc.eq('⑰ 도우미는 받은 주소를 표준 입력으로만(curlConf → input)', /input: PH\.curlConf\(u\.url\)/.test(HELPER), true);
  sc.eq('⑰ 도우미는 plaud audio 글(주소가 든)을 기록하지 않음', /log\([^)]*\ba\.out|log\([^)]*u\.url/.test(HELPER), false);
}
// ⑱ (P3) 드라이브 txt
{
  sc.eq('⑱ 파일 이름 = 녹음번호.txt', A.txtName(ID('a')), ID('a') + '.txt');
  sc.eq('⑱ 녹음 번호 꼴이 아니면 이름을 만들지 않음(폴더 밖 쓰기 막기)', (() => { try { A.txtName('../x'); return 'ran'; } catch (_) { return 'no'; } })(), 'no');
  sc.eq('⑱ 한국 시각 +09:00 꼴(ChatGPT 지침 recorded_at)', A.kstIso(Date.UTC(2026, 10, 22, 6, 5, 7)), '2026-11-22T15:05:07+09:00');
  const t = A.txtOf({ id: ID('a'), n: '김하늘 집사 심방', t: Date.UTC(2026, 10, 22, 6, 5), d: 2880, model: 'large-v3-turbo-q5_0', mac: '집', at: Date.UTC(2026, 10, 23, 1, 0) }, ' 안녕하세요.\n\n 네 목사님.\r\n');
  const head = t.split('\n---\n')[0].split('\n');
  sc.eq('⑱ 머리말: 녹음 ID · 제목 · 녹음 시각 · 길이 · 전사(모델 · Mac)', head, ['PLAUD 녹음 ID: ' + ID('a'), '제목: 김하늘 집사 심방', '녹음 시각: 2026-11-22T15:05:00+09:00', '길이: 48분',
    '전사: whisper.cpp large-v3-turbo-q5_0 · 집 Mac · 2026-11-23T10:00:00+09:00']);
  sc.eq('⑱ 본문: 줄 앞뒤 빈칸 · 빈 줄을 걷음', t.split('\n---\n\n')[1], '안녕하세요.\n네 목사님.\n');
  sc.eq('⑱ 제목 없는 녹음', /제목: \(제목 없음\)/.test(A.txtOf({ id: ID('c'), n: '', t: 1, d: 6 }, 'x')), true);
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8'), w = /async function workOne[\s\S]*?\n}\n/.exec(HELPER)[0];
  sc.eq('⑱ 맡은 뒤 드라이브에 그 녹음 ID 파일이 이미 있으면 받지도 않고 끝냄(겹 둘)', w.indexOf('let loc = already(); if (loc) return await doneAlready(loc);') >= 0 && w.indexOf('let loc = already()') < w.indexOf('fetchAudio'), true);
  sc.eq('⑱ 쓰기 바로 앞에 맡김을 다시 확인하고 · 또 있는지 봄', w.indexOf("setStep(J, 'drive')") < w.lastIndexOf('loc = already(); if (loc) return await doneAlready(loc);') && w.lastIndexOf('loc = already(); if (loc)') < w.indexOf('writeFileSync(part'), true);
  const pt = /function placeTxt[\s\S]*?\n}\n/.exec(HELPER)[0];
  sc.eq('⑱ 임시 이름(일 폴더) → 이름 바꾸기로만 드라이브에 넣음', /writeFileSync\(part, content\)[\s\S]*placeTxt\(drive, part/.test(w) && /renameSync\(part, final\)/.test(pt) && !/writeFileSync\(final/.test(HELPER), true);
  sc.eq('⑱ 전사 글은 계정에 쓰지 않음(upd 에 text 가 없음)', /upd\([^)]*\btext\b/.test(HELPER), false);
  sc.eq('⑱ 기록(log)에 제목 · 전사 글을 넣지 않음', /log\([^)]*(rec\.n|\btext\b)/.test(HELPER), false);
}
// ⑲ (P3) 전사 진행 · 모델 시험
{
  sc.eq('⑲ whisper 진행 % (마지막 값)', [A.parseProgress('whisper_print_progress_callback: progress =   5%\nwhisper_print_progress_callback: progress =  42%\n'), A.parseProgress('x')], [42, null]);
  const t0 = 1e12;
  sc.eq('⑲ 하는 일 글', [A.workLabel({ step: 'get', t0 }, t0), A.workLabel({ step: 'stt', t0, pct: 42 }, t0 + 6.5 * 60e3), A.workLabel({ step: 'drive', t0 }, t0), A.workLabel(null, t0)],
    ['녹음 받는 중', '전사 중 7분째 (42%)', '드라이브에 쓰는 중', '쉼']);
  sc.eq('⑲ 모델 시험 중 글', A.workLabel({ kind: 'test', step: 'stt', model: '터보 · 양자화', k: 1, of: 2, t0 }, t0), '모델 시험 — 터보 · 양자화 전사 중 · 1/2');
  const macs = [{ id: '집', test: { at: 5, len: 600, r: { 'large-v3-turbo-q5_0': { s: 130, x: 4.6 }, 'medium-q5_0': { s: 200, x: 3 } } } },
    { id: '사무실', test: { at: 9, len: 600, r: { 'large-v3-turbo-q5_0': { s: 100, x: 6 }, 'tiny': { s: 1, x: 99 } } } }, { id: '서재' }];
  sc.eq('⑲ 잰 빠르기 = 모델마다 가장 새 시험 · 모르는 모델은 버림', J(A.speedsOf(macs)), { 'large-v3-turbo-q5_0': 6, 'medium-q5_0': 3 });
  sc.eq('⑲ \'녹음 1분당\' 글', [A.perMinLabel(4.6), A.perMinLabel(0.5), A.perMinLabel(0)], ['녹음 1분에 13초', '녹음 1분에 2분', '']);
  const tv = A.testView(macs[0].test);
  sc.eq('⑲ Mac 카드의 시험 결과 줄', [tv.len, tv.rows.map(r => [r.label, r.took, r.per])], ['10분', [['중간 · 양자화', '3분', '녹음 1분에 20초'], ['터보 · 양자화', '2분', '녹음 1분에 13초']]]);
  sc.eq('⑲ 시험 결과에는 걸린 시간 · 빠르기만(글 칸이 없음)', Object.keys(macs[0].test.r['medium-q5_0']).sort(), ['s', 'x']);
  sc.eq('⑲ 시험은 앞 10분', A.TEST_SEC, 600);
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8'), mt = /async function modelTest[\s\S]*?\n}\n/.exec(HELPER)[0];
  sc.eq('⑲ 시험 글은 그 Mac 의 test 폴더에만 · 계정에는 { at, len, r }', /writeFileSync\(path\.join\(TESTDIR\(\)/.test(mt) && /test: \{ at: serverNow\(\), len, r \}/.test(mt) && !/drive/i.test(mt), true);
  sc.eq('⑲ 깔리지 않은 모델은 시험하지 않음(깔린 것만)', /const ms = installedModels\(\)/.test(mt), true);
  sc.eq('⑲ 계기판: 모델 시험 판에 안 깔린 모델의 설치 단추', /data-act="mtinstall"/.test(HTML) && /data-act="mtrun"/.test(HTML), true);
  sc.eq('⑲ 계기판 새로고침 아이콘: 마우스 글 · 토스트', HTML.includes('title="녹음 목록 지금 다시 읽기" aria-label="녹음 목록 지금 다시 읽기"') && HTML.includes("toast('녹음 목록을 다시 읽어 오라고 보냈습니다\\n1분 안에 새 녹음이 나타납니다')"), true);
}
// ⑳ (P3b) 파일 이름
{
  const t = Date.UTC(2026, 10, 21, 1, 0);   // 한국 11-21 오전 10:00
  sc.eq('⑳ PLAUD 제목 날짜 · 시각 → YY-MMDD HH;MM + 덧붙인 글', A.txtBase({ n: '2026-11-22 15:05:00 김하늘 집사 심방', t }), '26-1122 15;05 김하늘 집사 심방');
  sc.eq('⑳ 덧붙인 글이 없으면 날짜 · 시각만', A.txtBase({ n: '2026-11-22 09:05:07', t }), '26-1122 09;05');
  sc.eq('⑳ 제목의 날짜를 그대로 씀(녹음 시각과 달라도)', A.txtBase({ n: '2026-01-02 23:59:00 송구영신 전화심방', t }), '26-0102 23;59 송구영신 전화심방');
  sc.eq('⑳ 제목에 날짜가 없으면 녹음 시작 시각(한국)을 앞에', A.txtBase({ n: '박소망 성도 전화심방', t }), '26-1121 10;00 박소망 성도 전화심방');
  sc.eq('⑳ 제목이 비면 시각만', A.txtBase({ n: '', t }), '26-1121 10;00');
  sc.eq('⑳ 파일 이름에 못 쓰는 글자: \':\' → \';\' · \'/\' → \'-\' · 줄바꿈 → 빈칸', A.txtBase({ n: '2026-11-22 15:05:00 김하늘: 심방/상담\n메모', t }), '26-1122 15;05 김하늘; 심방-상담 메모');
  sc.eq('⑳ 너무 긴 제목은 120자에서 자름', A.txtBase({ n: '2026-11-22 15:05:00 ' + '가'.repeat(300), t }).length, 120);
  sc.eq('⑳ 같은 이름이 있으면 (2) · (3) (대소문자 안 가림)', [A.uniqueName('26-1122 15;05 a', new Set()), A.uniqueName('26-1122 15;05 a', new Set(['26-1122 15;05 a.txt'])), A.uniqueName('X', new Set(['x.txt', 'x (2).txt']))],
    ['26-1122 15;05 a.txt', '26-1122 15;05 a (2).txt', 'X (3).txt']);
  sc.eq('⑳ 이미 맞는 이름인지(제목이 그대로면 안 바꿈 · (2) 도 맞음)', [A.nameFits('a b.txt', 'a b'), A.nameFits('a b (2).txt', 'a b'), A.nameFits('a b (x).txt', 'a b'), A.nameFits(ID('a') + '.txt', 'a b')], [true, true, false, false]);
  sc.eq('⑳ 같은 녹음인지는 머리말 첫 줄의 녹음 ID 로', A.idFromTxt('26-1122 15;05 아무 이름.txt', 'PLAUD 녹음 ID: ' + ID('a') + '\n제목: …'), ID('a'));
  sc.eq('⑳ P3 때 이름(f_….txt)도 알아봄(새 이름으로 바꾸려고)', A.idFromTxt(ID('b') + '.txt', '이미 있던 파일'), ID('b'));
  sc.eq('⑳ 모르는 txt 는 건드리지 않음', A.idFromTxt('메모.txt', '그냥 메모'), '');
  const full = A.txtOf({ id: ID('a'), n: 'x', t, d: 60, model: 'm', mac: '집', at: t }, '첫 줄\n둘째 줄');
  sc.eq('⑳ 머리말 아래 본문만 떼기(잠근 사본 · 복사 · 받기에 씀)', A.txtBody(full), '첫 줄\n둘째 줄\n');
}
// ㉑ (P3b) Mac 마다 자동 · 모델 지우기 · 임시 파일
{
  sc.eq('㉑ 적힌 것이 없으면 켜짐(지금처럼)', [A.autoOn(undefined, '집'), A.autoOn({}, '집'), A.autoOn({ auto: {} }, '집')], [true, true, true]);
  sc.eq('㉑ Mac 마다 따로 — 사무실만 끔', [A.autoOn({ auto: { 사무실: false } }, '집'), A.autoOn({ auto: { 사무실: false } }, '사무실'), A.autoOn({ auto: { 사무실: true } }, '사무실')], [true, false, true]);
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8'), pw = /async function pickWork[\s\S]*?\n}\n/.exec(HELPER)[0];
  sc.eq('㉑ 꺼진 Mac 은 새 일감을 맡지 않음(맡기 전에 봄) · 하던 전사는 끝냄(멈추게 하지 않음)', pw.indexOf('PH.autoOn(settings, st.mac)') >= 0 && pw.indexOf('PH.autoOn(settings, st.mac)') < pw.indexOf('tryClaim') && !/autoOn/.test(/async function keep[\s\S]*?\n}\n/.exec(HELPER)[0]), true);
  sc.eq('㉑ 지금 쓰는 모델(계정 설정)은 못 지움 · 안 쓰는 것은 지움', [A.canRemoveModel('large-v3-turbo-q5_0', {}), A.canRemoveModel('medium-q5_0', {}), A.canRemoveModel('medium-q5_0', { model: 'medium-q5_0' }), A.canRemoveModel('tiny', {})], [false, true, false, false]);
  sc.eq('㉑ 도우미도 쓰는 모델 지우기는 거절', /c\.what === 'rmmodel'[\s\S]{0,200}PH\.canRemoveModel\(c\.arg, settings\)/.test(HELPER), true);
  sc.eq('㉑ 모델 지우기 요청은 모델 이름을 실어야', [A.cmdFor({ mac: '집', what: 'rmmodel', st: 'new', arg: 'medium-q5_0' }, '집', 0), A.cmdFor({ mac: '집', what: 'rmmodel', st: 'new', arg: '../x' }, '집', 0)], [true, false]);
  const ws = A.workSizes([{ id: '집', disk: { work: { [ID('a')]: 23e6, test: 1e6 } } }, { id: '사무실', disk: { work: { [ID('b')]: 5e6 } } }, { id: '서재', disk: { work: {} } }, { id: '옛 도우미' }]);
  sc.eq('㉑ 임시 파일: 녹음별 · 합계 · 파일이 있는 Mac', [ws.by[ID('a')], ws.by[ID('b')], ws.total, J(ws.macs)], [23e6, 5e6, 29e6, ['집', '사무실']]);
  sc.eq('㉑ 크기 글', [A.bytesLabel(0), A.bytesLabel(800), A.bytesLabel(23.4e6), A.bytesLabel(41.25e9)], ['0KB', '1KB', '23MB', '41.3GB']);
  sc.eq('㉑ 비우기는 하던 전사를 멈추고(실패 \'임시 파일을 비움\') 일 폴더를 지움', /c\.what === 'clean'[\s\S]{0,300}stopJob\(J, 'clean'\)[\s\S]{0,200}rmQuiet\(WORK\(\)\)/.test(HELPER) && /clean: '임시 파일을 비움'/.test(HELPER), true);
  sc.eq('㉑ 계기판: 줄마다 임시 파일 · 맨 위 합계 · 비우기', HTML.includes("'<span class=\"tmp\">임시 파일 '") && HTML.includes('임시 소리 파일 합계') && HTML.includes('data-act="cleanask"'), true);
}
// ㉓ (P3c) 녹음 목록 B2 · D1
{
  const now = Date.UTC(2026, 10, 24, 3, 0), H = 3600e3;   // 한국 11-24 정오
  sc.eq('㉓ 제목에서 PLAUD 날짜 · 시각 떼기', [A.titleRest('2026-11-23 16:55:33 솔빛마을'), A.titleRest('2026-11-23 16:55:33'), A.titleRest('11-16 부산 전화심방'), A.titleRest('')], ['솔빛마을', '', '부산 전화심방', '']);
  sc.eq('㉓ 시각 칸(한국)', A.hhmm(Date.UTC(2026, 10, 23, 7, 55)), '16:55');
  sc.eq('㉓ 날짜 묶음 이름 — 오늘 · 어제 · 그 전', [A.dayLabel(now - H, now), A.dayLabel(now - 24 * H, now), A.dayLabel(now - 72 * H, now), A.dayLabel(Date.UTC(2025, 11, 30, 3), now)],
    ['오늘 · 11. 24. (화)', '어제 · 11. 23. (월)', '11. 21. (토)', '2025. 12. 30. (화)']);
  const rec = (k, n, h) => ({ id: ID(k), n, t: now - h * H, c: now - h * H + 60e3, d: 600 });
  const recs = Object.fromEntries([rec('a', '2026-11-24 10:00:00 솔빛마을', 2), rec('b', '김하늘 심방', 3), rec('c', '', 4), rec('d', '박소망 심방', 5), rec('e', '회의', 6), rec('f', '', 7), rec('g', '이은혜 심방', 8), rec('h', '', 9), rec('i', '', 10), rec('j', '', 11), rec('k', '', 12)].map(r => [r.id, r]));
  const jobs = { [ID('c')]: { pick: 'in' }, [ID('d')]: { st: 'done', step: 'drive', mac: '집' }, [ID('e')]: { pick: 'out' }, [ID('f')]: { pick: 'in', st: 'fail', err: 'x', at: 1 }, [ID('g')]: { st: 'done', gone: true }, [ID('h')]: { st: 'done', dr: 'ok' }, [ID('i')]: { st: 'done', dr: 'run' }, [ID('j')]: { st: 'done', dr: 'sent' }, [ID('k')]: { pick: 'in', st: 'work', step: 'stt', mac: '집' } };
  const v = A.listView(recs, jobs, { kw: ['심방'], days: 14 }, now), tabOf = k => v.find(x => x.id === ID(k)).tab;
  sc.eq('㉓ 탭(1212) — 새 녹음(손대지 않음) · 전사 대기(고름 · 키워드 · 실패 · 드라이브에 없음) · 전사 중(work) · 전사 완료(초안 없음 · 만드는 중) · 초안 완료(ok) · 보냄 완료(sent) · 작업안함', ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'].map(tabOf), ['new', 'wait', 'wait', 'done', 'out', 'wait', 'wait', 'draft', 'done', 'sent', 'todo']);
  sc.eq('㉓ 탭 이름(HB 11/28 · 12/9 전사 대기 · 보냄 완료)', A.TABS.map(x => x[1]), ['새 녹음', '전사 대기', '전사 중', '전사 완료', '초안 완료', '보냄 완료', '전체']);
  sc.eq('㉓ (1212 ⑤) 체크할 수 있는 줄 = 새 녹음 · 작업안함만', ['a', 'b', 'd', 'e', 'f', 'k'].map(k => A.selectable(v.find(x => x.id === ID(k)))), [true, false, false, true, false, false]);
  sc.eq('㉓ (1212 ⑤) 날짜 묶음 · 보이는 목록 모두 체크 단추', HTML.includes('data-act="selday"') && HTML.includes('data-act="selall"'), true);
  sc.eq('㉓ (1212 ①) Mac 카드 통째로 접기 — 이 기기에만(mf)', HTML.includes('data-act="macsfold"') && /o\.mf = S\.macsFold/.test(HTML), true);
  sc.eq('㉓ (1212 ①) 접고 펴기는 높이가 스르륵 · 동작 줄이기면 바로', /function macsFold\(\)[\s\S]{0,400}quiet\(\)[\s\S]{0,300}height: h0[\s\S]{0,40}height: h1/.test(HTML), true);
  sc.eq('㉓ 작업안함 — 선택 줄 단추 · 전체 탭 표시(옛 \'뺌\' 글 없음)', [HTML.includes('data-act="skipsel"') && HTML.includes('>작업안함</button>'), HTML.includes('<span class="s out">작업안함</span>'), HTML.includes('<span class="s out">뺌</span>')], [true, true, false]);
  sc.eq('㉓ 탭 세기 — 전체는 모두(뺀 것 포함)', A.TABS.map(([k]) => v.filter(x => A.inTab(x, k)).length), [1, 4, 1, 2, 1, 1, 11]);
  const a = v.find(x => x.id === ID('a'));
  sc.eq('㉓ 줄 — 제목은 덧붙인 글만 · 시각 · 날짜 열쇠', [a.rest, a.tm, a.day], ['솔빛마을', '10:00', '2026-11-24']);
  sc.eq('㉓ 끝난 것 중 드라이브에서 지운 것은 gone', [v.find(x => x.id === ID('g')).gone, v.find(x => x.id === ID('d')).gone], [true, false]);
  sc.eq('㉓ 지금 · txt 지우기 · 다시 전사 요청 — 녹음 번호 꼴만(지금은 번호 없어도 됨)', [
    A.cmdFor({ mac: '집', what: 'kick', st: 'new' }, '집', 0), A.cmdFor({ mac: '집', what: 'kick', st: 'new', arg: ID('a') }, '집', 0), A.cmdFor({ mac: '집', what: 'kick', st: 'new', arg: '../x' }, '집', 0),
    A.cmdFor({ mac: '집', what: 'rmtxt', st: 'new', arg: ID('a') }, '집', 0), A.cmdFor({ mac: '집', what: 'rmtxt', st: 'new' }, '집', 0), A.cmdFor({ mac: '집', what: 'redo', st: 'new', arg: ID('a') }, '집', 0)], [true, true, false, true, false, true]);
  sc.eq('㉓ 드라이브에 없음 — 셋까지는 적고 · 넷 넘게 한꺼번에면 적지 않고 알림(드라이브 앱이 잠깐 비어 보일 때)', [J(A.gonePlan(['x', 'y'], { x: { mac: '집' }, y: { mac: '집' } }, '집')), J(A.gonePlan(['1', '2', '3', '4'], { 1: { mac: '집' } }, '집'))], [{ set: ['x', 'y'], held: 0 }, { set: [], held: 4 }]);
  sc.eq('㉓ 드라이브에 없음 — 전사한 Mac 만 판정(다른 Mac 은 동기화 늦음일 수 있어 적지 않음 · Mac 모르면 판정 안 함)', [J(A.gonePlan(['x', 'y'], { x: { mac: '집' }, y: { mac: '사무실' } }, '사무실')), J(A.gonePlan(['x'], { x: { mac: '집' } }, '사무실')), J(A.gonePlan(['x'], {}, '집')), J(A.gonePlan(['x'], { x: { mac: '집' } }, ''))], [{ set: ['y'], held: 0 }, { set: [], held: 0 }, { set: [], held: 0 }, { set: [], held: 0 }]);
  sc.eq('㉓ 배선 — 도우미가 전사한 Mac 판정으로 부름(gonePlan 에 일감 · 자기 Mac 이름 전달)', /PH\.gonePlan\(real, js, st\.mac\)/.test(fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8')), true);
  sc.eq('㉓ 드라이브에서 지운 것은 저절로 다시 전사하지 않음(끝남 그대로)', A.claimCheck({ st: 'done', gone: true }, '집', 0).why, 'done');
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8'), dt = /async function dropTxt[\s\S]*?\n}\n/.exec(HELPER)[0];
  sc.eq('㉓ txt 지우기 · 다시 전사 — 머리말 ID 파일 · 잠근 사본을 지우고 일감을 새로(뺌 · 고름)', /locate\(driveIndex\(drive\), id\)/.test(dt) && /fs\.rmSync\(path\.join\(drive, loc\.file\)\)/.test(dt) && /\{ delete: docName\('txt', id\) \}/.test(dt) && /pick: PH\.fsEnc\(again \? 'in' : 'out'\)/.test(dt), true);
  sc.eq('㉓ 지금 — 누른 녹음부터 맡음(core wantNow · 누른 것은 시작될 때까지 들고 있음)', /const want = PH\.wantNow\(st\.recs, J, settings, st\.mac, now, st\.kicks\)/.test(HELPER) && /st\.kicks = PH\.kickPrune\(/.test(HELPER) && !/kickId/.test(HELPER), true);
  sc.eq('㉓ 끝난 줄: 왼쪽 동그라미는 빈 채 · 눌러도 고름이 안 바뀜(data-act 없음) · 보기 · 복사 · 받기 · ⋯ 차례', /\(fin \? '' : ' data-act="pick"/.test(HTML) && /ib\('view', r\.id\) \+ ib\('copy', r\.id\) \+ ib\('save', r\.id\) \+ ib\('more', r\.id\)/.test(HTML), true);
  sc.eq('㉓ 보기 아이콘 = HB 가 준 모양(둥근 네모 안 세 줄, 마지막이 짧음)', /view: '<svg viewBox="0 0 24 24"><rect x="3\.5" y="3\.5" width="17" height="17" rx="2\.5"\/><path d="M7\.5 9h9M7\.5 12\.5h9M7\.5 16h5"\/><\/svg>'/.test(HTML), true);
  sc.eq('㉓ Mac 카드: 모두 ✓ 면 접고(기기마다 펼친 것 기억) · ✕ 가 있으면 저절로 펼침 · 꺼진 Mac 도 자동 전사 스위치는 보임', /open = bad \|\| S\.open\.has\(v\.name\)/.test(HTML) && /\(open \? '<ul class="ready">'/.test(HTML) && /if \(!v\.alive\) return '<div class="card mac off">' \+ head \+ autoHtml\(v\) \+ '<\/div>'/.test(HTML), true);
  sc.eq('㉓ 맨 위 버전 단추(새 버전이면 받기) · 다시 읽기 단추 설명', /id="verbtn" data-act="ver"/.test(HTML) && /title="녹음 목록 지금 다시 읽기"/.test(HTML), true);
}
// ㉔ (P3d) 온라인 전용 파일
{
  const id = ID('a'), other = ID('b'), rec = { n: '2026-11-16 12:56:00 이하늘 전화심방', t: 1 }, base = '26-1116 12;56 이하늘 전화심방';
  sc.eq('㉔ 머리말을 읽은 파일이 먼저', J(A.locateTxt(id, rec, ['x.txt', base + '.txt'], { 'x.txt': id }, {})), { file: 'x.txt', sure: true });
  sc.eq('㉔ 머리말을 못 읽어도(온라인 전용) 제목으로 만든 이름이면 찾음 — 드라이브에 없음으로 보지 않음', J(A.locateTxt(id, rec, [base + '.txt'], {}, {})), { file: base + '.txt', sure: false });
  sc.eq('㉔ 같은 제목 (2) 이름도 찾음', A.locateTxt(id, rec, [base + ' (2).txt'], {}, {}).file, base + ' (2).txt');
  sc.eq('㉔ 머리말을 못 읽는 P3 때 이름(녹음번호.txt)도 틀림없는 것으로 — 새 이름으로 바꿈', J(A.locateTxt(id, rec, [id + '.txt'], {}, {})), { file: id + '.txt', sure: true });
  sc.eq('㉔ 이 Mac 이 쓴 이름 기억(PLAUD 제목을 고친 뒤에도 옛 이름 파일을 찾음)', J(A.locateTxt(id, { n: '고친 제목', t: 1 }, ['옛 이름.txt'], {}, { [id]: '옛 이름.txt' })), { file: '옛 이름.txt', sure: true });
  sc.eq('㉔ 머리말이 다른 녹음인 파일은 이름이 같아도 집지 않음', A.locateTxt(id, rec, [base + '.txt'], { [base + '.txt']: other }, {}), null);
  sc.eq('㉔ 아무 길로도 없으면 없음', A.locateTxt(id, rec, ['메모.txt'], {}, {}), null);
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8'), sd = /async function syncDrive[\s\S]*?\n}\n/.exec(HELPER)[0];
  sc.eq('㉔ 이름 바꾸기는 틀림없을 때만(sure) · 바꾼 이름은 기억', /if \(loc\.sure && !PH\.nameFits\(cur, base\)/.test(sd) && /rememberName\(id, to\)/.test(sd), true);
  sc.eq('㉔ 이름으로만 알아본 파일도 기억(제목이 바뀌어도 계속 찾음 — 온라인 전용 + PLAUD 제목 바꿈)', /else if \(D\.map\[id\] !== cur\) rememberName\(id, cur\)/.test(sd), true);
  sc.eq('㉔ 있는데 \'드라이브에 없음\' 으로 적힌 것은 되돌림(gone: false)', /upd\(\['job', id\], \{ gone: false \}, \{ serverAt: true \}\)/.test(sd), true);
  sc.eq('㉔ 끝난 줄 · 드라이브에 없음 줄 모두 왼쪽 동그라미가 빈 채(눌러도 고름이 안 바뀜)', /fin = r\.job === 'done'/.test(HTML), true);
}
// ㉕ (P3e) PLAUD 전사문
{
  const q = A.parseFileDetail(FILE.replace('transcript:   unavailable', 'transcript:   available'));
  sc.eq('㉕ plaud file 의 transcript: available → p', [q.ok, q.p, A.parseFileDetail(FILE).p], [true, true, false]);
  const t = Date.UTC(2026, 10, 13, 2, 42);   // 한국 11-13 오전 11:42
  sc.eq('㉕ PLAUD 가 붙인 제목 앞 MM-DD 떼기(목록 · 파일 이름)', [A.stripMd('11-13 김하늘 전화심방: 면담'), A.stripMd('11-16'), A.stripMd('12-345 x'), A.titleRest('11-13 김하늘 전화심방')], ['김하늘 전화심방: 면담', '11-16', '12-345 x', '김하늘 전화심방']);
  sc.eq('㉕ PLAUD 전사문 파일 이름 = YY-MMDD HH;MM p 글', A.txtBase({ n: '11-13 김하늘 전화심방: 면담 일정', t }, 'p'), '26-1113 11;42 p 김하늘 전화심방; 면담 일정');
  sc.eq('㉕ whisper 파일 이름(MM-DD 도 뗌)', A.txtBase({ n: '11-13 김하늘 전화심방', t }), '26-1113 11;42 김하늘 전화심방');
  sc.eq('㉕ p 이름 알아보기', [A.isPName('26-1113 11;42 p 김하늘.txt'), A.isPName('26-1113 11;42 p.txt'), A.isPName('26-1113 11;42 p (2).txt'), A.isPName('26-1113 11;42 박소망.txt'), A.isPName('26-1113 11;42 pd.txt')], [true, true, true, false, false]);
  sc.eq('㉕ 이름으로 찾기에 p 꼴도', A.locateTxt(ID('a'), { n: '11-13 김하늘', t }, ['26-1113 11;42 p 김하늘.txt'], {}, {}).file, '26-1113 11;42 p 김하늘.txt');
  const now = Date.UTC(2026, 10, 24, 3, 0), H = 3600e3;
  sc.eq('㉕ PLAUD 전사가 없으면 녹음 뒤 1시간 기다림(HB 12/4 — 6시간에서) · 있으면 안 기다림', [A.PLAUD_WAIT_MS, A.waitPlaud({ c: now - 30 * 60e3 }, now), A.waitPlaud({ c: now - 2 * H }, now), A.waitPlaud({ c: now - 10 * 60e3, p: true }, now), A.plaudWaitUntil({ c: now - 20 * 60e3 })], [H, true, false, false, now + 40 * 60e3]);
  const recs = { [ID('a')]: { id: ID('a'), n: '김하늘 심방', t: now - 20 * 60e3, c: now - 20 * 60e3, d: 60 }, [ID('b')]: { id: ID('b'), n: '박소망 심방', t: now - 20 * 60e3, c: now - 20 * 60e3, d: 60, p: true } };
  const v = A.listView(recs, {}, { kw: ['심방'] }, now);
  sc.eq('㉕ 계기판: 기다리는 줄에 기다림 끝 시각 · PLAUD 전사가 있는 줄은 안 기다림', [v.find(x => x.id === ID('a')).wait, v.find(x => x.id === ID('b')).wait, v.find(x => x.id === ID('b')).p], [now + 40 * 60e3, 0, true]);
  sc.eq('㉕ whisper 되풀이 알아보기(말소리가 거의 없는 짧은 녹음 꼴)', [A.looksStuck(Array(20).fill('모델은 \'모델\'의 \'모델\'입니다.').join('\n')), A.looksStuck('안녕하세요.\n네 목사님.\n지난주 이야기요.\n네.\n감사합니다.\n기도할게요.\n네.')], [true, false]);
  const S2 = { docs: {} }, io = { read: async id => ({ job: S2.docs[id] ? J(S2.docs[id].v) : null, ver: S2.docs[id] ? S2.docs[id].ver : null, now: 1 }),
    write: async (id, patch, ver) => { const cur = S2.docs[id]; if ((cur ? cur.ver : null) !== ver) return false; S2.docs[id] = { v: Object.assign({}, cur ? cur.v : {}, patch), ver: (cur ? cur.ver : 0) + 1 }; return true; } };
  await A.tryClaim(io, ID('a'), '집'); await A.finish(io, ID('a'), '집', true, '', { src: 'w', odd: true });
  sc.eq('㉕ 끝냄에 어디서 온 전사인지 · 의심', [S2.docs[ID('a')].v.src, S2.docs[ID('a')].v.odd], ['w', true]);
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8'), wo = /async function workOne[\s\S]*?\n}\n/.exec(HELPER)[0];
  sc.eq('㉕ PLAUD 전사문을 먼저 받고, 없을 때만 소리를 받아 whisper', wo.indexOf('plaudTxt(J, trf)') > 0 && wo.indexOf('plaudTxt(J, trf)') < wo.indexOf('fetchAudio'), true);
  sc.eq('㉕ PLAUD 전사문 명령은 PIPE 표로 · -o 파일로', J(A.pipeArgv('tr', { id: ID('a'), out: '/w/a.plaud.txt' })), ['plaud', 'transcript', ID('a'), '-o', '/w/a.plaud.txt']);
  sc.eq('㉕ 기다림은 [지금] 누른 녹음만 건너뜀(core wantNow)', [J(A.wantNow(recs, {}, { kw: ['심방'] }, '집', now, {})), J(A.wantNow(recs, {}, { kw: ['심방'] }, '집', now, { [ID('a')]: now }))], [[ID('b')], [ID('a'), ID('b')]]);
  sc.eq('㉕ (1212 ②) 기다림 끔(pw: false) — 맡을 차례 · 계기판 줄 모두 바로', [J(A.wantNow(recs, {}, { kw: ['심방'], pw: false }, '집', now, {}).sort()), A.listView(recs, {}, { kw: ['심방'], pw: false }, now).find(x => x.id === ID('a')).wait, A.settingsOf({ pw: false }).pw, A.settingsOf({ pw: 'x' }).pw], [[ID('a'), ID('b')].sort(), 0, false, true]);
  sc.eq('㉕ whisper 로 만든 것에 PLAUD 전사가 생기면 바꿈 — 한 차례 2개 · 드라이브에서 지운 것 · 뺀 것 · 이미 p 는 그대로 · 초안 만드는 중이면 다음에 · 초안은 그대로(keep)', /j\.src === 'p' \|\| j\.gone \|\| j\.pick === 'out'/.test(HELPER) && /if \(j\.dr === 'run'\) continue;/.test(HELPER) && /if \(n\+\+ >= 2\) break;/.test(HELPER) && /dropTxt\(id, true, true\)/.test(HELPER), true);
  sc.eq('㉕ 계기판: 보기 단추 앞 P · W 알약(W 빨강 = 의심)', /'<span class="pill p" title="PLAUD 전사문을 가져옴">P<\/span>'/.test(HTML) && /'<span class="pill w' \+ \(r\.odd \? ' odd' : ''\)/.test(HTML) && /if \(done\) right = len \+ drb \+ pill \+ '<span class="ibs">' \+ ib\('view'/.test(HTML), true);
  // (P4b) 화면 다듬기 — 로고 머리줄 · 알약 색 · 회색 단추 · 모든 줄 길이 · 성공한 요청의 옛 실패 감춤
  const MAN = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'plaudhub', 'manifest.json'), 'utf8')), SW = fs.readFileSync(path.join(__dirname, '..', 'plaudhub', 'sw.js'), 'utf8');
  sc.eq('㉗ 앱 이름 PLAUD HUB (title · manifest · 홈 화면 이름)', [/<title>PLAUD HUB<\/title>/.test(HTML), /apple-mobile-web-app-title" content="PLAUD HUB"/.test(HTML), MAN.name, MAN.short_name], [true, true, 'PLAUD HUB', 'PLAUD HUB']);
  sc.eq('㉗ 로고 그림 — 파비콘 · apple-touch-icon · manifest 192/512 png · icon.svg 안 씀 · 서비스 워커 목록', [/rel="icon" href="favicon-32\.png"/.test(HTML), /rel="apple-touch-icon" href="apple-touch-icon\.png"/.test(HTML), MAN.icons.map(i => i.sizes + i.type).join(), /icon\.svg/.test(HTML + SW + JSON.stringify(MAN)), ['logo-192.png', 'logo-512.png', 'apple-touch-icon.png', 'favicon-32.png', 'manifest.json'].every(f => SW.includes("'" + f + "'") && fs.existsSync(path.join(__dirname, '..', 'plaudhub', f)))],
    [true, true, true && '192x192image/png,512x512image/png,180x180image/png', false, true]);
  sc.eq('㉗ 머리줄 차례: 로고 → PLAUD HUB → 버전 단추 … 새로 읽기 → 메뉴(맨 끝)', /<img class="logo"[^>]*>\s*<h1>PLAUD HUB<\/h1>\s*<button class="verb" id="verbtn" data-act="ver"><\/button>[\s\S]*data-act="reload"[\s\S]*data-act="menu"[\s\S]*<\/header>/.test(HTML), true);
  sc.eq('㉗ 알약 색 — P 붉은 계열 · W 청록 #2BCFCF 계열 · W 빨강은 테두리로 구별', [/\.pill\.p\{color:var\(--bad\)/.test(HTML), /--teal:#2BCFCF/.test(HTML) && /\.pill\.w\{color:var\(--teal-ink\)/.test(HTML), /\.pill\.w\.odd\{[^}]*inset 0 0 0 1\.5px var\(--bad\)/.test(HTML)], [true, true, true]);
  sc.eq('㉗ 줄 오른쪽 단추는 회색(초안 실패만 빨강)', [/\.ib\{[^}]*color:var\(--sub\)/.test(HTML), /\.lnk\{color:var\(--sub\)/.test(HTML), /\.lnk\.bad\{color:var\(--bad\)\}/.test(HTML), /\.ib\{[^}]*var\(--ac\)/.test(HTML)], [true, true, true, false]);
  sc.eq('㉗ 모든 줄에 길이 — 끝남 · 드라이브에 없음 · 하는 중 · 고름 · 새 녹음', [/if \(done\) right = len \+/.test(HTML), /right = len \+ '<span class="s fail">드라이브에 없음/.test(HTML), /right = len \+ '<span class="s work">/.test(HTML), /\(r\.job === 'fail' \? '<span class="s fail">실패<\/span>' : len\)/.test(HTML), /else right = \(r\.st === 'out'[^;]*\+ len;/.test(HTML)], [true, true, true, true, true]);
  sc.eq('㉗ 폰 폭에서 끝난 · 하는 중 줄은 두 줄(길이 왼쪽 · 단추 오른쪽 · 0102-P 부터 640px 까지)', /@media \(max-width:640px\)\{ \.rec\.wr\{flex-wrap:wrap/.test(HTML) && /\.rec\.wr \.right \.lw\{margin-right:auto/.test(HTML), true);
  { const lb = new Function('return ' + /function lenBars[\s\S]*?\n}\n/.exec(HTML)[0].replace(/^function lenBars/, 'function'))(), M = 60;
    const f = d => { const h = lb(d * M), c = /class="lb (\w)"/.exec(h); return h ? [c[1], (h.match(/<i class="on"/g) || []).length, (h.match(/<i class="pl"/g) || []).length, /<em>\+<\/em>/.test(h)] : null; };
    sc.eq('㉘ 길이 칸 — 1시간 이하: 한 칸 15분 · 마지막 조각이 반(7.5분)보다 짧으면 옅은 칸(HB 예: 6분 · 18분 · 35분 · 40분)',
      [6, 8, 15, 18, 22, 23, 30, 35, 40, 46, 53, 60].map(f),
      [['t', 0, 1, false], ['t', 1, 0, false], ['t', 1, 0, false], ['t', 1, 1, false], ['t', 1, 1, false], ['t', 2, 0, false], ['t', 2, 0, false], ['y', 2, 1, false], ['y', 3, 0, false], ['y', 3, 1, false], ['y', 4, 0, false], ['y', 4, 0, false]]);
    sc.eq('㉘ 길이 칸 — 1시간 넘으면 빨강 · 한 칸 1시간 · 반(30분)보다 짧은 조각은 옅게 · 4시간 넘으면 +(HB 예: 1시간 20분 · 1시간 40분)',
      [61, 80, 100, 120, 121, 200, 240, 241, 250, 332].map(f),
      [['r', 1, 1, false], ['r', 1, 1, false], ['r', 2, 0, false], ['r', 2, 0, false], ['r', 2, 1, false], ['r', 3, 1, false], ['r', 4, 0, false], ['r', 4, 0, true], ['r', 4, 0, true], ['r', 4, 0, true]]);
    sc.eq('㉘ 길이를 모르면(0) 칸을 그리지 않음 · 옅은 칸 색은 각 색의 옅은 것', [lb(0), /\.lb\.t i\.pl\{[^}]*var\(--teal\)/.test(HTML), /\.lb\.y i\.pl\{[^}]*var\(--warn\)/.test(HTML), /\.lb\.r i\.pl\{[^}]*var\(--bad\)/.test(HTML)], ['', true, true, true]); }
  sc.eq('㉘ 초안 글자 — 정상 초안 = 앱 초록(--ok) · 보냄 = 파랑(--ac) · 실패 = 빨강 · 만드는 중 = 흐림', [/\.lnk\.dr\{[^}]*color:var\(--ok\)/.test(HTML), /\.lnk\.dr\.sent\{color:var\(--ac\)\}/.test(HTML), /\.lnk\.dr\.bad\{color:var\(--bad\)\}/.test(HTML), /r\.dr === 'sent' \? ' sent'/.test(HTML)], [true, true, true, true]);
  sc.eq('㉗ Mac 카드의 빨간 실패 줄 — 같은 Mac · 같은 요청이 뒤에 성공(ok)했으면 감춤', /\.find\(f => !Object\.values\(S\.cmds\)\.some\(o => o\.mac === v\.name && o\.what === f\.what && o\.st === 'ok' && \(o\.at \|\| 0\) > \(f\.at \|\| 0\)\)\)/.test(HTML), true);
}
// ㉖ (P4) AI 초안
{
  const now = 1.8e12, H = 3600e3;
  sc.eq('㉖ 모델 목록: 글 모델만(소리 · 그림 · 임베딩 · 날짜 사본 · 미세조정 빼고)', J(A.aiModels(['gpt-9', 'gpt-9-mini', 'gpt-9-audio-preview', 'text-embedding-3-large', 'dall-e-3', 'gpt-9-2026-01-01', 'ft:gpt-9:x', 'o7', 'whisper-1', 'gpt-image-1', 'gpt-9-transcribe'])), ['gpt-9', 'gpt-9-mini', 'o7']);
  sc.eq('㉖ (P4e) 기본 모델을 저절로 고르지 않음 — aiPick · aiModelOf 없음', [typeof A.aiPick, typeof A.aiModelOf], ['undefined', 'undefined']);
  sc.eq('㉖ 설정 ai 기본 = 저절로 켜짐(HB \'가\')', [A.aiOf({}).on, A.aiOf({ ai: { on: false } }).on], [true, false]);
  const meta = { id: ID('a'), n: '2026-11-22 15:05:00 김하늘 집사 심방', t: Date.UTC(2026, 10, 22, 6, 5), d: 3600 };
  let msgs = A.aiMessages(meta, '전사 글', '', null, '');
  sc.eq('㉖ 기본 지침 = 운영 지침 v2.2 의 초안 꼴(①~⑧) · 추측 금지', /① 핵심 한줄[\s\S]*⑧ 상세 기록/.test(msgs[0].content) && /추측하지 않는다/.test(msgs[0].content), true);
  sc.eq('㉖ 답 꼴(hb-care.v1)은 늘 덧붙음 — 고친 지침에도', [/hb-care\.v1/.test(msgs[0].content), A.aiMessages(meta, 't', '내 지침: 짧게', null, '')[0].content.startsWith('내 지침: 짧게') && /hb-care\.v1/.test(A.aiMessages(meta, 't', '내 지침', null, '')[0].content), /추측하지 않는다/.test(A.aiMessages(meta, 't', '내 지침', null, '')[0].content)], [true, true, false]);
  sc.eq('㉖ 보내는 말: 녹음 ID · 제목 · 한국 시각 · 길이 + 전사', /녹음 ID: f_a+[\s\S]*녹음 시각: 2026-11-22T15:05:00\+09:00[\s\S]*길이: 1시간[\s\S]*전사문:\n전사 글/.test(msgs[1].content), true);
  const prev = { md: '앞 초안', packet: { a: 1 } }, m2 = A.aiMessages(meta, '전사 글', '', prev, '우선순위는 이번주로');
  sc.eq('㉖ 다시 만들기: 앞 초안 + 고칠 점(이 부분만)', [m2.length, m2[2].role, /앞 초안/.test(m2[2].content), /이 부분만[\s\S]*우선순위는 이번주로/.test(m2[3].content)], [4, 'assistant', true, true]);
  // 받은 글 → 묶음 → 심방 노트 규격(care-core 를 그대로)
  const care = (() => { const h = fs.readFileSync(path.join(ROOT, 'care', 'index.html'), 'utf8'), code = /<script id="care-core">([\s\S]*?)<\/script>/.exec(h)[1];
    const H2 = require('vm'), c = { console, Math, JSON, Number, Object, Set, Map, Array, String, Date, RegExp, Promise, Error, URL, Intl, encodeURIComponent, decodeURIComponent };
    H2.createContext(c); H2.runInContext(code + '\n;this.__C = { pkValidate, PK_VER, INBOX_TAB, NX_TABS };', c); return c.__C; })();
  const good = { draft_markdown: '기본 정보: …\n① 핵심 한줄 — 지어낸 내용', packet: { schema_version: 'x', event: { kind: 'visit', date: '2026-11-22', title: '김하늘 집사 심방', group_summary: '', details_markdown: '', location: null },
    records: [{ person_name: '김하늘', person_confirmed: true, speaker_label: null, category: null, contact_method: '만남', depth: '중간', summary_line: '지어낸 한줄', brief_note: '지어낸 내용', detailed_note_markdown: '### 사실\n…', priority: '일반', long_term_watch: '', information_basis: '직접', tags: [], next_questions: ['지어낸 질문'],
      actions: [{ text: '전화 드리기', authority: 'AI 제안', owner: null, due_date: null, priority: '일반', kind: '기타', target_person: null }] }], unknown_speakers: [], mentioned_people: [], import_notes: '' } };
  let p = A.aiParse(JSON.stringify(good), meta);
  sc.eq('㉖ 받은 글 읽기 · source 는 우리가 아는 값으로(녹음 ID · 시각 · 길이 · 날짜 뗀 제목)', [p.ok, p.packet.schema_version, J(p.packet.source)], [true, 'hb-care.v1', { kind: 'plaud', source_id: ID('a'), source_url: null, title: '김하늘 집사 심방', recorded_at: '2026-11-22T15:05:00+09:00', duration_ms: 3600000 }]);
  sc.eq('㉖ 심방 노트 규격(care-core pkValidate) 통과 · 판단 덩어리의 칸 이름 = 심방 노트 탭', [J(care.pkValidate(p.packet)), care.PK_VER === A.PK_VERSION, care.INBOX_TAB === A.INBOX_TAB_NAME, J(care.NX_TABS['AI 입력대기'])], [[], true, true, J(A.INBOX_COLS)]);
  const bad = J(good); bad.packet.records[0].priority = '높음'; p = A.aiParse('여기 있습니다:\n' + JSON.stringify(bad) + '\n끝', meta);
  const errs = care.pkValidate(p.packet);
  sc.eq('㉖ 앞뒤 말이 붙어도 읽음 · 규격에 걸리면 까닭을 붙여 한 번 더', [p.ok, errs.length > 0, /records\[0\]\.priority/.test(A.aiRetry([], 'x', errs)[1].content)], [true, true, true]);
  sc.eq('㉖ JSON 이 아니거나 칸이 없으면 실패', [A.aiParse('죄송합니다', meta).ok, A.aiParse('{"draft_markdown":"x"}', meta).ok], [false, false]);
  sc.eq('㉖ OpenAI 오류 → 짧은 까닭(열쇠 · 한도 · 모델)', [/열쇠가 맞지 않습니다/.test(A.aiErr(401, {})), /한도 · 결제/.test(A.aiErr(429, { error: { code: 'insufficient_quota' } })), /모델/.test(A.aiErr(404, {})), A.aiErr(500, {}).length <= 120], [true, true, true, true]);
  // 저절로 · 집기
  const rec = { id: ID('a'), n: '김하늘 집사 심방' };
  sc.eq('㉖ 저절로는 키워드로 골라진 것만(직접 고른 것 · 뺀 것 · 꺼짐은 아님)', [A.drAuto(rec, null, { kw: ['심방'] }), A.drAuto({ n: '교역자 회의' }, { pick: 'in' }, { kw: ['심방'] }), A.drAuto(rec, { pick: 'out' }, { kw: ['심방'] }), A.drAuto(rec, null, { kw: ['심방'], ai: { on: false } })], [true, false, false, false]);
  sc.eq('㉖ 집을 수 있는 것: 끝난 녹음의 wait · 15분 넘게 멈춘 run', [A.drTake({ st: 'done', dr: 'wait' }, now, now), A.drTake({ st: 'done', dr: 'run' }, now - 5 * 60e3, now), A.drTake({ st: 'done', dr: 'run' }, now - 16 * 60e3, now), A.drTake({ st: 'work', dr: 'wait' }, now, now), A.drTake({ st: 'done', dr: 'ok' }, 0, now)], [true, false, true, false, false]);
  const S3 = { docs: {} }, io3 = { read: async id => ({ job: S3.docs[id] ? J(S3.docs[id].v) : null, ver: S3.docs[id] ? S3.docs[id].ver : null, now: 1 }),
    write: async (id, patch, ver) => { const cur = S3.docs[id]; if ((cur ? cur.ver : null) !== ver) return false; S3.docs[id] = { v: Object.assign({}, cur ? cur.v : {}, patch), ver: (cur ? cur.ver : 0) + 1 }; return true; } };
  await A.tryClaim(io3, ID('a'), '집'); await A.finish(io3, ID('a'), '집', true, '', { src: 'w', dr: 'wait' });
  S3.docs[ID('b')] = { v: { dr: 'sent', pick: 'in' }, ver: 7 }; await A.tryClaim(io3, ID('b'), '집'); await A.finish(io3, ID('b'), '집', true, '', { src: 'p', dr: 'wait' });
  sc.eq('㉖ 끝냄에 초안 기다림 · 이미 대기함에 넣은 녹음(다시 전사)은 다시 만들지 않음', [S3.docs[ID('a')].v.dr, S3.docs[ID('b')].v.dr], ['wait', 'sent']);
  // 대기함 한 줄 · 같은 녹음 확인
  const head = ['접수ID', '접수시각', '스키마버전', '패킷JSON', '상태', '오류', '원본ID', '생성된 기록ID', '처리시각'];
  const row = A.inboxRow({ a: 1 }, ID('a'), Date.UTC(2026, 10, 24, 8, 21), head);
  sc.eq('㉖ 대기함 한 줄 = 지침 6항 5 (접수ID 비움 · 한국 시각 · 규격 · JSON · 대기 · 빈 오류 · 녹음 ID)', J(row), ['', '2026-11-24T17:21:00+09:00', 'hb-care.v1', '{"a":1}', '대기', '', ID('a'), '', '']);
  sc.eq('㉖ 머리줄 차례가 달라도 이름대로', J(A.inboxRow({ a: 1 }, ID('a'), 0, ['상태', '원본ID', '패킷JSON'])), ['대기', ID('a'), '{"a":1}']);
  const V = [head, ['k1', '', '', '{}', '오류', '', ID('a')], ['k2', '', '', '{}', '완료', '', ID('b')]];
  sc.eq('㉖ 같은 녹음이 대기 · 완료면 넣지 않음(오류 줄은 다시 넣어도 됨 — 지침 7항)', [A.inboxHas(V, ID('a')).has, A.inboxHas(V, ID('b')).has, A.inboxHas(V, ID('b')).st, A.inboxHas([['이름']], ID('a')).ok], [false, true, '완료', false]);
  // 도우미 · 계기판
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8');
  sc.eq('㉖ OpenAI 열쇠는 그 Mac 의 ai.json(600)에만 — 계정 소식에는 있음 · 없음(aik)만', /writeJson\('ai\.json', \{ k \}, true\)/.test(HELPER) && /aik: !!st\.ai, aim: st\.aim/.test(HELPER) && !/upd\([^)]*\bai: st\.ai\b/.test(HELPER), true);
  sc.eq('㉖ 열쇠는 모델 목록을 물어 맞는지 본 뒤에만 둠', /const list = await aiList\(k\);[\s\S]{0,140}writeJson\('ai\.json'/.test(HELPER), true);
  sc.eq('㉖ 초안은 잠가서만 계정에 · 시트에는 쓰지 않음(도우미에 sheets 주소 없음)', /PH\.encText\(st\.key, JSON\.stringify\(\{ md: got\.md/.test(HELPER) && !/sheets\.googleapis/.test(HELPER) && !/docName\('draft', id\), fields: \{ md/.test(HELPER), true);
  sc.eq('㉖ 규격은 심방 노트 파일에서 떼어 씀(두 벌 아님)', /new URL\('\.\.\/care\/index\.html', SITE\)/.test(HELPER) && !/function pkValidate/.test(HELPER), true);
  sc.eq('㉖ 실패 까닭에는 칸 자리만(값 · 이름 없음)', /split\(' — '\)\[0\]/.test(HELPER), true);
  sc.eq('㉖ 집기 · 적기는 조건부 쓰기(두 Mac 겹침 · 그 사이 [다시 만들기])', /upd\(\['job', id\], \{ dr: 'run' \}, \{ pre: \{ updateTime: js\[id\]\._ut \}/.test(HELPER) && /upd\(\['job', id\], \{ dr: 'ok' \}, Object\.assign\(\{ del: \['dre'\], serverAt: true \}, ver \? \{ pre: \{ updateTime: ver \} \}/.test(HELPER), true);
  sc.eq('㉖ 다시 전사해도 보낸 것(sent)은 남기고, 아니면 낡은 초안을 지움 — PLAUD 전사로 저절로 바꿀 때(keep)는 초안 · 상태 · 지침 그대로(1204)', /sent = j0\.dr === 'sent', hold = sent \|\| !!\(keep && j0\.dr\)/.test(HELPER) && /if \(hold\) jf\.dr = PH\.fsEnc\(j0\.dr\); if \(keep && j0\.gd\) jf\.gd = PH\.fsEnc\(j0\.gd\);/.test(HELPER) && /hold \? \[\] : \[\{ delete: docName\('draft', id\) \}\]/.test(HELPER), true);
  sc.eq('㉖ 계기판 승인: 같은 녹음 확인 → RAW 로 한 줄 → 다시 읽어 확인한 뒤에만 sent', /chk = await read\(\); if \(!chk\.ok\) throw[\s\S]*:append\?valueInputOption=RAW&insertDataOption=INSERT_ROWS[\s\S]*chk = await read\(\); if \(!chk\.ok \|\| !chk\.has\) throw[\s\S]*dr: 'sent'/.test(HTML), true);
  sc.eq('㉖ 계기판: 고칠 점 · 지침은 잠가서 계정에', /encText\(k, fb\.slice\(0, FB_MAX\)\); await dref\.set\(\{ fc: e\.c, fiv: e\.iv \}/.test(HTML) && /collection\('cfg'\)\.doc\('guide'\)\.set\(\{ c: e\.c, iv: e\.iv, v: 1 \}\)/.test(HTML), true);
  sc.eq('㉖ 열쇠 넣기 자리는 이 Mac(127.0.0.1)뿐 — 계정에 열쇠를 쓰지 않음', /helperCall\('\/aikey', \{ k \}/.test(HTML) && !/ai: \{[^}]*\bk\b/.test(HTML), true);
}
// ㉙ (P4e) 모델 두 칸 · 요금 · 키워드 두 갈래
{
  // A — 모델 두 칸
  sc.eq('㉙ 설정 ai: auto · big 칸 · 옛 model 은 big 으로 옮겨 읽음 · big 을 일부러 비우면 옛 model 이 되살아나지 않음', [J(A.aiOf({ ai: { model: 'gpt-8' } })), A.aiOf({ ai: { model: 'gpt-8', big: '' } }).big, A.aiOf({ ai: { auto: 'gpt-9-mini', big: 'gpt-9' } }).auto],
    [{ on: true, auto: '', big: 'gpt-8', price: {}, krw: 0 }, '', 'gpt-9-mini']);
  sc.eq('㉙ 첫 초안 = auto · 고칠 점이 있으면 big(비면 auto) · 둘 다 비면 \'\'(만들지 않음)', [A.aiModelFor({ ai: { auto: 'm-a', big: 'm-b' } }, false), A.aiModelFor({ ai: { auto: 'm-a', big: 'm-b' } }, true), A.aiModelFor({ ai: { auto: 'm-a' } }, true), A.aiModelFor({ ai: { big: 'm-b' } }, false), A.aiModelFor({}, true)], ['m-a', 'm-b', 'm-a', '', '']);
  sc.eq('㉙ 모델이 없어 실패한 것은 HB 가 첫 초안 모델을 고르면 다시 집음(다른 실패 · 모델 없음은 아님)', [A.drTake({ st: 'done', dr: 'fail', dre: A.AI_NEED }, 0, 1, { ai: { auto: 'm-a' } }), A.drTake({ st: 'done', dr: 'fail', dre: A.AI_NEED }, 0, 1, { ai: { big: 'm-b' } }), A.drTake({ st: 'done', dr: 'fail', dre: '한도' }, 0, 1, { ai: { auto: 'm-a' } }), A.drTake({ st: 'done', dr: 'fail', dre: A.AI_NEED }, 0, 1)], [true, false, false, false]);
  sc.eq('㉙ 까닭 글 = 메뉴 › AI 초안에서 모델을 골라 주세요(120자 안)', [A.AI_NEED, A.AI_NEED.length <= 120], ['메뉴 › AI 초안에서 모델을 골라 주세요', true]);
  const CORE = /<script id="plaudhub-core">([\s\S]*?)<\/script>/.exec(HTML)[1];
  sc.eq('㉙ 판단 덩어리에 모델 이름 · 단가를 박지 않음(권장 이름은 화면 안내에만)', [/gpt-6|luna|terra|gpt-5\.5/.test(CORE), /AI_TIP = \{ auto: 'gpt-6-luna', big: 'gpt-6\.1-terra'/.test(HTML)], [false, true]);
  // B — 요금
  sc.eq('㉙ 한국 시각 달: 11/30 15:30 UTC = 12월 · 12/31 14:59 UTC = 12월 · 15:00 = 다음 해 1월', [A.monthKey(Date.UTC(2026, 10, 30, 15, 30)), A.monthKey(Date.UTC(2026, 11, 31, 14, 59)), A.monthKey(Date.UTC(2026, 11, 31, 15, 0))], ['2026-12', '2026-12', '2027-01']);
  sc.eq('㉙ 응답 usage 읽기(chat · responses 꼴 · 캐시 · 없음)', [J(A.useOf({ usage: { prompt_tokens: 3100, completion_tokens: 900, prompt_tokens_details: { cached_tokens: 1024 } } })), J(A.useOf({ usage: { input_tokens: 10, output_tokens: 4 } })), J(A.useOf({}))],
    [{ i: 3100, o: 900, c: 1024 }, { i: 10, o: 4, c: 0 }, { i: 0, o: 0, c: 0 }]);
  const w = A.useWrite('X/use/2026-11', 'gpt-9.1-mini', { i: 3100, o: 900, c: 0 });
  sc.eq('㉙ 사용량 쓰기 = 칸은 그대로 · 숫자만 increment(점 · 줄표 있는 이름은 `…`) · 횟수 1', [J(w.updateMask), J(w.update.fields), J(w.updateTransforms)],
    [{ fieldPaths: [] }, {}, [{ fieldPath: '`gpt-9.1-mini`.i', increment: { integerValue: '3100' } }, { fieldPath: '`gpt-9.1-mini`.o', increment: { integerValue: '900' } }, { fieldPath: '`gpt-9.1-mini`.n', increment: { integerValue: '1' } }]]);
  sc.eq('㉙ 사용량 쓰기에는 글 · 녹음 번호가 없음(모델 이름과 숫자뿐) · 캐시가 있으면 c 도', [JSON.stringify(A.useWrite('X/use/2026-11', 'gpt-9', { i: 1, o: 2, c: 3 }).updateTransforms.map(t => t.fieldPath)), A.useWrite('X', '', { i: 1, o: 1 })], ['["`gpt-9`.i","`gpt-9`.o","`gpt-9`.n","`gpt-9`.c"]', null]);
  const U = { 'gpt-9-mini': { i: 2000000, o: 400000, n: 9 }, 'gpt-9': { i: 100000, o: 20000, n: 1 } };
  const st1 = { ai: { price: { 'gpt-9-mini': [0.1, 0.5], 'gpt-9': [1, 5] }, krw: 1400 } }, v1 = A.useView(U, st1);
  sc.eq('㉙ 금액 = 토큰 × 단가($/1M) · 합계 · 원화', [v1.n, Math.round(v1.usd * 100) / 100, Math.round(v1.krw), J(v1.rows.map(r => [r.m, Math.round(r.usd * 1000) / 1000]))], [10, 0.6, 840, [['gpt-9', 0.2], ['gpt-9-mini', 0.4]]]);
  sc.eq('㉙ 맨 위 한 줄: 금액 · 환율 없음 · 단가 없는 모델이 섞임 · 이번 달 기록 없음', [A.useLine(v1), A.useLine(A.useView(U, { ai: { price: st1.ai.price } })), A.useLine(A.useView(U, { ai: { price: { 'gpt-9': [1, 5] }, krw: 1400 } })), A.useLine(A.useView({}, st1)), A.useLine(A.useView(null, st1))],
    ['이번 달 AI 초안 10건 · 약 ₩840 ($0.60)', '이번 달 AI 초안 10건 · 약 $0.60 (환율을 적으면 원으로)', '이번 달 AI 초안 10건 · 단가를 적으면 금액이 보입니다', '', '']);
  sc.eq('㉙ 단가 읽기: 숫자 둘만 · 음수 · 글 · 셋은 버림 · 환율은 양수만', [J(A.priceOf({ a: [0.1, 0.5], b: [-1, 2], c: ['x', 1], d: [1, 2, 3], e: '1,2' })), A.aiOf({ ai: { krw: -5 } }).krw, A.aiOf({ ai: { krw: 1385.5 } }).krw], [{ a: [0.1, 0.5] }, 0, 1385.5]);
  sc.eq('㉙ 11/25 실사용 어림이 맞음: 2.7만 토큰을 비싼 모델($5 / $30)로 ≈ $0.2 이상 · 권장 싼 모델($0.10 / $0.50)로는 1센트 안', (() => { const u = { x: { i: 21000, o: 6000, n: 9 } };
    return [A.useView(u, { ai: { price: { x: [5, 30] } } }).usd > 0.2, A.useView(u, { ai: { price: { x: [0.1, 0.5] } } }).usd < 0.01]; })(), [true, true]);
  // C — 키워드 두 갈래
  const S2 = { kw: ['심방'], kwt: ['회의', '심방'] };
  sc.eq('㉙ 설정: kwt 없으면 빈 목록(기본값 없음) · kw 와 같은 말은 kwt 에서 뺌', [J(A.settingsOf({}).kwt), J(A.settingsOf(S2).kwt)], [[], ['회의']]);
  sc.eq('㉙ 고르기: kw · kwt 어느 쪽이든 auto(전사) · 둘 다 아니면 none', [A.pickState({ n: '김하늘 심방' }, null, S2.kw, S2.kwt), A.pickState({ n: '교역자 회의' }, null, S2.kw, S2.kwt), A.pickState({ n: '점심' }, null, S2.kw, S2.kwt), A.pickState({ n: '교역자 회의' }, { pick: 'out' }, S2.kw, S2.kwt)], ['auto', 'auto', 'none', 'out']);
  sc.eq('㉙ 저절로 초안은 kw 만 · 둘 다 걸리면 초안까지가 이김', [A.drAuto({ n: '교역자 회의' }, null, S2), A.drAuto({ n: '김하늘 심방' }, null, S2), A.drAuto({ n: '회의 뒤 심방' }, null, S2), J(A.kwWhich('회의 뒤 심방', S2.kw, S2.kwt))], [false, true, true, { w: '심방', d: true }]);
  const NOW = Date.UTC(2026, 10, 25, 3), rr = (k, n) => ({ id: ID(k), n, t: NOW - 3600e3, c: NOW - 3600e3, d: 600 }), RS = { [ID('a')]: rr('a', '김하늘 심방'), [ID('b')]: rr('b', '교역자 회의') };
  const LV = Object.fromEntries(A.listView(RS, {}, S2, NOW).map(x => [x.id, x]));
  sc.eq('㉙ 목록: 전사까지만 키워드 줄 = auto · 테두리(전사까지) · 걸린 말 / 초안까지 키워드 = 가득', [[LV[ID('b')].st, LV[ID('b')].full, LV[ID('b')].hit], [LV[ID('a')].st, LV[ID('a')].full, LV[ID('a')].hit]], [['auto', false, '회의'], ['auto', true, '심방']]);
  sc.eq('㉙ 도우미가 맡을 일감에 전사까지만 키워드 녹음도(core 한 곳 — wantedJobs)', A.wantedJobs(RS, {}, S2, '집', NOW).map(x => x.id || x).sort(), [ID('a'), ID('b')].sort());
  sc.eq('㉙ 같은 말을 양쪽에 넣으려 하면 알림 · 아니면 더함', [/이미 '초안까지 자동' 에 있습니다/.test(A.kwAdd(S2, 'kwt', '심방').err), /이미 '전사까지만 자동' 에 있습니다/.test(A.kwAdd(S2, 'kw', '회의').err), J(A.kwAdd(S2, 'kwt', '상담'))], [true, true, { list: ['회의', '상담'], err: '' }]);
  // 도우미 · 계기판
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8');
  sc.eq('㉙ 도우미: 고칠 점이 있을 때만 big · 비면 까닭(AI_NEED) — 전사 글을 읽기 전에', /model = PH\.aiModelFor\(settings, !!fb\); if \(!model\) throw new Fail\(PH\.AI_NEED\);\s*const text = await draftText/.test(HELPER), true);
  sc.eq('㉙ 도우미: 부를 때마다 사용량 더함(core useWrite · 실패해도 초안 그대로) · 키워드 판단은 core 만', [/await useAdd\(model, r\.j\);/.test(HELPER), /PH\.useWrite\(docName\('use', PH\.monthKey\(serverNow\(\)\)\)/.test(HELPER), /kwHit|normKw\(/.test(HELPER)], [true, true, false]);
  sc.eq('㉙ 도우미: 소식 쓰기 403 → 새 칸(aik · aim) 빼고 한 번 더 + 알림 · 사용량 403 → 알림만', [J(A.MAC_NEW), /tryFull && r\.status === 403\) \{ const r2 = await commit\(\[slimW\(\)\]\)/.test(HELPER) && /del: PH\.MAC_NEW/.test(HELPER), /r\.status === 403 \? PH\.RULES_OLD/.test(HELPER), /st\.rulesOld \|\| st\.useWarn \? PH\.RULES_OLD/.test(HELPER)], [['aik', 'aim'], true, true, true]);
  sc.eq('㉙ 도우미: 기록에 사용량 숫자 · 글을 남기지 않음', /log\([^)]*useOf|log\([^)]*usage/.test(HELPER), false);
  sc.eq('㉙ 계기판: 맨 위 금액 줄(단가 없으면 메뉴로) · 사용량 판(OpenAI Usage 안내) · 옛 \'백 원 남짓\' 어림 없음', [/data-act="' \+ \(uv\.miss\.length \? 'menu' : 'usepane'\)/.test(HTML), /정확한 금액은 OpenAI Usage 화면/.test(HTML), /백 원 남짓/.test(HTML)], [true, true, false]);
  sc.eq('㉙ 계기판 메뉴: 모델 두 칸 · 권장 표시만(고르는 것은 HB) · 키워드 두 칸', [/id="ai-' \+ k \+ '"/.test(HTML) && /pick\('auto', a\.auto, '모델 — 저절로 · 첫 초안'/.test(HTML) && /pick\('big', a\.big, '모델 — 다시 만들기/.test(HTML), /' — 권장'/.test(HTML), /kwRows\('kw', s\.kw/.test(HTML) && /kwRows\('kwt', s\.kwt/.test(HTML) && /id="kw-in-' \+ k/.test(HTML) && /data-act="kwadd" data-k="' \+ k/.test(HTML)], [true, true, true]);
}
// ㉚ (1128 ①) 지침 여럿 — 키워드에 따라 다른 지침 · 예전 지침 하나는 '심방' 기본으로 그대로 이어짐
{
  const R = n => ({ id: ID('a'), n });
  // 데이터 계층 — 예전 계정(gd 칸 없음): 더한 지침 0개 · 모든 녹음이 기본(cfg/guide = 예전에 고친 지침 그대로)
  const OLD = { kw: ['심방'], ai: { on: true, auto: 'm' } };
  sc.eq('㉚ 예전 계정(gd 없음) = 기본 \'심방\' 하나 · 어느 녹음이든 cfg/guide(예전 지침)로 — 옮기지 않음', [J(A.gdAll(OLD)), A.guideFor(R('김하늘 심방'), null, OLD), A.guideFor(R('점심'), { dr: 'wait' }, OLD), A.GD_BASE],
    [[{ id: 'guide', n: '심방', kw: [], base: true }], 'guide', 'guide', 'guide']);
  sc.eq('㉚ 예전 계정은 지침을 묻지 않음(더한 지침이 없을 때)', [A.gdAsk(R('점심'), OLD), A.gdAsk(R('김하늘 심방'), OLD)], [false, false]);
  const S1 = { kw: ['심방', '셀모임'], kwt: ['회의'], gd: [{ id: 'g_cell01', n: '셀모임', kw: ['셀모임'] }, { id: 'g_talk01', n: '상담', kw: ['심방', '상담'] }, { id: 'g_meet01', n: '회의록', kw: ['회의'] }] };
  sc.eq('㉚ 걸린 키워드에 연결된 지침 · 둘 걸리면 목록 맨 위 · 연결된 것이 없으면 기본', [A.guideFor(R('목장 셀모임'), null, S1), A.guideFor(R('셀모임 뒤 상담'), null, S1), A.guideFor(R('김하늘 심방'), null, S1), A.guideFor(R('교역자 회의'), null, S1), A.guideFor(R('점심 기도'), null, S1)],
    ['g_cell01', 'g_cell01', 'g_talk01', 'g_meet01', 'guide']);
  sc.eq('㉚ HB 가 고른 지침(일감 gd)이 키워드보다 먼저 · \'심방\' 을 골랐으면 심방 · 지운 지침을 골라 뒀으면 키워드 → 기본', [A.guideFor(R('목장 셀모임'), { gd: 'g_talk01' }, S1), A.guideFor(R('목장 셀모임'), { gd: 'guide' }, S1), A.guideFor(R('목장 셀모임'), { gd: 'g_gone01' }, S1), A.guideFor(R('점심'), { gd: 'g_gone01' }, S1)],
    ['g_talk01', 'guide', 'g_cell01', 'guide']);
  sc.eq('㉚ 묻기: 더한 지침이 있고 키워드(초안까지 · 전사까지만)에 안 걸린 녹음만', [A.gdAsk(R('점심 기도'), S1), A.gdAsk(R('목장 셀모임'), S1), A.gdAsk(R('교역자 회의'), S1), A.gdAsk(R(''), S1)], [true, false, false, true]);
  // 목록 다듬기 — 꼴이 틀린 것 · 겹친 이름표 · 'guide'(기본 자리) · 12개 넘음은 버림, 이름 20자 · 키워드 다듬기
  const messy = { gd: [{ id: 'guide', n: '가짜 기본' }, { id: 'g_ok0001', n: '  셀  모임 ', kw: [' 셀모임 ', '셀모임', ''] }, { id: 'g_ok0001', n: '겹침' }, { id: 'x1', n: '꼴 틀림' }, null, 'g_str', { id: 'g_ok0002', n: '', kw: 'abc' },
    ...Array.from({ length: 14 }, (_, i) => ({ id: 'g_many' + String(i).padStart(2, '0'), n: '지침' + i }))] };
  const ML = A.gdList(messy);
  sc.eq('㉚ 목록 다듬기: 기본 자리 · 꼴 틀림 · 겹침 버림 · 이름 비면 \'지침\' · 키워드 다듬기 · 12개까지', [ML.length, J(ML[0]), J(ML[1]), A.gdList({ gd: 'x' }).length, A.gdName('가'.repeat(30)).length],
    [12, { id: 'g_ok0001', n: '셀 모임', kw: ['셀모임'] }, { id: 'g_ok0002', n: '지침', kw: [] }, 0, 20]);
  // 더하기 · 고치기 · 지우기 · 차례
  let r = A.gdPut(S1, { id: 'g_new0001', n: '장례', kw: ['장례'] });
  sc.eq('㉚ 더하기 = 맨 뒤 · 고치기 = 제자리', [r.err, r.list.map(g => g.id).join(','), A.gdPut(S1, { id: 'g_talk01', n: '상담 2', kw: [] }).list.map(g => g.n).join(',')], ['', 'g_cell01,g_talk01,g_meet01,g_new0001', '셀모임,상담 2,회의록']);
  sc.eq('㉚ 이름 없음 · 같은 이름 · \'심방\'(기본 이름) · 이름표 꼴 틀림 · 13개째는 알림', [A.gdPut(S1, { id: 'g_new0001', n: ' ' }).err, A.gdPut(S1, { id: 'g_new0001', n: '셀모임' }).err, A.gdPut(S1, { id: 'g_new0001', n: '심방' }).err, A.gdPut(S1, { id: 'guide', n: 'x' }).err,
    A.gdPut({ gd: Array.from({ length: 12 }, (_, i) => ({ id: 'g_many' + String(i).padStart(2, '0'), n: 'n' + i })) }, { id: 'g_new0001', n: '새것' }).err],
    ['지침 이름을 적어 주세요', '\'셀모임\' 이름의 지침이 이미 있습니다', '\'심방\' 이름의 지침이 이미 있습니다', '지침 이름표가 이상합니다', '지침은 13개(기본 포함)까지입니다']);
  sc.eq('㉚ 같은 지침을 고칠 때는 제 이름 그대로 저장됨', A.gdPut(S1, { id: 'g_cell01', n: '셀모임', kw: [] }).err, '');
  sc.eq('㉚ 지우기 · 위로(키워드 겹칠 때 먼저) · 맨 위는 그대로', [A.gdDel(S1, 'g_talk01').map(g => g.id).join(','), A.gdMove(S1, 'g_talk01', -1).map(g => g.id).join(','), A.gdMove(S1, 'g_cell01', -1).map(g => g.id).join(','),
    A.guideFor(R('셀모임 뒤 상담'), null, { gd: A.gdMove(S1, 'g_talk01', -1) })], ['g_cell01,g_meet01', 'g_talk01,g_cell01,g_meet01', 'g_cell01,g_talk01,g_meet01', 'g_talk01']);
  sc.eq('㉚ 새 이름표는 GD_ID_RE 꼴', [A.GD_ID_RE.test(A.gdNewId(Date.UTC(2026, 10, 28), 0.5)), A.GD_ID_RE.test(A.gdNewId(0, 0)), A.GD_ID_RE.test(A.gdNewId(Date.now(), 0.999))], [true, true, true]);
  sc.eq('㉚ 어느 지침이든 답 꼴(hb-care.v1)은 늘 덧붙음 · 지침 본문이 먼저', (() => { const c = A.aiMessages({ id: ID('a'), n: 'x', t: 0, d: 60 }, 't', '셀모임 지침: 공통 · 성도별로', null, '')[0].content; return [c.startsWith('셀모임 지침'), c.endsWith(A.AI_PACKET)]; })(), [true, true]);
  sc.eq('㉚ 설정에 남는 것은 이름 · 키워드뿐(본문 칸 없음)', Object.keys(A.gdList({ gd: [{ id: 'g_ok0001', n: 'a', kw: [], t: '본문', c: 'x' }] })[0]).sort(), ['id', 'kw', 'n']);
  // 도우미 · 계기판
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8');
  sc.eq('㉚ 도우미: 지침은 core guideFor 로 고르고(두 벌 아님) · 일감을 넘겨 받음 · 더한 지침이 없으면 기본 · 기록엔 이름표만', [/const gid = PH\.guideFor\(rec, job, settings\), guide = await readGuide\(gid\)/.test(HELPER), /draftOne\(id, ver, settings, js\[id\]\)/.test(HELPER),
    /const t = id && id !== PH\.GD_BASE \? await one\(id\) : ''; return t \|\| one\(PH\.GD_BASE\);/.test(HELPER), /function guideFor|function gdList/.test(HELPER), /log\('AI 초안', id, model, gid,/.test(HELPER)], [true, true, true, false, true]);
  sc.eq('㉚ 계기판: 더한 지침 본문도 잠가서 cfg/{이름표} · 설정에는 목록(gd)만 · 지우면 목록 먼저', [/const e = await encText\(k, t\); await base\(\)\.collection\('cfg'\)\.doc\(P\.id\)\.set\(\{ c: e\.c, iv: e\.iv, v: 1 \}\);[\s\S]{0,80}saveSettings\(\{ gd: r\.list \}\)/.test(HTML),
    /saveSettings\(\{ gd: gdDel\(S\.settings, P\.id\) \}\)\)\) return;[\s\S]{0,80}collection\('cfg'\)\.doc\(P\.id\)\.delete\(\)/.test(HTML), /collection\('cfg'\)\.doc\(P\.id\)\.set\(\{ c: e\.c, iv: e\.iv, v: 1, /.test(HTML)], [true, true, false]);
  sc.eq('㉚ 계기판: [초안까지] · [초안 만들기] 에서 물을 때만 지침 고르기 판 → 일감 gd', [/if \(draft && !gd && ids\.some\(id => gdAsk\(S\.recs\[id\], S\.settings\)\)\) return openPane\(\{ kind: 'gdpick'/.test(HTML),
    /if \(!again && !gd && gdAsk\(S\.recs\[id\], S\.settings\)\) return openPane\(\{ kind: 'gdpick'/.test(HTML), /if \(w\.gd\) \{ job\.gd = w\.gd; data\.gd = w\.gd; \}/.test(HTML), /Object\.assign\(\{ dr: 'wait', dre: del \}, gd \? \{ gd \} : \{\}\)/.test(HTML)], [true, true, true, true]);
  sc.eq('㉚ 고르기 판 · 지침 판은 우상단 × 하나(하단 닫기 없음)', [/el\.innerHTML = '<div class="phead">' \+ esc\(title\) \+ '<button class="modal-x" data-act="closepane"/.test(HTML), /data-act="closepane">닫기</.test(HTML)], [true, false]);
}
// ㉛ (1128 ④) 전사 힘 — Mac 마다 Power · Middle · Light
{
  const S2 = { res: { '사무실': 'light', '서재': 'mid', '집': 'power', '이상': 'turbo' } };
  sc.eq('㉛ Mac 마다 · 적힌 것이 없거나 모르는 값이면 Power(지금까지와 같음)', [A.resOf(S2, '사무실'), A.resOf(S2, '서재'), A.resOf(S2, '집'), A.resOf(S2, '이상'), A.resOf(S2, '없음'), A.resOf({}, '집'), A.resOf({ res: ['light'] }, '0'), A.RES_DEFAULT],
    ['light', 'mid', 'power', 'power', 'power', 'power', 'power', 'power']);
  sc.eq('㉛ Power = whisper 기본값 min(4, 코어) 그대로 · 우선순위 보통 · 시간 제한 그대로', [J(A.resPlan('power', 8)), J(A.resPlan('power', 2)), J(A.resPlan('power', 0)), J(A.resPlan('x', 10))],
    [{ t: 4, nice: 0, slow: 1, gpu: true, bg: false }, { t: 2, nice: 0, slow: 1, gpu: true, bg: false }, { t: 1, nice: 0, slow: 1, gpu: true, bg: false }, { t: 4, nice: 0, slow: 1, gpu: true, bg: false }]);
  sc.eq('㉛ Middle = 일꾼 절반 · 우선순위 10 · 시간 제한 2배 · GPU 켬 / Light = 일꾼 하나 · 우선순위 19(가장 낮음) · 4배 · GPU 끔 · 백그라운드 등급(12/19 — 일꾼만 줄이면 GPU 가 문서 작업을 버벅이게 함)', [J(A.resPlan('mid', 8)), J(A.resPlan('mid', 1)), J(A.resPlan('light', 10))],
    [{ t: 2, nice: 10, slow: 2, gpu: true, bg: false }, { t: 1, nice: 10, slow: 2, gpu: true, bg: false }, { t: 1, nice: 19, slow: 4, gpu: false, bg: true }]);
  sc.eq('㉛ 전사 명령에 일꾼 수(-t) · Light(gpu:false)만 --no-gpu · 이상한 수는 멈춤', [A.pipeArgv('stt', { bin: 'whisper-cli', model: 'm', wav: 'w', out: 'o', t: 1 }).join(' ').includes('-mc 0 -t 1 -f w'),
    A.pipeArgv('stt', { bin: 'whisper-cli', model: 'm', wav: 'w', out: 'o', t: 1, gpu: false }).join(' ').includes('-t 1 --no-gpu -f w'),
    A.pipeArgv('stt', { bin: 'whisper-cli', model: 'm', wav: 'w', out: 'o', t: 4, gpu: true }).join(' ').includes('--no-gpu'),
    ...[0, 65, 1.5, 'x', undefined].map(t => { try { A.pipeArgv('stt', { bin: 'whisper-cli', model: 'm', wav: 'w', out: 'o', t }); return 'ran'; } catch (_) { return 'no'; } })], [true, true, false, 'no', 'no', 'no', 'no', 'no']);
  sc.eq('㉛ 하는 일 글: Power 는 예전 그대로 · 나머지는 단계 이름을 붙임(진행 · 남은 시간 읽기는 그대로)', [A.workLabel({ kind: 'job', step: 'stt', t0: 1, pct: 40 }, 5 * 60e3), A.workLabel({ kind: 'job', step: 'stt', t0: 1, pct: 40, lv: 'light' }, 5 * 60e3), J(A.sttInfo(A.workLabel({ kind: 'job', step: 'stt', t0: 1, pct: 40, lv: 'mid' }, 5 * 60e3)))],
    ['전사 중 5분째 (40%)', '전사 중 5분째 (40%) · Light', { min: 5, pct: 40, left: 7 }]);
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8');
  sc.eq('㉛ 도우미: 단계는 core resOf · resPlan 으로(두 벌 아님) · 일꾼 수·GPU 는 PIPE 로 · 우선순위는 띄운 뒤 os.setPriority · Light 는 taskpolicy 백그라운드 등급 · 옛 whisper 가 --no-gpu 모르면 GPU 로 다시',
    [/lv = PH\.resOf\(settings, st\.mac\), J = st\.job = \{ kind: 'job'[^\n]*plan: PH\.resPlan\(lv, os\.cpus\(\)\.length\)/.test(HELPER), /lv = PH\.resOf\(settings, st\.mac\), J = st\.job = \{ kind: 'test'/.test(HELPER),
      /runP\('stt', \{ bin, model: modelPath\(m\), wav, out: outBase, t: P\.t, gpu: P\.gpu \}/.test(HELPER), /nice: P\.nice, bg: P\.bg, onErr/.test(HELPER), /if \(o\.nice > 0 && ch\.pid\) \{ try \{ os\.setPriority\(ch\.pid, o\.nice\)/.test(HELPER),
      /spawnSync\('\/usr\/sbin\/taskpolicy', \[on \? '-b' : '-B', '-p', String\(pid\)\]\)/.test(HELPER), /P\.gpu === false && \/unknown\|unrecognized\|invalid\/i\.test\(r\.err/.test(HELPER),
      /function resPlan|function resOf/.test(HELPER)], [true, true, true, true, true, true, true, false]);
  sc.eq('㉛ 도우미: 하던 전사 중 바꾸면 우선순위 낮춤 + 백그라운드 등급 그 자리에서 켜고 끔(우선순위 올리기는 하지 않음 — Mac 이 관리자에게만 허락)', [/renice\(settings\);/.test(HELPER), /if \(P\.nice > \(J\.nice \|\| 0\)\) \{ try \{ os\.setPriority\(J\.child\.pid, P\.nice\)/.test(HELPER),
    /if \(!!P\.bg !== !!J\.bg\) \{ bgSet\(J\.child\.pid, !!P\.bg\); J\.bg = !!P\.bg; \}/.test(HELPER)], [true, true, true]);
  sc.eq('㉛ 계기판: Mac 카드에 세 단계 세그먼트 · 저장은 Mac 마다 merge(다른 Mac 값 그대로)', [/data-act="res" data-mac="/.test(HTML), /if \(patch\.res\) next\.res = Object\.assign\(\{\}, raw\.res \|\| \{\}, patch\.res\)/.test(HTML), /saveSettings\(\{ res: \{ \[mac\]: k \} \}\)/.test(HTML)], [true, true, true]);
}
// ㉒ (P3b) 잠근 사본
{
  const r = await A.newKdf('지어낸 암호 문구');
  sc.eq('㉒ 표지 칸: 소금 · 반복 수 · iv · 잠근 표지 — 암호 · 키는 없음', [Object.keys(r.kdf).sort(), JSON.stringify(r.kdf).includes('지어낸') || JSON.stringify(r.kdf).includes(r.key)], [['c', 'it', 'iv', 's'], false]);
  sc.eq('㉒ 반복 수 60만(기기마다 한 번만 셈)', r.kdf.it, 600000);
  sc.eq('㉒ 같은 암호 문구 → 같은 키(다른 기기에서도)', await A.unlockKey('지어낸 암호 문구', r.kdf), r.key);
  sc.eq('㉒ 틀린 암호는 안 열림', await A.unlockKey('지어낸 암호 문구!', r.kdf), '');
  sc.eq('㉒ 너무 짧은 암호 문구는 정하지 않음', await A.newKdf('12345').then(() => 'ok', e => e.message), '암호 문구는 6자 이상');
  const body = '안녕하세요 목사님. 김하늘 집사입니다.\n'.repeat(50), e = await A.encText(r.key, body);
  sc.eq('㉒ 잠근 글에는 평문이 없음 · 매번 다른 iv', [Buffer.from(e.c, 'base64').toString('utf8').includes('김하늘'), e.c.includes('김하늘'), (await A.encText(r.key, body)).iv !== e.iv], [false, false, true]);
  sc.eq('㉒ 맞는 키로만 풀림', [await A.decText(r.key, e), await A.decText((await A.newKdf('다른 암호 문구')).key, e).then(() => 'opened', () => 'no')], [body, 'no']);
  sc.eq('㉒ 5시간 전사(약 9만 자)도 한 칸에 들어감', (await A.encText(r.key, '가'.repeat(90000))).c.length < A.TXT_MAX, true);
  sc.eq('㉒ 키가 바뀌면(남이 소금을 바꿈) 맞는 키로 안 봄', await A.checkKey(r.key, (await A.newKdf('지어낸 암호 문구')).kdf), false);
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8');
  sc.eq('㉒ 도우미는 계정 표지로 맞는 키인지 본 뒤에만 둠(600)', /PH\.checkKey\(k, doc\.kdf\)[\s\S]{0,120}writeJson\('key\.json', \{ k \}, true\)/.test(HELPER), true);
  sc.eq('㉒ 도우미가 계정에 올리는 txt 칸은 잠근 글(c · iv · v)뿐', /upd\(\['txt', id\], \{ c: e\.c, iv: e\.iv, v: 1 \}\)/.test(HELPER) && (HELPER.match(/\['txt'/g) || []).length === 1, true);
  sc.eq('㉒ 계기판 복사는 누른 자리에서 시작(ClipboardItem 에 약속) — 아이폰', /new ClipboardItem\(\{ 'text\/plain': p\.then/.test(HTML), true);
  sc.eq('㉒ 받기 파일 이름 = 드라이브 이름', /a\.download = fileOf\(id\)/.test(HTML) && /function fileOf\(id\) \{ return txtBase\(/.test(HTML), true);
  sc.eq('㉒ 계기판 키는 이 기기에만(계정에 쓰지 않음)', /localStorage\.setItem\(KEY_LS/.test(HTML) && !/set\(\{[^}]*\bkey\b/.test(HTML), true);
}
// ㉜ (1204 창 B-A) 지금 시작 · 기다림 까닭 · 초안 다시 안 만듦
{
  const now = Date.UTC(2026, 11, 4, 5, 0), H = 3600e3, set = { kw: ['심방'] }, HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8');
  const R = { [ID('a')]: { id: ID('a'), n: '김하늘 심방', t: now - 30 * 60e3, c: now - 30 * 60e3, d: 60 },                 // 키워드 · PLAUD 전사 기다림
    [ID('b')]: { id: ID('b'), n: '박소망 심방', t: now - 5 * H, c: now - 5 * H, d: 60 },                                 // 키워드 · 기다림 끝남
    [ID('c')]: { id: ID('c'), n: '지어낸 모임', t: now - 6 * H, c: now - 6 * H, d: 60 },                                 // 안 고름
    [ID('e')]: { id: ID('e'), n: '이하늘 심방', t: now - 7 * H, c: now - 7 * H, d: 60 },                                 // 끝남
    [ID('f')]: { id: ID('f'), n: '최소망 심방', t: now - 8 * H, c: now - 8 * H, d: 60 } };                               // 방금 실패
  const JB = { [ID('e')]: { st: 'done' }, [ID('f')]: { st: 'fail', at: now - 10 * 60e3 } };
  sc.eq('㉜ 실패 뒤 한 시간 기다림 — [지금] 누른 녹음만 건너뜀(force)', [A.claimCheck({ st: 'fail', at: now - 60e3 }, '집', now).why, A.claimCheck({ st: 'fail', at: now - 60e3 }, '집', now, true).ok, A.claimCheck({ st: 'done' }, '집', now, true).ok, A.claimCheck({ pick: 'out' }, '집', now, true).ok], ['wait', true, false, false]);
  sc.eq('㉜ 맡을 차례(누른 것 없음) — 기다림 끝난 b 만(a 는 PLAUD 기다림 · e 끝남 · f 실패 기다림 · c 안 고름)', J(A.wantNow(R, JB, set, '집', now, {})), [ID('b')]);
  const K1 = A.kickAdd({}, ID('a'), now);
  sc.eq('㉜ [지금](번호) — 그 녹음만 들고 · 먼저 맡음 · PLAUD 기다림 건너뜀', [J(Object.keys(K1)), J(A.wantNow(R, JB, set, '집', now, K1))], [[ID('a')], [ID('a'), ID('b')]]);
  const R2 = Object.assign({}, R, { [ID('g')]: { id: ID('g'), n: '', t: now - 20 * 60e3, c: now - 20 * 60e3, d: 60 } }), JB2 = Object.assign({}, JB, { [ID('g')]: { pick: 'in' } });   // g = 키워드 없이 직접 고름
  const K2 = A.kickPrune(A.kickAdd({}, '', now - 60e3), R2, JB2, set, now);
  sc.eq('㉜ [모두 지금 시작](번호 없음) — 일감을 읽은 뒤 고른 것 중 아직 시작 안 한 것 모두로 풂(직접 고름 · 실패 넣음 · 끝남 · 안 고름 뺌) → 기다림 · 실패 기다림 모두 건너뜀', [J(Object.keys(A.kickAdd({}, '', now))), J(Object.keys(K2).sort()), J(A.wantNow(R2, JB2, set, '집', now, K2).sort())], [[A.KICK_ALL], [ID('a'), ID('b'), ID('f'), ID('g')].sort(), [ID('a'), ID('b'), ID('f'), ID('g')].sort()]);
  sc.eq('㉜ 모르는 녹음 번호도 들고 있음(도우미가 계정에서 읽어 옴) · 이상한 번호는 안 듦', [J(Object.keys(A.kickAdd({}, ID('z'), now))), J(Object.keys(A.kickAdd({}, '../x', now)))], [[ID('z')], []]);
  const KP = A.kickPrune({ [ID('a')]: now - H, [ID('b')]: now, [ID('c')]: now, [ID('e')]: now, [ID('z')]: now, [ID('f')]: now - 7 * H }, R, Object.assign({}, JB, { [ID('b')]: { st: 'work', mac: '사무실', at: now } }), set, now);
  sc.eq('㉜ 내려놓기 — 맡겨짐(다른 Mac 이라도) · 끝남 · 안 고름 · 6시간 지남은 내려놓고, 아직 모르는 녹음 · 시작 전은 그대로', J(Object.keys(KP).sort()), [ID('a'), ID('z')].sort());
  sc.eq('㉜ 뺀 녹음은 내려놓음', J(Object.keys(A.kickPrune({ [ID('a')]: now }, R, { [ID('a')]: { pick: 'out' } }, set, now))), []);
  // 끝냄 — 이미 초안이 있으면 다시 만들지 않음(OpenAI 비용)
  const fin = async dr => { const S3 = { docs: { [ID('a')]: { v: Object.assign({ st: 'work', mac: '집', step: 'drive' }, dr ? { dr } : {}), ver: 1 } } };
    const io = { read: async id => ({ job: J(S3.docs[id].v), ver: S3.docs[id].ver, now: 1 }), write: async (id, patch, ver) => { if (S3.docs[id].ver !== ver) return false; S3.docs[id] = { v: Object.assign({}, S3.docs[id].v, patch), ver: ver + 1 }; return true; } };
    await A.finish(io, ID('a'), '집', true, '', { src: 'p', dr: 'wait' }); return S3.docs[ID('a')].v.dr || ''; };
  sc.eq('㉜ 전사 끝 — 초안 없음 → 저절로 wait · wait 그대로 · ok · 실패 · 만드는 중 · 보냄(sent) 은 그대로(다시 안 만듦)', [await fin(''), await fin('wait'), await fin('ok'), await fin('fail'), await fin('run'), await fin('sent')], ['wait', 'wait', 'ok', 'fail', 'run', 'sent']);
  // 기다리는 줄의 까닭 · 저절로 시작하는 때
  const on = [{ alive: true, auto: true, busy: false }], busy = [{ alive: true, auto: true, busy: true }], off = [{ alive: true, auto: false, busy: false }];
  const ww = (r, m, k) => { const x = A.waitWhy(Object.assign({ picked: true }, r), m, now, k); return x ? x.k + ':' + x.text : ''; };
  sc.eq('㉜ 까닭 — PLAUD 전사 기다림(오늘이면 시각만) · 실패 · 켜진 Mac 없음 · 앞 녹음 · 곧 · 지금 보냄',
    [ww({ wait: now + 40 * 60e3 }, on), ww({ job: 'fail', err: '전사 실패 (whisper 3)', retry: now + 50 * 60e3 }, on), ww({ job: 'fail', err: 'x', retry: now - 1 }, on), ww({}, off), ww({ wait: now + 60e3 }, []), ww({}, busy), ww({}, on), ww({ wait: now + 40 * 60e3 }, busy, true)],
    ['plaud:PLAUD 전사를 기다리는 중 — 오후 2:40에 저절로 whisper 로 시작합니다 · 바로 하려면 [지금]', 'fail:실패: 전사 실패 (whisper 3) — 오후 2:50에 저절로 다시 합니다 · 바로 하려면 [지금]', 'fail:실패: x — 곧 다시 합니다',
     'mac:켜진 Mac 이 없어 기다리는 중 — Mac 이 켜지면 저절로 시작합니다', 'mac:켜진 Mac 이 없어 기다리는 중 — Mac 이 켜지면 저절로 시작합니다', 'busy:차례를 기다리는 중 — 앞 녹음이 끝나면 저절로 시작합니다', 'soon:곧 시작합니다(3분 안) · 바로 하려면 [지금]',
     'kick:지금 시작하라고 보냈습니다 — 30초 안에 시작합니다 (앞 녹음이 끝난 뒤)']);
  sc.eq('㉜ 까닭 — 하는 중 · 끝남 · 안 고른 줄은 없음 · 다른 날이면 날짜까지', [A.waitWhy({ picked: true, job: 'work' }, on, now), A.waitWhy({ picked: true, job: 'done' }, on, now), A.waitWhy({ picked: false }, on, now), /^plaud:PLAUD 전사를 기다리는 중 — 12\. 5\. \(토\) 오전 1:30에/.test(ww({ wait: Date.UTC(2026, 11, 4, 16, 30) }, on))], [null, null, null, true]);
  const lv = A.listView({ [ID('f')]: R[ID('f')] }, { [ID('f')]: JB[ID('f')] }, set, now)[0];
  sc.eq('㉜ 계기판 줄 — 실패한 일감은 다시 할 때(retry = 실패 + 1시간)', lv.retry, now - 10 * 60e3 + H);
  sc.eq('㉜ 계기판 줄에 까닭(core waitWhy) · 지금 보내고 Mac 이 받기 전 · 바쁜 Mac 은 녹음 하는 일만(AI 초안은 아님)', /const ww = waitWhy\(r, macInfo\(\), now\(\), kickedLately\(r\.id\)\)/.test(HTML) && /busy: \/녹음 받는\|전사 중\|드라이브에 쓰는\|모델 시험\/\.test\(x\.doing\)/.test(HTML) && /c\.st === 'new' \|\| c\.st === 'run'/.test(HTML), true);
  // 도우미 — 모르는 녹음 · 모두 · 끝난 것 다시 안 읽기
  sc.eq('㉜ 도우미: 모르는 녹음이면 계정의 녹음 줄을 그 자리에서 읽음 · 모두면 기간 안 녹음 줄을 한 번 읽어 더함', /if \(arg && !\(st\.recs && st\.recs\[arg\]\)\) \{ const r = await getDoc\('rec', arg\)/.test(HELPER) && /if \(!arg\) \{ st\.jobFull = 0; await recsAdd\(settings\)/.test(HELPER), true);
  sc.eq('㉜ 도우미: 지금 요청은 그 차례 안에서 바로 맡기 · 초안도', /st\.lastJob = 0; st\.lastDraft = 0;/.test(/async function takeKick[\s\S]*?\n}\n/.exec(HELPER)[0]), true);
  sc.eq('㉜ 도우미: 끝난 것으로 기억한 녹음은 \'끝남\' 표시를 채워 넘김(맡기로 일감을 다시 읽지 않게)', /const now = serverNow\(\), J = doneMarks\(jobs\);/.test(HELPER) && /for \(const id of st\.done\) if \(!J\[id\]\) J\[id\] = \{ id, st: 'done' \}/.test(HELPER), true);
  sc.eq('㉜ 도우미: 맡기에 force(누른 녹음) · 맡으면 · 끝남 · 뺌 · 다른 Mac 이 맡음이면 내려놓음', /PH\.tryClaim\(jobIO, id, st\.mac, \{ force: id in st\.kicks \}\)/.test(HELPER) && /\['done', 'out', 'busy'\]\.includes\(c\.why\)\) delete st\.kicks\[id\]/.test(HELPER), true);
}
// ㉞ (1204 창 B-B) 읽기 줄이기 — 일감은 '바뀐 것만'(at) · 설정 3분 · 녹음 줄은 PLAUD 목록이 바뀔 때만 · 소식 5분 · 초안 3분
{
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8');
  const H = 3600e3, now = Date.UTC(2026, 11, 4, 5, 0), j = (st, x) => Object.assign({ st }, x || {});
  sc.eq('㉞ 간격 — 설정 3분 · 일감 전부 · 녹음 줄 전부는 하루 한 번 · 겹침 10분 · 꺼짐 12분', [A.SET_MS, A.JOB_FULL_MS, A.REC_FULL_MS, A.JOB_OVERLAP_MS, A.ALIVE_MS], [3 * 60e3, 24 * H, 24 * H, 10 * 60e3, 12 * 60e3]);
  // jobsApply — 바뀐 것만 합치기 · 전부 읽으면 새로
  const C0 = { a: j('done'), b: j('done'), c: { pick: 'in' } };
  let r = A.jobsApply(C0, { b: { pick: 'in' }, d: j('done') }, false);   // b = 다른 Mac 이 다시 전사(일감을 새로) · d = 새로 끝남
  sc.eq('㉞ 바뀐 것만 — 합치고 끝남 · 안 끝남을 알려 줌(다른 Mac 의 다시 전사도)', [Object.keys(r.cache).sort().join(''), r.cache.b.st, r.done, r.undone, C0.b.st], ['abcd', undefined, ['d'], ['b'], 'done']);
  r = A.jobsApply(C0, { a: j('done'), c: j('fail', { at: now }) }, true);
  sc.eq('㉞ 전부 읽음 — 기억을 새로 · 사라진 일감(b)은 안 끝남으로', [Object.keys(r.cache).sort().join(''), r.done, r.undone.sort()], ['ac', ['a'], ['b', 'c']]);
  sc.eq('㉞ 처음(기억 없음)도 됨', A.jobsApply(null, { a: j('work') }, false).undone, ['a']);
  // 실패 뒤 다시 하기는 새 쓰기 없이 기억(at)만으로 — 실패를 적을 때 at 이 새로 찍혀 '바뀐 것' 으로 한 번 읽히고, 한 시간 뒤 맡는다
  { const fr = { [ID('f')]: { id: ID('f'), n: '', t: now - 5 * H, c: now - 5 * H, d: 600, p: false } }, set = { kw: ['심방'], days: 14 };
    const mem = A.jobsApply({ [ID('f')]: { st: 'work', mac: '집', pick: 'in', at: now - 20 * 60e3 } }, { [ID('f')]: { st: 'fail', mac: '집', pick: 'in', err: '전사 실패', at: now } }, false).cache;
    sc.eq('㉞ 실패 뒤 다시 하기 — 기억한 실패(at)만으로 30분 뒤는 아직 · 61분 뒤 맡음 · 다른 Mac 도', [A.wantNow(fr, mem, set, '집', now + 30 * 60e3, {}), A.wantNow(fr, mem, set, '집', now + 61 * 60e3, {}), A.wantNow(fr, mem, set, '사무실', now + 61 * 60e3, {})], [[], [ID('f')], [ID('f')]]); }
  sc.eq('㉞ 찾는 기준 = 지난번 읽기 − 10분(처음은 0)', [A.jobSince(now), A.jobSince(0), A.jobSince(undefined)], [now - 10 * 60e3, 0, 0]);
  // recFp — 같은 목록이면 계정 녹음 줄을 다시 안 읽음
  const rows = [{ id: ID('a'), name: '지어낸 심방', t: now, c: now, d: 60, p: false }, { id: ID('b'), name: '', t: now - H, c: now - H, d: 30, p: false }];
  const fp = A.recFp(rows, 14), ch = f => A.recFp(rows.map((x, i) => i ? x : Object.assign({}, x, f)), 14);
  sc.eq('㉞ 목록 지문 — 같으면 같음 · 제목 · 길이 · PLAUD 전사 · 기간 · 줄 수가 바뀌면 다름',
    [A.recFp(rows.map(x => Object.assign({}, x)), 14) === fp, ch({ name: '고친 제목' }) === fp, ch({ d: 61 }) === fp, ch({ p: true }) === fp, A.recFp(rows, 30) === fp, A.recFp(rows.slice(1), 14) === fp],
    [true, false, false, false, false, false]);
  // 도우미 — 일감을 바꾸는 곳은 모두 at 을 파이어베이스 시계로
  const jobUpd = HELPER.match(/upd\(\['job', id\],[^\n]*/g) || [];
  sc.eq('㉞ 도우미: 일감 쓰기(upd job)는 모두 at = 파이어베이스 시계(serverAt)', jobUpd.length >= 5 && jobUpd.every(x => /serverAt: true/.test(x)), true, jobUpd.filter(x => !/serverAt: true/.test(x)));
  sc.eq('㉞ 도우미: 다시 전사 · 지우기(일감 통째로 새로)도 at · 맡기 · 새로 찍기 · 끝은 jobIO(serverAt)',
    /\{ update: \{ name: docName\('job', id\), fields: jf \}, updateTransforms: \[\{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' \}\] \}/.test(HELPER) && /upd\(\['job', id\], patch, \{ serverAt: true,/.test(HELPER) && (HELPER.match(/docName\('job', id\), fields/g) || []).length === 1, true);
  const rj = /async function readJobs\(\) \{[\s\S]*?\n\}\n/.exec(HELPER)[0];
  sc.eq('㉞ 도우미: 일감은 바뀐 것만(at >) · 하루 한 번 전부 · 새로 안 녹음만 따로 · 끝난 것 기억을 맞춤',
    /queryColl\('job', 'at', 'GREATER_THAN', new Date\(PH\.jobSince\(st\.jobSeen\)\)\)/.test(rj) && /Date\.now\(\) - st\.jobFull > JOB_FULL_MS\(\)/.test(rj) && /!st\.jobKnown\.has\(id\)/.test(rj)
    && /for \(const id of a\.undone\) \{ st\.done\.delete\(id\)/.test(rj) && /const jobs = await readJobs\(\);/.test(HELPER), true);
  sc.eq('㉞ 도우미: \'끝난 것\' 기억을 목록마다 비우지 않음 · 시각은 파이어베이스 시각 값으로 견줌', !/st\.done\.clear\(\)/.test(HELPER) && /value instanceof Date \? \{ timestampValue: value\.toISOString\(\) \}/.test(HELPER), true);
  sc.eq('㉞ 도우미: [모두 지금 시작] · 목록 새로 읽기 요청 = 일감 전부 대조', /if \(!arg\) \{ st\.jobFull = 0;/.test(HELPER) && /c\.what === 'refresh'\) \{ st\.lastList = 0; st\.recFp = ''; st\.jobFull = 0;/.test(HELPER), true);
  const rs = /async function readSettings\(fresh\) \{[\s\S]*?\n\}\n/.exec(HELPER)[0], tk = /async function tick\(\) \{[\s\S]*?\n\}\n/.exec(HELPER)[0];
  sc.eq('㉞ 도우미: 설정은 3분마다 · 요청을 처리하면 바로 · 못 읽으면 지난 것',
    /Date\.now\(\) - st\.lastSet < SET_MS\(\)\) return st\.set;/.test(rs) && /return st\.set \|\| \{\};/.test(rs) && /if \(await doCmds\(settings\)\) settings = await readSettings\(true\);/.test(tk) && !/getDoc\(\)/.test(tk), true);
  const rl = /async function refreshList\(settings\) \{[\s\S]*?\n\}\n/.exec(HELPER)[0];
  sc.eq('㉞ 도우미: PLAUD 목록이 같으면 계정 녹음 줄을 안 읽음(하루 한 번은 전부) · 목록 읽는 동안 소식을 따로 안 씀',
    /if \(st\.recs && fp === st\.recFp && Date\.now\(\) - st\.recFull < REC_FULL_MS\(\)\)/.test(rl) && rl.indexOf('fp === st.recFp') < rl.indexOf("queryColl('rec'") && !/beat\(true\)/.test(rl), true);
  sc.eq('㉞ 도우미: 소식 5분(바뀌면 바로) · 초안 3분', /const BEAT_MS = envMs\('PLAUDHUB_BEAT_MS', 5 \* 60e3\)/.test(HELPER) && /const DRAFT_MS = envMs\('PLAUDHUB_DRAFT_MS', 3 \* 60e3\)/.test(HELPER), true);
  // 계기판 — 일감 쓰기는 모두 jobAt(at = 파이어베이스 시계) · 초안을 청하면 AI Mac 에 '지금'
  const sets = HTML.match(/collection\('job'\)\.doc\([^)]*\)\.set\([^\n]*/g) || [];
  sc.eq('㉞ 계기판: 일감 쓰기는 모두 at 을 함께(jobAt)', sets.length >= 5 && sets.every(x => /\.set\(jobAt\(/.test(x)) && /function jobAt\(data\) \{ return Object\.assign\(\{\}, data, \{ at: firebase\.firestore\.FieldValue\.serverTimestamp\(\) \}\); \}/.test(HTML), true, sets);
  sc.eq('㉞ 계기판: 초안을 청하면 켜진 AI Mac 에 \'지금\'(3분 차례를 기다리지 않게)', /for \(const m of aiMacs\(\)\) if \(macView\(m, now\(\)\)\.alive\) sendCmd\(m\.id, 'kick', id, true\);/.test(HTML), true);
}
// ㉟ (1129-2) 이야기 대상 — 답 꼴과 심방 노트 규격이 같은 칸을 안다(이름은 지어낸 것)
{
  const CARE = fs.readFileSync(path.join(ROOT, 'care', 'index.html'), 'utf8'), cm = /<script id="care-core">([\s\S]*?)<\/script>/.exec(CARE);
  const cx = { console, Math, JSON, Number, Object, Set, Map, Array, String, Date, RegExp, Promise, Error, URL, Intl, encodeURIComponent, decodeURIComponent };
  vm.createContext(cx); vm.runInContext(cm[1] + '\n;this.__C = { pkValidate, pkDraft };', cx);
  const C = cx.__C;
  sc.eq('㉟ 답 꼴 — 기록마다 story_about(사람 이름 글 목록) · 언제 쓰는지 · 그분 기록은 안 만듦 · 초안 글에도 한 줄', [/"story_about":\[이야기 대상 — 사람 이름만 글\]\}\]/.test(A.AI_PACKET), /story_about\(이야기 대상\): 그 성도와 나눈 이야기가 주로 다른 분에 관한 것이면/.test(A.AI_PACKET),
    /그분 기록은 만들지 않고 person_name 에도 넣지 않는다/.test(A.AI_PACKET), /'이야기 대상: 이름' 한 줄/.test(A.AI_PACKET)], [true, true, true, true]);
  const rec = x => Object.assign({ person_name: '가온', person_confirmed: true, speaker_label: null, category: null, contact_method: '전화', depth: '얕음', summary_line: '안부', brief_note: '나래 이야기', detailed_note_markdown: '',
    priority: '일반', long_term_watch: '', information_basis: '직접', tags: [], next_questions: [], actions: [{ text: '연락', authority: 'AI 제안', owner: null, due_date: null, priority: '일반', kind: '기타', target_person: null }] }, x);
  const pk = r => ({ schema_version: 'hb-care.v1', source: { kind: 'plaud', source_id: ID('s'), source_url: null, title: '지어낸 통화', recorded_at: null, duration_ms: null },
    event: { kind: 'call', date: '2026-12-01', title: '지어낸 통화', group_summary: '', details_markdown: '', location: null }, records: [r], unknown_speakers: [], mentioned_people: ['나래'], import_notes: '' });
  sc.eq('㉟ 규격 — story_about 있음 · 없음(옛 묶음) 모두 통과 · 글 목록이 아니면 오류', [C.pkValidate(pk(rec({ story_about: ['나래'] }))).length, C.pkValidate(pk(rec({}))).length, C.pkValidate(pk(rec({ story_about: '나래' }))).length], [0, 0, 1]);
  sc.eq('㉟ 심방 노트 초안 — 이야기 대상 칸으로(이름 칸 그대로)', [C.pkDraft(pk(rec({ story_about: ['나래'] })), 'json').recs[0].form.about, C.pkDraft(pk(rec({ story_about: ['나래'] })), 'json').recs[0].form.name], ['나래', '가온']);
  const keysIn = [...new Set([...A.AI_PACKET.matchAll(/"([a-z_]+)":/g)].map(m => m[1]))].filter(k => k !== 'draft_markdown' && k !== 'packet');   // 둘은 묶음 바깥 겉꼴
  const unknown = keysIn.filter(k => { const r = rec({}), p = pk(r); if (k in p || k in r || k in p.event || k in r.actions[0]) return false; r[k] = []; return C.pkValidate(p).some(e => e.includes("'" + k + "'")); });
  sc.eq('㉟ 답 꼴에 나온 칸 이름을 심방 노트 규격이 모두 안다(모르는 칸 오류 없음)', unknown, []);
}
// ㊱ (1212) 기본 제공 지침 템플릿 — 번호 이름 · 원문 그대로 · 더하기 규칙 (1~9 까지 확인 · 10~15 는 ㊴)
{
  const T = A.GD_TEMPLATES, ids = T.map(x => x.k);
  sc.eq('㊱ 템플릿 1~9 · 이름이 번호로 시작 · 이름 20자 안 · 본문이 목적: 으로 시작 (전체 15종)', [T.length, T.slice(0, 9).every((x, i) => x.n.startsWith('0' + (i + 1) + ' ') && x.n.length <= A.GD_NAME && x.t.startsWith('목적: ') && x.t.length < A.GUIDE_MAX), new Set(ids).size], [15, true, 15]);
  sc.eq('㊱ 첫 · 끝 템플릿 이름 그대로', [T[0].n, T[8].n], ['01 심방·목양 기록', '09 선택: 베리타스 강의·교사회의']);
  const E = { gd: [] }, r = A.gdTplAdd(E, 't02', 'g_tpl0001');
  sc.eq('㊱ 더하기 — 이름 · 키워드 없음 · 본문 원문 · 목록에 들어감', [r.err, r.g.n, r.g.kw.length, r.text === T[1].t, r.list.map(g => g.id).join(',')], ['', '02 설교 LIVE 분석', 0, true, 'g_tpl0001']);
  const S2 = { gd: r.list };
  sc.eq('㊱ 이미 더한 템플릿은 added · 또 더하면 알림', [A.gdTplList(S2).filter(x => x.added).map(x => x.k).join(','), A.gdTplAdd(S2, 't02', 'g_tpl0002').err !== '', A.gdTplAdd(E, 'tXX', 'g_tpl0003').err !== ''], ['t02', true, true]);
  let cur = { gd: [] }; for (let i = 0; i < 9; i++) { const q = A.gdTplAdd(cur, T[i].k, 'g_tpl00' + (10 + i)); if (!q.err) cur = { gd: q.list }; }
  sc.eq('㊱ 아홉 개 모두 더해짐 · 연결 키워드 없으니 저절로 고르지 않음(심방 지침 그대로)', [cur.gd.length, A.guideFor({ n: '2026-12-01 지어낸 통화' }, null, cur), A.gdAsk({ n: '지어낸 통화' }, cur)], [9, 'guide', true]);
  const dup = A.gdPut({ gd: [{ id: 'g_old0001', n: '03 기도회·중보기도', kw: [] }] }, { id: 'g_tpl0099', n: '03 기도회·중보기도', kw: [] });
  sc.eq('㊱ 같은 이름의 지침이 이미 있으면 막음', dup.err !== '', true);
}
// ㊲ (1212) 키워드별 템플릿 — 설정 · 변경 · 해제 · 중복 연결 방지 · 템플릿 자동 더하기 · guideFor
{
  const T = A.GD_TEMPLATES, rec = n => ({ n });
  let st = { kw: ['심방', '설교'], kwt: ['회의'], gd: [] };
  const p1 = A.kwTplPlan(st, '설교', 'tpl:t02', 'g_kwt00001');
  sc.eq('㊲ 템플릿을 고르면 내 지침에 잠근 본문으로 더하고 키워드를 연결', [p1.err, p1.add && p1.add.id, p1.add && p1.add.text === T[1].t, p1.list.map(g => g.n + ':' + g.kw.join('/')).join('|')], ['', 'g_kwt00001', true, '02 설교 LIVE 분석:설교']);
  st = { kw: st.kw, kwt: st.kwt, gd: p1.list };
  sc.eq('㊲ 연결된 키워드 → 그 템플릿으로 · 다른 제목은 심방(기본)', [A.kwTplOf(st, '설교'), A.guideFor(rec('12-01 설교 말씀'), null, st), A.guideFor(rec('12-01 통화'), null, st), A.kwTplOf(st, '심방')], ['g_kwt00001', 'g_kwt00001', 'guide', '']);
  const p2 = A.kwTplPlan(st, '심방', 'tpl:t02', 'g_kwt00002');
  sc.eq('㊲ 이미 더한 템플릿은 또 더하지 않고 그 지침에 이어 연결', [p2.err, p2.add, p2.gid, p2.list.length, p2.list[0].kw.join('/')], ['', null, 'g_kwt00001', 1, '설교/심방']);
  const p3 = A.kwTplPlan({ gd: p2.list }, '설교', 'tpl:t05', 'g_kwt00003'), s3 = { gd: p3.list };
  sc.eq('㊲ 키워드를 다른 템플릿으로 바꾸면 이전 지침에서는 빠짐(한 키워드는 한 지침에만)', [p3.list.map(g => g.n.slice(0, 2) + ':' + g.kw.join('/')).join('|'), A.guideFor(rec('설교 12-01'), null, s3), A.guideFor(rec('심방 12-01'), null, s3)], ['02:심방|05:설교', 'g_kwt00003', 'g_kwt00001']);
  const p4 = A.kwTplPlan(s3, '설교', '', ''), p5 = A.kwTplPlan(s3, '설교', 'guide', '');
  sc.eq('㊲ 해제(빈 값 · 기본) → 연결 없음 · 심방 지침 · 지침 본문은 목록에 그대로', [A.guideFor(rec('설교 12-01'), null, { gd: p4.list }), p4.list.length, A.kwTplOf({ gd: p5.list }, '설교')], ['guide', 2, '']);
  sc.eq('㊲ 대소문자 · 없는 템플릿 · 없는 지침', [A.kwTplOf({ gd: [{ id: 'g_kwt00001', n: 'x', kw: ['Bible'] }] }, 'bible'), A.kwTplPlan(st, '설교', 'tpl:t99', 'g_kwt00009').err !== '', A.kwTplPlan(st, '설교', 'g_nope0001', '').err !== ''], ['g_kwt00001', true, true]);
  const q = A.gdPut({ gd: [{ id: 'g_kwt00001', n: 'A', kw: ['설교', '통화'] }] }, { id: 'g_kwt00002', n: 'B', kw: ['설교'] });
  sc.eq('㊲ 지침 고치기에서 같은 키워드를 걸면 다른 지침에서 빠짐', q.list.map(g => g.n + ':' + g.kw.join('/')).join('|'), 'A:통화|B:설교');
}
// ㊳ (1212) 비심방 답 꼴 — 템플릿 02~09 에서 온 지침 = 요약 글만 · 01 · 기본 · 직접 만든 지침 = 심방 꼴 그대로 · 시트 대기함 제외
{
  const T = A.GD_TEMPLATES, meta = { id: ID('a'), n: '2026-12-01 지어낸 모임', t: 1764547200, d: 600 };
  sc.eq('㊳ 02~09 본문 = 비심방 · 01 · 기본(빈 글) · 직접 쓴 글 = 심방', [T.slice(1).every(x => A.guideKind(x.t) === 'plain'), A.guideKind(T[0].t), A.guideKind(''), A.guideKind('내가 쓴 지침\n목적: 다름')], [true, 'care', 'care', 'care']);
  sc.eq('㊳ 앞 빈 줄 · 끝 공백이 있어도 알아봄 · 첫 줄을 고치면 심방으로 돌아감', [A.guideKind('\n  ' + T[1].t + '  \n'), A.guideKind(T[1].t.replace('목적:', '목표:'))], ['plain', 'care']);
  const sp = A.aiSystem(T[2].t), sc1 = A.aiSystem(T[0].t), sb = A.aiSystem('');
  sc.eq('㊳ 시스템 글: 비심방은 요약 꼴만(packet · hb-care 없음) · 심방 · 기본은 AI_PACKET', [sp.endsWith(A.AI_PLAIN), /hb-care\.v1|person_name|records/.test(sp.slice(T[2].t.length)) , sc1.endsWith(A.AI_PACKET), sb.endsWith(A.AI_PACKET)], [true, false, true, true]);
  const ok = A.aiParse(JSON.stringify({ draft_markdown: '## 요약\n지어낸 내용', packet: { x: 1 } }), meta, true);
  sc.eq('㊳ 비심방 답 읽기 — md 만 · packet null · kind plain', [ok.ok, ok.md, ok.packet, ok.kind], [true, '## 요약\n지어낸 내용', null, 'plain']);
  sc.eq('㊳ 비심방 답: draft_markdown 없음 · JSON 아님 → 실패 · 심방 읽기는 그대로(packet 없으면 실패)', [A.aiParse('{"a":1}', meta, true).ok, A.aiParse('죄송합니다', meta, true).ok, A.aiParse('{"draft_markdown":"x"}', meta).ok], [false, false, false]);
  sc.eq('㊳ 가벼운 검사 — 빈 글 · 공백뿐 · 너무 긴 글만 걸림', [A.plainCheck('요약').length, A.plainCheck('  \n').length, A.plainCheck('').length, A.plainCheck('가'.repeat(A.PLAIN_MAX + 1)).length, A.plainCheck('가'.repeat(A.PLAIN_MAX)).length], [0, 1, 1, 1, 0]);
  const m1 = A.aiMessages(meta, '지어낸 전사', T[1].t, { md: '앞 초안', packet: null }, '둘째 줄 짧게');
  sc.eq('㊳ 다시 만들기(비심방) — 앞 초안은 draft_markdown 만 돌려줌', [JSON.parse(m1[2].content), m1[0].content.endsWith(A.AI_PLAIN)], [{ draft_markdown: '앞 초안' }, true]);
  sc.eq('㊳ 다시 시도 글: 비심방은 심방 노트 말 없이', [A.aiRetry([], 'x', ['a'], true)[1].content.includes('심방 노트'), A.aiRetry([], 'x', ['a'])[1].content.includes('심방 노트')], [false, true]);
  const HELPER = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8'), dO = /async function draftOne[\s\S]*?\n}\n/.exec(HELPER)[0];
  sc.eq('㊳ 도우미: 비심방이면 심방 규격(pkValidate · 불러오기)을 안 쓰고 plainCheck · kind 를 잠근 초안에 적음', [/const plain = PH\.guideKind\(guide\) === 'plain'/.test(dO), /plain \? null : st\.CARE/.test(dO), /plain \? PH\.plainCheck\(p\.md\) : care\.pkValidate\(p\.packet\)/.test(dO), /kind: plain \? 'plain' : 'care'/.test(dO)], [true, true, true, true]);
  const dA = /async function drApprove[\s\S]*?\n}\n/.exec(HTML)[0];
  sc.eq('㊳ 계기판: 비심방 초안은 승인 단추 없음 · 승인 함수도 시트 앞에서 막음 · 이유 글', [/D\.kind !== 'plain' \? '<button class="btn" data-act="drok"/.test(HTML), dA.indexOf("D.kind === 'plain'") > 0 && dA.indexOf("D.kind === 'plain'") < dA.indexOf('gToken()'), /심방 기록이 아닌 요약\(템플릿 답 꼴\)이라 심방 노트 대기함에는 보내지 않습니다/.test(HTML)], [true, true, true]);
  sc.eq('㊳ 도우미 판 · 계기판이 아는 최신 판 함께 올림(h. 27-0102-1)', A.HELPER_LATEST, 'h. 27-0102-1');
}
// ㊴ (1212) 템플릿 10~15 — 15종 · 이름 번호 · 10~15 도 비심방 · '[목적]' 첫 줄 표지 · 직접 쓴 지침은 그대로 심방
{
  const T = A.GD_TEMPLATES;
  sc.eq('㊴ 템플릿 15종 · 번호 이름 · 이름 20자 안 · 열쇠 t01~t15 · 서로 다른 표지', [T.length, T.every((x, i) => x.n.startsWith(String(i + 1).padStart(2, '0') + ' ') && x.n.length <= A.GD_NAME && x.k === 't' + String(i + 1).padStart(2, '0') && x.t.length < A.GUIDE_MAX), new Set(T.map(x => x.n)).size], [15, true, 15]);
  sc.eq('㊴ 10~15 이름 · 본문 시작', [T.slice(9).map(x => x.n).join('|'), T.slice(9).every(x => x.t.startsWith('[목적]\n') && x.t.includes('\n[원칙]\n') && x.t.includes('\n[출력]\n'))],
    ['10 답사·현장 확인|11 셀심방·셀모임|12 모임·교제·비전 나눔|13 기도사역·운영 관리|14 업체리서치·문의|15 간증·신앙 고백', true]);
  sc.eq('㊴ 02~15 본문 = 비심방 · 01 = 심방', [T.slice(1).every(x => A.guideKind(x.t) === 'plain'), A.guideKind(T[0].t)], [true, 'care']);
  sc.eq('㊴ 10~15 는 표지가 서로 달라 한 개씩만 알아봄 · 직접 쓴 [목적] 지침 · 목적 문장을 고친 것은 심방', [A.guideKind('[목적]\n내가 쓴 다른 목적\n[출력]\n1. x'), A.guideKind(T[10].t.replace('셀심방과', '셀 심방과')), A.guideKind('\n' + T[12].t + '\n'), A.guideKind('[목적]')], ['care', 'care', 'plain', 'care']);
  const s10 = A.aiSystem(T[13].t);
  sc.eq('㊴ 10~15 시스템 글은 요약 꼴만(심방 규격 없음)', [s10.endsWith(A.AI_PLAIN), /hb-care\.v1|person_name/.test(s10.slice(T[13].t.length))], [true, false]);
  let cur = { gd: [] }; for (let i = 0; i < 12; i++) { const q = A.gdTplAdd(cur, T[3 + i].k, 'g_tpl1' + String(i).padStart(3, '0')); if (!q.err) cur = { gd: q.list }; }
  sc.eq('㊴ 지침 상한(12개) — 템플릿 12개를 더하면 거기서 막힘', [cur.gd.length, A.gdTplAdd(cur, 't15', 'g_tpl2000').err !== ''], [12, true]);
}
// ㊵ (1212) 전사까지만 키워드에도 템플릿 연결(같은 gd) · 두 진영 이동 kwMove — HB 가 누를 때만, 연결 유지
{
  const T = A.GD_TEMPLATES, rec = n => ({ n });
  const st0 = { kw: ['심방'], kwt: ['회의', '셀모임', '답사'], gd: [] };
  const p1 = A.kwTplPlan(st0, '답사', 'tpl:t10', 'g_mv000001'), st1 = Object.assign({}, st0, { gd: p1.list });
  sc.eq('㊵ 전사까지만 키워드 템플릿 연결 · 수동 초안 지침으로 쓰임 · 키워드가 전사까지만에 남음', [p1.err, p1.add && p1.add.text === T[9].t, A.kwTplOf(st1, '답사'), A.guideFor(rec('12-01 답사 다녀옴'), null, st1), 1, A.kwWhich('12-01 답사', st1.kw, st1.kwt).d], ['', true, 'g_mv000001', 'g_mv000001', 1, false]);
  const p2 = A.kwTplPlan(st1, '답사', 'tpl:t14', 'g_mv000002'), st2 = Object.assign({}, st1, { gd: p2.list }), p3 = A.kwTplPlan(st2, '답사', '', '');
  sc.eq('㊵ 변경(다른 지침으로 · 한 키워드는 한 지침에만) · 해제(심방 기본)', [A.kwTplOf(st2, '답사'), p2.list.map(g => g.kw.join('/')).join('|'), A.guideFor(rec('답사'), null, { gd: p3.list }), A.kwTplOf({ gd: p3.list }, '답사')], ['g_mv000002', '|답사', 'guide', '']);
  // 이동
  const m1 = A.kwMove(st1, 'kwt', '답사');
  sc.eq('㊵ 전사까지만 → 초안까지(맨 뒤에 붙음 · 원래 쪽에서 빠짐)', [m1.err, m1.kw.join(','), m1.kwt.join(',')], ['', '심방,답사', '회의,셀모임']);
  const st3 = Object.assign({}, st1, { kw: m1.kw, kwt: m1.kwt });
  sc.eq('㊵ 이동해도 템플릿 연결 그대로 · 이제 초안까지로 걸림 · 템플릿으로 초안', [A.kwTplOf(st3, '답사'), A.kwWhich('답사 12-01', st3.kw, st3.kwt).d, A.guideFor(rec('답사 12-01'), null, st3), JSON.stringify(st3.gd) === JSON.stringify(st1.gd)], ['g_mv000001', true, 'g_mv000001', true]);
  const m2 = A.kwMove(st3, 'kw', '답사');
  sc.eq('㊵ 초안까지 → 전사까지만(되돌림) · 대소문자 무시 · 연결 유지', [m2.err, m2.kw.join(','), m2.kwt.join(','), A.kwMove({ kw: ['Bible'], kwt: [] }, 'kw', 'bible').kwt.join(','), A.kwTplOf(Object.assign({}, st3, { kw: m2.kw, kwt: m2.kwt }), '답사')], ['', '심방', '회의,셀모임,답사', 'Bible', 'g_mv000001']);
  const dup = A.kwMove({ kw: ['심방', '회의'], kwt: ['회의'] }, 'kwt', '회의');
  sc.eq('㊵ 겹친 말은 읽을 때 이미 초안까지가 이김(settingsOf) → 전사까지만 쪽 단추는 오류 · 두 목록 그대로', [dup.err !== '', dup.kw.join(','), dup.kwt.join(',')], [true, '심방,회의', '']);
  const none = A.kwMove(st1, 'kw', '없는말'), full = A.kwMove({ kw: ['가'], kwt: Array.from({ length: A.KW_MAX }, (_, i) => 'k' + i) }, 'kw', '가'), fullBack = A.kwMove({ kw: Array.from({ length: A.KW_MAX }, (_, i) => 'k' + i), kwt: ['가'] }, 'kwt', '가');
  sc.eq('㊵ 없는 말 · 반대쪽이 한도(KW_MAX)면 오류 · 바꾸지 않음', [none.err !== '', full.err !== '', full.kw.join(','), full.kwt.length, fullBack.err !== '', fullBack.kwt.join(',')], [true, true, '가', A.KW_MAX, true, '가']);
  sc.eq('㊵ 기본값은 그대로 — 전사까지만 항목을 저절로 옮기지 않음(설정 읽기)', [A.settingsOf({ kwt: ['회의', '답사'] }).kwt.join(','), A.settingsOf({ kwt: ['회의', '답사'] }).kw.join(',') === A.DEFAULT_KW.join(',')], ['회의,답사', true]);
}
// ㊶ (1212 Codex 리뷰) 줄 세우기 chainBy — ① 템플릿 저장 연속 선택이 둘 다 남음 ② 녹음별 알림 차례(new → wait → get)
{
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // ① 저장 흉내 — 계획은 줄 안에서 '그때 최신' 설정으로(옛 목록에서 출발하면 앞 것이 사라짐)
  const mk = chain => { const S = { settings: { kw: ['심방'], kwt: ['답사', '회의'], gd: [] } }, Q = {};
    const set = (w, tgt, id) => { const run = async () => { const r = A.kwTplPlan(S.settings, w, tgt, id); await sleep(r.add ? 30 : 5); S.settings = Object.assign({}, S.settings, { gd: r.list }); };
      return chain ? A.chainBy(Q, 'tpl', run) : run(); };
    return { S, set }; };
  const bad = mk(false); await Promise.all([bad.set('답사', 'tpl:t10', 'g_q0000001'), bad.set('회의', 'tpl:t11', 'g_q0000002')]);
  const good = mk(true); await Promise.all([good.set('답사', 'tpl:t10', 'g_q0000001'), good.set('회의', 'tpl:t11', 'g_q0000002')]);
  const kws = st => ['답사', '회의'].map(w => A.kwTplOf(st, w)).join(',');
  sc.eq('㊶ 줄 없이 겹치면 앞 설정이 사라짐(문제 재현) · 줄 세우면 둘 다 남음', [kws(bad.S.settings), kws(good.S.settings), good.S.settings.gd.length], [',g_q0000002', 'g_q0000001,g_q0000002', 2]);
  // 앞 일이 실패해도 다음은 돌고, 끝나면 줄 맵이 비워짐
  const Q = {}, got = []; const p1 = A.chainBy(Q, 'a', async () => { await sleep(10); throw new Error('x'); }); const p2 = A.chainBy(Q, 'a', async () => { got.push('b'); return 7; });
  const r1 = await p1.catch(e => e.message), r2 = await p2; await sleep(5);
  sc.eq('㊶ 앞 일이 실패해도 다음이 돔 · 끝나면 맵이 빔', [r1, r2, got.join(), Object.keys(Q).length], ['x', 7, 'b', 0]);
  // ② 알림 — 새 녹음 전송이 느려도 같은 녹음의 대기 · 전사 중은 그 뒤에, 다른 녹음은 안 기다림
  const out = [], Q2 = {}, send = (k, id, ms) => A.chainBy(Q2, id, async () => { await sleep(ms); out.push(k + ':' + id); });
  await Promise.all([send('new', 'r1', 40), send('wait', 'r1', 1), send('get', 'r1', 1), send('get', 'r2', 1)]);
  sc.eq('㊶ 같은 녹음은 new → wait → get 차례 · 다른 녹음은 먼저 갈 수 있음', [out.filter(x => /r1/.test(x)).join(), out.indexOf('get:r2') < out.indexOf('new:r1')], ['new:r1,wait:r1,get:r1', true]);
  const hp = require('fs').readFileSync(require('path').join(__dirname, '..', 'plaudhub', 'helper.mjs'), 'utf8'), ix = require('fs').readFileSync(require('path').join(__dirname, '..', 'plaudhub', 'index.html'), 'utf8');
  sc.eq('㊶ 배선 — 도우미 pushSend 가 녹음별 줄 · 계기판 kwTplSet 이 줄 · 도우미 판 올림', [/PH\.chainBy\(pushQ, id,/.test(hp), /Promise\.resolve\(p\)\.then/.test(hp), /chainBy\(KWQ, 'tpl'/.test(ix), /HELPER_VERSION = 'h\. 27-0102-1'/.test(hp) && /HELPER_LATEST = 'h\. 27-0102-1'/.test(ix)], [true, false, true, true]);
}

// ㊷ (1220) 전사 모델 업그레이드 — BuzzASR · Qwen3 추가 · 키워드별 모델(km) · Qwen 도우미 경로/폴백
{
  const buzz = A.modelOf('buzzasr-korean-q8_0'), qwen = A.modelOf('qwen3-asr-1.7b');
  sc.eq('㊷ 모델 5종 · 기본값은 그대로 터보', [A.MODELS.length, A.DEFAULT_MODEL, A.settingsOf({}).model], [5, 'large-v3-turbo-q5_0', 'large-v3-turbo-q5_0']);
  sc.eq('㊷ BuzzASR 주소는 제 파일 주소 · 나머지는 whisper.cpp 주소', [A.modelUrl(buzz), A.modelUrl(A.modelOf('large-v3-q5_0'))],
    ['https://huggingface.co/wavu/buzzasr-korean-ggml/resolve/main/ggml-buzzasr-korean-q8_0.bin', 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-q5_0.bin']);
  sc.eq('㊷ Qwen3 는 whisper 파일이 아님(engine qwen · 주소 없음)', [A.isQwen(qwen), A.isQwen(buzz), qwen.file || '', A.modelUrl(qwen)], [true, false, '', '']);
  const st = { kw: ['심방'], kwt: ['회의', '교역자 회의'], model: 'buzzasr-korean-q8_0', km: { '회의': 'qwen3-asr-1.7b', '교역자 회의': 'large-v3-q5_0', '없는모델': 'tiny', '': 'medium-q5_0' } };
  sc.eq('㊷ km 다듬기 — 모르는 모델 · 빈 키워드는 뺌', J(A.kmOf(st)), { '회의': 'qwen3-asr-1.7b', '교역자 회의': 'large-v3-q5_0' });
  sc.eq('㊷ 제목 → 모델: 키워드 걸리면 그 모델 · 긴 키워드 우선 · 안 걸리면 기본',
    [A.modelFor('12-20 교역자 회의', st), A.modelFor('주간 회의', st), A.modelFor('김하늘 심방', st), A.modelFor('', st)],
    ['large-v3-q5_0', 'qwen3-asr-1.7b', 'buzzasr-korean-q8_0', 'buzzasr-korean-q8_0']);
  sc.eq('㊷ 대소문자 안 가림', A.modelFor('QWEN 회의', { model: 'medium-q5_0', km: { qwen: 'qwen3-asr-1.7b' } }), 'qwen3-asr-1.7b');
  const set1 = A.kmSet(st, '회의', ''), set2 = A.kmSet(st, '답사', 'qwen3-asr-1.7b'), set3 = A.kmSet(st, '답사', 'tiny');
  sc.eq('㊷ kmSet — 풀기 · 정하기 · 모르는 모델은 오류', [set1.km['회의'] || '', set2.km['답사'], set3.err !== '', set3.km['답사'] || ''], ['', 'qwen3-asr-1.7b', true, '']);
  sc.eq('㊷ 키워드 이동해도 km 그대로 · 삭제하면 풀림(계기판 배선)', (() => { const ix = fs.readFileSync(path.join(ROOT, 'plaudhub', 'index.html'), 'utf8');
    return [/data-kwmdl/.test(ix), /kmSet\(S\.settings, d\.w, ''\)/.test(ix), /saveSettings\(\{ km: r\.km \}\)/.test(ix)]; })(), [true, true, true]);
  sc.eq('㊷ 기본·키워드 연결 모델은 못 지움', [A.canRemoveModel('qwen3-asr-1.7b', st), A.canRemoveModel('buzzasr-korean-q8_0', st), A.canRemoveModel('medium-q5_0', st)], [false, false, true]);
  sc.eq('㊷ Qwen3 준비 줄은 쓸 때만 보임', [A.macView({ at: 1e12, ready: {} }, 1e12, st).ready.some(r => r.k === 'qwen'),
    A.macView({ at: 1e12, ready: {} }, 1e12, { model: 'medium-q5_0' }).ready.some(r => r.k === 'qwen'),
    A.qwenUsed({ model: 'qwen3-asr-1.7b' }), A.qwenUsed({})], [true, false, true, false]);
  sc.eq('㊷ Qwen 명령 꼴(PIPE 표) · 설치 요청 이름', [J(A.pipeArgv('qwen', { py: '/x/python', repo: qwen.repo, wav: '/x/a.wav', out: '/x/o' })),
    A.CMD_WHAT.includes('qwen'), A.cmdFor({ mac: '집', what: 'qwen', st: 'new', at: 1 }, '집', 2)],
    [['/x/python', '-m', 'mlx_audio.stt.generate', '--model', 'mlx-community/Qwen3-ASR-1.7B-8bit', '--audio', '/x/a.wav', '--language', 'ko', '--output-path', '/x/o', '--format', 'txt'], true, true]);
  sc.eq('㊷ 머리말에 실제 쓴 엔진 표기', [/전사: Qwen3-ASR qwen3-asr-1\.7b/.test(A.txtOf({ id: ID('a'), n: '회의', t: 0, d: 60, model: 'qwen3-asr-1.7b', mac: '집', at: 0, src: 'w' }, '글')),
    /전사: whisper\.cpp buzzasr-korean-q8_0/.test(A.txtOf({ id: ID('a'), n: '심방', t: 0, d: 60, model: 'buzzasr-korean-q8_0', mac: '집', at: 0, src: 'w' }, '글'))], [true, true]);
  const hp = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8');
  sc.eq('㊷ 도우미 배선 — 제목으로 모델 결정 · Qwen 실패/미설치 폴백 · 설치(venv+mlx-audio+모델 받기) · 전사 힘 유지',
    [/PH\.modelFor\(rec\.n, settings\)/.test(hp), /Qwen3 실패 — 기본 모델로 다시/.test(hp), /키워드 모델 미설치 — 기본 모델로/.test(hp),
     /installQwen/.test(hp) && /mlx-audio/.test(hp) && /snapshot_download/.test(hp) && /HF_HOME: QWEN_HF\(\)/.test(hp),
     /runP\('qwen'[\s\S]{0,200}nice: P\.nice, bg: P\.bg/.test(hp), /J\.usedModel/.test(hp)], [true, true, true, true, true, true]);
}
// ㊹ (1223) 회의록(meet)으로 보내기 — 묶음 꼴 · 비심방만 · 잠그지 않은 글이 plaud 칸에 안 들어감
{
  const ix = fs.readFileSync(path.join(ROOT, 'plaudhub', 'index.html'), 'utf8'), id = ID('c'), k = A.meetPacket(id, { n: '2030-01-02 10:00 봄 소풍 회의', t: Date.UTC(2030, 0, 2, 1), d: 1800 }, '  # 요약\n내용  '), o = JSON.parse(k.j);
  sc.eq('㊹ 묶음: 꼴 · 제목(날짜 뗌) · 한국 시각 · 길이 · 글 그대로', [k.ok, k.v, o.schema_version, o.source.title, /^2030-01-02T10:00/.test(o.source.recorded_at), o.source.duration_ms, o.source.source_id === id, o.draft_markdown], [true, 'hb-meet.v1', 'hb-meet.v1', '봄 소풍 회의', true, 1800000, true, '# 요약\n내용']);
  sc.eq('㊹ 빈 글 · 너무 긴 글은 안 보냄 · 제목이 없어도 됨', [A.meetPacket(id, {}, '  ').ok, A.meetPacket(id, {}, '가'.repeat(400000)).ok, JSON.parse(A.meetPacket(id, {}, 'x').j).source.title], [false, false, '제목 없는 회의']);
  const f = ix.slice(ix.indexOf('async function drMeet'), ix.indexOf('// 지침 — 계정에는 잠가서. 기본'));
  sc.eq('㊹ 배선: 모든 초안에 회의록·노트앱 단추 · 회의록 받는 칸에만 글 · 일감 칸에는 상태만 · 심방 알림 안 보냄', [/drmeet/.test(ix) && /drnote/.test(ix), /collection\('meet'\)\.doc\(FB\.user\.uid\)\.collection\('in'\)\.doc\(String\(id\)\.replace\(\/\[\^A-Za-z0-9_\]\/g, '_'\)\.slice\(0, 64\)\)\.set\(\{ v: k\.v, j: k\.j, at:/.test(f), /jobAt\(\{ dr: 'sent' \}\)/.test(f), /pushSend/.test(f)], [true, true, true, false]);
}
// ㊸ (1221) Codex 리뷰 3건 — Qwen 폴백이 실제로 기본 모델 재호출 · km 삭제가 merge 에 안 되살아남 · 설치 명령 표시=실행
{
  const hp = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8');
  const ix = fs.readFileSync(path.join(ROOT, 'plaudhub', 'index.html'), 'utf8');
  sc.eq('㊸ Qwen 실패 시 기본 모델로 다시 부름(whisper 경로로 그냥 내려가지 않음)',
    /Qwen3 실패 — 기본 모델로 다시[\s\S]{0,160}return stt\(J, fb, wav, outBase, secs\)/.test(hp), true);
  sc.eq('㊸ km 저장은 update 로 통째 교체(지운 연결이 merge 로 되살아나지 않음)',
    /if \(patch\.km\) await base\(\)\.update\(patch\)/.test(ix), true);
  sc.eq('㊸ Qwen 설치 명령 표시가 실제 실행과 같음(-U · snapshot_download)',
    [A.INSTALLS.qwen.argv.includes('-U'), A.INSTALLS.qwen.argv.some(a => /snapshot_download/.test(a))], [true, true]);
}
// ㊺ (1228-P) 녹음 태그 — 다듬기 · 붙이기/떼기 · 전체 목록 · 거르기 · 규칙 · 도우미가 tg 를 안 건드림 · 화면 배선
{
  const ix = fs.readFileSync(path.join(ROOT, 'plaudhub', 'index.html'), 'utf8'), hp = fs.readFileSync(path.join(ROOT, 'plaudhub', 'helper.mjs'), 'utf8');
  sc.eq('㊺ 다듬기: 공백 · # 걷기 · 대소문자 무시 중복 · 문자 아닌 것 버림 · 20자 · 8개', [A.tagClean(['  심방 ', '#긴급', '심방', 'ABC', 'abc', '', 5, null, '가'.repeat(30)]),
    A.tagClean(Array.from({ length: 12 }, (_, i) => 't' + i)).length, A.tagClean('x'), A.tagClean(['가'.repeat(30)])[0].length], [['심방', '긴급', 'ABC', '가'.repeat(20)], 8, [], 20]);
  sc.eq('㊺ 붙이기: 빈 이름 · 이미 붙음(대소문자 무시) · 8개 넘음은 거절하고 목록 그대로', [A.tagAdd(['a'], ' ').err, A.tagAdd(['Ab'], 'aB').err, A.tagAdd(Array.from({ length: 8 }, (_, i) => 't' + i), 'z').err, A.tagAdd(['a'], '#b')],
    ['empty', 'dup', 'full', { list: ['a', 'b'], err: '' }]);
  sc.eq('㊺ 떼기: 대소문자 무시 · 없는 이름은 그대로', [A.tagDel(['Ab', 'c'], 'aB'), A.tagDel(['c'], 'zz')], [['c'], ['c']]);
  const rows = [{ id: 1, tg: ['심방', '긴급'] }, { id: 2, tg: ['심방'] }, { id: 3, tg: ['회의'] }, { id: 4 }, { id: 5, tg: ['SOS', 'sos'] }];
  sc.eq('㊺ 전체 목록: 개수 많은 순 → 이름 순 · 같은 이름은 한 줄', A.tagsAll(rows), [{ n: '심방', c: 2 }, { n: '긴급', c: 1 }, { n: '회의', c: 1 }, { n: 'SOS', c: 1 }].sort((a, b) => b.c - a.c || a.n.localeCompare(b.n, 'ko')));
  sc.eq('㊺ 거르기: 비면 전부 · 이름으로 · 없는 이름이면 필터가 저절로 풀림(tagKeep)', [A.tagFilter(rows, '').length, A.tagFilter(rows, '심방').map(r => r.id), A.tagFilter(rows, 'sos').map(r => r.id), A.tagKeep('심방', rows), A.tagKeep('없음', rows)],
    [5, [1, 2], [5], '심방', '']);
  sc.eq('㊺ 목록 줄에 tg 가 다듬어져 실림', A.listView({ [ID('a')]: { id: ID('a'), n: '심방', t: Date.UTC(2026, 11, 28), c: Date.UTC(2026, 11, 28), d: 60, tg: [' 심방 ', '심방'] } }, {}, { kw: [], days: 14 }, Date.UTC(2026, 11, 28, 3))[0].tg, ['심방']);
  const rules = fs.readFileSync(path.join(__dirname, 'rules', 'plaud.rules'), 'utf8');
  sc.eq('㊺ 규칙: rec 허용 칸에 tg · 목록 · 8개 상한', [/match \/rec\/\{id\}[\s\S]*?hasOnly\(\['n', 't', 'c', 'd', 'p', 'tg'\]\)/.test(rules), /d\(\)\.tg is list && d\(\)\.tg\.size\(\) <= 8/.test(rules), A.TAG_MAX], [true, true, 8]);
  sc.eq('㊺ 도우미는 rec 를 updateMask 로 n t c d p 만 씀 — tg 를 건드리지 않음(recPlan 은 tg 가 달라도 다시 쓰지 않음)',
    [/upd\(\['rec', x\.id\], x\.v\)/.test(hp), /tg/.test((/function recPlan[\s\S]*?\n}\n/.exec(ix) || [''])[0])], [true, false]);
  sc.eq('㊺ 도우미 판 · HELPER_LATEST 그대로', [/HELPER_VERSION = 'h\. 27-0102-1'/.test(hp), A.HELPER_LATEST], [true, 'h. 27-0102-1']);
  sc.eq('㊺ 화면 배선: 탭 아래 칩 줄(같은 칩 다시 누르면 풀림) · ⋯ 에 태그 · 저장은 tg 한 칸 update · 실패하면 되돌림 · 떼기는 되돌리기 토스트 · 탭을 바꿔도 필터 유지(S.tab 만 바뀜)',
    [/class="tagbar tabs"/.test(ix), /case 'tagf': S\.tagF = tagName\(S\.tagF\)\.toLowerCase\(\) === tagName\(d\.t\)\.toLowerCase\(\) \? ''/.test(ix), /태그 붙이기 · 떼기/.test(ix),
     /collection\('rec'\)\.doc\(id\)\.update\(\{ tg: list \}\)/.test(ix), /catch \(e\) \{ const c = S\.recs\[id\]; if \(c\) c\.tg = prev/.test(ix), /toast\("'" \+ d\.t \+ "' 태그를 뗐습니다", \(\) => tgSet\(d\.id, prev\)\)/.test(ix),
     /case 'tab': S\.tab = d\.k; uiSave\(\)/.test(ix) && !/case 'tab':[^\n]*tagF/.test(ix)], [true, true, true, true, true, true, true]);
  sc.eq('㊺ 창 닫기 세 가지(우상단 × · 헤더 끌어내리기 · 왼쪽 가장자리 밀기)는 기존 openPane/paneGest 를 그대로 씀 · 태그 창도 같은 판', [/function paneGest/.test(ix), /openPane\(\{ kind: 'tags'/.test(ix), /data-act="closepane" aria-label="닫기"/.test(ix)], [true, true, true]);
  sc.eq('㊺ 탭 줄: 일곱 칸 격자 · 가로 스크롤 없음(overflow-x 없음) · 칩 줄만 가로 스크롤', [/\.seg\.tabs\{display:grid;grid-template-columns:repeat\(7,minmax\(0,1fr\)\)/.test(ix), /\.seg\.tabs\{[^}]*overflow-x/.test(ix), /\.tagbar\{[^}]*overflow-x:auto/.test(ix)], [true, false, true]);
  sc.eq('㊺ 버전 두 곳 같음 v. 27-0102-1', [/<!-- PLAUDHUB v\. 27-0102-1 -->/.test(ix.split('\n').slice(0, 3).join('\n')), A.APP_VERSION], [true, 'v. 27-0102-1']);
  // 0102-P (HB 1/2): 녹음 줄의 초안 기다림 · 만드는 중은 '초안…' 으로 줄이지 않고 core drLabel 글 그대로 · 좁은 폰에서 줄을 넘겨도 겹치지 않음
  sc.eq('0102-P 초안 상태 글 그대로(drLabel) · \'초안…\' 없음 · 좁은 화면 줄 넘김 · 폰은 길이 칸을 당김',
    [[A.drLabel('wait'), A.drLabel('run')], /'초안…'|>초안…</.test(ix), /drg \? '<span class="lnk dim dr drs">' \+ esc\(drLabel\(r\.dr\) \+ drProg\(r\.dr, r\.dra, now\(\)\)\) \+ '<\/span>'/.test(ix),
     /@media \(max-width:640px\)\{ \.rec\.wr\{flex-wrap:wrap[^}]*\}[^\n]*\.rec\.wr \.right\{[^}]*flex-wrap:wrap/.test(ix), /\.rec\.wr\.drg \.right \.lw\{padding-left:0/.test(ix)],
    [['초안 기다림', '초안 만드는 중'], false, true, true, true]);
  sc.eq('0102-P 초안 진행 — 기다림은 분째 · 만드는 중은 어림 %(95% 상한)', [A.drProg('wait', 0, 30e3), A.drProg('wait', 0, 185e3), A.drProg('run', 0, 60e3), A.drProg('run', 0, 600e3), A.drProg('ok', 0, 60e3)], [' · 방금', ' · 3분째', ' · 50%쯤', ' · 95%쯤', '']);
}

// 1229-K: 고친 정리본을 실제 회의록 읽기와 노트앱 받는함 형식으로 확인한다.
{
  const id = 'kakao_0123456789abcdef', draft = A.kakaoDraft({
    title:' 봄 소풍 ', date:'4/5', year:'2026', people:'가온, 나래', time:'09:30',
    summary:['시간과 장소를 확인함', 1, ''], decisions:['공원에서 만나기'],
    todos:[{text:'장소 예약', who:'가온', due:'04/03'}, {text:'안내 발송', done:true}],
    raw:[{who:'나래', tm:'09:30', text:'공원에서 만나요'}, null, {text:''}],
  });
  sc.eq('카톡 날짜를 MM/DD로, 읽기 어려운 답·빈 줄을 거른다',
    [draft.date, draft.iso, draft.summary.length, draft.raw.length, A.kakaoDraft({title:'빈 대화', raw:[]}), A.kakaoDate('02/30'), A.kakaoDate('02/29', '2025')],
    ['04/05', '2026-04-05', 1, 1, null, null, null]);
  const meetHtml = fs.readFileSync(path.join(ROOT, 'meet', 'index.html'), 'utf8');
  const meetCore = vm.runInNewContext(/<script id="meet-core">([\s\S]*?)<\/script>/.exec(meetHtml)[1] + '\nMC;');
  draft.title = '봄 소풍 준비';
  const meet = A.kakaoPacket('meet', id, draft), accepted = meetCore.draftOf(id, meet);
  const cards = meetCore.parseDraft(accepted.md, []);
  sc.eq('회의록이 제목·날짜·요약·결정·담당/기한·원문을 읽고 완료 항목은 할 일로 다시 만들지 않는다',
    [meet.v, accepted.title, accepted.date, cards.some(c => c.t === 'summary' && c.text.includes('장소')),
      cards.some(c => c.text === '공원에서 만나기'), cards.some(c => c.note?.some(n => n.x.includes('@가온 04/03'))),
      cards.some(c => c.text.includes('원문 대화') && c.text.includes('공원에서 만나요')), cards.some(c => c.text === '안내 발송')],
    ['hb-meet.v1', '봄 소풍 준비', '2026-04-05', true, true, true, true, false]);
  draft.date = '04/06';
  const edited = A.kakaoPacket('meet', id, draft);
  const note = A.kakaoPacket('note', id, draft), n = JSON.parse(note.j);
  sc.eq('고친 날짜에 알 수 없는 연도는 채우지 않고 노트앱에 정리본을 넘긴다',
    [meetCore.draftOf(id, edited).date, note.v, n.schema_version, n.source, n.rec_id, n.title, /날짜: 04\/06/.test(n.md), /완료한 항목\n- 안내 발송/.test(n.md)],
    ['', 'hb-note.v1', 1, 'plaudhub', id, '봄 소풍 준비', true, true]);
  sc.eq('장수 상한과 보내기 검사: 잘못된 ID·날짜·바이트 한도', [A.KAKAO_MAX,
    A.kakaoPacket('note', 'bad/id', draft).ok, A.kakaoPacket('meet', id, {...draft, date:'13/01'}).ok,
    A.kakaoPacket('note', id, {...draft, raw:[{text:'가'.repeat(140000)}]}).ok], [6, false, false, false]);

  const writes = [], requests = [], deletions = [], status = [], messages = [];
  let serverError = '', undo;
  const ref = path => ({
    path: path.join('/'),
    collection: name => ref(path.concat(name)),
    doc: name => ref(path.concat(name)),
    set: async value => { writes.push([path.join('/'), value]); },
  });
  const user = {uid:'uid-a', getIdToken:async () => 'token-a'};
  const FB = {user, auth:{currentUser:{uid:'uid-b'}}, db:ref([])};
  FB.db.runTransaction = fn => fn({
    get: async () => ({exists:true, data: () => ({j:note.j})}),
    delete: doc => deletions.push(doc.path),
  });
  const S = {uid:user.uid, id, data:draft, send:{note:'idle', meet:'idle'}, recs:{}};
  const serverTimestamp = Symbol('serverTimestamp');
  const sharedUi = HTML.slice(HTML.indexOf('const FB ='), HTML.indexOf('const kakao = (() => {'));
  sc.eq('녹음 초안과 카톡 캡처가 모두 접근할 수 있는 곳에 노트 전송을 둔다', sharedUi.includes('async function sendNote('), true);
  const treeReqs = [], opened = [], store = {};
  let treeReply = null, closed = 0;
  const {doSend, drNote, drNoteSend, npRead, npMerge, npNew, npKeep, npKids, drNoteJ} = vm.runInNewContext(
    /^const NOTE_SEND_URL = .*;$/m.exec(sharedUi)[0] + '\n' +
    /async function sendNote\(uid, id, j\) \{[\s\S]*?\n\}/.exec(sharedUi)[0] + '\n' +
    /^const NOTE_TREE_URL = .*;$/m.exec(sharedUi)[0] + '\n' +
    sharedUi.slice(sharedUi.indexOf('function npArt(')) + '\n' +
    /async function doSend\(k\) \{[\s\S]*?\n\}/.exec(HTML)[0] + '\n' +
    HTML.slice(HTML.indexOf('const NB_LAST ='), HTML.indexOf('async function drNote(id) {')) +
    /async function drNote\(id\) \{[\s\S]*?\n\}/.exec(HTML)[0] + '\n' +
    /async function drNoteSend\(id, nb, P\) \{[\s\S]*?\n\}/.exec(HTML)[0] + '\n' +
    /^function npUpOf\(.*$/m.exec(HTML)[0] + '\n' + /^function npKids\(.*$/m.exec(HTML)[0] +
    '\nlet latestMeet;\n({doSend, drNote, drNoteSend, npRead, npMerge, npNew, npKeep, npKids, drNoteJ});',
    { FB, S, DEMO:false, target:{note:{collection:'notein'}, meet:{collection:'meet'}},
      SEND:{note:{name:'노트앱'}, meet:{name:'회의록'}},
      DRAFT:{[id]:{md:'## 초안'}}, Blob, app:{}, endEdit(){}, renderSendbar(){}, renderPane(){}, render(){},
      titleRest:A.titleRest, npOpen(rid, uid, tree) { S.np = {id:rid, uid, tree, busy:''}; opened.push(S.np); }, npClose() { closed++; S.np = null; }, npBusyPaint() {},
      localStorage:{getItem:k => store[k] ?? null, setItem:(k, v) => { store[k] = String(v); }, removeItem:k => { delete store[k]; }},
      nowStr:() => '', toast(msg, action) { messages.push(msg); undo = action?.run; },
      kakaoDate:A.kakaoDate, kakaoPacket:A.kakaoPacket,
      async fetch(url, init) {
        if (/\/noteTree$/.test(url)) { treeReqs.push([init.method, init.headers.Authorization]); return {ok:!!treeReply, json:async () => treeReply ? {tree:treeReply} : {}}; }
        requests.push([url, init.method, init.headers.Authorization, JSON.parse(init.body)]);
        return {ok:!serverError, json:async () => serverError ? {error:serverError} : {ok:true}};
      },
      firebase:{firestore:{FieldValue:{serverTimestamp:() => serverTimestamp}}},
      sendStatus(k, state, kind, msg) { S.send[k] = state; status.push(msg); } },
  );
  await doSend('note');
  await drNote(id);
  sc.eq('카톡 캡처와 녹음 초안 모두 화면의 UID와 현재 로그인 UID가 다르면 전송하지 않는다',
    [requests.length, writes.length, status[0].includes('로그인'), messages[0].includes('로그인')], [0, 0, true, true]);
  FB.auth.currentUser = user;
  await doSend('note');
  await undo();
  await drNote(id);
  sc.eq('두 노트 전송은 같은 HTTPS 함수에 토큰과 {id,j}만 보내고 받은함 직접 쓰기는 없다',
    [requests, writes],
    [Array.from([note.j, JSON.stringify({schema_version:1, source:'plaudhub', rec_id:id, title:'', md:'## 초안'})],
      j => ['https://asia-northeast3-block7-8f24e.cloudfunctions.net/noteSend', 'POST', 'Bearer token-a', {id, j}]), []]);
  sc.eq('카톡 캡처 노트 전송 되돌리기는 받은함의 같은 내용만 지운다', [deletions, S.send.note],
    [['notein/uid-a/in/' + id], 'idle']);
  serverError = '저장하지 못했습니다';
  await doSend('note');
  await drNote(id);
  sc.eq('서버가 거절하면 두 화면에 오류를 표시하고 카톡 캡처는 재시도할 수 있다',
    [S.send.note, status.at(-1), messages.at(-1).includes(serverError), writes.length], ['error', serverError, true, 0]);
  user.getIdToken = async () => { FB.auth.currentUser = {uid:'uid-b'}; return 'token-a'; };
  await doSend('note');
  sc.eq('토큰을 기다리던 중 계정을 바꾸면 전송을 멈춘다', requests.length, 4);
  FB.auth.currentUser = user;
  await doSend('meet');
  sc.eq('카톡 캡처 회의록은 기존 받는함에 서버 시각으로 보낸다',
    [requests.length, writes.map(([path, value]) => [path, value.v, value.at === serverTimestamp])],
    [4, [['meet/uid-a/in/' + id, 'hb-meet.v1', true]]]);
  sc.eq('노트 트리를 못 읽으면(서버 없음 · 빈 답) 예전처럼 받은함으로 바로 보냈다 — 트리는 토큰으로만 물음',
    [treeReqs.length > 0, treeReqs.every(([m, a]) => m === 'POST' && a === 'Bearer token-a')], [true, true]);

  // 노트북 고르기 판 — 목록이 있으면 바로 보내지 않고 판을 열고, 고른 노트북 id 를 j.nb 로
  user.getIdToken = async () => 'token-a'; serverError = ''; S.recs = {[id]:{n:'2027-01-02 09:30:00 01-02 나무위원 모임'}};
  const last = () => JSON.parse(requests.at(-1)[3].j);
  await drNote(id);
  sc.eq('제목은 화면의 초안 제목 그대로(날짜 머리는 떼고) — 빈 제목으로 보내던 것', last().title, '나무위원 모임');
  const CROSS = '<path d="M12 3.500v17M6.500 9h11"/>', NMJ = {f:'"Nanum Myeongjo"', z:0, css:['https://cdn.jsdelivr.net/npm/@fontsource/nanum-myeongjo@6.0.0/400.css', 'https://evil.test/x.css']};
  treeReply = [{id:'f1', n:'교회', up:'', f:1, c:2, ic:'k_cross', p:CROSS, m:7, w:1}, {id:'b1', n:'설교', up:'f1', f:0, c:5, ic:'nb', p:'<path d="M0 0" onload="x()"/>', ff:'nmj', fo:NMJ, m:4}, {id:'b2', n:'메모', up:'nope', f:0, c:99}, {id:'b9', n:'넣어 둔 것', a:1}, {id:'b1', n:'겹침', up:'', f:0}, {n:'id 없음'}, {m:1, at:5000}];
  const sent0 = requests.length;
  await drNote(id);
  const P = opened.at(-1), T = P.tree, of = k => T.find(b => b.id === k);
  sc.eq('목록이 있으면 바로 보내지 않고 고르기 판 — 겹친 id · id 없는 줄은 버리고, 받은함이 없으면 맨 위에', [requests.length - sent0, T.map(b => b.id)], [0, ['inbox', 'f1', 'b1', 'b2', 'b9']]);
  sc.eq('색 · 그림 · 글꼴 · 노트 수를 그대로 받음', [of('f1').c, T.art.k_cross === CROSS, of('f1').w, of('b1').m, of('b1').ff, T.font.nmj.css.length, of('b2').c], [2, true, 1, 4, 'nmj', 1, 0]);
  sc.eq('도형이 아닌 그림은 쓰지 않음', [T.art.nb, npRead([{id:'a', ic:'x', p:'<script>1</script>'}]).art.x, npRead([{id:'a', ic:'x', p:'<path d="M0 0" fill="url(#a)"/>'}]).art.x], [undefined, undefined, undefined]);
  {
    const g = f => fs.readFileSync(path.join(__dirname, '../note/src', f), 'utf8'), t = g('tree.js'), c = g('icon.js');
    const [ICON, ICN] = new Function(c.slice(c.indexOf('const ICON = {')) + '\n;' + t.slice(t.indexOf('const NIC = ['), t.indexOf('const NCN =')) + 'return [ICON, ICN];')();
    sc.eq('노트앱이 고르게 하는 그림 ' + Object.keys(ICN).length + '개가 모두 판에 그려짐', Object.keys(ICN).filter(k => !npRead([{id:'a', ic:k, p:ICON[k]}]).art[k]), []);
  }
  sc.eq('넣어 둔 노트북은 판에 없음', npKids(T, '').map(b => b.id), ['inbox', 'f1', 'b2']);
  await drNoteSend(P.id, 'b1', P);
  sc.eq('고른 노트북 id 를 j.nb 로 보내고 판을 닫고 이 기기에 그 id 만 기억', [last().nb, 'mk' in last(), requests.at(-1)[3].id, closed, store.plaudhub_nb_v1, messages.at(-1).includes("'설교' 노트북")], ['b1', false, id, 1, 'b1', true]);
  await drNote(id);
  await drNoteSend(id, 'inbox', opened.at(-1));
  sc.eq('받은함도 고른 대로 보냄(다시 보낼 때 자리를 옮길 수 있게)', [last().nb, closed, store.plaudhub_nb_v1, messages.at(-1).includes('받은함')], ['inbox', 2, 'inbox', true]);
  // 새로 만든 폴더 · 노트북: 보낼 때 함께 실리고, 노트앱이 목록에 적을 때까지 판에 남는다
  store.plaudhub_nbnew_v1 = JSON.stringify({uid:'uid-a', l:[{id:'bnew0001', n:'새 사역', up:'', f:1, c:5, s:0}, {id:'bnew0002', n:'첫 모임', up:'bnew0001', f:0, c:7, s:0}, {id:'나쁜 것', n:'x'}]});
  serverError = '저장하지 못했습니다';
  await drNote(id);
  const P3 = opened.at(-1);
  await drNoteSend(P3.id, 'bnew0002', P3);
  sc.eq('보내기가 실패하면 판은 남고 다시 누를 수 있음(중복 막기 풀림) · 새로 만든 것도 남음', [closed, S.np === P3, P3.busy, S.apBusy, npNew('uid-a').map(b => b.s)], [2, true, '', false, [0, 0]]);
  serverError = '';
  await drNoteSend(P3.id, 'bnew0002', P3);
  sc.eq('새 폴더와 새 노트북을 j.mk 에 바깥 것부터', [last().nb, last().mk], ['bnew0002', [{id:'bnew0001', n:'새 사역', up:'', f:1, c:5}, {id:'bnew0002', n:'첫 모임', up:'bnew0001', f:0, c:7}]]);
  const when = npNew('uid-a')[0].s;
  sc.eq('노트앱이 아직 못 받았으면 다음에도 판에 있고 다시 실림', [when > 0, npMerge(npRead([{id:'f1', n:'교회', f:1}, {m:1, at:when + 9}]), 'uid-a').map(b => b.id), npNew('uid-a').length], [true, ['inbox', 'f1', 'bnew0001', 'bnew0002'], 2]);
  sc.eq('다른 계정에는 보이지 않음', npNew('uid-b'), []);
  sc.eq('보낸 지 7일이 지난 뒤의 목록에도 없으면 버림', (() => { const was = npNew('uid-a'), r = npMerge(npRead([{m:1, at:when + 8 * 864e5}]), 'uid-a').map(b => b.id); npKeep('uid-a', was); return r; })(), ['inbox']);
  sc.eq('노트앱이 만들었으면 여기 것은 지우고, 그 뒤 노트앱에서 지운 것은 되살리지 않음', [npMerge(npRead([{id:'bnew0001', n:'새 사역', f:1}, {m:1, at:when + 9, mk:['bnew0001', 'bnew0002']}]), 'uid-a').map(b => b.id), npNew('uid-a').length], [['inbox', 'bnew0001'], 0]);
  treeReply = [{m:1, at:1}];
  await drNote(id);
  sc.eq('노트북이 하나도 없어도 판을 열어 새로 만들 수 있음', opened.at(-1).tree.map(b => b.id), ['inbox']);
  serverError = '';
}

sc.done();
})().catch(e => { console.error(e); process.exit(1); });
