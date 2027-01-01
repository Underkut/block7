/* 회의록 앱의 가벼운 먼데이 — 순수 계산 (HB 2027-01-01 "필요한 부분만 가져와서 가볍고 빠르고 간단하게")
 *
 * monday 가 준 답 → 앱의 모양, 앱이 보낸 값 → monday 가 받는 모양. 밖에 묻는 일은 mw.js, 글과 색을 읽는 일은 노트앱과 같은 mon-core.js.
 *   열의 값(v)은 종류마다 정해진 모양 하나: 상태 = 라벨 번호 글자(고른 적이 없어 기본 라벨이 보이는 것은 '~이름') · 사람 = [me | 번호 | t팀번호] · 날짜 = 2027-01-03 · 기간 = [부터, 까지] · 숫자 = 수 · 고르기 = [이름] · 체크 = true/false
 *   · 링크 = {u, t} · 파일 = [첨부 번호] · 연결 = [[항목, 이름]] · 고친 때 = [사람, 때]. 그 밖은 보이는 글 그대로이고 고치지 않는다.
 */
"use strict";
const C = require("./mon-core");
const SKIP = new Set(["name", "subtasks", "button", "item_id", "integration", "progress", "color_picker", "vote", "unsupported", "item_assignees", "group"]);
const TY = { people: "people", person: "people", team: "people", status: "status", date: "date", timeline: "timeline", text: "text", long_text: "long_text", numbers: "numbers", dropdown: "dropdown", checkbox: "checkbox", link: "link", file: "file", board_relation: "board_relation", dependency: "board_relation", mirror: "mirror", formula: "mirror", last_updated: "last_updated", creation_log: "creation_log", auto_number: "auto_number", phone: "phone", email: "email", doc: "doc", direct_doc: "doc" };
const WRITES = new Set(["status", "people", "date", "timeline", "text", "long_text", "numbers", "dropdown", "checkbox", "link", "phone", "email"]);
const d10 = (x) => C.day(String(x || "").slice(0, 10)), at = (iso) => C.kst(iso).replace("T", " ");
const unit = (v) => { const s = String(v.symbol || "").trim(); return s ? [C.cut(s, 12), v.direction === "left" ? "l" : "r"] : null; };

// 보드: 열은 보일 것만. 상태의 라벨은 꺼 둔 것도 함께(예전 값이 이름 없이 비지 않게), 넷째 칸이 1 이면 고를 수는 없다
function board(b) {
  const cols = (b.columns || []).filter((c) => !SKIP.has(c.type)).slice(0, 80).map((c) => {
    const o = { id: String(c.id), t: C.cut(c.title, 80), ty: TY[c.type] || "etc" }, s = c.settings || {};
    if (c.type === "status") o.l = (Array.isArray(s.labels) ? s.labels : []).slice().sort((x, y) => (x.index || 0) - (y.index || 0)).map((x) => [C.cut(String(x.label || "").trim() || "빈칸", 60), C.tone(x), String(x.id), ...(x.is_deactivated ? [1] : [])]);
    if (c.type === "dropdown") o.l = (Array.isArray(s.labels) ? s.labels : []).filter((x) => !x.is_deactivated).map((x) => C.cut(String(x.label || x.name || "").trim(), 80)).filter(Boolean);
    if (c.type === "team" || c.type === "person") o.ro = 1; return o;
  });
  return { id: String(b.id), n: C.cut(b.name, 120), ws: C.cut((b.workspace && b.workspace.name) || "기본", 60), url: C.url(b.url), ...(b.groups ? {} : { part: 1 }), ...(b.type === "sub_items_board" ? { su: 1 } : {}), cols, gs: (b.groups || []).filter((g) => !g.archived && !g.deleted).map((g) => [String(g.id), C.cut(g.title, 80)]) };
}
// 지금 묶음: 이름에 날짜가 있는 묶음(주마다 하나) 가운데 오늘이거나 그 뒤로 가장 가까운 것, 없으면 가장 최근의 것. 날짜 이름이 아니면 맨 위
const gDay = (t) => { const m = /(\d{1,2})\s*[./]\s*(\d{1,2})\.?\s+of\s+(20\d{2})/i.exec(String(t || "")); return C.gDay(t) || (m ? `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}` : ""); };   // '12.29 of 2026.' 처럼 적힌 묶음도 있다
function cur(gs, today) {
  const d = gs.map((g) => [gDay(g[1]), g[0]]).filter((g) => g[0]); if (d.length < 2) return gs[0] ? gs[0][0] : "";
  const up = d.filter((g) => g[0] >= today).sort((a, b) => (a[0] < b[0] ? -1 : 1))[0], dn = d.sort((a, b) => (a[0] < b[0] ? 1 : -1))[0]; return (up || dn)[1];
}

/* 첨부 모으기: AS = {번호: {id, n, x, sz, img, u 한 시간짜리 주소}}. 주소는 monday 가 준 것만 */
const fileUrl = (u) => (/^https:\/\/files-monday-com\.s3(\.[a-z0-9-]+)?\.amazonaws\.com\/[^\s"'<>]+$/.test(String(u || "")) ? String(u) : "");
const ext = (n, x) => (String(x || "").replace(/^\./, "") || (/\.([a-z0-9]{1,8})$/i.exec(n || "") || ["", ""])[1]).toLowerCase().slice(0, 8), IMG = /^(png|jpe?g|gif|webp|heic|heif|bmp|svg)$/;
function asset(AS, a) { if (!a || !C.id(a.id)) return ""; const k = String(a.id), nm = String(a.name || "").normalize("NFC"), o = AS[k] || (AS[k] = { id: k, n: C.cut(nm || "파일", 160), x: "", sz: 0, img: 0, u: "" }); if (nm) o.n = C.cut(nm, 160); o.x = ext(o.n, a.file_extension) || o.x; if (+a.file_size > 0) o.sz = +a.file_size; if (a.public_url) o.u = fileUrl(a.public_url); o.img = a.is_image || IMG.test(o.x) ? 1 : 0; return k; }
function link(AS, n, u) { if (!/^https?:\/\/[^\s"'<>]+$/i.test(String(u || ""))) return ""; const k = "l" + [...String(u)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36); AS[k] = { id: k, n: C.cut(n || u, 160), x: "", sz: 0, img: 0, l: String(u) }; return k; }

// 열 하나의 값. 비었으면 undefined
function cell(v, F, AS) {
  const tx = String(v.text == null ? "" : v.text).trim();
  switch (TY[v.type]) {
    case "status": return v.index === null || v.index === undefined ? (tx ? "~" + C.cut(tx, 60) : undefined) : String(v.index);
    case "people": { const l = (v.persons_and_teams || []).map(F.w); return l.length ? l : tx || undefined; }
    case "date": return C.day(v.date) || undefined;
    case "timeline": { const a = d10(v.from), b = d10(v.to); return a && b ? [a, b] : undefined; }
    case "numbers": return v.number === null || v.number === undefined ? undefined : +v.number;
    case "dropdown": { const l = (v.values || []).map((x) => C.cut(x.label, 80)).filter(Boolean); return l.length ? l : undefined; }
    case "checkbox": return !!v.checked;
    case "link": return v.url ? { u: C.cut(v.url, 2000), t: C.cut(v.url_text || "", 200) } : undefined;
    case "file": { const l = (v.files || []).map((f) => (f.asset_id ? asset(AS, { id: f.asset_id, name: f.name, is_image: f.is_image }) : f.url ? link(AS, f.name || "문서", f.url) : "")).filter(Boolean); return l.length ? l : undefined; }
    case "board_relation": { const ids = (v.linked_item_ids || []).map(String), full = new Map((v.linked_items || []).map((x) => [String(x.id), x.name])), one = String(v.display_value || "").trim(), ps = ids.length > 1 ? one.split(", ") : [one]; return ids.length ? ids.slice(0, 40).map((i, k) => [i, C.cut(full.get(i) || (ps.length === ids.length ? ps[k] : "") || "연결된 항목", 200)]) : undefined; }
    case "mirror": return C.cut(String(v.display_value == null ? tx : v.display_value).trim(), 1000) || undefined;
    case "last_updated": return v.updated_at ? [F.w({ id: v.updater_id, kind: "person" }), at(v.updated_at)] : undefined;
    case "creation_log": return v.created_at ? [F.w({ id: v.creator_id, kind: "person" }), at(v.created_at)] : undefined;
  }
  return SKIP.has(v.type) ? undefined : C.cut(tx, 20000) || undefined;
}
const later = (a, b) => (a > b ? a : b);
// 항목 하나. 새 글은 항목의 '고친 때'를 바꾸지 않으므로(확인함 1/1) 마지막 글의 때와 견주어 늦은 쪽을 쓴다
function item(it, F, AS) {
  const v = {}; for (const c of it.column_values || []) { const x = cell(c, F, AS); if (x !== undefined && x !== false) v[c.id] = x; if (c.type === "numbers" && v[c.id] !== undefined) { const u = unit(c); if (u) (v._u = v._u || {})[c.id] = u; } }
  const u = (it.updates || [])[0]; return { id: String(it.id), n: C.cut(it.name, 300), g: String((it.group || {}).id || ""), ...((it.group || {}).title ? { gt: C.cut(it.group.title, 80) } : {}), v, up: later(at(it.updated_at), u ? later(at(u.created_at), ...((u.replies || []).length ? [at(u.replies[u.replies.length - 1].created_at)] : [""])) : ""), url: C.url(it.url) };
}
// 글: 글 속의 그림은 첨부로 옮겨 두고, 표의 칸은 가운뎃점으로 잇는다. 옮겨 적을 글이므로 길게 받는다
function post(u, me, F, AS) {
  const fs = (u.assets || []).map((a) => asset(AS, a)).filter(Boolean), h = String(u.body || "").replace(/<img\b[^>]*>/gi, (m) => { const r = /resources\/(\d+)\//.exec(m) || /data-asset_id=["']?(\d+)/i.exec(m); if (!r) return m; const k = asset(AS, { id: r[1], name: (AS[r[1]] || {}).n || "그림", is_image: 1 }); if (k && !fs.includes(k)) fs.push(k); return ""; }).replace(/<\/t[dh]>\s*<t[dh]\b[^>]*>/gi, " · ");
  const t = C.text(h, me, 40000).split("\n").filter((l) => { const m = /^(?:- )?\[파일: (.+)\]$/.exec(l); return !(m && fs.some((k) => AS[k] && AS[k].n === C.cut(m[1].normalize("NFC"), 160))); }).join("\n").trim(); return { id: String(u.id), by: F.u(u.creator), at: at(u.created_at), t, fs };
}
const ups = (l, me, F, AS) => (l || []).map((u) => ({ ...post(u, me, F, AS), re: (u.replies || []).map((r) => post(r, me, F, AS)).sort((a, b) => (a.at < b.at ? -1 : 1)) }));

/* 앱의 값 → monday 의 값. 모르는 값이면 undefined(쓰지 않는다), 비우는 것은 null */
function toMon(c, v, now, me) {
  const ty = TY[c.type]; if (!WRITES.has(ty) || c.type === "team" || c.type === "person") return undefined; const none = v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length);
  if (ty === "checkbox") return v ? { checked: "true" } : null; if (ty === "text") return none ? "" : String(v).slice(0, 2000); if (ty === "numbers") return none ? "" : /^-?\d{1,15}(\.\d{1,8})?$/.test(String(v)) ? String(v) : undefined; if (none) return null;
  if (ty === "status") return C.labels(c).some((l) => l[2] === String(v)) ? { index: +v } : undefined;
  if (ty === "people") { if (!Array.isArray(v) || v.length > 50) return undefined; const l = v.map((p) => (p === "me" ? { id: +me, kind: "person" } : /^t\d+$/.test(p) ? { id: +p.slice(1), kind: "team" } : C.id(p) ? { id: +p, kind: "person" } : null)); return l.includes(null) ? undefined : { personsAndTeams: l }; }
  if (ty === "date") return C.day(v) ? C.dueVal(C.day(v), now) : undefined;
  if (ty === "timeline") { const a = C.day(v[0]), b = C.day(v[1]); return a && b && a <= b ? { from: a, to: b } : undefined; }
  if (ty === "long_text") return { text: String(v).slice(0, 20000) };
  if (ty === "dropdown") { const all = ((c.settings || {}).labels || []).filter((x) => !x.is_deactivated).map((x) => String(x.label || x.name || "").trim()); return Array.isArray(v) && v.every((x) => all.includes(x)) ? { labels: v } : undefined; }
  if (ty === "link") { const u = String(v.u || "").trim(); return !u && !v.t ? null : /^https?:\/\/[^\s"'<>]{3,2000}$/i.test(u) ? { url: u, text: String(v.t || "").trim().slice(0, 200) || u } : undefined; }
  if (ty === "phone") { let r = {}; try { r = JSON.parse(now.value || "{}") || {}; } catch (e) { /* 빈 값 */ } return /^[\d+\-() ]{3,30}$/.test(String(v)) ? { phone: String(v).replace(/[^\d+]/g, ""), countryShortName: /^[A-Z]{2}$/.test(r.countryShortName || "") ? r.countryShortName : "KR" } : undefined; }
  if (ty === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v)) ? { email: String(v), text: String(v) } : undefined; return undefined;
}
module.exports = { board, cur, gDay, cell, item, post, ups, asset, toMon, fileUrl, at, WRITES, TY };
