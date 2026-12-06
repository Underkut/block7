// 심방 노트 1206-6 — 결석 적기 (node tests/e2e/care_absent.js)
// 가짜 구글 시트는 care_write.js 의 것을 빌려 쓴다. 이름은 모두 지어낸 것.
//  ① 출석 입력 창 좌상단 '결석' 알약(처음엔 꺼짐) — 켜면 '어떻게' · 메모가 사라지고 '사유' 칸, 끄면 고른 값 그대로 돌아옴
//  ② 결석 저장 — 옛 '출석' 탭(결석 칸 없음)에 '결석' · '결석 사유' 머리글이 오른쪽 끝에 더해지고, 그 줄은 이름 · 날짜 · 예배 · 사유만(감춘 칸 값은 안 씀)
//  ③ 출석 셈은 그대로 — 출석 수 · 날짜 머리 'n명' · 예배 묶음 숫자 · 이름 묶음 · 요즘 안 보이는 분 · 찾기 셈. 날짜 목록에만 '결석' 표 뒤 옅게
//  ④ 출석 탭 위 알약 판 끝 '출석 ›' · '결석 ›' — ★ 에선 늘(+ 오른쪽), 다른 묶음은 고르는 중에만 · 숫자가 따라감
//  ⑤ 여럿 결석 — 고른 분들로 결석이 켜진 입력 창 · 사람마다 한 줄 · 같은 날 같은 예배에 출석한 분은 빼고 적음(막기)
//  ⑥ 결석 위에 출석을 적으면 막힘(덮지 않음)
//  ⑦ 결석 이름 누름 → 팝업(결석 · 사유) → 고치기 → 알약을 끄면 출석으로(결석 칸 · 사유 비움)
//  ⑧ 결석 지우기 — '이 결석 지우기' · 한 줄만 · 되돌리기
//  ⑨ 오류 없음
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
  const TD = new Date(Date.now() + 9 * 3600e3), ymd = d => d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');   // 한국 시각 오늘
  const T0 = ymd(TD), wk = n => ymd(new Date(TD.getTime() - n * 7 * 864e5));
  const row = (id, n, d) => H.map(k => ({ '출석ID': id, '성도': n, '날짜': d, '예배 · 모임': '주일 2부', '자리': '맨 앞' })[k] || '');
  SHEET.tabs.push({ id: 71, title: '출석 선택지', cols: 26, rows: [['칸', '값', '시간'], ['예배 · 모임', '주일 2부', ''], ['예배 · 모임', '주일 1부', ''], ['언제 왔나', '처음부터', ''], ['바로 적을 분', '하늘'], ['바로 적을 분', '나래']] });
  SHEET.tabs.push({ id: 72, title: '출석', cols: 13, rows: [H.slice()].concat([row('T1', '가온', T0), row('T2', '하늘', wk(1)), row('T3', '나래', wk(1)), row('T4', '아라', wk(5)), row('T5', '아라', wk(6)), row('T6', '자람', wk(2))]) });
  const ctx = await b.newContext({ viewport: { width: 390, height: 860 }, hasTouch: true, timezoneId: 'Asia/Seoul' });
  const page = await ctx.newPage();
  page.errs = []; page.on('pageerror', e => page.errs.push(e.message));
  page.on('dialog', d => d.accept());
  await page.route(/.*/, r => (r.request().url().startsWith('file:') ? r.continue() : route(r)));
  await page.addInitScript(() => { matchMedia = q => ({ matches: q.includes('reduce'), addEventListener() {}, addListener() {} }); });
  await page.goto(FILE); await page.waitForTimeout(400);
  await page.evaluate(() => { USER = { email: 'test@example.com', uid: 'u', getIdToken: async () => 'x' }; AUTH_READY = true;
    save({ sheet: { id: 'S', name: '시험 시트' }, form: { id: 'F', name: '시험 폼' } });
    DB = { doc: p => ({ set: async () => {}, get: async () => ({ exists: false }) }) }; });
  await page.evaluate(() => googleStatus()); await page.waitForFunction(() => DATA.state === 'ok', null, { timeout: 15000 });
  await page.evaluate(() => { S.layers = []; S.view = 'attend'; render(); }); await page.waitForTimeout(300);
  const LY = '#layers > .layer:last-child', wait = (ms) => page.waitForTimeout(ms || 400);
  const toasts = () => page.$$eval('.toast', x => x.map(e => e.textContent.replace(/\s+/g, ' ').trim()));
  const saveL = async ms => { await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur()); await wait(250); await page.click(LY + ' [data-act="attsave"]'); await wait(ms || 1200); };   // 쓰는 동안엔 저장 단추가 숨는다(1129-1)
  const sheetAtt = () => tab('출석').rows.map(r => r.slice());
  const col = (rows, k) => rows[0].indexOf(k);
  const counts = () => page.evaluate(() => ({ at: AT().length, ab: AB().length, quiet: attQuiet(AT(), today()).map(o => o.name), ng: ngNames().slice().sort(), maru: attSearchStats(AT(), '마루', today(), []).n, ha: attSearchStats(AT(), '하늘', today(), []).n }));
  const before = await counts();
  eq('준비 — 출석 여섯 줄 · 결석 없음 · 요즘 안 보이는 분 아라', [before.at, before.ab, before.quiet], [6, 0, ['아라']]);

  // ① 결석 알약
  await page.click('[data-act="attadd"]'); await wait();
  const lay = () => page.evaluate(sel => { const L = topLayer(), el = document.querySelector(sel); return { title: el.querySelector('.ph-head h3').textContent, pill: (el.querySelector('.ph-head .abspill') || {}).getAttribute ? el.querySelector('.ph-head .abspill').getAttribute('aria-pressed') : null, memo: !!el.querySelector('[data-f="memo"]'), why: !!el.querySelector('[data-f="why"]'), from: el.querySelectorAll('[data-k="from"]').length, secs: [...el.querySelectorAll('.fsec')].map(x => x.textContent), abs: !!(L && L.form.abs), f: L ? L.form.from : null }; }, LY);
  let q = await lay();
  eq('① 좌상단 \'결석\' 알약 · 처음엔 꺼짐 · 어떻게 · 메모 칸이 보이고 사유는 없음', [q.title, q.pill, q.memo, q.why, q.from > 0, q.secs.includes('어떻게'), q.secs.includes('사유')], ['출석했어요', 'false', true, false, true, true, false]);
  const pos = await page.$eval(LY + ' .ph-head .abspill', e => { const r = e.getBoundingClientRect(); return [r.x < 80, r.y < 80]; });
  eq('① 알약 자리 — 왼쪽 위', pos, [true, true]);
  await page.click(LY + ' [data-act="aone"][data-k="from"][data-v="처음부터"]'); await wait(200);
  await page.fill(LY + ' [data-f="memo"]', '감춘 메모');
  await page.click(LY + ' .abspill'); await wait();
  q = await lay();
  eq('① 켜면 — 제목 \'결석했어요\' · 어떻게 · 메모가 사라지고 \'사유\' 칸', [q.title, q.pill, q.memo, q.why, q.from, q.secs.includes('어떻게'), q.secs.includes('사유'), q.abs], ['결석했어요', 'true', false, true, 0, false, true, true]);
  eq('① 감춘 값은 지우지 않는다(창 안에 그대로)', [q.f, await page.evaluate(() => topLayer().form.memo)], ['처음부터', '감춘 메모']);
  await page.click(LY + ' .abspill'); await wait();
  q = await lay();
  eq('① 끄면 — 예전 모양 그대로 · 고른 \'처음부터\' · 메모 글이 돌아옴', [q.title, q.memo, q.why, await page.$eval(LY + ' [data-act="aone"][data-k="from"][data-v="처음부터"]', e => e.getAttribute('aria-pressed')), await page.$eval(LY + ' [data-f="memo"]', e => e.value)], ['출석했어요', true, false, 'true', '감춘 메모']);
  await page.click(LY + ' .abspill'); await wait();

  // ② 결석 저장 — 옛 탭에 칸 둘이 더해짐
  await page.fill(LY + ' [data-f="name"]', '마루');
  await page.evaluate(() => { topLayer().form.svc = '주일 2부'; render(); }); await wait(200);
  await page.fill(LY + ' [data-f="why"]', '가족 행사');
  await saveL();
  let R = sheetAtt(), last = R[R.length - 1];
  eq('② 머리글 — 오른쪽 끝에 \'결석\' · \'결석 사유\' (다른 머리글은 그대로 · 칸이 모자라 늘림)', [R[0].slice(-2), R[0].slice(0, 13).join() === H.join(), tab('출석').cols >= 15], [['결석', '결석 사유'], true, true]);
  eq('② 결석 한 줄 — 이름 · 날짜 · 예배 · 결석 · 사유', [last[col(R, '성도')], last[col(R, '날짜')], last[col(R, '예배 · 모임')], last[col(R, '결석')], last[col(R, '결석 사유')]], ['마루', T0, '주일 2부', '결석', '가족 행사']);
  eq('② 감춘 칸(언제 왔나 · 메모 · 자리)은 쓰지 않는다', [last[col(R, '언제 왔나')], last[col(R, '메모')], last[col(R, '자리')]], ['', '', '']);
  eq('② 예전 줄은 손대지 않음 — 결석 칸은 빈칸', R.slice(1, 7).map(r => (r[col(R, '결석')] || '') + (r[col(R, '결석 사유')] || '')), ['', '', '', '', '', '']);

  // ③ 출석 셈은 그대로
  let c = await counts();
  eq('③ 출석 수 · 요즘 안 보이는 분 · 이름 묶음 · 찾기 셈 그대로 — 결석뿐인 마루는 어디에도 안 듦', [c.at, c.ab, c.quiet, c.ng, c.maru], [before.at, 1, before.quiet, before.ng, 0]);
  await page.evaluate(() => { S.layers = []; S.view = 'attend'; render(); }); await wait(300);
  const day = await page.evaluate(() => { const h = document.querySelector('#app .dhead'); const g = document.querySelector('#app .asv'); return { head: h.textContent.replace(/\s+/g, ' '), n: g.querySelector('.asv-n small').textContent, pr: [...g.querySelectorAll('.an:not(.ab)')].map(e => e.textContent), ab: [...g.querySelectorAll('.an.ab')].map(e => e.textContent), lab: (g.querySelector('.abl') || {}).textContent || '' }; });
  eq('③ 날짜 목록 — 머리 \'1명 · 결석 1\' · 예배 숫자 1(출석만) · 결석 이름은 \'결석\' 표 뒤', [day.head.includes('1명 · 결석 1'), day.n, day.pr, day.lab, day.ab], [true, '1', ['가온'], '결석', ['마루']]);

  // ④ 알약 판 끝 '출석 ›' · '결석 ›'
  const acts = () => page.$$eval('#app .ngpane .ngact', x => x.map(e => e.textContent));
  eq('④ ★ 판 — + 오른쪽에 \'출석\' · \'결석\'(고른 분 없을 땐 숫자 없음)', [await acts(), await page.$eval('#app .ngpane .favs', e => { const k = [...e.querySelectorAll('.opt.etc, .ngact')].map(x => x.dataset.act); return k; })], [['출석', '결석'], ['aoptadd', 'msgo', 'msabs']]);
  const shape = await page.$eval('#app .ngpane .ngact', e => getComputedStyle(e).clipPath);
  eq('④ 모양 — 오른쪽이 꺾쇠(clip-path)', /polygon/.test(shape), true);
  await page.evaluate(() => { S.ngTab = 'o'; render(); }); await wait(300);
  eq('④ 다른 묶음(ㅇ)은 고르지 않을 땐 단추 없음', await acts(), []);
  await page.evaluate(() => { msStart('아라'); }); await wait(200);
  eq('④ 고르기 시작하면 목록 끝에 나타남 · 숫자 · 하단 줄은 \'n분 골랐습니다 · 취소\'', [await acts(), await page.$eval('#msbar', e => e.textContent.replace(/\s+/g, ' ').trim())], [['출석1', '결석1'], '1분 골랐습니다취소']);
  await page.click('#msbar [data-act="mscancel"]'); await wait(300);
  eq('④ 취소하면 다시 사라짐', await acts(), []);
  await page.evaluate(() => { S.ngTab = 'star'; render(); }); await wait(300);
  await page.click('#app .ngpane [data-act="msgo"]'); await wait();
  eq('④ 아무도 안 골랐을 때 \'출석 ›\' = 빈 출석 입력(+ 와 같음)', await page.evaluate(() => [topLayer().type, topLayer().form.name, !!topLayer().form.abs]), ['attedit', '', false]);
  await page.evaluate(() => { S.layers = []; render(); }); await wait(300);

  // ⑤ 여럿 결석 — 가온은 오늘 주일 2부 출석이라 빠진다
  await page.evaluate(() => { msStart('하늘'); msToggle('나래'); msToggle('가온'); }); await wait(200);
  eq('⑤ 세 분 고름 — 판 끝 숫자 3', await acts(), ['출석3', '결석3']);
  await page.click('#app .ngpane [data-act="msabs"]'); await wait();
  q = await lay();
  eq('⑤ \'결석 ›\' → 결석이 켜진 입력 창 · 이름 셋 · 사유 칸 · 선택은 비움', [q.title, q.pill, await page.evaluate(() => topLayer().form.name), q.why, await page.evaluate(() => S.ms.length)], ['결석했어요', 'true', '하늘, 나래, 가온', true, 0]);
  eq('⑤ 여럿이면 \'모두 결석으로 한 줄씩\' 안내', await page.$eval(LY + ' .absnote', e => e.textContent.includes('3분 모두')), true);
  await page.evaluate(() => { topLayer().form.svc = '주일 2부'; render(); }); await wait(200);
  await page.fill(LY + ' [data-f="why"]', '수련회');
  const n0 = sheetAtt().length;
  await saveL();
  R = sheetAtt();
  const added = R.slice(n0).map(r => [r[col(R, '성도')], r[col(R, '결석')], r[col(R, '결석 사유')], r[col(R, '날짜')]]);
  eq('⑤ 사람마다 한 줄 · 출석한 가온은 빼고(막기)', added, [['하늘', '결석', '수련회', T0], ['나래', '결석', '수련회', T0]]);
  eq('⑤ 토스트 — 적은 분 · 뺀 수', (await toasts()).some(t => t.includes('결석을 적었습니다') && t.includes('하늘, 나래') && t.includes('1분은 빼고')), true);
  c = await counts();
  eq('⑤ 출석 셈은 여전히 그대로(하늘 12주 출석 1번)', [c.at, c.ab, c.quiet, c.ng, c.ha], [before.at, 3, before.quiet, before.ng, before.ha]);

  // ⑥ 결석 위에 출석 — 막힘
  await page.evaluate(() => { S.layers = []; openAttEdit(null, '하늘'); topLayer().form.svc = '주일 2부'; render(); }); await wait();
  const n1 = sheetAtt().length;
  await saveL(900);
  eq('⑥ 같은 날 같은 예배 결석인 분을 출석으로 — 안 적고 알림 · 창은 그대로', [sheetAtt().length - n1, (await toasts()).some(t => t.includes('결석으로 적혀 있습니다')), await page.evaluate(() => topLayer() && topLayer().type)], [0, true, 'attedit']);
  await page.evaluate(() => { S.layers = []; render(); }); await wait(300);

  // ⑦ 팝업 · 고치기 · 출석으로 돌리기
  await page.click('#app .asv-p .an.ab >> text=마루'); await wait(300);
  const pop = await page.$eval('.apop', e => e.textContent.replace(/\s+/g, ' '));
  eq('⑦ 결석 이름 → 팝업에 \'결석\' · 사유', [pop.includes('결석'), pop.includes('가족 행사')], [true, true]);
  await page.click('.apop [data-act="attpopedit"]'); await wait();
  q = await lay();
  eq('⑦ 고치기 — \'결석 고치기\' · 알약 켜진 채 · 사유 그대로', [q.title, q.pill, await page.$eval(LY + ' [data-f="why"]', e => e.value)], ['결석 고치기', 'true', '가족 행사']);
  await page.click(LY + ' .abspill'); await wait();
  eq('⑦ 끄면 \'출석 고치기\'', (await lay()).title, '출석 고치기');
  await saveL();
  R = sheetAtt(); const mr = R.find(r => r[col(R, '성도')] === '마루');
  eq('⑦ 출석으로 돌림 — 같은 줄 · 결석 칸 · 사유 비움', [mr[col(R, '결석')] || '', mr[col(R, '결석 사유')] || '', R.filter(r => r[col(R, '성도')] === '마루').length], ['', '', 1]);
  c = await counts();
  eq('⑦ 이제 마루는 출석으로 셈', [c.at, c.ab, c.maru], [before.at + 1, 2, 1]);

  // ⑧ 결석 지우기
  const hid = await page.evaluate(() => AB().find(a => a.name === '하늘').id);
  await page.evaluate(id => { S.layers = []; openAttEdit(id); }, hid); await wait();
  eq('⑧ 결석 고치기 창 아래 단추 \'이 결석 지우기\'', await page.$eval(LY + ' [data-act="attdel"]', e => e.textContent), '이 결석 지우기');
  const n2 = sheetAtt().length;
  await page.click(LY + ' [data-act="attdel"]'); await wait(1200);
  eq('⑧ 한 줄만 지움 · 되돌리기 토스트', [n2 - sheetAtt().length, sheetAtt().some(r => r[0] === hid), (await toasts()).some(t => t.includes('되돌리기'))], [1, false, true]);
  c = await counts();
  eq('⑧ 결석 하나 줄고 출석 셈은 그대로', [c.at, c.ab], [before.at + 1, 1]);

  eq('⑨ 오류 없음', page.errs, []);
  await b.close();
  console.log('\n결과: 통과 ' + pass + ' / 실패 ' + fail);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
