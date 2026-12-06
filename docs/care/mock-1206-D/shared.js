/* 시안용 공통 — 지어낸 이름 · 지어낸 출석 · 결석 기록. 계산은 앱의 attSearchStats · attInsightLines 와 같은 결(줄여 옮김). 저장 · 앱 코드와 무관. */
(function () {
  const TODAY = '2026-12-06', W = 12;
  const addDays = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const diff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const wkStart = d => addDays(d, -new Date(d + 'T00:00:00Z').getUTCDay());
  const WK0 = addDays(wkStart(TODAY), -7 * (W - 1)), WEEKS = Array.from({ length: W }, (_, i) => addDays(WK0, 7 * i));
  const md = d => { const p = d.split('-'); return (+p[1]) + '/' + (+p[2]); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const OFF = { '주일 1부': 0, '주일 2부': 0, '주일 3부': 0, '라이프라인': 0, '금요예배': -2, '수요예배': -4 };
  // 패턴 12글자(오래된 주 → 이번 주): . 없음 · x 주 예배 · X 주 예배 + 곁 예배 · a 결석(사유 적음) · A 결석(사유 안 적음)
  const P = [
    ['가온', '청년부', '주일 2부', '금요예배', 'xXxxXxxxXxxx', '찬양 중', {}],
    ['나래', '청년부', '주일 2부', '금요예배', 'xxxxxxxx.xXx', '예배 전', {}],
    ['다솜', '장년부', '주일 1부', '', 'xxxxxxxx....', '예배 전', {}],
    ['라온', '청년부', '주일 3부', '', 'xxxxxxxxxxaa', '찬양 중', { 10: '출장', 11: '출장' }],
    ['마루', '청년부', '라이프라인', '', 'x.x.x.x..x.x', '헌금부터', {}],
    ['바다', '새가족', '주일 2부', '', '........xxxx', '찬양 중', {}],
    ['사랑', '장년부', '주일 2부', '금요예배', 'xxxxxxxxxaxx', '예배 전', { 9: '감기' }],
    ['아름', '장년부', '주일 2부', '수요예배', 'XxxXxXxx.x.A', '찬양 중', {}],
    ['하늘', '장년부', '주일 1부', '', 'xxxxaxxxxxxx', '예배 전', { 4: '여행' }],
    ['보람', '청년부', '주일 3부', '', 'xxxxxxxa....', '헌금부터', { 7: '이사 준비' }],
    ['새봄', '장년부', '주일 1부', '', 'xxxxxxxxxxxx', '예배 전', {}],
    ['소담', '청년부', '주일 2부', '', 'xx.xx.xx.xx.', '찬양 중', {}],
    ['이든', '청년부', '주일 3부', '', 'xxxxxxxxaaax', '찬양 중', { 8: '시험', 9: '시험', 10: '시험' }],
    ['해든', '장년부', '주일 1부', '', 'xxxxxxxxxxax', '예배 전', { 10: '감기' }],
  ];
  const PEOPLE = [], ATT = [], ABS = [];
  P.forEach(([name, role, pri, sec, pat, from, whys]) => {
    PEOPLE.push({ name, role });
    if (pat[0] !== '.') ATT.push({ name, date: addDays(WK0, -21), svc: pri, from });   // 12주 앞 옛 기록 한 줄 — '새로 오심' 은 정말 처음 온 분(바다)만
    pat.split('').forEach((c, i) => {
      if (c === '.') return;
      const sun = WEEKS[i];
      if (c === 'a' || c === 'A') { ABS.push({ name, date: addDays(sun, OFF[pri]), svc: pri, why: c === 'a' ? (whys[i] || '') : '' }); return; }
      ATT.push({ name, date: addDays(sun, OFF[pri]), svc: pri, from });
      if (c === 'X' && sec) ATT.push({ name, date: addDays(sun, OFF[sec]), svc: sec, from });
    });
  });
  ATT.sort((a, b) => b.date.localeCompare(a.date)); ABS.sort((a, b) => b.date.localeCompare(a.date));
  const PAL = ['var(--ac)', 'var(--mk-blue)', 'var(--mk-yellow)', 'var(--mk-purple)', 'var(--mk-orange)', 'var(--mk-pink)', 'var(--mk-red)', 'var(--mk-green)'];
  const cc = {}; ATT.forEach(a => { cc[a.svc] = (cc[a.svc] || 0) + 1; });
  const C = {}; Object.keys(cc).sort((x, y) => cc[y] - cc[x]).forEach((s, i) => { C[s] = PAL[i] || 'var(--mk-gray)'; });
  const short = s => { const m = String(s).match(/^주일\s*(\d)부$/); return m ? m[1] + '부' : String(s).replace(/예배$/, ''); };
  const wi = d => Math.round(diff(WK0, wkStart(d)) / 7);
  const attOf = n => ATT.filter(a => a.name === n), absOf = n => ABS.filter(a => a.name === n);
  const FALL = { flat: '꾸준 →', up: '늘어남 ↑', down: '줄어듦 ↓', new: '새로 오심', none: '석 달 없음' };
  function stats(name) {
    const mine = attOf(name), win = mine.filter(a => a.date >= WK0), by = {}, cells = {};
    win.forEach(a => { by[a.svc] = (by[a.svc] || 0) + 1; (cells[a.svc] || (cells[a.svc] = Array(W).fill(0)))[wi(a.date)]++; });
    const svc = Object.keys(by).sort((x, y) => by[y] - by[x]).map(s => ({ svc: s, n: by[s] }));
    const week = WEEKS.map((w, i) => svc.filter(x => cells[x.svc][i]).map(x => x.svc));
    const abW = WEEKS.map((w, i) => absOf(name).some(a => wi(a.date) === i));
    const a = win.filter(x => wi(x.date) < W / 2).length, b = win.length - a;
    const firstD = mine.length ? mine[mine.length - 1].date : '', last = mine[0] || null;
    const trend = !win.length ? 'none' : firstD >= WK0 ? 'new' : (b - a >= 3 && b >= a * 1.5) ? 'up' : (a - b >= 3 && b <= a * .6) ? 'down' : 'flat';
    let streak = 0; for (let i = W - 1 - (week[W - 1].length ? 0 : 1); i >= 0 && week[i].length; i--) streak++;
    const fw = firstD ? Math.max(0, wi(firstD)) : W, missed = []; for (let i = fw; i < W - 1; i++) if (!week[i].length) missed.push(WEEKS[i]);
    return { name, n: win.length, last, firstD, svc, top: svc[0] ? svc[0].svc : '', week, abW, trend, a, b, streak, gap: last ? Math.floor(diff(last.date, TODAY) / 7) : null, missed, from: win[0] ? win[0].from : '', all: mine.length };
  }
  function lines(st) {   // 앱 attInsightLines 와 같은 문장
    const o = [];
    if (!st.last) return ['출석 기록이 없습니다.'];
    if (!st.n) o.push('석 달 동안 출석이 없습니다 — 마지막 ' + md(st.last.date));
    else if (st.gap >= 2) o.push(st.gap + '주째 안 보이십니다 — 마지막 ' + md(st.last.date));
    else if (st.missed.length === 1) o.push(md(st.missed[0]) + ' 주 한 번만 빠짐' + (st.streak >= 2 ? ' — 그 뒤 ' + st.streak + '주 내리 오심' : ''));
    else if (st.missed.length === 2) o.push(st.missed.map(md).join(' · ') + ' 주 빠짐');
    else if (!st.missed.length && st.streak >= 3) o.push(st.streak + '주 내리 오심');
    else if (st.missed.length >= 3) o.push(W + '주 중 ' + st.week.filter(w => w.length).length + '주 오심' + (st.streak >= 2 ? ' — 요즘 ' + st.streak + '주 내리' : ''));
    if (st.trend === 'new') o.push('처음 오신 날 ' + md(st.firstD));
    return o;
  }
  const rel = d => { const n = diff(d, TODAY); return n <= 0 ? '오늘' : n < 7 ? n + '일 전' : Math.floor(n / 7) + '주 전'; };
  const dots = st => '<span class="srdots" aria-hidden="true">' + st.week.map((w, i) => '<i' + (w.length ? ' style="background:' + C[w[0]] + '"' : st.abW[i] ? ' class="ab"' : '') + '></i>').join('') + '</span>';
  const pills = st => '<span class="srpills"><span><b>' + st.n + '번</b> 석 달</span>' + (st.top ? '<span>주로 <b>' + esc(short(st.top)) + '</b></span>' : '') + '<span class="tr-' + st.trend + '"><b>' + FALL[st.trend] + '</b></span>' + (st.from ? '<span>보통 <b>' + esc(st.from) + '</b></span>' : '') + '</span>';
  function bar(parts, total) {
    return '<div class="srbar">' + parts.map(p => '<div style="flex:' + p.n + ';background:' + p.bg + ';color:' + (p.fg || 'var(--paper)') + '">' + (p.n / total >= .07 ? p.n : '') + '</div>').join('') + '</div>' +
      '<div class="srleg">' + parts.map((p, i) => '<span><i style="background:' + p.bg + '"></i>' + esc(p.label) + (i < 2 ? ' ' + Math.round(p.n * 100 / total) + '%' : '') + '</span>').join('') + '</div>';
  }
  function monthCells(ym) {
    const f = ym + '-01', s = addDays(f, -new Date(f + 'T00:00:00Z').getUTCDay()), o = []; for (let i = 0; i < 42; i++) { const d = addDays(s, i); if (i >= 35 && d.slice(0, 7) !== ym) break; o.push(d); } return o;
  }
  function cal(name, ym, opt) {   // opt.pick = 날 눌러 보기(시안 B) · opt.sel = 고른 날
    opt = opt || {};
    const by = {}; attOf(name).forEach(a => { (by[a.date] || (by[a.date] = [])).push({ s: a.svc }); }); absOf(name).forEach(a => { (by[a.date] || (by[a.date] = [])).push({ s: a.svc, ab: 1 }); });
    const p = ym.split('-'), t = TODAY;
    return '<div class="srmon"><button class="ic" data-mon="-1" aria-label="지난 달">‹</button><b>' + p[0] + '년 ' + (+p[1]) + '월</b><button class="ic" data-mon="1" aria-label="다음 달">›</button></div>' +
      '<div class="srcal" data-ym="' + ym + '">' + ['일', '월', '화', '수', '목', '금', '토'].map(d => '<span class="dw">' + d + '</span>').join('') +
      monthCells(ym).map(d => { const on = by[d], out = d.slice(0, 7) !== ym, sel = opt.sel === d;
        const inner = (+d.slice(8)) + '<u>' + (on && !out ? on.slice(0, 3).map(x => '<i class="' + (x.ab ? 'ab' : '') + '" style="' + (x.ab ? '' : 'background:' + C[x.s]) + '"></i>').join('') : '') + '</u>';
        const cls = (out ? 'out' : on ? 'on' : '') + (d === t ? ' t' : '') + (sel ? ' sel' : '');
        return opt.pick && on && !out ? '<button class="' + cls + '" data-day="' + d + '" style="' + (sel ? 'background:var(--ac-soft);outline:1px solid var(--ac)' : '') + '">' + inner + '</button>' : '<span class="' + cls + '">' + inner + '</span>'; }).join('') + '</div>';
  }
  function rows(name, n, more) {   // 날짜별 출석 목록 — 앱 attRowHtml 의 줄 모양(날짜 · 예배 · 부가) + 결석 줄은 옅게
    const L = attOf(name).map(a => ({ d: a.date, s: a.svc, sub: a.from, ab: 0 })).concat(absOf(name).map(a => ({ d: a.date, s: a.svc, sub: a.why ? '사유 · ' + a.why : '사유 안 적음', ab: 1 }))).sort((x, y) => y.d.localeCompare(x.d));
    const sh = L.slice(0, n || 999);
    return '<div class="tl">' + sh.map(x => '<button style="' + (x.ab ? 'opacity:.62' : '') + '"><span class="d">' + md(x.d) + '</span><span><span class="t1"><i style="width:8px;height:8px;border-radius:' + (x.ab ? '50%;box-shadow:inset 0 0 0 1.5px var(--mk-red)' : '2px;background:' + C[x.s]) + ';display:inline-block"></i><b style="font-weight:500">' + esc(x.s || '출석') + '</b>' + (x.ab ? '<span class="chip-no">결석</span>' : '') + '</span><span class="t2">' + esc(x.sub || '') + '</span></span></button>').join('') + '</div>' + (more && L.length > sh.length ? '<p class="muted" style="margin:6px 0 0">' + (L.length - sh.length) + '건 더 있음</p>' : '');
  }
  function bigCard(name, o) {   // 앱 srCard 본문 그대로(머리 제외) — o.noCal 이면 달력 뺌
    o = o || {}; const st = stats(name), n = st.week.length;
    let h = '';
    if (st.n) {
      const hm = st.svc.slice(0, 6);
      h += '<div class="srsec">' + W + '주 · 예배별</div><div class="srhm" style="grid-template-columns:34px repeat(' + W + ',1fr)">' + hm.map(x => '<span>' + esc(short(x.svc)) + '</span>' + st.week.map((w, i) => '<i' + (w.includes(x.svc) ? ' style="background:' + C[x.svc] + '"' : '') + '></i>').join('')).join('') + '</div>' +
        '<div class="srhm-x"><span>' + md(WEEKS[0]) + '</span><span>이번 주</span></div>';
      h += '<div class="srst"><div><b>' + st.n + '번</b><span>석 달</span></div><div><b>' + esc(st.top) + '</b><span>주로 (' + st.svc[0].n + '번)</span></div><div><b class="tr-' + st.trend + '">' + FALL[st.trend] + '</b><span>앞 6주 ' + st.a + ' · 뒤 6주 ' + st.b + '</span></div><div><b>' + (st.from ? esc(st.from) : '—') + '</b><span>보통 이때</span></div></div>';
      h += '<div class="srsec">어느 예배에 · 석 달 ' + st.n + '번</div>' + bar(st.svc.map(x => ({ n: x.n, bg: C[x.svc], label: x.svc })), st.n);
    }
    if (!o.noCal) h += cal(name, o.ym || (st.last ? st.last.date : TODAY).slice(0, 7), o);
    h += '<div class="srins">' + lines(st).map(l => '<p>· ' + esc(l) + '</p>').join('') + '</div>';
    return h;
  }
  function cardHead(name, open) {
    const st = stats(name), p = PEOPLE.find(x => x.name === name);
    return '<div class="srl"><span class="srh"><span class="srn">' + esc(name) + '<small>' + esc(p.role) + '</small></span></span><span class="srsp"></span></div><span class="srs" style="display:block">' + (st.last ? '마지막 ' + md(st.last.date) + ' ' + esc(st.last.svc) + ' · ' + rel(st.last.date) : '출석 기록 없음') + '</span>';
  }
  function foldRow(name, open) {   // 앱 srRow — 접힌 한 줄 카드
    const st = stats(name), p = PEOPLE.find(x => x.name === name);
    return '<span class="srh" style="display:block"><span class="srn">' + esc(name) + '<small>' + esc(p.role) + '</small>' + (st.gap >= 2 && st.n ? '<span class="srgap">' + st.gap + '주째</span>' : '') + '</span><span class="srs">' + (st.last ? '마지막 ' + md(st.last.date) + ' ' + esc(st.last.svc) + ' · ' + rel(st.last.date) : '출석 기록 없음') + '</span></span>' + dots(st) + pills(st);
  }
  function setW() {   // 폰 · 아이패드 폭 바꾸기
    const b = document.querySelectorAll('.mk-top .w button');
    b.forEach(x => x.addEventListener('click', () => { b.forEach(y => y.setAttribute('aria-pressed', y === x)); document.querySelectorAll('.frame').forEach(f => f.classList.toggle('wide', x.dataset.w === 'pad')); }));
  }
  function slide(el, open) {   // 높이 스르륵
    const h = el.scrollHeight; el.style.overflow = 'hidden';
    if (open) { el.hidden = false; el.animate([{ height: 0, opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.22,.8,.24,1)' }); }
    else el.animate([{ height: h + 'px', opacity: 1 }, { height: 0, opacity: 0 }], { duration: 200, easing: 'ease-in' }).onfinish = () => { el.hidden = true; };
  }
  window.M = { TODAY, WEEKS, W, PEOPLE, ATT, ABS, C, md, esc, rel, short, addDays, diff, wkStart, wi, stats, lines, dots, pills, bar, cal, rows, bigCard, cardHead, foldRow, attOf, absOf, setW, slide, FALL };
})();
