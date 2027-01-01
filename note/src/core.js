/* ---------- 글의 모양: 줄 하나 = {i:줄 이름표, lv:단계, b:글머리(0 없음 · 1 점 · 2 줄표 · 3 성경 절), q:절 번호, t:글, m:표식}
   표식은 글자마다 하나(회의록 앱과 같은 방식). 색 아홉 · 크기(문단 서식의 20 ~ 1640%, 가장 크게는 200px) · 굵게 · 기울임을 한 글자에 담는다. t 와 m 의 길이는 언제나 같다 ---------- */
const M0 = 0x100, MAXD = 8;
// 크기 z: 0 = 서식 그대로, 그 밖에는 비율(%). 크기를 준 글자의 표식은 0x4E00 부터(한자 자리라 저장하거나 옮길 때 다른 글자로 합쳐지거나 나뉘지 않는다), 안 준 글자는 전처럼 0x100 부터
// 옛 표식의 크기 1 · 2 · 3 (작게 · 크게 · 아주 크게)은 80 · 135 · 180% 로 읽고, 새로 쓸 때 저절로 새 표식이 된다
const ZL = [0, 80, 135, 180], M1 = 0x4E00, PXM = 200, zE = z => z <= 500 ? z : 500 + Math.min(380, Math.round((z - 500) / 3)), zD = e => e <= 500 ? e : 500 + (e - 500) * 3, pct = (px, base) => { const p = zD(zE(Math.max(20, Math.min(1640, Math.round(Math.max(8, Math.min(PXM, px)) / base * 100))))); return p === 100 ? 0 : p; };   // 가장 큰 글자는 200px. 500% 까지는 1% 씩, 그 위로 1640% 까지는 3% 씩 적는다(한자 자리를 넘지 않게)
// 링크 u: 주소는 글자 하나에 담을 수 없어서, 링크가 든 표식은 표 MX 의 자리를 0xE000 부터의 글자로 가리킨다. 표는 기억 속에만 있고 저장 · 복사할 때는 packLs 가 줄마다 [시작, 끝, 주소]로 풀어 적는다
const MX = [], MK = new Map(), M2 = 0xE000;
// 밑줄과 취소선 n: 1 밑줄 · 2 취소선 · 3 둘 다. 자주 쓰는 모양이 아니라 링크와 같은 표에 두고, 저장할 때는 줄마다 d:[[시작, 끝, n]] 으로 풀어 적는다
const mk = (c = 0, z = 0, b = 0, i = 0, u, n0) => { const m = mk0(c, z, b, i); if (!u && !n0) return m; const k = m + (n0 || 0) + (u || ''); let n = MK.get(k); if (n === undefined) { if (MX.length >= 6400) return m; n = MX.length; MX.push({...un(m), ...(u ? {u} : {}), ...(n0 ? {n:n0} : {})}); MK.set(k, n); } return String.fromCharCode(M2 + n); };
// 형광펜은 같은 칸의 위쪽에 둔다: n 의 셋째 자리부터 색 번호(1 ~ 9)
const hlOf = x => (x.n || 0) >> 2 & 15, hlTo = (x, c) => { x.n = (x.n || 0) & ~60 | c << 2; };
// 글꼴은 그 위 여섯 자리(1 ~ 63 = FF 의 no, 0 = 서식 세트대로)
const ffN = x => (x.n || 0) >> 6 & 63, ffTo = (x, f) => { x.n = (x.n || 0) & 63 | f << 6; };
const mx = x => mk(x.c, x.z, x.b, x.i, x.u, x.n), isTb = ch => ch >= '\uE000' && ch < '\uF900', isLk = ch => isTb(ch) && !!un(ch).u;
const mk0 = (c, z, b, i) => { if (z > 0 && z < 4) z = ZL[z]; return z && z !== 100 ? String.fromCharCode(M1 + (zE(z) - 1) * 40 + c + (b ? 10 : 0) + (i ? 20 : 0)) : String.fromCharCode(M0 + c + (b ? 40 : 0) + (i ? 80 : 0)); };
const un = ch => { if (ch && ch >= '\uE000') return {...(MX[ch.charCodeAt(0) - M2] || {c:0, z:0, b:0, i:0})}; if (ch && ch.charCodeAt(0) >= M1) { const n = ch.charCodeAt(0) - M1, r = n % 40; return {c:r % 10, z:zD((n / 40 | 0) + 1), b:r / 10 & 1, i:r >= 20 ? 1 : 0}; } const n = ch ? ch.charCodeAt(0) - M0 : 0, r = n % 40; return {c:r % 10, z:ZL[r / 10 | 0], b:n % 80 >= 40 ? 1 : 0, i:n >= 80 ? 1 : 0}; };
const PL = mk(), rep = (m, n) => m.repeat(Math.max(0, n));
// 줄 이름표는 어느 기기에서 만들어도 겹치지 않아야 한다: 두 기기의 글을 줄마다 합치는 바탕이다
let lid = 0; const LID0 = typeof SEED === 'undefined' ? Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 7) : '', newId = () => 'l' + LID0 + (++lid).toString(36) + (typeof SEED === 'undefined' ? '' : SEED), noteId = () => 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const ln = (t = '', m, o = {}) => ({i:newId(), lv:0, b:0, q:'', t, m:m === undefined ? rep(PL, t.length) : m, ...o});
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const cls = ch => { const x = un(ch); return [x.c && 'c' + x.c, x.z && 'z' + x.z, x.b && 'fb', x.i && 'fi', x.n & 1 && 'du', x.n & 2 && 'ds', hlOf(x) && 'hl hl' + hlOf(x), ffN(x) && 'f_' + ffN(x) + (typeof ffNeed === 'function' ? ffNeed(ffN(x)) : ''), x.u && 'lk u' + (ch.charCodeAt(0) - M2)].filter(Boolean).join(' '); };
const runs = (t, m) => { const o = []; for (let i = 0; i < t.length;) { let j = i; while (j < t.length && m[j] === m[i]) j++; o.push([t.slice(i, j), m[i]]); i = j; } return o; };
// 유튜브 로고로 보이는 글자. 밖으로 나갈 때는 주소가 된다
const LGC = '\u25b7', ytU = u => /^https?:\/\/((www|m|music)\.)?(youtu\.be|youtube(-nocookie)?\.com)\//i.test(u || ''), lgOut = l => l.t.includes(LGC) && l.m ? [...l.t].map((c, i) => c === LGC && ytU(un(l.m[i]).u) ? un(l.m[i]).u : c).join('') : l.t;
const runHtml = (t, m) => runs(t, m).map(([x, k]) => k === PL ? esc(x) : `<span class="${cls(k)}${x === LGC && ytU(un(k).u) ? ' yl' : ''}">${esc(x)}</span>`).join('');
// 줄의 종류 x: 없음 = 글 · hr 가로줄 · img 그림(g 에 설정) · q 인용 · p 핵심 문장 · e 예화 · memo 나만 보는 메모. 글머리 b 에는 4 할 일(q '1' = 했음)과 5 번호가 더 있다
const atom = l => !!l && (l.x === 'hr' || l.x === 'img' || l.x === 'ai' || l.x === 'tb'), BOX = {p:'핵심 문장', q:'인용', e:'예화', memo:'나만 보는 메모', cp:'복사 블럭'};
// 번호는 적어 두지 않고 차례로 센다. 빈 줄 · 그림 · 더 들어간 줄은 건너뛰고, 같은 깊이의 보통 글 · 제목 · 가로줄을 만나면 1 부터 다시
// 한 단계 들어간 번호는 1-1, 두 단계는 1-1-1. q 는 상태다: '1' 끝남 · 's' 보냄 · 'm' 다른 노트로 옮김 · 'l' 나중에
const skipN = l => l.x === 'img' || l.x === 'ai' || l.x === 'tb' || !l.t.trim() && l.x !== 'hr' && l.b !== 5;
// r: 번호를 손으로 정한 줄. 1 이상 = 그 수부터 다시 · -1 = 사이에 무엇이 있든 앞의 같은 깊이 번호에 이어서
const nSame = (l, k) => l.b === 5 && l.lv === k.lv && l.x === k.x, nBefore = (ls, i) => { const k = ls[i]; for (let j = i - 1; j >= 0; j--) if (nSame(ls[j], k)) return j; else if (ls[j].b === 5 && ls[j].lv < k.lv && !ls[j].x === !k.x) return -1; return -1; };
// 옛 r 양수도 읽는다. 새 시작점은 startAt, 건너뛰어 잇기는 종전대로 r = -1.
const numStart = l => Number.isSafeInteger(l.startAt) && l.startAt > 0 ? l.startAt : l.r > 0 ? l.r : 0;
function clearNum(l) { delete l.r; delete l.startAt; delete l.numFmt; }
const numOf = (ls, i) => { let n = 1; const k = ls[i]; if (numStart(k)) return numStart(k); if (k.r === -1) { const j = nBefore(ls, i); if (j >= 0) return numOf(ls, j) + 1; } for (let j = i - 1; j >= 0; j--) { const l = ls[j]; if (skipN(l)) continue; if (isHead(l)) break; if (l.lv > k.lv) continue; if (nSame(l, k)) { if (numStart(l)) return numStart(l) + n; if (l.r === -1) return numOf(ls, j) + n; n++; } else break; } return n; };
// 번호 자리의 너비(em): 잇달아 선 같은 깊이의 번호끼리 가장 긴 것에 맞춘다. 3-3-1 도 글자와 겹치지 않는다
const nEm = s => Math.max(1.6, [...s].reduce((a, c) => a + (c === '-' ? .46 : c === '.' ? .3 : .64), .46)), numW = ls => { const o = [], g = []; ls.forEach((l, i) => { if (l.b === 5) { g.length = Math.min(g.length, l.lv + 1); const q = g[l.lv] || (g[l.lv] = {w:0, l:[]}); q.l.push(i); q.w = Math.max(q.w, nEm(glyph(l, i, ls))); q.l.forEach(k => { o[k] = q.w; }); } else if (l.x === 'hr' || isHead(l) || !skipN(l) && !l.lv) g.length = 0; }); return o; };
// 여기서 1 부터(v = 1) · 앞 번호에 이어서(v = 0): 저절로 이어지면 표시를 걷고, 아니면 -1 을 적는다
function opRest(ls, i, v) { const o = cl(ls), l = o[i]; if (!l || l.b !== 5) return null; delete l.r; delete l.startAt; if (v !== 0) { if (!Number.isSafeInteger(v) || v < 1) return null; l.startAt = v; } else { const j = nBefore(o, i); if (j < 0) return null; if (numOf(o, i) !== numOf(o, j) + 1) l.r = -1; } return o; }
const numPath = (ls, i) => { const k = ls[i]; let p = ''; if (k.lv) for (let j = i - 1; j >= 0; j--) { const l = ls[j]; if (skipN(l) || l.lv >= k.lv) { if (l.x === 'hr') break; continue; } if (isHead(l)) break; if (l.b === 5 && l.x === k.x) { p = numPath(ls, j) + '-'; break; } if (!l.lv) break; } return p + numOf(ls, i); };
// 글머리 모양: 처음에는 깊이마다 셋이 돌아간다. 서식 세트에서 깊이마다 바꿀 수 있다(T.bl = {깊이: 모양}, sty.js 의 bulSet 이 그리기 전에 넣어 준다)
// 번호 흐름과 같은 경계. 빈 줄과 그림, 항목 안의 이어 쓰기는 건너뛴다.
function numBlock(ls, i) {
  const k = ls[i], ids = [i];
  for (const d of [-1, 1]) {
    let prev = k, gap = Infinity;
    for (let j = i + d; ls[j]; j += d) {
      const l = ls[j];
      if (skipN(l)) continue;
      if (isHead(l) || l.x === 'hr') break;
      if (l.b !== 5) {
        if (!l.lv) break;
        gap = Math.min(gap, l.lv);
        continue;
      }
      // 양쪽 번호 중 얕은 쪽보다 깊은 본문만 항목 안의 설명이다.
      if (l.x !== k.x || gap <= Math.min(prev.lv, l.lv)) break;
      ids.push(j);
      prev = l;
      gap = Infinity;
    }
  }
  return ids;
}
function opNumFormat(ls, i, fmt) {
  const o = cl(ls);
  for (const j of numBlock(ls, i)) {
    if (fmt === 'off') { clearNum(o[j]); o[j].b = 0; o[j].q = ''; }
    else if (fmt) o[j].numFmt = fmt;
    else delete o[j].numFmt;
  }
  return o;
}
function numGlyph(l, i, ls) {
  if (!ls) return '1.';
  if (l.numFmt) {
    const n = numOf(ls, i);
    if (l.numFmt === 'circle' && n <= 20) return String.fromCodePoint(0x245f + n);
    if (l.numFmt === 'right') return n + ')';
    if (l.numFmt === 'paren' || l.numFmt === 'circle') return '(' + n + ')';
  }
  const p = numPath(ls, i);
  return p + (p.includes('-') ? '' : '.');
}
let BUL = null; const GL = ['•', '◦', '▪'], glAt = lv => (BUL && BUL[lv]) || GL[lv % 3], glyph = (l, i, ls) => l.b === 1 ? glAt(l.lv) : l.b === 2 ? '–' : l.b === 3 ? l.q : l.b === 4 ? l.q ? '☑' : '☐' : l.b === 5 ? numGlyph(l, i, ls) : '';

// AI 카드는 뷰 모드에 보이게 한 것만 글로 풀어 나온다. 나만 보는 메모와 감춘 카드는 밖으로 나가지 않는다
const vwLs = ls => ls.flatMap(l => l.x === 'ai' ? l.g && l.g.vw ? l.g.k === 'drv' ? dvVw(l) : l.g.ls : [] : [l]);
/* ---------- 링크 ---------- */
const packLs = ls => ls.map(l => { if (l.x === 'img' && l.g && l.g.ts && l.g.ts.r) return {...l, g:{...l.g, ts:{...l.g.ts, r:l.g.ts.r.map(packLs)}}}; if (l.x === 'tb' && l.g) return {...l, g:{...l.g, r:l.g.r.map(packLs)}}; if (l.x === 'ai' && l.g) return {...l, g:{...l.g, ls:packLs(l.g.ls)}}; if (!l.m || ![...l.m].some(isTb)) return l; const u = [], d = []; let m = ''; [...l.m].forEach((ch, k) => { const x = un(ch); m += mk(x.c, x.z, x.b, x.i); if (x.n) { const p = d[d.length - 1]; if (p && p[1] === k && p[2] === x.n) p[1]++; else d.push([k, k + 1, x.n]); } if (!x.u) return; const p = u[u.length - 1]; if (p && p[1] === k && p[2] === x.u) p[1]++; else u.push([k, k + 1, x.u]); }); return {...l, m, ...(u.length ? {u} : {}), ...(d.length ? {d} : {})}; });
const unpackLs = ls => ls.map(l => { if (l.x === 'img' && l.g && l.g.ts && l.g.ts.r) return {...l, g:{...l.g, ts:{...l.g.ts, r:l.g.ts.r.map(unpackLs)}}}; if (l.x === 'tb' && l.g) return {...l, g:{...l.g, r:l.g.r.map(unpackLs)}}; if (l.x === 'ai' && l.g) return {...l, g:{...l.g, ls:unpackLs(l.g.ls)}}; if (!l.u && !l.d) return l; const {u = [], d = [], ...o} = l, m = [...o.m]; d.forEach(([a, z, n]) => { for (let k = a; k < z && k < m.length; k++) m[k] = mx({...un(m[k]), n:n & 4095}); }); u.forEach(([a, z, x]) => { const v = lkOk(x); if (v) for (let k = a; k < z && k < m.length; k++) { m[k] = mx({...un(m[k]), u:v}); } }); return {...o, m:m.join('')}; });
// 받는 주소: 웹 · 메일 · 전화 · 노트. 그 밖의 것(javascript: 같은)은 받지 않는다
function lkOk(s) {
  s = String(s || '').trim(); if (!s || s.length > 2000 || /[\s<>"\\]/.test(s)) return ''; const n = s.match(/^https:\/\/(?:www\.)?sweeter\.my\/note\/?#n\/([\w%-]+)$/i); if (n) return 'note:' + decodeURIComponent(n[1]); if (/^note:[\w-]+$/.test(s) || /^mailto:[^@]+@[^@]+\.[^@]+$/i.test(s) || /^tel:[+\d()-]{3,20}$/i.test(s)) return s;
  if (/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(s)) return 'mailto:' + s; if (/^(\+\d{1,3}-?)?0?\d{1,3}-\d{3,4}-\d{4}$/.test(s) || /^0\d{8,10}$/.test(s)) return 'tel:' + s;
  if (!/^https?:\/\//i.test(s)) { if (/^[a-z][a-z\d+.-]*:/i.test(s) && !/^[\w.-]+\.[a-z]{2,}:\d/i.test(s) || !/^[\w가-힣-]+(\.[\w가-힣-]+)*\.[a-z가-힣]{2,}(:\d+)?([\/?#]\S*)?$/i.test(s)) return ''; s = 'https://' + s; } try { const u = new URL(s); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') && !u.username ? s : ''; } catch (_) { return ''; }
}
// 링크의 앞뒤에 이어 쓴 글은 링크가 아니다. 브라우저는 이어 붙이므로, 새로 들어온 글자를 찾아 링크를 뗀다: 링크 한가운데에 쓴 것만 링크로 남는다
function lkEdge(t0, m0, t, m) {
  if (![...m0].some(isLk) && ![...m].some(isLk)) return m; let a = 0; while (a < t.length && a < t0.length && t[a] === t0[a]) a++; let z = 0; while (z < t.length - a && z < t0.length - a && t[t.length - 1 - z] === t0[t0.length - 1 - z]) z++; const g = k => (m0[k] && un(m0[k]).u) || '', l = a ? g(a - 1) : '', r = z ? g(t0.length - z) : '', mid = l === r ? l : '';
  return [...m].map((ch, k) => { const u = k < a ? g(k) : k >= t.length - z ? g(k - t.length + t0.length) : mid, x = un(ch); return (x.u || '') === u ? ch : mx({...x, u}); }).join('');
}

/* 자리 = [줄 번호, 글자 번호]. 고른 데 = {a, z} (a 가 앞) */
const cl = ls => ls.map(l => ({...l}));
const oneDef = (s, ls) => { const f = p => { const i = Math.max(0, Math.min(ls.length - 1, p[0])); return [i, Math.max(0, Math.min(ls[i].t.length, p[1]))]; }; return {a:f(s.a), z:f(s.z)}; };
const flat = s => s.a[0] === s.z[0] && s.a[1] === s.z[1];
// 줄바꿈으로 끝난 고르기는 마지막 줄을 빼고 본다
const span = s => [s.a[0], s.z[0] > s.a[0] && s.z[1] === 0 ? s.z[0] - 1 : s.z[0]];

// 들여쓰기 · 내어쓰기: 고른 줄을 함께, 한 번에 여러 단계도
function opIndent(ls, s, d) { const o = cl(ls), [p, q] = span(s); for (let i = p; i <= q; i++) if (p === q || o[i].t.trim()) o[i].lv = Math.max(0, Math.min(MAXD, o[i].lv + d)); return o; }
function inheritNumFormat(o, i, old = o, seen = new Set()) {
  const ids = numBlock(o, i);
  let source = Infinity;
  for (const j of ids) {
    seen.add(j);
    if (old[j].b === 5 && (old !== o || j !== i)) source = Math.min(source, j);
  }
  if (source === Infinity) return;
  const fmt = old[source].numFmt;
  for (const j of ids) {
    if (fmt) o[j].numFmt = fmt;
    else delete o[j].numFmt;
  }
}
function opBullet(ls, s, kind = 1) {
  const o = cl(ls), [p, q] = span(s), seen = new Set();
  const on = o.slice(p, q + 1).every(l => p !== q && !l.t.trim() || l.b === kind);
  for (let i = p; i <= q; i++) {
    const l = o[i];
    if (p !== q && !l.t.trim()) continue;
    if (!on && l.b === kind) continue;
    clearNum(l); l.b = on ? 0 : kind; l.q = '';
  }
  // 기존 목록을 늘리거나 두 목록을 이으면 앞쪽의 형식을 따른다.
  if (!on && kind === 5) for (let i = p; i <= q; i++) {
    if (o[i].b !== 5 || seen.has(i)) continue;
    inheritNumFormat(o, i, ls, seen);
  }
  return o; }
function delRange(ls, s) {
  const o = cl(ls), [p, a] = s.a; let [q, z] = s.z; if (q > p && !z && atom(o[q])) { q--; z = o[q].t.length; } if (atom(o[p])) { const n = ln('', '', {lv:0}); if (p === q) { o.splice(p, 1, n); return o; } o[p] = n; } const x = o[p], y = o[q]; x.m = x.m.slice(0, a) + y.m.slice(z); x.t = x.t.slice(0, a) + y.t.slice(z); if (!a && q > p && !x.t) x.b = x.b; o.splice(p + 1, q - p); return o;
}
function insText(ls, pos, t, mark) { const o = cl(ls); if (atom(o[pos[0]])) { o.splice(pos[0] + 1, 0, ln(t, mark && rep(mark, t.length))); return o; } const l = o[pos[0]], k = mark || (pos[1] ? l.m[pos[1] - 1] : l.m[0]) || PL; l.t = l.t.slice(0, pos[1]) + t + l.t.slice(pos[1]); l.m = l.m.slice(0, pos[1]) + rep(k, t.length) + l.m.slice(pos[1]); return o; }
// Enter: 글머리와 단계를 이어 준다. 빈 글머리에서는 한 단계 나오고, 맨 앞이면 글머리를 끝낸다. 성경 절 뒤에서는 보통 줄로
function opEnter(ls, pos) {
  const o = cl(ls), [i, a] = pos, l = o[i]; if (atom(l)) { o.splice(i + 1, 0, ln('')); return {ls:o, pos:[i + 1, 0]}; }
  if (a === l.t.length && numTyped(o, i)) return {ls:o, pos:[i, 0]};
  if (!l.t.trim() && !l.b && l.lv && !l.x && itemAt(o, i) >= 0) { const p = o[itemAt(o, i)]; l.b = 5; l.lv = p.lv; l.q = ''; l.t = l.m = ''; return {ls:o, pos:[i, 0]}; }   // 항목 안의 이어 쓴 줄이 비었으면 다음 번호로
  if (!l.t && l.h) { delete l.h; return {ls:o, pos:[i, 0]}; } if (!l.t.trim() && l.x) { delete l.x; clearNum(l); l.b = 0; l.q = ''; l.lv = 0; return {ls:o, pos:[i, 0]}; }   // 상자 안의 빈 줄에서 Enter 를 치면 상자가 끝난다
  if (!l.t.trim() && (l.b || l.lv)) { if (l.lv) l.lv--; else { clearNum(l); l.b = 0; l.q = ''; } l.t = l.m = ''; return {ls:o, pos:[i, 0]}; }
  if (!a && l.t) { const r = l.r, startAt = l.startAt; delete l.r; delete l.startAt; o.splice(i, 0, ln('', '', {lv:l.lv, b:l.b === 3 ? 0 : l.b, ...(l.numFmt ? {numFmt:l.numFmt} : {}), ...(r ? {r} : {}), ...(startAt ? {startAt} : {}), ...(l.x ? {x:l.x} : {}), ...(l.al ? {al:l.al} : {})})); return {ls:o, pos:[i + 1, 0]}; }
  const n = ln(l.t.slice(a), l.m.slice(a), {lv:l.lv, b:l.b === 3 ? 0 : l.b, ...(l.numFmt ? {numFmt:l.numFmt} : {}), ...(l.x ? {x:l.x} : {}), ...(l.al ? {al:l.al} : {})}); l.t = l.t.slice(0, a); l.m = l.m.slice(0, a); const sp = n.t.match(/^ +/); if (sp) { n.t = n.t.slice(sp[0].length); n.m = n.m.slice(sp[0].length); }
  o.splice(i + 1, 0, n); return {ls:o, pos:[i + 1, 0]};
}
// 애플 메모에서 쓰시던 대로 '1' 만 쓰고 Enter 를 치면 번호가 된다. 차례에 맞을 때만(1, 다음 번호, 1-1)
function numTyped(o, i) { const l = o[i], m = !l.b && !l.x && !l.h && l.t.match(/^\s*(\d{1,2}(?:-\d{1,2}){0,3})\s*$/); if (!m) return false; const was = {b:l.b, lv:l.lv, q:l.q}; l.b = 5; l.lv = Math.min(MAXD, m[1].split('-').length - 1); if (numPath(o, i) !== m[1] && !(m[1] === '1' && (l.startAt = 1))) { Object.assign(l, was); return false; } inheritNumFormat(o, i); l.t = l.m = l.q = ''; return true; }
// 번호 줄에서 ⇧Enter: 같은 항목 안에 이어 쓰는 줄
// 줄의 정렬: al = c 가운데 · r 오른쪽 · 없음 왼쪽. 글머리 · 번호 · 성경 절은 늘 왼쪽이다(뜻이 자리에 있으므로)
const alOf = l => !l.b && !atom(l) && l.al || '';
function opAlign(ls, s, v) { const o = cl(ls), [p, q] = span(s), g = o.slice(p, q + 1).filter(l => !l.b && !atom(l) && (p === q || l.t.trim())); if (!g.length) return null; g.forEach(l => { if (v === 'c' || v === 'r') l.al = v; else delete l.al; }); return o; }
function opSoft(ls, pos) { const r = opEnter(ls, pos), l = r.ls[r.pos[0]]; if (ls[pos[0]].b === 5 && r.pos[0] > pos[0] && pos[1]) { clearNum(l); l.b = 0; l.q = ''; l.lv = Math.min(MAXD, l.lv + 1); } return r; }
// 이 줄이 딸린 번호 줄(없으면 -1)과, 번호 항목이 끝나는 자리
function itemAt(ls, i) { const k = ls[i]; if (!k) return -1; if (k.b === 5) return i; const in0 = skipN(k); if (k.x === 'hr' || isHead(k) || !in0 && !k.lv) return -1; for (let j = i - 1; j >= 0; j--) { const l = ls[j]; if (l.b === 5) { if (in0 || l.lv < k.lv) return j; continue; } if (l.x === 'hr' || isHead(l) || !skipN(l) && !l.lv) return -1; } return -1; }
function itemEnd(ls, i) { let e = i + 1; for (let j = i + 1; j < ls.length; j++) { const l = ls[j]; if (l.x === 'hr' || isHead(l)) break; if (skipN(l)) { if (l.x) e = j + 1; continue; } if (l.lv > ls[i].lv) e = j + 1; else break; } return e; }
const items = ls => { const o = []; ls.forEach((l, i) => { if (l.b === 5 && (l.t.trim() || itemEnd(ls, i) > i + 1)) o.push({i, l, no:numPath(ls, i), e:itemEnd(ls, i), top:!numPath(ls, i).includes('-')}); }); return o; };
const opDone = (ls, i) => { const o = cl(ls); o[i].q = o[i].q === '1' ? '' : '1'; return o; };
// 줄 맨 앞에서 지우기: 글머리 → 단계 → 앞줄에 붙이기
function opBack(ls, i) {
  const o = cl(ls), l = o[i]; if (atom(l)) { o.splice(i, 1, ln('')); return {ls:o, pos:[i, 0]}; } if (l.h && !l.t) { delete l.h; return {ls:o, pos:[i, 0]}; } if (l.b) { clearNum(l); l.b = 0; l.q = ''; return {ls:o, pos:[i, 0]}; } if (l.lv) { l.lv--; return {ls:o, pos:[i, 0]}; } if (l.x && !(i && o[i - 1].x === l.x)) { delete l.x; return {ls:o, pos:[i, 0]}; } if (!i) return null; if (atom(o[i - 1])) { o.splice(i - 1, 1); return {ls:o, pos:[i - 1, 0]}; }
  const p = o[i - 1], n = p.t.length; if (!n) { o.splice(i - 1, 1); return {ls:o, pos:[i - 1, 0]}; } p.t += l.t; p.m += l.m; o.splice(i, 1); return {ls:o, pos:[i - 1, n]};
}
// 상자: 고른 줄들을 그 상자에 넣는다. 이미 그 상자면 뺀다. 빈 줄이면 빈 상자부터
function opBox(ls, s, x) { const o = cl(ls), [p, q] = span(s), g = o.slice(p, q + 1).filter(l => !atom(l)); if (!g.length) return null; const on = g.every(l => l.x === x); g.forEach(l => { if (on) delete l.x; else { l.x = x; if (l.b === 3) { l.b = 0; l.q = ''; } } }); return {ls:o, pos:p === q ? s.a : undefined}; }
// 복사 블럭: 고른 글만 담는다. 줄의 가운데를 골랐으면 거기서 줄을 나눈다(글머리와 제목은 줄째로). 옆에 다른 복사 블럭이 있으면 빈 줄로 떼어 따로 복사되게. 나만 보는 메모는 담지 않는다
function opCp(ls, s) {
  const o = cl(ls); let [p, q] = span(s); const ok = l => !atom(l) && l.x !== 'memo', g = o.slice(p, q + 1).filter(ok), one = s.a[0] === s.z[0] && s.a[1] === s.z[1]; if (!g.length) return null;
  if (g.every(l => l.x === 'cp')) { if (one) { while (p && o[p - 1].x === 'cp') p--; while (o[q + 1] && o[q + 1].x === 'cp') q++; } for (let i = p; i <= q; i++) if (o[i].x === 'cp') delete o[i].x; return {ls:o, sel:s}; }
  const cut = (i, c) => { const l = o[i]; if (!ok(l) || l.b || l.h || l.x === 'cp' || !l.t.slice(0, c).trim() || !l.t.slice(c).trim()) return false; const a = l.t.slice(0, c).trimEnd().length, b = l.t.length - l.t.slice(c).trimStart().length, {i:_, t, m, r, ...x} = l; o.splice(i + 1, 0, ln(t.slice(b), m.slice(b), x)); l.t = t.slice(0, a); l.m = m.slice(0, a); return true; };
  if (!one) { if (q === s.z[0]) cut(q, s.z[1]); if (cut(p, s.a[1])) { p++; q++; } } for (let i = p; i <= q; i++) if (ok(o[i])) o[i].x = 'cp';
  if (!o[q + 1]) o.push(ln('')); else if (o[q].x === 'cp' && o[q + 1].x === 'cp') o.splice(q + 1, 0, ln('')); if (p && o[p].x === 'cp' && o[p - 1].x === 'cp') { o.splice(p, 0, ln('')); p++; q++; } return {ls:o, sel:one ? {a:[p, s.a[1]], z:[p, s.a[1]]} : {a:[p, 0], z:[q, o[q].t.length]}};
}
// 가로줄 · 그림: 빈 줄이면 그 자리에, 아니면 다음 줄에. 뒤에는 늘 쓸 수 있는 줄이 있다
function opAtom(ls, i, add) { const o = cl(ls), e = !atom(o[i]) && !o[i].t.trim(), at = e ? i : i + 1; o.splice(at, e ? 1 : 0, ...add); const n = at + add.length; if (!o[n] || atom(o[n])) o.splice(n, 0, ln('')); return {ls:o, pos:[n, 0]}; }
const hrLn = () => ln('', '', {x:'hr'}), opTodo = (ls, i) => { const o = cl(ls); o[i].q = o[i].q ? '' : '1'; return o; };
// 바꾸기: 글자 그대로 같은 말만. 앞 글자의 색과 크기를 잇는다
function opReplace(ls, a, b) { let n = 0; const o = cl(ls); if (!a) return {ls, n}; const all = o.flatMap(l => { if (l.x !== 'tb') return [l]; l.g = {...l.g, r:l.g.r.map(r => r.map(c => ({...c})))}; return l.g.r.flat(); }); all.forEach(l => { for (let i = l.t.indexOf(a); i >= 0; i = l.t.indexOf(a, i + b.length)) { const k = l.m[i]; l.t = l.t.slice(0, i) + b + l.t.slice(i + a.length); l.m = l.m.slice(0, i) + rep(k, b.length) + l.m.slice(i + a.length); n++; } }); return {ls:o, n}; }
/* ---------- 말하는 시간(어림) ----------
   소리 내어 읽을 글자(한글은 한 글자가 한 소리마디, 숫자 · 영어는 어림) ÷ 분마다 읽는 글자 수. 빈 줄은 숨 고르는 2초, 가로줄은 3초로 친다
   나만 보는 메모, 괄호 안의 진행 지시, 파란 진행 지시(색 8), 작은 말(색 9), 그림은 뺀다 */
let CPM = 280;
function talkN(ls) { let n = 0, p = 0; ls = vwLs(ls); ls.forEach(l => { if (l.x === 'memo' || l.x === 'img') return; if (l.x === 'hr') { p += 3; return; } if (!l.t.trim()) { p += 2; return; } const cue = /^\s*[(（].*[)）]\s*$/.test(l.t); if (cue) return; [...l.t].forEach((c, i) => { const k = un(l.m[i]).c; if (k === 8 || k === 9) return; if (/[가-힣]/.test(c)) n++; else if (/\d/.test(c)) n += 1.5; else if (/[A-Za-zͰ-Ͽἀ-῿֐-׿]/.test(c)) n += .45; }); }); return {n, p}; }
const talk = ls => { const {n, p} = talkN(ls); return n / CPM * 60 + p * Math.min(1, n / 60); }, mins = s => s < 40 ? '30초' : `${Math.max(1, Math.round(s / 60))}분`;
// 낱말 하나: 빈칸과 문장부호 사이가 어절. coreOn 이면 그 안의 알맹이(조사와 어미를 뗀 말)를 함께 준다
let coreOn = true;
const EDGE = /[\s.,!?;:'"“”‘’()[\]{}…·~<>]/;
function wordSpan(t, p) { let a = p; if (p && (p === t.length || EDGE.test(t[p])) && !EDGE.test(t[p - 1])) a = p - 1; if (!t[a] || EDGE.test(t[a])) return null; let z = a; while (a > 0 && !EDGE.test(t[a - 1])) a--; while (z < t.length && !EDGE.test(t[z])) z++; const n = coreOn ? coreLen(t.slice(a, z)) : z - a; return {a, z, e:a + n, w:t.slice(a, z)}; }
const wordAt = (t, p) => { const w = wordSpan(t, p); return w && [w.a, w.e]; };
// 칠할 자리들: 고른 글 · (안 골랐으면) 낱말의 알맹이 · (꾹 누르면) 줄 전체
function spots(ls, s, whole) {
  const r = []; if (whole) { const [p, q] = span(s); for (let i = p; i <= q; i++) if (ls[i].t) r.push([i, 0, ls[i].t.length]); return r; }
  if (flat(s)) { const w = wordAt(ls[s.a[0]].t, s.a[1]); return w ? [[s.a[0], ...w]] : ls[s.a[0]].t ? [[s.a[0], 0, ls[s.a[0]].t.length]] : []; }
  for (let i = s.a[0]; i <= s.z[0]; i++) { const a = i === s.a[0] ? s.a[1] : 0, z = i === s.z[0] ? s.z[1] : ls[i].t.length; if (z > a) r.push([i, a, z]); } return r;
}
// 색 · 굵게 · 기울임 · 원어 모양을 누를 때마다: 알맹이 → 어절 전체 → 지우기. 알맹이와 어절이 같으면 켜고 끄기만
// has: 이미 그 모양인가, set(x, on): 그 모양을 주거나 뺀다. 고른 글이나 줄 전체에는 이 차례가 없다
function opCycle(ls, s, whole, has, set) {
  const rs = spots(ls, s, whole); if (!rs.length) return null; const w = !whole && flat(s) && wordSpan(ls[s.a[0]].t, s.a[1]), i = s.a[0], put = (r, on) => opMark(ls, r, x => set(x, on));
  if (!w || w.e === w.z) { const on = every(ls, rs, has); return {ls:put(rs, !on), w:on && w ? {w:w.w, off:1} : null}; }
  const W = [[i, w.a, w.z]], K = [[i, w.a, w.e]]; if (every(ls, W, has)) return {ls:put(W, false), w:{w:w.w, off:1}}; if (every(ls, K, has)) return {ls:put(W, true), w:{w:w.w, on:1}};
  const m = ls[i].m.slice(w.a, w.z), uni = m[0] !== PL && [...m].every(c => c === m[0]); return {ls:put(uni ? W : K, true)};   // 이미 어절 전체에 다른 색이 고르게 있으면 전체를 바꾼다
}
const HAS = {b:x => !!x.b, i:x => !!x.i, un:x => !!(x.n & 1), st:x => !!(x.n & 2), og:x => x.c === 7 && x.z === 80 && !!x.i}, SET = {b:(x, on) => { x.b = on ? 1 : 0; }, i:(x, on) => { x.i = on ? 1 : 0; }, un:(x, on) => { x.n = on ? x.n | 1 : x.n & ~1; }, st:(x, on) => { x.n = on ? x.n | 2 : x.n & ~2; }, og:(x, on) => { x.c = on ? 7 : 0; x.z = on ? 1 : 0; x.i = on ? 1 : 0; }};
const opTap = (ls, s, whole, k) => k[0] === 'c' ? opCycle(ls, s, whole, x => x.c === +k[1], (x, on) => { x.c = on ? +k[1] : 0; }) : k[0] === 'k' ? opCycle(ls, s, whole, x => hlOf(x) === +k[1], (x, on) => hlTo(x, on ? +k[1] : 0)) : opCycle(ls, s, whole, HAS[k], SET[k]);
function opMark(ls, rs, f) { const o = cl(ls); rs.forEach(([i, a, z]) => { const l = o[i]; l.m = l.m.slice(0, a) + [...l.m.slice(a, z)].map(ch => { const x = un(ch); f(x); return mx(x); }).join('') + l.m.slice(z); }); return o; }
const every = (ls, rs, f) => rs.length && rs.every(([i, a, z]) => [...ls[i].m.slice(a, z)].every((ch, n) => !ls[i].t[a + n].trim() || f(un(ch))));
const ZS = [60, 80, 100, 135, 180, 240, 320];   // 크게 건너뛰는 단계(⌥= ⌥-)
const opColor = (ls, rs, c) => { const off = every(ls, rs, x => x.c === c); return opMark(ls, rs, x => { x.c = off ? 0 : c; }); };
const opSize = (ls, rs, d) => { if (!rs.length) return ls; const z = un(ls[rs[0][0]].m[rs[0][1]]).z, k = z || 100, n = d > 0 ? ZS.find(x => x > k + 2) || k : [...ZS].reverse().find(x => x < k - 2) || k; return opMark(ls, rs, x => { x.z = n === 100 ? 0 : n; }); };
// 크기를 바꿀 자리: spots 와 같되, 어절 전체(조사까지)에 이미 같은 크기를 준 낱말이면 어절 전체를 함께 바꾼다
function zSpots(ls, s, whole) { const r = spots(ls, s, whole); if (whole || !flat(s) || !r.length) return r; const w = wordSpan(ls[s.a[0]].t, s.a[1]); if (!w || w.e === w.z) return r; const zs = [...ls[s.a[0]].m.slice(w.a, w.z)].map(c => un(c).z); return zs[0] && zs.every(z => z === zs[0]) ? [[s.a[0], w.a, w.z]] : r; }
// 자리마다 f(지금 px) → 새 px. base(줄) = 그 줄 서식의 px. 크기가 섞여 있으면 서로의 차이는 그대로 두고 함께 바뀐다
function opPx(ls, rs, f, base) { const o = cl(ls); rs.forEach(([i, a, z]) => { const l = o[i], B = base(l); l.m = l.m.slice(0, a) + [...l.m.slice(a, z)].map(ch => { const x = un(ch); return mx({...x, z:pct(f(B * (x.z || 100) / 100), B)}); }).join('') + l.m.slice(z); }); return o; }
const opFlag = (ls, rs, k) => { const off = every(ls, rs, x => x[k]); return opMark(ls, rs, x => { x[k] = off ? 0 : 1; }); };
const opOrig = (ls, rs) => { const off = every(ls, rs, x => x.c === 7 && x.z === 80 && x.i); return opMark(ls, rs, x => { x.c = off ? 0 : 7; x.z = off ? 0 : 1; x.i = off ? 0 : 1; }); };

/* ---------- 늘 칠하는 낱말 ---------- */
let LEX = [
  {c:1, n:'그리스도', w:['예수 그리스도', '그리스도', '예수님']},
  {c:2, n:'하나님 · 말씀', w:['하나님', '아버지', '말씀', '화평', '영광']},
  {c:3, n:'성령', w:['성령님', '성령', '보혜사', '능력']},
  {c:4, n:'사랑 · 마음', w:['사랑', '기쁨', '마음', '교회']},
  {c:5, n:'세상 · 어두움', w:['세상', '두려움', '염려', '절망']},
  {c:6, n:'우리 · 질문', w:['우리']},
  {c:7, n:'구절 · 원어', w:['믿음', '순종'], ref:1},
  {c:8, n:'진행 지시', w:[]},
  {c:9, n:'작은 말', w:[]}
];
// 색을 늘어놓는 차례(12/27): 빨강 주황 황토 초록 청록 파랑 보라 자주 회색. 번호(c)는 저장된 글과 이어지므로 바꾸지 않는다
const PO = [1, 5, 6, 7, 2, 8, 3, 4, 9], byPO = (a, b) => PO.indexOf(a) - PO.indexOf(b), lexSort = () => LEX.sort((a, b) => byPO(a.c, b.c)); lexSort();
function lexIn(t) {
  const o = [], W = []; LEX.forEach(g => g.w.forEach(w => w && W.push([w, g.c]))); W.sort((a, b) => b[0].length - a[0].length);
  const used = new Uint8Array(t.length + 1), put = (s, e, c) => { for (let i = s; i < e; i++) if (used[i]) return; used.fill(1, s, e); o.push({s, e, c}); };
  if (LEX.some(g => g.ref)) for (const r of refsIn(t)) put(r.s, r.e, LEX.find(g => g.ref).c);
  for (const [w, c] of W) for (let i = t.indexOf(w); i >= 0; i = t.indexOf(w, i + w.length)) put(i, i + w.length, c);
  return o.sort((a, b) => a.s - b.s);
}
// 아직 안 칠한 낱말만 권한다. 손으로 칠한 것은 건드리지 않는다
const SGM = new WeakMap(); let lexV = 0;
const suggest = ls => { const k = SGM.get(ls); if (k && k.v === lexV) return k.r; const r = []; SGM.set(ls, {v:lexV, r}); ls.forEach((l, i) => lexIn(l.t).forEach(x => { if ([...l.m.slice(x.s, x.e)].every(ch => !un(ch).c)) r.push([i, x.s, x.e, x.c]); })); return r; };
// 커서가 닿은 낱말이나 고른 글 안에서 권하는 자리만
const sugAt = (ls, s) => suggest(ls).filter(([i, a, z]) => { if (flat(s)) { if (i !== s.a[0]) return false; const p = s.a[1], w = wordSpan(ls[i].t, p); return p >= a && p <= z || !!w && w.a < z && w.z > a; } if (i < s.a[0] || i > s.z[0]) return false; return (i > s.a[0] || z > s.a[1]) && (i < s.z[0] || a < s.z[1]); });
const opSugAt = (ls, r) => { const o = cl(ls); r.forEach(([i, a, z, c]) => { const l = o[i]; l.m = l.m.slice(0, a) + [...l.m.slice(a, z)].map(ch => mx({...un(ch), c})).join('') + l.m.slice(z); }); return o; };
const opSuggest = ls => { const o = cl(ls); suggest(ls).forEach(([i, a, z, c]) => { const l = o[i]; l.m = l.m.slice(0, a) + [...l.m.slice(a, z)].map(ch => { const x = un(ch); return mx({...x, c}); }).join('') + l.m.slice(z); }); return o; };

/* ---------- 성경 장절 ---------- */
const BN = []; BK.forEach(([n, a], i) => { BN.push([n, i + 1], [a, i + 1]); }); BN.sort((a, b) => b[0].length - a[0].length);
const REF = new RegExp('(^|[^가-힣])(' + BN.map(x => x[0]).join('|') + ')\\s?(\\d{1,3})\\s?(?::|장\\s?)(\\d{1,3})(?:\\s?[-~]\\s?(\\d{1,3}))?(절)?', 'g');
function refsIn(t) { const o = []; let m; REF.lastIndex = 0; while ((m = REF.exec(t))) { const s = m.index + m[1].length, b = BN.find(x => x[0] === m[2])[1]; if (+m[3] >= 1 && +m[3] <= BK[b - 1][2]) o.push({s, e:m.index + m[0].length, b, c:+m[3], v:+m[4], z:Math.max(+m[4], +(m[5] || m[4]))}); } return o; }
const refName = (r, short) => `${BK[r.b - 1][short ? 1 : 0]} ${r.c}:${r.v}${r.z > r.v ? '-' + r.z : ''}`;
const hasCh = (b, c) => !!(BT[b] && BT[b][c]);
function verseLines(r, lv = 0) { const ch = hasCh(r.b, r.c) ? BT[r.b][r.c] : null; if (!ch) return null; const o = [], k = mk(7, 0, 1); const h = refName(r); o.push(ln(h, rep(k, h.length), {lv})); for (let v = r.v; v <= Math.min(r.z, ch.length); v++) o.push(ln(ch[v - 1], undefined, {lv, b:3, q:String(v)})); return o; }

/* ---------- 붙여 넣은 글 다듬기 ---------- */
// 앞 빈칸 네 칸(또는 탭) = 한 단계, 줄 앞의 글머리 글자를 알아본다: 회의록 앱과 같은 규칙
function plainLines(s) {
  return s.replace(/\r/g, '').split('\n').map(x => { const m = x.match(/^([ \t\u00a0]*)(?:([•◦▪‣·*]|[-–—](?=\s))\s*)?(.*)$/), n = m[1].replace(/\t/g, '    ').length; const t = m[3].replace(/\s+$/, ''); return ln(t, undefined, {lv:Math.min(MAXD, Math.round(n / 4)), b:m[2] ? /[-–—]/.test(m[2]) ? 2 : 1 : 0}); });
}
// 번호만 한 줄, 그다음 줄에 글(애플 메모에서 쓰시던 모양)을 번호 항목으로. 손으로 그은 줄은 가로줄, 번호 앞의 짧은 줄(A, 앱 이름)은 작은 제목
function numLines(s) {
  const N = /^\s*(\d{1,2}(?:-\d{1,2}){0,3})\s*$/, a = s.replace(/\r/g, '').split('\n'), k = a.map(x => x.match(N)); if (k.filter(Boolean).length < 2 || !k.some(m => m && m[1] === '1')) return null; const o = [], put = l => { o.push(l); return l; }, sep = () => { if (o.length && o[o.length - 1].t) put(ln('')); }; let w = null, lv = -1, gap = 0;
  a.forEach((x, i) => {
    const t = x.trim(); if (k[i]) { const d = k[i][1].split('-').length - 1; if (!d) sep(); w = put(ln('', undefined, {lv:d, b:5})); lv = d; gap = 0; return; } if (!t) { gap++; return; } if (/^([-—–ㅡ=_]\s?){4,}$/.test(t)) { if (o.length && !o[o.length - 1].t && !atom(o[o.length - 1])) o.pop(); put(hrLn()); w = null; lv = -1; gap = 0; return; }
    const g = t.match(/^[-–•*]\s+(.*)$/), T = g ? g[1] : t; if (w) { w.t = T; w.m = rep(PL, T.length); w = null; gap = 0; return; } const nx = a.findIndex((y, j) => j > i && y.trim()), hd = !g && t.length < 24 && nx > 0 && k[nx] && k[nx][1] === '1';
    if (hd) { sep(); put(ln(t.replace(/^#+\s*/, ''), undefined, {h:2})); lv = -1; } else if (lv >= 0 && gap < 4) put(ln(T, undefined, {lv:lv + 1, b:g ? 2 : 0})); else { if (gap) sep(); put(ln(T, undefined, {b:g ? 2 : 0})); lv = -1; } gap = 0;
  }); return o;
}
// 성경 본문인가: 절 번호가 차례로 이어지면 절마다 한 줄로 나눈다
function bibleLines(s) {
  const x = s.replace(/\r/g, '').trim(), rf = refsIn(x)[0], head = rf && rf.s < 24 ? rf : null; let body = x; if (head) { body = x.slice(0, head.s).replace(/[[(<【]\s*$/, '') + x.slice(head.e).replace(/^\s*[\])>】]/, ''); }
  body = body.replace(/\(?(개역개정|개역한글|새번역|현대인의 성경)\)?/g, ''); const ps = [...body.matchAll(/(?:^|[\s\n])(\d{1,3})(?:절)?[.)]?\s*(?=[가-힣“"‘'(])/g)]; let sq = [], want = head ? head.v : 0;
  for (const p of ps) { const v = +p[1]; if (!sq.length ? (!want || v === want) : v === sq[sq.length - 1].v + 1) sq.push({v, at:p.index, end:p.index + p[0].length}); }
  if (sq.length < 2 || sq[0].at > 12) return null; const vs = sq.map((p, i) => [p.v, body.slice(p.end, i + 1 < sq.length ? sq[i + 1].at : undefined).replace(/\s+/g, ' ').trim()]); if (vs.some(v => !v[1])) return null;
  const o = []; if (head) { const h = refName({...head, v:vs[0][0], z:vs[vs.length - 1][0]}); o.push(ln(h, rep(mk(7, 0, 1), h.length))); } vs.forEach(([v, t]) => o.push(ln(t, undefined, {b:3, q:String(v)}))); return {ls:o, n:vs.length};
}
const inl = (s, u) => { let t = '', m = ''; if (!u) { const k = s.match(/\[([^\]]+)\]\(([^)\s]*)[^)]*\)/); if (k) { const p = [inl(s.slice(0, k.index)), inl(k[1], lkOk(k[2]) || ' '), inl(s.slice(k.index + k[0].length))]; return [p.map(x => x[0]).join(''), p.map(x => x[1]).join('')]; } } u = u && u.trim(); s.split(/(\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|`[^`]+`|\*[^*\s][^*]*\*)/).forEach(p => { if (!p) return; const sk = p.length > 4 && p.startsWith('~~') && p.endsWith('~~'), b = /^(\*\*|__)/.test(p), c = p[0] === '`', i = !b && p[0] === '*' && p.length > 2 && p.endsWith('*'), x = b || sk ? p.slice(2, -2) : c || i ? p.slice(1, -1) : p; t += x; m += rep(mk(0, 0, b, i, u, sk ? 2 : 0), x.length); }); return [t, m]; };
// AI 가 써 준 글(# 제목 · **굵게** · - 목록 · | 표 |)의 기호를 걷고 노트 모양으로
function mdLines(s) {
  if (!/(^|\n)\s*#{1,6}\s|\*\*[^*]+\*\*|(^|\n)\s*\|.*\|/.test(s)) return null; const o = []; let hd = null, gap = false;
  for (const x of s.replace(/\r/g, '').split('\n')) {
    let m; if (/^\s*$/.test(x)) { gap = true; hd = null; continue; } if (/^\s*([-*_]\s*){3,}$/.test(x)) { if (o.length && !atom(o[o.length - 1])) o.push(hrLn()); gap = false; hd = null; continue; } if (/^\s*\|?[\s:|-]+\|?\s*$/.test(x) && x.includes('-')) continue; if (gap && o.length) o.push(ln('')); gap = false;
    if ((m = x.match(/^\s*(#{1,6})\s+(.*)$/))) { const t = inl(m[2])[0].replace(/^[^\w가-힣(“"'‘]+/, ''); o.push(ln(t, undefined, {h:Math.min(5, m[1].length)})); }
    else if (/^\s*\|.*\|\s*$/.test(x)) { const c = x.trim().slice(1, -1).split('|').map(y => inl(y.trim())[0]); if (!hd) { hd = c; if (o.length && !o[o.length - 1].t) o.pop(); continue; } const h = c[0] + (c.length > 2 ? '' : ': ' + c[1]); o.push(ln(h, rep(mk(0, 0, 1), c[0].length) + rep(PL, h.length - c[0].length), {b:1})); if (c.length > 2) c.slice(1).forEach((y, i) => { const t = `${hd[i + 1] || ''}: ${y}`; o.push(ln(t, undefined, {lv:1, b:2})); }); }
    else { m = x.match(/^(\s*)(?:([-*+](?=\s)|•)|(\d+)[.)](?=\s))?\s*(.*)$/); const [t, k] = inl((m[3] ? m[3] + '. ' : '') + m[4].replace(/^>\s*/, '')); o.push(ln(t, k, {lv:Math.min(MAXD, Math.floor(m[1].replace(/\t/g, '  ').length / 2)), b:m[2] ? 1 : 0})); }
  }
  return o;
}
// 다른 앱(에버노트 등)에서 복사한 글: 색은 가장 가까운 내 색으로, 크기는 그 글의 보통 글자에 대한 비율로, 목록과 표는 줄로
const RGB = {1:[252,18,51], 2:[26,160,190], 3:[87,36,194], 4:[204,40,190], 5:[251,95,44], 6:[229,158,37], 7:[24,168,65], 8:[24,133,226], 9:[140,140,140]};
const HLB = {1:[255,215,210], 2:[184,241,255], 3:[228,224,255], 4:[255,216,249], 5:[255,214,195], 6:[255,222,148], 7:[193,246,198], 8:[202,233,255], 9:[229,229,238]};   // 형광펜: 글자색 아홉과 같은 색조를 밝게. 노랑으로 칠한 글은 황토(6)로 읽는다
const hueOf = v => { const M = Math.max(...v), m = Math.min(...v), d = M - m || 1, h = M === v[0] ? (v[1] - v[2]) / d : M === v[1] ? 2 + (v[2] - v[0]) / d : 4 + (v[0] - v[1]) / d; return (h * 60 + 360) % 360; };
function nearH(s) { const m = String(s).match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?/); if (!m || m[4] === '0') return 0; const v = [+m[1], +m[2], +m[3]], M = Math.max(...v), d = M - Math.min(...v); if (M < 110 || d < 18) return M > 190 && M < 236 && d < 18 ? 9 : 0; const h = hueOf(v); let b = 0, bd = 999; for (const k in HLB) { if (k === '9') continue; const q = Math.abs(hueOf(HLB[k]) - h), e = Math.min(q, 360 - q); if (e < bd) { bd = e; b = +k; } } return b; }
function nearC(s) { const m = String(s).match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/), h = String(s).match(/^#([0-9a-f]{6})$/i); const v = m ? [+m[1], +m[2], +m[3]] : h ? [0, 2, 4].map(i => parseInt(h[1].slice(i, i + 2), 16)) : null; if (!v) return 0; const hi = Math.max(...v), lo = Math.min(...v); if (hi - lo < 24) return hi > 105 && hi < 200 ? 9 : 0; let b = 0, bd = 1e9; for (const k in RGB) { if (k === '9') continue; const d = RGB[k].reduce((n, x, i) => n + (x - v[i]) ** 2, 0); if (d < bd) { bd = d; b = +k; } } return b; }
function htmlLines(html) {
  const d = new DOMParser().parseFromString(html, 'text/html'), o = []; let cur = null; const szs = [];
  const px = s => { const m = String(s).match(/([\d.]+)(px|pt|em|rem)?/); return m ? +m[1] * (m[2] === 'pt' ? 1.333 : /em/.test(m[2] || '') ? 16 : 1) : 0; };
  d.body.querySelectorAll('[style*="font-size"]').forEach(e => { const n = px(e.style.fontSize); for (let i = 0; i < Math.min(400, e.textContent.length); i++) szs.push(n); }); szs.sort((a, b) => a - b); const base = szs.length ? szs[szs.length >> 1] : 16;
  const nl = st => { if (cur && !cur.t && cur.fresh) { Object.assign(cur, {lv:st.lv, b:st.b}); if (st.hd) cur.h = st.hd; if (st.al && !st.b) cur.al = st.al; return; } cur = ln('', '', {lv:st.lv, b:st.b, ...(st.hd ? {h:st.hd} : {}), ...(st.al && !st.b ? {al:st.al} : {})}); cur.fresh = 1; o.push(cur); };
  const BL = /^(P|DIV|H[1-6]|LI|TR|BLOCKQUOTE|SECTION|ARTICLE|PRE|DD|DT)$/;
  const go = (n, st) => {
    if (n.nodeType === 3) { let t = n.data.replace(/[\t\n\r ]+/g, ' ').replace(/\u00a0/g, ' '); if (!cur || !cur.t) t = t.replace(/^ +/, x => cur && cur.fresh && n.data.startsWith('\u00a0') ? x : ''); if (!t) return; if (!cur) nl(st); cur.t += t; cur.m += rep(mk(st.c, st.z, st.fb, st.fi, st.u, st.fn), t.length); return; }
    if (n.nodeType !== 1 || /^(STYLE|SCRIPT|META|TITLE|IMG)$/.test(n.tagName)) return; const T = n.tagName, s = n.style || {}, x = {...st};
    if (T === 'HR') { if (cur) cur.fresh = 0; o.push(hrLn()); cur = null; return; }
    if (T === 'BR') { if (!cur) nl(st); { let p = n, q = 0; while (p && !q && p.parentNode) { for (let s = p.nextSibling; s; s = s.nextSibling) if (s.nodeType === 1 || s.nodeType === 3 && s.data.trim()) { q = 1; break; } if (BL.test(p.parentNode.tagName)) break; p = p.parentNode; } if (!q && p && p.parentNode && BL.test(p.parentNode.tagName)) { cur.fresh = 0; return; } } cur.fresh = 0; const c = st; cur = ln('', '', {lv:c.lv, b:0}); cur.fresh = 1; o.push(cur); return; }
    if (T === 'A') { const u = lkOk(n.getAttribute('href')); if (u) x.u = u; } if (s.color && !x.u) x.c = nearC(s.color); { const B = s.backgroundColor || (T === 'MARK' ? 'rgb(255,236,130)' : ''); if (B && !BL.test(T)) x.fn = (x.fn & 3) | nearH(B) << 2; } if (s.fontSize) { const r = px(s.fontSize) / base; const q = Math.max(40, Math.min(400, Math.round(r * 20) * 5)); x.z = Math.abs(q - 100) <= 5 ? 0 : q; } if (/^(B|STRONG)$/.test(T) || +s.fontWeight >= 600 || s.fontWeight === 'bold') x.fb = 1; if (/^(I|EM)$/.test(T) || s.fontStyle === 'italic') x.fi = 1; { const D = (s.textDecoration || '') + ' ' + (s.textDecorationLine || ''); if (/^(U|INS)$/.test(T) || /underline/.test(D) && T !== 'A' && !x.u) x.fn = x.fn | 1; if (/^(S|STRIKE|DEL)$/.test(T) || /line-through/.test(D)) x.fn = x.fn | 2; } if (/^H[1-6]$/.test(T)) x.hd = Math.min(5, +T[1]);
    { const a = s.textAlign || n.getAttribute('align') || ''; if (a) x.al = a === 'center' ? 'c' : /^(right|end)$/.test(a) ? 'r' : ''; } if (/^(UL|OL)$/.test(T)) x.list = (st.list || 0) + 1; if (T === 'LI') { x.lv = Math.min(MAXD, (st.list || 1) - 1); x.b = n.parentNode && n.parentNode.tagName === 'OL' ? 5 : 1; } else if (s.marginLeft || s.paddingLeft) x.lv = Math.min(MAXD, st.lv + Math.round(px(s.marginLeft || s.paddingLeft) / 36));
    if (T === 'TR') { const c = [...n.children].map(y => y.textContent.replace(/\s+/g, ' ').trim()); nl({...x, b:1}); cur.t = c.join(' · '); cur.m = rep(PL, cur.t.length); cur.fresh = 0; cur = null; return; }
    if (BL.test(T) && !(T === 'DIV' && !n.childNodes.length)) nl(x); n.childNodes.forEach(y => go(y, x)); if (BL.test(T)) { if (cur) cur.fresh = 0; cur = null; }
  };
  d.body.childNodes.forEach(n => go(n, {lv:0, b:0, c:0, z:0, fb:0, fi:0, fn:0, u:'', list:0}));
  o.forEach(l => { delete l.fresh; if (l.h) unZ(l); const n = l.t.replace(/\s+$/, '').length; l.t = l.t.slice(0, n); l.m = l.m.slice(0, n); }); while (o.length && !o[o.length - 1].t) o.pop(); return o;
}
function tidyPaste(txt, html) {
  const own = html && html.match(/data-note="([^"]+)"/); if (own) { try { return {k:'own', ls:unpackLs(JSON.parse(decodeURIComponent(own[1]))).map(l => ({...l, i:newId()}))}; } catch (_) {} }
  { const s = ttSegs(txt || '', html || ''); if (s) return {k:'tb', segs:s, ls:ttAs(s, 'tb')}; }   // 표가 들어 있으면 먼저 표로(tbl.js)
  const r0 = refsIn((txt || '').trim())[0], nl = r0 && r0.s < 24 ? null : numLines(txt);   // 번호만 선 줄은 성경 절이 아니다(맨 앞에 장절이 있으면 성경)
  if (nl) return {k:'num', say:`번호 ${nl.filter(l => l.b === 5).length}개로 묶었어요`, ls:nl};
  const b = bibleLines(txt); if (b) return {k:'bible', say:`성경 본문을 ${b.n}절로 나눴어요`, ls:b.ls};
  const md = mdLines(txt); if (md) return {k:'md', say:'기호를 걷고 노트 모양으로 바꿨어요', ls:md};
  if (html && /<(li|h[1-6]|table|b|strong|i|em|u|s|strike|del|mark)\b|style="[^"]*(color|font-size|underline|line-through|background)/i.test(html)) { const h = htmlLines(html); if (h.length) return {k:'html', say:h.length > 1 ? '색과 크기를 내 노트에 맞췄어요' : '', ls:h}; }
  return {k:'txt', ls:plainLines(txt)};
}
// 여러 줄을 커서 자리에. 빈 줄이면 그 줄을 바꾸고, 글 가운데면 앞뒤를 나눈다
function insLines(ls, pos, add) {
  const o = cl(ls); let [i, a] = pos; if (atom(o[i])) { o.splice(i + 1, 0, ln('')); i++; a = 0; } const l = o[i]; add = add.map(x => ({...x, i:newId()})); if (add.length && atom(add[add.length - 1])) add.push(ln(''));
  if (add.length === 1 && !add[0].b && !add[0].lv && !add[0].x && !add[0].h) { l.t = l.t.slice(0, a) + add[0].t + l.t.slice(a); l.m = l.m.slice(0, a) + add[0].m + l.m.slice(a); return {ls:o, pos:[i, a + add[0].t.length]}; }
  if (!l.t.trim()) { add.forEach(x => { x.lv = Math.min(MAXD, x.lv + l.lv); }); o.splice(i, 1, ...add); const e = i + add.length - 1; return {ls:o, pos:[e, o[e].t.length]}; }
  const rest = a < l.t.length ? [ln(l.t.slice(a).trimStart(), l.m.slice(l.t.length - l.t.slice(a).trimStart().length), {lv:l.lv, b:l.b === 3 ? 0 : l.b})] : []; l.t = l.t.slice(0, a); l.m = l.m.slice(0, a);
  o.splice(l.t ? i + 1 : i, l.t ? 0 : 1, ...add, ...rest); const e = (l.t ? i + 1 : i) + add.length - 1; return {ls:o, pos:[e, o[e].t.length]};
}
/* ---------- 복사 ---------- */
const TAB = '    ', toPlain = ls => ls.map((l, i) => l.x === 'tb' ? ttPlain(l.g) : l.x === 'ai' && l.g.k === 'lk' ? l.g.tx !== undefined ? l.g.tx === l.g.u || l.g.tx === lkName(l.g.u) ? l.g.u : l.g.tx + ' ' + l.g.u : ls.length > 1 ? null : l.g.u : l.x === 'ai' ? `[AI] ${l.g.q}\n${toPlain(l.g.ls)}` : l.x === 'hr' ? '──────────' : l.x === 'img' ? `[그림${l.g && l.g.cap ? ': ' + l.g.cap : ''}]` : l.t ? TAB.repeat(l.lv) + (l.b === 3 ? l.q + ' ' : l.b ? glyph(l, i, ls) + ' ' : '') + lgOut(l) : '').filter(x => x !== null).join('\n');
function toHtml(ls) { const own = encodeURIComponent(JSON.stringify(packLs(ls).map(({lv, b, q, t, m, h, x, g, u, d, al, r}) => ({lv, b, q, t, m, h, x, g, u, d, al, r})))).replace(/'/g, '%27'); return `<div data-note="${own}">` + ls.map((l, i) => { if (l.x === 'tb') return ttHtml(l.g); if (l.x === 'ai' && l.g.k === 'lk') return l.g.tx !== undefined ? `<div><a href="${esc(l.g.u)}">${esc(l.g.tx || l.g.u)}</a></div>` : ls.length > 1 ? '' : `<a href="${esc(l.g.u)}">${esc(l.g.u)}</a>`; if (l.x === 'ai') return `<blockquote><div><b>${esc(l.g.q)}</b></div>${toHtml(l.g.ls).replace(/ data-note="[^"]*"/, '')}</blockquote>`; if (l.x === 'hr') return '<hr>'; if (l.x === 'img') return `<div>[그림${l.g && l.g.cap ? ': ' + esc(l.g.cap) : ''}]</div>`; const r = runs(l.t, l.m).map(([x, k]) => { const y = un(k); if (x === LGC && ytU(y.u)) x = y.u; const s = [y.c && `color:rgb(${RGB[y.c].join(',')})`, y.z && `font-size:${y.z / 100}em`, y.b && 'font-weight:700', y.i && 'font-style:italic', hlOf(y) && `background-color:rgb(${HLB[hlOf(y)].join(',')})`, ffN(y) && typeof ffBy === 'function' && ffBy(ffN(y)) && `font-family:${(ffBy(ffN(y)).f || 'Pretendard').replace(/"/g, "'")}`, y.n & 3 && 'text-decoration:' + [y.n & 1 && 'underline', y.n & 2 && 'line-through'].filter(Boolean).join(' ')].filter(Boolean).join(';'); const w = s ? `<span style="${s}">${esc(x)}</span>` : esc(x); return y.u ? `<a href="${esc(y.u.startsWith('note:') ? 'https://sweeter.my/note#n/' + y.u.slice(5) : y.u)}">${w}</a>` : w; }).join(''); const H = l.h > 0 ? 'h' + l.h : l.h === 't' ? 'h1' : 'div'; const A = alOf(l), y0 = [l.lv && !A && `margin-left:${l.lv * 24}px`, A && `text-align:${A === 'c' ? 'center' : 'right'}`].filter(Boolean).join(';'); return `<${H}${y0 ? ` style="${y0}"` : ''}>${l.b ? esc(glyph(l, i, ls)) + ' ' : ''}${r || '<br>'}</${H}>`; }).join('') + '</div>'; }
const cut = (ls, s) => { const o = cl(ls.slice(s.a[0], s.z[0] + 1)), e = o[o.length - 1]; e.t = e.t.slice(0, s.z[1]); e.m = e.m.slice(0, s.z[1]); o[0].t = o[0].t.slice(s.a[1]); o[0].m = o[0].m.slice(s.a[1]); if (s.a[1]) { o[0].b = 0; o[0].lv = 0; } return o; };

/* ---------- 숨 단위로 나누기 ---------- */
// 긴 줄 하나를 쉼표와 이어 주는 말끝에서 끊고, 한 단계씩 계단으로
const JOIN = /(고|며|면|서|니|니까|지만|는데|도록|려고|때|후에|라도|아도|어도|까지)$/;
function opBreath(ls, i) {
  const l = ls[i], w = l.t.split(' '), o = cl(ls), ps = []; let from = 0, at = 0; w.forEach((x, k) => { at += x.length + (k ? 1 : 0); const n = at - from, last = k === w.length - 1, good = /[,.?!]["”’']?$/.test(x), left = l.t.length - at; if (last) { if (at > from) ps.push([from, at]); } else if ((good && n >= 5) || (JOIN.test(x) && n >= 8 && left >= 5) || n >= 18 && left >= 6) { ps.push([from, at]); from = at + 1; } });
  if (ps.length < 2) return null; o.splice(i, 1, ...ps.map(([a, z], k) => ({...ln(l.t.slice(a, z), l.m.slice(a, z), {lv:Math.min(MAXD, l.lv + Math.min(k, 3)), b:k ? 0 : l.b}), ...(k ? {} : {i:l.i})}))); return o;
}
/* ---------- 챕터 ----------
   줄의 h: 1 ~ 5 = 제목 1 ~ 5 · 't' = 제목(목차에 안 들어감) · -1 = 챕터가 아니라고 정한 줄 · 없음 = 저절로 알아본다(들여쓰지 않았고 줄 전체가 손으로 키운 큰 글씨).
   크기는 강조에도 쓰시기 때문에, 크기로 알아보되 한 번 누르면 정한 대로 남는다. 제목 2 와 3 은 앞의 제목에 딸린다 */
const allBig = l => !!l.t.trim() && [...l.t].every((ch, i) => !ch.trim() || un(l.m[i]).z > 120);
const autoH = l => l.lv === 0 && !l.b && !l.x && allBig(l), isHead = l => !!l.t.trim() && l.b !== 3 && !l.x && (l.h > 0 || (!l.h && (autoH(l) || secH(l))));
// 꺾쇠나 대괄호로만 된 줄은 구역의 제목이다: <부서>, [Verse]. 성경 장절은 아니다
const secH = l => !l.lv && !l.b && !l.x && /^\s*(<[^<>]{1,40}>|\[[^[\]]{1,30}\])\s*$/.test(l.t) && !refsIn(l.t).length;
const hrEnd = (ls, k) => { for (let j = k + 1; j < ls.length; j++) if (ls[j].x === 'hr') return j; return ls.length; };   // 가로줄 k 의 블럭이 끝나는 자리
const heads = ls => ls.map((l, i) => ({l, i, d:l.h > 0 ? l.h : 1})).filter(x => isHead(x.l));
const chEnd = (hs, k, n) => { for (let j = k + 1; j < hs.length; j++) if (hs[j].d <= hs[k].d) return hs[j].i; return n; };   // 이 챕터가 끝나는 줄 번호
function opHead(ls, s) { const o = cl(ls), [p, q] = span(s), g = o.slice(p, q + 1).filter(l => l.t.trim() && l.b !== 3); if (!g.length) return null; const on = g.every(isHead); g.forEach(l => { delete l.h; if (!on) delete l.x; if (on ? autoH(l) : !autoH(l)) l.h = on ? -1 : 1; if (!on) { clearNum(l); l.b = 0; } }); return o; }
// 챕터로 보이는 줄: 번호나 '첫째 · 서론 · 결론' 같은 말로 시작하는 짧은 줄. 글은 건드리지 않고 권하기만 한다. 번호가 잇달아 붙은 줄은 목록이라 뺀다
const NUM = /^(\d{1,2}[.)]\s|[①-⑳]|[IVX]{1,4}\.\s)/, CAND = /^(첫째|둘째|셋째|넷째|다섯째|여섯째|일곱째|첫 번째|두 번째|세 번째|네 번째|마지막으로)([,.:\s]|$)|^(서론|본론|결론|도입|들어가며|나가며|맺음말|마무리|적용|요약|기도|닫는 기도|여는 이야기|여는 말|닫는 말)([,.:]|$)|^<[^<>]{1,20}>$/;
const cands = ls => ls.map((l, i) => ({l, i})).filter(({l, i}) => { if (l.lv || l.b || l.h || l.x || !l.t.trim() || l.t.length > 42 || isHead(l)) return false; if (CAND.test(l.t.trim())) return true; const near = x => x && x.t.trim() && NUM.test(x.t.trim()); return NUM.test(l.t.trim()) && !near(ls[i - 1]) && !near(ls[i + 1]); });
const opCands = (ls, ids) => { const o = cl(ls); cands(ls).forEach(({l, i}) => { if (!ids || ids.includes(l.i)) o[i].h = 1; }); return o; };
// 챕터를 딸린 글째 앞뒤로
function moveChap(ls, i, d) { const hs = heads(ls), k = hs.findIndex(h => h.i === i); if (k < 0) return null; const e = chEnd(hs, k, ls.length), sib = d > 0 ? hs.find(h => h.i === e && h.d === hs[k].d) : hs.slice(0, k).reverse().find(h => h.d <= hs[k].d); if (!sib || sib.d !== hs[k].d) return null; const o = cl(ls), b = o.splice(i, e - i); o.splice(d > 0 ? i + chEnd(hs, hs.indexOf(sib), ls.length) - sib.i : sib.i, 0, ...b); return o; }
// 줄 전체에 고르게 준 크기와 굵게는 걷는다: 서식이 그 일을 대신한다. 일부 낱말에만 준 것과 색은 남긴다
function unZ(l) { const ks = [...l.m].filter((_, i) => l.t[i].trim()).map(un); if (!ks.length) return l; const z = ks.every(x => x.z === ks[0].z), b = ks.every(x => x.b); l.m = [...l.m].map(ch => { const x = un(ch); return mx({...x, z:z ? 0 : x.z, b:b ? 0 : x.b}); }).join(''); return l; }
// 문단 서식 주기: k = 't' · 1 ~ 5 · 'p'(본문). 같은 서식을 다시 줘도 풀리지 않는다(구글 독스와 같다)
function opStyle(ls, s, k) { const o = cl(ls), [p, q] = span(s), g = o.slice(p, q + 1).filter(l => !atom(l) && l.b !== 3 && (p === q || l.t.trim())); if (!g.length) return null; g.forEach(l => { const was = l.h > 0 || l.h === 't' || autoH(l); delete l.h; if (k === 'p') { if (was && autoH(l)) unZ(l); return; } unZ(l); l.h = k === 't' ? 't' : +k; clearNum(l); l.b = 0; l.q = ''; delete l.x; }); return o; }
const headC = l => { for (const ch of l.m) { const c = un(ch).c; if (c) return c; } return 0; };

/* ---------- 찾기: 초성 · 장절 · 날짜 ---------- */
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', cho = s => [...s].map(c => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? CHO[n / 588 | 0] : c; }).join('');
const sq = s => s.replace(/\s+/g, '').toLowerCase();
function finder(q) {
  const k = sq(q); if (!k) return null; if ([...k].every(c => CHO.includes(c))) return t => { const x = [...t].map((c, i) => [c, i]).filter(y => y[0].trim()), s = cho(x.map(y => y[0]).join('')), p = s.indexOf(k); return p < 0 ? null : [x[p][1], x[p + k.length - 1][1] + 1]; };
  const m = q.trim().match(/^([가-힣]+)\s?(\d{1,3})(?:[:장]\s?(\d{1,3})?)?/), bk = m && BN.find(x => x[0] === m[1]);
  return t => { if (bk) { const r = refsIn(t).find(r => r.b === bk[1] && r.c === +m[2] && (!m[3] || (+m[3] >= r.v && +m[3] <= r.z))); if (r) return [r.s, r.e]; } const x = [...t].map((c, i) => [c, i]).filter(y => y[0].trim()), s = x.map(y => y[0]).join('').toLowerCase(), p = s.indexOf(k); return p < 0 ? null : [x[p][1], x[p + k.length - 1][1] + 1]; };
}

/* ---------- 뷰 모드의 줄바꿈: 말뜻이 이어지는 자리는 붙이고, 숨 쉬는 자리에서 끊는다 ---------- */
const BIND = /(.(하는|되는|있는|없는|않는|시는|이신|하신|주신|한|할|된|될|던|의)|^(하는|되는|있는|없는|않는|오는|가는|주는|그|이|저|한|두|세|네|모든|새|큰|첫|더|안|못|잘|가장|꼭|다시|함께|서로|내|제))$/, DEP = /^(것|수|때|줄|데|분|만큼|뿐|바|적|곳|중|위|안|속|밖|앞|뒤|동안)/;
function breakCost(a, b) { // a 뒤에서 끊을 때 드는 값. 낮을수록 좋은 자리
  if (/[,.?!…:;]["”’')]?$/.test(a)) return -.3; if (/^\d/.test(b) && /^[가-힣]{1,4}$/.test(a)) return 1.2; if (DEP.test(b) && b.length <= 4) return .7; if (/(아|어|여|해|지|고)$/.test(a) && /^(있|없|않|못|주[시는실십]|주어|버[리려]|보[아시]|봅|옵|줍|합|하[지여시])/.test(b)) return .65; if (/^[(（]/.test(b)) return .15;
  const x = a.replace(/["”’')]+$/, ''); if (JOIN.test(x) && x.length > 1) return -.14; if (BIND.test(x)) return .5; return 0;
}
// w: 낱말 너비들, sp: 빈칸, W1: 첫 줄 너비, W2: 이어지는 줄 너비, pen: 낱말 뒤에서 끊는 값 → 줄마다 [처음, 끝)
function wrapRows(w, sp, W1, W2, pen) {
  const n = w.length; if (!n) return []; const pre = [0]; w.forEach(x => pre.push(pre[pre.length - 1] + x)); const wid = (i, j) => pre[j] - pre[i] + sp * (j - i - 1); if (wid(0, n) <= W1) return [[0, n]];
  const best = Array(n + 1).fill(Infinity), from = Array(n + 1).fill(0); best[0] = 0;
  for (let j = 1; j <= n; j++) for (let i = j - 1; i >= 0; i--) {
    if (best[i] === Infinity) continue; const W = i ? W2 : W1, x = wid(i, j); if (x > W + .01 && j - i > 1) break; const sl = Math.max(0, (W - x) / W), last = j === n;
    let c = .34 + (last ? sl * sl * .45 : sl * sl * 1.25 + pen[j - 1]); if (last && j - i === 1 && x < W * .5) c += 1.1; if (!last && j - i === 1 && x < W * .4) c += .5; if (best[i] + c < best[j]) { best[j] = best[i] + c; from[j] = i; }
  }
  const o = []; for (let j = n; j > 0; j = from[j]) o.unshift([from[j], j]); return o;
}

/* ---------- AI 의 답 읽기 ---------- */
// 답의 기호(제목, 목록, 표, 굵게)를 우리 줄로. 답 안의 제목은 모두 제목 3: 노트의 챕터와 섞이지 않게. 출처 링크는 살린다
function aiLines(txt, html) {
  let ls = html && /<(li|h[1-6]|table|a|p)\b/i.test(html) && htmlLines(html); if (!ls || !ls.length) { const t = txt.replace(/\r/g, ''); ls = mdLines(t) || (/\[[^\]]+\]\(https?:/.test(t) || /(^|\n)\s*[-*] /.test(t) ? mdLines('**x**\n' + t).slice(1) : plainLines(t)); }
  ls.forEach(l => { if (l.h) l.h = 3; let m = !l.b && !l.h && l.t.match(/^\d{1,2}\. /); if (m) { l.b = 5; l.t = l.t.slice(m[0].length); l.m = l.m.slice(m[0].length); } while ((m = l.t.match(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/))) { const a = m.index, k = m[1].length, u = lkOk(m[2]); l.t = l.t.slice(0, a) + m[1] + l.t.slice(a + m[0].length); l.m = l.m.slice(0, a) + rep(mk(0, 0, 0, 0, u), k) + l.m.slice(a + m[0].length); } }); while (ls.length && !ls[0].t.trim() && !atom(ls[0])) ls.shift(); while (ls.length && !ls[ls.length - 1].t.trim() && !atom(ls[ls.length - 1])) ls.pop(); return ls;
}
// 아직 아무것도 안 쓴 빈 자리. 쓸 노트가 하나도 없을 때 화면이 서 있을 곳이고, 글을 쓰기 전에는 저장하지도 올리지도 않는다(gh)
const ghost = () => ({id:noteId(), k:'etc', nb:null, day:'', date:TODAY, up:TODAY + 'T00:00', title:'', en:'', ref:'', gh:1, vs:[{n:'원본', ls:[ln('')]}]}), isGhost = n => !!n.gh && !n.title.trim() && !(n.en || '').trim() && n.vs.length === 1 && n.vs[0].ls.every(l => !l.t.trim() && !atom(l));
