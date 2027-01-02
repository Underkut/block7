/* ---------- 이미지: 복사 · 잘라내기 · 붙여넣기 ----------
   이미지를 누르면 고른 것(S.im)이 된다. ⌘C ⌘X ⌘V 와 따라붙는 도구가 같은 일을 한다.
   밖으로는 자르고 돌리고 밝힌 모습 그대로의 그림이 나가고, 이 앱 안에 다시 붙이면 크기와 다듬기 설정까지 그대로 돌아온다 */
let clipI = null, p2k = '', p2w = '';
function imCv(l, source, pic) {
  try {
    const g = l.g, p = pic || PIC[g.p], D = p && p.st ? dwCv(p.st, 2) : null, e = lineEl(l.i), im = D || source || e && e.querySelector('.pi img'); if (!p || !im || !D && (!im.complete || !im.naturalWidth)) return null; const [W, H] = pic ? (g.rt % 2 ? [pic.h,pic.w] : [pic.w,pic.h]) : pAsp(g), [x, y, w, h] = g.cr, k = D ? D.width / p.w : 1; if (D && !g.rt && w === 1 && h === 1 && g.br === 100 && g.ct === 100) return D; const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * w * k)); c.height = Math.max(1, Math.round(H * h * k)); const q = c.getContext('2d'); if (!q) return null; q.scale(k, k);
    q.translate(W / 2 - W * x, H / 2 - H * y); q.rotate(g.rt * Math.PI / 2); if (g.br !== 100 || g.ct !== 100) q.filter = `brightness(${g.br}%) contrast(${g.ct}%)`; q.drawImage(im, -p.w / 2, -p.h / 2, p.w, p.h); return c;
  } catch (_) { return null; }
}
const imHtml = (l, c) => { let u = ''; try { u = c ? c.toDataURL('image/jpeg', .9) : ''; } catch (_) {} return toHtml([l]).replace(/<div>\[그림[^\]]*\]<\/div>/, u ? `<img src="${u}" alt="${esc(l.g.cap || '')}">` : '$&'); };
function picCopy(kill) {
  const l = imL(); if (!l) return false; const c = l.x === 'ai' ? null : imCv(l), h = imHtml(l, c); clipI = {x:l.x, g:JSON.parse(JSON.stringify(l.g)), w:c ? c.width : 0, h:c ? c.height : 0}; clipM = {p:toPlain([l]), ls:[{...l}]};
  const f = e => { e.stopImmediatePropagation(); if (!c) e.clipboardData.setData('text/plain', toPlain([l])); e.clipboardData.setData('text/html', h); e.preventDefault(); }; document.addEventListener('copy', f, true); try { document.execCommand('copy'); } catch (_) {} document.removeEventListener('copy', f, true);
  if (c && navigator.clipboard && navigator.clipboard.write && window.ClipboardItem) try { navigator.clipboard.write([new ClipboardItem({'image/png':new Promise(r => c.toBlob(r, 'image/png')), 'text/html':new Blob([h], {type:'text/html'})})]).catch(() => {}); } catch (_) {}
  const wd = l.x === 'ai' ? cdNm(l.g) : '이미지', jo = /[상일]$/.test(wd) ? '을' : '를'; if (kill) { picOut(); toast(wd + jo + ' 잘라냈어요', ['되돌리기', () => undo()]); } else toast(wd + jo + ' 복사했어요'); return true;
}
// 고른 이미지를 뺀다. 나란히 있던 짝은 혼자가 된다
function picOut() { const id = S.im, ls = L(), k = ls.findIndex(l => l.i === id); if (k < 0) return; const m = mateOf(ls, k); push(); const o = cl(ls); if (m >= 0) o[m] = {...o[m], g:{...o[m].g, al:'c', w:'a'}}; o.splice(k, 1); vr().ls = o.length ? o : [ln('')]; imX(); patch(); after(); }
const picSame = async f => { if (!clipI || !clipI.w) return false; try { const b = await createImageBitmap(f); return b.width === clipI.w && b.height === clipI.h; } catch (_) { return false; } };
const putClip = i => putPics(clipI.x === 'ai' ? [ln('', '', {x:'ai', g:{...JSON.parse(JSON.stringify(clipI.g)), al:clipI.g.al === '2' ? 'c' : clipI.g.al}})] : [picLn(clipI.g.p, {...JSON.parse(JSON.stringify(clipI.g)), al:clipI.g.al === '2' ? 'c' : clipI.g.al})], i, true);
const imAtI = () => { const k = L().findIndex(l => l.i === S.im); return k >= 0 ? k : undefined; };
// 붙여넣기에 그림이 들어 있을 때. 우리 앱에서 복사한 것이면 설정째로, 밖에서 온 것이면 새 그림으로
function imPaste(d, i) { const fs = d ? [...(d.files || [])].filter(f => /^image\//.test(f.type)) : []; if (!fs.length || d.getData('text/plain').trim() || /data-note="/.test(d.getData('text/html'))) return false; if (S.edit && i === undefined) S.last = sel(); if (fs.length === 1 && clipI) picSame(fs[0]).then(y => y ? putClip(i) : addPics(fs, i)); else addPics(fs, i); return true; }
function lsAfter(ls, i) { ls = ls.map(l => ({...l, i:newId()})); push(); const o = cl(L()); o.splice(i + 1, 0, ...ls); if (atom(o[o.length - 1])) o.push(ln('')); vr().ls = o; patch(); after(); const p = ls.find(isPic); if (p) { S.im = p.i; deco(); picBar(); } }
document.addEventListener('paste', e => { if (e.defaultPrevented || !S.im || S.edit || S.sheet || S.view || /^(INPUT|TEXTAREA)$/.test(e.target.tagName || '')) return; const i = imAtI(), d = e.clipboardData; if (i === undefined || !d) return; if (imPaste(d, i)) { e.preventDefault(); return; } const h = d.getData('text/html'); if (/data-note="/.test(h)) { e.preventDefault(); lsAfter(tidyPaste('', h).ls, i); } });
Object.assign(ACT, {
  picCp() { picCopy(); }, picCt() { picCopy(true); },
  async picPs() {
    const i = imAtI(); let h = '', f = null; try { for (const it of await navigator.clipboard.read()) { const t = it.types.find(x => /^image\//.test(x)); if (t && !f) f = await it.getType(t); if (it.types.includes('text/html') && !h) h = await (await it.getType('text/html')).text(); } } catch (_) { if (clipI) putClip(i); else toast('먼저 이미지를 복사해 주세요'); return; }
    if (/data-note="/.test(h)) lsAfter(tidyPaste('', h).ls, i); else if (f) { if (await picSame(f)) putClip(i); else addPics([f], i); } else if (clipI) putClip(i); else toast('붙여 넣을 이미지가 없어요');
  }
});
document.addEventListener('keydown', e => {
  if (!S.im || S.sheet || S.view || $('menuWrap').firstChild || /^(INPUT|TEXTAREA)$/.test(e.target.tagName || '')) return; const c = (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey, s = window.getSelection(), has = s && !s.isCollapsed && ed.contains(s.anchorNode);
  if (c && /^Key[CX]$/.test(e.code) && !has) { e.preventDefault(); e.stopImmediatePropagation(); picCopy(e.code === 'KeyX'); } else if (S.edit && !e.metaKey && !e.ctrlKey && !e.altKey) { if (/^(Backspace|Delete)$/.test(e.key) && !has) { e.preventDefault(); e.stopImmediatePropagation(); ACT.picDel(); } else if (!/^(Escape|Shift|Alt|Control|Meta|CapsLock)$/.test(e.key)) imX(); }
}, true);
/* ---------- 나란히 ----------
   어디에 있는 이미지든 짝이 될 수 있다: 옆에 붙어 있으면 바로, 떨어져 있으면 그 옆으로 옮겨 온다. 끌어서 다른 이미지의 왼쪽이나 오른쪽에 놓아도 같다 */
function pairUp(a, b, side) {
  if (a === b) return; push(); const o = cl(L()), at = id => o.findIndex(l => l.i === id), one = k => { if (k >= 0) o[k] = {...o[k], g:{...o[k].g, al:'c', w:'a'}}; }; one(mateOf(o, at(a))); { const m = mateOf(o, at(b)); if (m >= 0 && o[m].i !== a) one(m); } const A = imAl(o[at(b)].g), was = at(a) > at(b); one(at(a)); one(at(b)); [a, b].forEach(i => { const k = at(i); o[k] = {...o[k], g:unLay(o[k].g)}; });
  const [x] = o.splice(at(a), 1), k = at(b); o.splice((side ? side === 'r' : was) ? k + 1 : k, 0, x); [at(a), at(b)].forEach(i => { o[i] = {...o[i], lv:o[at(b)].lv, g:{...o[i].g, al:'2', w:'a', pa:A}}; }); vr().ls = o; S.im = a; patch(); after(); picBar(); toast('나란히 놓았어요', ['되돌리기', () => undo()]);
}
const p2X = () => { p2k = ''; [...ed.children].forEach(e => { if (e.dataset.cand) delete e.dataset.cand; }); };
function p2Go(id) { const k = p2k; p2X(); if (id && id !== k) pairUp(k, id); else picBar(); }
Object.assign(ACT, {
  pic2() {
    const ls = L(), k = ls.findIndex(l => l.i === S.im), m = near2(), id = S.im; if (k < 0) return; if (mateOf(ls, k) >= 0) { setG({al:'c', w:'a'}); return; } if (m >= 0) { pairUp(id, ls[m].i); return; }
    const o = ls.filter(l => isPic(l) && l.i !== id); if (!o.length) { toast('옆에 놓을 이미지가 하나 더 있어야 해요', ['이미지 넣기', () => { p2w = id; S.last = {a:[k, 0], z:[k, 0]}; picPick(); }]); return; } if (o.length === 1) { pairUp(id, o[0].i); return; }
    p2k = id; [...ed.children].forEach(e => { if (o.some(l => l.i === e.dataset.i)) e.dataset.cand = 1; }); picBar();
  }, p2No() { p2X(); picBar(); }
});
// 끌고 있는 자리에 다른 이미지가 있으면 그 왼쪽 · 오른쪽, 없으면 줄과 줄 사이
function ipHit(x, y, id) {
  for (const e of ed.children) { if (!e.classList.contains('ximg') || /\bly[bkf]\b/.test(e.className) || e.dataset.i === id || e.classList.contains('fd')) continue; const r = (e.querySelector('.pcd') || e.querySelector('.ph') || e).getBoundingClientRect(); if (y >= r.top - 4 && y <= r.bottom + 4 && x >= r.left - 46 && x <= r.right + 46) return {id:e.dataset.i, side:x < (r.left + r.right) / 2 ? 'l' : 'r', r}; } return null;
}
let ipm = null; function ipMark(h) { if (!h) { if (ipm) ipm.remove(); ipm = null; return; } const P = $('paper').getBoundingClientRect(); if (!ipm) { ipm = document.createElement('div'); ipm.className = 'ipm'; $('paper').appendChild(ipm); } ipm.classList.toggle('h', !!h.y); if (h.y) Object.assign(ipm.style, {left:'', width:'', top:h.y - P.top - 1.5 + 'px', height:''}); else Object.assign(ipm.style, {left:(h.side === 'l' ? h.r.left - 8 : h.r.right + 4) - P.left + 'px', top:h.r.top - P.top + 'px', height:h.r.height + 'px'}); }
{ let d = null; document.addEventListener('mousedown', e => { if (e.button || S.view || S.sheet || !e.target.closest('#ed .ximg .im') || e.target.closest('#ed:not(.cv) :is(.gxb,.gxk,.gxf)') || e.target.closest('.rz,.pgr.m,.pcx,.pch .ib,.ytk,.ytb,.lkq,input,video,iframe')) return; e.preventDefault(); d = {id:e.target.closest('.l').dataset.i, x:e.clientX, y:e.clientY}; });
  document.addEventListener('mousemove', e => {
    if (!d) return; if (!d.on) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) return; const f = lineEl(d.id), q = f && f.querySelector('.ph'); if (!q) { d = null; return; } d.on = 1; $('imb').hidden = true; f.classList.add('ipd'); d.g = document.createElement('div'); d.g.className = 'ipg'; d.g.innerHTML = q.outerHTML; const r = q.getBoundingClientRect(), w = Math.min(190, r.width || 190); d.g.style.width = w + 'px'; app.appendChild(d.g); } const A = app.getBoundingClientRect(); d.g.style.transform = `translate(${e.clientX - A.left + 12}px,${e.clientY - A.top + 12}px)`; d.h = ipHit(e.clientX, e.clientY, d.id);
    if (!d.h) { const k = [...ed.children]; let to = k.length, ty = k[k.length - 1].getBoundingClientRect().bottom; for (let i = 0; i < k.length; i++) { if (/\bf[ds]\b/.test(k[i].className) || k[i].dataset.i === d.id) continue; const r = k[i].getBoundingClientRect(); if (e.clientY < r.top + r.height / 2) { to = i; ty = r.top; break; } } d.h = {to, y:ty}; } ipMark(d.h); const m = main.getBoundingClientRect(); if (e.clientY > m.bottom - 50) main.scrollTop += 9; else if (e.clientY < m.top + 80) main.scrollTop -= 9;
  });
  const end = go => { if (!d) return; const q = d; d = null; ipMark(null); if (!q.on) return; swEnd = Date.now(); q.g.remove(); const f = lineEl(q.id); if (f) f.classList.remove('ipd'); if (!go || !q.h) { picBar(); return; } if (q.h.id) { pairUp(q.id, q.h.id, q.h.side); return; } const i = L().findIndex(l => l.i === q.id), to = q.h.to; S.im = q.id; if (to === i || to === i + 1) { deco(); picBar(); return; } push(); const o = cl(L()), m = mateOf(o, i); if (m >= 0) [i, m].forEach(k => { o[k] = {...o[k], g:{...o[k].g, al:'c', w:'a'}}; }); const [x] = o.splice(i, 1); o.splice(to > i ? to - 1 : to, 0, x); edFlip(() => { vr().ls = o; patch(); }); after(); picBar(); toast('이미지를 옮겼어요', ['되돌리기', () => undo()]); };
  document.addEventListener('mouseup', () => end(true)); document.addEventListener('keydown', e => { if (e.key === 'Escape' && d && d.on) { e.stopImmediatePropagation(); e.preventDefault(); end(false); } }, true); }
