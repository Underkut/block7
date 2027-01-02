#!/usr/bin/env bash
# 노트앱(note/): note/src/ 의 조각을 이어 note/index.html 한 장으로. 순서가 곧 의존 관계다(뒤의 파일이 앞의 것을 감싼다)
# 고친 뒤에는 꼭 다시 만들어 함께 커밋한다. tests/test_note.js 가 어긋남을 잡는다
#   ./tools/build-note.sh          note/index.html 만들기
#   ./tools/build-note.sh --check  만들지 않고 지금 것과 같은지만 본다
set -euo pipefail; cd "$(dirname "$0")/../note/src"
OUT=../index.html; [ "${1:-}" = "--check" ] && OUT="$(mktemp)"
{ cat head.html style.css mt.css body.html engine.js flag.js icon.js bible.js nouns.js stem.js core.js data.js app.js block.js pic2.js desk.js ntab.js fonts.js sty.js size.js link.js ai.js say.js nav.js find.js card.js yt.js vcard.js lkc.js file.js p1.js mon.js drv.js shv.js dcv.js gnb.js apple.js bib.js work.js tree.js pol.js info.js keep.js newnb.js swipe.js tbl.js tcell.js draw.js drawui.js dwnum.js grp.js menu.js ffont.js cdrag.js chap.js nearp.js tbar.js back.js ret.js use.js nname.js vpage.js view.js vord.js hdr.js lane.js hrb.js phone.js phl.js acct.js hver.js srv.js drtry.js gap.js hsty.js imlay.js tpl.js grip.js mflt.js usg.js mconv.js msym.js mt.js; printf '</script>\n</body>\n</html>\n'; } > "$OUT"
if [ "${1:-}" = "--check" ]; then cmp -s "$OUT" ../index.html || { echo "✗ note/index.html 이 note/src 와 다릅니다. ./tools/build-note.sh 를 돌려 주세요"; exit 1; }; echo "✓ note/index.html = note/src"; exit 0; fi
node -e 'const f=require("fs"),v=f.readFileSync("flag.js","utf8").match(/APPV = .(v\. [\w-]+)/)[1],p="../sw.js",s=f.readFileSync(p,"utf8"),t=s.replace(/^\/\/ 판: .*\n|^/,"// 판: "+v+"\n");if(t!==s)f.writeFileSync(p,t)'
node -e 'const h=require("fs").readFileSync("../index.html","utf8"),s=h.slice(h.lastIndexOf("<script>")+8,h.lastIndexOf("</script>"));new Function(s);console.log("note/index.html",h.length)'
