// 빌드 없이 실제 빠른 메모 조각과 성경 장절 판독기를 함께 읽는다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '../note/src', name + '.js'), 'utf8');
const core = read('core'), work = read('work');
const S = {notes:[], nbs:[]};
const {jNames, jBooks, jBody, jSuggest, jLearn, jDay, jBookScore, jIdx, jSignals, jStable} = new Function('S', 'isArc', [
  read('bible'), read('nouns'), read('stem'),
  "const TODAY='2027-01-02', pathOf=b=>S.nbs.find(x=>x.id===b.parent)?.n||'';",
  work.match(/^const jHash = .*$/m)[0],
  work.slice(work.indexOf('function jStable('),work.indexOf('function jSuggestSoon(')),
  core.slice(core.indexOf('const BN ='), core.indexOf('\n', core.indexOf('const refName ='))),
  work.slice(work.indexOf('const jMD ='), work.indexOf('// \'1226 이름')),
  work.slice(work.indexOf('const jBody ='), work.indexOf('/* ---------- 번호 묶음')),
  'return {jNames, jBooks, jBody, jSuggest, jLearn, jDay, jBookScore, jIdx, jSignals, jStable};'
].join('\n'))(S, b => b.arc);
const lines = t => t.split('\n').map(t => ({t}));
const current = {id:'here', title:'0102'};
const names = t => jNames(t).map(x => x.n);
const books = t => jBooks(current, t).map(b => b.id);
S.nbs = [
  {id:'phone', n:'주소록'}, {id:'team', n:'별빛팀'}, {id:'word', n:'주일 설교'},
  {id:'recent', n:'여행'}, {id:'old', n:'회의', arc:true}, {id:'folder', n:'회의', f:true}
];
S.notes = [
  {id:'a', nb:'recent', title:'0101 바다 여행', up:'2099', vs:[{ls:lines('숙소 예약')}]},
  {id:'b', nb:'team', title:'준비', vs:[{ls:lines('등불 축제의 예산을 검토')}]}
];
const contact = '이름: 별가온\n전화번호: 010-0000-0000';
assert.deepEqual(names(contact), ['별가온 연락처']);
assert.deepEqual(books(contact), ['phone']);
const meeting = '오늘\n안건: 등불 축제 예산\n결정 사항: 다음 주에 검토';
assert.equal(names(meeting)[0], '등불 축제 예산 회의');
assert.deepEqual(books(meeting), ['team']);
const sermon = '주일 설교\n본문: 요한복음 3:16\n주제: 사랑의 선물';
assert.ok(names(sermon).includes('요한복음 3:16 · 사랑의 선물'));
assert.deepEqual(books(sermon), ['word']);
assert.deepEqual(books('롬 8:1'), ['word']);
assert.equal(names('3월 8일 오후 2시\n별빛팀 방문')[0], '3/8(월) 별빛팀 방문');
for (const t of ['', '오늘 다시 확인', '음']) {
  assert.deepEqual(names(t), []);
  assert.deepEqual(books(t), []);
}
assert.equal(jBody([{x:'memo', t:contact}, {x:'ai', t:meeting}]), '');
assert.deepEqual(books('등불'), []);
assert.deepEqual(books('별빛팀'), ['team']);
assert.equal(names('오늘\n등불 축제의 준비\n등불 축제를 확인')[0], '등불 축제');

// 설계 5장. 모두 지어낸 노트와 연락처
S.nbs = [
  {id:'phone',n:'주소록'}, {id:'team',n:'별빛팀'}, {id:'word',n:'주일 설교'},
  {id:'trip',n:'여행'}, {id:'money',n:'가계부'}, {id:'pray',n:'청년부 기도'},
  {id:'old',n:'회의',arc:true}, {id:'folder',n:'회의',f:true},
  {id:'church',n:'교회',f:true}, {id:'lamp',n:'등불부',parent:'church'}
];
const samples = (nb,count,text) => Array.from({length:count},(_,i)=>({
  id:'sample-'+nb+'-'+i, nb, title:'', k:nb==='word'?'ser0':'etc',
  up:nb==='trip'?'2027-01-01':'2026-12-29', vs:[{ls:lines(typeof text==='string'?text:text(i))}]
}));
S.notes = [
  ...samples('phone',6,i=>'이름 한빛솔 010-0000-000'+(i+1)),
  ...samples('team',5,i=>['등불 축제 예산 검토','축제 부스 배치','등불 축제 예산','축제 부스','등불 축제'][i]),
  ...samples('word',8,'본문 로마서 8:1 말씀 적용'), ...samples('trip',2,'숙소 예약'),
  ...samples('money',4,'회비 2만 원'), ...samples('pray',3,'기도 제목: 시험 준비를 위해'),
  ...samples('lamp',3,'등불부 교사 모임')
];
const expense='수련회 회비 30,000원 입금', prayer='기도 제목\n청년부 시험 준비를 위해\n새 가족 정착을 위해';
const titles=[
  [contact,'별가온 연락처'],
  ['별가온 집사님 010-0000-0000','별가온 집사님 연락처'],
  ['가온 자매 번호 010-0000-0002 메일 a@b.kr','가온 자매 연락처'],
  ['전화번호 010-0000-0003',undefined],
  [meeting,'등불 축제 예산 회의'],
  ['회의\n1. 수련회 장소\n2. 회비\n3. 차량','수련회 장소 외 2건 회의'],
  [sermon,'요한복음 3:16 · 사랑의 선물'],
  ['롬 8:1 정죄함이 없나니 — 자유','로마서 8:1 · 자유'],
  ['3월 8일 오후 2시\n별빛팀 방문','3/8(월) 별빛팀 방문'],
  ['내일 가온 심방 오후 3시','1/3(일) 가온 심방'],
  ['다음 주 화요일 치과 예약','1/5(화) 치과 예약'],
  ['오늘 오후 5시 등불팀 모임','등불팀 모임'],
  [expense,'수련회 회비 3만 원'],
  ['점심 12,000원\n커피 4,500원\n택시 8,000원','점심 외 2만 4,500원'],
  ['- 현수막 주문하기\n- 간식 사기\n- 의자 확인\n- 초대장 보내기','현수막 주문 할 일 4'],
  [prayer,'청년부 기도 제목'],
  ['https://youtu.be/xxxx 찬양 반주 참고','유튜브 찬양 반주'],
  ['오늘\n등불 축제의 준비\n등불 축제를 확인','등불 축제'],
  ['오늘 다시 확인',undefined],
  ['축제에서도 부스는 교사들한테 맡기기로','축제 부스']
];
titles.forEach(([t,want],i)=>{
  const got=names(t);
  assert.equal(got[0],want,'T'+(i+1)+' '+JSON.stringify(got));
  assert.ok(got.every(n=>!/@|https?:|^연락처$|^집사님 연락처$|맡기기로|축제에서도/.test(n)));
});
const lamp='등불부 교사 모임 일정', stay='숙소 예약 확인';
for (const [t,id] of [[contact,'phone'],[meeting,'team'],[sermon,'word'],['롬 8:1','word'],
  ['등불',null],['별빛팀','team'],[lamp,'lamp'],[stay,'trip'],[expense,'money'],[prayer,'pray']]) {
  assert.deepEqual(books(t),id?[id]:[],t);
}
assert.ok(jSuggest(current,lamp).books[0].c>=.7);
assert.ok(!books('회의 안건 정리').some(id=>['folder','old'].includes(id)));
assert.deepEqual(books('은하수 관측'),[]);
assert.deepEqual(jNames(contact),[{n:'별가온 연락처'}]);
assert.strictEqual(jBooks(current,contact)[0],S.nbs[0]);

// B11~14. 거절 전의 화면을 두 번 사용해 같은 거절을 재현
const shown=jSuggest(current,stay);
for (let i=0;i<2;i++) jLearn({kind:'reject',shown});
assert.deepEqual(books(stay),[]);
const idx=jIdx(current.id), q=jSignals(stay,idx);
const penalty=days=>jBookScore(q,idx,S.sg,jDay('2027-01-02')+days).find(x=>x.b.id==='trip').rej;
assert.equal(penalty(30),1);
assert.equal(penalty(31),0);
const assign=()=>jLearn({kind:'manual',id:'lamp',shown:jSuggest(current,'성탄 준비')});
assign(); assign();
const twice=JSON.stringify(S.sg.w), undo=assign();
assert.equal(books('성탄 준비 간식')[0],'lamp');
undo();
assert.equal(JSON.stringify(S.sg.w),twice);
assert.equal(S.sg.w['성탄'].lamp[0],3);

const privateBody=jBody([...lines(contact+'\n메일 a@b.kr'),{x:'memo',t:'비공개별자리'},{x:'ai',t:'인공지능별자리'}]);
const choice=jSuggest(current,privateBody);
jLearn({kind:'book',id:'phone',shown:choice});
jLearn({kind:'title',shown:choice,g:choice.titles[0].g});
assert.deepEqual(S.sg.g['contact.name'],[1,1]);
assert.doesNotMatch(JSON.stringify(S.sg),/010-|@|별가온|한빛솔|sample-|here|별자리/);
const acct=read('acct').match(/const PREF = '([^']+)'.*DEVK = '([^']+)'/);
assert.ok(!acct[1].split(' ').includes('sg') && acct[2].split(' ').includes('sg'));

let last, changes=0;
for (let i=1;i<=20;i++) {
  const v=jStable(last,jSuggest(current,'등불부 교사 모임 일정 다음 달 모임 안내'.slice(0,i)));
  if (v.books.map(x=>x.b.id).join()!==(last?.books||[]).map(x=>x.b.id).join()) changes++;
  last=v;
}
assert.ok(changes<=3);
S.notes=samples('team',3000,'등불 축제 예산 검토 '.repeat(80).slice(0,800));
const start=performance.now();
jIdx(current.id);
const indexed=performance.now();
jSuggest(current,meeting);
const elapsed=performance.now()-indexed;
assert.ok(indexed-start<300,'색인 '+(indexed-start)+'ms');
assert.ok(elapsed<15,'제안 '+elapsed+'ms');
console.log('결과: 통과');
