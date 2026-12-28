/* ---------- 폰 도구 틀의 작은 판, 형광펜, 번호 다시 시작, 갈래가 있는 … 메뉴, 오프라인 저장, 이어 둔 앱의 로고 (12/27) ----------
   좁은 화면의 도구 틀은 한 줄이다: 서식 · 글자색 동그라미 · 형광펜 · 글머리 · 크기 · 굵게 · 더보기. 동그라미와 더보기는 틀 바로 아래에 작은 판을 편다(.tpop). 판은 틀 안에 있어 눌러도 키보드가 내려가지 않는다 */
if (!S.hl) S.hl = 6; if (!S.off) S.off = {n:{}, f:P2 ? {b1:1} : {}}; XK.push('hl', 'off'); XR.push(() => { S.hl = 6; S.off = {n:{}, f:{b1:1}}; });
var tpk = '';
function tpX() { if (!tpk) return; tpk = ''; const e = $('tpop'); if (e) { e.hidden = true; e.innerHTML = ''; } document.querySelectorAll('.fmt [data-act="tpo"]').forEach(b => b.setAttribute('aria-expanded', 'false')); }
const tpBtn = (a, ic, n, x = '') => `<button class="tpb" ${a} ${x}>${ic[0] === '<' ? ic : I(ic)}<span>${n}</span></button>`;
function tpHtml(k) {
  const s = sel(), l = L()[s.a[0]] || {}, sg = nt().k === 'dic' || S.edit && flat(s) && !l.t ? 0 : (sugAt(L(), s)[0] || [])[3];
  if (k === 'c') return `<div class="tpc">${PO.map(c => `<button class="pc${c === sg ? ' us' : ''}" data-op="c${c}" style="--c:${C(c)}" aria-label="${PN[c]}${c === sg ? ', 제안 색' : ''}"><i></i></button>`).join('')}<button class="pc clr" data-op="c0" aria-label="색, 크기, 굵게 모두 지우기">${I('x', 's')}</button></div><div class="tpn">${sg ? '큰 동그라미가 이 낱말의 내 색이에요' : '꾹 누르면 줄 전체에 칠해요'}</div>`;
  if (k === 'k') return `<div class="tpc hh">${PO.map(c => `<button class="pc" data-op="k${c}" style="--c:var(--h${c})" aria-label="형광펜 ${PN[c]}"><i></i></button>`).join('')}<button class="pc clr" data-op="k0" aria-label="형광펜 지우기">${I('x', 's')}</button></div><div class="tpn">글자색 위에 겹쳐 칠할 수 있어요. 꾹 누르면 줄 전체예요</div>`;
  if (k === 'q') return ttFlH();
  const N = l.b === 5, al = alOf(l) || 'l', c = nt().k === 'dic' ? 0 : suggest(L()).length;
  return `<div class="tpg">${tpBtn('data-op="in"', 'ind', '들여쓰기')}${tpBtn('data-op="out"', 'outd', '내어쓰기')}${tpBtn('data-op="num"', 'num', '번호')}${N && numLb(s.a[0]) ? tpBtn('data-act="numRe"', 'nre', numLb(s.a[0])) : tpBtn('data-act="insHr"', 'line', '가로줄')}</div>
  <div class="tpg">${tpBtn('data-op="it"', '<i class="gi">I</i>', '기울임')}${tpBtn('data-op="un"', '<i class="gu">U</i>', '밑줄')}${tpBtn('data-op="st"', '<i class="gs">S</i>', '취소선')}${tpBtn('data-op="og"', '<span class="fi c7">원어</span>', '원어 모양')}</div>
  <div class="tpg">${tpBtn('data-act="alT" id="alb2"', al === 'c' ? 'alC' : al === 'r' ? 'alR' : 'alL', '정렬')}${tpBtn('data-act="lkIn"', 'lnk', '링크')}${tpBtn('data-op="nx"', 'cont', '이어 쓰기')}${tpBtn('data-act="plus"', 'plus', '넣기')}</div>
  <div class="tpg one"><button class="tpb ffw" data-act="tpo" data-v="f"><span>글꼴</span><b>${(pvUse(), pvH(ffAt(l, (r => r.length ? un(L()[r[0][0]].m[r[0][1]]) : {})(spots(L(), s))), 0))}</b>${I('right', 's')}</button></div>
  <div class="tpr">${c ? `<button data-act="paintAll">${I('drop', 's')}내 색 칠하기 <small>${c}</small></button>` : ''}<button class="sw2" data-act="coreT" aria-pressed="${S.core}"><i></i>조사 빼기</button><button data-act="tools">${I('gear', 's')}도구 줄 <small>${(TBS.find(x => x[0] === S.tb) || TBS[0])[1]}</small></button></div>`;
}
function tpDraw(k) { const e = $('tpop'); tpk = k; e.className = 'tpop t' + k; e.innerHTML = tpHtml(k); e.hidden = false; document.querySelectorAll('.fmt [data-act="tpo"]').forEach(b => b.setAttribute('aria-expanded', String(b.dataset.v === k))); if (/\b(wide|mid)\b/.test(pane.className)) { const b = document.querySelector(`.fmt [data-act="tpo"][data-v="${k}"]`), F = $('fmt').getBoundingClientRect(), r = b.getBoundingClientRect(); e.style.left = Math.max(8, Math.min(r.left - F.left - 20, F.width - (k === 'f' || k === 'm' ? 368 : 428))) + 'px'; e.style.right = 'auto'; } else e.style.left = e.style.right = ''; }
// 커서 자리의 색을 동그라미와 형광펜 단추에 보여 준다
function tpSync(k) { const a = document.querySelector('.fmt .tcb'), h = document.querySelector('.fmt .hlb'), q = hlOf(k); if (a) { a.style.setProperty('--c', k.c ? C(k.c) : 'transparent'); a.classList.toggle('no', !k.c); } if (h) { h.style.setProperty('--c', `var(--h${q || S.hl || 6})`); h.setAttribute('aria-pressed', String(!!q)); } }
{ const f = runOp; runOp = (k, w) => { const was = tpk, r = f(k, w); if (was && /^[ck]$/.test(was)) tpX(); else if (was === 'm' && tpk) tpDraw('m'); if (k[0] === 'k') save(); if ($('fmt') && S.edit) sync(); return r; }; }
// 번호: 여기서 1 부터, 아니면 앞 번호에 이어서. 단추 하나가 지금 할 수 있는 쪽을 말한다
const numLb = i => { const l = L()[i]; if (!l || l.b !== 5) return ''; const p = nBefore(L(), i) >= 0; return numOf(L(), i) !== 1 ? '1부터 다시' : p ? '앞 번호에 잇기' : ''; };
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
Object.assign(GIC, {'글 돕기':['pen', 8], '이 노트':['drop', 1], '이어 쓰는 앱':['lnk', 3], '복사와 도움말':['copy', 9], 자리:['fold', 2], '넣어 두기와 지우기':['box', 9], 번호:['check', 6], '이 줄의 모양':['drop', 1], '이 노트북':['nb', 2], '이 폴더':['fold', 2], '이 영상':['play', 1], 모양:['img2', 2], '복사와 지우기':['copy', 9]});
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
const LOGO = {drv:'', mon:'', monD:''};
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
    ['=', [['search', '찾기', () => sheet({k:'find', q:''})], D ? ['copy', '복사', () => copyLs(L(), '노트를 복사했어요')] : ['send', '보낼 글', () => jSend()], ['sort', '태그', () => tgOpen()], ['offl', of ? '저장됨' : '오프라인', () => offT(n), '', '', '', of]]],
    ['글 돕기', [['book', '성경 구절 넣기', () => ACT.bible(), '⌥V'], ['ai', 'AI에게 묻기', () => ACT.ask(), '⌥Q'], p2('file') && ['clip', '파일 붙이기', () => fPick(), '⇧⌥A'], ['drop', '내 색', () => sheet({k:'lex'})], S.ais.some(c => c.ns.includes(n.id)) && ['inbox', '이 노트의 AI 대화', () => { ACT.ais(); S.sheet.by = 'note'; S.sheet.c = (S.ais.find(c => c.ns.includes(n.id)) || {}).id; drawSheet(); }], ud > 0 && ['flag', `미정 ${ud}곳 모아 보기`, () => ACT.jUds(), '⌥I'], L().some(l => !l.h && autoH(l)) && ['chap', '큰 글씨를 제목 1로', () => ACT.bigs()]]],
    ['이 노트', [['nb', '노트북 옮기기', () => ACT.nbPick(document.querySelector('.nbp'))], !D && ['memo', `종류: ${kindOf(n).n}`, () => ACT.kindSet()], ['gear', `서식: ${setOf(n).n}`, () => sheet({k:'sets'})], vsOn() && ['dup', '판 만들기', () => ACT.mkVer(), '⌥D'], n.vs.length > 1 && S.v > 0 && ['diff', S.diff ? '다른 곳 그만 보기' : '원본과 다른 곳', () => ACT.diff()], n.vs.length > 1 && S.v > 0 && ['trash', '이 판 지우기', () => ACT.delVer(), '', 'dng']]],
    ['보기', [H.length > 0 && ['list', olOpen() ? '목차 접어 두기' : '목차 보기', () => ACT.olT(), '⌥O'], H.length > 1 && ['cards', S.cards ? '한 장으로 보기' : '챕터 카드', () => ACT.cardsT(), '⌥K'], H.length > 1 && ['foldc', foldedAll() ? '모두 펼치기' : '모두 접기', () => ACT.foldAll(), '⇧⌥-'], ['wins', '창 배열', () => ACT.wins(), '⌥W']]],
    ...(P2 ? [['이어 쓰는 앱', [[lgo('mon', 'inbox'), 'monday 열기', () => mOpen({}), '⇧⌥M'], [lgo('mon', 'up'), 'monday로 보내기', () => mSendN(true)], [lgo('drv', 'cloud'), 'Google 드라이브', () => sideOpen('drv'), '⇧⌥D'], ['memo', '애플 메모로 보내기', () => ACT.apTo()], ['up', '구글 노트북으로', () => gnOpen([S.id]), '⇧⌥G']]]] : []),
    ['복사와 도움말', [!D && ['copy', '노트 복사', () => copyLs(L(), '노트를 복사했어요'), '⇧⌥C'], ['lnk', '링크 복사', () => ACT.lkCopy()], !D && !n.day && ['dup', '이 글로 새로 쓰기', () => jFrom(n.id)], ['hand', '손짓과 단축키', () => sheet({k:'guide'}), '⌥/']]]
  ];
}
ACT.noteMenu = e => gMenu(nMenuG(), e.getBoundingClientRect());
