// 카톡 캡처 → 심방 기록 (1212-K, HB 12/12) — 지어낸 이름만 (공개 저장소)
//   ① 서버 core: 사진 검사(장수 · 꼴 · 크기) · 시트 속성 값 거르기 · 지침(카톡 규칙 · 시트 값 · 답 꼴) · 응답 읽기 · 하루 상한
//   ② 앱 core capFinish: source 채움 · 방식 '카톡, 문자' 고정 · message · draft_markdown 제거 · 규격 틀리면 오류 · 미리보기 읽기(pkParse)까지 통과
//   ③ 서버 약속: 열쇠는 Secret · 모델 기본값 없음 · 사진 · 대화를 로그 · 저장 ✗ · 로그인 · 심방 노트 계정 · gcal 묶음이 내보냄
const fs = require('fs'), path = require('path'), vm = require('vm');
const { makeScorer } = require('./_load');
const sc = makeScorer();
const DIR = path.join(__dirname, '..', 'gcal-functions', 'src');
const C = require(path.join(DIR, 'capture-core.js'));
const SRV = fs.readFileSync(path.join(DIR, 'capture.js'), 'utf8'), IDX = fs.readFileSync(path.join(DIR, 'index.js'), 'utf8');
const HTML = fs.readFileSync(path.join(__dirname, '..', 'care', 'index.html'), 'utf8');

console.log('\n① 서버 core');
const IMG = 'data:image/jpeg;base64,AAAA';
sc.eq('사진 한 장 통과', C.checkImages([IMG]), '');
sc.eq('사진 없음', C.checkImages([]) !== '', true);
sc.eq('7장은 막음', C.checkImages(Array(7).fill(IMG)) !== '', true);
sc.eq('이미지 아닌 글 · 주소는 막음', [C.checkImages(['http://x/a.jpg']) !== '', C.checkImages(['data:text/html;base64,AAAA']) !== '', C.checkImages([5]) !== ''], [true, true, true]);
sc.eq('너무 큰 사진은 막음', C.checkImages(['data:image/jpeg;base64,' + 'A'.repeat(C.MAX.bytes)]) !== '', true);
const at = C.cleanAttrs({ methods: ['전화', '전화', 'x'.repeat(50)], roles: ['청년', 3, ' 셀 리더 '], tags: null, acts: ['기도'] });
sc.eq('속성 값 — 중복 · 긴 글 · 글 아님 거름', at, { methods: ['전화'], roles: ['청년', '셀 리더'], tags: [], acts: ['기도'] });
const sp = C.systemPrompt({ roles: ['청년'], tags: ['위로'], acts: ['기도'] });
sc.eq('지침에 카톡 규칙 · 방식 · 시트 값 · 답 꼴', [/카톡/.test(sp), /"카톡, 문자"/.test(sp), /청년/.test(sp), /위로/.test(sp), /hb-care\.v1/.test(sp), /source 칸은 쓰지 않는다/.test(sp)], [true, true, true, true, true, true]);
sc.eq('성도 명단은 지침에 없음(속성 값만 받음)', /명단/.test(C.systemPrompt({ people: ['가온'] })) && /가온/.test(C.systemPrompt({ people: ['가온'] })), false);
sc.eq('응답 — 글', C.outText({ choices: [{ message: { content: ' {"a":1} ' }, finish_reason: 'stop' }] }), { text: '{"a":1}' });
sc.eq('응답 — 거절 · 빈 답 · 잘림은 오류', [!!C.outText({ choices: [{ message: { refusal: 'x' } }] }).err, !!C.outText({ choices: [{ message: { content: '' }, finish_reason: 'stop' }] }).err, !!C.outText({ choices: [{ message: { content: '{' }, finish_reason: 'length' }] }).err, !!C.outText({}).err], [true, true, true, true]);
sc.eq('하루 상한 — 새 날 1 · 이어 +1 · 40 넘으면 막음', [C.dayPlan(null, '2026-12-12').n, C.dayPlan({ d: '2026-12-12', n: 5 }, '2026-12-12').n, C.dayPlan({ d: '2026-12-11', n: 40 }, '2026-12-12').ok, C.dayPlan({ d: '2026-12-12', n: 40 }, '2026-12-12').ok], [1, 6, true, false]);

console.log('\n② 앱 capFinish');
const m = HTML.match(/<script id="care-core">([\s\S]*?)<\/script>/);
const ctx = { console, Math, JSON, Number, Object, Set, Array, String, Date, isFinite };
vm.createContext(ctx);
vm.runInContext(m[1] + '\nthis.A = { capFinish, pkParse, pkDraft, CAP_METHOD, CAP_MAX };', ctx);
const A = ctx.A;
const packet = {
  draft_markdown: '지울 것', schema_version: 'hb-care.v1',
  event: { kind: 'call', date: '2026-12-10', title: '가온 성도 카톡', group_summary: '', details_markdown: '', location: null },
  records: [{ person_name: '김가온', person_confirmed: true, speaker_label: null, category: null, contact_method: '전화', depth: '얕음', summary_line: '시험 앞두고 기도 부탁', brief_note: '다음 주 시험이라 기도를 부탁함', detailed_note_markdown: '', priority: '일반', long_term_watch: '', information_basis: '직접', tags: [], next_questions: ['시험은 어땠는지'],
    actions: [{ text: '시험 전날 기도 문자', authority: '실제 약속', owner: null, due_date: '2026-12-15', priority: '일반', kind: '기타', target_person: null }], story_about: [] }],
  unknown_speakers: [], mentioned_people: [], import_notes: '',
};
const f = A.capFinish(JSON.stringify({ packet }), 2);
sc.eq('규격 통과', f.ok, true);
const back = A.pkParse(f.text);
sc.eq('미리보기가 읽는 꼴(pkParse) 통과', back.ok, true);
const o = back.packet;
sc.eq('방식은 카톡, 문자 · 사건은 message · 원본 번호 없음 · 제목에 장수', [o.records[0].contact_method, o.event.kind, o.source.source_id, o.source.title, o.source.kind], ['카톡, 문자', 'message', null, '카톡 캡처 2장', 'other']);
sc.eq('draft_markdown 제거', 'draft_markdown' in o, false);
const d = A.pkDraft(o, 'json');
sc.eq('초안 칸 — 이름 · 방식 · 핵심 · 할 일', [d.recs[0].form.name, d.recs[0].form.method, d.recs[0].form.core, d.recs[0].acts.length, d.recs[0].acts[0].on], ['김가온', '카톡, 문자', '시험 앞두고 기도 부탁', 1, true]);
const g = JSON.parse(JSON.stringify(packet)); g.event.kind = 'group';
sc.eq('모임이면 group 은 그대로', JSON.parse(A.capFinish(JSON.stringify(g), 1).text).event.kind, 'group');
const bad = JSON.parse(JSON.stringify(packet)); bad.records[0].depth = '아주깊음';
sc.eq('규격 틀리면 오류(저장 길로 안 감)', A.capFinish(JSON.stringify(bad), 1).ok, false);
sc.eq('JSON 아닌 답은 오류', A.capFinish('죄송합니다', 1).ok, false);
sc.eq('앞뒤 글이 붙은 JSON 도 읽음', A.capFinish('여기:\n```json\n' + JSON.stringify(packet) + '\n```', 1).ok, true);

console.log('\n③ 서버 약속');
sc.eq('열쇠는 Secret Manager · 코드에 sk- 열쇠 ✗', [/defineSecret\("OPENAI_API_KEY"\)/.test(SRV), /sk-[A-Za-z0-9]{10,}/.test(SRV)], [true, false]);
sc.eq('모델 이름 기본값을 박지 않음(배포 때 정함)', [/defineString\("CAPTURE_MODEL"\)/.test(SRV), /gpt-|o\d-|default:/.test(SRV + fs.readFileSync(path.join(DIR, 'capture-core.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//, ''))], [true, false]);
sc.eq('로그인 · 심방 노트 계정만', [/verifyIdToken/.test(SRV), /users\/\$\{t\.uid\}\/data\/care/.test(SRV)], [true, true]);
sc.eq('사진 · 대화를 저장하지 않음 — 쓰기는 하루 횟수 문서 하나', [(SRV.match(/\.set\(|\.update\(|\.add\(/g) || []).length, /carecap\//.test(SRV)], [1, true]);
sc.eq('로그에는 상태 숫자 · 짧은 오류만(사진 · 답 글 ✗)', /console\.(log|warn|error)\([^)]*(b\.images|o\.text|j\.|body)/.test(SRV), false);
sc.eq('gcal 묶음이 careCapture 를 내보냄', /exports\.careCapture = require\("\.\/capture"\)\.careCapture/.test(IDX), true);
sc.eq('앱: 서버 주소 · 올리기 단추 · 최대 장수', [/careCapture'/.test(HTML), /data-act="capopen"/.test(HTML), A.CAP_MAX], [true, true, 6]);

console.log('\n④ PlaudHub 카톡 캡처');
const response = value => ({choices:[{message:{content:JSON.stringify(value)}, finish_reason:'stop'}]});
const draft = { title:'소풍 준비', date:'04/05', people:'가온', summary:['장소 확인'], decisions:[], todos:[], raw:[{who:'가온', text:'장소를 확인했어요'}] };
sc.eq('읽을 수 있는 정리본만 통과', [C.kakaoOutput(response(draft)), !!C.kakaoOutput(response({error:'사진이 아님'})).err,
  !!C.kakaoOutput(response({...draft, raw:[]})).err, !!C.kakaoOutput({}).err], [{draft}, true, true, true]);
sc.eq('서버 지침: 중복·확인된 날짜·담당·원문과 사진 속 지시 처리', [/겹쳐 찍힌/.test(C.kakaoPrompt()), /짐작하지/.test(C.kakaoPrompt()), /수행하지 않는다/.test(C.kakaoPrompt())], [true, true, true]);
sc.eq('gcal 묶음이 kakaoCapture 를 내보냄', /exports\.kakaoCapture = require\("\.\/capture"\)\.kakaoCapture/.test(IDX), true);

(async () => {
  const writes = [], requests = [], exports = {};
  let quota = 0;
  const modules = {
    'firebase-functions/v2/https': {onRequest: (_opts, handler) => handler},
    'firebase-functions/params': {defineSecret: () => ({value: () => 'test'}), defineString: () => ({value: () => 'test-model'})},
    'firebase-admin/auth': {getAuth: () => ({verifyIdToken: async token => {
      if (token !== 'test-token') throw new Error('missing token');
      return {uid:'fake_user'};
    }})},
    'firebase-admin/firestore': {getFirestore: () => ({
      doc: ref => ({ref, get: async () => ({exists: ref.startsWith('plaud/')})}),
      runTransaction: fn => fn({get: async () => ({exists:!!quota, data:() => ({d:'2026-12-29', n:quota})}), set: (ref, data) => writes.push([ref.ref, data])}),
    })},
    './capture-core': C,
  };
  vm.runInNewContext(SRV, {exports, require: name => modules[name], Date:class extends Date {
    static now() { return Date.parse('2026-12-29T03:00:00Z'); }
  }, console, fetch: async (_url, init) => { requests.push(JSON.parse(init.body)); return {ok:true, json:async () => response(draft)}; }});
  const call = async (handler, body, token = 'test-token') => {
    const res = { code:200, status(n) { this.code = n; return this; }, json(value) { this.body = value; } };
    await handler({method:'POST', body, headers:{authorization:'Bearer ' + token}}, res);
    return res;
  };
  const rejected = await call(exports.kakaoCapture, {images:[IMG]}, 'bad');
  const tooMany = await call(exports.kakaoCapture, {images:Array(7).fill(IMG)});
  const careBlocked = await call(exports.careCapture, {images:[IMG]});
  const second = 'data:image/jpeg;base64,BBBB';
  const read = await call(exports.kakaoCapture, {images:[IMG, second]});
  quota = 40;
  const limited = await call(exports.kakaoCapture, {images:[IMG]});
  sc.eq('인증·장수·심방 권한·하루 상한을 확인하고 유효한 요청 한 번만 AI에 보냄',
    [rejected.code, tooMany.code, careBlocked.code, read.code, limited.code, requests.length], [401, 400, 403, 200, 429, 1]);
  sc.eq('사진 순서를 보존하고 정리본은 응답에만, 저장은 횟수만',
    [requests[0].messages[1].content.slice(1).map(p => p.image_url.url), read.body, writes],
    [[IMG, second], {draft}, [['kakaocap/fake_user', {d:'2026-12-29', n:1}]]]);
  sc.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
