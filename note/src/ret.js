/* ---------- 닫으면 늘 앞 메뉴로 ----------
   HB 12/29 01:48 "지금 도구틀에서 어디 더 들어가고, 더 열리는 팝업 메뉴들 있는데 닫으면 항상 이전 메뉴가 나오도록 전수 조사해서 고쳐"
   도구 줄의 칸(tpk) → 메뉴 → 안쪽 메뉴 → 아래에서 올라온 창. 어디서 닫든 한 걸음만 돌아간다
   · 칸 안의 걸음은 tpB(nearp.js), 메뉴 안의 걸음은 mUp, 창 안의 걸음은 SK 가 맡는다. 여기서는 그 셋이 만나는 자리만: 창이나 메뉴가 닫혔는데 그것을 연 칸이나 메뉴가 있었으면 다시 연다
   · 닫은 것(x, 머리 끌어내리기, 왼쪽 끝 밀기, 바깥 누르기, Esc)만 돌아간다. 고르거나 넣어서 일을 마쳤으면(closeSheet) 쓰던 글로
   · RTS 는 돌아갈 자리들의 쌓임. {k, f} 칸과 그 앞 칸, {m} 메뉴 */
var RTS = [], rtX = 0, rtC = null, rtI = 0, rtB = 0, rtU = 0;
function rtCap() { rtC = tpk && tpk !== 'q' ? {k:tpk, f:tpF, t:Date.now()} : null; }
document.addEventListener('click', e => {
  const q = e.target.closest ? e.target : null; if (!q) return; if (q.closest('[data-m]')) { rtI = 1; rtC = menu.tb ? {m:{l:menu.l, g:menu.g, r:menu.r, up:menu.up}, t:Date.now()} : null; setTimeout(() => { rtI = 0; if (RTS.length && !S.sheet && !$('menuWrap').firstChild) RTS.length = 0; }, 0); return; }
  if (q.closest('.near,.fmt')) { rtB = Date.now(); rtCap(); return; } if (!q.closest('.menu,.mscrim,.layer')) { rtC = null; if (!S.sheet && !$('menuWrap').firstChild) RTS.length = 0; }
}, true);
const rtPut = () => { if (!rtC || Date.now() - rtC.t > 5000) return; const c = rtC; rtC = null; RTS.push({...c, id:S.id, tb:S.tb, ls:vr().ls, s:S.edit ? sel() : S.last}); };
{ const f = sheet; sheet = o => { if (!S.sheet) rtPut(); f(o); }; }
{ const M = f => (...a) => { const up = menu.from || rtU, tb = menu.tb; if (!up) { menu.tb = Date.now() - rtB < 700; if (menu.tb) rtPut(); else if (!rtI) RTS.length = 0; } if (tpk && !nrk) tpX(); f(...a); menu.tb = up ? tb : menu.tb; }; menu = Object.assign(M(menu), menu); const g = M(gMenu); gMenu = g; }
{ const f = mUp; mUp = () => { rtU = 1; try { return f(); } finally { rtU = 0; } }; }
{ const f = sheetOff; sheetOff = () => { const x = rtX, r = f(); rtX = 0; if (!x) RTS.length = 0; else if (RTS.length) setTimeout(rtGo, 0); return r; }; }
{ const f = ACT.menuX; ACT.menuX = () => { f(); if (RTS.length && !$('menuWrap').firstChild) setTimeout(rtGo, 0); }; }
function rtGo() {
  const r = RTS.pop(); if (!r) return; if (S.id !== r.id || S.view || S.sheet || $('menuWrap').firstChild || S.scr === 'list' && lay() === 'one' || vr().ls !== r.ls && JSON.stringify(vr().ls) !== JSON.stringify(r.ls)) { RTS.length = 0; return; }
  if (r.m) { menu.from = r.m.up || null; try { if (r.m.g) gMenu(r.m.g, r.m.r); else menu(r.m.l, r.m.r); } finally { menu.from = null; } menu.tb = true; return; }
  if (!S.edit) { startEdit(undefined, undefined, r.s ? r.s.a : undefined); if (r.s) setSel(r.s.a, r.s.z); } const same = S.tb === r.tb;
  if (S.tb === 'near') { clearTimeout(near.t); near.no = near.key = ''; if (!near.on) nearShow(); if (!near.on) return; } else { if (!same && pane.classList.contains('wide')) return; if (S.tb !== 'top' && !tbOn()) tbShow('tap'); }
  tpF = same ? r.f : ''; tpDraw(same ? r.k : 'm', -1); sync();
}
// 사진이나 파일 고르기를 그만두었을 때도
let rtF = null; { const f = ACT.nrIn; ACT.nrIn = e => { rtF = {k:tpk, f:tpF, t:Date.now(), id:S.id, tb:S.tb, ls:vr().ls, s:sel()}; f(e); }; document.addEventListener('cancel', e => { if (!e.target.matches || !e.target.matches('input[type="file"]') || !rtF || rtF.id !== S.id) return; RTS = [rtF]; rtF = null; rtGo(); }, true); }
