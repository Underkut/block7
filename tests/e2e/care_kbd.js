// 심방 노트 1129 1) — 자판 · 이름 후보 · 알약 끌기 (node tests/e2e/care_kbd.js)
// 폰 크기 · 손가락(터치) 화면에서. 가짜 구글 시트는 care_write.js 의 것을 빌려 쓴다. 이름은 모두 지어낸 것.
//  B 입력 겹 화면(심방 · 출석 · 주요 시기 · 성도 고치기 · 계획)마다 — 칸을 누르면 아래 저장 단추가 숨고(자리는 그대로),
//    ① 커서를 빼지 않은 채 자판만 내려도(아이패드 '키보드 내리기') ② 칸을 떠나도 → 저장 단추가 화면 안에 다시 보이고 눌린다
//  C 이름을 일부만 치고 아래 후보를 '한 번' 누르면 들어간다 — 출석(attpick) · 심방(pickname) · 이야기 대상(abpick), 두 번 들어가지 않는다
//  A 주요 시기 종류 알약을 길게 눌러 끌면 — 화면은 굴러가지 않고(손가락 움직임을 막음) 차례가 바뀐다 · 길게 누르면 메뉴
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), vm = require('vm');
const FILE = 'file://' + path.join(__dirname, '..', '..', 'care', 'index.html');
{ const src = fs.readFileSync(path.join(__dirname, 'care_write.js'), 'utf8'), a = src.indexOf('// ── 가짜 시트 ──'), b = src.indexOf('(async () => {');
  if (a < 0 || b < a) { console.log('✗ care_write.js 에서 가짜 시트 구간을 찾지 못했습니다'); process.exit(1); }
  vm.runInThisContext(src.slice(a, b)); }
let pass = 0, fail = 0;
const eq = (name, got, want) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a === b) { pass++; console.log('  ✓', name); } else { fail++; console.log('  ✗', name, '\n    결과:', a, '\n    기대:', b); } };
const W = { timeout: 15000, polling: 100 };

(async () => {
  const b = await chromium.launch();
  SHEET.tabs[0].rows = [HEAD.slice(),
    ['11/2/2026 10:00:00', '11/1', '가온', '장년부', '식사', '이야기 하나', '', '', '중간'],
    ['11/3/2026 10:00:00', '11/2', '가람', '청년부', '식사', '이야기 둘', '', '', '중간'],
    ['11/4/2026 10:00:00', '11/3', '나래', '장년부', '식사', '이야기 셋', '', '', '중간']];
  const ctx = await b.newContext({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true, timezoneId: 'Asia/Seoul' });
  const page = await ctx.newPage();
  page.errs = []; page.on('pageerror', e => page.errs.push(e.message));
  page.on('dialog', d => d.accept());
  await page.route(/.*/, r => (r.request().url().startsWith('file:') ? r.continue() : route(r)));
  await page.addInitScript(() => {
    matchMedia = q => ({ matches: q.includes('reduce'), addEventListener() {}, addListener() {} });
    // 자판 흉내 — 아이폰처럼 innerHeight 는 그대로, visualViewport 높이만 줄었다 늘어난다
    const vv = new EventTarget(); vv.offsetTop = 0; vv.height = innerHeight; vv.width = innerWidth;
    Object.defineProperty(window, 'visualViewport', { get: () => vv, configurable: true }); window.__vv = vv;
  });
  await page.goto(FILE); await page.waitForTimeout(400);
  await page.evaluate(() => { USER = { email: 'test@example.com', uid: 'u', getIdToken: async () => 'x' }; AUTH_READY = true;
    save({ sheet: { id: 'S', name: '시험 시트' }, form: { id: 'F', name: '시험 폼' } });
    DB = { doc: p => ({ set: async () => {}, get: async () => ({ exists: false }) }) }; });
  await page.evaluate(() => googleStatus()); await page.waitForFunction(() => DATA.state === 'ok', null, W);
  await page.evaluate(() => ensurePrepared().catch(() => {})); await page.waitForTimeout(800);
  const LY = '#layers > .layer:last-child';
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const center = sel => page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sel);
  const tap = async sel => { const c = await center(sel); if (!c) return false; await touch('touchStart', c.x, c.y); await page.waitForTimeout(60); await touch('touchEnd'); await page.waitForTimeout(350); return true; };
  const kb = (open) => page.evaluate(o => { __vv.height = o ? innerHeight - 320 : innerHeight; __vv.dispatchEvent(new Event('resize')); }, open);
  // 아래 단추가 화면 안에 보이고, 그 자리를 누르면 그 단추가 눌리나
  const footOk = () => page.evaluate(L => { const f = document.querySelector(L + ' .ph-foot'), bt = f && f.querySelector('.btn'); if (!bt) return 'no-foot';
    const r = bt.getBoundingClientRect(), cs = getComputedStyle(f); if (cs.display === 'none' || cs.visibility === 'hidden') return 'hidden';
    if (r.bottom > innerHeight + 1 || r.top < 0) return 'off ' + Math.round(r.top) + '/' + innerHeight;
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return hit && hit.closest('.btn') === bt ? 'ok' : 'covered'; }, LY);
  const footState = () => page.evaluate(L => { const f = document.querySelector(L + ' .ph-foot'), cs = getComputedStyle(f); return [document.body.classList.contains('typing'), cs.display !== 'none', cs.visibility]; }, LY);

  // ── B 입력 겹 화면마다 ──
  const forms = [
    ['심방 입력', () => openEdit(null), '[data-f="nameq"]'],
    ['출석 입력', () => openAttEdit(), '[data-f="name"]'],
    ['주요 시기', () => openSigiEdit('가온'), '[data-f="evmemo"]'],
    ['성도 고치기', () => openPEdit('가온'), 'input.inp'],
    ['계획', () => openPlanEdit(null), 'input.inp:not([type=date]):not([type=time]), textarea'],
  ];
  for (const [nm, open, fsel] of forms) {
    await page.evaluate(o => { S.layers = []; render(); (0, eval)('(' + o + ')')(); }, open.toString()); await page.waitForTimeout(450);
    eq('B ' + nm + ' — 처음엔 저장 단추가 보인다', await footOk(), 'ok');
    await page.focus(LY + ' ' + fsel); await kb(true); await page.waitForTimeout(250);
    eq('B ' + nm + ' — 쓰는 동안 단추는 숨되 자리는 그대로(display 를 끄지 않음)', await footState(), [true, true, 'hidden']);
    await kb(false); await page.waitForTimeout(250);   // ① 커서는 칸에 둔 채 자판만 내림
    eq('B ' + nm + ' — 자판만 내려도(커서 그대로) 저장 단추가 다시 보이고 눌린다', [await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('inp') || document.activeElement.tagName === 'TEXTAREA'), await footOk()], [true, 'ok']);
    await kb(true); await page.waitForTimeout(150);
    eq('B ' + nm + ' — 자판이 다시 오르면 다시 숨는다', (await footState())[2], 'hidden');
    await page.evaluate(() => document.activeElement.blur()); await kb(false); await page.waitForTimeout(350);   // ② 칸을 떠남
    eq('B ' + nm + ' — 칸을 떠나도 저장 단추가 보이고 눌린다', await footOk(), 'ok');
  }

  // ── C 이름 후보 한 번에 ──
  await page.evaluate(() => { S.layers = []; render(); openAttEdit(); }); await page.waitForTimeout(450);
  await page.focus(LY + ' [data-f="name"]'); await page.keyboard.type('가'); await page.waitForTimeout(300);
  eq('C 출석 — 후보가 뜬다', await page.$$eval(LY + ' [data-act="attpick"]', x => x.map(e => e.dataset.v).sort()), ['가람', '가온']);
  await tap(LY + ' [data-act="attpick"][data-v="가온"]');
  eq('C 출석 — 한 번 누르면 들어간다 · 다른 것이 눌리지 않음(후보 줄이 걷힌 자리의 셀 단추 등)', await page.evaluate(() => [S.layers.map(l => l.type), topLayer().form.name]), [['attedit'], '가온']);
  eq('C 출석 — 넣은 뒤 자판은 내려간다(이름 칸에서 커서가 빠짐)', await page.evaluate(() => (document.activeElement.dataset || {}).f === 'name'), false);
  await page.evaluate(() => { window.__n = 0; attNameAdd = (o => function () { window.__n++; return o.apply(this, arguments); })(attNameAdd); whoAdd = (o => function () { window.__n++; return o.apply(this, arguments); })(whoAdd); });

  await page.evaluate(() => { S.layers = []; render(); openEdit(null); }); await page.waitForTimeout(450);
  await page.focus(LY + ' [data-f="nameq"]'); await page.keyboard.type('가'); await page.waitForTimeout(300);
  eq('C 심방 — 후보가 뜬다', await page.$$eval(LY + ' .sugg [data-act="pickname"], ' + LY + ' [data-act="pickname"]:not(.rn)', x => [...new Set(x.map(e => e.dataset.v))].sort()), ['가람', '가온']);
  await tap(LY + ' [data-act="pickname"]:not(.rn)[data-v="가람"]');
  eq('C 심방 — 한 번 누르면 이름 알약으로 · 한 번만', await page.evaluate(() => [splitNames(topLayer().form.name), window.__n]), [['가람'], 1]);

  await page.evaluate(() => { const L = topLayer(); L.aboutOpen = true; render(); }); await page.waitForTimeout(250);
  await page.focus(LY + ' [data-f="aboutq"]'); await page.keyboard.type('나'); await page.waitForTimeout(300);
  eq('C 이야기 대상 — 후보가 뜬다', await page.$$eval(LY + ' [data-act="abpick"]', x => x.map(e => e.dataset.v)), ['나래']);
  await tap(LY + ' [data-act="abpick"][data-v="나래"]');
  eq('C 이야기 대상 — 한 번 누르면 들어간다', await page.evaluate(() => topLayer().form.about), '나래');

  // ── A 주요 시기 알약 끌기 ──
  await page.evaluate(() => { S.layers = []; render(); openSigiEdit('가온'); }); await page.waitForTimeout(450);
  const PS = LY + ' .pills[data-k="event"] .opt[data-act="aone"]';
  const order = () => page.$$eval(PS, x => x.map(e => e.dataset.v));
  const o0 = await order();
  const grip = await page.evaluate(s => { const e = document.querySelectorAll(s)[2], r = e.getBoundingClientRect(); window.__held = e; return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, PS);
  await page.evaluate(() => { const L = document.querySelector('#layers > .layer:last-child'); L.scrollTop = 0; window.__tm = [0, 0]; document.addEventListener('touchmove', e => { window.__tm[0]++; if (e.defaultPrevented) window.__tm[1]++; }, { passive: false }); });
  await touch('touchStart', grip.x, grip.y); await page.waitForTimeout(650);
  eq('A 길게 누르면 메뉴가 뜬다(이름 바꾸기 · 지우기)', await page.$$eval(LY + ' .omenu', x => x.length), 1);
  eq('A 메뉴가 떠도 손가락이 잡은 알약은 그대로(갈아 끼우지 않음)', await page.evaluate(() => document.contains(window.__held)), true);
  for (let i = 1; i <= 14; i++) { await touch('touchMove', grip.x - i * 6, grip.y + i * 9); await page.waitForTimeout(30); }
  const mid = await page.evaluate(() => [document.querySelector('#layers > .layer:last-child').scrollTop, window.__tm[0] > 0 && window.__tm[0] === window.__tm[1]]);
  await touch('touchEnd'); await page.waitForTimeout(500);
  eq('A 끄는 동안 손가락 움직임은 모두 막힘 · 화면은 그대로', mid, [0, true]);
  const o1 = await order();
  eq('A 끈 알약의 차례가 바뀐다', JSON.stringify(o1) !== JSON.stringify(o0) && o1.slice().sort().join() === o0.slice().sort().join(), true);
  eq('A 끈 뒤 메뉴는 닫혀 있다', await page.$$eval(LY + ' .omenu', x => x.length), 0);

  eq('화면 오류 없음', page.errs, []);
  await b.close();
  console.log('\n결과: 통과 ' + pass + ' / 실패 ' + fail);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('✗ 멈춤:', e.message); process.exit(1); });
