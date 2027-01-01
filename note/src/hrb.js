/* ---------- 가로줄 블럭과 복사 블럭 (HB 12/31) ----------
   · 가로줄 블럭 = 가로줄과 가로줄 사이. 첫 가로줄의 위는 복사만, 마지막 가로줄의 아래는 노트 끝까지. 제목을 붙이지 않아도 접고 복사한다
     접은 것은 제목과 같은 자리(S.fold)에 가로줄의 이름표로 적는다. 옛 판은 제목의 것만 보므로 그대로 펼쳐 보인다
   · 단추는 마우스가 그 블럭에 올 때, 손가락은 읽을 때 스크롤하는 동안(멈추고 2초 뒤 사라짐)과 쓸 때 커서가 있는 블럭. 접힌 블럭의 꺾쇠는 늘 보인다
   · 복사 블럭 x:'cp' = 고른 글을 담은 상자. 오른쪽 위의 복사 단추가 늘 보인다. 만드는 것은 core.js 의 opCp
   · 단추는 글 쓰는 칸 밖(#hbs)에 얹는다: 칸 안에 넣으면 글로 읽힌다 */
var hbR = 0, hbL = null, hbM = null;
// 가로줄로 나눈 자리: {h:가로줄의 이름표(첫 블럭은 ''), a, z}. 글이 없는 자리는 뺀다
function hbBlks(ls) {
  const at = ls.map((l, i) => l.x === 'hr' ? i : -1).filter(i => i >= 0); if (!at.length) return []; const full = (a, z) => ls.slice(a, z).some(l => l.t.trim() || atom(l));
  return [{h:'', a:0, z:at[0]}, ...at.map((i, k) => ({h:ls[i].i, a:i + 1, z:at[k + 1] === undefined ? ls.length : at[k + 1]}))].filter(b => full(b.a, b.z));
}
const cpRuns = ls => { const o = []; ls.forEach((l, i) => { if (l.x !== 'cp') return; const q = o[o.length - 1]; if (q && q.z === i) q.z = i + 1; else o.push({id:l.i, a:i, z:i + 1}); }); return o; };
function hbSoon() { if (!hbR) hbR = requestAnimationFrame(hbPut); }
function hbPut() {
  hbR = 0; const ls = L0hb(), k = [...ed.children]; let e = $('hbs'); if (!ls || k.length !== ls.length) return; const B = hbBlks(ls), R = cpRuns(ls); if (!B.length && !R.length) { hbL = null; if (e) e.innerHTML = ''; return; }
  if (!e) { e = document.createElement('div'); e.id = 'hbs'; e.className = 'cps hbs'; $('paper').appendChild(e); }
  const F = S.fold[S.id + S.v] || {}, old = new Map([...e.children].map(b => [b.dataset.k, b])), gone = x => !x || x.classList.contains('fd'), put = (key, html, y, c) => { let b = old.get(key); if (b) old.delete(key); else { b = document.createElement('div'); b.dataset.k = key; b.innerHTML = html; e.appendChild(b); } if (b._y !== y) { b._y = y; b.style.top = y + 'px'; } const n = 'hb' + c + (b.classList.contains('on') ? ' on' : ''); if (b.className !== n) b.className = n; return b; };
  const cpy = (act, id, n) => `<button class="hbb hbc" data-act="${act}" data-l="${id}" aria-label="${n}"${TOUCH ? '' : ` data-tip="${n}"`}>${I('copy', 's')}</button>`;
  hbL = B.flatMap(b => {
    const h = b.h && k[b.a - 1], a = h || k[b.a]; if (gone(a)) return []; const f = !!F[b.h], top = a.offsetTop, vis = k.slice(b.a, b.z).filter(x => !gone(x)).pop() || a, y = h ? top + h.querySelector('.hrl').offsetTop - (h.offsetParent === h.querySelector('.hrl').offsetParent ? top : 0) + 3 : Math.max(0, top - 26);
    const d = put('h' + b.h, cpy('hbCp', b.h, '이 블럭 복사') + (h ? `<button class="hbb hbv" data-act="hbFold" data-l="${b.h}" aria-label="이 블럭 접기, 펼치기"${TOUCH ? '' : ' data-tip="접기, 펼치기"'}>${I('chev', 's')}</button>` : ''), y, f ? ' shut' : ''), v = d.querySelector('.hbv'); if (v) v.setAttribute('aria-expanded', String(!f)); return [{b:d, a:b.h ? b.a - 1 : b.a, z:b.z, y:h ? y - 3 : Math.min(y, top), y1:vis.offsetTop + vis.offsetHeight}];
  });
  R.forEach(r => { if (!gone(k[r.a])) put('c' + r.id, cpy('cbCp', r.id, '복사'), k[r.a].offsetTop + 10, ' cb'); }); old.forEach(b => b.remove()); hbOn();
}
const L0hb = () => TC || tcx ? null : L();
function hbOn() {
  if (!hbL) return; let y = null, c = -1; if (hbM) { const P = $('paper').getBoundingClientRect(); if (hbM.x >= P.left && hbM.x <= P.right) y = hbM.y - P.top; } if (S.edit && TOUCH && !tcx) c = sel().a[0];
  hbL.forEach(q => { const on = c >= q.a && c < q.z || y !== null && y >= q.y && y < q.y1; if (q.b.classList.contains('on') !== on) q.b.classList.toggle('on', on); });
}
document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !hbL) return; const T = e.target, n = !e.buttons && T.closest && T.closest('#paper') ? {x:e.clientX, y:e.clientY} : null; if (!n && !hbM) return; hbM = n; hbOn(); }, {passive:true});
document.documentElement.addEventListener('mouseleave', () => { if (hbM) { hbM = null; hbOn(); } }); main.addEventListener('scroll', () => { if (hbM) hbOn(); }, {passive:true});
document.addEventListener('selectionchange', () => { if (S.edit && TOUCH && hbL) hbOn(); }); if (window.ResizeObserver) new ResizeObserver(() => { if (hbL || $('hbs') && $('hbs').firstChild) hbSoon(); }).observe(ed);
{ const f = setEd; setEd = (...a) => { f(...a); hbSoon(); }; }
// 고치다가 가로줄이 없어지면 커서가 있는 글이 접힌 블럭에 들 수 있다. 그때는 바로 편다
{ const f = after; after = follow => { f(follow); if (S.edit && !tcx) { const i = sel().a[0], e = ed.children[i]; if (e && e.classList.contains('fd')) openFor(i, i); } }; }
function hbFold(id) {
  if (S.edit && comp) readDom(); const k = S.id + S.v, F = S.fold[k] = S.fold[k] || {}, was = F[id], ls = L(), b = hbBlks(ls).find(b => b.h === id); if (!b && !was) return;
  // 커서가 접히는 글에 있으면 가로줄 바로 앞의 보이는 줄로, 없으면 뒤의 줄로
  if (S.edit && !was) { const s = sel(); if (s.z[0] >= b.a && s.a[0] < b.z) { const f = foldSet(), ok = i => ls[i] && !atom(ls[i]) && !f[i]; let i = b.a - 2; while (i >= 0 && !ok(i)) i--; if (i < 0) { i = b.z; while (i < ls.length && !ok(i)) i++; } if (ok(i)) setSel([i, i < b.a ? ls[i].t.length : 0]); else endEdit(); } }
  foldMove(id, !was, () => { if (was) delete F[id]; else F[id] = true; deco(); }); renderOl(); save();
}
function hbCopy(e, ls, say) {
  const no = l => !l.t.trim() && !atom(l); while (ls.length && no(ls[0])) ls.shift(); while (ls.length && no(ls[ls.length - 1])) ls.pop(); if (!ls.length) return;
  if (ls.some(hid) && ls.every(l => hid(l) || no(l))) { toast('이 블럭에는 나만 보는 것만 있어서\n복사하지 않았어요', ['그래도 복사', () => copyLs(ls, say, true)]); return; } copyLs(ls, say); copyLs.ls = ls;
  clearTimeout(e._t); e.innerHTML = I('check', 's'); e._t = setTimeout(() => { e.innerHTML = I('copy', 's'); }, 1400);
}
Object.assign(ACT, {
  hbFold(e) { hbFold(e.dataset.l); }, hbCp(e) { if (S.edit && comp) readDom(); const ls = L(), b = hbBlks(ls).find(b => b.h === e.dataset.l); if (b) hbCopy(e, ls.slice(b.a, b.z), '블럭을 복사했어요'); },
  cbCp(e) { if (S.edit && comp) readDom(); const ls = L(), r = cpRuns(ls).find(r => r.id === e.dataset.l); if (r) hbCopy(e, ls.slice(r.a, r.z).map(l => { const c = {...l}; delete c.x; return c; }), '복사했어요'); }   // 붙이는 곳에는 상자 없이 글만
});
// 접힌 블럭의 한 줄 요약을 누르면 편다
ed.addEventListener('click', e => { const l = e.target.closest && e.target.closest('.l.xhr.fh'); if (l && !S.view) { e.stopPropagation(); hbFold(l.dataset.i); } });
/* 창을 고르면 목록도 그 노트가 든 노트북으로 옮겨 간다. 목록에서 노트를 눌러 연 것은 보던 목록 그대로 둔다 */
function winNb() {
  if (!S.wm || lay() === 'one' || S.tab !== 'nb' || S.q || S.qf || S.pick || fOn()) return; const n = nt(), b = nbOf(n); if (n.k === 'dic' || b && isArc(b)) return; const id = b ? b.id : '-', bt = calm() ? 'auto' : 'smooth', see = e => { if (!e) return; const B = $('lbody'), r = e.getBoundingClientRect(), q = B.getBoundingClientRect(); if (r.top < q.top + 8 || r.bottom > q.bottom - 8) B.scrollTo ? B.scrollTo({top:B.scrollTop + r.top - q.top - q.height * .35, behavior:bt}) : 0; };
  if (S.nb) { if (S.nb !== id) lrPick(id); setTimeout(() => see($('lbody').querySelector(`.row[data-id="${n.id}"]`)), 0); return; }
  if (!b) return; const up = upsOf(b).filter(x => x.id !== b.id && !x.o); if (up.length) { opUp(b); drawList(); } setTimeout(() => { const e = $('lbody').querySelector(`.nbr[data-nb="${id}"]`); see(e); if (e) { if (up.length) an(e, [{opacity:0, transform:'translateX(-10px)'}, {opacity:1, transform:'none'}], 320); e.classList.add('nbhit'); setTimeout(() => e.classList.remove('nbhit'), 1500); } }, 0); save();
}
Object.assign(USA, {hbCp:'가로줄 블럭 복사', hbFold:'가로줄 블럭 접기', cbCp:'복사 블럭 복사'});
