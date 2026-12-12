// 심방 노트 1212 — 사람 페이지 이름 · 연필 오른쪽 전화 수화기 → 전화 · 문자 팝업 (node tests/e2e/care_call.js)
// 번호는 셀 inside 가 계정 cellbook/{uid}.phones 에 둔 것을 읽기만(여기선 가짜 계정) · 이름 · 번호는 모두 지어낸 것.
//  ① 연필 오른쪽에 수화기 단추 · 누르면 팝업 ② 이름이 같은 번호만 전화 · 문자 링크 ③ 번호가 없으면 안내 + 직접 입력 ④ × · 바깥 · ESC 로 닫힘 ⑤ 아무것도 쓰지 않음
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
  SHEET.tabs[0].rows = [HEAD.slice(),
    ['11/2/2026 10:00:00', '11/1', '가온', '장년부', '식사', '이야기 하나', '', '', '중간'],
    ['11/5/2026 10:00:00', '11/4', '가온, 나래', '', '식사', '함께 이야기\n◆ 가온\n그분 몫', '', '', '얕음'],
    ['11/9/2026 10:00:00', '11/8', '다온', '', '전화', '안부', '', '', '얕음']];
  const AH = ['출석ID', '날짜', '성도', '예배 · 모임', '언제 왔나', '언제 보였나', '언제 갔나', '자리', '함께', '섬김', '메모', '적은 시각', '구분'];
  const arow = (id, n, d) => AH.map(k => ({ '출석ID': id, '성도': n, '날짜': d, '예배 · 모임': '지어낸 모임', '적은 시각': d + ' 10:00' })[k] || '');
  SHEET.tabs.push({ id: 71, title: '출석 선택지', cols: 26, rows: [['칸', '값'], ['예배 · 모임', '지어낸 모임']] });
  SHEET.tabs.push({ id: 72, title: '출석', cols: 26, rows: [AH, arow('T1', '가온', '2026-11-08'), arow('T2', '라온', '2026-11-08')] });
  const page = await b.newPage({ viewport: { width: 1100, height: 900 }, timezoneId: 'Asia/Seoul' });
  page.errs = []; page.on('pageerror', e => page.errs.push(e.message));
  const asked = []; page.on('dialog', d => { asked.push(d.message()); d.accept(); });
  await page.route(/.*/, r => (r.request().url().startsWith('file:') ? r.continue() : route(r)));
  await page.addInitScript(() => { matchMedia = q => ({ matches: q.includes('reduce'), addEventListener() {}, addListener() {} }); });
  await page.goto(FILE); await page.waitForTimeout(400);
  await page.evaluate(() => { USER = { email: 'test@example.com', uid: 'u', getIdToken: async () => 'x' }; AUTH_READY = true;
    save({ sheet: { id: 'S', name: '시험 시트' }, form: { id: 'F', name: '시험 폼' } });
    DB = { doc: p => ({ set: async () => {}, get: async () => ({ exists: false }) }) }; });
  await page.evaluate(() => googleStatus()); await page.waitForFunction(() => DATA.state === 'ok', null, { timeout: 15000 });
  await page.evaluate(() => ensurePrepared()); await page.waitForFunction(() => DATA.prepared && DATA.state === 'ok', null, { timeout: 15000 });
  const LY = '#layers > .layer:last-child';
  const T = t => SHEET.tabs.find(x => x.title === t);

  const written = [];
  await page.evaluate(() => { window.__w = []; DB = { doc: p => ({ set: async () => { window.__w.push(p); }, update: async () => { window.__w.push(p); }, get: async () => (p === 'cellbook/u' ? { exists: true, data: () => ({ phones: { a: { n: '가온', c: '청년1', p: '010-0000-0001', at: 2 }, b: { n: '나래', c: '청년2', p: '010-0000-0002', at: 1 } } }) } : { exists: false }) }) }; });
  await page.evaluate(() => { S.layers = []; openLayer('person', { name: '가온' }); }); await page.waitForTimeout(250);
  eq('① 연필 단추 바로 오른쪽에 수화기 단추', await page.evaluate(() => { const a = document.querySelector('.layer:last-child .pe-nm').getBoundingClientRect(), b = document.querySelector('.layer:last-child .pe-ph').getBoundingClientRect(); return [b.left >= a.right - 1, Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) < 14]; }), [true, true]);
  await page.click(LY + ' .pe-ph'); await page.waitForTimeout(300);
  eq('② 팝업에 그분 번호만 · 전화 · 문자 링크', await page.$$eval(LY + ' .apop .pc-row', rs => rs.map(r => [r.querySelector('b').textContent, [...r.querySelectorAll('a')].map(a => a.getAttribute('href'))])), [['010-0000-0001', ['tel:01000000001', 'sms:01000000001']]]);
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  eq('④ ESC 로 팝업만 닫힘(사람 페이지는 그대로)', await page.evaluate(() => [!document.querySelector('.apop'), topLayer().type]), [true, 'person']);
  await page.evaluate(() => { S.layers = []; openLayer('person', { name: '다온' }); }); await page.waitForTimeout(250);
  await page.click(LY + ' .pe-ph'); await page.waitForTimeout(300);
  eq('③ 번호가 없으면 안내 + 직접 입력 칸(저장 안 함)', await page.evaluate(() => [/저장된 번호가 없습니다/.test(document.querySelector('.apop').textContent), !!document.querySelector('#pcnum')]), [true, true]);
  await page.click(LY + ' .apop [data-act="pcallx"]'); await page.waitForTimeout(150);
  eq('④ × 로 닫힘', await page.evaluate(() => !document.querySelector('.apop')), true);
  eq('⑤ 계정에 아무것도 쓰지 않음', await page.evaluate(() => window.__w), []);

  eq('화면 오류 없음', page.errs, []);
  console.log('\n결과: 통과 ' + pass + ' / 실패 ' + fail);
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
