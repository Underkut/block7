/* 회의록 앱의 가벼운 먼데이를 먼데이 없이 눌러 보고 시험하는 자리. 보드 · 사람 · 글 · 파일은 모두 지어낸 것.
   note-functions/src/mw.js 가 주는 답과 같은 모양으로 답한다: window.__MEET_TEST.mon = MEET_MON().ask */
window.MEET_MON = function () {

const MP = {me:'나', u1:'이서준', u2:'박보람', u3:'정다온', u4:'최시우', u5:'한별이', u6:'오나래', t1:'디자인팀'};
const svgU = s => 'data:image/svg+xml,' + encodeURIComponent(s);
// 시안용 그림: 포스터 · 평면도 · 사진 자리
const mwPic = {
  poster:(a, b, c1, c2) => svgU(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><rect width="600" height="800" fill="${c1}"/><circle cx="430" cy="210" r="120" fill="${c2}"/><path d="M0 560Q150 440 300 540T600 500V800H0z" fill="${c2}" opacity=".45"/><path d="M0 640Q180 540 330 630T600 600V800H0z" fill="#fff" opacity=".28"/><text x="48" y="120" font-family="sans-serif" font-size="58" font-weight="700" fill="#fff">${a}</text><text x="50" y="172" font-family="sans-serif" font-size="27" fill="#fff" opacity=".9">${b}</text></svg>`),
  plan:() => svgU('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560"><rect width="800" height="560" fill="#f7f6f2"/><g fill="none" stroke="#5b6270" stroke-width="7"><path d="M60 60h680v440H60zM60 300h300M360 60v160M360 300v200M560 60v240h180"/></g><g fill="#c9d3e2"><rect x="110" y="110" width="60" height="40" rx="6"/><rect x="200" y="110" width="60" height="40" rx="6"/><rect x="110" y="190" width="60" height="40" rx="6"/><rect x="200" y="190" width="60" height="40" rx="6"/><rect x="420" y="360" width="80" height="50" rx="6"/><rect x="540" y="360" width="80" height="50" rx="6"/></g><g font-family="sans-serif" font-size="24" fill="#3c424d"><text x="110" y="280">모임방</text><text x="110" y="420">창고</text><text x="620" y="190">준비실</text><text x="480" y="460">큰방</text></g></svg>'),
  place:(a, c) => svgU(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560"><rect width="800" height="560" fill="#cfe3ee"/><circle cx="640" cy="120" r="52" fill="#fff3c4"/><path d="M0 330L190 170 330 300 470 140 800 340V560H0z" fill="${c}"/><path d="M0 420Q220 350 430 420T800 400V560H0z" fill="#8fb07c"/><path d="M330 470h140v-70l-70-46-70 46z" fill="#fff"/><text x="40" y="520" font-family="sans-serif" font-size="32" font-weight="700" fill="#fff">${a}</text></svg>`),
  table:() => svgU(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520"><rect width="800" height="520" fill="#fff"/><rect x="40" y="40" width="720" height="56" fill="#e8ecf2"/><g stroke="#d5dae2" stroke-width="2">${[96, 166, 236, 306, 376, 446].map(y => `<path d="M40 ${y}h720"/>`).join('')}<path d="M300 40v406M520 40v406"/></g><g font-family="sans-serif" font-size="23" fill="#3c424d"><text x="60" y="76">시간</text><text x="320" y="76">할 일</text><text x="540" y="76">맡은 사람</text><text x="60" y="140">9:00</text><text x="320" y="140">음향 확인</text><text x="60" y="210">9:30</text><text x="320" y="210">리허설</text><text x="60" y="280">10:20</text><text x="320" y="280">입장 안내</text><text x="60" y="350">11:00</text><text x="320" y="350">시작</text></g></svg>`)
};
const MA = {};   // 첨부: {id, n 이름, x 확장자, sz, k img|file|link, s 그림, pg 쪽 수}
const mA = (id, n, sz, o = {}) => { MA[id] = Object.assign({id, n, x:(/\.([a-z0-9]+)$/i.exec(n) || ['', ''])[1].toLowerCase(), sz, k:o.s ? 'img' : 'file'}, o); return id; };
const MB = {}, MI = {}; let mwN = 100; const nid = () => 'n' + (++mwN);
const mBd = (id, n, ws, hue, gs, cols, o = {}) => MB[id] = Object.assign({id, n, ws, hue, gs, cols, its:[]}, o);
const mIt = (b, g, n, v = {}, o = {}) => { const it = Object.assign({id:o.id || nid(), b, g, n, v, sub:[], ups:[], cr:['u2', '2026-12-20 10:00'], up:'2026-12-29 14:00'}, o); MI[it.id] = it; if (!o.pa) MB[b].its.push(it.id); else MI[o.pa].sub.push(it.id); return it; };
const at = '\u2060', U = (by, d, t, o = {}) => Object.assign({id:'u' + nid(), by, at:d, t, fs:[], re:[]}, o), R = U;

/* 1. 주일 준비: 한 주에 묶음 하나, 열이 많고 하위 항목이 많은 보드 */
const sSt = [['대기', 'gr'], ['초안', 'bl'], ['확인 요청', 'do'], ['확정', 'ok'], ['보류', 'no']], sOk = [['아직', 'gr'], ['진행 중', 'do'], ['완료', 'ok'], ['막힘', 'no']];
mBd('b1', '주일 준비', '예배', 4, [['s0', '2027. 1. 3'], ['s1', '2027. 1. 10'], ['s2', '2027. 1. 17'], ...Array.from({length:22}, (_, i) => { const d = new Date(Date.UTC(2026, 11, 27 - i * 7)); return ['p' + i, `${d.getUTCFullYear()}. ${d.getUTCMonth() + 1}. ${d.getUTCDate()}`]; })], [
  {id:'who', t:'담당', ty:'people'}, {id:'st', t:'순서지', ty:'status', l:sSt}, {id:'vd', t:'영상', ty:'status', l:sOk}, {id:'sd', t:'음향', ty:'status', l:sOk}, {id:'tl', t:'준비 기간', ty:'timeline'}, {id:'nt', t:'메모', ty:'long_text'}, {id:'lk', t:'자료 폴더', ty:'link'}, {id:'rl', t:'연결된 소식', ty:'board_relation'}, {id:'mr', t:'소식 상태', ty:'mirror'}, {id:'ck', t:'최종 확인', ty:'checkbox'}, {id:'fl', t:'파일', ty:'file'}, {id:'no', t:'번호', ty:'auto_number'}, {id:'lu', t:'마지막 수정', ty:'last_updated'}], {cur:'s0', seen:'2026-12-30 09:00', pin:1});
mA('a1', '첫 주일 순서지 초안.pdf', 1240000, {pg:3}); mA('a2', '오프닝 화면.png', 820000, {s:mwPic.poster('새해, 첫걸음', '2027년 1월 3일', '#3f6f8f', '#f0c987')}); mA('a3', '리허설 시간표.png', 310000, {s:mwPic.table()}); mA('a4', '자막 원고.docx', 48000);
const i1 = mIt('b1', 's0', '첫 주일 예배 순서', {who:['me', 'u2'], st:2, vd:1, sd:2, tl:['2026-12-28', '2027-01-02'], nt:'새해 첫 예배라 시작을 5분 앞당깁니다.\n오프닝 화면 다음에 바로 환영 인사로 이어집니다.', lk:{u:'https://example.com/folder', t:'1월 첫 주 폴더'}, rl:['i20'], mr:'확인 중', ck:false, fl:['a1'], no:412, lu:['u2', '2026-12-31 18:20']}, {id:'i1', up:'2026-12-31 18:20', ups:[
  U('u2', '2026-12-31 17:42', `@나${at} 순서지 초안 올렸습니다. 세 군데만 봐 주세요.\n- 환영 인사를 누가 할지\n- 둘째 순서와 셋째 순서를 바꿔도 되는지\n- 마치는 시간이 11시 50분으로 괜찮은지\n오늘 저녁까지 주시면 내일 아침에 인쇄 맡기겠습니다.`, {id:'x1', fs:['a1'], re:[R('u3', '2026-12-31 17:58', '둘째와 셋째를 바꾸면 영상이 먼저 나와야 해서 화면 준비가 3분 더 필요해요.'), R('u2', '2026-12-31 18:20', `그럼 그대로 두는 쪽으로 할게요. @나${at} 환영 인사만 정해 주시면 됩니다.`)]}),
  U('u3', '2026-12-30 11:05', '오프닝 화면과 리허설 시간표입니다. 화면 글씨는 조금 더 키울 예정이에요.\n참고한 자료: https://example.com/opening-guide', {id:'x2', fs:['a2', 'a3'], re:[R('me', '2026-12-30 11:40', '좋아요. 날짜는 조금 더 작게 해도 될 것 같아요.')]}),
  U('u4', '2026-12-29 09:12', '음향 점검은 토요일 오후 4시에 합니다.', {id:'x3'})]});
[['환영 인사 원고', {who:['me'], st:0}], ['자막 파일', {who:['u3'], st:2}], ['안내 위치표', {who:['u1'], st:3}], ['인쇄 맡기기', {who:['u2'], st:0}]].forEach(([n, v], k) => mIt('b1', 's0', n, v, {pa:'i1', id:'i1' + 'abcd'[k], ups:k === 1 ? [U('u3', '2026-12-31 15:00', '자막 원고 올려 둡니다. 맞춤법만 한 번 봐 주세요.', {id:'x4', fs:['a4']})] : []}));
mIt('b1', 's0', '영상 소식 편집', {who:['u3'], st:1, vd:1, tl:['2026-12-29', '2027-01-02'], no:413, lu:['u3', '2026-12-31 20:02']}, {id:'i2', up:'2026-12-31 20:02', ups:[U('u3', '2026-12-31 20:02', '1차 편집본은 내일 오전에 올리겠습니다.', {id:'x5'})]});
mIt('b1', 's0', '강단과 꽃', {who:['u6'], st:3, vd:0, sd:0, no:414}, {id:'i3'});
mIt('b1', 's0', '새로 오신 분 안내', {who:['u1', 'u5'], st:3, sd:0, tl:['2026-12-30', '2027-01-03'], no:415}, {id:'i4'});
mIt('b1', 's0', '주차 안내 인원', {who:['u5'], st:4, no:416, nt:'두 명이 더 필요합니다.'}, {id:'i5', up:'2026-12-31 12:10', ups:[U('u5', '2026-12-31 12:10', `@나${at} 주차 안내 두 분이 비어 있어요. 이번 주만 도와주실 분을 알아봐도 될까요?`, {id:'x6'})]});
mIt('b1', 's1', '둘째 주일 예배 순서', {who:['me', 'u2'], st:0, vd:0, sd:0, tl:['2027-01-04', '2027-01-09'], no:420}, {id:'i6'}); mIt('b1', 's1', '둘째 주 영상', {who:['u3'], st:0, no:421}, {id:'i7'}); mIt('b1', 's2', '셋째 주일 예배 순서', {who:['u2'], st:0, no:424}, {id:'i8'});
for (let k = 0; k < 22; k++) ['예배 순서', '영상 소식 편집', '강단과 꽃', '안내와 주차'].forEach((n, j) => mIt('b1', 'p' + k, n, {who:[['u2', 'u3', 'u6', 'u5'][j]], st:3, vd:j === 1 ? 2 : undefined, no:400 - k * 4 + j, ck:true}, {up:'2026-12-27 15:00'}));

/* 2. 소식과 광고 */
const nSt = [['받음', 'gr'], ['쓰는 중', 'do'], ['확인 중', 'bl'], ['게시 중', 'ok'], ['게시 끝', 'gr'], ['고쳐 주세요', 'no']];
mBd('b2', '소식과 광고', '알림', 1, [['g1', '이번 주'], ['g2', '다음 주'], ['g3', '1월에 나갈 것'], ['g4', '지난 소식']], [
  {id:'st', t:'상태', ty:'status', l:nSt}, {id:'who', t:'담당', ty:'people'}, {id:'rq', t:'요청한 사람', ty:'people'}, {id:'dt', t:'나가는 날', ty:'date'}, {id:'ty', t:'나갈 곳', ty:'dropdown', l:['화면', '인쇄물', '말로', '누리집']}, {id:'tt', t:'글 제목', ty:'text'}, {id:'bd', t:'글 내용', ty:'long_text'}, {id:'lk', t:'신청 링크', ty:'link'}, {id:'fl', t:'그림', ty:'file'}, {id:'cr', t:'만든 때', ty:'creation_log'}], {cur:'g1', seen:'2026-12-31 08:00', pin:1});
mA('a5', '새해 모임 포스터.png', 1900000, {s:mwPic.poster('새해 모임', '1월 9일 토요일 저녁 6시', '#7a5a86', '#f2b8a0')}); mA('a6', '새해 모임 포스터 (글 없는 것).png', 1500000, {s:mwPic.poster('', '', '#7a5a86', '#f2b8a0')}); mA('a7', '신청서 양식.hwp', 62000);
mIt('b2', 'g1', '새해 모임 안내', {st:2, who:['me'], rq:['u1'], dt:'2027-01-03', ty:['화면', '말로'], tt:'새해 모임에 초대합니다', bd:'새해를 함께 시작하는 저녁 모임입니다.\n1월 9일 토요일 저녁 6시, 2층 큰방\n저녁 식사를 준비하니 6일까지 신청해 주세요.\n아이들은 옆 모임방에서 따로 돌봐 드립니다.', lk:{u:'https://example.com/newyear', t:'모임 신청'}, fl:['a5', 'a6'], cr:['u1', '2026-12-28 10:12']}, {id:'i20', up:'2026-12-31 21:15', ups:[
  U('u1', '2026-12-31 21:15', `@나${at} 문구가 조금 긴 것 같아서 짧은 판도 적어 봤어요. 어느 쪽이 좋을까요?\n짧은 판: 1월 9일 토요일 저녁 6시, 새해 모임. 6일까지 신청해 주세요.`, {id:'x10'}),
  U('u6', '2026-12-30 16:30', '포스터 두 가지입니다. 글 없는 것은 화면 배경으로 쓰세요.', {id:'x11', fs:['a5', 'a6'], re:[R('me', '2026-12-30 17:02', '색이 좋네요. 큰 것으로 쓸게요.'), R('u6', '2026-12-30 17:10', '네, 원본은 폴더에 넣어 두겠습니다.')]})]});
mIt('b2', 'g1', '겨울 배움터 모집', {st:3, who:['u2'], rq:['u5'], dt:'2027-01-03', ty:['화면', '인쇄물'], tt:'겨울 배움터, 함께해요', bd:'1월 18일부터 나흘 동안 열립니다.\n초등 1학년부터 6학년까지 신청할 수 있습니다.', lk:{u:'https://example.com/winter', t:'배움터 신청'}, cr:['u5', '2026-12-22 09:00']}, {id:'i21', ups:[U('u5', '2026-12-29 10:00', '신청서 양식도 같이 올립니다.', {id:'x12', fs:['a7']})]});
mIt('b2', 'g1', '주차장 공사 알림', {st:5, who:['u4'], rq:['u5'], dt:'2027-01-03', ty:['말로'], tt:'', bd:''}, {id:'i22', up:'2026-12-31 13:40', ups:[U('u4', '2026-12-31 13:40', '공사 날짜가 아직 정해지지 않아서 글을 못 쓰고 있어요.', {id:'x13'})]});
mIt('b2', 'g2', '독서 모임 첫날', {st:1, who:['u2'], dt:'2027-01-10', ty:['화면']}, {id:'i23'}); mIt('b2', 'g2', '봉사자 모집', {st:0, who:['me'], rq:['u5'], dt:'2027-01-10', ty:['화면', '누리집']}, {id:'i24'}); mIt('b2', 'g3', '봄 나들이 미리 알림', {st:0, who:['u1'], dt:'2027-01-24'}, {id:'i25'});
['연말 모임', '따뜻한 겨울 나눔', '성탄 음악회', '달력 나눠 드립니다', '김장 봉사', '가을 바자회'].forEach((n, k) => mIt('b2', 'g4', n, {st:4, who:['u2'], dt:`2026-12-${String(27 - k * 3).padStart(2, '0')}`}));

/* 3. 봄 나들이: 견적 · 돈 · 사진 */
mBd('b3', '봄 나들이', '행사', 3, [['h1', '장소 후보'], ['h2', '준비할 것'], ['h3', '끝난 일']], [
  {id:'st', t:'상태', ty:'status', l:[['알아보는 중', 'do'], ['견적 받음', 'bl'], ['정함', 'ok'], ['어려움', 'no']]}, {id:'pr', t:'급한 정도', ty:'status', l:[['높음', 'no'], ['보통', 'do'], ['낮음', 'gr']]}, {id:'who', t:'담당', ty:'people'}, {id:'dt', t:'기한', ty:'date'}, {id:'mn', t:'예상 비용', ty:'numbers', u:'원'}, {id:'rn', t:'실제 비용', ty:'numbers', u:'원'}, {id:'ps', t:'들어가는 인원', ty:'numbers', u:'명'}, {id:'lk', t:'누리집', ty:'link'}, {id:'ph', t:'전화', ty:'phone'}, {id:'im', t:'사진', ty:'file'}, {id:'ct', t:'견적서', ty:'file'}, {id:'nt', t:'살펴본 것', ty:'long_text'}], {cur:'h1', seen:'2026-12-29 09:00', pin:1});
mA('a10', '푸른솔 쉼터.png', 1100000, {s:mwPic.place('푸른솔 쉼터', '#5f8a8b')}); mA('a11', '강변 마루.png', 1300000, {s:mwPic.place('강변 마루', '#7d86a8')}); mA('a12', '푸른솔 견적서.pdf', 210000, {pg:2}); mA('a13', '강변 마루 견적.xlsx', 34000); mA('a14', '가는 길 영상.mp4', 24500000);
mIt('b3', 'h1', '푸른솔 쉼터', {st:1, pr:0, who:['me', 'u1'], dt:'2027-01-08', mn:2400000, ps:120, lk:{u:'https://example.com/pine', t:'푸른솔 쉼터'}, ph:'예시 번호', im:['a10'], ct:['a12'], nt:'방이 12개라 가족끼리 나누기 좋습니다.\n비가 오면 쓸 수 있는 강당이 있습니다.\n버스가 정문까지 들어갑니다.'}, {id:'i30', up:'2026-12-31 16:05', ups:[
  U('u1', '2026-12-31 16:05', `견적 받았습니다. 120명 기준으로 밥값까지 들어 있어요.\n1월 8일까지 답을 주면 이 가격으로 잡아 준다고 합니다. @나${at} 회의에서 정해 주시면 바로 연락할게요.`, {id:'x20', fs:['a12', 'a10']}), U('u1', '2026-12-28 14:00', '가는 길을 찍어 봤어요. 마지막 길이 조금 좁습니다.', {id:'x21', fs:['a14']})]});
mIt('b3', 'h1', '강변 마루', {st:1, pr:1, who:['u1'], dt:'2027-01-08', mn:1900000, ps:90, im:['a11'], ct:['a13'], nt:'값은 싸지만 90명까지만 들어갑니다.\n강당이 없습니다.'}, {id:'i31', ups:[U('u1', '2026-12-30 10:20', '강변 마루 견적도 올립니다. 인원이 넘치면 어려울 것 같아요.', {id:'x22', fs:['a13', 'a11']})]});
mIt('b3', 'h1', '도토리 숲', {st:3, pr:2, who:['u1'], nt:'5월에는 이미 다 찼습니다.'}, {id:'i32'});
[['버스 알아보기', 0, ['u5'], '2027-02-10', 900000], ['보험', 0, ['u2'], '2027-04-01', 150000], ['간식', 0, ['u6'], '2027-04-20', 300000], ['이름표', 0, ['u6'], '2027-04-20', 40000], ['사진 찍을 사람', 0, ['me'], '2027-03-31']].forEach(([n, st, who, dt, mn], k) => mIt('b3', 'h2', n, {st, pr:k ? 2 : 1, who, dt, mn}, {id:'i3' + (3 + k)}));
mIt('b3', 'h3', '날짜 정하기', {st:2, who:['me'], dt:'2026-12-22'}, {id:'i38'});

/* 4. 공간과 물품 */
mBd('b4', '공간과 물품', '살림', 2, [['q1', '살 것'], ['q2', '고칠 것'], ['q3', '마친 것']], [
  {id:'st', t:'상태', ty:'status', l:[['요청', 'gr'], ['견적 중', 'do'], ['승인', 'bl'], ['끝남', 'ok'], ['보류', 'no']]}, {id:'rq', t:'요청한 사람', ty:'people'}, {id:'who', t:'담당', ty:'people'}, {id:'mn', t:'금액', ty:'numbers', u:'원'}, {id:'dt', t:'필요한 날', ty:'date'}, {id:'fl', t:'견적서', ty:'file'}, {id:'nt', t:'까닭', ty:'long_text'}], {cur:'q1', seen:'2026-12-31 08:00', pin:1});
mA('a15', '2층 평면도.png', 640000, {s:mwPic.plan()}); mA('a16', '의자 견적 3곳.xlsx', 41000);
mIt('b4', 'q1', '2층 모임방 의자 30개', {st:1, rq:['u5'], who:['u4'], mn:1350000, dt:'2027-01-20', fl:['a16'], nt:'지금 의자는 흔들리는 것이 열두 개입니다.\n쌓아 둘 수 있는 것으로 바꾸려고 합니다.'}, {id:'i40', up:'2026-12-31 10:00', ups:[U('u4', '2026-12-31 10:00', '세 곳 견적을 표로 모았습니다. 둘째 집이 값과 튼튼함이 모두 좋아 보여요.\n놓을 자리는 평면도에 표시했습니다.', {id:'x30', fs:['a16', 'a15']})]});
mIt('b4', 'q1', '무선 마이크 건전지', {st:2, who:['u4'], mn:60000, dt:'2027-01-05'}, {id:'i41'}); mIt('b4', 'q2', '큰방 문 손잡이', {st:0, rq:['u6'], who:['u4']}, {id:'i42'}); mIt('b4', 'q2', '계단 등', {st:1, who:['u4'], dt:'2027-01-12'}, {id:'i43'}); mIt('b4', 'q3', '난방기 청소', {st:3, who:['u4'], mn:220000}, {id:'i44'});

/* 5. 디자인 부탁 */
mBd('b5', '디자인 부탁', '알림', 5, [['r1', '하는 중'], ['r2', '기다리는 중'], ['r3', '마친 것']], [
  {id:'st', t:'상태', ty:'status', l:[['받음', 'gr'], ['만드는 중', 'do'], ['시안 확인', 'bl'], ['마침', 'ok']]}, {id:'who', t:'담당', ty:'people'}, {id:'dt', t:'마감', ty:'date'}, {id:'sz', t:'크기', ty:'dropdown', l:['화면 16:9', '포스터 A3', '명함', '현수막']}, {id:'fl', t:'시안', ty:'file'}, {id:'dc', t:'안내문', ty:'doc'}], {cur:'r1', seen:'2026-12-31 08:00', pin:0});
mIt('b5', 'r1', '새해 모임 포스터', {st:2, who:['t1', 'u6'], dt:'2027-01-02', sz:['포스터 A3', '화면 16:9'], fl:['a5'], dc:'포스터 만들 때 지킬 것'}, {id:'i50'}); mIt('b5', 'r1', '배움터 이름표', {st:1, who:['u6'], dt:'2027-01-12', sz:['명함']}, {id:'i51'}); mIt('b5', 'r2', '봄 나들이 현수막', {st:0, who:['u6'], dt:'2027-04-10', sz:['현수막']}, {id:'i52'});
/* 이름만 있는 보드들 */
[['b6', '한 해 일정', '모두', 6], ['b7', '영상 만들기', '알림', 7], ['b8', '자원봉사 신청', '사람', 1], ['b9', '배움터 준비', '행사', 3], ['b10', '회계 서류', '살림', 2], ['b11', '누리집 고치기', '알림', 5], ['b12', '장비 빌려주기', '살림', 4]].forEach(([id, n, ws, h]) => { mBd(id, n, ws, h, [['z1', '하는 일'], ['z2', '마친 일']], [{id:'st', t:'상태', ty:'status', l:sOk}, {id:'who', t:'담당', ty:'people'}, {id:'dt', t:'날짜', ty:'date'}], {cur:'z1', seen:'2026-12-31 08:00'}); ['첫째 할 일', '둘째 할 일', '셋째 할 일'].forEach((x, k) => mIt(id, k < 2 ? 'z1' : 'z2', n + ' ' + x, {st:k, who:['u' + (k + 1)], dt:`2027-01-${String(8 + k * 5).padStart(2, '0')}`})); });

/* ----- 서버인 척 ----- */
const LOG = [], AS = l => Object.fromEntries(l.filter(a => MA[a]).map(a => { const f = MA[a]; return [a, {id:a, n:f.n, x:f.x, sz:f.sz, img:f.k === 'img' ? 1 : 0, u:f.s || ''}]; }));
const OUT = {last_updated:1, creation_log:1}, CO = (b, p) => ({id:b.id, n:b.n, ws:b.ws, url:'https://example.com/boards/' + b.id, cols:b.cols.map(c => ({id:c.id, t:c.t, ty:c.ty, ...(c.l ? {l:c.ty === 'status' ? c.l.map((l, i) => [l[0], l[1], String(i)]) : c.l} : {})})), gs:b.gs.map(g => g.slice()), ...(p ? {part:1} : {})});
const VAL = (b, it) => { const v = {}; b.cols.forEach(c => { const x = it.v[c.id]; if (x === undefined || x === null || x === '' || x === false) return; v[c.id] = c.ty === 'status' ? String(x) : c.ty === 'board_relation' ? x.map(i => [i, MI[i].n]) : x; if (c.u) (v._u = v._u || {})[c.id] = [c.u, 'r']; }); return v; };
const PO = u => ({id:u.id, by:u.by, at:u.at, t:u.t, fs:u.fs.slice()}), IT = (it, full) => { const b = MB[it.b], o = {id:it.id, b:it.b, n:it.n, g:it.g, gt:(b.gs.find(g => g[0] === it.g) || [])[1], v:VAL(b, it), up:it.up, url:'https://example.com/items/' + it.id}; if (it.pa) { o.pa = it.pa; o.pn = MI[it.pa].n; } if (full) { o.ups = it.ups.map(u => ({...PO(u), re:u.re.map(PO)})); o.sub = it.sub.slice(); o.full = 1; } return o; };
const fsOf = it => [...Object.values(it.v).flatMap(x => Array.isArray(x) ? x.filter(a => MA[a]) : []), ...it.ups.flatMap(u => [...u.fs, ...u.re.flatMap(r => r.fs)])];
const pack = (l, z = {}, full) => { const bd = {}; l.forEach(i => { bd[i.b] = CO(MB[i.b], !full); }); return {bd, its:l.map(i => IT(i, full)), as:AS(l.flatMap(fsOf)), mp:{...MP, me:undefined}, ...z}; }, all = () => Object.values(MI), E = code => Object.assign(new Error(code), {code}), K = {fail:'', wait:0, key:true};
const OP = {
  home(b) { const pn = (b.pn || []).length ? b.pn : ['b1', 'b2', 'b3', 'b4'], pb = {}; pn.forEach(i => { const x = MB[i]; pb[i] = {nw:x.its.map(k => [k, MI[k].up]), cur:x.cur, cn:x.gs.find(g => g[0] === x.cur)[1]}; }); return {bs:Object.values(MB).map(x => ({id:x.id, n:x.n, ws:x.ws})), pb, sug:(b.pn || []).length ? undefined : pn}; },
  ment() { return pack(all().filter(i => i.ups.some(u => [u, ...u.re].some(x => x.by !== 'me' && /@나\u2060/.test(x.t)))), {}, 1); },
  mine(b) { return pack(all().filter(i => !i.pa && b.bs.includes(i.b) && MB[i.b].cols.some(c => c.ty === 'people' && (i.v[c.id] || []).includes('me')))); },
  board(b) { const x = MB[b.b]; if (!x) throw E('none'); const gs = [...new Set([...x.gs.slice(0, 3).map(g => g[0]), x.cur])]; return {...pack(x.its.map(i => MI[i]).filter(i => gs.includes(i.g))), bd:{[x.id]:CO(x)}, cur:x.cur, ld:Object.fromEntries(gs.map(g => [g, 1]))}; },
  grp(b) { const x = MB[b.b]; return {...pack(x.its.map(i => MI[i]).filter(i => i.g === b.g)), bd:{[x.id]:CO(x)}, ld:{[b.g]:1}}; },
  item(b) { const x = MI[b.i]; if (!x) throw E('none'); const o = pack([x, ...x.sub.map(i => MI[i])], {}, 1); o.its = o.its.map((y, k) => { if (k) { delete y.full; delete y.ups; delete y.sub; } return y; }); return o; },
  find(b) { const s = b.q.toLowerCase(), F = i => !b.bs || b.bs.includes(i.b), is = all().filter(i => F(i) && i.n.toLowerCase().includes(s)), us = all().filter(F).flatMap(i => i.ups.filter(u => u.t.toLowerCase().includes(s)).map(u => ({i:i.id, ...PO(u)}))), near = all().filter(i => F(i) && !is.includes(i) && !i.pa).slice(0, 3); return {...pack([...new Set([...is, ...near, ...us.map(u => MI[u.i])])]), is:[...is.map(i => [i.id, 1]), ...near.map(i => [i.id, 0])], us}; },
  people() { return {l:Object.entries(MP).map(([k, n]) => [k, n])}; }, url(b) { return {as:AS(b.a)}; }
};
const WR = {
  up(b) { const id = nid(), u = U('me', K.now, b.t.replace(/@(\S+)/g, (m, n) => (b.at || []).some(a => a.n === n) ? m + '\u2060' : m)); u.id = id; MI[b.i].ups.unshift(u); return {id}; }, re(b) { const id = nid(), u = U('me', K.now, b.t); u.id = id; MI[b.i].ups.find(x => x.id === b.u).re.push(u); return {id}; },
  nw(b) { const it = mIt(b.b, b.g, b.n, {who:['me']}, {up:K.now}); if (b.t && /실패/.test(b.t)) return {id:it.id, half:1}; if (b.t) it.ups.unshift(U('me', K.now, b.t)); return {id:it.id}; },
  col(b) { const x = MI[b.i], c = MB[b.b].cols.find(c => c.id === b.c), now = VAL(MB[b.b], x)[b.c], J = v => JSON.stringify(v === undefined ? null : v); if (J(now) !== J(b.w)) throw E('moved'); x.v[b.c] = b.v === null ? undefined : c.ty === 'status' ? +b.v : b.v; return {ok:1}; }
};
const RID = {}; K.now = '2027-01-01 11:40';
return {K, LOG, MB, MI, MA, ask:async (p, b) => { if (K.wait) await new Promise(r => setTimeout(r, K.wait)); LOG.push([p, b]); if (K.fail) throw {code:K.fail}; if (p === 'ping') return {ok:1, mw:1, mon:K.key}; if (p === 'mon') { K.key = true; return {ok:1}; } if (p === 'pic' || p === 'file') return (MA[b.a] || {}).s || ''; if (OP[b.op]) return JSON.parse(JSON.stringify(OP[b.op](b))); if (!WR[b.op] || !b.rid) throw {code:'bad'}; if (RID[b.rid]) return RID[b.rid]; return RID[b.rid] = WR[b.op](b); }};
};
