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
    run("S.scr='note'; S.side=false; render(); Object.defineProperty(side,'offsetWidth',{value:280})");
    const touch = (type,x,y=80) => {
      const e = new w.Event('touch'+type,{bubbles:true,cancelable:true});
      e.touches = type==='end'||type==='cancel' ? [] : [{clientX:x,clientY:y}];
      run('main').dispatchEvent(e);
      return e.defaultPrevented;
    };
    touch('start',30); assert.equal(touch('move',180),false); touch('end');
    touch('start',6); assert.equal(touch('move',10,130),false); touch('end');
    assert.equal(run("S.side"),false);
    run("getSelection().selectAllChildren(main)");
    assert.equal(run("bkAt(5,80,main)"),null);
    run("getSelection().removeAllRanges()");
    touch("start",6); touch("move",26); touch("end");
    assert.equal(run("S.side"),false);
    for (const end of ['cancel','end']) {
      touch('start',6); assert.equal(touch('move',106),true);
      assert.equal(run('side.style.transform'),'translateX(-180px)');
      touch(end);
      assert.equal(run('side.style.transform'),'');
      assert.equal(run('S.side'),end==='end');
    }
    assert.equal(run("bkAt(5,80,main)===bkSide"),false);
    run("ed.getBoundingClientRect=()=>({height:200,bottom:300})");
    touch('start',600,400); touch('move',480,400); touch('cancel');
    assert.equal(run('S.side'),true);
    touch('start',600,400); touch('move',480,400); touch('end');
    assert.equal(run('S.side'),false,'본문 아래 왼쪽 쓸기로 닫기');
    touch('start',480,400); touch('move',600,400); touch('end');
    assert.equal(run('S.side'),true,'본문 아래 오른쪽 쓸기로 다시 열기');
    w.innerWidth=390;
    assert.equal(run("bkAt(5,80,main)===bkNote"),true);
    console.log('✓ 왼쪽 끝 1열 열기');
  } finally { w.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
