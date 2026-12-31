/* ---------- 노트 서버 ----------
   앱이 혼자 할 수 없는 일만 서버(note-functions)에 부탁한다: 유튜브 설명란의 챕터, 페이지의 대표 그림, monday. 노트의 글은 보내지 않는다
   F2(flag.js) = 켜진 것. 로그인한 뒤와 앱으로 돌아올 때 조용히 묻고, 달라졌으면 적어 두고 화면을 다시 그린다. 못 물으면 전에 적어 둔 대로 */
const SRV = 'https://asia-northeast3-block7-8f24e.cloudfunctions.net/', FBK = 'https://firebasestorage.googleapis.com/v0/b/' + FB_CFG.storageBucket + '/o';
const srvTok = async () => { const u = AC.fb && AC.fb.auth.currentUser; if (TRY || !u || u.uid !== AC.uid) throw {code:'login'}; if (navigator.onLine === false) throw {code:'net'}; return u.getIdToken(); };
async function srvTo(url, body, ms = 45e3) { const t = await srvTok(), c = new AbortController(), k = setTimeout(() => c.abort(), ms); let r; try { r = await fetch(url, {method:'POST', headers:{'Content-Type':'application/json', Authorization:'Bearer ' + t}, body:JSON.stringify(body || {}), signal:c.signal}); } catch (_) { throw {code:'net'}; } finally { clearTimeout(k); } let j = {}; try { j = await r.json(); } catch (_) {} if (!r.ok) throw {code:j.err || 'server', st:r.status}; return j; }
const srv = (k, b, ms) => srvTo(SRV + 'note/' + k, b, ms);
let f2At = 0, f2P = null; const f2Set = o => { const was = JSON.stringify(F2); Object.assign(F2, o); if (JSON.stringify(F2) === was) return; lsSet('noteapp_f2', JSON.stringify(F2)); p2Fix(); if (F2.file) { fUpGo(); fOff(); } f2Draw(); f2Set0(); }, f2Set0 = () => { if (S.sheet && S.sheet.k === 'set') drawSheet(); };
function f2Draw() { if (!acFree() || S.edit) { clearTimeout(f2Draw.t); f2Draw.t = setTimeout(f2Draw, 1500); return; } const y = main.scrollTop; render(); main.scrollTop = y; }
// 셋을 따로 묻는다. 하나가 막혀도 나머지는 켜진다. 답이 '없다'(404, 403)일 때만 끄고, 연결이 끊긴 것이면 그대로 둔다
function f2Ask(force) {
  if (TRY || f2P || !force && Date.now() - f2At < 6e5) return f2P; const uid = AC.uid, no = e => { throw e; }; f2At = Date.now(); const put = o => { if (AC.uid === uid) f2Set(o); };
  return f2P = Promise.all([srv('ping', {}, 15e3).then(o => put({srv:1, yt:o.yt ? 1 : 0, mon:o.mon ? 1 : 0, apn:o.apn ? 1 : 0}), e => { if (e.st === 404) put({srv:0, yt:0, mon:0, apn:0}); }),
    srvTok().then(async t => { const h = {headers:{Authorization:'Firebase ' + t}}, r = await fetch(`${FBK}?prefix=${encodeURIComponent('note/' + uid + '/')}&maxResults=1`, h); if (r.ok) { put({file:1}); return; } if (r.status !== 404 && r.status !== 403) return; const q = await fetch(`${FBK}/${encodeURIComponent('note/' + uid + '/_')}`, h), j = await q.text().catch(() => ''); put({file:q.status === 404 && /get object/i.test(j) ? 1 : 0}); }),
    srvTo(SRV + 'gcal/status', {}, 15e3).then(o => { if (AC.uid !== uid) return; put({gd:o.note ? 1 : 0, gdOn:o.note && o.connected ? 1 : 0, ...(o.note && o.connected ? {} : {gdf:0})}); DR.em = o.email || ''; })].map(p => p.catch(() => {}))).then(() => { f2P = null; f2Set0(); });
}
{ const f = acListen; acListen = () => { f(); if (AC.fb && AC.uid && !TRY) setTimeout(() => f2Ask(), 1500); }; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && AC.heard) f2Ask(); });
{ const f = acWipe; acWipe = () => { f(); f2At = 0; Object.keys(F2).forEach(k => { F2[k] = 0; }); lsSet('noteapp_f2', null); p2Fix(); }; }
// 설정을 열 때마다 다시 묻는다. 서버가 방금 준비됐을 수 있다(HB 12/29 04:34)
{ const f = ACT.set; ACT.set = e => { if (AC.heard && Date.now() - f2At > 15e3) f2Ask(true); f(e); }; }
p2Fix();
/* 판 번호를 누르면: 새 판이 있는지 묻고, 있으면 글을 이 기기에 적어 둔 뒤 새로 받는다. 새 판의 이름은 sw.js 첫 줄에 있다 */
const verN = v => (v.match(/\d+/g) || []).map(Number), verNewer = (a, b) => { const x = verN(a), y = verN(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
let verBusy = 0;
async function verGet() {
  if (verBusy) return; verBusy = 1; toast('새 버전을 확인하고 있어요');
  try {
    const t = await (await fetch('sw.js?c=' + Date.now(), {cache:'no-store'})).text(), nv = (t.match(/^\/\/ 판: (v\. [\w-]+)/) || [])[1];
    if (!nv) toast('확인하지 못했어요\n잠시 뒤에 다시 눌러 주세요');
    else if (!verNewer(nv, APPV)) toast(`최신 버전이에요\n${APPV}`);
    else {
      toast(`새 버전을 받아요\n${nv}`); if (S.edit) endEdit(); acCollect(true); await acKeepNow().catch(() => {});
      // 저장해 둔 앱은 지우지 않는다(받다 끊겨도 인터넷 없이 열려야 한다). 새 화면이 다 받아진 것을 본 뒤에만 새로 연다
      if ((await (await fetch(location.pathname, {cache:'reload'})).text()).includes(`APPV = '${nv}'`)) location.reload();
      else toast('아직 다 받지 못했어요\n잠시 뒤에 다시 눌러 주세요');
    }
  } catch (_) { toast('확인하지 못했어요\n인터넷 연결을 확인해 주세요'); }
  verBusy = 0;
}
Object.assign(ACT, { verGet() { verGet(); } });
