// 진짜 먼데이에 이은 뒤의 일: 열쇠 · 서버 없음 · 못 받음 · 겹친 고침 · 두 번 올리지 않기 · 같은 이름 · 묶음은 펼칠 때 · 찾기 · 꽂기 · 하위 항목 · 붙인 것
import {open, T, done} from './dom.mjs';
const NOW = '#mw .mwsc:not([inert]) ', L = '#mwL0 .mwsc:not([inert]) ';
const typ = (o, e, v) => { e.value = v; try { e.setSelectionRange(v.length, v.length); } catch (_) {} e.dispatchEvent(new o.W.Event('input', {bubbles:true})); };
const boot = async (w = 1440, pre) => {
  const o = open({w, touch:w < 1000}), q0 = o.$, q1 = o.$$, ck0 = o.click; const cur = () => o.M.RW.top() && o.M.RW.top().el; o.$ = s => s.startsWith(NOW) && cur() ? s === NOW ? cur() : cur().querySelector(s.slice(NOW.length)) : q0(s); o.$$ = s => s.startsWith(NOW) ? [...cur().querySelectorAll(s.slice(NOW.length))] : q1(s); if (pre) { await o.wait(30); pre(o.W.__MON); o.W.localStorage.removeItem('b7meet_mw'); Object.assign(o.M.MW, {st:'', pt:0, got:{}}); } await o.wait(30); const M = o.M;
  ['b1', 'b2', 'b3', 'b4'].forEach(b => { M.A.use.pf = M.A.use.pf || {}; M.A.use.pf['mw:s:' + b] = {v:'2026-12-31 08:00', at:1}; });
  M.MW.tab = 'mon'; M.render(); await o.wait(40); o.ck = async e => { const x = typeof e === 'string' ? o.$(e) : e; if (!x) throw new Error('없음 ' + e); ck0(x); await o.wait(14); }; o.sv = o.W.__MON; o.n = op => o.sv.LOG.filter(x => x[1] && x[1].op === op).length; return o;
};
const menu = o => o.$$('#menuWrap [data-act="mwM"]');

{ // 열쇠
  const o = await boot(1440, s => { s.K.key = false; }), {$, ck} = o; T('열쇠 칸', !!$(L + '[data-in2="key"]'));
  typ(o, $(L + '[data-in2="key"]'), 'short'); await ck(L + '[data-w="key"]'); T('짧은 열쇠는 보내지 않음', o.n('set') === 0 && /그대로/.test($(L).textContent));
  typ(o, $(L + '[data-in2="key"]'), 'x'.repeat(40)); await ck(L + '[data-w="key"]'); await o.wait(60); T('이으면 보드가 나옴', /주일 준비/.test($(L).textContent), $(L).textContent.slice(0, 100)); T('열쇠가 화면에 안 남음', !/xxxx/.test($('#app').innerHTML)); T('오류 없음 1', !o.errs.length, o.errs[0]); o.close();
}
{ // 서버를 아직 안 올렸을 때
  const o = await boot(1440, s => { s.K.fail = 'net'; }), {$, ck} = o; T('서버가 없으면 안내', /서버를 한 번 올려야/.test($(L).textContent), $(L).textContent); T('다른 화면은 그대로', !!$('#card-k1'));
  o.sv.K.fail = ''; await ck(L + '[data-w="ping"]'); await o.wait(60); T('다시 확인하면 나옴', /주일 준비/.test($(L).textContent)); o.close();
}
{
  const o = await boot(), {M, $, $$, ck, sv, wait} = o;
  T('바뀐 것 수', +$(L + '[data-bd="b1"] em').textContent > 0); await ck(L + '[data-w="board"][data-b="b1"]'); T('처음엔 다 받지 않음', o.n('grp') === 0);
  const n0 = $$(L + '.mwi').length; await ck($$(L + '[data-w="grp"]')[7]); T('펼치면 그 묶음만', o.n('grp') === 1 && $$(L + '.mwi').length > n0, o.n('grp')); await ck($$(L + '[data-w="grp"]')[7]); await ck($$(L + '[data-w="grp"]')[7]); T('다시 펼쳐도 또 받지 않음', o.n('grp') === 1);
  await ck(L + '[data-w="back"]'); T('떠나면 본 것', !$(L + '[data-bd="b1"] em')); await ck(L + '[data-w="board"][data-b="b1"]'); await ck(L + '[data-w="item"][data-i="i1"]');
  // 하위 항목 → 윗 항목
  await ck(NOW + '[data-seg="mwit"] [data-v="s"]'); await wait(8); await ck(NOW + '.mwi'); T('하위 항목 열림', M.RW.top().i === 'i1a' && /첫 주일 예배 순서/.test($(NOW + '.mwh').textContent)); await ck(NOW + '[data-w="back"]');
  // 못 받으면 까닭과 다시 받기
  sv.K.fail = 'busy'; await ck(L + '[data-w="item"][data-i="i2"]'); T('바쁘면 그렇게 말함', /바빠요/.test($(NOW).textContent), $(NOW).textContent + JSON.stringify(M.MW.bad) + M.RW.top().i); sv.K.fail = ''; await ck(NOW + '[data-w="again"]'); await wait(20); T('다시 받기', $$(NOW + '.mwup').length > 0); await ck(NOW + '[data-w="x"]');
  // 열 바꾸기: 상태
  T('첫 창', M.RW.top().i === 'i1'); await ck(NOW + '.mwky [data-c="st"]'); T('상태 고르기', menu(o).length >= 6, menu(o).length); await ck(menu(o).find(b => /확정/.test(b.textContent))); T('먼저 묻는다', !$('#mw .mwq').hidden && o.n('col') === 0); await ck('#mw .mwq [data-w="qyes"]'); await wait(20); T('바뀜', sv.MI.i1.v.st === 3 && M.MI.i1.v.st === '3', sv.MI.i1.v.st);
  await ck('.toast button'); T('되돌리기도 묻는다', !$('#mw .mwq').hidden && o.n('col') === 1); await ck('#mw .mwq [data-w="qyes"]'); await wait(20); T('되돌림', sv.MI.i1.v.st === 2);
  // 그 사이에 다른 분이 바꿨으면 덮어쓰지 않는다
  await ck(NOW + '[data-seg="mwit"] [data-v="c"]'); await wait(8); sv.MI.i1.v.nt = '다른 분이 고친 글'; await ck(NOW + '.mwcs [data-c="nt"]'); await ck(menu(o).find(b => /고치기/.test(b.textContent))); typ(o, $('#mw .mwq textarea'), '내가 고친 글'); await ck('#mw .mwq [data-w="qyes"]'); await wait(40);
  T('덮어쓰지 않음', sv.MI.i1.v.nt === '다른 분이 고친 글' && /그 사이에/.test($('#mw .mwq').textContent)); T('쓰던 글은 남음', $('#mw .mwq textarea').value === '내가 고친 글'); await ck('#mw .mwq [data-w="qyes"]'); await wait(20); T('새 값을 본 뒤에는 바뀜', sv.MI.i1.v.nt === '내가 고친 글', sv.MI.i1.v.nt);
  // 사람: 이름으로 찾아 고르기
  await ck(NOW + '.mwky [data-c="who"]'); await ck(menu(o).find(b => /고치기/.test(b.textContent))); typ(o, $('#mw [data-in2="qs"]'), '시우'); T('사람 찾기', $$('#mw .mwq .qt').some(b => /최시우/.test(b.textContent))); await ck($$('#mw .mwq .qt').find(b => /최시우/.test(b.textContent))); await ck('#mw .mwq [data-w="qyes"]'); await wait(20); T('사람이 더해짐', sv.MI.i1.v.who.includes('u4'), sv.MI.i1.v.who);
  // 답이 끊겨도 두 번 올라가지 않는다
  await ck('#mw .mwft [data-w="wr"]'); typ(o, $('#mw .mwcp textarea'), '확인했습니다'); const c0 = sv.MI.i1.ups.length, T1 = o.W.__MEET_TEST, real = T1.mon; await ck('#mw [data-w="csend"]'); T1.mon = async (p, b) => { const r = await real(p, b); if (b.op === 'up') throw {code:'net'}; return r; }; await ck('#mw .mwq [data-w="qyes"]'); await wait(20);
  T('끊기면 그렇게 말함', /두 번 올라가지 않아요/.test($('#mw .mwq').textContent)); T1.mon = real; await ck('#mw .mwq [data-w="qyes"]'); await wait(30); T('한 번만 올라감', sv.MI.i1.ups.length === c0 + 1, sv.MI.i1.ups.length - c0); T('화면에도 하나', M.MI.i1.ups.filter(u => u.t === '확인했습니다').length === 1);
  // 꽂기
  await ck(L + '[data-w="back"]'); await ck(L + '[data-w="all"]'); await ck(L + '[data-w="pin"][data-b="b5"]'); T('꽂음', M.wPn().includes('b5') && M.wPn().length === 5, M.wPn()); await ck(L + '[data-w="pin"][data-b="b1"]'); T('뺌', !M.wPn().includes('b1') && M.wPn().length === 4); const j = M.MC.useMerge(JSON.parse(JSON.stringify(M.A.use)), null); T('다른 기기에도', j.pf['mw:p:b5'] && j.pf['mw:p:b1'].v === '-');
  // 찾기
  await ck(L + '[data-w="back"]'); typ(o, $(L + '[data-in2="q"]'), '포스터'); await wait(650); T('찾기: 글 속', $$(L + '.mwms').length > 0); T('비슷한 것은 접어 둠', /비슷한 항목/.test($(L).textContent)); const k0 = o.n('find'); typ(o, $(L + '[data-in2="q"]'), '포스'); typ(o, $(L + '[data-in2="q"]'), '포스터'); await wait(650); T('같은 말은 다시 묻지 않음', o.n('find') === k0, o.n('find') - k0); await ck(L + '.mwms'); T('글로 열림', M.RW.top().k === 'item');
  T('오류 없음 2', !o.errs.length, o.errs.slice(0, 2).join('\n')); o.close();
}
{ // 이름이 같은 분 · 새 항목 · 붙인 것이 남는가
  const o = await boot(), {M, $, $$, ck, sv, wait} = o, T1 = o.W.__MEET_TEST, real = T1.mon; T1.mon = async (p, b) => { const r = await real(p, b); if (b.op === 'people') r.l.push(['u9', '박보람', '다른 팀']); return r; };
  await ck(L + '[data-w="board"][data-b="b2"]'); await ck(L + '[data-w="item"][data-i="i21"]'); await ck('#mw .mwft [data-w="wr"]'); await wait(20); typ(o, $('#mw .mwcp textarea'), '@박보람 부탁해요'); await ck('#mw [data-w="csend"]'); T('같은 이름은 짐작하지 않음', /여럿이라/.test($('#mw .mwq').textContent), $('#mw .mwq').textContent); await ck('#mw .mwq .btn[data-w="qno"]');
  typ(o, $('#mw .mwcp textarea'), '@박보'); T('고르는 줄', $$('#mw .mwap button').length === 2); await ck('#mw .mwap [data-k="u9"]'); await ck('#mw [data-w="csend"]'); T('고르면 그분께', /알림이 가요/.test($('#mw .mwq').textContent)); await ck('#mw .mwq [data-w="qyes"]'); await wait(20); const up = sv.LOG.filter(x => x[1].op === 'up').pop()[1]; T('보낸 사람 번호', up.at.length === 1 && up.at[0].id === 'u9', JSON.stringify(up.at));
  await ck(L + '[data-w="nw"]'); typ(o, $('#mw [data-in2="cn"]'), '새 일'); await ck('#mw [data-w="csend"]'); await ck('#mw .mwq [data-w="qyes"]'); await wait(40); T('새 항목', o.n('nw') === 1 && /새 일/.test($(NOW).textContent), o.n('nw') + $(NOW).textContent + $('#mw .mwq').textContent);
  const m = M.S.meetings[0]; M.mwPut(M.wPart('a:a5'), {m, c:m.cards[0]}); M.mwPut({t:'', at:[{k:'item', i:'zz9', n:'모르는 항목'}], n:'x'}, {m, c:m.cards[0]}); await wait(20); T('그림 · 항목이 붙음', $$('#card-k1 .mwim img').length === 1 && /모르는 항목/.test($('#card-k1').textContent));
  const d = M.MC.normDoc(M.MC.docOf(m)); T('저장할 글에 실림', d.cards.k1.mo.length >= 2 && d.v === 5, JSON.stringify(d.cards.k1.mo)); T('한 시간짜리 주소는 적지 않음', !/amazonaws|data:image/.test(JSON.stringify(d)));
  await ck('#card-k1 [data-w="mo"][data-n="0"]'); await ck(menu(o).find(b => /크게/.test(b.textContent))); T('크게 보기', !$('#mwv').hidden && !!$('#mwv img')); await ck('#mwv [data-w="vx"]'); const sh = M.snapOf(m, m.cards.map(c => c.id), false); T('공유에는 안 나감', !/모르는 항목/.test(JSON.stringify(sh)));
  await ck(L + '[data-w="nw"]'); typ(o, $('#mw [data-in2="cn"]'), '반쪽'); typ(o, $('#mw .mwcp textarea'), '첫 글 실패'); await ck('#mw [data-w="csend"]'); await ck('#mw .mwq [data-w="qyes"]'); await wait(60); T('첫 글이 안 올라가면 글이 남음', ($('#mw .mwcp textarea') || {}).value === '첫 글 실패' && /반쪽/.test($(NOW).textContent) && M.MW.cp.i && !M.MW.cp.nw, JSON.stringify(M.MW.cp)); await ck('#mw [data-w="csend"]'); await ck('#mw .mwq [data-w="qyes"]'); await wait(40); T('다시 올리면 그 항목의 글로', sv.LOG.filter(x => x[1].op === 'up').pop()[1].t === '첫 글 실패' && o.n('nw') === 2);
  { const got = []; T1.keep = async i => { got.push(i); await wait(5); }; M.mwPut({t:'', at:[{k:'file', a:'a1', n:'하나'}, {k:'file', a:'a2', n:'둘'}], n:'x'}, {m, c:m.cards[0]}); M.mwPut({t:'', at:[{k:'file', a:'a3', n:'셋'}], n:'x'}, {m, c:m.cards[0]}); await wait(120); delete T1.keep; T('연달아 넣은 첨부도 모두 복사', ['a1', 'a2', 'a3'].every(a => got.includes(a)) && o.W.localStorage.getItem('b7meet_mwk') === '{}', got + ' ' + o.W.localStorage.getItem('b7meet_mwk')); }
  T('오류 없음 3', !o.errs.length, o.errs.slice(0, 2).join('\n')); o.close();
}
{ // 먼데이가 없는 계정에는 아무것도 보이지 않는다
  const o = open({w:1440}); await o.wait(20); o.W.__MEET_TEST.mon = null; o.M.render(); T('없으면 탭도 없음', !o.$('[data-seg="mwt1"]') && !o.$('#mwfb button')); o.close();
}
done();
