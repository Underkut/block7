/* 애플 메모 — 순수 계산 (노트앱 2단계). 부르고 적는 일은 apn.js */
const crypto = require("crypto");
const hash = (s) => crypto.createHash("sha256").update(String(s)).digest("hex"), key = () => crypto.randomBytes(24).toString("base64url");
// 맥의 터미널에 붙여 넣는 짧은 번호: 헷갈리는 글자(0 O 1 I L)를 뺐다
const CH = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", code = () => Array.from(crypto.randomBytes(10), (b) => CH[b % CH.length]).join("");
const str = (s, n) => String(s === undefined || s === null ? "" : s).slice(0, n), num = (n) => (Number.isFinite(+n) ? +n : 0);
const folders = (l) => (Array.isArray(l) ? l : []).slice(0, 400).filter((f) => f && f.id).map((f) => ({ id: str(f.id, 200), n: str(f.n, 120), up: str(f.up, 200), c: Math.max(0, num(f.c)) }));
// 한 메모. 그림은 도우미가 떼고 수만 센다. 너무 긴 글은 뒤를 자른다(한 칸은 1MB 까지)
const HMAX = 600000, note = (x) => { if (!x || !x.id || !(num(x.m) > 0)) return null; let h = str(x.h, 4e6), cut = 0; while (Buffer.byteLength(h) > HMAX) { h = h.slice(0, Math.floor(h.length * 0.8)); cut = 1; } return { id: str(x.id, 200), f: str(x.f, 200), t: str(x.t, 300), h, c: num(x.c), m: num(x.m), im: Math.max(0, num(x.im)), ...(cut ? { cut: 1 } : {}) }; };
const outN = (b) => { const t = str(b.t, 300).trim(), h = str(b.h, 400000), f = str(b.f, 200), id = str(b.rid, 40); return h && f && /^[\w-]{8,40}$/.test(id) && !/<(script|iframe|object|embed|img)\b|\son\w+\s*=|javascript:/i.test(h) ? { id, t, h, f } : null; };
module.exports = { hash, key, code, folders, note, outN, str, HMAX };
