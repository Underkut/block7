/* ---------- 따라다니는 도구 하나로 끝내기 ----------
   HB 12/28 19:28 "따라다니기 모드인데 … 누르면 큰 차이 나지 않는 상단 툴바가 중복으로 … 그냥 따라가는 툴바 안에서 해결", "폰에서는 글자색, 형광펜색 모두 한 버튼에 드래그&떼기로", "내 색 제안은 어떻게 할지도", "네이티브 붙여넣기 등 툴바와 겹치는 문제"
   · … 를 누르면 위 도구 줄을 부르지 않고 그 자리에서 아래로 펼쳐진다(.nrx). 다시 누르면 접힌다. 서식과 글꼴도 그 칸 안에서 바뀌고 '‹' 로 돌아온다
   · 폰: 글자색과 형광펜은 단추 하나씩. 누르면 바로 색판이 펼쳐지고, 끌고 가서 떼는 색이 칠해진다(cdrag.js 와 같은 손짓). 넓은 화면은 색 점이 그대로 있다
   · 내 색: 이 낱말에 늘 쓰는 색이 있을 때만 맨 앞에 '내 색' 하나가 나온다. 한 번 톡이면 그 색. 여러 낱말을 고르면 색 몇 개와 개수. 이미 그 색이면 나오지 않는다. 늘 쓰는 색은 톡 한 번, 다른 색만 끌어서 고른다
   · 자리: 손가락일 때는 늘 쓰는 줄의 아래. 위쪽은 아이폰의 붙여넣기 · 복사 말풍선 자리라 비워 둔다. 아래가 모자라면 글을 그만큼 올리고, 그래도 모자라면 키보드 바로 위에 붙는다
   · 펼치면 첫 줄이 '도구 줄: 지금 방식', 글꼴, 접기로 바뀐다(12/29 HB "잘려서 맨 아래 안 보여"). 꼭 있어야 할 것이 맨 위라, 아래가 가려져도 방식을 바꾸고 접을 수 있다. 남은 칸은 두 줄. 더 있으면 아래가 흐려지고 화살표가 보인다
   · 링크의 띠(lkb)가 떠 있으면 나오지 않는다: 같은 자리에 둘이 뜨지 않게 */
let nrk = ''; const nrOne = () => lay() === 'one' && TOUCH, nrOn = () => near.on && S.tb === 'near' && !tbOn(), NRV = 62;
const nrOff = () => { if (!nrk) return; nrk = ''; tpk = ''; const x = $('nrx'); if (x) { x.hidden = true; x.innerHTML = ''; $('nrh').hidden = true; $('nrh').innerHTML = ''; } $('near').classList.remove('op', 'hd', 'mo'); };
{ const f = nearHide, g = nearX; nearHide = () => { f(); if (!near.on) nrOff(); }; nearX = no => { g(no); if (!near.on) nrOff(); }; }
nearShow = () => {
  if (S.tb !== 'near' || tbOn() || !S.edit || S.view || S.sheet || comp || $('menuWrap').firstChild) return; const s = sel(), k = nearKey(s); if (!k || k === near.no) return; if (lkT && flat(s)) return; near.key = k; const r = spots(L(), s)[0]; if (!r) return;
  const one = nrOne(), mul = !flat(s), dic = nt().k === 'dic', u = wordC(L(), r), now = un(L()[r[0]].m[r[1]]).c, sg = mul && !dic ? sugAt(L(), s) : [], rf = refsIn(L()[s.a[0]].t).filter(x => flat(s) && s.a[1] >= x.s).pop(), nx = L()[s.a[0] + 1], e = $('near'), vs = rf && !(nx && nx.b === 3), cs = [...new Set(sg.map(x => x[3]))].slice(0, 3);
  const my = sg.length ? `<button class="nrs" data-act="paintAll" aria-label="내 색 ${sg.length}곳 칠하기"><span>${cs.map(c => `<i style="--c:${C(c)}"></i>`).join('')}</span>내 색 ${sg.length}</button>` : one && !mul && !dic && u && u !== now ? `<button class="nrs" data-op="c${u}" aria-label="내 색, ${PN[u]}"><span><i style="--c:${C(u)}"></i></span>내 색</button>` : '';
  let col; if (one) col = `<button class="rb tcb" data-act="tpo" data-v="c" aria-label="글자색. 누른 채 끌어서 고르기" aria-expanded="false"><i></i></button><button class="rb hlb" data-act="tpo" data-v="k" aria-label="형광펜. 누른 채 끌어서 고르기" aria-expanded="false">${I('hlp')}<i></i></button>`;
  else { const top = {}; LEX.forEach(g => { top[g.c] = 10 - g.c; }); L().forEach(l => runs(l.t, l.m).forEach(x => { const c = un(x[1]).c; if (top[c]) top[c] += 3; })); const l = Object.keys(top).map(Number).sort((a, b) => (b === u) - (a === u) || top[b] - top[a]).slice(0, mul ? 3 : 4).sort((a, b) => (b === u) - (a === u) || byPO(a, b)); col = l.map((c, i) => `<button class="pc${!i && u ? ' us' : ''}" data-op="c${c}" style="--c:${C(c)}" aria-label="${PN[c]}${!i && u ? ', 이 낱말에 늘 쓰는 색' : ''}" ${!i && u ? tip('제안 색  ⌥₩') : ''}><i></i></button>`).join('') + `<button class="pc hq" data-op="k${S.hl || 6}" style="--c:var(--h${S.hl || 6})" aria-label="형광펜, ${PN[S.hl || 6]}" ${tip('형광펜  ⇧⌥H')}><i></i></button>`; }
  nrk = ''; e.classList.remove('op'); e.classList.toggle('n1', one); e.innerHTML = `<div class="nr1">${vs ? `<button class="rb tx" data-act="chipV">${esc(refName(rf, 1))} 넣기</button><i class="dv"></i>` : my}${col}<i class="dv"></i><button class="rb" data-op="bd" aria-label="굵게" style="font-weight:800">B</button><button class="rb szb" data-act="szT" aria-label="글자 크기. 누른 채 위아래로 끌면 커지고 작아져요"><b>17</b>${I('ud', 's')}</button>${one && (vs || my) ? '' : `<button class="rb" data-act="lkIn" aria-label="링크">${I('lnk', 's')}</button>`}<button class="rb nrm" data-act="tpo" data-v="m" aria-label="도구 모두 보기" aria-expanded="false">${I('dots', 's')}</button></div><div class="nrh" id="nrh" hidden></div><div class="nrx" id="nrx" hidden></div><i class="nrd" aria-hidden="true">${I('chev', 's')}</i>`;
  e.hidden = false; near.on = true; nearPut(); sync(); an(e, [{opacity:0, transform:'scale(.92)'}, {opacity:1, transform:'none'}], 220);
};
/* 펼친 칸의 첫 줄. 색판은 끌던 손가락이 누른 단추에 묶여 있어 도구를 그대로 둔다 */
function nrHead(k) {
  if (k === 's') return nrBk('문단 서식') + nrX(); if (k === 'f') return nrBk('글꼴') + nrX(); if (k !== 'm') return ''; const s = sel(), l = L()[s.a[0]] || {}, r = spots(L(), s), m = r.length ? un(L()[r[0][0]].m[r[0][1]]) : {};
  return `<button class="nrm2" data-act="tools">${I('gear', 's')}<span>도구 줄</span><b>${(TBS.find(x => x[0] === S.tb) || TBS[0])[1]}</b></button><button class="nrf" data-act="tpo" data-v="f"><span>글꼴</span><b>${(pvUse(), pvH(ffAt(l, m), 0))}</b></button>` + nrX();
}
/* 아래에 더 있는가 */
const nrMore = () => { const x = $('nrx'); if (x) $('near').classList.toggle('mo', !!nrk && !x.hidden && x.scrollHeight - x.scrollTop - x.clientHeight > 6); };
/* 펼친 칸 */
const nrX = () => `<button class="rb nrc" data-act="tpo" data-v="${nrk}" aria-label="접기">${I('chev', 's')}</button>`, nrBk = n => `<button class="nrb" data-act="tpo" data-v="m">${I('back', 's')}<span>${n}</span></button>`, nrB = (a, ic, n, x = '') => `<button class="nrt" ${a} ${x}>${ic[0] === '<' ? ic : I(ic)}<span>${n}</span></button>`;
function nrHtml(k) {
  const s = sel(), l = L()[s.a[0]] || {}, al = alOf(l) || 'l', on = styK(l); if (/^[ck]$/.test(k)) return tpHtml(k); if (k === 'f') return `<div class="tf">${tpHtml('f')}</div>`;
  if (k === 's') return `<div class="nrg g4">${STK.map(q => `<button class="nrt st" data-act="nrSt" data-v="${q}" aria-pressed="${q === on}"><b style="${styCss(q, nt(), 17)}">${STN[q]}</b></button>`).join('')}</div>`;
  const r = spots(L(), s), m = r.length ? un(L()[r[0][0]].m[r[0][1]]) : {}, P = v => `aria-pressed="${!!v}"`;
  return `<div class="nrg">${nrB('data-act="tpo" data-v="s"', 'chap', STN[on] || '서식')}${nrB('data-op="bul"', 'bul', '글머리', P(l.b > 0 && l.b < 3))}${nrB('data-op="num"', 'num', '번호', P(l.b === 5))}${nrB('data-op="in"', 'ind', '들여쓰기')}${nrB('data-op="out"', 'outd', '내어쓰기')}${nrB('data-act="alT"', al === 'c' ? 'alC' : al === 'r' ? 'alR' : 'alL', '정렬')}${nrB('data-act="lkIn"', 'lnk', '링크')}${nrB('data-op="it"', '<i class="gi">I</i>', '기울임', P(m.i && m.c !== 7))}${nrB('data-op="un"', '<i class="gu">U</i>', '밑줄', P(m.n & 1))}${nrB('data-op="st"', '<i class="gs">S</i>', '취소선', P(m.n & 2))}${nrB('data-op="og"', '<b class="fi c7">원어</b>', '원어 모양')}${nrB('data-op="nx"', 'cont', '이어 쓰기')}${nrB('data-act="coreT"', '<b class="fi">은<s>혜</s></b>', '조사 빼기', P(S.core))}${nrB('data-act="plus"', 'plus', '넣기')}</div>`;
}
function nrDraw(k) {
  const x = $('nrx'), e = $('near'); if (!x) return; const was = nrk; nrk = tpk = k; const y = was === k ? x.scrollTop : 0, H = $('nrh'), t = nrHead(k); H.innerHTML = t; H.hidden = !t; e.classList.toggle('hd', !!t); x.className = 'nrx t' + k; x.innerHTML = nrHtml(k); x.hidden = false; x.onscroll = nrMore; x.scrollTop = y; e.classList.add('op'); e.querySelectorAll('.nr1 [data-act="tpo"]').forEach(b => b.setAttribute('aria-expanded', String(b.dataset.v === k || b.dataset.v === 'm' && /^[sf]$/.test(k)))); nearPut(); nrMore(); if (!was) an(x, [{opacity:0, transform:'translateY(-6px)'}, {opacity:1, transform:'none'}], 220);
}
{ const f = tpDraw, g = tpX; tpDraw = k => { if (nrOn()) nrDraw(k); else { f(k); tpFit(); } }; tpX = () => { if (nrk) { const e = $('near'); nrOff(); e.querySelectorAll('.nr1 [aria-expanded]').forEach(b => b.setAttribute('aria-expanded', 'false')); if (near.on) nearPut(); return; } g(); }; }
{ const f = sync; sync = () => { f(); nrSync(); }; }
function nrSync() {
  if (!near.on || !S.edit) return; const e = $('near'), s = sel(), r = spots(L(), s), k = r.length ? un(L()[r[0][0]].m[r[0][1]]) : {}, a = e.querySelector('.tcb'), h = e.querySelector('.hlb'), q = hlOf(k), b = e.querySelector('.nr1 [data-op="bd"]'); if (a) { a.style.setProperty('--c', k.c ? C(k.c) : 'transparent'); a.classList.toggle('no', !k.c); } if (h) { h.style.setProperty('--c', `var(--h${q || S.hl || 6})`); h.setAttribute('aria-pressed', String(!!q)); } if (b) b.setAttribute('aria-pressed', String(!!k.b));
  const y = e.querySelector('.nrs[data-op]'); if (y && +y.dataset.op.slice(1) === k.c) { y.remove(); nearPut(); } e.querySelectorAll('.nrx .tpc .pc').forEach(p => { const o = p.dataset.op; p.setAttribute('aria-pressed', String(o[0] === 'c' ? +o.slice(1) === k.c && !!k.c : +o.slice(1) === q && !!q)); });
}
Object.assign(ACT, { nrSt(e) { runSty(e.dataset.v); if (nrk) nrDraw('m'); } });
{ const f = ACT.alT; ACT.alT = (...a) => { const r = f(...a); if (nrk === 'm') nrDraw('m'); return r; }; const c = ACT.coreT; ACT.coreT = (...a) => { const r = c(...a); if (nrk === 'm') nrDraw('m'); return r; }; }
/* 자리. 위로는 가지 않는다(손가락일 때): 쓰는 줄 위 NRV 만큼은 아이폰의 말풍선 자리 */
{ const f = nearPut; nearPut = () => {
  if (!TOUCH) { f(); return; } const e = $('near'), x = $('nrx'), P = pane.getBoundingClientRect(), s = sel(), r = spots(L(), s); if (!r.length) { nearHide(); return; }
  const box = () => { const b = r[0], z = r[r.length - 1], R = document.createRange(); let q = []; try { R.setStart(...at(ed.children[b[0]], b[1])); R.setEnd(...at(ed.children[z[0]], z[2])); q = [...(R.getClientRects ? R.getClientRects() : [])].filter(y => y.width > .5); } catch (_) {} if (!q.length) q = [ed.children[b[0]].getBoundingClientRect()]; return {t:Math.min(...q.map(y => y.top)), b:Math.max(...q.map(y => y.bottom)), m:q.length > 3 ? P.left + (P.width || 0) / 2 : (q[0].left + q[0].right) / 2}; };
  const [top, l0] = barLim(P), low = blLow(l0), gap = flat(s) ? 14 : 28, NR = nrk ? 4 : NRV; let q = box(); if (x) { x.style.maxHeight = ''; const h1 = (e.classList.contains('hd') ? $('nrh') : e.firstChild).offsetHeight || 46, all = low - top - h1 - 8, max = all - NR - Math.min(60, q.b - q.t) - gap; if (nrk) x.style.maxHeight = Math.max(Math.min(all, 104), Math.min(300, max)) + 'px'; } const h = e.offsetHeight || 48;
  let y = q.b + gap; if (y + h > low) { const d = Math.min(y + h - low, q.t - top - NR); if (d > 2) { near.lock = Date.now() + 500; main.scrollTop += d; q = box(); y = q.b + gap; } } if (y + h > low) y = low - h; y = Math.max(top, y);
  const W = e.offsetWidth || 300; e.style.top = y - P.top + 'px'; if (nrk) nrMore(); e.style.left = (nrk && lay() === 'one' ? 8 : Math.max(8, Math.min((P.width || 390) - W - 8, q.m - P.left - W / 2))) + 'px';
}; }
/* 위 도구 줄의 판: 남은 높이를 넘으면 안에서 민다 */
function tpFit() { const e = $('tpop'); if (!e || e.hidden) return; const F = $('fmt').getBoundingClientRect(), low = blLow(barLim(pane.getBoundingClientRect())[1]), t = F.top + (e.offsetTop || F.height), m = () => e.classList.toggle('mo', e.scrollHeight - e.scrollTop - e.clientHeight > 6); e.style.maxHeight = Math.max(110, low - t) + 'px'; e.onscroll = m; m(); }
if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (tpk && !nrk) tpFit(); else if (near.on) nearPut(); });
