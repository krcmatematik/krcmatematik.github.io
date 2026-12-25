"""Telefon ve tablet testi: örnek hesaplarla (roller.py) gerçek dokunma, kaydırma, geri tuşu, döndürme; her adımda ekranın düzgün kaldığı denetlenir.
python3 tests/mobil_test.py maymun rol:boyut[:tohum[:adım]] …   rastgele dokunur
python3 tests/mobil_test.py kaydir                               parmakla kaydırmak hiçbir ekranda uygulamadan çıkarmamalı
python3 tests/mobil_test.py ad                                   öğrenci / ders adları kutuda ortadan bölünmemeli
python3 tests/mobil_test.py goruntu rol:boyut[:koyu] …           bütün sekmelerin görüntüsünü tests/out klasörüne yan yana koyar"""
import io, os, pathlib, random, sys
from playwright.sync_api import sync_playwright
import roller
from bekle import DUR, dur
OUT = pathlib.Path(__file__).resolve().parent / 'out'; OUT.mkdir(exist_ok=True)
# ekranda gerçekten dokunulabilen öğeler
HEDEF = r"""() => { const iw = innerWidth, ih = innerHeight, out = [];
  document.querySelectorAll('button, [role=button], input:not([type=hidden]):not([type=file]), select, textarea, summary, a[href]').forEach(e => {
    if (e.disabled || e.matches('a[href*=".html"], a[href^="http"], a[href^="tel"], a[target], #silOk')) return; const r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return;
    const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 2 || y < 2 || x > iw - 2 || y > ih - 2) return; const h = document.elementFromPoint(x, y); if (!h || !(h === e || e.contains(h))) return;
    out.push([Math.round(x), Math.round(y), (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]) + '|' + (e.getAttribute('aria-label') || e.textContent || e.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 26), e.tagName === 'INPUT' || e.tagName === 'TEXTAREA' ? 1 : 0]); }); return out; }"""
# her adımda doğru olması gerekenler
KONTROL = r"""([W, H]) => { const P = [], vis = e => e && !e.hidden && e.offsetParent !== null || (e && getComputedStyle(e).position === 'fixed' && !e.hidden && getComputedStyle(e).display !== 'none'), $ = s => document.querySelector(s), Rr = e => e.getBoundingClientRect();
  if (innerWidth > W + 1) P.push('sayfa genişledi ' + innerWidth + '>' + W); if (document.documentElement.scrollWidth > innerWidth + 1) P.push('yatay taşma ' + document.documentElement.scrollWidth);
  const gor = ['appV', 'stuV', 'authV', 'pubV', 'oynV', 'bosV'].filter(i => { const e = document.getElementById(i); return e && !e.hidden; }), oyun = $('.oyPlay'), tal = !$('#talV').hidden, scr = [...document.querySelectorAll('.scrim.open')], tur = $('#tur'), anon = !$('#anonSh').hidden;
  if (gor.length !== 1) P.push('görünen ekran sayısı ' + gor.join()); const ust = oyun || tal || scr.length || tur || anon;
  if (scr.length > 1) P.push('üst üste pencere ' + scr.map(s => s.id));
  scr.forEach(s => { const h = s.querySelector('.sheet'); if (!h) return; const r = Rr(h); if (r.width < 100 || r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) P.push('pencere dışarıda ' + s.id + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round)); if (h.scrollWidth > h.clientWidth + 1) P.push('pencere içinde yatay kayma ' + s.id); });
  const ap = gor[0] === 'appV', st = gor[0] === 'stuV';
  if (ap || st) { if (document.documentElement.scrollHeight > innerHeight + 1) P.push('sayfa dikey kayıyor ' + document.documentElement.scrollHeight);
    const tb = $(ap ? '#tabbar' : '#sTabbar'); if (tb.hidden) P.push('sekme çubuğu yok'); else { const cur = tb.querySelector('[aria-current]'); if (!cur) P.push('seçili sekme yok'); else { const id = ap ? {home: 'tabHome', prog: 'tabProg', kos: 'tabKos', oyun: 'tabOyun', notes: 'tabNotes', pay: 'tabPay'}[cur.dataset.page] : {prog: 'sProg', notes: 'sNotes', kos: 'sKos', oyun: 'sOyun'}[cur.dataset.spage], s = document.getElementById(id); if (!s || s.hidden) P.push('sekme ile bölüm uyuşmuyor ' + id); else { const oth = [...document.querySelectorAll(ap ? '#appV > section' : '#stuV > section')].filter(x => !x.hidden); if (oth.length !== 1) P.push('açık bölüm ' + oth.map(x => x.id));
          if (s.innerText.trim().length < 5) P.push('bölüm boş ' + id); const f = s.querySelector('.feed'), tr = Rr(tb), alt = tr.width > tr.height;
          if (f && f.offsetParent) { const fr = Rr(f), klv = innerHeight < H * .8; if (fr.height < (klv ? 80 : 150)) P.push('kutu çok kısa ' + Math.round(fr.height)); const ps = [...f.children].filter(x => x.classList.contains('post')); let en = null, b = 1e9; ps.forEach(p => { const d = Math.abs(Rr(p).top - fr.top); if (d < b) { b = d; en = p; } }); if (ps.length > 1 && b > 3) P.push('kutu iki sayfa arasında kaldı ' + Math.round(b)); const d = en && en.querySelector('.day'); if (d) { const r = Rr(d); if (r.left < -1 || r.right > innerWidth + 1) P.push('kutu dışarıda ' + Math.round(r.left) + '..' + Math.round(r.right)); if (alt && !klv && r.bottom > tr.top + 2 && r.right > tr.left && r.left < tr.right) P.push('kutu sekme çubuğunun altında ' + Math.round(r.bottom) + '>' + Math.round(tr.top));
              const kes = new Set(); [...d.querySelectorAll('*')].forEach(e => { if (!e.offsetParent || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; const o = getComputedStyle(e), q = Rr(e); if (q.bottom < r.top || q.top > r.bottom || e.clientWidth < 16) return; if (e.scrollWidth > e.clientWidth + 1 && o.overflowX !== 'visible' && o.textOverflow !== 'ellipsis') kes.add(e.textContent.trim().slice(0, 20)); if (q.right > r.right + 2 && o.position !== 'fixed') { for (let a = e.parentElement; a && a !== d; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') return; kes.add('taşan: ' + e.textContent.trim().slice(0, 20)); } }); if (kes.size) P.push('kesik yazı ' + [...kes].slice(0, 3).join(' | ')); } }
          const h1 = s.querySelector('.phead h1') || (st && $('#sT')); if (h1 && h1.offsetParent && h1.scrollWidth > h1.clientWidth + 1) P.push('başlık kesik ' + h1.textContent); const pi = s.querySelector('.pinfo'); if (pi && pi.offsetParent && pi.scrollWidth > pi.clientWidth + 2 && getComputedStyle(pi).display !== 'block') P.push('bilgi satırı kesik ' + pi.textContent.trim().slice(0, 40)); } }
      if (!ust) [...tb.querySelectorAll('button')].filter(b => b.offsetParent).forEach(b => { const r = Rr(b), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!h || !b.contains(h)) P.push('sekme düğmesinin üstü kapalı ' + b.textContent.trim() + ' ← ' + (h ? h.id || h.className : 'yok')); if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1) P.push('sekme düğmesi dışarıda ' + b.textContent.trim()); }); }
    if (!ust) ['#todayV .abar', '#tAbar', '#sAbar', '#moreB', '#sMore'].forEach(q => { const e = $(q); if (!e || !e.offsetParent && getComputedStyle(e).position !== 'fixed' || !Rr(e).width || getComputedStyle(e).display === 'none') return; const r = Rr(e); if (r.right > innerWidth + 1 || r.left < -1 || r.top < -1 || (innerHeight > H * .8 && r.bottom > innerHeight + 1)) P.push(q + ' dışarıda ' + [r.left, r.top, r.right, r.bottom].map(Math.round)); }); }
  return P; }"""
def sur(cdp, pg, x0, y0, x1, y1, adim=8):
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y0}]})
    for i in range(1, adim + 1): cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x0 + (x1 - x0) * i / adim, 'y': y0 + (y1 - y0) * i / adim}]}); pg.wait_for_timeout(12)
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
def maymun(p, rol, boyut, tohum=1, adim=25):
    rn = random.Random(tohum); br, pg, hata = roller.ac(p, rol, boyut, koyu=tohum % 2 == 1); W, H = roller.BOYUT[boyut]; cdp = pg.context.new_cdp_session(pg); iz = []; kotu = {}; taban = pg.evaluate('history.length')
    def durul():   # ekran durulsun; uygulamadan çıkıldıysa bunu bak() söyler
        try: pg.evaluate(DUR)
        except Exception: pass
    def bak():
        try: return pg.evaluate(KONTROL, [W, H])
        except Exception as e: return ['uygulamadan çıkıldı ' + pg.url + ' ' + str(e)[:60]]
    for i in range(adim):
        a = ad = rn.choices(['dokun', 'sekme', 'kaydir', 'yan', 'geri', 'dondur', 'klavye', 'gizlen', 'cift'], [12, 5, 5, 2, 2, 1, 1, 1, 1])[0]; v = pg.viewport_size
        try:
            if a in ('dokun', 'cift', 'sekme'):
                t = [x for x in pg.evaluate(HEDEF) if a != 'sekme' or x[1] > v['height'] - 90 or x[0] < 90]
                if t:
                    x, y, ad, yazi = rn.choice(t); pg.touchscreen.tap(x, y)
                    if a == 'cift': pg.touchscreen.tap(x, y); ad += ' x2'
                    if yazi and rn.random() < .8: pg.wait_for_timeout(120); pg.keyboard.type(rn.choice(['Zeynep', '7', '1500', 'deneme@example.com', '18:45', 'Üslü']), delay=5)
            elif a == 'kaydir': d = rn.choice([-1, 1]) * v['height'] * rn.choice([.12, .3, .45]); sur(cdp, pg, v['width'] * .5, v['height'] * .5, v['width'] * .5, v['height'] * .5 + d); ad += ' %d' % d
            elif a == 'yan': d = rn.choice([-1, 1]) * v['width'] * .4; sur(cdp, pg, v['width'] * .5, v['height'] * .5, v['width'] * .5 + d, v['height'] * .5 + 6); ad += ' %d' % d
            elif a == 'geri' and pg.evaluate('history.length') > taban and pg.evaluate('!!history.state'): pg.evaluate('history.back()')
            elif a == 'dondur': W, H = v['height'], v['width']; pg.set_viewport_size({'width': W, 'height': H})
            elif a == 'klavye': pg.set_viewport_size({'width': W, 'height': int(H * .55)}); pg.wait_for_timeout(400); pg.set_viewport_size({'width': W, 'height': H})
            elif a == 'gizlen': pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        except Exception as e: hata.append('adım yapılamadı ' + a + ' ' + str(e)[:160])
        iz.append(ad); durul(); P = bak()
        for bekle in (700, 1600):   # sürmekte olan geçişler sayılmaz
            if P: pg.wait_for_timeout(bekle); P = bak()
        for x in P + hata:
            if ' '.join(x.split(' ')[:4]) not in kotu: pg.screenshot(path=str(OUT / ('mobil_%s_%s_%d_%d.png' % (rol, boyut, tohum, i)))); kotu[' '.join(x.split(' ')[:4])] = (i, x, iz[-5:])
        hata.clear()
        if not pg.url.startswith('http'): break
    br.close(); print(('OK ' if not kotu else 'KÖTÜ ') + 'maymun', rol, boyut, 'tohum', tohum, 'adım', adim, *kotu.values(), sep='\n   ' if kotu else ' '); return list(kotu.values())
def kaydir(p):
    T = lambda s: "document.querySelector('%s').click()" % s; kotu = []; oy = [T('#tabbar [data-page=oyun]'), '1', T('#oyL .oyCard')]
    for rol, boyut, ad, hazir in [('misafir_ogretmen', 'tel', s, [T('#tabbar [data-page=%s]' % s)]) for s in ('home', 'prog', 'kos', 'oyun', 'notes', 'pay')] + [('bagli_ogrenci', 'tab', s, [T('#sTabbar [data-spage=%s]' % s)]) for s in ('prog', 'notes', 'kos', 'oyun')] + [
            ('misafir_ogretmen', 'tel', 'oyun oynarken', oy + [T('.oyLv')]), ('misafir_ogretmen', 'tab', 'menü', [T('#moreB')]), ('misafir_ogretmen', 'tel', 'saatler', [T('#tabbar [data-page=prog]'), T('#todayV [data-act=hours]')]), ('ziyaretci', 'tel', 'giriş', []), ('kitaplik', 'tel', 'kitaplık', []), ('oyunlar', 'tab', 'oyunlar', []), ('ziyaretci', 'tel', 'talep', [T('#aTal')])]:
        br, pg, hata = roller.ac(p, rol, boyut); cdp = pg.context.new_cdp_session(pg); w, h = roller.BOYUT[boyut]
        for f in hazir: pg.evaluate(f); pg.wait_for_function('() => !window.__isle'); dur(pg)
        for y in (.25, .55):
            for yon in (1, 1, -1):
                if pg.url.startswith('http'): x = w * (.3 if yon > 0 else .7); sur(cdp, pg, x, h * y, x + yon * w * .5, h * y + 6); pg.wait_for_timeout(500)
        if not pg.url.startswith('http') or hata: kotu.append((rol, ad, pg.url, hata[:2]))
        br.close()
    print('kaydırma', 'OK' if not kotu else kotu); return kotu
def ad(p):
    AD = ['Matematik', 'Türkçe', 'Sosyal Bilgiler', 'Fen Bilimleri', 'İngilizce', 'Din Kültürü', 'Muhammed Yusuf', 'Mehmet Mert', 'Şükriye Çağla', 'Geometri', 'Beden Eğitimi']; kotu = []
    J = r"""() => [...document.querySelectorAll('#tFeed .post:not(.clone) .slot .nm')].flatMap(n => { const t = n.firstChild, r = document.createRange(), b = []; let i = 0; for (const s of t.data.split(/\s+/)) { const a = t.data.indexOf(s, i); r.setStart(t, a); r.setEnd(t, a + s.length); if (new Set([...r.getClientRects()].map(x => Math.round(x.top))).size > 1) b.push(s); i = a + s.length; } return b; })"""
    for boyut in ('kucuk', 'tel', 'buyuk', 'yatay', 'tab', 'tabyatay'):
        for kac in (2, 3, 4):
            H = {g: ['%02d:00-%02d:50' % (9 + i, 9 + i) for i in range(kac)] for g in roller.G7}; D = {'programs': [roller.prog(hours=H)], 'students': [roller.ogr(a) for a in AD], 'slots': [roller.S('%s-%02d00' % (g, 9 + j), AD[(i * kac + j) % len(AD)], note='8. sınıf') for i, g in enumerate(roller.G7) for j in range(kac)]}
            br, pg, hata = roller.ac(p, 'kayitli_ogretmen', boyut, db=D); pg.evaluate("document.querySelector('#tabbar [data-page=prog]').click()"); dur(pg); b = pg.evaluate(J); br.close()
            if b or hata: kotu.append((boyut, kac, b[:4], hata[:2]))
    print('adlar', 'OK' if not kotu else kotu); return kotu
def goruntu(p, rol, boyut, koyu=''):
    from PIL import Image
    br, pg, hata = roller.ac(p, rol, boyut, bool(koyu)); K = []; cek = lambda: K.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB'))
    T = pg.evaluate("[...document.querySelectorAll('#tabbar button, #sTabbar button')].filter(b => b.offsetParent).map(b => b.dataset.page ? '#tabbar [data-page=' + b.dataset.page + ']' : '#sTabbar [data-spage=' + b.dataset.spage + ']')")
    for t in T: pg.evaluate("s => document.querySelector(s).click()", t); dur(pg); cek()
    if not T: cek()
    C = Image.new('RGB', (sum(i.width + 8 for i in K), max(i.height for i in K)), (255, 0, 255)); x = 0
    for i in K: C.paste(i, (x, 0)); x += i.width + 8
    C.save(OUT / ('g_%s_%s%s.png' % (rol, boyut, '_koyu' if koyu else ''))); print('görüntü', rol, boyut, hata[:3]); br.close(); return hata
if __name__ == '__main__':
    kotu = []
    with sync_playwright() as p:
        if sys.argv[1] in ('maymun', 'goruntu'):
            for a in sys.argv[2:]: r, b, *k = a.split(':'); kotu += maymun(p, r, b, *map(int, k)) if sys.argv[1] == 'maymun' else goruntu(p, r, b, *k)
        else: kotu = {'kaydir': kaydir, 'ad': ad}[sys.argv[1]](p)
    print('errors:', kotu); sys.exit(1 if kotu else 0)
