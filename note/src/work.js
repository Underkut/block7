/* ---------- 적어서 내보내는 글: 번호 묶음 · 빠른 메모 · 보낼 글 · 구역과 미정 ----------
   애플 메모를 보니(findings-apple-v1226-1.md) HB 가 날마다 쓰시는 것은 '강단에서 읽을 글'이 아니라 '밖으로 나갈 글과 시킬 일'이었다. 그 넷을 여기에 모은다
   번호 항목의 상태는 번호 줄의 q: '' 남음 · '1' 끝남 · 's' 보냄 · 'l' 나중에 · 'm' 다른 노트로 옮김. 상태를 바꾸는 것도 글을 고치는 것과 같이 push 를 지난다(되돌리기)
   노트에 적는 것: n.qk 빠른 메모 · n.sent [{to, at, h}] 보낸 기록 · n.from {id, ds:[옛 날짜 말], ok:[본 것]} 지난번 글에서 시작. S.pl [{n, f}] 보내는 곳 · S.qo 앱을 열면 바로 빠른 메모 */
S.pl = S.pl || PLS(); const jNow = () => { const d = new Date(); return `${TODAY}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
/* ---------- 빠른 메모 ---------- */
const jMD = () => TODAY.slice(5, 7) + TODAY.slice(8), jT = t => { const m = (t || '').trim().match(/^((?:0\d|1[0-2])[0-3]\d)(?:-(\d{1,2}))?(?:\s+(.+))?$/); return m && {d:m[1], k:+(m[2] || 1), n:(m[3] || '').trim()}; };
// '1226 이름', 같은 이름의 둘째는 '1226-2 이름'
const jName = (name = '', skip) => { const k = Math.max(0, ...S.notes.filter(n => n.id !== skip).map(n => jT(n.title)).filter(x => x && x.d === jMD() && x.n === name).map(x => x.k)); return jMD() + (k ? '-' + (k + 1) : '') + (name ? ' ' + name : ''); };
const jAuto = n => !!n.qk && /^\d{4}(-\d{1,2})?$/.test(n.title), jEmpty = n => jAuto(n) && n.vs.length === 1 && n.vs[0].ls.every(l => !l.t.trim() && !atom(l));
function quick(still) {
  if (S.sheet) { S.sheet = null; SK.length = 0; $('layer').innerHTML = ''; $('layer').className = ''; } menuX(); const c = nt(); if (jEmpty(c) && S.scr === 'note') { if (!still) startEdit(undefined, undefined, [0, 0]); return; } if (S.edit) endEdit();
  const n = {id:noteId(), k:'etc', day:'', date:TODAY, nb:null, qk:1, up:jNow(), title:'', en:'', ref:'', vs:[{n:'원본', ls:[ln('')]}]}; n.title = jName(); S.notes.push(n); S.q = ''; S.qf = false; openNote(n.id); if (!still) startEdit(undefined, undefined, [0, 0]);
}
// 아무것도 안 쓴 빠른 메모는 남기지 않는다
const jClean = keep => { const on = openIds(), k = S.notes.length; S.notes = S.notes.filter(n => { const y = n.id === keep || on.includes(n.id) || !jEmpty(n) && (!isGhost(n) || S.notes.length < 2); if (!y) GONE.push('n_' + n.id); return y; }); return k !== S.notes.length; };
// 빠른 메모 제안은 기기 안에서만 계산한다. 비공개 메모와 AI 블록은 제목에도 분류에도 쓰지 않는다.
const jBody = ls => ls.filter(l => l.x !== 'memo' && l.x !== 'ai' && l.t).map(l => l.t.trim()).filter(Boolean).join('\n');
const jStop = new Set('오늘 내일 모레 글피 이번 다음 지난 관련 내용 정리 준비 확인 예정 진행 필요 메모 기록 노트 제목 본문 주제 날짜 시간 장소 참석 참석자 담당 담당자 이름 안건 결정 사항 오전 오후 그리고 다시 우리 함께 대한 위해 하는 합니다 입니다 할일 것 수 등 때 좀 잘 꼭 또 및 혹은 그냥 일단 아마 정말 너무 많이 먼저 나중 이것 저것 그것 여기 거기 이거 저거 그거 하나 둘 셋 번 개 명 분 월 일 시 요일 주 씨 참고 검토하기로'.split(' '));
function jPrep(t) {
  const lines = [], numbered = [], tasks = [];
  for (const raw of t.slice(0,4000).split('\n')) {
    const s = raw.trim().replace(/：/g,':'), v = s.replace(/^(?:[#•*☐-]+|\d+[.)])\s*/, '').trim().slice(0,160);
    if (!v) continue;
    if (/^\d+[.)]/.test(s)) numbered.push(v);
    if (/^(?:☐|\d+[.)])/.test(s) || /(?:하기|할 것|사기|보내기|연락|확인|준비)$/.test(v)) tasks.push(v);
    lines.push(v);
    if (lines.length === 60) break;
  }
  return {lines, numbered, tasks, flat:lines.join(' ')};
}
const jPrivate = /https?:\/\/\S+|\S+@\S+\.\S+|(?:0|\+82[-. ]?)\d{1,2}[-. ]?\d{3,4}[-. ]?\d{4}/gi;
function jTok(s) {
  const out = [], memo = new Map();
  s.toLowerCase().replace(jPrivate,' ').split('\n').forEach((line,at) => {
    for (const raw of line.match(/[a-z가-힣]+/g) || []) {
      if (!memo.has(raw)) {
        const w = raw.slice(0,coreLen(raw)).replace(/^(.{2,}?)(?:에서도|들한테|는|하기로|했음|해야)$/,'$1');
        memo.set(raw, jStop.has(raw) || jStop.has(w) || (w.length === 1 && !ONE.has(w)) ||
          /기로$/.test(raw) || (raw === w && /[다요음함기게]$/.test(w) && !known(w)) ? '' : w);
      }
      const w = memo.get(raw);
      if (w) out.push({w,at,raw});
    }
  });
  return out;
}
const jInc = (m,w,n=1) => m.set(w,(m.get(w)||0)+n);
function jPhr(ts) {
  const m = new Map();
  ts.forEach(({w,at},i) => { if (ts[i-1]?.at === at) jInc(m,ts[i-1].w+' '+w); });
  return m;
}
const jWeek = '일월화수목금토';
function jDate(v) {
  const d = new Date(TODAY+'T00:00:00Z'), a = v.match(/(\d+)(?:월\s*|\/)(\d+)/);
  if (a) {
    d.setUTCMonth(+a[1]-1,+a[2]);
    if (d.getUTCMonth()+1 !== +a[1] || d.getUTCDate() !== +a[2]) return null;
  } else {
    const rel = ['오늘','내일','모레','글피'].indexOf(v), week = /^(다다음|다음|이번)/.exec(v);
    const diff = jWeek.indexOf(v.replace(/요일$/,'').slice(-1))-d.getUTCDay();
    d.setUTCDate(d.getUTCDate() + (rel >= 0 ? rel : week ? diff+({이번:0,다음:7,다다음:14})[week[1]] : (diff+7)%7));
  }
  return d.toISOString().slice(0,10) === TODAY ? '' : (d.getUTCMonth()+1)+'/'+d.getUTCDate()+'('+jWeek[d.getUTCDay()]+')';
}
const jRole = /^(집사님?|권사님?|장로님?|목사님?|전도사님?|간사님?|선생님?|형제|자매|팀장|과장|대리|학생|님|씨)$/;
const jSurname = /^(?:남궁|황보|제갈|선우|독고|사공|[김이박최정강조윤장임한오서신권황안송류전홍고문양손배백허유남심노하곽성차주우구민나진지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모탁국어은편용예봉경사부])/;
function jPeople(p,e,idx) {
  const out = [];
  p.lines.forEach((s,line) => {
    const near = [...e.phone,...e.mail].some(x=>x.line===line || x.line===line+1);
    if (!near && !/이름|성명|담당|님|씨|집사|권사|장로|목사|전도사|간사|선생|형제|자매|팀장|과장|대리|학생/.test(s)) return;
    for (const m of s.matchAll(/(?:^|[\s:])([가-힣]\s+[가-힣]{2,3}|[가-힣]{2,7})(?=\s|$|\d)/g)) {
      const start = m.index+m[0].length-m[1].length, end = start+m[1].length;
      const attached = m[1].match(/^([가-힣]{2,4}?)(집사님|권사님|목사님|장로님|님|씨)$/);
      const next = s.slice(end).trim().split(/\s/)[0], title = attached?.[2] || (jRole.test(next)?next:'');
      const v = (attached?.[1]||m[1]).replace(/\s/g,'').replace(/^(.{2,})(?:은|는|을|를|에게)$/,'$1');
      if (v.length>4 || /요일$|^전화번호$/.test(v) || jRole.test(v)) continue;
      const field = /(?:이름|성명|담당자?)\s*:?\s*$/.test(s.slice(0,start));
      const conf = (title ? 0.5 : 0)+(near ? 0.4 : 0)+(field ? 0.6 : 0)+(jSurname.test(v)&&v.length===3 ? 0.2 : 0)
        +(idx?.ppl.has(v) ? 0.3 : 0)-(jStop.has(v)||KNOUN.has(v)||MODERN.has(v) ? 0.6 : 0)-(idx?.names.has(v) ? 0.4 : 0);
      if (conf>=.6) out.push({v,title,line,s:start,e:end,conf:Math.min(1,conf)});
    }
  });
  return out.sort((a,b)=>b.conf-a.conf);
}
function jEnt(p,idx) {
  const e = {phone:[],mail:[],money:[],dates:[],times:[],refs:[],urls:[],addr:[],org:[]};
  p.lines.forEach((s,line)=>{
    const scan = (k,re,conf,fn) => {
      for (const m of s.matchAll(re)) {
        const x = {v:m[0],s:m.index,e:m.index+m[0].length,line,conf};
        if (!fn || fn(x)!==false) e[k].push(x);
      }
    };
    scan('phone',/(?:0|\+82[-. ]?)\d{1,2}[-. ]?\d{3,4}[-. ]?\d{4}/g,1);
    scan('mail',/\S+@\S+\.\S+/g,1);
    scan('urls',/https?:\/\/\S+/gi,1,x=>{
      const host = x.v.split('/')[2].replace(/^www\./i,'');
      x.v = /(^|\.)(youtu\.be|youtube\.com)$/i.test(host)?'유튜브':host;
    });
    scan('money',/₩\s*[\d,]+|\d[\d,]*\s*(?:[만천]\s*원|원|만(?=\s|$))/g,.9,x=>{
      if (/만$/.test(x.v) && !/회비|원/.test(s)) return false;
      x.amount = +x.v.replace(/\D/g,'') * (/만/.test(x.v)?10000:/천/.test(x.v)?1000:1);
      return Number.isSafeInteger(x.amount);
    });
    scan('dates',/\d{1,2}(?:월\s*\d{1,2}일|\/\d{1,2})(?:\s*\([월화수목금토일]\))?|오늘|내일|모레|글피|(?:이번|다다음|다음)\s*주\s*[월화수목금토일](?:요일)?|[월화수목금토일]요일/g,.95,x=>{
      x.short=jDate(x.v);
      if (!/^\d/.test(x.v)) x.conf=x.v.length===3 && x.v.endsWith('요일') ? 0.6 : .85;
      return x.short!==null;
    });
    for (const r of refsIn(s)) e.refs.push({...r,v:refName(r),line,conf:1});
    scan('times',/(?:(?:오전|오후|새벽|아침|저녁|밤)\s*)?\d{1,2}(?:시(?:\s*\d{1,2}분|\s*반)?|:\d{2})/g,.9,x=>!e.refs.some(r=>r.line===line&&r.s<=x.s&&r.e>=x.e));
    scan('addr',/[가-힣]+[시도]\s+[가-힣]+[구군]|[가-힣\d]+[로길]\s?\d+/g,.7);
    scan('org',/[가-힣]{1,7}(?:위원회|교회|학교|[팀부회셀반국])(?=[은는이가을를의에\s:]|$)/g,.7);
  });
  e.ppl=jPeople(p,e,idx);
  return e;
}
const jEventWord = /약속|예약|방문|모임|면담|상담|심방|미팅|출발|도착/;
function jType(p,e) {
  const s=p.flat, has=re=>+re.test(s), count=re=>Math.min(3,new Set(s.match(re)).size);
  const visit=has(jEventWord), date=+!!e.dates.length;
  const scores={
    contact:3*!!e.phone.length+2*!!e.mail.length+1.5*!!(e.ppl[0]?.conf>=.8)+2*has(/연락처|전화번호|번호|명함|주소록/)+.5*(p.lines.length<=6)-date*visit,
    meeting:2*has(/회의|미팅|모임 정리/)+count(/안건|결정|의결|참석|논의|건의/g)+(p.numbered.length?has(/담당|까지/):0),
    sermon:2.5*!!e.refs.length+count(/설교|본문|대지|적용|서론|결론|강해/g)+.5*has(/말씀|묵상/),
    event:2*date+1.5*!!e.times.length+1.5*visit,
    money:(e.money.length?Math.min(3.5,2+.5*e.money.length):0)+1.5*has(/회비|영수증|지출|결제|입금|송금|환불|견적|예산/),
    todo:p.tasks.length>=3?2:0, prayer:3*has(/기도\s?제목/)+Math.min(2,.7*p.lines.filter(l=>/위해$/.test(l)).length),
    link:e.urls.length?2+1.5*(s.replace(/https?:\/\/\S+/gi,'').trim().length<20):0,
    shop:2*has(/마트|장보기|사올 것/)+2*(p.lines.filter(l=>/^[가-힣]{2,7}$/.test(l)).length>=4)
  };
  const a=Object.entries(scores).map(([k,v])=>({k,p:v/(v+2.5)}));
  a.push({k:'note',p:.35});
  a.sort((x,y)=>y.p-x.p);
  const prefer=(k,over)=>{const i=a.findIndex(x=>x.k===k); if(a[0].k===over && a[i].p>.5) a.unshift(...a.splice(i,1));};
  prefer('event','contact'); prefer('meeting','money'); if (/안건/.test(s)) prefer('meeting','event');
  return a;
}
const jTop = (m,n)=>new Map([...m].sort((a,b)=>b[1]-a[1]).slice(0,n));
const jIdf = (idx,w)=>Math.log((idx.N+1)/((idx.df.get(w)||0)+.5));
const jEntities = e=>new Set([...e.org,...e.ppl].map(x=>x.v).concat(e.refs.map(x=>'book'+x.b)));
const jDay = s=>Math.floor(Date.parse(String(s).slice(0,10))/86400000);
const jFeatures = new WeakMap();
let jIndex;
function jFeature(t) {
  const p=jPrep(t), e=jEnt(p), ts=jTok(p.lines.join('\n')), tf=new Map();
  for (const {w} of ts) jInc(tf,w);
  return {tf:jTop(tf,60),phr:jPhr(ts),type:jType(p,e)[0].k,ent:jEntities(e),ppl:e.ppl.filter(x=>x.conf>.8).map(x=>x.v)};
}
function jVector(tf,idx) {
  const vec=new Map();
  let sum=0;
  for (const [w,f] of tf) { const v=f*jIdf(idx,w); vec.set(w,v); sum+=v*v; }
  for (const [w,v] of vec) vec.set(w,v/Math.sqrt(sum));
  return vec;
}
function jIdx(skip) {
  const books=S.nbs.filter(b=>!b.f&&!isArc(b));
  const sig=JSON.stringify(books.map(b=>[b.id,b.n,pathOf(b)]));
  const rows=S.notes.filter(m=>m.nb && m.id!==skip);
  if (jIndex?.sig===sig && books.every(b=>jIndex.nb.get(b.id)?.b===b) && rows.length===jIndex.src.length && rows.every((m,i)=>{
    const a=jIndex.src[i];
    return a.ls===m.vs?.[0]?.ls && a.up===m.up && a.nb===m.nb && a.title===m.title && a.k===m.k && a.date===m.date;
  })) return jIndex;
  const idx={sig,src:[],N:0,df:new Map(),nb:new Map(),names:new Set(books.map(b=>b.n)),ppl:new Set(),phr:new Set(),type:new Map(),titles:new Set()};
  for (const b of books) idx.nb.set(b.id,{b,tf:new Map(),type:new Map(),ent:new Set(),docs:[],titles:[],last:-Infinity});
  const shared=new Map(), vectors=new Map();
  for (const m of rows) {
    const ls=m.vs?.[0]?.ls, r=idx.nb.get(m.nb);
    idx.src.push({ls,up:m.up,nb:m.nb,title:m.title,date:m.date,k:m.k});
    if (!r) continue;
    const title=m.title||'', label=jT(title)?.n ?? title;
    let f=jFeatures.get(ls);
    if (!f || f.label!==label || f.up!==m.up) {
      const t=label+'\n'+(ls?jBody(ls).slice(0,4000):'');
      if (!shared.has(t)) shared.set(t,jFeature(t));
      f={label,up:m.up,data:shared.get(t)};
      if (ls) jFeatures.set(ls,f);
    }
    const d=f.data, k=m.k==='ser0'?'sermon':d.type;
    idx.N++; jInc(idx.type,k); jInc(r.type,k); r.docs.push(d);
    for (const [w,n] of d.tf) { jInc(idx.df,w); jInc(r.tf,w,n); }
    for (const w of d.phr.keys()) idx.phr.add(w);
    for (const w of d.ent) r.ent.add(w);
    for (const w of d.ppl) idx.ppl.add(w);
    const day=Math.max(jDay(m.up)||-Infinity,jDay(m.date)||-Infinity);
    r.last=Math.max(r.last,day);
    if (label) r.titles.push({label,day});
    idx.titles.add(title);
  }
  const freq=[...idx.df.values()].sort((a,b)=>b-a);
  idx.common=Math.max(2,freq[Math.floor(freq.length*.2)]||0);
  for (const r of idx.nb.values()) {
    r.center=jVector(jTop(r.tf,120),idx);
    r.vec=[...new Set(r.docs)].map(d=>{
      if (!vectors.has(d)) vectors.set(d,jVector(d.tf,idx));
      return vectors.get(d);
    });
    r.titles=r.titles.sort((a,b)=>b.day-a.day).slice(0,20).map(x=>x.label);
  }
  return jIndex=idx;
}
function jKeys(ts,idx,e) {
  const scores=new Map(), entities=jEntities(e), phrases=jPhr(ts);
  for (const [i,{w,at}] of ts.entries()) {
    const pos=at===0?1.5:at===1?1.2:1;
    const add=(key,score)=>{
      if (!scores.has(key)) scores.set(key,{w:key,i,score:0});
      scores.get(key).score+=pos*score;
    };
    add(w,jIdf(idx,w)*(entities.has(w)?1.2:1));
    if (ts[i+1]?.at===at) {
      const pair=w+' '+ts[i+1].w;
      if (phrases.get(pair)>1 || idx.phr.has(pair)) add(pair,1.3*(jIdf(idx,w)+jIdf(idx,ts[i+1].w)));
    }
  }
  return [...scores.values()].sort((a,b)=>b.score-a.score);
}
function jPattern(s) {
  return {sep:s.includes(' · ')?' · ':s.includes(' - ')?' - ':' ',end:s.match(/(회의|설교|연락처)$/)?.[1]||''};
}
function jStyle(r) {
  if (r && S.sg?.t?.[r.b.id]) return S.sg.t[r.b.id];
  if (!r || r.titles.length<5) return {sep:' · ',end:''};
  const sep=new Map(), end=new Map();
  for (const t of r.titles) {const a=jPattern(t); jInc(sep,a.sep); jInc(end,a.end);}
  const best=m=>jTop(m,1).keys().next().value;
  return {sep:best(sep),end:best(end)};
}
function jTidy(s) {
  const v=s.replace(jPrivate,'').replace(/\(\s*\)/g,'').trim().replace(/[.。]+$/,'').replace(/(?:해야\s*함|할 것|하기|합니다|했음|(?<!모)임|요)$/,'').trim().replace(/\s+/g,' ');
  return v.length<=24?v:v.slice(0,25).replace(/\s*\S*$/,'');
}
function jWon(n) {
  const a=Math.floor(n/10000), b=n%10000;
  return (a?a+'만 ':'')+(b||!a?b.toLocaleString('en-US'):'')+'원';
}
function jTitleCands(p,e,types,ts,idx,style) {
  const out=[], keys=jKeys(ts,idx,e), first=p.lines[0]||'', who=e.ppl[0], org=e.org[0]?.v;
  const field=re=>p.lines.map(s=>s.match(re)?.[1]).find(Boolean);
  const add=(g,s,q=1,floor=0)=>{
    const n=jTidy(s), k=g.split('.')[0];
    if (!n || /@|https?:|\d{7}/i.test(n)) return;
    const prob=Math.max(floor,types.find(t=>t.k===k).p);
    const specific=[...e.ppl,...e.org,...e.refs].some(x=>n.includes(x.v)) ||
      (k==='event' && e.dates.length) || (k==='money' && e.money.length) ||
      keys.some(x=>n.includes(x.w) && (idx.df.get(x.w)||0)<idx.common) ||
      (k==='meeting' && (p.numbered.length || /^안건/m.test(p.lines.join('\n')))) || k==='note' && ts.length>=2;
    out.push({n,g,q,prob,specific});
  };
  const key=keys[0]?.w;
  if (types[0].k!=='event' && (who||org) && (e.phone.length||e.mail.length||/연락처|명함|전화번호/.test(p.flat)))
    add('contact.name',(who?[who.v,who.title].filter(Boolean).join(' '):org)+' 연락처',who?1:.8);
  const agenda=field(/^안건\s*:\s*(.+)/);
  if (agenda || /회의|미팅|논의|의결/.test(p.flat)) {
    const a=agenda||p.numbered[0]||keys.find(x=>!/회의|미팅/.test(x.w))?.w;
    if (a) add('meeting.agenda',jTidy(a)+(p.numbered.length>2?' 외 '+(p.numbered.length-1)+'건':'')+' 회의',agenda||p.numbered.length?1:.8);
  }
  if (e.refs.length) {
    const ref=e.refs[0], topic=field(/^(?:설교 제목|제목|주제)\s*:\s*(.+)/)||field(/[—–]\s*(.+)$/)
      || keys.find(x=>ts[x.i].at!==ref.line && !/주일|설교|말씀/.test(x.w))?.w;
    add('sermon.ref',ref.v+(topic?style.sep+topic+(style.end==='설교'?' 설교':''):' 설교'));
  }
  const event=p.flat.match(jEventWord)?.[0];
  if (event && !(agenda && types[0].k==='meeting') && (e.dates.length||e.times.length)) {
    let target=p.flat.split(event)[0];
    for (const x of [...e.dates,...e.times,...e.phone,...e.mail]) target=target.replace(x.v,' ');
    target=who?.v||org||target.trim().split(/\s+/).slice(-2).join(' ');
    const d=e.dates[0]?.short||'';
    if (target) {
      add('event.date',[d,target,event].join(' '));
      if (e.times.length) add('event.time',[d,e.times[0].v,target,event].join(' '),.8);
    }
  }
  if (e.money.length && types[0].k!=='meeting') {
    const m=e.money[0], item=p.lines[m.line].slice(0,m.s).trim().replace(/:$/,'').split(/\s+/).slice(-2).join(' ');
    if (item) add('money.sum',item+(e.money.length>1?' 외 ':' ')+jWon(e.money.reduce((v,x)=>v+x.amount,0)));
  }
  if (p.tasks.length>=3 && !/회의|안건/.test(p.flat)) add('todo.list',jTidy(p.tasks[0])+' 할 일 '+p.tasks.length);
  if (/기도\s?제목|위해$/.test(p.flat)) {
    const target=who?.v||org||keys.find(x=>x.w!=='기도')?.w;
    if (target) add('prayer.target',target+' 기도 제목');
  }
  if (e.urls.length) add('link.host',e.urls[0].v+' '+ts.slice(0,2).map(x=>x.w).join(' '));
  const items=p.lines.filter(l=>/^[가-힣]{2,7}$/.test(l)&&!/마트|장보기/.test(l));
  if (items.length>=4 && !p.tasks.length) add('shop.list','장보기 '+items.length+'가지');
  /* 보통 글의 기본 확률만으로는 반복 구도 문턱을 넘지 못하므로 구조 단서를 더한다. */
  if (!out.length && !e.phone.length && !e.mail.length && ts.length>=2) {
    const pair=[...jPhr(ts)].find(([,n])=>n>=2);
    const head=ts.filter(x=>x.at===0);
    if (pair) add('note.keys',pair[0],.6,.9);
    else if (head.length>=2 && !/[.:!?]|[다요]$/.test(first))
      add('note.head',head.slice(0,/기로$/.test(first)?2:4).map(x=>x.w).join(' '),.6,.8);
    else if (key && keys[1] && keys[1].score>2)
      add('note.keys',keys.slice(0,2).sort((a,b)=>a.i-b.i).map(x=>x.w).join(' '),.6,.75);
  }
  return out;
}
function jTitleScore(x,idx) {
  const [shown,accepted]=S.sg?.g?.[x.g]||[0,0], len=x.n.length;
  const size=len<2||len>24?0:len<4 ? 0.7 : len<=16?1:.85;
  const duplicate=idx.titles.has(x.n)||idx.titles.has(jMD()+' '+x.n);
  return Math.min(1,x.prob*x.q*(.6+.8*(accepted+1)/(shown+2))*size*(x.specific?1.1:.9))-(duplicate ? 0.1 : 0);
}
function jGate(a,kind) {
  const book=kind==='book', top=a[0];
  if (!top || top.c<(book ? 0.30 : .45)) return [];
  const strong=top.c>=.7 && top.c-(a[1]?.c||0)>=.25;
  return a.filter(x=>book?x.c>=.15||x.s>=top.s-1:x.c>=.45).slice(0,strong?(book?1:2):3);
}
const jWeight=(cell,day)=>Array.isArray(cell)?cell[0]*Math.pow(.5,Math.max(0,day-cell[1])/60):0;
function jSignals(t,idx) {
  const p=jPrep(t), e=jEnt(p,idx), ts=jTok(p.lines.join('\n')), types=jType(p,e);
  const people=new Set(e.ppl.map(x=>x.v)), tf=new Map();
  for (const {w} of ts) jInc(tf,w);
  const words=jKeys(ts,idx,e).map(x=>x.w).filter(w=>!w.includes(' ')&&!people.has(w)&&!idx.ppl.has(w)
    && !e.ppl.some(x=>x.v.includes(w)||w.includes(x.v)) && !Object.hasOwn(Object.prototype,w)).slice(0,8);
  return {p,e,ts,types,tf,words,hash:jHash([...words].sort().join('|'))};
}
function jBookScore(q,idx,learn=S.sg,day=jDay(TODAY)) {
  const {p,e,types,tf,words,hash}=q, vec=jVector(tf,idx), entities=jEntities(e), {k,p:prob}=types[0];
  const rows=[], prior=(m,n)=>((m.get(k)||0)+.5)/(n+types.length*.5);
  const cosine=v=>{let dot=0; for(const [w,f] of vec) dot+=f*(v.get(w)||0); return dot;};
  const match=s=>{
    if (!s) return 0;
    const a=jTok(s), exact=p.flat.toLowerCase().includes(s.toLowerCase());
    const ratio=exact?1:a.length?a.filter(x=>tf.has(x.w)).length/a.length:0;
    return ratio*(a.length && a.every(x=>(idx.df.get(x.w)||0)>=idx.common) ? 0.5 : 1);
  };
  const reject=new Map();
  for (const [d,id,h] of learn?.r||[]) if (day-d<=30 && h===hash) jInc(reject,id);
  for (const [id,r] of idx.nb) {
    const b=r.b;
    /* 빈 주소록과 설교 노트북도 전화·구절로 찾는다. 본문 벡터에는 분류명을 넣지 않는다. */
    const alias=(e.phone.length||e.mail.length)&&/주소록|연락처/.test(b.n) || e.refs.length&&/설교|강해/.test(b.n) || e.money.length&&/가계부|지출/.test(b.n);
    const name=Math.max(match(b.n),.5*match(pathOf(b)),alias?1:0);
    let near=0;
    for (const v of r.vec) near=Math.max(near,cosine(v));
    const text=(near+cosine(r.center))*.5*(tf.size<3 ? 0.6 : 1);
    const ent=Math.min(1,[...entities].filter(w=>r.ent.has(w)).length*.5);
    const type=prob<.5?0:Math.max(0,Math.min(1,(prior(r.type,r.docs.length)/prior(idx.type,idx.N)-1)/3));
    const rec=Math.exp(-Math.max(0,day-r.last)/14);
    const learned=Math.tanh(words.reduce((v,w)=>v+jWeight(learn?.w?.[w]?.[id],day),0)/3);
    const rej=Math.min(1,(reject.get(id)||0)/2);
    if (name<.5 && text<.20 && !ent && learned<.3) continue;
    /* 직접 세 번 이상 지정한 낱말은 짧은 글에서도 최근성 없이 문턱을 넘게 한다. */
    const manual=words.some(w=>jWeight(learn?.w?.[w]?.[id],day)>=4.5);
    const s=3*name+2.5*text+1.5*ent+type+.6*rec+1.5*learned-2*rej+(manual ? 0.8 : 0);
    rows.push({b,s,rej});
  }
  const base=tf.size>=5?1.6:tf.size>=3?2:2.6;
  const total=rows.reduce((sum,x)=>sum+Math.exp(x.s/.7),Math.exp(base/.7));
  for (const x of rows) x.c=Math.exp(x.s/.7)/total;
  return rows.sort((a,b)=>b.s-a.s);
}
function jSuggest(n,t) {
  const idx=jIdx(n?.id), q=jSignals(t,idx), {p,e,types,ts}=q;
  const label=jT(n?.title)?.n;
  const rows=jBookScore(label?jSignals(label+'\n'+t,idx):q,idx), books=jGate(rows,'book');
  const style=jStyle(idx.nb.get(n?.nb || (books[0]?.c>=.5?books[0].b.id:null)));
  const a=jTitleCands(p,e,types,ts,idx,style).map(x=>({n:x.n,g:x.g,c:jTitleScore(x,idx)})).sort((a,b)=>b.c-a.c);
  const unique=[], norm=s=>s.replace(/[\s·-]/g,'');
  for (const x of a) {
    const v=norm(x.n), i=unique.findIndex(y=>norm(y.n).includes(v)||v.includes(norm(y.n)));
    if (i<0) unique.push(x);
    else if (x.c>=.45 && x.c>=unique[i].c-.1 && v.length>norm(unique[i].n).length) unique[i]=x;
  }
  return {titles:jGate(unique.sort((a,b)=>b.c-a.c),'title'),books,why:{types,rows,words:q.words,hash:q.hash}};
}
function jNames(t) { return jSuggest(null,t).titles.map(({n})=>({n})); }
function jBooks(n,t) { return jSuggest(n,t).books.map(x=>x.b); }
function jLimit(sg,day) {
  sg.r=sg.r.filter(([d])=>day-d<=30).slice(-200);
  const rank=Object.entries(sg.w).map(([w,m])=>[w,Math.max(...Object.values(m).map(c=>Math.abs(jWeight(c,day))))]).sort((a,b)=>b[1]-a[1]);
  while (rank.length>1500) delete sg.w[rank.pop()[0]];
  const enc=new TextEncoder();
  while (enc.encode(JSON.stringify(sg)).length>65536) {
    if (rank.length) { for(let i=0;i<20&&rank.length;i++) delete sg.w[rank.pop()[0]]; }
    else if (sg.r.length) sg.r.splice(0,20);
    else if (Object.keys(sg.t).length) delete sg.t[Object.keys(sg.t)[0]];
    else break;
  }
}
function jLearn({kind,id,shown,g,title,day=jDay(TODAY)}) {
  const prev=S.sg, sg=prev?JSON.parse(JSON.stringify(prev)):{v:1,g:{},w:{},r:[],t:{}};
  if (kind==='title'||kind==='edit') {
    for (const key of new Set(shown.titles.map(x=>x.g))) {
      const stats=sg.g[key] ||= [0,0];
      stats[0]++; if (key===g) stats[1]++;
    }
    if (kind==='edit' && id) sg.t[id]=jPattern(title);
  } else {
    const adjust=(book,amount,reject)=>{
      if (!book || Object.hasOwn(Object.prototype,book)) return;
      for (const w of shown.why.words) {
        const m=sg.w[w] ||= {};
        m[book]=[Math.max(-3,Math.min(6,jWeight(m[book],day)+amount)),day];
      }
      if (reject) sg.r.push([day,book,shown.why.hash]);
    };
    if (id) adjust(id,kind==='manual'?1.5:1,false);
    for (const {b} of shown.books) if (b.id!==id) adjust(b.id,kind==='book'?-.3:-.7,kind!=='book');
  }
  jLimit(sg,day);
  S.sg=sg;
  return ()=>{ if (S.sg===sg) S.sg=prev; };
}
/* ---------- 번호 묶음 ---------- */
const jSt = (x, all) => { if (x.l.q) return x.l.q; const c = all.filter(y => !y.top && y.i > x.i && y.i < x.e); return c.length && c.every(y => y.l.q === '1') ? '1' : ''; };
function jSum(ls = L()) { const it = items(ls), t = it.filter(x => x.top).map(x => ({...x, st:jSt(x, it)})), g = f => t.filter(f); return {it, t, left:g(x => !/[1ml]/.test(x.st)), fresh:g(x => !x.st), sent:g(x => x.st === 's'), done:g(x => x.st === '1'), later:g(x => x.st === 'l'), moved:g(x => x.st === 'm')}; }
const jOn = (n, s) => n.k !== 'dic' && s.t.length > 0 && (s.t.length > 1 && n.k === 'etc' || s.it.some(x => x.l.q));
const jMain = s => s.fresh.length && s.sent.length ? ['새로 적은', s.fresh] : s.left.length && !s.fresh.length ? ['남은', s.left, ' 다시'] : ['남은', s.left];
// 고른 항목의 줄들. 번호는 노트의 번호 그대로라 '3번'이 어디서나 3번이다. 끝난 아래 번호와 나만 보는 메모는 빠지고, 항목이 딸린 제목은 따라간다
function jLines(set, ls, rest) {
  const it = items(ls), K = new Set(), drop = new Set(); it.filter(x => !x.top && x.l.q === '1' && !set.some(s => s.st === '1' && x.i > s.i && x.i < s.e)).forEach(x => { for (let i = x.i; i < x.e; i++) drop.add(i); }); set.forEach(x => { for (let i = x.i; i < x.e; i++) if (!drop.has(i)) K.add(i); });
  const hs = heads(ls); set.forEach(x => { let d = 9; for (let k = hs.length - 1; k >= 0; k--) if (hs[k].i < x.i && hs[k].d < d) { K.add(hs[k].i); d = hs[k].d; } }); if (rest) ls.forEach((l, i) => { if (!it.some(x => i >= x.i && i < x.e) && l.t.trim() && !isHead(l)) K.add(i); });
  return ls.map((l, i) => ({l:l.x === 'ai' && l.g.k === 'lk' && l.g.tx !== undefined ? {...ln(toPlain([l]), undefined, {lv:l.lv || 0}), i:l.i} : l, i})).filter(({l, i}) => K.has(i) && l.x !== 'memo' && !(l.x === 'ai' && !(l.g && l.g.vw)) && (l.t.trim() || atom(l)));
}
function jText(rows, ls, title) {
  const o = [], im = []; let at = ''; const top = i => { const k = itemAt(ls, i); let j = k; while (j >= 0 && numPath(ls, j).includes('-')) { let p = j - 1; while (p >= 0 && !(ls[p].b === 5 && ls[p].lv < ls[j].lv)) p--; j = p; } return j; }; let was = -2;
  rows.forEach(({l, i}) => { const t = top(i), T = '   '; if (o.length && (t !== was || isHead(l))) o.push(''); was = t; if (l.x === 'img') { const no = numPath(ls, itemAt(ls, i)) || ''; im.push({g:l.g, no}); o.push(T.repeat(Math.max(1, l.lv)) + `(캡처 ${im.length}${l.g.cap ? ': ' + l.g.cap : ''})`); return; } if (l.x === 'ai') { l.g.ls.forEach(x => o.push(T + x.t)); return; } if (l.x === 'tb') { ttRows(l.g, 'dot').forEach(x => o.push(T + '• ' + x.t)); return; } if (l.x === 'hr') return; o.push(T.repeat(l.lv) + (l.b ? glyph(l, i, ls) + ' ' : '') + jU(l)); });
  return {t:(title ? title + '\n\n' : '') + o.join('\n'), im};
}
// 글로만 받는 곳에서도 링크의 주소가 남게: 글 뒤에 주소를 붙인다
const jU = l => runs(l.t, l.m).map(([t, m]) => { const u = un(m).u; return t === LGC && ytU(u) ? u : u && /^https?:/.test(u) && !t.includes(u) && u !== 'https://' + t.trim() ? `${t} ${u}` : t; }).join('');
function jClip(p) { let ok = false; const f = e => { e.stopImmediatePropagation(); e.clipboardData.setData('text/plain', p); e.preventDefault(); }; document.addEventListener('copy', f, true); try { ok = document.execCommand('copy'); } catch (_) {} document.removeEventListener('copy', f, true); return !ok && navigator.clipboard ? navigator.clipboard.writeText(p).then(() => true, () => false) : Promise.resolve(ok); }
const jNo = () => toast('복사가 막혀 있어요\n글을 끌어서 복사해 주세요');
function jMark(ids, q, sub) { push(); const o = cl(L()), it = items(o); ids.forEach(id => { const x = it.find(x => x.l.i === id); if (!x) return; o[x.i].q = q; if (sub) it.forEach(y => { if (y.i > x.i && y.i < x.e && y.l.q !== '1') o[y.i].q = q; }); }); vr().ls = o; patch(); after(); renderJb(); }
async function jCopy(set, keep) {
  if (S.edit) endEdit(); if (!set.length) { toast('남은 번호가 없어요'); return; } const ls = L(), s = jSum(ls), r = jText(jLines(set, ls, !s.sent.length && !s.done.length && set.length === s.t.length), ls, nameOf(nt())), ids = set.map(x => x.l.i); if (!await jClip(r.t)) { jNo(); return; }
  if (!keep) jMark(set.filter(x => x.st !== '1').map(x => x.l.i), 's', 1); if (r.im.length) { sheet({k:'jcap', im:r.im, n:ids.length, t:r.t}); return; } toast(`${ids.length}개를 복사했어요${keep ? '' : '\n보냄으로 표시했어요'}`, keep ? undefined : ['되돌리기', () => { undo(); renderJb(); }]);
}
// 캡처 여러 장을 번호를 붙여 한 장으로: 붙여 넣기 한 번이면 되게
async function jComp(im) {
  const cs = []; for (const x of im) { const p = PIC[x.g.p]; if (!p) continue; const i = new Image(); i.src = p.u; try { await i.decode(); } catch (_) { continue; } const [W, H] = pAsp(x.g), t = document.createElement('canvas'); t.width = W; t.height = H; const c = t.getContext('2d'); c.translate(W / 2, H / 2); c.rotate(x.g.rt * Math.PI / 2); c.drawImage(i, -p.w / 2, -p.h / 2, p.w, p.h); const [a, b, w, h] = x.g.cr, k = Math.min(900 / (h * H), 1300 / (w * W), 2); cs.push({t, no:x.no, s:[a * W, b * H, w * W, h * H], w:Math.round(w * W * k), h:Math.round(h * H * k)}); }
  if (!cs.length) return null; const G = 40, LB = 62, rows = [[]]; let w = 0; cs.forEach(c => { if (w && w + c.w > 1700) { rows.push([]); w = 0; } rows[rows.length - 1].push(c); w += c.w + G; }); const W = Math.max(...rows.map(r => r.reduce((n, c) => n + c.w + G, G))), hs = rows.map(r => Math.max(...r.map(c => c.h)) + LB + G), o = document.createElement('canvas'); o.width = W; o.height = hs.reduce((a, b) => a + b, G / 2); const x = o.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); let y = G / 2; rows.forEach((r, k) => { let X = G; r.forEach((c, j) => { x.fillStyle = '#1c1d21'; x.font = '700 34px -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif'; x.fillText(`캡처 ${cs.indexOf(c) + 1}${c.no ? `  (${c.no}번)` : ''}`, X, y + 42); x.drawImage(c.t, ...c.s, X, y + LB, c.w, c.h); x.strokeStyle = '#d5d7dc'; x.lineWidth = 2; x.strokeRect(X, y + LB, c.w, c.h); X += c.w + G; }); y += hs[k]; }); return new Promise(r => o.toBlob(r, 'image/png'));
}
SH.jcap = o => ['캡처도 보내기', `<div class="jcs"><span>${I('check', 's')}글은 복사했어요. 받는 곳에 붙여 넣으세요</span><span><i>2</i>돌아와서 아래 단추를 누르고, 이어서 붙여 넣으세요</span></div><div class="jcg">${o.im.map((x, k) => `<div><b>캡처 ${k + 1}${x.no ? `<small>${x.no}번</small>` : ''}</b>${picHtml({g:{...x.g, w:100, cap:''}})}</div>`).join('')}</div>`, `${TOUCH ? '<button class="btn sec" data-act="jcShare">글과 함께 공유</button>' : '<button class="btn sec" data-act="jcSave">파일로 받기</button>'}<button class="btn pri" data-act="jcCopy">${o.im.length > 1 ? `캡처 ${o.im.length}장을 한 장으로 복사` : '캡처 복사'}</button>`];
// 남은 것을 오늘 노트로: 같은 이름의 오늘 노트가 있으면 그 끝에, 없으면 새로. 옛 노트에는 '옮김'으로 남는다
function jMove(set) {
  if (S.edit) endEdit(); if (!set.length) { toast('남은 번호가 없어요'); return; } const c = nt(), x = jT(c.title), name = x ? x.n : c.title.trim(), ls = L(), rows = jLines(set, ls), was = ls, add = []; rows.forEach(({l, i}, k) => { if (k && (l.b === 5 && !l.lv || isHead(l))) add.push(ln('')); add.push({...l, i:newId(), q:l.b === 5 && l.q === 's' ? '' : l.q, ...(l.g ? {g:{...l.g}} : {})}); });
  const to = !(x && x.d === jMD()) && S.notes.filter(n => { const y = jT(n.title); return n.id !== c.id && y && y.d === jMD() && y.n === name; }).sort((a, b) => jT(b.title).k - jT(a.title).k)[0]; jMark(set.map(x => x.l.i), 'm', 1); let old = null, n = to;
  if (n) { old = n.vs[0].ls; const e = cl(old); while (e.length > 1 && !e[e.length - 1].t.trim() && !atom(e[e.length - 1])) e.pop(); n.vs[0].ls = [...e, ln(''), ...add]; } else { n = {id:noteId(), k:c.k === 'etc' ? 'etc' : c.k, kd:c.kd, day:'', date:TODAY, nb:c.nb, up:jNow(), title:jName(name), en:'', ref:'', vs:[{n:'원본', ls:add}]}; S.notes.push(n); }
  n.up = jNow(); const cv = S.v; openNote(n.id); renderSide(); save(); toast(`${set.length}개를 옮겨 왔어요\n전 노트에는 ‘옮김’으로 남아요`, ['되돌리기', () => { if (old) n.vs[0].ls = old; else { GONE.push('n_' + n.id); S.notes = S.notes.filter(y => y !== n); } c.vs[cv].ls = was; openNote(c.id); renderSide(); save(); }]);
}
const jLM = (i, l) => { if (l.b !== 5) return []; const ls = L(), it = items(ls), x = it.find(x => x.i === i); if (!x) return []; const set = [{...x, st:l.q}], go = q => () => jMark([l.i], q); return [['check', l.q === '1' ? '다시 남은 일로' : '끝냄', go(l.q === '1' ? '' : '1'), '⌥Enter'], ['later', l.q === 'l' ? '나중에 풀기' : '나중에 하기', go(l.q === 'l' ? '' : 'l')], l.q === 's' && ['undo', '보냄 표시 지우기', go('')], ['send', '이 번호만 복사', () => jCopy(set)], x.top && ['carry', '이 번호를 오늘 노트로', () => jMove(set)], numLb(i) && ['nre', numLb(i), () => numRe(i), '⇧⌥R']]; };
/* ---------- 구역과 미정 ---------- */
const UD = /미정|확인\s?필요|확인\s?중|확인해야|확인할 것|\?{2,}/g;
// 뒤에 '>>' 로 정해진 것을 적은 줄은 정해진 것으로 본다
const jUd = ls => { const o = []; let h = null; ls.forEach((l, i) => { if (isHead(l)) h = l; if (atom(l) || !l.t) return; UD.lastIndex = 0; let m; while ((m = UD.exec(l.t))) if (!/\s>{1,2}\s/.test(l.t.slice(m.index)) && !(l.b === 5 && /[1m]/.test(l.q || ''))) o.push({i, l, s:m.index, e:m.index + m[0].length, h:h && h !== l ? h.t.replace(/^\s*[<[]|[>\]]\s*$/g, '') : ''}); }); return o; };
const jUdT = x => esc(x.l.t.slice(0, x.s)) + `<mark class="jm">${esc(x.l.t.slice(x.s, x.e))}</mark>` + esc(x.l.t.slice(x.e)), jKey = x => `${x.l.i}|${x.s}|${x.e}`;
SH.jud = o => {
  const sw = seg('judA', [['0', '이 노트'], ['1', '모든 노트']], o.all ? '1' : '0'); if (o.all) { const r = S.notes.filter(n => n.k !== 'dic').map(n => ({n, u:jUd(n.vs[0].ls)})).filter(x => x.u.length).sort((a, b) => a.n.up < b.n.up ? 1 : -1); return ['정하지 않은 것', sw + (r.map(({n, u}) => `<h4 class="juh">${km(n)}<span>${esc(nameOf(n))}</span><em>${u.length}</em></h4>${u.map(x => `<button class="jua" data-act="goNoteL" data-id="${n.id}" data-l="${x.l.i}"><p>${jUdT(x)}</p>${x.h ? `<small>${esc(x.h)}</small>` : ''}</button>`).join('')}`).join('') || '<div class="mok">모두 정해졌어요</div>')]; }
  const u = jUd(L()); let p = null; return ['정하지 않은 것', sw + (u.map(x => { const h = x.h !== p ? `<h4 class="juh"><span>${esc(x.h || '맨 앞')}</span></h4>` : ''; p = x.h; const k = jKey(x); return `${h}<div class="jur"><p data-act="jumpX" data-l="${x.l.i}">${jUdT(x)}</p><div><input class="fld" data-ju="${k}" value="${esc((o.v || {})[k] || '')}" placeholder="정해지면 여기에" autocomplete="off" enterkeyhint="done" aria-label="정해진 것"><button class="btn sec" data-act="jUg" data-k="${k}">넣기</button></div></div>`; }).join('') || `<div class="mok">${I('check')}모두 정해졌어요</div>`)];
};
function jUg(k) { const o = S.sheet, v = ((o.v || {})[k] || '').trim(); if (!v) { toast('정해진 것을 써 주세요'); return; } const x = jUd(L()).find(x => jKey(x) === k); if (!x) return; push({a:[x.i, x.s], z:[x.i, x.s]}); const ls = cl(L()), l = ls[x.i], c = un(l.m[x.s]); l.t = l.t.slice(0, x.s) + v + l.t.slice(x.e); l.m = l.m.slice(0, x.s) + rep(mx({...c, u:''}), v.length) + l.m.slice(x.e); vr().ls = ls; delete o.v[k]; patch(); after(); renderJb(); drawSheet(); }
/* ---------- 보낼 글 ---------- */
const PF = {talk:'카톡처럼', para:'주보처럼', raw:'있는 그대로'}, PFs = {talk:'서식과 기호를 걷고, 문단 사이를 한 줄씩 띄워요', para:'끊어 쓴 줄을 이어 한 문단으로 만들어요', raw:'줄과 들여쓰기를 그대로 둬요'}, jKV = /^\s*[가-힣A-Za-z ]{1,8}\s?[:：]\s*\S/;
// 표는 한 행이 한 줄. 칸 사이는 점( · )이나 탭으로(S.sdt, HB 12/29 02:24). 빈 행은 빠지고, 점일 때는 빈 칸도 빠진다
XK.push('sdt'); XR.push(() => { S.sdt = 'dot'; }); if (!S.sdt) S.sdt = 'dot';
const jTb = (g, k) => g.r.map(r => { const c = r.map(x => x.t.replace(/\s*\n\s*/g, ' ').trim()); return c.some(Boolean) ? (k === 'tab' ? c : c.filter(Boolean)).join(k === 'tab' ? '\t' : ' · ') : ''; }).filter(Boolean).map(t => ({t, m:rep(PL, t.length), lv:0, x:'tr'}));
function jFmt(ls, f, tb) {
  const L1 = vwLs(ls).filter(l => l.x !== 'img').flatMap(l => l.x === 'tb' ? jTb(l.g, tb) : [l]), cut0 = t => t.replace(/^\n+|\s+$/g, ''); if (f === 'raw') return cut0(toPlain(L1)); const o = []; let p = ''; const fl = () => { if (p) o.push(p); p = ''; };
  L1.forEach((l, i) => { if (l.x === 'tr') { fl(); if (i && L1[i - 1].x !== 'tr' && o.length && o[o.length - 1]) o.push(''); o.push(l.t); if (L1[i + 1] && L1[i + 1].x !== 'tr') o.push(''); return; } const t = jU(l).trim(); if (l.x === 'hr' || !t) { fl(); if (o.length && o[o.length - 1]) o.push(''); return; } const H = isHead(l), b = l.b === 5 ? glyph(l, i, L1) + ' ' : l.b === 3 ? l.q + ' ' : l.b ? f === 'para' ? '· ' : l.lv ? '  - ' : '• ' : ''; if (H) { fl(); if (o.length && o[o.length - 1]) o.push(''); o.push(t); if (f === 'para') o.push(''); return; } if (f === 'para' && !b && !jKV.test(t)) { p += (p ? ' ' : '') + t; return; } fl(); o.push(b + t); }); fl();
  return cut0(o.join('\n').replace(/\n{3,}/g, '\n\n'));
}
const jHash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const jBase = o => outLs(o.ls || L()), jOut = o => { const c = jBase(o), t = jFmt(c.ls, S.pl[o.to].f, S.sdt); return {tb:c.ls.some(l => l.x === 'tb'), t:(o.tt && nt().title ? nt().title.trim() + '\n\n' : '') + t, n:c.n, im:c.ls.filter(l => l.x === 'img').length}; };
function jSend() { const s = S.edit ? sel() : null, ls = s && !flat(s) ? cut(L(), s) : null, n = nt(), last = (n.sent || []).slice(-1)[0]; if (!L().some(l => l.t.trim() || l.x === 'tb')) { toast('보낼 글이 없어요'); return; } if (S.edit) { S.last = sel(); endEdit(); } sheet({k:'snd', ls, to:Math.max(0, S.pl.findIndex(p => last && p.n === last.to)), tt:0}); }
SH.snd = o => { const r = jOut(o), P = S.pl[o.to], w = [jLeft(nt()).length && `지난번 날짜 ${jLeft(nt()).length}곳`, jUd(o.ls || L()).length && `미정 ${jUd(o.ls || L()).length}곳`].filter(Boolean); return ['보낼 글로 복사', `<div class="jpl">${S.pl.map((p, i) => `<button data-act="sndP" data-v="${i}" aria-pressed="${i === o.to}">${esc(p.n)}${i === o.to ? I('chev', 's') : ''}</button>`).join('')}<button data-act="plNew" aria-label="보낼 곳 더하기">${I('plus', 's')}</button></div><div class="lbl">${PFs[P.f]}</div>${r.tb ? `<div class="sdt"><span>표의 칸 사이</span>${seg('sndB', [['dot', '점'], ['tab', '탭']], S.sdt)}</div>` : ''}${w.length ? `<div class="jwn">${I('alert', 's')}<span>${w.join(', ')}이 아직 남아 있어요</span></div>` : ''}<div class="jpv">${esc(r.t).replace(/\n/g, '<br>')}</div><div class="lbl">${[...r.t].length}자${o.ls ? ', 고른 글만' : ''}${r.n ? `. ${outLs.w} ${r.n}개는 빠져요` : ''}${r.im ? `. 그림 ${r.im}장은 따로 보내세요` : ''}</div>${nt().title ? `<button class="opt" data-act="sndT" role="switch" aria-checked="${!!o.tt}"><span>제목도 넣기<small>${esc(nt().title)}</small></span><i class="sw"></i></button>` : ''}`, `<div class="sni">${TOUCH ? `<button data-act="sndSh" aria-label="공유">${I('send')}</button>` : ''}<button data-act="sndGo" aria-label="복사하고 보낸 때 남기기" ${tip('복사하고 보낸 때 남기기')}>${I('copy')}</button></div>`]; };
SH.plc = o => [o.i === undefined ? '새로 보낼 곳' : '보낼 곳 고치기', `<input class="fld" id="pln" value="${esc(o.n)}" placeholder="이름: 셀장방, 주보" maxlength="14" autocomplete="off" aria-label="보낼 곳 이름"><div class="lbl">글 모양</div>${seg('plF', Object.entries(PF), o.f)}<div class="lbl" style="margin-top:8px">${PFs[o.f]}</div>`, `${o.i !== undefined && S.pl.length > 1 ? '<button class="btn sec" data-act="plDel">지우기</button>' : ''}<button class="btn pri" data-act="plGo">${o.i === undefined ? '만들기' : '고치기'}</button>`];
const jLog = (n, to, h) => { (n.sent = n.sent || []).push({to, at:jNow(), h}); if (n.sent.length > 20) n.sent.shift(); }, jSame = n => { const x = (n.sent || []).slice(-1)[0], p = x && S.pl.find(p => p.n === x.to); return !x || !x.h || !p || jHash(jFmt(outLs(n.vs[0].ls).ls, p.f)) === x.h; };
/* 지난번 글에서 시작: 글을 그대로 옮기고, 그때의 날짜와 시각이 남은 곳을 하나씩 짚어 준다 */
const DTK = /\d{1,2}월\s?\d{1,2}일(?:\s?\(?[월화수목금토일주](?:요일|일)?\)?)?|\d{1,2}\/\d{1,2}(?:\s?\([월화수목금토일]\))?|(?:(?:오전|오후|새벽|아침|저녁|밤)\s?)?\d{1,2}시(?:\s?\d{1,2}분|\s?반)?|\d{1,2}:\d{2}|(?:이번|다음)\s?주(?:일)?|[월화수목금토일]요일/g;
const jDt = t => { const o = [], R = refsIn(t); DTK.lastIndex = 0; let m; while ((m = DTK.exec(t))) if (!R.some(r => m.index < r.e && m.index + m[0].length > r.s)) o.push({s:m.index, e:m.index + m[0].length, w:m[0]}); return o; };
const jLeft = n => { const f = n.from; if (!f) return []; const o = []; (n.id === S.id ? L() : n.vs[0].ls).forEach((l, i) => { if (!atom(l)) jDt(l.t).forEach(d => { if (f.ds.includes(d.w) && !(f.ok || []).includes(l.i + '|' + d.w)) o.push({...d, i, l}); }); }); return o; };
function jFrom(id, dup) {
  const c = S.notes.find(n => n.id === id); if (S.edit) endEdit(); if (S.sheet) closeSheet(); const v = id === S.id ? S.v : 0, ls = cl(c.vs[v].ls).map(l => ({...l, i:newId(), ...(l.b === 5 || l.b === 4 ? {q:''} : {}), ...(l.g ? {g:{...l.g}} : {})})), x = jT(c.title), n = {id:noteId(), k:c.k, kd:c.kd, day:'', date:TODAY, nb:c.nb, ss:c.ss, up:jNow(), title:(dup ? '(사본) ' : '') + (x ? jName(x.n) : c.title), en:'', ref:'', from:{id, at:c.date, ds:[...new Set(ls.flatMap(l => atom(l) ? [] : jDt(l.t).map(d => d.w)))], ok:[]}, vs:[{n:'원본', ls}]};
  S.notes.push(n); openNote(n.id); renderSide(); save(); const k = jLeft(n).length; toast(k ? `지난번 글로 시작했어요\n그때의 날짜 ${k}곳을 위에서 하나씩 바꾸세요` : '지난번 글로 시작했어요');
}
/* ---------- 노트 맨 위의 한 줄: 있는 것만 나온다 ---------- */
const jWhen = at => mAt(at);
/* 제안은 그린 뒤에도 같은 메모의 것만 유지한다. 입력 후 after의 260ms를 포함해 700ms. */
let jPanel, jTimer;
function jStable(old,next) {
  const b=old?.books[0], best=next.books[0];
  if (b && !best && !old.weak) return {...next,books:old.books,weak:true};
  if (b && best && b.b.id!==best.b.id) {
    const prev=next.why.rows.find(x=>x.b.id===b.b.id);
    if (prev && best.s-prev.s<=.5) next.books=[prev,...next.books.filter(x=>x!==prev)].slice(0,3);
  }
  return next;
}
function jSuggestSoon(n,body) {
  if (jPanel?.n!==n || !body) { clearTimeout(jTimer); jPanel=null; }
  if (!body) return;
  if (!jPanel && !/\d|@|https?:|오늘|내일|모레|글피|요일/.test(body) &&
      jTok(body.slice(0,4000)).length<2 && !S.nbs.some(b=>b.n && body.includes(b.n))) return;
  if (jPanel?.body!==body || jPanel.title!==n.title || jPanel.nb!==n.nb) {
    clearTimeout(jTimer);
    const panel=jPanel={n,body,title:n.title,nb:n.nb,result:jPanel?.result};
    jTimer=setTimeout(()=>{
      if (jPanel!==panel || nt()!==n || jBody(L())!==body) return;
      panel.result=jStable(panel.result,jSuggest(n,body));
      renderJb();
    },S.edit?440:0);
  }
  return jPanel.result;
}
function jChoice(n,kind,id) {
  if (!n.qk || !id && kind!=='reject') return;
  const body=jBody(n.id===S.id?L():n.vs[0].ls);
  const visible=jPanel?.n===n && jPanel.result;
  const shown=visible && (kind!=='manual'||jPanel.body===body) ? visible : jSuggest(n,body);
  return jLearn({kind,id,shown});
}
function jTitleInput(n,t) {
  if (!n.qk || t.dataset.jLearning || jPanel?.n!==n || !jPanel.result?.titles.length || !jAuto(n)) return;
  const shown=jPanel.result;
  t.dataset.jLearning='1';
  t.addEventListener('blur',()=>{
    delete t.dataset.jLearning;
    if (S.notes.includes(n) && !jAuto(n) && n.title.trim()) { jLearn({kind:'edit',id:n.nb,shown,title:n.title}); save(); }
    if (nt()===n) renderJb();
  },{once:true});
}
function jResetSuggestions() { S.sg=null; jIndex=jPanel=null; clearTimeout(jTimer); }
XR.push(jResetSuggestions);
if (typeof requestIdleCallback==='function') requestIdleCallback(()=>jIdx());
else setTimeout(()=>jIdx(),0);
function renderJb() {
  const e = $('jb'), n = nt(); if (!e) return; if (n.k === 'dic') { e.innerHTML = ''; return; } const s = jSum(), h = []; let top = '';
  const body = n.qk && (jAuto(n) || !nbOf(n) && !n.nbx) ? jBody(L()) : '';
  const shown = jSuggestSoon(n,body);
  if (jAuto(n)) { const N = shown?.titles || []; if (N.length) top += `<div class="jq"><small>노트 제목 제안</small>${N.map((x, i) => `<button data-act="jNm" data-v="${i}">${esc(x.n)}</button>`).join('')}</div>`; }
  if (n.qk && !nbOf(n) && !n.nbx) { const B = shown?.books || []; if (B.length) top += `<div class="jq"><small>노트북 제안</small>${B.map(({b,c}) => `<button ${B.length===1 && c>=.7 ? 'style="font-weight:750"' : ''} data-act="jNb" data-v="${b.id}">${nbG(b)}${esc(b.n)}</button>`).join('')}<button class="jqx" data-act="jNbX" aria-label="노트북 제안 닫기">${I('x', 's')}</button></div>`; }
  if (jOn(n, s)) { const T = s.t.length, p = x => (x.length / T * 100).toFixed(1) + '%', m = jMain(s); top += `<div class="jb"><button class="jst" data-act="jMenu" aria-label="번호 ${T}개 가운데 남은 것 ${s.left.length}, 끝난 것 ${s.done.length}"><span><b>남은 ${s.left.length}</b>${s.sent.length ? `<em class="s">보냄 ${s.sent.length}</em>` : ''}${s.done.length ? `<em class="d">끝 ${s.done.length}</em>` : ''}${s.later.length ? `<em>나중에 ${s.later.length}</em>` : ''}${s.moved.length ? `<em>옮김 ${s.moved.length}</em>` : ''}</span><i class="jp"><i class="d" style="width:${p(s.done)}"></i><i class="s" style="width:${p(s.sent)}"></i></i></button>${s.left.length ? `<button class="btn sec" data-act="jCp">${m[0]} ${m[1].length}개${m[2] || ''} 복사</button>` : `<span class="jok">${I('check', 's')}모두 끝났어요</span>`}${infB('num')}<button class="ib" data-act="jMenu" aria-label="번호 묶음 메뉴">${I('dots')}</button></div>`; }
  const u = n.k === 'etc' || jUd(L()).length ? jUd(L()).length : 0, d = jLeft(n), z = (n.sent || []).slice(-1)[0]; if (d.length) h.push(`<button class="dt" data-act="jDn"><b>지난번 날짜 ${d.length}</b>${esc(d[0].w)}${I('right', 's')}</button>`); if (u) h.push(`<button class="ud" data-act="jUds"><b>미정 ${u}</b></button>`); if (z) h.push(`<button data-act="jLogM">${I('send', 's')}${esc(z.to)}, ${jWhen(z.at)}${jSame(n) ? '' : '<em>그 뒤로 고침</em>'}</button>`);
  const H = top + (h.length ? `<div class="jch">${h.join('')}</div>` : ''); if (e._h !== H) { e._h = H; e.innerHTML = H; }
}
function jMenu(e) {
  const s = jSum(), m = jMain(s), cnt = s.t.length; menu([s.left.length && m[1].length !== s.left.length && ['send', `남은 ${s.left.length}개 모두 복사`, () => jCopy(s.left)], ['copy', `${cnt}개 모두 복사`, () => jCopy(s.t, 1)], s.left.length && ['carry', `남은 ${s.left.length}개를 오늘 노트로`, () => jMove(s.left)], s.later.length && ['later', `나중에 할 ${s.later.length}개를 오늘 노트로`, () => jMove(s.later)], '-', s.sent.length && ['check', `보낸 ${s.sent.length}개 끝냄`, () => jMark(s.sent.map(x => x.l.i), '1')], s.sent.length && ['undo', '보냄 표시 지우기', () => jMark(s.sent.map(x => x.l.i), '', 1)], ['send', '보낼 글로 복사', () => jSend(), '⇧⌥S']], e.getBoundingClientRect());
}
const jHere = () => { if (!S.edit && !S.last) { toast('끝낸 번호에\n커서를 두세요'); return; } const i = itemAt(L(), (S.edit ? sel() : S.last).a[0]); if (i < 0) { toast('끝낸 번호에\n커서를 두세요'); return; } act(l => opDone(l, i)); renderJb(); };
Object.assign(ACT, {
  quick() { quick(); }, qoT() { S.qo = S.qo ? 0 : 1; drawSheet(); save(); }, jNb(e) { const n = nt(), b = S.nbs.find(x => x.id === e.dataset.v), k = S.notes.find(m => m.nb === b.id && m.id !== n.id && m.kd); const undoLearn = jChoice(n,'book',b.id); n.nb = b.id; if (k && !n.kd && k.k === n.k) n.kd = k.kd; renderDoc(); renderTabs(); renderJb(); drawList(); save(); toast(`‘${b.n}’에 넣었어요`, ['되돌리기', () => { undoLearn?.(); delete n.nb; renderDoc(); renderTabs(); renderJb(); drawList(); save(); }]); }, jNbX() { jChoice(nt(),'reject'); nt().nbx = 1; renderJb(); save(); }, jNm(e) { const n = nt(), shown = jPanel?.result; if (shown) jLearn({kind:'title',shown,g:shown.titles[e.dataset.v]?.g}); n.title = jName(e.textContent, n.id); renderDoc(); renderTabs(); renderJb(); drawList(); save(); startEdit(undefined, undefined, [L().length - 1, L()[L().length - 1].t.length]); },
  jMenu(e) { jMenu(e); }, jCp() { jCopy(jMain(jSum())[1]); }, jUds() { sheet({k:'jud', v:{}}); }, judA(e) { S.sheet.all = +e.dataset.v; segGo(e); drawSheet(); }, jUg(e) { jUg(e.dataset.k); }, goNoteL(e) { const {id, l} = e.dataset; closeSheet(); openNote(id, l); },
  jDn() { const n = nt(), d = jLeft(n)[0]; if (!d) return; (n.from.ok = n.from.ok || []).push(d.l.i + '|' + d.w); jump(d.l.i); startEdit(undefined, undefined, [d.i, d.s]); setSel([d.i, d.s], [d.i, d.e]); S.last = {a:[d.i, d.s], z:[d.i, d.e]}; renderJb(); save(); },
  jLogM(e) { const n = nt(), z = n.sent || []; menu([...z.slice(-5).reverse().map(x => ['send', `${x.to}, ${jWhen(x.at)}`, () => jSend()]), '-', ['copy', '다시 보내기', () => jSend(), '⇧⌥S'], ['x', '보낸 기록 지우기', () => { n.sent = []; renderJb(); save(); toast('보낸 기록을 지웠어요', ['되돌리기', () => { n.sent = z; renderJb(); save(); }]); }]], e.getBoundingClientRect()); },
  snd() { jSend(); }, sndP(e) { const i = +e.dataset.v; if (i === S.sheet.to) { const p = S.pl[i]; sheet({k:'plc', i, n:p.n, f:p.f, bk:S.sheet}); return; } S.sheet.to = i; drawSheet(); }, sndB(e) { S.sdt = e.dataset.v; segGo(e); const o = S.sheet; setTimeout(() => S.sheet === o && drawSheet(), calm() ? 0 : 240); save(); }, sndT() { S.sheet.tt = S.sheet.tt ? 0 : 1; drawSheet(); },
  async sndGo() { const o = S.sheet, r = jOut(o), n = nt(), p = S.pl[o.to]; if (!await jClip(r.t)) { jNo(); return; } jLog(n, p.n, o.ls ? '' : jHash(jFmt(outLs(n.vs[0].ls).ls, p.f))); closeSheet(); renderJb(); save(); toast(`복사했어요. ${p.n}에 붙여 넣으세요\n보낸 때도 적어 두었어요`); },
  sndSh() { const o = S.sheet, r = jOut(o), n = nt(), p = S.pl[o.to]; if (!navigator.share) { ACT.sndGo(); return; } navigator.share({text:r.t}).then(() => { jLog(n, p.n, o.ls ? '' : jHash(jFmt(outLs(n.vs[0].ls).ls, p.f))); closeSheet(); renderJb(); save(); }, () => {}); },
  plNew() { sheet({k:'plc', n:'', f:'talk', bk:S.sheet}); setTimeout(() => $('pln') && $('pln').focus(), TOUCH ? 0 : 80); }, plF(e) { S.sheet.f = e.dataset.v; segGo(e); drawSheet(); }, plGo() { const o = S.sheet, n = o.n.trim(); if (!n) { toast('이름을 써 주세요'); return; } if (S.pl.some((p, i) => p.n === n && i !== o.i)) { toast('같은 이름이 있어요'); return; } if (o.i === undefined) { S.pl.push({n, f:o.f}); o.bk.to = S.pl.length - 1; } else { const w = S.pl[o.i].n; S.pl[o.i] = {n, f:o.f}; S.notes.forEach(x => (x.sent || []).forEach(z => { if (z.to === w) z.to = n; })); } sheet(o.bk); save(); }, plDel() { const o = S.sheet; S.pl.splice(o.i, 1); o.bk.to = 0; sheet(o.bk); save(); },
  jcCopy() { const o = S.sheet, b = jComp(o.im); try { navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(() => { closeSheet(); toast('캡처를 복사했어요\n이어서 붙여 넣으세요'); }, () => ACT.jcSave()); } catch (_) { ACT.jcSave(); } },
  async jcSave() { const b = await jComp(S.sheet.im).catch(() => null); if (!b) { toast('이 기기에서는 캡처를 모으지 못했어요\n그림을 하나씩 보내 주세요'); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${nameOf(nt())} 캡처.png`; a.click(); toast('캡처를 파일로 받았어요'); },
  async jcShare() { const o = S.sheet, b = await jComp(o.im).catch(() => null), f = b && new File([b], '캡처.png', {type:'image/png'}); if (!f || !navigator.canShare || !navigator.canShare({files:[f]})) { ACT.jcSave(); return; } navigator.share({text:o.t, files:[f]}).then(() => closeSheet(), () => {}); }
});
// 새 노트 시트 맨 아래: 지난번에 보낸 글에서 시작. 설정: 앱을 열면 바로 빠른 메모
{ const f = SH.new; SH.new = o => { const r = f(o), z = S.notes.filter(n => (n.sent || []).length).sort((a, b) => a.sent[a.sent.length - 1].at < b.sent[b.sent.length - 1].at ? 1 : -1).slice(0, 4); if (z.length) r[1] += `<div class="lbl">지난번 글에서 시작</div>${z.map(n => `<button class="opt" data-act="frGo" data-id="${n.id}"><span>${esc(nameOf(n))}<small>${esc(n.sent[n.sent.length - 1].to)}, ${jWhen(n.sent[n.sent.length - 1].at)}</small></span>${I('right', 's')}</button>`).join('')}`; return r; }; ACT.frGo = e => jFrom(e.dataset.id, e.dataset.dup); }
{ const f = SH.set; SH.set = o => { const r = f(o); r[1] = r[1].replace('<button class="opt" data-act="kinds">', `<button class="opt" data-act="qoT" role="switch" aria-checked="${!!S.qo}"><span>앱을 열면 바로 빠른 메모<small>빈 메모가 먼저 떠요. 글칸을 누르면 써져요</small></span><i class="sw"></i></button><button class="opt" data-act="kinds">`); return r; }; }
document.addEventListener('input', e => { const t = e.target; if (t.dataset && t.dataset.ju && S.sheet) (S.sheet.v = S.sheet.v || {})[t.dataset.ju] = t.value; else if (t.id === 'pln' && S.sheet) S.sheet.n = t.value; });
document.addEventListener('keydown', e => { if (e.target.dataset && e.target.dataset.ju && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); jUg(e.target.dataset.ju); } else if (e.target.id === 'pln' && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); ACT.plGo(); } });
if (P2) setTimeout(() => { if (S.qo && TOUCH || location.hash === '#q') quick(1); }, 0);
