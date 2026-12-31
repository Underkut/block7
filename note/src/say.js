/* ---------- 말로 고치기 (HB 12/31) ----------
   "앱 안에 텍스트 편집할 때 ai에게 말로 편집 시킬 수 있는 기능": 고른 글을 지우고, 바꾸고, 몇 명씩 끊는 일은 AI 없이 이 기기에서 바로 한다(비용도, 밖으로 나가는 글도 없다)
   · 말을 읽는 것은 sayRead(말 → 할 일들), 글을 고치는 것은 sayRun(줄들, 고른 데, 할 일들). 둘 다 화면을 모르는 셈이라 시험이 따로 돌린다(tests/test_note_say.js)
   · 짐작하지 않는다: 못 알아들으면 null 을 주고, 화면이 무엇이 되는지 알린다. HB 12/31 "일단 c로 사용해볼게" = 규칙으로 되는 것만, AI 는 부르지 않는다. 무엇이 몇 곳 바뀌는지 먼저 보이고, 누른 뒤에도 되돌리기가 된다
   · 고르지 않은 글은 한 글자도 바뀌지 않는다. 표와 그림은 건너뛴다. 색과 크기는 글자를 따라간다 */
const SYM = {쉼표:',', 콤마:',', 마침표:'.', 온점:'.', 별표:'*', 샵:'#', 샾:'#', 우물정:'#', 해시태그:'#', 물음표:'?', 느낌표:'!', 콜론:':', 쌍점:':', 세미콜론:';', 슬래시:'/', 빗금:'/', 하이픈:'-', 줄표:'-', 대시:'-', 물결:'~', 물결표:'~', 가운뎃점:'·', 가운데점:'·', 중간점:'·', 골뱅이:'@', 밑줄표:'_', 더하기:'+', 등호:'=', 작은따옴표:"'", 큰따옴표:'"', 띄어쓰기:' ', 빈칸:' ', 공백:' ', 스페이스:' ', 탭:'\t', 줄바꿈:'\n', 엔터:'\n', 줄바꾸기:'\n'}, SYR = Object.fromEntries(Object.entries(SYM).reverse().map(([k, v]) => [v, k]));
const NKO = {한:1, 하나:1, 두:2, 둘:2, 세:3, 셋:3, 네:4, 넷:4, 다섯:5, 여섯:6, 일곱:7, 여덟:8, 아홉:9, 열:10}, batN = c => { const k = c.charCodeAt(0) - 0xAC00; return k < 0 || k > 11171 ? -1 : k % 28 ? 1 : 0; };
const sayNm = v => SYR[v] ? v === '\n' || v === ' ' || v === '\t' ? SYR[v] : `${SYR[v]}(${v})` : `‘${v}’`, sayP = (v, a, b) => { const s = SYR[v] || v, k = batN(s[s.length - 1]); return sayNm(v) + (k === 1 ? a : b); };
// 가리키는 말 하나를 글자로. 따옴표 안은 그대로. sure = 글자를 콕 집은 것(따옴표, 기호, 기호의 이름)
function sayTok(x) {
  x = x.trim().replace(/^(모든|모두|전부|다|싹)\s+/, '').replace(/\s+(모두|전부|다|싹|전체)$/, '').trim(); let m = x.match(/^(?:"([^"]+)"|'([^']+)'|“([^”]+)”|‘([^’]+)’|「([^」]+)」)\s*(?:표|표시|기호|글자|단어|낱말|말|부분)?(?:이?라는?\s*(?:글자|단어|낱말|말|부분|것))?$/); if (m) return {v:m.slice(1).find(q => q !== undefined), sure:1};
  x = x.replace(/\s*이?라는\s*(글자|단어|낱말|말|부분)$/, ''); m = x.match(/^([^\w\s가-힣ㄱ-ㅎㅏ-ㅣ]+)\s*(표|표시|기호|모양|문자)?$/); if (m) return {v:m[1], sure:1}; const k = x.replace(/\s*(기호|표시|문자)$/, '').replace(/\s/g, ''); if (Object.prototype.hasOwnProperty.call(SYM, k)) return {v:SYM[k], sure:1}; return x ? {v:x, sure:0} : null;
}
// 글자가 아니라 뜻을 가리키는 말. 따옴표 없이 나오면 앱이 할 일이 아니다
const MEAN = /^(이|그|저)?\s*(글|문장|문장들|말투|내용|텍스트|이것|그것|이거|그거|전체|단어|단어들|표현|표현들|맞춤법|오타|어투|말|문단|제목|이름|이름들|불필요한.*|필요\s?없는.*|어색한.*|틀린.*|잘못된.*|어려운.*)$/, TOM = /(존댓말|반말|높임말|경어|구어체|문어체|영어|한국어|한글|일본어|중국어|헬라어|히브리어|표|목록|시|글|말투|말|문장|스타일|느낌|체)$/;
const TAIL = '(?:[가-힣]{0,3}\\s?(?:줘요?|주세요|주십시오|줄래\\??|주라|봐|봐줘|줄\\s*것|것)?)?\\s*[.!~?]*$', DEL = '(?:삭제|제거|지우|지워|지울|없애|없앨|없앤|빼|뺄|뺀)', CHG = '(?:교체|변경|치환|대체|바꾸|바꿔|바꿀|바꾼|고쳐|고치)', BRK = '(?:줄\\s*바꿈|줄\\s*을?\\s*(?:바꾸|바꿔|나누|나눠|끊|띄)|엔터|끊|나눠|나누|한\\s*줄)', RX = (s, f) => new RegExp(s, f);
// 할 일을 읽은 뒤에 남은 말. 말끝뿐이어야 한다: 다른 부탁이 남으면 흘려버리지 않고 못 알아들은 것으로 친다(여러 일이면 sayRead 가 나눠 읽는다)
const ends = (r, w) => RX(`^(?:[가-힣]{0,3}[,\\s]+(?:(?:${w})[가-힣]{0,3}\\s+)*(?:${w}))?${TAIL}`).test(r), NOC = `(?:쉼표|콤마|,)\\s*(?:[은는을를도]\\s*)?(?:모두|전부|다|싹)?\\s*(?:없이|${DEL}[가-힣]{0,3})`;
const sayBad = o => RX(`(${DEL}|${CHG}|${BRK}|붙이|붙여|넣|추가|달아|달고|정렬)[가-힣]{0,3}?\\s?(?:고|고서|서|며|면서|뒤에?|후에?|다음에?)[,\\s]`).test(o.replace(/"[^"]*"|'[^']*'|“[^”]*”|‘[^’]*’|「[^」]*」/g, 'ㅁ') + ' ');
function sayOne(t, text) {
  let m; const has = v => text.includes(v), lit = o => { const k = sayTok(o); return !k || !k.sure && MEAN.test(o.trim()) ? null : k; };
  // N명씩
  m = t.match(/(\d+|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*(명|개|사람|분|단어|낱말|줄)\s*씩/); if (m && RX(BRK).test(t.slice(m.index)) || m && /(묶|배치|정리|나열)/.test(t.slice(m.index))) { const n = +m[1] || NKO[m[1]]; if (!n || sayBad(t.slice(0, m.index).replace(RX(NOC), '')) || /(번역|요약|다듬)/.test(t.slice(0, m.index)) || !ends(' ' + t.slice(m.index + m[0].length).replace(RX(NOC), '').trim(), `${BRK}|줄|묶|배치|정리|나열|모두|전부|다|서|끊어서`)) return null; if (m[2] === '줄') return [{k:'gap', n}]; return [{k:'grp', n, u:m[2] === '분' ? '명' : m[2], off:RX(`(쉼표|콤마|,)[^,]{0,8}?${DEL}|쉼표\\s*없이`).test(t) ? 1 : 0}]; }
  // 줄에 하는 일
  if (RX(`^(?:모든\\s*)?(?:빈|비어\\s*있는|공백)\\s*(?:줄|행)[은는을를들만]*\\s*(?:모두|전부|다|싹)?\\s*${DEL}${TAIL}`).test(t)) return [{k:'empty'}]; if (RX(`^(?:모든\\s*)?(?:중복|겹치는|겹친|같은)\\s*(?:된|되는)?\\s*(?:줄|것|이름|항목|단어)?[은는을를들]*\\s*(?:하나만\\s*남기고)?\\s*(?:모두|전부|다|싹)?\\s*${DEL}${TAIL}`).test(t)) return [{k:'uniq'}];
  m = t.match(RX(`^(?:(?:줄|이름|단어|항목)들?\\s*(?:순서)?[을를은는]?\\s+)?(가나다|이름|글자|사전|오름차|내림차)?\\s*(역|반대|거꾸로)?\\s*(순서?(?:대로|으로|로)?)?\\s*(반대로|거꾸로|역으로)?\\s*(?:(정렬|나열|배열|배치|놓|줄\\s*세|바꾸|바꿔)${TAIL}|(?:[해하][가-힣]{0,2})?\\s*(?:줘요?|주세요|주십시오)?\\s*[.!~?]*$)`)); if (m && (m[5] === '정렬' || m[1] && m[3])) return [{k:'sort', d:m[1] === '내림차' || m[2] || m[4] ? -1 : 1}]; if (RX(`^(?:줄\\s*)?순서[를]?\\s*(?:거꾸로|반대로)?\\s*(?:뒤집|바꾸|바꿔|정렬|놓)?${TAIL}`).test(t) && /거꾸로|반대로|뒤집/.test(t)) return [{k:'rev'}];
  m = t.match(RX(`^(.+?)\\s*(?:으로|로)\\s*(시작하는|끝나는)\\s*(?:줄|행)[은는을를들]*\\s*(?:모두|전부|다|싹)?\\s*${DEL}${TAIL}`)) || t.match(RX(`^(.+?)(?:이|가)?\\s*(있는|들어\\s*있는|들어간|든|포함된|포함한|없는)\\s*(?:줄|행)[은는을를들]*\\s*(?:모두|전부|다|싹)?\\s*${DEL}${TAIL}`)); if (m) { const o = lit(m[1]); return o && !sayBad(m[1]) ? [{k:'drop', w:m[2] === '시작하는' ? 'a' : m[2] === '끝나는' ? 'z' : m[2] === '없는' ? 'no' : 'in', v:o.v}] : null; }
  m = t.match(RX(`^(?:각|모든|매)?\\s*줄(?:마다|들)?\\s*(?:의)?\\s*(?:맨\\s*)?(앞|처음|뒤|끝)(?:에|에다)?\\s*(.+?)(?:을|를)?\\s*(?:모두|전부|다)?\\s*(?:붙이|붙여|넣|추가|달아|달)(?:[가-힣]{0,3}\\s+(?:넣|줘|주))?${TAIL}`)); if (m && !sayBad(m[2])) { const o = sayTok(m[2]); return o && o.v !== '\n' && !TOM.test(m[2].trim() + '') || o && o.sure ? [{k:'put', w:/앞|처음/.test(m[1]) ? 'a' : 'z', v:o.sure && m[1] && /앞|처음/.test(m[1]) && /^[-*•·#>]$/.test(o.v) ? o.v + ' ' : o.v}] : null; }
  // 잇기와 나누기
  m = t.match(/^(?:(.+?)(?:으로|로)\s*)?(?:구분해서\s*|구분하여\s*)?(?:모두\s*|전부\s*|다\s*)?(?:한\s*줄로|이어\s*붙|이어서\s*붙|이어\s*줘|연결|합쳐|합치)/); if (m && !sayBad(m[1] || '') && ends(t.slice(m[0].length), '이어|붙|연결|합|만들|모두|쭉')) { let g = ' '; const q = (m[1] || '').replace(/(줄[을들]*|글[을]?|모두|전부|한)\s*/g, '').trim(); if (q) { const o = sayTok(q); if (!o || !o.sure) return null; g = /^[,;]$/.test(o.v) ? o.v + ' ' : o.v; } return [{k:'join', v:g}]; }
  m = t.match(RX(`^(.+?)\\s*(?:마다|에서|을\\s*기준으로|를\\s*기준으로|기준으로|단위로|뒤에서|뒤에|다음에|으로|로)\\s*(?:모두\\s*|전부\\s*|다\\s*)?${BRK}`)); if (m && ends(t.slice(m[0].length), BRK)) { if (/^(문장|한\s*문장)$/.test(m[1].trim())) return [{k:'sent'}]; const o = lit(m[1]); if (o && o.v !== '\n' && !sayBad(m[1])) return [{k:'split', v:o.v}]; if (!o) return null; }
  // A 를 B 로
  if (RX(`^(?:(?:모든|모두|전부)\\s*)?(?:(?:영어|영문|알파벳|글자)[은는을를]?\\s*)?(?:모두|전부|다)?\\s*(?:대문자|소문자)로\\s*(?:모두|전부|다|싹)?\\s*${CHG}${TAIL}`).test(t)) return [{k:'case', up:/대문자로/.test(t) ? 1 : 0}];
  m = t.match(RX(`^(.+?)(?:을|를|은|는)?\\s+(.+?)(?:으로|로)\\s*(?:모두\\s*|전부\\s*|다\\s*|싹\\s*)?${CHG}${TAIL}`)); if (m && !sayBad(m[1])) {
    // 조사까지 읽는 자리가 여럿이면, 글에 실제로 있는 쪽을 고른다
    const mm = [...t.matchAll(/(을|를|은|는)?\s+/g)].map(q => [t.slice(0, q.index), t.slice(q.index + q[0].length)]).map(([a, z]) => { const y = z.match(RX(`^(.*?)(?:으로|로)\\s*(?:모두\\s*|전부\\s*|다\\s*|싹\\s*)?${CHG}${TAIL}`)); return y && y[1].trim() ? [a, y[1]] : null; }).filter(Boolean), ok = mm.map(([a, b]) => { const x = lit(a), y = sayTok(b); return x && y && !(!y.sure && (TOM.test(b.trim()) || MEAN.test(b.trim()))) && !sayBad(a) && !sayBad(b) ? {a:x, b:y} : null; }).filter(Boolean), c = ok.find(o => has(o.a.v)) || ok[0]; if (!c) return null; if (c.b.v === '\n') return [{k:'split', v:c.a.v, off:1}]; if (c.a.v === '\n') return [{k:'join', v:/^[,;]$/.test(c.b.v) ? c.b.v + ' ' : c.b.v}]; return [{k:'rep', a:c.a.v, b:c.b.v}]; }
  // 지우기
  m = t.match(RX(`^(.+?)\\s*${DEL}${TAIL}`)); if (m && !sayBad(m[1] + ' ')) {
    let o = m[1].trim().replace(/^(모든|모두|전부|다)\s+/, '').replace(/\s+(모두|전부|다|싹|전체|몽땅)$/, ''); const q = o.match(/^(.*[^\s])(을|를|은|는|들|도|만)$/); if (q) { const b = batN(q[1][q[1].length - 1]), fit = b < 0 || (/[을은]/.test(q[2]) ? b === 1 : /[를는]/.test(q[2]) ? b === 0 : 1); if (fit && !(has(o) && !has(q[1]))) o = q[1]; }
    if (/^괄호\s*(?:와|과|하고|랑)?\s*(?:안|속)?(?:의|에\s*있는)?\s*(?:글|글자|내용|말|것)?(?:까지)?$/.test(o) && !/^괄호$/.test(o)) return [{k:'rx', id:'par'}]; if (/^괄호(\s*(표|기호|표시))?(만)?$/.test(o)) return [{k:'rx', id:'brk'}]; if (/^(숫자|번호)(들)?$/.test(o)) return [{k:'rx', id:'num'}]; if (/^(영어|영문|알파벳)$/.test(o)) return [{k:'rx', id:'eng'}]; if (/^(이모지|이모티콘)$/.test(o)) return [{k:'rx', id:'emo'}]; if (/^따옴표$/.test(o)) return [{k:'rx', id:'quo'}]; if (/^(특수\s*문자|특수\s*기호|기호)$/.test(o)) return [{k:'rx', id:'sym'}]; if (/^(여러|두|겹친|불필요한|연속된?)\s*(개의?\s*)?(칸|빈칸|띄어쓰기|공백)$/.test(o)) return [{k:'rx', id:'sp'}];
    const ps = /["'“‘]/.test(o) || !/(와|과|하고|이랑|랑|,)\s/.test(o) ? null : o.split(/\s*(?:와|과|하고|이랑|랑|,)\s+/).map(sayTok); if (ps && ps.length > 1 && ps.every(x => x && x.sure)) return ps.map(x => x.v === '\n' ? {k:'join', v:' '} : {k:'rep', a:x.v, b:''}); const x = lit(o); if (!x) return null; return [x.v === '\n' ? {k:'join', v:' '} : {k:'rep', a:x.v, b:''}]; }
  return null;
}
// 말 전체. 통째로 안 되면 '하고, 그리고, 다음' 에서 나눠 모두 알아들을 때만
function sayRead(q, text) {
  let t = String(q || '').replace(/\s+/g, ' ').trim().replace(/^(?:(?:지금\s*)?(?:선택된|선택한|고른|아래|위|이|해당)\s*)(?:텍스트|글|부분|문장|단어|내용|영역|이름)(?:들)?\s*(?:중에서|중에|안에서|안의|안에|에서|에|의|은|는|을|를)\s+/, '').replace(/^(?:여기서|여기에서|이\s*중에서?|전체에서|노트에서|글에서)\s+/, ''); if (!t) return null; const go = (s, d) => { s = s.trim(); if (!s) return null; const one = sayOne(s, text); if (one) return one; if (d > 3) return null; for (const m of s.matchAll(/[가-힣](?:고|고서|서|며|면서|다음에?|뒤에?|후에?)(?:\s*나서|\s*그리고|\s*그\s*다음에?)?,?\s+|[.,]?\s+그리고\s+|\.\s+/g)) { const a = go(s.slice(0, m.index + (/^[가-힣]/.test(m[0]) ? m[0].trimEnd().replace(/,$/, '').length : 0)), d + 1), b = a && go(s.slice(m.index + m[0].length), d + 1); if (b) return [...a, ...b]; } return null; }; return go(t, 0);
}
/* 고치기. 고른 글을 줄 조각 {l:원래 줄, t, m} 로 떼어 고치고 다시 붙인다 */
const sayWhole = k => /^(empty|uniq|sort|rev|drop|put|gap)$/.test(k), SRX = {par:[/\s?[(（\[［][^()（）\[\]［］]*[)）\]］]/g, '괄호와 그 안의 글'], brk:[/[()（）\[\]［］{}]/g, '괄호'], num:[/\d+/g, '숫자'], eng:[/[A-Za-z]+/g, '영어'], emo:[/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu, '이모지'], quo:[/["'“”‘’「」『』]/g, '따옴표'], sym:[/[^\p{L}\p{N}\p{M}\s\uFFFC]/gu, '기호'], sp:[/ {2,}/g, '이어진 빈칸']};
const sTrim = x => { const a = x.t.length - x.t.trimStart().length, z = x.t.trimEnd().length; return {...x, t:x.t.slice(a, Math.max(a, z)), m:x.m.slice(a, Math.max(a, z))}; };
// 글자 바꾸기: 앞 글자의 색과 크기를 잇는다
function sRep(x, re, b) { let t = '', m = '', at = 0, n = 0; for (const h of x.t.matchAll(re)) { if (!h[0]) continue; t += x.t.slice(at, h.index) + b; m += x.m.slice(at, h.index) + rep(x.m[h.index], b.length); at = h.index + h[0].length; n++; } return n ? [{...x, t:t + x.t.slice(at), m:m + x.m.slice(at)}, n] : [x, 0]; }
const reLit = v => new RegExp(v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), sCut = (x, re, keep) => { const o = []; let at = 0; for (const h of x.t.matchAll(re)) { const z = keep ? h.index + h[0].length : h.index; o.push({...x, t:x.t.slice(at, z), m:x.m.slice(at, z)}); at = h.index + h[0].length; } o.push({...x, t:x.t.slice(at), m:x.m.slice(at)}); return o; };
const sGlue = (a, g) => a.reduce((r, x) => r ? {...r, t:r.t + g + x.t, m:r.m + rep(PL, g.length) + x.m} : x, null), full = x => !!x.t.trim();
function sayDo(D, o) {
  const k = o.k, at = x => atom(x.l), each = f => { let n = 0; const r = D.flatMap(x => { if (at(x)) return [x]; const [y, c] = f(x); n += c; return Array.isArray(y) ? y : [y]; }); return {D:r, n}; }, NOA = {er:'표나 그림, 가로줄을 빼고 골라 주세요'}, any = D.some(at);
  if (k === 'rep') { const r = each(x => sRep(x, reLit(o.a), o.b)), g = r.n; return {...r, say:o.b ? `${sayP(o.a, '을', '를')} ${sayP(o.b, '으로', '로').replace(/([ㄹ])으로$/, '$1로')} ${g}곳 바꿔요` : `${sayNm(o.a)} ${g}개를 지워요`, no:`${sayP(o.a, '이', '가')} 고른 글에 없어요`}; }
  if (k === 'rx') { const [re, nm] = SRX[o.id], r = each(x => sRep(x, re, o.id === 'sp' ? ' ' : '')); return {...r, say:o.id === 'sp' ? `이어진 빈칸 ${r.n}곳을 하나로 줄여요` : `${nm} ${r.n}개를 지워요`, no:`${nm}가 고른 글에 없어요`.replace('글가', '글이')}; }
  if (k === 'case') { const r = each(x => { const t = [...x.t].map(c => /[A-Za-z]/.test(c) ? o.up ? c.toUpperCase() : c.toLowerCase() : c).join(''); return [{...x, t}, t === x.t ? 0 : 1]; }); return {...r, say:`영어를 ${o.up ? '대문자' : '소문자'}로 바꿔요`, no:'바꿀 영어가 없어요'}; }
  if (k === 'split') { const re = reLit(o.v), keep = !o.off && o.v.trim(); const r = each(x => { const c = sCut(x, re, keep).map(sTrim).filter(full); return [c.length ? c : [x], c.length - (c.length ? 1 : 0)]; }); return {...r, say:`${sayNm(o.v)}에서 줄을 나눠요. 모두 ${r.D.filter(x => !at(x) && full(x)).length}줄`, no:`나눌 ${sayP(o.v, '이', '가')} 없어요`}; }
  if (k === 'sent') { const r = each(x => { const c = sCut(x, /(?:[.?!。]+["'”’)]*)(?=\s|$)/g, 1).map(sTrim).filter(full); return [c.length ? c : [x], c.length > 1 ? c.length - 1 : 0]; }); return {...r, say:`문장마다 줄을 나눠요. 모두 ${r.D.filter(x => !at(x) && full(x)).length}줄`, no:'나눌 문장이 없어요'}; }
  if (k === 'join') { if (any) return NOA; const f = D.map((x, i) => i ? sTrim(x) : x).filter(full); return {D:f.length ? [sGlue(f, o.v)] : D, n:f.length - 1, say:`${f.length}줄을 한 줄로 이어요`, no:'이을 줄이 없어요'}; }
  if (k === 'grp') {
    if (any) return NOA; const all = D.map(x => x.t).join('\n'), c = /[,，、]/.test(all) ? /[,，、]/g : D.filter(full).length > 1 && !D.some(x => /\S\s+\S/.test(x.t)) ? null : /\s+/g, it = D.flatMap(x => (c ? sCut(x, c) : [x]).map(sTrim).filter(full)); if (it.length < 2) return {D, n:0, no:'나눌 이름이 둘보다 적어요'}; const g = c && c.source !== '\\s+' && !o.off ? ', ' : ' ', R = []; for (let i = 0; i < it.length; i += o.n) R.push(sGlue(it.slice(i, i + o.n), g)); return {D:R, n:it.length, say:`모두 ${it.length}${o.u}, ${o.n}${o.u}씩 ${R.length}줄${o.off ? '. 쉼표는 없애요' : ''}`};
  }
  if (k === 'empty') { const r = D.filter(x => at(x) || full(x)); return {D:r, n:D.length - r.length, say:`빈 줄 ${D.length - r.length}개를 지워요`, no:'빈 줄이 없어요'}; }
  if (k === 'drop') { const v = o.v, h = x => { const t = x.t.trim(); return !!t && (o.w === 'a' ? t.startsWith(v) : o.w === 'z' ? t.endsWith(v) : o.w === 'no' ? !x.t.includes(v) : x.t.includes(v)); }, r = D.filter(x => at(x) || !h(x)); return {D:r, n:D.length - r.length, say:`${D.length - r.length}줄을 지워요`, no:'그런 줄이 없어요'}; }
  if (k === 'put') return {...each(x => full(x) ? [o.w === 'a' ? {...x, t:o.v + x.t, m:rep(x.m[0] || PL, o.v.length) + x.m} : {...x, t:x.t + o.v, m:x.m + rep(x.m[x.m.length - 1] || PL, o.v.length)}, 1] : [x, 0]), say:`줄마다 ${o.w === 'a' ? '앞' : '뒤'}에 ${sayP(o.v.trim() || o.v, '을', '를')} 붙여요`, no:'붙일 줄이 없어요'};
  if (k === 'gap') { let c = 0; const f = D.filter(x => at(x) || full(x)), R = []; f.forEach((x, i) => { R.push(x); if ((i + 1) % o.n === 0 && i < f.length - 1) { R.push({l:null, t:'', m:''}); c++; } }); return {D:R, n:c, say:`${o.n}줄마다 빈 줄을 넣어요`, no:`${o.n}줄보다 많지 않아요`}; }
  // 정렬과 겹친 것: 줄이 여럿이면 줄끼리, 한 줄이면 쉼표로 나눈 것끼리
  if (any) return NOA; const f = D.filter(full), one = f.length === 1 && /,/.test(f[0].t), it = one ? sCut(f[0], /,/g).map(sTrim).filter(full) : f, nm = one ? '개' : '줄', back = R => one ? [sGlue(R, ', ')] : R;
  if (k === 'uniq') { const s = new Set(), R = it.filter(x => { const t = x.t.trim(); return !s.has(t) && s.add(t); }); return {D:R.length < it.length ? back(R) : D, n:it.length - R.length, say:`겹친 ${it.length - R.length}${nm}를 지우고 ${R.length}${nm}를 남겨요`.replace(/줄를/g, '줄을'), no:'겹친 것이 없어요'}; }
  const R = k === 'rev' ? it.slice().reverse() : it.slice().sort((a, b) => o.d * a.t.trim().localeCompare(b.t.trim(), 'ko', {numeric:true})), n = R.some((x, i) => x !== it[i]) ? 1 : 0; return {D:n ? back(R) : D, n, say:k === 'rev' ? `${it.length}${nm}의 순서를 뒤집어요` : `${it.length}${nm}를 ${o.d > 0 ? '가나다순으로' : '거꾸로'} 놓아요`.replace('줄를', '줄을'), no:'이미 그 순서예요'};
}
function sayRun(ls, s, ops) {
  let [p, a] = s.a, [q, z] = s.z; if (q > p && z === 0 && (ls[q].t || q < ls.length - 1)) { q--; z = ls[q].t.length; } 
  // 줄에 하는 일은 줄 전체로 넓혀 본다. 고르지 않은 글이 지워지거나 자리를 옮기게 되면 넓히지 않는다: 한 줄의 가운데면 고른 것끼리만, 아니면 다시 골라 달라고 한다
  if (ops.some(o => sayWhole(o.k))) {
    const cutOff = (ls[p].t.slice(0, a) + ls[q].t.slice(z)).trim(), W = ops.filter(o => sayWhole(o.k)); if (!cutOff || ops.every(o => /^(empty|put|gap)$/.test(o.k))) { a = 0; z = ls[q].t.length; }
    else if (p === q && W.every(o => /^(uniq|sort|rev)$/.test(o.k))) { const x = ls[p].t.slice(a, z); if (x.trim()) { a += x.length - x.trimStart().length; z -= x.length - x.trimEnd().length; } } else return {er:'줄의 일부만 골랐어요. 줄 처음부터 끝까지 골라 주세요'};
  }
  let D = ls.slice(p, q + 1).map((l, i) => { const f = i ? 0 : a, e = i === q - p ? z : l.t.length; return {l, t:l.t.slice(f, e), m:l.m.slice(f, e)}; }); const x0 = ls[p], y0 = ls[q], pre = [x0.t.slice(0, a), x0.m.slice(0, a)], post = [y0.t.slice(z), y0.m.slice(z)], say = []; let n = 0, no = '';
  for (const o of ops) { const r = sayDo(D, o); if (r.er) return {er:r.er}; if (r.n) { D = r.D; n += r.n; say.push(r.say); } else no = no || r.no; } if (!n) return {er:no || '바꿀 것이 없어요'}; if (no) say.push(no);
  if (!D.length) D = [{l:x0, t:'', m:''}]; const used = new Set(), out = D.map((x, i) => { let t = x.t, m = x.m; if (!i) { t = pre[0] + t; m = pre[1] + m; } if (i === D.length - 1) { t += post[0]; m += post[1]; } if (!x.l) return ln('', ''); if (!used.has(x.l.i)) { used.add(x.l.i); return {...x.l, t, m}; } const {i:_, r, ...k} = x.l; if (k.b === 3) { k.b = 0; k.q = ''; } if (k.b === 4) k.q = ''; return ln(t, m, {...k, t, m}); });
  const e = D.length - 1, L1 = out[e]; return {ls:[...ls.slice(0, p), ...out, ...ls.slice(q + 1)].map(l => ({...l})), sel:{a:[p, a], z:[p + e, L1.t.length - post[0].length]}, say:say.join('\n'), out:D.map(x => x.t), n};
}
/* ----- 화면 ----- */
const SAYX = ['*표를 모두 삭제해', '*표를 모두 #으로 바꿔', '쉼표 없애면서 5명씩 줄바꿈해', '빈 줄을 모두 지워', '가나다순으로 정렬해'], sayQ = () => { try { const l = JSON.parse(lsGet('noteapp_say') || '[]'); return Array.isArray(l) ? l.filter(x => typeof x === 'string') : []; } catch (_) { return []; } };
function sayOpen() { if (tcx || TC) { toast('표의 칸 안에서는 아직 쓸 수 없어요\n표 밖의 글을 골라 주세요'); return; } const s = S.edit ? sel() : null, ls = L(), all = !s || flat(s), r = all ? {a:[0, 0], z:[ls.length - 1, ls[ls.length - 1].t.length]} : s; nearX(); sheet({k:'say', q:'', s:r, all, n:S.id, v:S.v, src:ls, qt:plainOf(cut(ls, r))}); const e = $('sayq'); if (e) e.focus(); }
const sayTry = o => { if (!o.q.trim()) return null; const ops = sayRead(o.q, o.qt); return ops ? sayRun(o.src, o.s, ops) : {un:1}; };
function sayPre(o) {
  const r = o.r = sayTry(o); if (!r) return `<div class="lbl">이렇게 말해 보세요. 키보드의 마이크로 말해도 돼요</div><div class="aqr">${[...new Set([...sayQ(), ...SAYX])].slice(0, 8).map(x => `<button class="chip" data-act="sayX" data-v="${esc(x)}">${esc(short(x, 26))}</button>`).join('')}</div>`;
  if (r.un) return `<div class="apn0"><span>이 말은 앱이 혼자 할 수 없어요. 지우기, 바꾸기, 줄 나누기와 잇기, 정렬은 바로 돼요. 바꿀 글자를 ‘따옴표’에 넣으면 더 잘 알아들어요</span></div>`; if (r.er) return `<div class="apn0"><span>${esc(r.er)}</span></div>`;
  const w = r.out.slice(0, 14); return `<div class="sayr">${esc(r.say).replace(/\n/g, '<br>')}</div><div class="sayp">${w.map(t => `<div>${esc(short(t, 220)) || '&nbsp;'}</div>`).join('')}${r.out.length > 14 ? `<small>${r.out.length - 14}줄 더 있어요</small>` : ''}</div>`;
}
SH.say = o => ['말로 고치기', `<div class="aqt"><span>${o.all ? '<b>노트 전체</b><br>' : ''}${esc(short(o.qt, 220)).replace(/\n/g, '<br>')}</span></div><textarea class="fld aqi" id="sayq" rows="2" placeholder="이 글을 어떻게 고칠까요" aria-label="고칠 말">${esc(o.q)}</textarea><div id="sayo" aria-live="polite">${sayPre(o)}</div>`, `<button class="btn pri w" id="sayb" data-act="sayGo"${o.r && o.r.ls ? '' : ' disabled'}>바꾸기</button>`];
function sayDraw() { const o = S.sheet; if (!o || o.k !== 'say') return; o.q = $('sayq').value; $('sayo').innerHTML = sayPre(o); $('sayb').disabled = !(o.r && o.r.ls); }
document.addEventListener('input', e => { if (e.target && e.target.id === 'sayq') sayDraw(); });
document.addEventListener('keydown', e => { if (e.target && e.target.id === 'sayq' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ACT.sayGo(); } });
Object.assign(ACT, {
  say() { sayOpen(); }, sayX(e) { $('sayq').value = e.dataset.v; sayDraw(); },
  // 보여 준 그대로만 넣는다: 그 사이 다른 기기의 글이 들어왔으면 다시 고르게 한다. 쓰기가 끝나며 줄들이 새 배열이 되므로 고른 줄들의 속으로 견준다
  sayGo() { const o = S.sheet; if (!o || o.k !== 'say') return; sayDraw(); let r = o.r; if (!r || !r.ls) return; const key = ls => JSON.stringify(ls.slice(o.s.a[0], o.s.z[0] + 1).map(l => [l.i, l.t, l.m, l.x, l.b, l.lv, l.h])), same = S.id === o.n && S.v === o.v && key(L()) === key(o.src); if (same) r = sayRun(L(), o.s, sayRead(o.q, o.qt)); if (!same || !r.ls) { closeSheet(); toast('그 사이 글이 바뀌었어요\n다시 골라 주세요'); return; } lsSet('noteapp_say', JSON.stringify([o.q.trim(), ...sayQ().filter(x => x !== o.q.trim())].slice(0, 5))); closeSheet(); push(o.s); vr().ls = cl(r.ls); patch(); if (S.edit) setSel(r.sel.a, r.sel.z); else S.last = r.sel; after(); toast(r.say.split('\n')[0], ['되돌리기', () => undo()]); }
});
