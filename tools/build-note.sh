#!/usr/bin/env bash
# 노트앱(note/): note/src/ 의 조각을 이어 note/index.html 한 장으로. 순서가 곧 의존 관계다(뒤의 파일이 앞의 것을 감싼다)
# 고친 뒤에는 꼭 다시 만들어 함께 커밋한다. tests/test_note.js 가 어긋남을 잡는다
#   ./tools/build-note.sh          note/index.html 만들기
#   ./tools/build-note.sh --check  만들지 않고 지금 것과 같은지만 본다
set -euo pipefail; cd "$(dirname "$0")/../note/src"
OUT=../index.html; [ "${1:-}" = "--check" ] && OUT="$(mktemp)"
{ cat head.html style.css body.html engine.js flag.js icon.js bible.js nouns.js stem.js core.js data.js app.js block.js pic2.js desk.js fonts.js sty.js size.js link.js ai.js nav.js find.js card.js yt.js vcard.js p1.js bib.js work.js tree.js pol.js info.js keep.js grp.js menu.js ffont.js back.js view.js acct.js; printf '</script>\n</body>\n</html>\n'; } > "$OUT"
if [ "${1:-}" = "--check" ]; then cmp -s "$OUT" ../index.html || { echo "✗ note/index.html 이 note/src 와 다릅니다. ./tools/build-note.sh 를 돌려 주세요"; exit 1; }; echo "✓ note/index.html = note/src"; exit 0; fi
node -e 'const h=require("fs").readFileSync("../index.html","utf8"),s=h.slice(h.lastIndexOf("<script>")+8,h.lastIndexOf("</script>"));new Function(s);console.log("note/index.html",h.length)'
