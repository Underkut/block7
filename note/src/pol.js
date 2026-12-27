/* ---------- 다듬기 (v1226-15): 정렬 · 접는 움직임 · 요약 바 · 판 이름 알약 · 노트북마다 맞는 보기 · Esc ---------- */

/* 정렬: 구글 독스와 같은 ⌘⇧L 왼쪽 · ⌘⇧E 가운데 · ⌘⇧R 오른쪽. 그림을 골랐으면 그림을, 아니면 커서가 있는 줄이나 고른 줄을 모두 */
const alIc = v => v === 'c' ? 'alC' : v === 'r' ? 'alR' : 'alL';
function alSync(l) { const b = $('alb'); if (!b) return; const v = alOf(l), k = alIc(v); if (b._k !== k) { b._k = k; b.innerHTML = I(k); } b.classList.toggle('off', !!l.b || atom(l)); b.setAttribute('aria-pressed', !!v); }
function alDo(v, i) {
  if (S.view) return; if (i === undefined && S.im) { imAlign(v); return; } const f = (l, s) => { const o = opAlign(l, s, v); if (!o) toast('글머리와 번호, 성경 절은\n늘 왼쪽에 맞춰 둬요'); return o; };
  if (S.edit && i === undefined) act(f); else { const j = i === undefined ? (S.last || {a:[0, 0]}).a[0] : i, o = f(L(), {a:[j, 0], z:[j, 0]}); if (!o) return; push(); vr().ls = o; patch(); after(); }
}
Object.assign(ACT, { alT() { if (!S.edit) startEdit(); const s = sel(), [p, q] = span(s), l = L().slice(p, q + 1).find(l => !l.b && !atom(l)), v = l ? alOf(l) : ''; alDo(v === '' ? 'c' : v === 'c' ? 'r' : 'l'); }, sw1T() { S.sw1 = S.sw1 ? 0 : 1; drawSheet(); save(); } });
document.addEventListener('keydown', e => {
  if (S.view || S.sheet || e.altKey || !(e.metaKey || e.ctrlKey) || !e.shiftKey || !/^Key[LER]$/.test(e.code) || /^(INPUT|TEXTAREA)$/.test(e.target.tagName || '') || !S.edit && !S.im) return;
  e.preventDefault(); const v = {KeyL:'l', KeyE:'c', KeyR:'r'}[e.code]; if (comp) setTimeout(() => alDo(v), 30); else alDo(v);
});

/* 쓸어서 들여쓰기: 한 단계는 가볍게, 두 단계부터는 한참 더 끌어야 한다. 설정에서 한 단계로 묶을 수 있다 */
const SWP = [26, 118, 188]; function swN(ax) { if (ax < SWP[0]) return 0; if (S.sw1 || ax < SWP[1]) return 1; return ax < SWP[2] ? 2 : 3 + Math.floor((ax - SWP[2]) / 62); }

/* 접고 펴기: 뒤의 글이 미끄러지는 바로 그 선에서 접히는 글이 나오고 들어간다.
   글 쓰는 칸은 곧바로 새 모양이 되고(커서와 저장이 어긋나지 않게), 움직이는 것은 그 위에 잠깐 얹은 사본이다 */
const EZF = 'cubic-bezier(.32,.72,0,1)'; let fdA = [];
function foldStop() { const a = fdA; fdA = []; a.forEach(x => { try { x.cancel ? x.cancel() : x.remove(); } catch (_) {} }); }
function foldMove(id, shut, f) {
  foldStop(); if (calm() || !ed.animate || S.view) { f(); return; }
  const paper = $('paper'), M = main.getBoundingClientRect(), T = shut ? 420 : 500, rect = e => e.getBoundingClientRect(), vis = () => new Map([...ed.children].filter(e => !e.classList.contains('fd')).map(e => [e, rect(e)])), a = vis(), p0 = rect(paper); f(); const b = vis(), p1 = rect(paper), cap = M.height + 60, go = (e, k, o = {}) => { const x = e.animate(k, {duration:T, easing:EZF, ...o}); fdA.push(x); return x; };
  const cp = v => Math.sign(v) * Math.min(Math.abs(v), cap), onV = r => r.bottom > M.top - 40 && r.top < M.bottom + 40;
  b.forEach((r, e) => { const o = a.get(e); if (!o) return; const d = cp(o.top - r.top); if (Math.abs(d) > .5 && (onV(r) || onV(o))) go(e, [{transform:`translateY(${d}px)`}, {transform:'none'}]); });
  // 이어진 줄끼리 한 묶음으로
  const src = shut ? a : b, oth = shut ? b : a, runs0 = []; let c = null, head = null; [...ed.children].forEach(e => { if (src.has(e) && !oth.has(e)) { if (!c) { c = {h:head, l:[]}; runs0.push(c); } c.l.push(e); } else { c = null; if (src.has(e)) head = e; } });
  runs0.forEach(({h, l}) => {
    const r0 = src.get(l[0]), z = src.get(l[l.length - 1]), H = z.bottom - r0.top; if (r0.top > M.bottom + 20 || z.bottom < M.top - 20 || H < 2) return; const Hc = Math.min(H, cap), g0 = ed.cloneNode(false), w = document.createElement('div'); ['id', 'contenteditable', 'role', 'aria-label', 'aria-multiline'].forEach(k => g0.removeAttribute(k)); g0.setAttribute('aria-hidden', 'true'); g0.classList.add('fgh');
    l.filter(e => src.get(e).top < r0.top + Hc).slice(0, 80).forEach(e => { const q = e.cloneNode(true); q.classList.remove('fd', 'fl'); delete q.dataset.i; q.removeAttribute('contenteditable'); q.querySelectorAll('iframe').forEach(x => x.remove()); w.appendChild(q); }); g0.appendChild(w);
    const hb = h && b.get(h), ha = h && a.get(h), top = (shut && hb ? hb.top + (r0.top - ha.top) : r0.top) - p1.top; Object.assign(g0.style, {left:ed.offsetLeft + 'px', width:ed.offsetWidth + 'px', top:top + 'px', height:Hc + 'px'}); paper.appendChild(g0); fdA.push(g0);
    const from = shut && hb ? cp(ha.top - hb.top) : 0, S0 = 'inset(0 -70px 0 -70px)', S1 = 'inset(0 -70px 100% -70px)', mv = Math.min(46, Hc * .28);
    const m = go(g0, shut ? [{clipPath:S0, transform:`translateY(${from}px)`}, {clipPath:S1, transform:'none'}] : [{clipPath:S1}, {clipPath:S0}], {fill:'forwards'}); go(w, shut ? [{transform:'none', opacity:1}, {opacity:.0, offset:.62}, {transform:`translateY(${-mv}px)`, opacity:0}] : [{transform:`translateY(${-mv}px)`, opacity:0}, {opacity:1, offset:.7}, {transform:'none', opacity:1}], {fill:'forwards'});
    if (!shut) l.forEach(e => { if (onV(src.get(e))) go(e, [{opacity:0}, {opacity:0}], {duration:T - 24}); }); m.onfinish = () => g0.remove();
  });
  if (!ed.classList.contains('cv') && Math.abs(p0.height - p1.height) > 1 && (p1.bottom < M.bottom + 20 || p0.bottom < M.bottom + 20)) go(paper, [{height:Math.min(p0.height, M.bottom - p0.top + 80) + 'px'}, {height:Math.min(p1.height, Math.max(p1.height, 0)) + 'px'}]);
  // 꺾쇠는 돌아가고, 접힌 뒤의 한 줄 요약은 조금 늦게 떠오른다
  [...ed.children].forEach(e => { const o = a.get(e), r = b.get(e); if (!o || !r || !e.classList.contains('ch') || id && e.dataset.i !== id || !onV(r) || !id && e.classList.contains('fh') !== shut) return; try { go(e, [{transform:`rotate(${shut ? 90 : -90}deg)`}, {transform:'none'}], {pseudoElement:'::before'}); if (shut) go(e, [{opacity:0, transform:'translateY(-6px)'}, {opacity:0, transform:'translateY(-6px)', offset:.35}, {opacity:1, transform:'none'}], {pseudoElement:'::after'}); } catch (_) {} });
}

/* 요약 바: 스크롤하면 제목 · 날짜 · 노트북 · 태그가 한 줄로 모여 위에 남는다. 읽을 때는 맨 위 막대에, 쓸 때는 글 도구 바로 아래에 */
var smOn = null;
function smDraw() {
  const n = nt(), b = nbOf(n), h = document.querySelector('.b1 .hd'), e = $('smr'); if (!h || !e) return; const t = esc(nameOf(n)), day = n.day ? '' : md(n.date), tg = tgOf(n).slice(0, 2).map(x => `<span class="stg" style="--c:${C(x.c)}">${esc(x.n)}</span>`).join(''), ch = smOn && app.classList.contains('scrolled') ? `<span class="sch" style="--c:${C(headC(smOn.l))}">${esc(smOn.l.t)}</span>` : '', nb = b ? `<span>${esc(b.n)}</span>` : '';
  const m = ch || [day && `<span>${day}</span>`, nb].filter(Boolean).join('') + tg, H = `<b>${t}</b><small>${m}</small>`, K = `${b ? nbG(b) : I('memo', 's')}<b>${t}</b><small>${ch || (day ? `<span>${day}</span>` : '') + tg}</small>`; if (h._h !== H) { h._h = H; h.innerHTML = H; } if (e._h !== K) { e._h = K; e.innerHTML = K; }
}
Object.assign(ACT, { toTop() { main.scrollTo ? main.scrollTo({top:0, behavior:calm() ? 'auto' : 'smooth'}) : main.scrollTop = 0; } });

/* ---------- 자주 쓰는 판 이름: 심방노트의 알약과 같은 손놀림 ----------
   톡 = 쓰기 · 꾹 = 고치기와 지우기 · 누른 채 끌기 = 차례 · 마우스는 바로 끌고 오른쪽 단추가 메뉴 · 끝의 + = 더하기
   S.vn 차례대로 보이는 이름, S.vx 지운 이름(쓴 적이 있어도 다시 권하지 않는다) */
function vnList() { S.vn = S.vn || []; S.vx = S.vx || []; [...S.notes].sort((a, b) => a.up < b.up ? 1 : -1).forEach(n => !n.ap && n.vs.forEach(v => { if (v.n !== '원본' && !S.vn.includes(v.n) && !S.vx.includes(v.n)) S.vn.push(v.n); })); return S.vn; }
function vnUse(t) { vnList(); S.vx = S.vx.filter(x => x !== t); if (!S.vn.includes(t)) S.vn.push(t); }
function vnIn(o) { const has = nt().vs.map(v => v.n), inp = v => `<input class="vni" id="vni" value="${esc(v)}" placeholder="새 이름" maxlength="20" autocomplete="off" enterkeyhint="done" aria-label="${v ? '이름 고치기' : '더할 이름'}">`; return `<div class="vch vnp">${vnList().map(x => o.ved === x ? inp(x) : `<button data-act="verGo" data-vn="1" data-v="${esc(x)}" class="${has.includes(x) ? 'me' : ''}">${esc(x)}</button>`).join('')}${o.ved === '' ? inp('') : '<button class="vnadd" data-act="vnAdd" aria-label="이름 더하기">' + I('plus', 's') + '</button>'}</div><div class="lbl vnh">${TOUCH ? '꾹 누르면 고치거나 지우고, 누른 채 끌면 차례가 바뀌어요' : '끌면 차례가 바뀌고, 오른쪽 단추를 누르면 고치거나 지워요'}</div>`; }
const vnHtml = o => `<div id="vnw">${vnIn(o)}</div>`;
function vnDraw() { const w = $('vnw'); if (!w || !S.sheet) return; w.innerHTML = vnIn(S.sheet); const f = $('vni'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } }
function vnSet(no) { const o = S.sheet, f = $('vni'); if (!o || !f || o.ved === undefined) return; const t = f.value.trim(), was = o.ved; delete o.ved; if (!no && t && t !== was) { if (S.vn.includes(t)) toast('이미 있는 이름이에요'); else { S.vx = S.vx.filter(x => x !== t); if (was) { S.vn[S.vn.indexOf(was)] = t; S.vx.push(was); } else S.vn.push(t); save(); } } vnDraw(); }
function vnMenu(v, r) { menu([['pen', '이름 고치기', () => { S.sheet.ved = v; vnDraw(); }], ['trash', '지우기', () => { const i = S.vn.indexOf(v); S.vn.splice(i, 1); S.vx.push(v); vnDraw(); save(); toast(`‘${v}’\n알약만 지웠어요. 노트에 있는 판은 그대로예요`, ['되돌리기', () => { S.vn.splice(i, 0, v); S.vx = S.vx.filter(x => x !== v); vnDraw(); save(); }]); }, '', 'dng']], r); }
Object.assign(ACT, { vnAdd() { S.sheet.ved = ''; vnDraw(); } });
{
  let d = null; const pill = e => e.target.closest && e.target.closest('[data-vn]'), lift = () => { d.on = 1; d.el.classList.add('lift'); buzz(); }, end = () => { if (!d) return; const q = d; d = null; clearTimeout(q.t); q.el.classList.remove('lift'); if (q.on) { swEnd = Date.now(); if (q.mv) { const r = q.el.style.transform; q.el.style.transform = ''; an(q.el, [{transform:r || 'none'}, {transform:'none'}], 260); S.vn = [...document.querySelectorAll('.vnp [data-vn]')].map(e => e.dataset.v); save(); } } };
  document.addEventListener('pointerdown', e => { const p = pill(e); if (!p || e.button > 0) return; d = {el:p, x:e.clientX, y:e.clientY, id:e.pointerId, tc:e.pointerType !== 'mouse'}; if (d.tc) d.t = setTimeout(() => { if (!d) return; lift(); d.menu = 1; vnMenu(d.el.dataset.v, d.el.getBoundingClientRect()); }, 430); });
  document.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.on) { if (Math.hypot(dx, dy) < (d.tc ? 10 : 5)) return; if (d.tc) { clearTimeout(d.t); d = null; return; } lift(); } if (!d.mv) { if (Math.hypot(dx, dy) < 7) return; d.mv = 1; if (d.menu) menuX(); }
    const all = [...d.el.parentNode.querySelectorAll('[data-vn]')], rest = all.filter(x => x !== d.el), to = rest.find(x => { const r = x.getBoundingClientRect(); return e.clientY < r.top || e.clientY <= r.bottom && e.clientX < r.left + r.width / 2; }) || d.el.parentNode.querySelector('.vnadd,.vni');
    if (to !== d.el.nextElementSibling) { const was = new Map(rest.map(x => [x, x.getBoundingClientRect()])), p0 = d.el.offsetLeft, q0 = d.el.offsetTop; d.el.parentNode.insertBefore(d.el, to); d.x += d.el.offsetLeft - p0; d.y += d.el.offsetTop - q0; rest.forEach(x => { const a = was.get(x), b = x.getBoundingClientRect(); if (a.left !== b.left || a.top !== b.top) an(x, [{transform:`translate(${a.left - b.left}px,${a.top - b.top}px)`}, {transform:'none'}], 260); }); buzz(); }
    d.el.style.transform = `translate(${e.clientX - d.x}px,${e.clientY - d.y}px) scale(1.06)`;
  });
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end); document.addEventListener('touchmove', e => { if (d && d.on && e.cancelable) e.preventDefault(); }, {passive:false});
  document.addEventListener('contextmenu', e => { const p = pill(e); if (!p) return; e.preventDefault(); if (!TOUCH) vnMenu(p.dataset.v, {x:e.clientX, y:e.clientY, bottom:e.clientY, top:e.clientY}); });
  document.addEventListener('keydown', e => { if (e.target.id !== 'vni' || e.isComposing) return; if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); vnSet(e.key === 'Escape'); } }, true);
  document.addEventListener('focusout', e => { if (e.target.id === 'vni') setTimeout(() => { if ($('vni') && document.activeElement !== $('vni')) vnSet(); }, 120); });
}

/* ---------- 노트북마다 맞는 보기 ----------
   날짜 · 한 줄 · 내용은 어디에나. 그 뒤는 담긴 노트를 보고 저절로 붙는다
   성경 = 본문 차례 · 달력 = 예배 날짜 · 판 = 1부, 3부, 번역용을 바로 열기 · 남은 것 = 번호 묶음 · 이름 = 되풀이해 쓰는 글 · 보낸 곳 = 어디에 언제 · 그림 = 사진으로 찾기 · 쓴 곳 = 원어를 쓴 횟수 */
const vStem = n => { const x = jT(n.title); return ((x && x.n) || (x ? '' : n.title) || '').replace(/[\s-]*(\d{1,2}|최종|수정본?)$/, '').trim(); }, sameN = l => { const m = new Map(); l.forEach(n => { const s = !n.day && vStem(n); if (s) m.set(s, [...(m.get(s) || []), n]); }); return m; };
const picsOf = n => n.vs[0].ls.filter(l => l.x === 'img' && (PIC[l.g.p] || !P2));
function xvOf(b) {
  const l = nbIn(b); if (b.k === 'dic') return l.length > 2 ? [['uses', '쓴 곳']] : []; const o = []; if (l.some(n => rs(n))) o.push(['book', '성경']); if (l.filter(n => n.day).length > 2) o.push(['cal', '달력']); if (l.some(n => n.vs.length > 1 && !n.ap)) o.push(['ver', '판']); if (l.some(n => jOn(n, jSum(n.vs[0].ls)))) o.push(['left', '남은 것']); if ([...sameN(l).values()].some(x => x.length > 1)) o.push(['name', '이름']); if (l.some(n => (n.sent || []).length)) o.push(['sent', '보낸 곳']); if (l.some(n => picsOf(n).length)) o.push(['pic', '그림']); return o;
}
const xRow = (n, sub, right = '') => `<button class="row" ${rowAt(n)}>${km(n)}<span class="mid">${tEl(n)}${sub ? `<span class="s">${sub}</span>` : ''}</span>${right}</button>`, xDay = n => `<span class="n">${dot2(n.date)}</span>`, xSec = (t, l, f) => l.length ? gh(t, `<em class="ghn">${l.length}</em>`) + l.map(f).join('') : '', calM = {};
const XV = {
  uses(l) { const c = l.map(n => [n, new Set(usesOf(n).map(x => x.n.id)).size]).sort((a, b) => b[1] - a[1] || nameOf(a[0]).localeCompare(nameOf(b[0]), 'ko')), mx = Math.max(1, ...c.map(x => x[1])), f = ([n, k]) => `<button class="row" ${rowAt(n)}><span class="mid">${tEl(n)}<span class="s">${esc(n.ko || '')}</span>${k ? `<span class="xbar"><i style="width:${k / mx * 100}%"></i></span>` : ''}</span>${orEl(n)}${k ? `<span class="n">${k}</span>` : ''}</button>`; return xSec('노트에 쓴 낱말', c.filter(x => x[1]), f) + xSec('아직 안 쓴 낱말', c.filter(x => !x[1]), f); },
  ver(l) { const many = l.filter(n => n.vs.length > 1), one = l.filter(n => n.vs.length < 2); return xSec('판이 여럿인 노트', many, n => xRow(n, rs(n) && `<b>${esc(rs(n))}</b>`, xDay(n)) + `<div class="xvs">${n.vs.map((v, i) => `<button data-act="xvO" data-id="${n.id}" data-v="${i}" aria-pressed="${n.id === S.id && i === S.v}">${esc(v.n)}</button>`).join('')}</div>`) + xSec('판이 하나인 노트', one, n => row1(n)); },
  left(l) {
    const A = l.map(n => [n, jSum(n.vs[0].ls)]), on = A.filter(([n, s]) => jOn(n, s)), f = ([n, s]) => { const T = s.t.length, p = x => (x.length / T * 100).toFixed(1); return xRow(n, [s.left.length && `<b>남은 ${s.left.length}</b>`, s.sent.length && `보냄 ${s.sent.length}`, s.done.length && `끝 ${s.done.length}`, s.later.length && `나중에 ${s.later.length}`, s.moved.length && `옮김 ${s.moved.length}`].filter(Boolean).join('<u></u>') + `</span><span class="xbar two"><i class="d" style="width:${p(s.done)}%"></i><i class="s0" style="width:${p(s.sent)}%"></i>`, xDay(n)); };
    return xSec('아직 안 보낸 것이 있는 노트', on.filter(([, s]) => s.fresh.length), f) + xSec('보내고 기다리는 노트', on.filter(([, s]) => !s.fresh.length && s.left.length), f) + xSec('다 끝난 노트', on.filter(([, s]) => !s.left.length), f) + xSec('번호가 없는 노트', A.filter(([n, s]) => !jOn(n, s)).map(x => x[0]), n => row1(n));
  },
  name(l) { const m = [...sameN(l)].filter(x => x[1].length > 1).sort((a, b) => b[1].length - a[1].length), K = new Set(m.flatMap(x => x[1])), d = (a, b) => a.date < b.date || a.date === b.date && a.up < b.up ? 1 : -1; return m.map(([t, g0]) => xSec(esc(t), g0.sort(d), n => row1(n, pdot(n)))).join('') + xSec('한 번만 쓴 이름', l.filter(n => !K.has(n)), n => row1(n)); },
  sent(l) { const m = new Map(), no = []; l.forEach(n => { const z = (n.sent || []).slice(-1)[0]; if (z) m.set(z.to, [...(m.get(z.to) || []), [n, z]]); else no.push(n); }); return [...m].map(([t, g0]) => xSec(`${esc(t)}에 보낸 글`, g0.sort((a, b) => a[1].at < b[1].at ? 1 : -1), ([n, z]) => xRow(n, `${esc(jWhen(z.at))}${jSame(n) ? '' : '<u></u><b class="aft">그 뒤로 고침</b>'}`))).join('') + xSec('아직 안 보낸 글', no, n => row1(n)); },
  pic(l) { const p = l.flatMap(n => picsOf(n).map(x => [n, x])); return `<div class="xpg">${p.map(([n, x]) => `<button data-act="xpO" data-id="${n.id}" data-l="${x.i}" aria-label="${esc(nameOf(n))}의 그림"><span>${PIC[x.g.p] ? `<img src="${PIC[x.g.p].u}" alt="" draggable="false">` : `<i data-pw="${esc(x.g.p)}"></i>`}</span><small>${esc(x.g.cap || nameOf(n))}</small></button>`).join('')}</div>` + xSec('그림이 없는 노트', l.filter(n => !picsOf(n).length), n => row1(n)); },
  cal(l, b) {
    const ds = l.map(n => n.date), near0 = ds.slice().sort((a, z) => Math.abs(dt(a) - dt(TODAY)) - Math.abs(dt(z) - dt(TODAY)))[0] || TODAY, m = calM[b.id] || near0.slice(0, 7), [y, k] = m.split('-').map(Number), n0 = new Date(y, k - 1, 1).getDay(), last = new Date(y, k, 0).getDate(), by = {}; l.forEach(n => { if (n.date.slice(0, 7) === m) (by[n.date] = by[n.date] || []).push(n); });
    return `<div class="xch"><button class="ib" data-act="xcM" data-nb="${b.id}" data-v="-1" aria-label="앞 달">${I('back', 's')}</button><b>${y}년 ${k}월</b><button class="ib" data-act="xcM" data-nb="${b.id}" data-v="1" aria-label="뒤 달">${I('right', 's')}</button></div><div class="xcg">${['주일', '월', '화', '수', '목', '금', '토'].map(x => `<small>${x}</small>`).join('')}${'<i></i>'.repeat(n0)}${Array.from({length:last}, (_, i) => { const d = `${m}-${String(i + 1).padStart(2, '0')}`, g0 = by[d], c = d === TODAY ? ' td' : ''; return g0 ? `<button class="on${c}" data-act="xcD" data-d="${d}" data-nb="${b.id}" aria-current="${g0.some(n => n.id === S.id)}" aria-label="${k}월 ${i + 1}일, 노트 ${g0.length}개">${i + 1}<span>${g0.slice(0, 3).map(n => km(n)).join('')}</span></button>` : `<span class="${c}">${i + 1}</span>`; }).join('')}</div>` + (Object.keys(by).length ? byDate(l.filter(n => n.date.slice(0, 7) === m), {plain:1}) : '<div class="addr">이 달에는 노트가 없어요</div>');
  }
};
const pdot = n => `<span class="cv">${dot2(n.date)}</span>`;
Object.assign(ACT, {
  xvO(e) { const {id} = e.dataset, v = +e.dataset.v; if (S.id !== id) openNote(id); if (S.v !== v) goVer(v, 1); if (S.scr !== 'note') { S.scr = 'note'; fit(); } drawList(); }, xpO(e) { openNote(e.dataset.id, e.dataset.l); },
  xcM(e) { const b = getNb(), id = e.dataset.nb, m = document.querySelector('.xch b').textContent.match(/\d+/g).map(Number), d = new Date(m[0], m[1] - 1 + +e.dataset.v, 1); calM[id] = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; drawList(); const g0 = document.querySelector('.xcg'); g0 && an(g0, [{transform:`translateX(${+e.dataset.v * 26}px)`, opacity:0}, {transform:'none', opacity:1}], 340); },
  xcD(e) { const l = nbIn(getNb()).filter(n => n.date === e.dataset.d); if (l.length === 1) openNote(l[0].id); else menu(l.map(n => [km(n), nameOf(n), () => openNote(n.id)]), e.getBoundingClientRect()); }
});

/* ---------- Esc: 열린 것은 무엇이든 하나씩 닫는다 ----------
   크게 본 그림 → 하던 끌기 → 메뉴 → 창 → 고른 그림 → 쓰기 마침(app.js) → 찾기 칸 · 제목 칸 → 목차 카드 → 다른 곳 보기 → 옆에 연 도구 창 */
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || e.isComposing) return; const q = [...document.querySelectorAll('.bigp')].filter(x => !x._no).pop(); if (q) q._x(); else if (!picEsc()) return; e.preventDefault(); e.stopImmediatePropagation(); }, true);
function escMore(t) {
  if (t.id === 'q') { if (t.value) { S.q = t.value = ''; } S.qf = false; t.blur(); drawList(); return; } if (/^(INPUT|TEXTAREA)$/.test(t.tagName || '')) { t.blur(); return; } if (lay() !== 'three' && olOpen()) { olSet({o:false}); return; } if (S.diff) { ACT.diff(); return; } if (S.q) { S.q = ''; const q = $('q'); if (q) q.value = ''; drawList(); return; }
  const w = S.wm && S.wm.w[S.wm.a]; if (w && w.t !== 'note' && S.wm.w.length > 1) winClose(S.wm.a);
}
