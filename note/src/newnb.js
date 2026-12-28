/* ---------- 새 노트의 노트북 고르기 · 노트북 작은 목록 ----------
   HB 12/28 13:45 "새 노트 눌렀을 때 소속될 노트북도 고를 수 있게 … 최근 사용순으로 3~5개 … 어떤 버튼 누르면 전체 폴더 구조를 미니목록으로 팝업 … 상위 폴더가 접힌 상태로 먼저 … 각 폴더 색상, 폰트 적용된 상태로 작고 귀엽게"
   · 고르지 않아도 된다: 노트북 안에서 누르면 그 노트북이, 아니면 종류에 맞는 노트북이 먼저 골라져 있다(nbAuto). 고른 것을 한 번 더 누르면 노트북 없이
   · 최근 = 그 노트북에 마지막으로 새 노트를 넣거나 옮긴 때(S.nbu)와 담긴 노트를 고친 때 가운데 늦은 것
   · 작은 목록(nbMini)은 새 노트와 '노트북 옮기기'가 함께 쓴다. 열 때마다 폴더는 접혀 있고, 지금 들어 있는 노트북이 든 폴더에는 점이 붙는다 */
if (!S.nbu) S.nbu = {}; XK.push('nbu'); XR.push(() => { S.nbu = {}; });
function nbUse(id) { if (id && id !== '-') S.nbu = {...S.nbu, [id.replace('=', '')]:TODAY + 'T24' + Date.now()}; }
function nbAuto(kind) { const K = S.kinds.find(x => x.k === kind); if (K) kind = K.like; const k = kind.slice(0, 3) === 'ser' ? 'ser' : kind, cur = getNb(), b = cur && cur.id !== '-' && (cur.k === k || !cur.k || k === 'etc') ? cur : S.nbs.find(b => b.k === k && !b.arc && k !== 'etc'); return b ? b.id.replace('=', '') : null; }
const nbRec = dic => { const t = {...S.nbu}; S.notes.forEach(n => { if (n.nb && !(t[n.nb] > n.up)) t[n.nb] = n.up; }); return S.nbs.filter(b => t[b.id] && !b.ap && !isArc(b) && (dic || b.k !== 'dic')).sort((a, b) => t[a.id] < t[b.id] ? 1 : -1).map(b => b.id); };
function nbPk(o) {
  const n = lay() === 'one' ? 4 : 5, sel = o.nbp !== undefined ? o.nbp : nbAuto(o.kind), all = nbRec(o.kind === 'dic'); let l = (o.nbl || []).filter(nbX); if (!l.length) l = all.slice(0, n); if (sel && !l.includes(sel)) l = [sel, ...l].slice(0, n); o.nbl = l;
  return `<div class="lbl">넣을 노트북</div><div class="npk">${l.map(id => { const b = nbX(id); return `<button data-act="npS" data-nb="${id}" aria-pressed="${id === sel}" style="--c:${C(b.c)}">${I(icOf(b), 's')}<span style="${nbFs(b)}">${esc(b.n)}</span></button>`; }).join('')}<button class="npa" data-act="npA">모두 보기${I('chev', 's')}</button></div>${sel ? '' : '<div class="lbl npn">고르지 않으면 노트북 없이 써요</div>'}`;
}
/* 작은 목록 */
let NM = null;
const nmRow = (b, d) => { const has = NM.cur && NM.cur !== b.id && b.f && under(b.id).has(NM.cur), op = !!NM.o[b.id], on = NM.cur === b.id; return `<button class="nmr${b.f ? ' f' : ''}${on ? ' on' : ''}" data-act="${b.f ? 'nmT' : 'nmP'}" data-nb="${b.id}" style="--d:${Math.min(d, 6)};--c:${C(b.c)}"${b.f ? ` aria-expanded="${op}"` : ''}>${b.f ? I('right', 's') : '<i></i>'}${I(icOf(b), 's')}<span style="${nbFs(b)}">${esc(b.n)}</span>${on ? I('check', 's') : has ? '<u></u>' : ''}</button>${b.f && op ? `<div class="nmk" data-in="${b.id}">${nmIn(b, d + 1)}</div>` : ''}`; };
const nmIn = (b, d) => `<button class="nmr own${NM.cur === b.id ? ' on' : ''}" data-act="nmP" data-nb="${b.id}" style="--d:${Math.min(d, 6)};--c:${C(b.c)}"><i></i><span>이 폴더에 바로</span>${NM.cur === b.id ? I('check', 's') : ''}</button>${kids(b.id).map(x => nmRow(x, d)).join('')}`;
function nbMini(r, cur, fn) { NM = {o:{}, cur:cur || '', fn}; menuX(); selOff(); menu.up = null; menu.g = null; menu.l = []; $('menuWrap').innerHTML = `<div class="mscrim" data-act="menuX"></div><div class="menu nmn" role="menu" aria-label="노트북 고르기">${kids('').map(b => nmRow(b, 0)).join('')}</div>`; menuAt(r); }
const nbMove = (id, r) => { const n = S.notes.find(x => x.id === id); if (n) nbMini(r, n.nb, b => moveNb(n, b)); };
Object.assign(ACT, {
  npS(e) { const o = S.sheet, id = e.dataset.nb; o.nbp = e.getAttribute('aria-pressed') === 'true' ? null : id; drawSheet(); },
  npA(e) { const o = S.sheet; nbMini(e.getBoundingClientRect(), o.nbp !== undefined ? o.nbp : nbAuto(o.kind), id => { if (S.sheet === o) { o.nbp = id; drawSheet(); } }); },
  nmP(e) { const f = NM && NM.fn, id = e.dataset.nb; menuX(); if (f) f(id); },
  nmT(e) {
    const id = e.dataset.nb, on = !NM.o[id], m = e.closest('.nmn'); NM.o[id] = on; e.setAttribute('aria-expanded', String(on)); if (!on) { const k = m.querySelector(`.nmk[data-in="${id}"]`); if (k) { k.style.overflow = 'hidden'; an(k, [{height:k.offsetHeight + 'px', opacity:1}, {height:'0px', opacity:0}], 200).onfinish = () => k.remove(); } return; }
    m.querySelectorAll(`.nmk[data-in="${id}"]`).forEach(x => x.remove()); const k = document.createElement('div'); k.className = 'nmk'; k.dataset.in = id; k.innerHTML = nmIn(nbX(id), +e.style.getPropertyValue('--d') + 1); e.after(k); k.style.overflow = 'hidden'; an(k, [{height:'0px', opacity:0}, {height:k.offsetHeight + 'px', opacity:1}], 240).onfinish = () => { k.style.overflow = ''; }; if (k.scrollIntoView) k.scrollIntoView({block:'nearest'});
  }
});
