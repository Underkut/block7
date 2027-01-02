/* ---------- 뷰 모드 ----------
   강단에서 보는 화면. 편집은 잠겨 있고, 여기서 하는 일은 노트를 한 글자도 바꾸지 않는다.
   · 잠금: 이 화면에는 글 쓰는 칸이 하나도 없다. 뒤의 앱은 inert 로 꺼 두고 고치기 속성도 뗀다. 풀기는 '꾹 눌러 풀기' 단추로만
   · 크기: 두 손가락 벌리기, 아래 막대, 가− 가+, ⌘+ ⌘−. 기기마다 기억한다
   · 줄바꿈: 쓰신 줄은 그대로 두고, 화면보다 긴 줄만 말뜻이 끊기는 자리에서 나눈다(wrapRows) */
const vw = $('vw'); let V = null; const FMIN = 16, FMAX = 96;
const vDef = () => { const w = app.clientWidth; return w < 700 ? 25 : w < 1100 ? 34 : 38; };
// 화면 너비와 글자 크기로 정하는 값: 들여쓰기는 다 더해도 화면의 28%를 넘지 않게 줄어든다
function vGeo(W, fs, max) { const pad = Math.round(Math.max(18, Math.min(W * .07, 84))), w = Math.min(W - pad * 2, Math.max(760, fs * 30)); return {pad:Math.round((W - w) / 2), w, st:Math.min(fs * .95, w * .28 / Math.max(1, max)), hang:Math.min(fs * .8, w * .07)}; }
const vMark = (l, n) => l.b === 3 ? 1.15 : l.b === 5 && V && V.nw && V.nw[n] ? Math.max(.95, V.nw[n] - .2) : l.b ? .95 : 0;   // 글머리와 절 번호는 그 너비가 이미 안쪽 자리라, 이어지는 줄을 더 들이지 않는다
const vSm = x => { const m = x.k && /^vy[t1-5]$/.test(x.k) && !alOf(x.l) ? (setOf(nt()).st[x.k[2]].m || 0) : 0; return m === 1 ? .8 : m === 2 ? .7 : m === 3 ? 1.4 : 0; };   // 제목의 표시(네모, 막대, 꼬리표)가 차지하는 자리. 그 제목의 글씨에 대한 비율
const vBox = l => l.x && !atom(l) ? .6 : 0;   // 상자는 왼쪽에 줄 하나를 긋고 그만큼 들인다. 그림은 글 옆에 두지 않는다: 큰 글씨에서는 글이 눌리고 줄바꿈이 흐트러진다
// 낱말 하나 = 빈칸으로 나눈 덩이. 덩이 안의 색과 크기는 그대로
function vTok(l) { const o = []; let i = 0; l.t.split(' ').forEach(x => { if (x) o.push([x, runHtml(x, l.m.slice(i, i + x.length))]); i += x.length + 1; }); return o; }
// 보여 줄 줄: 나만 보는 메모는 빼고, 뷰 모드만의 차례가 있으면 그 차례로(vord.js)
function vLines() { const ls = vwVs(vorApply(L())).filter(l => l.x !== 'memo'); while (ls.length && !ls[ls.length - 1].t.trim() && !atom(ls[ls.length - 1])) ls.pop(); return ls; }
function vItemsOf(n, ls) { const Y = setOf(n).st; return [{h:1, k:'vttl', em:1.5, t:n.k === 'dic' ? n.title || '새 낱말' : nameOf(n)}, n.en && {k:'', em:.6, t:n.en, col:9}, n.ref && {k:'vref', em:.72, t:n.ref}, {gap:1}].filter(Boolean).map(x => x.gap ? {l:ln('')} : {l:ln(x.t, x.col ? rep(mk(x.col), x.t.length) : undefined), k:x.k, em:x.em}).concat(ls.map((l, k) => ({l, h:isHead(l), n:k, ...(l.h > 0 || l.h === 't' ? {k:'vy' + l.h, em:Y[l.h].z / Y.p.z} : {})}))); }
const vDots = ls => `${rlkBtn('data-v="rl"')}${heads(ls).map(({l, d}) => `<button data-v="j" data-l="${l.i}" class="d${d}" style="--c:${C(headC(l))}" aria-label="${esc(l.t)}"><i></i></button>`).join('')}`;
function openView() {
  if (S.view) return; bulSet(nt()); if (S.edit) endEdit(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); closeSheet(); menuX(); imX(); lkX(); const n = nt(), ls = vLines(); ytClose();
  S.view = true; shell.inert = true; shell.setAttribute('aria-hidden', 'true'); ed.setAttribute('contenteditable', 'false'); styPut(vw, n);   // 제목의 크기는 본문에 대한 비율이라 확대하면 함께 커지고, 줄 간격은 강단 화면의 기준(1.33)에 세트의 비율을 곱한다
  const items = vItemsOf(n, ls);
  V = {src:ls, nw:numW(ls), len:/^(ser|ment)$/.test(n.k) ? talk(ls) : 0, items, fs:Math.max(FMIN, Math.min(FMAX, store.get('.fs') || vDef())), dark:store.get('.vd'), t0:Date.now(), key:uk(), secs:heads(ls)}; if (V.dark === null) V.dark = document.documentElement.dataset.theme === 'dark' || (S.theme === 'auto' && !document.documentElement.dataset.theme && !!(window.matchMedia && matchMedia('(prefers-color-scheme:dark)').matches));
  // 왼쪽 위의 자물쇠와 노트 이름은 없앴다. 풀기는 자물쇠만 든 둥근 단추(HB 27-0102). 아래 막대(시간 · 글씨 크기)도 없애고 본문을 넓혔다: 크기는 벌리기와 ⌘+ ⌘−, 넘기기와 밝기는 오른쪽 아래 둥근 단추 둘
  vw.hidden = false; vw.innerHTML = `<div class="vt"><span class="nm"></span><span class="vpn" id="vpn" hidden></span>${heads(ls).length > 1 ? `<button class="vun vlb" data-v="l" aria-label="목차">${I('list')}<span>목차</span></button>` : ''}${ls.some(l => l.x === 'img' || l.x === 'ai') ? `<button class="vun vpc" data-v="p" aria-pressed="true" aria-label="그림 보이기, 숨기기">${I('pic')}</button>` : ''}<button class="vun flo" id="vun" aria-label="꾹 눌러 잠금 풀기"><i class="vpie"></i>${I('lock')}</button></div>
    <div class="vs0" id="vs" tabindex="-1"><div class="vc" id="vc"></div></div><div class="vst" id="vst" hidden></div>
    <div class="vpr"><i id="vpr"></i></div><div class="vfb"><button class="vgb flo" data-v="g" aria-pressed="false" aria-label="옆으로 넘기기. 꾹 누르거나 오른쪽 단추로 겹치는 정도">${I('pgt')}</button><button class="flo" data-v="d" aria-label="밝게, 어둡게">${I('moon')}</button></div><button class="vedg vedt flo" data-v="et" aria-label="맨 위로">${I('arrU')}</button><button class="vedg vedb flo" data-v="eb" aria-label="맨 아래로">${I('arrD')}</button>${heads(ls).length > 1 ? `<div class="dots vdt" id="vdt" aria-label="챕터">${vDots(ls)}</div>` : ''}<div class="vol" id="vol" hidden></div><div class="zl" id="vzl"></div><div id="vm" aria-hidden="true"></div>`;
  gpView(true); V.ph = []; V.fd = new Set(); vDark(); vBuild(); vDeco(); vMeasure(); vLay(); const sc = $('vs'); vpSet(store.get('.vpg')); if ($('vdt')) railRub($('vdt'), vGo, {sc:() => $('vs'), top:id => { const x = V && V.items.find(x => x.l.i === id); return x && !x.e.hidden ? x.e.offsetTop - 18 : null; }}); sc.scrollTop = (V0[V.key] && V0[V.key].fs === V.fs && V0[V.key].y) || 0; sc.addEventListener('scroll', vScroll, {passive:true}); vScroll(); sc.focus({preventScroll:true});
  if (document.fonts) { document.fonts.ready.then(vAgain); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', vAgain); }
  try { navigator.wakeLock && navigator.wakeLock.request('screen').then(w => { if (V) V.wl = w; else w.release(); }).catch(() => {}); } catch (_) {}
}
const V0 = {};
function closeView() { if (!V) return; ytClose(); const sc = $('vs'), sec = (Date.now() - V.t0) / 1000, tk = talkN(V.src), done = sc.scrollTop + sc.clientHeight * 1.5 >= sc.scrollHeight && tk.n > 300 && sec > 60, real = Math.round(tk.n / Math.max(1, sec - tk.p) * 60 / 5) * 5; V0[V.key] = {y:$('vs').scrollTop, fs:V.fs}; clearInterval(V.tk); clearTimeout(V.wt); if (V.wl) try { V.wl.release(); } catch (_) {} V = null; S.view = false; gpView(false); setTimeout(waitChip, 0); vw.hidden = true; vw.innerHTML = ''; shell.inert = false; shell.removeAttribute('aria-hidden'); if (S.scr !== 'note') { S.scr = 'note'; fit(); } if (done && real >= 120 && real <= 480) toast(`${Math.round(sec / 60)}분 걸렸어요. 1분에 ${real}자예요`, ['이 빠르기로 맞추기', () => { S.cpm = CPM = real; renderOl(); save(); }]); else toast('잠금을 풀었어요'); }
function vDark() { vw.classList.toggle('dk', !!V.dark); vw.classList.toggle('lt', !V.dark); const b = vw.querySelector('[data-v="d"]'); if (b) b.innerHTML = I(V.dark ? 'sun' : 'moon'); }
function vBuild() { const c = $('vc'); c.innerHTML = V.items.map(x => `<div class="vl ${x.k || ''}${x.l.t.trim() ? '' : ' g'}${x.l.b === 3 ? ' v3' : ''}${x.h ? ' vh' : ''}${x.l.x ? ' vx' + x.l.x : ''}${x.l.x === 'ai' ? ' vximg' : ''}${x.l.b === 4 && x.l.q ? ' don' : ''}${alOf(x.l) ? ' ta-' + alOf(x.l) : ''}${/^(img|ai)$/.test(x.l.x) && /^[lr]$/.test(imAl(x.l.g)) ? ' p' + imAl(x.l.g) : ''}"${x.l.i ? ` data-l="${x.l.i}"` : ''}></div>`).join(''); V.items.forEach((x, i) => { x.e = c.children[i]; x.tk = x.l.t.trim() ? vTok(x.l) : []; x.pen = x.tk.map((t, j) => j < x.tk.length - 1 ? breakCost(t[0], x.tk[j + 1][0]) : 0); x.sig = ''; if (x.l.x === 'img') { const g = x.l.g, a = gA(g).toFixed(3); x.e.innerHTML = picHtml({...x.l, g:{...g, w:100}}, '92dvh'); x.e.firstChild.style.setProperty('--w', `min(100%,calc(var(--vk,1)*min(${g.al === 'c' && g.w !== 'a' ? g.w : 100}%,56dvh*${a})))`); } else if (x.l.x === 'tb') x.e.innerHTML = ttDraw(x.l, 1); else if (x.l.x === 'ai') vCardIn(x); else if (x.l.x === 'hr') x.e.innerHTML = '<i class="hrl"></i>'; }); V.max = Math.max(0, ...V.items.map(x => x.l.lv)); }
// 낱말 너비는 100px 로 한 번만 잰다. 크기가 바뀌면 곱하기만 하면 되니 벌리는 동안에도 바로 따라온다
function vMeasure() {
  const m = $('vm'); m.style.fontSize = '100px'; m.innerHTML = '<span class="q">가 가</span><span class="q">가가</span>' + V.items.map(x => x.tk.map(t => `<span class="q ${x.k || ''}">${t[1]}</span>`).join('')).join(''); const q = [...m.children].map(e => e.getBoundingClientRect().width / 100); m.innerHTML = ''; V.sp = Math.max(.18, q[0] - q[1]) || .25; let i = 2; V.items.forEach(x => { x.w = x.tk.map(() => (q[i++] || 0) * (x.em || 1)); });
}
function vAgain() { if (!V) return; const a = vAnchor(); vMeasure(); V.items.forEach(x => { x.sig = ''; }); vLay(); vTo(a); }
function vRows(x, fs, G) { // 이 줄을 어떻게 나눌지: [처음, 끝) 들과, 화면보다 넓은 낱말을 줄이는 비율
  const em = x.em || 1, ind = (alOf(x.l) ? 0 : x.l.lv * G.st) + vMark(x.l, x.n) * fs + vBox(x.l) * fs + vSm(x) * fs * em, W1 = Math.max(60, G.w - ind - 2), W2 = Math.max(56, W1 - (x.l.b ? 0 : G.hang)), k = x.w.map(w => w * fs > W2 ? W2 / (w * fs) : 1); return {ind, k, r:wrapRows(x.w.map((w, j) => w * fs * k[j]), V.sp * fs * em, W1, W2, x.pen)};
}
function vLay() {
  const W = app.clientWidth || 390, fs = V.fs, G = V.G = vGeo(W, fs, V.max), c = $('vc'); c.style.fontSize = fs + 'px'; c.style.margin = `0 ${G.pad}px`; c.style.setProperty('--hg', G.hang + 'px'); c.style.setProperty('--vk', S.vim ? 1 : (fs / vDef()).toFixed(3));   // 이미지도 글씨와 같은 비율로 커진다. 설정에서 끌 수 있다
  V.items.forEach(x => {
    if (!x.tk.length) return; const {ind, k, r} = vRows(x, fs, G); { const m = vSm(x), lv = alOf(x.l) ? 0 : x.l.lv * G.st + vBox(x.l) * fs, em = x.em || 1; x.e.style.setProperty('--mx', lv + 'px'); if (m === 1.4) { x.e.style.padding = `${.1 * fs * em}px ${.7 * fs * em}px`; } else x.e.style.paddingLeft = lv + m * fs * em + 'px'; if (m) x.e.style.setProperty('--em', em); } const small = k.map((v, j) => v < .999 ? j + ':' + v.toFixed(2) : '').join(''), sig = r.map(q => q[0]).join() + '|' + small; if (sig === x.sig) return; x.sig = sig; const mw = vMark(x.l, x.n);
    x.e.innerHTML = r.map(([a, z], i) => { const w = x.tk.slice(a, z).map((t, j) => k[a + j] < .999 ? `<span style="font-size:${(k[a + j] * .995).toFixed(3)}em">${t[1]}</span>` : t[1]).join(' '); return `<span class="rw" style="${x.em ? `font-size:${x.em}em;` : ''}${i ? `margin-left:${mw ? mw + 'em' : 'var(--hg)'}` : ''}">${mw && !i ? `<span class="mk" style="width:${x.l.b === 3 ? mw / .56 : mw}em">${x.l.b === 4 ? `<span class="ck${x.l.q ? ' on' : ''}"></span>` : esc(glyph(x.l, x.n, V.src))}</span>` : ''}${w}</span>`; }).join('');
  }); ttFit(); vCardBg(); if (V.pm) vpLayout(); const z = $('vz'); if (z) { const p = Math.log(fs / FMIN) / Math.log(FMAX / FMIN); z.firstChild.style.left = p * 100 + '%'; z.setAttribute('aria-valuenow', Math.round(fs)); }
}
// 읽던 자리: 화면 위에서 y 만큼 내려온 곳에 있는 줄과 그 줄 안의 자리를 기억했다가 되돌린다
function vAnchor(y) { const s = $('vs'); if (y === undefined) y = s.clientHeight * .3; const p = s.scrollTop + y; let e = null; for (const x of V.items) { if (x.e.hidden) continue; if (x.e.offsetTop <= p) e = x.e; else break; } if (!e) return {y, e:V.items[0].e, f:0}; const h = e.offsetHeight || 1; return {y, e, f:Math.min(1, (p - e.offsetTop) / h)}; }
const vTo = a => { $('vs').scrollTop = a.e.offsetTop + a.f * (a.e.offsetHeight || 1) - a.y; if (V.pm) vScroll(); };
function vFs(fs, y) { fs = Math.max(FMIN, Math.min(FMAX, fs)); if (Math.abs(fs - V.fs) < .05) return; const a = vAnchor(y); V.fs = fs; V.ph = []; vLay(); vTo(a); const z = $('vzl'); z.textContent = `글씨 ${Math.round(fs / vDef() * 100)}%`; z.classList.add('on'); clearTimeout(V.zt); V.zt = setTimeout(() => z.classList.remove('on'), 700); store.set('.fs', Math.round(fs * 10) / 10); vScroll(); }
const vFit = () => { if (!V) return; const a = vAnchor(); V.items.forEach(x => { x.sig = ''; }); vLay(); vTo(a); };
/* 카드로 보기 · 접고 펴기 (HB 27-0102 오른쪽 위 단추): 보기만 바뀐다. 카드는 편집과 같이 제목 1마다 한 장, 켠 것은 기기마다(S.vcv).
   접기는 이 화면에서만: 접힌 제목 아래의 본문은 숨고 제목들은 남는다. 접힌 제목을 누르면 그 아래가 다시 펼쳐진다 */
const vSecEnd = (k) => chEnd(V.secs, k, V.src.length);
function vDeco() {
  if (!V) return; const c = $('vc'), hs = V.secs, fd = V.fd || (V.fd = new Set()), cv = !!S.vcv && hs.some(h => h.d === 1), st = cv ? [...new Set([0, ...hs.filter(h => h.d === 1).map(h => h.i)])] : [];
  const shut = n => hs.some((h, k) => fd.has(h.l.i) && h.i < n && vSecEnd(k) > n);
  V.items.forEach(x => { if (x.n === undefined) return; const h = x.h, hid = !h && shut(x.n), k = st.filter(a => a <= x.n).length - 1; x.e.hidden = hid; x.e.classList.toggle('vfh', !!h && fd.has(x.l.i)); x.e.classList.toggle('vk1', cv && st.includes(x.n)); x.e.dataset.k = k >= 0 ? k : ''; });
  c.classList.toggle('vcv', cv); gpState();
}
// 카드 바탕은 글 뒤에 한 장씩 깐다: 줄마다 바탕을 칠하면 모서리가 둥글지 않고 줄 사이가 빈다
function vCardBg() {
  if (!V) return; const c = $('vc'); c.querySelectorAll('.vcb').forEach(e => e.remove()); if (!c.classList.contains('vcv')) return; const g = {};
  V.items.forEach(x => { if (x.n === undefined || x.e.hidden || x.e.dataset.k === '') return; const k = x.e.dataset.k, a = x.e.offsetTop, z = a + x.e.offsetHeight; if (!g[k]) g[k] = [a, z]; else g[k][1] = z; });
  Object.values(g).forEach(([a, z]) => { const b = document.createElement('i'); b.className = 'vcb'; b.style.top = a - 10 + 'px'; b.style.height = z - a + 20 + 'px'; c.prepend(b); });
}
function vCardT() { const a = vAnchor(); S.vcv = S.vcv ? 0 : 1; vDeco(); V.items.forEach(x => { x.sig = ''; }); vLay(); vTo(a); save(); toast(S.vcv ? '챕터를 카드로 나눠 봐요' : '한 장으로 봐요'); }
function vFoldAll() { const a = vAnchor(); if (V.fd && V.fd.size) V.fd.clear(); else V.secs.forEach(h => V.fd.add(h.l.i)); vDeco(); vLay(); vTo(a); vScroll(); toast(V.fd.size ? '제목만 봐요' : '모두 펼쳤어요'); }
function vFoldOne(id) { const k = V.secs.findIndex(h => h.l.i === id); if (k < 0) return false; const h = V.secs[k], z = vSecEnd(k); V.secs.forEach(s => { if (s.i >= h.i && s.i < z) V.fd.delete(s.l.i); }); const x = V.items.find(x => x.l.i === id), y = x ? x.e.getBoundingClientRect().top - $('vs').getBoundingClientRect().top : 0; vDeco(); vLay(); if (x) $('vs').scrollTop = x.e.offsetTop - y; vScroll(); return true; }
// 뷰 모드의 레일: 노트 화면의 오른쪽 점과 같다. 지금 읽는 챕터의 점이 길어진다
function vGo(l) { const x = V && V.items.find(x => x.l.i === l), s = $('vs'); $('vol').hidden = true; if (x) s.scrollTo ? s.scrollTo({top:x.e.offsetTop - 18, behavior:calm() ? 'auto' : 'smooth'}) : 0; swEnd = Date.now(); }
function vRail() { const d = $('vdt'); if (!d || !V) return; const y = $('vs').scrollTop + 60; let on = ''; V.secs.forEach(h => { const x = V.items.find(x => x.l.i === h.l.i); if (x && x.e.offsetTop <= y) on = h.l.i; }); if (d._on === on) return; d._on = on; [...d.children].forEach(b => b.dataset.l && b.setAttribute('aria-current', b.dataset.l === on)); }
function vScroll() { const s = $('vs'); if (!V || !s) return; vRail(); const h = s.scrollHeight - s.clientHeight; $('vpr').style.transform = `scaleX(${h > 0 ? Math.min(1, s.scrollTop / h) : 0})`; vpNo(); vEdgeSt(); }
const vPage = d => { if (V.pm) { vpTurn(d); return; } const s = $('vs'); s.scrollTo ? s.scrollTo({top:s.scrollTop + d * s.clientHeight * .82, behavior:calm() ? 'auto' : 'smooth'}) : 0; };
// 맨 위 · 맨 아래 단추(HB 27-0102): 넘기기 모드는 첫 쪽 · 마지막 쪽으로, 위아래 모드는 글의 처음 · 끝으로. 이미 그 끝이면 단추가 옅게 사라진다. 자리만 옮기고 글은 건드리지 않는다
function vEnds() { const s = $('vs'), mx = Math.max(0, s.scrollHeight - s.clientHeight); if (V.pm && V.pages && V.pages.length) return [V.pages[0], V.pages[V.pages.length - 1]]; const base = s.getBoundingClientRect().top - s.scrollTop, end = $('vc').getBoundingClientRect().bottom - base; return [0, Math.max(0, Math.min(mx, Math.round(end - s.clientHeight + 24)))]; }
function vEdgeSt() { const s = $('vs'); if (!V || !s) return; const [a, z] = vEnds(), y = s.scrollTop, t = vw.querySelector('.vedt'), b = vw.querySelector('.vedb'); if (t) t.classList.toggle('off', y <= a + 2); if (b) b.classList.toggle('off', y >= z - 2); }
function vEdge(d) { if (!V) return; if (V.pt) V.pt(); const s = $('vs'), [a, z] = vEnds(), top = d < 0 ? a : z; if (Math.abs(s.scrollTop - top) < 2) return; $('vol').hidden = true; if (V.pm) { vpEnd({d, top, j:1, g:calm() ? null : vpGhost(top)}, 0, true); return; } if (s.scrollTo) s.scrollTo({top, behavior:calm() ? 'auto' : 'smooth'}); else s.scrollTop = top; }
// 원어나 장절을 톡: 글을 가리지 않게 아래 띠에 뜻만 보여 주고 저절로 닫힌다. 자리는 움직이지 않는다
function vWord(e) {
  const le = e.target.closest('.vl[data-l]'), st = $('vst'); if (!le) return; const x = V.items.find(x => x.e === le), rw = [...le.querySelectorAll('.rw')], hits = []; let full = '', map = []; rw.forEach(r => { const w = document.createTreeWalker(r, 4); let n; while ((n = w.nextNode())) { if (n.parentNode.className === 'mk') continue; for (let i = 0; i < n.data.length; i++) map.push([n, i]); full += n.data; } full += ' '; map.push(null); });
  const at = q => { const r = document.createRange(), a = map[q.s], z = map[q.e - 1]; if (!a || !z) return false; r.setStart(...a); r.setEnd(z[0], z[1] + 1); return [...(r.getClientRects ? r.getClientRects() : [])].some(b => e.clientX >= b.left - 8 && e.clientX <= b.right + 8 && e.clientY >= b.top - 6 && e.clientY <= b.bottom + 6); };
  const d = dicIn(full).find(at), r = !d && refsIn(full).find(at); let h = ''; if (d) h = `<b>${esc(d.n.tr)}</b>${esc(d.n.ko)}<small>${esc(d.n.or)} · ${esc((d.n.vs[0].ls.find(l => l.t.trim()) || {t:''}).t)}</small>`; else if (r && hasCh(r.b, r.c)) h = BT[r.b][r.c].slice(r.v - 1, r.z).map((t, i) => `<div><b>${r.v + i}</b>${esc(t)}</div>`).join(''); if (!h) return;
  st.innerHTML = `<div>${h}</div><button class="ib" data-v="x" aria-label="뜻 닫기">${I('x')}</button>`; st.hidden = false; clearTimeout(V.wt); V.wt = setTimeout(vHide, 9000);
}
// 목차: 필요한 만큼만 차지하는 카드. 눌러서 옮겨 가도 잠금은 그대로다
function vList() { const o = $('vol'); if (!o.hidden) { o.hidden = true; return; } const y = $('vs').scrollTop + 40; let on = ''; V.secs.forEach(h => { const x = V.items.find(x => x.l.i === h.l.i); if (x && x.e.offsetTop <= y) on = h.l.i; }); o.innerHTML = V.secs.map(({l, d}) => `<button data-v="j" data-l="${l.i}" class="d${d}" style="--c:${C(headC(l))}" aria-current="${l.i === on}"><i></i><span>${esc(l.t)}</span></button>`).join(''); o.hidden = false; an(o, [{opacity:0, transform:'translateY(-8px) scale(.97)'}, {opacity:1, transform:'none'}], 260); }
const vHide = () => { const s = $('vst'); if (s) s.hidden = true; };
function vClick(e) { if (gpw.contains(e.target)) return; if (V && (Date.now() - (V.px || 0) < 300 || V.lg)) { V.lg = 0; return; } if ($('vol').hidden && vCardClick(e)) return; const b = e.target.closest('[data-v]'); if (b) { const k = b.dataset.v; if (k === '+') vFs(V.fs * 1.1); else if (k === '-') vFs(V.fs / 1.1); else if (k === 'd') { V.dark = !V.dark; store.set('.vd', V.dark); vDark(); } else if (k === 'g') { vpSet(!V.pm); store.set('.vpg', V.pm); const z = $('vzl'); z.textContent = V.pm ? '옆으로 넘기기' : '위아래로 보기'; z.classList.add('on'); clearTimeout(V.zt); V.zt = setTimeout(() => z.classList.remove('on'), 900); } else if (k === 'et' || k === 'eb') vEdge(k === 'et' ? -1 : 1); else if (k === 'x') vHide(); else if (k === 'rl') rlkT(); else if (k === 'l') vList(); else if (k === 'p') { const a = vAnchor(), on = $('vc').classList.toggle('nopic'); b.setAttribute('aria-pressed', !on); if (V.pm) vpLayout(); vTo(a); } else if (k === 'j') { const x = V.items.find(x => x.l.i === b.dataset.l), s = $('vs'); $('vol').hidden = true; if (x) s.scrollTo ? s.scrollTo({top:x.e.offsetTop - 18, behavior:calm() ? 'auto' : 'smooth'}) : 0; } return; } if (!$('vol').hidden) { $('vol').hidden = true; return; } if (e.target.closest('#vs')) { const fh = e.target.closest('.vl.vfh[data-l]'); if (fh && vFoldOne(fh.dataset.l)) return; const f = e.target.closest('.vximg'); if (f) { const x = V.items.find(x => x.e === f); if (x && !lkIs(x.l)) bigPic(vw, x.l); return; } if (V.pm && vpTap(e)) return; if (!$('vst').hidden) vHide(); vWord(e); } }
function vKey(e) {
  if (gpw.contains(e.target)) return;
  if (/^(Enter| )$/.test(e.key) && e.target.closest && e.target.closest('.pcd button,.pcd .yts')) return;
  const c = e.metaKey || e.ctrlKey, k = e.key; if (k === '+' || k === '=' || e.code === 'Equal' && (c || e.altKey)) { e.preventDefault(); vFs(V.fs * 1.1); } else if (k === '-' || e.code === 'Minus' && (c || e.altKey)) { e.preventDefault(); vFs(V.fs / 1.1); } else if (c && k === '0') { e.preventDefault(); vFs(vDef()); } else if (c) return;
  else if (k === ' ' && e.target.id === 'vun') return; else if ([' ', 'PageDown', 'ArrowRight'].includes(k)) { e.preventDefault(); vPage(e.shiftKey ? -1 : 1); } else if (['PageUp', 'ArrowLeft'].includes(k)) { e.preventDefault(); vPage(-1); } else if (k === 'Home' || k === 'End') { e.preventDefault(); vEdge(k === 'Home' ? -1 : 1); } else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); if (V.pm) vPage(k === 'ArrowDown' ? 1 : -1); else $('vs').scrollTop += (k === 'ArrowDown' ? 1 : -1) * V.fs * 1.6; } else if (k === 'Escape' || k === 'l') { e.preventDefault(); if (k === 'l' || !$('vol').hidden) vList(); else toast('오른쪽 위 단추를 꾹 누르면 풀려요'); } else if (k !== 'Tab') e.preventDefault();
}
// 잠금 풀기: 0.7초 누르고 있어야 풀린다. 스치거나 톡 눌러서는 안 풀린다
// 잠금이 풀려 단추가 사라진 뒤 손을 떼면 뒤의 점 셋에 클릭이 닿을 수 있다.
let unlockPointer = null, unlockClick = false;
window.addEventListener('click', e => {
  if (!unlockClick || S.view || !e.detail) return;
  unlockClick = false;
  e.preventDefault(); e.stopImmediatePropagation();
}, true);
window.addEventListener('pointerdown', () => { unlockClick = false; unlockPointer = null; }, true);
window.addEventListener('pointerup', e => {
  if (!S.view && unlockPointer === e.pointerId) { unlockPointer = null; swEnd = Date.now(); }
}, true);
// 누르면 단추가 제 크기만큼 왼쪽으로 길어지며 자물쇠가 손가락 밖으로 미끄러지고(0.15초), 그 자물쇠를 둘러 회색 파이가 남은 시간만큼 찬다
const VUN = [150, 700]; let vunR = 0; const vunPie = p => { const b = $('vun'); if (b) b.style.setProperty('--p', p.toFixed(3)); };
{ let t = 0, dn = 0; const end = ok => { clearTimeout(t); t = 0; cancelAnimationFrame(vunR); vunPie(0); const b = $('vun'); if (b) b.classList.remove('dn'); if (dn && !ok && V) toast('꾹 누르고 있으면 풀려요'); dn = 0; }, go = () => { dn = 1; $('vun').classList.add('dn'); const t0 = Date.now(), tick = () => { if (!dn) return; vunPie(Math.max(0, Math.min(1, (Date.now() - t0 - VUN[0]) / (VUN[1] - VUN[0])))); vunR = requestAnimationFrame(tick); }; cancelAnimationFrame(vunR); tick(); clearTimeout(t); t = setTimeout(() => { dn = 0; end(true); unlockClick = true; swEnd = Date.now(); closeView(); }, VUN[1]); };
  vw.addEventListener('pointerdown', e => { if (e.target.closest('#vun')) { unlockPointer = e.pointerId; go(); } const z = e.target.closest('#vz'); if (z) { V.dz = z; try { z.setPointerCapture(e.pointerId); } catch (_) {} vz(e); } }); const vz = e => { const r = V.dz.getBoundingClientRect(), p = Math.max(0, Math.min(1, (e.clientX - r.left) / (r.width || 1))); vFs(FMIN * (FMAX / FMIN) ** p); };
  vw.addEventListener('pointermove', e => { if (V && V.dz) vz(e); }); ['pointerup', 'pointercancel'].forEach(k => vw.addEventListener(k, () => { if (V) V.dz = null; if (dn) end(false); })); vw.addEventListener('pointerleave', () => { if (dn) end(false); });
  vw.addEventListener('keydown', e => { if (e.target.id === 'vun' && (e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); go(); } }); vw.addEventListener('keyup', () => { if (dn) end(false); });
}
// 두 손가락 벌리기 · 맥 트랙패드 벌리기
{ let p = null, raf = 0; const D = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), set = (f, y) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => V && vFs(f, y)); }, Y = y => y - $('vs').getBoundingClientRect().top;
  vw.addEventListener('touchstart', e => { if (e.touches.length === 2) { e.preventDefault(); p = {d:D(e) || 1, f:V.fs, y:Y((e.touches[0].clientY + e.touches[1].clientY) / 2)}; } }, {passive:false}); vw.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); if (p && e.touches.length === 2) { set(p.f * D(e) / p.d, p.y); p.m = 1; } }, {passive:false}); vw.addEventListener('touchend', e => { if (e.touches.length < 2 && p) { if (p.m) e.preventDefault(); p = null; } });
  vw.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); set(V.fs * Math.exp(-e.deltaY * .01), Y(e.clientY)); }, {passive:false}); let g0 = 0; ['gesturestart', 'gesturechange', 'gestureend'].forEach(k => document.addEventListener(k, e => { if (!S.view) { ezGest(k, e); return; } e.preventDefault(); if (p) return; if (k === 'gesturestart') g0 = V.fs; else if (k === 'gesturechange' && g0) set(g0 * e.scale, Y(e.clientY)); else g0 = 0; }, {passive:false}));
}
// 편집 모드 벌리기: 뷰 모드와 같은 손짓(두 손가락 · 트랙패드 · ctrl+휠). 글은 그대로이고 이 기기의 보기 배율(--edit-zoom)만 바뀐다. 떠 있는 배율을 누르면 100%
const EZM = [.5, 3], EZQ = {z:1, p:null, g:0, raf:0, t:0};
function ezAnchor(y) { let e = null; for (const c of ed.children) { const r = c.getBoundingClientRect(); if (!r.height) continue; if (r.top <= y) e = c; else break; } e = e || ed.firstElementChild; if (!e) return null; const r = e.getBoundingClientRect(); return {e, y, f:(y - r.top) / (r.height || 1)}; }
function ezSay(z, done) { let b = $('ezl'); if (!b) { b = document.createElement('button'); b.id = 'ezl'; b.className = 'ezl'; b.type = 'button'; b.setAttribute('aria-label', '보기 배율, 누르면 100%'); b.addEventListener('mousedown', e => e.preventDefault()); b.addEventListener('click', e => { e.stopPropagation(); ezSet(1); ezSay(1, 1); }); pane.appendChild(b); } b.textContent = Math.round(z * 100) + '%'; b.classList.add('on'); clearTimeout(EZQ.t); EZQ.t = setTimeout(() => b.classList.remove('on'), done ? 700 : 2400); }
function ezSet(z, y) { z = Math.max(EZM[0], Math.min(EZM[1], z)); if (Math.abs(z - EZQ.z) < .002) return false; const a = y === undefined ? null : ezAnchor(y); EZQ.z = z; if (z === 1) ed.style.removeProperty('--edit-zoom'); else ed.style.setProperty('--edit-zoom', z.toFixed(3)); if (a) { const r = a.e.getBoundingClientRect(); main.scrollTop += r.top + a.f * (r.height || 1) - a.y; } store.set('.ez', Math.round(z * 1000) / 1000); return true; }
const ezGo = (z, y) => { cancelAnimationFrame(EZQ.raf); EZQ.raf = requestAnimationFrame(() => { if (!S.view && ezSet(z, y)) ezSay(EZQ.z); }); };
function ezGest(k, e) { if (e.cancelable) e.preventDefault(); if (EZQ.p || !main.contains(e.target)) return; if (k === 'gesturestart') EZQ.g = EZQ.z; else if (k === 'gesturechange' && EZQ.g) ezGo(EZQ.g * e.scale, e.clientY); else EZQ.g = 0; }
{ const v = +store.get('.ez'); if (v >= EZM[0] && v <= EZM[1] && v !== 1) { EZQ.z = v; ed.style.setProperty('--edit-zoom', v.toFixed(3)); } }
{ const D = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) || 1;
  main.addEventListener('touchstart', e => { if (S.view || e.touches.length !== 2) return; if (e.cancelable) e.preventDefault(); EZQ.p = {d:D(e), z:EZQ.z}; }, {passive:false});
  main.addEventListener('touchmove', e => { if (!EZQ.p || e.touches.length !== 2) return; if (e.cancelable) e.preventDefault(); ezGo(EZQ.p.z * D(e) / EZQ.p.d, (e.touches[0].clientY + e.touches[1].clientY) / 2); EZQ.p.m = 1; }, {passive:false});
  ['touchend', 'touchcancel'].forEach(k => main.addEventListener(k, e => { if (EZQ.p && e.touches.length < 2) { if (EZQ.p.m) { swEnd = Date.now(); if (e.cancelable) e.preventDefault(); } EZQ.p = null; } }));
  main.addEventListener('wheel', e => { if (!e.ctrlKey || S.view) return; e.preventDefault(); ezGo(EZQ.z * Math.exp(-e.deltaY * .01), e.clientY); }, {passive:false});
}
// 마지막 문: 뷰 모드에서는 무엇도 글 쓰는 상태가 되지 못한다
document.addEventListener('focusin', e => { if (S.view && !vw.contains(e.target)) e.target.blur && e.target.blur(); }); ['selectstart', 'dblclick', 'dragstart', 'beforeinput'].forEach(k => document.addEventListener(k, e => { if (S.view) { e.preventDefault(); e.stopImmediatePropagation(); } }, true));

/* ---------- 시작 ---------- */
theme(); render(); aiBar(''); lk = layoutKey(); lastHeight = app.clientHeight; if (document.fonts) document.fonts.ready.then(() => document.querySelectorAll('#doc textarea').forEach(growT));
