/* 지어낸 회의. 사람 · 행사 · 글 모두 실제와 무관하다 */
window.__MEET_TEST = {today:'2027-01-01', me:'p1', on:{share:true, send:true},
  staff:[{id:'p1', email:'me@example.com', name:'나하늘', title:'목사'}, {id:'p2', email:'a@example.com', name:'이서준', title:'전도사'}, {id:'p3', email:'b@example.com', name:'박보람', title:'간사'}, {id:'p4', email:'c@example.com', name:'정다온', title:'간사'}, {id:'p5', email:'d@example.com', name:'최시우', title:'전도사'}],
  seed({C, IT, SH, N, S}) {
    const M = (id, title, date, phase, cards) => ({id, title, date, time:'10:00', place:'', phase, src:'직접 작성', att:[], sh:SH(), rec:{}, cards});
    const it = (id, f, g, st, t, o) => Object.assign(IT(f, g, st, t, Object.assign({src:'prep'}, o || {})), {id});
    S.meetings.push(
      M('m1', '새해 첫 기획 회의', '2027-01-05', 'before', [
        it('k1', '주일 준비', 'prep', null, '1월 첫 주일 순서\n• 새해 첫 예배, 순서지 초안 확인\n• 영상은 누가 마지막으로 보는지'),
        it('k2', '주일 준비', 'need', 'need', '안내 문구\n{n:짧은 것과 긴 것 중 하나로 정하기}'),
        it('k3', '봄 나들이', 'prep', null, '장소 고르기\n• 두 곳 견적 비교'),
        it('k4', '봄 나들이', 'todo', 'decided', '날짜\n{d:5월 첫째 토요일로 정함}'),
        it('k5', '공간', 'prep', null, '2층 모임방 의자')]),
      M('m2', '연말 마무리 회의', '2026-12-29', 'after', [
        it('k6', '주일 준비', 'todo', 'decided', '연말 모임 순서\n{d:저녁 7시 시작}'), it('k7', '공간', 'later', null, '창고 정리\n봄에 다시 보기')]),
      M('m3', '12월 셋째 주 회의', '2026-12-15', 'after', [it('k8', '봄 나들이', 'prep', null, '후보지 모으기')]),
      M('m4', '가을 행사 돌아보기', '2026-11-24', 'after', [it('k9', '주일 준비', 'todo', 'decided', '좋았던 것 적어 두기')]));
    S.mid = 'm1'; S.screen = 'detail';
  }};
