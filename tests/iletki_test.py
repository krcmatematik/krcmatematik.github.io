"""Ana Sayfa'daki Gün İletkisi ve halkalar: hiçbir ekranda sayfa kaymaz, bir şey kesilmez, üst üste binmez; dersler ve güneş doğru saatte durur; derse dokununca bilgisi ortada çıkar."""
import copy, os, pathlib
from playwright.sync_api import sync_playwright
import bekle, roller
from bekle import dur
S = roller.S; OUT = pathlib.Path(__file__).resolve().parent / 'out'; OUT.mkdir(exist_ok=True); hepsi = []
def esit(ne, a, b): assert a == b, '%s: %r, beklenen %r' % (ne, a, b)
def gun(dersler, yapildi=(), db=None):   # perşembe günü bu derslerle
    D = copy.deepcopy(db or roller.DOLU); D['programs'][0]['hours'] = dict(roller.SAAT, per=[s for s, _ in dersler]); D['slots'] = [x for x in D['slots'] if not x['k'].startswith('per')] + [S('per-' + s[:5].replace(':', ''), n) for s, n in dersler]
    D['lesson_marks'] = [{'user_id': 'u1', 'd': '2026-12-24', 'k': 'per-' + s[:5].replace(':', ''), 'sid': roller.sid(n), 'name': n, 'status': m} for (s, n), m in zip(dersler, yapildi) if m]; return D
BES = gun([('10:00-10:50', 'Kerem'), ('13:00-13:50', 'Lina Nur'), ('16:30-17:20', 'Ela'), ('17:30-18:20', 'Özlem'), ('19:00-19:50', 'Elif İnci')], ['done', 'cancel'])
COK = gun([('%02d:%02d-%02d:%02d' % (d // 60, d % 60, (d + 30) // 60, (d + 30) % 60), roller.AD[i % 6]) for i, d in enumerate(range(8 * 60, 21 * 60, 40))])
SEC = "o => { const q = s => document.querySelector(s); q('[data-evac]').click(); while (q('[data-evsil]')) q('[data-evsil]').click(); o.forEach(k => { const b = q('[data-evekle=' + k + ']'); b && b.click(); }); q('[data-evbit]').click(); }"
# ekrandaki yer: kayma yok, her şey kutunun içinde, düğmeler birbirine binmiyor, yazılar kesilmiyor, dokunulan yerler çizimle aynı yerde
YER = """() => { const P = [], $ = s => [...document.querySelectorAll('#hFeed ' + s)].filter(e => e.offsetParent || e.ownerSVGElement), R = e => e.getBoundingClientRect(), s = $('.gun')[0], K = R(s);
  for (const e of [document.scrollingElement, $('.post')[0], s, $('.gG')[0]]) if (e.scrollHeight > e.clientHeight + 1) P.push('kayıyor ' + (e.className || 'sayfa') + ' ' + (e.scrollHeight - e.clientHeight)); if (/auto|scroll/.test(getComputedStyle(s).overflowY)) P.push('kutu kaydırılabiliyor');
  const ic = (ad, r) => { if (r.left < K.left - 1.5 || r.right > K.right + 1.5 || r.top < K.top - 1.5 || r.bottom > K.bottom + 1.5) P.push('kesiliyor ' + ad + ' ' + [r.left - K.left, r.top - K.top, K.right - r.right, K.bottom - r.bottom].map(Math.round)); };
  const H = $('.gH'), A = $('.gA')[0], B = [...H, ...$('.gA'), ...$('.gSn'), ...$('.gBi')]; B.forEach(e => ic(e.dataset.ev || e.className, R(e)));
  B.forEach((a, i) => B.slice(i + 1).forEach(b => { const x = R(a), y = R(b); if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 1) P.push('üst üste ' + [a, b].map(e => e.dataset.ev || e.className)); }));
  const yz = e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
  H.forEach(h => { const d = R(h.querySelector('.gD')), b = h.querySelector('b'), l = h.querySelector('.gL'); if (Math.abs(d.width - d.height) > 1) P.push('halka yuvarlak değil'); if (b && (yz(b).width > d.width * .84 || yz(b).height > d.height * .6)) P.push('yazı halkadan taşıyor ' + b.textContent); if (yz(l).width > R(h).width + 1) P.push('ad kesiliyor ' + l.textContent); if (parseFloat(getComputedStyle(l).fontSize) < 10) P.push('ad çok küçük'); });
  { const b = document.querySelector('#tabbar [data-page=home]').getBoundingClientRect(), l = R(document.getElementById('tbL')), t = R(document.getElementById('tabbar')), o = (r, x, w) => r[x] + r[w] / 2;   // alttaki sekmede logo: yuvarlak, düğmenin ortasında, çubuğun içinde
    if (l.width !== l.height || l.width < 40) P.push('sekme logosu ' + l.width + 'x' + l.height); if (Math.abs(o(l, 'left', 'width') - o(b, 'left', 'width')) > 1 || Math.abs(o(l, 'top', 'height') - o(b, 'top', 'height')) > 1) P.push('sekme logosu ortada değil'); if (l.top < t.top + 2 || l.bottom > Math.min(t.bottom, innerHeight) - 2 || l.left < t.left + 2 || l.right > t.right - 2) P.push('sekme logosu çubuktan taşıyor'); }
  let T = []; if (A) { const a = R(A), k = a.width / 396; if (Math.abs(a.width / a.height - 396 / 222) > .02) P.push('iletkinin oranı bozuk');
    const G = $('.gB').map(g => { const c = [...g.querySelectorAll('circle')].pop(), r = R(c); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2, o: c.closest('.gB').classList[1] || '' }; }), D = $('.gBd').map(R);
    if (G.length !== D.length) P.push('ders düğmesi eksik'); G.forEach((g, i) => { const d = D[i]; if (Math.hypot(d.left + d.width / 2 - g.x, d.top + d.height / 2 - g.y) > 2.5) P.push('ders düğmesi yerinde değil ' + i); if (i && Math.hypot(g.x - G[i - 1].x, g.y - G[i - 1].y) < (g.r + G[i - 1].r) * .97) P.push('dersler üst üste ' + i); const y = Math.hypot((g.x - a.left) / k - 198, (g.y - a.top) / k - 208); if (Math.abs(y - 166) > 2) P.push('ders yayın dışında ' + y); });
    $('.gA text').forEach(t => { const r = R(t); if (r.left < a.left || r.right > a.right || r.bottom > a.bottom + 1) P.push('iletkide yazı taşıyor ' + t.textContent); const px = parseFloat(getComputedStyle(t).fontSize) * k; if (px < 8.8 && !t.closest('.gB')) P.push('iletkide yazı küçük ' + t.textContent + ' ' + px.toFixed(1)); }); const m = ['.g1', '.g2', '.g3', '.g4'].map(s => $('.gA ' + s)[0]).filter(Boolean).map(R); m.forEach((r, i) => { if (i && r.top < m[i - 1].bottom - r.height * .45) P.push('ortadaki yazılar üst üste ' + i); }); $('.gN text').forEach(t => { const r = R(t); m.forEach(q => { if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 0 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > r.height * .35) P.push('saat yazısı ortadakiyle üst üste ' + t.textContent); }); }); T = G.map(g => g.o); }
  return { P, iletki: A ? Math.round(R(A).width) : 0, halka: H.length ? Math.round(R(H[0].querySelector('.gD')).width) : 0, sira: H.map(h => h.dataset.ev).join(), T }; }"""
ACI = "() => { const a = document.querySelector('.gA').getBoundingClientRect(), k = a.width / 396, m = e => { const r = e.getBoundingClientRect(); return Math.round(Math.atan2(208 - (r.top + r.height / 2 - a.top) / k, (r.left + r.width / 2 - a.left) / k - 198) * 1800 / Math.PI) / 10; }; return { gunes: m(document.querySelector('.gGu > circle')), ay: !document.querySelector('.gSu'), dersler: [...document.querySelectorAll('.gB')].map(g => m([...g.querySelectorAll('circle')].pop())) }; }"
derece = lambda saat, a=9, b=21: 180 * (.94 - .88 * (saat - a) / (b - a))
ORTA = "() => ['.g1', '.g2', '.g3', '.g4'].map(s => (document.querySelector('.gA ' + s) || {}).textContent || '')"
HEP = ['bugun', 'pay', 'talep', 'kos', 'oyun', 'notes']
def ac(p, rol, boyut, koyu=False, db=None, saat='15:14:00', sec=None, eski=False):
    br, pg, h = roller.ac(p, rol, boyut, koyu=koyu, db=db, saat='2026-12-24T' + saat, eski=eski); pg.click('#tabbar [data-page=home]'); dur(pg)
    if sec is not None: pg.evaluate(SEC, sec); dur(pg)
    return br, pg, h
with sync_playwright() as p:
    # 1) her ekran boyunda sığıyor ve yeterince büyük (en az iletki eni, en az halka çapı)
    for boyut, koyu, sec, eni, cap in (('tel', 0, None, 340, 90), ('tel', 1, HEP, 340, 60), ('buyuk', 0, HEP, 380, 80), ('kucuk', 0, HEP, 240, 50), ('ip7plus', 0, HEP, 260, 50), ('ip7', 1, HEP, 230, 50), ('ipse', 0, HEP, 150, 30), ('mini', 1, None, 250, 50), ('yatay', 0, HEP, 300, 50), ('tab', 1, HEP, 600, 110), ('tabyatay', 0, HEP, 390, 80), ('a9', 1, HEP, 390, 85), ('a9', 0, ['pay', 'kos'], 0, 90), ('tel', 0, ['bugun'], 340, 0)):
        br, pg, h = ac(p, 'kayitli_ogretmen', boyut, bool(koyu), BES, sec=sec, eski=boyut.startswith('ip')); r = pg.evaluate(YER); print(boyut, 'gece' if koyu else 'gündüz', r); pg.screenshot(path=str(OUT / ('iletki_%s_%d.png' % (boyut, koyu)))); hepsi += h
        esit(boyut + ' yerleşim', r['P'], []); assert r['iletki'] >= eni and r['halka'] >= cap, (boyut, 'küçük kaldı', r); esit('halkalar', r['sira'], ','.join(k for k in (sec if sec is not None else ['pay', 'talep']) if k != 'bugun'))
        if r['iletki']: esit('derslerin durumu', r['T'], ['ok', 'no', 'od', '', ''])
        pg.evaluate("document.querySelector('[data-kesgec]') && document.querySelector('[data-kesgec]').click()"); dur(pg); r = pg.evaluate(YER); print('   bildirimsiz', r['iletki'], r['halka']); esit(boyut + ' bildirimsiz', r['P'], [])
        if boyut == 'tel' and sec is None:   # telefon yan çevrilince ve geri dönünce yeniden sığar
            pg.set_viewport_size({'width': 844, 'height': 390}); dur(pg); esit('yan çevrilince', pg.evaluate(YER)['P'], []); pg.set_viewport_size({'width': 390, 'height': 844}); dur(pg); r = pg.evaluate(YER); esit('geri çevrilince', [r['P'], r['iletki'] >= 340], [[], True])
        br.close()
    # 2) saatler: dersler ve güneş yayda doğru yerde; dakika ilerleyince güneş de ilerler; ders başlayınca ortası değişir; akşam ay, dersler bitince yarın
    br, pg, h = ac(p, 'kayitli_ogretmen', 'tel', db=BES); a = pg.evaluate(ACI); print('açılar', a)
    for x, y in zip([a['gunes']] + a['dersler'], [15 + 14 / 60, 10 + 25 / 60, 13 + 25 / 60, 16 + 55 / 60, 17 + 55 / 60, 19 + 25 / 60]): assert abs(x - derece(y)) < .8, ('yanlış saatte', x, derece(y))
    esit('ay', a['ay'], False); esit('sıradaki', pg.evaluate(ORTA), ['Sıradaki', 'Ela', '16:30 · 1 sa 16 dk sonra', 'Ödev: Test 3, 1-12. sorular']); assert 'Özlem' in pg.text_content('.gSn') and 'Elif İnci' in pg.text_content('.gSn') and 'Ela' not in pg.text_content('.gSn')
    # derse dokununca bilgisi ortada; yeniden dokununca sıradakine döner; ortaya dokununca Programım
    pg.locator('.gBd').nth(4).tap(); dur(pg); esit('dokunulan ders', pg.evaluate(ORTA)[:3], ['Bugün', 'Elif İnci', '19:00 – 19:50']); esit('seçili', pg.locator('.gBd[aria-pressed=true]').count(), 1)
    pg.locator('.gBd').nth(0).tap(); dur(pg); esit('yapılan ders', pg.evaluate(ORTA)[:3], ['Yapıldı', 'Kerem', '10:00 – 10:50']); pg.locator('.gBd').nth(1).tap(); dur(pg); esit('iptal', pg.evaluate(ORTA)[0], 'İptal Edildi'); pg.locator('.gBd').nth(1).tap(); dur(pg); esit('geri', pg.evaluate(ORTA)[1], 'Ela')
    pg.clock.fast_forward(90 * 60000); dur(pg); b = pg.evaluate(ACI); assert abs(b['gunes'] - derece(16 + 44 / 60)) < 1.2, ('güneş yürümedi', b); o = pg.evaluate(ORTA); print('derste', o); assert o[0] == 'Şu An Derste' and o[1] == 'Ela' and o[2].endswith('kaldı'), o
    pg.tap('.gO'); dur(pg); assert pg.is_visible('#tabProg'); pg.click('#tabbar [data-page=home]'); dur(pg)
    # Gizle açıkken ad, para ve ödev görünmez
    pg.evaluate("document.getElementById('hideB') ? document.getElementById('hideB').click() : 0"); dur(pg)
    if pg.evaluate("!document.querySelector('.gH.k-pay b').textContent.includes('•')"): pg.evaluate("[...document.querySelectorAll('button')].find(b => /^\\s*\\S*\\s*Gizle/.test(b.textContent)).click()"); dur(pg); pg.keyboard.press('Escape'); dur(pg)
    t = pg.text_content('#hFeed .gun') + ' '.join(pg.eval_on_selector_all('#hFeed .gun [aria-label]', 'e => e.map(x => x.getAttribute("aria-label"))')); assert '•••' in t and not any(x in t for x in ('Ela', 'Kerem', 'Özlem', '₺', 'Test 3')), t; hepsi += h; br.close()
    br, pg, h = ac(p, 'kayitli_ogretmen', 'tel', True, BES, '20:12:00', HEP); esit('akşam', [pg.evaluate(ACI)['ay'], pg.evaluate(ORTA)[:3], pg.evaluate(YER)['P']], [True, ['Dersler Bitti', 'Elinize Sağlık', 'Yarın 2 ders · ilki 16:30'], []]); hepsi += h; br.close()
    # 3) kalabalık gün, boş program, öğrenci ve veli, yeni bildirim
    for rol, boyut, db, saat, bek in (('kayitli_ogretmen', 'kucuk', COK, '15:14:00', None), ('kayitli_ogretmen', 'a9', COK, '07:10:00', None), ('misafir_ogretmen', 'kucuk', gun([('20:00-21:30', 'Muhammed Yusuf Karaosmanoğlu'), ('22:00-23:00', 'Ela')]), '15:14:00', 'Muhammed Yusuf K.'), ('yeni_ogretmen', 'kucuk', None, '15:14:00', 'Ders Ekleyin'), ('yeni_ogretmen', 'yatay', None, '01:30:00', 'Ders Ekleyin'), ('misafir_ogrenci', 'tel', None, '15:14:00', 'Matematik'), ('misafir_veli', 'mini', None, '23:40:00', 'Elinize Sağlık'), ('yeni_ogrenci', 'tab', None, '09:00:00', 'Çalışma Ekleyin')):
        br, pg, h = ac(p, rol, boyut, db=db, saat=saat); r = pg.evaluate(YER); print(rol, boyut, saat, r, pg.evaluate(ORTA)); pg.screenshot(path=str(OUT / ('iletki_%s_%s.png' % (rol, boyut)))); hepsi += h; esit(rol + ' ' + boyut, r['P'], [])
        if db is COK: esit('ders sayısı', len(r['T']), len(db['programs'][0]['hours']['per']))
        if bek: esit('ortada', pg.evaluate(ORTA)[1], bek)
        if 'misafir' in rol: assert pg.is_visible('#anonBar')
        br.close()
    # öğretmenin kendi fotoğrafı sekmede de görünür; yüklememişse KRC logosu
    FOTO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='; F = copy.deepcopy(roller.DOLU); F['programs'][0]['avatar'] = FOTO
    for db, bek in ((F, FOTO), (None, 'krc-logo.webp')):
        br, pg, h = ac(p, 'kayitli_ogretmen', 'tel', db=db); a = pg.evaluate("getComputedStyle(document.getElementById('tbL')).backgroundImage"); assert bek in a, (bek[:20], a[:80]); hepsi += h; br.close()
    # 4) uygulama açılınca güneş günün başından yürüyerek gelir; sonraki yenilemelerde oynamaz
    br, pg, h = roller.ac(p, 'kayitli_ogretmen', 'tel', saat='2026-12-24T15:14:00', db=BES); pg.evaluate("localStorage.setItem('krcPage', 'home')"); pg.reload(); pg.wait_for_selector('#appV:not([hidden])')
    pg.evaluate("window.__a = []; document.addEventListener('animationstart', e => __a.push(e.animationName)); document.getElementById('splash') && document.getElementById('splash').click()"); pg.wait_for_selector('#splash', state='detached'); dur(pg); n = pg.evaluate("__a.filter(x => x === 'gYol').length"); assert n >= 1, 'güneş yürümedi'
    pg.click('#tabbar [data-page=prog]'); dur(pg); pg.click('#tabbar [data-page=home]'); dur(pg); pg.click('#tabbar [data-page=home]'); dur(pg); esit('yeniden girince', pg.evaluate("__a.filter(x => x === 'gYol').length"), n); hepsi += h; br.close()
print('iletki ok errors:', hepsi)
