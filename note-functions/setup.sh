#!/usr/bin/env bash
# 노트앱 2단계 서버 준비 — 구글 Cloud Shell 에서 한 번 (docs/note/setup.md). 다시 돌려도 된다: 있는 것은 두고 없는 것만 만든다
# 하는 일: ① API 켜기 ② 유튜브 열쇠 하나 만들어 서버 비밀 칸에 ③ 파일 칸(저장소) ④ 노트 서버 올리기 ⑤ 구글 로그인 문에 노트앱 더하기
# 지우는 일은 하지 않는다. 열쇠는 화면에 찍지 않는다
# 'setup.sh meet' = 서버를 한 번이라도 올린 뒤의 짧은 길(③ ④ 만, 회의록 앱의 먼데이를 켤 때 · 서버를 고쳤을 때). 처음이면 저절로 모두 한다
set -uo pipefail
P=block7-8f24e; LOC=us-west1; B="$P.firebasestorage.app"; cd "$(dirname "$0")"
OK=(); NO=(); good() { OK+=("$1"); echo "  ✓ $1"; }; bad() { NO+=("$1"); echo "  ✗ $1"; }; say() { echo; echo "── $1"; }
say "0. 준비"
command -v gcloud >/dev/null && command -v firebase >/dev/null || { echo "구글 Cloud Shell 에서 돌려 주세요 (https://console.cloud.google.com 의 오른쪽 위 >_)"; exit 1; }
gcloud config set project "$P" --quiet >/dev/null 2>&1; T=$(gcloud auth print-access-token 2>/dev/null) || { echo "로그인이 필요해요. 위의 '승인' 을 누르고 다시 붙여 넣어 주세요"; exit 1; }
api() { curl -sS -H "Authorization: Bearer $T" -H "x-goog-user-project: $P" -H "Content-Type: application/json" "$@"; }

ONLY="${1:-}"; if [ -n "$ONLY" ] && ! gcloud secrets versions list NOTE_YT_KEY --project "$P" --filter="state=enabled" --format="value(name)" 2>/dev/null | grep -q .; then ONLY=""; fi
if [ -z "$ONLY" ]; then
say "1. 쓰는 기능 켜기 (1분쯤)"
if gcloud services enable youtube.googleapis.com apikeys.googleapis.com firebasestorage.googleapis.com storage.googleapis.com firebaserules.googleapis.com secretmanager.googleapis.com drive.googleapis.com docs.googleapis.com picker.googleapis.com --project "$P" --quiet; then good "기능 켜기"; else bad "기능 켜기"; fi

say "2. 유튜브 열쇠"
if gcloud secrets versions list NOTE_YT_KEY --project "$P" --filter="state=enabled" --format="value(name)" 2>/dev/null | grep -q .; then good "유튜브 열쇠 (이미 있음)"; else
  K=$(gcloud services api-keys list --project "$P" --filter='displayName="note-youtube"' --format="value(name)" 2>/dev/null | head -1)
  if [ -z "$K" ]; then gcloud services api-keys create --display-name=note-youtube --api-target=service=youtube.googleapis.com --project "$P" --quiet >/dev/null 2>&1; sleep 5; K=$(gcloud services api-keys list --project "$P" --filter='displayName="note-youtube"' --format="value(name)" 2>/dev/null | head -1); fi
  V=""; [ -n "$K" ] && V=$(gcloud services api-keys get-key-string "$K" --project "$P" --format="value(keyString)" 2>/dev/null)
  if [ ${#V} -gt 30 ]; then S="$V"; else S="none"; fi
  if printf '%s' "$S" | firebase functions:secrets:set NOTE_YT_KEY --data-file - --project "$P" --force >/dev/null 2>&1; then [ "$S" = none ] && bad "유튜브 열쇠" || good "유튜브 열쇠"; else bad "유튜브 열쇠"; fi
  V=""; S=""
fi

fi

say "3. 파일 칸"
if gcloud storage buckets describe "gs://$B" --project "$P" --format="value(name)" >/dev/null 2>&1; then good "파일 칸 (이미 있음)"; else
  for v in v1beta v1alpha; do api -X POST "https://firebasestorage.googleapis.com/$v/projects/$P/defaultBucket" -d "{\"location\":\"$LOC\"}" >/dev/null 2>&1; sleep 4; gcloud storage buckets describe "gs://$B" --project "$P" --format="value(name)" >/dev/null 2>&1 && break; done
  if gcloud storage buckets describe "gs://$B" --project "$P" --format="value(name)" >/dev/null 2>&1; then good "파일 칸 만들기"; else bad "파일 칸 만들기"; fi
fi
if gcloud storage buckets describe "gs://$B" --project "$P" >/dev/null 2>&1; then
  gcloud storage buckets update "gs://$B" --cors-file=cors.json --project "$P" --quiet >/dev/null 2>&1 && good "앱에서 파일 읽기" || bad "앱에서 파일 읽기"
  # 이미 다른 앱의 규칙이 있으면 덮어쓰지 않는다
  R=$(api "https://firebaserules.googleapis.com/v1/projects/$P/releases?pageSize=100" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const r=(JSON.parse(s).releases||[]).find(x=>/\/releases\/firebase\.storage\//.test(x.name));console.log(r?r.rulesetName:"")}catch(e){console.log("")}})')
  OWN=1; if [ -n "$R" ]; then api "https://firebaserules.googleapis.com/v1/$R" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{let t="";try{t=JSON.parse(s).source.files.map(f=>f.content).join("\n")}catch(e){process.exit(1)}const m=t.replace(/\/\/.*$/gm,"").match(/match\s+\/[^\n{]*(\{[^}]*\}[^\n{]*)*/g)||[];process.exit(/노트앱 파일 칸/.test(t)||m.length<=2&&/if\s+false/.test(t)?0:1)})' || OWN=0; fi
  if [ "$OWN" = 1 ]; then firebase deploy --only storage --project "$P" && good "파일 칸 규칙" || bad "파일 칸 규칙"; else bad "파일 칸 규칙 (다른 앱의 규칙이 있어서 건드리지 않았어요)"; fi
fi

say "4. 노트 서버 올리기 (2~3분)"
if (cd src && npm install --silent --no-audit --no-fund) && firebase deploy --only functions:note --project "$P"; then good "노트 서버"; else bad "노트 서버"; fi

if [ -z "$ONLY" ]; then
gcloud firestore fields ttls update dieAt --collection-group=peek --enable-ttl --async --project "$P" --quiet >/dev/null 2>&1 && good "메모 목록 하루 뒤 지우기" || bad "메모 목록 하루 뒤 지우기"

say "5. 구글 로그인 문에 노트앱 더하기 (2~3분)"
echo "   지우기(delete)를 묻는 말이 나오면 N 을 누르세요"
if (cd ../gcal-functions/src && npm install --silent --no-audit --no-fund) && (cd ../gcal-functions && firebase deploy --only functions:gcal --project "$P"); then good "구글 로그인 문"; else bad "구글 로그인 문"; fi
fi

echo; echo "════════ 끝 ════════"
for x in "${OK[@]:-}"; do [ -n "$x" ] && echo "✓ $x"; done
for x in "${NO[@]:-}"; do [ -n "$x" ] && echo "✗ $x"; done
if [ ${#NO[@]} -eq 0 ]; then echo "모두 됐어요. 이 창은 닫아도 돼요"; else echo "✗ 가 있으면 이 화면을 사진으로 보내 주세요. 다시 돌려도 괜찮아요"; fi
