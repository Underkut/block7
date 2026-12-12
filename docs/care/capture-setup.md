# 카톡 캡처 올리기 — 서버 올리는 순서 (HB 가 한 번만)

심방 노트 '붙여넣어 채우기' 맨 위의 **카톡 캡처 올리기** 는 서버 함수 `careCapture`(묶음 gcal)가 AI(OpenAI)를 부릅니다.
앱만 새로 받아서는 안 되고, 아래를 한 번 해야 켜집니다. (서버가 없으면 앱이 '캡처 서버가 아직 올라가지 않았습니다' 라고 알려 줍니다.)

## 1. OpenAI 열쇠 만들기
1. https://platform.openai.com/api-keys → **Create new secret key** → 이름 `심방 노트 캡처` → 만들어진 `sk-…` 를 복사 (한 번만 보입니다)
2. https://platform.openai.com/settings/organization/billing 에서 결제 수단 · 크레딧이 있는지 확인 (사진 한 장에 몇 원 안팎)
3. (권장) 같은 사이트 Limits 에서 월 사용 한도를 작게(예: 5달러) 걸어 둡니다.

## 2. 서버에 열쇠 넣고 올리기 (구글 Cloud Shell — 심방 노트 서버 올릴 때와 같은 곳)
1. https://console.cloud.google.com → 프로젝트 **block7-8f24e** → 오른쪽 위 **>_ (Cloud Shell 활성화)**
2. 한 줄씩 붙여 넣고 엔터:

```
cd ~/block7 && git pull && cd gcal-functions && firebase functions:secrets:set OPENAI_API_KEY
```
   → 값을 물으면 복사한 `sk-…` 를 붙여 넣고 엔터 (화면에 안 보이는 것이 정상)

```
firebase deploy --only functions:gcal
```
   → **CAPTURE_MODEL** 을 물으면 사진을 읽을 수 있는 OpenAI 모델 이름을 적습니다. 이름은 https://platform.openai.com/docs/models 에서 '이미지 입력(vision)' 이 되는 것 중 고릅니다 (비용을 줄이려면 작은 모델부터).
- 성공 표시: `careCapture(asia-northeast3)` 가 **Successful create operation**, `gcal` 은 update
- ⚠️ 배포 중에 **삭제(deletion)를 묻는 화면이 나오면 반드시 N**
- 모델을 바꾸고 싶으면 `gcal-functions/src/.env.block7-8f24e` 의 `CAPTURE_MODEL=` 값을 고치고 다시 `firebase deploy --only functions:gcal`

## 3. 앱에서 확인
심방 노트 → 사람 페이지 아니라 **기록 입력 → '붙여넣어 채우기'** → 맨 위 **카톡 캡처 올리기** → 사진 고르기 → 미리보기가 나오면 성공.
방식은 자동으로 '카톡, 문자' 이고, 이름 연결 · 할 일 체크를 확인한 뒤 저장해야 기록이 됩니다.

## 지키는 것
- 사진 · 대화 · 이름은 서버에 저장하지 않고 로그에도 남기지 않습니다. 남는 것은 하루 횟수(`carecap/{uid}`, 숫자만 · 하루 40번까지).
- 사진은 이 기기에서 긴 쪽 1600px 로 줄여 보내고, 사진 속 이름과 대화는 OpenAI 로 갑니다(이름 가리기 불가 — HB 허락 12/12).
- 열쇠는 Secret Manager `OPENAI_API_KEY` 에만. 코드 · 저장소 · 계정 문서에 두지 않습니다.
