"""Her sınıf, yalnız kendisi için inen dosyalarla (app.js: oyGer) çalışıyor mu?
Öteki oyun testleri bütün dosyaları birlikte yükler; başka sınıfın dosyasında kalmış bir yardımcı orada görünmez, öğrencide oyun açılmaz. Burada her sınıf ayrı, boş bir sayfada denenir.
  ayri_test.py [5 8d 9 …]   d: LGS ve Bursluluk durakları"""
import os, re, sys, pathlib
from bekle import olsun
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; LAUNCH = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
CT = {'.webp': 'image/webp', '.mp3': 'audio/mpeg', '.js': 'application/javascript', '.css': 'text/css', '.woff2': 'font/woff2'}
APP = (ROOT / 'app.js').read_text(encoding='utf-8'); DIZ = lambda k: re.findall(r"'([a-z0-9]+)'", re.search(r'const %s = \[(.*?)\]' % k, APP).group(1)); GER = re.search(r'const oyGer = (.*?);\n', APP).group(1)
# üretilen her soru, her seviyede ekrana da çizilir; günün soruları, Ali Hoca'yı Yen ve Düello soruları da o sınıfın dosyalarıyla kurulur
DENE = """async ([g, d]) => { const O = KRCOyun, h = [], L = O.games.filter(x => x.g === g && !x.lgs === !d); let say = 0; const dene = (ad, f) => { try { f(); say++; } catch (e) { h.push(ad + ': ' + e.message); } };
  if (!L.length) return { say, h: ['oyun yok'] };
  for (const G of L) { if (!G.gen) { h.push(G.id + ': dosyası inmemiş'); continue; }
    for (let lv = 0; lv < 3; lv++) { for (let t = 0; t < 4; t++) { const S = {}; for (let i = 0; i < (G.n || 8); i++) dene(`${G.id} ${lv}. seviye`, () => { const q = G.gen(lv, i, S); if (!q) throw new Error('soru yok'); }); }
      dene(`${G.id} ${lv}. seviye ekranı`, () => { O.close(); O.open(G.id, lv); }); for (const i of [1, 3]) { dene(`${G.id} ${lv}. seviye ${i + 1}. soru`, () => O._t.git(i)); await new Promise(r => setTimeout(r, 0)); } } }
  O.close(); if (!d) { for (const t of O.UN(g).map(x => x.k).concat('*')) for (const iki of [false, true]) if (iki || (t !== '*' && g < 9)) for (let i = 0; i < 12; i++) dene(`${g}. sınıf ${t} ${iki ? 'Düello' : "Ali Hoca'yı Yen"}`, () => { const s = O._k.soruBul(g, t, i % 3, iki, new Set()); if (!s) throw new Error('soru yok'); });
    for (let i = 0; i < 10; i++) dene(`${g}. sınıf Günün 5 Sorusu`, () => { if (O._m.gunSor(g, `2027-01-${String(i + 10)}`).length !== 5) throw new Error('beş soru değil'); }); }
  return { say, h: [...new Set(h)] }; }"""
hata = []
with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH, args=['--no-sandbox'])
    for s in sys.argv[1:] or ['5', '6', '7', '8', '9', '10', '11', '5d', '6d', '7d', '8d', '9d']:
        g, d = int(s.rstrip('d')), s.endswith('d'); pg = b.new_page(viewport={'width': 390, 'height': 760}, has_touch=True); js = []; pg.on('pageerror', lambda e: js.append(str(e))); pg.goto('about:blank')
        F = pg.evaluate('([OYF2, g, d]) => (%s)(g, d)' % GER, [DIZ('OYF2'), g, d]); SAYFA = '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><link rel="stylesheet" href="app.css"><link rel="stylesheet" href="oyun/oyun.css"></head><body><div id="L" class="kosBox no-math"></div>' + ''.join(f'<script src="oyun/{x}.js"></script>' for x in DIZ('OYF1') + F) + '</body></html>'
        def serve(r):
            u = r.request.url.split('?')[0].replace('http://o.test/', ''); f = ROOT / u
            if not u: return r.fulfill(status=200, content_type='text/html', body=SAYFA)
            r.fulfill(status=200, content_type=CT.get(f.suffix, 'application/octet-stream'), body=f.read_bytes()) if f.is_file() else r.fulfill(status=404, body='')
        pg.route('**/*', lambda r: r.fulfill(status=200, body='')); pg.route('http://o.test/**', serve); pg.goto('http://o.test/'); olsun(pg, '() => window.KRCOyun && KRCOyun.games.length > 0 && !!KRCOyun.sunger', 'oyunların yüklenmesi', sure=20000)
        pg.set_default_timeout(0); r = pg.evaluate(DENE, [g, d]); print(s, len(F), 'dosya', r['say'], 'deneme', len(r['h']) + len(js), 'hata'); hata += [f'{s}: {x}' for x in r['h'][:8]] + [f'{s}: sayfa hatası {x}' for x in dict.fromkeys(js)][:4]; assert r['say'] > 50, f'{s}: neredeyse hiçbir şey denenmedi'; pg.close()
    b.close()
print('ayri', 'ok' if not hata else 'KALDI', 'errors:', hata); assert not hata, hata
