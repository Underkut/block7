/* ---------- 1단계의 빈자리 ----------
   2단계(파일 · 드라이브 · monday · 애플 메모 · 구글 노트북)의 파일들이 채울 이름들. 그 파일이 들어오면 여기서 지운다.
   화면의 단추는 P2 로 숨어 있고, 함께 쓰는 코드가 부르는 이름만 아무 일도 하지 않게 둔다 */
const mAt = at => { const d = at.slice(0, 10), t = at.slice(11, 16), k = Math.round((dt(TODAY) - dt(d)) / 864e5); return k <= 0 ? '오늘 ' + t : k === 1 ? '어제 ' + t : k < 7 ? k + '일 전' : md(d); };
const apMine = () => -1, apBar = () => '', apHint = () => '', apFork = () => {}, mTodo = () => 0, mO = () => ({}), mDraw = () => {}, mOpen = () => {}, mSendN = () => {}, gnOpen = () => {}, fPick = () => {}, PLY = {};
// 파일을 끌어다 놓거나 붙여 넣으면 조용히 버리지 않고 말해 준다
function addFiles(l) { toast(`${l.length > 1 ? `파일 ${l.length}개는` : '파일은'} 아직 붙일 수 없어요\n지금은 이미지만 들어가요`); }
