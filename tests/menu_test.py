"""Menüdeki ve Ayarlar'daki her düğme, hangi sekmede olursa olsun, gerçekten bir şey açar ya da yapar (boşa duran düğme kalmasın)."""
import pathlib
from playwright.sync_api import sync_playwright
import roller
from bekle import dur, olsun
OUT = pathlib.Path(__file__).resolve().parent / 'out'; OUT.mkdir(exist_ok=True)
AC = lambda s: f"document.querySelector('{s}').classList.contains('open')"
# düğme → dokununca olması gereken
NE = {'#epM': "!document.querySelector('#anonSh').hidden", '#profB': AC('#profScrim'), '#talM': "!document.querySelector('#talV').hidden", '#icB': AC('#icScrim'), '[data-tur]': "!!document.querySelector('#tur')",
      '[data-hours]': AC('#hScrim'), '#notifB': AC('#nScrim'), '#hideB': "document.querySelector('#hideB').getAttribute('aria-pressed') === 'true'", '#fsB': "!!document.fullscreenElement", '#bakB': "!!window.__ind", '#bilB': "!document.querySelector('#talV').hidden", '#silB': "!document.querySelector('#talV').hidden"}
EK = "document.addEventListener('click', e => { if (e.target.download) { window.__ind = e.target.download; e.preventDefault(); } }, true);"
def kapat(pg, b):
    """Açılanı kendi düğmesiyle kapatır (sayfa yeniden yüklenmez, test kısa sürer)"""
    if b in ('#talM', '#bilB', '#silB'): pg.click('#talV [data-tg]')
    elif b == '[data-tur]': pg.click('[data-t="son"]') if pg.query_selector('[data-t="son"]') else pg.keyboard.press('Escape')
    elif b == '#hideB': pg.evaluate("document.querySelector('#hideB').click()")
    elif b == '#fsB': pg.evaluate("document.exitFullscreen()"); olsun(pg, '() => !document.fullscreenElement', 'tam ekrandan çıkış')
    elif b == '#epM': pg.click('#anNo')
    elif b != '#bakB': pg.click({'#profB': '#profX', '#icB': '#icX', '#notifB': '#nX', '[data-hours]': '#hX'}[b])
    pg.evaluate('window.__ind = null'); olsun(pg, "() => !document.querySelector('.scrim.open, #tur') && document.querySelector('#talV').hidden && document.querySelector('#anonSh').hidden", b + ': kapanması'); dur(pg)
with sync_playwright() as p:
    for rol, boyut, sekme in (('kayitli_ogretmen', 'tel', ['home', 'prog', 'oyun', 'notes', 'pay']), ('misafir_ogretmen', 'mini', ['home']), ('misafir_ogrenci', 'tel', ['home', 'prog']), ('yeni_ogretmen', 'a9', ['prog', 'notes'])):
        for s in sekme:
            br, pg, h = roller.ac(p, rol, boyut, ek=EK); git = lambda: (pg.click(f'#tabbar button[data-page="{s}"]'), dur(pg)); git(); d = []
            for sayfa in ('#mnA', '#mnB'):
                pg.click('#moreB'); dur(pg); sayfa == '#mnB' and (pg.click('#ayarB'), dur(pg))
                L = pg.evaluate("s => [...document.querySelectorAll(s + ' .ghost')].filter(e => e.offsetParent).map(e => e.id ? '#' + e.id : e.hasAttribute('data-hours') ? '[data-hours]' : e.hasAttribute('data-tur') ? '[data-tur]' : '?' + e.textContent)", sayfa)
                for b in L:
                    if b in ('#ayarB', '#outB', '#installB'): continue   # Ayarlar aşağıda, çıkış ve yükleme kendi testlerinde
                    assert b in NE, f'bu testte tanımı olmayan düğme: {b}'
                    if not pg.is_visible('#menuScrim'): pg.click('#moreB'); dur(pg); sayfa == '#mnB' and (pg.click('#ayarB'), dur(pg))
                    pg.click(f'{sayfa} {b}'); olsun(pg, '() => ' + NE[b], f'{rol} / {s}: {b} bir şey yapmalıydı'); assert not pg.is_visible('#menuScrim .sheet') or b == '#hideB', f'{b}: menü açık kaldı'; d.append(b)
                    kapat(pg, b)
                pg.evaluate("document.getElementById('menuScrim').classList.remove('open')"); dur(pg)
            assert '[data-hours]' in d and '#notifB' in d and '#bakB' in d, d; assert not h, h; pg.screenshot(path=str(OUT / f'menu_{rol}_{s}.png')); print(rol, s, len(d), 'düğme'); br.close()
    # öğrenci ekranı: çark menüyü açar
    br, pg, h = roller.ac(p, 'bagli_ogrenci', 'tel'); pg.screenshot(path=str(OUT / 'menu_ogrenci.png')); pg.click('#sMore'); olsun(pg, '() => ' + AC('#sMnScrim'), 'öğrenci menüsü'); assert not h, h; br.close()
# oyunların görünüş dosyası (oyun.css) uygulamanın kendi ekranlarına değmez: arkada yüklenir, başka hiçbir yerin görünüşünü değiştirmemeli
SIZ = """() => { const sh = [...document.styleSheets].find(s => /oyun\\.css/.test(s.href || '')), o = new Set(); if (!sh) return ['oyun.css yok']; const gez = R => { for (const r of R) { if (!r.selectorText) { if (r.cssRules) gez(r.cssRules); continue; } for (const q of r.selectorText.split(',')) { let L = []; try { L = [...document.querySelectorAll(q.replace(/::?(before|after|hover|active|focus-visible|focus)/g, '') || 'x')]; } catch (e) {}
  L = L.filter(e => !e.closest('.oyWrap, .oyPlay, .mcU') && !['HTML', 'BODY'].includes(e.tagName)); if (L.length && !/nowrap;? }$/.test(r.cssText)) o.add(q.trim() + ' → ' + L[0].tagName + '.' + L[0].getAttribute('class')); } } }; gez(sh.cssRules); return [...o]; }"""
with sync_playwright() as p:
    for rol in ('kayitli_ogretmen', 'bagli_ogrenci', 'ogrenci_linki', 'ziyaretci'):
        br, pg, h = roller.ac(p, rol, 'tel'); pg.evaluate("v => new Promise(r => { if ([...document.styleSheets].some(s => /oyun\\.css/.test(s.href || ''))) return r(); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'oyun/oyun.css'; l.onload = () => r(); document.head.append(l); })", 0); dur(pg)
        s = set(pg.evaluate(SIZ))
        if rol == 'kayitli_ogretmen':
            for t in ('prog', 'notes', 'pay', 'home'): pg.click(f'#tabbar button[data-page="{t}"]'); dur(pg); s |= set(pg.evaluate(SIZ))
            for b in ('[data-hours]', '#notifB', '#bilB'): pg.click('#moreB'); dur(pg); pg.click('#ayarB'); dur(pg); pg.click('#mnB ' + b); dur(pg); s |= set(pg.evaluate(SIZ)); kapat(pg, b)
        assert not s, (rol, 'oyun.css başka ekrana değiyor', s); assert not h, h; print('sızıntı yok', rol); br.close()
    # sekmeye dönüşte harita yeniden çizilmez; yıldız değişince çizilir
    br, pg, h = roller.ac(p, 'kayitli_ogretmen', 'tel'); T = lambda s: (pg.click(f'#tabbar button[data-page="{s}"]'), dur(pg)); T('oyun'); pg.wait_for_selector('#oyL .hrN'); dur(pg)
    ISR = "document.querySelector('#oyL .hrN').__ayni = 1"; AYN = "!!document.querySelector('#oyL .hrN').__ayni && document.querySelector('.hrY').childElementCount > 5"
    pg.evaluate(ISR); T('prog'); T('oyun'); assert pg.evaluate(AYN), 'sekmeye dönünce harita boşuna yeniden çizildi'
    T('prog'); pg.evaluate("KRCOyun.kayit().s['g5-kasa'] = [3, 0, 0]; KRCOyun.kaydet()"); T('oyun'); assert not pg.evaluate("!!document.querySelector('#oyL .hrN').__ayni") and '★ 3' in pg.inner_text('#oyL [data-oy="g5-kasa"]'), 'yıldız haritaya yansımadı'
    assert not h, h; br.close(); print('harita bir kez çiziliyor')
print('errors: []')
