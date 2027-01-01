/* ---------- 처음 모습과 틀 ----------
   새 노트의 틀(TPL)을 쓰는 짧은 표기: 줄 앞 '>' 하나 = 한 단계 · '* ' 글머리 · '- ' 줄표 · '@요 15:4-5' 성경 본문 · [색크기모양|글]  (1~9 색 · s 작게 · L 크게 · X 아주 크게 · b 굵게 · / 기울임)
   진짜 앱에는 예시 노트가 없다. 노트북 세 개만 두고 비어 있는 채로 시작한다 */
function N(src, paint = 1e9) {
  let o = [];
  src.replace(/^\n|\n\s*$/g, '').split('\n').forEach(x => {
    let m = x.match(/^(>*)(\* |- )?(.*)$/), lv = m[1].length, b = m[2] ? m[2] === '* ' ? 1 : 2 : 0; if (m[3][0] === '@') { o.push(...verseLines(refsIn(m[3])[0], lv)); return; }
    let t = '', k = ''; m[3].split(/(\[[0-9sLXb/]+\|[^\]]*\])/).forEach(p => { const g = p.match(/^\[([0-9sLXb/]+)\|([^\]]*)\]$/); if (!g) { t += p; k += rep(PL, p.length); return; } const f = g[1], y = mk(+(f.match(/\d/) || 0), f.includes('X') ? 3 : f.includes('L') ? 2 : f.includes('s') ? 1 : 0, f.includes('b'), f.includes('/')); t += g[2]; k += rep(y, g[2].length); });
    o.push(ln(t, k, {lv, b}));
  });
  // 줄 전체가 큰 글씨인 들여쓰지 않은 줄은 제목 1, 초록 굵은 짧은 줄은 제목 2 로. 색은 손으로 준 대로 남는다
  o.forEach(l => { if (autoH(l)) { l.h = 1; unZ(l); } else if (!l.lv && !l.b && l.t && l.t.length < 9 && [...l.m].every(c => c === mk(7, 0, 1)) && !refsIn(l.t)[0]) { l.h = 2; unZ(l); } });
  const n = Math.min(paint, o.length); return [...opSuggest(o.slice(0, n)), ...o.slice(n)];
}
/* 오늘: 자정을 넘기거나 며칠 켜 둔 채로 다시 열어도 맞게 (dayTick). 시험에서는 window.__TODAY 로 정한다 */
const dayNow = () => { if (typeof window !== 'undefined' && window.__TODAY) return window.__TODAY; const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
let TODAY = dayNow();
// 한글 가사 첫 네 줄을 두 줄로: 이름표와 빈 줄은 세지 않고, 1+2, 3+4 를 빈칸으로 잇는다
const joinLy = t => { const a = (t || '').split('\n').map(s => s.trim()).filter(s => s && !/^[\[(<].*[\])>]$/.test(s)).slice(0, 4), r = []; for (let i = 0; i < a.length; i += 2) r.push(a.slice(i, i + 2).join(' ')); return r; };
const WK = {}, LY = {}, PIC = P2 ? {} : new Proxy({}, {get(t, k) { if (!(k in t)) picWant(k); return t[k]; }}), DV = {}, YTX = '', PASTE = {};   // 2단계(monday · 악보 · 드라이브)의 자리. 지금은 비어 있다
// 노트북: 틀(k)을 정해 두면 그 틀로 쓴 노트가 저절로 들어온다. 이름표(id)를 정해 두어, 여러 기기에서 처음 열어도 같은 노트북이 둘이 되지 않는다
const NBS = () => [
  {id:'b1', no:1, n:'설교', c:2, ic:'lect', k:'ser', v:'date'}, {id:'b2', no:2, n:'예배 멘트', c:6, ic:'comment', k:'ment', v:'date'}, {id:'b3', no:3, n:'원어 사전', c:7, ic:'k_han', k:'dic', v:'abc'}];
// 서식 세트의 처음 모양. z 는 편집 화면의 글자 크기(px), 뷰 모드에서는 본문에 대한 비율로 함께 커진다
// m 은 줄에 붙는 표시: 0 없음 · 1 네모 · 2 막대 · 3 꼬리표 · 4 밑줄. 처음 모양에는 제목 5 의 꼬리표만 두고, 나머지 표시는 서식 창에서 골라 붙인다. 제목 4 는 작은 색 제목, 제목 5 는 한눈에 띄는 색 꼬리표(적용, 예화, 기도 같은 짧은 말)
const STK = ['t', '1', '2', '3', '4', '5', 'p'], STN = {t:'제목', 1:'제목 1', 2:'제목 2', 3:'제목 3', 4:'제목 4', 5:'제목 5', p:'본문'}, y0 = (z, w = 400, c = 0, h = 1.45, m = 0) => ({z, w, c, h, m});
const SETS = () => [
  // 제목 1 · 2 · 3 은 27-0102 에 더 크게, 단계마다 차이가 나게 키웠다(hv:2). 옛 값으로 만든 세트는 hsty.js 가 한 번 옮긴다
  {id:'y-ser', n:'설교', hv:2, st:{t:y0(34, 700, 0, 1.35), 1:y0(30, 700), 2:y0(25, 700), 3:y0(21, 700, 0, 1.7), 4:y0(17, 700, 3, 1.7), 5:y0(14, 700, 5, 1.6, 3), p:y0(17, 400, 0, 1.85)}},
  {id:'y-ment', n:'예배 멘트', hv:2, st:{t:y0(34, 700, 0, 1.35), 1:y0(30, 700), 2:y0(25, 700, 0, 1.6), 3:y0(21, 600, 0, 1.7), 4:y0(18, 700, 2, 1.7), 5:y0(14, 700, 8, 1.6, 3), p:y0(18, 400, 0, 1.85)}},
  {id:'y-dic', n:'원어', hv:2, st:{t:y0(31, 700, 0, 1.35), 1:y0(27, 700), 2:y0(22, 700, 7, 1.7), 3:y0(19, 600, 9, 1.7), 4:y0(16, 700, 7, 1.7), 5:y0(13, 700, 9, 1.6, 3), p:y0(17, 400, 0, 1.75)}},
  {id:'y-etc', n:'메모', hv:2, st:{t:y0(32, 700, 0, 1.35), 1:y0(28, 700), 2:y0(23, 700, 0, 1.6), 3:y0(19, 700, 0, 1.7), 4:y0(16, 700, 2, 1.7), 5:y0(13, 700, 5, 1.6, 3), p:y0(16, 400, 0, 1.75)}}
], KSS = () => ({ser:'y-ser', ment:'y-ment', dic:'y-dic', etc:'y-etc'});
const KD = {ser:'설교', ment:'예배 멘트', dic:'원어', etc:'메모'};
const PLS = () => [{n:'카카오톡', f:'talk'}, {n:'주보', f:'para'}];
const seed = () => [], cardSeed = g => ln('', '', {x:'ai', g:{ls:[], f:1, vw:0, q:'', ...g}}), seedYt = () => ({}), seedTags = () => [], SAVED = () => [], seedAI = () => [], seedFiles = () => ({});
// 새 노트의 틀
const TPL = {
  ser: () => N(`[Lb|여는 이야기]\n\n\n[2Lb|첫째, ]\n\n\n[1Lb|둘째, ]\n\n\n[3Lb|셋째, ]\n\n\n[Lb|닫는 기도]\n`),
  ment: () => N(`[8Lb|영상]\n\n\n[7Lb|부별 찬양]\n* 1부: \n* 2부: \n* 3부: \n\n[Lb|광고]\n\n\n[2Lb|헌금]\n`),
  dic: () => N(`[7b|뜻]\n\n\n[7b|함께 볼 말]\n* \n\n[7b|본문]\n`), etc: () => [ln('')]
};
