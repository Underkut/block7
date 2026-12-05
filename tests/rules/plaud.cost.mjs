// (1204 B0 · B5) 두 Mac 도우미가 쉬는 한 시간 동안 계정을 몇 번 읽고 쓰나 — 파이어베이스 에뮬레이터 + 세는 중계 + 시간 빨리 감기(30배)
//   node plaud.cost.mjs [--root 저장소] [--label 이름] [--probe] [--max 읽기상한]
//   --root: 그 자리의 plaudhub/index.html · helper.mjs 로 잰다(옛 판을 꺼내 두고 견줄 때) · --probe: 읽기를 줄여도 놓치지 않는지(다른 Mac 의 다시 전사 · 드라이브에서 지움 · txt 지우기)
//   세는 법(파이어베이스 요금과 같게): 문서 하나 읽기 = 1 · 묶어 읽기 = 청한 문서 수 · 조건 찾기 = 찾은 문서 수(없어도 1) · 쓰기 = 쓴 문서 수
//   ⚠️ 녹음 제목 · 이름은 지어낸 것만
import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import vm from 'vm';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.join(HERE, '..', '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.resolve(arg('--root', REPO)), LABEL = arg('--label', '지금 판'), PROBE = process.argv.includes('--probe'), MAX = +arg('--max', 0);
const X = 30, FS = 'http://127.0.0.1:8089', AUTH = 'http://127.0.0.1:9099', PROJECT = 'block7-8f24e', PROXY_PORT = 8095, SITE_PORT = 8796, AI_PORT = 8797;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await f().catch(() => null); if (v) return v; await sleep(300); } return null; };
let n = 0, bad = 0; const ok = (name, c, extra) => { n++; if (c) console.log('  ✓', name); else { bad++; console.log('  ✗', name, extra === undefined ? '' : JSON.stringify(extra)); } };

const PH = (() => { const html = fs.readFileSync(path.join(REPO, 'plaudhub', 'index.html'), 'utf8'), code = /<script id="plaudhub-core">([\s\S]*?)<\/script>/.exec(html)[1];
  const c = { console, Math, JSON, Number, Object, Set, Map, Array, String, Date, RegExp, Promise, Error, URL, crypto: globalThis.crypto, TextEncoder, TextDecoder, btoa, atob }; vm.createContext(c); vm.runInContext(code + ';this.__PH=PH', c); return c.__PH; })();
{ const r = await fetch(FS + '/emulator/v1/projects/' + PROJECT + ':securityRules', { method: 'PUT', body: JSON.stringify({ rules: { files: [{ content: fs.readFileSync(path.join(HERE, 'plaud.rules'), 'utf8') }] } }) });
  if (!r.ok) { console.log('규칙을 싣지 못함', r.status); process.exit(1); } }
const acct = await (await fetch(AUTH + '/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'cost' + Date.now() + '@example.com', password: 'secret12', returnSecureToken: true }) })).json();
const UID = acct.localId, DOCS = FS + '/v1/projects/' + PROJECT + '/databases/(default)/documents';
const enc = v => { const f = {}; for (const k of Object.keys(v)) f[k] = k === 'at' ? { timestampValue: new Date(v[k]).toISOString() } : PH.fsEnc(v[k]); return f; };
const adminSet = (p, v) => fetch(DOCS + '/' + p, { method: 'PATCH', headers: { authorization: 'Bearer owner', 'content-type': 'application/json' }, body: JSON.stringify({ fields: enc(v) }) });
const adminPatch = (p, v) => fetch(DOCS + '/' + p + '?' + Object.keys(v).map(k => 'updateMask.fieldPaths=' + k).join('&'), { method: 'PATCH', headers: { authorization: 'Bearer owner', 'content-type': 'application/json' }, body: JSON.stringify({ fields: enc(v) }) });
const admin = async p => { const r = await fetch(DOCS + '/' + p, { headers: { authorization: 'Bearer owner' } }); return r.status === 404 ? null : PH.fsDoc(await r.json()); };
// 계기판처럼 HB 계정으로 요청 하나(at = 파이어베이스 시계)
const userCmd = v => fetch(DOCS.replace(/\/documents$/, '/documents:commit'), { method: 'POST', headers: { authorization: 'Bearer ' + acct.idToken, 'content-type': 'application/json' },
  body: JSON.stringify({ writes: [{ update: { name: 'projects/' + PROJECT + '/databases/(default)/documents/plaud/' + UID + '/cmd/c' + Date.now(), fields: enc(v) }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }] }) })
  .then(async r => { if (!r.ok) console.log('요청을 못 씀', r.status, await r.text()); return r.ok; });

// 세는 중계 — 도우미는 이 자리를 파이어베이스로 안다
const C = { on: false, r: {}, w: {} };
const add = (o, k, v) => { if (C.on) o[k] = (o[k] || 0) + v; };
const collOf = p => { const m = /\/plaud\/[^/]+\/([a-z]+)\//.exec(p + '/'); return m ? m[1] : 'settings'; };
http.createServer((q, s) => {
  const chunks = []; q.on('data', d => chunks.push(d)); q.on('end', async () => {
    const body = Buffer.concat(chunks), u = q.url;
    const r = await fetch(FS + u, { method: q.method, headers: { authorization: q.headers.authorization || '', 'content-type': 'application/json' }, body: q.method === 'GET' ? undefined : body });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (_) { }
    let b = null; try { b = JSON.parse(body.toString() || 'null'); } catch (_) { }
    if (/:runQuery$/.test(u)) { const coll = b.structuredQuery.from[0].collectionId, f = (b.structuredQuery.where || {}).fieldFilter, k = coll + ' 찾기(' + (f ? f.field.fieldPath : '') + ')';
      add(C.r, k, Math.max(1, (Array.isArray(j) ? j : []).filter(x => x && x.document).length)); }
    else if (/:batchGet$/.test(u)) add(C.r, collOf((b.documents || [])[0] || '') + ' 묶어 읽기', (b.documents || []).length);
    else if (/:commit$/.test(u)) for (const w of b.writes || []) add(C.w, collOf((w.update && w.update.name) || w.delete || ''), 1);
    else if (q.method === 'GET') add(C.r, collOf(u.split('?')[0]) + ' 읽기', j && j.documents ? j.documents.length || 1 : 1);
    s.writeHead(r.status, { 'content-type': 'application/json' }); s.end(t);
  });
}).listen(PROXY_PORT, '127.0.0.1');
// 계기판 파일(도우미가 판단 덩어리를 떼어 감) — ROOT 에서
http.createServer((q, s) => { if (q.url.startsWith('/sound.ogg')) { s.writeHead(200); return s.end(Buffer.alloc(4096, 7)); } fs.readFile(path.join(ROOT, q.url.split('?')[0]), (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200); s.end(b); }); }).listen(SITE_PORT, '127.0.0.1');
const AI_KEY = 'sk-test-' + 'y'.repeat(40);
http.createServer((q, s) => { s.writeHead(q.headers.authorization === 'Bearer ' + AI_KEY ? 200 : 401, { 'content-type': 'application/json' }); s.end(JSON.stringify({ data: [{ id: 'gpt-9-mini' }] })); }).listen(AI_PORT, '127.0.0.1');

// 가짜 PLAUD CLI · ffmpeg · whisper-cli (plaud.e2e 와 같은 꼴)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'plaud-cost-')), bin = path.join(tmp, 'bin'); fs.mkdirSync(bin);
const ID = i => 'f_' + (i.toString(16).padStart(4, '0')).repeat(8);
const N = 60, KW = i => i % 3 === 0 && i < 40, DONE = i => i < 40, OUT = i => i >= 40 && i < 43;
const isoAgo = h => new Date(Date.now() - h * 3600e3).toISOString().slice(0, 19);
const REC = Array.from({ length: N }, (_, i) => [ID(i), KW(i) ? '지어낸 심방 ' + i : '', isoAgo(2 + i * 9 + (i % 5) * 0.37), (5 + i % 40) + 'm00s']);
const RECF = path.join(tmp, 'rec.json'); fs.writeFileSync(RECF, JSON.stringify(REC));
fs.writeFileSync(path.join(bin, 'plaud'), `#!/usr/bin/env node
const fs = require('fs'), REC = JSON.parse(fs.readFileSync(${JSON.stringify(RECF)}, 'utf8')), a = process.argv.slice(2);
if (a[0] === 'me') { console.log('\\nUser Info:\\n\\n  email: hb@example.com\\n'); process.exit(0); }
if (a[0] === 'version') { console.log('plaud 0.3.15'); process.exit(0); }
if (a[0] === 'recent') { const rows = REC.map(r => '  ' + r[0] + '  ' + r[1] + '  ' + r[2].slice(0, 10) + '  ' + r[3]);
  console.log('\\nRecordings in the last ' + a[2] + ' days: ' + rows.length + '\\n'); rows.forEach(l => console.log(l)); console.log(); process.exit(0); }
if (a[0] === 'file') { const r = REC.find(x => x[0] === a[1]); if (!r) process.exit(1);
  console.log('\\nFile Details:\\n'); console.log('  id:           ' + r[0]); console.log('  name:         ' + r[1]); console.log('  created_at:   ' + r[2]); console.log('  start_at:     ' + r[2]);
  console.log('  duration:     ' + r[3]); console.log('  serial_number: 8810'); console.log('  audio:        unknown (run \`plaud audio\` to check)'); console.log('  transcript:   unavailable'); console.log('  summary:      unavailable'); console.log(); process.exit(0); }
if (a[0] === 'transcript') { console.log('No "transaction" transcript for this recording. Available: (none).'); process.exit(0); }
if (a[0] === 'audio') { console.log('\\nAudio Download URL:\\nhttp://127.0.0.1:${SITE_PORT}/sound.ogg?X-Amz-Signature=x\\n\\n(valid for 24 hours)\\n'); process.exit(0); }
process.exit(1);
`, { mode: 0o755 });
fs.writeFileSync(path.join(bin, 'ffmpeg'), `#!/usr/bin/env node
const fs = require('fs'), a = process.argv.slice(2), o = a[a.length - 1]; if (!/\\.wav$/.test(o)) process.exit(1); fs.writeFileSync(o, Buffer.alloc(100044, 1)); process.exit(0);
`, { mode: 0o755 });
const WLOG = path.join(tmp, 'wcalls'), wl = () => { try { return fs.readFileSync(WLOG, 'utf8'); } catch (_) { return ''; } };
fs.writeFileSync(path.join(bin, 'whisper-cli'), `#!/usr/bin/env node
const fs = require('fs'), path = require('path'), a = process.argv.slice(2), out = a[a.indexOf('-of') + 1], wav = a[a.indexOf('-f') + 1];
fs.appendFileSync(${JSON.stringify(WLOG)}, path.basename(process.env.HOME) + ' ' + path.basename(wav) + '\\n');
fs.writeFileSync(out + '.txt', ' 지어낸 전사 글입니다.\\n'); process.exit(0);
`, { mode: 0o755 });

// 계정: 설정 · 끝난 일감 40 · 뺀 것 3 (나머지 17 은 키워드도 없고 고르지도 않음) — 쉬는 상태
const OLD = Date.now() - 3 * 86400e3;
await adminSet('plaud/' + UID, { kw: ['심방'], days: 30 });
for (let i = 0; i < N; i++) {
  if (DONE(i)) await adminSet('plaud/' + UID + '/job/' + ID(i), Object.assign({ st: 'done', mac: '집', src: 'w', at: OLD }, KW(i) ? {} : { pick: 'in' }));
  else if (OUT(i)) await adminSet('plaud/' + UID + '/job/' + ID(i), { pick: 'out', at: OLD });
}
// 두 Mac 이 함께 보는 드라이브 — 끝난 것마다 txt(머리말에 녹음 ID)
const driveRoot = path.join(tmp, 'drive'), DRIVE = path.join(driveRoot, PH.DRIVE_DIR); fs.mkdirSync(DRIVE, { recursive: true });
for (let i = 0; i < N; i++) if (DONE(i)) fs.writeFileSync(path.join(DRIVE, ID(i) + '.txt'), PH.txtOf({ id: ID(i), n: REC[i][1], t: Date.parse(REC[i][2] + 'Z'), d: 300, model: PH.DEFAULT_MODEL, mac: '집', at: OLD, src: 'w' }, '지어낸 전사 글'));

const kids = [];
const startHelper = (name, mac, port, o = {}) => {
  const dir = path.join(tmp, name); fs.mkdirSync(dir, { recursive: true });
  const cs = path.join(dir, 'Library', 'CloudStorage', 'GoogleDrive-hb@example.com'); fs.mkdirSync(cs, { recursive: true }); fs.symlinkSync(driveRoot, path.join(cs, '내 드라이브'));
  const m = PH.modelOf(PH.DEFAULT_MODEL), md = path.join(dir, 'models'); fs.mkdirSync(md, { recursive: true }); const fd = fs.openSync(path.join(md, m.file), 'w'); fs.ftruncateSync(fd, m.mb * 1e6); fs.closeSync(fd);
  const w = (f, v) => fs.writeFileSync(path.join(dir, f), JSON.stringify(v));
  w('token.json', { rt: acct.refreshToken, uid: UID }); w('conf.json', { mac }); w('key.json', { k: '지어낸 암호 문구' });
  w('uploaded.json', REC.filter((_, i) => DONE(i)).map(r => r[0]));   // 잠근 사본은 이미 올린 것으로(쉬는 상태)
  if (o.ai) w('ai.json', { k: AI_KEY });
  const env = Object.assign({}, process.env, { PATH: bin + ':' + process.env.PATH, PLAUDHUB_DIR: dir, PLAUDHUB_PORT: String(port), PLAUDHUB_SITE: 'http://127.0.0.1:' + SITE_PORT + '/plaudhub/',
    PLAUDHUB_TOKEN_URL: AUTH + '/securetoken.googleapis.com/v1/token', PLAUDHUB_FS_HOST: 'http://127.0.0.1:' + PROXY_PORT, HOME: dir, PLAUDHUB_OPENAI_URL: 'http://127.0.0.1:' + AI_PORT + '/v1',
    PLAUDHUB_FAKE_FREE_FILE: path.join(dir, 'fakefree'), PLAUDHUB_PUSH_URL: 'off', PLAUD_TIMEX: String(X), NODE_OPTIONS: '--import=' + path.join(HERE, 'plaud.fast.mjs'), no_proxy: '127.0.0.1,localhost', NO_PROXY: '127.0.0.1,localhost' });
  const ch = spawn(process.execPath, [path.join(ROOT, 'plaudhub', 'helper.mjs')], { env, detached: true }); let logs = '';
  ch.stdout.on('data', d => logs += d); ch.stderr.on('data', d => logs += d); kids.push(ch);
  return { log: () => logs };
};
const fast = min => sleep(min * 60e3 / X);   // 도우미 시계로 min 분

let code = 0;
try {
  console.log('\n── ' + LABEL + ' — 두 Mac(집 · 사무실 AI 열쇠) · 녹음 ' + N + '개(끝남 40 · 뺌 3) · 도우미 시계 ' + X + '배 ──');
  const home = startHelper('home', '집', 47951), office = startHelper('office', '사무실', 47952, { ai: true });
  const up = await until(async () => (await admin('plaud/' + UID + '/mac/집')) && (await admin('plaud/' + UID + '/mac/사무실')), 30000);
  ok('두 Mac 이 켜져 소식을 남김', !!up, home.log().slice(-400) + office.log().slice(-400));
  await fast(25);   // 처음 읽기 · 드라이브 이름 정리 · 첫 대조가 지나가게
  C.on = true; await fast(60); C.on = false;
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0), R = sum(C.r), W = sum(C.w);
  console.log('  한 시간(두 Mac 합) — 읽기 ' + R + ' · 쓰기 ' + W + '   (하루로 치면 읽기 ' + R * 24 + ' · 쓰기 ' + W * 24 + ')');
  for (const [k, v] of Object.entries(C.r).sort((a, b) => b[1] - a[1])) console.log('    읽기  ' + k.padEnd(22) + v);
  for (const [k, v] of Object.entries(C.w).sort((a, b) => b[1] - a[1])) console.log('    쓰기  ' + k.padEnd(22) + v);
  console.log('COST ' + JSON.stringify({ label: LABEL, reads: C.r, writes: C.w, R, W }));
  if (MAX) ok('쉬는 한 시간 읽기 ' + R + ' ≤ 상한 ' + MAX, R <= MAX, C.r);
  ok('쉬는 동안 전사를 하지 않음(쉬는 상태가 맞음)', !fs.existsSync(WLOG), fs.existsSync(WLOG) && fs.readFileSync(WLOG, 'utf8'));

  if (PROBE) {
    console.log('── 읽기를 줄여도 놓치지 않나(전부 대조 없이 — 하루 한 번은 이 사이에 오지 않음) ──');
    // ① 다른 Mac 의 다시 전사: 집은 자동 전사를 끄고(설정) 집에 '다시 전사' 를 보냄 → 집이 드라이브 파일을 지우고 일감을 새로(at) → 사무실이 알아채 맡아 끝냄
    await adminPatch('plaud/' + UID, { auto: { '집': false } });
    await fast(4);   // 설정 3분 기억
    const A1 = ID(1);
    await userCmd({ mac: '집', what: 'redo', arg: A1, st: 'new' });
    const re = await until(async () => { const d = await admin('plaud/' + UID + '/job/' + A1); return d && d.st === 'done' && d.mac === '사무실' && d; }, 15 * 60e3 / X + 20000);
    ok('① 집이 다시 전사로 되돌린 녹음을 사무실이 바뀐 것만 읽기로 알아채 맡아 끝냄(예전엔 \'끝난 것\' 기억을 10분마다 비워 알았다)', !!re, [await admin('plaud/' + UID + '/job/' + A1), office.log().slice(-600)]);
    // ② 드라이브에서 HB 가 지움 → 드라이브에 없음(gone) · 다시 전사하지 않음
    const A2 = ID(2), f2 = fs.readdirSync(DRIVE).find(f => fs.readFileSync(path.join(DRIVE, f), 'utf8').startsWith('PLAUD 녹음 ID: ' + A2));
    fs.rmSync(path.join(DRIVE, f2));
    const g2 = await until(async () => { const d = await admin('plaud/' + UID + '/job/' + A2); return d && d.gone === true && d; }, 10 * 60e3 / X + 20000);
    await fast(8);
    ok('② 드라이브에서 지운 끝난 녹음 → \'드라이브에 없음\' · 다시 전사 안 함', !!g2 && !wl().includes(A2), [await admin('plaud/' + UID + '/job/' + A2), f2, home.log().slice(-900), office.log().slice(-900)]);
    // ③ txt 지우기(사무실에 보냄 → 뺌) → 집은 '드라이브에 없음' 으로 잘못 적지 않음 · 아무도 다시 전사 안 함
    const A3 = ID(4);
    await userCmd({ mac: '사무실', what: 'rmtxt', arg: A3, st: 'new' });
    const out3 = await until(async () => { const d = await admin('plaud/' + UID + '/job/' + A3); return d && d.pick === 'out' && !d.st && d; }, 5 * 60e3 / X + 20000);
    await fast(10);
    const j3 = await admin('plaud/' + UID + '/job/' + A3);
    ok('③ txt 지우기 → 뺌 그대로 · \'드라이브에 없음\' 안 적힘 · 다시 전사 안 함', !!out3 && j3 && j3.pick === 'out' && !j3.gone && !j3.st && !wl().includes(A3), j3);
  }
} catch (e) { console.log('오류', e); bad++; }
finally {
  for (const ch of kids) { try { process.kill(-ch.pid, 'SIGKILL'); } catch (_) { } }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('\n결과: 통과 ' + (n - bad) + ' / 실패 ' + bad);
  process.exit(bad ? 1 : code);
}
