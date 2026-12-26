"""Peşin / aylık geçişi: peşin ödenen dersler aylığa geçince de altta görünür ve borç sayılmaz; aylıktan kalan borç peşine geçince kaybolmaz; gidip gelmek hesabı bozmaz."""
import copy, re
from playwright.sync_api import sync_playwright
from sahte import ac, sakin, sekme, sunucu, vt
URL = sunucu(); hepsi = []
def esit(ne, a, b): assert a == b, '%s: %r, beklenen %r' % (ne, a, b)
mk = lambda d, k: {'user_id': 'u1', 'd': d, 'k': k, 'sid': 's-ela', 'name': 'Ela', 'status': 'done'}
def D(mode='pesin', isaret=(), **x):
    return dict({'programs': [{'user_id': 'u1', 'hours': {'per': ['16:30-17:20'], 'sal': ['18:00-18:50']}, 'invite_code': 'ornek'}], 'slots': [{'user_id': 'u1', 'k': k, 'name': 'Ela', 'online': False, 'note': ''} for k in ('per-1630', 'sal-1800')],
        'fees': [{'user_id': 'u1', 'sid': 's-ela', 'name': 'Ela', 'per_lesson': 1000, 'monthly': None, 'pay_mode': mode}], 'lesson_marks': [mk(*i) for i in isaret], 'students': [], 'payments': [], 'notes': [], 'lesson_adjust': []}, **x)
def tikla(pg, s): pg.wait_for_selector(s, state='attached'); pg.evaluate('s => document.querySelector(s).click()', s); sakin(pg)
KART = '#payFeed > .post:not(.clone) .ppage[data-sid="s-ela"] '
def oku(pg):
    """Karttan: durum, sayaç, borç, ödeme satırları (düğmeler hariç), üstteki alınan / bekleyen"""
    r = pg.evaluate("""k => { const s = document.querySelector(k.trim()), t = e => e.textContent.replace(/[✎×]/g, '').replace(/\\s+/g, ' ').trim(); return { durum: t(s.querySelector('.chip')), ders: +s.querySelector('.pdone').value, satir: [...s.querySelectorAll('.pr')].map(e => [...e.children].map(t).join(' ')).filter(x => /[Bb]orç/.test(x)), oto: [...s.querySelectorAll('.pyl2.auto')].map(t), ode: [...s.querySelectorAll('.pyl2:not(.auto)')].map(t), ust: [...document.querySelectorAll('#pStats b')].slice(0, 2).map(t), al: !!s.querySelector('[data-padd]') }; }""", KART); return r
def gec(pg, m, cevap=None):
    n = len(pg.sorulan); pg.cevap = cevap is not False; tikla(pg, KART + '[data-pmode="%s"]' % m); sakin(pg); assert (len(pg.sorulan) > n) == (cevap is not None), (m, pg.sorulan[n:])
def yenile(pg): pg.reload(); pg.wait_for_selector('#appV:not([hidden])'); sakin(pg); pg.evaluate("document.getElementById('splash') && document.getElementById('splash').click()"); sekme(pg, 'pay')
def isaretle(pg, gun, k): sekme(pg, 'prog'); pg.evaluate("([g, k]) => { const b = document.querySelector(`#tFeed .post:not(.clone) .slot[data-k=\"${k}\"] .mb.ok`); b.click(); }", [gun, k]); sakin(pg); sekme(pg, 'pay')
def ode(pg, tutar): pg.fill(KART + '.pamt', tutar); tikla(pg, KART + '[data-padd]'); sakin(pg)
fee = lambda pg: vt(pg)['fees'][0]
with sync_playwright() as p:
    # 1) peşinden aylığa: ödemeler altta kalır, borç olmaz, alınan toplam değişmez; elle düşülen ders de aynen görünür
    br, pg, h = ac(p, URL, D(isaret=[('2026-12-17', 'per-1630'), ('2026-12-22', 'sal-1800'), ('2026-11-26', 'per-1630')], lesson_adjust=[{'user_id': 'u1', 'sid': 's-ela', 'month': '2026-12', 'extra': -1}]), '2026-12-24T14:48:00'); sekme(pg, 'pay'); a = oku(pg); print('peşin', a)
    esit('peşinken', [a['oto'], a['ust']], [['₺1.000 · 22 Ara · 18:00 dersi', '₺1.000 · 17 Ara · 16:30 dersi', '1 ders elle düşüldü (−₺1.000)'], ['₺1.000', '₺0']])
    gec(pg, 'aylik'); b = oku(pg); print('aylık', b); esit('ödeme kayıtları duruyor', b['oto'], a['oto']); esit('alınan ve bekleyen aynı', b['ust'], a['ust']); esit('borç yok', [b['durum'], b['ders'], b['satir'], b['al']], ['Ödendi', 0, ['Borç ₺0'], True])
    esit('saklanan dönem', fee(pg)['pesin_ara'], [[None, '2026-12-24 1448', 1000]]); yenile(pg); esit('yeniden açınca', oku(pg), b); tikla(pg, '#mPrev'); esit('geçen ay', oku(pg)['oto'], ['₺1.000 · 26 Kas · 16:30 dersi']); tikla(pg, '#mNext')
    # aylığa geçince yapılan ders borç olur; ücret değişse de eski ödemeler kendi tutarıyla kalır; ödeme alınınca ikisi birden görünür
    isaretle(pg, 3, 'per-1630'); c = oku(pg); esit('yeni ders borç', [c['ders'], c['satir'], c['ust'], c['oto']], [1, ['Borç ₺1.000'], ['₺1.000', '₺1.000'], a['oto']])
    pg.fill(KART + '.pfee', '1200'); pg.keyboard.press('Enter'); sakin(pg); c = oku(pg); esit('ücret değişince', [c['satir'], c['oto'], c['ust'][0]], [['Borç ₺1.200'], a['oto'], '₺1.000']); esit('dönem duruyor', len(fee(pg)['pesin_ara']), 1)
    ode(pg, '1200'); c = oku(pg); esit('ödeme alınınca', [c['ode'], c['oto'], c['ust'], c['durum']], [['₺1.200 · 24 Ara1 ders'], a['oto'], ['₺2.200', '₺0'], 'Ödendi'])
    # yeniden peşine: borç yok, sorulmaz; alınan ödeme de eski peşin ödemeler de görünür, para iki kez sayılmaz
    gec(pg, 'pesin'); c = oku(pg); print('yeniden peşin', c); esit('hepsi görünüyor', [c['ode'], c['oto'], c['ust']], [['₺1.200 · 24 Ara · 1 ders'], a['oto'], ['₺2.200', '₺0']]); gec(pg, 'aylik'); esit('boş dönem saklanmaz', len(fee(pg)['pesin_ara']), 1); c = oku(pg); esit('yine aynı', [c['ust'], c['durum']], [['₺2.200', '₺0'], 'Ödendi']); hepsi += h; br.close()
    # 2) aylıktan peşine, ödenmemiş ders var: “Vazgeç” borcu korur, peşin dersler ona karışmaz, borcun ödemesi alınır; yanlışlıkla gidip gelince hiçbir şey değişmez
    ay = [('2026-12-17', 'per-1630'), ('2026-12-22', 'sal-1800')]
    br, pg, h = ac(p, URL, D('aylik', ay), '2026-12-24T14:48:00'); sekme(pg, 'pay'); a = oku(pg); esit('aylıkken', [a['ders'], a['satir'], a['ust'], a['oto']], [2, ['Borç ₺2.000'], ['₺0', '₺2.000'], []])
    gec(pg, 'pesin', False); b = oku(pg); print('borçlu peşin', b); esit('soru', [x in pg.sorulan[-1] for x in ('Ela', '2 ders', '₺2.000')], [True] * 3); esit('borç duruyor', [b['satir'], b['ust'], b['oto'], b['al']], [['Aylıktan kalan borç ₺2.000'], ['₺0', '₺2.000'], [], True]); yenile(pg); esit('yeniden açınca borç', oku(pg), b)
    gec(pg, 'aylik'); esit('gidip gelince aynı', oku(pg), a); gec(pg, 'pesin', False)
    isaretle(pg, 3, 'per-1630'); c = oku(pg); esit('peşin ders ayrı', [c['oto'], c['satir'], c['ust']], [['₺1.000 · 24 Ara · 16:30 dersi'], ['Aylıktan kalan borç ₺2.000'], ['₺1.000', '₺2.000']])
    ode(pg, '1000'); c = oku(pg); esit('borcun yarısı', [c['ode'], c['oto'], c['satir'], c['ust']], [['₺1.000 · 24 Ara · 1 ders'], ['₺1.000 · 24 Ara · 16:30 dersi'], ['Aylıktan kalan borç ₺1.000'], ['₺2.000', '₺1.000']])
    ode(pg, '1000'); c = oku(pg); esit('borç bitti', [c['satir'], c['al'], c['ust'], len(c['oto']), c['durum']], [[], False, ['₺3.000', '₺0'], 1, 'Peşin ödendi']); gec(pg, 'aylik'); c = oku(pg); esit('sonra aylık', [c['ders'], c['ust'], len(c['oto']), len(c['ode'])], [0, ['₺3.000', '₺0'], 1, 2]); hepsi += h; br.close()
    # 3) “Tamam”: o dersler ödenmiş sayılır ve öyle kalır; önceki ödemeden kalanı olan öğrencide borç gerçek ödeme olarak yazılır
    br, pg, h = ac(p, URL, D('aylik', ay), '2026-12-24T14:48:00'); sekme(pg, 'pay'); gec(pg, 'pesin', True); c = oku(pg); esit('ödenmiş sayıldı', [len(c['oto']), c['satir'], c['ust']], [2, [], ['₺2.000', '₺0']]); gec(pg, 'aylik'); c = oku(pg); esit('aylıkta da ödenmiş', [len(c['oto']), c['satir'], c['ust']], [2, ['Borç ₺0'], ['₺2.000', '₺0']]); esit('ödeme kaydı açılmadı', vt(pg)['payments'], []); hepsi += h; br.close()
    eski = [{'id': 'p1', 'user_id': 'u1', 'sid': 's-ela', 'name': 'Ela', 'amount': 3000, 'month': '2026-12', 'paid_on': '2026-12-18', 'note': '3 ders', 'lessons': 3, 'left': 1, 'rest': 0, 'owed': 4000, 'upto': '2026-12-18 1000', 'created_at': '2026-12-18T07:00:00Z'}]
    br, pg, h = ac(p, URL, D('aylik', [('2026-12-22', 'sal-1800')], payments=eski), '2026-12-24T14:48:00'); sekme(pg, 'pay'); esit('kalanlı borç', [oku(pg)['ders'], oku(pg)['satir']], [2, ['Borç ₺2.000']]); gec(pg, 'pesin', True); c = oku(pg); esit('kalan da ödendi', [c['ode'], c['oto'], c['satir'], c['ust']], [['₺2.000 · 24 Ara · 2 ders', '₺3.000 · 18 Ara · 3 ders'], [], [], ['₺5.000', '₺0']]); hepsi += h; br.close()
    # 4) aylıkken elle eklenen ders peşine geçince ödenmiş görünmez, kaybolmaz
    br, pg, h = ac(p, URL, D('aylik', ay[:1], lesson_adjust=[{'user_id': 'u1', 'sid': 's-ela', 'month': '2026-12', 'extra': 2}]), '2026-12-24T14:48:00'); sekme(pg, 'pay'); a = oku(pg); esit('elle eklenmiş', a['satir'], ['Borç ₺3.000']); gec(pg, 'pesin', False); c = oku(pg); esit('borçta duruyor', [c['satir'], c['oto'], c['ust']], [['Aylıktan kalan borç ₺3.000'], [], ['₺0', '₺3.000']]); gec(pg, 'aylik'); esit('geri dönünce', oku(pg)['satir'], ['Borç ₺3.000']); hepsi += h; br.close()
print('pesin ok errors:', hepsi)
