"""Oyunlarım testleri.
  oyun_test.py kontrol          her oyundan yüzlerce soru üretir, cevaplarını bağımsız hesaplayıp karşılaştırır (oyun_kontrol.js)
  oyun_test.py oyna g5 [g6 …]   oyunları tarayıcıda baştan sona oynar: bir yanlış, gerisi doğru; takılma, hata, taşma arar
  oyun_test.py karsi [7 …]      Ali Hoca'yı Yen ve Düello: soruların doğruluğu, bütün üniteler baştan sona
  oyun_test.py ozel             Küp Açınımı “Açınımı gör” penceresi, Asal Kırıcı ağacı, balon hızları, Hacim Merdiveni'nde cevap yazma, yeniden oynayınca aynı soruların gelmemesi
Ortam: ADET (kontrolde seviye başına soru), VW, VH, CS (ekran boyu, dark/light)"""
import os, sys, time, pathlib
from bekle import ZAMAN, dur, olsun
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
LAUNCH = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
CT = {'.webp': 'image/webp', '.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html'}
JS = ['oyun', 'motor', 'motor2', 'motor3', 'sekil', 'g5', 'g6', 'g7', 'g8', 'karsi']
SAYFA = '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="app.css"><link rel="stylesheet" href="oyun/oyun.css"></head><body><div id="L" class="kosBox no-math"></div>' + ''.join(f'<script src="oyun/{x}.js"></script>' for x in JS) + '</body></html>'

def serve(r):
    u = r.request.url.split('?')[0].replace('http://o.test/', '')
    if not u: return r.fulfill(status=200, content_type='text/html', body=SAYFA)
    f = ROOT / u
    r.fulfill(status=200, content_type=CT.get(f.suffix, 'application/octet-stream'), body=f.read_bytes()) if f.is_file() else r.fulfill(status=404, body='')

TASMA = """() => { const R = document.querySelector('.oyPlay'), o = []; if (!R) return ['ekran yok']; const M = R.querySelector('.oyMain'); if (!M) return o; if (M.classList.contains('shake')) return o; if (R.scrollWidth > innerWidth + 1) o.push('yatay taşma ' + R.scrollWidth); const mr = M.getBoundingClientRect(); if (mr.bottom > innerHeight + 1) o.push('alt taşma ' + Math.round(mr.bottom)); if (/undefined|NaN|\\[object/.test(R.textContent)) o.push('bozuk metin'); const kk = [...R.querySelectorAll('.kk, .fr, .ov')].find(e => e.getBoundingClientRect().height > 4 * parseFloat(getComputedStyle(e).fontSize)); if (kk) o.push('dağılmış ' + kk.className + ' ' + Math.round(kk.getBoundingClientRect().height)); return o; }"""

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
    pg.goto('http://o.test/'); olsun(pg, '() => window.KRCOyun && KRCOyun.games.length > 0', 'oyunların yüklenmesi', sure=20000)
    n = pg.evaluate('KRCOyun.games.length')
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
        BAK = """() => { const R = document.querySelector('.oyPlay'), o = [], gor = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; if (R.scrollHeight > R.clientHeight + 1 || R.scrollWidth > R.clientWidth + 1) o.push('taşma ' + [R.scrollHeight - R.clientHeight, R.scrollWidth - R.clientWidth]); if (/undefined|NaN/.test(R.textContent)) o.push('bozuk metin');
          for (const b of R.querySelectorAll('.oyOp, .btn, .ptBal, .oyQ, .dlB, .dlT')) { if (!gor(b)) continue; const r = b.getBoundingClientRect(); if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) { o.push('ekran dışında ' + b.className + ' ' + b.textContent.slice(0, 20)); break; } if (!b.matches('.dlB, .dlT') && b.scrollWidth > b.clientWidth + 2) { o.push('yazı sığmıyor ' + b.textContent.slice(0, 24)); break; } }
          for (const e of R.querySelectorAll('.krF svg')) { const v = e.viewBox.baseVal, k = e.getBoundingClientRect().width / v.width, t = [...e.querySelectorAll('text')].find(t => t.textContent.trim() && parseFloat(getComputedStyle(t).fontSize) * k < 6.8); if (t) { o.push('okunmayan yazı ' + t.textContent + ' ' + (parseFloat(getComputedStyle(t).fontSize) * k).toFixed(1)); break; } }
          const kk = R.querySelectorAll('.dlY'); kk.forEach((y, i) => { if (y.scrollHeight > y.clientHeight + 1) o.push(i + '. taraf taşıyor ' + (y.scrollHeight - y.clientHeight)); }); return o; }"""
        def bak(ad):
            for o in pg.evaluate(BAK): hata.append(f'{ad}: {o}')
        T = pg.evaluate("[5, 6, 7, 8].flatMap(g => KRCOyun.T[g].map(t => [g, t.k]))"); print('ünite', len(T)); kontrol = lambda k, ad: None if k else hata.append(ad)
        T = [x for x in T if not on or any(f'{x[0]}{x[1]}'.startswith(o) for o in on)]
        for g, k in T:
            pg.evaluate('([g, k]) => KRCOyun.patron(g, k)', [g, k]); bak(f'{g}{k} giriş'); pg.evaluate("document.querySelector('[data-kr=basla]').click()"); y = 0; son = time.time() + 30
            while time.time() < son:
                s = pg.evaluate("[KRCOyun._k.P.scr, KRCOyun._k.P.kilit, KRCOyun._k.P.n, KRCOyun._k.P.can, KRCOyun._k.P.ben]")
                if s[0] != 'oyun': break
                if s[1]: pg.wait_for_timeout(15); continue
                if not y or s[2] > y: y = s[2]; bak(f'{g}{k} soru {y}')
                if s[2] == 2 and s[4] == 3: pg.evaluate("KRCOyun._k.cevap((KRCOyun._k.P.s.a + 1) % KRCOyun._k.P.s.opts.length)"); pg.wait_for_timeout(260); bak(f'{g}{k} yanlış'); kontrol(pg.evaluate("KRCOyun._k.P.can") == s[3], 'yanlışta can azaldı'); pg.evaluate("document.querySelector('.oyFb .btn').click()")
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
                        n = pg.evaluate("() => { const K = KRCOyun._k, a = K.D.s.a, L = K.D.s.opts.length; K.dCevap(0, (a + 1) % L); K.dCevap(0, a); return [K.D.p[0], K.D.don[0], document.querySelectorAll('.dlN.buz').length]; }"); kontrol(n == [0, 1, 1], f'{g}{k} donan oyuncu cevap verebildi {n}'); bak(f'{g}{k} donma')
                pg.evaluate("i => KRCOyun._k.dCevap(i % 3 ? 1 : 0, KRCOyun._k.D.s.a)", s[2] + 1)
                if s[2] == 0: bak(f'{g}{k} düello sonuç')
            s = pg.evaluate("[KRCOyun._k.D.scr, KRCOyun._k.D.p[0] + KRCOyun._k.D.p[1]]"); kontrol(s == ['son', 10], f'{g}{k} düello bitmedi {s}'); bak(f'{g}{k} düello son'); pg.evaluate('KRCOyun.close()')
            if js: hata.append(f'{g}{k} JS: ' + js[0][:200]); js.clear()
        # seçim düğmesi, geri tuşu, rövanş ve kaybetme
        pg.evaluate("() => { const e = document.getElementById('L'); e.className = 'oyWrap'; KRCOyun.mount(e); }"); pg.click('[data-oyk="2"]'); kontrol(pg.evaluate("[document.querySelectorAll('[data-oyd]').length === KRCOyun.T[KRCOyun.ozet().g].length + 1, !document.querySelector('[data-oy]')]") == [True, True], 'İki Kişilik listesi'); pg.click('[data-oyd="*"]'); kontrol(pg.evaluate("KRCOyun._k.D.k") == '*', 'karışık düello açılmadı')
        pg.fill('[data-ad="0"]', 'Defne <b>'); pg.click('.dlP.p1 .dlS'); pg.click('[data-dl=basla]'); pg.wait_for_function("KRCOyun._k.D.scr === 'oyun'"); kontrol(pg.evaluate("document.querySelector('.dlB b').textContent") == 'Defne <b>', 'oyuncu adı'); pg.evaluate('history.back()'); pg.wait_for_function("KRCOyun._k.D.scr === 'giris'"); pg.evaluate('history.back()'); pg.wait_for_function("!document.querySelector('.oyPlay')")
        pg.click('[data-oyk="1"]'); kontrol(pg.evaluate("document.querySelectorAll('[data-oyp]').length === KRCOyun.T[KRCOyun.ozet().g].length"), 'ünite kartları'); pg.locator('[data-oyp]').first.click(); pg.click('[data-kr=basla]')
        for _ in range(3): pg.wait_for_function("KRCOyun._k.P.scr === 'oyun' && !KRCOyun._k.P.kilit"); pg.evaluate("KRCOyun._k.cevap((KRCOyun._k.P.s.a + 1) % KRCOyun._k.P.s.opts.length)"); pg.click('.oyFb .btn')
        pg.wait_for_function("KRCOyun._k.P.scr === 'son'"); kontrol('Canı Kaldı' in pg.inner_text('.ptK h2'), 'kaybetme ekranı'); pg.click('[data-kr=kupa]'); kontrol(pg.evaluate("document.querySelectorAll('.kpL > div').length === KRCOyun.T[KRCOyun._k.P.g].length"), 'kupa penceresi'); pg.keyboard.press('Escape'); pg.click('[data-kr=don]'); pg.wait_for_function("!document.querySelector('.oyPlay')")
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
