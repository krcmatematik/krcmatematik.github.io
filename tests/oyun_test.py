"""Oyunlarım testleri.
  oyun_test.py kontrol          her oyundan yüzlerce soru üretir, cevaplarını bağımsız hesaplayıp karşılaştırır (oyun_kontrol.js)
  oyun_test.py oyna g5 [g6 …]   oyunları tarayıcıda baştan sona oynar: bir yanlış, gerisi doğru; takılma, hata, taşma arar
  oyun_test.py karsi [7 …]      Ali Hoca'yı Yen ve Düello: soruların doğruluğu, bütün üniteler baştan sona
  (karsi ayrıca halat sahnesini, ozel tahta süngerini dener)
  oyun_test.py macera           Macera Haritası, Karakterim ve Günün 5 Sorusu: harita düzeni, yıldızla açılan süsler, günlük sorular, gün serisi
  oyun_test.py lgs              LGS Durakları: her kalıbın sahnesi, düğmeleri, İpucu adımları, iki haklı cevap, seviyelerin bütün kalıpları kapsaması
  oyun_test.py ozel             Küp Açınımı “Açınımı gör” penceresi, Asal Kırıcı ağacı, balon hızları, Hacim Merdiveni'nde cevap yazma, yeniden oynayınca aynı soruların gelmemesi
Ortam: ADET (kontrolde seviye başına soru), VW, VH, CS (ekran boyu, dark/light)"""
import os, re, sys, time, pathlib
from bekle import ZAMAN, dur, olsun
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
LAUNCH = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
CT = {'.webp': 'image/webp', '.mp3': 'audio/mpeg', '.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html'}
APP = (ROOT / 'app.js').read_text(encoding='utf-8'); JS = [x for k in ('OYF1', 'OYF2') for x in re.findall(r"'([a-z0-9]+)'", re.search(r'const %s = \[(.*?)\]' % k, APP).group(1))]   # yüklenme sırası app.js'ten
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

# halat sahnesi: kafalar ve konuşma balonu sahnenin içinde, balon kafaların üstünde değil, ip iki elin arasında; dururken ölçülür
HAL = """() => { const o = [], ic = (r, k, p) => r.left >= k.left - p && r.right <= k.right + p && r.top >= k.top - p && r.bottom <= k.bottom + p, cak = (a, b) => a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2; const L = [...document.querySelectorAll('.oyPlay .hlz')]; if (!L.length) return ['halat sahnesi yok'];
  L.forEach((H, n) => { const h = H.getBoundingClientRect(), S = parseFloat(getComputedStyle(H).fontSize), bir = L => { const l = Math.min(...L.map(r => r.left)), t = Math.min(...L.map(r => r.top)), r = Math.max(...L.map(r => r.right)), b = Math.max(...L.map(r => r.bottom)); return { left: l, top: t, right: r, bottom: b, width: r - l, height: b - t }; }, K = [...H.querySelectorAll('.hlA, .hlS, .hlE')].map(e => e.matches('.hlS') ? bir([...e.querySelectorAll('svg > *')].map(x => x.getBoundingClientRect())) : e.getBoundingClientRect()), B = H.querySelector('.ptBal'); if (K.length !== 2) o.push('kafa sayısı ' + K.length); if (S < 17) o.push('karakterler çok küçük ' + S.toFixed(1));
    if ([...H.querySelectorAll('.hlB img, .hlA img')].some(i => !i.naturalWidth)) o.push('resim yüklenmedi'); K.forEach((r, i) => { const m = { left: r.left + r.width * .1, right: r.right - r.width * .1, top: r.top + r.height * .03, bottom: r.bottom - r.height * .1 }; if (!ic(m, h, 2)) o.push(`${i ? 'sağdaki' : 'soldaki'} kafa sahnenin dışında`); });
    if (B && B.offsetHeight) { const b = B.getBoundingClientRect(); if (!ic(b, h, 1)) o.push('balon sahnenin dışında'); K.forEach((r, i) => { if (cak(b, { left: r.left + r.width * .12, right: r.right - r.width * .12, top: r.top + r.height * .05, bottom: r.bottom })) o.push('balon kafanın üstünde ' + B.textContent); }); } }); return o; }"""

# resimler ve yazı tipi inmiş, sahne son ölçüye oturmuş olmalı
RESIM = """() => new Promise(ok => { const f = () => document.fonts.status === 'loaded' && [...document.querySelectorAll('.hlz img')].every(i => i.complete) ? requestAnimationFrame(() => requestAnimationFrame(() => ok(true))) : setTimeout(f, 20); f(); })"""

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
    if mod in ('ozel', 'lgs', 'lise'): pg.add_init_script(ZAMAN)
    if mod == 'macera': pg.add_init_script("{ const s = window.setTimeout.bind(window); window.setTimeout = (f, t, ...a) => s(f, (t || 0) / 8, ...a); }")
    pg.goto('http://o.test/'); olsun(pg, '() => window.KRCOyun && KRCOyun.games.length > 0', 'oyunların yüklenmesi', sure=20000)
    n = pg.evaluate('KRCOyun.games.length')
    if mod == 'oyna': pg.evaluate('() => { KRCOyun.sunger = (w, d, bit) => bit(); }')   # bütün oyunlar oynanırken sünger beklenmez; o, ozel'de denenir
    def bak(ad):
        for o in pg.evaluate(BAK): hata.append(f'{ad}: {o}')
    # çözüm kutusu yerine oturmadan yer ölçülmez
    otur = lambda: pg.wait_for_function("() => { const f = document.querySelector('.oyFb.sc'); return f && f.querySelector('.btn') && !f.getAnimations().length; }")
    if mod == 'ozel':
        pg.set_default_timeout(15000)
        def kontrol(k, ad):
            if not k: hata.append(ad)
        # Küp Açınımı: yanlışta “Açınımı gör”; pencere açılır, küp katlanır, kapanınca aynı soruda kalır; doğruda düğme yok
        for lv in range(3):
            pg.evaluate("l => { KRCOyun.close(); KRCOyun.open('g7-acinim', l); KRCOyun._t.S.cur.auto(false); }", lv); pg.wait_for_selector('.oyFb.sc .ekb'); pg.click('.oyFb .ekb'); pg.wait_for_selector('.oyPenI .kpz')
            pg.screenshot(path=str(ROOT / f'tests/out/acinim{lv}a.png')) if (ROOT / 'tests/out').is_dir() else None
            pg.wait_for_function("+getComputedStyle(document.querySelector('.kpz')).getPropertyValue('--f') === 1", timeout=8000); dur(pg)
            if (ROOT / 'tests/out').is_dir(): pg.screenshot(path=str(ROOT / f'tests/out/acinim{lv}b.png'))
            d = pg.evaluate("() => { const P = document.querySelector('.oyPenI'), r = P.getBoundingClientRect(), b = P.querySelector('[data-kat]').getBoundingClientRect(), k = document.querySelector('.kpz').getBoundingClientRect(), y = [...P.querySelectorAll('.ky>span')].map(e => e.getBoundingClientRect()); return [y.length, P.scrollWidth <= P.clientWidth + 1 && P.scrollHeight <= P.clientHeight + 1, b.bottom <= innerHeight, y.every(q => q.left >= k.left - 1 && q.right <= k.right + 1 && q.top >= k.top - 1 && q.bottom <= k.bottom + 1), P.querySelector('.kn').textContent]; }"); print('açınım', lv, d); kontrol(d[0] == 6 and d[1] and d[2] and d[3], f'açınım penceresi {lv}: {d}')
            i = pg.evaluate("KRCOyun._t.S.i"); pg.keyboard.press('Escape'); pg.wait_for_selector('.oyPen', state='detached'); kontrol( pg.evaluate("KRCOyun._t.S.i") == i and pg.is_visible('.oyFb.sc .ekb') and pg.evaluate("KRCOyun._t.scr") == 'play', f'pencere kapanışı {lv}')
            pg.click('.oyFb .btn:not(.ekb)'); olsun(pg, 'i => KRCOyun._t.S.i === i', f'sonraki soru {lv}', i + 1)
            pg.evaluate("KRCOyun._t.S.cur.auto(true)"); pg.wait_for_selector('.oyFb.good'); kontrol(pg.query_selector('.oyFb .ekb') is None, 'doğruda düğme çıktı')
        # 210 bütün çekiçlere bölünür: yanlış cevap yalnız 'Bu sayı asal' düğmesidir
        pg.evaluate("() => { KRCOyun.close(); const g = KRCOyun.games.find(x => x.id === 'g6-asal'); window.__gen = g.gen; g.gen = (lv, i) => { let t; do t = window.__gen(lv, i); while (t.asal); return Object.assign({}, t, { k: 'n210' + i, n: [210], ps: [2, 3, 5, 7], agac: 4 }); }; KRCOyun.open('g6-asal', 1); }"); pg.wait_for_selector('.oyHam button')
        c = pg.evaluate("KRCOyun._t.S.lives"); pg.evaluate("KRCOyun._t.S.cur.auto(false)"); pg.wait_for_selector('.oyFb'); s = pg.evaluate("[KRCOyun._t.S.lives, document.querySelector('.oyFb').textContent]"); print('210', c, s); kontrol(s[0] == c - 1 and 'asal değil' in s[1], f'210 yanlış cevap: {s}'); pg.evaluate("KRCOyun.games.find(x => x.id === 'g6-asal').gen = window.__gen")
        TAS = "() => { const S = document.querySelector('.oyS').getBoundingClientRect(), t = [...document.querySelectorAll('.ts')].map(e => { const r = e.getBoundingClientRect(); return { v: +e.querySelector('.tsT').textContent.replace(/\\D/g, ''), as: e.classList.contains('as'), boy: Math.round(r.height), ic: r.left >= S.left - 1 && r.right <= S.right + 1 && r.bottom <= S.bottom + 1, alt: [...document.querySelectorAll('.ag')].every(a => a.getBoundingClientRect().bottom <= r.top + 2) }; }); return t; }"
        def tas(kalan, ne):   # altta taş durur; üstünde kalan sayı yazar, asal kalınca altın olur, ağacın altında ve sahnenin içindedir
            dur(pg); s = pg.evaluate(TAS); kontrol([x['v'] for x in s] == kalan and all(x['ic'] and x['alt'] and x['boy'] >= 26 for x in s) and [x['as'] for x in s] == [all(v % q for q in range(2, v)) for v in kalan], f'taş {ne}: {kalan} {s}')
        # Asal Kırıcı: her doğru vuruşta ağaç dallanır, uçlar asal olunca biter, yanlışta dallanmaz, ağaç ekrana sığar
        for lv in range(3):
            pg.evaluate("l => { KRCOyun.close(); KRCOyun.open('g6-asal', l); }", lv); pg.wait_for_selector('.oyHam button'); t = pg.evaluate("KRCOyun._t.S.t"); n = t['n'][0]; car = []; k = n
            for p in t['ps']:
                while k % p == 0: car.append(p); k //= p
            kot = [p for p in t['ps'] if n % p]
            if kot: pg.click(f'.oyHam button[aria-label="{kot[0]} ile böl"]'); pg.wait_for_selector('.oyFb .btn'); kontrol(pg.evaluate("document.querySelectorAll('.agA').length") == 0, 'yanlış çarpanda dallandı'); pg.click('.oyFb .btn'); pg.wait_for_function("!document.querySelector('.oyHam .yanlis')"); dur(pg)
            for j, p in enumerate(car[:-1]):
                pg.click(f'.oyHam button[aria-label="{p} ile böl"]'); olsun(pg, 'j => document.querySelectorAll(".agA").length > j', f'ağacın dallanması {n} {j}', j); s = pg.evaluate("() => [document.querySelectorAll('.agA').length, document.querySelectorAll('.ag.son').length]"); son = j == len(car) - 2; kontrol(s == [j + 1 + (1 if son else 0), 0 if son else 1], f'ağaç adımı {n} {j}: {s}')
                k = n
                for q in car[:j + 1]: k //= q
                if not son: tas([k], f'{n} {j}')
                if j == 0 and (ROOT / 'tests/out').is_dir(): dur(pg); pg.screenshot(path=str(ROOT / f'tests/out/agac{lv}a.png'))
            pg.wait_for_selector('.oyFb.good'); dur(pg); uc = pg.evaluate("[...document.querySelectorAll('.agA + text')].map(e => +e.textContent).sort((a, b) => a - b)"); kontrol(uc == sorted(car) and pg.query_selector('.oyFb.good') is not None, f'ağaç sonu {n}: {uc}')
            d = pg.evaluate("() => { const s = document.querySelector('.oyS').getBoundingClientRect(), g = [...document.querySelectorAll('.ag,.oyLad p')].map(e => e.getBoundingClientRect()); return [g.every(r => r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1), Math.round(g[0].height)]; }"); print('ağaç', n, uc, d); kontrol(d[0] and d[1] >= 24, f'ağaç sığmıyor {d}'); kontrol(len(set(pg.evaluate("[...document.querySelectorAll('.oyHam button')].map(b => Math.round(b.getBoundingClientRect().top))"))) == 1, 'çekiçler tek sırada değil')
            kontrol(pg.evaluate("() => { const f = document.querySelector('.oyFb').getBoundingClientRect(); return [...document.querySelectorAll('.ag')].every(e => { const r = e.getBoundingClientRect(); return r.bottom <= f.top + 1 || r.left >= f.right - 1; }); }"), 'sonuç kutusu ağacı örtüyor')
            if (ROOT / 'tests/out').is_dir(): pg.screenshot(path=str(ROOT / f'tests/out/agac{lv}b.png'))
        # 8. sınıf Çarpan Kırıcı: tek sayıda bir ağaç, EBOB ve EKOK'ta yan yana iki ağaç; iki ağaçtaki eşit asallar ★ alır, sonunda soru gelir
        for lv in range(3):
            pg.evaluate("l => { KRCOyun.close(); KRCOyun.open('g8-kirici', l); }", lv); pg.wait_for_selector('.oyHam button'); t = pg.evaluate("KRCOyun._t.S.t"); N = t['n']; k = list(N); kontrol(len(N) == (2 if lv else 1), f'Çarpan Kırıcı {lv}: {N}'); car = []
            for n in N:
                c = []; m = n
                for p in (2, 3, 5, 7):
                    while m % p == 0: c.append(p); m //= p
                car.append(c)
            kot = [p for p in t['ps'] if all(n % p for n in N)]
            if kot: pg.click(f'.oyHam button[aria-label="{kot[0]} ile böl"]'); pg.wait_for_selector('.oyFb .btn'); kontrol(pg.evaluate("document.querySelectorAll('.agA').length") == 0, 'yanlış çarpanda dallandı (8)'); pg.click('.oyFb .btn'); pg.wait_for_function("!document.querySelector('.oyHam .yanlis')"); dur(pg)
            while True:
                p = next((p for p in reversed(t['ps']) if any(x != p and x % p == 0 for x in k)), None)
                if not p: break
                pg.click(f'.oyHam button[aria-label="{p} ile böl"]'); k = [x // p if x != p and x % p == 0 else x for x in k]; tas(k, N)
            pg.wait_for_selector('.oyMain .oyOp'); dur(pg); kontrol(pg.query_selector('.ts') is None, 'soru gelince taş kaldı'); ort = [p for p in (2, 3, 5, 7) for _ in range(min(c.count(p) for c in car))] if lv else []
            s = pg.evaluate("() => { const u = q => [...document.querySelectorAll(q)].map(e => +e.textContent).sort((a, b) => a - b), S = document.querySelector('.oyS').getBoundingClientRect(), g = [...document.querySelectorAll('.ag')].map(e => e.getBoundingClientRect()); return { uc: u('.agA + text'), or: u('.ag.or > .agA + text'), sig: g.every(r => r.left >= S.left - 1 && r.right <= S.right + 1 && r.top >= S.top - 1 && r.bottom <= S.bottom + 1), boy: Math.min(...g.map(r => r.height)), cak: g.some((a, i) => g.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)) }; }"); print('iki ağaç', N, s)
            kontrol(s['uc'] == sorted(sum(car, [])), f'8. sınıf ağacı {N}: uçlar {s}'); kontrol(s['or'] == sorted(ort * 2), f'8. sınıf ağacı {N}: ★ {s}'); kontrol(s['sig'] and not s['cak'] and s['boy'] >= 17, f'8. sınıf ağacı {N}: yerleşim {s}')
            if (ROOT / 'tests/out').is_dir(): pg.screenshot(path=str(ROOT / f'tests/out/ikiagac{lv}.png'))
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
        # Tahta süngeri: Ali Hoca yanlış şıkkı siler, doğrusunu tebeşirle yuvarlak içine alır, sonra açıklama açılır; dokununca hemen geçilir. Her karede ölçülür.
        SUN = """([id, lv, gec]) => new Promise(ok => { const O = KRCOyun, T = O._t; O.close(); O.open(id, lv); if (!document.querySelector('.oyMain .oyOp')) { ok({ yok: 1 }); return; } const t0 = performance.now(); T.S.cur.auto(false); const w = document.querySelector('.oyOp.yanlis'), d = document.querySelector('.oyOp.dogru'); if (!w || !d) { ok({ yok: 1 }); return; }
          const m = b => { const r = document.createRange(); r.selectNodeContents(b.querySelector('span')); return r.getBoundingClientRect(); }, mw = m(w), md = m(d), o = { sil: 0, tas: 0, ac: 0, silL: 1e9, silR: 0, kare: 0 }, orta = r => [r.left + r.width / 2, r.top + r.height / 2];
          const f = () => { const t = performance.now() - t0, e = document.querySelector('.sn'), fb = document.querySelector('.oyFb.sc'); o.kare++; if (e) { const s = e.querySelector('.k.s'), r = s.getBoundingClientRect(), c = orta(mw); if (+getComputedStyle(s).opacity) { o.silL = Math.min(o.silL, r.left); o.silR = Math.max(o.silR, r.right); if (r.top < c[1] && r.bottom > c[1]) o.sil++; } const h = e.querySelector('.hlA').getBoundingClientRect(); if (t > 300 && t < 1950 && (h.left < -h.width * .3 || h.right > innerWidth + h.width * .3 || h.top < 0)) o.tas++; }
            if (gec && t > 700 && !o.g) { o.g = 1; (gec === 'tus' ? window : document.querySelector('.oyQ')).dispatchEvent(gec === 'tus' ? new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }) : new PointerEvent('pointerdown', { bubbles: true })); }
            if (fb && !o.ac) { o.ac = t; const p = d.querySelector('.snC path'), r = p && p.getBoundingClientRect(); o.halka = !!r && r.left <= md.left + 2 && r.right >= md.right - 2 && r.top <= md.top + 3 && r.bottom >= md.bottom - 3 && Math.abs(+getComputedStyle(p).strokeDashoffset.replace('px', '')) < 1; o.sayi = document.querySelectorAll('.snC').length; o.iz = getComputedStyle(w.querySelector('span')).webkitMaskImage; o.soru = T.S.i; }
            if ((o.ac && t > o.ac + 500) || t > 6000) { o.kalan = document.querySelectorAll('.sn').length; o.ayni = T.S.i === o.soru; o.kapsar = o.silL <= mw.left + 4 && o.silR >= mw.right - 4; ok(o); } else requestAnimationFrame(f); }; f(); })"""
        ilk = pg.viewport_size
        for w, h in [(ilk['width'], ilk['height']), (320, 568), (740, 360), (1340, 800)]:
            pg.set_viewport_size({'width': w, 'height': h}); dn = 0
            for id, lv in [('g5-kayip', 0), ('g7-problem', 1), ('g8-yeterli', 0), ('g7-kup', 1), ('g8-iddia', 1)]:
                s = pg.evaluate(SUN, [id, lv, None])
                if s.get('yok'): continue
                dn += 1; kontrol(s['sil'] > 3 and s['kapsar'] and s['tas'] == 0, f'sünger {id} {w}x{h}: yanlış şıkkın üstünden geçmiyor {s}'); kontrol(1900 < s['ac'] < 3200, f"sünger {id} {w}x{h}: açıklama {s['ac']:.0f} ms sonra"); kontrol(s.get('halka') and s.get('sayi') == 1, f'sünger {id} {w}x{h}: doğru şık yuvarlak içinde değil {s}'); kontrol(s['kalan'] == 0 and 'gradient' in s.get('iz', '') and s['ayni'], f'sünger {id} {w}x{h}: sonrası {s}')
            kontrol(dn >= 4, f'sünger yalnız {dn} oyunda denendi')
        pg.set_viewport_size(ilk)
        for gec in ('dokun', 'tus'):
            s = pg.evaluate(SUN, ['g5-kayip', 0, gec]); print('sünger geçme', gec, round(s['ac'])); kontrol(690 < s['ac'] < 1100 and s['kalan'] == 0 and s.get('halka') and s['ayni'], f'süngeri geçme ({gec}) {s}')
        # sünger her oyunda çıkar: yanlış işaretlenen yazı silinir, doğrusuna dokunulmaz; "Tekrar Dene"den sonra silinen yazı geri gelir
        HER = """(id) => new Promise(ok => { const O = KRCOyun, T = O._t; O.close(); O.open(id, 1); let n = 0, t0 = 0, sn = 0, g = 0; const M = e => { const m = getComputedStyle(e).webkitMaskImage; return !!m && m !== 'none'; }, mas = q => [...document.querySelectorAll(q)].filter(e => M(e) || [...e.children].some(M)).length, o = { id };
          const f = () => { const s = T.S, e = document.querySelector('.sn'), fb = document.querySelector('.oyFb.bad'); if (!s) return ok({ id, hata: 'oyun kapandı' });
            if (fb) { o.sn = sn; const y = document.querySelectorAll('.oyMain .yanlis').length; o.y = y; o.ym = mas('.oyMain .yanlis'); o.dm = mas('.oyMain .dogru'); o.kal = document.querySelectorAll('.sn').length; const b = fb.querySelector('.btn'); o.tek = b.textContent === 'Tekrar Dene'; b.click(); return setTimeout(() => { o.geri = !mas('.oyMain *'); o.kilit = !!(T.S && T.S.lock); ok(o); }, 60); }
            if (e) { if (!sn) { sn = performance.now(); const r = e.querySelector('.snS path'); o.alan = !!r; } else if (!g && performance.now() - sn > 420) { g = 1; const z = e.querySelector('.hlA').getBoundingClientRect(); o.kafa = z.left > -z.width * .3 && z.right < innerWidth + z.width * .3 && z.top >= 0; document.querySelector('.oyQ').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); } }
            else if (!s.lock && n++ < 400) { if (n % 12 === 1) try { s.cur.auto(false); } catch (x) {} } else if (n++ > 900) return ok({ id, hata: 'yanlış cevap olmadı' }); requestAnimationFrame(f); }; f(); })"""
        KIM = [g for g in pg.evaluate("KRCOyun.games.map(g => g.id)")]; say = {'alan': 0, 'yazi': 0}
        for id in KIM:
            s = pg.evaluate(HER, id); kontrol(not s.get('hata') and s['sn'] and s['kafa'] and s['kal'] == 0, f'sünger çıkmadı: {s}'); say['alan' if s.get('alan') else 'yazi'] += 1
            kontrol(s['dm'] == 0 and s['ym'] >= min(2, s['y']) and s['geri'] and not s['kilit'], f'sünger yanlış yeri sildi ya da yazı geri gelmedi: {s}')
        print('sünger her oyunda', len(KIM), say); kontrol(len(KIM) >= 197 and say['alan'] > 15, f'sünger dağılımı {say}')
        # dokunmadan sonuna kadar: çizim silinen oyunda da açıklama kendiliğinden açılır
        for id in ('g5-bahce', 'g8-lazer', 'g5-es', 'g5-kasa'):
            pg.evaluate("i => { KRCOyun.close(); KRCOyun.open(i, 1); KRCOyun._t.S.cur.auto(false); }", id); pg.wait_for_selector('.sn .hlA', timeout=5000); pg.wait_for_selector('.oyFb.bad', timeout=5000); pg.wait_for_selector('.sn', state='detached', timeout=2000)
        # sürerken oyundan çıkılınca bir şey kalmaz, yeni oyun etkilenmez; hareketi azaltılmış ekranda açıklama hemen açılır
        pg.evaluate("() => { KRCOyun.close(); KRCOyun.open('g5-kayip', 0); KRCOyun._t.S.cur.auto(false); }"); pg.wait_for_selector('.sn .hlA'); pg.evaluate("() => { KRCOyun.close(); KRCOyun.open('g6-asal', 0); }"); pg.wait_for_timeout(2400)   # sürenin sonunda açıklama açılmamalı: beklemek gerekiyor
        kontrol(pg.evaluate("[document.querySelectorAll('.sn').length, document.querySelectorAll('.oyFb.sc').length]") == [0, 0], 'süngerden çıkınca artık kaldı'); pg.emulate_media(reduced_motion='reduce'); s = pg.evaluate(SUN, ['g5-kayip', 0, None]); kontrol(s['ac'] < 200 and s['kalan'] == 0, f'hareket azaltılmışken sünger {s}'); pg.emulate_media(reduced_motion='no-preference')
        # aynı oyun yeniden açılınca aynı sorular gelmemeli; sayfa kapanıp açılsa da hatırlanır
        OYNA = """([id, lv]) => { KRCOyun.close(); KRCOyun.open(id, lv); const T = KRCOyun._t, L = []; for (let i = 0; i < T.S.n; i++) { if (i) T.git(i); L.push(String(T.S.t.k || T.S.t.q)); } KRCOyun.close(); return L; }"""
        pg.evaluate("localStorage.removeItem('krcGor')"); pg.reload(); olsun(pg, '() => window.KRCOyun && KRCOyun.games.length > 0', 'oyunların yüklenmesi', sure=20000)
        for id, lv, kac, en_az in [('g8-oznel', 0, 4, 32), ('g5-pizza', 0, 5, 40), ('g7-yardimci', 2, 3, 24), ('g8-ebobekok', 0, 3, 24), ('g5-sans', 1, 4, 30), ('g6-devir', 0, 2, 20)]:
            K = [k for _ in range(2) for k in pg.evaluate(OYNA, [id, lv])]
            pg.reload(); olsun(pg, '() => window.KRCOyun && KRCOyun.games.length > 0', 'oyunların yeniden yüklenmesi', sure=20000)
            K += [k for _ in range(kac - 2) for k in pg.evaluate(OYNA, [id, lv])]; print('tekrar', id, len(K), 'soruda', len(set(K)), 'farklı'); kontrol(len(set(K)) >= en_az, f'{id}: {len(K)} soruda yalnız {len(set(K))} farklı soru')
        ilk, iki = pg.evaluate(OYNA, ['g6-dortgen', 1]), pg.evaluate(OYNA, ['g6-dortgen', 1]); tum = set(ilk) | set(iki); kontrol(len(set(iki)) == 6 and len(tum) == 7, f'havuz bitince en eski soru gelmeli: {ilk} / {iki}')
        kontrol(pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('krcGor'))).length") == 7, 'sorulan sorular kaydedilmemiş')
    elif mod == 'lgs':
        pg.set_default_timeout(15000)
        def kontrol(k, ad):
            if not k: hata.append(ad)
        # LGS Durağı: her kalıbın sahnesi elle doğru çözüme getirilir; sahne ekrana sığar, İpucu üç adımda açılır, denemek can götürmez
        LG = """k => { const O = KRCOyun, G = O.byId['g8-lgsck']; O.close(); G._g = G._g || G.gen; G.gen = (lv, i) => G._g(0, i, { sr: [k, k, k, k, k] }); O.open('g8-lgsck', 0); return O._t.S.t; }"""
        art = lambda j, n: [pg.evaluate("j => document.querySelectorAll('.lgS .oyStep')[j].up.click()", j) for _ in range(n)]
        cik = lambda j: pg.evaluate("j => document.querySelectorAll('.lgS .oyStep')[j].val()", j)
        getir = lambda j, v: pg.evaluate("([j, v]) => document.querySelectorAll('.lgS .oyStep')[j].set(v)", [j, v])
        for k in pg.evaluate("Object.keys(KRCOyun.lgs.KAT)"):
            t = pg.evaluate(LG, k); pg.wait_for_selector('.lgS'); z, d, c = t['sah'], t['d'], pg.evaluate("KRCOyun._t.S.lives"); not_ = lambda: pg.inner_text('.lgS').replace('\u00a0', ' ')
            if z['t'] == 'terazi':
                v0 = cik(0); art(0, 1); kontrol(cik(0) == v0 + 1, f'{k}: + düğmesi'); kontrol('fazla' in not_() or 'Dengede' in not_(), f'{k}: terazi yazısı')
                if k == 'gizliRakam': a = t['c'] if not d['t'] else t['c'] * d['n'] // d['m']; b1 = a * d['m'] // d['n']; getir(0, a); getir(1, b1); bek = f"Toplam {2 * a * d['m']} g"
                else:
                    p, q = z['sol']['b'], z['sag']['b']; i = next(i for i in range(1, 200) if i * p % q == 0); getir(0, i); getir(1, i * p // q); bek = 'Dengede'
                kontrol('Dengede' in not_() and bek in not_(), f'{k}: dengede değil {not_()}')
            elif z['t'] == 'bol':
                g = next(g for g in range(z['max'], 1, -1) if (all(r['top'] % g == 0 for r in z['R']) if z.get('ters') else all(g % r['bol'] == 0 for r in z['R']))); getir(0, g); s = not_(); kontrol(s.count('artmadı') == 2 and all(str(r['top'] // g if z.get('ters') else g // r['bol']) in s for r in z['R']), f'{k}: bölme {g} {s}')
            elif z['t'] == 'bolen': getir(0, 48); kontrol('24' in not_() and '16' in not_(), f'{k}: {not_()}')
            elif z['t'] == 'cuval': getir(0, 4); getir(1, 7); kontrol(f"{z['a'] + 4} kg" in not_() and f"{z['b'] + 7} kg" in not_(), f'{k}: {not_()}')
            elif z['t'] == 'grup':
                h = pg.evaluate("([n, g]) => KRCOyun.lgs.coz(n, g)[0]", [d['n'], d['g']])
                for x in z['D']:
                    if x not in h and x not in (d['n'], d['g']): pg.click(f'.lgGr [data-x="{x}"]')
                kontrol(pg.locator('.lgGr.tam').count() == 2 and min(int(x) for x in pg.locator('.lgGr >> nth=1').locator('button').all_inner_texts()) == t['c'], f'{k}: takımlar {not_()}')
            elif z['t'] == 'plan':
                e = [next(w for w in range(2, 30) if all(x % w == 0 for x in K)) for K in z['K']]; getir(0, e[0]); getir(1, e[1]); kontrol(all(str(x // w) in not_() for K, w in zip(z['K'], e) for x in K) and pg.locator('.lgS .lgOl').count() == 6, f'{k}: plan {e} {not_()}')
            elif z['t'] == 'kule': getir(0, 3); kontrol(all(str(3 * x) in not_() for x in z['K']), f'{k}: {not_()}')
            elif z['t'] == 'kose':
                e = next(x[3] for x in pg.evaluate("KRCOyun.lgs.KOSE") if x[0] == d['u'] and x[1] == d['v'])
                for x in [1, e[2]] + e[3]: pg.click(f'.lgTu button:text-is("{x}")')
                T = [int(x) for x in pg.evaluate("[...document.querySelectorAll('.lgS .lgOl')].map(e => e.textContent.replace(/\\D/g, ''))")]; kontrol(sum(T) == t['c'], f'{k}: {T} {t["c"]}')
            elif z['t'] == 'yapis':
                y = pg.evaluate("([T, s]) => KRCOyun.lgs.yapis(T, s)[0]", [d['T'], d['s']]); i = pg.evaluate("a => [...document.querySelectorAll('.lgTu button')].findIndex(b => b.textContent === a)", f"{y['x']} ile {y['y']}"); pg.click(f'.lgTu button >> nth={i}'); getir(0, y['h']); kontrol(pg.locator('.lgS .lgOl').count() == 3 and str(y['x'] // y['h']) in not_(), f'{k}: {y} {not_()}')
            elif z['t'] == 'oda': e = pg.evaluate("d => KRCOyun.lgs.odaPlan(d.A, d.M, d.Z)[0]", d); getir(0, e['h1']); getir(1, e['h2']); kontrol(pg.locator('.lgS .lgOl').count() == 6, f'{k}: {not_()}')
            else: kontrol(False, 'denenmeyen sahne ' + z['t'])
            r = pg.evaluate("() => { const m = document.querySelector('.oyS').getBoundingClientRect(), b = [...document.querySelectorAll('.lgS > *')].map(e => e.getBoundingClientRect()); return [Math.round(m.top - Math.min(...b.map(r => r.top))), Math.round(Math.max(...b.map(r => r.bottom)) - m.bottom)]; }"); kontrol(max(r) <= 1, f'{k}: sahne taşıyor {r}')
            pg.click('.lgSb'); pg.wait_for_selector('.lgSk section'); kontrol(pg.locator('.lgSk section').count() == 1, f'{k}: İpucu ilk adım'); pg.click('.lgSk .btn'); pg.click('.lgSk .btn'); kontrol(pg.locator('.lgSk section').count() == 3 and pg.inner_text('.lgSk .btn') == 'Soruya Dön', f'{k}: İpucu adımları'); pg.click('.lgSk .btn'); pg.wait_for_selector('.oyPen', state='detached')
            kontrol(pg.evaluate("[KRCOyun._t.S.lives, KRCOyun._t.S.i, document.querySelectorAll('.oyMain .dogru, .oyMain .yanlis').length]") == [c, 0, 0], f'{k}: denemek soruyu etkiledi')
        # ilk yanlışta cevap söylenmez, İpucu açılır, şık elenir; ikinci yanlışta çözüm gelir; son can giderken çözüm hemen gelir
        dog = "document.querySelectorAll('.oyMain .dogru, .oyFb .oyDc').length"
        for k, ikinci in [('takas', False), ('kagit', True), ('ikiGrup', False)]:
            t = pg.evaluate(LG, k); pg.evaluate("KRCOyun._t.S.cur.auto(false)"); pg.wait_for_selector('.oyFb.bad'); kontrol(pg.evaluate(dog) == 0 and pg.inner_text('.oyFb .btn') == '💡 İpucuna Bak' and pg.evaluate("[KRCOyun._t.S.lives, KRCOyun._t.S.i]") == [2, 0], f'{k}: ilk yanlış {pg.inner_text(".oyFb")}')
            pg.click('.oyFb .btn'); pg.wait_for_selector('.lgSk section'); kontrol(pg.locator('.oyOp:disabled.gitti').count() == 1, f'{k}: yanlış şık elenmedi'); pg.keyboard.press('Escape'); pg.wait_for_selector('.oyPen', state='detached')
            pg.evaluate("ok => KRCOyun._t.S.cur.auto(ok)", ikinci); pg.wait_for_selector('.oyFb.good' if ikinci else '.oyFb.bad .oyDc'); kontrol(pg.evaluate("KRCOyun._t.S.lives") == (2 if ikinci else 1) and pg.locator('.oyOp.dogru').count() == 1, f'{k}: ikinci deneme')
        pg.evaluate(LG, 'sus'); pg.evaluate("() => { KRCOyun._t.S.lives = 1; KRCOyun._t.S.cur.auto(false); }"); pg.wait_for_selector('.oyFb.bad .oyDc'); kontrol(pg.inner_text('.oyFb .btn') == 'Sonucu Gör', 'son can giderken çözüm')
        pg.evaluate("() => { const G = KRCOyun.byId['g8-lgsck']; KRCOyun.close(); G.gen = G._g; }"); L = pg.evaluate("[0, 1, 2].map(l => { const S = {}; return [0, 1, 2, 3, 4].map(i => KRCOyun.byId['g8-lgsck'].gen(l, i, S).kalip); })"); kontrol(sorted(sum(L, [])) == sorted(pg.evaluate("Object.keys(KRCOyun.lgs.KAT)")), f'üç seviye 15 kalıbı birer kez sormuyor {L}'); print('LGS Durağı', L)
        # öteki LGS Durakları: her kalıp açılır, sahnedeki her düğme ve dokunulan yer çalışır, hiçbir şey taşmaz, İpucu üç adımdır; üç seviye bütün kalıpları bir kez kapsar
        DR = """async id => { const O = KRCOyun, G = O.byId[id], TK = Object.keys(O.lgs.K[id]), az = TK.length < 12 || !!G.lise /* az sorulu konuda ve lisede seviyeler kalıp paylaşır */, E = G.gen, h = [], bek = ms => new Promise(r => setTimeout(r, ms)), kare = e => e.getBoundingClientRect();
          for (const k of Object.keys(O.lgs.K[id])) { O.close(); G.gen = (lv, i, S) => E(0, 0, { sr: [k, k, k, k, k] }); O.open(id, 0); await bek(20); const s = document.querySelector('.lgS'), S = O._t.S, can = S.lives;
            const k0 = k, olc = ne => { const m = kare(document.querySelector('.oyS')), b = [...s.children].map(kare), ma = document.querySelector('.oyMain'), t = Math.max(m.top - Math.min(...b.map(r => r.top)), Math.max(...b.map(r => r.bottom)) - m.bottom, Math.max(...b.map(r => r.right)) - innerWidth, ma.scrollHeight - ma.clientHeight, kare(document.querySelector('.lgSb')).bottom - innerHeight, ...[document.querySelector('.oyC')].map(e => e.scrollHeight - e.clientHeight), ...[...document.querySelectorAll('.oyOp, .oyQ')].map(e => Math.max(e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight))); if (t > 1) h.push(`${k}: ${ne} ${Math.round(t)} px taşıyor`); const rk = c => (c.match(/[\\d.]+/g) || []).map(Number), par = c => { const [a, b, d] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * a + .7152 * b + .0722 * d; }, zem = rk(getComputedStyle(document.body).backgroundColor).slice(0, 3);
              s.querySelectorAll('svg text').forEach(x => { if (!x.textContent.trim()) return; const r = kare(x), T = getComputedStyle(x); let z = zem; [...x.ownerSVGElement.querySelectorAll('rect,path,circle')].filter(e => e.compareDocumentPosition(x) & 4 && getComputedStyle(e).fill !== 'none').forEach(e => { const p = e.ownerSVGElement.createSVGPoint(); p.x = r.left + r.width / 2; p.y = r.top + r.height / 2; if (!e.isPointInFill(p.matrixTransform(e.getScreenCTM().inverse()))) return; const c = getComputedStyle(e), f = rk(c.fill), o = (f[3] === undefined ? 1 : f[3]) * c.fillOpacity; z = z.map((v, i) => v * (1 - o) + f[i] * o); }); if (/stroke/.test(T.paintOrder) && T.stroke !== 'none' && parseFloat(T.strokeWidth) >= 3) z = rk(T.stroke).slice(0, 3); /* çevresi zemin rengiyle hâlelenen yazı */
                const a = par(rk(T.fill).slice(0, 3)), b = par(z), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (k < 3 && !x.closest('[opacity]')) h.push(`${k0} “${x.textContent}” okunmuyor ${k.toFixed(1)}`); });
              if (/NaN|undefined|Infinity/.test(s.innerHTML)) h.push(`${k}: ${ne} bozuk değer`); };
            olc('ilk hâl'); const st = [...s.querySelectorAll('.oyStep')]; for (const x of st) { const v = x.val(), once = s.innerHTML; x.up.click(); if (x.val() === v) h.push(k + ': + düğmesi'); if (s.innerHTML === once) h.push(k + ': + hiçbir şeyi değiştirmedi'); for (let i = 0; i < 40; i++) x.up.click(); olc('en çok'); x.set(v); }
            const d = s.querySelector(s.querySelector('.lgHn') ? '.lgTu button' : '[data-d], .lgKa button:not([disabled])'); /* basamak tablosunda tuş takımı yazar */ if (d) { const once = s.innerHTML; d.dispatchEvent(new MouseEvent('click', { bubbles: true })); await bek(5); if (s.innerHTML === once) h.push(k + ': dokununca değişmedi'); olc('dokununca'); }
            document.querySelector('.lgSb').click(); await bek(5); const b = () => document.querySelector('.lgSk .btn'); b().click(); b().click(); if (document.querySelectorAll('.lgSk section').length !== 3 || b().textContent !== 'Soruya Dön') h.push(k + ': İpucu'); b().click(); if (S.lives !== can || S.i) h.push(k + ': denemek soruyu etkiledi'); }
          G.gen = E; O.close(); const L = [0, 1, 2].flatMap(l => { let S = {}; const r = []; for (let i = 0; i < 60; i++) { if (i % 5 === 0) S = {}; r.push(E(l, i % 5, S).kalip); } const F = [...new Set(r)]; if (az && F.length !== 5) h.push('seviyede beş ayrı kalıp yok ' + F); return F; }); if ((az ? [...new Set(L)] : L).sort().join() !== TK.slice().sort().join()) h.push('seviyeler kalıpları birer kez kapsamıyor ' + L); return [Object.keys(O.lgs.K[id]).length, h]; }"""
        for i, n in {'g8-lgsus': 21, 'g8-lgskk': 31, 'g8-lgsva': 12, 'g8-lgsol': 13, 'g8-lgsce': 20, 'g8-lgsdd': 18, 'g8-lgses': 13, 'g8-lgsuc': 16, 'g8-lgseb': 7, 'g8-lgsdg': 6, 'g8-lgsgc': 7, 'g5-burs': 20, 'g6-burs': 20, 'g7-burs': 20, 'g8-burs': 20, 'g9-burs': 20, 'g9-uslu': 11, 'g9-koklu': 13, 'g9-aralik': 10, 'g9-kumeler': 10, 'g9-islem': 11, 'g9-dogrusal': 14, 'g9-mutlak': 13, 'g9-denklem': 11, 'g9-ucgenaci': 11, 'g9-ucgenes': 9, 'g9-donusum': 9, 'g9-kosul': 10, 'g9-benzer': 10, 'g9-tales': 11, 'g9-oklid': 10, 'g9-pisagor': 13, 'g9-algoritma': 11, 'g9-cizge': 11, 'g9-baglac': 10, 'g9-niceleyici': 10, 'g9-ozet': 10, 'g9-grafik': 10, 'g9-yorum': 11, 'g9-deney': 10, 'g9-teorik': 12, 'g10-trig': 14, 'g10-birim': 12, 'g10-aciortay': 12, 'g10-merkez': 13, 'g10-alan': 12, 'g10-sinkos': 12, 'g10-iki': 11, 'g10-iliski': 10, 'g10-bolen': 14, 'g10-ebob': 14, 'g10-kalan': 13, 'g10-ozellik': 13, 'g10-karesel': 14, 'g10-karekok': 12, 'g10-birbolu': 13, 'g10-ters': 14, 'g10-esitsizlik': 14, 'g10-sayma': 15, 'g10-secme': 12, 'g10-algoritma': 12, 'g10-uzaklik': 15, 'g10-egim': 14, 'g10-dogru': 12, 'g10-kosullu': 11, 'g10-agac': 12, 'g10-bayes': 12, 'g11-serpme': 12, 'g11-korel': 11, 'g11-paralel': 13, 'g11-yamuk': 12, 'g11-aile': 10, 'g11-cokgen': 9, 'g11-duzgun': 10, 'g11-radyan': 11, 'g11-trigf': 13, 'g11-dalga': 14, 'g11-trigd': 13, 'g11-ustel': 14, 'g11-log': 12, 'g11-logk': 12, 'g11-logd': 13, 'g11-bileske': 13, 'g11-islem': 12}.items(): r = pg.evaluate(DR, i); print(i, r[0], r[1][:3]); kontrol(r[0] == n and not r[1], f'{i}: {r}')
    elif mod == 'lise':
        # lise durağının sayfası: Göster'in her adımı ve sürgülerin uçları (taşma, okunurluk, bozuk değer), Oynat/Durdur, Oyna'nın beş hedefi ve rekoru, Sına, geri tuşu, Tema Testi ve haritası
        pg.set_default_timeout(15000)
        def kontrol(k, ad):
            if not k: hata.append(ad)
        SAY = """async id => { const O = KRCOyun, L = O.lise, G = O.byId[id], h = [], kare = e => e.getBoundingClientRect(), bek = ms => new Promise(r => setTimeout(r, ms)), rk = c => (c.match(/[\\d.]+/g) || []).map(Number), par = c => { const [a, b, d] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * a + .7152 * b + .0722 * d; };
          const bak = ne => { const P = document.querySelector('.lsP'), k = kare(P), W = document.querySelector('.lsW'), K = document.querySelector('.lsK'); if (/NaN|undefined|Infinity/.test(P.innerHTML)) h.push(ne + ': bozuk değer'); if (k.width < 180 || k.height < 120) h.push(`${ne}: tahta küçük ${Math.round(k.width)}×${Math.round(k.height)}`); if (W.scrollHeight > W.clientHeight + 1 || W.scrollWidth > W.clientWidth + 1 || kare(W.lastElementChild).bottom > innerHeight + 1) h.push(ne + ': sayfa taşıyor'); if (K && (K.scrollHeight > K.clientHeight + 1 || kare(K).bottom > innerHeight + 1)) h.push(`${ne}: sürgüler taşıyor ${K.scrollHeight - K.clientHeight}`);
            document.querySelectorAll('.lsD:not([hidden]), .lsY:not([hidden]) p, .lsQ, .lsR1, .lsR1 button, .lsU h2').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) h.push(`${ne}: sığmayan yazı ${e.textContent.slice(0, 40)}`); }); const D = document.querySelector('.lsD:not([hidden])'); if (D && (kare(D).right > k.right || kare(D).bottom > k.top + k.height * .62)) h.push(ne + ': yazı kutusu tahtayı kaplıyor'); const Y = document.querySelector('.lsY:not([hidden])'); if (Y && kare(Y).bottom > innerHeight) h.push(ne + ': açıklama taşıyor');
            P.querySelectorAll('svg text').forEach(x => { if (!x.textContent.trim()) return; const r = kare(x); if (r.right < k.left || r.left > k.right || r.bottom < k.top || r.top > k.bottom) return; if (r.left < k.left - 3 || r.right > k.right + 3 || r.top < k.top - 6 || r.bottom > k.bottom + 6) h.push(`${ne}: “${x.textContent}” tahtadan taşıyor`); const T = getComputedStyle(x); let z = rk(getComputedStyle(P).backgroundColor).slice(0, 3); if (/stroke/.test(T.paintOrder) && T.stroke !== 'none') z = rk(T.stroke).slice(0, 3); else [...x.ownerSVGElement.querySelectorAll('rect,path,circle')].filter(e => e.compareDocumentPosition(x) & 4 && getComputedStyle(e).fill !== 'none').forEach(e => { const p = e.ownerSVGElement.createSVGPoint(); p.x = r.left + r.width / 2; p.y = r.top + r.height / 2; if (!e.isPointInFill(p.matrixTransform(e.getScreenCTM().inverse()))) return; const c = getComputedStyle(e), f = rk(c.fill), o = (f[3] === undefined ? 1 : f[3]) * c.fillOpacity; z = z.map((v, i) => v * (1 - o) + f[i] * o); }); const a = par(rk(T.fill).slice(0, 3)), b = par(z), s = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (s < 2.7) h.push(`${ne}: “${x.textContent}” okunmuyor ${s.toFixed(1)}`); }); };
          O.close(); G._s = 'g'; O.open(id); await bek(30); const Z = () => L._t.Z, T = G.goster; bak('açılış'); if (!document.querySelector('.lsY').hidden) h.push('açıklama erken');
          for (let i = 0; i < T.adim.length; i++) { const ms = T.adim[i].ms; T.adim[i].ms = 0; Z().g.adim(i); T.adim[i].ms = ms; bak(`adım ${i + 1}`); if (T.adim[i].v.length !== T.p.length) h.push(`adım ${i + 1}: sürgü sayısı`); T.adim[i].v.forEach((v, j) => { const p = T.p[j]; if (p.sec ? !p.sec[v] : v < p.min || v > p.max || Math.abs((v - p.min) / (p.by || 1) - Math.round((v - p.min) / (p.by || 1))) > 1e-9) h.push(`adım ${i + 1}: ${j + 1}. sürgü ${v} olamaz`); }); }
          const S = [...document.querySelectorAll('.lsR1')]; for (let j = 0; j < S.length; j++) { const g = S[j].querySelector('input'); if (g) for (const v of [g.max, g.min]) { g.value = v; g.dispatchEvent(new Event('input', { bubbles: true })); Z().g.P.hemen(); bak(`${j + 1}. sürgü ${v}`); } else [...S[j].querySelectorAll('button')].reverse().forEach(b => { b.click(); Z().g.P.hemen(); bak(`${j + 1}. seçim ${b.textContent}`); if (b.getAttribute('aria-pressed') !== 'true') h.push('seçim işaretlenmedi'); }); } if (!document.querySelector('.lsY').hidden) h.push('sürgüye dokununca açıklama kapanmadı');
          /* bütün sürgüler birlikte uçlarda */ for (const u of ['min', 'max']) { T.p.forEach((p, j) => { Z().g.v[j] = p.sec ? 0 : p[u]; }); Z().g.P.hemen(); bak('hepsi ' + u); }
          const E = G.oyna, PR = E.p || T.p, uy = (v, j) => { const p = PR[j]; return p.sec ? Number.isInteger(v) && !!p.sec[v] : v >= p.min && v <= p.max && Math.abs((v - p.min) / (p.by || 1) - Math.round((v - p.min) / (p.by || 1))) < 1e-9; }, C = new Set(); for (let i = 0; i < 5; i++) for (let k = 0; k < 120; k++) { const z = E.hedef(i), c = E.coz(z); C.add(i + JSON.stringify(z)); if (!c || c.length !== PR.length || !c.every(uy) || !E.ok(c, z)) { h.push(`hedef ${i + 1} çözülemiyor ${JSON.stringify(z)} → ${JSON.stringify(c)}`); break; } if (/undefined|NaN/.test([typeof E.soru === 'function' ? E.soru(z) : E.soru, E.tamam ? E.tamam(c, z) : '', E.neden ? E.neden(c, z) : ''].join())) { h.push('hedef yazısı bozuk'); break; } } if (C.size < 14) h.push('az çeşit hedef ' + C.size);
          return [T.adim.length, C.size, [...new Set(h)]]; }"""
        # çizimli sorular Günün 5 Sorusu ekranında da okunur: her kalıbın en uzun yazılısı denenir
        GNL = """id => { const O = KRCOyun, G = O.byId[id], K = O.lgs.K[id], h = []; for (const k of Object.keys(K).filter(k => K[k].gun)) { let e = null, n = 0; for (let i = 0; i < 60; i++) { const s = O.krs.cevir(G.gen(0, 0, { sr: [k] }), G.e, id); if (!s || !O._m.sigar(s)) continue; const u = O.krs.duz(s.q).length + 1.5 * Math.max(...s.opts.map(x => O.krs.duz(x).length)) * (Math.max(...s.opts.map(x => O.krs.duz(x).length)) > 14 ? 2 : 0); if (u > n) { n = u; e = s; } } if (!e) { if (K[k].gun === 2) h.push(k + ': günün sorusu olamıyor'); continue; } e.G = G; O.gunAc(G.g); const Q = O._m.Q; Q.L = Array(5).fill(e); Q.r = { t: Q.t, k: 0, c: [], d: 0 }; O._m.gunSoru(); const z = (%s)(); if (z.length) h.push(`${k}: ${z[0]} (${n} harf)`); O.close(); } return h; }""" % BAK
        SG = int(re.match(r'g(\d+)', on[0]).group(1)) if on else 9   # sınıf: “lise” 9. sınıf, “lise g10” 10. sınıf, “lise g10-trig” tek durak
        for id in [x for x in pg.evaluate("KRCOyun.games.filter(g => g.lise).map(g => g.id)") if any(x.startswith(o + ('-' if o.isalnum() else '')) for o in on or ['g9'])]:
            r = pg.evaluate(SAY, id); print(id, r[0], 'adım', r[1], 'hedef', r[2][:4]); kontrol(r[0] >= 5 and not r[2], f'{id}: {r[2][:6]}')
            # Oyna: beş hedef, rekor kaydı
            pg.evaluate("() => { const K = KRCOyun.kayit(); delete K.ls; KRCOyun.lise._t.git('o'); }")
            for i in range(5):
                pg.wait_for_function("i => { const z = KRCOyun.lise._t.Z.o; return z.i === i && !document.querySelector('.lsP.tam'); }", arg=i); tasan = pg.evaluate("() => { const W = document.querySelector('.lsW'), K = document.querySelector('.lsK'), P = document.querySelector('.lsP').getBoundingClientRect(); return [W.scrollHeight - W.clientHeight, K.scrollHeight - K.clientHeight, P.height < 100 ? 99 : 0, document.querySelectorAll('.lsH .v').length]; }"); kontrol(max(tasan[:3]) <= 1 and tasan[3] == i, f'{id} hedef {i + 1}: {tasan}')
                pg.evaluate("() => { const z = KRCOyun.lise._t.Z.o; if (z.T.dene) { const c = z.T.coz(z.h), dg = p => p.sec ? p.sec.map((x, j) => j) : Array.from({ length: Math.round((p.max - p.min) / (p.by || 1)) + 1 }, (x, j) => Math.round((p.min + j * (p.by || 1)) * 1e6) / 1e6), w = z.T.p.flatMap((p, j) => dg(p).map(a => c.map((x, i) => i === j ? a : x))).find(u => !z.T.ok(u, z.h)); if (!w) throw new Error('yanlış değer bulunamadı'); w.forEach((x, j) => { z.v[j] = x; }); z.bak(true); if (!document.querySelector('.lsQ .yn')) throw new Error('yanlış denemede uyarı yok'); } z.T.coz(z.h).forEach((x, j) => { z.v[j] = x; }); z.S.ciz(); z.bak(); }")
            pg.wait_for_selector('.lsSon'); kontrol(pg.evaluate("i => KRCOyun.kayit().ls[i] > 0", id) and 'İlk rekorun' in pg.inner_text('.lsSon'), f'{id}: rekor yazılmadı'); pg.click('.lsSon .sec'); kontrol(pg.locator('.lsSn .oyLv').count() == 3 and pg.evaluate("(() => { const e = document.querySelector('.lsB'); return e.scrollWidth <= e.clientWidth + 1; })()"), f'{id}: Sına bölümü')
            pg.click('.lsSn .oyLv >> nth=0'); pg.wait_for_selector('.oyMain .oyOp'); kontrol(pg.evaluate("[KRCOyun._t.scr, KRCOyun._t.S.n, !document.querySelector('.lsA')]") == ['play', 5, True], f'{id}: Sına açılmadı'); pg.evaluate('history.back()'); pg.wait_for_selector('.lsSn'); kontrol(pg.evaluate("g => [KRCOyun.kayit().last.id, KRCOyun.kayit().ld[g]]", SG) == [id, id], f'{id}: son açılan'); pg.evaluate('KRCOyun.close()'); hata += [f'{id} günün sorusu {o}' for o in pg.evaluate(GNL, id)]
        # Oynat: adımlar kendiliğinden ilerler, Durdur bekletir, oklar elle gezdirir, Baştan başa alır
        pg.evaluate("() => { KRCOyun.byId['g9-dogrusal']._s = 'g'; KRCOyun.open('g9-dogrusal'); }"); pg.click('.lsKo'); pg.wait_for_function("KRCOyun.lise._t.Z.g.a >= 1"); kontrol('Durdur' in pg.inner_text('.lsKo'), 'Oynat düğmesi'); pg.click('.lsKo'); i = pg.evaluate("KRCOyun.lise._t.Z.g.a"); pg.wait_for_timeout(700); kontrol(pg.evaluate("[KRCOyun.lise._t.Z.g.a, KRCOyun.lise._t.Z.g.oynuyor]") == [i, False] and 'Oynat' in pg.inner_text('.lsKo'), 'Durdur')
        pg.click('.lsY button >> nth=1'); pg.wait_for_function("i => KRCOyun.lise._t.Z.g.a === i + 1", arg=i); pg.click('.lsY button >> nth=0'); pg.wait_for_function("i => KRCOyun.lise._t.Z.g.a === i", arg=i); pg.click('.lsO .sec'); pg.wait_for_function("JSON.stringify(KRCOyun.lise._t.Z.g.v) === '[1,0,0]'"); kontrol(pg.is_hidden('.lsY'), 'Baştan'); pg.focus('.lsR1 input >> nth=0'); pg.keyboard.press('ArrowRight'); kontrol(pg.evaluate("KRCOyun.lise._t.Z.g.v[0]") == 1.5, 'klavye ile sürgü'); pg.keyboard.press('Escape'); pg.wait_for_selector('.oyPlay', state='detached')
        # Tema Testi: 10 soru, bitince kupa; haritada bayrak kupaya döner, Devam Et son açılanı gösterir
        pg.evaluate("() => { const O = KRCOyun, e = document.getElementById('L'); e.className = 'oyWrap'; O._t.setGrade(%d); O.mount(e); }" % SG); T = pg.evaluate("g => KRCOyun.UN(g).map(t => t.k)", SG); kontrol(pg.locator('.hrt.lise .hrN.tt').count() == len(T) and pg.locator('.hrt .ali').count() == 0 and pg.locator('.oyGr.snf button').count() >= 5, 'lise haritası')
        for t in T:
            pg.click(f'.hrN[data-oy="g{SG}-{t}tt"]'); kontrol(pg.locator('.oyLv').count() == 1 and 'Teste Başla' in pg.inner_text('.oyLv'), f'{t}: test girişi'); pg.click('.oyLv'); K = []
            for _ in range(2000):
                z = pg.evaluate("() => { const T = KRCOyun._t; if (T.scr !== 'play') return [1]; if (!T.S.lock) { const k = T.S.t.k; T.S.cur.auto(true); return [0, k.split('|')[0]]; } const f = document.querySelector('.oyFb.sc'); if (f) (f.querySelector('.btn') || f).click(); return [0]; }")
                if z[0]: break
                if len(z) > 1: K.append(z[1])
                pg.wait_for_timeout(15)
            n = pg.evaluate("([s, t]) => KRCOyun.games.filter(g => g.g === s && g.t === t && g.lise).length", [SG, t]); kontrol(len(K) == 10 and len(set(K)) == min(10, n), f'{t} testi: {len(K)} soru, {len(set(K))} durak'); kontrol(pg.evaluate("([s, t]) => KRCOyun.yildiz(`g${s}-${t}tt`)[0]", [SG, t]) == 3 and pg.locator('.oyEnd [data-o=lv]').count() == 0, f'{t}: test bitti'); pg.click('.oyEnd [data-o=list]'); pg.wait_for_selector('.oyPlay', state='detached'); kontrol('🏆' in pg.inner_text(f'.hrN[data-oy="g{SG}-{t}tt"]'), f'{t}: haritada kupa yok')
        kontrol(f'🏆 {len(T)} / {len(T)}' in pg.inner_text('.oyInfo'), 'kupa sayısı ' + pg.inner_text('.oyInfo')); s = pg.inner_text('.dvm'); pg.click('.dvm'); pg.wait_for_selector('.lsU h2'); kontrol(pg.inner_text('.lsU h2') in s and 'Devam Et' in s, 'Devam Et ' + s); pg.evaluate('KRCOyun.close()')
        # harita her ende: adlar ve düğmeler üst üste binmez, taşmaz
        ilkB = pg.viewport_size
        for w, h in [(280, 568), (320, 568), (347, 716), (430, 900), (700, 390), (774, 800), (1000, 1200)]:
            pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_function("() => { const H = document.querySelector('.hrt'); return H.dataset.b === H.clientWidth + 'x' + H.clientHeight; }")
            for o in pg.evaluate("""() => { const o = [], H = document.querySelector('.hrt'), k = H.getBoundingClientRect(), L = [...H.querySelectorAll('.hrN')].flatMap(n => [n.querySelector('.hrI'), n.querySelector('b')].map(e => [n.textContent, n, e.getBoundingClientRect()])); L.forEach((a, i) => { if (a[2].left < k.left - 1 || a[2].right > k.right + 1) o.push('haritadan taşan ' + a[0]); const A = a[1].closest('.hrA').getBoundingClientRect(); if (a[2].left < A.left - 2 || a[2].right > A.right + 2) o.push('adadan taşan ' + a[0]); L.slice(i + 1).forEach(b => { if (a[1] !== b[1] && a[2].left < b[2].right - 1 && b[2].left < a[2].right - 1 && a[2].top < b[2].bottom - 1 && b[2].top < a[2].bottom - 1) o.push('üst üste ' + a[0] + ' / ' + b[0]); }); }); H.querySelectorAll('.lsm').forEach(e => { if (e.scrollWidth > e.closest('.hrI').clientWidth - 2 || e.getBoundingClientRect().width > e.closest('.hrI').getBoundingClientRect().width - 6) o.push('sığmayan işaret ' + e.textContent); }); return o; }"""): hata.append(f'lise haritası {w}x{h}: {o}')
        pg.set_viewport_size(ilkB); pg.click('[data-oyv]'); kontrol(pg.locator('.oyPat.tt').count() == len(T) and pg.locator('.oyCard .lsm').count() == pg.evaluate("s => KRCOyun.games.filter(g => g.lise && g.g === s).length", SG), 'liste görünümü'); pg.click('[data-oyv]'); pg.click('[data-oyk="2"]'); kontrol(pg.locator('[data-oyd]').count() == len(T) + 1, 'lisede İki Kişilik')
    elif mod == 'kontrol':
        # lise duraklarındaki her işaret sitenin yazı tipinde (Poppins ya da küçük işaret dosyası) var: hiçbir telefonda boş kare çıkmaz
        CSS = (ROOT / 'oyun/oyun.css').read_text(encoding='utf-8'); VAR = {k for a, b in re.findall(r'U\+([0-9A-F]+)(?:-([0-9A-F]+))?', re.search(r'"KRC Isaret".*?unicode-range:([^}]+)', CSS).group(1)) for k in range(int(a, 16), int(b or a, 16) + 1)} | set(range(0xA0, 0x180)) | {ord(c) for c in '–—‘’“”„•…‰‹›−∕⁄'}
        eksik = {c + ' ' + hex(ord(c)): f.name for f in sorted((ROOT / 'oyun').glob('l*.js')) if re.fullmatch(r'l(ise|\d+[a-z])', f.stem) for c in set(f.read_text(encoding='utf-8')) if ord(c) > 126 and ord(c) not in VAR and c not in '✓✗✕▶❚★○●️̂̅' and ord(c) < 0x1F000}
        if eksik: hata.append(f'yazı tipinde olmayan işaret {eksik}')
        if n != 197 or pg.evaluate('new Set(KRCOyun.games.map(g => g.id)).size') != n: hata.append(f'oyun sayısı {n}')
        [pg.add_script_tag(path=str(ROOT / 'tests' / f)) for f in ('oyun_kontrol.js', 'lise_kontrol.js')]
        top = 0
        dene = on or ['g5', 'g6', 'g7', 'g8']
        for s in dene:
            r = pg.evaluate('([a, n]) => oyunKontrol(a, n)', [s, int(os.environ.get('ADET', 160))]); top += r['say']; hata += r['hata']
            for k, d in r['dag'].items():
                if sum(d) >= 200 and max(d) > sum(d) * 0.42: hata.append(f'{k}: doğru cevap hep aynı yerde {d}')
        # denetleyicinin kendisi çalışıyor mu: doğru şık kaydırılınca yakalamalı
        y = pg.evaluate("""S => ['g5-aci', 'g6-indirim', 'g7-oran', 'g8-pisagor', 'g8-silindir', 'g5-iddia', 'g5-cember', 'g6-iddia', 'g7-iddia', 'g7-ondalik', 'g7-problem', 'g7-kur', 'g7-adil', 'g8-iddia', 'g8-ikidogru', 'g8-algo', 'g8-yeterli', 'g8-lgsck', 'g8-lgsus', 'g8-lgskk', 'g8-lgsva', 'g8-lgsol', 'g8-lgsce', 'g8-lgsdd', 'g8-lgses', 'g8-lgsuc', 'g8-lgseb', 'g8-lgsdg', 'g8-lgsgc', 'g5-burs', 'g6-burs', 'g7-burs', 'g8-burs', ...KRCOyun.games.filter(g => g.lise).map(g => g.id)].filter(id => S.some(k => id.startsWith(k)) && !oyunKontrol(id, 12, 3, t => t.opts ? Object.assign({}, t, { a: (t.a + 1) % t.opts.length }) : t).hata.length)""", dene)
        if y: hata.append('denetleyici bozuk cevabı kaçırdı: ' + ', '.join(y))
        print('denetlenen soru', top)
        # satır sonları: telefonun en darından tablete; bir de gerçekten yanlış yapılan soruda
        if not on:
            ilk = pg.viewport_size; pg.evaluate("() => document.fonts.ready")
            for w, h in [(320, 568), (390, 844), (600, 900)]: pg.set_viewport_size({'width': w, 'height': h}); r = pg.evaluate('satirKontrol(2)'); print('satır sonu', w, r['say']); hata += [f'{w}: {x}' for x in r['hata']]
            for id in ('g5-kayip', 'g6-aci', 'g7-ondalik'):
                for k in range(4):
                    pg.evaluate("([id, k]) => { KRCOyun.close(); KRCOyun.U.seed(k + 40); KRCOyun.open(id, 1); KRCOyun._t.git(k); }", [id, k]); pg.wait_for_selector('.oyOp'); pg.evaluate("KRCOyun._t.S.cur.auto(false)"); pg.wait_for_selector('.oyFb.bad'); m = pg.evaluate("satirBak(document.querySelector('.oyFbT > div'))")
                    if m: hata.append(f'{id} yanlış cevap kutusu: {m}')
            pg.evaluate("() => { KRCOyun.U.seed(null); KRCOyun.close(); }"); pg.set_viewport_size(ilk)
    elif mod == 'karsi':
        # Ali Hoca'yı Yen ve Düello: sorular bağımsız denetlenir, sonra her ünite baştan sona oynanır (sığıyor mu, şekildeki yazı okunuyor mu)
        [pg.add_script_tag(path=str(ROOT / 'tests' / f)) for f in ('oyun_kontrol.js', 'lise_kontrol.js')]; r = pg.evaluate('n => karsiKontrol(n)', int(os.environ.get('ADET', 40))); hata += r['hata']; print('denetlenen soru', r['say'], 'şıklara dağılım', r['dag'], 'en az çeşit', sorted(r['fark'].items(), key=lambda x: x[1])[:6])
        if max(r['dag']) > sum(r['dag']) * 0.34: hata.append(f"doğru cevap hep aynı yerde {r['dag']}")
        for k, v in r['fark'].items():
            if v < min(25, int(os.environ.get('ADET', 40)) * 0.6): hata.append(f'{k}: yalnız {v} farklı soru')
        T = pg.evaluate("Object.keys(KRCOyun.T).map(Number).flatMap(g => KRCOyun.UN(g).map(t => [g, t.k]))"); print('ünite', len(T)); kontrol = lambda k, ad: None if k else hata.append(ad)
        T = [x for x in T if not on or any(f'{x[0]}{x[1]}'.startswith(o) for o in on)]; acikta = 0
        def hal(ad, son=None):   # sahne: yerler puanla uyumlu mu, taşan ya da üst üste binen var mı (hareketi azaltılmış ekranda, dururken)
            pg.wait_for_function(RESIM); [hata.append(f'{ad} halat: {o}') for o in pg.evaluate(HAL)]
            if son is not None: s = pg.evaluate("() => { const h = KRCOyun._k.P.h; return [h.K.map(k => k.kare), document.querySelectorAll('.k0 .hlKp').length, document.querySelectorAll('.hlKp').length]; }"); kontrol(s == ([[14, 13], 1, 1] if son else [[13, 14], 0, 0]), f'{ad} sahnenin sonu {s}')
            else: s = pg.evaluate("() => { const P = KRCOyun._k.P, h = P.h; return [h.K[0].f, P.ben / 3, h.K[1].f, P.can / 10, h.K.every(k => k.kare < 0 && k.h === 0 && Math.abs(k.d - (h.dMin + h.yol[k.i] * k.f)) < .01)]; }"); kontrol(abs(s[0] - s[1]) < .01 and abs(s[2] - s[3]) < .01 and s[4], f'{ad} halattaki yerler puana uymuyor {s}')
        for sira, (g, k) in enumerate(T):
            dur_ = sira % 2 == 0; pg.emulate_media(reduced_motion='reduce' if dur_ else 'no-preference')
            # uzun kulak ve şapkalı karakterler de sahneye sığmalı; süslü karakter düelloda da seçilidir
            pg.evaluate("s => { const K = KRCOyun.kayit(); if (s) K.sus = s; else delete K.sus; }", [{'k': 'tavsan', 's': 'parti'}, None, {'k': 'boynuz'}, None, {'k': 'aslan', 's': 'elmas'}, None][sira % 6])
            if g < 9:   # lisede Ali Hoca'yı Yen yok, yerinde Tema Testi var
                pg.evaluate('([g, k]) => KRCOyun.patron(g, k)', [g, k]); bak(f'{g}{k} giriş'); pg.evaluate("document.querySelector('[data-kr=basla]').click()"); y = 0; son = time.time() + 30
                while time.time() < son:
                    s = pg.evaluate("[KRCOyun._k.P.scr, KRCOyun._k.P.kilit, KRCOyun._k.P.n, KRCOyun._k.P.can, KRCOyun._k.P.ben]")
                    if s[0] != 'oyun': break
                    if s[1]: pg.wait_for_timeout(15); continue
                    if not y or s[2] > y:
                        y = s[2]; bak(f'{g}{k} soru {y}')
                        if dur_: hal(f'{g}{k} soru {y}')
                    if s[2] == 2 and s[4] == 3: pg.evaluate("KRCOyun._k.cevap((KRCOyun._k.P.s.a + 1) % KRCOyun._k.P.s.opts.length)"); otur(); bak(f'{g}{k} yanlış'); a = pg.evaluate(USTUNE); acikta += a == 1; kontrol(a >= 0, f'{g}{k}: çözüm sorunun üstünde'); kontrol(pg.evaluate("KRCOyun._k.P.can") == s[3], 'yanlışta can azaldı'); hal(f'{g}{k} yanlış') if dur_ else None; pg.evaluate("document.querySelector('.oyFb .btn').click()")
                    else: pg.evaluate("KRCOyun._k.cevap(KRCOyun._k.P.s.a)")
                    pg.wait_for_timeout(20)
                for _ in range(80):
                    if pg.evaluate("KRCOyun._k.P.scr") == 'son': break
                    pg.wait_for_timeout(15)
                s = pg.evaluate("[KRCOyun._k.P.scr, KRCOyun._k.P.can, KRCOyun._k.P.ben, KRCOyun._k.P.y]"); kontrol(s == ['son', 0, 2, 1], f'{g}{k} yenme {s}'); bak(f'{g}{k} son'); hal(f'{g}{k} son', True); pg.evaluate('KRCOyun.close()')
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
                if s[2] == 0:
                    bak(f'{g}{k} düello sonuç'); pg.wait_for_function(RESIM); hata += [f'{g}{k} düello halat: {o}' for o in (pg.evaluate(HAL) if dur_ else [])]
                    z = pg.evaluate("() => { const D = KRCOyun._k.D, f = (D.p[0] - D.p[1]) * .09; return [D.h.length, D.h.every(h => Math.abs(h.K[0].f - .5 - f) < .01 && Math.abs(h.K[1].f - .5 + f) < .01), [...document.querySelectorAll('.dlY')].every(y => { const n = y.querySelector('.dlN'), a = n.getBoundingClientRect(), b = y.getBoundingClientRect(); return a.top >= b.top - 1 && a.bottom <= b.bottom + 1 && n.scrollHeight <= n.clientHeight + 1; })]; }"); kontrol(z == [2, True, True], f'{g}{k} düelloda halat {z}')
            s = pg.evaluate("[KRCOyun._k.D.scr, KRCOyun._k.D.p[0] + KRCOyun._k.D.p[1]]"); kontrol(s == ['son', 10], f'{g}{k} düello bitmedi {s}'); bak(f'{g}{k} düello son'); pg.wait_for_function(RESIM); hata += [f'{g}{k} düello son halat: {o}' for o in (pg.evaluate(HAL) if dur_ else [])]; kontrol(not dur_ or pg.evaluate("() => { const D = KRCOyun._k.D, k = D.p[0] > D.p[1] ? 0 : 1; return D.h[0].K[k].kare === 14 && D.h[0].K[1 - k].kare === 13; }"), f'{g}{k} düello sonunda yanlış taraf suda'); pg.evaluate('KRCOyun.close()')
            if js: hata.append(f'{g}{k} JS: ' + js[0][:200]); js.clear()
        n8 = sum(g < 9 for g, _ in T); print('çözümü sorunun altında duran', acikta, '/', n8); kontrol(pg.viewport_size['height'] < 700 or pg.viewport_size['width'] > pg.viewport_size['height'] or not n8 or acikta > n8 * 0.4, f'dikey ekranda çözüm hep sorunun üstüne biniyor ({acikta})')
        # tablet: sahne iki yarının altında durur, soruyla üst üste binmez; öne geçen tarafa kayar, donan tarafın ayağı kayar ama yeri değişmez
        ilk = pg.viewport_size; pg.set_viewport_size({'width': 1340, 'height': 800}); pg.emulate_media(reduced_motion='reduce')
        for g, k in T[::5]:
            pg.evaluate('([g, k]) => KRCOyun.duello(g, k)', [g, k]); pg.evaluate("document.querySelector('[data-dl=basla]').click()"); pg.wait_for_function("KRCOyun._k.D.scr === 'oyun'")
            for j in range(4):
                pg.wait_for_function("j => KRCOyun._k.D.i === j && !KRCOyun._k.D.kilit", arg=j); bak(f'{g}{k} tablet {j + 1}'); pg.wait_for_function(RESIM); hata += [f'{g}{k} tablet halat: {o}' for o in pg.evaluate(HAL)]
                z = pg.evaluate("() => { const h = document.querySelector('.dlH').getBoundingClientRect().top; return [...document.querySelectorAll('.dlY .oyOp')].every(b => b.getBoundingClientRect().bottom <= h + 2); }"); kontrol(z, f'{g}{k} tablet: şıklar sahnenin altında kalıyor')
                z = pg.evaluate("j => { const K = KRCOyun._k, D = K.D, h = D.h[0], a = h.K.map(k => k.f); K.dCevap(1, (D.s.a + 1) % D.s.opts.length); const b = h.K.map(k => k.f); K.dCevap(0, D.s.a); return [a.join() === b.join(), h.K[0].f > a[0] && h.K[1].f < a[1]]; }", j); kontrol(z == [True, True], f'{g}{k} tablet: halat öne geçene kaymıyor {z}'); pg.evaluate('KRCOyun._k.dGec()')
            pg.evaluate('KRCOyun.close()')
        pg.set_viewport_size(ilk)
        # seçim düğmesi, geri tuşu, rövanş ve kaybetme
        pg.evaluate("() => { const e = document.getElementById('L'); e.className = 'oyWrap'; KRCOyun.mount(e); }"); pg.click('[data-oyk="2"]'); kontrol(pg.evaluate("[document.querySelectorAll('[data-oyd]').length === KRCOyun.UN(KRCOyun.ozet().g).length + 1, !document.querySelector('[data-oy]')]") == [True, True], 'İki Kişilik listesi'); pg.click('[data-oyd="*"]'); kontrol(pg.evaluate("KRCOyun._k.D.k") == '*', 'karışık düello açılmadı')
        pg.fill('[data-ad="0"]', 'Defne <b>'); pg.click('.dlP.p1 .dlS'); pg.click('[data-dl=basla]'); pg.wait_for_function("KRCOyun._k.D.scr === 'oyun'"); kontrol(pg.evaluate("document.querySelector('.dlB b').textContent") == 'Defne <b>', 'oyuncu adı'); pg.evaluate('history.back()'); pg.wait_for_function("KRCOyun._k.D.scr === 'giris'"); pg.evaluate('history.back()'); pg.wait_for_function("!document.querySelector('.oyPlay')")
        pg.click('[data-oyk="1"]'); kontrol(pg.evaluate("document.querySelectorAll('[data-oyp]').length === KRCOyun.UN(KRCOyun.ozet().g).length"), 'ünite kartları'); pg.locator('[data-oyp]').first.click(); pg.click('[data-kr=basla]')
        for _ in range(3): pg.wait_for_function("KRCOyun._k.P.scr === 'oyun' && !KRCOyun._k.P.kilit"); pg.evaluate("KRCOyun._k.cevap((KRCOyun._k.P.s.a + 1) % KRCOyun._k.P.s.opts.length)"); pg.click('.oyFb .btn')
        pg.wait_for_function("KRCOyun._k.P.scr === 'son'"); kontrol('Canı Kaldı' in pg.inner_text('.ptK h2'), 'kaybetme ekranı'); hal('kaybetme', False); pg.click('[data-kr=kupa]'); kontrol(pg.evaluate("document.querySelectorAll('.kpL > div').length === KRCOyun.UN(KRCOyun._k.P.g).length"), 'kupa penceresi'); pg.keyboard.press('Escape'); pg.click('[data-kr=don]'); pg.wait_for_function("!document.querySelector('.oyPlay')")
    elif mod == 'macera':
        pg.set_default_timeout(15000); kontrol = lambda k, ad: None if k else hata.append(ad)
        [pg.add_script_tag(path=str(ROOT / 'tests' / f)) for f in ('oyun_kontrol.js', 'lise_kontrol.js')]; r = pg.evaluate('n => gunKontrol(n)', int(os.environ.get('ADET', 40))); hata += r['hata']; print('günün soruları', r['top'], 'şıklara dağılım', r['dag'], 'iki hafta içinde yinelenen', r['yinelenen'])
        kontrol(r['top'] > 0 and r['yinelenen'] < r['top'] * 0.05, f"günün soruları çok yineleniyor {r['yinelenen']}"); kontrol(max(r['dag']) < sum(r['dag']) * 0.34, f"doğru cevap hep aynı yerde {r['dag']}")
        KUR = "k => { const O = KRCOyun, s = O.kayit(), e = document.getElementById('L'); O.close(); Object.keys(s).forEach(x => delete s[x]); Object.assign(s, { s: {}, mute: 1 }, k); O.kaydet(); e.className = 'oyWrap'; O._t.setGrade(k.g || 5); O.mount(e); }"
        AL = "a => a.split('.').reduce((o, k) => (o || {})[k], JSON.parse(localStorage.getItem('krcOyun')))"; al = lambda a: pg.evaluate(AL, a); yazi = lambda s: ' '.join(pg.text_content(s).split())
        dursun = lambda: pg.wait_for_function("() => document.fonts.status === 'loaded' && document.querySelector('.hrt').dataset.b && !document.querySelector('.hrT').getAnimations().length")
        # --- harita: bütün oyunlar ve kupalar yerinde mi, üst üste binen ya da adadan taşan var mı, yol düğümlerin ortasından geçiyor mu, karakter sıradaki oyunda mı
        HRT = """() => { const o = [], O = KRCOyun, H = document.querySelector('.hrt'), g = +H.dataset.g, hr = H.getBoundingClientRect(), { S0, T, KY } = H._yol, P = S0.map(p => [p.x + hr.left, p.y + hr.top]), m = r => [r.left + r.width / 2, r.top + r.height / 2], cak = (x, y) => x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1, sr = L => L.slice().sort().join(), R = document.createRange();
          if (sr([...H.querySelectorAll('[data-oy]')].map(e => e.dataset.oy)) !== sr(O.games.filter(x => x.g === g).map(x => x.id))) o.push('haritada eksik ya da fazla oyun'); if ([...H.querySelectorAll('[data-oyp]')].map(e => e.dataset.oyp).join() !== O.UN(g).map(t => t.k).join()) o.push('kupa durakları'); if (document.documentElement.scrollWidth > innerWidth + 1) o.push('yana taşma');
          /* adaların sırası: 1 solda, 2 sağda, 3 ikinin altında, 4 solda… (çok dar ekranda tek sütun) */
          const A = [...H.querySelectorAll('.hrA')].map(a => a.getBoundingClientRect()); A.forEach((r, i) => { const sag = r.left > hr.left + hr.width / 2; if (hr.width >= 296 && sag !== (i % 4 === 1 || i % 4 === 2)) o.push(i + 1 + '. ada yanlış sütunda'); const u = A[i - 1]; if (u && (hr.width < 296 || i % 2 === 0 ? r.top < u.bottom + 20 : Math.abs(r.top - u.top) > 1)) o.push(i + 1 + '. ada yanlış satırda'); if (r.left < hr.left || r.right > hr.right || r.bottom > hr.bottom) o.push('ada dışarıda'); });
          const K = [...H.querySelectorAll('.hrN')].map(n => { const b = n.querySelector('b'); R.selectNodeContents(b); return { n, ad: b.textContent, r: n.querySelector('.hrI').getBoundingClientRect(), L: [...R.getClientRects()], a: n.closest('.hrA').getBoundingClientRect(), h: n.closest('.hrA').querySelector('h2').getBoundingClientRect() }; }), z = H.querySelector('.hrT').getBoundingClientRect(), t = m(z);
          K.forEach((a, i) => { const q = m(a.r); K.slice(i + 1).forEach(c => { const w = m(c.r); if (Math.hypot(q[0] - w[0], q[1] - w[1]) < (a.r.width + c.r.width) / 2 + 1 || a.L.some(x => cak(x, c.r) || c.L.some(y => cak(x, y))) || c.L.some(x => cak(x, a.r))) o.push('üst üste: ' + a.ad + ' / ' + c.ad); });
            if (a.r.left < hr.left || a.r.right > hr.right || a.r.bottom > a.a.bottom || a.r.width < 50 || a.L.some(x => x.left < a.a.left - 1 || x.right > a.a.right + 1 || x.top < a.a.top || x.bottom > a.a.bottom)) o.push('adaya sığmıyor: ' + a.ad); if (cak(a.r, a.h) || a.L.some(x => cak(x, a.h))) o.push('başlığın altında: ' + a.ad);
            if (a.L.some(x => P.some(p => Math.hypot(Math.max(x.left - p[0], 0, p[0] - x.right), Math.max(x.top + 3 - p[1], 0, p[1] - x.bottom + 3)) < KY - 1))) o.push('yol adın üstünden geçiyor: ' + a.ad); if (a.L.some(x => cak(x, z))) o.push('karakter adın üstünde: ' + a.ad);
            const s = S0[T[i].s]; if (T[i].n !== a.n || Math.hypot(s.x + hr.left - q[0], s.y + hr.top - q[1]) > 2) o.push('yol durağa uğramıyor: ' + a.ad); if (i && T[i].s <= T[i - 1].s) o.push('durakların sırası'); });
          if (P.some(p => p[0] < hr.left + KY - 1 || p[0] > hr.right - KY + 1 || p[1] < hr.top || p[1] > hr.bottom)) o.push('yol haritadan taşıyor'); /* yol yalnız adaların içinde: her adanın kendi yolu başlıktan Ali Hoca'ya iner, adaların arasında yol yok */ if (S0.some((p, i) => { const r = A[p.i], q = P[i]; return !r || q[0] < r.left || q[0] > r.right || q[1] < r.top || q[1] > r.bottom; })) o.push('yol adanın dışına çıkıyor'); if (H.querySelector('.hrS path')) o.push('adaların arasında yol var'); { const d = H.querySelector('.hrY .t1').getAttribute('d'), n = (d.match(/M/g) || []).length; if (n !== A.length) o.push(`${A.length} adada ${n} yol`); } H.querySelectorAll('.hrY text').forEach(e => { const r = e.getBoundingClientRect(), q = m(r); if (P.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < KY + 8)) o.push('süs yolun üstünde ' + e.textContent); });
          const s = H.querySelector('.sira'), y = O.ozet().sira; if ((s ? s.dataset.oy : null) !== (y ? y.id : null)) o.push('sıradaki oyun yanlış'); const q = m((s || [...H.querySelectorAll('.ali')].pop()).querySelector('.hrI').getBoundingClientRect()); if (Math.hypot(t[0] - q[0], t[1] - q[1]) > 95) o.push('karakter sıradaki oyunda değil'); if (!P.some(p => Math.hypot(p[0] - t[0], p[1] - t[1]) < 9)) o.push('karakter yolun dışında');
          const c = document.createElement('canvas').getContext('2d'), w = f => { c.font = '20px ' + f; return c.measureText('Bölen Balonları').width; }; if (w('Poppins, monospace') !== w('monospace')) H.querySelectorAll('b, h2 span').forEach(e => { const W = document.createTreeWalker(e, 4); let n; while ((n = W.nextNode())) for (const m of n.data.matchAll(/[^\\s-]+/g)) { R.setStart(n, m.index); R.setEnd(n, m.index + m[0].length); if (new Set([...R.getClientRects()].map(r => Math.round(r.top))).size > 1) o.push('ortasından bölünen kelime ' + m[0]); } }); return o; }"""
        ilkB = pg.viewport_size
        for g in (5, 6, 7, 8):
            pg.evaluate(KUR, {'g': g}); dursun()
            for w, h in [(280, 568), (297, 640), (323, 667), (347, 716), (430, 900), (700, 390), (774, 800), (1000, 1200)]:
                pg.set_viewport_size({'width': w, 'height': h}); pg.evaluate("() => new Promise(ok => { const t0 = performance.now(), f = () => { const H = document.querySelector('.hrt'); if (H.dataset.b === H.clientWidth + 'x' + H.clientHeight || performance.now() - t0 > 3000) ok(); else requestAnimationFrame(f); }; requestAnimationFrame(f); })"); dursun()
                for o in pg.evaluate(HRT): hata.append(f'harita {g}. sınıf {w}x{h}: {o}')
        pg.set_viewport_size(ilkB)
        # --- haritadan oyuna girip bitirmek: yıldız ve yol boyanır, karakter sıradaki oyuna geçer, yeni açılan süs hemen takılır
        pg.evaluate(KUR, {'g': 5}); dursun(); ilk = pg.get_attribute('.hrN.sira', 'data-oy'); pg.click('.hrN.sira'); pg.click('.oyLv[data-lv="0"]'); kontrol(pg.query_selector('.krY') is None, 'süs kutusu erken')
        for _ in range(3000):
            if pg.evaluate("() => { const T = KRCOyun._t; if (T.scr !== 'play') return 1; if (!T.S.lock) T.S.cur.auto(true); else { const f = document.querySelector('.oyFb.sc'); if (f) (f.querySelector('.btn') || f).click(); } return 0; }"): break
            pg.wait_for_timeout(15)
        kontrol('Yeni Fon Açıldı!' in yazi('.krY') and 'Kareli Defter' in yazi('.krY'), 'açılan süs: ' + yazi('.krY')); pg.click('.krY .btn'); kontrol(al('sus.f') == 'kareli' and pg.is_disabled('.krY .btn'), 'açılan süs takılmadı'); bak('oyun sonu')
        pg.click('.oyEnd [data-o=list]'); pg.wait_for_function("!document.querySelector('.oyPlay')"); dursun(); s = pg.evaluate("i => [document.querySelector(`[data-oy=\"${i}\"] u`).textContent, document.querySelectorAll('.hrY .t2').length, document.querySelector('.hrN.sira').dataset.oy !== i]", ilk); kontrol(s == ['★ 3', 1, True], f'oyundan sonra harita {s}')
        for o in pg.evaluate(HRT): hata.append('oyundan sonra: ' + o)
        pg.click('[data-oyv]'); kontrol(pg.evaluate("[document.querySelectorAll('.oyCard[data-oy]').length, !document.querySelector('.hrt')]") == [pg.evaluate("KRCOyun.info().n"), True] and al('gr') == 'l', 'liste görünümü'); pg.click('[data-oyv]'); kontrol(pg.query_selector('.hrt') is not None and al('gr') == 'h', 'haritaya dönüş')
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
        for g in pg.evaluate('Object.keys(KRCOyun.T).map(Number).filter(g => KRCOyun.T[g].length)'):   # her sınıfta iki gün daha: sorular ekrana sığıyor mu
            for t in ('2027-01-04', '2027-02-11'): saat(t + 'T10:00:00'); pg.click(f'[data-oyg="{g}"]'); pg.click('[data-oygun]'); coz(f'{g}. sınıf {t}', (3,)); bak(f'{g}. sınıf {t} sonuç')
        # aynı gün, başka cihaz (başka ekran, başka geçmiş): aynı sorular
        AYNI = "() => JSON.stringify([5, 6, 7, 8, 9].map(g => KRCOyun._m.gunSor(g, '2027-03-01').map(s => [s.k, s.q, s.opts, s.a])))"; bir = pg.evaluate(AYNI); pg2 = b.new_context(viewport={'width': 1200, 'height': 800}).new_page(); pg2.route('**/*', lambda r: r.fulfill(status=200, body='')); pg2.route('http://o.test/**', serve); pg2.goto('http://o.test/'); olsun(pg2, '() => window.KRCOyun && !!KRCOyun.gunAc', 'ikinci cihaz', sure=20000); pg2.evaluate("() => { KRCOyun.open('g7-asansor', 1); }"); kontrol(pg2.evaluate(AYNI) == bir and len(bir) > 1000, 'başka cihazda başka sorular'); pg2.close()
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
