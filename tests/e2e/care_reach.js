// 심방 노트 1206-D 2-3 C — 한눈에 '챙길 것' 의 연락해 볼 분 · 결석 통계 (node tests/e2e/care_reach.js)
//  ① 챙길 것 카드에 '연락해 볼 분' 한 줄 ② 펼친 화면 목록(사유 모름이 위) ③ 사유 모름 · 사유 앎 알약 ④ 통계 접는 줄(분포 · 돌아오기 · 예배별) ⑤ 출석 숫자에는 결석이 안 섞임 ⑥ 오류 없음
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
  rows.push(row('한가온', '2026-11-08', '주일 2부'), row('한가온', '2026-11-22', '주일 2부'));
  rows.push(row('한가온', '2026-11-29', '주일 2부', '', ' '));
  rows.push(row('나래', '2026-10-04', '주일 2부'), row('나래', '2026-10-11', '주일 2부'), row('나래', '2026-10-25', '주일 2부', '', '출장'));
  rows.push(row('한가람', '2026-10-04', '주일 1부'), row('한가람', '2026-10-11', '주일 1부'));
  rows.push(row('한가은', '2026-12-06', '주일 1부'), row('한가은', '2026-11-29', '주일 1부'));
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
  await page.evaluate(() => { S.layers = []; S.view = 'collect'; S.q = ''; render(); }); await page.waitForTimeout(500);
  const q = (sel, f) => page.$$eval(sel, f);
  eq('① 챙길 것 카드에 연락해 볼 분 한 줄', await q('.gl-cd[data-v="todo"] .gx-reach', x => x.map(e => e.textContent.replace(/\s+/g, ' '))), ['연락해 볼 분 3 · 사유 모름 2']);
  await page.click('.gl-cd[data-v="todo"]'); await page.waitForTimeout(500);
  const rowsT = await q('.layer:last-child .gl-row.rr', x => x.map(e => e.querySelector('b').textContent + '|' + e.querySelector('.rchip').textContent));
  eq('② 연락해 볼 분 — 사유 모름이 위(한가온 · 한가람) 다음 사유 앎(나래)', rowsT, ['한가온|사유 모름', '한가람|사유 모름', '나래|사유 앎']);
  eq('③ 결석 날짜 · 문장', await q('.layer:last-child .gl-row.rr', x => x.map(e => e.querySelector('.why').textContent.split(' · ')[0])), ['사유를 안 적은 결석', '결석 기록 없이 안 보이심', '결석(출장) 뒤 아직 안 오심']);
  eq('③ 요즘 안 보이는 분 중 사유 아는 분 · 모르는 분', await q('.layer:last-child p.empty', x => x.map(e => e.textContent).filter(t => t.startsWith('요즘 안 보이는'))), ['요즘 안 보이는 분 3명 중 사유를 아는 분 1 · 모르는 분 2']);
  await page.click('.layer:last-child [data-v="reachstats"]'); await page.waitForTimeout(300);
  eq('④ 통계 — 사유 분포 · 돌아오기 · 예배별이 펼쳐짐', await q('.layer:last-child .foldbody p.empty', x => x.map(e => e.textContent.slice(0, 8))), ['최근 12주 결', '결석 뒤 다시 ', '결석을 적은 예']);
  eq('⑤ 출석 숫자는 그대로 — 결석은 안 섞임(한가온 출석 2번)', await page.evaluate(() => AT().filter(a => a.name === '한가온').length), 2);
  eq('⑥ 오류 없음', page.errs, []);
  console.log('\n결과: 통과 ' + pass + ' · 실패 ' + fail); await b.close(); process.exit(fail ? 1 : 0);
})();
