/* KRC Ders Programı: çevrimdışı çalışma ve güncelleme.
   Listelerdeki değerler dosya içeriğinin özetidir, tools/bump.sh yazar. Yeni sürümde değişmeyen dosyalar yeniden indirilmez (eski önbellekten alınır);
   özeti tutmayan (yarım inmiş ya da ara sunucuda eski kalmış) dosya kabul edilmez: güncelleme iptal olur, eski sürüm çalışmayı sürdürür, sonra yeniden denenir. */
const C = 'krc-ders-v258', DIS = 'krc-buyuk-1';
const TEMEL = {
  './': '65d3080ba78b7ac4',
  'app.css?v=258': 'c479a2872fd8d46a',
  'app.js?v=258': '322163b444076ad6',
  'math.js?v=258': '6b5925e8acf2f8e7',
  'lib/supabase.js?v=258': 'fda9d67f80cce407',
  'lib/poppins-400.woff2': 'c37539249697e521',
  'lib/poppins-500.woff2': '4034195a97c50ff8',
  'lib/poppins-600.woff2': 'f09739f34aeb0fd0',
  'lib/poppins-700.woff2': '0e3b5d346d660f27',
  'lib/poppins-800.woff2': '483eef00c1ab0855',
  'krc-logo.webp': 'e0d528a5337ff6cb',
  'manifest.webmanifest': 'c1fb2bf372a5e662'
};
/* sayfa açıldıktan sonra, boşta indirilenler */
const EK = {
  'lib/isaret-400.woff2': '28f9e4e9dcc9f1eb',
  'lib/isaret-700.woff2': '31a40c6d79b78a22',
  'oyun/oyun.css?v=258': '83b0f8a1baec120b',
  'oyun/oyun.js?v=258': '7dde1cd9cbd8a536',
  'oyun/liste.js?v=258': '29a268e7661d29f5',
  'oyun/motor.js?v=258': 'ded6449aff80e9d9',
  'oyun/motor2.js?v=258': '9e5f6a4623c0607b',
  'oyun/motor3.js?v=258': '3bd1efe84020105e',
  'oyun/sekil.js?v=258': '88a3731555a44fad',
  'oyun/g5.js?v=258': 'db199bbeb2b649b4',
  'oyun/g6.js?v=258': '8e53fcb9d16102ac',
  'oyun/g7.js?v=258': 'c8be6741ba0bcd4f',
  'oyun/g8.js?v=258': '857c28c45e90a38c',
  'oyun/lgs.js?v=258': '23724fa39ef3b207',
  'oyun/lgs2.js?v=258': 'c74148101c91bde9',
  'oyun/lgs3.js?v=258': '929b7c555ea021a9',
  'oyun/lgs4.js?v=258': '9b3f93dd77119be6',
  'oyun/lgs5.js?v=258': '6622fb3509f463ed',
  'oyun/lgs6.js?v=258': '436c465710126055',
  'oyun/lgs7.js?v=258': '79583a04534dbf01',
  'oyun/burs5.js?v=258': '936eccdb99a9dcca',
  'oyun/burs6.js?v=258': '6ccfe50e43ddce0c',
  'oyun/burs7.js?v=258': '906bce1ec8cd4b27',
  'oyun/burs8.js?v=258': 'b28b167456a0f4f0',
  'oyun/lise.js?v=258': '6f828ec399d55d7c',
  'oyun/l9a.js?v=258': 'a17577574878d941',
  'oyun/l9b.js?v=258': 'c6b20924e299b575',
  'oyun/l9c.js?v=258': 'd12d1e6d9a53ffc7',
  'oyun/l9d.js?v=258': 'f88e8fd018373df9',
  'oyun/l9e.js?v=258': '180fe2d4839a04d8',
  'oyun/l9f.js?v=258': 'ab4574a358389903',
  'oyun/l9g.js?v=258': '84e1064854ca80e5',
  'oyun/burs9.js?v=258': 'be14479fbfc4b9b7',
  'oyun/l10a.js?v=258': '987aa5e7b1990eb1',
  'oyun/l10b.js?v=258': '0bef349aca86a729',
  'oyun/l10c.js?v=258': '6d090e756ae64177',
  'oyun/l10d.js?v=258': '5cfc7167c568675c',
  'oyun/l10e.js?v=258': '23143a13e20fa664',
  'oyun/l10f.js?v=258': '548a32c9f5fb476b',
  'oyun/l10g.js?v=258': '46d42e96d1567f80',
  'oyun/l10h.js?v=258': '7e8764bf081bc211',
  'oyun/l11a.js?v=258': 'a78eebeb0720d031',
  'oyun/l11b.js?v=258': '57b46822aef9c882',
  'oyun/l11c.js?v=258': '92a4f7973959784a',
  'oyun/l11d.js?v=258': '83a8ba7dadd2334e',
  'oyun/l11e.js?v=258': '91165d9d02890fda',
  'oyun/l11f.js?v=258': '613b6b8d02f70f89',
  'oyun/l11g.js?v=258': 'e96f338d4b225a95',
  'oyun/halat.js?v=258': '65e55f7c9cb7d13a',
  'oyun/sunger.js?v=258': '79ad2feb5f1958c3',
  'oyun/karsi.js?v=258': '0a069b9a8cceb7ee',
  'oyun/karakter.js?v=258': '4c6190c43a411c53',
  'oyun/macera.js?v=258': 'de55c223ed828591',
  'oyun/hal-ali.webp': 'c07cf8216a837a81',
  'oyun/hal-1.webp': '1f27bcf341d622be',
  'oyun/hal-2.webp': '516b0f34137abc11',
  'oyun/hal-kafa.webp': '56a853db8e390d55',
  'oyun/hal-sil.webp': 'ca90944c7630fde2',
  'oyun/ali.webp': '14886f9ec5bc1889',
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
