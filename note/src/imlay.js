/* ---------- 이미지와 글의 관계 ---------- (HB 27-0101 "텍스트 앞, 뒤, 줄차지, 텍스트 옆 등 옵션 … 구글 독스에 있는 버전대로 벤치마킹해서")
   줄맞춤 · 텍스트 줄바꿈 · 텍스트 분리 · 텍스트 뒤 · 텍스트 앞. 앞의 둘은 예전부터 있던 것(al 'c' 와 'l' 'r')이고, 뒤의 셋은 g.lay 'b' 'k' 'f' 로 적는다
   · g.lay 는 al 이 'c' 일 때만 듣는다(imLay, block.js). 옛 판은 모르는 칸을 그대로 두고 가운데 그림으로 보인다
   · 자리는 g.ox(글 너비의 %)와 g.oy(그 줄에서 아래로 몇 글자, em). 뒤와 앞은 그 줄이 자리를 차지하지 않는다(높이 0)
   · 놓을 때마다 바로 위의 줄로 옮겨 붙인다(lyPut): 너비가 다른 기기에서 글이 다시 흘러도 곁에 있던 글을 따라간다
   · 챕터 카드와 뷰 모드에서는 보통 이미지처럼 제 줄에 나온다 */
Object.assign(ICON, {
  ly0:'<path d="M4 4.500H20M4 19.500H20M15.500 15.750H20"/><rect x="4" y="8.250" width="8" height="7.500" rx="1"/>', lyw:'<path d="M4 4.500H20M4 19.500H20M15.500 8.250H20M15.500 12H20M15.500 15.750H20"/><rect x="4" y="8.250" width="8" height="7.500" rx="1"/>',
  lyb:'<path d="M4 4.500H20M4 19.500H20"/><rect x="4" y="8.250" width="8" height="7.500" rx="1"/>', lyk:'<path d="M4 4.500H20M4 9.500H20M4 14.500H20M4 19.500H20"/><path d="M8 7V17M16 7V17"/>', lyf:'<path d="M4 4.500H20M4 19.500H20M4 9.500H4.500M4 14.500H4.500M19.500 9.500H20M19.500 14.500H20"/><rect x="7.750" y="8" width="8.500" height="8" rx="1"/>'});
const LYN = [['', 'ly0', '줄맞춤'], ['w', 'lyw', '텍스트 줄바꿈'], ['b', 'lyb', '텍스트 분리'], ['k', 'lyk', '텍스트 뒤'], ['f', 'lyf', '텍스트 앞']], lyOf = g => g.al === 'l' || g.al === 'r' ? 'w' : imLay(g), lyR = v => Math.round(v * 100) / 100;
const lyFig = id => { const e = lineEl(id); return e && e.querySelector('.im'); }, lyEm = f => parseFloat(getComputedStyle(f).fontSize) || 17;
// 지금 보이는 자리와 크기: 글 너비에 대한 %
const lyAt = f => { const E = ed.getBoundingClientRect(), r = f.getBoundingClientRect(), W = E.width || 1, w = Math.min(100, r.width / W * 100); return {w, ox:Math.max(0, Math.min(100 - w, (r.left - E.left) / W * 100)), top:r.top - E.top}; };
function lySet(m) {
  const l = imL(), f = l && lyFig(l.i); if (!f || lyOf(l.g) === m) return; const a = lyAt(f), w = typeof l.g.w === 'number' && l.g.al !== '2' ? l.g.w : Math.max(12, Math.round(a.w));
  if (m === 'w') { const v = a.ox + a.w / 2 > 56 ? 'r' : 'l', W = ed.clientWidth || 600; setG({al:v, pa:v, lay:'', w:typeof l.g.w === 'number' && l.g.w <= 60 ? l.g.w : Math.max(24, Math.min(45, Math.round(300 * gA(l.g) * gTall(l.g) / W * 100)))}); if (!wideEd()) toast('화면이 넓을 때\n글이 이미지 옆으로 흘러요'); return; }
  if (!m) { setG({al:'c', lay:'', ...(lyOf(l.g) === 'w' ? {w:'a'} : {})}); return; }
  setG({al:'c', lay:m, w, ox:lyR(Math.max(0, Math.min(a.ox + (a.w - w) / 2, 100 - w))), oy:0}); if (m !== 'b') toast(m === 'k' ? '이미지를 글 뒤에 두었어요\n끌어서 옮기세요' : '이미지를 글 앞에 두었어요\n끌어서 옮기세요', ['되돌리기', () => undo()]);
}
const lyMenu = r => { const l = imL(); if (!l) return; const on = lyOf(l.g), it = itemAt(L(), L().indexOf(l)) >= 0; menu(LYN.filter(x => x[0] !== 'w' || !it || on === 'w').map(([k, ic, n]) => [ic, n, () => lySet(k), '', on === k ? 'lyon' : '']), r); const m = $('menuWrap').querySelector('.lyon'); if (m) { m.insertAdjacentHTML('beforeend', I('check', 's')); m.setAttribute('aria-current', 'true'); } };
// 정렬 단추: 자유로이 놓는 셋에서는 그 자리로 옮긴다
function lyAlign(v) { const l = imL(), f = lyFig(l.i); if (!f) return; const w = lyAt(f).w; setG({ox:lyR(v === 'l' ? 0 : v === 'r' ? 100 - w : (100 - w) / 2)}); }
const lyAl = g => { const f = lyFig(S.im); if (!f) return ''; const {w, ox} = lyAt(f); return ox < .6 ? 'l' : Math.abs(ox + w - 100) < .6 ? 'r' : Math.abs(ox + w / 2 - 50) < .6 ? 'c' : ''; };
/* 글 뒤의 이미지는 글이 없는 자리를 눌러 고른다. 글자를 누르면 글이 먼저다 */
function lyHit(e) {
  if (S.view || S.sheet || !e.target.closest || !e.target.closest('#ed') || e.target.closest('.ximg,.tts,a') || ed.classList.contains('cv')) return ''; const s = window.getSelection(); if (s && !s.isCollapsed) return ''; const x = e.clientX, y = e.clientY;
  const q = [...ed.querySelectorAll('.gxk:not(.fd) .ph')].reverse().find(p => { const r = p.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }); if (!q) return ''; const le = e.target.closest('.l');
  if (le) { const R = document.createRange(); R.selectNodeContents(le); if ((le.textContent || '').trim() && [...R.getClientRects()].some(r => r.width > 1 && x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 2 && y <= r.bottom + 2)) return ''; } return q.closest('.l').dataset.i;
}
/* 끌어서 놓기. 뒤와 앞은 어디든, 분리는 옆으로 자유롭고 위아래로는 줄과 줄 사이 */
const lyTops = id => { const E = ed.getBoundingClientRect().top; return [...ed.children].map((e, k) => ({e, k, r:e.getBoundingClientRect()})).filter(({e}) => e.dataset.i !== id && !/\b(f[ds]|gxk|gxf|p2)\b/.test(e.className)).map(({e, k, r}) => ({i:e.dataset.i, k, t:r.top - E, h:r.height})); };
function lyPut(id, ox, top) {
  const a = lyTops(id), at = a.filter(x => x.t <= top + 1).pop() || a[0]; push(); const o = cl(L()), k = o.findIndex(l => l.i === id), [x] = o.splice(k, 1), to = at ? o.findIndex(l => l.i === at.i) : k; x.g = {...x.g, ox:lyR(ox), oy:0}; o.splice(to < 0 ? k : to, 0, x); vr().ls = o; patch();
  const f = lyFig(id); if (f) { const d = lyR((top - (f.getBoundingClientRect().top - ed.getBoundingClientRect().top)) / lyEm(f)); if (d) { vr().ls = L().map(l => l.i === id ? {...l, g:{...l.g, oy:d}} : l); patch(); } } after(); picBar();
}
function lyPutB(id, ox, to) { const ls = L(), k = ls.findIndex(l => l.i === id); push(); const o = cl(ls), [x] = o.splice(k, 1); x.g = {...x.g, ox:lyR(ox)}; o.splice(to > k ? to - 1 : to, 0, x); vr().ls = o; patch(); after(); picBar(); }
{
  let d = null; const H = e => !S.view && !S.sheet && !p2k && e.target.closest && !e.target.closest('.rz') && e.target.closest('#ed:not(.cv) .ximg:is(.gxb,.gxk,.gxf) .im');
  const off = () => { const q = d; d = null; if (!q) return null; ipMark(null); q.f.style.transform = ''; q.f.classList.remove('lym'); return q; };
  document.addEventListener('pointerdown', e => { const f = H(e); if (!f || e.button > 0 || !e.isPrimary) return; const l = f.closest('.l'); if (e.pointerType !== 'mouse' && !l.classList.contains('on')) return; if (e.pointerType === 'pen' && dwOf(L().find(x => x.i === l.dataset.i))) return; e.preventDefault(); const a = lyAt(f); d = {id:l.dataset.i, f, b:l.classList.contains('gxb'), p:e.pointerId, x:e.clientX, y:e.clientY, s:main.scrollTop, a}; try { f.setPointerCapture(e.pointerId); } catch (_) {} }, true);
  // 고른 이미지 위의 손가락은 옮기는 손짓이다: 줄의 길게 누르기 · 화면 넘기기가 함께 듣지 않게
  window.addEventListener('touchstart', e => { const f = H(e); if (f && e.touches.length === 1 && f.closest('.l').classList.contains('on')) e.stopPropagation(); }, {capture:true, passive:true});
  document.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.p) return; const W = ed.getBoundingClientRect().width || 1; if (!d.on) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return; d.on = 1; S.im = d.id; deco(); $('imb').hidden = true; d.f.classList.add('lym'); }
    const m = main.getBoundingClientRect(); if (e.clientY > m.bottom - 46) main.scrollTop += 8; else if (e.clientY < m.top + 76) main.scrollTop -= 8;
    d.ox = Math.max(0, Math.min(100 - d.a.w, d.a.ox + (e.clientX - d.x) / W * 100)); if (Math.abs(d.ox + d.a.w / 2 - 50) < 1.2) d.ox = 50 - d.a.w / 2; const dy = e.clientY - d.y + main.scrollTop - d.s; d.top = Math.max(0, d.a.top + dy); d.f.style.transform = `translate(${(d.ox - d.a.ox) / 100 * W}px,${d.top - d.a.top}px)`;
    if (d.b) { const E = ed.getBoundingClientRect().top, k0 = L().findIndex(l => l.i === d.id), own = d.f.closest('.l').getBoundingClientRect(), y = e.clientY; d.to = k0; if (y < own.top || y > own.bottom) { const a = lyTops(d.id); let z = a.find(q => y < E + q.t + q.h / 2), ty; if (z) { d.to = z.k; ty = E + z.t; } else { d.to = L().length; z = a[a.length - 1]; ty = z ? E + z.t + z.h : own.bottom; } if (d.to === k0 + 1) d.to = k0; if (d.to !== k0) { ipMark({y:ty}); return; } } ipMark(null); }
  });
  document.addEventListener('pointerup', e => { if (!d || e.pointerId !== d.p) return; const q = off(); if (!q.on) return; swEnd = Date.now(); if (q.b) lyPutB(q.id, q.ox, q.to); else lyPut(q.id, q.ox, q.top); });
  document.addEventListener('pointercancel', e => { if (d && e.pointerId === d.p) { off(); picBar(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && d && d.on) { e.stopImmediatePropagation(); e.preventDefault(); off(); swEnd = Date.now(); picBar(); } }, true);
}
/* 이미지를 놓으면 글이 제자리로 훌쩍 뛰지 않고 부드럽게 비켜 준다(HB 27-0102): 바뀌기 전과 뒤의 줄 자리를 견주어 그 차이만큼 미끄러지게 */
function edFlip(f) {
  if (calm() || !ed.animate) { f(); return; } const M = main.getBoundingClientRect(), onV = r => r.bottom > M.top - 60 && r.top < M.bottom + 60, a = new Map([...ed.children].filter(e => !e.classList.contains('fd')).map(e => [e.dataset.i, e.getBoundingClientRect()])); f();
  [...ed.children].forEach(e => { const o = a.get(e.dataset.i); if (!o || e.classList.contains('fd')) return; const r = e.getBoundingClientRect(), dx = o.left - r.left, dy = o.top - r.top; if ((Math.abs(dy) > .5 || Math.abs(dx) > .5) && (onV(r) || onV(o))) an(e, [{transform:`translate(${dx}px,${dy}px)`}, {transform:'none'}], 320, {easing:'cubic-bezier(.22,.8,.24,1)'}); });
}
{ const a = lyPut, b = lyPutB, c = pairUp; lyPut = (...x) => edFlip(() => a(...x)); lyPutB = (...x) => edFlip(() => b(...x)); pairUp = (...x) => edFlip(() => c(...x)); }
// 뒤와 앞의 이미지가 글보다 아래로 내려가 있으면 그만큼 종이를 늘린다
function lyFit() { const a = ed.classList.contains('cv') ? [] : [...ed.querySelectorAll(':is(.gxk,.gxf):not(.fd) .im')]; if (!a.length) { if (ed._ly) { ed._ly = 0; ed.style.minHeight = ''; } return; } const E = ed.getBoundingClientRect().top; ed._ly = 1; ed.style.minHeight = Math.ceil(Math.max(30, ...a.map(f => f.getBoundingClientRect().bottom - E + 8))) + 'px'; }
{ const f = deco; deco = (...a) => { f(...a); lyFit(); }; }
Object.assign(ACT, {lyM(e) { lyMenu(e.getBoundingClientRect()); }}); Object.assign(USA, {lyM:'이미지와 글의 배치'});
