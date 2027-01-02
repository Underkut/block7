/* ---------- 링크 ----------
   ⌘K: 고른 글, 없으면 커서가 있는 낱말(조사 빼기를 따른다)에. 웹 주소 · 메일 · 전화 · 다른 노트만 받는다
   링크는 글자의 표식 안에 든다(core.js 의 mk). 저장할 때는 줄마다 u:[[시작, 끝, 주소]] 로 풀어 적는다: packLs
   누르면 바로 열리지 않고 작은 띠가 뜬다: 열기 · 고치기 · 풀기. ⌘ 를 누른 채 누르면 바로 연다. 뷰 모드에서는 잠겨서 그냥 글이다 */
const noteOf = u => S.notes.find(n => n.id === u.slice(5)), noteHref = u => u.startsWith('note:') ? 'https://sweeter.my/note#n/' + encodeURIComponent(u.slice(5)) : u;
const lkName = u => { if (u.startsWith('note:')) { const n = noteOf(u); return n ? nameOf(n) : '지워진 노트예요'; } return u.replace(/^(https?:\/\/(www\.)?|mailto:|tel:)/i, '').replace(/\/$/, ''); };
// 커서가 닿은 링크의 처음과 끝
function lkAt(p) { const l = L()[p[0]]; if (!l || !l.m) return null; const g = k => (l.m[k] && un(l.m[k]).u) || '', u = g(p[1]) || g(p[1] - 1); if (!u) return null; let a = g(p[1]) === u ? p[1] : p[1] - 1, z = a + 1; while (a > 0 && g(a - 1) === u) a--; while (z < l.t.length && g(z) === u) z++; return {i:p[0], id:l.i, a, z, u}; }
let lkT = null, lkNo = '';
function lkX() { if (lkT) { lkT = null; $('lkb').hidden = true; } lkGap(null); }
function lkShow(k) { if (!ed.children[k.i]) return; lkT = k; nearHide(); lkDraw(); }   // 그리기와 자리는 lkc.js
// 쓰는 중에 커서가 링크에 들어가면 띠가 뜨고 나가면 사라진다. 띠가 떠 있는 동안 따라다니는 도구는 나오지 않는다(nearp.js)
function lkSync() { if (!S.edit) return; const s = sel(), k = flat(s) && !S.sheet && !comp ? lkAt(s.a) || contactAt(s.a[0], q => q.a <= s.a[1] && s.a[1] <= q.z) : null, id = k ? k.id + k.a : ''; if (!k) { lkNo = ''; lkX(); return; } if (id === lkNo) return; if (lkT && !lkT.c && lkT.id + lkT.a === id && lkT.z === k.z && lkT.u === k.u) { lkPos(); return; } if (!lkT || lkT.id + lkT.a !== id || lkT.z !== k.z || lkT.u !== k.u) lkShow(k); }
function lkOpen(u) { lkX(); if (ytLink(u) || ytHere(u)) return; if (u.startsWith('note:')) { const n = noteOf(u); if (!n) { toast('지워진 노트예요'); return; } openNote(n.id); return; } if (/^(mailto|tel):/i.test(u)) { location.href = u; return; } window.open(u, '_blank', 'noopener,noreferrer'); }
let lkCp = '';   // 이 앱에서 마지막으로 복사한 노트 링크
const lkPut = (r, u) => { push(S.last || undefined); vr().ls = opMark(L(), r, x => { x.u = u; }); patch(); };
function lkIn() {
  if (S.view) return; const s = S.edit ? sel() : null, t = lkT && (!s || flat(s)) ? lkT : s && flat(s) ? lkAt(s.a) : null; if (!s && !t) { toast('링크를 넣을 낱말에\n커서를 두세요'); return; } const r = t ? [[t.i, t.a, t.z]] : spots(L(), s).filter(([i, a, z]) => L()[i].t.slice(a, z).trim()), o = {k:'lk', q:t && !t.u.startsWith('note:') ? t.u : '', u:t ? t.u : '', r, at:s ? s.a : null, cp:lkCp}; if (!r.length && atom(L()[s.a[0]])) return; nearX(); lkX(); sheet(o); const f = $('lkq'); if (f) { f.focus(); f.select(); }
  // 방금 주소를 복사해 두었으면 미리 넣는다. 브라우저가 이미 허락한 때에만 읽는다: 아니면 붙이기 단추
  if (!t && navigator.permissions && navigator.clipboard && navigator.clipboard.readText) navigator.permissions.query({name:'clipboard-read'}).then(p => p.state === 'granted' && navigator.clipboard.readText().then(x => { const u = lkOk(x); if (u && S.sheet === o && !o.q) { o.cp = u; drawSheet(); const f = $('lkq'); if (f) f.focus(); } })).catch(() => {});
}
function lkSet(u) {
  const o = S.sheet; if (!o || !u) return; const S0 = S.back; closeSheet(); if (o.r.length) { const c = o.u && o.u !== u && L()[o.r[0][0]] ? lkWh({id:L()[o.r[0][0]].i, u:o.u}).ci : -1; lkPut(o.r, u); if (c >= 0 && lkIs(L()[c])) { vr().ls = L().map((l, i) => i !== c ? l : {...l, g:{...l.g, u, q:(lkSite(u) || {}).n || ''}}).filter((l, i) => i !== c || lkSite(u)); patch(); } if (S.edit && S0) setSel(S0.a, S0.z); after(); }
  else { const t = lkName(u), p = o.at; push(); vr().ls = insText(L(), p, t, mk(0, 0, 0, 0, u)); patch(); setSel([p[0], p[1] + t.length]); after(); } lkNo = ''; toast('링크를 넣었어요');
}
const lkHits = q => { const f = finder(q), l = S.notes.filter(n => n.id !== S.id && !isGhost(n) && !jEmpty(n) && (!q.trim() || f && f(nameOf(n)))); return l.sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 8); };
const lkList = o => { const u = lkOk(o.q), h = lkHits(o.q), web = u && !u.startsWith('note:'); return `${o.cp && o.cp !== u ? `<button class="lkh" data-act="lkPick" data-u="${esc(o.cp)}">${I(o.cp.startsWith('note:') ? 'memo' : 'lnk')}<span><b>${esc(lkName(o.cp))}</b><small>방금 복사한 링크</small></span></button>` : ''}${web ? `<button class="lkh on" data-act="lkPick" data-u="${esc(u)}">${I('lnk')}<span><b>${esc(lkName(u))}</b><small>${/^mailto/i.test(u) ? '메일 쓰기' : /^tel/i.test(u) ? '전화 걸기' : '웹 주소'}</small></span></button>` : ''}${h.length ? `<div class="lbl">${o.q.trim() ? '노트' : '최근 노트'}</div>` + h.map(n => `<button class="lkh" data-act="lkPick" data-u="note:${n.id}">${km(n)}<span><b>${esc(nameOf(n))}</b><small>${n.k === 'dic' ? kindOf(n).n : md(n.date) + ' ' + kindOf(n).n}</small></span></button>`).join('') : web ? '' : `<div class="lbl">주소가 아니거나, 이런 제목의 노트가 없어요</div>`}`; };
SH.lk = o => { const w = o.r.length ? o.r.map(([i, a, z]) => L()[i].t.slice(a, z)).join(' ') : ''; return [w ? `‘${w.length > 16 ? w.slice(0, 15) + '…' : w}’에 링크` : '링크', `<div class="lkf"><input class="fld" id="lkq" placeholder="주소나 노트 제목" value="${esc(o.q)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="주소나 노트 제목"><button class="btn sec" data-act="lkPaste">붙이기</button></div><div id="lkr">${lkList(o)}</div>`, o.u ? '<button class="btn sec" data-act="lkOff">링크 풀기</button>' : '']; };
Object.assign(ACT, {
  lkIn() { lkIn(); }, lkGo() { if (lkT) lkOpen(lkT.u); }, lkPick(e) { lkSet(e.dataset.u); },
  lkOff() { const o = S.sheet && S.sheet.k === 'lk' ? S.sheet : null, r = o ? o.r : lkT ? [[lkT.i, lkT.a, lkT.z]] : null, s = S.edit ? o ? S.back : sel() : null; if (o) closeSheet(); const U = o ? o.u : lkT && lkT.u, cw = r && U && L()[r[0][0]] ? lkWh({id:L()[r[0][0]].i, u:U}).ci : -1; lkX(); if (!r) return; push(s || undefined); vr().ls = opMark(L(), r, x => { delete x.u; }).filter((l, i) => i !== cw || !lkIs(l)); patch(); if (s) setSel(s.a, s.z); after(); },
  lkPaste() { const g = x => { const o = S.sheet; if (!o || o.k !== 'lk') return; const u = lkOk(x); if (u) { lkSet(u); return; } o.q = x.trim().slice(0, 200); drawSheet(); }; if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(g, () => { const f = $('lkq'); if (f) f.focus(); toast('칸을 길게 눌러 붙여 주세요'); }); else { const f = $('lkq'); if (f) f.focus(); toast('칸을 길게 눌러 붙여 주세요'); } },
  ntUrl() { const u = noteUrl(S.id); copyRaw(u, esc(u), '이 노트 주소를 복사했어요'); },
  lkCopy() { const n = nt(), u = 'note:' + n.id; lkCp = u; copyRaw(noteHref(u), `<a href="${noteHref(u)}">${esc(nameOf(n))}</a>`, '이 노트의 링크를 복사했어요'); }
});
function copyRaw(p, h, say) { const f = e => { e.stopImmediatePropagation(); e.clipboardData.setData('text/plain', p); e.clipboardData.setData('text/html', h); e.preventDefault(); }; let ok = false; document.addEventListener('copy', f, true); try { ok = document.execCommand('copy'); } catch (_) {} document.removeEventListener('copy', f, true); if (!ok && navigator.clipboard) navigator.clipboard.writeText(p).then(() => toast(say), () => toast('복사가 막혀 있어요')); else toast(ok ? say : '복사가 막혀 있어요'); }
document.addEventListener('input', e => { if (e.target.id === 'lkq') { S.sheet.q = e.target.value; $('lkr').innerHTML = lkList(S.sheet); } });
document.addEventListener('keydown', e => {
  if (e.target.id === 'lkq' && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); const b = $('lkr').querySelector('.lkh.on') || $('lkr').querySelector('.lkh'); if (b) b.click(); return; }
  if (e.code === 'KeyK' && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && !S.view) { e.preventDefault(); if (S.sheet) return; if (comp) setTimeout(lkIn, 30); else lkIn(); }
  if (e.key === 'Escape' && lkT) { lkNo = lkT.id + lkT.a; lkX(); }
});
// 링크를 누름: 쓰는 중이 아니면 편집을 시작하지 않고 띠를 띄운다. 쓰는 중이면 커서가 들어가며 띠가 뜬다(lkSync)
function lkHit(e) { const x = e.target.closest && e.target.closest('#ed .lk'); if (!x) {
    const row = e.target.closest('#ed .l');
    if (row && (!S.edit || e.metaKey || e.ctrlKey) && !comp && window.getSelection().isCollapsed) {
      const k = contactAt([...ed.children].indexOf(row), q => inR(row, e.clientX, e.clientY, q.a, q.z));
      if (k) { if (e.metaKey || e.ctrlKey) lkOpen(k.u); else lkShow(k); return true; }
    }
    if (!e.target.closest('#lkb') && lkT && (!S.edit || lkT.c)) lkX(); return false; } const le = x.closest('.l'), i = [...ed.children].indexOf(le); let p = 0; const w = document.createTreeWalker(le, 4); for (let n; (n = w.nextNode());) { if (x.contains(n)) break; p += n.data.length; } const k = lkAt([i, p]); if (!k) return false; if (e.metaKey || e.ctrlKey) { lkOpen(k.u); return true; } if (S.edit) return false; if (L()[i].t.slice(k.a, k.z) === LGC) { lkOpen(k.u); return true; } if (ytLink(k.u)) return true; lkShow(k); return true; }

// 자동 링크는 본문 표식에 쓰지 않는다. 지도 검색은 열기를 누를 때만 한다.
function contactLinks(t, provider) {
  const out = [], map = provider === 'google' ? 'https://www.google.com/maps/search/?api=1&query=' :
    provider === 'kakao' ? 'https://map.kakao.com/link/search/' : 'https://map.naver.com/p/search/';
  const scan = (re, url) => {
    for (const m of t.matchAll(re)) {
      const label = m[1], a = m.index + m[0].length - label.length, z = a + label.length;
      if (!out.some(k => k.a < z && a < k.z)) out.push({a,z,label,u:url(label),auto:true});
    }
  };
  scan(/(?:^|[^\w.+-])([\w%+.-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,})(?![\w-])/gi, x => 'mailto:' + x);
  scan(/(?:^|[^\d+.-])((?:0|\+82[ -]?)(?:10[ -]?\d{4}|(?:1[16789]|2|3[1-3]|4[1-4]|5[1-5]|6[1-4]|70)[ -]?\d{3,4})[ -]?\d{4})(?!\d|[-.,:]\d|\s*(?:원|만원|억원|절|장))/g, x => 'tel:' + x.replace(/[ -]/g, ''));
  scan(/(?:^|[^가-힣\w])((?:(?:서울|부산|대구|대전|광주|인천|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주|[가-힣]{1,8}[도시군구읍면])\s+){0,4}(?:[가-힣][가-힣\d·.]{1,24}(?:로|길)\s+\d{1,5}|[가-힣]{1,10}[동리]\s+\d{1,5}(?=-\d|번지|$|[ ,]))(?:-\d{1,5})?(?:번지)?)(?!\d|[.:,]\d|\s*(?:원|장|절|년|월|일|시|분|명|개))/g, x => map + encodeURIComponent(x));
  return out.sort((a,b) => a.a - b.a);
}
function contactAt(i, hit) {
  const l = L()[i];
  if (!l || atom(l)) return null;
  const k = contactLinks(l.t, S.mapApp).find(q => hit(q) && ![...l.m.slice(q.a,q.z)].some(ch => un(ch).u));
  return k && {...k, i, id:l.i};
}
XK.push('mapApp');
ACT.mapSelect = e => { S.mapApp = e.dataset.v; segGo(e); save(); };
