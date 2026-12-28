/* 애플 메모 — 맥의 도우미와 앱 사이의 우체통 (노트앱 2단계)
 *
 * 노트(note_*)를 읽거나 쓰지 않는다: 도우미가 놓은 메모를 앱이 가져가 노트로 만들고, 계정에 닿은 뒤에 비운다. 지나간 글은 남기지 않는다.
 * 칸은 모두 보안 규칙에 없어 서버만 연다: noteMac/{sha256(열쇠)} = 누구의 맥인가 · noteApn/{uid} = 폴더 목록과 고른 것 · 그 아래 in(온 메모) · out(보낼 글)
 * 도우미의 열쇠로 되는 것은 넣기와, 보낼 글을 받아 가기뿐이다. 열쇠 자체는 적지 않고 그 해시만 둔다. 메모의 글과 이름은 로그에 남기지 않는다.
 * 앱(app): get pair on take ack send undo off / 도우미(mac): join hi in gone done
 */
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const C = require("./apn-core");
const E = (c) => Object.assign(new Error(c), { code: c }), top = (uid) => getFirestore().doc(`noteApn/${uid}`), mac = (h) => getFirestore().doc(`noteMac/${h}`), at = () => Date.now();
const VER = 1;
async function drop(q) { for (;;) { const s = await q.limit(200).get(); if (s.empty) return; const b = getFirestore().batch(); s.docs.forEach((d) => b.delete(d.ref)); await b.commit(); if (s.size < 200) return; } }

const APP = {
  async get(uid) {
    const s = await top(uid).get(), d = s.exists ? s.data() : {}, [o, i] = await Promise.all([top(uid).collection("out").limit(30).get(), top(uid).collection("in").count().get()]);
    return { ok: 1, on: d.on || [], fs: d.fs || [], mac: d.k ? d.mac || "맥" : "", at: d.at || 0, v: d.v || 0, lv: VER, n: i.data().count, out: o.docs.map((x) => ({ id: x.id, t: x.data().t, f: x.data().f, er: x.data().er || "", ok: x.data().ok ? 1 : 0 })) };
  },
  async pair(uid) { const c = C.code(), x = at() + 20 * 60e3; await mac(C.hash(c)).set({ uid, k: "code", exp: x }); return { code: c, exp: x }; },
  async on(uid, b) { const l = [...new Set((Array.isArray(b.l) ? b.l : []).map((x) => C.str(x, 200)))].slice(0, 400); await top(uid).set({ on: l }, { merge: true }); return { ok: 1 }; },
  // 한 번에 조금씩. 비우는 것은 앱이 계정에 닿은 뒤(ack)
  async take(uid) { const s = await top(uid).collection("in").orderBy("m", "desc").limit(12).get(); const l = []; let z = 0; for (const d of s.docs) { const x = d.data(); z += Buffer.byteLength(x.h || ""); if (l.length && z > 3e6) break; l.push(x); } return { l, more: s.size > l.length || s.size === 12 ? 1 : 0 }; },
  // 가져가는 사이에 더 새 글이 왔으면 지우지 않는다
  async ack(uid, b) { for (const [id, m] of (Array.isArray(b.l) ? b.l : []).slice(0, 60)) { const r = top(uid).collection("in").doc(C.hash(C.str(id, 200))); await getFirestore().runTransaction(async (t) => { const s = await t.get(r); if (s.exists && s.data().m === m) t.delete(r); }); } return { ok: 1 }; },
  // 답이 끊겨 같은 이름표로 다시 와도, 맥이 이미 가져간 것은 그대로 둔다(되돌리면 메모가 둘이 된다)
  async send(uid, b) { const o = C.outN(b); if (!o) throw E("bad"); const n = await top(uid).collection("out").count().get(); if (n.data().count > 60) throw E("busy"); const r = top(uid).collection("out").doc(o.id); await getFirestore().runTransaction(async (t) => { const s = await t.get(r); if (s.exists && (s.data().tk || s.data().ok)) return; t.set(r, { t: o.t, h: o.h, f: o.f, at: at() }); }); return { ok: 1 }; },
  async undo(uid, b) { const r = top(uid).collection("out").doc(C.str(b.id, 40).replace(/[^\w-]/g, "") || "x"); return getFirestore().runTransaction(async (t) => { const s = await t.get(r); if (!s.exists || s.data().tk && !s.data().er && !s.data().ok) return { ok: 0 }; t.delete(r); return { ok: 1 }; }); },
  async off(uid) { const s = await top(uid).get(); if (s.exists && s.data().k) await mac(s.data().k).delete(); await top(uid).set({ k: "", mac: "", fs: [], on: [] }, { merge: true }); await drop(top(uid).collection("in")); await drop(top(uid).collection("out")); return { ok: 1 }; },
};

const MAC = {
  async hi(uid, b) {
    const fs = C.folders(b.fs), r = top(uid), s = await r.get(), d = s.exists ? s.data() : {}; await r.set({ fs, at: at(), v: +b.v || 0 }, { merge: true });
    // 보낼 글은 한 번만 내준다(tk). 도우미가 만들고 나서 done 이 안 오면 앱이 '확인하지 못했어요' 로 보여 주고 HB 가 정한다: 저절로 다시 만들면 메모가 둘이 된다
    const o = await r.collection("out").limit(20).get(), out = []; for (const x of o.docs) { const y = x.data(); if (y.ok) { if (at() - y.ok > 864e5) await x.ref.delete(); continue; } if (y.tk) { if (!y.er && at() - y.tk > 9e5) await x.ref.update({ er: "unsure" }); continue; } await x.ref.update({ tk: at() }); out.push({ id: x.id, t: y.t, h: y.h, f: y.f }); }
    return { on: (d.on || []).filter((i) => fs.some((f) => f.id === i)), out, lv: VER };
  },
  async in(uid, b) { const s = await top(uid).get(), on = (s.data() || {}).on || [], l = (Array.isArray(b.l) ? b.l : []).slice(0, 30).map(C.note).filter((x) => x && on.includes(x.f)); const w = getFirestore().batch(); l.forEach((x) => w.set(top(uid).collection("in").doc(C.hash(x.id)), x)); if (l.length) await w.commit(); return { ok: 1, n: l.length }; },
  async gone(uid, b) { const l = (Array.isArray(b.l) ? b.l : []).slice(0, 200).map((x) => C.str(x, 200)).filter(Boolean), w = getFirestore().batch(); l.forEach((id) => w.set(top(uid).collection("in").doc(C.hash(id)), { id, gone: 1, m: at() })); if (l.length) await w.commit(); return { ok: 1 }; },
  async done(uid, b) { const r = top(uid).collection("out").doc(C.str(b.id, 40).replace(/[^\w-]/g, "") || "x"), s = await r.get(); if (s.exists) await r.update(b.er ? { er: C.str(b.er, 40) } : { ok: at(), er: FieldValue.delete(), h: "" }); return { ok: 1 }; },
};

async function join(b) {
  const h = C.hash(C.str(b.code, 20).toUpperCase().replace(/[^A-Z0-9]/g, "")), k = C.key(), kh = C.hash(k); const uid = await getFirestore().runTransaction(async (t) => { const s = await t.get(mac(h)); if (!s.exists || s.data().k !== "code" || s.data().exp < at()) return ""; const u = s.data().uid, o = await t.get(top(u)); t.delete(mac(h)); if (o.exists && o.data().k) t.delete(mac(o.data().k)); t.set(mac(kh), { uid: u, k: "key", at: at() }); t.set(top(u), { k: kh, mac: C.str(b.mac, 60), at: 0, v: 0 }, { merge: true }); return u; });
  if (!uid) throw E("code"); return { key: k };
}
// 열쇠로 누구의 맥인지 안다
async function whose(k) { if (!/^[\w-]{32}$/.test(String(k || ""))) return ""; const s = await mac(C.hash(k)).get(); return s.exists && s.data().k === "key" ? s.data().uid : ""; }
module.exports = { app: (uid, b) => { const f = Object.prototype.hasOwnProperty.call(APP, b.op) && APP[b.op]; if (!f) throw E("bad"); return f(uid, b); }, mac: (uid, b) => { const f = Object.prototype.hasOwnProperty.call(MAC, b.op) && MAC[b.op]; if (!f) throw E("bad"); return f(uid, b); }, join, whose };
