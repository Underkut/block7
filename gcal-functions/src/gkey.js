/* 구글 열쇠 두 비밀 — gcal(index.js)과 부산 출석 쓰기(attsheet.js)가 함께 쓴다(같은 비밀을 두 번 정의하지 않게) */
const { defineSecret } = require("firebase-functions/params");
const CLIENT_ID = defineSecret("GCAL_CLIENT_ID");
const CLIENT_SECRET = defineSecret("GCAL_CLIENT_SECRET");
module.exports = { CLIENT_ID, CLIENT_SECRET };
