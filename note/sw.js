// 판: v. 26-1231-2
// 노트(note) — 늘 새것을 먼저 받고, 못 받으면(인터넷 없음) 저장해 둔 것으로 연다. 노트 글은 여기 두지 않는다(IndexedDB)
const C = 'note-v4', B = 'note-bible-1', L = 'note-lib-1', P = 'note-pdf-4.10.38', FILES = ['./', 'index.html', 'manifest.json', 'pencil-192.png', 'pencil-180.png', 'pencil-32.png', 'meet-72.png'], LIB = ['https://www.gstatic.com/firebasejs/', 'https://cdn.jsdelivr.net/npm/', 'https://fonts.gstatic.com/', 'https://fonts.googleapis.com/'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
// 새 판이 자리를 잡으면 숨어 있는 창만 새로 연다. 보고 있는 창(강단)은 건드리지 않고, 그 창이 스스로 고른다(acct.js 의 verT)
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('note-') && ![C, B, L, P].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()).then(() => self.clients.matchAll({type:'window'})).then(l => Promise.all(l.filter(c => c.visibilityState === 'hidden' && new URL(c.url).pathname.includes('/note/')).map(c => c.navigate(c.url).catch(() => {}))))); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return; const u = new URL(e.request.url), keep = n => r => { if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(n).then(c => c.put(u.origin === location.origin && u.search ? u.origin + u.pathname : e.request, cp)).catch(() => {}); } return r; };
  // 주소에 판 번호가 있는 도구와 글꼴, 그리고 바뀌지 않는 성경 본문은 한 번 받은 것을 쓴다
  if (LIB.some(x => e.request.url.startsWith(x))) { e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(keep(L)))); return; }
  if (u.origin !== location.origin) return;
  if (/^\/bible\/krv\/\d\d\.json$/.test(u.pathname)) { e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(m => m || fetch(e.request).then(keep(B)))); return; }
  if (!u.pathname.includes('/note/')) return;
  // PDF 를 그리는 도구: 판이 바뀌면 P 의 번호를 올린다
  if (/\/note\/pdf\//.test(u.pathname)) { e.respondWith(caches.open(P).then(c => c.match(e.request)).then(m => m || fetch(e.request).then(keep(P)))); return; }
  e.respondWith(fetch(e.request).then(keep(C)).catch(() => caches.match(e.request, {ignoreSearch:true}).then(m => m || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
