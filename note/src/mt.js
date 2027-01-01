/* ---------- 회의록 모드: 노트 한 장이 회의 한 건이 된다 ---------- (HB 12/31 "회의록 1건을 노트 1개로", "내용은 그대로인데 모드가 바뀐다")
   글은 그대로이고 보이는 모습만 바뀐다. 회의에만 있는 것은 n.mi 에 줄의 이름표로 묶여 있다(mconv.js 의 맨 위). 이 앱이 하는 일은 넷:
     켜고 끄기(mt · mv · mz) / 회의록 앱의 색 이름 · 도구 · 단축키 · 이름 탭으로 보여 주기 / 줄 안의 기호 '[]' '@' '=' / ON AIR 와 이어올 안건
   회의록 앱(block7.my/meet)은 같은 노트 문서를 직접 읽고 쓴다. 두 앱 사이에 따로 오가는 것은 pray/{uid}/c/meetco 한 장(회의록 앱이 적는 이어올 안건과 아는 이름)뿐이고, 여기서는 읽기만 한다
   ⚠️ 한 앱에서 끄거나 지워도 다른 앱의 글은 지우지 않는다. n.mo(회의록 앱이 노트 목록에서만 뺀 것)는 S.notes 에 넣지 않을 뿐 지운 것이 아니다(acct.js 의 toUi) */
let mtPv = null, mtO = false, mtA = null, mtOO = false, mtDg = {co:{}, nm:[], ti:[], wd:'2', sh:[]}, mtCh = null;
const MTK = ['mt', 'mo', 'mv', 'mb', 'mm', 'mk', 'mz', 'mi'], mtBare = n => { MTK.forEach(k => { delete n[k]; }); return n; };   // 베껴 만든 노트는 회의에 이어져 있지 않다
const MCOL = [['1', '결정 필요'], ['7', '결정·기록'], ['8', '실행함'], ['3', '특이사항'], ['5', '애매'], ['6', '미정']], MCV = {1:'need', 7:'decided', 8:'doing', 3:'etc', 5:'vague', 6:'tbd'};
const mtV = n => MT.verOf(n) || n.vs[0], mtOn = (n = nt()) => !!(n && n.mt && vr() === mtV(n)), mtHot = n => !!(n && n.mt && ((n.mi || {}).m || {}).phase === 'during'), mtHM = () => new Date().toTimeString().slice(0, 5);
const mtMid = n => n.mb === 'm' && /^[\w-]{1,40}$/.test(n.mm || '') ? n.mm : MT.mid(n.id);
XR.push(() => { delete S.mtn; delete S.mtz; });   // S.mtn '=' 에서 고른 이름 · S.mtz 담당이 아니라고 한 것. 쓰기 전에는 칸을 만들지 않는다(설정 글이 괜히 바뀌지 않게)
const mtNames = () => { MS.N.clear(); MS.NO.clear(); mtDg.nm.forEach(x => MS.N.add(MS.bare(x))); (S.mtn || []).forEach(x => MS.N.add(x)); (S.mtz || []).forEach(x => MS.NO.add(x)); };
// 비행기: '@이름' 이 있는 줄. 네모(☐ ☑)와 함께 있으면 네모가 이긴다(내가 하는 일에 사람 이름이 든 것). q 's' 전했음 · 'd' 끝남
const mtPl = l => !atom(l) && l.x !== 'memo' && MS.hasAt(l.t) && !(l.b === 4 && l.q !== 's' && l.q !== 'd');
function mtMark(l, h) { return mtO && l.x !== 'memo' ? MS.mark(h) : h; }
/* 분야 = 이름 탭과 종이 한 장, 제목 = 안건 */
function mtCls(ls) {
  const P = MT.parse(ls.map(l => ({...l, hd:isHead(l) && !(l.h > 0) ? 1 : 0})), (mtPv || nt()).mi || {}), at = new Map(ls.map((l, i) => [l.i, i])), o = {}, st = [], add = (i, c) => { o[i] = (o[i] || '') + ' ' + c; };
  P.F.forEach(f => { const a = f.l ? at.get(f.l.i) : f.cards.length ? at.get(f.cards[0].l.i) : -1; if (a >= 0) st.push([a, !!f.l]); if (f.l) add(a, 'mf'); f.cards.forEach((c, k) => { if (atom(ls[at.get(c.l.i)])) return; add(at.get(c.l.i), 'mh' + (k ? ' mc' : '') + (c.up ? ' sb' : '')); }); }); if (!st.length) st.push([0, false]); else if (st[0][0] > 0 && ls.slice(0, st[0][0]).some(l => l.t.trim())) st.unshift([0, false]); else st[0][0] = 0; return {o, st, h:new Set(P.F.filter(f => f.l).map(f => at.get(f.l.i)))};
}
{ const f = lineInfo; lineInfo = (ls, key, base) => {
  const r = f(ls, key, base); if (!mtPv && (!mtO || key !== S.id + S.v || ls !== L())) return r; const {o, st, h} = mtCls(ls); r.K = true;
  r.forEach((x, i) => { x.c = x.c.replace(/ k[12]\b/g, '') + (o[i] || ''); const l = ls[i]; if (mtPl(l)) { const s = l.b === 4 && l.q === 's'; x.c += ' mp' + (s ? ' ms' : ''); if (s) x.c = x.c.replace(/\bdon\b/, ''); } });
  st.forEach(([a], k) => { const z = k + 1 < st.length ? st[k + 1][0] : ls.length, b = h.has(a) ? a + 1 : a; let s = -1, e = -1; for (let i = b; i < z; i++) if (!/\bfd\b/.test(r[i].c)) { if (s < 0) s = i; e = i; } if (s < 0) r[a].c += ' k2'; else { r[s].c += ' k1' + (s > b && h.has(a) ? ' mtk' : ''); r[e].c += ' k2'; } }); return r; }; }
{ const f = patch; patch = (...a) => { mtO = mtOn(); f(...a); }; }
{ const f = deco; deco = (...a) => { mtO = mtOn(); f(...a); }; }

// 글 쓰는 칸이 없는 창도 이어진 노트면 같은 모습으로. 창을 옮겨 다닐 때 글이 다시 짜이지 않는다
{ const f = pvHtml0; pvHtml0 = w => { const n = wNote(w), on = !!(n && n.mt && (n.vs[cur(w).v] || n.vs[0]) === mtV(n)), o = mtO; mtO = on; mtPv = on ? n : null; try { const h = f(w); return on ? h.replace('class="wrap"', 'class="wrap mtp"') : h; } finally { mtO = o; mtPv = null; } }; }

/* ----- 위쪽 단추와 도구 줄 ----- */
const mtBtn = () => { const n = nt(), on = !!n.mt, h = mtHot(n); return (mtOn() ? `<button class="mto" data-act="mtAir" aria-pressed="${h}" aria-label="ON AIR. 켜 둔 동안 쓴 기록에 표시가 남아요" ${tip('ON AIR  ⌥8')}><b>ON AIR</b></button>` : '') + (n.k === 'dic' || !on && isGhost(n) ? '' : `<button class="ib nlb" data-act="mtT" aria-pressed="${on}" aria-label="${on ? '노트로만 두기' : '회의록으로'}" ${tip(on ? '노트로만 두기' : '회의록으로')}><i class="rg"></i><img src="meet-72.png" alt="" draggable="false"></button>`); };
const mtBar = () => `<div class="mtf" role="group" aria-label="회의록 도구">${MCOL.map(([c, t], i) => `<button class="pc" data-op="c${c}" aria-pressed="false" aria-label="${t}" ${tip(`${t}  ⌥${i + 1}`)}><i></i></button>`).join('')}<i class="dv"></i><button class="rb" data-op="bul" aria-label="글머리" ${tip('글머리  ⌥B')}>${I('bul')}</button><button class="rb" data-op="out" aria-label="내어쓰기" ${tip('내어쓰기  ⌥[')}>${I('outd')}</button><button class="rb" data-op="in" aria-label="들여쓰기" ${tip('들여쓰기  ⌥]')}>${I('ind')}</button><button class="rb" data-op="nx" aria-label="한 일 기록" ${tip('한 일 기록 &gt;&gt;  ⌥.')}><span class="gg">&gt;&gt;</span></button><button class="rb" data-act="mtTk" aria-label="할 일 네모" ${tip('할 일. [] 를 써도 돼요')}><svg class="i" viewBox="0 0 24 24"><rect x="4.5" y="4.5" width="15" height="15" rx="4.6"/></svg></button><button class="rb" data-act="mtAt" aria-label="전할 일" ${tip('전할 일. @이름 을 써도 돼요')}><svg class="i" viewBox="0 0 24 24"><path d="M20.5 3.8 3.6 10.2l6.7 3.1 3.2 6.9zM20.5 3.8 10.3 13.3"/></svg></button><button class="rb aa" data-act="mtAa" aria-pressed="${app.classList.contains('mtx')}" aria-label="노트 도구 펴기, 접기" ${tip('노트 도구 펴기, 접기')}>Aa</button></div>`;
{ const f = renderBar; renderBar = (...a) => { f(...a); mtO = mtOn(); app.classList.toggle('mt', mtO); app.classList.toggle('hot', mtO && mtHot(nt())); const m = $('bar').querySelector('.b1 [data-act="noteMenu"]'); if (m) m.insertAdjacentHTML('beforebegin', mtBtn()); if (mtO) $('fmt').insertAdjacentHTML('afterbegin', mtBar()); if (!$('mtb')) { const b = document.createElement('div'); b.id = 'mtb'; pane.append(b); } }; }
// 가까운 도구의 색 이름도 회의록의 이름으로
document.addEventListener('mouseover', e => { const p = mtO && e.target.closest && e.target.closest('.pc[data-op^="c"]'), i = p ? MCOL.findIndex(x => 'c' + x[0] === p.dataset.op) : -1; if (i >= 0 && p.dataset.tip !== undefined) p.dataset.tip = `${MCOL[i][1]}  ⌥${i + 1}`; }, true);

/* ----- 회의록 앱이 적어 둔 것 ----- 이어올 안건(co, 노트마다 · '*' 는 다음 회의) · 아는 이름(nm) · 쓰고 있는 자동 제목(ti) · 기본 회의 요일(wd) · 남에게 보낸 노트(sh) */
function mtDig(x) { let j; try { j = JSON.parse(x.j); } catch (_) { return; } if (!j || typeof j !== 'object') return; const A = v => Array.isArray(v) ? v : [], s = v => typeof v === 'string' ? v : ''; mtDg = {co:j.co && typeof j.co === 'object' ? j.co : {}, nm:A(j.nm).filter(v => s(v)), ti:A(j.ti).filter(v => s(v)), wd:/^[0-6-]$/.test(j.wd) ? j.wd : '2', sh:A(j.sh)}; mtNames(); if (mtOn() && !S.view && !comp) { if (!S.edit) patch(true); mtCo(); } }
{ const f = acListen; acListen = () => { f(); if (TRY || !AC.fb || !AC.uid || !AC.un.length) return; const uid = AC.uid; AC.un.push(AC.fb.db.collection('pray').doc(uid).collection('c').doc('meetco').onSnapshot(s => { if (AC.uid === uid && s.exists) mtDig(s.data()); }, () => {})); }; }
{ const f = acWipe; acWipe = () => { mtDg = {co:{}, nm:[], ti:[], wd:'2', sh:[]}; mtA = null; f(); }; }

/* ----- 지난 회의에서 이어올 안건 ----- */
const mtCos = n => { if (!n || ((n.mi || {}).m || {}).phase === 'after') return []; const l = mtDg.co[n.id] || mtDg.co['*'], arr = Array.isArray(l) ? l.filter(c => c && typeof c.id === 'string' && typeof c.x === 'string' && c.mid !== mtMid(n)) : []; if (!arr.length) return arr; const had = new Set(Object.values((n.mi || {}).c || {}).map(c => ((c.o || {}).from || {}).id).filter(Boolean)); if (!had.size) return arr; const live = new Set(MT.toMeet(MT.fromNote(packNt(n))).m.cards.map(c => (c.from || {}).id).filter(Boolean)); return arr.filter(c => !live.has(c.id)); };
function mtCo() { let e = $('mtc'); if (!e) { e = document.createElement('div'); e.id = 'mtc'; $('doc').after(e); } const n = nt(), l = mtOn(n) ? mtCos(n) : []; if (!l.length) { if (e.innerHTML) e.innerHTML = ''; e._h = ''; return; } const h = `<div class="mtc${mtOO ? ' o' : ''}"><button data-act="mtCoO" aria-expanded="${mtOO}">지난 회의에서 이어올 안건 <em>${l.length}</em>${I('chev', 's')}</button><div class="x"><div>${l.map(c => `<div class="r"><span><b>${esc(c.x.split('\n')[0])}</b><small>${esc([c.f === MT.NOF ? '' : c.f, c.m].filter(Boolean).join(', '))}</small></span><button data-act="mtCoG" data-c="${esc(c.id)}">이어오기</button></div>`).join('')}</div></div></div>`; if (e._h !== h) { const was = !!e.innerHTML; e.innerHTML = h; e._h = h; if (!was) an(e.firstChild, [{opacity:0}, {opacity:1}], 620); } }
{ const f = renderDoc; renderDoc = (...a) => { f(...a); mtCo(); }; }
// 회의 모습에서 고친 것을 이 노트의 줄에 얹는다. 고치지 않은 줄은 같은 물건 그대로
function mtPut(n, f) { const p = packNt(n), D = MT.fromNote(p), d = MT.mdoc(D, mtMid(n)); f(d); const q = MT.toNote(p, MT.edit(D, d)), v = mtV(n), old = new Map(v.ls.map((l, i) => [l.i, i])), P = MT.verOf(p).ls; push(); v.ls = MT.verOf(q).ls.map(l => { const i = old.get(l.i); return i !== undefined && P[i] === l ? v.ls[i] : unpackLs([l])[0]; }); n.mi = q.mi; patch(); after(); }
function mtCarry(id) {
  const n = nt(), c = mtCos(n).find(c => c.id === id); if (!c) return; const s = v => typeof v === 'string' ? v : '', nid = 'c' + NC.newId('n'), was = new Set(L().map(l => l.i)); if (S.edit) endEdit();
  mtPut(n, d => { d.cards[nid] = {id:nid, t:'item', f:s(c.f) || MT.NOF, g:s(c.g) || 'prep', st:c.st || null, text:c.x, tm:s(c.k), note:s(c.n), nm:s(c.nk), flags:Array.isArray(c.fl) ? c.fl.slice() : [], cm:[], at:c.at && typeof c.at === 'object' ? {...c.at} : {}, sent:{}, src:'carry', from:{mid:s(c.mid), id:c.id, date:s(c.d)}, up:''}; d.ord.push(nid); if (!(d.fo || (d.fo = [])).includes(d.cards[nid].f)) d.fo.push(d.cards[nid].f); });
  save(); renderDoc(); mtFlash(L().filter(l => !was.has(l.i)).map(l => l.i), 1); toast('이어왔어요. 지난 기록도 함께예요');
}
const mtFlash = (ids, go) => { ids.slice(0, 40).forEach((i, k) => { const e = lineEl(i); if (!e) return; e.classList.remove('nls'); void e.offsetWidth; e.classList.add('nls'); setTimeout(() => e.classList.remove('nls'), 1800); if (go && !k && e.scrollIntoView) e.scrollIntoView({block:'center', behavior:calm() ? 'auto' : 'smooth'}); }); };

/* ----- ON AIR ----- 켜 둔 동안 고치거나 더한 줄에 표시(mi.a)를 남긴다. 다른 기기 · 회의록 앱에서 온 줄은 그쪽이 표시한다 */
function mtLive(reset) {
  const n = nt(); if (!mtOn(n) || !mtHot(n)) { mtA = null; return; } const ls = mtV(n).ls, k = n.id + '|' + n.mv, get = () => new Map(ls.map(l => [l.i, l.t])); if (reset || !mtA || mtA.k !== k) { mtA = {k, ls, m:get()}; return; } if (mtA.ls === ls && !S.edit) return;
  let a = null; ls.forEach(l => { if (atom(l) || !l.t.trim() || mtA.m.get(l.i) === l.t) return; (a = a || {...((n.mi || {}).a)})[l.i] = 1; }); if (a && !NC.same(a, (n.mi || {}).a)) n.mi = {...n.mi, a}; mtA = {k, ls, m:get()};
}
{ const f = acCollect; acCollect = full => { if (AC.ready) mtLive(); return f(full); }; }
{ const f = toUi; toUi = (id, doc) => { const cur = id === 'n_' + S.id && !S.view && AC.ready && mtOn(), was = cur && new Map(L().map(l => [l.i, l.t])); f(id, doc); if (id !== 'n_' + S.id) return; mtLive(true); if (was && id === 'n_' + S.id && mtOn()) mtCh = L().filter(l => l.t.trim() && was.get(l.i) !== l.t).map(l => l.i); }; }
// 회의록 앱에서 켜고 끈 것 · 고친 줄이 들어왔을 때
{ const f = acApply; acApply = () => { const o = mtO, n = S.notes.find(n => n.id === S.id), a = n && !!n.mt, h = mtHot(n); f(); if (S.view || !AC.ready) return; const m = nt(); if (S.edit && m === n && (o !== mtOn() || a !== !!m.mt || h !== mtHot(m))) { renderBar(); patch(true); sync(); } if (mtCh) { mtFlash(mtCh); mtCh = null; } }; }

/* ----- 켜고 끄기 ----- */
const mtDay = () => { const d = dt(TODAY); if (mtDg.wd !== '-') d.setDate(d.getDate() + (+mtDg.wd - d.getDay() + 7) % 7); return ymd(d); };
const mtTi = d => { const b = `회의록 ${d.slice(2, 4)}-${d.slice(5, 7)}${d.slice(8)}-`, l = [...S.notes.map(n => n.title), ...Object.values(NE.docs).map(x => x.d && x.d.mo ? x.d.title : ''), ...mtDg.ti].filter(t => (t || '').startsWith(b)).map(t => +t.slice(b.length) || 0); return b + (Math.max(0, ...l) + 1); };
// 글자 '[]' 는 줄 맨 앞의 네모가 된다. '[x]' 는 줄 맨 앞에서만, 끝낸 네모로
const BXN = /\[[ \u00a0]?\]|［[ \u3000]?］/, mtBx1 = l => {
  if (atom(l) || l.x === 'memo') return null; const t = l.t, d = /^\s*\[[xXvV✓]\](?=\s|$)/.exec(t), r = d ? null : BXN.exec(t); if (!d && !r) return null; const a = d ? d[0].length - 3 : r.index; let z = a + (d ? 3 : r[0].length); if (/[ \u00a0]/.test(t[z] || '') && (!t.slice(0, a).trim() || /[ \u00a0]/.test(t[a - 1]))) z++;
  const n = {...l, t:t.slice(0, a) + t.slice(z), m:l.m.slice(0, a) + l.m.slice(z), b:4, q:l.b === 4 ? l.q : d ? '1' : ''}; delete n.h; delete n.r; return {l:n, a, z};
};
const mtBox = ls => { let c = 0; const o = ls.map(l => { if (!/[[［]/.test(l.t)) return l; for (let k = 0; k < 9; k++) { const r = mtBx1(l); if (!r) break; l = r.l; c++; } return l; }); return c ? o : null; };
const mtDots = () => { const w = S.edit ? [...$('fmt').querySelectorAll('.ft .pc i')].filter(e => e.offsetParent !== null) : [], t = S.edit && $('fmt').querySelector('.tcb i'); return (w.length ? w.map(e => [e.parentNode.dataset.op, e.getBoundingClientRect()]) : t && t.offsetParent !== null ? [['*', t.getBoundingClientRect()]] : []); };
function mtFx(from, on) {
  const b = $('bar').querySelector('.nlb'), r = b && b.querySelector('.rg'); if (b) an(b.querySelector('img'), [{transform:'scale(.7)'}, {transform:'scale(1.14)', offset:.5}, {transform:'none'}], 680); if (r && on) an(r, [{opacity:.7, transform:'scale(.8)'}, {opacity:0, transform:'scale(2)'}], 900);
  if (S.edit && on) [...$('fmt').querySelectorAll('.mtf .pc i')].forEach((e, i) => { const q = from.find(x => x[0] === e.parentNode.dataset.op) || from.find(x => x[0] === '*') || from[0]; if (!q) return; const z = e.getBoundingClientRect(); an(e, [{transform:`translate(${q[1].left - z.left}px,${q[1].top - z.top}px)`, opacity:q[0] === '*' ? 0 : 1}, {transform:'none', opacity:1}], 760, {delay:i * 45, fill:'backwards'}); });
  if (S.edit) [...$('fmt').querySelectorAll(on ? '.mtf .rb' : '.ft .pc, .f2 .rb')].forEach((e, i) => { if (e.offsetParent !== null) an(e, [{opacity:0}, {opacity:1}], 420, {delay:on ? 240 + i * 25 : i * 12, fill:'backwards'}); });
  an($('paper'), [{opacity:.25}, {opacity:1}], 760); [...ed.querySelectorAll(on ? '.l.mf' : '.l.ch')].slice(0, 12).forEach((e, i) => an(e, [{transform:on ? 'translateY(12px)' : 'translateY(-6px)'}, {transform:'none'}], 620, {delay:i * 60, fill:'backwards'}));
  if (on) { const o = document.createElement('div'); document.querySelectorAll('.mtcn').forEach(x => x.remove()); o.className = 'mtcn'; o.innerHTML = MCOL.map(([c, t]) => `<span class="pc0"><i style="--c:var(--s-${MCV[c]})"></i>${t}</span>`).join(''); pane.append(o); if (S.edit) o.style.top = $('bar').offsetHeight + 6 + 'px'; an(o, [{opacity:0, transform:'translateY(-8px)'}, {opacity:1, transform:'none'}], 520, {delay:260, fill:'backwards'}); setTimeout(() => fadeOff(o, [{opacity:1}, {opacity:0}], 700), 4200); setTimeout(() => o.remove(), 5000); }
}
// 회의록 앱을 연다. 방금 쓴 글이 먼저 떠나게 하고, 그쪽은 이 회의가 올 때까지 기다린다(meet 의 mShow)
function mtOpen(n, md) { if (TRY) { toast('둘러보기에서는\n회의록 앱을 열지 않아요'); return; } acCollect(); acKeepNow(); acPush(); const u = `https://block7.my/meet/#m=${mtMid(n)}${md ? '&after' : ''}`; window.open(u, 'b7meet') || (location.href = u); }
function mtSet(on, say = true) {
  if (comp) return; if (on) apFork(); const n = nt(), s = S.edit ? sel() : null, from = mtDots(); $('fmt') && tpX(); oneId(n.vs); n.mk = 'n'; n.mz = Math.max(Date.now(), (+n.mz || 0) + 1);
  if (on) { n.mt = 1; delete n.mo; delete n.gh; if (!n.mb) n.mb = 'n'; n.mv = vr().i; const m = (n.mi || {}).m || {}; if (!m.date) n.mi = {...n.mi, m:{...m, date:mtDay(), phase:m.phase || 'before'}}; if (!n.title.trim()) n.title = mtTi(n.mi.m.date); const b = mtBox(L()); if (b) { push(); vr().ls = b; } } else n.mt = 0;
  stamp(); renderNote(); drawList(); save(); if (S.edit && s) { ed.focus({preventScroll:true}); setSel(oneDef(s, L()).a, oneDef(s, L()).z); sync(); } mtFx(from, on);
  if (on) { if (say) toast('회의록 앱에도\n나타나요', ['회의록에서 열기', () => mtOpen(n)]); } else if (say) toast('회의록 앱의 목록에서\n빠졌어요', ['되돌리기', () => { if (nt().id === n.id && !n.mt) mtSet(true, false); }]);
}
Object.assign(ACT, {
  mtT(e) { const n = nt(); if (!n.mt) { mtSet(true); return; } if (!mtOn(n)) { const i = n.vs.indexOf(mtV(n)); if (i >= 0 && goVer(i, i < S.v ? -1 : 1)) { renderNote(); toast('회의록에 이어진 판이에요'); return; } } const m = n.mb === 'm', sh = mtDg.sh.includes(n.id); if (m || sh) { nlAsk(e, {t:'회의록 앱에서 뺄까요?', s:sh ? '이 회의는 다른 분께 보낸 적이 있어요. 이미 보낸 것은 그대로 보이고, 회의록 앱의 목록에서만 빠져요.' : '이 글은 회의록 앱에서 처음 쓴 회의예요. 글은 이 노트에 그대로 남고, 다시 누르면 분야와 안건도 그대로 돌아와요.', y:'빼기', f:() => { if (nt() === n && n.mt) mtSet(false); }}); return; } mtSet(false); },
  mtAa(e) { const o = app.classList.toggle('mtx'); e.setAttribute('aria-pressed', o); const f = $('fmt').querySelector('.f2'); if (o) an(f, [{opacity:0, transform:'translateY(-6px)'}, {opacity:1, transform:'none'}], 360); main.style.setProperty('--fh', $('fmt').offsetHeight + 'px'); },
  mtTk() { if (!S.edit) startEdit(); act((l, s) => opBullet(l, s, 4)); },
  mtAt(e) { if (!S.edit) startEdit(); const s = sel(), put = w => act(l => { const i = s.z[0], c = s.z[1], x = l[i]; if (!x || atom(x)) return l; const q = c && !/\s/.test(x.t[c - 1]) ? ' ' : ''; return {ls:insText(l, [i, c], q + '@' + w + ' ', PL), pos:[i, c + q.length + w.length + 2]}; }), l = [...MS.N].filter(x => x.length < 6).slice(0, 7); if (!l.length) { put(''); return; } menu([...l.map(x => ['user', x, () => put(x)]), '-', ['clock', '받을 분은 나중에', () => put('')]], e.getBoundingClientRect()); },
  mtAir() { const n = nt(); if (!mtOn(n)) return; acCollect(); const m = {...(n.mi || {}).m}, on = m.phase !== 'during', t = mtHM(); if (on) { m.phase = 'during'; if (!m.started) m.started = t; if (!m.time) m.time = t; } else { m.phase = Object.keys((n.mi || {}).a || {}).length ? 'after' : 'before'; m.ended = t; } n.mi = {...n.mi, m}; mtLive(true); stamp(); app.classList.toggle('hot', on); const b = $('bar').querySelector('.mto'); if (b) { b.setAttribute('aria-pressed', on); an(b, on ? [{opacity:.2}, {opacity:1, offset:.25}, {opacity:.3, offset:.5}, {opacity:1}] : [{opacity:.4}, {opacity:1}], on ? 620 : 300); } mtCo(); drawList(); save(); toast(on ? '지금부터 쓰는 줄에\n회의 중 표시가 남아요' : 'ON AIR 를 껐어요'); },
  mtCoO(e) { mtOO = !mtOO; e.parentNode.classList.toggle('o', mtOO); e.setAttribute('aria-expanded', mtOO); $('mtc')._h = ''; }, mtCoG(e) { mtCarry(e.dataset.c); } });
if (!ICON.user) ICON.user = '<circle cx="12" cy="8.5" r="3.6"/><path d="M5 19.5c.8-3.6 3.6-5.4 7-5.4s6.200 1.800 7 5.400"/>'; if (!ICON.clock) ICON.clock = '<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>';

/* ----- 단축키: 회의록 앱의 것으로 ----- */
window.addEventListener('keydown', e => { if (!mtO || !e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || S.sheet || S.view) return; const m = /^Digit([1-9])$/.exec(e.code), k = m && +m[1]; if (!k) return; e.preventDefault(); e.stopImmediatePropagation(); if (k < 7) runOp('c' + MCOL[k - 1][0]); else if (k === 8) ACT.mtAir(); else toast(k === 7 ? '회의 전 화면은\n회의록 앱에 있어요' : '회의 후 화면은\n회의록 앱에 있어요', ['회의록에서 열기', () => mtOpen(nt(), k === 9)]); }, true);

/* ----- 줄 안의 기호 ----- 쓰는 중에 알아본다. 조합 중인 한글은 건드리지 않는다 */
let mtSy = 0; function mtSym() {
  clearTimeout(mtSy); if (!mtO || comp || TC || !S.edit || document.activeElement !== ed) return; const ls = L(), s = sel(), l = ls[s.a[0]]; if (!l || !flat(s)) return;
  { const r = mtBx1(l); if (r) { const c = s.a[1], i = s.a[0]; act(o => { const n = o.slice(); n[i] = r.l; return {ls:n, pos:[i, Math.min(r.l.t.length, c <= r.a ? c : c >= r.z ? c - (r.z - r.a) : r.a)]}; }); an(lineEl(l.i), [{opacity:.4}, {opacity:1}], 420); return; } }
  const e = lineEl(l.i), h = lineHtml(l); if (e && l.t && e.innerHTML !== h) { const z = document.createElement('div'); z.innerHTML = h; if (z.textContent === e.textContent && z.innerHTML !== e.innerHTML) { e.innerHTML = h; e._h = h; setSel(s.a, s.z); } } deco(); }
ed.addEventListener('input', () => { if (!mtO) return; clearTimeout(mtSy); const l = L()[sel().a[0]]; mtSy = setTimeout(mtSym, l && mtBx1(l) ? 0 : 380); }); ed.addEventListener('compositionend', () => { if (!mtO) return; clearTimeout(mtSy); mtSy = setTimeout(mtSym, 60); });
// 비행기: 전할 일 → 전했어요 → 끝남 → 처음으로. 네모와 같은 자리에서 누른다
document.addEventListener('click', e => { if (!mtO || S.view || !e.target.closest) return; const q = e.target.closest('.neq.q'); if (q && ed.contains(q)) { e.preventDefault(); e.stopImmediatePropagation(); mtWho(q); return; }
  const l = e.target.closest('#ed .l.mp'); if (!l) return; const r = l.getBoundingClientRect(), x = r.left + (parseFloat(getComputedStyle(l).paddingLeft) || 0) + (parseFloat(getComputedStyle(l).borderLeftWidth) || 0); if (e.clientX > x || e.clientX < x - 34) return; e.preventDefault(); e.stopImmediatePropagation(); mtFly(l.dataset.i); }, true);
function mtFly(id) { const i = L().findIndex(l => l.i === id); if (i < 0) return; push(); const o = cl(L()), l = o[i], q = l.b === 4 ? l.q : ''; if (q === 'd') { l.b = l.pb || 0; l.q = ''; delete l.pb; } else if (q === 's') l.q = 'd'; else { if (l.b && l.b !== 4) l.pb = l.b; l.b = 4; l.q = 's'; delete l.r; } vr().ls = o; patch(); after(); if (l.q === 's') { const e = lineEl(id); if (e) { e.classList.add('mpg'); setTimeout(() => e.classList.remove('mpg'), 900); } } }
function mtWho(q) { const l = L().find(l => l.i === q.closest('.l').dataset.i), n = [...q.closest('.l').querySelectorAll('.neq')].indexOf(q), x = l && MS.eqs(l.t)[n]; if (!x || !x.k) return; const add = w => () => { const b = MS.bare(w); S.mtn = [...(S.mtn || []).filter(y => y !== b), b].slice(-300); mtNames(); save(); patch(true); toast(`이제 ‘${b}’ 이름을\n담당자로 알아봐요`); }; menu([['user', `담당자는 ${x.r}`, add(x.r)], ['user', `담당자는 ${x.l}`, add(x.l)], '-', ['x', '담당자 아님', () => { S.mtz = [...(S.mtz || []), x.k].slice(-300); mtNames(); save(); patch(true); }]], q.getBoundingClientRect()); }
{ const f = prefUi; prefUi = d => { f(d); mtNames(); }; }
if (AC.ready) render();
