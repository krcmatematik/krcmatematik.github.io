import os, pathlib as _pl
LAUNCH = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
_OUTD = _pl.Path(__file__).resolve().parent / 'out'; _OUTD.mkdir(exist_ok=True); os.chdir(_OUTD)

import re
def serve_assets(page):
    root = _pl.Path(__file__).resolve().parent.parent
    for name, ct in (('app.js', 'application/javascript'), ('math.js', 'application/javascript'), ('app.css', 'text/css')):
        page.route('http://local.test/' + name + '*', lambda r, *_a, n=name, c=ct: r.fulfill(status=200, content_type=c, body=(root / n).read_text()))
    page.route(re.compile(r'^http://local\.test/lib/(?!supabase)'), lambda r: r.fulfill(status=200, content_type='font/woff2' if '.woff2' in r.request.url else 'application/javascript', body=(root / r.request.url.split('?')[0].split('local.test/')[1]).read_bytes()))
    page.route('http://local.test/oyun/*', lambda r: (lambda p: r.fulfill(status=200, content_type={'.css': 'text/css', '.webp': 'image/webp', '.mp3': 'audio/mpeg'}.get(p.suffix, 'application/javascript'), body=p.read_bytes()) if p.exists() else r.fulfill(status=404, body=''))(root / 'oyun' / r.request.url.split('?')[0].rsplit('/', 1)[-1]))

import os
import json, sys, pathlib
import bekle
from playwright.sync_api import sync_playwright

SITE = pathlib.Path(sys.argv[1])
MODE = sys.argv[2] if len(sys.argv) > 2 else 'teacher'
OUT = pathlib.Path(sys.argv[3] if len(sys.argv) > 3 else str(pathlib.Path(__file__).resolve().parent / 'out'))

NOTES = [
  {"id": "a1", "body": "Üslü ifadeler konu özeti", "student": "", "created_at": "2026-12-01T10:00:00Z", "file_path": "u1/a.pdf", "file_name": "Üslü İfadeler Özet.pdf", "file_size": 3400000, "share": "all", "student_sid": "", "grade": 8, "topic": "Üslü İfadeler", "link_url": None},
  {"id": "a2", "body": "Kareköklü ifadeler video", "student": "", "created_at": "2026-12-02T10:00:00Z", "file_path": None, "file_name": None, "file_size": None, "share": "all", "student_sid": "", "grade": 8, "topic": "Kareköklü İfadeler", "link_url": "https://drive.google.com/file/d/xyz/view"},
  {"id": "a3", "body": "", "student": "", "created_at": "2026-12-03T10:00:00Z", "file_path": "u1/b.pdf", "file_name": "TYT Problemler 1.pdf", "file_size": 12000000, "share": "all", "student_sid": "", "grade": 12, "topic": "Problemler", "link_url": None},
  {"id": "a4", "body": "Kendime not", "student": "Ela", "created_at": "2026-12-04T10:00:00Z", "file_path": None, "file_name": None, "file_size": None, "share": "none", "student_sid": "ela", "grade": None, "topic": "", "link_url": None},
  {"id": "a5", "body": "", "student": "", "created_at": "2026-12-05T10:00:00Z", "file_path": "u1/c.pdf", "file_name": "5. sınıf kesirler.pdf", "file_size": 800000, "share": "all", "student_sid": "", "grade": 5, "topic": "", "link_url": None},
]

FAKE = """
(function(){
  const MODE = %s, NOTES = %s;
  const user = {id: window.SAHIP || 'u1', email: window.ANON ? '' : 'test@example.com', is_anonymous: !!window.ANON, user_metadata: window.ANON ? {kind: window.ANON} : (window.META || {})};
  const res = (data) => Promise.resolve({data, error:null});
  function q(table){
    const b = {
      _t: table,
      select(){return b}, eq(){return b}, order(){return b}, in(){return b}, limit(){return b}, neq(){return b}, gte(){return b}, in(){return b}, is(){return b},
      insert(row){ (window.__ins = window.__ins || []).push([table, row]); b._ins = row; return b }, update(row){ b._ins = row; return b }, upsert(row){ (window.__ups = window.__ups || []).push([table, row]); /* alınmış paylaşım kodları */ if (table==='programs' && row && row.invite_code && /^krc-matematik/.test(row.invite_code)) { b._err = {message:'duplicate key value violates unique constraint "programs_invite_code_key"', code:'23505'}; window.__codeTries = (window.__codeTries||0)+1; return b; } /* veritabanındaki kural: lesson_adjust.month ya ay (2026-12) ya da dönem (p:...) */ if (table==='lesson_adjust' && row && !(/^\d{4}-\d{2}$/.test(row.month) || /^p:(0|[0-9a-f-]{36})$/.test(row.month))) b._err = {message:'violates check constraint lesson_adjust_month_check'}; return b }, delete(){return b},
      single(){ return res(b._ins ? Object.assign({id:'new'+Date.now(), created_at:new Date().toISOString()}, b._ins) : null) },
      maybeSingle(){ if (window.VERI && VERI[table]) return res(JSON.parse(JSON.stringify(VERI[table][0]))); if (table==='profiles') return res((MODE==='student'||window.OGRENCI) ? {role:'student'} : null); return res(null) },
      then(ok, bad){ const D=['pzt','sal','car','per','cum','cmt','paz'][(new Date().getDay()+6)%%7]; /*SLOTS_FAKE*/ if (window.VERI && VERI[table]) return res(JSON.parse(JSON.stringify(VERI[table]))).then(ok, bad); if (b._err) return Promise.resolve({data:null, error:b._err}).then(ok, bad); if (window.EMPTY && table!=='programs') return res([]).then(ok, bad); const d = table==='lesson_requests' ? (window.TALEP || []) : table==='notes' ? (window.FUZZ ? [{id:'f1',body:null,student:null,created_at:null,file_path:null,file_name:null,file_size:null,share:'all',grade:99,topic:null,link_url:'javascript:alert(1)'},{id:'f2',body:'<script>window.__x=2</script>',created_at:'bozuk',file_path:'a/b.pdf',file_name:'<b>x</b>.pdf',file_size:'abc',share:null,grade:'7',topic:' / / ',link_url:null,thumb:'javascript:alert(1)'}] : NOTES) : table==='students' && window.FULL ? ['Lina','Rüzgar','Özlem','Enes','Ada'].map(n=>({sid:'s-'+n.toLowerCase().replace('ü','u').replace('ö','o'),name:n,date:'2026-12-05',topic:'Ondalık sayılarda işlemler ve problemler',hw:'66 max fasikül 3 test 2',phone:window.TELF ? '0500 000 00 00' : ''})) : table==='slots' ? (window.FUZZ ? [{k:D+'-1700',name:'<img src=x onerror=window.__x=1>',online:true,note:'q <b>bold</b>'},{k:D+'-1750',name:'Çok Uzun Bir İsim Soyisim Deneme Öğrencisi Abcdefghijklmn',online:false,note:null},{k:D+'-1840',name:'😀 Ali',online:null,note:''}] : window.FULL ? ['1700','1750','1840','1930','2020'].map((t,i)=>({k:D+'-'+t,name:['Lina','Rüzgar','Özlem','Enes','Ada'][i],online:false,note:(5+i)+'.sınıf'})) : [{k:D+'-1700',name:'Ela',online:false,note:''},{k:D+'-1750',name:'Kerem',online:true,note:''}]) : table==='fees' ? [{sid:'s-ela',name:'Ela',monthly:null,per_lesson:500}] : (table==='programs' ? null : []); return res(d).then(ok, bad) }
    };
    return b;
  }
  window.supabase = { createClient(){ return {
    auth: {
      onAuthStateChange(cb){ window.__authcb=cb; setTimeout(()=>cb('INITIAL_SESSION',window.NOUSER?null:{user}),10); return {data:{subscription:{unsubscribe(){}}}} },
      getSession(){ return res({session:{user}}) }, signOut(){ return res(null) }, updateUser(a){ (window.__hg = window.__hg || []).push(a.data); return res({user}) },
      resetPasswordForEmail(){ return res({}) }, signInWithPassword(){ return res({user}) }, signUp(o){ window.__kayit=o; return res({user}) }, signInAnonymously(o){ window.__anon=o; return res({user}) }, refreshSession(){ return res({session:null}) }
    },
    from: q,
    rpc(name, arg){ if (/^sikayet_|^hesabimi/.test(name)) { (window.__sik = window.__sik || []).push([name, arg]); if (name === 'sikayet_karar') (window.SIKL || []).forEach(x => { if (x.id === arg.p_id) x.status = arg.p_durum; }); return res(name === 'sikayet_liste' ? JSON.parse(JSON.stringify(window.SIKL || [])) : name === 'sikayet_karar' ? true : {ok:true}); } if (/^kesfet_/.test(name)) { (window.__kes = window.__kes || []).push([name, arg]); return res(name==='kesfet_liste' ? (window.KESL || []) : name==='kesfet_basvurular' ? (window.KESB || []) : name==='kesfet_benim' ? (window.KESM || null) : name==='kesfet_basvur' ? {ok:true, status: window.KESB ? 'onayli' : 'bekliyor'} : true); } if (/^talep_/.test(name)) { (window.__tal = window.__tal || []).push([name, arg]); return res(name==='talep_bilgi' ? (arg.p_hedef.kod==='yokkod12' ? null : {brand1:'KRC',brand2:'Matematik',avatar:null,greet:'Ali',instagram:(window.KESL||[]).filter(k=>k.kod===arg.p_hedef.kod).map(k=>k.dogru?null:'ornek.hoca')[0]||null,ad:(window.KESL||[]).filter(k=>k.kod===arg.p_hedef.kod).map(k=>k.name)[0]||null,dogru:!!(window.KESL||[]).filter(k=>k.kod===arg.p_hedef.kod).map(k=>k.dogru)[0],online:true,yuz:true,sehir:window.SEHIR||''}) : name==='talep_gonder' ? {ok:!window.COK, neden:window.COK?'cok':undefined} : name==='talep_durum' ? (window.__tal.some(x=>x[0]==='talep_gonder') ? [{student:'x',at:'2026-12-24',goruldu:false}] : []) : 'ab12cd34'); } if (name==='acik_kitaplik') return res(window.PUBN ? [{id:'pz1',body:'',created_at:'2026-12-17T10:00:00Z',file_path:'krc/y6.pdf',file_name:'6. Sinif 2. Yazili Fasikulu.pdf',file_size:900000,grade:null,topic:'Yazılıya Hazırlık',link_url:null,thumb:null,teacher:'KRC Matematik'}].concat(NOTES.filter(n=>n.share==='all').slice(0,1)) : []); if (name==='baglanti_ekrani') return res(window.TOKV || null); if (name==='ogrenci_ekrani') { const D=['pzt','sal','car','per','cum','cmt','paz'][(new Date().getDay()+6)%%7]; const t1={teacher_id:'t1',name:'Ela',brand1:'KRC',brand2:'Matematik',hours:{[D]:['17:00-17:40','17:50-18:30'],cmt:['10:00-10:40']},lessons:[{k:D+'-1700',online:false},{k:'cmt-1000',online:true}],last:{date:'2026-12-05',topic:'Üslü sayılar',hw:'Test 3'},files:NOTES.filter(n=>n.share==='all').slice(0,2)}; const t2={teacher_id:'t2',name:'Ela',brand1:'Ahmet',brand2:'Fizik',hours:{[D]:['19:00-20:00']},lessons:[{k:D+'-1900',online:false}],last:null,files:NOTES.filter(n=>n.share==='all').slice(2)}; return res(Object.assign({name:'Ela',teachers:[t1,t2]},t1)); } return res(null) },
    storage: { from(){ return { createSignedUrl(){ return res({signedUrl:'about:blank'}) }, upload(p, f, o){ (window.__yuk = window.__yuk || []).push([p, f && f.name, f && f.size, (o || {}).contentType]); return res({}) }, remove(p){ (window.__rm = window.__rm || []).push(p); return res([]) }, list(){ return res(window.__rm ? [] : [{name:'a.pdf'}]) } } } }
  } } };
})();
""" % (json.dumps(MODE), json.dumps(NOTES))

dur = lambda: bekle.dur(pg); olana = lambda js, ne, arg=None, sure=8000: bekle.olsun(pg, js, ne, arg, sure)
def esit(ne, var, bek): assert var == bek, '%s\n  beklenen: %s\n  gelen:    %s' % (ne, json.dumps(bek, ensure_ascii=False)[:900], json.dumps(var, ensure_ascii=False)[:900])
SEKME = {'home': 'tabHome', 'prog': 'tabProg', 'kos': 'tabKos', 'oyun': 'tabOyun', 'notes': 'tabNotes', 'pay': 'tabPay'}; BASLIK = {'prog': 'Ders Programım', 'kos': 'Koş', 'oyun': 'Oyunlarım', 'notes': 'Kitaplık', 'pay': 'Ödemeler'}
GUN = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar']
def sekmede(ad, ne=''):
    """O an yalnızca bu sekmenin sayfası açık, başlığı ve alt çubuktaki işareti doğru"""
    olana("([id, ad]) => !document.getElementById(id).hidden && document.querySelector('#tabbar [aria-current=page]')?.dataset.page === ad", '%s “%s” sekmesinin açılması' % (ne, ad), [SEKME[ad], 'home' if ad == 'kos' else ad])   # Koş, Ana Sayfa'nın içinden açılır
    esit(ne + ' açık sayfalar', pg.evaluate("ids => ids.filter(i => document.getElementById(i).offsetParent)", list(SEKME.values())), [SEKME[ad]])
    esit(ne + ' alt çubukta işaretli', pg.eval_on_selector_all('#tabbar [aria-current]', 'e => e.map(x => x.dataset.page)'), ['home' if ad == 'kos' else ad])
    if ad in BASLIK: esit(ne + ' başlık', pg.inner_text('#%s .phead h1' % SEKME[ad]).strip(), BASLIK[ad])
# kutunun tam üstüne oturmuş gönderinin sırası (kopyalar hariç); arada kalmışsa -1
DURAN = "id => { const f = document.getElementById(id), t = f.getBoundingClientRect().top, g = [...f.children].filter(x => !x.classList.contains('clone')); return g.findIndex(x => Math.abs(x.getBoundingClientRect().top - t) <= 1.5); }"
def klasor(k): pg.wait_for_selector('#nFeed .kl'); pg.click('#nFeed .kl[data-kl="%s"]' % k); pg.wait_for_selector('#nFeed .lpage[data-ac="%s"]' % k); dur()   # Kitaplık'ta bir klasörü açar
def durdu(id, i, ne): olana("([id, i]) => (%s)(id) === i" % DURAN, '%s: %d. sayfada durması' % (ne, i + 1), [id, i])
cubuk = lambda id: pg.evaluate("id => document.getElementById(id).previousElementSibling.querySelectorAll('i.on').length", id)
# yedek testinin kayıtları: her tablodan, bütün alanları dolu birkaç satır (adlar uydurma)
VERI = {
  'programs': [{'hours': {'pzt': ['17:00-17:40', '18:00-18:40'], 'sal': [], 'car': ['19:00-19:40'], 'per': [], 'cum': ['17:00-17:40', '17:50-18:30'], 'cmt': ['10:00-10:40'], 'paz': []}, 'avatar': None, 'brand1': 'Örnek', 'brand2': 'Matematik', 'invite_code': 'ornek-ogretmen-ab12', 'greet_name': 'Ayşe'}],
  'slots': [{'k': 'pzt-1700', 'name': 'Ela', 'online': False, 'note': '8. sınıf'}, {'k': 'cum-1700', 'name': 'Kerem', 'online': True, 'note': ''}, {'k': 'cmt-1000', 'name': 'Lina Nur', 'online': False, 'note': 'LGS'}],
  'students': [{'sid': 's-ela', 'name': 'Ela', 'date': '2026-12-14', 'topic': 'Üslü sayılar', 'hw': 'Test 3, 1-12. sorular', 'hw_done': True, 'phone': '0500 000 00 01'}, {'sid': 's-kerem', 'name': 'Kerem', 'date': '2026-12-18', 'topic': 'Kareköklü sayılar', 'hw': '', 'hw_done': False, 'phone': ''}],
  'fees': [{'sid': 's-ela', 'name': 'Ela', 'monthly': None, 'per_lesson': 1000, 'pay_mode': 'aylik'}, {'sid': 's-kerem', 'name': 'Kerem', 'monthly': 5000, 'per_lesson': 1250, 'pay_mode': 'pesin', 'pesin_bas': '2026-12-20 1000', 'pesin_ara': [[None, '2026-12-01 1200', 1100]]}],
  'payments': [{'id': 'p%d' % i, 'sid': sd, 'name': ad, 'amount': m, 'month': g[:7], 'paid_on': g, 'note': n, 'lessons': d, 'upto': g + ' 2359', 'owed': b, 'created_at': g + 'T17:00:00Z', 'left': 0, 'rest': k} for i, (sd, ad, m, g, n, d, b, k) in enumerate([('s-ela', 'Ela', 4000, '2026-12-18', 'elden', 4, 5000, 1000), ('s-kerem', 'Kerem', 1250, '2026-12-11', '', 1, 1250, 0), ('s-ela', 'Ela', 3500, '2026-11-20', 'havale', 4, 3500, 0)])],
  'lesson_marks': [{'d': '2026-12-14', 'k': 'pzt-1700', 'sid': 's-ela', 'name': 'Ela', 'status': 'done'}, {'d': '2026-12-07', 'k': 'pzt-1700', 'sid': 's-ela', 'name': 'Ela', 'status': 'cancel'}, {'d': '2026-12-11', 'k': 'cum-1700', 'sid': 's-kerem', 'name': 'Kerem', 'status': 'done'}],
  'lesson_adjust': [{'sid': 's-ela', 'month': '2026-12', 'extra': 2}, {'sid': 's-kerem', 'month': '2026-11', 'extra': -1}],
  'notes': [dict(n, thumb='data:image/png;base64,iVBORw0KGgo=' if n['file_path'] else None) for n in NOTES],
}
with sync_playwright() as p:
    br = p.chromium.launch(**LAUNCH, args=['--no-sandbox'])
    pg = br.new_page(viewport={'width': int(__import__('os').environ.get('VW','400')), 'height': int(__import__('os').environ.get('VH','860'))}, device_scale_factor=1, has_touch=True, color_scheme=os.environ.get('CS','light'))
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    # testler haftanın gününe bağlı kalmasın: hafta sonu saatleri farklı olduğu için saati sabit bir hafta içi güne ayarla (saat yine ilerler)
    import datetime as _dt
    if not os.environ.get('REALCLOCK'):
        _n = _dt.datetime.now(); _back = (_n.weekday() - 4) % 7 if _n.weekday() >= 5 else 0
        pg.clock.install(time=_dt.datetime(_n.year, _n.month, _n.day, 15, 0) - _dt.timedelta(days=_back))
        pg.clock.resume()
    pg.add_init_script(bekle.ZAMAN)
    if MODE != 'tur': pg.add_init_script("try{localStorage.getItem('krcTur')||localStorage.setItem('krcTur',JSON.stringify({d:1,k:1}))}catch(e){}")   # tanıtım turu öteki testlerin üstünü örtmesin
    if os.environ.get('FULL'): pg.add_init_script('window.FULL=1')
    if MODE == 'tel': pg.add_init_script('window.TELF=1')
    if MODE == 'bak': pg.add_init_script('window.VERI=' + json.dumps(VERI))
    if MODE == 'teachwin': pg.add_init_script('window.TOKV=' + json.dumps({'name': 'Ela', 'brand1': 'Örnek', 'brand2': 'Fizik', 'hours': {}, 'lessons': [], 'last': None, 'files': []}))   # telefondaki öğrenci bağlantısı geçerli
    if os.environ.get('ROL') == 'ogrenci': pg.add_init_script('window.OGRENCI=1')
    if MODE == 'sikayet' and os.environ.get('ROL') == 'sahip':
        k = lambda i, kd, h, n, **x: dict({'id': i, 'at': '2026-12-20T10:00:00Z', 'kind': kd, 'hedef': h, 'neden': n, 'aciklama': '', 'status': 'yeni', 'file_path': None, 'link_url': None, 'instagram': None, 'teacher': None}, **x)
        pg.add_init_script("window.SAHIP='c1a87efe-072a-45b0-b15c-2feb9743ba22';window.SIKL=%s" % json.dumps([k('r1', 'ogretmen', 'Örnek Öğretmen', 'sahte', instagram='ornek.hoca', aciklama='<img src=x onerror=window.__x=1>'), k('r2', 'dosya', 'Örnek dosya.pdf', 'telif', file_path='u2/a.pdf', teacher='Örnek Matematik'), k('r3', 'sorun', '', 'oneri', aciklama='Örnek öneri')]))
    if MODE == 'kesfet':
        o = lambda kod, ad, g, **k: dict({'kod': kod, 'name': ad, 'photo': None, 'grades': g, 'bio': '', 'online': True, 'yuz': True, 'sehir': '', 'dogru': False}, **k); r = os.environ.get('ROL')
        L = [o('kod11111', 'Birinci Örnek', ['5', '6', '7', '8'], bio='LGS matematik, birebir ders <img src=x onerror=window.__x=1>', sehir='Örnekşehir', dogru=True, logo=True), o('kod22222', 'İkinci Örnek', ['9', '10', 'mezun'], yuz=False), o('kod33333', 'Üçüncü Örnek', ['8'], sehir='Deneme', photo='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFklEQVR4XmM8YRPFgA0wYRVlYBikEgAWOQFuU4iI0wAAAABJRU5ErkJggg==')]
        pg.add_init_script('window.KESL=%s' % json.dumps([] if r == 'tek' else L))
        if r in ('giris', 'tek'): pg.add_init_script('window.NOUSER=1')
        if r == 'uye': pg.add_init_script("window.META={role:'teacher',kind:'student',full_name:'Zeynep Örnek'};window.PUBN=1")
        if r == 'sahip': pg.add_init_script("window.SAHIP='c1a87efe-072a-45b0-b15c-2feb9743ba22';window.KESB=%s" % json.dumps([o(None, 'Örnek Öğretmen', ['7', '8'], id='b1', instagram='ornek.hoca', status='bekliyor', at='2026-12-24T09:00:00Z', sehir='Örnekşehir', bio='<img src=x onerror=window.__x=1> LGS'), o(None, 'Diğer Örnek', ['5'], id='b2', instagram='diger_hoca', status='onayli', at='2026-12-20T09:00:00Z')]))
    if MODE == 'talep':
        T = lambda i, ad, st, **k: dict({'id': f't{i}', 'created_at': '2026-12-24T09:00:00Z', 'status': st, 'mode': 'online', 'city': 'Ankara', 'area': '', 'grade': '8', 'goal': 'lgs', 'student': ad, 'school': 'Atatürk Ortaokulu', 'score': 65, 'reasons': ['temel', 'sinav'], 'note': '', 'parent': 'Örnek Veli', 'phone': '0500 123 45 67', 'days': ['cmt', 'paz'], 'times': ['ogle']}, **k)
        pg.add_init_script('window.TALEP=%s' % json.dumps([T(1, 'Deniz Örnek', 'yeni'), T(2, 'Umut Örnek', 'yeni', mode='yuz', city='', area='Örnek Mahallesi', grade='6', goal='okul', score=None, reasons=['not'], note='<img src=x onerror=window.__x=1> Akşam arayın.'), T(3, 'Ece Örnek', 'basladi', grade='mezun', goal='yks', days=[], times=[])]))
        if os.environ.get('ROL') in ('link', 'giris'): pg.add_init_script('window.NOUSER=1')
    if os.environ.get('ANON'): pg.add_init_script('window.ANON=%s' % json.dumps(os.environ['ANON']))
    if os.environ.get('NOUSER'): pg.add_init_script('window.NOUSER=1')
    if os.environ.get('EMPTY'): pg.add_init_script('window.EMPTY=1')
    if os.environ.get('PUBN'): pg.add_init_script('window.PUBN=1')
    if os.environ.get('FUZZ'): pg.add_init_script('window.FUZZ=1')
    if os.environ.get('TOKS'): pg.add_init_script("try{if(!sessionStorage.getItem('t0')){localStorage.setItem('krcTokens',JSON.stringify(['abcd1234efgh5678']));sessionStorage.setItem('t0','1')}}catch(e){}")
    pg.route('**/lib/supabase.js*', lambda r: r.fulfill(status=200, content_type='application/javascript', body=FAKE))
    pg.route('**/sw.js', lambda r: r.fulfill(status=404, body=''))
    html = SITE.read_text()
    pg.route('http://local.test/', lambda r: r.fulfill(status=200, content_type='text/html', body=html))
    pg.route('http://local.test/*.png', lambda r: r.fulfill(status=200, body=b''))
    pg.route('http://local.test/*.webp', lambda r: r.fulfill(status=200, body=b''))
    pg.route('http://local.test/*.mp3', lambda r: r.fulfill(status=200, body=b''))
    pg.route('http://local.test/manifest.webmanifest', lambda r: r.fulfill(status=200, body='{}'))
    _assets_done = serve_assets(pg) if not globals().get('_sa_pg') else None; globals()['_sa_pg'] = 1
    YOL = 'http://local.test/' + ('?ders=ab12cd34' if os.environ.get('ROL') == 'link' else '')
    if YOL[-1] != '/': pg.route(YOL, lambda r: r.fulfill(status=200, content_type='text/html', body=html))
    pg.goto(YOL)
    # açılış animasyonu: arkasında program yüklenir; dokununca hemen geçilir
    olana("() => ['appV', 'stuV', 'authV', 'pubV', 'oynV', 'bosV', 'talV'].some(i => !document.getElementById(i).hidden)", 'uygulamanın açılması')
    pg.evaluate("(document.getElementById('splash') || { click() {} }).click()"); olana("() => !document.getElementById('splash')", 'açılış ekranının kapanması')
    dur()
    # uygulama ana sayfadan açılır; diğer testler Ders Programım'dan başlar
    if MODE == 'hidden':
        pg.evaluate("localStorage.setItem('krcHide','1')"); pg.reload(); dur()
        pg.evaluate("(document.getElementById('splash') || { click() {} }).click()"); dur()
        pg.click('#tabbar button[data-page="notes"]'); dur()
        nt = pg.text_content('#notesL'); print('notes', nt[:60])
        pg.click('#tabbar button[data-page="pay"]'); dur()
        pt = pg.text_content('#payFeed > .post:not(.clone)'); print('pay', pt[:160])
        pg.screenshot(path=str(OUT / 'hidden_pay.png'))
        assert 'Bölümler' in nt and '•••' in pt and '₺' not in pt
    elif MODE == 'morepos':
        xs = []
        for pgname in ['pay', 'pay', 'home', 'home', 'prog', 'notes']:
            pg.click('#tabbar button[data-page="%s"]' % pgname); pg.wait_for_timeout(60)
            J = "(() => { const m = document.getElementById('moreB').getBoundingClientRect(); const v = [...document.querySelectorAll('#hFeed .post>.day, #tFeed .post:not(.clone)>.day, #nFeed .post:not(.clone)>.day, #payFeed .post:not(.clone)>.day')].find(x => x.offsetParent); const r = v.getBoundingClientRect(); const h = [...document.querySelectorAll('.phead h1')].find(x => x.offsetParent).getBoundingClientRect(); return [Math.round(m.left), Math.round(m.top), Math.round(r.top), Math.round(r.height), Math.round(h.top)].join(','); })()"
            a = pg.evaluate(J)
            dur()
            b = pg.evaluate(J)
            xs.append((pgname, a, b))
        print('more x', xs)
        # düğme ve başlık her sayfada aynı yerde; kutular da (Ana Sayfa'da kutu yok, iletki yukarıdan başlar)
        yer = [(ad, b.split(',')) for ad, _, b in xs]
        assert all(a == b for _, a, b in xs) and len(set((v[0], v[1], v[4]) for _, v in yer)) == 1 and len(set((v[2], v[3]) for ad, v in yer if ad != 'home')) == 1, xs
    elif MODE == 'homefit':
        r = pg.evaluate("(() => { const R = s => document.querySelector(s).getBoundingClientRect(), d = R('#hFeed .post>.day'), tb = R('#tabbar'), p = R('#tbL'), hb = R('#tabbar [data-page=home]'), h = R('#homeV .hHi'), n = R('#homeV .pname'), g = R('#homeV .gDz'), m = R('#moreB'), k = (a, b, p = 0) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > p; return { alt: Math.round(d.bottom), cubuk: Math.round(tb.top), logo: [p.width, p.height].map(Math.round), logoOrtada: Math.abs(p.left + p.width / 2 - hb.left - hb.width / 2) <= 1 && Math.abs(p.top + p.height / 2 - hb.top - hb.height / 2) <= 1 && p.top >= hb.top + 2 && p.bottom <= hb.bottom - 2, ustteLogo: document.querySelectorAll('#homeV .pav').length, ustUste: [k(h, m), k(h, n, parseFloat(getComputedStyle(document.querySelector('#homeV .hHi')).paddingBottom) + 1), k(n, g)], ad: document.querySelector('#homeV .pname').textContent, adSatiri: document.querySelectorAll('#hFeed .poster').length }; })()")
        print('homefit', r)
        pg.screenshot(path=str(OUT / ('homefit_%sx%s.png' % (os.environ.get('VW','400'), os.environ.get('VH','860')))))
        assert r['alt'] <= r['cubuk'] + 1 and r['logoOrtada'] and r['ustteLogo'] == 0 and r['logo'][0] == r['logo'][1] >= 40 and pg.get_attribute('#tabbar [data-page=home]', 'aria-label').startswith('Ana Sayfa') and r['ustUste'] == [False] * 3 and 'Matematik' in r['ad'] and r['adSatiri'] == 0, r
        # ada dokununca ad değiştirme açılır; alttaki logoya dokununca Ana Sayfa
        for s in ('.pname',): pg.click('#homeV .hb ' + s); pg.wait_for_function("document.querySelector('#scrim.open, #meMenu:not([hidden]), .open')"); print(s, pg.evaluate("[...document.querySelectorAll('.open')].map(e => e.id || e.className)")); pg.keyboard.press('Escape'); dur()
        pg.click('#tabbar [data-page=prog]'); dur(); pg.click('#tbL'); dur(); assert pg.is_visible('#homeV .hHi') and pg.evaluate("document.querySelector('#tabbar [aria-current=page]').dataset.page") == 'home'
    elif MODE == 'barpos':
        res = []
        if os.environ.get('EMPTY'): pg.screenshot(path=str(OUT / 'barpos_e0.png'))
        for pgname, bar, feed in [('prog', '#todayV .abar', 'tFeed'), ('notes', '#tAbar', 'nFeed'), ('prog', '#todayV .abar', 'tFeed'), ('notes', '#tAbar', 'nFeed')]:
            pg.click('#tabbar button[data-page="%s"]' % pgname); pg.wait_for_timeout(60)
            early = pg.evaluate("b => Math.round(document.querySelector(b).getBoundingClientRect().left)", bar)
            dur()
            if os.environ.get('EMPTY'): pg.screenshot(path=str(OUT / ('barpos_e_%s.png' % pgname)))
            r = pg.evaluate("([b, f]) => { const br = document.querySelector(b).getBoundingClientRect(); const ps = [...document.getElementById(f).children]; const fr = document.getElementById(f).getBoundingClientRect(); const cur = ps.reduce((a, p) => Math.abs(p.getBoundingClientRect().top - fr.top) < Math.abs(a.getBoundingClientRect().top - fr.top) ? p : a); const cr = (cur.querySelector('.day') || cur).getBoundingClientRect(); return [Math.round(br.left), Math.round(cr.right + 14), Math.round(br.bottom), Math.round(cr.bottom), cur.classList.contains('clone')]; }", [bar, feed])
            print(pgname, 'bar left/expected, bar bottom/card bottom', r, 'early', early); res.append(r + [early])
        assert all(abs(r[0] - r[1]) < 3 and not r[4] and abs(r[5] - r[0]) < 3 for r in res) and res[1] == res[3]
        b0 = pg.evaluate("Math.round(document.querySelector('#tAbar').getBoundingClientRect().bottom)")
        klasor('yaz'); pg.click('[data-klgeri]'); dur()   # klasör açılıp kapanınca düğmeler yerinden oynamaz
        b1 = pg.evaluate("Math.round(document.querySelector('#tAbar').getBoundingClientRect().bottom)")
        print('mid-scroll bar bottom', b0, b1); assert abs(b0 - b1) < 3
        if os.environ.get('RESIZE'):
            for w, h in [(1100, 700), (716, 860), (900, 640)]:
                pg.set_viewport_size({'width': w, 'height': h}); dur()
                q = pg.evaluate("() => { const b = document.querySelector('#tAbar').getBoundingClientRect(), f = document.getElementById('nFeed'), fr = f.getBoundingClientRect(), d = f.querySelector(':scope > .post:not(.clone) .day').getBoundingClientRect(), p = d.top - f.querySelector(':scope > .post:not(.clone)').getBoundingClientRect().top; return [Math.round(b.left), Math.round(d.right + 14), Math.round(b.bottom), Math.round(fr.top + p + d.height)]; }")
                print('resize', w, h, q); pg.screenshot(path=str(OUT / ('rs_%d.png' % w)))
                assert abs(q[0] - q[1]) < 3 and abs(q[2] - q[3]) < 3
    elif MODE == 'blink':
        res = []
        for pn in ['prog', 'home', 'notes', 'pay', 'home']:
            pg.click('#tabbar button[data-page="%s"]' % pn); dur()
            pg.evaluate("() => { window.__op = []; const t0 = performance.now(); const f = () => { const s = document.querySelector('section:not([hidden]) .feed'); const v = [...document.querySelectorAll('#appV section')].filter(x => x.offsetParent).map(x => +getComputedStyle(x).opacity); window.__op.push(Math.min(1, ...v, ...[...document.querySelectorAll('#appV section .feed')].filter(x=>x.offsetParent).map(x => +getComputedStyle(x).opacity))); if (performance.now() - t0 < 600) requestAnimationFrame(f); }; requestAnimationFrame(f); }")
            pg.click('#tabbar button[data-page="%s"]' % pn); pg.wait_for_timeout(120); pg.click('#tabbar button[data-page="%s"]' % pn); dur()
            nx = {'prog': 'notes', 'home': 'prog', 'notes': 'pay', 'pay': 'home'}[pn]
            pg.evaluate("() => { window.__op = []; const t0 = performance.now(); const f = () => { window.__op.push(Math.min(1, ...[...document.querySelectorAll('#appV section, #appV section *')].filter(x => x.offsetParent && x.getAnimations().length).map(x => +getComputedStyle(x).opacity))); if (performance.now() - t0 < 600) requestAnimationFrame(f); }; requestAnimationFrame(f); }")
            pg.click('#tabbar button[data-page="%s"]' % nx); dur()
            m1 = pg.evaluate("Math.min(...window.__op)"); print('blink first tap', pn, '->', nx, m1); res.append(m1)
            pg.click('#tabbar button[data-page="%s"]' % pn); dur()
            mn = pg.evaluate("Math.min(...window.__op)"); print('blink', pn, 'min opacity', mn); res.append(mn)
        assert all(m > 0.99 for m in res)
    elif MODE == 'pubnotes':
        # başka öğretmenin herkese açık dosyaları kitaplıkta görünür, düzenlenemez; kendi dosyası iki kez görünmez
        pg.click('#tabbar button[data-page="notes"]'); dur()
        info = pg.get_attribute('#nInfo', 'data-n') + ' '; print('pubnotes info', info)
        if not os.environ.get('ANON'):
            # e-postayla kayıtlı öğretmen: başkalarının dosyaları eklenmez
            assert info.startswith('4 '), info; print('pubnotes e-postalı öğretmen: eklenmedi')
        else:
            klasor('yaz'); has = pg.locator('#notesL .ncard[data-pid="pz1"]').count() == 1
            print('pubnotes has', has); assert info.startswith('5 ') and has, info
            # yayıncı etiketi görünür; dosyayı seçip ✎'ye basınca düzenleme açılmaz
            pg.evaluate("() => { const c = document.querySelector('#notesL .ncard[data-pid=\"pz1\"]'); if (c) { c.closest('details') && (c.closest('details').open = true); } }")
            c = pg.query_selector('#notesL .ncard[data-pid="pz1"]')
            if c: c.scroll_into_view_if_needed(); c.click(); dur()
            print('pubnotes tag', pg.evaluate("() => { const c = document.querySelector('#notesL .ncard[data-pid=\"pz1\"] .ntag'); return c && c.textContent; }"))
            assert pg.evaluate("document.querySelector('#tAbar [data-pa=\"edit\"]').hidden && !document.querySelector('#tAbar .rap').hidden"), 'başkasının dosyasında düzenle düğmesi görünmemeli'
            print('pubnotes edit sheet open?', pg.evaluate("() => document.getElementById('ntScrim').classList.contains('open')"), 'toast', pg.evaluate("() => (document.querySelector('.toast, #toast') || {}).textContent"))
            assert not pg.evaluate("() => document.getElementById('ntScrim').classList.contains('open')")
    elif MODE == 'authback':
        dur()
        pg.evaluate("(document.getElementById('splash') || { click() {} }).click()"); dur()
        st = lambda: pg.evaluate("() => ['aStart','aPick','aLib','authFold','aShowX'].map(i => { const e = document.getElementById(i); return e && e.offsetParent !== null ? 1 : 0; }).join('')")
        r = [st()]
        pg.click('#aStart'); dur(); r.append(st())
        pg.click('#aPickBk'); dur(); r.append(st())
        pg.click('#aStart'); dur(); pg.go_back(); dur(); r.append(st())
        pg.click('#aShow'); dur(); r.append(st())
        pg.click('#aFoldBk'); dur(); r.append(st())
        pg.click('#aLib'); dur(); bt = pg.text_content('#pubBack'); pg.click('#pubBack'); dur(); r.append(st())
        print('authback', r, 'pubBack', bt)
        assert r == ['10101', '01000', '10101', '10101', '00010', '10101', '10101'] and 'Geri' in bt, r
    elif MODE == 'loopwheel':
        # PC: her tekerlek hareketi tam bir kutu; sondan sonra ilk kutuya döner, geri sekme yok
        bad = []
        for pn, fid in [('prog', 'tFeed'), ('pay', 'payFeed')]:
            pg.click('#tabbar button[data-page="%s"]' % pn); dur()
            real = pg.evaluate("f => [...document.getElementById(f).querySelectorAll(':scope > .post:not(.clone)')].map(p => p.offsetTop - document.getElementById(f).offsetTop)", fid)
            box = pg.evaluate("f => { const r = document.getElementById(f).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }", fid)
            pg.mouse.move(box[0] + box[2] / 2, box[1] + 20)
            seen = []
            for i in range(len(real) + 1):
                pg.evaluate("f => { const F = document.getElementById(f); window.__back = 0; let mx = F.scrollTop; window.__mx = 0; const t0 = performance.now(); const g = () => { if (F.scrollTop > mx) mx = F.scrollTop; else if (F.scrollTop < mx - 30 && F.scrollTop > 2 && mx - F.scrollTop < F.clientHeight * 0.6) window.__back = 1; if (performance.now() - t0 < 900) requestAnimationFrame(g); }; requestAnimationFrame(g); }", fid)
                for _ in range(3): pg.mouse.wheel(0, 100); pg.wait_for_timeout(16)
                dur()
                st = pg.evaluate("f => Math.round(document.getElementById(f).scrollTop)", fid); back = pg.evaluate('window.__back')
                seen.append(real.index(st) if st in real else ('?', st)); 
                if back: bad.append((pn, i, 'geri sekme'))
            print('loopwheel', pn, 'kutu sırası', seen)
            exp = list(range(1, len(real))) + [0, 1]
            if seen != exp: bad.append((pn, 'sıra', seen))
        print('loopwheel bad', bad); assert not bad
    elif MODE == 'stab':
        # genel tarama: her boyut x her sekme için değişmezler
        sizes = [(360, 740), (390, 844), (412, 915), (430, 932), (600, 960), (750, 1100), (800, 1280), (834, 1194), (1024, 768), (1100, 700), (1280, 600), (1366, 657), (1388, 837), (1536, 730), (1728, 1080), (1920, 960), (716, 860), (2560, 1300), (837, 1388), (1388, 837), (844, 390), (390, 844), (1080, 1728), (1728, 1080)]
        if os.environ.get('SIZES'): sizes = [tuple(map(int, x.split('x'))) for x in os.environ['SIZES'].split(',')]
        CHECK = r'''() => {
          const iw = innerWidth, ih = innerHeight, P = [], vis = e => e && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.05;
          const R = e => e.getBoundingClientRect(), page = document.querySelector('#tabbar button.on, #tabbar button[aria-current]');
          const de = document.documentElement;
          if (de.scrollWidth > iw + 1) P.push('sayfa yatay taşıyor ' + de.scrollWidth);
          if (de.scrollHeight > ih + 1) P.push('sayfa dikey taşıyor ' + de.scrollHeight);
          const sec = [...document.querySelectorAll('#appV > section')].find(x => !x.hidden);
          const feed = sec && sec.querySelector('.feed'); const post = feed && feed.querySelector(':scope > .post:not(.clone)');
          const card = post && (post.querySelector('.day') || post.firstElementChild);
          const tb = document.getElementById('tabbar'), tr = vis(tb) ? R(tb) : null;
          if (card) { const c = R(card);
            if (c.left < -1 || c.right > iw + 1) P.push('kutu ekrandan taşıyor ' + Math.round(c.left) + '..' + Math.round(c.right));
            if (c.width < 260) P.push('kutu çok dar ' + Math.round(c.width));
            if (tr && tr.top < iw && c.bottom > tr.top + 1 && tr.left < c.right && tr.right > c.left && tr.width < iw * 0.9 && (tr.height < 120)) P.push('alt menü kutunun üstüne biniyor ' + Math.round(c.bottom) + '>' + Math.round(tr.top));
            /* kutunun içinden taşan yazı/düğme */
            const clipped = e => { for (let a = e.parentElement; a && a !== card; a = a.parentElement) { const o = getComputedStyle(a); if (o.overflow !== 'visible' || o.overflowX !== 'visible') return true; } return false; };
            [...card.querySelectorAll('*')].filter(vis).forEach(e => { const r = R(e); if (r.width && r.right > c.right + 2 && getComputedStyle(e).position !== 'fixed' && !clipped(e)) P.push('kutudan taşan öğe ' + (e.className || e.tagName).toString().slice(0, 30) + ' ' + Math.round(r.right - c.right) + 'px'); });
          }
          if (tr && (tr.left < -1 || tr.right > iw + 1 || tr.bottom > ih + 1 || tr.top < 0)) P.push('alt menü ekran dışında');
          ['#todayV .abar', '#tAbar', '#moreB'].forEach(sel => { const e = document.querySelector(sel); if (!vis(e)) return; const r = R(e);
            if (r.left < -1 || r.right > iw + 1 || r.top < -1 || r.bottom > ih + 1) P.push(sel + ' ekran dışında ' + [r.left, r.top, r.right, r.bottom].map(Math.round));
            if (tr && r.bottom > tr.top + 1 && r.right > tr.left && r.left < tr.right && r.top < tr.bottom) P.push(sel + ' alt menüyle çakışıyor'); });
          const mb = document.querySelector('#moreB');
          if (vis(mb) && sec) { const m = R(mb); [...sec.querySelectorAll('.phead input, .phead h1, .phead .pr1 > *:first-child')].filter(vis).forEach(e => { const r = R(e); if (r.right > m.left + 1 && r.left < m.right && r.bottom > m.top && r.top < m.bottom) P.push('⋯ başlık/aramayla çakışıyor'); }); }
          /* en küçük yazı */
          const small = new Set(); (sec ? [sec, tb] : [document.body]).forEach(root => root && [...root.querySelectorAll('*')].forEach(e => { if (!vis(e)) return; const t = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!t) return; const fs = parseFloat(getComputedStyle(e).fontSize); const r = R(e); if (r.bottom < 0 || r.top > ih) return; if (fs > 0 && fs < 11.5) small.add(Math.round(fs * 10) / 10 + 'px:' + e.textContent.trim().slice(0, 18)); }));
          if (small.size) P.push('küçük yazı ' + [...small].slice(0, 4).join(' | '));
          /* kesilmiş metin: … olmadan sığmayan yazı */
          const cut = new Set(); (sec ? [sec, tb, document.getElementById('appV')] : []).forEach(root => root && [...root.querySelectorAll('*')].forEach(e => { if (!vis(e)) return; const t = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!t) return; const o = getComputedStyle(e); if (e.clientWidth < 20) return; const r0 = R(e); if (r0.bottom < 0 || r0.top > ih) return;
            if (e.scrollWidth > e.clientWidth + 1 && o.textOverflow !== 'ellipsis' && (o.overflow !== 'visible' || o.overflowX !== 'visible')) cut.add(e.textContent.trim().slice(0, 24));
            /* üst öğe kesiyor mu (… iç bloklarda çalışmaz) */
            for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const ao = getComputedStyle(a); if (ao.overflowX !== 'visible' || ao.overflow !== 'visible') { const ar = R(a); if ((e.ownerSVGElement ? r0.right : r0.left + e.scrollWidth) > ar.right + 2 && !(o.textOverflow === 'ellipsis' && o.overflow !== 'visible')) cut.add(e.textContent.trim().slice(0, 24) + ' (üst kesiyor)'); break; } } }));
          [...document.querySelectorAll('#appV input[placeholder]')].filter(vis).forEach(i => { const c = document.createElement('canvas').getContext('2d'); const o = getComputedStyle(i); c.font = o.fontWeight + ' ' + o.fontSize + ' ' + o.fontFamily; const need = c.measureText(i.placeholder).width + parseFloat(o.paddingLeft) + parseFloat(o.paddingRight); if (need > i.clientWidth + 1) cut.add('arama: ' + i.placeholder); });
          if (cut.size) P.push('kesik yazı ' + [...cut].slice(0, 4).join(' | '));
          return P;
        }'''
        allp = {}
        pages = ['home', 'duzen', 'prog', 'notes', 'klasor', 'kos', 'oyun', 'pay']
        for w, h in sizes:
            pg.set_viewport_size({'width': w, 'height': h}); dur()
            # döndürme / pencere boyutu değişince sekmeye dokunmadan da düzgün olmalı
            pr = pg.evaluate(CHECK)
            for x in pr: allp.setdefault('döndürünce ' + ' '.join(x.split(' ')[:3]), []).append('%dx%d' % (w, h))
            if pr: print('STAB döndürünce %dx%d' % (w, h), pr); pg.screenshot(path=str(OUT / ('stab_rot_%dx%d.png' % (w, h))))
            for pn in pages:
                if pn == 'kos': pg.evaluate(bekle.KOSAC)
                elif pn == 'duzen': pg.evaluate(bekle.DUZAC)
                elif pn == 'klasor': klasor('o|8')
                else:
                    bt = pg.query_selector('#tabbar button[data-page="%s"]' % pn)
                    if not bt or not bt.is_visible(): continue
                    bt.click()
                dur()
                pr = pg.evaluate(CHECK)
                if pn == 'klasor': pg.click('[data-klgeri]')
                for x in pr: allp.setdefault(x.split(' ')[0] + ' ' + ' '.join(x.split(' ')[1:3]), []).append('%dx%d/%s' % (w, h, pn))
                if pr: print('STAB %dx%d %s' % (w, h, pn), pr); pg.screenshot(path=str(OUT / ('stab_%dx%d_%s.png' % (w, h, pn))))
            # açılır pencereler (menü, ders düzenleme, saatler, marka, ödeme...)
            SHEETS = r'''() => { const iw = innerWidth, ih = innerHeight, out = {};
              const vis = e => e && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
              [...document.querySelectorAll('[id$=Scrim]')].forEach(sc => { sc.classList.add('open'); const sh = sc.querySelector('.sheet, .menu, [role=dialog]') || sc.firstElementChild; const P = [];
                if (sh && vis(sh)) { const r = sh.getBoundingClientRect();
                  if (r.left < -1 || r.right > iw + 1) P.push('yatay taşma ' + Math.round(r.left) + '..' + Math.round(r.right));
                  if (r.top < -1 || r.bottom > ih + 1) P.push('dikey taşma ' + Math.round(r.top) + '..' + Math.round(r.bottom));
                  if (sh.scrollWidth > sh.clientWidth + 1) P.push('içte yatay kaydırma');
                  [...sh.querySelectorAll('*')].filter(vis).forEach(e => { const t = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); const er = e.getBoundingClientRect(); if (!er.width) return;
                    if (er.right > r.right + 2 || er.left < r.left - 2) P.push('pencereden taşan: ' + (e.textContent || e.className || e.tagName).toString().trim().slice(0, 20));
                    if (t) { const fs = parseFloat(getComputedStyle(e).fontSize); if (fs > 0 && fs < 11.5) P.push('küçük yazı ' + fs + ':' + e.textContent.trim().slice(0, 16)); } }); }
                sc.classList.remove('open'); if (P.length) out[sc.id] = [...new Set(P)].slice(0, 4); });
              return out; }'''
            sp = pg.evaluate(SHEETS)
            for k, v in sp.items():
                for x in v: allp.setdefault('pencere ' + k + ' ' + ' '.join(x.split(' ')[:2]), []).append('%dx%d' % (w, h))
            if sp: print('STAB %dx%d pencereler' % (w, h), sp)
        print('STAB OZET', json.dumps(allp, ensure_ascii=False))
        print('STAB errors', errs); assert not allp, allp
        pg.set_viewport_size({'width': 400, 'height': 860}); dur()
    elif MODE == 'wiggle':
        out = []
        for a, b in [('home', 'prog'), ('prog', 'notes'), ('notes', 'pay'), ('pay', 'home'), ('home', 'notes')]:
            pg.click('#tabbar button[data-page="%s"]' % a); dur()
            pg.evaluate("w => window.__want = w", {'prog': 'tabProg', 'notes': 'tabNotes', 'pay': 'tabPay', 'home': 'tabHome'}[b])
            pg.evaluate("() => { window.__xs = []; const t0 = performance.now(); const f = () => { const s = [...document.querySelectorAll('#appV > section, #appV section')].find(x => x.offsetParent && x.querySelector('.feed') && x.querySelector('.feed').offsetParent && x.id === window.__want); const d = s && s.querySelector('.post:not(.clone) .day, .post:not(.clone) > *'); window.__xs.push(d ? Math.round(d.getBoundingClientRect().left) : null); if (performance.now() - t0 < 700) requestAnimationFrame(f); }; requestAnimationFrame(f); }")
            pg.click('#tabbar button[data-page="%s"]' % b); dur()
            xs = [x for x in pg.evaluate('window.__xs') if x is not None]
            fin = xs[-1]; seen = []
            for x in xs:
                if not seen or seen[-1] != x: seen.append(x)
            # kıvırtma: son yerin solundan sağına (ya da tersine) birden fazla geçiş, ya da önce son yerde görünüp sonra uzaklaşma
            dd = [seen[i] - seen[i-1] for i in range(1, len(seen))]; back = any(d > 0 for d in dd) and any(d < 0 for d in dd)
            print('wiggle', a, '->', b, 'path', seen[:14], 'final', fin, 'BAD' if back else 'OK'); out.append(back)
        assert not any(out)
    elif MODE == 'sweep':
        sizes = [(390, 844), (412, 915), (360, 740), (750, 1100), (800, 1280), (1100, 700), (1388, 837), (1728, 1080), (1366, 657), (1920, 960), (716, 860), (1280, 600)]
        bad = []
        for w, h in sizes:
            pg.set_viewport_size({'width': w, 'height': h}); dur()
            for pgname, bar, feed in [('prog', '#todayV .abar', 'tFeed'), ('notes', '#tAbar', 'nFeed')]:
                pg.click('#tabbar button[data-page="%s"]' % pgname); dur()
                g = "([b,f]) => { const r = document.querySelector(b).getBoundingClientRect(), fe = document.getElementById(f), fr = fe.getBoundingClientRect(), p = fe.querySelector(':scope > .post:not(.clone)'), d = p.querySelector('.day') || p; return [Math.round(r.left), Math.round(r.right), Math.round(r.top), Math.round(r.bottom), Math.round(d.getBoundingClientRect().right), innerWidth, innerHeight, Math.round(fr.bottom)]; }"
                a = pg.evaluate(g, [bar, feed])
                pg.evaluate("f => { const e=document.getElementById(f); e.style.scrollSnapType='none'; e.style.scrollBehavior='auto'; e.scrollTop += Math.round(e.clientHeight*0.4); }", feed); dur()
                m = pg.evaluate(g, [bar, feed])
                pg.evaluate("f => { const e=document.getElementById(f); e.style.scrollSnapType=''; e.scrollTop -= Math.round(e.clientHeight*0.4); }", feed); dur()
                ok = abs(a[2]-m[2]) < 3 and abs(a[0]-m[0]) < 3 and a[1] <= a[5] and a[3] <= a[6] - 60 and a[2] >= 0
                print('sweep', w, h, pgname, 'settled', a[:4], 'midscroll', m[:4], 'OK' if ok else 'BAD')
                if not ok: bad.append((w, h, pgname)); pg.screenshot(path=str(OUT / ('sw_%d_%s.png' % (w, pgname))))
        pg.set_viewport_size({'width': 400, 'height': 860}); dur()
        print('sweep bad', bad); assert not bad
    elif MODE == 'loop':
        # bilgisayarda döngü: fare tekerleği ve klavyeyle son günden ilkine, ilk günden sonuncusuna geçilir. Kopya kutu yoktur: varılan kutu gerçektir
        pg.click('#tabbar button[data-page="prog"]'); sekmede('prog'); durdu('tFeed', 0, 'açılışta'); dur()
        gun = pg.eval_on_selector_all('#tFeed > .post', 'e => e.map(p => p.dataset.day)'); n = len(gun); assert n > 2 and len(set(gun)) == n, 'aynı gün iki kez çizilmiş: %s' % gun
        k = pg.evaluate("() => { const r = document.getElementById('tFeed').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }"); pg.mouse.move(*k)
        def var(i, ne): durdu('tFeed', i % n, ne); dur(); esit(ne + ': durduğu gün, üstteki çizgi, yerinden oynamış kutu', [pg.evaluate(DURAN, 'tFeed'), cubuk('tFeed'), pg.evaluate("[...document.querySelectorAll('#tFeed > .post')].filter(p => p.style.transform).length")], [i % n, i % n + 1, 0])
        for ad, ileri, geri in [('tekerlek', lambda: pg.mouse.wheel(0, 120), lambda: pg.mouse.wheel(0, -120)), ('ok tuşu', lambda: pg.keyboard.press('ArrowDown'), lambda: pg.keyboard.press('ArrowUp')), ('sayfa tuşu', lambda: pg.keyboard.press('PageDown'), lambda: pg.keyboard.press('PageUp'))]:
            for i in range(1, n + 2): ileri(); var(i, ad + ' ileri')
            for i in range(n, -2, -1): geri(); var(i, ad + ' geri')
            ileri(); var(0, ad + ' yeniden ilk gün')
        # klavye art arda: önceki geçişin bitmesi beklenmez, tuş sayısı kadar kutu ilerler
        for _ in range(n + 1): pg.keyboard.press('ArrowDown'); pg.wait_for_timeout(60)   # geçişin ortasına denk gelsin diye sabit süre
        var(n + 1, 'art arda ok tuşu')
        # yazı yazarken ve pencere açıkken ok tuşları günü değiştirmez
        pg.focus('#q'); pg.keyboard.press('ArrowDown'); var(n + 1, 'arama kutusundayken')
        # varılan kutudaki derse dokununca açılır
        g = pg.evaluate("() => [...document.querySelectorAll('#tFeed > .post')].findIndex(p => p.querySelector('.slot.f'))"); pg.evaluate("document.activeElement.blur()")
        for i in range(2, g % n + n + 1): pg.keyboard.press('ArrowDown'); var(i, 'derse giderken')
        pg.click('#tFeed > .post >> nth=%d >> .slot.f >> nth=0 >> .nm' % g); pg.wait_for_selector('#scrim.open'); pg.keyboard.press('ArrowDown'); pg.click('#edX2'); pg.wait_for_selector('#scrim', state='hidden'); var(g, 'ders penceresi kapanınca'); print('loop ok', n, 'gün')
        # sağa-sola: son sekmeden ilk sekmeye
        pg.click('#tabbar button[data-page="pay"]'); dur()
        pg.evaluate("(() => { const t = (x, type) => { const tt = new Touch({identifier: 1, target: document.body, clientX: x, clientY: 300}); document.body.dispatchEvent(new TouchEvent(type, {touches: type === 'touchend' ? [] : [tt], changedTouches: [tt], bubbles: true})); }; t(300, 'touchstart'); t(100, 'touchend'); })()")
        dur()
        print('tab after swipe', pg.evaluate("document.querySelector('#tabbar [aria-current]').dataset.page"))
        assert pg.evaluate("document.querySelector('#tabbar [aria-current]').dataset.page") == 'home'
    elif MODE == 'noscroll':
        cards = []
        for pgname in ['home', 'prog', 'notes', 'pay']:
            pg.click('#tabbar button[data-page="%s"]' % pgname); dur()
            over = pg.evaluate('document.scrollingElement.scrollHeight - innerHeight')
            pg.mouse.wheel(0, 400); dur()
            print(pgname, 'over', over, 'scrollY', pg.evaluate('scrollY'), 'card', pg.evaluate("(() => { const e = document.querySelector('#hFeed .day, #tFeed > .post:not(.clone) .day, #nFeed > .post:not(.clone) > .day, #payFeed .ppage'); const v = [...document.querySelectorAll('#hFeed .post>.day, #tFeed > .post:not(.clone)>.day, #nFeed > .post:not(.clone)>.day, #payFeed > .post:not(.clone)>.day')].find(x => x.offsetParent); if (!v) return null; const r = v.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })()"))
            pg.screenshot(path=str(OUT / ('ns_' + pgname + '.png')))
            assert pg.evaluate('scrollY') == 0
            cards.append(pg.evaluate("(() => { const v = [...document.querySelectorAll('#hFeed .post>.day, #tFeed .post:not(.clone)>.day, #nFeed .post:not(.clone)>.day, #payFeed .post:not(.clone)>.day')].find(x => x.offsetParent); const r = v.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; })()"))
        print('cards', cards, 'pads', pg.evaluate("['tabHome','tabProg','tabNotes','tabPay'].map(id => document.getElementById(id).style.paddingTop)"))
        if int(os.environ.get('VW', '400')) >= 700: assert all(abs(c[0] - cards[1][0]) <= 2 and abs(c[1] - cards[1][1]) <= 2 for c in cards[1:]) and cards[0][0] <= cards[1][0] and cards[0][1] >= cards[1][1], cards   # Ana Sayfa'da kutu yok, başlığı en üstte; öteki sayfaların kutuları aynı yerde
    elif MODE == 'dbgw':
        pg.click('#tabbar button[data-page="prog"]'); pg.wait_for_timeout(500)
        print(pg.evaluate("[...(function(){let a=[],e=document.getElementById('tFeed');while(e){const c=getComputedStyle(e);a.push([e.id||e.className,Math.round(e.getBoundingClientRect().left),Math.round(e.getBoundingClientRect().width),c.marginLeft,c.marginRight,c.paddingLeft,c.paddingRight,c.display]);e=e.parentElement}return a})()]"))
    elif MODE == 'widths':
        js = "s => { const e = document.querySelector(s); if (!e || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width), Math.round(r.height)]; }"
        for pgname, sels in [('home', ['.gA', 'header']), ('prog', ['#tFeed > .post:not(.clone) .day', '#tFeed', 'header']), ('notes', ['#nFeed > .post:not(.clone) > *', '#nFeed', '.lhead']), ('pay', ['#payFeed .ppage', '#payFeed', '.ctitle'])]:
            pg.click('#tabbar button[data-page="%s"]' % pgname); pg.wait_for_timeout(500)
            print(pgname, [(sl, pg.evaluate(js, sl)) for sl in sels + ['#moreB']])
            pg.screenshot(path=str(OUT / ('w_' + pgname + '.png')))
    elif MODE == 'homepage':
        pg.screenshot(path=str(OUT / 'homepage.png'))
        t = pg.text_content('#homeV'); print('home:', t[:120])
        assert 'Hocam' in t and pg.is_visible('#tabHome') and not pg.locator('#splash').count()
        # her bölümün başlığı kutuya yayılır, “… git ›” yazısı sağ kenardadır (eski Chrome ve Safari'de düğmenin içi sola yapışıyordu)
        esit('sola yapışan başlıklar', pg.eval_on_selector_all('#hFeed .hCard:not(.kesS) .hH', "e => e.filter(h => { const c = h.closest('.hCard').getBoundingClientRect(), r = h.getBoundingClientRect(); return h.offsetParent && c.width - r.width > 40; }).map(h => h.textContent)"), [])
        pg.click('#homeV [data-go="pay"]'); dur(); assert pg.is_visible('#tabPay')
    elif MODE not in ('widths', 'dbgw', 'noscroll', 'loop', 'barpos', 'homefit', 'morepos', 'hidden', 'sweep', 'blink', 'wiggle', 'stab', 'loopwheel', 'pubnotes', 'authback', 'payreset', 'paypesin', 'invcode', 'theme', 'parentpay', 'kos', 'oyun', 'tur', 'isaret', 'tel', 'talep', 'kesfet', 'duzen') and pg.is_visible('#tabbar button[data-page="prog"]'):
        pg.click('#tabbar button[data-page="prog"]'); dur()
    if MODE == 'prog':
        pg.screenshot(path=str(OUT / 'prog.png'), full_page=False)
    elif MODE == 'feed':
        # günler bugünden başlar, haftanın yedi günü sırayla gelir; her kaydırma tam bir günde durur, üstteki çizgiler ilerler
        bugun = pg.evaluate('(new Date().getDay() + 6) % 7'); sira = [(bugun + i) % 7 for i in range(7)]
        esit('günlerin sırası', pg.eval_on_selector_all('#tFeed > .post:not(.clone)', "e => e.map(p => [+p.dataset.day, p.querySelector('h2').firstChild.textContent])"), [[g, GUN[g]] for g in sira])
        esit('Bugün etiketi', pg.eval_on_selector_all('#tFeed > .post:not(.clone)', "e => e.filter(p => p.querySelector('.tag')).map(p => +p.dataset.day)"), [bugun])
        esit('bugünün dersleri', pg.eval_on_selector_all('#tFeed > .post:not(.clone) .slot.f', "e => e.map(x => [+x.closest('.post').dataset.day, x.dataset.d * 1, x.querySelector('.nm').textContent])"), [[bugun, bugun, 'Ela'], [bugun, bugun, 'Kerem']])
        durdu('tFeed', 0, 'açılış'); esit('çizgiler', cubuk('tFeed'), 1); pg.screenshot(path=str(OUT / 'feed1.png'))
        for i in range(1, 4):
            pg.evaluate("() => { const f = document.getElementById('tFeed'); f.scrollBy({top: f.clientHeight * .7}); }"); durdu('tFeed', i, 'yarım kaydırınca'); olana("n => document.getElementById('tFeed').previousElementSibling.querySelectorAll('i.on').length === n", 'çizgilerin ilerlemesi', i + 1)
        pg.screenshot(path=str(OUT / 'feed2.png'))
        pg.click('#moreB'); pg.wait_for_selector('#menuScrim.open'); esit('menü başlığı', pg.inner_text('#mnT'), 'Menü'); assert pg.locator('#mnA .ghost:visible').count() >= 5; pg.screenshot(path=str(OUT / 'menu.png'))
        pg.click('#menuX'); pg.wait_for_selector('#menuScrim', state='hidden'); durdu('tFeed', 3, 'menü kapanınca'); print('feed ok')
    elif MODE == 'mark':
        pg.click('.slot.f .mb.ok'); dur()
        # yanlışlıkla işaretleme: Geri al düğmesi
        pg.click('#undo'); dur()
        print('undo cleared:', pg.locator('.slot.f >> nth=0').get_attribute('class'))
        assert 'done' not in pg.locator('.slot.f >> nth=0').get_attribute('class')
        pg.click('.slot.f .mb.ok'); dur()
        pg.click('.slot.f .mb.ok'); dur()
        print('toggle:', pg.text_content('#toastT'))
        assert 'kaldırıldı' in pg.text_content('#toastT')
        pg.click('.slot.f .mb.ok'); dur()
        pg.click('.slot.f >> nth=1 >> .mb.no'); dur()
        pg.screenshot(path=str(OUT / 'mark.png'))
        pg.click('#tabbar button[data-page="pay"]'); dur()
        pg.screenshot(path=str(OUT / 'pay.png'))
        pg.evaluate("const f=document.getElementById('payFeed'); f.scrollTo({top: f.querySelectorAll(':scope > .post:not(.clone)')[1].offsetTop - f.offsetTop})"); dur()
        pg.screenshot(path=str(OUT / 'pay2.png'))
        print('kerem borç satırı:', pg.text_content('#payFeed > .post:not(.clone) >> nth=1 >> .pr.big'))
    elif MODE == 'swipe':
        # sola kaydırınca sıradaki, sağa kaydırınca önceki sekme; sondan başa döner; uygulamadan hiç çıkılmaz
        cdp = pg.context.new_cdp_session(pg); gecmis = pg.evaluate('history.length'); adres = pg.url
        def kay(x1, y1, x2, y2):
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x1, 'y': y1}]})
            for i in range(1, 6): cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x1 + (x2 - x1) * i / 5, 'y': y1 + (y2 - y1) * i / 5}]})
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        sol = lambda: kay(330, 400, 60, 400); sag = lambda: kay(60, 400, 330, 400)
        sekmede('prog', 'başta')
        for f, ne, ad in [(sol, 'sola', 'oyun'), (sol, 'sola', 'notes'), (sol, 'sola', 'pay'), (sol, 'sondan sola', 'home'), (sag, 'baştan sağa', 'pay'), (sag, 'sağa', 'notes'), (sag, 'sağa', 'oyun'), (sag, 'sağa', 'prog')]: f(); sekmede(ad, ne); pg.wait_for_timeout(350)   # sayfanın kayarak gelmesi 300 ms sürer
        # sekme değiştirmemesi gerekenler: kısa kaydırma, dikey kaydırma, açık pencere, sınıf düğmeleri
        def kalir(ad, ne): pg.wait_for_timeout(300); sekmede(ad, ne)   # “hiçbir şey olmadı” ancak süre geçince anlaşılır
        kay(230, 400, 180, 400); kalir('prog', 'kısa kaydırma'); kay(200, 600, 120, 250); kalir('prog', 'dikey kaydırma')
        pg.click('#moreB'); pg.wait_for_selector('#menuScrim.open'); sol(); kalir('prog', 'menü açıkken'); pg.click('#menuX'); pg.wait_for_selector('#menuScrim', state='hidden')
        pg.click('#tabbar button[data-page="oyun"]'); pg.wait_for_selector('#tabOyun .oyGr'); k = pg.locator('#tabOyun .oyGr').first.bounding_box(); y = k['y'] + k['height'] / 2; kay(300, y, 80, y); kalir('oyun', 'sınıf düğmelerinde')
        esit('adres', pg.url, adres); esit('tarayıcı geçmişi', pg.evaluate('history.length'), gecmis); print('swipe ok')
    elif MODE == 'talep':
        # ders talebi: giriş sayfasındaki kutu ve ?ders linki, 3 adımlı form, öğretmenin listesi, öğrenci düğmesi
        png = os.environ.get('TALPNG'); rol = os.environ.get('ROL', '')
        def cek(n):
            if png: dur(); pg.screenshot(path=png + n + '.png')
        def E(): return pg.inner_text('#talV .err')
        def ileri(): pg.click('#talV [data-tn]'); dur()
        def sec(ad, k): pg.click(f'#talV [data-ts="{ad}"][data-k="{k}"]')
        def sigar(ad):
            d = pg.evaluate("() => { const K = document.querySelector('.tlK').getBoundingClientRect(), y = document.querySelector('.tlY'), f = document.querySelector('.tlK footer'); return [y.scrollWidth <= y.clientWidth + 1, K.bottom <= innerHeight + 1, !f || f.getBoundingClientRect().bottom <= innerHeight, [...document.querySelectorAll('#talV button, #talV a.tlN')].filter(b => !b.hidden && (b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().height < 34)).map(b => b.textContent)]; }")
            assert d[:3] == [True] * 3 and not d[3], (ad, d)
        def doldur(yuz=False, ek=''):
            sec('mode', 'yuz' if yuz else 'online'); ileri(); assert 'yazın' in E()
            pg.fill('#tl_city', 'Örnekşehir' if yuz else 'Ankara')
            if yuz: pg.fill('#tl_area', 'Örnek Mahallesi')
            ileri(); assert 'sınıfını' in E(); sec('grade', '8'); sec('goal', 'lgs'); sigar('adım 1'); cek(ek + '1'); ileri()
            pg.fill('#tl_student', 'Deniz <b>Örnek</b>'); pg.fill('#tl_school', 'Atatürk Ortaokulu'); pg.fill('#tl_score', '165'); sec('reasons', 'temel'); ileri(); assert '100' in E()
            pg.fill('#tl_score', '65'); sec('reasons', 'temel'); ileri(); assert 'Neden' in E(); sec('reasons', 'temel'); sec('reasons', 'sinav'); sigar('adım 2'); cek(ek + '2'); ileri()
            pg.fill('#tl_parent', 'Örnek Veli'); pg.fill('#tl_phone', '0500 12'); ileri(); assert 'Telefon' in E(); pg.fill('#tl_phone', '+90 500 123 45 67'); ileri(); assert 'Doğum' in E()
            for y in ('85', '3000', '1800', 'abcd'): pg.fill('#tl_yil', y); ileri(); assert 'Doğum yılını' in E(), y
            pg.fill('#tl_yil', '1985'); ileri(); assert 'onay' in E(); dur(); assert pg.evaluate("(() => { const k = document.getElementById('tl_onay').getBoundingClientRect(), y = document.querySelector('.tlY').getBoundingClientRect(); return k.top >= y.top && k.bottom <= y.bottom; })()"), 'onay kutusu görünmüyor'
            sec('days', 'cmt'); sec('times', 'ogle'); pg.check('#talV [data-tonay]'); sigar('adım 3'); cek(ek + '3')
        gon = lambda: [x[1] for x in pg.evaluate('window.__tal') if x[0] == 'talep_gonder']
        def kucuk(link, ek=''):
            # 18 yaşından küçük tek başına gönderemez; yazdıkları durur, velisi kendi doğum yılıyla gönderir
            yil = pg.evaluate('new Date().getFullYear()'); soru = lambda: pg.inner_text('#talV label[for="tl_yil"]')
            assert soru() == 'Formu dolduran kişinin doğum yılı' and '18' not in pg.inner_text('#talV'), 'yaş sınırı önceden söylenmemeli: ' + soru()
            pg.evaluate("navigator.share = o => { window.__pay = o; return Promise.resolve(); }")
            for n, don in ((18, lambda: pg.click('#talV [data-tveli]')), (12, pg.go_back), (5, lambda: pg.click('#talV [data-tg]'))):
                pg.fill('#tl_yil', str(yil - n)); pg.check('#talV [data-tonay]'); ileri(); assert pg.inner_text('#talV h2') == 'Velinizle Birlikte Gönderin' and not gon(), ('küçük gönderebildi', n)
                sigar('veliyle'); cek(ek + 'k%d' % n); assert pg.is_visible('#talV [data-tvelig]') == bool(link), 'velime gönder düğmesi'
                assert ('kendi telefonundan' in pg.inner_text('#talV .tlA')) == bool(link)
                if link: pg.click('#talV [data-tvelig]'); dur(); o = pg.evaluate('window.__pay'); assert o['url'] == link and 'doldurur musun' in o['text'] and not any(x in json.dumps(o, ensure_ascii=False) for x in ('Deniz', 'Atatürk', '123 45')), o   # çocuğun yazdıkları bağlantıyla gitmez
                don(); dur(); assert soru() == 'Velinin doğum yılı' and pg.input_value('#tl_yil') == '' and not pg.is_checked('#talV [data-tonay]') and pg.input_value('#tl_parent') == 'Örnek Veli', ('veli ekranından dönüş', n)
                if n == 18: assert pg.evaluate("document.activeElement.id") == 'tl_yil'
            ileri(); assert 'Doğum' in E(); pg.fill('#tl_yil', str(yil - 19)); pg.check('#talV [data-tonay]')
        if rol == 'link':
            assert pg.is_visible('#talV') and 'KRC Matematik' in pg.inner_text('.tlH') and pg.evaluate("window.__tal[0][1].p_hedef.kod") == 'ab12cd34', 'linkle form açılmadı'
            doldur(); kucuk('https://krcmatematik.com/?ders=ab12cd34'); pg.click('#talV [data-tg]'); dur(); assert pg.input_value('#tl_student') == 'Deniz <b>Örnek</b>', 'geri dönünce bilgi silindi'
            ileri(); assert pg.is_checked('#talV [data-tonay]'); ileri(); dur(); assert 'Talebiniz ulaştı' in pg.inner_text('#talV') and '<b>Örnek</b>' in pg.inner_text('.tlOz'); sigar('son'); cek('4')
            assert str(pg.evaluate('new Date().getFullYear()') - 19) not in json.dumps(gon()), 'doğum yılı gönderildi'
            g = gon(); assert len(g) == 1 and g[0]['p_hedef'] == {'kod': 'ab12cd34'} and [g[0]['p'][k] for k in ('phone', 'reasons', 'days', 'times', 'score', 'mode', 'city', 'area')] == ['0500 123 45 67', ['temel', 'sinav'], ['cmt'], ['ogle'], '65', 'online', 'Ankara', ''], g
            pg.click('#talV [data-tson]'); dur(); assert not pg.is_visible('#talV') and pg.is_visible('#aTal') and 'ders' not in pg.url, pg.url
        elif rol == 'giris':
            assert pg.is_visible('#aTal'); cek('0'); pg.click('#aStart'); assert not pg.is_visible('#aTal'); pg.click('#aPickBk'); dur(); pg.click('#aTal'); dur(); pg.click('.ksK'); dur(); doldur(True, 'y'); h = [x[1]['p_hedef'] for x in pg.evaluate('window.__tal') if x[0] == 'talep_bilgi'][-1]; kucuk('https://krcmatematik.com/?ders' + ('=' + h['kod'] if h else ''), 'y')
            pg.evaluate('window.COK = 1'); ileri(); dur(); assert 'yarın' in E()
            for k in range(4): assert pg.is_visible('#talV'); pg.go_back(); dur()
            assert not pg.is_visible('#talV') and pg.is_visible('#aTal') and not pg.evaluate("document.getElementById('authV').inert"), 'geri tuşu'
        elif rol == 'ogrenci':
            assert pg.is_visible('#sProg [data-talep]'); cek('o0'); pg.click('#sProg [data-talep]'); dur(); cek('o1'); pg.click('[data-tsec="1"]'); dur()
            doldur(ek='o'); kucuk('', 'o'); ileri(); dur(); assert gon()[0]['p_hedef'] == {'ogretmen': 't2'}; pg.click('#talV [data-tson]'); dur(); assert not pg.is_visible('#talV') and pg.is_visible('#stuV') and 'iletildi' in pg.inner_text('#sProg .tlS')
        elif rol == 'veli':
            pg.click('#tabbar button[data-page="home"]'); dur(); assert pg.is_visible('#homeV [data-talep]') and not pg.query_selector('#homeV [data-taller]') and not pg.query_selector('#tabbar .nokta'); cek('v0')
            pg.click('#homeV [data-talep]'); dur(); pg.click('.ksK'); dur(); assert pg.is_visible('#talV .tlM')
        else:
            pg.click('#tabbar button[data-page="home"]'); dur(); k = '#homeV [data-taller]'; assert '2 yeni' in pg.inner_text(k) and pg.query_selector('#tabbar .nokta') and pg.evaluate("document.querySelector('#hFeed .hCard').hasAttribute('data-taller')"); cek('t0'); pg.click(k); dur()
            assert 'krcmatematik.com/?ders=ab12cd34' in pg.inner_text('#talV .tlL') and pg.locator('.tlKt').count() == 3 and pg.evaluate('window.__x === undefined'); sigar('liste'); cek('t1')
            assert pg.get_attribute('.tlKt a.tlN >> nth=0', 'href') == 'tel:+905001234567' and pg.get_attribute('.tlKt a.ys >> nth=0', 'href').startswith('https://wa.me/905001234567?text=')
            pg.click('.tlKt >> nth=0 >> [data-tdur="arandi"]'); dur(); assert '1 yeni' in pg.inner_text('#talV header'); pg.click('[data-tsuz="arandi"]'); dur(); assert pg.locator('.tlKt').count() == 1; pg.click('[data-tsuz="hepsi"]')
            pg.click('#talV summary'); dur(); pg.click('[data-tay="online"]'); pg.fill('#talSeh', 'Örnekşehir'); sigar('ayar'); cek('t2'); pg.click('[data-tkay]'); dur()
            u = [x[1] for x in pg.evaluate('window.__ups') if x[0] == 'programs' and 'ders_yuz' in x[1]][-1]; assert u['ders_online'] is False and u['ders_yuz'] is True and u['ders_sehir'] == 'Örnekşehir' and 'Yüz yüze (Örnekşehir)' in pg.inner_text('#talV summary'), u
            pg.on('dialog', lambda d: d.accept()); pg.click('.tlKt >> nth=2 >> [data-tsil]'); dur(); assert pg.locator('.tlKt').count() == 2
            pg.keyboard.press('Escape'); dur(); assert not pg.is_visible('#talV') and pg.is_visible('#homeV')
    elif MODE == 'kesfet':
        # Keşfet: liste, süzme, öğretmen seçip talep; öğretmenin başvurusu; sahibin onayı
        png = os.environ.get('TALPNG'); rol = os.environ.get('ROL', '')
        def cek(n):
            if png: dur(); pg.screenshot(path=png + n + '.png')
        def sigar(ad):
            d = pg.evaluate("() => { const K = document.querySelector('.tlK').getBoundingClientRect(), y = document.querySelector('.tlY'), f = document.querySelector('.tlK footer'); return [y.scrollWidth <= y.clientWidth + 1, K.bottom <= innerHeight + 1, !f || f.getBoundingClientRect().bottom <= innerHeight, [...document.querySelectorAll('#talV button, #talV a.tlN')].filter(b => !b.hidden && (b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().height < 34)).map(b => b.textContent)]; }")
            assert d[:3] == [True] * 3 and not d[3], (ad, d)
        kes = lambda: pg.evaluate('window.__kes'); T = lambda: pg.inner_text('#talV')
        def uyar(v):  # onaysız öğretmende iletişim adımında uyarı
            for a in ("[data-ts='mode'][data-k='online']", "[data-ts='grade'][data-k='8']", "[data-ts='goal'][data-k='lgs']"): pg.click(a) if pg.query_selector(a) else None
            pg.fill('#tl_city', 'Ankara'); pg.click('[data-tn]'); dur(); pg.fill('#tl_student', 'Deniz Örnek'); pg.fill('#tl_school', 'Okul'); pg.click('[data-ts="reasons"] >> nth=0'); pg.click('[data-tn]'); dur()
            assert (pg.query_selector('.ksU') is not None) == v, 'onaysız uyarısı'; sigar('uyarı'); cek('u' + str(int(v)))
            for k in range(2): pg.click('[data-tg]'); dur()
        if rol == 'giris':
            assert not pg.query_selector('#aKes') and pg.is_visible('#aTal'); cek('0'); pg.click('#aTal'); dur(); assert pg.locator('.ksK').count() == 3 and pg.evaluate('window.__x === undefined'); sigar('liste'); cek('1'); R = pg.evaluate("[...document.querySelectorAll('.ksF')].map(e => [e.textContent, e.style.backgroundImage.slice(0, 16)])"); assert R == [['', 'url("krc-logo.web'[:16]], ['İ', ''], ['', 'url("data:image/']], R
            assert '5–8. sınıf' in T() and '9, 10. sınıf, mezun' in T()
            pg.fill('[data-kq]', 'örnekşehir'); assert pg.locator('.ksK').count() == 1; pg.fill('[data-kq]', ''); pg.click('[data-kmod="yuz"]'); assert pg.locator('.ksK').count() == 2; pg.click('[data-kmod=""]'); pg.select_option('[data-ksin]', '9'); assert pg.locator('.ksK').count() == 1; pg.select_option('[data-ksin]', '')
            pg.click('.ksK >> nth=1'); dur(); assert pg.is_visible('#talV .tlM') and pg.evaluate("window.__tal.pop()[1].p_hedef.kod") == 'kod22222' and pg.get_attribute('.tlIg', 'href') == 'https://www.instagram.com/ornek.hoca/'; sigar('instagram'); assert pg.inner_text('.tlH span') == 'İ' and pg.inner_text('.tlH b') == 'İkinci Örnek (Matematik Öğretmeni)', pg.inner_text('.tlH b'); pg.click('[data-skog]'); dur(); assert 'İkinci Örnek' in pg.inner_text('#talV'); sigar('şikâyet'); cek('s'); pg.click('[data-skn="sahte"]'); pg.click('[data-skgon]'); dur(); assert pg.evaluate("(p => p.kind + p.kod + p.neden)(window.__sik.filter(x => x[0] === 'sikayet_gonder').pop()[1].p)") == 'ogretmenkod22222sahte'; pg.click('[data-skkapat]'); dur(); assert pg.is_visible('#talV .tlM'); cek('2'); uyar(True)
            pg.go_back(); dur(); assert pg.locator('.ksK').count() == 3, 'geri tuşu listeye dönmedi'; pg.go_back(); dur(); assert not pg.is_visible('#talV') and pg.is_visible('#aTal')
            pg.click('#aTal'); dur(); assert pg.locator('.ksO').count() == 1; pg.click('.ksK >> nth=0'); dur(); assert not pg.query_selector('.tlIg'); uyar(False); pg.click('[data-tg]'); dur(); pg.click('#ksL .tlS'); dur(); assert pg.evaluate("JSON.stringify(window.__tal.pop()[1].p_hedef)") == '{}'
        elif rol == 'tek':
            # liste boşken de önce öğretmen seçilir: KRC Matematik kartı
            pg.click('#aTal'); dur(); assert pg.locator('.ksK').count() == 1 and 'KRC Matematik' in T() and not pg.query_selector('#talV .tlM'); sigar('boş liste'); cek('t'); pg.click('.ksK'); dur(); assert pg.is_visible('#talV .tlM') and pg.evaluate("JSON.stringify(window.__tal.pop()[1].p_hedef)") == '{}'
            # öğretmen kaydı: ad ve Instagram zorunlu, hesaba yazılır; girişte bu alanlar yok
            for k in range(2): pg.go_back(); dur()
            pg.click('#aShow'); dur(); assert not pg.is_visible('#aN'); pg.click('#tUp'); assert pg.is_visible('#aN') and not pg.is_visible('#aI') and pg.locator('.rolP [aria-pressed="true"]').count() == 0; A = lambda: (pg.click('#aBtn'), dur(), pg.inner_text('#aErr'))[2]
            pg.fill('#aE', 'a@ornek.com'); pg.fill('#aP', 'deneme1'); pg.fill('#aP2', 'deneme1'); assert 'kim olduğunuzu' in A(); cek('k0'); pg.click('#rS'); assert not pg.is_visible('#aI'); pg.fill('#aN', 'Örnek Veli'); pg.check('#aKv'); assert pg.evaluate("document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.rolP button')].every(b => b.scrollWidth <= b.clientWidth)"), 'kayıt taştı'; cek('kv'); A(); assert pg.evaluate("JSON.stringify([window.__kayit.options.data.kind, window.__kayit.options.data.full_name, 'instagram' in window.__kayit.options.data])") == '["student","Örnek Veli",false]'; pg.evaluate('window.__kayit = null'); pg.click('#tUp'); pg.uncheck('#aKv'); pg.fill('#aN', ''); pg.click('#rT'); assert pg.is_visible('#aI'); assert 'Adınızı' in A(); pg.fill('#aN', 'Örnek Öğretmen'); assert 'Instagram' in A(); pg.fill('#aI', 'https://instagram.com/ornek.hoca?igsh=1'); assert 'KVKK' in A() and pg.evaluate('!window.__kayit'); cek('k'); pg.check('#aKv'); A()
            assert pg.evaluate("(d => d.full_name + '|' + d.instagram + '|' + d.kind)(window.__kayit.options.data)") == 'Örnek Öğretmen|ornek.hoca|undefined'
        elif rol == 'uye':
            # e-postayla kaydolan öğrenci / veli: Ödemeler ve Keşfet sorusu yok, ders talebi ve herkese açık kitaplık var
            pg.click('#tabbar button[data-page="home"]'); dur(); assert not pg.is_visible('#payTab') and not pg.query_selector('[data-kesgit]') and pg.is_visible('#homeV [data-talep]') and 'Zeynep' in pg.inner_text('#homeV') and 'Hocam' not in pg.inner_text('#homeV'), pg.inner_text('#homeV')[:200]; cek('u')
            pg.click('#homeV [data-talep]'); dur(); assert pg.locator('.ksK').count() == 3; pg.go_back(); dur()
            # başkasının dosyası seçilince ⋯ çıkar
            pg.click('#tabbar button[data-page="notes"]'); dur(); assert not pg.is_visible('#tAbar .rap'); S = pg.evaluate("(() => { const c = [...document.querySelectorAll('#notesL .post:not(.clone) .ncard[data-pid]')].map(c => c.dataset.pid); return c; })()"); 
            for k in pg.eval_on_selector_all('#nFeed .kl', 'e => e.map(x => x.dataset.kl)'):
                klasor(k)
                if pg.locator('#nFeed .ncard .ntag').count(): break
                pg.click('[data-klgeri]'); dur()
            pub = pg.evaluate("(() => { let r = null; for (const c of document.querySelectorAll('#notesL .ncard[data-pid]')) { c.click(); if (!document.querySelector('#tAbar .rap').hidden) { r = c.dataset.pid; break; } } return r; })()"); assert pub, 'şikâyet edilecek dosya yok'; assert pg.evaluate("document.querySelector('#tAbar [data-pa=\"edit\"]').hidden"); pg.evaluate("id => [...document.querySelectorAll('#notesL .post:not(.clone) .ncard')].find(c => c.dataset.pid === id).scrollIntoView({block:'center'})", pub); dur(); cek('f'); assert pg.evaluate("(() => { const b = document.querySelector('#tAbar .rap'), r = b.getBoundingClientRect(), t = document.querySelector('#tabbar').getBoundingClientRect(); return !b.offsetParent || (r.top >= 0 && r.right <= innerWidth && r.bottom <= t.top + 1) || innerWidth >= 1000 })()"), '⋯ taşıyor'; pg.evaluate("document.querySelector('#tAbar .rap').click()"); dur(); assert 'Dosyayı Şikâyet Et' in pg.inner_text('#talV'); pg.go_back(); dur(); assert not pg.is_visible('#talV') and pg.is_visible('#tabNotes')
        elif rol == 'ogrenci':
            pg.click('#sProg [data-talep]'); dur(); pg.click('[data-tsec="0"]'); dur(); assert pg.is_visible('[data-kdeg]'); sigar('değiştir'); cek('o'); pg.click('[data-kdeg]'); dur(); assert pg.locator('.ksK').count() == 3; pg.click('.ksK >> nth=0'); dur(); assert pg.is_visible('#talV .tlM')
            for k in range(2): pg.go_back(); dur()
            assert not pg.is_visible('#talV') and pg.is_visible('#stuV')
            pg.click('#sMore'); dur(); assert pg.is_visible('#sSil') and pg.is_visible('#sBil'); pg.click('#sSil'); dur(); assert 'Hesabımı Sil' in pg.inner_text('#talV') and 'bağlantınız' in pg.inner_text('#talV'); pg.go_back(); dur(); assert not pg.is_visible('#talV')
        else:
            pg.click('#tabbar button[data-page="home"]'); dur()
            if rol == 'sahip': assert '1 yeni öğretmen' in pg.inner_text('#homeV [data-taller]') and pg.query_selector('#tabbar .nokta')
            cek(rol + 'h'); rol == 'sahip' and (pg.click('[data-gbn]'), dur())   # iki bildirim: ikincisi düğmeyle gelir
            assert pg.is_visible('[data-kesgit]')
            if rol != 'sahip':
                pg.click('[data-kesgit]'); dur(); assert pg.is_visible('#ks_name'); pg.keyboard.press('Escape'); dur(); pg.keyboard.press('Escape'); dur(); assert not pg.is_visible('#talV'); pg.click('[data-kesgec]'); dur(); assert not pg.query_selector('[data-kesgit]')
            pg.click('#homeV [data-taller]'); dur(); sigar('kutu'); cek(rol + 'l')
            if rol == 'sahip':
                pg.click('[data-kesv]'); dur(); assert pg.locator('[data-kid]').count() == 2 and pg.get_attribute('[data-kid] a >> nth=0', 'href') == 'https://www.instagram.com/ornek.hoca/' and pg.evaluate('window.__x === undefined'); sigar('başvurular'); cek('sv')
                pg.click('[data-kid] >> nth=0 >> [data-kkar="onayli"]'); dur(); assert kes()[-1] == ['kesfet_karar', {'p_id': 'b1', 'p_durum': 'onayli'}] and not pg.query_selector('#talV header .tlR'); pg.on('dialog', lambda d: d.accept()); pg.click('[data-kid] >> nth=0 >> [data-kkar="red"]'); dur(); assert kes()[-1][1]['p_durum'] == 'red'
                pg.click('[data-tg]'); dur(); assert pg.is_visible('.tlL')
            else:
                assert not pg.query_selector('[data-kesv]'), 'başvurular başka öğretmene göründü'; pg.click('[data-kesb]'); dur(); K = lambda: (pg.click('[data-ksk]'), dur()); E = lambda: pg.inner_text('#talV .err')
                K(); assert 'Adınızı' in E(); pg.fill('#ks_name', 'Örnek Öğretmen'); K(); assert 'Instagram' in E(); pg.fill('#ks_ig', 'https://www.instagram.com/ornek.hoca/?hl=tr'); K(); assert 'sınıf' in E(); pg.click('[data-ksg="7"]'); pg.click('[data-ksg="8"]'); K(); assert 'şehri' in E(); pg.fill('#ks_seh', 'Örnekşehir'); pg.fill('#ks_bio', 'LGS matematik'); sigar('başvuru'); cek('b'); K(); dur()
                b = [x[1]['p'] for x in kes() if x[0] == 'kesfet_basvur']; assert b == [{'name': 'Örnek Öğretmen', 'instagram': 'ornek.hoca', 'grades': ['7', '8'], 'bio': 'LGS matematik'}], b
                assert 'görünüyorsunuz' in T() and pg.is_visible('.tlL'); cek('bs'); pg.click('[data-kesb]'); dur(); assert pg.input_value('#ks_ig') == 'ornek.hoca'; pg.uncheck('[data-kister]'); dur(); K(); dur(); assert kes()[-1][0] == 'kesfet_cik' and 'görünmek istiyorum' in T()
            pg.keyboard.press('Escape'); dur(); assert not pg.is_visible('#talV') and pg.is_visible('#homeV')
    elif MODE == 'tel':
        # öğrenci telefonu: numara biçimi, forma yazma, kutudaki simge, Ara / WhatsApp penceresi (veritabanına giden satır __ups'ta)
        src = SITE.parent.joinpath('app.js').read_text(encoding='utf-8'); a = src.index('function telYaz'); fn = src[a:src.index('\n}\n', a) + 2]; g = '0500 123 45 67'
        f = pg.evaluate("s => { const t = eval('(' + s + ')'); return ['', '0500 123 45 67', '5001234567', '+90 500 123 45 67', '00905001234567', '905001234567', '(0212) 123 45 67', '+49 151 23456789', '123', '0500 123 45 6', 'abc', '0500 123 45 678', '+90 500 123'].map(t); }", fn)
        assert f == ['', g, g, g, g, g, '0212 123 45 67', '+4915123456789', None, None, None, None, None], f
        pg.click('#tabbar button[data-page="prog"]'); dur(); png = os.environ.get('TELPNG')
        if os.environ.get('FULL'):
            # dolu günde herkeste numara varken üç düğme kutuya sığıyor, üst üste binmiyor; eşit boyda
            k = pg.evaluate("() => [...document.querySelectorAll('#tFeed > .post:not(.clone) .slot.hm')].map(s => { const S = s.getBoundingClientRect(), b = [...s.querySelectorAll('.mb')].map(e => e.getBoundingClientRect()); return [b.length, b.every(r => r.left >= S.left && r.right <= S.right && r.bottom <= S.bottom), b.every((r, i) => b.every((q, j) => i === j || r.right <= q.left + 0.5 || q.right <= r.left + 0.5 || r.bottom <= q.top + 0.5 || q.bottom <= r.top + 0.5)), Math.round(Math.min(...b.map(r => r.width))), Math.round(Math.min(...b.map(r => r.height)))]; })")
            print('telefon düğmeleri', k); pg.screenshot(path=png + '4.png') if png else None
            assert any(x[0] == 3 for x in k) and all(x[0] in (2, 3) and x[1] and x[2] and x[3] >= 20 and x[4] >= 22 for x in k), k
        else:
            kutu = '#tFeed > .post:not(.clone) .day.today .slot.f >> nth=0'; ad = pg.inner_text(kutu + ' >> .nm'); ups = "() => window.__ups.filter(x => x[0] === 'students').map(x => x[1]).pop()"
            def ac(): pg.click(kutu + ' >> .t'); pg.wait_for_selector('#scrim.open'); dur()
            def tel(): return pg.locator(kutu + ' >> [data-tel]').count()
            assert tel() == 0
            ac(); pg.fill('#edT2', '0500 12'); pg.click('#edF button[type=submit]'); assert pg.is_visible('#scrim.open') and 'Telefon' in pg.inner_text('#edE'), 'yanlış numara kabul edildi'
            pg.fill('#edT2', '+90 500 123 45 67'); pg.click('#edF button[type=submit]'); dur(); u = pg.evaluate(ups); assert u['phone'] == g and u['name'] == ad and tel() == 1, u
            if png: pg.wait_for_timeout(5500); pg.screenshot(path=png + '1.png')
            pg.click(kutu + ' >> [data-tel]'); dur(); assert pg.is_visible('#telScrim') and not pg.is_visible('#scrim')
            assert [pg.get_attribute('#telC', 'href'), pg.get_attribute('#telW', 'href'), pg.inner_text('#telN'), pg.inner_text('#telT')] == ['tel:+905001234567', 'https://wa.me/905001234567', g, ad]
            if png: pg.screenshot(path=png + '2.png')
            pg.keyboard.press('Escape'); dur(); assert not pg.is_visible('#telScrim')
            # aynı öğrencide numara gelir; başka ada geçince eski numara taşınmaz, yeni yazılan silinmez
            ac(); assert pg.input_value('#edT2') == g
            if png: pg.screenshot(path=png + '3.png')
            pg.fill('#edN', 'Yeni Öğrenci'); pg.press('#edN', 'Tab'); dur(); assert pg.input_value('#edT2') == '', 'önceki öğrencinin numarası taşındı'
            pg.fill('#edT2', '05009998877'); pg.fill('#edN', 'Yeni Öğrencim'); pg.press('#edN', 'Tab'); dur(); assert pg.input_value('#edT2') == '05009998877'
            pg.click('#edX2'); dur()
            # numara silinince simge kalkar, konu durur; yalnız numara varken "son ders" tarihi uydurulmaz
            assert u['date'] == '' or u['topic'] or u['hw'], u
            ac(); pg.fill('#edK', 'Kesirler'); pg.fill('#edT2', ''); pg.click('#edF button[type=submit]'); dur(); u = pg.evaluate(ups); assert u['phone'] == '' and u['topic'] == 'Kesirler' and tel() == 0, u
    elif MODE == 'yaz':
        pg.click('#tabbar button[data-page="notes"]'); dur()
        # üstteki + açık klasöre ekler: Yazılıya Hazırlık'ta “yaz”, 7. sınıfta 7, YKS'de o ders, sınıflar görünürken boş
        for k, g, fo in [('o|7', '7', None), ('y|AYT Matematik', 'y', 'AYT Matematik'), ('yaz', 'yaz', None)]:
            klasor(k); pg.click('#noteAdd'); dur(); esit(k + ' klasöründe seçili sınıf', pg.input_value('#ntG'), g)
            if fo: esit('seçili ders', pg.input_value('#ntFo'), fo)
            pg.click('#ntX'); dur(); pg.click('[data-klgeri]'); dur()
        pg.click('#noteAdd'); dur(); esit('klasör açık değilken', pg.input_value('#ntG'), ''); pg.click('#ntX'); dur()
        klasor('yaz'); pg.click('#noteAdd'); dur()
        print('ntG', pg.eval_on_selector('#ntG', 'e=>e.value'), 'foHidden', pg.eval_on_selector('#ntFo', 'e=>e.hidden'))
        pg.screenshot(path=str(OUT / 'yaz_dlg.png'))
        pg.fill('#ntL', 'drive.google.com/file/d/abc'); pg.fill('#ntB', '9. sınıf 1. dönem 1. yazılı')
        pg.click('#ntF button[type=submit]'); dur()
        pg.screenshot(path=str(OUT / 'yaz.png'))
    elif MODE == 'pdf':
        yol = pathlib.Path(os.environ['PDF']); boy = yol.stat().st_size; dolu = '#nFeed > .post:not(.clone) .ncard:has-text("%s")' % yol.stem
        pg.click('#tabbar button[data-page="notes"]'); klasor('yaz')
        assert pg.locator(dolu).count() == 0
        pg.click('#noteAdd'); pg.wait_for_selector('#ntScrim.open')
        # PDF olmayan dosya geri çevrilir
        pg.set_input_files('#ntFile', {'name': 'resim.png', 'mimeType': 'image/png', 'buffer': b'x'})
        olana("() => document.getElementById('ntE').textContent.includes('Sadece PDF')", 'PDF olmayan dosyaya uyarı')
        # seçilen PDF: adı yazılır, ilk sayfasından kapak çıkarılır (boş kâğıt değil)
        pg.set_input_files('#ntFile', str(yol))
        olana("() => { const i = document.getElementById('ntTh'); return !i.hidden && i.complete && i.naturalWidth > 100; }", 'kapak resmi', sure=20000)
        assert yol.name in pg.text_content('#ntFn') and pg.text_content('#ntE') == '', pg.text_content('#ntFn')
        renk = pg.evaluate("() => { const i = document.getElementById('ntTh'), c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let k = 0; k < d.length; k += 4) s.add(d[k] >> 5); return s.size; }")
        assert renk > 1, 'kapak resmi boş'
        pg.screenshot(path=str(OUT / 'pdf_dlg.png'))
        pg.click('#ntF button[type=submit]')
        olana("() => !document.getElementById('ntScrim').classList.contains('open')", 'kaydedince pencerenin kapanması')
        esit('hata yazısı', pg.text_content('#ntE'), ''); assert 'PDF yüklendi' in pg.text_content('#toastT')
        # dosya depoya, bilgisi veritabanına doğru gitti
        yuk = pg.evaluate('window.__yuk || []'); esit('depoya yüklenen', [x[1:] for x in yuk], [[yol.name, boy, 'application/pdf']])
        assert re.fullmatch(r'u1/[0-9a-f-]{36}\.pdf', yuk[0][0]), yuk
        n = [x[1] for x in pg.evaluate('window.__ins || []') if x[0] == 'notes']
        esit('kayıt', [{k: x.get(k) for k in ('user_id', 'file_path', 'file_name', 'file_size', 'topic', 'grade', 'share', 'link_url')} for x in n], [{'user_id': 'u1', 'file_path': yuk[0][0], 'file_name': yol.name, 'file_size': boy, 'topic': 'Yazılıya Hazırlık', 'grade': None, 'share': 'all', 'link_url': None}])
        assert str(n[0]['thumb']).startswith('data:image/')
        # kitaplıkta görünür, kapağıyla
        olana("ad => [...document.querySelectorAll('#nFeed > .post:not(.clone) .ncard')].some(c => c.textContent.includes(ad) && [...c.querySelectorAll('img')].some(i => i.complete && i.naturalWidth > 0))", 'yeni dosyanın kapağıyla kitaplığa gelmesi', yol.stem)
        pg.locator(dolu).first.scroll_into_view_if_needed(); assert pg.locator(dolu).first.is_visible()
        pg.screenshot(path=str(OUT / 'pdf.png')); print('pdf ok')
    elif MODE == 'dbl':
        pg.wait_for_timeout(500)
        el = pg.query_selector('#tFeed > .post:not(.clone) .slot.f:not(.done)')
        print('before', el.get_attribute('class'))
        el.dblclick(); pg.wait_for_timeout(250)
        pg.screenshot(path=str(OUT / 'dbl.png'))
        pg.wait_for_timeout(900)
        print('open editor?', pg.eval_on_selector('#scrim', 'e=>e.classList.contains("open")'), 'done count', len(pg.query_selector_all('#tFeed .slot.done')))
        pg.screenshot(path=str(OUT / 'dbl2.png'))
        pg.query_selector('#tFeed > .post:not(.clone) .slot.f').click(); pg.wait_for_timeout(600)
        print('single opens editor', pg.eval_on_selector('#scrim', 'e=>e.classList.contains("open")'))
    elif MODE == 'prof':
        pg.click('#moreB'); pg.wait_for_timeout(300); pg.click('#profB'); pg.wait_for_timeout(500)
        pg.screenshot(path=str(OUT / 'prof.png'))
    elif MODE == 'bars':
        def m(fid):
            return pg.evaluate("""id=>{const f=document.getElementById(id);if(!f)return null;const b=f.previousElementSibling.getBoundingClientRect(),d=f.querySelector('.post .day').getBoundingClientRect(),F=f.getBoundingClientRect();return [Math.round(b.left),Math.round(b.right),Math.round(d.left),Math.round(d.right),Math.round(F.left),Math.round(F.right)]}""", fid)
        pg.wait_for_timeout(400); print('tFeed', m('tFeed'))
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(500); print('nFeed', m('nFeed'))
        pg.click('#tabbar button[data-page="pay"]'); pg.wait_for_timeout(500); print('payFeed', m('payFeed'))
    elif MODE == 'tbar':
        # dosyaya dokununca sağdaki düğmeler: kaydet, düzenle; Programım'da görünmezler
        ad = pathlib.Path(os.environ['PDF']).stem; kart = '#nFeed .lpage[data-ac=yaz] .ncard:has-text("%s")' % ad; sv = "() => [...document.querySelectorAll('#nFeed > .post:not(.clone) .svl .ncard')].map(x => x.dataset.pid)"
        pg.click('#tabbar button[data-page="notes"]'); klasor('yaz'); pg.click('#noteAdd'); pg.wait_for_selector('#ntScrim.open')
        pg.set_input_files('#ntFile', os.environ['PDF']); olana("() => { const i = document.getElementById('ntTh'); return !i.hidden && i.naturalWidth > 100; }", 'kapak resmi', sure=20000)
        pg.click('#ntF button[type=submit]'); pg.wait_for_selector('#ntScrim', state='hidden')
        pg.wait_for_selector(kart)
        pg.click(kart); pid = pg.get_attribute(kart, 'data-pid'); esit('seçili dosya', sorted(set(pg.eval_on_selector_all('#notesL .ncard.sel', 'e => e.map(x => x.dataset.pid)'))), [pid])
        olana("() => { const b = document.getElementById('tAbar'), c = getComputedStyle(b); return c.visibility === 'visible' && !b.inert; }", 'yan düğmelerin görünmesi'); esit('yan düğmeler', pg.eval_on_selector_all('#tAbar [data-pa]', 'e => e.filter(x => x.offsetParent).map(x => x.dataset.pa)'), ['save', 'down', 'share', 'edit'])
        def sakli(): pg.click('[data-klgeri]'); dur(); klasor('sv')
        sakli(); esit('başta kaydedilen', pg.evaluate(sv), []); pg.click('[data-klgeri]'); dur(); klasor('yaz'); pg.click(kart); pg.click('#tAbar [data-pa=save]'); dur(); basili = pg.get_attribute('#tAbar [data-pa=save]', 'aria-pressed'); yazi = pg.text_content('#toastT'); sakli(); olana("id => { const s = [...document.querySelectorAll('#nFeed > .post:not(.clone) .svl .ncard')].map(x => x.dataset.pid); return s.length === 1 && s[0] === id; }", 'dosyanın Kaydedilenler’e girmesi', pid)
        esit('telefonda saklanan', pg.evaluate("JSON.parse(localStorage.getItem('krcSaved'))"), [pid]); assert 'Kaydedilenlere eklendi' in yazi and basili == 'true'; pg.click('#nFeed .svl .ncard'); pg.screenshot(path=str(OUT / 'tbar.png'))
        pg.click('#tAbar [data-pa=edit]'); pg.wait_for_selector('#ntScrim.open'); assert ad in pg.text_content('#ntFn') and pg.input_value('#ntG') == 'yaz', 'düzenleme penceresinde başka dosya var'; pg.click('#ntX'); pg.wait_for_selector('#ntScrim', state='hidden')
        pg.click('#tAbar [data-pa=save]'); olana("() => !document.querySelector('#nFeed > .post:not(.clone) .svl .ncard')", 'ikinci dokunuşta kayıttan çıkması'); esit('telefonda saklanan', pg.evaluate("JSON.parse(localStorage.getItem('krcSaved'))"), [])
        pg.click('#tabbar button[data-page="prog"]'); sekmede('prog'); assert not pg.is_visible('#tAbar'), 'Kitaplık düğmeleri Programım’da kaldı'; print('tbar ok')
    elif MODE == 'full':
        # beş dersli gün: hepsi kutunun içinde, üst üste binmeden, okunur ve dokunulur; hiçbir gün kutusundan taşmaz
        olana("() => document.fonts.status === 'loaded' && document.getElementById('tFeed').style.height && new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => ok(true))))", 'yazı tipinin gelip kutuların ölçülmesi')
        K = pg.evaluate("""() => { const P = document.querySelector('#tFeed > .post:not(.clone)'), g = P.querySelector('.day').getBoundingClientRect(), ic = (a, b) => a.left >= b.left - 1 && a.right <= b.right + 1 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1;
          return [...P.querySelectorAll('.slot.f')].map(s => { const r = s.getBoundingClientRect(), n = s.querySelector('.nm'), nr = n.getBoundingClientRect(), m = [...s.querySelectorAll('[data-mark]')].map(x => x.getBoundingClientRect());
            /* yazının ilk sözcüğü gerçekten okunuyor mu (“…” ile kesilen yerin dışında, satırının içinde) */
            const okunur = (sz, i) => { const k = s.querySelectorAll('.lb > span')[i], w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT); for (let t; t = w.nextNode();) { const y = t.data.indexOf(sz); if (y >= 0) { const q = document.createRange(); q.setStart(t, y); q.setEnd(t, y + sz.length); return ic(q.getBoundingClientRect(), k.getBoundingClientRect()); } } return false; };
            return {ad: n.textContent, saat: s.querySelector('.tc b').textContent, not: s.querySelector('.tc em').textContent, konu: okunur('Ondalık', 0), odev: okunur('66 max', 1), kutuda: ic(r, g), adSigar: ic(nr, r) && n.scrollWidth <= n.clientWidth + 1, yazi: parseFloat(getComputedStyle(n).fontSize) >= 11.5, dugme: m.length === 2 && m.every(x => ic(x, r) && x.width >= 24 && x.height >= 24), r: [r.left, r.top, r.right, r.bottom]}; }); }""")
        R = [x.pop('r') for x in K]
        esit('dersler', K, [{'ad': a, 'saat': t, 'not': '%d.sınıf' % (5 + i), 'konu': True, 'odev': True, 'kutuda': True, 'adSigar': True, 'yazi': True, 'dugme': True} for i, (a, t) in enumerate(zip(['Lina', 'Rüzgar', 'Özlem', 'Enes', 'Ada'], ['17:00', '17:50', '18:40', '19:30', '20:20']))])
        esit('üst üste binen kutular', [(i, j) for i in range(5) for j in range(i) if R[i][0] < R[j][2] - 1 and R[j][0] < R[i][2] - 1 and R[i][1] < R[j][3] - 1 and R[j][1] < R[i][3] - 1], [])
        esit('kutusundan taşan günler', pg.eval_on_selector_all('#tFeed > .post:not(.clone)', "e => { const h = document.getElementById('tFeed').clientHeight; return e.filter(p => { const d = p.querySelector('.day'); return p.scrollHeight > h + 1 || d.scrollHeight > d.clientHeight + 1; }).map(p => p.dataset.day); }"), [])
        pg.screenshot(path=str(OUT / 'full.png')); print('full ok')
    elif MODE == 'tabs':
        # sekmeler arasında gezinince yalnız istenen sayfa açılır; yan düğmeler yalnız Programım'da ve hep aynı yerdedir
        YER = "() => { const b = document.querySelector('#todayV .abar'), r = b.getBoundingClientRect(); return b.offsetParent || r.width ? [r.left, r.top, r.right, r.bottom].map(Math.round) : null; }"
        def yer(ne, bek): olana("b => JSON.stringify((%s)()) === JSON.stringify(b)" % YER, ne, bek)
        sekmede('prog', 'başta'); pg.wait_for_function("() => { const y = JSON.stringify((%s)()); const e = window.__yer === y; window.__yer = y; return e && y !== 'null'; }" % YER, polling=250); ilk = pg.evaluate(YER)
        assert ilk[2] <= 400 and ilk[0] >= 300 and ilk[3] <= pg.evaluate("document.getElementById('tabbar').getBoundingClientRect().top"), ilk; esit('yan düğmeler', pg.eval_on_selector_all('#todayV .abar [data-act]', 'e => e.filter(x => x.offsetParent).map(x => x.dataset.act)'), ['hide', 'hours', 'share', 'notif'])
        pg.evaluate("() => { const f = document.getElementById('tFeed'), g = [...f.children].filter(x => !x.classList.contains('clone'))[2]; f.scrollTo({top: g.offsetTop - f.offsetTop}); }"); durdu('tFeed', 2, 'kaydırınca'); yer('kaydırınca yan düğmelerin yerinde durması', ilk)
        for t in ['notes', 'prog', 'pay', 'prog', 'home', 'kos', 'prog', 'oyun', 'notes', 'pay', 'prog']:
            pg.evaluate(bekle.KOSAC) if t == 'kos' else pg.click('#tabbar button[data-page="%s"]' % t); sekmede(t, 'tıklayınca')
            if t == 'prog': yer('Programım’a dönünce yan düğmelerin aynı yerde olması', ilk); durdu('tFeed', 2, 'Programım’a dönünce bakılan gün')
            else: esit(t + ' sayfasında Programım düğmeleri', pg.evaluate("() => { const r = document.querySelector('#todayV .abar').getBoundingClientRect(); return r.width * r.height; }"), 0)
        pg.screenshot(path=str(OUT / 'tabs.png')); print('tabs ok')
    elif MODE == 'lpost':
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(700)
        print(pg.evaluate("(()=>{const f=document.getElementById('nFeed'),p=f.children[0],po=document.querySelector('#alRaf');const fr=f.getBoundingClientRect(),pr=po.getBoundingClientRect();return {feedBottom:Math.round(fr.bottom),posterBottom:Math.round(pr.bottom),postH:p.scrollHeight,feedH:f.clientHeight,tab:Math.round(document.querySelector('#tabbar').getBoundingClientRect().top)}})()"))
        pg.screenshot(path=str(OUT / 'lpost.png'))
    elif MODE == 'gest':
        # fare tekerleği: her çevirişte tam bir sayfa, ileri ve geri; ikinci sayfaya atlamaz
        for tab, fid in [('prog', 'tFeed'), ('pay', 'payFeed')]:
            pg.click('#tabbar button[data-page="%s"]' % tab); sekmede(tab); durdu(fid, 0, tab); pg.wait_for_timeout(400)   # sayfanın kayarak gelmesi bitsin
            k = pg.evaluate("id => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }", fid); pg.mouse.move(*k)
            for dy, i, ne in [(400, 1, 'aşağı'), (-400, 0, 'yukarı')]:
                pg.mouse.wheel(0, dy); durdu(fid, i, '%s tekerlek %s' % (tab, ne)); pg.wait_for_timeout(700); esit('%s: tekerlekten sonra durduğu sayfa' % tab, pg.evaluate(DURAN, fid), i)   # kendiliğinden devam etmediği ancak süre geçince anlaşılır
        print('gest ok')
    elif MODE == 'fgrid':
        # sınıfa yüklenen PDF'in kapağı telefonda saklanır; uygulama yeniden açılınca sunucudan istenmeden görünür
        ad = pathlib.Path(os.environ['PDF']).stem; pg.click('#tabbar button[data-page="notes"]'); pg.click('#noteAdd'); pg.wait_for_selector('#ntScrim.open')
        pg.select_option('#ntG', '5'); pg.set_input_files('#ntFile', os.environ['PDF']); olana("() => { const i = document.getElementById('ntTh'); return !i.hidden && i.naturalWidth > 100; }", 'kapak resmi', sure=20000)
        pg.evaluate("document.querySelector('#ntF button[type=submit]').click()"); pg.wait_for_selector('#ntScrim', state='hidden')
        n = [x[1] for x in pg.evaluate('window.__ins || []') if x[0] == 'notes']; assert len(n) == 1 and n[0]['grade'] == 5, n; n = n[0]
        olana("([id, dosya]) => { try { const c = JSON.parse(localStorage.getItem('krcThumbs'))[id]; return !!dosya && c.f === dosya && c.t.startsWith('data:image/'); } catch (e) { return false; } }", 'kapağın telefonda saklanması', [n['id'], n['file_path']])
        esit('kapaklar program verisinin içine yazıldı mı', pg.evaluate("(localStorage.getItem('krcCache') || '').includes('data:image')"), False)   # yer kaplar, program verisi sığmaz olur
        # yeniden açılış: sunucu dosyayı kapaksız döndürür
        pg.add_init_script('window.VERI = {notes: %s}' % json.dumps([dict({k: n.get(k) for k in NOTES[0]}, id=n['id'], created_at='2026-12-20T10:00:00Z')] + NOTES)); pg.reload(); pg.wait_for_selector('#appV:not([hidden])')
        pg.evaluate("(document.getElementById('splash') || { click() {} }).click()")
        pg.click('#tabbar button[data-page="notes"]'); klasor('o|5'); sinif = '#nFeed .lpage[data-ac="o|5"]'
        esit('5. sınıfın dosyaları', sorted(pg.eval_on_selector_all(sinif + ' .ncard', 'e => e.map(x => x.dataset.id)')), sorted([n['id'], 'a5'])); pg.screenshot(path=str(OUT / 'fgrid1.png'))
        olana("([s, id]) => { const i = document.querySelector(s + ' .ncard[data-id=\"' + id + '\"] img'); return i && i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().width > 20; }", 'yeniden açılınca kapağın görünmesi', [sinif, n['id']]); pg.screenshot(path=str(OUT / 'fgrid2.png')); print('fgrid ok')
    elif MODE == 'home':
        pg.click('#tabbar button[data-page="notes"]'); dur()
        pg.screenshot(path=str(OUT / 'home.png'))
        # sınıf düğmeleri: 15 tane (sınıfsız dosya olduğu için “Genel” de var); yazı düğmeden, düğme kutudan taşmıyor, parmakla rahat dokunulur
        k = pg.evaluate("() => { const o = [], K = document.querySelector('#nFeed .day').getBoundingClientRect(); document.querySelectorAll('#nFeed .kl').forEach(e => { const r = e.getBoundingClientRect(); let y = 0; e.querySelectorAll('b,small').forEach(s => { const g = document.createRange(); g.selectNodeContents(s); const q = g.getBoundingClientRect(); y = Math.max(y, q.right - r.right, r.left - q.left, q.bottom - r.bottom, r.top - q.top); }); o.push([e.getAttribute('aria-label'), Math.round(y * 10) / 10, Math.round(Math.min(r.width, r.height)), r.left >= K.left && r.right <= K.right && r.bottom <= K.bottom]); }); return o; }")
        pop = pg.evaluate("() => { const c = document.createElement('canvas').getContext('2d'), w = f => { c.font = '20px ' + f; return c.measureText('Kaydedilenler').width; }; return w('Poppins, monospace') !== w('monospace'); }")
        print('düğmeler', k); esit('adlar', [x[0] for x in k], ['Yazılıya Hazırlık', 'Kaydedilenler', 'Genel', '5. Sınıf', '6. Sınıf', '7. Sınıf', '8. Sınıf · LGS', '9. Sınıf', '10. Sınıf', '11. Sınıf', '12. Sınıf', 'TYT Matematik', 'TYT-AYT Geometri', 'AYT Matematik', 'YKS Denemeleri']); assert all(x[2] >= 44 and x[3] for x in k) and (not pop or all(x[1] <= 0.6 for x in k)), k
        gor = lambda: pg.evaluate("() => getComputedStyle(document.getElementById('tAbar')).visibility"); assert gor() == 'hidden', 'sınıflarda yan düğmeler görünüyor'
        klasor('o|7'); esit('7. sınıf', [pg.text_content('#nFeed h2'), 'Henüz dosya yok' in pg.text_content('#nFeed .blank'), pg.evaluate("document.activeElement.matches('[data-klgeri]')")], ['7. Sınıf', True, False]); assert gor() == 'hidden', 'boş klasörde yan düğmeler görünüyor'
        pg.click('[data-klgeri]'); dur(); esit('geri dönünce', pg.locator('#nFeed .kl').count(), 15)
        # klavyeyle gezerken odak kaybolmaz: Enter klasörü açar, ‹ Geri'ye geçer; dönünce aynı sınıfta kalır
        pg.focus('#nFeed .kl[data-kl="o|7"]'); pg.keyboard.press('Enter'); dur(); assert pg.evaluate("document.activeElement.matches('[data-klgeri]')"); pg.keyboard.press('Enter'); dur(); esit('klavyeyle geri dönünce', pg.evaluate('document.activeElement.dataset.kl'), 'o|7')
        klasor('o|8'); esit('8. sınıfın dosyaları', pg.eval_on_selector_all('#nFeed .ncard', 'e => e.map(x => x.dataset.id)'), ['a2', 'a1']); assert not pg.locator('#nFeed details').count(), 'sınıfta tema klasörü var'
        assert gor() == 'visible', 'dosya varken yan düğmeler yok'
        # telefonun geri tuşu da klasörü kapatır, uygulamada kalınır; başka sekmeye gidip gelince klasör açık durur
        pg.click('#tabbar button[data-page="prog"]'); dur(); pg.click('#tabbar button[data-page="notes"]'); dur(); esit('sekmeden dönünce', pg.text_content('#nFeed h2'), '8. Sınıf · LGS')
        pg.go_back(); dur(); esit('telefonun geri tuşu', [pg.locator('#nFeed .kl').count(), pg.is_visible('#tabNotes')], [15, True]); pg.screenshot(path=str(OUT / 'home2.png'))
    elif MODE == 'offline':
        # şerit gerçekten görünüyor mu: ekranın içinde, yazısı okunuyor, üstünü kapatan yok
        serit = lambda: pg.evaluate("() => { const b = document.getElementById('offBar'); if (!b || !b.checkVisibility({opacityProperty: true, visibilityProperty: true})) return ''; const r = b.getBoundingClientRect(), pe = b.style.pointerEvents; b.style.pointerEvents = 'auto'; const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); b.style.pointerEvents = pe; return r.width > 100 && r.height > 20 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && (e === b || b.contains(e)) ? b.textContent : ''; }")
        sira = lambda: pg.evaluate("JSON.parse(localStorage.getItem('krcQueue') || '[]')"); giden = lambda: [x[1] for x in pg.evaluate('window.__ups || []') if x[0] == 'lesson_marks']
        ders = '#tFeed > .post:not(.clone) .slot.f'; kod = pg.get_attribute(ders + ' >> nth=0', 'data-k'); gun = pg.evaluate("() => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); }")
        esit('internet varken şerit', serit(), ''); assert not sira() and not giden()
        pg.context.set_offline(True); pg.evaluate("dispatchEvent(new Event('offline'))")
        olana("() => { const b = document.getElementById('offBar'); return b && !b.hidden; }", 'internet yok uyarısı')
        assert 'İnternet bağlantısı yok' in serit(), serit() or 'şerit görünmüyor'
        pg.screenshot(path=str(OUT / 'offline.png'))
        # internet yokken ✓: ekranda işaretlenir, telefonda sıraya girer, kullanıcıya söylenir, sunucuya gitmez
        pg.click(ders + ' >> nth=0 >> [data-mark="done"]')
        olana("() => JSON.parse(localStorage.getItem('krcQueue') || '[]').length === 1", '✓ işaretinin sıraya alınması')
        esit('sıradaki kayıt', [[o['t'], o['a'], {k: o['row'].get(k) for k in ('user_id', 'd', 'k', 'sid', 'name', 'status')}] for o in sira()], [['lesson_marks', 'upsert', {'user_id': 'u1', 'd': gun, 'k': kod, 'sid': 's-ela', 'name': 'Ela', 'status': 'done'}]])
        olana("() => /İnternet yok · 1 değişiklik/.test(document.getElementById('offBar').textContent)", 'şeritte bekleyen sayısı'); assert '1 değişiklik telefonda bekliyor' in serit()
        esit('işaretli dersler', pg.eval_on_selector_all(ders + '.done', 'e => e.map(x => x.dataset.k)'), [kod]); esit('internet yokken sunucuya giden', giden(), [])
        pg.screenshot(path=str(OUT / 'offline2.png'))
        # internet gelince: kayıt bir kez gider, sıra boşalır, uyarı kalkar, işaret yerinde kalır
        pg.context.set_offline(False); pg.evaluate("dispatchEvent(new Event('online'))")
        olana("() => JSON.parse(localStorage.getItem('krcQueue') || '[]').length === 0 && document.getElementById('offBar').hidden", 'sıranın boşalıp uyarının kalkması')
        esit('sunucuya giden', [{k: x.get(k) for k in ('user_id', 'd', 'k', 'sid', 'name', 'status')} for x in giden()], [{'user_id': 'u1', 'd': gun, 'k': kod, 'sid': 's-ela', 'name': 'Ela', 'status': 'done'}])
        esit('internet gelince şerit', serit(), ''); print('offline ok')
    elif MODE == 'fuzz':
        # bozuk ve zararlı kayıtlar: hepsi düz yazı olarak görünür, hiçbiri çalışmaz, ekran bozulmaz
        kutular = []; pg.on('dialog', lambda d: (kutular.append(d.message), d.dismiss()))
        pg.evaluate("window.open = u => { (window.__ac = window.__ac || []).push(String(u)); return null; }")
        KOTU, UZUN, EMO = '<img src=x onerror=window.__x=1>', 'Çok Uzun Bir İsim Soyisim Deneme Öğrencisi Abcdefghijklmn', '😀 Ali'
        def temiz(yer):
            pg.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)"); pg.wait_for_timeout(250)   # açılan resim ve betiklerin çalışması için süre
            esit(yer + ': sayfaya giren zararlı öğe', pg.evaluate("() => [...document.querySelectorAll('[onerror],[onload],img[src=\"x\"],a[href^=\"javascript:\" i],[src^=\"javascript:\" i],#appV script')].map(e => e.outerHTML.slice(0, 90))"), [])
            esit(yer + ': çalışan kod', [pg.evaluate('window.__x || 0'), kutular], [0, []])
            esit(yer + ': yana taşma', pg.evaluate('document.scrollingElement.scrollWidth <= innerWidth'), True)
        # Programım: üç ders de kendi adıyla
        esit('dersler', pg.eval_on_selector_all('#tFeed > .post:not(.clone) .slot.f .nm', 'e => e.map(x => x.textContent)'), [KOTU, UZUN, EMO]); assert 'q <b>bold</b>' in pg.text_content('#tFeed > .post:not(.clone) .slot.f >> nth=0')
        esit('kutusundan taşan ad', pg.eval_on_selector_all('#tFeed > .post:not(.clone) .slot.f', 'e => e.filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.textContent.slice(0, 40))'), []); temiz('Programım'); pg.screenshot(path=str(OUT / 'fuzz1.png'))
        # ders penceresi: ad kutusunda olduğu gibi
        pg.click('#tFeed > .post:not(.clone) .slot.f >> nth=0 >> .nm'); pg.wait_for_selector('#scrim.open'); esit('ders penceresindeki ad', pg.input_value('#edN'), KOTU); temiz('ders penceresi'); pg.click('#edX2'); pg.wait_for_selector('#scrim', state='hidden')
        # Kitaplık: iki dosya da görünür; “javascript:” bağlantısı düğme olmaz, dokununca açılmaz
        pg.click('#tabbar button[data-page="notes"]'); temiz('Kitaplık'); k = pg.locator('#nFeed .ncard')
        for kl, i in (('g', 'f1'), ('o|7', 'f2')):
            klasor(kl); esit(kl + ' klasöründeki dosya', pg.eval_on_selector_all('#nFeed .ncard', 'e => e.map(x => x.dataset.id)'), [i]); assert i == 'f1' or '<b>x</b>' in pg.text_content('#nFeed'), 'dosya adı düz yazı değil'
            k.first.evaluate('e => e.click()'); temiz('dosyaya dokununca'); pg.click('[data-klgeri]'); dur()
        temiz('klasörlerden sonra'); esit('açılan zararlı adres', [u for u in pg.evaluate('window.__ac || []') if 'javascript' in u.lower()], []); pg.screenshot(path=str(OUT / 'fuzz2.png'))
        # Ödemeler ve Ana Sayfa
        pg.click('#tabbar button[data-page="pay"]'); pg.wait_for_selector('#payFeed > .post:not(.clone)'); esit('ödeme kutuları', sorted(pg.eval_on_selector_all('#payFeed > .post:not(.clone) .ph > b', 'e => e.map(x => x.textContent)')), sorted([KOTU, UZUN, EMO, 'Ela'])); temiz('Ödemeler')   # Ela: ücreti kayıtlı, dersi olmayan öğrenci
        pg.click('#tabbar button[data-page="home"]'); pg.wait_for_selector('#hFeed .day'); assert KOTU in pg.get_attribute('#hFeed .gO', 'aria-label') and KOTU[:12] in pg.text_content('#hFeed .g2'), pg.text_content('#hFeed .g2'); temiz('Ana Sayfa'); print('fuzz ok')
    elif MODE == 'sikayet':
        # sade menü, şikâyet / sorun bildirme, gelen bildirimler, hesap silme
        rol = os.environ.get('ROL', ''); T = lambda: pg.inner_text('#talV'); son = lambda ad: [x[1] for x in pg.evaluate('window.__sik || []') if x[0] == ad]
        cek = lambda ad: pg.screenshot(path=str(OUT / f'sik_{rol or "o"}_{ad}.png'))
        def dolas():
            pg.click('#moreB'); dur(); d = pg.evaluate("[...document.querySelectorAll('#mnA .ghost')].filter(e => e.offsetParent).map(e => e.innerText.trim())"); cek('menu'); pg.click('#ayarB'); dur(); cek('ayar')
            assert pg.is_visible('#menuScrim .mnY a[href="kullanim-sartlari.html"]') and not pg.is_visible('#mnA') and pg.is_visible('#mnB') and pg.is_visible('#bakB'); pg.click('#mnG'); assert pg.is_visible('#mnA'); pg.click('#ayarB'); return d
        if rol == 'sahip':
            pg.click('#tabbar button[data-page="home"]'); dur(); assert '3 yeni' in pg.inner_text('[data-sikler]'); cek('ana'); dolas(); assert not pg.is_visible('#silB') and 'Gelen Bildirimler (3 yeni)' in pg.inner_text('#bilB')
            pg.click('#bilB'); dur(); assert pg.locator('[data-skid]').count() == 3 and '<img' in T() and not pg.evaluate('window.__x||0'); cek('liste')
            pg.on('dialog', lambda d: d.accept()); pg.click('[data-skid="r1"] [data-skk="kaldirildi"]'); dur(); assert son('sikayet_karar')[-1] == {'p_id': 'r1', 'p_durum': 'kaldirildi'} and pg.is_visible('[data-skid="r1"] >> text=Yeniden Yayınla'); assert pg.locator('[data-skid="r3"] [data-skk]').count() == 1
        else:
            d = dolas(); assert 5 <= len(d) <= 6, d
            pg.click('#bilB'); dur(); assert not pg.is_visible('#menuScrim .sheet'); pg.click('[data-skgon]'); assert 'neden seçin' in T(); pg.click('[data-skn="calismiyor"]'); pg.fill('#skNot', 'Deneme <b>not</b>'); cek('sorun'); pg.click('[data-skgon]'); dur(); assert 'ulaştı' in T() and {k: v for k, v in son('sikayet_gonder')[-1]['p'].items() if v is not None} == {'kind': 'sorun', 'neden': 'calismiyor', 'aciklama': 'Deneme <b>not</b>'}; pg.click('[data-skkapat]'); dur(); assert not pg.is_visible('#talV')
            pg.click('#moreB'); pg.click('#ayarB'); pg.click('#silB'); dur(); assert pg.is_disabled('[data-sksil]'); pg.fill('#skOnay', 'evet'); assert pg.is_disabled('[data-sksil]'); pg.fill('#skOnay', 'sil'); assert pg.is_enabled('[data-sksil]'); cek('sil')
            pg.go_back(); dur(); assert not pg.is_visible('#talV') and not son('hesabimi_sil')
            pg.click('#moreB'); pg.click('#ayarB'); pg.click('#silB'); dur(); pg.fill('#skOnay', 'SİL'); pg.click('[data-sksil]'); dur(); assert pg.evaluate('window.__rm') == [['u1/a.pdf']] and son('hesabimi_sil') == [{'p_onay': 'SIL'}] and not pg.is_visible('#talV')
        print('sikayet ok')
    elif MODE == 'bak':
        # yedek dosyası: sunucudaki her kayıt, bütün alanlarıyla dosyada olmalı
        pg.click('#moreB'); pg.click('#ayarB')
        with pg.expect_download() as dl: pg.click('#bakB')
        j = json.loads(pathlib.Path(dl.value.path()).read_text(encoding='utf-8')); bugun = pg.evaluate("() => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); }")
        esit('dosya adı', dl.value.suggested_filename, 'krc-yedek-%s.json' % bugun); esit('uygulama', j['uygulama'], 'KRC Matematik'); assert j['tarih'][:10] == pg.evaluate('new Date().toISOString().slice(0, 10)'), j['tarih']
        esit('yedekteki bölümler', sorted(j), sorted(['uygulama', 'tarih', 'saatler', 'dersler', 'ogrenciler', 'ucretler', 'odemeler', 'isaretler', 'ders_duzeltme', 'kitaplik']))
        esit('saatler', j['saatler'], VERI['programs'][0]['hours'])
        esit('dersler', j['dersler'], {x['k']: {k: x[k] for k in ('name', 'online', 'note')} for x in VERI['slots']})
        esit('öğrenciler', j['ogrenciler'], {x['sid']: {k: x[k] for k in ('name', 'date', 'topic', 'hw', 'hw_done', 'phone')} for x in VERI['students']})
        esit('ücretler', j['ucretler'], {x['sid']: {'name': x['name'], 'monthly': x['monthly'] or 0, 'per': x['per_lesson'], 'pesin': x['pay_mode'] == 'pesin', 'bas': x.get('pesin_bas'), 'ara': x.get('pesin_ara')} for x in VERI['fees']})
        esit('ödemeler', sorted(j['odemeler'], key=lambda x: x['id']), VERI['payments']); esit('ödeme toplamı', sum(x['amount'] for x in j['odemeler']), 8750)
        esit('işaretler', j['isaretler'], {x['d'] + '|' + x['k']: {k: x[k] for k in ('sid', 'name', 'status')} for x in VERI['lesson_marks']})
        esit('ders düzeltmeleri', j['ders_duzeltme'], {x['sid'] + '|' + x['month']: x['extra'] for x in VERI['lesson_adjust']})
        esit('kitaplık', j['kitaplik'], NOTES)   # kapak resimleri dosyayı şişirmesin diye yedeğe girmez
        assert 'Yedek dosyası indirildi' in pg.text_content('#toastT') and not pg.is_visible('#menuScrim .sheet'); print('bak ok')
    elif MODE == 'perf':
        print('perf', pg.evaluate("(()=>{const n=performance.getEntriesByType('navigation')[0];return {dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd)}})()"))
        print('render ms', pg.evaluate("(()=>{const t=performance.now();for(let i=0;i<10;i++){document.querySelector('#tabbar button[data-page=notes]').click();document.querySelector('#tabbar button[data-page=prog]').click();}return Math.round((performance.now()-t)/10)})()"))
        print('dom nodes', pg.evaluate("document.getElementsByTagName('*').length"))
    elif MODE == 'teachwin':
        # telefonda öğrenci bağlantısı kayıtlı olsa da öğretmen hesabı açıkken öğretmenin programı gelir
        pg.wait_for_selector('#appV:not([hidden])'); esit('görünen ekranlar', pg.evaluate("['appV', 'stuV', 'authV', 'pubV', 'tabbar', 'sTabbar'].filter(i => document.getElementById(i).offsetParent || document.getElementById(i).getClientRects().length)"), ['appV', 'tabbar'])
        esit('öğretmenin dersleri', pg.eval_on_selector_all('#tFeed > .post:not(.clone) .slot.f .nm', 'e => e.map(x => x.textContent)'), ['Ela', 'Kerem'])
        esit('adres', pg.url, 'http://local.test/'); esit('kayıtlı öğrenci bağlantısı', pg.evaluate("JSON.parse(localStorage.getItem('krcTokens'))"), ['abcd1234efgh5678']); print('teachwin ok')
    elif MODE == 'sessdrop':
        dur()
        pg.context.set_offline(True); pg.evaluate("dispatchEvent(new Event('offline'))")
        pg.evaluate("window.__authcb && window.__authcb('SIGNED_OUT', null)"); dur()
        print('teacher still', pg.is_visible('#appV'), 'auth', pg.is_visible('#authV'), 'cache', pg.evaluate("!!localStorage.getItem('krcCache')"))
        pg.context.set_offline(False)
        pg.click('#moreB'); dur(); assert pg.locator('#mnA .ghost:visible').count() <= 7; pg.click('#outB'); pg.evaluate("window.__authcb('SIGNED_OUT', null)"); dur()
        print('after real logout auth', pg.is_visible('#authV'), 'cache', pg.evaluate("!!localStorage.getItem('krcCache')"))
    elif MODE == 'libfeed':
        # her dosya doğru klasörde ve hiçbiri kayıp değil; klasörler tek tek açılır
        pg.click('#tabbar button[data-page="notes"]'); dur(); yer = {}
        for k in pg.eval_on_selector_all('#nFeed .kl', 'e => e.map(x => x.dataset.kl)'):
            klasor(k); d = pg.eval_on_selector_all('#nFeed .ncard', 'e => e.map(x => x.dataset.id)'); ad = pg.text_content('#nFeed h2'); esit('klasörde raf', pg.is_visible('#alRaf'), True)
            if d: yer[ad] = d
            pg.click('[data-klgeri]'); dur()
        esit('dosyaların yeri', yer, {'5. Sınıf': ['a5'], '8. Sınıf · LGS': ['a2', 'a1'], '12. Sınıf': ['a3'], 'Genel': ['a4']}); pg.screenshot(path=str(OUT / 'lib1.png'))
        # arama her klasörde arar; silinince sınıflar geri gelir
        pg.fill('#nq', 'kesirler'); dur(); esit('arama', pg.eval_on_selector_all('#notesL .ncard', 'e => e.map(x => x.dataset.id)'), ['a5']); pg.fill('#nq', ''); dur(); esit('arama silinince', pg.locator('#nFeed .kl').count(), 15)
        print('libfeed ok')
    elif MODE == 'icb':
        pg.click('#icB'); pg.wait_for_timeout(800)
        print('icL:', pg.text_content('#icL'), '| wa:', pg.get_attribute('#icWa','href')[:80])
        pg.screenshot(path=str(OUT / 'icb.png'))
        pg.click('#icX'); pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(300); pg.click('#noteAdd'); pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / 'note_dlg.png'))
    elif MODE == 'anon':
        print('anonBar', pg.is_visible('#anonBar'), 'payTab', pg.is_visible('#payTab'), 'who', pg.text_content('#who'))
        pg.screenshot(path=str(OUT / 'anon_prog.png'))
        # e-posta ekleme: yalnız ana sayfada kart, her sekmede ⋯ menüsünde
        for t in ('prog', 'kos', 'notes'): pg.evaluate(bekle.KOSAC) if t == 'kos' else pg.click('#tabbar button[data-page="%s"]' % t); dur(); assert not pg.is_visible('#anonBar')
        pg.click('#moreB'); dur(); assert pg.is_visible('#epM'); pg.click('#menuX'); dur()
        pg.click('#tabbar button[data-page="home"]'); dur(); assert pg.is_visible('#anonBar')
        pg.click('#anonBar'); dur(); pg.fill('#anE', 'a@b.co'); pg.click('#anBtn'); dur()
        print('ok', pg.text_content('#anOk')[:30])
        pg.screenshot(path=str(OUT / 'anon_sheet.png'))
        assert pg.is_visible('#anonBar') and (pg.is_visible('#payTab') == (os.environ['ANON'] != 'student'))
    elif MODE == 'guestgone':
        # boş misafir hesabı sunucuda silindi: oturum yenilenemez → aynı türde yeni misafir sessizce açılır; e-postalı hesapta giriş ekranı
        pg.evaluate("window.__anon=null; window.__authcb('SIGNED_OUT', null)"); pg.wait_for_timeout(1900)   # süre gerekli: kayıtlı hesapta kendiliğinden misafir hesabı açılmadığı ancak böyle görülür
        pg.evaluate("window.__authcb('SIGNED_OUT', null)"); dur()
        an = pg.evaluate('JSON.stringify(window.__anon)'); auth = pg.is_visible('#authV')
        print('anon', an, 'auth', auth)
        if os.environ.get('ANON'): assert an and os.environ['ANON'] in an and not auth
        else: assert an == 'null' and auth
    elif MODE == 'start':
        pg.screenshot(path=str(OUT / 'start0.png'))
        pg.click('#aStart'); dur(); pg.screenshot(path=str(OUT / 'start1.png'))
        assert not pg.query_selector('#aPick [data-kind="parent"]') and 'Veli' in pg.text_content('#aPick [data-kind="student"]')
        pg.click('#aPick [data-kind="student"]'); dur()
        print('anon opts', pg.evaluate('JSON.stringify(window.__anon)')[:80])
        assert 'student' in pg.evaluate('JSON.stringify(window.__anon)')
    elif MODE == 'pay':
        pg.click('#tabbar button[data-page="pay"]'); dur()
        pg.fill('.post:not(.clone) .ppage .pfee', '600'); pg.keyboard.press('Enter'); dur()
        print('fee', pg.input_value('.post:not(.clone) .ppage .pfee'))
        pg.fill('.post:not(.clone) .ppage .pdone', '4'); pg.keyboard.press('Enter'); dur()
        print('done', pg.input_value('.post:not(.clone) .ppage .pdone'), pg.text_content('.post:not(.clone) .ppage .pr.big'))
        assert '2.400' in pg.text_content('.post:not(.clone) .ppage .pr.big')
        pg.fill('.post:not(.clone) .ppage .pamt', '1500'); pg.click('.post:not(.clone) .ppage [data-padd]'); dur()
        print('lines', pg.locator('.post:not(.clone) .ppage .pyl2').count(), pg.text_content('.post:not(.clone) .ppage .pyl2'))
        # ödeme alınınca ders sayacı sıfırlanır, ödemeye ders notu yazılır, eksik ödeme sonraki döneme kalan olarak geçer
        rs = (pg.input_value('.post:not(.clone) .ppage .pdone'), pg.text_content('.post:not(.clone) .ppage .pr.big'), pg.text_content('.post:not(.clone) .ppage'))
        print('reset', rs[0], rs[1], 'kalan' in rs[2].lower())
        # 4 ders × 600 = 2.400; 1.500 ödendi → 3 ders ödendi sayılmaz: 1.500/600 → kalan 900 = 1 ders + 300 ₺
        assert rs[0] == '1' and '900' in rs[1] and '3 ders' in pg.text_content('.post:not(.clone) .ppage .pyl2') and '(' not in pg.text_content('.post:not(.clone) .ppage .pyl2') and 'Önceki ödemeden kalan' in rs[2]
        pg.click('.post:not(.clone) .ppage [data-pedit]'); dur(); pg.fill('.post:not(.clone) .ppage .peamt', '1200'); pg.click('.post:not(.clone) .ppage [data-psave]'); dur()
        print('edited', pg.text_content('.post:not(.clone) .ppage .pyl2'))
        pg.screenshot(path=str(OUT / 'pay.png'))
        print('edited sayaç', pg.input_value('.post:not(.clone) .ppage .pdone'), pg.text_content('.post:not(.clone) .ppage .pr.big'))
        assert '1.200' in pg.text_content('.post:not(.clone) .ppage .pyl2') and '2 ders' in pg.text_content('.post:not(.clone) .ppage .pyl2') and pg.input_value('.post:not(.clone) .ppage .pdone') == '2' and '1.200' in pg.text_content('.post:not(.clone) .ppage .pr.big')
        pg.click('.post:not(.clone) .ppage [data-pdel]'); dur()
        print('after del', pg.locator('.post:not(.clone) .ppage .pyl2').count(), pg.input_value('.post:not(.clone) .ppage .pdone'))
        assert pg.locator('.post:not(.clone) .ppage .pyl2').count() == 0 and pg.input_value('.post:not(.clone) .ppage .pdone') == '4'
        soru = []; pg.once('dialog', lambda d: (soru.append(d.message), d.accept()))   # ödenmemiş ders varken sorar; Tamam = ödendi
        pg.click('.post:not(.clone) .ppage [data-pmode="pesin"]'); dur(); assert len(soru) == 1 and 'ödenmemiş 4 ders (₺2.400)' in soru[0], soru
        print('pesin', pg.text_content('.post:not(.clone) .ppage .chip'), pg.text_content('.post:not(.clone) .ppage .pr.big'))
        pg.screenshot(path=str(OUT / 'pay_pesin.png'))
        assert ('Peşin' in pg.text_content('.post:not(.clone) .ppage .chip') or 'Ders yok' in pg.text_content('.post:not(.clone) .ppage .chip')) and pg.locator('.post:not(.clone) .ppage >> nth=0 >> .addp').count() == 0
    elif MODE == 'invcode':
        # marka adı girilmemiş yeni öğretmen: "krc-matematik" kodları alınmış olsa da bir kod alabilmeli
        dur()
        pg.evaluate("() => document.getElementById('icB').click()"); dur()
        l = pg.text_content('#icL'); t = pg.evaluate('window.__codeTries || 0'); print('invcode', l, 'krc denemesi', t)
        assert '?bos=ogretmen-' in l and t == 0, l
    elif MODE == 'theme':
        # gece/gündüz düğmesi: tema değişir, saklanır, yenileyince kalır; veli hesabında Ödemeler yok
        bg = lambda: pg.evaluate("() => [document.documentElement.dataset.theme || 'auto', getComputedStyle(document.body).backgroundColor, document.querySelector('#menuScrim .thT').getAttribute('aria-label')]")
        a = bg(); pg.evaluate("() => document.querySelector('#menuScrim .thT').click()"); dur(); b = bg()
        pg.reload(); dur(); c = bg()
        pg.evaluate("() => document.querySelector('#menuScrim .thT').click()"); dur(); d = bg()
        print('theme', a, b, c, d)
        exp1 = 'dark' if os.environ.get('CS') != 'dark' else 'light'
        assert b[0] == exp1 and c[0] == exp1 and b[1] != a[1] and d[0] != exp1 and b[2] != a[2]
    elif MODE == 'parentpay':
        dur()
        hid = pg.evaluate("() => [document.getElementById('payTab').hidden, document.getElementById('tabbar').classList.contains('two'), !!document.querySelector('#hFeed [data-go=pay]')]")
        print('parentpay', hid); assert hid == [True, True, False]
    elif MODE == 'kos':
        # Koş: sekmesi yok, Ana Sayfa kutusundan açılır; sınav sayaçları ve zamanlayıcı (başlat → kutuda süre, duraklat, sıfırla, kronometre)
        assert not pg.query_selector('#tabbar [data-page=kos]'); pg.evaluate(bekle.KOSAC); dur(); assert pg.is_visible('#tabKos') and pg.get_attribute('#tabbar [aria-current]', 'data-page') == 'home'
        ex = pg.evaluate("() => [...document.querySelectorAll('#kFeed .kEx')].map(e => e.querySelector('b').textContent + ':' + e.querySelector('.kDays').textContent)")
        print('kos sınavlar', ex); assert len(ex) == 2 and all(x.split(':')[1].isdigit() for x in ex)
        pg.screenshot(path=str(OUT / ('kos_%dx%d_%s.png' % (pg.viewport_size['width'], pg.viewport_size['height'], os.environ.get('CS', 'light')))))
        pg.click('#kFeed [data-ka="start"]'); pg.clock.fast_forward(2300); dur()
        t1 = pg.text_content('#kFeed .kTime'); print('kos çalışıyor', t1); assert t1 < '25:00'
        # ‹ Geri ve telefonun geri tuşu Ana Sayfa'ya döndürür; kutu kaldırılmış olsa da çalışan sayaç orada görünür
        pg.click('[data-kosgeri]'); dur(); assert pg.is_visible('#tabHome'); lab = pg.text_content('#hFeed [data-ev=kos] .kTime'); assert lab < '25:00', lab
        pg.click('[data-evac]'); dur(); pg.click('[data-evsil=kos]'); dur(); pg.click('[data-evbit]'); dur(); assert 'çalışıyor' in pg.text_content('#hFeed [data-ev=kos]')
        pg.click('#hFeed [data-ev=kos]'); dur(); pg.go_back(); dur(); assert pg.is_visible('#tabHome'); pg.click('#hFeed [data-ev=kos]'); dur()
        pg.click('#kFeed [data-ka="pause"]'); dur(); a = pg.text_content('#kFeed .kTime'); dur(); b = pg.text_content('#kFeed .kTime'); print('duraklat', a, b); assert a == b
        pg.click('#kFeed [data-ka="reset"]'); dur(); assert pg.text_content('#kFeed .kTime') == '25:00'
        pg.click('#kFeed [data-km="sure"]'); dur(); pg.click('#kFeed [data-kq="10"]'); dur(); assert pg.text_content('#kFeed .kTime') == '10:00'
        pg.click('#kFeed [data-km="kron"]'); dur(); pg.click('#kFeed [data-ka="start"]'); pg.clock.fast_forward(2200); dur(); k = pg.text_content('#kFeed .kTime'); print('kronometre', k); assert k >= '00:02'
        pg.click('#kFeed [data-ka="pause"]'); pg.click('#kFeed [data-ka="reset"]'); dur(); pg.click('[data-kosgeri]'); dur(); assert not pg.query_selector('#hFeed [data-ev=kos]'), 'sayaç durunca kaldırılan kutu gitmedi'
    elif MODE == 'duzen':
        # Ana Sayfa kutuları: basılı tutunca düzenleme; kaldırma, ekleme, sürükleyerek ve oklarla sıralama; seçim hesaba gider, yeniden açılınca durur
        import time as _t; cdp = pg.context.new_cdp_session(pg); dok = lambda tur, x=None, y=None: cdp.send('Input.dispatchTouchEvent', {'type': tur, 'touchPoints': [] if x is None else [{'x': x, 'y': y}]})
        kutu = lambda: pg.eval_on_selector_all('#hFeed .gA, #hFeed .gH', 'e => e.map(x => x.dataset.ev)'); sira = lambda: pg.eval_on_selector_all('.evL li', 'e => e.map(x => x.dataset.k)')
        pg.click('#tabbar button[data-page="home"]'); dur(); esit('başta', kutu(), ['bugun', 'pay', 'talep'])
        r = pg.locator('#hFeed [data-ev=bugun]').bounding_box(); x, y = r['x'] + r['width'] / 2, r['y'] + r['height'] * .6
        dok('touchStart', x, y); dok('touchEnd'); dur(); assert pg.is_visible('#tabProg'), 'kısa dokunma sayfayı açmadı'; pg.click('#tabbar button[data-page="home"]'); dur()
        dok('touchStart', x, y); [(dok('touchMove', x, y + i * 6), _t.sleep(.08)) for i in range(1, 9)]; dok('touchEnd'); dur(); assert not pg.query_selector('.evL'), 'kaydırırken düzenleme açıldı'
        dok('touchStart', x, y); pg.wait_for_selector('.evL'); dok('touchEnd'); dur(); assert pg.is_visible('.evL') and pg.is_visible('#tabHome'), 'parmak kalkınca düzenleme kapandı'; esit('düzenlemede', sira(), ['bugun', 'pay', 'talep']); pg.screenshot(path=str(OUT / 'duzen1.png'))
        def sur(k, dy):
            r = pg.locator('[data-evt=%s]' % k).bounding_box(); x, y = r['x'] + 22, r['y'] + 22; dok('touchStart', x, y)
            for i in range(1, 11): dok('touchMove', x, y + dy * i / 10); _t.sleep(.03)
            t = pg.evaluate("() => { const r = document.querySelector('.tut').getBoundingClientRect(); return r.top + r.height / 2; }"); assert abs(t - y - dy) <= 3, ('satır parmağı izlemiyor', t, y + dy); dok('touchEnd'); dur(); pg.wait_for_timeout(500)   # hızlı sürüklemeden hemen sonraki dokunmayı Chrome saymaz
        # iletki hep en üsttedir, tutamağı yoktur; halkalar onun üstüne çıkamaz
        assert not pg.query_selector('[data-evt=bugun]'); pg.click('[data-evekle=oyun]'); dur(); esit('eklenen', sira(), ['bugun', 'pay', 'talep', 'oyun'])
        sur('pay', 62); esit('bir aşağı', sira(), ['bugun', 'talep', 'pay', 'oyun']); esit('sürükleyince saklanan', pg.evaluate('JSON.parse(localStorage.krcEv).o'), ['bugun', 'talep', 'pay', 'oyun']); sur('talep', 210); esit('en alta', sira(), ['bugun', 'pay', 'oyun', 'talep']); sur('talep', -260); esit('en üste', sira(), ['bugun', 'talep', 'pay', 'oyun'])
        pg.focus('[data-evt=talep]'); pg.keyboard.press('ArrowUp'); dur(); esit('iletkinin üstüne çıkmaz', sira(), ['bugun', 'talep', 'pay', 'oyun']); pg.keyboard.press('ArrowDown'); dur(); esit('ok tuşuyla', sira(), ['bugun', 'pay', 'talep', 'oyun']); esit('odak', pg.evaluate('document.activeElement.dataset.evt'), 'talep')
        pg.click('[data-evsil=talep]'); dur(); pg.click('[data-evekle=kos]'); dur(); pg.click('[data-evbit]'); dur(); esit('bitince', kutu(), ['bugun', 'pay', 'oyun', 'kos']); pg.screenshot(path=str(OUT / 'duzen2.png'))
        esit('telefonda saklanan', pg.evaluate("JSON.parse(localStorage.krcEv).o"), ['bugun', 'pay', 'oyun', 'kos'])
        esit('hesaba giden', pg.evaluate('window.__hg').pop()['ev']['o'], ['bugun', 'pay', 'oyun', 'kos'])
        pg.reload(); pg.wait_for_selector('#appV:not([hidden])')
        pg.evaluate("(document.getElementById('splash') || { click() {} }).click()"); pg.wait_for_selector('#splash', state='detached'); dur()
        pg.click('#tabbar button[data-page="home"]'); dur(); esit('yeniden açılınca', kutu(), ['bugun', 'pay', 'oyun', 'kos'])
        # iletki kaldırılıp yeniden eklenince yine en üste gelir (ekranlara sığması: iletki_test.py)
        pg.click('[data-evac]'); dur(); pg.click('[data-evsil=bugun]'); dur(); pg.click('[data-evekle=bugun]'); dur(); pg.click('[data-evbit]'); dur(); esit('iletki yine üstte', kutu(), ['bugun', 'pay', 'oyun', 'kos'])
        # hepsi kaldırılabilir; o zaman da eklemenin yolu görünür
        pg.click('[data-evac]'); dur()
        for k in sira(): pg.click('[data-evsil=%s]' % k); dur()
        pg.click('[data-evbit]'); dur(); esit('hepsi kaldırılınca', [kutu(), pg.is_visible('.gG [data-evac]') and pg.text_content('.gG [data-evac]')], [[], '+ Ana Sayfaya Ekle']); print('duzen ok')
    elif MODE == 'isaret':
        # ✓ kutunun sol altında, ✕ sağ altında ve kutudan taşmıyor; renkler eski tarayıcıda da çalışsın diye light-dark() yok
        for f in ('app.css', 'oyun/oyun.css'): assert 'light-dark(' not in (SITE.parent / f).read_text().replace('light-dark() bilmeyen', ''), f
        pg.click('#tabbar button[data-page="prog"]'); dur()
        r = pg.evaluate("() => [...document.querySelectorAll('#tFeed > .post:not(.clone) .slot.hm')].map(s => { const q = s.getBoundingClientRect(), a = s.querySelector('.mb.ok').getBoundingClientRect(), b = s.querySelector('.mb.no').getBoundingClientRect(); return [a.left - q.left, q.right - b.right, q.bottom - a.bottom, q.bottom - b.bottom, b.left - a.right, s.scrollWidth - s.clientWidth].map(Math.round); })")
        print('işaretler', r); assert r and all(2 <= x[0] <= 14 and 2 <= x[1] <= 14 and 2 <= x[2] <= 14 and x[2] == x[3] and x[4] >= 2 and x[5] <= 1 for x in r)
        c = pg.evaluate("() => { document.documentElement.dataset.theme = 'dark'; const f = () => getComputedStyle(document.querySelector('#tFeed .day h2')).color, d = f(); document.documentElement.dataset.theme = 'light'; return [d, f()]; }"); print('başlık yazısı', c); assert c == ['rgb(246, 238, 228)', 'rgb(27, 31, 42)']
    elif MODE == 'tur':
        vw = pg.viewport_size; ek = '%dx%d_%s' % (vw['width'], vw['height'], os.environ.get('CS', 'light'))
        ic = lambda: pg.evaluate("() => { const k = document.querySelector('.turK').getBoundingClientRect(), i = document.querySelector('.turI').getBoundingClientRect(), y = document.querySelector('#tur').classList.contains('yok'); return [k.left >= 0 && k.top >= 0 && k.right <= innerWidth + 1 && k.bottom <= innerHeight + 1, y, Math.max(0, Math.min(k.bottom, i.bottom) - Math.max(k.top, i.top)) * Math.max(0, Math.min(k.right, i.right) - Math.max(k.left, i.left)) / Math.max(1, i.width * i.height)]; }")
        pg.wait_for_selector('#tur.sor', timeout=15000); dur(); assert 'Ali Hoca' in pg.text_content('.turK') and ic()[0]; pg.screenshot(path=str(OUT / ('tur_0_%s.png' % ek)))
        pg.click('[data-t="bas"]'); top = 0
        while pg.query_selector('#tur'):
            top += 1; dur(); r = ic(); print('adım', top, pg.text_content('.turY b'), r); pg.screenshot(path=str(OUT / ('tur_%d_%s.png' % (top, ek))))
            bas = pg.text_content('.turY b')
            assert r[0] and r[2] < 0.62 and (not r[1] or (os.environ.get('EMPTY') and bas == 'Ders bitince')), 'balon dışarıda, hedefsiz ya da hedefi örtüyor'
            # ışığın ortasında gerçekten anlatılan şey mi var
            sec = {'Sekmeler': '#tabbar', 'Haftanın günleri': '.day', 'Ders ekle': '.slot', 'Çalışma ekle': '.slot', 'Ders bitince': '.mk', 'Çalıştınız mı?': '.mk', 'Çark': '#moreB'}.get(bas)
            if sec and not r[1]: assert pg.evaluate("s => { const t = document.querySelector('#tur'), i = t.querySelector('.turI').getBoundingClientRect(); t.style.pointerEvents = 'none'; const k = t.querySelector('.turK'); k.style.pointerEvents = 'none'; const e = document.elementFromPoint((i.left + i.right) / 2, (i.top + i.bottom) / 2); t.style.pointerEvents = k.style.pointerEvents = ''; return !!(e && e.closest(s)); }", sec), ('ışık yanlış yerde', bas)
            pg.click('.turB .btn:not(.sec)'); dur(); assert top < 9
        assert top >= (3 if os.environ.get('EMPTY') else 5) and pg.evaluate("JSON.parse(localStorage.krcTur).d") == 1
        for i, k in enumerate(['notes', 'kos', 'oyun', 'pay']):
            if k != 'kos' and not pg.is_visible('#tabbar button[data-page="%s"]' % k): continue
            pg.evaluate(bekle.KOSAC) if k == 'kos' else pg.click('#tabbar button[data-page="%s"]' % k); pg.wait_for_selector('#tur', timeout=15000); dur(); r = ic(); print('ipucu', k, r); pg.screenshot(path=str(OUT / ('tur_i%d_%s.png' % (i, ek)))); assert r[0] and not r[1]
            pg.click('.turB .btn'); dur(); assert not pg.query_selector('#tur')
        pg.evaluate(bekle.KOSAC); pg.wait_for_timeout(2600); assert not pg.query_selector('#tur'), 'ipucu ikinci kez çıktı'
        # menüden yeniden aç, telefonun geri tuşu kapatır
        pg.click('#moreB'); dur(); pg.click('#menuScrim [data-tur]'); dur(); assert pg.is_visible('.turK') and pg.is_visible('#tabProg')
        pg.go_back(); dur(); assert not pg.query_selector('#tur') and pg.is_visible('#appV')
        # “Şimdi Değil” deyince bir daha ne tur ne ipucu
        pg.evaluate("localStorage.removeItem('krcTur')"); pg.reload(); dur()
        pg.evaluate("(document.getElementById('splash') || { click() {} }).click()"); dur()
        pg.wait_for_selector('#tur.sor', timeout=15000); pg.click('[data-t="gec"]'); dur()
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(2600); assert not pg.query_selector('#tur')
    elif MODE == 'oyun':
        # Oyunlarım: sekme açılınca dosyalar iner, liste gelir, oyun açılır, ✕ ve geri tuşu adım adım döner
        bt = pg.query_selector_all('#tabbar button'); say = [b.text_content().strip() for b in bt if b.is_visible()]; print('sekmeler', say); assert 'Oyunlarım' in say and say.index('Oyunlarım') == 2 and 'Koş' not in say
        assert not re.search(r'(src|href)="oyun/', SITE.read_text(encoding='utf-8')), 'oyun dosyaları açılışı bekletiyor'   # açılış ekranı kapanmadan hiçbirinin istenmediği: harita_test.py
        pg.click('#tabbar button[data-page="oyun"]'); pg.wait_for_selector('#oyL [data-oy]', timeout=15000); dur()
        for g, liste in [(5, 0), (6, 0), (7, 0), (8, 0), (8, 1), (7, 1), (6, 1), (5, 1), (8, 0)]:   # önce harita, sonra ☰ ile liste
            if pg.query_selector('#oyL .hrt') is None or liste:
                if bool(liste) == bool(pg.query_selector('#oyL .hrt')): pg.click('#oyL [data-oyv]'); dur()
            pg.click('#oyL [data-oyg="%d"]' % g); dur(); assert bool(pg.query_selector('#oyL .hrt')) == (not liste), 'görünüm değişmedi'
            c = pg.evaluate("() => [document.querySelectorAll('#oyL [data-oy]').length, document.querySelectorAll('#oyL .oyTm').length, document.querySelectorAll('#oyL [data-oyp]').length]"); print(g, 'liste' if liste else 'harita', 'oyun, tema, kupa', c); assert c[0] >= 18 and c[1] >= 8 and c[2] == c[1] - 1   # son ada Bursluluk: kupası yok
            bol = pg.evaluate("""() => { const o = [], R = document.createRange(); document.querySelectorAll('#oyL [data-oy] b, #oyL [data-oy] small, #oyL .oyTm, #oyL .mcU, #oyL .oyKac').forEach(e => { const W = document.createTreeWalker(e, 4); let n; while ((n = W.nextNode())) for (const m of n.data.matchAll(/[^\\s-]+/g)) { R.setStart(n, m.index); R.setEnd(n, m.index + m[0].length); if (new Set([...R.getClientRects()].map(r => Math.round(r.top))).size > 1) o.push(m[0]); } }); return o; }""")
            pop = pg.evaluate("() => { const c = document.createElement('canvas').getContext('2d'), w = f => { c.font = '20px ' + f; return c.measureText('Bölen Balonları').width; }; return w('Poppins, monospace') !== w('monospace'); }")
            assert not bol or not pop, ('ortasından bölünen kelime', g, bol)   # Poppins yoksa (GitHub) yedek yazı daha geniş, ölçülmez
            pg.screenshot(path=str(OUT / ('oyun_%d%s_%dx%d_%s.png' % (g, 'l' if liste else '', pg.viewport_size['width'], pg.viewport_size['height'], os.environ.get('CS', 'light')))))
        pg.evaluate("() => { document.querySelector('.oypage').scrollTop = 400; }"); sc = pg.evaluate("() => document.querySelector('.oypage').scrollTop")
        pg.evaluate("() => document.querySelector('[data-oy=\"g8-kapat\"]').click()"); dur(); assert pg.evaluate("() => KRCOyun._t.scr") == 'intro'
        pg.click('.oyLv[data-lv="0"]'); dur(); assert pg.evaluate("() => KRCOyun._t.scr") == 'play'
        pg.click('.oyPlay [data-o="x"]'); dur(); assert pg.evaluate("() => KRCOyun._t.scr") == 'intro'
        pg.go_back(); dur(); assert pg.query_selector('.oyPlay') is None and pg.is_visible('#oyL')
        assert abs(pg.evaluate("() => document.querySelector('.oypage').scrollTop") - sc) < 3, 'liste yerinden oynadı'
        pg.click('#tabbar button[data-page="home"]'); dur(); pg.click('#tabbar button[data-page="oyun"]'); dur(); assert pg.query_selector_all('#oyL [data-oy]')
        # ana sayfa: son oynanan oyun kartı; dokununca o oyunun girişi açılır
        pg.evaluate(bekle.KUTU, 'oyun'); dur(); t = pg.text_content('#homeV [data-oyac]'); print('son oyun', ' '.join(t.split())); assert 'Üçgeni Kapat' in t and '/9' in t
        pg.screenshot(path=str(OUT / ('sonoyun_%dx%d_%s.png' % (pg.viewport_size['width'], pg.viewport_size['height'], os.environ.get('CS', 'light')))))
        pg.click('#homeV [data-oyac]'); dur(); assert pg.evaluate("() => KRCOyun._t.scr + KRCOyun._t.G.id") == 'introg8-kapat'
        pg.go_back(); dur(); assert pg.is_visible('#oyL') and pg.query_selector('.oyPlay') is None
    elif MODE == 'paypesin':
        # dersi ✓ işaretle → Ödemeler'de sayaç 1; ödeme al → sayaç 0, notta ders tarihi; ödemeden sonra yeni ders → sayaç 1
        pg.click('#tabbar button[data-page="prog"]'); dur()
        nm = pg.evaluate("() => { const sl = [...document.querySelectorAll('#tFeed > .post:not(.clone) .slot.f')].find(x => x.getBoundingClientRect().height && x.getBoundingClientRect().top >= 0 && x.querySelector('.mb.ok') && x.querySelector('.nm')); window.__sl = sl; return sl.querySelector('.nm').textContent.trim(); }")
        pg.evaluate("() => window.__sl.querySelector('.mb.ok').click()"); dur()
        pg.click('#tabbar button[data-page="pay"]'); dur()
        sel = pg.evaluate("n => { const s = [...document.querySelectorAll('#payFeed > .post:not(.clone) .ppage')].find(x => x.dataset.name === n); return s ? s.closest('.post').dataset.day : null; }", nm)
        print('payreset öğrenci', nm, sel)
        card = '#payFeed > .post:not(.clone)[data-day="%s"] .ppage' % sel
        pg.evaluate("c => { const e = document.querySelector(c).closest('.post'); const f = document.getElementById('payFeed'); f.style.scrollBehavior = 'auto'; f.scrollTop = e.offsetTop - f.offsetTop; }", card); dur()
        pg.fill(card + ' .pfee', '500'); pg.keyboard.press('Enter'); dur()
        soru = []; pg.once('dialog', lambda d: (soru.append(d.message), d.accept()))   # ödenmemiş ders varken sorar; Tamam = ödendi
        pg.click(card + ' [data-pmode="pesin"]'); dur(); assert len(soru) == 1 and 'ödenmemiş 1 ders (₺500)' in soru[0], soru
        txt = pg.text_content(card); print('paypesin', ' '.join(txt.split())[:260])
        pg.screenshot(path=str(OUT / 'paypesin.png'))
        import re as _re; assert 'otomatik' in txt and _re.search(r'₺500 · \d{1,2} Ara', txt) and 'dersi' in txt and pg.locator(card + ' [data-padd]').count() == 0
    elif MODE == 'payreset':
        # dersi ✓ işaretle → Ödemeler'de sayaç 1; ödeme al → sayaç 0, notta ders tarihi; ödemeden sonra yeni ders → sayaç 1
        pg.click('#tabbar button[data-page="prog"]'); dur()
        nm = pg.evaluate("() => { const sl = [...document.querySelectorAll('#tFeed > .post:not(.clone) .slot.f')].find(x => x.getBoundingClientRect().height && x.getBoundingClientRect().top >= 0 && x.querySelector('.mb.ok') && x.querySelector('.nm')); window.__sl = sl; return sl.querySelector('.nm').textContent.trim(); }")
        pg.evaluate("() => window.__sl.querySelector('.mb.ok').click()"); dur()
        pg.click('#tabbar button[data-page="pay"]'); dur()
        sel = pg.evaluate("n => { const s = [...document.querySelectorAll('#payFeed > .post:not(.clone) .ppage')].find(x => x.dataset.name === n); return s ? s.closest('.post').dataset.day : null; }", nm)
        print('payreset öğrenci', nm, sel)
        card = '#payFeed > .post:not(.clone)[data-day="%s"] .ppage' % sel
        pg.evaluate("c => { const e = document.querySelector(c).closest('.post'); const f = document.getElementById('payFeed'); f.style.scrollBehavior = 'auto'; f.scrollTop = e.offsetTop - f.offsetTop; }", card); dur()
        pg.fill(card + ' .pfee', '500'); pg.keyboard.press('Enter'); dur()
        c0 = pg.input_value(card + ' .pdone'); b0 = pg.text_content(card + ' .pr.big')
        pg.fill(card + ' .pamt', b0.split('₺')[-1].replace('.', '')); pg.click(card + ' [data-padd]'); dur()
        c1 = pg.input_value(card + ' .pdone'); note = pg.text_content(card + ' .pyl2'); b1 = pg.text_content(card + ' .pr.big'); t = pg.text_content('#toastT')
        print('payreset önce', c0, b0, '| sonra', c1, b1, '| not', note, '| toast', t)
        assert c1 == '0' and '₺0' in b1 and '1 ders' in note and '(' not in note and 'sıfırlandı' in t, (c0, c1, note)
        pg.fill(card + ' .pdone', '2'); pg.keyboard.press('Enter'); dur()
        c2 = pg.input_value(card + ' .pdone'); b2 = pg.text_content(card + ' .pr.big'); e2 = pg.text_content(card + ' .pErr')
        print('payreset elle 2 ders', c2, b2, repr(e2))
        assert c2 == '2' and '1.000' in b2 and not e2.strip()
    elif MODE == 'paytap':
        pg.click('#tabbar button[data-page="pay"]'); dur()
        pg.tap('.post:not(.clone) .ppage .pdone'); dur()
        print('focused', pg.evaluate('document.activeElement.className'))
        pg.keyboard.press('Control+A'); pg.keyboard.type('3'); pg.keyboard.press('Enter'); dur()
        print('after', pg.input_value('.post:not(.clone) .ppage .pdone'), pg.text_content('.post:not(.clone) .ppage .pr.big'), pg.text_content('.post:not(.clone) .ppage .pErr'))
    elif MODE == 'paykeep':
        pg.click('#tabbar button[data-page="pay"]'); dur()
        pg.evaluate("const f=document.getElementById('payFeed'); f.scrollTo({top: f.querySelectorAll(':scope > .post:not(.clone)')[1].offsetTop - f.offsetTop, behavior:'instant'})"); dur()
        before = pg.evaluate("document.getElementById('payFeed').scrollTop")
        pg.fill('#payFeed > .post:not(.clone) >> nth=1 >> .pfee', '750'); pg.keyboard.press('Enter'); dur()
        after = pg.evaluate("document.getElementById('payFeed').scrollTop")
        print('scroll', before, after)
        assert before > 0 and abs(after - before) < 5
    elif MODE == 'teacher':
        pg.click('#tabbar button[data-page="notes"]')
        pg.wait_for_timeout(400)
        pg.screenshot(path=str(OUT / 't_all.png'), full_page=True)
        pg.click('.gchips button[data-g="8"]'); pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / 't_g8.png'), full_page=True)
        pg.click('#noteAdd'); pg.wait_for_timeout(400)
        pg.screenshot(path=str(OUT / 't_add.png'), full_page=False)
        print('grade preset:', pg.eval_on_selector('#ntG', 'e=>e.value'))
        # try saving a link-only note
        pg.fill('#ntTp', 'Çarpanlar ve Katlar'); pg.fill('#ntL', 'drive.google.com/file/d/abc/view'); pg.fill('#ntB', 'Çarpanlar video')
        print('btn visible:', pg.is_visible('#ntF button[type=submit]'))
        pg.eval_on_selector('#ntF', 'f=>f.requestSubmit()'); pg.wait_for_timeout(2500)
        print('btn text:', pg.eval_on_selector('#ntF button[type=submit]', 'b=>b.textContent+"|"+b.disabled'))
        print('dialog open after save:', pg.eval_on_selector('#ntScrim', 'e=>e.classList.contains("open")'), 'err:', pg.eval_on_selector('#ntE', 'e=>e.textContent'))
        pg.screenshot(path=str(OUT / 't_after.png'), full_page=True)
    elif MODE not in ('homepage', 'widths', 'dbgw', 'noscroll', 'loop', 'barpos', 'homefit', 'morepos', 'hidden', 'sweep', 'blink', 'wiggle', 'stab', 'loopwheel', 'pubnotes', 'authback', 'payreset', 'paypesin', 'invcode', 'theme', 'parentpay', 'kos', 'oyun'):
        pg.wait_for_timeout(500)
        pg.screenshot(path=str(OUT / 's_prog.png'), full_page=True)
        pg.click('.sadd'); pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / 's_add.png'), full_page=False)
        pg.click('#atX'); pg.wait_for_timeout(200)
        pg.click('#sTabbar button[data-spage="notes"]'); pg.wait_for_timeout(400)
        pg.screenshot(path=str(OUT / 's_all.png'), full_page=True)
        pg.click('.gchips button[data-g="12"]'); pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / 's_g12.png'), full_page=True)
    print('errors:', errs)
    br.close()
