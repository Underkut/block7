/* 카톡 캡처 서버 — 심방 노트(1212-K)와 PlaudHub(1229-K). 판단은 capture-core.js.
 *
 *   POST /  { images: [data URL…], attrs?: {methods, roles, tags, acts}, today }  로그인 토큰 필요
 *   careCapture → { text } hb-care.v1 · kakaoCapture → { draft } 제목, 요약, 결정, 할 일, 대화 목록.
 *
 * 열쇠: Secret Manager OPENAI_API_KEY (값을 코드 · 저장소 · 로그 · 화면에 두지 말 것). 모델: 배포 때 정하는 CAPTURE_MODEL.
 * 로그인 필수. careCapture는 심방 노트 계정만 쓴다. 함수별 하루 상한은 40번이다.
 * 사진 · 대화 · 이름은 저장하거나 기록하지 않는다. 하루 횟수만 carecap/{uid} 또는 kakaocap/{uid}.
 */
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret, defineString } = require("firebase-functions/params");
const { getFirestore } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");
const C = require("./capture-core");

const REGION = "asia-northeast3";
const KEY = defineSecret("OPENAI_API_KEY");
const MODEL = defineString("CAPTURE_MODEL");   // 기본값 없음 — 배포 때 묻는다(HB 가 고름)
const db = () => getFirestore();
const kstToday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

async function who(req) {
  const h = req.headers.authorization || "";
  if (!h.startsWith("Bearer ")) return null;
  try { return await getAuth().verifyIdToken(h.slice(7)); } catch (e) { return null; }
}

function capture(name, quota, system, user, output, allowed) {
  return onRequest({ region: REGION, cors: true, secrets: [KEY], timeoutSeconds: 180, memory: "512MiB" }, async (req, res) => {
    if (req.method !== "POST") { res.status(405).json({ error: "POST" }); return; }
    const t = await who(req);
    if (!t) { res.status(401).json({ error: "로그인이 필요합니다" }); return; }
    try {
      if (allowed && !await allowed(t)) { res.status(403).json({ error: "심방 노트를 쓰는 계정만 올릴 수 있습니다" }); return; }
      const b = req.body || {}, bad = C.checkImages(b.images);
      if (bad) { res.status(400).json({ error: bad }); return; }
      const model = String(MODEL.value() || "").trim();
      if (!model) { res.status(503).json({ error: "AI 모델을 아직 정하지 않았습니다\nHB 가 서버를 다시 올릴 때 정합니다" }); return; }
      const today = kstToday(), ref = db().doc(`${quota}/${t.uid}`);
      const plan = await db().runTransaction(async (tx) => {
        const s = await tx.get(ref), p = C.dayPlan(s.exists ? s.data() : null, today);
        if (p.ok) tx.set(ref, p.doc);
        return p;
      });
      if (!plan.ok) { res.status(429).json({ error: "오늘은 " + C.MAX.day + "번까지 올릴 수 있습니다" }); return; }
      const body = {
        model, response_format: { type: "json_object" }, max_completion_tokens: 8000,
        messages: [
          { role: "system", content: system(b.attrs) },
          { role: "user", content: [{ type: "text", text: user(today) }].concat(b.images.map((u) => ({ type: "image_url", image_url: { url: u, detail: "high" } }))) },
        ],
      };
      const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { Authorization: "Bearer " + KEY.value(), "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        // 로그에는 상태 숫자만 — 글 · 이름 없이
        console.warn(name + " openai", r.status);
        res.status(502).json({ error: r.status === 401 ? "AI 열쇠가 맞지 않습니다\nHB 가 열쇠를 다시 넣어야 합니다" : r.status === 404 || r.status === 400 ? "AI 모델 설정이 맞지 않습니다\nHB 가 모델 이름을 확인해야 합니다" : r.status === 429 ? "AI 가 잠시 바쁩니다\n조금 뒤 다시 눌러 주세요" : "AI 에 물어보지 못했습니다" });
        return;
      }
      const o = output(j);
      if (o.err) { res.status(502).json({ error: o.err }); return; }
      res.json(o);
    } catch (e) {
      console.warn(name + " request failed");
      res.status(500).json({ error: "캡처를 읽지 못했습니다" });
    }
  });
}

exports.careCapture = capture("careCapture", "carecap", C.systemPrompt, C.userText, C.outText,
  async t => (await db().doc(`users/${t.uid}/data/care`).get()).exists);
exports.kakaoCapture = capture("kakaoCapture", "kakaocap", C.kakaoPrompt, C.kakaoUserText, C.kakaoOutput,
  async t => (await db().doc(`plaud/${t.uid}`).get()).exists);
