/* ---------- 간격 단추 ---------- (HB 27-0101 "회의록 앱에 넣은 줄간격, 카드 간격 플로팅 버튼 여기에도 … 카드 간격 대신 제목1~5 사이 간격으로")
   점 셋 아래의 둥근 단추. 모습과 손짓은 회의록 앱의 #spw 와 같다: 컴퓨터는 올리면, 손가락은 누르면 펼친다
   · 줄: hdr.js 의 줄 간격과 같은 값(S.lg · n.lg). 어디에 쓸지(모든 노트 · 이 노트만)도 그 창과 같은 lhW 를 쓴다
   · 제목: 제목 1 ~ 5 의 위쪽 간격. 백분율 S.hg(모든 노트) · n.hg(이 노트만), 없으면 100. 카드로 볼 때는 카드 사이, 회의록 모드에서는 분야와 안건 사이가 같은 비율로 벌어진다(--hg)
   글자는 바꾸지 않는다: 옛 판은 이 값을 모른 채 지나친다 */
XK.push('hg'); XR.push(() => { S.hg = 0; }); if (S.hg === undefined) S.hg = 0; ICON.gapv = '<path d="M12 4V20M8.250 7.750L12 4L15.750 7.750M8.250 16.250L12 20L15.750 16.250"/>';
const hgSet = (v, k) => { if (v === 100) v = 0; if (k === 'n') { if (v || !S.hg) nt().hg = v; else nt().hg = 100; if (!nt().hg) delete nt().hg; } else { S.hg = v; delete nt().hg; } };
const gpw = document.createElement('div'), GWK = {
  l:{n:'줄', full:'줄 간격', a:LHM[0] * 100, z:LHM[1] * 100, get:() => Math.round(lhP(nt()) * 100), set:v => lhSet(v / 100, lhS0().k), own:() => lhOwn(lhS0().k), x:() => ACT.lhX(), pos:v => (v - 110) / 150, val:p => Math.round((110 + p * 150) / 5) * 5},
  h:{n:'제목', full:'제목 사이 간격', a:HGM[0], z:HGM[1], get:() => hgP(nt()), set:v => hgSet(v, lhS0().k), own:() => hgP(nt()) !== 100, x:() => lhPut(() => hgSet(100, lhS0().k)), pos:v => v < 100 ? (v - 10) / 180 : .5 + (v - 100) / 1000, val:p => { const v = Math.round((p < .5 ? 10 + p * 180 : 100 + (p - .5) * 1000) / 10) * 10; return Math.abs(v - 100) <= 20 ? 100 : v; }}};
// 강단 간격은 이 노트에서 편집 간격과 따로 기억한다. 잠긴 편집 화면 밖으로 단추를 옮긴다.
const gpEditLine = GWK.l, gpEditHead = GWK.h;
function gpViewStyle() {
  vw.style.setProperty('--yph', viewGap(nt()));
  // 강단의 --hg는 내어쓰기 길이로 이미 쓰인다.
  vw.style.setProperty('--vhgap', GWK.h.get() / 100);
}
function gpView(on) {
  gpD = null; gpDragged = false; gpOpen(false);
  GWK.l = on ? {...gpEditLine, get:() => Math.round(viewGap(nt()) * 100),
    own:() => !!lhV(nt().vlg ?? nt().lg), set:v => { nt().vlg = v / 100; },
    x:() => gpViewPut(() => { nt().vlg = 0; })} : gpEditLine;
  GWK.h = on ? {...gpEditHead, get:() => hgV(nt().vhg) || hgP(nt()),
    own:() => GWK.h.get() !== 100, set:v => { nt().vhg = v; },
    x:() => gpViewPut(() => { nt().vhg = 100; })} : gpEditHead;
  vw.classList.remove('vbold');
  gpw.querySelector('.gpbold').setAttribute('aria-pressed', 'false');
  (on ? vw : pane).append(gpw);
  if (!on) { gpPut(); return; }
  gpState();
  gpw.classList.add('on');
  gpw.style.left = 'auto';
  gpw.style.top = vw.querySelector('.vt').offsetHeight + 8 + 'px';
  gpViewStyle();
}
function gpViewPut(f) {
  const restore = gapAnchor($('vs'), $('vc'));
  f(); gpViewStyle();
  V.ph = []; if (V.pm) vpLayout(); restore(); vScroll(); gpShow(); save();
}
let gpD = null, gpT = 0, gpDragged = false; gpw.id = 'gpw'; pane.append(gpw);
// 위에서 아래로 카드로 보기 · 접기와 펼치기 · B(뷰 모드만) · 줄 간격 (HB 27-0102)
gpw.innerHTML = `<button class="gpcd flo" aria-label="카드로 보기" aria-pressed="false" hidden>${I('cards')}</button><button class="gpfd flo" aria-label="모두 접기" hidden>${I('foldc')}</button><button class="gpbold flo" aria-label="모두 굵게 보기" aria-pressed="false">B</button><div class="gpg"><button class="gpb flo" aria-label="간격 조절" aria-expanded="false">${I('gapv')}</button><div class="gpp" role="group" aria-label="간격 조절"><div class="gpr">${Object.entries(GWK).map(([k, o]) => `<div class="gpc"><b>${o.n}</b><div class="gps" data-k="${k}" role="slider" tabindex="0" aria-orientation="vertical" aria-label="${o.full}" aria-valuemin="${o.a}" aria-valuemax="${o.z}"><i><u></u></i><s></s></div><em></em><button class="gpx" data-r="${k}">처음대로</button></div>`).join('')}</div><div class="gpk"></div></div></div>`;
const gpB = () => gpw.querySelector('.gpb');
// 카드 · 접기 단추의 모습: 편집은 노트의 S.cards · 접힌 제목, 뷰 모드는 그 화면의 것(view.js 의 S.vcv · V.fd)
function gpState() {
  const cd = gpw.querySelector('.gpcd'), fd = gpw.querySelector('.gpfd'), hs = S.view && V ? V.secs : heads(L()), many = hs.length > 1, on = S.view ? !!S.vcv : !!S.cards, shut = S.view ? !!(V && V.fd && V.fd.size) : foldedAll();
  cd.hidden = !many || !hs.some(h => h.d === 1); fd.hidden = !many; cd.setAttribute('aria-pressed', on); cd.setAttribute('aria-label', on ? '한 장으로 보기' : '카드로 보기');
  const k = shut ? 'foldo' : 'foldc'; if (fd._k !== k) { fd._k = k; fd.innerHTML = I(k); } fd.setAttribute('aria-label', shut ? '모두 펼치기' : '모두 접기'); fd.setAttribute('aria-pressed', shut);   // 접혀 있으면 카드 보기처럼 켜진 색(HB 27-0102)
}
function gpShow() { gpw.querySelectorAll('.gps').forEach(t => { const o = GWK[t.dataset.k], v = o.get(), c = t.parentNode; t.style.setProperty('--p', Math.max(0, Math.min(1, o.pos(v))).toFixed(3)); t.setAttribute('aria-valuenow', v); c.querySelector('em').textContent = v + '%'; c.querySelector('.gpx').disabled = !o.own(); }); }
function gpOpen(on) { clearTimeout(gpT); if (on && !gpw.classList.contains('open')) { if (!S.view) lhGo(); gpw.querySelector('.gpk').innerHTML = S.view ? '' : segI('lhK', [['a', 'pgs', '모든 노트에'], ['n', 'pg1', '이 노트에만']], lhW.k); } gpw.classList.toggle('open', on); gpB().setAttribute('aria-expanded', on); if (on) gpShow(); }
function gpLive(k, v) { const o = GWK[k]; v = Math.max(o.a, Math.min(o.z, v)); if (v === o.get()) return; if (S.view) { gpViewPut(() => o.set(v)); } else lhPut(() => o.set(v)); }
{ const f = lhShow; lhShow = () => { f(); if (gpw.classList.contains('open')) gpShow(); }; }
// 위 막대의 점 셋 바로 아래. 쓰는 동안 도구 줄이 내려와 있으면 그 아래로
// 자리는 offset 으로 잰다: 창이 열리며 커지는 동안(scale)의 화면 자리로 재면 어긋난 채 남는다
let gpCy = null; const gpCp = () => { const e = $('cps'), ys = e ? [...e.querySelectorAll('.cpb')].map(b => b._y).filter(v => typeof v === 'number') : []; return ys.length ? Math.min(...ys) : null; };
const gpOff = (e, k) => { let v = 0; for (; e && e !== pane; e = e.offsetParent) v += e[k]; return v; };
// 첫 카드의 복사 단추(chap.js 의 #cps)와 겹치면 그 아래로 내린다(HB 27-0102 "첫 번째 카드 상단 복사 버튼을 가려"). 내려서 노트 머리 아래에 앉으면 머리 글은 들이지 않는다
function gpPut() { if (S.view) return; gpState(); const b = $('bar').querySelector('[data-act="noteMenu"]'), on = !!(b && b.offsetWidth && !S.view); gpw.classList.toggle('on', on); if (!on) { gpOpen(false); return; } const H = pane.offsetHeight, x = Math.min(Math.round(gpOff(b, 'offsetLeft') + b.offsetWidth / 2) - 20, pane.offsetWidth - 40 - 26 - 8), d = $('doc'), h = gpw.offsetHeight || 160; let y = gpOff($('bar'), 'offsetTop') + $('bar').offsetHeight + 8;
  const pp = $('paper'); gpCy = gpCp(); if (gpCy !== null) { const cl = gpOff(pp, 'offsetLeft') + pp.offsetWidth - 43, ct = gpOff(pp, 'offsetTop') + gpCy; if (cl < x + 46 && cl + 34 > x - 6 && ct < y + h + 6 && ct + 40 > y) y = Math.max(y, Math.min(ct + 44, H - h - 100)); }
  gpw.style.left = x + 'px'; gpw.style.top = y + 'px'; gpw.style.setProperty('--gh', Math.max(90, Math.min(150, H - y - 190)) + 'px'); pane.style.setProperty('--mfr', Math.round((H - y - 99) / 8) + 'px'); gpIn(y >= gpOff(d, 'offsetTop') + d.offsetHeight ? 0 : gpOff(d, 'offsetLeft') + d.offsetWidth - x); }
{ const f = cpPut; cpPut = (...a) => { const r = f(...a); if (gpCp() !== gpCy) gpPut(); return r; }; }   // 카드 복사 단추가 생기거나 자리가 바뀌면 다시 잰다
// 폰과 좁은 창에서는 단추가 노트 머리의 태그와 보내기 위에 앉는다: 그만큼 머리 글을 왼쪽으로 들인다
let gpI = 0; function gpIn(x) { const v = x > 0 ? Math.round(x) + 9 : 0; if (v === gpI) return; gpI = v; pane.style.setProperty('--gpi', v + 'px'); $('doc').querySelectorAll('textarea').forEach(growT); }
{ const f = renderBar; renderBar = (...a) => { f(...a); gpPut(); }; } { const f = renderOl; renderOl = (...a) => { const r = f(...a); gpState(); return r; }; } if (window.ResizeObserver) { const r = new ResizeObserver(gpPut); r.observe($('bar')); r.observe(pane); }
{ const f = openNote; openNote = (...a) => { gpOpen(false); return f(...a); }; }
const gpAt = e => {
  if (gpD.direct) {
    const dy = gpD.y - e.clientY;
    if (!gpDragged && Math.abs(dy) < 6) return;
    gpDragged = true;
    gpLive('l', gpD.start + Math.round(dy / 8) * 5);
    return;
  }
  const r = gpD.t.getBoundingClientRect(), p = Math.max(0, Math.min(1, (r.bottom - 9 - e.clientY) / (r.height - 18))); gpLive(gpD.k, GWK[gpD.k].val(p)); }, gpEnd = e => { if (!gpD || e.pointerId !== gpD.id) return; const k = gpD.k, tap = gpD.direct && !gpDragged; gpD = null; if (tap) return; usAdd('page', k === 'l' ? 'lhS' : 'hgS', USA[k === 'l' ? 'lhS' : 'hgS']); if (e.pointerType === 'mouse' && !gpw.matches(':hover')) gpOpen(false); };
gpB().addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !e.buttons) gpOpen(true); }); gpw.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !gpD) { clearTimeout(gpT); gpT = setTimeout(() => gpOpen(false), 260); } });
document.addEventListener('pointerdown', e => { if (!gpw.contains(e.target)) gpOpen(false); }, {passive:true, capture:true});
// 쓰던 자리와 고른 글이 풀리지 않게 누르는 순간의 초점은 옮기지 않는다
gpw.addEventListener('mousedown', e => e.preventDefault()); gpw.addEventListener('pointerdown', e => {
  if (gpD || e.button > 0) return;
  gpDragged = false;
  const direct = e.pointerType === 'touch' && e.target.closest('.gpb'), t = direct || e.target.closest('.gps');
  if (!t) return;
  if (direct && !S.view && !gpw.classList.contains('open')) lhGo();
  e.preventDefault();
  gpD = {t, k:direct ? 'l' : t.dataset.k, id:e.pointerId, direct, y:e.clientY, start:GWK.l.get()};
  try { t.setPointerCapture(e.pointerId); } catch (_) {}
  if (!direct) gpAt(e);
});
gpw.addEventListener('pointermove', e => { if (gpD && e.pointerId === gpD.id) gpAt(e); }); gpw.addEventListener('pointerup', gpEnd); gpw.addEventListener('pointercancel', gpEnd);
gpw.addEventListener('click', e => {
  if (e.target.closest('.gpcd')) { gpOpen(false); if (S.view) vCardT(); else ACT.cardsT(); gpState(); return; }
  if (e.target.closest('.gpfd')) { gpOpen(false); if (S.view) vFoldAll(); else ACT.foldAll(); gpState(); return; }
  if (e.target.closest('.gpbold')) {
    gpOpen(false);
    const on = vw.classList.toggle('vbold');
    gpw.querySelector('.gpbold').setAttribute('aria-pressed', on);
    V.ph = []; vAgain();
    return;
  }
  if (gpDragged && e.detail) { gpDragged = false; return; }
  const x = e.target.closest('.gpx'), b = e.target.closest('.gpb'); if (x) { GWK[x.dataset.r].x(); gpShow(); } else if (b) gpOpen(e.pointerType === 'mouse' || !gpw.classList.contains('open')); });
gpw.addEventListener('keydown', e => { if (e.key === 'Escape' && gpw.classList.contains('open')) { e.stopPropagation(); gpOpen(false); gpB().focus(); return; } const t = e.target.closest('.gps'), d = {ArrowUp:1, ArrowRight:1, ArrowDown:-1, ArrowLeft:-1}[e.key]; if (!t || !d) return; e.preventDefault(); e.stopPropagation(); const o = GWK[t.dataset.k]; gpLive(t.dataset.k, o.get() + d * (t.dataset.k === 'l' ? 5 : o.get() + d < 100 ? 10 : 20)); });
Object.assign(USA, {hgS:'제목 사이 간격'});
