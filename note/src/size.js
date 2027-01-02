/* ---------- 글자 크기 ----------
   글자의 표식에는 그 문단 서식에 대한 비율(%)로 적힌다: 세트에서 본문이나 제목의 크기를 바꾸면 손으로 키운 말도 같은 비율로 따라온다. 화면에 보이는 수는 언제나 px
   · 손가락: 크기 단추를 누른 채 위로 끌면 커지고 아래로 끌면 작아진다. 한 번 끈 것이 되돌리기 하나. 톡 누르면 크기 목록
   · 옆으로 먼저 밀면 줄 전체: 손가락을 뗄 때까지 그대로이고, 고르는 줄은 옅게 비친다
   · 컴퓨터: ⌘⇧> ⌘⇧<. 누르고 있으면 이어진다. 잇달아 누른 것은 되돌리기 하나
   · 커서만 있으면 그 낱말에. 조사 빼기가 켜져 있으면 조사와 어미는 두고 알맹이만. 고른 글이 있으면 고른 글에 */
const pxBase = l => setOf(nt()).st[styK(l)].z * ({p:1.14, memo:.94}[l.x] || 1), pxAt = (ls, r) => { const [i, a, z] = r[0], l = ls[i]; let k = a; while (k < z - 1 && !l.t[k].trim()) k++; return Math.round(pxBase(l) * (un(l.m[k]).z || 100) / 100); };
const pendX = i => { const e = ed.children[i], sp = e && e.querySelector('span'), x = {c:0, z:0, b:0, i:0, n:0}; if (sp) sp.className.split(' ').forEach(c => { if (/^c\d/.test(c)) x.c = +c[1]; else if (/^z\d/.test(c)) x.z = +c.slice(1); else if (c === 'fb') x.b = 1; else if (c === 'fi') x.i = 1; else if (c === 'du') x.n |= 1; else if (c === 'ds') x.n |= 2; }); return x; };
const szNum = n => document.querySelectorAll('.szb b').forEach(b => { if (b.textContent !== String(n)) b.textContent = n; });
let szT0;
function szFade(e) {
  if (e.hidden) return;
  clearTimeout(szT0);
  e.classList.add('swo');
  szT0 = setTimeout(() => { e.hidden = true; e.classList.remove('swo'); }, 800);
}
function szSay(n, x, y, stay) { const w = !!(szd && szd.w), e = $('szp'); e.innerHTML = `<small>${w ? '줄 전체' : '글자'}</small><b>${n}</b>`; e.classList.toggle('w', w); e.hidden = false; clearTimeout(szT0); if (e.classList.contains('swo')) { e.classList.remove('swo'); void e.offsetWidth; } if (!stay) szFade(e); }   // 늘 화면 위 가운데: 쓰는 글을 가리지 않는다
// 지금 크기를 바꿀 자리와, 거기에 f(px) 를 적용하는 일. keep: 앞의 것에 이어 한 번에 되돌릴 수 있게
let szAt = 0, szK = ''; const szSpots = whole => { const s = sel(), l = L()[s.a[0]]; if (!l || flat(s) && atom(l)) return null; return {s, i:s.a[0], r:zSpots(L(), s, whole), empty:flat(s) && !l.t}; };
function szDo(f, whole, keep) {
  if (S.view) return 0; if (!S.edit) startEdit(); const q = szSpots(whole); if (!q || !q.r.length && !q.empty) { toast('글자가 있는 곳에\n커서를 두세요'); return 0; }
  if (q.empty) { const x = pendX(q.i), B = pxBase(L()[q.i]); x.z = pct(f(B * (x.z || 100) / 100), B); pend(q.i, mx(x)); const n = Math.round(B * (x.z || 100) / 100); szNum(n); return n; }
  const n = Date.now(), k = uk() + q.s.a + '|' + q.s.z; if (!keep || n - szAt > 900 || k !== szK) push(q.s); szAt = n; szK = k; vr().ls = opPx(L(), q.r, f, pxBase); patch(); setSel(q.s.a, q.s.z); after(); return pxAt(L(), q.r);
}
function szStep(d) { const n = szDo(p => Math.round(p) + d, false, true); if (!n) return; let r = null; try { r = window.getSelection().getRangeAt(0).getBoundingClientRect(); } catch (_) {} if (!r || !r.width && !r.top) r = (ed.children[sel().a[0]] || ed).getBoundingClientRect(); szSay(n, r.left, r.top + (r.height || 20) / 2); }
/* 누른 채 끌기. 손가락 4px 에 1px, 도구 줄이 화면 맨 위라 위쪽 자리가 좁으면 그만큼 더 빨리, 끝에 닿으면 저절로 이어서 커진다 */
let szd = null;
const szMark = on => { const d = szd, [p, q] = d && d.w ? span(d.q.s) : [1, 0]; [...ed.children].forEach((e, i) => { const y = on && i >= p && i <= q; if (y) e.dataset.szw = 1; else if (e.dataset.szw) delete e.dataset.szw; }); };
function szMove(y, x = szd && szd.x) {
  const d = szd; if (!d) return; let dy = d.y - y; if (!d.m) { const dx = Math.abs(x - d.x), w = dx >= 12 && dx > Math.abs(dy) * 1.2; if (!w && Math.abs(dy) < 6 || !w && dx > Math.abs(dy)) return; if (w) { d.w = 1; d.y = y; dy = 0; } const q = szSpots(!!d.w); if (!q || !q.r.length && !q.empty) { toast('글자가 있는 곳에\n커서를 두세요'); szd = null; return; } Object.assign(d, {m:1, q, ls:L(), x0:q.empty ? pendX(q.i) : null, B:pxBase(L()[q.i])}); d.b.classList.add('on'); buzz(); if (d.w) { szMark(true); const n = q.r.length ? pxAt(L(), q.r) : Math.round(d.B); szSay(n, d.x, y, 1); d.ly = y; return; } }
  const st = dy > 0 ? Math.max(1.6, Math.min(4, (d.y - 8) / 22)) : 4; szTo(szK2(Math.round(dy / st) + d.ex));
  const edge = d.tc && y < 14 ? 1 : y > window.innerHeight - 14 ? -1 : 0; if (edge !== d.ed) { clearInterval(d.t); d.ed = edge; if (edge) d.t = setInterval(() => { if (!szd) return; d.ex += edge; szMove(d.ly); }, 90); } d.ly = y;
}
const szK2 = k => k > 80 ? 120 + (k - 80) * 3 : k > 40 ? 40 + (k - 40) * 2 : k;   // 많이 키울수록 더 성큼: 200 까지 한 번에 닿게
function szTo(k) {
  const d = szd; if (k === d.k) return; d.k = k; let n; if (d.q.empty) { const x = {...d.x0}; x.z = pct(d.B * (x.z || 100) / 100 + k, d.B); pend(d.q.i, mx(x)); n = Math.round(d.B * (x.z || 100) / 100); }
  else { if (!d.p) { push(d.q.s, d.ls); d.p = 1; } vr().ls = opPx(d.ls, d.q.r, p => Math.round(p) + k, pxBase); patch(); setSel(d.q.s.a, d.q.s.z); n = pxAt(L(), d.q.r); } if (d.w) szMark(true); szNum(n); szSay(n, d.x, d.ly === undefined ? d.y : d.ly, 1);
}
function szEnd(tap) { const d = szd; if (!d) return; if (d.w) szMark(false); szd = null; clearInterval(d.t); d.b.classList.remove('on'); if (d.m) { szFade($('szp')); swEnd = Date.now(); if (d.p && !d.k) { ustk().un.pop(); vr().ls = d.ls; patch(); setSel(d.q.s.a, d.q.s.z); } szAt = 0; if (!d.q.empty) after(); } else if (tap && d.tc) ACT.szT(d.b); }
pane.addEventListener('pointerdown', e => { const b = e.target.closest('.szb'); if (!b || e.button > 0 || !S.edit) return; szd = {b, x:e.clientX, y:e.clientY, ex:0, k:0, ed:0, tc:e.pointerType !== 'mouse'}; try { b.setPointerCapture(e.pointerId); } catch (_) {} if (!szd.tc) e.preventDefault(); });
document.addEventListener('pointermove', e => { if (szd) szMove(e.clientY, e.clientX); }); document.addEventListener('pointerup', () => szEnd(true)); document.addEventListener('pointercancel', () => szEnd());
// 손가락이 단추에 닿을 때 스크롤 · 글 고르기 · 초점 옮기기가 시작되지 않게: 키보드가 그대로 있고 커서도 그대로다
pane.addEventListener('touchstart', e => { if (e.target.closest('.szb') && e.cancelable) e.preventDefault(); }, {passive:false}); pane.addEventListener('contextmenu', e => { if (e.target.closest('.szb')) e.preventDefault(); });
/* 톡: 크기 목록 */
let zWhole = false; const PXS = [12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 42, 48, 56, 64, 80, 100, 120, 160, 200];
Object.assign(ACT, {
  szT(e) { zWhole = false; ACT.szDraw(e.getBoundingClientRect()); }, szW() { zWhole = !zWhole; ACT.szDraw(ACT.szR); },
  szDraw(r) { ACT.szR = r; const q = szSpots(zWhole), l = L()[q ? q.i : 0], B = Math.round(pxBase(l)), n = q && q.r.length ? pxAt(L(), q.r) : B, w = q && q.r.length === 1 && !zWhole && flat(q.s) ? L()[q.i].t.slice(q.r[0][1], q.r[0][2]) : ''; $('menuWrap').innerHTML = `<div class="mscrim" data-act="menuX"></div><div class="menu szm" role="menu"><div class="szh">${zWhole ? '이 줄 전체' : w ? `‘${esc(w.length > 14 ? w.slice(0, 13) + '…' : w)}’` : '고른 글'}<small>${n}</small></div><div class="szg"><button class="szn" data-act="szGo" data-v="${B}" aria-current="${n === B}">보통 ${B}</button>${PXS.filter(p => p !== B).map(p => `<button data-act="szGo" data-v="${p}" aria-current="${p === n}">${p}</button>`).join('')}</div><div class="szh s2">프리셋</div><div class="szg z5">${zpv().map((p, i) => `<button data-act="szGo" data-v="${p}" aria-current="${p === n}">${S.zp[i] ? p : '본문 ' + p}</button>`).join('')}</div><button class="szw" data-act="szW" role="switch" aria-checked="${zWhole}"><span>줄 전체에</span><i class="sw"></i></button><div class="lbl">${TOUCH ? '단추를 누른 채 위아래로 끌어도 돼요. 옆으로 먼저 밀고 끌면 줄 전체예요' : '단추를 누른 채 위아래로 끌거나 ⌘⇧&gt; ⌘⇧&lt; 도 돼요. 옆으로 먼저 밀고 끌면 줄 전체예요'}</div></div>`; menuAt(r); },
  szGo(e) { const p = +e.dataset.v; menuX(); szDo(() => p, zWhole); szAt = 0; }
});
document.addEventListener('keydown', e => { if (S.view || S.sheet || e.altKey || !(e.metaKey || e.ctrlKey) || !e.shiftKey || !/^(Period|Comma)$/.test(e.code) || /^(INPUT|TEXTAREA)$/.test(e.target.tagName || '')) return; e.preventDefault(); const f = () => szStep(e.code === 'Period' ? 1 : -1); if (comp) setTimeout(f, 30); else f(); });
/* ---------- 글자 크기 프리셋 ----------
   ⌘⇧6 은 그 노트의 본문 크기, ⌘⇧7 8 9 0 은 27 42 62 87. 제목 서식과 다르다: 줄이 아니라 커서가 있는 낱말이나 고른 글의 크기만 바꾸고, 조사 빼기를 따른다. 값과 키는 단축키 화면에서 바꾼다. 0 = 본문 크기 */
const ZP0 = [0, 27, 42, 62, 87]; S.zp = S.zp || ZP0.slice(); XK.push('zp'); XR.push(() => { S.zp = ZP0.slice(); });
const zBody = () => Math.round(setOf(nt()).st.p.z), zpv = () => S.zp.map(p => p || zBody());
function zpGo(i) { if (S.sheet || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '')) return; const n = szDo(() => zpv()[i], false); if (!n) return; szAt = 0; let r = null; try { r = window.getSelection().getRangeAt(0).getBoundingClientRect(); } catch (_) {} szSay(n, r ? r.left : 0, r ? r.top : 0); }
ZP0.forEach((p, i) => KEYS.push(['Digit' + '67890'[i], 0, 1, () => zpGo(i), '⌘⇧' + '67890'[i], '글자 크기 프리셋', 'sm|Digit' + '67890'[i]]));
const zpRows = o => KEYS.filter(k => k[6]).map((k, i) => [keyBtn(o, k), `<label class="zpl"><input class="zpi" data-zp="${i}" inputmode="numeric" maxlength="3" value="${S.zp[i] || ''}" placeholder="본문 ${zBody()}" aria-label="글자 크기 프리셋 ${i + 1}"><span>${S.zp[i] ? '' : '노트의 본문 크기를 따라가요'}</span></label>`]);
document.addEventListener('change', e => { const i = e.target.dataset && e.target.dataset.zp; if (i === undefined) return; const n = parseInt(e.target.value, 10); S.zp[+i] = n ? Math.max(8, Math.min(PXM, n)) : 0; drawSheet(); save(); });
