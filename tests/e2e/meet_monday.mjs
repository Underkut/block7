// 회의록 앱의 가벼운 먼데이: HB 가 말한 일(찾기 · 보기 · 쓰기 · 안건으로 옮기기 · 여러 창) · 손짓 · 드문 일(끊김, 겹친 고침, 같은 이름)
// RT=<jsdom 이 있는 폴더> node tests/e2e/meet_monday.mjs   보드 · 사람 · 글은 모두 지어낸 것(tests/fixtures/meet_mon.js). 먼데이 · 계정에 닿지 않는다
import {spawn} from 'node:child_process'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), 'meet_monday'), go = a => new Promise(r => { let o = ''; const p = spawn(process.execPath, a, {cwd:D}); p.stdout.on('data', x => { o += x; }); p.stderr.on('data', x => { o += x; }); p.on('close', c => { console.log(`${a.join(' ')}: ${o.trim()}`); r(c); }); });
const R = await Promise.all([...['390', '744', '1133', '1440'].map(w => go(['flow.mjs', w])), go(['gest.mjs']), go(['more.mjs'])]); process.exit(R.some(Boolean) ? 1 : 0);
