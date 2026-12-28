/* ---------- 이미지처럼 다루는 카드 ----------
   HB 12/27 00:59 "유튜브 임베드도 이미지와 똑같이 배치와 크기 옵션으로 … 뷰모드에서도 나오고 … 접기펴기 되고 플레이 컨트롤", 01:03 "PDF도"
   · 유튜브 카드와, 안을 볼 수 있는 파일 카드(PDF · 문서 · 표 · 발표 · 그림 · 영상 · 글)는 이미지와 같은 칸을 쓴다: g.w 크기 · g.al 과 g.pa 배치 · 나란히 · 끌어 옮기기 · 손잡이 · 따라붙는 도구
   · 고르기: 카드의 이름이나 그림을 톡. 파일의 접기와 펴기는 꺾쇠. 영상과 링크의 썸네일은 머리글 없이 그림만(12/28 15:32). 크기 손잡이는 모두 카드의 바깥 선 위에 있다
   · 뷰 모드에도 카드 그대로 나온다. 감추려면 카드 메뉴(g.vh). 뷰 모드에서 접고 펴고 넘기는 것은 노트를 바꾸지 않는다
   · 쪽 넘기기(pgr): 옆으로 밀면 손가락을 따라온다. 마우스에는 좌우 단추. 지금 쪽은 PGA 에만 기억한다 */
const PGA = {};
function visK(g) { return g && (g.k === 'yt' || g.k === 'lk') ? g.k : g && g.k === 'file' && fSee(fReg(g)) ? 'file' : ''; }
// 접은 카드는 보통 카드처럼 한 줄. 글 옆이나 나란히 둔 것만 그 자리를 지킨다
function isV(l) { return !!l && l.x === 'ai' && !!visK(l.g) && (!!l.g.f || /^[lr2]$/.test(l.g.al || '')); }
function isPic(l) { return !!l && (l.x === 'img' || isV(l)); }
const vAsp = g => g.k !== 'file' ? [1280, 720] : g.ra ? [1e4, Math.round(1e4 / g.ra)] : fRt(fReg(g));
function pgr(id, c = '') { const P = fPages(id), k = Math.max(0, Math.min(PGA[id] || 0, P.length - 1)); return `<div class="pgr${c}${P.length > 1 ? ' m' : ''}" data-pid="${id}" data-n="${P.length}" style="--k:${k}"><div class="pgt">${P.map(p => `<div class="pgi">${p}</div>`).join('')}</div>${P.length > 1 ? `<button class="pga p" data-act="pgB" data-v="-1" aria-label="앞 쪽"${k ? '' : ' disabled'}>${I('back', 's')}</button><button class="pga n" data-act="pgB" data-v="1" aria-label="다음 쪽"${k < P.length - 1 ? '' : ' disabled'}>${I('right', 's')}</button><span class="pgn">${k + 1} / ${P.length}</span>` : ''}</div>`; }
function pgGo(id, k) { document.querySelectorAll('.pgr').forEach(e => { if (e.dataset.pid !== id) return; const n = +e.dataset.n; k = Math.max(0, Math.min(n - 1, k)); e.style.setProperty('--k', k); const p = e.querySelector('.pga.p'), q = e.querySelector('.pga.n'), s = e.querySelector('.pgn'); if (p) p.disabled = !k; if (q) q.disabled = k >= n - 1; if (s) s.textContent = `${k + 1} / ${n}`; }); PGA[id] = k; }
ACT.pgB = e => { const p = e.closest('.pgr'); pgGo(p.dataset.pid, (PGA[p.dataset.pid] || 0) + +e.dataset.v); };
{ let d = null; const end = () => { const q = d; d = null; if (!q || !q.on) return; q.t.classList.remove('mv'); q.t.style.removeProperty('--dx'); swEnd = Date.now(); const v = (q.x1 - q.x0) / Math.max(1, q.t1 - q.t0), far = Math.abs(q.dx) > q.w * .33 || Math.abs(v) > .35 && v * q.dx > 0; pgGo(q.id, (PGA[q.id] || 0) + (far ? q.dx < 0 ? 1 : -1 : 0)); };
  document.addEventListener('pointerdown', e => { const p = e.target.closest && e.target.closest('.pgr.m'); if (!p || e.button > 0 || e.target.closest('.pga')) return; d = {id:p.dataset.pid, n:+p.dataset.n, t:p.querySelector('.pgt'), w:p.getBoundingClientRect().width || 300, x:e.clientX, y:e.clientY, x0:e.clientX, t0:Date.now(), x1:e.clientX, t1:Date.now(), dx:0}; });
  document.addEventListener('pointermove', e => { if (!d) return; if (g && g.hold) { d = null; return; } const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.on) { if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx)) { d = null; return; } if (Math.abs(dx) < 7) return; d.on = 1; d.t.classList.add('mv'); } if (Date.now() - d.t1 > 40) { d.x0 = d.x1; d.t0 = d.t1; } d.x1 = e.clientX; d.t1 = Date.now(); const k = PGA[d.id] || 0; d.dx = dx; d.t.style.setProperty('--dx', (dx > 0 && !k || dx < 0 && k >= d.n - 1 ? dx * .3 : dx) + 'px'); });
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end); }

const rzH = a => a === 'o' ? '<b class="rz c" data-r="c"></b><b class="rz e" data-r="e"></b><b class="rz w" data-r="w"></b><b class="rz s" data-r="s"></b>' : `<b class="rz c" data-r="c"></b><b class="rz e" data-r="e" style="--ra:${(50 / a).toFixed(2)}%"></b><b class="rz w" data-r="w" style="--ra:${(50 / a).toFixed(2)}%"></b><b class="rz s" data-r="s"></b>`;
// 카드 한 장. view: 뷰 모드. 거기서는 노트를 바꾸는 단추가 모두 빠진다
function vCard(l, view) {
  const g = l.g, a = gA(g), op = !!g.f, yt = g.k === 'yt', h = CARD[g.k].head(g, l), F = `<figure class="im pcd c-${g.k}${yt ? ' ytw' : ''}${op ? ' op' : ''}" data-l="${l.i}" style="--w:${wCss(g)};--wa:${wAuto(g)};--c:${h.c}"${yt ? ` data-yv="${g.v}"` : ''}>`, ph = `<div class="ph" style="padding-top:${(100 / a).toFixed(3)}%">${h.media || ''}${yt && op ? ytFd(l.i, 'ytfd') : ''}</div>`;
  // 영상과 링크 썸네일: 그림이 카드의 전부다
  if (op && g.k !== 'file') return `${F}${yt ? '<div class="ytbs">옆 창에서 보고 있어요</div>' : ''}${ph}${yt ? ytBar(g.v, l.i, view) : view ? '' : h.ctl || ''}${view ? '' : rzH('o')}${view && h.ctl && !yt ? h.ctl : ''}</figure>`;
  return `${F}<div class="pch"><button class="aiq" data-act="${op && !view ? 'vcSel' : 'aiF'}" data-l="${l.i}"${op && !view ? '' : ` aria-expanded="${op}"`}>${h.b}<span><b>${esc(h.t)}</b><small>${op ? h.on : h.s}</small></span></button><button class="ib pcf" data-act="aiF" data-l="${l.i}" aria-expanded="${op}" aria-label="${op ? '접기' : '펴기'}" ${tip(op ? '접기' : '펴기')}>${I('chev', 's')}</button>${view ? '' : `<button class="ib" data-act="${h.menu}" data-l="${l.i}" aria-label="카드 메뉴">${I('dots', 's')}</button>`}</div>${op ? `${ph}<div class="pcx">${h.ctl || ''}</div>${view ? '' : rzH('o')}` : ''}</figure>`;
}
Object.assign(ACT, { vcSel(e) { const id = e.dataset.l; if (p2k) { p2Go(id); return; } if (S.im === id) { imX(); return; } S.im = id; if (S.edit && TOUCH) endEdit(); deco(); picBar(); } });
// 나오는 영상을 접으면 작은 창으로 옮겨 소리가 이어지고, 다시 펴면 카드로 돌아온다. 재생기는 유튜브 규칙대로 늘 화면에 보인다
{ const f = ACT.aiF; ACT.aiF = (e, ev) => { const id = e.dataset.l, x = aiFind(id), me = x && x.l.g.k === 'yt' && YP.l === id && YP.v === x.l.g.v, go = me && !x.l.g.f && YP.op === 'f'; if (me && x.l.g.f && YP.op === 'c' && YP.on) { YP.op = 'f'; YP.mn = 1; } f(e, ev); if (go) { YP.op = 'c'; ytDraw(); } if (S.im === e.dataset.l) { deco(); picBar(); } }; }
const vhM = (id, g) => ['lect', g.vh ? '뷰 모드에 보이기' : '뷰 모드에서 감추기', () => { aiSet(id, {vh:g.vh ? 0 : 1}); toast(g.vh ? '뷰 모드에 카드가 나와요' : '뷰 모드에서 이 카드를 뺐어요'); }], szM = l => ['img2', '크기와 배치', () => { const x = aiFind(l); if (!x) return; if (!x.l.g.f) aiSet(l, {f:1}); S.im = l; deco(); picBar(); }];
const cdNm = g => g.k === 'yt' ? '영상' : g.k === 'lk' ? '썸네일' : '카드', cdCps = (l, say) => [['copy', '복사', () => { S.im = l; picCopy(); deco(); picBar(); }], ['cut', '잘라내기', () => { S.im = l; picCopy(true); }], ['trash', '지우기', cardDel(l, say)[2], '', 'dng']];
// 영상과 링크 썸네일에 따라붙는 도구: 자리 잡는 단추만. 나머지는 점 세 개의 메뉴 하나에 모았다
function cdBar(l, al, sd) { const g = l.g, yt = g.k === 'yt'; return `<span class="imr">${al}${sd}</span><i class="dv"></i><span class="imr">${yt ? '' : `<button class="rb" data-act="lkOp" data-l="${l.i}" aria-label="링크 열기" ${tip('링크 열기')}>${I('out')}</button>`}<button class="rb" data-act="picAu" aria-label="알맞은 크기로" ${tip('알맞은 크기로')} aria-pressed="${g.w === 'a'}">${I('auto')}</button><button class="rb" data-act="${yt ? 'ytM' : 'lkM'}" data-l="${l.i}" aria-label="${cdNm(g)} 메뉴" ${tip('더 보기')}>${I('dots')}</button><button class="rb" data-act="picDel" aria-label="${cdNm(g)} 지우기" ${tip('지우기')}>${I('trash')}</button></span>`; }
/* 뷰 모드: 카드는 그대로 두고, 나머지는 전과 같이 */
const vwVs = ls => ls.flatMap(l => l.x === 'ai' && visK(l.g) ? l.g.vh ? [] : [l] : vwLs([l]));
const VOK = new Set(['aiF', 'ytP', 'ytT', 'ytX', 'pgB']);
function vCardIn(x) { const g = x.l.g, a = gA(g).toFixed(3), n = typeof g.w === 'number' && g.al !== 'l' && g.al !== 'r' && g.al !== '2' ? g.w : 100; x.e.innerHTML = vCard(x.l, 1); const f = x.e.firstChild; f.style.setProperty('--w', `max(min(100%,${g.k === 'yt' ? 356 : g.k === 'lk' ? 120 : 240}px),min(100%,calc(var(--vk,1)*min(${n}%,${g.k === 'file' ? 74 : 56}dvh*${a}))))`); ytFill(); }
function vCardClick(e) {
  const c = e.target.closest('.pcd'); if (!c) return false; if (Date.now() - swEnd < 350) return true; const b = e.target.closest('[data-act]'), x = V.items.find(x => x.e === c.parentNode); if (!b || !x || !VOK.has(b.dataset.act)) return true;
  if (b.dataset.act === 'aiF') { const G = x.l.g; x.l = {...x.l, g:{...G, f:G.f ? 0 : 1}}; if (!x.l.g.f && YP.l === x.l.i) ytClose(); vCardIn(x); return true; }
  ACT[b.dataset.act](b, e); return true;
}
