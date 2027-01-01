
/* ---------- 노트 탭: 한 창에서 노트 여러 개 (v1228-8) ----------
   S.ot = 한 창에 열린 노트들 [{id, v:판, y:읽던 자리}], S.tk = 지금 탭. 둘이 안 되면 null 이고 화면은 지금까지와 똑같다.
   창 배열(S.wm)과 한 몸이다: 여러 창으로 펼치면 탭들이 창으로 나뉘어 들어가고(arrange), 한 창으로 돌아오면 다시 탭으로 모인다(otGather). 그래서 S.wm 이 있을 때 S.ot 는 늘 null 이다
   맥과 아이패드는 글 위에 얇은 탭 줄(#nts), 폰은 위 막대의 네모 숫자(.ntc)를 누르면 열린 노트 목록. 종이 위의 판 탭과는 자리도 모양도 다르다
   S.ntm = 노트 안에서 새 노트를 만들 때: 'ask' 묻기 | 'one' 단독탭 | 'multi' 멀티탭 */
if (S.ot === undefined) S.ot = null; S.tk = S.tk || 0; if (!S.ntm) S.ntm = 'ask'; XK.push('ot', 'tk', 'ntm'); XR.push(() => { S.ot = null; S.tk = 0; S.ntm = 'ask'; });
const NTM = [['ask', '묻기'], ['one', '단독탭'], ['multi', '멀티탭']], otN = t => S.notes.find(n => n.id === t.id);
// 떠나기 전에 지금 탭의 자리를 적어 둔다
function otKeep() { const t = S.ot && !S.wm && S.ot[S.tk]; if (t && t.id === S.id) { t.v = S.v; if (S.scr === 'note' || lay() !== 'one') t.y = main.scrollTop; } }
// id 가 다른 탭에 열려 있으면 그 탭, 아니면 지금 탭을 그 노트로 바꾸고 null
function otAt(id) { if (!S.ot || S.wm) return null; otKeep(); const j = S.ot.findIndex(t => t.id === id); if (j < 0) { S.ot[S.tk] = {id, v:0, y:0}; return null; } if (id === S.id) return null; S.tk = j; return S.ot[j]; }
// 그릴 때마다 맞춘다: 지워진 노트는 빠지고, 하나만 남으면 탭이 사라진다
function otSync() { if (!S.ot) return; if (S.wm) { S.ot = null; return; } S.ot = S.ot.filter(otN); const j = S.ot.findIndex(t => t.id === S.id); if (j >= 0) S.tk = j; else if (S.ot.length) { S.tk = Math.min(S.tk, S.ot.length - 1); S.ot[S.tk] = {id:S.id, v:S.v, y:0}; } if (S.ot.length < 2) { S.ot = null; S.tk = 0; } }
// 지울 노트를 탭에서 빼고, 그것이 지금 탭이었으면 다음에 볼 탭을 준다
function otDrop(id) { if (!S.ot || S.wm) return null; const j = S.ot.findIndex(t => t.id === id); if (j < 0) return null; const was = j === S.tk; S.ot.splice(j, 1); if (j < S.tk || S.tk >= S.ot.length) S.tk = Math.max(0, S.tk - 1); return was ? S.ot[S.tk] : null; }
function otNew(id) {
  if (S.wm) { const W = S.wm, i = W.h; if (openIds().includes(id) || i < 0) { openNote(id); return; } if (S.edit) endEdit(); const w = W.w[i]; w.tabs.push({id, v:0}); w.k = w.tabs.length - 1; w.y = 0; W.h = -1; S.scr = 'note'; host(i); fit(); return; }
  if (id === S.id) { if (S.scr !== 'note') { S.scr = 'note'; fit(); drawList(); } return; } if (!S.ot) { S.ot = [{id:S.id, v:S.v, y:0}]; S.tk = 0; } otKeep(); if (!S.ot.some(t => t.id === id)) S.ot.splice(S.tk + 1, 0, {id, v:0, y:0}); openNote(id);
}
function otX(j) { if (!S.ot || !S.ot[j]) return; const on = j === S.tk, sc = S.scr, n = otDrop(S.ot[j].id); if (on && n) { S.edit && endEdit(); openNote(n.id); S.scr = sc; fit(); } else { if (S.ot.length < 2) S.ot = null; jClean(S.id); otDraw(); drawList(); save(); } }
function otOnly(j) { const t = S.ot && S.ot[j]; if (!t) return; const was = S.ot.map(x => ({...x})), k = S.tk; otKeep(); if (j !== S.tk) openNote(t.id); S.ot = null; S.tk = 0; otDraw(); drawList(); save(); toast(`다른 탭 ${was.length - 1}개를 닫았어요`, ['되돌리기', () => { if (S.wm) return; S.ot = was; S.tk = k; otSync(); otDraw(); drawList(); save(); }]); }
function otStep(d) { if (S.wm) { const w = S.wm.w[S.wm.a], n = w.tabs.length; if (n > 1) ACT.winTab({dataset:{w:S.wm.a, v:(w.k + d + n) % n}}); return; } if (S.ot) openNote(S.ot[(S.tk + d + S.ot.length) % S.ot.length].id); }
// 여러 창 -> 한 창: 창에 있던 노트가 모두 탭이 된다. 성경이나 monday 창은 닫힌다
function otGather() {
  const W = S.wm; if (!W) return; if (S.edit) endEdit(); wSave(); const was = {w:W.w.map(w => ({...w, tabs:w.tabs.map(t => ({...t}))})), tree:JSON.parse(JSON.stringify(W.tree)), free:W.free, a:W.a, p:W.p}, sd = S.side, ts = []; W.w.forEach(w => w.tabs.forEach(t => { if (otN(t) && !ts.some(x => x.id === t.id)) ts.push({id:t.id, v:t.v, y:t.id === (cur(w) || {}).id ? w.y || 0 : 0}); }));
  wmOff(undefined, 0, ts); toast(ts.length > 1 ? `노트 ${ts.length}개를 탭으로 모았어요` : '한 창으로 돌아왔어요', ['되돌리기', () => { S.wm = {...was, h:-1}; S.side = sd; S.scr = 'note'; fit(); const k = was.w[was.a].t === 'note' ? was.a : was.w.findIndex(w => w.t === 'note'); if (k >= 0) host(k); S.wm.a = was.a; dk(); save(); }]);
}
/* 그리기 */
const otName = t => { const n = otN(t); return n ? nameOf(n) || '새 노트' : ''; };
function otDraw() {
  const e = $('nts'), on = !!S.ot && !S.wm, row = on && lay() !== 'one'; shell.classList.toggle('tbs', row);
  if (row) { const h = `<div class="ntw">${S.ot.map((t, j) => `<div class="nt1${j === S.tk ? ' on' : ''}" data-j="${j}"><button role="tab" data-act="otGo" data-v="${j}" aria-selected="${j === S.tk}" title="${esc(otName(t))}">${km(otN(t))}<span>${esc(otName(t))}</span></button><button class="ntx" data-act="otX" data-v="${j}" aria-label="${esc(otName(t))} 탭 닫기">${I('x', 's')}</button></div>`).join('')}</div><button class="ib ntp" data-act="otAdd" aria-label="탭으로 더 열기" ${tip('탭으로 더 열기')}>${I('plus', 's')}</button>`;
    if (e._h !== h) { const w = e.querySelector('.ntw'), x = w ? w.scrollLeft : 0; e.innerHTML = h; e._h = h; const q = e.querySelector('.ntw'); q.scrollLeft = x; const c = q.querySelector('.on'); if (c && c.scrollIntoView) c.scrollIntoView({block:'nearest', inline:'nearest'}); } } else if (e._h) { e.innerHTML = ''; e._h = ''; }
  e.hidden = !row; const b = $('bar').querySelector('.b1'), c = b && b.querySelector('.ntc'), m = b && b.querySelector('[data-act="noteMenu"]'); if (c) c.remove(); if (b && m && on && lay() === 'one') m.insertAdjacentHTML('beforebegin', `<button class="ib ntc" data-act="otList" aria-label="열린 노트 ${S.ot.length}개"><i>${S.ot.length}</i></button>`);
}
{ const f = renderBar; renderBar = (...a) => { otSync(); const r = f(...a); otDraw(); return r; }; const g = fit; let k = ''; fit = (...a) => { g(...a); const n = lay() + !!S.wm; if (n !== k) { k = n; otDraw(); } else shell.classList.toggle('tbs', !!S.ot && !S.wm && lay() !== 'one'); }; }
// 제목을 고치면 탭 이름도 따라온다
$('doc').addEventListener('input', e => { if (e.target.id === 'ttl') setTimeout(otDraw, 0); });
/* 더 열기와 열린 노트 목록 */
const otMore = k => { const on = S.ot ? S.ot.map(t => t.id) : [S.id]; return S.notes.filter(n => !on.includes(n.id) && n.k !== 'dic' && !jEmpty(n) && !isGhost(n) && !(nbOf(n) || {}).arc).sort((a, b) => a.up < b.up ? 1 : -1).slice(0, k); };
SH.ntl = () => { const T = S.ot || [{id:S.id}], m = otMore(6), nb = n => (nbOf(n) || {n:''}).n; return [S.ot ? `열린 노트 ${T.length}` : '한 창 (탭)', `${S.ot ? '' : '<div class="lbl">아래에서 노트를 누르면 이 노트와 함께 탭으로 열려요</div>'}<div class="ntls">${T.map((t, j) => { const n = otN(t); return n ? `<div class="ntlr${t.id === S.id ? ' on' : ''}"><button data-act="otPick" data-v="${j}"${t.id === S.id ? ' aria-current="true"' : ''}>${km(n)}<span><b>${esc(otName(t))}</b>${nb(n) ? `<small>${esc(nb(n))}</small>` : ''}</span></button>${S.ot ? `<button class="ib" data-act="otXs" data-v="${j}" aria-label="${esc(otName(t))} 탭 닫기">${I('x', 's')}</button>` : ''}</div>` : ''; }).join('')}</div>${m.length ? `<div class="lbl">탭으로 더 열기</div>${m.map(n => `<button class="opt nto" data-act="otPlus" data-id="${n.id}">${I('plus', 's')}<span>${esc(nameOf(n))}</span></button>`).join('')}` : ''}`, `<div style="display:flex;gap:8px">${S.ot ? '<button class="btn sec" data-act="otOne">이 노트만 남기기</button>' : ''}<button class="btn pri" style="flex:1" data-act="otBlank">새 노트</button></div>`]; };
/* 새 노트를 어떻게 열까요 */
const ntPic = m => `<svg class="ntg" viewBox="0 0 96 62" aria-hidden="true"><rect class="a" x="1" y="1" width="94" height="60" rx="8"/>${m ? '<path class="b" d="M1 17V9a8 8 0 0 1 8-8h78a8 8 0 0 1 8 8v8z"/><rect class="d" x="7" y="5.500" width="36" height="8" rx="3"/><path class="c" d="M42 17a4 4 0 0 0 4-4V9a4 4 0 0 1 4-4h32a4 4 0 0 1 4 4v4a4 4 0 0 0 4 4z"/>' : ''}<path class="e" d="M14 ${m ? 30 : 20}h30M14 ${m ? 39 : 31}h60M14 ${m ? 48 : 41}h48"/></svg>`;
SH.ntq = o => [`새 노트를 어떻게 열까요`, `<div class="ntq"><button data-act="ntGo" data-v="one">${ntPic(0)}<b>단독탭</b><small>${S.ot || S.wm ? '지금 노트만 닫고 그 자리에' : '지금 노트는 닫고 새 노트만'}</small></button><button data-act="ntGo" data-v="multi">${ntPic(1)}<b>멀티탭</b><small>지금 노트도 그대로 두고 탭으로</small></button></div>`, `<button class="ntk" data-act="ntNo" role="checkbox" aria-checked="${!!o.no}"><i>${I('check', 's')}</i><span>그만 묻기<small>설정에서 바꿀 수 있어요</small></span></button>`];
// 노트북 nb 안에 빈 노트를 만들어 연다. 원어 사전 노트북이면 낱말 노트
function ntMake(multi, nb) {
  const b = nb && nbX(nb), k = b && b.k === 'dic' ? 'dic' : 'etc', n = {id:noteId(), k, day:'', date:TODAY, nb:b ? b.id : null, up:TODAY + 'T23:59', title:'', en:'', ref:'', vs:[{n:'원본', ls:TPL[k]()}]}; if (k === 'dic') Object.assign(n, {tr:'', ko:'', or:'', lang:'', st:''});
  if (S.sheet) closeSheet(); nbUse(n.nb); S.notes.push(n); nnSet(n); renderSide(); if (multi) otNew(n.id); else openNote(n.id); const t = $('ttl'); if (t) setTimeout(() => {
    if (!t.isConnected || document.activeElement === t || S.edit || S.view) return;
    t.focus({preventScroll:true}); ttEnd(t);
  }, TOUCH ? 0 : 60);
}
const ntAsk = nb => { if (S.edit) endEdit(); if (S.ntm === 'ask') sheet({k:'ntq', nb, no:0}); else ntMake(S.ntm === 'multi', nb); };
Object.assign(ACT, {
  otGo(e) { const j = +e.dataset.v, t = S.ot && S.ot[j]; if (!t) return; if (j !== S.tk) { openNote(t.id); return; } menu([['pen', '제목 고치기', () => ttTab(e)], lay() !== 'one' && ['view', '이 노트를 옆 창으로', () => otSplit(j)], ['only', '이 탭만 남기기', () => otOnly(j)], '-', ['x', '탭 닫기', () => otX(j), '⇧⌥W']], e.getBoundingClientRect()); },
  otX(e) { otX(+e.dataset.v); }, otAdd(e) { menu([['plus', '새 노트', () => ntMake(1, nt().nb)], '-', ...otMore(7).map(n => [km(n), nameOf(n), () => otNew(n.id)])], e.getBoundingClientRect()); }, otList() { if (S.edit) endEdit(); sheet({k:'ntl'}); },
  otPick(e) { const t = (S.ot || [{id:S.id}])[+e.dataset.v]; closeSheet(); if (t && t.id !== S.id) openNote(t.id); }, otXs(e) { otX(+e.dataset.v); if (S.ot) drawSheet(); else closeSheet(); }, otPlus(e) { const {id} = e.dataset; closeSheet(); otNew(id); }, otOne() { closeSheet(); otOnly(S.tk); }, otBlank() { ntMake(1, nt().nb); },
  ntGo(e) { const o = S.sheet, m = e.dataset.v; if (o.no) { S.ntm = m; save(); } ntMake(m === 'multi', o.nb); }, ntNo(e) { S.sheet.no = S.sheet.no ? 0 : 1; e.setAttribute('aria-checked', String(!!S.sheet.no)); }, ntmT(e) { S.ntm = e.dataset.v; segGo(e); save(); }
});
// 탭 하나를 옆 창으로 떼어 낸다. 나머지는 왼쪽 창의 탭으로 남는다
function otSplit(j) { otKeep(); const ts = S.ot.slice(), t = ts.splice(j, 1)[0]; if (!ts.length) return; arrange(PRE[0], [ts[0].id, t.id]); }
{ const f = SH.set; SH.set = o => { const r = f(o); r[1] += seg('ntmT', NTM, S.ntm); return r; }; }
// 마우스 가운데 단추: 목록에서는 새 탭으로 열기, 탭에서는 닫기
document.addEventListener('auxclick', e => { if (e.button !== 1 || S.view || S.sheet) return; const t = e.target.closest('.nt1'), r = e.target.closest('.row[data-id]'); if (t) { e.preventDefault(); otX(+t.dataset.j); } else if (r && side.contains(r)) { e.preventDefault(); otNew(r.dataset.id); } });
