/* monday — 순수 계산 (노트앱 2단계, HB 2026-12-26 "먼데이닷컴 관련 기능도 강력하고 예쁘게 만들어줘")
 *
 * monday 가 준 답을 앱의 모양으로 바꾸고, 앱이 보낸 것이 맞는 모양인지 본다. 밖에 묻는 일은 mon.js.
 *   ⚠️ 쓰기는 mon.js 의 WRITE 여섯뿐이고, 앱의 확인 창에서 HB 가 누른 것만 하나씩 온다. 지우는 요청은 두지 않는다.
 *   ⚠️ 보드의 이름 · 열은 교회 담당자의 것이다. 바뀌면 짐작하지 말고 { err } 로 알린다.
 */
"use strict";
const WEEK = { ad: "9948572376", video: "18444976411", videoOld: "1369332975", verse: "6353654594" }, VIDEO_FROM = "2026-12-27";
const sq = (t) => String(t == null ? "" : t).replace(/\s+/g, "");
const id = (v) => (/^\d{1,20}$/.test(String(v == null ? "" : v)) ? String(v) : "");
const day = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) && !isNaN(new Date(v + "T00:00:00Z")) ? String(v) : "");
const kst = (iso) => { const d = new Date(String(iso || "")); return isNaN(d) ? "" : new Date(d.getTime() + 9 * 3600e3).toISOString().slice(0, 16); };
const url = (u) => (/^https:\/\/[a-z0-9-]+\.monday\.com\/[^\s"'<>]*$/i.test(String(u || "")) ? String(u) : "");
const cut = (t, n) => { t = String(t == null ? "" : t); return t.length > n ? t.slice(0, n) + "…" : t; };

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const ent = (t) => String(t).replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => { if (e[0] === "#") { const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ""; } return ENT[e.toLowerCase()] === undefined ? m : ENT[e.toLowerCase()]; });
/* 업데이트의 HTML → 글. 사람 부르기는 '@이름⁠'(뒤에 안 보이는 U+2060), 나를 부른 것은 '@나⁠' — 앱이 이 표시로 굵게 하고 '답을 기다리는 글'을 고른다 */
function text(html, me, max = 6000) {
  let t = String(html || "").replace(/\ufeff/g, "").replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (m, at, inn) => { const w = /data-mention-id=["']?(\d+)/i.exec(at), n = inn.replace(/<[^>]+>/g, "").replace(/^\s*@/, "").trim(); if (/data-mention-type|user_mention/i.test(at) && n) return "@" + (w && w[1] === String(me) && !/type=["']?(?:team|board|project)/i.test(at) ? "나" : n) + "\u2060"; if (/data-asset_id/i.test(at)) return n ? `[파일: ${n}]` : ""; const h = /href=["']([^"']+)/i.exec(at); return h && /^https?:/i.test(h[1]) && !n.includes("://") ? `${n} (${h[1]})` : inn; });
  t = t.replace(/<br\s*\/?>/gi, "\n").replace(/<li\b[^>]*>/gi, "\n- ").replace(/<\/(p|div|h[1-6]|ul|ol|tr|blockquote)>/gi, "\n").replace(/<img\b[^>]*>/gi, "[그림]").replace(/<[^>]+>/g, "");
  return cut(ent(t).replace(/[ \t\u00a0]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim(), max);
}
// 상태의 색 → 앱의 다섯 색. 끝난 상태는 초록
function tone(l) {
  if (l.is_done) return "ok"; const m = /^#?([0-9a-f]{6})$/i.exec(l.hex || ""); if (!m) return "gr";
  const n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, hi = Math.max(r, g, b), lo = Math.min(r, g, b); if (hi - lo < 40) return "gr";
  const d = hi - lo, h = ((hi === r ? ((g - b) / d) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360;
  return h < 18 || h >= 320 ? "no" : h < 65 ? "do" : h < 170 ? "ok" : "bl";
}
const labels = (c) => { const s = c && c.settings, l = s && Array.isArray(s.labels) ? s.labels : []; return l.filter((x) => !x.is_deactivated).sort((a, b) => (a.index || 0) - (b.index || 0)).map((x) => [String(x.label || "").trim() || "빈칸", tone(x), String(x.id)]); };
const first = (cols, ty) => (cols || []).find((c) => c.type === ty) || null, byT = (cols, t, ty) => (cols || []).find((c) => sq(c.title) === sq(t) && (!ty || c.type === ty)) || null;
// 사람 모으기: 나는 'me', 팀은 't숫자'
function folk(me) { const mp = {}; return { mp, u: (x) => { if (!x || !x.id) return "x"; const k = String(x.id) === String(me) ? "me" : String(x.id).startsWith("-") ? "auto" : String(x.id); if (k !== "me") mp[k] = k === "auto" ? "자동화" : cut(x.name || mp[k] || "이름 없음", 40); return k; }, w: (p) => { const k = p.kind === "team" ? "t" + p.id : String(p.id) === String(me) ? "me" : String(p.id); if (k !== "me" && !mp[k]) mp[k] = ""; return k; } }; }
const val = (it, c) => (c && (it.column_values || []).find((v) => v.id === c.id)) || null;

function board(b) {
  const cs = b.columns || [], st = first(cs, "status"), who = first(cs, "people"), due = first(cs, "date");
  return { id: String(b.id), n: cut(b.name, 120), ws: cut((b.workspace && b.workspace.name) || "기본", 60), url: url(b.url), sl: labels(st), cs: { st: st ? st.id : "", who: who ? who.id : "", due: due ? due.id : "" }, gs: (b.groups || []).filter((g) => !g.archived && !g.deleted).map((g, i) => [cut(g.title, 80), i % 10, String(g.id)]) };
}
function item(it, B, F, cols) {
  const c = B.cs, st = val(it, { id: c.st }), who = val(it, { id: c.who }), due = val(it, { id: c.due }), g = B.gs.findIndex((x) => x[2] === String((it.group || {}).id));
  const o = { id: String(it.id), n: cut(it.name, 300), g: g < 0 ? 0 : g, st: st ? B.sl.findIndex((l) => l[2] === String(st.index)) : -1, who: ((who && who.persons_and_teams) || []).map(F.w), due: day(due && due.date), url: url(it.url), sub: (it.subitems || []).slice(0, 60).map((s) => { const v = (s.column_values || []).find((x) => x.type === "status"); return [cut(s.name, 200), v && v.text ? cut(v.text, 40) : "", v && v.label_style ? tone({ hex: v.label_style.color, is_done: v.is_done }) : "gr", String(s.id)]; }) };
  const tx = {}; if (cols) for (const v of it.column_values || []) { if (!/^(text|long_text)$/.test(v.type) || !String(v.text || "").trim()) continue; const k = cols.find((x) => x.id === v.id); if (k && Object.keys(tx).length < 8) tx[cut(k.title, 60)] = cut(v.text.trim(), 4000); } o.tx = tx; return o;
}
const post = (u, me, F) => ({ id: String(u.id), by: F.u(u.creator), at: kst(u.created_at), t: text(u.body, me) });
const ups = (l, me, F) => (l || []).map((u) => ({ ...post(u, me, F), re: (u.replies || []).map((r) => post(r, me, F)).sort((a, b) => (a.at < b.at ? -1 : 1)).slice(-40) }));

/* 그 주일 자료 (HB 12/26 03:10, 03:14): 하위 항목에서 '구두'가 체크된 것, 또는 '구두광고' 항목의 하위 항목. 글은 '글 제목' · '글 내용', 비어 있으면 말풍선(업데이트)의 글
   ad 하나 = [제목, 글, 살펴볼 까닭?, 업데이트의 글인가?]. 까닭이 있으면 앱이 저절로 넣지 않고 보여만 준다 */
const gDay = (t) => { const m = /(20\d{2})\s*\.\s*(\d{1,2})\s*\.\s*(\d{1,2})/.exec(String(t || "")); return m ? `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}` : ""; };
function subPlan(cols) { const say = byT(cols, "구두", "checkbox"), t = byT(cols, "글 제목"), b = byT(cols, "글 내용"), st = first(cols, "status"); return say && t && b ? { say: say.id, t: t.id, b: b.id, st: st ? st.id : "" } : { err: "shape" }; }
function adOne(s, p, me) {
  const v = (k) => String(((s.column_values || []).find((x) => x.id === k) || {}).text || "").replace(/\r/g, "").trim(), st = p.st ? v(p.st) : "";
  if (sq(st) === "소식없음") return null; let t = v(p.t), b = v(p.b), up = 0; const u = !b && (s.updates || [])[0]; if (u) { b = text(u.body, me).replace(/\u2060/g, ""); up = b ? 1 : 0; } if (!t && !b) return null; if (!t) t = String(s.name || "").trim();
  const why = up ? "업데이트에만 있음" : /게시(종료|취소)/.test(sq(st)) ? st : ""; return { a: [cut(t, 200), cut(b, 3000), ...(why ? [why] : []), ...(up ? [1] : [])], say: !!v(p.say) };
}
function ads(items, p, me, old) {
  const own = (items || []).filter((i) => /^구두광고/.test(sq(i.name))), out = [], key = (a) => sq(a[0]) + "\n" + sq(a[1]), seen = new Set(), was = new Set((old || []).map(key));
  for (const i of [...(items || []).filter((x) => !own.includes(x)), ...own]) for (const s of i.subitems || []) { const o = adOne(s, p, me); if (!o || !(o.say || own.includes(i)) || seen.has(key(o.a))) continue; seen.add(key(o.a)); if (!o.a[2] && was.has(key(o.a))) o.a[2] = "지난주와 같음"; out.push(o.a); }
  return out.slice(0, 40);
}
/* 악보 사이트의 공개 쪽 '주일예배 송리스트' (첫 쪽만, 로그인 없음): h2 = '12/27 분당 주일 2부' + 주제 + '4곡', 그 아래 '4. (헌금)' + <a>한글 제목 <b>영어 제목</b></a>.  가사는 읽지 않는다 */
const plain = (h) => ent(String(h || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const noMean = (t) => !sq(t).replace(/\d{1,2}\/\d{1,2}|주일|[1-3]부|예배/g, "").replace(/[^가-힣A-Za-z0-9]/g, "");
function songs(html, d, campus = "분당", parts = ["2부", "3부"]) {
  const h = String(html || "").replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ""), hs = [...h.matchAll(/<h2\b[\s\S]*?<\/h2>/gi)], out = {}, [, mo, da] = d.split("-").map(Number); let any = 0;
  hs.forEach((m, i) => {
    const st = [...m[0].matchAll(/<strong\b[^>]*>([\s\S]*?)<\/strong>/gi)].map((x) => plain(x[1])), w = /^(\d{1,2})\/(\d{1,2})\s+(\S+)\s+주일\s*([1-3]부)/.exec(st[0] || plain(m[0])); if (!w) return; any++; if (+w[1] !== mo || +w[2] !== da || w[3] !== campus || !parts.includes(w[4]) || out[w[4]]) return;
    const seg = h.slice(m.index + m[0].length, hs[i + 1] ? hs[i + 1].index : h.length), s = []; let g = -1;
    for (const a of seg.matchAll(/(\d{1,2})\s*\.\s*((?:\(|&#40;)\s*(?:헌금|성찬)\s*(?:\)|&#41;))?(?:\s|&nbsp;|<\/?(?:span|b|strong|small|em)\b[^>]*>)*<a\b[^>]*>([\s\S]*?)<\/a>/gi)) { const ko = plain(a[3].replace(/<(b|strong)\b[\s\S]*?<\/\1>/gi, " ")), t = ko || plain(a[3]); if (!t) continue; if (/헌금/.test(a[2] || "") && g < 0) g = s.length; s.push(cut(t, 120)); }
    out[w[4]] = { p: w[4], t: noMean(st[1] || "") ? "" : cut(st[1], 160), s: s.length ? s : null, g: g < 0 ? s.length - 1 : g, mk: g < 0 ? 0 : 1 };
  });
  return any ? { list: parts.map((p) => out[p] || { p, s: null }) } : { err: "shape" };
}
/* 올릴 글: 앞에 붙은 사람 부르기는 monday 가 스스로 앞에 넣으므로 뺀다(mentions_list). 나머지는 그대로, 꾸밈 글자는 풀어 둔다 */
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function bodyOf(t, at) { let s = String(t || "").replace(/\u2060/g, "").trim(); const ns = (at || []).map((x) => String(x.n || "")).filter(Boolean).sort((a, b) => b.length - a.length); for (let go = true; go;) { go = false; for (const n of ns) if (s.startsWith("@" + n)) { s = s.slice(n.length + 1).trimStart(); go = true; } } for (const n of ns) s = s.split("@" + n).join(n); return esc(s).replace(/ {2}/g, " &nbsp;").replace(/\r?\n/g, "<br>"); }
// 날짜만 바꾼다. 시각이 있으면 그대로 둔다: monday 는 날짜와 시각을 세계 표준시로 적어 두어서 보이는 날과 하루 다를 수 있다. 그 차이까지 옮긴다
function dueVal(v, w) { let raw = {}; try { raw = typeof (w || {}).value === "string" ? JSON.parse(w.value) : (w || {}).value || {}; } catch (e) { /* 빈 값 */ } if (!raw.time) return { date: v }; const d = (x) => Date.parse(x + "T00:00:00Z"), off = day(raw.date) && day(w.date) ? d(raw.date) - d(w.date) : 0; return { date: new Date(d(v) + (Math.abs(off) <= 864e5 ? off : 0)).toISOString().slice(0, 10), time: raw.time }; }
module.exports = { dueVal, WEEK, VIDEO_FROM, sq, id, day, kst, url, text, tone, labels, first, byT, folk, board, item, ups, gDay, subPlan, ads, songs, bodyOf, cut };
