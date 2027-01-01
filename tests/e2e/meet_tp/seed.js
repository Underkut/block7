window.__MEET_TEST = Object.assign({today:'2026-12-23', me:'p2', login:'p3', on:{share:true, send:true},
 staff:[
  {id:'p1', email:'eunhye@example.com', name:'김은혜', title:'담임목사', src:'로테이션'},{id:'p2', email:'hb@example.com', name:'이다윗', title:'목사', src:'로테이션'},{id:'p3', email:'junho@example.com', name:'박준호', title:'목사', src:'로테이션'},{id:'p4', email:'hanna@example.com', name:'최한나', title:'전도사', src:'로테이션'},{id:'p5', email:'samuel@example.com', name:'정사무엘', title:'전도사', src:'Flow'},{id:'p6', email:'somang@example.com', name:'윤소망', title:'교육전도사', src:'Flow'},{id:'p7', email:'jisu@example.com', name:'한지수', title:'행정간사', src:'Flow'},{id:'p8', email:'jiho@example.com', name:'문지호', title:'목사'},{id:'p9', email:'yerin@example.com', name:'서예린', title:'간사'},{id:'p10', email:'', name:'오한결', title:'전도사'}],
 seed({C, IT, SH, N, S}) {
// 사용자가 회의 중 필기한 메모 예시 (본인 관련만, <분야> 줄과 >> 후속 진행)
const MEMO_SAMPLE = `<부산>
수련회 숙소 2곳 중 결정 >> 담임목사님께 12/28까지
수련회 일정 1/16~17 >> 참가 신청 광고
<예배위원>
신년 특새 광고 영상 >> 내가 같이 보기
<성도 케어>
장기결석 성도 >> 부재중, 카톡 남김 >> 주일에 꼭 찾아서 대화하기
<크리스마스>
촛불 LED 준비
내 의견: 성탄 특송 1곡 더 넣으면 좋겠음
<웰컴팀·새가족>
새가족 목자 배정표 만들기 ?`;

// 12/20 주일 교역자 회의 (Plaud 초안 → 메모 붙이기 흐름의 예)
const m1Cards = [
  C('overview','진행 김은혜 담임목사\n기록 이다윗 목사', {inc:true}),
  C('summary','성탄 주간 예배 순서와 봉사 배치를 확정했다.\n신년 특별새벽기도회는 1/5부터 2주간 진행한다.', {inc:true}),
  IT('웰컴팀·새가족','vision',null,'새가족이 셀까지 이어지는 길을 한 줄로\n등록부터 셀 배치까지 한 사람이 끝까지 동행한다.', {inc:true}),
  IT('예배위원','prep',null,'성탄 주간 예배위원 명단 초안 검토', {inc:true}),
  IT('크리스마스','prep',null,'성탄 주간 봉사 배치표 초안\n• 안내\n• 주차\n• 영상', {inc:true}),
  IT('부산','need','need','청년부 부산 수련회 숙소\n광안리 수련원 / 기장 펜션 중 결정', {inc:true, flags:['etc'],
    n:'>>d 후보 조사 >>x 4곳 조사함 >>x 2곳으로 압축, 견적 받음 >>d 결정해 주시기로 @김은혜 12/28', at:{'4곳 조사함':'12/06','2곳으로 압축, 견적 받음':'12/13'},
    cm:[{w:'p1', at:'12/20 20:12', text:'기장 쪽이 이동 동선이 낫겠습니다.'}]}),
  IT('예배위원','need','need','1월 예배위원 로테이션\n대표기도 순서 조정', {flags:['vague']}),
  IT('크리스마스','todo','decided','성탄 전야 촛불예배와 성탄 연합예배 시간\n• 전야 촛불예배는 저녁 7시 30분\n• 성탄 예배는 오전 11시 연합예배', {inc:true,
    cm:[{w:'p4', at:'12/20 18:40', text:'촛불은 LED로 준비할까요?\n작년에 촛농 정리가 오래 걸렸습니다.'}],
    n:'>>d 성탄 예배 순서지 확정, 인쇄 의뢰 @박준호 12/23\n>>d 촛불 LED로 준비 @최한나 12/24'}),
  IT('부산','todo','decided','부산 수련회 일정\n1/8 ~ 1/9 (금·토)로 정한다.', {inc:true, n:'>>d 참가 신청 광고, 신청서 열기 @이다윗 12/28'}),
  IT('예배위원','todo','doing','신년 특새\n• 1/5 ~ 1/16\n• 평일 새벽 5시 30분', {inc:true,
    n:'>>d 2주 일정 제안 >>x 일정 확정\n>>d 광고 영상 제작 @박준호 12/28', at:{'일정 확정':'12/20'}}),
  IT('웰컴팀·새가족','todo','decided','새가족 환영 주간\n1/4 ~ 1/11 진행.', {inc:true,
    n:'>>d 환영 선물 30개 주문 @최한나 12/26\n>>d 환영 카드 문구 정리 @이다윗 12/27'}),
  IT('성도 케어','handled','doing','새로 이사한 가정 심방', {inc:true,
    n:'>>d 연락해 보기 >>x 부재중, 카톡 남김 >>x 심방 완료, 함께 기도함', at:{'부재중, 카톡 남김':'12/15','심방 완료, 함께 기도함':'12/19'}}),
  IT('셀','handled','doing','봉사와 셀 모임 병행 문의\n"봉사를 하면서 셀 모임도 같이 할 수 있는지 물어보셨습니다. 의논해 주시길 부탁드립니다."', {
    n:'>>d 직접 대화해 보고 마음 있으시면 병행 >>x 통화함, 셀 계속하시기로'}),
  IT('크리스마스','talked','decided','성탄 헌금 사용처\n지역 아동센터 지원에 쓰는 쪽으로 의견을 모았다.', {inc:true}),
  IT('웰컴팀·새가족','handled','doing','정착 교육 4주 → 3주 과정 전환 완료', {inc:true}),
  IT('성도 케어','later','need','3교구 장기결석 성도\n담임목사님이 직접 연락 후 알려 주시기로', {flags:['etc'],
    n:'>>d 연락해 보기 >>x 부재중, 카톡 남김 >>d 주일에 찾아서 대화', at:{'부재중, 카톡 남김':'12/17'}}),
  IT('예배위원','later','need','성가대 지휘자 공석\n대체 인원 추천받기로'),
  IT('부산','later',null,'수련회 차량\n교회 버스 사용 가능한지 확인해 주시기로', {flags:['tbd']}),
  C('prayer','새로 이사한 가정의 평안\n성탄 예배에 처음 오는 이웃들'),
  C('mine','예배 순서지 시안은 수요일까지 직접 확인할 것')
];
const byText = (cs, s) => cs.find(c => c.text.startsWith(s));
const rotM1 = byText(m1Cards, '1월 예배위원 로테이션'), condM1 = 0;

// 오늘 회의: 회의 전에 준비한 안건 위에, 회의중을 켜고 적은 줄이 섞여 있다. 줄 앞의 § 는 회의 중에 적은 줄(그림에는 안 나온다)
const H = (id, up, f, g, st, text, o = {}) => { const lv = t => (t || '').split('\n').map(l => l[0] === '§' ? '1' : '0').join(''), cut = t => t && t.replace(/^§/gm, ''), v = {text:lv(text), note:lv(o.n)}, all = /^1+$/.test(v.text) && (!o.n || /^1+$/.test(v.note)); return Object.assign(IT(f, g, st, cut(text), Object.assign({src:all ? 'live' : 'prep'}, o, {n:cut(o.n)})), {id, up, lv:v}); };
const m5Cards = [
  C('overview','진행 김은혜 담임목사\n기록 이다윗 목사'),
  H('a1','','크리스마스','todo','decided','성탄 연합예배\n12/25 오전 11시, 전 성도가 함께'),
  H('a2','a1','크리스마스','todo','decided','드레스코드 광고\n• 고등부 졸업 이상\n• 검정이나 짙은 정장\n§    ◦ 짙은 갈색, 짙은 남색도 괜찮음', {n:'§>>d 주보 문구 넣기 @한지수 12/23'}),
  H('a3','a1','크리스마스','prep',null,'안내와 주차\n• 안내 8명, 주차 6명\n• {n:주차 안내 두 명이 비어 있음}'),
  H('a4','a3','크리스마스','todo','decided','§2층 안내 두 명 더 세우기', {n:'§>>d 명단 받기 @박준호 12/23'}),
  H('a5','','크리스마스','prep',null,'이브 모임 선물 교환 공지\n{n:주보, 포스터 중 무엇으로 할지?}', {n:'§둘 다 쓰기로, 금액은 {t:미정}'}),
  H('b1','','예배위원','todo','decided','안내위원 연령 기준 다시 정하기\n• 지금도 연령 제한이 있는지?', {n:'§{d:특별예배 때만 연령 제한, 그 외에는 부모가 동반}\n§>>d 1월 모임 때 기준 설명 @이다윗 01/04'}),
  Object.assign(IT('예배위원','todo','decided', rotM1.text, {src:'carry', flags:rotM1.flags.slice(), from:{mid:'m1', id:rotM1.id, date:'2026-12-20'}, n:'{d:새 순서는 1/4부터 적용}'}), {id:'b2', up:'', lv:{text:'00', note:'1'}}),
  H('b3','','예배위원','prep',null,'신년 특새 순서지\n{v:새벽 찬양 인도자를 요일마다 바꿀지}'),
  H('c1','','부산','todo','decided','청년부 부산 수련회\n1/8 ~ 1/9 (금·토)'),
  H('c2','c1','부산','need','need','숙소 정하기\n{n:광안리 수련원 / 기장 펜션 가운데 결정}\n• 둘 다 40명까지'),
  H('c3','c2','부산','prep',null,'기장 펜션'),
  H('c4','c3','부산','prep',null,'이동 동선'),
  H('c5','c4','부산','prep',null,'버스 두 대가 들어가는지\n{e:작년에 버스가 못 들어가 걸어 올라감}'),
  H('c6','c5','부산','later','tbd','§주차장 입구 높이 재 보기'),
  H('c7','c6','부산','todo','decided','§펜션에 전화로 물어보기', {n:'§>>d 월요일 오전에 전화 @정사무엘 12/28'}),
  H('d1','','성도 케어','todo','decided','장기결석 성도 연락 결과 공유', {n:'>>d 연락해 보기 >>x 부재중, 카톡 남김\n§출장 중, 톡으로만 답이 옴\n§{e:혼자 오시기 어려워하심}'}),
  H('d2','','성도 케어','prep',null,'새로 이사한 가정 심방\n{t:날짜는 1월 둘째 주쯤}'),
  H('e1','','웰컴팀·새가족','prep',null,'새가족 환영 주간\n1/4 ~ 1/11\n{n:환영 선물 예산을 재정에서 받을지}'),
  H('e2','e1','웰컴팀·새가족','prep',null,'환영 선물 30개'),
  H('f1','','재정','later','tbd','§성탄 헌금 사용처 다음 주에 정하기'),
  H('f2','','재정','need','need','수련회와 환영 주간 예산\n{n:두 부서 예산을 함께 정하기}', {n:'§>>d 견적 모으기 @한지수 12/26'}),
  C('mine','이브 모임 장소 예약은 직접 확인')
];

S.meetings = [
  {id:'m0', title:'송구영신 준비 회의', date:'2026-12-18', time:'14:00', place:'교역자실', phase:'after', src:'직접 작성', att:['p1','p2','p3','p4'],
    sh:SH(), cards:[
      C('overview','진행 김은혜 담임목사\n기록 이다윗 목사'),
      IT('송구영신','later',null,'성찬?', {src:'prep', flags:['vague']}),
      IT('송구영신','prep',null,'신년 말씀 카드 준비\n• 카드 디자인\n• 인쇄 수량', {src:'prep'}),
      IT('송구영신','prep',null,'예배 순서와 역할\n예배팀 (20분)\n    인도: 이다윗\n    건반: 한지수\n    영상: 정사무엘\n짧은 메시지 (20분): 박준호', {src:'prep'}),
      IT('예배위원','vision',null,'사역자 훈련 과정\n셀리더·부서 리더의 사전 요건으로 두는 방향', {src:'prep'})
    ]},
  {id:'m5', title:'회의록 26-1222-1', ta:1, date:'2026-12-22', time:'10:00', place:'', phase:'after', started:'10:00', ended:'10:52', src:'직접 작성', att:[],
    sh:SH(), cards:m5Cards},
  {id:'m1', title:'주일 교역자 회의', date:'2026-12-20', time:'오후 2시', place:'교역자실', phase:'after', src:'Plaud 64분', att:['p1','p2','p3','p4','p5','p6'],
    sh:SH({link:true, code:'k7Q2xe'}), cards:m1Cards},
  {id:'m2', title:'성탄 행사 준비 회의', date:'2026-12-13', phase:'after', src:'Plaud 41분', att:['p1','p2','p3','p4','p5','p6','p7'],
    sh:SH(), cards:[
      C('overview','진행 박준호 목사', {inc:true}),
      C('summary','성탄 발표회 순서와 무대 준비 역할을 나눴다.', {inc:true}),
      IT('크리스마스','todo','decided','유초등부 발표회\n12/24 오후 5시.', {inc:true,
        n:'>>d 무대 장식 자재 구입 @한지수 >>x 완료\n>>d 발표회 영상 촬영 봉사자 섭외 @정사무엘 12/23\n>>d 발표회 사회 순서 정하기 @박준호 12/23'}),
      IT('크리스마스','todo','decided','성탄 특송\n반주와 중창 연습은 토요일 오후 3시', {n:'>>d 반주 악보 전달 @박준호 12/19\n>>d 연습실 열어 두기 @한지수 12/19'}),
      C('prayer','준비하는 교사와 아이들의 건강')
    ]},
  {id:'m3', title:'새가족부 운영 회의', date:'2026-12-07', phase:'after', src:'Plaud 28분', att:['p2','p4','p7'],
    sh:SH(), cards:[
      C('summary','새가족 정착 교육을 4주에서 3주 과정으로 줄인다.'),
      IT('웰컴팀·새가족','handled','doing','정착 교육 3주 과정으로 개편', {n:'>>d 정착 교육 교재 수정 @최한나 >>x 완료\n>>d 환영 카드 디자인 교체 @한지수 >>x 완료'})
    ]},
  {id:'m4', title:'연말 재정 점검 회의', date:'2026-11-30', phase:'after', src:'직접 작성', att:['p1','p2','p7'],
    sh:SH(), cards:[
      C('summary','12월 결산 일정과 내년 예산 초안 제출 기한을 확인했다.'),
      IT('재정','todo','decided','부서별 내년 예산 초안\n12/27까지 제출', {n:'>>d 부서별 예산 초안 취합 @한지수 12/27\n>>d 구제비 집행 내역 정리 @이다윗 12/29'}),
    ]}
];

S.inbox = [];
S.memoDraft = {m1:MEMO_SAMPLE}; S.mid = 'm5'; S.mode = {m5:'before'}; S.screen = 'detail'; }}, window.__MEET_OPT || {});
