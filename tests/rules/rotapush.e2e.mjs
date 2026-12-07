// 교역자 로테이션 알림 서버(wallet-functions/src/rotapush.js, 1123-B B4)를 Firestore 에뮬레이터에 붙여 실제로 돌린다.
// 로그인 토큰 확인 · 푸시 보내기(FCM)만 가짜로 바꾼다 — 데이터베이스 읽기 · 쓰기 · 트랜잭션 · 질문은 진짜.
// 이름 · 이메일은 지어낸 것. 시계는 서버의 시험 고리(_clock)로 2026-12-05(토) 저녁에. ⑤ 는 내 자리 변경 알림(1128 F1) + 종 기록(1207-R R6b) · ⑥ 은 부산 불가한 날 알림(1130 ⑨-2) · ⑦ 은 출석부 입력 알림(1204 ⑤ — 시트 읽기 attread.gen 만 가짜).
//   cd tests/rules && npx firebase emulators:exec --only firestore --project demo-rota "node rotapush.e2e.mjs"
//   (먼저 wallet-functions/src 에서 npm install)
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), SRC = path.join(here, '..', '..', 'wallet-functions', 'src');
const require = createRequire(path.join(SRC, 'index.js'));
let pass = 0, fail = 0;
const eq = (name, got, want) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a === b) { pass++; console.log('  ✓ ' + name); } else { fail++; console.log('  ✗ ' + name + '\n    결과: ' + a + '\n    기대: ' + b); } };

// ── 가짜 둘: 로그인 토큰(글 = JSON) · FCM 보내기(받은 것을 모아 둠, 'dead' 등록 번호는 죽은 것으로)
const sent = [];
const stub = (id, exp) => { const f = require.resolve(id); require.cache[f] = { id: f, filename: f, loaded: true, exports: exp }; };
stub('firebase-admin/auth', { getAuth: () => ({ verifyIdToken: async (t) => { const o = JSON.parse(t); if (!o.uid) throw new Error('bad'); return o; } }) });
stub('firebase-admin/messaging', { getMessaging: () => ({ sendEachForMulticast: async (m) => { sent.push(m); return { successCount: m.tokens.filter(t => t !== 'dead').length, responses: m.tokens.map(t => (t === 'dead' ? { error: { code: 'messaging/registration-token-not-registered' } } : {})) }; } }) });
// 출석부 시트 읽기(1204 ⑤) — rotaAtt 와 같은 읽기 코드(attread.gen.js)만 가짜로: 구글 열쇠 · 시트 대신 정해 둔 줄(이름 칸 n 까지 — 서버가 버리는지 봄)
const ATT = { recs: [], calls: 0 };
stub(path.join(SRC, 'attread.gen.js'), () => ({ window: async (owner, from, to) => { ATT.calls++; return ATT.recs.filter(x => x.d >= from && x.d <= to); } }));
const { initializeApp } = require('firebase-admin/app');
initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'demo-rota' });
const { getFirestore } = require('firebase-admin/firestore');
const db = getFirestore();
const P = require(path.join(SRC, 'rotapush.js'));
const R = require(path.join(SRC, 'rotation-core.gen.js'));

let NOW = Date.parse('2026-12-05T19:50:00+09:00');
P._clock(() => NOW);
const HB = 'HBuid0000001', ST = 'STuid0000002', OUT = 'OUTuid000003';
const tok = (uid, email, ok = true) => JSON.stringify({ uid, email, email_verified: ok });
async function call(who, p, body) {
  return new Promise((resolve) => {
    const req = { method: 'POST', path: p, url: p, headers: { authorization: 'Bearer ' + who, origin: 'https://sweeter.my' }, body: body || {}, get(h) { return this.headers[h.toLowerCase()]; } };
    const hd = {}, res = { statusCode: 200, on() { }, once() { }, emit() { }, setHeader(k, v) { hd[k.toLowerCase()] = v; }, getHeader(k) { return hd[k.toLowerCase()]; }, removeHeader(k) { delete hd[k.toLowerCase()]; },
      status(c) { this.statusCode = c; return this; }, json(o) { resolve({ code: this.statusCode, body: o }); }, send(o) { resolve({ code: this.statusCode, body: o }); }, end(o) { resolve({ code: this.statusCode, body: o }); } };
    P.rotapush(req, res);
  });
}
const doc = async (p) => { const s = await db.doc(p).get(); return s.exists ? s.data() : null; };

// ── 자료: HB 책(팀 · 그 주 부산 일정에 교역자) · 시트 표 둘 · 카톡 글 프리셋
const cell = (o) => o;
await db.doc(`rota/${HB}`).set({ team: ['staff@ex.com'], b18: { people: [{ id: 'p1', name: '가목사', email: 'staff@ex.com', at: 1 }], visits: [{ id: 'v|2026-12-06', date: '2026-12-06', who: ['p1'], at: 1 }] } });
await db.doc(`rota/${HB}/gs/bteam`).set({ v: 1, h: 'x1', at: 1, n: 2, tabs: [], warn: [], roles: { sun: [], fri: [] },
  sun: [{ date: '2026-12-06', svc: '2', relay: false, cells: cell({ '예배인도': ['한도윤'], '음향 & 중계': ['문이든'] }) }, { date: '2026-12-06', svc: '1', relay: true, cells: {} }],
  fri: [{ date: '2026-12-04', name: 'AWAKE', relay: false, cells: { '예배인도': ['이가람'] } }] });
await db.doc(`rota/${HB}/gs/bserve`).set({ v: 1, h: 'x2', at: 1, n: 1, tabs: [], warn: [], roles: { sun: [], fri: [] }, sun: [{ date: '2026-12-06', svc: '2', cells: { '봉독': ['고은결'] } }], fri: [] });
await db.doc(`rota/${HB}/kt/share`).set({ v: 1, items: { k1: { n: '인도', t: '{날} 2부 인도 {2부 예배 인도} · 교역자 {교역자}', ord: 1, share: true, del: false, at: 1 } } });
const rotaBefore = JSON.stringify(await Promise.all([`rota/${HB}`, `rota/${HB}/gs/bteam`, `rota/${HB}/gs/bserve`, `rota/${HB}/kt/share`].map(doc)));

console.log('\n① 켜기 · 팀 확인');
const STK = tok(ST, 'Staff@Ex.com');
let r = await call(STK, '/on', { team: HB, token: 'tokA', ua: 'iPhone' });
eq('① 팀 교역자(이메일 대소문자 무관) 켜기 → 기본 알림 하나 · 이 기기 · 다음 때 = 토 20:00', [r.code, r.body.on, r.body.mine, r.body.alerts.map(a => a.n), new Date(r.body.next + 9 * 3600e3).toISOString().slice(0, 16)],
  [200, true, true, ['주일 섬김'], '2026-12-05T20:00']);
let d = await doc(`rotapush/${ST}`);
eq('① 서버만 쓰는 칸에 팀 · 이메일 · 등록 번호(콜론 든 열쇠도) · 책에는 안 씀', [d.team, d.email, Object.keys(d.tokens), d.ok], [HB, 'staff@ex.com', ['tokA'], true]);
r = await call(tok(OUT, 'out@ex.com'), '/on', { team: HB, token: 'tokX' });
eq('① 팀 밖 사람 → 403 · 문서 안 생김', [r.code, await doc(`rotapush/${OUT}`)], [403, null]);
r = await call(tok(OUT, 'staff@ex.com', false), '/on', { team: HB, token: 'tokX' });
eq('① 이메일 확인 안 된 계정 → 403', r.code, 403);
r = await call(tok(ST, 'staff@ex.com'), '/on', { team: 'NOPE0000000', token: 'tokA' });
eq('① 없는 팀 → 403', r.code, 403);
r = await call('{}', '/status', {});
eq('① 로그인 없음 → 401', r.code, 401);
r = await call(tok(HB, 'hb@ex.com'), '/on', { team: HB, token: 'hb:tok:1' });
eq('① HB(주인) 켜기', [r.code, r.body.devices], [200, 1]);
r = await call(STK, '/on', { team: HB, token: 'dead' });
eq('① 두 번째 기기 · 설정 그대로', [r.body.devices, r.body.alerts.length], [2, 1]);

console.log('\n② 설정 저장 · 보낼 때');
r = await call(STK, '/set', { team: HB, token: 'tokA', alerts: [R.rpDefault(), { id: 'k', n: '카톡', shape: 'kt', kt: 'k1', svcs: ['2'], when: [{ d: -1, t: '20:00' }] }, { id: 'f', n: '금요', svcs: ['fri'], roles: ['예배 인도'], when: [{ d: -1, t: '20:00' }] }, { bad: 1, svcs: 'x' }] });
eq('② 저장 → 다듬어짐(모르는 줄은 기본값으로) · 다음 때', [r.code, r.body.alerts.map(a => a.id), r.body.alerts[3].n, new Date(r.body.next + 9 * 3600e3).toISOString().slice(0, 16)], [200, ['a1', 'k', 'f', 'a2'], '알림', '2026-12-05T20:00']);
await call(tok(HB, 'hb@ex.com'), '/set', { team: HB, alerts: [{ id: 'm', n: '내 주만', svcs: ['2'], roles: ['봉독'], when: [{ d: -1, t: '20:00', w: 'mine' }] }] });
NOW = Date.parse('2026-12-05T19:59:00+09:00'); await P.rotaDue();
eq('② 때가 아니면 아무것도 안 보냄', sent.length, 0);
NOW = Date.parse('2026-12-05T20:00:20+09:00'); await P.rotaDue();
const mine = sent.filter(m => m.tokens.includes('tokA'));
eq('② 토 20:00: 교역자에게 두 통(기본 · 카톡 글) — 고른 정보가 없는 알림(a2)은 안 감 · 금요는 지난 날이라 없음', mine.map(m => [m.notification.title, m.notification.body]),
  [['내일 부산 주일 2부', '예배 인도 한도윤\n음향 문이든\n봉독 고은결'], ['내일 부산 주일 2부', '내일 2부 인도 한도윤 · 교역자 가목사']]);
eq('② 기기 둘에 함께 · 누르면 그 주 · 죽은 등록 번호는 걷어 냄', [mine[0].tokens, mine[0].webpush.fcmOptions.link, Object.keys((await doc(`rotapush/${ST}`)).tokens)], [['tokA', 'dead'], 'https://sweeter.my/rotation/?rp=svc&d=2026-12-06', ['tokA']]);
eq('② HB 의 \'내 부산 주만\' — HB 는 그 주 부산 일정에 없음 → 안 감', sent.filter(m => m.tokens.includes('hb:tok:1')).length, 0);
d = await doc(`rotapush/${ST}`);
eq('② 보낸 뒤: 다음 때 = 다음 주 목(금요 전날) · 보낸 열쇠 셋(안 간 것도 — 다시 안 봄) · 잡기 풀림', [new Date(d.at + 9 * 3600e3).toISOString().slice(0, 16), d.fired.length, d.claim === undefined, d.sent === NOW], ['2026-12-10T20:00', 3, true, true]);
const n0 = sent.length; NOW += 30e3; await P.rotaDue();
eq('② 한 번 더 틱 → 두 번 안 보냄', sent.length, n0);
eq('② 책 · 시트 표 · 프리셋은 그대로(읽기만)', JSON.stringify(await Promise.all([`rota/${HB}`, `rota/${HB}/gs/bteam`, `rota/${HB}/gs/bserve`, `rota/${HB}/kt/share`].map(doc))) === rotaBefore, true);
eq('② users · pushTokens · b7plan 안 건드림', [(await db.collection('users').get()).size, (await db.collection('b7plan').get()).size], [0, 0]);

console.log('\n③ 시험 · 상태');
r = await call(STK, '/test', { team: HB, token: 'tokA', alert: { svcs: ['fri'], roles: ['예배 인도'] } });
eq('③ 시험: 다음에 말할 예배(다음 주 금요가 표에 없으면 \'찾지 못함\')', [r.code, r.body.total, /시험 알림/.test(sent[sent.length - 1].notification.title)], [200, 1, true]);
NOW = Date.parse('2026-12-01T09:00:00+09:00');
r = await call(STK, '/test', { team: HB, alert: { svcs: ['fri'], roles: ['예배 인도'] } });
eq('③ 시험(12/1): 12/4 금요 글', [r.body.date, sent[sent.length - 1].notification.title, sent[sent.length - 1].notification.body], ['2026-12-04', '[시험] 12/4 부산 AWAKE', '예배 인도 이가람']);
NOW = Date.parse('2026-12-05T20:01:00+09:00');
r = await call(STK, '/status', { team: HB, token: 'tokA' });
eq('③ 상태: 이 기기 포함 · 기기 하나', [r.body.on, r.body.mine, r.body.devices], [true, true, 1]);

console.log('\n④ 팀에서 빠지면 · 끄기');
await db.doc(`rota/${HB}`).update({ team: [] });
await db.doc(`rotapush/${ST}`).update({ at: NOW - 1000, last: Date.parse('2026-12-12T19:59:00+09:00') });
NOW = Date.parse('2026-12-12T20:00:10+09:00'); const n1 = sent.length; await P.rotaDue();
d = await doc(`rotapush/${ST}`);
eq('④ 다음 때에 팀이 아니면 보내지 않고 끔(까닭 적음)', [sent.length - n1, d.on, d.at, /팀 명단/.test(d.err)], [0, false, null, true]);
r = await call(STK, '/set', { team: HB, alerts: [] });
eq('④ 팀이 아니면 설정 저장도 403', r.code, 403);
r = await call(tok(HB, 'hb@ex.com'), '/off', { token: 'hb:tok:1' });
d = await doc(`rotapush/${HB}`);
eq('④ 마지막 기기를 끄면 꺼짐 · 다음 때 없음 · 만든 알림은 남음', [r.code, d.on, d.at, Object.keys(d.tokens).length, d.alerts.length], [200, false, null, 0, 1]);

console.log('\n⑤ 내 자리 변경 알림 (1128 F1) — 책 문서 맨 위 chg · chgAt (HB 앱이 책과 같은 쓰기로 적은 꼴)');
await db.doc(`rota/${HB}`).set({ team: ['staff@ex.com'] }, { merge: true });
NOW = Date.parse('2026-12-01T09:00:00+09:00');
await call(STK, '/on', { team: HB, token: 'tokA', ua: 'iPhone' });
await call(tok(HB, 'hb@ex.com'), '/on', { team: HB, token: 'hb:tok:1' });
const T0 = Date.parse('2026-12-01T09:10:00+09:00');
const book2 = { people: [{ id: 'p1', name: '가목사', email: 'staff@ex.com', at: 1 }, { id: 'p0', name: '주인', email: 'hb@ex.com', at: 1 }],
  slots: [{ id: '2026-12-06|sun2|preach', who: ['p1'], at: 5 }, { id: '2026-12-13|sun1|offer', who: ['p0'], at: 5 }], visits: [{ id: 'v|2026-12-06', date: '2026-12-06', who: ['p1'], at: 1 }] };
// set merge 로 b18 을 통째로 · chg 는 합쳐 쓰기 — 앱 cloudSave 와 같은 모양
await db.doc(`rota/${HB}`).set({ b18: book2, chg: { 'p1|2026-12-06|sun2|preach': { o: '', t: T0 }, 'p0|2026-12-13|sun1|offer': { o: '', t: T0 } }, chgAt: T0 }, { merge: true });
await db.doc(`rota/${HB}`).set({ chg: { 'p1|2026-12-06|sun2|preach': { t: T0 + 60e3 } }, chgAt: T0 + 60e3 }, { merge: true });   // 다시 고침: 때만 → 처음 모양은 남음
let top = await doc(`rota/${HB}`);
eq('⑤ 합쳐 쓰기: 같은 줄을 다시 적어도 처음 모양(o)은 남고 때만 새로', top.chg['p1|2026-12-06|sun2|preach'], { o: '', t: T0 + 60e3 });
const bookBefore = JSON.stringify(top.b18);
let n2 = sent.length;
NOW = T0 + 60e3 + R.CHG_QUIET - 60e3; await P.rotaDue();
eq('⑤ 마지막 변경 뒤 1시간이 안 됐으면 안 보냄 · 기록 그대로', [sent.length - n2, !!(await doc(`rota/${HB}`)).chg], [0, true]);
NOW = T0 + 60e3 + R.CHG_QUIET + 20e3; await Promise.all([P.rotaDue(), P.rotaChg()]);   // 틱이 겹쳐도
const got = sent.slice(n2);
eq('⑤ 1시간 뒤: 교역자에게 한 통(틱이 겹쳐도) · HB 자신에게는 안 감', got.map(m => [m.tokens, m.notification.title, m.notification.body, m.webpush.fcmOptions.link, m.webpush.notification.tag]),
  [[['tokA'], '내 섬김 일정이 바뀌었습니다', '12/6(주일) 2부 설교에 배정되었습니다', 'https://sweeter.my/rotation/?rp=mine&d=2026-12-06', 'rota-chg']]);
top = await doc(`rota/${HB}`);
eq('⑤ 보낸 뒤: 책 문서의 chg · chgAt 만 지움 · 책(b18) · 팀 그대로 · 보낸 때 적음', [top.chg, top.chgAt, JSON.stringify(top.b18) === bookBefore, top.team, (await doc(`rotapush/${ST}`)).chgSent === NOW], [undefined, undefined, true, ['staff@ex.com'], true]);
const SENT1 = NOW;
eq('⑤ 종 기록(R6b): 교역자 칸 bell/{uid} 에 일정 열쇠(사람 id 뗌) · 글 · 때만 · 읽음 비움 · HB 자신 몫은 안 생김',
  [await doc(`rota/${HB}/bell/${ST}`), await doc(`rota/${HB}/bell/${HB}`)],
  [{ ls: [{ k: '2026-12-06|sun2|preach', x: '12/6(주일) 2부 설교에 배정되었습니다', t: SENT1 }], rd: {}, at: SENT1 }, null]);
n2 = sent.length; NOW += 60e3; await P.rotaDue();
eq('⑤ 다음 틱 → 두 번 안 보냄', sent.length - n2, 0);
r = await call(STK, '/chg', { team: HB, token: 'tokA', chg: false });
d = await doc(`rotapush/${ST}`);
eq('⑤ 스위치 끄기(/chg): 상태 · 다른 설정(알림 · 기기) 그대로', [r.code, r.body.chg, r.body.on, d.alerts.length > 0, Object.keys(d.tokens)], [200, false, true, true, ['tokA']]);
await db.doc(`rota/${HB}`).set({ chg: { 'p1|2026-12-06|sun2|preach': { o: '', t: NOW } }, chgAt: NOW }, { merge: true });
n2 = sent.length; NOW += R.CHG_QUIET + 60e3; await P.rotaDue();
eq('⑤ 끈 분께는 안 보냄 · 기록은 비움', [sent.length - n2, (await doc(`rota/${HB}`)).chgAt], [0, undefined]);
let bl = await doc(`rota/${HB}/bell/${ST}`);
eq('⑤ 종 기록은 푸시 스위치와 무관 — 끈 분 종에도 한 줄 더 쌓임(같은 일정 열쇠)', [bl.ls.length, bl.ls[1].k, bl.ls[1].t], [2, '2026-12-06|sun2|preach', NOW]);
// 푸시를 안 켠 교역자(교역자 칸 staff/{uid} 의 이메일로만 앎) · 다른 교역자가 읽음 표시한 것은 그대로
const ST2 = 'STuid0000005';
await db.doc(`rota/${HB}`).set({ team: ['staff@ex.com', 'two@ex.com'], b18: { ...book2, people: book2.people.concat([{ id: 'p2', name: '나목사', email: 'two@ex.com', at: 1 }]), slots: [book2.slots[0], { id: '2026-12-13|sun1|offer', who: ['p2'], at: 6 }] } }, { merge: true });
await db.doc(`rota/${HB}/staff/${ST2}`).set({ email: 'two@ex.com', at: 1 });
const RD = NOW; await db.doc(`rota/${HB}/bell/${ST}`).update({ rd: { 'b|2026-12-06': RD } });
await db.doc(`rota/${HB}`).set({ chg: { 'p2|2026-12-13|sun1|offer': { o: '', t: NOW } }, chgAt: NOW }, { merge: true });
n2 = sent.length; NOW += R.CHG_QUIET + 60e3; await P.rotaDue();
bl = await doc(`rota/${HB}/bell/${ST}`);
eq('⑤ 푸시 안 켠 교역자 → 보내지는 않고 종에만 · 남의 변경은 내 종에 안 쌓임 · 내 읽음 그대로',
  [sent.length - n2, (await doc(`rota/${HB}/bell/${ST2}`)).ls.map(l => [l.k, l.x]), bl.ls.length, bl.rd],
  [0, [['2026-12-13|sun1|offer', '12/13(주일) 1부 헌금인도에 배정되었습니다']], 2, { 'b|2026-12-06': RD }]);
r = await call(STK, '/chg', { team: HB, token: 'tokA', chg: true });
await db.doc(`rota/${HB}`).set({ chg: { 'p1|2026-12-06|sun2|preach': { o: '1', t: NOW } }, chgAt: NOW }, { merge: true });   // 넣었다 뺀 줄(지금 그대로 듦)
n2 = sent.length; NOW += R.CHG_QUIET + 60e3; await P.rotaDue();
eq('⑤ 다시 켬 · 되돌린 것뿐이면 안 보냄', [r.body.chg, sent.length - n2, (await doc(`rota/${HB}`)).chgAt], [true, 0, undefined]);
r = await call(tok(OUT, 'out@ex.com'), '/chg', { team: HB, chg: false });
eq('⑤ 팀 밖 사람의 /chg → 403', [r.code, await doc(`rotapush/${OUT}`)], [403, null]);
eq('⑤ users · pushTokens · b7plan 그대로 없음', [(await db.collection('users').get()).size, (await db.collection('b7plan').get()).size], [0, 0]);

console.log('\n⑥ 불가한 날 알림 (1130 ⑨-2 · 1207-R R7) — 날마다 10시 창: 부산 = 월요일 · 분당 = 여는 날 · 마감 전날, 아직인 분께만, 같은 날 한 번');
const book3 = { people: [{ id: 'p1', name: '가목사', email: 'staff@ex.com', roles: ['busan', 'preach'], at: 1 }, { id: 'p0', name: '주인', email: 'hb@ex.com', roles: ['busan'], at: 1 }],
  bnok: [{ id: 'k|p0', t: '2027-03-07', at: 7 }] };   // HB 본인은 책에 바로 '3/7 까지 봤음'
await db.doc(`rota/${HB}`).set({ b18: book3 }, { merge: true });
const nobSent = () => sent.filter(m => /^rota-nob-/.test(m.webpush.notification.tag));
const before6 = JSON.stringify(await doc(`rota/${HB}`));
NOW = Date.parse('2026-12-21T09:59:00+09:00'); let n3 = nobSent().length; await P.rotaDue();
eq('⑥ 10시 전 → 안 보냄', nobSent().length - n3, 0);
NOW = Date.parse('2026-12-21T10:00:30+09:00'); await Promise.all([P.rotaDue(), P.rotaNob()]);   // 틱이 겹쳐도
let g6 = nobSent().slice(n3);
eq('⑥ 월요일 10시: 아직인 교역자에게만 한 통(틱이 겹쳐도) · 끝 날까지 본 HB 는 안 감 · HB 원문 글 · 누르면 부산 판',
  g6.map(m => [m.tokens, m.notification.title, m.notification.body, m.webpush.fcmOptions.link]), [[['tokA'], '부산 불가한 날 체크', '3월 7일까지의 부산 일정 중 불가한 날짜를 오늘까지 체크해주세요.', 'https://sweeter.my/rotation/?nob=bs']]);
eq('⑥ 본 날을 rotapush 에 남김(안 보낸 HB 도 — 창 안에서 다시 안 읽게) · 책은 그대로', [(await doc(`rotapush/${ST}`)).nob, (await doc(`rotapush/${HB}`)).nob, JSON.stringify(await doc(`rota/${HB}`)) === before6],
  [['2026-12-21'], ['2026-12-21'], true]);
n3 = nobSent().length; NOW += 120e3; await P.rotaDue();
eq('⑥ 다음 틱 → 두 번 안 보냄', nobSent().length - n3, 0);
// 교역자가 자기 칸에 '3/14 까지 봤음'(앱 staffWrite('nobt') 와 같은 모양) — HB 앱이 아직 받아들이지 않았어도 서버는 그 칸을 본다
await db.doc(`rota/${HB}/staff/${ST}`).set({ email: 'staff@ex.com', at: 9, nob: { thru: { t: '2027-03-14', at: Date.parse('2026-12-22T08:00:00+09:00') } } }, { merge: true });
NOW = Date.parse('2026-12-28T10:00:20+09:00'); n3 = nobSent().length; await P.rotaDue();
eq('⑥ 다음 월요일(끝 날 3/14): 그 날까지 본 교역자 → 안 보냄 · 본 날만 남김 · 3/7 까지만 본 HB 에게는 감(한 주 늘어남)', [nobSent().slice(n3).map(m => [m.tokens.includes('tokA'), m.notification.body]), (await doc(`rotapush/${ST}`)).nob],
  [[[false, '3월 14일까지의 부산 일정 중 불가한 날짜를 오늘까지 체크해주세요.']], ['2026-12-21', '2026-12-28']]);
NOW = Date.parse('2026-12-29T10:01:00+09:00'); n3 = nobSent().length; await P.rotaDue();
eq('⑥ 화요일(분당 여는 날 · 마감 전날도 아님) → 안 보냄', nobSent().length - n3, 0);
NOW = Date.parse('2027-01-19T10:03:00+09:00'); n3 = nobSent().length; await P.rotaDue();
eq('⑥ 분당 마감 전날 · 아직이면 그 글(내일이 마감) · 누르면 분당 판', nobSent().slice(n3).map(m => [m.notification.body, m.webpush.fcmOptions.link]), [['내일(1/20(수))이 2월 분당 불가한 날 마감입니다.', 'https://sweeter.my/rotation/?nob=pg']]);
await db.doc(`rota/${HB}/staff/${ST}`).delete();
r = await call(tok(HB, 'hb@ex.com'), '/team', { team: HB });
eq('⑥ HB 현황 /team: 이메일 · 켜짐만(주인 빼고)', [r.code, r.body.list], [200, [{ email: 'staff@ex.com', on: true }]]);
r = await call(STK, '/team', { team: HB });
eq('⑥ 교역자의 /team → 403', r.code, 403);

console.log('\n⑦ 출석부 입력 알림 (1204 ⑤) — 책 문서 맨 위 attAt(HB 앱이 책과 같은 쓰기로 적은 꼴) · 5분마다만 · 같은 때 한 번 · 이름 없는 기록');
const book4 = { people: [{ id: 'p1', name: '가목사', email: 'staff@ex.com', at: 1 }, { id: 'p0', name: '주인', email: 'hb@ex.com', at: 1 }],
  visits: [{ id: 'v|2027-01-17', date: '2027-01-17', who: ['p1'], days: '금토일', at: 1 }] };
await db.doc(`rota/${HB}`).set({ b18: book4, attAt: R.baNextAlarm(book4, Date.parse('2027-01-17T08:00:00+09:00')) }, { merge: true });
ATT.recs = [{ d: '2027-01-15', k: 'F', n: ['지어낸이'], ts: 1, t: '' }];
const attSent = () => sent.filter(m => /^rota-at[tw]-/.test(m.webpush.notification.tag));   // 교역자 rota-att- · HB rota-atw-
const book4Before = JSON.stringify((await doc(`rota/${HB}`)).b18);
NOW = Date.parse('2027-01-17T09:17:00+09:00'); let n7 = attSent().length; await P.rotaDue();
eq('⑦ 5분 틱이 아니면 아무것도 안 읽음 · 때 전이면 안 보냄', [attSent().length - n7, ATT.calls], [0, 0]);
NOW = Date.parse('2027-01-17T09:20:30+09:00'); await Promise.all([P.rotaDue(), P.rotaAttAlarm()]);   // 틱이 겹쳐도
let g7 = attSent().slice(n7);
eq('⑦ 1부 1차(09:20): 담당 교역자 한 통 + HB 께 보냈다는 한 통(틱이 겹쳐도) · 글에 성도 이름 없음 · 누르면 그 예배 출석 판 / 현황판',
  [g7.map(m => [m.tokens, m.notification.title, m.webpush.fcmOptions.link]), /지어낸이/.test(JSON.stringify(g7)), ATT.calls],
  [[[['tokA'], '출석부 미작성 1건', 'https://sweeter.my/rotation/?ba=2027-01-17.1'], [['hb:tok:1'], '가목사 교역자에게 알림을 보냈습니다', 'https://sweeter.my/rotation/?atw=2027-01-17']], false, 1]);
let hb7 = await doc(`rotapush/${HB}`), top7 = await doc(`rota/${HB}`);
eq('⑦ 기록 rotapush/{HB}.atl — 때 id · 빈 예배 · 사람 id · 보냈나만(이름 · 이메일 · 글 없음) · 책은 attAt 만 다음 때(09:50)로',
  [hb7.atl, /가목사|staff@|지어낸이|미작성/.test(JSON.stringify(hb7.atl)), JSON.stringify(top7.b18) === book4Before, top7.attAt === Date.parse('2027-01-17T09:50:00+09:00')],
  [{ '2027-01-17': [{ id: '2027-01-17|1|1', at: Date.parse('2027-01-17T09:20:00+09:00'), n: '1', m: ['2027-01-17|1'], to: [{ p: 'p1', ok: 1 }] }] }, false, true, true]);
NOW = Date.parse('2027-01-17T09:25:10+09:00'); n7 = attSent().length; let c7 = ATT.calls; await P.rotaDue();
eq('⑦ 다음 틱(다음 때 전) → 안 읽고 안 보냄', [attSent().length - n7, ATT.calls - c7], [0, 0]);
await db.doc(`rota/${HB}`).set({ attAt: Date.parse('2027-01-17T09:20:00+09:00') }, { merge: true });   // 낡은 기기가 지난 때를 다시 적어도
NOW = Date.parse('2027-01-17T09:30:00+09:00'); await P.rotaDue();
eq('⑦ 같은 때는 두 번 안 감(기록으로 막음) · attAt 은 다시 다음 때로', [attSent().length - n7, (await doc(`rota/${HB}`)).attAt === Date.parse('2027-01-17T09:50:00+09:00')], [0, true]);
ATT.recs.push({ d: '2027-01-17', k: '1', n: ['지어낸이'], ts: 2, t: '' });   // 교역자가 1부를 적음
NOW = Date.parse('2027-01-17T09:50:20+09:00'); await P.rotaDue();
eq('⑦ 다 적었으면 1부 2차는 안 감 · 기록도 안 늘어남 · 다음 때 = 2부 1차(11:40)', [attSent().length - n7, (await doc(`rotapush/${HB}`)).atl['2027-01-17'].length, (await doc(`rota/${HB}`)).attAt === Date.parse('2027-01-17T11:40:00+09:00')], [0, 1, true]);
NOW = Date.parse('2027-01-17T12:45:00+09:00'); await db.doc(`rota/${HB}`).set({ attAt: Date.parse('2027-01-17T12:10:00+09:00') }, { merge: true }); await P.rotaDue();
eq('⑦ 30분 넘게 늦은 때는 버림(서버가 멈췄다 돌아와도 몰려 오지 않게)', attSent().length - n7, 0);
r = await call(tok(HB, 'hb@ex.com'), '/attlog', { team: HB });
eq('⑦ HB 현황판 /attlog: 기록 + 켜짐(주인 빼고)', [r.code, Object.keys(r.body.atl), r.body.list], [200, ['2027-01-17'], [{ email: 'staff@ex.com', on: true }]]);
r = await call(STK, '/attlog', { team: HB });
eq('⑦ 교역자의 /attlog → 403', r.code, 403);

P._clock(null);
console.log(`\n결과: 통과 ${pass} / 실패 ${fail}`);
process.exit(fail ? 1 : 0);
