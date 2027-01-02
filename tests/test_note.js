// 노트앱(note/) — 저장의 규칙(합치기 · 맞추기 · 이력)과 산출물 점검. 글과 이름은 모두 지어낸 것
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const NC = require(path.join(ROOT, 'note/src/engine.js'));
let n = 0, bad = 0; const ok = (t, c, i) => { n++; if (!c) { bad++; console.log('✗', t, i === undefined ? '' : JSON.stringify(i).slice(0, 600)); } };
const P = '\u0100', L = (i, t, o = {}) => ({i, lv:0, b:0, q:'', t, m:P.repeat(t.length), ...o}), T = ls => ls.map(l => l.t), J = x => JSON.parse(JSON.stringify(x));
const N = (id, ls, o = {}) => ({id:'n_' + id, d:{k:'etc', title:'제목', en:'', nb:'b1', date:'2026-12-27', up:'2026-12-27T10:00', vs:[{i:'v1', n:'원본', ls}], ...o}}), ls1 = d => d.d.vs[0].ls;
/* 지난 모습. 다른 노트와 같은 앞글자, 옛 이름 없는 문서도 섞여 온다. */
{
  const day = 86400000, now = 20000 * day, d = {...N('a', [L('i', '유리 구슬')]).d, id:'a'};
  const row = (ms, name = '', body = d) => NC.histRead('a', 'note_h_a_' + ms, {nH:'n_a', j:JSON.stringify(body), ...(name && {name})});
  const old = row(now - day * 500), named = row(old.ms + 1, '파란 판');
  ok('옛 기록의 이름과 미리보기', old.name === '' && old.s === '유리 구슬' && old.at.length === 16);
  ok('다른 노트와 손상된 기록 제외', !row(now, '', {...d,id:'b'}) && !NC.histRead('a', 'note_h_a_b_' + now, {nH:'n_b',j:JSON.stringify(d)}) && !NC.histRead('a', old.key, {nH:'n_a', j:'{'}));
  const mid = now - day * 4, far = now - day * 60;
  const rows = [old, named, row(now), row(now - 1), row(mid), row(mid + 1), row(far), row(far + 1)];
  const drops = NC.histDrops(rows, now);
  ok('최근 모두, 하루·주마다 마지막, 오래된 이름 보호', NC.same(drops.sort(), [old.key, row(mid).key, row(far).key].sort()), drops);
  ok('최근 자동판은 아무리 오래돼도 보호', !NC.histDrops([old, named], now).length);
  const restore = ms => ({...row(ms), why:'restore'});
  const prior = restore(old.ms + 2), newest = restore(old.ms + 3);
  ok('1년이 지나도 최신 백업과 최신 자동판, 이름판은 각각 보호', NC.same(NC.histDrops([prior, old, newest, named], now), [prior.key]));
  ok('이전 백업은 하루 단위로 솎고 최신 백업은 따로 보관', NC.same(NC.histDrops([restore(mid), restore(mid+1), restore(mid+2), row(now)], now), [row(mid).key]));
  ok('정리 한 번 상한', NC.histDrops(Array.from({length:60}, (_, i) => row(mid + i)), now).length === 10);
  const before = {...d, title:'다음 구슬'}, plan = NC.histRestore(before, old);
  ok('30분 안에도 복원 직전 백업 필수', NC.histOf({id:'n_a',d:before},{id:'n_a',d},{n_a:now},now) === null && NC.same(JSON.parse(plan.backup), before) && NC.same(plan.next, d));
  ok('빈 글과 깨진 줄로 복원 금지', [[],[L('i','  ')],[null],[{t:4}],[L('i','',{x:'tb',g:{}})]].every(ls => !NC.histRestore(before, {...old,d:{...d,vs:[{ls}]}})));
  ok('다른 노트에 복원 금지', !NC.histRestore({...before,id:'b'}, old));
}

/* ① 줄 합치기 */
{ const B = [L('a', '하나'), L('b', '둘'), L('c', '셋')];
  ok('한쪽만 고침', T(NC.mergeLines(B, [L('a', '하나!'), B[1], B[2]], B)).join() === '하나!,둘,셋');
  ok('서로 다른 줄', T(NC.mergeLines(B, [L('a', '하나!'), B[1], B[2]], [B[0], B[1], L('c', '셋?')])).join() === '하나!,둘,셋?');
  ok('서로 다른 자리에 더함', T(NC.mergeLines(B, [B[0], L('x', '사이'), B[1], B[2]], [...B, L('y', '끝')])).join() === '하나,사이,둘,셋,끝');
  { const r = T(NC.mergeLines(B, [...B, L('x', '내 끝')], [...B, L('y', '네 끝')])); ok('둘 다 끝에 더함', r.length === 5 && r.includes('내 끝') && r.includes('네 끝'), r); }
  ok('지움은 지움', T(NC.mergeLines(B, [B[0], B[2]], B)).join() === '하나,셋'); ok('지운 줄을 다른 쪽이 고쳤으면 남음', T(NC.mergeLines(B, [B[0], B[2]], [B[0], L('b', '둘째로 고침'), B[2]])).join() === '하나,둘째로 고침,셋');
  ok('base 가 없으면 지움으로 읽지 않음', T(NC.mergeLines(null, [B[0]], B)).join() === '하나,둘,셋'); ok('옮긴 차례를 따름', T(NC.mergeLines(B, [B[2], B[0], B[1]], [L('a', '하나!'), B[1], B[2]])).join() === '셋,하나!,둘');
  const one = NC.mergeLines([L('a', '사랑은 오래 참고')], [L('a', '참 사랑은 오래 참고')], [L('a', '사랑은 오래 참고 온유합니다')]); ok('한 줄의 앞과 뒤', one.length === 1 && one[0].t === '참 사랑은 오래 참고 온유합니다' && one[0].t.length === one[0].m.length, one);
  const two = NC.mergeLines([L('a', '여는 말')], [L('a', '여는 이야기')], [L('a', '닫는 말씀')]); ok('겹쳐 고친 줄은 둘 다', two.length === 2 && two[0].t === '여는 이야기' && two[1].t === '닫는 말씀' && two[0].i !== two[1].i, two); ok('둘로 남긴 것을 다시 합쳐도 늘지 않음', NC.mergeLines(two, two, J(two)).length === 2);
  { const again = NC.mergeLines([L('a', '여는 말')], two, [L('a', '닫는 말씀')]); ok('늦게 온 같은 갈등', again.length === 2, again); }
  const col = {...L('b', '둘'), m:'\u0105'}; ok('색과 글', NC.mergeLines(B, [B[0], col, B[2]], [B[0], L('b', '둘 더'), B[2]])[1].t === '둘 더'); ok('색만', NC.mergeLines(B, [B[0], col, B[2]], [L('a', '하나!'), B[1], B[2]])[1].m === '\u0105');
  ok('들여쓰기와 글은 함께', (l => l.lv === 2 && l.t === '둘째')(NC.mergeLines(B, [B[0], {...B[1], lv:2}, B[2]], [B[0], L('b', '둘째'), B[2]])[1]));
  const lk = [{...L('a', '여기 링크'), u:[[3, 5, 'https://a.example/']]}], r = NC.mergeLines(lk, [{...L('a', '바로 여기 링크'), u:[[6, 8, 'https://a.example/']]}], [{...L('a', '여기 링크 보세요'), u:[[3, 5, 'https://a.example/']]}]); ok('링크의 자리가 따라감', r.length === 1 && r[0].t === '바로 여기 링크 보세요' && NC.canon(r[0].u) === '[[6,8,"https://a.example/"]]', r);
  const card = g => ({...L('k', ''), x:'ai', g:{k:'yt', v:'abc', f:1, ls:[L('z', '영상')], ...g}}); ok('카드 설정은 칸마다', (l => l.g.w === 50 && l.g.f === 0)(NC.mergeLines([card({w:'a'})], [card({w:50})], [card({w:'a', f:0})])[0])); }

/* ② 노트 · 설정 */
{ const b = N('1', [L('a', '하나')]), x = J(b), y = J(b); x.d.title = '제목 하나'; y.d.nb = 'b2'; const r = NC.merge3(b, x, y); ok('제목과 노트북을 따로', r.d.title === '제목 하나' && r.d.nb === 'b2'); y.d.title = '다른 제목'; ok('제목을 둘 다 고침', NC.merge3(b, x, y).d.title === '제목 하나 / 다른 제목');
  const t = J(b); t.d.tr = {at:'2026-12-27T11:00'}; ok('휴지통', !!NC.merge3(b, t, b).d.tr); const w = J(b); ls1(w).push(L('n', '모르고 더 씀')); const m = NC.merge3(b, t, w); ok('버린 줄 모르고 쓴 글은 살아남', !m.d.tr && T(ls1(m)).includes('모르고 더 씀')); ok('되살림', !NC.merge3(t, b, t).d.tr);
  ok('아주 지운 표지', NC.merge3(b, {id:b.id, del:1}, b).del === 1); ok('아주 지웠는데 다른 쪽이 고침', !NC.merge3(b, {id:b.id, del:1}, w).del); ok('빈 답은 지움이 아님', NC.merge3(b, b, null) === b);
  const D = {id:'x_prefs', d:{nbs:[{id:'b1', n:'설교'}, {id:'b2', n:'멘트'}], lex:[{c:1, n:'빨강', w:['가', '나']}], tags:[], kn:{}, zp:[0, 27, 42]}}, p = J(D), q = J(D); p.d.nbs.push({id:'b3', n:'새 노트북'}); q.d.nbs[0].n = '주일 설교'; q.d.lex[0].w = ['가', '다']; p.d.lex[0].w = ['가', '나', '라']; p.d.zp = [0, 30, 42]; const s = NC.merge3(D, p, q).d;
  ok('노트북 목록', s.nbs.map(x => x.n).join() === '주일 설교,멘트,새 노트북', s.nbs); ok('낱말 목록', s.lex[0].w.slice().sort().join() === '가,다,라', s.lex); ok('수의 묶음은 통째로', s.zp.join() === '0,30,42'); const z = J(D); z.d.nbs.shift(); ok('지운 노트북', NC.merge3(D, z, p).d.nbs.map(x => x.id).join() === 'b2,b3'); }

/* ③ 맞추기: 지어낸 계정. 답을 잃어버리거나 끊기는 일까지 */
const Cloud = () => { const C = {m:{}, h:[], off:0, lose:0, deny:0, n:0}; C.tx = async (id, f) => { await 0; if (C.deny) throw {code:'permission-denied'}; if (C.off) throw {code:'unavailable'}; const c = C.m[id] || null, r = f(c && J(c)); C.n++; if (r.write) { C.m[id] = {rev:r.rev, doc:JSON.parse(r.j), w:r.w, ws:r.ws}; if (r.hist) C.h.push({id, d:J(r.hist)}); } if (C.lose) { C.lose--; throw {code:'unavailable'}; } return {rev:r.rev, doc:r.doc}; }; return C; };
const Dev = (C, now = () => 1e12) => { const E = NC.makeEngine({tx:C.tx, now, changed() {}}); E.sync = async () => { for (const id in C.m) E.pull(id, J(C.m[id])); try { await E.pushAll(); } catch (_) {} }; E.edit = (id, f) => { const d = J(E.docs[id]); f(d); E.put(d, E.docs[id]); }; return E; };
(async () => {
  // 실제 계정 연결 함수에 가짜 저장소를 붙여 쓰기 순서와 실패 때의 본문을 본다.
  {
    const ac = rd('note/src/acct.js'), source = ac.slice(ac.indexOf('function histGuard('), ac.indexOf('// 버전 기록 화면은 hver.js'));
    const records = new Map(), events = [], id = 'ph_demo', make = t => ({...N(id, [L('i', t)]).d, id});
    const S = {id, notes:[make('유리 배')], v:0}, nt = () => S.notes[0];
    let fail = false, during = null, reading = null;
    const snap = key => ({ref:key, id:key, exists:records.has(key), data:() => records.get(key)});
    const root = {doc:key => key, orderBy(){return this;}, startAt(){return this;}, endAt(){return this;}, async get(){
      const docs = [...records.keys()].map(k => { const data = records.get(k); return {...snap(k), data:() => data}; });
      if (reading) reading();
      return {docs};
    }};
    const db = {async runTransaction(fn){
      const writes = [];
      await fn({get:async k => snap(k), set:(k,d) => writes.push(() => { events.push('backup'); records.set(k,d); }),
        delete:k => writes.push(() => records.delete(k))});
      if (fail) throw {code:'denied'};
      if (during) during();
      writes.forEach(f => f());
    }};
    const AC = {ep:1, ready:true, uid:'demo', fb:{auth:{currentUser:{uid:'demo'}}, db, fv:{serverTimestamp:() => 1}}};
    const api = require('vm').runInNewContext(source + '\n;({histSave,histList,histRestore,histClean,histCopy,histRef})', {
      NC, AC, S, TRY:false, DEV0:'device', dataRef:() => root, nt, U:{}, jc:J, packNt:J, openNt:J, isGhost:() => false,
      jNow:() => '2026-12-29T10:00', acCollect(){}, wSave(){}, clr:Object.assign, push(){ events.push('push'); },
      save(){ events.push('save'); }, apVn:() => '고친 글', nameOf:n => n.title, mAt:t => t, noteId:() => 'copy', closeSheet(){}, openNote(){}
    });
    const rejects = async (f, code) => { try { await f(); } catch (e) { return e.code === code; } return false; };
    ok('다른 문서 주소는 정리할 수 없음', await rejects(() => api.histRef(root,'note_n_demo'),'note/invalid'));
    const x = await api.histSave('  첫 배  ');
    const older = 'note_h_' + id + '_1234567890000', legacy = {nH:'n_' + id, j:JSON.stringify(make('풀잎 배'))};
    records.set(older, legacy);
    const list = await api.histList();
    ok('이름 붙인 모습과 옛 모습 최신순', list.length === 2 && list[0].name === '첫 배' && list[1].s === '풀잎 배');
    ok('옛 자동판과 이름판에는 복원 표지가 없음', list.every(r => r.why === '') && !('why' in records.get(x.key)));
    S.notes[0] = make('종이 배'); events.length = 0; fail = true;
    ok('백업 거부 시 바꾸지 않음', await rejects(() => api.histRestore(x),'denied') && !events.length && nt().vs[0].ls[0].t === '종이 배');
    fail = false; during = () => { nt().title = '새 제목'; };
    ok('백업 중 편집 보호', await rejects(() => api.histRestore(x),'note/changed') && nt().title === '새 제목' && events.join() === 'backup');
    during = null; events.length = 0;
    const backup = await api.histRestore(x);
    ok('백업 뒤 같은 노트에 저장', events.join() === 'backup,push,save' && backup.d.title === '새 제목' && nt().id === id && nt().vs[0].ls[0].t === '유리 배');
    ok('복원 전 백업 문서와 반환값, 목록에 같은 표지', records.get(backup.key).why === 'restore' && backup.why === 'restore' && (await api.histList()).find(r => r.key === backup.key).why === 'restore');
    await api.histRestore(backup);
    ok('복원을 다시 복원', nt().vs[0].ls[0].t === '종이 배');
    const gone = 'note_h_' + id + '_1234567890001';
    records.set(gone, legacy);
    records.set('note_h_' + id + '_1234567899999', legacy); // 지울 후보보다 최근 자동판
    reading = () => records.set(older, {...legacy,name:'새로 붙인 이름'});
    await api.histClean(id, AC.ep);
    ok('지우기 직전 이름 재확인', !records.has(gone) && records.has(older) && records.has(x.key) && records.has(backup.key));
    reading = null;
    const batchKeys = Array.from({length:14}, (_,i) => 'note_h_' + id + '_' + (1234567890100 + i));
    batchKeys.forEach(k => records.set(k,legacy));
    AC.ep++;
    await api.histClean(id, AC.ep);
    ok('실제 삭제도 한 번에 열 개까지', batchKeys.filter(k => records.has(k)).length === 4);
    await api.histClean(id, AC.ep);
    ok('남은 기록을 이어서 정리', !batchKeys.some(k => records.has(k)) && records.has(older));
    const fresh = (await api.histList()).find(r => r.key === x.key);
    during = () => AC.ep++;
    ok('답이 오기 전 계정 전환', await rejects(() => api.histRestore(fresh),'note/account') && nt().vs[0].ls[0].t === '종이 배');
    ok('지난 계정의 기록을 꺼내지 않음', await rejects(() => api.histCopy(x),'note/inactive'));
    during = null;
    nt().ap = {id:'fruit'};
    const apple = (await api.histList()).find(r => r.key === x.key);
    await api.histRestore(apple);
    ok('애플 원본을 보존하고 별도 판으로', nt().vs[0].ls[0].t === '종이 배' && nt().vs[1].ls[0].t === '유리 배' && nt().ap.id === 'fruit');
    const copy = api.histCopy((await api.histList()).find(r => r.key === x.key));
    ok('새 노트로 꺼내기 유지', copy === 'copy' && nt().vs[0].ls[0].t === '유리 배' && S.notes[1].id === id);
  }
  { const C = Cloud(), A = Dev(C), B = Dev(C); A.put(N('1', [L('a', '하나'), L('b', '둘')])); await A.sync(); ok('올라감', C.m.n_1.rev === 1); await B.sync(); ok('빈 기기가 받음', T(ls1(B.docs.n_1)).join() === '하나,둘'); ok('빈 기기 로그인은 아무것도 쓰지 않음', C.m.n_1.rev === 1 && Object.keys(C.m).length === 1);
    A.edit('n_1', d => { ls1(d)[0].t = '하나 고침'; ls1(d)[0].m = P.repeat(5); }); B.edit('n_1', d => ls1(d).push(L('c', 'B 가 더함'))); await A.sync(); await B.sync(); await A.sync(); ok('두 기기가 같은 노트', NC.same(A.docs.n_1, B.docs.n_1) && T(ls1(A.docs.n_1)).join() === '하나 고침,둘,B 가 더함', T(ls1(A.docs.n_1)));
    C.off = 1; A.edit('n_1', d => ls1(d).push(L('o', '비행기에서'))); await A.sync(); ok('끊긴 동안 남아 있음', A.dirty().length === 1 && A.err === 'unavailable'); const rec = J(A.rec('n_1')); C.off = 0; const A2 = Dev(C); ok('껐다 켜도 남음', A2.load(rec) && A2.dirty().length === 1); B.edit('n_1', d => ls1(d).unshift(L('p', '그 사이 B'))); await B.sync(); await A2.sync(); await B.sync(); ok('이어지면 둘 다', T(ls1(B.docs.n_1)).includes('비행기에서') && T(ls1(B.docs.n_1)).includes('그 사이 B') && NC.same(A2.docs.n_1, B.docs.n_1));
    C.deny = 1; A2.edit('n_1', d => ls1(d).push(L('r', '거절된 글'))); await A2.sync(); ok('계정이 받지 않으면 남아 있음', A2.dirty().length === 1 && /permission/.test(A2.err)); C.deny = 0; await A2.sync(); ok('열리면 올라감', !A2.dirty().length); }
  { const C = Cloud(), A = Dev(C); A.put(N('1', [L('a', '하나')])); await A.sync(); A.edit('n_1', d => ls1(d).push(L('b', '지울 줄'))); C.lose = 1; await A.sync(); ok('답을 잃음', A.dirty().length === 1 && !!A.tries.n_1); A.edit('n_1', d => ls1(d).pop()); await A.sync(); ok('⭐ 답을 잃은 사이 지운 줄이 되살아나지 않음', T(ls1(C.m.n_1.doc)).join() === '하나', T(ls1(C.m.n_1.doc))); }
  { const C = Cloud(), A = Dev(C); A.put(N('1', [L('a', '하나')])); const orig = C.tx; let go; const gate = new Promise(r => { go = r; }); C.tx2 = async (id, f) => { const r = await orig(id, f); await gate; return r; }; const E = NC.makeEngine({tx:(id, f) => C.tx2(id, f), now:() => 1, changed() {}}); E.put(N('1', [L('a', '하나'), L('b', '둘')])); const p = E.pushAll(); await new Promise(r => setTimeout(r, 5)); const d = J(E.docs.n_1); ls1(d).pop(); ls1(d).push(L('c', '셋')); E.put(d, E.docs.n_1); go(); await p; ok('보내는 사이에 고친 것', T(ls1(E.docs.n_1)).join() === '하나,셋' && T(ls1(C.m.n_1.doc)).join() === '하나,셋', T(ls1(C.m.n_1.doc))); }
  { const C = Cloud(), A = Dev(C); const def = {id:'x_prefs', d:{theme:'auto', nbs:[{id:'b1', n:'설교'}]}}; C.m.x_prefs = {rev:4, doc:{id:'x_prefs', d:{theme:'dark', nbs:[{id:'b1', n:'내 설교'}, {id:'b7', n:'쓰던 노트북'}]}}}; A.docs.x_prefs = def; A.base.x_prefs = {rev:0, doc:def}; ok('손대지 않은 처음 설정은 올리지 않음', !A.dirty().length); await A.sync(); ok('⭐ 빈 기기의 처음 설정이 계정을 덮지 않음', C.m.x_prefs.rev === 4 && A.docs.x_prefs.d.theme === 'dark' && A.docs.x_prefs.d.nbs.length === 2); }
  { const C = Cloud(), A = Dev(C); A.put(N('big', [L('a', '가'.repeat(320000))])); A.put(N('2', [L('a', '작은 글')])); await A.sync(); ok('너무 큰 노트는 저만 멈춤', A.bad.n_big === 'note/too-big' && !!C.m.n_2 && !C.m.n_big && A.dirty().length === 1); A.edit('n_big', d => { d.d.vs[0].ls = [L('a', '줄임')]; }); await A.sync(); ok('줄이면 올라감', !!C.m.n_big); }
  { let t = 1e12; const C = Cloud(), A = Dev(C, () => t); A.put(N('1', [L('a', '처음 쓴 긴 글입니다. 이력에 남아야 합니다.')])); await A.sync(); A.edit('n_1', d => { d.d.title = '새 제목'; }); await A.sync(); ok('이력: 고치기 앞의 모습', C.h.length === 1 && C.h[0].d.title === '제목'); A.edit('n_1', d => { d.d.title = '또'; }); await A.sync(); ok('이력: 30분 안에는 한 번', C.h.length === 1); A.edit('n_1', d => { d.d.vs[0].ls = [L('q', '')]; }); await A.sync(); ok('이력: 글이 크게 줄면 바로', C.h.length === 2 && NC.lenOf(C.h[1].d) > 10); }
  { const A = Dev(Cloud()), r0 = (A.put(N('1', [L('a', '하나')])), J(A.rec('n_1'))); const W = Dev(Cloud()); W.load(J(r0)); W.edit('n_1', d => ls1(d).push(L('w', '옆 창의 글'))); A.edit('n_1', d => ls1(d).unshift(L('z', '이 창의 글'))); A.join(J(W.rec('n_1')), r0); ok('같은 기기의 두 창', T(ls1(A.docs.n_1)).join() === '이 창의 글,하나,옆 창의 글'); }
  /* 표와 옛 판(12/27) */
  { const c = t => ({t, m:P.repeat(t.length)}), tb = r => [{i:'t', lv:0, b:0, q:'', t:'', m:'', x:'tb', g:{h:1, r:r.map(q => q.map(c))}}], g = l => l.g.r.map(q => q.map(x => x.t).join('/')).join('|'), B = tb([['ㄱ', 'ㄴ'], ['ㄷ', 'ㄹ']]);
    ok('표: 다른 칸은 둘 다', g(NC.mergeLines(B, tb([['ㄱ1', 'ㄴ'], ['ㄷ', 'ㄹ']]), tb([['ㄱ', 'ㄴ'], ['ㄷ', 'ㄹ2']]))[0]) === 'ㄱ1/ㄴ|ㄷ/ㄹ2'); { const r = NC.mergeLines(B, tb([['바다', 'ㄴ'], ['ㄷ', 'ㄹ']]), tb([['하늘', 'ㄴ'], ['ㄷ', 'ㄹ']])); ok('표: 같은 칸을 다르게 고치면 두 글이 남음', r.length === 1 && r[0].g.r[0][0].t.includes('바다') && r[0].g.r[0][0].t.includes('하늘') && r[0].g.r[0][0].t.length === r[0].g.r[0][0].m.length, r); }
    { const x = tb([['ㄱ', 'ㄴ'], ['ㄷ', 'ㄹ'], ['ㅁ', 'ㅂ']]), y = tb([['ㄱ', 'ㄴ', 'ㅅ'], ['ㄷ', 'ㄹ', 'ㅇ']]), r = NC.mergeLines(B, x, y); ok('표: 줄과 열이 어긋나면 표가 둘 다', r.length === 2 && r.map(g).join('~').includes('ㅁ') && r.map(g).join('~').includes('ㅅ')); const r2 = NC.mergeLines(B, y, x); ok('표: 어느 쪽에서 합쳐도 잃는 것 없음', r2.length === 2); }
    ok('표: 한쪽만 고치면 그것', g(NC.mergeLines(B, B, tb([['ㄱ', 'ㄴ']]))[0]) === 'ㄱ/ㄴ'); const j = JSON.stringify(N('1', B)), w = NC.wrap(j); ok('⭐ 표가 든 노트는 옛 판이 못 읽는 꼴로', w.j === '' && w.jn === j && NC.unwrap(w) === j); const k = JSON.stringify(N('2', [L('a', '글')])), v = NC.wrap(k); ok('⭐ 표가 없는 노트는 전과 똑같이', v.j === k && !('jn' in v) && NC.unwrap(v) === k); ok('표라고 쓴 글은 표가 아님', !NC.wrap(JSON.stringify(N('3', [L('a', '"x":"tb"')]))).jn); }
  /* ④ 아무렇게나 섞어 오래: 쓴 줄은 하나도 사라지지 않고, 끝에는 모두 같아진다 */
  { let S = 7; const rnd = k => { S = (S * 1103515245 + 12345) & 0x7fffffff; return S % k; }; let lost = 0, diff = 0, rows = 0; for (let round = 0; round < 60; round++) { const C = Cloud(), D = [Dev(C), Dev(C), Dev(C)], alive = new Set(), dead = new Set(); D[0].put(N('1', [L('s', '시작')])); await D[0].sync(); await D[1].sync(); await D[2].sync(); let no = 0;
      for (let k = 0; k < 40; k++) { const E = D[rnd(3)], op = rnd(10); if (!E.docs.n_1) continue; if (op < 5) { const t = `줄${round}-${no}`; no++; alive.add(t); E.edit('n_1', d => ls1(d).splice(rnd(ls1(d).length + 1), 0, L('i' + round + '_' + no, t))); } else if (op < 6) E.edit('n_1', d => { const a = ls1(d); if (a.length > 1) { const [x] = a.splice(rnd(a.length), 1); dead.add(x.t); } }); else if (op < 7) E.edit('n_1', d => { const a = ls1(d), l = a[rnd(a.length)]; l.lv = rnd(4); }); else { if (!rnd(4)) C.lose = 1; await E.sync(); } }
      C.lose = 0; for (let k = 0; k < 4; k++) for (const E of D) await E.sync(); const a = T(ls1(D[0].docs.n_1)); rows += a.length; if (!D.every(E => NC.same(E.docs.n_1, D[0].docs.n_1))) diff++; alive.forEach(t => { if (!dead.has(t) && a.filter(x => x === t).length !== 1) lost++; }); } ok('⭐ 세 기기 60판: 사라지거나 겹친 줄 없음', lost === 0, lost); ok('⭐ 세 기기 60판: 끝에는 모두 같음', diff === 0, diff); ok('글이 실제로 쌓였음', rows > 500, rows); }
  /* ⑤ 저장 상태의 말 */
  { const s = NC.makeSave(); ok('처음', s.look() === 'up'); s.set('ok'); ok('닿음', s.look() === 'ok'); s.edit(); ok('적는 중', s.look() === 'busy'); s.here(s.n); ok('이 기기에는 적음', s.look() === 'up'); s.set('off'); ok('인터넷 없음', s.look() === 'off'); s.set('rules'); ok('계정이 받지 않음', s.look() === 'local'); s.fail(); ok('기기에도 못 적음', s.look() === 'fail'); s.edit(); s.here(0); ok('늦은 적음은 다 적은 것이 아님', s.loc); }
  /* ⑥ 산출물과 약속 */
  { const src = fs.readdirSync(path.join(ROOT, 'note/src')), all = src.filter(f => f.endsWith('.js')).map(f => rd('note/src/' + f)).join('\n'), h = rd('note/index.html'), ac = rd('note/src/acct.js'), sh = rd('tools/build-note.sh'); let st = 0; try { require('child_process').execFileSync(path.join(ROOT, 'tools/build-note.sh'), ['--check'], {stdio:'pipe'}); } catch (e) {
      // 자식 프로세스를 못 여는 환경에서도 빌드 순서와 끝글까지 그대로 견준다.
      const parts = sh.match(/\{ cat (.*?); printf '([^']+)'/);
      st = e.code === 'EPERM' && parts && parts[1].split(' ').map(f => rd('note/src/' + f)).join('') + parts[2].replace(/\\n/g, '\n') === h ? 0 : 1;
    } ok('note/index.html = note/src (./tools/build-note.sh)', !st); ok('모든 조각이 실린다', src.every(f => sh.includes(f)), src.filter(f => !sh.includes(f)));
    const APPV = (all.match(/APPV = '(v\. \d\d-\d{4}-\d+)'/) || [])[1]; ok('판 이름', !!APPV && h.includes(APPV)); ok('2단계는 가려져 있음', /const P2 = false/.test(all)); try { new Function(h.slice(h.lastIndexOf('<script>') + 8, h.lastIndexOf('</script>'))); ok('문법', true); } catch (e) { ok('문법', false, e.message); }
    ok('block7.my 로 열리면 sweeter.my/note 로', h.includes("location.replace('https://sweeter.my/note/' + location.search + location.hash)"));
    const inbox = ac.slice(ac.indexOf('async function noteInTake('), ac.indexOf('async function acOut('));
    ok('초안은 본인 받은 칸에서 읽는다', inbox.includes("collection('notein').doc(uid).collection('in')"));
    for (const mode of ['old', 'new', 'backupFail', 'changed', 'offline']) {
      const cloud = Cloud(), NE = Dev(cloud), events = [];
      const old = {id:'ph_a', title:'전', vs:[{n:'원본', ls:[L('a','첫 글')]}, {n:'수정', ls:[L('b','둘째 글')]}]};
      const before = J(old), S = {id:'other', notes:mode === 'new' ? [] : [old]};
      const doc = {id:'a', data:() => ({v:'hb-note.v1', j:JSON.stringify({title:'후', md:'새 글'})}),
        ref:{delete:async () => events.push('delete')}};
      const db = {collection:() => db, doc:() => db, get:async () => ({docs:[doc]})};
      cloud.off = mode === 'offline';
      const take = require('vm').runInNewContext(inbox + '\nnoteInTake', {
        AC:{uid:'u', ep:1, fb:{db}}, S, NC, NE, jc:J, packNt:J, TODAY:'오늘', jNow:() => '지금',
        phLines:t => [L('c',t)], phMake() {}, render() {}, toast() {}, save() { events.push('save'); },
        async histWrite(id, ep, j) {
          await 0;
          ok('덮기 전 제목과 모든 판 백업', id === old.id && NC.same(old,before) && NC.same(JSON.parse(j),before));
          events.push('backup');
          if (mode === 'backupFail') throw Error();
          if (mode === 'changed') old.title = '직접 고침';
        },
        acCollect(full) { if (full) NE.put({id:'n_ph_a', d:J(S.notes[0])}); },
        async acPush() { try { await NE.pushAll(); events.push('sent'); } catch (_) {} }
      });
      await take('u');
      if (mode === 'backupFail' || mode === 'changed') {
        ok('백업 실패·도중 변경은 덮지 않음', events.join() === 'backup' && NC.same(old.vs,before.vs) && old.title === (mode === 'changed' ? '직접 고침' : '전'));
      } else if (mode === 'offline') ok('계정 저장 실패 시 원본 유지', events.join() === 'backup,save');
      else ok('계정 저장 뒤에만 비움 ' + mode, events.join() === (mode === 'new' ? '' : 'backup,') + 'save,sent,delete' && cloud.m.n_ph_a.doc.d.title === '후', events);
    }
    const own = ac.replace('return root.doc(key);', '').replaceAll("collection('notein').doc(uid).collection('in')", '');
    ok('⭐ note_ 문서만 쓴다', [...own.matchAll(/\.doc\(([^)]*)/g)].every(m => /^AC\.uid$|note_|'__tree'/.test(m[1])));
    const remote = ac.replace(/t\.objectStore\([^)]+\)\.delete\(|PDS\.delete\(id\)|histChecked\.delete\(stamp\)/g, '');
    ok('⭐ 삭제는 받은 초안과 정리 대상 기록만', !/\.delete\(/.test(remote.replace('await doc.ref.delete()', '').replace("if (x && x.name === '' && keys.includes(x.key)) t.delete(doc.ref)", '')));
    ok('남의 앱의 칸을 말하지 않는다', !/doc\('(state|care|simple|conflicts|backup_)/.test(ac)); ok('듣기는 nAt 로', /where\('nAt', '>'/.test(ac)); ok('⭐ 사전 설정이 계정을 덮지 않게 밑그림으로', /NE\.base\.x_prefs = \{rev:0, doc:PREF0\}/.test(ac));
    ok('⭐ 저장해 둔 모습은 화면과 나눠 갖지 않는다', /d = jc\(d\); NE\.put/.test(ac) && /openNt\(jc\(d\)\)/.test(ac)); ok('⭐ 휴지통은 계정의 기간이 화면에 들어온 뒤에만 비운다', /AC\.heard && NC\.same\(UIX\.x_prefs, NE\.docs\.x_prefs\)/.test(ac) && !/trPurge\(\)/.test(ac.replace(/function acPurge[^\n]*/, '')));
    ok('안 열린 영상을 노트에 적어 두지 않는다', /YNE\.add\(v\)/.test(all) && !/\bne:1/.test(rd('note/src/yt.js'))); ok('빈 노트의 편집기가 안내 글의 .ph 를 쓰지 않는다', !/classList\.toggle\('ph'/.test(all) && !/'ed ph|"ed ph/.test(all)); { const mf = JSON.parse(rd('note/manifest.json')), hd = rd('note/src/head.html'), sw = rd('note/sw.js'), f = [...mf.icons.map(i => i.src), ...[...hd.matchAll(/href="([\w-]+\.png)"/g)].map(m => m[1]), ...[...sw.matchAll(/'([\w-]+\.png)'/g)].map(m => m[1]), (hd.match(/note\/([\w-]+\.png)\?v=/) || [])[1]]; ok('아이콘과 공유 그림이 모두 있다', f.length > 8 && f.every(x => x && fs.existsSync(path.join(ROOT, 'note', x))), f); ok('공유 카드의 글', h.includes('<meta property="og:description" content="note and some more">')); }
    ok('⭐ fit() 은 손가락이 화면을 옮기는 표시(nt)를 지우지 않는다', /shell\.className = `shell \$\{k\}\$\{\['nt', 'rzing'\]/.test(all)); ok('⭐ 앱의 높이를 px 로 적는 곳은 한 곳, 키보드가 있을 때만', (all.match(/app\.style\.height = /g) || []).length === 1 && /pin = !z && gap > 1/.test(all));
    ok('구글 로그인 단추 없음', !/GoogleAuthProvider/.test(all)); ok('AI 열쇠 없음', !/sk-[A-Za-z0-9]{16}|api\.openai|api\.anthropic|generativelanguage/.test(all)); ok('눈 모양 없음', !/<ellipse/.test(rd('note/src/icon.js'))); ok('개역개정은 주소만', !/개역개정[^\n]{0,40}태초에/.test(all)); { const sw = rd('note/sw.js'); let e = ''; try { new Function(sw); } catch (x) { e = x.message; } ok('⭐ 서비스워커의 문법', !e, e); ok('⭐ 서비스워커에 이번 판 이름(새 판을 알아채는 표시)', sw.startsWith('// 판: ' + APPV)); } ok('서비스워커가 성경과 도구를 남긴다', /bible\\\/krv/.test(rd('note/sw.js'))); }
  /* monday: 나가는 길은 확인 창 하나 */
{ const m = rd('note/src/mon.js'), all = fs.readdirSync(path.join(ROOT, 'note/src')).filter(f => f.endsWith('.js')).map(f => rd('note/src/' + f)).join('\n'); ok('쓰기를 부르는 곳은 하나', (all.match(/mWrite\(/g) || []).length === 1 && /async function mYes\(\)[\s\S]*?await mWrite\(w\)/.test(m)); ok('mYes 는 확인 창의 단추만', (all.match(/\bmYes\(\)/g) || []).length === 3 && (all.match(/data-act="mYes"/g) || []).length === 1, [(all.match(/\bmYes\(\)/g) || []).length, (all.match(/data-act="mYes"/g) || []).length]);
  const ops = [...m.matchAll(/\{op:'(\w+)'/g)].map(x => x[1]).concat([...m.matchAll(/mGet\([^,]+, '(\w+)'/g)].map(x => x[1])); ok('확인 창 밖의 요청은 읽기와 잇기뿐', ops.length > 5 && ops.every(o => /^(set|off|find|home|mine|board|grp|item|people|week)$/.test(o)), ops); ok('토큰을 기기에 적지 않음', !/lsSet\([^)]*(key|tok|mky)/i.test(m)); }

  /* 드라이브 · 구글 노트북: 고른 파일만, 쓰는 곳은 하나, 지우지 않는다 */
{ const d = rd('note/src/drv.js'), g = rd('note/src/gnb.js'), care = rd('care/index.html'); ok('⭐ 드라이브의 목록을 부르지 않음(심방 시트가 나온다)', !/v3\/files\?|GAPI\.slice/.test(d.replace(/^\/\*[\s\S]*?\*\//, '')) && (g.match(/GAPI\.slice\(0, -1\)/g) || []).length === 2 && /q=\$\{encodeURIComponent\(`appProperties has/.test(g)); ok('⭐ 드라이브의 파일은 읽기만', !/method:'(POST|PATCH|PUT|DELETE)'/.test(d) && !/DELETE|trashed:true/.test(g)); ok('⭐ 구글 연결 끊기 없음', !/gcal\/off/.test(d + g));
  ok('고르기 창의 공개 열쇠는 심방 노트와 같은 것', care.includes((d.match(/k:'(AIza[\w-]+)'/) || [])[1]) && care.includes((d.match(/id:'(\d{10,})'/) || [])[1])); ok('보내기는 누를 때만', (g.match(/await gDoc\(/g) || []).length === 1 && (g.match(/await gPdf\(/g) || []).length === 1 && (fs.readdirSync(path.join(ROOT, 'note/src')).filter(f => f.endsWith('.js')).map(f => rd('note/src/' + f)).join('\n').match(/ACT\.gnGo\(/g) || []).length === 0); ok('나만 보는 메모는 나가지 않음', /l\.x === 'memo' \|\| l\.x === 'img' \? \[\]/.test(g)); ok('열쇠를 기기에 적지 않음', !/lsSet/.test(d + g)); }

  /* 문서와 시트의 화면: 구글이 준 HTML 을 그대로 넣지 않는다, 탭 하나만, 읽기만 */
{ const c = rd('note/src/dcv.js'), h = rd('note/src/shv.js'), t = rd('note/src/drtry.js'), tags = (c.match(/const DCB = \{([^}]*)\}/) || [])[1] || ''; ok('⭐ 문서에 넣는 꼬리표는 글과 표뿐', tags.length > 50 && !/SCRIPT|IFRAME|OBJECT|EMBED|FORM|INPUT|STYLE|SVG|LINK|META/.test(tags), tags); ok('⭐ 이미지는 구글의 것과 data 이미지만', c.includes("googleusercontent\\.com\\/|data:image\\/(png|jpe?g|gif|webp);base64,")); ok('링크는 lkOk 를 지남', /&& lkOk\(u\)/.test(c)); ok('시트는 읽기만, 탭 하나만', !/method:/.test(h) && (h.match(/ranges=/g) || []).length === 1); ok('둘러보기의 파일은 둘러보기에서만', /^if \(TRYQ && F2\.gd\) \{$/m.test(t)); ok('드라이브 창에 다른 화면의 이름(.sh .dc)을 쓰지 않음', !/dvw (sh|dc)\b|' (sh|dc)'/.test(rd('note/src/drv.js'))); ok('뷰 모드에 글 종이의 이름을 쓰지 않음', !/classList\.(add|toggle)\('pg'/.test(rd('note/src/vpage.js'))); }

  /* 위 막대와 줄 간격(hdr.js, 12/30) */
  {
    const hd = rd('note/src/hdr.js'), st = rd('note/src/sty.js'), cs = rd('note/src/style.css'), dk = rd('note/src/desk.js'), ap = rd('note/src/app.js');
    ok('⭐ 창 머리에 마우스를 올려도 점 셋과 닫기의 자리와 보임이 그대로', !/\.wh:hover[^{]*(winX|winMenu)[^{]*\{/.test(cs) && /\.whq\{position:absolute;right:76px/.test(cs) && (dk.match(/data-act="winX"/g) || []).length === 1);
    ok('위 막대와 요약 바의 제목은 제목 고치기, 챕터 이름은 목차', /class="hd" data-act="ttE"/.test(ap) && /id="smr" data-act="ttE"/.test(ap) && /closest\('\.sch'\)/.test(hd));
    ok('⭐ 뷰 모드에서는 제목 칸이 열리지 않음', /function ttFocus\([^)]*\) \{ if \(S\.view\) return/.test(hd) && /if \(S\.view \|\| !t \|\| !h\) return/.test(hd));
    ok('최근 노트는 마우스가 있는 컴퓨터에만', /\$\{TOUCH \? '' : `<button class="ib rcb"/.test(ap) && /if \(!TOUCH\) \{/.test(hd));
    const f = new Function('S', 'setOf', (st.match(/const LHM = [^\n]*/) || [''])[0] + ' return [lhP, lhK];'), S0 = {lg:0}, [P, K] = f(S0, () => ({st:{p:{h:1.75}}}));
    ok('줄 간격: 정하지 않으면 세트 그대로', P({}) === 1.75 && K({}) === 1); S0.lg = 1.6; ok('줄 간격: 모든 노트, 이 노트가 앞섬, 이상한 값은 버림', P({}) === 1.6 && P({lg:2}) === 2 && P({lg:9}) === 1.6 && P({lg:'x'}) === 1.6);
    ok('줄 간격과 제목 간격은 기기끼리 맞춤', / nnf lg hg mtn mtz io ik tpl sg'\.split/.test(rd('note/src/acct.js')));
  }

  /* 버전 기록 화면(hver.js, 12/29): 메뉴 · 단축키 · 옛 길 정리 · 복원 흐름 */
  {
    const hv = rd('note/src/hver.js'), ac = rd('note/src/acct.js'), mn = rd('note/src/menu.js'), ap = rd('note/src/app.js'), build = rd('tools/build-note.sh');
    ok('⭐ 메뉴 \'이 노트\' 에 서식 다음 \'버전 기록\' ⌥H, 뷰 모드에는 없음', /\['gear', `서식: \$\{setOf\(n\)\.n\}`[^\n]*?\], !S\.view && \['hist', '버전 기록', \(\) => histOpen\(\), '⌥H'\]/.test(mn));
    ok('⭐ ⌥H 는 버전 기록 하나(제목 1로는 ⌥Z 로 옮김)', (ap.match(/\['KeyH', 0, 0,/g) || []).length === 1 && /\['KeyH', 0, 0, \(\) => histOpen\(\)/.test(ap) && /\['KeyZ', 0, 0, \(\) => runOp\('hd'\)/.test(ap));
    ok('옛 \'지난 모습\' 창과 연결이 없음', !/SH\.hist\b|SH\.histsee|hiGo|hiO\b|histO\b/.test(ac + hv) && !/'histsee'|k:'hist'/.test(ac + hv));
    ok('hver.js 가 빌드에 들어 있음', /acct\.js hver\.js/.test(build) && /id="hvnm"/.test(rd('note/index.html')));
    ok('뷰 모드에서는 열지 않음, 복원 중 중복 누름 막음', /function histOpen\(\) \{\s*if \(S\.view/.test(hv) && /h\.busy\) return;\s*\n?\s*h\.busy = true/.test(hv));
    ok('복원 전 백업은 \'복원 전 백업\' 글자 + 유턴 아이콘', /x\.why === 'restore'[^\n]*uturn[^\n]*복원 전 백업/.test(hv) && /uturn:'/.test(rd('note/src/icon.js')));
    ok('회의록 모드의 이름표가 갈래 메뉴의 단추 줄(.mtl)과 이름이 겹치지 않음', !/\.mtl\b/.test(rd('note/src/mt.css').replace(/\/\*[\s\S]*?\*\//g, '')) && !/className = 'mtl'/.test(rd('note/src/mt.js')) && /class="mtl"/.test(rd('note/src/menu.js')));
    ok('완료 단추 · 쓰는 칸 16px 아래 없음', !/완료/.test(hv) && !/font-size:1[0-5]px/.test(rd('note/src/style.css').split('버전 기록(hver.js')[1].split('폴더 레일(lane.js)')[0]));
    const calls = [], vm = require('vm'), esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
    const doc = {addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, activeElement: null};
    let lay = 'one', loaded = [], restoreImpl = async x => ({key:'b-' + x.key, ep:1, d:x.d, why:'restore'}), shown = [];
    const ctx = {SH:{}, ACT:{}, S:{id:'a', view:false, edit:false, sheet:{k:'hver'}}, esc, I:(n, c = '') => `[${n}${c ? '.' + c : ''}]`, lay:() => lay, document:doc, setTimeout, an:() => {}, $:() => null, nt:() => ({}), isGhost:() => false, endEdit() {}, menuX() {}, sheet() {}, closeSheet:() => calls.push('close'), render:() => calls.push('render'),
      toast:(m, a) => { shown.push([m, a]); }, histList:async () => loaded, histSave:async () => ({}), histRestore:x => restoreImpl(x), histCopy() {}, openNt() {}, jc() {}, ymOf() {}, setOf() {}, styVars() {}, lsHtml() {}, Date, Math, String, Array};
    vm.createContext(ctx); vm.runInContext(hv + '\n;this.T = {hvFail, hvRo, hvDay, hvListHtml, hvRestore, hvUndo, setHV:o => { HV = o; }, getHV:() => HV};', ctx);
    const T = ctx.T, mk = (at, name, why, s = '글') => ({key:'k' + at, at, name, why, s, d:{}, ep:1});
    ok('오류 코드마다 쉬운 말', ['note/name', 'note/changed', 'note/invalid', 'note/too-big', 'note/account', 'note/inactive', 'x'].map(c => T.hvFail({code:c}, '되돌리지')).every((m, i, a) => m.includes('\n') && a.indexOf(m) === i) && /이름/.test(T.hvFail({code:'note/name'}, '남기지')) && /새로 읽을게요/.test(T.hvFail({code:'note/changed'}, '되돌리지')) && /인터넷/.test(T.hvFail({code:'net'}, '되돌리지')));
    ok('이름 뒤 조사', T.hvRo('3차 정리') === '로' && T.hvRo('최종본') === '으로' && T.hvRo('초안') === '으로');
    const today = new Date(), p = n => String(n).padStart(2, '0'), at = `${today.getFullYear()}-${p(today.getMonth() + 1)}-${p(today.getDate())}T09:05`;
    ok('날짜 글: 오늘', T.hvDay(at) === '오늘');
    T.setHV({id:'a', l:[mk(at, '', 'restore'), mk(at, '둘째 안', ''), mk(at, '', '')], sel:-1, failed:false});
    const h = T.hvListHtml();
    ok('목록: 백업 표지는 표지 있는 줄만, 이름은 굵게', (h.match(/복원 전 백업/g) || []).length === 1 && /<b>둘째 안<\/b>/.test(h) && (h.match(/class="hvr"/g) || []).length === 3 && /오전 9:05/.test(h));
    T.setHV({id:'a', l:null, failed:false}); ok('목록: 불러오는 중 · 빈 목록 · 실패', /hvsk/.test(T.hvListHtml()) && (T.setHV({id:'a', l:[], failed:false}), /아직 남은 버전이 없어요/.test(T.hvListHtml())) && (T.setHV({id:'a', l:[], failed:true}), /불러오지 못했어요/.test(T.hvListHtml())));
    // 복원 흐름
    const x = mk(at, '첫 안', '');
    T.setHV({id:'a', l:[x], sel:0, confirm:true, busy:false, failed:false, t:0, draft:''});
    const r1 = T.hvRestore(), r2 = T.hvRestore(); await r1; await r2;
    ok('복원 성공: 창 닫고 다시 그리고 [되돌리기] 토스트, 중복 누름은 한 번', calls.join() === 'close,render' && shown.length === 1 && /첫 안/.test(shown[0][0]) && shown[0][1] && shown[0][1][0] === '되돌리기');
    let got = null; restoreImpl = async y => { got = y; return {}; }; await shown[0][1][1](); await 0;
    ok('토스트 되돌리기 = 복원 전 백업으로 다시 복원', got && got.why === 'restore' && /^b-/.test(got.key) && calls.slice(-1)[0] === 'render' && /원래 모습으로 돌아왔어요/.test(shown.slice(-1)[0][0]));
    calls.length = 0; shown.length = 0; loaded = [x]; restoreImpl = async () => { throw {code:'note/changed'}; };
    T.setHV({id:'a', l:[x], sel:0, confirm:true, busy:false, failed:false, t:0, draft:''}); await T.hvRestore(); await 0; await 0;
    ok('note/changed: 닫지 않고 알리고 목록 새로 읽기', !calls.length && /새로 읽을게요/.test(shown[0][0]) && T.getHV().t === 1 && T.getHV().busy === false);
    shown.length = 0; restoreImpl = async () => { throw {code:'net'}; }; T.setHV({id:'a', l:[x], sel:0, confirm:true, busy:false, failed:false, t:0, draft:''}); await T.hvRestore();
    ok('통신 실패: 지금 글은 그대로라고 알리고 다시 누를 수 있음', !calls.length && /그대로/.test(shown[0][0]) && T.getHV().busy === false && T.getHV().confirm === true);
  }

/* 챕터 묶음 옮기기(chap.js): 놓을 자리와, 옮기는 동안 다른 기기가 고친 글 */
{
  const src = rd('note/src/chap.js'), pick = k => src.match(new RegExp('^const ' + k + ' = .*$', 'm'))[0], H = (i, h, t) => ({...L(i, t || i), h});
  const F = new Function('heads', 'chEnd', pick('chBlk') + pick('chGaps') + 'return {chBlk, chGaps};')(ls => ls.map((l, i) => ({l, i, d:l.h})).filter(x => x.l.h), (hs, k, n) => { for (let j = k + 1; j < hs.length; j++) if (hs[j].d <= hs[k].d) return hs[j].i; return n; });
  const ls = [L('p', '머리'), H('a', 1), H('a1', 2), L('x', '글'), H('a2', 2), H('b', 1), H('b1', 2), L('y', '끝')], at = id => F.chGaps(ls, id).join();
  ok('제목 1 은 제목 1 사이에만', at('b') === '1,5,8', at('b')); ok('제목 2 는 다른 제목 1 안으로도, 첫 제목 1 앞은 ✗', at('a2') === '2,4,5,6,8', at('a2'));
  const o = ls.slice(), b = F.chBlk(ls, 'a'), mv = o.splice(b.a, b.z - b.a); o.push(...mv); const y = J(ls); y[3].t += ' 고침'; y[3].m += P.repeat(3); y.splice(7, 0, L('n', '새 줄'));
  for (const [t, r] of [['내가 옮김', NC.mergeLines(ls, o, y)], ['남이 옮김', NC.mergeLines(ls, y, o)]]) ok('옮긴 차례와 고친 글이 함께: ' + t, T(r).join('|') === '머리|b|b1|새 줄|끝|a|a1|글 고침|a2', T(r));
}

// 주소로 열기와 목록 복귀. 로그인과 계정 첫 응답 사이에는 주소를 지우지 않는다.
{
  const src = rd('note/src/acct.js'), code = src.slice(src.indexOf('function noteUrl('), src.indexOf("window.addEventListener('hashchange'"));
  const location = new URL('https://example.test/note/?try=1&all=1#n/a-1'), calls = [], alerts = [];
  const history = {state:{k:1}, replaceState(state, _, url) { calls.push(state); location.href = url; }};
  const AC = {ready:false, heard:false}, S = {scr:'list', notes:[{id:'a-1'}, {id:'b_2'}]};
  const f = new Function('AC','S','location','history','toast', `
    function fit() {} function renderNote() {} function openView() { S.view = true; }
    const isGhost = n => n.gh, nt = () => S.notes.find(n => n.id === S.id);
    function openNote(id) { S.id = id; S.scr = 'note'; fit(); renderNote(); }
    ${code}
    return {noteUrl,noteHash,acHash,openNote,fit,openView};
  `)(AC,S,location,history,m => alerts.push(m));
  ok('전체 주소와 쿼리 보존', f.noteUrl('b_2') === 'https://example.test/note/?try=1&all=1#n/b_2');
  ok('노트 주소만 읽기', f.noteHash('#n/a-1') === 'a-1' && !f.noteHash('#n/a/b') && !f.noteHash('#q'));
  f.fit(); ok('게이트에서 주소 보존', !f.acHash() && !calls.length);
  AC.ready = true; f.acHash(); ok('로그인 뒤 기기에 있던 노트 열기', S.id === 'a-1' && S.scr === 'note' && !calls.length);
  f.openNote('b_2'); ok('노트 전환은 현재 기록만 교체', location.hash === '#n/b_2' && calls.length === 1 && calls[0] === history.state);
  S.scr = 'list'; f.fit(); ok('목록 복귀는 노트 표시만 제거', location.href === 'https://example.test/note/?try=1&all=1');
  f.openView(); ok('강단에서도 같은 주소', location.hash === '#n/b_2'); S.view = false;
  location.hash = '#n/later'; f.acHash(); f.fit();
  ok('계정 응답을 기다리는 동안 주소 보존', AC.pendingNote && location.hash === '#n/later' && !alerts.length);
  S.notes.push({id:'later'}); AC.heard = true; f.acHash();
  ok('계정에서 받은 노트 열기', S.id === 'later' && !AC.pendingNote && S.scr === 'note');
  location.hash = '#n/missing'; f.acHash(); ok('없는 노트면 한 번 알리고 목록으로', alerts.length === 1 && !location.hash && S.scr === 'list');
  location.hash = '#q'; f.fit(); ok('빠른 메모 주소 보존', !f.acHash() && location.hash === '#q');
}
// 마지막 쪽도 같은 거리로, 줄 머리 보정과 직접 스크롤 복귀까지.
{
  const src = rd('note/src/vpage.js'), V = {pm:true, ph:[], items:[]}, vs = {clientHeight:100, scrollTop:0, getBoundingClientRect:() => ({top:0})}, vpn = {};
  const vc = {getBoundingClientRect:() => ({bottom:201 - vs.scrollTop})};
  let pad;
  const f = new Function('$','V','S','vw', src.slice(src.indexOf('function vpPages('), src.indexOf('// 넘기기의')) + 'return {vpPages,vpLayout,vpNo,vpAim};')(
    id => ({vs,vc,vpn})[id], V, {vov:15}, {style:{setProperty(k,v) { pad = v; }}});
  for (const o of [0,10,15,20,30]) {
    const st = 100 - o, p = f.vpPages(100 + st + 1, 100, o, t => t);
    ok('마지막 한 칸도 같은 간격 ' + o, p.join() === [0,st,2*st].join());
    ok('꼭 맞으면 여분의 쪽 없음 ' + o, f.vpPages(100 + st,100,o,t => t).length === 2);
  }
  ok('짧은 글 한 쪽', f.vpPages(60,100,0,t => t).length === 1);
  ok('마지막도 줄 머리에 맞춤', f.vpPages(201,100,15,t => t - 5).join() === '0,80,160');
  f.vpLayout(); ok('마지막 쪽에 필요한 여백만', pad === '69px' && f.vpAim(1) === 85);
  const row = {classList:{contains:k => k === 'rw'}, getBoundingClientRect:() => ({top:160, bottom:198})};
  V.items = [{e:{lastElementChild:row, getBoundingClientRect:() => ({top:155,bottom:201}), querySelectorAll:() => [row]}}];
  f.vpLayout(); ok('실제 줄 머리 보정과 여백을 함께 반영', V.pages.join() === '0,85,155' && pad === '54px');
  row.getBoundingClientRect = () => ({top:160,bottom:185});
  f.vpLayout(); ok('문단 아래 여백 때문에 빈 쪽이 생기지 않음', V.pages.join() === '0,85' && pad === '0px');
  V.items = []; f.vpLayout();
  vs.scrollTop = 132; ok('스크롤 뒤 다음 쪽을 건너뛰지 않음', f.vpAim(1) === 170);
  V.ph.push({from:132,to:170}); vs.scrollTop = 170; f.vpNo();
  ok('마지막 번호와 멈춤, 손으로 둔 자리 복귀', vpn.textContent === '3 / 3' && f.vpAim(1) === null && f.vpAim(-1) === 132);
  vs.scrollTop = 85; f.vpNo(); ok('직접 옮긴 뒤 옛 기록 제외', f.vpAim(-1) === 0 && !V.ph.length && vpn.textContent === '2 / 3');
}

// 복사 블럭과 가로줄 블럭(1231-9)
{
  const c = rd('note/src/core.js'), h = rd('note/src/hrb.js'), ap = rd('note/src/app.js'), cut = (s, a, z) => s.slice(s.indexOf(a), s.indexOf(z, s.indexOf(a))); let id = 0;
  const f = new Function('ln', 'S', `const cl = ls => ls.map(l => ({...l})), atom = l => ['hr','img','ai','tb'].includes(l.x), isHead = l => l.h > 0, L = () => [];` + cut(c, 'const span =', '\n') + '\n' + cut(c, 'const hrEnd', '\n') + '\n' + cut(c, 'const heads', '\n') + '\n' + cut(c, 'const chEnd', '\n') + '\n' + cut(c, 'function opCp(', '// 가로줄 · 그림') + cut(h, 'function hbBlks(', 'function hbSoon') + cut(ap, 'function foldSet(', '// 접힌 곳을 고치게') + 'return {opCp, hbBlks, cpRuns, foldSet};');
  const S = {id:'n', v:0, fold:{}}, F = f((t, m, o = {}) => L('x' + ++id, t, {m, ...o}), S), X = ls => ls.map(l => (l.x || '') + ':' + l.t).join('|');
  let r = F.opCp([L('a', '문자에서 이만큼 고르기'), L('b', '끝')], {a:[0, 5], z:[0, 8]}); ok('줄의 가운데를 고르면 그 글만', X(r.ls) === ':문자에서|cp:이만큼|:고르기|:끝' && r.ls.every(l => l.m.length === l.t.length) && NC.same(r.sel, {a:[1, 0], z:[1, 3]}), r);
  r = F.opCp([L('a', '하나', {b:1}), L('b', '둘', {b:1}), L('m', '비밀', {x:'memo'}), L('c', '셋')], {a:[0, 1], z:[3, 0]}); ok('글머리는 줄째로, 나만 보는 메모는 담지 않음', X(r.ls) === 'cp:하나|cp:둘|memo:비밀|:셋', X(r.ls));
  r = F.opCp([L('a', '하나', {x:'cp'}), L('b', '둘')], {a:[1, 0], z:[1, 1]}); ok('옆의 복사 블럭과 따로', X(r.ls) === 'cp:하나|:|cp:둘|:' && F.cpRuns(r.ls).length === 2, X(r.ls));
  r = F.opCp(r.ls, {a:[2, 1], z:[2, 1]}); ok('한 번 더 누르면 풀림', F.cpRuns(r.ls).length === 1);
  const D = [L('a', '위'), L('h', '', {x:'hr'}), L('b', '제목', {h:1}), L('c', '글'), L('k', '', {x:'hr'}), L('d', '아래')], B = F.hbBlks(D).map(b => [b.h, b.a, b.z].join()); ok('가로줄로 나눈 블럭', B.join('/') === ',0,1/h,2,4/k,5,6', B); ok('가로줄이 없으면 블럭도 없음', !F.hbBlks([L('a', '글')]).length);
  S.fold.n0 = {h:true, b:true}; r = F.foldSet(D); ok('가로줄 블럭을 접으면 그 안의 제목까지, 다음 가로줄은 그대로', r[2] && r[3] && !r.s2 && !r[4] && !r[0] && r.h1 === 2 && r.p1 === "제목" && !r[5], r);
  const doc = x => ({id:'z', title:'', vs:[{i:'v', n:'', ls:[L('a', '글', {x})]}]}); ok('상자가 든 노트도 지난 모습으로 되돌릴 수 있음', ['p', 'q', 'e', 'cp', 'memo'].every(x => NC.histRestore(doc(x), {d:doc(x)})) && !NC.histRestore(doc('zz'), {d:doc('zz')}));
  ok('옆 창의 번호도 너비를 받음', /--nw:\$\{a\.w/.test(cut(rd('note/src/desk.js'), 'function pvHtml0', 'function emptyHtml')));
}

{
  const {ln, opBullet, opRest, opNumFormat, opEnter, toPlain, glyph, numOf} = new Function('BK',
    rd('note/src/core.js') + '\nreturn {ln, opBullet, opRest, opNumFormat, opEnter, toPlain, glyph, numOf};')([]);
  const row = (t, lv = 0) => ln(t, undefined, {lv, b:5});
  const ls = [row('가'), row('나', 1), row('다', 2), row('라'), ln('본문'), row('마')];
  const marks = a => a.map((l, i) => glyph(l, i, a)).join(' ');
  ok('연장 번호', marks(ls) === '1. 1-1 1-1-1 2.  1.');
  const circ = opNumFormat(ls, 2, 'circle');
  ok('하위 항목에서 목록 전체 원형', marks(circ) === '① ① ① ②  1.');
  const r = opRest(circ, 0, 20);
  ok('시작점 하나와 범위 초과 복사', r[0].startAt === 20 && !r[0].r && !r[3].startAt &&
    toPlain(r) === '⑳ 가\n    ① 나\n        ① 다\n(21) 라\n본문\n1. 마');
  ok('괄호 교체', marks(opNumFormat(r, 1, 'paren')) === '(20) (1) (1) (21)  1.');
  ok('오른쪽 괄호 교체', marks(opNumFormat(r, 1, 'right')) === '20) 1) 1) 21)  1.');
  ok('연장 복귀', marks(opNumFormat(r, 2, '')) === '20. 20-1 20-1-1 21.  1.');
  ok('이전 번호 잇기', numOf(opRest(opRest(r, 3, 8), 3, 0), 3) === 21);
  ok('옛 번호 호환', numOf([{...ls[0], r:7}, ln('본문'), {...ls[3], r:-1}], 2) === 8);
  ok('잘못된 시작점 거름', [-2, 2.5, Infinity].every(n => !opRest(ls, 0, n)));
  const next = opEnter(r, [0, 1]).ls;
  ok('엔터는 형식만 이어받음', next[1].numFmt === 'circle' && !next[1].startAt && numOf(next, 1) === 21);
  const split = [{...row('앞', 1), numFmt:'circle'}, ln('본문', undefined, {lv:1}), row('뒤', 1)];
  ok('같은 깊이 본문 뒤 번호와 서식은 새 목록', numOf(split, 2) === 1 &&
    opNumFormat(split, 2, 'off')[0].b === 5 && opNumFormat(split, 0, 'paren')[2].numFmt === undefined);
  const added = opBullet([...split, ln('추가', undefined, {lv:1})], {a:[3, 0], z:[3, 0]}, 5);
  ok('목록 연장 때 앞 목록 서식이 넘어오지 않음', !added[2].numFmt && !added[3].numFmt);
  for (const gap of [ln(''), ln('', undefined, {x:'img'}), ln('', undefined, {x:'tb'}), ln('설명', undefined, {lv:2})]) {
    const chain = [row('앞', 1), gap, row('뒤', 1)];
    ok('번호가 이어지는 줄은 서식도 함께 변경', numOf(chain, 2) === 2 && opNumFormat(chain, 2, 'right')[0].numFmt === 'right');
  }
  const off = opNumFormat(r, 2, 'off');
  ok('목록 끄기', off.slice(0, 4).every(l => !l.b && !l.startAt && !l.numFmt) && off[5].b === 5);
  const s = {a:[0, 0], z:[3, 1]};
  ok('도구로 켜고 끄기', marks(opBullet(off, s, 5)) === marks(ls) && marks(opBullet(r, s, 5)) === marks(off));
  ok('목록을 늘릴 때 형식 유지', opBullet([...circ.slice(0, 4), ln('끝')], {a:[4, 0], z:[4, 0]}, 5)[4].numFmt === 'circle');
}

{
  const app = rd('note/src/app.js'), tabs = rd('note/src/ntab.js'), hdr = rd('note/src/hdr.js');
  const init = app.slice(app.indexOf('const S = Object.assign('), app.indexOf('; coreOn = S.core'));
  const cards = new Function('saved', 'const seed = () => [], NBS = seed, SETS = seed, KSS = seed, store = {get:() => saved};' + init + ';return S.cards;');
  ok('카드 기본값과 저장한 선택', cards() && !cards({cards:false}) && cards({cards:true}));
  const S = {tab:'nb', nb:'책'}, up = {'책':'폴더', '폴더':'서랍'};
  const tab = new Function('S', 'up', `
    const getNb = () => S.tab === 'nb' && S.nb && {id:S.nb}, fOn = () => false, upOf = b => up[b.id],
      lrPick = id => S.nb = id, ACT = {nbBack:() => S.nb = null}, segGo = () => {}, drawList = segGo, save = segGo;
    return ({${app.slice(app.indexOf('tab(e) {'), app.indexOf(', open(e, ev)'))}}).tab;`)(S, up);
  const tap = () => { tab({dataset:{v:'nb'}}); return S.nb; };
  ok('노트북 탭 한 단계씩', tap() === '폴더' && tap() === '서랍' && tap() === null && tap() === null);
  S.tab = 'note'; S.nb = '책';
  ok('다른 탭에서 돌아오면 제자리', tap() === '책');
  const t = {value:'가람 27-0101', isConnected:true, focus() { this.setSelectionRange(0, this.value.length); },
    setSelectionRange(a, b) { this.a = a; this.b = b; }};
  const focus = new Function('t', 'document', 'S', hdr.match(/const ttEnd = [^;]+;/)[0] +
    'const setTimeout = f => f(), TOUCH = false;' + tabs.slice(tabs.indexOf('if (t) setTimeout', tabs.indexOf('function ntMake')), tabs.indexOf('\n}', tabs.indexOf('function ntMake'))));
  focus(t, {}, S);
  ok('새 제목이 선택되어도 커서는 맨 끝', t.a === t.value.length && t.b === t.a);
  t.setSelectionRange(2, 2); focus(t, {activeElement:t}, S);
  ok('직접 잡은 제목 커서는 그대로', t.a === 2 && t.b === 2);
}

// 본문 아래에서 시작한 터치가 목록 손잡이의 끌기로 이어지는지 확인한다.
{
  const src = rd('note/src/lane.js'), handlers = {}, LR = {on:1, x:180}, S = {side:1};
  const env = {LR, S, BKC:{}, BKE:24, D:{addEventListener:(k, f) => handlers[k] = f},
    ed:{getBoundingClientRect:() => ({height:100, bottom:300})}, app:{getBoundingClientRect:() => ({left:0})},
    lrP:() => false, nd:null, rd:null, gEnd(){}, swOff(){}, lrTip(){},
    lrE:() => ({classList:{add(){}}, setPointerCapture(){}}), lrMv:x => LR.x = x - LR.dr.o};
  Function(...Object.keys(env), src.slice(src.indexOf('function lrBelow'), src.indexOf('/* 세로선 잡기')) +
    src.slice(src.indexOf('let bl = null;'), src.indexOf("side.addEventListener('wheel'")))(...Object.values(env));
  const swipe = (y, dx, dy, type = 'touch', bg = true) => {
    LR.x = 180; LR.dr = null;
    const e = {pointerType:type, isPrimary:true, pointerId:7, clientX:600, clientY:y, target:{matches:() => bg, closest:() => null}};
    handlers.pointerdown(e);
    handlers.pointermove({...e, clientX:600 + dx, clientY:y + dy});
    return LR.x;
  };
  ok('본문 아래 왼쪽은 1열 닫기에 양보하고 오른쪽은 손잡이 이동', swipe(350,-60,2) === 180 && !LR.dr && swipe(350,45,1) === 225 && LR.dr.m);
  ok('글 줄, 줄 옆, 단추, 세로 스크롤과 마우스는 제외', swipe(280,50,0) === 180 && swipe(350,50,0,'touch',false) === 180 &&
    swipe(350,5,60) === 180 && swipe(350,50,0,'mouse') === 180);
}

console.log(`\n결과: 통과 ${n - bad} · 실패 ${bad}`); process.exit(bad ? 1 : 0);
})();
