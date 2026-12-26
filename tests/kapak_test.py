"""PDF kapakları cihazda saklanır (tekrar inmesin). Dosya başka cihazda değiştirilince burada da yeni kapak görünür; değişmeyen kapak yeniden inmez."""
import copy, struct, zlib, base64
from playwright.sync_api import sync_playwright
import roller
from bekle import dur
hepsi = []
def esit(ne, a, b): assert a == b, '%s: %r, beklenen %r' % (ne, a, b)
def png(r, g, b, n=8):
    ham = b''.join(b'\0' + bytes((r, g, b)) * n for _ in range(n)); k = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    return 'data:image/png;base64,' + base64.b64encode(b'\x89PNG\r\n\x1a\n' + k(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 2, 0, 0, 0)) + k(b'IDAT', zlib.compress(ham)) + k(b'IEND', b'')).decode()
ARI, ROBOT, BOCEK = png(250, 200, 60), png(60, 120, 220), png(200, 40, 40)
N = lambda i, g, k: {'id': i, 'user_id': 'u1', 'student': '', 'body': '', 'grade': g, 'topic': '', 'created_at': '2026-12-1%sT10:00:00Z' % i[-1], 'file_path': 'u1/%s-eski.pdf' % i, 'file_name': '%s. Sınıf Föyü.pdf' % g, 'file_size': 1000, 'link_url': None, 'share': 'none', 'thumb': k}
DB = copy.deepcopy(roller.DOLU); DB['notes'] = [N('n5', 5, BOCEK), N('n7', 7, ARI)]
AC = "() => { const s = document.getElementById('splash'); if (s) s.click(); }"
def ac(pg): pg.reload(); pg.wait_for_selector('#appV:not([hidden])'); pg.evaluate(AC); pg.wait_for_selector('#splash', state='detached'); dur(pg)
def profil(pg):   # Profilim'deki kapaklar, dosya sırasıyla
    pg.click('#moreB'); pg.click('#profB'); pg.wait_for_selector('#profScrim.open'); dur(pg); r = pg.evaluate("() => Object.fromEntries([...document.querySelectorAll('#pfG [data-open]')].map(b => [b.dataset.open, b.querySelector('img').src]))"); pg.click('#profX'); dur(pg); return r
def raf(pg, k):   # Kitaplık'taki kapak
    pg.click('#tabbar [data-page=notes]'); dur(pg); pg.click('#nFeed .kl[data-kl="%s"]' % k); dur(pg); r = pg.evaluate("[...document.querySelectorAll('#nFeed .fthumb img')].map(i => i.src)"); pg.click('[data-klgeri]'); dur(pg); return r
def degistir(pg, **y): pg.evaluate("y => { const d = JSON.parse(localStorage.getItem('FAKEDB')); Object.assign(d.notes.find(n => n.id === 'n7'), y); localStorage.setItem('FAKEDB', JSON.stringify(d)); }", y)
SAK = "() => JSON.parse(localStorage.getItem('krcThumbs') || '{}')"
with sync_playwright() as p:
    br, pg, h = roller.ac(p, 'kayitli_ogretmen', 'tel', db=DB); esit('ilk açılış', profil(pg), {'n5': BOCEK, 'n7': ARI}); esit('saklanan', pg.evaluate(SAK), {'n5': {'f': 'u1/n5-eski.pdf', 't': BOCEK}, 'n7': {'f': 'u1/n7-eski.pdf', 't': ARI}})
    # öbür cihazda föy değişti: hem dosya hem kapak yeni
    degistir(pg, file_path='u1/n7-yeni.pdf', thumb=ROBOT); ac(pg); esit('dosya değişince', [profil(pg), raf(pg, 'o|7')], [{'n5': BOCEK, 'n7': ROBOT}, [ROBOT]]); esit('yeni saklanan', pg.evaluate(SAK)['n7'], {'f': 'u1/n7-yeni.pdf', 't': ROBOT})
    # eski sürümün bıraktığı, hangi dosyanın olduğu belli olmayan kapak kullanılmaz (hocanın bilgisayarındaki durum)
    pg.evaluate("a => localStorage.setItem('krcThumbs', JSON.stringify({ n5: a, n7: a }))", ARI); ac(pg); esit('eski sürümden kalan', profil(pg), {'n5': BOCEK, 'n7': ROBOT})
    # dosyası değişmeyenin kapağı cihazdakinden gelir, yeniden inmez
    degistir(pg, thumb=BOCEK); ac(pg); esit('dosya aynıysa saklanan', profil(pg)['n7'], ROBOT); degistir(pg, file_path=None, file_name=None, thumb=None); ac(pg); esit('dosya silinince', profil(pg), {'n5': BOCEK}); hepsi += h; br.close()
print('kapak ok errors:', hepsi); assert not hepsi, hepsi
