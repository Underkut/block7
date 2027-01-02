/* ---------- 폰 도구 틀의 작은 판, 형광펜, 번호 다시 시작, 갈래가 있는 … 메뉴, 오프라인 저장, 이어 둔 앱의 로고 (12/27) ----------
   좁은 화면의 도구 틀은 한 줄이다: 서식 · 글자색 동그라미 · 형광펜 · 글머리 · 크기 · 굵게 · 더보기. 동그라미와 더보기는 틀 바로 아래에 작은 판을 편다(.tpop). 판은 틀 안에 있어 눌러도 키보드가 내려가지 않는다 */
if (!S.hl) S.hl = 6; if (!S.off) S.off = {n:{}, f:P2 ? {b1:1} : {}}; XK.push('hl', 'off'); XR.push(() => { S.hl = 6; S.off = {n:{}, f:{b1:1}}; });
var tpk = '';
function tpX() { if (!tpk) return; tpk = ''; const e = $('tpop'); if (e) { e.hidden = true; e.innerHTML = ''; } document.querySelectorAll('.fmt [data-act="tpo"]').forEach(b => b.setAttribute('aria-expanded', 'false')); }
const tpBtn = (a, ic, n, x = '') => `<button class="tpb" ${a} ${x}>${ic[0] === '<' ? ic : I(ic)}<span>${n}</span></button>`;
function tpHtml(k) {
  const s = sel(), l = L()[s.a[0]] || {}, sg = nt().k === 'dic' || S.edit && flat(s) && !l.t ? 0 : (sugAt(L(), s)[0] || [])[3];
  if (k === 'c') return `<div class="tpc">${PO.map(c => `<button class="pc${c === sg ? ' us' : ''}" data-op="c${c}" style="--c:${C(c)}" aria-label="${PN[c]}${c === sg ? ', 제안 색' : ''}"><i></i></button>`).join('')}<button class="pc clr" data-op="c0" aria-label="색, 크기, 굵게 모두 지우기">${I('x', 's')}</button></div>`;
  if (k === 'k') return `<div class="tpc hh">${PO.map(c => `<button class="pc" data-op="k${c}" style="--c:var(--h${c})" aria-label="형광펜 ${PN[c]}"><i></i></button>`).join('')}<button class="pc clr" data-op="k0" aria-label="형광펜 지우기">${I('x', 's')}</button></div>`;
  if (k === 'q') return ttFlH();
  return '';   // 나머지 칸은 nearp.js
}
function tpDraw(k) { const e = $('tpop'); tpk = k; e.className = 'tpop t' + k; e.innerHTML = tpHtml(k); e.hidden = false; document.querySelectorAll('.fmt [data-act="tpo"]').forEach(b => b.setAttribute('aria-expanded', String(b.dataset.v === k))); if (/\b(wide|mid)\b/.test(pane.className)) { const b = document.querySelector(`.fmt [data-act="tpo"][data-v="${k}"]`) || document.querySelector(".fmt .mob"), F = $('fmt').getBoundingClientRect(), r = b.getBoundingClientRect(); e.style.left = Math.max(8, Math.min(r.left - F.left - 20, F.width - (k === 'f' || k === 'm' ? 368 : 428))) + 'px'; e.style.right = 'auto'; } else e.style.left = e.style.right = ''; }
// 커서 자리의 색을 동그라미와 형광펜 단추에 보여 준다
function tpSync(k) { const a = document.querySelector('.fmt .tcb'), h = document.querySelector('.fmt .hlb'), q = hlOf(k); if (a) { a.style.setProperty('--c', k.c ? C(k.c) : 'transparent'); a.classList.toggle('no', !k.c); } if (h) { h.style.setProperty('--c', `var(--h${q || S.hl || 6})`); h.setAttribute('aria-pressed', String(!!q)); } }
{ const f = runOp; runOp = (k, w) => { const was = tpk, r = f(k, w); if (was && /^[ck]$/.test(was)) tpB(); else if (was === 'm' && tpk) tpDraw('m'); if (k[0] === 'k') save(); if ($('fmt') && S.edit) sync(); return r; }; }
// 번호: 여기서 1 부터, 아니면 앞 번호에 이어서. 단추 하나가 지금 할 수 있는 쪽을 말한다
const numLb = i => { const l = L()[i]; if (!l || l.b !== 5) return ''; const p = nBefore(L(), i) >= 0; return numOf(L(), i) !== 1 ? '1부터 다시' : p ? '앞 번호에 잇기' : ''; };
function numMenu(i, e) {
  const l = L()[i];
  if (S.view || !l || l.b !== 5) return;
  const apply = f => {
    const j = L().findIndex(x => x.i === l.i);
    if (S.view || j < 0 || L()[j].b !== 5) return;
    const o = f(L(), j);
    if (!o) return;
    if (S.edit) act(() => o);
    else { push(); vr().ls = o; patch(); after(); }
    renderJb();
  };
  const formats = [['', '연장  1 · 1-1 · 1-1-1'], ['circle', '원형  ① ② ③'], ['paren', '괄호  (1) (2) (3)'], ['right', '오른쪽 괄호  1) 2) 3)']];
  menu([
    ['num', '여기서 다시 시작…', () => {
      const v = window.prompt('시작 번호를 입력하세요', '1');
      if (v === null) return;
      if (!/^\d+$/.test(v.trim()) || !Number.isSafeInteger(+v) || +v < 1) return toast('1 이상의 정수를 입력하세요');
      apply((ls, j) => opRest(ls, j, +v));
    }],
    nBefore(L(), i) >= 0 && ['num', '앞 번호에 이어서', () => apply((ls, j) => opRest(ls, j, 0))],
    '-',
    ...formats.map(([fmt, label]) => [(l.numFmt || '') === fmt ? 'check' : 'num', label, () => apply((ls, j) => opNumFormat(ls, j, fmt))]),
    ['num', '목록 번호 끄기', () => apply((ls, j) => opNumFormat(ls, j, 'off'))],
    '-', ['check', l.q === '1' ? '완료 취소' : '완료', () => apply(opDone)]
  ], new DOMRect(e.clientX, e.clientY, 1, 1));
}
function numRe(i0) {
  if (i0 === undefined && !S.edit && !S.last) { toast('번호가 있는 줄에\n커서를 두세요'); return; } const i = i0 === undefined ? itemAt(L(), (S.edit ? sel() : S.last).a[0]) : i0; if (i < 0 || !L()[i] || L()[i].b !== 5) { toast('번호가 있는 줄에\n커서를 두세요'); return; }
  const one = numOf(L(), i) === 1, o = opRest(L(), i, one ? 0 : 1); if (!o) { toast('이어 갈 앞 번호가 없어요'); return; } if (S.edit) act(() => o); else { push(); vr().ls = o; patch(); after(); } renderJb(); toast(one ? `${numPath(L(), i)}번으로 이었어요` : '여기서 1부터 다시 세요', ['되돌리기', () => undo()]);
}
Object.assign(ACT, {
  tpo(e) { const k = e.dataset.v; if (tpk === k) { tpX(); return; } if (!S.edit) startEdit(); tpDraw(k); sync(); }, numRe() { numRe(); tpX(); }, insHr() { tpX(); insDo('hr'); }
});
{ const f = ACT.lkIn; ACT.lkIn = (...a) => { tpX(); return f(...a); }; const p = ACT.plus; ACT.plus = e => { const r = tpk; if (r) { const b = document.querySelector('.mob'); tpX(); return p(b); } return p(e); }; const q = ACT.paintAll; ACT.paintAll = e => { tpX(); return q(e); }; const c = ACT.coreT; ACT.coreT = (...a) => { const r = c(...a); if (tpk === 'm') tpDraw('m'); return r; }; const t = ACT.tools; ACT.tools = (...a) => { tpX(); return t(...a); }; const g = ACT.alT; ACT.alT = (...a) => { const r = g(...a); if (tpk === 'm') tpDraw('m'); return r; }; }

/* ---------- 갈래가 있는 메뉴 ----------
   맨 위에는 자주 쓰는 넷을 큰 단추로, 그 아래는 갈래마다 제목과 판 하나. 갈래의 색은 설정과 단축키 화면(GIC)과 같다
   groups = [['=', [단추 넷]], ['제목', [항목 …]], …]. 항목의 모양은 menu() 와 같다: [그림, 이름, 하는 일, 단축키, 클래스] */
Object.assign(GIC, {'내보내기':['memo', 3], '글 돕기':['pen', 8], '이 노트':['drop', 1], '이어 쓰는 앱':['lnk', 3], '복사와 도움말':['copy', 9], 자리:['fold', 2], '넣어 두기와 지우기':['box', 9], 번호:['check', 6], '이 줄의 모양':['drop', 1], '이 노트북':['nb', 2], '이 폴더':['fold', 2], '이 영상':['play', 1], 모양:['img2', 2], '복사와 지우기':['copy', 9]});
function gMenu(G, r) {
  menu.up = menu.from || null; menu.r = r; const l = [], w = $('menuWrap'), it = (x, c) => { l.push(x); return `<button role="menuitem" data-m="${l.length - 1}" class="${x[4] || ''}${c ? ' ' + c : ''}"${x[6] === undefined ? '' : ` aria-pressed="${!!x[6]}"`}>${x[0][0] === '<' ? x[0] : I(x[0])}<span>${esc(x[1])}</span>${x[3] ? `<kbd>${x[3]}</kbd>` : ''}</button>`; };
  const h = G.map(([t, a]) => { a = a.filter(Boolean); if (!a.length) return ''; if (t === '=') return `<div class="mtl" style="--n:${a.length}">${a.map(x => it(x)).join('')}</div>`; const c = GIC[t] ? C(GIC[t][1]) : 'var(--text3)'; return `<section class="mgr" style="--c:${c}"><h4>${gIc(t)}<span>${t}</span></h4><div>${a.map(x => it(x)).join('')}</div></section>`; }).join('');
  w.innerHTML = `<div class="mscrim" data-act="menuX"></div><div class="menu mg" role="menu">${h}</div>`; menu.l = l; menu.g = G; menuAt(r);
}
{ const f = mUp; mUp = () => { const u = menu.up; if (u && u.g) { menu.from = u.up || null; gMenu(u.g, u.r); menu.from = null; return true; } return f(); }; }

/* 이어 둔 앱의 로고: 그리지 않는다. 회사가 내려받게 해 둔 파일만 data: 로 넣고, 없으면 보통 그림이 나온다
   · Google 드라이브: developers.google.com/drive/branding. 크기만 바꿀 수 있고, 드라이브로 하는 일의 단추나 드라이브에 있는 파일 표시에만. 이름은 줄이지 않는다
   · monday: monday.com/newsroom/press-kit/logos. 밝은 바탕에는 색 로고, 어두운 바탕에는 흰 글자 로고
   · 애플 메모: 애플은 허락 없이 자기 로고와 아이콘을 다른 앱에 쓰지 못하게 한다(apple.com/legal 상표 지침 '승인되지 않은 사용' 2). 그래서 이름만 쓴다 */
const LOGO = {drv:'data:image/png;base64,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', mon:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAAAwFBMVEX+/v7/ywD7JlwByXH7GVL7K2D/1S7/4m//9dH/203/7af+5uz7R3X9h6X7N2n8aI38dpj9tshO2pz9mLH/6JAy1I1z4bD+xtT+2eLT9eb/0Baq7c/9o7r+0t7/8LaT6ML9rcFd3aVj3qmM57/8WIK38Nf8U37/32AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADKQlYyAAAAQHRSTlP/////////////////////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkGWCKwAAAfxJREFUeNrtl9mWgjAMQG1pQSiLoCLquM/y/384Dpah62hrfZrc156TQEJuymQCAAAAAAAA/CNYx8wH0+k0QPQip5jms06LnsToSpo9F/9ICf6B4Ll8kKGB9Jn4bwTTPgHFpBAPFmgk9o+/uj3+LQU5CvVBIol3glxIgHE5HsRSAuTb6zmhYgJSmwr0xCt0WIKOXVDi+/b5ncgZyIwfpGqC2PMLouYEGQqSgJVYLREfhY2WwKsHlfoCGO/6g0SLj/Ye8WuivUBlGAH/CqkFutKZRsB3DGZqgYYOGAqUPOkI/gnlQQuUawl4h+MwHS70AhVGR3hOcac3ODc7AqFNCEdcO7AyOwKhLIQjKJdEFqZATJtgXDKLI7xGQHcEXwRfevxFCEdg7oh9mBFguiMou+eIw2m5bC7rVzniEHFaP0d83nHEKfqlecAR2NURbRQ5ZJjbHJHZCrSOJLbOksste35wxFlOsHSdMe4Iw4xxRyzlBNHfCXbY7AhDiwdHKPGjtZtGS2a5aqGJVwJ1E4+XxdjmCLcSyR4a7hGGMRsd0crxG6c5o8xyXxckqnymHy7LUvwhkJelKNGLGP/8iIswpf0fDZF/mhLbPaV1UsV1n5WkJ6+Vg4w3Ola35HZo9OHRjVBUVVEbDrIkTRPTEt62TdNuJwAAAAAAAAAAvJBveFgYBOLYGMEAAAAASUVORK5CYII='};   // HB 가 12/28 에 준 공식 파일을 크기만 줄인 것
const lgo = (k, alt) => LOGO[k] ? `<span class="lgo"><img src="${LOGO[k]}" alt="">${LOGO[k + 'D'] ? `<img class="d" src="${LOGO[k + 'D']}" alt="">` : ''}</span>` : alt;

/* ---------- 오프라인 저장 ----------
   S.off = {n:{노트:1}, f:{노트북이나 폴더:1}}. 폴더에 켜면 안에 있는 것 모두, 나중에 넣은 것까지. 노트에 끈 표시(0)는 폴더보다 앞선다
   글은 늘 기기에도 남으므로, 여기서 정하는 것은 이미지 · PDF · 첨부 파일까지 미리 받아 둘지다. 유튜브와 드라이브 원본은 인터넷이 있어야 한다 */
function offOf(n) { const o = S.off; if (!o || !n) return false; if (o.n[n.id] !== undefined) return !!o.n[n.id]; let b = n.nb && S.nbs.find(x => x.id === n.nb), k = 0; while (b && k++ < 20) { if (o.f[b.id]) return true; b = b.up && S.nbs.find(x => x.id === b.up); } return false; }
const offNb = b => { let x = b, k = 0; while (x && k++ < 20) { if (S.off.f[x.id]) return x; x = x.up && S.nbs.find(y => y.id === x.up); } return null; };
const offSz = n => { let z = 0; const seen = new Set(), go = ls => ls.forEach(l => { z += (l.t || '').length * 4; if (l.x === 'img') z += 42e4; if (l.x === 'tb') z += JSON.stringify(l.g).length * 2; if (l.x === 'ai' && l.g) { if (l.g.k === 'file' && !seen.has(l.g.id)) { seen.add(l.g.id); z += +l.g.sz || 0; } if (l.g.ls) go(l.g.ls); } }); n.vs.forEach(v => go(v.ls)); return z; }, offS = z => z < 1e6 ? Math.max(1, Math.round(z / 1e3)) + 'KB' : (z / 1e6).toFixed(z < 1e7 ? 1 : 0) + 'MB';
const offRe = () => { fOff(); drawList(); renderDoc(); if (S.sheet && S.sheet.k === 'off') drawSheet(); save(); };
function offT(n) { const was = {...S.off.n}, on = !offOf(n); if (on) S.off.n[n.id] = 1; else S.off.n[n.id] = 0; if (offOf({...n, id:'·'}) === on) delete S.off.n[n.id]; offRe(); toast(on ? `오프라인에 저장했어요. ${offS(offSz(n))}\n인터넷이 없어도 이미지${p2('file') ? '와 파일' : ''}까지 열려요` : '오프라인 저장을 껐어요\n글은 그대로 볼 수 있어요', ['되돌리기', () => { S.off.n = was; offRe(); }]); }
function offF(b) { const was = JSON.stringify(S.off), p = offNb(b); if (p && p !== b) { toast(`‘${p.n}’ 폴더가 통째로\n저장되어 있어요`); return; } const on = !S.off.f[b.id], l = nbIn(b); if (on) { S.off.f[b.id] = 1; l.forEach(n => { delete S.off.n[n.id]; }); } else delete S.off.f[b.id]; offRe(); toast(on ? `노트 ${l.length}개를 오프라인에 저장했어요. ${offS(l.reduce((a, n) => a + offSz(n), 0))}\n새로 넣는 노트도 함께 저장돼요` : '오프라인 저장을 껐어요', ['되돌리기', () => { S.off = JSON.parse(was); offRe(); }]); }
SH.off = () => { const f = S.nbs.filter(b => S.off.f[b.id]), n = S.notes.filter(x => S.off.n[x.id]), all = S.notes.filter(offOf), z = all.reduce((a, x) => a + offSz(x), 0), row = (ic, t, s, a, id) => `<div class="ofr">${ic}<span><b>${esc(t)}</b><small>${s}</small></span><button class="ib" data-act="${a}" data-v="${id}" aria-label="${esc(t)} 오프라인 저장 끄기">${I('x', 's')}</button></div>`;
  return ['오프라인 저장', `<div class="lbl gnt">글은 늘 이 기기에도 남아요. 오프라인에 저장하면 이미지${p2('file') ? '와 파일' : ''}까지 미리 받아 두어, 인터넷이 없어도 열려요. 유튜브${P2 ? '와 드라이브 원본' : ' 영상'}은 인터넷이 있어야 해요</div>${all.length ? `<div class="ofs"><b>${offS(z)}</b><span>노트 ${all.length}개</span></div>` : '<div class="addr">아직 저장한 것이 없어요.<br>노트나 폴더의 점 세 개에서 켜 주세요</div>'}${f.map(b => row(nbG(b), b.n, `${b.f ? '폴더' : '노트북'}, 노트 ${nbIn(b).length}개 ${offS(nbIn(b).filter(offOf).reduce((a, x) => a + offSz(x), 0))}`, 'offF', b.id)).join('')}${n.map(x => row(`<span class="ng" style="--c:var(--text3)">${I('memo')}</span>`, nameOf(x), offS(offSz(x)), 'offN', x.id)).join('')}`, '']; };
Object.assign(ACT, { offl() { sheet({k:'off'}); }, offF(e) { offF(nbX(e.dataset.v)); }, offN(e) { offT(S.notes.find(n => n.id === e.dataset.v)); } });
{ const f = SH.set; SH.set = o => { const r = f(o), z = S.notes.filter(offOf); r[1] = r[1].replace(/<button class="opt" data-act="trOpen"/, `<button class="opt" data-act="offl"><span>오프라인 저장<small>${z.length ? `노트 ${z.length}개, ${offS(z.reduce((a, n) => a + offSz(n), 0))}` : '노트나 폴더의 점 세 개에서 켜요'}</small></span>${I('right', 's')}</button>$&`); return r; }; }

/* ---------- 노트의 … ---------- */
function nMenuG() {
  const n = nt(), D = n.k === 'dic', H = heads(L()), ud = jUd(L()).length, of = offOf(n);
  return [
    ['=', [['search', '찾기', () => sheet({k:'find', q:''})], ['copy', '복사', () => copyLs(L(), '노트를 복사했어요')], ['sort', '태그', () => tgOpen()], ['offl', of ? '저장됨' : '오프라인', () => offT(n), '', '', '', of]]],
    ['글 돕기', [['book', '성경 구절 넣기', () => ACT.bible(), '⌥V'], ['pen', '말로 고치기', () => ACT.say()], ['ai', 'AI에게 묻기', () => ACT.ask(), '⌥Q'], p2('file') && ['clip', '파일 붙이기', () => fPick(), '⇧⌥A'], ['drop', '내 색', () => sheet({k:'lex'})], S.ais.some(c => c.ns.includes(n.id)) && ['inbox', '이 노트의 AI 대화', () => { ACT.ais(); S.sheet.by = 'note'; S.sheet.c = (S.ais.find(c => c.ns.includes(n.id)) || {}).id; drawSheet(); }], ud > 0 && ['flag', `미정 ${ud}곳 모아 보기`, () => ACT.jUds(), '⌥I'], L().some(l => !l.h && autoH(l)) && ['chap', '큰 글씨를 제목 1로', () => ACT.bigs()]]],
    ['이 노트', [['books', '이동', () => ACT.nbPick(document.querySelector('.nbp'))], !D && !S.view && ['tpl', '템플릿으로 저장', () => ACT.tpl()], !D && ['memo', `종류: ${kindOf(n).n}`, () => ACT.kindSet()], ['gear', `서식: ${setOf(n).n}`, () => sheet({k:'sets'})], !S.view && ['hist', '버전 기록', () => histOpen(), '⌥H'],vsOn() && ['dup', '판 만들기', () => ACT.mkVer(), '⌥D'], n.vs.length > 1 && S.v > 0 && ['diff', S.diff ? '다른 곳 그만 보기' : '원본과 다른 곳', () => ACT.diff()], n.vs.length > 1 && S.v > 0 && ['trash', '이 판 지우기', () => ACT.delVer(), '', 'dng']]],
    ['보기', [H.length > 0 && ['list', olOpen() ? '목차 접어 두기' : '목차 보기', () => ACT.olT(), '⌥O'], H.length > 1 && ['cards', S.cards ? '한 장으로 보기' : '챕터 카드', () => ACT.cardsT(), '⌥K'], H.length > 1 && ['foldc', foldedAll() ? '모두 펼치기' : '모두 접기', () => ACT.foldAll(), '⇧⌥-'], ['lect', viewGapLabel(), () => { openView(); gpOpen(true); }], ['lnh', `편집 모드 줄 간격 ${lhN()}`, () => lhOpen(menu.from ? menu.from.r : menu.r)], ['wins', '창 배열', () => ACT.wins(), '⌥W']]],
    ...(['mon', 'drv', 'apn', 'gn'].some(p2) ? [['이어 쓰는 앱', [p2('mon') && [lgo('mon', 'inbox'), 'monday 열기', () => mOpen({}), '⇧⌥M'], p2('mon') && [lgo('mon', 'up'), 'monday로 보내기', () => mSendN(true)], p2('drv') && [lgo('drv', 'cloud'), 'Google 드라이브', () => sideOpen('drv'), '⇧⌥D'], p2('apn') && ['memo', '애플 메모로 보내기', () => ACT.apTo()], p2('gn') && ['up', '구글 노트북으로', () => gnOpen([S.id]), '⇧⌥G']].filter(Boolean)]] : []),
    ['내보내기', [['memo', '마크다운 (.md)', () => noteDownload('md')], ['memo', 'Docs (.docx)', () => noteDownload('docx')]]],
    ['복사와 도움말', [['lnk', '링크 복사', () => ACT.lkCopy()], ['hand', '손짓과 단축키', () => sheet({k:'guide'}), '⌥/']]]
  ];
}
ACT.noteMenu = e => gMenu(nMenuG(), e.getBoundingClientRect());

// 내보내기 전용 사본. 접힌 줄도 포함하고, 앱의 내부 식별자와 편집 이력은 싣지 않는다.
function exportRows(title, ls) {
  const parts = l => runs(l.t || '', l.m || '').map(([text, ch]) => {
    const y = un(ch), url = /^(https?:\/\/|mailto:|tel:|note:)/i.test(y.u || '') ? noteHref(y.u) : '';
    const color = y.c && RGB[y.c] ? RGB[y.c].map(v => v.toString(16).padStart(2,'0')).join('') : '';
    return {text:text === LGC && url ? url : text, bold:y.b, italic:y.i, color, url};
  });
  const out = [{h:1, parts:[{text:title}]}];
  function add(lines) {
    lines.forEach((l,i) => {
      const row = {lv:l.lv || 0, h:l.h === 't' ? 1 : l.h ? Math.min(6, +l.h + 1) : 0, parts:[]};
      if (l.x === 'tb') row.table = l.g.r.map(r => r.map(parts));
      else if (l.x === 'img') { row.image = l; row.caption = l.g.cap || '그림'; }
      else if (l.x === 'hr') row.parts = [{text:'────────'}];
      else if (l.x === 'ai') {
        const g = l.g;
        if (g.k === 'lk') row.parts = [{text:g.tx || g.u, url:/^(https?:\/\/|mailto:|tel:|note:)/i.test(g.u) ? noteHref(g.u) : ''}];
        else { out.push({parts:[{text:g.q || '',bold:true}]}); add(g.ls || []); return; }
      } else {
        row.prefix = l.b ? glyph(l,i,lines) + ' ' : '';
        row.dot = l.b === 1 || l.b === 2;
        row.parts = parts(l);
      }
      out.push(row);
    });
  }
  add(ls);
  return out;
}
function exportMarkdown(rows) {
  const safe = x => x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/[\\*_`[\]~|>]/g,'\\$&');
  const inline = parts => parts.map(p => {
    let x = safe(p.text);
    if (p.bold) x = '**' + x + '**';
    if (p.italic) x = '*' + x + '*';
    if (p.color) x = '<span style="color:#' + p.color + '">' + x + '</span>';
    return p.url ? '[' + x + '](<' + p.url.replace(/>/g,'%3E') + '>)' : x;
  }).join('');
  return rows.map(r => {
    if (r.table) {
      const lines = r.table.map(cells => '| ' + cells.map(c => inline(c).replace(/\n/g,'<br>')).join(' | ') + ' |');
      lines.splice(1,0,'|' + r.table[0].map(() => ' --- |').join(''));
      return '\n' + lines.join('\n') + '\n';
    }
    if (r.image) return r.src ? '![' + safe(r.caption) + '](' + r.src + ')' : safe('[' + r.caption + ']');
    const mark = r.dot ? '- ' : r.prefix || '', pad = (mark ? '  ' : '&nbsp;&nbsp;&nbsp;&nbsp;').repeat(r.lv || 0);
    return (r.h ? '#'.repeat(r.h) + ' ' : '') + pad + mark + inline(r.parts) + (r.h ? '\n' : '  ');
  }).join('\n') + '\n';
}

// DOCX 패키지의 ZIP 저장 방식. 사진은 이미 압축되어 있다.
function exportZip(files) {
  const enc = new TextEncoder(), chunks = [], directory = [];
  let offset = 0, size = 0;
  const crcTable = Array.from({length:256}, (_,v) => {
    for (let j=0;j<8;j++) v = (v >>> 1) ^ ((v & 1) ? 0xedb88320 : 0);
    return v;
  });
  const short = v => [v & 255, (v >>> 8) & 255], long = v => [...short(v), ...short(v >>> 16)];
  for (const [path, data] of Object.entries(files)) {
    const name = enc.encode(path), bytes = typeof data === 'string' ? enc.encode(data) : data;
    let crc = -1;
    for (const b of bytes) crc = crcTable[(crc ^ b) & 255] ^ (crc >>> 8);
    const header = [...short(20),0,0,0,0,0,0,33,0,...long(~crc),...long(bytes.length),...long(bytes.length),...short(name.length),0,0];
    const local = new Uint8Array([...long(0x04034b50),...header,...name]);
    const central = new Uint8Array([...long(0x02014b50),20,0,...header,...Array(10).fill(0),...long(offset),...name]);
    chunks.push(local,bytes); directory.push(central);
    offset += local.length + bytes.length; size += central.length;
  }
  const count = short(directory.length);
  const end = new Uint8Array([...long(0x06054b50),0,0,0,0,...count,...count,...long(size),...long(offset),0,0]);
  return new Blob([...chunks,...directory,end], {type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
function exportDocs(rows) {
  const files = {}, rels = [], ns = 'http://schemas.openxmlformats.org/', office = ns + 'officeDocument/2006/relationships';
  const xml = x => esc(String(x).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,''));
  function rel(kind,target,ext) {
    const id = 'rId' + (rels.length + 1);
    rels.push('<Relationship Id="'+id+'" Type="'+office+'/'+kind+'" Target="'+xml(target)+'"'+(ext ? ' TargetMode="External"' : '')+'/>');
    return id;
  }
  function run(p,h) {
    const props = (p.bold || h ? '<w:b/>' : '') + (p.italic ? '<w:i/>' : '') +
      (p.color || p.url ? '<w:color w:val="'+(p.color || '1668BC')+'"/>' : '') +
      (h ? '<w:sz w:val="'+(44-3*h)+'"/>' : '') + (p.url ? '<w:u w:val="single"/>' : '');
    const body = '<w:r><w:rPr>'+props+'</w:rPr><w:t xml:space="preserve">'+xml(p.text).replace(/\n/g,'</w:t><w:br/><w:t xml:space="preserve">')+'</w:t></w:r>';
    return p.url ? '<w:hyperlink r:id="'+rel('hyperlink',p.url,true)+'">'+body+'</w:hyperlink>' : body;
  }
  function picture(row) {
    if (!row.src) return run({text:'['+row.caption+']'});
    const n = rels.length+1, path = 'media/image'+n+'.png', id = rel('image',path);
    files['word/'+path] = Uint8Array.from(atob(row.src.split(',')[1]), ch => ch.charCodeAt(0));
    const scale = Math.min(9525, 5400000/row.w, 8000000/row.height);
    const dims = 'cx="'+Math.round(row.w*scale)+'" cy="'+Math.round(row.height*scale)+'"';
    return `<w:r><w:drawing><wp:inline><wp:extent ${dims}/><wp:docPr id="${n}" name="Image ${n}" descr="${xml(row.caption)}"/>
      <a:graphic><a:graphicData uri="${ns}drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="Image ${n}"/><pic:cNvPicPr/></pic:nvPicPr>
      <pic:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>
      <pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${dims}/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>
      </pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  }
  const body = rows.map(r => {
    if (r.table) {
      const borders = ['top','left','bottom','right','insideH','insideV'].map(k => '<w:'+k+' w:val="single" w:sz="4" w:color="AAAAAA"/>').join('');
      return '<w:tbl><w:tblPr><w:tblBorders>'+borders+'</w:tblBorders></w:tblPr><w:tblGrid>'+r.table[0].map(() => '<w:gridCol/>').join('')+'</w:tblGrid>'+
        r.table.map(cells => '<w:tr>'+cells.map(c => '<w:tc><w:p>'+c.map(p => run(p)).join('')+'</w:p></w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>';
    }
    const prop = '<w:ind w:left="'+((r.lv || 0)*360)+'"/>'+(r.h ? '<w:outlineLvl w:val="'+(r.h-1)+'"/>' : '');
    return '<w:p><w:pPr>'+prop+'</w:pPr>'+(r.image ? picture(r) : (r.prefix ? run({text:r.prefix}) : '') + r.parts.map(p => run(p,r.h)).join(''))+'</w:p>';
  }).join('');
  const relationships = s => '<Relationships xmlns="'+ns+'package/2006/relationships">'+s+'</Relationships>';
  files['_rels/.rels'] = relationships('<Relationship Id="rId1" Type="'+office+'/officeDocument" Target="word/document.xml"/>');
  files['word/_rels/document.xml.rels'] = relationships(rels.join(''));
  files['[Content_Types].xml'] = `<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`;
  files['word/document.xml'] = `<w:document xmlns:w="${ns}wordprocessingml/2006/main" xmlns:r="${office}" xmlns:wp="${ns}drawingml/2006/wordprocessingDrawing" xmlns:a="${ns}drawingml/2006/main" xmlns:pic="${ns}drawingml/2006/picture"><w:body>${body}<w:sectPr/></w:body></w:document>`;
  return exportZip(files);
}
async function noteDownload(ext) {
  try {
    const title = nameOf(nt()) || '노트', rows = exportRows(title,L()), uid = AC.uid;
    let missing = 0;
    for (const row of rows) if (row.image) {
      try {
        if (uid !== AC.uid) return;
        let canvas = imCv(row.image);
        if (!canvas) {
          const p = row.image.g.p, pic = PIC[p] || await picGet(p);
          if (pic.st) canvas = dwCv(pic.st,2);
          else {
            const img = new Image(), url = pic.u || URL.createObjectURL(pic.b);
            try { img.src = url; await img.decode(); canvas = imCv(row.image, img, pic); }
            finally { if (!pic.u) URL.revokeObjectURL(url); }
          }
        }
        row.w = canvas.width; row.height = canvas.height;
        row.src = canvas.toDataURL('image/png');
        if (!row.src.startsWith('data:image/png')) throw Error();
      } catch (_) { row.src = ''; missing++; }
    }
    if (uid !== AC.uid) return;
    const blob = ext === 'md' ? new Blob([exportMarkdown(rows)],{type:'text/markdown;charset=utf-8'}) : exportDocs(rows);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = title.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,75)+'.'+ext;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href),60000);
    if (missing) toast('그림 '+missing+'개를 불러오지 못해 설명만 넣었어요');
  } catch (_) { toast('파일을 만들지 못했어요'); }
}
