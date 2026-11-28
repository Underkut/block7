// 심방 노트 1128-P1 — 성도 지우기 (node tests/e2e/care_pdel.js)
// 가짜 구글 시트는 care_write.js 의 것을 빌려 쓴다. 이름 · 내용은 모두 지어낸 것.
//  ① 기록 없는 분(성도 탭에만) — 확인 한 번 → 그 줄만 지움 · 다른 줄 · 응답 탭 · 출석 탭은 그대로 · 되돌리기 = 줄이 그대로 돌아옴
//  ② 기록 있는 분 — 건수를 보여 묻고 → '상태' 칸에 삭제됨 · 목록 · 이름 후보 · 한눈에서 빠짐 · 옛 기록 칸은 한 글자도 안 바뀜 · 개인 페이지엔 '숨긴 분' 줄
//  ③ 되돌리기 · 다시 보이기 — 상태 칸이 비고 목록에 다시
//  ④ 출석만 있는 분 · 성도 탭에 줄이 없는 분도 숨긴다(새 줄)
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
    ['11/5/2026 10:00:00', '11/4', '가온, 나래', '', '식사', '함께 이야기\n◆ 가온\n그분 몫', '', '', '얕음']];
  const AH = ['출석ID', '날짜', '성도', '예배 · 모임', '언제 왔나', '언제 보였나', '언제 갔나', '자리', '함께', '섬김', '메모', '적은 시각', '구분'];
  const arow = (id, n, d) => AH.map(k => ({ '출석ID': id, '성도': n, '날짜': d, '예배 · 모임': '지어낸 모임', '적은 시각': d + ' 10:00' })[k] || '');
  const PH = ['성도ID', '이름', '부르는 이름', '구분', '메모', '기도노트', 'BLOCK7 연락처', '상태', '예전 이름'];
  SHEET.tabs.push({ id: 71, title: '출석 선택지', cols: 26, rows: [['칸', '값'], ['예배 · 모임', '지어낸 모임']] });
  SHEET.tabs.push({ id: 72, title: '출석', cols: 26, rows: [AH, arow('T1', '가온', '2026-11-08'), arow('T2', '라온', '2026-11-08')] });
  SHEET.tabs.push({ id: 73, title: '성도', cols: 26, rows: [PH, ['P1', '가온', '', '장년부', '', '', '', '', ''], ['P2', '오타분', '', '', '메모 하나', '', '', '', ''], ['P3', '나래', '', '', '', '', '', '', '']] });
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
  const ppl = () => { const t = T('성도'), h = t.rows[0], c = x => h.indexOf(x); return t.rows.slice(1).filter(r => r[c('이름')]).map(r => [r[c('성도ID')], r[c('이름')], r[c('상태')] || '']); };
  const resp = () => JSON.stringify(T('Form Responses 1').rows), att = () => JSON.stringify(T('출석').rows);
  const settle = async () => { await page.waitForFunction(() => !document.body.classList.contains('busy') && DATA.state === 'ok', null, { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(600); };
  const openDel = async n => { await page.evaluate(n => { S.layers = []; S.view = 'people'; render(); openLayer('person', { name: n }); }, n); await page.waitForTimeout(250); await page.click(LY + ' .pe-hd'); await page.waitForTimeout(250); };
  const r0 = resp(), a0 = att();

  // ① 기록 없는 분
  asked.length = 0;
  await openDel('오타분');
  eq('① 성도 고치기 창에 지우기 단추', await page.$$eval(LY + ' [data-act="pdel"]', x => x.length), 1);
  await page.click(LY + ' [data-act="pdel"]'); await settle();
  eq('① 확인 한 번 — 기록이 없어 줄만 지운다는 말', asked.length === 1 && asked[0].includes("기록이 없어") && asked[0].includes('오타분'), true);
  eq('① 성도 탭 — 그 줄만 빠짐', ppl(), [['P1', '가온', ''], ['P3', '나래', '']]);
  eq('① 응답 · 출석 탭 그대로', [resp() === r0, att() === a0], [true, true]);
  eq('① 고치기 창 · 개인 페이지 닫힘', await page.evaluate(() => S.layers.length), 0);
  eq('① 토스트에 되돌리기', await page.$eval('.toast', t => [t.firstChild.textContent, t.querySelector('.toast-act').textContent]), ['지웠습니다\n오타분 님 · 성도 탭 줄', '되돌리기']);
  await page.click('.toast .toast-act'); await settle();
  eq('① 되돌리기 — 원래 칸 그대로(메모까지) 돌아옴', T('성도').rows.slice(1).map(r => r.slice(0, 5)), [['P1', '가온', '', '장년부', ''], ['P3', '나래', '', '', ''], ['P2', '오타분', '', '', '메모 하나']]);

  // ② 기록 있는 분
  asked.length = 0;
  await openDel('가온');
  await page.click(LY + ' [data-act="pdel"]'); await settle();
  eq('② 건수를 보여 묻는다', asked[0] && asked[0].includes('심방 2건 · 출석 1건'), true);
  eq("② 성도 탭 '상태' = 삭제됨 · 줄은 그대로", ppl(), [['P1', '가온', '삭제됨'], ['P3', '나래', ''], ['P2', '오타분', '']]);
  eq('② 응답 · 출석 탭(옛 기록) 한 글자도 안 바뀜', [resp() === r0, att() === a0], [true, true]);
  eq('② 성도 목록에서 빠짐 · 기록은 그대로', await page.evaluate(() => { S.layers = []; S.view = 'people'; render(); return [[...document.querySelectorAll('.prow .nm')].map(e => e.textContent).includes('가온'), M().visits.filter(v => hasPerson(v, '가온')).length]; }), [false, 2]);
  eq('② 이름 후보 · 한눈에서도 빠짐', await page.evaluate(() => [allCands().some(c => c.name === '가온'), attNames().includes('가온'), glanceModel({ model: M(), visits: M().visits, attend: AT(), roster: DATA.roster, gone: DATA.gone, today: today() }).people.some(p => p.name === '가온')]), [false, false, false]);
  eq('② 개인 페이지 — 숨긴 분 줄 + 다시 보이기', await page.evaluate(() => { openLayer('person', { name: '가온' }); return !!document.querySelector('#layers > .layer:last-child .gone-note [data-act="pshow"]'); }), true);

  // ③ 다시 보이기
  await page.click(LY + ' .gone-note [data-act="pshow"]'); await settle();
  eq('③ 다시 보이기 — 상태 칸이 빔 · 목록에 다시', [ppl()[0], await page.evaluate(() => isGone('가온'))], [['P1', '가온', ''], false]);
  // 숨김 → 토스트 되돌리기
  await openDel('나래'); await page.click(LY + ' [data-act="pdel"]'); await settle();
  eq('③ 나래 숨김', ppl()[1], ['P3', '나래', '삭제됨']);
  await page.click('.toast .toast-act'); await settle();
  eq('③ 토스트 되돌리기 — 상태 칸이 빔', [ppl()[1], await page.evaluate(() => isGone('나래'))], [['P3', '나래', ''], false]);

  // ④ 출석만 있는 분 · 성도 탭에 줄 없음
  await openDel('라온'); await page.click(LY + ' [data-act="pdel"]'); await settle();
  eq('④ 성도 탭에 새 줄(이름 · 삭제됨)', ppl().slice(-1).map(r => r.slice(1)), [['라온', '삭제됨']]);
  eq('④ 출석만 적은 분 목록에서도 빠짐', await page.evaluate(() => { S.layers = []; S.view = 'people'; render(); return [...document.querySelectorAll('.prow .nm')].map(e => e.textContent).includes('라온'); }), false);
  eq('④ 출석 탭 그대로', att() === a0, true);

  eq('화면 오류 없음', page.errs, []);
  console.log('\n결과: 통과 ' + pass + ' / 실패 ' + fail);
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
