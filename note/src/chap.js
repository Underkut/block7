/* ---------- 챕터 다루기 (HB 12/29 피드백 다섯) ----------
   1 꺾쇠는 평소에 숨고, 손으로 스크롤하는 동안과 마우스가 그 줄에 올 때 디졸브로 나온다. 접힌 제목의 꺾쇠는 늘 보인다(안 그러면 접힌 줄을 모른다)
   2 접은 제목 아래에는 첫 줄 · n줄에 이어 하위 제목들이 보인다(.fs). 누르면 거기까지 펴진다
   3 제목은 하위까지 한 묶음으로 끌어 옮긴다. 목차의 줄이나 본문의 꺾쇠 자리(숨어 있어도)를 잡는다. 손가락은 0.28초 누른 뒤, 마우스는 바로
   4 목차는 글을 쓰기 시작하거나 글 쪽을 한 번 누르면 스르르 들어가고, 머리는 늘 도구 줄 아래에 온다
   5 카드로 볼 때 카드마다 오른쪽 위에 복사 단추. 마우스가 올라온 카드, 손가락은 스크롤하는 동안과 쓰는 카드. 제목 1까지 함께 담고 나만 보는 줄은 뺀다
   여기 이름들은 app.js 가 먼저 부를 수 있어 모두 var 와 function 이다 */
var CM = null, cpR = 0, cpL = null, cpM = null, scnT = null, scnI = 0, chTake = null;

/* 1. 손으로 스크롤하는 동안만. 노트를 열거나 글을 쓰다 화면이 저절로 움직인 것은 세지 않는다 */
function scnOn(e) { scnT = scnT || new Map(); if (!e.classList.contains('scn')) e.classList.add('scn'); clearTimeout(scnT.get(e)); scnT.set(e, setTimeout(() => e.classList.remove('scn'), 2000)); }
['wheel', 'touchmove'].forEach(k => document.addEventListener(k, () => { scnI = Date.now(); }, {passive:true, capture:true}));
document.addEventListener('pointermove', e => { if (e.buttons && !CM) scnI = Date.now(); }, {passive:true}); document.addEventListener('keydown', e => { if (!S.edit && /^(Arrow|Page|Home|End| )/.test(e.key)) scnI = Date.now(); }, true);
document.addEventListener('scroll', e => { const t = e.target; if (t !== main && !(t.classList && t.classList.contains('pv'))) return; if (t.classList.contains('scn') || Date.now() - scnI < 400) scnOn(t); if (cpM) cpSoon(); }, {passive:true, capture:true});
{ let y = 0; main.addEventListener('touchstart', e => { y = e.touches[0].clientY; }, {passive:true}); main.addEventListener('touchmove', e => { if (!(g && g.on) && !CM && Math.abs(e.touches[0].clientY - y) > 8) scnOn(main); }, {passive:true}); }   // 짧아서 안 움직이는 노트도 쓸면 나온다

/* 2. 접힌 제목 아래의 하위 제목: 그 위의 접힌 것들과 자기를 함께 편다. 누른 줄은 보던 높이에 그대로 */
function openSub(id) {
  const F = S.fold[S.id + S.v] || {}, ls = L(), hs = heads(ls), k = hs.findIndex(h => h.l.i === id), e = lineEl(id); if (k < 0 || !e) return; const y0 = e.getBoundingClientRect().top;
  foldMove(id, false, () => { hs.forEach((h, j) => { if (h.i <= hs[k].i && chEnd(hs, j, ls.length) > hs[k].i) delete F[h.l.i]; }); deco(); main.scrollTop += e.getBoundingClientRect().top - y0; }); renderOl(); save();
}

/* 3. 묶음으로 옮기기 */
const chBlk = (ls, id) => { const hs = heads(ls), k = hs.findIndex(h => h.l.i === id); return k < 0 ? null : {hs, k, a:hs[k].i, z:chEnd(hs, k, ls.length), d:hs[k].d}; };
// 놓을 수 있는 자리(그 줄 앞): 같은 단계나 더 큰 제목의 앞, 그리고 맨 끝. 하위 제목이 남의 묶음 가운데를 갈라놓거나 첫 제목 1보다 앞으로 나가지 않는다
const chGaps = (ls, id) => { const b = chBlk(ls, id); return b ? [...b.hs.filter((h, j) => h.d <= b.d && (h.i <= b.a || h.i >= b.z) && !(j === 0 && h.d < b.d)).map(h => h.i), ls.length] : []; };
function chMove(id, to) {   // to: 그 앞에 놓을 제목의 이름표, 맨 끝은 ''
  if (S.edit && comp) readDom(); const ls = L(), b = chBlk(ls, id); if (!b) return false; const p = to ? ls.findIndex(l => l.i === to) : ls.length; if (p >= b.a && p <= b.z || !chGaps(ls, id).includes(p)) return false;
  const s = S.edit ? sel() : null, at0 = s && ls[s.a[0]] && [ls[s.a[0]].i, s.a[1]]; push(); const o = cl(L()), mv = o.splice(b.a, b.z - b.a); o.splice(p > b.a ? p - mv.length : p, 0, ...mv);
  foldMove('~', false, () => { vr().ls = o; patch(); }); if (at0 && !TC) { const i = o.findIndex(l => l.i === at0[0]); if (i >= 0) setSel([i, at0[1]]); } after(); renderOl();
  toast(`‘${short(mv[0].t.trim(), 16)}’\n${mv.some((l, k) => k && isHead(l)) ? '하위 제목까지 옮겼어요' : '옮겼어요'}`, ['되돌리기', () => { foldMove('~', false, () => undo()); renderOl(); }]); return true;
}
{
  const same = (p, b) => p >= b.a && p <= b.z, row = e => e.target.closest('#ol .olr[data-h]'), scr = () => lay() === 'three' ? rail : $('ol').querySelector('.olb');
  // 목차: 묶음이 손을 따라오고 나머지가 비켜 준다
  function olGo() {
    const ls = L(), b = chBlk(ls, CM.id); CM.b = b; CM.ls = ls; CM.g = chGaps(ls, CM.id); CM.B = $('ol').querySelector('.olb'); CM.r = [...CM.B.querySelectorAll('.olr')].map(r => ({r, i:ls.findIndex(l => l.i === (r.dataset.h || r.querySelector('.oln').dataset.l)), y:r.offsetTop, h:r.offsetHeight})); CM.m = CM.r.filter(x => x.i >= b.a && x.i < b.z); CM.H = CM.m.reduce((n, x) => n + x.h, 0); CM.s0 = scr().scrollTop;
    CM.B.classList.add('chdg'); CM.m.forEach((x, k) => x.r.classList.add('chu', ...(k ? [] : ['chu0']), ...(k === CM.m.length - 1 ? ['chu9'] : []))); CM.p = b.a; olPut();
  }
  function olPut() {
    const b = CM.b, dy = CM.cy - CM.y + scr().scrollTop - CM.s0, cur = CM.m[0].y + dy, L0 = CM.r[CM.r.length - 1], top = p => { const x = CM.r.find(x => x.i >= p); return x ? x.y : L0.y + L0.h; }; let best = b.a, m = 1e9; CM.g.forEach(p => { const v = Math.abs(cur - (p <= b.a ? top(p) : top(p) - CM.H)); if (v < m) { m = v; best = p; } });
    CM.m.forEach(x => { x.r.style.transform = `translateY(${dy}px)`; }); if (best === CM.p && CM.dn) return; if (CM.dn) buzz(); CM.dn = 1; CM.p = best; CM.r.forEach(x => { if (CM.m.includes(x)) return; const v = best < b.a && x.i >= best && x.i < b.a ? CM.H : best > b.z && x.i >= b.z && x.i < best ? -CM.H : 0; x.r.style.transform = v ? `translateY(${v}px)` : ''; });
  }
  // 본문: 제목 이름표가 손을 따라오고, 놓일 자리에 줄이 선다
  function edGo() {
    const ls = L(), b = chBlk(ls, CM.id); [...ed.children].forEach((e, i) => { if (i >= b.a && i < b.z) e.classList.add('chmv'); }); const G = CM.gh = document.createElement('div'); G.className = 'chgh'; G.innerHTML = `<b>${esc(ls[b.a].t.trim())}</b><small></small>`; app.appendChild(G); const K = CM.mk = document.createElement('div'); K.className = 'chmk'; $('paper').appendChild(K); app.classList.add('chdr'); edPut(); an(G, [{opacity:0, transform:'scale(.94)'}, {opacity:1, transform:'none'}], 200);
  }
  function edPut() {
    const ls = L(); if (CM.ls !== ls) { CM.ls = ls; CM.b = chBlk(ls, CM.id); if (!CM.b) { end(1); return; } CM.g = chGaps(ls, CM.id); } const b = CM.b, k = [...ed.children], vis = k.filter(e => !e.classList.contains('fd')), z = vis[vis.length - 1].getBoundingClientRect().bottom, P = $('paper').getBoundingClientRect(), A = app.getBoundingClientRect(); let best = b.a, by = 0, m = 1e9;
    CM.g.forEach(p => { const y = p < ls.length && k[p] ? k[p].getBoundingClientRect().top : z, v = Math.abs(CM.cy - y); if (v < m) { m = v; best = p; by = y; } }); const no = same(best, b); if (best !== CM.p && CM.p !== undefined) buzz(); CM.p = best;
    CM.mk.classList.toggle('on', !no); if (!no) CM.mk.style.top = by - P.top - (ed.classList.contains('cv') && best && best < ls.length ? 7.5 : 1) + 'px';
    let t = '제자리'; if (!no) { const h = b.hs.find(h => h.i === best); if (h && h.d === b.d) t = `‘${short(h.l.t.trim(), 14)}’ 앞으로`; else { const u = b.hs.filter(h => h.i < best && h.d < b.d && !(h.i >= b.a && h.i < b.z)).pop(); t = u ? `‘${short(u.l.t.trim(), 14)}’ 안 맨 끝으로` : '맨 끝으로'; } } const s = CM.gh.querySelector('small'); if (s.textContent !== t) s.textContent = t;
    const w = CM.gh.offsetWidth || 200, x = Math.max(8, Math.min((A.width || 390) - w - 8, CM.cx - A.left + (CM.tc ? -30 : 14))); CM.gh.style.left = x + 'px'; CM.gh.style.top = CM.cy - A.top - (CM.tc ? 74 : 22) + 'px';
    const M = main.getBoundingClientRect(), [t0, l0] = barLim(pane.getBoundingClientRect()), v = CM.cy < Math.max(M.top, t0) + 46 ? -1 : CM.cy > Math.min(M.bottom, l0) - 60 ? 1 : 0; if (v !== (CM.v || 0)) { CM.v = v; clearInterval(CM.si); if (v) CM.si = setInterval(() => { if (!CM || !CM.on) return; const a = main.scrollTop; main.scrollTop += v * 9; if (main.scrollTop !== a) edPut(); }, 16); }
  }
  function go() { if (!CM || CM.on) return; if (!chBlk(L(), CM.id) || chGaps(L(), CM.id).length < 2) { CM = null; return; } if (TC) tcOff(); CM.on = 1; if (CM.tc) hold(); gEnd(); selOff(); CM.ol ? olGo() : edGo(); }
  function end(no) {
    const q = CM; if (!q) return; CM = null; clearTimeout(q.t); clearInterval(q.si); edge(); if (!q.on) { if (q.wt) renderOl(); return; } swEnd = Date.now(); unhold(); const ls = L(), b = chBlk(ls, q.id), ok = !no && b && q.ls === ls && !same(q.p, b), to = ok ? q.p < ls.length ? ls[q.p].i : '' : '';
    if (!q.ol) { app.classList.remove('chdr'); [...ed.children].forEach(e => e.classList.remove('chmv')); q.mk.remove(); const G = q.gh; an(G, [{opacity:1}, {opacity:0}], 200, {fill:'forwards'}).onfinish = () => G.remove(); if (ok) chMove(q.id, to); return; }
    const k = r => r.dataset.h || r.querySelector('.oln').dataset.l, was = new Map(q.r.map(x => [k(x.r), x.r.getBoundingClientRect().top])); if (!ok || !chMove(q.id, to)) renderOl(); $('ol').querySelectorAll('.olr').forEach(r => { const o = was.get(k(r)), d = o === undefined ? 0 : o - r.getBoundingClientRect().top; if (Math.abs(d) > .5) an(r, [{transform:`translateY(${d}px)`}, {transform:'none'}], 260); });
  }
  // 손짓을 이어받는 길(app.js): 읽는 화면에서 제목 줄을 꾹 눌러(0.43초) 메뉴가 뜬 뒤 위아래로 끌면 여기로 넘어온다. 어느 단계의 제목이든, 접지 않아도 하위까지 한 묶음(HB 27-0102)
  chTake = (id, x, y) => { if (CM || !chBlk(L(), id)) return false; CM = {id, ol:false, id0:'*', x, y, cx:x, cy:y, tc:true, sid:S.id + S.v}; go(); return !!(CM && CM.on); };
  const mine = e => CM && (CM.id0 === '*' || e.pointerId === CM.id0);
  document.addEventListener('pointerdown', e => { if (CM) { if (CM.id0 !== e.pointerId && CM.id0 !== '*') end(1); return; } if (e.button > 0 || S.view || S.sheet || $('menuWrap').firstChild || !e.target.closest) return; const r = row(e), h0 = r ? !e.target.closest('.ib') && r : chHit(e), hm = !h0 && !S.edit && e.pointerType === 'mouse' && e.target.closest('#ed .l.ch:not([data-b])'), h = h0 || hm; if (!h || heads(L()).length < 2) return; CM = {id:r ? r.dataset.h : h.dataset.i, ol:!!r, id0:e.pointerId, x:e.clientX, y:e.clientY, cx:e.clientX, cy:e.clientY, tc:e.pointerType !== 'mouse', hm:!!hm, sid:S.id + S.v}; if (CM.tc || CM.hm) CM.t = setTimeout(go, 280); });
  document.addEventListener('pointermove', e => {
    if (!mine(e)) return; CM.cx = e.clientX; CM.cy = e.clientY; if (!CM.on) { const m = Math.hypot(e.clientX - CM.x, e.clientY - CM.y); if (m < (CM.tc ? 9 : 5)) return; if (CM.tc || CM.hm || !e.buttons) { end(); return; } go(); if (!CM) return; }
    if (S.id + S.v !== CM.sid) { end(1); return; } if (!CM.tc) { const s = window.getSelection(); if (s && s.rangeCount && !s.isCollapsed) s.removeAllRanges(); } if (CM.ol) { olPut(); edge(scr(), e.clientY, () => CM && CM.on && olPut()); } else edPut();
  });
  document.addEventListener('pointerup', e => { if (!mine(e)) return; const tap = CM.pd && !CM.on && CM.id; end(); if (tap) { swEnd = Date.now(); foldT(tap); } }); document.addEventListener('pointercancel', e => { if (mine(e)) end(1); }); window.addEventListener('blur', () => end(1)); document.addEventListener('keydown', e => { if (CM && CM.on && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); end(1); } }, true);
  window.addEventListener('touchmove', e => { if (CM && CM.on) { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); } }, {passive:false, capture:true}); document.addEventListener('contextmenu', e => { if (CM && CM.tc) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  // 쓰는 중에 꺾쇠 자리를 누르면 아이폰의 돋보기가 먼저 나온다. 그 자리만 막고, 톡도 여기서 처리한다
  pane.addEventListener('touchstart', e => { if (!S.edit || e.touches.length !== 1 || !e.cancelable) return; const t = e.touches[0]; if (CM && !CM.ol && chHit({target:e.target, clientX:t.clientX, clientY:t.clientY})) { e.preventDefault(); CM.pd = 1; } }, {passive:false});
}

/* 4. 목차 */
function olShut() {
  if (lay() === 'three' || !olOpen()) return; const e = $('ol'); S.ol = Object.assign({x:null, y:null}, S.ol, {o:false}); save(); if (e.hidden) { renderOl(); return; } e.style.pointerEvents = 'none';
  const a = an(e, [{opacity:1, transform:'none'}, {opacity:0, transform:'translateX(18px) scale(.97)'}], 280, {fill:'forwards'}); a.onfinish = () => { e.style.pointerEvents = ''; renderOl(); if (a.cancel) a.cancel(); };
}
// 목차의 머리가 도구 줄 아래에 오게. 키가 크면 줄여서 안에서 스크롤한다
function olPos() {
  const e = $('ol'), o = S.ol, k = lay(), st = e.style; if (k === 'three') { st.left = st.top = st.right = st.maxHeight = ''; return; } const W = pane.clientWidth, H = pane.clientHeight || 800, w = e.offsetWidth || 240, P = pane.getBoundingClientRect(), [t0, l0] = barLim(P), T = Math.max(66, t0 - P.top + (S.edit && S.tb !== 'top' && app.classList.contains('tb-show') ? ($('fmt').offsetHeight || 0) - 14 : 0)); let y;
  if (!o || o.x === null || k !== 'two') { st.left = st.right = ''; y = Math.max(72, T); } else { st.right = 'auto'; st.left = Math.max(6, Math.min(W - w - 6, o.x * W)) + 'px'; y = Math.max(T, Math.min(H - 80, o.y * H)); } st.top = y + 'px'; st.maxHeight = Math.max(150, Math.min(H * .62, (l0 - P.top || H) - y)) + 'px';
}
if (window.ResizeObserver) new ResizeObserver(() => { if (!$('ol').hidden && lay() !== 'three') olPos(); }).observe($('bar'));   // 도구 줄이 두 줄이 되면 함께 내려간다
function edHook(was) { if (S.edit && !was) olShut(); if (!$('ol').hidden) olPos(); cpOn(); }
{ let d = null; document.addEventListener('pointerdown', e => { d = olOpen() && lay() !== 'three' && !S.view && !S.sheet && !(e.button > 0) && !$('menuWrap').firstChild && e.target.closest && (e.target.closest('#main,#desk') || e.target === pane) && !e.target.closest('.olc,.bar,.dots,.near,[data-act="olT"]') ? {x:e.clientX, y:e.clientY, t:Date.now()} : null; });
  document.addEventListener('pointercancel', () => { d = null; }); document.addEventListener('pointerup', e => { const q = d; d = null; if (!q || Date.now() - q.t > 600 || Math.hypot(e.clientX - q.x, e.clientY - q.y) > 9) return; setTimeout(() => { if (!S.view) olShut(); }, 0); }); }

/* 5. 카드 복사 단추. 글 쓰는 칸 밖(#cps)에 얹는다: 칸 안에 넣으면 글로 읽힌다 */
function cpSoon() { if (!cpR) cpR = requestAnimationFrame(cpPut); }
function cpPut() {
  cpR = 0; let e = $('cps'); if (!ed.classList.contains('cv')) { cpL = null; if (e) e.innerHTML = ''; return; } if (!e) { e = document.createElement('div'); e.id = 'cps'; e.className = 'cps'; $('paper').appendChild(e); }
  const l = []; [...ed.children].forEach(x => { if (x.classList.contains('k1')) l.push({a:x, z:x}); if (l.length && x.classList.contains('k2')) l[l.length - 1].z = x; }); const old = new Map([...e.children].map(b => [b.dataset.l, b]));
  cpL = l.map(({a, z}) => { const id = a.dataset.i, s = getComputedStyle(a), n = v => parseFloat(v) || 0, top = a.offsetTop, y = Math.round(top + Math.max(6, n(s.borderTopWidth) + n(s.paddingTop) + (n(s.lineHeight) || 30) / 2 - 17)); let b = old.get(id); if (b) old.delete(id); else { b = document.createElement('button'); b.className = 'cpb'; b.dataset.act = 'cardCp'; b.dataset.l = id; b.setAttribute('aria-label', '이 카드 복사'); if (!TOUCH) b.dataset.tip = '이 카드 복사'; b.innerHTML = I('copy', 's'); e.appendChild(b); } if (b._y !== y) { b._y = y; b.style.top = y + 'px'; } return {id, b, y:top, z:z.offsetTop + z.offsetHeight}; });
  old.forEach(b => b.remove()); cpOn();
}
function cpOn() {
  if (!cpL) return; let y = null, c = null; if (cpM) { const P = $('paper').getBoundingClientRect(); if (cpM.x >= P.left && cpM.x <= P.right) y = cpM.y - P.top; } if (S.edit && TOUCH) { const s = sel(), e = ed.children[s.a[0]]; if (e) c = cpL.filter(q => q.y <= e.offsetTop + 1).pop(); }
  cpL.forEach(q => { const on = q === c || y !== null && y >= q.y && y <= q.z; if (q.b.classList.contains('on') !== on) q.b.classList.toggle('on', on); });
}
document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !cpL) return; const T = e.target, n = !e.buttons && T.closest && T.closest('#paper') ? {x:e.clientX, y:e.clientY} : null; if (!n && !cpM) return; cpM = n; cpOn(); }, {passive:true}); document.documentElement.addEventListener('mouseleave', () => { if (cpM) { cpM = null; cpOn(); } });
document.addEventListener('selectionchange', () => { if (S.edit && TOUCH && cpL) cpSoon(); }); if (window.ResizeObserver) new ResizeObserver(() => { if (cpL) cpSoon(); }).observe(ed);
const cardLs = id => { const ls = L(), i = ls.findIndex(l => l.i === id); if (i < 0) return []; const n = heads(ls).find(h => h.d === 1 && h.i > i), o = ls.slice(i, n ? n.i : ls.length); while (o.length > 1 && !o[o.length - 1].t.trim() && !atom(o[o.length - 1])) o.pop(); return o; };
Object.assign(ACT, { cardCp(e) { if (S.edit && comp) readDom(); const ls = cardLs(e.dataset.l); if (!ls.length) return; if (ls.some(hid) && ls.every(l => hid(l) || !l.t.trim() && !atom(l))) { toast('이 카드에는 나만 보는 것만 있어서\n복사하지 않았어요', ['그래도 복사', () => copyLs(ls, '카드를 복사했어요', true)]); return; } copyLs(ls, '카드를 복사했어요'); copyLs.ls = ls; clearTimeout(e._t); e.innerHTML = I('check', 's'); e._t = setTimeout(() => { e.innerHTML = I('copy', 's'); }, 1400); } });
if (typeof S.cards !== 'undefined' && S.cards) cpSoon();
