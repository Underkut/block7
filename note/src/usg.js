/* ---------- 버튼 기록: 끌기 손짓 ---------- (HB 12/31 "이런 것 다 들어가는 거야")
   누름이 없는 일(끌어 옮기기, 끌어 너비 바꾸기)은 일을 마치는 곳에서 센다. 모든 조각이 만들어진 뒤에 감싸야 해서 맨 끝 가까이에 둔다 */
const usG = (k, n) => usAdd('ges', k, n);
{ const f = chMove; chMove = (...a) => { usG('chMove', '챕터 끌어 옮기기'); return f(...a); }; }
{ const f = ndEnd; ndEnd = ok => { if (ok && nd) usG('ndDrag', '폴더와 노트북 끌기'); return f(ok); }; }
{ const f = rdEnd; rdEnd = ok => { if (ok && rd) usG('rdDrag', '노트 끌어 옮기기'); return f(ok); }; }
{ const f = lyPut; lyPut = (...a) => { usG('lyDrag', '이미지 끌어 놓기'); return f(...a); }; }
{ const f = lyPutB; lyPutB = (...a) => { usG('lyDrag', '이미지 끌어 놓기'); return f(...a); }; }
{ const f = lrUp; lrUp = no => { if (!no && LR.dr && LR.dr.m) usG('lrDrag', '폴더 줄 끌기'); return f(no); }; }
{ const f = lrStep; lrStep = d => { usG('lrStep', '폴더 줄 한 칸'); return f(d); }; }
{ const f = arDrop; arDrop = (...a) => { usG('arDrag', '도구 배치 끌기'); return f(...a); }; }
// 열의 가장자리와 창 사이: 끄는 동안 붙는 표시로 알아본다
window.addEventListener('pointerup', () => { if (shell.classList.contains('rzing')) usG('cwDrag', '열 너비 끌기'); else if (desk.classList.contains('drag')) usG('dkDrag', '창 끌기'); }, true);
const usSideOpen = () => usG('sideOpen', '왼쪽 끝에서 목록 열기');
