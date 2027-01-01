// node tests/e2e/note_view.js (jsdom). 로그인이나 실제 저장 없이 빌드한 화면에서 시험.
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
(async () => {
  try {
    await wait(600);
    run("S.scr='note'; render(); S.lg=1.6; delete S.vlg; delete nt().lg; delete nt().vlg");
    assert.equal(run("viewGap(nt())"), 1.6);
    run("lhSet(2,'n')");
    assert.equal(run("viewGap(nt())"), 1.6);
    assert.equal(run("lhP(nt())"), 2);
    run("delete nt().vlg; lhSet(1.8,'a')");
    assert.equal(run("viewGap(nt())"), 2);
    assert.equal(run("viewGap({...nt(),vlg:undefined})"), 1.6);
    assert.equal(run("prefDoc().d.vlg"), 1.6);
    run("openView(); gpOpen(true); vpSet(true); gpLive('l',210)");
    assert.equal(run("gpw.parentNode.id"), 'vw');
    assert.equal(run("vw.style.getPropertyValue('--yph')"), '2.1');
    assert.equal(run("packNt(nt()).vlg"), 2.1);
    assert.equal(run("lhP(nt())"), 1.8);
    const pointer = (el,k) => el.dispatchEvent(Object.assign(new w.Event(k,{bubbles:true}), {pointerId:7}));
    pointer(run("$('vun')"), 'pointerdown');
    await wait(1150);
    assert.equal(run("S.view"), false);
    const menu = w.document.querySelector('#bar [data-act="noteMenu"]');
    pointer(menu, 'pointerup'); menu.click();
    assert.equal(run("$('menuWrap').childElementCount"), 0);
    await wait(400); menu.click();
    assert.match(run("$('menuWrap').textContent"), /뷰 모드 줄 간격 210%.*편집 모드 줄 간격 180%/);
    run("menuX(); startEdit(); visualViewport.height=400; fitVV(); visualViewport.height=768; fitVV()");
    assert.equal(run("app.classList.contains('cap-ready')"), true);
    run("endEdit(); openView(); GWK.l.x()");
    assert.equal(run("lhP(nt())"), 1.8);
    assert.equal(run("viewGap(nt())"), 1.6);
    console.log('✓ 노트 뷰 잠금 해제, 간격 분리와 저장, 메뉴, 키보드 내리기');
  } finally { w.close(); }
})();
