"""Oyunlarım testleri.
  oyun_test.py kontrol          her oyundan yüzlerce soru üretir, cevaplarını bağımsız hesaplayıp karşılaştırır (oyun_kontrol.js)
  oyun_test.py oyna g5 [g6 …]   oyunları tarayıcıda baştan sona oynar: bir yanlış, gerisi doğru; takılma, hata, taşma arar
  oyun_test.py karsi [7 …]      Ali Hoca'yı Yen ve Düello: soruların doğruluğu, bütün üniteler baştan sona
  oyun_test.py macera           Macera Haritası, Karakterim ve Günün 5 Sorusu: harita düzeni, yıldızla açılan süsler, günlük sorular, gün serisi
  oyun_test.py su               Su balonu: çözümü ve düğmeyi örtmüyor mu, sıradaki soruya kalıyor mu, soruların sırasını bozuyor mu, sessizde ve “hareketi azalt”ta nasıl
  oyun_test.py ozel             Küp Açınımı “Açınımı gör” penceresi, Asal Kırıcı ağacı, balon hızları, Hacim Merdiveni'nde cevap yazma, yeniden oynayınca aynı soruların gelmemesi
Ortam: ADET (kontrolde seviye başına soru), VW, VH, CS (ekran boyu, dark/light)"""
import os, sys, time, pathlib
from bekle import ZAMAN, dur, olsun
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
LAUNCH = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
CT = {'.webp': 'image/webp', '.mp3': 'audio/mpeg', '.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html'}
JS = ['oyun', 'motor', 'motor2', 'motor3', 'sekil', 'g5', 'g6', 'g7', 'g8', 'su', 'karsi', 'karakter', 'macera']
SAYFA = '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="app.css"><link rel="stylesheet" href="oyun/oyun.css"></head><body><div id="L" class="kosBox no-math"></div>' + ''.join(f'<script src="oyun/{x}.js"></script>' for x in JS) + '</body></html>'

def serve(r):
    u = r.request.url.split('?')[0].replace('http://o.test/', '')
    if not u: return r.fulfill(status=200, content_type='text/html', body=SAYFA)
    f = ROOT / u
    r.fulfill(status=200, content_type=CT.get(f.suffix, 'application/octet-stream'), body=f.read_bytes()) if f.is_file() else r.fulfill(status=404, body='')

TASMA = """() => { const R = document.querySelector('.oyPlay'), o = []; if (!R) return ['ekran yok']; const M = R.querySelector('.oyMain'); if (!M) return o; if (M.classList.contains('shake')) return o; if (R.scrollWidth > innerWidth + 1) o.push('yatay taşma ' + R.scrollWidth); const mr = M.getBoundingClientRect(); if (mr.bottom > innerHeight + 1) o.push('alt taşma ' + Math.round(mr.bottom)); if (/undefined|NaN|\\[object/.test(R.textContent)) o.push('bozuk metin'); const kk = [...R.querySelectorAll('.kk, .fr, .ov')].find(e => e.getBoundingClientRect().height > 4 * parseFloat(getComputedStyle(e).fontSize)); if (kk) o.push('dağılmış ' + kk.className + ' ' + Math.round(kk.getBoundingClientRect().height)); return o; }"""

# karşılaşma ve günün soruları ekranı: taşma, ekran dışında kalan düğme, okunmayan şekil yazısı
BAK = """() => { const R = document.querySelector('.oyPlay'), o = [], gor = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; if (R.scrollHeight > R.clientHeight + 1 || R.scrollWidth > R.clientWidth + 1) o.push('taşma ' + [R.scrollHeight - R.clientHeight, R.scrollWidth - R.clientWidth]); if (/undefined|NaN/.test(R.textContent)) o.push('bozuk metin');
  for (const b of R.querySelectorAll('.oyOp, .btn, .ptBal, .oyQ, .dlB, .dlT')) { if (!gor(b)) continue; const r = b.getBoundingClientRect(); if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) { o.push('ekran dışında ' + b.className + ' ' + b.textContent.slice(0, 20)); break; } if (!b.matches('.dlB, .dlT') && b.scrollWidth > b.clientWidth + 2) { o.push('yazı sığmıyor ' + b.textContent.slice(0, 24)); break; } }
  for (const e of R.querySelectorAll('.krF svg')) { const v = e.viewBox.baseVal, k = e.getBoundingClientRect().width / v.width, t = [...e.querySelectorAll('text')].find(t => t.textContent.trim() && parseFloat(getComputedStyle(t).fontSize) * k < 6.8); if (t) { o.push('okunmayan yazı ' + t.textContent + ' ' + (parseFloat(getComputedStyle(t).fontSize) * k).toFixed(1)); break; } }
  const kk = R.querySelectorAll('.dlY'); kk.forEach((y, i) => { if (y.scrollHeight > y.clientHeight + 1) o.push(i + '. taraf taşıyor ' + (y.scrollHeight - y.clientHeight)); }); return o; }"""

# yanlıştan sonra çözüm: 1 kartın altında (soru görünür), 0 yer yok, üstüne biniyor; −1 yer varmış gibi yapıp üst üste binmiş
USTUNE = "() => { const R = document.querySelector('.oyPlay'), a = R.querySelector('.ptQ').getBoundingClientRect(), b = R.querySelector('.oyFb').getBoundingClientRect(); return !R.classList.contains('ak') ? 0 : a.bottom <= b.top + 1 && b.bottom <= innerHeight + 1 ? 1 : -1; }"

mod, on = sys.argv[1], sys.argv[2:]
hata, js = [], []
with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH, args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': int(os.environ.get('VW', 390)), 'height': int(os.environ.get('VH', 760))}, has_touch=True, color_scheme=os.environ.get('CS', 'light'))
    pg.set_default_timeout(0)
    pg.on('pageerror', lambda e: js.append(str(e)))
    pg.route('**/*', lambda r: r.fulfill(status=200, body='')); pg.route('http://o.test/**', serve)
    # geri bildirim beklemeleri kısalsın diye zamanlayıcılar 8 kat hızlı
    if mod in ('oyna', 'karsi'): pg.add_init_script("{ const s = window.setTimeout.bind(window); window.setTimeout = (f, t, ...a) => s(f, (t || 0) / 8, ...a); try { localStorage.setItem('krcOyun', '{\"s\":{},\"mute\":1}'); } catch (e) {} }")
    if mod == 'ozel': pg.add_init_script(ZAMAN)
    if mod == 'macera': pg.add_init_script("{ const s = window.setTimeout.bind(window); window.setTimeout = (f, t, ...a) => s(f, (t || 0) / 8, ...a); }")
    pg.goto('http://o.test/'); olsun(pg, '() => window.KRCOyun && KRCOyun.games.length > 0', 'oyunların yüklenmesi', sure=20000)
    n = pg.evaluate('KRCOyun.games.length')
    def bak(ad):
        for o in pg.evaluate(BAK): hata.append(f'{ad}: {o}')
    # su balonunun kısa sarsıntısı sürerken yer ölçülmez
    sars = lambda: pg.wait_for_function("() => !document.getAnimations().some(a => a.id === 'salla')")
    if mod == 'ozel':
        pg.set_default_timeout(15000)
        def kontrol(k, ad):
            if not k: hata.append(ad)
        # Küp Açınımı: yanlışta “Açınımı gör”; pencere açılır, küp katlanır, kapanınca aynı soruda kalır; doğruda düğme yok
        for lv in range(3):
            pg.evaluate("l => { KRCOyun.close(); KRCOyun.open('g7-acinim', l); KRCOyun._t.S.cur.auto(false); }", lv); pg.wait_for_selector('.oyFb.sc .ekb'); pg.click('.oyFb .ekb'); pg.wait_for_selector('.oyPenI .ks')
            pg.screenshot(path=str(ROOT / f'tests/out/acinim{lv}a.png')) if (ROOT / 'tests/out').is_dir() else None
            pg.wait_for_function("+getComputedStyle(document.querySelector('.ks')).getPropertyValue('--f') === 1", timeout=8000); dur(pg)
            if (ROOT / 'tests/out').is_dir(): pg.screenshot(path=str(ROOT / f'tests/out/acinim{lv}b.png'))
            d = pg.evaluate("() => { const P = document.querySelector('.oyPenI'), r = P.getBoundingClientRect(), b = P.querySelector('[data-kat]').getBoundingClientRect(), k = document.querySelector('.ks').getBoundingClientRect(), y = [...P.querySelectorAll('.ky>span')].map(e => e.getBoundingClientRect()); return [y.length, P.scrollWidth <= P.clientWidth + 1 && P.scrollHeight <= P.clientHeight + 1, b.bottom <= innerHeight, y.every(q => q.left >= k.left - 1 && q.right <= k.right + 1 && q.top >= k.top - 1 && q.bottom <= k.bottom + 1), P.querySelector('.kn').textContent]; }"); print('açınım', lv, d); kontrol(d[0] == 6 and d[1] and d[2] and d[3], f'açınım penceresi {lv}: {d}')
            i = pg.evaluate("KRCOyun._t.S.i"); pg.keyboard.press('Escape'); pg.wait_for_selector('.oyPen', state='detached'); kontrol( pg.evaluate("KRCOyun._t.S.i") == i and pg.is_visible('.oyFb.sc .ekb') and pg.evaluate("KRCOyun._t.scr") == 'play', f'pencere kapanışı {lv}')
            pg.click('.oyFb .btn:not(.ekb)'); olsun(pg, 'i => KRCOyun._t.S.i === i', f'sonraki soru {lv}', i + 1)
            pg.evaluate("KRCOyun._t.S.cur.auto(true)"); pg.wait_for_selector('.oyFb.good'); kontrol(pg.query_selector('.oyFb .ekb') is None, 'doğruda düğme çıktı')
        # 210 bütün çekiçlere bölünür: yanlış cevap yalnız 'Bu sayı asal' düğmesidir
        pg.evaluate("() => { KRCOyun.close(); const g = KRCOyun.games.find(x => x.id === 'g6-asal'); window.__gen = g.gen; g.gen = (lv, i) => { let t; do t = window.__gen(lv, i); while (t.asal); return Object.assign({}, t, { k: 'n210' + i, n: [210], ps: [2, 3, 5, 7], agac: 4 }); }; KRCOyun.open('g6-asal', 1); }"); pg.wait_for_selector('.oyHam button')
        c = pg.evaluate("KRCOyun._t.S.lives"); pg.evaluate("KRCOyun._t.S.cur.auto(false)"); pg.wait_for_selector('.oyFb'); s = pg.evaluate("[KRCOyun._t.S.lives, document.querySelector('.oyFb').textContent]"); print('210', c, s); kontrol(s[0] == c - 1 and 'asal değil' in s[1], f'210 yanlış cevap: {s}'); pg.evaluate("KRCOyun.games.find(x => x.id === 'g6-asal').gen = window.__gen")
        # Asal Kırıcı: her doğru vuruşta ağaç dallanır, uçlar asal olunca biter, yanlışta dallanmaz, ağaç ekrana sığar
        for lv in range(3):
            pg.evaluate("l => { KRCOyun.close(); KRCOyun.open('g6-asal', l); }", lv); pg.wait_for_selector('.oyHam button'); t = pg.evaluate("KRCOyun._t.S.t"); n = t['n'][0]; car = []; k = n
            for p in t['ps']:
                while k % p == 0: car.append(p); k //= p
            kot = [p for p in t['ps'] if n % p]
            if kot: pg.click(f'.oyHam button[aria-label="{kot[0]} ile böl"]'); pg.wait_for_selector('.oyFb .btn'); kontrol(pg.evaluate("document.querySelectorAll('.agA').length") == 0, 'yanlış çarpanda dallandı'); pg.click('.oyFb .btn'); pg.wait_for_function("!document.querySelector('.oyHam .yanlis')"); dur(pg)
            for j, p in enumerate(car[:-1]):
                pg.click(f'.oyHam button[aria-label="{p} ile böl"]'); olsun(pg, 'j => document.querySelectorAll(".agA").length > j', f'ağacın dallanması {n} {j}', j); s = pg.evaluate("() => [document.querySelectorAll('.agA').length, document.querySelectorAll('.ag.son').length]"); son = j == len(car) - 2; kontrol(s == [j + 1 + (1 if son else 0), 0 if son else 1], f'ağaç adımı {n} {j}: {s}')
                if j == 0 and (ROOT / 'tests/out').is_dir(): dur(pg); pg.screenshot(path=str(ROOT / f'tests/out/agac{lv}a.png'))
            pg.wait_for_selector('.oyFb.good'); dur(pg); uc = pg.evaluate("[...document.querySelectorAll('.agA + text')].map(e => +e.textContent).sort((a, b) => a - b)"); kontrol(uc == sorted(car) and pg.query_selector('.oyFb.good') is not None, f'ağaç sonu {n}: {uc}')
            d = pg.evaluate("() => { const s = document.querySelector('.oyS').getBoundingClientRect(), g = [...document.querySelectorAll('.ag,.oyLad p')].map(e => e.getBoundingClientRect()); return [g.every(r => r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1), Math.round(g[0].height)]; }"); print('ağaç', n, uc, d); kontrol(d[0] and d[1] >= 24, f'ağaç sığmıyor {d}'); kontrol(len(set(pg.evaluate("[...document.querySelectorAll('.oyHam button')].map(b => Math.round(b.getBoundingClientRect().top))"))) == 1, 'çekiçler tek sırada değil')
            kontrol(pg.evaluate("() => { const f = document.querySelector('.oyFb').getBoundingClientRect(); return [...document.querySelectorAll('.ag')].every(e => { const r = e.getBoundingClientRect(); return r.bottom <= f.top + 1 || r.left >= f.right - 1; }); }"), 'sonuç kutusu ağacı örtüyor')
            if (ROOT / 'tests/out').is_dir(): pg.screenshot(path=str(ROOT / f'tests/out/agac{lv}b.png'))
        # Bölen Balonları: kolay aynı, orta yavaş, zor en yavaş
        bl = pg.evaluate("() => [0, 1, 2].map(l => { const o = new Set(); let t; for (let k = 0; k < 40; k++) { KRCOyun.close(); KRCOyun.open('g6-balon', l); t = KRCOyun._t.S.t; KRCOyun._t.S.kr.forEach(x => o.add(String(x))); } return [t.sure, t.ara, [...o].sort().join()]; })"); print('balon', bl); kontrol(bl == [[8200, 900, '10,2,5'], [12000, 1600, '3,4,6,9'], [15000, 2100, '29,39,45']], f'balon ayarı {bl}')
        # Penaltı Deneyi: her dokunuşta bir atış; hızlı dokunuşta atış kaybolmaz; bitince soru gelir; ekrana sığar
        for i in range(4):
            pg.evaluate("i => { KRCOyun.close(); KRCOyun.open('g6-deney', 0); KRCOyun._t.git(i); }", i); olsun(pg, 'i => KRCOyun._t.S.i === i && document.querySelector(".oyRow .btn")', 'sorunun gelmesi', i); t = pg.evaluate("KRCOyun._t.S.t")
            for k in range(3): pg.click('.oyRow .btn >> nth=0')
            olsun(pg, "() => /^3 atış/.test(document.querySelector('.pnY').innerText)", 'üç şutun sayılması'); y = pg.inner_text('.pnY'); g = sum(t['at'][:3]); kontrol(y == f'3 atış · {g} gol · {3 - g} kurtarış', f'üç hızlı şut: {y}'); png = (ROOT / 'tests/out').is_dir()
            if png: pg.screenshot(path=str(ROOT / f'tests/out/pen{i}a.png'))
            if i % 2: pg.click('.oyRow .btn >> nth=1')
            else:
                for k in range(t['N'] - 3): pg.click('.oyRow .btn >> nth=0')
            pg.wait_for_selector('.oyOpts'); dur(pg); d = pg.evaluate("() => { const s = document.querySelector('.oyS').getBoundingClientRect(), r = [...document.querySelectorAll('.pnR,.pnY,.pnS svg')].map(e => e.getBoundingClientRect()), c = [...document.querySelectorAll('.oyOp')].map(e => e.getBoundingClientRect()); return [r.every(q => q.top >= s.top - 1 && q.bottom <= s.bottom + 1 && q.left >= s.left - 1 && q.right <= s.right + 1) && c.every(q => q.bottom <= innerHeight), Math.round(r[0].height), document.querySelectorAll('.pnR .gol').length, document.querySelector('.oyQ').innerText]; }"); print('penaltı', i, d); kontrol(d[0] and d[1] >= 70 and d[2] == t['f'] and f"{t['f']} gol" in d[3], f'penaltı ekranı {d}')
            if png: pg.screenshot(path=str(ROOT / f'tests/out/pen{i}b.png'))
        for i in (0, 3):
            pg.evaluate("i => { KRCOyun.close(); KRCOyun.open('g6-deney', 1); KRCOyun._t.git(i); }", i); pg.wait_for_selector('.oyOp'); dur(pg); d = pg.evaluate("() => { const o = [...document.querySelectorAll('.oyOp')].map(e => [e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1, e.getBoundingClientRect().bottom <= innerHeight]); return [o.flat().every(Boolean), Math.round(document.querySelector('.oyS svg').getBoundingClientRect().height)]; }"); print('kim atsın', i, d); kontrol(d[0] and d[1] >= 70, f'kim atsın {d}')
            if (ROOT / 'tests/out').is_dir(): pg.screenshot(path=str(ROOT / f'tests/out/kim{i}a.png')); pg.evaluate("KRCOyun._t.S.cur.auto(false)"); pg.wait_for_selector('.oyFb'); dur(pg); pg.screenshot(path=str(ROOT / f'tests/out/kim{i}b.png'))
        # Hacim Merdiveni zor: 8 sorunun 4'ü yazmalı; eşdeğer yazılışlar kabul, yanlış reddedilir
        pg.evaluate("() => { KRCOyun.close(); KRCOyun.open('g7-hacim', 2); }"); tur = []
        for i in range(8):
            pg.evaluate("i => KRCOyun._t.git(i)", i); olsun(pg, 'i => KRCOyun._t.S.i === i', 'sorunun gelmesi', i); tur.append(pg.query_selector('.oyPad.dort') is not None)
        pg.evaluate("() => KRCOyun._t.git(1)"); pg.wait_for_selector('.oyPad.dort'); tas = pg.evaluate("() => [...document.querySelectorAll('.oyPad.dort button')].filter(b => { const r = document.createRange(); r.selectNodeContents(b); const q = r.getBoundingClientRect(), k = b.getBoundingClientRect(); return q.left < k.left || q.right > k.right; }).map(b => b.textContent)"); kontrol(not tas, f'tuştan taşan yazı {tas}')
        kontrol(tur == [False, True, True, False] * 2, f'yazmalı sorular {tur}')
        for ek, bek in [('', 'good'), ('0', 'bosluk'), ('5', 'bad')]:
            pg.evaluate("() => KRCOyun._t.git(1)"); pg.wait_for_selector('.oyPad.dort'); c = pg.evaluate("() => KRCOyun.H.onluk(KRCOyun._t.S.t.m, KRCOyun._t.S.t.ee + (KRCOyun._t.S.t.j - KRCOyun._t.S.t.i) * 3).replace(/[^\\d,]/g, '')")
            if bek == 'bosluk': c = c + '0' if ',' in c else c + ',0'; bek = 'good'
            else: c += ek
            for k in c: pg.click(f'.oyPad [data-k="{k}"]') if k != '.' else None
            if ek == '' and (ROOT / 'tests/out').is_dir(): pg.screenshot(path=str(ROOT / 'tests/out/oyunyaz.png'))
            pg.click('.oyPad .ac'); pg.wait_for_selector('.oyFb.good, .oyFb.bad'); s = pg.evaluate("document.querySelector('.oyFb').className"); print('yazılan', c, s); kontrol(bek in s, f'yazılan {c}: {s}')
        if (ROOT / 'tests/out').is_dir(): dur(pg); pg.screenshot(path=str(ROOT / 'tests/out/oyunyanlis.png'))
        # aynı oyun yeniden açılınca aynı sorular gelmemeli; sayfa kapanıp açılsa da hatırlanır
        OYNA = """([id, lv]) => { KRCOyun.close(); KRCOyun.open(id, lv); const T = KRCOyun._t, L = []; for (let i = 0; i < T.S.n; i++) { if (i) T.git(i); L.push(String(T.S.t.k || T.S.t.q)); } KRCOyun.close(); return L; }"""
        pg.evaluate("localStorage.removeItem('krcGor')"); pg.reload(); olsun(pg, '() => window.KRCOyun && KRCOyun.games.length > 0', 'oyunların yüklenmesi', sure=20000)
        for id, lv, kac, en_az in [('g8-oznel', 0, 4, 32), ('g5-pizza', 0, 5, 40), ('g7-yardimci', 2, 3, 24), ('g8-ebobekok', 0, 3, 24), ('g5-sans', 1, 4, 30), ('g6-devir', 0, 2, 20)]:
            K = [k for _ in range(2) for k in pg.evaluate(OYNA, [id, lv])]
            pg.reload(); olsun(pg, '() => window.KRCOyun && KRCOyun.games.length > 0', 'oyunların yeniden yüklenmesi', sure=20000)
            K += [k for _ in range(kac - 2) for k in pg.evaluate(OYNA, [id, lv])]; print('tekrar', id, len(K), 'soruda', len(set(K)), 'farklı'); kontrol(len(set(K)) >= en_az, f'{id}: {len(K)} soruda yalnız {len(set(K))} farklı soru')
        ilk, iki = pg.evaluate(OYNA, ['g6-dortgen', 1]), pg.evaluate(OYNA, ['g6-dortgen', 1]); tum = set(ilk) | set(iki); kontrol(len(set(iki)) == 6 and len(tum) == 7, f'havuz bitince en eski soru gelmeli: {ilk} / {iki}')
        kontrol(pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('krcGor'))).length") == 7, 'sorulan sorular kaydedilmemiş')
    elif mod == 'kontrol':
        if n != 112 or pg.evaluate('new Set(KRCOyun.games.map(g => g.id)).size') != n: hata.append(f'oyun sayısı {n}')
        pg.add_script_tag(path=str(ROOT / 'tests/oyun_kontrol.js'))
        top = 0
        for s in on or ['g5', 'g6', 'g7', 'g8']:
            r = pg.evaluate('([a, n]) => oyunKontrol(a, n)', [s, int(os.environ.get('ADET', 160))]); top += r['say']; hata += r['hata']
            for k, d in r['dag'].items():
                if sum(d) >= 200 and max(d) > sum(d) * 0.42: hata.append(f'{k}: doğru cevap hep aynı yerde {d}')
        # denetleyicinin kendisi çalışıyor mu: doğru şık kaydırılınca yakalamalı
        y = pg.evaluate("""() => ['g5-aci', 'g6-indirim', 'g7-oran', 'g8-pisagor', 'g8-silindir', 'g5-iddia', 'g5-cember', 'g6-iddia', 'g7-iddia', 'g7-ondalik', 'g7-problem', 'g7-kur', 'g7-adil', 'g8-iddia', 'g8-ikidogru', 'g8-algo', 'g8-yeterli'].filter(id => !oyunKontrol(id, 12, 3, t => t.opts ? Object.assign({}, t, { a: (t.a + 1) % t.opts.length }) : t).hata.length)""")
        if y: hata.append('denetleyici bozuk cevabı kaçırdı: ' + ', '.join(y))
        print('denetlenen soru', top)
    elif mod == 'karsi':
        # Ali Hoca'yı Yen ve Düello: sorular bağımsız denetlenir, sonra her ünite baştan sona oynanır (sığıyor mu, şekildeki yazı okunuyor mu)
        pg.add_script_tag(path=str(ROOT / 'tests/oyun_kontrol.js')); r = pg.evaluate('n => karsiKontrol(n)', int(os.environ.get('ADET', 40))); hata += r['hata']; print('denetlenen soru', r['say'], 'şıklara dağılım', r['dag'], 'en az çeşit', sorted(r['fark'].items(), key=lambda x: x[1])[:6])
        if max(r['dag']) > sum(r['dag']) * 0.34: hata.append(f"doğru cevap hep aynı yerde {r['dag']}")
        for k, v in r['fark'].items():
            if v < min(25, int(os.environ.get('ADET', 40)) * 0.6): hata.append(f'{k}: yalnız {v} farklı soru')
        T = pg.evaluate("[5, 6, 7, 8].flatMap(g => KRCOyun.T[g].map(t => [g, t.k]))"); print('ünite', len(T)); kontrol = lambda k, ad: None if k else hata.append(ad)
        T = [x for x in T if not on or any(f'{x[0]}{x[1]}'.startswith(o) for o in on)]; acikta = 0
        for g, k in T:
            pg.evaluate('([g, k]) => KRCOyun.patron(g, k)', [g, k]); bak(f'{g}{k} giriş'); pg.evaluate("document.querySelector('[data-kr=basla]').click()"); y = 0; son = time.time() + 30
            while time.time() < son:
                s = pg.evaluate("[KRCOyun._k.P.scr, KRCOyun._k.P.kilit, KRCOyun._k.P.n, KRCOyun._k.P.can, KRCOyun._k.P.ben]")
                if s[0] != 'oyun': break
                if s[1]: pg.wait_for_timeout(15); continue
                if not y or s[2] > y: y = s[2]; bak(f'{g}{k} soru {y}')
                if s[2] == 2 and s[4] == 3: pg.evaluate("KRCOyun._k.cevap((KRCOyun._k.P.s.a + 1) % KRCOyun._k.P.s.opts.length)"); pg.wait_for_timeout(260); sars(); bak(f'{g}{k} yanlış'); a = pg.evaluate(USTUNE); acikta += a == 1; kontrol(a >= 0, f'{g}{k}: çözüm sorunun üstünde'); kontrol(pg.evaluate("KRCOyun._k.P.can") == s[3], 'yanlışta can azaldı'); pg.evaluate("document.querySelector('.oyFb .btn').click()")
                else: pg.evaluate("KRCOyun._k.cevap(KRCOyun._k.P.s.a)")
                pg.wait_for_timeout(20)
            for _ in range(80):
                if pg.evaluate("KRCOyun._k.P.scr") == 'son': break
                pg.wait_for_timeout(15)
            s = pg.evaluate("[KRCOyun._k.P.scr, KRCOyun._k.P.can, KRCOyun._k.P.ben, KRCOyun._k.P.y]"); kontrol(s == ['son', 0, 2, 1], f'{g}{k} yenme {s}'); bak(f'{g}{k} son'); pg.evaluate('KRCOyun.close()')
            kontrol(pg.evaluate("a => (JSON.parse(localStorage.getItem('krcOyun')).kupa || {})[a]", f'{g}-{k}') == 2, f'{g}{k} kupası kaydedilmemiş')
            pg.evaluate('([g, k]) => KRCOyun.duello(g, k)', [g, k]); bak(f'{g}{k} düello giriş'); pg.evaluate("document.querySelector('[data-dl=basla]').click()"); y = -1
            for _ in range(900):
                s = pg.evaluate("[KRCOyun._k.D.scr, KRCOyun._k.D.kilit, KRCOyun._k.D.i, KRCOyun._k.D.p[0], KRCOyun._k.D.p[1]]")
                if s[0] == 'son': break
                if s[0] == 'say' or s[1]: pg.evaluate('KRCOyun._k.dGec()'); pg.wait_for_timeout(8); continue
                if s[2] > y:
                    y = s[2]; bak(f'{g}{k} düello {y + 1}')
                    if y == 0:
                        n = pg.evaluate("() => { const K = KRCOyun._k, a = K.D.s.a, L = K.D.s.opts.length; K.dCevap(0, (a + 1) % L); K.dCevap(0, a); return [K.D.p[0], K.D.don[0], document.querySelectorAll('.dlN.islak').length]; }"); kontrol(n == [0, 1, 1], f'{g}{k} bekleyen oyuncu cevap verebildi {n}'); sars(); bak(f'{g}{k} ıslanma')
                pg.evaluate("i => KRCOyun._k.dCevap(i % 3 ? 1 : 0, KRCOyun._k.D.s.a)", s[2] + 1)
                if s[2] == 0: bak(f'{g}{k} düello sonuç')
            s = pg.evaluate("[KRCOyun._k.D.scr, KRCOyun._k.D.p[0] + KRCOyun._k.D.p[1]]"); kontrol(s == ['son', 10], f'{g}{k} düello bitmedi {s}'); bak(f'{g}{k} düello son'); pg.evaluate('KRCOyun.close()')
            if js: hata.append(f'{g}{k} JS: ' + js[0][:200]); js.clear()
        print('çözümü sorunun altında duran', acikta, '/', len(T)); kontrol(pg.viewport_size['height'] < 700 or pg.viewport_size['width'] > pg.viewport_size['height'] or acikta > len(T) * 0.4, f'dikey ekranda çözüm hep sorunun üstüne biniyor ({acikta})')
        # seçim düğmesi, geri tuşu, rövanş ve kaybetme
        pg.evaluate("() => { const e = document.getElementById('L'); e.className = 'oyWrap'; KRCOyun.mount(e); }"); pg.click('[data-oyk="2"]'); kontrol(pg.evaluate("[document.querySelectorAll('[data-oyd]').length === KRCOyun.T[KRCOyun.ozet().g].length + 1, !document.querySelector('[data-oy]')]") == [True, True], 'İki Kişilik listesi'); pg.click('[data-oyd="*"]'); kontrol(pg.evaluate("KRCOyun._k.D.k") == '*', 'karışık düello açılmadı')
        pg.fill('[data-ad="0"]', 'Defne <b>'); pg.click('.dlP.p1 .dlS'); pg.click('[data-dl=basla]'); pg.wait_for_function("KRCOyun._k.D.scr === 'oyun'"); kontrol(pg.evaluate("document.querySelector('.dlB b').textContent") == 'Defne <b>', 'oyuncu adı'); pg.evaluate('history.back()'); pg.wait_for_function("KRCOyun._k.D.scr === 'giris'"); pg.evaluate('history.back()'); pg.wait_for_function("!document.querySelector('.oyPlay')")
        pg.click('[data-oyk="1"]'); kontrol(pg.evaluate("document.querySelectorAll('[data-oyp]').length === KRCOyun.T[KRCOyun.ozet().g].length"), 'ünite kartları'); pg.locator('[data-oyp]').first.click(); pg.click('[data-kr=basla]')
        for _ in range(3): pg.wait_for_function("KRCOyun._k.P.scr === 'oyun' && !KRCOyun._k.P.kilit"); pg.evaluate("KRCOyun._k.cevap((KRCOyun._k.P.s.a + 1) % KRCOyun._k.P.s.opts.length)"); pg.click('.oyFb .btn')
        pg.wait_for_function("KRCOyun._k.P.scr === 'son'"); kontrol('Canı Kaldı' in pg.inner_text('.ptK h2'), 'kaybetme ekranı'); pg.click('[data-kr=kupa]'); kontrol(pg.evaluate("document.querySelectorAll('.kpL > div').length === KRCOyun.T[KRCOyun._k.P.g].length"), 'kupa penceresi'); pg.keyboard.press('Escape'); pg.click('[data-kr=don]'); pg.wait_for_function("!document.querySelector('.oyPlay')")
    elif mod == 'su':
        pg.set_default_timeout(15000); kontrol = lambda k, ad: None if k else hata.append(ad)
        # gösteri bitene kadar her karede: kutu, düğme, balon, su, Ali Hoca. ms verilirse o anda işi yapar ve kalan süreyi de izler
        IZLE = """([js, ms, js2]) => new Promise(ok => { const R = () => document.querySelector('.oyPlay'), $ = s => R() && R().querySelector(s), K = [], t0 = performance.now(); let iki = 0; (0, eval)(js);
          const f = () => { const t = performance.now() - t0; if (ms && t >= ms && !iki) { iki = 1; (0, eval)(js2); } if (!R()) return ok(K); const k = { t, n: KRCOyun.su.suren, iki, tas: R().scrollHeight - R().clientHeight, bos: R().querySelectorAll('.ptC i.bos').length, im: $('.ptS .ptA') ? getComputedStyle($('.ptS .ptA')).visibility : '', yuz: (e => e ? e.getAttribute('src').replace(/^.*ali-?|\\.webp$/g, '') : '-')($('.ptS .ptA')), titre: !!$('.ptS .ptA.usu') && getComputedStyle($('.ptS .ptA')).animationName.includes('ptT'), kova: !!$('.suV'), yari: [...R().querySelectorAll('.dlY')].map(y => !!y.querySelector('.su')).join(), sars: document.getAnimations().some(a => a.id === 'salla') };
            const b = $('.oyFb.sc .btn'), F = $('.oyFb.sc .oyFbI'); if (F) { const r = F.getBoundingClientRect(); k.kutu = r.top; } if (b) { const r = b.getBoundingClientRect(), y = r.top + r.height / 2; if (y < innerHeight - 2) { const e = document.elementFromPoint(r.left + r.width / 2, y); k.dug = !!e && e.closest('.btn') === b; } }
            const gor = e => !!e && +getComputedStyle(e).opacity > .5, B = $('.su .suB'), L = $('.su img'), A = $('.suA img[src*=ali]'); if (gor(B)) { const r = B.getBoundingClientRect(); k.b = [r.left + r.width / 2, r.top + r.height / 2, r.width]; } if (L) { const r = L.getBoundingClientRect(); k.l = [r.left + r.width / 2, r.top + r.height / 2, r.width, +getComputedStyle(L).opacity]; } if (A && getComputedStyle(A.parentElement).visibility !== 'hidden') { k.ali = A.getBoundingClientRect().top; k.catik = A.src.includes('ali-catik'); } k.el = gor($('.suA .suB')); k.don = document.querySelectorAll('.su,.suA').length; K.push(k);
            if (t > 4200 || (t > 700 && !k.n && !k.don)) ok(K); else requestAnimationFrame(f); }; requestAnimationFrame(f); })"""
        izle = lambda js, ms=0, js2='': pg.evaluate(IZLE, [js, ms, js2]); en = lambda K, a, i: max((k[a][i] for k in K if k.get(a)), default=0); W, H = pg.viewport_size['width'], pg.viewport_size['height']
        # ses: çalınan parçalar sayılır
        pg.evaluate("() => { window.__cal = []; const s = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { __cal.push(a[1]); return s.apply(this, a); }; }"); cal = lambda: pg.evaluate("__cal.splice(0)")
        def oyun_ac(id='g8-denklem'): pg.evaluate("id => { KRCOyun.close(); KRCOyun.open(id); }", id); pg.click('.oyLv[data-lv="0"]'); pg.wait_for_function("() => !!KRCOyun._t.S.cur")
        # --- sıradan oyun: Ali Hoca kutunun arkasından çıkar, balon büyüyerek gelir, su belirir; düğme hep basılabilir, sonunda iz kalmaz
        oyun_ac(); olsun(pg, "() => performance.getEntriesByType('resource').some(e => /su\\.mp3/.test(e.name) && e.responseEnd)", 'su sesinin gelmesi'); pg.wait_for_timeout(300)
        K = izle('KRCOyun._t.S.cur.auto(false)'); kontrol(cal() == [0], 'balonun sesi'); kontrol(all(k['dug'] for k in K if 'dug' in k) and sum('dug' in k for k in K) > 20, 'su varken düğmeye basılamıyor'); kontrol(en(K, 'b', 2) > min(W, H) * .3 and en(K, 'l', 3) > .95 and en(K, 'l', 2) > min(W, H), f"balon ya da su küçük {en(K, 'b', 2)} {en(K, 'l', 2)}")
        kt = min(k['kutu'] for k in K if 'kutu' in k); kontrol(min((k['ali'] for k in K if 'ali' in k), default=H) < kt - 60, 'Ali Hoca kutunun arkasından çıkmıyor'); kontrol(all(k['catik'] for k in K if 'ali' in k), 'yanlışta kaşlar çatık değil'); kontrol(sum(k['el'] for k in K) > 8 and not any(k['el'] and 'b' in k for k in K), 'balon önce elde, sonra havada olmalı'); kontrol(max(k['tas'] for k in K) <= 1, 'sarsıntı sayfayı uzatıyor'); kontrol(any(k['sars'] for k in K), 'sarsıntı yok'); kontrol(K[-1]['don'] == 0 and K[-1]['t'] < 3600, f"su ekranda kaldı {K[-1]}")
        # --- balon avucun içinde (parmaklar önünde) durur ve tam avuçtan kopar: bırakma anının hemen öncesi ile sonrası karşılaştırılır
        KOP = """() => { const R = KRCOyun.kok(), $ = s => document.querySelector(s), m = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; }, o = e => +getComputedStyle(e).opacity; KRCOyun.su.bitir(true); KRCOyun.su.ekran(R, $('.oyFb'), $('.ptS .ptA')); const B = $('.su .suB'), t = Math.max(...B.getAnimations().map(a => a.effect.getTiming().delay)), A = document.getAnimations().filter(a => a.effect.target.closest('.su,.suA')), git = x => A.forEach(a => { a.pause(); a.currentTime = x; });
          git(t - .4); const E = $('.suA .suB'), a = m(E), elde = [o(E), o(E.nextElementSibling), o(B)]; git(t + 1.2); const b = m(B), hava = [o(E), o(E.nextElementSibling), o(B)]; KRCOyun.su.bitir(true); return [Math.hypot(a[0] - b[0], a[1] - b[1]), Math.abs(a[2] - b[2]) / a[2], elde.join(), hava.join()]; }"""
        def kop(ad): k = pg.evaluate(KOP); kontrol(k[0] < 4 and k[1] < .08 and k[2:] == ['1,1,0', '0,0,1'], f'{ad}: balon avuçtan kopmuyor {k}')
        oyun_ac('g7-oran'); pg.evaluate('KRCOyun._t.S.cur.auto(false)'); pg.wait_for_selector('.oyFb.bad'); kop('oyun')
        # --- su akarken Anladım, Devam: sıradaki soruda su yok
        oyun_ac('g7-oran'); K = izle('KRCOyun._t.S.cur.auto(false)', 1250, "document.querySelector('.oyFb .btn').click()"); d = [k for k in K if k['iki']]; kontrol(any(k['n'] for k in K) and d and d[0]['n'] <= 1 and d[-1]['don'] == 0 and d[-1]['t'] < 1900, f'sıradaki soruda su kaldı {d[-1:]}'); cal()
        oyun_ac('g7-oran'); K = izle('KRCOyun._t.S.cur.auto(false)', 200, "document.querySelector('.oyFb .btn').click()"); pg.wait_for_timeout(700); kontrol(cal() == [] and not pg.query_selector('.su'), 'vazgeçilen balon yine de patladı')
        # --- balon havadayken oyundan çıkmak
        oyun_ac(); izle('KRCOyun._t.S.cur.auto(false)', 700, 'KRCOyun.close()'); pg.wait_for_timeout(500); kontrol(cal() == [] and pg.evaluate('KRCOyun.su.suren') == 0, 'çıkınca balon sürüyor')
        # --- soruların rastgeleliği: gösteri sürerken de aynı sıra
        oyun_ac(); r = pg.evaluate("async () => { const U = KRCOyun.U, al = () => [U.rnd(), U.rnd(), U.rnd()].join(); U.seed(9); const a = al(); U.seed(9); KRCOyun.su.ekran(KRCOyun.kok(), document.querySelector('.oyFb')); await new Promise(o => setTimeout(o, 1300)); const b = al(); U.seed(null); return a === b; }"); kontrol(r, 'su balonu soruların sırasını değiştiriyor'); cal()
        # --- Ali Hoca'yı Yen: öğrencinin balonu şıktan kalkar, Ali Hoca'ya varınca can düşer; üçüncü doğruda kova; yanlışta Ali Hoca atar
        def patron(): pg.evaluate("() => { KRCOyun.close(); KRCOyun.U.seed(5); KRCOyun.patron(7, 's1'); }"); pg.click('[data-kr=basla]'); pg.wait_for_function("() => KRCOyun._k.P.s && !KRCOyun._k.P.kilit")
        CEVAP = "(() => { const K = KRCOyun._k; K.cevap((K.P.s.a + %d) %% K.P.s.opts.length); })()"; bekle = lambda: pg.wait_for_function("() => !KRCOyun._k.P.kilit && !document.querySelector('.su')")
        patron(); q = pg.evaluate("() => { const r = document.querySelectorAll('.ptQ .oyOp')[KRCOyun._k.P.s.a].getBoundingClientRect(), a = document.querySelector('.ptS .ptA').getBoundingClientRect(); return [r.left + r.width / 2, r.top, a.left, a.right, a.top, a.bottom]; }"); K = izle(CEVAP % 0); B = [k for k in K if 'b' in k]
        kontrol(B and abs(B[0]['b'][0] - q[0]) < W * .2 and q[2] < B[-1]['b'][0] < q[3] and q[4] - 20 < B[-1]['b'][1] < q[5] and B[-1]['b'][2] < B[0]['b'][2] * .9, f'öğrencinin balonu Ali Hoca\'ya gitmiyor {B[:1]} {B[-1:]} {q}'); kontrol(all(k['bos'] == 0 for k in B) and [k['bos'] for k in K if k['bos']][:1] == [1], 'can balon varmadan düştü'); kontrol(all(k['yuz'] == '' for k in B) and all(k['yuz'] == 'usur' and k['titre'] for k in K if k['bos'] and k['n']), 'ıslanınca üşümüyor'); bekle(); kontrol(pg.get_attribute('.ptS .ptA', 'src') == 'oyun/ali.webp' and not pg.query_selector('.ptA.usu'), 'sıradaki soruda hâlâ üşüyor'); kontrol(cal() == [0], 'öğrencinin balonunun sesi')
        bekle(); izle(CEVAP % 0); bekle(); cal(); K = izle(CEVAP % 0); kontrol(any(k['kova'] for k in K) and max(k['bos'] for k in K) == 4 and cal() == [2], 'üçüncü doğruda kova'); bekle()
        K = izle(CEVAP % 1); kop('Ali Hoca\'yı Yen'); kontrol(all(k['dug'] for k in K if 'dug' in k) and en(K, 'b', 2) > min(W, H) * .3 and any(k['im'] == 'hidden' for k in K) and K[-1]['im'] == 'visible' and K[-1]['don'] == 0, 'Ali Hoca ekrana atıyor'); kontrol(all(k['yuz'] == 'catik' for k in K) and all(k['catik'] for k in K if 'ali' in k), 'yanlışta kaşlar çatık değil (Ali Hoca\'yı Yen)'); pg.click('.oyFb .btn'); bekle(); kontrol(pg.get_attribute('.ptS .ptA', 'src') == 'oyun/ali.webp', 'sıradaki soruda kaşlar hâlâ çatık')
        izle(CEVAP % 1, 150, "document.querySelector('.oyFb .btn').click()"); kontrol(pg.evaluate("getComputedStyle(document.querySelector('.ptS .ptA')).visibility") == 'visible', 'erken geçince Ali Hoca kayboldu'); cal()
        # --- Düello: yalnız yanlış yapanın yarısı ıslanır, öteki cevap verebilir
        for y in (0, 1):
            pg.evaluate("() => { KRCOyun.close(); KRCOyun.duello(7, 's1'); }"); pg.click('[data-dl=basla]'); pg.wait_for_function("() => KRCOyun._k.D.scr === 'oyun' && !KRCOyun._k.D.kilit"); D = "(() => { const K = KRCOyun._k; K.dCevap(%d, (K.D.s.a + %d) %% K.D.s.opts.length); })()"
            K = izle(D % (y, 1), 1000, D % (1 - y, 0)); kontrol({k['yari'] for k in K if k['n']} == {'true,false' if y == 0 else 'false,true'}, f"yanlış taraf ıslandı {y} {[k['yari'] for k in K][:3]}"); kontrol(pg.evaluate('KRCOyun._k.D.p.join()') == ('0,1' if y == 0 else '1,0') and K[-1]['don'] == 0, 'öteki oyuncu cevap veremedi'); cal()
        # --- sessizde ses yok; “hareketi azalt”: uçuş ve sarsıntı yok, can hemen düşer
        pg.evaluate('KRCOyun.kayit().mute = 1'); oyun_ac(); izle('KRCOyun._t.S.cur.auto(false)'); kontrol(cal() == [], 'sessizde ses çıktı'); pg.evaluate('KRCOyun.kayit().mute = 0')
        pg.emulate_media(reduced_motion='reduce'); oyun_ac(); K = izle('KRCOyun._t.S.cur.auto(false)'); kontrol(not any('b' in k or 'ali' in k or k['sars'] for k in K) and any('l' in k for k in K) and all(k['dug'] for k in K if 'dug' in k) and K[-1]['don'] == 0, 'hareketi azalt'); patron(); K = izle(CEVAP % 0); kontrol(K[0]['bos'] == 1 and not any('b' in k for k in K), 'hareketi azaltta can hemen düşmeli')
        pg.evaluate('KRCOyun.close()')
    elif mod == 'macera':
        pg.set_default_timeout(15000); kontrol = lambda k, ad: None if k else hata.append(ad)
        pg.add_script_tag(path=str(ROOT / 'tests/oyun_kontrol.js')); r = pg.evaluate('n => gunKontrol(n)', int(os.environ.get('ADET', 40))); hata += r['hata']; print('günün soruları', r['top'], 'şıklara dağılım', r['dag'], 'iki hafta içinde yinelenen', r['yinelenen'])
        kontrol(r['top'] > 0 and r['yinelenen'] < r['top'] * 0.05, f"günün soruları çok yineleniyor {r['yinelenen']}"); kontrol(max(r['dag']) < sum(r['dag']) * 0.34, f"doğru cevap hep aynı yerde {r['dag']}")
        KUR = "k => { const O = KRCOyun, s = O.kayit(), e = document.getElementById('L'); O.close(); Object.keys(s).forEach(x => delete s[x]); Object.assign(s, { s: {}, mute: 1 }, k); O.kaydet(); e.className = 'oyWrap'; O._t.setGrade(k.g || 5); O.mount(e); }"
        AL = "a => a.split('.').reduce((o, k) => (o || {})[k], JSON.parse(localStorage.getItem('krcOyun')))"; al = lambda a: pg.evaluate(AL, a); yazi = lambda s: ' '.join(pg.text_content(s).split())
        dursun = lambda: pg.wait_for_function("() => document.fonts.status === 'loaded' && !document.querySelector('.hrT').getAnimations().length")
        # --- harita: bütün oyunlar ve kupalar yerinde mi, üst üste binen ya da adadan taşan var mı, yol düğümlerin ortasından geçiyor mu, karakter sıradaki oyunda mı
        HRT = """() => { const o = [], O = KRCOyun, H = document.querySelector('.hr'), g = +H.dataset.g, m = r => [r.left + r.width / 2, r.top + r.height / 2], cak = (x, y) => x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1, sr = L => L.slice().sort().join();
          if (sr([...H.querySelectorAll('[data-oy]')].map(e => e.dataset.oy)) !== sr(O.games.filter(x => x.g === g).map(x => x.id))) o.push('haritada eksik ya da fazla oyun'); if ([...H.querySelectorAll('[data-oyp]')].map(e => e.dataset.oyp).join() !== O.T[g].map(t => t.k).join()) o.push('kupa durakları'); if (document.documentElement.scrollWidth > innerWidth + 1) o.push('yana taşma');
          const K = [...H.querySelectorAll('.hrN')].map(n => ({ n, ad: n.querySelector('b').textContent, r: n.querySelector('.hrI').getBoundingClientRect(), b: n.querySelector('b').getBoundingClientRect() }));
          K.forEach((a, i) => { K.slice(i + 1).forEach(c => { if (cak(a.r, c.r) || cak(a.b, c.b) || cak(a.b, c.r) || cak(a.r, c.b)) o.push('üst üste: ' + a.ad + ' / ' + c.ad); }); const A = a.n.closest('.hrA').getBoundingClientRect(); if (a.r.left < A.left || a.r.right > A.right || a.b.left < A.left || a.b.right > A.right || a.b.bottom > A.bottom || a.r.width < 50) o.push('adaya sığmıyor: ' + a.ad); });
          H.querySelectorAll('.hrD').forEach(D => { const d = D.getBoundingClientRect(), N = [...D.querySelectorAll('.hrI')].map(e => m(e.getBoundingClientRect())), y = D.querySelector('.y0'), S = y ? y.getAttribute('d').match(/-?[\\d.]+/g).map(Number) : [], U = [[S[0], S[1]]]; for (let i = 2; i + 5 < S.length; i += 6) U.push([S[i + 4], S[i + 5]]); if (U.length !== N.length || U.some((u, i) => Math.hypot(u[0] + d.left - N[i][0], u[1] + d.top - N[i][1]) > 2)) o.push('yol duraklara uğramıyor: ' + D.parentElement.querySelector('h2').textContent); });
          const s = H.querySelector('.sira'), z = O.ozet().sira, t = m(H.querySelector('.hrT').getBoundingClientRect()); if ((s ? s.dataset.oy : null) !== (z ? z.id : null)) o.push('sıradaki oyun yanlış'); const q = m((s || [...H.querySelectorAll('.ali')].pop()).querySelector('.hrI').getBoundingClientRect()); if (Math.hypot(t[0] - q[0], t[1] - q[1]) > 62) o.push('karakter sıradaki oyunda değil');
          const R = document.createRange(), c = document.createElement('canvas').getContext('2d'), w = f => { c.font = '20px ' + f; return c.measureText('Bölen Balonları').width; }; if (w('Poppins, monospace') !== w('monospace')) H.querySelectorAll('b, h2 span').forEach(e => { const W = document.createTreeWalker(e, 4); let n; while ((n = W.nextNode())) for (const m of n.data.matchAll(/[^\\s-]+/g)) { R.setStart(n, m.index); R.setEnd(n, m.index + m[0].length); if (new Set([...R.getClientRects()].map(r => Math.round(r.top))).size > 1) o.push('ortasından bölünen kelime ' + m[0]); } }); return o; }"""
        ilkB = pg.viewport_size
        for g in (5, 6, 7, 8):
            pg.evaluate(KUR, {'g': g}); dursun()
            for w, h in [(320, 568), (375, 667), (430, 900), (844, 390), (1000, 1200)]:
                pg.set_viewport_size({'width': w, 'height': h}); pg.evaluate("() => new Promise(ok => { const t0 = performance.now(), f = () => { const H = document.querySelector('.hr'); if (H.dataset.b === H.clientWidth + 'x' + H.clientHeight || performance.now() - t0 > 3000) ok(); else requestAnimationFrame(f); }; requestAnimationFrame(f); })"); dursun()
                for o in pg.evaluate(HRT): hata.append(f'harita {g}. sınıf {w}x{h}: {o}')
        pg.set_viewport_size(ilkB)
        # --- haritadan oyuna girip bitirmek: yıldız ve yol boyanır, karakter sıradaki oyuna geçer, yeni açılan süs hemen takılır
        pg.evaluate(KUR, {'g': 5}); dursun(); ilk = pg.get_attribute('.hrN.sira', 'data-oy'); pg.click('.hrN.sira'); pg.click('.oyLv[data-lv="0"]'); kontrol(pg.query_selector('.krY') is None, 'süs kutusu erken')
        for _ in range(3000):
            if pg.evaluate("() => { const T = KRCOyun._t; if (T.scr !== 'play') return 1; if (!T.S.lock) T.S.cur.auto(true); else { const f = document.querySelector('.oyFb.sc'); if (f) (f.querySelector('.btn') || f).click(); } return 0; }"): break
            pg.wait_for_timeout(15)
        kontrol('Yeni Fon Açıldı!' in yazi('.krY') and 'Kareli Defter' in yazi('.krY'), 'açılan süs: ' + yazi('.krY')); pg.click('.krY .btn'); kontrol(al('sus.f') == 'kareli' and pg.is_disabled('.krY .btn'), 'açılan süs takılmadı'); bak('oyun sonu')
        pg.click('.oyEnd [data-o=list]'); pg.wait_for_function("!document.querySelector('.oyPlay')"); dursun(); s = pg.evaluate("i => [document.querySelector(`[data-oy=\"${i}\"] u`).textContent, document.querySelectorAll('.hrY .y1').length, document.querySelector('.hrN.sira').dataset.oy !== i]", ilk); kontrol(s == ['★ 3', 1, True], f'oyundan sonra harita {s}')
        for o in pg.evaluate(HRT): hata.append('oyundan sonra: ' + o)
        pg.click('[data-oyv]'); kontrol(pg.evaluate("[document.querySelectorAll('.oyCard[data-oy]').length, !document.querySelector('.hr')]") == [pg.evaluate("KRCOyun.info().n"), True] and al('gr') == 'l', 'liste görünümü'); pg.click('[data-oyv]'); kontrol(pg.query_selector('.hr') is not None and al('gr') == 'h', 'haritaya dönüş')
        # --- Karakterim: kilitler toplam yıldıza göre, takılan süs haritada ve düelloda görünür, bütün çizimler sağlam
        k = pg.evaluate("""() => { const K = KRCOyun.krk, o = []; let n = 0; K.HEP.forEach(x => ['tilki', 'panda', 'tavsan', 'robot', 'boynuz'].forEach(k => { const h = K.ciz(Object.assign({}, K.gecerli({}), { k }, { [x.a]: x.k })), d = new DOMParser().parseFromString(h.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'), 'image/svg+xml'); n++; if (/undefined|NaN|null/.test(h) || d.querySelector('parsererror')) o.push(x.a + ':' + x.k); })); return [n, o, K.HEP.length, K.HEP.filter(x => !x.y).length, new Set(K.HEP.map(x => x.ad)).size]; }"""); kontrol(k[0] > 200 and not k[1] and k[2] == k[4], f'süs çizimleri {k}')
        KRB = """() => { const o = [], R = document.querySelector('.krE'), L = [...R.querySelectorAll('.krI')].map(e => [e.textContent, e.getBoundingClientRect()]); if (R.scrollHeight > R.clientHeight + 1 || R.scrollWidth > R.clientWidth + 1) o.push('taşma'); L.forEach((a, i) => L.slice(i + 1).forEach(b => { if (a[1].left < b[1].right - 1 && b[1].left < a[1].right - 1 && a[1].top < b[1].bottom - 1 && b[1].top < a[1].bottom - 1) o.push('üst üste ' + a[0] + ' / ' + b[0]); })); R.querySelectorAll('.krT button, .krI b').forEach(b => { if (b.scrollWidth > b.clientWidth + 1) o.push('sığmayan yazı ' + b.textContent); }); return o; }"""
        pg.evaluate(KUR, {'g': 7}); pg.click('[data-oykr]'); acik = 0
        for a, n in pg.evaluate("KRCOyun.krk.KUTU.map(x => [x[0], Object.keys(x[2]).length + (x[3] ? 1 : 0)])"):
            pg.click(f'[data-krt={a}]'); s = pg.evaluate("[document.querySelectorAll('.krI').length, document.querySelectorAll('.krI:not(.kl)').length]"); kontrol(s[0] == n, f'{a} kutusunda {s[0]} süs'); acik += s[1]
            for o in pg.evaluate(KRB): hata.append(f'Karakterim {a}: {o}')
        kontrol(acik == k[3] + 3, f'yıldızsız açık süs {acik}'); pg.click('[data-krt=k]'); pg.click('[data-krs=aslan]'); kontrol(al('sus') is None and 'daha topla' in yazi('.krP small'), 'kilitli süs takıldı')
        pg.evaluate(KUR, {'g': 7, 's': {'g7-asansor': [3, 3, 3], 'g7-ikili': [3, 3, 3], 'yok-boyle': [3, 3, 3]}, 'kupa': {'7-s1': 3}, 'gun': {'y': 35}}); kontrol(pg.evaluate("KRCOyun.krk.topla()") == 56 and '★ 56' in yazi('.mcK'), 'yıldız toplamı ' + yazi('.mcK')); pg.click('[data-oykr]'); pg.click('[data-krt=k]'); pg.click('[data-krs=aslan]'); pg.click('[data-krt=s]'); pg.click('[data-krs=kasif]'); kontrol(al('sus.k') == 'aslan' and al('sus.s') == 'kasif' and pg.get_attribute('.krB .krk', 'aria-label') == 'Aslan' and pg.get_attribute('[data-krs=kasif]', 'aria-pressed') == 'true', 'süs takma')
        pg.click('[data-krs=""]'); kontrol(al('sus.s') == '', 'şapka çıkarma'); pg.click('.krE [data-o=x]'); pg.wait_for_function("!document.querySelector('.oyPlay')"); kontrol([pg.get_attribute(s, 'aria-label') for s in ('.mcK .krk', '.hrT .krk')] == ['Aslan'] * 2, 'süslü karakter haritada'); pg.evaluate("KRCOyun.duello(7, '*')"); kontrol(pg.get_attribute('.dlP.p0 .krk', 'aria-label') == 'Aslan', 'süslü karakter düelloda')
        # --- Günün 5 Sorusu: yanlış, yarıda bırakma, tekrar açma, gün serisi, gün atlama, başka sınıf, gece yarısı
        def saat(t): pg.clock.set_fixed_time(t); pg.evaluate("KRCOyun.close(); KRCOyun.mount(document.getElementById('L'))")
        def coz(ad, yanlis=(), kac=5):
            for _ in range(kac):
                i = pg.evaluate("KRCOyun._m.Q.r.c.length"); kontrol(pg.evaluate("[...document.querySelectorAll('.gnD i')].findIndex(e => e.className === 's')") == i, f'{ad}: sıradaki soru işareti'); bak(f'{ad} {i + 1}. soru'); s = pg.evaluate("(() => { const m = KRCOyun._m, s = m.Q.L[m.Q.r.c.length]; return [s.a, s.opts.length]; })()")
                pg.locator('.gnO .oyOp').nth((s[0] + 1) % s[1] if i in yanlis else s[0]).click(); kontrol(('Doğru!' in yazi('.oyFb')) != (i in yanlis), f'{ad}: {i + 1}. cevap'); kontrol(pg.evaluate(USTUNE) >= 0, f'{ad}: çözüm sorunun üstünde'); pg.click('.oyFb .btn')
        pg.evaluate(KUR, {'g': 7}); saat('2026-12-24T10:00:00'); kontrol('24' in yazi('.mcT') and 'Sorular hazır' in yazi('.mcG') and '🔥' not in yazi('.mcG'), 'günün kutusu ' + yazi('.mcG'))
        pg.click('[data-oygun]'); coz('1. gün', (2,)); bak('1. gün sonuç'); kontrol('5 Soruda 4 Doğru' in yazi('.gnR') and '+4 ★' in yazi('.gnR') and '1 Gün' in yazi('.gnH') and pg.locator('.gnH .v').count() == 1 and [al('gun.y'), al('gun.seri')] == [4, 1], 'ilk gün sonucu ' + yazi('.gnR'))
        kontrol('Yeni' in yazi('.krY'), 'günün sorusuyla süs açılmadı'); pg.click('[data-gn=coz]'); kontrol([pg.locator('.gnC section').count(), pg.locator('.gnC .y').count()] == [5, 1] and pg.evaluate("[...document.querySelectorAll('.gnC .cv')].every((e, i) => { const L = KRCOyun._m.Q.L[i], d = document.createElement('p'); d.innerHTML = 'Cevap: ' + L.opts[L.a]; return d.innerHTML === e.innerHTML; })"), 'çözümler'); kontrol(pg.evaluate("(() => { const p = document.querySelector('.oyPenI'); return p.scrollWidth <= p.clientWidth + 1; })()"), 'çözümler yana taşıyor'); pg.keyboard.press('Escape')
        pg.click('[data-gn=don]'); pg.wait_for_function("!document.querySelector('.oyPlay')"); kontrol('Bugün 4 doğru' in yazi('.mcG') and '1 gün' in yazi('.mcG'), 'bitince kutu ' + yazi('.mcG')); pg.click('[data-oygun]'); kontrol('kazandın' not in yazi('.gnR') and al('gun.y') == 4 and pg.query_selector('.krY') is None, 'ikinci açılışta yeniden yıldız'); bak('özet')
        saat('2026-12-25T09:00:00'); kontrol('Sorular hazır' in yazi('.mcG') and '1 gün' in yazi('.mcG'), '2. gün kutusu ' + yazi('.mcG')); pg.click('[data-oygun]'); coz('2. gün', (), 2); pg.click('.gnn [data-o=x]'); pg.wait_for_function("!document.querySelector('.oyPlay')"); kontrol('2 / 5' in yazi('.mcG') and al('gun.y') == 4, 'yarıda bırakma ' + yazi('.mcG')); pg.click('[data-oygun]'); kontrol(pg.evaluate("KRCOyun._m.Q.r.c.length") == 2, 'kaldığı yerden sürmedi'); coz('2. gün', (), 3); kontrol([al('gun.y'), al('gun.seri')] == [9, 2] and '2 Gün' in yazi('.gnH') and pg.locator('.gnn .oyConf').count() == 1, 'ikinci gün ' + yazi('.gnR'))
        saat('2026-12-26T09:00:00'); kontrol('2 gün' in yazi('.mcG'), 'dünkü seri görünmüyor'); saat('2026-12-27T23:59:00'); kontrol('🔥' not in yazi('.mcG'), 'gün atlanınca seri sürüyor'); pg.click('[data-oygun]'); coz('4. gün', (0, 1), 3); pg.clock.set_fixed_time('2026-12-28T00:01:00'); coz('gece yarısı', (), 2); kontrol([al('gun.son'), al('gun.seri'), al('gun.y')] == ['2026-12-27', 1, 12] and pg.locator('.gnH .v').count() == 3, 'gün atlama ve gece yarısı ' + yazi('.gnR'))
        saat('2026-12-28T10:00:00'); pg.click('[data-oyg="6"]'); pg.click('[data-oygun]'); coz('6. sınıf'); saat('2026-12-28T11:00:00'); pg.click('[data-oyg="8"]'); kontrol('Sorular hazır' in yazi('.mcG') and '2 gün' in yazi('.mcG'), 'öteki sınıfın kutusu'); pg.click('[data-oygun]'); coz('8. sınıf', (4,)); kontrol([al('gun.seri'), al('gun.y'), al('gun.s.6.d'), al('gun.s.8.d')] == [2, 21, 5, 4], 'aynı gün iki sınıf')
        for g in (5, 6, 7, 8):   # her sınıfta iki gün daha: sorular ekrana sığıyor mu
            for t in ('2027-01-04', '2027-02-11'): saat(t + 'T10:00:00'); pg.click(f'[data-oyg="{g}"]'); pg.click('[data-oygun]'); coz(f'{g}. sınıf {t}', (3,)); bak(f'{g}. sınıf {t} sonuç')
        # aynı gün, başka cihaz (başka ekran, başka geçmiş): aynı sorular
        AYNI = "() => JSON.stringify([5, 6, 7, 8].map(g => KRCOyun._m.gunSor(g, '2027-03-01').map(s => [s.k, s.q, s.opts, s.a])))"; bir = pg.evaluate(AYNI); pg2 = b.new_context(viewport={'width': 1200, 'height': 800}).new_page(); pg2.route('**/*', lambda r: r.fulfill(status=200, body='')); pg2.route('http://o.test/**', serve); pg2.goto('http://o.test/'); olsun(pg2, '() => window.KRCOyun && !!KRCOyun.gunAc', 'ikinci cihaz', sure=20000); pg2.evaluate("() => { KRCOyun.open('g7-asansor', 1); }"); kontrol(pg2.evaluate(AYNI) == bir and len(bir) > 1000, 'başka cihazda başka sorular'); pg2.close()
    else:
        ids = [x for x in pg.evaluate('KRCOyun.games.map(g => g.id)') if any(x.startswith(o) for o in on)]
        for g in ids:
            for lv in range(3):
                pg.evaluate('([i, l]) => KRCOyun.open(i, l)', [g, lv]); pg.wait_for_timeout(15); y = 0; z = ''
                for _ in range(1500):
                    s = pg.evaluate("""() => { const T = KRCOyun._t, S = T.S; if (T.scr !== 'play') return null; if (S.lock) { const f = document.querySelector('.oyFb.sc'); if (f) (f.querySelector('.btn') || f).click(); return [1]; } return [0, S.i, S.lives]; }""")
                    if s is None: break
                    if s[0]: pg.wait_for_timeout(12); continue
                    for o in pg.evaluate(TASMA): z = z or f'{o} (soru {s[1] + 1})'
                    ok = not (y < 1 and s[1] == 1 and s[2] == 3)
                    if pg.evaluate('ok => KRCOyun._t.S.cur.auto(ok)', ok) is not False and not ok: y += 1
                    pg.wait_for_timeout(25)
                s = pg.evaluate('[KRCOyun._t.scr, KRCOyun._t.S.lives, KRCOyun._t.S.right, KRCOyun._t.S.n]')
                if s[0] != 'end': z = 'bitmedi ' + str(s)
                elif s[1] != 2 or s[2] < s[3] - 1: z = z or 'can/doğru sayısı ' + str(s)
                if js: z = 'JS: ' + js[0][:200]; js.clear()
                if z: hata.append(f'{g}/{lv}: {z}')
                pg.evaluate('KRCOyun.close()'); pg.wait_for_timeout(8)
        print('oynanan bölüm', len(ids) * 3)
    b.close()
for h in hata: print('  ', h)
print('errors:', hata + js)
sys.exit(1 if hata or js else 0)
