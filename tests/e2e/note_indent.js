// 편집 중 한 줄 쓸기. jsdom으로 빌드한 화면에 터치 이벤트를 보낸다.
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
    run("S.scr='note'; S.side=false; S.sw1=false; vr().ls=[ln('글자'),ln(''),ln('다음')]; render(); startEdit(undefined,undefined,[1,0])");
    const ed = run('ed');
    [...ed.children].forEach((el,i)=>el.getBoundingClientRect=()=>({top:100+i*36,bottom:136+i*36,height:36,left:16}));
    function swipe(el,x,y,dx,mid=dx,dy=0,end='end') {
      for(const [type,d] of [['start',0],['move',mid],[end,dx]]) {
        const e=new w.Event('touch'+type,{bubbles:true,cancelable:true});
        e.changedTouches=[{clientX:x+d,clientY:y+(type==='start'?0:dy)}];
        e.touches=type===end?[]:e.changedTouches;
        el.dispatchEvent(e);
        if(type==="move"){ const on=run("!!(g&&g.on==='in')"); assert.equal(!!w.document.querySelector(".chv"),on,'꺾쇠는 들여쓰기 쓸기 중에만'); assert.equal(el.classList.contains("lift"),false); assert.equal(el.style.transform||'','','줄은 옮기지 않는다'); }
        if(type!=="start"&&type!=="move") assert.equal(w.document.querySelector(".chv"),null,'손을 떼면 꺾쇠가 사라진다');
      }
    }
    const levels=()=>run("L().map(l=>l.lv).join(',')");
    run("main.scrollTop=900; Range.prototype.getClientRects=()=>[{top:-890,bottom:-865}]");
    swipe(ed,16,150,60);
    assert.equal(levels(),'0,1,0','왼쪽 커서에서 시작한 빈 줄');
    assert.equal(run('main.scrollTop'),900,'들여쓰기 뒤 위치');
    swipe(ed.children[1],160,150,-60,-14);
    assert.equal(levels(),'0,0,0','마지막 움직임 뒤 손을 뗀 위치');
    assert.equal(run('main.scrollTop'),900,'내어쓰기 뒤 위치');
    swipe(ed.children[0],70,110,65,12);
    assert.equal(levels(),'1,0,0','글자 위 빠른 쓸기');
    swipe(ed,60,150,80,80,100);
    swipe(ed,60,150,80,80,0,'cancel');
    assert.equal(levels(),'1,0,0');
    assert.equal(run("sel().a.join(',')"),'1,0');
    assert.equal(run("[35,36,225,226,385,386,535,536].map(swN).join(',')"),'0,1,1,2,2,3,3,4');
    assert.equal(run("S.sw1=true; swN(400)"),1);
    console.log('✓ 빈 줄과 글자 줄 쓸기, 커서 유지, 세로 이동·취소, 단계 간격');
  } finally { w.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
