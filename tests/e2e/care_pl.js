// 심방 노트 1206-D 5-1 A — 성도 탭 [심방 | 출석] 교체 · 글자 버튼 정렬 (node tests/e2e/care_pl.js)
//  ① 기본은 심방(예전 화면 그대로) ② '출석' 토글 → 출석 명단 · 정렬은 글자 버튼 다섯(제목 글자 없음) ③ 정렬 다섯 가지 차례 ④ 최근 결석순은 결석 기록이 있는 분만 ⑤ 점 줄 · 결석 표 · 사유 ⑥ 고른 쪽은 이 기기에만 · 심방으로 되돌림 ⑦ 오류 없음
// 가짜 구글 시트는 care_write.js 의 것을 빌려 쓴다. 이름은 모두 지어낸 것.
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
  const H = ['출석ID', '날짜', '성도', '예배 · 모임', '언제 왔나', '언제 보였나', '언제 갔나', '자리', '함께', '섬김', '메모', '적은 시각', '구분', '결석', '결석 사유'];
  let i = 0; const row = (n, d, svc, from, ab) => H.map(k => ({ '출석ID': 'T' + (i++), '성도': n, '날짜': d, '예배 · 모임': svc, '언제 왔나': from || '', '적은 시각': d + ' 10:00', '결석': ab ? '결석' : '', '결석 사유': ab || '' })[k] || '');
  const rows = [H];
  ['2026-12-06', '2026-11-29', '2026-11-08', '2026-11-01', '2026-10-25', '2026-10-11', '2026-10-04', '2026-09-27'].forEach((d, j) => rows.push(row('한가온', d, '주일 2부', j < 6 ? '처음부터' : '찬양 중')));
  rows.push(row('한가온', '2026-11-15', '주일 1부', ''), row('한가온', '2026-11-13', '금요예배', ''), row('한가온', '2026-08-02', '주일 2부'));
  rows.push(row('한가온', '2026-11-22', '주일 2부', '', '출장'));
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

  await page.evaluate(() => { S.layers = []; S.view = 'people'; S.q = ''; render(); }); await page.waitForTimeout(300);
  const q = (sel, f) => page.$$eval(sel, f);
  const names = () => q('#results .prow .nm', x => x.map(e => e.textContent));
  const sortBtn = k => page.click('#results [data-act="pasort"][data-v="' + k + '"]').then(() => page.waitForTimeout(150));
  eq('① 기본은 심방 — 토글(심방 눌림) · 예전 정렬 알약 · 출석 글자 정렬 없음', [await q('.ptgl button[aria-pressed="true"]', x => x.map(e => e.textContent)), await q('#results .seg', x => x.length), await q('#results .pastx', x => x.length)], [['심방'], 1, 0]);
  await page.click('.ptgl [data-v="att"]'); await page.waitForTimeout(600);
  eq('② 출석 쪽 — 글자 버튼 다섯 · \'정렬\' 제목 글자 없음 · 알약(seg) 없음', [await q('#results .pastx button', x => x.map(e => e.textContent)), await page.$eval('#results', e => e.textContent.includes('정렬')), await q('#results .seg', x => x.length)], [['최근 출석순', '최근 결석순', '횟수순', '안 온 기간순', 'ㄱㄴㄷ순'], false, 0]);
  eq('② 첫 정렬은 최근 출석순 · 숨긴 분(한가솔) 빠짐 · 예전 이름은 지금 이름 하나', [await q('#results .pastx [aria-pressed="true"]', x => x.map(e => e.textContent)), await names()], [['최근 출석순'], ['한가온', '나래', '한가희', '한가람']]);
  eq('⑤ 한 줄 — 12주 점 줄 · 횟수 · 결석 기록 표 · 결석 한 주는 속 빈 칸', [await q('#results .prow:first-of-type .srdots i', x => x.length), await page.$eval('#results .prow .pacnt', e => e.textContent), await page.$eval('#results .prow .abl', e => e.textContent), await q('#results .prow .srdots i.ab', x => x.length)], [12, '10번 · 2부', '결석 1', 1]);
  await sortBtn('absent');
  eq('④ 최근 결석순 — 결석 기록이 없는 분은 안 보임', await names(), ['한가온']);
  eq('⑤ 최근 결석순 줄 — 오른쪽 \'결석 날짜\' · 사유', [await page.$eval('#results .prow .ago', e => e.textContent), await page.$eval('#results .prow .pawhy', e => e.textContent)], ['결석 11/22', '사유 · 출장']);
  await sortBtn('count'); eq('③ 횟수순', await names(), ['한가온', '한가람', '나래', '한가희']);
  await sortBtn('gap'); eq('③ 안 온 기간순(오래 안 온 분 먼저)', await names(), ['한가람', '나래', '한가희', '한가온']);
  await sortBtn('name'); eq('③ ㄱㄴㄷ순', await names(), ['나래', '한가람', '한가온', '한가희']);
  eq('② 구분 알약(전체 · 소속)은 출석 쪽에도 그대로', await q('#results .rtabs button', x => x.length > 0), true);
  await page.click('#results .rtabs button:not([aria-pressed="true"])'); await page.waitForTimeout(200);
  eq('② 구분을 고르면 그 분만', (await names()).length < 4, true);
  await page.click('#results .rtabs button:first-child'); await page.waitForTimeout(200);
  eq('⑥ 고른 쪽은 이 기기에만 — 저장 칸 pMode · 계정 칸 아님', [await page.evaluate(() => saved().pMode), await page.evaluate(() => 'pMode' in CFG_FIELDS || (Array.isArray(CFG_FIELDS) && CFG_FIELDS.includes('pMode')))], ['att', false]);
  await page.click('.ptgl [data-v="vis"]'); await page.waitForTimeout(600);
  eq('⑥ 심방으로 되돌리면 예전 화면(정렬 알약 · 출석만 적은 분 구역)', [await q('#results .seg', x => x.length), await q('#results .pastx', x => x.length)], [1, 0]);
  eq('⑦ 오류 없음', page.errs, []);
  console.log('\n결과: 통과 ' + pass + ' · 실패 ' + fail); await b.close(); process.exit(fail ? 1 : 0);
})();
