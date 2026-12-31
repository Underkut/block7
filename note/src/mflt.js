/* ---------- 회의록 색으로 모아 보기 ---------- (HB 12/31 19:01 "그거 색 점을 눌러서 필터링해서 볼 수 있게", 19:02 "노트 안에서 카드와 행들을 거르는 … 회의록 앱의 동그란 플로팅 버튼 그대로")
   회의록과 이어진 노트에만. 단추의 모습 · 차례 · 저절로 접히는 때는 회의록 앱의 #cff 와 같다(meet/index.html 의 cfDraw)
   · 보기만 바꾼다: 줄은 모두 제자리에 있고 class 'fd' 로 감출 뿐이다. 거르는 동안에는 접어 둔 것도 따로 보지 않는다
   · 색이 하나라도 맞는 줄과 그 줄의 안건 · 분야 이름이 보인다. '회의 중'(ON AIR 동안 쓴 줄)을 함께 켜면 둘 다 맞는 줄만
   ⛔ 감춘 줄이 있는 채로 글을 쓰게 하지 말 것: 지우기나 고르기가 안 보이는 줄까지 닿는다. 쓰기 시작하면(setEd) 모두 보이고, 마치면 다시 거른다. 그사이 고친 줄은 색이 달라도 끌 때까지 남긴다(mf.keep)
   켠 색은 기억하지 않는다: 저장도 되지 않고 다른 노트를 열면 풀린다 */
let mf = {k:'', c:'', live:false, o:false, keep:new Set(), snap:null, vis:null, y:0};
const mfKey = () => S.id + '|' + S.v;
function mfOn() { return !!(mf.c || mf.live) && mf.k === mfKey() && !S.edit && !S.view && mtOn(); }
const mfHas = (l, C) => { if (l.x === 'memo') return false; const g = m => [...(m || '')].some(ch => C.includes(String(un(ch).c))); return l.x === 'tb' ? ((l.g || {}).r || []).some(r => r.some(c => c && c.t && g(c.m))) : !atom(l) && !!l.t.trim() && g(l.m); };
const mfAir = l => !!((nt().mi || {}).a || {})[l.i] && (atom(l) || !!l.t.trim());
// 보일 줄: 이름표 → 1 맞는 줄 · 2 그 줄의 안건과 분야 이름 · 3 하위 안건만 맞아서 흐리게 보이는 안건
function mfVis(ls) {
  if (mf.snap) { ls.forEach(l => { const o = mf.snap.get(l.i); if (o ? o.t !== l.t || o.m !== l.m || o.g !== l.g || o.q !== l.q || o.b !== l.b : l.t.trim() || atom(l)) mf.keep.add(l.i); }); mf.snap = null; }
  const up = new Map(), own = new Set(), v = new Map(); MT.parse(ls.map(l => ({...l, hd:isHead(l) && !(l.h > 0) ? 1 : 0})), nt().mi || {}).F.forEach(f => { const F = f.l ? f.l.i : ''; (f.body || []).forEach(b => up.set(b.l.i, F)); f.cards.forEach(c => { up.set(c.l.i, c.up || F); own.add(c.l.i); c.body.forEach(b => up.set(b.l.i, c.l.i)); }); });
  ls.forEach(l => { if (mf.keep.has(l.i) || (!mf.c || mfHas(l, mf.c)) && (!mf.live || mfAir(l))) v.set(l.i, 1); }); if (!v.size) return null;
  [...v.keys()].forEach(i => { let p = up.get(i), d = own.has(i) ? 3 : 2; for (let n = 0; p && n < 50; n++) { const w = v.get(p); if (!w || w > d) v.set(p, d); if (own.has(p)) d = 3; p = up.get(p); } }); return v;
}
{ const f = lineInfo; lineInfo = (ls, key, base) => { const r = f(ls, key, base); if (key !== S.id + S.v || ls !== L() || !mfOn()) return r; const v = mf.vis = mfVis(ls); if (!v) return r; r.forEach((x, i) => { const s = v.get(ls[i].i); x.c = x.c.replace(/ (fd|fs|fh)\b/g, '') + (!s ? ' fd' : s === 3 ? ' mfx' : ''); x.n = ''; }); return r; }; }
{ const f = deco; deco = (...a) => { if (mf.k !== mfKey()) mfReset(); f(...a); if (mfOn() && !mf.vis) { mfReset(); f(...a); } mfDraw(); }; }
function mfReset() { mf = {k:mfKey(), c:'', live:false, o:false, keep:new Set(), snap:null, vis:null, y:0}; }

/* ----- 감춘 줄을 지키는 곳 ----- */
const mfEl = (id, y) => { const k = [...ed.children], up = e => e && !e.classList.contains('fd'); let e = id && k.find(e => e.dataset.i === id); if (e && !up(e)) { const i = k.indexOf(e); e = k.slice(i).find(up) || k.slice(0, i).reverse().find(up); } return e || k.find(e => up(e) && e.getBoundingClientRect().bottom > y); };
const mfAt = id => { const y = main.getBoundingClientRect().top + 110, e = mfEl(id, y); return e ? {id:e.dataset.i, t:e.getBoundingClientRect().top} : null; }, mfBack = a => { const e = a && mfEl(a.id, 0); if (e) main.scrollTop += e.getBoundingClientRect().top - a.t; };
const mfSnap = () => { if (!mf.snap) mf.snap = new Map(L().map(l => [l.i, l])); };
let mfTap = '';   // 누른 줄이 손가락 밑에 그대로 있게
{ const f = setEd; setEd = (on, ...r) => { if (!on || S.edit || !mfOn()) return f(on, ...r); const a = mfAt(mfTap); mfSnap(); S.edit = true; deco(); S.edit = false; mfBack(a); f(on, ...r); }; }
{ const f = startEdit; startEdit = (x, y, p) => {
  if (S.edit || !mfOn()) return f(x, y, p); if (!p && x !== undefined) { let n = null, o = 0; try { if (document.caretPositionFromPoint) { const q = document.caretPositionFromPoint(x, y); if (q) { n = q.offsetNode; o = q.offset; } } else if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); if (r) { n = r.startContainer; o = r.startOffset; } } } catch (_) {}
    if (n && n !== ed && ed.contains(n)) p = pos(n, o); else { const k = [...ed.children], e = k.filter(e => !e.classList.contains('fd') && e.getAttribute('contenteditable') !== 'false' && e.getBoundingClientRect().top <= y).pop(), i = k.indexOf(e); if (i >= 0) p = [i, L()[i].t.length]; } }
  mfTap = p && L()[p[0]] ? L()[p[0]].i : ''; try { f(undefined, undefined, p); } finally { mfTap = ''; } }; }
{ const f = endEdit; endEdit = () => { if (!S.edit || !(mf.c || mf.live) || mf.k !== mfKey()) return f(); const l = L()[sel().a[0]], e = l && lineEl(l.i), a = e ? {id:l.i, t:e.getBoundingClientRect().top} : mfAt(''); f(); mfBack(a); }; }
{ const f = push; push = (...a) => { if (mfOn()) mfSnap(); return f(...a); }; }
// 읽는 중에 고른 자리가 감춘 줄을 품고 있으면: 복사는 보이는 줄만, 고치는 일은 먼저 모두 보이고 다시 고르게 한다
const mfHid = s => mfOn() && !!mf.vis && L().slice(s.a[0], s.z[0] + 1).some(l => !mf.vis.has(l.i));
{ const f = clip; clip = (e, kill) => { const s = sel(); if (flat(s) || !mfHid(s) || !ed.contains(window.getSelection().anchorNode)) return f(e, kill); const x = outLs(cut(L(), s).filter((l, k) => mf.vis.has(L()[s.a[0] + k].i))).ls; e.clipboardData.setData('text/plain', toPlain(x)); e.clipboardData.setData('text/html', toHtml(x)); e.preventDefault(); toast('보이는 줄만 복사했어요'); }; }
{ const f = act; act = g => { if (!S.edit && !tcx && mfHid(sel())) { mfOff(); toast('가려진 줄이 섞여 있어\n모두 보이게 했어요. 다시 골라 주세요'); return false; } return f(g); }; }
// 목차 · 찾기로 가려진 줄에 가면 거르기를 푼다
{ const f = jump; jump = id => { if (mfOn() && mf.vis && !mf.vis.has(id)) mfOff(); f(id); }; }

/* ----- 단추 ----- */
const mff = document.createElement('div'); mff.id = 'mff'; pane.append(mff); let mfT = 0, mfKb = false, mfBusy = false;
const mfAirL = (on, t) => `<span class="oal${on ? ' on' : ''}" aria-hidden="true">${t || 'ON AIR'}</span>`, mfDot = c => `<i style="--sc:var(--s-${MCV[c]})"></i>`;
const mfBtns = () => { const ls = L(), on = mf.c || mf.live, hs = !on && heads(ls).length > 1, sh = hs && !foldedAll(); return (hs ? `<button class="cfc all" data-act="foldAll">${I(sh ? 'foldc' : 'foldo', 's')}<span>${sh ? '제목만 보기' : '모두 펼치기'}</span></button>` : '')
  + MCOL.map(([c, n]) => { const x = ls.filter(l => mfHas(l, c)).length, p = mf.c.includes(c); return `<button class="cfc" data-act="mfC" data-v="${c}" aria-pressed="${p}" aria-label="${n} ${x}줄 모아 보기" ${x || p ? '' : 'disabled'}>${mfDot(c)}<span>${n}</span></button>`; }).join('')
  + (mf.live || ls.some(mfAir) ? `<button class="cfc live" data-act="mfL" aria-pressed="${mf.live}" aria-label="회의 중에 적은 것만">${mfAirL(mf.live, 'AIR')}<span>회의 중</span></button>` : '') + (on ? `<button class="cfc cx" data-act="mfX">${I('x', 's')}<span>모두 보기</span></button>` : ''); };
function mfDraw() {
  const on = mtOn() && (mf.c || mf.live || L().some(l => mfHas(l, '178356') || mfAir(l)) || heads(L()).length > 1); app.classList.toggle('mff', mfOn()); mff.classList.toggle('on', !!on); if (!on) { mf.o = false; mff.classList.remove('open'); mff.innerHTML = ''; return; } if (S.edit) { mf.o = false; mff.classList.remove('open'); return; }
  if (!mff.firstChild) mff.innerHTML = '<div class="cfm glass" role="group" aria-label="색으로 모아 보기"></div><button class="cfo glass" data-act="mfO"></button>';
  const o = mff.querySelector('.cfo'), F = mff.querySelector('.cfm'), a = MCOL.map(x => x[0]).filter(c => mf.c.includes(c)), h = mf.o ? I('x', 's') : a.length || mf.live ? (a.length ? `<span class="dts">${a.map(mfDot).join('')}</span>` : '') + (mf.live ? mfAirL(true) : '') : `<span class="cfi">${['1', '7', '8', '6'].map(mfDot).join('')}</span>`;
  if (o._h !== h) o.innerHTML = o._h = h; o.setAttribute('aria-expanded', mf.o); o.setAttribute('aria-label', mf.o ? '색 고르기 접기' : '색으로 모아 보기'); o.classList.toggle('has', !!(a.length || mf.live)); const op = mf.o && !mff.classList.contains('open'), b = mfBtns(); mff.classList.toggle('open', mf.o);
  if (F._h !== b) { const at = document.activeElement, k = F.contains(at) ? at.dataset.act + (at.dataset.v || '') : ''; mfBusy = true; F.innerHTML = F._h = b; if (k) ([...F.children].find(x => x.dataset.act + (x.dataset.v || '') === k) || F.firstChild).focus({preventScroll:true}); mfBusy = false; }
  if (op) [...F.children].reverse().forEach((x, i) => an(x, [{opacity:0, transform:'translateY(16px) scale(.8)'}, {opacity:1, transform:'translateY(-2px) scale(1.03)', offset:.65}, {opacity:1, transform:'none'}], 460, {delay:i * 26, fill:'backwards'}));
}
// 바꾼 뒤의 자리: 켜면 맨 위부터, 끄면 보던 줄이 그 자리에. 움직이지 않고 껐으면 켜기 전의 자리로
function mfSet(p) {
  const was = mfOn(), y = main.scrollTop, a = was && mfAt(''); Object.assign(mf, p, {keep:new Set(), snap:null}); if (!was) mf.y = y; S.im && imX(); deco(); renderOl(); glow();
  if (mfOn()) { main.scrollTop = 0; const H = innerHeight; [...ed.children].filter(e => { if (e.classList.contains('fd')) return false; const r = e.getBoundingClientRect(); return r.top < H && r.bottom > 0; }).slice(0, 24).forEach((e, i) => an(e, [{opacity:.2, transform:'translateY(14px)'}, {opacity:1, transform:'none'}], 520, {delay:i * 16, fill:'backwards'})); } else if (was) { if (y < 6) main.scrollTop = mf.y; else mfBack(a); an($('paper'), [{opacity:.35}, {opacity:1}], 420); }
}
function mfOff() { if (mf.c || mf.live) mfSet({c:'', live:false, o:false}); }
const mfArm = () => { clearTimeout(mfT); if (mf.o && !mfKb) mfT = setTimeout(() => { if (mf.o && !mfKb) { mf.o = false; mfDraw(); } }, 2000); };
mff.addEventListener('pointerdown', () => { mfKb = false; clearTimeout(mfT); }); mff.addEventListener('click', () => setTimeout(mfArm, 0)); mff.addEventListener('pointercancel', mfArm);
mff.addEventListener('keydown', e => { mfKb = true; clearTimeout(mfT); if (e.key === 'Escape' && mf.o) { e.stopPropagation(); mf.o = mfKb = false; mfDraw(); mff.querySelector('.cfo').focus(); } }); mff.addEventListener('focusout', e => { if (mfBusy || !mfKb || mff.contains(e.relatedTarget)) return; mfKb = false; mfArm(); });
document.addEventListener('pointerdown', e => { if (mf.o && !(e.target.closest && e.target.closest('#mff'))) { mf.o = false; mfDraw(); } }, true);
Object.assign(ACT, {
  mfO() { mf.o = !mf.o; mfDraw(); }, mfC(e) { const c = e.dataset.v; mfSet({c:mf.c.includes(c) ? mf.c.replace(c, '') : mf.c + c}); const i = mff.querySelector(`.cfc[data-v="${c}"] i`); an(i, [{transform:'scale(.6)'}, {transform:'scale(1.5)', offset:.45}, {transform:mf.c.includes(c) ? 'scale(1.3)' : 'none'}], 520); },
  mfL() { mfSet({live:!mf.live}); }, mfX() { mfOff(); } });
Object.assign(USA, {mfO:'색으로 모아 보기', mfC:'색 골라 모아 보기', mfL:'회의 중만 모아 보기', mfX:'모아 보기 끄기'});
