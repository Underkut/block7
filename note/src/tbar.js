/* ---------- 위 도구 줄 배치 (HB 27-0102) ----------
   · 도구 줄의 단추 하나하나가 아이템이다. 차례와 세로 구분선은 기기마다 S.tbl(키와 '|' 의 목록)에 둔다. 없으면 처음 차례
   · 평소에는 지금처럼 쓴다. 도구 줄의 빈 곳을 길게 누르거나(오른쪽 단추도) 글 도구 설정의 '배치 바꾸기'로 들어가면 그때만 끌어 옮긴다. 배치 모드에서는 모든 단추가 칸 안에 줄지어 보인다
   · 세로 구분선: 배치 모드에서 단추 사이 빈틈을 누르면 생기고, 선을 누르면 지워진다. 맨 왼쪽과 맨 오른쪽 끝에는 두지 않는다
   · 글자 크기 단추의 위아래 끌기는 평소 모드에서 그대로 먼저다(배치 모드에서만 옮기기)
   · '도구 모두 보기'로 펼치는 칸에서는 도구 줄에 이미 보이는 것을 뺀다
   24번 보완(HB 27-0102)
   · 서랍: 배치 모드에서 줄 아래에 서랍이 열린다. 글자색 하나(색 단추 tc)와 글자색 여럿(색 점 줄 pal)이 따로 들어 있어 끌어 넣고 끌어 뺀다. 둘 다 넣어도 된다(X 에 든 키만 서랍에 갈 수 있다)
     목록에 없는 X 는 서랍에 있는 것. S.tbl 이 없으면 예전 그대로(넓으면 색 점 줄, 좁으면 색 단추)
   · 따라다니는 도구(#near)도 따로 같은 방식으로: S.nbl(기기마다). 손짓은 arKit 하나를 둘이 쓴다 */
const TBK = {sty:'#styb', ff:'.ffb', tc:'.tcb', hl:'.hlb', tf:'.ttf', bul:'[data-op="bul"]', in:'[data-op="in"]', out:'[data-op="out"]', al:'#alb', sz:'.szb', bd:'[data-op="bd"]', it:'[data-op="it"]', un:'[data-op="un"]', st:'[data-op="st"]', og:'[data-op="og"]', lk:'.lkk', nx:'[data-op="nx"]', plus:'[data-act="plus"]', pal:'.c9'};
const TB0 = ['sty', 'ff', 'tc', 'hl', 'tf', 'bul', 'in', 'out', 'al', '|', 'sz', 'bd', 'it', 'un', 'st', 'og', 'lk', '|', 'nx', 'plus'], TBX = ['tc', 'pal'], tb0 = () => pane.classList.contains('wide') ? ['pal', ...TB0.filter(k => k !== 'tc')] : TB0;
// 차례 다듬기: 모르는 키 · 겹친 선을 빼고, 빠진 단추는 뒤에 붙인다(서랍에 갈 수 있는 X 는 빠진 채로 = 서랍)
function arNorm(a, K, X, d0) {
  const o = [], seen = new Set(); (Array.isArray(a) ? a : d0).forEach(k => { if (k === '|') { if (o.length && o[o.length - 1] !== '|') o.push('|'); } else if (K.includes(k) && !seen.has(k)) { seen.add(k); o.push(k); } });
  K.forEach(k => { if (!seen.has(k) && !X.includes(k)) o.push(k); }); while (o[0] === '|') o.shift(); while (o[o.length - 1] === '|') o.pop(); return o;
}
const tbNorm = a => arNorm(a, Object.keys(TBK), TBX, tb0());
const tbF2 = () => document.querySelector('.fmt .f2'), TBA = {on:false}, TBQ = '.f2 :is([data-op="in"],[data-op="out"],#alb,.lkk,[data-op="nx"],[data-act="plus"],.ffb,.ttf)';
// 그린 도구 줄을 고른 차례로 다시 늘어놓는다. 단추는 그대로(옮기기만): 누르는 일과 켜짐 표시가 그대로 따라간다
function tbApply() {
  const F = $('fmt'), f = tbF2(); if (!F || !f) return; const cu = Array.isArray(S.tbl) || TBA.on; if (TBA.on) tbArrUi(); const dr = TBA.on ? $('tbdi') : null, mob = f.querySelector('.mob'), by = {};
  Object.entries(TBK).forEach(([k, q]) => { const b = f.querySelector(`:scope > [data-k="${k}"]`) || F.querySelector(`#tbdi > [data-k="${k}"]`) || (k === 'pal' ? F.querySelector('.ft > .c9') : f.querySelector(q)); if (b) { b.dataset.k = k; b.classList.remove('tbo'); by[k] = b; } });
  f.querySelectorAll('i.dv').forEach(d => d.remove()); const ls = cu ? tbNorm(S.tbl) : TB0;
  ls.forEach(k => { if (k === '|') { const d = document.createElement('i'); d.className = 'dv'; f.insertBefore(d, mob); } else if (by[k]) f.insertBefore(by[k], mob); });
  TBX.forEach(k => { const b = by[k]; if (!b || ls.includes(k)) return; if (dr) dr.appendChild(b); else if (!cu) F.querySelector('.ft').prepend(b); else { b.classList.add('tbo'); f.insertBefore(b, mob); } });   // 서랍에 든 것: 배치 모드에서는 서랍에, 평소에는 숨긴 채로
  F.classList.toggle('tbc', Array.isArray(S.tbl)); F.classList.toggle('tbx', cu); F.classList.toggle('arr', TBA.on);
}
const tbRead = () => { const f = tbF2(); return f ? tbNorm([...f.children].filter(e => !e.classList.contains('tbo')).map(e => e.matches('i.dv') ? '|' : e.dataset.k).filter(Boolean)) : tbNorm(S.tbl); };
function tbSave() { S.tbl = tbRead(); tbApply(); save(); }   // 한 번 고치면 목록으로 둔다: 넓은 화면과 좁은 화면의 처음 차례가 달라서, 처음 차례와 같다고 지우면 다른 너비에서 서랍에 뺀 것이 돌아온다
{ const f = renderBar; renderBar = (...a) => { f(...a); tbApply(); fmtFit(); }; }
// 좁은 화면에서 감추던 단추를 꺼낼 때: 고른 차례(왼쪽부터)로
fmtFit = (f0 => () => { const f = tbF2(); if (!f || !Array.isArray(S.tbl)) { f0(); return; } const wo = [...f.querySelectorAll('.wo')]; wo.forEach(b => b.classList.remove('fx')); if (pane.classList.contains('wide') || !f.clientWidth || TBA.on) return;
  const W = b => b.classList.contains('c9') ? b.offsetWidth || 250 : b.classList.contains('stb') ? 66 : b.classList.contains('szb') ? 46 : b.classList.contains('ffb') ? 92 : 34, on = b => getComputedStyle(b).display !== 'none'; let used = [...f.children].filter(b => (b.tagName === 'BUTTON' || b.classList.contains('c9')) && on(b)).reduce((a, b) => a + W(b), 0) + 6;
  for (const b of wo) { if (on(b)) continue; if (used + W(b) > f.clientWidth) break; b.classList.add('fx'); used += W(b); } })(fmtFit);

/* 배치 모드 */
const arDr = (id, iid, more = '') => `<div class="tbdr" id="${id}" aria-label="서랍"><small class="tbdh">서랍</small><span class="tbdi" id="${iid}"></span><small class="tbde">안 쓰는 색 단추를 여기로 끌어 빼요</small>${more}</div>`;
function tbArrUi() { const F = $('fmt'); if (!F) return; F.classList.add('arr'); if (!$('tbdn')) { const d = document.createElement('button'); d.id = 'tbdn'; d.className = 'tbdn flo'; d.textContent = '완료'; d.setAttribute('aria-label', '배치 마치기'); F.appendChild(d); } if (!$('tbdr')) F.insertAdjacentHTML('beforeend', arDr('tbdr', 'tbdi')); F.querySelectorAll('.f2 [data-k],#tbdi [data-k]').forEach(b => b.setAttribute('tabindex', '-1')); }
function tbArr(on) {
  if (on === TBA.on) return; if (on && NBA.on) nbArr(false); TBA.on = on; app.classList.toggle('tbarr', on); const F = $('fmt'); if (!F) return; F.classList.toggle('arr', on);
  if (on) { tpX(); nearX(); tbApply(); fmtFit(); toast('끌어서 옮기고, 단추 사이를 누르면 구분선이 생겨요\n선을 누르면 지워져요\n글자색 단추와 색 점 줄은 아래 서랍에서 넣고 빼요'); an(F, [{opacity:.6}, {opacity:1}], 240); }
  else { tbApply(); ['tbdn', 'tbdr'].forEach(i => { const d = $(i); if (d) d.remove(); }); F.querySelectorAll('[data-k][tabindex]').forEach(b => b.removeAttribute('tabindex')); fmtFit(); }
}
function tbDone() { if (!TBA.on) return; tbArr(false); toast('도구 줄 배치를 이 기기에 저장했어요'); }
Object.assign(ACT, {tbArr() { if (S.sheet) closeSheet(); tbArr(true); }, nbArr() { if (S.sheet) closeSheet(); nbArr(true); }});
{ const f = SH.tools; SH.tools = o => { const r = f(o); r[1] += `<button class="opt" data-act="tbArr"><span>도구 줄 배치 바꾸기<small>단추의 차례와 구분선을 이 기기에서 바꿔요. 도구 줄의 빈 곳을 길게 눌러도 돼요</small></span>${I('right', 's')}</button>${Array.isArray(S.tbl) ? '<button class="opt" data-act="tbRe"><span>처음 배치로</span></button>' : ''}<button class="opt" data-act="nbArr"><span>따라다니는 도구 배치 바꾸기<small>도구 줄과 따로, 이 기기에서 바꿔요. 따라다니는 도구의 빈 곳이나 오른쪽 끝 단추를 길게 눌러도 돼요</small></span>${I('right', 's')}</button>${Array.isArray(S.nbl) ? '<button class="opt" data-act="nbRe"><span>따라다니는 도구를 처음 배치로</span></button>' : ''}`; return r; }; }
Object.assign(ACT, {tbRe() { delete S.tbl; tbApply(); fmtFit(); save(); if (S.sheet) drawSheet(); toast('도구 줄을 처음 배치로 돌렸어요'); },
  nbRe() { delete S.nbl; save(); if (S.sheet) drawSheet(); const e = $('near'), H = e && e.querySelector('.nrl'); if (near.on && H && !e._hd) { H.innerHTML = nrBar(); sync(); } toast('따라다니는 도구를 처음 배치로 돌렸어요'); }});

/* 따라다니는 도구의 배치 모드: 고른 글과 상관없이 판 가운데쯤에 줄과 서랍을 띄운다. 그동안 따라다니는 도구는 나오지도 숨지도 않는다 */
const NBK = ['tc', 'hl', 'pal', 'bd', 'sz', 'bul'], NBX = ['tc', 'pal'], NBA = {on:false}, nb0 = () => nrOne() ? ['tc', 'hl', 'bd', 'sz', 'bul'] : ['pal', 'hl', 'bd', 'sz', 'bul'], nbNorm = a => arNorm(a, NBK, NBX, nb0());
function nbDraw() {
  const e = $('near'), ls = nbNorm(S.nbl), it = nrIt(nrOne(), false, 0); e.innerHTML = `<div class="nr1"><div class="nrl" id="nbl">${nrBar(true)}</div></div>${arDr('nbdr', 'nbdi', '<button class="tbdn" aria-label="배치 마치기">완료</button>')}`;
  $('nbdi').innerHTML = NBX.filter(k => !ls.includes(k)).map(k => it[k]).join(''); e.querySelectorAll('[data-k]').forEach(b => b.setAttribute('tabindex', '-1')); e.querySelectorAll('.tcb').forEach(b => b.classList.add('no')); e.querySelectorAll('.hlb').forEach(b => b.style.setProperty('--c', `var(--h${S.hl || 6})`));
}
function nbArr(on) {
  if (on === NBA.on) return; if (on) { if (TBA.on) tbArr(false); tpX(); nearX(); } NBA.on = on; app.classList.toggle('nbarr', on); const e = $('near'); if (!e) return;
  if (on) { nrk = tpk = tpF = ''; near.on = false; e.className = `near nrw arr ${nrOne() ? 'n1' : 'nw'}`; nbDraw(); e.hidden = false; const P = pane.getBoundingClientRect(), [top] = barLim(P); e.style.bottom = 'auto'; e.style.top = Math.max(top - P.top + 16, (P.height || 600) * .28) + 'px'; e.style.left = (nrOne() ? 8 : Math.max(8, ((P.width || 436) - (e.offsetWidth || 436)) / 2)) + 'px';
    toast('끌어서 옮기고, 단추 사이를 누르면 구분선이 생겨요\n선을 누르면 지워져요\n글자색 단추와 색 점 줄은 아래 서랍에서 넣고 빼요'); an(e, [{opacity:0, transform:'translateY(6px) scale(.975)'}, {opacity:1, transform:'none'}], 260); }
  else { e.hidden = true; e.className = 'near nrw'; e.innerHTML = ''; near.on = false; near.no = near.key = ''; }
}
// 맨 앞 · 맨 끝 · 겹친 선을 걷는다(다시 그리지 않는 줄에서)
const arTidy = B => { let p = null; [...B.children].forEach(x => { if (!x.matches('i.dv')) { if (x.matches('[data-k]')) p = x; return; } if (!p || p.matches('i.dv')) x.remove(); else p = x; }); const l = [...B.children].filter(x => x.matches('[data-k],i.dv')).pop(); if (l && l.matches('i.dv')) l.remove(); };
function nbSave() { const B = $('nbl'); if (!B) return; arTidy(B); S.nbl = nbNorm([...B.children].map(x => x.matches('i.dv') ? '|' : x.dataset.k).filter(Boolean)); save(); }
function nbDone() { if (!NBA.on) return; nbArr(false); toast('따라다니는 도구 배치를 이 기기에 저장했어요'); if (S.edit) nearSoon(); }
{ const w = f => (...a) => NBA.on ? undefined : f(...a); nearShow = w(nearShow); nearHide = w(nearHide); nearX = w(nearX); nearPut = w(nearPut); nearSoon = w(nearSoon); }

// 빈 곳 길게 누르기: 단추가 아닌 곳에서 0.5초 움직이지 않으면. 위 도구 줄이면 그 배치, 따라다니는 도구면 그 배치
{ let t = 0, p = null; const no = () => { clearTimeout(t); t = 0; p = null; }, which = e => { const T = e.target; if (!T.closest || TBA.on || NBA.on) return ''; if (T.closest('#fmt') && !T.closest('.tpop,.strip') && (!T.closest('button,[data-op],[data-act]') || T.closest(TBQ))) return 't'; const N = T.closest('#near'); return N && !T.closest('.nrx') && (!T.closest('button,[data-op],[data-act]') || T.closest('.nrm')) ? 'n' : ''; };   // 폰의 도구 줄에는 빈 곳이 거의 없어서, 길게 눌러 따로 하는 일이 없는 단추도 길게 누르면 배치 모드
  document.addEventListener('pointerdown', e => { no(); const w = e.button > 0 ? '' : which(e); if (!w) return; p = {x:e.clientX, y:e.clientY, id:e.pointerId}; t = setTimeout(() => { if (!p) return; p = null; buzz(); if (w === 't') tbArr(true); else nbArr(true); }, 500); });
  document.addEventListener('pointermove', e => { if (p && e.pointerId === p.id && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8) no(); }); ['pointerup', 'pointercancel'].forEach(k => document.addEventListener(k, no));
  document.addEventListener('contextmenu', e => { const w = which(e); if (!w) return; e.preventDefault(); if (!TOUCH) { if (w === 't') tbArr(true); else nbArr(true); } });
}
// 배치 모드의 손짓: 단추 끌기(줄 안에서, 줄과 서랍 사이) · 빈틈 누르기(선 만들기) · 선 누르기(지우기) · 완료 · 바깥 누르기(마치기)
// o: on 켜졌나 · area 온 자리 · bar 줄 · tail 줄 끝의 기준(그 앞에 넣음) · dr 서랍 · X 서랍에 갈 수 있는 키 · done · save
function arDrop(o) { o.save(); }
function arKit(o) {
  let d = null; const its = () => [...o.bar().children].filter(e => e.matches('[data-k],i.dv') && !e.classList.contains('tbo')), kids = () => its().filter(e => e.matches('[data-k]')), dv0 = () => { const i = document.createElement('i'); i.className = 'dv'; return i; };
  const gapAt = (x, y) => { const ks = its(); for (let i = 0; i + 1 < ks.length; i++) { const a = ks[i].getBoundingClientRect(), b = ks[i + 1].getBoundingClientRect(); if (Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) > 8) continue; if (x >= a.right - 4 && x <= b.left + 4 && y >= Math.min(a.top, b.top) - 6 && y <= Math.max(a.bottom, b.bottom) + 6) return [ks[i], ks[i + 1]]; } return null; };
  const inR = (el, x, y, m) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m; };
  document.addEventListener('pointerdown', e => {
    if (!o.on()) return; const A = o.area(), T = e.target; if (T.closest && T.closest('.tbdn')) { e.preventDefault(); e.stopPropagation(); o.done(); return; } if (!A || !A.contains(T)) { o.done(); return; } e.preventDefault(); e.stopPropagation();
    const B = o.bar(), D = o.dr(), b = T.closest('[data-k]'); if (b && (b.parentNode === B || D && b.parentNode === D)) { d = {b, parent:b.parentNode, next:b.nextElementSibling, id:e.pointerId, x:e.clientX, y:e.clientY}; try { b.setPointerCapture(e.pointerId); } catch (_) {} return; }
    const dv = T.closest('i.dv'); if (dv && dv.parentNode === B) { dv.remove(); buzz(); o.save(); return; }
    const g = gapAt(e.clientX, e.clientY); if (g && !g[0].matches('i.dv') && !g[1].matches('i.dv')) { const i = dv0(); B.insertBefore(i, g[1]); buzz(); o.save(); an(i, [{transform:'scaleY(0)'}, {transform:'none'}], 200); }
  }, true);
  document.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return; e.preventDefault(); if (!d.on) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return; d.on = 1; d.b.classList.add('tbmv'); buzz(); }
    const B = o.bar(), D = o.dr(), x = e.clientX, y = e.clientY, inD = !!D && o.X.includes(d.b.dataset.k) && inR(D.parentNode, x, y, 10); let par = null, ref = null;
    if (inD) { if (d.b.parentNode !== D) par = D; }   // 서랍으로: 맨 뒤에
    else if (d.b.parentNode === B || inR(B, x, y, 28)) { ref = kids().filter(q => q !== d.b).find(q => { const r = q.getBoundingClientRect(); return y < r.top || y <= r.bottom && x < (r.left + r.right) / 2; }) || o.tail(); if (d.b.parentNode !== B || ref !== d.b.nextElementSibling) par = B; }
    if (par) { const all = [...B.children, ...(D ? D.children : [])], was = new Map(all.map(q => [q, q.getBoundingClientRect()])), p0 = d.b.getBoundingClientRect(); par.insertBefore(d.b, ref); const p1 = d.b.getBoundingClientRect(); d.x += p1.left - p0.left; d.y += p1.top - p0.top; all.forEach(q => { if (q === d.b || !q.isConnected) return; const a = was.get(q), c = q.getBoundingClientRect(); if (a.left !== c.left || a.top !== c.top) an(q, [{transform:`translate(${a.left - c.left}px,${a.top - c.top}px)`}, {transform:'none'}], 220); }); buzz(); }
    d.b.style.transform = `translate(${x - d.x}px,${y - d.y}px) scale(1.12)`;
  }, true);
  // 움직이지 않고 뗀 단추: 가장자리(9px 안)를 누른 것이면 그쪽 빈틈에 선을 만든다. 손가락으로는 빈틈이 좁아서
  const edge = q => { const r = q.b.getBoundingClientRect(), x = q.x; if (x - r.left < 9) return [q.b.previousElementSibling, q.b]; if (r.right - x < 9) return [q.b, q.b.nextElementSibling]; return null; };
  const up = e => { if (!d || e.pointerId !== d.id) return; const q = d; d = null; q.b.classList.remove('tbmv'); if (!q.on) { if (q.b.parentNode !== o.bar()) return; const g = edge(q); if (g && g[0] && g[1] && g[0].matches('[data-k]') && g[1].matches('[data-k]')) { o.bar().insertBefore(dv0(), g[1]); buzz(); o.save(); } return; } const r = q.b.style.transform; q.b.style.transform = ''; an(q.b, [{transform:r || 'none'}, {transform:'none'}], 200); swEnd = Date.now();
    if (e.type === 'pointerup' && (q.parent !== q.b.parentNode || q.next !== q.b.nextElementSibling)) arDrop(o);
    else o.save();
  };
  document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', up, true);
  // 배치 모드에서는 줄의 어떤 단추도 일을 하지 않는다(글자 크기 끌기 · 문단 서식 끌기 · 색 고르기도)
  document.addEventListener('click', e => { const A = o.on() && o.area(); if (A && e.target.closest && A.contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener('touchmove', e => { if (o.on() && d && e.cancelable) e.preventDefault(); }, {passive:false, capture:true});
  document.addEventListener('keydown', e => { if (o.on() && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); o.done(); } }, true);
}
arKit({on:() => TBA.on, area:() => $('fmt'), bar:tbF2, tail:() => tbF2().querySelector('.mob'), dr:() => $('tbdi'), X:TBX, done:tbDone, save:tbSave});
arKit({on:() => NBA.on, area:() => $('near'), bar:() => $('nbl'), tail:() => null, dr:() => $('nbdi'), X:NBX, done:nbDone, save:nbSave});
// 펼친 '모두' 칸: 위 도구 줄에 지금 보이는 것은 뺀다(따라다니는 줄에서 펼칠 때는 그대로)
const TBG = [['in', '[data-op="in"]'], ['out', '[data-op="out"]'], ['al', '[data-act="alT"]'], ['lk', '[data-act="lkIn"]'], ['nx', '[data-op="nx"]'], ['plus', '[data-act="plus"]'], ['it', '[data-op="it"]'], ['un', '[data-op="un"]'], ['st', '[data-op="st"]'], ['og', '[data-op="og"]'], ['ff', '[data-act="tpG"][data-v="f"]'], ['sty', '[data-act="tpG"][data-v="s"]']];
const tbSeen = k => { const f = tbF2(), b = f && f.querySelector(`button[data-k="${k}"]`); return !!b && !!b.offsetWidth && getComputedStyle(b).display !== 'none'; };
{ const f = tpHtml; tpHtml = k => { const h = f(k); if (k !== 'm' || nrOn()) return h; const t = document.createElement('div'); t.innerHTML = h; const g = t.querySelector('.nrg'); if (!g) return h; TBG.forEach(([key, q]) => { if (tbSeen(key)) g.querySelectorAll(q).forEach(b => b.remove()); }); return t.innerHTML; }; }
