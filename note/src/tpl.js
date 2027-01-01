/* ---------- 노트 템플릿 ---------- (HB 27-0101 "어떤 노트를 쭉 써놓고 '템플릿으로 저장' … 다음에 새 노트 만들 때 그 템플릿 사용 체크하고 열면, 그 구조가 바로 깔려있게")
   '쓰는 방식' 과 '서식 세트' 는 그대로 두고 얹은 기능이다. 어떻게 합칠지는 HB 가 써 본 뒤에 정한다
   · S.tpl = [{id, n 이름, k 종류, kd 내가 만든 종류, ss 서식, ff 글꼴, lg vlg hg 간격, ls 담은 줄(packLs), at}]. 설정 글(note_x_prefs)에 함께 적히므로 크기에 금을 둔다(TPM)
   · 담는 것은 지금 보는 판의 줄 모두. 끝낸 표시는 비우고, 이미지와 파일은 이름표만 담는다. 노트의 제목 · 날짜 · 태그 · 회의록 이음은 담지 않는다
   · 같은 이름으로 저장하면 그 템플릿이 새 모습으로 바뀐다(되돌리기) */
ICON.tpl = '<path d="M20 7V5a2.5 2.5 0 0 0-2.5-2.5h-11A2.5 2.5 0 0 0 4 5v14a2.5 2.5 0 0 0 2.5 2.5h11A2.5 2.5 0 0 0 20 19v-8"/><rect x="7.5" y="6.5" width="9" height="4" rx=".8"/><path d="M8 14.5h8M8 17.5h5"/>';
if (!Array.isArray(S.tpl)) S.tpl = []; XK.push('tpl'); XR.push(() => { S.tpl = []; }); const TPM = [100e3, 240e3], TPK = ['kd', 'ss', 'ff', 'lg', 'vlg', 'hg'], tpX0 = id => S.tpl.find(t => t.id === id);
// 새 이름표를 붙인 줄. 끝낸 표시(네모 칸 · 번호)는 비운다
const tpFresh = ls => JSON.parse(JSON.stringify(ls)).map(l => ({...l, i:newId(), ...(l.b === 4 || l.b === 5 ? {q:''} : {})})), tpLines = t => { const l = tpFresh(unpackLs(t.ls || [])); return l.length ? l : [ln('')]; };
const tpKind = t => t.kd && S.kinds.some(x => x.k === t.kd) ? t.kd : t.k === 'ser' ? t.w3 ? 'ser3' : 'ser0' : t.k === 'ment' ? 'ment' : 'etc';
// 새 노트에 템플릿의 서식을 입힌다(makeNote 가 부른다). 그 사이에 지운 세트는 빼고
function tpDress(n, t) { TPK.slice(1).forEach(k => { if (t[k] !== undefined && (k !== 'ss' || S.sets.some(s => s.id === t.ss))) n[k] = t[k]; }); return n; }
function tpSave(name) {
  const n = nt(), ls = packLs(tpFresh(L())), old = S.tpl.find(t => t.n === name), was = S.tpl, t = {id:old ? old.id : 't' + Date.now().toString(36), n:name, k:n.k, ls, at:TODAY}; TPK.forEach(k => { if (n[k] !== undefined) t[k] = n[k]; }); if (n.k === 'ser' && dt(n.date).getDay() === 3) t.w3 = 1;
  const z = NC.bytes(JSON.stringify(t)), all = NC.bytes(JSON.stringify(S.tpl.filter(x => x !== old))); if (z > TPM[0]) { toast('템플릿으로 담기에는 글이 너무 길어요\n뼈대만 남긴 노트로 저장해 주세요'); return false; } if (z + all > TPM[1]) { toast('템플릿이 가득 찼어요\n안 쓰는 것을 지워 주세요'); return false; }
  S.tpl = old ? S.tpl.map(x => x === old ? t : x) : [...S.tpl, t]; save(); toast(old ? `‘${name}’ 템플릿을\n지금 노트의 모습으로 바꿨어요` : `‘${name}’ 템플릿을 저장했어요\n새 노트를 만들 때 고르세요`, ['되돌리기', () => { S.tpl = was; save(); if (S.sheet) drawSheet(); }]); return true;
}
const tpSub = t => { const h = (t.ls || []).filter(l => l.h).length, c = (t.ls || []).filter(l => (l.t || '').trim() || l.x).length; return [h ? `제목 ${h}개` : '', `${c}줄`, md(t.at)].filter(Boolean).join(', '); };
SH.tpN = o => [o.id ? '템플릿 이름' : '템플릿으로 저장', `${o.id ? '' : '<div class="lbl">지금 노트의 제목과 글, 서식을 그대로 담아요. 이 노트는 바뀌지 않아요</div>'}<input class="fld" id="lyn" value="${esc(o.n)}" placeholder="템플릿 이름" maxlength="24" autocomplete="off" aria-label="템플릿 이름">${!o.id && S.tpl.length ? `<div class="lbl">있는 템플릿을 새로 바꾸려면 고르세요</div><div class="npk">${S.tpl.map(t => `<button data-act="tpF" data-id="${t.id}" aria-pressed="${t.n === o.n}">${I('tpl', 's')}<span>${esc(t.n)}</span></button>`).join('')}</div>` : ''}`, `<button class="btn pri w" data-act="tpS">${o.id ? '바꾸기' : '저장'}</button>`];
SH.tpls = () => ['템플릿', S.tpl.length ? S.tpl.map(t => `<button class="opt" data-act="tpE" data-id="${t.id}"><span>${esc(t.n)}<small>${esc(tpSub(t))}</small></span>${I('dots', 's')}</button>`).join('') : '<div class="addr">아직 템플릿이 없어요.<br>노트의 점 세 개에서 ‘템플릿으로 저장’을 눌러 주세요</div>', ''];
// 새 노트 창: 종류 바로 아래에 템플릿. 하나도 없으면 아무것도 나오지 않는다
const tpPick = o => S.tpl.length ? `<div class="lbl">템플릿 사용</div><div class="npk tpk">${S.tpl.map(t => `<button data-act="tpU" data-id="${t.id}" role="checkbox" aria-checked="${o.tp === t.id}" aria-pressed="${o.tp === t.id}">${I(o.tp === t.id ? 'check' : 'tpl', 's')}<span>${esc(t.n)}</span></button>`).join('')}<button class="npa" data-act="tpA">관리${I('chev', 's')}</button></div>` : '';
{ const f = SH.new; SH.new = o => { if (o.tp && !tpX0(o.tp)) o.tp = ''; const r = f(o); r[1] = r[1].replace('<div class="lbl">넣을 노트북</div>', () => tpPick(o) + '<div class="lbl">넣을 노트북</div>'); if (o.tp) r[1] = r[1].replace(/<button class="opt" data-act="nCopy"[\s\S]*?<\/button>/, ''); return r; }; }
// 템플릿을 고르면 그때의 종류까지 맞춰 준다. 종류는 그 뒤에 바꿔도 된다
Object.assign(ACT, {
  tpl() { const n = nt(); if (S.edit) endEdit(); if (!L().some(l => l.t.trim() || l.x)) { toast('빈 노트예요\n글을 쓴 뒤에 저장해 주세요'); return; } sheet({k:'tpN', n:n.title.trim() || nameOf(n)}); fldGo(); },
  tpS() { const o = S.sheet, t = (o.n || '').trim(); if (!t) { toast('이름을 써 주세요'); fldGo(); return; } if (!o.id) { if (tpSave(t)) closeSheet(); return; } if (S.tpl.some(x => x.n === t && x.id !== o.id)) { toast('이미 있는 이름이에요'); fldGo(); return; } S.tpl = S.tpl.map(x => x.id === o.id ? {...x, n:t} : x); save(); sheet({k:'tpls'}); },
  tpF(e) { const t = tpX0(e.dataset.id); if (t) { S.sheet.n = t.n; drawSheet(); } }, tpA() { sheet({k:'tpls'}); },
  tpU(e) { const o = S.sheet, id = e.dataset.id, t = tpX0(id); if (!t) return; if (o.tp === id) { o.tp = ''; drawSheet(); return; } o.tp = id; o.copy = false; ACT.nk({dataset:{v:tpKind(t)}}); },
  tpE(e) { const t = tpX0(e.dataset.id); if (!t) return; menu([['pen', '이름 바꾸기', () => { sheet({k:'tpN', id:t.id, n:t.n}); fldGo(); }], ['trash', '지우기', () => { const was = S.tpl; S.tpl = S.tpl.filter(x => x.id !== t.id); save(); drawSheet(); toast(`‘${t.n}’ 템플릿을 지웠어요\n만든 노트는 그대로 있어요`, ['되돌리기', () => { S.tpl = was; save(); if (S.sheet) drawSheet(); }]); }, '', 'dng']], e.getBoundingClientRect()); }
});
Object.assign(USA, {tpl:'템플릿으로 저장', tpU:'템플릿 사용', tpA:'템플릿 관리', tpF:'템플릿 덮어쓰기', tpE:'템플릿 고치기', tpS:'템플릿 저장'});
