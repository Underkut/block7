/* ---------- 위 막대에서 하는 일: 제목 고치기, 최근 노트 ----------
   HB 12/30 18:08 "노트 작성 중에 상단 제목 터치/클릭 시 제목 편집 모드" · "컴에서 좌상단 헤더 쪽에 목록 아이콘 옅은색으로 두고 마우스 호버하면 최근 노트 미니 목록 팝업"
   · 위 막대의 제목, 도구 줄 아래 요약 바의 제목, 여러 창의 창 머리 제목을 누르면 그 자리에 쓰는 칸이 얹힌다. 읽던 자리는 그대로고, 엔터를 누르면 쓰던 글로 돌아간다
   · 쓰는 칸은 막대 안이 아니라 #shell 위에 얹는다: 막대는 다시 그려질 수 있다. 고친 것은 글 위의 제목 칸(#ttl)에 그대로 넣어, 저장과 목록과 탭 이름은 그 칸의 일을 따른다
   · 막대에 보이는 챕터 이름은 전처럼 목차를 연다 */
let TE = null; const ttEnd = t => t.setSelectionRange(t.value.length, t.value.length);
// 글 위의 제목 칸으로. 쓰는 중이었으면 쓰기를 먼저 끝내고 그 자리에서 바로 옮긴다: 아이폰의 키보드가 내려가지 않게
function ttFocus(id = 'ttl', at) { if (S.view) return; if (S.edit) endEdit(); const t = $(id); if (!t) return; t.focus({preventScroll:true}); if (at === undefined) ttEnd(t); else t.setSelectionRange(at, at); const r = t.getBoundingClientRect(), b = $('bar').getBoundingClientRect().bottom + 10; if (r.top < b) main.scrollTop -= b - r.top; }
function ttIn(h, was) {
  ttOut(); const t = $('ttl'); if (S.view || !t || !h) return; const H = h.getBoundingClientRect(), A = shell.getBoundingClientRect(), i = document.createElement('input'), hh = Math.min(38, Math.max(30, H.height)), x = Math.max(4, H.left - A.left - 9);
  i.id = 'tti'; i.className = 'tti'; i.value = t.value; i.placeholder = t.placeholder; i.maxLength = 300; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('enterkeyhint', 'done'); i.setAttribute('aria-label', '제목 고치기'); Object.assign(i.style, {left:x + 'px', top:H.top - A.top + (H.height - hh) / 2 + 'px', width:Math.max(120, Math.min(A.width - x - 6, H.right - A.left - x + 4)) + 'px', height:hh + 'px'});
  if (h.matches('.hd')) i.dataset.h = 1; shell.appendChild(i); TE = {i, was, id:S.id}; i.focus({preventScroll:true}); ttEnd(i); an(i, [{opacity:0}, {opacity:1}], 180);
  i.addEventListener('input', () => { const q = $('ttl'); if (!TE || S.id !== TE.id || !q) { ttOut(); return; } q.value = i.value; q.dispatchEvent(new Event('input', {bubbles:true})); smDraw(); }); i.addEventListener('blur', () => { if (TE && TE.i === i) ttOut(); });
  i.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); const q = TE && TE.was, same = TE && TE.id === S.id; ttOut(); if (q && same && L()[q.a[0]]) { startEdit(undefined, undefined, q.a); if (L()[q.z[0]]) setSel(q.a, q.z); } });
}
function ttOut() { const q = TE; if (!q) return; TE = null; smDraw(); if (S.wm) dkSoon(); fadeOff(q.i, null, 160); q.i.remove(); }
// 창 머리나 탭의 제목
const ttTab = e => { const was = S.edit ? sel() : null; if (S.edit) endEdit(); ttIn((e && e.querySelector('b,span')) || document.querySelector('.b1 .hd'), was); };
/* 쓰는 중에 글 위의 제목이나 영어 제목을 누를 때: 쓰기가 끝나면서 도구 줄 높이만큼 글이 움직여, 누른 것이 엉뚱한 줄에 닿았다. 브라우저에 맡기지 않고 바로 그 칸으로 옮긴다 */
{ const Q = '#doc textarea', at = (t, x, y) => { let p = null; try { p = document.caretPositionFromPoint && document.caretPositionFromPoint(x, y); } catch (_) {} return p && p.offsetNode === t ? p.offset : undefined; }; let d = null;
  document.addEventListener('mousedown', e => { const t = e.target.closest && e.target.closest(Q); if (!t || !S.edit || S.view || e.button > 0) return; e.preventDefault(); ttFocus(t.id, at(t, e.clientX, e.clientY)); }, true);
  document.addEventListener('touchstart', e => { const t = e.target.closest && e.target.closest(Q), p = e.touches[0]; d = t && S.edit && !S.view && e.touches.length === 1 ? {t, x:p.clientX, y:p.clientY, at:Date.now()} : null; }, {passive:true, capture:true});
  document.addEventListener('touchmove', e => { const p = e.touches[0]; if (d && Math.hypot(p.clientX - d.x, p.clientY - d.y) > 9) d = null; }, {passive:true, capture:true}); document.addEventListener('touchcancel', () => { d = null; }, true);
  document.addEventListener('touchend', e => { const q = d; d = null; if (!q || !S.edit || Date.now() - q.at > 600) return; if (e.cancelable) e.preventDefault(); ttFocus(q.t.id, at(q.t, q.x, q.y)); }, {passive:false, capture:true}); }

/* 최근 노트: 마우스가 있는 컴퓨터에서만. 올리면 떠오르고 벗어나면 옅어진다 */
let RC = null, rcT = 0, rcQ = 0; const rcL = () => S.notes.filter(n => n.k !== 'dic' && !isGhost(n) && !jEmpty(n) && !isArc(nbOf(n))).sort((a, b) => a.up < b.up ? 1 : -1).slice(0, 10);
function rcOpen(b) {
  clearTimeout(rcT); rcQ = 0; if (RC || !b || !b.isConnected || S.view || S.sheet || $('menuWrap').firstChild) return; const l = rcL(), e = document.createElement('div'), A = app.getBoundingClientRect(), r = b.getBoundingClientRect(); e.id = 'rcp'; e.className = 'rcp'; e.setAttribute('role', 'menu'); e.setAttribute('aria-label', '최근 노트');
  e.innerHTML = l.map(n => `<button role="menuitem" data-act="rcO" data-id="${n.id}"${n.id === S.id ? ' aria-current="true"' : ''}>${km(n)}<span>${esc(nameOf(n))}</span><small>${dot2(n.date)}</small></button>`).join('') || '<div class="lbl">아직 노트가 없어요</div>';
  app.appendChild(e); RC = e; e.style.left = Math.max(8, Math.min(r.left - A.left - 4, A.width - 316)) + 'px'; e.style.top = r.bottom - A.top + 2 + 'px'; b.setAttribute('aria-expanded', 'true'); an(e, [{opacity:0, transform:'translateY(-6px) scale(.985)'}, {opacity:1, transform:'none'}], 240);
}
function rcX() { clearTimeout(rcT); rcQ = 0; const e = RC; if (!e) return; RC = null; document.querySelectorAll('.rcb').forEach(b => b.setAttribute('aria-expanded', 'false')); fadeOff(e, [{opacity:1}, {opacity:0, transform:'translateY(-4px)'}], 200); e.remove(); }
if (!TOUCH) {
  const on = t => t.closest && t.closest('.rcb,.rcp');
  document.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const h = on(e.target); if (h) { clearTimeout(rcT); rcQ = 0; if (!RC && !e.buttons && h.matches('.rcb')) { rcQ = 1; rcT = setTimeout(() => rcOpen(h), 120); } } else if (RC && !rcQ) { rcQ = 2; clearTimeout(rcT); rcT = setTimeout(rcX, 260); } else if (rcQ === 1) { clearTimeout(rcT); rcQ = 0; } });
  document.addEventListener('pointerdown', e => { if (RC && !on(e.target)) rcX(); }, true); document.documentElement.addEventListener('mouseleave', () => { if (RC) rcX(); else { clearTimeout(rcT); rcQ = 0; } }); document.addEventListener('keydown', e => { if (RC && e.key === 'Escape') rcX(); }, true);
}
Object.assign(ACT, {
  ttE(a, e) { const c = e && e.target.closest && e.target.closest('.sch'); if (c) { ACT.olT(); return; } const was = S.edit ? sel() : null, up = !app.classList.contains('scrolled'); if (S.edit) endEdit(); if (up) ttFocus(); else ttIn(document.querySelector('.b1 .hd'), was); },
  rcT(b) { rcOpen(b); }, rcO(b, e) { const {id} = b.dataset; rcX(); if (e && (e.metaKey || e.ctrlKey)) otNew(id); else openNote(id); }
});

/* ---------- 줄 간격 ----------
   HB 12/30 18:08 "줄간격 조절할 수 있게 해줘"
   본문의 줄 간격 하나만 정하면 제목들도 같은 비율로 따라간다. S.lg = 모든 노트, n.lg = 이 노트만(앞선다), 세트의 lg = 서식 세트 화면에서 그 세트만 따로 고친 것(가운데). 0 이나 없음 = 서식 세트의 것. 셈은 sty.js 의 lhP · lhK
   글자는 바꾸지 않는다: 옛 버전은 이 값을 모른 채 지나치고, 글도 값도 그대로 남는다. 미리보기 창과 뷰 모드도 같은 값을 따른다 */
// 예전 공유 값은 편집 간격을 처음 바꾸기 직전에 각 범위에 보존한다. 0은 서식 기본값.
XK.push('vlg');
const viewGap = n => {
  const t = setOf(n);
  return lhV(n.vlg ?? n.lg) || lhV(t.vlg ?? t.lg) || lhV(S.vlg ?? S.lg) || t.st.p.h;
};
function keepViewGap() {
  const n = nt();
  if (n.vlg == null) n.vlg = lhV(n.lg);
  if (S.vlg == null) S.vlg = lhV(S.lg);
  S.sets.forEach(t => { if (t.vlg == null && lhV(t.lg)) t.vlg = t.lg; });
}
const viewGapLabel = () => '뷰 모드 줄 간격 ' + Math.round(viewGap(nt()) * 100) + '%';
XK.push('lg'); XR.push(() => { delete S.vlg; S.lg = 0; }); if (S.lg === undefined) S.lg = 0; Object.assign(ICON, {lnh:'<path d="M11.250 6.250H20.250M11.250 12H20.250M11.250 17.750H20.250"/><path d="M5.750 5V19M3.500 7.250L5.750 5L8 7.250M3.500 16.750L5.750 19L8 16.750"/>', pgs:'<rect x="3.750" y="6.750" width="11.500" height="14" rx="3"/><path d="M8.750 3.250H16.250C18.460 3.250 20.250 5.040 20.250 7.250V16.500"/>'});
const lhN = () => Math.round(lhP(nt()) * 100) + '%', lhSc = () => nt().lg || nt().hg ? 'n' : 'a'; let lhW = null;   // lhW: 펼친 동안 고른 쪽과, 펼칠 때의 값
const lhGo = () => { lhW = {id:S.id, k:lhSc(), a:S.lg, h:S.hg, t:S.sets.map(x => [x.id, x.lg])}; }, lhAll = v => { S.lg = v; S.sets.forEach(x => { delete x.lg; }); }, lhBk = q => { S.lg = q.a; q.t.forEach(([id, v]) => { const x = S.sets.find(x => x.id === id); if (x && v) x.lg = v; }); }, lhS0 = () => { if (!lhW || lhW.id !== S.id) lhGo(); return lhW; };
const lhRow = () => { const q = lhS0(); return `<div class="lhr"><i>${I('lnh')}</i><div class="stp"><button data-act="lhS" data-v="-1" aria-label="줄 간격 좁게" ${tip('줄 간격 좁게')}>−</button><b>${lhN()}</b><button data-act="lhS" data-v="1" aria-label="줄 간격 넓게" ${tip('줄 간격 넓게')}>+</button></div><button class="lh0" data-act="lhX" aria-label="처음 줄 간격으로" ${tip('처음 줄 간격으로')}${lhOwn(q.k) ? '' : ' disabled'}>${I('undo', 's')}</button></div>`; }, lhOwn = k => !!(k === 'n' ? nt().lg : setOf(nt()).lg || S.lg);
// 맨 위에 걸친 행을 고정한다. 긴 문단은 화면에 보이는 첫 줄의 글자 위치를 따라간다.
function gapAnchor(sc, root) {
  const top = sc.getBoundingClientRect().top;
  for (const e of root.children) {
    if (!e.offsetHeight || e.getBoundingClientRect().bottom <= top) continue;
    let row = e;
    if (root === ed && !e.querySelector('img,table')) {
      const r = document.createRange(); r.selectNodeContents(e);
      const i = [...r.getClientRects()].findIndex(x => x.height && x.bottom > top);
      if (i >= 0) row = {getBoundingClientRect:() => r.getClientRects()[i] || e.getBoundingClientRect()};
    } else if (e.firstElementChild?.classList.contains('rw')) {
      row = [...e.children].find(x => x.getBoundingClientRect().bottom > top);
      if (!row) continue;
    }
    const y = row.getBoundingClientRect().top;
    return () => { const dy = row.getBoundingClientRect().top - y; sc.scrollTop += dy; };
  }
  return () => {};
}
function lhPut(f) { const restore = gapAnchor(main, ed); f(); styRe(); restore(); lhShow(); }
function lhShow() { document.querySelectorAll('.lhr').forEach(r => { r.querySelector('b').textContent = lhN(); r.querySelector('.lh0').disabled = !lhOwn(lhS0().k); }); lhUp(menu.up); }
// 줄 간격 창을 닫으면 돌아가는 메뉴에도 지금 값
function lhUp(u) { for (; u; u = u.up) (u.l || []).concat(...(u.g || []).map(g => g[1] || [])).forEach(x => { if (Array.isArray(x) && x[0] === 'lnh') x[1] = (x[1].startsWith('편집') ? '편집 모드 ' : '') + `줄 간격 ${lhN()}`; }); }
const lhSet = (v, k) => { keepViewGap(); if (k === 'n') nt().lg = v; else { lhAll(v); delete nt().lg; } };
function lhOpen(r) { lhGo(); menu.up = menu.from || null; menu.r = r; menu.l = []; menu.g = null; $('menuWrap').innerHTML = `<div class="mscrim" data-act="menuX"></div><div class="menu lhm" role="dialog" aria-label="줄 간격"><h4>줄 간격</h4>${lhRow()}${seg('lhK', [['a', '모든 노트'], ['n', '이 노트만']], lhW.k)}</div>`; menuAt(r); }
{ const f = tpGo; tpGo = k => { if (k === 's') lhW = null; return f(k); }; }   // 펼칠 때마다 지금 값에서 시작
Object.assign(ACT, {
  lhS(e) { const q = lhS0(), d = +e.dataset.v, p = Math.round(lhP(nt()) * 100), v = d > 0 ? Math.floor(p / 10) * 10 + 10 : Math.ceil(p / 10) * 10 - 10; if (v / 100 < LHM[0] || v / 100 > LHM[1]) { toast(d > 0 ? '가장 넓은 줄 간격이에요' : '가장 좁은 줄 간격이에요'); return; } lhPut(() => lhSet(v / 100, q.k)); },
  // 어디에 쓸지: 지금 보이는 값이 그쪽으로 옮겨 간다. '이 노트만' 으로 바꾸면 모든 노트의 값은 펼치기 전으로
  lhK(e) { const q = lhS0(), k = e.dataset.v, v = lhP(nt()), own = lhOwn(q.k), g = hgP(nt()), go = !!(q.k === 'n' ? nt().hg : S.hg); if (k === q.k) return; segGo(e); q.k = k; lhPut(() => { if (k === 'n') { lhBk(q); if (own && Math.abs(v - lhP(nt())) > .001) lhSet(v, 'n'); S.hg = q.h; if (go && g !== hgP(nt())) nt().hg = g; } else { if (own) lhSet(v, 'a'); if (go) hgSet(g, 'a'); } }); },
  lhX() { keepViewGap(); const q = lhS0(); lhPut(() => { if (q.k === 'a') { lhAll(0); q.a = 0; q.t = []; } delete nt().lg; }); }
});
// 목록이 미끄러져 나오는 동안에는 글의 너비가 아직 넓다. 너비가 자리 잡은 뒤에도 제목의 높이를 다시 잰다(기기를 돌리면 긴 제목의 끝 줄이 잘리던 것)
if (window.ResizeObserver) { let w = 0; new ResizeObserver(q => { const x = Math.round(q[0].contentRect.width); if (x === w) return; w = x; requestAnimationFrame(() => document.querySelectorAll('#doc textarea').forEach(growT)); }).observe($('doc')); }
