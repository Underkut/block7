/* 1206-E 시안 — 지어낸 이름 · 지어낸 출석. 앱 코드 · 저장과 무관 */
(function () {
  const TODAY = '2026-12-06';
  const NAMES = '가온 가람 고운 구름 그루 기쁨 나래 나무 누리 늘봄 다솜 다온 단비 달래 도담 두리 라온 로운 마루 모아 미르 바다 보람 봄결 빛나 사랑 새봄 샛별 소담 솔비 슬기 시온 아라 아름 여름 예솔 온새 우리 윤슬 은솔 이든 이슬 자람 재이 조은 주아 지음 차오 초롱 하늘 한결 해든 해솔 햇살 하람'.split(' ');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const add = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const dow = s => new Date(s + 'T00:00:00Z').getUTCDay();
  const DOW = '일월화수목금토';
  const md = s => { const p = s.split('-'); return (+p[1]) + '/' + (+p[2]) + ' (' + DOW[dow(s)] + ')'; };
  const KIND = { sun: '주일 오전', ll: '라이프라인', fri: '금요', wed: '수요', date: '날짜만' };
  const SHORT = { '주일 1부': '1부', '주일 2부': '2부', '주일 3부': '3부', '주일 오전': '오전', '라이프라인': 'LL', '금요예배': '금요', '수요예배': '수요' };
  const kindOf = svc => /주일/.test(svc) ? 'sun' : /라이프/.test(svc) ? 'll' : /금요/.test(svc) ? 'fri' : /수요/.test(svc) ? 'wed' : '';
  // 기록 만들기 — 사람마다 예배별 오는 확률
  const REC = [], ABS = [];
  const P = NAMES.map((n, i) => { const r = rnd(); return { n, sun: r < .45 ? .9 : r < .7 ? .55 : r < .85 ? .2 : 0, part: ['주일 1부', '주일 2부', '주일 3부'][i % 3], ll: rnd() < .3 ? .6 : 0, fri: rnd() < .35 ? .5 : rnd() < .2 ? .15 : 0, wed: rnd() < .2 ? .6 : 0 }; });
  for (let w = 1; w <= 26; w++) {
    const sun = add(TODAY, -7 * w), fri = add(sun, 5), wed = add(sun, 3);
    P.forEach(p => {
      if (rnd() < p.sun) REC.push({ n: p.n, d: sun, svc: w <= 3 && rnd() < .3 ? '주일 오전' : p.part });
      if (rnd() < p.ll) REC.push({ n: p.n, d: sun, svc: '라이프라인' });
      if (fri < TODAY && rnd() < p.fri) REC.push({ n: p.n, d: fri, svc: '금요예배' });
      if (wed < TODAY && rnd() < p.wed) REC.push({ n: p.n, d: wed, svc: '수요예배' });
    });
  }
  ['가온', '다솜', '마루', '사랑', '아름', '이든', '하늘', '해든'].forEach((n, i) => REC.push({ n, d: TODAY, svc: ['주일 1부', '주일 2부', '주일 3부'][i % 3] }));
  ABS.push({ n: '보람', d: TODAY, svc: '주일 2부' });
  // 판단 — 실제 구현 때 care-core 한 곳에 둘 것들
  const hit = (svc, k) => k === 'date' ? true : kindOf(svc) === k;
  const doneOf = (d, k) => { const m = {}; REC.forEach(r => { if (r.d === d && hit(r.svc, k) && !m[r.n]) m[r.n] = SHORT[r.svc] || r.svc; }); ABS.forEach(r => { if (r.d === d && hit(r.svc, k) && !m[r.n]) m[r.n] = '결석'; }); return m; };
  let WEEKS = 12; const PERIODS = [12, 4, 8, 26];
  function preOf(d, k) {   // → { 이름: { n, of, f } } — 기간 안 같은 예배가 있었던 날 중 온 날
    if (k === 'date') return {};
    const from = add(d, -7 * WEEKS), days = new Set(), by = {};
    REC.forEach(r => { if (r.d < d && r.d >= from && hit(r.svc, k)) { days.add(r.d); (by[r.n] = by[r.n] || new Set()).add(r.d); } });
    const of = days.size, out = {};
    Object.keys(by).forEach(n => { const c = by[n].size, q = c / of; out[n] = { n: c, of, f: q > 2 / 3 ? 3 : q > 1 / 3 ? 2 : 1 }; });
    return out;
  }
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JMP = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ';
  const cho = n => { const c = n.charCodeAt(0) - 0xAC00; const x = CHO[Math.floor(c / 588)]; return ({ 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' })[x] || x; };
  const ALL = NAMES.slice().sort((a, b) => a.localeCompare(b, 'ko'));
  const X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const defKind = d => ({ 0: 'sun', 3: 'wed', 5: 'fri' })[dow(d)] || 'date';

  function Board(id, mode) {
    const fr = document.getElementById(id); fr.classList.add('bk', 'm' + mode);
    const S = { d: TODAY, k: 'sun', st: {}, q: '' };
    const on = (n, pre) => { const s = S.st[n]; return mode === 'B' ? s === 'me' : (s === 'me' || (pre[n] && s !== 'off')); };
    function tap(n, pre) {
      const s = S.st[n];
      if (mode === 'B' || !pre[n]) S.st[n] = s === 'me' ? undefined : 'me';
      else S.st[n] = s === 'off' ? 'me' : 'off';
    }
    function setOn(n, pre, v) { if (mode === 'B' || !pre[n]) S.st[n] = v ? 'me' : undefined; else S.st[n] = v ? 'me' : 'off'; }
    function pill(n, done, pre) {
      let c = 'pl2', sm = '';
      if (done[n]) { c += ' done' + (done[n] === '결석' ? ' ab' : ''); sm = done[n]; }
      else if (S.st[n] === 'me') { c += ' me'; if (pre[n]) sm = pre[n].n + '/' + pre[n].of; }
      else if (pre[n] && (mode === 'B' || S.st[n] !== 'off')) { c += ' pre f' + pre[n].f; sm = pre[n].n + '/' + pre[n].of; }
      else if (pre[n]) sm = pre[n].n + '/' + pre[n].of;
      return '<button class="' + c + '" data-n="' + n + '">' + n + (sm ? '<small>' + sm + '</small>' : '') + '</button>';
    }
    function render(keepScroll) {
      const done = doneOf(S.d, S.k), pre = preOf(S.d, S.k), q = S.q.replace(/\s+/g, '');
      const vis = ALL.filter(n => !q || n.includes(q));
      const picked = ALL.filter(n => !done[n] && on(n, pre)), me = picked.filter(n => S.st[n] === 'me').length;
      const nDone = Object.keys(done).length;
      const groups = (list) => { const g = {}; list.forEach(n => (g[cho(n)] = g[cho(n)] || []).push(n)); return g; };
      let body = '';
      if (mode === 'C' && !q) {
        const top = vis.filter(n => pre[n] && !done[n]).sort((a, b) => pre[b].n - pre[a].n || a.localeCompare(b, 'ko'));
        if (top.length) body += '<div class="gh">지난번 · 자주 온 순<small>' + top.length + '분</small></div><div class="grid">' + top.map(n => pill(n, done, pre)).join('') + '</div>';
        const rest = vis.filter(n => !top.includes(n)), g = groups(rest);
        body += '<div class="gh" style="margin-top:16px">그 밖의 분<small>' + rest.length + '분</small></div>';
        JMP.split('').forEach(c => { if (g[c]) body += '<div class="gh" data-g="' + c + '">' + c + '</div><div class="grid">' + g[c].map(n => pill(n, done, pre)).join('') + '</div>'; });
        var gs = groups(rest);
      } else {
        const g = groups(vis); var gs = g;
        JMP.split('').forEach(c => { if (g[c]) body += '<div class="gh" data-g="' + c + '">' + c + '</div><div class="grid">' + g[c].map(n => pill(n, done, pre)).join('') + '</div>'; });
        if (!vis.length) body = '<p class="demo" style="margin-top:20px;text-align:center">찾는 이름이 없습니다</p>';
      }
      const f3 = ALL.filter(n => pre[n] && pre[n].f === 3 && !done[n] && S.st[n] !== 'me').length, f2 = ALL.filter(n => pre[n] && pre[n].f >= 2 && !done[n] && S.st[n] !== 'me').length;
      const st = fr.querySelector('.body') ? fr.querySelector('.body').scrollTop : 0;
      fr.innerHTML = '<div class="bh"><span></span><b>출석 한꺼번에</b><button data-act="x">' + X + '</button></div>' +
        '<div class="top"><div class="dt"><button data-act="prev">‹</button><span>' + md(S.d) + '</span><button data-act="next"' + (S.d >= TODAY ? ' disabled style="opacity:.25"' : '') + '>›</button></div>' +
        '<div class="svcs">' + Object.keys(KIND).map(k => '<button data-k="' + k + '" aria-pressed="' + (S.k === k) + '">' + KIND[k] + '</button>').join('') + '</div>' +
        '<div class="cnt"><span>새로 <b>' + picked.length + '</b> · 이미 <b>' + nDone + '</b> / 전체 ' + ALL.length + '</span><button data-act="per">' + (S.k === 'date' ? '날짜만은 미리 안 누름' : '지난 ' + WEEKS + '주 반영') + '</button></div>' +
        '<div class="srch"><input placeholder="이름 찾기" value="' + S.q + '"></div>' +
        (mode === 'B' && S.k !== 'date' ? '<div class="bulkbtn"><button data-act="f3"' + (f3 ? '' : ' disabled') + '>자주 ' + f3 + '분 모두 확정</button><button data-act="f2"' + (f2 ? '' : ' disabled') + '>가끔까지 ' + f2 + '분</button></div>' : '') +
        '<div class="jump">' + JMP.split('').map(c => '<button data-j="' + c + '"' + (gs[c] ? '' : ' disabled') + '>' + c + '</button>').join('') + '</div></div>' +
        '<div class="body">' + body + '</div>' +
        '<div class="foot"><button data-act="save"' + (picked.length ? '' : ' disabled') + '>' + (picked.length ? picked.length + '분 출석 저장' : '이름을 눌러 체크') + (picked.length && mode !== 'B' ? '<small>내가 ' + me + ' · 미리 ' + (picked.length - me) + '</small>' : '') + '</button></div>';
      if (keepScroll) fr.querySelector('.body').scrollTop = st;
      const inp = fr.querySelector('.srch input');
      inp.addEventListener('input', () => { S.q = inp.value; render(); const i2 = fr.querySelector('.srch input'); i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); });
      wire(fr.querySelector('.body'), done, pre);
    }
    fr.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !fr.contains(b)) return;
      if (b.dataset.k) { S.k = b.dataset.k; S.st = {}; render(); return; }
      if (b.dataset.j) { const h = fr.querySelector('.body [data-g="' + b.dataset.j + '"]'); if (h) fr.querySelector('.body').scrollTo({ top: h.offsetTop - 8, behavior: 'smooth' }); return; }
      const a = b.dataset.act; if (!a) return;
      if (a === 'prev' || a === 'next') { S.d = add(S.d, a === 'prev' ? -1 : 1); if (S.d > TODAY) S.d = TODAY; S.k = defKind(S.d); S.st = {}; render(); }
      else if (a === 'per') { if (S.k === 'date') return; WEEKS = PERIODS[(PERIODS.indexOf(WEEKS) + 1) % PERIODS.length]; S.st = {}; BOARDS.forEach(x => x.render()); toast('지난 ' + WEEKS + '주로 바꿨습니다\n(실제로는 설정창에서)'); }
      else if (a === 'f3' || a === 'f2') { const pre = preOf(S.d, S.k), done = doneOf(S.d, S.k); Object.keys(pre).forEach(n => { if (!done[n] && pre[n].f >= (a === 'f3' ? 3 : 2)) S.st[n] = 'me'; }); render(true); }
      else if (a === 'x') toast('× = 닫기\n(제목줄 끌어내리기 · 왼쪽 가장자리 밀기도)');
      else if (a === 'save') {
        const done = doneOf(S.d, S.k), pre = preOf(S.d, S.k), list = ALL.filter(n => !done[n] && on(n, pre)), svc = S.k === 'date' ? '' : S.k === 'sun' ? '주일 오전' : KIND[S.k] === '금요' ? '금요예배' : KIND[S.k] === '수요' ? '수요예배' : '라이프라인';
        const rows = list.map(n => ({ n, d: S.d, svc: svc || '(날짜만)' })); rows.forEach(r => REC.push(r)); S.st = {}; render(true);
        toast(KIND[S.k] + ' ' + md(S.d) + '\n' + rows.length + '분 출석을 적었습니다', () => { rows.forEach(r => REC.splice(REC.indexOf(r), 1)); render(true); toast('방금 적은 ' + rows.length + '줄을 지웠습니다'); });
      }
    });
    // 누름 · 문지르기 — 0.3초 누른 채 쓸면 지나간 알약이 첫 알약과 같은 상태로
    function wire(body, done, pre) {
      let t = null, brush = null, sx = 0, sy = 0, start = null;
      const pillAt = (x, y) => { const el = document.elementFromPoint(x, y); const b = el && el.closest && el.closest('.pl2'); return b && body.contains(b) ? b : null; };
      body.addEventListener('contextmenu', e => e.preventDefault());
      body.addEventListener('pointerdown', e => {
        const b = e.target.closest('.pl2'); if (!b) return; start = b; sx = e.clientX; sy = e.clientY;
        t = setTimeout(() => { t = null; const n = b.dataset.n; if (done[n]) return; tap(n, pre); brush = { v: on(n, pre), seen: new Set([n]) }; paint(); if (navigator.vibrate) navigator.vibrate(10); }, 300);
      });
      body.addEventListener('pointermove', e => {
        if (t && (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8)) { clearTimeout(t); t = null; start = null; }
        if (!brush) return;
        const b = pillAt(e.clientX, e.clientY); if (!b) return; const n = b.dataset.n;
        if (brush.seen.has(n) || done[n]) return; brush.seen.add(n); setOn(n, pre, brush.v); paint();
      });
      body.addEventListener('touchmove', e => { if (brush) e.preventDefault(); }, { passive: false });
      const end = () => {
        if (t) { clearTimeout(t); t = null; if (start) { const n = start.dataset.n; if (done[n]) toast(n + ' 님은 이미 ' + (done[n] === '결석' ? '결석으로 적혀' : '출석으로 적혀') + ' 있습니다'); else { tap(n, pre); render(true); } } }
        if (brush) { brush = null; render(true); }
        start = null;
      };
      body.addEventListener('pointerup', end); body.addEventListener('pointercancel', () => { if (t) clearTimeout(t); t = null; start = null; if (brush) { brush = null; render(true); } });
      function paint() {   // 문지르는 동안은 그 자리 글자만 바꾼다(다시 그리면 손가락 아래 요소가 바뀜)
        body.querySelectorAll('.pl2').forEach(b => { const n = b.dataset.n; if (done[n]) return; const tmp = document.createElement('div'); tmp.innerHTML = pill(n, done, pre); const nb = tmp.firstChild; b.className = nb.className + (brush && brush.seen.has(n) ? ' brush' : ''); b.innerHTML = nb.innerHTML; });
      }
    }
    render();
    return { render: () => render(true) };
  }
  let tt = null;
  function toast(msg, undo) {
    const el = document.getElementById('toast'); el.hidden = false; el.textContent = msg;
    if (undo) { const b = document.createElement('button'); b.textContent = '되돌리기'; b.onclick = e => { e.stopPropagation(); el.hidden = true; undo(); }; el.appendChild(b); }
    clearTimeout(tt); tt = setTimeout(() => { el.hidden = true; }, undo ? 6000 : Math.min(9000, Math.max(3000, msg.length * 200)));
  }
  document.addEventListener('pointerdown', e => { const el = document.getElementById('toast'); if (!el.hidden && !el.contains(e.target)) el.hidden = true; });
  const BOARDS = [Board('fA', 'A'), Board('fB', 'B'), Board('fC', 'C')];
  const wb = document.querySelectorAll('.mk-top .w button');
  wb.forEach(x => x.addEventListener('click', () => { wb.forEach(y => y.setAttribute('aria-pressed', y === x)); document.querySelectorAll('.frame').forEach(f => f.classList.toggle('wide', x.dataset.w === 'pad')); }));
})();
