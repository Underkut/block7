/* ---------- 손그림의 도구 줄 ----------
   색과 굵기는 버튼 하나씩이다. 누르면 바로 위에 판이 뜨고, 손을 떼지 않은 채 끌고 가서 떼는 자리가 골라진다.
   끌지 않고 톡 누르면 판이 그대로 남아서 천천히 눌러 고른다. 스포이드는 그리는 곳까지 끌고 가거나, 톡 누른 다음 그리는 곳을 짚는다 */
const DGR = ('FFFFFF EBEBEB D6D6D6 C2C2C2 ADADAD 999999 858585 707070 5C5C5C 474747 333333 000000 00374A 011D57 11053B 2E063D 3C071B 5C0701 5A1C00 583300 563D00 666100 4F5504 263E0F 004D65 012F7B 1A0A52 450D59 551029 831100 7B2900 7A4A00 785800 8D8602 6F760A 38571A 016E8F 0042A9 2C0977 61187C 791A3D B51A00 AD3E00 A96800 A67B01 C4BC00 9BA50E 4E7A27 008CB4 0056D6 371A94 7A219E 99244F E22400 DA5100 D38301 D19D01 F5EC00 C3D117 669D34 '
  + '00A1D8 0061FD 4D22B2 982ABC B92D5D FF4015 FF6A00 FFAB01 FCC700 FEFB41 D9EC37 76BB40 01C7FC 3A87FD 5E30EB BE38F3 E63B7A FE6250 FE8648 FEB43F FECB3E FFF76B E4EF65 96D35F 52D6FC 74A7FF 864FFD D357FE EE719E FF8C82 FEA57D FEC777 FED977 FFF994 EAF28F B1DD8B 93E3FC A7C6FF B18CFE E292FE F4A4C0 FFB5AF FFC5AB FED9A8 FDE4A8 FFFBB9 F1F7B7 CDE8B5 CBF0FF D2E2FE D8C9FE EFCAFE F9D3E0 FFDAD8 FFE2D6 FEECD4 FEF1D5 FDFBDD F6FADB DEEED4').split(' ').map(x => '#' + x);
const HON = {bas:'기본 색', grd:'격자에서 고르기', spc:'스펙트럼에서 고르기', pip:'스포이드', siz:'굵기'};
const zPos = (t, v) => { const a = DWZ[t], n = a.length - 1; for (let i = 0; i < n; i++) if (v <= a[i + 1]) return Math.max(0, (i + (v - a[i]) / (a[i + 1] - a[i])) / n); return 1; }, zVal = (t, p) => { const a = DWZ[t], n = a.length - 1, q = Math.max(0, Math.min(1, p)) * n, i = Math.min(n - 1, Math.floor(q)); return Math.round((a[i] + (a[i + 1] - a[i]) * (q - i)) * 10) / 10; };
const dwDot = (t, z) => Math.max(3, Math.min(t === 'p' ? 26 : 28, z * (t === 'p' ? 1.2 : .62)));
function dwTools(o) {
  const D = S.dw, t = D.t, ib = (a, ic, n, x = '') => `<button class="ib" data-act="${a}" aria-label="${n}" ${tip(n)} ${x}>${I(ic)}</button>`, dk = DW ? dwDk() : false, one = [['p', I('pen', 's') + '펜'], ['h', I('hlp', 's') + '형광펜'], ['e', I('eras', 's') + '지우개'], ['i', I('pic', 's') + '이미지'], ['n', I('numc', 's') + '번호']];
  const top = `<div class="dw1">${seg('dwT', one, t)}<span class="dwu">${ib('dwU', 'undo', '되돌리기  ⌘Z', o.un.length ? '' : 'disabled')}${ib('dwR', 'redo', '다시 하기  ⇧⌘Z', o.re.length ? '' : 'disabled')}${o.fx ? '' : ib('dwPp', {n:'ppN', l:'ppL', g:'ppG', d:'ppD'}[o.pp], '종이 고르기')}</span></div>`;
  let mid = '';
  if (t === 'i') { const a = o.im.filter(m => !m.bk), dw = DW && DW.sel === 'dw', m = DW && dwItem(), i = dw ? a.indexOf(DWK) : m ? a.indexOf(m) : -1, ud = () => ib('dwUp', 'layU', '위로 올리기', i < a.length - 1 ? '' : 'disabled') + ib('dwDn', 'layD', '아래로 내리기', i > 0 ? '' : 'disabled'); mid = DW && DW.crop && m ? `<span class="dwh">자를 자리를 끌어 주세요</span><button class="btn sec dwc0" data-act="dwCr0">처음대로</button><button class="btn sec dwc1" data-act="dwCr">자르기</button>` : `<button class="dwad" data-act="dwIm">${I('plus', 's')}${m || dw ? '' : '이미지 넣기'}</button>` + (m ? `<span class="dwis">${ib('dwCr', 'crop', '자르기')}${ib('dwRt', 'rotr', '오른쪽으로 돌리기')}${ud()}${ib('dwDel', 'trash', '이미지 빼기')}</span>` : dw ? `<span class="dwis">${ud()}</span><span class="dwh">손그림</span>` : a.length > 1 ? '<span class="dwh">이미지를 누르면 옮기고 크기를 바꿔요</span>' : ''); }
  else if (t === 'n') mid = nTools() + `<button class="hb hz" data-hold="siz" aria-label="번호 크기" aria-haspopup="true" ${tip('번호 크기')} style="--c:var(--text3);--s:${Math.max(9, Math.min(26, D.z.n * .55))}px"><i></i></button>${DW && DW.ns ? ib('dwNd', 'trash', '번호 지우기') : ''}`;
  else {
    const c = t !== 'e' && D.col[t], bt = (k, face) => `<button class="hb" data-hold="${k}" aria-label="${HON[k]}" aria-haspopup="true" ${tip(HON[k])} aria-pressed="${k === 'pip' ? c.g === k || !!(DW && DW.pick) : c.g === k}" style="--c:${dwHx(c[k] || c.bas, t, dk)}">${face}</button>`;
    mid = (c ? `<span class="dwhs">${bt('bas', '<i class="fb"></i>')}${bt('grd', '<i class="fg"></i>')}${bt('spc', '<i class="fs"></i>')}${bt('pip', `<i class="fp${c.pip ? ' on' : ''}">${I('pip')}</i>`)}</span><i class="dv"></i>` : `<div class="dwx">${seg('dwEm', [['part', '닿은 데만'], ['all', '획째로']], D.em)}</div>`) + `<button class="hb hz" data-hold="siz" aria-label="${t === 'e' ? '지우개 크기' : '굵기'}" aria-haspopup="true" ${tip(t === 'e' ? '지우개 크기' : '굵기')} style="--c:${c ? dwHx(dwCc(t), t, dk) : 'var(--faint)'};--s:${dwDot(t, D.z[t])}px"><i></i></button>`;
  }
  return `${top}<div class="dw2">${mid}${D.pen && t !== 'i' ? `<button class="dwf" data-act="dwF" aria-pressed="${!!D.fin}">${I('hand', 's')}손가락도</button>` : ''}<button class="btn pri" data-act="close">${o.id ? '완료' : '넣기'}</button></div>`;
}
let HO = null;   // 열린 판 {k, b:버튼, e:판, t:도구, id:손가락, x, y:처음 자리, mv:끌었나, st:판을 남겨 두었나, v:지금 고른 값}
const hoSh = () => $('layer').querySelector('.sheet');
function hoX() { if (!HO) return; const h = HO; HO = null; clearTimeout(h.tm); if (h.b && h.b.isConnected) h.b.classList.remove('dn'); [h.e, h.lp, h.sw].forEach(e => { if (e && e.isConnected) an(e, [{opacity:1}, {opacity:0, transform:e === h.e ? 'translateY(6px) scale(.97)' : getComputedStyle(e).transform}], 150, {fill:'forwards'}).onfinish = () => e.remove(); }); }
const hoCol = (k, v, t, dk) => k === 'bas' ? dwHx(v, t, dk) : v;
function hoOpen(b, e) {
  const k = b.dataset.hold, t = S.dw.t; hoX(); if (t === 'i' || t === 'e' && k !== 'siz' || k !== 'siz' && (t === 'n') !== /^(num|c[cef])$/.test(k)) { dwUi(); return; } DW.pick = 0; const NK = t === 'n' && k !== 'siz'; HO = {k, b, t, id:e ? e.pointerId : null, pt:e ? e.pointerType : '', x:e ? e.clientX : 0, y:e ? e.clientY : 0, mv:0, st:0, v:null}; b.classList.add('dn'); if (k === 'pip') return; const s = hoSh(), sr = s.getBoundingClientRect(), br = b.getBoundingClientRect(), dk = dwDk(), p = document.createElement('div'), max = sr.width - 20;
  let W = 0, h = ''; const cur = k !== 'siz' && !NK && S.dw.col[t][k]; if (NK) { W = Math.min(max, k === 'num' ? 330 : 372); h = nBoard(k); }
  if (k === 'bas') { const q = DWQ[t]; W = Math.min(max, q.length * 46 + 12); h = `<div class="dwg bas" style="--n:${q.length}">${q.map(c => `<button data-hv="${c}" aria-label="${DWN[c]}" aria-pressed="${c === cur}" style="--c:${dwHx(c, t, dk)}"><i></i></button>`).join('')}</div>`; }
  if (k === 'grd') { W = Math.min(max, 384); HO.a = DGR.map(c => t === 'h' ? dwTint(c) : c); h = `<div class="dwg grd">${HO.a.map(c => `<i${c === cur ? ' class="cur"' : ''} style="background:${c}"></i>`).join('')}</div>`; }
  if (k === 'spc') { W = Math.min(max, 384); h = `<div class="dwg spc${t === 'h' ? ' hl' : ''}"><b hidden></b></div>`; }
  if (k === 'siz') { W = Math.min(max, 330); const a = DWZ[t]; HO.p = zPos(t, S.dw.z[t]); h = `<div class="dwsl" role="slider" tabindex="0" aria-label="${b.getAttribute('aria-label')}" aria-valuemin="${a[0]}" aria-valuemax="${a[a.length - 1]}" aria-valuenow="${S.dw.z[t]}"><i class="wd"></i>${a.map((_, i) => `<u style="left:${i / (a.length - 1) * 100}%"></u>`).join('')}<b></b><span class="bub"><i></i></span></div>`; }
  p.className = 'dwp ' + k; p.innerHTML = h; p.style.width = W + 'px'; const mid = br.left + br.width / 2 - sr.left, at = k === 'siz' ? 30 + HO.p * (W - 60) : W / 2; p.style.left = Math.max(10, Math.min(sr.width - W - 10, mid - at)) + 'px'; p.style.bottom = sr.bottom - br.top + 10 + 'px'; s.appendChild(p); HO.e = p; if (k === 'siz') hoSz(HO.p); an(p, [{opacity:0, transform:'translateY(10px) scale(.96)'}, {opacity:1, transform:'none'}], 220);
}
const hoArea = () => HO.e.querySelector('.dwg,.dwsl');
// 색판: 손가락 자리의 색. 판에서 조금 벗어나도 가장 가까운 칸을 잡고, 많이 벗어나면 아무것도 안 고른다
function hoAt(x, y) {
  if (/^(num|c[cef])$/.test(HO.k)) { nMv(x, y); return; } const g = hoArea(), r = g.getBoundingClientRect(), k = HO.k, w = r.width || 1, h = r.height || 1, u = (x - r.left) / w, v = (y - r.top) / h, out = x < r.left - 34 || x > r.right + 34 || y < r.top - 46 || y > r.bottom + 12; const old = HO.i; let c = null, i = -1; const cl1 = (z, n) => Math.max(0, Math.min(n - 1, Math.floor(z * n)));
  if (!out) { if (k === 'bas') { const q = DWQ[HO.t]; i = cl1(u, q.length); c = q[i]; } else if (k === 'grd') { i = cl1(v, 10) * 12 + cl1(u, 12); c = HO.a[i]; } else { const a = Math.max(0, Math.min(1, u)), b = Math.max(0, Math.min(1, v)); c = hxH(a * .9999, 1, 1 - b); if (HO.t === 'h') c = dwTint(c); const m = g.querySelector('b'); m.hidden = false; m.style.left = a * 100 + '%'; m.style.top = b * 100 + '%'; m.style.background = c; } }
  if (k !== 'spc' && i !== old) { HO.i = i; [...g.children].forEach((e, j) => e.classList.toggle('on', j === i)); if (i >= 0) buzz(); } HO.v = c; hoLp(x, y, c ? hoCol(k, c, HO.t, dwDk()) : null);
}
// 손가락 위에 뜨는 색 방울
function hoLp(x, y, c) { if (!HO.lp) { HO.lp = document.createElement('div'); HO.lp.className = 'dwl'; hoSh().appendChild(HO.lp); } const s = hoSh().getBoundingClientRect(), e = HO.lp; e.hidden = !c; if (!c) return; e.style.background = c; e.style.left = Math.max(32, Math.min(s.width - 32, x - s.left)) + 'px'; e.style.top = Math.max(34, y - s.top - (HO.pt === 'mouse' ? 44 : 76)) + 'px'; }
// 굵기: 단계 자리 가까이에서는 착 붙는다
function hoSz(p, mag) {
  const t = HO.t, n = DWZ[t].length - 1, g = hoArea(), W = g.getBoundingClientRect().width || 270; p = Math.max(0, Math.min(1, p)); const j = Math.round(p * n), sn = mag && Math.abs(p - j / n) * W < 10 ? j : -1; if (sn >= 0) p = sn / n; if (mag && sn >= 0 && sn !== HO.sn) buzz(); HO.sn = sn; HO.v = zVal(t, p); HO.q = p; const c = t === 'e' || t === 'n' ? 'var(--faint)' : dwHx(dwCc(t), t, dwDk()), d = Math.max(2, Math.min(48, HO.v * (t === 'e' ? 1 : DW.k0)));
  const b = g.querySelector('b'), u = g.querySelector('.bub'); b.style.left = u.style.left = p * 100 + '%'; g.classList.toggle('sn', sn >= 0); Object.assign(u.firstChild.style, {width:d + 'px', height:d + 'px', background:c}); g.setAttribute('aria-valuenow', HO.v);
}
// 끈 만큼 움직인다. 버튼이 화면 끝에 있어도 양 끝까지 닿도록 남은 자리에 맞춘다
function hoSl(x) { const W = hoArea().getBoundingClientRect().width || 270, d = x - HO.x, room = d > 0 ? Math.max(40, innerWidth - 14 - HO.x) : Math.max(40, HO.x - 14), need = (d > 0 ? 1 - HO.p : HO.p) * W; hoSz(HO.p + d * Math.max(1, need / room) / W, 1); }
function hoOk() {
  const {k, t, v} = HO, D = S.dw; if (v === null || v === undefined) return; if (t === 'n') { nOk(k, v); return; } if (k === 'siz') D.z[t] = v; else { D.col[t][k] = v; D.col[t].g = k; } save();
}
const hoGrp = () => { const {k, t} = HO; if (t === 'n') return; const c = S.dw.col[t]; if (k !== 'siz' && k !== 'pip' && c[k] && c.g !== k) { c.g = k; save(); } };
/* 스포이드: 가리키는 자리(확대경의 가운데)는 손가락보다 위에 있어서 가려지지 않는다. 마우스와 펜슬은 끝이 가리는 그 자리.
   고른 색은 위쪽 모서리에 크게 붙어 있고, 확대경이 다가오면 반대쪽 모서리로 비킨다 */
const PIPR = 62, PIPZ = 9;
function hoPip(e) {
  const T = HO.pt === 'touch', c = DW.c.getBoundingClientRect(), s = hoSh().getBoundingClientRect(), x = e.clientX, y = e.clientY - (T ? 92 : 0), inn = x >= c.left && x <= c.right && y >= c.top && y <= c.bottom; if (!HO.lp) { HO.lp = document.createElement('div'); HO.lp.className = 'dwmag'; HO.lp.innerHTML = '<canvas width="248" height="248"></canvas><i class="gl"></i><i class="ch"></i>'; hoSh().appendChild(HO.lp); HO.sw = document.createElement('div'); HO.sw.className = 'dwsw'; HO.sw.innerHTML = '<i></i><i></i>'; DW.b.appendChild(HO.sw); HO.sw.lastChild.style.background = dwHx(dwCc(HO.t), HO.t, dwDk()); an(HO.lp, [{opacity:0, transform:'translate(-50%,-50%) scale(.6)'}, {opacity:1, transform:'translate(-50%,-50%) scale(1)'}], 240); an(HO.sw, [{opacity:0, transform:'scale(.8)'}, {opacity:1, transform:'none'}], 240); }
  HO.lp.hidden = !inn; if (!inn) { HO.v = null; return; } const r = DW.r, px = (x - c.left) * r, py = (y - c.top) * r, X = DW.x; let v = null; try { const d = X.getImageData(Math.max(0, Math.round(px) - 1), Math.max(0, Math.round(py) - 1), 3, 3).data; let a = [0, 0, 0], n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { a = a.map((q, j) => q + d[i + j]); n++; } if (n) v = hxS(a.map(q => q / n)); } catch (_) {}
  const m = HO.lp.firstChild, q = m.getContext && m.getContext('2d'), n = 248 / PIPZ / 2 * r; if (q) { q.imageSmoothingEnabled = false; q.fillStyle = '#8a8d94'; q.fillRect(0, 0, 248, 248); const a = Math.max(0, px - n / 2), b = Math.max(0, py - n / 2), g = Math.min(DW.c.width, px + n / 2) - a, h = Math.min(DW.c.height, py + n / 2) - b, z = 248 / n; if (g > 0 && h > 0) q.drawImage(DW.c, a, b, g, h, (a - px + n / 2) * z, (b - py + n / 2) * z, g * z, h * z); }   // 그림 밖의 자리는 회색으로
  HO.v = v && HO.t === 'h' && hxL(v) < .62 ? dwTint(v) : v; const L0 = x - s.left, T0 = y - s.top; HO.lp.style.left = L0 + 'px'; HO.lp.style.top = T0 + 'px'; HO.lp.style.setProperty('--c', v || '#fff'); HO.lp.classList.toggle('far', !T); HO.lp.classList.toggle('bel', !T && y - c.top < 116);
  if (HO.v) HO.sw.firstChild.style.background = HO.v; const near = y - c.top < 200, right = near ? x - c.left < c.width / 2 : HO.rt; if (right !== HO.rt) { HO.rt = right; HO.sw.classList.toggle('rt', !!right); }
}
function hoPick(e) { hoX(); HO = {k:'pip', b:document.querySelector('[data-hold="pip"]'), t:S.dw.t, id:e.pointerId, pt:e.pointerType, x:e.clientX, y:e.clientY, mv:1, v:null}; DW.pick = 0; try { DW.c.setPointerCapture(e.pointerId); } catch (_) {} hoPip(e); }
const hoMv = e => { const k = HO.k; if (k === 'siz') { if (HO.ab) { const r = hoArea().getBoundingClientRect(); hoSz((e.clientX - r.left) / (r.width || 1), 1); } else hoSl(e.clientX); } else if (k === 'pip') hoPip(e); else hoAt(e.clientX, e.clientY); };
document.addEventListener('pointerdown', e => {
  if (!DW || !S.sheet || S.sheet.k !== 'draw' || e.button > 0) return; const T = e.target, b = T.closest && T.closest('[data-hold]'), p = T.closest && T.closest('.dwp');
  if (p && HO && HO.e === p) { e.preventDefault(); e.stopPropagation(); Object.assign(HO, {id:e.pointerId, pt:e.pointerType, x:e.clientX, y:e.clientY, mv:1, ab:1}); try { p.setPointerCapture(e.pointerId); } catch (_) {} hoMv(e); return; }
  // 도구의 '번호'는 누른 채 끌면 바로 1~10 을 고른다. 톡 누르면 지금 번호로 시작
  const nb = T.closest && T.closest('.dw1 [data-act="dwT"][data-v="n"]'); if (nb) { e.preventDefault(); if (S.dw.t !== 'n') ACT.dwT(nb); hoOpen(Object.assign(nb, {_h:nb.dataset.hold = 'num'}), e); if (HO) HO.fst = 1; delete nb.dataset.hold; try { nb.setPointerCapture(e.pointerId); } catch (_) {} return; }
  if (b) { e.preventDefault(); const again = HO && HO.b === b && HO.st; if (again) { hoX(); HO = null; b._sk = Date.now(); return; } hoOpen(b, e); try { b.setPointerCapture(e.pointerId); } catch (_) {} return; }
  if (HO) { if (HO.st) DW.nd = 1; hoX(); }   // 판을 닫으려고 톡 누른 것은 점으로 남기지 않는다
}, true);
document.addEventListener('pointermove', e => { if (!HO || HO.id !== e.pointerId || HO.id === null) return; if (!HO.mv) { if (Math.hypot(e.clientX - HO.x, e.clientY - HO.y) < 7) return; HO.mv = 1; } e.stopPropagation(); hoMv(e); }, true);
{ const up = e => {
  if (!HO || HO.id !== e.pointerId || HO.id === null) return; const no = e.type === 'pointercancel'; HO.id = null; e.stopPropagation(); if (HO.lp && HO.k !== 'pip') { HO.lp.remove(); HO.lp = null; }
  if (no) { hoX(); dwUi(); return; } if (HO.mv) { const stay = HO.k === 'siz' && HO.st; if (HO.v !== null) hoOk(); if (stay) { HO.mv = 0; HO.p = HO.q; const h = HO.b; dwUi(); HO.b = document.querySelector('[data-hold="siz"]') || h; return; } hoX(); dwUi(); return; }
  if (HO.fst) { hoX(); dwUi(); return; }
  // 톡 누르기: 판을 남겨 둔다. 스포이드는 그리는 곳을 짚기를 기다린다
  if (HO.k === 'pip') { hoX(); DW.pick = 1; dwUi(); return; } HO.st = 1; hoGrp(); const k = HO.k; dwUi(); HO.b = document.querySelector(`[data-hold="${k}"]`); if (HO.b) HO.b.classList.add('dn');
}; document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', up, true); }
// 키보드로 누른 때(그리고 화면 읽기 도구)
document.addEventListener('click', e => { if (!DW || e.detail || !e.target.closest) return; const c = e.target.closest('.dwp [data-hv]'); if (c && HO) { HO.v = c.dataset.hv; hoOk(); hoX(); dwUi(); return; } const b = e.target.closest('[data-hold]'); if (!b || HO && HO.b === b) return; hoOpen(b, null); if (!HO) return; if (HO.k === 'pip') { hoX(); DW.pick = 1; dwUi(); return; } HO.st = 1; hoGrp(); const f = HO.e.querySelector('[data-hv],.dwsl'); if (f) f.focus(); });
// 굵기 판의 화살표: 조금씩. ⇧ 는 다음 단계로
function hoKey(e) { if (HO.k !== 'siz' || !/^Arrow/.test(e.key)) return false; e.preventDefault(); e.stopImmediatePropagation(); const s = /Right|Up/.test(e.key) ? 1 : -1, n = DWZ[HO.t].length - 1, q = HO.q === undefined ? HO.p : HO.q; hoSz(e.shiftKey ? (s > 0 ? Math.floor(q * n + 1.001) : Math.ceil(q * n - 1.001)) / n : q + s * .04); hoOk(); return true; }
