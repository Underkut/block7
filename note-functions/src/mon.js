/* monday — 묻고 올리기 (노트앱 2단계). 계산은 mon-core.js
 *
 * 열쇠는 HB 가 앱에 한 번 붙여 넣은 개인 토큰. 여기 noteKeys/{uid}(보안 규칙에 없는 칸 = 서버만)에만 있고 앱 · 기기 · 로그로 다시 나가지 않는다.
 *   로테이션 앱이 맡아 둔 열쇠(mondayKeys)는 읽기로 약속한 것이라 빌려 쓰지 않는다.
 * 읽기: home people board grp item mine find week / 쓰기(WRITE): up re st who due nw. 쓰기는 앱의 확인 창에서 누른 것 하나에 요청 하나(rid 로 두 번을 막는다).
 */
const { getFirestore } = require("firebase-admin/firestore");
const C = require("./mon-core");
const API = "https://api.monday.com/v2", VER = "2026-10", SONGS = "https://levitesscore.org/score/sunday-songlists";
const doc = (uid) => getFirestore().doc(`noteKeys/${uid}`), E = (code) => Object.assign(new Error(code), { code });

async function ask(token, query, variables) {
  const r = await fetch(API, { method: "POST", signal: AbortSignal.timeout(25000), headers: { "Content-Type": "application/json", Authorization: token, "API-Version": VER }, body: JSON.stringify({ query, variables: variables || {} }) });
  let j = {}; try { j = await r.json(); } catch (e) { /* 빈 답 */ }
  if (r.status === 401 || r.status === 403) throw E("key"); const er = (j.errors || [])[0], m = String((er && er.message) || j.error_message || "");
  if (r.status === 429 || /complexity|rate.?limit|too many/i.test(m)) throw E("busy"); if (/not authenticated|unauthenticated/i.test(m)) throw E("key");
  if (r.status >= 500) throw E("net");   // 됐는지 알 수 없는 답
  if (!r.ok || !j.data || (m && !Object.values(j.data).some((x) => x))) { console.error("monday", r.status, String((er && er.extensions && er.extensions.code) || "").slice(0, 60)); throw E(/permission|unauthorized/i.test(m) ? "deny" : "monday"); }
  return j.data;
}
const COL = "columns { id title type settings }", CV = "column_values { id type text ... on StatusValue { index is_done label_style { color } } ... on PeopleValue { persons_and_teams { id kind } } ... on DateValue { date time } }", BD = `id name url type workspace { name } ${COL} groups { id title archived deleted }`, IT = `id name url group { id } ${CV}`, UP = "id body created_at creator { id name } replies { id body created_at creator { id name } }";
const has = async (uid) => { const s = await doc(uid).get(); return s.exists && !!s.data().t; };

// 이름을 모르는 사람 · 팀은 한 번에 물어 채운다
async function names(k, F) { const u = [], t = []; for (const [p, n] of Object.entries(F.mp)) if (!n) (p[0] === "t" ? t : u).push(p.replace(/^t/, "")); if (u.length || t.length) try { const d = await ask(k.t, "query ($u: [ID!], $t: [ID!]) { users(ids: $u, limit: 200) { id name } teams(ids: $t) { id name } }", { u: u.length ? u : ["0"], t: t.length ? t : ["0"] }); (d.users || []).forEach((x) => { F.mp[x.id] = C.cut(x.name, 40); }); (d.teams || []).forEach((x) => { F.mp["t" + x.id] = C.cut(x.name, 40); }); } catch (e) { if (e.code === "key") throw e; } for (const p in F.mp) if (!F.mp[p]) F.mp[p] = "이름 없음"; return F.mp; }
const groupsOf = (d) => ((((d || {}).boards || [])[0] || {}).groups || []);

const READ = {
  // 열린 보드의 이름들과, 나를(또는 내 팀을) 부른 글. 지워진 글이 섞이면 알림의 글 칸이 통째로 막혀서 항목으로 한 번 더 묻는다
  async home(k) {
    const d = await ask(k.t, "query { boards(limit: 200, order_by: used_at, state: active) { id name type workspace { name } } notifications(limit: 80) { kind_name created_at item { id } board { id } } }"), F = C.folk(k.me), its = [], w = {};
    for (const n of d.notifications || []) if (/mentioned/.test(n.kind_name || "") && n.item && !w[n.item.id]) { w[n.item.id] = 1; its.push(String(n.item.id)); }
    const q = its.length ? await ask(k.t, `query ($i: [ID!]) { items(ids: $i, limit: 25) { ${IT} board { ${BD} } updates(limit: 12) { ${UP} } } }`, { i: its.slice(0, 25) }) : { items: [] }, bs = {}, out = [];
    for (const it of q.items || []) { if (!it.board) continue; const b = bs[it.board.id] = bs[it.board.id] || C.board(it.board); out.push({ b: b.id, ...C.item(it, b, F), ups: C.ups(it.updates, k.me, F) }); }
    return { bs: (d.boards || []).filter((b) => b.type === "board").map((b) => ({ id: String(b.id), n: C.cut(b.name, 120), ws: C.cut((b.workspace && b.workspace.name) || "기본", 60) })), full: Object.values(bs), its: out, mp: await names(k, F) };
  },
  async people(k) { const d = await ask(k.t, "query { users(limit: 1000) { id name } }"); return { l: (d.users || []).map((u) => [String(u.id) === k.me ? "me" : String(u.id), C.cut(u.name, 40)]) }; },
  async board(k, b) {
    const d = await ask(k.t, `query ($b: [ID!]) { boards(ids: $b) { ${BD} } }`, { b: [b.b] }), o = (d.boards || [])[0]; if (!o) throw E("none"); const B = C.board(o), F = C.folk(k.me), top = B.gs.slice(0, 6).map((g) => g[2]);
    const q = top.length ? await ask(k.t, `query ($b: [ID!], $g: [String]) { boards(ids: $b) { groups(ids: $g) { id items_page(limit: 60) { cursor items { ${IT} } } } } }`, { b: [b.b], g: top }) : null, its = [], ld = {};
    for (const g of groupsOf(q)) { ld[g.id] = g.items_page.cursor ? 2 : 1; for (const it of g.items_page.items) its.push(C.item(it, B, F)); } return { bd: B, its, ld, mp: await names(k, F) };
  },
  async grp(k, b) { const d = await ask(k.t, `query ($b: [ID!], $g: [String]) { boards(ids: $b) { ${BD} } x: boards(ids: $b) { groups(ids: $g) { id items_page(limit: 300) { cursor items { ${IT} } } } } }`, { b: [b.b], g: [String(b.g || "").slice(0, 80)] }), B = C.board((d.boards || [])[0] || {}), F = C.folk(k.me), g = groupsOf({ boards: d.x })[0]; if (!g) throw E("none"); return { bd: B, its: g.items_page.items.map((it) => C.item(it, B, F)), ld: { [g.id]: g.items_page.cursor ? 2 : 1 }, mp: await names(k, F) }; },
  async item(k, b) { const d = await ask(k.t, `query ($i: [ID!]) { items(ids: $i) { ${IT} subitems { id name column_values { type text ... on StatusValue { is_done label_style { color } } } } board { ${BD} } updates(limit: 40) { ${UP} } } }`, { i: [b.i] }), it = (d.items || [])[0]; if (!it || !it.board) throw E("none"); const B = C.board(it.board), F = C.folk(k.me); return { bd: B, it: { ...C.item(it, B, F, it.board.columns), ups: C.ups(it.updates, k.me, F) }, mp: await names(k, F) }; },
  // 내가 맡은 일: 앱이 고른 보드들(꽂은 것 · 최근 쓴 것)에서 사람 열에 내가 있는 것. 끝난 것, 지난 주일의 묶음, 45일 넘게 지난 날짜는 뺀다
  async mine(k, b) {
    const td = C.kst(new Date().toISOString()).slice(0, 10), old = C.kst(new Date(Date.now() - 45 * 864e5).toISOString()).slice(0, 10), ids = (Array.isArray(b.bs) ? b.bs : []).map(C.id).filter(Boolean).slice(0, 12); if (!ids.length) return { bs: [], its: [], mp: {} }; const d = await ask(k.t, `query ($b: [ID!]) { boards(ids: $b, limit: 12) { ${BD} } }`, { b: ids }), F = C.folk(k.me), L = (d.boards || []).map(C.board).filter((x) => x.cs.who), its = [];
    if (L.length) { const v = {}, sg = L.map((B, i) => { v["b" + i] = [B.id]; v["r" + i] = [{ column_id: B.cs.who, compare_value: ["assigned_to_me"], operator: "any_of" }]; return `a${i}: boards(ids: $b${i}) { items_page(limit: 60, query_params: { rules: $r${i} }) { items { ${IT} } } }`; }), q = await ask(k.t, `query (${L.map((_, i) => `$b${i}: [ID!], $r${i}: [ItemsQueryRule!]`).join(", ")}) { ${sg.join(" ")} }`, v); L.forEach((B, i) => { for (const it of ((((q["a" + i] || [])[0] || {}).items_page || {}).items || [])) { const x = C.item(it, B, F), g = B.gs.find((q) => q[2] === String((it.group || {}).id)), gd = g && C.gDay(g[0]); if ((B.sl[x.st] || [])[1] === "ok" || (gd && gd < td) || (x.due && x.due < old)) continue; its.push({ b: B.id, ...x }); } }); }
    return { bs: L, its, mp: await names(k, F) };
  },
  async find(k, b) { const s = String(b.q || "").trim().slice(0, 100); if (s.length < 2) return { l: [] }; const d = await ask(k.t, "query ($q: String!) { search { items(query: $q, limit: 20) { results { live_data { id name url board { id name type } } } } } }", { q: s }); return { l: (((d.search || {}).items || {}).results || []).map((x) => x.live_data).filter((x) => x && x.board && x.board.type === "board").map((x) => ({ id: String(x.id), n: C.cut(x.name, 300), b: String(x.board.id), bn: C.cut(x.board.name, 120) })) }; },
  async week(k, b, page) {
    const d = C.day(b.d); if (!d) throw E("bad"); const W = C.WEEK, vb = d >= C.VIDEO_FROM ? W.video : W.videoOld, sun = new Date(d + "T00:00:00Z").getUTCDay() === 0, o = { d, ad: [], vid: [], song: [], ser: null, url: "", no: [] };
    const sg = page(SONGS).then((h) => { const r = C.songs(h, d); if (r.err) o.no.push("song"); else o.song = r.list; }).catch(() => o.no.push("song"));
    const m = await ask(k.t, `query ($b: [ID!]) { boards(ids: $b) { id url ${COL} groups { id title } } }`, { b: [W.ad, vb, W.verse] }), f = (i) => (m.boards || []).find((x) => String(x.id) === i), A = f(W.ad), V = f(vb), R = f(W.verse), jobs = [sg];
    if (A) jobs.push((async () => { const gs = A.groups.map((g) => [C.gDay(g.title), g.id]).filter((g) => g[0]).sort((x, y) => (x[0] < y[0] ? 1 : -1)), i = gs.findIndex((g) => g[0] === d), sc = C.first(A.columns, "subtasks"), sb = sc && sc.settings && (sc.settings.boardIds || [])[0]; o.url = C.url(A.url); if (i < 0) { o.no.push("grp"); return; } if (!sb) { o.no.push("ad"); return; }
      const p = C.subPlan((((await ask(k.t, `query ($b: [ID!]) { boards(ids: $b) { ${COL} } }`, { b: [String(sb)] })).boards || [])[0] || {}).columns); if (p.err) { o.no.push("ad"); return; }
      const q = await ask(k.t, "query ($b: [ID!], $g: [String], $c: [String!]) { boards(ids: $b) { groups(ids: $g) { id items_page(limit: 100) { items { id name url subitems { id name column_values(ids: $c) { id text } updates(limit: 1) { id body } } } } } } }", { b: [W.ad], g: gs.slice(i, i + 2).map((g) => g[1]), c: [p.say, p.t, p.b, p.st].filter(Boolean) }), G = (gid) => (groupsOf(q).find((g) => g.id === gid) || { items_page: { items: [] } }).items_page.items; o.ad = C.ads(G(gs[i][1]), p, k.me, gs[i + 1] ? C.ads(G(gs[i + 1][1]), p, k.me) : []); const own = G(gs[i][1]).find((x) => /^구두광고/.test(C.sq(x.name))); if (own) o.url = C.url(own.url) || o.url; })().catch((e) => { if (e.code === "key") throw e; o.no.push("ad"); })); else o.no.push("ad");
    const on = async (B, col, cs) => { const q = await ask(k.t, "query ($b: [ID!], $r: [ItemsQueryRule!], $c: [String!]) { boards(ids: $b) { items_page(limit: 20, query_params: { rules: $r }) { items { id name column_values(ids: $c) { id text } } } } }", { b: [String(B.id)], r: [{ column_id: col.id, compare_value: ["EXACT", d], operator: "any_of" }], c: cs }); return ((((q.boards || [])[0] || {}).items_page || {}).items || []); }, vd = V && C.byT(V.columns, "방영일", "date"), rd = R && C.byT(R.columns, "Date", "date"), rv = R && C.byT(R.columns, "Bible verse"), rt = R && (R.columns || []).find((c) => c.type === "text" && /^title/i.test(C.sq(c.title)));
    if (vd) jobs.push(on(V, vd, []).then((l) => { o.vid = l.map((x) => C.cut(String(x.name || "").trim(), 200)).filter(Boolean); }).catch((e) => { if (e.code === "key") throw e; o.no.push("vid"); })); else o.no.push("vid");
    if (sun && rd && rv) jobs.push(on(R, rd, [rv.id, ...(rt ? [rt.id] : [])]).then((l) => { const x = l.find((i) => /sunday|주일/i.test(i.name) && !/america|미국|life\s*line|라이프\s*라인/i.test(i.name)); if (!x) return; const v = (c) => (c ? String((x.column_values.find((q) => q.id === c.id) || {}).text || "").trim() : ""); if (v(rv) || v(rt)) o.ser = [C.cut(v(rv), 200), C.cut(v(rt), 200)]; }).catch(() => {}));
    await Promise.all(jobs); return o;
  },
};
const T = (b) => { const t = String(b.t || "").trim(); if (!t || t.length > 20000) throw E("bad"); return t; }, AT = (b) => (Array.isArray(b.at) ? b.at : []).filter((x) => x && C.id(x.id)).slice(0, 20);
const cvSet = (k, b, c, v) => ask(k.t, "mutation ($b: ID!, $i: ID!, $c: String!, $v: JSON!) { change_column_value(board_id: $b, item_id: $i, column_id: $c, value: $v) { id } }", { b: b.b, i: b.i, c, v: JSON.stringify(v) });
const column = async (k, b, ty) => { const d = await ask(k.t, `query ($b: [ID!], $i: [ID!]) { boards(ids: $b) { ${COL} } items(ids: $i) { board { id } ${CV.replace("type text", "type text value")} } }`, { b: [b.b], i: [b.i] }), it = (d.items || [])[0], c = C.first(((d.boards || [])[0] || {}).columns, ty); if (!it || !c || String((it.board || {}).id) !== b.b) throw E("none"); return { c, v: it.column_values.find((x) => x.id === c.id) || {} }; };
const upd = async (k, v) => { const d = await ask(k.t, "mutation ($i: ID, $p: ID, $t: String!, $m: [UpdateMention]) { create_update(item_id: $i, parent_id: $p, body: $t, mentions_list: $m) { id } }", v); if (!d.create_update) throw E("monday"); return { id: String(d.create_update.id) }; };
const WRITE = {
  up: (k, b) => upd(k, { i: b.i, t: C.bodyOf(T(b), AT(b)), m: AT(b).map((x) => ({ id: String(x.id), type: "User" })) }),
  re: (k, b) => { if (!C.id(b.u)) throw E("bad"); return upd(k, { p: C.id(b.u), t: C.bodyOf(T(b), AT(b)), m: AT(b).map((x) => ({ id: String(x.id), type: "User" })) }); },
  async st(k, b) { const { c } = await column(k, b, "status"), l = C.labels(c).find((x) => x[2] === String(b.v)); if (!l) throw E("none"); await cvSet(k, b, c.id, { index: +l[2] }); return { ok: 1 }; },
  async who(k, b) { const { c } = await column(k, b, "people"), l = (Array.isArray(b.v) ? b.v : []).map((p) => (p === "me" ? { id: +k.me, kind: "person" } : /^t\d+$/.test(p) ? { id: +p.slice(1), kind: "team" } : C.id(p) ? { id: +p, kind: "person" } : null)); if (l.includes(null) || l.length > 50) throw E("bad"); await cvSet(k, b, c.id, l.length ? { personsAndTeams: l } : {}); return { ok: 1 }; },
  async due(k, b) { const v = b.v ? C.day(b.v) : "", { c, v: w } = await column(k, b, "date"); if (b.v && !v) throw E("bad"); await cvSet(k, b, c.id, v ? C.dueVal(v, w) : {}); return { ok: 1 }; },
  // 새 항목은 만들어졌는데 첫 글이 막히면 항목의 번호와 함께 그렇게 말한다(다시 누르면 항목이 둘이 되므로)
  async nw(k, b) { const n = String(b.n || "").trim().slice(0, 255); if (!n) throw E("bad"); const d = await ask(k.t, "mutation ($b: ID!, $g: String, $n: String!) { create_item(board_id: $b, group_id: $g, item_name: $n) { id } }", { b: b.b, g: String(b.g || "").slice(0, 80) || null, n }), i = d.create_item && String(d.create_item.id); if (!i) throw E("monday"); if (b.t) try { await upd(k, { i, t: C.bodyOf(T(b), AT(b)), m: AT(b).map((x) => ({ id: String(x.id), type: "User" })) }); } catch (e) { return { id: i, half: 1 }; } return { id: i }; },
};
async function run(uid, b, page) {
  const op = String(b.op || "");
  if (op === "set") { const t = String(b.key || "").trim(); if (t.length < 20 || t.length > 4000 || /\s/.test(t)) throw E("bad"); const d = await ask(t, "query { me { id name account { slug name } } }"); if (!d.me || !d.me.id) throw E("key"); await doc(uid).set({ t, me: String(d.me.id), at: Date.now() }); return { ok: 1, me: C.cut(d.me.name, 40), ac: C.cut((d.me.account || {}).name, 60) }; }
  if (op === "off") { await doc(uid).delete(); return { ok: 1 }; }
  const s = await doc(uid).get(); if (!s.exists || !s.data().t) throw E("off"); const k = s.data();
  if (Object.hasOwn(READ, op)) { if (/^(board|grp)$/.test(op) && !C.id(b.b) || op === "item" && !C.id(b.i)) throw E("bad"); return READ[op](k, b, page); }
  if (!Object.hasOwn(WRITE, op)) throw E("bad"); if (op !== "nw" && !C.id(b.i) || /^(st|who|due|nw)$/.test(op) && !C.id(b.b) || !/^[\w-]{8,40}$/.test(String(b.rid || ""))) throw E("bad");
  return once(uid, b.rid, () => WRITE[op](k, b), /^(st|who|due)$/.test(op));
}
// 누름 하나에 쓰기 하나(회의록 앱의 mw.js 도 이 길로). ok: 끝났다(같은 rid 가 또 오면 그때의 답을 준다) · go, q: 하는 중이거나 됐는지 모른다(다시 쓰지 않고 unsure 라고 말한다) · 안 된 것이 분명하거나 몇 번 써도 같은 일(same)이면 지워서 다시 할 수 있게 한다
async function once(uid, rid, go, same) {
  const db = getFirestore(), mark = (v) => db.runTransaction(async (x) => { const q = await x.get(doc(uid)), l = (q.data() || {}).rid || [], old = l.find((r) => r.r === rid); if (v === undefined && old) return old; if (!q.exists) return null; const nx = l.filter((r) => r.r !== rid); if (v !== null) nx.push(v || { r: rid, s: "go" }); x.update(doc(uid), { rid: nx.slice(-60) }); return null; });
  const old = await mark(); if (old) { if (old.s === "ok") return { ...old.o, dup: 1 }; throw E("unsure"); }
  let o; try { o = await go(); } catch (e) { const no = same || /^(key|busy|monday|bad|none|deny|moved)$/.test(e.code || ""); await mark(no ? null : { r: rid, s: "q" }).catch(() => {}); throw no ? e : E("unsure"); }
  await mark({ r: rid, s: "ok", o }).catch(() => {}); return o;
}
const keyOf = async (uid) => { const s = await doc(uid).get(); if (!s.exists || !s.data().t) throw E("off"); return s.data(); };
module.exports = { has, run, READ, WRITE, ask, upd, once, keyOf, names };
