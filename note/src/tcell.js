/* ---------- 표: 여러 칸 고르기와 옮기기 ----------
   HB 12/28 "그냥 손 하나로 드래그하면 선택되면 좋겠는데" · "셀 하나 혹은 선택된 영역을 홀드 앤 드래그로 하면 드랍 시에 팝업 띄워줘 이동, 복사, 교환"
   고르기: 고치는 칸(파란 테두리)에서 바로 끌면 여러 칸이 골라진다. 칸 안에 있는 동안은 글의 일이고, 칸을 벗어나는 순간부터 칸의 일이다. 오른쪽 아래의 점을 끌어도 된다
     손가락으로 다른 칸을 밀면 전처럼 화면이 움직인다. 마우스는 어느 칸에서나 끌어 고르고, ⇧누르기와 ⇧화살표로 넓힌다
   옮기기: 고른 자리나 칸 하나를 꾹(0.32초) 누른 다음 끈다. 놓일 자리에 점선 네모가 보이고, 놓으면 이동 · 복사 · 교환을 묻는다. 팝업 밖을 누르면 아무것도 안 바뀐다
     표보다 밖으로는 안 나가고 끝에 맞춰 붙는다. 제자리와 겹쳐도 된다: 이동은 먼저 비우고 놓고, 교환은 밀려난 칸들이 비는 자리를 차례대로 채운다
   TR = 고른 네모의 반대쪽 모서리 {r, c}. 이쪽 모서리는 TC 다. 칸의 글씨(m)와 채운 색(k)은 언제나 함께 다닌다 */
let TD = null;   // 옮기는 중 {id, s:[r0,c0,r1,c1], gr, gc:잡은 칸, to:[r, c] | null, e:따라다니는 사본, m:놓고 고르는 중}
const TRH = 320;
const trR = () => { if (!TC) return null; const l = ttOf(TC.i), q = TR || TC, R = l.g.r.length - 1, C0 = l.g.r[0].length - 1, a = Math.min(TC.r, R), b = Math.min(TC.c, C0), c = Math.min(q.r, R), d = Math.min(q.c, C0); return [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)]; };
const trN = R => (R[2] - R[0] + 1) * (R[3] - R[1] + 1), trHas = (R, r, c) => r >= R[0] && r <= R[2] && c >= R[1] && c <= R[3];
const trTd = (id, r, c) => { const e = lineEl(id), q = e && e.querySelector(`.tc[data-r="${r}"][data-c="${c}"]`); return q ? q.parentNode : null; };
const trBox = (id, R) => { const a = trTd(id, R[0], R[1]), z = trTd(id, R[2], R[3]); if (!a || !z) return null; const p = a.getBoundingClientRect(), q = z.getBoundingClientRect(); return {left:p.left, top:p.top, right:q.right, bottom:q.bottom}; };
// 그 자리의 칸. 표 밖이면 가장 가까운 칸, far 를 주면 그보다 멀리 벗어난 자리는 없음
function trCell(id, x, y, far = 1e9) { const l = ttOf(id), n = l.g.r.length, w = l.g.r[0].length, B = trBox(id, [0, 0, n - 1, w - 1]); if (!B || x < B.left - far || x > B.right + far || y < B.top - far || y > B.bottom + far) return null; let r = 0, c = 0; while (r < n - 1 && y >= trTd(id, r, 0).getBoundingClientRect().bottom) r++; while (c < w - 1 && x >= trTd(id, 0, c).getBoundingClientRect().right) c++; return [r, c]; }
// 고른 네모와 놓일 자리를 그린다. 표가 다시 그려질 때마다 ttBar 가 부른다
function trDraw() {
  document.querySelectorAll('#ed .trb').forEach(e => { if (!TC || e.closest('.l').dataset.i !== TC.i) { const q = e.closest('.tts'); e.remove(); q.classList.remove('trs', 'trm'); } }); const e = TC && !S.view && lineEl(TC.i), w = e && e.querySelector('.tts'); if (!w) return; const R = trR(), W = w.getBoundingClientRect(), put = (k, Q) => { let b = w.querySelector('.trb.' + k); if (!Q) { if (b) b.remove(); return; } const B = trBox(TC.i, Q); if (!B) return; if (!b) { b = document.createElement('i'); b.className = 'trb ' + k; b.setAttribute('contenteditable', 'false'); b.setAttribute('aria-hidden', 'true'); w.appendChild(b); } Object.assign(b.style, {left:B.left - W.left - w.clientLeft + w.scrollLeft + 'px', top:B.top - W.top - w.clientTop + 'px', width:B.right - B.left + 'px', height:B.bottom - B.top + 'px'}); };
  w.classList.toggle('trs', !!TR); w.classList.toggle('trm', !!TD); put('s', R); const t = TD && TD.to; put('t', t ? [t[0], t[1], t[0] + R[2] - R[0], t[1] + R[3] - R[1]] : null);
}
function trX() { if (!TR) return; TR = null; ttBar(); }
// 고르기 시작: 글 고른 것을 풀고, 쓰던 글을 거두어 둔다
function trTo(r, c) { if (!TR) { tcRead(); tcSel(); tcSet(TC.a); } else if (TR.r === r && TR.c === c) return; TR = {r, c}; if (TOUCH) buzz(); tpX(); ttBar(); }
const trCells = f => { const l = ttOf(TC.i), R = trR(), o = []; for (let i = R[0]; i <= R[2]; i++) for (let j = R[1]; j <= R[3]; j++) o.push(f(l.g.r[i][j], i, j)); return o; };
const trG = () => { const g = ttOf(TC.i).g, R = trR(); return {h:g.h && !R[0] && R[2] > 0 ? 1 : 0, r:g.r.slice(R[0], R[2] + 1).map(r => r.slice(R[1], R[3] + 1).map(c => ({...c})))}; };
function trCopy() { const g = trG(), n = ttN(g), c = g.r[0][0]; copyLs([n > 1 ? ln('', '', {x:'tb', g}) : ln(c.t, c.m)], n > 1 ? `${n}칸을 복사했어요\n칸에 붙이면 그 자리부터 들어가요` : '칸의 글을 복사했어요'); if (TC) tcKeep(1); }
function trClear() { if (!trCells(c => c.t).some(Boolean)) return; const R = trR(); push(); ttPut(TC.i, g => { g.r = g.r.map((r, i) => r.map((c, j) => trHas(R, i, j) ? tc('', '', c.k) : c)); }); TC.a = TC.z = 0; patch(); tcSet(0); tcAfter(); }
// 도구(굵게, 글자색, 형광펜, 글꼴, 크기 …)는 고른 칸들을 여러 줄짜리 글로 보고 한꺼번에
function trRun(f) {
  const at0 = trCells((c, i, j) => [i, j]), ls = trCells(c => ln(c.t, c.m)), n = ls.length - 1; if (!ls.some(l => l.t)) { toast('고른 칸에 글이 없어요'); return; } tcx = {ls, s:{a:[0, 0], z:[n, ls[n].t.length]}, r:null}; let r = null; try { f(); r = tcx.r; } finally { tcx = null; }
  if (!r || !r.ls || r.ls.length !== n + 1) return; push(); ttPut(TC.i, g => { at0.forEach(([i, j], k) => { g.r[i][j] = {...g.r[i][j], t:r.ls[k].t, m:r.ls[k].m}; }); }); patch(); tcAfter();
}
/* 옮기기 · 복사 · 교환 */
function trDo(k, id, s, to) {
  const h = s[2] - s[0], w = s[3] - s[1], D = [to[0], to[1], to[0] + h, to[1] + w]; if (!ttOf(id)) return; if (!TC || TC.i !== id) tcGo(id, s[0], s[1]); TR = null;
  ttOp(id, g => {
    const old = g.r.map(r => r.slice()), put = (r, c, v) => { g.r[r][c] = v ? {...v} : tc(); }, src = [], dst = []; for (let i = 0; i <= h; i++) for (let j = 0; j <= w; j++) { src.push([s[0] + i, s[1] + j]); dst.push([D[0] + i, D[1] + j]); }
    if (k === 'mv') src.forEach(([r, c]) => put(r, c)); if (k === 'sw') { const out = dst.filter(([r, c]) => !trHas(s, r, c)), hole = src.filter(([r, c]) => !trHas(D, r, c)); hole.forEach(([r, c], i) => put(r, c, old[out[i][0]][out[i][1]])); } dst.forEach(([r, c], i) => put(r, c, old[src[i][0]][src[i][1]]));
  }, {r:D[0], c:D[1]});
  if (h || w) TR = {r:D[2], c:D[3]}; ttBar(); toast({mv:'옮겼어요', cp:'복사했어요', sw:'서로 바꿨어요'}[k], ['되돌리기', () => { TR = null; undo(); }]);
}
function tdX() { const d = TD; TD = null; if (d && d.e) d.e.remove(); if (d) trDraw(); }
function tdGo(id, r, c, x, y) {
  if (!TC || TC.i !== id) return false; let R = trR(); if (!trHas(R, r, c)) { tcGo(id, r, c); R = trR(); } tcRead(); tcSel(); tcSet(TC.a); const B = trBox(id, R), e = document.createElement('div'); if (!B) return false; e.className = 'trf'; const T = document.createElement('table'); T.className = 'tt'; for (let i = R[0]; i <= R[2]; i++) { const tr = T.insertRow(); for (let j = R[1]; j <= R[3]; j++) { const d = trTd(id, i, j), q = d.cloneNode(true), b = d.getBoundingClientRect(); q.style.width = b.width + 'px'; q.style.height = b.height + 'px'; q.firstChild.removeAttribute('contenteditable'); tr.appendChild(q); } } e.appendChild(T); app.appendChild(e);
  const A = app.getBoundingClientRect(); TD = {id, s:R, gr:r - R[0], gc:c - R[1], to:null, e, dx:x - B.left + A.left, dy:y - B.top + A.top}; an(e, [{transform:'scale(1)', opacity:.4}, {transform:'scale(1.03)', opacity:.94}], 180, {fill:'forwards'}); tdMv(x, y); return true;
}
function tdMv(x, y) { const d = TD, g = ttOf(d.id).g, p = trCell(d.id, x, y, 56), h = d.s[2] - d.s[0], w = d.s[3] - d.s[1]; d.e.style.left = x - d.dx + 'px'; d.e.style.top = y - d.dy - (TOUCH ? 14 : 0) + 'px'; const t = p && [Math.max(0, Math.min(g.r.length - 1 - h, p[0] - d.gr)), Math.max(0, Math.min(g.r[0].length - 1 - w, p[1] - d.gc))], same = (a, b) => !a && !b || a && b && a[0] === b[0] && a[1] === b[1]; if (same(t, d.to)) return; d.to = t; if (t) buzz(); trDraw(); }
function tdEnd(ok) {
  const d = TD; if (!d) return; if (!ok || !d.to || d.to[0] === d.s[0] && d.to[1] === d.s[1]) { tdX(); return; } an(d.e, [{opacity:.94}, {opacity:0, transform:'scale(.98)'}], 160, {fill:'forwards'}).onfinish = () => d.e.remove(); d.m = 1; const go = k => () => { const {id, s, to} = d; tdX(); trDo(k, id, s, to); };
  const B = trBox(d.id, [d.to[0], d.to[1], d.to[0] + d.s[2] - d.s[0], d.to[1] + d.s[3] - d.s[1]]), P = pane.getBoundingClientRect(); gMenu([['=', [['cmv', '이동', go('mv')], ['copy', '복사', go('cp')], ['swp', '교환', go('sw')]]]], {x:B.left, y:B.bottom, bottom:Math.min(B.bottom, P.bottom) + 2, top:Math.max(B.top, P.top) - 2}); $('menuWrap').querySelector('.menu').classList.add('trp');
}
new MutationObserver(() => { if (TD && TD.m && !$('menuWrap').firstChild) tdX(); }).observe($('menuWrap'), {childList:true});   // 팝업 밖을 눌러 닫음: 그대로 둔다

/* 손짓. 한 손가락과 펜슬(터치)과 마우스가 같은 길을 간다.
   p = {id, r, c:누른 칸, me:고치는 칸인가, inn:고른 네모 안인가, h:오른쪽 아래의 점, x, y, at, t:꾹 재는 시계, hd:꾹, on:'sel' | 'mv', ms:마우스} */
{ let p = null, tk = 0;
  const grip = (x, y) => { if (!TC) return false; const B = trBox(TC.i, trR()); return !!B && Math.hypot(x - B.right + 2, y - B.bottom + 2) < 22; };
  // 고른 글의 양 끝에서 시작한 손짓은 글의 범위를 바꾸는 것이다
  const ends = (x, y) => { if (!TC || TC.a === TC.z) return false; const s = window.getSelection(), q = s && s.rangeCount && s.getRangeAt(0).getClientRects ? [...s.getRangeAt(0).getClientRects()].filter(r => r.height) : []; if (!q.length) return false; const a = q[0], z = q[q.length - 1], n = (X, r) => Math.abs(x - X) < 26 && y > r.top - 26 && y < r.bottom + 26; return n(a.left, a) || n(z.right, z); };
  const start = (x, y, T, ms) => {
    p = null; if (S.view || S.sheet || TD || $('menuWrap').firstChild || !T.closest || T.closest('.tta,.near')) return; const td = T.closest('#ed .tt td'), h = grip(x, y); if (!td && !h) return; const id = h ? TC.i : td.closest('.l').dataset.i, q = h ? null : td.querySelector('.tc'), r = h ? TC.r : +q.dataset.r, c = h ? TC.c : +q.dataset.c, tcOn = TC && TC.i === id; if (!ms && !tcOn) return;
    const me = tcOn && TC.r === r && TC.c === c, inn = !!(tcOn && TR && trHas(trR(), r, c)); if (!h && me && !TR && ends(x, y)) return; p = {id, r, c, me, inn, h, x, y, at:Date.now(), ms}; if (!h && S.edit) p.t = setTimeout(() => { if (!p || p.on) return; p.hd = 1; if (!p.me || TR) { buzz(); if (!ms) { p.sw = 1; p.on = tdGo(p.id, p.r, p.c, p.x, p.y) ? 'mv' : ''; if (!p.on) p = null; else roll(); } } }, TRH);
  };
  const cell = (x, y) => trCell(p.id, x, y);
  const stop = () => { if (p) clearTimeout(p.t); clearInterval(tk); tk = 0; p = null; };
  // 가장자리에 머물면 표와 화면이 저절로 밀린다
  const roll = () => { if (tk) return; tk = setInterval(() => { if (!p || !p.on) { clearInterval(tk); tk = 0; return; } const e = lineEl(p.id), w = e && e.querySelector('.tts'); if (!w) return; const B = w.getBoundingClientRect(), M = main.getBoundingClientRect(), v = window.visualViewport, low = Math.min(M.bottom, v ? v.offsetTop + v.height : 1e9), {X, Y} = p, a = w.scrollLeft, b = main.scrollTop; if (X > B.right - 26) w.scrollLeft += 9; else if (X < B.left + 26) w.scrollLeft -= 9; if (Y > low - 46) main.scrollTop += 9; else if (Y < ($('bar').getBoundingClientRect().bottom || M.top) + 40) main.scrollTop -= 9; if (w.scrollLeft !== a || main.scrollTop !== b) go(X, Y); }, 30); };
  const go = (x, y) => { p.X = x; p.Y = y; if (p.on === 'mv') { tdMv(x, y); return; } const q = cell(x, y); if (q) trTo(...q); };
  // 돌려주는 값: 이 손짓을 우리가 가져갔는가
  const move = (x, y) => {
    if (!p) return false; p.X = x; p.Y = y; if (p.on) { go(x, y); return true; } const d = Math.hypot(x - p.x, y - p.y); if (!p.hd && d > 6) clearTimeout(p.t);
    if (p.hd) { if (d < 7) return !p.ms; const q = cell(x, y); if (p.me && !TR && q && q[0] === p.r && q[1] === p.c) return false; p.on = 'mv'; if (!tdGo(p.id, p.r, p.c, p.x, p.y)) { stop(); return false; } go(x, y); roll(); return true; }
    if (d < 4) return false; if (!p.ms && !p.h && !p.me && !p.inn) { stop(); return false; }   // 다른 칸을 밀면 화면이 움직인다
    const q = cell(x, y); if (!p.h && q && q[0] === p.r && q[1] === p.c) return !p.ms;   // 아직 그 칸 안. 손가락이면 화면이 밀리지 않게만 잡아 둔다
    if (!p.h && (!TC || TC.i !== p.id || TC.r !== p.r || TC.c !== p.c)) tcGo(p.id, p.r, p.c); else if (!p.h && TR) TR = null; if (!TC) { stop(); return false; } gEnd(); p.on = 'sel'; go(x, y); roll(); return true;
  };
  const end = ok => { if (!p) return false; const q = p; stop(); if (q.on) swEnd = Date.now() - (q.on === 'mv' ? 250 : 0); if (q.on === 'mv') tdEnd(ok); return !!q.on || !!q.sw; };
  document.addEventListener('touchstart', e => { if (e.touches.length > 1) { if (p && p.on === 'mv') tdX(); stop(); return; } const t = e.touches[0]; start(t.clientX, t.clientY, e.target, false); }, {passive:true});
  document.addEventListener('touchmove', e => { if (!p || p.ms) return; if (move(e.touches[0].clientX, e.touches[0].clientY)) { if (e.cancelable) e.preventDefault(); } }, {passive:false});
  document.addEventListener('touchend', e => { if (p && !p.ms && end(true) && e.cancelable) e.preventDefault(); }); document.addEventListener('touchcancel', () => { if (p && !p.ms) end(false); });
  // 마우스. 고른 네모 안을 누르는 순간에는 아직 풀지 않는다(꾹 누르고 끌 수도 있다)
  document.addEventListener('mousedown', e => {
    if (e.button || !e.target.closest) return; const d = e.target.closest('#ed .tt td'), id = d && d.closest('.l').dataset.i, q = d && d.querySelector('.tc'); if (Date.now() - tcTs < 900) return;
    if (d && e.shiftKey && TC && TC.i === id && !S.view && !S.sheet) { e.preventDefault(); e.stopImmediatePropagation(); trTo(+q.dataset.r, +q.dataset.c); swEnd = Date.now(); return; } start(e.clientX, e.clientY, e.target, true); if (p && (p.inn || p.h)) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  document.addEventListener('mousemove', e => { if (!p || !p.ms) return; if (!(e.buttons & 1)) { end(false); return; } if (move(e.clientX, e.clientY)) e.preventDefault(); });
  document.addEventListener('mouseup', e => { if (p && p.ms) { if (end(true)) e.preventDefault(); } });
  let tcTs = 0; ['touchstart', 'touchend'].forEach(k => document.addEventListener(k, () => { tcTs = Date.now(); }, {passive:true, capture:true}));   // 손가락으로 누른 뒤에 따라오는 흉내 마우스는 읽지 않는다
}
// 고른 채로 누른 자판. 참이면 여기서 끝났다
function trKey(e) {
  const k = e.key, c = e.metaKey || e.ctrlKey, stop = () => { e.preventDefault(); e.stopPropagation(); }, D = {ArrowUp:[-1, 0], ArrowDown:[1, 0], ArrowLeft:[0, -1], ArrowRight:[0, 1]}[k];
  if (D && e.shiftKey && !c && !e.altKey) { const l = ttOf(TC.i), n = l.g.r[TC.r][TC.c].t.length, q = TR || TC; if (!TR) { tcSel(); const lo = Math.min(TC.a, TC.z), hi = Math.max(TC.a, TC.z), edge = D[1] ? (D[1] < 0 ? !lo : hi === n) : tcEdge(tcEl(), D[0] < 0); if (!edge) return false; } stop(); trTo(Math.max(0, Math.min(l.g.r.length - 1, q.r + D[0])), Math.max(0, Math.min(l.g.r[0].length - 1, q.c + D[1]))); return true; }
  if (!TR) return false; if (/^(Shift|Meta|Control|Alt|CapsLock)$/.test(k)) return true;
  if (k === 'Escape') { stop(); trX(); return true; } if (/^(Backspace|Delete)$/.test(k)) { stop(); trClear(); return true; } if (c && !e.shiftKey && !e.altKey && /^Key[CX]$/.test(e.code)) { stop(); trCopy(); if (e.code === 'KeyX' && TC) trClear(); return true; }
  if (c && (e.code === 'KeyZ' || e.code === 'KeyB' || e.code === 'KeyI' || e.code === 'KeyU' || e.code === 'KeyX' || e.code === 'KeyV')) return false; if (k === 'Enter' || k === 'Tab' || D) TR = null; else if (k.length === 1 && !c) trX(); return false;
}
Object.assign(ACT, {trCp() { trCopy(); }, trCl() { trClear(); }, trNo() { trX(); }});
