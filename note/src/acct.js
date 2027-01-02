/* ---------- 계정 · 저장 · 맞추기 ----------
   이 기기(IndexedDB 'sweeter-note')에 먼저 적고, 계정(파이어베이스 users/{uid}/data/note_*)과 뒤에서 맞춘다. 판단은 모두 engine.js(NC)
     note_n_* 노트 · note_x_prefs 설정과 노트북 · note_a_* AI 대화 · note_y_* 유튜브 영상 {v, rev, del, j, w, ws, dev, nAt} · note_p_* 그림 {b, w, h} · note_h_* 고친 이력 {nH, j, dev, hAt, name?, why?}
   users/{uid}/data 에는 Sweeter 의 다른 앱이 함께 산다. note_ 로 시작하지 않는 것은 읽지도 쓰지도 않는다 (nAt 는 note_ 문서에만 있다)
   ⚠️ 화면은 S 의 물건을 바로 고치고 save() 를 부른다. acCollect() 가 달라진 것을 찾아 적는다. 고치는 곳마다 저장을 넣지 말 것
   ⚠️ 노트가 목록에 없다고 지우지 않는다. 지우는 길은 GONE(휴지통 비우기 · 기한 지남 · 빈 메모 치우기) 하나 */
const FB_CFG = {apiKey:'AIzaSyDeMIzExHqyeqHQrqpPbcOJqYO9a7qmrkE', authDomain:'block7-8f24e.firebaseapp.com', projectId:'block7-8f24e', storageBucket:'block7-8f24e.firebasestorage.app', messagingSenderId:'517626689480', appId:'1:517626689480:web:92ea52eeebc24277ef72fd'};
const FB_JS = ['app', 'auth', 'firestore'].map(n => 'https://www.gstatic.com/firebasejs/10.12.2/firebase-' + n + '-compat.js');
const NEMU = window.NOTE_EMU || null, TRY = /[?&]try=1\b/.test(location.search), LS_U = 'noteapp_user', LS_D = 'noteapp_dev', LS_E = 'noteapp_em';
const lsGet = k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, lsSet = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch (_) { return false; } };
const DEV0 = TRY ? 'try' : (() => { let d = lsGet(LS_D); if (!d) { d = NC.newId('d'); lsSet(LS_D, d); } return d; })(), WIN0 = NC.newId('t');
if (TRY) store.set = () => {};   // 둘러보기: 이 기기에 아무것도 적지 않는다
// st: wait 맞추는 중 · ok 닿음 · off 인터넷 없음 · rules 계정 칸이 받지 않음 · err 그 밖. heard: 계정의 답을 한 번은 들었다
const AC = {uid:'', email:'', fb:null, ready:TRY, heard:TRY, why:'', gate:'', at:0, seen:0, un:[], picN:0, leaving:false, bad:0, ep:0, dbN:0, dbW:null, emNo:0}, SVS = NC.makeSave(), UIX = {}, APX = {}, SIG = {}, LASTR = {}, PDS = new Set();
const NE = NC.makeEngine({now:() => Date.now(), tx:(id, f) => acTx(id, f), changed:(ids, from) => { ids.forEach(i => PDS.add(i)); acKeep(); if (from !== 'sent') acApplySoon(); }});
var acOn = true;

/* ----- 이 기기 ----- 아이폰은 오래 쉬던 창에서 IndexedDB 가 대답하지 않거나, 연결을 말없이 끊을 때가 있다(WebKit 277615). 끊긴 연결은 다시 살아나지 않으므로 버리고 새로 열어 한 번 더 한다
   남은 공간이 없는 것(dbFull)은 새로 열어도 같다. f 는 두 번 불려도 되는 것만 */
const dbFull = e => /quota/i.test(String((e && e.name) || '') + String((e && e.message) || '')), dbTwice = async (D, f) => { const p = D.open(); let d; try { d = await p; return await f(d); } catch (e) { if (dbFull(e)) throw e; if (D.p === p) D.p = null; try { if (d) d.close(); } catch (_) {} return f(await D.open()); } };
const NDB = {
  p:null, late:(q, ms) => new Promise((ok, no) => { const t = setTimeout(() => { NDB.p = null; no({code:'db/late'}); }, ms); q.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }); }),
  open() { return this.p || (this.p = new Promise((ok, no) => { let r; try { r = indexedDB.open('sweeter-note', 1); } catch (e) { this.p = null; no(e); return; } r.onupgradeneeded = () => { const d = r.result; ['doc', 'meta', 'pic'].forEach(n => { if (!d.objectStoreNames.contains(n)) d.createObjectStore(n); }); }; r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); this.p = null; }; r.result.onclose = () => { this.p = null; }; ok(r.result); }; r.onerror = () => { this.p = null; no(r.error); }; })); },
  run(st, mode, f) { return this.late(dbTwice(this, d => new Promise((ok, no) => { const t = d.transaction(st, mode); let out; t.oncomplete = () => ok(out); t.onerror = t.onabort = () => no(t.error || {code:'db/abort'}); f(t, v => { out = v; }); })), 12e3); },
  get(st, k) { return this.run(st, 'readonly', (t, r) => { const q = t.objectStore(st).get(k); q.onsuccess = () => r(q.result); }); },
  put(st, k, v) { return this.run(st, 'readwrite', t => { t.objectStore(st).put(v, k); }); },
  all(uid) { return this.run('doc', 'readonly', (t, r) => { const q = t.objectStore('doc').getAll(IDBKeyRange.bound(uid + '|', uid + '|\uffff')); q.onsuccess = () => r(q.result); }); }
};
let acChan = null; try { acChan = new BroadcastChannel('sweeter-note'); acChan.onmessage = e => { const d = e.data; if (d && d.uid === AC.uid && d.from !== WIN0 && Array.isArray(d.ids)) acReadTab(d.ids); }; } catch (_) {}
async function acReadTab(ids) { for (const id of ids) { try { const r = await NDB.get('doc', AC.uid + '|' + id); if (r && (!LASTR[id] || LASTR[id].s !== r.s)) { NE.join(r, LASTR[id]); LASTR[id] = r; } } catch (_) {} } acApplySoon(); if (NE.dirty().length) acPushSoon(); }
// MINE: 적다가 답을 못 들은 우리 글의 표. 늦게라도 적혀 있으면 다른 창의 글로 보지 않는다
let kpT = 0, kpP = null, kpAgain = false; const MINE = new Set();
function acKeep(ms = 260) { if (TRY || !AC.uid || !AC.ready) return; if (!kpT) kpT = setTimeout(acKeepNow, ms); }
// 밀린 것을 한 번에 적는다. 같은 기기의 다른 창이 그 사이에 적었으면 합쳐서
function acKeepNow() {
  clearTimeout(kpT); kpT = 0; if (TRY || !AC.uid || !AC.ready) return Promise.resolve(); if (kpP) { kpAgain = true; return kpP; } const ids = [...PDS].filter(id => NE.docs[id]), uid = AC.uid, sn = SVS.n, at = AC.at, put = {}; PDS.clear(); if (!ids.length && AC.atKept === at && !AC.dbN && !SVS.db) { acEm(); if (SVS.loc) { SVS.here(SVS.n); acPaint(); } return Promise.resolve(); }
  return kpP = NDB.run(['doc', 'meta'], 'readwrite', t => { const s = t.objectStore('doc'); ids.forEach(id => { const q = s.get(uid + '|' + id); q.onsuccess = () => { if (AC.uid !== uid) return; const old = q.result; if (old && (!LASTR[id] || old.s !== LASTR[id].s) && !MINE.has(old.s)) { NE.join(old, LASTR[id]); PDS.delete(id); } const r = NE.rec(id); r.s = NC.newId('s'); MINE.add(r.s); put[id] = r; s.put(r, uid + '|' + id); }; }); t.objectStore('meta').put({at, seen:AC.seen}, uid); }).then(() => { if (AC.uid !== uid) return; if (sgLegacy?.owner===uid && put.x_prefs?.doc.d?.sg) {
      sgLegacy=null;
      acDevKeep();
    }
    Object.assign(LASTR, put); MINE.clear(); return picMem(); }).then(() => {
    if (AC.uid !== uid) return; AC.dbN = 0; AC.dbW = null; AC.atKept = at; const f = SVS.db; SVS.here(sn); acEm(); if (acChan && ids.length) acChan.postMessage({uid, from:WIN0, ids}); acPaint(); if (f) acKeep();
  }, e => {
    // 처음 한 번은 조용히 1초 뒤 다시 한다. 공간이 없거나, 따로 적어 두기까지 안 되거나, 두 번째면 알린다
    if (AC.uid !== uid) return; ids.forEach(id => PDS.add(id)); AC.dbW = e; AC.dbN++; if (!acEm(1) || dbFull(e) || AC.dbN > 1) SVS.fail(); acPaint(); clearTimeout(kpT); kpT = setTimeout(acKeepNow, SVS.db ? 5000 : 1000); }).then(() => { kpP = null; if (kpAgain) { kpAgain = false; acKeep(0); } });
}
// 창이 갑자기 닫힐 때: IndexedDB 가 끝나기 전에 닫혀도 남도록 아직 못 적은 것만 따로 적어 둔다. 다 적히면 지운다
function acEm(now) {
  if (TRY) return true; if (!now) { if (!PDS.size && AC.em) { AC.em = 0; lsSet(LS_E, null); } AC.emNo = 0; return true; }
  // 다 안 들어가면(5MB) 계정에도 아직 없는 것만이라도
  const put = l => { const o = {uid:AC.uid, r:{}}; l.forEach(id => { o.r[id] = {rec:NE.rec(id), last:LASTR[id] || null}; }); return lsSet(LS_E, JSON.stringify(o)); }, l = [...PDS].filter(id => NE.docs[id]); if (!l.length) { AC.emNo = 0; return true; }
  const w = NE.dirty(), only = l.filter(id => w.includes(id)), ok = put(l) || only.length < l.length && put(only); if (ok) AC.em = 1; AC.emNo = ok ? 0 : 1; return ok;
}

/* ----- 화면 ↔ 저장 모습 ----- */
const PREF = 'nbs sets kss kinds kn bent core auto cpm lays km tags fsv pl vn vx ffo ffp hl zp tdays aio aik aiq sort nbu ntm vov lkp fcap mnp tmk gdm gnd gnq us usn usx sdt vlg nnf lg hg mtn mtz io ik tpl sg'.split(' '), DEVK = 'nb id v tab theme fold ol tb look wm side rail rf cards aiw aiu yo fre tgf qo sw1 vim cw lb off hide fl fsc qf tgs fso ypos side0 ot tk dw lr vcv rlk tbl nbl mapApp'.split(' ');
const jc = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x)), oneId = vs => { const h = new Set(); vs.forEach((v, k) => { if (!v.i || h.has(v.i)) v.i = k || h.has('v0') ? NC.newId('v') : 'v0'; h.add(v.i); }); };
const packNt = n => { oneId(n.vs); const {gh, tr, ...o} = n; return {...o, vs:n.vs.map(v => ({...v, ls:packLs(v.ls)}))}; }, openNt = d => { const {tr, ...o} = d; return {...o, vs:(o.vs && o.vs.length ? o.vs : [{i:'v0', n:'원본', ls:[ln('')]}]).map(v => ({...v, ls:v.ls && v.ls.length ? unpackLs(v.ls) : [ln('')]}))}; };
const prefDoc = () => { const d = {}; PREF.forEach(k => { if (S[k] !== undefined && (k !== 'sg' || S.sg)) d[k] = jc(S[k]); }); d.lex = jc(LEX); return {id:'x_prefs', d}; }, chatDoc = c => ({id:'a_' + c.id, d:{...c, m:c.m.map(m => ({...m, ls:packLs(m.ls)}))}});
const skipNt = n => isGhost(n) || jEmpty(n) && !UIX['n_' + n.id], sigOf = n => { const {vs, ...o} = n; return JSON.stringify(o) + '|' + vs.map(v => v.n).join('|'); }, sigSame = (s, n) => s && s.a && s.a.length === n.vs.length && s.a.every((x, i) => x === n.vs[i].ls) && s.f === sigOf(n), sigPut = n => { SIG[n.id] = {f:sigOf(n), a:n.vs.map(v => v.ls)}; };
/* 달라진 것을 찾아 적는다. 열린 노트는 늘 통째로, 나머지는 겉과 줄 묶음만 견주고, 손이 멈추면 통째로 한 번 더(full)
   그 사이에 다른 기기에서 온 것은 되돌리지 않는다(UIX = 화면이 마지막으로 받아 간 모습과 견줌)
   ⚠️ 저장해 둔 모습은 화면의 물건과 아무것도 나눠 갖지 않는다(jc). 나눠 가지면 화면이 배열을 그 자리에서 고칠 때 견줄 것까지 함께 바뀌어 달라진 줄 모른다 */
function acCollect(full) {
  if (!AC.ready) return 0; let n = 0; const put = d => { const u = UIX[d.id]; if (u && NC.same(u, d)) return; d = jc(d); NE.put(d, u || null); UIX[d.id] = d; PDS.add(d.id); n++; };
  if (S.notes.length > 1) { const on = [S.id, ...openIds()]; S.notes = S.notes.filter(x => !isGhost(x) || on.includes(x.id)); }
  const op = new Set([S.id, ...openIds()]); S.notes.forEach(x => { if (skipNt(x) || !full && !op.has(x.id) && sigSame(SIG[x.id], x)) return; if (x.gh) delete x.gh; put({id:'n_' + x.id, d:packNt(x)}); sigPut(x); });
  S.trash.forEach(x => { if (!full && SIG[x.n.id] === x) return; put({id:'n_' + x.n.id, d:{...packNt({...x.n, vs:x.n.vs.map(v => ({...v}))}), tr:{at:x.at, nb:x.nb || null, nbn:x.nbn || '', i:x.i || 0}}}); SIG[x.n.id] = x; });
  put(prefDoc()); S.ais.forEach(c => put(chatDoc(c))); Object.entries(S.yt).forEach(([v, y]) => { const c = !UIX['y_' + v] && NE.docs['y_' + v]; if (c && !c.del) { S.yt[v] = jc(c.d); UIX['y_' + v] = c; } else if (/^[\w-]{6,20}$/.test(v)) put({id:'y_' + v, d:jc(y)}); });
  if (GONE.length) { const have = new Set([...S.notes.map(x => 'n_' + x.id), ...S.trash.map(x => 'n_' + x.n.id), ...S.ais.map(c => 'a_' + c.id)]); GONE.splice(0).forEach(id => { if (have.has(id) || !NE.docs[id] || NE.docs[id].del) return; NE.put({id, del:1}, UIX[id] || null); delete UIX[id]; delete SIG[id.slice(2)]; PDS.add(id); n++; }); }
  if (n) { SVS.edit(); acPaint(); acKeep(); acPushSoon(); } return n;
}
let coT = 0, coF = 0; function noteSave() { if (!acOn) return; if (!TRY) { clearTimeout(saveT); saveT = setTimeout(acDevKeep, 500); } if (!AC.ready) return; if (!coT) coT = setTimeout(() => { coT = 0; acCollect(); }, 200); clearTimeout(coF); coF = setTimeout(() => acCollect(true), 15e3); }
const acDevKeep = () => { clearTimeout(saveT); const o = {}; DEVK.forEach(k => { o[k] = S[k]; }); if (sgLegacy) o.sg = sgLegacy.value; if (AC.wm0 && !S.wm) o.wm = AC.wm0; store.set('', o); };
const isTr = d => !!(d && d.tr), clr = (o, n) => { Object.keys(o).forEach(k => { if (!(k in n)) delete o[k]; }); return Object.assign(o, n); };
function prefUi(d) { PREF.forEach(k => { if (d[k] !== undefined) S[k] = jc(d[k]); }); if (Array.isArray(d.lex) && d.lex.length) { LEX = jc(d.lex); lexSort(); lexV++; } coreOn = S.core; bent = S.bent; CPM = S.cpm; }
// 저장된 모습 하나를 화면의 물건으로. 있던 노트는 같은 물건을 고쳐 쓴다(열린 창과 되돌리기가 쥐고 있다)
function toUi(id, doc) {
  const k = id.slice(2), t = id[0], d = doc.d; if (t === 'x') { if (id === 'x_prefs') { if (!doc.del) prefUi(d); UIX[id] = prefDoc(); } return; }
  if (t === 'y') { if (doc.del) delete S.yt[k]; else S.yt[k] = jc(d); UIX[id] = {id, d:jc(d)}; return; }
  if (t === 'a') { const i = S.ais.findIndex(c => c.id === k); if (doc.del) { if (i >= 0) S.ais.splice(i, 1); delete UIX[id]; return; } const c = {...jc(d), m:jc(d.m || []).map(m => ({...m, ls:unpackLs(m.ls || [])}))}; if (i < 0) S.ais.push(c); else clr(S.ais[i], c); UIX[id] = jc(chatDoc(c)); return; }
  const i = S.notes.findIndex(n => n.id === k), j = S.trash.findIndex(x => x.n.id === k); if (doc.del) { if (i >= 0) S.notes.splice(i, 1); if (j >= 0) S.trash.splice(j, 1); delete UIX[id]; delete SIG[k]; return; }
  // 회의록 앱에서 '노트로' 를 끈 회의: 글은 회의 쪽에 있고 여기서는 목록에만 없다. 지운 것이 아니라 표지도 휴지통도 쓰지 않는다. 다시 켜면 노트북과 판까지 그대로 돌아온다
  if (d.mo && !isTr(d)) { if (i >= 0) S.notes.splice(i, 1); if (j >= 0) S.trash.splice(j, 1); UIX[id] = {id, d:jc(d)}; delete SIG[k]; return; }
  if (isTr(d)) { if (i >= 0) S.notes.splice(i, 1); const {tr, ...n} = d, x = {n:jc(n), at:tr.at || jNow(), nb:tr.nb || null, nbn:tr.nbn || '', i:tr.i || 0}; if (j >= 0) S.trash[j] = x; else { S.trash.push(x); S.trash.sort((a, b) => a.at < b.at ? 1 : -1); } UIX[id] = {id, d:{...jc(packNt(x.n)), tr:{at:x.at, nb:x.nb, nbn:x.nbn, i:x.i}}}; SIG[k] = x; return; }
  if (j >= 0) S.trash.splice(j, 1); const n = openNt(jc(d)); n.id = k; let o = n; if (i < 0) S.notes.unshift(n); else {
    o = S.notes[i]; const was = o.vs; n.vs.forEach(v => { const p = was.findIndex(w => w.i && w.i === v.i), w = was[p]; if (!w) return; if (NC.same(packLs(w.ls), packLs(v.ls))) { v.ls = w.ls; return; } });
    // 되돌리기에 담아 둔 옛 모습에도 다른 기기에서 온 줄을 넣어 둔다: 되돌려도 그 줄이 사라지지 않게
    n.vs.forEach((v, q) => { const p = was.findIndex(w => w.i && w.i === v.i), u = p >= 0 && U[k + '|' + p]; if (u && was[p].ls !== v.ls) { const f = l => l.slice(-40).map(x => ({...x, ls:NC.mergeLines(was[p].ls, x.ls, v.ls)})); U[k + '|' + p] = {un:f(u.un), re:f(u.re)}; } if (p !== q) delete U[k + '|' + q]; }); clr(o, n); if (!o.vs[S.v] && S.id === k) S.v = 0; }
  UIX[id] = {id, d:jc(packNt(o))}; sigPut(o);
}
const acStale = () => Object.keys(NE.docs).filter(id => { const d = NE.docs[id], u = UIX[id]; if (APX[id] === d) return false; if (d.del ? !u : u && NC.same(u, d)) { APX[id] = d; return false; } return true; });
/* 지금 화면을 바꿔도 되는지. 쓰는 글과 손짓과 열린 판을 끊지 않고, 뷰 모드(강단)에서는 끝까지 아무것도 바꾸지 않는다 */
let acIn = 0, acComp = false; ['keydown', 'input', 'pointerdown', 'touchstart', 'touchmove'].forEach(k => document.addEventListener(k, () => { acIn = Date.now(); }, {passive:true, capture:true})); document.addEventListener('compositionstart', () => { acComp = true; }, true); document.addEventListener('compositionend', () => { acComp = false; }, true);
function acFree() { if (S.view || S.sheet && S.sheet.k !== 'acct' || $('menuWrap').firstChild || BKC.on || g || nd || rd || CM || acComp || S.pick || app.classList.contains('holding')) return false; const a = document.activeElement, f = a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && app.contains(a); if (f && document.hasFocus()) return false; return !S.edit || Date.now() - acIn > 2500 || !document.hasFocus(); }
// 다른 기기에서 온 것이 버튼 기록(use.js)뿐이면 화면을 다시 그리지 않고 숫자만 받는다
const usOnly = () => { const d = NE.docs.x_prefs, u = UIX.x_prefs, f = x => ({...x.d, us:0, usn:0}); return !!(d && u && !d.del && d.d && NC.same(f(d), f(u))); };
let apT = 0; function acApplySoon(ms = 80) { if (!apT) apT = setTimeout(acApply, ms); }
function acApply() {
  clearTimeout(apT); apT = 0; if (!AC.ready) return; acCollect(); let ids = acStale(); if (ids.includes('x_prefs') && usOnly()) { const d = NE.docs.x_prefs; S.us = jc(d.d.us || {}); S.usn = jc(d.d.usn || {}); UIX.x_prefs = prefDoc(); APX.x_prefs = d; ids = ids.filter(i => i !== 'x_prefs'); acKeep(); } if (!ids.length) { if (AC.pendingNote && AC.heard) { acHash(); render(); } acPurge(); acPaint(); return; } if (!acFree()) { apT = setTimeout(acApply, 700); return; }
  const s = S.edit ? sel() : null, at = s && [s.a, s.z].map(p => [(L()[p[0]] || {}).i, p[1], (L()[p[0]] || {t:''}).t]), cur = S.id, had = S.notes.some(n => n.id === cur), y0 = main.scrollTop; ids.forEach(id => { const d = NE.docs[id]; toUi(id, d); APX[id] = d; }); acFix();
  if (AC.pendingNote && (AC.heard || S.notes.some(n => n.id === AC.pendingNote))) { acHash(); render(); }
  else if (S.id !== cur) { if (S.edit) endEdit(); if (had) { if (lay() === 'one') S.scr = 'list'; toast((x => x && x.d && x.d.mo && !x.d.tr)(NE.docs['n_' + cur]) ? '회의록 앱에서 뺀 노트예요' : '다른 기기에서 지운 노트예요'); } S.v = 0; render(); }
  else if (S.edit) { patch(); const p = at.map(([i, o, t]) => { const k = L().findIndex(l => l.i === i); if (k < 0) return null; const n = L()[k].t; return [k, t === n ? o : n.startsWith(t.slice(0, o)) ? o : n.endsWith(t.slice(o)) ? n.length - t.length + o : Math.min(o, n.length)]; }); if (document.activeElement === ed) { const a = p[0] || p[1] || [Math.max(0, L().length - 1), 0]; setSel(a, p[1] || a); } renderDoc(); drawList(); renderOl(); if (S.wm) dk(); }
  else { render(); main.scrollTop = y0; } if (S.sheet) drawSheet(); acPurge(); acPaint(); acKeep(); acPushSoon();
}
// 휴지통 비우기는 계정의 '며칠 두기' 가 화면에까지 들어온 뒤에만
function acPurge() { if (!AC.purge || !netReady()) return; AC.purge = 0; if (trPurge()) save(); }
// 화면이 서 있을 노트가 늘 있게. 아무것도 없으면 아직 저장하지 않는 빈 자리(ghost)
function acFix() {
  if (S.notes.length > 1) S.notes = S.notes.filter(n => !isGhost(n) || n.id === S.id && S.edit); if (!S.notes.length) S.notes.push(ghost()); const has = id => S.notes.some(n => n.id === id);
  if (S.wm) { S.wm.w.forEach(w => { if (!w.tabs) return; w.tabs = w.tabs.filter(t => has(t.id)); w.k = Math.max(0, Math.min(w.k || 0, w.tabs.length - 1)); if (w.t === 'note' && !w.tabs.length) w.t = 'empty'; }); if (!S.wm.w.some(w => w.t === 'note')) S.wm = null; else if (S.wm.w[S.wm.h] && S.wm.w[S.wm.h].t !== 'note') S.wm.h = S.wm.w.findIndex(w => w.t === 'note'); }
  if (!has(S.id)) { const l = S.notes.filter(n => n.k !== 'dic').sort((a, b) => a.up < b.up ? 1 : -1); S.id = (l[0] || S.notes[0]).id; S.v = 0; }
}

/* ----- 계정 ----- */
const codeOf = e => String((e && e.code) || (e && e.message) || ''), stOf = e => /permission/.test(codeOf(e)) ? 'rules' : /unavailable|network|offline|deadline/.test(codeOf(e)) || navigator.onLine === false ? 'off' : 'err';
const dataRef = () => AC.fb.db.collection('users').doc(AC.uid).collection('data'), docSnap = x => { let doc; try { doc = JSON.parse(NC.unwrap(x)); } catch (_) { doc = null; } return {rev:+x.rev || 0, doc, w:x.w || '', ws:Array.isArray(x.ws) ? x.ws : []}; };
function acTx(id, f) {
  if (!AC.fb || !AC.fb.auth.currentUser || AC.fb.auth.currentUser.uid !== AC.uid) return Promise.reject({code:'unavailable'}); const {db, fv} = AC.fb, root = dataRef(), ref = root.doc('note_' + id);
  const ep = AC.ep;
  return db.runTransaction(async t => {
    const s = await t.get(ref), r = f(s.exists ? docSnap(s.data()) : null);
    let saved = false;
    if (r.write) {
      t.set(ref, {v:NC.V, rev:r.rev, del:!!r.doc.del, ...NC.wrap(r.j), ...NC.link(r.doc), w:r.w, ws:r.ws, dev:DEV0, nAt:fv.serverTimestamp()});
      if (r.hist) {
        const j = JSON.stringify(r.hist);
        if (NC.bytes(j) < NC.J_MAX) { t.set(histRef(root, histKey(id.slice(2))), histData(id.slice(2), j)); saved = true; }
      }
    }
    return {rev:r.rev, doc:r.doc, saved};
  }).then(r => {
    if (r.saved) histClean(id.slice(2), ep).catch(() => {});
    return r;
  });
}
function acSt(st, why) { SVS.set(st); AC.why = why || ''; acPaint(); }
let puT = 0, puAt = 0, puBack = 0;
// 멈추고 1.5초 뒤, 계속 쓰는 중이어도 6초에 한 번은 보낸다
function acPushSoon(ms) { if (TRY || !AC.uid) return; const n = Date.now(); if (!puT) puAt = n; clearTimeout(puT); puT = setTimeout(acPush, ms === undefined ? Math.max(0, Math.min(1500, 6000 - (n - puAt))) : ms); }
async function acPush() {
  clearTimeout(puT); puT = 0; if (TRY || !AC.ready || !AC.fb || !AC.uid) return; const uid = AC.uid, left = () => NE.dirty().filter(id => !NE.bad[id]).length; acCollect(); if (!left() && !AC.picN) { AC.bad = Object.keys(NE.bad).length; if (AC.heard && SVS.st !== 'ok' && SVS.st !== 'rules') acSt('ok'); else if (AC.heard && SVS.st === 'ok') { SVS.set('ok'); acPaint(); } return; } if (navigator.onLine === false) { acSt('off'); return; }
  if (SVS.st === 'ok') acSt('wait'); try { await acKeepNow(); await NE.pushAll(); if (AC.uid !== uid) return; await picUp(); if (AC.uid !== uid) return; phPutSoon(); puBack = 0; AC.bad = Object.keys(NE.bad).length; AC.seen = Date.now(); acKeep(); if (left() || AC.picN) { acSt('wait'); acPushSoon(); } else acSt(AC.heard ? 'ok' : 'wait'); }
  catch (e) { if (AC.uid !== uid) return; acKeep(); acSt(stOf(e), codeOf(e)); puBack = Math.min(120e3, puBack ? puBack * 2 : 4000); acPushSoon(SVS.st === 'rules' ? 120e3 : puBack); }
}
function acStop() { clearTimeout(acListen.t); AC.un.splice(0).forEach(f => { try { f(); } catch (_) {} }); }
// 지난번에 들은 뒤로 바뀐 것만 듣는다(10분 겹쳐서). 처음 여는 기기는 모두
function acListen() {
  acStop(); if (TRY || !AC.fb || !AC.uid) return; if (navigator.onLine === false) acSt('off'); const uid = AC.uid, T = AC.fb.ts, from = T.fromMillis(Math.max(0, AC.at - 10 * 60e3)), bad = e => { if (AC.uid !== uid) return; acStop(); acSt(stOf(e), codeOf(e)); acListen.t = setTimeout(acListen, SVS.st === 'rules' ? 120e3 : 20e3); if (AC.sheetR) drawSheet(); };
  AC.un.push(dataRef().where('nAt', '>', from).onSnapshot(s => {
    if (AC.uid !== uid) return; let top = AC.at; s.docChanges().forEach(c => { if (c.type === 'removed' || !/^note_[nxay]_/.test(c.doc.id)) return; const x = c.doc.data({serverTimestamps:'estimate'}), id = c.doc.id.slice(5); if (NE.pull(id, docSnap(x))) PDS.add(id); else if (NE.docs[id]) PDS.add(id); if (!s.metadata.fromCache && !c.doc.metadata.hasPendingWrites && x.nAt && x.nAt.toMillis) top = Math.max(top, x.nAt.toMillis()); });
    if (s.metadata.fromCache) { if (!AC.heard) acSt('off'); return; } AC.at = top; AC.seen = Date.now(); const first = !AC.heard; AC.heard = true; acKeep(); acApplySoon(0); if (NE.dirty().length || AC.picN) acPushSoon(0); else acSt('ok'); if (first) { if (!S.edit && !S.view) drawList(); picMiss(); AC.purge = 1; }
  }, bad));
}
const acJs = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no({code:'unavailable'}); }; document.head.append(s); });
let fbP = null;
function fbLoad() {
  return fbP || (fbP = (async () => {
    if (!(window.firebase && firebase.auth && firebase.firestore)) for (const s of FB_JS) await acJs(s); const ap = firebase.apps.find(a => a.name === 'note') || firebase.initializeApp(NEMU && NEMU.project ? {...FB_CFG, projectId:NEMU.project} : FB_CFG, 'note'), auth = ap.auth(), db = ap.firestore(); if (NEMU && NEMU.project) { auth.useEmulator('http://127.0.0.1:9099', {disableWarnings:true}); db.useEmulator('127.0.0.1', 8080); }
    AC.fb = {auth, db, fv:firebase.firestore.FieldValue, ts:firebase.firestore.Timestamp, blob:firebase.firestore.Blob, did:firebase.firestore.FieldPath.documentId()}; auth.onAuthStateChanged(u => { acUser(u).catch(e => { acSt('err', codeOf(e)); }); }); return AC.fb;
  })().catch(e => { fbP = null; throw e; }));
}
// 도구를 못 받으면(인터넷 없음) 이 기기에만 쓰다가, 다시 이어 본다
let fbT = 0; function fbTry() { clearTimeout(fbT); if (TRY || AC.fb) return; fbLoad().catch(e => { acSt(stOf(e), codeOf(e)); gateSay(loginMsg(e)); fbT = setTimeout(fbTry, 15e3); }); }
async function acUser(u) {
  if (!u) { acStop(); if (AC.uid && !AC.leaving) AC.gate = '다시 로그인해 주세요. 이 기기에 쓴 글은 그대로 있어요'; if (!AC.leaving) showGate(); return; }
  if (AC.uid && AC.uid !== u.uid) { acCollect(true); await acKeepNow(); acWipe(); } AC.email = u.email || ''; lsSet(LS_U, JSON.stringify({uid:u.uid, email:AC.email})); if (AC.uid !== u.uid) await openStore(u.uid); hideGate(); acListen(); acPushSoon(0); phTake();
}
// ep: 계정을 비울 때마다 하나씩 는다. 물어 둔 것(링크 그림, 챕터)이나 줄이던 그림이 늦게 와도 다음 계정에 들어가지 않게, 물은 때의 값과 견준다
function acWipe() { sgLegacy=null; jResetSuggestions(); AC.ep++; [LKA, YTF, YTI].forEach(s => s.clear()); LKG.length = 0; lkgNo = false; acStop(); clearTimeout(kpT); kpT = 0; clearTimeout(puT); puT = 0; SVS.reset(); NE.clear(); [UIX, APX, SIG, LASTR].forEach(o => Object.keys(o).forEach(k => { delete o[k]; })); PDS.clear(); MINE.clear(); GONE.length = 0; Object.assign(AC, {uid:'', email:'', ready:false, heard:false, at:0, seen:0, picN:0, em:0, atKept:undefined, dbN:0, dbW:null, emNo:0, dbLate:0}); if (S.edit) endEdit(); S.sheet = null; $('layer').innerHTML = ''; S.wm = null; S.notes = [ghost()]; S.trash = []; S.ais = []; S.yt = {}; S.ypos = {}; S.off = {n:{}, f:{}}; Object.keys(U).forEach(k => { delete U[k]; }); prefUi(jc(PREF0.d)); acFix(); render(); }
// 옛 기기 기록은 처음 설정에 섞지 않는다. 저장이 끝나기 전 닫혀도 다시 옮길 수 있게 둔다.
let sgLegacy = null;
if (!P2 && S.sg) {
  try {
    const owner=JSON.parse(lsGet(LS_U)||'null')?.uid;
    if (!TRY && owner) sgLegacy={owner,value:S.sg};
  } catch (_) {}
  delete S.sg;
}
function acImportSg(uid) {
  const doc=NE.docs.x_prefs;
  if (sgLegacy?.owner!==uid || !doc?.d) return;
  const sg=NC.importSg(doc.d.sg,sgLegacy.value,DEV0,jDay(TODAY));
  if (!sg) return;
  if (sg!==doc.d.sg) NE.put({...doc,d:{...doc.d,sg}},doc);
  PDS.add(doc.id);
}
const PREF0 = jc(prefDoc());   // 아무것도 고치지 않은 처음 설정. 새 기기의 처음 설정이 계정의 것을 덮지 않게 밑그림(rev 0)으로만 쓴다
async function openStore(uid) {
  let l = [], m = null; try { [l, m] = await Promise.all([NDB.all(uid), NDB.get('meta', uid)]); } catch (e) { AC.dbW = e; AC.dbN = 2; SVS.fail(); } AC.uid = uid; NE.docs.x_prefs = PREF0; NE.base.x_prefs = {rev:0, doc:PREF0}; (l || []).forEach(r => { if (NE.load(r)) LASTR[r.id] = r; }); AC.at = (m && +m.at) || 0; AC.seen = (m && +m.seen) || 0; AC.atKept = AC.at;
  // 지난번에 창이 갑자기 닫혀 IndexedDB 까지 못 간 글
  try { const e = JSON.parse(lsGet(LS_E) || 'null'); if (e && e.uid === uid) { AC.em = 1; Object.values(e.r).forEach(x => { if (x && x.rec && NC.isDoc(x.rec.doc)) { if (NE.docs[x.rec.id]) NE.join(x.rec, x.last); else NE.load(x.rec); PDS.add(x.rec.id); } }); } } catch (_) {}
  acImportSg(uid);
  if (SVS.db && l.length === 0) { AC.dbLate = 1; } const want = S.id, wv = S.v; Object.keys(NE.docs).forEach(id => { const d = NE.docs[id]; if (id === 'x_prefs' || !d.del) toUi(id, d); APX[id] = d; }); UIX.x_prefs = prefDoc(); S.notes.sort((a, b) => a.up < b.up ? 1 : -1); S.wm = AC.wm0 || S.wm; AC.wm0 = null; S.id = want; S.v = wv; acFix(); if (S.v >= nt().vs.length) S.v = 0; AC.ready = true; AC.pendingNote = noteHash(location.hash); await picCount(); if (NE.dirty().length || AC.picN) SVS.pend = true;
  const linked = acHash(); render();
  if (!linked && (location.hash === '#q' || S.qo && TOUCH)) quick(1);
  acPaint(); acKeep(); if (S.off) offKeep();
}
/* ---------- PlaudHub 에서 보낸 초안 받기(hb-note.v1) ----------
   notein/{uid}/in 의 문서 하나 = 노트 하나(같은 녹음은 같은 노트를 바꾼다). 받아서 계정에 닿은 뒤에만 그 칸을 비운다.
   · 이 기기가 계정의 설정(노트북 목록)을 들은 뒤에 받는다: 먼저 받으면 다른 기기에서 만든 노트북을 몰라 받은함으로 잘못 간다. 쓰는 중과 뷰 모드에서는 기다린다(acFree)
   · j.nb = 넣을 노트북이나 폴더, j.mk = 고르기 판에서 새로 만든 폴더 · 노트북. 이름표(id)는 PlaudHub 가 지어 보내므로 두 기기가 함께 받아도 하나다
   · __tree = 고르기 판에 그릴 목록. 노트북 탭의 것(이름 · 색 · 그림 · 이름 글꼴 · 노트 수)을 그대로. 그림과 글꼴은 처음 나온 줄에 한 번만 싣는다 */
let phT = 0, phOn = 0, phPT = 0, phWas = ''; const phRdy = () => AC.ready && AC.heard && !acStale().includes('x_prefs');   // 계정의 설정까지 화면에 들어왔나
function phTake(n = 0) {
  clearTimeout(phT); if (TRY || !AC.uid || phOn) return; if (!phRdy() || !acFree()) { if (n < 600) phT = setTimeout(() => phTake(n + 1), 1000); return; }
  phOn = 1; const uid = AC.uid; noteInTake(uid).catch(() => {}).then(() => { phOn = 0; phPut(); });
}
function phTree() {
  const ic = new Set(), fo = new Set(); return (S.nbs || []).map(b => {
    const k = icOf(b), f = b.ff && FF[b.ff], o = {id:b.id, n:b.n, up:upOf(b), f:b.f ? 1 : 0, c:b.c || 0, ic:k, m:nbIn(b).length}; if (b.f && inNb(b.id).length) o.w = 1; if (isArc(b)) o.a = 1;
    if (!ic.has(k)) { ic.add(k); o.p = ICON[k]; } if (f && f.f) { o.ff = b.ff; if (!fo.has(b.ff)) { fo.add(b.ff); o.fo = {f:f.f, z:f.z || 0, face:f.face || [], css:f.css || []}; } } return o;
  });
}
// 바뀐 때만 적는다. 끝의 이름 없는 줄 {m:1, at, mk}: at = 적은 때 · mk = 여기서 받아 만든 폴더와 노트북의 이름표. 나중에 지워도 남아서 PlaudHub 가 '아직 못 받은 것' 과 '받았는데 지운 것' 을 가른다
const LS_MK = 'noteapp_phmk', phGot = uid => { try { const o = JSON.parse(lsGet(LS_MK) || '{}'); return o.uid === uid && Array.isArray(o.l) ? o.l : []; } catch (_) { return []; } };
function phPut() {
  clearTimeout(phPT); phPT = 0; if (TRY || !AC.fb || !AC.fb.db || !AC.uid || !phRdy()) return; const uid = AC.uid; let t; try { t = phTree(); } catch (_) { return; } const mk = phGot(uid), k = uid + JSON.stringify([t, mk]); if (k === phWas) return; phWas = k;
  AC.fb.db.collection('notein').doc(uid).collection('in').doc('__tree').set({v:'hb-note.v1', j:JSON.stringify({tree:[...t, {m:1, at:Date.now(), mk}]}), at:firebase.firestore.FieldValue.serverTimestamp()}).catch(() => { if (phWas === k) phWas = ''; });
}
const phPutSoon = () => { if (!phPT) phPT = setTimeout(phPut, 2500); };
function phMake(mk) {
  if (!Array.isArray(mk)) return; for (const b of mk.slice(0, 40)) {
    const n = b && typeof b.n === 'string' ? b.n.trim().slice(0, 24) : ''; if (!n || !/^b[a-z0-9]{6,24}$/.test(b.id)) continue; lsSet(LS_MK, JSON.stringify({uid:AC.uid, l:[...phGot(AC.uid).filter(x => x !== b.id), b.id].slice(-80)})); if (S.nbs.some(x => x.id === b.id)) continue;
    const x = {id:b.id, n, c:Number.isInteger(b.c) && b.c > 0 && b.c < 13 ? b.c : 8, ic:'', ff:'', up:S.nbs.some(y => y.id === b.up && y.f) ? b.up : '', k:'', v:'date'}; if (b.f) Object.assign(x, {f:1, o:1}); S.nbs.push(x); opUp(x);
  }
}
async function noteInTake(uid) {
  if (!AC.fb || !AC.fb.db) return;
  const ep = AC.ep;
  let snap; try { snap = await AC.fb.db.collection('notein').doc(uid).collection('in').get(); }
  catch (e) { toast2('PlaudHub 초안을 읽지 못했어요\n' + codeOf(e), [['확인', () => {}]]); return; }
  if (snap.empty || AC.ep !== ep || AC.uid !== uid) return;
  const done = [];
  for (const doc of snap.docs) {
    if (AC.ep !== ep || AC.uid !== uid || AC.leaving) return;
    try {
      if (doc.id === '__tree') continue; const d = doc.data(); if (d.v !== 'hb-note.v1') continue;
      const j = JSON.parse(d.j); if (!j || !j.md) continue;
      const id = 'ph_' + doc.id, vs = [{n:'원본', ls:phLines(j.md)}];
      S.nbs = S.nbs || []; phMake(j.mk); const nb = j.nb === 'inbox' || S.nbs.some(b => b.id === j.nb) ? j.nb : '';
      // 휴지통에 있던 것을 다시 보냈으면 꺼내서 바꾼다: 그대로 두면 같은 이름표가 둘이 되어 새 글이 휴지통으로 딸려 간다
      const tr = (S.trash || []).find(x => x.n.id === id); if (tr) trBack(tr, 1);
      const old = S.notes.find(x => x.id === id);
      // (0102 HB) 고르지 않은 새 초안과 받은함을 고른 초안은 받은함 노트북으로. 아직 없으면 만든다
      if ((j.nb === 'inbox' || !old && !nb) && !S.nbs.some(b => b.id === 'inbox')) S.nbs.unshift({id:'inbox', n:'받은함', c:9, ic:'', ff:'', k:'', v:'date'});
      if (old) {
        // histSave는 열린 노트 전용이라 같은 기록 쓰기 경로에 직접 보낸다.
        if (S.id === id && S.edit) endEdit();
        const before = JSON.stringify(packNt(old));
        await histWrite(id, ep, before, 'PlaudHub 초안 받기 전');
        if (AC.ep !== ep || AC.uid !== uid || AC.leaving) return;
        if (!S.notes.includes(old) || (S.id === id && S.edit) || JSON.stringify(packNt(old)) !== before) continue;
        old.title = j.title || old.title; old.up = jNow(); old.vs = vs; if (nb) old.nb = nb; if (S.id === id) S.v = 0;
      }
      else { S.notes.unshift({id, k:'etc', nb:nb || 'inbox', day:'', date:TODAY, up:jNow(), title:j.title || 'PlaudHub 초안', en:'', ref:'', vs}); }
      done.push({doc, key:'n_' + id, expected:jc(packNt(old || S.notes[0]))});
    } catch (_) {}
  }
  if (!done.length || AC.ep !== ep || AC.uid !== uid) return;
  save(); acCollect(true); render();
  await acPush();
  // 전송 중이거나 실패해도 acPush는 돌아온다. 계정이 확인한 판만 비운다.
  let count = 0;
  for (const {doc, key, expected} of done) {
    if (AC.ep !== ep || AC.uid !== uid || AC.leaving) return;
    const base = NE.base[key];
    if (!base || !base.rev || !NC.same(base.doc.d, expected)) continue;
    count++;
    try { await doc.ref.delete(); } catch (_) {}
  }
  if (count && AC.ep === ep && AC.uid === uid) toast('PlaudHub 초안 ' + count + '개를 노트로 받았습니다');
}
async function acOut() {
  acCollect(true); await acKeepNow().catch(() => {}); const uid = AC.uid, clean = !NE.dirty().length && !AC.picN, fc = clean && !fPend(); AC.leaving = true; closeSheet(); try { await (await fbLoad()).auth.signOut(); } catch (_) {} acWipe(); lsSet(LS_U, null); store.set('', {theme:S.theme});
  // 모두 계정에 있으면 이 기기의 사본은 지운다. 아직 못 보낸 글이 있으면 두었다가 다시 로그인할 때 보낸다
  if (clean) NDB.run(['doc', 'meta', 'pic'], 'readwrite', t => { ['doc', 'pic'].forEach(n => t.objectStore(n).delete(IDBKeyRange.bound(uid + '|', uid + '|\uffff'))); t.objectStore('meta').delete(uid); }).catch(() => {}); if (fc) FDB.wipe(uid).catch(() => {}); AC.leaving = false; showGate();
}

/* ----- 로그인 화면 ----- 구글 단추는 두지 않는다: 같은 이메일이면 비밀번호 로그인이 풀릴 수 있다(docs/rotation/google-login.md) */
const loginMsg = e => { const c = codeOf(e); return /invalid-credential|wrong-password|user-not-found|invalid-login/.test(c) ? '이메일이나 비밀번호가 맞지 않아요' : /invalid-email/.test(c) ? '이메일 주소를 다시 봐 주세요' : /too-many/.test(c) ? '여러 번 틀려서 잠시 막혔어요. 조금 뒤에 다시 해 주세요' : /network|unavailable|offline/.test(c) ? '인터넷에 연결되지 않아 로그인하지 못했어요' : /token-expired|requires-recent/.test(c) ? '로그인이 끝났어요. 이메일과 비밀번호로 로그인해 주세요' : '로그인하지 못했어요. 잠시 뒤 다시 해 주세요'; };
const gateSay = t => { const m = $('gmsg'); if (m) m.textContent = t; };
function showGate() {
  if (TRY || $('gate')) { if ($('gate') && AC.gate) gateSay(AC.gate); return; } if (S.edit) endEdit(); const e = document.createElement('div'); e.id = 'gate'; e.innerHTML = `<form class="gcard" id="gform"><div class="brand"><img src="pencil-192.png" alt="" width="52" height="52" draggable="false">노트</div><p id="gmsg" role="status">${esc(AC.gate || 'Sweeter와 같은 계정으로 로그인하면 노트가 모든 기기에서 이어져요')}</p><div id="gsame"></div><input class="fld" id="gem" type="email" inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="이메일" aria-label="이메일" value="${esc(AC.email)}"><input class="fld" id="gpw" type="password" autocomplete="current-password" placeholder="비밀번호" aria-label="비밀번호"><button class="btn pri w" type="submit">로그인</button></form>`; app.append(e);
  $('gform').addEventListener('submit', x => { x.preventDefault(); const m = $('gem').value.trim(), p = $('gpw').value; if (!m || !p) { gateSay('이메일과 비밀번호를 적어 주세요'); return; } gateDo(fb => fb.auth.signInWithEmailAndPassword(m, p)); });
  sameUser().then(u => { const b = $('gsame'); if (!u || !b) return; b.innerHTML = `<button class="btn pri w" type="button" id="gsw"><span>이 계정으로 계속<small>${esc(u.email)}</small></span></button><div class="gor">또는</div>`; $('gsw').onclick = () => gateDo(async fb => { const x = await sameUser(); if (!x) throw {code:'auth/user-token-expired'}; await fb.auth.updateCurrentUser(x); }); }).catch(() => {});
}
async function gateDo(f) { const b = () => document.querySelectorAll('#gate button'); b().forEach(x => { x.disabled = true; }); gateSay('로그인하는 중이에요'); try { await f(await fbLoad()); } catch (e) { gateSay(loginMsg(e)); } b().forEach(x => { x.disabled = false; }); }
function hideGate() { AC.gate = ''; const e = $('gate'); if (e) e.remove(); }
// 같은 주소의 Sweeter 에 로그인되어 있으면 그 계정을 이어 쓴다 (Sweeter 는 파이어베이스의 기본 이름을 쓴다)
async function sameUser() { await fbLoad(); let d = firebase.apps.find(a => a.name === '[DEFAULT]'); if (!d) { d = firebase.initializeApp(FB_CFG); if (NEMU && NEMU.project) d.auth().useEmulator('http://127.0.0.1:9099', {disableWarnings:true}); } const u = await new Promise(ok => { const off = d.auth().onAuthStateChanged(x => { setTimeout(() => off(), 0); ok(x); }); }); return u && !u.isAnonymous && u.email ? u : null; }

/* ----- 그림 ----- 기기에 먼저, 계정에는 뒤에서. 다른 기기의 그림은 보일 때 하나씩 받아 온다 */
const PQ = {}; let picQ = [], picR = 0;
/* 손그림은 획(st)이 원본이고, 흰 바탕의 그림(b)을 함께 둔다: 옛 판과 획을 못 푸는 기기에서는 그림으로 보인다. 계정에는 획을 눌러 담아(deflate) s 로, 한 문서에 넘치면 note_p_이름_k 로 나눠 둔다
   그림 속의 이미지(st.im)는 저마다 제 문서가 있다. 그것까지 온 다음에 보인다 */
const picSrc = (p, r) => { PIC[p] = r.st ? dwPic(r.st) : {u:URL.createObjectURL(r.b), w:r.w, h:r.h}; if (r.st) picNest(p, r.st); picShow(p); if (Object.keys(PICIN).some(k => PICIN[k].has(p)) && !S.view) { patch(); dkSoon(); } };
const PICIN = {}, picNest = (p, st) => { const l = (st.im || []).map(m => m.p).filter(Boolean); if (l.length) PICIN[p] = new Set(l); }, picHas = p => Object.prototype.hasOwnProperty.call(PIC, p);
const picIns = r => Promise.all(((r && r.st && r.st.im) || []).map(m => m.p && !picHas(m.p) ? picGet(m.p).then(q => { if (q && !picHas(m.p)) picSrc(m.p, q); }, () => {}) : 0));
// 옛 판이 볼 그림: 30만 바이트 아래가 될 때까지 줄인다(z 를 낮춰야 dwCv 가 1배 아래로도 그린다). 그림 속 이미지 때문에 안 되면 획만이라도
async function stShot(st) { const s = Math.max(st.vb[2], st.vb[3]) || 1; for (const v of [st, {...st, im:[]}]) for (const px of [1600, 1100, 700, 420]) { try { const c = dwCv({...v, z:.001}, Math.min(2, px / s)); if (!c) return null; const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', px > 700 ? .82 : .7)); if (b && b.size && b.size < 3e5) return b; } catch (_) { break; } } return null; }
const zip = async (t, C) => new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new C('deflate-raw'))).arrayBuffer());
const stPack = async st => { const t = JSON.stringify(st); if (window.CompressionStream) try { return {z:1, a:await zip(t, CompressionStream)}; } catch (_) {} return {z:0, a:new TextEncoder().encode(t)}; }, stOpen = async (z, a) => JSON.parse(new TextDecoder().decode(z ? await zip(a, DecompressionStream) : a));
const SMAX = 6e5;
async function picKeep(id, v) { if (TRY) return; if (v.st) { picNest(id, v.st); AC.picN++; const b = await stShot(v.st); AC.picN--; v = {...v, b:b || new Blob([new Uint8Array(0)], {type:'image/jpeg'})}; } const r = {...v, up:0}; AC.picN++; SVS.edit(); acPaint(); const sn = SVS.n; try { await NDB.put('pic', AC.uid + '|' + id, r); SVS.here(sn); } catch (e) { (AC.mem = AC.mem || {})[id] = {...r, ow:AC.uid}; AC.dbW = e; AC.dbN = 2; SVS.fail(); acKeep(5000); } acPaint(); acPushSoon(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }
// 이 기기에 못 적은 그림(AC.mem)을 다시 적는다. 안 되면 던진다: 다 적힐 때까지 '적었다' 고 하지 않는다
const memIds = () => Object.keys(AC.mem || {}).filter(id => AC.mem[id].ow === AC.uid); async function picMem() { const uid = AC.uid; for (const id of memIds()) { const r = AC.mem[id]; if (!r) continue; const {ow, ...o} = r; await NDB.put('pic', uid + '|' + id, o); if (AC.mem[id] === r) delete AC.mem[id]; } }
const picWait = uid => NDB.run('pic', 'readonly', (t, r) => { const o = [], q = t.objectStore('pic').openCursor(IDBKeyRange.bound(uid + '|', uid + '|\uffff')); q.onsuccess = () => { const c = q.result; if (!c) { r(o); return; } if (c.value && c.value.up === 0) o.push(c.key.slice(uid.length + 1)); c.continue(); }; });
async function picCount() { try { AC.picN = (await picWait(AC.uid)).length; } catch (_) {} }
async function picUp() {
  if (!AC.picN) return; const uid = AC.uid, mem = AC.mem || {}; let ids = memIds(); try { ids = [...new Set([...ids, ...await picWait(uid)])]; } catch (_) {} for (const id of ids) { const r = mem[id] || await NDB.get('pic', uid + '|' + id); if (AC.uid !== uid) return; if (r) { const bl = a => AC.fb.blob.fromUint8Array(a), b = bl(new Uint8Array(await r.b.arrayBuffer())), o = {b, w:r.w, h:r.h, ty:r.b.type || 'image/jpeg', dev:DEV0};
      if (r.st) { const {z, a} = await stPack(r.st); Object.assign(o, {z, sn:Math.ceil(a.length / SMAX)}); for (let k = 1; k < o.sn; k++) await dataRef().doc(`note_p_${id}_${k}`).set({s:bl(a.slice(k * SMAX, (k + 1) * SMAX)), dev:DEV0}); o.s = bl(a.slice(0, SMAX)); }
      await dataRef().doc('note_p_' + id).set(o); delete mem[id]; await NDB.put('pic', uid + '|' + id, {b:r.b, w:r.w, h:r.h, ...(r.st ? {st:r.st} : {}), up:1}).catch(() => {}); } } AC.picN = 0;
}
function picWant(p) { if (!acOn || TRY || typeof p !== 'string' || !/^p[\w-]{4,40}$/.test(p) || PQ[p]) return; PQ[p] = 1; picQ.push(p); picGo(); }
function picGo() { while (picR < 3 && picQ.length && AC.ready) { const p = picQ.shift(); picR++; picGet(p).then(async r => { await picIns(r); if (r) { picSrc(p, r); delete PQ[p]; } else PQ[p] = 2; picSay(p); }, () => { PQ[p] = 3; picSay(p); }).then(() => { picR--; picGo(); }); } }
async function picGet(p) { const uid = AC.uid; try { const r = await NDB.get('pic', uid + '|' + p); if (r && r.b) return r; } catch (_) {} if (AC.mem && AC.mem[p]) return AC.mem[p]; if (!AC.fb || !AC.fb.auth.currentUser) throw 0; const s = await dataRef().doc('note_p_' + p).get(); if (!s.exists) return null; const x = s.data(), r = {b:new Blob([x.b.toUint8Array()], {type:x.ty || 'image/jpeg'}), w:x.w, h:x.h, up:1};
  if (x.s) { const l = [x.s.toUint8Array()]; for (let k = 1; k < x.sn; k++) { const q = await dataRef().doc(`note_p_${p}_${k}`).get(); if (!q.exists) return null; l.push(q.data().s.toUint8Array()); } const a = new Uint8Array(l.reduce((n, v) => n + v.length, 0)); let at = 0; l.forEach(v => { a.set(v, at); at += v.length; }); try { r.st = await stOpen(x.z, a); } catch (_) { return r; } } NDB.put('pic', uid + '|' + p, r).catch(() => {}); return r; }
const picMiss = () => { Object.keys(PQ).forEach(p => { if (PQ[p] > 1) { delete PQ[p]; picWant(p); } }); };   // 이어지면 못 받은 것을 다시
const picWhy = p => PQ[p] === 2 ? '다른 기기에서 올라오는 중인 그림이에요' : PQ[p] === 3 ? '인터넷에 이어지면 보이는 그림이에요' : '그림을 불러오는 중이에요', picSay = p => { document.querySelectorAll(`[data-pw="${p}"]`).forEach(e => { e.textContent = picWhy(p); }); };
// 그림이 오면 기다리던 자리만 바꾼다. 글과 커서는 그대로
function picShow(p) { const l = [...document.querySelectorAll(`[data-pw="${p}"]`)]; if (!l.length) return; if (l.some(e => ed.contains(e)) && !S.view) patch(); l.forEach(e => { if (!e.isConnected) return; const im = e.previousElementSibling; if (im && im.classList.contains('pi') && im.querySelector('img')) { im.querySelector('img').src = PIC[p].u; im.hidden = false; e.remove(); } else { const i = new Image(); i.src = PIC[p].u; i.alt = ''; i.draggable = false; if (e.dataset.cl) i.className = e.dataset.cl; e.replaceWith(i); } }); }
// 오프라인에 둔 노트와 노트북은 그림까지 미리 받아 둔다
function offKeep() { if (TRY || !AC.ready) return; S.notes.forEach(n => { if (offOf(n)) n.vs.forEach(v => v.ls.forEach(l => { if (l.x === 'img' && l.g && l.g.p) void PIC[l.g.p]; else if (l.x === 'ai' && l.g && l.g.th) void PIC[l.g.th]; })); }); }

/* ----- 저장 상태를 보이기 ----- 사실과 어긋난 말을 하지 않는다: '모든 기기' 는 계정이 받았다고 답한 뒤에만 */
const LOOKS = {ok:['clOk', '모든 기기에 저장됨', '이 기기와 계정에 모두 저장했어요'], up:['clUp', '계정에 보내는 중', '이 기기에는 저장했고, 계정에 보내고 있어요'], busy:['clUp', '저장하는 중', '이 기기에 적고 있어요'], off:['clOff', '이 기기에만 저장됨', '인터넷이 없어요. 이어지면 저절로 계정에 보내요'], local:['clOff', '이 기기에만 저장됨', '계정의 저장 칸이 아직 닫혀 있어요. 다른 기기에는 보이지 않아요'], err:['clOff', '이 기기에만 저장됨', '계정에 닿지 못했어요. 잠시 뒤 저절로 다시 해요']};
/* 이 기기에 적지 못했을 때. 빨간 말은 계정에도 아직 없는 글이 있을 때만(HB 12/31 "나는 새로 따로 쓴 글은 없었거든, 그러니까 저런 안내문이 더 헷갈려") */
const failNo = () => NE.dirty().filter(id => /^[na]_/.test(id)), failN = () => failNo().length + AC.picN, FULLH = /iPhone/.test(navigator.userAgent) ? '아이폰 설정 → 일반 → iPhone 저장 공간에서' : TOUCH && /iPad|Mac/.test(navigator.userAgent) ? '아이패드 설정 → 일반 → iPad 저장 공간에서' : '이 기기에서';
const failStuck = () => failN() > 0 && (/^(off|err|rules)$/.test(SVS.st) || failNo().some(id => NE.bad[id])), reCan = () => !failN() && !dbFull(AC.dbW) && (SVS.db || AC.dbLate);
function failLook() {
  const n = failN(), full = dbFull(AC.dbW), free = `${FULLH} 안 쓰는 것을 지워 공간을 비워 주세요`;
  if (failStuck()) return ['clBad', `아직 저장되지 않은 ${AC.picN ? '글과 그림이' : '글이'} ${n}개 있어요`, (failNo().some(id => NE.bad[id]) ? '너무 긴 노트가 있어요. 앱을 닫지 말고 글을 복사해 두세요' : SVS.st === 'off' ? '인터넷이 없어서 계정에도 보내지 못했어요. 이어지면 저절로 저장해요. 그때까지 앱을 닫지 마세요' : '계정에도 닿지 못했어요. 저절로 다시 하고 있어요. 저장될 때까지 앱을 닫지 마세요') + (full ? '. ' + free : '')];
  if (n) return ['clUp', '계정에 보내는 중', '이 기기에는 적지 못했어요. 다 보낼 때까지 앱을 닫지 마세요'];
  if (AC.dbLate) return ['clOff', '이 기기에 적어 둔 글을 읽지 못했어요', '글은 지워지지 않았어요. 앱을 완전히 닫았다가 다시 열어 주세요'];
  return full ? ['clOff', '이 기기에 남은 공간이 없어요', `쓰신 글은 모두 계정에 있어요. ${free}`] : ['clOff', '쓰신 글은 모두 안전해요', '글은 모두 계정에 있어요. 이 기기의 저장소와 연결이 끊겨 사본만 새로 적지 못했어요. 앱을 완전히 닫았다가 다시 열어 주세요'];
}
const acLook = () => TRY ? ['clOff', '둘러보기', '여기에 쓴 글은 저장되지 않아요. 창을 닫으면 사라져요'] : SVS.look() === 'fail' || AC.dbLate ? failLook() : AC.bad && SVS.look() === 'ok' ? ['clBad', '너무 긴 노트가 있어요', `노트 ${AC.bad}개가 너무 길어서 이 기기에만 저장했어요. 노트를 둘로 나눠 주세요`] : SVS.look() === 'up' && !AC.heard ? ['clUp', '계정과 맞추는 중', '이 기기에는 저장했고, 계정의 답을 기다리고 있어요'] : SVS.look() === 'off' && !SVS.pend && !SVS.loc ? ['clOff', '인터넷이 없어요', '쓰신 글은 모두 저장되어 있어요. 이어지면 다른 기기의 새 글을 받아요'] : LOOKS[SVS.look()], acWarn = () => TRY || /^(off|local|err|fail)$/.test(SVS.look()) || !!AC.bad || !!AC.dbLate;
function netReady() { return !!acOn && AC.heard && NC.same(UIX.x_prefs, NE.docs.x_prefs); }
function netBtn() { if (!acOn) return ''; const l = acLook(); return `<button class="ib net${acWarn() ? ' warn' : ''}" data-act="acctO" data-k="${l[0]}" aria-label="저장: ${l[1]}" ${tip(l[1])}>${I(l[0])}</button>`; }
function endHtml() { return acOn ? `sweeter.my/note<br>${APPV}` : ''; }
function acPaint() { document.querySelectorAll('.net').forEach(e => { const l = acLook(); if (e.dataset.k !== l[0]) { e.dataset.k = l[0]; e.innerHTML = I(l[0]); } e.setAttribute('aria-label', '저장: ' + l[1]); if (e.dataset.tip) e.dataset.tip = l[1]; e.classList.toggle('warn', acWarn()); }); const st = $('acst'); if (st) { const h = acStrip(); if (st.innerHTML !== h) st.innerHTML = h; } const a = $('acsay'); if (a) { const h = acSay(); if (a.innerHTML !== h) a.innerHTML = h; } }
const acStrip = () => { if (!acWarn()) return fStrip(); const l = acLook(); return `<button class="stl${/^clBad/.test(l[0]) ? ' bad' : ''}" data-act="${SVS.look() === 'local' ? 'rulesO' : 'acctO'}">${I(l[0], 's')}<span><b>${l[1]}</b><small>${l[2]}</small></span></button>`; };
const acSay = () => { const l = acLook(); return `<div class="acs${acWarn() ? ' warn' : ''}">${I(l[0])}<span><b>${l[1]}</b><small>${l[2]}</small></span></div>${AC.seen && !TRY ? `<div class="lbl">계정과 마지막으로 맞춘 때: ${mAt(new Date(AC.seen - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16))}</div>` : ''}${TRY || !SVS.db && !AC.dbLate ? '' : (failNo().length ? `<button class="opt" data-act="acCopy"><span>글 복사하기<small>아직 저장되지 않은 글을 모두 복사해요</small></span></button>` : reCan() ? `<button class="opt" data-act="acRe"><span>앱 다시 열기<small>저장소와 새로 이어요. 그래도 보이면 앱을 완전히 닫았다가 여세요</small></span></button>` : '') + (AC.dbW ? `<div class="lbl">문제 이름: ${esc(String(AC.dbW.name || AC.dbW.code || '모름'))}</div>` : '')}`; };
SH.acct = () => ['계정과 저장', `${AC.email ? `<div class="lbl">${esc(AC.email)}</div>` : ''}<div id="acsay">${acSay()}</div>${SVS.look() === 'local' ? `<button class="opt" data-act="rulesO"><span>저장 칸 열기<small>한 번만 하면 모든 기기가 이어져요</small></span>${I('right', 's')}</button>` : ''}${TRY ? '' : `<button class="opt" data-act="acAgain"><span>지금 다시 맞추기<small>계정의 노트를 처음부터 다시 확인해요</small></span></button><button class="opt" data-act="acOutQ"><span>로그아웃</span></button>`}<div class="lbl">${APPV}</div>`];
SH.acout = () => { const n = NE.dirty().length + AC.picN; return ['로그아웃할까요?', `<div class="lbl" style="font-size:15px;line-height:1.6">${n ? `아직 계정에 보내지 못한 것이 ${n}개 있어요. 이 기기에 남겨 두었다가 같은 계정으로 다시 로그인하면 보내요` : '노트는 모두 계정에 있어요. 이 기기에 있던 사본은 지워요'}</div>`, '<div style="display:flex;gap:8px"><button class="btn sec" style="flex:1" data-act="close">그만두기</button><button class="btn dngb" style="flex:1" data-act="acOut">로그아웃</button></div>']; };
/* 계정의 저장 칸이 닫혀 있을 때(규칙이 거절): 붙여 넣을 글과 순서를 그대로 보여 준다 */
const RULES = `    // ── 노트앱(note) — 여기서부터 ──\n    match /users/{uid}/data/{d} {\n      allow read, write: if request.auth != null && request.auth.uid == uid;\n    }\n    // ── 노트앱(note) — 여기까지 ──`, RURL = 'https://console.firebase.google.com/project/block7-8f24e/firestore/rules';
SH.rules = () => ['저장 칸 열기', `<ol class="rst"><li><b>컴퓨터에서 여세요</b><a class="btn sec" href="${RURL}" target="_blank" rel="noopener noreferrer">규칙 화면 열기${I('link', 's')}</a></li><li><b>이 글을 복사하세요</b><pre class="rpr">${esc(RULES)}</pre><button class="btn sec" data-act="rulesC">${I('copy', 's')} 복사</button></li><li><b>규칙 글에서 ‘match /databases/{database}/documents {’ 줄을 찾아, 그 줄 바로 아래에 붙여 넣으세요</b><span>있던 글은 하나도 지우지 않아요</span></li><li><b>위의 ‘게시’를 누르세요</b></li><li><b>여기로 돌아와 다시 확인을 누르세요</b></li></ol><div id="acsay">${acSay()}</div>`, '<button class="btn pri w" data-act="acAgain">다시 확인</button>', 'wd'];
/* 지난 모습. 본문은 save → acCollect → NE 경로로만 바꾼다. */
function histGuard(id, ep) {
  const user = AC.fb && AC.fb.auth.currentUser;
  if (TRY || !AC.ready || AC.leaving || !AC.uid || !user || user.uid !== AC.uid || ep !== AC.ep || typeof id !== 'string' || !/^[\w-]{1,60}$/.test(id)) throw {code:'note/account'};
}
const histKey = id => 'note_h_' + id + '_' + Date.now() + '-' + NC.newId('h');
function histRef(root, key) {
  if (!/^note_h_[\w-]+_\d{1,15}(-[a-z0-9]+)?$/.test(key)) throw {code:'note/invalid'};
  return root.doc(key);
}
const histData = (id, j, name, why) => ({nH:'n_' + id, j, ...(name ? {name} : {}), ...(why ? {why} : {}), dev:DEV0, hAt:AC.fb.fv.serverTimestamp()});
async function histList(id = S.id) {
  const ep = AC.ep, p = 'note_h_' + id + '_';
  histGuard(id, ep);
  const snap = await dataRef().orderBy(AC.fb.did).startAt(p).endAt(p + '\uf8ff').get({source:'server'});
  histGuard(id, ep);
  return snap.docs.map(doc => NC.histRead(id, doc.id, doc.data())).filter(Boolean)
    .map(x => ({...x, ep})).sort((a,b) => b.ms - a.ms || b.key.localeCompare(a.key));
}
// 자동 저장이 성공한 뒤에만, 한 기기에서 노트별 하루 한 번. 상한에 닿으면 다음 자동 저장 때 이어서 한다. 실패해도 본문 저장에는 영향이 없다.
const histChecked = new Map();
async function histClean(id, ep) {
  histGuard(id, ep);
  const stamp = ep + '/' + id, now = Date.now();
  if (now - (histChecked.get(stamp) || 0) < 86400000) return;
  const rows = await histList(id), keys = NC.histDrops(rows, now);
  histChecked.set(stamp, now);
  histGuard(id, ep);
  if (!keys.length) return;
  const root = dataRef(), refs = keys.map(key => histRef(root, key));
  await AC.fb.db.runTransaction(async t => {
    const docs = await Promise.all(refs.map(ref => t.get(ref)));
    histGuard(id, ep);
    for (const doc of docs) {
      const x = doc.exists && NC.histRead(id, doc.id, doc.data());
      if (x && x.name === '' && keys.includes(x.key)) t.delete(doc.ref);
    }
  });
  if (keys.length === NC.HIST_LIMIT) histChecked.delete(stamp);
}
function histCurrent(id, ep) {
  histGuard(id, ep);
  const n = S.notes.find(x => x.id === id);
  if (S.view || S.id !== id || !n || isGhost(n)) throw {code:'note/inactive'};
  if (S.edit) endEdit();
  acCollect(true);
  return jc(packNt(n));
}
async function histWrite(id, ep, j, name, why) {
  histGuard(id, ep);
  const key = histKey(id), ref = histRef(dataRef(), key), data = histData(id, j, name, why);
  const row = NC.histRead(id, key, data);
  if (!row || NC.bytes(j) > NC.J_MAX) throw {code:'note/invalid'};
  await AC.fb.db.runTransaction(async t => {
    if ((await t.get(ref)).exists) throw {code:'note/collision'};
    histGuard(id, ep);
    t.set(ref, data);
  });
  histGuard(id, ep);
  return {...row, ep};
}
async function histSave(name, id = S.id) {
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 120) throw {code:'note/name'};
  const ep = AC.ep, d = histCurrent(id, ep);
  return histWrite(id, ep, JSON.stringify(d), name.trim());
}
async function histRestore(x) {
  const id = S.id, ep = AC.ep;
  if (!x || x.ep !== ep || !x.key || !x.key.startsWith('note_h_' + id + '_')) throw {code:'note/account'};
  const before = histCurrent(id, ep), plan = NC.histRestore(before, x);
  if (!plan) throw {code:'note/invalid'};
  const next = openNt(jc(plan.next)), n = nt();
  // 애플 메모 원본은 그대로 두고 과거 원본이 다르면 고친 판으로 살린다.
  if (before.ap && !before.ap.gone) {
    next.ap = jc(before.ap);
    if (NC.same(before.vs[0].ls, plan.next.vs[0].ls)) next.vs.shift();
    else Object.assign(next.vs[0], {i:NC.newId('v'), n:apVn(n), ap0:n.vs[0].ls.map(l => l.t)});
    next.vs.unshift(n.vs[0]);
  }
  next.up = jNow(); ['mt', 'mo', 'mv', 'mb', 'mm', 'mk', 'mz'].forEach(k => { if (n[k] === undefined) delete next[k]; else next[k] = n[k]; });   // 회의록에 이어진 것은 지금 그대로
  if (NC.bytes(JSON.stringify({id:'n_' + id, d:packNt(next)})) > NC.J_MAX) throw {code:'note/too-big'};
  const backup = await histWrite(id, ep, plan.backup, '', 'restore');
  // 기다리는 동안 편집·이동·계정 전환이 있었으면 이미 남긴 백업만 유지한다.
  histGuard(id, ep);
  if (S.view || S.edit || S.id !== id || nt() !== n || !NC.same(before, packNt(n))) throw {code:'note/changed'};
  // push가 애플 원본을 보호한다. 판 순서가 달라질 수 있어 예전 줄 단위 실행 취소는 비운다.
  push();
  Object.keys(U).filter(k => k.startsWith(id + '|')).forEach(k => delete U[k]);
  clr(n, next);
  S.v = next.ap && !next.ap.gone && next.vs.length > 1 ? 1 : 0;
  S.last = null; S.diff = false; wSave(); save(); acCollect(true);
  return backup;
}
function histCopy(x) {
  if (!x || x.ep !== AC.ep || S.view || x.d.id !== S.id) throw {code:'note/inactive'};
  histGuard(x.d.id, x.ep);
  const n = openNt(jc(x.d));
  n.id = noteId(); n.title = `${nameOf(n)} (${mAt(x.at)} 모습)`; n.up = jNow(); delete n.pin; ['mt', 'mo', 'mv', 'mb', 'mm', 'mk', 'mz', 'mi'].forEach(k => { delete n[k]; });
  S.notes.unshift(n); closeSheet(); openNote(n.id); save();
  return n.id;
}
// 버전 기록 화면은 hver.js
Object.assign(ACT, { acctO() { if (S.edit) endEdit(); sheet({k:'acct'}); }, rulesO() { sheet({k:'rules'}); }, rulesC() { copyT(RULES).then(ok => toast(ok ? '복사했어요' : '길게 눌러 골라서\n복사해 주세요')); }, acAgain() { toast('다시 맞추고 있어요'); fbTry(); if (AC.fb) { AC.at = 0; acListen(); acPushSoon(0); picMiss(); } }, acCopy() { const l = failNo().map(id => S.notes.find(n => 'n_' + n.id === id)).filter(Boolean); copyT(l.map(n => [n.title, ...n.vs.map(v => toPlain(v.ls))].filter(Boolean).join('\n')).join('\n\n')).then(ok => toast(ok ? '복사했어요\n메모나 카톡에 붙여 두세요' : '복사하지 못했어요')); }, acRe() { acCollect(true); if (reCan()) location.reload(); else acPaint(); }, acOutQ() { sheet({k:'acout'}); }, acOut() { acOut(); } });
const copyT = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (_) { return false; } };

/* ----- 목록 ----- 첫 줄에 저장이 어긋난 까닭, 노트가 없으면 그 까닭 */
{ const f = listHtml; listHtml = () => { const no = S.notes.every(isGhost) && !S.q.trim() && !fOn() && !S.qf && S.tab === 'note'; return `<div id="acst">${acStrip()}</div>` + (no ? `<div class="ac0">${AC.heard || AC.ready && AC.seen ? `<b>첫 노트를 써 보세요</b><button class="btn pri" data-act="new">새 노트</button>` : '<b>노트를 불러오는 중이에요</b>'}</div><div class="addr">${endHtml()}</div>` : f()); }; }

/* ----- 자정 · 다시 볼 때 · 닫을 때 ----- */
function dayTick() { const d = dayNow(); if (d === TODAY) return; TODAY = d; if (!S.edit && !S.view && !S.sheet) render(); else drawList(); }
function acFlush() { if (!AC.ready) return; acCollect(true); acDevKeep(); if (PDS.size) { acEm(1); acKeepNow(); } }
window.addEventListener('pagehide', acFlush); document.addEventListener('visibilitychange', () => { if (document.hidden) { acFlush(); acPushSoon(0); } else { dayTick(); if (AC.dbN) acKeep(0); if (AC.fb && AC.uid && !AC.un.length) acListen(); fbTry(); acPushSoon(0); phTake(); } });
window.addEventListener('online', () => { fbTry(); if (AC.fb && AC.uid) { acListen(); acPushSoon(0); picMiss(); } }); window.addEventListener('offline', () => { if (AC.uid) acSt('off'); }); setInterval(() => { if (AC.fb && !document.hidden && Object.values(PQ).some(v => v > 1) && document.querySelector('[data-pw]')) picMiss(); }, 20e3); setInterval(() => { dayTick(); if (!document.hidden) acCollect(true); }, 60e3);
// 노트를 가리키는 주소: sweeter.my/note#n/이름표
function noteUrl(id) {
  const url = new URL(location.href);
  url.hash = id ? '#n/' + id : '';
  return url.href;
}
function noteHash(hash) { return (hash.match(/^#n\/([\w-]+)$/) || [])[1]; }
function acUrl() {
  if (!AC.ready || location.hash === '#q') return;
  const shown = S.view || S.scr === 'note';
  if (AC.pendingNote && !shown) return;
  if (shown) AC.pendingNote = null;
  const id = shown && !isGhost(nt()) ? S.id : '';
  if ((noteHash(location.hash) || '') === id) return;
  try { history.replaceState(history.state, '', noteUrl(id)); } catch (_) {}
}
function acHash() {
  const id = noteHash(location.hash);
  AC.pendingNote = null;
  if (!id || !AC.ready) return false;
  if (S.view) { acUrl(); return true; }
  if (S.notes.some(n => n.id === id && !isGhost(n))) openNote(id);
  else {
    if (S.edit) endEdit();
    S.scr = 'list';
    // 새 기기에서는 첫 계정 응답을 화면에 반영한 뒤에만 없는 노트라고 판단한다.
    // 회의록 앱에서 방금 '노트로' 를 누른 것(mt_)은 여기까지 오는 데 몇 초 걸린다
    if (AC.pnI !== id) { AC.pnI = id; AC.pnT = Date.now(); } const w = /^mt_/.test(id) ? 15e3 - Date.now() + AC.pnT : 0;
    if (!AC.heard || w > 0) { AC.pendingNote = id; if (w > 0) setTimeout(() => acApplySoon(), w + 50); }
    else toast('이 기기에 없는 노트예요');
    acUrl();
  }
  return true;
}
{ const f = fit, r = renderNote, v = openView;
  fit = (...a) => { f(...a); acUrl(); };
  renderNote = (...a) => { r(...a); acUrl(); };
  openView = (...a) => { v(...a); acUrl(); };
}
window.addEventListener('hashchange', () => { if (AC.ready && acHash() && !S.view) render(); });

/* ----- 시작 ----- 전에 로그인한 기기는 인터넷을 기다리지 않고 바로 연다 */
S.trash = []; S.ais = S.ais || []; S.yt = S.yt || {}; if (S.wm) { AC.wm0 = S.wm; S.wm = null; dk(); fit(); }
(async () => {
  if ('serviceWorker' in navigator && !TRY && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').then(r => {
    // 며칠씩 켜 두는 홈 화면 앱: 돌아올 때 새 판이 있는지 묻고, 받아지면 다음에 화면을 떠날 때 조용히 새로 연다. 쓰는 중, 뷰 모드, 창이 떠 있을 때, 못 올린 글이 있을 때는 기다린다
    let had = !!navigator.serviceWorker.controller, nv = 0, at = Date.now(); navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) nv = 1; had = true; });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (!nv && Date.now() - at > 18e5) { at = Date.now(); r.update().catch(() => {}); } } else if (nv && !S.edit && !S.view && !S.sheet && !YP.on && AC.ready && !NE.dirty().length && !PDS.size) location.reload(); });
  }).catch(() => {});
  if (TRY) { UIX.x_prefs = PREF0; NE.docs.x_prefs = PREF0; NE.base.x_prefs = {rev:0, doc:PREF0}; SVS.set('ok'); acHash(); render(); setTimeout(bibRest, 1500); return; }
  let u = null; try { u = JSON.parse(lsGet(LS_U) || 'null'); } catch (_) {} if (u && u.uid) { AC.email = u.email || ''; await openStore(u.uid); } else showGate(); fbTry(); setTimeout(bibRest, 4000);
})();
