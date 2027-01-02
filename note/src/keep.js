/* ---------- 휴지통 ----------
   지운 노트는 S.trash 에 따로 담겨 목록 · 찾기 · 자료실 어디에도 나오지 않는다. S.tdays 일이 지나면 저절로 사라진다(0 = 계속 둠). 담을 때 링크를 풀어 적어 그대로 저장된다
   한 칸 = {n:노트, at:지운 때, nb:노트북 id, nbn:그때 이름, i:목록에서의 자리} */
const TRD = [['7', '7일'], ['30', '30일'], ['90', '90일'], ['0', '계속']], seedTrash = () => {
  const mk1 = (id, date, title, at, nb, ls) => ({n:{id, k:'etc', nb, day:'', date, up:date + 'T10:00', title, en:'', ref:'', vs:[{n:'원본', ls:ls.map(t => ln(t))}]}, at, nb, nbn:(S.nbs.find(b => b.id === nb) || {n:''}).n, i:3});
  return [mk1('tr1', '2026-12-20', '성탄 장식 의논', '2026-12-23T21:10', 'b5', ['별은 창가에 하나만', '불빛은 노란색으로', '정리는 1월 첫 주']), mk1('tr2', '2026-11-20', '가을 소풍 준비물', '2026-11-30T09:00', 'b6', ['돗자리 넷', '따뜻한 물', '여분 장갑'])]; };
XK.push('trash', 'tdays', 'vim', 'cw', 'lb'); if (!S.trash) S.trash = P2 ? seedTrash() : []; if (S.tdays === undefined) S.tdays = 30; XR.push(() => { S.trash = seedTrash(); S.tdays = 30; S.vim = 0; S.cw = {}; S.lb = {}; cwPut(); });
const trAge = x => Math.floor((dt(TODAY) - dt(x.at.slice(0, 10))) / 864e5), trLeft = x => S.tdays ? Math.max(0, S.tdays - trAge(x)) : -1, trPurge = () => { if (!P2 && !netReady()) return false; const k = S.trash.length, old = x => trAge(x) >= S.tdays; if (S.tdays) { GONE.push(...S.trash.filter(old).map(x => 'n_' + x.n.id)); S.trash = S.trash.filter(x => !old(x)); } return k !== S.trash.length; };   // 계정의 '며칠 두기' 를 받기 전에는 아무것도 비우지 않는다
function delNote(id) {
  const i = S.notes.findIndex(n => n.id === id), n = S.notes[i]; if (!n) return; if (S.edit) endEdit(); const b = nbOf(n), x = {n:{...n, vs:n.vs.map(v => ({...v, ls:packLs(v.ls)}))}, at:jNow(), nb:n.nb, nbn:b ? b.n : '', i}, was = S.wm; S.notes.splice(i, 1); S.trash.unshift(x); if (!S.notes.length) S.notes.push(ghost());
  if (S.wm) { S.wm.w.forEach(w => { w.tabs = w.tabs.filter(t => t.id !== id); w.k = Math.max(0, Math.min(w.k, w.tabs.length - 1)); if (w.t === 'note' && !w.tabs.length) w.t = 'empty'; }); if (!S.wm.w.some(w => w.t === 'note')) { S.wm = null; } else S.wm.h = -1; }
  { const T = otDrop(id); if (S.id === id) { S.id = (T || S.notes.find(y => y.k !== 'dic') || S.notes[0]).id; S.v = T ? T.v || 0 : 0; S.scr = 'list'; } } if (was && !S.wm) wmOff(); else if (S.wm) { const k = S.wm.w.findIndex(w => w.t === 'note'); host(k); } render(); save(); toast(`휴지통으로 옮겼어요${S.tdays ? `\n${S.tdays}일 동안 되돌릴 수 있어요` : ''}`, ['되돌리기', () => trBack(x, 1)]);
}
function trBack(x, quiet) { const i = S.trash.indexOf(x); if (i < 0) return; S.trash.splice(i, 1); const n = {...x.n, vs:x.n.vs.map(v => ({...v, ls:unpackLs(v.ls)}))}, gone = x.nb && !S.nbs.some(b => b.id === x.nb); if (gone) n.nb = null; S.notes.splice(Math.min(x.i, S.notes.length), 0, n); render(); save(); if (!quiet) toast(gone ? `‘${nameOf(n)}’을 되돌렸어요\n있던 노트북이 없어서 노트북 없는 노트로 갔어요` : `‘${nameOf(n)}’을\n${x.nbn ? `‘${x.nbn}’ 노트북으로` : '제자리로'} 되돌렸어요`, ['열기', () => { closeSheet(); openNote(n.id); }]); }
const trDay = x => `${md(x.at.slice(0, 10))}에 지움`, trRow = (x, i) => { const l = trLeft(x); return `<div class="trr"><button data-act="trSee" data-v="${i}"><span><b>${esc(nameOf(x.n))}</b><small>${[trDay(x), x.nbn ? esc(x.nbn) : '노트북 없음', l < 0 ? '' : l < 1 ? '<em>오늘 사라져요</em>' : l < 8 ? `<em>${l}일 남음</em>` : `${l}일 남음`].filter(Boolean).join('<u></u>')}</small></span></button><button class="btn sec" data-act="trRe" data-v="${i}">되돌리기</button></div>`; };
SH.trash = () => { trPurge(); const T = S.trash; return ['휴지통', `<div class="lbl">지운 노트를 두는 기간</div>${seg('trD', TRD, String(S.tdays))}<div class="lbl" style="margin-top:8px">${S.tdays ? `지운 지 ${S.tdays}일이 지나면 저절로 사라져요` : '직접 비울 때까지 그대로 있어요'}</div>${T.length ? `<div class="trl">${T.map(trRow).join('')}</div>` : `<div class="tr0">${I('trash')}<span>휴지통이 비어 있어요</span></div>`}`, T.length ? '<button class="btn sec w" data-act="trEm">휴지통 비우기</button>' : '', 'wd']; };
SH.trsee = o => { const x = S.trash[o.i], n = x && x.n; if (!n) return ['지운 노트', '', '']; const ls = unpackLs((n.vs[o.v || 0] || n.vs[0]).ls); return [nameOf(n), `<div class="lbl">${[trDay(x), x.nbn && esc(x.nbn), '읽기만 돼요'].filter(Boolean).join(', ')}</div><div class="ed trv" data-ym="${ymOf(setOf(n).st)}" style="${styVars(n)}">${lsHtml(ls, 'tr' + n.id)}</div>`, `<div style="display:flex;gap:8px"><button class="btn sec dng" data-act="trX" data-v="${o.i}">아주 지우기</button><button class="btn pri" style="flex:1" data-act="trRe" data-v="${o.i}">제자리로 되돌리기</button></div>`, 'wd']; };
SH.trx = o => [o.all ? '휴지통을 비울까요?' : '아주 지울까요?', `<div class="lbl" style="font-size:15px;line-height:1.6">${o.all ? `지운 노트 ${S.trash.length}개가 모두 사라져요.` : `‘${esc(nameOf(S.trash[o.i].n))}’이 사라져요.`} 그다음에는 되돌릴 수 없어요</div>`, `<div style="display:flex;gap:8px"><button class="btn sec" style="flex:1" data-act="close">그만두기</button><button class="btn dngb" style="flex:1" data-act="trGo">${o.all ? '비우기' : '아주 지우기'}</button></div>`];
Object.assign(ACT, {
  trOpen() { if (S.edit) endEdit(); sheet({k:'trash'}); }, trD(e) { S.tdays = +e.dataset.v; segGo(e); const n = S.trash.filter(x => S.tdays && trAge(x) >= S.tdays).length; if (n) toast(`이 기간이 지난 노트 ${n}개는\n이 창을 닫을 때 사라져요`); save(); const l = document.querySelectorAll('.sheet .sb > .lbl')[1]; if (l) l.textContent = S.tdays ? `지운 지 ${S.tdays}일이 지나면 저절로 사라져요` : '직접 비울 때까지 그대로 있어요'; }, trSet(e) { S.tdays = +e.dataset.v; segGo(e); save(); },
  trSee(e) { sheet({k:'trsee', i:+e.dataset.v}); }, trRe(e) { const x = S.trash[+e.dataset.v], see = S.sheet && S.sheet.k === 'trsee'; if (!x) return; trBack(x); if (see) sheetEnd(); else if (S.sheet) drawSheet(); }, trX(e) { sheet({k:'trx', i:+e.dataset.v}); }, trEm() { sheet({k:'trx', all:1}); },
  trGo() { const o = S.sheet; GONE.push(...(o.all ? S.trash : [S.trash[o.i]]).filter(Boolean).map(x => 'n_' + x.n.id)); if (o.all) S.trash = []; else S.trash.splice(o.i, 1); save(); SK.length = 0; S.sheet = null; $('layer').innerHTML = ''; sheet({k:'trash'}); drawList(); toast(o.all ? '휴지통을 비웠어요' : '아주 지웠어요'); }
});
{ const f = sheetOff; sheetOff = () => { const k = S.sheet && S.sheet.k, r = f(); if (k === 'trash') { if (trPurge()) save(); drawList(); } return r; }; }
if (trPurge()) save();

/* ---------- 자료실 ----------
   모든 노트의 이미지 · 파일 · 링크를 한곳에서. 여기 있는 것은 노트에 있는 것을 가리킬 뿐이라 따로 저장하지 않는다. 휴지통의 노트는 빠진다
   링크 칸에는 유튜브 영상과 글 속의 주소가 함께 모인다. 같은 이미지가 여러 판에 있으면 한 번만 */
const LBT = [['img', '이미지'], ['link', '링크']], LBS = {img:[['date', '날짜'], ['note', '노트 제목'], ['nb', '노트북']], file:[['date', '날짜'], ['name', '이름'], ['kind', '종류'], ['note', '노트 제목'], ['nb', '노트북']], link:[['date', '날짜'], ['name', '이름'], ['note', '노트 제목'], ['nb', '노트북']]};
function lbAll(t) {
  const o = [], seen = new Set(); S.notes.forEach(n => n.vs.forEach((v, k) => v.ls.forEach(l => { const put = (key, x) => { key = n.id + '|' + key; if (seen.has(key)) return; seen.add(key); o.push({note:n, v:k, l:l.i, at:(n.up || n.date).slice(0, 10), ...x}); };
    if (t === 'img') { if (l.x === 'img') put(l.g.p + l.g.cr, {p:l.g.p, g:l.g, n:l.g.cap || ''}); else if (l.x === 'ai' && l.g.pic && PIC[l.g.pic]) put(l.g.pic, {p:l.g.pic, n:l.g.q}); return; }
    if (t === 'file') { if (l.x === 'ai' && l.g.k === 'file' && S.fs[l.g.id]) { const f = S.fs[l.g.id]; put(l.g.id, {id:l.g.id, f, n:f.n, at:f.at || n.date}); } return; }
    if (l.x === 'ai' && l.g.k === 'yt') { put('yt' + l.g.v, {yt:l.g.v, n:l.g.q, u:ytUrl(l.g.v)}); return; } if (l.x === 'ai' && l.g.k === 'lk') { if (l.g.tx !== undefined) put(l.g.u, {n:l.g.tx || l.g.q, u:l.g.u}); return; } if (atom(l) || !l.m) return; let a = 0; while (a < l.m.length) { const u = un(l.m[a]).u; if (!u) { a++; continue; } let z = a; while (z < l.m.length && un(l.m[z]).u === u) z++; if (!u.startsWith('note:')) put(u, {n:l.t.slice(a, z).replace(LGC, () => ytU(u) ? ytOf((ytId(u) || {}).v).n : LGC), u}); a = z; } })));
  return o;
}
const lbNb = x => { const b = nbOf(x.note); return b ? [...upsOf(b), b].map(y => y.n).join(' › ') : '노트북 없는 노트'; }, lbMon = d => `${d.slice(0, 4)}년 ${+d.slice(5, 7)}월`, lbKey = (x, s) => s === 'date' ? lbMon(x.at) : s === 'note' ? nameOf(x.note) : s === 'nb' ? lbNb(x) : s === 'kind' ? FK[x.f.k][0] : '';
const lbCmp = s => (a, b) => (s === 'date' ? b.at.localeCompare(a.at) : s === 'name' ? (a.n || '').localeCompare(b.n || '', 'ko') : lbKey(a, s).localeCompare(lbKey(b, s), 'ko')) || b.at.localeCompare(a.at) || nameOf(a.note).localeCompare(nameOf(b.note), 'ko');
const lbSub = x => [esc(short(nameOf(x.note), 20)), esc((nbOf(x.note) || {n:'노트북 없음'}).n), md(x.at)].join('<u></u>'), lbTh = x => { const p = PIC[x.p]; return p ? `<img src="${p.u}" alt="${esc(x.n || '이미지')}" loading="lazy" draggable="false">` : `<span data-pw="${esc(x.p)}">불러오는 중</span>`; };
function lbBody(o) {
  const all = lbAll(o.t), q = (o.q || '').trim() && finder(o.q), s = o.s, ks = o.t === 'file' ? [...new Set(all.map(x => x.f.k))] : [], l = all.filter(x => (!o.fk || o.t !== 'file' || x.f.k === o.fk) && (!q || q(x.n || '') || q(nameOf(x.note)))).sort(lbCmp(s)); lbBody.l = l; const G = []; l.forEach((x, i) => { const k = lbKey(x, s), g = G[G.length - 1]; if (g && g.k === k) g.r.push([x, i]); else G.push({k, r:[[x, i]]}); });
  const chips = ks.length > 1 ? `<div class="lbf">${[['', '모두', all.length], ...ks.map(k => [k, FK[k][0], all.filter(x => x.f.k === k).length])].map(([k, n, c]) => `<button data-act="lbK" data-v="${k}" aria-pressed="${(o.fk || '') === k}">${n}<small>${c}</small></button>`).join('')}</div>` : '';
  const V = lbV(o.t), no = `<div class="tr0">${I(o.t === 'img' ? 'pic' : o.t === 'file' ? 'clip' : 'lnk')}<span>${all.length ? '찾는 것이 없어요' : `아직 ${{img:'이미지', file:'파일', link:'링크'}[o.t]}가 없어요`}</span></div>`;
  return chips + (l.length ? G.map(g => (g.k ? `<div class="gsh lbh"><span>${esc(g.k)}</span><small>${g.r.length}</small></div>` : '<div style="height:14px"></div>') + (V === 'l' ? `<div class="lbl0">${g.r.map(([x, i]) => lbRow(o.t, x, i)).join('')}</div>` : o.t === 'img' ? `<div class="lbg">${g.r.map(([x, i]) => `<button data-act="lbSee" data-v="${i}" aria-label="${esc(x.n || '이미지')}, ${esc(nameOf(x.note))}">${lbTh(x)}</button>`).join('')}</div>` : `<div class="fthg">${g.r.map(([x, i]) => lbCard(o.t, x, i)).join('')}</div>`)).join('') : no);
}
/* 두 가지 보기: 목록 'l' 과 썸네일 't'. 칸마다 따로 기억한다. 처음에는 이미지와 파일이 썸네일, 링크가 목록
   썸네일 안에서 바로 쪽을 넘긴다(vcard.js 의 pgr). 쪽을 톡 하면 보던 쪽 그대로 크게 열린다. 속을 볼 수 없는 종류는 이름표만 */
const lbV = t => (S.lb.vw || {})[t] || (t === 'link' ? 'l' : 't'), lbHost = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (_) { return ''; } };
const lbGoB = i => `<button class="ib" data-act="lbGo" data-v="${i}" aria-label="이 노트로 가기" ${tip('이 노트로 가기')}>${I('memo', 's')}</button>`;
// 링크의 그림과 이름. 유튜브는 유튜브가 주는 그림, 다른 곳은 lkSite 가 아는 그림(없으면 첫 글자). 이름은 내가 붙인 글이 먼저, 주소를 그대로 붙인 것이면 영상이나 페이지의 제목
const YTN = {}, lbYt = x => x.yt || (ytId(x.u) || {}).v || '', lbPic = x => { const v = lbYt(x); if (v) return ytScene(v); const s = lkSite(x.u); return s && s.p || ''; };
const lbNm = x => { const v = lbYt(x), a = s => /^(https?:\/\/|www\.)|^[\w-]+(\.[\w-]+)+(\/|…|$)/i.test(s), n = (x.n || '').trim(); if (n && !a(n) && n !== '유튜브 영상') return n; if (v) { const t = S.yt[v] && !S.yt[v].nw && S.yt[v].n || YTN[v]; if (t) return t; if (YTN[v] === undefined) lbAsk(v); return '유튜브 영상'; } const s = lkSite(x.u); return s && s.p ? s.n : n || x.u; };
function lbAsk(v) { YTN[v] = ''; if (P2 || !window.fetch || navigator.onLine === false) return; fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/watch?v=' + v)}`).then(r => r.ok ? r.json() : null).then(o => { if (!o || !o.title) return; YTN[v] = o.title; clearTimeout(lbAsk.t); lbAsk.t = setTimeout(() => { const e = $('lbr'); if (e && S.sheet && S.sheet.k === 'lib') e.innerHTML = lbBody(S.sheet); }, 200); }).catch(() => {}); }
const lbRow = (t, x, i) => `<div class="fir"><button data-act="${t === 'img' ? 'lbSee' : t === 'file' ? 'fiO' : 'lbUrl'}" data-id="${x.id || ''}" data-v="${i}">${t === 'img' ? `<i class="lbi">${lbTh(x)}</i>` : t === 'file' ? x.f.k === 'img' && fPages(x.id).length ? `<i class="lbi">${fPages(x.id)[0]}</i>` : fB(x.f.k) : lbPic(x) ? `<i class="lbi w">${lbPic(x)}</i>` : `<i class="aib fb" style="--c:${C(8)}">링크</i>`}<span><b>${esc(t === 'link' ? lbNm(x) : x.n || (t === 'img' ? '이미지' : ''))}</b><small>${lbSub(x)}</small></span></button>${lbGoB(i)}</div>`;
function lbCard(t, x, i) {
  const P = t === 'file' ? fPages(x.id).length : 0, au = t === 'file' && x.f.k === 'aud' && !x.f.u, on = au && PLY.id === x.id && PLY.on;
  const pv = t === 'link' ? lbPic(x) ? `<div class="fthv yt">${lbPic(x)}${lbYt(x) && ytOf(lbYt(x)).d ? `<em>${tmS(ytOf(lbYt(x)).d)}</em>` : ''}</div>` : `<div class="fthv lh" style="--c:${C(8)}"><b>${esc((lbHost(x.u)[0] || '@').toUpperCase())}</b><span>${esc(lbHost(x.u) || x.u)}</span></div>` : P ? `<div class="fthv pp" style="--a:${(([W, H]) => (W / H).toFixed(3))(fRt(x.f))}"><div class="fthp">${pgr(x.id, ' sm')}</div></div>` : `<div class="fthv no" style="--c:${C(FK[x.f.k][1])}">${au ? `<button class="fthb" data-act="fiP" data-id="${x.id}" aria-label="${on ? '멈추기' : '듣기'}">${I(on ? 'pause' : 'play')}</button>` : `<b>${esc((x.f.n.match(/\.([a-z0-9]{2,5})$/i) || [0, FK[x.f.k][0]])[1].toUpperCase())}</b><span>${x.f.u ? '드라이브에서 열기' : '미리보기가 없는 종류'}</span>`}</div>`;
  return `<div class="fth"><div class="ftho" role="button" tabindex="0" data-act="${t === 'file' ? 'fiO' : 'lbUrl'}" data-id="${x.id || ''}" data-v="${i}" aria-label="${esc(t === 'link' ? lbNm(x) : x.n || x.u)} 열기">${pv}</div><div class="fthn">${t === 'file' ? fB(x.f.k) : ''}<span><b>${esc(t === 'link' ? lbNm(x) : x.n || x.u)}</b><small>${esc(short(nameOf(x.note), 16))}<u></u>${md(x.at)}</small></span>${lbGoB(i)}</div></div>`;
}
SH.lib = o => { o.t = o.t || S.lb.t || 'img'; if (!LBT.some(x => x[0] === o.t)) o.t = 'img'; o.s = o.s || (S.lb.s || {})[o.t] || 'date'; const L1 = LBS[o.t]; return ['자료실', `${seg('lbT', LBT, o.t)}<input class="fld" id="lbq" value="${esc(o.q || '')}" placeholder="이름이나 노트 제목" autocomplete="off" aria-label="자료실에서 찾기"><div class="lbb"><button class="btn sec" data-act="lbSo">${I('sort', 's')}${L1.find(x => x[0] === o.s)[1]}</button><div class="lbvs">${seg('lbVw', [['t', `<span class="sr">썸네일로 보기</span>${I('cards', 's')}`], ['l', `<span class="sr">목록으로 보기</span>${I('list', 's')}`]], lbV(o.t))}</div></div><div id="lbr">${lbBody(o)}</div>`, '', 'full wd']; };
SH.libv = o => { const x = o.x; return [x.n || '이미지', `<div class="lbv">${x.g ? picHtml({g:{...x.g, w:100, cap:''}}, '58dvh') : lbTh(x)}</div><div class="lbm"><b>${esc(nameOf(x.note))}</b><small>${esc(lbNb(x))}<u></u>${md(x.at)}</small></div>`, `<div style="display:flex;gap:8px"><button class="btn sec" data-act="lbStep" data-v="-1" aria-label="앞 이미지" ${o.i > 0 ? '' : 'disabled'}>${I('back', 's')}</button><button class="btn sec" data-act="lbStep" data-v="1" aria-label="뒤 이미지" ${o.i < o.l.length - 1 ? '' : 'disabled'}>${I('right', 's')}</button><button class="btn pri" style="flex:1" data-act="lbGo">이 노트로 가기</button></div>`, 'full wd']; };
function lbGo(x) { closeSheet(); openNote(x.note.id); if (x.v && S.v !== x.v) goVer(x.v, 1); setTimeout(() => jump(x.l), 120); }
Object.assign(ACT, {
  lib() { if (S.edit) endEdit(); sheet({k:'lib'}); }, lbVw(e) { const o = S.sheet; S.lb.vw = {...S.lb.vw, [o.t]:e.dataset.v}; segGo(e); $('lbr').innerHTML = lbBody(o); an($('lbr'), [{opacity:0}, {opacity:1}], 240); save(); }, lbT(e) { const o = S.sheet; o.t = S.lb.t = e.dataset.v; o.s = (S.lb.s || {})[o.t] || 'date'; o.fk = ''; segGo(e); save(); setTimeout(() => S.sheet === o && drawSheet(), calm() ? 0 : 200); }, lbK(e) { S.sheet.fk = e.dataset.v; $('lbr').innerHTML = lbBody(S.sheet); }, lbSo(e) { const o = S.sheet; menu(LBS[o.t].map(([k, n]) => [o.s === k ? 'check' : '<i class="i"></i>', n + ' 순서', () => { o.s = k; S.lb.s = {...S.lb.s, [o.t]:k}; drawSheet(); save(); }]), e.getBoundingClientRect()); },
  lbSee(e) { const i = +e.dataset.v; sheet({k:'libv', i, l:lbBody.l.slice(), x:lbBody.l[i]}); }, lbStep(e) { const o = S.sheet, i = o.i + +e.dataset.v; if (!o.l[i]) return; o.i = i; o.x = o.l[i]; drawSheet(); const f = document.querySelector('.lbv'); an(f, [{transform:`translateX(${e.dataset.v * 40}px)`, opacity:0}, {transform:'none', opacity:1}], 280); }, lbGo(e) { lbGo(S.sheet.k === 'libv' ? S.sheet.x : lbBody.l[+e.dataset.v]); }, lbUrl(e) { const x = lbBody.l[+e.dataset.v]; if (x.yt) lbGo(x); else window.open(x.u, '_blank', 'noopener,noreferrer'); }
});
document.addEventListener('input', e => { if (e.target.id === 'lbq') { S.sheet.q = e.target.value; $('lbr').innerHTML = lbBody(S.sheet); } });
KEYS.push(['KeyK', 0, 1, () => ACT.lib(), '⇧⌥K', P2 ? '자료실: 이미지, 파일, 링크 모아 보기' : '자료실: 이미지와 링크 모아 보기']); KCAT.find(x => x[0] === '노트 찾고 열기')[1] += ' KeyK+s';
{ const f = ACT.fiP; ACT.fiP = e => { f(e); if (S.sheet && S.sheet.k === 'lib') $('lbr').innerHTML = lbBody(S.sheet); }; }
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('ftho')) { e.preventDefault(); e.target.click(); } });
// 노트북 목록의 맨 아래: 자료실과 휴지통
{ const f = nbTreeList; nbTreeList = () => f() + `<div class="nbend"><button class="row nbr" data-act="lib"><span class="nbi" style="--c:var(--n9)">${I('drawer')}</span><span class="mid"><span class="t">자료실</span></span><span class="n sb0">${p2('file') ? '이미지, 파일, 링크' : '이미지, 링크'}</span></button><button class="row nbr" data-act="trOpen"><span class="nbi" style="--c:var(--n9)">${I('trash')}</span><span class="mid"><span class="t">휴지통</span></span><span class="n">${S.trash.length || ''}</span></button></div>`; }
{ const f = SH.set; SH.set = o => { const r = f(o); r[1] = r[1].replace('<button class="opt" data-act="lex">', `<button class="opt" data-act="vimT" role="switch" aria-checked="${!!S.vim}"><span>뷰 모드에서 이미지 크기 유지<small>끄면 글씨를 키울 때 이미지도 같은 비율로 커져요</small></span><i class="sw"></i></button><div class="lbl">휴지통에 두는 기간</div>${seg('trSet', TRD, String(S.tdays))}<div style="height:10px"></div><button class="opt" data-act="lex">`).replace('<button class="opt" data-act="guide">', `<button class="opt" data-act="lib"><span>자료실<small>모든 노트의 이미지${p2('file') ? ', 파일' : ''}, 링크</small></span>${I('right', 's')}</button><button class="opt" data-act="trOpen"><span>휴지통<small>${S.trash.length ? `지운 노트 ${S.trash.length}개` : '비어 있어요'}</small></span>${I('right', 's')}</button><button class="opt" data-act="guide">`); return r; }; }
Object.assign(ACT, {vimT() { S.vim = S.vim ? 0 : 1; drawSheet(); save(); }});

/* ---------- 열의 너비 ----------
   목록과 글, 글과 목차 사이의 경계를 끌어 너비를 바꾼다. 아주 좁히면 접히고, 두 번 누르면 처음 너비. 기기마다 따로 기억한다(S.cw 는 이 기기에만 저장)
   잡는 자리는 화면의 왼쪽 끝이 아니라 열의 경계라서 '왼쪽 끝 밀기'와 겹치지 않는다 */
S.cw = S.cw || {}; S.lb = S.lb || {}; const CWM = {l:[204, Infinity], r:[196, 420]}, cwK = k => k + (lay() === 'three' ? '3' : '2');
// 생략된 글자까지 재되 미리보기와 날짜의 글자 수는 이름에 더하지 않는다.
let cwRail = 0, cwNames = 0, cwOuter = 0, cwInner = 0, cwFrame = 0;
function cwMeasure() {
  cwFrame = 0;
  if (lay() === 'one' || shell.classList.contains('rzing')) return;
  const range = document.createRange(), body = $('lbody');
  if (!body || !side.offsetWidth || !range.getBoundingClientRect) return;
  cwNames = cwOuter = cwInner = 0;
  for (const t of side.querySelectorAll('#lbody .row .mid .t, .lrw.on:not(.full) .lri:not(.gone) .mid .t')) {
    if (!t.offsetWidth && !t.offsetHeight) continue;
    range.selectNodeContents(t);
    // 이름 끝 22px는 CSS에서 투명해진다.
    const width = 22 + Math.ceil(range.getBoundingClientRect().width), row = t.closest('.row');
    if (row.closest('.lrA')) cwOuter = Math.max(cwOuter, width + 58);
    else if (row.closest('.lrB')) cwInner = Math.max(cwInner, width + 58 + 9 * (+row.style.getPropertyValue('--d') || 0));
    else cwNames = Math.max(cwNames, width + body.offsetWidth - t.offsetWidth + 2);
  }
  // 접어 둔 폴더 열은 표시 중인 아이콘 폭만 차지한다.
  cwRail = 0;
  if (cwOuter) {
    const u = lrU(), icon = 50, inner = cwInner || 0;
    const stops = [icon, icon + (inner ? icon : 0), icon + inner, cwOuter + inner];
    const i = Math.min(2, Math.floor(u));
    cwRail = Math.ceil(stops[i] + (stops[i+1] - stops[i]) * (u-i));
  }
  cwPut();
}
function cwQueue() { if (!cwFrame) cwFrame = requestAnimationFrame(cwMeasure); }
new MutationObserver(cwQueue).observe(side, {childList:true, characterData:true, subtree:true});
window.addEventListener('resize', cwQueue);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(cwQueue);
function cwLimit(names, railWidth, space) {
  return Math.max(204, Math.min(space, (names || 204) + railWidth));
}
const cwMax = k => k === 'l' ? cwLimit(cwNames, cwRail, app.clientWidth - 390 - (lay() === 'three' && S.rail ? rail.offsetWidth : 0)) :
  Math.min(CWM.r[1], app.clientWidth - 390 - (S.side ? side.offsetWidth : 0));
function cwPut() {
  const k = lay(), base = k === 'three' ? (window.innerWidth < 1280 ? 252 : 288) : Math.min(292, Math.max(236, app.clientWidth * .32));
  const v = S.cw[cwK('l')] || base, r = S.cw[cwK('r')];
  if (k === 'three' && r) shell.style.setProperty('--w3', r + 'px'); else shell.style.removeProperty('--w3');
  if (k !== 'one') shell.style.setProperty('--w1', Math.min(v, cwMax('l')) + 'px'); else shell.style.removeProperty('--w1');
}
{ const mkG = k => { const g = document.createElement('div'); g.className = 'cwg ' + k; g.dataset.k = k; g.setAttribute('role', 'separator'); g.setAttribute('aria-orientation', 'vertical'); g.setAttribute('aria-label', k === 'l' ? '목록의 너비' : '목차 열의 너비'); g.innerHTML = '<i></i>'; shell.appendChild(g); return g; }; mkG('l'); mkG('r'); let d = null;
  const endR = () => { shell.classList.remove('rzing'); app.classList.remove('cwing'); window.dispatchEvent(new Event('resize')); deco(); renderOl(); };
  shell.addEventListener('pointerdown', e => { const g = e.target.closest('.cwg'); if (!g || e.button > 0) return; const k = g.dataset.k, el = k === 'l' ? side : rail; d = {k, x:e.clientX, w:el.getBoundingClientRect().width || 260, g}; try { g.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
  document.addEventListener('pointermove', e => { if (!d) return; const dx = (e.clientX - d.x) * (d.k === 'l' ? 1 : -1); if (!d.m && Math.abs(dx) < 4) return; if (!d.m) { d.m = 1; shell.classList.add('rzing'); app.classList.add('cwing'); d.max = cwMax(d.k); } const raw = d.w + dx, [mn] = CWM[d.k]; d.f = raw < mn - 70; d.v = Math.round(Math.max(mn, Math.min(Math.max(mn, d.max), raw))); d.g.classList.toggle('fold', d.f); (d.k === 'l' ? side : rail).style.opacity = d.f ? .4 : ''; shell.style.setProperty(d.k === 'l' ? '--w1' : '--w3', d.v + 'px'); if (S.wm) dk(); });
  const up = no => () => { if (!d) return; const q = d; d = null; if (!q.m) return; swEnd = Date.now(); (q.k === 'l' ? side : rail).style.opacity = ''; q.g.classList.remove('fold'); if (q.f || no) { cwPut(); endR(); if (q.f && !no) { if (q.k !== 'l') ACT.olT(); else if (S.side) ACT.sideT(); else app.classList.remove('peekL'); } return; } S.cw[cwK(q.k)] = q.v; save(); endR(); }; document.addEventListener('pointerup', up(0)); document.addEventListener('pointercancel', up(1));
  shell.addEventListener('dblclick', e => { const g = e.target.closest('.cwg'); if (!g) return; delete S.cw[cwK(g.dataset.k)]; cwPut(); save(); endR(); toast('처음 너비로 돌렸어요'); });
  const f = fit; fit = (...a) => { f(...a); cwPut(); cwQueue(); }; cwPut(); }
