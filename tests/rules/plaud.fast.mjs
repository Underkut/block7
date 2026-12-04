// (1204 B0 · B5) 시간 빨리 감기 — 도우미 프로세스에 `node --import` 로 먼저 싣는다(plaud.cost.mjs 가 씀).
// PLAUD_TIMEX 배로: Date.now · new Date() · setTimeout · setInterval. 도우미 코드는 그대로(옛 판 · 새 판을 같은 자리에서 잰다)
const F = +process.env.PLAUD_TIMEX || 1;
if (F !== 1) {
  const RD = Date, realNow = RD.now.bind(RD), t0 = realNow(), fake = () => Math.round(t0 + (realNow() - t0) * F);
  globalThis.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(fake()); } static now() { return fake(); } };
  const st = globalThis.setTimeout, si = globalThis.setInterval;
  globalThis.setTimeout = (f, ms, ...a) => st(f, (+ms || 0) / F, ...a);
  globalThis.setInterval = (f, ms, ...a) => si(f, (+ms || 0) / F, ...a);
}
