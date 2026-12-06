// 심방 노트 1206-D 5-2 A — 한 사람 페이지 출석: 접힌 카드 → 큰 카드 → 날짜별 목록 (node tests/e2e/care_pa.js)
// 가짜 구글 시트는 care_write.js 의 것을 빌려 쓴다. 이름은 모두 지어낸 것.
//  ① 접힌 한 줄 카드(12주 점 줄 + 알약) · '+ 출석' 없음 ② 누르면 큰 카드(칸 그림 · 숫자 · 달력) + 아래 '날짜별 출석 ▸' 접힘
//  ③ 목록을 펴면 지금 목록(처음 5건) + 결석은 옅은 줄 · 사유 ④ 결석은 점 줄 · 달력에 속 빈 칸 — 출석 숫자에는 안 셈 ⑤ 달 넘기기 ⑥ 다시 누르면 접힘 ⑦ 오류 없음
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
  const names = () => page.$$eval('#results .srh', x => x.map(e => e.dataset.v));

  await page.evaluate(() => { S.layers = []; S.view = 'people'; render(); openLayer('person', { name: '한가온' }); }); await page.waitForTimeout(400);
  const q = (sel, f) => page.$$eval(sel, f);
  // ① 접힌 카드
  eq('① 접힌 한 줄 카드 — 12주 점 줄 · 알약 · 큰 카드 아님 · 줄 안 + 출석 단추 없음', [await q('.pa .srr', x => x.length), await q('.pa .srx', x => x.length), await q('.pa .srdots i', x => x.length), await q('.pa .srpills span', x => x.length), await q('.pa .srlink', x => x.length)], [1, 0, 12, 4, 0]);
  eq('④ 결석 한 주는 점 줄에 속 빈 칸 하나(출석으로 안 칠함)', await q('.pa .srdots i.ab', x => x.length), 1);
  // ② 큰 카드
  await page.click('.pa .srr .srsub'); await page.waitForTimeout(450);
  eq('② 큰 카드 — 칸 그림 · 숫자 넷 · 달력 · 아래 \'날짜별 출석\' 접힘', [await q('.pa .srx', x => x.length), await q('.pa .srhm', x => x.length), await q('.pa .srst > div', x => x.length), await q('.pa .srcal', x => x.length), await q('.pa .foldhd', x => x.map(e => [e.textContent, e.getAttribute('aria-expanded')])), await q('.pa .foldbody', x => x.length)], [1, 1, 4, 1, [['날짜별 출석 12건›', 'false']], 0]);
  eq('④ 결석은 출석 숫자에 안 셈 — 석 달 10번(결석 한 줄 빼고)', await page.$eval('.pa .srst > div b', e => e.textContent), '10번');
  eq('④ 달력 — 11/22 에 12월 22일은 점 없음(0)', await page.$eval('.pa .srcal', c => { const s = [...c.querySelectorAll('span')].find(x => !x.classList.contains('out') && !x.classList.contains('dw') && x.firstChild.textContent === '22'); return s ? s.querySelectorAll('u i.ab').length : -1; }), 0);
  // ⑤ 달 넘기기
  eq('⑤ 달력은 마지막 출석이 있는 달(12월)에서 시작', await page.$eval('.pa .srcal', c => c.dataset.ym), '2026-12');
  await page.click('.pa .srmon [data-v="-1"]'); await page.waitForTimeout(450);
  eq('⑤ 지난 달로 넘기면 11월 · 카드는 그대로 펼침 · 11/22 속 빈 점', [await page.$eval('.pa .srcal', c => c.dataset.ym), await q('.pa .srx', x => x.length), await page.$eval('.pa .srcal', c => { const s = [...c.querySelectorAll('span')].find(x => !x.classList.contains('out') && !x.classList.contains('dw') && x.firstChild.textContent === '22'); return s ? s.querySelectorAll('u i.ab').length : -1; })], ['2026-11', 1, 1]);
  // ③ 목록
  await page.click('.pa .foldhd'); await page.waitForTimeout(450);
  eq('③ 목록을 펴면 지금 목록 — 처음 5건 · 모두 보기 단추', [await q('.pa .foldbody .tl > button', x => x.length), await q('.pa .foldbody [data-act="attall"]', x => x.map(e => e.textContent))], [5, ['출석 12건 모두 보기']]);
  eq('③ 결석은 옅은 줄 · \'결석\' 표 · 사유', await q('.pa .foldbody .abrow', x => x.map(e => [e.querySelector('.abl').textContent, e.querySelector('.t2').textContent])), [['결석', '사유 · 출장']]);
  await page.click('.pa [data-act="attall"]'); await page.waitForTimeout(300);
  eq('③ 모두 보기 — 12건 · 펼침 유지', [await q('.pa .foldbody .tl > button', x => x.length), await q('.pa .srx', x => x.length)], [12, 1]);
  await page.click('.pa .foldhd'); await page.waitForTimeout(450);
  eq('③ 목록 접기', await q('.pa .foldbody', x => x.length), 0);
  // ⑥ 접기
  await page.click('.pa .srh2'); await page.waitForTimeout(450);
  eq('⑥ 큰 카드 머리를 누르면 다시 접힌 한 줄 카드', [await q('.pa .srx', x => x.length), await q('.pa .srr', x => x.length)], [0, 1]);
  // 출석만 없는 사람 · 결석만 있는 사람
  await page.evaluate(() => { S.layers = []; openLayer('person', { name: '한가람' }); }); await page.waitForTimeout(300);
  eq('⑥ 다른 분 — 출석이 있으면 접힌 카드부터(펼침 상태는 겹 화면마다)', [await q('.pa .srr', x => x.length), await q('.pa .srx', x => x.length)], [1, 0]);
  eq('⑦ 오류 없음', page.errs, []);
  console.log('\n결과: 통과 ' + pass + ' · 실패 ' + fail); await b.close(); process.exit(fail ? 1 : 0);
})();
