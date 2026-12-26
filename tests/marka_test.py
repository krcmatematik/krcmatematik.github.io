"""Başlık yazısı ve fotoğraf: iki kısmın rengi ayrı ayrı seçilir, her sayfada ve öğrencide görünür, kaydedilir; renkler gündüz ve gece okunur. Fotoğraf ve isim ⋯ → Profilim'den değiştirilir."""
import copy, struct, zlib
from playwright.sync_api import sync_playwright
import roller
from bekle import dur
from sahte import vt
hepsi = []
def esit(ne, a, b): assert a == b, '%s: %r, beklenen %r' % (ne, a, b)
AD = "s => { const e = [...document.querySelectorAll(s)].filter(e => e.offsetParent && !e.closest('.clone')); return e.map(x => [...x.children].map(c => [c.textContent, getComputedStyle(c).color])); }"
RENK = "v => { const e = document.createElement('i'); e.style.color = v === 'normal' ? 'var(--ink)' : 'var(--r-' + v + ')'; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; }"
KONTRAST = """() => { const p = c => { const e = document.createElement('i'); e.style.color = c; document.body.append(e); const m = getComputedStyle(e).color.match(/[\\d.]+/g).map(Number); e.remove(); return m; }, L = c => { const [r, g, b] = c.map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, K = (a, b) => { const [x, y] = [L(p(a)), L(p(b))].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  return [...document.querySelectorAll('#bR1 input')].map(i => [i.value, Math.min(K('var(--r-' + i.value + ')', 'var(--bg)'), K('var(--r-' + i.value + ')', 'var(--card)'))]); }"""
YER = """() => { const P = [], R = e => e.getBoundingClientRect(); for (const i of [1, 2]) { const L = [...document.querySelectorAll('#bR' + i + ' label')], s = R(document.querySelector('#bF')); if (L.length !== 9) P.push('renk sayısı ' + L.length); if (new Set(L.map(e => Math.round(R(e).top))).size !== 1) P.push('renkler tek satırda değil'); L.forEach((e, k) => { const r = R(e); if (r.left < s.left || r.right > s.right) P.push('renk taşıyor'); if (r.height < 40 || r.width < 27) P.push('renk küçük ' + r.width); const d = R(e.querySelector('i')); if (Math.abs(d.width - d.height) > .5) P.push('yuvarlak değil'); }); }
  for (const b of document.querySelectorAll('#bF .acts .btn')) if (b.scrollWidth > b.clientWidth + 1) P.push('düğme yazısı sığmıyor ' + b.textContent); return P; }"""
def png(r, g, b, n=40):   # tek renkli küçük resim
    ham = b''.join(b'\0' + bytes((r, g, b)) * n for _ in range(n)); k = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    return b'\x89PNG\r\n\x1a\n' + k(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 2, 0, 0, 0)) + k(b'IDAT', zlib.compress(ham)) + k(b'IEND', b'')
def git(pg, s): pg.click('#tabbar [data-page=%s]' % s); dur(pg)
def profil(pg): pg.click('#moreB'); pg.click('#profB'); pg.wait_for_selector('#profScrim.open'); dur(pg)   # hangi sekmede olursa olsun: ⋯ → Profilim
def ada(pg): profil(pg); pg.click('#pfAd'); pg.wait_for_selector('#bScrim.open'); dur(pg); assert not pg.query_selector('#profScrim.open')
def adi(pg): profil(pg); a = pg.evaluate(AD, '#pfName')[0]; pg.click('#profX'); dur(pg); return a
with sync_playwright() as p:
    for boyut, koyu in (('tel', 0), ('mini', 1), ('a9', 1), ('yatay', 0)):   # seçim her ekranda tek satır, renkler okunur
        br, pg, h = roller.ac(p, 'kayitli_ogretmen', boyut, koyu=bool(koyu)); git(pg, 'home'); pg.click('#homeV .hb .pname'); pg.wait_for_selector('#bScrim.open'); dur(pg); esit(boyut, pg.evaluate(YER), []); k = pg.evaluate(KONTRAST); print(boyut, [(a, round(b, 1)) for a, b in k])
        assert all(b >= (2.2 if a == 'turuncu' else 4.5) for a, b in k), k; hepsi += h; br.close()   # turuncu: markanın kendi rengi, büyük ve kalın yazıda
    br, pg, h = roller.ac(p, 'kayitli_ogretmen', 'tel'); R = lambda v: pg.evaluate(RENK, v); git(pg, 'prog')
    esit('başta', adi(pg), [['Ayşe', R('turuncu')], ['Matematik', R('normal')]])
    ada(pg); esit('seçili renkler', [pg.input_value('#bR%d input:checked' % i) for i in (1, 2)], ['turuncu', 'normal']); pg.click('#bR1 input[value=mavi]'); pg.click('#bR2 input[value=yesil]')
    esit('önizleme', pg.evaluate(AD, '#bF .bPy')[0], [['Ayşe', R('mavi')], ['Matematik', R('yesil')]]); pg.click('#bSave'); pg.wait_for_selector('#bScrim:not(.open)', state='attached'); dur(pg)
    esit('kaydedilen', [vt(pg)['programs'][0].get(k) for k in ('renk1', 'renk2', 'brand1')], ['mavi', 'yesil', 'Ayşe'])
    for s, ic in (('prog', '#todayV'), ('notes', '#tabNotes'), ('pay', '#tabPay')): git(pg, s); esit(s, adi(pg), [['Ayşe', R('mavi')], ['Matematik', R('yesil')]]); assert not pg.query_selector(ic + ' .poster'), s
    git(pg, 'home'); a = pg.evaluate(AD, '#homeV .hb .pname')[0]; soft = pg.evaluate("getComputedStyle(document.querySelector('#homeV .hbI')).color"); esit('Ana Sayfa sade', [x[1] for x in a], [soft, soft])
    pg.reload(); pg.wait_for_selector('#appV:not([hidden])'); pg.evaluate("document.getElementById('splash') && document.getElementById('splash').click()"); pg.wait_for_selector('#splash', state='detached'); dur(pg); git(pg, 'prog'); esit('yeniden açınca', [x[1] for x in adi(pg)], [R('mavi'), R('yesil')])
    ada(pg); esit('yeniden açılan seçim', [pg.input_value('#bR%d input:checked' % i) for i in (1, 2)], ['mavi', 'yesil']); pg.click('#bReset'); pg.click('#bSave'); pg.wait_for_selector('#bScrim:not(.open)', state='attached'); dur(pg); esit('sıfırlanınca', [vt(pg)['programs'][0].get(k) for k in ('renk1', 'renk2', 'brand1')], [None] * 3); esit('eski renkler', [x[1] for x in adi(pg)], [R('turuncu'), R('normal')])
    # fotoğraf Programım'dayken ⋯ → Profilim'den değiştirilir; alttaki sekmede de yenilenir
    profil(pg); pg.click('#pfFo'); pg.wait_for_selector('#pScrim.open'); assert not pg.query_selector('#profScrim.open'); pg.set_input_files('#pFile', {'name': 'foto.png', 'mimeType': 'image/png', 'buffer': png(20, 120, 200)}); pg.wait_for_function("getComputedStyle(document.getElementById('pPrev')).backgroundImage.includes('data:image')"); pg.click('#pSave'); pg.wait_for_selector('#pScrim:not(.open)', state='attached'); dur(pg)
    a = vt(pg)['programs'][0]['avatar']; assert a and a.startswith('data:image/'); profil(pg); esit('fotoğraf', pg.evaluate("a => ['#tbL', '#pfPic'].map(s => getComputedStyle(document.querySelector(s)).backgroundImage.includes(a))", a), [True, True]); hepsi += h; br.close()
    # alttaki yuvarlak resme basılı tutunca Profilim açılır, fotoğraf, isim ve renk oradan değişir; kısa dokunuş yine Ana Sayfa'yı açar
    ACIK = "() => [...document.querySelectorAll('.scrim.open')].map(e => e.id).join()"; SAYFA = "() => document.querySelector('#tabbar [aria-current]').dataset.page"
    def tut(pg, ms, kay=0):
        r = pg.eval_on_selector('#tbL', 'e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }'); c = pg.context.new_cdp_session(pg); c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': r[0], 'y': r[1]}]})
        if kay: c.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': r[0] + kay, 'y': r[1]}]})
        pg.wait_for_timeout(ms); a = pg.evaluate(ACIK); c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); pg.wait_for_timeout(120); dur(pg); return a
    for boyut in ('tel', 'a9', 'yatay'):
        br, pg, h = roller.ac(p, 'kayitli_ogretmen', boyut); git(pg, 'prog'); esit('basılı tutarken', tut(pg, 750), 'profScrim'); esit('parmak kalkınca', [pg.evaluate(ACIK), pg.evaluate(SAYFA)], ['profScrim', 'prog']); pg.click('#pfAd'); pg.wait_for_selector('#bScrim.open'); dur(pg); esit('pencere', pg.evaluate(YER), [])
        pg.fill('#bIn1', 'Deniz'); pg.click('#bR2 input[value=yesil]'); pg.click('#bFo'); pg.wait_for_selector('#pScrim.open'); esit('tek pencere', pg.evaluate(ACIK), 'pScrim'); assert pg.evaluate("() => { document.getElementById('pSave').scrollIntoView({ block: 'nearest' }); const r = document.getElementById('pSave').getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2).id === 'pSave'; }"), 'fotoğraf penceresi üstte değil'
        pg.set_input_files('#pFile', {'name': 'foto.png', 'mimeType': 'image/png', 'buffer': png(200, 60, 90)}); pg.wait_for_function("getComputedStyle(document.getElementById('pPrev')).backgroundImage.includes('data:image')"); pg.click('#pSave'); pg.wait_for_selector('#pScrim:not(.open)', state='attached'); dur(pg)
        a = vt(pg)['programs'][0]['avatar']; esit('fotoğraftan dönünce', [pg.evaluate(ACIK), pg.input_value('#bIn1'), pg.evaluate("a => ['#tbL', '#bFo'].map(s => getComputedStyle(document.querySelector(s)).backgroundImage.includes(a))", a)], ['bScrim', 'Deniz', [True, True]])
        pg.click('#bFoY'); pg.wait_for_selector('#pScrim.open'); pg.keyboard.press('Escape'); esit('Esc isim penceresine döner', pg.evaluate(ACIK), 'bScrim'); pg.click('#bSave'); pg.wait_for_selector('#bScrim:not(.open)', state='attached'); dur(pg); esit('kaydedilen', [vt(pg)['programs'][0].get(k) for k in ('brand1', 'renk2')], ['Deniz', 'yesil']); profil(pg); pg.click('#pfFo'); pg.wait_for_selector('#pScrim.open'); pg.click('#pX'); dur(pg); esit('Profilim’den açılınca geri dönmez', pg.evaluate(ACIK), '')
        esit('parmak kayınca açılmaz', [tut(pg, 700, 40), pg.evaluate(ACIK)], ['', '']); git(pg, 'prog'); esit('kısa dokunuş', [tut(pg, 80), pg.evaluate(ACIK), pg.evaluate(SAYFA)], ['', '', 'home']); hepsi += h; br.close()
    br, pg, h = roller.ac(p, 'kayitli_ogretmen', 'tel'); git(pg, 'prog'); r = pg.eval_on_selector('#tbL', 'e => { const r = e.getBoundingClientRect(); return [r.left + 20, r.top + 20]; }'); pg.mouse.move(*r); pg.mouse.down(); pg.wait_for_timeout(700); pg.mouse.up(); dur(pg); esit('fareyle', [pg.evaluate(ACIK), pg.evaluate(SAYFA)], ['profScrim', 'prog']); pg.click('#profX'); git(pg, 'home'); esit('sonraki dokunuş çalışır', pg.evaluate(SAYFA), 'home'); hepsi += h; br.close()
    # öğrenci de aynı renkleri görür; bilinmeyen değer eski renge döner, sayfaya karışamaz
    for r1, r2, b1, b2 in (('pembe', 'mor', 'pembe', 'mor'), ('red;background:url(x)', '"><img src=x>', 'turuncu', 'normal'), (None, None, 'turuncu', 'normal')):
        K = roller.ROL['ogrenci_linki']; es = K['rpc']; v = copy.deepcopy(es['token_view']); [t.update(renk1=r1, renk2=r2) for t in [v] + (v.get('teachers') or [])]; K['rpc'] = {'token_view': v}
        br, pg, h = roller.ac(p, 'ogrenci_linki', 'tel'); a = pg.evaluate(AD, '#stuV .poster .pname'); K['rpc'] = es; print('öğrenci', a[:1]); assert a and all([y[1] for y in x[:2]] == [pg.evaluate(RENK, b1), pg.evaluate(RENK, b2)] for x in a), a
        s = pg.eval_on_selector_all('#stuV .poster .pname > *, #sA, #sB', 'e => e.map(x => x.getAttribute("style"))'); d = lambda v: 'var(--ink)' if v == 'normal' else 'var(--r-%s)' % v; assert s and {x.replace('color:', '').strip(' ;') for x in s} == {d(b1), d(b2)}, s; assert not pg.query_selector('#stuV .pname img'); hepsi += h; br.close()
print('marka ok errors:', hepsi)
