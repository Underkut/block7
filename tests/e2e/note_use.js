// 노트앱: 버튼 기록(use.js, usg.js) — 단축키 · 도구 · data-act 없는 단추 · 손짓이 세어지는지, 설정 창의 갈래
// node tests/e2e/note_use.js [사진 폴더]   글은 모두 지어낸 것. ?try=1 이라 저장과 로그인에 닿지 않는다
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), ROOT = path.join(__dirname, '../..'), OUT = process.argv[2], T = {'.html':'text/html', '.js':'text/javascript', '.png':'image/png', '.json':'application/json'};
(async () => {
  const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type':T[path.extname(f)] || 'text/plain'}); r.end(fs.readFileSync(f)); }).listen(0);
  let ok = 0, bad = 0; const eq = (n, a, b) => { const y = JSON.stringify(a) === JSON.stringify(b); y ? ok++ : bad++; console.log((y ? '  ✓ ' : '  ✗ ') + n + (y ? '' : `\n     나옴 ${JSON.stringify(a)}\n     바람 ${JSON.stringify(b)}`)); };
  const B = await chromium.launch();
  for (const touch of [0, 1]) {
    const c = await B.newContext(touch ? {viewport:{width:390, height:844}, hasTouch:true, isMobile:true} : {viewport:{width:1280, height:860}}), p = await c.newPage(), errs = [], wait = (n = 450) => p.waitForTimeout(n), act = l => touch ? l.tap() : l.click(); p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://127.0.0.1:${srv.address().port}/note/?try=1`); await p.waitForFunction(() => typeof usG === 'function' && typeof mtA !== 'undefined'); await wait(700);
    await p.evaluate(() => { const n = S.notes[0]; S.notes = [{...n, id:'n0', k:'etc', title:'봄 모임 준비', nb:'A', vs:[{i:'v1', n:'원본', ls:[{...ln('여는 말'), i:'h', h:1}, {...ln('귤을 산다'), i:'a'}]}]}]; S.nbs = [{id:'A', n:'가람', f:0, o:0, up:'', c:2, ic:'', k:'', v:'date'}]; S.id = 'n0'; S.v = 0; S.tab = 'nb'; S.nb = 'A'; S.scr = 'note'; S.side = 0; S.wm = null; S.us = {}; S.usn = {}; UB = {}; render(); }); await wait();
    const got = () => p.evaluate(() => { usPut(); return usSum('').map(([q, n]) => [q, usName(q.slice(q.indexOf('|') + 1)), n]); }), has = (l, name) => l.some(x => x[1] === name), cnt = (l, q) => (l.find(x => x[0] === q) || [0, 0, 0])[2];
    if (!touch) {
      await p.evaluate(() => startEdit(undefined, undefined, [1, 0])); await wait();
      // 실제 두 배치 줄에서 단추를 맨 뒤로 끈다. 누르기와 끌기 취소는 세지 않는다.
      const drag = (near, end, move) => p.evaluate(({near, end, move}) => {
        const arr = near ? nbArr : tbArr;
        arr(true);
        const bar = near ? $('nbl') : tbF2(), b = bar.querySelector(':scope > [data-k]:not(.tbo)');
        const r = b.getBoundingClientRect(), send = (type, x, y) => b.dispatchEvent(new PointerEvent(type, {bubbles:true, pointerId:91, clientX:x, clientY:y, pointerType:'mouse'}));
        send('pointerdown', r.left + r.width / 2, r.top + r.height / 2);
        if (move) send('pointermove', 3000, 3000);
        send(end, 3000, 3000);
        arr(false);
      }, {near, end, move});
      await drag(false, 'pointerup', false); await drag(true, 'pointercancel', true);
      eq('누르기와 취소는 배치 끌기에서 제외', cnt(await got(), 'ges|arDrag'), 0);
      await drag(false, 'pointerup', true);
      eq('위 도구 줄 배치 한 번', cnt(await got(), 'ges|arDrag'), 1);
      await drag(true, 'pointerup', true);
      eq('따라다니는 도구 배치 한 번 더', cnt(await got(), 'ges|arDrag'), 2);
      await p.keyboard.press('Control+b'); await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Alt+t'); await wait(); await p.keyboard.press('Escape'); await wait(); await p.keyboard.type('abc');
      const l = await got();
      eq('단축키가 이름과 함께', [has(l, '⌃B 굵게'), has(l, 'Tab 들여쓰기') || has(l, '⇥ 들여쓰기'), has(l, '⌥T 태그 달기')], [true, true, true]);
      eq('단축키로 한 일은 한 번만', l.filter(x => x[0] === 'key|op:bd').length, 0);
      eq('그냥 친 글자는 세지 않음', l.some(x => /[abc]$/.test(x[0]) && x[0].includes('KeyC')), false);
    }
    await p.evaluate(() => { document.querySelector('#toastWrap').innerHTML = ''; closeSheet(); if (S.edit) endEdit(); }); await wait();
    if (!touch) { await act(p.locator('#gpw .gpb')); await wait(); eq('data-act 없는 단추(간격 단추)', has(await got(), '간격 조절'), true); }
    else { await p.evaluate(() => { S.scr = 'list'; fit(); render(); }); await wait(); await act(p.locator('.phfab .fm')); await wait(); await act(p.locator('.phfab [data-v="meet"]')); await wait(); const l = await got(); eq('폰 떠 있는 단추의 항목마다', [has(l, '폰 떠 있는 단추 열기'), has(l, '폰 단추: 회의록')], [true, true]); }
    await p.evaluate(() => { chMove('h', ''); }); eq('끌기 손짓', cnt(await got(), 'ges|chMove'), 1);
    await p.evaluate(() => ACT.useO()); await wait(); if (OUT) await p.screenshot({path:path.join(OUT, (touch ? 'p' : 'c') + '-use.png')});
    await act(p.locator('[data-act="usG"][data-v="g"]')); await wait(600); eq('손짓만 보기', await p.evaluate(() => [...document.querySelectorAll('.usr b')].map(b => b.textContent)), touch ? ['챕터 끌어 옮기기'] : ['도구 배치 끌기', '챕터 끌어 옮기기']);
    eq('오류 없음', errs, []); await c.close();
  }
  await B.close(); srv.close(); console.log(`\n결과: 통과 ${ok} · 실패 ${bad}`); process.exit(bad ? 1 : 0);
})();
