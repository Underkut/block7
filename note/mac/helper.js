// 노트앱(sweeter.my/note)의 맥 도우미 — 애플 메모의 고른 폴더를 노트앱으로 (JavaScript for Automation, 맥에 든 osascript 로 돈다. 따로 까는 것 없음)
// 1분마다 앱이 부탁한 것이 있는지만 묻고(ask), 부탁이 있거나 5분이 지났으면: 폴더 이름과 수를 알리고, 고른 폴더와 고른 메모에서 새로 쓰거나 바뀐 것만 보내고, 앱이 보낸 글로 새 메모를 만든다
// HB 가 앱에서 '메모 보기' 를 눌렀을 때만 모든 폴더의 제목과 첫 줄을 한 번 보낸다(r.pk). 서버는 하루 뒤에 지운다
// ⚠️ 있는 메모를 고치거나 지우는 일은 없다(만들기만). 잠근 메모는 읽지 않고, 고르지 않은 메모는 글 전체를 보내지 않는다. 기록(helper.log)에 메모의 글과 이름을 남기지 않는다
// 고치면 VER 를 올리고 note-functions/src/apn.js 의 VER 도 같게. 시험: node tests/test_note_mac.js (메모 앱과 서버를 흉내 낸다)
var VER = 3, URL_ = 'https://asia-northeast3-block7-8f24e.cloudfunctions.net/note/mac', BATCH = 700000, EACH = 60, PEEK = 1200;
var TRASH = /^(Recently Deleted|최근 삭제된 항목|최근 삭제된 메모)$/;

// 순수한 셈: 무엇을 보낼까. now = {폴더: [[id, 바뀐 때, 잠김], …]}, all = 휴지통 밖의 모든 id, seen = {id: 보낸 때의 바뀐 때}, mine = 앱의 글로 만든 메모
function plan(now, all, on, seen, mine, pick) {
  var send = [], gone = [], M = {}, A = {}, O = {}, P = {}; on.forEach(function (f) { O[f] = 1; }); (pick || []).forEach(function (i) { P[i] = 1; }); mine.forEach(function (i) { M[i] = 1; }); all.forEach(function (i) { A[i] = 1; });
  Object.keys(now).forEach(function (f) { now[f].forEach(function (x) { if (!O[f] && !P[x[0]]) return; if (x[2] || M[x[0]] || seen[x[0]] >= x[1]) return; send.push([x[0], x[1], f]); }); });
  Object.keys(seen).forEach(function (i) { if (!A[i]) gone.push(i); });
  // 계정이 잠깐 안 보일 때(iCloud 로그아웃 같은 일) 모두 지운 것으로 읽지 않는다
  if (gone.length > 20 && gone.length > Object.keys(seen).length / 2) gone = [];
  send.sort(function (a, b) { return b[1] - a[1]; }); return {send: send, gone: gone};
}
// 그림은 떼고 수만 센다(글만 보낸다)
function strip(h) { var n = 0; h = String(h || '').replace(/<img\b[^>]*>/gi, function () { n++; return ''; }); return [h, n]; }

// 제목 다음의 첫 줄. 제목이 곧 첫 줄이므로 같은 글은 건너뛴다
function first(t, nm) { var l = String(t || '').split(/[\r\n\u2028]+/).map(function (x) { return x.replace(/[\s\ufffc]+/g, ' ').trim(); }).filter(Boolean), n = String(nm || '').replace(/\s+/g, ' ').trim(); if (l.length && (l[0] === n || n.length > 20 && l[0].indexOf(n.replace(/…$/, '')) === 0)) l.shift(); return (l[0] || '').slice(0, 80); }
// 폴더의 위아래는 AppleScript 로 묻는다: JXA 는 겹친 폴더와 container 를 조용히 빼먹는 맥이 있다. 한 줄 = 안의 폴더 탭 위의 폴더
var TREE = ['on kids(f)', 'set o to ""', 'tell application "Notes"', 'set p to id of f', 'try', 'set o to o & p & tab & (id of container of f) & linefeed', 'end try', 'try', 'repeat with k in (get folders of f)', 'set o to o & (id of k) & tab & p & linefeed & my kids(contents of k)', 'end repeat', 'end try', 'end tell', 'return o', 'end kids', 'set r to ""', 'with timeout of 60 seconds', 'tell application "Notes"', 'repeat with a in (get accounts)', 'repeat with f in (get folders of a)', 'try', 'set r to r & my kids(contents of f)', 'end try', 'end repeat', 'end repeat', 'end tell', 'end timeout', 'return r'].join('\n');
function ups(t) { var o = {}; String(t || '').split(/[\r\n]+/).forEach(function (l) { var k = l.split('\t'); if (k.length === 2 && k[0] && k[1] && k[0] !== k[1]) (o[k[0]] = o[k[0]] || []).push(k[1]); }); return o; }

function run(argv) {
  ObjC.import('Foundation'); ObjC.import('stdlib');
  var app = Application.currentApplication(); app.includeStandardAdditions = true;
  var DIR = ObjC.unwrap($('~/Library/Application Support/sweeter-note').stringByExpandingTildeInPath);
  var rd = function (f) { var s = $.NSString.stringWithContentsOfFileEncodingError($(DIR + '/' + f), $.NSUTF8StringEncoding, null); return s.isNil() ? '' : ObjC.unwrap(s); };
  var wr = function (f, t) { $(String(t)).writeToFileAtomicallyEncodingError($(DIR + '/' + f), true, $.NSUTF8StringEncoding, null); $.NSFileManager.defaultManager.setAttributesOfItemAtPathError($({NSFilePosixPermissions: 384}), $(DIR + '/' + f), null); };
  var q = function (s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; };
  // 열쇠는 파일(curl.txt)로만 넘긴다: 명령 줄에 적으면 다른 프로그램이 볼 수 있다
  var post = function (o) { wr('send.json', JSON.stringify(o)); var t; try { t = app.doShellScript('/usr/bin/curl -sS --max-time 90 -K ' + q(DIR + '/curl.txt') + ' -H "Content-Type: application/json" --data-binary @' + q(DIR + '/send.json') + ' -w "\\n%{http_code}" ' + q(URL_), {alteringLineEndings: false}); } finally { wr('send.json', ''); } var k = t.lastIndexOf('\n'), c = +t.slice(k + 1), j = {}; try { j = JSON.parse(t.slice(0, k)); } catch (e) {} if (c === 401) throw new Error('key'); if (c !== 200) throw new Error('http ' + c); return j; };
  return work({rd: rd, wr: wr, post: post, tree: function () { return app.doShellScript('/usr/bin/osascript -e ' + q(TREE), {alteringLineEndings: false}); }, notes: Application('Notes'), now: function () { return Date.now(); }, sleep: function (s) { delay(s); }});
}

function work(X) {
  var st = {}; try { st = JSON.parse(X.rd('state.json') || '{}'); } catch (e) {} st.seen = st.seen || {}; st.mine = st.mine || []; var keep = function () { X.wr('state.json', JSON.stringify(st)); };
  var say = function (t) { var l = (X.rd('helper.log') || '').split('\n').slice(-200); l.push(new Date(X.now()).toISOString().slice(0, 19) + ' ' + t); X.wr('helper.log', l.join('\n')); };
  var N = X.notes, was = false, made = []; try { was = N.running(); } catch (e) {}
  try {
    // 메모 앱을 꺼 두었으면 30분에 한 번만 잠깐 켠다. 그 사이에는 앱이 부탁한 것이 있을 때만
    if (st.at && X.now() - st.at < (was ? 4.5 : 29) * 60e3) { var a0 = {}; try { a0 = X.post({op: 'ask'}); } catch (e) { if (/\bkey\b/.test(String(e && e.message))) throw e; } if (!a0.k) return 'later'; }
    if (!was) { N.launch(); X.sleep(4); }
    var F = [], byId = {}, walk = function (l, up, bad) { for (var i = 0; i < l.length; i++) { var id = l[i].id(), n = l[i].name(); if (byId[id]) { if (up && !byId[id].up) byId[id].up = up; continue; } var t = bad || TRASH.test(n), o = {id: id, n: n, up: up || '', ref: l[i], bad: t}; byId[id] = o; F.push(o); try { walk(l[i].folders(), id, t); } catch (e) {} } };
    var ac = N.accounts(); for (var a = 0; a < ac.length; a++) walk(ac[a].folders(), '', false);
    // 계정이 폴더를 겹 없이 모두 돌려줄 때: 안에 든 폴더로 위아래를 다시 맞춘다
    F.forEach(function (f) { var k = []; try { k = f.ref.folders.id(); } catch (e) {} k.forEach(function (i) { if (byId[i] && !byId[i].up) byId[i].up = f.id; }); });
    // 폴더 목록이 겹 없이 평평하게 와도, 각 폴더의 container(위 폴더)로 상하위를 맞춘다
    F.forEach(function (f) { if (f.up) return; try { var c = f.ref.container(), cid = c && c.id(); if (cid && cid !== f.id && byId[cid]) f.up = cid; } catch (e) {} });
    try { var T = ups(X.tree()); F.forEach(function (f) { (T[f.id] || []).forEach(function (u) { if (byId[u]) f.up = u; }); }); } catch (e) {}
    var now = {}, all = [], whole = true; F.forEach(function (f) { if (f.bad) return; try { var ids = f.ref.notes.id(), md = f.ref.notes.modificationDate(), pw; try { pw = f.ref.notes.passwordProtected(); } catch (e) { pw = null; } now[f.id] = ids.map(function (i, k) { return [i, +md[k], pw ? !!pw[k] : false]; }); all = all.concat(ids); f.c = ids.length; } catch (e) { whole = false; f.c = 0; } });
    var r = X.post({op: 'hi', v: VER, fs: F.filter(function (f) { return !f.bad; }).map(function (f) { return {id: f.id, n: f.n, up: f.up, c: f.c || 0}; })});
    // 보낼 글: 만들자마자 번호를 적어 두어, 끊겨도 다시 넘어오지 않게 한다
    (r.out || []).forEach(function (o) { var f = byId[o.f], er = ''; if (!f || f.bad) er = 'folder'; else try { var nt = N.Note({body: o.h}); f.ref.notes.push(nt); var id = nt.id(); st.mine.push(id); st.mine = st.mine.slice(-2000); keep(); made.push(id); } catch (e) { er = 'make'; } X.post(er ? {op: 'done', id: o.id, er: er} : {op: 'done', id: o.id}); });
    if (r.pk) {
      var pb = [], pz = 0, pf = function (end) { X.post({op: 'peek', l: pb, end: end ? 1 : 0}); pb = []; pz = 0; };
      F.forEach(function (f) { var a = now[f.id]; if (f.bad || !a || !a.length) return; var nm, tx = null; try { nm = f.ref.notes.name(); } catch (e) { return; } try { tx = f.ref.notes.plaintext(); } catch (e) {} if (nm.length !== a.length) return;
        var l = a.map(function (x, i) { return [x[0], nm[i], tx && tx.length === a.length ? tx[i] : null, x[1], x[2]]; }).filter(function (x) { return !x[4]; }).sort(function (x, y) { return y[3] - x[3]; }), c = l.length;
        // 잠근 메모가 섞여 한꺼번에 못 읽으면 하나씩, 앞의 것만
        l = l.slice(0, PEEK).map(function (x, i) { var t = x[2]; if (t === null && i < 200) try { t = N.notes.byId(x[0]).plaintext(); } catch (e) {} return [x[0], String(x[1] || '').slice(0, 80), first(t, x[1]), x[3]]; });
        var z = JSON.stringify(l).length; if (pb.length && pz + z > 250000) pf(0); pb.push({f: f.id, n: l, c: c, lk: a.length - c}); pz += z; });
      pf(1);
    }
    var p = plan(now, whole ? all : all.concat(Object.keys(st.seen)), r.on || [], st.seen, st.mine, r.pick), n = 0;
    for (var g = 0; g < p.gone.length; g += 200) { var gl = p.gone.slice(g, g + 200); X.post({op: 'gone', l: gl}); gl.forEach(function (i) { delete st.seen[i]; }); keep(); }
    var box = [], size = 0, flush = function () { if (!box.length) return; X.post({op: 'in', l: box}); box.forEach(function (x) { st.seen[x.id] = x.m; }); keep(); n += box.length; box = []; size = 0; };
    p.send.slice(0, EACH).forEach(function (x) { var t = N.notes.byId(x[0]), h, c = 0, nm = ''; try { h = strip(t.body()); nm = t.name(); try { c = +t.creationDate(); } catch (e) {} } catch (e) { return; } if (box.length && (size + h[0].length > BATCH || box.length >= 20)) flush(); box.push({id: x[0], f: x[2], t: nm, h: h[0], im: h[1], c: c, m: x[1]}); size += h[0].length; });
    flush(); st.at = X.now(); keep(); X.wr('ok.txt', String(st.at)); say('맞춤: 폴더 ' + F.length + ', 안에 든 폴더 ' + F.filter(function (f) { return f.up; }).length + ', 보낸 메모 ' + n + ', 남은 메모 ' + Math.max(0, p.send.length - EACH) + ', 만든 메모 ' + made.length); return 'ok ' + n;
  } catch (e) { var m = String((e && e.message) || e); say(/\bkey\b/.test(m) ? '이 맥의 연결이 끊겼어요. 노트앱에서 다시 이어 주세요' : /-1743|not allowed|authori/i.test(m) ? '메모를 다루도록 허락이 필요해요' : '못 맞춤: ' + m.replace(/x-coredata\S*/g, '').slice(0, 120)); if (/\bkey\b/.test(m)) X.wr('ok.txt', 'key'); else if (/-1743|not allowed|authori/i.test(m)) X.wr('ok.txt', 'allow'); return 'no'; }
  finally { if (!was) try { N.quit(); } catch (e) {} }
}
if (typeof module !== 'undefined') module.exports = {plan: plan, strip: strip, first: first, ups: ups, work: work, VER: VER, TRASH: TRASH};
