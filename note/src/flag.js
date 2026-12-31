// 2단계(파일 · 드라이브 · monday · 애플 메모 · 구글 노트북)의 단추와 설명은 이 값으로 숨겨 둔다
const P2 = false, TRYQ = typeof location !== 'undefined' && /[?&]try=1\b/.test(location.search), APPV = 'v. 26-1231-18', GONE = [];   // GONE: 화면에서 아주 지운 것의 이름표. 목록에 없다는 것만으로는 지우지 않는다(acct.js)
/* 2단계의 묶음마다 하나씩 켠다: 다 만든 것은 1. 단추는 다 만들었고(PT) 서버도 켜졌을 때(F2)만 보인다. 켜지고 꺼질 때마다 p2Fix 가 목록들을 맞춘다 */
const PT = {file:1, mon:1, drv:1, gn:1, apn:1}, p2 = k => P2 || !!PT[k] && !!(k === 'file' ? F2.file : k === 'mon' ? F2.srv : k === 'apn' ? F2.apn : F2.gd), P2R = [], p2Fix = () => P2R.forEach(f => f());
const p2Put = (A, x, on, i) => { const k = A.indexOf(x); if (on && k < 0) A.splice(i === undefined ? A.length : i, 0, x); else if (!on && k >= 0) A.splice(k, 1); };
/* 서버가 켜져 있어야 되는 것들. 켜졌는지는 srv.js 가 묻고 이 기기에 적어 둔다. 0 이면 그 단추와 설명이 아예 보이지 않는다
   srv 노트 서버 · yt 유튜브 챕터 · mon monday 열쇠까지 있음 · file 파일 칸 · gd 구글 로그인 문이 노트앱을 앎 · gdOn 구글에 이어져 있음 · gdf 고른 파일을 볼 권한까지 있음 · apn 애플 메모의 우체통 */
const F2 = {srv:0, yt:0, mon:0, file:0, gd:0, gdOn:0, gdf:0, apn:0}; try { if (!TRYQ) Object.assign(F2, JSON.parse(localStorage.getItem('noteapp_f2') || '{}')); else if (/[?&]all=1\b/.test(location.search)) Object.assign(F2, {file:1, srv:1, mon:1, gd:1, apn:1}); } catch (_) {}
