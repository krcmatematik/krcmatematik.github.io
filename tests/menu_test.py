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
print('errors: []')
