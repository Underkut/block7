#!/usr/bin/env node
// 심방 녹음 Mac 도우미 (plaudhub) — Mac 을 켜면 launchd 가 저절로 돌린다(설치는 install.sh 한 줄).
//
// 하는 일:
//  · 2분마다 계정의 mac/{이 Mac 이름} 에 소식(켜짐 · 하는 일 · 준비 상태 ✓✗ · 깔린 모델 · 도우미 판)을 남긴다 — 전사 중에도 계속
//  · 10분마다 공식 PLAUD CLI 로 최근 녹음 목록을 읽어 rec/{녹음번호} 에 제목 · 시각 · 길이를 둔다(바뀐 줄만)
//  · 계정의 cmd 칸에서 이 Mac 몫 요청(설치 · 새로 받기 · 다시 읽기 · 모델 시험)을 받아 **정해 둔 명령만** 돌린다(INSTALLS · PIPE 표)
//  · (P3) 고른 녹음을 한 번에 하나씩 맡아(tryClaim · 5분마다 renew) 받기 → ffmpeg → whisper.cpp → 드라이브 'HB-심방-전사/녹음번호.txt'
//  · (P4) 이 Mac 에 OpenAI 열쇠가 있으면: 초안을 기다리는 녹음(job.dr = wait)을 맡아 지침대로 ①~⑧ 초안 + hb-care.v1 묶음을 받고
//    심방 노트 규격(care-core pkValidate)으로 본 뒤 HB 암호로 잠가 draft/{녹음번호} 에. 시트에는 쓰지 않는다(승인은 계기판에서 HB 가)
//  · (0101) 회의록 앱이 맡긴 전사문 정리: 쪽지함 pray/{HB}/c/meetai_… (ai = new) 를 맡아(run) 적힌 글 그대로 OpenAI 에 묻고 답만 적는다(ok · fail). 무엇을 물을지는 회의록 앱(tpPrompt)이 정하고, 답을 읽는 것도 그쪽이다
//  · 127.0.0.1:47211 에서 block7.my 계기판의 '이 Mac 연결' 만 받는다(로그인 열쇠 · 잠금 키 · OpenAI 열쇠를 건네받음)
// 하지 않는 것: sudo · 비공식 PLAUD 도구 · 음성 주소(24시간 열쇠)를 명령 줄 · 기록 · 계정에 남기기 · 전사 글 · 초안을 평문으로 계정 · 기록에 두기(회의록 앱이 맡긴 글은 앱이 제 칸에 둔 것이라 예외, 답을 적을 때 물을 글은 지움) · OpenAI 열쇠를 계정에 두기.
//
// 판단(CLI 글 읽기 · 고르기 · 맡기 · 명령 표 · 값 바꾸기)은 계기판 index.html 의 <script id="plaudhub-core"> 한 곳 —
// 여기서는 그 파일을 받아 그 덩어리만 떼어(core.js) 쓴다. 두 벌로 두지 않는다.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import vm from 'node:vm';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

// h. 26-1206-1 — 코드는 그대로. '도우미 새로 받기' 로 판단 덩어리(답 꼴 story_about, 1129-2)와 심방 노트 규격(care-core)을 함께 새로 받게 판만 올림
// h. 26-1206-2 — (1206-2) 단계마다 알림 서버에 한 건(pushSend)
// h. 26-1212-1 — (1212) 새 녹음 · 전사 대기(키워드) 알림 — 목록에서 처음 본 녹음(core newPushes)
// h. 26-1212-2 — (1212 ②) 판단 덩어리만 새로: 계정 설정 pw = PLAUD 전사 기다림 끄기(끄면 바로 whisper)
// h. 26-1212-3 — (1212) 비심방 답 꼴(템플릿 02~09 에서 온 지침)
// h. 26-1212-4 — (1212) 템플릿 10~15 도 비심방 답 꼴(판단 덩어리 guideKind 가 '[목적]' 첫 줄이면 다음 줄까지 봄) — 판단 덩어리만 새로
// h. 26-1212-5 — (1212 Codex 리뷰) 알림을 녹음별 줄(chainBy)로 — new → wait → get 이 뒤바뀌지 않게
// h. 27-0102-1 — (회의록 FB25) 전사문 정리 맡기(meetTick). 회의록 앱이 이 판부터 일을 맡긴다(meet/index.html TPH)
export const HELPER_VERSION = 'h. 27-0102-1';
const HOME = os.homedir();
const DIR = process.env.PLAUDHUB_DIR || path.join(HOME, 'Library', 'Application Support', 'plaudhub');
const SITE = process.env.PLAUDHUB_SITE || 'https://block7.my/plaudhub/';
const PORT = +(process.env.PLAUDHUB_PORT || 47211);
// 계기판이 사는 곳만 연결을 받는다. 시험 · 개발용 주소는 환경 변수로만 더한다
const ORIGINS = ['https://block7.my'].concat(process.env.PLAUDHUB_DEV_ORIGIN ? [process.env.PLAUDHUB_DEV_ORIGIN] : []);
const API_KEY = 'AIzaSyDeMIzExHqyeqHQrqpPbcOJqYO9a7qmrkE';   // 공개 웹 설정값(앱들에 이미 있는 것) — 비밀 열쇠가 아니다
const TOKEN_URL = process.env.PLAUDHUB_TOKEN_URL || 'https://securetoken.googleapis.com/v1/token';
const FS_HOST = process.env.PLAUDHUB_FS_HOST || 'https://firestore.googleapis.com';
const LIST_MS = 10 * 60e3, READY_MS = 10 * 60e3, FILE_CALLS = 40;
// 시험(plaud.e2e)만 줄여 쓴다 — 실제 Mac 은 기본값
const envMs = (k, d) => { const v = +process.env[k]; return v > 0 ? v : d; };
const TICK_MS = envMs('PLAUDHUB_TICK_MS', 30e3);       // 요청 · 소식 차례
const JOB_MS = envMs('PLAUDHUB_JOB_MS', 3 * 60e3);     // 쉬는 동안 맡을 일감을 보는 간격(읽기 횟수를 아끼려 3분)
const BEAT_MS = envMs('PLAUDHUB_BEAT_MS', 5 * 60e3);   // 소식이 같으면 이 간격(1204 — 예전 2분). 바뀌면 바로(50초에 한 번까지)
const DRAFT_MS = envMs('PLAUDHUB_DRAFT_MS', 3 * 60e3); // (P4) 초안 기다리는 녹음을 보는 간격 — 열쇠가 있는 Mac 만(대개 0개, 읽기 한 번). 1204: 1분 → 3분(계기판이 초안을 청하면 '지금' 요청도 함께 보내 30초 안)
const MEET_MS = envMs('PLAUDHUB_MEET_MS', 30e3);       // (0101) 회의록 앱이 맡긴 정리를 보는 간격 — 사람이 기다리는 일이라 짧게. 열쇠가 있는 Mac 만(대개 0개, 읽기 한 번)
const AI_BASE = process.env.PLAUDHUB_OPENAI_URL || '';
const PUSH_ENV = process.env.PLAUDHUB_PUSH_URL;          // (1206-2) 시험만 가짜 알림 서버로 · 'off' 면 안 보냄(실제는 core 의 PUSH_URL)   // 시험만 가짜 OpenAI 로(실제는 core 의 AI_URL)
const AI_MS = envMs('PLAUDHUB_AI_MS', 8 * 60e3);       // 한 번 부르는 데 기다리는 시간
const WORK = () => path.join(DIR, 'work'), TESTDIR = () => path.join(DIR, 'test');

// launchd 는 PATH 가 짧다 — Homebrew · 내 npm 폴더를 앞에. PLAUD CLI 의 사용 통계 · 새 판 알림은 끈다
// (시스템 폴더는 맨 뒤 — 물려받은 PATH 가 먼저. 시험의 가짜 ffmpeg · whisper-cli 가 시험 기계의 진짜에 가리지 않게)
process.env.PATH = [...new Set(['/opt/homebrew/bin', '/usr/local/bin', path.join(HOME, '.npm-global', 'bin')].concat(String(process.env.PATH || '').split(':').filter(Boolean), ['/usr/bin', '/bin', '/usr/sbin', '/sbin']))].join(':');
process.env.PLAUD_TELEMETRY_DISABLED = '1'; process.env.DO_NOT_TRACK = '1'; process.env.PLAUD_NO_UPDATE_NOTIFIER = '1';

let PH = null;   // 판단 덩어리
const st = { tok: null, idTok: '', idExp: 0, mac: '', skew: 0, doing: '쉼', ready: {}, models: [], err: '', warn: '', cli: '', lastBeat: 0, lastList: 0, lastReady: 0, lastJob: 0, jobs: null, jobKnown: new Set(), jobSeen: 0, jobFull: 0, set: null, lastSet: 0, recFp: '', recFull: 0,
  busy: false, needPair: false, sentKey: '', job: null, recs: null, done: new Set(), key: '', disk: {}, lastSync: 0, listed: 0, kicks: {}, gone: new Set(), goneWarn: '', okSeen: new Set(), pOk: new Set(),
  ai: '', aim: [], lastAim: 0, lastDraft: 0, drafting: '', lastMeet: 0, meeting: '', aiWarn: '', CARE: null, rulesOld: 0, useWarn: '' };

function log(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(new Date().toISOString(), PH ? PH.clean(s, 2000) : s.replace(/https?:\/\/\S+/g, '[주소]')); }
function readJson(f, d) { try { return JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); } catch (_) { return d; } }
function writeJson(f, v, secret) {
  const p = path.join(DIR, f), tmp = p + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(v), { mode: secret ? 0o600 : 0o644 }); fs.renameSync(tmp, p); if (secret) fs.chmodSync(p, 0o600);
}

/* ---------- 판단 덩어리 불러오기 ---------- */
export function extractCore(html) {
  const m = /<script id="plaudhub-core">([\s\S]*?)<\/script>/.exec(String(html || ''));
  return m ? m[1] : '';
}
export function runCore(code) {
  const ctx = { console, Math, JSON, Number, Object, Set, Map, Array, String, Date, RegExp, Promise, Error, URL, crypto: globalThis.crypto, TextEncoder, TextDecoder, btoa, atob };   // crypto … = 잠근 사본(P3b)
  vm.createContext(ctx); vm.runInContext(code + '\n;this.__PH = PH;', ctx);
  if (!ctx.__PH || !ctx.__PH.parseRecent) throw new Error('판단 덩어리가 비었습니다');
  return ctx.__PH;
}
async function fetchCore() {
  const r = await fetch(SITE + 'index.html', { cache: 'no-store' }); if (!r.ok) throw new Error('계기판 파일 ' + r.status);
  const code = extractCore(await r.text()); if (!code) throw new Error('계기판 파일에 판단 덩어리가 없습니다');
  runCore(code); fs.writeFileSync(path.join(DIR, 'core.js'), code); return code;
}
// (P4) 심방 노트의 규격 검사(care-core) — 시트에 넣기 전에 앱이 받는 꼴인지 본다. 두 벌로 두지 않고 /care/ 파일에서 떼어 쓴다
export function extractCare(html) { const m = /<script id="care-core">([\s\S]*?)<\/script>/.exec(String(html || '')); return m ? m[1] : ''; }
export function runCare(code) {
  const ctx = { console, Math, JSON, Number, Object, Set, Map, Array, String, Date, RegExp, Promise, Error, URL, Intl, encodeURIComponent, decodeURIComponent };
  vm.createContext(ctx); vm.runInContext(code + '\n;this.__C = { pkValidate, PK_VER, INBOX_TAB };', ctx);
  if (!ctx.__C || typeof ctx.__C.pkValidate !== 'function') throw new Error('심방 노트 규격을 찾지 못했습니다');
  return ctx.__C;
}
async function loadCare(fresh) {
  let code = ''; if (!fresh) { try { code = fs.readFileSync(path.join(DIR, 'care-core.js'), 'utf8'); } catch (_) { } }
  if (!code) { const r = await fetch(new URL('../care/index.html', SITE), { cache: 'no-store' }); if (!r.ok) throw new Error('심방 노트 파일 ' + r.status); code = extractCare(await r.text()); if (!code) throw new Error('심방 노트 규격이 없습니다'); runCare(code); fs.writeFileSync(path.join(DIR, 'care-core.js'), code); }
  st.CARE = runCare(code); return st.CARE;
}
async function loadCore() {
  let code = ''; try { code = fs.readFileSync(path.join(DIR, 'core.js'), 'utf8'); } catch (_) { }
  if (!code) code = await fetchCore();
  PH = runCore(code);
}

/* ---------- 명령 돌리기 ---------- */
// o.input = 표준 입력으로 넘길 글(음성 주소 — 명령 줄에 안 보이게) · o.job = 멈출 때 죽일 일감 · o.onErr = 오류 글 조각마다(전사 진행)
// o.nice = 작업 우선순위(1128 ④ — 0 보통 ~ 19 가장 낮음, core resPlan). 명령 줄은 그대로 두고 띄운 뒤 낮춘다
// o.bg = 백그라운드 등급(taskpolicy -b, 12/19 Light) — 띄운 뒤 그 자리에서 눌러 CPU·입출력을 함께 낮춘다. 되돌리기는 taskpolicy -B(관리자 없이 됨)
function bgSet(pid, on) { try { spawnSync('/usr/sbin/taskpolicy', [on ? '-b' : '-B', '-p', String(pid)]); } catch (_) { } }
function run(cmd, args, ms, o) {
  o = o || {};
  return new Promise(res => {
    let out = '', err = '', done = false;
    let ch; try { ch = spawn(cmd, args, { env: o.env ? Object.assign({}, process.env, o.env) : process.env, cwd: HOME }); } catch (e) { return res({ code: -1, out: '', err: String(e.message || e) }); }
    if (o.job) o.job.child = ch;
    if (o.nice > 0 && ch.pid) { try { os.setPriority(ch.pid, o.nice); if (o.job) o.job.nice = o.nice; } catch (_) { } }
    if (o.bg && ch.pid) { bgSet(ch.pid, true); if (o.job) o.job.bg = true; }
    const tm = setTimeout(() => { if (!done) { try { ch.kill('SIGTERM'); } catch (_) { } } }, ms || 120e3);
    ch.stdout.on('data', d => { out += d; if (out.length > 4e6) out = out.slice(-4e6); });
    ch.stderr.on('data', d => { err += d; if (err.length > 2e5) err = err.slice(-2e5); if (o.onErr) try { o.onErr(String(d)); } catch (_) { } });
    ch.stdin.on('error', () => { });
    if (o.input != null) ch.stdin.end(o.input); else ch.stdin.end();
    const fin = r => { if (done) return; done = true; clearTimeout(tm); if (o.job && o.job.child === ch) o.job.child = null; res(r); };
    ch.on('error', e => fin({ code: -1, out, err: String(e.message || e) }));
    ch.on('close', code => fin({ code: code == null ? -1 : code, out, err }));
  });
}
// 전사 길의 명령은 core 의 PIPE 표로만 만든다(여기서 명령 글을 따로 쓰지 않는다)
const runP = (key, v, ms, o) => { const a = PH.pipeArgv(key, v); return run(a[0], a.slice(1), ms, o); };
const has = name => spawnSync('/usr/bin/which', [name], { env: process.env }).status === 0;
const home = s => String(s).replace(/^~(?=\/|$)/, HOME);

/* ---------- 준비 상태 ---------- */
function driveFolder() {
  const cs = path.join(HOME, 'Library', 'CloudStorage');
  let ds = []; try { ds = fs.readdirSync(cs).filter(n => n.startsWith('GoogleDrive-')); } catch (_) { }
  for (const d of ds) for (const my of ['My Drive', '내 드라이브']) { const p = path.join(cs, d, my, PH.DRIVE_DIR); try { if (fs.statSync(p).isDirectory()) return p; } catch (_) { } }
  return '';
}
function modelPath(m) { return path.join(DIR, 'models', m.file); }
function modelOk(m) { if (!m || !m.file) return false; try { return fs.statSync(modelPath(m)).size > m.mb * 1e6 * 0.9; } catch (_) { return false; } }
// (1220) Qwen3 — 가상환경(qwen-venv)의 mlx-audio + 모델 캐시(qwen-hf). 둘 다 있어야 깔린 것
const QWEN_VENV = () => path.join(DIR, 'qwen-venv'), QWEN_HF = () => path.join(DIR, 'qwen-hf');
const qwenPy = () => path.join(QWEN_VENV(), 'bin', 'python');
function qwenOk() {
  try { if (!fs.statSync(qwenPy()).isFile()) return false; } catch (_) { return false; }
  const hub = path.join(QWEN_HF(), 'hub'); let ds = []; try { ds = fs.readdirSync(hub); } catch (_) { return false; }
  return ds.some(d => /Qwen3-ASR-1\.7B-8bit/i.test(d));
}
const modelUsable = m => PH.isQwen(m) ? qwenOk() : modelOk(m);
const installedModels = () => PH.MODELS.filter(modelUsable);
const whisperBin = () => PH.WHISPER_BINS.find(has) || '';
// 남은 공간(바이트). 시험은 PLAUDHUB_FAKE_FREE_FILE 의 숫자로 흉내 낸다
function freeBytes() {
  const f = process.env.PLAUDHUB_FAKE_FREE_FILE;
  if (f) { try { const v = +fs.readFileSync(f, 'utf8'); if (Number.isFinite(v)) return v; } catch (_) { } }
  try { const s = fs.statfsSync(DIR); return s.bavail * s.bsize; } catch (_) { return Infinity; }
}
function rmQuiet(...ps) { for (const p of ps) { try { fs.rmSync(p, { force: true, recursive: true }); } catch (_) { } } }
async function checkReady(settings) {
  const r = {};
  r.brew = fs.existsSync('/opt/homebrew/bin/brew') || fs.existsSync('/usr/local/bin/brew');
  r.node = +process.versions.node.split('.')[0] >= 20;
  r.ffmpeg = has('ffmpeg');
  r.whisper = !!whisperBin();
  r.model = modelUsable(PH.modelOf(settings && settings.model));
  r.qwen = qwenOk();
  st.models = installedModels().map(m => m.id);
  r.plaud = has('plaud');
  if (r.plaud) {
    const me = await run('plaud', ['me'], 60e3);   // 결과(계정 정보)는 버리고 됐는지만 본다
    r.login = me.code === 0;
    const v = await run('plaud', ['version'], 30e3); st.cli = (PH.stripAnsi(v.out).split('\n').find(l => /^plaud /.test(l)) || '').trim().slice(0, 40);
  } else r.login = false;
  r.drive = !!driveFolder();
  st.ready = r; st.lastReady = Date.now();
  return r;
}

/* ---------- 파이어베이스 (REST · 보안 규칙이 그대로 걸린다) ---------- */
async function idToken() {
  if (!st.tok) throw new Error('아직 연결 안 됨');
  if (st.idTok && Date.now() < st.idExp - 120e3) return st.idTok;
  const r = await fetch(TOKEN_URL + '?key=' + API_KEY, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(st.tok.rt) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { if (r.status === 400) { st.needPair = true; st.err = '로그인이 풀렸습니다 — 이 Mac 크롬에서 계기판 메뉴 › \'이 Mac 연결\' 을 다시 눌러 주세요'; } throw new Error('열쇠 갱신 실패 ' + r.status); }
  if (j.user_id !== st.tok.uid) throw new Error('다른 계정 열쇠');
  st.idTok = j.id_token; st.idExp = Date.now() + (+j.expires_in || 3600) * 1000; st.needPair = false; return st.idTok;
}
const DB = () => 'projects/' + PH.PROJECT + '/databases/(default)/documents';
const docName = (...seg) => DB() + '/plaud/' + st.tok.uid + (seg.length ? '/' + seg.join('/') : '');
async function fsCall(method, urlPath, body) {
  const t = await idToken();
  const r = await fetch(FS_HOST + '/v1/' + urlPath, { method, headers: { authorization: 'Bearer ' + t, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, j };
}
async function getDoc(...seg) { const r = await fsCall('GET', docName(...seg)); if (r.status === 404) return null; if (!r.ok) throw new Error('읽기 ' + r.status); return PH.fsDoc(r.j); }
// 칸 안에서 조건 하나(field op value)로 찾기 — 읽기 횟수를 아끼려고(통째 목록 대신)
async function queryColl(coll, field, op, value) {
  const v = value instanceof Date ? { timestampValue: value.toISOString() } : PH.fsEnc(value);   // 시각(at)은 파이어베이스 시각 값으로 견줘야 한다
  const r = await fsCall('POST', docName() + ':runQuery', { structuredQuery: { from: [{ collectionId: coll }], where: { fieldFilter: { field: { fieldPath: field }, op, value: v } } } });
  if (!r.ok) throw new Error(coll + ' 찾기 ' + r.status);
  const out = {}; for (const x of Array.isArray(r.j) ? r.j : []) if (x && x.document) { const o = PH.fsDoc(x.document); out[o.id] = o; }
  return out;
}
// 문서 여럿을 한 번에(없는 것은 빠짐)
async function getMany(coll, ids) {
  const out = {};
  for (let i = 0; i < ids.length; i += 100) {
    const r = await fsCall('POST', DB() + ':batchGet', { documents: ids.slice(i, i + 100).map(id => docName(coll, id)) });
    if (!r.ok) throw new Error(coll + ' 읽기 ' + r.status);
    for (const x of Array.isArray(r.j) ? r.j : []) if (x && x.found) { const o = PH.fsDoc(x.found); out[o.id] = o; }
  }
  return out;
}
async function listColl(coll) {
  const out = {}; let tok = '';
  for (let i = 0; i < 20; i++) {
    const r = await fsCall('GET', docName(coll) + '?pageSize=300' + (tok ? '&pageToken=' + encodeURIComponent(tok) : ''));
    if (!r.ok) throw new Error(coll + ' 읽기 ' + r.status);
    for (const d of r.j.documents || []) { const o = PH.fsDoc(d); out[o.id] = o; }
    tok = r.j.nextPageToken || ''; if (!tok) break;
  }
  return out;
}
// 한 줄 쓰기: fields 만 바꾸고(나머지 칸은 그대로) · serverAt 이면 at = 파이어베이스 시계 · pre = { updateTime } | { exists }
function upd(seg, fields, o) {
  o = o || {}; const f = {}; for (const k of Object.keys(fields)) f[k] = PH.fsEnc(fields[k]);
  const w = { update: { name: docName(...seg), fields: f }, updateMask: { fieldPaths: Object.keys(fields) } };
  if (o.serverAt) w.updateTransforms = [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }];
  if (o.pre) w.currentDocument = o.pre;
  if (o.del) w.updateMask.fieldPaths.push(...o.del);   // 마스크에만 있고 값이 없으면 그 칸을 지운다
  return w;
}
async function commit(writes) {
  const r = await fsCall('POST', DB() + ':commit', { writes });
  if (r.ok && r.j.commitTime) st.skew = Date.parse(r.j.commitTime) - Date.now();
  return r;
}
const serverNow = () => Date.now() + st.skew;

// 일감 맡기(P3 에서 씀) — 판단은 PH.tryClaim · renew · finish, 여기는 읽기 · 조건부 쓰기만
export const jobIO = {
  async read(id) { const r = await fsCall('GET', docName('job', id)); if (r.status === 404) return { job: null, ver: null, now: serverNow() };
    if (!r.ok) throw new Error('일감 읽기 ' + r.status); const j = PH.fsDoc(r.j); return { job: j, ver: j._ut, now: serverNow() }; },
  async write(id, patch, ver) {
    const r = await commit([upd(['job', id], patch, { serverAt: true, pre: ver ? { updateTime: ver } : { exists: false } })]);
    if (r.ok) return true; if (r.status === 400 || r.status === 409 || r.status === 412) return false;   // 그 사이 다른 Mac 이 바꿈
    throw new Error('일감 쓰기 ' + r.status);
  },
};

/* ---------- 소식 · 목록 · 요청 ---------- */
const doingNow = () => st.job ? PH.workLabel(st.job, Date.now()) + (st.drafting ? ' · AI 초안' : st.meeting ? ' · 회의록 정리' : '') : st.drafting ? 'AI 초안 만드는 중' : st.meeting ? '회의록 정리 중' : st.doing;
// 저장 공간(P3b): 남은 공간 · 깔린 모델 크기 · 일 폴더(임시 소리 · WAV)를 녹음별로 — 계기판 줄마다 · 합계 · 비우기
function diskNow() {
  const work = {};
  try { for (const f of fs.readdirSync(WORK())) { const k = f.split('.')[0]; if (!k) continue; let b = 0; try { b = fs.statSync(path.join(WORK(), f)).size; } catch (_) { } if (b > 0) work[k] = (work[k] || 0) + b; } } catch (_) { }
  let models = 0; for (const m of installedModels()) { if (PH.isQwen(m)) { models += m.mb * 1e6; continue; } try { models += fs.statSync(modelPath(m)).size; } catch (_) { } }
  const free = freeBytes();
  return { free: Number.isFinite(free) ? Math.round(free / 1e8) * 1e8 : -1, models, work };   // 소식이 1분마다 바뀌지 않게 남은 공간은 0.1GB 단위
}
// (P4e) 보안 규칙이 옛 판이면(소식 쓰기 403) P4 뒤 새 칸(PH.MAC_NEW)을 빼고 한 번 더 적고 Mac 카드에 알린다 — 11/25 '꺼짐' 으로 보인 일.
//   30분마다 다시 온전히 적어 본다(HB 가 규칙을 다시 붙이면 알림이 저절로 사라지게)
const RULES_RETRY_MS = 30 * 60e3;
async function beat(force) {
  const doing = doingNow(), err = [st.rulesOld || st.useWarn ? PH.RULES_OLD : '', st.err, st.warn, st.goneWarn, st.aiWarn, st.unread && st.key ? '드라이브 txt ' + st.unread + '개를 이 Mac 에서 읽지 못해 폰용 사본을 못 올렸습니다 — Finder 에서 HB-심방-전사 폴더를 오른쪽 클릭 › \'오프라인 사용 가능\' 으로 바꿔 주세요' : ''].filter(Boolean).join('\n'), disk = diskNow();
  const key = JSON.stringify([doing, st.ready, err, st.cli, st.models, st.listed, disk.free, disk.models, Object.entries(disk.work).map(([k, b]) => k + Math.round(b / 1e6)), !!st.ai, st.aim]);
  if (!force && key === st.sentKey && Date.now() - st.lastBeat < BEAT_MS) return;   // 같으면 5분마다(1204 — 예전 2분)
  if (!force && key !== st.sentKey && Date.now() - st.lastBeat < 50e3) return;   // 전사 중 'n분째' 는 1분에 한 번만
  const full = { doing, ready: st.ready, v: HELPER_VERSION, err: PH.clean(err, 300), cli: st.cli, models: st.models, disk, listed: st.listed, aik: !!st.ai, aim: st.aim };
  const slim = () => { const o = Object.assign({}, full, { err: PH.clean([PH.RULES_OLD].concat(err.split('\n').filter(x => x && x !== PH.RULES_OLD)).join('\n'), 300) }); for (const k of PH.MAC_NEW) delete o[k]; return o; };
  const tryFull = !st.rulesOld || Date.now() - st.rulesOld > RULES_RETRY_MS;
  const slimW = () => upd(['mac', st.mac], slim(), { serverAt: true, del: PH.MAC_NEW });   // 새 칸은 지운다(전에 적힌 aik 가 남아 있으면 옛 규칙이 문서째 거절)
  let r = await commit([tryFull ? upd(['mac', st.mac], full, { serverAt: true }) : slimW()]);
  if (tryFull && r.status === 403) { const r2 = await commit([slimW()]);
    if (r2.ok) { if (!st.rulesOld) log('알림', PH.RULES_OLD); st.rulesOld = Date.now(); r = r2; } }
  else if (tryFull && r.ok && st.rulesOld) { st.rulesOld = 0; st.sentKey = ''; log('보안 규칙 새 판 확인'); }
  if (!r.ok) throw new Error('소식 쓰기 ' + r.status + (r.status === 403 ? ' (보안 규칙을 붙였는지 확인)' : ''));
  st.lastBeat = Date.now(); st.sentKey = key;
}
async function refreshList(settings) {
  st.lastList = Date.now();   // 실패해도 다음은 10분 뒤 — CLI 를 30초마다 두드리지 않게
  if (!st.ready.plaud || !st.ready.login) return;
  st.doing = '목록 읽는 중';   // 1204: 소식을 따로 쓰지 않는다(10분마다 두 번 쓰던 것)
  const s = PH.settingsOf(settings), out = await run('plaud', ['recent', '--days', String(s.days)], 120e3);
  if (out.code === 2) { st.ready.login = false; st.err = 'PLAUD 로그인이 풀렸습니다 — 준비 상태에서 \'로그인\' 을 눌러 주세요'; return; }
  if (out.code !== 0) { st.err = 'PLAUD 목록을 읽지 못했습니다 (끝 번호 ' + out.code + ')'; return; }
  const p = PH.parseRecent(out.out);
  if (!p.ok) { st.err = '멈춤: ' + p.err + (st.cli ? ' — ' + st.cli : '') + '\n짐작해 계속하지 않습니다. 도우미를 고칠 때까지 목록을 쓰지 않습니다.'; return; }
  const cache = readJson('cache.json', {}), rows = [];
  let calls = 0;
  for (const r of p.rows) {
    let c = cache[r.id];
    if (!c || c.d !== r.d || c.n !== r.name || typeof c.p !== 'boolean') {   // 제목이 바뀌면(PLAUD 가 전사하며 'MM-DD …' 로 고침) 전사가 생겼는지 다시 봄
      if (calls++ >= FILE_CALLS) continue;   // 한 번에 너무 많이 묻지 않는다 — 다음 차례에 마저
      const f = await run('plaud', ['file', r.id], 60e3), q = PH.parseFileDetail(f.out);
      if (f.code !== 0 || !q.ok || q.id !== r.id) { st.err = '멈춤: ' + (q.ok ? '녹음 정보를 읽지 못했습니다' : q.err) + (st.cli ? ' — ' + st.cli : ''); return; }
      c = cache[r.id] = { t: q.t, c: q.c, d: q.d, n: r.name, p: !!q.p };
    }
    rows.push({ id: r.id, name: r.name, t: c.t, c: c.c, d: r.d, p: !!c.p });
  }
  writeJson('cache.json', cache);
  // (1204) PLAUD 목록이 지난번과 같으면 계정의 녹음 줄을 다시 읽지 않는다(예전 10분마다 기간 안 줄 전부 — 두 Mac 하루 수천 읽기). 하루 한 번은 전부
  const fp = PH.recFp(rows, s.days);
  if (st.recs && fp === st.recFp && Date.now() - st.recFull < REC_FULL_MS()) { st.lastList = Date.now(); st.listed = serverNow(); return; }
  // 계정의 녹음 줄은 기간 안(+하루)만 읽는다 — 통째로 읽으면 쌓인 옛 줄까지 10분마다 읽게 된다
  const from = serverNow() - s.days * 86400e3, old = await queryColl('rec', 'c', 'GREATER_THAN_OR_EQUAL', Math.floor(from - 86400e3)), plan = PH.recPlan(old, rows, from);
  const writes = plan.put.map(x => upd(['rec', x.id], x.v)).concat(plan.del.map(id => ({ delete: docName('rec', id) })));
  for (let i = 0; i < writes.length; i += 400) { const r = await commit(writes.slice(i, i + 400)); if (!r.ok) throw new Error('녹음 줄 쓰기 ' + r.status); }
  const now = {}; for (const id of Object.keys(old)) if (!plan.del.includes(id)) now[id] = old[id];
  for (const x of plan.put) now[x.id] = Object.assign({ id: x.id }, x.v);
  st.recs = now;   // 맡을 일감을 고를 때 쓴다(다시 읽지 않게)
  st.err = plan.held ? 'PLAUD 에서 녹음 ' + plan.held + '개가 한꺼번에 사라져 계정에서 지우지 않았습니다 — 확인해 주세요' : '';
  st.lastList = Date.now(); st.listed = serverNow();   // 계기판 '목록 읽은 때'
  st.recFp = plan.held ? '' : fp; st.recFull = Date.now();
  // (1204) '끝난 것' 기억을 목록마다 비우지 않는다 — 다른 Mac 의 다시 전사 · 지우기는 일감 '바뀐 것만' 읽기(readJobs)가 알려 준다(그 쓰기도 at 을 새로 찍음)
  // (1212) 새 녹음 알림 — 계정에 처음 쓴 줄 중 하루 안의 것(첫 목록 · 한꺼번에 많이는 core newPushes 가 거름). 키워드에 걸리면 전사 대기도
  if (PH.newPushes) for (const x of PH.newPushes(old, plan.put, s, serverNow())) { pushSend('new', x.id, now[x.id]); if (x.wait) pushSend('wait', x.id, now[x.id]); }   // 녹음별 줄(pushSend)이 차례를 지킨다 — 늦게 닿은 '새 녹음' 이 '전사 대기' · '전사 중' 을 닫지 않게
  log('목록', rows.length + '개 · 새로 씀 ' + plan.put.length + ' · 지움 ' + plan.del.length);
}
async function doCmds(settings) {
  // 새 요청만 찾는다(대개 0개 — 읽기 한 번)
  const cmds = Object.values(await queryColl('cmd', 'st', 'EQUAL', 'new')).filter(c => PH.cmdFor(c, st.mac, serverNow())).sort((a, b) => (a.at || 0) - (b.at || 0));
  let did = 0;
  for (const c of cmds) {
    const I = PH.INSTALLS[c.what];
    if (st.job && !PH.CMD_WHILE_BUSY.includes(c.what)) continue;   // 전사 · 시험 중에는 미룬다('기다림' 으로 남음)
    // 먼저 '하는 중' 으로 — 그 사이 같은 요청을 두 번 집지 않게(읽은 판 그대로일 때만)
    const took = await commit([upd(['cmd', c.id], { st: 'run' }, { pre: { updateTime: c._ut } })]); if (!took.ok) continue;
    did++;
    if (c.what === 'mtest') { startTest(c, settings); continue; }   // 오래 걸린다 — 뒤에서 돌고, 끝나면 요청 칸에 적는다
    st.doing = I.title + ' 하는 중'; await beat(true).catch(() => { });
    let res;
    try { res = await runCmd(c, I, settings); } catch (e) { res = { ok: false, log: String(e.message || e) }; }
    await commit([upd(['cmd', c.id], { st: res.ok ? 'ok' : 'fail', log: PH.clean(res.log, 600) })]).catch(() => { });
    log('요청', c.what, res.ok ? '됨' : '실패');
    st.doing = '쉼';
    if (res.restart) { await beat(true).catch(() => { }); log('새 도우미로 다시 시작'); process.exit(0); }
    await checkReady(settings); await beat(true).catch(() => { });
  }
  return did;   // 처리한 요청 수 — 하나라도 있으면 차례가 설정을 새로 읽는다
}
// (1220) Qwen3 설치 — 가상환경 만들기 → mlx-audio 깔기 → 모델 미리 받기(HF 캐시는 plaudhub 폴더 안에). sudo 없음
async function installQwen() {
  const py3 = ['/opt/homebrew/bin/python3', '/usr/local/bin/python3', '/usr/bin/python3'].find(x => fs.existsSync(x)) || 'python3';
  fs.mkdirSync(DIR, { recursive: true });
  if (!fs.existsSync(qwenPy())) {
    const v = await run(py3, ['-m', 'venv', QWEN_VENV()], 10 * 60e3);
    if (v.code !== 0) return { ok: false, log: '가상환경을 만들지 못했습니다 (' + v.code + ')\n' + (v.err || '').slice(-300) };
  }
  const pip = await run(qwenPy(), ['-m', 'pip', 'install', '-U', 'mlx-audio'], 60 * 60e3);
  if (pip.code !== 0) return { ok: false, log: 'mlx-audio 를 깔지 못했습니다 (' + pip.code + ')\n' + (pip.err || '').slice(-300) };
  const repo = (PH.MODELS.find(m => PH.isQwen(m)) || {}).repo;
  const dl = await run(qwenPy(), ['-c', 'from huggingface_hub import snapshot_download; snapshot_download(' + JSON.stringify(repo) + ')'], 60 * 60e3, { env: { HF_HOME: QWEN_HF() } });
  if (dl.code !== 0 || !qwenOk()) return { ok: false, log: 'Qwen3 모델을 받지 못했습니다 (' + dl.code + ')\n' + (dl.err || '').slice(-300) };
  log('Qwen3 설치 됨');
  return { ok: true, log: '' };
}
async function runCmd(c, I, settings) {
  if (c.what === 'check') { await checkReady(settings); return { ok: true, log: '' }; }
  if (c.what === 'kick') return takeKick(c.arg || '', settings);   // 지금 시작 — 시작될 때까지 들고 있다(1204)
  if (c.what === 'rmtxt' || c.what === 'redo') return dropTxt(c.arg, c.what === 'redo');
  if (c.what === 'clean') {   // 비우기 — 전사 · 시험 중이면 먼저 멈추고(그 일감은 실패 '임시 파일을 비움' → 한 시간 뒤 다시) 일 폴더를 비운다
    const J = st.job; if (J) { stopJob(J, 'clean'); for (let i = 0; i < 60 && st.job === J; i++) await new Promise(r => setTimeout(r, 250)); }
    rmQuiet(WORK()); log('임시 파일 비움', J ? '(하던 ' + (J.kind === 'test' ? '모델 시험' : '전사') + ' 멈춤)' : '');
    return { ok: true, log: '' };
  }
  if (c.what === 'rmmodel') {   // 안 쓰는 모델 지우기 — 기본·키워드 연결 모델은 지우지 않는다(지우면 전사가 멈춤)
    if (!PH.canRemoveModel(c.arg, settings)) return { ok: false, log: '지금 쓰는 모델은 지울 수 없습니다' };
    const m = PH.MODELS.find(x => x.id === c.arg);
    if (PH.isQwen(m)) rmQuiet(QWEN_VENV(), QWEN_HF()); else rmQuiet(modelPath(m), modelPath(m) + '.part');
    log('모델 지움', m.id);
    return { ok: true, log: '' };
  }
  if (c.what === 'qwen' || (c.what === 'model' && PH.isQwen(PH.modelOf(c.arg)))) return installQwen();   // (1220) Qwen3 설치
  if (c.what === 'refresh') { st.lastList = 0; st.recFp = ''; st.jobFull = 0; await refreshList(settings); st.lastJob = 0; return { ok: !st.err, log: st.err }; }   // 목록 새로 읽기 = 녹음 줄 · 일감 전부 대조
  if (c.what === 'update') {
    const r = await fetch(SITE + 'helper.mjs', { cache: 'no-store' }); const t = await r.text();
    if (!r.ok || !/export const HELPER_VERSION = 'h\. /.test(t)) return { ok: false, log: '새 도우미 파일을 받지 못했습니다' };
    await fetchCore(); await loadCare(true).catch(e => log('심방 노트 규격 새로 받기 실패', String(e.message || e)));
    const p = fileURLToPath(import.meta.url); fs.writeFileSync(p + '.new', t); fs.renameSync(p + '.new', p);
    return { ok: true, log: '', restart: true };
  }
  if (c.what === 'model') {
    const m = PH.MODELS.find(x => x.id === c.arg); if (!m) return { ok: false, log: '모르는 모델' };
    fs.mkdirSync(path.join(DIR, 'models'), { recursive: true });
    const dst = modelPath(m), part = dst + '.part';
    const r = await runP('model', { part, url: PH.modelUrl(m) }, 60 * 60e3);
    let sz = 0; try { sz = fs.statSync(part).size; } catch (_) { }
    if (r.code !== 0 || sz < m.mb * 1e6 * 0.9) { try { fs.unlinkSync(part); } catch (_) { } return { ok: false, log: '받지 못했습니다 (' + r.code + ')\n' + r.err }; }
    fs.renameSync(part, dst); return { ok: true, log: '' };
  }
  const argv = I.argv.map(home), r = await run(argv[0], argv.slice(1), (I.mins || 5) * 4 * 60e3);
  return { ok: r.code === 0, log: (r.err || '') + '\n' + (r.out || '').slice(-300) };
}

/* ---------- 받기 → 전사 → 드라이브 (P3) ----------
   한 Mac 은 한 번에 하나(st.job). 맡기(tryClaim)는 차례(tick) 안에서 짧게, 긴 일은 뒤에서 돌고 차례는 그대로 2분 소식 · 요청을 이어 간다.
   ⚠️ 기록(log)에는 녹음 번호 · 걸린 시간 · 짧은 까닭만 — 제목 · 전사 글 · 음성 주소는 남기지 않는다. */
class Fail extends Error { }
const RENEW_MS = () => envMs('PLAUDHUB_RENEW_MS', PH.RENEW_MS);
// (1204) 읽기 간격 — 값은 core 한 곳. 시험만 짧게(시험은 시각을 되돌려 '31분 소식 없음' 을 흉내 내 — 바뀐 것만 읽기로는 못 본다)
const SET_MS = () => envMs('PLAUDHUB_SET_MS', PH.SET_MS), JOB_FULL_MS = () => envMs('PLAUDHUB_JOB_FULL_MS', PH.JOB_FULL_MS), REC_FULL_MS = () => envMs('PLAUDHUB_REC_FULL_MS', PH.REC_FULL_MS);

// 맡은 시각을 새로 찍는다 — 잃었거나(다른 Mac 이 이어받음) HB 가 뺐으면 곧바로 멈춘다. 새로 찍지 못한 채 맡김이 풀릴 때가 다가오면 스스로 멈춘다
async function keep(J) {
  for (let i = 0; i < 3 && !J.stop; i++) {
    try {
      const r = await PH.renew(jobIO, J.id, st.mac, J.step);
      if (r.ok) { J.okAt = Date.now(); return true; }
      if (r.why) { stopJob(J, r.why); return false; }
    } catch (e) { log('맡김 새로 찍기 실패', J.id, String(e.message || e)); break; }
  }
  if (!J.stop && Date.now() - J.okAt > PH.LEASE_MS - 2 * RENEW_MS()) stopJob(J, 'lost');
  return false;
}
function stopJob(J, why) { if (J.stop) return; J.stop = why; if (J.child) { try { J.child.kill('SIGTERM'); } catch (_) { } } }
const alive = J => { if (J.stop) throw new Error('멈춤'); };
// (1206-2) 단계 알림 — 단계를 바꾼 그 자리에서 알림 서버에 한 건(갈래 · 제목 앞 글자 셋 · 녹음 번호만, core pushEv).
//   기다리지 않고, 못 보내도 일은 그대로. 기록에는 갈래 · 상태 번호만(제목 ✗)
function pushSend(k, id, rec) {   // 보낸 뒤 끝나는 약속을 돌려준다(차례가 필요한 곳만 기다림)
  const url = PUSH_ENV != null ? PUSH_ENV : PH.PUSH_URL;
  if (!url || url === 'off' || !PH.pushEv) return;
  const ev = PH.pushEv(k, id, rec || (st.recs && st.recs[id])); if (!ev) return;
  return PH.chainBy(pushQ, id, async () => {   // (1212 Codex 리뷰) 같은 녹음의 알림은 부른 차례대로 하나씩 — 새 녹음 → 전사 대기 → 전사 중
    const t = await idToken(), ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 20e3);
    try { const r = await fetch(url + '/ev', { method: 'POST', headers: { authorization: 'Bearer ' + t, 'content-type': 'application/json' }, body: JSON.stringify(ev), signal: ctl.signal });
      if (!r.ok && r.status !== 404) log('알림 못 보냄', k, r.status); } finally { clearTimeout(tm); }
  }).catch(() => { });
}
const pushQ = {};
async function setStep(J, step) { J.step = step; J.pct = null; if (!(await keep(J))) { if (!J.stop) stopJob(J, 'lost'); } alive(J); beat(true).catch(() => { }); }

// 음성 받기: plaud audio → 24시간 주소(글에서만 읽고 버림) → curl 이 표준 입력으로 받아 ogg 로
async function fetchAudio(J, ogg, durSec) {
  const a = await runP('audio', { id: J.id }, 90e3, { job: J }); alive(J);
  if (a.code === 2) throw new Fail('PLAUD 로그인이 풀림');
  if (a.code !== 0) throw new Fail('음성 주소를 받지 못함 (끝 번호 ' + a.code + ')');
  const u = PH.parseAudioUrl(a.out); if (!u.ok) throw new Fail(u.err);
  const c = await runP('get', { ogg }, Math.max(30 * 60e3, (+durSec || 0) * 1000), { job: J, input: PH.curlConf(u.url) }); alive(J);
  if (c.code !== 0) throw new Fail('소리를 받지 못함 (curl ' + c.code + ')');
  let sz = 0; try { sz = fs.statSync(ogg).size; } catch (_) { }
  if (sz < 1000) throw new Fail('받은 소리 파일이 비었음');
}
async function toWav(J, key, v) {
  const r = await runP(key, v, 60 * 60e3, { job: J, nice: (J.plan || {}).nice }); alive(J);
  if (r.code !== 0) throw new Fail('소리 바꾸기 실패 (ffmpeg ' + r.code + ')');
  let sz = 0; try { sz = fs.statSync(v.wav).size; } catch (_) { }
  if (sz < 1000) throw new Fail('바꾼 소리 파일이 비었음');
  return Math.max(1, Math.round((sz - 44) / 32000));   // 16kHz 모노 16비트 = 1초 32000바이트
}
// (1220) Qwen3 전사 — MLX 엔진. 진행률은 없어 pct 는 비움. 실패하면 Fail(부르는 쪽이 기본 whisper 로 폴백)
async function sttQwen(J, m, wav, outBase, secs) {
  if (!qwenOk()) throw new Fail('Qwen3 가 아직 설치 안 됨');
  J.pct = null;
  const P = J.plan || PH.resPlan(PH.RES_DEFAULT, os.cpus().length);
  const ms = Math.max(60 * 60e3, secs * 2000 + 30 * 60e3) * P.slow;
  rmQuiet(outBase + '.txt');
  const r = await runP('qwen', { py: qwenPy(), repo: m.repo, wav, out: outBase }, ms,
    { job: J, nice: P.nice, bg: P.bg, env: { HF_HOME: QWEN_HF() } }); alive(J);
  if (r.code !== 0) throw new Fail('전사 실패 (Qwen3 ' + r.code + ')');
  let text = ''; try { text = fs.readFileSync(outBase + '.txt', 'utf8'); } catch (_) { }
  text = PH.cleanText(text); if (!text) throw new Fail('전사 글이 비었음 (Qwen3)');
  J.usedModel = m.id;
  return text;
}
// fb = 폴백 whisper 모델(Qwen3·키워드 모델이 실패/미설치면 기본 모델로 — 전사가 멈추지 않게). 모델 시험은 fb 없이 불러 그 모델 그대로 잰다
async function stt(J, m, wav, outBase, secs, fb) {
  if (PH.isQwen(m)) {
    try { return await sttQwen(J, m, wav, outBase, secs); }
    catch (e) { if (J.stop || !fb || PH.isQwen(fb) || !modelOk(fb)) throw e;
      log('Qwen3 실패 — 기본 모델로 다시', J.id, PH.clean(e.message, 80));
      return stt(J, fb, wav, outBase, secs); }
  } else if (!modelOk(m)) {
    if (!fb || fb.id === m.id || !modelUsable(fb)) throw new Fail('전사 모델이 아직 설치 안 됨 (' + m.label + ')');
    log('키워드 모델 미설치 — 기본 모델로', J.id, m.id);
    return stt(J, fb, wav, outBase, secs);
  }
  const bin = whisperBin(); if (!bin) throw new Fail('whisper.cpp 가 없음');
  J.pct = null;
  const P = J.plan || PH.resPlan(PH.RES_DEFAULT, os.cpus().length);   // 전사 힘(1128 ④) — 일꾼 수 · 우선순위 · 시간 제한 배수
  const ms = Math.max(60 * 60e3, secs * 2000 + 30 * 60e3) * P.slow;
  const onErr = s => { const p = PH.parseProgress(s); if (p != null) J.pct = p; };
  let r = await runP('stt', { bin, model: modelPath(m), wav, out: outBase, t: P.t, gpu: P.gpu }, ms,
    { job: J, nice: P.nice, bg: P.bg, onErr }); alive(J);
  if (r.code !== 0 && P.gpu === false && /unknown|unrecognized|invalid/i.test(r.err || '')) {   // 옛 whisper 판이 --no-gpu 를 모르면 GPU 켜고 다시(백그라운드 등급은 그대로)
    log('whisper 가 --no-gpu 를 몰라 GPU 로 다시', J.id);
    r = await runP('stt', { bin, model: modelPath(m), wav, out: outBase, t: P.t, gpu: true }, ms,
      { job: J, nice: P.nice, bg: P.bg, onErr }); alive(J);
  }
  if (r.code !== 0) throw new Fail('전사 실패 (whisper ' + r.code + ')');
  let text = ''; try { text = fs.readFileSync(outBase + '.txt', 'utf8'); } catch (_) { }
  text = PH.cleanText(text); if (!text) throw new Fail('전사 글이 비었음');
  J.usedModel = m.id;
  return text;
}

// 맡을 일감 찾기 — 쉬는 동안 JOB_MS 마다. 고른 녹음 중 오래된 것부터, 맡으면 뒤에서 돌린다
/* ---------- 드라이브 폴더 (P3b — 이름 = PLAUD 제목, 같은 녹음인지는 머리말 첫 줄의 녹음 ID) ---------- */
// { 녹음번호: 파일 이름 } — 폴더의 txt 머리를 읽는다(작은 글이라 매번 훑어도 가볍다). 숨은 · 임시 파일은 뺀다
function driveIndex(drive) {
  const files = [], heads = {}, names = new Set();
  let fl = []; try { fl = fs.readdirSync(drive); } catch (_) { return { files, heads, names, map: {} }; }
  const evict = process.env.PLAUDHUB_EVICT ? new RegExp(process.env.PLAUDHUB_EVICT) : null;   // 시험: '온라인 전용' 파일 흉내(내용을 못 읽음)
  for (const f of fl) {
    names.add(f.toLowerCase());
    if (f.startsWith('.') || !f.toLowerCase().endsWith('.txt')) continue;
    files.push(f);
    if (evict && evict.test(f)) continue;
    let head = ''; try { const fd = fs.openSync(path.join(drive, f), 'r'), b = Buffer.alloc(160); const n = fs.readSync(fd, b, 0, 160, 0); fs.closeSync(fd); head = b.slice(0, n).toString('utf8'); } catch (_) { }
    const m = /^PLAUD 녹음 ID: ([A-Za-z0-9_]{8,64})\s/.exec(head + '\n'); if (m) heads[f] = m[1];
  }
  return { files, heads, names, map: readJson('names.json', {}) };
}
// 이 녹음의 드라이브 txt — 머리말을 못 읽어도(온라인 전용) 이름으로 찾는다(core locateTxt)
const locate = (D, id) => PH.locateTxt(id, st.recs && st.recs[id], D.files, D.heads, D.map);
function rememberName(id, file) { const m = readJson('names.json', {}); if (file) m[id] = file; else delete m[id]; writeJson('names.json', m); }
// 다 쓴 일 폴더 파일을 드라이브로 한 번에 옮김(반쯤 쓴 파일이 동기화되지 않게) — 같은 이름이 있으면 ' (2)'
function placeTxt(drive, part, rec, id, src) {
  const { names } = driveIndex(drive), name = PH.uniqueName(PH.txtBase(Object.assign({ id }, rec), src), names), final = path.join(drive, name);
  try { fs.renameSync(part, final); }
  catch (e) { if (e.code !== 'EXDEV') throw e; const tmp = path.join(drive, '.' + id + '.txt.part'); fs.copyFileSync(part, tmp); fs.renameSync(tmp, final); }
  rememberName(id, name);
  return name;
}
// 잠근 사본 올리기(폰 · 패드에서 복사 · 받기) — 키가 이 Mac 에 있을 때만. 글은 잠근 채로만 나간다
const upDone = () => new Set(readJson('uploaded.json', []));
async function uploadTxt(id, body) {
  if (!st.key) return false;
  const e = await PH.encText(st.key, body);
  if (e.c.length > PH.TXT_MAX) { log('잠근 사본이 너무 커 올리지 않음', id); return false; }
  const r = await commit([upd(['txt', id], { c: e.c, iv: e.iv, v: 1 })]);
  if (!r.ok) { log('잠근 사본 올리기 실패', id, r.status); return false; }
  const u = upDone(); u.add(id); writeJson('uploaded.json', [...u].slice(-2000));
  return true;
}
// 쉬는 동안: PLAUD 제목이 바뀐 · P3 때 이름(f_….txt)인 파일 이름 고치기 + 잠근 사본이 없는 것 올리기(한 번에 몇 개씩)
async function syncDrive(drive) {
  st.lastSync = Date.now();
  if (!drive || !st.recs) return;
  const D = driveIndex(drive), up = st.key ? upDone() : null, evict = process.env.PLAUDHUB_EVICT ? new RegExp(process.env.PLAUDHUB_EVICT) : null;
  let renamed = 0, sent = 0, unread = 0; const found = {};
  for (const id of Object.keys(st.recs)) {
    const loc = locate(D, id); if (!loc) continue;
    found[id] = loc.file;
    const cur = loc.file, base = PH.txtBase(Object.assign({ id }, st.recs[id]), PH.isPName(cur) ? 'p' : 'w');   // PLAUD 전사문 파일은 'p' 꼴 그대로
    // 이름 바꾸기: 이 녹음이 틀림없을 때만(머리말 · 기억한 이름 · 녹음번호.txt). 바꾼 이름은 기억해 둔다(머리말을 못 읽어도 다음에 찾게)
    if (loc.sure && !PH.nameFits(cur, base) && renamed < 20) {
      D.names.delete(cur.toLowerCase()); const to = PH.uniqueName(base, D.names);
      try { fs.renameSync(path.join(drive, cur), path.join(drive, to)); D.names.add(to.toLowerCase()); D.files.splice(D.files.indexOf(cur), 1, to); if (D.heads[cur]) { D.heads[to] = D.heads[cur]; delete D.heads[cur]; } found[id] = to; rememberName(id, to); renamed++; }
      catch (_) { D.names.add(cur.toLowerCase()); }
    } else if (D.map[id] !== cur) rememberName(id, cur);   // 이름으로만 알아본 것도 기억 — PLAUD 가 제목을 바꿔도(전사하며 'MM-DD …') 계속 찾게
    if (up && !up.has(id) && sent < 5) {
      let body = ''; try { if (evict && evict.test(found[id])) throw new Error('온라인 전용'); body = PH.txtBody(fs.readFileSync(path.join(drive, found[id]), 'utf8')); } catch (_) { unread++; continue; }
      if (body.trim() && await uploadTxt(id, body)) sent++;
    }
  }
  if (renamed || sent) log('드라이브 정리', '이름 ' + renamed + ' · 잠근 사본 ' + sent);
  st.unread = unread;   // 내용을 못 읽은 파일(구글 드라이브 '온라인 전용') — 폰 사본을 못 올림 → Mac 카드에 알림
  // 드라이브에서 지운 것: 끝난 녹음인데 어떤 길로도 파일을 못 찾음 → gone(다시 전사하지 않음). 다시 생기면 지움
  const missing = [...st.done].filter(id => st.recs[id] && !found[id] && !st.gone.has(id));
  if (missing.length) {
    const js = await getMany('job', missing), real = missing.filter(id => js[id] && js[id].st === 'done' && !js[id].gone);
    missing.forEach(id => { if (js[id] && js[id].gone) st.gone.add(id); });
    const p = PH.gonePlan(real, js, st.mac);   // (1231) 전사한 Mac 만 '없음' 판정
    st.goneWarn = p.held ? '드라이브 폴더에서 끝난 전사 파일 ' + p.held + '개가 한꺼번에 안 보여 \'드라이브에 없음\' 으로 적지 않았습니다 — 드라이브 앱을 확인해 주세요' : '';
    if (p.set.length) { const r = await commit(p.set.map(id => upd(['job', id], { gone: true }, { serverAt: true }))); if (r.ok) { p.set.forEach(id => st.gone.add(id)); log('드라이브에 없음', p.set.length + '개'); } }
  } else st.goneWarn = '';
  // 있는데 '없음' 으로 적힌 것 지우기 — 이 Mac 이 적은 것 · 처음 보는 끝난 녹음은 한 번 읽어 확인(전 판이 잘못 적은 것도 풀림)
  const check = [...st.done].filter(id => found[id] && (st.gone.has(id) || !st.okSeen.has(id)));
  if (check.length) {
    const js = await getMany('job', check), back = check.filter(id => js[id] && js[id].gone === true);
    check.forEach(id => st.okSeen.add(id));
    if (back.length) { const r = await commit(back.map(id => upd(['job', id], { gone: false }, { serverAt: true }))); if (r.ok) { back.forEach(id => st.gone.delete(id)); log('드라이브에 있음으로 되돌림', back.length + '개'); } }
    check.forEach(id => { if (!back.includes(id)) st.gone.delete(id); });
  }
}
// txt 지우기 · 다시 전사(P3c) — 드라이브 파일(머리말 ID) · 잠근 사본을 지우고 일감을 새로 씀(지우기 = 뺌, 다시 = 고름). PLAUD 원본은 그대로
// keep = whisper → PLAUD 전사로 저절로 바꿀 때(1204): 이미 있는 AI 초안 · 그 상태(dr) · 고른 지침(gd)을 그대로 둔다 — 같은 녹음의 초안을 또 만들지 않게(OpenAI 비용)
async function dropTxt(id, again, keep) {
  if (!PH.ID_RE.test(String(id || ''))) return { ok: false, log: '녹음 번호가 이상합니다' };
  const drive = driveFolder(); if (!drive) return { ok: false, log: '이 Mac 에서 드라이브 폴더를 찾지 못했습니다' };
  const loc = locate(driveIndex(drive), id);
  if (loc) { try { fs.rmSync(path.join(drive, loc.file)); } catch (e) { return { ok: false, log: '드라이브 파일을 지우지 못했습니다' }; } }
  rememberName(id, '');
  // (P4) 이미 대기함에 넣은 녹음은 그 표시(sent)와 초안을 남긴다 — 다시 전사해도 초안을 또 만들어 두 번 넣지 않게. 아니면 낡은 초안을 지운다
  const j0 = (await getMany('job', [id]))[id] || {}, sent = j0.dr === 'sent', hold = sent || !!(keep && j0.dr), jf = { pick: PH.fsEnc(again ? 'in' : 'out') };
  if (hold) jf.dr = PH.fsEnc(j0.dr); if (keep && j0.gd) jf.gd = PH.fsEnc(j0.gd);
  const r = await commit([{ delete: docName('txt', id) }].concat(hold ? [] : [{ delete: docName('draft', id) }], [{ update: { name: docName('job', id), fields: jf }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }]));   // 일감은 통째로 새로(단계 · 맡은 Mac · gone 을 지움) · at = 파이어베이스 시계(다른 Mac 이 '바뀐 것' 으로 앎)
  if (!r.ok) return { ok: false, log: '계정에 적지 못했습니다 ' + r.status };
  st.done.delete(id); st.gone.delete(id); st.okSeen.delete(id);
  if (st.jobs) { const nj = { id, pick: again ? 'in' : 'out' }; if (hold) nj.dr = j0.dr; if (keep && j0.gd) nj.gd = j0.gd; st.jobs[id] = nj; }   // 일감 기억도 새로(같은 차례에 맡을 수 있게)
  const u = upDone(); if (u.delete(id)) writeJson('uploaded.json', [...u]);
  if (again) { st.lastJob = 0; st.kicks[id] = serverNow(); }
  log(again ? '다시 전사 — 지움' : '전사 txt 지움', id);
  return { ok: true, log: '' };
}

// [지금] · [모두 지금 시작](1204) — 예전에는 이 Mac 이 모르는 녹음(다른 Mac 이 방금 계정에 적은 것)이면 요청을 버렸다(자기 목록은 10분마다).
//   이제 모르는 녹음은 계정의 녹음 줄을 그 자리에서 읽어 오고, '모두'(번호 없음)면 기간 안 녹음 줄을 한 번 읽어 모르는 것을 더한다.
//   누른 녹음은 시작될 때까지 st.kicks 에 든다(core kickAdd · kickPrune) — 그 녹음만 PLAUD 전사 기다림 · 실패 뒤 기다림을 건너뛴다
async function takeKick(arg, settings) {
  if (arg && !PH.ID_RE.test(arg)) return { ok: false, log: '녹음 번호가 이상합니다' };
  if (arg && !(st.recs && st.recs[arg])) { const r = await getDoc('rec', arg).catch(() => null); if (r) st.recs = Object.assign(st.recs || {}, { [arg]: r }); }
  if (!arg) { st.jobFull = 0; await recsAdd(settings).catch(e => log('녹음 줄 읽기 실패', String(e.message || e))); }   // '모두' 는 일감도 전부 대조(낡은 계기판이 at 없이 고른 것까지)
  st.kicks = PH.kickAdd(st.kicks, arg, serverNow());
  st.lastJob = 0; st.lastDraft = 0;   // 다음 차례를 기다리지 않고 바로(이 차례 안에서)
  log('지금 시작 요청', arg || '고른 녹음 모두');
  return { ok: true, log: '' };
}
// 기간 안 녹음 줄을 계정에서 읽어 이 Mac 이 모르는 것만 더한다(지우지는 않음 — 지우기는 목록 읽기 refreshList 몫)
async function recsAdd(settings) {
  const s = PH.settingsOf(settings), from = serverNow() - s.days * 86400e3, got = await queryColl('rec', 'c', 'GREATER_THAN_OR_EQUAL', Math.floor(from - 86400e3));
  const R = Object.assign({}, st.recs || {}); for (const [id, r] of Object.entries(got)) if (!R[id]) R[id] = r;
  st.recs = R;
}
// 끝난 것으로 기억한 녹음은 일감을 다시 읽지 않으므로 '끝남' 표시만 채워 넘긴다 — 안 그러면 키워드 녹음은 '새 일감' 으로 보여
//   3분마다 맡기(tryClaim)가 그 일감을 하나씩 다시 읽었다(1204 에서 찾음)
function doneMarks(jobs) { const J = Object.assign({}, jobs || {}); for (const id of st.done) if (!J[id]) J[id] = { id, st: 'done' }; return J; }

// (1204) 일감 읽기 — 처음 · 하루 한 번(+ [모두 지금 시작] · 목록 새로 읽기)만 기간 안 녹음의 일감 전부, 그 사이에는 '지난번 이후 at 이 바뀐 것만'(core jobsApply 위 설명).
//   새로 안 녹음(목록 · [지금] 으로 더해진 것)은 그 일감만 한 번 읽는다. 읽은 것으로 '끝난 것' 기억을 맞춘다 — 다시 전사 · 지우기로 되돌아간 것은 지운다
async function readJobs() {
  const now = serverNow(), full = !st.jobs || Date.now() - st.jobFull > JOB_FULL_MS();
  let got;
  if (full) { const ids = Object.keys(st.recs); got = ids.length ? await getMany('job', ids) : {}; st.jobKnown = new Set(ids); st.jobFull = Date.now(); }
  else {
    got = await queryColl('job', 'at', 'GREATER_THAN', new Date(PH.jobSince(st.jobSeen)));
    const miss = Object.keys(st.recs).filter(id => !st.jobKnown.has(id) && !(id in got));
    if (miss.length) Object.assign(got, await getMany('job', miss));
    miss.forEach(id => st.jobKnown.add(id));
  }
  const a = PH.jobsApply(st.jobs, got, full);
  st.jobs = a.cache; st.jobSeen = now;
  for (const id of a.done) st.done.add(id);
  for (const id of a.undone) { st.done.delete(id); st.okSeen.delete(id); st.gone.delete(id); st.pOk.delete(id); }
  return st.jobs;
}
// 맡을 일감 찾기 — 쉬는 동안 JOB_MS 마다. 고른 녹음 중 오래된 것부터, 맡으면 뒤에서 돌린다
async function pickWork(settings) {
  st.lastJob = Date.now();
  const drive = driveFolder(); st.ready.drive = !!drive;
  if (!drive || !st.recs) return;
  // 일감을 읽어 끝난 것을 기억(드라이브에 없음 알아채기 · 맡기에 함께 씀) — 자동 전사가 꺼져 있어도. 1204: 바뀐 것만(readJobs)
  const jobs = await readJobs();
  await syncDrive(drive).catch(e => log('드라이브 정리 실패', String(e.message || e)));
  if (!PH.autoOn(settings, st.mac)) { st.kicks = {}; if (st.warn) { st.warn = ''; await beat(true).catch(() => { }); } return; }   // 이 Mac 은 자동 전사 꺼짐(HB)
  if (PH.workBlock(st.ready).length) return;
  const s = PH.settingsOf(settings), m = PH.modelOf(s.model); if (!modelUsable(m)) { st.ready.model = false; return; }
  // whisper 로 만든 것인데 PLAUD 전사가 생긴 것 → PLAUD 것으로 바꿈(HB 11/24 '가'). 한 차례 2개 · 드라이브에서 지운 것 · 뺀 것은 그대로
  const up = Object.keys(st.recs).filter(id => st.recs[id].p && st.done.has(id) && !st.pOk.has(id));
  if (up.length) {
    const js = await getMany('job', up); let n = 0;
    for (const id of up) { const j = js[id];
      if (!j || j.st !== 'done' || j.src === 'p' || j.gone || j.pick === 'out') { st.pOk.add(id); continue; }
      if (j.dr === 'run') continue;   // AI 초안을 만드는 중이면 다음 차례에(그 사이 일감을 바꾸면 만든 초안을 버리게 됨)
      if (n++ >= 2) break;
      const r = await dropTxt(id, true, true); log('PLAUD 전사로 바꿈', id, r.ok ? '' : PH.clean(r.log, 80)); }
  }
  const now = serverNow(), J = doneMarks(jobs);
  st.kicks = PH.kickPrune(st.kicks, st.recs, J, settings, now);   // 맡겨진 · 끝난 · 뺀 것은 내려놓음 — 남은 것은 시작될 때까지 든다
  const want = PH.wantNow(st.recs, J, settings, st.mac, now, st.kicks);   // '지금' 누른 녹음부터 · PLAUD 전사 기다림(1시간)은 누른 녹음만 건너뜀
  if (!want.length) { if (st.warn) { st.warn = ''; await beat(true).catch(() => { }); } return; }
  for (const id of want) {
    const rec = st.recs[id] || {}, sp = PH.spaceCheck(freeBytes(), rec.d);
    if (!sp.ok) { const w = PH.spaceMsg(sp); if (w !== st.warn) { st.warn = w; log('공간 모자람 — 맡지 않음', id); await beat(true).catch(() => { }); } return; }
    if (st.warn) st.warn = '';
    const c = await PH.tryClaim(jobIO, id, st.mac, { force: id in st.kicks });
    if (!c.ok) { if (c.why === 'done') st.done.add(id); if (['done', 'out', 'busy'].includes(c.why)) delete st.kicks[id]; continue; }
    delete st.kicks[id];
    const lv = PH.resOf(settings, st.mac), J = st.job = { kind: 'job', id, step: 'get', t0: Date.now(), okAt: Date.now(), pct: null, child: null, stop: '', lv, plan: PH.resPlan(lv, os.cpus().length) };
    log('맡음', id, c.how === 'expired' ? '(꺼진 ' + (c.from || '다른') + ' Mac 에게서 이어받음)' : '');
    pushSend('get', id, rec);
    await beat(true).catch(() => { });
    workOne(J, rec, m, drive, settings).catch(e => log('일감 오류', id, String(e.message || e))).finally(() => { st.job = null; st.lastJob = 0; beat(true).catch(() => { }); });
    return;
  }
}
// PLAUD 전사문 받기 — 있으면 글, 없으면 ''(CLI 가 파일을 안 만듦). 로그인이 풀렸으면 멈춤
async function plaudTxt(J, trf) {
  rmQuiet(trf);
  const r = await runP('tr', { id: J.id, out: trf }, 120e3, { job: J }); alive(J);
  if (r.code === 2) throw new Fail('PLAUD 로그인이 풀림');
  if (r.code !== 0) return '';   // 못 받으면 whisper 로
  let t = ''; try { t = fs.readFileSync(trf, 'utf8'); } catch (_) { }
  return PH.cleanText(t);
}
const STOP_WHY = { out: '목록에서 뺌', clean: '임시 파일을 비움' };
async function workOne(J, rec, m, drive, settings) {
  const w = WORK(), ogg = path.join(w, J.id + '.ogg'), wav = path.join(w, J.id + '.wav'), out = path.join(w, J.id + '.whisper'), part = path.join(w, J.id + '.txt.part'), trf = path.join(w, J.id + '.plaud.txt');
  const timer = setInterval(() => { keep(J); }, RENEW_MS());
  const already = () => locate(driveIndex(drive), J.id);
  const doneAlready = async loc => { await PH.finish(jobIO, J.id, st.mac, true, '', { src: PH.isPName(loc.file) ? 'p' : 'w' }); st.done.add(J.id); log('이미 드라이브에 있음 — 만들지 않음', J.id); };
  try {
    fs.mkdirSync(w, { recursive: true });
    // 겹 둘: 드라이브에 이 녹음 ID 의 파일이 이미 있으면 만들지 않는다(다른 Mac 이 먼저 했음)
    let loc = already(); if (loc) return await doneAlready(loc);
    // PLAUD 전사문이 있으면 그것을(whisper 를 돌리지 않음, HB 11/24)
    let text = await plaudTxt(J, trf), src = 'p', odd = false;
    if (!text) {
      src = 'w';
      await fetchAudio(J, ogg, rec.d);
      await setStep(J, 'stt'); pushSend('stt', J.id, rec);
      const secs = await toWav(J, 'wav', { ogg, wav }); rmQuiet(ogg);
      const km = PH.modelOf(PH.modelFor(rec.n, settings));   // (1220) 키워드에 정한 모델, 없으면 기본(m)
      text = await stt(J, km, wav, out, secs, m); rmQuiet(wav);
      odd = PH.looksStuck(text); if (odd) log('전사 의심 — 같은 말 되풀이', J.id);
    }
    await setStep(J, 'drive');   // 쓰기 바로 앞에 맡김을 새로 확인(잃었으면 여기서 멈춤)
    loc = already(); if (loc) return await doneAlready(loc);
    const content = PH.txtOf({ id: J.id, n: rec.n, t: rec.t, d: rec.d, model: J.usedModel || m.id, mac: st.mac, at: serverNow(), src }, text);
    fs.writeFileSync(part, content);
    placeTxt(drive, part, rec, J.id, src);
    await uploadTxt(J.id, PH.txtBody(content)).catch(e => log('잠근 사본 오류', J.id, String(e.message || e)));
    const dr = PH.drAuto(rec, null, settings) ? 'wait' : '';   // (P4) 키워드로 골라진 녹음은 AI 초안을 저절로(열쇠가 있는 Mac 이 집음)
    const f = await PH.finish(jobIO, J.id, st.mac, true, '', { src, odd, dr }); st.done.add(J.id); st.pOk.add(J.id); if (dr) st.lastDraft = 0;
    pushSend('done', J.id, rec);
    log('전사 끝', J.id, Math.round((Date.now() - J.t0) / 60e3) + '분 걸림', f.ok ? '' : '(끝 표시는 못 함 — 드라이브 파일이 있어 다시 하지 않음)');
  } catch (e) {
    if (J.stop === 'lost') { log('맡김을 잃어 멈춤 — 다른 Mac 이 이어 함', J.id); return; }
    const why = STOP_WHY[J.stop] || (e instanceof Fail ? e.message : '도우미 오류');
    if (!(e instanceof Fail) && !J.stop) log('도우미 오류', J.id, String(e && e.message || e));
    await PH.finish(jobIO, J.id, st.mac, false, PH.clean(why, 120)).catch(() => { });
    log('전사 실패', J.id, PH.clean(why, 120));
    if (!J.stop) pushSend('fail', J.id, rec);   // HB 가 뺐거나 임시 파일을 비운 것은 알리지 않음
  } finally {
    clearInterval(timer); stopJob(J, J.stop || 'end');
    rmQuiet(ogg, wav, out + '.txt', part, trf);   // 받은 소리 · WAV · 중간 글은 끝나면 지운다(디스크)
  }
}

// 모델 시험: 앞 10분을 깔린 모델마다. 글은 이 Mac 의 test 폴더에만, 계정에는 걸린 시간 · 빠르기만(mac.test)
function startTest(c, settings) {
  const lv = PH.resOf(settings, st.mac), J = st.job = { kind: 'test', id: c.arg, step: 'get', t0: Date.now(), pct: null, child: null, stop: '', k: 0, of: 0, model: '', lv, plan: PH.resPlan(lv, os.cpus().length) };
  beat(true).catch(() => { });
  (async () => {
    let res;
    try { res = await modelTest(J); } catch (e) { res = { ok: false, log: STOP_WHY[J.stop] || (e instanceof Fail ? e.message : '도우미 오류') }; if (!(e instanceof Fail) && !J.stop) log('모델 시험 오류', String(e && e.message || e)); }
    await commit([upd(['cmd', c.id], { st: res.ok ? 'ok' : 'fail', log: PH.clean(res.log, 600) })]).catch(() => { });
    log('모델 시험', res.ok ? '됨' : '실패 ' + PH.clean(res.log, 120));
  })().finally(() => { st.job = null; st.lastJob = Date.now(); beat(true).catch(() => { }); });
}
async function modelTest(J) {
  const w = WORK(), ogg = path.join(w, 'test.ogg'), wav = path.join(w, 'test.wav'), out = path.join(w, 'test.whisper');
  try {
    fs.mkdirSync(w, { recursive: true }); fs.mkdirSync(TESTDIR(), { recursive: true });
    const ms = installedModels(); if (!ms.length) throw new Fail('깔린 모델이 없음 — 먼저 설치해 주세요');
    const sp = PH.spaceCheck(freeBytes(), PH.TEST_SEC); if (!sp.ok) throw new Fail(PH.spaceMsg(sp).split('\n')[0]);
    await fetchAudio(J, ogg, PH.TEST_SEC);
    const len = await toWav(J, 'cut', { ogg, wav, sec: PH.TEST_SEC }); rmQuiet(ogg);
    const r = {}; J.of = ms.length;
    for (const m of ms) {
      J.k++; J.model = m.label; J.step = 'stt';
      const t0 = Date.now(), text = await stt(J, m, wav, out, len), s = Math.max(1, Math.round((Date.now() - t0) / 1000));
      r[m.id] = { s, x: Math.round(len / s * 10) / 10 };
      fs.writeFileSync(path.join(TESTDIR(), m.id + '.txt'), '모델 시험 — ' + m.label + ' (' + m.id + ')\n녹음 ' + J.id + ' 앞 ' + PH.durLabel(len) + ' · ' + PH.durLabel(s) + ' 걸림 · ' + PH.perMinLabel(r[m.id].x) + '\n---\n\n' + text + '\n');
      rmQuiet(out + '.txt');
    }
    const w2 = await commit([upd(['mac', st.mac], { test: { at: serverNow(), len, r } }, { serverAt: true })]);
    if (!w2.ok) throw new Fail('결과를 계정에 적지 못함 ' + w2.status);
    return { ok: true, log: '' };
  } finally { rmQuiet(ogg, wav, out + '.txt'); }
}

/* ---------- AI 초안 (P4) ----------
   열쇠(ai.json, 600)는 이 Mac 안에만. 보내는 것: 지침 + 녹음 제목 · 시각 · 길이 + 전사 글(OpenAI API — HB '나').
   받은 초안은 HB 암호로 잠가 계정에만, 기록(helper.log)에는 녹음 번호 · 모델 · 짧은 까닭만. */
const aiBase = () => AI_BASE || PH.AI_URL;
// (P4e) 부른 만큼 이번 달 사용량에 더한다 — 숫자만(모델 이름 · 토큰 · 횟수), increment 라 두 Mac 이 겹쳐도 맞다.
//   못 적어도 초안은 그대로(규칙이 옛 판이면 Mac 카드에 알림만)
async function useAdd(model, j) {
  const w = PH.useWrite(docName('use', PH.monthKey(serverNow())), model, PH.useOf(j)); if (!w) return;
  const r = await commit([w]).catch(() => ({ ok: false, status: 0 }));
  const warn = r.status === 403 ? PH.RULES_OLD : '';
  if (warn !== st.useWarn) { st.useWarn = warn; st.sentKey = ''; if (warn) log('사용량 적기 403 — 알림', PH.RULES_OLD); }
}
async function aiFetch(p, body, key, ms) {
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), ms || 60e3);
  try {
    const r = await fetch(aiBase() + p, { method: body ? 'POST' : 'GET', signal: ctl.signal,
      headers: Object.assign({ authorization: 'Bearer ' + key }, body ? { 'content-type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
    return { ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) };
  } catch (e) { return { ok: false, status: 0, j: {}, err: e && e.name === 'AbortError' ? '시간 초과' : '닿지 못함' }; }
  finally { clearTimeout(tm); }
}
async function aiList(key) {
  const r = await aiFetch('/models', null, key, 30e3);
  if (!r.ok) throw new Error(r.status ? PH.aiErr(r.status, r.j) : 'OpenAI 에 닿지 못했습니다');
  return PH.aiModels((r.j.data || []).map(x => x && x.id));
}
// 계기판 '이 Mac 에 OpenAI 열쇠 넣기' — 모델 목록을 물어 맞는 열쇠인지 본 뒤에만 둔다. 빈 글 = 지우기
async function takeAi(j) {
  if (!st.tok) throw new Error('먼저 이 Mac 을 연결해 주세요');
  const k = String(j && j.k || '').trim();
  if (!k) { rmQuiet(path.join(DIR, 'ai.json')); st.ai = ''; st.aim = []; log('AI 열쇠 지움'); st.sentKey = ''; beat(true).catch(() => { }); return; }
  if (!PH.AI_KEY_RE.test(k)) throw new Error('OpenAI 열쇠 꼴이 아닙니다 (sk- 로 시작하는 글)');
  const list = await aiList(k);
  if (!list.length) throw new Error('이 열쇠로 쓸 수 있는 글 모델이 없습니다');
  writeJson('ai.json', { k }, true); st.ai = k; st.aim = list; st.lastAim = Date.now(); st.lastDraft = 0; st.sentKey = '';
  log('AI 열쇠 받음', '모델 ' + list.length + '개'); beat(true).catch(() => { }); setTimeout(tick, 200);   // 계기판에 곧바로 '열쇠 있음'
}
// 초안에 쓸 전사 글 — 잠근 사본(늘 읽힘) → 없으면 드라이브 txt(온라인 전용이면 못 읽음)
async function draftText(id) {
  const t = await getDoc('txt', id).catch(() => null);
  if (t && t.c && t.iv) { try { const b = await PH.decText(st.key, t); if (b.trim()) return b; } catch (_) { } }   // 잠근 사본은 이미 머리말을 뗀 본문
  const drive = driveFolder(); if (!drive) return '';
  const loc = locate(driveIndex(drive), id); if (!loc) return '';
  try { return PH.txtBody(fs.readFileSync(path.join(drive, loc.file), 'utf8')); } catch (_) { return ''; }
}
// 지침 본문(잠근 글) — id = 'guide'(기본 심방) 또는 더한 지침 g_…(1128 ①). 더한 지침이 없거나 못 풀면 기본으로, 기본도 없으면 ''(= core 의 AI_GUIDE v2.2)
async function readGuide(id) {
  const one = async k => { const g = await getDoc('cfg', k).catch(() => null); if (!g || !g.c) return ''; try { return (await PH.decText(st.key, g)).slice(0, PH.GUIDE_MAX); } catch (_) { return ''; } };
  const t = id && id !== PH.GD_BASE ? await one(id) : ''; return t || one(PH.GD_BASE);
}
// 초안 기다리는 녹음 하나를 맡아(조건부 쓰기 — 두 Mac 이 겹치지 않게) 뒤에서 만든다
async function draftTick(settings) {
  st.lastDraft = Date.now();
  if (!st.ai || !st.key) {   // (0102 HB) 기다리는 초안이 있는데 열쇠·암호가 없으면 카드에 까닭을 보임 — 조용히 멈춰 있지 않게
    const js0 = await queryColl('job', 'dr', 'IN', ['wait']).catch(() => ({}));
    const warn = Object.keys(js0).length ? (!st.ai ? '초안 기다리는 녹음이 있지만 이 Mac 에 OpenAI 열쇠가 없어 만들 수 없습니다 — 이 Mac 크롬에서 계기판 메뉴 › AI 초안에서 열쇠를 넣어 주세요'
      : 'OpenAI 열쇠는 있지만 잠금 키가 없어 AI 초안을 만들 수 없습니다 — 이 Mac 크롬에서 계기판 메뉴 › 전사 글 암호를 넣어 주세요') : '';
    if (warn !== st.aiWarn) { st.aiWarn = warn; beat(true).catch(() => { }); }
    return;
  }
  if (st.aiWarn) { st.aiWarn = ''; beat(true).catch(() => { }); }
  if (st.drafting) return;
  if (Date.now() - st.lastAim > 24 * 3600e3) { st.lastAim = Date.now(); try { st.aim = await aiList(st.ai); } catch (e) { st.aiWarn = 'AI 초안: ' + String(e.message || e); } }
  const js = await queryColl('job', 'dr', 'IN', ['wait', 'run', 'fail']), now = serverNow();
  const id = Object.keys(js).filter(k => PH.drTake(js[k], Date.parse(js[k]._ut), now, settings)).sort((a, b) => (js[a].dr === 'wait' ? 0 : 1) - (js[b].dr === 'wait' ? 0 : 1))[0];
  if (!id) return;
  const took = await commit([upd(['job', id], { dr: 'run' }, { pre: { updateTime: js[id]._ut }, del: ['dre'], serverAt: true })]);
  if (!took.ok) return;   // 그 사이 다른 Mac 이 집었거나 HB 가 바꿈
  const ver = ((took.j.writeResults || [])[0] || {}).updateTime;
  st.drafting = id; beat(true).catch(() => { }); pushSend('drun', id);
  draftOne(id, ver, settings, js[id]).catch(e => log('AI 초안 오류', id, String(e.message || e))).finally(() => { st.drafting = ''; st.lastDraft = 0; beat(true).catch(() => { }); });
}
async function draftOne(id, ver, settings, job) {
  const t0 = Date.now(); let model = '', rec = {};
  try {
    rec = (st.recs && st.recs[id]) || await getDoc('rec', id).catch(() => null) || {};
    const d0 = await getDoc('draft', id).catch(() => null);
    let prev = null, fb = '';   // [다시 만들기] — HB 가 적은 고칠 점과 앞 초안
    if (d0 && d0.fc && d0.fiv) { try { fb = await PH.decText(st.key, { c: d0.fc, iv: d0.fiv }); if (d0.c) prev = JSON.parse(await PH.decText(st.key, d0)); } catch (_) { prev = null; } }
    // (P4e) 모델은 HB 가 메뉴에서 고른 두 칸 — 고칠 점이 있으면 big(다시 만들기), 그 밖은 auto. 비어 있으면 만들지 않는다(저절로 고르지 않음)
    model = PH.aiModelFor(settings, !!fb); if (!model) throw new Fail(PH.AI_NEED);
    const text = await draftText(id); if (!text.trim()) throw new Fail('전사 글을 찾지 못함 (잠근 사본 · 드라이브 txt 가 없음)');
    const gid = PH.guideFor(rec, job, settings), guide = await readGuide(gid);   // (1128 ①) 고른 지침 → 키워드에 연결된 지침 → 기본(심방)
    const plain = PH.guideKind(guide) === 'plain';   // (1212) 템플릿 02~09 에서 온 지침 = 비심방 답 꼴(packet 없음 · pkValidate 안 씀 · 시트 대기함에 안 보냄)
    const care = plain ? null : st.CARE || await loadCare(false).catch(() => null); if (!plain && !care) throw new Fail('심방 노트 규격을 불러오지 못함');
    const meta = { id, n: rec.n, t: rec.t, d: rec.d };
    let msgs = PH.aiMessages(meta, text, guide, prev, fb), got = null, errs = [];
    for (let i = 0; i < 2 && !got; i++) {   // 규격에 걸리면 까닭을 붙여 한 번 더
      const r = await aiFetch('/chat/completions', { model, messages: msgs, response_format: { type: 'json_object' } }, st.ai, AI_MS);
      if (!r.ok) throw new Fail(r.status ? PH.aiErr(r.status, r.j) : 'OpenAI 에 ' + (r.err || '닿지 못함'));
      await useAdd(model, r.j);
      const content = String((((r.j.choices || [])[0] || {}).message || {}).content || ''), p = PH.aiParse(content, meta, plain);
      errs = p.ok ? (plain ? PH.plainCheck(p.md) : care.pkValidate(p.packet)) : [p.err];
      if (p.ok && !errs.length) got = p; else msgs = PH.aiRetry(msgs, content, errs, plain);
    }
    // 까닭에는 칸 자리만(값 · 이름이 섞이지 않게)
    if (!got) throw new Fail((plain ? '요약 답 꼴에 맞지 않음 — ' : '심방 노트 규격에 맞지 않음 — ') + String(errs[0] || '').split(' — ')[0] + (errs.length > 1 ? ' 외 ' + (errs.length - 1) + '곳' : ''));
    const e = await PH.encText(st.key, JSON.stringify({ md: got.md, packet: got.packet, kind: plain ? 'plain' : 'care', model, at: serverNow(), fb, gd: (PH.gdOf(settings, gid) || {}).n || PH.GD_BASE_NAME }));
    if (e.c.length > PH.DRAFT_MAX) throw new Fail('초안이 너무 큼');
    const w = await commit([{ update: { name: docName('draft', id), fields: { c: PH.fsEnc(e.c), iv: PH.fsEnc(e.iv), v: PH.fsEnc(1) } } },
      upd(['job', id], { dr: 'ok' }, Object.assign({ del: ['dre'], serverAt: true }, ver ? { pre: { updateTime: ver } } : {}))]);
    if (!w.ok) { log('AI 초안 — 그 사이 바뀜, 적지 않음', id); return; }   // HB 가 그 사이 [다시 만들기] · 다시 전사 → 다음 차례에 새로
    log('AI 초안', id, model, gid, Math.round((Date.now() - t0) / 1000) + '초');
    pushSend('drok', id, rec);
  } catch (e) {
    const why = e instanceof Fail ? e.message : '도우미 오류';
    if (!(e instanceof Fail)) log('AI 초안 도우미 오류', id, String(e && e.message || e));
    await commit([upd(['job', id], { dr: 'fail', dre: PH.clean(why, 120) }, Object.assign({ serverAt: true }, ver ? { pre: { updateTime: ver } } : {}))]).catch(() => { });
    log('AI 초안 실패', id, model, PH.clean(why, 120));
    pushSend('drfail', id, rec);
  }
}

/* ---------- 회의록 앱이 맡긴 전사문 정리 (0101, 회의록 FB25) ----------
   자리: 쪽지함 pray/{HB}/c/meetai_{번호} { v, ai: new → run → ok | fail, q 물을 글, a 답, err, at }. 앱은 답을 받으면 그 장을 지운다.
   여기서는 글을 읽거나 고치지 않는다 — q 를 그대로 묻고 답(JSON 글)을 그대로 적는다. 모델은 계기판의 '저절로 · 첫 초안' 모델, 사용량도 함께 센다.
   기록에는 번호 · 모델 · 걸린 시간만(회의 글 ✗). 이틀 지난 것은 집지 않는다 */
const MEET_RE = /^meetai_[A-Za-z0-9]{6,40}$/, MEET_OLD = 2 * 24 * 3600e3, MEET_LEASE = 15 * 60e3;
const meetDoc = id => DB() + '/pray/' + st.tok.uid + '/c/' + id;
function meetUpd(id, fields, del, ver) {
  const f = {}; for (const k of Object.keys(fields)) f[k] = PH.fsEnc(fields[k]);
  return { update: { name: meetDoc(id), fields: f }, updateMask: { fieldPaths: Object.keys(fields).concat(del || []) }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { updateTime: ver } };
}
async function meetTick(settings) {
  st.lastMeet = Date.now(); if (!st.ai || st.meeting) return;
  const r = await fsCall('POST', DB() + '/pray/' + st.tok.uid + ':runQuery', { structuredQuery: { from: [{ collectionId: 'c' }], where: { fieldFilter: { field: { fieldPath: 'ai' }, op: 'IN', value: PH.fsEnc(['new', 'run']) } }, limit: 10 } });
  if (!r.ok) throw new Error('회의록 정리 찾기 ' + r.status);
  const now = serverNow(), L = (Array.isArray(r.j) ? r.j : []).filter(x => x && x.document).map(x => PH.fsDoc(x.document)).filter(x => MEET_RE.test(x.id) && typeof x.q === 'string' && x.q).filter(x => { const age = now - Date.parse(x._ut); return x.ai === 'new' ? age < MEET_OLD : age > MEET_LEASE && age < MEET_OLD; }).sort((a, b) => Date.parse(a._ut) - Date.parse(b._ut)), x = L[0];
  if (!x) return;
  const took = await commit([meetUpd(x.id, { ai: 'run' }, null, x._ut)]); if (!took.ok) return;   // 그 사이 다른 Mac 이 집었거나 앱이 거둠
  const ver = ((took.j.writeResults || [])[0] || {}).updateTime; st.meeting = x.id; beat(true).catch(() => { });
  meetOne(x.id, x.q, ver, settings).catch(e => log('회의록 정리 오류', x.id, String(e.message || e))).finally(() => { st.meeting = ''; st.lastMeet = 0; beat(true).catch(() => { }); });
}
async function meetOne(id, q, ver, settings) {
  const t0 = Date.now(); let model = '';
  const put = async (fields, del) => { const r = await commit([meetUpd(id, fields, del, ver)]); if (!r.ok) log('회의록 정리 — 그 사이 거둠, 적지 않음', id); return r.ok; };
  try {
    model = PH.aiModelFor(settings, false); if (!model) throw new Fail('PlaudHub ' + PH.AI_NEED);
    const r = await aiFetch('/chat/completions', { model, messages: [{ role: 'user', content: q }], response_format: { type: 'json_object' } }, st.ai, AI_MS);
    if (!r.ok) throw new Fail(r.status ? PH.aiErr(r.status, r.j) : 'OpenAI 에 ' + (r.err || '닿지 못함'));
    await useAdd(model, r.j); const c = (r.j.choices || [])[0] || {}, a = String((c.message || {}).content || '');
    if (c.finish_reason === 'length') throw new Fail('전사문이 길어 답이 중간에 끊겼어요. 둘로 나눠 붙여 주세요'); if (!a.trim()) throw new Fail('빈 답이 왔어요'); if (Buffer.byteLength(a) > 800000) throw new Fail('답이 너무 길어요');
    if (await put({ ai: 'ok', a, model }, ['q'])) log('회의록 정리', id, model, Math.round((Date.now() - t0) / 1000) + '초');
  } catch (e) {
    const why = e instanceof Fail ? e.message : '도우미 오류'; await put({ ai: 'fail', err: PH.clean(why, 200) }, ['q']).catch(() => { }); log('회의록 정리 실패', id, model, e instanceof Fail ? PH.clean(why, 120) : String(e && e.message || e));
  }
}

// (1128 ④ · 12/19) 하던 전사 중에 HB 가 전사 힘을 바꾸면: 우선순위와 백그라운드 등급(taskpolicy)은 그 자리에서 따라감(일꾼 수·GPU 는 다음 녹음부터).
//   우선순위를 다시 올리는 것(Light → Power)은 Mac 이 관리자에게만 허락해 그대로 두지만, 백그라운드 등급 되돌리기(-B)는 관리자 없이 된다
function renice(settings) {
  const J = st.job; if (!J || !J.child || !J.child.pid) return;
  const lv = PH.resOf(settings, st.mac); if (lv === J.lv) return;
  const P = PH.resPlan(lv, os.cpus().length); J.lv = lv; J.plan = Object.assign({}, J.plan || {}, { nice: P.nice, slow: Math.max((J.plan || {}).slow || 1, P.slow) });
  if (P.nice > (J.nice || 0)) { try { os.setPriority(J.child.pid, P.nice); J.nice = P.nice; } catch (_) { } }
  if (!!P.bg !== !!J.bg) { bgSet(J.child.pid, !!P.bg); J.bg = !!P.bg; }
  log('전사 힘 바뀜', J.id, PH.resLabel(lv));
}
// (1204) 설정 문서는 3분마다(예전 30초) — 요청을 처리한 뒤엔 바로. 못 읽으면 지난 것을 쓴다(빈 설정으로 '자동 전사 켜짐' 이 되지 않게)
async function readSettings(fresh) {
  if (!fresh && st.set && Date.now() - st.lastSet < SET_MS()) return st.set;
  const s = await getDoc().catch(() => null);
  if (s) { st.set = s; st.lastSet = Date.now(); }
  return st.set || {};
}
async function tick() {
  if (st.busy) return; st.busy = true;
  try {
    if (!st.tok) { st.doing = '연결 기다림'; return; }
    let settings = await readSettings(false);
    renice(settings);
    if (!st.lastReady || Date.now() - st.lastReady > READY_MS) await checkReady(settings);
    await beat(false);
    if (await doCmds(settings)) settings = await readSettings(true);   // 요청을 처리했으면 설정을 바로 새로(HB 가 방금 바꿨을 수 있음)
    if (Date.now() - st.lastList > LIST_MS) { await refreshList(settings); if (st.err) log('알림', st.err); st.doing = '쉼'; await beat(false); }
    if (!st.job && Date.now() - st.lastJob > JOB_MS) await pickWork(settings);
    if (Date.now() - st.lastDraft > DRAFT_MS) await draftTick(settings);   // (0102) 열쇠 없어도 기다리는 초안이 있으면 까닭을 알리려고 항상 봄
    if (st.ai && Date.now() - st.lastMeet >= MEET_MS - 1000) await meetTick(settings);
  } catch (e) { log('차례 실패', String(e.message || e)); }
  finally { st.busy = false; }
}

/* ---------- 이 Mac 연결 (127.0.0.1 · block7.my 에서 온 것만) ---------- */
export function makeServer(onPair, onKey, onAi) {
  return http.createServer((req, res) => {
    const origin = req.headers.origin || '', host = String(req.headers.host || '');
    const send = (code, obj) => { res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
    if (host !== '127.0.0.1:' + PORT && host !== 'localhost:' + PORT) return send(403, { err: '주소가 다릅니다' });   // 남의 이름으로 가장한 접근(DNS 바꿔치기) 막기
    if (!ORIGINS.includes(origin)) return send(403, { err: '계기판에서만 받습니다' });
    res.setHeader('access-control-allow-origin', origin); res.setHeader('vary', 'origin');
    res.setHeader('access-control-allow-methods', 'GET, POST'); res.setHeader('access-control-allow-headers', 'content-type');
    res.setHeader('access-control-allow-private-network', 'true');
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    if (req.method === 'GET' && req.url === '/hello') return send(200, { app: 'plaudhub', v: HELPER_VERSION, mac: st.mac, paired: !!st.tok && !st.needPair, hasKey: !!st.key, hasAi: !!st.ai });
    if (req.method === 'POST' && (req.url === '/pair' || (req.url === '/key' && onKey) || (req.url === '/aikey' && onAi))) {
      const fn = req.url === '/key' ? onKey : req.url === '/aikey' ? onAi : onPair;
      let body = ''; req.on('data', d => { body += d; if (body.length > 16384) req.destroy(); });
      req.on('end', async () => {
        let j; try { j = JSON.parse(body); } catch (_) { return send(400, { err: '내용을 읽지 못했습니다' }); }
        try { await fn(j); send(200, { ok: true, mac: st.mac }); } catch (e) { send(400, { err: String(e.message || e) }); }
      });
      return;
    }
    send(404, { err: '없는 길' });
  });
}
async function pair(j) {
  const mac = PH.normMac(j && j.mac);
  if (!mac || !j.rt || !j.uid) throw new Error('이름 · 계정이 빠졌습니다');
  const r = await fetch(TOKEN_URL + '?key=' + API_KEY, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(j.rt) });
  const t = await r.json().catch(() => ({}));
  if (!r.ok || t.user_id !== j.uid) throw new Error('열쇠를 확인하지 못했습니다');
  writeJson('token.json', { rt: j.rt, uid: j.uid }, true); writeJson('conf.json', { mac });
  st.tok = { rt: j.rt, uid: j.uid }; st.mac = mac; st.idTok = t.id_token; st.idExp = Date.now() + (+t.expires_in || 3600) * 1000;
  st.needPair = false; st.err = ''; st.lastReady = 0; st.lastList = 0; st.sentKey = '';
  log('연결됨', mac); setTimeout(tick, 200);
}

// 잠근 사본 키 받기(P3b) — 이 Mac 크롬 계기판이 넘김. 계정 설정의 표지로 맞는 키인지 본 뒤에만 둔다(600)
async function takeKey(j) {
  if (!st.tok) throw new Error('먼저 이 Mac 을 연결해 주세요');
  const k = String(j && j.k || ''), doc = await getDoc().catch(() => null);
  if (!doc || !doc.kdf) throw new Error('계정에 암호가 아직 없습니다');
  if (!(await PH.checkKey(k, doc.kdf))) throw new Error('암호가 맞지 않습니다');
  writeJson('key.json', { k }, true); st.key = k; st.lastSync = 0; log('잠금 키 받음');
  setTimeout(tick, 200);
}

async function main() {
  fs.mkdirSync(DIR, { recursive: true, mode: 0o700 });
  try { const lp = path.join(DIR, 'helper.log'); if (fs.statSync(lp).size > 2e6) fs.truncateSync(lp, 0); } catch (_) { }
  rmQuiet(WORK());   // 지난번에 멈춘 일의 소리 · WAV 가 남았으면 치운다(맡은 일감은 다시 집으면 처음부터)
  for (let i = 0; ; i++) { try { await loadCore(); break; } catch (e) { log('판단 덩어리를 못 받음', String(e.message || e)); await new Promise(r => setTimeout(r, Math.min(300e3, 15e3 * (i + 1)))); } }
  const tok = readJson('token.json', null), conf = readJson('conf.json', {});
  if (tok && tok.rt && tok.uid && PH.normMac(conf.mac)) { st.tok = tok; st.mac = PH.normMac(conf.mac); }
  st.key = (readJson('key.json', {}) || {}).k || '';
  st.ai = (readJson('ai.json', {}) || {}).k || '';
  loadCare(false).catch(e => log('심방 노트 규격을 못 받음 — 초안 때 다시', String(e.message || e)));
  makeServer(pair, takeKey, takeAi).on('error', e => { log('연결 자리를 열지 못함', String(e.message || e)); }).listen(PORT, '127.0.0.1');
  log('도우미 시작', HELPER_VERSION, st.mac || '(연결 전)');
  await tick(); setInterval(tick, TICK_MS);
}
if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) main();
export function _setCore(ph) { PH = ph; }
export const _st = st;
export const _meetTick = meetTick;
