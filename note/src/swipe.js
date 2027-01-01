/* ---------- 노트 목록: 양쪽으로 밀기 ----------
   HB 12/28 14:09 "좌슬라이드하면 제일 오른쪽에 삭제 버튼, 그 안쪽에 또하나 유용한 버튼. 슬라이드를 끝까지 길게 하면 바로 삭제(휴지통으로) 할건지 팝업 선택 메시지"
   · 손가락에만. 마우스는 전처럼 오른쪽 단추 메뉴
   · 왼쪽으로: 줄은 손가락을 따라오고, 비는 자리에 단추 둘이 자란다: 옮기기(노트북 작은 목록) · 삭제(휴지통, 되돌리기 알림). 끝까지 밀면 묻는다. 묻지 않고 지우는 길은 없다
   HB 12/28 18:16 "목록 밀기 오른쪽으로 밀면 고정핀": 왼쪽에 단추 하나(고정 또는 고정 풀기). 끝까지 밀면 묻지 않고 바로 하고 되돌리기 알림을 띄운다
   · 화면 왼쪽 끝 24px(BKE) 안에서 시작한 오른쪽 밀기는 앞 화면으로 가는 손짓이다. 돌아갈 곳이 없는 첫 목록에서도 핀을 꺼내지 않는다(브라우저의 뒤로와 겹치지 않게)
   · SW.s = 1 왼쪽으로 민 것, -1 오른쪽으로 민 것. SW.w 는 어느 쪽이든 열린 너비. 한 손짓은 0 을 지나 반대쪽을 열지 않는다
   · 한 번에 한 줄만. 다른 곳을 누르거나 목록을 굴리면 닫힌다. 꾹 누르기, 끌어 옮기기, 왼쪽 끝 밀기와는 처음 움직인 방향으로 갈린다 */
const SWO = 148, SWPN = 82; let SW = null; const swO = s => s.s < 0 ? SWPN : SWO;
/* HB 12/28 18:19 "이런 중간 과정이 깨져 보이는 것 없게 해". 어느 순간에 멈춰도 멀쩡해야 한다
   · 줄 전체가 한 장의 카드(.swc)로 움직인다: 줄 + 그날의 첫 줄이면 날짜 기둥 + 판 단추. 카드는 늘 불투명하고, 단추는 처음부터 제 크기로 밑에 가만히 있다가 드러난다
   · 단추의 그림과 글자는 그 단추가 거의 다 드러났을 때(8할부터) 나온다: 글자가 카드에 잘려 보이는 순간이 없다. 단추는 커지기만 하고 제 크기보다 좁아지지 않는다
   · 끝까지 밀면 삭제가 옆 단추 위로 덮으며 넓어진다 */
const swK = (w, i, b) => Math.max(0, Math.min(1, ((w - 6 - i * (b + 6)) / b - .8) / .2));
const swTo = (w, slow) => {
  const s = SW; if (!s) return; s.w = w; const W = Math.max(w, swO(s)), n = s.bs.length, b = n > 1 ? (W - 20) / 2 : W - 14;
  s.act.classList.toggle('swa', !!slow); [s.card, ...s.els].forEach(e => { e.classList.toggle('swa', !!slow); e.style.transform = w ? `translateX(${-w * s.s}px)` : ''; });
  s.bs.forEach((e, i) => { const far = s.far && !i; e.style.width = (far ? W - 14 : b) + 'px'; e.style[s.s < 0 ? 'left' : 'right'] = 6 + i * (b + 6) + 'px'; e.style.setProperty('--k', s.far && i ? 0 : swK(w, i, b).toFixed(3)); });
};
function swEnd1(s) { s.act.remove(); s.card.remove(); s.els.forEach(e => { e.classList.remove('swa', 'swm'); e.style.transform = ''; }); s.row.classList.remove('swr'); }
function swOff(now) { const s = SW; if (!s) return; if (now || !s.row.isConnected) { SW = null; swEnd1(s); return; } s.far = 0; s.act.classList.remove('far'); s.act.classList.add('bye'); if (!s.cur) s.card.classList.remove('on'); swTo(0, 1); SW = null; s.t = setTimeout(() => swEnd1(s), calm() ? 0 : 270); swOff.p = s; }
function swOn(row, d = 1) {
  swOff(1); if (swOff.p && swOff.p.row === row) { clearTimeout(swOff.p.t); swEnd1(swOff.p); swOff.p = null; } const P = row.offsetParent || row.parentNode, dl = row.parentNode, dc = dl.classList.contains('dl') && row === dl.firstElementChild ? dl.parentNode.querySelector('.dc') : null, nx = row.nextElementSibling, els = [row, dc, nx && nx.classList.contains('xvs') ? nx : null].filter(Boolean);
  const N = S.notes.find(x => x.id === row.dataset.id), x0 = Math.min(...els.map(e => e.offsetLeft)), x1 = row.offsetLeft + row.offsetWidth, y0 = Math.min(...els.map(e => e.offsetTop)), dz = dc && dc.lastElementChild, y1 = Math.max(...els.map(e => e === dc ? dz.offsetTop + dz.offsetHeight + 3 : e.offsetTop + e.offsetHeight)), mk = c => { const e = document.createElement('div'); e.className = c; e.style.top = y0 + 'px'; e.style.height = y1 - y0 + 'px'; e.style.left = x0 + 'px'; e.style.width = x1 - x0 + 'px'; P.appendChild(e); return e; };
  const act = mk('rsw' + (d < 0 ? ' l' : '')), card = mk('swc'), cur = lay() !== 'one' && row.getAttribute('aria-current') === 'true', B = (c, a, i, t) => `<button class="${c}" data-act="${a}"><span class="k">${I(i)}<span>${t}</span></span></button>`; act.innerHTML = d < 0 ? B('p', 'swPin', 'pin', N && N.pin ? '고정 풀기' : '고정') : B('d', 'swRm', 'trash', '삭제') + B('m', 'swMv', 'fold', '옮기기');
  els.forEach(e => e.classList.add('swm')); row.classList.add('swr'); if (!cur) void card.offsetWidth; card.classList.add('on'); SW = {row, id:row.dataset.id, act, card, els, cur, bs:[...act.children], s:d, w:0, W:row.offsetWidth || 340}; swTo(0);
}
// drag() 에서 부른다. true 면 이 움직임은 목록 밀기다
function swRow(x, y, e) {
  const r = g.row; if (!r.dataset.id || !r.closest('#lbody') || S.pick || g.ok || g.swn) return false; if (LR.on > 0 && !LR.full && LR.x >= lrW() * .45) return false;   /* 폴더를 열어 목록이 반쯤 이하로 보일 때는 밀기가 없다(HB 27-0101) */ const dx = x - g.x, dy = y - g.y, ax = Math.abs(dx), ay = Math.abs(dy);
  if (g.on !== 'row') { if (ay > 8 && ay >= ax) { g.swn = 1; return false; } if (ax < 8 || ax < ay * 1.2) return false; const was = SW && SW.row === r ? SW.w : 0; if (dx > 0 && !was && g.x - app.getBoundingClientRect().left < BKE) { g.swn = 1; return false; } clearTimeout(g.t); g.on = 'row'; if (!was) swOn(r, dx > 0 ? -1 : 1); g.sb0 = was; g.sx = x; g.st = Date.now(); g.sv = 0; }
  if (e && e.cancelable) e.preventDefault(); if (!SW) return true; const n = Date.now(); if (n - g.st > 30) { g.sv = (x - g.sx) / (n - g.st); g.sx = x; g.st = n; } let w = Math.max(0, g.sb0 - dx * SW.s); w = Math.min(w, SW.W); const far = w > Math.max(swO(SW) + 60, SW.W * .6); if (far !== !!SW.far) { SW.far = far; SW.act.classList.toggle('far', far); SW.act.classList.add('tg'); clearTimeout(SW.tg); { const a = SW.act; SW.tg = setTimeout(() => a.classList.remove('tg'), 200); } buzz(); } swTo(w); return true;
}
function swUp(no) { const s = SW, v = g && s ? -(g.sv || 0) * s.s : 0; if (!s) return; if (s.far && !no) { const id = s.id; s.far = 0; if (s.s < 0) { swPin(id); return; } swOff(); sheet({k:'swq', id}); return; } if (no || !(v > .3 || s.w > swO(s) * .5 && v > -.3)) { swOff(); return; } swTo(swO(s), 1); }
// 줄이 제자리로 돌아온 다음에 목록을 다시 그린다. 줄이 새 자리로 옮겨 가는 것은 lsFlip
function swPin(id) { swOff(); setTimeout(() => pinT(id), calm() ? 0 : 275); }
function pinT(id, q) { const n = S.notes.find(x => x.id === id); if (!n) return; lsFlip(() => { n.pin = !n.pin; drawList(); }, id); save(); if (!q) toast(n.pin ? '고정했어요' : '고정을 풀었어요', ['되돌리기', () => pinT(id, 1)]); }
// 목록의 차례가 바뀔 때: 남은 줄들은 서로 겹치지 않고 미끄러져 자리를 메우고(차례가 그대로라 엇갈리지 않는다), 자리를 옮긴 줄은 그 다음에 나타난다
function lsFlip(go, id) {
  const K = () => { const c = {}; return [...$('lbody').children].map(e => { const ids = e.dataset.id ? [e.dataset.id] : [...e.querySelectorAll('.row[data-id]')].map(x => x.dataset.id), k0 = ids.join() || e.className + '|' + e.textContent.slice(0, 40), n = c[k0] = (c[k0] || 0) + 1; return [e, ids.includes(id) ? '' : k0 + '#' + n]; }); }, M = {};
  K().forEach(([e, k]) => { if (k) M[k] = e.getBoundingClientRect().top; }); go(); if (calm()) return;
  const A = K().map(([e, k]) => [e, k && M[k] !== undefined ? M[k] - e.getBoundingClientRect().top : null]); A.forEach(([e, d]) => { if (d === null) an(e, [{opacity:0}, {opacity:0, offset:.6}, {opacity:1}], 440, {easing:'linear'}); else if (d) an(e, [{transform:`translateY(${d}px)`}, {transform:'none'}], 260); });
}
SH.swq = o => { const n = S.notes.find(x => x.id === o.id); return ['휴지통으로 옮길까요?', `<div class="lbl" style="font-size:15px;line-height:1.6">‘${esc(n ? nameOf(n) : '')}’${S.tdays ? `<br>휴지통에서 ${S.tdays}일 동안 되돌릴 수 있어요` : '<br>휴지통에서 언제든 되돌릴 수 있어요'}</div>`, '<div style="display:flex;gap:8px"><button class="btn sec" style="flex:1" data-act="close">그대로 두기</button><button class="btn dngb" style="flex:1" data-act="swGo">휴지통으로</button></div>']; };
Object.assign(ACT, {
  swRm() { const id = SW && SW.id; swOff(1); if (id) lsFlip(() => delNote(id), id); }, swGo() { const id = S.sheet.id; closeSheet(); lsFlip(() => delNote(id), id); },
  swPin() { const id = SW && SW.id; if (id) swPin(id); },
  swMv(e) { const id = SW && SW.id, r = e.getBoundingClientRect(); if (id) { nbMove(id, r); setTimeout(() => swOff(), 0); } }
});
// 열린 줄 밖을 누르면 닫기만 한다: 그 누름으로 다른 노트가 열리지 않는다
let swEat = 0; document.addEventListener('touchstart', e => { swEat = 0; if (!SW) return; const T = e.target; if (!SW.row.isConnected) { swOff(1); return; } if (T.closest && T.closest('.rsw')) return; swEat = 1; if (!SW.row.contains(T)) swOff(); }, {capture:true, passive:true});
window.addEventListener('click', e => { if (!swEat) return; swEat = 0; if (e.target.closest && e.target.closest('#lbody')) { e.preventDefault(); e.stopPropagation(); swOff(); } }, true);
document.addEventListener('scroll', e => { if (SW && e.target && e.target.id === 'lbody') swOff(); }, true);
