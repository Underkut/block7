/* 심방 녹음(plaudhub) 단계 알림 — 판단 (1206-2, HB 2026-12-06). 서버 plaudpush.js 가 쓴다 · tests/test_plaudpush.js
 *
 * 도우미(Mac) · 계기판이 단계를 바꾼 그 자리에서 { k, t, f, id } 하나를 보낸다 — 갈래 열쇠 · 갈래 글 · 녹음 제목 앞 글자 셋 · 녹음 번호.
 * 앞 글자 셋을 만드는 판단은 계기판 plaudhub-core 의 pushFrag 한 곳이다 — 서버는 녹음 칸을 읽지 않고 길이 · 꼴만 본다.
 * ⚠️ 갈래 열쇠는 plaudhub-core 의 PUSH_KINDS 와 같게(test_plaudpush ③). 전사 글 · 초안 · 전체 제목을 싣지 않는다.
 */
// (1212) new = 새 녹음 · wait = 전사 대기 를 더함 — 계기판 PUSH_KINDS 와 같은 차례
const KINDS = ["new", "wait", "get", "stt", "done", "fail", "drun", "drok", "drfail", "sent"];
const APP_URL = "https://block7.my/plaudhub/";
const ID_RE = /^[A-Za-z0-9_]{8,64}$/;
const T_MAX = 40, F_MAX = 12;
const clip = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);

// 도우미 · 계기판이 보낸 한 건 — 모르는 갈래 · 이상한 번호면 null(보내지 않음)
function evOf(b) {
  const x = b || {};
  if (!KINDS.includes(x.k) || !ID_RE.test(String(x.id || ""))) return null;
  const t = clip(x.t, T_MAX); if (!t) return null;
  return { k: x.k, t, f: clip(x.f, F_MAX), id: String(x.id) };
}
// 끈 갈래 — 아는 열쇠만
function offOf(o) { const r = {}; for (const k of KINDS) if (o && o[k] === true) r[k] = true; return r; }
// 끈 갈래가 아니면 보냄
function wants(d, ev) { return !!ev && !offOf(d && d.off)[ev.k]; }
// FCM 한 통 — 데이터만 싣고 기기의 워커(plaudhub/sw.js)가 직접 띄운다(같은 갈래를 'n건' 으로 모으려고).
// Urgency high · TTL 하루 — 아이폰은 받은 푸시마다 알림을 꼭 띄워야 해서 워커가 늘 띄운다
function fcmOf(toks, ev) {
  return {
    tokens: toks,
    data: { type: "plaud", k: ev.k, t: ev.t, f: ev.f || "", id: ev.id || "", url: APP_URL },
    webpush: { headers: { Urgency: "high", TTL: "86400" } },
  };
}
const TEST_EV = { k: "test", t: "심방 녹음 시험 알림이에요", f: "", id: "" };

module.exports = { KINDS, APP_URL, ID_RE, T_MAX, F_MAX, evOf, offOf, wants, fcmOf, TEST_EV };
