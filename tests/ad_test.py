"""Öğrencinin adı değişince “Aynı öğrenci mi?” diye sorulur: aynıysa bütün kayıtları yeni ada geçer, başkaysa eskisi durur ve yeni öğrenci açılır. Sunucudaki işlevin kendisi kapalı depodaki veritabanı testinde denenir."""
import copy, pathlib
from playwright.sync_api import sync_playwright
import roller
from bekle import dur
from sahte import vt
OUT = pathlib.Path(__file__).resolve().parent / 'out'; OUT.mkdir(exist_ok=True); hepsi = []; S = roller.S
def esit(ne, a, b): assert a == b, '%s: %r, beklenen %r' % (ne, a, b)
# sunucudaki ogrenci_ad_duzelt'in küçük taklidi
SUNUCU = """window.__RPCF = {ogrenci_ad_duzelt(a, D) { if (window.__adKop) throw new TypeError('Failed to fetch'); if (window.__adHata) return window.__adHata; const T = {ı:'i',ğ:'g',ü:'u',ş:'s',ö:'o',ç:'c'}, sid = n => 's-' + n.trim().toLocaleLowerCase('tr').replace(/[ığüşöç]/g, c => T[c]).replace(/[^a-z0-9]+/g, '-'), e = sid(a.p_eski), y = sid(a.p_yeni);
  if (!(D.slots || []).some(r => sid(r.name) === e)) return {ok: false, neden: 'yok'};
  D.slots.forEach(r => { if ([e, y].includes(sid(r.name))) r.name = a.p_yeni; }); const s = D.students || [], E = s.find(r => r.sid === e), Y = s.find(r => r.sid === y);
  if (E && Y) { const n = E.date > Y.date ? E : Y, o = n === E ? Y : E; Object.assign(Y, {date: n.date, topic: n.topic || o.topic, hw: n.hw || o.hw, phone: n.phone || o.phone}); D.students = s.filter(r => r !== E); }
  ['students', 'fees', 'payments', 'lesson_marks'].forEach(t => (D[t] || []).forEach(r => { if ([e, y].includes(r.sid)) { r.sid = y; r.name = a.p_yeni; } })); return {ok: true, sid: y}; }};"""
def db(ek=()):
    D = copy.deepcopy(roller.DOLU); D['slots'] = [S('per-1630', 'Öznur'), S('cum-1730', 'Kerem'), S('cmt-1000', 'Öznur')]; D['programs'][0]['hours'] = dict(roller.SAAT, per=['16:30-17:20', '19:00-20:00'], cum=['17:30-18:20'], cmt=['10:00-10:50'])
    O = lambda sid, ad, **x: dict({'user_id': 'u1', 'sid': sid, 'name': ad, 'date': '2026-12-17', 'topic': 'Fonksiyon', 'hw': '15 soruluk test', 'hw_done': False, 'phone': '0500 000 00 01'}, **x)
    D['students'] = [O('s-oznur', 'Öznur'), O('s-kerem', 'Kerem', phone='')] + [O('s-oznur-sena', 'Öznur sena', **x) for x in ek]
    D['fees'] = [{'user_id': 'u1', 'sid': 's-oznur', 'name': 'Öznur', 'monthly': None, 'per_lesson': 1000, 'pay_mode': 'aylik'}]
    D['payments'] = [{'id': 'p1', 'user_id': 'u1', 'sid': 's-oznur', 'name': 'Öznur', 'amount': 4000, 'month': '2026-12', 'paid_on': '2026-12-19', 'note': '', 'created_at': '2026-12-19T10:00:00Z'}]
    D['lesson_marks'] = [{'user_id': 'u1', 'd': '2026-12-17', 'k': 'per-1630', 'sid': 's-oznur', 'name': 'Öznur', 'status': 'done'}]; return D
def ders(pg, k='per-1630'): pg.evaluate("k => document.querySelector(`#tFeed .post:not(.clone) .slot[data-k=\"${k}\"]`).click()", k); pg.wait_for_selector('#scrim.open'); dur(pg)
def kaydet(pg): pg.evaluate("document.querySelector('#edF').requestSubmit()")
def bitti(pg): pg.wait_for_function("!document.querySelector('.scrim.open')"); dur(pg)
def ac(p, boyut='tel', ek=(), koyu=False): br, pg, h = roller.ac(p, 'kayitli_ogretmen', boyut, koyu=koyu, db=db(ek), ek=SUNUCU, saat='2026-12-24T17:40:00'); pg.click('#tabbar [data-page=prog]'); dur(pg); return br, pg, h
ad = lambda D, t: sorted({(r.get('sid') or '-', r['name']) for r in D[t] if 'znur' in r['name'] or 'Lina' in r['name']})
SIGAR = "() => { const s = document.querySelector('#adScrim .sheet'), r = s.getBoundingClientRect(), P = []; if (r.top < 0 || r.bottom > innerHeight + 1 || r.left < 0 || r.right > innerWidth) P.push('pencere ekrana sığmıyor'); if (s.scrollHeight > s.clientHeight + 1) P.push('pencere kayıyor'); s.querySelectorAll('.btn').forEach(b => { if (b.scrollWidth > b.clientWidth + 1) P.push('yazı kesik ' + b.textContent); if (b.getBoundingClientRect().height < 44) P.push('düğme alçak'); }); const o = document.elementFromPoint(r.left + r.width / 2, r.top + 20); if (!s.contains(o)) P.push('pencere altta kalıyor'); return P; }"
with sync_playwright() as p:
    # 1) aynı öğrenci: haftadaki bütün dersleri, ödemesi, işareti, ücreti, konusu ve telefonu yeni ada geçer; ikinci kayıt açılmaz
    br, pg, h = ac(p); ders(pg); pg.fill('#edN', 'Öznur Sena'); pg.press('#edN', 'Tab'); kaydet(pg); pg.wait_for_selector('#adScrim.open'); dur(pg); esit('sığıyor', pg.evaluate(SIGAR), [])
    t = pg.inner_text('#adScrim'); assert 'Öznur yerine Öznur Sena' in t and 'birleşir' not in t, t; esit('sorulurken bir şey yazılmadı', ad(vt(pg), 'slots'), [('-', 'Öznur')]); pg.screenshot(path=str(OUT / 'ad_soru.png'))
    pg.click('#adEvet'); bitti(pg); D = vt(pg); esit('dersler', ad(D, 'slots'), [('-', 'Öznur Sena')])
    for t in ('students', 'fees', 'payments', 'lesson_marks'): esit(t, ad(D, t), [('s-oznur-sena', 'Öznur Sena')])
    o = next(r for r in D['students'] if r['sid'] == 's-oznur-sena'); esit('konu, ödev, telefon', [o[k] for k in ('topic', 'hw', 'date', 'phone')], ['Fonksiyon', '15 soruluk test', '2026-12-17', '0500 000 00 01'])
    ders(pg); esit('ders penceresi', [pg.input_value('#' + i) for i in ('edN', 'edK', 'edH')], ['Öznur Sena', 'Fonksiyon', '15 soruluk test']); pg.click('#edX2'); dur(pg); pg.click('#tabbar [data-page=pay]'); dur(pg); t = pg.text_content('#payFeed'); assert 'Öznur Sena' in t and '4.000' in t, t[:300]
    esit('ödemelerde tek kayıt', pg.evaluate("[...document.querySelectorAll('#payFeed > .post:not(.clone) .ph > b')].filter(b => b.textContent.includes('Öznur')).length"), 1); hepsi += h; br.close()
    # 2) yeni adla açılmış kayıt varsa birleşeceği söylenir; adla birlikte yazılan ödev de kaydedilir, eski konu durur
    br, pg, h = ac(p, 'mini', [{'date': '2026-12-24', 'topic': '', 'hw': 'Mutlak değer', 'phone': ''}], True); ders(pg); pg.fill('#edN', 'Öznur Sena'); pg.press('#edN', 'Tab'); pg.fill('#edH', 'Yeni test'); kaydet(pg); pg.wait_for_selector('#adScrim.open'); dur(pg); assert 'birleşir' in pg.inner_text('#adA'); esit('küçük telefona sığıyor', [x for x in pg.evaluate(SIGAR) if 'kayıyor' not in x], []); pg.screenshot(path=str(OUT / 'ad_soru_mini.png'))
    pg.click('#adEvet'); bitti(pg); D = vt(pg); esit('birleşti', ad(D, 'students'), [('s-oznur-sena', 'Öznur Sena')]); o = next(r for r in D['students'] if r['sid'] == 's-oznur-sena'); esit('birleşen bilgi', [o[k] for k in ('topic', 'hw', 'date', 'phone')], ['Fonksiyon', 'Yeni test', '2026-12-24', '0500 000 00 01']); hepsi += h; br.close()
    # 3) başka öğrenci: eskisinin kayıtları durur; Vazgeç hiçbir şey değiştirmez; programda dersi olan öğrenci yazılınca sorulmaz
    br, pg, h = ac(p, 'a9'); ders(pg); pg.fill('#edN', 'Lina'); pg.press('#edN', 'Tab'); kaydet(pg); pg.wait_for_selector('#adScrim.open'); pg.click('#adVaz'); dur(pg); assert pg.is_visible('#scrim') and not pg.is_visible('#adScrim'); esit('vazgeçince', ad(vt(pg), 'slots'), [('-', 'Öznur')])
    kaydet(pg); pg.wait_for_selector('#adScrim.open'); pg.keyboard.press('Escape'); dur(pg); assert pg.is_visible('#scrim') and not pg.is_visible('#adScrim')
    kaydet(pg); pg.wait_for_selector('#adScrim.open'); pg.click('#adHayir'); bitti(pg); D = vt(pg); esit('başka öğrenci', ad(D, 'slots'), [('-', 'Lina'), ('-', 'Öznur')]); esit('eskisinin ödemesi', ad(D, 'payments'), [('s-oznur', 'Öznur')]); esit('yeni öğrenciye bilgi geçmedi', ad(D, 'students'), [('s-oznur', 'Öznur')])
    ders(pg); pg.fill('#edN', 'Kerem'); kaydet(pg); bitti(pg); assert not pg.is_visible('#adScrim'); esit('sorulmadan', [r['name'] for r in vt(pg)['slots'] if r['k'] == 'per-1630'], ['Kerem'])
    # 4) sunucu kabul etmezse ya da internet yoksa söylenir, pencere açık kalır, kayıtlar değişmez
    ders(pg, 'cmt-1000'); pg.fill('#edN', 'Öznur Sena'); pg.evaluate("window.__adHata = {ok: false, neden: 'ad'}"); kaydet(pg); pg.wait_for_selector('#adScrim.open'); pg.click('#adEvet'); pg.wait_for_function("document.getElementById('adE').textContent"); assert 'başka bir ad' in pg.inner_text('#adE') and pg.is_enabled('#adEvet')
    for kop, ac_ in (("window.__net.off = 1", "window.__net.off = 0"), ("window.__adKop = 1", "window.__adKop = 0")):   # bağlantı yok; bağlantı var görünürken istek kopuyor
        pg.evaluate("document.getElementById('adE').textContent = ''"); pg.evaluate('() => { ' + kop + ' }'); pg.click('#adEvet'); pg.wait_for_function("document.getElementById('adE').textContent.includes('internet')"); assert pg.is_enabled('#adEvet') and pg.is_visible('#adScrim'); pg.evaluate('() => { ' + ac_ + ' }')
    esit('hata olunca', [r['name'] for r in vt(pg)['slots'] if r['k'] == 'cmt-1000'], ['Öznur'])
    pg.evaluate("window.__adHata = null"); pg.click('#adEvet'); bitti(pg); esit('bağlanınca', [r['name'] for r in vt(pg)['slots'] if r['k'] == 'cmt-1000'], ['Öznur Sena']); hepsi += h; br.close()
print('ad ok errors:', hepsi)
