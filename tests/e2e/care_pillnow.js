// 심방 노트 1212 — 새 알약이 바로 보이는가 · 성도 고치기 알약 더하기/고치기/지우기 (node tests/e2e/care_pillnow.js)
// 가짜 시트는 care_write.js 의 것을 빌려 쓴다. 이름은 모두 지어낸 것.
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
  const vis = sel => page.$$eval(sel, x => x.map(e => e.dataset.v));
  // ① 심방 입력 — 새 알약이 바로 보인다 (소속 · 태그 · 할 일 · 방식)
  await page.evaluate(() => { S.layers = []; openEdit(null); }); await page.waitForTimeout(400);
  for (const [k, nv] of [['roles', '새소속'], ['tags', '새태그'], ['acts', '새할일'], ['method', '새방식']]) {
    await page.evaluate(k => { const L = topLayer(); L.crow = k; render(); }, k);
    const add = LY + ' [data-act="aoptadd"][data-k="' + k + '"], ' + LY + ' [data-act="aplus"][data-k="' + k + '"]';
    await page.click(add); await page.waitForTimeout(150);
    if (!(await page.$(LY + ' [data-optadd="' + k + '"]'))) { await page.click(LY + ' [data-act="aoptadd"][data-k="' + k + '"]'); await page.waitForTimeout(150); }
    await page.fill(LY + ' [data-optadd="' + k + '"]', nv); await page.press(LY + ' [data-optadd="' + k + '"]', 'Enter');
    await page.waitForTimeout(50);
    const now = await page.$$eval(LY + ' .pills[data-k="' + k + '"] .opt', x => x.map(e => e.dataset.v));
    eq('① ' + k + ' — 누른 직후 새 알약이 보인다', now.includes(nv), true);
    await page.waitForTimeout(2500);
    const later = await page.$$eval(LY + ' .pills[data-k="' + k + '"] .opt', x => x.map(e => e.dataset.v));
    eq('① ' + k + ' — 시트에 쓴 뒤에도 보인다', later.includes(nv), true);
  }
  // ② 모든 알약 칸 — 심방 입력(좁은 화면 · 넓은 화면) · 출석 입력
  for (const [name, open, vw] of [['심방 입력 넓게', () => openEdit(null), 1100], ['심방 입력 좁게', () => openEdit(null), 420], ['출석 입력', () => openAttEdit(null, ''), 1100]]) {
    await page.setViewportSize({ width: vw, height: 900 });
    await page.evaluate(() => { S.layers = []; render(); }); await page.evaluate(open); await page.waitForTimeout(400);
    const ks = await page.$$eval(LY + ' [data-act="aoptadd"]', x => [...new Set(x.map(e => e.dataset.k))]);
    for (const k of ks) {
      if (k === 'fav' || k === 'svc') continue;
      await page.evaluate(k => { const L = topLayer(); if (L.type === 'edit') L.crow = k; render(); }, k);
      const el = await page.$(LY + ' [data-act="aoptadd"][data-k="' + k + '"]'); if (!el) { eq('② ' + name + ' ' + k + ' — 더하기 단추 없음', k, 'x'); continue; }
      await el.evaluate(e => e.click()); await page.waitForTimeout(150);
      const nv = '새' + k;
      await page.fill(LY + ' [data-optadd="' + k + '"]', nv); await page.press(LY + ' [data-optadd="' + k + '"]', 'Enter'); await page.waitForTimeout(60);
      const now = await page.evaluate(([k, nv]) => [...document.querySelectorAll('#layers > .layer:last-child .pills[data-k="' + k + '"] .opt')].some(e => e.dataset.v === nv), [k, nv]);
      await page.waitForTimeout(2500);
      const later = await page.evaluate(([k, nv]) => [...document.querySelectorAll('#layers > .layer:last-child .pills[data-k="' + k + '"] .opt')].some(e => e.dataset.v === nv), [k, nv]);
      eq('② ' + name + ' · ' + k + ' — 바로 · 시트 쓴 뒤', [now, later], [true, true]);
    }
  }
  // ③ 시트에 쓰는 동안 다른 읽기(loadData)가 끼어들어도 새 알약이 사라지지 않는다
  await page.setViewportSize({ width: 1100, height: 900 });
  await page.evaluate(() => { S.layers = []; render(); openEdit(null); }); await page.waitForTimeout(400);
  await page.evaluate(() => { if (!window._bv) { window._bv = batchValues; window.batchValues = async (...a) => { await new Promise(r => setTimeout(r, 1200)); return window._bv(...a); }; } });
  for (const k of ['method', 'roles', 'tags']) {
    await page.evaluate(k => { topLayer().crow = k; render(); }, k);
    await page.evaluate(k => { const q = a => document.querySelector('.layer:last-child [data-act="' + a + '"][data-k="' + k + '"]'); if (q('aplus')) q('aplus').click(); }, k); await page.waitForTimeout(100);
    await page.evaluate(k => document.querySelector('.layer:last-child [data-act="aoptadd"][data-k="' + k + '"]').click(), k); await page.waitForTimeout(100);
    await page.fill(LY + ' [data-optadd="' + k + '"]', '끼어듦' + k);
    await page.evaluate(k => { const i = document.querySelector('[data-optadd="' + k + '"]'); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); loadData(true); }, k);
    await page.waitForTimeout(5000);
    const ok = await page.evaluate(k => [...document.querySelectorAll('#layers > .layer:last-child .pills[data-k="' + k + '"] .opt')].some(e => e.dataset.v === '끼어듦' + k), k);
    const inSheet = await page.evaluate(k => k === 'method' ? (DATA.visOpts && (DATA.visOpts.method || []).includes('끼어듦' + k)) : (DATA.opts[k] || []).includes('끼어듦' + k), k);
    eq('③ ' + k + ' — 쓰는 중 loadData 가 끼어도 화면에 보인다 · 목록에 남는다', [ok, inSheet], [true, true]);
  }
  // ④ 성도 고치기 — 소속 · 역할 알약 더하기 · 이름 바꾸기 · 지우기 · 순서(심방 입력과 같은 길)
  await page.evaluate(() => { window.batchValues = window._bv; S.layers = []; openLayer('person', { name: '가온' }); }); await page.waitForTimeout(300);
  await page.click(LY + ' .pe-hd'); await page.waitForTimeout(300);
  const pv = () => page.$$eval(LY + ' .pills[data-k="roles"] .opt[data-act="ftog"]', x => x.map(e => e.dataset.v));
  const attrRoles = () => page.evaluate(() => (DATA.attrRows || []).filter(r => r.attr === '구분' && !r.hidden).map(r => r.val));
  eq('④ 성도 고치기에 더하기 단추가 있다', await page.$$eval(LY + ' .pills[data-k="roles"] [data-act="aoptadd"]', x => x.length), 1);
  await page.click(LY + ' .pills[data-k="roles"] [data-act="aoptadd"]'); await page.waitForTimeout(150);
  await page.fill(LY + ' [data-optadd="roles"]', '새모임'); await page.press(LY + ' [data-optadd="roles"]', 'Enter'); await page.waitForTimeout(60);
  eq('④ 더하자마자 알약이 보이고 켜져 있다', await page.$$eval(LY + ' .pills[data-k="roles"] .opt[data-v="새모임"]', x => x.map(e => e.getAttribute('aria-pressed'))), ['true']);
  await page.waitForTimeout(2500);
  eq('④ 시트 속성 탭에도 들어갔다 · 알약도 그대로', [(await attrRoles()).includes('새모임'), (await pv()).includes('새모임')], [true, true]);
  // 이름 바꾸기 (길게 누름 대신 메뉴를 바로 연다)
  await page.evaluate(() => { window.prompt = () => '새모임둘'; window.confirm = () => true; attOptMenu('roles', '새모임'); }); await page.waitForTimeout(200);
  eq('④ 알약 메뉴(이름 바꾸기 · 지우기)가 뜬다', await page.$$eval('.omenu button', x => x.map(e => e.textContent).slice(0, 2)), ['이름 바꾸기', '지우기']);
  await page.click('.omenu [data-act="aoptren"]'); await page.waitForTimeout(2500);
  eq('④ 이름 바꾸기 — 알약이 새 이름으로', [(await pv()).includes('새모임둘'), (await pv()).includes('새모임')], [true, false]);
  await page.evaluate(() => attOptMenu('roles', '새모임둘')); await page.waitForTimeout(200);
  await page.click('.omenu [data-act="aoptdel"]'); await page.waitForTimeout(2500);
  eq('④ 지우기 — 알약이 빠지고 속성 탭에서 숨김', [(await pv()).includes('새모임둘'), (await attrRoles()).includes('새모임둘')], [false, false]);
  // 끌어 순서 바꾸기
  const before = await pv();
  await page.evaluate(([a, b]) => attrReorder('roles', [b, a].concat(DATA.opts.roles.filter(x => x !== a && x !== b))), [before[0], before[1]]); await page.waitForTimeout(1500);
  eq('④ 순서를 바꾸면 성도 고치기 알약도 그 차례', (await pv()).slice(0, 2), [before[1], before[0]]);
  // 켜고 끄기 · 저장은 예전 그대로
  await page.click(LY + ' .pills[data-k="roles"] .opt[data-v="' + before[0] + '"]'); await page.waitForTimeout(100);
  eq('④ 알약을 눌러 켜면 고른 값에 든다', await page.evaluate(() => topLayer().form.roles.length > 0), true);
  await page.evaluate(() => { topLayer().dirty = false; S.layers = []; render(); });
  // ⑤ 이름을 바꾸면 ★(바로 적을 분) · 출석 입력 · 대량 입력의 옛 이름 알약도 새 이름으로 (옛 '데이빗' 알약이 남던 것)
  const OT = () => SHEET.tabs.find(t => t.title === '출석 선택지');
  OT().rows.push(['바로 적을 분', '나래'], ['바로 적을 분', '다온']);
  await page.evaluate(() => { S.layers = []; return loadData(true); }); await page.waitForTimeout(800);
  eq('⑤ 바꾸기 전 ★ 에 나래 · 다온', await page.evaluate(() => ATTO().fav), ['나래', '다온']);
  await page.evaluate(() => { openLayer('person', { name: '나래' }); }); await page.waitForTimeout(300);
  await page.click(LY + ' .pe-hd'); await page.waitForTimeout(300);
  await page.fill(LY + ' input[data-f="pname"]', '최나래'); await page.click(LY + ' [data-act="peditsave"]');
  await page.waitForFunction(() => S.layers.every(l => l.type !== 'pedit') && DATA.state === 'ok', null, { timeout: 8000 }); await page.waitForTimeout(2500);
  eq('⑤ ★ 목록 — 새 이름으로 (옛 이름은 없다)', await page.evaluate(() => ATTO().fav), ['최나래', '다온']);
  eq("⑤ 시트 '출석 선택지' 탭도 새 이름으로", OT().rows.filter(r => r[0] === '바로 적을 분').map(r => r[1]), ['최나래', '다온']);
  await page.evaluate(() => { S.layers = []; goTab('attend'); render(); }); await page.waitForTimeout(500);
  eq('⑤ 출석 탭 ★ 알약에 옛 이름 없음', await page.$$eval('#app .ngpane [data-act="favgo"]', x => x.map(e => e.dataset.v)), ['최나래', '다온']);
  await page.evaluate(() => { DATA.attOpts.fav = ['나래', '최나래', '다온']; render(); });   // 시트에 옛 이름이 남아 있어도(고치기 전 · 다른 기기) 화면은 새 이름 하나로
  eq('⑤ 시트에 옛 이름이 남아 있어도 화면은 새 이름 하나', await page.evaluate(() => ATTO().fav), ['최나래', '다온']);
  await page.evaluate(() => { openAttEdit(null, ''); }); await page.waitForTimeout(400);
  eq('⑤ 출석 입력 — 이름 알약에 옛 이름 없음', await page.$$eval(LY + ' .ngpane [data-act="ngpick"]', x => x.map(e => e.dataset.v)), ['최나래', '다온']);
  await page.evaluate(() => { topLayer().dirty = false; S.layers = []; render(); openBulk(); }); await page.waitForTimeout(500);
  eq('⑤ 출석 한꺼번에 — 옛 이름 알약 없음 · 새 이름 하나', await page.$$eval(LY + ' .bkp', x => x.map(e => e.textContent.trim()).filter(t => /나래/.test(t))), ['최나래']);
  await page.evaluate(() => { topLayer().dirty = false; S.layers = []; render(); });
  eq('화면 오류 없음', page.errs, []);
  console.log('\n결과: 통과 ' + pass + ' / 실패 ' + fail);
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
