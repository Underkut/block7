// Mac 도우미가 회의록 앱의 전사문 정리를 맡는 길(meetTick) — 지어낸 계정 · 지어낸 OpenAI 를 이 안에서 띄워 실제 도우미 코드를 돌린다. 글은 모두 지어낸 것
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { pathToFileURL } = require('url'), { makeScorer } = require('./_load.js'); const sc = makeScorer(), ROOT = path.join(__dirname, '..');
const U = 'pray/u1/c/', docs = new Map(), logs = []; let clk = Date.parse('2030-03-02T00:00:00Z'), ai = null, asked = [], kick = null;
const stamp = () => new Date(clk += 1000).toISOString();
const put = (id, f) => docs.set(U + id, { f, ut: stamp() }), S = v => ({ stringValue: v }), g = id => { const d = docs.get(U + id); return d && Object.fromEntries(Object.entries(d.f).map(([k, v]) => [k, v.stringValue !== undefined ? v.stringValue : v])); };
const srv = http.createServer((q, r) => { let b = ''; q.on('data', x => { b += x; }); q.on('end', () => {
  const j = b ? JSON.parse(b) : {}, out = (c, o) => { r.writeHead(c, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)); };
  if (q.url.endsWith('/chat/completions')) { asked.push({ j, key: q.headers.authorization }); if (kick) kick(); return out(ai.code || 200, ai.body); }
  if (q.url.endsWith(':runQuery')) { const w = j.structuredQuery.where.fieldFilter, v = w.value.arrayValue.values.map(x => x.stringValue); return out(200, [...docs].filter(([k, d]) => k.startsWith(U) && d.f.ai && v.includes(d.f.ai.stringValue)).map(([k, d]) => ({ document: { name: 'projects/p/databases/(default)/documents/' + k, fields: d.f, updateTime: d.ut } }))); }
  if (q.url.endsWith(':commit')) { const res = []; for (const w of j.writes) { if (!w.update) { res.push({}); continue; } const k = w.update.name.split('/documents/')[1], d = docs.get(k); if (!k.startsWith(U)) { res.push({ updateTime: stamp() }); continue; } if (!d || w.currentDocument && w.currentDocument.updateTime !== d.ut) return out(409, {}); const f = { ...d.f }; for (const p of w.updateMask.fieldPaths) if (w.update.fields[p]) f[p] = w.update.fields[p]; else delete f[p]; docs.set(k, { f, ut: stamp() }); res.push({ updateTime: docs.get(k).ut }); } return out(200, { writeResults: res, commitTime: new Date(clk).toISOString() }); }
  out(404, {}); }); });
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = 'http://127.0.0.1:' + srv.address().port; Object.assign(process.env, { PLAUDHUB_FS_HOST: url, PLAUDHUB_OPENAI_URL: url, PLAUDHUB_PUSH_URL: 'off', PLAUDHUB_DIR: fs.mkdtempSync(path.join(os.tmpdir(), 'mh-')) });
  const H = await import(pathToFileURL(path.join(ROOT, 'plaudhub', 'helper.mjs')).href), PH = H.runCore(H.extractCore(fs.readFileSync(path.join(ROOT, 'plaudhub', 'index.html'), 'utf8'))); H._setCore(PH); global.LG = logs; const st = H._st, log0 = console.log; console.log = (...a) => { logs.push(a.join(' ')); };
  Object.assign(st, { tok: { uid: 'u1', rt: 'x' }, idTok: 't', idExp: Date.now() + 9e6, mac: '집', ai: 'sk-fake', skew: clk - Date.now() }); const set = { ai: { on: true, auto: 'gpt-x' } }, go = async () => { st.skew = clk - Date.now(); await H._meetTick(set); for (let i = 0; i < 200 && st.meeting; i++) await new Promise(r => setTimeout(r, 5)); };
  const good = a => ({ body: { choices: [{ message: { content: a }, finish_reason: 'stop' }], usage: { prompt_tokens: 10, completion_tokens: 5 } } });
  ai = good('{"agenda":[]}'); put('meetai_abc12345', { v: { integerValue: '1' }, ai: S('new'), q: S('지어낸 전사문 정리해 줘 JSON') }); put('b7inbox', { items: S('x') }); let mid = null; kick = () => { mid = g('meetai_abc12345').ai; }; await go(); kick = null;
  const a = g('meetai_abc12345'); sc.eq('맡긴 글을 그대로 묻고 답만 적음 · 물은 글은 지움 · 묻는 동안은 run', [mid, a.ai, a.a, 'q' in a, asked[0].j.messages, asked[0].j.model, asked[0].j.response_format.type], ['run', 'ok', '{"agenda":[]}', false, [{ role: 'user', content: '지어낸 전사문 정리해 줘 JSON' }], 'gpt-x', 'json_object']);
  sc.eq('기록에 글 · 열쇠가 남지 않음', logs.some(l => /지어낸|sk-/.test(l)), false);
  asked = []; await go(); sc.eq('끝난 것은 다시 묻지 않음', asked.length, 0);
  ai = { code: 401, body: { error: { message: 'bad key' } } }; put('meetai_bbb12345', { ai: S('new'), q: S('가') }); await go(); const b = g('meetai_bbb12345'); sc.eq('OpenAI 가 거절하면 까닭을 적음', [b.ai, !!b.err, 'q' in b], ['fail', true, false]);
  ai = { body: { choices: [{ message: { content: '{"a' }, finish_reason: 'length' }] } }; put('meetai_ccc12345', { ai: S('new'), q: S('가') }); await go(); sc.eq('답이 끊기면 끊겼다고', /끊겼/.test(g('meetai_ccc12345').err), true);
  { const s2 = set.ai.auto; set.ai.auto = ''; asked = []; put('meetai_ddd12345', { ai: S('new'), q: S('가') }); await go(); sc.eq('모델을 안 골랐으면 묻지 않고 알림', [asked.length, g('meetai_ddd12345').ai, /모델/.test(g('meetai_ddd12345').err)], [0, 'fail', true]); set.ai.auto = s2; }
  ai = good('{}'); put('meetai_eee12345', { ai: S('new'), q: S('가') }); kick = () => docs.delete(U + 'meetai_eee12345'); await go(); kick = null; sc.eq('묻는 사이에 앱이 거두면 되살리지 않음', docs.has(U + 'meetai_eee12345'), false);
  asked = []; put('meetai_fff12345', { ai: S('run'), q: S('가') }); await go(); const n0 = asked.length; clk += 16 * 60e3; await go(); sc.eq('다른 맥이 하는 중이면 두고, 15분 넘게 멈췄으면 이어받음', [n0, asked.length, g('meetai_fff12345').ai], [0, 1, 'ok']);
  asked = []; put('meetai_ggg12345', { ai: S('new'), q: S('가') }); clk += 3 * 864e5; await go(); put('evil', { ai: S('new'), q: S('가') }); await go(); sc.eq('이틀 지난 것 · 이름이 다른 것은 집지 않음', asked.length, 0);
  st.ai = ''; put('meetai_hhh12345', { ai: S('new'), q: S('가') }); await go(); sc.eq('열쇠가 없는 맥은 집지 않음', [asked.length, g('meetai_hhh12345').ai], [0, 'new']);
  const APP = fs.readFileSync(path.join(ROOT, 'meet', 'index.html'), 'utf8'); sc.eq('회의록 앱이 기다리는 도우미 판 = 지금 판보다 새롭지 않음', /TPH = 'h\. 27-0101-1'/.test(APP), true);
  console.log = log0; srv.close(); sc.done();
})().catch(e => { console.error(e); console.error((global.LG || []).join('\n')); process.exit(1); });
