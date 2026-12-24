# 회의록(meet) — 보안 규칙 (HB)

회의록 자료는 HB 파이어베이스(block7-8f24e)의 두 곳에만 있다.
- `meet/{HB uid}`: 세 칸 `m`(회의 한 건씩) · `h`(고치기 앞의 모습, 더하기만 됨) · `in`(PlaudHub 가 보낸 초안). 본인만 읽고 쓴다.
- `meetShare/{코드}`: 공유 링크 한 장씩(골라 담은 복사본). 코드를 아는 사람은 열려 있고 기간이 남은 동안 **그 한 장만** 읽는다. 목록은 만든 사람만. 끄거나 기간이 지나면 규칙이 읽기를 막는다.

BLOCK7 · Sweeter · 기도노트 · 셀 inside · 교역자 로테이션 · 심방 녹음의 규칙은 건드리지 않고 **이 덩어리 하나만 더한다.**
붙이기 전에는 앱이 이 기기에만 저장하고('아직 이 기기에만 저장돼요'), 공유 링크는 만들어지지 않는다. 앱의 '방법 보기'와 '공유' 안에 같은 글과 복사 단추가 있다(관리자에게만 — 제 계정에 교역자 로테이션 책이 있는 분. 다른 분에게는 공유 단추가 없다).

## 붙이는 순서 (한 번)

전에 회의록 덩어리를 붙인 적이 있어도, 없어도 순서가 같다. 같은 규칙이 두 번 있어도 허락이 겹칠 뿐 달라지는 것이 없다(`tests/rules/meet.test.mjs` 가 두 번 붙인 모습도 시험한다). 깔끔히 하려면 옛 덩어리('회의록(meet) — 여기서부터'에서 '회의록 — 여기까지')를 지워도 된다.

1. 회의록 앱에서 **붙일 글 복사** 를 누른다(또는 아래 덩어리를 복사)
2. https://console.firebase.google.com/project/block7-8f24e/firestore/rules 를 연다(평소 쓰는 구글 계정)
3. 글 속에서 `// ── 교역자 로테이션(rota) — 여기서부터 ──` 줄을 찾는다
4. 그 줄 맨 앞에 커서를 두고 엔터를 한 번 → 새로 생긴 윗줄에 붙여 넣는다. 있던 글은 지우지 않는다
5. **게시** 를 누른다. 빨간 표시가 나오면 게시하지 말고 창을 닫는다(아무것도 바뀌지 않는다)
6. 회의록 앱에서 **다시 확인** → '이제 공유 링크를 만들 수 있어요'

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
    // 공유 링크 한 장씩(회의록). 코드를 아는 사람은 열려 있는 동안 그 한 장만 읽는다. 목록은 만든 사람만
    match /meetShare/{code} {
      function mine() { return request.auth != null && resource.data.owner == request.auth.uid; }
      function live() { return resource.data.on == true && (resource.data.exp == null || request.time < resource.data.exp); }
      function good() {
        let d = request.resource.data;
        return request.auth != null && d.owner == request.auth.uid && code.matches('^[A-Za-z0-9]{22}$')
          && d.keys().hasOnly(['v', 'kind', 'owner', 'mid', 'on', 'exp', 'expk', 'named', 'at', 'upd', 'j']) && d.keys().hasAll(['v', 'kind', 'owner', 'on', 'exp', 'j'])
          && d.v == 1 && d.kind == 'link' && d.on is bool && (d.exp == null || d.exp is timestamp)
          && d.mid is string && d.mid.size() <= 40 && d.expk is string && d.expk.size() <= 2 && d.named is bool
          && d.at is timestamp && (d.upd == null || d.upd is timestamp) && d.j is string && d.j.size() <= 950000;
      }
      allow get: if live() || mine();
      allow list, delete: if mine();
      allow create: if good();
      allow update: if mine() && good();
    }
    // ── 회의록 — 여기까지 ──
```

`tests/rules/meet.rules`(에뮬레이터 시험용 전체 규칙) · 앱 안의 글(`RULES`)과 같은지 `tests/test_meet.js` 가 지킨다.
