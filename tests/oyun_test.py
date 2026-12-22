"""Oyunlarım testleri.
  oyun_test.py kontrol          her oyundan yüzlerce soru üretir, cevaplarını bağımsız hesaplayıp karşılaştırır (oyun_kontrol.js)
  oyun_test.py oyna g5 [g6 …]   oyunları tarayıcıda baştan sona oynar: bir yanlış, gerisi doğru; takılma, hata, taşma arar
Ortam: ADET (kontrolde seviye başına soru), VW, VH, CS (ekran boyu, dark/light)"""
import os, sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
LAUNCH = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
CT = {'.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html'}
JS = ['oyun', 'motor', 'motor2', 'motor3', 'sekil', 'g5', 'g6', 'g7', 'g8']
SAYFA = '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="app.css"><link rel="stylesheet" href="oyun/oyun.css"></head><body><div id="L" class="kosBox no-math"></div>' + ''.join(f'<script src="oyun/{x}.js"></script>' for x in JS) + '</body></html>'

def serve(r):
    u = r.request.url.split('?')[0].replace('http://o.test/', '')
    if not u: return r.fulfill(status=200, content_type='text/html', body=SAYFA)
    f = ROOT / u
    r.fulfill(status=200, content_type=CT.get(f.suffix, 'application/octet-stream'), body=f.read_bytes()) if f.is_file() else r.fulfill(status=404, body='')

TASMA = """() => { const R = document.querySelector('.oyPlay'), o = []; if (!R) return ['ekran yok']; const M = R.querySelector('.oyMain'); if (!M) return o; if (M.classList.contains('shake')) return o; if (R.scrollWidth > innerWidth + 1) o.push('yatay taşma ' + R.scrollWidth); const mr = M.getBoundingClientRect(); if (mr.bottom > innerHeight + 1) o.push('alt taşma ' + Math.round(mr.bottom)); if (/undefined|NaN|\\[object/.test(R.textContent)) o.push('bozuk metin'); return o; }"""

mod, on = sys.argv[1], sys.argv[2:]
hata, js = [], []
with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH, args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': int(os.environ.get('VW', 390)), 'height': int(os.environ.get('VH', 760))}, has_touch=True, color_scheme=os.environ.get('CS', 'light'))
    pg.set_default_timeout(0)
    pg.on('pageerror', lambda e: js.append(str(e)))
    pg.route('**/*', lambda r: r.fulfill(status=200, body='')); pg.route('http://o.test/**', serve)
    # geri bildirim beklemeleri kısalsın diye zamanlayıcılar 8 kat hızlı
    if mod == 'oyna': pg.add_init_script("{ const s = window.setTimeout.bind(window); window.setTimeout = (f, t, ...a) => s(f, (t || 0) / 8, ...a); try { localStorage.setItem('krcOyun', '{\"s\":{},\"mute\":1}'); } catch (e) {} }")
    pg.goto('http://o.test/'); pg.wait_for_timeout(300)
    n = pg.evaluate('KRCOyun.games.length')
    if mod == 'kontrol':
        if n != 100 or pg.evaluate('new Set(KRCOyun.games.map(g => g.id)).size') != n: hata.append(f'oyun sayısı {n}')
        pg.add_script_tag(path=str(ROOT / 'tests/oyun_kontrol.js'))
        top = 0
        for s in on or ['g5', 'g6', 'g7', 'g8']:
            r = pg.evaluate('([a, n]) => oyunKontrol(a, n)', [s, int(os.environ.get('ADET', 160))]); top += r['say']; hata += r['hata']
            for k, d in r['dag'].items():
                if sum(d) >= 200 and max(d) > sum(d) * 0.42: hata.append(f'{k}: doğru cevap hep aynı yerde {d}')
        # denetleyicinin kendisi çalışıyor mu: doğru şık kaydırılınca yakalamalı
        y = pg.evaluate("""() => ['g5-aci', 'g6-indirim', 'g7-oran', 'g8-pisagor', 'g8-silindir'].filter(id => !oyunKontrol(id, 12, 3, t => t.opts ? Object.assign({}, t, { a: (t.a + 1) % t.opts.length }) : t).hata.length)""")
        if y: hata.append('denetleyici bozuk cevabı kaçırdı: ' + ', '.join(y))
        print('denetlenen soru', top)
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
