/* ---------- 도구 줄에서 펼치는 칸 ----------
   HB 12/28 19:28 "따라가는 툴바 안에서 해결", "폰에서는 글자색, 형광펜색 모두 한 버튼에 드래그&떼기로" · 12/29 00:44 "꺾쇠로 다시 접는다는 의미", "링크 버튼은 글머리 버튼으로", "네이티브 툴바가 겹치는데"
   HB 12/29 01:48 "툴바 디자인과 레이아웃도 투박하고 모션, 애니메이션도 없이", "모두 한글 설명 다 빼줘", "접기펴기 버튼이 움직일 때 위치도 달라지고", "닫으면 항상 이전 메뉴가 나오도록"
   · 어느 방식이든(따라다니기, 상단 고정, 자동 숨김, 꺼내쓰기) 칸은 같은 것을 쓴다: tpHtml(k). 아이콘만 있고 이름은 aria-label 과 꾹 누르기(폰), 마우스를 올렸을 때(맥)에만
     m 모두 · s 서식 · f 글꼴 · c 글자색 · k 형광펜 · z 크기 · b 글머리 모양 · i 넣기
   · 맨 오른쪽 단추 하나가 여닫는 일을 모두 한다. 아래 꺾쇠(펼치기) → 위 꺾쇠(접기) → 안쪽 칸에서는 왼쪽 꺾쇠(앞 칸으로). 그 자리에서 그림만 돌아간다
   · 줄은 움직이지 않는다: 펼칠 때 줄(near.y)을 붙박아 두고 칸만 아래로, 자리가 모자라면 위로 자란다. 글을 가리면 글이 비킨다(near.sc). 접으면 글도 제자리로
   · 폰의 줄은 늘 같은 너비(양 끝 8px)다. 넓은 화면은 칸과 같은 너비
   · 내 색: 이 낱말에 늘 쓰는 색이 있을 때만 맨 앞에 물방울 하나. 여러 낱말을 고르면 개수
   · 자리(nearPut): 아이폰의 말풍선은 줄 바로 위에 뜨고 위가 모자라면 아래에 뜬다. 페이지는 그것을 알 수 없다. 그래서 줄 아래(위가 모자랄 만하면 한 칸 더 띄워서) → 말풍선 자리보다 더 위 → 키보드 바로 위 순서로 비켜 앉는다. HB 01:48 "안 겹치는 것 같아"
   · 같은 커서를 한 번 더 톡 하거나 꾹 눌렀다 떼면 아이폰의 말풍선이 뜬다. 그때는 도구가 비킨다
   · 링크의 띠(lkb)가 떠 있으면 나오지 않는다 */
var nrk = '', tpF = ''; const nrOne = () => lay() === 'one' && TOUCH, nrOn = () => near.on && S.tb === 'near' && !tbOn(), NRV = 70, NRT = 320, tpP = () => nrOn() || lay() === 'one' || !!tpk;
Object.assign(ICON, {wd1:'<path d="M2.75 12H5.25M18.75 12H21.25"/><rect x="7.75" y="7.25" width="8.5" height="9.5" rx="2.75"/>', ln1:'<path d="M5.5 4.75H18.5M5.5 19.25H18.5"/><rect x="2.75" y="8.25" width="18.5" height="7.5" rx="2.75"/>', pg1:'<rect x="4.75" y="2.75" width="14.5" height="18.5" rx="3.5"/><path d="M8.75 8H15.25M8.75 12H15.25M8.75 16H12.5"/>'});
/* 떠나는 것은 그 자리에서 옅어진다 */
function fadeOff(e, k, ms = 170) { if (!e || calm() || !e.animate || !e.offsetWidth) return; const c = e.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); c.classList.add('gho'); c.inert = true; c.setAttribute('aria-hidden', 'true'); (e.closest('#menuWrap') ? app : e.parentNode).appendChild(c); an(c, k || [{opacity:1}, {opacity:0, transform:'translateY(4px) scale(.985)'}], ms).onfinish = () => c.remove(); }
// 같은 칸을 다시 그릴 때: 단추를 갈아 끼우지 않고 달라진 것만 바꿔서, 눌림과 켜짐이 끊기지 않고 이어진다
function morph(a, html) { const t = document.createElement('div'); t.innerHTML = html; const go = (x, y) => { if (x.children.length !== y.children.length || !y.children.length || /^(BUTTON|svg|B|I)$/i.test(y.tagName)) { if (x.innerHTML !== y.innerHTML) x.innerHTML = y.innerHTML; } else [...y.children].forEach((q, i) => { const p = x.children[i]; if (p.tagName !== q.tagName) { p.replaceWith(q.cloneNode(true)); return; } go(p, q); }); if (x !== a) { [...y.attributes].forEach(z => { if (x.getAttribute(z.name) !== z.value) x.setAttribute(z.name, z.value); }); [...x.attributes].forEach(z => { if (!y.hasAttribute(z.name)) x.removeAttribute(z.name); }); } }; go(a, t); }

/* ----- 칸의 내용 ----- */
const nrP = v => `aria-pressed="${!!v}"`, nrB = (a, ic, n, x = '') => `<button class="nrt" ${a} aria-label="${n}" ${tip(n)} ${x}>${ic[0] === '<' ? ic : I(ic)}</button>`;
const segI = (act, l, v) => { const i = Math.max(0, l.findIndex(x => x[0] === v)); return `<div class="seg sgi" style="--n:${l.length};--i:${i}"><span class="pill"></span>${l.map(([k, ic, n]) => `<button data-act="${act}" data-v="${k}" aria-pressed="${k === v}" aria-label="${n}" ${tip(n)}>${I(ic)}</button>`).join('')}</div>`; };
const nrCur = () => { const s = sel(), l = L()[s.a[0]] || {}, r = L()[s.a[0]] ? spots(L(), s) : []; return {s, l, m:r.length ? un(L()[r[0][0]].m[r[0][1]]) : {}}; };
// 여덟 칸 두 줄. 조사 빼기 바로 오른쪽이 도구 줄 설정. 번호 줄이면 '1부터 다시', 위 도구 줄에서 권할 색이 있으면 '내 색' 이 셋째 줄에 붙는다
function nrGrid() {
  const top = !nrOn(), {s, l, m} = nrCur(), al = alOf(l) || 'l', nr = l.b === 5 && numLb(s.a[0]), c = top && nt().k !== 'dic' ? suggest(L()).length : 0;
  return `<div class="nrg">${top ? nrB('data-act="insHr"', 'line', '가로줄') : nrB('data-act="tpG" data-v="s"', `<b class="nh">${nrH(styK(l))}</b>`, '문단 서식')}${nrB('data-op="num"', 'num', '번호', nrP(l.b === 5))}${nrB('data-op="in"', 'ind', '들여쓰기')}${nrB('data-op="out"', 'outd', '내어쓰기')}${nrB('data-act="alT"', al === 'c' ? 'alC' : al === 'r' ? 'alR' : 'alL', '정렬')}${nrB('data-act="lkIn"', 'lnk', '링크')}${nrB('data-op="nx"', 'cont', '이어 쓰기')}${nrB('data-act="plus"', 'plus', '넣기')}${nrB('data-op="it"', '<i class="gi">I</i>', '기울임', nrP(m.i && m.c !== 7))}${nrB('data-op="un"', '<i class="gu">U</i>', '밑줄', nrP(m.n & 1))}${nrB('data-op="st"', '<i class="gs">S</i>', '취소선', nrP(m.n & 2))}${nrB('data-op="og"', '<b class="nh og">αא</b>', '원어 모양', nrP(m.i && m.c === 7))}<button class="nrt nrf" data-act="tpG" data-v="f" aria-label="글꼴" ${tip('글꼴')}><b>${(pvUse(), pvH(ffAt(l, m), 0))}</b></button>${nrB('data-act="coreT"', '<b class="nh js">조사<br>빼기</b>', '조사 빼기', nrP(S.core))}${nrB('data-act="tools"', 'gear', '도구 줄 설정')}${nrB('data-act="nrIn" data-v="cp"', 'copy', '복사 블럭', nrP(l.x === 'cp'))}${nr ? nrB('data-act="numRe"', 'nre', nr) : ''}${c ? nrB('data-act="paintAll"', `${I('drop')}<small>${c}</small>`, `내 색 칠하기 ${c}곳`) : ''}</div>`;
}
const nrSty = () => { const {l} = nrCur(), on = styK(l), own = !atom(l) && (l.t || '').trim(); return `<div class="nrg n9">${['p', '1', '2', '3', '4', '5'].map(q => nrB(`data-act="nrSt" data-v="${q}"`, `<b class="nh">${nrH(q)}</b>`, STN[q], nrP(q === on))).join('')}${nrB('data-act="nrStF"', 'drop', '지금 줄 모양으로 이 서식 바꾸기', own ? '' : 'disabled')}${nrB('data-act="nrSets"', 'gear', '서식 세트')}</div><div class="lhp">${lhRow()}${segI('lhK', [['a', 'pgs', '모든 노트에'], ['n', 'pg1', '이 노트에만']], lhS0().k)}</div>`; };
// 크기: 첫 칸은 이 서식의 보통 크기, 맨 아래 다섯은 프리셋(⌘⇧6 7 8 9 0)
function nrSz() { const q = szSpots(zWhole), l = L()[q ? q.i : 0], B = Math.round(pxBase(l)), n = q && q.r.length ? pxAt(L(), q.r) : B, b = (p, c, x = '') => `<button class="nrz ${c}" data-act="szGo" data-v="${p}" aria-pressed="${p === n}" ${x}>${p}</button>`; return `<div class="nrg n10">${b(B, 'b0', `aria-label="보통 크기 ${B}"`)}${PXS.filter(p => p !== B).map(p => b(p, '')).join('')}</div><div class="nrg n5">${zpv().map((p, i) => b(p, 'zp', `aria-label="프리셋 ${i + 1}, ${p}"`)).join('')}</div>`; }
const NRI = {bible:'성경 구절', p:'핵심 문장', q:'인용', e:'예화', memo:'나만 보기', cp:'복사 블럭', img:'이미지', tb:'표', dw:'손그림', say:'말로 고치기', ask:'AI', file:'파일', drv:'Google 드라이브', mon:'monday', gn:'구글 노트북', yt:'유튜브', hr:'가로줄', todo:'할 일'};
const nrIns = () => `<div class="nrg n5 ni">${INS.filter(x => NRI[x[0]]).map(x => { const g = x[0] === 'drv' ? lgo('drv', '') : x[0] === 'mon' ? lgo('mon', '') : ''; return `<button class="nri" data-act="nrIn" data-v="${x[0]}" aria-label="${x[2]}">${g || I(x[1])}<span>${NRI[x[0]]}</span></button>`; }).join('')}</div>`;
let tpBu = null; const nrBul = () => { const q = tpBu || {on:''}; return `<div class="nrg n9">${BULS.map(c => nrB(`data-act="nrBu" data-v="${c}"`, `<b class="nh bg">${c}</b>`, `글머리 ${c}`, nrP(c === q.on))).join('')}</div>`; };
const nrHd = k => k === 'f' ? segI('ffSc', [['w', 'wd1', flat(sel()) ? '낱말에만' : '고른 글에만'], ['l', 'ln1', '줄 전체에'], ['n', 'pg1', '노트 전체에']], S.fsc) + `<button class="rb ffpv" data-act="ffPv" aria-pressed="${!!S.ffp}" aria-label="예시 문장" ${tip('예시 문장')}>${I('scrib')}</button>` : k === 'z' ? segI('szSc', [['w', 'wd1', flat(sel()) ? '낱말에만' : '고른 글에만'], ['l', 'ln1', '줄 전체에']], zWhole ? 'l' : 'w') : '';
{ const f = tpHtml; tpHtml = k => { const h = {m:nrGrid, s:nrSty, z:nrSz, i:nrIns, b:nrBul}[k], hd = !nrOn() && nrHd(k); return (hd ? `<div class="nrh">${hd}</div>` : '') + (h ? h() : f(k)); }; }

/* ----- 따라다니는 줄 ----- */
const nrOff = () => { near.sc = 0; if (!nrk) return; nrk = tpk = tpF = ''; const e = $('near'), x = $('nrx'); if (x) { x.hidden = true; x.innerHTML = ''; } e.classList.remove('op', 'mo', 'up'); nrSt(); };
{ const f = nearHide, g = nearX, wr = h => (...a) => { const e = $('near'), on = near.on; if (on && e.animate) { const c = e.cloneNode(true); h(...a); if (!near.on) { c.hidden = false; e.parentNode.appendChild(c); fadeOff(c, null, 150); c.remove(); } } else h(...a); if (!near.on) nrOff(); }; nearHide = wr(f); nearX = wr(g); }
// 접힌 줄의 왼쪽 묶음. 단추의 차례와 구분선은 기기마다 S.nbl(tbar.js 의 nbNorm). ar: 배치 모드(고른 글을 보지 않고 단추만)
function nrIt(one, mul, u) {
  const top = {}; LEX.forEach(g => { top[g.c] = 10 - g.c; }); L().forEach(l => runs(l.t, l.m).forEach(x => { const c = un(x[1]).c; if (top[c]) top[c] += 3; })); const l = Object.keys(top).map(Number).sort((a, b) => (b === u) - (a === u) || top[b] - top[a]).slice(0, mul ? 3 : 4).sort((a, b) => (b === u) - (a === u) || byPO(a, b)), hl = S.hl || 6;
  return {tc:`<button class="rb tcb" data-k="tc" data-act="tpo" data-v="c" aria-label="글자색${one ? '. 누른 채 끌어서 고르기' : ''}" aria-expanded="false" ${tip('글자색')}><i></i></button>`,
    hl:one ? `<button class="rb hlb" data-k="hl" data-act="tpo" data-v="k" aria-label="형광펜. 누른 채 끌어서 고르기" aria-expanded="false">${I('hlp')}<i></i></button>` : `<button class="pc hq" data-k="hl" data-op="k${hl}" style="--c:var(--h${hl})" aria-label="형광펜, ${PN[hl]}" ${tip('형광펜  ⇧⌥H')}><i></i></button>`,
    pal:`<span class="nrp" data-k="pal" aria-label="글자색 여럿">${l.map((c, i) => `<button class="pc${!i && u ? ' us' : ''}" data-op="c${c}" style="--c:${C(c)}" aria-label="${PN[c]}${!i && u ? ', 이 낱말에 늘 쓰는 색' : ''}" ${!i && u ? tip('제안 색  ⌥₩') : ''}><i></i></button>`).join('')}</span>`,
    bd:`<button class="rb" data-k="bd" data-op="bd" aria-label="굵게" ${tip('굵게')}><b class="nb1">B</b></button>`, sz:`<button class="rb szb" data-k="sz" data-act="szT" aria-label="글자 크기. 누른 채 위아래로 끌면 커지고 작아져요" ${tip('글자 크기')}><b>17</b>${I('ud', 's')}</button>`, bul:`<button class="rb" data-k="bul" data-op="bul" aria-label="글머리" ${tip('글머리')}>${I('bul')}</button>`};
}
function nrBar(ar) {
  const one = nrOne(), ls = nbNorm(S.nbl), row = it => ls.map(k => k === '|' ? '<i class="dv"></i>' : it[k] || '').join('');
  if (ar) return row(nrIt(one, false, 0));
  const s = sel(), r = spots(L(), s)[0], mul = !flat(s), dic = nt().k === 'dic', u = r ? wordC(L(), r) : 0, now = r ? un(L()[r[0]].m[r[1]]).c : 0, sg = mul && !dic ? sugAt(L(), s) : [], rf = refsIn(L()[s.a[0]].t).filter(x => flat(s) && s.a[1] >= x.s).pop(), nx = L()[s.a[0] + 1], vs = rf && !(nx && nx.b === 3), c0 = sg.length ? sg[0][3] : u;
  const my = sg.length ? `<button class="nrs" data-act="paintAll" style="--c:${C(c0)}" aria-label="내 색 ${sg.length}곳 칠하기" ${tip('내 색 칠하기')}>${I('drop')}<b>${sg.length}</b></button>` : one && !mul && !dic && u && u !== now ? `<button class="nrs" data-op="c${u}" style="--c:${C(u)}" aria-label="내 색, ${PN[u]}">${I('drop')}</button>` : '';
  return `${vs ? `<button class="rb tx" data-act="chipV" aria-label="${esc(refName(rf, 1))} 넣기" ${tip('이 구절 넣기')}>${I('book')}<span>${esc(refName(rf, 1))}</span></button>` : my}${row(nrIt(one, mul, u))}`;
}
nearShow = () => {
  if (S.tb !== 'near' || tbOn() || !S.edit || S.view || S.sheet || comp || $('menuWrap').firstChild) return; const s = sel(), k = nearKey(s); if (!k || k === near.no) return; if (lkT && flat(s)) return; near.key = k; if (!spots(L(), s)[0]) return; const e = $('near'), one = nrOne();
  nrk = tpk = tpF = ''; near.sc = 0; e._hd = ''; e.classList.remove('op', 'up', 'mo'); e.classList.toggle('n1', one); e.classList.toggle('nw', !one); e.innerHTML = `<div class="nr1"><div class="nrl">${nrBar()}</div>${MMB('nrm', '도구 모두 보기')}</div><div class="nrx" id="nrx" hidden></div>`;
  e.hidden = false; near.on = true; nearPut(); if (!near.on) return; sync(); an(e, [{opacity:0, transform:'translateY(6px) scale(.975)'}, {opacity:1, transform:'none'}], 260);
};
/* 아래에 더 있는가 */
const nrMore = () => { const x = $('nrx'); if (x) $('near').classList.toggle('mo', !!nrk && !x.hidden && x.scrollHeight - x.scrollTop - x.clientHeight > 6); };
/* 맨 오른쪽 단추의 모습 */
function nrSt() { const st = !tpk || tpk === 'q' ? '' : tpF ? 'bk' : 'up'; document.querySelectorAll('#near .nrm,.fmt .mob').forEach(b => { b.dataset.st = st; b.setAttribute('aria-expanded', String(!!st)); b.setAttribute('aria-label', st === 'bk' ? '앞 메뉴로' : st ? '접기' : '도구 모두 보기'); }); document.querySelectorAll('#near .nr1 [data-act="tpo"]:not(.nrm),.fmt [data-act="tpo"]:not(.mob)').forEach(b => b.setAttribute('aria-expanded', String(!!tpk && b.dataset.v === tpk))); }
const nrHt = x => x.hidden ? 0 : x.getBoundingClientRect().height, nrStop = x => { if (x._a && x._a.cancel) x._a.cancel(); x._a = null; };
function nrDraw(k, dir = 1) {
  const x = $('nrx'), e = $('near'); if (!x) return; const was = nrk, h0 = nrHt(x), sd0 = e.classList.contains('up'), hd = nrHd(k), H = e.querySelector('.nrl'); nrk = tpk = k;
  if (was === k) { morph(x.firstChild, tpHtml(k)); if (hd) morph(H, hd); nrSt(); nrRoom(); nrMore(); return; }
  nrStop(x); if (hd || e._hd) { H.innerHTML = hd || nrBar(); an(H, [{opacity:0, transform:`translateX(${dir * 14}px)`}, {opacity:1, transform:'none'}], 280); } e._hd = hd ? k : ''; x.className = 'nrx t' + k; x.innerHTML = `<div class="nrc">${tpHtml(k)}</div>`; x.hidden = false; x.onscroll = nrMore; x.scrollTop = 0; e.classList.add('op'); nrRoom(); nrSt(); nrMore();
  const h1 = nrHt(x), h = sd0 === e.classList.contains('up') ? h0 : 0; if (h !== h1) x._a = an(x, [{height:h + 'px', overflow:'hidden'}, {height:h1 + 'px', overflow:'hidden'}], NRT); an(x.firstChild, [{opacity:0, transform:was ? `translateX(${dir * 20}px)` : `translateY(${e.classList.contains('up') ? 8 : -8}px)`}, {opacity:1, transform:'none'}], NRT);
}
// 접기: 줄은 그대로, 칸만 스르르. 비켰던 글도 제자리로
function nrFold() {
  const x = $('nrx'), e = $('near'); if (!x) return; const h = nrHt(x), up = e.classList.contains('up'); nrStop(x); nrk = tpk = tpF = ''; if (e._hd) { e._hd = ''; const H = e.querySelector('.nrl'); H.innerHTML = nrBar(); an(H, [{opacity:0, transform:'translateX(-14px)'}, {opacity:1, transform:'none'}], 280); } e.classList.remove('op', 'mo'); nrSt(); if (near.sc) nrScr(-near.sc); near.sc = 0;
  an(x.firstChild, [{opacity:1}, {opacity:0, transform:`translateY(${up ? 6 : -6}px)`}], 200, {fill:'forwards'}); const a = an(x, [{height:h + 'px', overflow:'hidden'}, {height:'0px', overflow:'hidden'}], 280, {fill:'forwards'}), end = () => { if (nrk) return; x.hidden = true; x.innerHTML = ''; x.style.maxHeight = ''; nrStop(x); nrPin(); }; if (a.animate !== undefined || a.cancel) x._a = a; a.onfinish = end;
}
const nrPin = () => { const e = $('near'), P = pane.getBoundingClientRect(); e.classList.remove('up'); e.style.bottom = 'auto'; e.style.top = near.y - P.top + 'px'; };
// 글을 d 만큼 비키게. 칸이 자라는 것과 같은 빠르기로
function nrScr(d) { const y = main.scrollTop; near.lock = Date.now() + 760; main.scrollTop = y + d; const r = main.scrollTop - y; if (r) an(main.firstElementChild, [{transform:`translateY(${r}px)`}, {transform:'none'}], NRT); return r; }
const nrBox = () => { const r = spots(L(), sel()); if (!r.length) { const q = ed.children[sel().a[0]]; if (!q) return null; const b = q.getBoundingClientRect(); return {t:b.top, b:b.bottom, m:(b.left + b.right) / 2}; } const b = r[0], z = r[r.length - 1], R = document.createRange(), P = pane.getBoundingClientRect(); let q = []; try { R.setStart(...at(ed.children[b[0]], b[1])); R.setEnd(...at(ed.children[z[0]], z[2])); q = [...(R.getClientRects ? R.getClientRects() : [])].filter(y => y.width > .5); } catch (_) {} if (!q.length) q = [ed.children[b[0]].getBoundingClientRect()]; return {t:Math.min(...q.map(y => y.top)), b:Math.max(...q.map(y => y.bottom)), m:q.length > 3 ? P.left + (P.width || 0) / 2 : (q[0].left + q[0].right) / 2}; };
/* 펼친 칸의 자리: 줄은 near.y 에 그대로. 아래와 위 가운데 다 들어가는 쪽(지금 쪽을 먼저), 둘 다 모자라면 넓은 쪽에서 안을 민다 */
function nrRoom() {
  const x = $('nrx'), e = $('near'), P = pane.getBoundingClientRect(), [top, l0] = barLim(P), low = blLow(l0), H = near.h || 44; if (near.y + H > low) { near.y = Math.max(top, low - H); } if (near.y < top) near.y = top; x.style.maxHeight = 'none'; const n = x.firstChild.offsetHeight || 90, q = nrBox(), dn = low - near.y - H, up = near.y - top, was = e.classList.contains('op') && e._sd, bl = !q || near.y >= q.b - 6;
  const sd = was === 'u' && up >= n ? 'u' : was === 'd' && dn >= n ? 'd' : bl ? dn >= n || dn >= up ? 'd' : 'u' : up >= n || up > dn ? 'u' : 'd', hh = Math.max(40, Math.min(n, sd === 'd' ? dn : up)); e._sd = sd; e.classList.toggle('up', sd === 'u'); x.style.maxHeight = hh + 'px'; if (sd === 'd') { e.style.bottom = 'auto'; e.style.top = near.y - P.top + 'px'; } else { e.style.top = 'auto'; e.style.bottom = P.bottom - near.y - H + 'px'; }
  if (!q) return; const a = sd === 'd' ? near.y : near.y - hh, z = sd === 'd' ? near.y + H + hh : near.y + H, g = 8; if (q.b + g <= a || q.t - g >= z) return; const d1 = q.b + g - a, d2 = z + g - q.t, ok1 = q.t - d1 >= top - 2, ok2 = q.b + d2 <= low + 2 && main.scrollTop >= d2; if (!ok1 && !ok2 && q.b - q.t > 90) return; near.sc = (near.sc || 0) + nrScr(ok2 && (!ok1 || d2 < d1) ? -d2 : d1);
}
{ const f = tpDraw, g = tpX;
  tpDraw = (k, dir = 1) => {
    if (nrOn()) { nrDraw(k, dir); return; } const e = $('tpop'), was = tpk, h0 = e.hidden ? 0 : e.getBoundingClientRect().height, lf = [e.style.left, e.style.right]; if (was === k && !e.hidden && e.firstElementChild) { const y = e.scrollTop; morph(e, tpHtml(k)); e.scrollTop = y; tpFit(); nrSt(); return; }
    if (e._a && e._a.cancel) e._a.cancel(); f(k); if (was && tpF && lf[0]) { e.style.left = lf[0]; e.style.right = lf[1]; } tpFit(); nrSt(); const h1 = e.getBoundingClientRect().height; e._a = was && h0 ? an(e, [{height:h0 + 'px', overflow:'hidden'}, {height:h1 + 'px', overflow:'hidden'}], NRT) : an(e, [{opacity:0, transform:'translateY(-8px) scale(.985)'}, {opacity:1, transform:'none'}], 280); if (was) [...e.children].forEach(c => an(c, [{opacity:0, transform:`translateX(${dir * 20}px)`}, {opacity:1, transform:'none'}], NRT));
  };
  tpX = () => { if (nrk) { nrFold(); return; } const e = $('tpop'); if (tpk && e && !e.hidden) fadeOff(e, [{opacity:1}, {opacity:0, transform:'translateY(-6px) scale(.985)'}], 190); g(); tpF = ''; nrSt(); }; }
/* 한 걸음: 들어갈 때 앞 칸을 적어 두고, 닫으면 그리로 돌아간다 */
function tpGo(k) { const p = tpk; if (!p || p === k) tpF = p === k ? tpF : ''; else tpF = p === 'm' ? 'm' : tpF; if (!S.edit) startEdit(); olShut(); tpDraw(k); sync(); }   // 펼친 도구가 목차의 머리를 가리지 않게 목차는 들어간다
function tpB() { if (!tpk) return; if (tpF && tpF !== tpk) { const k = tpF; tpF = ''; tpDraw(k, -1); sync(); } else tpX(); }
{ const f = sync; sync = () => { f(); nrSync(); }; }
function nrSync() {
  if (!S.edit || TC && !tcx) return; const x = nrOn() ? $('nrx') : $('tpop'), {l:l0, m:k} = nrCur(), q = hlOf(k); if (x && !x.hidden) x.querySelectorAll('.tpc .pc[data-op]').forEach(p => { const o = p.dataset.op; p.setAttribute('aria-pressed', String(o[0] === 'c' ? +o.slice(1) === k.c && !!k.c : +o.slice(1) === q && !!q)); });
  if (!near.on) return; const e = $('near'), a = e.querySelector('.tcb'), h = e.querySelector('.hlb'), b = e.querySelector('.nr1 [data-op="bd"]'), bl = e.querySelector('.nr1 [data-op="bul"]'); if (bl) bl.setAttribute('aria-pressed', String(l0.b > 0 && l0.b < 3)); if (a) { a.style.setProperty('--c', k.c ? C(k.c) : 'transparent'); a.classList.toggle('no', !k.c); } if (h) { h.style.setProperty('--c', `var(--h${q || S.hl || 6})`); h.setAttribute('aria-pressed', String(!!q)); } if (b) b.setAttribute('aria-pressed', String(!!k.b));
  const y = e.querySelector('.nrs[data-op]'); if (y && +y.dataset.op.slice(1) === k.c) y.remove();
}
Object.assign(ACT, {
  tpo(e) { const k = e.dataset.v; if (/^[ck]$/.test(k) && k === cdV && Date.now() - cdT < 700) { cdT = 0; return; } if (e.matches('.nrm,.mob') ? tpk && tpk !== 'q' : tpk === k) { tpB(); return; } tpGo(k); }, tpG(e) { tpGo(e.dataset.v); },
  nrSt(e) { runSty(e.dataset.v); if (tpk === 's') tpB(); }, nrStF() { styFrom(L()[sel().a[0]].i); }, nrSets() { tpX(); nearX(); sheet({k:'sets'}); }, nrBu(e) { const q = tpBu; if (q) q.set(e.dataset.v); if (tpk === 'b') tpB(); }, nrIn(e) { const k = e.dataset.v; tpX(); insDo(k); },
  szSc(e) { zWhole = e.dataset.v === 'l'; segGo(e); toast(zWhole ? '줄 전체의 크기를 바꿔요' : flat(sel()) ? '낱말의 크기만 바꿔요' : '고른 글의 크기만 바꿔요'); if (tpk === 'z') tpDraw('z'); }
});
{ const f = ACT.szT, g = ACT.szGo; ACT.szT = e => { if (S.edit && tpP() && !TC) { zWhole = false; if (tpk === 'z') tpB(); else tpGo('z'); } else f(e); }; ACT.szGo = e => { g(e); if (tpk === 'z') { tpDraw('z'); sync(); } }; }
{ const f = ACT.sty; ACT.sty = e => { if (S.edit && lay() === 'one') { if (tpk === 's') tpB(); else tpGo('s'); } else { tpX(); f(e); } }; }
{ const f = ACT.plus; ACT.plus = e => { if (S.edit && !TC && tpP() && e && e.closest && e.closest('.near,.fmt')) { S.last = sel(); tpGo('i'); } else f(e); }; }
{ const f = ACT.ffSc; ACT.ffSc = e => { f(e); toast({w:flat(sel()) ? '낱말의 글꼴만 바꿔요' : '고른 글의 글꼴만 바꿔요', l:'줄 전체의 글꼴을 바꿔요', n:'노트 전체의 글꼴을 바꿔요'}[S.fsc]); }; }
/* 접힌 줄의 자리. 폰은 늘 같은 너비 */
{ const f = nearPut; nearPut = () => {
  const e = $('near'), P = pane.getBoundingClientRect(); if (nrk) { nrRoom(); nrMore(); return; } e.classList.remove('up'); e._sd = ''; e.style.bottom = 'auto'; near.h = e.offsetHeight || 44; if (!TOUCH) { f(); if (near.on) near.y = P.top + (parseFloat(e.style.top) || 0); return; }
  if (!spots(L(), sel()).length) { nearHide(); return; } const [top, l0] = barLim(P), low = blLow(l0), gap = flat(sel()) ? 14 : 28, q = nrBox(), h = near.h, sure = q.t - top >= (blind ? 110 : 24), dn = q.b + gap + (sure ? 0 : NRV), up = q.t - NRV - h, dk = low - h, y = dn + h <= low ? dn : up >= top ? up : dk >= q.b + 4 ? dk : top, W = e.offsetWidth || 300;
  near.y = y; e.style.top = y - P.top + 'px'; e.style.left = (nrOne() ? 8 : Math.max(8, Math.min((P.width || 390) - W - 8, q.m - P.left - W / 2))) + 'px';
}; }
/* 아이폰의 말풍선이 뜰 손짓이면 비킨다: 커서가 그대로인 톡, 꾹 눌렀다 떼기 */
{ let d = null; const K = () => S.edit && S.tb === 'near' && TOUCH && !TC ? JSON.stringify(sel()) : '';
  ed.addEventListener('touchstart', e => { const t = e.touches[0]; d = e.touches.length === 1 && K() ? {k:K(), t:Date.now(), x:t.clientX, y:t.clientY, mv:0} : null; }, {passive:true});
  ed.addEventListener('touchmove', e => { if (d && Math.hypot(e.touches[0].clientX - d.x, e.touches[0].clientY - d.y) > 10) d.mv = 1; }, {passive:true}); ed.addEventListener('touchcancel', () => { d = null; });
  ed.addEventListener('touchend', () => { const q = d; d = null; if (!q) return; const lg = Date.now() - q.t > 450; setTimeout(() => { const k = K(); if (!k || !flat(sel()) || near.ty > q.t) return; if (lg ? q.mv && k === q.k : q.mv || k !== q.k) return; const w = nearKey(sel()); if (!w) return; if (!lg && near.no === w && !near.on) { near.no = near.key = ''; nearSoon(); } else { near.key = w; nearX(true); } }, lg ? 0 : 280); }, {passive:true}); }
/* 아이콘을 꾹 누르면 이름. 기울임, 밑줄, 취소선, 원어는 줄 전체에 칠해지면서 이름도 보인다. 글꼴을 꾹 누르면(맥은 오른쪽 누르기) 글꼴 순서 */
{ let t = 0, p = null; const no = () => clearTimeout(t); document.addEventListener('touchstart', e => { no(); const b = e.touches.length === 1 && e.target.closest && e.target.closest('.nrx .nrt,.tpop .nrt,.near .sgi button,.tpop .sgi button,.fgc'); if (!b) return; p = e.touches[0]; const n = b.getAttribute('aria-label'), all = /^(it|un|st|og)$/.test(b.dataset.op || ''); t = setTimeout(() => { if (!all) hold(); if (b.matches('.fgc')) { rtCap(); tpX(); nearX(); sheet({k:'ffo'}); return; } toast(all ? n + ', 줄 전체' : n); }, 440); }, {passive:true}); ['touchend', 'touchcancel'].forEach(k => document.addEventListener(k, no, {passive:true, capture:true})); document.addEventListener('touchmove', e => { if (p && Math.hypot(e.touches[0].clientX - p.clientX, e.touches[0].clientY - p.clientY) > 10) no(); }, {passive:true, capture:true}); }
document.addEventListener('contextmenu', e => { if (!e.target.closest || !e.target.closest('.fgc')) return; e.preventDefault(); if (TOUCH) return; rtCap(); tpX(); nearX(); sheet({k:'ffo'}); });
/* 위 도구 줄의 판: 남은 높이를 넘으면 안에서 민다 */
function tpFit() { const e = $('tpop'); if (!e || e.hidden) return; const F = $('fmt').getBoundingClientRect(), low = blLow(barLim(pane.getBoundingClientRect())[1]), t = F.top + (e.offsetTop || F.height), m = () => e.classList.toggle('mo', e.scrollHeight - e.scrollTop - e.clientHeight > 6); e.style.maxHeight = Math.max(110, low - t) + 'px'; e.onscroll = m; m(); }
// 키보드가 오르내려 자리가 달라지면 접힌 줄의 자리부터 다시 잡는다
if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (tpk && !nrk) tpFit(); else if (near.on) { if (nrk) { const [top, l0] = barLim(pane.getBoundingClientRect()), low = blLow(l0); near.y = Math.max(top, Math.min(near.y, low - (near.h || 44))); } nearPut(); } });
/* ----- 위 도구 줄: 폭에 맞춰 더 보여 주고 꺾쇠는 맨 끝에(HB 12/31) ----- 좁은 화면에서 감추던 단추(.wo)를 자주 쓰는 차례로 자리가 되는 만큼 꺼낸다 */
const FMX = ['[data-op="in"]', '[data-op="out"]', '.ffb', '[data-op="it"]', '[data-op="un"]', '.lkk', '[data-act="plus"]', '[data-op="st"]', '#alb', '[data-op="nx"]', '[data-op="og"]'];
function fmtFit() {
  const f = document.querySelector('.fmt .f2'); if (!f) return; const wo = [...f.querySelectorAll('.wo')]; wo.forEach(b => b.classList.remove('fx')); if (pane.classList.contains('wide') || !f.clientWidth) return;
  const W = b => b.classList.contains('stb') ? 66 : b.classList.contains('szb') ? 46 : b.classList.contains('ffb') ? 92 : 34, on = b => getComputedStyle(b).display !== 'none'; let used = [...f.children].filter(b => b.tagName === 'BUTTON' && on(b)).reduce((a, b) => a + W(b), 0) + 6;
  for (const q of FMX) { const b = f.querySelector(q); if (!b || !b.classList.contains('wo') || on(b)) continue; if (used + W(b) > f.clientWidth) break; b.classList.add('fx'); used += W(b); }
}
{ const f = renderBar; renderBar = (...a) => { f(...a); fmtFit(); }; const g = setEd; setEd = (...a) => { g(...a); fmtFit(); }; const h = tbShow; tbShow = (...a) => { h(...a); fmtFit(); }; }
if (window.ResizeObserver) new ResizeObserver(() => fmtFit()).observe(pane);
/* 펼친 칸 안의 말풍선: 칸이 굴러가는 상자라 밖으로 나간 말풍선은 잘린다. 올려놓는 순간 자리를 보고 위, 왼쪽, 오른쪽을 정한다 */
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return; const b = e.target.closest && e.target.closest('[data-tip]'), box = b && b.closest('.tpop,.nrx'); if (!box) return;
  const r = b.getBoundingClientRect(), B = box.getBoundingClientRect(), half = (b.dataset.tip.length * 12 + 24) / 2, m = (r.left + r.right) / 2;
  b.classList.toggle('tipu', r.bottom + 32 > B.bottom && r.top - 32 >= B.top); b.classList.toggle('tipl', m - half < B.left); b.classList.toggle('tipr', m + half > B.right);
});
