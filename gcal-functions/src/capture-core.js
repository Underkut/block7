/* 카톡 캡처 → 심방 기록 (1212-K, HB 2026-12-12 '2단계로 진행') — 판단만 모은 곳(서버 capture.js 가 부르고 tests/test_capture.js 가 시험)
 *
 * 흐름: 심방 노트 앱이 캡처 사진(줄여서)을 보냄 → 서버가 OpenAI 에 보내 hb-care.v1 묶음 하나를 받음 → 앱이 기존 '붙여넣어 채우기' 미리보기에 넣음
 *       → HB 가 보고 고치고 저장. 자동 저장 없음.
 * ⛔ 사진 · 대화 · 이름을 어디에도 저장하지 않는다(서버 로그 · 계정 · 시트 ✗). 남기는 것은 하루 횟수 숫자뿐(carecap/{uid}).
 * ⛔ 모델 이름 · 단가를 코드 기본값으로 박지 않는다(HB 가 배포 때 CAPTURE_MODEL 로 정함).
 */
const MAX = { images: 6, bytes: 2_500_000, day: 40, attrs: 60, attrLen: 40 };

// 사진 묶음 검사 — 앱이 JPEG 로 줄여 data URL 로 보낸다
function checkImages(list) {
  if (!Array.isArray(list) || !list.length) return "사진이 없습니다";
  if (list.length > MAX.images) return "한 번에 " + MAX.images + "장까지 올립니다";
  for (const u of list) {
    if (typeof u !== "string" || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u)) return "사진 꼴이 맞지 않습니다";
    if (u.length > MAX.bytes) return "사진이 너무 큽니다";
  }
  return "";
}

// 앱이 보낸 '시트 속성 값'(방식 · 구분 · 태그 · 할 일 종류) — 이름이 아니라 분류 글만. 길이 · 개수를 자른다
function cleanAttrs(a) {
  const out = {};
  ["methods", "roles", "tags", "acts"].forEach((k) => {
    const v = a && Array.isArray(a[k]) ? a[k] : [];
    out[k] = [...new Set(v.filter((x) => typeof x === "string").map((x) => x.replace(/\s+/g, " ").trim()).filter((x) => x && x.length <= MAX.attrLen))].slice(0, MAX.attrs);
  });
  return out;
}

const RULES = [
  "너는 목회자의 심방 기록 정리 보조자다. 사용자가 보내는 것은 카카오톡(또는 문자) 대화를 캡처한 사진이다. 판단과 승인은 목회자가 한다.",
  "사진을 위에서 아래로, 사진 차례대로 읽어 대화 하나를 hb-care.v1 묶음 JSON 하나로 정리한다. 설명 글 없이 JSON 만 답한다.",
  "",
  "# 카톡 캡처 규칙",
  "- 상대 = 대화방 이름(화면 맨 위) 또는 상대방 말풍선에 붙은 이름. 목회자(나)는 보통 오른쪽 말풍선. records 는 상대 성도마다 하나. 단톡방이면 목회자와 직접 주고받은 사람만 기록 대상, 나머지는 mentioned_people.",
  "- 이름에 성이 보이면 성까지 적고, 안 보이면 보이는 그대로 적고 person_confirmed 를 false 로 한다. 이름을 지어내지 않는다.",
  "- event.kind 는 \"message\". event.date = 대화가 오간 날(캡처 속 날짜 구분선 · 시각). 여러 날이면 가장 최근 날. 날짜를 알 수 없으면 오늘 날짜를 넣지 말고 import_notes 에 '날짜 확인 필요' 라고 쓰고 date 는 사용자 메시지에 준 오늘 날짜로 한다.",
  "- records[].contact_method 는 반드시 \"카톡, 문자\".",
  "- summary_line = 이 대화의 핵심 한 줄. brief_note = 오간 이야기 요약(사실 위주, 성도의 말과 감정). detailed_note_markdown 은 길고 중요한 대화일 때만, 짧으면 \"\" — 안에서 사실 / 목양적 관찰(AI 해석)을 나눈다. 대화 원문을 그대로 옮겨 적지 않는다.",
  "- 약속 · 부탁 · 해야 할 일은 actions 로. 대화에서 분명히 합의된 것은 authority \"실제 약속\", 네가 제안하는 것은 \"AI 제안\". 기한 · 담당은 대화에 나온 것만.",
  "- 앞으로 물어볼 만한 것은 next_questions 에(1~3개). 근거 없는 심리 · 영적 판단을 하지 않는다. 사실 / 전언 / AI 해석을 나눈다.",
  "- 글자가 흐리거나 잘려 읽을 수 없는 부분은 지어내지 말고 import_notes 에 '읽기 어려운 부분 있음' 이라고 적는다. 대화가 아닌 사진이면 records 를 비우지 말고 import_notes 에 이유를 쓰고 records 하나에 person_name \"확인 필요\" 로 둔다.",
  "- source 칸은 쓰지 않는다(앱이 채운다). unknown_speakers 는 [] 로 둔다.",
  "",
  "# 답하는 꼴 — JSON 하나, 이 칸 이름 · 값 그대로",
  "{\"schema_version\":\"hb-care.v1\",",
  " \"event\":{\"kind\":\"message\",\"date\":\"YYYY-MM-DD\",\"title\":글,\"group_summary\":\"\",\"details_markdown\":\"\",\"location\":null},",
  " \"records\":[{\"person_name\":이름,\"person_confirmed\":true|false,\"speaker_label\":null,\"category\":null,\"contact_method\":\"카톡, 문자\",\"depth\":\"얕음|중간|깊음\",",
  "   \"summary_line\":글,\"brief_note\":글,\"detailed_note_markdown\":글,\"priority\":\"긴급|이번주|장기관찰|일반\",",
  "   \"long_term_watch\":글,\"information_basis\":\"직접|전언|혼합|미확인\",\"tags\":[],\"next_questions\":[글],",
  "   \"actions\":[{\"text\":글,\"authority\":\"실제 약속|목회자 확정|AI 제안\",\"owner\":null 또는 글,\"due_date\":null 또는 \"YYYY-MM-DD\",\"priority\":\"긴급|이번주|일반\",\"kind\":할 일 종류,\"target_person\":null 또는 글}],",
  "   \"story_about\":[]}],",
  " \"unknown_speakers\":[],\"mentioned_people\":[사람 이름만 글],\"import_notes\":\"\"}",
].join("\n");

function systemPrompt(attrs) {
  const a = cleanAttrs(attrs), L = [RULES, ""];
  L.push("# 시트에 있는 값 (이 안에서만 고르고, 맞는 것이 없으면 생략한다)");
  if (a.roles.length) L.push("- 구분(category): " + a.roles.join(" · ") + " — 대화에 근거가 있을 때만. 없으면 null.");
  if (a.tags.length) L.push("- 태그(tags): " + a.tags.join(" · ") + " — 근거가 있는 것만. 없으면 [].");
  if (a.acts.length) L.push("- 할 일 종류(actions[].kind): " + a.acts.join(" · ") + " — 모르면 \"기타\".");
  else L.push("- 할 일 종류(actions[].kind)는 모르면 \"기타\".");
  return L.join("\n");
}

function userText(today) { return "오늘 날짜는 " + today + " 이다. 아래 사진은 카톡 대화 캡처다. 규칙대로 hb-care.v1 JSON 하나로만 답해라."; }

// OpenAI 채팅 응답에서 글 꺼내기 — 거절 · 빈 답 · 잘린 답은 오류 글로
function outText(j) {
  const c = j && j.choices && j.choices[0];
  if (!c || !c.message) return { err: "AI 가 답을 주지 않았습니다" };
  if (c.message.refusal) return { err: "AI 가 이 사진을 읽지 않았습니다" };
  if (c.finish_reason === "length") return { err: "답이 너무 길어 잘렸습니다\n사진을 나눠 올려 주세요" };
  const t = String(c.message.content || "").trim();
  return t ? { text: t } : { err: "AI 가 빈 답을 주었습니다" };
}

// 하루 횟수 — carecap/{uid} = { d: 'YYYY-MM-DD', n }
function dayPlan(doc, today) {
  const n = doc && doc.d === today ? Number(doc.n) || 0 : 0;
  return n >= MAX.day ? { ok: false, n } : { ok: true, n: n + 1, doc: { d: today, n: n + 1 } };
}

module.exports = { MAX, checkImages, cleanAttrs, systemPrompt, userText, outText, dayPlan };
