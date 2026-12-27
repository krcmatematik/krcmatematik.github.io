/* KRC Ders Programı: çevrimdışı çalışma ve güncelleme.
   Listelerdeki değerler dosya içeriğinin özetidir, tools/bump.sh yazar. Yeni sürümde değişmeyen dosyalar yeniden indirilmez (eski önbellekten alınır);
   özeti tutmayan (yarım inmiş ya da ara sunucuda eski kalmış) dosya kabul edilmez: güncelleme iptal olur, eski sürüm çalışmayı sürdürür, sonra yeniden denenir. */
const C = 'krc-ders-v228', DIS = 'krc-buyuk-1';
const TEMEL = {
  './': '0cd269ca1ee29d6d',
  'app.css?v=228': '2b459c5121c714a6',
  'app.js?v=228': 'fed8933766d56622',
  'math.js?v=228': '6b5925e8acf2f8e7',
  'lib/supabase.js?v=228': 'fda9d67f80cce407',
  'lib/poppins-400.woff2': 'c37539249697e521',
  'lib/poppins-500.woff2': '4034195a97c50ff8',
  'lib/poppins-600.woff2': 'f09739f34aeb0fd0',
  'lib/poppins-700.woff2': '0e3b5d346d660f27',
  'lib/poppins-800.woff2': '483eef00c1ab0855',
  'krc-logo.webp': 'e0d528a5337ff6cb',
  'manifest.webmanifest': 'd2c8a9905d88f383'
};
/* sayfa açıldıktan sonra, boşta indirilenler */
const EK = {
  'oyun/oyun.css?v=228': 'b5e29194360067c5',
  'oyun/oyun.js?v=228': 'd1c0211e7ebd0c50',
  'oyun/motor.js?v=228': '7e85ef7bce45c666',
  'oyun/motor2.js?v=228': '9e5f6a4623c0607b',
  'oyun/motor3.js?v=228': '3bd1efe84020105e',
  'oyun/sekil.js?v=228': '2541f0603ab5d9c7',
  'oyun/g5.js?v=228': '3bd7f29a4cb8b4ac',
  'oyun/g6.js?v=228': '59dcb4c9927fec92',
  'oyun/g7.js?v=228': 'c0f8945babd84c0c',
  'oyun/g8.js?v=228': 'd181dc08b3b2cd93',
  'oyun/su.js?v=228': '0b81f9c342836a2f',
  'oyun/karsi.js?v=228': 'ee9c677910fad491',
  'oyun/karakter.js?v=228': '64ea69a04a55b210',
  'oyun/macera.js?v=228': '9cfd2498b18595ca',
  'oyun/ali.webp': '14886f9ec5bc1889',
  'oyun/ali-catik.webp': 'd79ef202645ccae0',
  'oyun/ali-usur.webp': '78bd9da518edfcc1',
  'oyun/leke.webp': '121f535e094eba5c',
  'oyun/damla.webp': 'e294c4759a4453c1',
  'oyun/kol.webp': '18b9bdc578a9c4c1',
  'oyun/akis.webp': 'b0391d1c4334c9f9',
  'oyun/su.mp3': '742a05c1c6666a73',
  'giris.mp3': 'a90ea4baa50349b1',
  'icon-192.png': '8950b91de41a1ce9',
  'favicon.png': 'b0031d4f5135d8ba'
};
const KOK = new URL('./', self.location).pathname;
const ozet = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
const eskiler = async () => Promise.all((await caches.keys()).filter(k => /^krc-ders-/.test(k) && k !== C).map(k => caches.open(k)));
/* içeriği aynı kalan dosya eski sürümün önbelleğinden */
async function kopyala(c, u, h, eski) {
  if (await c.match(u)) return true;
  for (const k of eski) { const m = await k.match(u, { ignoreSearch: true }); if (m && m.status === 200 && await ozet(await m.clone().arrayBuffer()) === h) { await c.put(u, m); return true; } }
  return false;
}
/* internetten; ara sunucu eski kopya verirse bir kez de farklı adresle dener */
async function indir(c, u, h) {
  for (const y of [u, u + (u.includes('?') ? '&' : '?') + 'y=' + Date.now()]) {
    const r = await fetch(new Request(y, { cache: y === u ? 'default' : 'reload' }));   /* az önce inmiş dosya yeniden indirilmez; özeti tutmazsa tazesi alınır */
    if (r.status === 200 && await ozet(await r.clone().arrayBuffer()) === h) { await c.put(u, r); return true; }
  }
  return false;
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C), eski = await eskiler();
  const s = await Promise.all(Object.entries(TEMEL).map(async ([u, h]) => await kopyala(c, u, h, eski) || indir(c, u, h)));
  if (s.includes(false)) throw new Error('güncelleme dosyaları eksik');
  await Promise.all(Object.entries(EK).map(([u, h]) => kopyala(c, u, h, eski)));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== C && k !== DIS) await caches.delete(k);
  await self.clients.claim();
})()));
/* sayfa boştayken haber verir: oyunlar ve sesler de insin (internetsiz de oynansın) */
self.addEventListener('message', e => { if (e.data === 'tamamla') e.waitUntil((async () => { const c = await caches.open(C); for (const [u, h] of Object.entries(EK)) if (!(await c.match(u))) await indir(c, u, h); })().catch(() => {})); });
const sakla = (c, r, n) => { if (n && n.status === 200 && n.type === 'basic') c.put(r, n.clone()).catch(() => {}); return n; };
/* uygulamanın sayfası hemen önbellekten açılır (internet beklenmez); yeni sürüm arkada iner, app.js uygun anda geçer. Öteki sayfalar (gizlilik gibi) önce internetten */
async function sayfa(r, yol) {
  const c = await caches.open(C);
  if (yol === '' || yol === 'index.html') return (await c.match('./')) || fetch(r);
  try { return sakla(c, r, await fetch(r, { cache: 'no-cache' })); } catch (x) { return (await c.match(r, { ignoreSearch: true })) || (await c.match('./')) || Response.error(); }
}
async function dosya(r, yol, e) {
  const buyuk = yol.startsWith('lib/pdfjs/'), c = await caches.open(buyuk ? DIS : C), m = await c.match(r);
  if (m && (buyuk || yol in TEMEL || yol in EK)) return m;
  const net = fetch(m ? new Request(r, { cache: 'no-cache' }) : r).then(n => sakla(c, r, n));
  if (m) { e.waitUntil(net.catch(() => {})); return m; }
  return net.catch(() => Response.error());
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(KOK)) return;   /* program verileri (Supabase) her zaman canlı gelir */
  const yol = u.pathname.slice(KOK.length);
  e.respondWith(r.mode === 'navigate' ? sayfa(r, yol) : dosya(r, yol + u.search, e));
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
