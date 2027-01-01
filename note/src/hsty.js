/* ---------- 제목 크기와 문단 서식 단추 끌기 (HB 27-0102) ----------
   · 제목 1 · 2 · 3 을 더 크게, 단계마다 차이가 나게. 처음 세트(설교 · 예배 멘트 · 원어 · 메모)에서 옛 처음 값 그대로인 것만 한 번 바꾼다(손으로 고친 값은 그대로). 바꾼 세트에는 hv:2
   · 도구 줄의 문단 서식 단추(H1 · Aa)를 누른 채 위아래로 끌면 메뉴를 열지 않고 제목 1 ~ 5 와 본문을 고른다. 위로 갈수록 큰 제목.
     누른 자리 옆에 붙박인 판(손가락을 따라가지 않는다)에 지금 고른 단계와, 그 줄의 글을 바뀔 크기 그대로 보여 준다. 처음 모양도 옅게 함께 있어 견줄 수 있다. 톡은 전처럼 메뉴 */
const HZ_OLD = {'y-ser':{t:29, 1:23, 2:20, 3:17}, 'y-ment':{t:28, 1:24, 2:19, 3:18}, 'y-dic':{t:26, 1:21, 2:17, 3:16}, 'y-etc':{t:25, 1:20, 2:18, 3:16}};
const HZ_NEW = {'y-ser':{t:34, 1:30, 2:25, 3:21}, 'y-ment':{t:34, 1:30, 2:25, 3:21}, 'y-dic':{t:31, 1:27, 2:22, 3:19}, 'y-etc':{t:32, 1:28, 2:23, 3:19}};
function hzUp() {
  let c = 0; (S.sets || []).forEach(t => { const o = HZ_OLD[t.id], w = HZ_NEW[t.id]; if (!o || t.hv >= 2 || !t.st) return; Object.keys(o).forEach(k => { if (t.st[k] && t.st[k].z === o[k]) { t.st[k].z = w[k]; c = 1; } }); t.hv = 2; c = 1; });
  if (c) { if (S.view) vFit(); else { deco(); renderOl(); } save(); }
}
{ const f = prefUi; prefUi = (...a) => { const r = f(...a); hzUp(); return r; }; }
setTimeout(hzUp, 0);

const HL = ['1', '2', '3', '4', '5', 'p'];   // 위에서 아래로. 위로 끌수록 큰 제목
let hdd = null;
const hdBtn = t => t.closest && t.closest('.stb,#near [data-act="tpG"][data-v="s"]');
function hdLine() { const s = S.edit ? sel() : S.last || {a:[0, 0]}, l = L()[s.a[0]]; return l && !atom(l) ? l : null; }
function hdDraw() {
  const d = hdd, n = nt(), l = d.l, t = esc(short((l.t || '').trim() || '가나다 글', 18));
  d.p.innerHTML = `<div class="hdl">${HL.map(k => `<i class="${k === d.k ? 'on' : ''}${k === d.k0 ? ' was' : ''}">${k === 'p' ? '본문' : 'H' + k}</i>`).join('')}</div><div class="hdv"><small>${STN[d.k]}</small><div style="${styCss(d.k, n, 44)}">${t}</div></div>${d.k !== d.k0 ? `<div class="hdv hd0"><small>지금 ${STN[d.k0]}</small><div style="${styCss(d.k0, n, 44)}">${t}</div></div>` : ''}`;
}
function hdGo() {
  const d = hdd, l = hdLine(); if (!l) { toast('글이 있는 줄에\n커서를 두세요'); hdd = null; return; } d.l = l; d.k0 = styK(l) === 't' ? '1' : styK(l); d.k = d.k0; d.m = 1; buzz();
  const A = app.getBoundingClientRect(), p = d.p = document.createElement('div'); p.className = 'hdp'; app.appendChild(p); hdDraw(); const w = p.offsetWidth || 240, h = p.offsetHeight || 160, left = d.x - A.left - w - 34 >= 8 ? d.x - A.left - w - 34 : Math.min((A.width || 390) - w - 8, d.x - A.left + 34);
  p.style.left = Math.max(8, left) + 'px'; p.style.top = Math.max(8, Math.min((A.height || 700) - h - 8, d.y - A.top - h / 2)) + 'px'; an(p, [{opacity:0, transform:'scale(.94)'}, {opacity:1, transform:'none'}], 180);
}
function hdMove(x, y) {
  const d = hdd; if (!d) return; const dy = y - d.y; if (!d.m) { if (Math.abs(dy) < 8 || Math.abs(x - d.x) > Math.abs(dy)) return; hdGo(); if (!hdd) return; }
  const i = Math.max(0, Math.min(HL.length - 1, HL.indexOf(d.k0) + Math.round(dy / 30))), k = HL[i]; if (k === d.k) return; d.k = k; buzz(); hdDraw();
}
function hdEnd(no) {
  const d = hdd; if (!d) return; hdd = null; if (!d.m) return; swEnd = Date.now(); const p = d.p; an(p, [{opacity:1}, {opacity:0}], 160, {fill:'forwards'}).onfinish = () => p.remove();
  if (!no && d.k !== d.k0) { runSty(d.k); toast(`${STN[d.k]}(으)로 바꿨어요`, ['되돌리기', () => { undo(); renderOl(); }]); }
}
pane.addEventListener('pointerdown', e => { const b = hdBtn(e.target); if (!b || e.button > 0 || !S.edit) return; hdd = {b, x:e.clientX, y:e.clientY}; try { b.setPointerCapture(e.pointerId); } catch (_) {} });
document.addEventListener('pointermove', e => { if (hdd) hdMove(e.clientX, e.clientY); }); document.addEventListener('pointerup', () => hdEnd()); document.addEventListener('pointercancel', () => hdEnd(1));
pane.addEventListener('touchmove', e => { if (hdd && hdd.m && e.cancelable) e.preventDefault(); }, {passive:false});
