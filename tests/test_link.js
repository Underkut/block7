// 노트앱 ↔ 회의록 앱 — 회의록 1건 = 노트 1개(note/src/mconv.js 의 MT)와 두 앱이 함께 쓰는 저장 규칙(engine.js 의 NC). 이름 · 글은 모두 지어낸 것
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), J = JSON.stringify, cp = x => JSON.parse(J(x));
const MT = require('../note/src/mconv.js'), NC = require('../note/src/engine.js'), HTML = rd('meet/index.html'), block = id => { const i = HTML.indexOf(`<script id="${id}">\n`) + id.length + 15; return HTML.slice(i, HTML.indexOf('</script>', i)); };
const MC = new Function(block('meet-core') + ';return MC;')(), APP = HTML.slice(HTML.indexOf('<script id="meet-core">'));
let ok = 0, no = 0; const t = (n, c, x) => { if (c) { ok++; return; } no++; if (no < 12) console.log('  ✗', n, x === undefined ? '' : J(x).slice(0, 700)); }, eq = (n, a, b, x) => t(n, J(a) === J(b), J(a) === J(b) ? 0 : [a, b, x]);

/* ① 한 파일을 두 앱이: 회의록 앱에 든 덩어리가 note/src 와 같은가 */
t('① meet 의 note-core = note/src (./tools/build-meet-nl.sh)', block('note-core') === rd('note/src/engine.js') + rd('note/src/mconv.js'));

/* ② 노트 → 회의 → 노트: 아무렇게나 만든 노트와 아무렇게나 고친 회의로. 고치지 않은 줄은 글자 · 색 · 서식이 하나도 바뀌지 않는다 */
let s = 7; const R = n => { s = s * 1103515245 + 12345 & 0x7fffffff; return (s >> 8) % n; }, pick = a => a[R(a.length)];
const W = ['꽃장식', '주차 안내', '명단 받기', '- 줄표 글', '1. 번호 글', '• 점 글', '  앞 빈칸', '뒤 빈칸  ', '☐ 네모', '>> 전화함', '@한나 부탁', '음향 =소망', '3 + 4 = 7', 'a', '긴 줄 하나를 적어 둔다 두 번째 토막까지', '⟦표 2×2⟧ 글자'];
const attr = () => R(3) ? {c:0, z:0, b:0, i:0} : {c:R(10), z:pick([0, 0, 0, 80, 135, 163]), b:R(2), i:R(2), ...(R(3) ? {} : {n:pick([1, 2, 3, 24, 65, 64 * 5 + 4])}), ...(R(5) ? {} : {u:'https://example.com/a'})};
let id = 0; const line = () => { const x = R(26), l = {i:'l' + (++id), lv:R(4) ? 0 : R(9), b:R(3) ? 0 : R(6), q:'', t:'', k:[]}; if (l.b === 4) l.q = pick(['', '1', 's', 'l']); if (l.b === 3) l.q = '16'; if (x < 5) return l; if (x === 5) return {i:l.i, lv:0, b:0, q:'', t:'', k:[], x:'hr'}; if (x === 6) return {i:l.i, lv:0, b:0, q:'', t:'', k:[], x:'tb', g:{r:[[1, 2], [3, 4]]}}; if (x === 7) return {i:l.i, lv:0, b:0, q:'', t:'', k:[], x:pick(['img', 'ai']), g:{p:'p1'}};
  l.t = pick(W); const a = []; for (let n = l.t.length; n > 0;) { const k = 1 + R(n), y = attr(); for (let j = 0; j < k; j++) a.push(y); n -= k; } l.k = MT.pack(a); if (x < 12) { l.h = 1 + R(5); l.b = 0; l.lv = 0; } else if (x === 12) l.x = pick(['q', 'p', 'e', 'memo']); else if (x === 13) l.h = 't'; if (x === 14) l.al = 'c'; return l; };
const doc = () => ({id:'n', title:'제목', ls:Array.from({length:1 + R(26)}, line), mi:{}}), shape = d => { const m = MT.toMeet(d).m; return m.cards.map(c => [c.id, MT.strip(c.f || ''), c.up, c.text, c.tm, c.tf, c.note, c.nm, c.nf]); };
for (let n = 0; n < 160; n++) {
  const d = doc(), a = MT.toMeet(d).m; a.cards.forEach(c => { if (c.text.length !== c.tm.length || c.note.length !== c.nm.length || c.text.length !== c.tf.length) eq('길이', 1, 2, c); });
  let e = MT.fromMeet(d, a); eq('그대로 돌아옴', e.ls, d.ls, a.cards.map(c => [c.id, c.f, c.up, c.text, c.note])); eq('두 번째 모습', shape(e), shape(d));
  // 회의에서 아무렇게나 고치기
  for (let r = 0; r < 4; r++) {
    const m = JSON.parse(J(MT.toMeet(e).m)), cs = m.cards.filter(c => c.t === 'item'), was = e; if (!cs.length && R(2)) break; const k = R(9), c = cs.length ? pick(cs) : null; let who = c && c.id;
    const putL = (f, K, F, g) => { const L = c[f].split('\n'), i = R(L.length); let s0 = L.slice(0, i).join('\n').length + (i ? 1 : 0); g(L, i, s0); };
    if (!c || k === 0) { m.cards.push({id:who = 'c' + n + r, t:'item', f:c && R(2) ? c.f : '새 분야', up:'', text:'새 안건' + (R(2) ? '\n• 줄' : ''), tm:'', note:R(2) ? '적은 줄\n둘째 줄' : '', nm:'', g:'prep'}); }
    else if (k === 1) { c.text = c.text.split('\n').map((x, i) => i ? x : x + ' 고침').join('\n'); const q = c.text.split('\n')[0].length - 3; c.tm = c.tm.slice(0, q) + '...' + c.tm.slice(q); c.tf = c.tf.slice(0, q) + '...' + c.tf.slice(q); }
    else if (k === 2) { c.note += (c.note ? '\n' : '') + '☐ 더 쓴 줄'; c.nm = c.nm.padEnd(c.note.length, '.'); c.nf = c.nf.padEnd(c.note.length, '.'); }
    else if (k === 3) { const p = c.note.length; if (p) { c.nm = [...c.nm].map((x, i) => c.note[i] === '\n' ? '.' : 'd').join(''); } }
    else if (k === 4) { const f = pick(cs).f, go = x => { x.f = f; cs.filter(y => y.up === x.id).forEach(go); }; go(c); c.up = ''; m.cards.splice(m.cards.indexOf(c), 1); m.cards.push(c); }
    else if (k === 5) { const p = pick(cs), un = x => { while (x) { if (x === c) return true; x = cs.find(y => y.id === x.up); } return false; }; if (!un(p)) { const go = x => { x.f = p.f; cs.filter(y => y.up === x.id).forEach(go); }; go(c); c.up = p.id; } }
    else if (k === 6) { const f = c.f, w = '이름 바꿈' + r; cs.forEach(x => { if (x.f === f) x.f = w; }); }
    else if (k === 7) { const L = c.note.split('\n'); if (L.length > 1) { const i = R(L.length), a0 = L.slice(0, i).join('\n').length + (i ? 1 : 0), z = L[i].length + 1; const cutS = t => { const A = t.slice(0, a0), B = t.slice(a0 + z); return B ? A + B : A.slice(0, -1); }; c.note = cutS(c.note); c.nm = cutS(c.nm); c.nf = cutS(c.nf); } }
    else { const S = new Set([c.id]); cs.forEach(x => { if (S.has(x.up)) S.add(x.id); }); m.cards = m.cards.filter(x => !S.has(x.id)); who = ''; }
    e = MT.fromMeet(was, m); const w = MT.toMeet(e).m, X = x => (x || '').split('\n').filter(l => l.trim() && !/⟦(표|그림|카드)/.test(l)).map(l => l.replace(/^( *)\d+\. /, '$1#. ').trim());
    const tree = M => { const o = [], I = M.cards.filter(x => x.t === 'item'), fs = [...new Set(I.map(x => x.f))]; fs.forEach(f => { const l = I.filter(x => x.f === f), ids = new Set(l.map(x => x.id)), go = u => l.filter(x => (ids.has(x.up) ? x.up : '') === u).forEach(x => { o.push([x.id, MT.strip(x.f), u, X(x.text).filter(s => !/^(표|그림|카드|손그림)$/.test(s)), X(x.note)]); go(x.id); }); go(''); }); return o.sort((p, q) => p[0] < q[0] ? -1 : 1); };
    eq('고친 뒤 모습 ' + k, tree(w), tree(m), was.ls.map(l => [l.i, l.h, l.lv, l.b, l.x, l.t]));
    // 손대지 않은 안건의 줄은 이름표도 서식도 그대로
    const T = new Map(e.ls.map(l => [l.i, l])), P0 = MT.parse(was.ls, was.mi); P0.F.forEach(f => f.cards.forEach(q => { const cid = (was.mi.c && was.mi.c[q.l.i] || {}).id || 'n' + q.l.i; if (cid === who || !who || k === 6) return; q.body.forEach(b => { const z = T.get(b.l.i); eq('다른 안건의 줄 ' + k, z, b.l); }); }));
    was.ls.forEach(l => { if (MT.atom(l) && l.x !== 'hr' && who && !T.has(l.i)) { eq('표 · 그림이 남음 ' + k, null, l.i); } });
    const back = MT.fromMeet(e, MT.toMeet(e).m); eq('고친 뒤 그대로', back.ls, e.ls);
  }
}

/* ③ 저장하는 꼴 그대로: 노트의 문서 → 회의록 앱의 문서 → 노트의 문서 */
const P = '\u0100', L = (i, t, o = {}) => ({i, lv:0, b:0, q:'', t, m:P.repeat(t.length), ...o}), N = (ls, o = {}) => ({id:'a1', k:'etc', nb:'b1', date:'2030-03-02', up:'2030-03-02T10:00', title:'봄 준비', en:'', ref:'', vs:[{i:'v0', n:'원본', ls}, {i:'v1', n:'둘째', ls:[L('z', '다른 판')]}], mv:'v0', mt:1, mb:'n', mi:{}, ...o});
const D0 = N([L('a', '행사', {h:1}), L('b', '발표회', {h:2}), L('c', '한 팀 5분', {b:1, m:'\u0107' + P.repeat(5)}), L('d', '리본 사기 @한나'), L('e', '굵은 링크 글', {u:[[0, 2, 'https://example.com/a']], d:[[3, 5, 1]]}), L('f', '나만 볼 것', {x:'memo'}), L('g', '', {x:'tb', g:{h:1, r:[[L('', '가'), L('', '나')]]}}), L('h', ''), L('i', '행정', {h:1}), L('j', '열쇠', {h:2})]);
{ const d = MT.fromNote(D0), m = MT.mdoc(d, 'nl_a1'), n = MC.normDoc(cp(m)); t('③ 회의록 앱이 받는 꼴', n && n.title === '봄 준비' && n.ord.length === 2 && n.cards[n.ord[0]].text === '발표회' && n.cards[n.ord[0]].note.startsWith('• 한 팀 5분') && n.cards[n.ord[0]].nm[2] === 'd', n);
  const back = MT.toNote(D0, MT.edit(d, n)); t('③ 고치지 않으면 판의 줄이 같은 물건', back.vs === D0.vs, back.vs[0].ls); t('③ 노트의 다른 칸 그대로', NC.same({...back, mi:0}, {...D0, mi:0})); const again = MT.toNote(back, MT.edit(MT.fromNote(back), MC.normDoc(cp(MT.mdoc(MT.fromNote(back), 'nl_a1'))))); t('③ 두 번째부터는 아무것도 안 바뀜', NC.same(again, back), [again.mi, back.mi]);
  const x = cp(n), c = x.cards[x.ord[0]]; c.note = c.note.replace('5분', '6분'); const e = MT.toNote(D0, MT.edit(d, x)); t('③ 고친 줄만', e.vs[0].ls.filter((l, i) => l !== D0.vs[0].ls[i]).map(l => l.t).join() === '한 팀 6분' && e.vs[1] === D0.vs[1], e.vs[0].ls.map(l => l.t)); t('③ 링크와 밑줄이 남음', NC.same(e.vs[0].ls[4], D0.vs[0].ls[4]));
  const on = cp(n); on.cards[on.ord[0]].lv = {note:'0100'}; void on; const lv = cp(n), k = lv.cards[lv.ord[0]], q = k.note.split('\n').map((_, i) => i === 1 ? '1' : '0').join(''); k.lv = {note:q}; const w = MT.edit(d, lv); t('③ ON AIR 표시는 줄의 이름표로', J(w.mi.a) === '{"d":1}' && MT.mdoc(w, 'x').cards[lv.ord[0]].lv.note === q, w.mi.a);
  { const y = cp(n), c = y.cards[y.ord[0]]; y.tp = [{id:'t1', at:'03/02 10:00', ops:[], out:[], fx:[], made:{}, nm:{}}]; c.sr = [{f:'n', k:'한 팀 5분', b:'t1', n:[4]}]; const z = MT.toNote(D0, MT.edit(d, MC.normDoc(y))), r = MC.normDoc(cp(MT.mdoc(MT.fromNote(z), 'nl_a1'))); t('③ 전사문에서 온 표(sr)와 묶음(tp)이 노트로 갔다 와도 남음 · 노트의 글은 그대로', r.tp && r.tp[0].id === 't1' && J(r.cards[r.ord[0]].sr) === J(c.sr) && z.vs === D0.vs, [r.tp, r.cards[r.ord[0]].sr]); }
  t('③ 회의 번호는 40자까지', MT.mid('n12') === 'nl_n12' && MT.mid('x'.repeat(58)).length <= 40 && MT.mid('x'.repeat(57) + 'a') !== MT.mid('x'.repeat(57) + 'b')); }

/* ④ 두 앱이 같은 때에: 노트앱은 줄을, 회의록 앱은 회의를 고친다. 답이 끊겨도 어느 쪽 글도 사라지지 않는다 */
const Cloud = () => { const C = {m:{}, lose:0}; C.tx = async (id, f) => { await 0; const c = C.m[id] || null, r = f(c && cp(c)); if (r.write) { C.m[id] = {rev:r.rev, doc:cp(r.doc), w:r.w, ws:r.ws}; if (C.lose) { C.lose--; throw {code:'unavailable'}; } } return {rev:r.rev, doc:r.doc}; }; return C; };
const Dev = C => { const E = NC.makeEngine({tx:C.tx, now:() => 1e12, changed() {}}); E.up = async () => { try { await E.pushAll(); } catch (_) {} }; E.get = () => { for (const id in C.m) E.pull(id, cp(C.m[id])); }; return E; };
(async () => {
  { const C = Cloud(), a = Dev(C), b = Dev(C), m = Dev(C), id = 'n_a1', ls = E => E.docs[id].d.vs[0].ls.map(l => l.t), ed = (E, f) => { const x = cp(E.docs[id]); f(x.d.vs[0].ls); E.put(x, E.docs[id]); }, me = (E, f) => { const n = E.docs[id], d = MT.fromNote(n.d), x = MC.normDoc(cp(MT.mdoc(d, 'nl_a1'))); f(x); E.put({id, d:MT.toNote(n.d, MT.edit(d, x))}, n); };
    a.put({id, d:cp(D0)}, null); await a.up(); b.get(); m.get(); ed(a, l => { l[2].t += ' 노트가'; l[2].m += P.repeat(4); }); ed(b, l => { l.push(L('n9', '새 줄')); }); me(m, x => { const c = x.cards[x.ord[1]]; c.text = '열쇠 회의가'; c.tm = c.tm.padEnd(c.text.length, '.'); }); await a.up(); await b.up(); await m.up(); [a, b, m].forEach(E => E.get()); const z = ls(a); t('④ 셋이 함께 고쳐도 모두 남음', ['한 팀 5분 노트가', '새 줄', '열쇠 회의가'].every(x => z.includes(x)) && J(ls(b)) === J(z) && J(ls(m)) === J(z), z);
    // 보낸 글이 다른 기기의 글과 합쳐져 닿았는데 답만 잃은 경우(12/31 고침): 받아 둔 적 없는 남의 글을 지운 것으로 읽으면 안 된다
    ed(a, l => { l[0].t += ' 하나'; l[0].m += P.repeat(3); }); await a.up(); ed(m, l => { l[9].t += ' 둘'; l[9].m += P.repeat(2); }); C.lose = 1; await m.up(); m.get(); await m.up(); a.get(); const y = ls(a); t('④ 답을 잃어도 다른 기기의 글이 남음', y.includes('행사 하나') && y.some(x => / 둘$/.test(x)) && J(ls(m)) === J(y), y);
    ed(a, l => { l[0].t += ' 셋'; l[0].m += P.repeat(2); }); await a.up(); ed(m, l => { l[1].t += ' 넷'; l[1].m += P.repeat(2); }); C.lose = 1; await m.up(); await m.up(); a.get(); t('④ 답을 잃고 바로 다시 보내도', ls(a)[0].endsWith('셋') && ls(a)[1].endsWith('넷'), ls(a)); }

  /* ⑤ 저장 규칙 */
  { const d = {id:'n_a', d:{mt:1}}; eq('⑤ 문서 겉의 표시: 켜진 것과 목록에서만 뺀 것', [NC.link(d), NC.link({id:'n_a', d:{mo:1}}), NC.link({id:'n_a', d:{mt:0}}), NC.link({id:'n_a', del:1}), NC.link(null)], [{mt:1}, {mt:1}, {}, {}, {}]);
    const B = MC.normDoc({id:'m1', title:'가', date:'2030-03-02', cards:{c1:{t:'item', f:'행사', text:'나'}}, ord:['c1'], nl:{i:'a', b:'n', on:1, z:5}, v:3}), raw = o => { const x = cp(B); delete x.nl; return Object.assign(x, o); }, H = v => MC.heal(raw({v}), MC.normDoc(raw({v})), B).nl; t('⑤ 이어진 표시를 모르는 옛 판이 적은 글: 바탕에서 되살림 · 새 판이 뗀 것은 뗀 것', !!H(undefined) && !!H(2) && !H(3), [H(undefined), H(2), H(3)]); { const D0 = MT.fromNote({id:'n1', title:'가', mi:{}, vs:[{i:'v1', ls:[{i:'a1', t:'행사', h:1}, {i:'a2', t:'소풍', h:2}, {i:'a3', t:'토요일'}]}]}), m = MT.mdoc(D0, 'm1'), id = m.ord[0], x = cp(m); x.cards[id].mo = [{k:'link', u:'https://example.com/a', n:'자료'}]; const y = MT.mdoc(MT.edit(D0, x), 'm1'); t('⑤ 노트와 이어진 회의에서도 안건에 붙인 것이 남는다', (y.cards[id].mo || []).length === 1 && MC.normDoc(y).cards[id].mo[0].n === '자료', y.cards[id]); }
    t('⑤ 새 판이 적는 회의는 v 6', MC.docOf({id:'m', title:'', cards:[]}).v === 6); }
  const NA = rd('note/src/acct.js'), nl = APP.slice(APP.indexOf('/* ---------- 노트와 한 벌'), APP.indexOf('/* ----- 로그인 화면 ----- */'));
  t('⑤ 두 앱 모두 겉의 표시를 함께 적음', /NC\.link\(r\.doc\)/.test(NA) && /NC\.link\(r\.doc\)/.test(nl)); t('⑤ 회의록 앱은 note_ 문서만, 이어진 것만 듣는다', /doc\('note_' \+ id\)/.test(nl) && /where\('mt', '==', 1\)/.test(nl) && (nl.match(/collection\('data'\)/g) || []).length === 2);
  t('⑤ 회의록 앱은 노트를 아주 지우지 않는다', !/NE\.put\(\{id[^}]*del/.test(nl) && !/\.delete\(\)/.test(nl)); t('⑤ 목록에서만 뺀 노트는 지운 것이 아님', /if \(d\.mo && !isTr\(d\)\)/.test(NA) && !/GONE/.test(rd('note/src/mt.js'))); t('⑤ 노트앱은 회의록 앱의 쪽지를 읽기만', !/meetco'\)[^;]*\.(set|update|delete)\(/.test(rd('note/src/mt.js')));
  /* ⑥ 공유: 표 · 그림 · 카드 · 나만 보는 메모는 어떤 색을 골라도 나가지 않는다 */
  t('⑥ 공유에 담을 줄을 고르는 곳마다', /const clOk = \(c, l, cl\) => l\.segs\.length > 0 && nlShr\(c, l\) &&/.test(APP) && /filter\(l => clOk\(c, l, cl\)\)/.test(APP)); t('⑥ 메모는 안건 글이 되지 않음', (d => !MT.toMeet({...d, mi:{t:{f:1}}}).m.cards.some(c => c.text.includes('나만 볼 것')))(MT.fromNote(D0)));
  { const d = MT.fromNote(N([L('a', '나만 앞', {x:'memo'}), L('b', '행사', {h:1}), L('c', '나만 둘', {x:'memo'}), L('d', '발표회', {h:2}), L('e', '줄')])), m = MT.toMeet(d).m; t('⑥ 안건 앞에 홀로 선 메모는 안건 이름이 되지 않고 노트에 그대로', m.cards.length === 1 && !J(m).includes('나만') && MT.edit(d, MC.normDoc(cp(MT.mdoc(d, 'x')))).ls.length === 5, m.cards.map(c => c.text)); }
  { const bold = '\u0128', d0 = N([L('a', '기도', {h:1}), L('b', '건강', {b:1, m:bold.repeat(2)}), L('c', '밑줄 글', {d:[[0, 2, 1]]}), L('e', '새 안건 분야', {h:1}), L('f', '제목', {h:2})], {mi:{k:{a:'prayer'}, c:{a:{id:'pr1'}}}}), d = MT.fromNote(d0), m = MC.normDoc(cp(MT.mdoc(d, 'x'))), k = m.cards.pr1; t('⑥ 기도 묶음', k && k.t === 'prayer' && k.text === '• 건강\n밑줄 글', m); const r = MT.toNote(d0, MT.edit(d, m)); t('② 개요 · 요약 · 기도의 서식도 그대로', r.vs === d0.vs, r.vs[0].ls); k.text = '• 건강과\n밑줄 글'; k.tm = '.'.repeat(k.text.length); const q = MT.toNote(d0, MT.edit(d, m)).vs[0].ls; t('② 고친 줄에도 굵게가 이어지고 다른 줄은 그대로', q[1].t === '건강과' && q[1].m === bold.repeat(3) && NC.same(q[2], d0.vs[0].ls[2]), q); }
  { const src = nl.slice(nl.indexOf('const nlSg = '), nl.indexOf('/* ----- 켜고 끄기')), d = N([L('a', '기도', {h:1}), L('b', '공개 기도'), L('c', '개인 기도', {x:'memo'}), L('e', '행사', {h:1}), L('f', '발표회', {h:2}), L('g', '공개 줄', {b:5}), L('h', '개인 메모', {x:'memo', b:5}), L('i', '', {x:'tb', g:{r:[[L('', '표 속')]]}})], {mi:{k:{a:'prayer'}, c:{a:{id:'pr1'}}}}), M = {nl:{on:1, i:'a1'}, cards:MT.toMeet(MT.fromNote(d)).m.cards.map(c => ({...c}))};
    const f = new Function('MT', 'findCard', 'nlX', 'nlOn', 'collect', src + ';return {nlSh1, nlShr, nlPub};')(MT, id => [M, M.cards.find(c => c.id === id)], () => ({d}), () => false, () => {}), pr = M.cards.find(c => c.t === 'prayer'), it = M.cards.find(c => c.t === 'item'); t('⑥ 기도 안의 나만 보는 메모는 빠짐', f.nlPub(pr)[0] === '공개 기도', f.nlPub(pr)); t('⑥ 번호 · 글머리가 붙은 메모와 표도 빠짐', it.note.split('\n').filter(x => f.nlSh1(it, x)).join() === '1. 공개 줄', it.note); it.text = '발표회\n개인 메모'; it.tm = 'ddd.ddddd'; t('⑥ 안건 글에 옮겨 적은 메모도 빠지고 색의 길이가 맞음', J(f.nlPub(it)) === '["발표회","ddd"]', f.nlPub(it)); }
  /* ⑦ 베낀 노트 · 옛 모습은 회의에 이어져 있지 않다 */
  t('⑦ 베낄 때 이어진 표시를 뗌', /mtBare\(JSON\.parse/.test(rd('note/src/app.js')) && /'mz', 'mi'\]\.forEach\(k => \{ delete n\[k\]; \}\)/.test(NA));
  console.log(`\n결과: 통과 ${ok} / 실패 ${no}`); process.exit(no ? 1 : 0);
})();
