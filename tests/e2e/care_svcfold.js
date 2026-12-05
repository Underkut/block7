// 심방 노트 1129-3 D — 예배 · 모임 시간 따라 접기 (node tests/e2e/care_svcfold.js)
// 가짜 구글 시트는 care_write.js 의 것을 빌려 쓴다. 이름은 모두 지어낸 것. 시계는 page.clock 으로 고정한다.
//  ① 주일 2부 시작 5분 전에 열면 — 예배 · 모임은 지금 커버 시간의 모임만(나머지는 '더 보기'), 알약 옆엔 시작 시각 하나만
//     언제 왔나 '예배 전' 을 미리 골라 그것만 · 언제 보였나는 모두 접힘 · 언제 갔나는 전체
//  ② 펴기 · 접기 · 접힌 채 끌어 옮겨도 숨은 알약이 탭에서 빠지지 않는다
//  ③ 모임을 바꾸면 저절로 고른 것만 바뀐다(손으로 고른 것은 그대로) · 커버 밖 모임이면 접기 · 미리 고르기를 걷는다
//  ④ 말씀 중 · 수요 말씀 후 · 금요 없음(시간을 안 정한 모임) · 날짜가 오늘이 아니면 · 고치기 창이면 접지 않는다
//  ⑤ 길게 누른 메뉴 '요일 · 시간' — 커버 부터 · 까지 · 예배 시작 세 휠 → 탭 셋째 열 '… · 시작 HH:MM' · 알약 옆 시각
//  ⑥ 저장 — 미리 고른 값이 시트 칸에 · 움직임 켠 채 펴고 접어도 오류 없음
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), vm = require('vm');
const FILE = 'file://' + path.join(__dirname, '..', '..', 'care', 'index.html');
{ const src = fs.readFileSync(path.join(__dirname, 'care_write.js'), 'utf8'), a = src.indexOf('// ── 가짜 시트 ──'), b = src.indexOf('(async () => {');
  if (a < 0 || b < a) { console.log('✗ care_write.js 에서 가짜 시트 구간을 찾지 못했습니다'); process.exit(1); }
  vm.runInThisContext(src.slice(a, b)); }
let pass = 0, fail = 0;
const eq = (name, got, want) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a === b) { pass++; console.log('  ✓', name); } else { fail++; console.log('  ✗', name, '\n    결과:', a, '\n    기대:', b); } };

(async () => {
  const b = await chromium.launch();
  const H = ['출석ID', '날짜', '성도', '예배 · 모임', '언제 왔나', '언제 보였나', '언제 갔나', '자리', '함께', '섬김', '메모', '적은 시각', '구분'];
  const row = (id, n, svc, d) => H.map(k => ({ '출석ID': id, '성도': n, '날짜': d, '예배 · 모임': svc })[k] || '');
  SHEET.tabs.push({ id: 71, title: '출석 선택지', cols: 26, rows: [['칸', '값', '시간'],
    ['예배 · 모임', '주일 1부', '일 08:30~10:30 · 시작 09:00'], ['예배 · 모임', '주일 2부', '일 10:30~12:30 · 시작 11:00'], ['예배 · 모임', '라이프라인', '일 15:00~18:00 · 시작 16:00'],
    ['예배 · 모임', '수요예배', '수 18:30~21:30 · 시작 19:30'], ['예배 · 모임', '부서 모임', '일 10:00~14:00'], ['예배 · 모임', '금요예배', ''],
    ['언제 왔나', '예배 전'], ['언제 왔나', '찬양 중'], ['언제 왔나', '헌금부터'], ['언제 왔나', '처음부터'],
    ['언제 보였나', '말씀 중'], ['언제 보였나', '말씀 후'], ['언제 보였나', '찬양 때'],
    ['언제 갔나', '끝까지'], ['언제 갔나', '축도 전'], ['언제 갔나', '중간에 나감']] });
  SHEET.tabs.push({ id: 72, title: '출석', cols: 26, rows: [H, row('T1', '가온', '주일 2부', '2026-11-08')] });
  const page = await b.newPage({ viewport: { width: 390, height: 860 }, timezoneId: 'Asia/Seoul' });
  page.errs = []; page.on('pageerror', e => page.errs.push(e.message));
  page.on('dialog', d => d.accept());
  const at = s => page.clock.setFixedTime(new Date(s + '+09:00'));
  await at('2026-11-15T10:55:00');   // 일요일 · 주일 2부 시작 5분 전
  await page.route(/.*/, r => (r.request().url().startsWith('file:') ? r.continue() : route(r)));
  await page.addInitScript(() => { matchMedia = q => ({ matches: q.includes('reduce'), addEventListener() {}, addListener() {} }); });
  await page.goto(FILE); await page.waitForTimeout(400);
  await page.evaluate(() => { USER = { email: 'test@example.com', uid: 'u', getIdToken: async () => 'x' }; AUTH_READY = true;
    save({ sheet: { id: 'S', name: '시험 시트' }, form: { id: 'F', name: '시험 폼' } });
    DB = { doc: p => ({ set: async () => {}, get: async () => ({ exists: false }) }) }; });
  await page.evaluate(() => googleStatus()); await page.waitForFunction(() => DATA.state === 'ok', null, { timeout: 15000 });
  const LY = '#layers > .layer:last-child';
  const shown = k => page.$$eval(LY + ' .pills[data-k="' + k + '"] .opt[data-act="aone"]', x => x.filter(e => getComputedStyle(e).display !== 'none').map(e => e.dataset.v));
  const fold = k => page.$$eval(LY + ' .pills[data-k="' + k + '"] [data-act="afold"]', x => x.map(e => e.textContent.trim()));
  const form = () => page.evaluate(() => { const f = topLayer().form; return [f.svc, f.from, f.seen, f.to]; });
  const open = async () => { await page.evaluate(() => { S.layers = []; S.view = 'attend'; render(); openAttEdit(null, ''); }); await page.waitForTimeout(300); };
  const OT = () => (tab('출석 선택지') || { rows: [] }).rows.slice(1).filter(r => r[0] === '예배 · 모임').map(r => r[1]);

  // ① 주일 2부 5분 전
  await open();
  eq('① 지금 커버 시간의 모임이 골라져 · 언제 왔나 예배 전 · 보였나 · 갔나는 비움', await form(), ['주일 2부', '예배 전', '', '']);
  eq('① 예배 · 모임 — 지금 커버 시간의 둘만(주일 2부 · 부서 모임)', await shown('svc'), ['주일 2부', '부서 모임']);
  eq("① 나머지는 '더 보기 4' 로 접힘 · 알약 더하기 · 직접 적기는 접힌 동안 숨김", [await fold('svc'), await page.$$eval(LY + ' .pills[data-k="svc"] .opt.etc', x => x.length)], [['더 보기 4'], 0]);
  eq('① 알약 옆엔 예배 시작 하나만 작게(시작이 없으면 없음)', await page.$$eval(LY + ' .pills[data-k="svc"] .opt[data-act="aone"]', x => x.map(e => [e.dataset.v, (e.querySelector('.otm') || {}).textContent || ''])),
    [['주일 1부', '09:00'], ['주일 2부', '11:00'], ['라이프라인', '16:00'], ['수요예배', '19:30'], ['부서 모임', ''], ['금요예배', '']]);
  eq('① 언제 왔나 — 미리 고른 예배 전만 · 나머지 접힘', [await shown('from'), await fold('from')], [['예배 전'], ['더 보기 3']]);
  eq('① 언제 보였나 — 미리 고른 것이 없으면 모두 접힘', [await shown('seen'), await fold('seen')], [[], ['더 보기 3']]);
  eq('① 언제 갔나 — 전체(접지 않음)', [await shown('to'), await fold('to')], [['끝까지', '축도 전', '중간에 나감'], []]);

  // ② 펴기 · 접기 · 접힌 채 끌기
  await page.click(LY + ' .pills[data-k="svc"] [data-act="afold"]'); await page.waitForTimeout(200);
  eq('② 펴면 모두 · 단추는 접기 · 알약 더하기가 돌아옴', [(await shown('svc')).length, await fold('svc'), await page.$$eval(LY + ' .pills[data-k="svc"] .opt.etc', x => x.length > 0)], [6, ['접기'], true]);
  await page.click(LY + ' .pills[data-k="svc"] [data-act="afold"]'); await page.waitForTimeout(200);
  eq('② 다시 접힘', await shown('svc'), ['주일 2부', '부서 모임']);
  const box = v => page.$eval(LY + ' [data-act="aone"][data-k="svc"][data-v="' + v + '"]', e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  { const [sx, sy] = await box('부서 모임'), [tx, ty] = await box('주일 2부');
    await page.mouse.move(sx, sy); await page.mouse.down(); await page.mouse.move(sx - 10, sy, { steps: 3 }); await page.mouse.move(tx - 8, ty, { steps: 12 }); await page.mouse.up(); await page.waitForTimeout(1200); }
  eq('② 접힌 채 끌어 옮겨도 숨은 알약은 탭에 그대로(보이는 둘만 자리 바꿈)', OT(), ['주일 1부', '부서 모임', '주일 2부', '라이프라인', '수요예배', '금요예배']);

  // ③ 모임 바꾸기
  await open();
  eq('③ 끌어 옮긴 뒤 열면 — 차례상 앞 모임(부서 모임) · 시작이 없어 미리 고르지 않음', [await form(), await fold('from')], [['부서 모임', '', '', ''], []]);
  await page.evaluate(() => attOptChange(o => { o.svc = ['주일 1부', '주일 2부', '라이프라인', '수요예배', '부서 모임', '금요예배']; return true; }, '차례 되돌림')); await page.waitForTimeout(1200);
  await open();
  eq('③ 차례를 되돌리면 주일 2부 · 예배 전', [await form(), await shown('from')], [['주일 2부', '예배 전', '', ''], ['예배 전']]);
  await page.click(LY + ' .pills[data-k="seen"] [data-act="afold"]'); await page.waitForTimeout(150);
  await page.click(LY + ' [data-act="aone"][data-k="seen"][data-v="찬양 때"]'); await page.waitForTimeout(150);
  await page.click(LY + ' [data-act="aone"][data-k="svc"][data-v="부서 모임"]'); await page.waitForTimeout(250);
  eq('③ 시작이 없는 모임으로 바꾸면 — 저절로 고른 예배 전은 걷고 · 손으로 고른 찬양 때는 그대로', await form(), ['부서 모임', '', '찬양 때', '']);
  eq('③ 그때는 언제 왔나 · 보였나를 접지 않는다', [await fold('from'), await fold('seen'), (await shown('from')).length], [[], [], 4]);
  eq('③ 예배 · 모임은 지금 커버 시간 그대로 접힘', await shown('svc'), ['주일 2부', '부서 모임']);
  await page.click(LY + ' [data-act="aone"][data-k="svc"][data-v="주일 2부"]'); await page.waitForTimeout(250);
  eq('③ 다시 주일 2부 — 예배 전이 돌아옴(손으로 고른 것은 그대로)', await form(), ['주일 2부', '예배 전', '찬양 때', '']);
  await page.click(LY + ' .pills[data-k="seen"] [data-act="afold"]'); await page.waitForTimeout(150);   // 앞에서 편 것을 접는다
  eq('③ 손으로 고른 것은 접혀도 보인다', await shown('seen'), ['찬양 때']);

  // ④ 다른 때
  await at('2026-11-15T11:35:00'); await open();
  eq('④ 주일 2부 35분 — 언제 보였나 말씀 중 · 언제 왔나는 모두 접힘', [await form(), await shown('from'), await shown('seen')], [['주일 2부', '', '말씀 중', ''], [], ['말씀 중']]);
  await at('2026-11-15T12:05:00'); await open();
  eq('④ 주일 2부 65분 — 말씀 후', await form(), ['주일 2부', '', '말씀 후', '']);
  await at('2026-11-15T16:50:00'); await open();
  eq('④ 라이프라인 50분 — 헌금부터 · 그 모임만 펼침', [await form(), await shown('svc')], [['라이프라인', '헌금부터', '', ''], ['라이프라인']]);
  await at('2026-11-18T20:35:00'); await open();
  eq('④ 수요 65분 — 말씀 후', [await form(), await shown('svc')], [['수요예배', '', '말씀 후', ''], ['수요예배']]);
  await at('2026-11-20T20:30:00'); await open();
  eq('④ 금요(시간을 안 정함) — 접지도 미리 고르지도 않음(예전처럼 시간 없는 맨 앞)', [await form(), await fold('svc'), await fold('from'), (await shown('svc')).length], [['금요예배', '', '', ''], [], [], 6]);
  await at('2026-11-15T10:55:00'); await open();
  await page.evaluate(() => { const L = topLayer(); L.form.date = '2026-11-14'; attPreApply(L); render(); }); await page.waitForTimeout(200);
  eq('④ 날짜를 어제로 — 접기 · 저절로 고른 것을 걷는다', [await form(), await page.$$eval(LY + ' .opt.pfh', x => x.length), await page.$$eval(LY + ' [data-act="afold"]', x => x.length)], [['주일 2부', '', '', ''], 0, 0]);
  await page.evaluate(() => { S.layers = []; openAttEdit(AT().find(a => a.name === '가온').id); }); await page.waitForTimeout(300);
  eq('④ 고치기 창 — 접지 않고 미리 고르지 않음', [await form(), await page.$$eval(LY + ' [data-act="afold"]', x => x.length)], [['주일 2부', '', '', ''], 0]);

  // ⑤ 요일 · 시간 메뉴
  await open();
  await page.click(LY + ' [data-act="aone"][data-k="svc"][data-v="주일 2부"]', { button: 'right' }); await page.waitForTimeout(300);
  await page.click(LY + ' .omenu [data-act="aopttime"]'); await page.waitForTimeout(250);
  eq('⑤ 휠 셋 — 커버 부터 · 까지 · 예배 시작', await page.$$eval(LY + ' .omenu .tmrow > div', x => x.map(e => e.firstChild.textContent)), ['커버 부터', '커버 까지', '예배 시작']);
  eq('⑤ 지금 값으로 열림', await page.$$eval(LY + ' .omenu .whl', w => w.map(x => x.dataset.val)), ['10:30', '12:30', '11:00']);
  await page.evaluate(() => { document.querySelector('.omenu .whl[data-omt="st"] [data-c="m"]').scrollTop = 32 * 6; }); await page.waitForTimeout(400);
  await page.click(LY + ' .omenu [data-act="aopttsave"]'); await page.waitForTimeout(1200);
  eq('⑤ 탭 셋째 열 — 커버 글 뒤에 시작', (tab('출석 선택지').rows.find(r => r[1] === '주일 2부') || [])[2], '일 10:30~12:30 · 시작 11:30');
  eq('⑤ 알약 옆 시각도', await page.$eval(LY + ' [data-act="aone"][data-k="svc"][data-v="주일 2부"] .otm', e => e.textContent), '11:30');
  eq('⑤ 다른 줄의 시작 · 시간 없는 줄은 그대로', ['라이프라인', '부서 모임', '금요예배'].map(v => (tab('출석 선택지').rows.find(r => r[1] === v) || [])[2]), ['일 15:00~18:00 · 시작 16:00', '일 10:00~14:00', '']);
  await page.evaluate(() => { const L = topLayer(); L.omenu = null; render(); });

  // ⑥ 저장 · 움직임
  await at('2026-11-15T11:25:00'); await open();   // 시작 11:30 으로 바뀜 → 5분 전 = 예배 전
  eq('⑥ 바꾼 시작으로 미리 고름', await form(), ['주일 2부', '예배 전', '', '']);
  await page.evaluate(() => { RM.matches = false; });
  await page.click(LY + ' .pills[data-k="to"] [data-act="aone"][data-v="끝까지"]');
  await page.click(LY + ' .pills[data-k="from"] [data-act="afold"]'); await page.waitForTimeout(500);
  eq('⑥ 움직임 켠 채 펴기', [(await shown('from')).length, await fold('from')], [4, ['접기']]);
  await page.click(LY + ' .pills[data-k="from"] [data-act="afold"]'); await page.waitForTimeout(700);
  eq('⑥ 움직임 켠 채 접기 — 옅어진 뒤 접힘 · 남은 알약은 또렷', [await shown('from'), await page.$$eval(LY + ' .pills[data-k="from"] .opt[data-act="aone"]', x => x.filter(e => getComputedStyle(e).display !== 'none').map(e => getComputedStyle(e).opacity))], [['예배 전'], ['1']]);
  await page.evaluate(() => { RM.matches = true; topLayer().form.name = '시험분'; });
  await page.click(LY + ' [data-act="attsave"]'); await page.waitForFunction(() => !document.querySelector('#layers > .layer'), null, { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(600);
  { const t = tab('출석'), r = t.rows.find(x => x[2] === '시험분'), c = n => r && r[t.rows[0].indexOf(n)];
    eq('⑥ 시트에 — 모임 · 언제 왔나 · 언제 갔나', [c('예배 · 모임'), c('언제 왔나'), c('언제 보였나'), c('언제 갔나')], ['주일 2부', '예배 전', '', '끝까지']); }

  eq('오류 없음', page.errs, []);
  console.log('\n결과: 통과 ' + pass + ' / 실패 ' + fail);
  await b.close(); process.exit(fail ? 1 : 0);
})();
