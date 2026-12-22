const C = 'krc-ders-v182';
const SHELL = ['./', 'index.html', 'app.css?v=182', 'app.js?v=182', 'manifest.webmanifest',
  'oyun/oyun.css?v=182', 'oyun/oyun.js?v=182', 'oyun/motor.js?v=182', 'oyun/motor2.js?v=182', 'oyun/motor3.js?v=182', 'oyun/sekil.js?v=182', 'oyun/g5.js?v=182', 'oyun/g6.js?v=182', 'oyun/g7.js?v=182', 'oyun/g8.js?v=182', 'krc-logo.webp', 'pazar.webp', 'giris.mp3', 'icon-192.png', 'icon-512.png', 'favicon.png',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => c.add(u).catch(() => {}))))));
});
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
  // Sayfanın kendisi: önce internetten (en yeni sürüm), 3 sn'de gelmezse veya internet yoksa önbellekten
  if (r.mode === 'navigate') {
    e.respondWith(new Promise(res => {
      let done = false;
      const cached = () => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./'));
      const t = setTimeout(() => { if (!done) cached().then(m => { if (m && !done) { done = true; res(m); } }); }, 3000);
      fetch(r, { cache: 'no-cache' }).then(n => { put(r, n); if (!done) { done = true; clearTimeout(t); res(n.clone()); } })
        .catch(() => cached().then(m => { if (!done) { done = true; clearTimeout(t); res(m || Response.error()); } }));
    }));
    return;
  }
  // Sitenin diğer dosyaları: önbellekten hemen aç, arkada güncelle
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
