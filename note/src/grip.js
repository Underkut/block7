/* ---------- 세로줄 손잡이 하나로 ---------- (HB 12/31 "한 세로줄에 핸들이 3가지나 위치와 느낌이 다르게 존재해서 별로야", "근처에 마우스 호버 하면 핸들도 나오지만 함께 반투명 삼각형 버튼이 좌우로 … 기점이 되는 지점으로 스냅")
   마우스가 있는 컴퓨터에서만. 끌 수 있는 줄은 넷: 폴더 줄(lane.js 의 .lrg) · 목록과 목차의 가장자리(keep.js 의 .cwg) · 창 사이(desk.js 의 .dvd). 잡고 끄는 일은 모두 그대로이고, 보이는 손잡이는 여기의 하나뿐이다
   · 줄 가까이(24px) 오면 그 줄 위에 손잡이가 뜨고, 양옆의 삼각형은 다음 기점으로 한 칸. 갈 곳이 없는 쪽은 나오지 않는다
   · 폴더 목록 전체일 때는 줄이 목록의 가장자리에 가 있는 것이므로 그 자리에 손잡이 하나: 끌면 목록의 너비, 왼쪽 삼각형은 폴더 줄을 연다(누른 채 끌어도 따라온다)
   · 손잡이는 줄 가까이(24px) 어디든 마우스가 오면 곧바로 그 높이에 선다(HB 27-0102 "호버하자마자 그 자리에", 줄 끝에서는 안쪽으로 비킴). 손가락 화면의 손잡이는 전처럼 줄마다 있다
   · 흔들리지 않게: 선 자리(grY)는 마우스가 GRD 넘게 벗어날 때만 마우스 높이로 옮기고, 보이는 자리(grYs)는 매 그림마다 그쪽으로 조금씩 미끄러진다(줄의 자리 쪽은 그대로 따라가 끌 때 늦지 않음)
   · 삼각형은 둥근 판 · 테두리 없이 끝이 살짝 둥근 삼각형 하나(clip-path, 72 × 96), 반투명하게 뒤가 흐려 비친다(backdrop-filter). 누르는 자리(80 × 120)는 그보다 넓다 */
const GPW = {l:[230, 300, 380, 460], r:[200, 260, 320, 420]}, GRD = 56, grp0 = document.createElement('div'); let GR = null, grT = 0, grM = null, grF = 0, grY = null, grYs = null;
grp0.id = 'grip'; grp0.innerHTML = `<i></i>${[-1, 1].map(d => `<button class="gpt" data-d="${d}" tabindex="-1" aria-label=""><span aria-hidden="true"></span></button>`).join('')}`; app.append(grp0);
const grOn = () => matchMedia('(hover:hover)').matches && lay() !== 'one' && !S.view && !S.sheet && !$('menuWrap').firstChild, grLane = () => LR.on > 0 && S.side && !app.classList.contains('peekL');
// 지금 있는 줄들. v 세로줄 · x 줄의 자리 · a ~ z 줄이 뻗은 곳 · c 손잡이의 높이
function grLs() {
  const A = app.getBoundingClientRect(), H = shell.getBoundingClientRect(), o = [], mid = (H.top + H.bottom) / 2, box = e => e && e.offsetWidth ? e.getBoundingClientRect() : null, w = grLane() && !LR.full && box(lrE('lrw'));
  if (w) o.push({k:'lane', v:1, x:w.left + LR.x, a:w.top, z:w.bottom, c:mid}); ['l', 'r'].forEach(k => { const r = box(shell.querySelector('.cwg.' + k)); if (r) o.push({k, v:1, x:r.left + r.width / 2, a:H.top, z:H.bottom, c:mid}); });
  if (S.wm) $('dvs').querySelectorAll('.dvd').forEach(e => { const r = e.getBoundingClientRect(), v = e.classList.contains('h'); o.push(v ? {k:'d' + e.dataset.i, v, x:r.left + r.width / 2, a:r.top, z:r.bottom, c:(r.top + r.bottom) / 2} : {k:'d' + e.dataset.i, v, x:r.top + r.height / 2, a:r.left, z:r.right, c:(r.left + r.right) / 2}); });
  return o.map(q => ({...q, X:(q.v ? q.x : q.c) - A.left, Y:(q.v ? q.c : q.x) - A.top}));
}
const grNear = (x, y) => grLs().map(q => ({q, d:Math.abs((q.v ? x : y) - q.x), i:(q.v ? y : x) >= q.a && (q.v ? y : x) <= q.z})).filter(r => r.i && r.d <= 24).sort((a, b) => a.d - b.d).map(r => r.q)[0];
/* 다음 기점: {say 이름, go 가기}. 없으면 null */
const GRF = [.25, 1 / 3, .5, 2 / 3, .75];
function grTo(k, d) {
  if (k === 'lane' || k === 'l' && grLane() && LR.full) return k === 'l' && d > 0 || lrNext(d) === undefined ? null : {say:d < 0 ? '폴더 쪽을 좁게' : '폴더 쪽을 넓게', lane:1, go() { lrStep(d); }};
  if (k === 'l' || k === 'r') { if (app.classList.contains('peekL')) return null; const w = (k === 'l' ? side : rail).offsetWidth, s = d * (k === 'l' ? 1 : -1), m = Math.max(CWM[k][0], cwMax(k)), L0 = [...new Set(GPW[k].concat(m).map(v => Math.min(v, m)))], to = s > 0 ? L0.find(v => v > w + 4) : L0.reverse().find(v => v < w - 4); return to ? {say:s > 0 ? '넓게' : '좁게', go() { S.cw[cwK(k)] = to; cwPut(); save(); setTimeout(() => { window.dispatchEvent(new Event('resize')); deco(); renderOl(); }, calm() ? 0 : 420); }} : null; }
  const q = (dk.dv || [])[+k.slice(1)]; if (!q || !S.wm) return null; const b = dvB(q), now = b.base + b.a, ok = v => v >= b.base + b.lo - .001 && v <= b.base + b.hi + .001, to = (d > 0 ? GRF : [...GRF].reverse()).find(v => d * (v - now) > .012 && ok(v)); return to ? {say:`${to === .5 ? '가운데' : to < .5 ? to < .3 ? '4분의 1' : '3분의 1' : to > .7 ? '4분의 3' : '3분의 2'} 자리로`, go() { grRun(+k.slice(1), to); }} : null;
}
// 창 사이: 끌 때와 같은 길로 조금씩
let grA = 0; function grRun(i, to) { cancelAnimationFrame(grA); const q = dk.dv[i], b = dvB(q), t0 = performance.now(), f = ts => { const t = calm() ? 1 : Math.min(1, Math.max(0, (ts - t0) / 360)), e = 1 - (1 - t) ** 3, n = S.wm && dk.dv[i]; if (!n || n.len !== q.len) return; dvPut(n, b.a + (to - b.base - b.a) * e); if (t < 1) grA = requestAnimationFrame(f); else { window.dispatchEvent(new Event('resize')); save(); } }; f(t0); }
/* 보이기 */
const grHeld = () => LR.dr && LR.dr.m ? 'lane' : shell.classList.contains('rzing') ? GR : desk.classList.contains('drag') ? GR : '';
function grDraw() {
  grF = 0; if (!GR) return; const h = grHeld(); if (h) GR = h; const q = grLs().find(q => q.k === GR) || GR === 'lane' && grLs().find(q => q.k === 'l'); if (!q || !h && !grOn()) { grHide(); return; } GR = q.k; let X = q.X, Y = q.Y; if (grY != null) { const A = app.getBoundingClientRect(), P = Math.min(80, (q.z - q.a) / 2), c = Math.max(q.a + P, Math.min(q.z - P, grY)); grYs = grYs == null || calm() || Math.abs(c - grYs) < .5 ? c : grYs + (c - grYs) * .2; if (q.v) Y = grYs - A.top; else X = grYs - A.left; } else grYs = null; grp0.style.transform = `translate(${X}px,${Y}px)`; grp0.className = `on${q.v ? '' : ' hz'}${h ? ' held' : ''}`;
  grp0.querySelectorAll('.gpt').forEach(b => { const t = h ? null : grTo(GR, +b.dataset.d); b.classList.toggle('no', !t); if (t) { if (b.getAttribute('aria-label') !== t.say) b.setAttribute('aria-label', t.say); b.dataset.k = t.lane ? 'lane' : GR; } }); grF = requestAnimationFrame(grDraw);
}
function grHide() { clearTimeout(grT); grT = 0; GR = null; grY = null; grYs = null; grp0.className = ''; }
const grOver = () => { const t = grM && document.elementFromPoint(...grM); return !!(t && t.closest && t.closest('#grip')); };
document.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return; grM = [e.clientX, e.clientY]; if (grHeld() || e.buttons) return; if (e.target.closest && e.target.closest('#grip')) { clearTimeout(grT); grT = 0; return; }
  const q = grOn() && !(e.target.closest && e.target.closest('#gpw,#near,.hbs,.cps,#mff,.wh')) ? grNear(...grM) : null;
  if (q) { clearTimeout(grT); grT = 0; const m = q.v ? grM[1] : grM[0]; if (q.k !== GR || grY == null) { GR = q.k; grY = m; grYs = null; } else if (Math.abs(m - grY) > GRD) grY = m; if (!grF) grDraw(); return; }
  if (!GR || grT) return; grT = setTimeout(() => { grT = 0; if (grOver()) return; const n = grOn() && grM ? grNear(...grM) : null; if (!n) grHide(); }, 220); }, {passive:true});
document.documentElement.addEventListener('mouseleave', () => { if (!grHeld()) grHide(); });
// 폴더 줄의 삼각형은 lane.js 가 누름부터 받는다(그대로 끌 수 있게)
grp0.addEventListener('mousedown', e => e.preventDefault()); grp0.addEventListener('click', e => { const b = e.target.closest('.gpt'), k = b && b.dataset.k; if (!b || k === 'lane') return; const t = grTo(k, +b.dataset.d); if (t) { t.go(); usAdd('page', 'grS', USA.grS); } });
Object.assign(USA, {grS:'세로줄 기점으로'});
