/* ---------- 뷰 모드: 옆으로 넘기기 ----------
   지금 보이는 한 화면이 한 쪽이다. 글씨 크기는 그대로 두고 화면 높이에서 겹치는 만큼(S.vov %, 처음 15)을 뺀 거리만 나아간다: 앞쪽의 끝이 다음 쪽의 맨 위에 다시 보인다.
   첫 줄이 반으로 잘리지 않게 그 줄의 머리에 맞춘다(그만큼 조금 더 겹친다). 되돌아갈 때는 넘어온 바로 그 자리로 간다
   넘기는 길은 둘: 화면 어디서나 옆으로 밀기, 왼쪽과 오른쪽 4분의 1 을 톡. 톡은 0.4초 안에 움직이지 않고 뗀 것만이고, 넘어간 직후 0.35초는 받지 않는다(손이 스친 것)
   그 가장자리에 있는 원어 · 장절 · 이미지는 꾹 눌러(0.45초) 연다. 가운데는 전처럼 톡. 오른쪽 챕터 점은 켜 둔 동안 숨긴다
   옆 쪽은 글을 한 벌 더 그려 옆에 세워 두고 손가락을 따라 함께 민다. 켜고 끈 것은 기기마다, 겹치는 정도는 설정과 함께 기억한다 */
if (S.vov === undefined) S.vov = 15; XK.push('vov'); XR.push(() => { S.vov = 15; });
const VOV = [['0', '없음'], ['10', '10%'], ['15', '15%'], ['20', '20%'], ['30', '30%']];
// 글 끝이 이미 보이면 멈춘다. 아래 여백은 다음 쪽을 세울 자리일 뿐 쪽 수에는 넣지 않는다.
function vpPages(end, height, overlap, align = t => t) {
  const step = Math.max(40, height * (1 - overlap / 100)), last = Math.max(0, end - height);
  const pages = [0];
  while (pages[pages.length - 1] < last - .5) {
    const from = pages[pages.length - 1], target = from + step, head = align(target);
    pages.push(head - from > height * .3 ? head : target);
  }
  return pages;
}
function vpLayout() {
  const s = $('vs'), base = s.getBoundingClientRect().top - s.scrollTop;
  const boxEnd = $('vc').getBoundingClientRect().bottom - base;
  // 마지막 줄 아래의 문단 여백만 넘어갔다면 빈 쪽을 만들지 않는다.
  const tail = V.items[V.items.length - 1], row = tail && tail.e.lastElementChild;
  const end = row && row.classList.contains('rw') ? row.getBoundingClientRect().bottom - base : boxEnd;
  let i = 0;
  const pages = vpPages(end, s.clientHeight, S.vov, t => {
    while (i < V.items.length && V.items[i].e.getBoundingClientRect().bottom - base < t) i++;
    const x = V.items[i];
    if (!x || x.e.getBoundingClientRect().top - base > t) return t;
    for (const e of x.e.querySelectorAll('.rw')) {
      const r = e.getBoundingClientRect();
      if (r.top - base >= t - 1) break;
      if (r.bottom - base > t + 1) return r.top - base - 5;
    }
    return t;
  });
  V.pages = pages; V.ph = [];
  const pad = pages.length > 1 ? Math.max(0, Math.round(pages[pages.length - 1] + s.clientHeight - boxEnd)) : 0;
  vw.style.setProperty('--vp-pad', pad + 'px');
}
// 직접 스크롤한 뒤에도 지나지 않은 첫 쪽으로 넘긴다. 돌아갈 때는 손으로 둔 자리 그대로.
function vpIndex(pages, y) {
  let i = 0;
  while (i + 1 < pages.length && y >= pages[i + 1] - 1) i++;
  return i;
}
function vpAim(d) {
  const from = $('vs').scrollTop, pages = V.pages, z = V.ph[V.ph.length - 1];
  if (z && Math.abs(z.to - from) >= 2) V.ph = [];
  else if (z && d < 0) return z.from;
  const i = vpIndex(pages, from);
  if (d > 0) return pages[i + 1] ?? null;
  return from > pages[i] + 1 ? pages[i] : pages[i - 1] ?? null;
}
function vpGhost(top) { const s = $('vs'), g = document.createElement('div'), c = $('vc').cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('iframe,video,audio').forEach(e => e.remove()); c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); g.className = 'vs0 vpg'; g.setAttribute('aria-hidden', 'true'); Object.assign(g.style, {top:s.offsetTop + 'px', left:s.offsetLeft + 'px', width:s.offsetWidth + 'px', height:s.offsetHeight + 'px'}); g.appendChild(c); vw.insertBefore(g, s.nextSibling); g.scrollTop = top; return g; }
function vpNo() {
  const e = $('vpn'); if (!e || !V) return;
  e.hidden = !V.pm; if (!V.pm) return;
  const y = $('vs').scrollTop, z = V.ph[V.ph.length - 1];
  if (z && Math.abs(z.to - y) >= 2) V.ph = [];
  e.textContent = `${vpIndex(V.pages, y) + 1} / ${V.pages.length}`;
}
// 넘기기의 마무리. x 는 지금 밀린 거리
function vpEnd(q, x, ok) {
  const s = $('vs'), W = s.offsetWidth || 390, from = s.scrollTop, t = v => `translateX(${v}px)`, o = {fill:'forwards', easing:'cubic-bezier(.25,.7,.2,1)'}, ms = ok ? Math.max(200, 340 * (1 - Math.abs(x) / W)) : 260, z = ok ? -q.d * W : 0; let dn = 0; const as = [];
  const fin = () => { if (dn) return; dn = 1; if (V) { V.pt = null; if (ok) { if (q.j) V.ph = []; else if (q.d > 0) V.ph.push({from, to:q.top}); else V.ph.pop(); s.scrollTop = q.top; } s.style.transform = ''; vScroll(); } as.forEach(a => a.cancel && a.cancel()); if (q.g) q.g.remove(); }; if (V) V.pt = fin;
  if (q.g) as.push(an(q.g, [{transform:t(x + q.d * W)}, {transform:t(z + q.d * W)}], ms, o)); const a = an(s, [{transform:t(x)}, {transform:t(z)}], ms, o); as.push(a); a.onfinish = fin;
}
function vpTurn(d) { if (V.pt) V.pt(); const top = vpAim(d); if (top === null) { const s = $('vs'); an(s, [{transform:'none'}, {transform:`translateX(${-d * 16}px)`}, {transform:'none'}], 300); return; } vpEnd({d, top, g:calm() ? null : vpGhost(top)}, 0, true); }
function vpSet(on) { const s = $('vs'), y = s.scrollTop; V.pm = !!on; V.ph = []; vw.classList.toggle('sdw', V.pm); const b = vw.querySelector('[data-v="g"]'); if (b) b.setAttribute('aria-pressed', V.pm); if (V.pm) vpLayout(); else vw.style.removeProperty('--vp-pad'); s.scrollTop = y; vScroll(); }
const VSD = .25, vpSide = x => { const r = $('vs').getBoundingClientRect(), k = (x - r.left) / (r.width || 1); return k < VSD ? -1 : k > 1 - VSD ? 1 : 0; };
// 톡. 넘겼거나 못 본 체했으면 true
function vpTap(e) { if (!$('vst').hidden) { vHide(); return true; } if (!e.detail && !e.clientX) return false; const d = vpSide(e.clientX); if (!d) return false; const t = Date.now(); if (V.dn && t - V.dn > 400 || t - (V.pl || 0) < 350) return true; V.pl = t; vpTurn(d); return true; }
{ const X = () => V && V.pm, hx = () => { if (V) clearTimeout(V.ht); }, end = e => { const q = V && V.pd; hx(); if (!q || q.id !== e.pointerId) return; V.pd = null; if (!q.d) return; V.px = swEnd = Date.now(); const a = q.s[0], z = q.s[q.s.length - 1], v = z[1] > a[1] ? (z[0] - a[0]) / (z[1] - a[1]) : 0, W = $('vs').offsetWidth || 390, far = -q.d * q.x; vpEnd(q, q.x, e.type !== 'pointercancel' && q.top !== null && far > 0 && (far > W * .22 && -q.d * v > -.2 || -q.d * v > .35 && far > 20)); };
  const put = q => { $('vs').style.transform = `translateX(${q.x}px)`; if (q.g) q.g.style.transform = `translateX(${q.x + q.d * ($('vs').offsetWidth || 390)}px)`; };
  vw0().addEventListener('pointerdown', e => { if (!X() || e.button > 0) return; V.dn = Date.now(); V.lg = 0; hx(); if (V.pd) { const q = V.pd; V.pd = null; if (q.d) vpEnd(q, q.x, false); return; } if (!e.target.closest('#vs') || e.target.closest('.pcd,iframe,button,input,.tts')) return; V.pd = {id:e.pointerId, x0:e.clientX, y0:e.clientY, d:0, x:0, s:[[e.clientX, Date.now()]]}; const ev = {target:e.target, clientX:e.clientX, clientY:e.clientY}; V.ht = setTimeout(() => { if (!V || !V.pd || V.pd.d || !vpSide(ev.clientX) || ev.target.closest('.vximg')) return; V.lg = 1; V.pd = null; const f = ev.target.closest('.vximg'), x = f && V.items.find(x => x.e === f); if (x) bigPic(vw, x.l); else vWord(ev); if (x || !$('vst').hidden) buzz(); }, 450); });
  document.addEventListener('pointermove', e => { const q = X() && V.pd; if (!q || q.id !== e.pointerId) return; const dx = e.clientX - q.x0, dy = e.clientY - q.y0; if (!q.d) { if (Math.hypot(dx, dy) > 9) hx(); if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx) * 1.3) { V.pd = null; return; } if (Math.abs(dx) < 9) return; if (V.pt) V.pt(); } const d = dx < 0 ? 1 : -1; if (d !== q.d) { if (q.g) q.g.remove(); q.d = d; q.top = vpAim(d); q.g = q.top === null ? null : vpGhost(q.top); } q.s.push([e.clientX, Date.now()]); while (q.s.length > 2 && Date.now() - q.s[0][1] > 90) q.s.shift(); q.x = q.top === null ? dx * .22 : dx; put(q); });
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  let acc = 0, at = 0; vw0().addEventListener('wheel', e => { if (!X() || e.ctrlKey || !e.target.closest('#vs') || e.target.closest('.pcd')) return; e.preventDefault(); const t = Date.now(); if (t - at > 220) acc = 0; else if (acc === null) { at = t; return; } at = t; acc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(acc) > 40) { const d = acc > 0 ? 1 : -1; acc = null; vpTurn(d); } }, {passive:false}); }
function vw0() { return $('vw'); }
/* 겹치는 정도 고르기 (HB 27-0102, 시안 B안): 컴퓨터는 넘기기 단추를 오른쪽 단추로 → 위아래 막대. 손가락은 꾹 누른 채 떼지 않고 위아래로 → 뗀 값으로 정한다.
   옆에 두 쪽을 나란히 줄여 보여 주고, 앞 쪽의 끝과 다음 쪽의 처음에 다시 보이는 줄을 같은 색으로 칠한다. 값은 S.vov(설정과 함께 계정에) */
const VOVM = [0, 40], VOVR = 14;   // 미리보기 한 쪽의 줄 수
const vovCl = v => Math.max(VOVM[0], Math.min(VOVM[1], Math.round(v / 5) * 5));
function vovRows(v, seed) { const k = Math.round(VOVR * v / 100), w = i => 38 + ((i * 37 + seed * 11) % 55); return {k, a:Array.from({length:VOVR}, (_, i) => `<i class="${i >= VOVR - k ? 'on' : ''}" style="width:${w(i + VOVR - k)}%"></i>`).join(''), b:Array.from({length:VOVR}, (_, i) => `<i class="${i < k ? 'on' : ''}" style="width:${w(i + (VOVR - k) * 2)}%"></i>`).join('')}; }
function vovDraw(v) { const p = $('vovp'); if (!p) return; const r = vovRows(v, 3); p.querySelector('.vovpg').innerHTML = `<div class="vovq">${r.a}</div><div class="vovq">${r.b}</div>`; p.querySelector('em').textContent = v ? `${v}% 겹쳐요` : '겹치지 않아요'; p.querySelector('.vovt').style.setProperty('--p', ((v - VOVM[0]) / (VOVM[1] - VOVM[0])).toFixed(3)); p.querySelector('.vovt').setAttribute('aria-valuenow', v); }
function vovOpen(mouse) {
  vovShut(true); const b = vw.querySelector('.vgb'); if (!b) return; const p = document.createElement('div'); p.id = 'vovp'; p.className = 'vovp' + (mouse ? ' ms' : ''); p.setAttribute('role', 'group'); p.setAttribute('aria-label', '쪽이 겹치는 정도');
  p.innerHTML = `<div class="vovt" role="slider" tabindex="0" aria-orientation="vertical" aria-label="겹치는 정도" aria-valuemin="${VOVM[0]}" aria-valuemax="${VOVM[1]}"><i><u></u></i></div><div class="vovr"><div class="vovpg"></div><em></em></div>`; vw.appendChild(p); V.ov = {v:S.vov, v0:S.vov, p}; vovDraw(S.vov); an(p, [{opacity:0, transform:'translateY(8px) scale(.96)'}, {opacity:1, transform:'none'}], 220); buzz();
}
function vovSet(v) { if (!V || !V.ov) return; v = vovCl(v); if (v === V.ov.v) return; V.ov.v = v; buzz(); vovDraw(v); }
function vovShut(quiet) { const o = V && V.ov, p = $('vovp'); if (p) p.remove(); if (!o) return; V.ov = null; if (quiet || o.v === S.vov) return; S.vov = o.v; save(); if (V.pm) { const a = vAnchor(); vpLayout(); vTo(a); vScroll(); } toast(o.v ? `쪽이 ${o.v}% 겹쳐요` : '쪽이 겹치지 않아요'); }
{ let h = null; const T = e => e.target.closest && e.target.closest('.vgb'), at = (t, y) => { const r = t.getBoundingClientRect(); return VOVM[0] + (VOVM[1] - VOVM[0]) * Math.max(0, Math.min(1, (r.bottom - 10 - y) / ((r.height - 20) || 1))); };
  // 손가락: 단추를 0.45초 누르면 판이 열리고, 떼지 않고 위아래로 끈 만큼 바뀐다. 뗄 때 정한다
  vw0().addEventListener('pointerdown', e => { if (!S.view || !V) return; const tr = e.target.closest('.vovt'); if (tr && V.ov) { h = {tr, id:e.pointerId}; try { tr.setPointerCapture(e.pointerId); } catch (_) {} vovSet(at(tr, e.clientY)); e.preventDefault(); return; } if (V.ov && !e.target.closest('#vovp')) { vovShut(); V.px = Date.now(); return; } const b = T(e); if (!b || e.pointerType === 'mouse' || e.button > 0) return; h = {b, id:e.pointerId, y:e.clientY}; h.t = setTimeout(() => { if (!h) return; h.on = 1; V.px = Date.now() + 1e5; vovOpen(false); }, 450); });
  document.addEventListener('pointermove', e => { if (!h || e.pointerId !== h.id || !V) return; if (h.tr) { vovSet(at(h.tr, e.clientY)); return; } if (!h.on) { if (Math.abs(e.clientY - h.y) > 10) { clearTimeout(h.t); h = null; } return; } vovSet(V.ov.v0 + (h.y - e.clientY) / 6); });
  const up = e => { if (!h || e.pointerId !== h.id) return; const q = h; h = null; clearTimeout(q.t); if (q.tr) return; if (q.on && V) { V.px = Date.now(); vovShut(); } }; document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  vw0().addEventListener('touchmove', e => { if (h && (h.on || h.tr) && e.cancelable) e.preventDefault(); }, {passive:false});
  vw0().addEventListener('contextmenu', e => { if (!T(e) || !S.view) return; e.preventDefault(); e.stopPropagation(); if (!TOUCH) vovOpen(true); });
  vw0().addEventListener('keydown', e => { if (!V || !V.ov) return; if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (e.key === 'Escape') V.ov.v = V.ov.v0; vovShut(); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); vovSet(V.ov.v + (e.key === 'ArrowUp' ? 5 : -5)); } }, true);
}
{ const f = SH.set; SH.set = o => { const r = f(o); r[1] = r[1].replace('<button class="opt" data-act="vimT"', `${seg('vovT', VOV.some(x => +x[0] === S.vov) ? VOV : VOV.concat([[String(S.vov), S.vov + '%']]), String(S.vov))}<button class="opt" data-act="vimT"`); return r; }; }
Object.assign(ACT, {vovT(e) { S.vov = +e.dataset.v; segGo(e); save(); }});
