/* ---------- 노트 한 장 ↔ 회의 한 건 ---------- (HB 12/31 "회의록 1건 = 노트 1개")
   두 앱이 같은 파일을 쓴다: 노트앱은 note/src 에서 이어 붙이고, 회의록 앱은 tools/build-meet-nl.sh 가 meet/index.html 의 <script id="note-core"> 에 넣는다(tests/test_link.js 가 어긋남을 잡는다)
   글은 노트의 줄(ls) 한 벌뿐이다. 회의록은 그 줄을 분야와 안건으로 나눠 보여 주는 모습이고, 회의에만 있는 것은 노트의 mi 에 줄의 이름표로 묶어 둔다
     n.mt 1 회의록 앱에도 있음 · n.mo 1 노트앱의 목록에서만 뺌(글은 회의 쪽 문서) · n.mv 이어진 판의 이름표 · n.mb 'n' 노트에서 · 'm' 회의록에서 태어남 · n.mm 그 회의의 번호 · n.mk 마지막에 켠 앱 · n.mz 켜거나 끈 때
     mi = {m 회의의 날짜 · 배치 · 참석 같은 것, c {줄: {id 카드 번호, o 카드의 상태}}, t 안건 글인 줄, k 분야가 아닌 묶음(개요 · 기도), hc · up · fl 나누기의 예외, a ON AIR 동안 쓴 줄}
   toMeet  줄 → 회의     fromMeet  회의에서 고친 것만 줄에 얹는다. ⚠️ 고치지 않은 줄은 한 글자도, 서식 하나도 바뀌지 않는다
   여기서 쓰는 줄 = {i, lv, b, q, h, hd, x, g, t, k:[[글자 수, {c 색, z 크기, b 굵게, i 기울임, n 밑줄 · 취소선 · 형광펜 · 글꼴, u 주소}]]}. 화면(DOM)도 저장소도 모른다 */
var MT = (function () {
  'use strict';
  // 노트의 색 번호 ↔ 회의록의 뜻. 청록(2) · 자주(4) · 회색(9)은 뜻이 없는 노트 색으로 남는다
  const C2M = {1:'n', 7:'d', 8:'x', 3:'e', 5:'v', 6:'t'}, M2C = {n:1, d:7, x:8, e:3, v:5, t:6, '.':0};
  const FXZ = [70, 80, 90, 100, 110, 120, 135, 150, 175, 200, 240], NOF = '분야 없음', ZW = '\u200b', SP = {overview:'개요', summary:'핵심 요약', prayer:'기도', mine:'내 기록', sensitive:'내 기록'};
  const J = JSON.stringify, cp = x => x === undefined ? undefined : JSON.parse(J(x));
  /* 새 줄의 이름표는 어느 카드의 무슨 글인지로 정한다: 두 기기가 같은 것을 옮겨 적어도 줄이 둘이 되지 않게(노트의 합치기는 줄을 이름표로 짝짓는다) */
  const h32 = (s, h) => { for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }; let used = new Set(), ctx = ''; const nid = t => { for (let k = 0; ; k++) { const s = ctx + '|' + t + '|' + k, i = 'lm' + h32(s, 5381) + h32(s, 52711); if (!used.has(i)) { used.add(i); return i; } } };
  const K0 = {c:0, z:0, b:0, i:0};
  const chars = l => { const o = []; (l.k || []).forEach(([n, a]) => { for (let j = 0; j < n; j++) o.push(a); }); while (o.length < l.t.length) o.push(K0); o.length = l.t.length; return o; };
  const pack = a => { const o = []; let p = ''; a.forEach(x => { const s = J([x.c || 0, x.z || 0, x.b || 0, x.i || 0, x.n || 0, x.u || '']); if (s === p) o[o.length - 1][0]++; else o.push([1, x]); p = s; }); return o; };
  const atom = l => l.x === 'hr' || l.x === 'img' || l.x === 'ai' || l.x === 'tb', HD = l => l.b === 3 || l.x || !l.t.trim() ? 0 : l.h > 0 ? l.h : l.h ? 0 : l.hd || 0;
  const hid = l => l.x === 'hr' || !atom(l) && !l.t.trim();
  // 회의록에서 글로 고칠 수 없는 것은 자리표로 보인다. 지우거나 옮기는 것은 노트에서만
  const AK = {yt:'영상', lk:'링크 카드', file:'파일', drv:'드라이브 파일', mon:'monday', gn:'구글 노트북'}, tok = l => { const g = l.g || {}; if (l.x === 'tb') return `⟦표 ${(g.r || []).length}×${((g.r || [])[0] || []).length}⟧`; if (l.x === 'img') return g.s || g.dw ? '⟦손그림⟧' : '⟦그림⟧'; return `⟦${AK[g.k] || '카드'}⟧`; };
  // 줄 앞머리: 들여쓰기 · 글머리 · 맨 앞 표시(☐ 할 일 · ☑ 끝냄 · ➤ 전달함 · ✔ 전달한 일 끝남) · 번호. 회의록 앱의 pl() 과 같게 읽는다. 글머리와 표시가 함께면 표시만 남는다(노트의 줄은 앞머리가 하나)
  const HP = /^([\t \u00a0\u3000]*)(?:([-*•◦▪●○■‣∙])[ \t\u00a0]+)?(?:([☐☑➤✔])[ \u00a0]?)?/, NP = /^([\t \u00a0\u3000]*)\d{1,3}\. /, lvW = s => { let w = 0; for (const c of s) w += c === '\t' ? 4 : 1; return Math.min(5, w >= 4 ? Math.round(w / 4) : w >= 2 ? 1 : 0); };
  const hp = s => { const m = HP.exec(s); if (!m[2] && !m[3]) { const n = NP.exec(s); if (n) return {n:n[0].length, lv:lvW(n[1]), g:'#'}; } return {n:m[0].length, lv:lvW(m[1]), g:m[3] || (m[2] === '-' ? '-' : m[2] ? '•' : '')}; }, AT = /(^|[\s(,·、&+/])@/, GB = {'•':[1, ''], '-':[2, ''], '☐':[4, ''], '☑':[4, '1'], '➤':[4, 's'], '✔':[4, 'd'], '#':[5, ''], '':[0, '']};
  const fxn = a => (a.b ? 1 : 0) | (a.i ? 2 : 0) | (a.n & 1 ? 4 : 0) | (a.n & 2 ? 8 : 0) | (z => z && z !== 100 ? (FXZ.reduce((p, v, i) => Math.abs(v - z) < Math.abs(FXZ[p] - z) ? i : p, 0) + 1) * 16 : 0)(a.z), fxs = n => n ? String.fromCharCode(0xE000 + n) : '.', fxo = ch => !ch || ch === '.' ? 0 : ch.charCodeAt(0) - 0xE000;

  /* ----- 줄 하나의 회의록 모습 ----- s 글 · m 색 표식 · f 서식 표식 (셋의 길이는 언제나 같다) */
  function show(l, no, head) {
    if (atom(l)) { const s = tok(l); return {s, m:'.'.repeat(s.length), f:'.'.repeat(s.length), p:0, a:0}; }
    const a = l.t.length - l.t.trimStart().length, x = l.t.trim(), ks = chars(l).slice(a, a + x.length), lv = Math.min(5, l.lv || 0);
    const g = head ? '' : l.b === 1 ? (lv % 2 ? '◦ ' : '• ') : l.b === 2 ? '- ' : l.b === 4 ? (l.q === '1' ? '☑ ' : l.q === 's' ? AT.test(x) ? '➤ ' : '☐ ' : l.q === 'd' ? AT.test(x) ? '✔ ' : '☑ ' : '☐ ') : l.b === 5 ? (no || 1) + '. ' : '', p = head ? '' : ' '.repeat(lv * 4) + g, d = '.'.repeat(p.length);
    return {s:p + x, m:d + (l.x === 'memo' ? '.'.repeat(x.length) : ks.map(k => C2M[k.c] || '.').join('')), f:d + ks.map(k => fxs(fxn(k))).join(''), p:p.length, a};
  }
  // 번호 줄의 차례
  function nums(ls) { const o = {}, st = []; ls.forEach(l => { if (hid(l)) return; if (l.b !== 5) { if (!l.lv || HD(l)) st.length = 0; return; } st.length = Math.min(st.length, (l.lv || 0) + 1); const n = l.r > 0 ? l.r : (st[l.lv || 0] || 0) + 1; st[l.lv || 0] = n; o[l.i] = n; }); return o; }

  /* ----- 나누기 -----
     가장 큰 챕터 = 분야, 그 아래 제목 = 안건(더 작은 제목은 하위 안건). 제목 없이 쓴 글은 빈 줄마다 한 덩어리가 안건이 되고 첫 줄이 이름이다.
     챕터가 하나도 없으면 노트 전체가 '분야 없음' 한 분야 */
  function parse(ls, mi = {}) {
    const hs = ls.map(HD), any = hs.filter(Boolean), L0 = mi.fl || (any.length ? Math.min(...any) : 0), F = [], up = mi.up || {}, hc = mi.hc || {}, tx = mi.t || {}, kd = mi.k || {}; let f = null, c = null, st = [], gap = true, pre = [], last = null;
    const field = (l, lv) => { f = {l, lv, t:l && kd[l.i] || '', cards:[], tail:[]}; F.push(f); c = null; st = []; last = f; }, tail = l => { if (last) (last.tail || (last.tail = [])).push(l); else pre.push(l); };
    const card = (l, lv) => { if (!f) field(null, 0); c = {l, lv, h:!!lv, up:'', body:[], tail:[]}; f.cards.push(c); last = c; return c; };
    ls.forEach((l, n) => {
      const d = hs[n]; if (d && d <= L0 && !hc[l.i]) { field(l, d); gap = true; return; }
      if (f && f.t) { if (hid(l)) { tail(l); return; } const b = {l, tail:[]}; f.body = f.body || []; f.body.push(b); last = b; return; }
      if (d) { const D = Math.max(d, L0 + (hc[l.i] ? 1 : 0)); while (st.length && st[st.length - 1].lv >= D) st.pop(); const p = st[st.length - 1], k = card(l, D), w = up[l.i] && f.cards.find(x => x !== k && x.l.i === up[l.i]); k.up = w ? w.l.i : p ? p.l.i : ''; st.push(k); gap = false; return; }
      if (hid(l)) { tail(l); if (l.x !== 'hr') gap = true; return; }
      if (!c && l.x === 'memo') { tail(l); return; }   // 안건 앞에 홀로 선 메모는 안건이 되지 않는다(이름은 공유에 나간다)
      if (!c || !c.h && gap && !l.lv && !l.b && !l.x) { card(l, 0); gap = false; return; }
      const b = {l, tail:[]}; c.body.push(b); last = b; gap = false;
    });
    // 안건 글(text)과 내 기록(note): 회의록에서 안건 글로 쓴 줄만 안건 글이다. 노트에서 쓴 줄은 모두 내 기록이라, 색을 칠하기 전에는 공유에 나가지 않는다. 나만 보는 메모는 어떤 때에도 안건 글이 되지 않는다
    F.forEach(f => f.cards.forEach(c => { const on = c.body.map(b => !!tx[b.l.i] && b.l.x !== 'memo'); let end = on.lastIndexOf(true) + 1; for (let i = 0; i < end; i++) if (!on[i] && (atom(c.body[i].l) || c.body[i].l.x === 'memo')) end = i; c.nt = end; }));
    return {F, pre, L0};
  }

  // 글 사이의 빈 줄은 한 줄로 보인다. 맨 뒤와 안건 사이의 빈 줄은 줄에 딸려만 다닌다
  const E0 = {s:'', m:'', f:''}, blank = b => (b.tail || []).some(l => l.x !== 'hr'), seq = (B, no) => { const o = []; B.forEach((b, k) => { o.push(b.w || show(b.l, no[b.l.i])); if (k < B.length - 1 && blank(b)) o.push(E0); }); return o; }, lis = B => { const o = []; B.forEach((b, k) => { o.push(liOf(b.l)); if (k < B.length - 1 && blank(b)) o.push(null); }); return o; };
  /* ----- 노트 → 회의 ----- */
  function toMeet(doc) {
    const mi = doc.mi || {}, P = parse(doc.ls, mi), no = nums(doc.ls), ci = mi.c || {}, cards = [], fo = [], used = {};
    P.F.forEach(f => {
      if (f.t) { const s = seq(f.body || [], no), id = (ci[f.l.i] || {}).id || 'n' + f.l.i; cards.push({...cp((ci[f.l.i] || {}).o || {}), id, t:f.t, text:s.map(x => x.s).join('\n'), tm:s.map(x => x.m).join('.'), _h:f.l.i}); f.id = id; return; }
      let n = f.l ? f.l.t.trim() : NOF; while (used[n]) n += ZW; used[n] = 1; f.key = n; if (f.cards.length) fo.push(n); const ids = {};
      f.cards.forEach(c => {
        const q = ci[c.l.i] || {}, hb = {l:c.l, tail:c.tail, w:show(c.l, 0, 1)}, Tb = [hb, ...c.body.slice(0, c.nt)], Nb = c.body.slice(c.nt), T = seq(Tb, no), N = seq(Nb, no), id = q.id || 'n' + c.l.i; ids[c.l.i] = id; c.id = id;
        cards.push({flags:[], cm:[], inc:false, memo:null, conflict:null, at:{}, sent:{}, tr:'', src:'prep', kept:null, trMiss:false, g:'prep', st:null, ...cp(q.o || {}), id, t:'item', f:n, up:c.up ? ids[c.up] || '' : '',
          text:T.map(x => x.s).join('\n'), tm:T.map(x => x.m).join('.'), tf:T.map(x => x.f).join('.'), note:N.map(x => x.s).join('\n'), nm:N.map(x => x.m).join('.'), nf:N.map(x => x.f).join('.'),
          li:{text:lis(Tb), note:lis(Nb)}, _h:c.l.i});
      });
    });
    return {m:{...cp(mi.m || {}), title:doc.title || '', cards, fo}, P};
  }
  const liOf = l => ({i:l.i, x:l.x || '', g:l.x === 'tb' || l.x === 'img' ? l.g : undefined});

  /* ----- 회의 → 노트 ----- */
  function lcs(a, b, eq) { const n = a.length, m = b.length, T = Array.from({length:n + 1}, () => new Uint16Array(m + 1)), o = []; for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = eq(a[i], b[j]) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]); for (let i = 0, j = 0; i < n && j < m;) if (eq(a[i], b[j])) o.push([i++, j++]); else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; return o; }
  const bodyOf = s => s.slice(hp(s).n), cut = (t, m, f) => { const o = []; let s = 0; m = (m || '').padEnd(t.length, '.'); f = f === null ? f : (f || '').padEnd(t.length, '.'); t.split('\n').forEach(x => { o.push({s:x, m:m.slice(s, s + x.length), f:f === null ? f : f.slice(s, s + x.length)}); s += x.length + 1; }); return o; };
  const like = (a, b) => { const M = Math.min(a.length, b.length); let p = 0, s = 0; while (p < M && a[p] === b[p]) p++; while (s < M - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++; return M ? (p + s) / Math.max(a.length, b.length) : 0; };
  const keepF = (a, b) => { const n = Math.min(a.s.length, b.s.length); let p = 0, s = 0; while (p < n && a.s[p] === b.s[p]) p++; while (s < n - p && a.s[a.s.length - 1 - s] === b.s[b.s.length - 1 - s]) s++; return a.f.slice(0, p) + (p ? a.f[p - 1] : a.f[a.f.length - s] || '.').repeat(b.s.length - p - s) + a.f.slice(a.f.length - s); };
  // 줄 하나에 고친 것만 얹는다. was = 고치기 전에 보이던 모습
  function edit(l, was, now, head) {   // now.f 가 null 이면 서식을 모르는 글(개요 · 요약 · 기도): 서식은 건드리지 않는다
    if (atom(l)) return l; if (now.f === null) now = {...now, f:keepF(was, now)}; if (was.s === now.s && was.m === now.m && was.f === now.f) return l;
    const o = {...l}, H0 = {n:0, lv:0, g:''}, M = head ? H0 : hp(now.s), W = head ? H0 : hp(was.s), raw = now.s.slice(0, M.n) === was.s.slice(0, W.n), mp = raw ? was.p : M.n, x = now.s.slice(mp), y = was.s.slice(was.p), nm = now.m.slice(mp), nf = now.f.slice(mp), wm = was.m.slice(was.p), wf = was.f.slice(was.p);
    if (!head && !raw) { if (M.lv !== Math.min(5, l.lv || 0)) o.lv = M.lv; if (M.g !== W.g) { const [n, q] = GB[M.g]; if (n !== l.b) { o.b = n; delete o.r; } o.q = n === 4 ? q : n === l.b ? l.q : ''; if (n && o.h) { delete o.h; o.hd = 0; } } }
    const k0 = chars(l), old = k0.slice(was.a, was.a + y.length), M2 = Math.min(x.length, y.length); let p = 0, s = 0; while (p < M2 && x[p] === y[p]) p++; while (s < M2 - p && x[x.length - 1 - s] === y[y.length - 1 - s]) s++;
    const ks = [...Array(x.length)].map((_, i) => {
      const j = i < p ? i : i >= x.length - s ? i - x.length + y.length : -1, src = j >= 0 ? old[j] : old[p - 1] || (old[y.length - s] || K0), k = {...src}; if (j < 0) delete k.u; const dm = j >= 0 ? wm[j] : l.x === 'memo' ? '.' : C2M[k.c] || '.', df = j >= 0 ? wf[j] : fxs(fxn(k));
      if (nm[i] !== undefined && nm[i] !== dm) k.c = M2C[nm[i]] || 0;
      if (nf[i] !== undefined && nf[i] !== df) { const n = fxo(nf[i]), d = fxo(df); k.b = n & 1; k.i = n >> 1 & 1; k.n = (k.n || 0) & ~3 | n >> 2 & 3; if (!k.n) delete k.n; if (n >> 4 !== d >> 4) k.z = n >> 4 ? FXZ[(n >> 4) - 1] : 0; if (k.z === 100) k.z = 0; }
      return k; });
    const same = x === y; o.t = l.t.slice(0, was.a) + x + (same ? l.t.slice(was.a + y.length) : ''); o.k = pack([...k0.slice(0, was.a), ...ks, ...(same ? k0.slice(was.a + y.length) : [])]); if (o.h && !o.t.trim()) o.t = '제목 없음'; return o;
  }
  const fresh = (now, head, h) => { const n = {i:nid(now.s.trim()), lv:0, b:0, q:'', t:'', k:[]}; if (h) n.h = h; return edit(n, {s:'', m:'', f:'', p:0, a:0}, now, head); };
  // 줄 묶음 맞추기: 같은 줄 → 그대로, 닮은 줄 → 고친 줄, 나머지 → 새 줄. 표와 그림은 지워졌어도 제자리에 되돌린다
  function align(base, no, all, hd) {   // hd: 앞에 제목 줄이 있다(그 줄 뒤의 빈 줄도 본다)
    const lines = [], gp = []; let g0 = false; all.forEach(x => { if (x.s.trim()) { lines.push(x); gp.push(false); } else if (gp.length) gp[gp.length - 1] = true; else g0 = true; }); gp[gp.length - 1] = false;
    const gapT = (b, on, was) => { const t = b.tail || []; return on === was ? t : on ? [...t, fresh(E0)] : t.filter(l => l.x === 'hr'); };
    const A = base.map(b => ({b, w:show(b.l, no[b.l.i])})), eq = (a, x) => a.w.s === x.s || bodyOf(a.w.s) === bodyOf(x.s) && bodyOf(x.s) !== '', to = new Array(lines.length).fill(null), P = lcs(A, lines, eq), hit = new Set(); P.forEach(([i, j]) => { to[j] = i; hit.add(i); });
    let i0 = 0, j0 = 0; [...P, [A.length, lines.length]].forEach(([i1, j1]) => { let i = i0; for (let j = j0; j < j1; j++) { let best = -1, v = .34; for (let q = i; q < i1; q++) { if (atom(A[q].b.l)) continue; const k = like(bodyOf(A[q].w.s), bodyOf(lines[j].s)); if (k > v) { v = k; best = q; } } if (best < 0 && i1 - i === 1 && j1 - j0 === 1 && !atom(A[i].b.l)) best = i; if (best >= 0) { to[j] = best; hit.add(best); i = best + 1; } } i0 = i1 + 1; j0 = j1 + 1; });
    const endI = to.lastIndexOf(A.length - 1), mvT = A.length && endI >= 0 && endI < lines.length - 1 && !gp[endI] && to.slice(endI + 1).every(x => x === null) ? A[A.length - 1].b.tail || [] : null;   // 맨 끝에 이어 쓴 줄은 끝의 빈 줄보다 앞에 선다
    const out = [], lost = A.map((a, i) => i).filter(i => !hit.has(i) && atom(A[i].b.l)); const put = lim => { while (lost.length && lost[0] < lim) { const q = A[lost.shift()].b; out.push({l:q.l, tail:q.tail}); } };
    lines.forEach((x, j) => { const i = to[j], lastN = j === lines.length - 1; if (i !== null) { put(i); const b = A[i].b, w = i < A.length - 1 && blank(b); out.push({l:edit(b.l, A[i].w, x), tail:mvT && j === endI ? [] : lastN || i === A.length - 1 && !gp[j] ? b.tail : gapT(b, gp[j], w || i === A.length - 1 && blank(b))}); return; } out.push({l:fresh(x), tail:lastN && mvT ? mvT : gp[j] ? [fresh(E0)] : []}); });
    put(1e9); out.gap = g0 && out.length > 0; return out;
  }
  const strip = s => s.replace(/\u200b+$/, '').trim(), OWN = new Set(['id', 't', 'text', 'tm', 'tf', 'note', 'nm', 'nf', 'f', 'up', 'li', 'lv', '_h', 'isNew']);
  const rest = c => { const o = {}; Object.keys(c).forEach(k => { if (!OWN.has(k)) o[k] = c[k]; }); return cp(o); };
  function fromMeet(doc, m) {
    const {P} = toMeet(doc), no = nums(doc.ls), mi = cp(doc.mi || {}), B = new Map(), FB = new Map(); P.F.forEach(f => { if (!f.t) FB.set(f.key, f); f.cards.forEach(c => B.set(c.id, {c, f})); if (f.t) B.set(f.id, {f}); });
    const its = m.cards.filter(c => c.t === 'item'), sp = m.cards.filter(c => c.t !== 'item' && (c.text || '').trim()), by = new Map(); its.forEach(c => { if (!by.has(c.f)) by.set(c.f, []); by.get(c.f).push(c); });
    // 이름만 바뀐 분야: 그 안건이 모두 새 이름으로 갔고 옛 이름은 비었다
    const ren = new Map(); by.forEach((l, n) => { if (FB.has(n)) return; const h = {}; l.forEach(c => { const b = B.get(c.id); if (b && b.f.key && !by.has(b.f.key)) h[b.f.key] = (h[b.f.key] || 0) + 1; }); const k = Object.keys(h).sort((a, b) => h[b] - h[a])[0]; if (k !== undefined && FB.get(k).cards.length <= h[k]) ren.set(k, n); });
    const at = new Map(P.F.filter(f => !f.t).map(f => [ren.get(f.key) || f.key, f])), plan = P.F.map(f => f.t ? {sp:f} : {n:ren.get(f.key) || f.key, f}); [...by.keys()].forEach(n => { if (!at.has(n)) { const o = {n, f:null}, k = plan.map(p => !!p.sp).lastIndexOf(false); plan.splice(k + 1, 0, o); } });
    let L0 = P.L0; const newF = plan.some(p => p.n && (!p.f || !p.f.l && p.n !== NOF)); if (newF && !L0) L0 = mi.fl = 1;
    const ci = {}, tx = {}, kd = {};
    const build = force => {
      used = new Set(doc.ls.map(l => l.i)); ctx = ''; const out = [...P.pre], hc = {}, ups = {}, put = (l, tail) => { out.push(l, ...(tail || [])); }; Object.keys(ci).forEach(k => delete ci[k]); Object.keys(tx).forEach(k => delete tx[k]); Object.keys(kd).forEach(k => delete kd[k]);
      plan.forEach(p => {
        if (p.sp) { const f = p.sp, c = sp.find(x => x.id === f.id); ctx = f.id; if (!c) { if (!m.cards.some(x => x.id === f.id)) return; put(f.l, f.tail); (f.body || []).forEach(b => put(b.l, b.tail)); kd[f.l.i] = f.t; ci[f.l.i] = {id:f.id}; return; } put(f.l, f.tail); align(f.body || [], no, cut(c.text, c.tm, null)).forEach(x => put(x.l, x.tail)); kd[f.l.i] = f.t; ci[f.l.i] = {id:c.id, o:rest(c)}; return; }
        const l = by.get(p.n) || [], hard = force === 1 || force && force.has(p.n), kids = {}, ids = new Set(l.map(c => c.id)); l.forEach(c => { const u = c.up && ids.has(c.up) ? c.up : ''; (kids[u] = kids[u] || []).push(c); });
        const nm = strip(p.n); ctx = 'f|' + nm; let h = p.f && p.f.l; if (h && strip(p.f.key) !== nm) h = edit(h, show(h, 0, 1), {s:nm, m:show(h, 0, 1).m.padEnd(nm.length, '.').slice(0, nm.length), f:show(h, 0, 1).f.padEnd(nm.length, '.').slice(0, nm.length)}, 1); else if (!h && nm !== NOF && l.length) { h = fresh({s:nm, m:'', f:''}, 1, L0 || 1); if (out.length && !hid(out[out.length - 1])) out.push(fresh(E0)); }
        if (h) put(h, p.f ? p.f.tail : []); let hdd = false, prev = null;
        const go = (c, d, pl) => { ctx = c.id;
          const b = B.get(c.id), T = cut(c.text || '', c.tm, c.tf), N = c.note ? cut(c.note, c.nm, c.nf) : [], bc = b && b.c, w = bc && show(bc.l, 0, 1), t0 = T[0]; let pre1 = null, hl = bc ? edit(bc.l, w, t0, 1) : fresh({s:t0.s.trim() || '제목 없음', m:t0.m, f:t0.f}, 1), lv = bc ? bc.lv : 0;
          const moved = !bc || (bc.up ? (B.get(c.up) || {c:{l:{}}}).c.l.i !== bc.up : !!c.up) || b.f !== p.f, canon = hard || moved || hdd && !lv || d && !lv;
          if (canon) { const D = Math.min(5, d ? pl + 1 : (L0 || 1) + 1); if (!L0) { L0 = mi.fl = 1; } if (atom(hl)) { const t = tok(hl).replace(/[⟦⟧]| .*$/g, ''); pre1 = hl; hl = fresh({s:t, m:'', f:''}, 1); } { hl = {...hl, h:D, lv:0, b:0, q:''}; delete hl.x; lv = D; if (D <= L0) hc[hl.i] = 1; } } else if (mi.hc && mi.hc[hl.i]) hc[hl.i] = 1;
          if (lv) hdd = true; if (!lv && prev && out.length && !hid(out[out.length - 1])) out.push(fresh(E0));
          if (c.up) ups[hl.i] = c.up; ci[hl.i] = {id:c.id, o:rest(c)}; prev = c;
          const base = bc ? bc.body : [], nt = bc ? bc.nt : 0, X = align(base.slice(0, nt), no, T.slice(1)), Y = align(base.slice(nt), no, N), ht = bc && !pre1 ? bc.tail : [], hw = !!bc && nt > 0 && blank(bc); const mvH = bc && !pre1 && !bc.body.length && ht.length && (X.length || Y.length) && !X.gap; if (mvH) { const z = Y.length ? Y : X; z[z.length - 1].tail = [...z[z.length - 1].tail, ...ht]; } put(hl, mvH ? [] : !X.length || X.gap === hw && nt > 0 ? ht : X.gap ? [...ht, fresh(E0)] : ht.filter(l => l.x === 'hr')); if (pre1) put(pre1, bc.tail); X.forEach(x => { put(x.l, x.tail); if (!atom(x.l)) tx[x.l.i] = 1; }); Y.forEach(x => put(x.l, x.tail));
          (kids[c.id] || []).forEach(k => go(k, d + 1, Math.max(lv, L0 + 1)));
        }; (kids[''] || []).forEach(c => go(c, 0, 0));
      });
      sp.forEach(c => { if (B.has(c.id)) return; ctx = c.id; const h = fresh({s:SP[c.t] || '글', m:'', f:''}, 1, L0 || 1); if (out.length && !hid(out[out.length - 1])) out.push(fresh(E0)); out.push(h); kd[h.i] = c.t; ci[h.i] = {id:c.id, o:rest(c)}; align([], no, cut(c.text, c.tm)).forEach(x => out.push(...[c.t === 'mine' || c.t === 'sensitive' ? {...x.l, x:'memo'} : x.l], ...(x.tail || []))); });
      const id2l = {}; Object.keys(ci).forEach(k => { id2l[ci[k].id] = k; }); return {out:out.length ? out : [fresh(E0)], hc, ups:Object.fromEntries(Object.entries(ups).map(([k, v]) => [k, id2l[v] || '']))};
    };
    const done = (r, over) => { const x = {...mi, c:cp(ci), t:cp(tx), k:cp(kd), hc:r.hc, up:over ? r.ups : {}}; ['hc', 'up', 't', 'k'].forEach(k => { if (!Object.keys(x[k]).length) delete x[k]; }); return {...doc, title:m.title || '', ls:r.out, mi:x}; };
    // 다시 나눠 보아 회의록의 모습과 다른 분야만 제목을 붙여 바로잡는다(붙여 쓴 글이 다른 안건으로 갈라지거나 합쳐지지 않게)
    const sig = d => { const o = {}; toMeet(d).m.cards.forEach(c => { if (c.t === 'item') (o[strip(c.f)] = o[strip(c.f)] || []).push(c.id + '<' + (c.up || '') + '<' + c.note.split('\n').filter(s => s.trim()).length + '<' + c.text.split('\n').filter(s => s.trim()).length); }); return o; }, want = {}; by.forEach((l, n) => { const ids = new Set(l.map(c => c.id)), o = []; const go = u => l.filter(c => (c.up && ids.has(c.up) ? c.up : '') === u).forEach(c => { o.push(c.id + '<' + u + '<' + (c.note || '').split('\n').filter(s => s.trim()).length + '<' + Math.max(1, (c.text || '').split('\n').filter(s => s.trim()).length)); go(c.id); }); go(''); want[strip(n)] = (want[strip(n)] || []).concat(o); });
    const bad = d => { const s = sig(d), o = new Set(); by.forEach((l, n) => { if (J(s[strip(n)] || []) !== J(want[strip(n)])) o.add(n); }); return o; };
    let r = done(build(null)), q = bad(r); if (q.size) { r = done(build(q)); q = bad(r); } if (q.size) { r = done(build(1)); q = bad(r); } if (q.size) r = done(build(1), 1);
    const mm = {}; Object.keys(m).forEach(k => { if (!/^(title|cards)$/.test(k)) mm[k] = m[k]; }); r.mi.m = cp(mm); return r;
  }

  /* ----- 저장된 줄 ↔ 여기서 쓰는 줄 ----- 노트의 표식(core.js 의 mk) 그대로: 색 · 크기 · 굵게 · 기울임이 한 글자에 들고, 주소와 밑줄은 u · d 에 따로 있다 */
  const M0 = 0x100, M1 = 0x4E00, ZL = [0, 80, 135, 180], zE = z => z <= 500 ? z : 500 + Math.min(380, Math.round((z - 500) / 3)), zD = e => e <= 500 ? e : 500 + (e - 500) * 3;
  const dec = ch => { const q = ch ? ch.charCodeAt(0) : M0; if (q >= 0xE000 || q < M0) return K0; if (q >= M1) { const n = q - M1, r = n % 40; return {c:r % 10, z:zD((n / 40 | 0) + 1), b:r / 10 & 1, i:r >= 20 ? 1 : 0}; } const n = q - M0, r = n % 40; return {c:r % 10, z:ZL[r / 10 | 0], b:n % 80 >= 40 ? 1 : 0, i:n >= 80 ? 1 : 0}; };
  const enc = ({c, z, b, i}) => { if (z > 0 && z < 4) z = ZL[z]; return z && z !== 100 ? String.fromCharCode(M1 + (zE(z) - 1) * 40 + (c || 0) + (b ? 10 : 0) + (i ? 20 : 0)) : String.fromCharCode(M0 + (c || 0) + (b ? 40 : 0) + (i ? 80 : 0)); };
  // 저절로 알아보는 제목(core.js 의 isHead): 줄 전체가 큰 글씨이거나 괄호로만 된 줄. 성경 장절은 아니다
  const sec = l => !l.lv && !l.b && !l.x && /^\s*(<[^<>]{1,40}>|\[[^[\]]{1,30}\])\s*$/.test(l.t) && !/\d\s*[:：장편]/.test(l.t), auto = (l, z) => !l.h && l.b !== 3 && !l.x && !!l.t.trim() && (!l.lv && !l.b && [...l.t].every((ch, i) => !ch.trim() || z(i) > 120) || sec(l));
  const loC = new WeakMap(); function lo(s) {
    const had = loC.get(s); if (had) return had; const {m, u, d, ...o} = s, t = o.t = typeof s.t === 'string' ? s.t : '', k = [], cut = new Set([0, t.length]); (u || []).concat(d || []).forEach(([a, z]) => { cut.add(Math.min(a, t.length)); cut.add(Math.min(z, t.length)); }); for (let i = 1; i < t.length; i++) if ((m || '')[i] !== (m || '')[i - 1]) cut.add(i);
    const C = [...cut].sort((a, b) => a - b); for (let j = 0; j + 1 < C.length; j++) { const a = C[j], x = {...dec((m || '')[a])}; (d || []).forEach(([s, e, n]) => { if (a >= s && a < e && n) x.n = n; }); (u || []).forEach(([s, e, v]) => { if (a >= s && a < e && v) x.u = v; }); const p = k[k.length - 1]; if (p && same(p[1], x)) p[0] += C[j + 1] - a; else k.push([C[j + 1] - a, x]); }
    o.k = k; if (auto(o, i => dec((m || '')[i]).z)) o.hd = 1; loC.set(s, o); return o;
  }
  function li(l) { const {k, hd, ...o} = l, u = [], d = []; let m = '', p = 0; (k || []).forEach(([n, a]) => { m += enc(a).repeat(n); const add = (L, v) => { const q = L[L.length - 1]; if (q && q[1] === p && q[2] === v) q[1] = p + n; else L.push([p, p + n, v]); }; if (a.n) add(d, a.n); if (a.u) add(u, a.u); p += n; }); o.m = m.padEnd(o.t.length, String.fromCharCode(M0)).slice(0, o.t.length); if (u.length) o.u = u; if (d.length) o.d = d; if (!o.lv) o.lv = 0; if (!o.b) o.b = 0; if (o.q === undefined) o.q = ''; return o; }
  const canon = x => x === undefined ? 'u' : x === null || typeof x !== 'object' ? J(x) : Array.isArray(x) ? '[' + x.map(canon).join(',') + ']' : '{' + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => J(k) + ':' + canon(x[k])).join(',') + '}', same = (a, b) => a === b || canon(a) === canon(b), lin = l => canon({...l, hd:undefined});
  /* ----- 저장된 노트(d) → 줄 묶음(D), 고친 줄 묶음 → 저장할 노트 ----- */
  const verOf = d => (d.vs || []).find(v => v.i && v.i === d.mv) || (d.vs || [])[0], fromNote = d => ({id:d.id, title:d.title || '', ls:((verOf(d) || {}).ls || []).map(lo), mi:d.mi || {}});
  function toNote(d, D) { const v = verOf(d), old = new Map(v.ls.map(l => [l.i, l])), ls = D.ls.map(l => { const p = old.get(l.i); return p && lin(lo(p)) === lin(l) ? p : li(l); }), keep = ls.length === v.ls.length && ls.every((l, i) => l === v.ls[i]); return {...d, title:D.title, mi:D.mi, vs:keep ? d.vs : d.vs.map(w => w === v ? {...w, ls} : w)}; }
  /* ----- 회의록 앱이 저장하는 꼴(meet-core 의 docOf: cards 묶음 + ord 차례)로 ----- ON AIR 표시는 줄마다 줄의 이름표로 두었다가 줄 차례의 0 · 1 로 편다 */
  // 노트에서 태어난 회의의 번호(회의 번호는 40자까지)
  const mid = i => i.length <= 36 ? 'nl_' + i : 'nl_' + i.slice(0, 20) + h32(i, 5381);
  const NOT = '제목 없는 노트', bare = s => s.slice(hp(s).n).trim(), airS = (l, a) => (l || []).map(x => x && a[x.i] ? '1' : '0').join('');
  function mdoc(D, id) {
    const m = toMeet(D).m, a = (D.mi || {}).a || {}, o = {...m, id, title:D.title.trim() ? D.title : NOT, ord:[], cards:{}}, f0 = ((D.mi || {}).m || {}).fo; o.fo = [...m.fo, ...(Array.isArray(f0) ? f0 : []).filter(f => !m.fo.includes(f))]; if (!o.fo.length) delete o.fo;
    m.cards.forEach(c => { const {li:L, _h, ...x} = c; if (L) x.lv = {text:airS(L.text, a), note:airS(L.note, a)}; o.ord.push(c.id); o.cards[c.id] = x; }); return o;
  }
  function docEdit(D, d) {
    const {id, v, nl, ord, cards, share, ...top} = d, cs = ord.map(i => ({note:'', nm:'', ...cards[i], id:i, t:cards[i].t || 'item', f:cards[i].f || '기타'})); void id; void v; void nl; void share; if (top.title === NOT && !D.title.trim()) top.title = D.title; const r = fromMeet(D, {...top, cards:cs}), by = new Map(toMeet(r).m.cards.map(c => [c.id, c])), a = {};
    cs.forEach(c => { const q = by.get(c.id); if (c.t !== 'item' || !q || !q.li) return; for (const f of ['text', 'note']) { const L = (c[f] || '').split('\n'), on = (c.lv && c.lv[f] || '').length === L.length ? c.lv[f] : L.map(l => c.src === 'live' && bare(l) ? '1' : '0').join(''); if (!on.includes('1')) continue; const R = (q[f] || '').split('\n'), I = q.li[f], put = (i, j) => { if (on[i] === '1' && I[j]) a[I[j].i] = 1; }; if (R.length === L.length) L.forEach((_, i) => put(i, i)); else lcs(L.map(bare), R.map(bare), (x, y) => x === y && x !== '').forEach(([i, j]) => put(i, j)); } });
    if (Object.keys(a).length) r.mi.a = a; else delete r.mi.a; return r;
  }
  return {lo, li, dec, enc, canon, same, sec, verOf, fromNote, toNote, mdoc, edit:docEdit, mid, hp, NOT, AT, toMeet, fromMeet, parse, show, nums, chars, pack, atom, hid, tok, C2M, M2C, NOF, strip, SP};
})();
if (typeof module !== 'undefined') module.exports = MT;
