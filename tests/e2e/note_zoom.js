// node tests/e2e/note_zoom.js (jsdom). 편집 모드 벌리기: 배율 --edit-zoom, 떠 있는 배율, 누르면 100%, 뷰 모드에서는 안 움직임.
const {JSDOM} = require('jsdom'), fs = require('fs'), assert = require('node:assert/strict');
const {window:w} = new JSDOM(fs.readFileSync(__dirname + '/../../note/index.html', 'utf8'), {
  url:'https://localhost/note/?try=1', runScripts:'dangerously', pretendToBeVisual:true,
  beforeParse(w) {
    w.fetch = async () => ({ok:false, status:404});
    w.matchMedia = q => ({matches:q.includes('pointer:coarse'), addEventListener(){}});
    w.ResizeObserver = class { observe(){} disconnect(){} };
    w.Element.prototype.scrollIntoView = () => {};
    w.HTMLCanvasElement.prototype.getContext = () => ({measureText:() => ({width:10})});
    w.visualViewport = {height:768, scale:1, addEventListener(){}};
  }
});
const run = s => w.eval(s), wait = ms => new Promise(r => setTimeout(r, ms));
const touch = (k, pts) => { const e = new w.Event(k, {bubbles:true, cancelable:true}); const t = pts.map(([x, y]) => ({clientX:x, clientY:y})); Object.defineProperty(e, 'touches', {value:t}); run('main').dispatchEvent(e); return e; };
(async () => {
  try {
    await wait(600);
    w.innerWidth = 390;
    const nav = () => run("$('bar').querySelector('[data-act=back]')");
    run("S.scr='note'; render(); startEdit()");
    assert.equal(nav().querySelector("path").getAttribute("d"), run("ICON.back").split('"')[1]);
    run("$('paper').click()");
    assert.equal(run("S.edit"), false);
    assert.equal(nav().querySelector("path").getAttribute("d"), run("ICON.sideL").split('"')[1]);
    nav().click();
    assert.equal(run("S.scr"), 'list');
    w.innerWidth = 1024;
    run("S.scr='note'; render(); startEdit()");
    assert.ok(run("$('bar').querySelector('[data-act=sideT]')"));
    const step = () => w.getComputedStyle(run('ed')).getPropertyValue('--st');
    assert.equal(step(), 'calc(22px*1)');
    assert.equal(run("EZQ.z"), 1);
    const s = touch('touchstart', [[100, 300], [200, 300]]);
    assert.equal(s.defaultPrevented, true);
    touch('touchmove', [[50, 300], [250, 300]]);
    await wait(60);
    assert.equal(run("EZQ.z"), 2);
    assert.equal(run("ed.style.getPropertyValue('--edit-zoom')"), '2.000');
    assert.equal(step(), 'calc(22px*2.000)');
    assert.equal(run("$('ezl').textContent"), '200%');
    assert.equal(run("$('ezl').classList.contains('on')"), true);
    touch('touchend', []);
    assert.equal(run("EZQ.p"), null);
    run("$('ezl').click()");
    assert.equal(run("EZQ.z"), 1);
    assert.equal(run("ed.style.getPropertyValue('--edit-zoom')"), '');
    assert.equal(run("$('ezl').textContent"), '100%');
    run("ezSet(9)"); assert.equal(run("EZQ.z"), 3);
    run("ezSet(.1)"); assert.equal(run("EZQ.z"), .5);
    const pane = run('pane'), app = run('app');
    Object.defineProperty(pane,'clientWidth',{configurable:true,value:680});
    Object.defineProperty(w.document.documentElement,'clientWidth',{value:1024});
    Object.assign(w.visualViewport,{width:1024,height:400,offsetTop:30});
    run("ed.focus()"); await wait(250); run("fitScreen()");
    assert.equal(app.style.height,'400px');
    Object.defineProperty(pane,'clientWidth',{value:550});
    w.dispatchEvent(new w.Event('resize'));
    await wait(70);
    assert.equal(pane.classList.contains('mid'),false);
    run("ezSet(1); endEdit()");
    w.visualViewport.height=700;
    w.document.dispatchEvent(new w.Event('visibilitychange'));
    await wait(70);
    assert.equal(app.style.height,'');
    assert.equal(app.style.transform,'');
    run("openView()");
    touch('touchstart', [[100, 300], [200, 300]]); touch('touchmove', [[50, 300], [250, 300]]);
    await wait(60);
    assert.equal(run("EZQ.z"), 1);
    console.log('✓ 노트 편집 모드 벌리기, 떠 있는 배율, 누르면 100%');
  } finally { w.close(); }
})();
