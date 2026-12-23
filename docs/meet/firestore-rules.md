# 회의록(meet) — 보안 규칙 (HB)

회의록 자료는 HB 파이어베이스(block7-8f24e)의 `meet/{HB uid}` 아래에만 있다. 세 칸: `m`(회의 한 건씩) · `h`(고치기 앞의 모습, 더하기만 됨) · `in`(PlaudHub 가 보낸 초안).
본인만 읽고 쓴다. BLOCK7 · Sweeter · 기도노트 · 셀 inside · 교역자 로테이션 · 심방 녹음의 규칙은 건드리지 않고 **이 덩어리 하나만 더한다.**
붙이기 전에는 앱이 이 기기에만 저장하고, 목록 위에 '아직 이 기기에만 저장돼요' 가 뜬다. 앱의 '방법 보기' 안에도 같은 글이 있다(복사 단추 · 관리자에게만 — 제 계정에 교역자 로테이션 책이 있는 분).

## 붙이는 순서 (처음 한 번)

1. https://console.firebase.google.com 을 연다 → 프로젝트 **block7-8f24e** 를 누른다
2. 왼쪽 메뉴 **빌드** → **Firestore Database** → 위쪽 **규칙** 탭
3. 규칙 글에서 `// ── 교역자 로테이션(rota) — 여기서부터 ──` 줄을 찾는다(⌘F 로 '교역자 로테이션')
4. 그 줄 **바로 위에** 아래 덩어리를 통째로 붙여 넣는다. 있던 줄은 지우지 않는다
5. 오른쪽 위 **게시** 를 누른다 → 회의록 앱에서 **다시 확인** 을 누른다

## 붙일 덩어리

```
    // ── 회의록(meet) — 여기서부터 ──
    match /meet/{uid} {
      function own() { return request.auth != null && request.auth.uid == uid; }
      function d() { return request.resource.data; }
      // 회의 한 건씩. 판 번호(rev)는 하나씩만 오른다 — 못 본 글을 덮어쓰지 못하게
      match /m/{id} {
        allow read: if own();
        allow create, update: if own() && id.size() <= 40 && d().keys().hasOnly(['v', 'rev', 'd', 'del', 'j', 'at', 'by', 'dev'])
          && d().v is int && d().rev is int && d().d is string && d().d.size() <= 10 && d().del is bool
          && d().j is string && d().j.size() <= 950000 && d().by == uid && d().dev is string && d().dev.size() <= 40 && d().at == request.time
          && (resource == null ? d().rev == 1 : d().rev == resource.data.rev + 1);
      }
      // 고친 이력: 더하기만 된다
      match /h/{id} {
        allow read: if own();
        allow create: if own() && d().keys().hasOnly(['m', 'rev', 'j', 'at', 'by', 'dev'])
          && d().m is string && d().m.size() <= 40 && d().rev is int
          && d().j is string && d().j.size() <= 950000 && d().by == uid && d().dev is string && d().dev.size() <= 40 && d().at == request.time;
      }
      // PlaudHub 가 보낸 초안
      match /in/{id} {
        allow read, delete: if own();
        allow create, update: if own() && id.matches('^[A-Za-z0-9_]{8,64}$') && d().keys().hasOnly(['v', 'j', 'at'])
          && d().v == 'hb-meet.v1' && d().j is string && d().j.size() <= 400000 && d().at == request.time;
      }
    }
    // ── 회의록 — 여기까지 ──
```

`tests/rules/meet.rules`(에뮬레이터 시험용 전체 규칙) · 앱 안의 글(`RULES`)과 같은지 `tests/test_meet.js` 가 지킨다.
