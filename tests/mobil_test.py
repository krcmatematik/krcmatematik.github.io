"""Telefon ve tablet testi: örnek hesaplarla (roller.py) gerçek dokunma, kaydırma, geri tuşu, döndürme; her adımda ekranın düzgün kaldığı denetlenir.
python3 tests/mobil_test.py maymun rol:boyut[:tohum[:adım]] …   rastgele dokunur
python3 tests/mobil_test.py kaydir                               parmakla kaydırmak hiçbir ekranda uygulamadan çıkarmamalı
python3 tests/mobil_test.py ad                                   öğrenci / ders adları kutuda ortadan bölünmemeli
python3 tests/mobil_test.py dongu [ogretmen|ogrenci]             günler ve öğrenciler arasında parmakla döngü: her kaydırma bir kutu, hızlıda da takılmaz
python3 tests/mobil_test.py iphone                               eski iPhone taklidinde bütün sekmeler: kutu ekranı doldurur, sayaç okunur, yazı kesilmez
python3 tests/mobil_test.py dondur                               yazı yazarken cihaz dönünce ve klavye kapanınca kutu yerine oturur
python3 tests/mobil_test.py cetvel                               tablette gün cetveline dokununca sağdaki düğmeler yerinden oynamaz
python3 tests/mobil_test.py goruntu rol:boyut[:koyu] …           bütün sekmelerin görüntüsünü tests/out klasörüne yan yana koyar"""
import io, os, pathlib, random, sys, time
from playwright.sync_api import sync_playwright
import roller
from bekle import DUZAC, KOSAC, DUR, dur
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
    T = lambda s: "document.querySelector('%s').click()" % s; kotu = []; oy = [T('#tabbar [data-page=oyun]'), '1', T('#oyL [data-oy]')]
    for rol, boyut, ad, hazir in [('misafir_ogretmen', 'tel', s, [KOSAC if s == 'kos' else T('#tabbar [data-page=%s]' % s)]) for s in ('home', 'prog', 'kos', 'oyun', 'notes', 'pay')] + [('bagli_ogrenci', 'tab', s, [T('#sTabbar [data-spage=%s]' % s)]) for s in ('prog', 'notes', 'kos', 'oyun')] + [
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
# ---------------------------------------------------------------- döngü
YER = """f => { const F = document.getElementById(f), t = F.getBoundingClientRect().top; let b = -1, e = 1e9; const k = [...F.children]; k.forEach((p, i) => { const u = Math.abs(p.getBoundingClientRect().top - t); if (u < e) { e = u; b = i; } });
  return {i: b, kayma: Math.round(e), n: k.length, tek: new Set(k.map(p => p.dataset.day)).size, yerinde: k.every(p => !p.style.transform), cizgi: [...F.previousElementSibling.children].filter(x => x.classList.contains('on')).length}; }"""
def parmak(cdp, x, y0, y1, ms=80, adim=5, tut=0):
    """Gerçek dokunma: ms sürede y0'dan y1'e kaydırır, tut ms bekleyip bırakır. Olayın saati de verilir: telefonda bu saat ekrandan gelir, sayfa yavaş
    çizilse de parmak yavaşlamış sayılmaz (verilmeyince yüklü test makinesinde hızlı kaydırma “bekletip bırakma” gibi görünüyordu)"""
    t0 = time.time(); ol = lambda tur, dt, y=None: cdp.send('Input.dispatchTouchEvent', {'type': tur, 'touchPoints': [] if y is None else [{'x': x, 'y': y}], 'timestamp': t0 + dt / 1000})
    ol('touchStart', 0, y0)
    for i in range(1, adim + 1): time.sleep(ms / adim / 1000); ol('touchMove', ms * i / adim, y0 + (y1 - y0) * i / adim)
    if tut: time.sleep(tut / 1000)
    ol('touchEnd', ms + tut + 8)
def dongu(p, kim=''):
    kotu = []; T = lambda s: '#tabbar [data-page=%s]' % s; O = lambda s: '#sTabbar [data-spage=%s]' % s
    for rol, boyut, eski, F in [x for x in [('misafir_ogretmen', 'ip7', True, [(T('prog'), 'tFeed'), (T('pay'), 'payFeed')]), ('kayitli_ogretmen', 'tab', False, [(T('prog'), 'tFeed'), (T('pay'), 'payFeed')]), ('bagli_ogrenci', 'ip7', True, [(O('prog'), 'sFeed')])] if kim != 'ogretmen' or 'ogretmen' in x[0]][2 if kim == 'ogrenci' else 0:]:
        br, pg, hata = roller.ac(p, rol, boyut, eski=eski); cdp = pg.context.new_cdp_session(pg)
        for sira, (sekme, f) in enumerate(F):
            if sekme: pg.click(sekme); dur(pg)
            r = pg.evaluate("f => { const r = document.getElementById(f).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }", f); x, h = r[0] + r[2] * .3, r[3]; ust, alt = r[1] + h * .12, r[1] + h * .7
            y = pg.evaluate(YER, f); n, b = y['n'], y['i']
            def bak(ne, i):
                y = pg.evaluate(YER, f); bek = {'i': i % n, 'kayma': 0, 'n': n, 'tek': n, 'yerinde': True, 'cizgi': i % n + 1}
                if y != bek: kotu.append((rol, boyut, f, ne, 'beklenen', bek, 'gelen', y))
                return y['i']
            # kutunun içi kayabiliyorsa önce içi kayar: çevirmeden önce ucuna getirilir (yalnız ekrandaki kutu)
            def cevir(yon, kac=1, ara=0):
                for _ in range(kac): pg.evaluate("([f, y]) => { const F = document.getElementById(f), t = F.getBoundingClientRect(); [...F.children].forEach(p => { const r = p.getBoundingClientRect(), d = p.querySelector('.day'); if (d && r.bottom > t.top + 2 && r.top < t.bottom - 2) d.scrollTop = y > 0 ? 9e5 : 0; }); }", [f, yon]); parmak(cdp, x, alt if yon > 0 else ust, ust if yon > 0 else alt); ara and time.sleep(ara)
            # hızlı art arda: ekranın durulması beklenmez, hiçbir kaydırma yutulmamalı. Sayı, döngü noktasından geçecek kadar
            cevir(1, n + 2); dur(pg); b = bak('art arda %d kez hızlı ileri' % (n + 2), b + n + 2); cevir(-1, n + 2, .08); dur(pg); b = bak('art arda %d kez hızlı geri, 80 ms arayla' % (n + 2), b - n - 2)
            # tek tek: son kutuya git, ilkine geç, geri dön
            pg.evaluate("f => { const F = document.getElementById(f); F.scrollTop = F.scrollHeight; }", f); dur(pg); b = bak('son kutu', n - 1)
            for yon in (1, 1, -1, -1, -1): cevir(yon); dur(pg); b = bak('tek tek ' + ('ileri' if yon > 0 else 'geri'), b + yon)
            if sira: continue
            parmak(cdp, x, alt, alt - h * .15, 300, 6, 150); dur(pg); b = bak('az çekip bırakınca yerinde kalır', b); parmak(cdp, x, alt, alt - h * .45, 300, 6, 150); dur(pg); b = bak('yarıya kadar çekip bırakınca sonrakine geçer', b + 1)
            # döngüden sonra varılan kutu gerçektir: dokununca çalışır
            if f == 'tFeed':
                g = pg.evaluate("() => [...document.querySelectorAll('#tFeed > .post')].findIndex(p => p.querySelector('.slot.f'))"); cevir(1, (g - b) % n + n); dur(pg); bak('döngüden sonra', g)
                try: pg.tap('#tFeed > .post >> nth=%d >> .slot.f >> nth=0 >> .nm' % g, timeout=3000); pg.wait_for_selector('#scrim.open', timeout=3000)
                except Exception: kotu.append((rol, 'döngüden sonra derse dokununca açılmadı'))
                pg.evaluate("document.getElementById('edX2').click()"); dur(pg)
        # içi kayan kutu: önce içi kayar, ucuna gelince sonraki kutuya geçilir; dönünce içi bırakıldığı yerdedir
        ic = "([f, k]) => Math.round(document.querySelectorAll('#' + f + ' > .post > .day')[k].scrollTop)"
        u = pg.evaluate("f => { const F = document.getElementById(f), k = [...F.querySelectorAll(':scope > .post > .day')].findIndex(d => d.scrollHeight > d.clientHeight + 14); if (k >= 0) { F.scrollTop = k * F.clientHeight; F.children[k].querySelector('.day').scrollTop = 0; } return k; }", f)
        if u >= 0:
            dur(pg); parmak(cdp, x, alt, alt - 60, 200, 6, 150); dur(pg); bak('önce kutunun içi kayar', u); s = pg.evaluate(ic, [f, u])
            if s < 10: kotu.append((rol, f, 'kutunun içi kaymadı', s))
            cevir(1); dur(pg); bak('içi bitince sonraki kutu', u + 1); s = pg.evaluate(ic, [f, u]); cevir(-1); dur(pg); bak('geri dönünce', u)
            if s < 10 or pg.evaluate(ic, [f, u]) != s: kotu.append((rol, f, 'dönünce kutunun içi başka yerde', s, pg.evaluate(ic, [f, u])))
        if u < 0 and eski: kotu.append((rol, boyut, f, 'içi kayan kutu yok: “önce kutunun içi kayar” denenemedi'))
        print('  ', rol, boyut, [f for _, f in F], 'içi kayan kutu', u); kotu += [(rol, x) for x in hata]; br.close()
    print('döngü', 'OK' if not kotu else ''); [print('  ', k) for k in kotu]; return kotu
# ---------------------------------------------------------------- eski iPhone
IPHONE = r"""() => { const P = [], $ = s => [...document.querySelectorAll(s)].filter(e => e.offsetParent), R = e => e.getBoundingClientRect(), H = innerHeight, ad = e => (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]) + ' “' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 24) + '”';
  const tb = [...document.querySelectorAll('.tabbar')].find(e => !e.hidden && R(e).height), alt = tb ? R(tb).top : H, oyun = !document.getElementById('oynV').hidden, giris = !document.getElementById('authV').hidden;
  if (!oyun && !giris && document.documentElement.scrollHeight > H + 1) P.push('sayfanın kendisi uzamış ' + document.documentElement.scrollHeight + ' > ' + H);
  $('.feed').forEach(f => { const r = R(f), al = $('.alet')[0], a = al && R(al); /* kutunun hemen altındaki alet (cetvel, terazi…) kutuyla birlikte sayılır */ const dip = a && a.top >= r.bottom - 1 && a.top <= r.bottom + 4 ? a.bottom : r.bottom; if (alt - dip > 26) P.push('kutu ekranı doldurmuyor ' + f.id + ', altında ' + Math.round(alt - dip) + ' px boş'); if (dip > alt + 1) P.push('kutu taşıyor ' + f.id); if (r.height < H * (H < 600 ? .5 : .6)) P.push('kutu küçük ' + f.id + ' ' + Math.round(r.height) + ' / ' + H); });
  /* yalnız simge taşıyan yuvarlak düğmelerde simge ortada (haritada durağın adı düğmenin yanındadır, simgesi ölçülür) */
  $('button').forEach(b => { const r = R(b); if (r.width > 60 || r.width < 20 || Math.abs(r.width - r.height) > 6 || r.top > H || r.bottom < 0 || !b.childNodes.length) return; const g = document.createRange(); g.selectNodeContents(b.querySelector('.hrI') || b); const q = R(g); if (q.width > 2 && Math.abs(q.left + q.width / 2 - r.left - r.width / 2) > 2.5) P.push('simge ortada değil ' + ad(b) + ' ' + (b.getAttribute('aria-label') || '') + ' ' + Math.round(q.left + q.width / 2 - r.left - r.width / 2) + ' px'); });
  $('.phead h1').forEach(h => { if (h.scrollWidth > h.clientWidth + 1) P.push('başlık kesik ' + h.textContent); });
  $('.search').forEach(s => { if (R(s).width < 78) P.push('arama kutusu dar ' + Math.round(R(s).width)); });
  $('.slot .nm').forEach(n => { const s = R(n.closest('.slot')), g = document.createRange(); g.selectNodeContents(n); const q = R(g); if (q.left < s.left - 1 || q.right > s.right + 1) P.push('ad kutusundan taşıyor ' + n.textContent); });
  /* Koş: rakamlar halkanın içinde ve okunur, Başlat kaydırmadan görünür */
  $('.kIn2 .kTime').forEach(t => { const o = R(t.closest('.kIn2')), c = [o.left + o.width / 2, o.top + o.height / 2], yari = o.width / 2, px = parseFloat(getComputedStyle(t).fontSize); if (px < 24) P.push('sayaç küçük ' + px + ' px'); if (o.width < 90) P.push('halka küçük ' + Math.round(o.width));
    [t, ...t.parentElement.querySelectorAll('small')].forEach(e => { if (!e.offsetParent) return; const g = document.createRange(); g.selectNodeContents(e); const q = R(g), k = q.height * .3; if ([q.left, q.right].some(x => [q.top + k, q.bottom - k].some(y => Math.hypot(x - c[0], y - c[1]) > yari))) P.push('halkadan taşıyor “' + e.textContent + '” ' + Math.round(q.width) + ' / ' + Math.round(o.width)); });
    const k = R(t.closest('.day')), b = R(t.closest('.kTimer').querySelector('[data-ka]')); if (b.bottom > k.bottom + 1) P.push('Başlat düğmesi kutunun altında kalmış'); if (o.top < k.top || o.bottom > k.bottom) P.push('halka kutudan taşıyor'); });
  return P; }"""
# Kitaplık: bütün sınıf düğmeleri kaydırmadan görünür, yazıları taşmaz
KLAS = r"""() => { const k = [...document.querySelectorAll('.kl')].filter(e => e.offsetParent), K = k[0].closest('.day').getBoundingClientRect(), P = k.length < 14 ? ['sınıf düğmesi eksik ' + k.length] : []; k.forEach(e => { const r = e.getBoundingClientRect(); if (r.bottom > K.bottom + 1) P.push('sınıf düğmesi kutunun altında kalmış ' + e.getAttribute('aria-label')); if (r.height < 40) P.push('sınıf düğmesi küçük ' + Math.round(r.height)); e.querySelectorAll('b,small').forEach(s => { const g = document.createRange(); g.selectNodeContents(s); const q = g.getBoundingClientRect(); if (q.left < r.left - .5 || q.right > r.right + .5) P.push('sınıf düğmesinden taşıyor ' + s.textContent); }); }); return P; }"""
def iphone(p):
    kotu = {}; not_ = lambda yer, P: [kotu.setdefault(x, []).append(yer) for x in P]
    for boyut in ('ip7plus', 'ip7', 'ipse', 'ip7safari', 'ip13safari', 'tel', 'kucuk'):
        for rol in ('misafir_ogretmen', 'bagli_ogrenci', 'kitaplik', 'oyunlar', 'ziyaretci'):
            br, pg, hata = roller.ac(p, rol, boyut, koyu=rol == 'kitaplik', eski=True)
            S = pg.evaluate("[...document.querySelectorAll('#tabbar button, #sTabbar button')].filter(b => b.offsetParent).map(b => b.dataset.page ? '#tabbar [data-page=' + b.dataset.page + ']' : '#sTabbar [data-spage=' + b.dataset.spage + ']')") or ['']
            if rol == 'misafir_ogretmen': S += ['duzen', '#kos]']   # kutuları düzenleme ekranı ve Ana Sayfa'dan açılan Koş
            for s in S:
                if s in ('duzen', '#kos]'): pg.evaluate(DUZAC if s == 'duzen' else KOSAC); dur(pg)
                elif s: pg.click(s); dur(pg)
                if 'notes]' in s or rol == 'kitaplik': not_('%s %s sınıflar' % (boyut, rol), pg.evaluate(KLAS)); pg.click('.feed:visible .kl[data-kl=yaz]'); dur(pg)
                not_('%s %s %s' % (boyut, rol, s[-7:-1]), pg.evaluate(IPHONE))
                if 'kos]' in s:
                    for ad, js in (('süre', "q('[data-km=sure]').click()"), ('90 dakika', "q('[data-kq=\"90\"]').click()"), ('çalışırken', "q('[data-ka=start]').click()"), ('kronometre', "q('[data-ka=reset]').click(); q('[data-km=kron]').click()")):
                        pg.evaluate("() => { const q = s => [...document.querySelectorAll('.kTimer ' + s)].find(e => e.offsetParent); %s }" % js); dur(pg); not_('%s %s Koş %s' % (boyut, rol, ad), pg.evaluate(IPHONE))
            if hata: not_(boyut + ' ' + rol, hata)
            br.close()
    print('iphone', 'OK' if not kotu else ''); [print('  ', k, '·', ', '.join(v[:6]), '(%d yerde)' % len(v)) for k, v in kotu.items()]; return list(kotu)
def dondur(p):
    """Ödemeler'de ücret yazarken tablet / telefon döndürülür, klavye açılıp kapanır: kutu ekrana yeniden oturur, sayfa kaymaz"""
    kotu = []; OLC = "(() => { const k = document.querySelector('#payFeed').getBoundingClientRect(), c = document.querySelector('#tabbar').getBoundingClientRect(); return [document.documentElement.scrollHeight - innerHeight, Math.round(k.bottom - (c.width > c.height ? c.top : innerHeight)), Math.round(k.height), document.activeElement.className]; })()"
    for boyut in ('tabyatay', 'tab', 'tel'):
        br, pg, hata = roller.ac(p, 'kayitli_ogretmen', boyut); W, H = roller.BOYUT[boyut]; pg.evaluate("document.querySelector('#payTab').click()"); dur(pg); pg.locator('input.pfee').first.click(); pg.wait_for_timeout(150); iz = []
        for ad, w, h, tam in (('döndü', H, W, 1), ('klavye açık', H, int(W * .55), 0), ('klavye kapandı', H, W, 1), ('geri döndü', W, H, 1), ('klavye açık', W, int(H * .55), 0), ('klavye açıkken döndü', H, int(W * .55), 0), ('klavye kapandı', H, W, 1)):
            pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(350); s, alt, boy, odak = pg.evaluate(OLC); iz.append((ad, s, alt, boy))
            if tam and (s > 1 or alt > 0 or boy < 150 or odak != 'pfee'): kotu.append((boyut, iz[-3:], odak))
        kotu += hata; print('döndür', boyut, iz[-1]); br.close()
    return kotu
def cetvel(p):
    """Tablette gün cetveliyle gün değiştirince ve Kitaplık'ta klasör açılınca kart yandan kayarak gelir: sağdaki düğmeler ve ⋯ bu sırada ölçülse bile yerinden oynamaz"""
    kotu = []; YER = "(() => ['#todayV .abar', '#moreB', '#tAbar'].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return r.width ? Math.round(r.left) : 0; }))()"
    for boyut in ('ipad', 'tab', 'tabyatay', 'a9'):
        br, pg, hata = roller.ac(p, 'kayitli_ogretmen', boyut); pg.evaluate("document.querySelector('#tabbar [data-page=prog]').click()"); dur(pg); pg.wait_for_timeout(500); once = pg.evaluate(YER); iz = []
        if not once[0] or not once[1]: kotu.append((boyut, 'yan düğmeler yok', once))
        for g in ('Cuma', 'Pazartesi', 'Çarşamba', 'Salı'):
            pg.evaluate("g => [...document.querySelectorAll('#ceG button')].find(b => b.getAttribute('aria-label').startsWith(g)).click()", g); dur(pg); pg.wait_for_timeout(450); iz.append(pg.evaluate(YER))
            if iz[-1] != once: kotu.append((boyut, g, once, iz[-1]))
        pg.evaluate("document.querySelector('#tabbar [data-page=notes]').click()"); dur(pg); pg.wait_for_timeout(500); once = pg.evaluate(YER)[1:]
        for q in ('.kl[data-kl]', '[data-klgeri]', '.kl[data-kl]', '[data-klgeri]'):
            if not pg.evaluate("q => { const b = [...document.querySelectorAll('#nFeed ' + q)].find(b => b.offsetParent); if (b) b.click(); return !!b; }", q): kotu.append((boyut, 'Kitaplık', q + ' yok')); break
            pg.evaluate("document.querySelector('#nFeed').dispatchEvent(new Event('scroll'))"); pg.wait_for_timeout(600); iz.append(pg.evaluate(YER)[1:])
            if iz[-1] != once: kotu.append((boyut, 'Kitaplık ' + q, once, iz[-1]))
        kotu += hata; print('cetvel', boyut, iz); br.close()
    return kotu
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
        else: kotu = {'kaydir': kaydir, 'ad': ad, 'dongu': dongu, 'iphone': iphone, 'dondur': dondur, 'cetvel': cetvel}[sys.argv[1]](p, *sys.argv[2:])
    print('errors:', kotu); sys.exit(1 if kotu else 0)
