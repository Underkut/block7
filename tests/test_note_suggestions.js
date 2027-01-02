// 빌드 없이 실제 빠른 메모 조각과 성경 장절 판독기를 함께 읽는다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '../note/src', name + '.js'), 'utf8');
const NC = require('../note/src/engine.js');
const core = read('core'), work = read('work');
const S = {notes:[], nbs:[]};
const {jNames, jBooks, jBody, jSuggest, jLearn, jDay, jBookScore, jIdx, jSignals, jStable} = new Function('S', 'isArc', 'NC', [
  read('bible'), read('nouns'), read('stem'),
  "const TODAY='2027-01-02', pathOf=b=>S.nbs.find(x=>x.id===b.parent)?.n||'';",
  work.match(/^const jHash = .*$/m)[0],
  work.slice(work.indexOf('function jStable('),work.indexOf('function jSuggestSoon(')),
  core.slice(core.indexOf('const BN ='), core.indexOf('\n', core.indexOf('const refName ='))),
  work.slice(work.indexOf('const jMD ='), work.indexOf('// \'1226 이름')),
  work.slice(work.indexOf('const jBody ='), work.indexOf('/* ---------- 번호 묶음')),
  'return {jNames, jBooks, jBody, jSuggest, jLearn, jDay, jBookScore, jIdx, jSignals, jStable};'
].join('\n'))(S, b => b.arc, NC);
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
assert.equal(S.sg.w[NC.sgKey('성탄')].lamp[0],3);

const privateBody=jBody([...lines(contact+'\n메일 a@b.kr'),{x:'memo',t:'비공개별자리'},{x:'ai',t:'인공지능별자리'}]);
const choice=jSuggest(current,privateBody);
jLearn({kind:'book',id:'phone',shown:choice});
jLearn({kind:'title',shown:choice,g:choice.titles[0].g});
assert.deepEqual(S.sg.g['contact.name'],[1,1]);
assert.doesNotMatch(JSON.stringify(S.sg),/010-|@|별가온|한빛솔|sample-|here|별자리/);
const pendingChecks=[];
const acct=read('acct').match(/const PREF = '([^']+)'.*DEVK = '([^']+)'/);
assert.ok(acct[1].split(' ').includes('sg') && !acct[2].split(' ').includes('sg'));

{
  const src=read('acct'), state={sg:{v:1,g:{a:[2,1]},w:{tokenXYZ:{b1:[2,40]}},r:[[40,'b1','h']],t:{}}};
  const legacyOnly=NC.importSg(null,state.sg,'d1',100);
  const NE=NC.makeEngine({changed(){}}), PDS=new Set(), id='x_prefs';
  const key=NC.sgKey('tokenXYZ'), prefs=sg=>({id,d:{sg}});
  const old=prefs({v:2,g:{a:[3,2]},w:{[key]:{b1:[2,100]}},r:[],t:{b1:{sep:' ',end:''}}});
  NE.load({id,doc:old,base:1,rev:1});
  const api=new Function('S','NC','NE','PDS',[
    "const P2=false,TRY=false,LS_U='u',lsGet=()=>JSON.stringify({uid:'u1'}),DEV0='d1',TODAY=100,jDay=x=>x,LEX=[];",
    "let jIndex,jPanel,jTimer,coreOn,bent,CPM;",
    src.match(/^const PREF = .*$/m)[0],src.match(/^const jc = .*$/m)[0],
    src.match(/^const prefDoc = .*$/m)[0],src.match(/^function prefUi.*$/m)[0],
    src.slice(src.indexOf('let sgLegacy ='),src.indexOf('async function openStore')),
    work.match(/^function jResetSuggestions.*$/m)[0],
    'return {acImportSg,prefDoc,prefUi,jResetSuggestions,PREF0};'
  ].join('\n'))(state,NC,NE,PDS);
  assert.ok(!('sg' in api.PREF0.d));
  api.acImportSg('u2');
  assert.equal(NE.docs[id],old);
  api.acImportSg('u1');
  const migrated=NE.docs[id];
  assert.ok(PDS.has(id) && NE.dirty().includes(id));
  assert.deepEqual(migrated.d.sg.g.a,[5,3]);
  assert.deepEqual(migrated.d.sg.w[key].b1,[3,100]);
  assert.doesNotMatch(JSON.stringify(migrated),/tokenXYZ/);
  api.acImportSg('u1');
  assert.equal(NE.docs[id],migrated);
  assert.deepEqual(NC.merge3(null,prefs(legacyOnly),migrated),migrated);

  // 같은 선택을 두 기기에서 한 번씩. 공통 가중치 3은 60일 뒤 1.5.
  const branch=stamp=>prefs({...migrated.d.sg,stamp,g:{a:[6,4]},
    w:{[key]:{b1:[2.5,160]}},r:[[160,'b1','h']]});
  const left=branch('j1'), right=branch('j2');
  const merged=NC.merge3(migrated,left,right);
  assert.deepEqual(merged.d.sg.g.a,[7,5]);
  assert.deepEqual(merged.d.sg.w[key].b1,[3.5,160]);
  assert.equal(merged.d.sg.r.length,2);
  assert.deepEqual(merged.d.sg.t,old.d.sg.t);
  assert.deepEqual(NC.merge3(right,merged,right),merged);
  assert.deepEqual(NC.merge3(migrated,left,left),left);

  // 트랜잭션 답보다 내 저장 알림이 먼저 도착. 상대의 알림도 먼저 받은 경우와 비교한다.
  for (const early of [false,true]) {
    const other={rev:3,doc:right};
    const sync=NC.makeEngine({changed(){},now:()=>1,tx(k,write){
      if (early) sync.pull(k,other);
      const result=write(other);
      assert.deepEqual(result.doc,merged);
      sync.pull(k,result);
      return result;
    }});
    sync.load({id,doc:left,base:migrated,rev:2});
    pendingChecks.push(sync.push(id).then(()=>{
      assert.deepEqual(sync.docs[id],merged);
      assert.deepEqual(sync.dirty(),[]);
    }));
  }

  // 로그아웃은 화면만 비우고 다시 로그인하면 계정에서 그대로 읽는다.
  NE.load({id,doc:left,base:migrated,rev:2});
  NE.pull(id,{rev:3,doc:right});
  assert.deepEqual(NE.docs[id],merged);
  NE.pull(id,{rev:4,doc:merged});
  assert.deepEqual(NE.dirty(),[]);
  const saved=NE.rec(id);
  api.prefUi(saved.doc.d);
  api.jResetSuggestions();
  api.prefUi(api.PREF0.d);
  assert.ok(!('sg' in api.prefDoc().d));
  NE.clear();
  NE.load(saved);
  api.prefUi(NE.docs[id].d);
  assert.deepEqual(state.sg,saved.doc.d.sg);
  assert.match(src,/function acWipe\(\) [^\n]*jResetSuggestions\(/);
}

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
Promise.all(pendingChecks).then(()=>console.log('결과: 통과')).catch(e=>{console.error(e); process.exitCode=1;});
