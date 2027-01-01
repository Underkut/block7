// 전체화면 핀치 — 글이 흐르는 확대·축소 (v27-0101-1, HB '더 부드럽게 넣기')
//
// 벌리는 동안은 낱말 조각(겉층 .vff)이 손가락을 따라 이어서 커지고, 놓을 때 한 번만 진짜 본문을 앉힌다.
// ⚠️ 반드시 지켜야 하는 것:
//   ① 줄이 바뀌는 순간에도 보이는 자리는 이어진다 (한 프레임에 튀지 않는다)
//   ② 벌리는 도중에는 저장하지 않는다 — set 은 손을 놓을 때 flow.end 안에서만
//   ③ 손가락은 동시에 떨어지지 않는다 → 하나만 떨어져도 크기를 놓고, 나머지 손짓은 계속 막는다
//   ④ 못 맡는 화면(begin 이 false)은 예전 단계 방식으로 한다. 말씀카드는 flow 를 넘기지 않아 예전 그대로다
const { SRC, slice, makeScorer } = require('./_load');
const sc = makeScorer();
let NOW = 1000;
global.window = { matchMedia: () => ({ matches: false }) }; global.matchMedia = window.matchMedia;
Date.now = () => NOW;
let _vfPropAlign = 'al-l';
eval(
  slice('const _VF_MINW=4;', 'const HI_SPLIT=') +
  slice('const _PT_LINE_MAX=30;', '// ── 정한 줄을 **폭을 아는 자리에서**') +
  slice('// 배율 tScale 일 때', '// 명제 본문 — 브라우저가') +
  slice('// ══════ 핀치(두 손가락)로 글자 크기 옮기기', 'function _syncVfTextScaleUI(') +
  ';Object.assign(globalThis,{VF_FLOW,_vffPlace,_vffShift,_vffLook,_vffBreaks,_vffTitle,_vffSpring,_vffSoft,_vffAll,_vffLhSet,_vffLh,_attachTextPinch,_tsPinchBusy,_vfPickVerse,_vfWrapFit});'
);

// ── 겉층의 바탕을 손으로 만든다 (글자 폭 = 글자 수 × 0.9) ──
const fake = () => ({ cloneNode: fake, remove() {}, style: {} });
const make = (text, o = {}) => {
  const it = (t, b) => ({ t, em: t.length * .9, x: 0, y: 0, cx: 0, cy: 0, rx: 0, ry: 0, vx: 0, vy: 0, R: 0, op: 1, dl: 0, w: 14, ln: 0, b, e: fake() });
  const S = { prop: !!o.title, raw: text, title: o.title || '', G: { l: 27, t: 187, w: 336, h: 406, p: 27, oy: 0 }, b: text.split(' ').map(t => it(t, 1)), t: o.title ? o.title.split(' ').map(t => it(t, 0)) : [],
    ref: it('', 0), sp: .3, tsp: .3, fk: 1, tb: 1, mb: o.title ? 35 : 0, refH: 35, al: 'al-l', gh: [], hb: { appendChild() {} }, min: 15, max: 30, d: 30, tf: 1, at: 30, br: [0], tbr: [], lh: [[30, o.title ? 1.62 : 1.85]] };
  if (!o.title) _vffLhSet(S, [[15, 2.516], [30, 1.85]]);
  S.br = _vffBreaks(S, S.d); const q = _vffTitle(S, S.d, S.br.length); S.tbr = q.br; S.tf = S.tfTo = q.f; S.mid = S.prop && (S.br.length < 2 || S.cut); _vffPlace(S); return S;
};
const VERSE = '아무 것도 염려하지 말고 오직 모든 일에 기도와 간구로, 너희 구할 것을 감사함으로 하나님께 아뢰라';
const PROP = '씨앗은 땅속에서 보이지 않는 시간을 지나야 싹을 낸다. 아무 일도 일어나지 않는 것처럼 보이는 날에도 뿌리는 조금씩 깊어지고 있다.';

console.log('시나리오 1 — 줄이 바뀌어도 보이는 자리는 이어진다');
[['말씀', make(VERSE)], ['명제', make(PROP, { title: '기다림은 낭비가 아니라 준비다' })]].forEach(([nm, S]) => {
  const see = () => _vffAll(S).map(o => [o.x + o.rx, o.y + o.ry, o.op]);
  let worst = 0, changes = 0;
  for (const d of [29, 26, 22, 18, 15.5, 19, 24, 28, 30]) {
    S.d = d; _vffPlace(S);
    const a = see(), was = S.br.join(); _vffLook(S, d, 1); const b = see();
    if (S.br.join() !== was) changes++;
    b.forEach((q, i) => { if (q[2] > .5) worst = Math.max(worst, Math.hypot(q[0] - a[i][0], q[1] - a[i][1])); });   // 막 떠오르는 낱말(op 0)은 보이지 않는다
    _vffAll(S).forEach(o => { o.rx = o.ry = 0; o.op = 1; });
  }
  sc.eq(nm + ': 줄이 실제로 바뀌었다', changes >= 2, true);
  sc.eq(nm + ': 바뀌는 순간 0.1px 도 안 움직인다', worst < .1, true);
  sc.eq(nm + ': 줄은 앱의 규칙 그대로', S.prop || S.br.length === _vfWrapFit(VERSE.split(' '), { measureText: t => ({ width: t.split(' ').reduce((m, x) => m + x.length * .9, 0) * S.d + (t.split(' ').length - 1) * .3 * S.d }) }, S.G.w).length, true);
});

console.log('\n시나리오 2 — 따라가고 멈추는 셈');
{
  const o = { x: 100, v: 0 }, p = { x: 100, v: 0 };
  for (let i = 0; i < 60; i++) _vffSpring(o, 'x', 'v', 0, 13, 1 / 60);
  for (let i = 0; i < 30; i++) _vffSpring(p, 'x', 'v', 0, 13, 1 / 30);
  sc.eq('1초면 제자리', Math.abs(o.x) < .1, true);
  sc.eq('화면 속도가 달라도 같은 자리', Math.abs(o.x - p.x) < 1e-6, true);
  sc.eq('지나쳐서 되튕기지 않는다', o.x >= 0, true);
  const S = make(VERSE), e = d => Math.exp(_vffSoft(S, Math.log(d)));
  sc.eq('범위 안은 손가락 그대로', Math.abs(e(22) - 22) < 1e-6, true);
  sc.eq('끝에서는 조금만 늘어난다', e(90) > 30.5 && e(90) < 30 * 1.15, true);
  sc.eq('작은 끝도', e(3) < 14.9 && e(3) > 15 / 1.15, true);
  sc.eq('줄 간격은 잰 값 사이를 잇는다', [_vffLh(S, 30), _vffLh(S, 15), +_vffLh(S, 22.5).toFixed(3)], [1.85, 2.516, 2.183]);
}

console.log('\n시나리오 3 — 손가락');
{
  const el = () => { const h = {}; return { addEventListener: (n, f) => { (h[n] = h[n] || []).push(f); }, fire: (n, e) => (h[n] || []).forEach(f => f(Object.assign({ preventDefault() {} }, e))) }; };
  const two = (d, n = 2) => Array.from({ length: n }, (_, i) => ({ clientX: i === 1 ? d : i * 7, clientY: 0 }));
  const rig = ok => { const e = el(), log = [], sets = []; let v = 1; _attachTextPinch(e, { get: () => v, steps: () => [.5, .6, .8, 1], set: x => { sets.push(x); v = x; }, onStart: () => log.push('start'), flow: ok === undefined ? undefined : { begin: () => { log.push('begin'); return ok; }, to: k => log.push(+k.toFixed(2)), end: () => log.push('end') } }); return { e, log, sets }; };
  let r = rig(true); r.e.fire('touchstart', { touches: two(200) }); r.e.fire('touchmove', { touches: two(201) });
  sc.eq('손 떨림 3px 은 시작이 아니다', r.log, ['start']);
  r.e.fire('touchmove', { touches: two(190) }); r.e.fire('touchmove', { touches: two(95) });
  sc.eq('시작한 자리부터 잰다', r.log, ['start', 'begin', 1, .5]);
  sc.eq('벌리는 도중 저장하지 않는다', r.sets, []);
  r.e.fire('touchend', { touches: two(0, 1) });
  sc.eq('한 손가락만 떨어져도 크기를 놓는다', r.log.slice(-1), ['end']);
  sc.eq('남은 손가락은 아직 막는다', _tsPinchBusy(), true);
  r.e.fire('touchend', { touches: [] }); NOW += 100; sc.eq('다 뗀 직후도 막는다', _tsPinchBusy(), true); NOW += 500; sc.eq('잠시 뒤 풀린다', _tsPinchBusy(), false);
  sc.eq('끝은 한 번만', r.log.filter(x => x === 'end').length, 1);
  r = rig(false); r.e.fire('touchstart', { touches: two(200) }); r.e.fire('touchmove', { touches: two(120) }); r.e.fire('touchend', { touches: [] });
  sc.eq('못 맡으면 예전 단계로', [r.sets, r.log.includes('end')], [[.6], false]); NOW += 1000;
  r = rig(); r.e.fire('touchstart', { touches: two(200) }); r.e.fire('touchmove', { touches: two(120) }); r.e.fire('touchend', { touches: [] });
  sc.eq('말씀카드(flow 없음)는 예전 그대로', r.sets, [.6]); NOW += 1000;
}

console.log('\n시나리오 4 — 붙인 자리');
{
  sc.eq('전체화면이 flow 를 넘긴다', SRC.includes('flow:{begin:_vffBegin,to:_vffTo,end:_vffEnd},'), true);
  sc.eq('본문을 앉히는 길은 겉층부터 걷는다', /function _vfLayoutText\(\)\{\n  if\(typeof _vffStop==='function'\)_vffStop\(\);/.test(SRC), true);
  sc.eq('닫을 때도', /function closeVerseFull\(\)\{\n  if\(typeof _vffStop==='function'\)_vffStop\(\);/.test(SRC), true);
  sc.eq('본문은 display 로 감추지 않는다 (놓을 때 재야 한다)', SRC.includes('#verseFullInner.vff-on>#vfText,#verseFullInner.vff-on>#vfPTitle{visibility:hidden;}'), true);
  sc.eq('크기 고르기는 한 벌', (SRC.match(/_VF_LH\*\(1\+\(1-/g) || []).length, 1);
  const ctx = { font: '', measureText(t) { return { width: t.length * parseFloat(this.font.split(' ')[1]) * .8 }; } };
  const w = VERSE.split(' '), a = _vfPickVerse(w, ctx, '300', 'x', 336, 400, .7), memo = {}; _vfPickVerse(w, ctx, '300', 'x', 336, 400, 1, memo);
  sc.eq('적어 둔 줄을 써도 같은 답', _vfPickVerse(w, ctx, '300', 'x', 336, 400, .7, memo), a);
}
sc.done();
