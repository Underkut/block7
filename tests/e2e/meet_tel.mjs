// 전달할 일(사람에게) = 수화기, '내 앱으로 보내기' = 종이비행기. 두 뜻에 같은 그림이 다시 섞이지 않는지 본다 (HB 2027-01-01)
// RT=<jsdom 이 있는 폴더> node tests/e2e/meet_tel.mjs   지어낸 회의만, 저장 · 계정에 닿지 않는다
import {open, T, done} from './meet_monday/dom.mjs';
const TEL = 'M5 4h4l2 5', PLANE = 'M20.5 3.5L10 14';
for (const [w, touch] of [[390, true], [744, true], [1440, false]]) {
  const t = open({w, touch}), {$, $$, S, M, tick} = t, h = e => e ? e.innerHTML : '';
  const c = t.m().cards.find(c => c.t === 'item'); c.text = '전할 것 모음\n@김보기 포스터 부탁\n\u27a4 @김보기 의자 부탁\n\u2714 @김보기 물 부탁\n\u2610 풍선 사기'; c.tm = 'd'.repeat(c.text.length); c.note = ''; c.nm = '';
  S.tdk = 'to'; M.render(); tick(); t.click('#card-' + c.id + ' .unf'); tick();   // 접힌 카드를 펼친 뒤에 본다
  const L = [...$$('.tdp')].filter(e => e.closest('#card-' + c.id)), st = k => L.filter(e => e.dataset.st === k);
  T(w + ' 글 줄: 아직 · 전달함은 수화기', st('no').length && st('sent').length && [...st('no'), ...st('sent')].every(e => h(e).includes(TEL)), L.map(e => e.dataset.st).join());
  T(w + ' 글 줄: 끝남은 체크', st('fin').length && st('fin').every(e => !h(e).includes(TEL) && !h(e).includes(PLANE)));
  const at = $$('[data-op="at"]'); T(w + ' 도구 줄', at.length && at.every(e => h(e).includes(TEL)), at.length);
  T(w + ' 전달할 일에 비행기가 남지 않음', !$$('.tdp,[data-op="at"],.gf.mk').some(e => h(e).includes(PLANE)));
  const b = st('no')[0]; if (b) { t.click(b); tick(); const g = $$('#card-' + c.id + ' .tdp[data-st="sent"]'); T(w + ' 누르면 전달함, 그림은 그대로 수화기', g.length === 2 && g.every(e => h(e).includes(TEL)), g.length); T(w + ' 적힌 글자는 그대로 \u27a4', c.text.includes('\u27a4 @김보기 포스터 부탁'), c.text); }
  S.listTab = 'todo'; if (w === 390) S.screen = 'list'; M.render(); tick(); const G = $$('.tdr .tdp'); T(w + ' 모아 보기', G.length > 1 && G.every(e => h(e).includes(TEL)), G.length);
  t.ACT.toSend(); tick();
  S.screen = 'detail'; M.render(); tick(); const Z = $$('.sendb,[data-act="toSend"]'); T(w + ' 내 앱으로 보내기는 종이비행기', Z.length && Z.every(e => h(e).includes(PLANE)), Z.length);
  T(w + ' 오류 없음', !t.errs.length, t.errs[0]);
}
done();
