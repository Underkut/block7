// 회의록(meet) 보안 규칙 시험 — 에뮬레이터에서 돈다 (tests/rules/README.md). 이름 · 글은 모두 지어낸 것.
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import fs from 'fs';
import vm from 'node:vm';
import { randomUUID } from 'node:crypto';
const env = await initializeTestEnvironment({ projectId: 'demo-meet', firestore: { rules: fs.readFileSync(new URL('./meet.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8089 } });
const hb = env.authenticatedContext('hb', { email: 'hb@example.com' }).firestore(), out = env.authenticatedContext('uzz', { email: 'zz@example.com' }).firestore(), anon = env.unauthenticatedContext().firestore();
let n = 0, bad = 0; const t = async (name, p, ok) => { n++; try { await (ok ? assertSucceeds(p) : assertFails(p)); console.log('  ✓', name); } catch (e) { bad++; console.log('  ✗', name, e.message); } };
const ST = firebase.firestore.FieldValue.serverTimestamp(), M = 'meet/hb/m/';
const doc = (rev, o = {}) => ({ v: 1, rev, d: '2030-01-02', del: false, j: '{"id":"m1"}', at: ST, by: 'hb', dev: 'd1', ...o }), his = (o = {}) => ({ m: 'm1', rev: 1, j: '{}', at: ST, by: 'hb', dev: 'd1', ...o }), inb = (o = {}) => ({ v: 'hb-meet.v1', j: '{}', at: ST, ...o });

// 같은 계정에서 보낸 실제 카톡 정리본을 회의록과 노트앱이 각각 받는지 본다.
const plaud = fs.readFileSync(new URL('../../plaudhub/index.html', import.meta.url), 'utf8');
const core = /<script id="plaudhub-core">([\s\S]*?)<\/script>/.exec(plaud)[1];
const { kakaoDraft, kakaoPacket } = vm.runInNewContext(core + '\nPH;', { TextEncoder });
const captureId = 'kakao_' + randomUUID().replace(/-/g, '');
const capture = kakaoDraft({ title: '봄 소풍', raw: [{ who: '가온', text: '공원에서 만나요' }] });
const packet = (target, draft) => {
  const { ok, v, j } = kakaoPacket(target, captureId, draft);
  if (!ok) throw new Error('카톡 정리본을 만들지 못했습니다');
  return { v, j, at: ST };
};
const noteBox = 'notein/hb/in', notePath = noteBox + '/' + captureId;
const noteDraft = packet('note', capture);
await t('카톡 캡처: 같은 UID로 회의록에 쓰기', hb.doc('meet/hb/in/' + captureId).set(packet('meet', capture)), true);
await t('카톡 캡처: notein에 처음 쓰기', hb.doc(notePath).set(noteDraft), true);
await t('같은 ID로 다시 보내기', hb.doc(notePath).set(packet('note', { ...capture, title: '봄 소풍 준비' })), true);
await t('노트앱의 본인 받는함 목록 읽기', hb.collection(noteBox).get(), true);
await t('다른 계정의 받는함에 쓰기 ✗', out.doc(notePath).set(noteDraft), false);
await t('다른 계정이 목록 읽기 ✗', out.collection(noteBox).get(), false);
await t('다른 계정이 초안 지우기 ✗', out.doc(notePath).delete(), false);
await t('로그인 없이 초안 쓰기 ✗', anon.doc(notePath).set(noteDraft), false);
await t('노트 초안에 회의록 형식 쓰기 ✗', hb.doc(notePath).set(packet('meet', capture)), false);
await t('노트 초안에 별도 칸 추가 ✗', hb.doc(notePath).set({ ...noteDraft, extra: true }), false);
await t('노트 초안에 기기 시각 쓰기 ✗', hb.doc(notePath).set({ ...noteDraft, at: new Date(0) }), false);
await t('노트 초안 ID 최소 1자', hb.collection(noteBox).doc('a').set(noteDraft), true);
await t('노트 초안 ID 128자와 글 900000자', hb.collection(noteBox).doc('a'.repeat(128)).set({ ...noteDraft, j: 'a'.repeat(900000) }), true);
await t('노트 초안 ID 129자 ✗', hb.collection(noteBox).doc('a'.repeat(129)).set(noteDraft), false);
await t('노트 초안 글 900001자 ✗', hb.doc(notePath).set({ ...noteDraft, j: 'a'.repeat(900001) }), false);
await t('받은 초안을 본인이 지우기', hb.doc(notePath).delete(), true);

await t('처음 쓰는 회의는 판 1', hb.doc(M + 'm1').set(doc(1)), true);
await t('판을 건너뛴 새 회의 ✗', hb.doc(M + 'm9').set(doc(3)), false);
await t('다음 판', hb.doc(M + 'm1').set(doc(2)), true);
await t('같은 판으로 덮어쓰기 ✗ (못 본 글을 지우지 못하게)', hb.doc(M + 'm1').set(doc(2)), false);
await t('두 판 건너뛰기 ✗', hb.doc(M + 'm1').set(doc(4)), false);
await t('지움 표지도 다음 판으로', hb.doc(M + 'm1').set(doc(3, { del: true })), true);
await t('회의 문서 통째로 지우기 ✗', hb.doc(M + 'm1').delete(), false);
await t('읽기 · 새것만 찾기', hb.collection('meet/hb/m').where('at', '>', new Date(0)).get(), true);
await t('모르는 칸 ✗', hb.doc(M + 'm2').set(doc(1, { title: '회의' })), false);
await t('시각은 파이어베이스 시계만', hb.doc(M + 'm2').set(doc(1, { at: new Date() })), false);
await t('남의 이름으로 ✗', hb.doc(M + 'm2').set(doc(1, { by: 'uzz' })), false);
await t('너무 큰 글 ✗', hb.doc(M + 'm2').set(doc(1, { j: 'a'.repeat(950001) })), false);
await t('긴 id ✗', hb.doc(M + 'm'.repeat(41)).set(doc(1)), false);
await t('이력 더하기', hb.collection('meet/hb/h').add(his()), true);
await hb.doc('meet/hb/h/x1').set(his());
await t('이력 읽기', hb.collection('meet/hb/h').get(), true);
await t('이력 고치기 ✗', hb.doc('meet/hb/h/x1').set(his({ j: '{"a":1}' })), false);
await t('이력 지우기 ✗', hb.doc('meet/hb/h/x1').delete(), false);
await t('이력에 모르는 칸 ✗', hb.collection('meet/hb/h').add(his({ who: '가' })), false);
await t('초안 넣기', hb.doc('meet/hb/in/f_abcdef12').set(inb()), true);
await t('초안 다시 보내기', hb.doc('meet/hb/in/f_abcdef12').set(inb({ j: '{"a":1}' })), true);
await t('초안 목록', hb.collection('meet/hb/in').orderBy('at', 'desc').limit(20).get(), true);
await t('초안 지우기', hb.doc('meet/hb/in/f_abcdef12').delete(), true);
await t('초안 번호 꼴 ✗', hb.doc('meet/hb/in/a.b').set(inb()), false);
await t('다른 묶음 이름 ✗', hb.doc('meet/hb/in/f_abcdef12').set(inb({ v: 'x' })), false);
await t('큰 초안 ✗', hb.doc('meet/hb/in/f_abcdef12').set(inb({ j: 'a'.repeat(400001) })), false);
await t('계정 첫 장 쓰기 ✗', hb.doc('meet/hb').set({ a: 1 }), false);
for (const [who, db] of [['남', out], ['로그인 안 함', anon]]) for (const p of [M + 'm1', 'meet/hb/h/x1', 'meet/hb/in/f_abcdef12']) { await t(`${who} 읽기 ✗ ${p.split('/')[2]}`, db.doc(p).get(), false); await t(`${who} 쓰기 ✗ ${p.split('/')[2]}`, db.doc(p).set(p.includes('/in/') ? inb() : p.includes('/h/') ? his({ by: 'uzz' }) : doc(4, { by: 'uzz' })), false); }
await t('남은 자기 칸만', out.doc('meet/uzz/m/m1').set(doc(1, { by: 'uzz' })), true);
await t('다른 앱 칸은 이 덩어리로 안 열림', hb.doc('rota/hb').get(), false);
// ── 공유 링크 (meetShare/{코드})
const TS = firebase.firestore.Timestamp, K = c => 'meetShare/' + c.repeat(22), aft = ms => TS.fromMillis(Date.now() + ms), sh = (o = {}) => ({ v: 1, kind: 'link', owner: 'hb', mid: 'm1', on: true, exp: aft(864e5), expk: '7', named: false, at: aft(0), upd: null, j: '{"v":1,"cards":[]}', ...o });
// 받는 화면과 같은 길(REST)로 한 장 읽기 — 도구(SDK)는 이어 둔 줄 하나로 물어 '지금 시각' 이 줄을 연 때로 남는다(에뮬레이터)
const rest = async (pj, c) => { const r = await fetch(`http://127.0.0.1:8089/v1/projects/${pj}/databases/(default)/documents/${K(c)}`); if (r.status === 200) return 1; throw Object.assign(new Error('PERMISSION_DENIED ' + r.status), { code: r.status === 403 ? 'permission-denied' : 'x' + r.status }); };
const share = async (tag, env, pj) => {
  const hb = env.authenticatedContext('hb').firestore(), out = env.authenticatedContext('uzz').firestore(), anon = env.unauthenticatedContext().firestore(), T = (n, p, k) => t(tag + n, p, k);
  await T('링크 만들기', hb.doc(K('a')).set(sh()), true); await T('코드를 아는 사람은 로그인 없이 읽음', anon.doc(K('a')).get(), true); await T('다른 계정도 코드를 알면 읽음', out.doc(K('a')).get(), true);
  await T('없는 코드 ✗', anon.doc(K('b')).get(), false); await T('목록 ✗ 로그인 안 함', anon.collection('meetShare').get(), false); await T('목록 ✗ 다른 계정', out.collection('meetShare').get(), false); await T('목록 ✗ 하나만도', anon.collection('meetShare').limit(1).get(), false);
  await T('남의 링크를 만든 사람으로 찾기 ✗', out.collection('meetShare').where('owner', '==', 'hb').get(), false); await T('열린 것만 찾기 ✗', anon.collection('meetShare').where('on', '==', true).get(), false); await T('내 것 목록', hb.collection('meetShare').where('owner', '==', 'hb').get(), true); await T('조건 없는 목록은 만든 사람도 ✗', hb.collection('meetShare').get(), false);
  await T('다른 계정이 고치기 ✗', out.doc(K('a')).update({ on: false }), false); await T('다른 계정이 덮어쓰기 ✗', out.doc(K('a')).set(sh({ owner: 'uzz' })), false); await T('다른 계정이 지우기 ✗', out.doc(K('a')).delete(), false); await T('로그인 안 한 사람이 고치기 ✗', anon.doc(K('a')).update({ j: '{}' }), false); await T('로그인 안 한 사람이 만들기 ✗', anon.doc(K('c')).set(sh()), false);
  await T('남의 이름으로 만들기 ✗', out.doc(K('c')).set(sh()), false); await T('만든 사람 바꾸기 ✗', hb.doc(K('a')).update({ owner: 'uzz' }), false); await T('짧은 코드 ✗', hb.doc('meetShare/abc').set(sh()), false); await T('모르는 칸 ✗', hb.doc(K('c')).set(sh({ email: 'x' })), false); await T('다른 갈래 ✗', hb.doc(K('c')).set(sh({ kind: 'team' })), false); await T('빠진 칸 ✗', hb.doc(K('c')).set({ v: 1, owner: 'hb', on: true }), false); await T('너무 큰 글 ✗', hb.doc(K('c')).set(sh({ j: 'a'.repeat(950001) })), false); await T('기간이 글자 ✗', hb.doc(K('c')).set(sh({ exp: '2030-01-01' })), false);
  await T('새 내용으로 바꾸기', hb.doc(K('a')).update({ j: '{"v":1,"cards":[1]}', upd: aft(0) }), true); await T('끄기', hb.doc(K('a')).update({ on: false }), true); await T('끈 링크 ✗ 로그인 안 함', anon.doc(K('a')).get(), false); await T('끈 링크 ✗ 다른 계정', out.doc(K('a')).get(), false); await T('끈 것도 만든 사람은 봄', hb.doc(K('a')).get(), true); await T('다시 켜면 같은 주소로 읽음', hb.doc(K('a')).update({ on: true }).then(() => anon.doc(K('a')).get()), true);
  await T('기간을 지난 때로', hb.doc(K('a')).update({ exp: aft(-1000) }), true); await T('기간이 끝난 링크 ✗ 로그인 안 함', anon.doc(K('a')).get(), false); await T('기간이 끝난 링크 ✗ 다른 계정', out.doc(K('a')).get(), false); await hb.doc(K('a')).update({ exp: aft(1500) }); await T('곧 끝날 링크는 아직 읽음', rest(pj, 'a'), true); await new Promise(r => setTimeout(r, 2000)); await T('시각이 지나면 저절로 닫힘 ✗', rest(pj, 'a'), false); await T('없는 코드도 똑같이 막힘 ✗', rest(pj, 'z'), false);
  await T('계속 열어 두기', hb.doc(K('a')).update({ exp: null, expk: '0' }).then(() => anon.doc(K('a')).get()), true); await T('지우기', hb.doc(K('a')).delete(), true); await T('지운 링크 ✗', anon.doc(K('a')).get(), false); await T('지운 것 되돌리기', hb.doc(K('a')).set(sh()), true); await T('링크로는 원본 회의를 못 읽음', anon.doc(M + 'm1').get(), false); await hb.doc(K('a')).delete();
};
// ── 교역자 공유 (meetTeam/{만든 사람}/s/{번호} · r · meetFrom) — 받는 분은 '고른 분' 이면서 '지금 명단에 있는 분' 이어야 한다
const team = async (tag, env, rota = true) => {
  const T = (n, p, k) => t(tag + n, p, k), au = (u, e, v = true) => env.authenticatedContext(u, { email: e, email_verified: v }).firestore(), hb = au('hb', 'hb@example.com', false), a = au('ua', 'a@example.com'), b = au('ub', 'b@example.com'), c = au('uc', 'c@example.com'), fake = au('uf', 'a@example.com', false), z = au('uz', 'zz@example.com'), anon = env.unauthenticatedContext().firestore();
  const N = x => x.repeat(22), S = x => 'meetTeam/hb/s/' + N(x), R = (x, r) => S(x) + '/r/' + r, now = () => TS.fromMillis(Date.now()), roll = l => env.withSecurityRulesDisabled(x => x.firestore().doc('rota/hb').set({ team: l }));
  const one = (o = {}) => ({ v: 1, mid: 'm1', on: true, del: false, to: ['a@example.com', 'b@example.com'], ppl: '[]', td: { t1: 'a@example.com', t2: 'b@example.com' }, chg: '[]', at: now(), upd: null, named: false, j: '{"v":1,"cards":[]}', ...o });
  const cm = (u, e, o = {}) => ({ k: 'c', by: u, em: e, at: ST, c: 'c1', t: '댓글', ...o }), dn = (u, e, i, o = {}) => ({ k: 'd', by: u, em: e, at: ST, i, ...o }), mine = (db, e) => db.collection('meetTeam/hb/s').where('to', 'array-contains', e).get();
  await roll(['a@example.com', 'b@example.com', 'c@example.com']);
  await T('만들기', hb.doc(S('a')).set(one()), true); await T('받는 분은 읽음', a.doc(S('a')).get(), true); await T('받는 분의 목록', mine(a, 'a@example.com').then(q => { if (q.size !== 1) throw Error('개수 ' + q.size); }), true);
  await T('명단에 있어도 고르지 않은 분 ✗', c.doc(S('a')).get(), false); await T('고르지 않은 분의 목록은 빔', mine(c, 'c@example.com').then(q => { if (q.size) throw Error('개수 ' + q.size); }), true); await T('남의 이메일로 목록 ✗', mine(c, 'a@example.com'), false); await T('조건 없는 목록 ✗', a.collection('meetTeam/hb/s').get(), false); await T('만든 사람의 목록', hb.collection('meetTeam/hb/s').get(), true);
  await T('명단 밖 ✗', z.doc(S('a')).get(), false); await T('로그인 안 함 ✗', anon.doc(S('a')).get(), false); await T('이메일 확인 안 된 계정 ✗', fake.doc(S('a')).get(), false); await T('이메일 확인 안 된 계정의 목록 ✗', mine(fake, 'a@example.com'), false);
  await T('받는 분이 고치기 ✗', a.doc(S('a')).update({ j: '{}' }), false); await T('받는 분이 지우기 ✗', a.doc(S('a')).delete(), false); await T('받는 분이 자기를 다른 공유에 넣기 ✗', c.doc(S('a')).update({ to: ['c@example.com'] }), false); await T('남의 자리에 만들기 ✗', a.doc(S('b')).set(one()), false);
  for (const [n, o] of [['모르는 칸', { email: 'x' }], ['너무 큰 글', { j: 'a'.repeat(850001) }], ['껐는데 받는 분이 남음', { on: false }], ['받는 분이 글자', { to: 'a@example.com' }]]) await T(n + ' ✗', hb.doc(S('b')).set(one(o)), false); await T('짧은 번호 ✗', hb.doc('meetTeam/hb/s/abc').set(one()), false);
  await T('댓글 쓰기', a.doc(R('a', 'caaaaaaaa1')).set(cm('ua', 'a@example.com')), true); await T('같이 받은 분이 읽음', b.collection(S('a') + '/r').get(), true); await T('만든 사람도 읽음', hb.collection(S('a') + '/r').get(), true); await T('만든 사람의 댓글', hb.doc(R('a', 'chhhhhhhh1')).set(cm('hb', 'hb@example.com')), true);
  await T('남의 이름으로 ✗', a.doc(R('a', 'caaaaaaaa2')).set(cm('ub', 'b@example.com')), false); await T('남의 이메일로 ✗', a.doc(R('a', 'caaaaaaaa2')).set(cm('ua', 'b@example.com')), false); await T('시각 꾸미기 ✗', a.doc(R('a', 'caaaaaaaa2')).set(cm('ua', 'a@example.com', { at: new Date(0) })), false); await T('빈 댓글 ✗', a.doc(R('a', 'caaaaaaaa2')).set(cm('ua', 'a@example.com', { t: '' })), false); await T('너무 긴 댓글 ✗', a.doc(R('a', 'caaaaaaaa2')).set(cm('ua', 'a@example.com', { t: 'a'.repeat(4001) })), false); await T('댓글에 모르는 칸 ✗', a.doc(R('a', 'caaaaaaaa2')).set(cm('ua', 'a@example.com', { x: 1 })), false);
  await T('고르지 않은 분의 댓글 ✗', c.doc(R('a', 'cccccccc1')).set(cm('uc', 'c@example.com')), false); await T('고르지 않은 분이 댓글 읽기 ✗', c.collection(S('a') + '/r').get(), false); await T('명단 밖이 댓글 읽기 ✗', z.collection(S('a') + '/r').get(), false); await T('로그인 안 한 사람 댓글 ✗', anon.doc(R('a', 'cccccccc1')).set(cm('x', 'x')), false); await T('댓글 고치기 ✗', a.doc(R('a', 'caaaaaaaa1')).update({ t: '바꿈' }), false); await T('남의 댓글 지우기 ✗', b.doc(R('a', 'caaaaaaaa1')).delete(), false); await T('만든 사람 댓글 지우기 ✗', a.doc(R('a', 'chhhhhhhh1')).delete(), false);
  await T('맡은 일 끝냄', a.doc(R('a', 'd_t1')).set(dn('ua', 'a@example.com', 't1')), true); await T('남이 맡은 일 끝냄 ✗', a.doc(R('a', 'd_t2')).set(dn('ua', 'a@example.com', 't2')), false); await T('없는 일 끝냄 ✗', a.doc(R('a', 'd_t9')).set(dn('ua', 'a@example.com', 't9')), false); await T('번호를 속인 끝냄 ✗', a.doc(R('a', 'd_t2')).set(dn('ua', 'a@example.com', 't1')), false); await T('남의 끝냄 풀기 ✗', b.doc(R('a', 'd_t1')).delete(), false); await T('자기 끝냄 풀기', a.doc(R('a', 'd_t1')).delete(), true); await a.doc(R('a', 'd_t1')).set(dn('ua', 'a@example.com', 't1')); await T('만든 사람이 끝냄 풀기', hb.doc(R('a', 'd_t1')).delete(), true); await T('자기 댓글 지우기', a.doc(R('a', 'caaaaaaaa1')).delete(), true);
  await T('받는 분에서 빼기', hb.doc(S('a')).update({ to: ['b@example.com'] }), true); await T('빠진 분 ✗', a.doc(S('a')).get(), false); await T('빠진 분의 댓글 읽기 ✗', a.collection(S('a') + '/r').get(), false); await T('빠진 분의 댓글 ✗', a.doc(R('a', 'caaaaaaaa3')).set(cm('ua', 'a@example.com')), false); await T('빠진 분의 끝냄 ✗', a.doc(R('a', 'd_t1')).set(dn('ua', 'a@example.com', 't1')), false); await T('남은 분은 그대로', b.doc(S('a')).get(), true);
  await roll(['c@example.com']); await T('명단에서 빠지면 저절로 ✗', b.doc(S('a')).get(), false); await T('명단에서 빠진 분의 목록 ✗', mine(b, 'b@example.com'), false); await T('명단에서 빠진 분의 댓글 ✗', b.doc(R('a', 'cbbbbbbbb1')).set(cm('ub', 'b@example.com')), false); await roll(['a@example.com', 'b@example.com']); await T('다시 넣으면 읽음', b.doc(S('a')).get(), true);
  await T('끄기', hb.doc(S('a')).update({ on: false, to: [] }), true); await T('끈 공유 ✗', b.doc(S('a')).get(), false); await T('끈 공유의 댓글 ✗', b.collection(S('a') + '/r').get(), false); await T('끈 뒤 댓글 쓰기 ✗', b.doc(R('a', 'cbbbbbbbb1')).set(cm('ub', 'b@example.com')), false); await T('끈 것도 만든 사람은 봄', hb.doc(S('a')).get(), true); await T('없는 번호 ✗', a.doc(S('q')).get(), false);
  const F = x => 'meetFrom/' + N(x), nm = (o = {}) => ({ v: 1, owner: 'hb', nm: '이다윗', to: ['a@example.com'], at: ST, ...o }); await T('이름 적기', hb.doc(F('a')).set(nm()), true); await T('끈 뒤에도 받았던 분은 이름만', a.doc(F('a')).get(), true); await T('받은 적 없는 분 ✗', b.doc(F('a')).get(), false); await T('이메일 확인 안 된 계정은 이름도 ✗', fake.doc(F('a')).get(), false); await T('로그인 안 함은 이름도 ✗', anon.doc(F('a')).get(), false); await T('이름 목록 ✗', a.collection('meetFrom').where('to', 'array-contains', 'a@example.com').get(), false); await T('남의 이름표 고치기 ✗', a.doc(F('a')).set(nm({ owner: 'ua' })), false); await T('이름표에 회의 이름 ✗', hb.doc(F('a')).set(nm({ title: '회의' })), false); await T('없는 이름표는 없다고', a.doc(F('q')).get(), true);
  await T('지우기', hb.doc(S('a')).delete(), true); if (rota) await T('받는 분은 원본 회의를 못 읽음', a.doc(M + 'm1').get(), false);
  await T('본 기록 적기', a.doc('meet/ua/u/seen').set({ v: 1, j: '{}', at: ST }), true); await T('본 기록 읽기', a.doc('meet/ua/u/seen').get(), true); await T('남의 본 기록 ✗', b.doc('meet/ua/u/seen').get(), false); await T('다른 이름의 칸 ✗', a.doc('meet/ua/u/x').set({ v: 1, j: '{}', at: ST }), false); await T('본 기록에 모르는 칸 ✗', a.doc('meet/ua/u/seen').set({ v: 1, j: '{}', at: ST, x: 1 }), false);
};
await team('교역자: ', env); await share('공유: ', env, 'demo-meet'); await env.cleanup();
// 옛 덩어리(공유 없는 것)를 이미 붙인 뒤에 새 덩어리를 또 붙인 모습, 그리고 옆에 다른 앱 규칙이 있는 모습
const one = fs.readFileSync(new URL('./meet.rules', import.meta.url), 'utf8'), B0 = one.indexOf('    // ── 회의록(meet)'), B1 = one.indexOf('    // ── 회의록 — 여기까지 ──'), S0 = one.indexOf('    // 공유 링크 한 장씩'), old = one.slice(B0, S0) + '    // ── 회의록 — 여기까지 ──\n', other = '    // ── 교역자 로테이션(rota) — 여기서부터 ──\n    match /rota/{uid} { function own() { return request.auth != null && request.auth.uid == uid; } allow read, write: if own(); }\n';
const env2 = await initializeTestEnvironment({ projectId: 'demo-meet2', firestore: { rules: one.slice(0, B0) + old + one.slice(B0, B1) + '    // ── 회의록 — 여기까지 ──\n' + other + '  }\n}\n', host: '127.0.0.1', port: 8089 } });
await share('두 번 붙임: ', env2, 'demo-meet2'); const hb2 = env2.authenticatedContext('hb').firestore(), out2 = env2.authenticatedContext('uzz').firestore();
await t('두 번 붙임: 회의 쓰기', hb2.doc(M + 'm1').set(doc(1)), true); await t('두 번 붙임: 판 건너뛰기 ✗', hb2.doc(M + 'm1').set(doc(3)), false); await t('두 번 붙임: 남은 못 읽음 ✗', out2.doc(M + 'm1').get(), false); await t('다른 앱 규칙 그대로', hb2.doc('rota/hb').set({ a: 1 }), true); await t('다른 앱 규칙 그대로 ✗ 남', out2.doc('rota/hb').get(), false);
await env2.cleanup();
// 공유 링크까지 붙여 둔 모습(1224) 위에 새 덩어리를 또 붙이고, 진짜 로테이션 규칙이 옆에 있는 모습
const rr = fs.readFileSync(new URL('./rota.rules', import.meta.url), 'utf8'), rota = rr.slice(rr.indexOf('    // ── 교역자 로테이션(rota)'), rr.indexOf('    // ── 교역자 로테이션 — 여기까지 ──')), T0 = one.indexOf('    // 교역자 공유(회의록)');
const env3 = await initializeTestEnvironment({ projectId: 'demo-meet3', firestore: { rules: one.slice(0, B0) + one.slice(B0, T0) + '    // ── 회의록 — 여기까지 ──\n' + one.slice(B0, B1) + rota + '  }\n}\n', host: '127.0.0.1', port: 8089 } });
await team('두 번 붙임 + 로테이션: ', env3); await env3.cleanup(); console.log(`\n결과: 통과 ${n - bad} / 실패 ${bad}`); process.exit(bad ? 1 : 0);
