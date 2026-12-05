// 심방 노트 1129-2 — 이야기 대상을 AI 묶음(hb-care.v1 records[].story_about)에서 (node tests/e2e/care_storyai.js)
// 가짜 구글 시트는 care_write.js 의 것을 빌려 쓴다. 이름 · 내용은 모두 지어낸 것.
//  ① 붙여넣기 — 미리보기 카드에 '이야기 대상 → 이름' · 확인 창에서 명단 이름으로 이음 · 저장하면 응답 탭 끝에 '이야기 대상' 열이 생기고 그 칸에(성도 이름 칸은 그분만)
//  ② 다시 읽으면 v.about · v.names 에는 안 들어감 · B 페이지 '다른 분을 통해 나온 이야기'
//  ③ 같은 녹음을 다시 보내 '그 기록 갱신' — 이야기 대상은 합친다
//  ④ AI 입력대기함 줄 — 같은 길로 이야기 대상 칸에 · 대기함 '완료'
//  ⑤ 옛 묶음(칸 없음) — 그대로 받고 이야기 대상 칸은 비움
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), vm = require('vm');
const FILE = 'file://' + path.join(__dirname, '..', '..', 'care', 'index.html');
{ const src = fs.readFileSync(path.join(__dirname, 'care_write.js'), 'utf8'), a = src.indexOf('// ── 가짜 시트 ──'), b = src.indexOf('(async () => {');
  if (a < 0 || b < a) { console.log('✗ care_write.js 에서 가짜 시트 구간을 찾지 못했습니다'); process.exit(1); }
  vm.runInThisContext(src.slice(a, b)); }
let pass = 0, fail = 0;
const eq = (name, got, want) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a === b) { pass++; console.log('  ✓', name); } else { fail++; console.log('  ✗', name, '\n    결과:', a, '\n    기대:', b); } };
const NX9 = ['핵심 한줄', '상세 기록', '장기 관찰', '우선순위', '정보 성격', '모임ID', '원본ID', '가져오기 해시', '언급된 성도'];
const INBOX_H = ['접수ID', '접수시각', '스키마버전', '패킷JSON', '상태', '오류', '원본ID', '생성된 기록ID', '처리시각'];
const rec = (name, x) => Object.assign({ person_name: name, person_confirmed: true, speaker_label: null, category: null, contact_method: '전화', depth: '중간', summary_line: name + ' 핵심', brief_note: name + ' 짧은 메모',
  detailed_note_markdown: '', priority: '일반', long_term_watch: '', information_basis: '직접', tags: [], next_questions: [], actions: [] }, x || {});
const pk = (src, recs, men) => ({ schema_version: 'hb-care.v1', source: { kind: 'plaud', source_id: src, source_url: null, title: src + ' 통화', recorded_at: null, duration_ms: null },
  event: { kind: 'call', date: '2026-12-01', title: src + ' 통화', group_summary: '', details_markdown: '', location: null }, records: recs, unknown_speakers: [], mentioned_people: men || [] });

(async () => {
  const b = await chromium.launch();
  SHEET.tabs[0].rows = [HEAD.concat(NX9),
    ['11/2/2026 10:00:00', '11/1', '가온', '장년부', '식사', '가온 이야기', '', '', '중간'],
    ['11/3/2026 10:00:00', '11/2', '박나래', '', '전화', '박나래 본인 이야기', '', '', '얕음'],
    ['11/4/2026 10:00:00', '11/3', '다온', '', '전화', '다온 이야기', '', '', '얕음']];
  SHEET.tabs.push({ id: 77, title: 'AI 입력대기', cols: 12, rows: [INBOX_H.slice()] });
  const page = await b.newPage({ viewport: { width: 1100, height: 900 }, timezoneId: 'Asia/Seoul' });
  page.errs = []; page.on('pageerror', e => page.errs.push(e.message));
  page.on('dialog', d => d.accept());
  await page.route(/.*/, r => (r.request().url().startsWith('file:') ? r.continue() : route(r)));
  await page.addInitScript(() => { matchMedia = q => ({ matches: q.includes('reduce'), addEventListener() {}, addListener() {} }); });
  await page.goto(FILE); await page.waitForTimeout(400);
  await page.evaluate(() => { USER = { email: 'test@example.com', uid: 'u', getIdToken: async () => 'x' }; AUTH_READY = true;
    save({ sheet: { id: 'S', name: '시험 시트' }, form: { id: 'F', name: '시험 폼' } });
    DB = { doc: p => ({ set: async () => {}, get: async () => ({ exists: false }) }) }; window.firebase = { firestore: { FieldValue: { arrayUnion: x => x } } }; });
  await page.evaluate(() => googleStatus()); await page.waitForFunction(() => DATA.state === 'ok', null, { timeout: 15000 });
  await page.evaluate(() => ensurePrepared()); await page.waitForFunction(() => DATA.prepared && DATA.state === 'ok', null, { timeout: 15000 });
  await page.evaluate(() => { DATA.pray = { idx: {}, people: ['가온', '박나래', '다온'], at: Date.now() }; });
  const LN = '#layers > .layer:last-child', R = () => SHEET.tabs[0].rows, col = n => R()[0].indexOf(n), cell = (r, n) => r[col(n)];
  const tidy = () => page.waitForTimeout(350);
  const paste = async obj => {
    await page.evaluate(() => { S.layers = []; render(); openEdit(null); }); await tidy();
    await page.click(LN + ' [data-act="impopen"]'); await tidy();
    await page.fill(LN + ' [data-f="ipaste"]', JSON.stringify(obj, null, 2));
    await page.click(LN + ' [data-act="impgo"]'); await tidy();
  };
  const save = async () => { await page.click(LN + ' [data-act="impsave"]'); await page.waitForFunction(() => { const L = topLayer(); return L && L.job && !L.running; }, null, { timeout: 15000 }); await tidy(); };
  const steps = () => page.$$eval(LN + ' .imp-step', x => x.map(e => e.className.replace('imp-step ', '')));
  eq("시작 — 응답 탭에 '이야기 대상' 열 없음", col('이야기 대상'), -1);

  // ① 붙여넣기
  await paste(pk('f_story1', [rec('가온 성도', { story_about: ['나래 자매'], brief_note: '따님 나래 진로 이야기' })], ['나래']));
  eq('① 미리보기 카드 — 이야기 대상 → 나래(호칭 뗌)', await page.$$eval(LN + ' .imp-card .imp-ab', x => x.map(e => e.textContent)), ['이야기 대상→ 나래']);
  eq('① 이름 칸은 가온 그대로', await page.evaluate(() => topLayer().d.recs[0].form.name), '가온');
  await page.click(LN + ' [data-act="impedit"][data-v="0"]'); await tidy();
  eq('① 고치기 창 — 이야기 대상 접힌 칸에 요약', await page.$$eval(LN + ' #aboutBox .ab-sum', x => x.map(e => e.textContent)), ['→ 나래']);
  await page.click(LN + ' [data-act="saverec"]'); await tidy();
  await page.click(LN + ' [data-act="implink"]'); await tidy();
  const lk = await page.$$eval(LN + ' .lk-row', x => x.map(e => e.querySelector('.lk-raw').textContent + ' → ' + e.querySelector('.lk-to').textContent.trim().split(' ')[0]));
  eq('① 확인 창 — 나래는 명단의 박나래로 이음', lk, ['가온 성도 → 가온', '나래 → 박나래']);
  const n0 = R().length;
  await save();
  eq('① 저장 단계 모두 ✓', (await steps()).every(s => s === 'ok'), true);
  eq("① 응답 탭 끝에 '이야기 대상' 열이 생김", col('이야기 대상'), R()[0].length - 1);
  const r1 = R()[R().length - 1];
  eq('① 새 줄 — 성도 이름 가온 · 이야기 대상 박나래 · 언급된 성도 박나래 · 출처 AI', [R().length - n0, cell(r1, '성도 이름'), cell(r1, '이야기 대상'), cell(r1, '언급된 성도'), cell(r1, '출처')], [1, '가온', '박나래', '박나래', 'AI']);

  // ② 다시 읽기 · 보기
  eq('② v.names 는 가온만 · v.about 박나래', await page.evaluate(() => { const v = M().visits.find(x => x.srcId === 'f_story1'); return [v.names, v.about]; }), [['가온'], ['박나래']]);
  eq('② 박나래 심방 횟수는 본인 기록 1번만', await page.evaluate(() => M().visits.filter(v => hasPerson(v, '박나래')).length), 1);
  await page.evaluate(() => { S.layers = []; openLayer('person', { name: '박나래' }); }); await tidy();
  eq("② 박나래 페이지 — '다른 분을 통해 나온 이야기' 1번", await page.$$eval(LN + ' .h-sec', x => x.map(e => e.textContent).filter(t => t.startsWith('다른 분을 통해 나온 이야기'))).then(a => a.length === 1 && a[0].includes('1번')), true);

  // ③ 같은 녹음을 다시 — 그 기록 갱신(이야기 대상 합침)
  await paste(pk('f_story1', [rec('가온', { story_about: ['다온'], long_term_watch: '새 장기 관찰' })]));
  await page.click(LN + ' [data-act="implink"]'); await tidy();
  await page.click(LN + ' [data-act="impdup"][data-v="0|update"]'); await tidy();
  const n1 = R().length;
  await save();
  const r1b = R().find(r => cell(r, '원본ID') === 'f_story1');
  eq('③ 갱신 — 새 줄 없음 · 이야기 대상 합침 · 이름 칸 그대로', [R().length - n1, cell(r1b, '이야기 대상'), cell(r1b, '성도 이름'), cell(r1b, '장기 관찰')], [0, '박나래, 다온', '가온', '새 장기 관찰']);

  // ④ AI 입력대기함
  const QT = SHEET.tabs.find(t => t.title === 'AI 입력대기');
  QT.rows.push(['Q1', '2026-12-01T10:00:00+09:00', 'hb-care.v1', JSON.stringify(pk('f_story2', [rec('다온', { story_about: ['가온 성도'] })], ['가온'])), '대기', '', 'f_story2', '', '']);
  await page.evaluate(() => { S.layers = []; return loadData(true); }); await page.waitForFunction(() => DATA.state === 'ok'); await page.evaluate(() => render()); await tidy();
  await page.click('.inbox-bar'); await tidy();
  await page.click(LN + ' .inbox-row'); await tidy();
  eq('④ 대기함 줄 미리보기 — 이야기 대상 → 가온', await page.$$eval(LN + ' .imp-card .imp-ab', x => x.map(e => e.textContent)), ['이야기 대상→ 가온']);
  await page.click(LN + ' [data-act="implink"]'); await tidy();
  await save();
  const r2 = R().find(r => cell(r, '원본ID') === 'f_story2'), q1 = QT.rows.find(r => r[0] === 'Q1');
  eq('④ 저장 — 성도 이름 다온 · 이야기 대상 가온 · 대기함 완료', [cell(r2, '성도 이름'), cell(r2, '이야기 대상'), q1[4], q1[7] === cell(r2, '기록ID')], ['다온', '가온', '완료', true]);

  // ⑤ 옛 묶음 — 칸 없음
  await paste(pk('f_story3', [rec('박나래')]));
  eq('⑤ 옛 묶음 — 미리보기에 이야기 대상 줄 없음', await page.$$eval(LN + ' .imp-card .imp-ab', x => x.length), 0);
  await page.click(LN + ' [data-act="implink"]'); await tidy();
  await save();
  const r3 = R().find(r => cell(r, '원본ID') === 'f_story3');
  eq('⑤ 저장 — 이야기 대상 칸 비움', [cell(r3, '성도 이름'), cell(r3, '이야기 대상') || ''], ['박나래', '']);

  eq('화면 오류 없음', page.errs, []);
  await b.close();
  console.log('\n결과: 통과 ' + pass + ' / 실패 ' + fail);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
