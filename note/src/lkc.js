/* ---------- 링크의 썸네일 ----------
   HB 12/28 11:32 "링크 넣으면 그 사이트 썸네일을 툴바에 같이 보여주고, 기본은 링크만 들어가는데 썸네일도 원하면 넣을 수 있게. 작게, 크게 … 유튜브면 영상 삽입으로 돌릴지, 링크만 적을지, 썸네일만 참고로"
   HB 12/28 15:32 "작게/크게 말고 그냥 썸네일 선택하면 처음에 작게 넣고, 그 다음에는 크기 조절할 수 있게 핸들 … 유튜브는 옵션 3가지, 텍스트 링크 그대로, 유튜브 로고(크기는 해당 위치 행의 텍스트 높이와 맞게), 영상 삽입"
   · 링크는 처음에 늘 글자로 들어간다. 띠에서 고른다. 보통 링크: 링크만 · 썸네일. 유튜브: 텍스트 링크 · 유튜브 로고 · 영상
   · 썸네일은 이미지와 같은 카드 한 줄(vcard.js): {x:'ai', g:{k:'lk', u:주소, w, al, pa, tx:감춘 링크 글, tv:글 보이기}}. 링크만 있던 줄은 글이 감춰지고 그 줄이 썸네일이 된다. 다른 글과 섞인 링크는 글을 두고 바로 아래에 놓인다(tx 없음)
   · 감춘 글과 주소는 썸네일 모서리의 고리 단추(lkM)에 있다. 복사하고 찾고 자료실에 모을 때는 감춘 글도 그대로 나간다
   · 유튜브 로고는 글자 하나다: LGC 에 그 영상의 주소가 걸려 있으면 로고로 보인다(core.js runHtml). 글자라서 커서, 색 없는 크기, 줄바꿈이 보통 글과 같다. 바꾸기 전의 글은 S.yt[영상].tx
   · 띠가 떠 있는 동안에는 그 줄 아래를 띠의 높이만큼 벌려서 다음 줄을 가리지 않는다. 스크롤하면 띠가 줄을 따라간다
   · 시안의 그림과 제목은 예시다. 만들 때는 서버가 그 페이지의 대표 그림과 제목을 한 번 읽는다(README). 유튜브는 서버 없이 된다 */
const LKNP = /(^|\.)(drive|docs|mail|calendar|accounts)\.google\.com$|(^|\.)(monday|notion|slack|dropbox|icloud)\.(com|so)$|^(localhost|[\d.]+)$/i;
const lkUrl = u => { try { return new URL(u); } catch (_) { return null; } };
function lkPic(s) { const h = [...s].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 11), P = [['#dfe9f3', '#7fa3c7', '#3f6187'], ['#f2e6d8', '#d9a066', '#8a5a34'], ['#e2efe4', '#86b591', '#3f7350'], ['#ece4f3', '#a88cc8', '#5f4587'], ['#f6e0dd', '#dd8f86', '#93463e']][h % 5], x = 40 + h % 60; return `<svg class="lkp" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="180" fill="${P[0]}"/><rect x="${x}" y="34" width="96" height="112" rx="10" fill="${P[1]}"/><circle cx="${x + 48}" cy="74" r="20" fill="${P[0]}" opacity=".85"/><path d="M${x} 130l30-26 24 18 20-14 22 20v8a10 10 0 0 1-10 10H${x + 10}a10 10 0 0 1-10-10z" fill="${P[2]}" opacity=".75"/><g fill="${P[2]}"><rect x="${x + 116}" y="50" width="104" height="13" rx="6.5"/><rect x="${x + 116}" y="76" width="${66 + h % 34}" height="9" rx="4.500" opacity=".45"/><rect x="${x + 116}" y="94" width="${50 + h % 44}" height="9" rx="4.500" opacity=".45"/></g></svg>`; }
// 이 주소에 대해 보여 줄 것. 웹 주소가 아니면(노트 · 메일 · 전화) 없음. p 가 없으면 그림을 못 가져오는 곳
function lkSite(u) { const x = /^https?:/i.test(u || '') ? lkUrl(u) : null; if (!x) return null; const y = ytId(u), h = x.hostname.replace(/^www\./, ''); if (y) return {y, h:'YouTube', n:ytOf(y.v).n, p:ytScene(y.v)}; return !P2 || LKNP.test(x.hostname) ? {h, n:h, p:''} : {h, n:'페이지 제목 예시', p:lkPic(h)}; }
CARD.lk = {head(g, l) { const s = lkSite(g.u) || {h:lkName(g.u), n:lkName(g.u), p:''}, tx = g.tx && g.tx !== lkName(g.u) && g.tx !== g.u ? g.tx : s.n; return {c:C(9), b:'', t:tx, s:esc(s.h), on:esc(s.h), menu:'lkM', media:`<div class="lkq0" data-act="vcSel" data-l="${l.i}" role="img" aria-label="${esc(s.n)} 썸네일">${s.p || I('lnk')}</div><button class="lkq" data-act="lkM" data-l="${l.i}" aria-label="링크 글과 주소 보기" ${tip('링크 글과 주소')}>${I('lnk', 's')}</button>`, ctl:g.tv ? `<figcaption>${esc(tx)}<small>${esc(s.h)}</small></figcaption>` : ''}; }};
const lkIs = l => !!l && l.x === 'ai' && l.g.k === 'lk', lkHas = (l, u) => !!l.m && [...l.m].some(c => un(c).u === u);
// k 의 링크 줄(li)과 카드 줄(ci). 카드는 링크 줄 바로 아래에 이어진 카드들 가운데 주소가 같은 것
function lkWh(k) {
  const ls = L(), y = ytId(k.u), i = ls.findIndex(l => l.i === k.id); if (i < 0) return {li:-1, ci:-1, v:''}; const g = y && ls[i].t.slice(k.a, k.z) === LGC ? 'g' : ''; let j = i + 1; while (ls[j] && (lkIs(ls[j]) || ls[j].x === 'ai' && ls[j].g.k === 'yt')) { if (lkIs(ls[j]) && ls[j].g.u === k.u) return {li:i, ci:j, v:'t'}; if (y && ls[j].g.v === y.v) return {li:i, ci:j, v:g || 'yt'}; j++; } return {li:i, ci:-1, v:g, at:j};
}
// 링크만('') · 썸네일(t) · 유튜브 로고(g) · 영상(yt)
const lkStamp = k => /^\d+(:\d\d)+$/.test((L()[k.i] || {t:''}).t.slice(k.a, k.z)), lkSel = id => { S.im = id; if (S.edit && TOUCH) endEdit(); deco(); picBar(); };
function lkPutC(v) {
  const k = lkT; if (!k) return; const w = lkWh(k); if (w.v === v || w.li < 0) return; const s = S.edit ? sel() : null, o = cl(L()), y = ytId(k.u), l = o[w.li], alone = !isHead(l) && l.t.trim() && [...l.m].every((q, i) => un(q).u === k.u || !l.t[i].trim()); push(s || undefined);
  if (v === 't' || v === 'yt') {
    let c; if (v === 'yt') { if (!S.yt[y.v]) S.yt[y.v] = {n:'유튜브 영상', by:'', d:0, cp:[], tr:[], nw:1}; if (S.yt[y.v].nw) setTimeout(() => ytAsk(y.v), 0); if (y.t) S.ypos = {...S.ypos, [y.v]:y.t}; if (l.t.slice(k.a, k.z) !== LGC) S.yt[y.v].tx = l.t.slice(k.a, k.z); c = cardLn({k:'yt', v:y.v, q:ytOf(y.v).n, f:1, tab:'', sg:[], ls:[ytLs(y.v)]}); }
    else c = cardLn({k:'lk', u:k.u, q:(lkSite(k.u) || {}).n || '', w:40, al:'c', pa:'l', ...(alone ? {tx:l.t.trim()} : {})}); c.lv = alone ? l.lv : 0;
    if (w.ci >= 0) o.splice(w.ci, 1); o.splice(w.ci >= 0 ? w.ci : w.at, 0, c); if (alone) o.splice(w.li, 1); const n = o.indexOf(c); if (!o[n + 1] || atom(o[n + 1])) o.splice(n + 1, 0, ln('')); vr().ls = o; lkX(); patch(); if (s) setSel([n + 1, 0]); after(); lkSel(c.i); save(); toast(v === 'yt' ? '영상으로 바꿨어요' : '썸네일로 바꿨어요', ['되돌리기', () => undo()]); return;
  }
  if (w.ci >= 0) o.splice(w.ci, 1); let z = k.z; if (y && w.v !== 'yt' || v === 'g') { const was = l.t.slice(k.a, k.z), to = v === 'g' ? LGC : S.yt[y.v] && S.yt[y.v].tx || lkName(k.u); if (v === 'g') (S.yt[y.v] = S.yt[y.v] || {n:'유튜브 영상', by:'', d:0, cp:[], tr:[], nw:1}).tx = was; o[w.li] = {...l, t:l.t.slice(0, k.a) + to + l.t.slice(k.z), m:l.m.slice(0, k.a) + rep(l.m[k.a], to.length) + l.m.slice(k.z)}; z = k.a + to.length; }
  vr().ls = o; patch(); if (s) setSel([w.li, z]); after(); lkT = {...k, z}; lkDraw(1); save();
}
// 영상이나 썸네일을 다시 글로. how 가 'g' 면 유튜브 로고로. 링크 줄이 위에 남아 있으면 카드만 뺀다
function lkBack(id, how) {
  const o = cl(L()), i = o.findIndex(l => l.i === id); if (i < 0) return; const g = o[i].g, yt = g.k === 'yt', u = yt ? ytUrl(g.v) : g.u, t = how === 'g' ? LGC : yt ? S.yt[g.v] && S.yt[g.v].tx || lkName(u) : g.tx || lkName(u); push();
  const at = (() => { const p = o[i - 1]; if (yt ? how === 'g' : g.tx !== undefined) return false; return !!p && !!p.m && [...p.m].some(c => { const x = un(c).u || '', q = yt && ytId(x); return yt ? q && q.v === g.v : x === u; }); })(); if (yt && YP.v === g.v) ytClose();
  o.splice(i, 1, ...(at ? [] : [{...ln(t, undefined, {lv:o[i].lv || 0}), m:rep(mk(0, 0, 0, 0, u), t.length)}])); vr().ls = o; imX(); patch(); after(); toast(how === 'g' ? '유튜브 로고로 바꿨어요' : '링크 글로 바꿨어요', ['되돌리기', () => undo()]);
}
// 썸네일의 고리 단추: 감춘 글과 주소, 그리고 이 썸네일로 할 수 있는 일 모두
function lkMenu(l, r) {
  const x = aiFind(l); if (!x) return; const g = x.l.g, h = CARD.lk.head(g, x.l), inEd = !!lineEl(l), sv = p => { aiSet(l, p); if (S.im === l) { deco(); picBar(); } };
  gMenu([['=', [['out', '열기', () => lkOpen(g.u)], ['copy', '주소 복사', () => copyRaw(g.u, `<a href="${esc(g.u)}">${esc(g.u)}</a>`, '주소를 복사했어요')], ['memo', '글 보이기', () => sv({tv:g.tv ? 0 : 1}), '', '', '', !!g.tv]]], inEd && ['모양', [['lnk', '링크 글로', () => lkBack(l)], vhM(l, g)]], inEd && ['복사와 지우기', cdCps(l, '썸네일을 지웠어요')]].filter(Boolean), r);
  const m = $('menuWrap').querySelector('.menu'), d = document.createElement('div'); d.className = 'mlk'; d.innerHTML = `<b>${esc(h.t)}</b><small>${esc(g.u)}</small>`; m.prepend(d); menuAt(r);
}

/* 띠 */
function lkDraw(keep) {
  const e = $('lkb'), k = lkT; if (!k) return; const n = k.u.startsWith('note:'), dead = n && !noteOf(k.u), s = lkSite(k.u), w = lkWh(k), nar = (pane.clientWidth || pane.getBoundingClientRect().width || 400) < 440, th = s && s.p ? `<i class="lkt">${s.p}</i>` : '', c = [dead ? '' : `<button data-act="lkGo">${s && s.y && L().some(l => l.x === 'ai' && l.g.v === s.y.v) ? '재생' : '열기'}</button>`, '<button data-act="lkIn">고치기</button><button data-act="lkOff">풀기</button>'].join('');
  const old = keep && e.querySelector('.seg'), O = !s || lkStamp(k) ? null : s.y ? [['', '텍스트 링크'], ['g', '<i class="ylg"></i>유튜브 로고'], ['yt', '영상']] : s.p ? [['', '링크만'], ['t', '썸네일']] : null, sg = O ? seg('lkcV', O, w.v) : '';
  if (old && O && old.children.length === O.length + 1) { segGo(old.querySelector(`[data-v="${w.v}"]`)); return lkPos(); }
  e.classList.toggle('two', !!s); e.classList.toggle('n3', !!O && O.length === 3); e.classList.toggle('nar', nar); e.innerHTML = `<button class="lkn${dead ? ' dead' : ''}" data-act="lkGo">${th || I(n ? 'memo' : 'lnk', 's')}<span>${s ? `<b>${esc(s.p ? s.n : lkName(k.u))}</b><small>${esc(s.p ? lkName(k.u) : P2 ? '그림이 없는 페이지' : s.h)}</small>` : esc(lkName(k.u))}</span></button>${s ? '' : '<i class="dv"></i>'}<span class="lka">${c}</span>${sg}`; e.hidden = false; lkPos(1);
}
let lkG = null; const lkGap = (e, h) => { if (lkG && lkG !== e) { lkG.style.marginBottom = ''; lkG.classList.remove('lkg'); } lkG = e; if (e) { e.classList.add('lkg'); e.style.marginBottom = h + 'px'; } };
// 줄 아래를 벌리고 그 자리에 띠를 둔다. 화면 아래로 넘치면 넘친 만큼만 민다
function lkPos(room) {
  const e = $('lkb'), k = lkT, le = k && lineEl(k.id); if (!le) { lkX(); return; } const P = pane.getBoundingClientRect(), h = e.offsetHeight || (e.classList.contains('two') ? 112 : 48), w = e.offsetWidth || 280, i = [...ed.children].indexOf(le); let q = null;
  if (!k.c) try { const l = L()[i], g = j => (l.m[j] && un(l.m[j]).u) || ''; if (g(k.a) === k.u) { const R = document.createRange(); R.setStart(...at(le, k.a)); R.setEnd(...at(le, Math.min(k.z, l.t.length))); const a = R.getClientRects ? R.getClientRects() : []; q = a[0]; } } catch (_) {}
  lkGap(le, h + 18); const f = le.getBoundingClientRect(), [top, low] = barLim(P); q = q || (k.c && le.firstChild && le.firstChild.getBoundingClientRect ? le.firstChild.getBoundingClientRect() : f); let y = f.bottom + 8; if (room) { const lo = blind ? Math.min(low, window.innerHeight * .5) : low, d = Math.min(y + h - lo, f.top - top); if (y + h > lo && d > 0) { main.scrollTop += d; y = le.getBoundingClientRect().bottom + 8; } }
  e.style.left = Math.max(8, Math.min((P.width || 400) - w - 8, q.left - P.left)) + 'px'; e.style.top = y - P.top + 'px'; e.style.visibility = y < top - 4 || y > low ? 'hidden' : '';
}
main.addEventListener('scroll', () => { if (lkT) lkPos(); }, {passive:true}); window.addEventListener('resize', () => { if (lkT) lkPos(); });
CARD0.lk = '링크';
Object.assign(ACT, {
  lkM(e) { lkMenu(e.dataset.l, e.getBoundingClientRect()); }, lkOp(e) { const x = aiFind(e.dataset.l); if (x) lkOpen(x.l.g.u); },
  lkcV(e) { if (!lkT) return; if (e.getAttribute('aria-pressed') !== 'true') lkPutC(e.dataset.v); }
});
