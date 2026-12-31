/* ---------- 폰 첫 화면 간결하게 ----------
   HB 12/31 "폰에서는 화면에 불필요한 요소들을 많이 숨기고 줄이는 쪽으로"
   · 찾기는 설정 왼쪽의 돋보기 하나. 누르면 제자리에 찾기 칸이 펼쳐진다
   · 탭 줄(최근 · 노트북 · 예배 · 태그)은 없애고 노트북이 기본. 나머지와 회의록은 오른쪽 위 1/3 높이의 떠 있는 단추에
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
{ const f = renderSide; renderSide = (...a) => { f(...a); side.insertAdjacentHTML('beforeend', `<button class="phfab" data-act="phFab" aria-label="최근, 예배, 태그, 회의록">${I('list')}</button>`); }; }
Object.assign(ACT, {
  sqT() { const h = side.querySelector('.shead'), q = $('q'); if (h.classList.contains('sq')) { ACT.qX(); sqOn(false); return; } sqOn(true); q.focus({preventScroll:true}); },
  phFab(e) { const go = v => () => phGo(v, 1); menu([['hist', PHN.note, go('note')], ['lect', PHN.day, go('day')], ['bm', PHN.tag, go('tag')], ['<img class="phm" src="meet-72.png" alt="">', PHN.meet, go('meet')]], e.getBoundingClientRect()); },
  phBack() { phGo('nb', -1); }
});
document.addEventListener('focusin', e => { if (e.target.id === 'q') sqOn(true); });
document.addEventListener('focusout', e => { if (e.target.id === 'q') setTimeout(() => { if (!S.q && !fOn() && document.activeElement !== $('q')) sqOn(false); }, 240); });
// 폰은 열 때마다 노트북에서 시작한다
if (lay() === 'one') { S.tab = 'nb'; render(); }
