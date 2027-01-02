/* ---------- 폴더 레일 ----------
   HB 12/31 01:16 "노트목록도 보면서 상위 폴더 구조를 보는 뷰를 유지" · 02:30 "세로선을 드래그 … 2열 아이콘이 반이나 일부분만 가려진 것처럼 입체적으로" · 02:36 "그림자 효과 … 게임처럼 아주 유기적이고 자연스럽고 리드미컬하게"
   · 노트북 탭은 두 층이다. 밑에는 폴더(1열 = 맨 바깥, 2열 = 고른 폴더의 안), 그 위에 노트 목록(.lrs)이 떠 있다. 목록의 왼쪽 모서리가 세로선이고, 끌면 밑이 드러난다
   · 기점은 다섯: 0 아이콘 한 줄 · 1 아이콘 두 줄 · 2 안쪽 이름 · 3 바깥 이름 · 4 폴더 목록 전체(전부터 있던 그 목록). 가까이 가면 붙고, 0 ~ 3 사이에는 어디에나 둘 수 있다. 3 과 4 사이에서는 두 열이 옅어진 다음 목록 전체가 짙어진다
   · 기억하는 것은 px 가 아니라 기점으로 잰 자리 S.lr.u (0 ~ 3). 열의 너비가 바뀌어도 같은 모습이다. 4 는 따로 적지 않는다: S.nb 가 비면 4 다
   · 자리(LR.x) 하나가 모든 모습을 정한다. 어느 순간에 멈춰도 멀쩡해야 하므로, 시간으로 움직이는 것은 자리와 고른 표시와 줄의 드나듦뿐
   · 2열에 보일 것이 없으면(안이 빈 폴더, 맨 바깥의 노트북) 목록이 그만큼 왼쪽으로 와서 덮는다(LR.bp: 0 덮음, 1 열림) */
S.lr = S.lr || {}; XK.push('lr'); XR.push(() => { S.lr = {}; });
const LR = {x:0, g:0, v:0, bp:1, on:0, full:1, ty:0, pk:'', h:{}}, EZS = 'cubic-bezier(.3,1.5,.5,1)', EZO1 = 'cubic-bezier(.2,.8,.25,1)', lrC = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lrSm = t => t * t * (3 - 2 * t);
// 폰(HB 12/31): 다 밀어도 노트 목록이 오른쪽에 PKW 만큼 걸쳐 남고, 기점에 더 세게 붙고, 튕기듯 움직인다
const PKW = 48, lrP = () => lay() === 'one';
const lrOk = () => S.tab === 'nb' && !S.q && !fOn() && !S.qf && S.nbs.some(b => !b.arc), lrE = c => side.querySelector('.' + c), lrU = () => lrC(S.lr.u === undefined ? .5 : S.lr.u, 0, 3), lrW = () => { const e = lrE('lrw'); return e && e.clientWidth || 288; };
// 자리 재기: 좁은 열에서도 목록이 조금은 남게 이름 자리를 줄인다
function lrGe(bp = LR.bp) { const full = lrW(), W = full - (lrP() ? PKW : 0), I = full < 280 ? 44 : full < 340 ? 46 : 50, room = W - I - (lrP() ? 16 : 40);
  const measured = !lrP() && cwOuter, a = Math.min(measured ? cwOuter - I + Math.max(I, cwInner) : 236, room),
    B = measured ? Math.max(I, Math.round(a * Math.max(I, cwInner) / (cwOuter - I + Math.max(I, cwInner)))) : Math.round(a * .6), A = a - B; return {W, I, A, B, s:[I, I + I * bp, I + B * bp, I + B * bp + A, W]}; }
const lrX = (u, G) => { const s = G.s, i = Math.min(3, Math.floor(u)); return s[i] + (s[i + 1] - s[i]) * (u - i); };
const lrInv = (x, G) => { const s = G.s, o = lrU(); if (x <= s[0] + .5 && s[2] - s[0] < 1) return Math.min(o, 2); for (let i = 0; i < 3; i++) if (x <= s[i + 1] && s[i + 1] > s[i]) return i + lrC((x - s[i]) / (s[i + 1] - s[i])); return 3; };
/* 무엇이 보이는가 */
const lrTop = b => !b ? '' : b.id === '-' ? '-' : (x => x && !isArc(x) ? (upsOf(x)[0] || x).id : '')(b.f0 || b), lrOwn = f => inNb(f.id).length ? [[dirOf(f.id), 0]] : [], lrKids = (id, d = 0) => kids(id).flatMap(b => [[b, d], ...(b.f && b.o ? [...(inNb(b.id).length ? [[dirOf(b.id), d + 1]] : []), ...lrKids(b.id, d + 1)] : [])]);
const lrRows = t => { const f = t && nbX(t); return f && f.f ? [...lrOwn(f), ...lrKids(t)] : []; }, lrAt = () => LR.pk || lrTop(getNb());
// 그림을 고르지 않은 것은 모두 같은 폴더, 노트북 그림이라 이름의 첫 글자를 안에 적는다. 이름이 드러나면 사라진다
const lrItem = (b, k, d = 0) => `<button class="row nbr lri${b.f ? ' f' : ''}${icOf(b) === 'fold' || icOf(b) === 'nb' ? ' lrd' : ''}" data-act="lr${k}" data-nb="${b.id}" style="--c:${C(b.c)};--d:${Math.min(d, 4)}" aria-label="${esc(b.n)}"><span class="nbi">${I(icOf(b))}<b>${esc([...b.n.trim()][0] || '')}</b></span><span class="mid"><span class="t" style="${nbFs(b)}">${esc(b.n)}</span></span></button>`;
function lrDraw(now) {
  const r = lrE('lrr'); if (!r || !LR.on) return; if (LR.fl) { LR.dirty = 1; return; } const cur = getNb(), top = lrAt(), rows = lrRows(top), ca = [...kids('').map(b => lrItem(b, 'A')), loose().length ? lrItem(NONE, 'A') : ''].join(''), cb = rows.map(([b, d]) => lrItem(b, 'B', d)).join(''), was = LR.h.top;
  const put = (k, h, on, tog) => { const c = r.querySelector('.lr' + k), i = c.querySelector('.lrl'), nw = LR.h[k] !== h || !i.firstChild && h; if (nw) { const old = now || calm() ? null : new Map([...i.children].map(e => [e.dataset.nb, e.offsetTop])); i.innerHTML = LR.h[k] = h; if (tog) c.scrollTop = 0; if (old && old.size) [...i.children].forEach((e, j) => { const y = tog ? undefined : old.get(e.dataset.nb); if (y === undefined) an(e, [{opacity:0}, {opacity:1}], 240, {delay:(tog ? 0 : 220) + Math.min(j, 12) * 14, fill:'backwards'}); else if (Math.abs(y - e.offsetTop) > 1) an(e, [{transform:`translateY(${y - e.offsetTop}px)`}, {transform:'none'}], 380, {easing:EZS}); }); } lrPill(c, on, now || tog); };
  put('A', ca, top); put('B', cb, cur ? cur.id : '', was !== top); LR.h.top = top; const g = rows.length ? 1 : 0; if (LR.bg !== g) { LR.bg = g; if (now || LR.full || !LR.x || calm()) { LR.bp = g; LR.bv = 0; } else { LR.ride = !LR.dr; lrRun(); } }
}
// 고른 표시: 앞자리에서 새 자리로 늘어났다가 줄어들며 옮겨 간다
function lrPill(c, id, now) {
  const p = c.querySelector('.lrp'), e = id && c.querySelector(`.lri[data-nb="${id}"]`); c.querySelectorAll('.lri').forEach(x => { x.setAttribute('aria-pressed', x === e ? 'true' : 'false'); }); if (!e) { p.style.opacity = 0; p._y = undefined; return; } const y = e.offsetTop + e.parentNode.offsetTop + 3, h = (e.offsetHeight || 48) - 6, o = p._y; p.style.cssText = `opacity:1;top:${y}px;height:${h}px;--c:${e.style.getPropertyValue('--c')}`; p._y = y;
  if (now || o === undefined) { if (!now) an(p, [{opacity:0, transform:'scale(.7)'}, {opacity:1, transform:'none'}], 320, {easing:EZS}); } else if (Math.abs(o - y) > 1) { const a = Math.min(o, y), z = Math.max(o, y) + h; an(p, [{top:o + 'px', height:h + 'px', easing:'cubic-bezier(.4,0,.6,1)'}, {top:a + (y > o ? (y - o) * .25 : 0) + 'px', height:(z - a) * .78 + 'px', offset:.38, easing:EZS}, {top:y + 'px', height:h + 'px'}], 420); }
}
/* 자리 → 모습 */
function lrLay() {
  const w = lrE('lrw'); if (!w) return; const G = lrGe(), s = G.s, x = LR.x, r = lrE('lrr'), at = lrC((x - s[2]) / Math.max(1, s[3] - s[2])), nm = LR.bp < .5 ? 0 : lrC((x - s[1]) / Math.max(1, s[2] - s[1])), t = LR.full ? 1 : lrC((x - s[3]) / Math.max(1, s[4] - s[3])), aw = G.I + G.A * at, q = s.findIndex(v => Math.abs(v - x) < 1.2);
  if (r) { const z = r.style; [w, r, lrE('lrA'), lrE('lrB'), lrE('lrs')].forEach(e => { if (e.scrollLeft) e.scrollLeft = 0; }); z.setProperty('--nm', nm.toFixed(3)); z.setProperty('--at', at.toFixed(3)); z.setProperty('--ip', (G.I - 32) / 2 + 'px'); const A = r.querySelector('.lrA'), B = r.querySelector('.lrB'); A.style.width = aw + 'px'; A.style.setProperty('--lw', G.I + G.A + 'px'); B.style.left = aw - 9 * (1 - lrC((x - aw) / G.I)) + 'px'; B.style.width = G.B + 'px'; r.classList.toggle('cut', x < aw + G.B - 2); B.classList.toggle('nt', G.B - G.I < (lrP() ? 56 : 24)); r.querySelector('.lrb').style.opacity = 1 - lrSm(t); }
  if (t > 0 && !LR.fl && !LR.full && LR.on > 0) lrFly(); else if (t <= 0 && LR.fl) lrLand();
  lrE('lrs').style.left = (LR.full ? 0 : Math.max(0, x)) + 'px'; const g = lrE('lrg'); g.style.transform = `translateX(${LR.full ? G.W - (lrP() ? 0 : 30) : x}px)`; g.classList.toggle('sn', q >= 0 && !LR.full); g.setAttribute('aria-valuenow', Math.round(LR.full ? 100 : x / G.W * 100)); if (LR.fl) lrFlyAt(t);
}
/* 3 과 4 사이: 두 열이 먼저 옅어지고, 그다음 목록 전체가 짙어진다(HB 12/31: 줄이 날아가는 움직임은 찌그러지고 겹친다). 목록은 그때의 진짜 목록을 밑에 그려 두어, 다 간 모습과 바뀐 목록이 같다 */
function lrFly() {
  const w = lrE('lrw'), T = document.createElement('div'), top = nbX(lrTop(getNb())); if (top) { opUp(top); if (top.f) top.o = 1; } T.className = 'lrt'; T.inert = true; T.setAttribute('aria-hidden', 'true'); T.innerHTML = `<div class="nbw">${nbTop()}</div><div class="sbody">${nbTreeList()}</div>`; w.append(T);
  const b = T.lastChild; b.scrollTop = LR.ty; const bR = b.getBoundingClientRect(), me = b.querySelector(`.nbr[data-nb="${(getNb() || {}).id}"]`); if (me && !LR.keep) { const m = me.getBoundingClientRect(); if (m.top < bR.top + 4) b.scrollTop += m.top - bR.top - 60; else if (m.bottom > bR.bottom - 90) b.scrollTop += m.bottom - bR.bottom + 140; } LR.ty = b.scrollTop;
  LR.fl = {T}; w.classList.add('fly');
}
function lrFlyAt(t) { LR.fl.T.style.opacity = lrC(t * 2 - 1); lrE('lrr').style.opacity = lrC(1 - t * 2); }
function lrLand() { const f = LR.fl; if (!f) return; LR.fl = null; LR.keep = 0; f.T.remove(); const w = lrE('lrw'); if (w) { w.classList.remove('fly'); lrE('lrr').style.opacity = ''; } if (LR.dirty) { LR.dirty = 0; lrDraw(1); } }
/* 움직임: 손을 놓으면 그 빠르기를 이어받아 살짝 넘쳤다 돌아온다 */
function lrRun() { if (!LR.raf) { LR.t = 0; LR.raf = requestAnimationFrame(lrTick); } }
function lrTick(ts) {
  LR.raf = 0; if (!lrE('lrw') || !LR.on) return; let dt = LR.t ? Math.min(.034, (ts - LR.t) / 1000) : .016; LR.t = ts; const d = LR.dr, k = d ? 1500 : lrP() ? 330 : 270, c = d ? 76 : 25;
  for (; dt > 0; dt -= .004) { const h = Math.min(.004, dt), g = LR.bg === undefined ? 1 : LR.bg; LR.bv = (LR.bv || 0) + (-300 * (LR.bp - g) - 27 * (LR.bv || 0)) * h; LR.bp += LR.bv * h; if (LR.ride) continue; LR.v += (-k * (LR.x - LR.g) - c * LR.v) * h; LR.x += LR.v * h; }
  const g = LR.bg === undefined ? 1 : LR.bg, bn = Math.abs(LR.bp - g) < .003 && Math.abs(LR.bv) < .05; if (bn) { LR.bp = g; LR.bv = 0; } const G = lrGe(); if (LR.ride) { LR.x = LR.g = lrX(lrU(), G); LR.v = 0; } const top = G.W + (lrP() ? 16 : 0); if (!d && LR.x > top) { LR.x = top; LR.v *= -.25; }
  const st = !LR.ride && Math.abs(LR.x - LR.g) < .4 && Math.abs(LR.v) < 12; if (st) { LR.x = LR.g; LR.v = 0; } lrLay(); if (bn && (st || LR.ride)) { LR.ride = 0; if (!d) lrRest(); return; } LR.raf = requestAnimationFrame(lrTick);
}
// 목록 전체일 때 오른쪽에 걸친 것: 앞에 보던 노트북의 목록 그대로. 보기만 하는 것이라 이름표는 모두 뗀다
function lrPeek() {
  const g = lrE('lrg'); if (!g) return; let k = lrE('lrk'); const id = lrP() ? lrLast() : ''; if (!id) { if (k) k.remove(); return; }
  if (!k) { k = document.createElement('div'); k.className = 'lrk'; k.inert = true; k.setAttribute('aria-hidden', 'true'); g.append(k); }
  S.nb = id; const h = `<div class="nbw">${nbHead()}</div><div class="sbody">${listHtml()}</div>`; S.nb = null; k.innerHTML = h.replace(/ (id|data-act|data-id|data-nb)="[^"]*"/g, '');
}
function lrRest() { if (!lrP()) cwQueue(); const G = lrGe(); if (LR.on < 0) { lrOff(); return; } if (!LR.full && LR.g >= G.W - .5) lrFull(); }
function lrGo(x, v) { LR.g = x; LR.ride = 0; if (v !== undefined) LR.v = v; if (calm()) { LR.x = x; LR.v = 0; LR.bp = LR.bg === undefined ? 1 : LR.bg; lrLay(); if (!LR.dr) lrRest(); return; } lrRun(); }
// 목록 전체로: 다 간 다음에 진짜 목록으로 바꾼다
function lrFull() { const y = LR.fl ? LR.ty : nbY; LR.full = 1; S.nb = null; LR.pk = ''; drawList(); lrLand(); nbY = LR.ty = y; $('lbody').scrollTop = y; save(); if (LN) lnDraw(false); }
const lrBack = () => { if (!LR.on || !lrE('lrw') || !getNb()) { S.nb = null; drawList(); $('lbody').scrollTop = nbY; save(); return; } lrGo(lrGe().W); };
function lrOff() { LR.on = 0; LR.h = {}; LR.bg = undefined; const w = lrE('lrw'); if (LR.raf) cancelAnimationFrame(LR.raf); LR.raf = 0; LR.dr = null; LR.full = 1; if (LR.fl) lrLand(); if (!w) return; w.className = 'lrw'; lrE('lrs').style.left = ''; w.querySelectorAll('.lrl').forEach(e => { e.innerHTML = ''; }); }
// 목록을 다시 그릴 때마다: 지금 상태에 맞춘다. now 면 움직임 없이
function lrSync(now) {
  const w = lrE('lrw'); if (!w) return; now = now || calm(); if (!lrOk()) { if (LR.on > 0 && !LR.full && !now) { LR.on = -1; LR.dr = null; if (LR.fl) lrLand(); lrGo(0, 0); } else if (LR.on >= 0 || now) lrOff(); return; }
  const n = getNb(), had = LR.on; LR.on = 1; w.classList.add('on'); w.classList.toggle('pk', lrP()); if (!n) { if (LR.raf) cancelAnimationFrame(LR.raf); LR.raf = 0; LR.full = 1; LR.dr = null; LR.pk = ''; if (LR.fl) lrLand(); LR.x = LR.g = lrGe().W; w.classList.add('full'); lrPeek(); lrDraw(1); lrLay(); return; }
  const f = LR.full; LR.full = 0; w.classList.remove('full'); lrDraw(now || f); if (!f && had > 0) return; const G = lrGe(), to = lrX(lrU(), G); if (now) { LR.x = LR.g = to; LR.v = 0; lrLay(); return; } if (had < 0) { lrGo(to); return; } LR.x = had && f ? G.W : 0; LR.v = 0; lrLay(); lrGo(to);
}
{ const f = renderSide; renderSide = (...a) => { if (LR.raf) cancelAnimationFrame(LR.raf); LR.raf = 0; LR.fl = null; LR.dr = null; const y0 = ['A', 'B'].map(k => (lrE('lr' + k) || {}).scrollTop || 0), t0 = LR.h.top; LR.h = {}; f(...a); const h = $('nbw'), b = $('lbody'), w = document.createElement('div'), s = document.createElement('div'); w.className = 'lrw'; s.className = 'lrs'; w.innerHTML = `<div class="lrr"><i class="lrb"></i><div class="lrB" aria-label="고른 폴더의 안"><i class="lrp"></i><div class="lrl"></div></div><div class="lrA" aria-label="맨 바깥 폴더와 노트북"><i class="lrp"></i><div class="lrl"></div></div></div>`; h.before(w); s.append(h, b); const g = document.createElement('div'); g.className = 'lrg'; g.tabIndex = 0; Object.entries({role:'separator', 'aria-orientation':'vertical', 'aria-label':'폴더를 여는 세로선', 'aria-valuemin':0, 'aria-valuemax':100}).forEach(([k, v]) => g.setAttribute(k, v)); g.innerHTML = '<i></i>'; w.append(s, g); LR.on = 0; LR.full = 1; lrSync(1); lrE('lrA').scrollTop = y0[0]; if (LR.h.top === t0) lrE('lrB').scrollTop = y0[1]; lrSee(); }; }
{ const f = drawList; drawList = () => { f(); lrSync(); if (getNb() && S.lr.nb !== S.nb) S.lr = {...S.lr, nb:S.nb}; }; }
{ const f = cwPut; cwPut = (...a) => { f(...a); lrFit(); }; } function lrFit() { if (!LR.on || LR.dr || LR.fl || LR.raf) return; const G = lrGe(); LR.x = LR.g = LR.full ? G.W : lrX(lrU(), G); lrLay(); }
let lrRo = null; function lrSee() { if (!window.ResizeObserver) return; if (lrRo) lrRo.disconnect(); lrRo = new ResizeObserver(lrFit); lrRo.observe(lrE('lrw')); }
window.addEventListener('resize', lrFit);
/* 고르기: 노트들은 누른 폴더의 높이에서부터 물결처럼 나온다 */
function lrOut() { const s = lrE('lrs'), b = $('lbody'); if (!s || calm()) return null; const R = s.getBoundingClientRect(), B = b.getBoundingClientRect(), o = document.createElement('div'), l = [...b.querySelectorAll('.row,.gh,.dc')].map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.height && r.bottom > B.top && r.top < B.bottom).slice(0, 24); o.className = 'lrx'; o.style.cssText = `top:${B.top - R.top}px`; l.forEach(([e, r]) => { const c = e.cloneNode(true); c.removeAttribute('data-act'); c.removeAttribute('data-id'); c.style.cssText += `;position:absolute;margin:0;left:${r.left - R.left}px;top:${r.top - B.top}px;width:${r.width}px;height:${r.height}px`; o.appendChild(c); }); return o; }
function lrIn(y, old) {
  const s = lrE('lrs'), b = $('lbody'); if (!s || calm()) return; if (old) { s.appendChild(old); [...old.children].forEach((e, i) => an(e, [{opacity:1, transform:'none'}, {opacity:0, transform:'translateX(-26px) scale(.97)'}], 170, {delay:Math.min(i, 10) * 7, easing:'cubic-bezier(.5,0,.8,.5)', fill:'both'})); setTimeout(() => old.remove(), 250); }
  const B = b.getBoundingClientRect(), l = [...b.querySelectorAll('.row,.gh,.dc,.addr')].map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.bottom > B.top && r.top < B.bottom).slice(0, 30); l.forEach(([e, r]) => an(e, [{opacity:0, transform:'translateX(-34px) scale(.95)'}, {opacity:1, offset:.45}, {opacity:1, transform:'none'}], 460, {delay:(old ? 70 : 20) + Math.min(260, Math.abs(r.top + r.height / 2 - y) * .5), easing:EZS, fill:'backwards'}));
}
function lrPick(id, e) { const r = e && e.getBoundingClientRect ? e.getBoundingClientRect() : null, old = lrOut(); LR.pk = ''; S.nb = id; if (nbX(id)) opUp(nbX(id)); drawList(); $('lbody').scrollTop = 0; lrIn(r ? r.top + r.height / 2 : 0, old); save(); }
const lrPop = e => { const i = e && e.querySelector && e.querySelector('.nbi'); if (i) an(i, [{transform:'scale(.8)'}, {transform:'scale(1.16)', offset:.45}, {transform:'none'}], 380, {easing:EZO1}); };
Object.assign(ACT, {
  lrA(e) { const id = e.dataset.nb; lrPop(e); if (S.nb !== id) lrPick(id, e); },
  lrB(e) { const id = e.dataset.nb, b = nbX(id); lrPop(e); if (b && b.f && id[0] !== '=') { if (S.nb === id) { b.o = b.o ? 0 : 1; lrDraw(); save(); return; } b.o = 1; } if (S.nb !== id) lrPick(id, e); },
  nbOpen(e) { const id = e.dataset.nb, r = e.getBoundingClientRect(); nbY = LR.ty = $('lbody').scrollTop; LR.keep = 1; S.nb = id; drawList(); $('lbody').scrollTop = 0; if (LR.on && !LR.full) lrIn(r.top + r.height / 2); else lIn(1); save(); },
  nbBack() { lrBack(); }
});
// 본문 마지막 줄 아래의 바탕만. 빈 줄과 글 옆 여백, 아래쪽 단추는 제외한다.
function lrBelow(t, y) {
  if (S.view || S.sheet || !t?.matches?.('#main,#main > .wrap,#main .pg,#paper,#ed,#tail:empty,#under:empty')) return false;
  const box = ed.getBoundingClientRect();
  return box.height > 0 && y > box.bottom + 4;
}
/* 세로선 잡기: 엄지는 처음에 위아래로 흔들린다. 분명히 위아래일 때만 굴리기로 보고, 손잡이(knob)와 그 둘레를 잡은 것은 언제나 끌기다(HB 12/31) */
const lrLast = () => { const l = S.lr.nb; return l && (l === '-' ? loose().length : nbX(l.replace('=', '')) && !isArc(nbX(l.replace('=', '')))) ? l : (nbTree().find(([b]) => !b.f) || nbTree()[0] || [{}])[0].id; };
const lrNear = (x, G, r) => { const s = G.s.filter((v, i, a) => a.indexOf(v) === i), o = s.map(v => [Math.abs(v - x), v]).sort((a, b) => a[0] - b[0])[0]; const m = lrP() ? 44 : 26; return o[0] < Math.min(o[1] === G.W ? m : r, m) ? o[1] : null; };
function lrMv(x) { const d = LR.dr, G = lrGe(); let v = x - d.o; if (v < G.s[0]) v = G.s[0] - 26 * (1 - Math.exp(-(G.s[0] - v) / 60)); v = Math.min(v, G.W); d.s.push([x, Date.now()]); while (d.s.length > 2 && Date.now() - d.s[0][1] > 90) d.s.shift(); const n = lrNear(v, G, lrP() ? 20 : 8); if (n !== d.n) { d.n = n; if (n !== null) { buzz(); const i = lrE('lrg').firstChild; an(i, [{transform:'scale(1.9,.8)'}, {transform:'none'}], 300, {easing:EZS}); } } d.raw = v; lrGo(n === null ? v : n); }
function lrUp(no) {
  const d = LR.dr; LR.dr = null; const w = lrE('lrw'); if (w) w.classList.remove('gr'); if (!d || !d.m || !LR.on) return; swEnd = Date.now(); const G = lrGe(), a = d.s[0], z = d.s[d.s.length - 1], vel = no || z[1] - a[1] < 8 ? 0 : (z[0] - a[0]) / (z[1] - a[1]), s = G.s.filter((v, i, q) => q.indexOf(v) === i); let to = d.raw === undefined ? LR.x : lrC(d.raw, G.s[0], G.W);
  if (Math.abs(vel) > .5) { const p = to + vel * 60; to = vel > 0 ? s.find(v => v > to + 3 && v >= p - 30) || G.W : [...s].reverse().find(v => v < to - 3 && v <= p + 30) || s[0]; } else if (lrP()) { to = s.reduce((a, v) => Math.abs(v - to) < Math.abs(a - to) ? v : a); } else { const n = lrNear(to, G, 13); if (n !== null) to = n; } if (to > G.s[3] && to < G.W) to = to - G.s[3] > (G.W - G.s[3]) * .42 ? G.W : G.s[3]; lrSet(to, G, vel * 1000);
}
function lrSet(to, G, v) { if (to < G.W - .5) { S.lr = {...S.lr, u:+lrInv(to, G).toFixed(3)}; save(); } lrGo(to, v === undefined ? undefined : lrC(v, -2400, 2400)); }
// 다음 기점으로 한 칸(화살표 키와 grip.js 의 삼각형). lrNext 는 갈 곳이 있는지만 본다
const lrNext = (d, q = LR.full ? lrGe().W : LR.g) => { const s = lrGe().s; return d > 0 ? s.find(v => v > q + 2) : [...s].reverse().find(v => v < q - 2); };
function lrStep(d) { if (LR.full && (d > 0 || !lrPull())) return; const to = lrNext(d, LR.g); if (to !== undefined) lrSet(to, lrGe()); }
// 목록 전체에서 선을 다시 끌어 오면 앞에 보던 노트북이 따라 나온다
function lrPull() { const id = getNb() ? null : lrLast(); if (id === null) return true; if (!id) return false; const x = lrGe().W; nbY = LR.ty = $('lbody').scrollTop; LR.keep = 1; S.nb = id; LR.full = 0; lrE('lrw').classList.remove('full'); LR.x = 0; LR.bg = undefined; drawList(); $('lbody').scrollTop = 0; LR.x = LR.g = x; LR.v = 0; return true; }
// 선은 목록과 폴더를 덮고 있으므로, 그 위에서 위아래로 미는 것과 휠은 밑에 있는 것을 굴린다
const lrUnder = x => { const G = lrGe(), X = x - side.getBoundingClientRect().left; return LR.full || X >= LR.x ? $('lbody') : lrE(LR.bp > .5 && X > (parseFloat(lrE('lrA').style.width) || G.I) ? 'lrB' : 'lrA'); };
{ const D = document; D.addEventListener('pointerdown', e => { const tr = e.target.closest && e.target.closest('.gpt[data-k="lane"]'), g = tr ? lrE('lrg') : e.target.closest && e.target.closest('.lrg'); if (!g || e.button > 0 || !LR.on || BKC.on) return; e.preventDefault(); try { g.setPointerCapture(e.pointerId); } catch (_) {} const x = e.clientX, k = g.firstChild.getBoundingClientRect(), knob = !LR.full && Math.abs(x - k.left - k.width / 2) <= 30 && Math.abs(e.clientY - k.top - k.height / 2) <= 60; LR.dr = {knob, tri:tr ? +tr.dataset.d : 0, id:e.pointerId, x0:x, y0:e.clientY, o:x - (LR.full ? lrGe().W : LR.x), s:[[x, Date.now()]]}; if (!LR.full) { LR.g = LR.x; LR.v = 0; } });
  D.addEventListener('pointermove', e => { const d = LR.dr; if (!d || d.id !== e.pointerId) return; if (d.sc) { const n = Date.now(); d.sv = d.sv * .6 + (d.sy - e.clientY) / Math.max(1, n - d.st) * .4; d.sc.scrollTop += d.sy - e.clientY; d.sy = e.clientY; d.st = n; return; } if (!d.m) { const dy = Math.abs(e.clientY - d.y0), dx = Math.abs(e.clientX - d.x0); if (e.pointerType === 'touch' && !d.knob && dy > 10 && dy > 2 * dx) { d.sc = lrUnder(e.clientX); d.sy = e.clientY; d.st = Date.now(); d.sv = 0; return; } if (dx < 3 || !d.knob && dy > 2 * dx) return; if (S.edit) endEdit(); if (LR.full && !lrPull()) { LR.dr = null; return; } LR.dr = d; d.m = 1; swOff(); lrTip(); lrE('lrw').classList.add('gr'); } lrMv(e.clientX); });
  D.addEventListener('pointerup', e => { const d = LR.dr; if (!d || d.id !== e.pointerId) return; if (d.m) { lrUp(); return; } LR.dr = null; if (d.tri) { lrStep(d.tri); return; } if (!LR.full) lrFit(); else if (lrP() && !d.sc) { if (lrPull()) { swEnd = Date.now(); buzz(); lrGo(lrX(lrU(), lrGe())); } return; } if (d.sc) { let v = Date.now() - d.st < 60 ? d.sv * 16 : 0; const go = () => { if (Math.abs(v) < .4 || LR.dr) return; const y = d.sc.scrollTop; d.sc.scrollTop += v; v *= .95; if (d.sc.scrollTop !== y) requestAnimationFrame(go); }; if (!calm()) go(); return; } const g = lrE('lrg'); g.style.pointerEvents = 'none'; const t = D.elementFromPoint && D.elementFromPoint(e.clientX, e.clientY), b = t && t.closest('#side button,#side [data-act]'); g.style.pointerEvents = ''; if (b) t.dispatchEvent(new MouseEvent('click', {bubbles:true, cancelable:true, clientX:e.clientX, clientY:e.clientY})); });   // 끌지 않고 누른 것은 선 밑의 단추에게
  let sw = null; D.addEventListener('pointerdown', e => { sw = e.pointerType === 'touch' && e.isPrimary && lrP() && LR.on > 0 && LR.full && !LR.dr && !BKC.on && e.target.closest && e.target.closest('#side .lrs') ? {id:e.pointerId, x:e.clientX, y:e.clientY} : null; });
  D.addEventListener('pointermove', e => { if (!sw || sw.id !== e.pointerId) return; const dx = e.clientX - sw.x, dy = Math.abs(e.clientY - sw.y); if (nd || rd || LR.dr || dy > 10 && dy * 1.4 > -dx) { sw = null; return; } if (dx > -12 || -dx < 1.4 * dy) return; const q = sw; sw = null; gEnd(); if (!lrPull()) return; const g = lrE('lrg'); try { g.setPointerCapture(q.id); } catch (_) {} LR.dr = {id:q.id, m:1, x0:q.x, y0:q.y, o:e.clientX - lrGe().W, s:[[e.clientX, Date.now()]]}; g.parentNode.classList.add('gr'); lrMv(e.clientX); });
  /* 손가락(HB 27-0101 "이름 없는 아래 하단 여백을 쓸면 손잡이를 잡고 하는 것과 같이"): 폴더 두 열 · 노트 목록 · 폴더 목록 전체의 마지막 줄 아래 빈 곳을 옆으로 쓸면 세로선을 잡은 것과 같다.
     위아래는 그대로 굴린다(그 칸들은 pan-y). 폰의 폴더 목록 전체는 위의 sw 가 목록 어디서나 받는다 */
  let bl = null; const lrEmpty = e => { const c = e.target.closest && e.target.closest('#side .lrw .lrA,#side .lrw .lrB,#side .lrw #lbody'); if (!c || e.target.closest('button,a,input,textarea,[data-act],[contenteditable]')) return false; const k = c.id === 'lbody' ? [...c.children] : [c.querySelector('.lrl')], y = Math.max(c.getBoundingClientRect().top, ...k.filter(x => x && x.offsetHeight).map(x => x.getBoundingClientRect().bottom)); return e.clientY > y + 4; };
  D.addEventListener('pointerdown', e => {
    bl = null;
    if (e.pointerType !== 'touch' || !e.isPrimary || LR.on <= 0 || LR.dr || BKC.on || lrP() && LR.full) return;
    const body = !lrP() && S.side && e.clientX - app.getBoundingClientRect().left >= BKE && lrBelow(e.target, e.clientY);
    if (body || lrEmpty(e)) bl = {id:e.pointerId, x:e.clientX, y:e.clientY, body, at:Date.now()};
  });
  D.addEventListener('pointermove', e => { if (!bl || bl.id !== e.pointerId) return; const dx = e.clientX - bl.x, dy = Math.abs(e.clientY - bl.y); if (nd || rd || LR.dr || dy > 10 && dy > Math.abs(dx)) { bl = null; return; } if (Math.abs(dx) < 10 || Math.abs(dx) < 1.4 * dy) return; const q = bl; bl = null; if (q.body && dx < 0 || LR.full && dx > 0) return; gEnd(); swOff(); lrTip(); if (S.edit) endEdit(); if (LR.full && !lrPull()) return; const g = lrE('lrg'); try { g.setPointerCapture(q.id); } catch (_) {} if (!LR.full) { LR.g = LR.x; LR.v = 0; } LR.dr = {id:q.id, m:1, x0:q.x, y0:q.y, o:q.x - (LR.full ? lrGe().W : LR.x), s:q.body ? [[q.x, q.at]] : [[e.clientX, Date.now()]]}; lrE('lrw').classList.add('gr'); lrMv(e.clientX); });
  D.addEventListener('pointercancel', e => { if (bl && bl.id === e.pointerId) bl = null; });
  side.addEventListener('wheel', e => { if (e.target.closest('.lrg') && !LR.dr) lrUnder(e.clientX).scrollTop += e.deltaY; }, {passive:true});
  D.addEventListener('pointercancel', e => { if (LR.dr && LR.dr.id === e.pointerId) lrUp(1); }); side.addEventListener('keydown', e => { if (!e.target.classList || !e.target.classList.contains('lrg') || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); lrStep(e.key === 'ArrowRight' ? 1 : -1); }); }
// 왼쪽 끝 밀기: 화면이 손가락을 따라오는 그 움직임이 곧 세로선을 끄는 것이다
function lrDrv() { const x0 = LR.x, W = lrGe().W; LR.dr = {id:-1, m:1, s:[], o:0}; lrE('lrw').classList.add('gr'); return {top:lrE('lrs'), W:W - x0, under:[], set(d) { lrGo(Math.min(W, x0 + d)); }, fin(ok) { LR.dr = null; lrE('lrw').classList.remove('gr'); lrGo(ok ? W : x0); }}; }
/* 노트를 끌어 폴더에 넣기: 레일이 열리고, 폴더 위에 잠깐 머물면 그 안이 펼쳐지고, 놓으면 폴더로 빨려 들어간다 */
{ const go = rdGo, mv = rdMv, en = rdEnd, vis = () => LR.on > 0 && !LR.full && !LR.fl && lrE('lrw');
  rdGo = (id, x, y) => { if (!vis()) { go(id, x, y); return; } menuX(); lrTip(); const n = S.notes.find(q => q.id === id), row = $('lbody').querySelector(`.row[data-id="${id}"]`), q = document.createElement('div'); q.className = 'gst0 lrq'; q.innerHTML = `<div>${km(n)}<span>${esc(nameOf(n))}</span></div><small></small>`; app.append(q); an(q.firstChild, [{transform:'scale(.86)', opacity:0}, {transform:'none', opacity:1}], 260, {easing:EZS}); if (row) row.classList.add('lro'); rd = {n, lr:1, q, row, to:null, r:0, px:x}; const G = lrGe(), t = Math.max(LR.x, G.s[2]); if (t > LR.x + 1) lrGo(t); rdMv(x, y); };
  rdMv = (x, y) => { if (!rd || !rd.lr) { mv(x, y); return; } const d = rd, A = app.getBoundingClientRect(), S0 = side.getBoundingClientRect(), W = lrE('lrw'); d.x = x; d.y = y; d.r = d.r * .8 + lrC((x - d.px) * 1.4, -14, 14) * .2; d.px = x; let to = null, el = null, col = null;
    if (W && x >= S0.left && x < S0.left + LR.x + 6) for (const k of ['A', 'B']) { const c = W.querySelector('.lr' + k), r = c.getBoundingClientRect(); if (x < r.left || x > r.right) continue; col = c; el = [...c.querySelectorAll('.lri')].find(e => { const q = e.getBoundingClientRect(); return y >= q.top && y < q.bottom; }) || el; if (k === 'A') break; } edge(col, y, () => rd && rdMv(rd.x, rd.y)); if (el) to = el.dataset.nb.replace('=', ''); if (to === '-') { to = null; el = null; } if (to === d.n.nb) to = null;
    const key = el ? el.dataset.nb : ''; if (key !== d.key) { d.key = key; clearTimeout(d.t); W && W.querySelectorAll('.lrh').forEach(e => e.classList.remove('lrh')); if (to) buzz(); const b = nbX(to || (el && el.dataset.nb.replace('=', ''))); d.q.querySelector('small').textContent = to ? `‘${short(b.n, 12)}’에 넣기` : ''; d.q.classList.toggle('say', !!to); if (b && b.f && key[0] !== '=') d.t = setTimeout(() => { if (rd !== d || d.key !== key) return; if (upOf(b)) { if (b.o) return; b.o = 1; } else { if (LR.h.top === b.id) return; LR.pk = b.id; } buzz(); lrDraw(); d.key = null; rdMv(d.x, d.y); }, 480); } if (el && to) { const e = W.querySelector(`.${el.closest('.lrA') ? 'lrA' : 'lrB'} .lri[data-nb="${key}"]`); if (e) e.classList.add('lrh'); }
    d.to = to; d.dz = to || lay() === 'one' || x < S0.right ? ($('dz').hidden = true, null) : dropAt(x, y); d.T = [x - A.left, y - A.top]; d.q.style.transform = `translate(${Math.min(d.T[0] + 14, A.width - (d.q.offsetWidth || 200) - 8)}px,${d.T[1] - (TOUCH ? 66 : 24)}px) rotate(${d.r.toFixed(1)}deg)`; };
  rdEnd = ok => { const d = rd; if (!d || !d.lr) { en(ok); return; } rd = null; edge(); clearTimeout(d.t); $('dz').hidden = true; const W = lrE('lrw'), A = app.getBoundingClientRect(), q = d.q, hit = W && W.querySelector('.lrh'), from = q.style.transform, fly = (r, o) => { if (calm() || !r) { q.remove(); return; } const w = q.offsetWidth || 160, h = q.offsetHeight || 44, X = r.left + r.width / 2 - A.left - w / 2, Y = r.top + r.height / 2 - A.top - h / 2; an(q, [{transform:from, opacity:1}, {opacity:1, offset:.6}, {transform:`translate(${X}px,${Y}px) scale(${o ? .12 : .9})`, opacity:o ? .2 : 0}], o ? 340 : 260, {easing:o ? 'cubic-bezier(.45,-.25,.7,.8)' : EZO1, fill:'forwards'}).onfinish = () => q.remove(); };
    if (d.row) d.row.classList.remove('lro'); if (hit) hit.classList.remove('lrh'); const bk = () => { LR.pk = ''; if (LR.on > 0 && !LR.full) { lrDraw(); lrGo(lrX(lrU(), lrGe(LR.bg === undefined ? 1 : LR.bg))); } };
    if (ok && d.to) { const e = hit && hit.querySelector('.nbi'); fly(e && e.getBoundingClientRect(), 1); setTimeout(() => { lsFlip(() => moveNb(d.n, d.to), d.n.id); const z = lrE('lrw') && [...lrE('lrw').querySelectorAll('.lri')].find(x => x.dataset.nb.replace('=', '') === d.to); lrPop(z); setTimeout(bk, calm() ? 0 : 260); }, calm() ? 0 : 270); return; }
    fly(d.row && d.row.isConnected ? d.row.getBoundingClientRect() : null, 0); bk(); if (ok && d.dz) dropOn(d.n.id, d.dz); }; }
/* 폴더와 노트북을 끌어 옮기기: 손짓과 놓는 일은 tree.js 의 nd 그대로. 여기서는 두 열에서 자리를 찾는다
   바깥 열의 폴더 위에 머물면 그 안이 옆 열에 열리고, 옆 열의 폴더 위에 머물면 그 자리에서 펼쳐진다. 옆 열의 빈 곳은 그 폴더의 맨 끝이다 */
{ const cols = () => ['A', 'B'].map(k => lrE('lr' + k)), wide = () => { const g = LR.bg === undefined ? 1 : LR.bg, G = lrGe(g), t = Math.max(lrX(lrU(), G), G.s[2]); if (t > LR.g + 1 || LR.ride) lrGo(t); }, pill = () => { const n = getNb(); [lrAt(), n ? n.id : ''].forEach((id, i) => { const c = cols()[i], e = id && c.querySelector(`.lri[data-nb="${id}"]`); lrPill(c, e && !e.classList.contains('gone') ? id : ''); }); };
  const rows = c => [...c.querySelectorAll('.lri')].filter(e => !/^[=-]/.test(e.dataset.nb) && !nd.no.has(e.dataset.nb)), colAt = x => { const [A, B] = cols(), S0 = side.getBoundingClientRect(); if (x < S0.left - 40 || x > S0.left + LR.x + 12) return null; return x <= A.getBoundingClientRect().right || LR.bp < .5 ? A : B; };
  NDL = {
    on:() => LR.on > 0 && !LR.full && !LR.fl && !!lrE('lrw'), col:colAt, go() { lrTip(); LR.pk = lrAt(); wide(); },
    at(x, y) {
      const c = colAt(x); if (!c || y < c.getBoundingClientRect().top - 30) return null; const ln = nd.ln, inA = c === lrE('lrA'), top = inA ? '' : lrAt(); if (nd.no.has(top)) return null; if (nd.to && !ln.hidden && c.contains(ln)) { const q = ndR(ln); if (y >= q.top && y <= q.bottom) return nd.to; }
      const rs = rows(c), e = rs.find(e => y < ndR(e).bottom); if (!e) { const z = kids(top).filter(b => !nd.no.has(b.id)).pop(); return z ? {up:top, ref:z.id, pos:'a', d:0} : {up:top, pos:'i', d:0}; }
      const r = ndR(e), n = nbX(e.dataset.nb), f = (y - r.top) / (r.height || 1), up = upOf(n), d = +e.style.getPropertyValue('--d') || 0;
      if (n.f) { if (f < .27) return {up, ref:n.id, pos:'b', e, d}; if (f > .73) { const k = !inA && n.o ? kids(n.id).filter(b => !nd.no.has(b.id)) : null; return !k ? {up, ref:n.id, pos:'a', e, d} : k[0] ? {up:n.id, ref:k[0].id, pos:'b', e, d:d + 1} : {up:n.id, pos:'i', e, d, inn:1}; } return {up:n.id, pos:'i', e, d, inn:1}; }
      if (!nd.b.f && f > .24 && f < .76) return {up, ref:n.id, pos:f < .5 ? 'b' : 'a', e, d, grp:n.id}; return {up, ref:n.id, pos:f < .5 ? 'b' : 'a', e, d};
    },
    shut:t => { const b = nbX(t.up); return upOf(b) ? !b.o : lrAt() !== b.id; },
    open(t) { const b = nbX(t.up); if (upOf(b)) b.o = 1; else LR.pk = b.id; buzz(); nd.ln.remove(); LR.h.A = LR.h.B = ''; lrDraw(); wide(); ndMark(); nd.gk0 = nd.key = '-'; pill(); },
    // 빈칸 끼우기: 펼친 폴더의 뒤는 그 안의 것 모두의 뒤다
    put(t) {
      if (t) { const ln = nd.ln, l = lrE(t.up ? 'lrB' : 'lrA').querySelector('.lrl'), q = id => l.querySelector(`.lri[data-nb="${id}"]`); ln.style.setProperty('--tin', Math.min(t.d, 4) * 9 + 'px'); let r = t.ref && q(t.ref); if (r && t.pos === 'b') r.before(ln); else if (r) { if (t.up) { const u = under(t.ref); let z; while ((z = r.nextElementSibling) && (z === ln || u.has(z.dataset.nb.replace('=', '')))) r = z; } if (r !== ln) r.after(ln); } else l.appendChild(ln); }
      pill();
    },
    end() { pill(); setTimeout(() => { if (nd || rd) return; LR.pk = ''; if (NDL.on()) { lrDraw(); lrGo(lrX(lrU(), lrGe(LR.bg === undefined ? 1 : LR.bg))); } }, calm() ? 0 : 420); }
  }; }
/* 이름이 가려져 있을 때 마우스를 올리면 이름이 뜬다 */
let lrN = null; function lrTip(e) { if (lrN) { const o = lrN; lrN = null; if (calm()) o.remove(); else an(o, [{opacity:1}, {opacity:0}], 120, {fill:'forwards'}).onfinish = () => o.remove(); } if (!e || TOUCH || rd || LR.dr || LR.fl) return; const a = !!e.closest('.lrA'), G = lrGe(); if (LR.x >= (a ? G.s[3] : G.s[2]) - 14) return; const n = document.createElement('div'), r = e.getBoundingClientRect(), S0 = shell.getBoundingClientRect(); n.className = 'lrn'; n.textContent = e.getAttribute('aria-label'); n.style.top = r.top - S0.top + r.height / 2 + 'px'; n.style.left = Math.max(side.getBoundingClientRect().left - S0.left + LR.x, r.left - S0.left + G.I) + 6 + 'px'; shell.appendChild(n); an(n, [{opacity:0, transform:'translate(-8px,-50%) scale(.9)'}, {opacity:1, transform:'translate(0,-50%)'}], 240, {easing:EZS}); lrN = n; }
side.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const i = e.target.closest('.lri'); if (i !== lrTip.e) { lrTip.e = i; lrTip(i); } }); side.addEventListener('pointerleave', () => { lrTip.e = null; lrTip(); }); side.addEventListener('scroll', () => { if (lrN) { lrTip.e = null; lrTip(); } }, true); side.addEventListener('pointerdown', () => lrTip(), true);
// 목록 전체에서 폴더를 펼칠 때도 안의 줄이 차례로 나온다
{ const f = fdOpen; fdOpen = (id, on) => { f(id, on); const k = on && $('lbody') && $('lbody').querySelector(`.nbk[data-in="${id}"]`); if (k) [...k.querySelectorAll('.row,.fde')].slice(0, 16).forEach((e, i) => an(e, [{opacity:0, transform:'translateX(-10px)'}, {opacity:1, transform:'none'}], 280, {delay:120 + i * 14, easing:EZO1, fill:'backwards'})); }; }
Object.assign(USA, {lrA:'폴더 레일 바깥', lrB:'폴더 레일 안쪽', nbOpen:'노트북 열기', nbBack:'폴더 목록으로'});
