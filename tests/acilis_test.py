"""Açılışta Ana Sayfa ilk andan tamdır: hesabın seçtiği yuvarlaklar, selam, sekmeler ve uyarı şeridi telefonda saklı oturumdan gelir.
İnternet yavaşken eksik görünüp sonradan tamamlanmaz; başka cihazda değişen seçim de sunucunun öteki yanıtlarını beklemez."""
import json
from playwright.sync_api import sync_playwright
import roller
from bekle import dur, olsun
hepsi = []
def esit(ne, a, b): assert a == b, '%s: %r, beklenen %r' % (ne, a, b)
# sessionStorage.TUT varken sunucu iki kapının ardında bekler: önce oturum bilgisi (__G.oturumAc), sonra sorgular (__G.sorguAc). YENI: başka cihazda değişmiş hesap bilgisi
KAPI = """{ const G = window.__G = {}; ['oturum', 'sorgu'].forEach(k => { G[k] = new Promise(r => { G[k + 'Ac'] = r; }); }); const c0 = window.supabase.createClient, tut = sessionStorage.getItem('TUT'), yeni = JSON.parse(sessionStorage.getItem('YENI') || 'null');
if (tut) window.supabase.createClient = (...a) => { const c = c0(...a), o = c.auth.onAuthStateChange, f = c.from, r = c.rpc; c.auth.onAuthStateChange = cb => o((ev, x) => G.oturum.then(() => cb(ev, x && x.user && yeni ? { user: Object.assign({}, x.user, { user_metadata: Object.assign({}, x.user.user_metadata, yeni) }) } : x)));
  c.from = t => { const b = f(t), th = b.then; b.then = (y, n) => G.sorgu.then(() => new Promise((p, q) => th(p, q))).then(y, n); return b; }; c.rpc = (...z) => G.sorgu.then(() => r(...z)); return c; }; }"""
DURUM = """() => { const g = s => document.querySelector(s), a = g('#hFeed .gA'), h = g('#hFeed .gHs'), y = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); };
  return JSON.stringify({ halkalar: [...document.querySelectorAll('#hFeed .gH')].map(e => e.dataset.ev), yazi: [...document.querySelectorAll('#hFeed .gH')].map(e => e.innerText.replace(/\\s+/g, ' ')), selam: g('.hHi').textContent, kaydet: !!g('#anonBar'), odemeler: !g('#payTab').hidden, sekme: g('#tabbar').className, iletki: y(a), yer: y(h) }); }"""
SEC = ['bugun', 'talep', 'kos', 'oyun', 'notes', 'pay']
def yenile(pg):
    pg.evaluate("sessionStorage.setItem('TUT', '1')"); pg.reload(); pg.wait_for_selector('#appV:not([hidden])', timeout=5000); pg.evaluate("(() => { const s = document.getElementById('splash'); if (s) s.click(); })()"); pg.wait_for_selector('#splash', state='detached'); dur(pg)
with sync_playwright() as p:
    for rol, boyut, selam in (('kayitli_ogretmen', 'a9', 'Ayşe Hocam'), ('misafir_ogretmen', 'tel', 'Ayşe Hocam'), ('misafir_veli', 'tab', 'İyi günler 👋'), ('misafir_ogrenci', 'mini', 'İyi günler 👋')):
        R = roller.ROL[rol]; kul = json.loads(json.dumps(R['kul'])); kul['user_metadata']['ev'] = {'t': 1798000000000, 'o': SEC}; roller.ROL['x'] = dict(R, kul=kul)
        br, pg, h = roller.ac(p, 'x', boyut, ek=KAPI + "localStorage.setItem('krcKesSor', '1');"); pg.evaluate("localStorage.removeItem('krcEv')")   # seçim bu cihazda yapılmadı, yalnız hesapta duruyor
        yenile(pg); ilk = json.loads(pg.evaluate(DURUM)); veli = rol in ('misafir_veli', 'misafir_ogrenci')
        esit((rol, 'sunucu yanıt vermeden yuvarlaklar'), ilk['halkalar'], [k for k in SEC if k != 'bugun' and not (veli and k == 'pay')]); assert selam in ilk['selam'] and ('Hocam' in ilk['selam']) == (not veli), ilk['selam']
        esit((rol, 'programı kaydet şeridi'), ilk['kaydet'], kul['is_anonymous']); esit((rol, 'Ödemeler sekmesi'), ilk['odemeler'], not veli)
        pg.evaluate("__G.oturumAc(); __G.sorguAc()"); pg.wait_for_function('window.__bitti > 0'); olsun(pg, '() => !window.__isle', 'sunucu yanıtlarının gelmesi'); dur(pg); son = json.loads(pg.evaluate(DURUM)); [esit((rol, 'yanıt gelince değişmedi:', k), son[k], ilk[k]) for k in ilk]
        hepsi += h; br.close(); print(rol, ilk['halkalar'], 'ilk andan tamam')
    # başka cihazda değişen seçim, oturum bilgisi gelir gelmez görünür (öteki sorgular daha yanıt vermeden)
    roller.ROL['x'] = dict(roller.ROL['kayitli_ogretmen'], kul=dict(kul, email='ornek@example.com', is_anonymous=False, user_metadata={'role': 'teacher', 'ev': {'t': 1798000000000, 'o': SEC}}))
    br, pg, h = roller.ac(p, 'x', 'a9', ek=KAPI + "localStorage.setItem('krcKesSor', '1');"); pg.evaluate("sessionStorage.setItem('YENI', JSON.stringify({ ev: { t: 1798000900000, o: ['bugun', 'kos', 'pay'] } }))"); yenile(pg); HAL = "[...document.querySelectorAll('#hFeed .gH')].map(e => e.dataset.ev).join()"
    esit('eski seçim', pg.evaluate(HAL), 'talep,kos,oyun,notes,pay'); pg.evaluate('__G.oturumAc()'); olsun(pg, "() => %s === 'kos,pay'" % HAL, 'yeni seçimin görünmesi'); esit('sorgular hâlâ bekliyor', pg.evaluate('window.__bitti'), 0)
    # sayfa yandan kayarken (son karelerde genişlik 799,99 ölçülür) yuvarlakların boyu değişmez
    pg.evaluate("__G.sorguAc()"); olsun(pg, '() => !window.__isle', 'sunucu yanıtlarının gelmesi'); dur(pg); BOY = "() => { const a = document.querySelector('#hFeed .gA'), h = document.querySelector('#hFeed .gHs'); return [a.style.width, a.style.height, h.style.width, h.style.getPropertyValue('--d')].join(); }"; b0 = pg.evaluate(BOY); dar = 0
    for x in (-.0163884, -.0702832, .0165842, -.0331, .0047, -.0021):
        w = pg.evaluate("x => { const f = document.getElementById('hFeed'); f.style.transform = `translateX(${x}px)`; const w = f.querySelector('.gun').getBoundingClientRect().width; window.dispatchEvent(new Event('resize')); return w; }", x); pg.wait_for_timeout(180); dur(pg); dar += w < 800; esit(('kayarken boy', x, w), pg.evaluate(BOY), b0)   # süre gerekli: boyut 120 ms sonra yeniden hesaplanır
    hepsi += h; br.close(); print('kayma ölçümü:', dar, 'karede 800’den dar')
print('acilis ok errors:', hepsi); assert not hepsi, hepsi
