/* ---------- 적어서 내보내는 글: 번호 묶음 · 빠른 메모 · 보낼 글 · 구역과 미정 ----------
   애플 메모를 보니(findings-apple-v1226-1.md) HB 가 날마다 쓰시는 것은 '강단에서 읽을 글'이 아니라 '밖으로 나갈 글과 시킬 일'이었다. 그 넷을 여기에 모은다
   번호 항목의 상태는 번호 줄의 q: '' 남음 · '1' 끝남 · 's' 보냄 · 'l' 나중에 · 'm' 다른 노트로 옮김. 상태를 바꾸는 것도 글을 고치는 것과 같이 push 를 지난다(되돌리기)
   노트에 적는 것: n.qk 빠른 메모 · n.sent [{to, at, h}] 보낸 기록 · n.from {id, ds:[옛 날짜 말], ok:[본 것]} 지난번 글에서 시작. S.pl [{n, f}] 보내는 곳 · S.qo 앱을 열면 바로 빠른 메모 */
S.pl = S.pl || PLS(); const jNow = () => { const d = new Date(); return `${TODAY}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
/* ---------- 빠른 메모 ---------- */
const jMD = () => TODAY.slice(5, 7) + TODAY.slice(8), jT = t => { const m = (t || '').trim().match(/^((?:0\d|1[0-2])[0-3]\d)(?:-(\d{1,2}))?(?:\s+(.+))?$/); return m && {d:m[1], k:+(m[2] || 1), n:(m[3] || '').trim()}; };
// '1226 이름', 같은 이름의 둘째는 '1226-2 이름'
const jName = (name = '', skip) => { const k = Math.max(0, ...S.notes.filter(n => n.id !== skip).map(n => jT(n.title)).filter(x => x && x.d === jMD() && x.n === name).map(x => x.k)); return jMD() + (k ? '-' + (k + 1) : '') + (name ? ' ' + name : ''); };
const jAuto = n => !!n.qk && /^\d{4}(-\d{1,2})?$/.test(n.title), jEmpty = n => jAuto(n) && n.vs.length === 1 && n.vs[0].ls.every(l => !l.t.trim() && !atom(l));
function quick(still) {
  if (S.sheet) { S.sheet = null; SK.length = 0; $('layer').innerHTML = ''; $('layer').className = ''; } menuX(); const c = nt(); if (jEmpty(c) && S.scr === 'note') { if (!still) startEdit(undefined, undefined, [0, 0]); return; } if (S.edit) endEdit();
  const n = {id:noteId(), k:'etc', day:'', date:TODAY, nb:null, qk:1, up:jNow(), title:'', en:'', ref:'', vs:[{n:'원본', ls:[ln('')]}]}; n.title = jName(); S.notes.push(n); S.q = ''; S.qf = false; openNote(n.id); if (!still) startEdit(undefined, undefined, [0, 0]);
}
// 아무것도 안 쓴 빠른 메모는 남기지 않는다
const jClean = keep => { const on = openIds(), k = S.notes.length; S.notes = S.notes.filter(n => { const y = n.id === keep || on.includes(n.id) || !jEmpty(n) && (!isGhost(n) || S.notes.length < 2); if (!y) GONE.push('n_' + n.id); return y; }); return k !== S.notes.length; };
// 빠른 메모 제안은 기기 안에서만 계산한다. 비공개 메모와 AI 블록은 제목에도 분류에도 쓰지 않는다.
const jBody = ls => ls.filter(l => l.x !== 'memo' && l.x !== 'ai' && l.t).map(l => l.t.trim()).filter(Boolean).join('\n');
const jKinds = [
  ['연락처', /연락처|전화번호|주소록|이메일|명함|(?:0\d{1,2}[-. ]?\d{3,4}[-. ]?\d{4})(?!\d)|\S+@\S+\.\S+/],
  ['회의', /회의|미팅|안건|의결|결정사항|결정 사항/],
  ['설교', /설교|강해|말씀 묵상|성경공부|[가-힣]{1,8}\s*\d+장\s*\d+절/],
  ['일정', /일정|약속|예약|\d+월\s*\d+일|(?:오전|오후)\s*\d+시/]
];
const jStop = new Set('오늘 내일 이번 다음 지난 관련 내용 정리 준비 확인 예정 진행 필요 메모 기록 노트 제목 본문 주제 날짜 시간 장소 참석 참석자 담당 담당자 이름 안건 결정 사항 오전 오후 그리고 다시 우리 함께 대한 위해 하는 합니다 입니다 할일'.split(' '));
function jTerms(t) {
  const words = new Set(jKinds.filter(([, re]) => re.test(t)).map(([k]) => k));
  if (/\d\s*[:장]\s*\d/.test(t) && refsIn(t).length) words.add('설교');
  for (const raw of t.toLowerCase().match(/[a-z가-힣]{2,}/g) || []) {
    const w = raw.replace(/^([가-힣]{2,}?)(?:에서|으로|에게|에는|은|는|이|가|을|를|의|에|와|과)$/, '$1');
    if (!jStop.has(w) && !jKinds.some(([k, re]) => k !== w && re.test(w) && w.length <= 4)) words.add(w);
  }
  return words;
}
function jNames(t) {
  const out = [], add = s => {
    if (s && s.length <= 32 && !/[\d][-. ]?\d{3}[-. ]?\d{4}|@|https?:/i.test(s) && !out.some(x => x.n === s)) out.push({n:s});
  };
  const lines = t.split('\n').map(s => s.replace(/^[#•*\-\s]+/, '')).filter(Boolean);
  if (!lines.length) return out;
  const field = re => { for (const s of lines) { const m = s.match(re); if (m) return m[1]; } };
  const topic = field(/^(?:설교 제목|제목|주제|안건)\s*[:：]\s*(.+)/);
  const verse = refsIn(t)[0], ref = verse && refName(verse);
  const meeting = jKinds[1][1].test(t), sermon = ref || jKinds[2][1].test(t);
  if (topic) add(topic + (meeting && !/회의|미팅/.test(topic) ? ' 회의' : ''));
  if (ref) add(ref + (topic ? ' · ' + topic : /설교|강해/.test(t) ? ' 설교' : ''));
  if (jKinds[0][1].test(t)) {
    const who = field(/^(?:이름|담당자|성명)\s*[:：]\s*([가-힣]{2,4})(?=\s|$)/) || field(/^([가-힣]{2,4}(?:\s*(?:팀장|과장|선생님|집사님|목사님))?)(?=\s*(?:$|0\d|연락처|전화|\S+@))/);
    if (who && !jStop.has(who) && !jKinds.some(([, re]) => re.test(who))) add(who + ' 연락처');
    else if (!meeting && !sermon) add('연락처');
  }
  const heading = lines.find(s => /회의|미팅|설교|강해/.test(s) && !/[:：]/.test(s));
  if (heading && jTerms(heading).size >= 2) add(heading);
  const when = field(/((?:\d+월\s*\d+일|[월화수목금토일]요일)\s*(?:(?:오전|오후)\s*\d+시(?:\s*\d+분)?)?)/)?.trim();
  const event = lines.find(s => /예약|약속|상담|방문|모임|면담/.test(s));
  if (when && event) add(event.includes(when) ? event : when + ' ' + event);
  if (!out.length) {
    const first = lines[0], terms = jTerms(first);
    if (terms.size >= 2 && !/[.:：!?]|[다요]$/.test(first)) add(first);
    const counts = new Map();
    for (const line of lines) for (const w of jTerms(line)) counts.set(w, (counts.get(w) || 0) + 1);
    const repeated = [...counts].filter(([, count]) => count >= 2).sort((a, b) => b[1] - a[1]);
    if (repeated.length >= 2) add(repeated.slice(0, 3).map(([w]) => w).join(' '));
  }
  return out.slice(0, 3);
}
// 같은 노트가 많다고 유리해지지 않도록 노트북마다 가장 가까운 글 하나만 반영한다.
const jTermCache = new WeakMap();
function jBooks(n, t) {
  const title = jT(n.title)?.n || '', query = jTerms(title + '\n' + t);
  if (!query.size) return [];
  const books = new Map(S.nbs.filter(b => !b.f && !isArc(b)).map(b => [b.id, {b, name:0, body:0}]));
  const hits = words => {
    let count = 0;
    for (const w of query) if (words.has(w)) count++;
    return count;
  };
  for (const row of books.values()) row.name = hits(jTerms(row.b.n));
  for (const m of S.notes) {
    const row = books.get(m.nb);
    if (!row || m.id === n.id) continue;
    const ls = m.vs?.[0]?.ls;
    let words = ls && jTermCache.get(ls);
    if (!words) {
      words = jTerms(ls ? jBody(ls.slice(0, 80)).slice(0, 4000) : '');
      if (ls) jTermCache.set(ls, words);
    }
    const label = jT(m.title)?.n || m.title || '';
    const overlap = hits(words), same = title && title === label;
    const titleOnly = [...jTerms(label)].some(w => query.has(w) && !words.has(w));
    row.body = Math.max(row.body, same ? 5 : Math.min(4, overlap) + (titleOnly ? 1 : 0));
  }
  return [...books.values()].map(r => ({b:r.b, score:3 * r.name + r.body}))
    .filter(r => r.score >= 2).sort((a, b) => b.score - a.score).slice(0, 3).map(r => r.b);
}
/* ---------- 번호 묶음 ---------- */
const jSt = (x, all) => { if (x.l.q) return x.l.q; const c = all.filter(y => !y.top && y.i > x.i && y.i < x.e); return c.length && c.every(y => y.l.q === '1') ? '1' : ''; };
function jSum(ls = L()) { const it = items(ls), t = it.filter(x => x.top).map(x => ({...x, st:jSt(x, it)})), g = f => t.filter(f); return {it, t, left:g(x => !/[1ml]/.test(x.st)), fresh:g(x => !x.st), sent:g(x => x.st === 's'), done:g(x => x.st === '1'), later:g(x => x.st === 'l'), moved:g(x => x.st === 'm')}; }
const jOn = (n, s) => n.k !== 'dic' && s.t.length > 0 && (s.t.length > 1 && n.k === 'etc' || s.it.some(x => x.l.q));
const jMain = s => s.fresh.length && s.sent.length ? ['새로 적은', s.fresh] : s.left.length && !s.fresh.length ? ['남은', s.left, ' 다시'] : ['남은', s.left];
// 고른 항목의 줄들. 번호는 노트의 번호 그대로라 '3번'이 어디서나 3번이다. 끝난 아래 번호와 나만 보는 메모는 빠지고, 항목이 딸린 제목은 따라간다
function jLines(set, ls, rest) {
  const it = items(ls), K = new Set(), drop = new Set(); it.filter(x => !x.top && x.l.q === '1' && !set.some(s => s.st === '1' && x.i > s.i && x.i < s.e)).forEach(x => { for (let i = x.i; i < x.e; i++) drop.add(i); }); set.forEach(x => { for (let i = x.i; i < x.e; i++) if (!drop.has(i)) K.add(i); });
  const hs = heads(ls); set.forEach(x => { let d = 9; for (let k = hs.length - 1; k >= 0; k--) if (hs[k].i < x.i && hs[k].d < d) { K.add(hs[k].i); d = hs[k].d; } }); if (rest) ls.forEach((l, i) => { if (!it.some(x => i >= x.i && i < x.e) && l.t.trim() && !isHead(l)) K.add(i); });
  return ls.map((l, i) => ({l:l.x === 'ai' && l.g.k === 'lk' && l.g.tx !== undefined ? {...ln(toPlain([l]), undefined, {lv:l.lv || 0}), i:l.i} : l, i})).filter(({l, i}) => K.has(i) && l.x !== 'memo' && !(l.x === 'ai' && !(l.g && l.g.vw)) && (l.t.trim() || atom(l)));
}
function jText(rows, ls, title) {
  const o = [], im = []; let at = ''; const top = i => { const k = itemAt(ls, i); let j = k; while (j >= 0 && numPath(ls, j).includes('-')) { let p = j - 1; while (p >= 0 && !(ls[p].b === 5 && ls[p].lv < ls[j].lv)) p--; j = p; } return j; }; let was = -2;
  rows.forEach(({l, i}) => { const t = top(i), T = '   '; if (o.length && (t !== was || isHead(l))) o.push(''); was = t; if (l.x === 'img') { const no = numPath(ls, itemAt(ls, i)) || ''; im.push({g:l.g, no}); o.push(T.repeat(Math.max(1, l.lv)) + `(캡처 ${im.length}${l.g.cap ? ': ' + l.g.cap : ''})`); return; } if (l.x === 'ai') { l.g.ls.forEach(x => o.push(T + x.t)); return; } if (l.x === 'tb') { ttRows(l.g, 'dot').forEach(x => o.push(T + '• ' + x.t)); return; } if (l.x === 'hr') return; o.push(T.repeat(l.lv) + (l.b ? glyph(l, i, ls) + ' ' : '') + jU(l)); });
  return {t:(title ? title + '\n\n' : '') + o.join('\n'), im};
}
// 글로만 받는 곳에서도 링크의 주소가 남게: 글 뒤에 주소를 붙인다
const jU = l => runs(l.t, l.m).map(([t, m]) => { const u = un(m).u; return t === LGC && ytU(u) ? u : u && /^https?:/.test(u) && !t.includes(u) && u !== 'https://' + t.trim() ? `${t} ${u}` : t; }).join('');
function jClip(p) { let ok = false; const f = e => { e.stopImmediatePropagation(); e.clipboardData.setData('text/plain', p); e.preventDefault(); }; document.addEventListener('copy', f, true); try { ok = document.execCommand('copy'); } catch (_) {} document.removeEventListener('copy', f, true); return !ok && navigator.clipboard ? navigator.clipboard.writeText(p).then(() => true, () => false) : Promise.resolve(ok); }
const jNo = () => toast('복사가 막혀 있어요\n글을 끌어서 복사해 주세요');
function jMark(ids, q, sub) { push(); const o = cl(L()), it = items(o); ids.forEach(id => { const x = it.find(x => x.l.i === id); if (!x) return; o[x.i].q = q; if (sub) it.forEach(y => { if (y.i > x.i && y.i < x.e && y.l.q !== '1') o[y.i].q = q; }); }); vr().ls = o; patch(); after(); renderJb(); }
async function jCopy(set, keep) {
  if (S.edit) endEdit(); if (!set.length) { toast('남은 번호가 없어요'); return; } const ls = L(), s = jSum(ls), r = jText(jLines(set, ls, !s.sent.length && !s.done.length && set.length === s.t.length), ls, nameOf(nt())), ids = set.map(x => x.l.i); if (!await jClip(r.t)) { jNo(); return; }
  if (!keep) jMark(set.filter(x => x.st !== '1').map(x => x.l.i), 's', 1); if (r.im.length) { sheet({k:'jcap', im:r.im, n:ids.length, t:r.t}); return; } toast(`${ids.length}개를 복사했어요${keep ? '' : '\n보냄으로 표시했어요'}`, keep ? undefined : ['되돌리기', () => { undo(); renderJb(); }]);
}
// 캡처 여러 장을 번호를 붙여 한 장으로: 붙여 넣기 한 번이면 되게
async function jComp(im) {
  const cs = []; for (const x of im) { const p = PIC[x.g.p]; if (!p) continue; const i = new Image(); i.src = p.u; try { await i.decode(); } catch (_) { continue; } const [W, H] = pAsp(x.g), t = document.createElement('canvas'); t.width = W; t.height = H; const c = t.getContext('2d'); c.translate(W / 2, H / 2); c.rotate(x.g.rt * Math.PI / 2); c.drawImage(i, -p.w / 2, -p.h / 2, p.w, p.h); const [a, b, w, h] = x.g.cr, k = Math.min(900 / (h * H), 1300 / (w * W), 2); cs.push({t, no:x.no, s:[a * W, b * H, w * W, h * H], w:Math.round(w * W * k), h:Math.round(h * H * k)}); }
  if (!cs.length) return null; const G = 40, LB = 62, rows = [[]]; let w = 0; cs.forEach(c => { if (w && w + c.w > 1700) { rows.push([]); w = 0; } rows[rows.length - 1].push(c); w += c.w + G; }); const W = Math.max(...rows.map(r => r.reduce((n, c) => n + c.w + G, G))), hs = rows.map(r => Math.max(...r.map(c => c.h)) + LB + G), o = document.createElement('canvas'); o.width = W; o.height = hs.reduce((a, b) => a + b, G / 2); const x = o.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); let y = G / 2; rows.forEach((r, k) => { let X = G; r.forEach((c, j) => { x.fillStyle = '#1c1d21'; x.font = '700 34px -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif'; x.fillText(`캡처 ${cs.indexOf(c) + 1}${c.no ? `  (${c.no}번)` : ''}`, X, y + 42); x.drawImage(c.t, ...c.s, X, y + LB, c.w, c.h); x.strokeStyle = '#d5d7dc'; x.lineWidth = 2; x.strokeRect(X, y + LB, c.w, c.h); X += c.w + G; }); y += hs[k]; }); return new Promise(r => o.toBlob(r, 'image/png'));
}
SH.jcap = o => ['캡처도 보내기', `<div class="jcs"><span>${I('check', 's')}글은 복사했어요. 받는 곳에 붙여 넣으세요</span><span><i>2</i>돌아와서 아래 단추를 누르고, 이어서 붙여 넣으세요</span></div><div class="jcg">${o.im.map((x, k) => `<div><b>캡처 ${k + 1}${x.no ? `<small>${x.no}번</small>` : ''}</b>${picHtml({g:{...x.g, w:100, cap:''}})}</div>`).join('')}</div>`, `${TOUCH ? '<button class="btn sec" data-act="jcShare">글과 함께 공유</button>' : '<button class="btn sec" data-act="jcSave">파일로 받기</button>'}<button class="btn pri" data-act="jcCopy">${o.im.length > 1 ? `캡처 ${o.im.length}장을 한 장으로 복사` : '캡처 복사'}</button>`];
// 남은 것을 오늘 노트로: 같은 이름의 오늘 노트가 있으면 그 끝에, 없으면 새로. 옛 노트에는 '옮김'으로 남는다
function jMove(set) {
  if (S.edit) endEdit(); if (!set.length) { toast('남은 번호가 없어요'); return; } const c = nt(), x = jT(c.title), name = x ? x.n : c.title.trim(), ls = L(), rows = jLines(set, ls), was = ls, add = []; rows.forEach(({l, i}, k) => { if (k && (l.b === 5 && !l.lv || isHead(l))) add.push(ln('')); add.push({...l, i:newId(), q:l.b === 5 && l.q === 's' ? '' : l.q, ...(l.g ? {g:{...l.g}} : {})}); });
  const to = !(x && x.d === jMD()) && S.notes.filter(n => { const y = jT(n.title); return n.id !== c.id && y && y.d === jMD() && y.n === name; }).sort((a, b) => jT(b.title).k - jT(a.title).k)[0]; jMark(set.map(x => x.l.i), 'm', 1); let old = null, n = to;
  if (n) { old = n.vs[0].ls; const e = cl(old); while (e.length > 1 && !e[e.length - 1].t.trim() && !atom(e[e.length - 1])) e.pop(); n.vs[0].ls = [...e, ln(''), ...add]; } else { n = {id:noteId(), k:c.k === 'etc' ? 'etc' : c.k, kd:c.kd, day:'', date:TODAY, nb:c.nb, up:jNow(), title:jName(name), en:'', ref:'', vs:[{n:'원본', ls:add}]}; S.notes.push(n); }
  n.up = jNow(); const cv = S.v; openNote(n.id); renderSide(); save(); toast(`${set.length}개를 옮겨 왔어요\n전 노트에는 ‘옮김’으로 남아요`, ['되돌리기', () => { if (old) n.vs[0].ls = old; else { GONE.push('n_' + n.id); S.notes = S.notes.filter(y => y !== n); } c.vs[cv].ls = was; openNote(c.id); renderSide(); save(); }]);
}
const jLM = (i, l) => { if (l.b !== 5) return []; const ls = L(), it = items(ls), x = it.find(x => x.i === i); if (!x) return []; const set = [{...x, st:l.q}], go = q => () => jMark([l.i], q); return [['check', l.q === '1' ? '다시 남은 일로' : '끝냄', go(l.q === '1' ? '' : '1'), '⌥Enter'], ['later', l.q === 'l' ? '나중에 풀기' : '나중에 하기', go(l.q === 'l' ? '' : 'l')], l.q === 's' && ['undo', '보냄 표시 지우기', go('')], ['send', '이 번호만 복사', () => jCopy(set)], x.top && ['carry', '이 번호를 오늘 노트로', () => jMove(set)], numLb(i) && ['nre', numLb(i), () => numRe(i), '⇧⌥R']]; };
/* ---------- 구역과 미정 ---------- */
const UD = /미정|확인\s?필요|확인\s?중|확인해야|확인할 것|\?{2,}/g;
// 뒤에 '>>' 로 정해진 것을 적은 줄은 정해진 것으로 본다
const jUd = ls => { const o = []; let h = null; ls.forEach((l, i) => { if (isHead(l)) h = l; if (atom(l) || !l.t) return; UD.lastIndex = 0; let m; while ((m = UD.exec(l.t))) if (!/\s>{1,2}\s/.test(l.t.slice(m.index)) && !(l.b === 5 && /[1m]/.test(l.q || ''))) o.push({i, l, s:m.index, e:m.index + m[0].length, h:h && h !== l ? h.t.replace(/^\s*[<[]|[>\]]\s*$/g, '') : ''}); }); return o; };
const jUdT = x => esc(x.l.t.slice(0, x.s)) + `<mark class="jm">${esc(x.l.t.slice(x.s, x.e))}</mark>` + esc(x.l.t.slice(x.e)), jKey = x => `${x.l.i}|${x.s}|${x.e}`;
SH.jud = o => {
  const sw = seg('judA', [['0', '이 노트'], ['1', '모든 노트']], o.all ? '1' : '0'); if (o.all) { const r = S.notes.filter(n => n.k !== 'dic').map(n => ({n, u:jUd(n.vs[0].ls)})).filter(x => x.u.length).sort((a, b) => a.n.up < b.n.up ? 1 : -1); return ['정하지 않은 것', sw + (r.map(({n, u}) => `<h4 class="juh">${km(n)}<span>${esc(nameOf(n))}</span><em>${u.length}</em></h4>${u.map(x => `<button class="jua" data-act="goNoteL" data-id="${n.id}" data-l="${x.l.i}"><p>${jUdT(x)}</p>${x.h ? `<small>${esc(x.h)}</small>` : ''}</button>`).join('')}`).join('') || '<div class="mok">모두 정해졌어요</div>')]; }
  const u = jUd(L()); let p = null; return ['정하지 않은 것', sw + (u.map(x => { const h = x.h !== p ? `<h4 class="juh"><span>${esc(x.h || '맨 앞')}</span></h4>` : ''; p = x.h; const k = jKey(x); return `${h}<div class="jur"><p data-act="jumpX" data-l="${x.l.i}">${jUdT(x)}</p><div><input class="fld" data-ju="${k}" value="${esc((o.v || {})[k] || '')}" placeholder="정해지면 여기에" autocomplete="off" enterkeyhint="done" aria-label="정해진 것"><button class="btn sec" data-act="jUg" data-k="${k}">넣기</button></div></div>`; }).join('') || `<div class="mok">${I('check')}모두 정해졌어요</div>`)];
};
function jUg(k) { const o = S.sheet, v = ((o.v || {})[k] || '').trim(); if (!v) { toast('정해진 것을 써 주세요'); return; } const x = jUd(L()).find(x => jKey(x) === k); if (!x) return; push({a:[x.i, x.s], z:[x.i, x.s]}); const ls = cl(L()), l = ls[x.i], c = un(l.m[x.s]); l.t = l.t.slice(0, x.s) + v + l.t.slice(x.e); l.m = l.m.slice(0, x.s) + rep(mx({...c, u:''}), v.length) + l.m.slice(x.e); vr().ls = ls; delete o.v[k]; patch(); after(); renderJb(); drawSheet(); }
/* ---------- 보낼 글 ---------- */
const PF = {talk:'카톡처럼', para:'주보처럼', raw:'있는 그대로'}, PFs = {talk:'서식과 기호를 걷고, 문단 사이를 한 줄씩 띄워요', para:'끊어 쓴 줄을 이어 한 문단으로 만들어요', raw:'줄과 들여쓰기를 그대로 둬요'}, jKV = /^\s*[가-힣A-Za-z ]{1,8}\s?[:：]\s*\S/;
// 표는 한 행이 한 줄. 칸 사이는 점( · )이나 탭으로(S.sdt, HB 12/29 02:24). 빈 행은 빠지고, 점일 때는 빈 칸도 빠진다
XK.push('sdt'); XR.push(() => { S.sdt = 'dot'; }); if (!S.sdt) S.sdt = 'dot';
const jTb = (g, k) => g.r.map(r => { const c = r.map(x => x.t.replace(/\s*\n\s*/g, ' ').trim()); return c.some(Boolean) ? (k === 'tab' ? c : c.filter(Boolean)).join(k === 'tab' ? '\t' : ' · ') : ''; }).filter(Boolean).map(t => ({t, m:rep(PL, t.length), lv:0, x:'tr'}));
function jFmt(ls, f, tb) {
  const L1 = vwLs(ls).filter(l => l.x !== 'img').flatMap(l => l.x === 'tb' ? jTb(l.g, tb) : [l]), cut0 = t => t.replace(/^\n+|\s+$/g, ''); if (f === 'raw') return cut0(toPlain(L1)); const o = []; let p = ''; const fl = () => { if (p) o.push(p); p = ''; };
  L1.forEach((l, i) => { if (l.x === 'tr') { fl(); if (i && L1[i - 1].x !== 'tr' && o.length && o[o.length - 1]) o.push(''); o.push(l.t); if (L1[i + 1] && L1[i + 1].x !== 'tr') o.push(''); return; } const t = jU(l).trim(); if (l.x === 'hr' || !t) { fl(); if (o.length && o[o.length - 1]) o.push(''); return; } const H = isHead(l), b = l.b === 5 ? glyph(l, i, L1) + ' ' : l.b === 3 ? l.q + ' ' : l.b ? f === 'para' ? '· ' : l.lv ? '  - ' : '• ' : ''; if (H) { fl(); if (o.length && o[o.length - 1]) o.push(''); o.push(t); if (f === 'para') o.push(''); return; } if (f === 'para' && !b && !jKV.test(t)) { p += (p ? ' ' : '') + t; return; } fl(); o.push(b + t); }); fl();
  return cut0(o.join('\n').replace(/\n{3,}/g, '\n\n'));
}
const jHash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const jBase = o => outLs(o.ls || L()), jOut = o => { const c = jBase(o), t = jFmt(c.ls, S.pl[o.to].f, S.sdt); return {tb:c.ls.some(l => l.x === 'tb'), t:(o.tt && nt().title ? nt().title.trim() + '\n\n' : '') + t, n:c.n, im:c.ls.filter(l => l.x === 'img').length}; };
function jSend() { const s = S.edit ? sel() : null, ls = s && !flat(s) ? cut(L(), s) : null, n = nt(), last = (n.sent || []).slice(-1)[0]; if (!L().some(l => l.t.trim() || l.x === 'tb')) { toast('보낼 글이 없어요'); return; } if (S.edit) { S.last = sel(); endEdit(); } sheet({k:'snd', ls, to:Math.max(0, S.pl.findIndex(p => last && p.n === last.to)), tt:0}); }
SH.snd = o => { const r = jOut(o), P = S.pl[o.to], w = [jLeft(nt()).length && `지난번 날짜 ${jLeft(nt()).length}곳`, jUd(o.ls || L()).length && `미정 ${jUd(o.ls || L()).length}곳`].filter(Boolean); return ['보낼 글로 복사', `<div class="jpl">${S.pl.map((p, i) => `<button data-act="sndP" data-v="${i}" aria-pressed="${i === o.to}">${esc(p.n)}${i === o.to ? I('chev', 's') : ''}</button>`).join('')}<button data-act="plNew" aria-label="보낼 곳 더하기">${I('plus', 's')}</button></div><div class="lbl">${PFs[P.f]}</div>${r.tb ? `<div class="sdt"><span>표의 칸 사이</span>${seg('sndB', [['dot', '점'], ['tab', '탭']], S.sdt)}</div>` : ''}${w.length ? `<div class="jwn">${I('alert', 's')}<span>${w.join(', ')}이 아직 남아 있어요</span></div>` : ''}<div class="jpv">${esc(r.t).replace(/\n/g, '<br>')}</div><div class="lbl">${[...r.t].length}자${o.ls ? ', 고른 글만' : ''}${r.n ? `. ${outLs.w} ${r.n}개는 빠져요` : ''}${r.im ? `. 그림 ${r.im}장은 따로 보내세요` : ''}</div>${nt().title ? `<button class="opt" data-act="sndT" role="switch" aria-checked="${!!o.tt}"><span>제목도 넣기<small>${esc(nt().title)}</small></span><i class="sw"></i></button>` : ''}`, `<div class="sni">${TOUCH ? `<button data-act="sndSh" aria-label="공유">${I('send')}</button>` : ''}<button data-act="sndGo" aria-label="복사하고 보낸 때 남기기" ${tip('복사하고 보낸 때 남기기')}>${I('copy')}</button></div>`]; };
SH.plc = o => [o.i === undefined ? '새로 보낼 곳' : '보낼 곳 고치기', `<input class="fld" id="pln" value="${esc(o.n)}" placeholder="이름: 셀장방, 주보" maxlength="14" autocomplete="off" aria-label="보낼 곳 이름"><div class="lbl">글 모양</div>${seg('plF', Object.entries(PF), o.f)}<div class="lbl" style="margin-top:8px">${PFs[o.f]}</div>`, `${o.i !== undefined && S.pl.length > 1 ? '<button class="btn sec" data-act="plDel">지우기</button>' : ''}<button class="btn pri" data-act="plGo">${o.i === undefined ? '만들기' : '고치기'}</button>`];
const jLog = (n, to, h) => { (n.sent = n.sent || []).push({to, at:jNow(), h}); if (n.sent.length > 20) n.sent.shift(); }, jSame = n => { const x = (n.sent || []).slice(-1)[0], p = x && S.pl.find(p => p.n === x.to); return !x || !x.h || !p || jHash(jFmt(outLs(n.vs[0].ls).ls, p.f)) === x.h; };
/* 지난번 글에서 시작: 글을 그대로 옮기고, 그때의 날짜와 시각이 남은 곳을 하나씩 짚어 준다 */
const DTK = /\d{1,2}월\s?\d{1,2}일(?:\s?\(?[월화수목금토일주](?:요일|일)?\)?)?|\d{1,2}\/\d{1,2}(?:\s?\([월화수목금토일]\))?|(?:(?:오전|오후|새벽|아침|저녁|밤)\s?)?\d{1,2}시(?:\s?\d{1,2}분|\s?반)?|\d{1,2}:\d{2}|(?:이번|다음)\s?주(?:일)?|[월화수목금토일]요일/g;
const jDt = t => { const o = [], R = refsIn(t); DTK.lastIndex = 0; let m; while ((m = DTK.exec(t))) if (!R.some(r => m.index < r.e && m.index + m[0].length > r.s)) o.push({s:m.index, e:m.index + m[0].length, w:m[0]}); return o; };
const jLeft = n => { const f = n.from; if (!f) return []; const o = []; (n.id === S.id ? L() : n.vs[0].ls).forEach((l, i) => { if (!atom(l)) jDt(l.t).forEach(d => { if (f.ds.includes(d.w) && !(f.ok || []).includes(l.i + '|' + d.w)) o.push({...d, i, l}); }); }); return o; };
function jFrom(id) {
  const c = S.notes.find(n => n.id === id); if (S.edit) endEdit(); if (S.sheet) closeSheet(); const v = id === S.id ? S.v : 0, ls = cl(c.vs[v].ls).map(l => ({...l, i:newId(), ...(l.b === 5 || l.b === 4 ? {q:''} : {}), ...(l.g ? {g:{...l.g}} : {})})), x = jT(c.title), n = {id:noteId(), k:c.k, kd:c.kd, day:'', date:TODAY, nb:c.nb, ss:c.ss, up:jNow(), title:x ? jName(x.n) : c.title, en:'', ref:'', from:{id, at:c.date, ds:[...new Set(ls.flatMap(l => atom(l) ? [] : jDt(l.t).map(d => d.w)))], ok:[]}, vs:[{n:'원본', ls}]};
  S.notes.push(n); openNote(n.id); renderSide(); save(); const k = jLeft(n).length; toast(k ? `지난번 글로 시작했어요\n그때의 날짜 ${k}곳을 위에서 하나씩 바꾸세요` : '지난번 글로 시작했어요');
}
/* ---------- 노트 맨 위의 한 줄: 있는 것만 나온다 ---------- */
const jWhen = at => mAt(at);
function renderJb() {
  const e = $('jb'), n = nt(); if (!e) return; if (n.k === 'dic') { e.innerHTML = ''; return; } const s = jSum(), h = []; let top = '';
  const body = n.qk && (jAuto(n) || !nbOf(n) && !n.nbx) ? jBody(L()) : '';
  if (jAuto(n)) { const N = jNames(body); if (N.length) top += `<div class="jq"><small>노트 제목 제안</small>${N.map((x, i) => `<button data-act="jNm" data-v="${i}">${esc(x.n)}</button>`).join('')}</div>`; }
  if (n.qk && !nbOf(n) && !n.nbx) { const B = jBooks(n, body); if (B.length) top += `<div class="jq"><small>노트북 제안</small>${B.map(b => `<button data-act="jNb" data-v="${b.id}">${nbG(b)}${esc(b.n)}</button>`).join('')}<button class="jqx" data-act="jNbX" aria-label="노트북 제안 닫기">${I('x', 's')}</button></div>`; }
  if (jOn(n, s)) { const T = s.t.length, p = x => (x.length / T * 100).toFixed(1) + '%', m = jMain(s); top += `<div class="jb"><button class="jst" data-act="jMenu" aria-label="번호 ${T}개 가운데 남은 것 ${s.left.length}, 끝난 것 ${s.done.length}"><span><b>남은 ${s.left.length}</b>${s.sent.length ? `<em class="s">보냄 ${s.sent.length}</em>` : ''}${s.done.length ? `<em class="d">끝 ${s.done.length}</em>` : ''}${s.later.length ? `<em>나중에 ${s.later.length}</em>` : ''}${s.moved.length ? `<em>옮김 ${s.moved.length}</em>` : ''}</span><i class="jp"><i class="d" style="width:${p(s.done)}"></i><i class="s" style="width:${p(s.sent)}"></i></i></button>${s.left.length ? `<button class="btn sec" data-act="jCp">${m[0]} ${m[1].length}개${m[2] || ''} 복사</button>` : `<span class="jok">${I('check', 's')}모두 끝났어요</span>`}${infB('num')}<button class="ib" data-act="jMenu" aria-label="번호 묶음 메뉴">${I('dots')}</button></div>`; }
  const u = n.k === 'etc' || jUd(L()).length ? jUd(L()).length : 0, d = jLeft(n), z = (n.sent || []).slice(-1)[0]; if (d.length) h.push(`<button class="dt" data-act="jDn"><b>지난번 날짜 ${d.length}</b>${esc(d[0].w)}${I('right', 's')}</button>`); if (u) h.push(`<button class="ud" data-act="jUds"><b>미정 ${u}</b></button>`); if (z) h.push(`<button data-act="jLogM">${I('send', 's')}${esc(z.to)}, ${jWhen(z.at)}${jSame(n) ? '' : '<em>그 뒤로 고침</em>'}</button>`);
  const H = top + (h.length ? `<div class="jch">${h.join('')}</div>` : ''); if (e._h !== H) { e._h = H; e.innerHTML = H; }
}
function jMenu(e) {
  const s = jSum(), m = jMain(s), cnt = s.t.length; menu([s.left.length && m[1].length !== s.left.length && ['send', `남은 ${s.left.length}개 모두 복사`, () => jCopy(s.left)], ['copy', `${cnt}개 모두 복사`, () => jCopy(s.t, 1)], s.left.length && ['carry', `남은 ${s.left.length}개를 오늘 노트로`, () => jMove(s.left)], s.later.length && ['later', `나중에 할 ${s.later.length}개를 오늘 노트로`, () => jMove(s.later)], '-', s.sent.length && ['check', `보낸 ${s.sent.length}개 끝냄`, () => jMark(s.sent.map(x => x.l.i), '1')], s.sent.length && ['undo', '보냄 표시 지우기', () => jMark(s.sent.map(x => x.l.i), '', 1)], ['send', '보낼 글로 복사', () => jSend(), '⇧⌥S']], e.getBoundingClientRect());
}
const jHere = () => { if (!S.edit && !S.last) { toast('끝낸 번호에\n커서를 두세요'); return; } const i = itemAt(L(), (S.edit ? sel() : S.last).a[0]); if (i < 0) { toast('끝낸 번호에\n커서를 두세요'); return; } act(l => opDone(l, i)); renderJb(); };
Object.assign(ACT, {
  quick() { quick(); }, qoT() { S.qo = S.qo ? 0 : 1; drawSheet(); save(); }, jNb(e) { const n = nt(), b = S.nbs.find(x => x.id === e.dataset.v), k = S.notes.find(m => m.nb === b.id && m.id !== n.id && m.kd); n.nb = b.id; if (k && !n.kd && k.k === n.k) n.kd = k.kd; renderDoc(); renderTabs(); renderJb(); drawList(); save(); toast(`‘${b.n}’에 넣었어요`, ['되돌리기', () => { delete n.nb; renderDoc(); renderTabs(); renderJb(); drawList(); save(); }]); }, jNbX() { nt().nbx = 1; renderJb(); save(); }, jNm(e) { const n = nt(); n.title = jName(e.textContent, n.id); renderDoc(); renderTabs(); renderJb(); drawList(); save(); startEdit(undefined, undefined, [L().length - 1, L()[L().length - 1].t.length]); },
  jMenu(e) { jMenu(e); }, jCp() { jCopy(jMain(jSum())[1]); }, jUds() { sheet({k:'jud', v:{}}); }, judA(e) { S.sheet.all = +e.dataset.v; segGo(e); drawSheet(); }, jUg(e) { jUg(e.dataset.k); }, goNoteL(e) { const {id, l} = e.dataset; closeSheet(); openNote(id, l); },
  jDn() { const n = nt(), d = jLeft(n)[0]; if (!d) return; (n.from.ok = n.from.ok || []).push(d.l.i + '|' + d.w); jump(d.l.i); startEdit(undefined, undefined, [d.i, d.s]); setSel([d.i, d.s], [d.i, d.e]); S.last = {a:[d.i, d.s], z:[d.i, d.e]}; renderJb(); save(); },
  jLogM(e) { const n = nt(), z = n.sent || []; menu([...z.slice(-5).reverse().map(x => ['send', `${x.to}, ${jWhen(x.at)}`, () => jSend()]), '-', ['copy', '다시 보내기', () => jSend(), '⇧⌥S'], ['x', '보낸 기록 지우기', () => { n.sent = []; renderJb(); save(); toast('보낸 기록을 지웠어요', ['되돌리기', () => { n.sent = z; renderJb(); save(); }]); }]], e.getBoundingClientRect()); },
  snd() { jSend(); }, sndP(e) { const i = +e.dataset.v; if (i === S.sheet.to) { const p = S.pl[i]; sheet({k:'plc', i, n:p.n, f:p.f, bk:S.sheet}); return; } S.sheet.to = i; drawSheet(); }, sndB(e) { S.sdt = e.dataset.v; segGo(e); const o = S.sheet; setTimeout(() => S.sheet === o && drawSheet(), calm() ? 0 : 240); save(); }, sndT() { S.sheet.tt = S.sheet.tt ? 0 : 1; drawSheet(); },
  async sndGo() { const o = S.sheet, r = jOut(o), n = nt(), p = S.pl[o.to]; if (!await jClip(r.t)) { jNo(); return; } jLog(n, p.n, o.ls ? '' : jHash(jFmt(outLs(n.vs[0].ls).ls, p.f))); closeSheet(); renderJb(); save(); toast(`복사했어요. ${p.n}에 붙여 넣으세요\n보낸 때도 적어 두었어요`); },
  sndSh() { const o = S.sheet, r = jOut(o), n = nt(), p = S.pl[o.to]; if (!navigator.share) { ACT.sndGo(); return; } navigator.share({text:r.t}).then(() => { jLog(n, p.n, o.ls ? '' : jHash(jFmt(outLs(n.vs[0].ls).ls, p.f))); closeSheet(); renderJb(); save(); }, () => {}); },
  plNew() { sheet({k:'plc', n:'', f:'talk', bk:S.sheet}); setTimeout(() => $('pln') && $('pln').focus(), TOUCH ? 0 : 80); }, plF(e) { S.sheet.f = e.dataset.v; segGo(e); drawSheet(); }, plGo() { const o = S.sheet, n = o.n.trim(); if (!n) { toast('이름을 써 주세요'); return; } if (S.pl.some((p, i) => p.n === n && i !== o.i)) { toast('같은 이름이 있어요'); return; } if (o.i === undefined) { S.pl.push({n, f:o.f}); o.bk.to = S.pl.length - 1; } else { const w = S.pl[o.i].n; S.pl[o.i] = {n, f:o.f}; S.notes.forEach(x => (x.sent || []).forEach(z => { if (z.to === w) z.to = n; })); } sheet(o.bk); save(); }, plDel() { const o = S.sheet; S.pl.splice(o.i, 1); o.bk.to = 0; sheet(o.bk); save(); },
  jcCopy() { const o = S.sheet, b = jComp(o.im); try { navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(() => { closeSheet(); toast('캡처를 복사했어요\n이어서 붙여 넣으세요'); }, () => ACT.jcSave()); } catch (_) { ACT.jcSave(); } },
  async jcSave() { const b = await jComp(S.sheet.im).catch(() => null); if (!b) { toast('이 기기에서는 캡처를 모으지 못했어요\n그림을 하나씩 보내 주세요'); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${nameOf(nt())} 캡처.png`; a.click(); toast('캡처를 파일로 받았어요'); },
  async jcShare() { const o = S.sheet, b = await jComp(o.im).catch(() => null), f = b && new File([b], '캡처.png', {type:'image/png'}); if (!f || !navigator.canShare || !navigator.canShare({files:[f]})) { ACT.jcSave(); return; } navigator.share({text:o.t, files:[f]}).then(() => closeSheet(), () => {}); }
});
// 새 노트 시트 맨 아래: 지난번에 보낸 글에서 시작. 설정: 앱을 열면 바로 빠른 메모
{ const f = SH.new; SH.new = o => { const r = f(o), z = S.notes.filter(n => (n.sent || []).length).sort((a, b) => a.sent[a.sent.length - 1].at < b.sent[b.sent.length - 1].at ? 1 : -1).slice(0, 4); if (z.length) r[1] += `<div class="lbl">지난번 글에서 시작</div>${z.map(n => `<button class="opt" data-act="frGo" data-id="${n.id}"><span>${esc(nameOf(n))}<small>${esc(n.sent[n.sent.length - 1].to)}, ${jWhen(n.sent[n.sent.length - 1].at)}</small></span>${I('right', 's')}</button>`).join('')}`; return r; }; ACT.frGo = e => jFrom(e.dataset.id); }
{ const f = SH.set; SH.set = o => { const r = f(o); r[1] = r[1].replace('<button class="opt" data-act="kinds">', `<button class="opt" data-act="qoT" role="switch" aria-checked="${!!S.qo}"><span>앱을 열면 바로 빠른 메모<small>빈 메모가 먼저 떠요. 글칸을 누르면 써져요</small></span><i class="sw"></i></button><button class="opt" data-act="kinds">`); return r; }; }
document.addEventListener('input', e => { const t = e.target; if (t.dataset && t.dataset.ju && S.sheet) (S.sheet.v = S.sheet.v || {})[t.dataset.ju] = t.value; else if (t.id === 'pln' && S.sheet) S.sheet.n = t.value; });
document.addEventListener('keydown', e => { if (e.target.dataset && e.target.dataset.ju && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); jUg(e.target.dataset.ju); } else if (e.target.id === 'pln' && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); ACT.plGo(); } });
if (P2) setTimeout(() => { if (S.qo && TOUCH || location.hash === '#q') quick(1); }, 0);
