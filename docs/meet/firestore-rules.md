# 회의록(meet) — 보안 규칙 (HB)

이 규칙은 HB 파이어베이스(block7-8f24e)의 회의록과 노트앱 받는함에 적용된다.
- `meet/{HB uid}`: 세 칸 `m`(회의 한 건씩) · `h`(고치기 앞의 모습, 더하기만 됨) · `in`(PlaudHub 가 보낸 초안), 그리고 `u/seen`(이 계정이 본 안내 · 댓글 — 회의 글 없음). 본인만 읽고 쓴다.
- `meetShare/{코드}`: 공유 링크 한 장씩(골라 담은 복사본). 코드를 아는 사람은 열려 있고 기간이 남은 동안 **그 한 장만** 읽는다. 목록은 만든 사람만. 끄거나 기간이 지나면 규칙이 읽기를 막는다.
- `meetTeam/{HB uid}/s/{번호}`: 교역자 공유 한 장씩(골라 담은 복사본). **받는 분으로 고른 계정(`to`)이면서 지금 로테이션 명단(`rota/{HB uid}` 의 `team`)에 있고 이메일이 확인된 분**만 읽는다. 끈 공유는 `to` 가 비어 있어야 저장되므로 끄는 순간 아무도 못 읽는다. 그 아래 `r` 에 댓글(자기 이름으로만 더하고 자기 것만 지움)과 맡은 일 끝냄(`td` 에 적힌 맡은 분만). 고칠 내용 제안과 그 답(1225)도 댓글 칸에 실리므로 **새로 붙일 글이 없다**.
- `meetFrom/{번호}`: 교역자 공유를 보낸 분의 이름만. 받은 적이 있는 분은 공유가 끝난 뒤에도 이름만 읽는다(회의 이름 · 내용은 없다).
- `notein/{HB uid}/in/{번호}`: PlaudHub 에서 노트앱으로 보낸 초안. 같은 계정만 보내기·다시 보내기·받기·지우기가 된다.

'내 앱으로 보내기'의 쪽지함과 보낸 기록은 기도노트 칸(`pray/{uid}/c`)에 있어 여기에 더할 것이 없다.

BLOCK7 · Sweeter · 기도노트 · 셀 inside · 교역자 로테이션 · 심방 녹음의 규칙은 건드리지 않고 **이 덩어리 하나만 더한다.**
붙이기 전에는 앱이 이 기기에만 저장하고('아직 이 기기에만 저장돼요'), 공유 링크는 만들어지지 않는다. 앱의 '방법 보기'와 '공유' 안에 같은 글과 복사 단추가 있다(관리자에게만 — 제 계정에 교역자 로테이션 책이 있는 분. 다른 분에게는 공유 단추가 없다).
1224 에 저장 + 링크 공유까지만 붙인 채로도 저장과 링크는 그대로 되고, 교역자 공유만 '한 번 더 붙여야 켜져요' 로 남는다.

구글 로그인은 새로 켤 것이 없다(2026-12-24 확인: 로테이션 때 켠 것이 같은 프로젝트이고 `block7.my` 가 승인된 도메인에 있다). ⚠️ HB 계정으로는 구글 단추를 누르지 않는다 — `docs/rotation/google-login.md`.

## 붙이는 순서 (한 번)

전에 붙인 회의록 덩어리가 있으면 **새 글로 바꿔 붙인다**('회의록(meet) — 여기서부터' 줄에서 '회의록 — 여기까지' 줄까지). 실수로 두 번 있어도 허락이 겹칠 뿐 달라지는 것은 없다(`tests/rules/meet.test.mjs` 가 두 번 붙인 모습도 시험한다).

1. 회의록 앱에서 **붙일 글 복사** 를 누른다(또는 아래 덩어리를 복사)
2. https://console.firebase.google.com/project/block7-8f24e/firestore/rules 를 연다(평소 쓰는 구글 계정)
3. 글 속에서 `// ── 회의록(meet) — 여기서부터 ──` 줄을 찾는다(컴퓨터에서는 글 칸을 누르고 ⌘F 로 '회의록')
4. 그 줄부터 `// ── 회의록 — 여기까지 ──` 줄까지 골라 그 자리에 새 글을 붙여 바꾼다. 그런 덩어리가 두 개면 하나는 지운다. 그 밖의 글은 그대로 둔다. 그 줄이 없으면(처음) `// ── 교역자 로테이션(rota) — 여기서부터 ──` 줄 바로 위에 붙인다
5. **게시** 를 누른다. 빨간 표시가 나오면 게시하지 말고 창을 닫는다(아무것도 바뀌지 않는다)
6. 회의록 앱에서 **다시 확인** → '이제 교역자 공유도 할 수 있어요'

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
      // 이 계정이 본 것(안내 · 댓글 · 받은 회의). 회의 글은 없다
      match /u/{k} {
        allow read: if own();
        allow create, update: if own() && k == 'seen' && d().keys().hasOnly(['v', 'j', 'at']) && d().v == 1 && d().j is string && d().j.size() <= 200000 && d().at == request.time;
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
    // 교역자 공유(회의록). 골라 담은 복사본 한 장(s)을, 받는 분으로 고른 계정이면서 지금 교역자 명단에 있는 분만 읽는다
    match /meetTeam/{uid} {
      function own() { return request.auth != null && request.auth.uid == uid; }
      function mail() { return request.auth.token.email; }
      function roll() { return request.auth != null && request.auth.token.email_verified == true && mail() in get(/databases/$(database)/documents/rota/$(uid)).data.get('team', []); }
      function sent(s) { return request.auth != null && mail() in s.get('to', []); }
      match /s/{id} {
        // 끈 공유는 받는 분이 비어 있어야 한다. 그래서 끄는 순간 아무도 읽지 못한다
        function good() {
          let d = request.resource.data;
          return id.matches('^[A-Za-z0-9]{22}$') && d.keys().hasOnly(['v', 'mid', 'on', 'del', 'to', 'ppl', 'td', 'chg', 'at', 'upd', 'named', 'j']) && d.keys().hasAll(['v', 'mid', 'on', 'to', 'ppl', 'td', 'at', 'j'])
            && d.v == 1 && d.on is bool && d.to is list && d.to.size() <= 80 && (d.on || d.to.size() == 0) && d.mid is string && d.mid.size() <= 40 && d.td is map && d.td.size() <= 1000
            && d.ppl is string && d.ppl.size() <= 60000 && d.chg is string && d.chg.size() <= 60000 && d.j is string && d.j.size() <= 850000;
        }
        allow read: if own() || (sent(resource.data) && roll());
        allow create, update: if own() && good();
        allow delete: if own();
        // 돌아온 것: 댓글(c)과 맡은 일 끝냄(d). 자기 이름으로만 더하고, 끝냄은 맡은 분만
        match /r/{rid} {
          function sh() { return get(/databases/$(database)/documents/meetTeam/$(uid)/s/$(id)).data; }
          function can() { return own() || (sent(sh()) && roll()); }
          function by() { let d = request.resource.data; return d.by == request.auth.uid && d.em == mail() && d.at == request.time; }
          function note() { let d = request.resource.data; return d.k == 'c' && rid.matches('^c[a-z0-9]{8,40}$') && d.keys().hasOnly(['k', 'by', 'em', 'at', 'c', 't']) && d.c is string && d.c.size() <= 48 && d.t is string && d.t.size() > 0 && d.t.size() <= 4000 && sh().on == true; }
          function done() { let d = request.resource.data; return d.k == 'd' && d.keys().hasOnly(['k', 'by', 'em', 'at', 'i']) && d.i is string && rid == 'd_' + d.i && sh().td.get(d.i, '') == mail(); }
          allow read: if can();
          allow create: if can() && by() && (note() || done());
          allow delete: if own() || (can() && resource.data.by == request.auth.uid);
        }
      }
    }
    // 교역자 공유의 보낸 분 이름만. 공유가 끝난 뒤에도 받았던 분이 누구에게 물어볼지 알 수 있게(회의 이름 · 내용은 없다)
    match /meetFrom/{id} {
      allow get: if request.auth != null && (resource == null || resource.data.owner == request.auth.uid || (request.auth.token.email_verified == true && request.auth.token.email in resource.data.get('to', [])));
      allow create, update: if request.auth != null && id.matches('^[A-Za-z0-9]{22}$') && request.resource.data.owner == request.auth.uid && (resource == null || resource.data.owner == request.auth.uid)
        && request.resource.data.keys().hasOnly(['v', 'owner', 'nm', 'to', 'at']) && request.resource.data.nm is string && request.resource.data.nm.size() <= 40 && request.resource.data.to is list && request.resource.data.to.size() <= 300;
    }
    // PlaudHub 가 노트앱으로 보낸 초안
    match /notein/{uid}/in/{id} {
      function own() { return request.auth != null && request.auth.uid == uid; }
      function d() { return request.resource.data; }
      allow read, delete: if own();
      allow create, update: if own() && id.matches('^[A-Za-z0-9_]{1,128}$')
        && d().keys().hasOnly(['v', 'j', 'at']) && d().v == 'hb-note.v1'
        && d().j is string && d().j.size() <= 900000 && d().at == request.time;
    }
    // ── 회의록 — 여기까지 ──
```

`tests/rules/meet.rules`(에뮬레이터 시험용 전체 규칙) · 앱 안의 글(`RULES`)과 같은지 `tests/test_meet.js` 가 지킨다.
