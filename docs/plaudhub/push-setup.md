# 심방 녹음(PLAUD HUB) — 단계 알림 켜기 (HB, 한 번만)

녹음을 **받기 시작 · 전사 시작 · 전사 끝 · 초안 시작 · 초안 완성 · 대기함 보냄**(그리고 실패) 때마다 폰 · 패드 · 컴퓨터 크롬으로 알려 주는 기능입니다 (1206-2).
알림 모양은 `전사가 끝났어요 · 1건` 아래에 녹음 제목의 **앞 글자 셋 + '..'**(날짜 · 시각은 뗌, 예: `홍길동..`).
같은 단계가 여러 건이면 한 알림으로 모여 `· 3건` 이 되고, 한 녹음이 다음 단계로 가면 앞 단계 알림은 저절로 닫힙니다.
전사 글 · 초안 · 전체 제목은 알림에 싣지 않습니다.

## 1. 서버 올리기 (구글 Cloud Shell) — 용돈 · BLOCK7 · 심방 노트 알림 서버와 같은 명령

1. https://console.cloud.google.com → 위쪽 프로젝트가 **block7-8f24e** 인지 확인
2. 오른쪽 위 **>_ (Cloud Shell 활성화)**
3. 아래를 한 줄씩 붙여 넣고 엔터:

```
cd block7 && git pull && cd wallet-functions/src && npm install && cd ..
firebase deploy --only functions:wallet
```

- `block7` 폴더가 없다고 나오면 첫 줄 대신 `git clone https://github.com/Underkut/block7.git && cd block7/wallet-functions/src && npm install && cd ..`
- 성공 표시: `plaudpush(asia-northeast3)` 가 **Successful create operation**
- 도중에 비밀값 접근 권한을 묻는 물음이 나오면 **Y** (다른 알림 서버가 쓰던 값 — 새로 넣을 값은 없습니다)
- ⚠️ 배포 중에 **삭제(deletion)를 묻는 화면이 나오면 반드시 N**

보안 규칙은 **고칠 것이 없습니다.** 기기 등록은 앱이 못 읽는 `plaudpush` 칸(규칙에 없음 = 서버만)에 서버가 대신 적습니다.

## 2. 두 Mac 도우미 새로 받기

계기판 맨 위 Mac 카드에 '새 도우미' 표시가 뜨면 **도우미 새로 받기**(h. 26-1206-2). 받기 · 전사 · 초안 알림은 도우미가 보냅니다 — 옛 도우미는 대기함 보냄 알림만 갑니다.

## 3. 기기마다 켜기 (폰 · 패드 · 컴퓨터 크롬 — 한 번씩)

1. PLAUD HUB 를 엽니다. **아이폰 · 아이패드는 홈 화면 아이콘으로** (사파리 탭에서는 알림이 막힙니다)
2. 오른쪽 위 **≡** → **알림** → **이 기기 켜기** → 알림 허용
3. 같은 자리의 **시험 알림** → '심방 녹음 시험 알림이에요' 가 오면 끝
4. 다른 기기에서도 1 ~ 3 을 한 번씩

- 알림이 너무 많으면 같은 자리 **알릴 단계** 알약을 눌러 끕니다(예: '받기 시작' · '초안 시작'). 끈 단계는 **모든 기기에서** 함께 꺼집니다.
- 알림을 누르면 PLAUD HUB 가 열립니다.

## 끄기

≡ → 알림 → **이 기기 끄기**.

## 어떻게 도는가 (클로드용)

- 코드: 서버 `wallet-functions/src/plaudpush.js`(HTTP 하나) · `plaudpush-core.js`(갈래 · 받는 꼴 · FCM 꼴, `tests/test_plaudpush.js`) · 계기판 core `PUSH_KINDS` · `pushFrag` · `pushEv` · 계기판 '1206-2' (`pushOn` · `pushMenuHtml` · `pushSend`) · 도우미 `pushSend` · 워커 `plaudhub/sw.js`(`phData` · `phMerge` · `phStale`).
- **1분 틱 · Firestore 트리거가 없다.** 단계를 바꾼 쪽이 그 자리에서 `/ev { k, t, f, id }` 를 부른다 — 받기 · 전사 · 초안은 도우미(맡은 뒤 · whisper 로 넘어갈 때 · 끝 표시 뒤 · 실패 · 초안을 잡은 뒤 · 적은 뒤 · 실패), 대기함 보냄은 계기판 [승인]. 서버는 `plaudpush/{uid}` 한 장만 읽는다.
- 서버는 데이터만 보낸다 → 워커가 직접 띄우며 화면에 떠 있는 같은 갈래 알림(tag `ph-갈래`)에 더해 'n건'(12시간 지난 것 · 지운 것은 새로 1건). 그 녹음 하나만 든 다른 갈래 알림은 닫는다.
- 알리지 않는 것: 다른 Mac 이 이미 한 것(드라이브에 있음) · HB 가 뺀 것 · 임시 파일 비움 · 맡김을 잃음.
- 시험 도우미(`plaud.e2e` · `plaud.cost`)는 `PLAUDHUB_PUSH_URL` 로 가짜 서버 · 'off' 에 보낸다.
