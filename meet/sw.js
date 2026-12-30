// 회의록(meet) — 늘 새것을 먼저 받고, 못 받으면(인터넷 없음) 저장해 둔 것으로 연다. 회의 글은 여기 두지 않는다(IndexedDB).
const C = 'meet-v3', FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-180.png', 'icon-64.png', 'icon-32.png', 'logo-96.png', 'note-72.png'], LIB = 'https://www.gstatic.com/firebasejs/';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k.startsWith('meet-')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return; const u = new URL(e.request.url);
  const keep = r => { if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(C).then(c => c.put(u.search ? u.origin + u.pathname : e.request, cp)).catch(() => {}); } return r; };
  // 파이어베이스 도구는 주소에 판 번호가 있어 바뀌지 않는다: 한 번 받은 것을 쓴다 (인터넷 없이도 로그인이 풀리지 않게)
  if (e.request.url.startsWith(LIB)) { e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(keep))); return; }
  if (u.origin !== location.origin || !u.pathname.includes('/meet/') || u.pathname.includes('/meet/s/') || u.pathname.includes('/meet/t/')) return;   // 공유 문(s/ · t/)은 저장하지도, 앱으로 대신 열지도 않는다
  e.respondWith(fetch(e.request).then(keep).catch(() => caches.match(e.request, {ignoreSearch:true}).then(m => m || caches.match('index.html'))));
});
