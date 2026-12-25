// 심방 노트 1225-3 — 출석 저장 순서 · 실패 · 다시 저장 · 결석 풀기 · 한 예배 목록 (node tests/e2e/care_attsave.js)
// 브라우저 없이 jsdom 으로 돈다(jsdom 이 깔린 곳에서 NODE_PATH=…/node_modules). 가짜 시트는 care_write.js 것 · 이름은 모두 지어낸 것.
const fs=require('fs'),vm=require('vm'),{JSDOM,VirtualConsole}=require('jsdom');
const R=require('path').join(__dirname,'..','..')+'/';
{const src=fs.readFileSync(R+'tests/e2e/care_write.js','utf8'),a=src.indexOf('// ── 가짜 시트 ──'),b=src.indexOf('(async () => {');vm.runInThisContext(src.slice(a,b));}
let pass=0,fail=0;const eq=(n,g,w)=>{const a=JSON.stringify(g),b=JSON.stringify(w);if(a===b){pass++;console.log(' ✓',n)}else{fail++;console.log(' ✗',n,'\n   got ',a,'\n   want',b)}};
const zz=ms=>new Promise(r=>setTimeout(r,ms));
const NET={lat:40,log:[],hook:null};
async function fakeFetch(url,opt){opt=opt||{};const u=String(url),m=opt.method||'GET';
  NET.log.push([m,decodeURIComponent(u.replace(/^https:\/\/[^/]+/,'')).slice(0,140),opt.body]);
  const h=NET.hook&&NET.hook(u,m,opt); if(h==='down')throw new TypeError('Load failed');
  if(h&&h.status)return{ok:false,status:h.status,json:async()=>({error:{message:h.msg||'x'}})};
  await zz(NET.lat);
  let out=null;
  await route({request:()=>({url:()=>u,method:()=>m,postData:()=>opt.body||null}),fulfill:async o=>{out=o},abort:async()=>{out='abort'}});
  if(h==='lost')throw new TypeError('Load failed'); // 적혔지만 답을 못 받음
  if(out==='abort'||!out)throw new TypeError('Load failed');
  return{ok:!out.status||out.status<400,status:out.status||200,json:async()=>JSON.parse(out.body||'{}')};
}
(async()=>{
  const H=['출석ID','날짜','성도','예배 · 모임','언제 왔나','언제 보였나','언제 갔나','자리','함께','섬김','메모','적은 시각','구분','결석','결석 사유'];
  const T0=new Date(Date.now()+9*3600e3).toISOString().slice(0,10);
  const row=(id,n,d,svc,abs,x)=>H.map(k=>(Object.assign({'출석ID':id,'성도':n,'날짜':d,'예배 · 모임':svc,'결석':abs?'결석':''},x||{}))[k]||'');
  const SV=['주일 1부','주일 2부','주일 3부','라이프라인','수요예배','금요예배','개인 기도','예배팀 모임','데코'];
  SHEET.tabs.push({id:71,title:'출석 선택지',cols:26,rows:[['칸','값']].concat(SV.map(v=>['예배 · 모임',v]),[['자리','앞자리'],['바로 적을 분','하늘'],['바로 적을 분','아라'],['바로 적을 분','바다'],['바로 적을 분','나래']])});
  SHEET.tabs.push({id:73,title:'성도',cols:9,rows:[['성도ID','이름','부르는 이름','구분','메모','기도노트','BLOCK7 연락처','상태','예전 이름'],['P1','가온','','','','','','','']]});
  SHEET.tabs.push({id:72,title:'출석',cols:15,rows:[H.slice(),row('T1','가온','2026-12-18','금요예배'),row('T2','보람','2026-12-11','특별'),row('T5','다솜',T0,'특별'),row('T6','보람',T0,'특별',true),row('T7','자람',T0,'특별',true,{'결석 사유':'출장'}),row('T8','라온',T0,'특별',false,{'메모':'본 것'})]});
  const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>{if(!/Not implemented|Could not load/.test(e.message))errs.push(e.message+(e.detail?e.detail.stack:''))});
  const dlg=[];let ok=true;
  const html=fs.readFileSync(R+'care/index.html','utf8');
  const dom=new JSDOM(html,{url:'https://sweeter.my/care/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.fetch=fakeFetch;w.matchMedia=q=>({matches:q.includes('reduce'),addEventListener(){},addListener(){}});w.confirm=m=>{dlg.push(m);return ok};w.scrollTo=()=>{};w.Element.prototype.scrollTo=()=>{};w.Element.prototype.scrollBy=()=>{};w.document.elementFromPoint=()=>null;w.Element.prototype.getAnimations=()=>[];w.Element.prototype.animate=()=>({set onfinish(f){setTimeout(f,0)}})}});
  const w=dom.window,ev=s=>w.eval(s),$=s=>w.document.querySelector(s),$$=s=>[...w.document.querySelectorAll(s)];
  await zz(200);
  ev(`USER={email:'t@example.com',uid:'u',getIdToken:async()=>'x'};AUTH_READY=true;save({sheet:{id:'S',name:'시험'}});DB={doc:p=>({set:async()=>{},get:async()=>({exists:false})})};googleStatus()`);
  for(let i=0;i<100&&ev('DATA.state')!=='ok';i++)await zz(50);
  eq('열림',ev('DATA.state'),'ok');
  ev(`S.view='attend';render();openLayer('bulk',{d:today(),k:'special',st:{},q:'',add:[],seatF:null,seatIn:'',seatOf:{}})`);
  const LY='#layers > .layer:last-child ',pill=n=>$$(LY+'.bkp').find(b=>b.dataset.v===n),cls=n=>{const b=pill(n);return b?b.className.replace('bkp ','')+':'+((b.querySelector('small')||{}).textContent||''):null};
  const tap=n=>pill(n).click(),press=()=>$(LY+'[data-act="bksave"]').click(),foot=()=>$(LY+'[data-act="bksave"]').textContent,toastT=()=>$$('.toast').map(t=>t.textContent).join('|'),bar=()=>($('.attbar')||{}).textContent||'';
  const rows=()=>tab('출석').rows,ids=n=>rows().filter(r=>r[2]===n&&r[1]===T0).map(r=>r[3]+(r[13]?'/결석':''));
  eq('예배 알약 줄임',$$(LY+'.bksvc:not(.bkseat) button').map(b=>b.textContent),['1부','2부','3부','오전','라이프라인','수요','금요','특별','기도','예배팀','데코','날짜만']);
  eq('이미 적힌',[cls('다솜'),cls('보람')],['done:특별','done ab:결석']);
  // 1 저장: 바로 보이고 뒤에서
  tap('하늘');tap('아라');eq('단추',foot(),'2명 출석 저장');
  NET.log=[];NET.lat=150;press();await zz(20);
  eq('① 누르자마자 회색 · 시트엔 아직 · 저장하는 중',[cls('하늘'),ids('하늘').length,bar(),toastT()],['done:특별',0,'저장하는 중…','']);
  tap('바다');eq('① 저장 중에도 다음 이름',cls('바다'),'me:');
  await zz(700);
  eq('① 다 쓴 뒤',[ids('하늘'),ids('아라'),bar(),/2명 출석을 적었습니다/.test(toastT())],[['특별'],['특별'],'',true]);
  eq('① 요청 = 읽기 둘(함께) + 쓰기 하나',NET.log.filter(x=>/spreadsheets/.test(x[1])).map(x=>x[0]+(/append/.test(x[1])?' append':/values\//.test(x[1])?' tab':' meta')),['GET meta','GET tab','POST append']);
  eq('① 고르던 이름 그대로',cls('바다'),'me:');
  await zz(3500);eq('① 뒤에서 전체 읽기 한 번 뒤에도 그대로',[NET.log.filter(x=>/batchGet/.test(x[1])).length,cls('하늘'),cls('바다')],[1,'done:특별','me:']);
  // 2 되돌리기
  press();await zz(600);$('.toast-act').click();await zz(900);
  eq('② 되돌리기',[ids('바다'),cls('바다').split(':')[0],/되돌렸습니다/.test(toastT())],[[],'no',true]);
  // 3 거절(429) → 돌려놓기
  tap('바다');NET.hook=(u,m)=>/:append/.test(u)?{status:429,msg:'Quota exceeded'}:null;press();await zz(20);eq('③ 먼저 회색',cls('바다'),'done:특별');await zz(700);
  eq('③ 한도 → 이름 돌아옴 · 알림',[cls('바다'),ids('바다'),/저장 못 함/.test(bar()),/고른 이름은 그대로/.test(bar()),toastT().includes('적었습니다'),ev('hasDraft()')],['me:',[],true,true,false,true]);
  NET.hook=null;$('.attbar .go').click();await zz(700);eq('③ 다시 저장',[ids('바다'),bar()],[['특별'],'']);
  // 4 답을 못 받았지만 적힘 → 한 줄
  tap('나래');let once=1;NET.hook=(u,m)=>/:append/.test(u)&&once?(once=0,'lost'):null;press();await zz(2500);
  eq('④ 답 끊김 · 시트엔 적힘 → 성공, 한 줄',[ids('나래'),bar(),cls('나래')],[['특별'],'','done:특별']);
  // 5 완전 끊김 → 창 닫은 뒤에도 남음 → 다시 저장
  NET.hook=()=>'down';ev(`topLayer().add.push('이슬');topLayer().st[nameKey('이슬')]='me';bkDirty(topLayer());render()`);press();ev('S.layers=[];render()');await zz(1200);await zz(6500);
  eq('⑤ 끊김 — 창을 닫아도 알림 남음',[/1명 출석 · .*저장 못 함/.test(bar()),/확인하지 못했어요|연결/.test(bar()),$$('.attbar button').map(b=>b.textContent)],[true,true,['다시 저장','열기','버리기']]);
  NET.hook=null;$$('.attbar button')[1].click();await zz(50);eq('⑤ 열기 → 고른 이름',cls('이슬'),'me:');
  press();await zz(1200);eq('⑤ 저장 · 성도 탭에도',[ids('이슬'),tab('성도').rows.some(r=>r[1]==='이슬')],[['특별'],true]);
  // 6 그사이 다른 기기
  await zz(1500);ev(`topLayer().add.push('새봄');topLayer().st['새봄']='me';render()`);rows().push(row('X1','새봄',T0,'특별'));press();await zz(900);
  eq('⑥ 그사이 적힌 분은 안 적음',[ids('새봄'),/모두 이미 적혀/.test(toastT()),cls('새봄')],[['특별'],true,'done:특별']);
  // 7 결석 풀기
  await zz(700);tap('보람');eq('⑦ 결석 누름 = 풀림',[cls('보람'),foot(),ids('보람')],['no rel:결석 풀림','1명 결석 풀기',['특별/결석']]);
  tap('보람');eq('⑦ 한 번 더 = 출석',[cls('보람'),foot()],['me:출석으로','1명 출석 저장']);tap('보람');eq('⑦ 다시 = 풀림',cls('보람'),'no rel:결석 풀림');
  ev(`bkAbsToggle(topLayer(),'보람');render()`);eq('⑦ 길게 = 다시 결석',[cls('보람'),foot()],['done ab:결석','이름을 눌러 체크']);
  tap('보람');press();await zz(700);eq('⑦ 저장 → 결석 줄 지움 · 되돌리기',[ids('보람'),cls('보람').split(':')[0],/1명 결석을 풀었습니다/.test(toastT())],[[],'no',true]);
  $('.toast-act').click();await zz(900);eq('⑦ 되돌리면 결석 그대로',[ids('보람'),cls('보람'),rows().find(r=>r[2]==='보람'&&r[1]===T0)[0]],[['특별/결석'],'done ab:결석','T6']);
  dlg.length=0;ok=false;tap('자람');press();await zz(300);eq('⑦ 사유 있으면 묻기 — 아니오면 그대로',[dlg.length,/사유/.test(dlg[0]),ids('자람'),cls('자람')],[1,true,['특별/결석'],'no rel:결석 풀림']);
  ok=true;tap('자람');NET.log=[];press();await zz(700);eq('⑦ 결석 → 출석(한 묶음)',[dlg.length,ids('자람'),cls('자람'),NET.log.filter(x=>x[0]==='POST').length],[2,['특별'],'done:특별',1]);
  // 결석→출석 중 실패
  tap('보람');tap('보람');NET.hook=(u,m)=>m==='POST'&&/:batchUpdate/.test(u)?{status:500,msg:'잠깐'}:null;press();await zz(20);eq('⑦ 먼저 출석으로 보임',cls('보람'),'done:특별');await zz(2600);
  eq('⑦ 실패 → 결석 줄 그대로 · 누른 것 돌아옴',[ids('보람'),cls('보람'),/저장 못 함/.test(bar())],[['특별/결석'],'me:출석으로',true]);
  NET.hook=null;$('.attbar .go').click();await zz(800);eq('⑦ 다시 저장',[ids('보람'),bar()],[['특별'],'']);
  // 8 빼기 · 자세한 줄
  dlg.length=0;tap('라온');press();await zz(700);eq('⑧ 자세한 출석 빼기 묻기',[dlg.length,ids('라온')],[1,[]]);
  // 9 새 이름 예배(예배팀)
  await zz(300);$$(LY+'.bksvc button').find(b=>b.textContent==='예배팀').click();await zz(50);eq('⑨ 예배팀 — 적힌 분 없음',[ev('topLayer().k'),cls('하늘').split(':')[0]],['x:예배팀 모임','no']);
  tap('하늘');press();await zz(800);eq('⑨ 시트엔 본래 이름 · 토스트도',[ids('하늘'),/예배팀 모임/.test(toastT())],[['특별','예배팀 모임'],true]);
  // 잇달아 두 번
  tap('아라');press();tap('바다');press();await zz(1600);eq('⑩ 잇달아 두 저장',[ids('아라').length,ids('바다').length,new Set(rows().slice(1).map(r=>r[0])).size===rows().length-1],[2,2,true]);
  // 11 출석했어요
  ev(`S.layers=[];openAttEdit(null)`);await zz(50);
  eq('⑪ 출석했어요 목록 = 본래 이름 같은 차례',$$(LY+'[data-k="svc"] .opt').map(b=>b.dataset.v).filter(Boolean),['주일 1부','주일 2부','주일 3부','주일 오전','라이프라인','수요예배','금요예배','특별','개인 기도','예배팀 모임','데코']);
  ev(`(()=>{const L=topLayer();L.form.name='하늘, 구름';L.form.date=today();L.form.svc='데코';L.dirty=true;render()})()`);
  NET.log=[];$(LY+'[data-act="attsave"]').click();$(LY+'[data-act="attsave"]')&&$(LY+'[data-act="attsave"]').click();await zz(60);
  eq('⑪ 창 바로 닫힘 · 화면에 먼저',[ev('S.layers.length'),ev(`AT().filter(a=>a.svc==='데코').length`),ids('구름').length],[0,2,0]);
  await zz(900);eq('⑪ 한 줄씩만',[ids('구름'),ids('하늘').filter(x=>x==='데코').length,/출석을 적었습니다/.test(toastT())],[['데코'],1,true]);
  // 실패 → 열기
  ev(`openAttEdit(null);(()=>{const L=topLayer();L.form.name='구름';L.form.date=today();L.form.svc='개인 기도';L.form.memo='메모 글';L.dirty=true;render()})()`);
  NET.hook=(u,m)=>/:append/.test(u)?{status:403,msg:'no'}:null;$(LY+'[data-act="attsave"]').click();await zz(900);
  eq('⑫ 실패 — 줄 · 화면에서 걷힘',[/저장 못 함/.test(bar()),ev(`AT().filter(a=>a.svc==='개인 기도').length`)],[true,0]);
  $$('.attbar button')[1].click();await zz(50);eq('⑫ 열기 = 쓰던 창',[ev('topLayer().form.memo'),bar()],['메모 글','']);
  NET.hook=null;$(LY+'[data-act="attsave"]').click();await zz(900);eq('⑫ 다시',ids('구름'),['데코','개인 기도']);
  // 고치기 · 지우기
  ev(`openAttEdit(AT().find(a=>a.name==='구름'&&a.svc==='데코').id)`);await zz(30);ev(`topLayer().form.memo='고침';topLayer().dirty=true`);$(LY+'[data-act="attsave"]').click();await zz(1500);
  eq('⑬ 고치기',[rows().find(r=>r[2]==='구름'&&r[3]==='데코')[10],ev(`AT().find(a=>a.name==='구름'&&a.svc==='데코').memo`)],['고침','고침']);
  // 옛 자료가 새 저장을 덮지 않음
  await zz(4000);ev(`openLayer('bulk',{d:today(),k:'x:데코',st:{},q:'',add:[],seatF:null,seatIn:'',seatOf:{}})`);
  NET.lat=600;ev(`loadData(true)`);await zz(650);NET.lat=20;tap('나래');press();await zz(300);eq('⑭ 저장 끝',ids('나래').includes('데코'),true);await zz(900);eq('⑭ 늦게 온 옛 자료가 안 덮음',cls('나래'),'done:데코');
  // 다른 기기에서 지우고 고친 것 — 전체 다시 읽기 뒤에는 시트가 이긴다
  {const R1=rows();R1.splice(R1.findIndex(r=>r[2]==='나래'&&r[3]==='데코'),1);R1.find(r=>r[2]==='구름'&&r[3]==='데코')[10]='딴 기기';ev(`loadData(true)`);await zz(400);
  eq('⑭ 다른 기기에서 지움 · 고침이 보임',[cls('나래').split(':')[0],ev(`AT().find(a=>a.name==='구름'&&a.svc==='데코').memo`),ev('ATTOV.length')],['no','딴 기기',0]);}
  // 선택지 고치면 합침 줄
  ev(`attOptChange(o=>attOptRemove(o,'svc','특별'))`);await zz(400);eq('⑮ 지운 특별이 안 되살아남',[tab('출석 선택지').rows.some(r=>r[0]==='예배 목록 합침'),ev('ATTO().svc.includes("특별")'),ev('attOptsUse(attOptsParse('+JSON.stringify(tab('출석 선택지').rows)+'),[]).svc.includes("특별")')],[true,false,false]);
  // 성도 여럿
  ev(`S.layers=[];S.view='people';pselStart();render()`);await zz(50);eq('⑯ 0명이면 아래 줄 없음 · + 없음',[$('.pselfoot').classList.contains('off'),!!$('.fab')],[true,false]);
  const pr=$('#results .psr');if(pr){pr.click();eq('⑯ 한 분 고르면 올라옴',$('.pselfoot').classList.contains('off'),false)}
  eq('오류 없음',errs,[]);
  console.log('통과',pass,'실패',fail);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
