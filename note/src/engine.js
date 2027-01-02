/* ---------- 저장의 규칙 (note-core) ----------
   화면도 네트워크도 모르는 순수한 계산만. 시험은 tests/test_note.js
   글 하나 = {id, d:내용} 또는 {id, del:1}(아주 지운 것의 표지). id 의 앞 글자가 갈래: n_ 노트 · x_ 설정과 노트북 · a_ AI 대화 · y_ 유튜브 영상
   세 갈래로 견준다: base(두 기기가 마지막으로 같았던 모습), x(이 기기), y(다른 기기). 한쪽만 바꾼 것은 바꾼 쪽을, 둘 다 바꾼 글은 줄마다 합친다
   ⚠️ 계정에 글이 없다는 것은 '지웠다' 가 아니다. 지운 것은 표지로만 안다. 빈 기기, 빈 답이 아무것도 지우지 못하게
   ⚠️ 같은 줄을 서로 다르게 고쳐 겹치면 두 줄을 모두 남긴다. 어느 쪽 글도 사라지지 않게 */
const NC = (() => {
  const V = 1, J_MAX = 900000, HIST_MS = 30 * 60e3, HIST_LIMIT = 10;
  const isO = x => x && typeof x === 'object' && !Array.isArray(x), obj = x => isO(x) ? x : null, str = x => typeof x === 'string' ? x : '';
  const canon = x => x === undefined ? 'u' : x === null || typeof x !== 'object' ? JSON.stringify(x) : Array.isArray(x) ? '[' + x.map(canon).join(',') + ']' : '{' + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}';
  const same = (a, b) => a === b || canon(a) === canon(b), bytes = s => { let n = 0; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); n += c < 128 ? 1 : c < 2048 ? 2 : c >= 0xD800 && c < 0xDC00 ? (i++, 4) : 3; } return n; };
  const newId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
  const pick3 = (b, x, y) => same(x, y) ? x : same(b, y) ? x : same(b, x) ? y : x === undefined ? y : x;   // 둘 다 바꿨으면 내 것
  /* 배열의 칸을 알아보는 이름표. 없으면 통째로 견준다 */
  const keyOf = e => !isO(e) ? null : typeof e.i === 'string' ? e.i : typeof e.id === 'string' ? e.id : typeof e.k === 'string' ? e.k : Array.isArray(e.w) && typeof e.c === 'number' ? 'c' + e.c : typeof e.n === 'string' && 'f' in e ? 'n' + e.n : null;
  const keyed = a => a.every(e => keyOf(e) !== null), uniq = a => { const n = {}; return a.map(e => { const k = keyOf(e); n[k] = (n[k] || 0) + 1; return n[k] > 1 ? k + '~~' + n[k] : k; }); };
  const words = a => a.every(e => typeof e === 'string');
  // 차례: 한쪽만 옮겼으면 옮긴 쪽 차례. 다른 쪽에만 있는 것은 그쪽에서 바로 앞에 있던 것 뒤에 넣는다
  function order(ob, ox, oy, has) {
    const X = new Set(ox), Y = new Set(oy), B = ob && new Set(ob), rel = (o, f) => o.filter(f).join('\n'), both = k => X.has(k) && Y.has(k) && (!B || B.has(k)), b0 = ob && rel(ob, both), yMoved = ob && rel(oy, both) !== b0, xMoved = ob && rel(ox, both) !== b0, P = yMoved && !xMoved ? oy : ox, Q = P === ox ? oy : ox, out = P.filter(k => has.has(k)), at = new Set(out);
    Q.forEach((k, i) => { if (!has.has(k) || at.has(k)) return; let j = i - 1; while (j >= 0 && !at.has(Q[j])) j--; out.splice(j < 0 ? 0 : out.indexOf(Q[j]) + 1, 0, k); at.add(k); }); return out;
  }
  // 이름표가 있는 칸들. base 에 있던 칸이 한쪽에 없으면 지운 것. 다른 쪽이 그 사이에 고쳤으면 남긴다. base 가 없으면 아무것도 지운 것으로 읽지 않는다
  function mergeList(b, x, y, one, wrote) {
    const kb = b ? uniq(b) : [], kx = uniq(x), ky = uniq(y), B = new Map(kb.map((k, i) => [k, b[i]])), X = new Map(kx.map((k, i) => [k, x[i]])), Y = new Map(ky.map((k, i) => [k, y[i]])), has = new Map(), more = {};
    for (const k of new Set([...kx, ...ky])) { const p = X.get(k), q = Y.get(k), c = B.get(k); if (p && q) { const r = one(c, p, q); if (Array.isArray(r)) { has.set(k, r[0]); more[k] = r.slice(1).filter(e => !X.has(keyOf(e)) && !Y.has(keyOf(e))); } else has.set(k, r); } else { const only = p || q; if (!c || wrote(c, only)) has.set(k, only); } }
    return order(b ? kb : null, kx, ky, has).flatMap(k => [has.get(k), ...(more[k] || [])]);
  }
  /* ----- 글줄 ----- {i, lv, b, q, t, m, u:[[시작, 끝, 주소]], d:[[시작, 끝, 표식]], …} */
  const TX = ['t', 'm', 'u', 'd'], chars = l => { const t = str(l.t), m = str(l.m), o = []; for (let i = 0; i < t.length; i++) o.push({c:t[i], m:m[i] || '\u0100', u:'', d:0}); (l.u || []).forEach(([a, z, v]) => { for (let i = a; i < z && i < o.length; i++) o[i].u = v; }); (l.d || []).forEach(([a, z, v]) => { for (let i = a; i < z && i < o.length; i++) o[i].d = v; }); return o; };
  const unchars = cs => { const o = {t:cs.map(c => c.c).join(''), m:cs.map(c => c.m).join('')}, run = k => { const r = []; cs.forEach((c, i) => { if (!c[k]) return; const p = r[r.length - 1]; if (p && p[1] === i && p[2] === c[k]) p[1]++; else r.push([i, i + 1, c[k]]); }); return r; }, u = run('u'), d = run('d'); if (u.length) o.u = u; if (d.length) o.d = d; return o; };
  const txt = l => { const o = {}; TX.forEach(k => { if (l[k] !== undefined && !(Array.isArray(l[k]) && !l[k].length)) o[k] = l[k]; }); return o; };
  const inkOf = c => c.m + '|' + c.u + '|' + c.d, chg = (b, x) => { const f = c => c.c + inkOf(c); let p = 0, s = 0; while (p < b.length && p < x.length && f(b[p]) === f(x[p])) p++; while (s < b.length - p && s < x.length - p && f(b[b.length - 1 - s]) === f(x[x.length - 1 - s])) s++; return [p, b.length - s, x.slice(p, x.length - s)]; };
  // 두 쪽이 서로 다른 자리를 고쳤으면 둘 다 들어간 한 줄. 겹치면 null
  function mergeChars(b, x, y) {
    const B = chars(b), X = chars(x), Y = chars(y), sx = str(x.t) === str(b.t), sy = str(y.t) === str(b.t);
    if (str(x.t) === str(y.t)) return unchars(X.map((c, i) => sx ? {c:c.c, m:pick3(B[i].m, c.m, Y[i].m), u:pick3(B[i].u, c.u, Y[i].u), d:pick3(B[i].d, c.d, Y[i].d)} : c));
    const [p, q, i] = chg(B, X), [r, s, j] = chg(B, Y); if (q < r || q === r && (q > p && s > r)) return unchars([...B.slice(0, p), ...i, ...B.slice(q, r), ...j, ...B.slice(s)]); if (s < p || s === p && (s > r && q > p)) return unchars([...B.slice(0, r), ...j, ...B.slice(s, p), ...i, ...B.slice(q)]);
    if (sx) return txt(y); if (sy) return txt(x); return null;   // 한쪽은 색만 바꿨다: 글을 고친 쪽을
  }
  /* 표 {x:'tb', g:{h, r:[[칸, …], …]}}: 두 기기가 다른 칸을 고쳤으면 둘 다 들어간다. 같은 칸을 서로 다르게 고쳤으면 한 칸에 두 글을 줄바꿈으로 남긴다
     줄이나 열의 수가 달라져 칸을 짝지을 수 없으면 표를 둘 다 남긴다. 어느 쪽 글도 사라지지 않게 */
  const tbR = l => l && l.x === 'tb' && l.g && Array.isArray(l.g.r) ? l.g.r : null, shapeOf = r => r.map(q => q.length).join();
  function mergeCell(b, x, y) {
    if (same(x, y) || b && same(b, y)) return x; if (b && same(b, x)) return y; const k = pick3(b && b.k, x.k, y.k); let T;
    { const X = txt(x), Y = txt(y), B = b ? txt(b) : undefined; if (same(X, Y) || b && same(B, Y)) T = X; else if (b && same(B, X)) T = Y; else { T = b ? mergeChars(b, x, y) : null; if (!T) T = !str(x.t).trim() || str(y.t).includes(str(x.t)) ? Y : !str(y.t).trim() || str(x.t).includes(str(y.t)) ? X : unchars([...chars(x), {c:'\n', m:str(x.m)[0] || str(y.m)[0] || ' ', u:'', d:0}, ...chars(y)]); } }
    return {...T, ...(k ? {k} : {})};
  }
  function mergeTb(b, x, y) {
    const X = tbR(x), Y = tbR(y), B = tbR(b); if (shapeOf(X) !== shapeOf(Y) || B && shapeOf(B) !== shapeOf(X)) { const n = {...y, i:'l' + hash(str(y.i) + '|' + canon(y.g))}; return [x, n]; }
    const o = {}; for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) { if (k === 'g') continue; const v = mergeVal(b ? b[k] : undefined, x[k], y[k], k); if (v !== undefined) o[k] = v; } const g = {}; for (const k of new Set([...Object.keys(x.g), ...Object.keys(y.g)])) { if (k === 'r') continue; const v = mergeVal(b && b.g ? b.g[k] : undefined, x.g[k], y.g[k]); if (v !== undefined) g[k] = v; }
    g.r = X.map((r, i) => r.map((c, j) => mergeCell(B ? B[i][j] : null, c, Y[i][j]))); return {...o, g};
  }
  function mergeLine(b, x, y) {
    if (same(x, y) || b && same(b, y)) return x; if (b && same(b, x)) return y; if (tbR(x) && tbR(y)) return mergeTb(b, x, y); const o = {}; let two = null, T;
    { const X = txt(x), Y = txt(y), B = b ? txt(b) : undefined; if (same(X, Y) || b && same(B, Y)) T = X; else if (b && same(B, X)) T = Y; else { T = b ? mergeChars(b, x, y) : str(x.t) === str(y.t) ? X : null; if (!T) { if (!str(x.t).trim()) T = Y; else if (!str(y.t).trim()) T = X; else { T = X; two = Y; } } } }
    for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) { if (TX.includes(k)) continue; const v = mergeVal(b ? b[k] : undefined, x[k], y[k], k); if (v !== undefined) o[k] = v; } Object.assign(o, T);
    if (!two) return o; const n = {...y, i:'l' + hash(str(y.i) + '|' + str(y.t))}; delete n.r; return [o, n];
  }
  const wroteL = (b, l) => str(l.t) !== str(b.t) || !same(l.g, b.g) || l.x !== b.x;
  const mergeLines = (b, x, y) => mergeList(b, x, y, mergeLine, wroteL);
  /* ----- 그 밖의 값 ----- */
  function mergeVal(b, x, y, key) {
    if (same(x, y) || b !== undefined && same(b, y)) return x; if (b !== undefined && same(b, x)) return y; if (x === undefined) return b === undefined ? y : wroteV(b, y) ? y : undefined; if (y === undefined) return b === undefined ? x : wroteV(b, x) ? x : undefined;
    if (Array.isArray(x) && Array.isArray(y)) {
      const B = Array.isArray(b) ? b : null; if (key === 'ls') return mergeLines(B, x, y);
      if (keyed(x) && keyed(y) && (!B || keyed(B)) && x.length + y.length) return mergeList(B, x, y, (c, p, q) => mergeVal(c, p, q), (c, o) => !same(c, o));
      if (words(x) && words(y) && (!B || words(B))) { const out = B ? x.filter(e => y.includes(e) || !B.includes(e)) : x.slice(); y.forEach(e => { if (!out.includes(e) && !(B && B.includes(e))) out.push(e); }); return out; }
      if (key === 'sent') { const c = new Set(x.map(canon)); return [...x, ...y.filter(e => !c.has(canon(e)) && !(B && B.some(q => same(q, e))))]; } return x;
    }
    if (isO(x) && isO(y)) { const o = {}, B = obj(b); for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) { const v = mergeVal(B ? B[k] : undefined, x[k], y[k], k); if (v !== undefined) o[k] = v; } return o; }
    return x;
  }
  const wroteV = (b, v) => !same(b, v);
  /* ----- 노트 ----- 휴지통(tr)에 넣은 줄 모르고 다른 기기에서 글을 더 썼으면 살려 둔다. 제목을 둘 다 다르게 고쳤으면 이어 적는다 */
  function mergeNote(b, x, y) {
    const o = mergeVal(b || undefined, x, y), body = n => canon([n.title, n.en, n.vs]);
    if (!!x.tr !== !!y.tr) { const live = x.tr ? y : x, dead = x.tr ? x : y; if (b && !b.tr && body(live) !== body(b)) delete o.tr; else if (!b) delete o.tr; else if (b.tr && !live.tr) delete o.tr; else o.tr = dead.tr; }
    for (const k of ['title', 'en']) { const p = str(x[k]).trim(), q = str(y[k]).trim(), z = b ? str(b[k]).trim() : ''; if (p && q && p !== q && p !== z && q !== z && !p.includes(q)) o[k] = q.includes(p) ? y[k] : p + ' / ' + q; }
    if (str(x.up) && str(y.up)) o.up = x.up > y.up ? x.up : y.up; return o;
  }
  const kindD = id => id[0], isDoc = x => obj(x) && /^[nxay]_[\w-]{1,60}$/.test(str(x.id)) && (x.del ? true : !!obj(x.d));
  // 낱말 원문은 설정에 싣지 않는다. 숫자 모양 키도 일반 필드와 구분한다.
  const sgKey = word => 'k' + hash(word);
  const sgWeight = (cell,day) => Array.isArray(cell)?cell[0]*Math.pow(.5,Math.max(0,day-cell[1])/60):0;
  function sgLimit(sg,day) {
    sg.r=sg.r.filter(([d])=>day-d<=30).slice(-200);
    const rank=Object.entries(sg.w).map(([w,m])=>[w,Math.max(...Object.values(m).map(c=>Math.abs(sgWeight(c,day))))]).sort((a,b)=>b[1]-a[1]);
    while (rank.length>1500) delete sg.w[rank.pop()[0]];
    while (bytes(JSON.stringify(sg))>65536) {
      if (rank.length) { for(let i=0;i<20&&rank.length;i++) delete sg.w[rank.pop()[0]]; }
      else if (sg.r.length) sg.r.splice(0,20);
      else if (Object.keys(sg.t).length) delete sg.t[Object.keys(sg.t)[0]];
      else break;
    }
  }

  // 공통 기록을 한 번만 센다. 거절은 같은 날 같은 선택도 여러 번 생길 수 있다.
  function mergeSg(b,x,y) {
    if (!x || same(x,b)) return y || x;
    if (!y || same(y,b) || same(x,y)) return x;
    // 기기 캐시가 비어도 계정이 이미 받아 둔 이전분은 다시 더하지 않는다.
    if (x.stamp?.startsWith('i') && y.migrated?.includes(x.stamp.slice(1))) return y;
    if (y.stamp?.startsWith('i') && x.migrated?.includes(y.stamp.slice(1))) return x;
    const keys=(a,c)=>new Set([...Object.keys(a),...Object.keys(c)]);
    const out={v:2,g:{},w:{},r:[],t:mergeVal(b?.t,x.t,y.t),
      stamp:'m'+hash(canon([x.stamp,y.stamp])), migrated:[...new Set([...(x.migrated||[]),...(y.migrated||[])])]};
    for (const k of keys(x.g,y.g)) {
      out.g[k]=[0,1].map(i=>(x.g[k]?.[i]||0)+(y.g[k]?.[i]||0)-(b?.g[k]?.[i]||0));
    }
    let day=0;
    for (const k of keys(x.w,y.w)) {
      const a=x.w[k]||{}, c=y.w[k]||{}, m=out.w[k]={};
      for (const id of keys(a,c)) {
        const u=a[id], v=c[id], z=b?.w[k]?.[id];
        // 용량 제한으로 한쪽에서 빠진 낱말은 감점으로 세지 않는다.
        const d=Math.max(u?.[1]||0,v?.[1]||0,z?.[1]||0);
        day=Math.max(day,d);
        const n=sgWeight(u,d)+sgWeight(v,d)-(u&&v?sgWeight(z,d):0);
        m[id]=[Math.max(-3,Math.min(6,n)),d];
      }
    }
    const common=new Map();
    for (const row of b?.r||[]) {
      const k=canon(row);
      common.set(k,(common.get(k)||0)+1);
    }
    out.r=x.r.slice();
    for (const row of y.r) {
      const k=canon(row);
      if (common.get(k)) common.set(k,common.get(k)-1);
      else out.r.push(row);
    }
    out.r.sort((a,c)=>a[0]-c[0]);
    sgLimit(out,Math.max(day,out.r.at(-1)?.[0]||0));
    return out;
  }
  function importSg(current,old,dev,day) {
    if (!old || old.v!==1 || !obj(old.w) || !obj(old.g) || !obj(old.t) || !Array.isArray(old.r)) return current;
    const mark=hash(dev+'|'+canon(old));
    if (current?.migrated?.includes(mark)) return current;
    const fresh={v:2,g:old.g,w:Object.fromEntries(Object.entries(old.w).map(([k,v])=>[sgKey(k),v])),
      r:old.r.slice(),t:{...old.t},stamp:'i'+mark,migrated:[mark]};
    const result=mergeSg(null,current,fresh);
    sgLimit(result,day);
    return result;
  }
  function merge3(b, x, y) {
    if (!x) return y || null; if (!y) return x; if (same(x, y) || b && same(b, y)) return x; if (b && same(b, x)) return y;
    if (x.del || y.del) { if (x.del && y.del) return x; const live = x.del ? y : x; return b && !b.del && !same(b.d, live.d) || b && b.del ? live : {id:x.id, del:1}; }
    if (x.id==='x_prefs' && (x.d.sg || y.d.sg)) {
      const {sg:a,...left}=x.d, {sg:c,...right}=y.d;
      const d=mergeVal(b?.d,left,right);
      return {id:x.id,d:{...d,sg:mergeSg(b?.d?.sg,a,c)}};
    }
    const f = kindD(x.id) === 'n' ? mergeNote : (p, q, r) => mergeVal(p || undefined, q, r); return {id:x.id, d:f(b && !b.del ? b.d : null, x.d, y.d)};
  }
  /* ----- 고친 이력 ----- 노트 하나에 30분에 한 번, 고치기 앞의 모습 그대로. 글이 많이 줄어들 때는 바로 */
  const lenOf = d => { let n = 0; const go = ls => (ls || []).forEach(l => { n += str(l.t).length; if (l.g && l.g.ls) go(l.g.ls); }); ((d && d.vs) || []).forEach(v => go(v.ls)); return n; };
  function histOf(prev, next, seen, now) { if (!prev || prev.del || prev.id[0] !== 'n' || same(prev, next)) return null; const a = lenOf(prev.d), z = next.del ? 0 : lenOf(next.d); if (!a) return null; if (now - (seen[prev.id] || 0) < HIST_MS && !(a - z > 15 && z < a * .7)) return null; seen[prev.id] = now; return prev.d; }
  // 이름 없는 옛 기록과 같은 밀리초에 여러 기기에서 쓴 기록을 함께 읽는다.
  function histRead(id, key, x) {
    const p = 'note_h_' + id + '_', m = key.startsWith(p) && /^(\d{1,15})(?:-([a-z0-9]+))?$/.exec(key.slice(p.length));
    if (!m || !x || x.nH !== 'n_' + id || typeof x.j !== 'string' || (x.name != null && typeof x.name !== 'string')) return null;
    try {
      const ms = +m[1], d = JSON.parse(x.j);
      if (!histShape(d, id)) return null;
      const at = new Date(ms - new Date(ms).getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
      const text = d.vs.flatMap(v => v.ls.map(l => l.t)).join(' ').trim() || d.title || '빈 노트';
      return {key, ms, at, name:x.name || '', why:x.why === 'restore' ? 'restore' : '', s:text.length > 60 ? text.slice(0, 59) + '…' : text, d};
    } catch (_) { return null; }
  }
  function histShape(d, id) {
    const ranges = a => a == null || Array.isArray(a) && a.every(r => Array.isArray(r) && r.length >= 3 &&
      Number.isInteger(r[0]) && r[0] >= 0 && Number.isInteger(r[1]) && r[1] >= r[0]);
    const cell = l => obj(l) && typeof l.t === 'string' && typeof l.m === 'string' && ranges(l.u) && ranges(l.d);
    const table = g => obj(g) && Array.isArray(g.r) && g.r.length && g.r.every(r => Array.isArray(r) && r.length && r.every(cell));
    const line = l => cell(l) && str(l.i) && (!l.x || ['hr','memo','p','q','e','cp'].includes(l.x) ||
      l.x === 'img' && obj(l.g) && str(l.g.p).trim() && (!l.g.ts || table(l.g.ts)) ||
      l.x === 'tb' && table(l.g) ||
      l.x === 'ai' && obj(l.g) && Array.isArray(l.g.ls) && l.g.ls.every(line));
    return obj(d) && d.id === id && !d.gh && typeof d.title === 'string' && Array.isArray(d.vs) && d.vs.length &&
      d.vs.every(v => obj(v) && Array.isArray(v.ls) && v.ls.length && v.ls.every(line));
  }
  // 복원은 30분 판정과 무관하다. 백업을 만들 수 없으면 바꿀 글도 내주지 않는다.
  function histRestore(current, row) {
    if (!current || !row || !histShape(current, current.id) || !histShape(row.d, current.id)) return null;
    const content = l => l.t.trim() || l.x === 'img' || l.x === 'tb' && l.g.r.some(r => r.some(c => c.t.trim())) ||
      l.x === 'ai' && (l.g.ls.some(content) || [l.g.v, l.g.u, l.g.q, l.g.id].some(x => str(x).trim()));
    if (!row.d.vs.some(v => v.ls.some(content))) return null;
    const backup = JSON.stringify(current);
    return bytes(backup) <= J_MAX ? {backup, next:row.d} : null;
  }
  // 한 노트씩 최신순. 이름 붙인 것과 최신 자동판, 최신 복원 전 백업은 각각 영구 보호한다. 이전 백업은 자동판으로 센다.
  // 최근 24시간은 모두, 30일까지 UTC 하루 하나, 1년까지 월요일 시작 주 하나. 더 오래된 것은 정리한다.
  function histDrops(rows, now) {
    const day = 86400000, buckets = new Set(), drops = [];
    const auto = rows.filter(x => x && x.name === '' && Number.isFinite(x.ms)).sort((a,b) => b.ms - a.ms || b.key.localeCompare(a.key));
    const backup = auto.find(x => x.why === 'restore');
    const latest = auto.find(x => x.why !== 'restore');
    for (const x of auto) {
      if (x === backup) continue;
      const age = now - x.ms;
      if (age < day) continue;
      const bucket = age < 30 * day ? 'd' + Math.floor(x.ms / day) : 'w' + Math.floor((x.ms / day + 3) / 7);
      if (x !== latest && (age >= 365 * day || buckets.has(bucket))) drops.push(x.key);
      buckets.add(bucket);
      if (drops.length === HIST_LIMIT) break;
    }
    return drops;
  }

  /* ----- 맞추기 (이 기기 ↔ 계정) -----
     docs 지금 모습 · base {rev, doc} 계정과 마지막으로 같았던 모습 · tries 답을 못 받은 보내기 {w, doc, s}. 답을 잃어도 실은 닿았는지 이름표(w)로 알아본다
     ⚠️ s = 보낼 때의 이 기기 글. 보내면서 다른 기기의 글과 합쳐졌으면(doc) 이 기기에는 그 글이 아직 없다. doc 을 바탕으로 견주면 그 글을 이 기기가 지운 것으로 읽는다 */
  function makeEngine(io) {   // io: {tx(id, fn), now(), changed(ids, from), wid()}
    const E = {docs:{}, base:{}, tries:{}, seen:{}, busy:false, err:'', gen:0, bad:{}}, wid = io.wid || (() => newId('w'));
    E.clear = () => { E.gen++; for (const o of [E.docs, E.base, E.tries, E.seen, E.bad]) for (const k of Object.keys(o)) delete o[k]; };
    E.rec = id => { const b = E.base[id], d = E.docs[id]; return {v:V, id, doc:d, rev:b ? b.rev : 0, base:b ? same(b.doc, d) ? 1 : b.doc : null, tr:E.tries[id] || null, hs:E.seen[id] || 0}; };
    E.load = r => { if (!obj(r) || !isDoc(r.doc) || r.id !== r.doc.id) return false; E.docs[r.id] = r.doc; if (r.base) { const d = r.base === 1 ? r.doc : r.base; if (isDoc(d)) E.base[r.id] = {rev:+r.rev || 0, doc:d}; } if (r.tr && isDoc(r.tr.doc)) E.tries[r.id] = r.tr; if (r.hs) E.seen[r.id] = r.hs; return true; };
    E.dirty = () => Object.keys(E.docs).filter(id => !E.base[id] || !same(E.base[id].doc, E.docs[id]));
    // was = 화면이 마지막으로 받아 간 모습: 그 사이에 들어온 다른 기기의 변경을 되돌리지 않게
    E.put = (doc, was) => { const c = E.docs[doc.id], n = c ? merge3(was || c, doc, c) : doc; if (c && same(c, n)) return c; delete E.bad[doc.id]; return E.docs[doc.id] = n; };
    const landed = (id, cur) => { const t = E.tries[id]; if (t && cur && (cur.w === t.w || (cur.ws || []).includes(t.w))) { E.base[id] = {rev:cur.rev, doc:t.doc}; return t.s || t.doc; } return null; };
    // 저장 답보다 실시간 알림이 먼저 올 수 있다. 전송 중인 학습 기준에도
    // 같은 변화를 반영해야 재시도와 저장 답에서 증가분을 두 번 더하지 않는다.
    let sendingSg;
    // 계정에서 온 모습 {rev, doc, w, ws}
    E.pull = (id, cur) => { const x = cur && cur.doc, b = E.base[id]; if (!isDoc(x) || x.id !== id || b && b.rev >= cur.rev) return false; const own = landed(id, cur), had = E.docs[id];
      let base=own || b?.doc || null;
      if (id==='x_prefs' && sendingSg?.gen===E.gen && x.d?.sg) {
        const p=sendingSg;
        if (!p.seen && (cur.w===p.w || cur.ws?.includes(p.w))) {
          base={id,d:{...base?.d,sg:p.sg}};
          p.seen=true;
        }
        p.sg=mergeSg(base?.d?.sg,p.sg,x.d.sg);
      }
      const n=merge3(base,had,x);
      E.base[id] = {rev:cur.rev, doc:x}; delete E.tries[id]; E.docs[id] = n; if (had && same(had, n)) return false; io.changed([id], 'remote'); return true; };
    E.push = async id => {
      let sent = E.docs[id]; const gen = E.gen; if (!sent) return; const w = wid(), seen = {}; let tried = null;
      const pending=id==='x_prefs' && sent.d?.sg ? (sendingSg={gen,w,sg:sent.d.sg}) : null;
      let r; try {
        r = await io.tx(id, cur => {   // 여러 번 불릴 수 있다
          if (pending && sent.d.sg!==pending.sg) sent={id,d:{...sent.d,sg:pending.sg}};
          const x = cur && isDoc(cur.doc) ? cur.doc : null, t = E.tries[id], own = t && cur && (cur.w === t.w || (cur.ws || []).includes(t.w)), b = own ? t.s || t.doc : E.base[id] ? E.base[id].doc : null, m = x ? merge3(b, sent, x) : sent, rev = cur ? cur.rev : 0; if (cur && !x) throw {code:'note/unreadable'};
          if (x && same(m, x)) return {rev, doc:x}; const j = JSON.stringify(m); if (bytes(j) > J_MAX) throw {code:'note/too-big'};
          Object.keys(seen).forEach(k => delete seen[k]); Object.assign(seen, E.seen); tried = m === sent ? {w, doc:m} : {w, doc:m, s:sent}; return {rev:rev + 1, doc:m, j, w, ws:[...((cur && cur.ws) || []), ...(cur && cur.w ? [cur.w] : [])].slice(-6), write:true, hist:histOf(x, m, seen, io.now())};
        });
      } catch (e) { if (E.gen === gen && tried && !pending?.seen && !/permission|too-big/.test(String(e && e.code))) {
          if (pending) tried.s={id,d:{...sent.d,sg:pending.sg}};
          E.tries[id] = tried;
        }
        throw e;
      } finally { if (pending && sendingSg===pending) sendingSg=null; }
      if (pending && sent.d.sg!==pending.sg) sent={id,d:{...sent.d,sg:pending.sg}};
      if (E.gen !== gen) return; Object.assign(E.seen, seen); delete E.tries[id]; const now = E.docs[id], b1 = E.base[id];
      if (b1 && b1.rev > r.rev) { const n = merge3(pending ? {...r.doc,d:{...r.doc.d,sg:b1.doc.d?.sg}} : r.doc, now, b1.doc); if (!same(now, n)) { E.docs[id] = n; io.changed([id], 'remote'); } return; }   // 그 사이에 더 새것을 받았다
      const n = merge3(sent, now, r.doc); E.base[id] = {rev:r.rev, doc:r.doc}; E.docs[id] = n; if (!same(now, n)) io.changed([id], 'remote'); else io.changed([id], 'sent');
    };
    E.pushAll = async () => {
      if (E.busy) { E.again = true; return; } E.busy = true; E.err = ''; const gen = E.gen;
      try { for (let k = 0; k < 5 && E.gen === gen; k++) { E.again = false; const l = E.dirty().filter(id => !E.bad[id]); if (!l.length) break; for (const id of l) { if (E.gen !== gen) return; try { await E.push(id); } catch (e) { if (e && /too-big|unreadable/.test(e.code)) { E.bad[id] = e.code; continue; } throw e; } } if (!E.again && !E.dirty().filter(id => !E.bad[id]).length) break; } }
      catch (e) { E.err = String((e && (e.code || e.message)) || 'err'); throw e; } finally { E.busy = false; }
    };
    // 같은 기기의 다른 창이 적어 둔 것과 합친다. last = 내가 마지막으로 읽거나 적은 사본
    E.join = (r, last) => { if (!obj(r) || !isDoc(r.doc)) return false; const id = r.id, had = E.docs[id], b = r.base ? r.base === 1 ? r.doc : r.base : null; if (b && (!E.base[id] || E.base[id].rev < r.rev)) E.base[id] = {rev:+r.rev, doc:b}; const n = merge3(last && isDoc(last.doc) ? last.doc : null, had, r.doc); if (had && same(had, n)) return false; E.docs[id] = n; io.changed([id], 'tab'); return true; };
    return E;
  }
  /* ----- 저장 상태 ----- 사실과 어긋난 말을 하지 않게 한 곳에서. st: wait 보내는 중 · ok 계정에 닿음 · off 인터넷 없음 · rules 계정이 받지 않음 · err 그 밖 */
  function makeSave() {
    const s = {}; s.reset = () => Object.assign(s, {st:'wait', db:false, loc:false, pend:false, n:0}); s.reset();
    s.edit = () => { s.n++; s.loc = s.pend = true; }; s.here = n => { if (n === s.n) s.loc = false; s.db = false; }; s.fail = () => { s.db = true; }; s.set = st => { s.st = st; if (st === 'ok') s.pend = false; };
    // fail 이 기기에도 못 적음 · busy 적는 중 · up 이 기기에는 적었고 계정에 보내는 중 · ok 모두 닿음 · local/off/err 이 기기에만
    s.look = () => s.db ? 'fail' : s.st === 'rules' ? 'local' : s.st === 'off' ? 'off' : s.st === 'err' ? 'err' : s.loc ? 'busy' : s.pend || s.st === 'wait' ? 'up' : 'ok'; return s;
  }
  /* ----- 옛 판이 다룰 수 없는 노트 ----- 12/27 의 판은 표를 빈 줄로 보아 지우거나 글을 섞을 수 있다. 표가 든 노트는 옛 판이 못 읽는 꼴(j 빔, jn 에 내용)로 적는다
     옛 판은 읽지 못하는 것을 고치지도 덮지도 않는다(note/unreadable). 그 기기에서 쓴 글은 그 기기에 남아 있다가 새 판을 열면 합쳐진다 */
  const newOnly = j => j.includes('"x":"tb"'), wrap = j => newOnly(j) ? {j:'', jn:j} : {j}, unwrap = x => (x && (x.jn || x.j)) || '';
  // 회의록 앱에도 있는 노트는 문서 겉에 mt 를 단다: 회의록 앱이 그것만 골라 듣는다(노트를 모두 읽지 않게)
  const link = doc => doc && !doc.del && doc.d && (doc.d.mt || doc.d.mo) ? {mt:1} : {};
  return {sgKey, sgLimit, sgWeight, importSg, V, wrap, unwrap, link, J_MAX, HIST_MS, HIST_LIMIT, canon, same, bytes, newId, pick3, mergeVal, mergeLines, mergeLine, mergeNote, merge3, histOf, histRead, histRestore, histDrops, lenOf, isDoc, makeEngine, makeSave};
})();
if (typeof module !== 'undefined') module.exports = NC;
