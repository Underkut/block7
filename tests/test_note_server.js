// 노트앱 서버(note-functions)의 순수 계산 시험. 글 · 이름 · 곡은 모두 지어낸 것
"use strict";
const path = require("path"), S = path.join(__dirname, "../note-functions/src"), fs = require("fs");
const Y = require(S + "/yt-core"), P = require(S + "/page-core"), M = require(S + "/mon-core");
let n = 0, bad = 0; const eq = (a, b, m) => { n++; const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) { bad++; console.log("✗", m, "\n   got ", x, "\n   want", y); } }, ok = (v, m) => eq(!!v, true, m);

/* 유튜브 챕터 */
eq(Y.chapters("소개\n0:00 여는 말\n1:20 첫째 이야기\n12:05 맺음", 900), [[0, "여는 말"], [80, "첫째 이야기"], [725, "맺음"]], "챕터 셋");
eq(Y.chapters("00:00 - 시작\n(02:10) 가운데\n1:02:03 | 끝", 4000), [[0, "시작"], [130, "가운데"], [3723, "끝"]], "여러 모양");
eq(Y.chapters("여는 말 0:00\n이야기 1:00\n끝 2:00", 300), [[0, "여는 말"], [60, "이야기"], [120, "끝"]], "시각이 뒤에");
eq(Y.chapters("1:00 가\n2:00 나\n3:00 다", 300), [], "0:00 이 없으면 없음"); eq(Y.chapters("0:00 가\n1:00 나", 300), [], "둘이면 없음"); eq(Y.chapters("0:00 가\n0:05 나\n1:00 다", 300), [], "10초보다 짧으면 없음"); eq(Y.chapters("", 300), [], "빈 설명"); eq(Y.isoSec("PT1H2M3S"), 3723, "길이");
eq(Y.out({ items: [] }), null, "없는 영상");

/* 밖의 페이지 */
for (const u of ["http://localhost/", "http://127.0.0.1/", "http://10.0.0.1/", "http://169.254.169.254/x", "http://[::1]/", "ftp://a.b/", "https://a.internal/", "https://u:p@a.com/", "http://192.168.0.1/"]) ok(!P.ok(u), "거절 " + u); ok(P.ok("https://www.example.org/a?b=1"), "보통 주소");
for (const a of ["10.1.2.3", "172.16.0.1", "192.168.1.1", "127.0.0.1", "::1", "fd00::1", "fe80::1", "169.254.1.1", "::ffff:10.0.0.1", "100.64.0.1", "0.0.0.0"]) ok(P.inner(a), "안쪽 " + a); ok(!P.inner("93.184.216.34"), "바깥");

/* monday 글 */
const men = (id, nm) => `<a class="user_mention_editor router" href="https://x.monday.com/users/${id}-" data-mention-type="User" data-mention-id="${id}" target="_blank">@${nm}</a>`;
eq(M.text(`<p>${men(7, "가나다")} \ufeff안녕하세요 &amp; <b>반가워요</b></p><p>${men(9, "라 마바")}</p>`, "7"), "@나\u2060 안녕하세요 & 반가워요\n@라 마바\u2060", "나를 부른 글");
eq(M.text('<ul><li>하나</li><li>둘</li></ul><a href="https://x.monday.com/protected_static/1/a.pdf" data-asset_id="3">계획.pdf</a>', "7"), "- 하나\n- 둘\n[파일: 계획.pdf]", "목록과 파일");
eq(M.tone({ hex: "#00c875" }), "ok", "초록"); eq(M.tone({ hex: "#df2f4a" }), "no", "빨강"); eq(M.tone({ hex: "#fdab3d" }), "do", "주황"); eq(M.tone({ hex: "#007eb5" }), "bl", "파랑"); eq(M.tone({ hex: "#c4c4c4" }), "gr", "회색"); eq(M.tone({ hex: "#df2f4a", is_done: true }), "ok", "끝난 것");
eq(M.bodyOf("@가나다 @라 마바 이것 <b> 봐 주세요\n@가나다 부탁", [{ id: 7, n: "가나다" }, { id: 9, n: "라 마바" }]), "이것 &lt;b&gt; 봐 주세요<br>가나다 부탁", "부르기는 따로, 꾸밈 글자는 풀어서");
eq(M.gDay("2026. 12. 27."), "2026-12-27", "묶음 날짜"); eq(M.gDay("2026.9.6"), "2026-09-06", "묶음 날짜 2"); eq(M.gDay("공지"), "", "날짜 아님"); eq(M.day("2026-13-40"), "", "틀린 날"); eq(M.kst("2026-12-25T16:30:00.000Z"), "2026-12-26T01:30", "한국 시각");
const cols = [{ id: "s", title: "작성 여부", type: "status" }, { id: "k", title: "구두", type: "checkbox" }, { id: "t", title: "글 제목", type: "long_text" }, { id: "b", title: "글 내용", type: "long_text" }], p = M.subPlan(cols); eq(p, { say: "k", t: "t", b: "b", st: "s" }, "열 찾기"); eq(M.subPlan(cols.slice(0, 3)), { err: "shape" }, "열이 바뀌면 알림");
const sub = (name, st, k, t, b, up) => ({ name, column_values: [["s", st], ["k", k], ["t", t], ["b", b]].map(([id, text]) => ({ id, text })), updates: up ? [{ body: `<p>${up}</p>` }] : [] });
const its = [{ name: "안내", subitems: [sub("a", "작성 완료", "v", "겨울 모임", "로비에서 받습니다."), sub("b", "소식 없음", "v", "지난 것", "없음"), sub("c", "작성 완료", "", "체크 안 됨", "글"), sub("d", "게시 종료", "v", "끝난 모임", "글")] }, { name: "구두 광고", subitems: [sub("읽기표", "작성 전", "", "", "", "한 가정에 한 장"), sub("빈 것", "", "", "", "")] }];
eq(M.ads(its, p, "7", []), [["겨울 모임", "로비에서 받습니다."], ["끝난 모임", "글", "게시 종료"], ["읽기표", "한 가정에 한 장", "업데이트에만 있음", 1]], "구두 광고"); eq(M.ads(its, p, "7", [["겨울 모임", "로비에서 받습니다."]])[0], ["겨울 모임", "로비에서 받습니다.", "지난주와 같음"], "지난주와 같은 것");

eq(M.dueVal("2027-01-05", {}), { date: "2027-01-05" }, "시각 없는 날짜"); eq(M.dueVal("2027-01-05", { date: "2027-01-03", value: '{"date":"2027-01-02","time":"22:00:00"}' }), { date: "2027-01-04", time: "22:00:00" }, "시각이 있는 날짜");

/* 송리스트 */
const li = (h, t, s) => `<h2 class="x"><button><div><strong>${h}</strong></div><div><strong>${t}</strong></div><div>4곡</div></button></h2><div>${s.map(([k, a, b], i) => `<div><span>${i + 1}. ${k ? "(헌금)" : ""}</span> <a href="javascript:void(0)">${a} <b>${b}</b></a><span>한글가사</span></div><hr>`).join("")}</div>`;
const pg = `<html><body><script>var a="<h2>12/27 분당 주일 2부</h2>"</script>${li("12/27&nbsp; 분당 &nbsp;주일 1부", "1부 예배", [[0, "가", "A"]])}${li("12/27  부산  주일 2부", "다른 곳", [[1, "부산 노래", "B"]])}${li("12/27  분당  주일 2부", "함께 부르는 노래", [[0, "새 아침의 노래", "New"], [0, "", "Only English"], [1, "빈손을 펴서", "Open"]])}${li("12/27 분당 주일 3부", "12/27 주일 3부", [[0, "별을 따라", "Star"], [0, "문을 엽니다", "Door"]])}${li("12/20 분당 주일 2부", "지난주", [[1, "다", "C"]])}</body></html>`;
eq(M.songs(pg, "2026-12-27"), { list: [{ p: "2부", t: "함께 부르는 노래", s: ["새 아침의 노래", "Only English", "빈손을 펴서"], g: 2, mk: 1 }, { p: "3부", t: "", s: ["별을 따라", "문을 엽니다"], g: 1, mk: 0 }] }, "송리스트"); eq(M.songs(pg, "2027-01-03"), { list: [{ p: "2부", s: null }, { p: "3부", s: null }] }, "아직 안 올라옴"); eq(M.songs("<p>점검 중</p>", "2026-12-27"), { err: "shape" }, "모양이 바뀌면 알림");

/* 지키는 것 */
const src = fs.readFileSync(S + "/mon.js", "utf8"), mu = [...src.matchAll(/mutation \(/g)].length; eq(mu, 3, "쓰기는 셋(열 값 · 업데이트 · 새 항목)"); ok(!/delete_|archive_|duplicate_|move_item|clear_/.test(src), "지우는 요청이 없다"); ok(!/mondayKeys\//.test(src), "로테이션의 열쇠를 쓰지 않는다"); ok(!/users\/\$\{/.test(src + fs.readFileSync(S + "/index.js", "utf8")), "노트를 건드리지 않는다");
const rules = fs.readFileSync(path.join(__dirname, "../note-functions/storage.rules"), "utf8"); eq((rules.match(/allow /g) || []).length, (rules.match(/request\.auth\.uid == uid/g) || []).length, "파일 칸은 모두 자기 것만");
/* 쓰기는 누름 하나에 하나: 안 된 것은 다시 할 수 있고, 됐는지 모르면 다시 쓰지 않는다 */
const Mod = require("module"), load0 = Mod._load, D = { t: "x".repeat(30), me: "7" }; Mod._load = (q, ...a) => q === "firebase-admin/firestore" ? { getFirestore: () => ({ doc: () => ({ get: async () => ({ exists: true, data: () => D }) }), runTransaction: async (f) => f({ get: (r) => r.get(), update: (r, v) => Object.assign(D, v) }) }) } : load0(q, ...a);
const MON = require(S + "/mon"); Mod._load = load0; let mode = "ok", sent = 0, asked = []; const err0 = console.error; global.fetch = async (u, q) => { asked.push(JSON.parse(q.body)); if (/mutation/.test(q.body)) sent++; if (mode === "cut") throw new Error("cut"); if (mode === "500") return { ok: false, status: 500, json: async () => ({}) }; if (mode === "429") return { ok: false, status: 429, json: async () => ({}) }; return { ok: true, status: 200, json: async () => ({ data: mode === "mine" ? { boards: [B1], a0: [{ items_page: { items: [IT(1, "g1", "2026-01-02"), IT(2, "g0", ""), IT(3, "g1", "")] } }] } : { create_update: { id: "77" } } }) }; };
const B1 = { id: "1", name: "보드", type: "board", url: "", workspace: { name: "가" }, columns: [{ id: "pp", title: "담당", type: "people" }, { id: "dd", title: "날짜", type: "date" }], groups: [{ id: "g1", title: "묶음" }, { id: "g0", title: "2020. 1. 5." }] }, IT = (i, g, d) => ({ id: String(i), name: "일" + i, url: "", group: { id: g }, column_values: [{ id: "pp", type: "people", persons_and_teams: [{ id: "7", kind: "person" }] }, { id: "dd", type: "date", date: d }] });
(async () => {
  const up = (rid) => MON.run("u", { op: "up", i: "11", t: "안녕", rid }).catch((e) => ({ err: e.code })); console.error = () => {};
  mode = "429"; eq(await up("aaaaaaaa1"), { err: "busy" }, "바쁘면 안 된 것"); mode = "ok"; eq(await up("aaaaaaaa1"), { id: "77" }, "같은 누름을 다시"); const c = sent; eq(await up("aaaaaaaa1"), { id: "77", dup: 1 }, "끝난 것은 그때의 답"); eq(sent, c, "두 번 쓰지 않는다");
  for (const m of ["cut", "500"]) { mode = m; const r = "bbbbbbb" + m; eq(await up(r), { err: "unsure" }, m + ": 됐는지 모름"); mode = "ok"; const k = sent; eq(await up(r), { err: "unsure" }, m + ": 다시 눌러도 쓰지 않는다"); eq(sent, k, m + ": 쓰기 없음"); }
  mode = "mine"; const w = await MON.run("u", { op: "mine", bs: ["1"] }); eq(w.its.map((x) => x.id), ["3"], "내 일에서 지난 묶음과 오래된 날짜를 뺀다"); console.error = err0;
  console.log(`결과: 통과 ${n - bad} / 실패 ${bad}`); process.exit(bad ? 1 : 0);
})();
