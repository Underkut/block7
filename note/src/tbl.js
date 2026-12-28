/* ---------- 표 ----------
   HB 12/28 "간단한 표 삽입 기능" · "표로 들어오기 + 그림으로 들어오기 … 기본은 표로"
   줄 하나가 표 하나다: {x:'tb', g:{h:첫 줄이 제목인가, r:[[칸, …], …]}}, 칸 = {t, m, k?:바탕색}. 칸의 글은 보통 줄과 같은 표식(m)을 써서 색 · 굵게 · 링크가 그대로 산다
   칸을 고칠 때(TC)는 그 칸 하나만 글 쓰는 칸이 된다. 도구 줄의 단추는 tcx 를 거쳐 그 칸을 '한 줄짜리 노트'처럼 다룬다
   Tab · ⇧Tab 옆 칸(마지막 칸에서는 새 줄) · Enter 아래 칸(마지막 줄에서는 새 줄, 빈 줄이면 표에서 나옴) · ⇧Enter 칸 안에서 줄바꿈 · 화살표는 칸을 넘어 다닌다 */
var TC = null, TR = null, tcx = null;
const TTR = 300, TTC = 40, tc = (t = '', m, k) => ({t, m:m === undefined ? rep(PL, t.length) : m, ...(k ? {k} : {})});
const ttLn = (r, h = 1) => ln('', '', {x:'tb', g:{h, r}}), ttNew = (R, C) => ttLn(Array.from({length:R}, () => Array.from({length:C}, () => tc())));
const ttPlain = g => g.r.map(r => r.map(c => c.t.replace(/\n/g, ' ')).join('\t')).join('\n');
const ttRun = (t, m) => runs(t, m).map(([x, k]) => { const y = un(k), s = [y.c && `color:rgb(${RGB[y.c].join(',')})`, y.b && 'font-weight:700', y.i && 'font-style:italic', hlOf(y) && `background-color:rgb(${HLB[hlOf(y)].join(',')})`, y.n & 3 && 'text-decoration:' + [y.n & 1 && 'underline', y.n & 2 && 'line-through'].filter(Boolean).join(' ')].filter(Boolean).join(';'), z = esc(x).replace(/\n/g, '<br>'), w = s ? `<span style="${s}">${z}</span>` : z; return y.u && !y.u.startsWith('note:') ? `<a href="${esc(y.u)}">${w}</a>` : w; }).join('');
// 다른 앱에 붙일 때도 진짜 표로
const ttHtml = g => `<table data-nt="${g.h ? 1 : 0}" style="border-collapse:collapse">${g.r.map((r, i) => `<tr>${r.map(c => { const T = g.h && !i ? 'th' : 'td'; return `<${T} style="border:1px solid #c9ccd3;padding:4px 9px;text-align:left${c.k ? `;background-color:rgb(${HLB[c.k].join(',')})` : ''}">${ttRun(c.t, c.m)}</${T}>`; }).join('')}</tr>`).join('')}</table>`;

/* ---------- 바꾸기: 점 · 탭 · 이미지 ---------- */
// 한 줄의 칸들을 잇는다. 점은 빈 칸을 건너뛰고, 탭은 자리를 지킨다
function ttRows(g, k) { const sep = k === 'dot' ? ' · ' : '\t'; return g.r.map(r => { let t = '', m = '', on = 0; r.forEach(c => { if (k === 'dot' && !c.t.trim()) return; if (on++) { t += sep; m += rep(PL, sep.length); } t += c.t.replace(/\n/g, ' '); m += c.m; }); return ln(t, m, k === 'dot' ? {b:1} : {}); }).filter(l => k !== 'dot' || l.t.trim()); }
const ttAs = (segs, k, im) => segs.flatMap((s, i) => !s.tb ? [{...s, i:newId()}] : k === 'tb' ? [ln('', '', {x:'tb', g:s.tb})] : k === 'img' ? [im[i] ? picLn(im[i], {ts:s.tb}) : ln('', '', {x:'tb', g:s.tb})] : ttRows(s.tb, k));

/* ---------- 밖에서 온 표 읽기 ----------
   구글 시트(칸마다 style), 엑셀(<style> 안의 .xl65 같은 이름), 워드(칸 안의 문단), 웹 페이지, AI 의 | 표 |, 탭으로 나뉜 글. 자리 잡기용으로 쓴 표(안에 표가 또 있거나 칸이 하나)는 글로 본다 */
const CN = {red:'#ff0000', blue:'#0000ff', green:'#008000', orange:'#ffa500', purple:'#800080', yellow:'#ffff00', teal:'#008080', maroon:'#800000', navy:'#000080', magenta:'#ff00ff', fuchsia:'#ff00ff', lime:'#00ff00', gray:'#808080', grey:'#808080'};
const rgbOf = s => { s = String(s || '').trim().toLowerCase(); s = CN[s] || s; const h = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/); if (!h) return s; const x = h[1].length === 3 ? [...h[1]].map(c => c + c).join('') : h[1]; return `rgb(${[0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16)).join(', ')})`; };
function ttDoc(html) {
  const d = new DOMParser().parseFromString(html, 'text/html'), css = {}; d.querySelectorAll('style').forEach(s => { for (const m of s.textContent.matchAll(/\.([\w-]+)\s*\{([^}]*)\}/g)) css[m[1]] = (css[m[1]] || '') + ';' + m[2]; });
  if (Object.keys(css).length) d.querySelectorAll('td[class],th[class],tr[class],font[class],span[class]').forEach(e => { const x = [...e.classList].map(c => css[c] || '').join(';'); if (!x) return; const own = e.getAttribute('style') || '', keep = [...x.matchAll(/(?:^|;)\s*(color|background(?:-color)?|font-weight|font-style|text-decoration|display)\s*:\s*([^;]+)/g)].map(m => `${m[1] === 'background' ? 'background-color' : m[1]}:${m[2].trim()}`).join(';'); e.setAttribute('style', keep + ';' + own); });
  return d;
}
const ttHid = e => /display\s*:\s*none/i.test(e.getAttribute('style') || '') || e.hidden;
function ttCell(e) {
  const s = e.style || {}, q = e.cloneNode(true); q.querySelectorAll('style,script,.sheets-hidden').forEach(x => x.remove()); q.querySelectorAll('[style]').forEach(x => { if (x.style.color) x.style.color = rgbOf(x.style.color); }); q.querySelectorAll('font[color]').forEach(x => { x.style.color = rgbOf(x.getAttribute('color')); });
  const ls = htmlLines(`<div>${q.innerHTML}</div>`), B = s.fontWeight === 'bold' || +s.fontWeight >= 600, D = (s.textDecoration || '') + (s.textDecorationLine || ''), c = s.color ? nearC(rgbOf(s.color)) : 0, W = e.tagName !== 'TH' && B, U = (/underline/.test(D) ? 1 : 0) | (/line-through/.test(D) ? 2 : 0); let t = '', m = '';
  ls.filter((l, i) => l.t.trim() || i && ls.slice(i + 1).some(x => x.t.trim())).forEach((l, i) => { if (i) { t += '\n'; m += PL; } const pre = l.b === 1 ? '• ' : ''; t += pre + l.t; m += rep(PL, pre.length) + l.m; });
  m = [...m].map(ch => { const x = un(ch); return mx({...x, z:0, c:x.c || (x.u ? 0 : c), b:x.b || (W ? 1 : 0), i:x.i || (s.fontStyle === 'italic' ? 1 : 0), n:x.n | (x.u ? 0 : U)}); }).join('');
  const bg = s.backgroundColor || e.getAttribute('bgcolor') || '', k = bg ? nearH(rgbOf(bg)) : 0; return {...tc(t, m, k), hd:e.tagName === 'TH' || B || !!k};
}
// 합친 칸은 왼쪽 위 칸에 글을 두고 나머지는 비운다. 끝의 빈 줄과 빈 열은 걷는다
function ttRead(T) {
  const g = [], own = T.tHead && T.tHead.rows.length ? T.tHead.rows[0] : null; let row = -1, th = 0;
  [...T.rows].forEach(tr => { if (ttHid(tr) || row >= TTR) return; row++; g[row] = g[row] || []; if (tr === own) th = row === 0; let c = 0; [...tr.cells].forEach(e => { if (ttHid(e)) return; while (g[row][c]) c++; if (c >= TTC) return; const w = Math.min(TTC - c, Math.max(1, e.colSpan || 1)), h = Math.max(1, Math.min(TTR, e.rowSpan || 1)); for (let y = 0; y < h; y++) { g[row + y] = g[row + y] || []; for (let x = 0; x < w; x++) g[row + y][c + x] = x || y ? tc() : ttCell(e); } c += w; }); });
  if (T.dataset && T.dataset.nt && g.length) { const w = Math.max(...g.map(r => r.length)); return {h:+T.dataset.nt, r:g.map(r => Array.from({length:w}, (_, i) => r[i] ? tc(r[i].t, r[i].m, r[i].k) : tc()))}; } return ttTrim(g.slice(0, row + 1), th);
}
function ttTrim(g, th) {
  const w = Math.max(0, ...g.map(r => r.length)); let r = g.map(x => Array.from({length:w}, (_, i) => x[i] || tc())), any = c => c.t.trim(); while (r.length && !r[r.length - 1].some(any)) r.pop(); while (r.length && !r[0].some(any)) r.shift(); if (!r.length) return null; let z = w; while (z && !r.some(x => any(x[z - 1]))) z--; let a = 0; while (a < z && !r.some(x => any(x[a]))) a++; r = r.map(x => x.slice(a, z)); if (!z) return null;
  // 첫 줄이 제목인가: 제목 칸으로 적혀 있거나, 첫 줄만 굵거나 색이 깔려 있을 때
  const f = r[0].filter(any), h = th || r.length > 1 && f.length > 0 && f.every(c => c.hd) && !r[1].filter(any).every(c => c.hd) ? 1 : 0; r = r.map((x, i) => x.map(c => { const o = tc(c.t, h && !i ? [...c.m].map(ch => mx({...un(ch), b:0})).join('') : c.m, h && !i ? 0 : c.k); return o; })); return {h, r};
}
const ttN = g => g ? g.r.length * g.r[0].length : 0;
function ttTsv(s) {
  if (!s.includes('\t')) return null; const g = [[]]; let c = '', q = false; s = s.replace(/\r\n?/g, '\n').replace(/\n+$/, ''); for (let i = 0; i < s.length; i++) { const x = s[i]; if (q) { if (x === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"' && !c) q = true; else if (x === '\t' || x === '\n') { g[g.length - 1].push(c); c = ''; if (x === '\n') g.push([]); } else c += x; } g[g.length - 1].push(c); if (q) return null;
  const n = g[0].length; if (n < 2 || g.length < 2 && n < 3 || g.some(r => r.length !== n) || g.every(r => !r[0].trim())) return null; return ttTrim(g.map(r => r.map(x => tc(x.trim()))), 0);
}
// 글 · 표 · 글의 차례로 나눈다. 표가 없으면 null
function ttSegs(txt, html) {
  if (/<table\b/i.test(html)) {
    const d = ttDoc(html), T = [...d.querySelectorAll('table')].filter(t => !t.querySelector('table') && t.getAttribute('role') !== 'presentation').map(t => [t, ttRead(t)]).filter(x => ttN(x[1]) > 1); if (T.length) {
      T.forEach(([t], i) => { const p = d.createElement('div'); p.textContent = `\u27e6표${i}\u27e7`; let host = t; while (host.parentElement && /^(TD|TR|TBODY|TABLE)$/.test(host.parentElement.tagName)) host = host.parentElement; if (host === t) t.replaceWith(p); else { host.before(p); t.remove(); } });
      const o = htmlLines(d.body.innerHTML).map(l => { const m = l.t.match(/^\u27e6표(\d+)\u27e7$/); return m ? {tb:T[+m[1]][1]} : l; }), blank = s => s && !s.tb && !s.t.trim() && !atom(s); while (blank(o[0])) o.shift(); while (blank(o[o.length - 1])) o.pop(); if (o.some(s => s.tb)) return o;
    }
  }
  if (!html || !/<table\b/i.test(html)) { const g = ttTsv(txt); if (ttN(g) > 1) return [{tb:g}]; }
  // AI 가 써 준 | 표 |
  const a = txt.replace(/\r/g, '').split('\n'), R = /^\s*\|.*\|\s*$/, Z = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/; if (!a.some((x, i) => R.test(x) && Z.test(a[i + 1] || '') && a[i + 1].includes('|'))) return null; const o = []; let buf = []; const flush = () => { const s = buf.join('\n').replace(/^\n+|\n+$/g, ''); buf = []; if (s.trim()) o.push(...(mdLines('**x**\n' + s) || []).slice(1).filter((l, i) => i || l.t.trim() || atom(l))); };
  for (let i = 0; i < a.length; i++) { if (!(R.test(a[i]) && Z.test(a[i + 1] || ''))) { buf.push(a[i]); continue; } flush(); const g = []; let j = i; for (; j < a.length && R.test(a[j]); j++) { if (j === i + 1) continue; g.push(a[j].trim().slice(1, -1).split('|').map(x => { const [t, m] = inl(x.trim()); return tc(t, m); })); } const t = ttTrim(g, 1); if (t) o.push({tb:t}); i = j - 1; } flush(); return o.some(s => s.tb) ? o : null;
}

/* ---------- 그리기 ---------- */
const ttNum = /^[\s(₩$€£¥+\-−]*\d[\d,.]*\s*(%|원|명|개|건|권|회|분|점|천원|만원|억원?)?\)?$/, ttNumC = g => g.r[0].map((_, c) => { const b = g.r.slice(g.h ? 1 : 0).map(r => r[c].t.trim()).filter(Boolean); return b.length > 0 && b.every(t => ttNum.test(t)); });
const ttTxt = c => c.t ? runHtml(c.t, c.m) + (c.t.endsWith('\n') ? '<br>' : '') : '<br>';
function ttDraw(l, view) {
  const g = l.g, N = ttNumC(g); return `<div class="ttw" style="--n:${g.r[0].length}"><div class="tts"><table class="tt${g.h ? ' h' : ''}"><tbody>${g.r.map((r, i) => `<tr>${r.map((c, j) => `<td class="${[N[j] && 'nu', c.k && 'bg'].filter(Boolean).join(' ')}"${c.k ? ` style="--k:var(--h${c.k})"` : ''}><div class="tc" data-r="${i}" data-c="${j}">${ttTxt(c)}</div></td>`).join('')}</tr>`).join('')}</tbody></table></div>${view ? '' : `<button class="tta r" data-act="ttAC" data-l="${l.i}" aria-label="오른쪽에 열 더하기" tabindex="-1">${I('plus', 's')}</button><button class="tta d" data-act="ttAR" data-l="${l.i}" aria-label="아래에 행 더하기" tabindex="-1">${I('plus', 's')}</button>`}</div>`;
}
// 뷰 모드: 강단에서는 옆으로 밀 일이 없게, 넓은 표는 화면에 들어올 때까지 글씨를 줄인다. 절반보다 작아져야 하면 그때만 옆으로 민다
function ttFit() { if (!V) return; V.items.forEach(x => { if (x.l.x !== 'tb') return; const b = x.e.querySelector('.tts'), t = x.e.querySelector('.tt'); t.style.fontSize = ''; for (let k = 1, i = 0; i < 4 && b.scrollWidth > b.clientWidth + 1 && k > .5; i++) { k = Math.max(.5, k * b.clientWidth / b.scrollWidth * .985); t.style.fontSize = (k * .82).toFixed(3) + 'em'; } }); }

/* ---------- 칸 고치기 ---------- */
const ttOf = id => vr().ls.find(l => l.i === id && l.x === 'tb'), tcEl = () => { const e = TC && lineEl(TC.i); return e ? e.querySelector(`.tc[data-r="${TC.r}"][data-c="${TC.c}"]`) : null; }, tcIs = e => !!(TC && e && e.classList && e.classList.contains('tc') && ed.contains(e));
function ttPut(id, f) { const ls = cl(vr().ls), l = ls.find(x => x.i === id); l.g = {...l.g, r:l.g.r.map(r => r.slice())}; f(l.g); vr().ls = ls; return l; }
function tcOff0() { const e = tcEl(); if (e) { e.removeAttribute('contenteditable'); const q = e.closest('.l'); q.classList.remove('tca'); } TC = TR = null; }
// 조합하던 글자가 아직 표에 안 적힌 채로 칸을 떠날 때: 떠나는 칸의 것을 먼저 적는다. tcD = 적지 않은 것이 있음
let tcD = 0;
function tcPut() { if (!TC || !tcD) return; tcD = 0; const e = tcEl(), l = ttOf(TC.i), o = l && l.g.r[TC.r] && l.g.r[TC.r][TC.c]; if (!e || !o) return; const [t, m0] = tcTM(e), m = lkEdge(o.t, o.m, t, m0); if (t === o.t && m === o.m) return; ttPut(TC.i, g => { g.r[TC.r][TC.c] = {...o, t, m}; }); stamp(); save(); dkSoon(); }
function tcOff() { if (!TC) return; tcPut(); const id = TC.i; tcOff0(); ttBar(); const e = lineEl(id); if (e) { e._h = ''; patch(); } }
// at: 0 맨 앞 · 없음 맨 끝 · 'all' 모두 · {x, y} 누른 자리 · 'keep' 브라우저가 놓게
function tcGo(id, r, c, at) { tcPut();
  const l = ttOf(id); if (!l || S.view) return; const was = S.edit; if (!was) { setEd(true); setBlind(true); } else nearHide(); r = Math.max(0, Math.min(l.g.r.length - 1, r)); c = Math.max(0, Math.min(l.g.r[0].length - 1, c)); if (S.im) imX(); if (TC) { const o = TC; tcOff0(); if (o.i !== id) ttBar(); }
  const i = vr().ls.indexOf(l); S.last = {a:[i, 0], z:[i, 0]}; TC = {i:id, r, c, a:0, z:0}; const e = tcEl(); if (!e) { TC = null; return; } e.setAttribute('contenteditable', 'true'); e.closest('.l').classList.add('tca'); e.focus({preventScroll:true}); if (at !== 'keep') { if (at && at.x !== undefined) tcAt(e, at); else { const n = l.g.r[r][c].t.length; tcSet(at === 'all' ? 0 : at === 0 ? 0 : n, at === 0 ? 0 : n); } } tcSee(); sync(); ttBar(); if (!was) setTimeout(() => { keepCaret(); ttBar(); ttRoom(); }, 330); else if (at !== 'keep') ttRoom();
}
function tcAt(e, p) { let r = null; try { if (document.caretPositionFromPoint) { const q = document.caretPositionFromPoint(p.x, p.y); if (q) { r = document.createRange(); r.setStart(q.offsetNode, q.offset); } } else if (document.caretRangeFromPoint) r = document.caretRangeFromPoint(p.x, p.y); } catch (_) {} if (r && e.contains(r.startContainer)) { const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); tcSel(); } else { const n = ttOf(TC.i).g.r[TC.r][TC.c].t.length; tcSet(n, n); } }
function tcSet(a, z = a) { const e = tcEl(); if (!e) return; const r = document.createRange(); try { r.setStart(...at(e, a)); r.setEnd(...at(e, z)); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } catch (_) {} TC.a = a; TC.z = z; }
function tcSel() { const e = tcEl(), s = window.getSelection(); if (!e || !s || !s.rangeCount) return; const r = s.getRangeAt(0); if (!e.contains(r.startContainer) || !e.contains(r.endContainer)) return; const f = (n, o) => { const q = document.createRange(); q.selectNodeContents(e); try { q.setEnd(n, o); } catch (_) {} return q.toString().replace(/\u200b/g, '').length; }; TC.a = f(r.startContainer, r.startOffset); TC.z = f(r.endContainer, r.endOffset); }
// 칸이 옆으로 밀려 가려져 있으면 보이게
function tcSee() { const e = tcEl(), b = e && e.closest('.tts'); if (!b) return; const q = e.closest('td').getBoundingClientRect(), B = b.getBoundingClientRect(); if (q.right > B.right - 4) b.scrollLeft += Math.min(q.right - B.right + 26, q.left - B.left - 6); else if (q.left < B.left + 4) b.scrollLeft -= B.left - q.left + 26; }
// 다시 그려져서 글 쓰는 칸이 바뀌었으면 같은 자리를 이어 잡는다. f: 도구를 만지다 초점을 잃었을 때
function tcKeep(f) { const l = ttOf(TC.i), e = tcEl(); if (!l || !e) { const id = TC.i; TC = null; ttBar(); if (!l && S.edit) ed.focus({preventScroll:true}); else if (l) tcGo(id, Math.min(l.g.r.length - 1, 1e3), 0); return; } if (e.getAttribute('contenteditable') === 'true' && !f) { ttBar(); return; } e.setAttribute('contenteditable', 'true'); e.closest('.l').classList.add('tca'); e.focus({preventScroll:true}); const n = l.g.r[TC.r][TC.c].t.length; tcSet(Math.min(TC.a, n), Math.min(TC.z, n)); ttBar(); }
// 칸을 한 줄짜리 노트처럼 보고 도구의 일을 시킨다
function tcIn(f) { const l = ttOf(TC.i); if (!l) return null; const c = l.g.r[TC.r][TC.c]; tcx = {ls:[ln(c.t, c.m)], s:{a:[0, Math.min(TC.a, TC.z)], z:[0, Math.max(TC.a, TC.z)]}, r:null}; try { f(); return tcx.r; } finally { tcx = null; } }
function tcAct(f) { const r = f(tcx.ls, tcx.s); if (!r) return false; tcx.r = Array.isArray(r) ? {ls:r} : r; tcx.ls = tcx.r.ls; return true; }
function tcRun(f, k) {
  if (/^(bul|num|in|out|hd|nx)$/.test(k || '')) { toast('표의 칸 안에서는\n쓰지 않는 도구예요'); return; } if (TR) { trRun(f); return; } tcSel(); const r = tcIn(f); if (!r || !r.ls || r.ls.length !== 1) return; const x = r.ls[0], q = r.pos ? {a:r.pos, z:r.pos} : r.sel || null, a = q ? q.a[1] : TC.a, z = q ? q.z[1] : TC.z; push(); ttPut(TC.i, g => { g.r[TC.r][TC.c] = {...g.r[TC.r][TC.c], t:x.t, m:x.m}; }); tcEl().innerHTML = ttTxt(x); tcSame(); tcSet(a, z); tcAfter();
}
// 화면이 이미 맞으니 표를 통째로 다시 그리지 않는다. 숫자 열의 정렬만 따라간다
function tcSame() { const l = ttOf(TC.i), e = lineEl(TC.i); e._h = ttDraw(l); const N = ttNumC(l.g); e.querySelectorAll('.tt tr').forEach(tr => [...tr.children].forEach((td, j) => td.classList.toggle('nu', !!N[j]))); }
let tcT = 0; function tcAfter() { stamp(); save(); sync(); keepCaret(); dkSoon(); ttBar(); }
function tcRead() { const e = tcEl(); if (!e) return; tcD = 0; const o = ttOf(TC.i).g.r[TC.r][TC.c]; let [t, m] = tcTM(e); const m1 = lkEdge(o.t, o.m, t, m), re = m1 !== m; m = m1; tcSel(); if (t === o.t && m === o.m) return; ttPut(TC.i, g => { g.r[TC.r][TC.c] = {...o, t, m}; }); if (re || e.querySelector(':not(span):not(br),span[style]')) { e.innerHTML = ttTxt({t, m}); tcSet(Math.min(TC.a, t.length), Math.min(TC.z, t.length)); } tcSame(); tcAfter(); }
function tcTM(e) { let t = '', m = ''; const w = document.createTreeWalker(e, 4); for (let n; (n = w.nextNode());) { const k = {c:0, z:0, b:0, i:0, n:0}; for (let q = n.parentNode; q && q !== e; q = q.parentNode) (q.className || '').split(' ').forEach(c => { if (/^c\d$/.test(c) && !k.c) k.c = +c[1]; else if (/^z\d+$/.test(c) && !k.z) k.z = +c.slice(1); else if (/^hl\d$/.test(c) && !hlOf(k)) hlTo(k, +c[2]); else if (/^f_\d+/.test(c) && !ffN(k)) ffTo(k, parseInt(c.slice(2), 10)); else if (/^u\d+$/.test(c) && !k.u) k.u = (MX[+c.slice(1)] || {}).u; else if (c === 'fb') k.b = 1; else if (c === 'fi') k.i = 1; else if (c === 'du') k.n |= 1; else if (c === 'ds') k.n |= 2; }); const x = n.data.replace(/\u00a0/g, ' ').replace(/\u200b/g, ''); t += x; m += rep(mx(k), x.length); } return [t, m]; }
// 글을 넣는다(줄바꿈 · 붙여넣기): 고른 글이 있으면 그 자리에
function tcIns(t, m) { typed(); const o = ttOf(TC.i).g.r[TC.r][TC.c], a = Math.min(TC.a, TC.z), z = Math.max(TC.a, TC.z), k = m === undefined ? rep(a && o.m[a - 1] || PL, t.length) : m, x = {...o, t:o.t.slice(0, a) + t + o.t.slice(z), m:o.m.slice(0, a) + k + o.m.slice(z)}; ttPut(TC.i, g => { g.r[TC.r][TC.c] = x; }); tcEl().innerHTML = ttTxt(x); tcSame(); tcSet(a + t.length); tcAfter(); }
/* 셀 채우기: 칸을 고칠 때만 도구 틀에 나온다. 칸 안에서는 쓰지 않는 글머리 단추의 자리에 들어가서 틀의 너비가 그대로다. 색은 형광펜과 같은 아홉 가지라 어두운 화면에서도 저절로 어두운 짝으로 바뀐다 */
let tfW = 'c'; const TFW = [['c', '이 칸'], ['r', '이 행'], ['a', '이 열']], tfIn = (i, j) => TR ? trHas(trR(), i, j) : tfW === 'c' ? i === TC.r && j === TC.c : tfW === 'r' ? i === TC.r : j === TC.c;
function ttFlH() { const l = TC && ttOf(TC.i); if (!l) return ''; const s = new Set(l.g.r.flatMap((r, i) => r.filter((_, j) => tfIn(i, j)).map(c => c.k || 0))), on = s.size === 1 ? [...s][0] : -1; return `${TR ? `<div class="trn">고른 ${trN(trR())}칸</div>` : seg('ttFw', TFW, tfW)}<div class="tpc hh">${PO.map(c => `<button class="pc" data-act="ttFl" data-v="${c}" aria-pressed="${c === on}" style="--c:var(--h${c})" aria-label="${PN[c]} 채우기"><i></i></button>`).join('')}<button class="pc clr" data-act="ttFl" data-v="0" aria-label="채우기 지우기">${I('x', 's')}</button></div>`; }
function ttFill(k) { const l = TC && ttOf(TC.i); if (!l) return; tcSel(); const all = l.g.r.every((r, i) => r.every((c, j) => !tfIn(i, j) || (c.k || 0) === k)); if (all) { if (!k) { tpX(); return; } k = 0; } push(); ttPut(TC.i, g => { g.r = g.r.map((r, i) => r.map((c, j) => tfIn(i, j) ? tc(c.t, c.m, k) : c)); }); patch(); tcAfter(); tpX(); }
function ttFlB() { const f = $('fmt'); if (!f) return; const l = TC && ttOf(TC.i), c = l && l.g.r[TC.r] && l.g.r[TC.r][TC.c]; f.classList.toggle('tcm', !!l); if (!l && typeof tpk !== 'undefined' && tpk === 'q') tpX(); const b = f.querySelector('.ttf'); if (b && c) { b.style.setProperty('--c', c.k ? `var(--h${c.k})` : 'transparent'); b.classList.toggle('no', !c.k); } }
Object.assign(ACT, {ttFw(e) { tfW = e.dataset.v; segGo(e); const g = $('tpop').querySelector('.tpc'), t = document.createElement('div'); t.innerHTML = ttFlH(); g.innerHTML = t.querySelector('.tpc').innerHTML; }, ttFl(e) { ttFill(+e.dataset.v); }});
/* 줄과 열 */
function ttOp(id, f, to) { push(); ttPut(id, f); const b = TC; if (b && to) { tcOff0(); TC = {...b, ...to, a:0, z:0}; } patch(); stamp(); save(); dkSoon(); if (TC) { const n = ttOf(TC.i).g.r[TC.r][TC.c].t.length; tcSet(n); tcSee(); sync(); keepCaret(); } ttBar(); }
const tRow = g => g.r[0].map(() => tc()), ttAddR = (id, at, go) => { const l = ttOf(id); if (l.g.r.length >= TTR) { toast(`표는 ${TTR}줄까지예요`); return; } ttOp(id, g => { g.r.splice(at, 0, tRow(g)); }, go); }, ttAddC = (id, at, go) => { const l = ttOf(id); if (l.g.r[0].length >= TTC) { toast(`표는 ${TTC}열까지예요`); return; } ttOp(id, g => { g.r = g.r.map(r => [...r.slice(0, at), tc(), ...r.slice(at)]); }, go); };
function ttKill(id, say = '표를 지웠어요') { const i = vr().ls.findIndex(l => l.i === id); if (i < 0) return; push(); const on = !!TC; if (TC) tcOff0(); const o = cl(vr().ls); o.splice(i, 1, ...(o[i + 1] && !atom(o[i + 1]) ? [] : [ln('')])); vr().ls = o; patch(); if (on) { ed.focus({preventScroll:true}); setSel([Math.min(i, o.length - 1), 0]); } after(); ttBar(); toast(say, ['되돌리기', () => undo()]); }
function ttDelR() { const l = ttOf(TC.i), [a, , z] = trR(), n = l.g.r.length - (z - a + 1); if (n < 1) { ttKill(l.i); return; } ttOp(l.i, g => { g.r.splice(a, z - a + 1); }, {r:Math.min(a, n - 1)}); }
function ttDelC() { const l = ttOf(TC.i), [, a, , z] = trR(), n = l.g.r[0].length - (z - a + 1); if (n < 1) { ttKill(l.i); return; } ttOp(l.i, g => { g.r = g.r.map(r => r.filter((_, j) => j < a || j > z)); }, {c:Math.min(a, n - 1)}); }
function ttMv(d, x) { const l = ttOf(TC.i), n = x ? l.g.r[0].length : l.g.r.length, a = x ? TC.c : TC.r, b = a + d; if (b < 0 || b >= n) return; ttOp(l.i, g => { if (x) g.r = g.r.map(r => { const q = r.slice(); [q[a], q[b]] = [q[b], q[a]]; return q; }); else [g.r[a], g.r[b]] = [g.r[b], g.r[a]]; }, x ? {c:b} : {r:b}); }
// 표에서 나간다: 앞이나 뒤의 글로. 뒤에 줄이 없으면 만든다
function tcOut(d) { const id = TC.i, i = vr().ls.findIndex(l => l.i === id); tcOff(); let j = i + d; if (d > 0 && (!vr().ls[j] || vr().ls[j].x === 'hr' || vr().ls[j].x === 'img')) { push(); const o = cl(vr().ls); o.splice(j, 0, ln('')); vr().ls = o; patch(); save(); } else if (j < 0) { push(); vr().ls = [ln(''), ...cl(vr().ls)]; patch(); save(); j = 0; } const l = vr().ls[j]; if (l.x === 'tb') { tcGo(l.i, d > 0 ? 0 : 1e3, d > 0 ? 0 : 1e3, d > 0 ? 0 : undefined); return; } ed.focus({preventScroll:true}); setSel([j, d > 0 ? 0 : l.t.length]); sync(); keepCaret(); }
function tcMove(d) { const g = ttOf(TC.i).g, W = g.r[0].length, n = TC.r * W + TC.c + d; if (n < 0) { tcOut(-1); return; } if (n >= g.r.length * W) { ttAddR(TC.i, g.r.length, {r:g.r.length, c:0}); return; } tcGo(TC.i, Math.floor(n / W), n % W, d > 0 ? 'all' : 'all'); }
function tcEnter() { const g = ttOf(TC.i).g; if (TC.r < g.r.length - 1) { tcGo(TC.i, TC.r + 1, TC.c); return; } if (g.r.length > 1 && g.r[TC.r].every(c => !c.t.trim())) { ttPut(TC.i, q => { q.r.pop(); }); tcOut(1); return; } ttAddR(TC.i, g.r.length, {r:g.r.length, c:TC.c}); }
// 커서가 칸의 맨 윗줄 · 맨 아랫줄에 있는가
function tcEdge(e, up) { const s = window.getSelection(); let q = null; try { const r = s.getRangeAt(0).cloneRange(); r.collapse(up); q = r.getClientRects && r.getClientRects()[0]; } catch (_) {} const B = e.getBoundingClientRect(); if (!q || !B.height) return true; const lh = parseFloat(getComputedStyle(e).lineHeight) || q.height; return up ? q.top - B.top < lh * .9 : B.bottom - q.bottom < lh * .9; }
let tcP = 0;
function tcKey(e) {
  const k = e.key, c = e.metaKey || e.ctrlKey, stop = () => { e.preventDefault(); e.stopPropagation(); }, cp = e.isComposing || comp || e.keyCode === 229; ppX(); if (!cp && trKey(e)) return;
  if (k === 'Tab') { stop(); if (cp) { tcP = e.shiftKey ? -1 : 1; return; } tcMove(e.shiftKey ? -1 : 1); return; }
  if (cp) return;
  if (k === 'Escape') { stop(); endEdit(); return; } if (c && k === 'Enter') { stop(); endEdit(); return; } if (k === 'Enter' && (e.shiftKey || e.altKey)) { stop(); tcSel(); tcIns('\n'); return; } if (k === 'Enter') { stop(); tcEnter(); return; }
  if (c && e.code === 'KeyZ') { stop(); undo(e.shiftKey ? 1 : -1); return; } if (c && !e.shiftKey && e.code === 'KeyB') { stop(); runOp('bd'); return; } if (c && !e.shiftKey && e.code === 'KeyI') { stop(); runOp('it'); return; } if (c && !e.shiftKey && e.code === 'KeyU') { stop(); runOp('un'); return; } if (c && e.shiftKey && e.code === 'KeyX') { stop(); runOp('st'); return; }
  if (e.altKey && !c && !e.shiftKey && /^Arrow(Up|Down)$/.test(k)) { stop(); ttMv(k === 'ArrowUp' ? -1 : 1); return; }
  if (!/^Arrow/.test(k) || c || e.altKey || e.shiftKey) return; tcSel(); const x = tcEl(), n = ttOf(TC.i).g.r[TC.r][TC.c].t.length, f = TC.a === TC.z, G = ttOf(TC.i).g;
  if (k === 'ArrowLeft' && f && !TC.a) { stop(); const d = TC.r * G.r[0].length + TC.c - 1; if (d < 0) tcOut(-1); else tcGo(TC.i, Math.floor(d / G.r[0].length), d % G.r[0].length); } else if (k === 'ArrowRight' && f && TC.a === n) { stop(); const d = TC.r * G.r[0].length + TC.c + 1; if (d >= G.r.length * G.r[0].length) tcOut(1); else tcGo(TC.i, Math.floor(d / G.r[0].length), d % G.r[0].length, 0); } else if (k === 'ArrowUp' && tcEdge(x, true)) { stop(); if (TC.r) tcGo(TC.i, TC.r - 1, TC.c); else tcOut(-1); } else if (k === 'ArrowDown' && tcEdge(x, false)) { stop(); if (TC.r < G.r.length - 1) tcGo(TC.i, TC.r + 1, TC.c); else tcOut(1); }
}
// 글에서 화살표로 표에 들어가기, 표 바로 뒤에서 지우면 표가 지워지지 않고 마지막 칸으로
function ttInto(e) {
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.isComposing || comp || !/^(ArrowUp|ArrowDown|Backspace|ArrowLeft|ArrowRight)$/.test(e.key)) return false; const s = sel(), i = s.a[0], ls = vr().ls, l = ls[i]; if (!flat(s) || !l || atom(l)) return false; const u = ls[i - 1], d = ls[i + 1], F = S.fold[S.id + S.v] || {}; void F; const q = k => k && k.x === 'tb' ? k : null; let t = null, a = [0, 0, 0];
  const E = up => { let r = null; try { r = window.getSelection().getRangeAt(0).getClientRects()[0]; } catch (_) {} const B = lineEl(l.i).getBoundingClientRect(); if (!r || !B.height) return true; const h = parseFloat(getComputedStyle(lineEl(l.i)).lineHeight) || r.height; return up ? r.top - B.top < h * .9 : B.bottom - r.bottom < h * .9; };
  if (e.key === 'ArrowDown' && q(d) && E(false)) t = d; else if (e.key === 'ArrowRight' && q(d) && s.a[1] === l.t.length) t = d; else if (e.key === 'ArrowUp' && q(u) && E(true)) { t = u; a = [1e3, 0]; } else if (e.key === 'ArrowLeft' && q(u) && !s.a[1]) { t = u; a = [1e3, 1e3]; } else if (e.key === 'Backspace' && q(u) && !s.a[1] && !l.b && !l.lv && !l.h && !l.x) { t = u; a = [1e3, 1e3]; }
  if (!t) return false; e.preventDefault(); e.stopPropagation(); tcGo(t.i, ...a); return true;
}
const inTc = e => TC && e.target && e.target.nodeType && (e.target.nodeType === 1 ? e.target : e.target.parentNode).closest('.tc') && tcEl();
ed.addEventListener('keydown', e => { if (inTc(e)) tcKey(e); else if (S.edit && !sl.on) ttInto(e); }, true);
ed.addEventListener('beforeinput', e => {
  ppX(); if (!inTc(e)) return; e.stopPropagation(); apFork(); const t = e.inputType; if (/^history/.test(t)) { e.preventDefault(); undo(t === 'historyUndo' ? -1 : 1); return; } if (/^format/.test(t)) { e.preventDefault(); const k = {formatBold:'bd', formatItalic:'it', formatUnderline:'un', formatStrikeThrough:'st'}[t]; if (k) runOp(k); return; } if (TR) { if (/^delete/.test(t)) { e.preventDefault(); trClear(); return; } trX(); } if (e.isComposing || comp) return;
  tcSel(); tbType(); if (t === 'insertParagraph') { e.preventDefault(); tcEnter(); return; } if (t === 'insertLineBreak') { e.preventDefault(); tcIns('\n'); return; } if (/^insertFrom(Drop|Yank)$/.test(t)) { e.preventDefault(); return; }
  if (/^deleteContentBackward|^deleteWordBackward/.test(t) && !TC.a && !TC.z) { e.preventDefault(); const g = ttOf(TC.i).g, W = g.r[0].length; if (g.r[TC.r][TC.c].t) return; if (g.r.every(r => r.every(c => !c.t.trim()))) { ttKill(TC.i); return; } if (g.r.length > 1 && !TC.c && g.r[TC.r].every(c => !c.t.trim())) { const r = TC.r; ttOp(TC.i, q => { q.r.splice(r, 1); }, {r:Math.max(0, r - 1), c:r ? W - 1 : 0}); return; } const n = TC.r * W + TC.c - 1; if (n >= 0) tcGo(TC.i, Math.floor(n / W), n % W); return; }
  typed();
}, true);
ed.addEventListener('compositionstart', e => { if (inTc(e)) { e.stopPropagation(); comp = true; tcD = 1; if (TR) trX(); tcSel(); tbType(); typed(); } }, true);
ed.addEventListener('compositionend', e => { if (!inTc(e)) return; e.stopPropagation(); comp = false; setTimeout(() => { if (!TC) return; tcRead(); const d = tcP; tcP = 0; if (d) tcMove(d); }, 0); }, true);
ed.addEventListener('input', e => { if (!inTc(e)) return; e.stopPropagation(); if (!comp) tcRead(); else tcD = 1; }, true);
// 칸에 붙이기: 표는 그 칸부터 채우고(모자라면 줄과 열이 늘어난다), 글은 그대로
ed.addEventListener('paste', e => {
  if (!inTc(e)) return; e.preventDefault(); e.stopPropagation(); const d = e.clipboardData; if (!d) return; const t = d.getData('text/plain'), h = d.getData('text/html'); tcSel(); const s = ttSegs(t, h), g = s && s.find(x => x.tb);
  if (g) { const [r, c] = trR(), R = g.tb.r; ttOp(TC.i, q => { while (q.r.length < Math.min(TTR, r + R.length)) q.r.push(tRow(q)); const W = Math.min(TTC, c + R[0].length); q.r = q.r.map(x => { const y = x.slice(); while (y.length < W) y.push(tc()); return y; }); R.forEach((x, i) => x.forEach((v, j) => { if (q.r[r + i] && c + j < TTC) q.r[r + i][c + j] = {...v}; })); }, {}); return; }
  if (TR) trX(); if (!t && !h) return; const l = h && /<(b|strong|i|em|u|a|span|mark|font)\b/i.test(h) ? htmlLines(h) : null; if (l && l.length && l.every(x => !atom(x))) tcIns(l.map(x => x.t).join('\n'), l.map(x => [...x.m].map(ch => mx({...un(ch), z:0})).join('')).join(PL)); else tcIns(t.replace(/\r/g, '').replace(/\n+$/, ''));
}, true);
ed.addEventListener('focusout', e => { if (!inTc(e)) return; e.stopPropagation(); setTimeout(() => { const a = document.activeElement; if (!TC || tcIs(a) || S.sheet || $('menuWrap').firstChild) return; if (a === ed) { tcOff(); return; } if (TOUCH) { if (tbHot()) { tcKeep(1); return; } if (document.hasFocus()) setTimeout(() => { if (TC && !tcIs(document.activeElement) && !S.sheet && !$('menuWrap').firstChild) { if (document.activeElement === ed) tcOff(); else endEdit(); } }, 220); } else if (a && a !== document.body) tcOff(); }, 0); }, true);
document.addEventListener('selectionchange', () => { if (!TC || comp) return; const a = TC.a, z = TC.z; tcSel(); if (TC.a !== a || TC.z !== z) sync(); });
// 마우스: 쓰는 중에는 누르는 순간 그 칸이 열려서, 바로 끌어 글을 고를 수 있다
document.addEventListener('mousedown', e => { if (e.button || TOUCH || !S.edit || S.view || S.sheet) return; const d = e.target.closest && e.target.closest('#ed .tt td'); if (!d) return; const c = d.querySelector('.tc'), id = d.closest('.l').dataset.i; if (tcEl() === c && c.contains(e.target)) return; if (c.contains(e.target)) tcGo(id, +c.dataset.r, +c.dataset.c, 'keep'); else { e.preventDefault(); tcGo(id, +c.dataset.r, +c.dataset.c); } }, true);   // 칸의 빈 곳을 누르면 글 끝으로
function ttClick(e) {
  if (TR) trX(); const d = e.target.closest('#ed .tt td'); if (!d) { if (e.target.closest('#ed .xtb')) { if (S.im) imX(); return true; } if (TC && !e.target.closest('.ttb')) tcOff(); return false; } const c = d.querySelector('.tc'), id = d.closest('.l').dataset.i, s = window.getSelection(); if (tcEl() === c) { if (document.activeElement !== c) { c.focus({preventScroll:true}); const n = ttOf(id).g.r[TC.r][TC.c].t.length; tcSet(n); } else tcSel(); ttRoom(); return true; } if (!S.edit && s && !s.isCollapsed && ed.contains(s.anchorNode)) return true; tcGo(id, +c.dataset.r, +c.dataset.c, {x:e.clientX, y:e.clientY}); return true;
}

/* ---------- 따라붙는 도구 ---------- */
const ttb = document.createElement('div'); ttb.className = 'near ttb'; ttb.id = 'ttb'; ttb.hidden = true; ttb.setAttribute('role', 'toolbar'); ttb.setAttribute('aria-label', '표 도구'); pane.appendChild(ttb);
// 칸에 들어갈 때 한 번: 표가 화면에 들어올 크기인데 도구와 겹치면 화면을 살짝 밀어 둘 다 보이게
function ttRoom() { const e = TC && !ttb.hidden && lineEl(TC.i), w = e && e.querySelector('.tts'); if (!w) return; const P = pane.getBoundingClientRect(), f = w.getBoundingClientRect(), b = ttb.getBoundingClientRect(), [top, low0] = barLim(P), low = blind ? Math.min(low0, window.innerHeight * .46) : low0, H = b.height + 12; if (!f.height || !b.height || f.height + H + 24 > low - top || b.bottom <= f.top || b.top >= f.bottom) return; const dock = ttb.classList.contains('dock'), d = dock ? f.bottom + 20 - b.top : -(top + H - f.top); if (d > 0 ? f.top - d >= top : true) main.scrollTop += d; ttBar(); }
function ttBar() { ttFlB(); trDraw();
  const l = TC && !S.sheet && !S.view ? ttOf(TC.i) : null, e = l && lineEl(l.i); if (!e) { ttb.hidden = true; return; } const b = (a, ic, n, k = '', p) => `<button class="rb" data-act="${a}" aria-label="${n}"${p === undefined ? '' : ` aria-pressed="${p}"`} ${tip(k ? `${n}  ${k}` : n)}>${I(ic)}</button>`;
  let h = b('ttR1', 'rowA', '아래에 행 더하기') + b('ttR0', 'rowD', '이 행 지우기') + '<i class="dv"></i>' + b('ttC1', 'colA', '오른쪽에 열 더하기') + b('ttC0', 'colD', '이 열 지우기') + '<i class="dv"></i>' + b('ttH', 'hdr', '첫 줄을 제목으로', '', !!l.g.h) + b('ttM', 'dots', '다른 모양으로, 옮기기, 지우기'); if (TR) { const q = trR(), n1 = q[2] - q[0] + 1, n2 = q[3] - q[1] + 1; h = `<span class="trn">${n1 * n2}칸</span>` + b('trCp', 'copy', '복사', '⌘C') + b('trCl', 'eras', '칸의 글 지우기', '⌫') + '<i class="dv"></i>' + b('ttR0', 'rowD', n1 > 1 ? `행 ${n1}개 지우기` : '이 행 지우기') + b('ttC0', 'colD', n2 > 1 ? `열 ${n2}개 지우기` : '이 열 지우기') + '<i class="dv"></i>' + b('trNo', 'x', '고른 것 풀기', 'esc'); } if (ttb._h !== h) { ttb.innerHTML = h; ttb._h = h; } ttb.hidden = false;
  const P = pane.getBoundingClientRect(), f = e.querySelector('.tts').getBoundingClientRect(), W = ttb.offsetWidth || 300, H = ttb.offsetHeight || 48, top = ($('bar').getBoundingClientRect().bottom || P.top + 60) - P.top + 6, low = (blind ? Math.min(P.height, window.innerHeight * .46) : P.height) - H - 10; ttb.classList.toggle('dock', !blind && P.width < 620 && TOUCH); if (!blind && P.width < 620 && TOUCH) { ttb.style.left = Math.max(8, (P.width - W) / 2) + 'px'; ttb.style.top = low + 'px'; return; }
  // 표 위에, 자리가 없으면 표 아래에. 표가 화면보다 길면 고친 칸(고른 네모)에서 먼 쪽에
  const c = trBox(l.i, trR()) || tcEl().getBoundingClientRect(); let y = f.top - P.top - H - 12; if (y < top) { const u = f.bottom - P.top + 22; y = u <= low ? u : (c.top + c.bottom) / 2 - P.top > (top + low + H) / 2 ? top : low; } ttb.style.left = Math.max(8, Math.min(P.width - W - 8, f.left - P.left)) + 'px'; ttb.style.top = y + 'px';
}
main.addEventListener('scroll', () => { if (TC && !ttb.hidden) { clearTimeout(ttBar.t); if (!ttb.classList.contains('dock')) ttb.style.opacity = 0; ttBar.t = setTimeout(() => { ttb.style.opacity = ''; ttBar(); }, 140); } }, {passive:true}); window.addEventListener('resize', () => { if (TC) setTimeout(ttBar, 30); }); if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (TC) setTimeout(ttBar, 60); });
const TK = [['tb', 'tb', '표'], ['dot', 'dotl', '점'], ['tab', 'tabk', '탭'], ['img', 'pic', '이미지']];
// 이미 들어 있는 표를 나중에 바꾸기
async function ttTo(id, k) { const l = ttOf(id); if (!l) return; const seg = [{tb:l.g}]; let im = null; if (k === 'img') { im = await ttImgs(seg); if (!im) { toast('이미지로 만들지 못했어요'); return; } } const i = vr().ls.findIndex(x => x.i === id); if (i < 0) return; push(); if (TC) tcOff0(); const o = cl(vr().ls), a = ttAs(seg, k, im); o.splice(i, 1, ...a); if (!o[i + a.length]) o.push(ln('')); vr().ls = o; patch(); if (S.edit && k !== 'img') setSel([i + a.length - 1, a[a.length - 1].t.length]); after(); ttBar(); toast(`${TK.find(x => x[0] === k)[2]}${k === 'tab' ? '으로' : '로'} 바꿨어요`, ['되돌리기', () => undo()]); }
const ttKinds = l => TK.slice(1).map(([k, ic, n]) => [ic, `${n}${k === 'dot' ? '으로 이은 글로' : k === 'tab' ? '으로 나눈 글로' : '로'}`, () => ttTo(l.i, k)]);
Object.assign(ACT, {
  ttAC(e) { const l = ttOf(e.dataset.l); if (l) { const n = l.g.r[0].length; ttAddC(l.i, n, TC && TC.i === l.i ? {c:n} : null); } }, ttAR(e) { const l = ttOf(e.dataset.l); if (l) { const n = l.g.r.length; ttAddR(l.i, n, TC && TC.i === l.i ? {r:n} : null); } },
  ttR1() { if (TC) ttAddR(TC.i, TC.r + 1, {r:TC.r + 1}); }, ttR0() { if (TC) ttDelR(); }, ttC1() { if (TC) ttAddC(TC.i, TC.c + 1, {c:TC.c + 1}); }, ttC0() { if (TC) ttDelC(); }, ttH() { if (TC) ttOp(TC.i, g => { g.h = g.h ? 0 : 1; }, {}); },
  ttM(e) { const l = TC && ttOf(TC.i); if (!l) return; const r = e.getBoundingClientRect(), G = l.g, i = vr().ls.indexOf(l); menu([...ttKinds(l), '-', TC.r && ['arrU', '이 행을 위로', () => ttMv(-1), '⌥↑'], TC.r < G.r.length - 1 && ['arrD', '이 행을 아래로', () => ttMv(1), '⌥↓'], TC.c && ['back', '이 열을 왼쪽으로', () => ttMv(-1, 1)], TC.c < G.r[0].length - 1 && ['right', '이 열을 오른쪽으로', () => ttMv(1, 1)], '-', ['copy', '표 복사', () => copyLs([vr().ls[i]], '표를 복사했어요\n시트나 문서에도 표로 붙어요')], ['trash', '표 지우기', () => ttKill(l.i), '', 'dng']], r); },
  ttBk() { ttBack(S.im); }
});

/* ---------- 표를 그림으로 ----------
   기기 안에서 그린다. 어두운 화면에서도 그림은 흰 바탕이라 어디에 붙여도 읽힌다. 원래 표를 g.ts 에 함께 두어 언제든 '표로' 돌아온다 */
const ttSrc = l => !!(l && l.x === 'img' && l.g.ts);
function ttBack(id) { const i = vr().ls.findIndex(l => l.i === id); if (i < 0 || !ttSrc(vr().ls[i])) return; imX(); push(); const o = cl(vr().ls); o[i] = ln('', '', {x:'tb', g:o[i].g.ts}); vr().ls = o; patch(); after(); toast('표로 되돌렸어요', ['되돌리기', () => undo()]); }
const TFM = {1:'#c60000', 2:'#006a83', 3:'#5724c2', 4:'#b000a4', 5:'#be1d00', 6:'#924f00', 7:'#007111', 8:'#005fbb', 9:'#606064'};   // 색을 깐 자리의 글자색: 화면의 --m 과 같다
function ttCv(g) {
  const cv = document.createElement('canvas'), x = cv.getContext && cv.getContext('2d'); if (!x) return null; const F = 'Pretendard Variable,Pretendard,-apple-system,sans-serif', fs = 16, lh = 25, px = 13, py = 9, MX0 = 300, N = ttNumC(g), font = (y, h) => `${y.i ? 'italic ' : ''}${y.b || h ? 700 : 400} ${fs}px ${F}`;
  // 칸마다 글을 낱말로 나누어 줄에 담는다. 한 낱말이 너무 길면 글자에서 끊는다
  const cells = g.r.map((r, i) => r.map(c => { const H = g.h && !i, L0 = [[]]; let w = 0; const W = [0], add = (t, y, n) => { L0[L0.length - 1].push([t, y]); w += n; W[W.length - 1] = w; }, br = () => { L0.push([]); W.push(0); w = 0; }; runs(c.t, c.m).forEach(([t, k]) => { const y = un(k); x.font = font(y, H); t.split(/(\n| )/).forEach(p => { if (p === '') return; if (p === '\n') { br(); return; } let n = x.measureText(p).width; if (w + n > MX0 && w && p !== ' ') br(); while (n > MX0) { let q = p.length; while (q > 1 && x.measureText(p.slice(0, q)).width > MX0) q--; const z = p.slice(0, q); add(z, y, x.measureText(z).width); br(); p = p.slice(q); n = x.measureText(p).width; } if (p) add(p, y, n); }); }); return {l:L0, w:Math.max(...W), W}; }));
  const cw = g.r[0].map((_, j) => Math.max(44, ...cells.map(r => Math.ceil(r[j].w) + px * 2))), ch = cells.map(r => Math.max(...r.map(c => c.l.length)) * lh + py * 2), TW = cw.reduce((a, b) => a + b, 0) + 2, TH = ch.reduce((a, b) => a + b, 0) + 2, k = Math.min(2, 2400 / TW, 2400 / TH); cv.width = Math.ceil(TW * k); cv.height = Math.ceil(TH * k); x.scale(k, k); x.fillStyle = '#fff'; x.fillRect(0, 0, TW, TH); let Y = 1; const rg = v => `rgb(${v.join(',')})`;
  cells.forEach((r, i) => { let X = 1; r.forEach((c, j) => { const H = g.h && !i, bg = g.r[i][j].k; if (H || bg) { x.fillStyle = bg ? rg(HLB[bg]) : '#f1f2f4'; x.fillRect(X, Y, cw[j], ch[i]); } c.l.forEach((ws, n) => { let q = X + (N[j] ? cw[j] - px - c.W[n] : px); const y0 = Y + py + n * lh + 17.500; ws.forEach(([t, y]) => { x.font = font(y, H); const w = x.measureText(t).width; if (hlOf(y)) { x.fillStyle = rg(HLB[hlOf(y)]); x.fillRect(q - 1, y0 - 15, w + 2, 20); } x.fillStyle = y.c ? bg || hlOf(y) ? TFM[y.c] : rg(RGB[y.c]) : y.u ? '#185fbb' : '#1c1d21'; x.fillText(t, q, y0); if (y.n & 1 || y.u) x.fillRect(q, y0 + 3, w, 1); if (y.n & 2) x.fillRect(q, y0 - 5.500, w, 1); q += w; }); }); X += cw[j]; }); Y += ch[i]; });
  x.strokeStyle = '#d9dbe0'; x.lineWidth = 1; x.beginPath(); let a = 1; for (let i = 0; i <= ch.length; i++) { const y = Math.min(TH - .5, a + (i ? 0 : -.5)); x.moveTo(.5, y); x.lineTo(TW - .5, y); a += ch[i] || 0; } a = 1; for (let j = 0; j <= cw.length; j++) { const z = Math.min(TW - .5, a + (j ? 0 : -.5)); x.moveTo(z, .5); x.lineTo(z, TH - .5); a += cw[j] || 0; } x.stroke(); cv._w = Math.round(TW); cv._h = Math.round(TH); return cv;
}
async function ttImgs(segs) { const o = []; try { if (document.fonts && document.fonts.load) await Promise.race([Promise.all(['16px Pretendard Variable', '700 16px Pretendard Variable'].map(f => document.fonts.load(f, '가'))), new Promise(r => setTimeout(r, 700))]); } catch (_) {} for (let i = 0; i < segs.length; i++) { if (!segs[i].tb) continue; const c = ttCv(segs[i].tb); if (!c) return null; const b = await new Promise(r => c.toBlob(r, 'image/png')); if (!b) return null; const id = NC.newId('p'); PIC[id] = {u:URL.createObjectURL(b), w:c._w, h:c._h}; PDB.put(id, {b, w:c._w, h:c._h}); o[i] = id; } return o; }

/* ---------- 새 표: 칸 수 고르기 ----------
   손가락은 누르거나 끌어서, 마우스는 올려서, 글쇠는 화살표와 Enter 로. 고르는 순간 바로 들어가고 첫 칸에서 쓰기 시작한다 */
const TG = 6; function ttAsk() { sheet({k:'ttn', r:3, c:3}); }
SH.ttn = o => ['새 표', `<div class="tgs" id="tgs"><b>${o.c}열 ${o.r}행</b><small>${TOUCH ? '원하는 크기의 끝 칸을 눌러 주세요' : '원하는 크기의 끝 칸을 누르세요. 화살표와 Enter로도 돼요'}</small></div><div class="tgg" id="tgg" style="--n:${TG}">${Array.from({length:TG * TG}, (_, i) => { const r = Math.floor(i / TG) + 1, c = i % TG + 1; return `<button data-act="ttMk" data-r="${r}" data-c="${c}" class="${r <= o.r && c <= o.c ? 'on' : ''}${r === 1 && c <= o.c ? ' hd' : ''}" aria-label="${c}열 ${r}행"></button>`; }).join('')}</div>`, ''];
function ttPick(r, c) { const o = S.sheet; if (!o || o.k !== 'ttn' || o.r === r && o.c === c) return; o.r = r; o.c = c; $('tgs').firstChild.textContent = `${c}열 ${r}행`; [...$('tgg').children].forEach(b => { const R = +b.dataset.r, K = +b.dataset.c; b.className = (R <= r && K <= c ? 'on' : '') + (R === 1 && K <= c ? ' hd' : ''); }); }
{ let d = 0; const hit = e => { const b = document.elementFromPoint && document.elementFromPoint(e.clientX, e.clientY), q = b && b.closest && b.closest('#tgg button'); if (q) ttPick(+q.dataset.r, +q.dataset.c); return q; }; document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('#tgg')) { d = 1; hit(e); } }); document.addEventListener('pointermove', e => { if (S.sheet && S.sheet.k === 'ttn' && (d || e.pointerType === 'mouse')) { if (hit(e) && d) d = 2; } }); document.addEventListener('pointerup', e => { const w = d; d = 0; if (w === 2 && S.sheet && S.sheet.k === 'ttn' && hit(e) && e.pointerType !== 'mouse') { const o = S.sheet; swEnd = Date.now(); ttMake(o.r, o.c); } }); document.addEventListener('pointercancel', () => { d = 0; }); }
document.addEventListener('keydown', e => { const o = S.sheet; if (!o || o.k !== 'ttn') return; const k = {ArrowRight:[0, 1], ArrowLeft:[0, -1], ArrowDown:[1, 0], ArrowUp:[-1, 0]}[e.key]; if (k) { e.preventDefault(); e.stopImmediatePropagation(); ttPick(Math.max(1, Math.min(TG, o.r + k[0])), Math.max(1, Math.min(TG, o.c + k[1]))); } else if (e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); ttMake(o.r, o.c); } }, true);
function ttMake(r, c) { const b = S.back || S.last; closeSheet(); if (!S.edit) startEdit(undefined, undefined, b ? b.a : undefined); else if (b) { ed.focus({preventScroll:true}); setSel(b.a, b.z); } S.back = null; const t = ttNew(r, c); act((l, s) => opAtom(l, s.a[0], [t])); tcGo(t.i, 0, 0); }
ACT.ttMk = e => ttMake(+e.dataset.r, +e.dataset.c);

/* ---------- 붙여넣은 표의 모양 고르기 ----------
   HB: "기본은 표로 들어오게 하고 지금 토스트 메시지처럼 팝업을 띄워서 버튼 4개 … 표가 이미 선택되어 있는 상태로 … 고른 옵션에 따라 바꿔주면 돼"
   바꿀 때마다 붙이기 앞으로 돌아가 다시 넣는다. 그래서 되돌리기(⌘Z) 한 번이면 언제나 붙이기 앞이다 */
let PP = null, ppT = 0; const ppW = document.createElement('div'); ppW.className = 'ppw'; ppW.hidden = true; app.appendChild(ppW);
function ppPut(segs) { const s = sel(); if (sl.on) slX(); act((l, s) => insLines(flat(s) ? l : delRange(l, s), s.a, ttAs(segs, 'tb'))); PP = {segs, s, k:'tb', ls:vr().ls, n:S.id, v:S.v}; ppShow(); }
function ppShow() { $('toastWrap').innerHTML = ''; ppW.innerHTML = `<div class="ppb" role="group" aria-label="붙여넣은 표의 모양"><div class="seg" style="--n:4;--i:0"><span class="pill"></span>${TK.map(([k, ic, n]) => `<button data-act="ppK" data-v="${k}" aria-pressed="${k === PP.k}">${I(ic, 's')}${n}</button>`).join('')}</div></div>`; ppW.hidden = false; const b = pane.getBoundingClientRect(), A = app.getBoundingClientRect(); if (b.width) { ppW.style.left = b.left - A.left + 'px'; ppW.style.width = b.width + 'px'; } ppW.style.bottom = blind ? '56%' : ''; an(ppW.firstChild, [{opacity:0, transform:'translateY(16px) scale(.96)'}, {opacity:1, transform:'none'}], 420); ppWait(); }
const ppWait = () => { clearTimeout(ppT); ppT = setTimeout(() => ppX(), 9000); };
function ppX() { if (!PP) return; PP = null; clearTimeout(ppT); const b = ppW.firstChild; if (b) an(b, [{opacity:1}, {opacity:0, transform:'translateY(10px)'}], 220, {fill:'forwards'}).onfinish = () => { if (!PP) { ppW.hidden = true; ppW.innerHTML = ''; } }; }
async function ppGo(k, e) {
  const P = PP; if (!P || P.k === k || P.busy) { ppWait(); return; } if (vr().ls !== P.ls || S.id !== P.n || S.v !== P.v) { ppX(); return; } segGo(e); ppWait(); let im = null; if (k === 'img') { P.busy = 1; im = P.im || await ttImgs(P.segs); P.busy = 0; if (!im) { const b = ppW.querySelector(`[data-v="${P.k}"]`); if (b) segGo(b); toast('이미지로 만들지 못했어요'); return; } P.im = im; if (PP !== P || vr().ls !== P.ls) return; }
  const y = main.scrollTop; if (TC) tcOff0(); undo(); const old = new Set(vr().ls.map(l => l.i)); push(P.s); const r = insLines(flat(P.s) ? vr().ls : delRange(vr().ls, P.s), P.s.a, ttAs(P.segs, k, im)); vr().ls = r.ls; patch(); if (S.edit) setSel(r.pos); after(); typeAt = 0; main.scrollTop = y; P.k = k; P.ls = vr().ls; r.ls.forEach(l => { if (!old.has(l.i)) an(lineEl(l.i), [{opacity:.15}, {opacity:1}], 320); });
}
ACT.ppK = e => { ppGo(e.dataset.v, e); };
ppW.addEventListener('pointerenter', () => clearTimeout(ppT)); ppW.addEventListener('pointerleave', () => { if (PP) ppWait(); });
document.addEventListener('pointerdown', e => { if (PP && !(e.target.closest && e.target.closest('.ppw'))) ppX(); }, true);
KEYS.push(['KeyB', 0, 1, () => { if (!S.view && !S.sheet) ttAsk(); }, '⇧⌥B', '표 넣기']);
