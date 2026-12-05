// 심방 녹음(plaudhub) — 늘 새것을 먼저 받고, 못 받으면 저장해 둔 것을 쓴다. 도우미 파일(helper.mjs · install.sh)은 저장하지 않는다.
const C = 'plaudhub-v1';
const FILES = ['./', 'index.html', 'manifest.json', 'logo-192.png', 'logo-512.png', 'apple-touch-icon.png', 'favicon-32.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k.startsWith('plaudhub-')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || !u.pathname.includes('/plaudhub/') || /\.(mjs|sh)$/.test(u.pathname)) return;
  const net = () => fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)).catch(() => {}); return r; });
  e.respondWith(net().catch(() => caches.match(e.request, { ignoreSearch: true })));
});

/* (1206-2) 단계 알림 — 서버(wallet-functions/src/plaudpush.js)는 데이터만 보낸다: { k 갈래, t 갈래 글, f 제목 앞 글자 셋, id 녹음 번호 }.
   여기서 직접 띄우고, 화면에 떠 있는 같은 갈래 알림에 더해 '전사가 끝났어요 · 3건' 으로 모은다(서버에 대기 줄을 두지 않으려고).
   그 녹음 하나만 든 앞 단계 알림은 닫는다 — 한 녹음이 단계를 지나면 마지막 단계 알림만 남게.
   ⚠️ 아이폰은 받은 푸시마다 알림을 꼭 띄워야 한다(안 띄우면 등록이 끊긴다) — 못 읽은 것도 한 줄은 띄운다. 판단은 phData · phMerge · phStale(tests/test_plaudpush ⑤). */
const PH_KEEP_MS = 12 * 3600e3, PH_SHOW = 4, PH_APP = '/plaudhub/';
function phData(p) {
  const d = (p && p.data) || {}, t = String(d.t || '').slice(0, 40);
  if (d.type !== 'plaud' || !t) return null;
  return { k: String(d.k || '').slice(0, 10), t, f: String(d.f || '').slice(0, 12), id: String(d.id || '').slice(0, 64) };
}
function phMerge(prev, ev, now) {
  const tag = 'ph-' + ev.k;
  if (!ev.id) return { tag, title: ev.t, body: '', data: { ph: 1, k: ev.k, at: now, items: [] } };   // 시험 알림 — 세지 않음
  const old = prev && prev.ph && prev.k === ev.k && now - (+prev.at || 0) < PH_KEEP_MS && Array.isArray(prev.items) ? prev.items : [];
  const items = old.filter(x => x && x.id !== ev.id).concat([{ id: ev.id, f: ev.f }]).slice(-50);
  const fs = items.map(x => x.f).filter(Boolean).reverse(), more = fs.length - PH_SHOW;   // 새것부터
  return { tag, title: ev.t + ' · ' + items.length + '건', body: fs.slice(0, PH_SHOW).join(', ') + (more > 0 ? ' 외 ' + more + '건' : ''), data: { ph: 1, k: ev.k, at: now, items } };
}
// 다른 갈래 알림이 이 녹음 하나만 들었으면 닫을 것(앞 단계가 지났음)
function phStale(d, ev) { return !!(d && d.ph && ev.id && d.k !== ev.k && Array.isArray(d.items) && d.items.length === 1 && d.items[0].id === ev.id); }
self.addEventListener('push', e => {
  let raw = null; try { raw = e.data ? e.data.json() : null; } catch (_) { }
  const ev = phData(raw), reg = self.registration;
  const show = m => reg.showNotification(m.title, { body: m.body, tag: m.tag, renotify: true, data: m.data, icon: 'logo-192.png', badge: 'favicon-32.png' });
  if (!ev) { e.waitUntil(show({ title: '심방 녹음', body: '새 소식이 있습니다', tag: 'ph-other', data: {} })); return; }
  e.waitUntil(reg.getNotifications().then(ns => {
    let prev = null;
    for (const n of ns) { const d = n.data || {}; if (n.tag === 'ph-' + ev.k) prev = d; else if (phStale(d, ev)) n.close(); }
    return show(phMerge(prev, ev, Date.now()));
  }).catch(() => show(phMerge(null, ev, Date.now()))));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (c.url.indexOf(PH_APP) >= 0 && 'focus' in c) return c.focus();
    return self.clients.openWindow(PH_APP);
  }));
});
