// node tests/e2e/note_date.js — 날짜 입력, 복제, 빈 창. ?try=1 전용
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), ROOT = path.join(__dirname, '../..'), T = {'.html':'text/html', '.js':'text/javascript', '.png':'image/png', '.json':'application/json'};
(async () => {
  const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type':T[path.extname(f)] || 'text/plain'}); r.end(fs.readFileSync(f)); }).listen(0);
  let ok = 0, bad = 0; const eq = (n, a, b) => { const y = JSON.stringify(a) === JSON.stringify(b); y ? ok++ : bad++; console.log((y ? '  ✓ ' : '  ✗ ') + n + (y ? '' : `\n     나옴 ${JSON.stringify(a)}\n     바람 ${JSON.stringify(b)}`)); };
  const B = await chromium.launch();
  try {
    const c = await B.newContext({locale:'ko-KR',viewport:{width:1280, height:860}}), p = await c.newPage(), errs = [], wait = (n = 450) => p.waitForTimeout(n); p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://127.0.0.1:${srv.address().port}/note/?try=1`); await p.waitForFunction(() => typeof usG === 'function' && typeof mtA !== 'undefined'); await wait(700);
    await p.evaluate(() => { const n = S.notes[0]; S.notes = [{...n, id:'n0', k:'etc', day:'', date:'2025-12-02', title:'봄 모임 준비', nb:'A', vs:[{i:'v1', n:'원본', ls:[{...ln('여는 말'), i:'h', h:1}, {...ln('귤을 산다'), i:'a'}]}]}]; S.nbs = [{id:'A', n:'가람', f:0, o:0, up:'', c:2, ic:'', k:'', v:'date'}]; S.id = 'n0'; S.v = 0; S.tab = 'nb'; S.nb = 'A'; S.scr = 'note'; S.side = 0; S.wm = null; S.us = {}; S.usn = {}; UB = {}; render(); }); await wait();
    await p.evaluate(() => ACT.when());
    const field = p.locator('#nd');
    // 브라우저에서 연·월·일을 차례로 입력한다. 한국어 날짜의 첫 칸은 연도.
    await field.focus();
    await p.keyboard.type('2026');
    eq('연도 네 자리와 포커스', await field.evaluate(e => [e.value, e === document.activeElement]), ['2026-12-02', true]);
    for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowLeft');
    await p.keyboard.press('ArrowRight');
    await p.keyboard.type('11');
    await p.keyboard.type('23');
    eq('월과 일', await field.inputValue(), '2026-11-23');
    // 기본 달력의 월 이동과 날짜 선택 때 오는 input을 같은 요소에 보낸다.
    eq('월 이동 후에도 입력칸 유지, 바꾸기 전 원본 유지', await field.evaluate(e => {
      for (const date of ['2026-12-23', '2026-12-07']) {
        e.value = date;
        e.dispatchEvent(new Event('input', {bubbles:true}));
        if (e !== $('nd')) return false;
      }
      return [S.sheet.date, nt().date, e.nextElementSibling.textContent.includes('26-1207')];
    }), ['2026-12-07', '2025-12-02', true]);
    await p.click('[data-act="whenGo"]');
    eq('날짜 확정', await p.evaluate(() => nt().date), '2026-12-07');
    await wait();
    eq('설정 첫 항목과 저장 상태', await p.evaluate(() => {
      const d = document.createElement('div');
      d.innerHTML = SH.set({})[1];
      return [d.querySelector('.opt').dataset.act, SH.acct()[1].includes(acLook()[1])];
    }), ['acctO', true]);
    eq('메뉴 중복과 구름 없음', await p.evaluate(() => [/복제|이 글로 새로 쓰기/.test(JSON.stringify(nMenuG())), !!$('bar').querySelector('.net')]), [false, false]);
    await p.click('#bar [aria-label="복제"]');
    eq('복제본 열기', await p.evaluate(() => [S.notes.length, nt().from.id]), [2, 'n0']);
    await p.evaluate(() => arrange(PRE[0], [S.id]));
    const add = '[data-act="winNew"][data-w="1"]';
    await p.click(add);
    eq('새 노트 창', await p.evaluate(() => S.sheet.k), 'new');
    await p.click('.shx');
    await wait();
    await p.click('[data-act="winPut"][data-id="n0"]');
    eq('취소 후 목록에서 열기', await p.evaluate(() => [S.id, S.notes.length]), ['n0', 2]);
    await p.evaluate(() => splitAt(1, 'b', nWin({t:'empty'})));
    await p.click('[data-act="winNew"][data-w="2"]');
    await p.click('[data-act="nGo"]');
    eq('새 자리에서 생성', await p.evaluate(() => [S.wm.h, S.notes.length, wNote(S.wm.w[1]).id]), [2, 3, 'n0']);
    eq('오류 없음', errs, []); await c.close();
  } finally { await B.close(); srv.close(); }
  process.exitCode = bad ? 1 : 0;
})();
