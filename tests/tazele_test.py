"""Açık kalan uygulama eskide kalmaz: öğrenci bağlantısı (hesapsız), öğrenci hesabı ve herkese açık Kitaplık, uygulamaya geri dönülünce ve üç dakikada bir tazelenir; değişen yoksa ekran yeniden çizilmez.
python3 tazele_test.py      CHROME=... ile başka tarayıcı"""
import copy, json
from playwright.sync_api import sync_playwright
from bekle import dur, olsun
import roller
DON = "() => document.dispatchEvent(new Event('visibilitychange'))"
def esit(ne, var, bek): assert var == bek, '%s\n  beklenen: %r\n  gelen:    %r' % (ne, bek, var)
hepsi = []
with sync_playwright() as p:
    for ad, veri, islev, kok in (('ogrenci_linki', 'token_view', 'baglanti_ekrani', '#sFeed'), ('bagli_ogrenci', 'student_view', 'ogrenci_ekrani', '#sFeed'), ('kitaplik', 'public_library', 'acik_kitaplik', '#pubL')):
        br, pg, h = roller.ac(p, ad, 'tel'); say = lambda: pg.evaluate("n => (window.__rpc || []).filter(x => x[0] === n).length", islev); yazi = lambda: pg.evaluate("k => document.querySelector(k).textContent", kok)
        v = copy.deepcopy(roller.ROL[ad].get('rpc', roller.RPC).get(veri)); ilk = json.dumps(v, ensure_ascii=False)
        if ad == 'kitaplik': v.append(dict(v[0], id='yeni1', grade=11, topic='Yeni konu', file_name='Yeni.pdf')); iz = "() => document.querySelector('#pubL').textContent.length"
        else: v['teachers'][0]['last'].update(topic='Yeni işlenen konu')
        koy = "([n, v]) => { window.__RPC[n] = v; }"; n0 = say(); assert n0 >= 1 and 'Yeni' not in yazi(), (n0, yazi()[:200])
        # hemen dönünce yeniden istenmez; bir dakika geçtiyse istenir
        pg.evaluate("k => { document.querySelector(k).firstElementChild.dataset.iz = '1'; }", kok); pg.evaluate(DON); dur(pg); esit(ad + ': hemen geri dönünce istek gitmez', say(), n0)
        pg.clock.fast_forward(61000); pg.evaluate(DON); olsun(pg, "([n, k]) => window.__rpc.filter(x => x[0] === n).length > k", 'geri dönünce tazeleme (%s)' % ad, [islev, n0]); dur(pg)
        esit(ad + ': değişen yok, ekran aynı kalır', pg.evaluate("k => document.querySelector(k).firstElementChild.dataset.iz || null", kok), '1')
        # sunucuda değişiklik oldu
        pg.evaluate(koy, [veri, v]); pg.clock.fast_forward(61000); pg.evaluate(DON); dur(pg)
        if ad == 'kitaplik': olsun(pg, "() => [...document.querySelectorAll('#pubL .kl')].some(x => /11/.test(x.textContent))", 'yeni dosyanın sınıfı')
        else: olsun(pg, "k => document.querySelector(k).textContent.includes('Yeni işlenen konu')", 'yeni konunun görünmesi (%s)' % ad, kok)
        # ekran açık dururken üç dakikada bir
        pg.evaluate(koy, [veri, json.loads(ilk)]); n1 = say(); pg.clock.run_for(181000); dur(pg); k = say() - n1; assert 1 <= k <= 2, '%s: üç dakikada %d istek' % (ad, k)
        if ad != 'kitaplik': assert 'Yeni işlenen konu' not in yazi(), 'ekran açıkken tazelenmedi'
        print(ad, 'ok'); hepsi += h; br.close()
print('tazele ok errors:', hepsi); assert not hepsi
