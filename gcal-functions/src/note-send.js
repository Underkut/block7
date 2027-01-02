/* PlaudHub 초안 → 노트앱 받는함. 받는 계정은 Firebase 로그인 토큰으로만 정한다. */
const { onRequest } = require("firebase-functions/v2/https");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

async function uidOf(req) {
  const h = req.headers.authorization || "";
  if (!h.startsWith("Bearer ")) return null;
  try { const t = await getAuth().verifyIdToken(h.slice(7)); return { uid: t.uid, email: t.email_verified ? t.email : null }; } catch (_) { return null; }
}

function validDraft(j) {
  if (typeof j !== "string" || Buffer.byteLength(j, "utf8") > 900000) return false;
  try {
    const draft = JSON.parse(j);
    return !!draft && typeof draft.md === "string" && !!draft.md.trim() &&
      (draft.title === undefined || typeof draft.title === "string");
  } catch (_) { return false; }
}

exports.noteSend = onRequest({ region: "asia-northeast3", cors: true }, async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST" });
  const who = await uidOf(req);
  if (!who) return res.status(401).json({ error: "로그인이 필요합니다" });
  try {
    const uid = who.uid, db = getFirestore();
    if (!(await db.doc(`plaud/${uid}`).get()).exists) {
      return res.status(403).json({ error: "PlaudHub를 쓰는 계정만 보낼 수 있습니다" });
    }
    const { id, j } = req.body || {};
    if (typeof id !== "string" || !id || id.length > 128 || /[^A-Za-z0-9_]/.test(id) ||
        /^__.*__$/.test(id) || !validDraft(j)) {
      return res.status(400).json({ error: "보낼 초안의 형식이나 길이를 확인해 주세요" });
    }
    const uids = new Set([uid]);
    if (who.email) { try { (await getAuth().getUsers([{ email: who.email }])).users.forEach(u => uids.add(u.uid)); } catch (_) {} }
    await Promise.all([...uids].map(u => db.doc(`notein/${u}/in/${id}`).set({ v: "hb-note.v1", j, at: FieldValue.serverTimestamp() })));
    return res.json({ ok: true, boxes: uids.size });
  } catch (_) {
    console.warn("noteSend request failed");
    return res.status(500).json({ error: "노트앱 받는함에 저장하지 못했습니다" });
  }
});

// 노트앱이 적어 둔 폴더·노트북 이름 목록을 PlaudHub 에 건넨다 (같은 이메일 계정들에서 찾음)
exports.noteTree = onRequest({ region: "asia-northeast3", cors: true }, async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST" });
  const who = await uidOf(req);
  if (!who) return res.status(401).json({ error: "로그인이 필요합니다" });
  try {
    const db = getFirestore(), uids = new Set([who.uid]);
    if (who.email) { try { (await getAuth().getUsers([{ email: who.email }])).users.forEach(u => uids.add(u.uid)); } catch (_) {} }
    for (const u of uids) {
      const d = await db.doc(`notein/${u}/in/__tree`).get();
      if (d.exists) { try { const j = JSON.parse(d.data().j || "{}"); if (Array.isArray(j.tree) && j.tree.length) return res.json({ tree: j.tree }); } catch (_) {} }
    }
    return res.json({ tree: [] });
  } catch (_) { return res.status(500).json({ error: "목록을 읽지 못했습니다" }); }
});
