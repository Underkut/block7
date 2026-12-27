// 심플(simple/index.html) — BLOCK7 본체와 분리된 자체 데이터를 쓴다.
// 지키는 것:
//  ① 7칸 그리드 — 2열 4행, 첫 칸이 좌우를 합친다
//  ② 쓰기는 트랜잭션 안에서 최신 문서를 다시 읽고 rev+1 로 쓴다
//  ③ 본체 문서는 연동 브리지로만, 트랜잭션+rev+1+jz로 해당 항목만 갱신
//  ④ 하루 최대 7개
//  ⑤ 순서 변경은 배열 순서 자체를 바꾼다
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
has('② 자기 문서 data/simple', '.doc("simple")');

// ③ 연동 브리지 안전 규칙 — 이게 깨지면 BLOCK7 데이터가 위험하다
has('③ 본체 쓰기 rev+1', 'rev:meta.rev+1');
has('③ 본체 jz 재압축', 'fflate.deflateSync');
has('③ 본체 읽기 실패 시 중단', '본체 데이터를 읽지 못했어요');
has('③ 연동 아이콘 mirror', 'cx="10.15" cy="14" r="7.1"');
has('③ 연동 아이콘 alias', 'cx="5.8" cy="17.1" r="3.55"');
has('③ 읽기 실패하면 오류로 멈춤', 'throw new CorruptStateError(');

// ④ 하루 최대 7개
has('④ 7개 상한(빈칸이 하나도 없을 때만 가득)', 'if (slotFull(array)) {');
has('④ 가득 판정은 SLOT_COUNT 기준', 'return arr.length>=SLOT_COUNT&&arr.every(isObject);');

// ⑤ 순서 변경은 배열 순서 교체
has('⑤ 배열 순서 교체', 'root.tasks = reorderedItems;');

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

// ⑩ 로고·설정 — 파비콘/PWA 아이콘, 중앙 로고, 시스템/라이트/다크, 테마, 백업
has('⑩ 파비콘', 'href="favicon.svg"');
has('⑩ 애플 터치 아이콘', 'rel="apple-touch-icon" href="apple-touch-icon.png"');
has('⑩ 헤더 중앙 로고', 'header-logo');
has('⑩ 남은 개수 숨김 스위치', 'const SHOW_REMAINING = false;');
has('⑩ 프로필 버튼', 'id="profileButton"');
has('⑩ 모드 저장', 'BLOCK7_SIMPLE_MODE');
has('⑩ 본체 테마 목록', 'Bold Berry');
has('⑩ 백업 전체 데이터', 'data: clone(state)');

// ⑪ 진행률 B안 — 배경 채움, 상하 슬라이드, 조용한 체크
has('⑪ 배경 채움', '.task-card.has-progress::before');
has('⑪ 진행률 제스처', 'current.mode = "progress";');
has('⑪ 5% 단위', 'Math.round(raw / 5) * 5');
has('⑪ 100% 자동 완료', 'item.done = next >= 100;');
has('⑪ 진행률 해제', '진행률 해제');

// ⑫ 헤더 — 좌우 여백 대칭, 로고 중앙 고정, 상태바 흐림 방지
has('⑫ 상태바 스타일 지정', 'apple-mobile-web-app-status-bar-style" content="default"');
has('⑫ 좌우 여백 대칭', 'padding-right: max(7px, env(safe-area-inset-right, 0px));');
has('⑫ 로고 중앙 고정', '.header-logo { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); }');
sc.eq('⑫ 오른쪽만 넓힌 옛 여백 없음', HTML.includes('padding-right: max(16px'), false);

has('⑫ 고정 화면 자체 배경색(iOS 상단 흐림 방지)', 'background: var(--bg);\n}\n.header { background: var(--bg); }');

// ⑬ 카드 우하단 연동 표시·헤더 아이콘·버전 푸터·설정 오른쪽 시트 (GPT 패치)
sc.eq('⑬ 체크 버튼 없음', HTML.includes('card.append(checkButton'), false);
has('⑬ 연동 표시 우하단·연한 색', '.tr-link-button{position:absolute;bottom:0;right:0;');
has('⑬ 연한 연동 색', '--card-link-mark:#8295A3');
has('⑬ 버전 푸터', 'class="app-footer"');
has('⑬ 설정 오른쪽 시트', '#settingsBackdrop{align-items:stretch;justify-content:flex-end;');

// ⑭ 버전 버튼 최신 확인·헤더 아이콘 균형 (GPT 패치)
has('⑭ 최신 버전 토스트', 'notify("최신 버전입니다")');
has('⑭ 버전 확인 캐시 우회', '_version_check');
has('⑭ 아이콘 축소', 'transform="translate(12 12) scale(.8) translate(-12 -12)"');

// ⑮ 백업 내보내기·불러오기 (GPT 패치)
has('⑮ 내보내기 버튼', 'aria-label="백업 내보내기"');
has('⑮ 불러오기 버튼', 'aria-label="백업 불러오기"');
has('⑮ 위 화살표 내보내기', 'M12 16V4M7.5 8.5 12 4l4.5 4.5M4.5 20h15');
has('⑮ 아래 화살표 불러오기', 'M12 4v12m-4.5-4.5L12 16l4.5-4.5M4.5 20h15');
has('⑮ 복원 검증', 'function validateBackupRestore');
has('⑮ 복원 시 연결 제거', 'delete t.link');
sc.eq('⑮ 전체 데이터 글자 제거', HTML.includes('전체 데이터'), false);

// ⑯ 링크 버튼 우하단 (GPT 패치)
has('⑯ 푸터 링크 버튼', '#app > .app-footer > #transferButton');
has('⑯ 푸터 44px', '#app > .app-footer{flex:0 0 44px');
sc.eq('⑯ transferButton 하나만', (HTML.match(/id="transferButton"/g)||[]).length, 1);

// ⑰ 푸터 높이·굵기 균형 (GPT 패치)
has('⑰ 버전 중앙 정렬', 'justify-self:center;align-self:center');
has('⑰ 버전 굵기 500', 'font-weight:500;letter-spacing:0;color:var(--muted);opacity:1');
has('⑰ 링크 선 굵기 조정', 'stroke-width="1.35"');



// ⑱ 날짜 제거 (v. 26-1217-1, GPT 6.2 Sol Instant 구현 + 뮤즈 보완)
has('⑱ 새 구조 schema2', 'schema:2,tasks:[]');
has('⑱ 이전 원본 보존', 'legacy:clone(root.days)');
has('⑱ 완료분 완료목록 이전', 'n.completed=rows.filter(t=>t.done)');
has('⑱ 미완료 최근순 7칸', 'n.tasks=rows.filter(t=>!t.done).slice(0,7)');
has('⑱ 중요일정 페이지', "page?'중요일정");
has('⑱ 지난 일정 자동 보관', 'pastEvents.push(...past)');
has('⑱ 드랍존 완료목록', '<div class="dropzone">완료목록</div>');
has('⑱ 드랍존 휴지통', '<div class="dropzone">휴지통</div>');
has('⑱ 완료 시 본체도 완료', "original.done=true;mainChanged=true;");
has('⑱ 휴지통 시 본체 휴지통', '(d.trash??=[]).push(record)');
has('⑱ 복원 시 본체 휴지통 꺼내기', 'd.trash.splice(d.trash.indexOf(rec),1)');
has('⑱ 연동 일시정지', 't.link.paused=true');
has('⑱ 연동 전체 날짜 탐색', 'Object.keys(root.days).flatMap');
has('⑱ 완료목록 두 줄 버튼', 'id="historyButton"');
has('⑱ 날짜 버튼 숨김', '#prevButton,#nextButton,#todayButton{display:none!important}');

// ⑲ 자동 정렬 온오프 (v. 26-1223-3) — 켜짐: 빈자리를 앞으로 당김 / 꺼짐: 빈칸(null)을 그대로 둠
function block(src, a, b) { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < 0) throw new Error('덩어리를 못 찾음: ' + a); return src.slice(i, j); }
class ConflictError extends Error {}
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const coreSrc = block(HTML, '/* AUTOSORT-CORE', '/* /AUTOSORT-CORE */');
const A = new Function('isObject', 'SLOT_COUNT', 'ConflictError', coreSrc + '\nreturn {autoOn,slotTrim,slotFull,slotFirst,slotTake,slotPut,slotNormalize,slotOrder,applyAutoSort};')(isObject, 7, ConflictError);
const card = n => ({ id: String(n), text: 'c' + n });
const ids = arr => arr.map(x => x ? x.id : null);
const mk = (auto, tasks) => ({ autoSort: auto, tasks: tasks.map(n => n == null ? null : card(n)), shopping: [], backburner: [] });
const throwsConflict = fn => { try { fn(); } catch (e) { return e instanceof ConflictError; } return false; };

sc.eq('⑲ 설정 없으면 켜짐', A.autoOn({}), true);
sc.eq('⑲ 꺼짐 값', A.autoOn({ autoSort: false }), false);
// 켜짐 — 빠지면 뒤 카드가 당겨진다
{ const r = mk(true, [1, 2, 3, 4]); A.slotTake(r, 'tasks', 1); sc.eq('⑲ 켜짐: 빠지면 당김', ids(r.tasks), ['1', '3', '4']); }
// 꺼짐 — 빈칸이 남고 다른 카드는 안 움직인다
{ const r = mk(false, [1, 2, 3, 4]); A.slotTake(r, 'tasks', 1); sc.eq('⑲ 꺼짐: 빈칸 유지', ids(r.tasks), ['1', null, '3', '4']);
  A.slotTake(r, 'tasks', 3); sc.eq('⑲ 꺼짐: 끝 빈칸은 잘림', ids(r.tasks), ['1', null, '3']);
  A.slotTake(r, 'tasks', 2); A.slotTake(r, 'tasks', 0); sc.eq('⑲ 꺼짐: 전부 비면 빈 배열', r.tasks.length, 0); }
// 새 카드는 첫 빈칸
{ const r = mk(false, [1, null, 3]); A.slotPut(r, 'tasks', card(9)); sc.eq('⑲ 꺼짐: 새 카드 첫 빈칸', ids(r.tasks), ['1', '9', '3']);
  A.slotPut(r, 'tasks', card(8)); sc.eq('⑲ 꺼짐: 빈칸 없으면 뒤', ids(r.tasks), ['1', '9', '3', '8']); }
// 복원: 원래 자리가 비면 그 자리, 아니면 첫 빈칸
{ const r = mk(false, [1, null, 3, null, null, 6]); A.slotPut(r, 'tasks', card(9), 4); sc.eq('⑲ 복원: 원래 자리', ids(r.tasks), ['1', null, '3', null, '9', '6']);
  A.slotPut(r, 'tasks', card(8), 0); sc.eq('⑲ 복원: 원래 자리가 차 있으면 첫 빈칸', ids(r.tasks), ['1', '8', '3', null, '9', '6']); }
// 켜짐 복원은 지금 방식(원래 순서 끼워 넣기)
{ const r = mk(true, [1, 2, 3]); A.slotPut(r, 'tasks', card(9), 1); sc.eq('⑲ 켜짐: 복원은 끼워 넣기', ids(r.tasks), ['1', '9', '2', '3']); }
// 7칸 가득은 빈칸이 하나도 없을 때만
sc.eq('⑲ 가득: 7개', A.slotFull(mk(true, [1, 2, 3, 4, 5, 6, 7]).tasks), true);
sc.eq('⑲ 가득 아님: 길이 7이어도 빈칸 있음', A.slotFull(mk(false, [1, null, 3, 4, 5, 6, 7]).tasks), false);
sc.eq('⑲ 가득 아님: 6개', A.slotFull(mk(true, [1, 2, 3, 4, 5, 6]).tasks), false);
{ const r = mk(false, [1, 2, 3, 4, 5, 6, 7]); A.slotTake(r, 'tasks', 2); A.slotPut(r, 'tasks', card(9));
  sc.eq('⑲ 꺼짐: 가득 찬 곳 빈칸에 새 카드', ids(r.tasks), ['1', '2', '9', '4', '5', '6', '7']);
  sc.eq('⑲ 꺼짐: 가득이면 거부', throwsConflict(() => A.slotPut(r, 'tasks', card(10))), true); }
// 드래그 순서 — 빈칸과 교환
{ const r = mk(false, [1, null, 3]); A.slotOrder(r, 'tasks', ['1', '3', null, null], x => x.id);
  sc.eq('⑲ 순서: 빈칸 유지', ids(r.tasks), ['1', '3']);
  const q = mk(false, [1, 2, 3]); A.slotOrder(q, 'tasks', [null, '1', '2', null, '3'], x => x.id);
  sc.eq('⑲ 순서: 빈칸 교환', ids(q.tasks), [null, '1', '2', null, '3']);
  const o = mk(true, [1, 2, 3]); A.slotOrder(o, 'tasks', ['3', null, '1', '2'], x => x.id);
  sc.eq('⑲ 켜짐 순서: 빈칸 무시하고 당김', ids(o.tasks), ['3', '1', '2']);
  let bad = 0;
  for (const wrong of [['1', '2'], ['1', '2', '3', '3'], ['1', '2', '9']]) if (throwsConflict(() => A.slotOrder(mk(false, [1, 2, 3]), 'tasks', wrong, x => x.id))) bad++;
  sc.eq('⑲ 순서: 빠진 카드·겹침·모르는 카드는 거부', bad, 3); }
// 꺼짐→켜짐 즉시 세 페이지 모두 정렬
{ const r = { autoSort: false, tasks: [card(1), null, card(2)], shopping: [null, card(3), null, card(4)], backburner: [null, null, card(5)] };
  const changed = A.applyAutoSort(r, true);
  sc.eq('⑲ 켜기: 세 페이지 모두 앞으로', [ids(r.tasks), ids(r.shopping), ids(r.backburner), r.autoSort, changed], [['1', '2'], ['3', '4'], ['5'], true, true]); }
{ const r = mk(true, [1, 2]); A.applyAutoSort(r, false); sc.eq('⑲ 끄기: 카드는 그대로, 설정만 바뀜', [r.autoSort, ids(r.tasks)], [false, ['1', '2']]); }
{ const r = mk(true, [1, 2]); sc.eq('⑲ 켜짐→켜짐: 변화 없음', A.applyAutoSort(r, true), false); }
// 데이터 안전 — 빈칸이 읽기·연동·개수·백업에서 깨지지 않게
has('⑲ 읽기: null 허용', "if(t===null)continue;if(!isObject(t))throw new CorruptStateError('데이터 형식 오류: '+k);t.source=k;");
has('⑲ 읽기: 설정값 정리·빈칸 정리', 'slotNormalize(root);');
has('⑲ 연동 목록 null 안전', '.filter(t=>isObject(t)&&isObject(t.link));');
has('⑲ 연동 상세 null 안전', 'dayItems(state,target.date).filter(t=>isObject(t)&&t.link&&');
has('⑲ 백업: null 건너뜀', 'for(const t of list){if(isObject(t)&&t.link){');
has('⑲ 백업: 개수는 빈칸 제외', 'n+a.filter(isObject).length');
has('⑲ 현재 개수는 빈칸 제외', 'items.filter(isObject).length : 0');
has('⑲ 연동 개수 빈칸 제외', 'dayItems(state,transferLocalDay).filter(isObject).length');
has('⑲ 연동 7칸 판정', "if (l.mode==='mirror'&&slotFull(dayItems(state,day)))");
has('⑲ 화면 전달 null 유지', 'autoSort:autoOn(state),tasks:state.tasks.map(uiSlot)');
has('⑲ 화면 id 찾기 null 안전', 'a.filter(x=>isObject(x)&&taskId(x)===String(t.id))');
has('⑲ 완료/휴지통: 정렬 설정 따름', 'slotTake(r,from,index)');
has('⑲ 이동: 목적지 첫 빈칸', 'slotTake(r,source,index);item.source=dest;slotPut(r,dest,item);');
has('⑲ 복원: 원래 자리', 'slotPut(r,dest,item,slot)');
has('⑲ 새 카드: 첫 빈칸', 'slotPut(r,k,{id:crypto.randomUUID()');
has('⑲ 순서 저장', 'slotOrder(r,k,ids,taskId)');
has('⑲ 켜고 끄기 저장', 'applyAutoSort(r,on)');
// 설정창
has('⑲ 설정: 자동 정렬 토글', 'id="autoSortToggle"');
has('⑲ 설정: 스위치 접근성', 'role="switch" aria-checked="true"');
has('⑲ 설정: 트랜잭션으로 저장', 'await mutate(root => applyAutoSort(root, next))');
has('⑲ 설정: 다른 기기 값 반영', 'stateRev = revision;\n    syncAutoSortUI();');
has('⑲ 설정: 스위치 터치 높이', '#settingsBackdrop #autoSortToggle{min-height:54px}');
has('⑲ 본체 문서는 연동 브리지로만', 'ref.parent.doc("state")');
// 화면(iframe) 쪽 — srcdoc 을 풀어서 시험한다
const srcLine = HTML.split('\n').find(l => l.startsWith('frame.srcdoc='));
const CHILD = JSON.parse(srcLine.match(/^frame\.srcdoc=(".*");$/)[1]);
sc.eq('⑲ srcdoc 안 </script> 이스케이프 유지', srcLine.includes('<\\/script>') && !/<\/script>/.test(srcLine), true);
sc.eq('⑲ 화면 버전 = 부모 버전', CHILD.includes('>' + m[1] + '<') && CHILD.includes('· ' + m[1].slice(3) + '<'), true);
const uiSrc = block(CHILD, '/* AUTOSORT-UI', '/* /AUTOSORT-UI */');
const mkUI = db => new Function('db', uiSrc + '\nreturn {isFull,isAuto,nextOrder,slotIds};')(db);
{ const U = mkUI({ tasks: [1, 2, 3, 4, 5, 6, 7].map(card) });
  sc.eq('⑲ 화면: 가득', U.isFull('tasks'), true);
  sc.eq('⑲ 화면: 길이 7이어도 빈칸 있으면 가득 아님', mkUI({ tasks: [card(1), null, ...[3, 4, 5, 6, 7].map(card)] }).isFull('tasks'), false);
  sc.eq('⑲ 화면: 없으면 켜짐', U.isAuto(), true);
  sc.eq('⑲ 화면: 꺼짐', mkUI({ autoSort: false }).isAuto(), false);
  const items = [card(1), card(2), card(3)], order = [0, 1, 2, 3, 4, 5, 6];
  sc.eq('⑲ 화면: 켜짐 드래그는 끼워 넣기', U.nextOrder(order, 0, 2, 0, items, false), [1, 2, 0, 3, 4, 5, 6]);
  sc.eq('⑲ 화면: 꺼짐 드래그 빈칸이면 교환', U.nextOrder(order, 0, 4, 0, items, true), [4, 1, 2, 3, 0, 5, 6]);
  sc.eq('⑲ 화면: 꺼짐 드래그 카드 위면 끼워 넣기', U.nextOrder(order, 0, 2, 0, items, true), [1, 2, 0, 3, 4, 5, 6]);
  sc.eq('⑲ 화면: 꺼짐 저장 순서는 빈칸 포함', U.slotIds([4, 1, 2, 3, 0, 5, 6], items, true), [null, '2', '3', null, '1', null, null]);
  sc.eq('⑲ 화면: 켜짐 저장 순서는 카드만', U.slotIds([1, 2, 0, 3, 4, 5, 6], items, false), ['2', '3', '1']); }
sc.eq('⑲ 화면: 길이만 보고 가득이라 하는 곳 없음', /\.length>=7/.test(CHILD.replace(/const isFull=[^\n]*/, '')), false);

// ⑳ 회의록에서 온 것 받기 (v. 26-1224-1) — 빈칸에만 놓고 있던 것은 그대로, 자리가 없으면 쪽지함에 남긴다
const boxSrc = block(HTML, '/* MEETBOX-CORE', '/* /MEETBOX-CORE */');
const M = new Function('isObject', 'SLOT_COUNT', 'ConflictError', coreSrc + boxSrc + '\nreturn {meetBoxTake,meetBoxKey};')(isObject, 7, ConflictError);
{ let k = 0; const take = (r, items) => M.meetBoxTake(r, items, 1000, '2030-01-02', () => 'n' + (++k)), note = (id, text, box) => ({ id, from: 'meet', box, text, at: 1 });
  { const r = mk(true, [1, 2]), was = JSON.stringify(r.tasks), o = take(r, [note('a', ' 의자  빌리기 ', 'tasks'), note('b', '창고 정리', 'backburner')]);
    sc.eq('⑳ 빈칸에 들어감 · 있던 것은 그대로 · 고른 칸으로', [JSON.stringify(r.tasks.slice(0, 2)) === was, r.tasks[2].text, r.backburner[0].text, r.shopping.length, o], [true, '의자 빌리기', '창고 정리', 0, { n: 2, rest: [] }]);
    sc.eq('⑳ 새 할 일의 모양은 앱에서 적은 것과 같음', r.tasks[2], { id: 'n1', ct: 1000, source: 'tasks', started: '2030-01-02', text: '의자 빌리기', subs: [], done: false, progress: 0, completedAt: null }); }
  { const r = mk(true, [1, 2, 3, 4, 5, 6]), o = take(r, [note('a', '하나', 'tasks'), note('b', '둘', 'tasks'), note('c', '셋', 'backburner')]);
    sc.eq('⑳ 칸이 모자라면 앞의 것만 · 나머지는 쪽지함에 그대로 · 다른 칸은 들어감', [ids(r.tasks).length, r.tasks[6].text, r.backburner.length, o.n, o.rest.map(x => x.id)], [7, '하나', 1, 2, ['b']]); }
  { const r = mk(true, [1, 2, 3, 4, 5, 6, 7]), was = JSON.stringify(r), o = take(r, [note('a', '하나', 'tasks')]); sc.eq('⑳ 가득이면 아무것도 바꾸지 않음', [JSON.stringify(r) === was, o.n, o.rest.length], [true, 0, 1]); }
  { const r = mk(false, [1, null, 3]), o = take(r, [note('a', '하나', 'tasks')]); sc.eq('⑳ 자동 정렬이 꺼져 있으면 첫 빈칸에 · 다른 카드는 안 움직임', [ids(r.tasks), o.n], [['1', 'n' + k, '3'], 1]); }
  { const r = mk(true, []), o = take(r, [null, 'x', note('a', '   ', 'tasks'), note('b', '가'.repeat(300), 'shopping')]); sc.eq('⑳ 깨진 쪽지는 버림 · 모르는 칸은 할일 · 글은 200자까지', [o.n, o.rest.length, r.tasks[0].text.length, r.shopping.length], [1, 0, 200, 0]); } }
{ const pull = HTML.slice(HTML.indexOf('function meetBoxPull()'), HTML.indexOf('Task mutations'));
  sc.eq('⑳ 꺼내기와 넣기가 한 트랜잭션 · 저장 차례(writeQueue)를 지킴 · 시연 화면에서는 안 돎', [/transaction\.set\(ref, encodeState\(root, rev \+ 1\)/.test(pull), /transaction\.set\(box, \{ items: rest \}/.test(pull), /writeQueue = writeQueue\.then\(job, job\)/.test(pull), /if \(DEMO \|\| halted \|\| !state \|\| !serverReady/.test(pull)], [true, true, true, true]);
  sc.eq('⑳ 심플이 닿는 다른 문서는 쪽지함 하나뿐', [(HTML.match(/\.collection\("pray"\)/g) || []).length, /collection\("pray"\)\.doc\(uid\)\.collection\("c"\)\.doc\("simbox"\)/.test(HTML)], [1, true]);
  has('⑳ 칸이 비면 기다리던 것을 다시 꺼냄', 'if (meetBoxItems.length) queueMicrotask(meetBoxPull);');
  has('⑳ 로그아웃하면 쪽지함도 그만 봄', 'meetBoxStop();\n\n    stateRef = null;'); }

// ㉑ 앱을 열면 마지막 화면부터 (v. 26-1228-1) — 로그인·동기화를 기다리지 않고 캐시로 먼저 띄운다
{ const core = block(HTML, '/* FASTLOAD-CORE */', '/* /FASTLOAD-CORE */');
  const mkLS = () => { const m = new Map(); return { get length() { return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { if (mkLS.full) throw new Error('quota'); m.set(k, String(v)); }, removeItem: k => m.delete(k), _m: m }; };
  const validateState = r => { if (!isObject(r) || !Array.isArray(r.tasks)) throw new Error('bad'); return r; };
  const make = (env) => new Function('E', 'with(E){' + core + '\nreturn {cacheClearAll,cacheRead,cacheWriteNow,cacheSchedule,get page(){return cachePage},set page(v){cachePage=v}};}')(env);
  const base = () => ({ DEMO: false, currentUid: 'uA', state: { tasks: [{ text: '가' }], shopping: [], backburner: [] }, halted: false, stateRev: 7, isObject, validateState, localStorage: mkLS(), console, Date, JSON, Number, setTimeout, clearTimeout });
  { const E = base(), C = make(E); C.page = 2; C.cacheWriteNow(); const r = C.cacheRead();
    sc.eq('㉑ 적어 둔 캐시를 그대로 읽는다 (계정 · rev · 상태 · 마지막 페이지)', [r.uid, r.rev, r.root.tasks[0].text, r.page], ['uA', 7, '가', 2]); }
  { const E = base(), C = make(E); sc.eq('㉑ 캐시가 없으면 null (스피너 경로로)', C.cacheRead(), null); }
  { const E = base(), C = make(E); C.cacheWriteNow(); E.localStorage.setItem('b7simple_cache_uA', '{깨짐');
    sc.eq('㉑ 깨진 캐시는 무시하고 지운다', [C.cacheRead(), E.localStorage.length], [null, 0]); }
  { const E = base(), C = make(E); C.cacheWriteNow(); const k = 'b7simple_cache_uA', o = JSON.parse(E.localStorage.getItem(k)); o.json = JSON.stringify({ nope: 1 }); E.localStorage.setItem(k, JSON.stringify(o));
    sc.eq('㉑ 상태 모양이 틀린 캐시도 무시', [C.cacheRead(), E.localStorage.length], [null, 0]); }
  { const E = base(), C = make(E); C.cacheWriteNow(); const k = 'b7simple_cache_uA', o = JSON.parse(E.localStorage.getItem(k)); o.v = 99; E.localStorage.setItem(k, JSON.stringify(o));
    sc.eq('㉑ 모르는 캐시 판은 무시', C.cacheRead(), null); }
  { const E = base(), C = make(E); C.cacheWriteNow(); E.currentUid = 'uB'; E.state = { tasks: [{ text: '나' }], shopping: [], backburner: [] }; C.cacheWriteNow();
    const r = C.cacheRead(); sc.eq('㉑ 계정별로 구분해 적고 마지막 계정을 가리킨다', [r.uid, r.root.tasks[0].text, E.localStorage.getItem('b7simple_cache_uA') !== null], ['uB', '나', true]);
    C.cacheClearAll(); sc.eq('㉑ 로그아웃하면 모든 계정 캐시와 마지막 계정 표시가 지워진다', [E.localStorage.length, C.cacheRead(), C.page], [0, null, null]); }
  { const E = base(), C = make(E); E.DEMO = true; C.cacheWriteNow(); sc.eq('㉑ 시연 화면(?demo=1)은 캐시를 적지 않는다', E.localStorage.length, 0);
    E.DEMO = false; E.currentUid = null; C.cacheWriteNow(); sc.eq('㉑ 계정을 모르면 적지 않는다', E.localStorage.length, 0);
    E.currentUid = 'uA'; E.halted = true; C.cacheWriteNow(); sc.eq('㉑ 멈춘(오류) 상태는 적지 않는다', E.localStorage.length, 0); }
  { const E = base(), C = make(E); C.cacheWriteNow(); mkLS.full = true; E.stateRev = 8; C.cacheWriteNow(); mkLS.full = false;
    sc.eq('㉑ 용량이 모자라 못 적으면 낡은 캐시를 남기지 않는다', [E.localStorage.length, C.cacheRead()], [0, null]); }
  { const E = base(), C = make(E); C.cacheSchedule(); sc.eq('㉑ 적기는 잠깐 모아서(디바운스)', E.localStorage.length, 0); C.cacheWriteNow(); sc.eq('㉑ 바로 적으면 적힌다', E.localStorage.length > 0, true); }
  // 배선
  has('㉑ 라이브러리는 defer — 화면 그리기를 막지 않는다', '<script defer src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js">');
  has('㉑ 시작은 라이브러리를 기다린 뒤', 'await librariesReady();');
  has('㉑ 로그인 확인 전에 캐시 화면부터', '  bootFromCache();\n  initialize();');
  has('㉑ 같은 계정이면 화면을 지우지 않고 이어 쓴다', 'const keep = Boolean(user && cacheBoot && cacheBoot.uid === user.uid && state);');
  has('㉑ 캐시 화면에서는 로딩 스피너를 띄우지 않는다', 'if (!keep) showLoading("할 일을 불러오는 중");');
  has('㉑ 서버가 확인하면 쓰기를 연다', 'cacheBoot = null;   // 서버가 확인했다');
  has('㉑ 서버 확인 전 쓰기는 막고 까닭을 알린다', 'if (cacheBoot && !serverReady) {\n      notify("동기화 중이에요. 잠시 뒤에 다시 해 주세요", 2600);');
  has('㉑ 자동 정리(지난 일정)도 확인 전에는 쓰지 않는다', 'function archivePast(){if(cacheBoot&&!serverReady)return Promise.resolve({ok:false});');
  has('㉑ 다른 계정 · 로그아웃 때 캐시를 지운다', 'if (!keep) cacheClearAll();');
  has('㉑ 로그아웃 성공 때도 캐시를 지운다', 'await auth.signOut();\n      cacheClearAll();');
  has('㉑ 읽을 수 없는 오류면 캐시도 지운다', 'cacheBoot = null;\n    cacheClearAll();');
  has('㉑ 캐시 화면만 있고 연결이 안 되면 그대로 두고 알린다', '연결하지 못했어요. 지금은 보기만 할 수 있어요');
  has('㉑ 캐시를 서버 문서에 올리는 길은 없다 — 쓰기는 트랜잭션이 최신 문서를 다시 읽는다', 'const snapshot = await transaction.get(ref);');
  sc.eq('㉑ 캐시 쓰기 함수에 Firestore 쓰기가 없다', /transaction\.set|\.set\(\{|\.update\(/.test(core), false);
  // 마지막 페이지 — iframe 쪽
  const line = HTML.split('\n').find(l => l.startsWith('frame.srcdoc='));
  const FR = JSON.parse(line.slice('frame.srcdoc='.length).replace(/;$/, ''));
  sc.eq('㉑ srcdoc 안에 </script> 가 날것으로 없다 (이스케이프 유지)', (line.match(/<\/script/g) || []).length, 0);
  sc.eq('㉑ 부모 · iframe 버전이 같다', [(FR.match(/26-1228-1/g) || []).length >= 2, /const APP_VERSION = "v\. 26-1228-1"/.test(HTML), (HTML.match(/v\. 26-1228-1/g) || []).length], [true, true, 4]);
  sc.eq('㉑ 옛 버전이 남지 않았다', HTML.includes('26-1224-1'), false);
  sc.eq('㉑ 페이지를 옮길 때 부모에 알림', FR.includes('try{parent.B7?.page?.(p)}catch(_){}'), true);
  sc.eq('㉑ 처음 그릴 때 마지막 페이지로', FR.includes('const lp=parent.B7?.lastPage?.();if(Number.isInteger(lp)&&lp>=0&&lp<PAGE_KEYS.length)page=lp'), true);
  has('㉑ 부모가 마지막 페이지를 내준다', 'lastPage:()=>cachePage');
}

// ㉒ 폰 키보드 — 하단 편집 패널이 어떤 때는 위로 뜨고 어떤 때는 가려지던 것 (v. 26-1228-1)
//   원인: 키보드가 '열렸다' 는 판정이 화면 높이 차이 100px 문턱 하나였다. 키보드가 화면 높이 자체를 줄이는 브라우저는
//   innerHeight 와 visualViewport 가 함께 줄어 문턱에 안 걸렸고, 그때는 패널을 들어 올리지 않았다. 편집 패널(할일 · 일정 · 하위 항목)은
//   높이를 붙박아(lockHeight) 두므로 그 아래가 키보드 밑으로 들어갔고, 붙박지 않는 다른 패널(설정 · 연동 · 보관함)만 우연히 위에 떴다.
{ const line = HTML.split('\n').find(l => l.startsWith('frame.srcdoc='));
  const FR = JSON.parse(line.slice('frame.srcdoc='.length).replace(/;$/, ''));
  const lift = new Function(block(FR, '/* PANEL-LIFT */', '/* /PANEL-LIFT */') + '\nreturn panelLift;')();
  const phone = { top: 0, bottom: 800 };
  const r = (info, b = phone, ft = 0) => { const o = lift(info, b, ft); return [o.reset, o.lift, o.available]; };
  sc.eq('㉒ 키보드 없음 → 들어 올리지 않음', r({ open: false, top: 0, vTop: 0, vBottom: 800 }), [true, 0, 792]);
  sc.eq('㉒ 키보드가 시각 영역만 줄임(보통의 폰) → 키보드 높이만큼 올림', r({ open: true, top: 0, vTop: 0, vBottom: 480 }), [false, 320, 472]);
  sc.eq('㉒ 키보드가 화면 높이를 줄이고 open 문턱에 안 걸려도 → 올림 (예전엔 안 올려서 가려졌다)', r({ open: false, top: 0, vTop: 0, vBottom: 480 }), [false, 320, 472]);
  sc.eq('㉒ 아이폰이 시각 영역을 위로 민 경우(offsetTop) → 보이는 아래 끝 기준', r({ open: true, top: 60, vTop: 60, vBottom: 540 }), [false, 260, 472]);
  sc.eq('㉒ 짧은 키보드(문턱 100px 아래 · 예: 태블릿 줄) → 올림', r({ open: false, top: 0, vTop: 0, vBottom: 730 }), [false, 70, 722]);
  sc.eq('㉒ 2px 이하 흔들림은 무시', r({ open: false, top: 0, vTop: 0, vBottom: 799 }), [true, 1, 791]);
  sc.eq('㉒ 옛 형식 메시지(visibleBottom 만)도 받는다', r({ open: true, top: 0, visibleBottom: 500 }), [false, 300, 492]);
  sc.eq('㉒ 붙박은 화면 위치가 아래로 밀려 있어도(top≠0) 같은 기준', r({ open: true, top: 0, vTop: 0, vBottom: 480 }, { top: 40, bottom: 840 }), [false, 360, 432]);
  sc.eq('㉒ 부모 화면에서 iframe 이 내려 있으면(frameTop) 그만큼 뺀다', r({ open: true, top: 0, vTop: 0, vBottom: 520 }, phone, 20), [false, 300, 492]);
  // 배선
  sc.eq('㉒ 100px 문턱으로 되돌아가는 조기 반환이 없다', /if\(!info\.open\)\{resetPanelKeyboard\(\);return\}/.test(FR), false);
  sc.eq('㉒ 패널을 열 때 낡은 키보드 정보를 버린다', FR.includes('keyboardInfo=null;resetPanelKeyboard();'), true);
  sc.eq('㉒ 늦게 끝나는 키보드 애니메이션까지 다시 잰다', FR.includes('[80,180,320,500,800,1200]'), true);
  has('㉒ 부모가 문턱과 무관한 보이는 끝(vBottom)을 보낸다', 'vTop:top,vBottom:top+height');
  has('㉒ 부모 뷰포트가 키보드를 시각 영역에서만 줄이도록 못박는다', 'viewport-fit=cover, interactive-widget=resizes-visual">');
  has('㉒ 출처가 null 인 환경에서도 보낸다(srcdoc)', 'const target=window.location.origin&&window.location.origin!=="null"?window.location.origin:"*";');
  has('㉒ 메시지는 보낸 창(iframe)으로 확인한다', 'if(e.source!==iframe?.contentWindow||(e.origin!==window.location.origin&&e.origin!=="null"))return;');
  sc.eq('㉒ 화면을 찌그러뜨리지 않고 패널을 들어 올린다(padding-bottom)', FR.includes('#modal[data-keyboard-open="true"]{padding-bottom:var(--keyboard-lift,0px)}'), true);
}

sc.done();
