// 회의록(meet) — 실제 앱 화면을 에뮬레이터(로그인 + 저장 + 규칙)에 붙여 여러 기기로 돌린다 (tests/rules/README.md). 이름 · 글은 모두 지어낸 것.
import { chromium } from 'playwright'; import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const req = createRequire(import.meta.url), FBD = path.dirname(req.resolve('firebase/package.json')), MEET = process.env.MEET_DIR || new URL('../../meet/', import.meta.url).pathname, RULES = process.env.MEET_RULES || new URL('./meet.rules', import.meta.url).pathname, ROOT = 'http://localhost:8766/meet/', PJ = 'demo-meet';
let ex = {}; try { const c = req('@sparticuz/chromium').default || req('@sparticuz/chromium'); ex = { executablePath: await c.executablePath(), args: c.args.filter(a => !/use-gl|use-angle|swiftshader|ignore-gpu|in-process-gpu|single-process/.test(a)).concat('--disable-gpu') }; } catch (_) { }
const b = await chromium.launch({ headless: true, ...ex }); let n = 0, bad = 0;
const ok = (name, v, more = '') => { n++; if (v) console.log('  ✓', name); else { bad++; console.log('  ✗', name, more); } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 9000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { try { v = await f(); } catch (_) { v = null; } if (v) return v; await sleep(80); } return v; };
const EM = 'hb@example.com', PW = 'test-pass-1';
await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: EM, password: PW, returnSecureToken: true }) });
const setRules = t => fetch(`http://127.0.0.1:8089/emulator/v1/projects/${PJ}:securityRules`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ rules: { files: [{ content: t }] } }) });
const rulesOk = fs.readFileSync(RULES, 'utf8'), rulesNo = "rules_version = '2'; service cloud.firestore { match /databases/{d}/documents { match /none/{x} { allow read: if false; } } }";
const raw = async p => { const r = await fetch(`http://127.0.0.1:8089/v1/projects/${PJ}/databases/(default)/documents/${p}?pageSize=300`, { headers: { Authorization: 'Bearer owner' } }); const j = await r.json(); return (j.documents || []).map(d => ({ id: d.name.split('/').pop(), rev: +(d.fields.rev || {}).integerValue, del: (d.fields.del || {}).booleanValue, doc: JSON.parse(d.fields.j.stringValue) })); };
const errs = [];
async function dev(name, o = {}) {   // 기기 하나 = 저장 공간이 따로인 창
  const c = o.ctx || await b.newContext({ viewport: { width: o.w || 1440, height: 900 }, hasTouch: !!o.touch, isMobile: !!o.touch, locale: 'ko-KR' });
  if (!o.ctx) {
    await c.addInitScript(pj => { window.MEET_EMU = { project: pj }; try { localStorage.setItem('meet-coach', '["all"]'); } catch (_) { } }, PJ);
    await c.route('**/*', r => { const u = new URL(r.request().url()); if (u.hostname === 'www.gstatic.com') return r.fulfill({ path: path.join(FBD, u.pathname.split('/').pop()), contentType: 'text/javascript' }); if (u.port === '8766') { const f = path.join(MEET, u.pathname.replace('/meet/', '') || 'index.html'); return fs.existsSync(f) ? r.fulfill({ path: f, contentType: f.endsWith('.html') ? 'text/html' : undefined }) : r.fulfill({ status: 404, body: '' }); } return /^(127\.0\.0\.1|localhost)$/.test(u.hostname) ? r.continue() : r.abort(); });
  }
  const p = await c.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message)); p.on('dialog', d => d.dismiss()); await p.goto(ROOT); p.nm = name; return p;
}
const login = async p => { await p.waitForSelector('#gem'); await p.fill('#gem', EM); await p.fill('#gpw', PW); await p.click('#gform button[type=submit]'); await p.waitForSelector('#gate', { state: 'detached' }); };
const ADMIN = () => { __meet.setStaff([{ id: 'p1', name: '하늘', title: '', email: '' }]); __meet.render(); };   // 초안 · 규칙 안내는 명단이 있는 계정(관리자)에만 보인다
const okSt = p => until(() => p.evaluate(() => __meet.A.st === 'ok' && !__meet.E.dirty().length));
const card = (p, t) => p.evaluate(t => { for (const m of __meet.S.meetings) for (const c of m.cards) if (c.text.startsWith(t)) return { id: c.id, text: c.text, note: c.note, tm: c.tm, nm: c.nm, g: c.g, mid: m.id }; return null; }, t);
const titles = p => p.evaluate(() => __meet.S.meetings.map(m => m.title).sort()), wait = (p, ms) => p.waitForTimeout(ms);
await setRules(rulesOk);

console.log('① 첫 기기: 회의를 만들고 적으면 계정에');
const A = await dev('A'); await login(A); ok('빈 계정으로 들어가면 빈 화면', await until(() => A.isVisible('text=회의를 하나 만들면'))); await A.click('.empty.big [data-act="newMeet"]'); await A.fill('#titleIn', '가을 소풍 준비'); await A.keyboard.press('Enter'); await wait(A, 700);
await A.click('.cap2 [data-act="newHere"]'); await A.keyboard.type('간식 정하기'); await A.keyboard.press('Enter'); await A.keyboard.type('* 과일'); await A.click('.fnew, .fdone').catch(() => { }); await A.keyboard.press('Control+Enter'); await wait(A, 500);
if (!await card(A, '간식')) { await A.evaluate(() => { document.activeElement.blur(); }); await wait(A, 600); }
ok('안건이 들어감', !!await card(A, '간식')); await okSt(A); let D = await raw('meet/' + await A.evaluate(() => __meet.A.uid) + '/m'); const U = 'meet/' + await A.evaluate(() => __meet.A.uid); ok('계정에 회의 한 건', D.length === 1 && D[0].doc.title === '가을 소풍 준비' && Object.values(D[0].doc.cards).some(c => c.text.startsWith('간식 정하기\n• 과일')), JSON.stringify(D));
await A.reload(); ok('새로 고쳐도 그대로 (이 기기에서 바로)', await until(async () => (await titles(A))[0] === '가을 소풍 준비', 1500)); await okSt(A);

console.log('② 빈 기기로 로그인하면: 계정 것을 받고, 계정은 그대로');
const r0 = (await raw(U + '/m'))[0].rev, B = await dev('B', { w: 744, touch: true }); await login(B); ok('받음', await until(async () => !!await card(B, '간식'))); await wait(B, 2500); D = await raw(U + '/m'); ok('계정 그대로 (판 번호도)', D.length === 1 && D[0].rev === r0, JSON.stringify([D.length, D[0].rev, r0]));

console.log('③ 두 기기가 동시에');
await A.click('[data-act="start"]'); await okSt(A); ok('회의 중으로 바뀐 것이 B 에', await until(() => B.evaluate(() => __meet.S.meetings[0].phase === 'during')));
await A.click('.notebox textarea'); await A.keyboard.type('* 사과와 배'); await A.keyboard.press('Enter'); await okSt(A); await until(async () => (await card(B, '간식')).note.includes('사과'));
await B.evaluate(() => { const c = __meet.S.meetings[0].cards.find(x => x.text.startsWith('간식')); c.note = c.note.split('\n')[0] + '\n• 물도 챙기기'; c.nm = c.nm.slice(0, c.note.indexOf('\n')).padEnd(c.note.length, '.').replace(/.{4}$/, 'dddd'); __meet.render(); }); 
await A.keyboard.type('컵 서른 개를 천천히 적는 중입니다 그리고 접시도', { delay: 90 }); const v1 = await A.$eval('.notebox textarea', t => t.value); ok('A 가 쓰는 글이 안 끊기고 안 사라짐', v1.includes('컵 서른 개를 천천히 적는 중입니다 그리고 접시도'), v1);
await wait(A, 3500); ok('쓰는 칸은 멈춘 뒤에도 바로 바꾸지 않음', await A.$eval('.notebox textarea', t => t.value) === v1); await A.evaluate(() => { __meet.A.idle = 3000; }); await until(async () => (await card(A, '간식')).note.includes('물도')); await A.keyboard.type('!'); await wait(A, 2500); let ca = await card(A, '간식'), cb = await card(B, '간식'); ok('두 쪽 줄이 모두 남음', ['사과와 배', '물도 챙기기', '접시도!'].every(x => ca.note.includes(x) && cb.note.includes(x)), JSON.stringify([ca.note, cb.note])); ok('두 기기가 같음', ca.note === cb.note && ca.nm === cb.nm); ok('글과 색 표식 길이가 같음', ca.note.length === ca.nm.length && ca.nm.includes('d') && ca.text.length === ca.tm.length);
ok('A 의 쓰는 칸 글 = 저장된 글', await A.$eval('.notebox textarea', t => t.value) === ca.note); ok('쓰던 자리(커서)도 남음', await A.evaluate(() => document.activeElement.tagName) === 'TEXTAREA');
await A.evaluate(() => document.activeElement.blur()); await wait(A, 700); await okSt(A); await okSt(B); const r1 = (await raw(U + '/m'))[0].rev; await wait(A, 6500); ok('가만히 두면 아무것도 안 씀 (기기끼리 주고받기 없음)', (await raw(U + '/m'))[0].rev === r1);

console.log('④ 인터넷이 없을 때');
await A.context().setOffline(true); await A.evaluate(() => { const m = __meet.S.meetings[0]; __meet.S.cur[m.id] = m.cards.find(c => c.text.startsWith('간식')).id; }); await A.evaluate(() => { const c = __meet.S.meetings[0].cards.find(x => x.text.startsWith('간식')); c.note += '\n인터넷 없이 적은 줄'; c.nm = c.nm.padEnd(c.note.length, '.'); __meet.render(); }); await wait(A, 900);
ok('이 기기에 저장했다고 알림', await until(() => A.evaluate(() => /인터넷이 없어/.test(document.querySelector('.syncs').textContent)), 9000)); await A.context().setOffline(false); await A.reload(); ok('다시 열어도 남음', await until(async () => (await card(A, '간식')).note.includes('인터넷 없이 적은 줄'), 2500)); ok('이어지면 B 에도', await until(async () => (await card(B, '간식')).note.includes('인터넷 없이 적은 줄')));

console.log('⑤ 지우기: 다른 기기에서도 사라지고 되살아나지 않음');
const C2 = await dev('C'); await login(C2); await until(async () => !!await card(C2, '간식')); await okSt(C2); await C2.context().setOffline(true); await wait(C2, 200);
await A.evaluate(() => { __meet.ACT.newMeet(); }); await wait(A, 300); await A.fill('#titleIn', '지울 회의'); await A.keyboard.press('Enter'); await okSt(A); ok('새 회의가 B 에', await until(async () => (await titles(B)).includes('지울 회의')));
await A.evaluate(() => { const m = __meet.S.meetings.find(x => x.title.startsWith('가을')); m.cards.push(Object.assign({}, m.cards.find(c => c.t === 'item'), { id: 'cdeltest01', text: '지울 안건', tm: '.....', note: '', nm: '' })); __meet.render(); }); ok('안건 더한 것이 B 에', await until(async () => !!await card(B, '지울 안건')));
await A.evaluate(() => { __meet.ACT.open({ dataset: { id: __meet.S.meetings.find(x => x.title.startsWith('가을')).id } }); __meet.ACT.del({ dataset: { id: 'cdeltest01' } }); __meet.ACT.delOk(); }); ok('안건 지운 것이 B 에', await until(async () => !await card(B, '지울 안건')));
await B.evaluate(() => { __meet.ACT.mDel({ dataset: { id: __meet.S.meetings.find(x => x.title === '지울 회의').id } }); }); ok('지울지 한 번 물음', await B.isVisible('text=이 회의를 지울까요?')); await B.tap('[data-act="mDelOk"]'); ok('회의 지운 것이 A 에', await until(async () => !(await titles(A)).includes('지울 회의')));
await wait(A, 2500); await A.reload(); await okSt(A); await wait(A, 1500); ok('A 를 다시 열어도 안 돌아옴', !(await titles(A)).includes('지울 회의') && !await card(A, '지울 안건')); await C2.context().setOffline(false); await C2.evaluate(() => { window.dispatchEvent(new Event('online')); }); await okSt(C2); await wait(C2, 3000); ok('오래 꺼져 있던 기기가 붙어도 안 돌아옴', !(await titles(C2)).includes('지울 회의') && !await card(C2, '지울 안건') && !(await titles(A)).includes('지울 회의')); D = await raw(U + '/m'); ok('계정에는 지움 표지로 남음', D.some(x => x.del) && D.length === 2);
ok('고치기 앞의 모습이 이력에', (await raw(U + '/h')).some(h => h.doc.was && Object.values(h.doc.was).some(c => c && c.text === '지울 안건')));

console.log('⑥ PlaudHub 초안');
const put = async (id, title, day, mdt) => { const tk = await A.evaluate(() => __meet.A.fb.auth.currentUser.uid); return A.evaluate(async ([id, j]) => { const { db, fv } = __meet.A.fb; await db.collection('meet').doc(__meet.A.uid).collection('in').doc(id).set({ v: 'hb-meet.v1', j, at: fv.serverTimestamp() }); return true; }, [id, JSON.stringify({ schema_version: 'hb-meet.v1', source: { kind: 'plaud', source_id: id, title, recorded_at: day + 'T10:00:00+09:00', duration_ms: 3000e3 }, draft_markdown: mdt })]); };
await put('f_aaaa1111', '체육대회 회의', '2030-05-05', '# 1. 회의 개요\n- 진행 나무\n# 2. 핵심 요약\n- 경기 순서를 정했다\n# 3. 안건별 논의\n## 장소 정하기 [결정]\n- 운동장으로 정함\n# 4. 결정사항\n| 내용 | 담당 | 기한 |\n|---|---|---|\n| 운동장 빌리기 | 나무 | 2030-05-07 |\n'); await until(() => B.evaluate(() => __meet.S.inbox.length > 0)); await B.evaluate(ADMIN); ok('초안 도착이 B 에(관리자)', await until(() => B.evaluate(() => /체육대회 회의/.test(document.body.textContent))));
await B.evaluate(() => { __meet.ACT.accept({ dataset: { id: 'f_aaaa1111' } }); }); const cc = await until(() => card(A, '장소 정하기')); ok('받은 회의록이 A 에', !!cc && cc.g === 'todo', JSON.stringify(cc)); ok('A 에서도 도착 줄이 사라짐', await until(() => A.evaluate(() => !document.querySelector('.arr')))); ok('담당과 기한이 할 일로', await A.evaluate(() => JSON.stringify(__meet.S.meetings.find(m => m.title === '체육대회 회의').cards.map(c => c.note)).includes('>> 운동장 빌리기 @나무 05/07')));
ok('길이 · 자료 이름', await A.evaluate(() => __meet.S.meetings.find(m => m.title === '체육대회 회의').src === 'Plaud 50분'));
for (const i of [1, 2, 3, 4, 5]) await put('f_more000' + i, '쌓인 초안 ' + i, '2030-06-0' + i, '# 2. 핵심 요약\n- 요약 ' + i + '\n');
const P = await dev('P'); await P.addInitScript(() => { window.MEET_EMU.inN = 2; }); await P.reload(); await login(P); const arr = () => P.evaluate(() => __meet.S.inbox.map(d => d.title).sort().join()); ok('한 번에 읽는 수보다 많이 쌓여도 안 받은 옛 초안이 다 보임', await until(async () => await arr() === [1, 2, 3, 4, 5].map(i => '쌓인 초안 ' + i).join()), await arr()); ok('안 받은 것이 있으면 끝까지 본 것으로 치지 않음', await P.evaluate(() => !__meet.A.inAt));
for (const i of [1, 2, 3, 4, 5]) await P.evaluate(i => { const m = __meet.S.meetings.find(m => m.title.startsWith('가을')); m.rec = Object.assign({}, m.rec, { ['f_more000' + i]: Date.now() + 1e6 }); }, i); await P.evaluate(() => __meet.render()); await wait(P, 600); await okSt(P); await wait(P, 400); await P.reload(); ok('다 받으면 다음부터는 새것만 봄', await until(() => P.evaluate(() => __meet.A.inAt > 0 && !__meet.S.inbox.length))); await P.close();

console.log('⑦ 같은 기기의 두 창');
const A2 = await dev('A2', { ctx: A.context() }); await until(async () => !!await card(A2, '간식')); await A2.evaluate(() => { const c = __meet.S.meetings.find(m => m.title.startsWith('가을')).cards.find(x => x.text.startsWith('간식')); c.note += '\n둘째 창에서'; c.nm = c.nm.padEnd(c.note.length, '.'); __meet.render(); }); await A.evaluate(() => { const c = __meet.S.meetings.find(m => m.title.startsWith('가을')).cards.find(x => x.text.startsWith('간식')); c.note = '첫 창에서\n' + c.note; c.nm = '.'.repeat(6) + c.nm; __meet.render(); }); ok('두 창의 글이 모두 남음', await until(async () => { const x = (await card(A, '간식')).note, y = (await card(A2, '간식')).note; return x === y && x.includes('둘째 창에서') && x.includes('첫 창에서'); })); await A2.close();

console.log('⑧ 저장 칸이 잠겨 있을 때');
await setRules(rulesNo); const L = await dev('L'); await login(L); ok('이 기기에만 저장된다고 알림', await until(() => L.evaluate(() => /아직 이 기기에만 저장돼요/.test(document.querySelector('.syncs').textContent)))); await L.evaluate(() => { __meet.ACT.newMeet(); }); await wait(L, 300); await L.fill('#titleIn', '잠긴 동안 만든 회의'); await L.keyboard.press('Enter'); await wait(L, 800); await L.reload(); ok('그동안 적은 것은 이 기기에 남음', await until(async () => (await titles(L)).includes('잠긴 동안 만든 회의'), 3000)); await until(() => L.isVisible('.syncl')); await L.evaluate(ADMIN); await L.click('.syncl'); ok('방법과 규칙이 보임', await L.isVisible('text=저장과 공유 열기') && (await L.textContent('.rul')).includes('match /meetShare/{code}'));
await setRules(rulesOk); await wait(L, 300); await L.click('[data-act="rulesTry"]'); ok('열고 다시 확인하면 계정으로 올라가고 계정 것도 받음', await until(async () => (await raw(U + '/m')).some(x => x.doc.title === '잠긴 동안 만든 회의') && !!await card(L, '간식'), 15000));

console.log('⑨ 로그아웃 · 다시 로그인');
await okSt(L); await L.evaluate(() => { __meet.ACT.logout({}); }); await L.waitForSelector('#gem'); ok('이 기기에 남은 것 없음', await L.evaluate(() => new Promise(r => { const q = indexedDB.open('b7meet'); q.onsuccess = () => { const g = q.result.transaction('kv').objectStore('kv').getAllKeys(); g.onsuccess = () => r(!g.result.length && !localStorage.getItem('b7meet_user')); }; }))); await login(L); ok('다시 들어오면 모두 돌아옴', await until(async () => !!await card(L, '간식') && (await titles(L)).length === 3)); ok('계정도 그대로', (await raw(U + '/m')).filter(x => !x.del).length === 3);
ok('화면 오류 없음', !errs.length, errs.join(' | ')); await b.close(); console.log(`\n결과: 통과 ${n - bad} / 실패 ${bad}`); process.exit(bad ? 1 : 0);
