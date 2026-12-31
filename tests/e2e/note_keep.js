// 노트앱: 이 기기의 저장소(IndexedDB)가 끊기거나 가득 찼을 때. 스스로 다시 잇는가 · 안내가 사실과 맞는가 · 글이 남는가
// node tests/e2e/note_keep.js [사진 둘 폴더]   계정은 가짜(메모리), 이름과 글은 모두 지어낸 것
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), ROOT = path.join(__dirname, '../..'), OUT = process.argv[2], T = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png'};
(async () => {
  const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type':T[path.extname(f)] || 'application/octet-stream'}); r.end(fs.readFileSync(f)); }).listen(0), url = `http://localhost:${srv.address().port}/note/`;
  let ok = 0, bad = 0; const eq = (n, a, b) => { const y = JSON.stringify(a) === JSON.stringify(b); y ? ok++ : bad++; console.log((y ? '  ✓ ' : '  ✗ ') + n + (y ? '' : `\n     나옴 ${JSON.stringify(a)}\n     바람 ${JSON.stringify(b)}`)); };
  const B = await chromium.launch(), wait = (p, n) => p.waitForTimeout(n);
  const boot = p => p.evaluate(async () => {
    window.CL = {}; window.netOk = true; await openStore('u1'); hideGate(); AC.fb = {auth:{currentUser:{uid:'u1'}}}; AC.heard = true; fbTry = () => {}; acListen = () => {}; clearTimeout(fbT); picUp = async () => {};
    acTx = async (id, f) => { if (!netOk) throw {code:'unavailable'}; const c = x => JSON.parse(JSON.stringify(x)), r = f(CL[id] ? c(CL[id]) : null); if (r.write) CL[id] = {rev:r.rev, doc:c(r.doc), w:r.w, ws:r.ws}; return {rev:r.rev, doc:r.doc}; };
    window.add = (id, t) => { S.notes.unshift({id, k:'etc', nb:null, day:'', date:TODAY, up:jNow(), title:t, en:'', ref:'', vs:[{n:'원본', ls:[ln(t + ' 본문')]}]}); acCollect(true); };
    window.dead = async () => { (await NDB.p).close(); }; const P = IDBObjectStore.prototype, put = P.put; window.put0 = put; window.brk = n => { P.put = n ? function () { throw new DOMException('x', n); } : put; };
    window.st = () => [SVS.look(), acLook()[1]]; window.onDb = id => NDB.get('doc', 'u1|' + id).then(r => !!r);
  });
  const open = async () => { const c = await B.newContext({viewport:{width:390, height:844}, hasTouch:true, isMobile:true, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_4 like Mac OS X)'}), p = await c.newPage(); await p.route(u => u.hostname !== 'localhost', r => r.abort()); await p.goto(url); await wait(p, 700); await boot(p); await wait(p, 600); return p; };
  const shot = async (p, n) => { await p.evaluate(() => { S.scr = 'list'; render(); sheet({k:'acct'}); }); await wait(p, 500); if (OUT) await p.screenshot({path:path.join(OUT, n + '.png')}); return p.evaluate(() => $('layer').innerText); };
  const SAFE = '쓰신 글은 모두 안전해요';

  let p = await open(); await p.evaluate(() => add('n1', '하나')); await wait(p, 2200); eq('보통 때', await p.evaluate(() => st()), ['ok', '모든 기기에 저장됨']);
  await p.evaluate(async () => { await dead(); add('n2', '둘'); }); await wait(p, 900); eq('끊긴 연결은 새로 열어 바로 적고, 안내가 뜨지 않음', await p.evaluate(async () => [SVS.db, AC.dbN, await onDb('n_n2')]), [false, 0, true]);
  await p.evaluate(async () => { await dead(); AC.at = Date.now(); acKeep(0); }); await wait(p, 500); eq('새 글 없이 맞춘 때만 적다 끊겨도 조용히', await p.evaluate(() => [SVS.db, AC.dbN, AC.atKept === AC.at]), [false, 0, true]); await wait(p, 1500);

  await p.evaluate(() => { brk('UnknownError'); AC.at = Date.now() + 1; acKeep(0); }); await wait(p, 400); eq('처음 한 번은 조용히 다시', await p.evaluate(() => [SVS.db, AC.dbN]), [false, 1]); await wait(p, 1500);
  eq('계속 안 되면: 새로 쓴 글이 없으니 안전하다고', await p.evaluate(() => st()), ['fail', SAFE]); eq('빨간 띠가 아님', await p.evaluate(() => [acStrip().includes(' bad'), acWarn()]), [false, true]);
  let t = await shot(p, 'safe'); eq('다시 열기 단추와 문제 이름', [/앱 다시 열기/.test(t), /UnknownError/.test(t), /글 복사하기/.test(t)], [true, true, false]);
  await p.evaluate(() => { netOk = false; add('n3', '셋'); }); await wait(p, 2500); eq('계정에도 못 보낸 글이 있을 때만 빨갛게', await p.evaluate(() => [...st(), acStrip().includes(' bad')]), ['fail', '아직 저장되지 않은 글이 1개 있어요', true]);
  t = await shot(p, 'risk'); eq('글 복사하기가 나오고 다시 열기는 없음', [/글 복사하기/.test(t), /앱 다시 열기/.test(t)], [true, false]);
  eq('못 적은 글은 비상 사본에', await p.evaluate(() => Object.keys(JSON.parse(localStorage.noteapp_em).r).includes('n_n3')), true);
  await p.evaluate(() => { brk(); netOk = true; closeSheet(); acPushSoon(0); }); await wait(p, 6500); eq('풀리면 저절로 저장되고 안내가 사라짐', await p.evaluate(async () => [...st(), await onDb('n_n3'), !!CL.n_n3, localStorage.noteapp_em || '', AC.dbN]), ['ok', '모든 기기에 저장됨', true, true, '', 0]);

  await p.evaluate(() => { brk('QuotaExceededError'); add('n4', '넷'); }); await wait(p, 2600); eq('공간이 없을 때', await p.evaluate(() => [...st(), acLook()[2].includes('iPhone 저장 공간')]), ['fail', '이 기기에 남은 공간이 없어요', true]); await shot(p, 'full');
  // 그림: 이 기기에 못 적은 것이 있으면 다른 것이 적혀도 적었다고 하지 않는다
  await p.evaluate(async () => { closeSheet(); netOk = false; await picKeep('p1234567', {b:new Blob(['x']), w:1, h:1}); }); await wait(p, 300); eq('못 적은 그림도 센다', await p.evaluate(() => [SVS.look(), memIds().length]), ['fail', 1]);
  await p.evaluate(() => { brk(); }); await wait(p, 5600); eq('풀리면 그림도 적는다', await p.evaluate(async () => [SVS.db, memIds().length, !!(await NDB.get('pic', 'u1|p1234567'))]), [false, 0, true]);

  // 답은 못 들었지만 적힌 것: 그 뒤에 지운 줄이 되살아나지 않는다
  p = await open(); await p.evaluate(() => { add('n5', '다섯'); }); await wait(p, 600);
  eq('늦게 적힌 우리 글로 지운 줄이 되살아나지 않음', await p.evaluate(async () => { const n = S.notes.find(x => x.id === 'n5'), run = NDB.run; n.vs[0].ls = [...n.vs[0].ls, ln('잠깐 쓴 줄')]; NDB.run = async function (...a) { await run.apply(this, a); throw {code:'db/late'}; }; acCollect(true); await acKeepNow(); NDB.run = run; n.vs[0].ls = n.vs[0].ls.slice(0, 1); acCollect(true); await acKeepNow(); await new Promise(r => setTimeout(r, 300)); return NE.docs.n_n5.d.vs[0].ls.length; }), 1);
  // 비상 사본이 다 안 들어가면 계정에 없는 것만이라도
  eq('비상 사본: 넘치면 못 보낸 것만', await p.evaluate(async () => { for (let i = 0; i < 14; i++) add('big' + i, '가'.repeat(2e5 / 2)); await acPush(); netOk = false; add('n6', '여섯'); [...Array(14).keys()].map(i => 'n_big' + i).concat('n_n6').forEach(x => PDS.add(x)); const r = acEm(1), k = Object.keys(JSON.parse(localStorage.noteapp_em).r); return [r, k.includes('n_n6'), k.includes('n_big0')]; }), [true, true, false]);
  eq('글 복사하기: 표 안의 글까지', await p.evaluate(async () => { let c = ''; Object.defineProperty(navigator, 'clipboard', {value:{writeText:async t => { c = t; }}, configurable:true}); const x = t => ({t, m:[]}), n = S.notes.find(q => q.id === 'n6'); n.vs[0].ls = [{...ln(''), x:'tb', g:{r:[[x('가나'), x('다라')]], w:[1, 1]}}]; acCollect(true); ACT.acCopy(); await new Promise(r => setTimeout(r, 100)); return ['여섯', '가나', '다라'].every(w => c.includes(w)); }), true);
  await B.close(); srv.close(); console.log(`\n${ok} 통과 · ${bad} 실패`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
