/* 유튜브 설명란의 챕터 — 순수 계산 (HB 2026-12-28 "챕터는 유튜브에 원래 있는 챕터는 못 가져오면 필요없어")
 *
 * 설명란 글은 공식 YouTube Data API(videos.list)로만 받는다. 화면을 긁어 오지 않는다.
 * 유튜브 도움말의 조건(answer/9884579): 첫 시각 0:00 · 셋 이상 · 차례대로 · 저마다 10초 이상. 하나라도 어긋나면 유튜브도 챕터로 보지 않으므로 빈 목록.
 */
const T = "(?:(\\d{1,2}):)?(\\d{1,2}):(\\d{2})";
const HEAD = new RegExp("^[\\s\\-–—•·*▶►▷#>|\\[(【]*" + T + "(?!\\d)[\\s\\])】]*(?:[~\\-–—]\\s*" + T.replace(/\((?!\?)/g, "(?:") + "[\\s\\])】]*)?[\\s\\-–—:|.·•~]*(.*)$");
const TAIL = new RegExp("^(.*?\\S)[\\s\\-–—:|\\[(【]*" + T + "[\\s\\])】]*$");
const sec = (h, m, s) => (+(h || 0)) * 3600 + +m * 60 + +s;

// 한 줄 → [초, 제목] 또는 null
function line(s) {
  s = String(s || "").replace(/\u200b/g, "").trim(); if (!s || s.length > 300) return null;
  let m = HEAD.exec(s);
  if (m && +m[3] < 60 && (m[1] === undefined || +m[2] < 60)) return [sec(m[1], m[2], m[3]), clean(m[4])];
  m = TAIL.exec(s);
  if (m && +m[4] < 60 && (m[2] === undefined || +m[3] < 60)) return [sec(m[2], m[3], m[4]), clean(m[1])];
  return null;
}
const clean = (t) => String(t || "").replace(/^\s*(?:\d{1,2}[.)]\s+)/, "").replace(/\s+/g, " ").trim().slice(0, 120);

function chapters(desc, dur) {
  const all = String(desc || "").split(/\r?\n/).map(line).filter(Boolean);
  const a = all.findIndex((x) => x[0] === 0); if (a < 0) return [];
  const out = [all[a]];
  for (const x of all.slice(a + 1)) { if (x[0] <= out[out.length - 1][0]) break; out.push(x); }
  if (out.length < 3) return [];
  for (let i = 1; i < out.length; i++) if (out[i][0] - out[i - 1][0] < 10) return [];
  if (dur > 0 && dur - out[out.length - 1][0] < 10) return [];
  return out.slice(0, 200).map((x, i) => [x[0], x[1] || `챕터 ${i + 1}`]);
}

// PT1H2M3S → 초
function isoSec(s) { const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(String(s || "")); return m ? (+(m[1] || 0)) * 86400 + sec(m[2], m[3] || 0, m[4] || 0) : 0; }

// videos.list 의 답 → 앱에 줄 것. 설명란 글 자체는 주지 않는다
function out(j) {
  const it = ((j && j.items) || [])[0]; if (!it || !it.snippet) return null;
  const d = isoSec((it.contentDetails || {}).duration);
  return { n: String(it.snippet.title || "").slice(0, 200), by: String(it.snippet.channelTitle || "").slice(0, 100), d, cp: chapters(it.snippet.description, d) };
}
module.exports = { chapters, isoSec, out, line };
