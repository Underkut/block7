// 빌드 없이 실제 빠른 메모 조각과 성경 장절 판독기를 함께 읽는다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '../note/src', name + '.js'), 'utf8');
const core = read('core'), work = read('work');
const S = {notes:[], nbs:[]};
const {jNames, jBooks, jBody} = new Function('S', 'isArc', [
  read('bible'),
  core.slice(core.indexOf('const BN ='), core.indexOf('\n', core.indexOf('const refName ='))),
  work.slice(work.indexOf('const jMD ='), work.indexOf('// \'1226 이름')),
  work.slice(work.indexOf('const jBody ='), work.indexOf('/* ---------- 번호 묶음')),
  'return {jNames, jBooks, jBody};'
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
assert.equal(names('3월 8일 오후 2시\n별빛팀 방문')[0], '3월 8일 오후 2시 별빛팀 방문');
for (const t of ['', '오늘 다시 확인', '음']) {
  assert.deepEqual(names(t), []);
  assert.deepEqual(books(t), []);
}
assert.equal(jBody([{x:'memo', t:contact}, {x:'ai', t:meeting}]), '');
assert.deepEqual(books('등불'), []);
assert.deepEqual(books('별빛팀'), ['team']);
assert.equal(names('오늘\n등불 축제의 준비\n등불 축제를 확인')[0], '등불 축제');
console.log('빠른 메모 제목과 노트북 제안 확인');
console.log('결과: 통과 18 / 실패 0');   // check.sh 가 찾는 줄 — 하나라도 어긋나면 assert 가 여기 오기 전에 멈춘다
