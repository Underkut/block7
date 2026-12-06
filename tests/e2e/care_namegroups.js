// 심방 노트 1129-4 F — 이름 알약 묶음 ★ · 셀 · ㄱ · ㄴ-ㅅ · ㅇ · ㅈ-ㅎ (node tests/e2e/care_namegroups.js)
// 가짜 구글 시트는 care_write.js 의 것을 빌려 쓴다. 이름은 모두 지어낸 것.
//  ① 출석 탭 위 — 묶음 여섯 · 처음엔 ★(바로 적을 분 그대로: + · 알약) · 예전 '바로 적을 분' 은 ★ 안에만
//  ② 초성 묶음 — 그 묶음 이름만 가나다 · 영문은 ㅈ-ㅎ 끝 · 누르면 그 이름으로 출석 입력 창
//  ③ 출석 입력 — 이름 칸 아래 같은 묶음(최근 이름 줄 · 셀 단추 대신) · 누르면 넣고 다시 누르면 뺌(여럿) · 이름 칸을 고치면 눌린 모양이 따라감
//  ④ 셀 — 셀 명단(셀 단추와 같은 CELLS)을 셀마다 · 입력에선 '셀 전체' · 출석 탭 위에선 누르면 입력 창 · 로그인 없으면 한 줄 알림
//  ⑤ 손가락 따라 넘기기 — 왼쪽으로 밀면 다음 묶음 · 짧게 밀면 제자리 · 맨 앞에서 오른쪽은 고무줄(그대로) · 왼쪽 가장자리는 건드리지 않음
//  ⑦ 설정의 보관 기준 — 기준 앞 기록뿐인 분은 초성 묶음에서 뺌(1206-3)
//  ⑧ 묶음 판 아래 손잡이로 판 높이 조정(1206-3)
//  ⑥ 오류 없음
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), vm = require('vm');
const FILE = 'file://' + path.join(__dirname, '..', '..', 'care', 'index.html');
{ const src = fs.readFileSync(path.join(__dirname, 'care_write.js'), 'utf8'), a = src.indexOf('// ── 가짜 시트 ──'), b = src.indexOf('(async () => {');
  if (a < 0 || b < a) { console.log('✗ care_write.js 에서 가짜 시트 구간을 찾지 못했습니다'); process.exit(1); }
  vm.runInThisContext(src.slice(a, b)); }
let pass = 0, fail = 0;
const eq = (name, got, want) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a === b) { pass++; console.log('  ✓', name); } else { fail++; console.log('  ✗', name, '\n    결과:', a, '\n    기대:', b); } };

(async () => {
  const b = await chromium.launch();
  const H = ['출석ID', '날짜', '성도', '예배 · 모임', '언제 왔나', '언제 보였나', '언제 갔나', '자리', '함께', '섬김', '메모', '적은 시각', '구분'];
  const row = (id, n) => H.map(k => ({ '출석ID': id, '성도': n, '날짜': '2026-11-08', '예배 · 모임': '주일 2부' })[k] || '');
  SHEET.tabs.push({ id: 71, title: '출석 선택지', cols: 26, rows: [['칸', '값', '시간'], ['예배 · 모임', '주일 2부', ''], ['바로 적을 분', '하늘'], ['바로 적을 분', '나래']] });
  SHEET.tabs.push({ id: 72, title: '출석', cols: 26, rows: [H].concat(['가온', '까치', '나래', '시온', '아라', '자람', '하늘', 'Kate'].map((n, i) => row('T' + i, n))) });
  const ctx = await b.newContext({ viewport: { width: 390, height: 860 }, hasTouch: true, timezoneId: 'Asia/Seoul' });
  const page = await ctx.newPage();
  page.errs = []; page.on('pageerror', e => page.errs.push(e.message));
  page.on('dialog', d => d.accept());
  await page.route(/.*/, r => (r.request().url().startsWith('file:') ? r.continue() : route(r)));
  await page.addInitScript(() => { matchMedia = q => ({ matches: q.includes('reduce'), addEventListener() {}, addListener() {} }); });
  await page.goto(FILE); await page.waitForTimeout(400);
  await page.evaluate(() => { USER = { email: 'test@example.com', uid: 'u', getIdToken: async () => 'x' }; AUTH_READY = true;
    save({ sheet: { id: 'S', name: '시험 시트' }, form: { id: 'F', name: '시험 폼' } });
    DB = { doc: p => ({ set: async () => {}, get: async () => ({ exists: false }) }) }; });
  await page.evaluate(() => googleStatus()); await page.waitForFunction(() => DATA.state === 'ok', null, { timeout: 15000 });
  await page.evaluate(() => { S.layers = []; S.view = 'attend'; render(); }); await page.waitForTimeout(300);
  const LY = '#layers > .layer:last-child';
  const tabs = sel => page.$$eval(sel + ' .ngtabs button', x => x.map(e => [e.textContent, e.getAttribute('aria-selected')]));
  const pills = (sel, act) => page.$$eval(sel + ' .ngpane [data-act="' + act + '"]', x => x.map(e => e.dataset.v));
  const pressed = sel => page.$$eval(sel + ' .ngpane [data-act="ngpick"][aria-pressed="true"]', x => x.map(e => e.dataset.v));
  const name = () => page.evaluate(() => topLayer() && topLayer().form.name);

  // ① 출석 탭 위
  eq('① 묶음 여섯 · 처음엔 ★', await tabs('#app'), [['★', 'true'], ['셀', 'false'], ['ㄱ', 'false'], ['ㄴ-ㅅ', 'false'], ['ㅇ', 'false'], ['ㅈ-ㅎ', 'false']]);
  eq('① ★ = 바로 적을 분(차례 그대로) · + 단추 · 예전 자리는 ★ 안에만', [await page.$$eval('#app .ngpane .favs [data-act="favgo"]', x => x.map(e => e.dataset.v)), await page.$$eval('#app .ngpane .favs [data-act="aoptadd"]', x => x.length), await page.$$eval('#app .favs', x => x.length)], [['하늘', '나래'], 1, 1]);

  // ② 초성 묶음
  await page.click('#app .ngtabs [data-v="g"]'); await page.waitForTimeout(250);
  const g = await pills('#app', 'favgo');
  eq('② ㄱ — 가온 · 까치(쌍자음은 앞 자음) · 모두 ㄱ 묶음 · 가나다', [g.includes('가온') && g.includes('까치'), await page.evaluate(l => l.every(n => nameGroupOf(n) === 'g'), g), JSON.stringify(g) === JSON.stringify(g.slice().sort((a, b) => a.localeCompare(b, 'ko')))], [true, true, true]);
  eq('② 묶음 이름이 앱의 판단과 같다(nameGroups)', JSON.stringify(g) === JSON.stringify(await page.evaluate(() => nameGroups(ngNames(), ATTO().fav, []).g)), true);
  await page.click('#app .ngtabs [data-v="j"]'); await page.waitForTimeout(250);
  const j = await pills('#app', 'favgo');
  eq('② ㅈ-ㅎ — 자람 · 하늘 · 영문은 끝', [j.includes('자람'), j.includes('하늘'), j[j.length - 1]], [true, true, 'Kate']);
  eq('② 출석 탭 위 알약은 끌기 묶음(.pills) 밖 — 초성 묶음은 순서 바꾸기 · 메뉴 없음', await page.$$eval('#app .ngpane .pills', x => x.length), 0);
  await page.click('#app .ngpane [data-act="favgo"][data-v="자람"]'); await page.waitForTimeout(300);
  eq('② 누르면 그 이름으로 출석 입력 창', [await page.evaluate(() => topLayer() && topLayer().type), await name()], ['attedit', '자람']);

  await page.evaluate(() => { DATA.pray = { people: ['기도만'] }; S.ngTab = 'g'; render(); }); await page.waitForTimeout(200);
  eq('② 기도노트 명단에만 있는 이름은 묶음에 없음 · 이름 후보에는 그대로', [(await pills('#app', 'favgo')).includes('기도만'), await page.evaluate(() => attNames().includes('기도만'))], [false, true]);
  eq('② 4c 시안 A — 이름 묶음 · 출석 기록이 각자 바탕 카드', await page.$$eval('#app .acard', x => x.map(e => e.firstElementChild.className)), ['ngbox', 'dhead']);
  eq('② 탭 글자 가운데', await page.$eval('#app .ngtabs button', e => getComputedStyle(e).justifyContent), 'center');
  // ③ 출석 입력
  await page.evaluate(() => { S.layers = []; S.ngTab = 'star'; render(); openAttEdit(null, ''); }); await page.waitForTimeout(300);
  eq('③ 이름 칸 아래 묶음 · 최근 이름 줄 · 셀 단추는 없음', [await page.$$eval(LY + ' .fld .ngbox', x => x.length), await page.$$eval(LY + ' .recent', x => x.length), await page.$$eval(LY + ' .cellbtn', x => x.length)], [1, 0, 0]);
  eq('③ ★ = 바로 적을 분(누르는 알약 · + 하나)', [await pills(LY, 'ngpick'), await page.$$eval(LY + ' .ngpane [data-act="aoptadd"]', x => x.length)], [['하늘', '나래'], 1]);
  // 1206-3 ③ 입력 창 ★ 에서 + 로 더하기(예전엔 + 가 없어 안 됐다)
  await page.click(LY + ' .ngpane [data-act="aoptadd"]'); await page.waitForTimeout(200);
  eq('③ + → 그 자리에 새 알약 칸 · 칸에 커서', await page.evaluate(() => { const i = document.querySelector('#layers > .layer:last-child .ngpane [data-optadd="fav"]'); return !!i && document.activeElement === i; }), true);
  await page.keyboard.type('누리'); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  eq('③ 바로 적을 분 끝에 더해짐 · 이 기록 이름 칸에도 · form.fav 같은 엉뚱한 칸 없음 · 창은 그대로', [await page.evaluate(() => ATTO().fav), await name(), await page.evaluate(() => 'fav' in topLayer().form), await page.evaluate(() => topLayer().type)], [['하늘', '나래', '누리'], '누리', false, 'attedit']);
  eq('③ 더한 알약은 눌린 모양', await pressed(LY), ['누리']);
  eq('③ 시트 출석 선택지 탭에 한 줄', SHEET.tabs.find(t => t.title === '출석 선택지').rows.filter(r => r[0] === '바로 적을 분').map(r => r[1]), ['하늘', '나래', '누리']);
  await page.click(LY + ' [data-act="ngpick"][data-v="누리"]'); await page.waitForTimeout(150);
  await page.click(LY + ' [data-act="ngpick"][data-v="나래"]'); await page.waitForTimeout(150);
  await page.click(LY + ' [data-act="ngpick"][data-v="하늘"]'); await page.waitForTimeout(150);
  eq('③ 여럿 고르기 — 차례대로 이름 칸에 · 눌린 모양', [await name(), await page.inputValue(LY + ' [data-f="name"]'), await pressed(LY)], ['나래, 하늘', '나래, 하늘', ['하늘', '나래']]);
  await page.click(LY + ' [data-act="ngpick"][data-v="나래"]'); await page.waitForTimeout(150);
  eq('③ 다시 누르면 뺌', [await name(), await pressed(LY)], ['하늘', ['하늘']]);
  await page.click(LY + ' .ngtabs [data-v="o"]'); await page.waitForTimeout(250);
  eq('③ 묶음을 바꿔도 이름은 그대로 · ㅇ 묶음', [await name(), (await pills(LY, 'ngpick')).includes('아라'), await tabs(LY).then(t => t.find(x => x[1] === 'true')[0])], ['하늘', true, 'ㅇ']);
  await page.click(LY + ' [data-act="ngpick"][data-v="아라"]'); await page.waitForTimeout(150);
  eq('③ 다른 묶음에서 더 넣기', await name(), '하늘, 아라');
  await page.fill(LY + ' [data-f="name"]', '하늘'); await page.waitForTimeout(150);
  eq('③ 이름 칸을 손으로 고치면 눌린 모양이 따라감', await pressed(LY), []);
  await page.evaluate(() => { S.layers = []; render(); openAttEdit('T0'); }); await page.waitForTimeout(250);
  eq('③ 고치기 창에는 묶음 없음(한 분 기록)', await page.$$eval(LY + ' .ngbox', x => x.length), 0);

  // ④ 셀
  await page.evaluate(() => { S.layers = []; S.ngTab = 'cell'; Object.assign(CELLS, { state: 'none', groups: null }); render(); openAttEdit(null, ''); }); await page.waitForTimeout(300);
  eq('④ 로그인 없으면 한 줄 알림 · 셀 inside 열기', [await page.$eval(LY + ' .ngpane', e => e.textContent.includes('셀 inside 로그인이 없습니다')), await page.$$eval(LY + ' .ngpane a[href="../cell/"]', x => x.length)], [true, 1]);
  await page.evaluate(() => { Object.assign(CELLS, { state: 'ok', groups: [{ id: 'c1', name: '가온 셀', leaders: ['가온'], members: ['다온', '라온'] }, { id: 'c2', name: '빛 셀', leaders: ['보미'], members: [] }] }); render(); }); await page.waitForTimeout(200);
  eq('④ 셀마다 이름 · 셀 전체 단추', [await page.$$eval(LY + ' .ngcell span', x => x.map(e => e.textContent)), await pills(LY, 'ngpick'), await page.$$eval(LY + ' [data-act="ngcellall"]', x => x.length)], [['가온 셀', '빛 셀'], ['가온', '다온', '라온', '보미'], 2]);
  await page.click(LY + ' [data-act="ngpick"][data-v="라온"]'); await page.waitForTimeout(150);
  await page.click(LY + ' [data-act="ngcellall"][data-v="c1"]'); await page.waitForTimeout(250);
  eq('④ 셀 전체 — 있는 이름은 두 번 안 넣음 · 창은 그대로', [await name(), await page.evaluate(() => topLayer().type)], ['라온, 가온, 다온', 'attedit']);
  eq('④ 셀 이름도 초성 묶음에(ㄴ-ㅅ 에 다온 · 보미)', await page.evaluate(() => nameGroups(ngNames(), ATTO().fav, ngCellNames()).n.filter(n => ['다온', '보미'].includes(n))), ['다온', '보미']);
  await page.evaluate(() => { S.layers = []; render(); }); await page.waitForTimeout(200);
  eq('④ 출석 탭 위에서도 같은 셀 묶음(셀 전체 없음)', [await pills('#app', 'favgo'), await page.$$eval('#app [data-act="ngcellall"]', x => x.length)], [['가온', '다온', '라온', '보미'], 0]);
  await page.click('#app .ngpane [data-act="favgo"][data-v="보미"]'); await page.waitForTimeout(300);
  eq('④ 누르면 그 이름으로 입력 창', [await page.evaluate(() => topLayer() && topLayer().type), await name()], ['attedit', '보미']);

  // ⑤ 손가락 따라 넘기기 (화면 위 출석 탭에서)
  await page.evaluate(() => { S.layers = []; S.ngTab = 'star'; render(); }); await page.waitForTimeout(200);
  const swipe = (dx, x0 = 200) => page.evaluate(async ([dx, x0]) => {
    const p = document.querySelector('#app .ngpane'), r = p.getBoundingClientRect(), y = r.top + 10;
    const T = x => new Touch({ identifier: 1, target: p, clientX: x, clientY: y });
    const fire = (type, x) => p.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [T(x)], changedTouches: [T(x)] }));
    fire('touchstart', x0);
    for (let i = 1; i <= 6; i++) { fire('touchmove', x0 + dx * i / 6); await new Promise(r => setTimeout(r, 60)); }
    fire('touchend', x0 + dx); await new Promise(r => setTimeout(r, 500));
    return S.ngTab || 'star';
  }, [dx, x0]);
  eq('⑤ 맨 앞(★)에서 오른쪽으로 — 고무줄, 그대로', await swipe(160), 'star');
  eq('⑤ 짧게 밀면 제자리', await swipe(-40), 'star');
  eq('⑤ 왼쪽으로 밀면 다음 묶음(셀)', await swipe(-170), 'cell');
  eq('⑤ 한 번 더 → ㄱ', await swipe(-170), 'g');
  eq('⑤ 오른쪽으로 → 셀로 돌아옴', await swipe(170), 'cell');
  eq('⑤ 왼쪽 가장자리에서 시작하면 건드리지 않음(겹 화면 닫기 손짓 자리)', await swipe(-170, 10), 'cell');
  eq('⑤ 넘긴 뒤 판이 제자리(옮김 · 옅음 없음)', await page.$eval('#app .ngpane', e => [e.style.transform, e.style.opacity]), ['', '']);
  eq('⑤ 넘긴 묶음이 탭 표시와 같다', (await tabs('#app')).find(x => x[1] === 'true')[0], '셀');

  // ⑦ 1206-3 보관 기준 — 설정 '보관' 이 시험 출석(11/8)보다 뒤면 초성 묶음에서 빠짐 · ★(바로 적을 분)은 그대로
  await page.evaluate(() => { saveCfg({ cutoff: '2026-12-01' }); rebuild(); S.layers = []; S.ngTab = 'g'; render(); }); await page.waitForTimeout(200);
  const g7 = await pills('#app', 'favgo');
  await page.evaluate(() => { S.ngTab = 'j'; render(); }); await page.waitForTimeout(200);
  eq('⑦ 기준 앞 기록뿐인 분은 빠짐(ㄱ 에 까치 없음 · 셀 명단 가온은 그대로 · ㅈ-ㅎ 에 자람 없음) · ★ 이름(하늘)은 그대로', [g7.filter(n => ['가온', '까치'].includes(n)), (await pills('#app', 'favgo')).filter(n => ['자람', '하늘'].includes(n))], [['가온'], ['하늘']]);
  await page.evaluate(() => { saveCfg({ cutoff: '' }); rebuild(); S.ngTab = 'g'; render(); }); await page.waitForTimeout(200);
  eq('⑦ 보관 안 함으로 돌리면 다시 보임', (await pills('#app', 'favgo')).includes('까치'), true);

  // ⑧ 1206-3 묶음 판 아래 손잡이 — 끌어 높이 조정 · 이 기기에만 · 다시 그려도 그대로 · 내용보다 크게는 안 감 · 두 번 누르면 처음
  await page.evaluate(() => { window._ao0 = DATA.attOpts; DATA.attOpts = Object.assign({}, DATA.attOpts, { fav: ATTO().fav.concat(Array.from({ length: 40 }, (_, i) => '이름' + i)) }); S.layers = []; S.ngTab = 'star'; render(); }); await page.waitForTimeout(200);
  const ph = () => page.$eval('#app .ngpane', e => Math.round(e.getBoundingClientRect().height));
  const drag = async dy => { const r = await page.$eval('#app .nghandle', e => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
    await page.mouse.move(r[0], r[1]); await page.mouse.down(); for (let i = 1; i <= 5; i++) await page.mouse.move(r[0], r[1] + dy * i / 5); await page.mouse.up(); await page.waitForTimeout(250); };
  eq('⑧ 손잡이 하나 · 판 바로 아래', await page.$$eval('#app .ngbox > .nghandle', x => x.length), 1);
  const h0 = await ph(); await drag(-(h0 - 40));
  eq('⑧ 위로 끌면 판이 작아짐(맨 아래 56px 까지) · 이 기기에 저장 · 계정 칸 아님', [await ph(), await page.evaluate(() => saved().ngH), await page.evaluate(() => CFG_FIELDS.includes('ngH'))], [56, 56, false]);
  await page.evaluate(() => render()); await page.waitForTimeout(150);
  eq('⑧ 다시 그려도 그 높이 · 입력 창 묶음도 같은 높이', [await ph(), await page.evaluate(() => { openAttEdit(null, ''); return new Promise(r => setTimeout(() => r(Math.round(document.querySelector('#layers > .layer:last-child .ngpane').getBoundingClientRect().height)), 200)); })], [56, 56]);
  await page.evaluate(() => { S.layers = []; render(); }); await page.waitForTimeout(150);
  const full = await page.$eval('#app .ngpane', e => e.scrollHeight);
  await drag(600);
  eq('⑧ 아래로 많이 끌어도 내용 높이까지만', [await ph(), await page.evaluate(() => saved().ngH)], [full, full]);
  eq('⑧ 끄는 동안 묶음이 넘어가지 않음', await page.evaluate(() => S.ngTab || 'star'), 'star');
  await page.dblclick('#app .nghandle'); await page.waitForTimeout(200);
  eq('⑧ 두 번 누르면 처음 높이(저장 지움)', [await page.evaluate(() => saved().ngH), await page.$eval('#app .ngpane', e => e.style.maxHeight)], [0, '']);
  eq('⑧ 처음 높이 = 196px(예전 그대로)', await ph(), 196);
  await page.evaluate(() => { DATA.attOpts = window._ao0; render(); });

  // ⑨ 1206-3 ② 이미 있는 이름 토스트 · ④ 고른 탭 다시 누르면 접기/펴기 · ⑤ 요즘 안 보이는 분 접기
  await page.evaluate(() => { S.layers = []; S.view = 'attend'; S.ngTab = 'star'; save({ ngFold: false, quietFold: false }); render(); }); await page.waitForTimeout(300);
  await page.click('#app .ngtabs [data-v="star"]'); await page.waitForTimeout(400);
  eq('⑨ 고른 탭을 다시 누르면 판 접힘(손잡이도 숨음) · 이 기기에 저장 · 계정 칸 아님', [await page.$$eval('#app .ngpane', x => x.length), await page.$$eval('#app .nghandle', x => x.length), await page.evaluate(() => [saved().ngFold, CFG_FIELDS.includes('ngFold')])], [0, 0, [true, false]]);
  await page.click('#app .ngtabs [data-v="star"]'); await page.waitForTimeout(400);
  eq('⑨ 한 번 더 누르면 펴짐', [await page.$$eval('#app .ngpane', x => x.length), await page.$$eval('#app .nghandle', x => x.length)], [1, 1]);
  await page.click('#app .ngtabs [data-v="star"]'); await page.waitForTimeout(400);
  await page.click('#app .ngtabs [data-v="g"]'); await page.waitForTimeout(500);
  eq('⑨ 접혀 있을 때 다른 탭을 누르면 펴면서 그 탭으로', [await page.$$eval('#app .ngpane', x => x.length), await page.evaluate(() => [S.ngTab, saved().ngFold])], [1, ['g', false]]);
  await page.evaluate(() => { S.ngTab = 'star'; render(); }); await page.waitForTimeout(200);
  const nFav = await page.evaluate(() => (ATTO().fav || []).length);
  await page.click('#app [data-act="aoptadd"]'); await page.waitForTimeout(200);
  await page.fill('#app [data-optadd="fav"]', '하 늘'); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  eq('⑨ ② 출석 탭 위 ★ — 이미 있는 이름(띄어쓰기만 달라도) 토스트 · 더해지지 않음', [await page.evaluate(() => (ATTO().fav || []).length), await page.evaluate(() => (document.querySelector('.toast') || {}).textContent || '')], [nFav, '이미 있는 이름입니다\n하늘']);
  await page.evaluate(() => { openAttEdit(null, ''); }); await page.waitForTimeout(300);
  await page.click(LY + ' .ngtabs [data-v="star"]'); await page.waitForTimeout(250);
  await page.click(LY + ' .ngpane [data-act="aoptadd"]'); await page.waitForTimeout(200);
  await page.fill(LY + ' [data-optadd="fav"]', '나래'); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  eq('⑨ ② 입력 창 ★ — 이미 있는 이름이면 이름 칸에 넣어 줌 · 목록은 그대로', [await name(), await page.evaluate(() => (ATTO().fav || []).length)], ['나래', nFav]);
  await page.evaluate(() => { S.layers = []; render(); }); await page.waitForTimeout(200);

  // ⑩ 1206-4 ④ 폭 390px 폰 — 묶음 판 알약이 한 줄에 다섯 개 · 잘리지도 겹치지도 않음 (출석 탭 위 · 입력 창 둘 다)
  const five = async root => page.evaluate(root => {
    const p = document.querySelector(root + ' .ngpane'), pr = p.getBoundingClientRect(), bs = [...p.querySelectorAll('.opts > .opt')].filter(b => b.dataset.act !== 'aoptadd');
    const rows = {}; bs.forEach(b => { const r = b.getBoundingClientRect(); (rows[Math.round(r.top)] = rows[Math.round(r.top)] || []).push(r); });
    const first = Object.values(rows)[0] || [], ok = Object.values(rows).every(r => r.every((x, i) => (!i || x.left >= r[i - 1].right) && x.right <= pr.right + 0.5 && x.left >= pr.left - 0.5));
    return [first.length, ok, Math.round(pr.right - first[first.length - 1].right) < 60];
  }, root);
  await page.evaluate(() => { S.layers = []; S.view = 'attend'; S.ngTab = 'star'; window._f0 = ATTO().fav; DATA.attOpts = Object.assign({}, DATA.attOpts, { fav: ['가가가', '나나나', '다다다', '라라라', '마마마', '바바바', '사사사', '아아아', '자자자', '차차차', '카카카', '타타타'] }); save({ ngFold: false }); render(); }); await page.waitForTimeout(300);
  eq('⑩ ④ 출석 탭 위 ★ — 한 줄에 다섯 · 겹치지 않음 · 오른쪽 빈 공간이 한 알약보다 작음', await five('#app'), [5, true, true]);
  await page.evaluate(() => { openAttEdit(null, ''); }); await page.waitForTimeout(300);
  await page.click(LY + ' .ngtabs [data-v="star"]'); await page.waitForTimeout(250);
  eq('⑩ ④ 입력 창 ★ — 한 줄에 다섯', await five(LY), [5, true, true]);
  await page.evaluate(() => { S.layers = []; ATTO(); render(); }); await page.waitForTimeout(200);

  eq('⑥ 오류 없음', page.errs, []);
  await b.close();
  console.log('\n결과: 통과 ' + pass + ' / 실패 ' + fail);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
