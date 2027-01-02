const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { makeScorer } = require('./_load');
const sc = makeScorer();
const dir = path.join(__dirname, '..', 'gcal-functions', 'src');
const source = fs.readFileSync(path.join(dir, 'note-send.js'), 'utf8');
const index = fs.readFileSync(path.join(dir, 'index.js'), 'utf8');
const stamp = Symbol('server timestamp');
const reads = [], writes = [];
let failWrite = false;
const modules = {
  'firebase-functions/v2/https': { onRequest(options, handler) {
    sc.eq('서울 리전 HTTPS와 브라우저 요청 허용', options, { region: 'asia-northeast3', cors: true });
    return handler;
  } },
  'firebase-admin/auth': { getAuth: () => ({ async verifyIdToken(token) {
    if (token === 'token-a') return { uid: 'uid-a' };
    if (token === 'token-b') return { uid: 'uid-b' };
    throw new Error('bad token');
  } }) },
  'firebase-admin/firestore': {
    getFirestore: () => ({ doc: ref => ({
      async get() { reads.push(ref); return { exists: ref === 'plaud/uid-a' }; },
      async set(data) {
        if (failWrite) throw new Error('private diagnostic');
        writes.push([ref, data]);
      },
    }) }),
    FieldValue: { serverTimestamp: () => stamp },
  },
};
const server = {};
const warnings = [];
vm.runInNewContext(source, { exports: server, require: name => modules[name], Buffer, console: { warn: msg => warnings.push(msg) } });
sc.eq('gcal 묶음에서 noteSend를 내보냄', index.includes('exports.noteSend = require("./note-send").noteSend;'), true);

async function call(body, authorization = 'Bearer token-a', method = 'POST') {
  const res = { code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; } };
  await server.noteSend({ method, body, headers: { authorization } }, res);
  return res;
}

(async () => {
  const id = 'kakao_0123456789abcdef';
  const j = JSON.stringify({ schema_version: 1, source: 'plaudhub', rec_id: id, title: '소풍', md: '## 준비' });
  const draft = { id, j };
  sc.eq('GET 제한과 누락·잘못된 인증 토큰 차단',
    [(await call(draft, '', 'GET')).code, (await call(draft, '')).code, (await call(draft, 'Bearer bad')).code, reads, writes],
    [405, 401, 401, [], []]);
  sc.eq('PlaudHub 없는 계정은 요청에 다른 UID를 넣어도 거절',
    [(await call({ ...draft, uid: 'uid-a' }, 'Bearer token-b')).code, reads, writes],
    [403, ['plaud/uid-b'], []]);
  const badIds = [null, '', 'a'.repeat(129), 'a/b', 'a\n', '..', '__reserved__'];
  const badJson = [null, {}, '', '{', 'null', '{"md":1}', '{"md":" "}', '{"md":"글","title":{}}',
    JSON.stringify({ md: '가'.repeat(300000) })];
  for (const body of [undefined, ...badIds.map(id => ({ id, j })), ...badJson.map(j => ({ id, j }))]) {
    sc.eq('잘못된 초안 거절', (await call(body)).code, 400);
  }
  sc.eq('거절된 요청은 받은함에 쓰지 않음', writes.length, 0);
  const sent = await call({ ...draft, uid: 'uid-b', v: 'other', at: 0 });
  sc.eq('토큰의 계정으로, 서버가 정한 형식과 시각으로만 저장',
    [sent.code, sent.body, writes.map(([ref, data]) => [ref, data.v, data.j, data.at === stamp, Object.keys(data)])],
    [200, { ok: true, boxes: 1 }, [['notein/uid-a/in/' + id, 'hb-note.v1', j, true, ['v', 'j', 'at']]]]);
  const edited = JSON.stringify({ title: '다시 보낸 소풍', md: '## 새 준비' });
  await call({ id, j: edited });
  sc.eq('같은 ID를 다시 보내면 같은 문서에 고친 초안을 씀', [writes[1][0], writes[1][1].j], [writes[0][0], edited]);
  const boundaryId = 'a'.repeat(128);
  const prefix = '{"md":"', suffix = '"}';
  const boundaryJson = prefix + 'a'.repeat(900000 - prefix.length - suffix.length) + suffix;
  sc.eq('ID 128자와 초안 900000바이트 경계 허용',
    [(await call({ id: boundaryId, j: boundaryJson })).code, writes[2][0]], [200, 'notein/uid-a/in/' + boundaryId]);
  failWrite = true;
  const failed = await call(draft);
  sc.eq('저장 실패를 알리고 내부 오류나 초안을 로그에 남기지 않음',
    [failed.code, failed.body.error, warnings, writes.length],
    [500, '노트앱 받는함에 저장하지 못했습니다', ['noteSend request failed'], 3]);
  sc.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
