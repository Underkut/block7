// 섬김 로테이션 1207-3 — 부산 출석 시트 쓰기 서버(gcal-functions/src/attsheet-core.js · attsheet.js) — 지어낸 이름만 (공개 저장소)
//
// 지키는 것:
//   ① 칸은 머리 글자로 — 열 순서가 바뀌어도 · 끝 빈칸 · 같은 이름 칸 둘(첫 칸 + 알림) · 'main' = 특이 사항 앞 이름
//   ② 날짜 칸 — 날짜 값 · '12. 6' 글(해 = 타임스탬프에 가장 가까운 해) · 연말 넘김
//   ③ 더하기 계획 — 명단 밖 이름은 막음 · 새 칸은 주인만 · 맨 오른쪽 빈 칸 · 같은 분 두 번 ✗ · 상한
//   ④ 한 줄 꼴 = 폼과 같음 — 타임스탬프 값 · 날짜(앞 줄 꼴 따라) · 작성자 · 예배 이름 글자 · 인원(O 수) · O
//   ⑤ 서버: 로그인 · 주인 또는 팀(확인된 이메일)만 · 시트 id 는 계정 gs/src 에서 · 맨 아래 붙이고 최신이 위면 정렬 · 남의 줄은 안 건드림
//   ⑥ 되돌리기: 이 서버가 방금 더한 그 줄 하나만 · 다른 사람 ✗ · 찾는 줄이 둘이면 안 지움
//   ⑧ 특이 사항(1207-3 ⑨, HB 피드백 R 8) — 머리 글자 칸에만 · 칸이 없으면 안 적고 알림 · 읽을 때 줄마다 글 · 빈 글은 빈 칸
//   ⑨ 2-3-2 '작성했습니다'(1204 ⑤): 교역자가 적으면 그 자리에서 HB 기기로 한 통 · 같은 분 · 날 · 예배 6시간 안 다시 ✗ · HB 자신 ✗ · 알림 꺼짐 ✗ · 글에 성도 이름 ✗
//   ⑦ 서버가 부르는 것은 sheets 값 읽기 · batchUpdate(appendDimension · updateCells(머리줄) · appendCells · sortRange · deleteDimension(되돌리기)) 뿐
const fs = require('fs'), path = require('path'), vm = require('vm');
const { makeScorer } = require('./_load');
const sc = makeScorer();
const DIR = path.join(__dirname, '..', 'gcal-functions', 'src');
const C = require(path.join(DIR, 'attsheet-core.js'));
const SRV = fs.readFileSync(path.join(DIR, 'attsheet.js'), 'utf8'), RDS = fs.readFileSync(path.join(DIR, 'attread.js'), 'utf8');
const IDX = fs.readFileSync(path.join(DIR, 'index.js'), 'utf8');
const J = (v) => JSON.parse(JSON.stringify(v));

const HEAD = ['타임스탬프', '예배 날짜', '작성자', '예배 이름', '출석\n인원', '가온', '나래 ', '다솜', '특이 사항 (결석, 온라인 참석 등)', '라온', '나래', '마루'];

console.log('\n① 머리줄');
{
  const hi = C.headInfo(HEAD);
  sc.eq('① 칸 자리', hi.fix, { ts: 0, date: 1, who: 2, svc: 3, cnt: 4, note: 8 });
  sc.eq('① 처음 명단 = 특이 사항 앞(끝 빈칸 걷음)', hi.main, ['가온', '나래', '다솜']);
  sc.eq('① 같은 이름 칸 둘 = 첫 칸 + 알림', [hi.by.get('나래'), hi.dup], [6, ['나래']]);
  sc.eq('① 이름 칸', hi.people.map(p => p.n), ['가온', '나래', '다솜', '라온', '마루']);
  const moved = C.headInfo(['예배 이름', '가온', '타임스탬프', '다솜', '예배 날짜']);
  sc.eq('① 열 순서가 바뀌어도', [moved.ok, moved.fix.svc, moved.fix.ts, moved.fix.date, moved.people.map(p => p.j)], [true, 0, 2, 4, [1, 3]]);
  sc.eq('① 꼭 있어야 할 칸이 없으면 ok 아님', C.headInfo(['가온', '나래']).ok, false);
  sc.eq('① 예배 갈래', ['금요 예배', '주일 1부 대예배', '주일 2부 대예배', '라이프라인 예배', '특별예배', '수요 예배'].map(C.svcKey), ['F', '1', '2', 'L', 'X', null]);
}

console.log('\n② 날짜');
{
  const ts = C.serialOfKst(Date.parse('2026-12-07T05:00:00Z'));
  sc.eq('② 날짜 값', C.dateOf(C.serialOfYmd('2026-12-06'), ts), '2026-12-06');
  sc.eq('② 글 12. 6', C.dateOf('12. 6', ts), '2026-12-06');
  sc.eq('② 연초에 적은 지난 12월', C.dateOf('12. 28', C.serialOfKst(Date.parse('2027-01-03T03:00:00Z'))), '2026-12-28');
  sc.eq('② 모르는 글', [C.dateOf('어제', ts), C.dateOf('13. 40', ts)], ['', '']);
  sc.eq('② 폼 꼴', [C.mdOf('2026-12-06'), C.mdOf('2026-01-15')], ['12. 6', '1. 15']);
  sc.eq('② 한국 시각 값 — 2026-12-07 14:00 KST', C.ymdOfSerial(C.serialOfKst(Date.parse('2026-12-07T05:00:00Z'))), '2026-12-07');
  sc.eq('② 받는 날짜', [C.checkAdd({ d: '2026-12-06', k: '2' }, '2026-12-07'), C.checkAdd({ d: '2026-12-09', k: '2' }, '2026-12-07') !== '', C.checkAdd({ d: '2026-12-06', k: 'W' }, '2026-12-07') !== '', C.checkAdd({ d: '2026-02-30', k: '1' }, '2026-12-07') !== ''], ['', true, true, true]);
}

console.log('\n③ 더하기 계획');
{
  const hi = C.headInfo(HEAD);
  const p = C.planAdd(hi, ['가온', ' 다솜 ', '가온', '마루'], [], false);
  sc.eq('③ 아는 이름 → 칸 · 같은 분 두 번 ✗', [p.ok, p.cols, p.count], [true, [5, 7, 11], 3]);
  const m = C.planAdd(hi, ['가온', '바다'], ['바다'], false);
  sc.eq('③ 명단 밖 이름은 막음(주인이 아니면 새 칸 ✗)', [m.ok, m.why, m.miss], [false, 'miss', ['바다']]);
  const o = C.planAdd(hi, ['가온', '바다'], ['바다'], true);
  sc.eq('③ 주인은 새 칸 — 맨 오른쪽 빈 칸', [o.ok, o.newCols, o.cols], [true, [{ j: 12, n: '바다' }], [5, 12]]);
  sc.eq('③ 같은 이름 칸 둘 → 첫 칸 + 알림', C.planAdd(hi, ['나래'], [], false).dup, ['나래']);
  sc.eq('③ 빈 · 너무 많음', [C.planAdd(hi, [], [], true).why, C.planAdd(hi, Array.from({ length: 151 }, (_, i) => '가' + i), [], true).why], ['empty', 'many']);
}

console.log('\n④ 한 줄 꼴');
{
  const hi = C.headInfo(HEAD), p = C.planAdd(hi, ['가온', '마루'], [], false);
  const r = C.rowCells(hi, p, { ts: 46363.5, d: '2026-12-06', k: '2', who: '홍길동 목사', dateNum: false });
  sc.eq('④ 칸 수 · 값', [r.length, r[0].userEnteredValue.numberValue, r[0].userEnteredFormat.numberFormat.type, r[1].userEnteredValue.stringValue, r[2].userEnteredValue.stringValue, r[3].userEnteredValue.stringValue, r[4].userEnteredValue.numberValue, r[5].userEnteredValue.stringValue, r[6], r[11].userEnteredValue.stringValue],
    [12, 46363.5, 'DATE_TIME', '12. 6', '홍길동 목사', '주일 2부 대예배', 2, 'O', {}, 'O']);
  const rn = C.rowCells(hi, p, { ts: 1, d: '2026-12-06', k: 'X', who: 'x', dateNum: true });
  sc.eq('④ 앞 줄이 날짜 값이면 날짜 값 · M. d', [rn[1].userEnteredValue.numberValue === C.serialOfYmd('2026-12-06'), rn[1].userEnteredFormat.numberFormat.pattern, rn[3].userEnteredValue.stringValue], [true, 'M. d', '특별예배']);
  sc.eq('④ 예배 이름 글자 = 폼 선택지', C.SVC, { 1: '주일 1부 대예배', 2: '주일 2부 대예배', F: '금요 예배', L: '라이프라인 예배', X: '특별예배' });
}

console.log('\n⑧ 특이 사항');
{
  const hi = C.headInfo(HEAD), p = C.planAdd(hi, ['가온'], [], false);
  const r = C.rowCells(hi, p, { ts: 1, d: '2026-12-06', k: '2', who: 'x', note: '  스텝 2명\r\n온라인 1명 ' });
  sc.eq('⑧ 머리 글자 칸(특이 사항)에 · 줄바꿈 살림 · 앞뒤 빈칸 걷음', [r[8].userEnteredValue.stringValue, r[5].userEnteredValue.stringValue], ['스텝 2명\n온라인 1명', 'O']);
  sc.eq('⑧ 빈 글 = 빈 칸 · 길이 상한', [J(C.rowCells(hi, p, { ts: 1, d: '2026-12-06', k: '2', who: 'x', note: '   ' })[8]), C.noteOf('가'.repeat(900)).length], [{}, C.MAX.note]);
  const h2 = C.headInfo(['타임스탬프', '예배 날짜', '예배 이름', '가온']), r2 = C.rowCells(h2, C.planAdd(h2, ['가온'], [], false), { ts: 1, d: '2026-12-06', k: '2', note: '방문자 1명' });
  sc.eq('⑧ 특이 사항 칸이 없으면 아무 칸에도 안 적음', [r2.length, r2.filter(c => c.userEnteredValue && c.userEnteredValue.stringValue === '방문자 1명').length], [4, 0]);
  const ts = C.serialOfKst(Date.parse('2026-12-07T05:00:00Z'));
  const recs = C.statePick([HEAD, [ts, '12. 6', 'x', '주일 2부 대예배', 1, 'O', '', '', ' 결석 사유: 출장 ']], hi, '2026-12-01', '2026-12-07');
  sc.eq('⑧ 읽을 때 줄마다 특이 사항 글(t)', recs.map(x => x.t), ['결석 사유: 출장']);
  sc.eq('⑧ 칸이 없는 시트는 빈 글', C.statePick([['타임스탬프', '예배 날짜', '예배 이름', '가온'], [ts, '12. 6', '주일 1부 대예배', 'O']], h2, '2026-12-01', '2026-12-07').map(x => x.t), ['']);
}

console.log('\n⑤ ⑥ ⑦ 서버');
{
  const store = {}, calls = [];
  const SHEET = 'sheetFAKE0000001';
  let grid;
  const docRef = (p) => ({ __p: p, get: async () => ({ exists: p in store, data: () => store[p] }), set: async (v) => { store[p] = v; }, delete: async () => { delete store[p]; } });
  const users = { tokHB: { uid: 'hbUID0001', email: 'hb@example.com', email_verified: true },
    tokST: { uid: 'stUID0001', email: 'staff@example.com', email_verified: true },
    tokST2: { uid: 'st2UID001', email: 'staff2@example.com', email_verified: true },
    tokNV: { uid: 'nvUID0001', email: 'staff@example.com', email_verified: false },
    tokXX: { uid: 'xxUID0001', email: 'x@example.com', email_verified: true } };
  let handler = null; const pushes = [];
  const loadRead = (o) => { const c = { module: {}, fetch: (u, x) => fakeFetch(u, x), console: { error() {} }, URLSearchParams, encodeURIComponent, Object, Error, String, JSON }; vm.createContext(c); vm.runInContext(RDS, c); return c.module.exports(o); };
  const fakeRequire = (m) => ({
    'firebase-functions/v2/https': { onRequest: (opt, fn) => { handler = fn; return fn; } },
    'firebase-admin/firestore': { getFirestore: () => ({ doc: docRef, runTransaction: async (f) => f({ get: (r) => r.get(), update: (r, v) => { Object.assign(store[r.__p], v); }, set() {} }) }) },
    'firebase-admin/messaging': { getMessaging: () => ({ sendEachForMulticast: async (m) => { pushes.push(J(m)); return { successCount: m.tokens.length, responses: [] }; } }) },
    './attread': loadRead,
    'firebase-admin/auth': { getAuth: () => ({ verifyIdToken: async (t) => { if (!users[t]) throw new Error('bad'); return users[t]; } }) },
    'crypto': require('crypto'),
    './attsheet-core': C,
    './gkey': { CLIENT_ID: { value: () => 'cid' }, CLIENT_SECRET: { value: () => 'sec' } },
  })[m];
  const cv = (c) => !c.userEnteredValue ? undefined : 'numberValue' in c.userEnteredValue ? c.userEnteredValue.numberValue : c.userEnteredValue.stringValue;
  const fakeFetch = async (url, o) => {
    const ok = (j) => ({ ok: true, status: 200, json: async () => j });
    if (url.startsWith('https://oauth2')) { calls.push('token'); return ok({ access_token: 'AT' }); }
    if (!url.startsWith('https://sheets.googleapis.com/v4/spreadsheets/' + SHEET)) { calls.push('OTHER ' + url); return { ok: false, status: 404, json: async () => ({}) }; }
    const rest = url.slice(('https://sheets.googleapis.com/v4/spreadsheets/' + SHEET).length);
    if (rest.startsWith('?fields')) { calls.push('meta'); return ok({ sheets: [{ properties: { sheetId: 7, title: '스텝', index: 1 } }, { properties: { sheetId: 0, title: '설문지 응답 시트1', index: 0, gridProperties: { columnCount: 12 } } }] }); }
    if (rest.startsWith('/values/')) { calls.push('values ' + decodeURIComponent(rest.slice(8).split('?')[0])); return ok({ values: J(grid) }); }
    if (rest === ':batchUpdate') {
      const reqs = JSON.parse(o.body).requests; calls.push('batch ' + reqs.map(r => Object.keys(r)[0]).join(','));
      for (const r of reqs) {
        if (r.updateCells) { const s = r.updateCells.start; grid[s.rowIndex][s.columnIndex] = cv(r.updateCells.rows[0].values[0]); }
        if (r.appendCells) grid.push(r.appendCells.rows[0].values.map(cv).map(v => v === undefined ? '' : v));
        if (r.sortRange) { const a = r.sortRange.range.startRowIndex, b = r.sortRange.range.endRowIndex, col = r.sortRange.sortSpecs[0].dimensionIndex; const part = grid.slice(a, b).sort((x, y) => y[col] - x[col]); grid.splice(a, b - a, ...part); }
        if (r.deleteDimension) grid.splice(r.deleteDimension.range.startIndex, 1);
      }
      return ok({});
    }
    calls.push('OTHER ' + rest); return { ok: false, status: 400, json: async () => ({}) };
  };
  const ctx = { require: fakeRequire, exports: {}, module: {}, fetch: fakeFetch, console: { error() {}, warn() {} }, Date, JSON, Object, String, Array, Error, Promise, URLSearchParams, encodeURIComponent, Math };
  vm.createContext(ctx); vm.runInContext(SRV, ctx);
  const call = async (p, tok, body) => {
    const out = { code: 200, body: null };
    const res = { status(c) { out.code = c; return this; }, json(v) { out.body = J(v); } };
    await handler({ path: p, method: 'POST', headers: tok ? { authorization: 'Bearer ' + tok } : {}, body: body || {} }, res);
    return out;
  };
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), ts0 = C.serialOfKst(Date.now()) - 1;
  grid = [HEAD.slice(),
    [ts0, '12. 6', '김교역', '라이프라인 예배', 1, 'O', '', '', '', '', '', ''],
    [ts0 - 0.2, '12. 6', '김교역', '주일 2부 대예배', 2, 'O', 'O', '', '', '', '', ''],
    [ts0 - 3, '12. 4', '김교역', '금요 예배', 1, '', '', 'O']];
  const before = J(grid.slice(1));
  (async () => {
    const O = { owner: 'hbUID0001' };
    sc.eq('⑤ 로그인 없으면 401', (await call('/add', null, O)).code, 401);
    store['rota/hbUID0001'] = { team: ['staff@example.com', 'staff2@example.com'] };
    sc.eq('⑤ 팀 밖 · 이메일 확인 안 됨 = 403', [(await call('/state', 'tokXX', O)).code, (await call('/state', 'tokNV', O)).code], [403, 403]);
    const ns = await call('/state', 'tokST', Object.assign({ from: '2026-11-01', to: '2026-12-07' }, O));
    sc.eq('⑤ 구글 연결이 없으면 알림', [ns.code, ns.body.code], [409, 'nogoogle']);
    store['gcalTokens/hbUID0001'] = { rt: 'RT' };
    sc.eq('⑤ 시트를 안 골랐으면 알림', (await call('/state', 'tokST', Object.assign({ from: '2026-11-01', to: '2026-12-07' }, O))).body.code, 'nosheet');
    store['rota/hbUID0001/gs/src'] = { att: { id: SHEET, name: '출석부' } };
    const st = await call('/state', 'tokST', Object.assign({ from: '2026-11-01', to: today }, O));
    sc.eq('⑤ 날짜 창 읽기 — 줄마다 날짜 · 예배 · O 이름', [st.code, st.body.recs.map(r => r.k + ' ' + r.n.join('/')), st.body.main], [200, ['L 가온', '2 가온/나래', 'F 다솜'], ['가온', '나래', '다솜']]);
    sc.eq('⑤ 날짜 창은 62일까지', (await call('/state', 'tokST', { owner: 'hbUID0001', from: '2026-01-01', to: '2026-12-01' })).code, 400);
    sc.eq('⑤ 첫 탭(index 0)만 읽음', calls.filter(c => c.startsWith('values')).every(c => c === "values '설문지 응답 시트1'"), true);

    const miss = await call('/add', 'tokST', Object.assign({ d: today, k: '1', names: ['가온', '바다'], who: '이교역', add: ['바다'] }, O));
    sc.eq('⑤ 교역자는 새 이름 ✗', miss.code, 403);
    const miss2 = await call('/add', 'tokST', Object.assign({ d: today, k: '1', names: ['가온', '바다'], who: '이교역' }, O));
    sc.eq('⑤ 명단 밖 이름 = 아무것도 안 씀', [miss2.code, miss2.body.miss, grid.length], [400, ['바다'], 4]);
    const a = await call('/add', 'tokST', Object.assign({ d: today, k: '1', names: ['다솜', '가온'], who: '이교역' }, O));
    sc.eq('⑤ 더함 — 맨 아래 붙인 뒤 최신이 위로 정렬', [a.code, a.body.n, grid.length, grid[1][2], grid[1][3], grid[1][4], grid[1][5], grid[1][7], grid[1][1]], [200, 2, 5, '이교역', '주일 1부 대예배', 2, 'O', 'O', C.mdOf(today)]);
    sc.eq('⑤ 남의 줄은 그대로', J(grid.slice(2)), before);
    sc.eq('⑤ 되돌리기 기록 — 이름 없이', Object.keys(store['attlog/' + a.body.id]).sort(), ['at', 'd', 'k', 'owner', 'sheet', 'ts', 'uid', 'who']);
    const own = await call('/add', 'tokHB', Object.assign({ d: today, k: 'X', names: ['바다', '나래'], who: 'HB', add: ['바다'] }, O));
    sc.eq('⑤ 주인은 새 칸(맨 오른쪽 머리에 이름) · 같은 이름 칸 둘이면 알림', [own.code, own.body.made, grid[0][12], own.body.dup, grid.find(r => r[3] === '특별예배')[12], grid.find(r => r[3] === '특별예배')[6]], [200, ['바다'], '바다', ['나래'], 'O', 'O']);
    sc.eq('⑦ 칸이 모자라면 열 늘림', calls.includes('batch appendDimension,updateCells,appendCells,sortRange'), true);

    sc.eq('⑥ 다른 사람은 되돌리지 못함', (await call('/undo', 'tokST2', Object.assign({ id: a.body.id }, O))).code, 404);
    const u = await call('/undo', 'tokST', Object.assign({ id: a.body.id }, O));
    sc.eq('⑥ 되돌리기 = 그 줄만', [u.code, grid.length, grid.some(r => r[3] === '주일 1부 대예배'), J(grid.slice(2)), 'attlog/' + a.body.id in store], [200, 5, false, before, false]);
    sc.eq('⑥ 두 번은 안 됨', (await call('/undo', 'tokST', Object.assign({ id: a.body.id }, O))).code, 404);
    const b2 = await call('/add', 'tokST', Object.assign({ d: today, k: '2', names: ['가온'], who: '이교역' }, O));
    grid.push(grid.find(r => r[2] === '이교역' && r[3] === '주일 2부 대예배').slice());   // 누가 같은 줄을 손으로 복사해 둠
    sc.eq('⑥ 찾는 줄이 둘이면 안 지움', [(await call('/undo', 'tokST', Object.assign({ id: b2.body.id }, O))).code, grid.length], [409, 7]);

    const asc = [HEAD.slice(), [ts0 - 3, '12. 4', 'x', '금요 예배', 1, 'O'], [ts0, '12. 6', 'x', '주일 1부 대예배', 1, 'O']]; grid = asc; calls.length = 0;
    await call('/add', 'tokST', Object.assign({ d: today, k: 'L', names: ['가온'], who: 'y' }, O));
    sc.eq('⑤ 오래된 것이 위인 시트면 정렬하지 않음(맨 아래에만)', [calls.find(c => c.startsWith('batch')), grid[3][3]], ['batch appendCells', '라이프라인 예배']);
    grid = [HEAD.slice(), [ts0, '12. 6', 'x', '주일 1부 대예배', 1, 'O']];
    const wn = await call('/add', 'tokST', Object.assign({ d: today, k: '2', names: ['가온', '다솜'], who: '이교역', note: '스텝 1명 · 온라인 참석 2명' }, O));
    const wr = grid.find(r => r[3] === '주일 2부 대예배');
    sc.eq('⑧ 서버 — 그 줄 특이 사항 칸에 함께 · 알림 없음', [wn.code, wr[8], wn.body.noNote, wr[5], wr[7]], [200, '스텝 1명 · 온라인 참석 2명', false, 'O', 'O']);
    const sn = await call('/state', 'tokST', Object.assign({ from: today, to: today }, O));
    sc.eq('⑧ 서버 — 읽기에 글 · 칸 있음 표시', [sn.body.note, sn.body.recs.filter(r => r.k === '2').map(r => r.t)], [true, ['스텝 1명 · 온라인 참석 2명']]);
    grid = [['타임스탬프', '예배 날짜', '작성자', '예배 이름', '가온'], [ts0, '12. 6', 'x', '주일 1부 대예배', 'O']];
    const nn = await call('/add', 'tokST', Object.assign({ d: today, k: '2', names: ['가온'], who: 'y', note: '방문자 1명' }, O));
    sc.eq('⑧ 서버 — 특이 사항 칸이 없으면 이름만 적고 noNote 알림 · 칸을 만들지 않음', [nn.code, nn.body.noNote, grid[0].length, grid[2].includes('방문자 1명'), (await call('/state', 'tokST', Object.assign({ from: today, to: today }, O))).body.note], [200, true, 5, false, false]);
    // ⑨ 2-3-2
    pushes.length = 0; delete store['rotapush/hbUID0001'];
    await call('/add', 'tokST', Object.assign({ d: today, k: 'L', names: ['가온'], who: '이교역' }, O));
    sc.eq('⑨ HB 알림 문서가 없으면(알림을 안 켬) 조용히 · 적은 것은 그대로', pushes.length, 0);
    store['rotapush/hbUID0001'] = { team: 'hbUID0001', on: true, tokens: { tkHB: { at: 1 } } };
    const p1 = await call('/add', 'tokST', Object.assign({ d: today, k: '1', names: ['가온'], who: '이교역' }, O));
    await call('/add', 'tokST', Object.assign({ d: today, k: '1', names: ['가온', '다솜'], who: '이교역' }, O));
    await call('/add', 'tokHB', Object.assign({ d: today, k: '2', names: ['가온'], who: 'HB' }, O));
    await call('/add', 'tokST2', Object.assign({ d: today, k: '1', names: ['가온'], who: '박교역' }, O));
    const md = +today.slice(5, 7) + '/' + +today.slice(8, 10);
    sc.eq('⑨ 교역자가 적으면 HB 기기로 한 통 · 같은 분 같은 예배 다시는 ✗ · HB 자신 ✗ · 다른 분은 따로', [p1.code, pushes.length, pushes.map(m => m.tokens.join() + '|' + m.notification.title + '|' + m.notification.body)],
      [200, 2, ['tkHB|출석을 작성했습니다|이교역 교역자 · ' + md + ' 주일 1부 대예배 출석을 작성했습니다 · 총 1명.', 'tkHB|출석을 작성했습니다|박교역 교역자 · ' + md + ' 주일 1부 대예배 출석을 작성했습니다 · 총 1명.']]);
    sc.eq('⑨ 누르면 3-3 출석 현황(?attv=1) · 기록 열쇠는 날 · 예배 · uid(이름 ✗)', [pushes[0].webpush.fcmOptions.link, Object.keys(store['rotapush/hbUID0001'].attw).sort()],
      ['https://sweeter.my/rotation/?attv=1', [today + '|1|st2UID001', today + '|1|stUID0001']]);
    store['rotapush/hbUID0001'].on = false; pushes.length = 0;
    await call('/add', 'tokST', Object.assign({ d: today, k: 'F', names: ['가온'], who: '이교역' }, O));
    sc.eq('⑨ HB 가 알림을 껐으면 ✗', pushes.length, 0);
    const n0 = Date.parse('2026-12-13T12:00:00+09:00');
    sc.eq('⑨ core — 6시간 지나면 다시 · 오래된 열쇠 걷음 · 글 (교역자 붙임 한 번)', [C.doneSkip({ 'a|1|u': n0 - 7 * 3600e3 }, 'a|1|u', n0).skip, J(C.doneSkip({ x: n0 - 7 * 3600e3, y: n0 - 60e3 }, 'z', n0).attw), C.doneMsg('김교역자', '2026-12-11', 'F').body, C.doneMsg('김교역자', '2026-12-11', 'F', 32).body],
      [false, { y: n0 - 60e3, z: n0 }, '김교역자 · 12/11 금요 예배 출석을 작성했습니다.', '김교역자 · 12/11 금요 예배 출석을 작성했습니다 · 총 32명.']);
    sc.eq('⑦ 다른 주소 · 다른 시트는 부르지 않음', calls.some(c => c.startsWith('OTHER')), false);
    sc.eq('⑦ 서버 글에 쓰는 요청은 정해 둔 다섯뿐', [...new Set([...SRV.matchAll(/\{ (\w+): \{/g)].map(m => m[1]).filter(k => /Dimension|Cells|Range/.test(k)))].sort(), ['appendCells', 'appendDimension', 'deleteDimension', 'sortRange', 'updateCells']);
    sc.eq('⑦ values 쓰기 길(update · append · clear)이 없다', /values[^\n]*:(append|clear|batchUpdate)|insertDimension|deleteRange/.test(SRV), false);
    sc.eq('⑦ 시트 id 를 코드에 박지 않음', /spreadsheets\/[\w-]{20,}/.test(SRV + RDS + fs.readFileSync(path.join(DIR, 'attsheet-core.js'), 'utf8')), false);
    sc.eq('⑦ 시트 열기는 attread.js 한 벌(rotaAtt · 출석부 알림 서버 같은 코드) — attsheet.js 에 열쇠 받기 · 첫 탭 읽기를 따로 두지 않음', [/require\("\.\/attread"\)/.test(SRV), /oauth2\.googleapis|valueRenderOption/.test(SRV)], [true, false]);
    sc.eq('⑦ gcal 묶음이 rotaAtt 를 함께 내보냄', /exports\.rotaAtt = require\("\.\/attsheet"\)\.rotaAtt/.test(IDX), true);
    sc.done();
  })().catch(e => { console.error(e); process.exit(1); });
}
