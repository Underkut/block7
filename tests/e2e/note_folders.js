// 노트앱: 갈래 메뉴의 큰 단추 줄이 제자리에서 눌리는가 · 폴더와 노트북을 꾹 눌러 끌기(폴더 레일과 목록 전체, 손가락과 마우스)
// node tests/e2e/note_folders.js [사진 둘 폴더]   이름은 모두 지어낸 것. ?try=1 이라 저장과 로그인에 닿지 않는다
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), ROOT = path.join(__dirname, '../..'), OUT = process.argv[2], T = {'.html':'text/html', '.js':'text/javascript', '.png':'image/png', '.json':'application/json'};
(async () => {
  const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type':T[path.extname(f)] || 'text/plain'}); r.end(fs.readFileSync(f)); }).listen(0);
  let ok = 0, bad = 0; const eq = (n, a, b) => { const y = JSON.stringify(a) === JSON.stringify(b); y ? ok++ : bad++; console.log((y ? '  ✓ ' : '  ✗ ') + n + (y ? '' : `\n     나옴 ${JSON.stringify(a)}\n     바람 ${JSON.stringify(b)}`)); };
  const B = await chromium.launch(), wait = (p, n = 700) => p.waitForTimeout(n), shot = (p, n) => OUT ? p.screenshot({path:path.join(OUT, n + '.png')}) : 0;
  const open = async (touch, nb, u = 3) => { const c = await B.newContext(touch ? {viewport:{width:390, height:844}, hasTouch:true, isMobile:true} : {viewport:{width:1280, height:860}}), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/note/?try=1`); await p.waitForFunction(() => typeof NDL !== 'undefined' && NDL);
    await p.evaluate(([nb, u]) => { const b = (id, n, f, up, c) => ({id, n, f, o:0, up:up || '', c, ic:'', k:'', v:'date'}); S.nbs = [b('A', '가람', 1, '', 2), b('B', '나루', 1, '', 5), b('C', '다솜', 0, '', 6), b('a1', '첫째', 0, 'A', 1), b('a2', '둘째', 1, 'A', 3), b('a3', '셋째', 0, 'A', 7), b('x1', '깊은 곳', 0, 'a2', 4), b('b1', '강가', 0, 'B', 8)]; const n = S.notes[0]; S.notes = ['a1', 'a3', 'b1', 'C'].map((k, i) => ({...n, id:'n' + i, k:'etc', title:'글 ' + i, nb:k})); S.id = 'n0'; S.tab = 'nb'; S.nb = nb; S.lr = {u}; S.scr = 'list'; S.side = 1; render(); }, [nb, u]); await wait(p, 900);
    p.tree = () => p.evaluate(() => { const g = u => kids(u).map(b => b.id + (b.f ? '(' + g(b.id) + ')' : '')).join(' '); return g(''); }); const cd = touch && await c.newCDPSession(p), ev = (t, x, y) => cd.send('Input.dispatchTouchEvent', {type:t, touchPoints:t === 'touchEnd' ? [] : [{x, y}]});
    p.at = (id, f = .5) => p.evaluate(([id, f]) => { const e = [...document.querySelectorAll(getNb() ? '.lrr .lri' : '.nbtr .nbr')].find(e => e.dataset.nb === id), r = e.getBoundingClientRect(); return [r.left + Math.min(r.width / 2, 24), r.top + r.height * f]; }, [id, f]);
    let q; p.grab = async id => { q = await p.at(id); if (touch) { await ev('touchStart', ...q); await wait(p, 520); } else { await p.mouse.move(...q); await p.mouse.down(); } }; p.to = async (x, y) => { const s = q; for (let i = 1; i <= 8; i++) { const X = s[0] + (x - s[0]) * i / 8, Y = s[1] + (y - s[1]) * i / 8; touch ? await ev('touchMove', X, Y) : await p.mouse.move(X, Y); await wait(p, 24); } q = [x, y]; }; p.drop = async () => { touch ? await ev('touchEnd') : await p.mouse.up(); await wait(p, 900); }; p.tap = async (x, y) => touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y); return p; };
  const off = p => p.evaluate(() => [!!nd, document.querySelectorAll('.ndg,.ndp,.gone,.nin,.ngr').length]);

  for (const touch of [1, 0]) {
    const w = touch ? '손가락' : '마우스'; let p = await open(touch, 'A');
    if (touch) { await p.grab('A'); await p.drop(); } else { await p.mouse.click(...await p.at('A'), {button:'right'}); await wait(p); }
    await shot(p, `menu-${touch}`);
    const m = await p.evaluate(() => { const M = document.querySelector('.menu.mg').getBoundingClientRect(), h = document.querySelector('.menu .mgr h4').getBoundingClientRect(), b = [...document.querySelectorAll('.menu .mtl button')], r = b.map(e => e.getBoundingClientRect()); return [b.length, r.every(x => Math.abs(x.top - r[0].top) < 1 && x.left >= M.left && x.right <= M.right && x.bottom <= h.top + 1), b.every((e, i) => e.contains(document.elementFromPoint(r[i].left + r[i].width / 2, r[i].top + r[i].height / 2)))]; });
    eq(`${w} 폴더 메뉴: 큰 단추 넷이 한 줄로 맨 위에, 가려지지 않음`, m, [4, true, true]); { const b = await p.locator('.menu .mtl button').nth(2).boundingBox(); await p.tap(b.x + b.width / 2, b.y + b.height / 2); await wait(p); eq(`${w} '이름과 모양' 이 눌림`, await p.evaluate(() => S.sheet && S.sheet.k), 'nb'); } await p.context().close();

    p = await open(touch, 'A'); await p.grab('C'); let t = await p.at('A', .05); await p.to(t[0], t[1] - 8); await shot(p, `rail-${touch}`); eq(`${w} 레일: 끄는 동안 빈칸`, await p.evaluate(() => [!!nd, !!document.querySelector('.lrA .ndp:not([hidden])'), !!document.querySelector('.menu')]), [true, true, false]); await p.drop(); eq(`${w} 레일: 맨 앞으로 차례 바꾸기`, [await p.tree(), await off(p)], ['C A(a1 a2(x1) a3) B(b1)', [false, 0]]);
    await p.grab('C'); t = await p.at('B', .5); await p.to(...t); await p.drop(); eq(`${w} 레일: 폴더에 넣기`, await p.tree(), 'A(a1 a2(x1) a3) B(b1 C)');
    await p.grab('a3'); t = await p.at('a1', .1); await p.to(...t); await p.drop(); eq(`${w} 레일: 안쪽 열의 차례`, await p.tree(), 'A(a3 a1 a2(x1)) B(b1 C)');
    await p.grab('a1'); t = await p.at('B', .5); await p.to(...t); await wait(p, 1200); await shot(p, `spring-${touch}`); t = await p.at('b1', .1); await p.to(...t); await wait(p, 300); await p.drop(); eq(`${w} 레일: 다른 폴더 위에 머물러 열고 그 안의 앞자리에`, [await p.tree(), await off(p)], ['A(a3 a2(x1)) B(a1 b1 C)', [false, 0]]);
    await p.grab('a2'); t = await p.at('B', .9); await p.to(t[0] < 60 ? t[0] : 24, t[1] + 60); await p.drop(); eq(`${w} 레일: 폴더를 통째로 맨 바깥으로`, await p.tree(), 'A(a3) B(a1 b1 C) a2(x1)');
    await p.grab('B'); await p.to(touch ? 380 : 900, 500); await p.drop(); eq(`${w} 레일: 밖에 놓으면 그대로`, [await p.tree(), await off(p), await p.evaluate(() => S.nb)], ['A(a3) B(a1 b1 C) a2(x1)', [false, 0], 'A']); await shot(p, `after-${touch}`); eq(`${w} 오류 없음`, p.errs, []); await p.context().close();

    p = await open(touch, null); await p.grab('C'); t = await p.at('A', .1); await p.to(...t); await p.drop(); eq(`${w} 목록 전체: 차례 바꾸기`, await p.tree(), 'C A(a1 a2(x1) a3) B(b1)'); await p.grab('C'); t = await p.at('B', .5); await p.to(...t); await p.drop(); eq(`${w} 목록 전체: 폴더에 넣기`, [await p.tree(), p.errs], ['A(a1 a2(x1) a3) B(b1 C)', []]); await p.context().close();
  }
  // 폰: 세로선의 손잡이는 엄지가 처음에 위아래로 흔들려도, 살짝 옆을 잡아도 잡힌다(HB 12/31 "자꾸 이 자리에서 핸들이 안 잡혀")
  for (const [name, off, wob] of [['가운데를 잡고 처음에 아래로 흔들림', 0, [1, 8]], ['손잡이 옆 22px 에서', -22, [-1, 7]], ['곧게', 0, [-6, 0]]]) {
    const p = await open(1, 'A'), cd = await p.context().newCDPSession(p), ev = (t, x, y) => cd.send('Input.dispatchTouchEvent', {type:t, touchPoints:t === 'touchEnd' ? [] : [{x, y}]});
    const k = await p.evaluate(() => { const r = document.querySelector('.lrg i').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }), u = () => p.evaluate(() => Math.round(LR.x)), a = await u(), x = k[0] + off, y = k[1];
    await ev('touchStart', x, y); await ev('touchMove', x + wob[0], y + wob[1]); await wait(p, 30); for (let i = 1; i <= 8; i++) { await ev('touchMove', x - 12 * i, y + wob[1] + i); await wait(p, 30); } await wait(p, 150); await ev('touchEnd'); await wait(p, 1200);
    eq(`손잡이: ${name}`, [await u() < a - 40, p.errs], [true, []]); await p.context().close();
  }
  await B.close(); srv.close(); console.log(`\n${ok} 통과 · ${bad} 실패`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
