"""Örnek hesaplar: misafir öğretmen (boş / dolu), kayıtlı öğretmen, misafir öğrenci ve veli, öğretmene bağlı öğrenci, öğrenci bağlantısı, hesapsız ziyaretçi.
Telefon ve tablet öykünmesiyle açılır; sunucu sahtedir (sahte.py). Adlar uydurmadır."""
import datetime, json, os, re
from bekle import OLAY, ZAMAN, dur, olsun
from sahte import FAKE, KOK, sunucu
G7 = ['pzt', 'sal', 'car', 'per', 'cum', 'cmt', 'paz']
SAAT = {g: ['16:30-17:20', '17:30-18:20', '19:00-20:00'] for g in G7[:5]}; SAAT.update(cmt=['10:00-10:50', '11:00-11:50', '13:30-14:20', '15:30-16:20'], paz=[])
AD = ['Ela', 'Kerem', 'Lina Nur', 'Özlem', 'Elif İnci', 'Muhammed Yusuf']
S = lambda k, n, **x: dict({'user_id': 'u1', 'k': k, 'name': n, 'online': False, 'note': ''}, **x)
sid = lambda n: 's-' + n.lower().replace('i̇', 'i').replace(' ', '-')
def ogr(n, **x): return dict({'user_id': 'u1', 'sid': sid(n), 'name': n, 'date': '2026-12-17', 'topic': 'Ondalık sayılar', 'hw': 'Test 3, 1-12. sorular', 'hw_done': False, 'phone': ''}, **x)
def prog(**x): return dict({'user_id': 'u1', 'hours': SAAT, 'invite_code': 'ornek-ogretmen-ab12', 'greet_name': None, 'avatar': None, 'brand1': None, 'brand2': None}, **x)
def dosya(i, ad, sinif=None, konu='', **x): return dict({'id': i, 'body': '', 'created_at': '2026-12-1%dT10:00:00Z' % (int(re.sub(r'\D', '', i) or 1) % 9), 'file_path': 'u1/%s.pdf' % i, 'file_name': ad, 'file_size': 1900000, 'grade': sinif, 'topic': konu, 'link_url': None, 'thumb': None, 'share': 'all', 'student': None, 'student_sid': '', 'user_id': 'u1'}, **x)
DOSYA = [dosya('n1', '6. Sınıf 1. Dönem 2. Yazılıya Hazırlık Föyü.pdf', None, 'Yazılıya Hazırlık'), dosya('n2', 'Üslü İfadeler.pdf', 8, 'Üslü İfadeler'), dosya('n3', 'TYT Problemler.pdf', 13, 'Problemler')]
DOLU = {'programs': [prog(greet_name='Ayşe', brand1='Ayşe', brand2='Matematik')], 'notes': DOSYA, 'students': [ogr(a) for a in AD],
        'slots': [S('%s-%s' % (g, s), AD[(i * 2 + j) % 6], online=(i + j) % 3 == 0, note='8. sınıf' if j else '') for i, g in enumerate(G7[:5]) for j, s in enumerate(['1630', '1730'])] + [S('cmt-1000', 'Kerem'), S('cmt-1330', 'Ela')],
        'fees': [{'user_id': 'u1', 'sid': sid(a), 'name': a, 'per_lesson': 1000, 'monthly': 0, 'pay_mode': 'pesin' if i == 2 else 'aylik'} for i, a in enumerate(AD[:4])],
        'lesson_marks': [{'user_id': 'u1', 'd': '2026-12-%02d' % d, 'k': 'per-1630', 'sid': 's-ela', 'name': 'Ela', 'status': 'done'} for d in (3, 10, 17)],
        'payments': [{'id': 'p1', 'user_id': 'u1', 'sid': 's-ela', 'name': 'Ela', 'amount': 2000, 'month': '2026-12', 'paid_on': '2026-12-10', 'note': '', 'lessons': 2, 'upto': '2026-12-10 2359', 'owed': 2000, 'created_at': '2026-12-10T17:00:00Z', 'left': 0, 'rest': 0}]}
def ogrenciEkrani(bagli):
    t = lambda i, b1, b2, **x: dict({'teacher_id': 't%d' % i, 'name': 'Ela', 'brand1': b1, 'brand2': b2, 'avatar': None, 'hours': SAAT, 'lessons': [], 'last': None, 'files': [], 'history': []}, **x)
    T = [t(1, 'KRC', 'Matematik', lessons=[{'k': 'per-1630', 'online': False}, {'k': 'cmt-1000', 'online': True}], last={'date': '2026-12-17', 'topic': 'Üslü sayılar', 'hw': 'Hız yayınları Test 3, 1-12. sorular', 'hw_done': False}, history=[{'d': '2026-12-17', 'topic': 'Üslü sayılar', 'hw': 'Test 3'}, {'d': '2026-12-10', 'topic': 'Ondalık gösterim', 'hw': ''}], files=DOSYA[:2]), t(2, 'Ahmet', 'Fizik', lessons=[{'k': 'cum-1900', 'online': False}], files=DOSYA[2:])][:bagli]
    return dict(T[0], name='Ela', teachers=T)
_mis = lambda tur: {'id': 'u1', 'email': '', 'is_anonymous': True, 'user_metadata': {'role': 'teacher', 'kind': tur}}
_ogr = {'id': 'u9', 'email': 'ela@example.com', 'is_anonymous': False, 'user_metadata': {'role': 'student'}}; _prf = {'profiles': [{'user_id': 'u9', 'role': 'student'}]}
KES = [{'name': 'Ayşe Yılmaz', 'kod': 'ab12cd34', 'brand1': 'Ayşe', 'brand2': 'Matematik', 'avatar': None, 'dogru': False, 'grades': ['5', '6', '7', '8'], 'about': 'Ortaokul matematik, LGS hazırlık', 'online': True, 'yuz': True, 'sehir': 'Trabzon', 'instagram': 'ornek.hoca'}, {'name': 'Mehmet Demir', 'kod': 'zz12cd34', 'brand1': None, 'brand2': None, 'avatar': None, 'dogru': True, 'grades': ['11', '12'], 'about': '', 'online': True, 'yuz': False, 'sehir': '', 'instagram': None}]
RPC = {'kesfet_liste': KES, 'kesfet_basvurular': [], 'public_library': [dict(DOSYA[0], teacher='KRC Matematik')], 'talep_gonder': {'ok': True}, 'talep_durum': [], 'talep_kodum': 'ab12cd34', 'student_hw': True, 'token_hw': True, 'student_token': 'aaaa1111bbbb2222', 'sikayet_liste': [], 'sikayet_gonder': {'ok': True},
       'talep_bilgi': {'brand1': 'KRC', 'brand2': 'Matematik', 'avatar': None, 'greet': 'Ali', 'instagram': 'ornek.hoca', 'ad': 'Ali', 'dogru': True, 'online': True, 'yuz': True, 'sehir': ''}}
ROL = {
    'yeni_ogretmen': dict(kul=_mis('teacher'), db={}, rol='teacher'), 'misafir_ogretmen': dict(kul=_mis('teacher'), db=DOLU, rol='teacher'),
    'kayitli_ogretmen': dict(kul={'id': 'u1', 'email': 'ornek@example.com', 'is_anonymous': False, 'user_metadata': {'role': 'teacher', 'full_name': 'Ayşe Yılmaz'}}, db=DOLU, rol='teacher'),
    'misafir_ogrenci': dict(kul=_mis('student'), db={'programs': [prog()], 'slots': [S('per-1630', 'Matematik'), S('cum-1730', 'Sosyal Bilgiler')], 'students': [ogr('Matematik')]}, rol='teacher'), 'yeni_ogrenci': dict(kul=_mis('student'), db={}, rol='teacher'),
    'misafir_veli': dict(kul=_mis('parent'), db={'programs': [prog()], 'slots': [S('per-1630', 'Matematik')]}, rol='teacher'),
    'bagli_ogrenci': dict(kul=_ogr, db=_prf, rol='student', rpc={'student_view': ogrenciEkrani(2)}), 'bagsiz_ogrenci': dict(kul=_ogr, db=_prf, rol='student'),
    'ogrenci_linki': dict(kul=None, db={}, yol='?o=aaaa1111bbbb2222', rpc={'token_view': ogrenciEkrani(1)}), 'ziyaretci': dict(kul=None, db={}), 'oyunlar': dict(kul=None, db={}, yol='?oyunlar'), 'kitaplik': dict(kul=None, db={}, yol='?kitaplik'),
}
# eski iPhone (iOS 15: iPhone 6s, 7, SE) taklidi. Bu telefonlarda olmayan özellikler CSS'ten çıkarılır, iPhone'un kendi düğme / kutu varsayılanları eklenir
# (WebKit safari-613-branch, html.css, IOS_FAMILY). Sayfa yeni Chrome'da düzgün görünürken orada bozulabildiği için ayrıca denenir
IOS = '''<style>:where(button,input[type=button],input[type=submit]){padding:0 1em;margin:2px;border:1px solid #1c1c1e;font:11px system-ui;background-color:#39393d;color:#0a84ff}
:where(input:not([type=checkbox],[type=radio],[type=range],[type=file],[type=hidden]),textarea,select){border-radius:5px;border:1px solid #8d8d93;margin:2px;font:11px system-ui;padding:.2em .5em .3em}</style>
<script>delete HTMLElement.prototype.inert; addEventListener('scrollend', e => e.stopImmediatePropagation(), true); { const s = CSS.supports.bind(CSS); CSS.supports = (...a) => /cq[wihb]|content-visibility|color-mix/.test(a.join(':')) ? false : s(...a); }</script>'''
def eskit(css):
    for bas in ('@supports (width:1cqi)', '@supports (color:color-mix(in srgb,red,blue))'):
        while bas in css:
            i = j = css.index(bas); d = 0
            while True:
                j += 1; d += (css[j] == '{') - (css[j] == '}')
                if css[j] == '}' and d == 0: break
            css = css[:i] + css[j + 1:]
    css = css.replace('@supports (-webkit-touch-callout:none)', '@supports (color:red)').replace('@supports not (overflow:clip)', '@supports (color:red)')
    return re.sub(r'(content-visibility|container-type|overscroll-behavior(-[xy])?|text-wrap|accent-color):[^;}]+;?|overflow(-[xy])?:clip;?', '', css)
BOYUT = {'ip7plus': (414, 716), 'ip7': (375, 647), 'ipse': (320, 548), 'ip7safari': (375, 553), 'ip13safari': (390, 664), 'tel': (390, 844), 'kucuk': (360, 640), 'mini': (320, 568), 'buyuk': (430, 932), 'yatay': (844, 390), 'tab': (800, 1280), 'tabyatay': (1280, 800), 'ipad': (768, 1024), 'ipadyatay': (1024, 768), 'a9': (1340, 800)}
_url = None
def ac(p, rol, boyut='tel', koyu=False, saat='2026-12-24T15:40:00', db=None, ek='', eski=False, yol=None):
    """Rolün ekranını telefon / tablet gibi (dokunmatik, mobil görünüm) açar: tarayıcı, sayfa, hata listesi"""
    global _url; _url = _url or sunucu(); K = ROL[rol]; w, h = BOYUT.get(boyut, boyut)
    br = p.chromium.launch(**({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
    pg = br.new_context(viewport={'width': w, 'height': h}, is_mobile=True, has_touch=True, color_scheme='dark' if koyu else 'light', timezone_id='Europe/Istanbul', locale='tr-TR', service_workers='block').new_page()
    hata = []; pg.on('pageerror', lambda e: hata.append('HATA ' + str(e)[:300])); pg.on('console', lambda m: m.type == 'error' and not re.search('ERR_FAILED|Failed to load resource', m.text) and hata.append('KONSOL ' + m.text[:300])); pg.on('dialog', lambda d: d.accept())
    pg.route('**/*', lambda r: r.fulfill(status=200, content_type='application/javascript', body='') if '/lib/supabase.js' in r.request.url else r.continue_() if r.request.url.startswith((_url, 'data:', 'blob:')) else r.abort())
    if eski:   # dosyalar diskten okunup değiştirilerek verilir
        pg.route(re.compile('^' + re.escape(_url) + r'[^?]*\.css(\?|$)'), lambda r: r.fulfill(status=200, content_type='text/css; charset=utf-8', body=eskit((KOK / r.request.url[len(_url):].split('?')[0]).read_text(encoding='utf-8'))))
        pg.route(re.compile('^' + re.escape(_url) + r'(\?.*)?$'), lambda r: r.fulfill(status=200, content_type='text/html; charset=utf-8', body=(KOK / 'index.html').read_text(encoding='utf-8').replace('<head>', '<head>' + IOS, 1)))
    pg.context.add_init_script(OLAY); pg.clock.install(time=datetime.datetime.fromisoformat(saat + '+03:00')); pg.clock.resume(); u = K['kul']
    pg.add_init_script("window.__KUL=%s;window.__RPC=%s;try{localStorage.getItem('krcTur')||localStorage.setItem('krcTur',JSON.stringify({d:1,k:1}));%sif(!localStorage.getItem('FAKEDB'))localStorage.setItem('FAKEDB',%s)}catch(e){}" % (json.dumps(u), json.dumps(dict(RPC, **K.get('rpc', {}))),
        "localStorage.setItem('sb-krvfryxhuaiweuqzskry-auth-token',JSON.stringify({user:{id:'%s'}}));localStorage.setItem('krcRole',JSON.stringify({uid:'%s',role:'%s'}));" % (u['id'], u['id'], K['rol']) if u else '', json.dumps(json.dumps(K['db'] if db is None else db))))
    pg.add_init_script(ZAMAN); pg.add_init_script(FAKE); ek and pg.add_init_script(ek)
    pg.goto(_url + (K.get('yol', '') if yol is None else yol)); olsun(pg, "() => ['appV', 'stuV', 'authV', 'pubV', 'oynV'].some(i => !document.getElementById(i).hidden) && !window.__isle", 'uygulamanın açılması')
    pg.evaluate("(() => { const s = document.getElementById('splash'); if (s) s.click(); })()"); olsun(pg, "() => !document.getElementById('splash') && !window.__isle", 'açılış ekranının kapanması'); dur(pg)
    return br, pg, hata
