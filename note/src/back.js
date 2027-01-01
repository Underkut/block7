/* ---------- 앞 화면으로 ----------
   '<' 가 있는 곳은 모두 왼쪽 끝을 밀어도 돌아간다. 화면은 손가락을 그대로 따라오고, 밑에는 돌아갈 화면이 -28% 에서 함께 움직이며 보인다. 컷으로 바뀌는 곳은 없다.
   왼쪽 끝 24px 안에서 시작해 너비의 28% 를 넘거나 빠르게(0.45px/ms, 30px 넘게) 밀면 넘어가고, 아니면 제자리로. '<' 를 눌러도 같은 움직임이다
   아래에서 올라온 창은 세 가지로 닫힌다: 오른쪽 위 x · 머리를 끌어내리기(96px 또는 0.5px/ms) · 왼쪽 끝 밀기. 겹쳐 연 창에서는 셋 다 한 걸음만 돌아간다 */
const BKC = {}, BKE = 24, BKP = .28, BKV = .45, BKM = 30, BKU = 28, EZO = 'cubic-bezier(.3,.7,.2,1)', EZD = 'cubic-bezier(.45,0,.7,.6)';
const bkTop = (e, d, ax) => { e.style.transform = d ? ax === 'y' ? `translateY(${d}px)` : `translateX(${d}px)` : ''; }, bkEl = (c, p) => { const e = document.createElement('div'); e.className = c; p.appendChild(e); return e; };
/* 자리마다: {top 밀리는 것, W 너비, under 밑에서 함께 움직이는 것들, dim 어두워지는 것, ok 넘어감, no 되돌림, end 마무리}. 만들 때 이미 앞 화면이 밑에 그려져 있다 */
function bkNote() { const w = S.wm && !$('desk').hidden, t = w ? $('desk') : pane; if (S.edit) endEdit(); drawList(); shell.classList.add('nt'); const m = document.createElement('div'); m.className = 'bkd'; shell.insertBefore(m, pane); return {top:t, W:app.clientWidth || 390, under:[side], dim:m, ok() { t.style.visibility = 'visible'; ACT.back(); }, no() {}, end() { m.remove(); t.style.visibility = t.style.transform = side.style.transform = ''; void t.offsetWidth; shell.classList.remove('nt'); }}; }
// 복제한 앞의 모습을 위에 얹고, 진짜는 밑에서 앞 화면으로 바꿔 둔다. 되돌리면 다시 그 자리로
function bkPeel(host, els, cls, go, undo, keep) { const H = host.getBoundingClientRect(), p = bkEl('bkp ' + cls, host), a = els[0].getBoundingClientRect(), z = els[els.length - 1].getBoundingClientRect(); p.style.top = a.top - H.top + 'px'; p.style.height = z.bottom - a.top + 'px'; p.style.left = a.left - H.left + 'px'; p.style.width = a.width + 'px'; const ys = els.map(e => e.scrollTop); els.forEach((e, i) => { const c = e.cloneNode(true); c.style.height = e.offsetHeight + 'px'; c.style.flex = 'none'; p.appendChild(c); c.scrollTop = ys[i]; }); p.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); go(); const u = keep(), m = bkEl('bkd', host); host.insertBefore(m, p); Object.assign(m.style, {top:p.style.top, left:p.style.left, width:p.style.width, height:p.style.height, bottom:'auto', right:'auto'}); return {top:p, W:a.width || 300, under:u, dim:m, ok() { save(); }, no() { undo(); els.forEach((e, i) => { if (e.isConnected) e.scrollTop = ys[i]; }); }, end() { p.remove(); m.remove(); keep().forEach(e => { e.style.transform = ''; }); }}; }
// 옆 창 안의 '<': 드라이브의 파일, monday 의 보드와 항목, AI 대화
const IN = '[data-act="dvBk"],[data-act="mBk"],[data-act="aiWB"]';
function bkInner(b) {
  const k = b.dataset.act, box = (b.closest('.dvw') || b.closest('.mtop,.aiwb')).parentNode, host = box.closest('.sheet,.win,.rail') || box, find = () => { const n = host.querySelector('.dvw,.mtop,.aiwb,.aisf,.mhd'); return [box.isConnected ? box : n ? n.parentNode : null].filter(Boolean); }; let back;
  if (k === 'dvBk') { const o = sideO('drv'), d = o.d, s = o.s; back = () => { o.d = d; o.s = s; sideDraw(); }; } else if (k === 'mBk') { const o = mO(), q = {b:o.b, i:o.i, u:o.u, r:o.r}; back = () => { Object.assign(o, q); mDraw(0); }; } else { const w = S.wm.w[+b.dataset.w], c = w.c; back = () => { w.c = c; dk(); }; }
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; return bkPeel(host, [box], 'wn', () => BKC[k](b), back, find);
}
// 겹쳐 연 창: 지금 창을 그대로(쓰던 글과 고른 것째) 위로 떼어 내고 앞의 창을 밑에 그린다
function bkSheet(ax) {
  const W = $('layer'), e = W.querySelector('.sheet'), sb = e.querySelector('.sb'), y = sb ? sb.scrollTop : 0, cur = S.sheet;
  if (!SK.length) { const s = W.querySelector('.scrim'); return {top:e, W:ax === 'y' ? e.offsetHeight || 500 : app.clientWidth || 390, under:[], fade:s, ok() { rtX = 1; sheetOff(); }, no() {}, end(ok) { if (ok && !S.sheet) { W.innerHTML = ''; W.className = ''; } else e.style.transform = ''; }}; }
  const q = SK.pop(); S.sheet = q.o; menuX(); e.remove(); drawSheet(2); { const n = W.querySelector('.sb'); if (n) n.scrollTop = q.y; } const p = bkEl('bkp st', W); p.appendChild(e); if (sb) sb.scrollTop = y; const n = W.querySelector('.sheet'), m = bkEl('bkd', n); p.inert = true;
  return {top:e, W:ax === 'y' ? e.offsetHeight || 500 : e.offsetWidth || 390, under:ax === 'y' ? [] : [...n.querySelectorAll(':scope > .sh,:scope > .stt,:scope > .sb,:scope > .sf')], dim:m, ok() {}, no() { SK.push(q); S.sheet = cur; }, end(ok) { m.remove(); if (ok) { p.remove(); n.querySelectorAll('.sh,.stt,.sb,.sf').forEach(x => { x.style.transform = ''; }); } else { n.replaceWith(e); p.remove(); e.style.transform = ''; if (sb) sb.scrollTop = y; } }};
}
function bkMenu() { const m = $('menuWrap').querySelector('.menu'), r = m.getBoundingClientRect(); return {top:m, W:r.right - app.getBoundingClientRect().left + 20 || 300, under:[], fade:m, ok() {}, no() {}, end(ok) { if (!ok) { m.style.transform = m.style.opacity = ''; return; } ACT.menuX(); }}; }
function bkTool() { const c = $('nrx').firstChild; return {top:c, W:c.offsetWidth || 340, under:[], ok() {}, no() {}, end(ok) { c.style.transform = ''; if (ok) tpB(); }}; }   // 도구 줄에서 펼친 칸
function bkBig(o) { return {top:o.firstChild, W:app.clientWidth || 390, under:[], fade:o, ok() { o._no = 1; }, no() {}, end(ok) { if (ok) o.remove(); else o.firstChild.style.transform = o.style.opacity = ''; }}; }
// 여백에서 양방향으로 1열을 끈다. 놓고 확정된 뒤에만 본문 폭을 바꾼다.
function bkCloseSide() { return bkSide(true); }
function bkSide(close = false) {
  const W = side.offsetWidth;
  shell.classList.add('nt');
  return {W,
    set(d) { side.style.transform = `translateX(${close ? -Math.min(W, d) : Math.min(W, d) - W}px)`; },
    fin(ok) {
      void side.offsetWidth;
      shell.classList.remove('nt');
      if (ok && !!S.side === close && lay() !== 'one') { ACT.sideT(); if (!close) usSideOpen(); }
      side.style.transform = '';
    }
  };
}
// 이 자리에서 왼쪽 끝을 밀면 무엇이 돌아가는가. 떠 있는 것이 있으면 그것만
function bkAt(x, y, T) {
  if (S.view || T && T.closest && T.closest('.dwb,[data-hold],.dwp,.phfab')) return null; if (nrk && T && T.closest && T.closest('#near')) return x - $('near').getBoundingClientRect().left < BKE ? bkTool : null; const X = x - app.getBoundingClientRect().left, b0 = document.querySelector('.bigp'); if (b0) return X < BKE ? () => bkBig(b0) : null; if ($('menuWrap').firstChild) return X < BKE ? bkMenu : null; const inn = r => { const b = r && r.querySelector(IN); return b && (b.offsetParent !== null || !b.getClientRects().length) ? b : null; };
  if (S.sheet) { const s = $('layer').querySelector('.sheet'), b = inn(s); if (X >= BKE && x - s.getBoundingClientRect().left >= BKE) return null; return b ? () => bkInner(b) : () => bkSheet('x'); }
  if (T && T.closest) { const w = T.closest('.win,.rail'), b = inn(w); if (b && x - w.getBoundingClientRect().left < BKE) return () => bkInner(b); }
  const hidden = lay() === 'one' ? S.scr === 'note' : !S.side;
  if (X < 0 || X >= BKE && !lrBelow(T, y)) return null;
  if (X >= BKE && !hidden) return lay() !== 'one' ? bkCloseSide : null;
  if (hidden) {
    if (T?.closest?.('input,textarea,select,[contenteditable="true"],.cwg,.lrg') || window.getSelection()?.isCollapsed === false || app.classList.contains('peekL')) return null;
    return lay() === 'one' ? bkNote : bkSide;
  }
  if (getNb() && S.tab === 'nb' && !S.q && (lay() === 'one' || S.side) && LR.on > 0 && !LR.full) return lrDrv; if (lay() === 'one' && S.tab !== 'nb' && !S.q && !S.qf && !fOn()) return bkTab; return null;
}
const bkSet = (c, d, ax) => { if (c.set) { c.set(d); return; } const p = Math.max(0, Math.min(1, d / c.W)); bkTop(c.top, d, ax); c.under.forEach(e => { e.style.transform = `translateX(${-BKU * (1 - p)}%)`; }); if (c.dim) c.dim.style.opacity = 1 - p; if (c.fade) c.fade.style.opacity = 1 - p; };
function bkEnd(c, d, ok, ax, ms, ez) {
  if (c.fin) { c.fin(ok); BKC.on = 0; return; }   // 폴더 레일(lane.js)은 스스로 마무리한다
  const p = Math.max(0, Math.min(1, d / c.W)), to = ok ? ax === 'y' ? c.W * 1.05 : c.W + 60 : 0, T = v => ax === 'y' ? `translateY(${v}px)` : `translateX(${v}px)`, o = {fill:'forwards', easing:ez || EZO}, as = []; if (ok) c.ok(); else c.no(); const go = (e, k) => { const a = an(e, k, ms, o); as.push(a); return a; };
  c.under.forEach(e => go(e, [{transform:`translateX(${-BKU * (1 - p)}%)`}, {transform:`translateX(${ok ? 0 : -BKU}%)`}])); if (c.dim) go(c.dim, [{opacity:1 - p}, {opacity:ok ? 0 : 1}]); if (c.fade) go(c.fade, [{opacity:1 - p}, {opacity:ok ? 0 : 1}]);
  // 끝난 자리를 먼저 적어 둔 다음에 움직임을 걷는다. 거꾸로 하면 한 순간 손을 뗀 자리로 돌아와 오른쪽 끝이 깜박인다(그래서 움직이기 시작할 때 밑바탕 값은 이미 끝난 자리다). 그림자까지 화면 밖으로 나가게 60px 더 보낸다
  [c.dim, c.fade].forEach(e => { if (e) e.style.opacity = ok ? 0 : 1; }); const last = go(c.top, [{transform:T(d)}, {transform:T(to)}]); c.top.style.transform = ok ? T(to) : ''; c.under.forEach(e => { e.style.transform = ok ? '' : `translateX(${-BKU}%)`; });
  last.onfinish = () => { if (ok) c.top.style.visibility = 'hidden'; as.forEach(a => a.cancel && a.cancel()); c.end(ok); if (ok && c.top.isConnected) c.top.style.visibility = ''; if (c.fade && !ok) c.fade.style.opacity = ''; BKC.on = 0; };
}
const bkRun = (c, ax = 'x', ms = 420, ez) => { BKC.on = 1; bkSet(c, 0, ax); bkEnd(c, 0, true, ax, ms, ez); };
Object.assign(BKC, {dvBk:ACT.dvBk, mBk:ACT.mBk, aiWB:ACT.aiWB}); ['dvBk', 'mBk', 'aiWB'].forEach(k => { ACT[k] = e => { const b = e && e.closest && e.isConnected ? e : null; if (b && b.closest('.dvw,.mtop,.aiwb')) bkRun(bkInner(b)); else BKC[k](e); }; });
Object.assign(ACT, { shBack() { sheetBack(); } });
/* 손가락 */
{ let d = null; const sp = (q, x, t) => { q.s.push([x, t]); while (q.s.length > 2 && t - q.s[0][1] > 100) q.s.shift(); }, vel = q => { const a = q.s[0], z = q.s[q.s.length - 1]; return z[1] > a[1] ? (z[0] - a[0]) / (z[1] - a[1]) : 0; };
  // 밀기 시작하면 앞 화면을 다시 그려서, 손가락이 처음 닿은 줄이 화면에서 빠질 수 있다. 그 뒤의 손짓은 그 줄에만 오므로 거기서도 듣는다
  const far = T => { if (!T || !T.addEventListener) return; const a = v => { if (!T.isConnected) mv(v); }, z = v => { ['touchmove', 'touchend', 'touchcancel'].forEach((k, i) => T.removeEventListener(k, i ? z : a)); if (!T.isConnected) up(v.type === 'touchcancel')(v); }; T.addEventListener('touchmove', a, {passive:false}); T.addEventListener('touchend', z); T.addEventListener('touchcancel', z); };
  document.addEventListener('touchstart', e => { if (e.touches.length !== 1) { if (d) up(true)(e); return; } if (BKC.on) return; const t = e.touches[0], f = bkAt(t.clientX, t.clientY, e.target); d = f ? {f, x:t.clientX, y:t.clientY, s:[[t.clientX, Date.now()]]} : null; if (f) far(e.target); }, {passive:true, capture:true});
  const mv = e => { if (!d) return; const t = e.touches[0], dx = (t.clientX - d.x) * (d.f === bkCloseSide ? -1 : 1), dy = t.clientY - d.y; if (!d.c) { if ((d.f === bkSide || d.f === bkCloseSide || d.f === bkNote) && (Date.now() - d.s[0][1] > 400 || window.getSelection()?.isCollapsed === false)) { d = null; return; } if (g && (g.ok || g.hold) || nd || rd) { d = null; return; } if (e.touches.length > 1 || Math.abs(dy) > 10 && Math.abs(dy) * 1.4 > dx || dx < -8) { d = null; return; } if (dx < 10 || dx < 1.4 * Math.abs(dy)) return; gEnd(); if (document.activeElement && document.activeElement.blur && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) document.activeElement.blur(); BKC.on = 1; d.c = d.f(); d.x0 = 10; } if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); sp(d, d.x + dx, Date.now()); d.v = Math.max(0, dx - d.x0 * Math.max(0, 1 - dx / 60)); bkSet(d.c, d.v, 'x'); }; document.addEventListener('touchmove', mv, {passive:false, capture:true});
  const up = no => e => { if (!d) return; const q = d; d = null; if (!q.c) return; e.stopImmediatePropagation(); swEnd = Date.now(); const ok = !no && (q.v > q.c.W * BKP || vel(q) > BKV && q.v > BKM); bkEnd(q.c, q.v, ok, 'x', ok ? 260 : 300); }; document.addEventListener('touchend', up(false), true); document.addEventListener('touchcancel', up(true), true); }
/* 창의 머리를 잡고 끌어내리기 */
{ let d = null; $('layer').addEventListener('pointerdown', e => { const h = e.target.closest('.sh'); if (!h || e.button > 0 || BKC.on || h.closest('.bkp') || !h.parentNode.classList.contains('sheet') || e.target.closest('button,input,a')) return; d = {h, x:e.clientX, y:e.clientY, s:[[e.clientY, Date.now()]], id:e.pointerId}; });
  document.addEventListener('pointermove', e => { if (!d) return; const dy = e.clientY - d.y; if (!d.c) { if (Math.abs(e.clientX - d.x) > 12 && Math.abs(e.clientX - d.x) > dy) { d = null; return; } if (dy < 8) return; BKC.on = 1; d.c = bkSheet('y'); } d.s.push([e.clientY, Date.now()]); while (d.s.length > 2 && Date.now() - d.s[0][1] > 100) d.s.shift(); d.v = Math.max(0, dy - 8); bkSet(d.c, d.v, 'y'); });
  const up = no => () => { if (!d) return; const q = d; d = null; if (!q.c) return; swEnd = Date.now(); const a = q.s[0], z = q.s[q.s.length - 1], v = z[1] > a[1] ? (z[0] - a[0]) / (z[1] - a[1]) : 0, ok = !no && (q.v >= 96 || v > .5 && q.v > 12); bkEnd(q.c, q.v, ok, 'y', ok ? Math.max(180, Math.min(320, (q.c.W - q.v) / Math.max(1.4, v))) : 520); }; document.addEventListener('pointerup', up(false)); document.addEventListener('pointercancel', up(true)); }
