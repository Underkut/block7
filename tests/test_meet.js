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
  sc.eq('⑤ 할 일에 담당 · 기한 (직함은 뗌)', J(I).includes('>> 간식 주문하기 @바다 05/04'), true); sc.eq('⑤ 미결 → 추후 확인 · 모르는 항목도 버리지 않음', [find('사진 찍을 사람').g, J(I).includes('장소 후보 더 보기')], ['later', true]);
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
    sc.eq('⑥ 저장 칸 안내(규칙 글)로 가는 길은 모두 관리자 판정을 거침 · 이메일을 적지 않음', [(APP.match(/ACT\.rules\(\)|data-act="rules"|'rules' : 'set'/g) || []).length, (APP.match(/A\.st === 'rules' (?:&& !A\.dbErr )?&& ADM\(\)/g) || []).length + (APP.match(/if \(ADM\(\)\) (?:\{ )?ACT\.rules\(\)/g) || []).length, /rules\(\) \{ if \(!ADM\(\)\) return/.test(APP), /[\w.]+@(?:gmail|naver|icloud)\./.test(HTML)], [5, 5, true, false]);
    sc.eq('⑥ 두 가지 계정: 관리자 판정은 한 곳(명단) · 초안 · 필기 메모 · 메모 서식 나누기가 모두 그것을 거침 · 자료는 지우지 않음', [
      (APP.match(/const ADM = /g) || []).length, /const ADM = \(\) => STAFF\.length > 0;/.test(APP), /draftFor = m => ADM\(\) &&/.test(APP), /function vArrived\(\) \{\n\s*if \(!ADM\(\)/.test(APP),
      (APP.match(/n:'필기 메모 붙이기'/g) || []).length, (APP.match(/ADM\(\) && (?:md === 'during' && )?\{a:'m(?:emoOpen|Memo)'/g) || []).length, /many = ADM\(\) && \(/.test(APP), /memo = ADM\(\) &&/.test(APP), /memoOpen\(\) \{ if \(!ADM\(\)\) return/.test(APP), /S\.inbox = \(S\.inAll/.test(APP)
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
  sc.eq('⑥ 다른 앱 자료에 쓰지 않음 — 쓰는 곳은 meet/{uid} 와 meetShare 뿐 · 로테이션은 읽기만', [(APP.match(/\.collection\('([A-Za-z]+)'\)/g) || []).map(s => s.slice(13, -2)).filter(c => !['meet', 'm', 'h', 'in', 'rota', 'meetShare'].includes(c)), /collection\('rota'\)\.doc\(A\.uid\)\.get\(\)/.test(APP), /collection\('rota'\)[^;]*\.(set|update|delete)\(/.test(APP)], [[], true, false]);
  sc.eq('⑥ 이 기기 저장 이름은 이 앱 것만', [...new Set((APP.match(/(?:localStorage\.\w+\(|LS_\w+ = )'([^']+)'/g) || []).map(s => /'([^']+)'/.exec(s)[1]))].every(k => /^(b7meet|meet-)/.test(k)), true);
  sc.eq('⑥ 다음 단계 것(다른 앱으로 보내기)은 단추도 없음 · 공유 단추는 쓸 수 있을 때만', [/const ON = Object\.assign\(\{share:true, send:false\}/.test(APP), /mode === 'after' && shUse\(\) \?/.test(APP), /const shUse = \(\) => ON\.share && \(A\.shSt !== 'rules' \|\| ADM\(\)\);/.test(APP)], [true, true, true]);
  // ── ⑦ 공유 링크: 담은 것만 · 아는 칸만 · 문은 하나
  { const f0 = (n, e) => { const i = APP.indexOf(n); return APP.slice(i, APP.indexOf(e, i) + e.length); }, line = n => f0(n, '\n'); const mk = new Function('MC', 'P', 'fieldsOf', line('const canSh = ') + line('const dropMarks = ') + f0('function snapCard(c) {', '\n}\n') + line('const snapOf = ') + 'return snapOf;');
    const P = (c, f) => { let s = 0; return c[f].split('\n').map(t => { const e = s + t.length, k = c.nm.slice(s, e), r = { s, e, shared: /[dxen]/.test(k) }; s = e + 1; return r; }); }, snapOf = mk(MC, P, () => ['행사', '안담은분야비밀']);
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
    sc.eq('⑦ 링크 문(meet/s/): 카드는 언제나 같은 글 · 검색에 안 나옴 · 앱을 읽는 화면으로 띄움 · 오프라인 저장이 끼지 않음', [og('title'), og('url'), og('image').startsWith('https://block7.my/meet/og.png'), /name="robots" content="noindex/.test(S), /__MEET_VIEW = 1/.test(S) && /fetch\('\.\.\/index\.html'/.test(S), /includes\('\/meet\/s\/'\)\) return;/.test(sw)], ['공유받은 회의록', 'https://block7.my/meet/s/', true, true, true, true]);
    sc.eq('⑦ 읽는 화면은 로그인 · 저장 · 앱 등록을 하지 않음 · 코드는 # 뒤에만', [/VW \? viewBoot\(\) : boot\(\);/.test(APP), /if \(!T0 && !VW\) \{/.test(APP), /const DEV = VW \? 'view'/.test(APP), /'block7\.my\/meet\/s\/#' \+ s\.id/.test(APP)], [true, true, true, true]);
    sc.eq('⑦ 화면에 민감 카드라는 말이 없음(HB 12/24 빼기)', /[>'`]민감/.test(APP), false); }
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
  sc.done();
})().catch(e => { console.error(e); process.exit(1); });
