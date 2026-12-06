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
  eq('⑥ 큰 카드 — 아래 단추 둘 없음 · 머리 + 출석 남음 · 프로필 그림 하나', [await page.$$eval('#results .srx .srbt', x => x.length), await page.$$eval('#results .srx [data-act="attadd"]', x => x.length), await page.$$eval('#results .srx .srpf', x => x.length)], [0, 0, 1]);
  await page.click('#results .srx .srpf'); await page.waitForTimeout(300);
  eq('⑥ 프로필 그림 → 개인 페이지', await page.evaluate(() => [topLayer().type, topLayer().name]), ['person', '한가온']);
  await page.evaluate(() => { S.layers = []; render(); }); await page.waitForTimeout(200);

  eq('⑤ 오류 없음', page.errs, []);
  await b.close();
  console.log('\n결과: 통과 ' + pass + ' / 실패 ' + fail);
  process.exit(fail ? 1 : 0);
})();
