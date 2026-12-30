"""Oyunlarım'ın açılışı: harita, sekmeye dokunulmadan arkada hazırlanır; oyunların dosyaları ondan sonra gelir.
Dokununca harita aynı anda görünür (“Oyunlar yükleniyor” yazısı çıkmaz), oyunlar inmeden dokunulan oyun da gelince açılır."""
import json, re
from playwright.sync_api import sync_playwright
import roller
from bekle import dur, olsun
hepsi = []
def esit(ne, a, b): assert a == b, '%s: %r, beklenen %r' % (ne, a, b)
APP = (roller.KOK / 'app.js').read_text(encoding='utf-8'); L1, L2 = (re.findall(r"'([a-z0-9]+)'", re.search(r'const %s = \[(.*?)\]' % k, APP).group(1)) for k in ('OYF1', 'OYF2'))
esit('oyun klasöründeki dosyaların hepsi yükleniyor', sorted(L1 + L2), sorted(f.stem for f in (roller.KOK / 'oyun').glob('*.js')))
KAYIT = "JSON.stringify([KRCOyun.T, KRCOyun.games.map(o => [o.g, o.t, o.id, o.ic, o.ad, o.konu, !!o.lgs])])"
CIZ = "(() => { const O = KRCOyun, r = {}; for (const g in O.T) if (O.T[g].length) r[g] = O.T[g].map(t => O.games.filter(x => x.g === +g && x.t === t.k).map(x => O.simge(x) + x.ad + x.konu).join()).join(); return r; })()"
YAZI = "(() => { const y = document.querySelector('.oyYuk'); return !!(y && y.offsetParent && +getComputedStyle(y).opacity); })()"
HARITA = "(() => { const y = document.querySelector('.hrt .hrY path'); return !!(y && y.closest('.hrt').offsetParent); })()"
YER = "() => JSON.stringify([scrollY, ...[...document.querySelectorAll('#appV:not([hidden]) > *, #appV:not([hidden]) .phead, #hFeed, #hFeed *, #stuV:not([hidden]) *')].filter(e => e.offsetParent && !e.closest('svg') && !e.closest('#alDog')).map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })])"
class Kapi:
    """Seçilen oyun dosyalarını sunucuda bekletir; ac() bırakır, bozuk iken hata verir. istek: istenme sırası"""
    def __init__(s, pg):
        s.tut, s.bek, s.bozuk, s.istek, s.sur = set(), [], False, [], False; pg.route(re.compile(r'/oyun/([a-z0-9]+)\.(js|css)'), s.gel)
    def gel(s, r):
        f = re.search(r'/oyun/([a-z0-9]+)\.(js|css)', r.request.url); a = f.group(1) if f.group(2) == 'js' else 'css'; s.istek.append(a)
        if s.bozuk: r.abort()
        elif a in s.tut: s.bek.append(r)
        else: r.continue_()
    def ac(s): s.tut = set(); L, s.bek = s.bek, []; [r.continue_() for r in L]
def gir(pg, kapi, tut, bekle=True):   # 'commit': bekletilen oyun dosyaları sayfanın “load” olayını da geciktirebilir
    """Sayfayı yeniler, açılış ekranını dokunup geçer"""
    kapi.ac(); kapi.istek.clear(); kapi.tut = set(tut); pg.reload(wait_until='commit'); olsun(pg, "() => ['appV', 'stuV'].some(i => { const e = document.getElementById(i); return e && !e.hidden; }) && !window.__isle", 'uygulamanın açılması', sure=20000)
    i = list(kapi.istek); sur = pg.evaluate("(() => { const s = document.getElementById('splash'); return !!s && !s.classList.contains('out'); })()"); assert not (sur and i), ('açılış ekranı sürerken oyun dosyası istendi', i); kapi.sur = kapi.sur or sur
    pg.evaluate("(() => { const s = document.getElementById('splash'); if (s) s.click(); })()"); pg.wait_for_selector('#splash', state='detached')
    if bekle: dur(pg)
with sync_playwright() as p:
    # haritanın bilgileri (oyun/liste.js) oyunların kendisiyle aynı: ünite, simge, ad, konu, sıra
    br, pg, h = roller.ac(p, 'ziyaretci'); s, m = {}, {}
    for ne, L in (('liste', ['oyun', 'liste']), ('asıl', ['oyun'] + L2)):
        pg.goto(roller._url + 'gizlilik.html'); [pg.add_script_tag(path=str(roller.KOK / 'oyun' / (f + '.js'))) for f in L]; s[ne] = json.loads(pg.evaluate(KAYIT)); m[ne] = pg.evaluate(CIZ)
    [esit('harita, oyunlar inmeden ve indikten sonra aynı çizilir: %s. sınıf' % g, m['liste'][g], m['asıl'][g]) for g in m['asıl']]; assert len(m['asıl']) >= 5 and all(len(x) > 400 for x in m['asıl'].values()), {g: len(x) for g, x in m['asıl'].items()}; esit('üniteler', s['liste'][0], s['asıl'][0]); esit('oyun sayısı', len(s['liste'][1]), len(s['asıl'][1])); [esit('oyun bilgisi (sh tools/bump.sh ozet yeniler)', a, b) for a, b in zip(s['liste'][1], s['asıl'][1])]; assert len(s['asıl'][1]) >= 118; esit('Ana Sayfa’daki yuvarlakta yazan oyun sayısı', int(re.search(r"'Oyunlarım', '(\d+) oyun'", APP).group(1)), len(s['asıl'][1])); print('liste', len(s['liste'][1]), 'oyun aynı'); hepsi += h; br.close()
    for rol, sek, kutu, ev in (('misafir_ogretmen', '#tabbar [data-page=oyun]', 'tabOyun', '#tabbar [data-page=home]'), ('bagli_ogrenci', '#sTabbar [data-spage=oyun]', 'sOyun', '#sTabbar [data-spage=prog]')):
        for boyut in ('tel', 'a9', 'mini'):
            br, pg, h = roller.ac(p, rol, boyut); K = Kapi(pg); dok = lambda s: pg.evaluate("s => document.querySelector(s).click()", s); acik = lambda: pg.evaluate("KRCOyun._t && KRCOyun._t.scr + ':' + KRCOyun._t.G.id")
            # 1) harita dosyaları gelince arkada çizilir; görünen sayfa kıpırdamaz, sekme gizli kalır
            gir(pg, K, L1 + L2); assert K.sur, 'açılış ekranı denenemedi'; once = pg.evaluate(YER); K.ac(); K.tut = set(L2); olsun(pg, "() => !!document.querySelector('.hrt .hrY path')", 'haritanın arkada çizilmesi'); dur(pg)
            assert pg.evaluate("i => document.getElementById(i).hidden", kutu), 'sekme kendiliğinden açıldı'; esit('görünen sayfa kıpırdamadı', pg.evaluate(YER), once); assert not set(K.istek[:len(L1) + 1]) & set(L2), ('önce harita dosyaları', K.istek)
            # 2) dokununca harita aynı anda ekranda, yazı yok; oyunların hiçbiri daha inmedi
            r = pg.evaluate("s => { document.querySelector(s).click(); return [%s, %s, KRCOyun.tam]; }" % (HARITA, YAZI), sek); esit((rol, boyut, 'dokunur dokunmaz [harita, yazı, oyunlar inmiş]'), r, [True, False, False]); dur(pg); assert pg.evaluate(HARITA) and pg.locator('.hrt [data-oy]').count() >= 17
            # 3) oyunlar inmeden dokunulan durak yanıp söner; son dokunulan, dosyalar gelince açılır
            d = pg.evaluate("[...document.querySelectorAll('.hrt .hrN[data-oy]')].map(e => e.dataset.oy)"); dok(f'.hrN[data-oy="{d[0]}"]'); dok(f'.hrN[data-oy="{d[2]}"]'); assert pg.locator('.hrN.oyBk').count() and not pg.locator('.oyPlay').count()
            K.ac(); pg.wait_for_selector('.oyPlay .oyLv'); esit('açılan oyun', acik(), 'intro:' + d[2]); assert not pg.locator('.oyBk').count(); dur(pg); pg.go_back(); dur(pg); assert not pg.locator('.oyPlay').count() and pg.evaluate(HARITA)
            if boyut != 'tel': hepsi += h; br.close(); continue
            # 4) beklerken sayfadan çıkıldıysa oyun kendiliğinden açılmaz
            gir(pg, K, L2); dok(sek); olsun(pg, '() => ' + HARITA, 'harita'); dok(f'.hrN[data-oy="{d[1]}"]'); dok(ev); K.ac(); olsun(pg, '() => KRCOyun.tam', 'oyunların inmesi'); dur(pg); assert not pg.locator('.oyPlay').count() and not pg.locator('.oyBk').count()
            # 5) harita da inmeden dokunulursa: yazı hemen değil, ancak bağlantı yavaşsa (0,9 saniye sonra) görünür; gelince harita çizilir
            gir(pg, K, L1 + L2, False); dok(sek); assert pg.locator('.oyYuk').count() and not pg.evaluate(YAZI), 'yazı hemen göründü'; olsun(pg, '() => ' + YAZI, 'yavaş bağlantıda yazı'); K.ac(); olsun(pg, '() => ' + HARITA, 'harita'); assert not pg.locator('.oyYuk').count()
            # 6) bağlantı koparsa: oyuna dokununca bildirim çıkar, gelince aynı oyun açılır
            gir(pg, K, L2); dok(sek); olsun(pg, '() => ' + HARITA, 'harita'); K.bozuk = True; L, K.bek = K.bek, []; [x.abort() for x in L]; dok(f'.hrN[data-oy="{d[1]}"]'); olsun(pg, "() => /Oyun yüklenemedi/.test(document.body.innerText)", 'bildirim'); assert not pg.locator('.oyPlay').count() and not pg.locator('.oyBk').count()
            K.bozuk = False; K.tut = set(); dok(f'.hrN[data-oy="{d[1]}"]'); pg.wait_for_selector('.oyPlay .oyLv'); esit('bağlantı gelince açılan oyun', acik(), 'intro:' + d[1]); pg.click('.oyLv[data-lv="0"]'); olsun(pg, "() => KRCOyun._t.scr === 'play' && !!KRCOyun._t.S.cur", 'oyunun başlaması'); esit('oyun sayısı', pg.evaluate('KRCOyun.games.length'), len(s['asıl'][1]))
            # 7) yalnız bakılan sınıfın dosyaları iner; başka sınıfa geçince onunki, LGS ya da Bursluluk Durağı'na dokununca duraklarınki
            iste = lambda: {a for a in K.istek if a in L2}; ORT = {'motor', 'motor2', 'motor3', 'sekil', 'halat', 'sunger'}; gir(pg, K, []); dok(sek); olsun(pg, '() => KRCOyun.tam', '5. sınıfın oyunları'); dur(pg); esit('5. sınıfta inenler', iste(), ORT | {'g5'})
            dok('[data-oyg="9"]'); olsun(pg, '() => KRCOyun.tam', 'lise durakları'); dur(pg); esit('9. sınıfa geçince', iste(), ORT | {'g5', 'lgs', 'lise'} | {a for a in L2 if re.match(r'l9[a-z]$', a)})
            once = iste(); dok('.hrN[data-oy="g9-burs"]'); pg.wait_for_selector('.oyPlay .oyLv'); esit('9. sınıfın Bursluluk Durağı', acik(), 'intro:g9-burs'); esit('o durak için inen', iste() - once, {'burs9'}); pg.go_back(); dur(pg)
            dok('[data-oyg="6"]'); dok('.hrN[data-oy="g6-burs"]'); pg.wait_for_selector('.oyPlay .oyLv'); esit('açılan durak', acik(), 'intro:g6-burs'); assert {a for a in L2 if re.match(r'lgs|burs[5-8]', a)} <= iste() and not iste() & {'g7', 'g8'}, iste(); pg.go_back(); dur(pg); dok('[data-oyg="5"]')
            # 8) harita dosyası inmezse “Tekrar dene”
            K.bozuk = True; gir(pg, K, [], False); dok(sek); pg.wait_for_selector('[data-oyt]'); K.bozuk = False; pg.click('[data-oyt]'); olsun(pg, '() => ' + HARITA, 'yeniden deneyince harita'); hepsi += h; br.close()
        print(rol, 'tamam')
    # veri tasarrufu açıksa dokunulana kadar hiçbir oyun dosyası istenmez
    br, pg, h = roller.ac(p, 'misafir_ogretmen', ek="Object.defineProperty(navigator, 'connection', { get: () => ({ saveData: true, addEventListener() {} }), configurable: true });"); K = Kapi(pg); gir(pg, K, []); pg.wait_for_timeout(4500)   # süre gerekli: istenmediği ancak böyle görülür
    esit('veri tasarrufu', K.istek, []); pg.click('#tabbar [data-page=oyun]'); olsun(pg, '() => ' + HARITA, 'harita'); hepsi += h; br.close()
print('harita ok errors:', hepsi); assert not hepsi, hepsi
