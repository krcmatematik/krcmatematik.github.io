const C = 'krc-ders-v110';
const SHELL = ['./', 'index.html', 'app.css?v=110', 'app.js?v=110', 'manifest.webmanifest', 'krc-logo.webp', 'icon-192.png', 'icon-512.png', 'favicon.png',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => c.add(u).catch(() => {}))))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const put = (req, res) => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(C).then(c => c.put(req, cp)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // Program verileri (Supabase) her zaman canlı gelir
  if (u.hostname.endsWith('supabase.co')) return;
  // Kütüphane ve yazı tipleri: önce önbellek
  if (u.hostname === 'cdn.jsdelivr.net' || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => put(r, res))));
    return;
  }
  if (u.origin !== location.origin) return;
  // Sitenin kendi dosyaları: önbellekten hemen aç, arkada güncelle
  e.respondWith(caches.match(r, { ignoreSearch: r.mode === 'navigate' }).then(m => {
    const net = fetch(r.mode === 'navigate' ? r : new Request(r, { cache: 'no-cache' })).then(res => put(r, res)).catch(() => m || caches.match('./'));
    return m || net;
  }));
});
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Ders Programım', { body: d.body || '', icon: 'icon-192.png', tag: 'krc-gunluk', renotify: true, data: { url: './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) if ('focus' in w) return w.focus();
    return self.clients.openWindow('./');
  }));
});
