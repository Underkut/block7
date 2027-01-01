// 브라우저 없이 돌리는 시험대(jsdom 이 있는 폴더를 RT 로): jsdom + 어림 배치. 글꼴이나 실제 모양은 보지 못하고, 자리 셈과 끌기 · 자료만 본다
import {createRequire} from 'node:module'; import fs from 'node:fs'; import {fileURLToPath} from 'node:url'; import path from 'node:path';
const dir = path.dirname(fileURLToPath(import.meta.url)), ROOT = process.env.B7 || path.join(dir, '../../..'), {JSDOM, VirtualConsole} = createRequire((process.env.RT || ROOT) + '/x.js')('jsdom');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let PG = ''; const page = () => { if (PG) return PG; let s = rd('meet/index.html'); const i = s.indexOf('<script id="note-core">'); PG = s.slice(0, i) + '<script>' + fs.readFileSync(dir + '/seed.js', 'utf8') + '</script><script>' + rd('tests/fixtures/meet_mon.js') + ';window.__MON = MEET_MON();Object.assign(__MEET_TEST, {mon:__MON.ask, now2:"2027-01-01 11:40"});</script>' + s.slice(i); return PG; };
export function open({w = 1440, h = 900, touch = false, motion = false, html = '', hook = null} = {}) {
  const errs = [], vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) errs.push(e.message + '\n' + (e.detail && e.detail.stack || '')); }); vc.on('error', (...a) => errs.push(a.join(' ')));
  let raf = [], now = 0;
  const dom = new JSDOM(html || page(), {runScripts:'dangerously', pretendToBeVisual:false, url:'https://example.com/', virtualConsole:vc, beforeParse(W) { if (hook) hook(W);
    W.innerWidth = w; W.innerHeight = h; W.matchMedia = q => ({matches:touch && /hover: none/.test(q), addEventListener() {}, addListener() {}}); W.requestAnimationFrame = f => { raf.push(f); return raf.length; }; W.cancelAnimationFrame = () => { };
    W.ResizeObserver = class { observe() {} disconnect() {} }; W.performance.now = () => now; W.scrollTo = () => {}; W.CSS = {supports:() => false};
    if (motion) W.Element.prototype.animate = function () { const a = {cancel() {}, finished:Promise.resolve()}; setTimeout(() => a.onfinish && a.onfinish(), 0); return a; };
    W.DOMMatrix = class { constructor() { this.a = 1; this.b = 0; this.m41 = 0; } };
    const P = W.Element.prototype, cl = (e, c) => e.classList && e.classList.contains(c), px = v => parseFloat(v) || 0;
    const sc = new WeakMap(); Object.defineProperty(P, 'scrollTop', {get() { return sc.get(this) || 0; }, set(v) { sc.set(this, Math.max(0, Math.min(v, Math.max(0, this.scrollHeight - this.clientHeight)))); }, configurable:true});
    const cv = (s, k, d) => { const v = s.style.getPropertyValue(k); return v ? px(v) : d; };
    const side = () => { const s = W.document.getElementById('shell'), l = s && s.className || ''; return / full/.test(l) ? [0, 0] : /three/.test(l) ? [cv(s, '--c1', 288), cv(s, '--c2', 264)] : /two/.test(l) ? [cv(s, '--c1', Math.max(232, Math.min(288, W0() * .31))), 0] : [0, 0]; }, W0 = () => { const a = W.document.getElementById('app'); return px(a && a.style.width) || w; }, X0 = () => (w - W0()) / 2;
    const paneR = () => { const [a, b] = side(); return {l:X0() + a, r:X0() + W0() - b, t:52, b:h}; };
    const PAD = {pgb:[18, 18, 26, 26], main:[76, 100, 20, 20]};
    const row = e => ['tabr', 'cft', 'qk', 'lrow', 'crow', 'seg', 'tab', 'menu', 'dtray'].some(c => cl(e, c)) || /^(BUTTON|NAV|INPUT|SVG|I|EM|SPAN)$/i.test(e.tagName);
    const abs = e => cl(e, 'cto') || cl(e, 'cft') && e.closest('#bd') || cl(e, 'gph') || cl(e, 'rz') || cl(e, 'gho') || cl(e, 'selb') || cl(e, 'bk') || e.style.display === 'none' || (canvas(e.parentElement) && cl(e, 'fld')), canvas = b => b && b.id === 'bd' && (cl(b, 'grid') || cl(b, 'free'));
    const gap = e => cl(e, 'cards') ? 34 : cl(e, 'subs') ? 18 : 0;
    function H(e) {   // 높이
      if (e.style && e.style.display === 'none') return 0; if (cl(e, 'slot')) return px(e.style.height);
      if (canvas(e)) return px(e.style.height); if (canvas(e.parentElement) && cl(e, 'fld')) return px(e.style.height); if (e.id === 'main') return h - 52;
      if (cl(e, 'ln')) return 26; if (cl(e, 'gap')) return 10; if (cl(e, 'tabr')) return 40; if (cl(e, 'mx') || e.tagName === 'TEXTAREA') return 26; if (row(e)) return e.tagName === 'SPAN' || e.tagName === 'EM' ? 20 : 36;
      if (cl(e, 'pgb') && canvas(e.parentElement.parentElement)) return Math.max(0, H(e.parentElement) - 44); if (cl(e, 'pgb') && W.document.getElementById('main').classList.contains('sorting')) return 58;
      return content(e);
    }
    const content = e => { const k = [...e.children].filter(c => !abs(c)), pd = cl(e, 'pgb') ? 36 : 0, mt = c => cl(c, 'subs') ? 16 : cl(c, 'fld') || cl(c, 'pg') ? 34 : 0; return k.reduce((a, c) => a + H(c) + mt(c), 0) + Math.max(0, k.length - 1) * gap(e) + pd; };
    function R(e) {   // 화면 위 자리
      if (e.id === 'app') return {l:X0(), t:52, w:W0(), h:h - 52}; if (e === W.document.body || e === W.document.documentElement) return {l:0, t:0, w, h}; const p = paneR(); if (cl(e, 'zl')) return R(e.firstElementChild);
      if (e.id === 'side') return {l:X0(), t:52, w:p.l - X0(), h:h - 52}; if (e.id === 'rail') return {l:p.r, t:52, w:X0() + W0() - p.r, h:h - 52}; if (e.id === 'pane') return {l:p.l, t:p.t, w:p.r - p.l, h:p.b - p.t}; if (e.id === 'main') return {l:p.l, t:p.t, w:p.r - p.l, h:p.b - p.t}; if (e.id === 'bar') return {l:p.l, t:p.t, w:p.r - p.l, h:56};
      if (cl(e, 'zn')) { if (e.closest('.zl')) { const q = e.closest('.zns').style, v = k => px(q.getPropertyValue(k)); return {l:p.l, t:p.t + v('--zt'), w:v('--zw'), h:v('--zh')}; } const q = e.closest('.zns').style, v = k => px(q.getPropertyValue(k)), i = [...e.parentElement.children].indexOf(e); return {l:p.r - v('--zw'), t:p.t + v('--zt') + i * (v('--zh') + 12), w:v('--zw'), h:v('--zh')}; }
      if (cl(e, 'dtray')) return {l:p.l + 20, t:p.b - 70, w:p.r - p.l - 40, h:50}; if (e.parentElement && cl(e.parentElement, 'dtray')) { const r = R(e.parentElement), i = [...e.parentElement.children].indexOf(e), n = e.parentElement.children.length, u = r.w / n; return {l:r.l + i * u, t:r.t + 6, w:u - 6, h:38}; }
      if (cl(e, 'dchip')) { const m = /translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(e.style.transform) || [0, 0, 0]; return {l:X0() + +m[1], t:52 + +m[2], w:px(e.style.width), h:36}; }
      const q = e.parentElement; if (!q) return {l:0, t:0, w:0, h:0}; const a = R(q);
      if (canvas(q) && cl(e, 'fld')) { const m = /translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(e.style.transform) || [0, 0, 0]; return {l:a.l + +m[1], t:a.t + +m[2], w:px(e.style.width), h:px(e.style.height)}; }
      if (cl(e, 'rz')) return {l:a.l, t:a.t, w:a.w, h:a.h}; const inMain = q.id === 'main', pg = cl(q, 'pgb'), sub = cl(q, 'subs'); let y = a.t - q.scrollTop + (inMain ? 76 : pg ? 18 : 0); const x = a.l + (inMain ? 20 : pg ? 20 : sub ? 18 : 0), W1 = a.w - (inMain ? 40 : pg ? 38 : sub ? 18 : 0);
      if (row(q)) { const i = [...q.children].indexOf(e); return {l:a.l + 8 + i * 60, t:a.t, w:56, h:H(e)}; }
      const mt = c => cl(c, 'subs') ? 16 : cl(c, 'fld') || cl(c, 'pg') ? 34 : 0; for (const c of q.children) { if (c === e) break; if (!abs(c)) y += H(c) + mt(c) + gap(q); } y += mt(e); const tf = /translate(?:3d|Y)?\(([-\d.]+)px(?:,([-\d.]+)px)?/.exec(e.style.transform || ''); return {l:x + (tf && tf[2] !== undefined ? +tf[1] : 0), t:y + (tf && tf[2] !== undefined ? +tf[2] : 0), w:W1, h:H(e)};
    }
    const at = e => { if (!e.isConnected) return {l:0, t:0, w:0, h:0}; return R(e); };
    P.getBoundingClientRect = function () { const r = at(this); return {left:r.l, top:r.t, width:r.w, height:r.h, right:r.l + r.w, bottom:r.t + r.h, x:r.l, y:r.t}; }; P.scrollIntoView = function () { this.__seen = 1; };
    const def = (n, f) => Object.defineProperty(W.HTMLElement.prototype, n, {get:f, configurable:true}); def('offsetWidth', function () { return at(this).w; }); def('offsetHeight', function () { return at(this).h; }); Object.defineProperty(P, 'clientWidth', {get() { const r = at(this); return this.id === 'main' ? r.w : r.w; }, configurable:true}); Object.defineProperty(P, 'clientHeight', {get() { return at(this).h; }, configurable:true}); Object.defineProperty(P, 'scrollHeight', {get() { return this.tagName === 'TEXTAREA' ? 26 : this.id === 'main' ? content(this) + 176 : cl(this, 'pgb') ? content(this) : at(this).h; }, configurable:true});
    def('offsetParent', function () { return this.isConnected ? this.parentElement : null; }); def('offsetTop', function () { const e = this, B = W.document.getElementById('bd'); if (B && B.contains(e) && cl(e, 'fld')) { const t = e.style.transform; e.style.transform = ''; const v = at(e).t - at(B).t; e.style.transform = t; return v; } return e.parentElement ? at(e).t - at(e.parentElement).t + e.parentElement.scrollTop : 0; }); def('offsetLeft', function () { return this.parentElement ? at(this).l - at(this.parentElement).l : 0; });
    W.document.elementFromPoint = () => null; W.Element.prototype.setPointerCapture = () => {};
  }});
  const W = dom.window, d = W.document, M = W.__meet; if (!M) { console.log(errs.join('\n')); throw new Error('안 열림'); }
  const tick = (ms = 1200) => { for (let t = 0; t < ms; t += 16) { now += 16; const q = raf; raf = []; q.forEach(f => f(now)); } };
  const ev = (el, type, x, y, o = {}) => { const e = new W.MouseEvent(type, Object.assign({bubbles:true, cancelable:true, clientX:x, clientY:y, button:0}, o)); el.dispatchEvent(e); return e; };
  const C = e => { const r = e.getBoundingClientRect(); return [r.left + Math.min(40, r.width / 2), r.top + Math.min(12, r.height / 2)]; };
  // 마우스로 끌기: 여러 걸음으로 나눠 간다
  const drag = (el, to, {steps = 12, hold = false} = {}) => { const [x, y] = C(el); ev(el, 'mousedown', x, y); const go = typeof to === 'function' ? to : () => to; for (let i = 1; i <= steps; i++) { const [X, Y] = go(x, y); ev(d, 'mousemove', x + (X - x) * i / steps, y + (Y - y) * i / steps); tick(32); } { const [X, Y] = go(x, y); ev(d, 'mousemove', X, Y); } tick(300); if (!hold) { ev(d, 'mouseup', ...go(x, y)); tick(); } };
  const tev = (el, type, x, y) => { const e = new W.Event(type, {bubbles:true, cancelable:true}); e.touches = type === 'touchend' ? [] : [{clientX:x, clientY:y, target:el}]; el.dispatchEvent(e); return e; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // 손가락처럼 누르기(가장 가까운 단추가 받는다)
  return {W, d, M, S:M.S, ACT:M.ACT, errs, tick, ev, tev, drag, C, wait, $:s => d.querySelector(s), $$:s => [...d.querySelectorAll(s)], m:() => M.S.meetings.find(x => x.id === M.S.mid), card:t => M.S.meetings.find(x => x.id === M.S.mid).cards.find(c => c.id === t || c.text.startsWith(t)), click:s => { const e = typeof s === 'string' ? d.querySelector(s) : s; if (!e) throw new Error('없음 ' + s); W.Date.now = (n => () => n)(Date.now() + (W.__t = (W.__t || 0) + 5000)); ev(e, 'click', 0, 0); tick(100); }, close:() => dom.window.close()};
}
let ok = 0, bad = 0; export const T = (n, v, x = '') => { if (v) { ok++; } else { bad++; console.log('✗', n, x); } }; export const done = () => { console.log(`${ok} 맞음 · ${bad} 틀림`); process.exit(bad ? 1 : 0); };
