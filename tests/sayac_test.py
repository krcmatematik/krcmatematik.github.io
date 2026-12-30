"""Kullanım sayacı: site yalnız gün gün sayı gönderir (ad, hesap, cihaz bilgisi yok), aynı cihaz günde bir kez sayılır, sahibin cihazları sayılmaz; sayıları yalnız sahibin ekranı gösterir."""
import json, os, pathlib, re, sys
from playwright.sync_api import sync_playwright
import roller
from bekle import dur
OUT = pathlib.Path(__file__).resolve().parent / 'out'; OUT.mkdir(exist_ok=True)
SAHIP = re.search(r"OWNER_ID = '([^']+)'", (roller.KOK / 'app.js').read_text(encoding='utf-8')).group(1)
OZET = {'bugun': '2026-12-24', 'ilk': '2026-12-20', 'gunler': {'2026-12-24': {'kisi': 14, 'ogretmen': 3, 'ogrenci': 6, 'misafir': 2, 'oynayan': 9, 'oyun': 32}, '2026-12-23': {'kisi': 7, 'oyun': 12}, '2026-12-21': {'kisi': 21, 'oyun': 140}},
        'oyunlar': [['g6-asal', 41], ['patron', 22], ['g8-kirici', 9], ['duello', 4], ['gun', 3], ['g5-yok', 1]], 'hesap': 12, 'yeni': 3}
IZIN = re.compile(r'^(kisi|ogretmen|ogrenci|misafir|oynayan|oyun|o:(g([5-9]|1[0-2])-[a-z0-9]{2,16}|patron|duello|gun))$')
giden = lambda pg: [x[1]['p'] for x in pg.evaluate('window.__rpc || []') if x[0] == 'sayac_ekle']
AC = "window.__sayac=true;"
def gir(pg): pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(1650); dur(pg)
def yenile(pg): pg.reload(); pg.wait_for_function("['appV', 'stuV', 'authV', 'oynV'].some(i => !document.getElementById(i).hidden) && !window.__isle"); dur(pg); gir(pg)
isaret = lambda pg: pg.evaluate("JSON.parse(localStorage.getItem('krcSay') || 'null')")
with sync_playwright() as p:
    # denemede (başka adreste) hiç gönderilmez; canlıda her giriş bir kez, türüyle sayılır; yenileyince aynı gün ikinci kez sayılmaz
    br, pg, h = roller.ac(p, 'ziyaretci', 'tel'); gir(pg); assert giden(pg) == [] and isaret(pg) is None, 'deneme ortamında gönderildi'; br.close()
    for rol, bek in (('ziyaretci', ['kisi']), ('oyunlar', ['kisi']), ('misafir_ogretmen', ['kisi', 'misafir']), ('kayitli_ogretmen', ['kisi', 'ogretmen']), ('ogrenci_linki', ['kisi', 'ogrenci']), ('bagli_ogrenci', ['kisi', 'ogrenci'])):
        br, pg, h = roller.ac(p, rol, 'tel', ek=AC); gir(pg); gir(pg); assert giden(pg) == [bek], (rol, giden(pg)); yenile(pg); assert giden(pg) == [], (rol, 'yenileyince yeniden sayıldı', giden(pg))
        assert isaret(pg) == {'g': '2026-12-24', 'k': bek}, isaret(pg); assert not pg.is_visible('#sayB') and not h, h; print('giriş', rol, bek); br.close()
    # ertesi gün yeniden sayılır; gönderilemezse sonra yeniden denenir; işaret tutulamıyorsa (gizli pencere) sayılmaz
    br, pg, h = roller.ac(p, 'oyunlar', 'tel', ek=AC + "localStorage.getItem('krcSay') || localStorage.setItem('krcSay', JSON.stringify({ g: '2026-12-23', k: ['kisi', 'oynayan'] }));window.__RPCF = { sayac_ekle: () => { throw new Error('yok'); } };")
    gir(pg); n = len(giden(pg)); assert n >= 1 and isaret(pg)['k'] == [], (n, isaret(pg)); pg.evaluate("window.__RPCF = {}"); gir(pg); assert len(giden(pg)) == n + 1 and isaret(pg) == {'g': '2026-12-24', 'k': ['kisi']}, giden(pg); gir(pg); assert len(giden(pg)) == n + 1; br.close()
    br, pg, h = roller.ac(p, 'oyunlar', 'tel', ek=AC); gir(pg)
    # oyun: kişi günde bir, oyun her açılışta; karşılaşma, düello ve günün soruları da sayılır
    pg.evaluate("window.__rpc = []"); pg.wait_for_function("!!(window.KRCOyun && KRCOyun.tam && KRCOyun.sayac && String(KRCOyun.sayac).includes('sayGonder'))")
    pg.evaluate("Promise.all([6, 8].map(g => KRCOyun.iste(g))).then(() => 1)")   # oyunlar sınıf sınıf iner
    pg.evaluate("KRCOyun.open('g6-asal')"); assert giden(pg) == [], 'başlamadan sayıldı'; pg.evaluate("KRCOyun.open('g6-asal', 0)"); pg.evaluate("KRCOyun.open('g8-kirici', 1)"); pg.evaluate("KRCOyun.close()"); dur(pg)
    assert giden(pg) == [['oynayan', 'oyun', 'o:g6-asal'], ['oyun', 'o:g8-kirici']], giden(pg)
    pg.evaluate("KRCOyun.gunAc(6)"); dur(pg); pg.evaluate("KRCOyun.close(); KRCOyun.patron(6, KRCOyun.T[6][0].k)"); dur(pg); assert giden(pg)[2:] == [['oyun', 'o:gun']], giden(pg); pg.click('.oyPlay .btn >> nth=0'); dur(pg); assert giden(pg)[3:] == [['oyun', 'o:patron']], giden(pg)
    assert all(IZIN.match(k) for L in giden(pg) for k in L) and all(IZIN.match('o:' + i) for i in pg.evaluate("KRCOyun.games.map(g => g.id)")); assert not h, h; print('oyunlar', giden(pg)); br.close()
    # sahibin cihazı sayılmaz (çıkış yapsa da); ekranı yalnız o açar
    K = roller.ROL['kayitli_ogretmen']; eski = json.loads(json.dumps(K)); K['kul']['id'] = SAHIP; K['rpc'] = {'sayac_ozet': OZET}
    for boyut, koyu in (('tel', False), ('mini', True), ('yatay', False), ('a9', True)):
        br, pg, h = roller.ac(p, 'kayitli_ogretmen', boyut, koyu=koyu, ek=AC); gir(pg); assert giden(pg) == [] and pg.evaluate("localStorage.getItem('krcSayma')") == '1', 'sahip sayıldı'
        pg.click('#moreB'); dur(pg); pg.click('#sayB'); pg.wait_for_selector('.syO li'); pg.wait_for_selector('.syO small'); dur(pg); t = pg.inner_text('#talV')
        for x in ('14\nkişi girdi', '9\nkişi oynadı', '32\noyun açıldı', '3 öğretmen · 6 öğrenci ya da veli · 2 misafir · 3 hesap açmadan bakan', 'Asal Kırıcı', "Ali Hoca'yı Yen", 'Çarpan Kırıcı', 'Düello', 'Günün 5 Sorusu', '12 hesap, 3 tanesi', 'Sayım 20 Aralık', '21 kişi', '140 oyun'): assert x in t, (x, t)
        assert pg.locator('.syG > div').count() == 5, t; w = pg.eval_on_selector_all('.syG u', 'e => e.map(x => x.style.width)'); assert w == ['67%', '33%', '0%', '100%', '0%'], w
        kay = pg.evaluate("[...document.querySelectorAll('#talV *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1 || (e.matches('.syG b, .syG span, .syG small, .syK span, .syO span') && e.scrollWidth > e.clientWidth + 1)); }).map(e => e.className + ':' + e.textContent.slice(0, 30))"); assert not kay, (boyut, kay)
        pg.screenshot(path=str(OUT / f'sayac_{boyut}.png')); pg.evaluate("document.querySelector('#talV .tlY').scrollTop = 9999"); pg.screenshot(path=str(OUT / f'sayac_{boyut}2.png')); assert not h, h; br.close(); print('ekran', boyut)
    K['rpc'] = {'sayac_ozet': {'bugun': '2026-12-24', 'ilk': None, 'gunler': {}, 'oyunlar': [], 'hesap': 0, 'yeni': 0}}; br, pg, h = roller.ac(p, 'kayitli_ogretmen', 'tel'); pg.click('#moreB'); dur(pg); pg.click('#sayB'); pg.wait_for_selector('.syK'); assert 'Henüz sayılan giriş yok' in pg.inner_text('#talV') and not h; br.close(); K.clear(); K.update(eski)
with sync_playwright() as p:   # sahibin cihazı, çıkış yapsa da sayılmaz
    br, pg, h = roller.ac(p, 'oyunlar', 'tel', ek=AC + "localStorage.setItem('krcSayma', '1');"); gir(pg); pg.wait_for_function("!!(window.KRCOyun && KRCOyun.tam && KRCOyun.sayac && String(KRCOyun.sayac).includes('sayGonder'))"); pg.evaluate("KRCOyun.open('g6-asal', 0)"); dur(pg); assert giden(pg) == [], giden(pg); br.close()
print('errors: []')
