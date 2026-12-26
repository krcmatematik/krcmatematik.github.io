"""Matematik Çantası: Programım'da cetvel, Ödemeler'de terazi, Oyunlarım'da sayı doğrusu, Kitaplık'ta raf. Her ekranda kutu ile sekmelerin arasına sığar, kutudaki bilgiyle aynı sayıları gösterir, dokununca doğru yere götürür."""
import copy, json, re, sys
from playwright.sync_api import sync_playwright
import roller
from bekle import dur
hepsi = []; SAAT = '2026-12-24T15:14:00'
def esit(ne, a, b): assert a == b, '%s: %r, beklenen %r' % (ne, a, b)
DB = copy.deepcopy(roller.DOLU); H = ['10:00-10:50', '13:00-13:50', '16:30-17:20', '17:30-18:20', '19:00-19:50']; DB['programs'][0]['hours'] = dict(roller.SAAT, per=H)
DB['slots'] = [x for x in DB['slots'] if not x['k'].startswith('per')] + [roller.S('per-' + h[:5].replace(':', ''), n) for h, n in zip(H, ['Kerem', 'Lina Nur', 'Ela', 'Özlem', 'Elif İnci'])]
def ac(p, boyut='tel', db=DB, rol='kayitli_ogretmen', **x): br, pg, h = roller.ac(p, rol, boyut, db=copy.deepcopy(db), saat=SAAT, **x); return br, pg, h
def git(pg, s): pg.click('#tabbar [data-page=%s]' % s); dur(pg)
# ekrandaki alet: kutunun altında, sekme çubuğunun üstünde, hiçbir yazısı taşmıyor, yazılar birbirine binmiyor
YER = """() => { const e = [...document.querySelectorAll('.alet')].filter(e => e.offsetParent), P = [], R = x => x.getBoundingClientRect(); if (e.length !== 1) return ['alet sayısı ' + e.length]; const a = e[0], r = R(a), k = R([...document.querySelectorAll('#appV .post>.day')].find(x => x.offsetParent && R(x).bottom > 0)), t = R(document.getElementById('tabbar'));
  if (r.top < k.bottom - 1) P.push('kutuya biniyor ' + [r.top, k.bottom]); if (r.bottom > Math.min(t.top, innerHeight) + 1) P.push('sekmelere biniyor ' + [r.bottom, t.top]); if (k.height < 250) P.push('kutu çok küçük ' + k.height);
  const Y = [], w = document.createTreeWalker(a, 4); for (let n; n = w.nextNode();) if (n.data.trim() && getComputedStyle(n.parentElement).visibility !== 'hidden' && !n.parentElement.closest('[hidden]')) { const g = document.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect(), o = n.parentElement.closest('#raA span'), z = o && R(o); if (q.width) Y.push([n.data, z ? { left: q.left, top: q.top, bottom: q.bottom, right: Math.min(q.right, z.right) } : q]); }
  Y.forEach(([m, q], i) => { if (q.left < -1 || q.right > innerWidth + 1 || q.top < k.bottom - 3 || q.bottom > t.top + 1) P.push('yazı taşıyor ' + m + ' ' + [q.left, q.top, q.right, q.bottom].map(Math.round)); Y.slice(i + 1).forEach(([n, w]) => { if (Math.min(q.right, w.right) - Math.max(q.left, w.left) > 1 && Math.min(q.bottom, w.bottom) - Math.max(q.top, w.top) > 4) P.push('yazılar üst üste ' + m + ' / ' + n); }); });
  if (document.querySelector('#appV .poster')) P.push('eski fotoğraf şeridi duruyor'); if (document.documentElement.scrollHeight > innerHeight + 1) P.push('sayfa kayıyor'); return P; }"""
GUN = "() => { const f = document.getElementById('tFeed'), t = f.getBoundingClientRect().top, p = [...f.children].find(c => Math.abs(c.getBoundingClientRect().top - t) < 3); return [p && p.querySelector('h2').firstChild.textContent, [...document.querySelectorAll('#ceG [aria-current]')].map(b => b.querySelector('b').textContent).join()]; }"
NOKTA = "() => Object.fromEntries([...document.querySelectorAll('#ceG button')].map(b => [b.querySelector('b').textContent, [b.querySelectorAll('i').length, b.querySelectorAll('i.yp').length, b.querySelectorAll('i.ip').length]]))"
SURGU = "() => { const s = document.querySelector('.ceI').getBoundingClientRect(); return [...document.querySelectorAll('#ceG button')].findIndex(b => { const r = b.getBoundingClientRect(); return Math.abs(r.left - s.left) < 2; }); }"
TER = "() => { const e = document.getElementById('alTer'), Q = [...e.querySelectorAll('.teP')].map(p => p.getBoundingClientRect().top); return { top: teT.textContent, al: teA.textContent, denk: e.classList.contains('denk'), egim: Math.sign(Math.round(Q[0] - Q[1])), ust: payInfo.textContent }; }"
def kontrol_yer(pg, ne): r = pg.evaluate(YER); assert not r, (ne, r)
with sync_playwright() as p:
    if sys.argv[1:] != ['kisa']:
        # her ekran boyunda, gündüz ve gece
        for i, b in enumerate(('tel', 'ip7plus', 'ip7', 'ipse', 'kucuk', 'buyuk', 'a9', 'tab', 'ipad', 'ipadyatay', 'tabyatay')):
            br, pg, h = ac(p, b, koyu=bool(i % 2)); pg.evaluate("localStorage.setItem('krcOyun', JSON.stringify({ g: 6, s: { 'g6-asal': [3, 3, 3], 'g6-kare': [3, 3, 3], 'g6-tavsan': [2, 0, 0] } }))")
            for s in ('prog', 'pay', 'notes', 'oyun'):
                git(pg, s)
                if s == 'oyun': pg.wait_for_selector('.dog.var'); dur(pg)
                if s == 'pay': pg.wait_for_function("document.getAnimations().every(a => a.playState !== 'running')")
                kontrol_yer(pg, (b, s))
            hepsi += h; br.close()
        br, pg, h = ac(p, 'yatay'); git(pg, 'prog'); esit('yan telefonda alet yok', pg.evaluate("[...document.querySelectorAll('.alet')].filter(e => e.offsetParent).length"), 0); hepsi += h; br.close()
    # --- cetvel
    br, pg, h = ac(p); git(pg, 'prog'); esit('açılışta', [pg.evaluate(GUN), pg.evaluate(SURGU)], [['Perşembe', 'Per'], 3])
    n = {x: sum(1 for s in DB['slots'] if s['k'].startswith(k)) for x, k in zip(('Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'), ('pzt', 'sal', 'car', 'per', 'cum', 'cmt', 'paz'))}; print(pg.evaluate(NOKTA)); esit('nokta sayıları', {k: v[0] for k, v in pg.evaluate(NOKTA).items()}, n)
    for g, ad, k in ((4, 'Cuma', 'Cum'), (0, 'Pazartesi', 'Pzt'), (6, 'Pazar', 'Paz'), (3, 'Perşembe', 'Per')): pg.click('#ceG [data-cg="%d"]' % g); dur(pg); esit('güne dokununca', [pg.evaluate(GUN), pg.evaluate(SURGU)], [[ad, k], g])
    # sürüklerken gün gün değişir, bırakınca güne oturur; sekme değişmez
    r = pg.evaluate("() => { const r = ceG.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }"); X = lambda i: r[0] + r[2] / 7 * (i + .5); y = r[1] + r[3] / 2
    pg.mouse.move(X(3), y); pg.mouse.down(); gor = []
    for i in range(1, 31): pg.mouse.move(X(3) - (X(3) - X(0.3)) * i / 30, y); gor.append(pg.evaluate(GUN)[0])
    esit('sürüklerken', list(dict.fromkeys(gor)), ['Perşembe', 'Çarşamba', 'Salı', 'Pazartesi']); pg.mouse.up(); dur(pg); esit('bırakınca', [pg.evaluate(GUN), pg.evaluate(SURGU)], [['Pazartesi', 'Pzt'], 0])
    c = pg.context.new_cdp_session(pg)
    c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': X(0), 'y': y}]}); [c.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': X(0) + (X(5) - X(0)) * i / 12, 'y': y}]}) for i in range(1, 13)]; c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); dur(pg)
    esit('parmakla sürükleyince', [pg.evaluate(GUN), pg.evaluate(SURGU), pg.is_visible('#tabProg')], [['Cumartesi', 'Cmt'], 5, True])
    # kutu kayınca sürgü de gider; klavyeyle de seçilir
    pg.evaluate("document.getElementById('tFeed')._cevir(1)"); pg.wait_for_function("document.querySelector('#ceG [aria-current] b').textContent === 'Paz'"); dur(pg); esit('kutu kayınca', [pg.evaluate(GUN), pg.evaluate(SURGU)], [['Pazar', 'Paz'], 6])
    pg.focus('#ceG [data-cg="3"]'); pg.keyboard.press('Enter'); dur(pg); esit('klavyeyle', pg.evaluate(GUN), ['Perşembe', 'Per'])
    # ✓ ve ✕ noktaya işlenir
    a = pg.evaluate(NOKTA)['Per']; S = '#tFeed .post:not(.clone) .slot[data-k="per-%s"] .mb.%s'
    pg.click(S % ('1000', 'ok')); dur(pg); b = pg.evaluate(NOKTA)['Per']; pg.click(S % ('1300', 'no')); dur(pg); e = pg.evaluate(NOKTA)['Per']; esit('işaretler', [b, e], [[a[0], a[1] + 1, a[2]], [a[0], a[1] + 1, a[2] + 1]]); hepsi += h; br.close()
    bos = dict(copy.deepcopy(DB), slots=[], notes=[], students=[], fees=[], payments=[], lesson_marks=[]); bos['programs'][0]['hours'] = {k: [] for k in ('pzt', 'sal', 'car', 'per', 'cum', 'cmt', 'paz')}
    br, pg, h = ac(p, db=bos); git(pg, 'pay'); esit('öğrenci yokken terazi yok', pg.is_visible('#alTer'), False); git(pg, 'prog'); esit('program boşken cetvel yok', pg.is_visible('#alCet'), False); git(pg, 'notes'); esit('boş raf', [pg.text_content('#raK'), pg.is_disabled('#raB')], ['Rafınız Boş', True]); hepsi += h; br.close()
    # --- terazi: üstteki alınan / bekleyen ile aynı; bekleyen varken sol kefe aşağıda, ödeme alınınca denge
    br, pg, h = ac(p); git(pg, 'pay'); bit = lambda: (dur(pg), pg.wait_for_function("document.getAnimations().every(a => a.playState !== 'running')")); bit(); t = pg.evaluate(TER); print('terazi', t)
    tl = lambda s: float(re.sub(r'[^\d,]', '', s).replace(',', '.') or 0); u = [tl(x) for x in re.findall(r'₺[\d.,]+', t['ust'])]; esit('kefeler', [tl(t['top']), tl(t['al']), t['egim'], t['denk']], [u[0] + u[1], u[0], 1, False])
    ad = pg.evaluate("[...document.querySelectorAll('#payFeed .post:not(.clone) .addp')].map(x => x.closest('.ppage').dataset.sid)"); kac = 0
    for sid in ad:
        k = '#payFeed .post:not(.clone) .ppage[data-sid="%s"] ' % sid
        if not pg.query_selector(k + '.pamt') or not pg.input_value(k + '.pamt'): continue
        pg.evaluate("k => document.querySelector(k + '[data-padd]').click()", k); bit(); kac += 1
    s = pg.evaluate(TER); print('hepsi ödeyince', kac, s); assert kac; esit('denge', [s['egim'], s['denk'], s['top'], 'Bekleyen' in s['ust']], [0, True, s['al'], False])
    git(pg, 'prog'); pg.click('#todayV .abar [data-act=hide]'); dur(pg); git(pg, 'pay'); bit(); s = pg.evaluate(TER); esit('gizliyken', [s['top'], s['al'], s['egim'], s['denk'], '₺' in (pg.get_attribute('#alTer', 'aria-label') or '')], ['•••', '•••', 0, False, False]); hepsi += h; br.close()
    # --- sayı doğrusu: seçili sınıfın yıldızı, sıradaki oyun
    br, pg, h = ac(p); pg.evaluate("localStorage.setItem('krcOyun', JSON.stringify({ g: 6, s: {} }))"); git(pg, 'oyun'); pg.wait_for_selector('.dog.var'); dur(pg)
    DOG = "() => { const s = document.querySelector('.doY').getBoundingClientRect(), c = document.querySelector('.doC').getBoundingClientRect(); return { say: doN.textContent + ' / ' + doM.textContent, ust: document.querySelector('.oyInfo span').textContent.replace('★ ', ''), oran: (s.left + s.width / 2 - c.left) / c.width, sira: doS.textContent, ilk: [...document.querySelectorAll('#oyL .oyCard')].filter(e => !/^[1-9]/.test(e.querySelector('.oySt').getAttribute('aria-label')))[0].querySelector('b').textContent }; }"
    def dog(ne, oran): s = pg.evaluate(DOG); esit(ne, [s['say'], s['sira'], abs(s['oran'] - oran(s)) < .01], [s['ust'], 'Sıradaki: %s ›' % s['ilk'], True]); return s
    y = lambda s: int(s['say'].split(' / ')[0]) / int(s['say'].split(' / ')[1]); print(dog('yıldız yokken', y)); pg.click('[data-oyg="8"]'); dur(pg); print(dog('sınıf değişince', y)); pg.click('[data-oyg="6"]'); dur(pg)
    s = pg.evaluate(DOG); pg.click('#doS'); pg.wait_for_selector('.oyPlay'); esit('sıradaki oyun açılır', pg.evaluate("KRCOyun._t.G.ad"), s['ilk']); pg.click('.oyPlay .oyLv[data-lv="0"]')
    for _ in range(1500):   # oyunu sonuna kadar oyna: çıkınca yıldızlar sayı doğrusunda
        d = pg.evaluate("() => { const T = KRCOyun._t; if (T.scr !== 'play') return 1; if (!T.S.lock) T.S.cur.auto(true); else { const f = document.querySelector('.oyFb.sc'); if (f) (f.querySelector('.btn') || f).click(); } return 0; }")
        if d: break
        pg.wait_for_timeout(25)
    esit('oyun bitti', pg.evaluate("KRCOyun._t.scr"), 'end')
    for _ in range(3):   # sonuç ekranı → oyunun girişi → liste
        if pg.query_selector('.oyPlay'): pg.go_back(); dur(pg)
    pg.wait_for_selector('.oyPlay', state='detached'); pg.wait_for_timeout(900); s = dog('oyundan sonra', y); print(s); esit('yıldız geldi', s['say'].split(' / ')[0], '3'); hepsi += h; br.close()
    # --- raf: önce en son eklenen, sonra en son açılan; klasörde de durur, aramada gizlenir, yeniden açınca hatırlar
    db = copy.deepcopy(DB); K = lambda i, b, g, t, dosya=True, link=None: {'id': i, 'user_id': 'u1', 'student': '', 'body': b, 'grade': g, 'topic': t, 'created_at': '2026-12-%02dT10:00:00Z' % (10 + int(i[1:])), 'file_path': 'u1/%s.pdf' % i if dosya else None, 'file_name': '%s.pdf' % i if dosya else None, 'file_size': 1000, 'link_url': link, 'share': 'none', 'thumb': None}
    db['notes'] = [K('n1', 'Üslü Sayılar', 8, 'Tema 1'), K('n2', '', 7, ''), K('n3', 'Çok uzun adı olan bir deneme sınavı kitapçığı, cevap anahtarı ve çözümleri', 6, ''), K('n4', 'Yalnız yazı', 5, '', False), K('n5', 'Bağlantılı', 5, '', False, 'https://ornek.test/a')]
    br, pg, h = ac(p, db=db); pg.evaluate("window.open = u => { (window.__ac = window.__ac || []).push(String(u)); return { close() {}, location: {} }; }"); git(pg, 'notes'); raf = lambda: [pg.text_content('#raK'), pg.text_content('#raA')]; esit('en son eklenen', raf(), ['Son Eklenen', 'Bağlantılı · 5. Sınıf›'])
    def dosya(kl, i, s='.fbtn'): pg.click('#nFeed .kl[data-kl="%s"]' % kl); dur(pg); kontrol_yer(pg, kl); pg.click('#nFeed .ncard[data-pid="%s"] %s' % (i, s)); dur(pg); pg.click('[data-klgeri]'); dur(pg)
    dosya('o|8', 'n1'); esit('açılan dosya', raf(), ['Kaldığınız Yer', 'Üslü Sayılar · 8. Sınıf›']); dosya('o|7', 'n2'); esit('adsız dosya', raf(), ['Kaldığınız Yer', 'n2 · 7. Sınıf›']); dosya('o|6', 'n3'); kontrol_yer(pg, 'uzun ad'); esit('uzun ad kesilir', pg.evaluate("() => { const s = document.querySelector('#raA span'); return [s.scrollWidth > s.clientWidth, document.querySelector('#raA em').textContent]; }"), [True, ' · 6. Sınıf'])
    n = pg.evaluate("(window.__ac || []).length"); pg.click('#raB'); dur(pg); esit('raftan açılır', pg.evaluate("window.__ac.length"), n + 1); git(pg, 'prog'); git(pg, 'notes'); esit('sekme değişince', raf()[0], 'Kaldığınız Yer')
    pg.click('#nFeed .kl[data-kl="o|5"]'); dur(pg); pg.evaluate("document.querySelector('#nFeed .ncard[data-pid=n5] a.fbtn').addEventListener('click', e => e.preventDefault())"); pg.click('#nFeed .ncard[data-pid="n5"] a.fbtn'); dur(pg); esit('bağlantılı dosya', raf(), ['Kaldığınız Yer', 'Bağlantılı · 5. Sınıf›'])
    hepsi += h; br.close()
    br, pg, h = ac(p, db=db); pg.evaluate("localStorage.setItem('krcSonDosya', 'n1')"); pg.reload(); pg.wait_for_selector('#appV:not([hidden])'); pg.evaluate("document.getElementById('splash') && document.getElementById('splash').click()"); pg.wait_for_selector('#splash', state='detached'); dur(pg); git(pg, 'notes'); esit('yeniden açınca', raf(), ['Kaldığınız Yer', 'Üslü Sayılar · 8. Sınıf›'])
    pg.fill('#nq', 'bağ'); dur(pg); esit('aramada raf yok', pg.is_visible('#alRaf'), False); pg.fill('#nq', ''); dur(pg); esit('arama bitince', pg.is_visible('#alRaf'), True); kontrol_yer(pg, 'aramadan sonra'); pg.evaluate("localStorage.setItem('krcSonDosya', 'silinmis')"); pg.fill('#nq', 'x'); pg.fill('#nq', ''); dur(pg); esit('silinen dosya', raf()[0], 'Son Eklenen'); hepsi += h; br.close()
    # öğrencide öğretmeninin adı ve fotoğrafı durur
    br, pg, h = roller.ac(p, 'ogrenci_linki', 'tel'); esit('öğrenci ekranı', [pg.evaluate("[...document.querySelectorAll('#stuV .poster .pname')].filter(e => e.offsetParent).length > 0"), pg.evaluate("[...document.querySelectorAll('.alet')].filter(e => e.offsetParent).length")], [True, 0]); hepsi += h; br.close()
print('alet ok errors:', hepsi)
