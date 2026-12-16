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
has('④ 7개 상한', 'array.length >= SLOT_COUNT');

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

sc.done();
