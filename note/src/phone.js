/* ---------- 폰 첫 화면 간결하게 ----------
   HB 12/31 "폰에서는 화면에 불필요한 요소들을 많이 숨기고 줄이는 쪽으로"
   · 찾기는 설정 왼쪽의 돋보기 하나. 누르면 제자리에 찾기 칸이 펼쳐진다
   · 탭 줄(최근 · 노트북 · 예배 · 태그)은 없애고 노트북이 기본. 나머지와 회의록은 왼쪽 아래 떠 있는 단추에
   · 넓은 화면은 전과 같다(탭 줄 그대로). 모습은 style.css 의 [data-lay="one"] 이 가른다 */
const PHN = {note:'최근', day:'예배', tag:'태그', meet:'회의록'};
const sqOn = on => { const h = side.querySelector('.shead'); if (h) h.classList.toggle('sq', on); };
const phGo = (v, d) => { S.tab = v; drawList(); $('lbody').scrollTop = 0; lIn(d); save(); };
// '<' 가 있는 화면은 왼쪽 끝을 밀어도 돌아간다(back.js)
function bkTab() { const was = S.tab; return bkPeel(side, [$('nbw'), $('lbody')].filter(e => e.offsetHeight), 'wn', () => { S.tab = 'nb'; drawList(); }, () => { S.tab = was; drawList(); }, () => [side.querySelector('.lrw')]); }
// 회의록과 이어진 노트만
const meetList = () => { const A = S.notes.filter(n => n.mt).sort((a, b) => a.up < b.up ? 1 : -1); return A.length ? byDate(A, {pin:1}) : '<div class="addr">회의록과 이어진 노트가 아직 없어요.<br>노트 오른쪽 위 회의록 로고를 켜면 여기에 모여요</div>'; };
{ const f = listHtml; listHtml = () => S.tab === 'meet' && !S.q.trim() && !fOn() && !S.qf ? meetList() : f(); }
{ const f = nbHead; nbHead = () => { const plain = !S.q && !fOn() && !S.qf, h = plain && S.tab === 'meet' ? '' : f(); return lay() === 'one' && plain && PHN[S.tab] ? `<div class="nbh phh"><button class="ib" data-act="phBack" aria-label="노트북 목록으로">${I('back')}</button><b>${PHN[S.tab]}</b></div>${h}` : h; }; }
/* 떠 있는 단추(HB 27-0101): 왼쪽 아래 세로 점 셋. 모습과 움직임은 tlcpray 의 것: 누르면 점은 빠지고 동그란 단추들이 가장자리에서 밀려 나온다.
   3초 두면 접히고, 접힌 채 3초가 지나면 옅어진다. 왼쪽으로 밀어도 접힌다 */
let FAB = 0, fabT = 0, fabD = null;
function fabPut() {
  const f = side.querySelector('.phfab'); if (!f) return; f.classList.toggle('on', !!FAB); f.style.removeProperty('--fdr');
  f.querySelectorAll('.fa').forEach(b => { b.tabIndex = FAB ? 0 : -1; b.setAttribute('aria-hidden', String(!FAB)); }); const m = f.querySelector('.fm'); m.tabIndex = FAB ? -1 : 0; m.setAttribute('aria-expanded', String(!!FAB));
}
function fabArm() { clearTimeout(fabT); const f = side.querySelector('.phfab'); if (f) f.classList.remove('dim'); fabT = setTimeout(() => { if (FAB) { fabSet(0); return; } const e = side.querySelector('.phfab'); if (e) e.classList.add('dim'); }, 3000); }
function fabSet(o) { FAB = o; fabPut(); fabArm(); }
const PHA = () => [['note', I('hist')], ['day', I('lect')], ['tag', I('bm')], ['meet', '<img class="phm" src="meet-72.png" alt="">']];
{ const f = renderSide; renderSide = (...a) => { f(...a); side.insertAdjacentHTML('beforeend', `<div class="phfab">${PHA().map(([k, ic], i) => `<button class="fa" style="--n:${3 - i}" data-act="phGoT" data-v="${k}" aria-label="${PHN[k]}">${ic}</button>`).join('')}<button class="fm" data-act="phFab" aria-label="최근, 예배, 태그, 회의록">${I('vdots')}</button></div>`); fabPut(); fabArm(); }; }
document.addEventListener('pointerdown', e => {
  const t = e.target.closest && e.target.closest('.phfab'); if (!t) { if (FAB) fabSet(0); return; } fabArm(); if (FAB) fabD = {id:e.pointerId, x:e.clientX, y:e.clientY, m:0};
}, true);
document.addEventListener('pointermove', e => { const d = fabD, f = side.querySelector('.phfab'); if (!d || d.id !== e.pointerId || !f) return; const dx = e.clientX - d.x; if (!d.m && (dx > -6 || -dx < Math.abs(e.clientY - d.y))) return; d.m = 1; d.dx = dx; clearTimeout(fabT); f.classList.add('drag'); f.style.setProperty('--fdr', Math.min(0, dx) + 'px'); });
const fabUp = e => { const d = fabD; if (!d || d.id !== e.pointerId) return; fabD = null; if (!d.m) return; swEnd = Date.now(); const f = side.querySelector('.phfab'); if (f) f.classList.remove('drag'); fabSet(e.type !== 'pointercancel' && d.dx < -14 ? 0 : 1); };
document.addEventListener('pointerup', fabUp); document.addEventListener('pointercancel', fabUp);
Object.assign(ACT, {
  sqT() { const h = side.querySelector('.shead'), q = $('q'); if (h.classList.contains('sq')) { ACT.qX(); sqOn(false); return; } sqOn(true); q.focus({preventScroll:true}); },
  phFab() { fabSet(1); }, phGoT(e) { fabSet(0); phGo(e.dataset.v, 1); },
  phBack() { phGo('nb', -1); }
});
document.addEventListener('focusin', e => { if (e.target.id === 'q') sqOn(true); });
document.addEventListener('focusout', e => { if (e.target.id === 'q') setTimeout(() => { if (!S.q && !fOn() && document.activeElement !== $('q')) sqOn(false); }, 240); });
// 폰은 열 때마다 노트북에서 시작한다
if (lay() === 'one') { S.tab = 'nb'; render(); }
