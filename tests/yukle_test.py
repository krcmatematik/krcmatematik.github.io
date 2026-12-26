"""Giriş sayfasındaki “Uygulamayı Yükle”: Instagram'ın penceresinde Chrome'da açar, Chrome'da yükler, uygulamanın içinde ve yüklenemeyen yerde görünmez."""
from playwright.sync_api import sync_playwright
import roller
from bekle import dur
hepsi = []
def esit(ne, a, b): assert a == b, '%s: %r, beklenen %r' % (ne, a, b)
UA = lambda s: "Object.defineProperty(navigator, 'userAgent', { get: () => %r });" % s
IG = UA('Mozilla/5.0 (Linux; Android 14; 2107113SG Build/UKQ1; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 Instagram 360.0.0.0 Android')
FB = UA('Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/490.0.0.0;]')
IGIOS = UA('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21F90 Instagram 340.0.0.0 (iPhone14,5; iOS 17_5)')
OLAY = "() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.__yuk = (window.__yuk || 0) + 1; }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); dispatchEvent(e); }"
GOR = "() => ['aInst', 'aInstC', 'aInstH'].filter(i => document.getElementById(i).offsetParent)"
def ac(p, boyut='tel', **x): br, pg, h = roller.ac(p, 'ziyaretci', boyut, **x); hepsi.extend(h); return br, pg
with sync_playwright() as p:
    for ne, ua in (('Instagram', IG), ('Facebook', FB)):
        for b in ('tel', 'mini', 'a9'):
            br, pg = ac(p, b, ek=ua, koyu=b == 'a9', yol='?kesfetten=1&fbclid=abc'); esit(ne, pg.evaluate(GOR), ['aInstC']); u = pg.get_attribute('#aInstC', 'href'); host = roller._url.split('//')[1].rstrip('/')
            esit('bağlantı', u, 'intent://%s/?kesfetten=1&yukle#Intent;scheme=https;package=com.android.chrome;end' % host); r = pg.evaluate("() => { const r = aInstC.getBoundingClientRect(), a = document.querySelector('#aInstX').getBoundingClientRect(); return [r.height >= 40, Math.abs(r.width - a.width) < 1, document.documentElement.scrollWidth <= innerWidth]; }"); esit('düğmenin boyu', r, [True] * 3)
            pg.evaluate("aInstC.addEventListener('click', e => e.preventDefault())"); pg.click('#aInstC'); pg.wait_for_selector('#aInstH:not([hidden])'); assert '⋮' in pg.text_content('#aInstH'); br.close()
    # Chrome'a gelince: adres temiz, düğme hemen görünür ve öne çıkar; tarayıcı izin verince tek dokunuş yükler
    for b in ('tel', 'mini', 'a9'):
        br, pg = ac(p, b, yol='?yukle'); pg.wait_for_selector('#aInst.one'); dur(pg); esit('Chrome', [pg.evaluate(GOR), pg.evaluate('location.search')], [['aInst'], '']); assert pg.evaluate("() => { const r = aInst.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }"), b
        pg.click('#aInst'); assert '⋮' in pg.text_content('#aInstH'); pg.evaluate(OLAY); assert 'bir daha dokunun' in pg.text_content('#aInstH'); pg.click('#aInst'); dur(pg); esit('yükleme penceresi', [pg.evaluate('window.__yuk'), pg.is_visible('#aInstH')], [1, False]); br.close()
    # eskisi gibi: düz Chrome'da yalnız yüklenebiliyorsa, uygulamanın içinde hiç
    br, pg = ac(p); esit('yüklenemezken', pg.evaluate(GOR), []); pg.evaluate(OLAY); esit('yüklenebilirken', [pg.evaluate(GOR), pg.evaluate("aInst.classList.contains('one')")], [['aInst'], False]); br.close()
    br, pg = ac(p, yol='?yukle', ek="{ const m = window.matchMedia.bind(window); window.matchMedia = q => /display-mode: standalone/.test(q) ? { matches: true, addEventListener() {}, addListener() {} } : m(q); }"); esit('uygulamanın içinde', pg.evaluate(GOR), []); br.close()
    br, pg = ac(p, ek=IGIOS); esit('iPhone Instagram', pg.evaluate(GOR), ['aInst']); pg.click('#aInst'); assert pg.text_content('#aInstH').startswith('Önce sağ üstteki ⋯') and 'Ana Ekrana Ekle' in pg.text_content('#aInstH'); br.close()
print('yukle ok errors:', hepsi); assert not hepsi, hepsi
