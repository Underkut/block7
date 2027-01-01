// 회의록 앱에 지어낸 회의와 흉내 낸 계정을 끼워 연다. 배치 어림(jsdom)은 meet_monday/dom.mjs 것을 함께 쓴다
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url'; import {open as op, T, done} from '../meet_monday/dom.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url)), ROOT = process.env.B7 || path.join(dir, '../../..'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8');
export const APP = () => fs.readFileSync(path.join(ROOT, 'meet/index.html'), 'utf8');
export function page(seed = true, more = '') { let s = APP(); const a = '// 시험용 내부 접근'; if (s.split(a).length !== 2) throw new Error('끼울 자리가 없음'); s = s.replace(a, () => rd('data.js') + '\n' + rd('inpage.js') + more + '\n' + a); if (!seed) return s; const i = s.indexOf('<script id="note-core">'); return s.slice(0, i) + '<script>' + rd('seed.js') + '</script>' + s.slice(i); }
let H = ''; export const open = (o = {}) => { const t = op({...o, html:o.html || (H || (H = page()))}); if (!o.html && t.ACT.dmReset) t.ACT.dmReset(); return t; }; export {T, done};
