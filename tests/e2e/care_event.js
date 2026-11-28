// 심방 노트 1128-P2 — 주요 시기 (node tests/e2e/care_event.js)
// 가짜 구글 시트는 care_write.js 의 것을 빌려 쓴다. 이름 · 내용은 모두 지어낸 것.
//  ① 개인 페이지 '주요 시기' + → 종류 알약(기본 열 가지) · 정확한 날 → 저장하면 '주요 시기' 탭이 생기고 한 줄
//  ② 대략('2027년 2월 초') · 직접 적은 종류 → 다가올 시기 / 지난 시기로 나뉘어 보임 · 다른 탭은 그대로
//  ③ 고치기 — 바뀐 칸만 · 대략 → 정확한 날이면 대략 칸이 빔
//  ④ 지우기 — 그 줄만 · 되돌리기
//  ⑤ 한눈에 '챙길 것' — 앞으로 2주 안의 시기
//  ⑥ 종류 알약 더하기 → '심방 선택지' 탭 칸 '주요 시기'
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
  SHEET.tabs[0].rows = [HEAD.slice(), ['11/2/2026 10:00:00', '11/1', '가온', '장년부', '식사', '이야기 하나', '', '', '중간']];
  const page = await b.newPage({ viewport: { width: 1100, height: 900 }, timezoneId: 'Asia/Seoul' });
  page.errs = []; page.on('pageerror', e => page.errs.push(e.message));
  const asked = []; page.on('dialog', d => { asked.push(d.message()); d.accept(); });
  await page.route(/.*/, r => (r.request().url().startsWith('file:') ? r.continue() : route(r)));
  await page.addInitScript(() => { matchMedia = q => ({ matches: q.includes('reduce'), addEventListener() {}, addListener() {} }); });
  await page.goto(FILE); await page.waitForTimeout(400);
  await page.evaluate(() => { USER = { email: 'test@example.com', uid: 'u', getIdToken: async () => 'x' }; AUTH_READY = true;
    save({ sheet: { id: 'S', name: '시험 시트' }, form: { id: 'F', name: '시험 폼' } });
    DB = { doc: p => ({ set: async () => {}, get: async () => ({ exists: false }) }) }; });
  await page.evaluate(() => googleStatus()); await page.waitForFunction(() => DATA.state === 'ok', null, { timeout: 15000 });
  await page.evaluate(() => ensurePrepared()); await page.waitForFunction(() => DATA.prepared && DATA.state === 'ok', null, { timeout: 15000 });
  const LY = '#layers > .layer:last-child', T = t => SHEET.tabs.find(x => x.title === t);
  const evs = () => { const t = T('주요 시기'); if (!t) return null; const h = t.rows[0]; return t.rows.slice(1).map(r => ['성도', '종류', '날짜', '대략', '메모'].map(k => r[h.indexOf(k)] || '')); };
  const settle = async () => { await page.waitForFunction(() => S.layers.every(l => l.type !== 'evedit'), null, { timeout: 8000 }).catch(() => {}); await page.waitForFunction(() => DATA.state === 'ok', null, { timeout: 8000 }); await page.waitForTimeout(500); };
  const r0 = JSON.stringify(T('Form Responses 1').rows);
  const today = await page.evaluate(() => today()), soonDay = await page.evaluate(() => ymdAdd(today(), 5)), pastDay = await page.evaluate(() => ymdAdd(today(), -40));
  const nextY = +today.slice(0, 4) + 1;

  // ① 정확한 날
  await page.evaluate(() => { S.layers = []; openLayer('person', { name: '가온' }); }); await page.waitForTimeout(250);
  eq('① 개인 페이지에 주요 시기 구역 · + 단추', await page.$$eval(LY + ' [data-act="evadd"]', x => x.length), 1);
  await page.click(LY + ' [data-act="evadd"]'); await page.waitForTimeout(250);
  eq('① 종류 알약 — 기본 열 가지', await page.$$eval(LY + ' .pills[data-k="event"] [data-act="aone"]', x => x.map(e => e.dataset.v)), ['이사', '이직', '시험', '갈등', '다툼', '안수기도', '담임목사님 심방', '사모님 심방', '스데반 지원', '셀리더 시작']);
  await page.click(LY + ' [data-act="aone"][data-v="이사"]');
  await page.fill(LY + ' [data-f="evymd"]', soonDay);
  await page.fill(LY + ' [data-f="evmemo"]', '교회 근처로');
  await page.click(LY + ' [data-act="evsave"]'); await settle();
  eq("① '주요 시기' 탭이 생기고 한 줄", evs(), [['가온', '이사', soonDay, '', '교회 근처로']]);
  eq('① 응답 탭은 그대로', JSON.stringify(T('Form Responses 1').rows) === r0, true);

  // ② 대략 + 직접 적은 종류 · 지난 시기
  await page.click(LY + ' [data-act="evadd"]'); await page.waitForTimeout(250);
  await page.click(LY + ' [data-act="aetc"][data-k="event"]'); await page.waitForTimeout(150);
  await page.fill(LY + ' input.etc[data-f="event"]', '임용 시험');
  await page.click(LY + ' [data-act="evseg"][data-k="mode"][data-v="about"]'); await page.waitForTimeout(150);
  await page.selectOption(LY + ' [data-f="evy"]', String(nextY)); await page.selectOption(LY + ' [data-f="evm"]', '2'); await page.waitForTimeout(150);
  await page.click(LY + ' [data-act="evseg"][data-k="part"][data-v="초"]'); await page.waitForTimeout(150);
  eq('② 대략 글 미리 보기', await page.$eval('#evWhenHint', e => e.textContent), nextY + '년 2월 초');
  await page.click(LY + ' [data-act="evsave"]'); await settle();
  await page.click(LY + ' [data-act="evadd"]'); await page.waitForTimeout(250);
  await page.click(LY + ' [data-act="aone"][data-v="갈등"]'); await page.fill(LY + ' [data-f="evymd"]', pastDay);
  await page.click(LY + ' [data-act="evsave"]'); await settle();
  eq('② 탭 세 줄', evs().map(r => [r[1], r[2], r[3]]), [['이사', soonDay, ''], ['임용 시험', '', nextY + '년 2월 초'], ['갈등', pastDay, '']]);
  eq('② 개인 페이지 — 다가올(가까운 순) · 지난', await page.$$eval(LY + ' .ev-list > *', x => x.map(e => e.className === 'ev-cap' ? '#' + e.textContent : e.querySelector('.k').textContent)), ['#다가올 시기', '이사', '임용 시험', '#지난 시기', '갈등']);

  // ③ 고치기 — 대략 → 정확한 날
  const id2 = await page.evaluate(() => DATA.events.find(e => e.kind === '임용 시험').id);
  await page.click(LY + ' [data-act="evopen"][data-v="' + id2 + '"]'); await page.waitForTimeout(250);
  eq('③ 고치기 창 — 지금 값', await page.evaluate(() => [topLayer().form.event, topLayer().form.mode, topLayer().form.m, topLayer().form.part]), ['임용 시험', 'about', 2, '초']);
  await page.click(LY + ' [data-act="evseg"][data-k="mode"][data-v="day"]'); await page.waitForTimeout(150);
  await page.fill(LY + ' [data-f="evymd"]', nextY + '-02-03');
  await page.click(LY + ' [data-act="evsave"]'); await settle();
  eq('③ 날짜 칸 · 대략 칸 비움 · 다른 칸 그대로', evs()[1], ['가온', '임용 시험', nextY + '-02-03', '', '']);

  // ④ 지우기 · 되돌리기
  const id3 = await page.evaluate(() => DATA.events.find(e => e.kind === '갈등').id);
  await page.click(LY + ' [data-act="evopen"][data-v="' + id3 + '"]'); await page.waitForTimeout(250);
  await page.click(LY + ' [data-act="evdel"]'); await settle();
  eq('④ 그 줄만 지움', evs().map(r => r[1]), ['이사', '임용 시험']);
  await page.click('.toast .toast-act'); await page.waitForFunction(() => DATA.events && DATA.events.length === 3, null, { timeout: 8000 }).catch(() => {});
  eq('④ 되돌리기 — 다시 셋', evs().map(r => r[1]), ['이사', '임용 시험', '갈등']);

  // ⑤ 한눈에 챙길 것
  eq("⑤ 한눈에 '챙길 것' — 앞으로 2주 안의 시기만", await page.evaluate(() => glanceModel({ model: M(), visits: M().visits, attend: AT(), events: DATA.events, today: today() }).todo.evs.map(e => e.kind)), ['이사']);
  const html = await page.evaluate(() => GL_BODY.todo(glanceModel({ model: M(), visits: M().visits, attend: AT(), events: DATA.events, today: today() })));
  eq('⑤ 챙길 것 판에 다가오는 주요 시기', html.includes('다가오는 주요 시기') && html.includes('이사'), true);

  // ⑥ 종류 알약 더하기 → 심방 선택지 탭
  await page.evaluate(() => { S.layers = []; openSigiEdit('가온'); }); await page.waitForTimeout(250);
  await page.click(LY + ' [data-act="aoptadd"][data-k="event"]'); await page.waitForTimeout(150);
  await page.fill(LY + ' [data-optadd="event"]', '전역'); await page.press(LY + ' [data-optadd="event"]', 'Enter'); await page.waitForTimeout(800);
  eq("⑥ '심방 선택지' 탭 칸 '주요 시기' 에 열한 가지", (T('심방 선택지') ? T('심방 선택지').rows : []).filter(r => r[0] === '주요 시기').map(r => r[1]).slice(-2), ['셀리더 시작', '전역']);

  eq('화면 오류 없음', page.errs, []);
  console.log('\n결과: 통과 ' + pass + ' / 실패 ' + fail);
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
