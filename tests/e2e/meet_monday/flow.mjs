// HB가 말한 일을 그대로 해 본다: 찾기 · 보기 · 쓰기 · 안건으로 옮기기 · 층 오가기
import {open, T, done} from './dom.mjs';
const typ = (o, e, v) => { e.value = v; e.setSelectionRange(v.length, v.length); e.dispatchEvent(new o.W.Event('input', {bubbles:true})); };
const old = o => ['b1', 'b2', 'b3', 'b4'].forEach(b => { o.M.A.use.pf = o.M.A.use.pf || {}; o.M.A.use.pf['mw:s:' + b] = {v:'2026-12-31 08:00', at:1}; });
const boot = async w => { const o = open({w, h:w < 500 ? 844 : 900, touch:w < 1000}); await o.wait(20); old(o); o.SV = o.W.__MON; if (w < 500) o.M.S.screen = 'detail'; o.M.MW.tab = 'mon'; o.M.render(); await o.wait(40); return o; };
const top = o => o.M.RW.s[o.M.RW.s.length - 1], K = o => o.M.S.meetings[0].cards, itm = (o, n) => Object.values(o.SV.MI).find(i => i.n === n);
const NOW = '#mw .mwsc:not([inert]) ';
for (const w of process.argv[2] ? [+process.argv[2]] : [390, 744, 1133, 1440]) for (const v of 'b') {
  const o = await boot(w), {M, $, $$, click:ck0, wait, errs} = o, click = async e => { ck0(e); await wait(14); }, N = `${w}${v} `, MW = M.MW, ph = w < 500, i1 = itm(o, '첫 주일 예배 순서');
  let n = 0;
  if (ph) { M.S.screen = 'list'; M.render(); }
  const e = $$('[data-w="board"][data-b="b1"]').find(x => !x.closest('[hidden]')); T(N + '보드 단추가 보임', !!e); await click(e); n++; T(N + '보드까지 두 번 안에', n <= 2, n);
  const st = M.LN; T(N + '보드가 열림', st.top().k === 'board'); T(N + '이번 묶음의 줄', st.top().el.querySelectorAll('.mwi').length >= 4);
  await click(st.top().el.querySelector(`[data-w="item"][data-i="${i1.id}"]`)); T(N + '항목 열림', top(o).k === 'item' && !$('#mw').hidden); if (!ph) T(N + '회의글과 함께', $('#shell').classList.contains('mwt') && !!$('#card-k1') && !$('#mwbar').hidden);
  await click(NOW + '[data-seg="mwit"] [data-v="c"]'); await wait(8); T(N + '모든 열', $$(NOW + '.mwcs button').length >= 6); await click(NOW + '[data-seg="mwit"] [data-v="u"]'); await wait(8); T(N + '글', $$(NOW + '.mwup').length > 0);
  const im = $(NOW + '[data-w="file"]'); if (im) { await click(im); T(N + '크게 보기', !$('#mwv').hidden); await click('#mwv [data-w="vx"]'); T(N + '닫힘', $('#mwv').hidden); }
  // 글 쓰기 · 댓글: 확인을 눌러야만 올라간다
  const c0 = i1.ups.length; await click($$('#mw [data-w="wr"]').pop()); typ(o, $('#mw .mwcp textarea'), '순서지 확인했습니다 @박보람 부탁해요'); await click('#mw [data-w="csend"]'); T(N + '확인 판', !$('#mw .mwq').hidden); T(N + '아직 안 올라감', i1.ups.length === c0);
  await click('#mw .mwq [data-w="qyes"]'); await wait(660); T(N + '올라감', i1.ups.length === c0 + 1);
  const u = i1.ups.find(x => x.by !== 'me'), r0 = u.re.length; if (ph) await click(`#mw .mwt[data-u="${u.id}"]`); await click(`#mw [data-w="re"][data-u="${u.id}"]`); typ(o, $('#mw .mwcp textarea'), '네 좋아요'); await click('#mw [data-w="csend"]'); await click('#mw .mwq .btn[data-w="qno"]');
  T(N + '취소하면 글이 남음', u.re.length === r0 && $('#mw .mwcp textarea').value === '네 좋아요'); await click('#mw [data-w="csend"]'); await click('#mw .mwq [data-w="qyes"]'); await wait(660); T(N + '댓글', u.re.length === r0 + 1);
  // 안건에 넣기와 되돌리기
  if (ph) M.S.screen = 'detail'; else MW.to = {c:'k1'}; M.render();
  const t0 = K(o)[0].text, l0 = K(o).length, pb = `#mw [data-w="put"][data-k="p:${u.id}"]`; if (!$(pb)) await click(`#mw .mwt[data-u="${u.id}"]`); await click(pb);
  if (ph) { T(N + '넣을 곳 고르기', !$('#mw .mwq').hidden); await click('#mw [data-w="qto"][data-c="k1"]'); }
  const k1 = K(o)[0]; T(N + '글이 안건 끝에', k1.text.startsWith(t0) && k1.text.length > t0.length); T(N + '출처가 붙음', (k1.mo || []).some(x => x.k === 'src')); T(N + '색이 없음', !/[a-z]/.test((k1.tm || '').slice(t0.length))); T(N + '카드에 보임', !!$('#card-k1 .mwmo'));
  await click('.toast button'); T(N + '되돌리기', K(o)[0].text === t0 && !(K(o)[0].mo || []).length, K(o)[0].text.slice(0, 80));
  M.mwPut(M.wPart('i:' + i1.id), {m:M.S.meetings[0], f:'공간'}); T(N + '새 안건', K(o).length === l0 + 1 && K(o).some(c => c.text.startsWith('첫 주일 예배 순서') && c.f === '공간'));
  // 여러 창: 하나 더 열고 오가기, 쓰던 글이 남는가
  const inW = q => M.RW.top().el.querySelector(q), wr = () => inW('[data-w="wr"]') || $('#mw .mwft [data-w="wr"]'), mn = () => $$('#menuWrap [data-act="mwM"]');
  const sub = Object.values(M.MI).find(x => x.b === i1.b && !x.pa && x.id !== i1.id && x.ups.length); if (ph) { M.S.screen = 'list'; M.render(); }
  await click(M.LN.top().el.querySelector(`[data-w="item"][data-i="${sub.id}"]`)); T(N + '창 둘', MW.ws.length === 2 && top(o).i === sub.id); await click(wr()); typ(o, $('#mw .mwcp textarea'), '쓰다 만 글');
  const tb = k => $$('#mwbar .mwtw2 [data-w="tab"]')[k];
  if (ph) { await click(inW('[data-w="wins"]')); T(N + '창 목록', mn().length === 4, mn().length); await click(mn()[1]); } else { T(N + '창 이름', !!tb(1)); await click(tb(0)); }
  T(N + '첫 창으로', top(o).i === i1.id);
  if (ph) {
    await click(inW('[data-w="wins"]')); await click(mn()[0]); T(N + '회의글로, 창은 남음', $('#mw').hidden && MW.ws.length === 2 && !!$('#card-k1')); T(N + '손잡이에 창 수', /2/.test($('#mwfb').textContent));
    await click('#mwfb [data-w="open"]'); T(N + '다시 그 창', !$('#mw').hidden && top(o).i === i1.id); M.wGo(MW.ws[1]);
  } else {
    await click('#mwbar [data-t=""]'); T(N + '회의글만 크게', $('#mw').hidden && MW.ws.length === 2); await click('#mwbar [data-w="split"]'); T(N + '다시 나란히', !$('#mw').hidden);
    await click(tb(1)); T(N + '둘째 창', top(o).i === sub.id); await click(tb(1)); T(N + '먼데이만 크게', $('#shell').classList.contains('mw-M')); await click(tb(1)); T(N + '나란히로', !$('#shell').classList.contains('mw-M'));
  }
  await click(wr()); T(N + '쓰던 글이 남음', $('#mw .mwcp textarea').value === '쓰다 만 글'); await click('#mw [data-w="cpx"]');
  await click(inW('[data-w="x"]')); T(N + '그 창만 닫힘', MW.ws.length === 1 && top(o).i === i1.id); await click(inW('[data-w="x"]')); T(N + '모두 닫힘', !MW.ws.length && $('#mw').hidden && !$('#shell').classList.contains('mwt'));
  if (ph) { M.S.screen = 'list'; M.render(); } while (M.LN.s.length > 1) M.LN.back();
  const box = $$('[data-in2="q"]').find(x => !x.closest('[hidden],[inert]')); T(N + '찾기 칸', !!box);
  if (box) { typ(o, box, '순서지'); await wait(700); const sc = $$('.mwsc').find(x => !x.closest('[hidden]') && !x.hasAttribute('inert') && x.querySelector('[data-seg="mwfk"]')); T(N + '찾은 것', !!sc && sc.querySelectorAll('.mwms,.mwi').length > 0, sc && sc.textContent.slice(0, 80)); }
  T(N + '오류 없음', !errs.length, errs.slice(0, 2).join('\n').slice(0, 900)); o.close();
}
done();
