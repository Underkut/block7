// 다른 앱으로 보내기 — 실제 meet 두 기기와 실제 Simple 두 기기를 에뮬레이터(로그인 + 저장 + 규칙)에 붙인다. BLOCK7 · 기도앱은 쪽지함을 꺼내 가는 흉내만. 이름 · 글은 모두 지어낸 것.
import { chromium } from 'playwright'; import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const req = createRequire(import.meta.url), FBD = path.dirname(req.resolve('firebase/package.json')), REPO = process.env.REPO || new URL('../../', import.meta.url).pathname, HOST = 'http://localhost:8766', PJ = 'demo-meet', SHOT = process.env.SHOT || '';
let ex = {}; try { const c = req('@sparticuz/chromium').default || req('@sparticuz/chromium'); ex = { executablePath: await c.executablePath(), args: c.args.filter(a => !/use-gl|use-angle|swiftshader|ignore-gpu|in-process-gpu|single-process/.test(a)).concat('--disable-gpu') }; } catch (_) { }
const b = await chromium.launch({ headless: true, ...ex }); let n = 0, bad = 0; const errs = [];
const ok = (name, v, more = '') => { n++; if (v) console.log('  ✓', name); else { bad++; console.log('  ✗', name, typeof more === 'string' ? more : JSON.stringify(more)); } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 9000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { try { v = await f(); } catch (_) { v = null; } if (v) return v; await sleep(80); } return v; };
const rd = f => fs.readFileSync(path.join(REPO, f), 'utf8'), EM = 'hb@example.com', PW = 'test-pass-1', J = { 'content-type': 'application/json' }, own = { Authorization: 'Bearer owner', ...J };
// 규칙: 회의록 + 기도노트(지금 콘솔에 있는 그대로) + BLOCK7 자기 자료 + 로테이션 책은 주인만
const pr = rd('docs/pray/firestore.rules'), pray = pr.slice(pr.indexOf('    match /pray/{uid}'), pr.lastIndexOf('  }\n}')), who = 'request.auth != null && request.auth.uid == uid', H = 'match /databases/{database}/documents {\n';
const RULES = rd('tests/rules/meet.rules').replace(H, H + pray + `    match /users/{uid}/{rest=**} { allow read, write: if ${who}; }\n    match /rota/{uid} { allow read: if ${who}; }\n`);
{ const r = await fetch(`http://127.0.0.1:8089/emulator/v1/projects/${PJ}:securityRules`, { method: 'PUT', headers: J, body: JSON.stringify({ rules: { files: [{ content: RULES }] } }) }); if (!r.ok) { console.log('규칙을 싣지 못함', await r.text()); process.exit(1); } }
const UID = (await (await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x', { method: 'POST', headers: J, body: JSON.stringify({ email: EM, password: PW, returnSecureToken: true }) })).json()).localId;
const DB = `http://127.0.0.1:8089/v1/projects/${PJ}/databases/(default)/documents/`;
const enc = v => v === null ? { nullValue: null } : typeof v === 'string' ? { stringValue: v } : typeof v === 'number' ? { integerValue: String(v) } : typeof v === 'boolean' ? { booleanValue: v } : Array.isArray(v) ? { arrayValue: { values: v.map(enc) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } };
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : 'timestampValue' in v ? v.timestampValue : null;
const get = async p => { const r = await fetch(DB + p, { headers: own }); return r.ok ? dec({ mapValue: { fields: (await r.json()).fields || {} } }) : null; }, put = (p, o) => fetch(DB + p, { method: 'PATCH', headers: own, body: JSON.stringify({ fields: enc(o).mapValue.fields }) });
const C = `pray/${UID}/c/`, box = async k => ((await get(C + k)) || {}).items || [], SIM = `users/${UID}/data/simple`, sim = async () => { const d = await get(SIM); return d ? { rev: d.rev, ...JSON.parse(d.json) } : null; };
const root0 = (t, o = {}) => ({ schema: 2, tasks: t, shopping: [], backburner: [], completed: [], trash: [], events: [], pastEvents: [], legacy: {}, imported: [], ...o }), tk = (i, x = {}) => ({ id: 's' + i, ct: 1000 + i, source: 'tasks', started: '2030-01-01', text: '있던 일 ' + i, subs: [], done: false, progress: 0, completedAt: null, ...x });
const setSim = async (r, rev) => put(SIM, { json: JSON.stringify(r), rev, dev: 'x' });
await put('rota/' + UID, { b18: { people: [{ id: 'p1', name: '한가람', email: EM }, { id: 'p2', name: '이다윗', email: 'david@example.com' }] } });
await put(C + 'siridir', { v: 1, g: [{ i: 'g1', n: '교회', p: '', a: [] }, { i: 'g2', n: '새가족', p: 'g1', a: [] }, { i: 'g3', n: '가족', p: '', a: [] }] });
await setSim(root0([1, 2, 3, 4, 5].map(i => tk(i)), { shopping: [tk(8, { source: 'shopping' })] }), 7);
const T0D = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), D1 = new Date(Date.now() + 33 * 36e5).toISOString().slice(0, 10);

async function ctx(o = {}) {
  const c = await b.newContext({ viewport: { width: o.w || 1440, height: o.h || 900 }, hasTouch: !!o.touch, isMobile: !!o.touch, locale: 'ko-KR', timezoneId: 'Asia/Seoul', serviceWorkers: 'block' });
  await c.addInitScript(pj => { window.MEET_EMU = { project: pj }; try { localStorage.setItem('meet-coach', '["all"]'); } catch (_) { } }, PJ);
  await c.route('**/*', r => {
    const u = new URL(r.request().url()); if (u.hostname === 'www.gstatic.com') return r.fulfill({ path: path.join(FBD, u.pathname.split('/').pop()), contentType: 'text/javascript' });
    if (u.port === '8766') { let f = path.join(REPO, decodeURIComponent(u.pathname)); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); if (f.endsWith('simple/index.html')) { const s = fs.readFileSync(f, 'utf8'), a = 'db = firebase.firestore();'; if (!s.includes(a)) throw new Error('Simple 시작 줄을 못 찾음'); return r.fulfill({ body: s.replace(/projectId: *"[^"]+"/, `projectId: "${PJ}"`).replace(a, a + " auth.useEmulator('http://127.0.0.1:9099'); db.useEmulator('127.0.0.1', 8089);"), contentType: 'text/html; charset=utf-8' }); } return r.fulfill({ path: f, contentType: f.endsWith('.html') ? 'text/html; charset=utf-8' : undefined }); }
    return /^(127\.0\.0\.1|localhost)$/.test(u.hostname) ? r.continue() : r.abort(); });
  return c;
}
async function page(name, url, o = {}) { const p = await (o.ctx || await ctx(o)).newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message)); p.on('dialog', d => d.dismiss()); await p.goto(HOST + url); return p; }
async function meet(name, o) { const p = await page(name, '/meet/', o); await p.waitForSelector('#gem'); await p.fill('#gem', EM); await p.fill('#gpw', PW); await p.click('#gform button[type=submit]'); await p.waitForSelector('#gate', { state: 'detached' }); await until(() => p.evaluate(() => __meet.A.st === 'ok' && !!__meet.A.sdOn && !!__meet.A.box.sim && !!__meet.A.box.b7 && !!__meet.A.sim)); return p; }
async function simple(name, o) { const p = await page(name, '/simple/', o); await p.waitForSelector('#loginScreen:not([hidden])'); await p.fill('#emailInput', EM); await p.fill('#passwordInput', PW); await p.evaluate(() => document.getElementById('loginForm').requestSubmit()); await p.waitForSelector('#mockFrontend', { state: 'visible' }); return p; }
const shot = async (p, k) => { if (SHOT) await p.screenshot({ path: path.join(SHOT, k + '.png') }); };
const st = (p, t) => p.evaluate(t => { const o = __meet.OUT().find(o => o.t.startsWith(t)); return o ? o.st : ''; }, t), isSt = (p, t, s, ms) => until(async () => (await st(p, t)) === s, ms), toastOf = p => p.evaluate(() => document.getElementById('toastWrap').textContent);
const sheet = (p, t) => p.evaluate(t => { const a = __meet.srcAll(__meet.S.meetings.find(m => m.id === __meet.S.mid)).find(a => a.x.startsWith(t)); __meet.ACT.send({ dataset: { id: a.id } }); }, t);
const go = async (p, t, to, f) => { await sheet(p, t); await p.click(`#layer [data-act="sdTo"][data-v="${to}"]`); if (f) await f(); await p.click('#layer [data-act="sdGo"]'); }, flush = p => p.evaluate(() => { __meet.sdFlush(); });

console.log('① 보내기: 고른 것이 앱마다 쪽지함으로');
const A = await meet('A');
await A.evaluate(() => { const {S, MC} = __meet, c = (id, t, x) => Object.assign({ id, t, text: '', tm: '', note: '', nm: '', f: '행사', g: 'todo', st: 'decided', flags: [], at: {} }, x), w = s => ({ note: s, nm: '.'.repeat(s.length) }); const T = '성탄 전야 준비', P = '회의 뒤 귀갓길의 안전\n새로 오신 가정들의 적응';
  S.meetings.push({ id: 'msend001', title: '연말 회의', date: MC.ymd(new Date()), time: '', place: '', phase: 'after', src: '직접 작성', att: [], sh: __meet.S.meetings[0] ? __meet.S.meetings[0].sh : { on: false }, rec: {}, cards: [c('csend001', 'item', { text: T, tm: '.'.repeat(T.length), ...w('>> 의자 서른 개 빌리기\n>> 안내문 붙이기\n>> 간식 주문하기 @이다윗\n>> 현관 전구 갈기\n>> 주차 안내판 꺼내기') }), c('csend002', 'prayer', { text: P, tm: '.'.repeat(P.length), g: '' })] }); __meet.openMeeting('msend001'); __meet.S.mode.msend001 = 'after'; __meet.render(); });
ok('할 일 다섯과 기도제목 둘이 모임 · 내 것과 기도제목만 미리 골라짐', await until(() => A.evaluate(() => __meet.srcAll(__meet.S.meetings.find(m => m.id === 'msend001')).length === 7)) && await A.evaluate(() => { __meet.ACT.toSend(); return document.querySelectorAll('.sdr[aria-checked="true"]').length; }) === 6);
ok('기도앱 그룹 이름을 앎', await A.evaluate(() => __meet.A.pg.map(g => g.n).join()) === '교회,새가족,가족'); ok('Simple 빈 칸을 앎(5칸 씀)', await A.evaluate(() => __meet.free('tasks')) === 2); await shot(A, 'pick');
// 안내문 → Simple, 나머지 내 할 일은 BLOCK7 내일, 기도제목은 새가족
await A.evaluate(d => { const {S, srcAll, dflt} = __meet, m = S.meetings.find(m => m.id === 'msend001'); srcAll(m).forEach(a => { const f = dflt(m, a); if (a.x.startsWith('안내문')) Object.assign(f, { to: 'sim', box: 'tasks' }); else if (a.k === 'todo') f.date = d; else f.gid = 'g2'; S.sd.f[a.id] = f; }); __meet.render(); }, D1);
await A.click('[data-act="sdGoAll"]'); ok('5초 동안은 아직 안 나감', (await box('b7inbox')).length === 0 && await st(A, '의자') === 'hold'); await shot(A, 'sending');
ok('5초 뒤 저절로 나감', await isSt(A, '의자', 'wait', 9000));
const b7 = await box('b7inbox'), pb = await box('inbox'), sb = await box('simbox'), lg = await box('meetout');
ok('BLOCK7 쪽지: 날 · 글 · 보낸 곳', b7.length === 3 && b7.every(x => x.date === D1 && x.sec === '' && x.from === 'meet' && x.id && x.at) && b7[0].text === '의자 서른 개 빌리기', b7);
ok('기도앱 쪽지: 그룹 · 회의록 차례대로 위에서부터', pb.length === 2 && pb.every(x => x.gid === 'g2') && pb.slice().sort((a, b) => a.at - b.at).map(x => x.text)[1] === '회의 뒤 귀갓길의 안전', pb);
ok('Simple 쪽지: 칸', sb.length === 1 && sb[0].box === 'tasks' && sb[0].text === '안내문 붙이기', sb); ok('보낸 기록 여섯', lg.length === 6, lg.length);
ok('회의 글은 그대로', await A.evaluate(() => /의자 서른 개 빌리기/.test(__meet.S.meetings.find(m => m.id === 'msend001').cards[0].note))); await shot(A, 'sent');

console.log('② 다른 기기: 보낸 것이 보이고 두 번 가지 않음');
const B = await meet('B', { w: 390, h: 844, touch: true }); await B.evaluate(() => { __meet.openMeeting('msend001'); __meet.S.mode.msend001 = 'after'; __meet.render(); });
ok('보낸 표시가 같음', await isSt(B, '의자', 'wait') && await until(() => B.evaluate(() => document.querySelectorAll('.sdt').length >= 4))); if (SHOT) { await sleep(900); await shot(B, 'phone'); await sheet(B, '의자'); await sleep(500); await shot(B, 'phone-sheet'); await B.evaluate(() => __meet.ACT.close()); await sheet(B, '간식'); await sleep(500); await shot(B, 'phone-new'); await B.evaluate(() => __meet.ACT.close()); }
ok('남은 것은 다른 분이 맡은 일 하나', await B.evaluate(() => __meet.sdLeft(__meet.S.meetings.find(m => m.id === 'msend001')).map(a => a.x).join()) === '간식 주문하기');

console.log('③ 받는 앱이 꺼내 가면 들어갔다고 보임');
await put(C + 'b7inbox', { items: [] }); ok('A 와 B 에 들어감', await isSt(A, '의자', 'in') && await isSt(B, '의자', 'in')); ok('기도앱 것은 아직', await st(A, '회의 뒤') === 'wait');

console.log('④ 거두기 · 글 바꾸기');
await B.evaluate(() => { const o = __meet.OUT().find(o => o.t.startsWith('새로 오신')); __meet.ACT.sdBack({ dataset: { id: o.id } }); }); ok('B 가 거두면 쪽지함과 기록에서 빠짐', await until(async () => (await box('inbox')).length === 1 && (await box('meetout')).length === 5)); ok('A 에서도 다시 보낼 수 있음', await until(async () => await st(A, '새로 오신') === ''));
await A.evaluate(() => { const c = __meet.S.meetings.find(m => m.id === 'msend001').cards[1]; c.text = c.text.replace('회의 뒤 귀갓길의 안전', '회의 뒤 귀갓길과 가정의 안전'); c.tm = '.'.repeat(c.text.length); __meet.render(); __meet.sync(1); }); await sheet(A, '회의 뒤'); ok('보낸 뒤 글이 바뀐 것을 알림', await A.isVisible('text=보낸 뒤에 글이 바뀌었어요')); await A.click('#layer [data-act="sdSwap"]');
ok('쪽지의 글만 바뀜(하나 그대로)', await until(async () => { const l = await box('inbox'); return l.length === 1 && l[0].text === '회의 뒤 귀갓길과 가정의 안전'; }));
// 막 꺼내 간 것을 거두려 하면
await A.evaluate(() => { window.__o = __meet.OUT().find(o => o.t.startsWith('회의 뒤')).id; }); await A.context().setOffline(true); await put(C + 'inbox', { items: [] }); await A.context().setOffline(false); await A.evaluate(() => __meet.sdUndo([window.__o])); ok('이미 들어간 것은 거두지 않고 그렇게 말함', /이미 기도앱에 들어갔어요/.test(await toastOf(A)) && (await box('meetout')).some(x => x.t.startsWith('회의 뒤')));

console.log('⑤ Simple: 빈칸에만');
const S1 = await simple('S1', { w: 390, h: 844, touch: true }); ok('열면 들어옴', await until(async () => (await sim()).tasks.length === 6)); let r = await sim();
ok('있던 다섯은 그대로 · 새것은 여섯째 · 살것도 그대로', r.tasks.slice(0, 5).every((t, i) => t.id === 's' + (i + 1) && t.text === '있던 일 ' + (i + 1)) && r.tasks[5].text === '안내문 붙이기' && r.shopping.length === 1 && r.rev === 8, r); ok('쪽지함이 빔', (await box('simbox')).length === 0); ok('화면에도 보임', await until(() => S1.frameLocator('#mockFrontend').locator('#tasks .title', { hasText: '안내문 붙이기' }).count())); await shot(S1, 'simple');
ok('meet 에 들어갔다고 보임 · 빈 칸은 하나', await isSt(A, '안내문', 'in') && await until(() => A.evaluate(() => __meet.free('tasks') === 1)));
const S2 = await simple('S2', {}); await go(A, '새로 오신', 'sim'); await flush(A); ok('Simple 두 곳이 열려 있어도 한 번만', await until(async () => (await sim()).tasks.length === 7) && (await sleep(1500), (await sim()).tasks.length === 7) && (await sim()).tasks[6].text === '새로 오신 가정들의 적응');
// 가득 찬 뒤에 온 것 (다른 기기가 그 사이에 보낸 것)
await put(C + 'simbox', { items: [{ id: 'late0001', from: 'meet', box: 'tasks', text: '늦게 온 일', at: 9 }, { id: 'late0002', from: 'meet', box: 'backburner', text: '백번으로 온 일', at: 10 }] }); await put(C + 'meetout', { v: 1, items: [...await box('meetout'), { id: 'late0001', mid: 'msend001', c: 'csend001', x: '늦게 온 일', t: '늦게 온 일', k: 'todo', to: 'sim', date: '', box: 'tasks', gid: '', gn: '', at: 9, w: 9 }] });
ok('할일이 가득이면 쪽지함에서 기다림 · 백번은 들어감', await until(async () => (await sim()).backburner.length === 1) && (await box('simbox')).map(x => x.id).join() === 'late0001' && (await sim()).tasks.length === 7); ok('meet 에는 빈 칸을 기다린다고 보임', await isSt(A, '늦게', 'full')); await sleep(1500); const rv = (await sim()).rev;
await sleep(1500); ok('기다리는 동안 저장을 되풀이하지 않음', (await sim()).rev === rv); await S1.evaluate(() => { document.querySelector('#mockFrontend').contentWindow.parent.B7.archive({ id: 's3', source: 'tasks', text: '있던 일 3' }, 'completed'); });
ok('한 칸이 비면 그때 들어옴 · 지운 카드 말고는 그대로', await until(async () => { const t = (await sim()).tasks; return t.length === 7 && t[6].text === '늦게 온 일' && ['s1', 's2', 's4', 's5'].every(i => t.some(x => x.id === i)); }) && (await box('simbox')).length === 0 && await isSt(A, '늦게', 'in'), (await sim()).tasks.map(t => t.text));
await sheet(A, '간식'); await A.click('#layer [data-act="sdTo"][data-v="sim"]'); ok('가득이면 보내기 전에 막음(백번을 권함)', await A.evaluate(() => document.querySelector('#layer [data-act="sdBox"][data-v="tasks"]').disabled && document.querySelector('#layer [data-act="sdBox"][data-v="backburner"]').getAttribute('aria-pressed') === 'true')); await A.evaluate(() => __meet.ACT.close());

console.log('⑥ 인터넷이 없을 때 · 답이 끊길 때');
await A.context().setOffline(true); await go(A, '간식', 'b7'); await flush(A); ok('기다린다고 보임', await isSt(A, '간식', 'off')); ok('담당 이름이 붙어 감', await A.evaluate(() => __meet.OUT().some(o => o.t === '간식 주문하기 (이다윗)'))); await A.evaluate(() => __meet.saveNow()); await sleep(300);
await A.context().setOffline(false); await A.reload(); ok('앱을 닫았다 열어도 남아 있다가 저절로 감 · 하나만', await until(async () => (await box('b7inbox')).length === 1, 15000) && await isSt(A, '간식', 'wait'));
await A.evaluate(() => { const o = __meet.OUT().find(o => o.t.startsWith('간식')); __meet.A.outL.push(Object.assign({}, o, { st: 'off' })); return __meet.sdOut([o.id]); }); await sleep(500); ok('같은 것을 다시 보내도 하나', (await box('b7inbox')).length === 1 && (await box('meetout')).filter(x => x.t.startsWith('간식')).length === 1);
await A.evaluate(() => __meet.openMeeting('msend001')); await A.evaluate(() => { const o = __meet.OUT().find(o => o.t.startsWith('간식')); return __meet.sdUndo([o.id]); }); await go(A, '간식', 'b7'); await A.click('.toast button'); await sleep(5600); ok('5초 안에 취소하면 아무 데도 안 감', (await box('b7inbox')).length === 0 && await st(A, '간식') === '');
await put(C + 'b7inbox', { items: Array.from({ length: 50 }, (_, i) => ({ id: 'o' + i, from: 'siri', say: '', at: 1 })) }); await go(A, '간식', 'b7'); await flush(A); ok('BLOCK7 쪽지함이 가득이면 넣지 않고 까닭을 말함', await isSt(A, '간식', 'err') && (await box('b7inbox')).length === 50 && /한 번 열고/.test(await toastOf(A)));
await put(C + 'b7inbox', { items: [] }); await A.click('.toast button'); ok('다시 보내기', await isSt(A, '간식', 'wait') && (await box('b7inbox')).length === 1);

console.log('⑥-2 글이 같고 담당만 다른 할 일');
await A.evaluate(() => { const c = __meet.S.meetings.find(m => m.id === 'msend001').cards[0]; c.note += '\n>> 참석 확인하기 @이다윗\n>> 참석 확인하기'; c.nm = '.'.repeat(c.note.length); __meet.render(); __meet.sync(1); });
await A.evaluate(() => { const m = __meet.S.meetings.find(m => m.id === 'msend001'), a = __meet.srcAll(m).filter(a => a.x === '참석 확인하기')[1]; __meet.sdSend([[a, __meet.dflt(m, a)]]); __meet.sdFlush(); }); const tw = p => p.evaluate(() => __meet.srcAll(__meet.S.meetings.find(m => m.id === 'msend001')).filter(a => a.x === '참석 확인하기').map(a => __meet.recs(a).length).join());
ok('둘째만 보내면 둘째에만 표시 · 다른 기기에서도', await isSt(A, '참석', 'wait') && await tw(A) === '0,1' && await until(async () => await tw(B) === '0,1'), await tw(A)); await A.evaluate(() => __meet.sdUndo([__meet.OUT().find(o => o.t.startsWith('참석')).id])); ok('거두면 둘 다 남음', await until(async () => await tw(A) === '0,0'));
// 담당까지 같은 둘: 아직 안 나갔을 때 · 인터넷이 없을 때 · 닿은 뒤 · 다른 기기에서 모두 둘째에만
await A.evaluate(() => { const c = __meet.S.meetings.find(m => m.id === 'msend001').cards[0]; c.note = c.note.replace('참석 확인하기 @이다윗', '참석 확인하기'); c.nm = '.'.repeat(c.note.length); __meet.render(); __meet.sync(1); }); await A.context().setOffline(true);
await A.evaluate(() => { const m = __meet.S.meetings.find(m => m.id === 'msend001'), a = __meet.srcAll(m).filter(a => a.x === '참석 확인하기')[1]; __meet.sdSend([[a, __meet.dflt(m, a)]]); }); const h1 = await tw(A); await flush(A); await isSt(A, '참석', 'off'); const h2 = await tw(A); await A.context().setOffline(false); await A.evaluate(() => __meet.sdWake()); await isSt(A, '참석', 'wait');
ok('담당까지 같아도 둘째에만(보내는 중 · 인터넷 없음 · 닿은 뒤 · 다른 기기)', h1 === '0,1' && h2 === '0,1' && await tw(A) === '0,1' && await until(async () => await tw(B) === '0,1'), [h1, h2, await tw(A), await tw(B)]); await A.evaluate(() => __meet.sdUndo([__meet.OUT().find(o => o.t.startsWith('참석')).id])); await until(async () => !(await box('b7inbox')).some(x => x.text.startsWith('참석')));

console.log('⑦ 닫는 순간 · 로그아웃');
await A.evaluate(() => { const o = __meet.OUT().find(o => o.t.startsWith('간식')); return __meet.sdUndo([o.id]); }); await go(A, '간식', 'b7'); await sleep(200); await A.goto('about:blank'); await sleep(500); await A.goto(HOST + '/meet/'); ok('5초가 되기 전에 닫아도 잃지 않음 · 하나만', await until(async () => (await box('b7inbox')).length === 1, 15000) && (await sleep(1500), (await box('b7inbox')).length === 1));
await until(() => A.evaluate(() => __meet.A.st === 'ok')); const lo = await A.evaluate(() => { const r = [__meet.E.dirty().length, __meet.A.outL.length, __meet.A.outL.map(o => [o.t, o.st, !!o.go])]; __meet.ACT.logout(); return r; }); await sleep(800); ok('로그아웃하면 이 기기에서 비움', await A.evaluate(async () => { const d = await new Promise(r => { const q = indexedDB.open('b7meet'); q.onsuccess = () => r(q.result); }); const k = await new Promise(r => { const q = d.transaction('kv').objectStore('kv').getAllKeys(); q.onsuccess = () => r(q.result); }); return k.length === 0 && __meet.OUT().length === 0; }), [lo, await A.evaluate(() => [__meet.A.uid, __meet.S.sheet])]);

console.log('⑧ 명단이 없는 계정에는 없음');
await put('rota/' + UID, { x: 1 }); const D = await page('D', '/meet/'); await D.waitForSelector('#gem'); await D.fill('#gem', EM); await D.fill('#gpw', PW); await D.click('#gform button[type=submit]'); await until(() => D.evaluate(() => __meet.A.st === 'ok' && __meet.S.meetings.length)); await sleep(800); ok('단추도 듣기도 없음', await D.evaluate(() => { __meet.openMeeting('msend001'); __meet.S.mode.msend001 = 'after'; __meet.render(); return !document.querySelector('.sendb,.sdt,[data-act="toSend"]') && !__meet.A.sdOn; }));
ok('화면 오류 없음', !errs.length, errs.join(' / '));
console.log(`결과: 통과 ${n - bad} / 실패 ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
