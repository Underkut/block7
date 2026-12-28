/* 링크의 대표 그림과 제목 — 순수 계산. 어느 주소를 열어도 되는지, 페이지에서 무엇을 읽을지 */
const net = require("net");

// 로그인해야 보이는 곳은 묻지 않는다(그림도 없고, 사적인 주소가 밖으로 나갈 까닭도 없다)
const PRIVATE = /(^|\.)(drive|docs|mail|calendar|accounts|sites|keep)\.google\.com$|(^|\.)(monday|notion|slack|dropbox|icloud|sharepoint|evernote)\.(com|so)$|(^|\.)(sweeter|block7)\.my$/i;

// 안쪽 망의 주소인가
function inner(ip) {
  const v = net.isIP(ip); if (!v) return true;
  if (v === 6) { const x = ip.toLowerCase(), m = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(x); if (m) return inner(m[1]); return !/^[23]/.test(x) || /^2001:(0:|db8|10|20)|^2002:/.test(x); }
  const [a, b, c] = ip.split(".").map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && (b === 168 || (b === 0 && c < 3) || (b === 88 && c === 99))) || (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) || (a === 203 && b === 0 && c === 113);
}
// 열어도 되는 주소인가 → URL 또는 null
function ok(u) {
  let x; try { x = new URL(String(u || "")); } catch (e) { return null; }
  if (!/^https?:$/.test(x.protocol) || x.username || x.password || String(u).length > 2000) return null;
  if (x.port && !/^(80|443)$/.test(x.port)) return null;
  const h = x.hostname.toLowerCase().replace(/\.$/, "");
  if (net.isIP(h.replace(/^\[|\]$/g, "")) || !h.includes(".") || /\.(local|internal|localhost|lan|home|corp|test|example|invalid)$/.test(h) || PRIVATE.test(h)) return null;
  x.hash = ""; return x;
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " " };
const dec = (s) => String(s || "").replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => { if (e[0] !== "#") return ENT[e.toLowerCase()] || m; const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 31 && n < 0x110000 ? String.fromCodePoint(n) : ""; }).replace(/\s+/g, " ").trim();

function read(html, base) {
  html = String(html || "").replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1\s*>/gi, "");
  const meta = {};
  for (const m of html.matchAll(/<(meta|link)\b([^>]*)>/gi)) {
    const at = {}; for (const a of m[2].matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) at[a[1].toLowerCase()] = a[2] !== undefined ? a[2] : a[3] !== undefined ? a[3] : a[4];
    const k = m[1].toLowerCase() === "meta" ? String(at.property || at.name || at.itemprop || "").toLowerCase() : at.rel && /\bimage_src\b/i.test(at.rel) ? "image_src" : "", v = m[1].toLowerCase() === "meta" ? at.content : at.href;
    if (k && v && !(k in meta)) meta[k] = dec(v);
  }
  const ti = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  let p = meta["og:image:secure_url"] || meta["og:image:url"] || meta["og:image"] || meta["twitter:image"] || meta["twitter:image:src"] || meta.image_src || meta.image || "";
  try { const x = ok(new URL(p, base).href); p = p && x ? x.href : ""; } catch (e) { p = ""; }
  return { n: (meta["og:title"] || meta["twitter:title"] || dec(ti && ti[1])).slice(0, 200), s: (meta["og:site_name"] || "").slice(0, 60), p };
}
// 글자 모양: 머리나 <meta charset> 이 말하는 대로 (euc-kr 로 된 한국 사이트가 있다)
function charset(type, head) { const m = /charset=["']?([\w-]+)/i.exec(String(type || "")) || /<meta[^>]+charset=["']?([\w-]+)/i.exec(String(head || "")); const c = (m ? m[1] : "utf-8").toLowerCase(); return /^(euc-kr|ks_c_5601|ksc5601|cp949|ms949)/.test(c) ? "euc-kr" : c; }
module.exports = { ok, inner, read, charset, dec };
