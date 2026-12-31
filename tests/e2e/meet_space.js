// 회의록 간격 조절(HB 12/31 2-6): ⋮ 아래 단추 · 올리면 펼침 · 위아래 슬라이더 둘 · 회의마다 저장 · 손가락은 눌러서.
// node tests/e2e/meet_space.js [사진 둘 폴더]   이름 · 글은 모두 지어낸 것. 로그인 · 저장에 닿지 않는다(__MEET_TEST)
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), ROOT = path.join(__dirname, '../..'), OUT = process.argv[2];
const seed = ({IT, S}) => {
  const it = (f, g, st, t, o) => IT(f, g, st, t, o || {}), M = (id, title, cards) => ({id, title, date:'2030-03-02', time:'14:00', place:'', phase:'before', src:'직접 작성', att:[], sh:{target:'all', picks:[], link:false, exp:'7', code:''}, rec:{}, cards});
  const col = (c, k) => { c.tm = c.text.replace(/[^\n]/g, k).replace(/\n/g, '.'); return c; };
  S.meetings.push(M('m1', '봄 소풍 준비', [col(it('행사', 'todo', 'decided', '소풍 날짜\n토요일 오전'), 'd'), col(it('행사', 'todo', 'decided', '간식 고르기'), 'd'), col(it('행사', 'need', 'need', '비 오면 어디로'), 'n'), col(it('차량', 'todo', 'decided', '버스 두 대 빌리기'), 'x'), col(it('차량', 'prep', null, '주차 자리'), 't'), col(it('알림', 'todo', 'doing', '안내 글을 다음 주 월요일까지 모두에게 보내고 답을 받아서 인원을 다시 세기\n문자와 전화 가운데 무엇이 나은지도 함께 정하기'), 'x'), it('알림', 'prep', null, '사진 맡을 사람'), col(it('물품', 'prep', null, '돗자리'), 'e'), it('물품', 'prep', null, '물병'), it('정리', 'prep', null, '뒷정리'), it('회계', 'prep', null, '영수증')]));
};
const type = {'.html':'text/html', '.js':'text/javascript', '.png':'image/png', '.json':'application/json'};
(async () => {
  const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } let b = fs.readFileSync(f); if (f.endsWith('meet/index.html')) b = b.toString().replace('<meta charset="utf-8">', () => '<meta charset="utf-8"><script>window.__MEET_TEST={today:"2030-03-02",save:1,staff:[],seed:' + seed + '}</script>'); r.writeHead(200, {'content-type':type[path.extname(f)] || 'text/plain'}); r.end(b); }).listen(0); const URL0 = `http://127.0.0.1:${srv.address().port}/meet/`;
  let ok = 0, bad = 0; const eq = (n, a, b) => { const y = JSON.stringify(a) === JSON.stringify(b); y ? ok++ : bad++; console.log((y ? '  ✓ ' : '  ✗ ') + n + (y ? '' : `\n     나옴 ${JSON.stringify(a)}\n     바람 ${JSON.stringify(b)}`)); };
  const B = await chromium.launch(), open = async (w, h, o = {}) => { const c = await B.newContext(Object.assign({viewport:{width:w, height:h}}, o)), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(URL0); await p.waitForFunction(() => window.__meet); await p.evaluate(() => { __meet.openMeeting('m1'); __meet.render(); }); return p; };
  const shot = (p, n) => OUT ? p.screenshot({path:path.join(OUT, n + '.png')}) : 0, rest = p => p.waitForTimeout(700), ly = (p, v) => p.evaluate(v => { const m = __meet; m.ACT.bdV({dataset:{v}}); }, v).then(() => rest(p));
  const G = p => p.evaluate(() => { const m = __meet.S.meetings[0], M = __meet, L = M.BL(m).g[M.bdCls(M.bdW())]; return M.bdFs(m).map(f => [f, L[f]]); }), box = (p, f) => p.evaluate(f => { const r = [...document.querySelectorAll('#main #bd > .fld')].find(e => e.dataset.f === f).getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height}; }, f);
  const E = (p, f, a) => p.evaluate(f, a), sp = p => E(p, () => { const o = __meet.S.meetings[0].sp; return o ? {l:o.l, g:o.g} : null; }), btn = p => E(p, () => { const a = document.querySelector('#spw').getBoundingClientRect(), b = document.querySelector('#bar [data-act="meetMenu"]').getBoundingClientRect(); return [Math.round(a.left - b.left), a.top - b.bottom > 4 && a.top - b.bottom < 14, a.width > 30]; });
  const gap = p => E(p, () => { const c = [...document.querySelectorAll('#main .fld .cards > .node > .card')], a = c[0].getBoundingClientRect(), b = c[1].getBoundingClientRect(); return Math.round(b.top - a.bottom); }), lh = p => E(p, () => parseFloat(getComputedStyle(document.querySelector('#main .card .tx .tt')).lineHeight));
  const drag = async (p, k, q) => { const r = await E(p, k => { const r = document.querySelector('#spw .spt[data-k="' + k + '"]').getBoundingClientRect(); return {x:r.left + r.width / 2, y:r.top, h:r.height}; }, k); await p.mouse.move(r.x, r.y + r.h / 2); await p.mouse.down(); await p.mouse.move(r.x, r.y + 9 + (r.h - 18) * (1 - q), {steps:6}); await p.mouse.up(); await rest(p); };
  const hov = async p => { await p.hover('#spw > button'); await p.waitForTimeout(450); }, opened = p => E(p, () => getComputedStyle(document.querySelector('.spp')).visibility);

  let p = await open(1500, 900); await rest(p); await shot(p, 's1-button');
  eq('① ⋮ 바로 아래 둥근 단추 · 닫혀 있음 · 만지기 전에는 적지 않음', [await btn(p), await opened(p), await sp(p)], [[0, true, true], 'hidden', null]);
  const g0 = await gap(p), h0 = await lh(p);
  await hov(p); await shot(p, 's2-open'); eq('② 마우스를 올리면 펼쳐지고 슬라이더 둘', [await opened(p), await E(p, () => document.querySelectorAll('#spw [role=slider]').length)], ['visible', 2]);
  await drag(p, 'l', 1); const h1 = await lh(p); await drag(p, 'g', 1); await shot(p, 's3-wide'); const g1 = await gap(p);
  eq('③ 위로 끌면 줄 간격 · 카드 사이가 넓어지고 회의에 적힘', [h1 > h0 * 1.4, g1 > g0 * 2.5, await sp(p)], [true, true, {l:150, g:300}]);
  await p.mouse.move(300, 700); await p.waitForTimeout(700); eq('④ 마우스가 나가면 접힘', await opened(p), 'hidden');
  await hov(p); await drag(p, 'g', 0); await drag(p, 'l', 0); await shot(p, 's4-tight'); eq('⑤ 아래로 끌면 좁아짐', [await lh(p) < h0, await gap(p) < g0, await sp(p)], [true, true, {l:70, g:25}]);
  await E(p, () => __meet.ACT.undo()); await rest(p); eq('⑥ 실행취소로 바로 전 간격(줄)', await sp(p), {l:150, g:25});
  eq('⑦ 저장할 글에 실림', await E(p, () => __meet.uiDoc(__meet.S.meetings[0]).sp.g), 25);
  await E(p, () => { __meet.S.mode.m1 = 'after'; __meet.render(); }); await rest(p); await shot(p, 's5-after'); eq('⑧ 회의 후 화면에도 같은 간격 · 단추', [await E(p, () => document.querySelector('#main').style.getPropertyValue('--ksl')), (await btn(p))[2]], ['1.5', true]);
  await E(p, () => { __meet.S.mode.m1 = 'before'; __meet.render(); }); await ly(p, 'grid'); const gg = () => E(p, () => { const r = [...document.querySelectorAll('#main #bd > .fld')].map(e => e.getBoundingClientRect()); r.sort((a, b) => a.top - b.top || a.left - b.left); return Math.round(r[1].left - r[0].right); });
  await hov(p); await drag(p, 'g', 1); const w0 = await gg(); await hov(p); await p.click('#spw .spr[data-r="g"]'); await rest(p); const w1 = await gg(); await shot(p, 's6-grid'); eq('⑨ 그리드: 처음대로 누르면 카드 사이가 기본(14px)', [w0, w1, await sp(p)], [42, 14, {l:150}]);
  await p.click('#spw .spr[data-r="l"]'); await rest(p); eq('⑩ 둘 다 처음대로면 칸이 없어짐', await sp(p), null);
  await p.setViewportSize({width:1250, height:900}); await rest(p); eq('⑪-b 창이 좁아져도 단추는 ⋮ 바로 아래', await btn(p), [0, true, true]);
  await p.setViewportSize({width:1500, height:900}); await rest(p); eq('⑪-c 다시 넓혀도', await btn(p), [0, true, true]);
  await hov(p); await p.focus('#spw .spt[data-k="l"]'); await p.keyboard.press('ArrowUp'); await rest(p); eq('⑪ 키보드로도', await sp(p), {l:105}); eq('· 오류 없음', p.errs, []);

  p = await open(390, 800, {hasTouch:true, isMobile:true}); await rest(p); await shot(p, 'm1-button'); eq('⑫ 폰: 단추가 ⋮ 아래', (await btn(p)).slice(1), [true, true]);
  await p.tap('#spw > button'); await p.waitForTimeout(500); await shot(p, 'm2-open'); eq('⑫ 폰: 누르면 펼쳐짐', await opened(p), 'visible');
  { const cdp = await p.context().newCDPSession(p), r = await E(p, () => { const r = document.querySelector('#spw .spt[data-k="l"]').getBoundingClientRect(); return {x:r.left + r.width / 2, y:r.top, h:r.height}; }), T = (type, y) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints:type === 'touchEnd' ? [] : [{x:r.x, y}]});
    await T('touchStart', r.y + r.h / 2); for (let i = 1; i <= 8; i++) await T('touchMove', r.y + r.h / 2 - i * 9); await T('touchEnd'); await rest(p); }
  eq('⑫ 폰: 손가락으로 끌기 · 화면은 안 밀림', [(await sp(p) || {}).l > 130, await opened(p), await E(p, () => [scrollY, document.querySelector('#main').scrollTop])], [true, 'visible', [0, 0]]);
  await p.touchscreen.tap(60, 600); await p.waitForTimeout(500); eq('⑫ 폰: 바깥을 누르면 접힘', await opened(p), 'hidden'); eq('· 오류 없음', p.errs, []);
  await B.close(); srv.close(); console.log(`\n결과: 통과 ${ok} / 실패 ${bad}`); process.exit(bad ? 1 : 0);
})();
