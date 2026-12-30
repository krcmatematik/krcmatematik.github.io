"""Servis çalışanı (sw.js) testi: telefonlara güncelleme güvenle ulaşıyor mu, site internetsiz açılıyor mu, gereksiz indirme var mı?
Site geçici bir klasöre kopyalanır, yeni sürüm yayınlamak gerçekten denenir."""
import hashlib, http.server, os, pathlib, re, shutil, subprocess, sys, tempfile, threading
from playwright.sync_api import sync_playwright
KOK = pathlib.Path(__file__).resolve().parent.parent; SITE = pathlib.Path(tempfile.mkdtemp()) / 'site'
shutil.copytree(KOK, SITE, ignore=shutil.ignore_patterns('.git', '.github', 'tests', '__pycache__', 'node_modules'))
kotu = []
def denetle(ad, sart, ek=''): print(('tamam ' if sart else 'HATA  ') + ad, ek); sart or kotu.append(ad)
# 1) yayınlanacak sw.js'deki özetler dosyalarla aynı mı (bump unutulduysa güncelleme telefonlara gitmez)
sw = (KOK / 'sw.js').read_text(); denetle('sözdizimi', subprocess.run(['node', '--check', str(KOK / 'sw.js')]).returncode == 0)
L = re.findall(r"'([^']+)': '([0-9a-f]{16})'", sw); fark = [u for u, h in L if hashlib.sha256((KOK / ('index.html' if u == './' else u.split('?')[0])).read_bytes()).hexdigest()[:16] != h]
denetle('dosya özetleri güncel (değilse: sh tools/bump.sh)', len(L) > 20 and not fark, fark)
vs = {re.search(r'v=?(\d+)$', x).group(1) for x in re.findall(r'(?:app|math|supabase)\.(?:js|css)\?v=\d+|krc-ders-v\d+', (KOK / 'index.html').read_text() + sw)}; denetle('sürüm numaraları aynı', len(vs) == 1, vs)
OYN = sum('oyun/' in u for u, h in L); HEP = sum(bool(re.search(r'oyun/|giris|icon-192|favicon', u)) for u, h in L); SAY = len(re.findall(r'^\[\d', (KOK / 'oyun/liste.js').read_text(), re.M))   # beklenen: oyun dosyası, sonradan inen dosya, oyun sayısı
denetle('listede oyunlar var', OYN > 25 and HEP == OYN + 3 and SAY > 120, (OYN, HEP, SAY))
istek = []; bozuk = {}
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=str(SITE), **k)
    def log_message(s, *a): pass
    def end_headers(s): s.send_header('Cache-Control', 'max-age=600'); super().end_headers()   # GitHub Pages gibi
    def do_GET(s):
        y = s.path.lstrip('/'); istek.append(y); b = bozuk.get(y.split('?')[0])
        if b is not None: s.send_response(200); s.send_header('Content-Type', 'application/javascript'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b); return
        try: super().do_GET()
        except (BrokenPipeError, ConnectionResetError): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = 'http://localhost:%d/' % srv.server_address[1]
def yayinla(degis=None):
    """yeni sürüm: dosyayı değiştir, özetleri ve sürümü güncelle"""
    for f in degis or []: p = SITE / f; p.write_text(p.read_text() + '\n/* yeni %d */' % len(istek))
    subprocess.run(['sh', str(SITE / 'tools/bump.sh')], check=True, capture_output=True)
surum = lambda pg: int(re.search(r'v=(\d+)', pg.get_attribute('script[src*="app.js"]', 'src')).group(1))
def bekle(ne, ad='', sn=60, guncel=False):   # süre yalnız sınır: yavaş makinede yeni sürüm, eskisinin arkada indirdikleri bitince devreye girer
    """ne() doğru olana kadar bekler (Playwright'ın wait_for_function'ı söz veren ifadeleri beklemiyor)"""
    son = None
    for i in range(int(sn * 5)):
        if guncel and i % 15 == 0:   # uygulamaya her dönüşte yapılan bakış; tarayıcı üst üste gelen bakışları birleştirebilir, o yüzden yinelenir
            try: pg.evaluate("navigator.serviceWorker.getRegistration().then(r => { r.update().catch(() => {}); })")
            except Exception: pass
        try: son = ne()
        except Exception as e: son = None   # sayfa o sırada yenileniyor olabilir
        if son: return son
        pg.wait_for_timeout(200)
    print('SON DURUM', surum(pg), pg.evaluate("(async () => { const r = await navigator.serviceWorker.getRegistration(); return [await caches.keys(), ...['installing', 'waiting', 'active'].map(k => r[k] && r[k].state)]; })()"), istek[-12:]); raise AssertionError('beklenen olmadı: ' + ad)
yolda = lambda: [x for x in istek if not x.startswith(('sw.js', 'favicon'))]   # sekme simgesini tarayıcı kendisi ister
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None); ctx = b.new_context(); hata = []
    ctx.route(re.compile(r'https?://(?!localhost)'), lambda r: r.abort()); pg = ctx.new_page(); pg.on('pageerror', lambda e: hata.append(str(e)))
    dis = []; pg.on('request', lambda r: r.url.startswith('http') and 'localhost' not in r.url and 'supabase.co' not in r.url and dis.append(r.url))
    onb = "async () => { const o = {}; for (const k of await caches.keys()) o[k] = (await (await caches.open(k)).keys()).map(q => q.url.replace(location.origin + '/', '')); return o; }"
    kontrol = "!!navigator.serviceWorker.controller"
    # 2) ilk ziyaret
    pg.goto(URL); pg.wait_for_function(kontrol, timeout=25000); v0 = surum(pg); o = bekle(lambda: (lambda o: list(o) == ['krc-ders-v%d' % v0] and o)(pg.evaluate(onb)), 'ilk önbellek')
    denetle('ilk kurulum', list(o) == ['krc-ders-v%d' % v0] and all(any(u.startswith(x) for u in o['krc-ders-v%d' % v0]) for x in ('app.js', 'app.css', 'lib/supabase.js', 'lib/poppins-700')), list(o)); denetle('başka siteye bağlanmıyor', not dis, dis[:3])
    onb_say = lambda: sum(bool(re.search(r'oyun/|giris|icon-192|favicon', u)) for v in pg.evaluate(onb).values() for u in v); bekle(lambda: onb_say() == HEP, 'oyunlar'); denetle('oyunlar sonradan indi', True)
    # 3) ikinci açılış internet beklemez
    istek.clear(); pg.reload(); pg.wait_for_load_state('networkidle'); denetle('açılışta sitenin dosyaları önbellekten geldi', not yolda(), yolda())
    # 4) yeni sürüm: yalnız değişen dosyalar iner, sayfa kendiliğinden bir kez yenilenir, açılış ekranı ikinci kez oynamaz, sekme korunur
    yayinla(['app.js']); istek.clear(); yuk = []; pg.on('load', lambda: yuk.append(1)); pg.goto(URL); bekle(lambda: surum(pg) == v0 + 1, 'yeni sürüm'); pg.wait_for_timeout(1500)   # süre gerekli: ikinci kez yenilenmediği ancak böyle görülür
    inen = sorted({x.split('?')[0] for x in yolda()}); denetle('güncellemede yalnız değişenler indi', inen == ['', 'app.js'], inen); denetle('bir kez yenilendi', len(yuk) == 2, len(yuk)); denetle('açılış ekranı tekrar etmedi', not pg.query_selector('#splash'))
    o = pg.evaluate(onb); denetle('eski sürüm silindi, oyunlar taşındı', list(o) == ['krc-ders-v%d' % (v0 + 1)] and sum('oyun/' in u for u in list(o.values())[0]) == OYN, list(o))
    # 5) kullanılırken gelen sürüm: dokunulmuşsa beklenir, uygulamadan çıkınca geçilir
    yayinla(['app.css']); pg.evaluate("sessionStorage.removeItem('krcUpd'); window.__im = 1"); pg.mouse.click(5, 5); bekle(lambda: list(pg.evaluate(onb)) == ['krc-ders-v%d' % (v0 + 2)], 'kurulum', guncel=True); pg.wait_for_timeout(1500)   # süre gerekli: “yenilenmedi” denetimi
    denetle('kullanırken yenilenmedi', pg.evaluate('window.__im === 1')); pg.evaluate("Object.defineProperty(document, 'hidden', {get: () => true, configurable: true}); setTimeout(() => document.dispatchEvent(new Event('visibilitychange')), 0)"); bekle(lambda: pg.evaluate('window.__im === undefined'), 'yenilenme', 8); bekle(lambda: surum(pg) == v0 + 2, 'uygulamadan çıkınca yeni sürüm', 8); denetle('uygulamadan çıkınca yeni sürüme geçti', True)
    # 6) form açıkken ve kayıt ekranında yazılmış bilgi varken yenilenmez
    for ad, js in (('ders talebi açıkken', "document.getElementById('talV').hidden = false"), ('kayıt bilgisi yazılıyken', "document.getElementById('talV').hidden = true; document.getElementById('authV').querySelector('input[type=email]').value = 'ornek@example.com'")):
        yayinla(['math.js']); pg.evaluate("sessionStorage.removeItem('krcUpd'); window.__im = 1; " + js); once = pg.evaluate("caches.keys().then(k => k.join())"); bekle(lambda: (lambda k: k != once and ',' not in k)(pg.evaluate("caches.keys().then(k => k.join())")), 'kurulum', guncel=True); pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(1200); denetle(ad + ' yenilenmedi', pg.evaluate('window.__im === 1'))
    # 7) ara sunucu eski/yarım dosya verirse güncelleme iptal olur, eski sürüm internetsiz de çalışır; düzelince güncelleme gelir
    pg.goto(URL); pg.wait_for_load_state('networkidle'); v = surum(pg); istek.clear(); yayinla(['app.js']); bozuk['app.js'] = b'/* yarim dosya'; pg.evaluate("navigator.serviceWorker.getRegistration().then(r => r.update().catch(() => {}))"); bekle(lambda: sum(x.startswith('app.js') for x in istek) >= 2 and pg.evaluate("navigator.serviceWorker.getRegistration().then(r => !r.installing && !r.waiting)"), 'bozuk güncellemenin reddedilmesi')
    ctx.set_offline(True); pg.reload(); pg.wait_for_selector('#authV:not([hidden])'); denetle('bozuk güncellemede eski sürüm internetsiz açıldı', surum(pg) == v and pg.evaluate("!!document.getElementById('authV') && !document.getElementById('authV').hidden"), surum(pg))
    ctx.set_offline(False); bozuk.clear(); pg.reload(); bekle(lambda: surum(pg) == v + 1, 'düzelen sürüm'); denetle('dosya düzelince güncellendi', True)
    # 8) internetsiz: sayfa, oyunlar; bağlantılı sayfalar da aynı uygulamayı açar
    bekle(lambda: onb_say() == HEP, 'oyunların yeni sürüme taşınması'); ctx.set_offline(True); pg.goto(URL + '?oyunlar'); pg.wait_for_selector('#oynL [data-oy]', timeout=15000); n = pg.evaluate("KRCOyun.games.length"); denetle('internetsiz oyun sayısı', n == SAY, n)
    denetle('sayfa hatası yok', not hata, hata[:3]); b.close()
srv.shutdown(); shutil.rmtree(SITE.parent, ignore_errors=True)
print('errors:', kotu); sys.exit(1 if kotu else 0)
