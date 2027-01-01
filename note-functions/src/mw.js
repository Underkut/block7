/* 회의록 앱의 가벼운 먼데이 — 묻고 올리기 (block7.my/meet/). 계산은 mw-core.js, 열쇠와 '누름 하나에 쓰기 하나'는 노트앱과 한 벌(mon.js)
 *
 * 읽기: home ment mine board grp item find people url / 쓰기(WRITE): up re nw col. 쓰기는 앱의 확인 판에서 HB 가 누른 것 하나에 요청 하나.
 *   ⛔ 지우는 요청은 두지 않는다. 로테이션의 열쇠도 쓰지 않는다.
 * 파일: pic(작게 줄인 그림), file(그대로). monday 의 첨부 주소는 한 시간이면 끊기고 작은 그림은 monday 로그인이 있어야 보여서, 여기서 받아 넘긴다. 서버에는 남기지 않는다.
 */
"use strict";
const C = require("./mon-core"), W = require("./mw-core"), M = require("./mon");
const E = (code) => Object.assign(new Error(code), { code }), ask = M.ask, today = () => C.kst(new Date().toISOString()).slice(0, 10);
const COL = "columns { id title type settings }", BD = `id name url type workspace { name } ${COL} groups { id title archived deleted }`, BS = `id name url type workspace { name } ${COL}`;   // BS: 묶음 이름까지는 필요 없는 자리
const CV = "column_values { id type text ... on StatusValue { index } ... on PeopleValue { persons_and_teams { id kind } } ... on DateValue { date time } ... on TimelineValue { from to } ... on NumbersValue { number symbol direction } ... on CheckboxValue { checked } ... on LinkValue { url url_text } ... on DropdownValue { values { ... on DropdownValueOption { id label } } } ... on BoardRelationValue { display_value linked_item_ids } ... on DependencyValue { display_value linked_item_ids } ... on MirrorValue { display_value } ... on LastUpdatedValue { updated_at updater_id } ... on CreationLogValue { created_at creator_id } ... on FileValue { files { __typename ... on FileAssetValue { asset_id name is_image } ... on FileLinkValue { name url } ... on FileDocValue { url } } } }";
const CVF = CV.replace("... on BoardRelationValue { display_value linked_item_ids }", "... on BoardRelationValue { display_value linked_item_ids linked_items { id name } }").replace("... on LastUpdatedValue", "... on FormulaValue { display_value } ... on LastUpdatedValue");
const IT = `id name url updated_at state group { id title } ${CV} updates(limit: 1) { created_at replies { created_at } }`, AS = "assets { id name file_extension file_size public_url }", UP = `id body created_at creator { id name } ${AS} replies { id body created_at creator { id name } ${AS} }`;
const groupsOf = (d, k = "boards") => (((d || {})[k] || [])[0] || {}).groups || [], ids = (l, n) => (Array.isArray(l) ? l : []).map(C.id).filter(Boolean).slice(0, n);
// 답 하나의 꾸러미: 보드(bd) · 항목(its) · 첨부(as) · 사람 이름(mp)
const pack = (k) => { const F = C.folk(k.me), o = { bd: {}, its: [], as: {} }; return { F, o, b: (x) => { const i = String(x.id); return o.bd[i] || (o.bd[i] = W.board(x)); }, it: (x, b) => { const y = { b: String(b), ...W.item(x, F, o.as) }; o.its.push(y); return y; }, async out(z) { o.mp = await M.names(k, F); return Object.assign(o, z); } }; };

const READ = {
  // 보드의 이름들(최근에 쓴 차례)과, 꽂은 보드의 지금 묶음 · 최근에 바뀐 항목. 새 글은 항목의 '고친 때'를 바꾸지 않아서 보드의 마지막 글들도 함께 본다
  async home(k, b) {
    const pn = ids(b.pn, 20), d = await ask(k.t, "query { boards(limit: 300, order_by: used_at, state: active) { id name type workspace { name } } }"), bs = (d.boards || []).filter((x) => x.type === "board").map((x) => ({ id: String(x.id), n: C.cut(x.name, 120), ws: C.cut((x.workspace && x.workspace.name) || "기본", 60) })), pb = {};
    const q = pn.length ? pn : bs.slice(0, 5).map((x) => x.id); if (q.length) try { const r = await ask(k.t, `query ($b: [ID!]) { boards(ids: $b, limit: 20) { id groups { id title archived deleted } updates(limit: 20) { item_id created_at creator { id } } items_page(limit: 25, query_params: { order_by: [{ column_id: "__last_updated__", direction: desc }] }) { items { id updated_at } } } }`, { b: q }); for (const x of r.boards || []) { const nw = {}, put = (i, t) => { if (i && (nw[i] || "") < t) nw[i] = t; }; for (const y of x.items_page.items) put(String(y.id), W.at(y.updated_at)); for (const u of x.updates || []) if (String((u.creator || {}).id) !== k.me) put(String(u.item_id || ""), W.at(u.created_at)); const g = W.board({ ...x, columns: [] }).gs, c = W.cur(g, today()); pb[x.id] = { nw: Object.entries(nw), cur: c, cn: (g.find((z) => z[0] === c) || ["", ""])[1] }; } } catch (e) { if (e.code === "key" || e.code === "busy") throw e; /* 보드 이름은 보여 준다 */ }
    return { bs, pb, sug: pn.length ? undefined : q };
  },
  // 나를(또는 내 팀을) 부른 글. 지워진 글이 섞이면 알림의 글 칸이 통째로 막혀서 항목으로 한 번 더 묻는다
  async ment(k) {
    const d = await ask(k.t, "query { notifications(limit: 80) { kind_name created_at item { id } } }"), l = []; for (const n of d.notifications || []) if (/mentioned/.test(n.kind_name || "") && n.item && !l.includes(String(n.item.id))) l.push(String(n.item.id)); const P = pack(k);
    if (l.length) { const q = await ask(k.t, `query ($i: [ID!]) { items(ids: $i, limit: 25) { ${IT.replace("updates(limit: 1) { created_at replies { created_at } }", `updates(limit: 12) { ${UP} }`)} board { ${BS} } parent_item { id } } }`, { i: l.slice(0, 25) }); for (const x of q.items || []) { if (!x.board || x.state === "deleted") continue; P.b(x.board); const y = P.it(x, x.board.id); if (x.parent_item) y.pa = String(x.parent_item.id); y.ups = W.ups(x.updates, k.me, P.F, P.o.as); } } return P.out();
  },
  // 내가 맡은 일: 앱이 고른 보드들에서 사람 열(셋까지)에 내가 있는 것. 지난 주일의 묶음과 45일 넘게 지난 날짜는 뺀다. 끝난 것은 앱이 가린다
  async mine(k, b) {
    const l = ids(b.bs, 12), P = pack(k); if (!l.length) return P.out(); const d = await ask(k.t, `query ($b: [ID!]) { boards(ids: $b, limit: 12) { ${BD} } }`, { b: l }), L = (d.boards || []).map((x) => [P.b(x), (x.columns || []).filter((c) => c.type === "people").slice(0, 3)]).filter((x) => x[1].length), v = {}, td = today(), old = C.kst(new Date(Date.now() - 45 * 864e5).toISOString()).slice(0, 10);
    if (L.length) { const sg = L.map(([B, cs], i) => { v["b" + i] = [B.id]; v["r" + i] = cs.map((c) => ({ column_id: c.id, compare_value: ["assigned_to_me"], operator: "any_of" })); return `a${i}: boards(ids: $b${i}) { items_page(limit: 60, query_params: { rules: $r${i}, operator: or }) { items { ${IT} } } }`; }), q = await ask(k.t, `query (${L.map((_, i) => `$b${i}: [ID!], $r${i}: [ItemsQueryRule!]`).join(", ")}) { ${sg.join(" ")} }`, v);
      L.forEach(([B], i) => { for (const x of ((((q["a" + i] || [])[0] || {}).items_page || {}).items || [])) { const g = B.gs.find((z) => z[0] === String((x.group || {}).id)), gd = g && W.gDay(g[1]), du = B.cols.filter((c) => c.ty === "date").map((c) => (x.column_values.find((z) => z.id === c.id) || {}).date).filter(Boolean)[0]; if (!g || (gd && gd < td) || (du && du < old)) continue; P.it(x, B.id).mi = 1; } }); } return P.out();
  },
  // 보드: 열과 묶음 이름 전부, 항목은 맨 위 셋과 지금 묶음, 그 앞뒤 묶음만. 나머지는 펼칠 때(grp)
  async board(k, b) {
    const d = await ask(k.t, `query ($b: [ID!]) { boards(ids: $b) { ${BD} } }`, { b: [b.b] }), x = (d.boards || [])[0]; if (!x) throw E("none"); const P = pack(k), B = P.b(x), c = W.cur(B.gs, today()), i = B.gs.findIndex((g) => g[0] === c), gs = [...new Set([...B.gs.slice(0, 3), ...B.gs.slice(Math.max(0, i - 1), i + 2)].map((g) => g[0]))], ld = {};
    if (gs.length) { const q = await ask(k.t, `query ($b: [ID!], $g: [String]) { boards(ids: $b) { groups(ids: $g) { id items_page(limit: 80) { cursor items { ${IT} } } } } }`, { b: [b.b], g: gs }); for (const g of groupsOf(q)) { ld[g.id] = g.items_page.cursor ? 2 : 1; for (const y of g.items_page.items) P.it(y, B.id); } } return P.out({ cur: c, ld });
  },
  async grp(k, b) { const g = String(b.g || "").slice(0, 80), q = await ask(k.t, `query ($b: [ID!], $g: [String]) { boards(ids: $b) { ${BD} } x: boards(ids: $b) { groups(ids: $g) { id items_page(limit: 300) { cursor items { ${IT} } } } } }`, { b: [b.b], g: [g] }), x = (q.boards || [])[0], y = groupsOf(q, "x")[0]; if (!x || !y) throw E("none"); const P = pack(k); P.b(x); for (const z of y.items_page.items) P.it(z, b.b); return P.out({ ld: { [y.id]: y.items_page.cursor ? 2 : 1 } }); },
  // 항목 하나의 모든 것: 열 전부, 첨부, 글과 댓글, 하위 항목. 하위 항목도 제 보드가 있는 항목이라 같은 길로 연다
  async item(k, b) {
    const d = await ask(k.t, `query ($i: [ID!]) { items(ids: $i) { id name url updated_at state group { id title } ${CVF} assets(assets_source: all) { id name file_extension file_size public_url } updates(limit: 40) { ${UP} } parent_item { id name } board { ${BD} } subitems { ${IT} board { ${BS} } } } }`, { i: [b.i] }), x = (d.items || [])[0]; if (!x || !x.board || x.state === "deleted") throw E("none"); const P = pack(k); P.b(x.board);
    const y = P.it(x, x.board.id); for (const a of x.assets || []) W.asset(P.o.as, a); y.ups = W.ups(x.updates, k.me, P.F, P.o.as); y.sub = []; if (x.parent_item) y.pa = String(x.parent_item.id), y.pn = C.cut(x.parent_item.name, 200);
    for (const s of x.subitems || []) { if (!s.board || s.state !== "active") continue; P.b(s.board); const z = P.it(s, s.board.id); z.pa = y.id; z.pn = y.n; y.sub.push(z.id); } y.full = 1; return P.out();
  },
  // 찾기: 항목 이름과 글 속을 한꺼번에. monday 는 항목을 뜻으로도 찾아 주어서, 적은 말이 그대로 들어 있는 것(ex)을 앞에 세운다. 보드 이름은 앱이 가진 목록에서, 댓글 속은 monday 가 내주지 않는다
  async find(k, b) {
    const s = String(b.q || "").trim().slice(0, 100); if (s.length < 2) return { is: [], us: [] }; const B = ids(b.bs, 30), a = B.length ? ", board_ids: $b" : "", P = pack(k);
    const d = await ask(k.t, `query ($q: String!${a ? ", $b: [ID!]" : ""}) { search { items(query: $q, limit: 20${a}) { results { live_data { ${IT} parent_item { id name } board { ${BS} } } } } updates(query: $q, limit: 20${a}) { results { live_data { id body created_at creator { id name } item { ${IT} parent_item { id name } board { ${BS} } } } } } } }`, { q: s, ...(a ? { b: B } : {}) }), S = d.search || {}, w = C.sq(s).toLowerCase(), is = [], us = [], seen = {};
    const add = (x) => { if (!x || !x.board || x.state === "deleted" || !/^(board|sub_items_board)$/.test(x.board.type)) return ""; const i = String(x.id); if (!seen[i]) { seen[i] = 1; P.b(x.board); const y = P.it(x, x.board.id); if (x.parent_item) y.pa = String(x.parent_item.id), y.pn = C.cut(x.parent_item.name, 200); } return i; };
    for (const r of (S.items || {}).results || []) { const x = r.live_data, i = add(x); if (i) is.push([i, [x.name, ...(x.column_values || []).map((c) => c.text || c.display_value)].some((t) => C.sq(t).toLowerCase().includes(w)) ? 1 : 0]); } is.sort((m, n) => n[1] - m[1]); for (const r of (S.updates || {}).results || []) { const u = r.live_data, i = u && add(u.item); if (i) us.push({ i, ...W.post(u, k.me, P.F, P.o.as) }); } return P.out({ is, us });
  },
  async people(k) { const d = await ask(k.t, "query { users(limit: 1000) { id name } teams { id name } }"); return { l: [...(d.users || []).map((u) => [String(u.id) === k.me ? "me" : String(u.id), C.cut(u.name, 40)]), ...(d.teams || []).map((t) => ["t" + t.id, C.cut(t.name, 40)])] }; },
  async url(k, b) { const o = {}, l = ids(b.a, 20); if (!l.length) throw E("bad"); const d = await ask(k.t, "query ($a: [ID!]!) { assets(ids: $a) { id name file_extension file_size public_url } }", { a: l }); for (const a of d.assets || []) W.asset(o, a); return { as: o }; },
};
const T = (b) => { const t = String(b.t || "").trim(); if (!t || t.length > 20000) throw E("bad"); return t; }, AT = (b) => (Array.isArray(b.at) ? b.at : []).filter((x) => x && C.id(String(x.id).replace(/^t/, ""))).slice(0, 20), ML = (b) => AT(b).map((x) => (/^t/.test(x.id) ? { id: String(x.id).slice(1), type: "Team" } : { id: String(x.id), type: "User" }));
const WRITE = {
  up: (k, b) => M.upd(k, { i: b.i, t: C.bodyOf(T(b), AT(b)), m: ML(b) }),
  re: (k, b) => { if (!C.id(b.u)) throw E("bad"); return M.upd(k, { p: C.id(b.u), t: C.bodyOf(T(b), AT(b)), m: ML(b) }); },
  // 새 항목의 첫 글은 여기서 올린다: 팀도 부를 수 있게. 항목만 되고 글이 안 됐으면 half(2 = 올라갔는지 모름), 앱이 글을 그 항목의 쓰던 글로 남긴다
  async nw(k, b) { const t = b.t && T(b), r = await M.WRITE.nw(k, { ...b, t: "" }); if (t) try { await M.upd(k, { i: r.id, t: C.bodyOf(t, AT(b)), m: ML(b) }); } catch (e) { r.half = e.code && !/^(unsure|net)$/.test(e.code) ? 1 : 2; } return r; },
  // 열 하나 바꾸기. 앱이 보고 있던 값(w)과 지금 값이 다르면 쓰지 않는다: 그 사이에 다른 분이 고친 것을 덮어쓰지 않게
  async col(k, b) {
    const c = String(b.c || "").slice(0, 80), d = await ask(k.t, `query ($b: [ID!], $i: [ID!], $c: [String!]) { boards(ids: $b) { ${COL} } items(ids: $i) { board { id } ${CV.replace("type text", "type text value").replace("column_values {", "column_values(ids: $c) {")} } }`, { b: [b.b], i: [b.i], c: [c] }), it = (d.items || [])[0], co = (((d.boards || [])[0] || {}).columns || []).find((x) => x.id === c); if (!it || !co || String((it.board || {}).id) !== b.b) throw E("none");
    const now = it.column_values.find((x) => x.id === c) || { type: co.type }, v = W.toMon(co, b.v, now, k.me); if (v === undefined) throw E("bad"); const was = W.cell(now, C.folk(k.me), {}), J = (x) => JSON.stringify(x === undefined || x === false ? null : x); if (J(was) !== J(b.w === undefined ? null : b.w)) throw E("moved");
    const r = await ask(k.t, "mutation ($b: ID!, $i: ID!, $v: JSON!) { change_multiple_column_values(board_id: $b, item_id: $i, column_values: $v) { id } }", { b: b.b, i: b.i, v: JSON.stringify({ [c]: v }) }); if (!r.change_multiple_column_values) throw E("monday"); return { ok: 1 };
  },
};
async function run(uid, b) {
  const op = String(b.op || ""), k = await M.keyOf(uid);
  if (Object.hasOwn(READ, op)) { if (/^(board|grp)$/.test(op) && !C.id(b.b) || op === "item" && !C.id(b.i)) throw E("bad"); return READ[op](k, b); }
  if (!Object.hasOwn(WRITE, op) || /^(up|re|col)$/.test(op) && !C.id(b.i) || /^(nw|col)$/.test(op) && !C.id(b.b) || !/^[\w-]{8,40}$/.test(String(b.rid || ""))) throw E("bad");
  return M.once(uid, b.rid, () => WRITE[op](k, b), op === "col");
}

/* 첨부의 속: 앱이 방금 받은 주소(u)가 monday 의 파일 창고이면 그대로, 아니면 번호로 다시 묻는다. 그림은 너비 w 로 줄인다(줄이지 못하면 그대로) */
const MAX = 28e6;
async function bytes(u) { const r = await fetch(u, { redirect: "error", signal: AbortSignal.timeout(40000) }); if (!r.ok) throw E(r.status === 403 || r.status === 404 ? "old" : "net"); if (+r.headers.get("content-length") > MAX) throw E("big"); const b = Buffer.from(await r.arrayBuffer()); if (b.length > MAX) throw E("big"); return b; }
const MIME = { pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", heic: "image/heic", heif: "image/heif", bmp: "image/bmp", mp4: "video/mp4", mov: "video/quicktime", m4a: "audio/mp4", mp3: "audio/mpeg", wav: "audio/wav", txt: "text/plain; charset=utf-8", csv: "text/csv; charset=utf-8" };
async function file(uid, b, small) {
  const a = C.id(b.a); if (!a) throw E("bad"); const k = await M.keyOf(uid); let u = W.fileUrl(b.u), x = String(b.x || "").toLowerCase(), d = null; if (u && !u.includes(`/resources/${a}/`)) u = "";
  if (u) try { d = await bytes(u); } catch (e) { if (e.code === "big") throw e; } if (!d) { const o = (await READ.url(k, { a: [a] })).as[a]; if (!o || !o.u) throw E("none"); x = o.x; if (o.sz > MAX) throw E("big"); d = await bytes(o.u); }
  if (small) try { const w = Math.max(80, Math.min(2000, +b.w || 480)), sharp = require("sharp"); return { ty: "image/webp", d: await sharp(d, { limitInputPixels: 2e8 }).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer() }; } catch (e) { if (!MIME[x] || !/^image/.test(MIME[x])) throw E("none"); }
  return { ty: MIME[x] || "application/octet-stream", d };
}
module.exports = { run, file, READ, WRITE };
