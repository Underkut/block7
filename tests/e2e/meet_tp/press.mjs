import {open, T, done, APP} from './page.mjs';
const A0 = APP(), src = A0.slice(A0.indexOf('전사문 붙여 넣어 정리하기 · 셈'), A0.indexOf('// 시험용 내부 접근'));
for (const w of [390, 1440].filter(x => !process.argv[2] || +process.argv[2] === x)) { const t = open({w, h:844, touch:w < 1000, motion:true, hook:W => { W.__TPFAST = 1; }}), {S, ACT, d, M, W} = t, q = s => d.querySelector(s), qa = s => [...d.querySelectorAll(s)], clk = e => t.ev(typeof e === 'string' ? q(e) : e, 'click', 5, 5);
  if (w === 390) { const a = new Set([...src.matchAll(/data-act="(\w+)"/g), ...src.matchAll(/\ba:'(\w+)'/g)].map(x => x[1])); for (const x of a) T('단추 ' + x, typeof ACT[x] === 'function'); }
  const go = async k => { ACT.dmReset(); const e = d.createElement('i'); e.dataset.k = k; ACT.dmGo(e); ACT.tpGo1(); await t.wait(250); };
  // 아무 단추나 눌러도 멈추지 않는다: 보이는 단추를 차례로 눌러 본다
  let n = 0; for (const k of ['a', 'b', 'c']) { await go(k); for (let i = 0; i < 90; i++) { const B = qa('#layer button:not([disabled]),#layer .sgm,#layer .w,.menu button,#tpu button,#tpu .sgm,#tpcw button').filter(b => !b.closest('.gho') && !['dmReset'].includes(b.dataset.act)); if (!B.length) { if (q('#tpcw .tpc')) { clk('#tpcw .tpc'); continue; } if (S.tp) { ACT.tpOpen(); continue; } await go(k); continue; } const b = B[(i * 7919 + n * 31) % B.length]; clk(b); n++; if (i % 9 === 0) await t.wait(5); } }
  T(`[${w}] 마구 눌러도 오류 없음 (${n}번)`, !t.errs.length, t.errs.slice(0, 2).join('\n').slice(0, 900));
  // Esc 는 한 겹씩
  await go('a'); const key = k => d.dispatchEvent(Object.assign(new W.Event('keydown', {bubbles:true, cancelable:true}), {key:k})); clk(q('.tpp .tpl,.tpp .bbl')); T('들림', !!q('.tplift')); key('Escape'); T('Esc 로 내림', !q('.tplift') && S.sheet); clk('#layer .tpc'); key('Escape'); await t.wait(20); T('Esc 로 밑장만', !q('#layer .tpu') && S.sheet);
  // 닫아도 남는 일감
  ACT.close(); await t.wait(10); T('닫아도 남음', !S.sheet && S.tp && (w === 390 || q('.tpe'))); ACT.tpOpen(); T('다시 열림', !!q('.tpp'));
  if (w === 390) { ACT.tpGo(); ACT.suT(); await t.wait(10); const h = q('#tpu .suh'), pe = (ty, y) => { const e = new W.MouseEvent(ty, {bubbles:true, cancelable:true, clientX:100, clientY:y}); Object.defineProperty(e, 'pointerId', {value:1}); (ty === 'pointerdown' ? h : d).dispatchEvent(e); }; pe('pointerdown', 500); pe('pointermove', 800); pe('pointerup', 800); await t.wait(30); T('머리를 끌어내려 닫기', !S.su); ACT.suT(); await t.wait(10); const r = q('#tpu'); t.tev(r, 'touchstart', 4, 700); t.tev(r, 'touchmove', 60, 700); t.tev(r, 'touchmove', 200, 702); t.tev(r, 'touchend'); await t.wait(30); T('왼쪽 끝에서 밀어 닫기', !S.su); }
  T(`[${w}] 오류 없음`, !t.errs.length, t.errs.slice(0, 2).join('\n').slice(0, 900)); }
done();
