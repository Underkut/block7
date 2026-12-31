/* ---------- 제목을 비운 노트의 이름 ----------
   HB 12/29 04:17 "노트 제목을 공란으로 비워두었을 때, 새 노트, 새 메모 말고 '노트북 이름 + YY-MMDD-n'을 기본형식으로 하고, 이런식으로 커스터마이즈 할 수 있도록 설정창에"
   · 제목 칸(n.title)은 비운 채로 두고, 보여 줄 때만 이 이름을 만든다: 형식을 바꾸면 모두 함께 바뀌고, 전에 쓴 제목은 건드리지 않는다
   · S.nnf = [[종류, 값]]: b 노트북 이름(없으면 종류) · d 날짜(모양) · n 번호 · f 첫 줄 · t 글자. 비는 칸은 그 앞의 글자와 함께 빠진다
   · 번호는 같은 날 같은 노트북에서 몇째인지. 새 노트는 만들 때 n.tn = '노트북|날짜|번호' 로 적어 두어, 앞의 노트를 지우거나 제목을 붙여도 밀리지 않는다. 전부터 있던 노트는 만든 차례대로 남는 번호를 쓴다
   · 예배 노트(n.day)와 원어 노트, 빠른 메모는 저마다의 이름이 있어 그대로다 */
const NND = () => [['b'], ['t', ' '], ['d', 'ymd'], ['t', '-'], ['n']], NNP = () => [NND(), [['d', 'ymd'], ['t', '-'], ['n'], ['t', ' '], ['b']], [['b'], ['t', ' '], ['f']], [['f']]];
const NNN = {b:'노트북 이름', d:'날짜', n:'번호', f:'첫 줄'}, NNDF = {ymd:d => d.slice(2, 4) + '-' + d.slice(5, 7) + d.slice(8), md4:d => d.slice(5, 7) + d.slice(8), full:d => d, md:d => `${+d.slice(5, 7)}/${+d.slice(8)}`, ko:d => `${+d.slice(5, 7)}월 ${+d.slice(8)}일`, kow:d => `${+d.slice(5, 7)}월 ${+d.slice(8)}일 ${'일월화수목금토'[dt(d).getDay()]}`};
if (!Array.isArray(S.nnf)) S.nnf = NND(); XK.push('nnf'); XR.push(() => { S.nnf = NND(); });
const nnOk = f => Array.isArray(f) && f.some(x => NNN[x[0]]) ? f : NND(), nnHas = k => nnOk(S.nnf).some(x => x[0] === k), nnOn = n => n.k !== 'dic' && !n.day && !(n.title || '').trim(), nnKey = n => (nbOf(n) ? n.nb : '') + '|' + n.date, nnNo = n => { const s = n.tn || '', k = nnKey(n) + '|'; return s.startsWith(k) ? +s.slice(k.length) || 0 : 0; };
// 이름에 쓸 번호. 한 번 그리는 동안에는 한 번만 센다
let nnM = null; function nnMap(no) {
  if (nnM && !no) return nnM; const m = new Map(), g = new Map(), top = new Map(); [...S.notes].sort((a, b) => a.id < b.id ? -1 : 1).forEach(n => { if (n.id === no) return; const k = nnNo(n), on = nnOn(n) && !isGhost(n); if (!k && !on) return; const q = nnKey(n), o = g.get(q) || {u:new Set(), l:[]}; g.set(q, o); if (k && !o.u.has(k)) { o.u.add(k); m.set(n.id, k); } else if (on) o.l.push(n); });
  g.forEach((o, q) => { let k = 1; o.l.forEach(n => { while (o.u.has(k)) k++; o.u.add(k); m.set(n.id, k); }); top.set(q, Math.max(0, ...o.u)); }); m.top = top; if (no) return m; nnM = m; Promise.resolve().then(() => { nnM = null; }); return m;
}
const nnNum = n => { const m = nnMap(); return m.get(n.id) || nnNo(n) || (m.top.get(nnKey(n)) || 0) + 1; };
// 새 노트를 넣은 바로 뒤나 노트북을 옮긴 뒤에: 번호를 적어 둔다
function nnSet(...ns) { ns.forEach(n => { if (!n || !nnOn(n)) return; if (!nnNo(n)) { const q = nnKey(n); n.tn = q + '|' + ((nnMap(n.id).top.get(q) || 0) + 1); nnM = null; } n.title = autoName(n); }); }
// 칸들을 잇는다. 비는 칸은 앞의 글자까지 함께 빠진다
function nnJoin(f, v) { let o = '', w = '', on = 0, last = 1; nnOk(f).forEach(([k, a]) => { if (k === 't') { w += a || ''; return; } const x = k === 'd' ? (NNDF[a] || NNDF.ymd)(v.d) : String(v[k] || ''); if (!x) { last = 0; w = ''; return; } if (on || last) o += w; o += x; w = ''; on = 1; last = 1; }); return (last ? o + w : o).trim(); }
function autoName(n) { const v = {b:nbOf(n) ? nbOf(n).n : kindOf(n).n, d:n.date, n:nnHas('n') && nnNum(n) > 1 ? nnNum(n) : 0, f:nnHas('f') ? firstT(n) : ''}; return nnJoin(S.nnf, v) || nnJoin(NND(), {...v, n:nnNum(n)}); }
// 이름만으로는 무슨 글인지 모르니 목록에는 첫 줄을 함께
const nnSub = n => nnOn(n) && !nnHas('f') ? firstT(n) : '';

/* 설정 > 제목을 비운 노트 */
const nnEx = f => { const n = nt(), b = n.k !== 'dic' && nbOf(n) || S.nbs.find(b => !b.f && b.k !== 'dic' && !isArc(b)) || {n:'노트북'}; return nnJoin(f, {b:b.n, d:TODAY, n:1, f:'첫 줄에 쓴 글'}); }, nnT = a => a === ' ' ? '빈칸' : a;
SH.nnf = o => { const f = nnOk(S.nnf), J = JSON.stringify; return ['제목을 비운 노트', `<div class="nnx"><b>${esc(nnEx(f))}</b></div><div class="vch nnc">${f.map(([k, a], i) => o.ed === i ? `<input class="vni" id="nni" value="${esc(k === 't' ? a : '')}" maxlength="12" autocomplete="off" enterkeyhint="done" aria-label="넣을 글자">` : `<button class="${k === 't' ? 'nnt' : ''}" data-act="nnC" data-i="${i}" aria-label="${esc(k === 't' ? '글자 ' + nnT(a) : NNN[k])}">${k === 't' ? esc(nnT(a)) : NNN[k]}</button>`).join('')}<button class="nnp" data-act="nnAdd" aria-label="더하기">${I('plus', 's')}</button></div><div class="lbl">누르면 모양과 차례를 바꾸거나 빼요. 번호는 그날 그 노트북에서 몇째인지예요</div><div class="lbl">자주 쓰는 모양</div>${NNP().map((p, i) => `<button class="opt nnr" data-act="nnPr" data-v="${i}" aria-pressed="${J(p) === J(f)}"><span>${esc(nnEx(p))}</span>${J(p) === J(f) ? I('check', 's') : ''}</button>`).join('')}<div class="lbl">직접 쓰신 제목은 바뀌지 않아요. 제목을 비운 노트만 이 이름으로 보여요</div>`]; };
function nnPut(f) { S.nnf = f; nnM = null; if (S.sheet) delete S.sheet.ed; drawSheet(); drawList(); if (!S.edit) renderDoc(); dkSoon(); save(); }
function nnDone() { const o = S.sheet, i = $('nni'); if (!o || o.k !== 'nnf' || o.ed === undefined || !i) return; const f = nnOk(S.nnf).slice(), t = i.value, k = o.ed; if (t) f[k] = ['t', t]; else f.splice(k, 1); nnPut(f); }
// 칸을 빼면 그 앞의 글자도(맨 앞이면 뒤의 글자) 함께 뺀다
const nnCut = (f, i) => f.filter((x, j) => j !== i && !(f[i][0] !== 't' && x[0] === 't' && j === (i ? i - 1 : 1)));
const nnEdit = i => { S.sheet.ed = i; drawSheet(); const e = $('nni'); if (e) { e.focus(); e.select(); } };
Object.assign(ACT, {
  nnfO() { if (S.edit) endEdit(); sheet({k:'nnf'}); }, nnPr(e) { nnPut(NNP()[+e.dataset.v]); },
  nnC(e) { const i = +e.dataset.i, r = e.getBoundingClientRect(); nnDone(); const f = nnOk(S.nnf), [k, a] = f[i] || []; if (!k) return; const set = x => () => { const g = f.slice(); g[i] = x; nnPut(g); }, mv = d => () => { const g = f.slice(), [x] = g.splice(i, 1); g.splice(i + d, 0, x); nnPut(g); }, on = c => c ? 'on' : '', one = k !== 't' && f.filter(x => NNN[x[0]]).length < 2;
    menu([...(k === 'd' ? Object.keys(NNDF).map(q => ['cal', NNDF[q](TODAY), set(['d', q]), '', on(q === a)]) : k === 't' ? [' ', '-', '·', '_'].map(q => ['pen', nnT(q), set(['t', q]), '', on(q === a)]) : []), k === 't' && ['pen', '직접 쓰기', () => nnEdit(i)], /[dt]/.test(k) && '-', i > 0 && ['back', '앞으로', mv(-1)], i < f.length - 1 && ['right', '뒤로', mv(1)], !one && ['trash', '빼기', () => nnPut(nnCut(f, i)), '', 'dng']], r); },
  nnAdd(e) { const r = e.getBoundingClientRect(); nnDone(); const f = nnOk(S.nnf), add = x => () => nnPut([...f, ...(x[0] !== 't' && f.length && f[f.length - 1][0] !== 't' ? [['t', ' ']] : []), x]); menu([...Object.keys(NNN).filter(k => !f.some(x => x[0] === k)).map(k => ['plus', NNN[k], add(k === 'd' ? ['d', 'ymd'] : [k])]), ['pen', '글자', () => { S.nnf = [...f, ['t', '']]; nnEdit(f.length); }]], r); }
});
document.addEventListener('focusout', e => { if (e.target.id === 'nni') setTimeout(nnDone, 0); }); document.addEventListener('keydown', e => { if (e.target.id === 'nni' && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); nnDone(); } });
{ const f = SH.set; SH.set = o => { const r = f(o); r[1] = r[1].replace('<button class="opt" data-act="kinds"', `<button class="opt" data-act="nnfO"><span>제목을 비운 노트<small>${esc(nnEx(S.nnf))}</small></span>${I('right', 's')}</button><button class="opt" data-act="kinds"`); return r; }; }
