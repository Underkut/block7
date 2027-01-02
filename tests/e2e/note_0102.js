// node tests/e2e/note_0102.js (jsdom). 27-0102 피드백: 떠 있는 단추 차례 · 뷰 모드 카드와 접기 · 뷰 모드만의 차례 · 도구 줄 배치 · 제목 크기 · 레일 자물쇠 · 쪽 겹침.
// 글은 모두 지어낸 것. 로그인이나 실제 저장 없이 빌드한 화면에서 시험한다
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
const texts = () => run("L().map(l => l.t).join('|')"), vtexts = () => run("V.src.map(l => l.t).join('|')");
(async () => {
  try {
    await wait(600);
    run(`S.scr='note'; nt().title='시험 노트'; vr().ls=[ln('머리글'), ln('첫 장',undefined,{h:1}), ln('첫 본문'), ln('작은 장',undefined,{h:2}), ln('작은 본문'), ln('둘째 장',undefined,{h:1}), ln('둘째 본문')]; delete nt().vor; S.cards=false; render(); renderOl();`);
    const id = t => run(`L().find(l => l.t === '${t}').i`);

    // 2·3 떠 있는 단추: 위에서 아래로 카드 · 접기 · B · 줄 간격
    assert.deepEqual(run("[...gpw.children].map(e => e.className.split(' ')[0])"), ['gpcd', 'gpfd', 'gpbold', 'gpg']);
    assert.equal(run("gpw.querySelector('.gpcd').hidden"), false);
    assert.ok(run("[...gpw.querySelectorAll('button')].every(b => b.classList.contains('flo'))"));
    run("gpw.querySelector('.gpcd').click()"); assert.equal(run("S.cards"), true);
    run("gpw.querySelector('.gpcd').click()"); assert.equal(run("S.cards"), false);
    assert.equal(run("gpw.querySelector('.gpfd').getAttribute('aria-pressed')"), 'false', '펼친 상태의 접기 단추는 원래 색');
    run("gpw.querySelector('.gpfd').click()"); assert.equal(run("gpw.querySelector('.gpfd').getAttribute('aria-pressed')"), 'true', '접으면 카드 보기처럼 켜진 색');
    run("gpw.querySelector('.gpfd').click()"); assert.equal(run("gpw.querySelector('.gpfd').getAttribute('aria-pressed')"), 'false');
    console.log('✓ 편집 화면의 떠 있는 단추 차례와 카드 켜고 끄기');

    // 뷰 모드: 같은 단추 줄이 뷰로 옮겨 가고, 카드 · 접기는 보기만 바꾼다
    const before = run("JSON.stringify(vr().ls)");
    run("openView()");
    assert.equal(run("gpw.parentNode.id"), 'vw');
    assert.equal(run("!!vw.querySelector('.vt .nm') && !vw.querySelector('.vt > svg')"), true);   // 11: 왼쪽 위 자물쇠 · 이름 없음
    assert.equal(run("$('vun').textContent.trim()"), '');
    assert.equal(run("!!$('vtm') || !!$('vz')"), false);   // 13: 시간 · 크기 막대 없음
    assert.equal(run("vw.querySelectorAll('.vfb button.flo').length"), 2);
    run("vCardT()"); assert.equal(run("$('vc').classList.contains('vcv')"), true);
    run("vFoldAll()");
    assert.equal(run("V.items.filter(x => x.n !== undefined && x.e.hidden).map(x => x.l.t).join('|')"), '첫 본문|작은 본문|둘째 본문');
    run(`vFoldOne('${id('첫 장')}')`);
    assert.equal(run("V.items.filter(x => x.n !== undefined && x.e.hidden).map(x => x.l.t).join('|')"), '둘째 본문');
    run("vFoldAll(); vCardT()");
    assert.equal(run("JSON.stringify(vr().ls)"), before);
    console.log('✓ 뷰 모드 카드와 접기는 글을 바꾸지 않음');

    // 10 뷰 모드에서 옮기기 → 뷰모드만
    assert.equal(run(`vMove('${id('둘째 장')}', '${id('첫 장')}')`), true);
    assert.equal(vtexts(), '머리글|둘째 장|둘째 본문|첫 장|첫 본문|작은 장|작은 본문');
    assert.equal(texts(), '머리글|첫 장|첫 본문|작은 장|작은 본문|둘째 장|둘째 본문');
    assert.equal(run("$('toastWrap').querySelectorAll('button').length"), 2);
    run("$('toastWrap').querySelectorAll('button')[1].click()");
    assert.ok(run("!!vorOf()"));
    // 하위 제목까지 한 묶음: '첫 장'(작은 장 포함)을 '둘째 장' 앞으로 → 노트의 차례와 같아지면 뷰모드만의 차례는 비운다
    assert.equal(run(`vMove('${id('첫 장')}', '${id('둘째 장')}')`), true);
    assert.equal(vtexts(), '머리글|첫 장|첫 본문|작은 장|작은 본문|둘째 장|둘째 본문');
    assert.equal(run("vorOf()"), null);
    run(`vMove('${id('둘째 장')}', '${id('첫 장')}'); $('toastWrap').querySelectorAll('button')[1].click();`);
    assert.ok(run("!!vorOf()"));
    run("closeView()");
    console.log('✓ 뷰 모드만의 차례, 하위 제목까지 한 묶음');

    // 위치 키로 저장한 옛 판들. 같은 줄 이름표를 복사해도 각 판의 차례는 따로 남는다.
    run(`(() => {
      const n = nt(), order = cl(vorOf());
      n.vs.push({n:'가안', ls:cl(L())}, {n:'나안', ls:cl(L())}, {n:'다안', ls:cl(L())});
      n.vor[1] = {...order, o:order.o.slice().reverse()};
      n.vor[2] = order;
      goVer(1); ACT.delVer();
    })()`);
    assert.ok(run("JSON.stringify(nt().vor[1]) === JSON.stringify(nt().vor[0]) && !nt().vor[2]"));
    run("$('toastWrap').querySelector('button').click()");
    assert.ok(run("S.v === 1 && vorOf().o[0] !== nt().vor[2].o[0]"));
    run("goVer(2)");
    assert.equal(run("vorApply(L())[1].t"), '둘째 장');
    run("goVer(3); ACT.delVer(); ACT.delVer(); ACT.delVer()");
    assert.equal(run("Object.keys(nt().vor).join()"), '0');

    // 잔손질은 말없이 차례를 지킨다
    run("$('toastWrap').innerHTML=''; toast.late=null; vorQ=''");
    run(`vr().ls = L().map(l => l.t === '작은 본문' ? {...l, t:'작은 본문 더', m:rep(PL, 7)} : l); patch(); after();`);
    assert.ok(run("!!vorOf()")); assert.doesNotMatch(run("$('toastWrap').textContent"), /초기화/);
    // 제목을 더하면 묻는다: 취소 → 그 편집을 되돌림
    run("push(); vr().ls = [...L(), ln('셋째 장',undefined,{h:1})]; patch(); after();");
    assert.match(run("$('toastWrap').textContent"), /초기화/);
    run("$('toastWrap').querySelectorAll('button')[0].click()");
    assert.ok(!texts().includes('셋째 장')); assert.ok(run("!!vorOf()"));
    // 답을 기다리며 더 쓴 본문은 두고 최초 제목 추가만 취소
    run(`push(); vr().ls = [...L(), ln('새 장',undefined,{h:1})]; patch(); after();
      push(); vr().ls = [...L().slice(0, 2), ln('이어 쓴 글'), ...L().slice(2)]; patch(); after();
      $('toastWrap').querySelector('button').click()`);
    assert.ok(!texts().includes('새 장') && texts().includes('이어 쓴 글'));
    assert.ok(run('vorOk(vorOf(), L())'));
    // 같은 제목의 글자도 보존
    run(`push(); vr().ls = L().map(l => l.t === '작은 장' ? {...l,h:3} : l); patch(); after();
      push(); vr().ls = L().map(l => l.t === '작은 장' ? {...l,t:'다른 장'} : l); patch(); after();
      $('toastWrap').querySelector('button').click()`);
    assert.equal(run("L().find(l => l.t === '다른 장').h"), 2);
    assert.ok(run('vorOk(vorOf(), L())'));
    run("vr().ls = L().slice(1); patch(); after()");
    // 진행 → 차례를 비움
    run("push(); vr().ls = [...L(), ln('셋째 장',undefined,{h:1})]; patch(); after();");
    run("$('toastWrap').querySelectorAll('button')[1].click()");
    assert.ok(texts().includes('셋째 장')); assert.equal(run("vorOf()"), null);
    console.log('✓ 잔손질은 그대로, 제목이 바뀌는 편집은 묻고 취소 · 진행');

    // 편집에 적용
    run(`vr().ls = L().filter(l => l.t !== '셋째 장'); patch(); after(); openView(); vMove('${id('둘째 장')}', '${id('첫 장')}')`);
    run("$('toastWrap').querySelectorAll('button')[0].click()");
    assert.ok(texts().startsWith('머리글|둘째 장|둘째 본문|첫 장')); assert.equal(run("vorOf()"), null);
    run("closeView()");
    console.log('✓ 편집에 적용');

    // 24 도구 줄 배치
    assert.deepEqual(run("tbNorm(['|','bd','|','|','sz'])").slice(0, 3), ['bd', '|', 'sz']);
    assert.notEqual(run("tbNorm(['bd','|'])").slice(-1)[0], '|');
    run("S.tbl = ['bd','sz','|','sty']; renderBar()");
    assert.deepEqual(run("[...document.querySelectorAll('.fmt .f2 > *')].slice(0, 4).map(e => e.dataset.k || (e.matches('i.dv') ? '|' : '?'))"), ['bd', 'sz', '|', 'sty']);
    run("tbArr(true)"); assert.equal(run("$('fmt').classList.contains('arr') && !!$('tbdn')"), true);
    run("tbDone()"); assert.equal(run("TBA.on"), false);
    run("ACT.tbRe()"); assert.equal(run("S.tbl"), undefined);
    assert.ok(run("DEVK.includes('tbl') && DEVK.includes('vcv') && DEVK.includes('rlk') && PREF.includes('vov')"));
    console.log('✓ 도구 줄 배치 · 기기 저장 칸');

    // 19 서식 메뉴의 '제목' 줄 없음 · 20 제목 크기
    run("styMenu({x:10, y:10, bottom:10, top:10})");
    assert.ok(!run("menu.l.some(x => x[1] === '제목')")); run("menuX()");
    run("S.sets = SETS(); delete S.sets[0].hv; S.sets[0].st[1].z = 23; S.sets[0].st[2].z = 22; hzUp()");
    assert.equal(run("S.sets[0].st[1].z"), 30); assert.equal(run("S.sets[0].st[2].z"), 22); assert.equal(run("S.sets[0].hv"), 2);
    assert.ok(run("SETS()[0].st[1].z > SETS()[0].st[2].z && SETS()[0].st[2].z > SETS()[0].st[3].z && SETS()[0].st[3].z > SETS()[0].st.p.z"));
    console.log('✓ 서식 메뉴와 제목 크기');

    // 23 레일 자물쇠 · 14 쪽 겹침
    run("S.rlk = 0; rlkT()"); assert.equal(run("S.rlk"), 1); run("rlkT()"); assert.equal(run("S.rlk"), 0);
    run("openView(); vovOpen(true); vovSet(32)"); assert.equal(run("V.ov.v"), 30);
    assert.equal(run("$('vovp').querySelectorAll('.vovq i.on').length"), 2 * Math.round(14 * 30 / 100));
    run("vovShut()"); assert.equal(run("S.vov"), 30); assert.equal(run("prefDoc().d.vov"), 30);
    run("S.vov = 15; closeView()");
    console.log('✓ 레일 자물쇠, 쪽 겹침 고르기');

    // 6 단계 알약은 손가락을 따라가지 않는다
    run("startEdit(undefined, undefined, [1, 0]); g = {el:ed.children[1], i:1, x:300, y:400}; swLift()");
    assert.equal(run("g.sb.style.left"), ''); assert.ok(run("g.sb.classList.contains('swb')"));
    // 꺾쇠가 되살아났고 줄은 들지 않는다 · 알약 색은 단계마다 · 손을 떼도 잠깐 남는다(27-0102 피드백 1 ~ 3)
    assert.ok(run("!!document.querySelector('.chv')")); assert.equal(run("g.el.classList.contains('lift')"), false);
    run("swTint(g.sb, 1)"); assert.equal(run("g.sb.style.background"), 'var(--n7)'); run("swTint(g.sb, 8)"); assert.equal(run("g.sb.style.background"), 'var(--n2)');
    run("g.sb.hidden = false; window._sb = g.sb; gEnd()"); assert.equal(run("document.querySelector('.chv')"), null);
    assert.ok(run("_sb.isConnected && _sb.classList.contains('swo')"), '손을 뗀 뒤에도 알약이 잠깐 남는다');
    run("szSay(24)");
    await wait(300); assert.ok(run("_sb.isConnected && !$('szp').hidden"));
    await wait(650); assert.ok(run("!_sb.isConnected && $('szp').hidden")); run("endEdit()");
    assert.equal(run("typeof chTake"), 'function');
    run("vr().ls=[ln('demo@example.invalid')]; renderNote(); startEdit(undefined,undefined,[0,3]); setSel([0,3]); lkSync()");
    assert.equal(run("lkT && lkT.u"), 'mailto:demo@example.invalid');
    assert.equal(run("sel().a[1]"), 3);
    run("setSel([0,1],[0,5]); lkSync()");
    assert.equal(run("lkT"), null);
    assert.equal(run("sel().z[1]"), 5);
    run("endEdit()");
    assert.ok(run("nMenuG().find(g=>g[0]==='내보내기')[1].length===2"));
    console.log('✓ 단계 알약 가운데 고정, 제목 묶음 끌기 이어받기');
  } finally { w.close(); }
})().catch(e => { console.error(e); process.exit(1); });
