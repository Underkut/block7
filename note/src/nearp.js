/* ---------- 따라다니는 도구 하나로 끝내기 ----------
   HB 12/28 19:28 "따라다니기 모드인데 … 누르면 큰 차이 나지 않는 상단 툴바가 중복으로 … 그냥 따라가는 툴바 안에서 해결", "폰에서는 글자색, 형광펜색 모두 한 버튼에 드래그&떼기로", "내 색 제안은 어떻게 할지도", "네이티브 붙여넣기 등 툴바와 겹치는 문제"
   HB 12/29 00:44 "조사빼기 우측에 두줄 슬라이더 버튼", "폰에서 펼쳐진 메뉴에서 한글 설명 다 빼", "... 버튼보다는 꺾쇠로 다시 접는다는 의미", "링크 버튼은 글머리 버튼으로 교체", "아직도 … 네이티브 툴바가 겹치는데", "버튼들은 다 기능이 제대로 적용이 안되는데?"
   · … 를 누르면 그 자리에서 아래로 펼쳐진다(.nrx). … 는 위로 접는 꺾쇠가 된다. 서식과 글꼴도 그 칸 안에서 바뀌고 '‹' 로 돌아온다
   · 펼친 칸은 여덟 칸 두 줄. 폰에서는 아이콘만(이름은 aria-label 과 꾹 누르기에), 넓은 화면은 이름도. 위 도구 줄의 … 판도 폰에서는 같은 칸이다
   · 폰: 글자색과 형광펜은 단추 하나씩. 누르면 바로 색판이 펼쳐지고, 끌고 가서 떼는 색이 칠해진다(cdrag.js 와 같은 손짓). 넓은 화면은 색 점이 그대로 있다
   · 내 색: 이 낱말에 늘 쓰는 색이 있을 때만 맨 앞에 하나가 나온다. 한 번 톡이면 그 색. 여러 낱말을 고르면 색 몇 개와 개수. 이미 그 색이면 나오지 않는다
   · 자리(nearPut): 아이폰의 말풍선(붙여넣기, 선택, 전체 선택)은 줄 바로 위에 뜨고, 위가 모자라면 아래에 뜬다. 페이지는 그것을 알 수 없다. 그래서 줄 아래(위가 모자랄 만하면 말풍선 한 칸을 더 띄워서) → 말풍선 자리보다 더 위 → 키보드 바로 위 순서로 비켜 앉는다. 접힌 도구를 놓으려고 글을 밀지 않는다: 말풍선은 제자리에 남고 글만 올라가 겹쳤다
   · 같은 커서를 한 번 더 톡 하거나 꾹 눌렀다 떼면 아이폰의 말풍선이 뜬다. 그때는 도구가 비킨다. 다시 톡 하거나 커서를 옮기면 돌아온다
   · 링크의 띠(lkb)가 떠 있으면 나오지 않는다: 같은 자리에 둘이 뜨지 않게 */
let nrk = ''; const nrOne = () => lay() === 'one' && TOUCH, nrOn = () => near.on && S.tb === 'near' && !tbOn(), NRV = 70;
const nrOff = () => { if (!nrk) return; nrk = ''; tpk = ''; const x = $('nrx'); if (x) { x.hidden = true; x.innerHTML = ''; } $('near').classList.remove('op', 'mo'); const b = $('near').querySelector('.nrm'); if (b) { b.dataset.v = 'm'; b.setAttribute('aria-label', '도구 모두 보기'); } };
{ const f = nearHide, g = nearX; nearHide = () => { f(); if (!near.on) nrOff(); }; nearX = no => { g(no); if (!near.on) nrOff(); }; }
nearShow = () => {
  if (S.tb !== 'near' || tbOn() || !S.edit || S.view || S.sheet || comp || $('menuWrap').firstChild) return; const s = sel(), k = nearKey(s); if (!k || k === near.no) return; if (lkT && flat(s)) return; near.key = k; const r = spots(L(), s)[0]; if (!r) return;
  const one = nrOne(), mul = !flat(s), dic = nt().k === 'dic', u = wordC(L(), r), now = un(L()[r[0]].m[r[1]]).c, sg = mul && !dic ? sugAt(L(), s) : [], rf = refsIn(L()[s.a[0]].t).filter(x => flat(s) && s.a[1] >= x.s).pop(), nx = L()[s.a[0] + 1], e = $('near'), vs = rf && !(nx && nx.b === 3), cs = [...new Set(sg.map(x => x[3]))].slice(0, 3);
  const my = sg.length ? `<button class="nrs" data-act="paintAll" aria-label="내 색 ${sg.length}곳 칠하기"><span>${cs.map(c => `<i style="--c:${C(c)}"></i>`).join('')}</span>내 색 ${sg.length}</button>` : one && !mul && !dic && u && u !== now ? `<button class="nrs" data-op="c${u}" aria-label="내 색, ${PN[u]}"><span><i style="--c:${C(u)}"></i></span>내 색</button>` : '';
  let col; if (one) col = `<button class="rb tcb" data-act="tpo" data-v="c" aria-label="글자색. 누른 채 끌어서 고르기" aria-expanded="false"><i></i></button><button class="rb hlb" data-act="tpo" data-v="k" aria-label="형광펜. 누른 채 끌어서 고르기" aria-expanded="false">${I('hlp')}<i></i></button>`;
  else { const top = {}; LEX.forEach(g => { top[g.c] = 10 - g.c; }); L().forEach(l => runs(l.t, l.m).forEach(x => { const c = un(x[1]).c; if (top[c]) top[c] += 3; })); const l = Object.keys(top).map(Number).sort((a, b) => (b === u) - (a === u) || top[b] - top[a]).slice(0, mul ? 3 : 4).sort((a, b) => (b === u) - (a === u) || byPO(a, b)); col = l.map((c, i) => `<button class="pc${!i && u ? ' us' : ''}" data-op="c${c}" style="--c:${C(c)}" aria-label="${PN[c]}${!i && u ? ', 이 낱말에 늘 쓰는 색' : ''}" ${!i && u ? tip('제안 색  ⌥₩') : ''}><i></i></button>`).join('') + `<button class="pc hq" data-op="k${S.hl || 6}" style="--c:var(--h${S.hl || 6})" aria-label="형광펜, ${PN[S.hl || 6]}" ${tip('형광펜  ⇧⌥H')}><i></i></button>`; }
  nrk = ''; e.classList.remove('op'); e.classList.toggle('n1', one); e.innerHTML = `<div class="nr1">${vs ? `<button class="rb tx" data-act="chipV">${esc(refName(rf, 1))} 넣기</button><i class="dv"></i>` : my}${col}<i class="dv"></i><button class="rb" data-op="bd" aria-label="굵게" style="font-weight:800">B</button><button class="rb szb" data-act="szT" aria-label="글자 크기. 누른 채 위아래로 끌면 커지고 작아져요"><b>17</b>${I('ud', 's')}</button><button class="rb" data-op="bul" aria-label="글머리">${I('bul')}</button><button class="rb nrm" data-act="tpo" data-v="m" aria-label="도구 모두 보기" aria-expanded="false">${I('dots', 's md')}${I('chev', 'mu')}</button></div><div class="nrx" id="nrx" hidden></div><i class="nrd" aria-hidden="true">${I('chev', 's')}</i>`;
  e.hidden = false; near.on = true; nearPut(); sync(); an(e, [{opacity:0, transform:'scale(.92)'}, {opacity:1, transform:'none'}], 220);
};
/* 아래에 더 있는가 */
const nrMore = () => { const x = $('nrx'); if (x) $('near').classList.toggle('mo', !!nrk && !x.hidden && x.scrollHeight - x.scrollTop - x.clientHeight > 6); };
/* 펼친 칸 */
const nrB = (a, ic, n, x = '') => `<button class="nrt" ${a} aria-label="${n}" ${x}>${ic[0] === '<' ? ic : I(ic)}<span>${n}</span></button>`, nrBk = () => nrB('data-act="tpo" data-v="m"', 'back', '뒤로'), nrH = k => k === 'p' ? 'Aa' : k === 't' ? 'T' : 'H' + k;
// 여덟 칸 두 줄. 조사 빼기 바로 오른쪽이 도구 줄 설정. 번호 줄이면 '1부터 다시' 가, 위 도구 줄에서 권할 색이 있으면 '내 색' 이 셋째 줄에 붙는다
function nrGrid(top) {
  const s = sel(), l = L()[s.a[0]] || {}, al = alOf(l) || 'l', on = styK(l), r = spots(L(), s), m = r.length ? un(L()[r[0][0]].m[r[0][1]]) : {}, P = v => `aria-pressed="${!!v}"`, nr = l.b === 5 && numLb(s.a[0]), c = top && nt().k !== 'dic' ? suggest(L()).length : 0;
  return `<div class="nrg">${top ? nrB('data-act="insHr"', 'line', '가로줄') : nrB('data-act="tpo" data-v="s"', `<b class="nh">${nrH(on)}</b>`, '문단 서식')}${nrB('data-op="num"', 'num', '번호', P(l.b === 5))}${nrB('data-op="in"', 'ind', '들여쓰기')}${nrB('data-op="out"', 'outd', '내어쓰기')}${nrB('data-act="alT"', al === 'c' ? 'alC' : al === 'r' ? 'alR' : 'alL', '정렬')}${nrB('data-act="lkIn"', 'lnk', '링크')}${nrB('data-op="nx"', 'cont', '이어 쓰기')}${nrB('data-act="plus"', 'plus', '넣기')}${nrB('data-op="it"', '<i class="gi">I</i>', '기울임', P(m.i && m.c !== 7))}${nrB('data-op="un"', '<i class="gu">U</i>', '밑줄', P(m.n & 1))}${nrB('data-op="st"', '<i class="gs">S</i>', '취소선', P(m.n & 2))}${nrB('data-op="og"', '<b class="nh og">אα</b>', '원어 모양', P(m.i && m.c === 7))}<button class="nrt nrf" data-act="tpo" data-v="f" aria-label="글꼴"><b>${(pvUse(), pvH(ffAt(l, m), 0))}</b><span>글꼴</span></button>${nrB('data-act="coreT"', '<b class="nh js">가<s>는</s></b>', '조사 빼기', P(S.core))}${nrB('data-act="tools"', 'gear', '도구 줄 설정')}${nr ? nrB('data-act="numRe"', 'nre', nr) : ''}${c ? nrB('data-act="paintAll"', 'drop', `내 색 칠하기 ${c}`) : ''}</div>`;
}
{ const f = tpHtml; tpHtml = k => k === 'm' && lay() === 'one' ? nrGrid(1) : f(k); }
function nrHtml(k) {
  const l = L()[sel().a[0]] || {}, on = styK(l); if (/^[ck]$/.test(k)) return tpHtml(k); if (k === 'f') return `<div class="nrg">${nrBk()}</div><div class="tf">${tpHtml('f')}</div>`;
  if (k === 's') return `<div class="nrg">${nrBk()}${['p', 't', '1', '2', '3', '4', '5'].map(q => nrB(`data-act="nrSt" data-v="${q}"`, `<b class="nh">${nrH(q)}</b>`, STN[q], `aria-pressed="${q === on}"`)).join('')}</div>`; return nrGrid();
}
function nrDraw(k) {
  const x = $('nrx'), e = $('near'); if (!x) return; const was = nrk; nrk = tpk = k; const y = was === k ? x.scrollTop : 0, M = e.querySelector('.nrm'); if (M) { M.dataset.v = /^[sf]$/.test(k) ? k : 'm'; M.setAttribute('aria-label', /^[msf]$/.test(k) ? '접기' : '도구 모두 보기'); } x.className = 'nrx t' + k; x.innerHTML = nrHtml(k); x.hidden = false; x.onscroll = nrMore; x.scrollTop = y; e.classList.add('op'); e.querySelectorAll('.nr1 [data-act="tpo"]').forEach(b => b.setAttribute('aria-expanded', String(b.dataset.v === k))); nearPut(); nrMore(); if (!was) an(x, [{opacity:0, transform:'translateY(-6px)'}, {opacity:1, transform:'none'}], 220);
}
{ const f = tpDraw, g = tpX; tpDraw = k => { if (nrOn()) nrDraw(k); else { f(k); tpFit(); } }; tpX = () => { if (nrk) { const e = $('near'); nrOff(); e.querySelectorAll('.nr1 [aria-expanded]').forEach(b => b.setAttribute('aria-expanded', 'false')); if (near.on) nearPut(); return; } g(); }; }
{ const f = sync; sync = () => { f(); nrSync(); }; }
function nrSync() {
  if (!near.on || !S.edit) return; const e = $('near'), s = sel(), r = spots(L(), s), k = r.length ? un(L()[r[0][0]].m[r[0][1]]) : {}, a = e.querySelector('.tcb'), h = e.querySelector('.hlb'), q = hlOf(k), b = e.querySelector('.nr1 [data-op="bd"]'), bl = e.querySelector('.nr1 [data-op="bul"]'), l0 = L()[s.a[0]] || {}; if (bl) bl.setAttribute('aria-pressed', String(l0.b > 0 && l0.b < 3)); if (a) { a.style.setProperty('--c', k.c ? C(k.c) : 'transparent'); a.classList.toggle('no', !k.c); } if (h) { h.style.setProperty('--c', `var(--h${q || S.hl || 6})`); h.setAttribute('aria-pressed', String(!!q)); } if (b) b.setAttribute('aria-pressed', String(!!k.b));
  const y = e.querySelector('.nrs[data-op]'); if (y && +y.dataset.op.slice(1) === k.c) { y.remove(); nearPut(); } e.querySelectorAll('.nrx .tpc .pc').forEach(p => { const o = p.dataset.op; p.setAttribute('aria-pressed', String(o[0] === 'c' ? +o.slice(1) === k.c && !!k.c : +o.slice(1) === q && !!q)); });
}
Object.assign(ACT, { nrSt(e) { runSty(e.dataset.v); if (nrk) nrDraw('m'); } });
{ const f = ACT.alT; ACT.alT = (...a) => { const r = f(...a); if (nrk === 'm') nrDraw('m'); return r; }; const c = ACT.coreT; ACT.coreT = (...a) => { const r = c(...a); if (nrk === 'm') nrDraw('m'); return r; }; }
/* 자리. 접힌 도구는 글을 밀지 않고 비켜 앉는다. 펼치면(…를 누른 손가락에 말풍선은 닫힌다) 글을 올려 판이 다 보이게 한다 */
{ const f = nearPut; nearPut = () => {
  if (!TOUCH) { f(); return; } const e = $('near'), x = $('nrx'), P = pane.getBoundingClientRect(), s = sel(), r = spots(L(), s); if (!r.length) { nearHide(); return; }
  const box = () => { const b = r[0], z = r[r.length - 1], R = document.createRange(); let q = []; try { R.setStart(...at(ed.children[b[0]], b[1])); R.setEnd(...at(ed.children[z[0]], z[2])); q = [...(R.getClientRects ? R.getClientRects() : [])].filter(y => y.width > .5); } catch (_) {} if (!q.length) q = [ed.children[b[0]].getBoundingClientRect()]; return {t:Math.min(...q.map(y => y.top)), b:Math.max(...q.map(y => y.bottom)), m:q.length > 3 ? P.left + (P.width || 0) / 2 : (q[0].left + q[0].right) / 2}; };
  const [top, l0] = barLim(P), low = blLow(l0), gap = flat(s) ? 14 : 28; let q = box(), y;
  if (nrk) {
    const h1 = e.firstChild.offsetHeight || 46, all = low - top - h1 - 8, max = all - 4 - Math.min(60, q.b - q.t) - gap; x.style.maxHeight = Math.max(Math.min(all, 100), Math.min(300, max)) + 'px'; const h = e.offsetHeight || 48;
    y = q.b + gap; if (y + h > low) { const d = Math.min(y + h - low, q.t - top - 4); if (d > 2) { near.lock = Date.now() + 500; main.scrollTop += d; q = box(); y = q.b + gap; } } if (y + h > low) y = low - h; y = Math.max(top, y);
  } else {
    if (x) x.style.maxHeight = ''; const h = e.offsetHeight || 48, sure = q.t - top >= (blind ? 110 : 24), dn = q.b + gap + (sure ? 0 : NRV), up = q.t - NRV - h, dk = low - h; y = dn + h <= low ? dn : up >= top ? up : dk >= q.b + 4 ? dk : top;
  }
  const W = e.offsetWidth || 300; e.style.top = y - P.top + 'px'; if (nrk) nrMore(); e.style.left = (nrk && lay() === 'one' ? 8 : Math.max(8, Math.min((P.width || 390) - W - 8, q.m - P.left - W / 2))) + 'px';
}; }
/* 아이폰의 말풍선이 뜰 손짓이면 비킨다: 커서가 그대로인 톡, 꾹 눌렀다 떼기 */
{ let d = null; const K = () => S.edit && S.tb === 'near' && TOUCH && !TC ? JSON.stringify(sel()) : '';
  ed.addEventListener('touchstart', e => { const t = e.touches[0]; d = e.touches.length === 1 && K() ? {k:K(), t:Date.now(), x:t.clientX, y:t.clientY, mv:0} : null; }, {passive:true});
  ed.addEventListener('touchmove', e => { if (d && Math.hypot(e.touches[0].clientX - d.x, e.touches[0].clientY - d.y) > 10) d.mv = 1; }, {passive:true}); ed.addEventListener('touchcancel', () => { d = null; });
  ed.addEventListener('touchend', () => { const q = d; d = null; if (!q) return; const lg = Date.now() - q.t > 450; setTimeout(() => { const k = K(); if (!k || !flat(sel()) || near.ty > q.t) return; if (lg ? q.mv && k === q.k : q.mv || k !== q.k) return; const w = nearKey(sel()); if (!w) return; if (!lg && near.no === w && !near.on) { near.no = near.key = ''; nearSoon(); } else { near.key = w; nearX(true); } }, lg ? 0 : 280); }, {passive:true}); }
/* 아이콘을 꾹 누르면 이름. 기울임, 밑줄, 취소선, 원어는 줄 전체에 칠해지면서 이름도 보인다 */
{ let t = 0, p = null; const no = () => clearTimeout(t); document.addEventListener('touchstart', e => { no(); const b = e.touches.length === 1 && e.target.closest && e.target.closest('.nrx .nrt,.tpop .nrt'); if (!b) return; p = e.touches[0]; const n = b.getAttribute('aria-label'), all = /^(it|un|st|og)$/.test(b.dataset.op || ''); t = setTimeout(() => { if (!all) hold(); toast(all ? n + ', 줄 전체' : n); }, 440); }, {passive:true}); ['touchend', 'touchcancel'].forEach(k => document.addEventListener(k, no, {passive:true})); document.addEventListener('touchmove', e => { if (p && Math.hypot(e.touches[0].clientX - p.clientX, e.touches[0].clientY - p.clientY) > 10) no(); }, {passive:true}); }
/* 위 도구 줄의 판: 남은 높이를 넘으면 안에서 민다 */
function tpFit() { const e = $('tpop'); if (!e || e.hidden) return; const F = $('fmt').getBoundingClientRect(), low = blLow(barLim(pane.getBoundingClientRect())[1]), t = F.top + (e.offsetTop || F.height), m = () => e.classList.toggle('mo', e.scrollHeight - e.scrollTop - e.clientHeight > 6); e.style.maxHeight = Math.max(110, low - t) + 'px'; e.onscroll = m; m(); }
if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (tpk && !nrk) tpFit(); else if (near.on) nearPut(); });
