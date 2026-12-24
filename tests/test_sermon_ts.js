// 설교 영상 타임스탬프 재생 (v26-1223-3, HB 시안 3안).
//
// 시트 두 칸 — '영상 타임스탬프(초)' · '영상 링크' — 을 읽어 전체화면 예배·날짜 줄 오른쪽 ▶ 가
// 그 초부터 화면 아래 도크에서 튼다. 명제 DB 는 AA · AB열, 암송 시트는 M · N열이다(이름으로 찾는다).
// 2026-12-20 라이프라인 명제 P0754~P0764 · 암송 9행에만 값이 있다.
//
// 지키는 것 —
//   ① 칸을 이름으로 찾고, 값 없는 줄은 ▶ 가 없다 (짐작하지 않는다)
//   ② 타임스탬프 영상(tsv)은 '설교 목록' 탭이 덮어쓰는 yt 와 따로 산다
//   ③ 그 칸이 없는 탭('성도 공유용')이 먼저 받은 값을 지우지 않는다
//   ④ 암송 시트에 '영상 링크' 열이 생겨도 설교 목록으로 잘못 알아보지 않는다
//   ⑤ 발행 · 구독 · 화면 조립(ACTIVE_VERSES · ALL_VERSES)까지 값이 간다
//   ⑥ ▶ 는 #vfCat 밖 형제 — 공유 이미지 · 시트 열기가 쓰는 #vfCat 글자는 그대로
//   ⑦ ▶ → 도크 → 다른 구절 → 닫기 흐름 (가짜 화면 · 가짜 유튜브)
const { SRC, slice, makeScorer } = require('./_load');
const sc = makeScorer();
const asVar = s => s.replace(/^(?:const|let) /gm, 'var ');
function z(n){return String(n).padStart(2,'0');}
global.document = global.document || { visibilityState: 'visible', addEventListener: () => {} };
global.showToast = () => {};
eval(asVar(slice('function _parseVDate(', 'function _looksLikeRef(')));
eval(slice('function _looksLikeRef(', 'function _sheetRowsSane'));
eval(asVar(slice('// ══ 명제집(설교 명제 DB) 시트 읽기', 'function _rowsToItems')));
eval(slice('function _rowsToItems(', '// 파일/직접용 임포트'));
eval(slice('function _verseIdentity(', '// 구글 시트 소스마다 고정 id'));
eval(slice('function _gSrcId(', '// srcInfo ='));
eval(slice('function _syncSheetVersesIntoColl(', 'function addCustomVerseFromForm'));
eval(asVar(slice('function _shareCopy(', '// 소유자의 모음 내용을 shared')));
function _bookOfRef(){return '';}
function _calKey(){return '2026-12-23';}

const VID = 'kvIfP4j0mO8', LIVE = 'LiveStream1';
// 이름을 YT 로 두지 말 것 — 아래 eval 한 플레이어 코드의 YT(유튜브 API 전역)를 가려 플레이어가 안 만들어진다
const ytUrl = (id, t) => 'https://www.youtube.com/watch?v=' + id + (t != null ? '&t=' + t + 's' : '');

console.log('시나리오 1 — 타임스탬프 칸 읽기 (_tsSec)');
{
  sc.eq('숫자 글', _tsSec('151'), 151);
  sc.eq('숫자 값', _tsSec(1335), 1335);
  sc.eq('소수는 버림', _tsSec('151.7'), 151);
  sc.eq('분:초', _tsSec('2:31'), 151);
  sc.eq('시:분:초', _tsSec('1:02:03'), 3723);
  sc.eq("'초' 붙은 글", _tsSec('151초'), 151);
  sc.eq('빈칸 = 없음', _tsSec(''), null);
  sc.eq('글 = 없음 (짐작 ✗)', _tsSec('설교 시작'), null);
  sc.eq('음수 = 없음', _tsSec(-3), null);
  sc.eq('분이 60 넘는 분:초:초 = 없음', _tsSec('1:75:00'), null);
  sc.eq('0초는 있음', _tsSec('0'), 0);
}

// 명제 DB — 실제 머리글 끝에 AA '영상 타임스탬프(초)' · AB '영상 링크' 가 붙은 모양
const PHEAD = ['명제 ID','날짜','카테고리','설교 제목','설교자','설교 본문','성경권','인용 본문','명제',
  '대표 문구 1','대표 문구 2','분류','대표 명제','핵심 주제','주제 태그','조직신학','성경신학/구속사',
  '성경 인물·소재','상황 태그','적용 대상','관련 본문','적용송','설교 흐름 위치','한 줄 요약','원문 상태',
  '데이터 상태','영상 타임스탬프(초)','영상 링크'];
const XHEAD = ['주제','상황/필요','명제','본문','분류','묵상 질문','설교 제목','날짜','명제 ID'];
const SHEAD = ['날짜','카테고리','설교 제목','설교자','영상 링크','영상 시각','주요 본문'];
const prow = (id, o = {}) => {
  const r = new Array(PHEAD.length).fill('');
  const put = (k, v) => { r[PHEAD.indexOf(k)] = v; };
  put('명제 ID', id); put('날짜', o.d || '2026-12-20'); put('카테고리', o.cat || '라이프라인');
  put('설교 제목', '메시아에 대한 하나님의 약속'); put('설교 본문', '사무엘하 7:1-29');
  put('명제', '명제 ' + id); put('데이터 상태', '활성');
  if (o.ts != null) put('영상 타임스탬프(초)', o.ts);
  if (o.link) put('영상 링크', o.link);
  return r;
};
const xrow = id => { const r = new Array(XHEAD.length).fill(''); r[XHEAD.indexOf('명제 ID')] = id;
  r[XHEAD.indexOf('명제')] = '명제 ' + id; r[XHEAD.indexOf('날짜')] = '2026-12-20';
  r[XHEAD.indexOf('설교 제목')] = '메시아에 대한 하나님의 약속'; return r; };

console.log('\n시나리오 2 — 명제 DB 의 AA · AB 를 이름으로 읽는다');
{
  const items = _rowsToItems([PHEAD,
    prow('P0754', { ts: '151', link: ytUrl(VID, 151) }),
    prow('P0755', { ts: 1335, link: 'https://youtu.be/' + VID + '?t=1335' }),
    prow('P0700', { d: '2026-12-13' })]);
  const by = Object.fromEntries(items.map(i => [i.pid, i]));
  sc.eq('P0754 초', by.P0754.ts, 151);
  sc.eq('P0754 영상 id (t= 붙은 주소)', by.P0754.tsv, VID);
  sc.eq('P0755 youtu.be 주소', [by.P0755.ts, by.P0755.tsv], [1335, VID]);
  sc.eq('값 없는 줄은 비어 있다', [by.P0700.ts, by.P0700.tsv], [null, '']);
  sc.eq('이 탭에 두 칸이 있었다고 적는다', [by.P0754._has.ts, by.P0754._has.tsv], [true, true]);
  const old = _rowsToItems([PHEAD.slice(0, 26), prow('P0001').slice(0, 26)]);
  sc.eq('칸이 없는 옛 탭 — 없었다고 적는다', [old[0]._has.ts, old[0]._has.tsv, old[0].ts], [false, false, null]);
}

console.log('\n시나리오 3 — 세 탭 동기화: 설교 목록이 yt 를 덮어도 타임스탬프 영상은 그대로');
{
  const g = [{ id: 'gP', name: '명제 DB' }, { id: 'gX', name: '성도 공유용' }, { id: 'gS', name: '설교 목록' }];
  const c = { id: '', name: '설교', verses: [], google: g };
  const db = (ts) => [PHEAD, prow('P0754', { ts, link: ytUrl(VID, 151) }), prow('P0760')];
  const list = [SHEAD, ['2026-12-20', '라이프라인', '메시아에 대한 하나님의 약속', '목사', ytUrl(LIVE), '', '']];
  const run = (ts) => _syncCollSheets(c, [{ g: g[0], rows: db(ts) }, { g: g[1], rows: [XHEAD, xrow('P0754'), xrow('P0760')] },
    { g: g[2], rows: list }]);
  run('151');
  const v = id => c.verses.find(x => x.pid === id);
  sc.eq('P0754 초 · 영상', [v('P0754').ts, v('P0754').tsv], [151, VID]);
  sc.eq('yt 는 설교 목록 것 (썸네일 그대로)', v('P0754').yt, LIVE);
  sc.eq('칸이 없는 성도 공유용이 지우지 않았다', v('P0754').ts, 151);
  sc.eq('값 없는 명제에는 칸이 생기지 않는다', ['ts' in v('P0760'), 'tsv' in v('P0760')], [false, false]);
  sc.eq('다시 받으면 수정 0', run('151').updated, 0);
  sc.eq('시트에서 초를 고치면 따라간다', (run('200'), v('P0754').ts), 200);
  run('');
  sc.eq('시트에서 지우면 앱에서도 지운다', 'ts' in v('P0754'), false);
}

// 암송 시트 — A~G 는 예전 그대로, M · N 에 두 칸
const VHEAD = ['카테고리','주제','본문','장절','태그','날짜','강조 문구','','','','','','영상 타임스탬프(초)','영상 링크'];
const vrow = (ref, ts, link) => { const r = new Array(VHEAD.length).fill('');
  r[0] = '12월 암송'; r[1] = '신뢰'; r[2] = '너는 마음을 다하여 여호와를 신뢰하고'; r[3] = ref; r[5] = '2026-12-20';
  if (ts != null) r[12] = ts; if (link) r[13] = link; return r; };

console.log('\n시나리오 4 — 암송 시트의 M · N');
{
  sc.eq('설교 목록으로 잘못 알아보지 않는다', _isSermonListSheet(VHEAD), false);
  sc.eq('진짜 설교 목록은 그대로 알아본다', _isSermonListSheet(SHEAD), true);
  // 암송 시트에 '설교 제목' 같은 열까지 있어도 — '본문' · '장절' 이 있으면 말씀 시트다
  sc.eq("'설교 제목' 열이 있는 암송 시트도 말씀 시트", _isSermonListSheet(VHEAD.slice(0, 7).concat(['설교 제목', '영상 타임스탬프(초)', '영상 링크'])), false);
  const items = _rowsToItems([VHEAD, vrow('잠언 3:5', '1335', ytUrl(VID, 1335)), vrow('잠언 3:6')]);
  sc.eq('두 줄 다 들어온다', items.length, 2);
  sc.eq('잠언 3:5 초 · 영상', [items[0].ts, items[0].tsv], [1335, VID]);
  sc.eq('잠언 3:6 은 없음', [items[1].ts, items[1].tsv], [null, '']);
  sc.eq('다른 칸은 예전 그대로 읽는다', [items[0].cat, items[0].ref, items[0].d], ['12월 암송', '잠언 3:5', '2026-12-20']);
  const c = { id: '', name: '암송', verses: [], google: [{ id: 'gV' }] };
  _syncSheetVersesIntoColl(c, items, { kind: 'google', gid: 'gV' });
  sc.eq('모음에 초 · 영상이 든다', [c.verses[0].ts, c.verses[0].tsv], [1335, VID]);
  sc.eq('없는 줄에는 칸이 안 생긴다', 'ts' in c.verses[1], false);
  // 머리글 없는 시트 — 자리(M · N)로 짐작하지 않는다
  const bare = _rowsToItems([vrow('잠언 3:5', '1335', ytUrl(VID))]);
  sc.eq('머리글이 없으면 읽지 않는다', [bare[0].ts, bare[0].tsv], [undefined, undefined]);
  // 두 칸이 없는 옛 암송 시트 — 예전과 한 글자도 같게
  const plain = _rowsToItems([VHEAD.slice(0, 7), vrow('잠언 3:5').slice(0, 7)]);
  sc.eq('옛 암송 시트 항목 모양 그대로', Object.keys(plain[0]).sort(), ['cat','d','hi','krText','ref','row','tags','topic']);
}

console.log('\n시나리오 5 — 발행 · 구독 · 화면 조립까지 간다');
{
  const out = _sharedVerseOut({ ref: '잠언 3:5', krText: '말씀', ts: 1335, tsv: VID, gid: 'g', row: 3 });
  sc.eq('발행에 실린다', [out.ts, out.tsv], [1335, VID]);
  const back = _sharedVerseIn(out);
  sc.eq('구독에도', [back.ts, back.tsv], [1335, VID]);
  const none = _sharedVerseOut({ ref: '잠언 3:6', krText: '말씀' });
  sc.eq('없으면 안 싣는다', ['ts' in none, 'tsv' in none], [false, false]);
  sc.eq('0초도 싣는다', _sharedVerseOut({ ref: 'x 1:1', krText: 'y', ts: 0, tsv: VID }).ts, 0);
  const av = slice('function ACTIVE_VERSES(', 'function ACTIVE_TOTAL(');
  const all = slice('function ALL_VERSES(', 'function VERSE_TOTAL(');
  sc.eq('ACTIVE_VERSES 가 ts · tsv 를 조립한다', /ts:\(typeof v\.ts==='number'/.test(av) && /tsv:v\.tsv/.test(av), true);
  sc.eq('ALL_VERSES 도', /ts:\(typeof c\.ts==='number'/.test(all) && /tsv:c\.tsv/.test(all), true);
}

console.log('\n시나리오 6 — 화면 자리 (#vfCat 밖 형제 · 도크는 전체화면 안)');
{
  const vf = SRC.slice(SRC.indexOf('<div id="verseFull"'), SRC.indexOf('<!-- There — 기도·예배 전체화면'));
  sc.eq('#vfCat 은 빈 칸 그대로 (글자는 JS 가)', /<div id="vfCat" onclick="vfCatTap\(\)"><\/div>/.test(vf), true);
  const row = vf.slice(vf.indexOf('<div class="vf-catrow">'), vf.indexOf('<div id="vfTopic"'));
  sc.eq('▶ 는 예배·날짜 줄 안, #vfCat 뒤', row.indexOf('id="vfCat"') >= 0 && row.indexOf('id="vfTsBtn"') > row.indexOf('id="vfCat"'), true);
  sc.eq('▶ 는 처음엔 숨김', /id="vfTsBtn" type="button" hidden/.test(row), true);
  // 재생 중 그림 = 펼친 책 + 피어오르는 점 (v26-1224-4, HB — 예전 이퀄라이저 막대 셋)
  const book = row.slice(row.indexOf('<svg class="vf-tsbook"'), row.indexOf('</svg>', row.indexOf('<svg class="vf-tsbook"')));
  sc.eq('▶ 안에 책 그림이 있다', book.length > 0 && /<path d="/.test(book), true);
  sc.eq('책에서 오르는 점 여럿', (book.match(/<circle /g) || []).length >= 3, true);
  sc.eq('옛 이퀄라이저 막대는 없다', /vf-tseq|vfTsEq/.test(SRC), false);
  const bcss = SRC.slice(SRC.indexOf('/* ── 설교 영상 ▶'), SRC.indexOf('/* 컴퓨터(마우스)에서만 ▶ 위에 올리면'));
  sc.eq('책 · 점은 한 색 (currentColor)', /\.vf-tsbook path\{[^}]*stroke:currentColor/.test(bcss) && /\.vf-tsbook circle\{[^}]*fill:currentColor/.test(bcss), true);
  sc.eq('재생 중에만 책 · 그때 ▶ 숨김', /\.vf-tsbtn\.on \.vf-tsbook\{display:block\}/.test(bcss) && /\.vf-tsbtn\.on \.vf-tstri\{display:none\}/.test(bcss), true);
  sc.eq('멈추면 점도 멈춤', /#verseFull:not\(\.vf-playing\) \.vf-tsbook circle\{animation-play-state:paused\}/.test(bcss), true);
  sc.eq('점은 시차를 두고 오른다', (bcss.match(/\.vf-tsbook circle:nth-of-type\(\d\)\{[^}]*animation-delay:-/g) || []).length >= 3, true);
  sc.eq('책은 칸 위에 겹쳐 그림 (줄 높이 그대로)', /\.vf-tsbook\{[^}]*position:absolute/.test(bcss) && /\.vf-tsico\{position:relative;display:grid;place-items:center;width:\.706em;height:\.824em;\}/.test(bcss), true);
  sc.eq('움직임 줄이기면 점을 세운다', /@media \(prefers-reduced-motion:reduce\)\{[^\n]*\.vf-tsbook circle\{animation:none/.test(SRC), true);
  sc.eq('도크가 전체화면 안에 있다', vf.indexOf('id="vfDock"') > 0, true);
  sc.eq('도크 버튼 넷 (재생 · 유튜브 · 접기 · 닫기)', ['vfpPP', 'vfpYt', 'vfpFold', 'vfpClose'].every(id => vf.indexOf('id="' + id + '"') > 0), true);
  const close = slice('function closeVerseFull(', 'function _vfSyncPageBg(');
  sc.eq('전체화면을 닫으면 도크도 닫는다', /_vfpClose\(false\)/.test(close), true);
  const ges = slice('function _initVerseFullGestures(', "//  말씀 타일 그리드");
  sc.eq('넘기기 · 길게 누르기가 ▶ · 도크를 비켜 간다', /closest\('\.vf-tsbtn,\.vf-dock'\)\)\{dropDrag\(\);onAct=true;return;\}/.test(ges), true);
  sc.eq('두 번 탭(좋아요)도 도크를 비켜 간다', /#vfClose,\.vf-dock'\)\)return;/.test(ges), true);
  const render = slice('function _verseFullRender(', 'function _vfRenderRef(');
  sc.eq('구절을 그릴 때마다 ▶ 를 맞춘다', /_vfpSync\(v\)/.test(render), true);
  // 호버 말풍선은 마우스 화면에서만 (HB 12/23 — 폰 터치에서는 안 뜸)
  const css = SRC.slice(SRC.indexOf('/* 컴퓨터(마우스)에서만 ▶ 위에 올리면'), SRC.indexOf('/* ── 인앱 플레이어 도크'));
  sc.eq('말풍선 CSS 는 hover:hover · pointer:fine 안에만', /@media \(hover:hover\) and \(pointer:fine\)\{[\s\S]*\.vf-tsbtn\[data-tip\]:hover::after/.test(css), true);
  sc.eq('말풍선 글은 data-tip 에서', /content:attr\(data-tip\)/.test(css), true);
  sc.eq('말풍선 CSS 가 그 덩어리 밖에 없다', (SRC.match(/\.vf-tsbtn\[data-tip\]/g) || []).length, 2);
}

console.log('\n시나리오 7 — ▶ → 도크 → 다른 구절 → 닫기 (가짜 화면 · 가짜 유튜브)');
{
  // ── 아주 작은 가짜 화면 ──
  const els = {};
  const mkEl = id => {
    const cls = new Set(), attr = {}, style = { setProperty(k, v) { style[k] = v; }, removeProperty(k) { delete style[k]; } };
    const kids = [];
    const e = { id, hidden: false, textContent: '', href: '#', offsetHeight: 300, style, kids, dataset: {},
      classList: { toggle: (c, on) => { (on === undefined ? !cls.has(c) : on) ? cls.add(c) : cls.delete(c); }, add: c => cls.add(c),
        remove: (...c) => c.forEach(x => cls.delete(x)), contains: c => cls.has(c) },
      setAttribute: (k, v) => { attr[k] = String(v); }, getAttribute: k => attr[k],
      addEventListener: (t, f) => { e['on_' + t] = f; },
      replaceChildren: (...c) => { kids.length = 0; kids.push(...c); }, contains: c => kids.includes(c), append: (...c) => kids.push(...c),
      _cls: cls };
    return e;
  };
  ['vfTsBtn', 'vfDock', 'verseFull', 'vfpRatio', 'vfpErr', 'vfpTime', 'vfpTitle', 'vfpPP', 'vfpYt', 'vfpFold', 'vfpClose', 'vfPTitle']
    .forEach(id => { els[id] = mkEl(id); });
  els.vfTsBtn.hidden = true; els.vfDock.hidden = true; els.vfpErr.hidden = true;
  els.vfPTitle.textContent = '이해해야만 순종?';
  global.document = { getElementById: id => els[id] || null, createElement: () => mkEl('iframe'),
    head: { append() {} }, addEventListener() {}, visibilityState: 'visible' };
  global.location = { protocol: 'https:', origin: 'https://block7.my', href: 'https://block7.my/' };
  global.requestAnimationFrame = f => f();
  global.setTimeout = global.setTimeout;
  const calls = [];
  global.YT = { Player: function (fr, o) { this.fr = fr; this.t = 0; this.state = -1;
    this.seekTo = s => { calls.push(['seek', s]); this.t = s; }; this.playVideo = () => { calls.push(['play']); this.state = 1; };
    this.pauseVideo = () => { calls.push(['pause']); this.state = 2; }; this.getPlayerState = () => this.state;
    this.getCurrentTime = () => this.t; this.destroy = () => calls.push(['destroy']);
    setImmediate(() => o.events.onReady()); } };
  global.window = { YT: global.YT, requestIdleCallback: () => {}, addEventListener() {}, matchMedia: () => ({ matches: true }) };
  global.matchMedia = global.window.matchMedia;
  let cur = null;
  global._vfCurrentVerse = () => cur;
  global._vfIsProp = v => !!(v && v.pid);
  eval(asVar(slice('function _vfTsOf(', '// 장절 하나를 눌렀을 때')));

  const P1 = { pid: 'P0754', krText: '이해가 순종의 조건이라면', topic: '메시아', ts: 151, tsv: VID };
  const P2 = { pid: 'P0760', krText: '다른 명제', ts: 1200, tsv: VID };
  const V1 = { ref: '잠언 3:5', krText: '너는 마음을 다하여', ts: 1335, tsv: VID };
  const NO = { pid: 'P0700', krText: '타임스탬프 없음' };
  const YTONLY = { pid: 'P0701', krText: '링크는 설교 목록만', ts: 30, yt: LIVE };

  cur = NO; _vfpSync(NO);
  sc.eq('타임스탬프 없는 항목 — ▶ 숨김', els.vfTsBtn.hidden, true);
  sc.eq('숨긴 ▶ 에는 말풍선 글도 없다', 'tip' in els.vfTsBtn.dataset, false);
  sc.eq('초만 있고 영상 id 가 설교 목록 것뿐이면 그것으로', _vfTsOf(YTONLY), { id: LIVE, sec: 30 });
  sc.eq('영상 id 가 이상하면 숨김', _vfTsOf({ ts: 10, tsv: 'bad' }), null);
  cur = P1; _vfpSync(P1);
  sc.eq('타임스탬프 있는 항목 — ▶ 보임', els.vfTsBtn.hidden, false);
  sc.eq('읽는 이름', els.vfTsBtn.getAttribute('aria-label'), '명제 설교 2:31부터 재생');
  sc.eq('컴퓨터 호버 말풍선 (mm:ss)', els.vfTsBtn.dataset.tip, '설교 2:31로 바로가기');
  { const H = { pid: 'P0799', krText: '긴 설교', ts: 3723, tsv: VID };
    _vfpSync(H);
    sc.eq('1시간 넘으면 h:mm:ss', els.vfTsBtn.dataset.tip, '설교 1:02:03로 바로가기');
    _vfpSync(NO);
    sc.eq('타임스탬프 없는 구절로 가면 말풍선 글을 걷는다', 'tip' in els.vfTsBtn.dataset, false);
    _vfpSync(P1); }
  sc.eq('도크가 닫혀 있으면 꺼짐', els.vfTsBtn._cls.has('on'), false);

  _vfpGo();
  sc.eq('도크가 열린다', [els.vfDock.hidden, els.verseFull._cls.has('vf-has-player')], [false, true]);
  sc.eq('본문을 도크 높이만큼 올린다', els.verseFull.style['--vf-dock'], '300px');
  sc.eq('▶ 가 켜진다 (책 그림)', els.vfTsBtn._cls.has('on'), true);
  sc.eq('도크 시간 · 제목', [els.vfpTime.textContent, els.vfpTitle.textContent], ['명제 · 2:31', '이해해야만 순종?']);
  sc.eq('유튜브 앱으로 열기 = 그 초', els.vfpYt.href, ytUrl(VID, 151));
  sc.eq('iframe 이 그 초에서 시작', /\/embed\/kvIfP4j0mO8\?.*start=151/.test(els.vfpRatio.kids[0].src), true);

  // 가짜 유튜브의 onReady 가 먼저 돌게 한 박자 늦게 본다
  setTimeout(() => {
    sc.eq('준비되면 그 초로 가서 튼다', calls.slice(0, 2), [['seek', 151], ['play']]);
    // 다른 구절로 넘기면 ▶ 는 꺼진 모양 (도크는 그대로 재생)
    cur = V1; _vfpSync(V1);
    sc.eq('다른 구절 — ▶ 꺼짐 · 도크 그대로', [els.vfTsBtn._cls.has('on'), els.vfDock.hidden], [false, false]);
    sc.eq('암송 읽는 이름', els.vfTsBtn.getAttribute('aria-label'), '암송 설교 22:15부터 재생');
    calls.length = 0;
    _vfpGo();
    sc.eq('같은 영상이면 플레이어를 새로 만들지 않고 그 초로', calls, [['seek', 1335], ['play']]);
    sc.eq('도크 표시가 암송으로', [els.vfpTime.textContent, els.vfpTitle.textContent], ['암송 · 22:15', '잠언 3:5']);
    // '유튜브 앱으로 열기' — 지금 재생 자리에서, 인앱은 멈춤
    calls.length = 0;
    els.vfpYt.on_click({ stopPropagation() {} });
    sc.eq('유튜브 앱으로 열면 인앱은 멈춘다', calls, [['pause']]);
    sc.eq('지금 자리(t=초)로 연다', els.vfpYt.href, ytUrl(VID, 1335));
    // 접기
    els.vfpFold.onclick({ stopPropagation() {} });
    sc.eq('접기', [els.vfDock._cls.has('folded'), els.verseFull._cls.has('vf-dock-folded'), els.vfpFold.getAttribute('aria-label')],
      [true, true, '영상 펼치기']);
    // 닫기 (움직임 줄이기 = 곧바로)
    calls.length = 0;
    els.vfpClose.onclick({ stopPropagation() {} });
    sc.eq('닫으면 플레이어를 버린다', calls, [['destroy']]);
    sc.eq('닫으면 도크 · 자리 올림이 걷힌다', [els.vfDock.hidden, els.verseFull._cls.has('vf-has-player'), '--vf-dock' in els.verseFull.style],
      [true, false, false]);
    sc.eq('▶ 는 꺼짐', els.vfTsBtn._cls.has('on'), false);
    sc.eq('도크가 닫히면 _vfpOpen 거짓', _vfpOpen(), false);
    sc.done();
  }, 20);
}
