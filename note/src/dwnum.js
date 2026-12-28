/* ---------- 그림의 번호 ----------
   HB 12/28 "간단하게 넘버링 넣을 수 있게 1~10까지 골라서 … 버튼 하나로 시작 … 기본은 동그라미 테두리에 숫자 … 글자색, 테두리색(기본은 글자색과 통일), 채움색 … 바탕색을 분석해서 제안 … 테두리와 채움색은 없이 투명도 가능하게"
   번호도 획의 하나다: {t:'n', n:숫자, w:지름, c:글자색, e:테두리색('=' 글자색과 같게, '' 투명), f:채움색('' 투명), p:[x, y, 1]}. 그래서 되돌리기 · 지우개 · 층 · 저장이 획과 같다
   누르면 놓이고 다음 번호로 넘어간다(10 다음은 1). 놓인 번호를 누르면 골라지고, 끌면 옮겨지고, 고른 채로 번호 · 색 · 크기를 바꾸면 그 번호가 바뀐다
   채운 번호는 채움 위에서 읽는 것이라 어두운 종이에서도 색이 안 바뀐다. 안 채운 번호는 펜처럼 어두운 짝으로 바뀐다 */
DWZ.n = [20, 28, 40]; if (!S.dw.z.n) S.dw.z.n = 28; if (!S.dw.num) S.dw.num = 1; if (!S.dw.nc) S.dw.nc = {c:'r', e:'=', f:'', auto:1, sg:0};
const nLm = h => { const f = hx3(h).map(x => { x /= 255; return x > .04045 ? ((x + .055) / 1.055) ** 2.4 : x / 12.92; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }, nCr = (a, b) => { const [x, y] = [nLm(a), nLm(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); }, nDs = (a, b) => { const x = hx3(a), y = hx3(b); return Math.hypot(...x.map((v, i) => v - y[i])); };
/* 바탕색 읽기: 지금 보이는 그림판(종이와 이미지)을 작게 줄여서, 가장 넓은 색과 그 색이 차지하는 몫을 구한다 */
function dwBg() {
  const base = {c:/^#[0-9a-f]{6}$/i.test(DW.pc || '') ? DW.pc : '#ffffff', k:1}; if (!DW.x || !dwMs(DW.o).length) return base; try {
    const N = 40, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', {willReadFrequently:true}); if (!DW.o.fx) { x.fillStyle = base.c; x.fillRect(0, 0, N, N); } x.imageSmoothingQuality = 'high'; x.drawImage(DW.pa, 0, 0, N, N); if (DW.up) x.drawImage(DW.up, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data, B = {}, px = [];
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const q = [d[i], d[i + 1], d[i + 2]], k = q.map(v => v >> 5).join(); px.push(q); (B[k] = B[k] || []).push(q); } if (!px.length) return base; const top = Object.values(B).sort((a, b) => b.length - a.length)[0], m = [0, 1, 2].map(i => top.reduce((a, q) => a + q[i], 0) / top.length); return {c:hxS(m), k:px.filter(q => Math.hypot(...q.map((v, i) => v - m[i])) < 64).length / px.length};
  } catch (_) { return base; }
}
/* 제안 셋: ① 테두리 ② 채움 ③ 흑백. 숫자는 뒤에 오는 색과 4.5:1 이상이 되는 색만 쓴다. 바탕이 고르지 않으면(가장 넓은 색이 60% 아래) ①에도 채움을 넣어 어디에 놓아도 읽힌다 */
const NAC = ['#e0102b', '#1878d6', '#6a35d4', '#0f7a2e', '#ffdc52', '#ff5468', '#66aef5', '#4fcb78', '#ffffff', '#1c1d21'];
function nSug() {
  if (!dwMs(DW.o).length) return [{c:'r', e:'=', f:''}, {c:'#ffffff', e:'', f:'r'}, {c:'#ffffff', e:'=', f:'#1c1d21'}]; const {c:B, k} = DW.nb = dwBg(), on = f => nCr('#ffffff', f) >= 4.5 ? '#ffffff' : '#1c1d21', best = (min, L0 = NAC) => L0.find(a => nCr(a, B) >= min && nDs(a, B) > 110) || [...L0].sort((a, b) => nCr(b, B) - nCr(a, B))[0];
  const a = best(4.5), b = best(2.2, NAC.slice(0, 8)), lt = nLm(B) > .35; return [{c:a, e:'=', f:k >= .6 && nCr(a, B) >= 4.5 ? '' : nCr(a, '#ffffff') >= 4.5 ? '#ffffff' : '#1c1d21'}, {c:on(b), e:'', f:b}, lt ? {c:'#ffffff', e:'', f:'#1c1d21'} : {c:'#1c1d21', e:'', f:'#ffffff'}];
}
function nAuto() { const n = S.dw.nc; if (!DW || !n.auto) return; Object.assign(n, nSug()[n.sg || 0]); }
/* 그리기 */
const nCl = (s, k, dk) => { const c = k === 'e' ? s.e === '=' ? s.c : s.e : s[k]; return c ? dwHx(c, 'p', dk && !s.f) : ''; }, nFs = s => s.w * (s.n > 9 ? .5 : .6), NFF = "'Pretendard Variable',Pretendard,-apple-system,sans-serif", nBw = s => Math.max(1.2, s.w * .075);
function dwNum(x, s, dk) { const [a, b] = s.p, f = nCl(s, 'f', dk), e = nCl(s, 'e', dk), q = nBw(s), r = s.w / 2 - (e ? q / 2 : 0); x.save(); x.beginPath(); x.arc(a, b, r, 0, Math.PI * 2); if (f) { x.fillStyle = f; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = q; x.stroke(); } x.fillStyle = nCl(s, 'c', dk); x.font = `700 ${nFs(s)}px ${NFF}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(String(s.n), a, b + nFs(s) * .36); x.restore(); }
function dwNs(s, fix) {
  const [a, b] = s.p, e = nCl(s, 'e'), q = nBw(s), F = nFs(s), C = (k, z) => nCl(s, k, z) || 'none', st = fix || s.f; return `<g class="nb${st ? '' : ' na'}"${st ? '' : ` style="--l:${C('c')};--d:${C('c', 1)};--sl:${C('e')};--sd:${C('e', 1)}"`}><circle cx="${f1(a)}" cy="${f1(b)}" r="${f1(s.w / 2 - (e ? q / 2 : 0))}" fill="${C('f')}"${e ? ` stroke-width="${f1(q)}"${st ? ` stroke="${e}"` : ''}` : ' stroke="none"'}/><text x="${f1(a)}" y="${f1(b + F * .36)}" font-size="${f1(F)}" font-weight="700" font-family="${NFF}" text-anchor="middle"${st ? ` fill="${C('c')}"` : ''}>${s.n}</text></g>`;
}
const nFace = (s, z = 30) => `<svg class="nf" viewBox="-20 -20 40 40" width="${z}" height="${z}" aria-hidden="true">${dwNs({...s, w:36, p:[0, 0, 1]}, 1)}</svg>`;
const nNow = () => { const n = S.dw.nc; return {t:'n', n:S.dw.num, c:n.c, e:n.e, f:n.f}; };
/* 놓기 · 고르기 · 옮기기 */
const nHit = (x, y) => { const m = 20 / DW.v.k; return [...DW.o.st].reverse().find(s => s.t === 'n' && Math.hypot(s.p[0] - x, s.p[1] - y) < Math.max(m, s.w / 2)) || null; };
const nMk = (x, y) => ({...nNow(), w:f1(S.dw.z.n * Math.max(1, DW.k0 / DW.v.k)), p:[f2(x), f2(y), 1]}), nNext = n => n < 10 ? n + 1 : 1;
function nPut(s) { S.dw.num = nNext(s.n); DW.ns = null; dwDo([...DW.o.st, s]); dwHid(s); save(); }
// 고른 번호를 바꾼다
function nSet(o) { const s = DW.ns; if (!s || !DW.o.st.includes(s)) return false; const q = {...s, ...o}; DW.ns = q; dwDo(DW.o.st.map(x => x === s ? q : x)); return true; }
function nDel() { const s = DW.ns; if (!s) return; DW.ns = null; dwDo(DW.o.st.filter(x => x !== s)); }
function nOv() { const e = $('dwns'), s = DW.ns; if (!e) return; const on = S.dw.t === 'n' && s && (DW.o.st.includes(s) || DW.cur === s); e.hidden = !on; if (!on) return; const v = DW.v, d = s.w * v.k + 12; Object.assign(e.style, {width:d + 'px', height:d + 'px', left:s.p[0] * v.k + v.x + 'px', top:s.p[1] * v.k + v.y + 'px'}); }
// 되돌리거나 다시 하면 번호도 따라온다
function nBack(a, b) { if (DW.ns && !b.includes(DW.ns)) DW.ns = null; const g = a.filter(s => s.t === 'n' && !b.includes(s)), p = b.filter(s => s.t === 'n' && !a.includes(s)); if (g.length === 1 && !p.length) S.dw.num = g[0].n; else if (p.length === 1 && !g.length) S.dw.num = nNext(p[0].n); }
/* 도구 줄과 판 */
const NKN = {cc:'글자색', ce:'테두리색', cf:'채움색'}, nVal = k => (DW && DW.ns || S.dw.nc)[k[1]];
function nTools(ho) {
  const s = DW && DW.ns || nNow(), sw = (k, n) => { const v = nVal(k), h = v === '=' ? dwHx(s.c, 'p') : v ? dwHx(v, 'p') : ''; return `<button class="hb hk" data-hold="${k}" aria-label="${NKN[k]}" aria-haspopup="true" ${tip(NKN[k])}><i class="${k}${h ? '' : ' no'}" style="--c:${h || 'transparent'}"></i><small>${n}</small></button>`; };
  return `<button class="hb hn" data-hold="num" aria-label="번호 ${s.n}" aria-haspopup="true" ${tip('번호 고르기')} style="--b:${DW && dwMs(DW.o).length && DW.nb ? DW.nb.c : 'transparent'}">${nFace(s)}</button>${sw('cc', '글자')}${sw('ce', '테두리')}${sw('cf', '채움')}`;
}
function nBoard(k) {
  const s = DW.ns || nNow(), v = k !== 'num' && nVal(k), B = dwMs(DW.o).length && DW.nb ? DW.nb.c : 'transparent', c = (h, x = '') => `<button data-hv="${h}" aria-label="${DWN[h] || h}"${h === v ? ' aria-pressed="true"' : ''} style="--c:${dwHx(h, 'p')}"${x}><i></i></button>`;
  if (k === 'num') { const G = nSug(); return `<div class="dwg nm" style="--b:${B}">${[...Array(10)].map((_, i) => `<button data-hv="n${i + 1}" aria-label="${i + 1}"${s.n === i + 1 ? ' aria-pressed="true"' : ''}>${nFace({...s, n:i + 1}, 38)}</button>`).join('')}<h6>바탕에 맞춘 색</h6>${G.map((g, i) => `<button class="sg" data-hv="s${i}" aria-label="${['테두리', '채움', '흑백'][i]}">${nFace({...g, n:s.n}, 38)}<span>${['테두리', '채움', '흑백'][i]}</span></button>`).join('')}</div>`; }
  return `<div class="dwg cl"><h6>${NKN[k]}</h6>${k === 'cc' ? '' : `<div class="cs">${k === 'ce' ? `<button data-hv="="${v === '=' ? ' aria-pressed="true"' : ''}>글자색과 같게</button>` : ''}<button data-hv=""${v === '' ? ' aria-pressed="true"' : ''}>투명</button></div>`}<div class="cb">${[...DWQ.p, '#ffffff'].map(h => c(h)).join('')}</div><div class="cg">${DGR.map(h => c(h)).join('')}</div></div>`;
}
const nAt = (x, y) => [...HO.e.querySelectorAll('[data-hv]')].find(e => { const r = e.getBoundingClientRect(); return x >= r.left && x < r.right && y >= r.top && y < r.bottom; }) || null;
function nMv(x, y) {
  const e = nAt(x, y), v = e ? e.dataset.hv : null, k = HO.k; if (v !== HO.v0) { HO.v0 = v; HO.e.querySelectorAll('.on').forEach(q => q.classList.remove('on')); if (e) { e.classList.add('on'); buzz(); } } HO.v = v; const c = v === null || k === 'num' ? null : v === '=' ? dwHx((DW.ns || S.dw.nc).c, 'p') : v ? dwHx(v, 'p') : null; if (k === 'num') { hoLp(x, y, v && v[0] === 'n' ? 'var(--pop)' : null); if (HO.lp) HO.lp.textContent = v ? v.slice(1) : ''; } else hoLp(x, y, c);
}
function nOk(k, v) {
  const D = S.dw, n = D.nc; if (k === 'num') { if (v[0] === 's') { const i = +v[1], g = nSug()[i]; Object.assign(n, g, {auto:1, sg:i}); nSet(g); } else { const q = +v.slice(1); if (!nSet({n:q})) D.num = q; } }
  else if (k === 'siz') { D.z.n = v; nSet({w:f1(v * Math.max(1, DW.k0 / DW.v.k))}); } else { n[k[1]] = v; n.auto = 0; nSet({[k[1]]:v}); } save();
}
