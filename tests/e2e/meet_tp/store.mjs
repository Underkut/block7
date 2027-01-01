// 진짜 앱처럼 켠다(시험 화면 아님): 로그인해 둔 기기 둘 + 지어낸 계정(파이어스토어 흉내) + 기기 저장(IDB 흉내). 저장 · 이어 하기 · 다른 기기 · 로그아웃
import {open, T, done, page} from './page.mjs';
const J = JSON.stringify, CL = {docs:new Map(), subs:[]};
const back = (q, v) => v && v.__ts ? {toMillis:() => v.__ts} : v, stamp = (q, x) => x && x.__now ? {__ts:Date.now()} : x;
const snap = k => ({id:k.split('/').pop(), exists:CL.docs.has(k), metadata:{fromCache:false, hasPendingWrites:false}, data:() => CL.docs.has(k) ? JSON.parse(J(CL.docs.get(k)), back) : undefined});
const fire = k => CL.subs.slice().forEach(s => s.k === k && setTimeout(() => s.on && s.f(snap(k)), 0));
const set = (k, v) => { CL.docs.set(k, JSON.parse(J(v, stamp))); fire(k); }, gone = k => { CL.docs.delete(k); fire(k); };
const doc = k => ({k, collection:c => coll(k + '/' + c), get:async () => snap(k), set:async v => set(k, v), delete:async () => gone(k), onSnapshot(f) { const s = {k, f, on:true}; CL.subs.push(s); setTimeout(() => s.on && f(snap(k)), 0); return () => { s.on = false; }; }});
const coll = k => ({doc:i => doc(k + '/' + i), get:async () => ({docs:[...CL.docs.keys()].filter(x => x.startsWith(k + '/') && !x.slice(k.length + 1).includes('/')).map(snap)})});
const db = {collection:coll, runTransaction:f => f({get:r => r.get(), set:(r, v) => set(r.k, v)})};
// 기기 저장과 계정만 바꿔 끼운다
const SWAP = `;window.__sto = window.__STO; Object.assign(IDB, {get:async k => { const v = __sto.get(k); return v === undefined ? undefined : JSON.parse(v); }, mix:async (k, f) => { const o = __sto.get(k), v = f(o === undefined ? undefined : JSON.parse(o)); if (v !== undefined) __sto.set(k, JSON.stringify(v)); return v; }, del:async k => { __sto.delete(k); }});
window.__link = () => { A.fb = {auth:{currentUser:{uid:A.uid}}, db:window.__DB, fv:{serverTimestamp:() => ({__now:1})}}; setStaff([{id:'p2', name:'이다윗', title:'목사', src:'로테이션', email:'hb@example.com'}, {id:'p4', name:'최한나', title:'전도사', src:'로테이션', email:'hanna@example.com'}]); };`;
const H = page(false, SWAP);
const boot = async sto => {
  const t = open({html:H, w:1440, hook:W => { W.__STO = sto; W.__DB = db; W.MEET_EMU = 'none'; W.localStorage.setItem('b7meet_user', J({uid:'u1', email:'x@example.com'})); W.fetch = async () => { throw new Error('막음'); }; }});
  await t.wait(40); t.W.__link(); t.M.render(); return t;
};
const MACK = 'plaud/u1/mac/집', mac = (on, v = 'h. 27-0101-1') => CL.docs.set(MACK, {v, aik:true, at:{__ts:on ? Date.now() : 1}}), jobs = () => [...CL.docs.keys()].filter(k => /meetai_/.test(k));
const start = async (t, mid, n = 0) => { const P = t.W.__tpt; P.tpNew(mid); P.tpSet(P.TPS[n].t); P.tpShow('tin'); t.ACT.tpGo1(); await t.wait(30); };

const S1 = new Map(), a = await boot(S1), A = a.W.__tpt; T('기기 1 열림', A.A.uid === 'u1' && !a.errs.length, a.errs.join('\n').slice(0, 500));
// 맥이 하나도 없을 때 · 도우미가 옛 판일 때
await start(a, ''); T('맥이 없으면 다른 길', /맥이 아직 없어요/.test(a.S.tp.err) && !!a.$('.tpway [data-act="tpOwn"]') && a.S.tp.st === 'tin', a.S.tp.err);
mac(true, 'h. 26-1231-1'); a.ACT.tpGo1(); await a.wait(20); T('옛 도우미면 새로 받으라고', /새로 받기/.test(a.S.tp.err) && !!a.$('.tpway a[href*="plaudhub"]') && !jobs().length, a.S.tp.err);
// 맥이 꺼져 있을 때: 맡겨 두고 앱을 닫는다
mac(false); a.ACT.tpGo1(); await a.wait(30); T('맡김 한 장', jobs().length === 1 && CL.docs.get(jobs()[0]).ai === 'new'); T('맥이 꺼져 있다고', /맥이 꺼져/.test(a.$('#tpw-t').textContent), a.$('#tpw-t').textContent);
T('명단을 내보내지 않음', !/최한나 전도사|명단:/.test(CL.docs.get(jobs()[0]).q)); await A.tpSaveNow(); a.close(); CL.subs.length = 0;
const b = await boot(S1), B = b.W.__tpt; T('다시 켜면 하던 정리가 남음', b.S.tp && b.S.tp.st === 'twork' && b.S.tp.rd.segs.length > 10 && !!b.$('.tpe')); B.tpWake(); await b.wait(20);
const jk = jobs()[0], ex = B.TPS[0]; set(jk, {...CL.docs.get(jk), ai:'run'}); await b.wait(10); T('맥이 읽는 중', b.S.tp.job.ph === 'run');
set(jk, {v:1, ai:'ok', a:J({...ex.j, agenda:ex.j.agenda.map(g => ({...g, to:''}))})}); await b.wait(30); T('답이 오면 미리 보기', b.S.tp.st === 'tview' && b.S.tp.plan.rows.length > 2, b.S.tp.err); T('맡긴 장은 지움', !jobs().length);
// 미리 보기에서 대답한 것도 앱을 닫았다 열면 그대로
b.S.tp.kind = 'new'; b.S.tp.plan.rows[0].ls[0].st = 'x'; await B.tpSaveNow(); b.close(); CL.subs.length = 0;
const c = await boot(S1), C = c.W.__tpt; T('대답도 남음', c.S.tp.st === 'tview' && c.S.tp.plan.rows[0].ls[0].st === 'x'); c.ACT.tpOpen(); T('종이가 열림', !!c.$('.tpp')); c.ACT.tpGo(); await c.wait(60);
const m = c.S.meetings.find(x => x.tp), bid = m && m.tp[0].id, SRC = 'pray/u1/c/meettp_' + bid; T('회의록이 생김', !!m && m.cards.some(x => x.sr)); T('원문은 따로 계정에', CL.docs.has(SRC));
C.collect(); const dj = J(C.E.docs[m.id]); T('회의 글에는 원문이 없음 · 표만', !dj.includes(ex.t.split('\n').filter(x => x.length > 30)[0].slice(0, 24)) && /"sr"/.test(dj) && C.E.docs[m.id].v === 6);
await C.tpSaveNow(); T('일감이 비었음', JSON.parse(S1.get('tp|u1')).job === null);
// 이름 기억
c.S.fixes.push({a:'강안리', b:'광안리'}); C.fixSave(); await c.wait(1000); T('기억한 이름이 계정에', /광안리/.test((CL.docs.get('pray/u1/c/meettp_set') || {}).j));
// 끊긴 채 기억한 이름: 앱을 닫았다 열어도 이어지면 계정으로 (0101 검토)
const onl = (t, v) => Object.defineProperty(t.W.navigator, 'onLine', {value:v, configurable:true}), SETK = 'pray/u1/c/meettp_set';
{ onl(c, false); c.S.fixes.push({a:'해운데', b:'해운대'}); C.fixSave(); await c.wait(1000); await C.tpSaveNow(); T('끊긴 동안은 안 올라감', !/해운대/.test(CL.docs.get(SETK).j)); const s = new Map(S1), e = await boot(s); e.W.__tpt.tpWake(); await e.wait(30); T('다시 열어 이어지면 올라감', /해운대/.test(CL.docs.get(SETK).j)); await e.W.__tpt.tpSaveNow(); T('올린 뒤에는 표시가 꺼짐', JSON.parse(s.get('tp|u1')).sd === 0); e.close(); onl(c, true); }
// 날짜 없는 전사문: AI 에게 알리는 회의한 날은 그 회의의 날 · 내가 고른 날
{ const rd = {date:''}; T('보강은 그 회의의 날', C.tpDay({rd, date:'2027-01-01'}, {date:'2026-12-08'}) === '2026-12-08'); T('새 회의는 고른 날', C.tpDay({rd, date:'2026-12-20'}, null) === '2026-12-20'); T('전사문에 날이 있으면 보강은 그날', C.tpDay({rd:{date:'2026-12-09'}, date:'2027-01-01'}, {date:'2026-12-08'}) === '2026-12-09');
  C.tpNew(''); C.tpSet(ex.t.split('\n').filter(x => !/202\d|\d+월/.test(x)).join('\n')); c.S.tp.kind = 'new'; c.S.tp.date = '2026-12-20'; C.tpShow('tin'); mac(true); c.ACT.tpGo1(); await c.wait(30); T('맡긴 글에 고른 날', /회의한 날은 2026-12-20/.test((CL.docs.get(jobs()[0]) || {}).q), [c.S.tp.rd.date, c.S.tp.kind, c.S.tp.st, c.S.tp.err, ((CL.docs.get(jobs()[0]) || {}).q || '').match(/회의한 날.{0,20}/)].join('|')); c.ACT.tpStop(); await c.wait(20); c.S.tp = null; }
// 기기 2: 회의 글만 받은 새 기기
const S2 = new Map(), d = await boot(S2), D = d.W.__tpt; D.E.docs[m.id] = JSON.parse(dj); const m2 = D.toUi(D.E.docs[m.id]); d.S.meetings.push(m2); d.S.mid = m2.id; d.S.screen = 'detail'; d.M.render();
T('다른 기기에서도 모서리', !!d.$('#tpcw .tpc')); T('열어 보기만 해서는 안 바뀜', D.MC.same(D.uiDoc(m2), C.uiDoc(m)), J(D.uiDoc(m2)).slice(0, 300));
d.ACT.suT(); T('원문을 불러오는 동안', /불러오고/.test(d.$('#tpu').textContent)); await d.wait(40); T('원문이 계정에서 옴', d.$$('#tpu .sgm').length > 10, d.$('#tpu').textContent.slice(0, 200));
d.click(d.$$('#main [data-sr]')[2]); T('줄 → 나온 말', d.$$('#tpu .sgm.on').length > 0); D.tpNew(''); await d.wait(20); T('기억한 이름이 넘어옴', d.S.fixes.some(f => f.b === '광안리')); d.S.tp = null;
// 원문이 계정에도 없을 때
{ D.TPR.clear(); S2.clear(); const was = CL.docs.get(SRC); gone(SRC); d.M.render(); await d.wait(30); T('없으면 없다고', /찾지 못했어요/.test(d.$('#tpu').textContent), d.$('#tpu').textContent.slice(0, 120)); CL.docs.set(SRC, was); }
// 그만두기 · 실패 · 로그아웃
mac(true); await start(c, ''); T('맥이 켜져 있으면', /기다려요/.test(c.$('#tpw-t').textContent)); c.ACT.tpStop(); await c.wait(10); T('그만두면 맡긴 장을 거둠', !jobs().length && c.S.tp.st === 'tin');
c.ACT.tpGo1(); await c.wait(20); set(jobs()[0], {v:1, ai:'fail', err:'모델을 골라 주세요'}); await c.wait(20); T('실패를 알림', /모델을 골라/.test(c.S.tp.err) && !!c.$('.tpway a') && !jobs().length, c.S.tp.err); c.ACT.tpOwn(); T('내가 쓰는 AI로', c.S.tp.st === 'town');
await C.tpSaveNow(); T('로그아웃 전에는 있음', [...S1.keys()].some(k => k.startsWith('tps|'))); C.A.leaveOk = true; await c.ACT.logout(); await c.wait(30);
T('로그아웃하면 이 기기의 원문 · 일감이 없어짐', ![...S1.keys()].some(k => k.startsWith('tp')) && !c.S.tp && !c.S.fixes.length, [...S1.keys()].join());
for (const [n, t] of [['1', a], ['2', b], ['3', c], ['4', d]]) T('오류 없음 ' + n, !t.errs.length, t.errs.slice(0, 2).join('\n').slice(0, 800)); done();
