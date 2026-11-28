// 심방 노트 1128-P3 — 이야기 대상 (node tests/e2e/care_story.js)
// 가짜 구글 시트는 care_write.js 의 것을 빌려 쓴다. 이름 · 내용은 모두 지어낸 것.
//  ① 열이 없는 옛 시트도 그대로 읽힘(이야기 대상 없음)
//  ② 입력 창 이름 아래 '이야기 대상' 접는 칸 — 펴서 이름 → 알약 · 처음 적으면 응답 탭 끝에 '이야기 대상' 열이 생김 · 이름 칸은 그대로
//  ③ 내용에 '@나' → 후보 → 고르면 글엔 이름 · 이야기 대상 칸에도
//  ④ A 페이지 '→ B' 알약 · B 페이지 '다른 분을 통해 나온 이야기' · B 심방 횟수에는 안 셈 · v.names 에 안 들어감
//  ⑤ 고치기 — 빼면 그 칸만 바뀜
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
    ['11/3/2026 10:00:00', '11/2', '나래', '', '전화', '나래 본인 이야기', '', '', '얕음']];
  const page = await b.newPage({ viewport: { width: 1100, height: 900 }, timezoneId: 'Asia/Seoul' });
  page.errs = []; page.on('pageerror', e => page.errs.push(e.message));
  page.on('dialog', d => d.accept());
  await page.route(/.*/, r => (r.request().url().startsWith('file:') ? r.continue() : route(r)));
  await page.addInitScript(() => { matchMedia = q => ({ matches: q.includes('reduce'), addEventListener() {}, addListener() {} }); });
  await page.goto(FILE); await page.waitForTimeout(400);
  await page.evaluate(() => { USER = { email: 'test@example.com', uid: 'u', getIdToken: async () => 'x' }; AUTH_READY = true;
    save({ sheet: { id: 'S', name: '시험 시트' }, form: { id: 'F', name: '시험 폼' } });
    DB = { doc: p => ({ set: async () => {}, get: async () => ({ exists: false }) }) }; });
  await page.evaluate(() => googleStatus()); await page.waitForFunction(() => DATA.state === 'ok', null, { timeout: 15000 });
  await page.evaluate(() => ensurePrepared()); await page.waitForFunction(() => DATA.prepared && DATA.state === 'ok', null, { timeout: 15000 });
  const LY = '#layers > .layer:last-child', R = () => SHEET.tabs[0].rows, col = n => R()[0].indexOf(n);
  const settle = async () => { await page.waitForFunction(() => S.layers.every(l => l.type !== 'edit'), null, { timeout: 8000 }).catch(() => {}); await page.waitForFunction(() => DATA.state === 'ok', null, { timeout: 8000 }); await page.waitForTimeout(500); };

  // ①
  eq('① 열이 없는 옛 시트 — 읽힘 · 이야기 대상 없음', await page.evaluate(() => [col => 0, M().visits.length, M().visits.every(v => Array.isArray(v.about) && !v.about.length)].slice(1)), [2, true]);
  eq("① 응답 탭에 아직 '이야기 대상' 열 없음", col('이야기 대상'), -1);

  // ② 입력 창 — 접는 칸
  await page.evaluate(() => { S.layers = []; openEdit(null, '가온'); }); await page.waitForTimeout(300);
  eq('② 이름 아래 접힌 칸', await page.$$eval(LY + ' #aboutBox [data-f="aboutq"]', x => x.length), 0);
  await page.click(LY + ' [data-act="abtog"]'); await page.waitForTimeout(150);
  await page.fill(LY + ' [data-f="aboutq"]', '나'); await page.waitForTimeout(150);
  eq('② 후보에 나래(그 기록의 이름 가온은 빠짐)', await page.$$eval('#aboutSugg [data-act="abpick"]', x => x.map(e => e.dataset.v)), ['나래']);
  await page.click('#aboutSugg [data-act="abpick"]'); await page.waitForTimeout(150);
  eq('② 알약으로', await page.evaluate(() => topLayer().form.about), '나래');
  await page.evaluate(() => { const L = topLayer(); L.form.text = '나래 이야기를 길게 나눔'; L.form.method = '식사'; });
  await page.click(LY + ' [data-act="saverec"]'); await settle();
  eq("② 응답 탭 끝에 '이야기 대상' 열이 생김", col('이야기 대상') === R()[0].length - 1, true);
  const last = R()[R().length - 1];
  eq('② 새 줄 — 이름 칸은 가온 그대로 · 이야기 대상 칸에 나래', [last[col('성도 이름')], last[col('이야기 대상')]], ['가온', '나래']);

  // ③ @이름
  await page.evaluate(() => { S.layers = []; openEdit(null, '다온'); }); await page.waitForTimeout(300);
  const TI = LY + ' [data-f="tk:in"]';
  await page.click(TI); await page.keyboard.type('오늘 @나', { delay: 20 }); await page.waitForTimeout(200);
  eq('③ @ 뒤 글로 후보', await page.$$eval('#atSugg [data-atpick]', x => x.map(e => e.dataset.atpick)), ['나래']);
  await page.click('#atSugg [data-atpick="나래"]'); await page.waitForTimeout(200);
  eq('③ 글에는 이름 · 이야기 대상 칸에도', [await page.$eval(TI, e => e.value), await page.evaluate(() => topLayer().form.about), await page.$$eval('#aboutBox .ab-sum', x => x.map(e => e.textContent))], ['오늘 나래 ', '나래', ['→ 나래']]);
  await page.keyboard.type('소식', { delay: 20 }); await page.click(LY + ' [data-act="tkadd"]'); await page.waitForTimeout(150);
  await page.evaluate(() => { topLayer().form.method = '전화'; });
  await page.click(LY + ' [data-act="saverec"]'); await settle();
  eq('③ 저장 — 다온 기록의 이야기 대상 = 나래', R()[R().length - 1][col('이야기 대상')], '나래');

  // ④ 보기
  eq('④ v.names 는 그대로(나래 안 들어감)', await page.evaluate(() => M().visits.filter(v => (v.about || []).length).map(v => v.names)), [['다온'], ['가온']]);
  await page.evaluate(() => { S.layers = []; openLayer('person', { name: '가온' }); }); await page.waitForTimeout(300);
  eq("④ A 페이지 — 그 심방에 '→ 나래'", await page.$$eval(LY + ' .tl .abt', x => x.map(e => e.textContent)), ['→ 나래']);
  await page.evaluate(() => { S.layers = []; openLayer('person', { name: '나래' }); }); await page.waitForTimeout(300);
  const secs = await page.$$eval(LY + ' .h-sec', x => x.map(e => e.textContent));
  eq("④ B 페이지 — '다른 분을 통해 나온 이야기' 2번", secs.some(t => t.startsWith('다른 분을 통해 나온 이야기') && t.includes('2번')), true);
  eq('④ B 심방 횟수는 본인 기록 1번만', await page.evaluate(() => [M().visits.filter(v => hasPerson(v, '나래')).length, peopleList(M(), M().visits, today()).find(p => p.name === '나래').visits.length]), [1, 1]);

  // ⑤ 고치기 — 빼기
  const key = await page.evaluate(() => M().visits.find(v => v.names[0] === '가온' && v.about.length).key);
  const before = JSON.stringify(R().find(r => r[col('성도 이름')] === '가온' && r[col('이야기 대상')]));
  await page.evaluate(k => { S.layers = []; openEdit(k); }, key); await page.waitForTimeout(300);
  eq('⑤ 고치기 창 — 접힌 칸에 요약', await page.$$eval(LY + ' #aboutBox .ab-sum', x => x.map(e => e.textContent)), ['→ 나래']);
  await page.click(LY + ' [data-act="abtog"]'); await page.waitForTimeout(150);
  await page.click(LY + ' #aboutBox [data-act="abx"][data-v="나래"]'); await page.waitForTimeout(150);
  await page.click(LY + ' [data-act="saverec"]'); await settle();
  const after = R().find(r => r[col('성도 이름')] === '가온' && r[col('기록ID')] === JSON.parse(before)[col('기록ID')]);
  eq('⑤ 이야기 대상 칸만 비고 다른 칸은 그대로(수정 시각 빼고)', JSON.parse(before).map((x, i) => i === col('이야기 대상') || i === col('수정') ? null : x), after.map((x, i) => i === col('이야기 대상') || i === col('수정') ? null : x));
  eq('⑤ 이야기 대상 칸 빔', after[col('이야기 대상')] || '', '');

  eq('화면 오류 없음', page.errs, []);
  console.log('\n결과: 통과 ' + pass + ' / 실패 ' + fail);
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
