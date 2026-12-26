// 성도 화면으로 보기 + 빈 기기 로그인(1226-1) — 실제 앱 화면 + 에뮬레이터. 지어낸 이름 · 이메일만. rota.e2e.mjs 와 같은 준비, 이 두 가지만 1분 안에.
// 돌리는 법: tests/rules/README.md
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { createRequire } from 'module';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch (_) { pw = req('/opt/node-tools/node_modules/playwright'); } const { chromium } = pw;
import fs from 'fs'; import path from 'path';
const ROOT = 'http://localhost:8765/rotation/', NM = path.resolve('node_modules/firebase');
const env = await initializeTestEnvironment({ projectId: 'demo-rota', firestore: { rules: fs.readFileSync('rota.rules', 'utf8'), host: '127.0.0.1', port: 8089 } });
const admin = async (fn) => { let out; await env.withSecurityRulesDisabled(async c => { out = await fn(c.firestore()); }); return out; };
const getDoc = (p) => admin(async db => { const d = await db.doc(p).get(); return d.exists ? d.data() : null; });
let n = 0, bad = 0; const ok = (name, got, want) => { n++; const g = JSON.stringify(got), w = JSON.stringify(want); if (g === w) console.log('  ✓', name); else { bad++; console.log('  ✗', name, '\n    결과:', g, '\n    기대:', w); } };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 8000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = await fn(); if (v) return v; } catch (_) { } await sleep(150); } return null; }
// HB 계정 (이메일 · 비밀번호)
const su = await (await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'hb@example.com', password: 'pw123456', returnSecureToken: true }) })).json();
const HB = su.localId;
const T = 1000;
const book = { v: 'x', at: T, people: [{ id: 'pa', name: '가나다', roles: ['preach', 'offer'], email: 'ga@example.com', at: T, by: 'hb' }, { id: 'pb', name: '라마바', roles: ['offer'], at: T, by: 'hb' }],
  slots: [{ id: '2026-11-22|sun1|offer', who: ['pb'], at: T, by: 'hb' }], visits: [{ id: 'v|2026-11-22', who: ['pa'], days: '토일', sunLead: 'staff', ll: true, at: T, by: 'hb', note: '처음 메모' }, { id: 'v|2026-11-29', who: ['pb'], days: '토일', at: T, by: 'hb' }], marks: [], opts: [] };
await admin(db => db.doc('rota/' + HB).set({ b8: book,   /* 옛 칸(R11 모양: sunLead · ll)에 둔 자료 — 앱이 b14 · lead 로 옮긴다 */ v: 'seed', at: T }));
// 8765 에 띄운 서버가 없으면 저장소 파일을 그대로 내준다(1207-R R6b — 서버 없이도 돈다).
//   그때 브라우저는 그 쪽을 '바깥 주소' 로 보고 127.0.0.1(에뮬레이터)로 가는 요청을 막으므로 그 막음만 끈다
const DISK = await fetch(ROOT).then(() => false, () => true), REPO = path.resolve('../..');
const browser = await chromium.launch(DISK ? { args: ['--disable-features=BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights,PrivateNetworkAccessRespectPreflightResults,LocalNetworkAccessChecks'] } : {});
async function device(label, q = '') {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => { const f = r.request().url().split('/').pop(); r.fulfill({ path: path.join(NM, f), contentType: 'text/javascript' }); });
  // Monday 서버 함수(C4b 시험) — 지어낸 광고: 영상 하나 · 구두 하나
  await ctx.route('https://asia-northeast3-block7-8f24e.cloudfunctions.net/**', r => { const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'POST, OPTIONS' };
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h });
    const sun = (JSON.parse(r.request().postData() || '{}').sun) || '';
    r.fulfill({ status: 200, headers: h, contentType: 'application/json', body: JSON.stringify({ sun, busan: { found: true, group: 'x', spoken: [{ n: 1, title: '새벽 기도회' }], video: [], check: [] }, video: [{ title: '가을 음악회 안내', rep: false, notes: [] }] }) }); });
  if (DISK) await ctx.route('http://localhost:8765/**', r => { const u = new URL(r.request().url()); const f = path.join(REPO, decodeURIComponent(u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname));
    return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
  await ctx.route('https://fonts.googleapis.com/**', r => r.abort()); await ctx.route('https://fonts.gstatic.com/**', r => r.abort());
  await ctx.addInitScript(() => { let fb; Object.defineProperty(window, 'firebase', { configurable: true, get() { return fb; }, set(v) { fb = v;
    if (v && v.initializeApp && !v.__emu) { v.__emu = 1; const orig = v.initializeApp.bind(v);
      v.initializeApp = (cfg, name) => { const app = orig(Object.assign({}, cfg, { projectId: 'demo-rota' }), name); app.auth().useEmulator('http://127.0.0.1:9099', { disableWarnings: true }); app.firestore().useEmulator('127.0.0.1', 8089); return app; }; } } }); });
  const pg = await ctx.newPage(); pg.errs = []; pg.on('pageerror', e => pg.errs.push(label + ': ' + e.message));
  pg.toasts = []; await pg.exposeFunction('__toast', (m) => pg.toasts.push(m));
  await pg.goto(ROOT + q); await pg.waitForTimeout(400);
  await pg.evaluate(() => { const o = toast; window.toast = (m) => { window.__toast(String(m)); return o(m); }; });
  return pg;
}
const google = (pg, sub, email) => pg.evaluate(async ([sub, email]) => { await fbInit(); await FB.auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(JSON.stringify({ sub, email, email_verified: true }))); }, [sub, email]);
// HB 는 로그인 문(S3)의 '관리자 로그인' 으로 — 이메일 칸이 그 자리에서 펼쳐진다
async function hbLogin(pg) {
  await until(() => pg.evaluate(() => !!document.querySelector('#gate [data-act="gtadmin"]')));
  await pg.click('#gate [data-act="gtadmin"]'); await sleep(450);
  await pg.fill('#gt-em', 'hb@example.com'); await pg.fill('#gt-pw', 'pw123456'); await pg.click('#gate form[data-gform="admin"] button[type="submit"]');
}
const state = (pg) => pg.evaluate(() => ({ role: FB.role, synced: FB.synced, tabs: TABS.map(t => t.id), people: live(S.book.people).length, err: FB.err }));


const peopleN = async () => { const d = await getDoc('rota/' + HB); return ['b8', 'b18'].map(k => d[k] && d[k].people ? d[k].people.length : -1); };
console.log('① 빈 기기 로그인 — 책을 받기 전에 다른 것이 먼저 써져도 계정 책이 줄지 않는다');
const hb = await device('HB');
// 가장 나쁜 때를 흉내: 로그인하자마자 · 책이 오기 전에 — 취향 칸(ui)을 쓰고 · 빈 책 올리기도 부른다
await hb.evaluate(() => { const o = startOwner; window.startOwner = (u) => { FB.role = 'owner'; FB.db.collection('rota').doc(u.uid).set({ ui: UI_OF() }, { mergeFields: ['ui'] }); o(u); cloudSave(); }; });
await hbLogin(hb);
await until(() => hb.evaluate(() => FB.role === 'owner' && FB.synced)); await sleep(700);
ok('① 계정 책 그대로(b8 → b18 두 분) · 화면에도 두 분', [await peopleN(), (await state(hb)).people], [[-1, 2], 2]);

console.log('② 성도 화면으로 보기');
const ym = await hb.evaluate(() => todayYmd().slice(0, 7)), nx = await hb.evaluate(y => addMonths(y, 1), ym), day = await hb.evaluate(() => todayYmd());
const cell = (d, role, pl, w) => ({ [d + '|1|' + role + '|' + pl]: { id: d + '|1|' + role + '|' + pl, date: d, svc: '1', role, pl, w, at: 5, by: 'hb' } });
await admin(async db => {
  await db.doc('rota/' + HB + '/sv/people').set({ people: { pz1: { name: '하늘빛', pools: ['1|of'], at: 1 }, pz2: { name: '새벽별', pools: ['1|gd'], at: 1 } } });
  await db.doc('rota/' + HB + '/sv/cfg').set({ lead: '가나다 목사', times: { '1': '09:30' }, at: 1 });
  await db.doc('rota/' + HB + '/svm/' + ym).set({ ym, st: 'open', at: 5, cells: Object.assign(cell(day, 'of', '', [{ p: 'pz1', n: '하늘빛' }, { p: '', n: '바람결' }]), cell(day, 'gd', '1층', [{ p: 'pz2', n: '새벽별' }])) });
});
const sv = await device('성도', '?h=' + HB); await google(sv, 'sv-sub-1', 'sv@example.com'); await until(() => sv.evaluate(() => gateStage() === 'name'));
const SVU = await sv.evaluate(() => FB.user.uid);
await admin(db => db.doc('rota/' + HB + '/rjoin/' + SVU).set({ uid: SVU, email: 'sv@example.com', name: '하늘빛', st: 'ok', kind: 'sv', pid: 'pz1', camp: 'bd', part: [], at: 1, dat: 2, by: HB }));
await until(() => sv.evaluate(() => FB.role === 'serve' && !!document.querySelector('#panel .svcard')));
  // 성도 화면으로 보기(1226-1) — 실제 성도 기기와 같은 화면인가 · 초안은 가리고 까닭을 띠에 · 아무것도 안 씀
  {
    await admin(db => db.doc('rota/' + HB + '/svm/' + nx).set({ ym: nx, st: 'draft', at: 6, cells: { [nx + '-10|1|of|']: { id: nx + '-10|1|of|', date: nx + '-10', svc: '1', role: 'of', pl: '', w: [{ p: 'pz1', n: '하늘빛' }], at: 6, by: 'hb' } } }));
    const snap = async () => JSON.stringify([await getDoc('rota/' + HB), await getDoc('rota/' + HB + '/sv/people'), await getDoc('rota/' + HB + '/sv/cfg'), await getDoc('rota/' + HB + '/svm/' + nx), await getDoc('rota/' + HB + '/rjoin/' + SVU)]);
    await hb.evaluate(() => { closePane(); SVV.at = {}; SVV.cfgAt = 0; JN.all = null; JN.people = null; }); await sleep(500); const w0 = await snap();
    await hb.evaluate(() => vaPick('bd'));
    ok('② 고르기 판: 명단의 두 분 · 승인된 분이 먼저 · 로그인함', await until(() => hb.evaluate(() => { const r = [...document.querySelectorAll('#valist .varow')]; return r.length >= 2 && JN.all ? [r[0].textContent.includes('하늘빛'), r[0].textContent.includes('로그인함'), r[1].textContent.includes('로그인함')] : null; })), [true, true, false]);
    await hb.click('#valist .varow'); await until(() => hb.evaluate((nx) => VA.on && nx in SVV.boards && !!document.querySelector('#panel .svcard'), nx));
    await sv.evaluate(() => { PREF.svv = 'me'; SVV.at = {}; S.svym = ''; S.svc = ''; render(); }); await sleep(700);
    const body = pg => pg.evaluate(() => $('#panel').innerText.replace(/\s+/g, ' '));
    ok('② 내 섬김 화면 글이 실제 성도 기기와 한 글자도 같다', await body(hb), await body(sv));
    ok('② 역할 · 탭 · 신청이 그 성도 · 다음 달 초안은 띠에 까닭 · 승인 전 글 없음', await hb.evaluate(() => [FB.role, TABS.map(t => t.id).join(), G.join.uid === '' , G.join.pid, /배치표는 초안이라/.test($('#vabar').innerText), /승인 전/.test($('#vabar').innerText)]), ['serve', 'today,serve', false, 'pz1', true, false]);
    await hb.evaluate((nx) => { PREF.svv = 'board'; PREF.svbm = 'svc'; S.svym = nx; S.svc = '1'; render(); }, nx);
    ok('② 초안 달은 성도처럼 빈 달', await hb.evaluate(() => !document.querySelector('#panel .svtbl')), true);
    await hb.evaluate(async () => { saveBook(); cloudSave(); await FB.db.collection('rota').doc(FB.team).set({ people: [] }, { merge: true }); }); await sleep(500);
    await hb.click('[data-act="vaoff"]'); await sleep(900);
    ok('② 나가기 → 관리자 그대로 · 계정 자료는 하나도 안 바뀜', [await hb.evaluate(() => [VA.on, FB.role, FB.team, G.join, live(S.book.people).length > 0, TABS.length]), (await snap()) === w0], [[false, 'owner', HB, null, true, 6], true]);
    await admin(db => db.doc('rota/' + HB + '/svm/' + nx).set({ ym: nx, st: 'draft', at: 5, cells: {} }));
    await hb.evaluate(() => { SVV.at = {}; PREF.tab = 'people'; renderShell(); jnOpen(); }); await sleep(400);
  }

ok('화면 오류 없음', [hb.errs, sv.errs], [[], []]);
await browser.close(); await env.cleanup(); console.log(`\n결과: 통과 ${n - bad} / 실패 ${bad}`); process.exit(bad ? 1 : 0);
