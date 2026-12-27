/* ---------- 성경 본문 (개역한글) ----------
   저장소의 bible/krv(책마다 한 파일)를 받아 쓴다. 여는 책부터 받고, 나머지는 한가할 때 하나씩 받아 둔다(인터넷 없이도 열리게. 파일은 sw.js 가 기기에 남긴다)
   개역개정은 여기에도 저장소에도 없다: 대한성서공회 페이지를 열고, 글은 HB 가 복사해 붙인다 */
const BIBP = {}, BIBE = {}; let bibN = 0, bibT;
function bibNeed(b) {
  if (BT[b]) return Promise.resolve(true); if (BIBP[b]) return BIBP[b]; delete BIBE[b];
  return BIBP[b] = fetch(`../bible/krv/${String(b).padStart(2, '0')}.json`).then(r => { if (!r.ok) throw r.status; return r.json(); }).then(d => { if (!d || !Array.isArray(d.c) || d.c.length !== BK[b - 1][2]) throw 'shape'; const o = {}; d.c.forEach((v, i) => { o[i + 1] = v; }); BT[b] = o; bibN++; delete BIBP[b]; bibSeen(b); return true; }).catch(() => { delete BIBP[b]; BIBE[b] = 1; bibSeen(b); return false; });
}
// 받은 책을 기다리던 자리만 다시 그린다. 글 쓰는 자리(#ed)는 건드리지 않는다
function bibSeen(b) {
  clearTimeout(bibT); const o = S.sheet; if (o && (o.k === 'bible' && o.b === b || o.k === 'ref' && o.r.b === b) && !(document.activeElement && document.activeElement.id === 'bq')) drawSheet();
  bibT = setTimeout(() => { if (S.wm && S.wm.w.some(w => w.t === 'bible' && (w.b === b || w.q)) && !(document.activeElement && document.activeElement.dataset && document.activeElement.dataset.bq !== undefined)) dk(); if (!S.sheet && !$('rl').closest('[hidden]')) renderOl(); }, 60);
}
const bibNo = b => { if (!BIBE[b]) bibNeed(b); return BIBE[b] ? `<div class="bibw">${BK[b - 1][0]} 본문을 받지 못했어요<button class="btn sec" data-act="bibRe" data-b="${b}">다시 받기</button></div>` : `<div class="bibw">${BK[b - 1][0]} 본문을 불러오는 중이에요</div>`; };
const bibAll = () => bibN < 66 ? `66권 가운데 ${bibN}권에서 찾아요. 나머지는 받는 중이에요` : '성경 66권에서 찾아요';
function bibThen(r, k) {   // 본문이 아직 없으면 받은 다음 그 자리에 넣는다. 그 사이 다른 노트로 갔거나 줄이 없어졌으면 넣지 않는다
  const id = S.id, v = S.v, i = k === undefined ? sel().a[0] : k, l = L()[i] && L()[i].i; if (BT[r.b]) { toast(`${refName(r)}은\n성경에 없는 장절이에요`); return; } toast('본문을 불러오는 중이에요');
  bibNeed(r.b).then(ok => { if (!ok) { toast('본문을 받지 못했어요\n인터넷 연결을 확인해 주세요'); return; } const n = L().findIndex(x => x.i === l); if (S.id !== id || S.v !== v || n < 0 || S.view || S.sheet) { toast('본문을 받았어요\n다시 눌러 주세요'); return; } if (hasCh(r.b, r.c)) verseIn(r, k === undefined ? undefined : n); });
}
function bskSheet(r) {
  const q = {...r, v:r.v || 1, z:r.v || 1}; return ['대한성서공회', `<div class="bskw"><b>${esc(refName(q))}</b><span>개역개정</span><a class="btn pri" href="${nkrv(q)}" target="_blank" rel="noopener noreferrer">이 절 열기${I('link', 's')}</a><p>열린 페이지에서 본문을 복사하고 돌아와 아래 단추를 누르면, 쓰던 자리에 장절과 함께 들어가요.</p></div>`, S.wait ? `<button class="btn sec w" data-act="bskP">${I('copy', 's')} 복사한 본문 붙여넣기</button>` : '', 'wd'];
}
Object.assign(ACT, { bibRe(e) { const b = +e.dataset.b; delete BIBE[b]; bibNeed(b); bibSeen(b); }, bskP() { closeSheet(); ACT.nkPaste(); } });
// 처음 화면이 다 뜬 다음에, 하나씩
function bibRest() { const l = BK.map((_, i) => i + 1).filter(b => !BT[b] && !BIBE[b]), b = l[0]; if (!b) return; if (navigator.onLine === false || navigator.connection && navigator.connection.saveData) return; bibNeed(b).then(ok => { if (ok && !document.hidden) setTimeout(bibRest, 120); }); }
window.addEventListener('online', () => { Object.keys(BIBE).forEach(k => { delete BIBE[k]; }); setTimeout(bibRest, 1500); }); document.addEventListener('visibilitychange', () => { if (!document.hidden && !Object.keys(BIBP).length) setTimeout(bibRest, 1500); });
