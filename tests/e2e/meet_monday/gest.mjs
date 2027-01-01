// 손짓과 끌기, 메뉴 길이, 꺼내는 길
import {open, T, done} from './dom.mjs';
const all = async o => { ['b1', 'b2', 'b3', 'b4'].forEach(b => { o.M.A.use.pf = o.M.A.use.pf || {}; o.M.A.use.pf['mw:s:' + b] = {v:'2026-12-31 08:00', at:1}; }); o.M.MW.tab = 'mon'; o.M.render(); await o.wait(40); };
const NOW = '#mw .mwsc:not([inert]) ';
{ // 마우스로 끌어 안건 위에, 분야 빈 곳에
  const o = open({w:1440}), {M, W, d, $, $$, ev, click:ck0, wait} = o; const click = async e => { ck0(e); await wait(14); }; await wait(20); await all(o); await click('#mwL0 [data-w="board"][data-b="b1"]'); await click('#mwL0 .mwsc:not([inert]) [data-w="item"]'); const K = () => M.S.meetings[0].cards, n = K().length;
  const drag = async (el, to) => { ev(el, 'mousedown', 5, 5); W.document.elementFromPoint = () => to; for (let i = 1; i < 6; i++) ev(d, 'mousemove', 5 + i * 30, 5 + i * 10); const g = !!$('.mwgh'); ev(d, 'mouseup', 160, 60); await wait(5); return g; };
  const h = $(NOW + '.ph2[data-dg]'), t0 = K()[1].text; T('끌기 시작', await drag(h, $('#card-' + K()[1].id))); T('안건에 들어감', K()[1].text.length > t0.length && K()[1].text.startsWith(t0)); T('개수 그대로', K().length === n);
  const f = $('#main .pg[data-f],#main [data-f]'); T('분야 자리', !!$('#main .pg[data-f]')); await drag($('#mwL0 .mwsc:not([inert]) .mwi[data-dg]'), $('#main .pg[data-f]') || f); T('빈 곳이면 새 안건', K().length === n + 1); const c = K().find(x => x.mo && x.mo.some(y => y.k === 'item')); T('항목이 붙음', !!c);
  await drag($(NOW + '.ph2[data-dg]'), $('#side')); T('다른 데 놓으면 아무 일 없음', K().length === n + 1); T('유령 없음', !$('.mwgh.on')); T('오류 없음', !o.errs.length, o.errs[0]); o.close(); }
{ // 폰 손짓
  const o = open({w:390, h:844, touch:true}), {M, $, tev, click:ck0, wait} = o; const click = async e => { ck0(e); await wait(14); }; await wait(20); await all(o); M.S.screen = 'detail'; M.render(); await click('#mwfb [data-w="open"]');
  const cur = q => M.RW.top().el.querySelector(q); await click(cur('[data-w="board"]')); await click(cur('.mwi')); const n = M.RW.s.length; T('세 층', n === 3, n);
  const x0 = $('#mw').getBoundingClientRect().left + 5, sw = (e, x, y, X, Y) => { tev(e, 'touchstart', x, y); for (let i = 1; i <= 8; i++) tev(e, 'touchmove', x + (X - x) * i / 8, y + (Y - y) * i / 8); tev(e, 'touchend', X, Y); };
  sw(cur('.mwb'), x0, 300, x0 + 260, 305); T('밀어서 한 걸음', M.RW.s.length === n - 1, M.RW.s.length); await wait(360);
  sw(cur('.mwb'), x0 + 90, 300, x0 + 300, 305); T('가운데서 밀면 그대로', M.RW.s.length === n - 1);
  sw(cur('.mwb'), x0, 300, x0 + 260, 305); await wait(360); T('첫 화면', M.RW.s.length === 1 && M.MW.on);
  sw(cur('.mwb'), x0, 300, x0 + 260, 305); T('마지막엔 회의글로', !M.MW.on && M.MW.ws.length === 1); await wait(360);
  sw($('#mwfb button'), 380, 600, 330, 602); T('손잡이를 당기면 다시', M.MW.on); await wait(360);
  M.S.screen = 'list'; M.MW.on = false; M.render(); await click($('#mwL0 .mwsc:not([inert]) [data-w="item"]')); T('창 둘', M.MW.ws.length === 2); await wait(360);
  const a = M.RW; sw(cur('.mwh .tt2'), 100, 80, 320, 84); T('머리를 밀어 옆 창', M.RW !== a); await wait(360); const b = M.RW;
  sw(cur('.mwh .tt2'), 100, 80, 320, 84); T('더 없으면 그대로', M.RW === b); await wait(360); sw(cur('.mwh .tt2'), 320, 80, 90, 84); T('반대로', M.RW === a);
  T('폰 오류 없음', !o.errs.length, o.errs[0]); o.close(); }
{ // 메뉴는 여섯 줄까지(상태 고르기는 상태 수만큼)
  const o = open({w:390, touch:true}), {M, $, $$, click:ck0, wait} = o; const click = async e => { ck0(e); await wait(14); }; await wait(20); await all(o); M.S.screen = 'list'; M.render(); await wait(20); const N = () => $$('#menuWrap [data-act="mwM"]').length; await click('#mwL0 [data-w="board"][data-b="b1"]'); await click('#mwL0 .mwsc:not([inert]) [data-w="bm"]'); T('보드 메뉴', N() && N() <= 6, N()); M.ACT.menuClose(); await click('#mwL0 .mwsc:not([inert]) [data-w="item"]'); await click(NOW + '[data-w="im"]'); T('항목 메뉴', N() && N() <= 6, N()); M.ACT.menuClose(); await click(NOW + '.mwt[data-w="act"]'); await click(NOW + '[data-w="um"]'); T('글 메뉴', N() && N() <= 6, N()); o.close(); }
{ // 1열을 접어도 먼데이로 갈 길이 남는다, 안건을 먼데이로 올리기
  const o = open({w:1440}), {M, $, click:ck0, wait, ACT} = o; const click = async e => { ck0(e); await wait(14); }; await wait(20); await all(o); ACT.sideFold({dataset:{}}); M.render(); T('접으면 떠 있는 단추', !!$('#mwfb [data-w="open"]')); ACT.sideFold({dataset:{}}); M.render(); T('펴면 단추 없음', !$('#mwfb button')); const e = {dataset:{id:'k1'}}; ACT.mwOut(e); T('올릴 곳 고르기', !!$('#mwL0 .mwout')); await click('#mwL0 [data-w="board"][data-b="b1"]'); await click('#mwL0 .mwsc:not([inert]) [data-w="item"]'); T('글이 채워짐', /1월 첫 주일 순서/.test($('#mw .mwcp textarea').value)); T('내 기록은 빠짐', !/정하기/.test($('#mw .mwcp textarea').value)); T('오류 없음', !o.errs.length, o.errs[0]); o.close(); }
{ // 확인 판은 머리를 내리거나 왼쪽 끝에서 밀어도 닫히고, 쓰던 글은 남는다
  const o = open({w:390, h:844, touch:true}), {M, $, tev, click:ck0, wait} = o; const click = async e => { ck0(e); await wait(14); }; await wait(20); await all(o); M.S.screen = 'list'; M.render(); await wait(20); await click('#mwL0 [data-w="board"][data-b="b1"]'); await click('#mwL0 .mwsc:not([inert]) [data-w="item"]'); await click('#mw [data-w="wr"]'); const t = $('#mw .mwcp textarea'); t.value = '확인했습니다'; t.dispatchEvent(new o.W.Event('input', {bubbles:true})); const sw = (e, x, y, X, Y) => { tev(e, 'touchstart', x, y); for (let i = 1; i <= 8; i++) tev(e, 'touchmove', x + (X - x) * i / 8, y + (Y - y) * i / 8); tev(e, 'touchend', X, Y); };
  await click('#mw [data-w="csend"]'); T('확인 판 열림', !$('#mw .mwq').hidden); sw($('#mw .mwq .qh b'), 200, 400, 204, 800); await wait(20); T('머리를 내리면 닫힘', $('#mw .mwq').hidden && $('#mw .mwcp textarea').value === '확인했습니다'); await click('#mw [data-w="csend"]'); const x0 = $('#mw .mwq').getBoundingClientRect().left + 6; sw($('#mw .mwq .qb'), x0, 500, x0 + 330, 504); await wait(20); T('왼쪽 끝에서 밀어도 닫힘', $('#mw .mwq').hidden); T('올라간 것 없음', !o.W.__MON.LOG.some(x => x[1].op === 'up')); T('판 오류 없음', !o.errs.length, o.errs[0]); o.close(); }
done();
