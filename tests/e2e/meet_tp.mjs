// 회의록 앱의 전사문 정리: 붙이기 → 보강 말풍선 · 새 회의록 → 대답 셋 → 넣기 → 원문 밑장 → 되돌리기 · 저장과 이어 하기 · 먼데이 창과 함께
// RT=<jsdom 이 있는 폴더> node tests/e2e/meet_tp.mjs   회의 · 이름 · 전사문은 모두 지어낸 것. 계정과 맥은 흉내(실제에 닿지 않는다)
import {spawn} from 'node:child_process'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), 'meet_tp'), go = a => new Promise(r => { let o = ''; const p = spawn(process.execPath, a, {cwd:D}); p.stdout.on('data', x => { o += x; }); p.stderr.on('data', x => { o += x; }); p.on('close', c => { console.log(`${a.join(' ')}: ${o.split('\n').filter(l => /✗|맞음|Error/.test(l)).join('\n')}`); r(c); }); });
const R = []; for (const L of [['390', '744', '1024', '1440'].map(w => ['flow.mjs', w]), [['flow.mjs', 'x'], ['press.mjs', '390'], ['press.mjs', '1440']], [['store.mjs'], ['beside.mjs']]]) R.push(...await Promise.all(L.map(go))); process.exit(R.some(Boolean) ? 1 : 0);
