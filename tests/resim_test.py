"""Öğrenci ekranı ve herkese açık Kitaplık: yazılar resimleri beklemez, her resim bir kez iner, internetsiz de görünür, değişen yoksa ekran yeniden çizilmez.
python3 resim_test.py      CHROME=... ile başka tarayıcı"""
import copy
from playwright.sync_api import sync_playwright
from bekle import dur, olsun
import roller
def pic(n): return 'data:image/png;base64,' + ('iVBORw0KGgo%s' % n).ljust(400, 'A')
def esit(ne, var, bek): assert var == bek, '%s\n  beklenen: %r\n  gelen:    %r' % (ne, bek, var)
KAP = "k => [...document.querySelectorAll(k + ' .fthumb img')].map(i => i.src.slice(33, 36))"
RESIM = "() => (window.__rpc || []).filter(x => x[0] === 'kucuk_resimler').map(x => [x[1].p_ids.length, x[1].p_az.length, x[1].p_tokens.length])"
DON = "document.dispatchEvent(new Event('visibilitychange'))"   # uygulamaya geri dönülünce veri tazelenir (son yüklemeden bir dakika geçtiyse)
def veri(ad, kapak=('K-1', 'K-2'), resim='R-1'):
    """Rolün tam görünümü: ilk öğretmenin iki dosyasında kapak, kendisinde resim"""
    v = copy.deepcopy(roller.ROL[ad]['rpc']); d = next(iter(v.values())); T = d['teachers'][0]
    for f, k in zip(T['files'], kapak): f['thumb'] = pic(k.replace('-', ''))
    T['avatar'] = pic(resim.replace('-', '')); d['files'] = T['files']; d['avatar'] = T['avatar']; return v
def klasor(pg, kok, sec):
    """Kitaplık’ta dosyası görünen ilk klasörü açar"""
    for k in pg.eval_on_selector_all(kok + ' .kl', 'e => e.map(x => x.dataset.kl)'):
        pg.click('%s .kl[data-kl="%s"]' % (kok, k)); dur(pg)
        if pg.locator(kok + ' ' + sec).count(): return k
        pg.click(kok + ' [data-klgeri]'); dur(pg)
    raise AssertionError('Kitaplık’ta kapaklı dosya görünmüyor')
def ogrenci(p, ad, onbellek, jeton):
    asil = roller.ROL[ad]['rpc']; hepsi = []
    try:
        roller.ROL[ad]['rpc'] = veri(ad); br, pg, h = roller.ac(p, ad, 'tel'); olsun(pg, "() => Object.keys(JSON.parse(localStorage.getItem('krcResim') || '{}')).length === 3", 'resimlerin inmesi'); dur(pg)
        esit(ad + ': eksik resimler tek istekte', pg.evaluate(RESIM), [[2, 1, jeton]]); assert pg.evaluate("document.querySelector('#sFeed .pav').style.backgroundImage.length") > 300, 'öğretmenin resmi görünmüyor'
        pg.click('#sTabbar [data-spage="notes"]'); dur(pg); klasor(pg, '#sFiles', '.fthumb img'); assert set(pg.evaluate(KAP, '#sFiles')) <= {'K1A', 'K2A'} and pg.evaluate(KAP, '#sFiles'), pg.evaluate(KAP, '#sFiles')
        # aynı veri yeniden gelince: resim istenmez, ekran yeniden çizilmez
        pg.clock.fast_forward(61000); pg.evaluate("window.__rpc = []; document.querySelector('#sFiles').firstElementChild.dataset.iz = '1'; " + DON); olsun(pg, "() => window.__rpc.length > 0", 'tazeleme'); dur(pg); esit(ad + ': ikinci kez resim istenmez', pg.evaluate(RESIM), []); esit(ad + ': değişen yok, ekran aynı', pg.evaluate("document.querySelector('#sFiles').firstElementChild.dataset.iz"), '1')
        # yeniden açılış: önce saklanan veri ve resimler, sunucudan resim istenmez
        pg.reload(); pg.wait_for_selector('#stuV:not([hidden])'); dur(pg); pg.click('#sTabbar [data-spage="notes"]'); dur(pg); klasor(pg, '#sFiles', '.fthumb img'); esit(ad + ': yeniden açılışta resim istenmez', pg.evaluate(RESIM), [])
        sakli = pg.evaluate("k => localStorage.getItem(k)", onbellek); assert sakli and 'kz' in sakli and 'base64' not in sakli, 'saklanan veride resim yineleniyor'; hepsi += h; br.close()
        # bir kapak değişince yalnız o iner
        roller.ROL[ad]['rpc'] = veri(ad); br, pg, h = roller.ac(p, ad, 'tel', ek="localStorage.getItem('krcResim') || 0;"); olsun(pg, "() => Object.keys(JSON.parse(localStorage.getItem('krcResim') || '{}')).length === 3", 'resimler')
        yeni = next(iter(veri(ad, ('K-1', 'K-9')).values())); pg.clock.fast_forward(61000); pg.evaluate("v => { window.__rpc = []; const k = Object.keys(window.__RPC).find(x => /_view$/.test(x)); window.__RPC[k] = v; " + DON + " }", yeni)
        olsun(pg, "() => (window.__rpc || []).some(x => x[0] === 'kucuk_resimler')", 'değişen kapağın istenmesi'); dur(pg); esit(ad + ': yalnız değişen kapak istenir', pg.evaluate(RESIM), [[1, 0, jeton]]); hepsi += h; br.close()
        # resim sunucusu yanıt vermese de yazılar görünür
        roller.ROL[ad]['rpc'] = dict(veri(ad), kucuk_resimler=None); br, pg, h = roller.ac(p, ad, 'tel'); dur(pg); pg.click('#sTabbar [data-spage="notes"]'); dur(pg); klasor(pg, '#sFiles', '.ncard'); esit(ad + ': resim gelmezse sayfa çalışır', pg.evaluate(KAP, '#sFiles'), []); hepsi += h; br.close()
    finally: roller.ROL[ad]['rpc'] = asil
    return hepsi
with sync_playwright() as p:
    hepsi = ogrenci(p, 'bagli_ogrenci', 'krcStu', 0) + ogrenci(p, 'ogrenci_linki', 'krcTokStu', 1); print('öğrenci ekranı ve öğrenci bağlantısı ok')
    asil = roller.RPC['public_library']
    try:
        roller.RPC['public_library'] = [dict(x, thumb=pic('P%d' % i)) for i, x in enumerate(roller.DOSYA)]
        for ad, kok, kart in (('kitaplik', '#pubL', '.fthumb img'), ('misafir_ogretmen', '#notesL', '.fthumb img')):
            if ad == 'misafir_ogretmen': db = roller.ROL[ad]['db']; roller.ROL[ad]['db'] = dict(db, notes=[])
            br, pg, h = roller.ac(p, ad, 'tel'); olsun(pg, "() => Object.keys(JSON.parse(localStorage.getItem('krcResim') || '{}')).length === 3", 'kapakların inmesi'); dur(pg); esit(ad + ': kapaklar tek istekte', pg.evaluate(RESIM), [[3, 0, 0]])
            if ad == 'misafir_ogretmen': pg.click('#tabbar [data-page="notes"]'); dur(pg); roller.ROL[ad]['db'] = db
            klasor(pg, kok, kart); assert pg.evaluate(KAP, kok), 'kapak görünmüyor'; pg.reload(); dur(pg); olsun(pg, "() => (window.__rpc || []).some(x => x[0] === 'acik_kitaplik')", 'liste'); dur(pg); esit(ad + ': yeniden açılışta kapak istenmez', pg.evaluate(RESIM), []); hepsi += h; br.close()
        # yer kalmayınca: saklama hatası sayfayı bozmaz, kapaklar yine görünür
        br, pg, h = roller.ac(p, 'kitaplik', 'tel', ek="const _s = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'krcResim') throw new Error('QuotaExceeded'); return _s.call(this, k, v); };"); dur(pg); klasor(pg, '#pubL', '.fthumb img'); hepsi += h; br.close()
    finally: roller.RPC['public_library'] = asil
print('resim ok errors:', hepsi); assert not hepsi
