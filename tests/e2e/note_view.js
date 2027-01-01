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
    run("S.scr='note'; nt().title='시험'; render(); S.lg=1.6; delete S.vlg; delete nt().lg; delete nt().vlg");
    assert.equal(run("viewGap(nt())"), 1.6);
    run("lhSet(2,'n')");
    assert.equal(run("viewGap(nt())"), 1.6);
    assert.equal(run("lhP(nt())"), 2);
    run("delete nt().vlg; lhSet(1.8,'a')");
    assert.equal(run("viewGap(nt())"), 2);
    assert.equal(run("viewGap({...nt(),vlg:undefined})"), 1.6);
    assert.equal(run("prefDoc().d.vlg"), 1.6);
    const drag = dy => {
      const b = run("gpB()"), h = run("GWK.h.get()");
      for (const [type, clientY] of [['pointerdown',100],['pointermove',100-dy],['pointerup',100-dy]])
        b.dispatchEvent(Object.assign(new w.Event(type,{bubbles:true}), {pointerId:8, pointerType:'touch', clientY}));
      b.dispatchEvent(new w.MouseEvent('click',{bubbles:true, detail:1}));
      assert.equal(run("gpw.classList.contains('open')"), false);
      assert.equal(run("GWK.h.get()"), h);
    };
    drag(40); assert.equal(run("GWK.l.get()"), 205);
    drag(-40); assert.equal(run("GWK.l.get()"), 180);
    // 윗줄 일부가 잘린 상태에서 같은 문단의 두 번째 화면 행을 고정한다.
    assert.equal(run(`(() => {
      const sc = {scrollTop:100, getBoundingClientRect:()=>({top:20})};
      let y = 12;
      const e = {offsetHeight:50, getBoundingClientRect:()=>({bottom:60}),
        children:[{classList:{contains:()=>true}, getBoundingClientRect:()=>({top:-15,bottom:10})},
                  {getBoundingClientRect:()=>({top:y,bottom:y+25})}]};
      e.firstElementChild = e.children[0];
      const restore = gapAnchor(sc, {children:[e]}); y += 31; restore();
      return sc.scrollTop;
    })()`), 131);
    run("openView(); gpOpen(true); vpSet(true); gpLive('l',210)");
    assert.equal(run("gpw.parentNode.id"), 'vw');
    assert.equal(run("vw.style.getPropertyValue('--yph')"), '2.1');
    assert.equal(run("packNt(nt()).vlg"), 2.1);
    assert.equal(run("lhP(nt())"), 1.8);
    const editHead = run("hgP(nt())");
    run("gpLive('h',240)");
    assert.equal(run("vw.style.getPropertyValue('--vhgap')"), '2.4');
    assert.equal(run("hgP(nt())"), editHead);
    const before = run("JSON.stringify(nt())");
    const bold = run("gpw.querySelector('.gpbold')");
    bold.click();
    assert.equal(run("vw.classList.contains('vbold')"), true);
    assert.equal(run("JSON.stringify(nt())"), before);
    bold.click();
    assert.equal(run("vw.classList.contains('vbold')"), false);
    assert.equal(run("JSON.stringify(nt())"), before);
    drag(-40); assert.equal(run("GWK.l.get()"), 185);
    drag(40); assert.equal(run("GWK.l.get()"), 210);
    run("GWK.h.x()");
    assert.equal(run("GWK.h.get()"), 100);
    assert.equal(run(`(() => {
      const item = V.items[0], saved = bigPic, turns = vpTap, cls = item.e.className;
      let opened = 0, pages = 0;
      try {
        bigPic = () => opened++; vpTap = () => ++pages;
        item.e.classList.add('vximg');
        for (const clientX of [8, 990]) vClick({target:item.e, detail:1, clientX});
        return opened === 2 && !pages;
      } finally { bigPic = saved; vpTap = turns; item.e.className = cls; }
    })()`), true);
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
    pointer(run("$('vun')"), 'pointerdown');
    await wait(800);
    const meet = w.document.querySelector('[data-act="mtT"]');
    assert.ok(meet);
    pointer(meet, 'pointerup');
    await wait(400);
    assert.equal(meet.dispatchEvent(new w.MouseEvent('click', {bubbles:true,cancelable:true,detail:1})), false);
    pointer(meet, 'pointerdown');
    assert.equal(run("unlockClick"), false);
    console.log('✓ 노트 뷰 잠금 해제, 간격 분리와 저장, 메뉴, 키보드 내리기');
  } finally { w.close(); }
})();
