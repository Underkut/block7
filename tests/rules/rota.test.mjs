import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import fs from 'fs';
const env = await initializeTestEnvironment({ projectId: 'demo-rota', firestore: { rules: fs.readFileSync('rota.rules', 'utf8'), host: '127.0.0.1', port: 8089 } });
await env.withSecurityRulesDisabled(async c => {
  const db = c.firestore();
  await db.doc('rota/hb').set({ b7: { people: [] }, team: ['ga@example.com', 'ra@example.com'] });
  await db.doc('rota/hb/img/x1').set({ d: 'xx', by: 'hb' });
  await db.doc('rota/hb/staff/ugb').set({ email: 'ra@example.com', at: 1 });
});
const ctx = (uid, email, verified = true) => env.authenticatedContext(uid, { email, email_verified: verified }).firestore();
const hb = ctx('hb', 'denartist@example.com', false), ga = ctx('uga', 'ga@example.com'), ra = ctx('ugb', 'ra@example.com'), out = ctx('uzz', 'zz@example.com'), gaUnver = ctx('uga2', 'ga@example.com', false), anon = env.unauthenticatedContext().firestore();
let n = 0, bad = 0; const t = async (name, p, ok) => { n++; try { await (ok ? assertSucceeds(p) : assertFails(p)); console.log('  ✓', name); } catch (e) { bad++; console.log('  ✗', name, e.message); } };
await t('HB 는 책을 읽는다', hb.doc('rota/hb').get(), true);
await t('HB 는 책에 쓴다 (예전과 같음)', hb.doc('rota/hb').set({ b7: { people: [1] }, team: ['ga@example.com', 'ra@example.com'] }, { merge: true }), true);
await t('HB 는 자기 새 문서도 만든다(빈 기기)', ctx('hb2', 'x@example.com', false).doc('rota/hb2').set({ b7: {} }), true);
await t('팀 교역자는 HB 책을 읽는다', ga.doc('rota/hb').get(), true);
await t('팀 교역자는 HB 책에 못 쓴다', ga.doc('rota/hb').set({ b7: {} }, { merge: true }), false);
await t('팀 교역자는 HB 책을 못 지운다', ga.doc('rota/hb').delete(), false);
await t('팀 밖 사람은 HB 책을 못 읽는다', out.doc('rota/hb').get(), false);
await t('이메일 확인 안 된 계정은 못 읽는다', gaUnver.doc('rota/hb').get(), false);
await t('로그인 안 하면 못 읽는다', anon.doc('rota/hb').get(), false);
await t('팀 검색(내 이메일이 든 책) — 교역자', ga.collection('rota').where('team', 'array-contains', 'ga@example.com').get(), true);
await t('팀 검색 — 남의 이메일로는 못 찾는다', out.collection('rota').where('team', 'array-contains', 'ga@example.com').get(), false);
await t('팀 검색 — 조건 없이 다 읽기는 안 된다', ga.collection('rota').get(), false);
await t('교역자는 자기 칸에 쓴다', ga.doc('rota/hb/staff/uga').set({ email: 'ga@example.com', at: 5, visits: { 'v|2026-11-22': { stay: [], stayAt: 5 } } }, { merge: true }), true);
await t('교역자는 자기 칸을 고친다(merge)', ga.doc('rota/hb/staff/uga').set({ email: 'ga@example.com', at: 6, away: [], awayAt: 6 }, { merge: true }), true);
await t('교역자는 자기 칸에 내 화면 취향(ui)을 쓴다 (R8b)', ga.doc('rota/hb/staff/uga').set({ email: 'ga@example.com', at: 7, v: 'x', ui: { home: 'month:mine', name: { b: true, c: '', h: 'yellow' }, at: 7 } }, { merge: true }), true);
await t('교역자는 자기 칸에 부산 불가한 날(nob)을 쓴다 (1130 ⑨-2)', ga.doc('rota/hb/staff/uga').set({ email: 'ga@example.com', at: 8, nob: { '2027-01': { d: ['2027-01-09'], ok: 8, at: 8 } } }, { merge: true }), true);
await t('교역자는 남의 칸에 부산 불가한 날을 못 쓴다', ga.doc('rota/hb/staff/ugb').set({ email: 'ga@example.com', at: 8, nob: { '2027-01': { d: [], ok: 8, at: 8 } } }, { merge: true }), false);
await t('교역자는 남의 칸에 못 쓴다', ga.doc('rota/hb/staff/ugb').set({ email: 'ga@example.com', at: 5 }, { merge: true }), false);
await t('교역자는 남의 이메일로 못 쓴다', ga.doc('rota/hb/staff/uga').set({ email: 'ra@example.com', at: 7 }, { merge: true }), false);
await t('교역자 칸에 모르는 칸(role)은 못 넣는다', ga.doc('rota/hb/staff/uga').set({ email: 'ga@example.com', role: 'owner' }, { merge: true }), false);
await t('팀 밖 사람은 자기 uid 칸이라도 못 쓴다', out.doc('rota/hb/staff/uzz').set({ email: 'zz@example.com', at: 1 }), false);
await t('교역자는 다른 교역자 칸을 읽는다(가능 일정 보기)', ga.doc('rota/hb/staff/ugb').get(), true);
await t('팀 밖 사람은 교역자 칸을 못 읽는다', out.doc('rota/hb/staff/ugb').get(), false);
await t('HB 는 교역자 칸들을 읽는다', hb.collection('rota/hb/staff').get(), true);
await t('HB 는 교역자 칸에 못 쓴다(교역자 몫)', hb.doc('rota/hb/staff/ugb').set({ email: 'ra@example.com', at: 9 }), false);
await t('교역자는 자기 칸을 지운다', ga.doc('rota/hb/staff/uga').delete(), true);
await t('교역자는 남의 칸을 못 지운다', ga.doc('rota/hb/staff/ugb').delete(), false);
await t('교역자는 사진을 읽는다', ga.doc('rota/hb/img/x1').get(), true);
await t('교역자는 자기 이름(by)으로 사진을 올린다', ga.doc('rota/hb/img/g1').set({ d: 'y', by: 'uga' }), true);
await t('교역자는 남의 이름으로 사진을 못 올린다', ga.doc('rota/hb/img/g2').set({ d: 'y', by: 'hb' }), false);
await t('교역자는 HB 사진을 못 지운다', ga.doc('rota/hb/img/x1').delete(), false);
await t('교역자는 자기 사진을 지운다', ga.doc('rota/hb/img/g1').delete(), true);
await t('팀 밖 사람은 사진을 못 읽는다', out.doc('rota/hb/img/x1').get(), false);
await t('HB 는 사진을 쓰고 지운다(예전과 같음)', hb.doc('rota/hb/img/x2').set({ d: 'z' }).then(() => hb.doc('rota/hb/img/x2').delete()), true);
await env.withSecurityRulesDisabled(async (c) => { await c.firestore().doc('rota/hb/ext/worship').set({ services: [] }); });
await t('HB 는 받은 예배팀 일정을 읽는다 (R13)', hb.doc('rota/hb/ext/worship').get(), true);
await t('팀 교역자도 읽는다', ga.doc('rota/hb/ext/worship').get(), true);
await t('팀 밖 사람은 못 읽는다', out.doc('rota/hb/ext/worship').get(), false);
await t('HB 도 예배팀 일정에 못 쓴다(서버만)', hb.doc('rota/hb/ext/worship').set({ services: [1] }), false);
await t('교역자는 예배팀 일정에 못 쓴다', ga.doc('rota/hb/ext/worship').set({ services: [1] }), false);
await t('HB 는 구글 자료 표를 쓴다 (1121-G G2)', hb.doc('rota/hb/gs/bteam').set({ v: 1, at: 1, h: 'x', sun: [], fri: [] }), true);
await t('HB 는 고른 파일을 쓴다', hb.doc('rota/hb/gs/src').set({ at: 1, bteam: { id: 'file1', name: '가' } }), true);
await t('HB 는 둘 다 읽는다', Promise.all([hb.doc('rota/hb/gs/bteam').get(), hb.doc('rota/hb/gs/src').get()]), true);
await t('팀 교역자는 구글 자료 표를 읽는다', ga.doc('rota/hb/gs/bteam').get(), true);
await t('팀 교역자는 예배위원 표도 읽는다', ga.doc('rota/hb/gs/bserve').get(), true);
await t('팀 교역자는 고른 파일(src)을 못 읽는다', ga.doc('rota/hb/gs/src').get(), false);
await t('팀 교역자는 구글 자료 표에 못 쓴다', ga.doc('rota/hb/gs/bteam').set({ v: 1 }), false);
await t('팀 교역자는 구글 자료 표를 못 지운다', ga.doc('rota/hb/gs/bteam').delete(), false);
await t('팀 밖 사람은 구글 자료 표를 못 읽는다', out.doc('rota/hb/gs/bteam').get(), false);
await t('로그인 안 하면 구글 자료 표를 못 읽는다', anon.doc('rota/hb/gs/bteam').get(), false);
await t('남의 HB 는 내 구글 자료에 못 쓴다', ctx('hb2', 'x@example.com', false).doc('rota/hb/gs/bteam').set({ v: 1 }), false);
await t('HB 는 예배위원 월 판을 쓰고 읽는다 (1122-V S1b)', hb.doc('rota/hb/svm/2026-11').set({ ym: '2026-11', st: 'open', at: 1, cells: {} }).then(() => hb.doc('rota/hb/svm/2026-11').get()), true);
await t('HB 는 명단 · 고른 파일 · 설정을 쓴다', Promise.all([hb.doc('rota/hb/sv/people').set({ people: {} }), hb.doc('rota/hb/sv/src').set({ id: 'f1' }), hb.doc('rota/hb/sv/cfg').set({ lead: '' })]), true);
await t('팀 교역자는 월 판을 읽는다', ga.doc('rota/hb/svm/2026-11').get(), true);
await t('팀 교역자는 월 판에 못 쓴다', ga.doc('rota/hb/svm/2026-11').set({ ym: '2026-11', cells: {} }), false);
await t('팀 교역자는 월 판을 못 지운다', ga.doc('rota/hb/svm/2026-11').delete(), false);
await t('팀 교역자는 명단을 못 읽는다(이메일 · 메모)', ga.doc('rota/hb/sv/people').get(), false);
await t('팀 교역자는 고른 파일을 못 읽는다', ga.doc('rota/hb/sv/src').get(), false);
await t('팀 교역자는 설정(담당 교역자 이름 · 예배 시각)을 읽는다 (S3 — 성도 화면과 같이 엶)', ga.doc('rota/hb/sv/cfg').get(), true);
await t('팀 교역자는 설정에 못 쓴다', ga.doc('rota/hb/sv/cfg').set({ lead: '가짜' }), false);
await t('팀 밖 사람은 월 판을 못 읽는다', out.doc('rota/hb/svm/2026-11').get(), false);
await t('로그인 안 하면 월 판을 못 읽는다', anon.doc('rota/hb/svm/2026-11').get(), false);
await t('남의 HB 는 내 월 판에 못 쓴다', ctx('hb2', 'x@example.com', false).doc('rota/hb/svm/2026-11').set({ ym: '2026-11' }), false);
// 카톡 글 프리셋 (1123-B B3) — kt/hb(HB 만) · kt/share(HB 쓰기 · 팀 읽기) · kt/{교역자 uid}(그분만)
const KI = (n, share, at) => ({ v: 1, items: { h1: { n, t: '{날} {2부 봉독}', ord: 1, share, del: false, at } } });
await t('HB 는 자기 프리셋(kt/hb)과 함께 쓰는 것(kt/share)을 한 번에 쓴다', (() => { const b = hb.batch(); b.set(hb.doc('rota/hb/kt/hb'), KI('봉독', true, 1), { merge: true }); b.set(hb.doc('rota/hb/kt/share'), KI('봉독', true, 1), { merge: true }); return b.commit(); })(), true);
await t('HB 는 둘 다 읽는다', Promise.all([hb.doc('rota/hb/kt/hb').get(), hb.doc('rota/hb/kt/share').get()]), true);
await t('팀 교역자는 함께 쓰는 프리셋을 읽는다', ga.doc('rota/hb/kt/share').get(), true);
await t('팀 교역자는 HB 의 안 나눈 프리셋(kt/hb)을 못 읽는다', ga.doc('rota/hb/kt/hb').get(), false);
await t('팀 교역자는 함께 쓰는 프리셋에 못 쓴다', ga.doc('rota/hb/kt/share').set(KI('가짜', true, 2), { merge: true }), false);
await t('팀 교역자는 HB 프리셋 문서에 못 쓴다', ga.doc('rota/hb/kt/hb').set(KI('가짜', true, 2), { merge: true }), false);
await t('팀 교역자는 함께 쓰는 프리셋을 못 지운다', ga.doc('rota/hb/kt/share').delete(), false);
await t('교역자는 자기 프리셋(kt/자기 uid)을 쓰고 읽는다', ga.doc('rota/hb/kt/uga').set(KI('내 것', false, 3), { merge: true }).then(() => ga.doc('rota/hb/kt/uga').get()), true);
await t('교역자는 다른 교역자 프리셋을 못 읽는다', ra.doc('rota/hb/kt/uga').get(), false);
await t('교역자는 다른 교역자 프리셋에 못 쓴다', ra.doc('rota/hb/kt/uga').set(KI('가짜', false, 4), { merge: true }), false);
await t('교역자는 자기 프리셋 문서를 지운다', ga.doc('rota/hb/kt/uga').delete(), true);
await t('팀 밖 사람은 자기 uid 라도 프리셋을 못 쓴다', out.doc('rota/hb/kt/uzz').set(KI('가', false, 1)), false);
await t('팀 밖 사람은 함께 쓰는 프리셋을 못 읽는다', out.doc('rota/hb/kt/share').get(), false);
await t('로그인 안 하면 프리셋을 못 읽는다', anon.doc('rota/hb/kt/share').get(), false);
await t('남의 HB 는 내 프리셋을 못 읽는다', ctx('hb2', 'x@example.com', false).doc('rota/hb/kt/hb').get(), false);
await t('남의 HB 는 내 프리셋에 못 쓴다', ctx('hb2', 'x@example.com', false).doc('rota/hb/kt/share').set(KI('가', true, 1)), false);
// 합쳐 쓰기: 지우기 표지는 칸을 다 적어 옛 글이 남지 않음 · 다른 프리셋은 그대로
await hb.doc('rota/hb/kt/hb').set({ v: 1, items: { h2: { n: '안내', t: '{2부 안내}', ord: 2, share: false, del: false, at: 5 } } }, { merge: true });
await hb.doc('rota/hb/kt/hb').set({ v: 1, items: { h1: { n: '', t: '', ord: 1, share: false, del: true, at: 6 } } }, { merge: true });
{ const d = (await hb.doc('rota/hb/kt/hb').get()).data(); n++; const ok = d.items.h1.del === true && d.items.h1.t === '' && d.items.h2.n === '안내';
  if (ok) console.log('  ✓ 프리셋 한 줄 합쳐 쓰기 — 지운 줄은 글이 비고 다른 줄은 그대로'); else { bad++; console.log('  ✗ 프리셋 합쳐 쓰기', JSON.stringify(d)); } }
// ── 1122-V S3 로그인 신청 · 승인 · 성도(승인된 예배위원) — 지어낸 이메일 ──
const sa = ctx('usa', 'sa@example.com'), sb = ctx('usb', 'sb@example.com'), saUnver = ctx('usc', 'sc@example.com', false);
const allFail = (...ps) => Promise.all(ps.map(p => assertFails(p))), allOk = (...ps) => Promise.all(ps.map(p => assertSucceeds(p)));
const J = (uid, email, name, at = 1) => ({ uid, email, name, at, v: 'x', st: 'wait' });
await env.withSecurityRulesDisabled(async c => { const db = c.firestore();
  await db.doc('rota/hb/svm/2026-12').set({ ym: '2026-12', st: 'draft', at: 1, cells: {} }); });
await t('S3 신청: 자기 uid · 로그인 이메일 · 이름으로 신청 문서를 만든다', sa.doc('rota/hb/rjoin/usa').set(J('usa', 'sa@example.com', '한빛솔')), true);
await t('S3 신청: 자기 신청은 읽는다', sa.doc('rota/hb/rjoin/usa').get(), true);
await t('S3 신청: 아직 안 낸 자기 자리도 읽힌다(없음 확인)', sb.doc('rota/hb/rjoin/usb').get(), true);
await t('S3 신청: 남의 신청은 못 읽는다', sb.doc('rota/hb/rjoin/usa').get(), false);
await t('S3 신청: 남의 uid 로는 못 낸다', sb.doc('rota/hb/rjoin/usa2').set(J('usa2', 'sb@example.com', '가짜')), false);
await t('S3 신청: 남의 이메일로는 못 낸다', sb.doc('rota/hb/rjoin/usb').set(J('usb', 'sa@example.com', '가짜')), false);
await t('S3 신청: 처음부터 승인(ok)으로는 못 낸다', sb.doc('rota/hb/rjoin/usb').set(Object.assign(J('usb', 'sb@example.com', '가짜'), { st: 'ok' })), false);
await t('S3 신청: 갈래 · 사람(kind · pid)을 스스로 못 넣는다', sb.doc('rota/hb/rjoin/usb').set(Object.assign(J('usb', 'sb@example.com', '이가람'), { kind: 'sv', pid: 'p1' })), false);
await t('S3 신청: 이름이 비거나 20자 넘으면 안 된다', allFail(sb.doc('rota/hb/rjoin/usb').set(J('usb', 'sb@example.com', '')), sb.doc('rota/hb/rjoin/usb').set(J('usb', 'sb@example.com', '가'.repeat(21)))), true);
await t('S3 신청: 이메일 확인 안 된 계정은 못 낸다', saUnver.doc('rota/hb/rjoin/usc').set(J('usc', 'sc@example.com', '확인안됨')), false);
await t('S3 신청: 로그인 안 하면 못 낸다', anon.doc('rota/hb/rjoin/x').set(J('x', 'x@example.com', '익명')), false);
await t('S3 신청: 기다리는 동안 이름을 고친다', sa.doc('rota/hb/rjoin/usa').set(J('usa', 'sa@example.com', '한빛솔A', 2)), true);
await t('S3 기다리는 성도는 공개된 월 판도 아직 못 읽는다', sa.doc('rota/hb/svm/2026-11').get(), false);
await t('S3 기다리는 성도는 설정을 못 읽는다', sa.doc('rota/hb/sv/cfg').get(), false);
await t('S3 팀 교역자는 신청을 못 읽는다(HB 만)', ga.doc('rota/hb/rjoin/usa').get(), false);
await t('S3 HB 는 기다리는 신청을 모아 듣는다(where st == wait)', hb.collection('rota/hb/rjoin').where('st', '==', 'wait').get(), true);
await t('S3 남은 신청 목록을 못 모아 읽는다', sa.collection('rota/hb/rjoin').get(), false);
await t('S3 HB 가 승인한다(갈래 · 사람 · 때)', hb.doc('rota/hb/rjoin/usa').set({ st: 'ok', kind: 'sv', pid: 'p1', dat: 3, by: 'hb' }, { merge: true }), true);
await t('S3 승인된 성도는 공개된(open) 월 판을 읽는다', sa.doc('rota/hb/svm/2026-11').get(), true);
await t('S3 승인된 성도는 초안(draft) 달은 못 읽는다', sa.doc('rota/hb/svm/2026-12').get(), false);
await t('S3 승인된 성도는 아직 없는 달도 못 읽는다(없으면 막힘 — 앱은 빈 달로 봄)', sa.doc('rota/hb/svm/2027-01').get(), false);
await t('S3 승인된 성도는 설정(담당 교역자 · 시각)을 읽는다', sa.doc('rota/hb/sv/cfg').get(), true);
await t('S3 승인된 성도는 명단(이메일)을 못 읽는다', sa.doc('rota/hb/sv/people').get(), false);
await t('S3 승인된 성도는 고른 파일을 못 읽는다', sa.doc('rota/hb/sv/src').get(), false);
await t('S3 승인된 성도는 교역자 책을 못 읽는다', sa.doc('rota/hb').get(), false);
await t('S3 승인된 성도는 교역자 칸 · 구글 자료 · 함께 쓰는 프리셋을 못 읽는다', allFail(sa.doc('rota/hb/staff/ugb').get(), sa.doc('rota/hb/gs/bteam').get(), sa.doc('rota/hb/kt/share').get(), sa.doc('rota/hb/ext/worship').get()), true);
await t('S3 승인된 성도는 월 판 · 설정에 못 쓴다', allFail(sa.doc('rota/hb/svm/2026-11').set({ ym: '2026-11', st: 'open', cells: {} }), sa.doc('rota/hb/sv/cfg').set({ lead: '가짜' })), true);
await t('S3 승인된 성도는 자기 신청을 고치지 못한다(이름 · 상태)', sa.doc('rota/hb/rjoin/usa').set(J('usa', 'sa@example.com', '바꾼이름', 9)), false);
await t('S3 승인된 성도는 자기 신청을 못 지운다', sa.doc('rota/hb/rjoin/usa').delete(), false);
await t('S3 승인된 성도는 팀 검색으로 책을 못 찾는다', sa.collection('rota').where('team', 'array-contains', 'sa@example.com').get(), true);
{ const q = await sa.collection('rota').where('team', 'array-contains', 'sa@example.com').get(); n++; if (q.empty) console.log('  ✓ S3 … 찾은 책 0'); else { bad++; console.log('  ✗ S3 성도 팀 검색에 책이 나옴'); } }
await t('S3 남의 HB 팀에서는 승인이 아니다(그 팀 월 판 못 읽음)', sa.doc('rota/hb2/svm/2026-11').get(), false);
// 거절 → 다시 내기
await t('S3 신청 둘째: 다른 분이 낸다', sb.doc('rota/hb/rjoin/usb').set(J('usb', 'sb@example.com', '이가람')), true);
await t('S3 HB 가 거절한다', hb.doc('rota/hb/rjoin/usb').set({ st: 'no', dat: 4, by: 'hb' }, { merge: true }), true);
await t('S3 거절된 분은 월 판을 못 읽는다', sb.doc('rota/hb/svm/2026-11').get(), false);
await t('S3 거절된 분은 이름을 고쳐 다시 낸다(st → wait, 정한 칸만)', sb.doc('rota/hb/rjoin/usb').set({ name: '이가람B', at: 5, v: 'x', st: 'wait' }, { merge: true }), true);
await t('S3 다시 낼 때 승인으로 못 바꾼다', sb.doc('rota/hb/rjoin/usb').set({ st: 'ok' }, { merge: true }), false);
await t('S3 다시 낼 때 사람(pid)을 못 바꾼다', sb.doc('rota/hb/rjoin/usb').set({ pid: 'p1', at: 6 }, { merge: true }), false);
await t('S3 기다리는 분은 자기 신청을 거둔다(지움)', sb.doc('rota/hb/rjoin/usb').delete(), true);
// 풀기
await t('S3 HB 가 승인을 푼다(no)', hb.doc('rota/hb/rjoin/usa').set({ st: 'no', dat: 7, by: 'hb' }, { merge: true }), true);
await t('S3 풀린 분은 월 판 · 설정을 다시 못 읽는다', allFail(sa.doc('rota/hb/svm/2026-11').get(), sa.doc('rota/hb/sv/cfg').get()), true);
// 링크 없이 다른 기기에서 — 자기 표지(rotahome)
await t('S3 자기 표지(rotahome/자기 uid)에 팀을 적는다', sa.doc('rotahome/usa').set({ team: 'hb', at: 1 }), true);
await t('S3 자기 표지를 읽는다', sa.doc('rotahome/usa').get(), true);
await t('S3 남의 표지는 못 읽는다', sb.doc('rotahome/usa').get(), false);
await t('S3 남의 표지에 못 쓴다', sb.doc('rotahome/usa').set({ team: 'evil', at: 2 }), false);
await t('S3 표지에 다른 칸은 못 넣는다', sa.doc('rotahome/usa').set({ team: 'hb', at: 1, role: 'owner' }), false);
await t('S3 로그인 안 하면 표지를 못 읽는다', anon.doc('rotahome/usa').get(), false);
// ── 1130 ③-B2 캠퍼스 고르기 — 부산 성도는 고른 표(예배위원 = gs/bserve · 예배팀 = gs/bteam)만 읽는다. 지어낸 이메일 ──
const sd = ctx('usd', 'sd@example.com'), se = ctx('use', 'se@example.com'), sf = ctx('usf', 'sf@example.com');
await t('B2 신청: 캠퍼스 · 갈래를 함께 낸다(부산 · 예배위원 · 예배팀)', sd.doc('rota/hb/rjoin/usd').set(Object.assign(J('usd', 'sd@example.com', '문소라'), { camp: 'bs', part: ['sv', 'tm'] })), true);
await t('B2 신청: 분당만(갈래 없이)도 된다', se.doc('rota/hb/rjoin/use').set(Object.assign(J('use', 'se@example.com', '배하람'), { camp: 'bd', part: [] })), true);
await t('B2 신청: 모르는 캠퍼스 · 모르는 갈래 · 세 개 넘는 갈래 · 글자 갈래는 안 된다', allFail(
  sf.doc('rota/hb/rjoin/usf').set(Object.assign(J('usf', 'sf@example.com', '가'), { camp: 'seoul' })),
  sf.doc('rota/hb/rjoin/usf').set(Object.assign(J('usf', 'sf@example.com', '가'), { camp: 'bs', part: ['sv', 'staff'] })),
  sf.doc('rota/hb/rjoin/usf').set(Object.assign(J('usf', 'sf@example.com', '가'), { camp: 'bs', part: ['sv', 'tm', 'sv'] })),
  sf.doc('rota/hb/rjoin/usf').set(Object.assign(J('usf', 'sf@example.com', '가'), { camp: 'bs', part: 'sv' }))), true);
await t('B2 신청: 부산 이름(bn)은 스스로 못 넣는다(HB 가 잇는 칸)', sf.doc('rota/hb/rjoin/usf').set(Object.assign(J('usf', 'sf@example.com', '가'), { camp: 'bs', part: ['sv'], bn: '문소라' })), false);
await t('B2 기다리는 동안 갈래를 고친다', sd.doc('rota/hb/rjoin/usd').set({ part: ['sv'], at: 2, st: 'wait' }, { merge: true }), true);
await t('B2 기다리는 부산 성도는 표를 아직 못 읽는다', allFail(sd.doc('rota/hb/gs/bserve').get(), sd.doc('rota/hb/gs/bteam').get()), true);
await t('B2 HB 가 부산으로 승인한다(갈래 · 부산 이름)', hb.doc('rota/hb/rjoin/usd').set({ st: 'ok', kind: 'sv', camp: 'bs', part: ['sv'], bn: '문소라', pid: '', dat: 3, by: 'hb' }, { merge: true }), true);
await t('B2 부산 예배위원은 부산 예배위원 표를 읽는다', sd.doc('rota/hb/gs/bserve').get(), true);
await t('B2 … 고르지 않은(승인 안 된) 예배팀 표 · 고른 파일 · 연락처는 못 읽는다', allFail(sd.doc('rota/hb/gs/bteam').get(), sd.doc('rota/hb/gs/src').get(), sd.doc('rota/hb/gs/phones').get()), true);
await t('B2 … 교역자 책 · 명단 · 교역자 칸은 여전히 못 읽는다', allFail(sd.doc('rota/hb').get(), sd.doc('rota/hb/sv/people').get(), sd.doc('rota/hb/staff/ugb').get()), true);
await t('B2 … 부산 표에 못 쓴다', sd.doc('rota/hb/gs/bserve').set({ v: 1 }), false);
await t('B2 … 승인 뒤에는 갈래를 스스로 못 넓힌다', sd.doc('rota/hb/rjoin/usd').set({ part: ['sv', 'tm'], at: 4, st: 'wait' }, { merge: true }), false);
await t('B2 HB 가 예배팀도 열어 준다 → 예배팀 표를 읽는다', hb.doc('rota/hb/rjoin/usd').set({ part: ['sv', 'tm'] }, { merge: true }).then(() => sd.doc('rota/hb/gs/bteam').get()), true);
await t('B2 분당으로 승인된 분은 부산 표를 못 읽는다(신청 때 부산을 골랐어도 HB 가 분당으로 이으면)', hb.doc('rota/hb/rjoin/use').set({ st: 'ok', kind: 'sv', camp: 'bd', part: [], pid: 'p1', dat: 3, by: 'hb' }, { merge: true })
  .then(() => Promise.all([assertFails(se.doc('rota/hb/gs/bserve').get()), assertFails(se.doc('rota/hb/gs/bteam').get()), assertSucceeds(se.doc('rota/hb/svm/2026-11').get())])), true);
await t('B2 캠퍼스 칸이 없는 옛 승인(분당)도 부산 표를 못 읽는다', hb.doc('rota/hb/rjoin/usf').set({ uid: 'usf', email: 'sf@example.com', name: '옛분', at: 1, v: 'x', st: 'ok', kind: 'sv', pid: 'p1', part: ['sv', 'tm'] })
  .then(() => sf.doc('rota/hb/gs/bserve').get()), false);
await t('B2 팀 교역자는 그대로 두 표를 읽는다', allOk(ra.doc('rota/hb/gs/bserve').get(), ra.doc('rota/hb/gs/bteam').get()), true);
// ── 1130 ⑨-1 사역 자료 사본(gs/mtl · minfo · myouth · mnewf) — 규칙은 그대로(gs). HB 쓰기 · 팀 교역자 읽기 · 부산 성도(예배위원 · 예배팀 승인)도 못 읽음. 지어낸 내용 ──
await t('M HB 는 사역 자료 사본(문서 · 시트)을 쓴다', allOk(hb.doc('rota/hb/gs/mtl').set({ v: 1, k: 'mtl', type: 'doc', at: 1, h: 'x', m: { name: '가', secs: [] } }), hb.doc('rota/hb/gs/myouth').set({ v: 1, k: 'myouth', type: 'sheet', at: 1, h: 'y', m: { cards: [{ d: '2026-11-22', who: '가람', kids: ['나래'] }] } })), true);
await t('M 팀 교역자는 사역 자료 사본을 읽는다', allOk(ra.doc('rota/hb/gs/mtl').get(), ra.doc('rota/hb/gs/myouth').get()), true);
await t('M 팀 교역자는 사역 자료 사본에 못 쓰고 못 지운다', allFail(ra.doc('rota/hb/gs/myouth').set({ v: 2 }), ra.doc('rota/hb/gs/mtl').delete()), true);
await t('M 부산 성도(예배위원 · 예배팀 승인)는 사역 자료 사본(중고등부 · 새가족 · 문서)을 못 읽는다', allFail(sd.doc('rota/hb/gs/myouth').get(), sd.doc('rota/hb/gs/mnewf').get(), sd.doc('rota/hb/gs/mtl').get()), true);
await t('M 팀 밖 · 로그인 안 함은 사역 자료 사본을 못 읽는다', allFail(out.doc('rota/hb/gs/myouth').get(), anon.doc('rota/hb/gs/mtl').get()), true);
// ── 1201-A 부산 출석 현황 사본(gs/att) — 규칙은 그대로(gs). HB 쓰기 · 팀 교역자 읽기(교역자 모두) · 부산 성도 · 팀 밖 ✗. 지어낸 이름 ──
await t('A HB 는 출석 현황 사본을 쓴다', allOk(hb.doc('rota/hb/gs/att').set({ v: 1, k: 'att', type: 'att', at: 1, h: 'z', m: { last: '2026-11-29', held: 'd', ppl: [{ n: '가람', a: 'd', f: '2026-11-29', l: '2026-11-29' }], fam: [{ m: ['가람', '나래'] }] } })), true);
await t('A 팀 교역자는 출석 현황 사본을 읽기만', allOk(ra.doc('rota/hb/gs/att').get()), true);
await t('A 팀 교역자는 출석 현황 사본에 못 쓰고 못 지운다', allFail(ra.doc('rota/hb/gs/att').set({ v: 2 }), ra.doc('rota/hb/gs/att').delete()), true);
await t('A 부산 성도(예배위원 · 예배팀 승인) · 팀 밖 · 로그인 안 함은 출석 현황 사본을 못 읽는다', allFail(sd.doc('rota/hb/gs/att').get(), out.doc('rota/hb/gs/att').get(), anon.doc('rota/hb/gs/att').get()), true);
// ── 1202-2 ④ 안 오심 사유(gs/attwhy) — HB 만 쓴다. 읽기는 HB + 팀 교역자(1204 ② — 알약 줄을 교역자도 봄). 부산 성도 · 팀 밖 ✗. 지어낸 이름 ──
await t('W HB 는 안 오심 사유를 쓰고 읽는다', allOk(hb.doc('rota/hb/gs/attwhy').set({ v: 1, kinds: [{ id: 'mil', n: '군대' }], who: { '가람': { k: 'mil', at: 1 } }, at: 1 }), hb.doc('rota/hb/gs/attwhy').get()), true);
await t('W 팀 교역자는 안 오심 사유를 읽는다(1204 ② — 출석 사본 gs/att 와 같음)', allOk(ra.doc('rota/hb/gs/attwhy').get(), ga.doc('rota/hb/gs/attwhy').get()), true);
await t('W 팀 교역자는 안 오심 사유에 못 쓰고 못 지운다', allFail(ra.doc('rota/hb/gs/attwhy').set({ v: 2 }), ra.doc('rota/hb/gs/attwhy').delete()), true);
await t('W 부산 성도 · 팀 밖 · 로그인 안 함은 안 오심 사유를 못 읽는다', allFail(sd.doc('rota/hb/gs/attwhy').get(), out.doc('rota/hb/gs/attwhy').get(), anon.doc('rota/hb/gs/attwhy').get()), true);
// ── 1130 ⑨-3b 교회 보고 사본(chr) — HB + HB 가 고른 분(chm)만. 지어낸 이메일 · 가짜 id ──
const CR = (w) => ({ j: '{"id":"00000000-0000-4000-8000-000000000001"}', week: w, u: 'u1', at: 1 });
await t('3b chm 을 정하기 전엔 팀 교역자도 사본을 못 읽는다', ga.doc('rota/hb/chr/r_x').get(), false);
await t('3b HB 는 사본을 쓰고 읽는다', hb.doc('rota/hb/chr/r_a').set(CR('2026-11-29')).then(() => hb.collection('rota/hb/chr').get()), true);
await t('3b HB 가 고른 분(chm) 정함', hb.doc('rota/hb').set({ chp: ['p1'], chm: ['ga@example.com'] }, { merge: true }), true);
await t('3b 고른 교역자는 사본을 읽는다(모두 · 하나)', allOk(ga.collection('rota/hb/chr').get(), ga.doc('rota/hb/chr/r_a').get()), true);
await t('3b 고른 교역자는 사본을 쓰고 지운다(교회 로그인해 읽을 때 · 12주 지난 것)', allOk(ga.doc('rota/hb/chr/r_b').set(CR('2026-11-22')), ga.doc('rota/hb/chr/r_b').delete()), true);
await t('3b 정한 칸 밖 · 글이 아닌 j · at 없음은 못 쓴다', allFail(ga.doc('rota/hb/chr/r_c').set(Object.assign(CR('w'), { name: 'x' })), ga.doc('rota/hb/chr/r_c').set({ j: 5, week: 'w', u: '', at: 1 }), hb.doc('rota/hb/chr/r_c').set({ j: '', week: 'w', u: '' })), true);
await t('3b 너무 큰 글은 못 쓴다', hb.doc('rota/hb/chr/r_d').set(Object.assign(CR('w'), { j: 'x'.repeat(200001) })), false);
await t('3b 팀이지만 안 고른 교역자 · 팀 밖 · 이메일 확인 안 됨 · 로그인 안 함은 못 읽고 못 쓴다', allFail(ra.doc('rota/hb/chr/r_a').get(), ra.collection('rota/hb/chr').get(), ra.doc('rota/hb/chr/r_e').set(CR('w')), out.doc('rota/hb/chr/r_a').get(), gaUnver.doc('rota/hb/chr/r_a').get(), anon.doc('rota/hb/chr/r_a').get()), true);
await t('3b 부산 성도(승인)는 사본을 못 읽는다', sd.doc('rota/hb/chr/r_a').get(), false);
await t('3b 고른 교역자는 고른 명단(chm)을 스스로 못 바꾼다', ga.doc('rota/hb').set({ chm: ['ga@example.com', 'zz@example.com'] }, { merge: true }), false);
await t('3b HB 가 빼면 바로 못 읽는다', hb.doc('rota/hb').set({ chm: [] }, { merge: true }).then(() => ga.doc('rota/hb/chr/r_a').get()), false);
await hb.doc('rota/hb').set({ chm: ['ga@example.com'] }, { merge: true });
// ── 1130 ⑨-4 셀 케어 사본(cc) — 받은 교역자 본인만(HB 도 남의 칸 ✗). 지어낸 이메일 · 가짜 id ──
const CC = (w, k) => ({ j: '[{"id":"00000000-0000-4000-a000-000000000501"}]', week: w, k: k || 'c', at: 1 });
await t('4 교역자는 자기 칸에 셀 케어 사본을 쓰고 읽는다(모두 · 하나)', allOk(ga.doc('rota/hb/cc/uga/d/c_2026-11-23').set(CC('2026-11-23')), ga.doc('rota/hb/cc/uga/d/n_2026-11-23').set(CC('2026-11-23', 'n')), ga.collection('rota/hb/cc/uga/d').get(), ga.doc('rota/hb/cc/uga/d/c_2026-11-23').get()), true);
await t('4 HB 는 자기 칸에 쓰고 읽는다', allOk(hb.doc('rota/hb/cc/hb/d/c_2026-11-23').set(CC('2026-11-23')), hb.collection('rota/hb/cc/hb/d').get()), true);
await t('4 HB 도 교역자 칸(사본)을 못 읽고 못 쓰고 못 지운다', allFail(hb.doc('rota/hb/cc/uga/d/c_2026-11-23').get(), hb.collection('rota/hb/cc/uga/d').get(), hb.doc('rota/hb/cc/uga/d/c_x').set(CC('w')), hb.doc('rota/hb/cc/uga/d/c_2026-11-23').delete()), true);
await t('4 다른 교역자 칸은 못 읽고 못 쓴다', allFail(ra.doc('rota/hb/cc/uga/d/c_2026-11-23').get(), ra.collection('rota/hb/cc/uga/d').get(), ra.doc('rota/hb/cc/uga/d/c_y').set(CC('w')), ga.doc('rota/hb/cc/hb/d/c_2026-11-23').get()), true);
await t('4 팀 밖 · 이메일 확인 안 됨 · 로그인 안 함 · 부산 성도는 자기 uid 칸이라도 못 쓰고 못 읽는다', allFail(out.doc('rota/hb/cc/uzz/d/c_1').set(CC('w')), gaUnver.doc('rota/hb/cc/uga2/d/c_1').set(CC('w')), anon.doc('rota/hb/cc/uga/d/c_2026-11-23').get(), sd.doc('rota/hb/cc/usd/d/c_1').set(CC('w')), sd.doc('rota/hb/cc/uga/d/c_2026-11-23').get()), true);
await t('4 정한 칸 밖 · 모르는 갈래 · 글이 아닌 j · at 없음 · 너무 큰 글은 못 쓴다', allFail(ga.doc('rota/hb/cc/uga/d/c_a').set(Object.assign(CC('w'), { name: 'x' })), ga.doc('rota/hb/cc/uga/d/c_a').set(CC('w', 'z')),
  ga.doc('rota/hb/cc/uga/d/c_a').set({ j: 5, week: 'w', k: 'c', at: 1 }), ga.doc('rota/hb/cc/uga/d/c_a').set({ j: '[]', week: 'w', k: 'c' }), ga.doc('rota/hb/cc/uga/d/c_a').set(Object.assign(CC('w'), { j: 'x'.repeat(260001) }))), true);
await t('4 교역자는 자기 사본을 지운다(12주 지남 · 셀 케어가 부산 담당 밖이라 답함)', ga.doc('rota/hb/cc/uga/d/n_2026-11-23').delete(), true);
await t('4 chr 고른 명단(chm)과 상관없다 — 안 고른 교역자도 자기 셀 케어 사본은 쓴다', ra.doc('rota/hb/cc/ugb/d/c_2026-11-23').set(CC('2026-11-23')), true);
// ── 1207-R R6b 종 알림 기록(bell) — 서버가 쓰고(규칙 없음) · 그 uid 본인만 읽고 · 본인은 읽음 표시(rd)만 고침. 지어낸 글 ──
const BL = (rd) => ({ ls: [{ k: 'v|2026-12-20|s', x: '12/20(주일) 부산 숙소가 바뀌었습니다(호텔 가)', t: 100 }], rd: rd || {}, at: 100 });
await env.withSecurityRulesDisabled(async (c) => { const db = c.firestore(); await db.doc('rota/hb/bell/uga').set(BL()); await db.doc('rota/hb/bell/hb').set(BL()); });
await t('R6b 교역자는 자기 종 기록을 읽는다 · HB 는 자기 것을 읽는다', allOk(ga.doc('rota/hb/bell/uga').get(), hb.doc('rota/hb/bell/hb').get()), true);
await t('R6b 아직 기록이 없는 자기 칸도 읽기는 된다(빈 기기 · 처음 연 교역자)', ra.doc('rota/hb/bell/ugb').get(), true);
await t('R6b 본인은 읽음 표시(rd)만 고친다(update)', ga.doc('rota/hb/bell/uga').update({ rd: { 'v|2026-12-20': 100 } }), true);
await t('R6b 본인도 줄(ls) · 때(at) · 새 칸은 못 고친다 · 통째로 못 씀 · 못 만들고 못 지운다', allFail(ga.doc('rota/hb/bell/uga').update({ ls: [] }), ga.doc('rota/hb/bell/uga').update({ at: 5 }),
  ga.doc('rota/hb/bell/uga').update({ rd: {}, x: 1 }), ga.doc('rota/hb/bell/uga').set({ rd: {} }), ra.doc('rota/hb/bell/ugb').set(BL()), ga.doc('rota/hb/bell/uga').delete()), true);
await t('R6b 읽음 표시는 표(map) · 300개까지만', allFail(ga.doc('rota/hb/bell/uga').update({ rd: 'x' }), ga.doc('rota/hb/bell/uga').update({ rd: Object.fromEntries(Array.from({ length: 301 }, (_, i) => ['v|k' + i, 1])) })), true);
await t('R6b HB 도 교역자 종 기록을 못 읽고 못 고친다 · 다른 교역자도', allFail(hb.doc('rota/hb/bell/uga').get(), hb.doc('rota/hb/bell/uga').update({ rd: {} }), ra.doc('rota/hb/bell/uga').get(), ra.doc('rota/hb/bell/uga').update({ rd: {} }), ga.doc('rota/hb/bell/hb').get(), ga.collection('rota/hb/bell').get()), true);
await t('R6b 팀 밖 · 이메일 확인 안 됨 · 로그인 안 함 · 부산 성도는 자기 uid 칸이라도 못 읽는다', allFail(out.doc('rota/hb/bell/uzz').get(), gaUnver.doc('rota/hb/bell/uga2').get(), anon.doc('rota/hb/bell/uga').get(), sd.doc('rota/hb/bell/usd').get()), true);
// ── 1202-U ⑤ B 셀리더 임시 이름(ccl) — rota/{HB} 맨 위 칸: HB 만 씀 · 팀 교역자 읽음. 규칙은 그대로(지어낸 이름) ──
await t('B ccl HB 는 셀리더 임시 이름을 맨 위 칸에 쓴다(mergeFields — 책은 그대로)', hb.doc('rota/hb').set({ ccl: { '청년1': '한가상', '여장년1': '두가상' } }, { mergeFields: ['ccl'] })
  .then(() => hb.doc('rota/hb').get()).then(d => { if (!d.data().b7 || d.data().ccl['청년1'] !== '한가상') throw new Error('책이 지워졌거나 이름이 안 들어감'); }), true);
await t('B ccl 팀 교역자는 그 칸을 읽는다(같은 문서 읽기)', ga.doc('rota/hb').get().then(d => { if (d.data().ccl['여장년1'] !== '두가상') throw new Error('못 읽음'); }), true);
await t('B ccl 다른 팀 교역자도 읽는다', ra.doc('rota/hb').get().then(d => { if (!d.data().ccl) throw new Error('못 읽음'); }), true);
await t('B ccl 팀 교역자는 셀리더 이름을 못 쓴다(merge · update)', allFail(ga.doc('rota/hb').set({ ccl: { '청년1': '세가상' } }, { merge: true }), ga.doc('rota/hb').update({ 'ccl.청년2': '세가상' })), true);
await t('B ccl 팀 밖 · 이메일 확인 안 됨 · 로그인 안 함 · 부산 성도는 못 읽는다', allFail(out.doc('rota/hb').get(), gaUnver.doc('rota/hb').get(), anon.doc('rota/hb').get(), sd.doc('rota/hb').get()), true);
await t('B ccl HB 가 고치면(칸 통째 바꿈) 지운 셀은 사라진다', hb.doc('rota/hb').set({ ccl: { '청년1': '한가상' } }, { mergeFields: ['ccl'] })
  .then(() => ga.doc('rota/hb').get()).then(d => { if (Object.keys(d.data().ccl).join() !== '청년1') throw new Error(JSON.stringify(d.data().ccl)); }), true);
await t('B2 HB 가 풀면(no) 부산 표도 바로 막힌다', hb.doc('rota/hb/rjoin/usd').set({ st: 'no', dat: 5, by: 'hb' }, { merge: true }).then(() => sd.doc('rota/hb/gs/bserve').get()), false);
await t('팀에서 빠지면(HB 가 이메일 지움) 더는 못 읽는다', hb.doc('rota/hb').set({ team: ['ra@example.com'] }, { merge: true }).then(() => ga.doc('rota/hb').get()), false);
await t('… 구글 자료 표도 못 읽는다', ga.doc('rota/hb/gs/bteam').get(), false);
await t('… 예배위원 월 판도 못 읽는다', ga.doc('rota/hb/svm/2026-11').get(), false);
await t('… 함께 쓰는 프리셋도 못 읽는다', ga.doc('rota/hb/kt/share').get(), false);
await t('… 자기 프리셋에도 못 쓴다', ga.doc('rota/hb/kt/uga').set(KI('가', false, 9)), false);
await t('… 자기 칸에도 못 쓴다', ga.doc('rota/hb/staff/uga').set({ email: 'ga@example.com', at: 9 }), false);
await t('… 종 기록도 못 읽고 읽음 표시도 못 고친다(R6b)', allFail(ga.doc('rota/hb/bell/uga').get(), ga.doc('rota/hb/bell/uga').update({ rd: {} })), true);
await t('… 셀 케어 사본도 못 읽고 못 쓴다(지우기만 — 본인 사본 정리)', allOk(allFail(ga.doc('rota/hb/cc/uga/d/c_2026-11-23').get(), ga.doc('rota/hb/cc/uga/d/c_z').set(CC('w'))), ga.doc('rota/hb/cc/uga/d/c_2026-11-23').delete()), true);
console.log(`결과: 통과 ${n - bad} / 실패 ${bad}`);
await env.cleanup(); process.exit(bad ? 1 : 0);
