// node tests/test_note_0102j.js — 빌드와 관계없이 조각에서 규칙만 읽는다.
const assert = require('node:assert/strict'), fs = require('node:fs');
const read = f => fs.readFileSync(__dirname + '/../note/src/' + f, 'utf8');
const section = (f,a,b) => {
  const src = read(f), start = src.indexOf(a), end = src.indexOf(b,start);
  assert.ok(start >= 0 && end > start);
  return src.slice(start,end);
};
const limit = Function(section('keep.js','function cwLimit','const cwMax')+'return cwLimit')();
assert.equal(limit(100,0,800),204);
assert.equal(limit(312,315,800),627);
assert.equal(limit(1200,315,690),690);
assert.equal(limit(230,0,800),230);

const css = read('style.css');
assert.match(css,/\.swb\{animation:swb \.24s/);
assert.match(css,/\.szp\.swo\{animation:swo \.8s linear forwards\}@keyframes swo\{0%,50%\{opacity:1\}/);
assert.match(section('app.js','function swFade','function swLift'),/}, 800\)/);
assert.match(section('size.js','function szFade','function szSay'),/}, 800\)/);

const links = Function(section('link.js','function contactLinks','function contactAt')+'return contactLinks')();
assert.deepEqual(links('2027-01-02, 12,345,000원, 01000000000원, 요 3:16-18, 시 119:105, 20270102'),[]);
const fixture = '010-0000-0000, demo+test@example.invalid, 가상시 별빛구 구름로 42-3';
const contacts = links(fixture);
assert.deepEqual(contacts.map(k => k.u).sort(), [
  'tel:01000000000','mailto:demo+test@example.invalid',
  'https://map.naver.com/p/search/'+encodeURIComponent('가상시 별빛구 구름로 42-3')
].sort());
for (const k of contacts) assert.equal(fixture.slice(k.a,k.z),k.label);
assert.match(links('구름동 42-3','kakao')[0].u,/^https:\/\/map\.kakao\.com\/link\/search\//);
assert.match(links('구름로 42','google')[0].u,/maps\/search\/\?api=1&query=/);
assert.match(read('acct.js'),/DEVK = '[^']*\bmapApp\b/);
assert.match(read('grp.js'),/seg\('mapSelect'.*S.mapApp \|\| 'naver'/);

const api = Function('runs','un','RGB','glyph','esc','noteHref','LGC',
  section('menu.js','function exportRows','async function noteDownload') +
  'return {exportRows,exportMarkdown,exportDocs}')(
  (t,m) => [[t,m]], m => m ? {b:1,c:1,u:'https://example.invalid/?a=1&b=2'} : {},
  {1:[255,0,17]}, l => l.b === 5 ? '1.' : '•',
  x => x.replace(/&/g,'&amp;').replace(/</g,'&lt;'), x => x,'');
const rows = api.exportRows('우주 정원',[
  {h:1,t:'씨앗'}, {b:5,t:'화분',m:'x'}, {b:1,lv:1,t:'흙'},
  {x:'tb',g:{r:[[{t:'빛'}],[{t:'낮|밤'}]]}}, {x:'img',g:{cap:'별'}}
]);
Object.assign(rows.at(-1),{src:'data:image/png;base64,iVBORw0KGgo=',w:1,height:1});
const md = api.exportMarkdown(rows);
for (const x of ['# 우주 정원','## 씨앗','1. ','  - 흙','**화분**','#ff0011','https://example.invalid','| --- |','낮\\|밤','![별](data:image/png']) assert.ok(md.includes(x),x);
(async () => {
  const bytes = Buffer.from(await api.exportDocs(rows).arrayBuffer());
  assert.equal(bytes.readUInt32LE(bytes.length-22),0x06054b50);
  const files = {};
  let off = 0;
  while (bytes.readUInt32LE(off) === 0x04034b50) {
    const start = off+30+bytes.readUInt16LE(off+26), end = start+bytes.readUInt32LE(off+18);
    files[bytes.toString('utf8',off+30,start)] = bytes.subarray(start,end);
    off = end;
  }
  assert.equal(off,bytes.readUInt32LE(bytes.length-6));
  const doc = files['word/document.xml'].toString();
  for (const x of ['우주 정원','w:outlineLvl w:val="1"','w:left="360"','1. ','• ','w:b/','ff0011','w:tbl','w:drawing','w:hyperlink']) assert.ok(doc.includes(x),x);
  assert.match(files['word/_rels/document.xml.rels'].toString(),/a=1&amp;b=2/);
  assert.ok(Object.keys(files).some(k => k.startsWith('word/media/')));
  console.log('✓ 노트 목록 너비, 알약 시간, 연락처와 지도, MD와 DOCX');
})().catch(e => { console.error(e); process.exitCode=1; });
