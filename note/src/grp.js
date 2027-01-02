/* ---------- 묶음 ----------
   설정, 단축키처럼 여러 갈래가 든 창은 바탕을 한 단 어둡게 하고, 갈래마다 큰 제목 하나와 흰 판 하나로 나눈다(바탕 < 판, 선 대신 밝기)
   · 제목 18px 굵게는 판 밖에, 항목은 판 안에. 항목 이름은 15.5px 라 제목과 헷갈리지 않는다. 묶음 사이 30px, 묶음 안 0~12px
   · SH 가 내놓는 글은 그대로 두고 그린 다음에 나눈다: .gsh 와 짧은 .lbl 은 제목, 긴 .lbl 과 모양이나 이름이 붙은 .lbl 은 그 판의 설명 */
const GPK = new Set(['set', 'tools', 'guide', 'sets', 'fcap', 'nb', 'kd', 'infos', 'trash', 'off', 'flt', 'apn', 'new']), gHd = t => { const m = t.match(/^([^.:]{1,14})[.:] (.+)$/); return m ? [m[1], m[2]] : t.length <= 16 ? [t, ''] : null; };
// 갈래마다 색 있는 작은 그림: 같은 갈래는 어느 창에서나 같은 색이다. 여기에 없는 제목은 글만
const GIC = {계정:['cloud', 7], 글자:['pen', 8], '글자 크기 프리셋':['ud', 8], '줄과 문단':['list', 2], '되돌리기와 복사':['undo', 9], '번호와 보낼 글':['check', 6], 넣기:['plus', 5], '노트 찾고 열기':['search', 7], '보기와 창':['view', 3], '옆에 여는 것':['view', 1], '돌아가기와 닫기':['back', 9], 글:['pen', 8], '글 도구':['pen', 8], 이미지:['pic', 5], '목록과 창':['view', 3], '글머리와 제목':['list', 2], 화면:['sun', 6], '뷰 모드':['lect', 7], '내 글의 모양':['drop', 1], '자료와 휴지통':['pic', 5], '이어 둔 앱':['lnk', 3], 도움말:['info', 2], 시안에서만:['alert', 9], '글 쓰기':['pen', 8], '넣는 것':['plus', 5], '모양과 종류':['drop', 1], '보내고 챙기기':['check', 6], '찾고 정리하기':['search', 7], 보기:['view', 3], '이어 쓰는 앱':['lnk', 3]};
const gIc = h => GIC[h] && I(GIC[h][0]).includes('<svg') ? `<i class="gic" style="--c:${C(GIC[h][1])}">${I(GIC[h][0], 's')}</i>` : '';
function grpUp(k, root) {
  if (!GPK.has(k)) return; root.closest('.sheet').classList.add('gp'); const R = root.querySelector(':scope > .flt') || root, kids = [...R.children]; let sec = null, card = null, n = 0;
  const open = (h, note) => { sec = document.createElement('section'); sec.className = 'grp'; if (h) { const e = document.createElement('h3'); e.innerHTML = gIc(h) + `<span>${esc(h)}</span>`; sec.appendChild(e); } if (note) { const p = document.createElement('p'); p.className = 'gnt'; p.textContent = note; sec.appendChild(p); } card = null; R.appendChild(sec); n++; };
  kids.forEach(e => {
    if (e.classList.contains('grp')) { R.appendChild(e); sec = card = null; return; }
    if (!e.className && !e.id && !e.textContent.trim() && !e.firstElementChild) { e.remove(); return; }
    if (e.classList.contains('keyl') || e.classList.contains('seg') && !sec && /^(gdT|nbK)$/.test((e.querySelector('[data-act]') || {dataset:{}}).dataset.act)) { R.appendChild(e); return; }
    if (e.classList.contains('gsh') || e.classList.contains('lbl')) { const t = e.textContent.trim(), h = e.id || e.getAttribute('style') ? null : e.classList.contains('gsh') ? [t, ''] : gHd(t); if (!t && !e.id) { e.remove(); sec = null; return; } if (h) { e.remove(); open(...h); return; } e.classList.add('gnt'); if (card) card.appendChild(e); else { R.appendChild(e); } return; }
    if (!sec) open(''); if (!card) { card = document.createElement('div'); card.className = 'gcd'; sec.appendChild(card); } card.appendChild(e);
  });
}
// 창의 맨 위에 있는 갈래 탭은 머리 밑에 고정한다: 아래만 스크롤된다. 탭이 맨 앞에 오는 창이면 어디든 저절로(단축키, 자료실, 새 폴더, 찾은 글 …)
function tabUp(b) { const s = b.firstElementChild; if (!s || !s.matches('.seg:not(.lite),.sgx') || b.children.length < 2) return; const w = document.createElement('div'); w.className = 'stt'; w.appendChild(s); b.parentNode.insertBefore(w, b); }
{ const f = drawSheet; drawSheet = (a, d) => { const y0 = !a && $('layer').querySelector('.sb'), y = y0 ? y0.scrollTop : 0; f(a, d); const o = S.sheet, b = $('layer').querySelector('.sheet > .sb'); if (o && b) { tabUp(b); grpUp(o.k, b); if (y) b.scrollTop = y; } }; }
/* 설정: 하는 일이 같은 것끼리 여덟 갈래로 */
const sgr = (h, x, c = '') => x ? `<section class="grp ${c}"><h3>${gIc(h)}<span>${h}</span></h3><div class="gcd">${x}</div></section>` : '', gl = t => `<div class="gl">${t}</div>`;
{ const f = SH.set; SH.set = o => { const r = f(o), t = document.createElement('template'); t.innerHTML = r[1]; const op = (...a) => a.map(k => [...t.content.querySelectorAll(`.opt[data-act="${k}"]`)].map(e => e.outerHTML).join('')).join(''), sg = a => { const b = t.content.querySelector(`.seg [data-act="${a}"]`); return b ? b.closest('.seg').outerHTML : ''; }, nt1 = (s, c = '') => `<div class="lbl gnt"${c}>${s}</div>`, used = new Set();
  const say = t.content.querySelector('#tbsay'); r[1] = sgr('계정', op('acctO')) + sgr('화면', gl('밝기') + sg('theme') + gl('노트 제목 앞 표시') + sg('tmkT') + gl('노트 안에서 새 노트를 열 때') + sg('ntmT') + nt1('단독탭은 지금 노트를 닫고 새 노트만, 멀티탭은 지금 노트도 탭으로 함께 둬요') + op('qoT')) + sgr('글 도구', gl('도구 줄') + sg('tb') + (say ? say.outerHTML.replace('class="lbl"', 'class="lbl gnt"') : '') + op('coreT', 'sw1T')) + sgr('뷰 모드', gl('말하는 빠르기') + sg('cpm') + nt1('목차에 나오는 시간이 이 빠르기로 어림돼요. 뷰 모드로 끝까지 보고 나오면 실제 빠르기에 맞출 수 있어요') + gl('옆으로 넘길 때 겹치는 정도') + sg('vovT') + nt1('앞쪽의 끝이 다음 쪽 맨 위에 이만큼 다시 보여요') + op('vimT')) + sgr('내 글의 모양', op('lex', 'kinds')) + sgr('자료와 휴지통', op('lib', 'files', 'trOpen') + gl('휴지통에 두는 기간') + sg('trSet')) + sgr('이어 둔 앱', gl('주소를 열 지도 앱') + seg('mapSelect', [['naver','네이버지도'], ['kakao','카카오맵'], ['google','구글지도']], S.mapApp || 'naver') + op('apSet')) + sgr('도움말', op('guide', 'infos', 'useO')) + sgr('시안에서만', op('pasteX', 'reset'));
  return r; }; }
/* 단축키 화면: 하는 일은 왼쪽, 키는 오른쪽. 손짓과 줄 앞 글자는 이름 아래에 하는 일 */
const keyBtn = (o, k) => kCan(k) ? `<button class="kx${o.cap === kId(k) ? ' on' : ''}" data-act="keyCh" data-v="${kId(k)}" aria-label="${esc(k[5])} 단축키 바꾸기"><kbd>${o.cap === kId(k) ? '새 키' : esc(kLab(k))}</kbd></button>` : `<kbd>${k[4]}</kbd>`;
