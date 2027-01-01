// 원문 밑장과 먼데이 창이 같은 자리에서 만날 때: 원문을 여는 동안 먼데이 창은 비켜 있고, 닫으면 있던 그대로 돌아온다
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url'; import {open, T, done, page} from './page.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url)), mon = fs.readFileSync(path.join(dir, '../../fixtures/meet_mon.js'), 'utf8');
let H = page(); const i = H.indexOf('<script id="note-core">'); H = H.slice(0, i) + '<script>' + mon + ';window.__MON = MEET_MON();Object.assign(__MEET_TEST, {mon:__MON.ask, now2:"2027-01-01 11:40"});</script>' + H.slice(i);
for (const w of [390, 744, 1133, 1440]) {
  const o = open({html:H, w, h:w < 500 ? 844 : 900, touch:w < 1000, motion:false}), {M, S, ACT, $, $$, wait} = o, P = n => `[${w}] ${n}`, click = async e => { o.click(e); await wait(14); }, MW = M.MW, one = w < 500; ACT.dmReset(); await wait(20);
  const go = async () => { const e = o.d.createElement('i'); e.dataset.k = 'a'; ACT.dmGo(e); ACT.tpGo1(); await wait(60); ACT.tpGo(); await wait(20); }; await go(); const m = o.m(); T(P('전사문이 들어감'), m && m.tp && !!$('#tpcw .tpc'));
  // 먼데이 항목 하나를 창으로 연다
  if (one) S.screen = 'list'; MW.tab = 'mon'; M.render(); await wait(40); await click($$('[data-w="board"][data-b="b1"]').find(x => !x.closest('[hidden]'))); await click(M.LN.top().el.querySelector('[data-w="item"]')); T(P('먼데이 창이 열림'), !$('#mw').hidden && MW.ws.length === 1);
  const cls = () => $('#shell').className.split(' ').filter(x => /^mw/.test(x)).sort().join(); const was = cls();
  if (one) { S.screen = 'detail'; M.mwHide && M.mwHide(); MW.on = false; M.render(); }
  ACT.suT(); await wait(20); T(P('원문이 열림'), !$('#tpu').hidden && $$('#tpu .sgm').length > 10); T(P('먼데이 창은 비켜 있음'), $('#mw').hidden && $('#mwbar').hidden && !/mw-[RBMP]/.test($('#shell').className), $('#shell').className); T(P('자리 둘이 겹치지 않음'), $('#shell').classList.contains(w >= 1100 ? 'sus' : 'sub'));
  o.click($$('#main [data-sr]')[1]); T(P('줄 → 나온 말'), $$('#tpu .sgm.on').length > 0); ACT.suX(); await wait(30); T(P('닫으면 먼데이 창이 그대로'), one || !$('#mw').hidden && cls() === was, cls() + ' / ' + was); T(P('창도 하나 그대로'), MW.ws.length === 1);
  // 원문을 연 채 먼데이에서 다른 것을 열면 원문이 물러난다
  if (!one) { ACT.suT(); await wait(10); const b = M.LN.top().el.querySelectorAll('[data-w="item"]')[1]; if (b) { await click(b); await wait(20); T(P('먼데이를 열면 원문이 물러남'), !S.su && $('#tpu').hidden && !$('#mw').hidden); } }
  // 다른 회의록 나란히와도 하나만
  ACT.suT(); await wait(10); T(P('원문과 나란히 보기는 하나만'), !(S.su && S.rf)); ACT.tpUn ? 0 : 0; T(P('오류 없음'), !o.errs.length, o.errs.slice(0, 2).join('\n').slice(0, 700)); o.close();
}
done();
