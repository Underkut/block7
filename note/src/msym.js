/* ---------- 회의록 모드의 줄 안 기호 ---------- (HB 12/31 00:49, 00:51. 회의록 앱의 atOf · asOf 와 같은 뜻으로 읽는다)
   []  어디에 쓰든 그 줄 맨 앞의 체크박스가 된다      @이름  전할 일. 맨 앞에 비행기, 이름은 쓴 자리에 남는다
   =   일=사람, 사람=일 모두. 아는 이름이 있는 쪽이 담당자다. 양쪽이 숫자면 계산이고, 어느 쪽인지 모르면 짐작하지 않고 눌러서 고르게 한다 */
var MS = (function () {
  const N = new Set(), NO = new Set(), T = /(담임목사|부목사|교육전도사|행정간사|목사|강도사|전도사|간사|집사|권사|장로|사모|선생|교사|부장|팀장|리더|셀장|대표|형제|자매|님)+$/, bare = s => { const b = s.replace(T, ''); return b.length > 1 ? b : s; }, num = s => /^[\d.,%₩원()+\-*/×÷]+$/.test(s);
  const known = s => { const b = bare(s); return b.length > 1 && [...N].some(n => n === b || n.length > 2 && n.slice(1) === b); };
  const AT = /(^|[\s(,·、&+/])@([^\s@=,·、()&+/]*)/, hasAt = t => { const m = AT.exec(t); return !!m && !/^[\w.-]+\.[a-z]/i.test(m[2]); };
  function eqs(t) {
    const o = []; for (let p = t.indexOf('='); p >= 0; p = t.indexOf('=', p + 1)) {
      if (/[=<>!:+*/%&?~-]/.test(t[p - 1] || '') || /[=>]/.test(t[p + 1] || '')) continue; { const w = /\S*$/.exec(t.slice(0, p))[0] + /^\S*/.exec(t.slice(p))[0]; if (/:\/\/|www\.|[?&#][\w.-]*=/.test(w)) continue; } const L = /([^\s=,·]+)\s?$/.exec(t.slice(0, p)), R = /^\s?([^\s=,·]+(?:, ?[^\s=,·]+)*)/.exec(t.slice(p + 1)); if (!L || !R || num(L[1]) || num(R[1])) continue;
      const rs = R[1].split(/, ?/), l0 = L.index, r0 = p + 1 + R[0].length - R[1].length, k = L[1] + '=' + R[1]; if (NO.has(k)) continue; const rn = []; let q = r0; for (const x of rs) { if (!known(x)) break; const a = t.indexOf(x, q); rn.push([a, a + x.length]); q = a + x.length; }
      if (rn.length) o.push({p, who:rn}); else if (known(L[1])) o.push({p, who:[[l0, l0 + L[1].length]]}); else o.push({p, who:[], l:L[1], r:rs[0], k}); }
    return o; }
  const esc = s => String(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  // 그려진 글(html)에 이름표를 입힌다. 글자는 하나도 바뀌지 않는다
  function mark(html, at) {
    if (!/[=@]/.test(html)) return html; const P = html.split(/(<[^>]*>)/), t = P.map(x => x[0] === '<' && /^<[a-z/]/i.test(x) ? '' : esc(x)).join(''), S = []; if (at !== false) { const g = new RegExp(AT.source, 'g'); let m; while ((m = g.exec(t))) if (!/^[\w.-]+\.[a-z]/i.test(m[2])) S.push([m.index + m[1].length, m.index + m[0].length, 'nat']); }
    eqs(t).forEach(e => { S.push([e.p, e.p + 1, e.who.length ? 'neq' : 'neq q']); e.who.forEach(w => S.push([w[0], w[1], 'nwho'])); }); if (!S.length) return html; S.sort((a, b) => a[0] - b[0]);
    let n = 0; return P.map(x => { if (x[0] === '<' && /^<[a-z/]/i.test(x)) return x; const y = esc(x), a = n; n += y.length; let h = '', k = 0; for (const [s, e, c] of S) { const p = Math.max(s - a, k), q = Math.min(e - a, y.length); if (q <= p || p < 0) continue; h += enc(y.slice(k, p)) + `<span class="${c}">` + enc(y.slice(p, q)) + '</span>'; k = q; } return h + enc(y.slice(k)); }).join(''); }
  const enc = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  return {N, NO, known, bare, hasAt, eqs, mark};
})();
/* 되돌리기 어려운 것을 묻는 작은 판. 단추 바로 밑에 뜨고, 바깥을 누르면 닫힌다 */
function nlAsk(btn, o) {
  const old = document.querySelector('.nlq'); if (old) old.remove(); const A = document.getElementById('app').getBoundingClientRect(), r = btn.getBoundingClientRect(), e = document.createElement('div'); e.className = 'nlq'; e.setAttribute('role', 'alertdialog'); e.innerHTML = '<b></b><p></p><div><button type="button" class="n">그대로 두기</button><button type="button" class="y"></button></div>'; e.querySelector('b').textContent = o.t; e.querySelector('p').textContent = o.s; e.querySelector('.y').textContent = o.y;
  document.getElementById('app').append(e); const w = Math.min(300, A.width - 20); e.style.width = w + 'px'; e.style.left = Math.max(10, Math.min(A.width - w - 10, r.right - A.left - w + 8)) + 'px'; e.style.top = r.bottom - A.top + 8 + 'px'; const an = e.animate && e.animate([{opacity:0, transform:'translateY(-6px) scale(.98)'}, {opacity:1, transform:'none'}], {duration:300, easing:'cubic-bezier(.33,.62,.08,1)'}); void an;
  const x = () => { document.removeEventListener('pointerdown', out, true); document.removeEventListener('keydown', esk, true); if (!e.isConnected) return; const a = e.animate && e.animate([{opacity:1}, {opacity:0}], {duration:200}); if (a) a.onfinish = () => e.remove(); else e.remove(); setTimeout(() => e.remove(), 400); }, out = v => { if (!e.contains(v.target)) x(); }, esk = v => { if (v.key === 'Escape') { v.stopPropagation(); x(); } }; setTimeout(() => { document.addEventListener('pointerdown', out, true); document.addEventListener('keydown', esk, true); }, 0);
  e.querySelector('.n').onclick = v => { v.stopPropagation(); x(); }; e.querySelector('.y').onclick = v => { v.stopPropagation(); x(); o.f(); };
}
