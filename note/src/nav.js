/* ---------- 키보드로 목록 다니기 ----------
   ⌥E 목록으로: ↑ ↓ 고르기, Enter 열기, → 노트북 펴기, ← 나오기, Tab 은 최근 · 노트북 · 예배, Esc 는 쓰던 자리로
   ⌥N 노트북 찾아 열기(초성도), ⌃1 ~ 9 는 번호를 정해 둔 노트북. 단축키는 안내 표에서 바꿀 수 있다: S.km = {처음 글쇠: 바꾼 글쇠} */
let LN = null; const lnRows = () => [...document.querySelectorAll('#lbody .row, #lbody .nbadd button, #lbody .arcb, #lbody .fhit')], lnKey = e => e.dataset.l ? 'h' + e.dataset.id + e.dataset.v + e.dataset.l : e.dataset.id ? 'n' + e.dataset.id : e.dataset.nb ? 'b' + e.dataset.nb : e.dataset.act + (e.dataset.d || '') + (e.dataset.k || '');
function lnDraw(see) { const r = lnRows(); r.forEach(e => e.classList.remove('kb')); if (!LN) return; if (!r.length) return; let i = r.findIndex(e => lnKey(e) === LN.k); if (i < 0) i = Math.max(0, Math.min(r.length - 1, LN.i || 0)); LN.i = i; LN.k = lnKey(r[i]); r[i].classList.add('kb'); if (see !== false && r[i].scrollIntoView) r[i].scrollIntoView({block:'nearest'}); $('lbody').setAttribute('aria-activedescendant', ''); say0(r[i].getAttribute('aria-label') || r[i].textContent); }
const say0 = t => { let e = $('ksay'); if (!e) { e = document.createElement('div'); e.id = 'ksay'; e.className = 'sr'; e.setAttribute('aria-live', 'polite'); app.appendChild(e); } e.textContent = t; };
function lnOn(k) { const back = LN ? LN.back : S.edit ? {id:S.id, v:S.v, s:sel()} : null; if (S.sheet) closeSheet(); if (S.edit) endEdit(); if (lay() === 'one') { S.scr = 'list'; fit(); } else if (!S.side) { S.side = true; fit(); } if (!$('lbody')) renderSide(); LN = {i:0, k:k || 'n' + S.id, back}; const b = $('lbody'); b.tabIndex = -1; b.focus({preventScroll:true}); lnDraw(); }
function lnOff(go) { if (!LN) return; const b = LN.back; LN = null; lnDraw(); if (!go) return; if (lay() === 'one') { S.scr = 'note'; fit(); } if (b && b.id === S.id && b.v === S.v) startEdit(undefined, undefined, b.s.a); else $('lbody').blur(); }
function lnGo(d) { const r = lnRows(); if (!r.length) return; LN.i = Math.max(0, Math.min(r.length - 1, LN.i + d)); LN.k = lnKey(r[LN.i]); lnDraw(); }
function lnPress(e) {
  if (lnTree(e)) return true;   // 폴더: tree.js
  if (!LN || S.sheet || S.view || $('menuWrap').firstChild || e.altKey || e.metaKey || e.ctrlKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName || '') || S.edit) return false; const k = e.key, r = lnRows()[LN.i];
  if (k === 'ArrowDown' || k === 'ArrowUp') lnGo(k === 'ArrowDown' ? 1 : -1); else if (k === 'Home' || k === 'End') lnGo(k === 'End' ? 1e4 : -1e4); else if (k === 'PageDown' || k === 'PageUp') lnGo(k === 'PageDown' ? 8 : -8); else if (k === 'Escape') lnOff(true);
  else if (k === 'Enter' || k === ' ' || k === 'ArrowRight') { if (!r) return true; if (r.dataset.nb && r.dataset.act === 'nbOpen') { const from = r.dataset.nb; S.nb = from; drawList(); $('lbody').scrollTop = 0; lIn(1); save(); LN.k = ''; LN.i = 0; lnDraw(); } else if (k !== 'ArrowRight') { const nx = !!r.dataset.id; r.click(); if (nx) { LN = null; lnDraw(); if (k === 'Enter') { const l = L(); startEdit(undefined, undefined, [l.length - 1, l[l.length - 1].t.length]); main.scrollTop = 0; } } else lnDraw(); } }
  else if (k === 'ArrowLeft') { const b = getNb(); if (b) { S.nb = null; drawList(); lIn(-1); save(); LN.k = 'b' + b.id; lnDraw(); } } else if (k === 'Tab') { const T = ['note', 'nb', 'day', 'tag'], n = (T.indexOf(S.tab) + (e.shiftKey ? 3 : 1)) % 4; document.querySelector(`#side [data-act="tab"][data-v="${T[n]}"]`).click(); LN.k = ''; LN.i = 0; lnDraw(); } else if (k === 'Backspace') { $('q').focus(); } else if (k === '/') { $('q').focus(); $('q').select(); } else return false; e.preventDefault(); return true;
}
document.addEventListener('keydown', e => { if (lnPress(e)) e.stopImmediatePropagation(); }, true);
document.addEventListener('pointerdown', () => { if (LN) { LN = null; lnDraw(false); } });
document.addEventListener('keydown', e => { if (e.target.id === 'q' && (e.key === 'ArrowDown' || e.key === 'Enter') && !e.isComposing) { e.preventDefault(); lnOn(' '); LN.i = 0; LN.k = ''; lnDraw(); } });
/* 노트북 찾아 열기 */
const nbGo = id => { const b = S.nbs.find(x => x.id === id); if (!b) return; if (S.sheet) closeSheet(); S.q = ''; S.tab = 'nb'; S.nb = id; opUp(b); if (isArc(b)) S.arc = true; if (S.edit) { const s = sel(), k = {id:S.id, v:S.v, s}; endEdit(); LN = {back:k}; } renderSide(); lnOn(' '); LN.i = 0; LN.k = ''; lnDraw(); lIn(1); save(); };
const nbHits = q => { const f = finder(q || ''); return [...nbTree().map(x => x[0]), ...S.nbs.filter(b => isArc(b))].filter(b => !(q || '').trim() || f && f(b.n)); };
const nbfList = o => { const l = nbHits(o.q); o.i = Math.max(0, Math.min(l.length - 1, o.i || 0)); return l.map((b, i) => `<button class="lkh${i === o.i ? ' on' : ''}" data-act="nbJump" data-v="${b.id}">${nbG(b)}<span><b>${esc(b.n)}</b><small>${[pathOf(b), `노트 ${nbIn(b).length}개`, isArc(b) && '넣어 둔 것'].filter(Boolean).map(esc).join(' · ')}</small></span>${b.no ? `<kbd class="kno">⌃${b.no}</kbd>` : ''}</button>`).join('') || '<div class="lbl">이런 이름의 노트북이 없어요</div>'; };
SH.nbf = o => ['폴더와 노트북 열기', `<input class="fld" id="nbq" placeholder="폴더나 노트북 이름, 초성" value="${esc(o.q || '')}" autocomplete="off" enterkeyhint="go" aria-label="노트북 이름"><div id="nbr" style="margin-top:8px">${nbfList(o)}</div>`];
function nbFind() { if (S.edit) S.last = sel(); sheet({k:'nbf', q:'', i:0}); const f = $('nbq'); if (f) f.focus(); }
Object.assign(ACT, { nbJump(e) { nbGo(e.dataset.v); }, nbf() { nbFind(); } });
// 어떤 자판에서는 ⌥N ⌥E 가 ˜ ´ 를 먼저 띄운다: 새어 들어온 부호는 걷는다
document.addEventListener('input', e => { if (e.target.id === 'nbq') { const v = e.target.value.replace(/[˜´¨ˆ`]/g, ''); if (v !== e.target.value) e.target.value = v; S.sheet.q = v; S.sheet.i = 0; $('nbr').innerHTML = nbfList(S.sheet); } });
document.addEventListener('keydown', e => { if (e.target.id !== 'nbq' || e.isComposing) return; const l = nbHits(S.sheet.q); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); S.sheet.i = Math.max(0, Math.min(l.length - 1, (S.sheet.i || 0) + (e.key === 'ArrowDown' ? 1 : -1))); $('nbr').innerHTML = nbfList(S.sheet); const on = $('nbr').querySelector('.on'); on && on.scrollIntoView && on.scrollIntoView({block:'nearest'}); } else if (e.key === 'Enter') { e.preventDefault(); if (l[S.sheet.i || 0]) nbGo(l[S.sheet.i || 0].id); } });
const nbNo = (b, r) => menu([...Array.from({length:9}, (_, i) => { const o = S.nbs.find(x => x.no === i + 1); return [b.no === i + 1 ? 'check' : '<i class="i"></i>', `⌃${i + 1}${o && o !== b ? `  지금은 ${o.n}` : ''}`, () => { if (o) delete o.no; if (o !== b) b.no = i + 1; drawList(); save(); toast(b.no ? `⌃${b.no} 을 누르면\n‘${b.n}’이 열려요` : '번호를 뺐어요'); }]; })], r);
/* 단축키 바꾸기 */
S.km = S.km || {}; const KN = {ArrowUp:'↑', ArrowDown:'↓', ArrowLeft:'←', ArrowRight:'→', Equal:'=', Minus:'-', Period:'.', Comma:',', Slash:'/', Semicolon:';', Quote:"'", BracketLeft:'[', BracketRight:']', Backslash:'\\', Backquote:'₩', Space:'빈칸', Enter:'Enter'};
const kId = k => k[0] + (k[2] ? '+s' : ''), kStr = c => { const [m, code] = c.split('|'); return (m.includes('c') ? '⌃' : '') + (m.includes('a') ? '⌥' : '') + (m.includes('s') ? '⇧' : '') + (m.includes('m') ? '⌘' : '') + (KN[code] || code.replace(/^(Key|Digit)/, '')); }, kEv = e => (e.ctrlKey ? 'c' : '') + (e.altKey ? 'a' : '') + (e.shiftKey ? 's' : '') + (e.metaKey ? 'm' : '') + '|' + e.code, kDef = k => k[6] || 'a' + (k[2] ? 's' : '') + '|' + k[0], kNow = k => S.km[kId(k)] || kDef(k), kCan = k => k[4] && !/[ ~]/.test(k[4]);
const keyOf = e => { const c = kEv(e); return KEYS.find(k => kNow(k) === c || k[6] && !S.km[kId(k)] && k[6].replace('sm|', 'cs|') === c); }, kLab = k => kCan(k) && S.km[kId(k)] ? kStr(S.km[kId(k)]) : k[4];
const FIX = {'m|KeyK':'링크', 'sm|Period':'글자 크게', 'sm|Comma':'글자 작게', 'sm|KeyL':'왼쪽 정렬', 'sm|KeyE':'가운데 정렬', 'sm|KeyR':'오른쪽 정렬', 'm|KeyB':'굵게', 'm|KeyI':'기울임', 'm|KeyU':'밑줄', 'sm|KeyX':'취소선', 'm|KeyZ':'되돌리기', 'sm|KeyZ':'다시 하기'}, TAKEN = /^(m|c)\|Key[CVXAWTNQRLPFSHM]$|^m\|(Digit\d|Comma|Space)$/;
function keySet(e) {
  const o = S.sheet; if (!o || o.k !== 'guide' || !o.cap) return false; e.preventDefault(); e.stopImmediatePropagation(); if (/^(Alt|Shift|Control|Meta)/.test(e.code)) return true; if (e.key === 'Escape') { o.cap = ''; drawSheet(); return true; } const c = kEv(e), k = KEYS.find(x => kId(x) === o.cap); if (!/[acm]/.test(c.split('|')[0])) { toast('⌥ ⌃ ⌘ 가운데 하나를\n함께 눌러 주세요'); return true; }
  const w = KEYS.find(x => x !== k && kNow(x) === c), nm = w ? w[5] || KEYS.find(x => x[5] && x[0].slice(0, 5) === w[0].slice(0, 5) && x[2] === w[2])?.[5] || '다른 일' : FIX[c] || (/^c\|Digit[1-9]$/.test(c) ? '번호 노트북' : ''); if (nm) { toast(`${kStr(c)} 는 이미\n‘${nm}’에 쓰고 있어요`); return true; } if (TAKEN.test(c)) { toast(`${kStr(c)} 는 브라우저나 맥이 쓰는 키예요\n다른 키를 눌러 주세요`); return true; }
  if (c === kDef(k)) delete S.km[o.cap]; else S.km[o.cap] = c; o.cap = ''; drawSheet(); save(); toast(`‘${k[5]}’을\n${kStr(c)} 로 바꿨어요`); return true;
}
document.addEventListener('keydown', e => { keySet(e); }, true);
// 하는 일의 종류로 나눈 표. 여기에 없는 단축키는 맨 끝의 '그 밖에'로 모인다
const KCAT = [
  ['글자', 'Digit1 Backquote KeyH+s Digit0 Equal KeyJ KeyG KeyS', [['⌘B', '굵게'], ['⌘I', '기울임'], ['⌘U', '밑줄'], ['⌘⇧X', '취소선'], ['⌘⇧&gt; · ⌘⇧&lt;', '글자 크게, 작게. 커서만 있으면 그 낱말'], ['⌘K', '링크 넣고 고치기. 주소나 다른 노트'], ['⌘ 누른 채 링크', '바로 열기']]],
  ['줄과 문단', 'KeyB BracketRight KeyZ ArrowUp Period KeyM KeyR KeyC', [['⌥⌘0 ~ 5', '본문, 제목 1 ~ 5'], ['⌘⇧L · E · R', '왼쪽, 가운데, 오른쪽 정렬'], ['Tab · ⇧Tab', '들여쓰기, 내어쓰기']]],
  ['되돌리기와 복사', 'KeyC+s', [['⌘Z · ⇧⌘Z', '되돌리기, 다시 하기'], ['⌘C · ⌘X · ⌘V', '글과 고른 이미지 복사, 잘라내기, 붙여넣기']]],
  ['번호와 보낼 글', 'KeyR+s Enter KeyX KeyS+s KeyI', []],
  ['넣기', 'KeyV KeyB+s KeyP+s KeyA+s KeyY+s KeyD', []],
  ['노트 찾고 열기', 'KeyH KeyA KeyN+s KeyE KeyN ArrowUp+s KeyF KeyF+s KeyT KeyT+s', [['⌃1 ~ 9', '번호를 정해 둔 노트북. 번호는 노트북 메뉴에서']]],
  ['보기와 창', 'KeyP KeyO KeyK Minus+s KeyL KeyL+s KeyW KeyW+s BracketLeft+s Digit1+s Semicolon Slash', []],
  ['옆에 여는 것', 'KeyM+s KeyD+s KeyQ KeyQ+s KeyG+s KeyY KeyU KeyU+s', []]
];
const keyR = (d, k, c = '') => `<div${c}><${/<input/.test(d) ? 'div' : 'span'}>${d}</${/<input/.test(d) ? 'div' : 'span'}><b>${k}</b></div>`;
const keyCats = o => { const used = new Set(), sec = (h, ks, fx, ex = '') => ks.length || fx.length || ex ? `<div class="gsh">${h}</div><div class="gst k">${fx.map(([a, b]) => keyR(b, `<kbd>${a}</kbd>`)).join('')}${keyRows(o, ks)}${ex}</div>` : ''; const r = KCAT.map(([h, ids, fx]) => { const ks = ids.split(' ').map(x => KEYS.find(k => k[4] && kId(k) === x)).filter(Boolean); ks.forEach(k => used.add(k)); return sec(h, ks, fx) + (h === '글자' ? sec('글자 크기 프리셋', [], [], zpRows(o).map(([k, d]) => keyR(d, k)).join('')) : ''); }).join(''); return r + sec('그 밖에', KEYS.filter(k => k[4] && !k[6] && !used.has(k)), []); };
const keyRows = (o, l = KEYS) => l.filter(k => k[4]).map(k => keyR(k[5], keyBtn(o, k))).join('');
Object.assign(ACT, { keyCh(e) { const o = S.sheet; o.cap = o.cap === e.dataset.v ? '' : e.dataset.v; drawSheet(); }, keyRe() { S.km = {}; S.zp = ZP0.slice(); S.sheet.cap = ''; drawSheet(); save(); toast('단축키를 처음대로 돌렸어요'); } });
document.addEventListener('keydown', e => { if (S.view || !e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || !/^Digit[1-9]$/.test(e.code)) return; const b = S.nbs.find(x => x.no === +e.code[5]); if (!b) return; e.preventDefault(); if (comp) setTimeout(() => nbGo(b.id), 30); else nbGo(b.id); });
