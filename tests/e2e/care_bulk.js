// 심방 노트 1206-E — 출석 한꺼번에 (node tests/e2e/care_bulk.js)
// 가짜 구글 시트는 care_write.js 의 것을 빌려 쓴다. 이름은 모두 지어낸 것.
//  ① 출석 탭 머리 아이콘(돋보기 왼쪽) → '출석 한꺼번에' 겹 화면 · 예배 다섯
//  ② 주일 오전 — 이미 출석(1 · 3부) · 결석은 회색 + 작은 글 · 미리 눌린 분(온 비율 단계) · 안 누른 분은 바탕 없음 · 위 모음은 온 날 많은 순
//  ③ 누름 — 미리 눌린 분은 빠지고 · 안 눌린 분은 '내가 누름' · 이미 적힌 분은 안 바뀜(토스트) · 저장 단추 숫자
//  ④ 위 모음 끄기 · 켜기(이 기기에만)
//  ⑤ 문지르기 — 0.3초 누른 뒤 쓸면 지나간 알약이 첫 알약과 같은 상태 · 뗀 뒤 누름이 한 번 더 먹지 않음
//  ⑥ 저장 — 시트에 이름 · 날짜 · '주일 오전' 만(구분 · 어떻게 비움) · 저장한 분은 회색으로 · 다시 저장해도 두 줄이 안 생김
//  ⑦ 되돌리기 — 방금 적은 줄만 한꺼번에 지움
//  ⑦-b 출석 빼기(1206-E2 · E3) — 이 화면 꼴 줄은 조용히 바로 뺌(토스트 · 되돌리기 ✗) · 다른 길로 자세히 적은 줄은 묻고(아니오면 그대로) · 결석은 안 뺌
//  ⑧ 날짜만 — 예배 칸 비움 · 미리 눌러 두지 않음
//  ⑨ 설정 '미리 눌러 두기' 안 함 → 미리 눌린 분 없음
//  ⑩ 기존 출석 셈 그대로(다른 분 찾기 셈) · 오류 없음
//  ⑪ (1206-E6) 찾기 → 없는 이름 '+ ○○ 추가' → 저장 = 출석 줄 + 성도 탭 줄 하나 · 아는 이름엔 추가 단추 ✗ · 찾기 칸 × · 되돌리기는 출석 줄만 · 다시 해도 성도 줄 하나 · '부산 제외' 필터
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
  const H = ['출석ID', '날짜', '성도', '예배 · 모임', '언제 왔나', '언제 보였나', '언제 갔나', '자리', '함께', '섬김', '메모', '적은 시각', '구분', '결석', '결석 사유'];
  const TD = new Date(Date.now() + 9 * 3600e3), ymd = d => d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');   // 화면은 한국 시각 — 서버 시계(UTC)로 오늘을 정하면 밤 9시 뒤에 하루 어긋난다
  const T0 = ymd(TD), wk = n => ymd(new Date(TD.getTime() - n * 7 * 864e5));
  const row = (id, n, d, svc, abs) => H.map(k => ({ '출석ID': id, '성도': n, '날짜': d, '예배 · 모임': svc || '주일 2부', '결석': abs ? '결석' : '' })[k] || '');
  SHEET.tabs.push({ id: 71, title: '출석 선택지', cols: 26, rows: [['칸', '값', '시간'], ['예배 · 모임', '주일 2부', ''], ['예배 · 모임', '주일 1부', ''], ['예배 · 모임', '라이프라인', ''], ['바로 적을 분', '하늘'], ['바로 적을 분', '아라']] });
  const base = [row('T1', '가온', wk(1)), row('T2', '가온', wk(2)), row('T3', '가온', wk(3)), row('T4', '나래', wk(3)), row('T5', '다솜', T0, '주일 1부'), row('T6', '보람', T0, '주일 2부', true), row('T7', '자람', wk(2), '라이프라인'), row('T8', '다솜', wk(1))];
  SHEET.tabs.push({ id: 73, title: '성도', cols: 9, rows: [['성도ID', '이름', '부르는 이름', '구분', '메모', '기도노트', 'BLOCK7 연락처', '상태', '예전 이름'], ['P1', '가온', '', '부산', '', '', '', '', ''], ['P2', '나래', '', '청년', '', '', '', '', '']] });
  SHEET.tabs.push({ id: 72, title: '출석', cols: 15, rows: [H.slice()].concat(base) });
  const ctx = await b.newContext({ viewport: { width: 390, height: 860 }, hasTouch: true, timezoneId: 'Asia/Seoul' });
  const page = await ctx.newPage();
  page.errs = []; page.on('pageerror', e => page.errs.push(e.message));
  page.dlg = []; page.dlgOk = true; page.on('dialog', d => { page.dlg.push(d.message()); page.dlgOk ? d.accept() : d.dismiss(); });
  await page.route(/.*/, r => (r.request().url().startsWith('file:') ? r.continue() : route(r)));
  await page.addInitScript(() => { matchMedia = q => ({ matches: q.includes('reduce'), addEventListener() {}, addListener() {} }); });
  await page.goto(FILE); await page.waitForTimeout(400);
  await page.evaluate(() => { USER = { email: 'test@example.com', uid: 'u', getIdToken: async () => 'x' }; AUTH_READY = true;
    save({ sheet: { id: 'S', name: '시험 시트' }, form: { id: 'F', name: '시험 폼' } });
    DB = { doc: p => ({ set: async () => {}, get: async () => ({ exists: false }) }) }; });
  await page.evaluate(() => googleStatus()); await page.waitForFunction(() => DATA.state === 'ok', null, { timeout: 15000 });
  await page.evaluate(() => { S.layers = []; S.view = 'attend'; render(); }); await page.waitForTimeout(300);
  const LY = '#layers > .layer:last-child', wait = ms => page.waitForTimeout(ms || 350);
  const toasts = () => page.$$eval('.toast', x => x.map(e => e.textContent.replace(/\s+/g, ' ').trim()));
  const before = await page.evaluate(() => ({ n: AT().length, sr: attSearchStats(AT(), '가온', today(), []).n }));
  const pills = () => page.$$eval(LY + ' .bkp', x => { const o = {}; x.forEach(e => { const n = e.dataset.v; if (!(n in o)) o[n] = e.className.replace('bkp ', '') + (e.querySelector('small') ? ':' + e.querySelector('small').textContent : ''); }); return o; });

  // ① 아이콘
  const icons = await page.$$eval('#app .ph-head .acts button', x => x.map(e => e.dataset.act));
  eq('① 출석 탭 머리 — 출석 한꺼번에 · 사람 찾기 · 설정 차례', icons, ['bulk', 'search', 'layer']);
  await page.click('#app [data-act="bulk"]'); await wait();
  eq('① 겹 화면 제목 · 예배 다섯', [await page.$eval(LY + ' .ph-head h3', e => e.textContent), await page.$$eval(LY + ' .bksvc button', x => x.map(e => e.textContent))], ['출석 한꺼번에', ['주일 오전', '라이프라인', '금요', '수요', '날짜만']]);

  // ② 주일 오전
  // 1207-3 ⑥ 요일에 안 맞는 예배 알약은 막고 토스트 — 오늘 요일에 안 맞는 것 하나를 눌러 봄
  { const bad = await page.evaluate(() => BULK_KINDS.map(x => x[0]).find(k => !bulkDayOk(today(), k)));
    if (bad) { const k0 = await page.evaluate(() => topLayer().k); await page.click(LY + ' [data-act="bkkind"][data-v="' + bad + '"]'); await wait();
      eq('⑥ 요일에 안 맞는 예배 — 흐림 · 안 바뀜 · 토스트', [await page.$eval(LY + ' [data-act="bkkind"][data-v="' + bad + '"]', e => e.classList.contains('off')), await page.evaluate(() => topLayer().k), /에만 고를 수 있습니다/.test(await page.$eval('.toast', e => e.textContent))], [true, k0, true]); } }
  await page.evaluate(() => { const L = topLayer(); L.k = 'sun'; render(); }); await wait();   // 시험 자료는 오늘 날짜라, 요일과 상관없이 주일 오전으로
  let P = await pills();
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  eq('② 이미 출석 · 결석은 회색 + 작은 글', [P['다솜'], P['보람']], ['done:1부', 'done ab:결석']);
  eq('② 미리 눌린 분 — 온 날 / 주일 예배 날 · 단계', [P['가온'], P['나래']], ['pre f3:3/3', 'pre f1:1/3']);
  eq('② 안 누른 분(★ 하늘 · 라이프라인만 온 자람)', [P['하늘'], P['자람']], ['no', 'no']);
  const look = await page.evaluate(sel => { const g = n => getComputedStyle(document.querySelector(sel + ' .bkp[data-v="' + n + '"]')); return [g('나래').backgroundColor !== 'rgba(0, 0, 0, 0)', g('하늘').backgroundColor, g('나래').fontWeight, g('하늘').fontWeight]; }, LY);
  eq('② 가장 옅은 미리 눌린 분(나래)도 바탕 · 굵은 글자 — 안 누른 분(하늘)은 바탕 없음', look, [true, 'rgba(0, 0, 0, 0)', '600', '400']);
  eq('② 위 모음 — 온 날 많은 순 · 이미 적힌 분 빼고', await page.$$eval(LY + ' .bkgh.top + .bkgrid .bkp', x => x.map(e => e.dataset.v)), ['가온', '나래']);
  eq('② 숫자 · 저장 단추', [(await page.$eval(LY + ' .bkcnt span', e => e.textContent)).replace(/\/ \d+분/, ''), await page.$eval(LY + ' [data-act="bksave"]', e => e.textContent)], ['새로 2 · 이미 2 ', '2분 출석 저장내가 0 · 미리 2']);

  // ③ 누름
  await page.click(LY + ' .bkp[data-v="나래"]'); await wait(200);
  await page.click(LY + ' .bkp[data-v="하늘"]'); await wait(200);
  await page.$eval(LY + ' .bkp[data-v="보람"]', e => e.click()); await wait(200);   // 위 고정 칸 밑에 가려질 수 있어 알약을 바로 누른다
  const tDone = await toasts();
  P = await pills();
  eq('③ 나래 빠짐 · 하늘 내가 누름 · 결석 보람 그대로', [P['나래'], P['하늘'], P['보람']], ['no:1/3', 'me', 'done ab:결석']);
  eq('③ 결석은 빼지 않고 토스트', [tDone.some(t => t.includes('보람 님은') && t.includes('결석')), tab('출석').rows.some(r => r[0] === 'T6')], [true, true]);
  eq('③ 저장 단추 — 내가 · 미리 나눠', await page.$eval(LY + ' [data-act="bksave"]', e => e.textContent), '2분 출석 저장내가 1 · 미리 1');

  // ④ 위 모음 끄기 · 켜기
  await page.click(LY + ' [data-act="bktop"]'); await wait();
  eq('④ 끄면 위 모음 없음 · 이 기기에 저장', [await page.$$eval(LY + ' .bkgh.top', x => x.length), await page.evaluate(() => saved().bulkTop)], [0, false]);
  await page.click(LY + ' [data-act="bktop"]'); await wait();
  eq('④ 다시 켬', await page.$$eval(LY + ' .bkgh.top', x => x.length), 1);

  // ⑤ 문지르기 — 아라(no) 에서 0.3초 누른 뒤 자람 · 바다 쪽으로
  await page.evaluate(() => { const L = topLayer(); L.q = ''; }); 
  const box = async n => { const e = await page.$(LY + ' .bkp[data-v="' + n + '"]'); await e.scrollIntoViewIfNeeded(); return e.boundingBox(); };
  const a = await box('아라'), z = await box('자람');
  await page.mouse.move(a.x + 12, a.y + 12); await page.mouse.down(); await wait(420);
  const mid = await pills();
  await page.mouse.move(z.x + 12, z.y + 12, { steps: 10 }); await page.mouse.up(); await wait(300);
  P = await pills();
  eq('⑤ 누르고 있는 동안 첫 알약이 바뀜(다시 그리지 않고)', mid['아라'].startsWith('me'), true);
  eq('⑤ 쓸고 지나간 알약 모두 같은 상태 · 뗀 뒤 한 번 더 안 바뀜', [P['아라'], P['자람']], ['me', 'me']);

  // ⑥ 저장
  const n0 = tab('출석').rows.length;
  await page.click(LY + ' [data-act="bksave"]'); await wait(1500);
  const rows = tab('출석').rows, h = rows[0], add = rows.slice(n0);
  eq('⑥ 넷이 한 줄씩 — 이름 · 날짜 · 주일 오전만(구분 · 어떻게 · 결석 비움)', add.map(r => [r[h.indexOf('성도')], r[h.indexOf('날짜')], r[h.indexOf('예배 · 모임')], r[h.indexOf('구분')] || '', r[h.indexOf('언제 왔나')] || '', r[h.indexOf('결석')] || '']).sort(),
    ['가온', '아라', '자람', '하늘'].map(n => [n, T0, '주일 오전', '', '', '']));
  P = await pills();
  eq('⑥ 저장한 분은 회색 + 오전', ['가온', '아라', '하늘'].map(n => P[n]), ['done:오전', 'done:오전', 'done:오전']);
  eq('⑥ 토스트 + 되돌리기', (await toasts()).some(t => t.includes('4분 출석을 적었습니다') && t.includes('되돌리기')), true);
  // 다시 저장해도 두 줄이 안 생김 — 화면 아래로 시트에 같은 분을 끼운 뒤 그분을 누르고 저장
  await page.evaluate(() => { const L = topLayer(); L.st[nameKey('나래')] = 'me'; render(); });
  tab('출석').rows.push(row('X1', '나래', T0, '주일 3부'));
  await page.click(LY + ' [data-act="bksave"]'); await wait(1500);
  eq('⑥ 그사이 시트에 적힌 분은 쓰기 직전에 거름', [tab('출석').rows.filter(r => r[h.indexOf('성도')] === '나래' && r[h.indexOf('날짜')] === T0).length, (await toasts()).some(t => t.includes('모두 이미 적혀'))], [1, true]);
  tab('출석').rows.pop(); await page.evaluate(() => loadData(true)); await wait(800);

  // ⑦ 되돌리기 — 다시 넷을 적고 되돌림
  await page.evaluate(() => { const L = topLayer(); L.k = 'll'; L.st = {}; render(); }); await wait();
  for (const n of ['하늘', '아라']) { await page.click(LY + ' .bkp[data-v="' + n + '"]'); await wait(150); }
  const n1 = tab('출석').rows.length;
  await page.click(LY + ' [data-act="bksave"]'); await wait(1500);
  eq('⑦ 라이프라인 — 고른 셋(미리 자람 + 둘)', tab('출석').rows.slice(n1).map(r => r[h.indexOf('성도')] + '|' + r[h.indexOf('예배 · 모임')]).sort(), ['아라|라이프라인', '자람|라이프라인', '하늘|라이프라인']);
  await page.click('.toast .toast-act'); await wait(1500);
  eq('⑦ 되돌리기 — 방금 세 줄만 지움', [tab('출석').rows.length, (await toasts()).some(t => t.includes('되돌렸습니다'))], [n1, true]);

  // ⑦-b 출석 빼기
  await page.evaluate(() => { const L = topLayer(); L.k = 'sun'; L.st = {}; render(); Object.keys(L._c.pre).forEach(k => { if (!L._c.done[k]) L.st[k] = 'off'; }); render(); }); await wait();   // 미리 눌린 분은 꺼 두고 빼기만 본다
  const nB = tab('출석').rows.length, has = id => tab('출석').rows.some(r => r[0] === id), foot = () => page.$eval(LY + ' [data-act="bksave"]', e => e.textContent);
  await page.$eval(LY + ' .bkp[data-v="다솜"]', e => e.click()); await wait(300);
  eq('⑦-b (E4) 회색 누름 = 뺄 예정만 — 시트는 그대로 · 저장 단추 \'1분 빼기\'', [(await pills())['다솜'], has('T5'), await foot()], ['done del:뺄 예정', true, '1분 빼기']);
  await page.$eval(LY + ' .bkp[data-v="다솜"]', e => e.click()); await wait(300);
  eq('⑦-b 다시 누르면 취소', [(await pills())['다솜'], await page.$eval(LY + ' [data-act="bksave"]', e => e.disabled)], ['done:1부', true]);
  await page.$eval(LY + ' .bkp[data-v="다솜"]', e => e.click()); await wait(200);
  await page.click(LY + ' [data-act="bksave"]'); await wait(1500);
  P = await pills();
  eq('⑦-b 저장 — 이 화면 꼴은 묻지 않고 뺌 · 토스트 없음 · 미리 눌림으로 되살아나지 않음', [page.dlg.length, has('T5'), tab('출석').rows.length, (await toasts()).length, P['다솜'].split(':')[0], await page.$eval(LY + ' [data-act="bksave"]', e => e.disabled)], [0, false, nB - 1, 0, 'no', true]);
  tab('출석').rows.push(base[4]); await page.evaluate(() => { topLayer().st = {}; return loadData(true); }); await wait(800);
  eq('⑦-b (시험용으로 줄을 다시 넣음) 회색', [tab('출석').rows.length, (await pills())['다솜']], [nB, 'done:1부']);
  // × 로 버리면 아무것도 안 바뀜
  await page.$eval(LY + ' .bkp[data-v="다솜"]', e => e.click()); await wait(200);
  await page.evaluate(() => { const L = topLayer(); L.st = {}; L.dirty = false; render(); }); await wait(200);
  eq('⑦-b 버리면 시트 그대로', has('T5'), true);
  const det = row('D1', '나래', T0, '주일 2부'); det[H.indexOf('언제 왔나')] = '설교 중'; det[H.indexOf('메모')] = '뒷자리';
  tab('출석').rows.push(det); await page.evaluate(() => loadData(true)); await wait(800);
  await page.$eval(LY + ' .bkp[data-v="나래"]', e => e.click()); await wait(200);
  page.dlgOk = false; await page.click(LY + ' [data-act="bksave"]'); await wait(1200);
  eq('⑦-b 자세히 적은 줄 — 저장 때 묻고 · 아니오면 그대로(뺄 예정도 남음)', [page.dlg.length, (page.dlg[0] || '').includes('자세히 적은 기록'), has('D1'), (await pills())['나래']], [1, true, true, 'done del:뺄 예정']);
  page.dlgOk = true; await page.click(LY + ' [data-act="bksave"]'); await wait(1500);
  eq('⑦-b 예 — 그 줄만 지움 · 토스트 + 되돌리기', [has('D1'), tab('출석').rows.length, (await toasts()).some(t => t.includes('1분 출석을 뺐습니다') && t.includes('되돌리기'))], [false, nB, true]);
  await page.click('.toast .toast-act'); await wait(1500);
  eq('⑦-b 되돌리기 — 뺀 줄이 그대로 돌아옴', [has('D1'), tab('출석').rows.length], [true, nB + 1]);
  tab('출석').rows = tab('출석').rows.filter(r => r[0] !== 'D1'); await page.evaluate(() => loadData(true)); await wait(800);
  page.dlg = [];
  // 한도 오류는 쉬운 말로
  eq('⑦-b 구글 한도 오류 글', await page.evaluate(() => gErrText(new Error("Quota exceeded for quota metric 'Read requests'"))), '구글 시트가 잠시 바쁩니다\n1분쯤 뒤 다시 해 주세요');
  // E4 이름 색 — 채운 알약 안 색 이름은 종이 바탕
  await page.evaluate(() => { const b = document.querySelector('#layers > .layer:last-child .bkp.done'); b.innerHTML = '<span class="hue-ic" style="--hc:var(--mk-blue)">시험</span>'; });
  eq('⑦-b 채운 알약 안 색 이름 — 네모 바탕 없이(1206-E5)', await page.$eval(LY + ' .bkp.done .hue-ic', e => getComputedStyle(e).backgroundColor), 'rgba(0, 0, 0, 0)');
  eq('⑦-b 채운 알약 안 색 이름 — 알약 글자 쪽으로 밝힌 색', await page.$eval(LY + ' .bkp.done .hue-ic', e => { const t = document.createElement('i'); t.style.color = 'var(--mk-blue)'; e.parentNode.appendChild(t); const raw = getComputedStyle(t).color; t.remove(); return getComputedStyle(e).color !== raw; }), true);
  await page.evaluate(() => render()); await wait(200);
  // E3 출석 위로 — 이미 적힌 분(출석 · 결석)을 맨 위에 모음 · 이 기기에만
  eq('⑦-b 출석 위로 단추 차례 · 처음 꺼짐', [await page.$$eval(LY + ' .bkbt button', x => x.map(e => e.textContent)), await page.$$eval(LY + ' .bkgh.dn', x => x.length)], [['부산 제외', '출석 위로', '자주 온 분 위로'], 0]);
  await page.click(LY + ' [data-act="bkdtop"]'); await wait();
  eq('⑦-b 출석 위로 켬 — 맨 위 모음 · 저장', [await page.$$eval(LY + ' .bkgh.dn + .bkgrid .bkp', x => x.map(e => e.dataset.v).sort()), await page.$eval(LY + ' .bkgh', e => e.className), await page.evaluate(() => saved().bulkDoneTop)],
    [['가온', '다솜', '보람', '아라', '자람', '하늘'], 'bkgh dn', true]);
  await page.click(LY + ' [data-act="bkdtop"]'); await wait();
  eq('⑦-b 출석 위로 끔', await page.$$eval(LY + ' .bkgh.dn', x => x.length), 0);

  // ⑧ 날짜만
  await page.click(LY + ' [data-act="bkkind"][data-v="date"]'); await wait();
  P = await pills();
  eq('⑧ 날짜만 — 미리 눌러 두지 않음 · 그날 아무 예배는 회색', [Object.values(P).some(x => x.startsWith('pre')), P['가온'], P['보람']], [false, 'done:오전', 'done ab:결석']);
  await page.click(LY + ' .bkp[data-v="나래"]'); await wait(150);
  const n2 = tab('출석').rows.length;
  await page.click(LY + ' [data-act="bksave"]'); await wait(1500);
  eq('⑧ 예배 칸 비움', tab('출석').rows.slice(n2).map(r => [r[h.indexOf('성도')], r[h.indexOf('예배 · 모임')] || '']), [['나래', '']]);

  // ⑨ 설정 — 안 함
  await page.evaluate(() => { save({ bulkWin: 'off' }); const L = topLayer(); L.k = 'sun'; L.st = {}; L.d = ymdAdd(today(), -7); render(); }); await wait();
  eq('⑨ 미리 눌러 두기 안 함', Object.values(await pills()).some(x => x.startsWith('pre')), false);
  await page.evaluate(() => { save({ bulkWin: '' }); }); 

  // ⑩
  const after = await page.evaluate(() => ({ n: AT().length, sr: attSearchStats(AT(), '나래', today(), []).n }));
  eq('⑩ 출석 수 = 처음 + 주일 오전 넷 + 날짜만 하나', after.n, before.n + 5);
  eq('⑩ 오류 없음', page.errs, []);

  // ⑪ 1206-E6 없는 이름 추가 · 찾기 × · 부산 제외
  await page.evaluate(() => { const L = topLayer(); L.d = today(); L.k = 'sun'; L.st = {}; L.q = ''; L.dirty = false; render(); }); await wait();
  const sg = () => tab('성도').rows.filter(r => r[1] === '새싹');
  await page.fill(LY + ' [data-f="bkq"]', '새싹'); await wait(200);
  eq('⑪ 없는 이름 — 찾는 이름이 없습니다 + 추가 단추', [await page.$$eval(LY + ' .empty', x => x.map(e => e.textContent)), await page.$eval(LY + ' .bkadd', e => e.textContent)], [['찾는 이름이 없습니다'], '+ 새싹 추가']);
  eq('⑪ 찾기 칸 × 가 보임 · 누르면 지움', [await page.$$eval(LY + ' .bkx', x => x.length), (await page.click(LY + ' .bkx'), await wait(200), await page.$eval(LY + ' [data-f="bkq"]', e => e.value)), await page.$$eval(LY + ' .bkx', x => x.length)], [1, '', 0]);
  await page.fill(LY + ' [data-f="bkq"]', '가 온'); await wait(200);
  eq('⑪ 아는 이름(띄어쓰기 무시)에는 추가 단추 없음', await page.$$eval(LY + ' .bkadd', x => x.length), 0);
  await page.fill(LY + ' [data-f="bkq"]', '새싹'); await wait(200);
  const nA = tab('출석').rows.length, nP = tab('성도').rows.length;
  await page.click(LY + ' .bkadd'); await wait(200);
  eq('⑪ 추가 = 내가 누름으로 체크 · 저장 단추', [(await pills())['새싹'], await foot()], ['me', '1분 출석 저장']);
  eq('⑪ 저장 전에는 시트가 그대로', [tab('출석').rows.length, tab('성도').rows.length], [nA, nP]);
  await page.click(LY + ' [data-act="bksave"]'); await wait(1500);
  eq('⑪ 저장 — 출석 줄 하나(이름 · 날짜 · 주일 오전) + 성도 탭 줄 하나(성도ID P · 이름)', [tab('출석').rows.slice(nA).map(r => [r[h.indexOf('성도')], r[h.indexOf('날짜')], r[h.indexOf('예배 · 모임')]]), tab('성도').rows.length - nP, sg().length, /^P/.test((sg()[0] || [])[0] || '')], [[['새싹', T0, '주일 오전']], 1, 1, true]);
  eq('⑪ 토스트 — 성도 탭에도 더했음', (await toasts()).some(t => t.includes('새싹 님을 성도 탭에도 더했습니다') && t.includes('되돌리기')), true);
  await page.click('.toast .toast-act'); await wait(1500);
  eq('⑪ 되돌리기 — 출석 줄만 지우고 성도 줄은 남김 · 토스트로 알림', [tab('출석').rows.length, sg().length, (await toasts()).some(t => t.includes('새싹 님의 성도 탭 줄은 그대로 남습니다'))], [nA, 1, true]);
  await page.evaluate(() => { const L = topLayer(); L.add = ['새싹']; L.st = {}; L.st[nameKey('새싹')] = 'me'; L.dirty = true; render(); }); await wait(300);
  await page.click(LY + ' [data-act="bksave"]'); await wait(1500);
  eq('⑪ 다시 적어도 성도 줄은 하나 · 출석 줄은 다시 하나', [sg().length, tab('출석').rows.length - nA], [1, 1]);

  // ⑪-b 부산 제외 — 이 기기에만 · 구분에 부산이 든 분을 명단에서 빼고 저장에서도 뺌
  await page.evaluate(() => { save({ bulkWin: '' }); const L = topLayer(); L.add = []; L.q = ''; L.k = 'sun'; L.d = ymdAdd(today(), -7); L.st = {}; L.dirty = false; render(); }); await wait();
  const have = async n => (await pills())[n] !== undefined;
  eq('⑪-b 처음 — 부산 분도 보임 · 미리 눌림', [await have('가온'), await have('나래')], [true, true]);
  await page.click(LY + ' [data-act="bknb"]'); await wait(300);
  eq('⑪-b 켬 — 부산 분은 명단 · 저장에서 빠짐 · 저장됨(이 기기)', [await have('가온'), await have('나래'), await page.evaluate(() => topLayer()._c.picked.includes('가온')), await page.evaluate(() => saved().bulkNoBusan), await page.$eval(LY + ' [data-act="bknb"]', e => e.getAttribute('aria-pressed'))], [false, true, false, true, 'true']);
  await page.fill(LY + ' [data-f="bkq"]', '가온'); await wait(200);
  eq('⑪-b 켠 채 찾아도 안 나옴', await have('가온'), false);
  await page.click(LY + ' .bkx'); await page.click(LY + ' [data-act="bknb"]'); await wait(300);
  eq('⑪-b 끔 — 다시 보임', [await have('가온'), await page.evaluate(() => saved().bulkNoBusan)], [true, false]);
  eq('⑪ 오류 없음', page.errs, []);
  await b.close();
  console.log(`\n결과: 통과 ${pass} / 실패 ${fail}`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
