/* ---------- 버튼 기록 ----------
   HB 12/29 01:48 "앱에 내가 어느 버튼을 많이 썼는지 로그를 기록해서, 향후 버튼과 기능들 레이아웃 재배치 근거 자료로"
   · 세는 것은 횟수뿐이다. 노트의 글, 제목, 노트북 이름, 고른 낱말, 누른 시각은 적지 않는다. 이름은 앱이 처음부터 갖고 있던 말일 때만(usOwn) 적는다
   · S.us = {기기:{달:{자리|단추:횟수}}} · S.usn = {단추:이름}. 기기마다 칸이 달라 두 기기가 함께 써도 서로 덮지 않는다(engine.js 의 mergeVal 이 칸마다 합친다). 여섯 달치만
   · 단축키는 조합과 하는 일로(HB 12/31 '단축키도 모아줘'). 글쇠 하나만 친 글자는 세지 않는다(그림판의 도구 글쇠만). 끌기 손짓은 usg.js 가 센다
   · 누를 때는 기억에만 더하고(UB), 30분에 한 번이나 화면을 내릴 때 한꺼번에 적는다: 누르는 속도에 아무 영향이 없다
   자리: near 따라다니는 줄 · bar 위 도구 줄 · menu 메뉴 · sheet 창 · list 목록 · page 노트 · key 단축키 · ges 손짓 */
XK.push('us', 'usn', 'usx'); XR.push(() => { S.us = {}; S.usn = {}; S.usx = 0; }); if (!S.us) S.us = {}; if (!S.usn) S.usn = {};
let UB = {}, usT = 0, usK = 0, usZ = 'page'; const usDev = () => (lay() === 'one' ? 'p' : TOUCH ? 't' : 'c') + (typeof DEV0 === 'string' ? DEV0 : ''), USW = {near:'따라다니기', bar:'위 도구 줄', menu:'메뉴', sheet:'창', list:'목록', page:'노트', key:'단축키', ges:'손짓'};
let usSrc = null; const usOwn = t => { t = (t || '').trim(); if (!t || t.length > 22) return ''; if (usSrc === null) { usSrc = [...document.scripts].map(s => s.textContent).filter(x => x.length > 2e5).join('\n'); } return usSrc.includes(`'${t}'`) || usSrc.includes(`"${t}"`) || usSrc.includes(`>${t}<`) ? t : ''; };
const usZone = T => T.closest('#near,#ttb,#imb') ? 'near' : T.closest('.fmt') ? 'bar' : T.closest('#menuWrap') ? 'menu' : T.closest('#layer') ? 'sheet' : T.closest('.side') ? 'list' : 'page';
// 이름을 적어도 되는 단추: 노트나 노트북을 가리키는 것은 하는 일의 이름만
const USA = {ttE:'제목 고치기', rcT:'최근 노트', rcO:'최근 노트 열기', lhS:'줄 간격', lhK:'줄 간격 쓸 곳', lhX:'처음 줄 간격', 'tpo:m':'도구 펼치기와 접기', 'tpo:c':'글자색 칸', 'tpo:k':'형광펜 칸', 'tpo:f':'글꼴 칸', 'tpG:f':'글꼴 칸', 'tpG:s':'문단 서식 칸', ffPv:'예시 문장', aiHub:'옆에 열기', szT:'글자 크기 칸', coreT:'조사 빼기', plus:'넣기 칸', open:'노트 열기', chipV:'구절 넣기', chipOwn:'전에 쓴 본문 넣기', chipK:'개역개정 보기', tpG:'칸 열기', ffGo:'글꼴 고르기', szGo:'크기 고르기', szDrag:'크기 끌기', nrSt:'문단 서식 고르기', nrBu:'글머리 모양 고르기', word:'원어 노트 열기', fold:'접기, 펴기', close:'닫기', menuX:'메뉴 닫기', back:'목록으로', shBack:'앞 화면으로', done:'완료', tab:'목록 탭', look:'보기 바꾸기', 'tab:meet':'회의록 탭', 'phGoT:note':'폰 단추: 최근', 'phGoT:day':'폰 단추: 예배', 'phGoT:tag':'폰 단추: 태그', 'phGoT:meet':'폰 단추: 회의록', phFab:'폰 떠 있는 단추 열기', phBack:'폰: 노트북 목록으로', sqT:'폰 돋보기', 'picAl:l':'이미지 왼쪽 정렬', 'picAl:c':'이미지 가운데 정렬', 'picAl:r':'이미지 오른쪽 정렬', 'dwT:p':'손그림: 펜', 'dwT:h':'손그림: 형광펜', 'dwT:e':'손그림: 지우개', 'dwT:n':'손그림: 번호', 'dwT:i':'손그림: 이미지', lyM:'이미지와 글의 관계', mfO:'색으로 모아 보기', 'mfC:1':'색 모아 보기: 긴급', 'mfL':'회의 중만 보기', mfX:'색 모아 보기 끄기', bV:'성경 절 고르기', bB:'성경 책 고르기', bC:'성경 장 고르기', nb:'노트북 열기'};
function usAdd(z, k, n) { if (S.usx || S.view && z === 'page') return; const q = z + '|' + k; UB[q] = (UB[q] || 0) + 1; if (n && !S.usn[k]) S.usn[k] = n; if (!usT) usT = setTimeout(usPut, 18e5); }
function usPut() { clearTimeout(usT); usT = 0; const l = Object.keys(UB); if (!l.length) return; const d = usDev(), m = TODAY.slice(0, 7), D = S.us = {...S.us}, M = D[d] = {...D[d]}, o = M[m] = {...M[m]}; l.forEach(k => { o[k] = (o[k] || 0) + UB[k]; }); UB = {}; Object.keys(M).sort().reverse().slice(6).forEach(k => delete M[k]); save(); }
document.addEventListener('visibilitychange', () => { if (document.hidden) usPut(); }); window.addEventListener('pagehide', usPut);
document.addEventListener('keydown', () => { usK = Date.now(); }, true); document.addEventListener('pointerdown', e => { usK = 0; if (e.target.closest) usZ = usZone(e.target); }, true);
// 단축키: 창 맨 앞에서 들어(다른 곳이 멈춰 세워도 센다) 이름을 아는 것과 앱이 받아 간 것만 적는다
let usSc = 0; const USN = {'m|Enter':'쓰기 마침', 'm|KeyC':'복사', 'm|KeyX':'잘라내기', 'm|KeyV':'붙여넣기', 'sm|KeyV':'서식 없이 붙여넣기', 'm|KeyA':'모두 고르기'};
function usKeyOf(e) {
  const c = kEv(e), mod = e.ctrlKey || e.altKey || e.metaKey, w = c.replace(/^c(s?)\|/, '$1m|');
  if (e.code === 'Tab' && !mod) return e.target === ed ? [c, e.shiftKey ? '내어쓰기' : '들여쓰기'] : null;
  if (e.key === 'Escape' && !mod) return [c, '닫기'];
  if (!mod) return S.sheet && S.sheet.k === 'draw' && /^(Key|Digit)|^(Delete|Backspace)$/.test(e.code) ? [c, '손그림 글쇠', 1] : null;
  if (mtOn() && /^a\|Digit[1-9]$/.test(c)) return [c + ':mt', '회의록 색과 ON AIR'];
  const k = keyOf(e); if (k) { const n = k[5] || (KEYS.find(x => x[5] && x[0].slice(0, 5) === k[0].slice(0, 5) && x[2] === k[2]) || [])[5] || ''; return [c + ':' + kId(k), n.split('. ')[0]]; }
  const i = Object.keys(S.ik || {}).find(x => S.ik[x] === c); if (i) return [c + ':' + i, ((insAll().find(x => x[0] === i) || [])[2] || '넣기')];
  if (/^c\|Digit[1-9]$/.test(c)) return ['c|Digit', '번호 노트북', 0, '⌃1 ~ 9'];
  const n = FIX[w] || USN[w]; return n ? [c, n] : [c, '', 1];
}
window.addEventListener('keydown', e => {
  if (e.repeat || /^(Alt|Shift|Control|Meta|CapsLock)/.test(e.code) || !e.code || S.sheet && (S.sheet.cap || S.sheet.icap)) return; const q = usKeyOf(e); if (!q) return; const [c, n, only, lab] = q, put = () => { usSc = Date.now(); usAdd('key', 'k:' + c, `${lab || kStr(c.split(':')[0]).replace('Escape', 'Esc')}${n ? ' ' + n : ''}`); };
  if (only) setTimeout(() => { if (e.defaultPrevented) put(); }, 0); else put();
}, true);
{ const f = runOp; runOp = (k, w) => { if (!usK || Date.now() - usSc > 300) usAdd(usK && Date.now() - usK < 300 ? 'key' : usZ, 'op:' + k, ''); return f(k, w); }; }
{ const f = szEnd; szEnd = tap => { const m = szd && szd.m; f(tap); if (m) usAdd(usZ, 'szDrag', USA.szDrag); }; }
document.addEventListener('click', e => {
  const T = e.target; if (!T.closest || S.usx || holdOn || Date.now() - held < 250) return; const m = T.closest('[data-m]'), z = usZone(T); if (m) { const x = menu.l[+m.dataset.m], n = x && usOwn(x[1]); usAdd('menu', n ? 'm:' + n : 'm:그 밖', n || '메뉴의 그 밖의 줄'); return; }
  const b = T.closest('[data-act],[data-op]');
  // 하는 일의 표(data-act)가 없는 단추: 앱의 말이면 그 이름, 아니면 단추의 갈래 이름으로
  if (!b) { const o = T.closest('button,[role=button],[role=switch],[role=checkbox]'); if (!o || o.closest('#grip,.gps')) return; const n = usOwn(o.getAttribute('aria-label') || o.getAttribute('data-tip') || o.textContent), q = o.classList[0] || o.id; if (n || q) usAdd(z, 'b:' + (q || '') + (n ? ':' + n : ''), n || '그 밖의 단추'); return; }
  if (b.dataset.op) return; const a = b.dataset.act, D = b.dataset, own = D.id || D.nb || D.u || D.w; let v = !own && D.v && /^[a-z0-9]{1,5}$/i.test(D.v) && /^(tpo|tpG|nrIn|tab|look|tb|ffSc|szSc|nk|theme|nrSt|phGoT|mfC|picAl|dwT|dvT|ytTab|ntGo|winTab|ppK)$/.test(a) ? ':' + D.v : ''; usAdd(z, a + v, USA[a + v] ? USA[a + v] : own ? '' : usOwn(b.getAttribute('aria-label') || b.textContent) || USA[a] || '');
}, true);
/* 보기 */
const USD = [['', '모두'], ['p', '폰'], ['t', '패드'], ['c', '컴퓨터']], usOp = k => { const o = k.slice(3), c = +o.slice(1); return /^c\d$/.test(o) ? c ? '글자색 ' + PN[c] : '색 지우기' : /^k\d$/.test(o) ? c ? '형광펜 ' + PN[c] : '형광펜 지우기' : {bd:'굵게', it:'기울임', un:'밑줄', st:'취소선', og:'원어 모양', num:'번호', bul:'글머리', in:'들여쓰기', out:'내어쓰기', nx:'이어 쓰기', hd:'제목', sm:'작게', lg:'크게'}[o] || o; };
const usName = k => k.startsWith('op:') ? usOp(k) : S.usn[k] || USA[k] || k;
const USK = [['', '모두'], ['b', '단추'], ['t', '도구'], ['k', '단축키'], ['g', '손짓']], usKind = q => { const z = q.slice(0, q.indexOf('|')); return z === 'key' ? 'k' : z === 'ges' ? 'g' : z === 'bar' || z === 'near' || q.includes('|op:') ? 't' : 'b'; };
function usSum(d, kd) { const o = {}; Object.entries(S.us).forEach(([k, M]) => { if (!d || k[0] === d) Object.values(M).forEach(m => Object.entries(m).forEach(([q, n]) => { o[q] = (o[q] || 0) + n; })); }); return Object.entries(o).filter(x => !kd || usKind(x[0]) === kd).sort((a, b) => b[1] - a[1]); }
SH.use = o => { usPut(); const l = usSum(o.d, o.g), t = l.reduce((a, x) => a + x[1], 0), mx = l.length ? l[0][1] : 1; return ['버튼 기록', `<button class="opt" data-act="usT" role="switch" aria-checked="${!S.usx}"><span>기록하기<small>누른 횟수만 세어요. 노트의 글과 제목은 적지 않아요</small></span><i class="sw"></i></button>${seg('usD', USD, o.d || '')}<div style="margin-top:8px">${seg('usG', USK, o.g || '')}</div><div class="usl">${l.slice(0, 200).map(([k, n], i) => { const [z, q] = [k.slice(0, k.indexOf('|')), k.slice(k.indexOf('|') + 1)]; return `<div class="usr"><i>${i + 1}</i><span><b>${esc(usName(q))}</b><small>${USW[z] || z}</small><u style="width:${Math.max(2, n / mx * 100).toFixed(1)}%"></u></span><em>${n}</em></div>`; }).join('') || '<div class="addr">아직 기록이 없어요.<br>쓰시는 동안 저절로 쌓여요</div>'}</div>`, l.length ? `<div style="display:flex;gap:8px"><button class="btn sec" data-act="usX">지우기</button><button class="btn pri" style="flex:1" data-act="usC">표로 복사 <small style="opacity:.7">${t}번</small></button></div>` : '']; };
Object.assign(ACT, {
  useO() { sheet({k:'use', d:'', g:''}); }, usD(e) { segGo(e); const o = S.sheet; o.d = e.dataset.v; setTimeout(() => S.sheet === o && drawSheet(), calm() ? 0 : 240); }, usG(e) { segGo(e); const o = S.sheet; o.g = e.dataset.v; setTimeout(() => S.sheet === o && drawSheet(), calm() ? 0 : 240); }, usT() { usPut(); S.usx = S.usx ? 0 : 1; drawSheet(); save(); },
  usC() { const rows = usSum(S.sheet.d, S.sheet.g).map(([k, n]) => [usName(k.slice(k.indexOf('|') + 1)), USW[k.slice(0, k.indexOf('|'))] || '', n]), h = ['버튼', '자리', '횟수']; copyRaw([h, ...rows].map(r => r.join('\t')).join('\n'), `<table>${[h, ...rows].map(r => `<tr>${r.map(c => `<td>${esc(String(c))}</td>`).join('')}</tr>`).join('')}</table>`, '버튼 기록을 복사했어요'); },
  usX() { const w = S.us; S.us = {}; UB = {}; drawSheet(); save(); toast('버튼 기록을 지웠어요', ['되돌리기', () => { S.us = w; if (S.sheet && S.sheet.k === 'use') drawSheet(); save(); }]); }
});
{ const f = SH.set; SH.set = o => { const r = f(o); r[1] = r[1].replace(/<button class="opt" data-act="guide"/, `<button class="opt" data-act="useO"><span>버튼 기록<small>어느 단추와 도구, 단축키를 얼마나 쓰는지. 배치를 고칠 때 근거로</small></span>${I('right', 's')}</button>$&`); return r; }; }
