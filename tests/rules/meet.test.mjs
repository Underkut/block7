// 회의록(meet) 보안 규칙 시험 — 에뮬레이터에서 돈다 (tests/rules/README.md). 이름 · 글은 모두 지어낸 것.
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import fs from 'fs';
const env = await initializeTestEnvironment({ projectId: 'demo-meet', firestore: { rules: fs.readFileSync(new URL('./meet.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8089 } });
const hb = env.authenticatedContext('hb', { email: 'hb@example.com' }).firestore(), out = env.authenticatedContext('uzz', { email: 'zz@example.com' }).firestore(), anon = env.unauthenticatedContext().firestore();
let n = 0, bad = 0; const t = async (name, p, ok) => { n++; try { await (ok ? assertSucceeds(p) : assertFails(p)); console.log('  ✓', name); } catch (e) { bad++; console.log('  ✗', name, e.message); } };
const ST = firebase.firestore.FieldValue.serverTimestamp(), M = 'meet/hb/m/';
const doc = (rev, o = {}) => ({ v: 1, rev, d: '2030-01-02', del: false, j: '{"id":"m1"}', at: ST, by: 'hb', dev: 'd1', ...o }), his = (o = {}) => ({ m: 'm1', rev: 1, j: '{}', at: ST, by: 'hb', dev: 'd1', ...o }), inb = (o = {}) => ({ v: 'hb-meet.v1', j: '{}', at: ST, ...o });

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
await share('공유: ', env, 'demo-meet'); await env.cleanup();
// 옛 덩어리(공유 없는 것)를 이미 붙인 뒤에 새 덩어리를 또 붙인 모습, 그리고 옆에 다른 앱 규칙이 있는 모습
const one = fs.readFileSync(new URL('./meet.rules', import.meta.url), 'utf8'), B0 = one.indexOf('    // ── 회의록(meet)'), B1 = one.indexOf('    // ── 회의록 — 여기까지 ──'), S0 = one.indexOf('    // 공유 링크 한 장씩'), old = one.slice(B0, S0) + '    // ── 회의록 — 여기까지 ──\n', other = '    // ── 교역자 로테이션(rota) — 여기서부터 ──\n    match /rota/{uid} { function own() { return request.auth != null && request.auth.uid == uid; } allow read, write: if own(); }\n';
const env2 = await initializeTestEnvironment({ projectId: 'demo-meet2', firestore: { rules: one.slice(0, B0) + old + one.slice(B0, B1) + '    // ── 회의록 — 여기까지 ──\n' + other + '  }\n}\n', host: '127.0.0.1', port: 8089 } });
await share('두 번 붙임: ', env2, 'demo-meet2'); const hb2 = env2.authenticatedContext('hb').firestore(), out2 = env2.authenticatedContext('uzz').firestore();
await t('두 번 붙임: 회의 쓰기', hb2.doc(M + 'm1').set(doc(1)), true); await t('두 번 붙임: 판 건너뛰기 ✗', hb2.doc(M + 'm1').set(doc(3)), false); await t('두 번 붙임: 남은 못 읽음 ✗', out2.doc(M + 'm1').get(), false); await t('다른 앱 규칙 그대로', hb2.doc('rota/hb').set({ a: 1 }), true); await t('다른 앱 규칙 그대로 ✗ 남', out2.doc('rota/hb').get(), false);
await env2.cleanup(); console.log(`\n결과: 통과 ${n - bad} / 실패 ${bad}`); process.exit(bad ? 1 : 0);
