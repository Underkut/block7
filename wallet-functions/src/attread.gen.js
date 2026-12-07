/* ⚠️ 만들어진 파일 — 손으로 고치지 말 것. tools/make-rotapush-core.sh 가 gcal-functions/src/attread.js 를 그대로 옮긴다(출석부 알림 1204 ⑤ — rotaAtt 와 같은 읽기). */
/* 부산 출석 시트 읽기 — 한 벌 (1207-3 · 1204 ⑤)
 * rotaAtt(attsheet.js)와 출석부 알림(wallet-functions/src/rotapush.js 의 rotaAttAlarm)이 **같은 코드**로 시트를 연다.
 * 알림 서버는 tools/make-rotapush-core.sh 가 만든 사본(wallet-functions/src/attread.gen.js)을 쓴다 — 손으로 그 사본을 고치지 말 것.
 *   access(owner)        HB 구글 열쇠(gcalTokens/{owner}) → 한 시간짜리 열쇠
 *   g(tok, url, body?)   시트 API 부르기(오류는 code 를 단 Error — nogoogle · nofile · busy · sheets)
 *   sheet(owner, tok)    계정 rota/{owner}/gs/src 의 att 파일 첫 탭 { id, sheetId, cols, rows, hi }
 *   window(owner, from, to)  그 날짜 창의 줄 [{ d, k, n, ts, t }] (core.statePick 그대로)
 * 이 파일은 파이어베이스 도구를 직접 부르지 않는다 — db · core(attsheet-core) · 비밀 읽기를 넘겨받는다(두 묶음이 같은 코드를 쓰게).
 */
module.exports = function attRead({ db, core, cid, csec }) {
  const SH = "https://sheets.googleapis.com/v4/spreadsheets/";
  const err = (code, msg) => Object.assign(new Error(msg || code), { code });
  async function access(owner) {
    const s = await db().doc(`gcalTokens/${owner}`).get();
    if (!s.exists) throw err("nogoogle");
    const r = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ refresh_token: s.data().rt, client_id: String(cid() || "").trim(), client_secret: String(csec() || "").trim(), grant_type: "refresh_token" }).toString(),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token) { console.error("rotaAtt token", r.status, j.error || ""); throw err("nogoogle"); }
    return j.access_token;
  }
  async function g(tok, url, body) {
    const r = await fetch(url, { method: body ? "POST" : "GET", headers: Object.assign({ Authorization: "Bearer " + tok }, body ? { "Content-Type": "application/json" } : {}), body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error("rotaAtt sheets", r.status, (j.error && j.error.status) || "");
      throw err(r.status === 429 ? "busy" : r.status === 403 || r.status === 404 ? "nofile" : "sheets");
    }
    return j;
  }
  // 고른 시트 → 첫 탭 { id, sheetId, title, cols } + 값(날짜는 숫자로)
  async function sheet(owner, tok) {
    const s = await db().doc(`rota/${owner}/gs/src`).get();
    const f = s.exists && s.data().att;
    if (!f || typeof f.id !== "string" || !/^[\w-]{10,120}$/.test(f.id)) throw err("nosheet");
    const m = await g(tok, SH + f.id + "?fields=sheets.properties(sheetId,title,index,gridProperties.columnCount)");
    const p = (m.sheets || []).map((x) => x.properties).sort((a, b) => a.index - b.index)[0];
    if (!p) throw err("nosheet");
    const v = await g(tok, SH + f.id + "/values/" + encodeURIComponent("'" + p.title.replace(/'/g, "''") + "'") + "?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=SERIAL_NUMBER");
    const rows = v.values || [], hi = core.headInfo(rows[0]);
    if (!hi.ok) throw err("shape");
    return { id: f.id, sheetId: p.sheetId, cols: (p.gridProperties && p.gridProperties.columnCount) || 26, rows, hi };
  }
  async function window(owner, from, to) { const tok = await access(owner), s = await sheet(owner, tok); return core.statePick(s.rows, s.hi, from, to); }
  return { SH, err, access, g, sheet, window };
};
