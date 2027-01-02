/* ---------- 뷰 모드에서 차례 바꾸기 (HB 27-0102) ----------
   · 뷰 모드의 목차 카드와 본문 제목을 꾹 눌러 끌면, 편집과 같이 그 제목 아래의 본문과 하위 제목이 한 묶음으로 옮겨진다(chBlk · chGaps 그대로)
   · 옮기면 묻는다: 편집에 적용(노트의 차례를 바꾼다) / 뷰모드만(노트는 그대로, 보기만). 묻는 동안에도 화면은 이미 새 차례다
   · 뷰모드만의 차례는 노트의 n.vor[판 번호] = {o 제목 이름표 차례, s 제목 지문}. 글은 한 글자도 바꾸지 않는다
   · 제목을 더하거나 지우거나 단계를 바꾸면(지문이 달라지면) 그 차례로는 다시 못 그린다. 그런 편집이 시작되는 순간 묻는다: 취소(그 편집을 되돌림) / 진행(차례를 비움).
     제목이 그대로인 잔손질(글 고치기 · 본문 줄 더하기)은 말없이 차례를 지킨다 */
const vorKey = () => String(S.v), vorSig = ls => heads(ls).map(h => h.l.i + ':' + h.d).sort().join('|');
const vorOf = (n = nt()) => { const o = n.vor && n.vor[vorKey()]; return o && Array.isArray(o.o) && o.o.length ? o : null; };
const vorOk = (o, ls) => { if (!o || o.s !== vorSig(ls)) return false; const ids = heads(ls).map(h => h.l.i); return o.o.length === ids.length && new Set(o.o).size === ids.length && ids.every(i => o.o.includes(i)); };
// 판 위치를 쓰는 두 기록도 판과 함께 이동한다. 삭제 뒤 다른 판에서 고친 값까지 그대로 돌려놓는다.
function spliceVer(n, i) {
  const key = j => n.id + '|' + j;
  const put = (obj, k, x) => { if (x === undefined) delete obj[k]; else obj[k] = x; };
  const move = (to, from) => {
    if (n.vor) put(n.vor, to, n.vor[from]);
    put(U, key(to), U[key(from)]);
  };
  const order = n.vor && n.vor[i], history = U[key(i)], [v] = n.vs.splice(i, 1);
  for (let j = i; j < n.vs.length; j++) move(j, j + 1);
  delete U[key(n.vs.length)];
  if (n.vor) { delete n.vor[n.vs.length]; if (!Object.keys(n.vor).length) delete n.vor; }
  return () => {
    for (let j = n.vs.length; j > i; j--) move(j, j - 1);
    if (order) (n.vor ||= {})[i] = order;
    else if (n.vor) delete n.vor[i];
    put(U, key(i), history);
    n.vs.splice(i, 0, v);
  };
}
// 제목 하나의 몫 = 그 제목부터 다음 제목(단계와 상관없이) 앞까지. 첫 제목 앞의 글은 늘 맨 앞
function vorApply(ls) {
  const o = vorOf(); if (!o || !vorOk(o, ls)) return ls; const hs = heads(ls); if (!hs.length) return ls; const seg = {}; hs.forEach((h, k) => { seg[h.l.i] = ls.slice(h.i, k + 1 < hs.length ? hs[k + 1].i : ls.length); });
  return ls.slice(0, hs[0].i).concat(...o.o.map(i => seg[i]));
}
function vorDrop(n = nt(), k = vorKey()) { if (!n.vor || !n.vor[k]) return; delete n.vor[k]; if (!Object.keys(n.vor).length) delete n.vor; save(); }
function vorSet(full) { const n = nt(), k = vorKey(), o = heads(full).map(h => h.l.i); if (o.join() === heads(L()).map(h => h.l.i).join()) { vorDrop(n, k); return; } n.vor = Object.assign({}, n.vor, {[k]:{o, s:vorSig(full)}}); save(); }
// 뷰 모드를 같은 자리에서 다시 그린다. id 가 있으면 그 줄이 화면에서 있던 높이에 그대로
function vReload(id) {
  if (!V) return; const s = $('vs'), x0 = id && V.items.find(x => x.l.i === id), y0 = x0 ? x0.e.getBoundingClientRect().top - s.getBoundingClientRect().top : null, st = s.scrollTop, ol = !$('vol').hidden;
  const n = nt(), ls = vLines(); Object.assign(V, {src:ls, nw:numW(ls), items:vItemsOf(n, ls), secs:heads(ls), ph:[]}); const d = $('vdt'); if (d) { d.innerHTML = vDots(ls); d._on = null; } $('vol').hidden = true;
  vBuild(); vDeco(); vMeasure(); vLay(); const x = id && V.items.find(x => x.l.i === id); s.scrollTop = x && y0 !== null ? x.e.offsetTop - y0 : st; vScroll(); if (ol) vList();
}
// 뷰 모드에서 옮기기: to 는 그 앞에 놓을 제목의 이름표, 맨 끝은 ''
function vMove(id, to) {
  const full = vorApply(L()), b = chBlk(full, id); if (!b) return false; const p = to ? full.findIndex(l => l.i === to) : full.length; if (p < 0 || p >= b.a && p <= b.z || !chGaps(full, id).includes(p)) return false;
  const o = full.slice(), mv = o.splice(b.a, b.z - b.a); o.splice(p > b.a ? p - mv.length : p, 0, ...mv); vorSet(o); vReload(id);
  toast2(`‘${short(mv[0].t.trim(), 16)}’${mv.some((l, k) => k && isHead(l)) ? ' 하위 제목까지' : ''} 옮겼어요\n편집에도 적용할까요?`, [['편집에 적용', () => vorCommit(o)], ['뷰모드만', () => toast('뷰 모드에서만\n이 차례로 보여요')]]); return true;
}
function vorCommit(o) { push(); vr().ls = cl(o); vorDrop(); patch(); after(false); renderOl(); if (V) vReload(); toast('편집에도 적용했어요', ['되돌리기', () => { undo(); if (V) vReload(); }]); }
// 차례를 무너뜨리는 편집이 시작되면 한 번 묻는다. 답을 기다리는 동안은 다시 묻지 않는다
let vorQ = '';
function vorGuard() {
  const n = nt(), k = vorKey(), o = n && n.vor && n.vor[k], q = S.id + '|' + k; if (!o || vorQ === q || vorOk(o, L())) return; vorQ = q;
  const u = ustk(), point = u.un.at(-1), changed = L();
  const proceed = () => { vorQ = ''; if (n.vor?.[k] === o && n.vs[k] && !vorOk(o, n.vs[k].ls)) vorDrop(n, k); };
  const cancel = () => {
    vorQ = '';
    if (nt() !== n || ustk() !== u || n.vor?.[k] !== o || vorOk(o, L()) || !point || !vorOk(o, point.ls)) return;
    // 최초 편집에서 건드리지 않은 줄은 뒤에 고친 글을 유지한다.
    // 같은 줄의 단계만 바뀌었다면 단계만 복원한다. 겹친 변경도 다시 하기로 복구할 수 있게 둔다.
    const before = new Map(point.ls.map(l => [l.i, l])), first = new Map(changed.map(l => [l.i, l]));
    const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
    let ls = L().flatMap(l => {
      const a = before.get(l.i), b = first.get(l.i);
      if (!b || same(a, b)) return [l];
      if (same(l, b)) return a ? [a] : [];
      if (!a && isHead(b)) return [{...l, h:0}];
      if (a && same({...a, h:b.h}, b)) return [{...l, h:a.h}];
      return [l];
    });
    const conflict = !vorOk(o, ls) || point.ls.some(l => !first.has(l.i));
    if (conflict || L() === changed) ls = point.ls;
    const latest = L(), recover = conflict && latest !== changed;
    const idx = u.un.indexOf(point);
    if (idx >= 0) u.un.splice(idx);
    u.un.push({ls, s:point.s});
    undo();
    if (recover) toast('편집 전으로 돌아갔어요. 이어 쓴 글도 다시 할 수 있어요', ['다시 하기', () => { if (nt() === n && ustk() === u && u.re.at(-1)?.ls === latest) undo(1); }]);
  };
  toast2('이번 편집으로 뷰모드만 순서는\n초기화 됩니다', [['취소', cancel], ['진행', proceed]], proceed);
}
{ const f = after; after = (...a) => { const r = f(...a); vorGuard(); return r; }; }

/* 끌기: 목차 카드의 줄(손가락 0.28초 · 마우스는 바로)과 본문의 제목(0.45초). 묶음이 손을 따라오고 나머지가 비켜 준다 */
const VD = {p:null};
function vdGaps(full, id) { return chGaps(full, id).map(p => p < full.length ? full[p].i : ''); }
function vdGo() {
  const P = VD.p; if (!P || P.on || !V) return; const full = vorApply(L()), b = chBlk(full, P.id); if (!b || chGaps(full, P.id).length < 2) { VD.p = null; return; }
  P.on = 1; P.ids = heads(full).filter(h => h.i >= b.a && h.i < b.z).map(h => h.l.i); P.g = vdGaps(full, P.id); V.lg = 1; buzz(); clearTimeout(V.ht); V.pd = null;
  if (P.ol) { const B = $('vol'); P.rows = [...B.querySelectorAll('button[data-l]')].map(r => ({r, id:r.dataset.l, y:r.offsetTop, h:r.offsetHeight})); P.mv = P.rows.filter(x => P.ids.includes(x.id)); if (!P.mv.length) { VD.p = null; return; } P.H = P.mv.reduce((n, x) => n + x.h, 0); P.s0 = B.scrollTop; B.classList.add('vdg'); P.mv.forEach(x => x.r.classList.add('vdu')); vdOl(); return; }
  const ids = new Set(full.slice(b.a, b.z).map(l => l.i)); V.items.forEach(x => { if (x.l.i && ids.has(x.l.i)) x.e.classList.add('vdmv'); }); const G = P.gh = document.createElement('div'); G.className = 'chgh vdgh'; G.innerHTML = `<b>${esc(full[b.a].t.trim())}</b><small></small>`; vw.appendChild(G); const K = P.mk = document.createElement('i'); K.className = 'vdmk'; $('vc').appendChild(K); vdEd(); an(G, [{opacity:0, transform:'scale(.94)'}, {opacity:1, transform:'none'}], 200);
}
function vdOl() {
  const P = VD.p, B = $('vol'), dy = P.cy - P.y + B.scrollTop - P.s0, cur = P.mv[0].y + dy, at = id => P.rows.findIndex(x => x.id === id), a = at(P.id), top = id => { if (!id) { const z = P.rows[P.rows.length - 1]; return z.y + z.h; } const x = P.rows.find(x => x.id === id); return x ? x.y : null; }; let best = P.id, m = 1e9;
  P.g.forEach(id => { const t = top(id); if (t === null) return; const v = Math.abs(cur - (id && at(id) <= a ? t : t - P.H)); if (v < m) { m = v; best = id; } });
  P.mv.forEach(x => { x.r.style.transform = `translateY(${dy}px)`; }); if (best === P.to && P.dn) return; if (P.dn) buzz(); P.dn = 1; P.to = best; const z = a + P.mv.length, bi = best ? at(best) : P.rows.length;
  P.rows.forEach((x, i) => { if (P.mv.includes(x)) return; const v = bi <= a && i >= bi && i < a ? P.H : bi > z && i >= z && i < bi ? -P.H : 0; x.r.style.transform = v ? `translateY(${v}px)` : ''; });
}
function vdEd() {
  const P = VD.p, s = $('vs'), c = $('vc'), C0 = c.getBoundingClientRect(), A = vw.getBoundingClientRect(), vis = V.items.filter(x => !x.e.hidden && x.n !== undefined), z = vis.length ? vis[vis.length - 1].e.getBoundingClientRect().bottom : C0.bottom; let best = P.id, by = 0, m = 1e9;
  P.g.forEach(id => { const x = id && V.items.find(x => x.l.i === id); if (id && (!x || x.e.hidden)) return; const y = x ? x.e.getBoundingClientRect().top : z, v = Math.abs(P.cy - y); if (v < m) { m = v; best = id; by = y; } });
  const full = vorApply(L()), b = chBlk(full, P.id), p = best ? full.findIndex(l => l.i === best) : full.length, no = !b || p >= b.a && p <= b.z; if (best !== P.to && P.to !== undefined) buzz(); P.to = no ? null : best;
  P.mk.classList.toggle('on', !no); if (!no) P.mk.style.top = by - C0.top - 1 + 'px';
  let t = '제자리'; if (!no) { const h = b.hs.find(h => h.i === p); if (h && h.d === b.d) t = `‘${short(h.l.t.trim(), 14)}’ 앞으로`; else { const u = b.hs.filter(h => h.i < p && h.d < b.d && !(h.i >= b.a && h.i < b.z)).pop(); t = u ? `‘${short(u.l.t.trim(), 14)}’ 안 맨 끝으로` : '맨 끝으로'; } } const sm = P.gh.querySelector('small'); if (sm.textContent !== t) sm.textContent = t;
  const w = P.gh.offsetWidth || 200; P.gh.style.left = Math.max(8, Math.min((A.width || 390) - w - 8, P.cx - A.left + (P.tc ? -30 : 14))) + 'px'; P.gh.style.top = P.cy - A.top - (P.tc ? 74 : 22) + 'px';
  const S0 = s.getBoundingClientRect(), v = P.cy < S0.top + 50 ? -1 : P.cy > S0.bottom - 60 ? 1 : 0; if (v !== (P.v || 0)) { P.v = v; clearInterval(P.si); if (v) P.si = setInterval(() => { if (!VD.p || !VD.p.on) return; const a = s.scrollTop; s.scrollTop += v * 9; if (s.scrollTop !== a) vdEd(); }, 16); }
}
function vdEnd(no) {
  const P = VD.p; if (!P) return; VD.p = null; clearTimeout(P.t); clearInterval(P.si); if (!P.on) return; V && (V.px = Date.now()); swEnd = Date.now();
  if (P.ol) { const B = $('vol'); B.classList.remove('vdg'); P.rows.forEach(x => { x.r.style.transform = ''; x.r.classList.remove('vdu'); }); if (!no && P.to !== undefined && P.to !== P.id) vMove(P.id, P.to); return; }
  V && V.items.forEach(x => x.e.classList.remove('vdmv')); P.mk.remove(); const G = P.gh; an(G, [{opacity:1}, {opacity:0}], 200, {fill:'forwards'}).onfinish = () => G.remove(); if (!no && P.to !== null && P.to !== undefined) vMove(P.id, P.to);
}
vw.addEventListener('pointerdown', e => {
  if (VD.p) { if (VD.p.pid !== e.pointerId) vdEnd(1); return; } if (!S.view || !V || e.button > 0 || V.secs.length < 2) return; const r = e.target.closest('#vol button[data-l]'), h = !r && e.target.closest('#vs .vl.vh[data-l]'); if (!r && !h) return; if (h && V.pm && vpSide(e.clientX)) return;
  VD.p = {id:(r || h).dataset.l, ol:!!r, pid:e.pointerId, x:e.clientX, y:e.clientY, cx:e.clientX, cy:e.clientY, tc:e.pointerType !== 'mouse'}; if (VD.p.tc || h) VD.p.t = setTimeout(vdGo, r ? 280 : 450);
});
document.addEventListener('pointermove', e => {
  const P = VD.p; if (!P || e.pointerId !== P.pid) return; P.cx = e.clientX; P.cy = e.clientY; if (!P.on) { const m = Math.hypot(e.clientX - P.x, e.clientY - P.y); if (m < (P.tc ? 9 : 5)) return; if (P.tc || !P.ol || !e.buttons) { clearTimeout(P.t); VD.p = null; return; } vdGo(); if (!VD.p || !VD.p.on) return; }
  if (P.ol) vdOl(); else vdEd();
});
document.addEventListener('pointerup', e => { if (VD.p && e.pointerId === VD.p.pid) vdEnd(); }); document.addEventListener('pointercancel', e => { if (VD.p && e.pointerId === VD.p.pid) vdEnd(1); });
vw.addEventListener('touchmove', e => { if (VD.p && VD.p.on && e.cancelable) { e.preventDefault(); e.stopPropagation(); } }, {passive:false});
vw.addEventListener('contextmenu', e => { if (VD.p) e.preventDefault(); });

/* 뷰 모드의 그림: 톡은 전처럼 그림만 크게. 꾹 누르거나(0.45초) 오른쪽 단추면 편집 화면의 그림 도구와 같은 일을 하는 메뉴(정렬 · 크기 · 글과의 배치 · 크게 보기 · 복사 · 지우기).
   글 쓰는 칸과 자판은 나오지 않는다(자르기와 설명 고치기는 편집 화면에서). 바꾼 뒤에는 뷰 모드를 그 자리에서 다시 그린다 (HB 27-0102) */
Object.assign(GIC, {정렬:['alC', 8], 크기:['img2', 2], '글과의 배치':['lyw', 3]});
function vPicMenu(f, r) {
  const x = V && V.items.find(x => x.e === f), id = x && x.l.i, l = id && L().find(l => l.i === id); if (!l || !isPic(l)) return; const g = l.g, img = l.x === 'img', go = fn => () => { S.im = id; try { fn(); } finally { S.im = null; $('imb').hidden = true; } vReload(id); };
  S.im = id; const A = imLay(g) ? lyAl(g) : imAl(g); S.im = null; const W = typeof g.w === 'number' ? String(g.w) : 'a', on = lyOf(g), it = itemAt(L(), L().indexOf(l)) >= 0, wide = g.al === 'c' || g.al === '2' || imLay(g);
  gMenu([['=', [['big', '크게 보기', () => bigPic(vw, l)], ['copy', '복사', () => { S.im = id; picCopy(); S.im = null; }], ['trash', '지우기', go(() => ACT.picDel())]]],
    ['정렬', ALN.map(([k, ic, n]) => [ic, n, go(() => imAlign(k)), '', '', '', A === k])],
    img && wide && ['크기', PWS.map(([v, n]) => [v === 'a' ? 'auto' : 'img2', n, go(() => setG({w:v === 'a' ? 'a' : +v})), '', '', '', W === v])],
    img && ['글과의 배치', LYN.filter(q => q[0] !== 'w' || !it || on === 'w').map(([k, ic, n]) => [ic, n, go(() => lySet(k)), '', '', '', on === k])]].filter(Boolean), r);
}
{ let t = 0, p = null; const no = () => { clearTimeout(t); t = 0; p = null; };
  vw.addEventListener('pointerdown', e => { no(); if (!S.view || !V || e.button > 0 || e.pointerType === 'mouse') return; const f = e.target.closest('#vs .vximg'); if (!f) return; p = {x:e.clientX, y:e.clientY, id:e.pointerId}; t = setTimeout(() => { if (!p || !V) return; V.lg = 1; V.pd = null; clearTimeout(V.ht); buzz(); vPicMenu(f, {x:p.x, y:p.y, bottom:p.y, top:p.y}); p = null; }, 450); });
  document.addEventListener('pointermove', e => { if (p && e.pointerId === p.id && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 9) no(); }); ['pointerup', 'pointercancel'].forEach(k => document.addEventListener(k, e => { if (p && e.pointerId === p.id) no(); }));
}
