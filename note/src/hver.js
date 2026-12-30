/* ---------- 버전 기록 화면 (HB 12/29 승인 시안 그대로) ----------
   점 세 개 메뉴 '이 노트' → '버전 기록' · ⌥H. 데이터는 위의 histList · histSave · histRestore · histCopy 만 부른다. 상태 HV 는 화면 메모리뿐(저장 ✗).
   폰은 목록 → 미리보기(앞 창을 쌓는 창 하나 더), 넓은 화면은 왼쪽 목록 · 오른쪽 미리보기 한 창. 쓰는 칸 · 목록은 칸만 다시 그려 자판이 내려가지 않는다. */
let HV = null;
const hvWide = () => lay() !== 'one';
const hvDate = at => new Date(at);
const hvHm = at => { const d = hvDate(at), h = d.getHours(); return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`; };
const hvDays = at => { const t = new Date(), z = hvDate(at); t.setHours(0, 0, 0, 0); z.setHours(0, 0, 0, 0); return Math.round((t - z) / 864e5); };
function hvDay(at, full) {
  const d = hvDate(at), k = hvDays(at), y = d.getFullYear(), now = new Date().getFullYear();
  if (k === 0) return '오늘'; if (k === 1) return '어제';
  return (y !== now ? y + '년 ' : '') + `${d.getMonth() + 1}월 ${d.getDate()}일` + (full || y === now ? ` ${'일월화수목금토'[d.getDay()]}요일` : '');
}
const hvWhen = x => `${hvDay(x.at)} ${hvHm(x.at)}`;
const hvRo = s => { const c = String(s).trim().slice(-1).charCodeAt(0) - 0xAC00; if (c < 0 || c > 11171) return '(으)로'; const j = c % 28; return j === 0 || j === 8 ? '로' : '으로'; };
// 실패 → 쉬운 말 (e.code 별). what = '되돌리지' | '남기지'
function hvFail(e, what) {
  const c = e && e.code, keep = '지금 글은 그대로예요';
  return c === 'note/name' ? '이름을 확인해 주세요\n1글자부터 120글자까지 쓸 수 있어요'
    : c === 'note/changed' ? `글이 바뀌어서 멈췄어요\n${keep}. 목록을 새로 읽을게요`
    : c === 'note/invalid' ? `${what} 못했어요\n내용이 비었거나 읽을 수 없는 버전이에요. ${keep}`
    : c === 'note/too-big' ? `${what} 못했어요\n글이 너무 커요. ${keep}`
    : c === 'note/account' ? `${what} 못했어요\n계정이 바뀌었어요. 버전 기록을 다시 열어 주세요`
    : c === 'note/inactive' ? `${what} 못했어요\n이 노트를 연 채로 다시 해 주세요. ${keep}`
    : `${what} 못했어요\n${keep}. 인터넷 연결을 확인해 주세요`;
}
const hvPick = () => HV && HV.l && HV.l[HV.sel];
function hvNameHtml() {
  if (!HV.nameOpen) return `<button class="opt" data-act="hvNameO"><span class="hvic">${I('bm', 's')}</span><span>지금 모습 이름 붙여 저장</span></button>`;
  return `<div class="hvin"><input class="fld" id="hvIn" maxlength="120" placeholder="이름 (예: 3차 정리)" enterkeyhint="done" autocomplete="off" aria-label="버전 이름" value="${esc(HV.draft)}"${HV.saving ? ' readonly' : ''}><button class="btn pri" data-act="hvSave" id="hvSv"${HV.saving || !HV.draft.trim() ? ' disabled' : ''}>${HV.saving ? '<i class="spin"></i>' : '저장'}</button></div>`;
}
function hvRowHtml(x, i, on) {
  const top = x.name ? `<time class="hvb">${hvHm(x.at)}</time><span class="hvnm2">${I('bm', 'hvbm')}<b>${esc(x.name)}</b></span>` : `<time>${hvHm(x.at)}</time>${x.why === 'restore' ? `<em class="hvbk"><i class="hvu">${I('uturn')}</i>복원 전 백업</em>` : ''}`;
  return `<button class="hvr" data-act="hvPick" data-v="${i}"${on ? ' aria-current="true"' : ''}><span class="hvt">${top}</span><span class="hvp1">${esc(x.s || '(빈 노트)')}</span></button>`;
}
function hvListHtml() {
  if (HV.failed) return `<div class="hvm">${I('cloud')}<b>버전을 불러오지 못했어요</b><span>인터넷 연결을 확인해 주세요</span><button class="btn sec" data-act="hvRetry">다시 불러오기</button></div>`;
  if (!HV.l) return Array.from({length:5}, () => '<div class="hvsk"><i></i><i></i></div>').join('');
  if (!HV.l.length) return `<div class="hvm">${I('hist')}<b>아직 남은 버전이 없어요</b><span>고치는 동안 30분에 한 번씩 저절로 남아요</span></div>`;
  let h = '', k = '';
  HV.l.forEach((x, i) => { const d = x.at.slice(0, 10); if (d !== k) { k = d; h += `<h4 class="hvg">${hvDay(x.at)}</h4>`; } h += hvRowHtml(x, i, hvWide() && i === HV.sel); });
  return h + '<p class="hvend">자동 버전은 오래될수록 성기게 줄여 둬요.<br>이름 붙인 버전은 지우지 않아요.</p>';
}
// 미리보기: 읽기만. 앱 글 그리기(lsHtml)를 그대로 쓴다
function hvDocHtml(x) {
  const n = openNt(jc(x.d));
  return `<div class="ed trv" data-ym="${ymOf(setOf(n).st)}" style="${styVars(n)}">${n.title ? `<div class="lbl">${esc(n.title)}</div>` : ''}${n.vs.map(w => (n.vs.length > 1 ? `<div class="lbl">${esc(w.n)}</div>` : '') + lsHtml(w.ls, 'hi' + w.i)).join('')}</div>`;
}
function hvMeta(x) {
  const bk = x.why === 'restore' ? `<em class="hvbk"><i class="hvu">${I('uturn')}</i>복원 전 백업</em>` : '';
  return hvWide() ? (x.name ? `<div class="hvmeta"><b>${esc(x.name)}</b><time>${hvDay(x.at, true)} ${hvHm(x.at)}</time></div>` : `<div class="hvmeta"><b>${hvWhen(x)}</b>${bk}</div>`)
    : (x.name ? `<div class="hvmeta"><time>${hvDay(x.at, true)} ${hvHm(x.at)}</time></div>` : bk ? `<div class="hvmeta">${bk}</div>` : '');
}
const hvPrevHtml = x => `${hvMeta(x)}<div class="hvpv">${hvDocHtml(x)}</div>`;
function hvFootHtml() {
  if (!HV.confirm) return `<div class="hv2"><button class="btn sec" data-act="hvCopy">새 노트로 꺼내기</button><button class="btn pri" data-act="hvAsk">이 버전으로 되돌리기</button></div>`;
  return `<p class="hvcf">${I('bm', 's')}지금 모습은 버전으로 먼저 남겨 둘게요</p><div class="hv2"><button class="btn sec" data-act="hvNo"${HV.busy ? ' disabled' : ''}>취소</button><button class="btn pri" data-act="hvYes"${HV.busy ? ' disabled' : ''}>${HV.busy ? '<i class="spin"></i>남기는 중' : '되돌리기'}</button></div>`;
}
const hvAlive = () => !!HV && !!S.sheet && /^hv/.test(S.sheet.k);
function hvFoot() { const f = $('hvf'); if (f) f.innerHTML = hvFootHtml(); }
function hvPaintName() { const b = $('hvnm'); if (!b) return; b.innerHTML = hvNameHtml(); if (HV.nameOpen) { const i = $('hvIn'); if (i && !HV.saving) i.focus({preventScroll:true}); } }
function hvPaintList() { const b = $('hvl'); if (b) b.innerHTML = hvListHtml(); hvPaintPrev(); }
function hvPaintPrev(chg) {
  const p = $('hvp'); if (!p) return; const x = hvPick();
  if (!hvWide() || !x || HV.failed) { p.hidden = true; p.innerHTML = ''; return; }
  p.hidden = false; p.innerHTML = `<div class="hvpb">${hvPrevHtml(x)}</div><div class="sf" id="hvf">${hvFootHtml()}</div>`;
  if (chg) an(p.querySelector('.hvpv'), [{opacity:.25, transform:'translateY(6px)'}, {opacity:1, transform:'none'}], 520);
}
SH.hver = () => (setTimeout(() => { if (hvAlive() && S.sheet.k === 'hver') hvPaintPrev(); }, 0), ['버전 기록', `<div class="hv${hvWide() ? ' hv2c' : ''}"><div class="hvl"><div class="hvnm" id="hvnm">${hvNameHtml()}</div><div id="hvl">${hvListHtml()}</div></div><div class="hvpn" id="hvp" hidden></div></div>`, '', 'wd hvs']);
SH.hvsee = () => { const x = hvPick(); return x ? [x.name || hvWhen(x), `<div class="hvpb">${hvPrevHtml(x)}</div>`, `<div id="hvf">${hvFootHtml()}</div>`, 'hvs hvq'] : ['버전 기록', '', '']; };
async function hvLoad() {
  const h = HV; h.l = null; h.failed = false; h.sel = -1; const t = h.t = (h.t || 0) + 1; if (S.sheet && S.sheet.k === 'hver') hvPaintList();
  try { const l = await histList(h.id); if (HV !== h || h.t !== t) return; h.l = l; h.sel = hvWide() && l.length ? 0 : -1; }
  catch (_) { if (HV !== h || h.t !== t) return; h.l = []; h.failed = true; }
  if (S.sheet && S.sheet.k === 'hver') hvPaintList();
}
function histOpen() {
  if (S.view || !S.id || isGhost(nt())) return; if (S.edit) endEdit(); if (S.sheet && S.sheet.k === 'hver') { closeSheet(); return; }
  HV = {id:S.id, l:null, sel:-1, nameOpen:false, draft:'', saving:false, confirm:false, busy:false, failed:false, t:0};
  menuX(); sheet({k:'hver'}); hvLoad();
}
// 이름 칸에 글이 오가는 일: 칸은 다시 그리지 않는다
document.addEventListener('input', e => { if (e.target.id !== 'hvIn' || !HV) return; HV.draft = e.target.value; const b = $('hvSv'); if (b) b.disabled = HV.saving || !HV.draft.trim(); });
document.addEventListener('keydown', e => { if (e.target.id !== 'hvIn' || !HV || e.isComposing || e.keyCode === 229) return; if (e.key === 'Enter' && HV.draft.trim()) { e.preventDefault(); hvSave(); } }, true);
// 단추를 눌러도 칸이 초점을 잃지 않게(자판이 내려갔다 올라오지 않게)
document.addEventListener('pointerdown', e => { if (HV && e.target.closest && e.target.closest('#hvSv')) e.preventDefault(); });
async function hvSave() {
  const h = HV; if (!h || h.saving || !h.draft.trim()) return; const name = h.draft.trim();
  h.saving = true; hvPaintName();
  try {
    const x = await histSave(name, h.id);
    if (HV !== h) return; h.saving = false; h.nameOpen = false; h.draft = ''; h.failed = false;
    if (h.l) { h.l.unshift(x); if (h.sel >= 0) h.sel++; }
    if (hvAlive() && S.sheet.k === 'hver') { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); hvPaintName(); hvPaintList(); const r = document.querySelector('#hvl .hvr'); if (r) an(r, [{opacity:0, transform:'translateY(-8px)'}, {opacity:1, transform:'none'}], 520); }
    toast(`‘${name}’${hvRo(name)} 남겼어요`);
  } catch (e) {
    if (HV !== h) return; h.saving = false; hvPaintName(); toast(hvFail(e, '남기지'));
  }
}
async function hvRestore() {
  const h = HV, x = hvPick(); if (!h || !x || h.busy) return;
  h.busy = true; hvFoot();
  try {
    const backup = await histRestore(x);
    h.busy = false; h.confirm = false;
    if (hvAlive()) closeSheet(); render();
    toast(`${x.name ? '‘' + x.name + '’' + hvRo(x.name) : hvWhen(x) + ' 모습으로'} 되돌렸어요\n지금 모습은 버전 기록에 남았어요`, ['되돌리기', () => hvUndo(backup)]);
  } catch (e) {
    h.busy = false; if (e && e.code === 'note/changed') h.confirm = false; if (HV === h) hvFoot();
    toast(hvFail(e, '되돌리지'));
    if (e && e.code === 'note/changed' && HV === h) hvLoad();
  }
}
let hvUndoing = false;
async function hvUndo(backup) {
  if (hvUndoing) return; hvUndoing = true;
  try { await histRestore(backup); render(); toast('원래 모습으로 돌아왔어요'); }
  catch (e) { toast(hvFail(e, '되돌리지')); }
  hvUndoing = false;
}
Object.assign(ACT, {
  hvNameO() { if (!HV) return; HV.nameOpen = true; HV.draft = ''; hvPaintName(); },
  hvSave() { hvSave(); },
  hvRetry() { if (HV) hvLoad(); },
  hvPick(e) {
    if (!HV || HV.busy) return; HV.sel = +e.dataset.v; HV.confirm = false;
    if (hvWide()) { document.querySelectorAll('#hvl .hvr').forEach(b => +b.dataset.v === HV.sel ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); hvPaintPrev(true); return; }
    sheet({k:'hvsee'});
  },
  hvAsk() { if (!HV) return; HV.confirm = true; hvFoot(); const f = $('hvf'); if (f) an(f, [{transform:'translateY(8px)', opacity:.4}, {transform:'none', opacity:1}], 300); },
  hvNo() { if (HV && !HV.busy) { HV.confirm = false; hvFoot(); } },
  hvYes() { hvRestore(); },
  hvCopy() { const x = hvPick(); if (!x || !HV || HV.busy) return; try { histCopy(x); toast('새 노트로 꺼냈어요\n원래 노트는 그대로예요'); } catch (e) { toast(hvFail(e, '꺼내지')); } }
});
