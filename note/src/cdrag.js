/* ---------- 폰: 글자색과 형광펜을 끌어서 고르기 ----------
   HB 12/28 11:51 "노트 기본 텍스트 편집 시 도구틀에도 폰에서는 글자색 선택 방식에 그리기에 사용되는 터치 끌어서 뗄 때 선택되는 방법 … 색 종류는 그대로 … 폰에서 선택 방식만. 따라다니기 일 때도", 13:28 "형광펜도 같게"
   cdg.p: 어느 판인가. 'c' 글자색, 'k' 형광펜
   · 도구 틀: 색 동그라미를 누르면 판이 바로 뜬다. 손을 안 뗀 채 끌고 가서 떼는 색이 칠해진다. 톡 누르면 전처럼 판이 남고, 남은 판 안에서도 끌 수 있다
   · 따라다니기: 색 점을 톡 누르면 전처럼 그 색. 누른 채 움직이면 아홉 색과 지우기가 있는 판이 뜨고, 떼는 색이 칠해진다
   · 판 밖에서 떼면 아무것도 안 한다. 고른 색은 손가락 위에 크게 뜬다. 꾹 누르면 줄 전체인 것은 그대로다
   · 폰 너비에서 손가락일 때만. touchstart 를 막아 두어 커서 · 고른 글 · 키보드가 그대로다(그래서 톡도 여기서 처리한다) */
let cdg = null, cdT = 0, cdV = ''; const cdHit = T => !S.edit || S.view || S.sheet || lay() !== 'one' || !T.closest ? null : T.closest('.fmt .tcb,.fmt .hlb,.near .tcb,.near .hlb,.nrx .pc,.tpop:is(.tc,.tk) .pc,.near:not(.ttb) .pc:is([data-op^="c"],[data-op^="k"])');
const cdEl = () => cdg.bd || (nrk ? $('nrx') : $('tpop')), cdHeld = () => holdOn || Date.now() - held < 250;
function cdBoard() {   // 따라다니는 도구 곁의 판. 아래, 위, 화면 안 순서로 자리를 찾는다
  const e = document.createElement('div'), P = pane.getBoundingClientRect(), N = $('near').getBoundingClientRect(), r = spots(L(), sel()), u = r.length ? un(L()[r[0][0]].m[r[0][1]]) : {}, k = cdg.p, c = k === 'k' ? hlOf(u) : u.c; e.className = `tpop t${k} cdb`; e.innerHTML = tpHtml(k); const b = c && e.querySelector(`[data-op="${k}${c}"]`); if (b) b.setAttribute('aria-pressed', 'true'); pane.appendChild(e);
  const h = e.offsetHeight || 150, [top, l0] = barLim(P), low = blind ? Math.min(l0, window.innerHeight * .54) : l0; let y = N.bottom + 6; if (y + h > low) y = N.top - 6 - h >= top ? N.top - 6 - h : Math.max(top, low - h); e.style.top = y - P.top + 'px'; cdg.bd = e; buzz();
}
function cdAt(x, y) {
  const E = cdEl(), l = [...E.querySelectorAll('.pc')], q = E.querySelector('.tpc').getBoundingClientRect(); let b = null; if (x > q.left - 14 && x < q.right + 14 && y > q.top - 8 && y < q.bottom + 14) { let m = 1e9; l.forEach(e => { const r = e.getBoundingClientRect(), d = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2); if (d < m) { m = d; b = e; } }); }
  if (b !== cdg.b) { if (cdg.b) cdg.b.classList.remove('hov'); if (b) { b.classList.add('hov'); buzz(); } cdg.b = b; } if (!cdg.lp) { cdg.lp = document.createElement('div'); cdg.lp.className = 'dwl cdl'; app.appendChild(cdg.lp); } const A = app.getBoundingClientRect(), p = cdg.lp; p.hidden = !b; if (!b) return; const clr = b.classList.contains('clr'); p.style.background = clr ? 'var(--pop)' : b.style.getPropertyValue('--c'); p.innerHTML = clr ? I('x') : ''; p.style.left = Math.max(34, Math.min((A.width || 390) - 34, x - A.left)) + 'px'; p.style.top = Math.max(38, y - A.top - 76) + 'px';
}
function cdX() { if (!cdg) return; const q = cdg; cdg = null; if (q.b) q.b.classList.remove('hov'); if (q.lp) q.lp.remove(); if (q.bd) q.bd.remove(); }
document.addEventListener('pointerdown', e => {
  if (cdg && cdg.id !== e.pointerId) { if (e.pointerType === 'touch') { const k = cdg.k; cdX(); if (k === 'b') tpX(); } return; } cdX(); const b = e.pointerType === 'touch' && cdHit(e.target); if (!b) return; const k = b.matches('.tcb,.hlb') ? 'b' : b.closest('.tpop,.nrx') ? 'p' : 'n', p = k === 'b' ? b.dataset.v : b.dataset.op[0]; cdT = Date.now(); cdV = k === 'b' ? p : ''; cdg = {id:e.pointerId, k, p, x:e.clientX, y:e.clientY, op:b.dataset.op, was:tpk === p, b:null}; if (k === 'b' && !cdg.was) { tpDraw(p); sync(); }
});
document.addEventListener('pointermove', e => {
  if (!cdg || cdg.id !== e.pointerId) return; if (!cdg.mv) { if (Math.hypot(e.clientX - cdg.x, e.clientY - cdg.y) < 8 || cdHeld()) return; cdg.mv = 1; if (g && g.op) clearTimeout(g.t); if (cdg.k === 'n') cdBoard(); else if (cdg.k === 'b' && tpk !== cdg.p) { tpDraw(cdg.p); sync(); } } if (cdg.k !== 'n' && tpk !== cdg.p) { cdX(); return; } cdAt(e.clientX, e.clientY);
});
document.addEventListener('pointerup', e => {
  if (!cdg || cdg.id !== e.pointerId) return; const q = cdg, h = cdHeld(), op = q.mv ? q.b && q.b.dataset.op : q.k === 'b' ? '' : q.op; tbTap = cdT = Date.now(); cdX(); if (h) return;
  if (op) { runOp(op); return; } if (q.k === 'b' && (q.mv || q.was)) tpX();
});
document.addEventListener('pointercancel', e => { if (!cdg || cdg.id !== e.pointerId) return; const k = cdg.k; cdX(); if (k === 'b') tpX(); });
pane.addEventListener('touchstart', e => { if (e.touches.length === 1 && e.cancelable && cdHit(e.target)) e.preventDefault(); }, {passive:false}); pane.addEventListener('contextmenu', e => { if (cdHit(e.target)) e.preventDefault(); });
{ const f = ACT.tpo; ACT.tpo = e => { if (/^[ck]$/.test(e.dataset.v) && e.dataset.v === cdV && Date.now() - cdT < 700) { cdT = 0; return; } f(e); }; }   // 방금 손가락이 연 판을 뒤따라온 누름이 닫지 않게
{ const f = tpHtml; tpHtml = k => { const h = f(k); return /^[ck]$/.test(k) && TOUCH && lay() === 'one' ? h.replace(/꾹 누르면 줄 전체에 칠해요|글자색 위에 겹쳐 칠할 수 있어요. 꾹 누르면 줄 전체예요/, '누른 채 끌어서 놓아도 돼요. 꾹 누르면 줄 전체예요') : h; }; }
