/* ---------- PlaudHub 초안을 읽기 좋게 나누기 (HB 27-0102 "보기 편하게 잘 나눠주면 좋겠어. 제목 1~5라던지") ----------
   초안의 짜임(지침의 번호 항목 · ①~⑧ · 소제목 · 글머리)을 보고 제목 1 ~ 5 와 글머리로 바꾼다. 받을 때만 쓴다(acct.js 의 noteInTake). 붙여 넣기와 쓰는 글은 tidyPaste 그대로.
   · 낱말은 하나도 보태거나 빼거나 차례를 바꾸지 않는다. 사라지는 것은 기호뿐: # ** - [ ] 와, 제목과 글을 가르던 ' - ' ' — ' ':' (그 자리에서 줄이 나뉜다)
   · 단계는 겹친 깊이대로: 가장 큰 # 제목이나 맨 바깥 번호 = 제목 1, 그 안의 번호와 소제목 = 한 단계씩 아래
   · 번호가 붙었다고 다 제목은 아니다: 차례로 이어지고, 이름처럼 짧고, 딸린 글이 있을 때만. 아니면 번호 달린 글 그대로 */
const PHNO = [                                             // [모양, 줄 앞의 번호와 나머지, 번호의 값]
  ['o', /^([①-⑳])(\s*)(.*)$/, m => m.charCodeAt(0) - 0x245f],
  ['(', /^(\(\d{1,2}\))(\s*)(.*)$/, m => parseInt(m.slice(1), 10)],
  ['.', /^(\d{1,2}\.)(\s*)(?!\d)(.*)$/, m => parseInt(m, 10)],
  [')', /^(\d{1,2}\))(\s*)(.*)$/, m => parseInt(m, 10)],
  ['k', /^([가나다라마바사아자차카타파하][.)])(\s+)(.*)$/, m => '가나다라마바사아자차카타파하'.indexOf(m[0]) + 1],
  [' ', /^(\d{1,2})(\s+)(.*)$/, m => +m]];
const PHLB = /^(기본 정보|정보 성격)\s*[:：]/, PHFL = /확인|대조|제안|언급 없음/;   // PHFL: [확인 필요] 같은 표시는 소제목이 아니다
// 제목과 글을 가르는 자리: 이름이 34자 안이고 뒤에 글이 있을 때만. 시각(10:30)과 장절(3:16)은 콜론 뒤에 빈칸이 없어 걸리지 않는다
function phSep(t) { const m = t.match(/^(.{1,34}?)(?:\s*[:：](?=\s)|\s+[-–—](?=\s))\s*(\S.*)$/); return m ? [m[1].trim(), m[2]] : [t.trim(), '']; }
const phNm = t => { const [a, b] = phSep(t); return !!b || a.length < 41 && !/[.!?。]$/.test(a); };   // 이름처럼 생겼나
// 줄마다 무엇인지: '' 빈 줄 · hr · tb 표 · # 제목 · - 글머리 · t 글(번호가 있으면 st · no · mark · rest). d = 들여쓴 칸
function phRows(src) {
  const T = /^\s*\|.*\|\s*$/, o = [];
  for (let i = 0; i < src.length; i++) {
    if (T.test(src[i]) && T.test(src[i + 1] || '')) {
      let j = i; while (j < src.length && T.test(src[j])) j++;
      const g = ttSegs(src.slice(i, j).join('\n'), ''); if (g && g.length === 1 && g[0].tb) { o.push({k:'tb', g:g[0].tb}); i = j - 1; continue; }
    }
    const raw = src[i].replace(/\u00a0/g, ' ').replace(/\t/g, '    '), s = raw.trim(), d = raw.length - raw.trimStart().length; let m;
    if (!s) o.push({k:''});
    else if (/^([-*_]\s*){3,}$/.test(s)) o.push({k:'hr'});
    else if ((m = s.match(/^(#{1,6})\s+(.*?)\s*#*$/))) o.push({k:'#', h:m[1].length, s:m[2]});
    else if ((m = s.match(/^(?:[-*+◦▪·](?=\s)|•)\s*(.*)$/))) { const c = m[1].match(/^\[([ xX])\]\s+(.*)$/); o.push({k:'-', s:c ? c[2] : m[1], c:c ? c[1] === ' ' ? 1 : 2 : 0, d}); }
    else {
      const r = {k:'t', s:s.replace(/^>\s?/, ''), d, bold:/^\*\*[^*]+\*\*\s*[:：]?$/.test(s)}, p = s.replace(/^\*\*(.+?)\*\*/, '$1');
      for (const [st, re, no] of PHNO) if ((m = p.match(re)) && m[3].trim()) { Object.assign(r, {st, no:no(m[1]), mark:m[1] + (m[2] ? ' ' : ''), rest:m[3].trim()}); break; }
      o.push(r);
    }
  }
  // # 제목의 단계: 가장 큰 것을 제목 1 로 당긴다('## 1. …' 으로 시작하는 초안도 제목 1 부터). 맨 앞에 홀로 선 가장 큰 제목은 글 전체의 이름이라 '제목'(목차에 안 들어감)
  const H = o.filter(r => r.k === '#'), top = Math.min(...H.map(r => r.h)), f = o.find(r => r.k), one = f && f.k === '#' && f.h === top && H.filter(r => r.h === top).length === 1 && (H.length > 1 || o.some(r => r.st)) ? f : null, lo = Math.min(...H.filter(r => r !== one).map(r => r.h));
  H.forEach(r => { r.h = r === one ? 't' : Math.min(5, r.h - lo + 1); });
  return o;
}
// 번호의 줄을 목록으로 묶고(r.L), 제목으로 삼을 목록을 고른다(L.ok). 같은 모양 · 같은 들여쓰기에서 차례가 이어지면 한 목록, 1 이 새로 나오면 앞 항목에 딸린 목록
function phLists(rows) {
  const all = []; let open = [];
  rows.forEach((r, i) => {
    if (r.k === '#' || r.k === 'hr') { open = []; return; } if (!r.st) return;
    const gap = i > 0 && !rows[i - 1].k, like = open.filter(L => L.st === r.st && Math.abs(L.d - r.d) < 2), next = like.filter(L => r.no === L.no + 1);
    let L = next.length > 1 && gap && !next[next.length - 1].gap ? next[0] : next[next.length - 1];   // 안팎이 모두 다음 번호를 기다리면: 빈 줄 뒤는 바깥, 아니면 안쪽
    if (!L) L = like.find(L => r.no > L.no && r.no - L.no < 10);                                       // 해당 없는 항목을 뺀 초안은 번호를 건너뛴다
    if (L) { open.length = open.indexOf(L) + 1; if (gap) L.gap = 1; }
    else if (r.no === 1 || r.st === 'o' && !like.length) { const up = open[open.length - 1]; L = {st:r.st, d:r.d, it:[], up:up || null, at:up ? up.it.length - 1 : 0}; open.push(L); all.push(L); }
    else return;
    L.no = r.no; L.it.push(i); r.L = L;
  });
  const stop = (L, k) => { let e = k + 1 < L.it.length ? L.it[k + 1] : rows.length; for (let U = L; U.up; U = U.up) { const n = U.up.it[U.at + 1]; if (n !== undefined) e = Math.min(e, n); } for (let j = L.it[k] + 1; j < e; j++) if (rows[j].k === '#' || rows[j].k === 'hr') return j; return e; };
  all.forEach(L => {
    const n = L.it.length, nm = L.it.filter(i => phNm(rows[i].rest)).length, side = L.it.map(i => !!phSep(rows[i].rest)[1]), own = L.it.map((i, k) => rows.slice(i + 1, stop(L, k)).some(x => x.k));
    const fed = L.up ? own.filter(Boolean).length : own.filter((x, k) => x || side[k]).length;   // 안쪽 목록은 아래에 글이 따로 딸려 있어야 제목. '1) 예배: 10시' 같은 한 줄짜리는 글로 둔다
    L.ok = n > 1 && nm >= n * .6 && fed >= n * .5 && (!L.up || L.up.ok);
    L.h = L.up && L.up.ok ? L.up.h + 1 : 1; if (L.st === ' ') L.it.forEach((i, k) => { if (!own[k] && !side[k]) rows[i].L = null; });   // 점 없는 번호('3 명이 온다')는 글이 딸린 것만
  });
  return all;
}
function phLines(md) {
  const rows = phRows(String(md || '').replace(/\r/g, '').split('\n')), any = phLists(rows).some(L => L.ok), o = [], last = () => o[o.length - 1];
  let hash = 0, sec = 0, seg = null, gap = false;   // hash: 지금 # 제목의 단계 · sec: 지금 번호 제목까지의 단계 · seg: 이 제목 아래 글의 들여쓰기 {d, u}
  const isH = r => r.k === '#' || r.k === 'hr' || !!(r.L && r.L.ok), after = i => rows.slice(i + 1).find(r => r.k);
  const head = (t, h) => { o.push(ln(inl(t)[0].trim(), undefined, {h:h === 't' ? h : Math.min(5, h)})); seg = null; gap = false; };
  const line = (t, i, d, x = {}) => {
    if (!seg) { const ds = []; for (let j = i; j < rows.length && (j === i || !isH(rows[j])); j++) if (rows[j].d !== undefined && !(j === i && isH(rows[j]))) ds.push(rows[j].d); const a = ds.length ? Math.min(...ds) : 0, u = ds.map(y => y - a).filter(y => y > 1); seg = {d:a, u:u.length ? Math.min(4, ...u) : 2}; }
    const p = last(); if (gap && p && !p.h && !(p.b && x.b)) o.push(ln('')); gap = false;
    const [s, m] = inl(t); o.push(ln(s, m, {lv:Math.max(0, Math.min(MAXD, Math.round((d - seg.d) / seg.u))), ...x, ...(!x.b && /^\s*(<[^<>]{1,40}>|\[[^[\]]{1,30}\])\s*$/.test(s) ? {h:-1} : {})}));
  };
  rows.forEach((r, i) => {
    if (!r.k) { gap = true; return; }
    if (r.k === 'hr') { if (o.length && !atom(last())) o.push(hrLn()); sec = hash; seg = null; gap = false; return; }
    if (r.k === 'tb') { o.push(ln('', '', {x:'tb', g:r.g})); gap = false; return; }
    if (r.k === '#') { hash = sec = r.h === 't' ? 0 : r.h; head(r.s, r.h); return; }
    if (r.k === '-') { line(r.s, i, r.d, {b:r.c ? 4 : 1, ...(r.c === 2 ? {q:'1'} : {})}); return; }
    const [a, b] = phSep(r.rest || '');
    if (r.L && r.L.ok && (b || a.length < 61)) { sec = hash + r.L.h; head(r.mark + a, sec); if (b) line(b, i, 0); return; }
    const t = r.s.replace(/\*\*/g, ''), flat = !r.d || seg && r.d <= seg.d, n = after(i); let m;
    if (any && flat && PHLB.test(t)) { const [x, y] = phSep(t); sec = hash + 1; head(x, sec); if (y) line(y, i, 0); return; }
    // 소제목: 줄 전체가 굵거나 · [묶음] 이거나 · '이름:' 만 선 줄. 아래에 글이 딸려 있어야 한다
    if (flat && !r.st && n && !isH(n)) {
      if (r.bold && t.length < 46) { head(t.replace(/\s*[:：]$/, ''), sec + 1); return; }
      if ((m = t.match(/^\[([^[\]]{1,24})\]$/)) && !PHFL.test(m[1])) { head(t, sec + 1); return; }
      if ((m = t.match(/^([^:：.!?]{1,24})[:：]$/)) && !(n.k === 't' && /[:：]$/.test(n.s))) { head(m[1], sec + 1); return; }
    }
    line(r.s, i, r.d);
  });
  return o.length ? o : plainLines(String(md || ''));
}
