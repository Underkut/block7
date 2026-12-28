// 2단계(파일 · 드라이브 · monday · 애플 메모 · 구글 노트북)의 단추와 설명은 이 값으로 숨겨 둔다
const P2 = false, TRYQ = typeof location !== 'undefined' && /[?&]try=1\b/.test(location.search), APPV = 'v. 26-1228-2', GONE = [];   // GONE: 화면에서 아주 지운 것의 이름표. 목록에 없다는 것만으로는 지우지 않는다(acct.js)
/* 서버가 켜져 있어야 되는 것들. 켜졌는지는 srv.js 가 묻고 이 기기에 적어 둔다. 0 이면 그 단추와 설명이 아예 보이지 않는다
   srv 노트 서버 · yt 유튜브 챕터 · mon monday 열쇠까지 있음 · file 파일 칸 · gd 구글 로그인 문이 노트앱을 앎 */
const F2 = {srv:0, yt:0, mon:0, file:0, gd:0}; try { if (!TRYQ) Object.assign(F2, JSON.parse(localStorage.getItem('noteapp_f2') || '{}')); else if (/[?&]all=1\b/.test(location.search)) Object.assign(F2, {file:1}); } catch (_) {}
