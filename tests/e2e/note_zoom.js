// node tests/e2e/note_zoom.js (jsdom). 편집 모드 벌리기: 배율 --ez, 떠 있는 배율, 누르면 100%, 뷰 모드에서는 안 움직임.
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
    run("S.scr='note'; render(); startEdit()");
    assert.equal(run("EZ.z"), 1);
    const s = touch('touchstart', [[100, 300], [200, 300]]);
    assert.equal(s.defaultPrevented, true);
    touch('touchmove', [[50, 300], [250, 300]]);
    await wait(60);
    assert.equal(run("EZ.z"), 2);
    assert.equal(run("ed.style.getPropertyValue('--ez')"), '2.000');
    assert.equal(run("$('ezl').textContent"), '200%');
    assert.equal(run("$('ezl').classList.contains('on')"), true);
    touch('touchend', []);
    assert.equal(run("EZ.p"), null);
    run("$('ezl').click()");
    assert.equal(run("EZ.z"), 1);
    assert.equal(run("ed.style.getPropertyValue('--ez')"), '');
    assert.equal(run("$('ezl').textContent"), '100%');
    run("ezSet(9)"); assert.equal(run("EZ.z"), 3);
    run("ezSet(.1)"); assert.equal(run("EZ.z"), .5);
    run("ezSet(1); endEdit(); openView()");
    touch('touchstart', [[100, 300], [200, 300]]); touch('touchmove', [[50, 300], [250, 300]]);
    await wait(60);
    assert.equal(run("EZ.z"), 1);
    console.log('✓ 노트 편집 모드 벌리기, 떠 있는 배율, 누르면 100%');
  } finally { w.close(); }
})();
