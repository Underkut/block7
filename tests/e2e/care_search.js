// 심방 노트 1129-5 E — 출석 탭 사람 찾기 (node tests/e2e/care_search.js)
// 가짜 구글 시트는 care_write.js 의 것을 빌려 쓴다. 이름은 모두 지어낸 것.
//  ① 머리줄 — 붙여 넣기 단추 대신 돋보기 · 누르면 찾기 칸 · 빈 찾기는 예전 출석 화면 그대로 (메모 붙여 넣기는 HB 12/6 아예 뺌)
//  ② 찾기 — 띄어쓰기 무시 · 예전 이름으로도(지금 이름 + '예전 이름' 표시) · 숨긴 분(삭제됨) 빠짐 · 없으면 한 줄
//  ③ 접힌 줄 — 12주 점 줄(그 주 예배 색) · 알약 넷(석 달 · 주로 · 경향 · 보통 언제) · '+ 출석' = 그 이름으로 출석 입력
//  ④ 펼친 카드 — 한 분이면 처음부터 펼침 · 줄을 누르면 펼침/접힘 · 칸 그림 · 숫자 넷 · 막대 둘(예배 색이 칸 그림 · 달력 점과 같음) · 달력 넘김 · 문장 · 사람 화면
//  ⑤ 오류 없음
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
  let i = 0; const row = (n, d, svc, from) => H.map(k => ({ '출석ID': 'T' + (i++), '성도': n, '날짜': d, '예배 · 모임': svc, '언제 왔나': from || '', '적은 시각': d + ' 10:00' })[k] || '');
  const rows = [H];
  ['2026-12-06', '2026-11-29', '2026-11-08', '2026-11-01', '2026-10-25', '2026-10-11', '2026-10-04', '2026-09-27'].forEach((d, j) => rows.push(row('한가온', d, '주일 2부', j < 6 ? '처음부터' : '찬양 중')));
  rows.push(row('한가온', '2026-11-15', '주일 1부', ''), row('한가온', '2026-11-13', '금요예배', ''), row('한가온', '2026-08-02', '주일 2부'));
  rows.push(row('한가람', '2026-11-13', '금요예배'), row('한가람', '2026-10-09', '금요예배'), row('한가람', '2026-10-02', '금요예배'), row('한가람', '2026-09-25', '금요예배'), row('한가람', '2026-10-16', '금요예배'), row('한가람', '2026-07-03', '금요예배'));
  rows.push(row('한가은', '2026-11-29', '주일 1부'), row('한가솔', '2026-11-29', '주일 1부'), row('나래', '2026-11-29', '주일 2부'));
  SHEET.tabs.push({ id: 71, title: '출석 선택지', cols: 26, rows: [['칸', '값'], ['예배 · 모임', '주일 2부'], ['예배 · 모임', '주일 1부'], ['예배 · 모임', '금요예배']] });
  SHEET.tabs.push({ id: 72, title: '출석', cols: 26, rows });
  const PH = ['성도ID', '이름', '부르는 이름', '구분', '메모', '기도노트', 'BLOCK7 연락처', '상태', '예전 이름'];
  SHEET.tabs.push({ id: 73, title: '성도', cols: 26, rows: [PH, ['P1', '한가온', '', '청년부', '', '', '', '', ''], ['P2', '한가희', '', '', '', '', '', '', '한가은'], ['P3', '한가솔', '', '', '', '', '', '삭제됨', '']] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 860 }, hasTouch: true, timezoneId: 'Asia/Seoul' });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date('2026-12-06T12:00:00+09:00'));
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
  const type = async q => { await page.fill('#q', q); await page.waitForTimeout(200); };
  const names = () => page.$$eval('#results .srh', x => x.map(e => e.dataset.v));

  // ① 머리줄
  eq('① 머리줄 — 돋보기(사람 찾기) · 붙여 넣기 단추 없음', [await page.$$eval('#app .ph-head [data-act="search"]', x => x.map(e => e.getAttribute('aria-label'))), await page.$$eval('#app .ph-head [data-act="attpaste"]', x => x.length)], [['사람 찾기'], 0]);
  await page.click('#app .ph-head [data-act="search"]'); await page.waitForTimeout(200);
  eq('① 찾기 칸이 열리고 글자 칸에 커서 · 빈 찾기 = 출석 화면 그대로 · 붙여 넣기는 어디에도 없음', [await page.$$eval('#q', x => x.length), await page.evaluate(() => document.activeElement && document.activeElement.id), await page.$$eval('[data-act="attpaste"]', x => x.length), await page.$$eval('#results .ngbox', x => x.length), await page.$$eval('#results .dhead', x => x.length > 0)], [1, 'q', 0, 1, true]);

  // ② 찾기
  await type('한 가');
  eq('② 띄어쓰기 무시 · 숨긴 분(한가솔) 빠짐 · 예전 이름(한가은)은 지금 이름 한가희로 하나', await names(), ['한가람', '한가온', '한가희']);
  eq('② 출석 화면은 가려짐', await page.$$eval('#results .ngbox', x => x.length), 0);
  await type('가은');
  eq('② 예전 이름으로 찾기 — 지금 이름 + \'예전 이름\' 표시 · 한 분이라 펼침', [await names(), await page.$eval('#results .srs', e => e.textContent.includes("예전 이름 '한가은'")), await page.$$eval('#results .srx', x => x.length)], [['한가희'], true, 1]);
  await type('가솔');
  eq('② 숨긴 분만 걸리면 — 없음 한 줄', [await names(), await page.$eval('#results .empty', e => e.textContent)], [[], '찾는 분이 없습니다.']);

  // ③ 접힌 줄
  await type('한가');
  const r = await page.$$eval('#results .srr', x => x.map(e => ({ n: e.querySelector('.srh').dataset.v, dots: e.querySelectorAll('.srdots i').length, on: [...e.querySelectorAll('.srdots i')].map(i => i.getAttribute('style') ? 1 : 0).join(''), pills: [...e.querySelectorAll('.srpills span')].map(s => s.textContent) })));
  const on = r.find(x => x.n === '한가온'), ram = r.find(x => x.n === '한가람');
  eq('③ 점 줄 12칸 — 온 주만 칠함(9/27 · 10/4 · 10/11 · 10/25 · 11/1 · 11/8(+금) · 11/15 · 11/29 · 12/6)', [on.dots, on.on], [12, '011101111011']);
  eq('③ 알약 넷 — 석 달 · 주로 · 경향 · 보통 언제', on.pills, ['10번 석 달', '주로 2부', '꾸준 →', '보통 처음부터']);
  eq('③ 줄어든 분 — 경향 · n주째 표시 · 언제 안 적었으면 알약 셋', [ram.pills, await page.$$eval('#results .srr .srgap', x => x.map(e => e.textContent))], [['5번 석 달', '주로 금요', '줄어듦 ↓'], ['3주째']]);
  const C = await page.evaluate(() => srColors());
  eq('③ (1206-F) 예배 색은 갈래로 — 주일 = 초록(--sv-sun 진하기)', String(C['주일 2부']).includes('--sv-sun'), true);
  eq('③ 점 색 = 그 주 예배 색(많이 쓴 예배부터 같은 차례)', await page.$eval('#results .srr:has(.srh[data-v="한가온"]) .srdots i:last-child', e => e.style.background), C['주일 2부']);
  await page.click('#results .srr [data-act="attadd"][data-v="한가람"]'); await page.waitForTimeout(250);
  eq('③ + 출석 — 그 이름으로 출석 입력 창', await page.evaluate(() => [topLayer().type, topLayer().form.name]), ['attedit', '한가람']);
  await page.evaluate(() => { S.layers = []; render(); }); await page.waitForTimeout(200);

  // ④ 펼친 카드
  await page.click('#results .srr .srh[data-v="한가온"]'); await page.waitForTimeout(250);
  eq('④ 누르면 그 줄만 큰 카드', [await page.$$eval('#results .srx', x => x.map(e => e.querySelector('.srh').dataset.v)), (await names()).length], [['한가온'], 3]);
  const X = '#results .srx';
  eq('④ 칸 그림 — 예배 줄(많은 순) · 12주', [await page.$$eval(X + ' .srhm span', x => x.map(e => e.textContent)), await page.$$eval(X + ' .srhm i', x => x.length)], [['2부', '1부', '금요'], 36]);
  eq('④ 숫자 넷', await page.$$eval(X + ' .srst b', x => x.map(e => e.textContent)), ['10번', '주일 2부', '꾸준 →', '처음부터']);
  eq('④ 막대 둘 — 예배 분포 · 언제 오나(안 적은 수는 따로)', [await page.$$eval(X + ' .srbar', x => x.map(b => [...b.children].map(c => c.style.flexGrow))), await page.$$eval(X + ' .srsec', x => x.map(e => e.textContent))],
    [[['8', '1', '1'], ['6', '2']], ['12주 · 예배별', '어느 예배에 · 석 달 10번', '언제 오나 · 적은 8번']]);
  eq('④ 색이 한 벌 — 막대 첫 칸 = 칸 그림 2부 = 달력 점(12/6)', await page.evaluate(() => { const x = document.querySelector('#results .srx'); return [x.querySelector('.srbar div').style.background, x.querySelector('.srhm i[style]').style.background, [...x.querySelectorAll('.srcal span')].find(s => s.textContent.trim() === '6' && !s.classList.contains('out')).querySelector('u i').style.background]; }), [C['주일 2부'], C['주일 2부'], C['주일 2부']]);
  eq('④ 달력 — 마지막 출석 달(12월) · 온 날 표시', [await page.$eval(X + ' .srmon b', e => e.textContent), await page.$$eval(X + ' .srcal .on', x => x.map(e => e.textContent))], ['2026년 12월', ['6']]);
  await page.click(X + ' [data-act="srmon"][data-v="-1"]'); await page.waitForTimeout(200);
  eq('④ 지난 달로 — 11월 온 날 다섯(금요 포함)', [await page.$eval(X + ' .srmon b', e => e.textContent), await page.$$eval(X + ' .srcal .on', x => x.map(e => e.textContent))], ['2026년 11월', ['1', '8', '13', '15', '29']]);
  const sw = await page.$eval(X + ' .srcal', e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width * .8, y: r.y + r.height / 2, w: r.width }; });
  await page.evaluate(p => { const el = document.querySelector('#results .srx .srcal'); const t = (x) => new Touch({ identifier: 1, target: el, clientX: x, clientY: p.y });
    el.dispatchEvent(new TouchEvent('touchstart', { touches: [t(p.x)], bubbles: true })); el.dispatchEvent(new TouchEvent('touchmove', { touches: [t(p.x - 20)], bubbles: true, cancelable: true }));
    el.dispatchEvent(new TouchEvent('touchmove', { touches: [t(p.x - p.w * .4)], bubbles: true, cancelable: true })); el.dispatchEvent(new TouchEvent('touchend', { touches: [], bubbles: true })); }, sw);
  await page.waitForTimeout(400);
  eq('④ 손가락으로 왼쪽으로 밀면 다음 달', await page.$eval(X + ' .srmon b', e => e.textContent), '2026년 12월');
  eq('④ 문장 — 빠진 주 · 내리 오심', await page.$$eval(X + ' .srins p', x => x.map(e => e.textContent)), ['· 12주 중 9주 오심 — 요즘 2주 내리']);
  await page.click(X + ' .srh'); await page.waitForTimeout(250);
  eq('④ 다시 누르면 접힘', await page.$$eval('#results .srx', x => x.length), 0);
  await page.click('#results .srr .srh[data-v="한가온"]'); await page.waitForTimeout(250);
  await page.click(X + ' [data-act="person"]'); await page.waitForTimeout(300);
  eq('④ 사람 화면', await page.evaluate(() => [topLayer().type, topLayer().name]), ['person', '한가온']);
  await page.evaluate(() => { S.layers = []; render(); }); await page.waitForTimeout(200);
  eq('④ 찾기는 저장하지 않는다 — 계정 · 시트에 쓴 것 없음', await page.evaluate(() => S.q), '한가');

  // ⑥ 1206-3 ① 칸 오른쪽 끝 × · ⑥ 큰 카드 — 사람 화면 · + 출석 적기 단추 없음 · 이름 옆 프로필 그림 → 개인 페이지
  eq('⑥ × — 글이 있으면 보임', await page.$eval('.srch-x', e => getComputedStyle(e).display !== 'none'), true);
  await page.click('.srch-x'); await page.waitForTimeout(250);
  eq('⑥ × 를 누르면 글을 비우고 칸에 커서 · ×는 숨음', await page.evaluate(() => [S.q, document.activeElement && document.activeElement.id, getComputedStyle(document.querySelector('.srch-x')).display]), ['', 'q', 'none']);
  await page.fill('#q', '한가온'); await page.waitForTimeout(250);
  eq('⑥ 큰 카드 — 아래 단추 둘 없음 · 머리 + 출석 남음 · 프로필 그림 하나', [await page.$$eval('#results .srx .srbt', x => x.length), await page.$$eval('#results .srx [data-act="attadd"]', x => x.length), await page.$$eval('#results .srx .srpf', x => x.length)], [0, 1, 1]);
  await page.click('#results .srx .srpf'); await page.waitForTimeout(300);
  eq('⑥ 프로필 그림 → 개인 페이지', await page.evaluate(() => [topLayer().type, topLayer().name]), ['person', '한가온']);
  await page.evaluate(() => { S.layers = []; render(); }); await page.waitForTimeout(200);

  // ⑦ 1206-4 ③ 머리 — 프로필 그림이 소속 바로 오른쪽 · '+ 출석' 은 머리 오른쪽 끝 · ① 검색 히스토리(시안 B) · ② 빈 채 커서가 빠지면 접힘
  const box = sel => page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; });
  const sm = await box('#results .srx .srn small'), pf = await box('#results .srx .srpf'), ad = await box('#results .srx [data-act="attadd"]'), srx = await box('#results .srx');
  eq('⑦ ③ 프로필 그림은 소속 바로 오른쪽(좁은 여백) · 같은 줄', [pf.l >= sm.r && pf.l - sm.r < 14, Math.abs((pf.t + pf.b) / 2 - (sm.t + sm.b) / 2) < 14], [true, true]);
  eq('⑦ ③ + 출석 글자 단추는 머리 오른쪽 끝 · 프로필 그림보다 오른쪽', [ad.l > pf.r, srx.r - ad.r < 20], [true, true]);
  await page.evaluate(() => { S.layers = []; S.q = ''; S.searching = false; S.qhMore = false; QH.on = false; save({ qhist: ['가온이', '나래야', '다솜이', '라온이', '마루야', '바다야', '사랑이', '아름이', '자두야', '차오름', '카라야', '하늘이'] }); render(); }); await page.waitForTimeout(200);
  await page.click('[data-act="search"]'); await page.waitForTimeout(500);
  eq('⑦ ① 커서가 들어가면 히스토리가 펼쳐짐 · 최근 8개 + 더 보기', await page.evaluate(() => [document.activeElement.id, document.querySelectorAll('#qh .qhg').length, !!document.querySelector('#qh .qhmore')]), ['q', 8, true]);
  eq('⑦ ① 맨 위가 가장 최근', await page.$eval('#qh .qhg span', e => e.textContent), '가온이');
  await page.click('#qh .qhmore'); await page.waitForTimeout(250);
  eq('⑦ ① 더 보기 → 전부(20개 안) · 더 보기 단추 사라짐', await page.evaluate(() => [document.querySelectorAll('#qh .qhg').length, !!document.querySelector('#qh .qhmore'), document.activeElement.id]), [12, false, 'q']);
  await page.click('#qh [data-act="qhdel"][data-v="나래야"]'); await page.waitForTimeout(250);
  eq('⑦ ① 줄의 × — 그 줄만 지움 · 검색창은 그대로', await page.evaluate(() => [document.querySelectorAll('#qh .qhg').length, qhList().includes('나래야'), S.searching]), [11, false, true]);
  await page.keyboard.type('한'); await page.waitForTimeout(300);
  eq('⑦ ① 글자를 치기 시작하면 접힘', await page.$$eval('#qh', x => x.length), 0);
  await page.fill('#q', ''); await page.waitForTimeout(300);
  eq('⑦ ① 다시 비우면 또 펼쳐짐', await page.$$eval('#qh', x => x.length), 1);
  await page.click('#qh .qhg >> nth=2'); await page.waitForTimeout(300);
  eq('⑦ ① 줄을 누르면 그 말로 찾음 · 맨 위로 올림 · 중복 없음', await page.evaluate(() => [S.q, qhList()[0], qhList().filter(x => nameKey(x) === nameKey(S.q)).length]), ['라온이', '라온이', 1]);
  await page.fill('#q', '한가'); await page.waitForTimeout(250);
  await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  eq('⑦ ① 엔터 = 기록(두 글자 이상) · 한 글자는 안 함', await page.evaluate(() => [qhList()[0], CFG_FIELDS.includes('qhist')]), ['한가', false]);
  await page.fill('#q', '가'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  eq('⑦ ① 한 글자 엔터는 기록 안 함', await page.evaluate(() => qhList()[0]), '한가');
  await page.evaluate(() => { for (let i = 0; i < 25; i++) qhAdd('시험' + i + '번'); });
  eq('⑦ ① 20개를 넘으면 가장 오래된 것부터 지움', await page.evaluate(() => [qhList().length, qhList()[0], qhList()[19]]), [20, '시험24번', '시험5번']);
  await page.fill('#q', '한가온'); await page.waitForTimeout(300);
  await page.evaluate(() => { qhList(); }); await page.click('#results .srx .srh'); await page.waitForTimeout(250); await page.evaluate(() => save({ qhist: [] })); await page.click('#results .srr .srh'); await page.waitForTimeout(300);
  eq('⑦ ① 큰 카드를 열면 그 말을 기록', await page.evaluate(() => qhList()[0]), '한가온');
  // ② 커서가 빠졌는데 검색창이 남는 오류
  await page.evaluate(() => { document.activeElement.blur(); }); await page.waitForTimeout(400);
  eq('⑦ ② 글자가 있으면 커서가 빠져도 검색창은 그대로', await page.evaluate(() => [S.searching, !!$('q')]), [true, true]);
  await page.fill('#q', ''); await page.waitForTimeout(250);
  await page.evaluate(() => { document.activeElement.blur(); }); await page.waitForTimeout(400);
  eq('⑦ ② 비어 있으면 커서가 빠질 때 검색창이 사라짐(S.searching 꺼짐)', await page.evaluate(() => [S.searching, !!$('q'), S.q]), [false, false, '']);
  await page.click('[data-act="search"]'); await page.waitForTimeout(300);
  await page.evaluate(() => { document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.querySelector('.srch-x').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.activeElement.blur(); }); await page.waitForTimeout(150);
  eq('⑦ ② 누르는 중(× · 검색 단추)에 빠진 커서로는 닫히지 않음', await page.evaluate(() => [S.searching, QH.pending]), [true, true]);
  await page.evaluate(() => { $('q').focus(); document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); QH.press = true; document.querySelector('.srch-x').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); }); await page.waitForTimeout(300);
  eq('⑦ ② 누름이 끝났을 때 커서가 돌아와 있으면 그대로', await page.evaluate(() => [S.searching, !!$('q')]), [true, true]);
  await page.evaluate(() => { S.view = 'people'; render(); }); await page.waitForTimeout(250);
  eq('⑦ ① 성도 탭 찾기 칸도 같은 모양(커서 → 히스토리)', await page.evaluate(() => { const q = $('q'); q.focus(); return !!q; }) && (await page.waitForTimeout(300), await page.$$eval('#qh .qhg', x => x.length)) > 0, true);

  // 1206-5 ⑧ 아이패드 '키보드 내리기' — 커서가 남은 채 자판만 내려가도 빈 찾기 칸은 접힌다(visualViewport 'resize' 로 앎)
  await page.evaluate(() => { S.view = 'attend'; S.searching = false; S.q = ''; render(); }); await page.waitForTimeout(250);
  await page.click('[data-act="search"]'); await page.waitForTimeout(300);
  const kb = async open => { await page.evaluate(o => { const vv = window.visualViewport; Object.defineProperty(vv, 'height', { configurable: true, get: () => (o ? innerHeight - 300 : innerHeight) }); vv.dispatchEvent(new Event('resize')); }, open); await page.waitForTimeout(500); };
  await page.evaluate(() => $('q').focus()); await kb(true);
  eq('⑧ 자판이 올라와 있는 동안은 찾기 칸 그대로', await page.evaluate(() => [S.searching, !!$('q')]), [true, true]);
  await kb(false);
  eq('⑧ 자판만 내려가면(빈 칸) 찾기 칸이 사라짐', await page.evaluate(() => [S.searching, !!$('q')]), [false, false]);
  await page.click('[data-act="search"]'); await page.waitForTimeout(300); await page.fill('#q', '한가'); await kb(true); await kb(false);
  eq('⑧ 글자가 있으면 자판이 내려가도 찾기 칸은 그대로', await page.evaluate(() => [S.searching, !!$('q'), S.q]), [true, true, '한가']);
  // 1206-5 ⑦ 출석 정보 팝업 우하단 프로필 그림 → 그 사람 페이지
  await page.evaluate(() => { S.searching = false; S.q = ''; S.view = 'attend'; render(); }); await page.waitForTimeout(300);
  await page.click('#app .an'); await page.waitForTimeout(250);
  eq('⑦ 팝업 우하단에 프로필 그림 하나', await page.$$eval('.apop .srpf', x => x.length), 1);
  const nmPop = await page.$eval('.apop-h b', e => e.textContent);
  await page.click('.apop .srpf'); await page.waitForTimeout(400);
  eq('⑦ 누르면 팝업이 닫히고 그 사람 페이지가 열림', await page.evaluate(() => [!!document.querySelector('.apop'), S.layers.length && S.layers[S.layers.length - 1].type, S.layers.length && S.layers[S.layers.length - 1].name]), [false, 'person', nmPop]);
  await page.evaluate(() => { S.layers.length = 0; render(); });
  // 1206-5 ④ 성도 탭 구분 알약 복수 선택 = 교집합
  await page.evaluate(() => { S.view = 'people'; S.pRole = []; S.pSort = 'name'; S.searching = false; S.q = ''; render(); }); await page.waitForTimeout(250);
  const rtab = () => page.$$eval('.rtabs button', b => b.map(x => x.firstChild.textContent.trim()));
  const pnames = () => page.$$eval('.prow .nm', b => b.map(x => x.textContent.trim()));
  const roleOf = await page.evaluate(() => { const m = {}; peopleList(M(), V(), today(), prefs().stale).forEach(p => { m[p.name] = p.roles; }); return m; });
  eq('④ (준비) 시험 자료에 구분을 가진 분이 있다', Object.values(roleOf).some(r => r.length >= 1), true);
  await page.evaluate(() => { const P = peopleList(M(), V(), today(), prefs().stale); const a = P[0], b = P[1]; DATA.proles = DATA.proles || {}; [[a, ['시험부', '시험셀']], [b, ['시험부']]].forEach(([p, r]) => { DATA.proles[nameKey(p.name)] = { roles: r }; }); applyPersonRoles(M(), DATA.proles); render(); }); await page.waitForTimeout(250);
  const both = await page.evaluate(() => { const P = peopleList(M(), V(), today(), prefs().stale); return [P[0].name, P[1].name]; });
  await page.click('.rtabs [data-v="시험부"]'); await page.waitForTimeout(200);
  const n1 = await pnames();
  await page.click('.rtabs [data-v="시험셀"]'); await page.waitForTimeout(200);
  const n2 = await pnames();
  eq('④ 시험부 → 둘 다 · 시험부 + 시험셀 → 둘 다 가진 분만(교집합)', [n1.length - n2.length, n1.includes(both[0]) && n1.includes(both[1]), n2.includes(both[0]) && !n2.includes(both[1])], [1, true, true]);
  await page.click('.rtabs [data-v=""]'); await page.waitForTimeout(200);
  eq('④ 전체를 누르면 고름이 풀림', await page.evaluate(() => S.pRole), []);
  // 1206-5 ③ 이름은 한 줄 고정(좁은 폭에서도 줄바꿈 없음)
  await page.evaluate(() => { S.view = 'list'; S.q = ''; render(); }); await page.waitForTimeout(250);
  eq('③ 목록 카드 이름 — 줄바꿈 없음(nowrap · 줄 높이 한 줄)', await page.$$eval('.c-top .nm', x => x.length > 0 && x.every(e => getComputedStyle(e).whiteSpace === 'nowrap' && e.getBoundingClientRect().height < 30)), true);

  eq('⑤ 오류 없음', page.errs, []);
  await b.close();
  console.log('\n결과: 통과 ' + pass + ' / 실패 ' + fail);
  process.exit(fail ? 1 : 0);
})();
