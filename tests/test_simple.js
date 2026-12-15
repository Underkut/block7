// 심플(simple/index.html) — 본체와 같은 상태 문서를 다루는 앱이라
// 데이터 안전 규칙이 코드에 그대로 있는지를 정적으로 지킨다.
//
// 지키는 것:
//  ① 7칸 그리드 — 2열 4행, 첫 칸이 좌우를 합친다
//  ② 쓰기는 트랜잭션 안에서 최신 문서를 다시 읽고 rev+1 로 쓴다
//  ③ jz 를 풀지 못하면 빈 상태로 취급하지 않고 멈춘다
//  ④ 순서 변경은 sOrd 숫자만 기록한다
//  ⑤ 반복 실체 삭제는 원본 repeat.ex 에 그 날짜를 더한다
//  ⑥ 버전 형식 · 자리표시자(apiKey)가 남아 있지 않다
const fs = require('fs'), path = require('path');
const { makeScorer } = require('./_load');
const sc = makeScorer();

const HTML = fs.readFileSync(path.join(__dirname, '..', 'simple', 'index.html'), 'utf8');
const has = (name, needle) => sc.eq(name, HTML.includes(needle), true);

// ① 7칸 그리드
has('① 슬롯 7개', 'const SLOT_COUNT = 7;');
has('① 2열', 'grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);');
has('① 4행', 'grid-template-rows: repeat(4, minmax(0, 1fr));');
has('① 첫 칸 좌우 합침', '.board > .task-card:first-child');

// ② 트랜잭션 쓰기
has('② runTransaction', 'db.runTransaction');
has('② 트랜잭션 안에서 문서 다시 읽기', 'const snapshot = await transaction.get(ref);');
has('② rev+1', 'const nextRev = rev + 1;');
has('② 상태 문서 경로', '.collection("users")');
has('② data/state', '.doc("state")');

// ③ 압축 해제 실패 시 중단
has('③ inflateSync', 'fflate.inflateSync');
has('③ 실패하면 오류로 멈춤', 'throw new CorruptStateError(');
has('③ 옛 json 모양도 읽음', 'own(data, "json")');
has('③ 쓸 때는 jz 만 (json 칸 삭제)', 'json: firebase.firestore.FieldValue.delete()');

// ④ sOrd 순서
has('④ sOrd 기록', 'item.sOrd = index;');
has('④ sOrd 정렬', 'a.item.sOrd - b.item.sOrd');

// ⑤ 반복 실체 삭제 → 원본 ex
has('⑤ 원본 repeat.ex 에 날짜 추가', 'candidate.repeat.ex.push(target.date);');

// ⑥ 버전·자리표시자
const m = HTML.match(/const APP_VERSION = "(v\. \d{2}-\d{4}-\d+)";/);
sc.eq('⑥ 버전 형식', !!m, true);
sc.eq('⑥ apiKey 자리표시자 없음', HTML.includes('__FB_API_KEY__'), false);
// 자리표시자를 실제 키로 바꿀 때 검사문까지 함께 바뀌면 앱이 스스로를 막는다 (26-1215-1 사고)
sc.eq('⑥ apiKey 자기 검사 없음', /FIREBASE_CONFIG\.apiKey ===/.test(HTML), false);
has('⑥ 매니페스트 연결', '<link rel="manifest" href="manifest.json">');

// ⑦ 줄바꿈 — 첫 줄 타이틀, 둘째 줄부터 작은 본문, 줄바꿈 유지
has('⑦ 첫 줄/본문 분리', 'const lines = String(item.text).split("\\n");');
has('⑦ 본문 줄바꿈 유지', 'white-space: pre-line;');
has('⑦ 본문 작은 글자', '.task-body-text {');

// ⑧ 하위 항목 편집 — 편집 화면에서 고치고, done·모르는 칸은 물려받는다
has('⑧ 하위 편집 입력칸', 'sub-input');
has('⑧ 하위 추가 버튼', '＋ 하위');
has('⑧ 기존 하위 칸 물려받기', 'return { ...old, text: sub.text.trim() };');

// ⑨ 키보드 — 보이는 높이에 앱 높이를 맞춰 편집 화면이 가려지지 않는다
has('⑨ visualViewport 높이 동기화', 'syncViewportHeight');
has('⑨ 찌그러뜨리지 않고 들어 올리기', 'transform: translateY(calc(var(--lift, 0px) * -1));');

sc.done();
