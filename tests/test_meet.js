// 회의록(meet) — 판단 덩어리(meet-core)와 배선. 이름 · 글은 모두 지어낸 것.
// 화면 · 여러 기기 · 보안 규칙은 tests/rules/meet.test.mjs · meet.e2e.mjs(에뮬레이터, 손으로)
const fs = require('fs'), path = require('path'), vm = require('vm'); const { makeScorer } = require('./_load.js'); const sc = makeScorer();
const ROOT = path.join(__dirname, '..'), HTML = fs.readFileSync(path.join(ROOT, 'meet', 'index.html'), 'utf8');
const i0 = HTML.indexOf('<script id="meet-core">') + 23, CORE = HTML.slice(i0, HTML.indexOf('</script>', i0)), APP = HTML.slice(HTML.indexOf('</script>', i0));
const MC = new Function(CORE + ';return MC;')(), J = JSON.stringify;
const it = (id, text, o = {}) => Object.assign({ id, t: 'item', f: '행사', g: 'prep', st: null, text, tm: '.'.repeat(text.length), note: '', nm: '', flags: [], at: {}, sent: {}, cm: [] }, o);
const meet = (id, cards, o = {}) => MC.docOf(Object.assign({ id, title: '봄 소풍', date: '2030-03-02', phase: 'before', cards, att: [] }, o));
const T = (t, m) => ({ t, m: m || '.'.repeat(t.length) });
const len = d => Object.values(d.cards).every(c => c.text.length === c.tm.length && (c.note || '').length === (c.nm || '').length);

(async () => {
  console.log('— ① 저장 모양 —');
  const d0 = meet('m1', [it('c1', '간식\n• 과일', { note: '>> 사기', nm: 'ddddd' }), it('c2', '', { isNew: true })]);
  sc.eq('① 막 만든 빈 안건은 안 적음 · 빈 칸은 안 적음 · 차례', [d0.ord, 'flags' in d0.cards.c1, 'note' in d0.cards.c1], [['c1'], false, true]);
  sc.eq('① 화면 모양으로 풀었다가 다시 접어도 같음', MC.same(d0, MC.docOf(Object.assign({}, d0, { cards: d0.ord.map(i => MC.cardUi(i, d0.cards[i])) }))), true);
  sc.eq('① 색 표식은 언제나 글과 같은 길이', [MC.fitM('가나다', 'd'), MC.fitM('가', 'dddd'), MC.fitM('가\n나', 'd?x')], ['d..', 'd', 'd.x']);
  sc.eq('① 못 믿을 글은 다듬음 — 회의가 아니면 null · 모르는 칸 버림 · 틀린 날짜 버림 · 차례에 빠진 카드 되살림', [MC.normDoc(null), MC.normDoc({ id: 'a' }), (x => [x.date, 'evil' in x, x.ord])(MC.normDoc({ id: 'a', date: '2030-13-99', evil: 1, ord: ['zz'], cards: { c9: { text: '글' } } }))], [null, null, [undefined, false, ['c9']]]);
  sc.eq('① 날짜: 가까운 해로 읽기(연말 · 연초) · MM/DD 보이기', [MC.nearYmd('01/04', '2029-12-28'), MC.nearYmd('12/28', '2030-01-03'), MC.nearYmd('13/40', '2030-01-03'), MC.md('2030-01-04')], ['2030-01-04', '2029-12-28', '', '01/04']);

  console.log('— ② 글 합치기 —');
  const b = T('하나\n둘\n셋');
  sc.eq('② 서로 다른 줄을 고치면 둘 다', MC.mergeText(b, T('하나!\n둘\n셋'), T('하나\n둘\n셋\n넷')).t, '하나!\n둘\n셋\n넷');
  sc.eq('② 같은 줄을 다르게 고치면 두 줄 다 남김', MC.mergeText(b, T('하나\n둘 가\n셋'), T('하나\n둘 나\n셋')).t, '하나\n둘 가\n둘 나\n셋');
  sc.eq('② 한쪽이 지운 줄은 지워짐', MC.mergeText(b, T('하나\n셋'), b).t, '하나\n셋');
  const c1 = MC.mergeText(b, { t: b.t, m: 'dd.....' }, T('하나\n둘\n셋\n넷')); sc.eq('② 색만 바꾼 것 + 줄 더한 것 · 길이 같음', [c1.m.slice(0, 2), c1.t.length === c1.m.length], ['dd', true]);
  { let bad = 0, lost = 0; const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7), W = ['가', '나나', '다', '• 라', '', '    ◦ 마']; const mk = () => Array.from({ length: 1 + Math.floor(R() * 6) }, () => W[Math.floor(R() * 6)]);
    for (let k = 0; k < 3000; k++) { const B = mk(), e = (L, tag) => { const o = L.slice(); const n = Math.floor(R() * 3); for (let i = 0; i < n; i++) { const p = Math.floor(R() * (o.length + 1)); if (R() < .6) o.splice(p, 0, tag + i); else o.splice(p, 1); } return o; }; const X = e(B, 'x'), Y = e(B, 'y'), z = L => { const t = L.join('\n'); return { t, m: [...t].map(ch => ch === '\n' ? '.' : R() < .3 ? 'd' : '.').join('') }; }; const r = MC.mergeText(z(B), z(X), z(Y)); if (r.t.length !== r.m.length) bad++; if (X.concat(Y).some(l => /^[xy]\d/.test(l) && !r.t.split('\n').includes(l))) lost++; }
    sc.eq('② 아무렇게나 3,000번: 길이 어긋남 0 · 새로 쓴 줄 잃음 0', [bad, lost], [0, 0]); }

  console.log('— ③ 회의 합치기 —');
  const base = meet('m1', [it('c1', '간식'), it('c2', '자리'), it('c3', '차량')]), un = d => ({ ...d, cards: d.ord.map(i => MC.cardUi(i, d.cards[i])) }), ed = (d, f) => { const u = un(d); f(u); return MC.docOf(u); };
  const x = ed(base, u => { u.cards.find(c => c.id === 'c1').note = '사과'; u.title = '가을 소풍'; }), y = ed(base, u => { u.cards.find(c => c.id === 'c2').g = 'todo'; u.cards.push(it('c4', '새것')); });
  const m1 = MC.merge3(base, x, y); sc.eq('③ 서로 다른 안건 · 이름 · 더한 안건', [m1.title, m1.cards.c1.note, m1.cards.c2.g, m1.ord, len(m1)], ['가을 소풍', '사과', 'todo', ['c1', 'c2', 'c3', 'c4'], true]);
  const del = ed(base, u => { u.cards = u.cards.filter(c => c.id !== 'c3'); }); sc.eq('③ 지운 안건은 사라짐(어느 쪽이 지워도)', [MC.merge3(base, del, y).ord, MC.merge3(base, y, del).ord], [['c1', 'c2', 'c4'], ['c1', 'c2', 'c4']]);
  sc.eq('③ 지운 사이에 다른 쪽이 글을 더 썼으면 남김 · 상태만 바꿨으면 지움', [MC.merge3(base, del, ed(base, u => { u.cards[2].note = '버스 두 대'; })).ord.includes('c3'), MC.merge3(base, del, ed(base, u => { u.cards[2].g = 'todo'; })).ord.includes('c3')], [true, false]);
  sc.eq('③ 바탕을 모르면(처음 만난 기기) 아무것도 지운 것으로 읽지 않음', MC.merge3(null, del, base).ord.length, 3);
  const gone = Object.assign({}, base, { del: true }); sc.eq('③ 지운 회의: 옛 사본과 만나도 지워진 채 · 그 사이 더 쓴 글이 있으면 남김 · 되돌리기', [!!MC.merge3(base, base, gone).del, !!MC.merge3(base, gone, base).del, !!MC.merge3(base, gone, ed(base, u => { u.cards[0].note = '더 쓴 글'; })).del, !!MC.merge3(gone, base, gone).del], [true, true, false, false]);
  sc.eq('③ 받은 초안 표시는 두 쪽 것을 모음', MC.merge3(base, Object.assign({}, base, { rec: { a: 1 } }), Object.assign({}, base, { rec: { b: 2 } })).rec, { a: 1, b: 2 });

  console.log('— ④ 기기 두 대 + 지어낸 서버 —');
  const srv = () => { const db = {}, hist = []; let w = 0; return { db, hist, get writes() { return w; }, tx: async (id, f) => { await null; for (let k = 0; k < 2; k++) f(db[id] ? JSON.parse(J(db[id])) : null); /* 여러 번 불려도 됨 */ const r = f(db[id] ? JSON.parse(J(db[id])) : null); if (r.write) { w++; db[id] = JSON.parse(J({ rev: r.rev, doc: r.doc })); if (r.hist) hist.push(r.hist); } return { rev: r.rev, doc: r.doc }; } }; };
  const S = srv(); let now = 1e12; const mk = () => MC.makeEngine({ tx: S.tx, now: () => now, changed: () => { } }), pull = e => { for (const id in S.db) e.pull(id, JSON.parse(J(S.db[id]))); };
  const A = mk(), B = mk(); A.put(base, null); await A.pushAll(); const rev = S.db.m1.rev;
  await B.pushAll(); sc.eq('④ 빈 기기는 올릴 것이 없고 서버를 안 건드림', [S.writes, S.db.m1.rev], [1, rev]); pull(B); sc.eq('④ 빈 기기가 받음 · 받자마자 다시 올리지 않음', [B.docs.m1.title, B.dirty()], ['봄 소풍', []]);
  A.put(ed(A.docs.m1, u => { u.cards[0].note = 'A 가 씀'; u.cards[0].nm = ''; }), A.docs.m1); B.put(ed(B.docs.m1, u => { u.cards[1].note = 'B 가 씀'; u.cards[1].nm = ''; }), B.docs.m1); await Promise.all([A.pushAll(), B.pushAll()]); pull(A); pull(B); await A.pushAll(); await B.pushAll();
  sc.eq('④ 동시에 써도 둘 다 남고 같아짐', [MC.same(A.docs.m1, B.docs.m1), A.docs.m1.cards.c1.note, A.docs.m1.cards.c2.note, len(A.docs.m1)], [true, 'A 가 씀', 'B 가 씀', true]); const w0 = S.writes; await A.pushAll(); await B.pushAll(); pull(A); await A.pushAll(); sc.eq('④ 더 바뀐 게 없으면 안 씀', S.writes, w0);
  const ui = A.docs.m1; B.put(ed(B.docs.m1, u => { u.cards[2].note = '늦게 온 줄'; u.cards[2].nm = ''; }), B.docs.m1); await B.pushAll(); pull(A); A.put(ed(ui, u => { u.cards[0].note = 'A 가 씀\n이어 씀'; u.cards[0].nm = ''; }), ui); sc.eq('④ 화면이 아직 옛 모습일 때 쓴 글이 방금 온 것을 되돌리지 않음', [A.docs.m1.cards.c3.note, A.docs.m1.cards.c1.note], ['늦게 온 줄', 'A 가 씀\n이어 씀']); await A.pushAll(); pull(B);
  const old = mk(); old.load(JSON.parse(J(B.dump()))); A.docs.m1 = Object.assign({}, A.docs.m1, { del: true }); await A.pushAll(); pull(B); await B.pushAll(); await old.pushAll(); pull(old); await old.pushAll(); sc.eq('④ 지운 회의: 다른 기기 · 오래 꺼진 기기에서도 지워지고 안 돌아옴', [!!B.docs.m1.del, !!old.docs.m1.del, !!S.db.m1.doc.del], [true, true, true]);
  const f = mk(); f.load({}); f.load(null); f.load({ docs: { zz: 5 }, base: 7 }); await f.pushAll(); sc.eq('④ 깨진 저장본을 읽어도 서버를 안 건드림', [Object.keys(f.docs), S.db.m1.rev > 0], [[], true]);
  delete S.db.m1; const g = mk(); g.load(JSON.parse(J(B.dump()))); g.pull('m1', null); sc.eq('④ 서버에 글이 없다는 답은 지움이 아님', !!g.docs.m1, true);
  { const L = mk(); L.put(meet('mx', [it('c1', '가'.repeat(400000))]), null); let code = ''; try { await L.pushAll(); } catch (e) { code = e.code; } sc.eq('④ 너무 큰 회의는 올리지 않고 알림(한글 3바이트로 셈)', [code, !!S.db.mx], ['meet/too-big', false]); }
  sc.eq('④ 이력: 고치기 앞의 모습 · 만든 카드는 null · 5분 안에는 한 번', (() => { const sn = {}, a = base, c = ed(base, u => { u.cards[0].note = '1'; }), e = ed(base, u => { u.cards[0].note = '12'; }); const h1 = MC.histOf(a, c, sn, 1e9), h2 = MC.histOf(c, e, sn, 1e9 + 1000), h3 = MC.histOf(c, e, sn, 1e9 + 6 * 60e3); return [Object.keys(h1.was), h1.was.c1.note, h2, !!h3]; })(), [['c1'], undefined, null, true]);
  { const t1 = mk(), t2 = mk(); t1.put(base, null); const s1 = JSON.parse(J(t1.dump())); t2.load(s1); t2.put(ed(base, u => { u.cards[0].note = '둘째 창'; }), base); t1.put(ed(base, u => { u.cards[1].note = '첫 창'; }), base); t1.join(JSON.parse(J(t2.dump())), s1); sc.eq('④ 같은 기기의 두 창', [t1.docs.m1.cards.c1.note, t1.docs.m1.cards.c2.note], ['둘째 창', '첫 창']); }

  console.log('— ⑤ Plaud 초안 읽기 —');
  const md = ['## 1. 회의 개요', '- 진행: 나무', '## 2. 핵심 요약', '- 소풍 날을 정했다', '## 3. 안건별 논의', '### 소풍 날짜 [결정]', '- 배경: 비 소식', '- 최종 상태: 결정', '### 버스 빌리기', '- 두 곳 비교', '- 최종 상태: 보류', '## 4. 결정사항', '| 내용 | 담당 | 기한 |', '|---|---|---|', '| 소풍 날짜는 5월 7일 | 나무 | 없음 |', '## 5. 실행 체크리스트', '- [ ] 간식 주문하기 (담당: 바다 목사, 기한: 2030-05-04)', '## 6. 미결사항', '- 사진 찍을 사람', '## 8. 기도제목', '- 맑은 날씨', '## 기타 나눔', '- 장소 후보 더 보기'].join('\n'), P = MC.parseDraft(md, ['행사', '기타']), I = P.filter(c => c.t === 'item'), find = t => I.find(c => c.text.startsWith(t));
  sc.eq('⑤ 개요 · 요약 · 기도는 따로', ['overview', 'summary', 'prayer'].map(t => P.filter(c => c.t === t).length), [1, 1, 1]);
  sc.eq('⑤ 결정 · 보류가 상태로 · 상태만 적힌 줄은 뺌', [find('소풍 날짜').st, find('버스 빌리기').g, /최종 상태/.test(J(I))], ['decided', 'later', false]);
  sc.eq('⑤ 할 일에 담당 · 기한 (직함은 뗌) · 담당이 없으면 내가 할 일(☐) · \'>>\' 는 한 일 기록이라 쓰지 않음(HB 12/31)', [J(I).includes('간식 주문하기 @바다 05/04'), J(MC.parseDraft(md.replace('담당: 바다 목사, ', ''), ['행사', '기타'])).includes('☐ 간식 주문하기 05/04'), />>/.test(J(I))], [true, true, false]); sc.eq('⑤ 미결 → 추후 확인 · 모르는 항목도 버리지 않음', [find('사진 찍을 사람').g, J(I).includes('장소 후보 더 보기')], ['later', true]);
  sc.eq('⑤ 빈 글 · 표 없는 글 · 이상한 글에도 안 죽음', [MC.parseDraft('', []).length, MC.parseDraft('그냥 한 줄', []).length > 0, Array.isArray(MC.parseDraft('| | |\n|--|\n###\n**', []))], [0, true, true]);
  const dr = o => MC.draftOf('f_1', { at: 5, j: J(Object.assign({ schema_version: 'hb-meet.v1', source: { title: '소풍 회의', recorded_at: '2030-03-02T00:30:00+09:00', duration_ms: 3900e3 }, draft_markdown: md }, o)) });
  sc.eq('⑤ 묶음: 한국 날짜 · 길이 · 다른 꼴 · 깨진 글은 null', [dr({}).date, MC.lenLabel(dr({}).min), dr({ schema_version: 'x' }), MC.draftOf('a', { j: '{' }), MC.draftOf('a', null)], ['2030-03-02', '1시간 5분', null, null, null]);
  sc.eq('⑤ 준비한 회의 찾기: 같은 날 하나 · 이름으로 가름 · 못 가리면 없음 · 이미 보강한 것은 뺌', [MC.matchMeet(dr({}), [base]), MC.matchMeet(dr({}), [base, Object.assign({}, base, { id: 'm2', title: '재정 점검' })]), MC.matchMeet(dr({}), [Object.assign({}, base, { title: '가' }), Object.assign({}, base, { id: 'm2', title: '나' })]), MC.matchMeet(dr({}), [Object.assign({}, base, { merged: true })])], ['m1', 'm1', '', '']);
  sc.eq('⑤ 교역자 명단: 가장 새 책 · 지운 사람과 성도는 뺌', MC.staffOf({ b9: { people: [{ id: 'a', name: '옛' }] }, b12: { people: [{ id: 'a', name: '바다', email: 'A@x.kr' }, { id: 'b', name: '하늘', del: 1 }, { id: 'c', name: '구름', kind: 'mem' }] } }).map(p => [p.name, p.email]), [['바다', 'a@x.kr']]);

  console.log('— ⑤+ 로고(저장 상태) · 회의 마치기 요약 —');
  { const L = s => { const x = s.look(); return x.rest + (x.busy ? '+' : ''); }, S1 = () => MC.makeSave();
    { const s = S1(); const a = [L(s)]; s.set('ok'); a.push(L(s), s.mark()); s.edit(); a.push(L(s)); s.here(s.n); a.push(L(s), s.mark()); s.set('wait'); a.push(L(s)); s.set('ok'); a.push(L(s), s.mark(), s.mark());
      sc.eq('로고 · 계정에 닿은 뒤에만 체크: 처음 맞추기는 체크 없음 · 이 기기에만 적힌 동안은 아직 도는 중 · 체크는 한 번', a, ['ok+', 'ok', '', 'ok+', 'ok+', '', 'ok+', 'ok', 'ok', '']); }
    { const s = S1(); s.set('rules'); const a = [L(s), s.mark()]; s.edit(); a.push(L(s)); s.here(s.n); a.push(L(s), s.mark()); s.set('rules'); a.push(s.mark()); s.set('ok'); a.push(L(s), s.mark());
      sc.eq('로고 · 계정 칸이 잠김: 체크가 아니라 이 기기 그림 · 다시 실패해도 되풀이 안 함 · 칸을 열어 닿으면 그때 체크', a, ['local', '', 'local+', 'local', 'here', '', 'ok', 'ok']); }
    { const s = S1(); s.set('ok'); s.edit(); s.here(s.n); s.set('wait'); s.set('off'); const a = [L(s), s.mark()]; s.set('off'); a.push(s.mark()); s.set('err'); a.push(L(s), s.mark()); s.set('wait'); s.set('ok'); a.push(s.mark());
      sc.eq('로고 · 보내다 인터넷이 끊김 · 다른 까닭의 실패 · 이어지면 체크', a, ['off', 'here', '', 'err', 'here', 'ok']); }
    { const s = S1(); s.set('ok'); s.edit(); const n = s.n; s.edit(); s.here(n); const a = [L(s)]; s.db = true; a.push(L(s)); s.did = 'here'; a.push(s.mark()); s.did = 'all'; a.push(s.mark()); s.db = false; s.here(s.n); s.clean(); a.push(L(s), s.mark());
      sc.eq('로고 · 적는 사이에 더 쓴 글은 아직 · 이 기기에도 못 적으면 실패뿐(체크 ✗) · 되돌려 보낼 것이 없으면 조용히', a, ['ok+', 'fail', '', '', 'ok', '']); }
    sc.eq('로고 · 다섯 모습이 서로 다름', new Set([['ok'], ['rules'], ['off'], ['err'], ['ok', true]].map(([st, db]) => { const s = S1(); s.set(st); s.db = !!db; return L(s); })).size, 5);
    const t = MC.tallyOf, ci = (st, flags = [], o = {}) => it('x', '글', { st, flags, ...o });
    sc.eq('요약 · 안건 없음 · 한 색 · 안건 아닌 카드는 안 셈', [t([]), t(null), t([ci('decided'), ci('decided')]), t([{ t: 'summary', text: '' }, { t: 'mine', text: '' }])], [[], [], [['decided', 2]], []]);
    sc.eq('요약 · 상태가 먼저, 없으면 표시, 없으면 줄 색, 모두 없으면 표시 없음', [ci('need', ['tbd']), ci(null, ['etc', 'tbd']), ci(null, [], { nm: '..vv' }), ci(null)].map(MC.mainSt), ['need', 'tbd', 'vague', 'none']);
    const many = Array.from({ length: 90 }, (_, i) => ci([null, 'need', 'decided', 'doing'][i % 4], i % 8 ? [] : ['tbd'])), r = t(many);
    sc.eq('요약 · 많아도 안건 하나를 한 번씩만(더하면 안건 수) · 늘 같은 차례', [r.reduce((n, x) => n + x[1], 0), r.map(x => x[0])], [90, ['decided', 'doing', 'need', 'tbd', 'none']]);
  }

  console.log('— ⑥ 배선 —');
  { const mf = JSON.parse(fs.readFileSync(path.join(ROOT, 'meet', 'manifest.json'), 'utf8')), sw = fs.readFileSync(path.join(ROOT, 'meet', 'sw.js'), 'utf8'), px = n => { const b = fs.readFileSync(path.join(ROOT, 'meet', n)); return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20); };
    sc.eq('⑥ 아이콘: 차림표 · 머리에 적은 파일이 있고 크기가 맞음 · 잘리는 틀(maskable)은 따로', [mf.icons.map(i => px(i.src.split('?')[0]) === i.sizes), mf.icons.find(i => i.purpose === 'maskable').src.startsWith('icon-mask-'), [...HTML.matchAll(/<link rel="(?:icon|apple-touch-icon)" href="([^"?]+)/g)].map(m => px(m[1]))], [[true, true, true], true, ['32x32', '64x64', '180x180']]);
    sc.eq('⑥ 오프라인에 담는 파일이 모두 있음 · 로고도 담음', [/FILES = \[([^\]]+)\]/.exec(sw)[1].match(/'[^']+'/g).map(x => x.slice(1, -1)).filter(n => n !== './' && !fs.existsSync(path.join(ROOT, 'meet', n))), sw.includes("'logo-96.png'")], [[], true]);
    { const og = k => (new RegExp('<meta property="og:' + k + '" content="([^"]*)"').exec(HTML) || [])[1]; sc.eq('⑥ 공유 카드: 그림은 전체 주소 · 파일이 있고 적은 크기와 같음 · 제목과 설명', [og('image').startsWith('https://block7.my/meet/og.png'), px('og.png'), og('image:width') + 'x' + og('image:height'), og('title'), og('description')], [true, '1200x630', '1200x630', 'meet', '회의는 달달하게 meet &amp; meets']); }
    sc.eq('⑥ 저장 칸 안내(규칙 글)로 가는 길은 모두 관리자 판정을 거침 · 이메일을 적지 않음', [(APP.match(/ACT\.rules\(\)|data-act="rules"|'rules' : 'set'/g) || []).length, (APP.match(/A\.st === 'rules' (?:&& !A\.dbErr )?&& ADM\(\)/g) || []).length + (APP.match(/if \(ADM\(\)\) (?:\{ )?ACT\.rules\(\)/g) || []).length, /rules\(\) \{ if \(!ADM\(\)\) return/.test(APP), /[\w.]+@(?:gmail|naver|icloud)\./.test(HTML), /function whoHtml\(m\) \{\n  if \(!ADM\(\)\) return '';/.test(APP), /\$\{ADM\(\) && A\.st !== 'rules' && A\.tmSt === 'rules' \?/.test(APP)], [8, 6, true, false, true, true]);
    sc.eq('⑥ 두 가지 계정: 관리자 판정은 한 곳(명단) · 초안 · 필기 메모 · 메모 서식 나누기가 모두 그것을 거침 · 자료는 지우지 않음', [
      (APP.match(/const ADM = /g) || []).length, /const ADM = \(\) => STAFF\.length > 0;/.test(APP), /draftFor = m => ADM\(\) &&/.test(APP), /function vArrived\(\) \{\n\s*if \(!ADM\(\)/.test(APP),
      (APP.match(/n:'필기 메모(?: 붙이기)?'/g) || []).length, (APP.match(/ADM\(\) && (?:md === 'before' && m\.phase !== 'before' && )?\{a:'m(?:emoOpen|Memo)'/g) || []).length, /many = ADM\(\) && \(/.test(APP), /memo = ADM\(\) &&/.test(APP), /memoOpen\(\) \{ if \(!ADM\(\)\) return/.test(APP), /S\.inbox = \(S\.inAll/.test(APP)
    ], [1, true, true, true, 2, 2, true, true, true, true]);
    { const S = new Function('return ' + /const SETS = (\{[\s\S]*?\});/.exec(APP)[1])(), rest = APP.replace(/const SETS = \{[\s\S]*?\};/, '');
      sc.eq('⑥ 기본 분야: 관리자는 예전 그대로 · 다른 분은 따로 · 교역자는 정해질 때까지 비움 · 관리자 분야 이름이 다른 곳(안내 · 예시)에 없음', [S.hb, S.all, Array.isArray(S.staff), S.hb.filter(f => S.all.includes(f) || (f.length > 1 && rest.includes(f)))],
        [['부산', '예배위원', '성도 케어', '셀', '크리스마스', '송구영신', '웰컴팀·새가족'], ['진행 상황', '일정', '예산', '사람', '아이디어', '기타'], true, []]); }
    { // 색 두 벌(기본 · 로고 톤) × 라이트 · 다크
      const css = HTML.slice(HTML.indexOf('<style>'), HTML.indexOf('</style>')), blk = k => { const i = css.indexOf(k); return css.slice(i + k.length, css.indexOf('\n}', i)); }, vars = t => Object.fromEntries([...t.matchAll(/--([\w-]+):([^;]+);/g)].map(m => [m[1], m[2].trim()]));
      const L = vars(blk(':root{')), dk = blk(':root[data-theme="dark"]{'), D = { ...L, ...vars(dk) }, tl = vars(blk(':root[data-tone="logo"]{')), tdk = blk(':root[data-tone="logo"][data-theme="dark"]{'), TL = { ...L, ...tl }, TD = { ...TL, ...D, ...vars(tdk) };
      const lin = c => c / 255 <= .04045 ? c / 255 / 12.92 : ((c / 255 + .055) / 1.055) ** 2.4, Y = h => { h = h.length === 4 ? '#' + [...h.slice(1)].map(c => c + c).join('') : h; const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16))); return .2126 * r + .7152 * g + .0722 * b; }, cr = (a, b) => { const [x, y] = [Y(a), Y(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
      const K = ['need', 'decided', 'doing', 'etc', 'vague', 'tbd'], low = [];
      for (const [n, p] of [['기본 라이트', L], ['기본 다크', D], ['로고 라이트', TL], ['로고 다크', TD]]) { const T = p.title.startsWith('var') ? p.text : p.title;
        for (const b of ['mat', 'side', 'paper']) for (const [c, q] of [[p.text, 7], [p.text2, 4.5], [p.text3, 3.4], [T, 7]]) if (cr(c, p[b]) < q) low.push([n, b, c]);
        if (cr(p.ink, p['ink-on']) < 7) low.push([n, 'ink']); for (const k of K) { if (cr(p['i-' + k], p['b-' + k]) < 4.5) low.push([n, 'i-' + k]); if (cr(p.text, p['b-' + k]) < 6) low.push([n, 'b-' + k]); if (cr(p['i-' + k], p.paper) < 4.5) low.push([n, 'p-' + k]); } }
      sc.eq('⑥ 색: 기본과 로고 톤, 라이트와 다크 모두 글자가 바탕에서 읽힘 · 여섯 색의 글자도', low, []);
      sc.eq('⑥ 로고 톤: 단추와 큰 제목이 로고의 갈색 · 기본의 단추는 예전 그대로', [tl.ink, tl.title, L.ink, L.mat, D.mat, L.title], ['#5a1f07', '#5a1f07', '#1c1d21', '#f3f4f6', '#17181b', 'var(--text)']);
      sc.eq('⑥ 다크 값은 고른 다크와 시스템 다크가 같음(두 톤 다)', [css.split(dk.trim()).length - 1, css.split(tdk.trim()).length - 1], [2, 2]);
      const bar = /var BAR = (\{[^;]*\});/.exec(HTML)[1], B = new Function('return ' + bar)(); sc.eq('⑥ 맨 위 막대 색 = 바탕', [B[''], B.logo], [[L.mat, D.mat], [TL.mat, TD.mat]]);
      sc.eq('⑥ 톤에서 옛 회색 · 검정이 남지 않게: 그림자와 가림막이 변수', /rgba\((?:20,22,(?:28|30)|28,30,36|66,69,77)/.test(css.slice(css.indexOf('*{box-sizing'))), false); }
    sc.eq('⑥ 로고의 빨강은 로고와 둘레 선에만', [...HTML.matchAll(/([^{}\n]*)\{[^{}]*#d70800/g)].map(m => m[1].trim()), ['.lgb', '.lgr .r']); }
  const ver = /const APP_VERSION = "([^"]+)"/.exec(APP)[1]; sc.eq('⑥ 버전 꼴 · 2번째 줄 주석', [/^v\. \d{2}-\d{4}-\d+$/.test(ver), HTML.split('\n')[1]], [true, '<!-- MEET ' + ver + ' -->']);
  let e = ''; try { new vm.Script(CORE); const j = APP.indexOf('<script>') + 8; new vm.Script(APP.slice(j, APP.lastIndexOf('</script>'))); } catch (z) { e = z.message; } sc.eq('⑥ 글 문법', e, '');
  const rules = /const RULES = `([\s\S]*?)`;/.exec(APP)[1].trim(), doc = fs.readFileSync(path.join(ROOT, 'docs', 'meet', 'firestore-rules.md'), 'utf8'), rf = fs.readFileSync(path.join(__dirname, 'rules', 'meet.rules'), 'utf8'); sc.eq('⑥ 보안 규칙 세 곳이 같음(앱 안 · 문서 · 시험)', [doc.includes(rules), rf.includes(rules)], [true, true]);
  sc.eq('⑥ 다른 앱 자료에 쓰지 않음 — 쓰는 곳은 meet/{uid} · meetShare · meetTeam · meetFrom 과 쪽지함(pray/{uid}/c) 과 이어진 노트(users/{uid}/data/note_*, 두 앱이 한 벌) 뿐 · 로테이션과 Simple 문서는 읽기만', [(APP.match(/\.collection\('([A-Za-z]+)'\)/g) || []).map(s => s.slice(13, -2)).filter(c => !['meet', 'm', 'h', 'in', 'u', 'rota', 'meetShare', 'meetTeam', 's', 'r', 'meetFrom', 'pray', 'c', 'users', 'data', 'plaud', 'mac'].includes(c)), /collection\('rota'\)\.doc\(A\.uid\)\.get\(\)/.test(APP), /collection\('rota'\)[^;]*\.(set|update|delete)\(/.test(APP),
    (APP.match(/collection\('users'\)/g) || []).length, /on\(A\.fb\.db\.collection\('users'\)\.doc\(uid\)\.collection\('data'\)\.doc\('simple'\), x => \{ A\.sim = /.test(APP), (APP.match(/collection\('pray'\)/g) || []).length, [...new Set((APP.match(/sdRef\('(\w+)'\)/g) || []).map(s => s.slice(7, -2)))].sort(), /sdRef\('siridir'\)[^;]*\.(set|update|delete)\(|t\.set\(sdRef\('siridir'/.test(APP), MC.SD_BOX], [[], true, false, 3, true, 3, ['meetout', 'siridir'], false, { b7: 'b7inbox', pray: 'inbox', sim: 'simbox' }]);
  sc.eq('⑥ PlaudHub 자료는 맥 소식 읽기 한 곳뿐 · 전사문은 쪽지함의 제 이름(meettp_ · meetai_)에만', [(APP.match(/collection\('plaud'\)/g) || []).length, /collection\('plaud'\)\.doc\(A\.uid\)\.collection\('mac'\)\.get\(\)/.test(APP), [...new Set((APP.match(/io\.(?:get|put|mix|del|on)\(('\w+'|K)/g) || []).map(s => s.split('(')[1]))].sort().join()], [1, true, "'meetai_','meettp_','meettp_set',K"]);
  sc.eq('⑥ 이 기기 저장 이름은 이 앱 것만', [...new Set((APP.match(/(?:localStorage\.\w+\(|LS_\w+ = )'([^']+)'/g) || []).map(s => /'([^']+)'/.exec(s)[1]))].every(k => /^(b7meet|meet-)/.test(k)), true);
  sc.eq('⑥ 다른 앱으로 보내기는 관리자 계정에만 · 듣기도 그때만 · 공유 단추는 쓸 수 있을 때만', [/const ON = Object\.assign\(\{share:true, send:true\}/.test(APP), /sdUse = \(\) => ON\.send && ADM\(\)/.test(APP), /function sdStart\(\) \{\n  if \([^\n]*!sdUse\(\)/.test(APP), /mode === 'after' && shUse\(\) \?/.test(APP), /const shUse = \(\) => ON\.share && \(A\.shSt !== 'rules' \|\| ADM\(\)\);/.test(APP)], [true, true, true, true, true]);
  // ── ⑨ 다른 앱으로 보내기: 쪽지함과 보낸 기록
  { const o = (id, to, x = {}) => MC.sdRec({ id, mid: 'm1', c: 'c1', x: '의자 빌리기', t: '의자 빌리기', k: 'todo', to, date: to === 'b7' ? '2030-01-02' : '', box: to === 'sim' ? 'tasks' : '', gid: to === 'pray' ? 'g1' : '', gn: '', at: 5, st: 'hold', ...x }), other = { id: 'zz', from: 'siri', say: '내일 약속', at: 1 };
    const r = MC.sdPut([o('o001', 'b7'), o('o002', 'sim', { box: 'backburner' }), o('o003', 'pray')], [], { b7: [other], sim: undefined, pray: [] }, 9);
    sc.eq('⑨ 앱마다 받는 꼴로 넣음 · 남이 넣은 쪽지는 그대로 · 기록과 함께', [r.box, r.done, r.full, r.log.map(x => [x.id, x.w])], [{ b7: [other, { id: 'o001', from: 'meet', text: '의자 빌리기', at: 5, date: '2030-01-02', sec: '' }], pray: [{ id: 'o003', from: 'meet', text: '의자 빌리기', at: 5, gid: 'g1' }], sim: [{ id: 'o002', from: 'meet', text: '의자 빌리기', at: 5, box: 'backburner' }] }, ['o001', 'o003', 'o002'], [], [['o001', 9], ['o003', 9], ['o002', 9]]]);
    const again = MC.sdPut([o('o001', 'b7')], r.log, { b7: [] }, 10); sc.eq('⑨ 답이 끊겨 다시 보내도 하나뿐(이미 꺼내 간 뒤에도)', [again.done, again.box, again.log], [['o001'], {}, null]);
    const many = Array.from({ length: 49 }, (_, i) => ({ id: 'n' + i })), f = MC.sdPut([o('o004', 'b7'), o('o005', 'b7'), o('o006', 'pray')], [], { b7: many, pray: [] }, 9); sc.eq('⑨ BLOCK7 쪽지함이 50개를 넘게 되면 그 앱 것은 하나도 넣지 않음(넘친 것은 버려지므로) · 다른 앱 것은 감', [f.full, f.done, Object.keys(f.box), f.log.map(x => x.id)], [['o004', 'o005'], ['o006'], ['pray'], ['o006']]);
    const cut = MC.sdCut(['o001', 'o002'], r.log, { b7: r.box.b7, sim: [] }); sc.eq('⑨ 거두기: 아직 쪽지함에 있는 것만 · 이미 들어간 것은 기록이 남음', [cut.done, cut.box, cut.log.map(x => x.id)], [['o001'], { b7: [other] }, ['o003', 'o002']]);
    sc.eq('⑨ 거둘 것이 없으면 아무것도 적지 않음', MC.sdCut(['o001'], r.log, { b7: [] }), { done: [], box: {}, log: null });
    const md = MC.sdMod(['o001'], { x: '의자 서른 개', t: '의자 서른 개', wh: '', n: 0 }, r.log, { b7: r.box.b7 }); sc.eq('⑨ 글 바꾸기: 쪽지와 기록이 함께 · 개수는 그대로', [md.box.b7.map(x => x.text || x.say), md.log.map(x => x.t)], [['내일 약속', '의자 서른 개'], ['의자 서른 개', '의자 빌리기', '의자 빌리기']]);
    const big = Array.from({ length: 700 }, (_, i) => o('p' + String(i).padStart(4, '0'), 'b7', { x: '가'.repeat(900) })), lg = MC.sdPut([o('last', 'b7')], big, { b7: [] }, 9).log; sc.eq('⑨ 기록이 커지면 옛것부터 버림', [lg.length <= 500, MC.bytes(JSON.stringify(lg)) <= 6e5, lg[lg.length - 1].id], [true, true, 'last']);
    sc.eq('⑨ 깨진 기록은 버림 · 아는 칸만', [MC.sdRec({ id: '"><b>', to: 'b7', t: 'x' }), MC.sdRec({ id: 'o001', to: '딴앱', t: 'x' }), MC.sdRec({ id: 'o001', to: 'b7', t: '' }), Object.keys(MC.sdRec({ id: 'o001', to: 'b7', t: 'x', evil: 1 })).includes('evil')], [null, null, null, false]);
    { const l = [{ id: 'a', x: '연락하기', w: 'p1' }, { id: 'b', x: '연락하기', w: 'p2' }, { id: 'c', x: '연락하기', w: null }, { id: 'd', x: '연락하기', w: 'p2' }, { id: 'e', x: '표 사기 두 장', w: null }], near = (o, x) => o.slice(0, 2) === x.slice(0, 2), P = (os, q = l) => Object.fromEntries([...MC.sdPair(q, os, near)].filter(x => x[1].length).map(([k, v]) => [k, v.map(o => o.i).join('')])), R = (i, x, wh, n) => ({ i, x, wh, n });
      sc.eq('⑨ 글이 같은 할 일: 담당과 차례로 가려 제 줄에 붙음', [l.map(a => MC.sdNth(l.map(b => ({ ...b })), a)), P([R('1', '연락하기', 'p2', 0)]), P([R('1', '연락하기', 'p2', 1), R('2', '연락하기', '', 0), R('3', '연락하기', 'p2', 1)])], [[0, 0, 0, 1, 0], { b: '1' }, { c: '2', d: '13' }]);
      sc.eq('⑨ 담당을 바꿔도 기록이 남음(아직 기록이 없는 줄부터) · 글을 조금 고쳐도 · 없어진 일은 아무 데도 안 붙음', [P([R('1', '연락하기', 'p1', 0), R('2', '연락하기', '', 0)], [{ id: 'a', x: '연락하기', w: 'p1' }, { id: 'c', x: '연락하기', w: 'p9' }]), P([R('1', '표 사기', '', 0)]), P([R('1', '없는 일', '', 0)])], [{ a: '1', c: '2' }, { e: '1' }, {}]); }
    sc.eq('⑨ Simple 이 쓰는 칸 수: 빈칸(null)은 안 셈 · 깨져도 안전', [MC.simUsed(JSON.stringify({ tasks: [{}, null, {}], backburner: [] })), MC.simUsed('{'), MC.simUsed(undefined)], [{ tasks: 2, backburner: 0 }, { tasks: 0, backburner: 0 }, { tasks: 0, backburner: 0 }]);
    sc.eq('⑨ Simple 이 읽는 꼴과 같음(받는 쪽 이름)', (S => [S.includes('.collection("pray").doc(uid).collection("c").doc("simbox")'), S.includes("x.box==='backburner'")])(fs.readFileSync(path.join(ROOT, 'simple', 'index.html'), 'utf8')), [true, true]);
    sc.eq('⑨ BLOCK7 이 한 번에 받는 수가 줄면 알게', +/_PRAY_TODO_MAX=(\d+)/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'))[1] >= MC.SD_CAP, true); }
  // ── ⑦ 공유 링크: 담은 것만 · 아는 칸만 · 문은 하나
  { const f0 = (n, e) => { const i = APP.indexOf(n); return APP.slice(i, APP.indexOf(e, i) + e.length); }, line = n => f0(n, '\n'); const mk = new Function('MC', 'P', 'fieldsOf', line('const canSh = ') + line('const dropMarks = ') + 'const tdMake = (id, l) => l.map((a, n) => ({i:id + n, w:a.w})), todos = c => c.note.split("\\n").filter(l => l.startsWith(">>")).map(() => ({w:"p1"}));' + 'const PAINT = ["n", "d", "x", "e", "v", "t"].map(k => [k]), KN = {}, SEL = 0, shOne = 0, nlShr = () => true, nlPub = c => [c.text, c.tm || ""], atOf = x => /@/.test(x) ? {wn:[1]} : null;' + f0('const CLK = ', '\n') + f0('const clIn = ', '\n') + f0('const toLn = ', '\n') + f0('const clOk = ', '\n') + f0('function clCut(c, l, cl) {', '\n}\n') + f0("function snapCard(c, tm, cl = 'dx') {", '\n}\n') + line('const snapOf = ') + 'return snapOf;');
    const P = (c, f) => { let s = 0; return c[f].split('\n').map(t => { const e = s + t.length, k = c.nm.slice(s, e), r = { s, e, n: 0, k: '', x: t, segs: t.trim() ? [{ s, e, i: 0, x: t, nx: t.startsWith('>>'), col: k[0] }] : [] }; s = e + 1; return r; }); }, snapOf = mk(MC, P, () => ['행사', '안담은분야비밀']);
    const it = (id, o) => Object.assign({ id, t: 'item', text: '제목', tm: '..', note: '', nm: '', f: '행사', g: 'todo', st: 'decided', flags: ['etc', 'tbd'], at: {}, sent: { a: 1 }, src: 'live', cm: [{ text: '댓글비밀' }], tr: '전사비밀', memo: { x: '메모비밀' }, conflict: { mine: '충돌비밀' }, kept: { text: '남긴비밀' }, from: { m: '옛회의' } }, o);
    const m = { id: 'm9', title: '봄 소풍', date: '2030-03-02', place: '장소비밀', att: ['p1', 'p2'], cards: [it('a1', { text: '날짜 미정', tm: '...tt', note: '정한 줄\n혼자비밀\n>> 할 일애매비밀', nm: 'dddd.....' + '.' + 'xxxxxxvvvv' }), it('a2', { text: '안담음비밀' }), { id: 'a3', t: 'mine', text: '내기록비밀' }, { id: 'a4', t: 'sensitive', text: '민감비밀' }, { id: 'a5', t: 'summary', text: '요약' }, it('a6', { st: 'vague' }), it('a7', { st: 'tbd' })] };
    sc.eq('⑦ 상태가 애매 · 미정이면 상태도 비워서 나감 · 분야 이름은 담은 것만', (x => [x.cards.map(c => c.st), x.fo])(snapOf(m, ['a1', 'a6', 'a7'])), [['decided', null, null], ['행사']]);
    const s = snapOf(m, ['a1', 'a3', 'a4', 'a5']), j = MC.snapPack(s); sc.eq('⑦ 복사본: 고른 것만 · 색 없는 줄 · 전사 · 메모 · 댓글 · 참석자 · 장소 · 내 기록 · 옛 민감 카드가 자료에 없음', [s.cards.map(c => c.id), /비밀|p1|옛회의|live/.test(j) ? j : '', s.att.length], [['a1', 'a5'], '', 2]);
    sc.eq('⑦ 애매 · 미정 표시도 나가지 않음 · 카드 번호는 원본과 같음(다음 단계의 댓글이 붙을 자리)', [s.cards[0].tm, s.cards[0].flags, s.cards[0].note], ['.....', ['etc'], '정한 줄\n>> 할 일']);
    sc.eq('⑦ 적었다가 읽으면 그대로(원본이 바뀌었는지 견주는 바탕)', MC.same(MC.snapNorm(JSON.parse(j)), s), true); }
  { const code = 'a'.repeat(22), q = '"><img onerror=1>', sh = MC.shareOf(code, { on: true, exp: 5, expk: q, named: 'x', mid: 'm1', j: JSON.stringify({ title: 't', date: 'x', n: -3, fo: [1, 'a'], cards: [{ id: q, t: 'item', text: 'x' }, { id: 'k', t: q, text: 'x' }, { id: 'k2', t: 'item', text: '글', tm: q, note: '줄', nm: q, f: q, g: q, st: q, flags: [q], at: { a: q, b: '03/02' } }, { id: 'k2', t: 'item', text: '겹침' }, null] }) });
    sc.eq('⑦ 남이 만든 자료: 모르는 칸 · 꼴은 버림', [sh.snap.cards.length, sh.snap.cards[0].g, sh.snap.cards[0].st, sh.snap.cards[0].flags, sh.snap.cards[0].at, /[^ndxevt.]/.test(sh.snap.cards[0].tm + sh.snap.cards[0].nm), sh.snap.date, sh.snap.att.length, sh.expk, sh.named], [1, 'prep', null, [], { b: '03/02' }, false, '', 0, 'd', false]);
    sc.eq('⑦ 코드 꼴이 아니거나 글이 깨졌으면 없음', [MC.shareOf('abc', { j: '{}' }), MC.shareOf(code, { j: '{' }), MC.shareOf(code, { j: '{}' }), MC.shareOf(code, null)], [null, null, null, null]);
    sc.eq('⑦ 도구 없이 읽은 답 → 칸', MC.restVals({ on: { booleanValue: true }, exp: { nullValue: null }, at: { timestampValue: '2030-01-01T00:00:00Z' }, j: { stringValue: 'x' }, v: { integerValue: '1' } }), { on: true, exp: null, at: Date.UTC(2030, 0, 1), j: 'x', v: 1 }); }
  { const S = fs.readFileSync(path.join(ROOT, 'meet', 's', 'index.html'), 'utf8'), og = k => (new RegExp('<meta property="og:' + k + '" content="([^"]*)"').exec(S) || [])[1], sw = fs.readFileSync(path.join(ROOT, 'meet', 'sw.js'), 'utf8');
    sc.eq('⑦ 링크 문(meet/s/): 카드는 언제나 같은 글 · 검색에 안 나옴 · 앱을 읽는 화면으로 띄움 · 오프라인 저장이 끼지 않음', [og('title'), og('url'), og('image').startsWith('https://block7.my/meet/og.png'), /name="robots" content="noindex/.test(S), /__MEET_VIEW = 1/.test(S) && /fetch\('\.\.\/index\.html'/.test(S), /includes\('\/meet\/s\/'\) \|\| u\.pathname\.includes\('\/meet\/t\/'\)\) return;/.test(sw)], ['공유받은 회의록', 'https://block7.my/meet/s/', true, true, true, true]);
    sc.eq('⑦ 읽는 화면은 로그인 · 저장 · 앱 등록을 하지 않음 · 코드는 # 뒤에만', [/VW \? viewBoot\(\) : boot\(\);/.test(APP), /if \(!T0 && !VW\) \{/.test(APP), /const DEV = VW \? 'view'/.test(APP), /const urlOf = s => `block7\.my\/meet\/\$\{isT\(s\) \? 't' : 's'\}\/#\$\{s\.id\}`;/.test(APP)], [true, true, true, true]);
    sc.eq('⑦ 화면에 민감 카드라는 말이 없음(HB 12/24 빼기)', /[>'`]민감/.test(APP), false); }
  // ── ⑧ 교역자 공유: 저장 모양 · 할 일 번호 · 본 기록 · 안내 한 번 · 못 보는 화면의 글
  { const code = 'b'.repeat(22), snap = { title: '회의', date: '2030-01-02', n: 1, fo: ['행사'], cards: [{ id: 'k1', t: 'item', text: '글', note: '>> 하나', nm: '', f: '행사', g: 'todo', td: [{ i: 't1', w: 'p2' }, { i: '"<b>', w: 'x' }] }] }, x = { o: 'hb', mid: 'm1', on: true, at: 5, upd: 0, ppl: JSON.stringify([{ id: 'p1', name: '이다윗', email: 'HB@Example.com', own: true }, { id: 'p2', name: '박하늘', email: 'sky@example.com' }, { id: '"<x>', name: 'x' }, { id: 'p2', name: '겹침' }]), chg: '["k1"]', j: JSON.stringify(snap) }, t = MC.teamOf(code, x);
    sc.eq('⑧ 받은 자료: 아는 칸만 · 이메일은 소문자 · 이상한 번호와 겹친 분은 버림', [t.kind, t.ppl.map(p => p.id), t.ppl[0].email, t.snap.cards[0].td, t.chg], ['team', ['p1', 'p2'], 'hb@example.com', [{ i: 't1', w: 'p2' }], ['k1']]);
    sc.eq('⑧ 이 기기에 적어 둔 모습에서도 그대로 되살아남', MC.same(MC.teamOf(code, { ...t, j: t.snap }), t), true);
    sc.eq('⑧ 만든 사람이 없거나 글이 깨졌으면 없음', [MC.teamOf('짧음', x), MC.teamOf(code, { ...x, ppl: '[]' }), MC.teamOf(code, { ...x, j: '{' }), MC.teamOf(code, { ...x, o: '' })], [null, null, null, null]);
    sc.eq('⑧ 돌아온 것: 댓글과 끝냄만 · 문서 이름과 할 일 번호가 다르면 버림', [!!MC.replyOf('cabcdefgh1', { k: 'c', by: 'u', em: 'A@b.co', at: 1, c: 'k1', t: '글' }), !!MC.replyOf('d_t1', { k: 'd', by: 'u', em: 'a@b.co', at: 1, i: 't1' }), MC.replyOf('d_t2', { k: 'd', by: 'u', em: 'a', at: 1, i: 't1' }), MC.replyOf('x"', { k: 'c', by: 'u', c: 'k1', t: '글' }), MC.replyOf('cabcdefgh1', { k: 'c', by: 'u', c: '<b>', t: '글' })], [true, true, null, null, null]);
    const R = n => Math.floor(Math.random() * n), rnd = () => ({ g: ['tap', 'hold', 'dots'].slice(R(3)), saw: Object.fromEntries(Array.from({ length: R(4) }, () => ['c' + R(5), 1 + R(9)])), opd: { ['a'.repeat(21) + R(3)]: 1 + R(9) }, from: { ['a'.repeat(21) + R(3)]: ['이다윗', '박하늘'][R(2)] } }), M = MC.useMerge; let okm = true; for (let i = 0; i < 300; i++) { const [a, b, c] = [rnd(), rnd(), rnd()]; okm = okm && MC.same(M(a, b), M(b, a)) && MC.same(M(M(a, b), c), M(a, M(b, c))) && MC.same(M(M(a, b), null), M(a, b)); }
    const big = Object.fromEntries(Array.from({ length: 2000 }, (_, i) => ['c' + i, i + 1])); sc.eq('⑧ 본 기록: 어느 차례로 합쳐도 같음(300판) · 오래된 것부터 버려 커지지 않음 · 깨진 것도 안전', [okm, Object.keys(M({ saw: big }, null).saw).length, 'c1999' in M({ saw: big }, null).saw, MC.same(M(null, 'x'), { g: [], saw: {}, opd: {}, from: {} })], [true, 1500, true, true]);
    // 할 일 번호: 나간 복사본에서 찾아 온다
    const f1 = (n, e) => { const i = APP.indexOf(n); return APP.slice(i, APP.indexOf(e, i) + e.length); }, ids = new Function('A', 'todos', 'isT', 'toks', 'hit', 'let tdIx = null, tdKey = null;' + f1('function tdHad(id) {', '\n}\n') + f1('function tdIds(id, now) {', '\n}\n') + 'return tdIds;')({ shl: [{ at: 1, snap: { cards: [{ id: 'k1', td: [1, 2, 3], L: [{ text: '버스 회사에 전화 @하늘', w: 'p2', i: 'a' }, { text: '표 사기', w: 'p3', i: 'b' }, { text: '표 사기', w: 'p3', i: 'c' }] }] } }] }, c => c.L.map(o => ({ text: o.text, td: { i: o.i, w: o.w } })), () => true, s => s.split(' ').filter(w => w.length > 1), (t, h) => h.includes(t) || h.includes(t.slice(0, -1)));
    sc.eq('⑧ 할 일 번호: 그대로면 같은 번호 · 차례가 바뀌어도 · 말을 조금 고쳐도 · 같은 글 둘은 따로 · 새것은 빈칸 · 다른 분 것은 안 이어받음', [ids('k1', [{ text: '표 사기', w: 'p3' }, { text: '버스 회사에 전화하기 @하늘', w: 'p2' }, { text: '표 사기', w: 'p3' }, { text: '새 일', w: 'p2' }]), ids('k1', [{ text: '버스 회사에 전화하기', w: 'p3' }]), ids('k9', [{ text: '표 사기', w: 'p3' }])], [['b', 'a', 'c', null], [null], [null]]);
    sc.eq('⑧ 할 일 번호: 같은 글이라도 담당이 바뀌면 새 일(앞 분의 끝냄이 붙지 않음)', [ids('k1', [{ text: '표 사기', w: 'p9' }]), ids('k1', [{ text: '표 사기', w: null }])], [[null], ['b']]);
    { const e = MC.makeEngine({ now: () => 1, changed: () => { }, tx: async () => ({}) }), v = { ...MC.docOf({ id: 'view', title: '받은 회의', date: '2027-03-02', cards: [{ id: 'c1', t: 'item', text: '받은글' }] }) }; e.put(v, null); e.pull('view', { rev: 1, doc: v }); e.load({ docs: { view: v }, base: { view: { rev: 1, doc: v } } }); e.join({ docs: { view: v } }, null); sc.eq('⑧ 공유받은 복사본은 어느 길로도 회의로 저장되지 않음 · 화면에서 거두는 곳도 내 회의만', [e.docs, e.base, e.dirty(), /S\.view !== 'mine' \? null : meeting\(\), e === 1\)/.test(APP)], [{}, {}, [], true]); }
    // 안내
    const G1 = new Function('return ' + /const G1 = (\[[^\]]*\]);/.exec(APP)[1])(), gk = [...new Set([...APP.slice(APP.indexOf('const SHG = '), APP.indexOf('const guideHtml')).matchAll(/\[\s*'(\w+)', '/g)].map(m => m[1]))]; sc.eq('⑧ 안내는 한 번만: 한 장을 띄우면 처음 묶음 모두 본 것으로 · 계정의 기록을 듣기 전에는 안 띄움 · 새 안내를 더하면 여기서 알게 됨(G1 에 넣지 말고 이 줄을 고친다)', [gk.filter(k => !G1.includes(k)), /\(G1\.includes\(k\) \? G1 : \[k\]\)\.forEach\(seen\);/.test(APP), /function coachWant\(\) \{\n  if \(!coachRd\(\)\) return '';/.test(APP)], [['mk', 'zone', 'lay', 'nest'], true, true]);
    sc.eq('⑧ 못 보는 화면은 HB 글 그대로(12/24)', APP.includes('보내 준 분이 공유를 마쳤거나 받는 분이 바뀌었어요.<br>더 보고 싶으면 보내 준 분${nm ? `(${esc(nm)})` : \'\'}께 물어봐 주세요.'), true);
    sc.eq('⑧ 받은 회의는 이 기기에 적지 않음 · 켜진 공유만 받는 계정이 있음 · 받는 쪽은 명단(STAFF)을 채우지 않음', [/A\.rcv/.test(APP.slice(APP.indexOf('function pack() {'), APP.indexOf('let saveT = 0'))), /const tmTo = s => s\.on && !s\.del \?/.test(APP), (APP.match(/setStaff\(/g) || []).length], [false, true, 4]);
    const D = fs.readFileSync(path.join(ROOT, 'meet', 't', 'index.html'), 'utf8'), og = k => (new RegExp('<meta property="og:' + k + '" content="([^"]*)"').exec(D) || [])[1]; sc.eq('⑧ 교역자 문(meet/t/): 카드는 언제나 같은 글 · 검색에 안 나옴 · 번호는 # 뒤에만 · 아무것도 읽지 않음', [og('title'), og('description'), og('url'), /name="robots" content="noindex/.test(D), D.includes("location.replace('../' + (m ? '#t=' + m[1] : ''))"), /fetch\(|firebase/.test(D)], ['공유받은 회의록', '교역자 계정으로 로그인해서 열어요', 'https://block7.my/meet/t/', true, true, false]); }
  // ── ⑩ 고쳐서 제안 · 반영(3단계): 싣는 꼴 · 줄 찾기 · 새어 나가지 않기
  { const id = 'cabcdefgh1234', base = { k: 'c', by: 'u2', em: 'A@b.co', at: 5 }, sg = o => MC.replyOf(id, { ...base, c: 'sg_k1', t: J({ f: 'text', a: '저녁 7시', b: '저녁 6시', why: ' 일찍 ', ...o }) }), sa = (t, c = 'sa_' + id) => MC.replyOf('ca' + id.slice(1), { ...base, by: 'hb', c, t });
    sc.eq('⑩ 제안과 답은 댓글 칸에 실려 오고 앞글자로 갈림 · 댓글은 그대로 댓글', [sg({}).k, sg({}).g.c, sg({}).g.b, sg({}).g.why, sa('{"v":"y","t":"네"}').a, sa('{"v":"y"}').i, MC.replyOf(id, { ...base, c: 'k1', t: '{"f":"text"}' }).k], ['s', 'k1', '저녁 6시', '일찍', { v: 'y', at: 5, t: '네' }, id, 'c']);
    sc.eq('⑩ 남이 쓴 글: 모르는 꼴 · 깨진 글 · 달라진 것 없음은 버림(댓글로도 안 보임)', [sg({ f: 'title' }), sg({ b: '저녁 7시' }), sg({ a: '', b: '  ' }), MC.replyOf(id, { ...base, c: 'sg_k1', t: '{' }), MC.replyOf(id, { ...base, c: 'sg_"><b>', t: '{}' }), sa('{"v":"x"}'), sa('{"v":"y"}', 'sa_짧')], [null, null, null, null, null, null, null]);
    sc.eq('⑩ 고치는 제안은 줄 하나를 줄 하나로(숨은 줄이 따라 들어오지 않게) · 더하기는 여러 줄', [sg({ b: '저녁 6시\n몰래 넣은 줄' }).g.b, sg({ a: '', aft: '앞줄', b: '하나\n\n둘' }).g.b], ['저녁 6시 몰래 넣은 줄', '하나\n둘']);
    const t = MC.teamOf('A'.repeat(22), { o: 'hb', on: true, ppl: J([{ id: 'p1', own: true }]), j: J({ title: 't', cards: [] }), sg: [sg({}).g, { id: 'x' }], sa: { [id]: { v: 'n', at: 1 }, 엉뚱: { v: 'y' } } }); sc.eq('⑩ 이 기기에 적어 둔 모습에서도 되살아남', [t.sg.length, t.sa, MC.same(MC.teamOf(t.id, { ...t, j: t.snap }), t)], [1, { [id]: { v: 'n', at: 1, t: '' } }, true]);
    const cut = (a, b) => { const i = APP.indexOf(a); return APP.slice(i, APP.indexOf(b, i)); }, line = a => { const i = APP.indexOf(a); return APP.slice(i, APP.indexOf('\n', i)); }, F = new Function(cut('const TABW = ', 'const isSep') + line('const MF = ') + line('const put = ') + "const autoPaint = (t, m) => m;" + cut('/* 글 견주기 */', '/* 달라진 곳 그리기') + 'return {sgDiff, sgAt, sgPut};')();
    const c = (text, note = '') => ({ t: 'item', text, tm: '.'.repeat(text.length), note, nm: 'd'.repeat(note.length) }), D = (a, b) => F.sgDiff('text', a, b, true).map(g => [g.a, g.aft, g.b]);
    sc.eq('⑩ 달라진 줄만 제안이 됨: 고침 · 더함 · 뺌 · 제목은 빠지지 않음', [D('제목\n가나다라 하나\n둘째', '제목\n가나다라 두나\n둘째'), D('제목\n가나', '제목\n새 줄\n가나'), D('제목\n가나다\n마바사', '제목\n마바사'), D('제목 글\n가나', '가나')], [[['가나다라 하나', '', '가나다라 두나']], [['', '제목', '새 줄']], [['가나다', '', '']], []]);
    const g = { f: 'note', a: '>> 초 준비 12/24', b: '>> 초 준비 12/23' }, at = n => (r => [r.st, r.nb])(F.sgAt(c('제목', n), g)); sc.eq('⑩ 줄은 글로 찾음: 뒤에 완료가 붙어도 그 토막만 · 이미 그렇게 됨 · 그사이 바뀜 · 없어짐', [at('>> 초 준비 12/24 >> 완료'), at('>> 초 준비 12/23')[0], at('>> 초 준비 12/26')[0], at('>> 버스 빌리기')[0]], [['ok', '>> 초 준비 12/23 >> 완료'], 'same', 'moved', 'gone']);
    const run = (a, b, ord = l => l) => { const k = c(a); ord(F.sgDiff('text', a, b, true)).forEach(g => F.sgPut(k, g)); return k.text; }, W = [['제목\n버스 빌리기\n간식 준비', '제목\n장소 예약\n안내문 인쇄\n간식 준비'], ['제목\n첫 줄\n끝 줄', '제목\n추가\n첫 줄\n추가\n끝 줄'], ['제목\n가나다 하나\n라마바', '제목\n가나다 둘셋\n새 줄\n라마바'], ['제목\n빼는 줄', '제목\n전혀 새것\n또 새것'], ['제목\n같은 줄\n가운데\n같은 줄\n끝', '제목\n같은 줄\n가운데\n같은 줄\n사이\n끝']];
    sc.eq('⑩ 모두 반영하면 고친 그대로: 빼면서 더함 · 같은 글을 두 자리에 · 고친 줄 밑에 더함(차례를 거꾸로 눌러도)', [W.map(([a, b]) => run(a, b) === b), W.map(([a, b]) => run(a, b, l => l.reverse()) === b)], [W.map(() => true), W.map(() => true)]);
    { let bad = 0, sd = 11; const R = n => (sd = (sd * 1103515245 + 12345) % 2147483648) % n, V = ['버스 두 대 빌리기', '간식은 과일로', '저녁 7시 모임', '저녁 6시 모임', '장소 예약하기', '안내문 인쇄', '의자 서른 개', '음향 점검']; for (let q = 0; q < 1500; q++) { const pick = () => ['제목', ...V.filter(() => R(2))].join('\n'), a = pick(), b = pick(); if (run(a, b) !== b) bad++; } sc.eq('⑩ 아무렇게나 고친 1500판: 모두 반영하면 언제나 고친 글과 같음', bad, 0); }
    const x = c('제목', '첫 줄\n나만 아는 줄\n>> 초 준비 12/24'); x.nm = 'ddd.' + '.'.repeat(8) + 'd'.repeat(x.note.length - 12); F.sgPut(x, g); F.sgPut(x, g); sc.eq('⑩ 반영은 그 줄만 · 두 번 해도 한 번 · 글과 색의 길이가 같고 나만 아는 줄은 색이 안 붙음', [x.note, x.nm.length === x.note.length, /[^.]/.test(x.nm.slice(4, 11))], ['첫 줄\n나만 아는 줄\n>> 초 준비 12/23', true, false]);
    sc.eq('⑩ 답은 만든 사람이 쓴 것만 · 답과 복사본은 한 트랜잭션 · 끈 공유의 제안은 세지 않음 · 쓰던 제안은 계정을 나가면 비움', [/else if \(y\.by === s\.o && y\.id === sgAid\(y\.i\)\) sa\[y\.i\] = y\.a;/.test(APP), /ops\.forEach\(o => t\.set\(rCol\(s\)\.doc\(sgAid[^\n]*if \(now\) t\.update\(shRef\(s\)/.test(APP), /const sgWait = m => A\.shl\.filter\(s => isT\(s\) && s\.on && /.test(APP), /function wipe\(\)[^\n]*S\.sgD = \{\}/.test(APP)], [true, true, true, true]);
    sc.eq('⑩ 내려 읽는 동안 제목이 있는 위쪽 줄은 바탕을 걷지 않음(HB 12/25 글자 겹침) · 바탕은 흐림에 기대지 않음', [HTML.includes('#app.faint .bar:not(.lh,.tt)::before{opacity:0}'), /#app\.faint \.bar [.]/.test(HTML), /\.bar::before\{[^}]*backdrop-filter/.test(HTML), /"\(hd\|vwh\)"\/\.test\(h\) \? 'bar tt' : 'bar'/.test(APP)], [true, false, false, true]); }
  sc.eq('⑥ 회의를 지우는 길은 하나(del 표지) · 계정 문서를 지우지 않음', [(APP.match(/\{del:true\}/g) || []).length, /\.collection\('m'\)[^;]*\.delete\(/.test(APP)], [1, false]);
  sc.eq('⑥ 쓰는 칸은 길게 눌러도 글을 고를 수 있음 · 손짓 동안 나머지는 잠금', [/\.holding :not\(textarea\):not\(input\)/.test(HTML), /\.tch textarea,\.tch input\{-webkit-user-select:text/.test(HTML)], [true, true]);
  sc.eq('⑥ 앱 파일(아이콘 · 차림표 · 오프라인)이 있음', ['manifest.json', 'sw.js', 'icon-32.png', 'icon-64.png', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-mask-512.png', 'logo-96.png'].map(n => fs.existsSync(path.join(ROOT, 'meet', n))), Array(9).fill(true));
  { let go; const db = {}, e = MC.makeEngine({ now: () => 1, changed: () => { }, tx: async (id, f) => { const r = f(null); await new Promise(r => { go = r; }); db[id] = r.doc; return r; } }); e.put(MC.normDoc(MC.docOf({ id: 'm1', title: '앞 계정', date: '2027-03-02', cards: [] })), null); const p = e.pushAll(); await null; e.clear(); go(); await p;
    sc.eq('③ 보내는 중에 로그아웃: 계정에는 닿고, 늦게 온 답이 비운 엔진(다음 계정)에 섞이지 않음', [!!db.m1, Object.keys(e.docs).length, Object.keys(e.base).length], [true, 0, 0]); }
  /* 뒤섞기: 세 기기가 아무 때나 더하고 · 고치고 · 지우고, 보내기는 늦거나 끊긴다. 끝에는 모두 같고, 지우지 않은 안건은 하나도 안 빠진다.
     홀수 판은 '적혔는데 답만 끊긴' 때까지: 더한 기기는 그것이 계정에 닿았는지 모르므로, 그때 다른 기기가 지운 것은 살리는 쪽으로 둔다(글을 잃지 않는 쪽) */
  { let seed = 7; const R = n => { let t = seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) % n; }, bad = [];
    for (let round = 0; round < 200; round++) {
      const db = {}, live = new Set(), dead = new Set(), mine = new Set(), own = {}, said = [], sleep = n => new Promise(r => { let i = n; const f = () => i-- > 0 ? setImmediate(f) : r(); f(); });
      const tx = async (id, f) => { await sleep(R(4)); for (let k = 0; k < 5; k++) { const c = db[id], r = f(c ? JSON.parse(J(c)) : null); await sleep(R(3)); if (R(9) === 0) throw Object.assign(new Error('x'), { code: 'unavailable' }); if (db[id] !== c) continue; if (r.write) db[id] = JSON.parse(J({ rev: r.rev, doc: r.doc })); await sleep(R(3)); if (round % 2 && R(9) === 0) throw Object.assign(new Error('답이 안 옴'), { code: 'unavailable' }); return { rev: r.rev, doc: r.doc }; } throw Object.assign(new Error('겹침'), { code: 'aborted' }); };
      const E3 = [0, 1, 2].map(() => MC.makeEngine({ tx, now: () => 1e12, changed: () => { } })), P = [], base = MC.normDoc(MC.docOf({ id: 'm1', title: '뒤섞기', date: '2027-03-02', cards: [{ id: 'c0', t: 'item', text: '처음', tm: '..' }] })); E3[0].put(base, null); await E3[0].pushAll().catch(() => { }); live.add('c0');
      for (let k = 0; k < 40; k++) { const w = R(3), e = E3[w], d = e.docs.m1; if (R(3) && d) { const n = JSON.parse(J(d)), a = R(10); if (a < 5) { const id = 'n' + round + '_' + k; n.cards[id] = { t: 'item', text: id, tm: '.'.repeat(id.length) }; n.ord.splice(R(n.ord.length + 1), 0, id); live.add(id); own[id] = w; } else if (a < 7 && n.ord.length > 1) { const id = n.ord.filter(i => i !== 'c0')[R(n.ord.length - 1)]; delete n.cards[id]; n.ord = n.ord.filter(i => i !== id); dead.add(id); if (own[id] === w) mine.add(id); } else if (a < 8 && n.ord.length) n.cards[n.ord[R(n.ord.length)]].st = ['done', 'hold', 'wait'][R(3)]; else if (n.cards.c0) { const c = n.cards.c0, w2 = '\n- 줄' + k + '번'; if (R(2)) { c.text += w2; c.tm += 'r'.repeat(w2.length); } else { c.text = c.text.slice(0, 2) + w2 + c.text.slice(2); c.tm = c.tm.slice(0, 2) + 'r'.repeat(w2.length) + c.tm.slice(2); } said.push('줄' + k + '번'); } const nd = MC.normDoc(n); e.put(nd, MC.normDoc(d)); }
        if (R(3) === 0) P.push(e.pushAll().catch(() => { })); if (R(4) === 0 && db.m1) e.pull('m1', JSON.parse(J(db.m1))); await sleep(R(3)); }
      await Promise.all(P); for (let k = 0; k < 60; k++) for (const e of E3) { await e.pushAll().catch(() => { }); if (db.m1) e.pull('m1', JSON.parse(J(db.m1))); }
      const at = E3.map(e => e.docs.m1), miss = [...live].filter(i => !dead.has(i) && !at[0].cards[i]), back = [...(round % 2 ? mine : dead)].filter(i => at[0].cards[i]), c0 = at[0].cards.c0, txt = c0 ? said.map(w => [w, c0.text.split(w).length - 1]).filter(x => x[1] !== 1) : []; if (c0 && c0.tm.length !== c0.text.length) txt.push('색 길이'); if (txt.length || !MC.same(at[0], at[1]) || !MC.same(at[1], at[2]) || miss.length || back.length || E3.some(e => e.dirty().length)) bad.push({ round, txt, miss, back, same: MC.same(at[0], at[1]) && MC.same(at[1], at[2]) });
    }
    sc.eq('③ 세 기기 뒤섞기 200판: 늦고 끊겨도 끝에는 모두 같고 · 빠진 안건 0 · 되살아난 안건 0 · 한 칸에 함께 쓴 줄도 하나씩만', bad.slice(0, 3), []); }
  // ── ⑪ 1231: 한 화면 회의(하위 안건 · 치움 · 배치 · 글자 서식 · ON AIR 줄) · 할 일 표시
  { const old = { id: 'm1', title: '봄 소풍', date: '2030-03-01', ord: ['c1', 'c2'], cards: { c1: { t: 'item', f: '행사', g: 'todo', text: '날짜', tm: '..', note: '하나\n둘', nm: 'dd.x' }, c2: { t: 'item', f: '행사', g: 'prep', text: '간식', tm: '..', src: 'live' } } }, B = MC.normDoc(old), ui = MC.cardUi('c1', B.cards.c1), F = String.fromCharCode(0xE001);
    sc.eq('⑪ 예전 회의: 새 칸 없이 읽고, 그대로 적으면 새 칸이 생기지 않음(열어 보기만 해서는 안 바뀜) · 회의 중 안건은 줄마다 표시', [Object.keys(B.cards.c1).filter(k => ['up', 'tf', 'nf', 'lv', 'dn', 'dk'].includes(k)), ui.lv, MC.cardUi('c2', B.cards.c2).lv, MC.same(MC.docOf({ ...B, cards: ['c1', 'c2'].map(i => MC.cardUi(i, B.cards[i])) }), B)], [[], { text: '0', note: '00' }, { text: '1', note: '0' }, true]);
    const X = MC.normDoc({ ...B, ly: { v: 'grid' }, cards: { c1: { ...B.cards.c1, lv: { note: '01' }, nf: F + F + '..', dn: 5, dk: 'w' }, c2: { ...B.cards.c2, up: 'c1' } } }), raw = JSON.parse(J(old)); raw.cards.c1.note = '하나\n둘\n셋'; raw.cards.c1.nm = 'dd.x..'; const H = MC.heal(raw, MC.normDoc(raw), X);
    sc.eq('⑪ 옛 판이 모르는 칸을 버리고 적은 글(v 없음): 바탕에서 되살리고 새 글은 그대로 · 표식은 줄을 따라감 · v 2 는 지운 것으로 봄', [H.cards.c1.note, H.cards.c1.dn, H.cards.c1.dk, H.cards.c2.up, H.ly.v, H.cards.c1.lv, H.cards.c1.nf, MC.heal({ ...raw, v: 2 }, MC.normDoc(raw), X).ly], ['하나\n둘\n셋', 5, 'w', 'c1', 'grid', { note: '010' }, F + F + '....', undefined]);
    const wr = (n, nm, o) => MC.normDoc({ ...X, cards: { ...X.cards, c1: { ...X.cards.c1, note: n, nm, ...o } } }), a = wr('A줄\n하나\n둘', '...dd.x', { lv: { note: '101' }, nf: '...' + F + F + '..' }), b = wr('하나\n둘\nB줄', 'dd.x.nn', { lv: { note: '010' }, nf: F + F + '.....' }), M = MC.merge3(X, a, b).cards.c1;
    sc.eq('⑪ 두 기기가 함께: 색 · 서식 · ON AIR 줄이 제 글자를 따라감', [M.note, M.nm, M.nf, M.lv], ['A줄\n하나\n둘\nB줄', '...dd.x.nn', '...' + F + F + '.....', { note: '1010' }]);
    const ly = (p, q) => MC.merge3({ ...X, ly: { v: 'grid', pk: { 가: 'd' }, g: { l: { 가: 1 } } } }, { ...X, ly: { v: 'grid', pk: { 가: 'd', ...p }, g: { l: { 가: 2 } } } }, { ...X, ly: { v: 'free', pk: q, g: { l: { 가: 1 }, m: { 가: 3 } } } }).ly;
    sc.eq('⑪ 배치는 칸마다: 서로 다른 분야를 치워도 둘 다 · 너비마다 따로 · 꺼낸 것은 꺼낸 채', ly({ 나: 'w' }, { 다: 'w' }), { v: 'free', pk: { 나: 'w', 다: 'w' }, g: { l: { 가: 2 }, m: { 가: 3 } } });
    { const r = (y, h) => ({ x: 0, y, w: 4, h }), L = (g, w) => MC.normDoc({ ...X, ly: { v: 'grid', g: { l: g }, w: { l: w } } }), f = (a, b, W = 900) => ({ W, it: { 가: r(0, a), 나: r(9, b) } }), O = L({ 가: r(0, 5), 나: r(5, 5) }, f(5, 5)), P = L({ 가: r(0, 8), 나: r(5, 5) }, f(8, 5)), Q = L({ 가: r(0, 5), 나: r(5, 9), 다: r(14, 4) }, f(5, 9)), Z = MC.merge3(O, P, Q).ly, V = MC.merge3(O, P, L({ 가: r(0, 5) }, f(6, 9, 1200))).ly;
      sc.eq('⑪ 같은 너비에서 두 기기가 다른 카드를 옮겨도 둘 다 · 어느 쪽부터 합쳐도 · 없앤 자리는 없어짐 · 프리는 잰 너비가 다르면 한쪽을 통째로', [Object.values(Z.g.l).map(q => q.h), Object.values(Z.w.l.it).map(q => q.h), MC.same(Z, MC.merge3(O, Q, P).ly), Object.keys(V.g.l), [900, 1200].includes(V.w.l.W) && MC.same(V.w.l, V.w.l.W === 900 ? f(8, 5) : f(6, 9, 1200))], [[8, 9, 4], [8, 9], true, ['가'], true]); }
    { const r = (y, h) => ({ x: 0, y, w: 4, h }), L = (g, w, v = 'grid', y = 'stack') => MC.normDoc({ ...X, ly: { v: y, g: { l: { 가: r(0, 5) } }, a: { v, g: { l: g }, w: { l: { W: 900, it: w } } } } }), O = L({ 'co-d': r(0, 5), 'co-n': r(5, 5) }, { 'co-d': r(0, 5) }), P = L({ 'co-d': r(0, 8), 'co-n': r(5, 5) }, { 'co-d': r(3, 5) }, 'free'), Q = L({ 'co-d': r(0, 5), 'co-n': r(5, 9) }, { 'co-d': r(0, 5), 'co-n': r(9, 4) }, 'grid', 'free'), Z = MC.merge3(O, P, Q).ly;
      sc.eq('⑪ 회의 후 배치(ly.a)도 칸마다: 두 기기가 다른 색 묶음을 옮겨도 둘 다 · 어느 쪽부터 합쳐도 · 회의 전 배치와 섞이지 않음 · 한쪽에만 있어도 남음', [Z.v, Z.a.v, Z.a.g.l['co-d'].h, Z.a.g.l['co-n'].h, Object.keys(Z.a.w.l.it).length, Object.keys(Z.g.l), MC.same(Z, MC.merge3(O, Q, P).ly), MC.same(MC.merge3(X, X, Q).ly, Q.ly)], ['free', 'free', 8, 9, 2, ['가'], true, true]); }
    sc.eq('⑪ 이상한 값은 버림 · 색 길이처럼 서식 길이도 글과 같게', (c => [c.up, c.dn, c.dk, c.nf, c.lv])(MC.normDoc({ ...old, cards: { ...old.cards, c1: { ...old.cards.c1, up: 3, dn: 'x', dk: 'w', nf: '\uffff'.repeat(9), lv: 'x' } } }).cards.c1), [undefined, undefined, undefined, undefined, undefined]);
    sc.eq('⑪ 계정의 고른 것(기본 회의 요일 · 제목 크기 · 배운 이름): 늦게 고른 것이 남음 · 어느 쪽부터 합쳐도 · 이상한 것은 버림', [MC.useMerge({ pf: { wdy: { v: '2', at: 5 }, ttl: { v: 'big', at: 9 } } }, { pf: { wdy: { v: '3', at: 7 }, ttl: { v: 'sm', at: 1 }, x: { v: 1, at: 1 } } }).pf, MC.same(MC.useMerge({ pf: { a: { v: '1', at: 1 } } }, { pf: { a: { v: '2', at: 1 } } }), MC.useMerge({ pf: { a: { v: '2', at: 1 } } }, { pf: { a: { v: '1', at: 1 } } }))], [{ ttl: { v: 'big', at: 9 }, wdy: { v: '3', at: 7 } }, true]);
    sc.eq('⑪ 줄 맨 앞 표시는 글로 치지 않음 · 나가는 복사본의 셈 판(tv)과 함께 맡은 분', [['☐ 표 사기', '- ➤ 전화', '  • ✔ 끝', '☑'].map(MC.lineBare), (c => [c.tv, c.td])(MC.snapNorm({ title: 't', date: '2030-03-01', cards: [{ id: 'k1', t: 'item', text: 'x', td: [{ i: 't1', w: 'p1', o: ['p2', '"<x>'] }], tv: 2 }] }).cards[0])], [['표 사기', '전화', '끝', ''], [2, [{ i: 't1', w: 'p1', o: ['p2'] }]]]);
    const f1 = (n, e) => { const i = APP.indexOf(n); return APP.slice(i, APP.indexOf(e, i) + e.length); }, bx = new Function('MC', 'TABW', 'MAXD', 'pl', f1('const BXR = ', '\n') + f1('function bxFix(t, m) {', '\n}\n') + 'return bxFix;')(MC, 2, 9, l => { const h = /^(\s*(?:[-•]\s)?)([☐☑➤✔] ?)?/.exec(l); return { n: h[0].length, k: (h[2] || '').trim(), x: l.slice(h[0].length) }; });
    sc.eq("⑪ '[]' 는 줄 어디에 써도 맨 앞 네모로 · 색은 글자를 따라감 · 다른 대괄호는 그대로", [bx('- 표 [] 사기', 'dddddddddd'), bx('[x] 끝냄', '').t, bx('[메모] a[1] 확인', '')].map(x => x && x.t !== undefined ? [x.t, x.m.length === x.t.length] : x), [['- ☐ 표 사기', true], '☑ 끝냄', null]);
    sc.eq("⑪ '>>' 는 한 일 기록(HB 12/31): 색은 언제나 실행함 · 할 일 셈은 네모와 @이름 · 예전 복사본만 예전 셈", [/if \(g\.nx && g\.col === '\.'\)/.test(APP), /if \(c\.td && c\.tv !== 2\) return todos0\(c\);/.test(APP)], [true, true]); }
    /* 2-6 줄 간격 · 카드 간격(sp) */
    { const base = MC.docOf({ id: 'm9', title: '가', cards: [] }), A = Object.assign({}, base, { sp: { l: 120 } }), B = Object.assign({}, base, { sp: { g: 200 } });
      sc.eq('⑫ 간격: 안 만졌으면 적지 않음 · 적은 것은 다시 읽어도 남음', ['sp' in base, MC.normDoc(A).sp.l], [false, 120]);
      const m = MC.merge3(base, A, B).sp || {}; sc.eq('⑫ 간격: 한 기기는 줄, 다른 기기는 카드를 바꿔도 둘 다 남음', [m.l, m.g], [120, 200]);
      const old = v => Object.assign(JSON.parse(J(base)), { v }), H = v => (MC.heal(old(v), MC.normDoc(old(v)), A).sp || {}).l || 0;
      sc.eq('⑫ 간격: 모르는 옛 판(v 3)이 적은 글은 되살림 · 새 판이 처음대로 돌린 것은 그대로', [H(3), H(4)], [120, 0]); }
    /* ⑬ 안건에 붙인 것(mo): 먼데이에서 옮겨 온 그림 · 파일 · 링크 · 항목 · 출처 */
    { const M0 = MC.normDoc({id:'m9', title:'가', date:'2030-03-02', ord:['c1'], cards:{c1:{t:'item', f:'행사', text:'하나', mo:[{k:'link', u:'https://example.com/a', n:'자료'}]}}}), add = (d, x, t) => { const o = JSON.parse(JSON.stringify(d)); o.cards.c1.mo = (o.cards.c1.mo || []).concat(x); if (t) o.cards.c1.text = o.cards.c1.tm = t; if (t) o.cards.c1.tm = '.'.repeat(t.length); return MC.normDoc(o); }, K = d => (d.cards.c1.mo || []).map(a => a.k).sort().join();
      sc.eq('⑬ 붙인 것은 저장되고 화면으로 돌아옴', [K(M0), MC.cardUi('c1', M0.cards.c1).mo.length, 'mo' in MC.cardUi('c2', {t:'item', text:'둘'})], ['link', 1, false]);
      const a = add(M0, [{k:'img', a:'11', n:'그림'}]), b = add(M0, [{k:'item', i:'22', n:'일'}], '하나 둘'); sc.eq('⑬ 두 기기가 따로 붙이면 둘 다 남음', K(MC.merge3(M0, a, b)), 'img,item,link');
      const c = JSON.parse(JSON.stringify(M0)); delete c.cards.c1.mo; const d = MC.normDoc(c); sc.eq('⑬ 한쪽이 뺀 것은 빠지고 다른 쪽이 붙인 것은 남음', K(MC.merge3(M0, d, a)), 'img');
      const o4 = Object.assign(JSON.parse(JSON.stringify(c)), {v:4}); sc.eq('⑬ 모르는 옛 판(v 4)이 버린 것은 되살리고, 새 판이 뺀 것은 그대로', [K(MC.heal(o4, MC.normDoc(o4), M0)), K(MC.heal(Object.assign({}, o4, {v:5}), d, M0))], ['link', '']);
      sc.eq('⑬ 공유 복사본에는 나가지 않음', JSON.stringify(MC.snapNorm({title:'가', cards:[Object.assign({id:'c1'}, M0.cards.c1)]})).includes('example.com'), false); }
    /* ⑭ 전사문에서 온 줄(카드의 sr)과 넣은 묶음(회의의 tp) — v 6 */
    { const v = (b, n) => ({b, n}), ui = MC.cardUi('c1', {t:'item', f:'행사', text:'안건\n• 하나 둘\n• 셋', note:'☐ 표 사기'}); ui.sr = {text:[0, v('t1', [3]), 0], note:[v('t1', [5, 7])], otext:ui.text, onote:ui.note};
      const M = MC.docOf({id:'m9', title:'가', date:'2030-03-02', cards:[ui], tp:[{id:'t1', at:'03/02 10:00', ops:[{o:'ln', id:'c1', x:'☐ 표 사기', f:'note'}], out:[{id:'l1', x:'나중'}], fx:[], made:{}, nm:{}, rd:{segs:[{i:1, x:'원문 글'}]}, sus:[1]}]}), cp = d => JSON.parse(JSON.stringify(d)), K = d => (d.cards.c1.sr || []).map(e => e.k + ':' + e.n.join()).join('|'), ed = (d, f) => { const o = cp(d); f(o, o.cards.c1); for (const q of ['text', 'note']) o.cards.c1[q === 'text' ? 'tm' : 'nm'] = '.'.repeat((o.cards.c1[q] || '').length); return MC.normDoc(o); };
      sc.eq('⑭ 줄의 글로 적음 · 원문은 회의 글에 없음 · 판 6', [K(M), JSON.stringify(M).includes('원문 글'), M.v, 'sus' in M.tp[0]], ['하나 둘:3|표 사기:5,7', false, 6, false]);
      const u = MC.cardUi('c1', M.cards.c1); sc.eq('⑭ 화면으로 펴면 줄마다 한 칸 · 다시 적어도 같음(열어 보기만 해서는 안 바뀜)', [u.sr.text, u.sr.note, MC.same(MC.cardDoc(u), M.cards.c1), MC.same(MC.normDoc(cp(MC.normDoc(M))), MC.normDoc(M))], [[0, v('t1', [3]), 0], [v('t1', [5, 7])], true, true]);
      const A = ed(M, (o, c) => { c.text = '안건\n• 맨 위 새 줄\n• 하나 둘\n• 셋'; }), B = ed(M, (o, c) => { c.note = '☑ 표 사기\n더한 줄'; c.sr.push({f:'n', k:'더한 줄', b:'t2', n:[9]}); o.tp.push({id:'t2', ops:[], out:[], fx:[], made:{}, nm:{}}); }), C = MC.merge3(M, A, B); sc.eq('⑭ 두 기기가 따로 고쳐도 줄을 따라감 · 네모를 체크해도 이어짐 · 묶음은 둘 다', [K(C), C.tp.map(b => b.id).join(), MC.same(C, MC.merge3(M, A, B)), K(MC.merge3(M, B, A)).split('|').length], ['하나 둘:3|표 사기:5,7|더한 줄:9', 't1,t2', true, 3]);
      const D = ed(M, (o, c) => { c.text = '안건\n• 셋'; }); sc.eq('⑭ 줄을 지우면 표도 사라짐', K(D), '표 사기:5,7'); const U = ed(M, (o, c) => { delete o.tp; delete c.sr; }); sc.eq('⑭ 한 기기에서 되돌린 것은 합쳐도 돌아오지 않음', [K(MC.merge3(M, U, A)), MC.merge3(M, U, A).tp], ['', undefined]);
      const X = ed(M, o => { o.tp[0].out = []; o.tp[0].ops.push({o:'ln', id:'c1', x:'가', f:'note'}); }), Y = ed(M, o => { o.tp[0].fx = [{a:'가', b:'나'}]; o.tp[0].out.push({id:'l2', x:'둘'}); }), Z = MC.merge3(M, X, Y).tp[0]; sc.eq('⑭ 같은 묶음을 둘이 만져도 하나씩 합침', [Z.out.map(q => q.id).join(), Z.ops.length, Z.fx.length], ['l2', 2, 1]);
      const o5 = cp(M); o5.v = 5; delete o5.tp; delete o5.cards.c1.sr; const h = MC.heal(o5, MC.normDoc(o5), M); sc.eq('⑭ 모르는 옛 판(v 5)이 버린 것은 되살림', [K(h), h.tp.length, K(MC.heal(Object.assign({}, o5, {v:6}), MC.normDoc(o5), M))], ['하나 둘:3|표 사기:5,7', 1, '']);
      sc.eq('⑭ 공유 복사본에는 나가지 않음', /"sr"|"tp"|나중/.test(JSON.stringify(MC.snapNorm({title:'가', tp:M.tp, cards:[Object.assign({id:'c1'}, M.cards.c1)]}))), false); }
  // ⑮ 리뷰에서 지적한 경로를 실제 앱 함수로 시험한다. 저장소와 네트워크만 흉내 낸다.
  const section = (start, end) => {
    const i = APP.indexOf(start), j = APP.indexOf(end, i);
    if (i < 0 || j < 0) throw new Error('시험할 구역을 찾을 수 없음: ' + start);
    return APP.slice(i, j);
  };
  const runApp = (code, globals, result) => vm.runInNewContext(code + '\n' + result, globals);
  {
    const cp = {nw:1, b:'10', g:'g1', n:'새 안건', t:'@준비팀 첫 줄\n둘째 줄', pk:{준비팀:'t3'}};
    const MW = {cp, q:{k:'up', c:cp, rid:'create001'}, dr:{nw10:{n:cp.n, t:cp.t}}, got:{}, js:{}};
    const board = {its:[], ld:{}}, item = {id:'55', ups:[]}, requests = [], saved = {};
    const {wPost} = runApp(section('const wDk =', '\nfunction cpKeep') +
      section('const wAtl =', '\n/* ----- 확인 판') +
      section('async function wPost()', '\n/* ----- 크게 보기'), {
      MW, A:{uid:'u1'}, MP:{t3:'준비팀'}, wN:() => '준비팀', LS_MD:'draft',
      lsSet:(k, v) => { saved[k] = JSON.parse(v); },
      wCall:async (path, body) => {
        requests.push(body);
        return body.op === 'nw' ? {id:'55', half:1} : {id:'77'};
      },
      mwQd() {}, wNow:() => '2030-03-02', wIt:() => item, wB:() => board,
      mwItem() {}, wComp:c => { MW.cp = c; }, mwDraw() {}, toast() {},
      wI:() => item, wSnSet() {}, RW:{top:() => null}, setTimeout() {}
    }, '({wPost})');
    await wPost();
    sc.eq('⑮ 새 항목의 첫 글 실패: 저장된 초안과 작성창이 새 항목의 글을 보존', [
      saved.draft['55'], MW.cp.i, MW.cp.t, MW.cp.pk
    ], [cp.t, '55', cp.t, cp.pk]);
    sc.eq('⑮ 새 항목의 첫 글 요청에 팀 번호와 이름이 그대로 전달됨', requests[0].at, [{id:'t3', n:'준비팀'}]);
    MW.q = {k:'up', c:MW.cp, rid:'retry0001'};
    await wPost();
    sc.eq('⑮ 첫 글 재시도는 이미 만든 항목에만 쓰고 성공하면 초안을 비움', [
      requests.map(b => b.op), requests[1].i, requests[1].t, requests[1].at, saved.draft, MW.cp, MW.q
    ], [['nw', 'up'], '55', cp.t, [{id:'t3', n:'준비팀'}], {}, null, null]);
  }
  {
    let stored = '{}', release;
    const first = new Promise(resolve => { release = resolve; }), copied = [];
    const {wKeep, wKeepGo, wKL} = runApp(section('const wKL =', '\n/* ---------- 가벼운 먼데이: 화면'), {
      LS_MK:'keep', T0:null, MW:{st:'ok'}, A:{uid:'u1'}, MA:{}, navigator:{onLine:true},
      wJ:() => JSON.parse(stored), lsSet:(k, v) => { stored = v; },
      wFresh:() => '', wCall:async () => ({type:'application/pdf'}),
      wFPut:async id => { copied.push(id); if (id === '11') await first; }
    }, '({wKeep, wKeepGo, wKL})');
    stored = '{"11":0}';
    const copying = wKeepGo();
    await null;
    wKeep('12');
    wKeep('13');
    sc.eq('⑮ 첫 첨부 복사 중 추가한 두 파일도 대기열에 저장됨', Object.keys(wKL()), ['11', '12', '13']);
    release();
    await copying;
    sc.eq('⑮ 복사 중 추가한 파일까지 한 번씩 복사한 뒤 대기열을 비움', [copied, wKL()], [['11', '12', '13'], {}]);
  }
  {
    const {tpDay, tpPrompt} = runApp(section('function tpDay(', '\n// AI 가 준 글'), {
      MC, TODAY:new Date(2030, 2, 2), fieldsOf:() => [], FIELDS:() => [],
      TPRULE:[], items:() => [], wd:() => ''
    }, '({tpDay, tpPrompt})');
    const rd = {date:'2030-02-28', segs:[]}, m = {date:'2030-03-03'}, form = {rd, date:'2030-03-09'};
    const promptDate = (r, meeting, day) => /회의한 날은 ([\d-]+)/.exec(tpPrompt(r, meeting, {}, '', day))[1];
    sc.eq('⑮ 상대 기한의 기준: 고른 기존 회의, 새 회의, 전사문, 오늘 순으로 해당 날짜를 씀', [
      promptDate(rd, m, tpDay(form, m)), promptDate(rd, m),
      promptDate(rd, null, tpDay(form, null)), promptDate(rd, null), promptDate({segs:[]}, null)
    ], ['2030-03-03', '2030-03-03', '2030-03-09', '2030-02-28', '2030-03-02']);
  }
  {
    const disk = new Map(), timers = new Map();
    let cloud, puts = 0, fail = true, timer = 0;
    const device = onLine => {
      const S = {fixes:[], tpMine:''}, navigator = {onLine};
      const app = runApp(section('const TPR =', '\nfunction tpDb()') +
        section('const TPF =', '\nfunction tpWipe()') +
        section('function tpSetMix(', '\n/* ----- 맥에 맡기기'), {
        T0:null, A:{uid:'u1', ready:true}, S, navigator,
        IDB:{get:async k => disk.get(k), mix:async (k, f) => { disk.set(k, f(disk.get(k))); }},
        tpDb:() => ({mix:async (k, f) => { puts++; if (fail) throw new Error('끊김'); cloud = f(cloud); }}),
        tpUp() {}, document:{addEventListener() {}},
        setTimeout:f => { timers.set(++timer, f); return timer; }, clearTimeout:k => timers.delete(k)
      }, '({fixSave, tpLoad, tpSaveNow, tpWake, TPQ})');
      return {S, navigator, ...app};
    };
    const offline = device(false);
    offline.S.fixes.push({a:'해운데', b:'해운대'});
    offline.S.tpMine = '할 일은 한 줄씩';
    offline.fixSave();
    for (const f of [...timers.values()]) await f();
    const pending = disk.get('tp|u1').sd;
    sc.eq('⑮ 오프라인에서 이름과 규칙을 고치면 업로드 대기 표시가 기기에 저장됨', [pending > 0, puts], [true, 0]);
    const restarted = device(false);
    await restarted.tpLoad('u1');
    sc.eq('⑮ 정리 중인 전사문이 없어도 다시 열면 이름, 규칙, 대기 표시를 복원', [
      restarted.S.fixes, restarted.S.tpMine, restarted.TPQ.sd
    ], [offline.S.fixes, offline.S.tpMine, pending]);
    restarted.navigator.onLine = true;
    restarted.tpWake();
    await new Promise(setImmediate);
    sc.eq('⑮ 다시 연결해도 업로드 실패 시 대기 표시가 남음', [puts, restarted.TPQ.sd], [1, pending]);
    fail = false;
    restarted.tpWake();
    await new Promise(setImmediate);
    await restarted.tpSaveNow();
    const set = JSON.parse(cloud.j);
    sc.eq('⑮ 재연결 후 계정에 이름과 규칙이 올라간 뒤에만 대기 표시를 지움', [
      set.fx['해운데'][0], set.mine[0], disk.get('tp|u1').sd
    ], ['해운대', '할 일은 한 줄씩', 0]);
  }
  sc.done();
})().catch(e => { console.error(e); process.exit(1); });
