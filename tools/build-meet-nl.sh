#!/usr/bin/env bash
# 회의록 앱(meet/)에 노트앱과 함께 쓰는 덩어리를 넣는다: note/src/engine.js(NC, 줄마다 합치기) · note/src/mconv.js(MT, 노트 ↔ 회의)
# 고칠 곳은 note/src 이다. 고쳤으면 이것과 ./tools/build-note.sh 를 함께 돌려 커밋한다. tests/test_link.js 가 어긋남을 잡는다
#   ./tools/build-meet-nl.sh          meet/index.html 의 <script id="note-core"> 를 새로 채운다
#   ./tools/build-meet-nl.sh --check  채우지 않고 지금 것과 같은지만 본다
set -euo pipefail; cd "$(dirname "$0")/.."
node -e '
const f = require("fs"), P = "meet/index.html", h = f.readFileSync(P, "utf8"), A = "<script id=\"note-core\">\n", a = h.indexOf(A) + A.length, z = h.indexOf("</script>", a);
if (a < A.length) { console.error("✗ meet/index.html 에 note-core 자리가 없습니다"); process.exit(1); }
const s = ["engine", "mconv"].map(n => f.readFileSync("note/src/" + n + ".js", "utf8")).join(""); if (s.includes("</script")) { console.error("✗ 닫는 꼬리표가 섞였습니다"); process.exit(1); } new Function(s);
if (process.argv[1] === "--check") { if (h.slice(a, z) !== s) { console.error("✗ meet/index.html 이 note/src 와 다릅니다. ./tools/build-meet-nl.sh 를 돌려 주세요"); process.exit(1); } console.log("✓ meet/index.html 의 note-core = note/src"); }
else { f.writeFileSync(P, h.slice(0, a) + s + h.slice(z)); console.log("meet/index.html", h.length); }' -- "${1:-}"
