#!/bin/bash
# 노트앱의 맥 도우미 설치 (애플 메모 잇기). 노트앱의 '애플 메모' 화면이 보여 주는 한 줄을 터미널에 붙여 넣는다:
#   curl -fsSL https://sweeter.my/note/mac/install.sh | bash -s 번호
# 지우기:
#   curl -fsSL https://sweeter.my/note/mac/install.sh | bash -s uninstall
#
# 하는 일 (따로 까는 프로그램 없음. sudo 를 쓰지 않는다):
#   1. 도우미 파일 하나를 ~/Library/Application Support/sweeter-note 에 둔다
#   2. 번호를 이 맥만의 열쇠로 바꿔 같은 폴더에 둔다(나만 읽게)
#   3. 1분마다 돌게(부탁이 있는지만 묻고, 메모를 맞추는 것은 5분마다) ~/Library/LaunchAgents 에 표 한 장(my.sweeter.note.plist)을 두고 켠다
#   4. 맥이 '메모를 제어하도록 허용' 을 물으면 HB 가 누른다
set -u
SITE="${NOTE_SITE:-https://sweeter.my/note/mac/}"
API="https://asia-northeast3-block7-8f24e.cloudfunctions.net/note/mac"
DIR="$HOME/Library/Application Support/sweeter-note"
LABEL="my.sweeter.note"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
ME="$(id -u)"
say() { printf '%s\n' "$*"; }

if [ "$(uname)" != "Darwin" ]; then say "이 설치는 맥에서만 돼요."; exit 1; fi
if [ "$ME" = "0" ]; then say "sudo 없이 다시 붙여 넣어 주세요."; exit 1; fi

if [ "${1:-}" = "uninstall" ]; then
  launchctl bootout "gui/$ME/$LABEL" 2>/dev/null
  rm -f "$HOME/Library/LaunchAgents/my.sweeter.note.plist"
  for f in helper.js curl.txt state.json send.json helper.log err.log ok.txt; do rm -f "$HOME/Library/Application Support/sweeter-note/$f"; done
  rmdir "$HOME/Library/Application Support/sweeter-note" 2>/dev/null
  say "도우미를 지웠어요. 애플 메모와 노트앱의 글은 그대로 있어요."; exit 0
fi

CODE="$(printf '%s' "${1:-}" | tr -cd 'A-Za-z0-9')"
if [ "${#CODE}" -ne 10 ]; then say "번호가 없어요. 노트앱의 '애플 메모' 화면에서 한 줄을 다시 복사해 주세요."; exit 1; fi

say ""; say "노트앱의 맥 도우미를 설치해요."
mkdir -p "$DIR" "$HOME/Library/LaunchAgents" && chmod 700 "$DIR" || { say "✗ 폴더를 만들지 못했어요"; exit 1; }
if ! curl -fsSL "${SITE}helper.js" -o "$DIR/helper.new" || ! grep -q "^var VER = " "$DIR/helper.new"; then rm -f "$DIR/helper.new"; say "✗ 도우미를 받지 못했어요. 인터넷 연결을 확인하고 다시 붙여 넣어 주세요"; exit 1; fi
mv "$DIR/helper.new" "$DIR/helper.js"; say "✓ 도우미 파일"

NAME="$(scutil --get ComputerName 2>/dev/null | tr -d '"\\' | cut -c1-60)"
ANS="$(curl -sS --max-time 30 -H 'Content-Type: application/json' --data-binary "{\"op\":\"join\",\"code\":\"$CODE\",\"mac\":\"${NAME:-Mac}\"}" "$API")"
KEY="$(printf '%s' "$ANS" | sed -n 's/.*"key":"\([A-Za-z0-9_-]\{32\}\)".*/\1/p')"
if [ -z "$KEY" ]; then say "✗ 번호가 맞지 않거나 20분이 지났어요. 노트앱에서 한 줄을 다시 복사해 주세요"; exit 1; fi
( umask 077; printf 'header = "X-Note-Key: %s"\n' "$KEY" > "$DIR/curl.txt" ); KEY=""; ANS=""
# 새로 이은 것이니 처음부터 맞춘다(노트앱은 이미 있는 메모를 두 번 넣지 않는다)
rm -f "$HOME/Library/Application Support/sweeter-note/ok.txt"; [ -f "$DIR/state.json" ] && /usr/bin/sed -i '' 's/"seen":{[^}]*}/"seen":{}/; s/"at":[0-9]*/"at":0/' "$DIR/state.json"
say "✓ 노트앱과 연결"

cat > "$PLIST" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>$LABEL</string>
<key>ProgramArguments</key><array><string>/usr/bin/osascript</string><string>-l</string><string>JavaScript</string><string>$DIR/helper.js</string></array>
<key>StartInterval</key><integer>60</integer>
<key>RunAtLoad</key><true/>
<key>StandardErrorPath</key><string>$DIR/err.log</string>
<key>ProcessType</key><string>Background</string>
</dict></plist>
P
launchctl bootout "gui/$ME/$LABEL" 2>/dev/null; sleep 1
if ! launchctl bootstrap "gui/$ME" "$PLIST" 2>/dev/null; then say "✗ 저절로 돌게 하지 못했어요. 맥을 다시 켠 뒤 한 번 더 붙여 넣어 주세요"; exit 1; fi
say "✓ 5분마다 저절로"

say ""; say "맥이 '메모' 를 제어하도록 허용할지 물으면 **허용** 을 눌러 주세요."
i=0; while [ $i -lt 90 ]; do R="$(cat "$DIR/ok.txt" 2>/dev/null)"; case "$R" in [0-9]*) say ""; say "모두 됐어요. 이제 노트앱의 '애플 메모' 화면에서 가져올 폴더를 켜 주세요."; exit 0;; allow) say ""; say "메모를 다루는 허락이 꺼져 있어요."; say "시스템 설정 → 개인정보 보호 및 보안 → 자동화 → osascript 아래의 '메모' 를 켜 주세요. 켜면 5분 안에 저절로 이어져요."; exit 0;; esac; sleep 2; i=$((i+1)); done
say ""; say "아직 답을 기다리고 있어요. 허용을 누르셨으면 5분 안에 저절로 이어져요. 이 창은 닫아도 돼요."
