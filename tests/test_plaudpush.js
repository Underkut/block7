// 심방 녹음(plaudhub) 단계 알림 (1206-2, HB 2026-12-06) — 서버 wallet-functions/src/plaudpush-core.js · plaudpush.js · 계기판 core(pushFrag · pushEv) · 워커 plaudhub/sw.js · 도우미 helper.mjs
// 이름은 모두 지어낸 것 (공개 저장소)
//
// 지키는 것:
//   ① 서버는 아는 갈래 · 바른 녹음 번호만 받고 글 길이를 자른다 · 끈 갈래는 보내지 않는다
//   ② 알림에 싣는 것은 갈래 · 갈래 글 · 앞 글자 셋 · 녹음 번호뿐 — 데이터만(워커가 띄움) · 서버는 녹음 칸 · 전사 · 초안을 읽지 않는다 · 1분 틱 · 트리거 없음
//   ③ 갈래 열쇠 = 계기판 core 의 PUSH_KINDS (HB 답 '(나) 전부' — 받기 · 전사 · 초안 · 대기함 보냄 여덟 갈래)
//   ④ 앞 글자 셋 — 제목에서 날짜 · 시각 · 'MM-DD' 를 떼고 세 글자 + '..'(HB 12/6) · 셋 이하는 그대로 · 시각뿐이면 녹음 시각
//   ⑤ 워커 — 같은 갈래는 한 알림에 'n건' · 같은 녹음은 두 번 안 셈 · 새것부터 · 넷 넘으면 '외 n건' · 12시간 지난 것 · 시험 알림은 안 셈 ·
//      그 녹음 하나만 든 앞 단계 알림은 닫음 · 못 읽은 푸시도 한 줄은 띄움(아이폰)
//   ⑥ 도우미 — 단계를 바꾼 자리마다 한 건(받기 시작 · 전사 시작 · 전사 끝 · 실패 · 초안 시작 · 완성 · 실패) · HB 가 뺀 것은 안 알림 · 기록에 제목 없음
//   ⑦ 계기판 — [승인] 뒤 대기함 보냄 · 아이폰은 누른 자리에서 허락 묻기 · 메뉴 '알림' · 보안 규칙(plaud)은 그대로
//   ⑧ (1212) 새 녹음 — 계정에 처음 쓴 줄 · 하루 안 · 첫 목록 · 한꺼번에 많이는 안 보냄 · 키워드면 전사 대기도(차례대로) · 계기판에서 고르면 전사 대기
const fs = require('fs'), path = require('path'), vm = require('vm');
const { makeScorer } = require('./_load');
const sc = makeScorer();
const ROOT = path.join(__dirname, '..');
const R = n => fs.readFileSync(path.join(ROOT, n), 'utf8');
const C = require(path.join(ROOT, 'wallet-functions', 'src', 'plaudpush-core.js'));
const SRV = R('wallet-functions/src/plaudpush.js'), SRV_CODE = SRV.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''), IDX = R('wallet-functions/src/index.js'), HTML = R('plaudhub/index.html'), HELPER = R('plaudhub/helper.mjs'), SW = R('plaudhub/sw.js');
const RULES = R('docs/plaudhub/firestore-rules.md');
const J = v => JSON.parse(JSON.stringify(v));
const ID = c => 'f_' + String(c).repeat(32).slice(0, 32);

// 계기판 core
const m = HTML.match(/<script id="plaudhub-core">([\s\S]*?)<\/script>/);
const ctx = { console, Math, JSON, Number, Object, Set, Map, Array, String, Date, RegExp, Promise, Error, crypto: globalThis.crypto, TextEncoder, TextDecoder, btoa, atob };
vm.createContext(ctx); vm.runInContext(m[1] + '\n;this.__PH = PH;', ctx);
const A = ctx.__PH;

console.log('\n① 서버가 받는 것');
sc.eq('① 바른 한 건', J(C.evOf({ k: 'done', t: '전사가 끝났어요', f: '홍길동..', id: ID('a') })), { k: 'done', t: '전사가 끝났어요', f: '홍길동..', id: ID('a') });
sc.eq('① 모르는 갈래 · 이상한 번호 · 빈 글 · 빈 몸은 받지 않음',
  [C.evOf({ k: 'hack', t: 'x', id: ID('a') }), C.evOf({ k: 'done', t: 'x', id: '../../x' }), C.evOf({ k: 'done', t: '', id: ID('a') }), C.evOf(null), C.evOf({ k: 'test', t: '시험', id: ID('a') })], [null, null, null, null, null]);
const long = C.evOf({ k: 'get', t: '가'.repeat(100), f: '나'.repeat(100) + '\n\u0001', id: ID('b'), n: '김하늘 집사 심방 전체 제목', text: '전사 글' });
sc.eq('① 글 길이 자름(갈래 글 40 · 앞 글자 12) · 다른 칸은 버림', [long.t.length, long.f.length, Object.keys(long).sort().join(',')], [C.T_MAX, C.F_MAX, 'f,id,k,t']);
sc.eq('① 끈 갈래 — 아는 열쇠 · true 만', J(C.offOf({ get: true, stt: 'yes', hack: true, done: false })), { get: true });
sc.eq('① 끈 갈래는 보내지 않음 · 나머지는 보냄', [C.wants({ off: { get: true } }, { k: 'get' }), C.wants({ off: { get: true } }, { k: 'done' }), C.wants({}, { k: 'sent' }), C.wants({}, null)], [false, true, true, false]);

console.log('\n② 싣는 것 · 읽는 것');
const msg = C.fcmOf(['T1', 'T2'], C.evOf({ k: 'drok', t: '초안이 나왔어요', f: '박소망..', id: ID('c') }));
sc.eq('② 데이터만(워커가 띄움) · 갈래 · 글 · 앞 글자 · 번호 · 주소', [J(msg.tokens), 'notification' in msg, J(msg.data)],
  [['T1', 'T2'], false, { type: 'plaud', k: 'drok', t: '초안이 나왔어요', f: '박소망..', id: ID('c'), url: 'https://block7.my/plaudhub/' }]);
sc.eq('② 급함 · 하루 보관', J(msg.webpush.headers), { Urgency: 'high', TTL: '86400' });
sc.eq('② 서버는 plaudpush/{uid} 한 장만 — 녹음 칸 · 일감 · 전사 · 초안 · 시트를 읽지 않음',
  [/doc\(`plaudpush\/\$\{uid\}`\)/.test(SRV), /plaud\/|collection\(|fetch\(|getAll\(/.test(SRV_CODE.replace(/plaudpush/g, ''))], [true, false]);
sc.eq('② 1분 틱 · 트리거 없음 — HTTP 하나', [/onSchedule|onDocument|Due = /.test(SRV), /exports\.plaudpush = require\("\.\/plaudpush"\)\.plaudpush;/.test(IDX), /plaudpush/.test(R('wallet-functions/src/study.js'))], [false, true, false]);
sc.eq('② 로그인 확인 · 끝 자리 여섯(/ev · /on · /off · /status · /set · /test) · 죽은 등록 걷어냄',
  [/verifyIdToken/.test(SRV), ['/ev', '/on', '/off', '/status', '/set', '/test'].every(p => SRV.includes('p.endsWith("' + p + '")')), /registration-token-not-registered/.test(SRV)], [true, true, true]);
sc.eq('② 마지막 기기를 꺼도 끈 갈래 설정은 남김 · 끈 갈래 저장은 그 칸만', [/update\(\{ tokens: FieldValue\.delete\(\) \}\)/.test(SRV), /mergeFields: \["off"\]/.test(SRV)], [true, true]);
sc.eq('② plaudpush 칸은 보안 규칙에 없음(서버만) — plaud 규칙은 그대로', [/plaudpush/.test(RULES)], [false]);

console.log('\n③ 갈래 = 계기판 core');
sc.eq('③ 갈래 열쇠가 같음', A.PUSH_KINDS.map(p => p.k), C.KINDS);
sc.eq('③ 열 갈래 — HB 1212 단계 이름(새 녹음 · 전사 대기 · 전사 중 · 전사 완료 · 초안 완료 · 보냄 완료) + whisper · 초안 시작 · 실패 둘', A.PUSH_KINDS.map(p => p.label), ['새 녹음', '전사 대기', '전사 중', 'whisper 전사', '전사 완료', '전사 실패', '초안 시작', '초안 완료', '초안 실패', '보냄 완료']);
sc.eq('③ 전사 끝 글(HB 예시) · 갈래 글은 서버 길이 안', [A.PUSH_KINDS.find(p => p.k === 'done').t, A.PUSH_KINDS.every(p => p.t.length <= C.T_MAX && p.t.trim() === p.t)], ['전사가 끝났어요', true]);
sc.eq('③ 주소 = 서버 함수 이름', [A.PUSH_URL, C.APP_URL], ['https://asia-northeast3-block7-8f24e.cloudfunctions.net/plaudpush', 'https://block7.my/plaudhub/']);

console.log('\n④ 앞 글자 셋');
const t0 = Date.UTC(2026, 10, 22, 6, 5);   // 한국 15:05
sc.eq('④ 날짜 · 시각을 떼고 세 글자 + ..', [A.pushFrag({ n: '2026-11-22 15:05:00 홍길동 집사 심방', t: t0 }), A.pushFrag({ n: '11-13 김가온 성도 통화', t: t0 }), A.pushFrag({ n: '박소망 성도 전화심방', t: t0 })], ['홍길동..', '김가온..', '박소망..']);
sc.eq('④ 셋 이하는 그대로 · 셋째가 빈칸이면 빈칸을 뗌 · 빈칸 여럿은 하나로', [A.pushFrag({ n: '2026-11-22 15:05:00 심방', t: t0 }), A.pushFrag({ n: '이나래', t: t0 }), A.pushFrag({ n: '홍길 심방', t: t0 }), A.pushFrag({ n: '가  나다라', t: t0 })], ['심방', '이나래', '홍길..', '가 나..']);
sc.eq('④ 제목이 시각뿐 · 없으면 녹음 시각(한국)', [A.pushFrag({ n: '2026-11-22 15:05:00', t: t0 }), A.pushFrag({ n: '', t: t0 }), A.pushFrag(null)], ['15:05', '15:05', '']);
sc.eq('④ 서버 길이 안(앞 글자 12)', A.pushFrag({ n: '아주아주긴제목입니다', t: t0 }).length <= C.F_MAX, true);
sc.eq('④ 보낼 한 건 — 갈래 · 글 · 앞 글자 · 번호만(전체 제목 없음)', J(A.pushEv('done', ID('a'), { n: '2026-11-22 15:05:00 홍길동 집사 심방', t: t0 })), { k: 'done', t: '전사가 끝났어요', f: '홍길동..', id: ID('a') });
sc.eq('④ 모르는 갈래 · 이상한 번호는 안 보냄 · 서버도 받음', [A.pushEv('nope', ID('a'), {}), A.pushEv('done', 'x', {}), !!C.evOf(A.pushEv('sent', ID('d'), { n: '가나다라' }))], [null, null, true]);
sc.eq('④ 끈 갈래 다듬기 = 서버와 같음', J(A.pushOffOf({ get: true, stt: 'yes', hack: true })), J(C.offOf({ get: true, stt: 'yes', hack: true })));

console.log('\n⑤ 워커');
const shown = [], closed = [], L = {};
let live = [];
const reg = {
  showNotification: (title, o) => { shown.push({ title, body: o.body, tag: o.tag }); live = live.filter(n => n.tag !== o.tag); live.push({ tag: o.tag, data: o.data, close() { closed.push(o.tag); live = live.filter(x => x !== this); } }); return Promise.resolve(); },
  getNotifications: () => Promise.resolve(live.slice()),
};
const swCtx = { self: { addEventListener: (k, f) => { L[k] = f; }, registration: reg, clients: {}, skipWaiting() { } }, caches: {}, location: { origin: 'https://block7.my' }, URL, Date, JSON, Array, String, Promise, console };
vm.createContext(swCtx); vm.runInContext(SW + '\n;this.__W = { phData, phMerge, phStale, PH_KEEP_MS, PH_SHOW };', swCtx);
const W = swCtx.__W, now = Date.UTC(2026, 11, 6, 3, 0);
const ev = (k, c, f) => ({ k, t: (A.PUSH_KINDS.find(p => p.k === k) || { t: '시험' }).t, f, id: c ? ID(c) : '' });
let x = W.phMerge(null, ev('done', 'a', '홍길동..'), now);
sc.eq('⑤ 처음 = 1건 · 앞 글자', [x.tag, x.title, x.body], ['ph-done', '전사가 끝났어요 · 1건', '홍길동..']);
x = W.phMerge(x.data, ev('done', 'b', '김가온..'), now + 60e3);
sc.eq('⑤ 같은 갈래에 더함 · 새것부터', [x.title, x.body], ['전사가 끝났어요 · 2건', '김가온.., 홍길동..']);
sc.eq('⑤ 같은 녹음은 두 번 안 셈', W.phMerge(x.data, ev('done', 'a', '홍길동..'), now + 2 * 60e3).title, '전사가 끝났어요 · 2건');
sc.eq('⑤ 다른 갈래 · 12시간 지난 것은 새로 1건', [W.phMerge(x.data, ev('fail', 'c', '이나래..'), now).title, W.phMerge(x.data, ev('done', 'c', '이나래'), x.data.at + W.PH_KEEP_MS + 1).title], ['전사하지 못했어요 · 1건', '전사가 끝났어요 · 1건']);
let y = null; 'abcdef'.split('').forEach((c, i) => { y = W.phMerge(y && y.data, ev('get', c, '성도' + i), now + i); });
sc.eq('⑤ 넷 넘으면 \'외 n건\'', [y.title, y.body], ['전사를 시작했어요 · 6건', '성도5, 성도4, 성도3, 성도2 외 2건']);
sc.eq('⑤ 앞 글자가 빈 것은 몸 글에서 빼되 건수는 셈', [W.phMerge(null, ev('done', 'z', ''), now).title, W.phMerge(null, ev('done', 'z', ''), now).body], ['전사가 끝났어요 · 1건', '']);
sc.eq('⑤ 시험 알림은 세지 않음', [W.phMerge(null, { k: 'test', t: '심방 녹음 시험 알림이에요', f: '', id: '' }, now).title], ['심방 녹음 시험 알림이에요']);
sc.eq('⑤ 그 녹음 하나만 든 앞 단계 → 닫음 · 여럿 든 것 · 다른 녹음 · 같은 갈래는 그대로',
  [W.phStale(W.phMerge(null, ev('get', 'a', 'x'), now).data, ev('stt', 'a', 'x')), W.phStale(y.data, ev('stt', 'a', 'x')), W.phStale(W.phMerge(null, ev('get', 'b', 'x'), now).data, ev('stt', 'a', 'x')), W.phStale(W.phMerge(null, ev('get', 'a', 'x'), now).data, ev('get', 'a', 'x'))], [true, false, false, false]);
sc.eq('⑤ 서버 꼴 읽기 — 우리 것만', [J(W.phData({ data: C.fcmOf(['T'], C.evOf(ev('sent', 'a', '홍길동..'))).data })), W.phData({ data: { type: 'care', t: 'x' } }), W.phData(null)],
  [{ k: 'sent', t: '심방 노트 대기함에 보냈어요', f: '홍길동..', id: ID('a') }, null, null]);
(async () => {
  const push = async (d) => { let p; L.push({ data: { json: () => d }, waitUntil: q => { p = q; } }); await p; };
  const fcm = (k, c, f) => ({ data: C.fcmOf(['T'], C.evOf(ev(k, c, f))).data, from: '517626689480' });
  await push(fcm('get', 'a', '홍길동..'));
  await push(fcm('stt', 'a', '홍길동..'));
  await push(fcm('get', 'b', '김가온..'));
  await push(fcm('done', 'a', '홍길동..'));
  sc.eq('⑤ 실제 흐름 — 한 녹음이 지나면 앞 단계 알림은 닫히고 마지막 단계만', [J(shown.map(s => s.title)), J(closed), J(live.map(n => n.tag).sort())],
    [['전사를 시작했어요 · 1건', 'whisper 로 전사하고 있어요 · 1건', '전사를 시작했어요 · 1건', '전사가 끝났어요 · 1건'], ['ph-get', 'ph-stt'], ['ph-done', 'ph-get']]);
  await push(fcm('done', 'b', '김가온..'));
  sc.eq('⑤ 실제 흐름 — 다른 녹음이 끝나면 2건으로 모임', [shown[shown.length - 1].title, shown[shown.length - 1].body, J(live.map(n => n.tag))], ['전사가 끝났어요 · 2건', '김가온.., 홍길동..', ['ph-done']]);
  await push({ notification: { title: '남의 것' } });
  sc.eq('⑤ 못 읽은 푸시도 한 줄은 띄움(아이폰은 안 띄우면 등록이 끊김)', shown[shown.length - 1].title, '심방 녹음');
  let bad; L.push({ data: { json: () => { throw new Error('x'); } }, waitUntil: q => { bad = q; } }); await bad;
  sc.eq('⑤ 깨진 푸시도', shown[shown.length - 1].title, '심방 녹음');
  sc.eq('⑤ 누르면 계기판으로 · 데이터만 띄우는 처리기(파이어베이스 SDK 를 워커에 안 들임)', [/openWindow\(PH_APP\)/.test(SW), /importScripts/.test(SW)], [true, false]);

  console.log('\n⑥ 도우미');
  const ps = HELPER.match(/function pushSend\(k, id, rec\) \{[\s\S]*?\n\}\n/)[0];
  sc.eq('⑥ 보낼 것은 core pushEv 한 곳 · 기다리지 않음 · 기록에 제목 없음 · 시험은 환경 변수(off)',
    [/PH\.pushEv\(k, id, rec \|\| \(st\.recs && st\.recs\[id\]\)\)/.test(ps), /\}\)\.catch\(\(\) => \{ \}\);/.test(ps), /log\('알림 못 보냄', k, r\.status\)/.test(ps) && !/\.n\b|ev\.f/.test(ps.replace(/JSON\.stringify\(ev\)/, '')), /url === 'off'/.test(ps)], [true, true, true, true]);
  const calls = (HELPER.match(/pushSend\('([a-z]+)'/g) || []).map(s => s.slice(10, -1));
  sc.eq('⑥ 단계마다 한 자리 — 받기 시작 · 전사 시작 · 끝 · 실패 · 초안 시작 · 완성 · 실패 (대기함 보냄은 계기판)', calls.sort(), ['done', 'drfail', 'drok', 'drun', 'fail', 'get', 'new', 'stt', 'wait']);
  sc.eq('⑥ 자리 — 맡은 뒤 · whisper 단계로 · 끝 표시 뒤 · 초안을 잡은 뒤 · 초안을 적은 뒤',
    [/log\('맡음'[^\n]*\n    pushSend\('get', id, rec\);/.test(HELPER), /await setStep\(J, 'stt'\); pushSend\('stt', J\.id, rec\);/.test(HELPER), /PH\.finish\(jobIO, J\.id, st\.mac, true, '', \{ src, odd, dr \}\)[^\n]*\n    pushSend\('done', J\.id, rec\);/.test(HELPER),
      /st\.drafting = id;[^\n]*pushSend\('drun', id\);/.test(HELPER) && HELPER.indexOf("pushSend('drun'") > HELPER.indexOf('if (!took.ok) return;'), /if \(!w\.ok\) \{[^\n]*return; \}[\s\S]{0,200}pushSend\('drok', id, rec\);/.test(HELPER)], [true, true, true, true, true]);
  sc.eq('⑥ 실패 — HB 가 뺐거나 비운 것 · 맡김을 잃은 것은 안 알림', [/if \(!J\.stop\) pushSend\('fail', J\.id, rec\);/.test(HELPER), HELPER.indexOf("if (J.stop === 'lost') { log(") < HELPER.indexOf("pushSend('fail'")], [true, true]);
  sc.eq('⑥ 이미 드라이브에 있음(다른 Mac 이 함)은 안 알림', /const doneAlready = async loc => \{[^\n]*\};/.test(HELPER) && !/const doneAlready[^\n]*pushSend/.test(HELPER), true);
  sc.eq('⑥ 도우미 판 = 계기판이 아는 최신', HELPER.match(/HELPER_VERSION = '([^']+)'/)[1], A.HELPER_LATEST);
  for (const f of ['tests/rules/plaud.e2e.mjs', 'tests/rules/plaud.cost.mjs']) if (fs.existsSync(path.join(ROOT, f))) sc.eq('⑥ 시험 도우미는 진짜 알림 서버로 안 보냄 — ' + path.basename(f), /PLAUDHUB_PUSH_URL/.test(R(f)), true);

  console.log('\n⑦ 계기판');
  sc.eq('⑦ [승인] 뒤 대기함 보냄', /set\(jobAt\(\{ dr: 'sent' \}\), \{ merge: true \}\);\n    pushSend\('sent', id\);/.test(HTML), true);
  const on = HTML.match(/async function pushOn\(\) \{[\s\S]*?\n\}\n/)[0];
  sc.eq('⑦ 아이폰 — 허락 묻기가 첫 기다림 · 워커는 /plaudhub/sw.js · 등록은 서버에', [on.indexOf('await') === on.indexOf('await Notification.requestPermission()'), /serviceWorker\.register\('sw\.js'\)/.test(on), /pushFn\('\/on'/.test(on)], [true, true, true]);
  sc.eq('⑦ 메뉴 \'알림\' · 누름 넷', [/\+ pushMenuHtml\(\)/.test(HTML), ['pushon', 'pushoff', 'pushtest', 'pushkind'].every(k => HTML.includes("case '" + k + "'"))], [true, true]);
  sc.eq('⑦ 계기판도 core pushEv 로만 · 미리보기에서는 안 보냄', /function pushSend\(k, id\) \{ const ev = pushEv\(k, id, S\.recs\[id\]\); if \(!ev \|\| DEMO \|\| !FB\.user\) return;/.test(HTML), true);

  console.log('\n⑧ (1212) 새 녹음 · 전사 대기');
  const NOW = Date.UTC(2026, 11, 12, 3, 0), H = 3600e3, row = (c, n, h) => ({ id: ID(c), v: { n, t: NOW - h * H, c: NOW - h * H, d: 60, p: false } });
  const old1 = { [ID('o')]: { id: ID('o'), n: '옛 녹음', c: NOW - 50 * H } }, st1 = { kw: ['심방'], kwt: [] };
  sc.eq('⑧ 계정에 처음 쓴 줄 · 하루 안만 · 키워드에 걸리면 전사 대기도', A.newPushes(old1, [row('a', '2026-12-12 11:00:00 가온 심방', 1), row('b', '2026-12-12 10:00:00 회의', 2), row('c', '오래된 것', 30), Object.assign(row('o', '옛 녹음 고친 제목', 1))], st1, NOW).map(x => J(x)),
    [{ id: ID('a'), wait: true }, { id: ID('b'), wait: false }]);
  sc.eq('⑧ 첫 목록(계정에 줄 없음 — 처음 설치) · 한꺼번에 여섯 이상은 안 보냄', [A.newPushes({}, [row('a', 'x', 1)], st1, NOW).length, A.newPushes(old1, 'abcdef'.split('').map(c => row(c, 'x', 1)), st1, NOW).length, A.newPushes(old1, 'abcde'.split('').map(c => row(c, 'x', 1)), st1, NOW).length], [0, 0, 5]);
  const rl = /async function refreshList\(settings\) \{[\s\S]*?\n\}\n/.exec(HELPER)[0];
  sc.eq('⑧ 도우미 — 녹음 줄을 쓴 뒤에 · core newPushes 로만 · 새 녹음 다음에 전사 대기 · 녹음별 줄(차례)', [/PH\.newPushes\(old, plan\.put, s, serverNow\(\)\)/.test(rl), rl.indexOf('await commit(') < rl.indexOf('PH.newPushes'), /pushSend\('new', x\.id[^;]*; if \(x\.wait\) pushSend\('wait'/.test(rl), /PH\.chainBy\(pushQ, id, async \(\) => \{/.test(ps)], [true, true, true, true]);
  sc.eq('⑧ 계기판 — [전사까지] · [초안까지] 로 고르면 전사 대기', /for \(const id of ids\) pushSend\('wait', id\); \}/.test(HTML), true);
  sc.done();
})().catch(e => { console.error(e); process.exit(1); });
