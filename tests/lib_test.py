import os, pathlib as _pl
LAUNCH = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
_OUTD = _pl.Path(__file__).resolve().parent / 'out'; _OUTD.mkdir(exist_ok=True); os.chdir(_OUTD)

import re
def serve_assets(page):
    root = _pl.Path(__file__).resolve().parent.parent
    for name, ct in (('app.js', 'application/javascript'), ('math.js', 'application/javascript'), ('app.css', 'text/css')):
        page.route('http://local.test/' + name + '*', lambda r, *_a, n=name, c=ct: r.fulfill(status=200, content_type=c, body=(root / n).read_text()))
    page.route(re.compile(r'^http://local\.test/lib/(?!supabase)'), lambda r: r.fulfill(status=200, content_type='font/woff2' if '.woff2' in r.request.url else 'application/javascript', body=(root / r.request.url.split('?')[0].split('local.test/')[1]).read_bytes()))
    page.route('http://local.test/oyun/*', lambda r: (lambda p: r.fulfill(status=200, content_type='text/css' if p.suffix == '.css' else 'application/javascript', body=p.read_text()) if p.exists() else r.fulfill(status=404, body=''))(root / 'oyun' / r.request.url.split('?')[0].rsplit('/', 1)[-1]))

import os
import json, sys, pathlib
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
      insert(row){ b._ins = row; return b }, update(row){ b._ins = row; return b }, upsert(row){ (window.__ups = window.__ups || []).push([table, row]); /* alınmış paylaşım kodları */ if (table==='programs' && row && row.invite_code && /^krc-matematik/.test(row.invite_code)) { b._err = {message:'duplicate key value violates unique constraint "programs_invite_code_key"', code:'23505'}; window.__codeTries = (window.__codeTries||0)+1; return b; } /* veritabanındaki kural: lesson_adjust.month ya ay (2026-12) ya da dönem (p:...) */ if (table==='lesson_adjust' && row && !(/^\d{4}-\d{2}$/.test(row.month) || /^p:(0|[0-9a-f-]{36})$/.test(row.month))) b._err = {message:'violates check constraint lesson_adjust_month_check'}; return b }, delete(){return b},
      single(){ return res(b._ins ? Object.assign({id:'new'+Date.now(), created_at:new Date().toISOString()}, b._ins) : null) },
      maybeSingle(){ if (table==='profiles') return res((MODE==='student'||window.OGRENCI) ? {role:'student'} : null); return res(null) },
      then(ok, bad){ const D=['pzt','sal','car','per','cum','cmt','paz'][(new Date().getDay()+6)%%7]; /*SLOTS_FAKE*/ if (b._err) return Promise.resolve({data:null, error:b._err}).then(ok, bad); if (window.EMPTY && table!=='programs') return res([]).then(ok, bad); const d = table==='lesson_requests' ? (window.TALEP || []) : table==='notes' ? (window.FUZZ ? [{id:'f1',body:null,student:null,created_at:null,file_path:null,file_name:null,file_size:null,share:'all',grade:99,topic:null,link_url:'javascript:alert(1)'},{id:'f2',body:'<script>window.__x=2</script>',created_at:'bozuk',file_path:'a/b.pdf',file_name:'<b>x</b>.pdf',file_size:'abc',share:null,grade:'7',topic:' / / ',link_url:null,thumb:'javascript:alert(1)'}] : NOTES) : table==='students' && window.FULL ? ['Lina','Rüzgar','Özlem','Enes','Ada'].map(n=>({sid:'s-'+n.toLowerCase(),name:n,date:'2026-12-05',topic:'Ondalık sayılarda işlemler ve problemler',hw:'66 max fasikül 3 test 2',phone:window.TELF ? '0500 000 00 00' : ''})) : table==='slots' ? (window.FUZZ ? [{k:D+'-1700',name:'<img src=x onerror=window.__x=1>',online:true,note:'q <b>bold</b>'},{k:D+'-1750',name:'Çok Uzun Bir İsim Soyisim Deneme Öğrencisi Abcdefghijklmn',online:false,note:null},{k:D+'-1840',name:'😀 Ali',online:null,note:''}] : window.FULL ? ['1700','1750','1840','1930','2020'].map((t,i)=>({k:D+'-'+t,name:['Lina','Rüzgar','Özlem','Enes','Ada'][i],online:false,note:(5+i)+'.sınıf'})) : [{k:D+'-1700',name:'Ela',online:false,note:''},{k:D+'-1750',name:'Kerem',online:true,note:''}]) : table==='fees' ? [{sid:'s-ela',name:'Ela',monthly:null,per_lesson:500}] : (table==='programs' ? null : []); return res(d).then(ok, bad) }
    };
    return b;
  }
  window.supabase = { createClient(){ return {
    auth: {
      onAuthStateChange(cb){ window.__authcb=cb; setTimeout(()=>cb('INITIAL_SESSION',window.NOUSER?null:{user}),10); return {data:{subscription:{unsubscribe(){}}}} },
      getSession(){ return res({session:{user}}) }, signOut(){ return res(null) }, updateUser(){ return res({user}) },
      resetPasswordForEmail(){ return res({}) }, signInWithPassword(){ return res({user}) }, signUp(o){ window.__kayit=o; return res({user}) }, signInAnonymously(o){ window.__anon=o; return res({user}) }, refreshSession(){ return res({session:null}) }
    },
    from: q,
    rpc(name, arg){ if (/^sikayet_|^hesabimi/.test(name)) { (window.__sik = window.__sik || []).push([name, arg]); if (name === 'sikayet_karar') (window.SIKL || []).forEach(x => { if (x.id === arg.p_id) x.status = arg.p_durum; }); return res(name === 'sikayet_liste' ? JSON.parse(JSON.stringify(window.SIKL || [])) : name === 'sikayet_karar' ? true : {ok:true}); } if (/^kesfet_/.test(name)) { (window.__kes = window.__kes || []).push([name, arg]); return res(name==='kesfet_liste' ? (window.KESL || []) : name==='kesfet_basvurular' ? (window.KESB || []) : name==='kesfet_benim' ? (window.KESM || null) : name==='kesfet_basvur' ? {ok:true, status: window.KESB ? 'onayli' : 'bekliyor'} : true); } if (/^talep_/.test(name)) { (window.__tal = window.__tal || []).push([name, arg]); return res(name==='talep_bilgi' ? (arg.p_hedef.kod==='yokkod12' ? null : {brand1:'KRC',brand2:'Matematik',avatar:null,greet:'Ali',instagram:(window.KESL||[]).filter(k=>k.kod===arg.p_hedef.kod).map(k=>k.dogru?null:'ornek.hoca')[0]||null,ad:(window.KESL||[]).filter(k=>k.kod===arg.p_hedef.kod).map(k=>k.name)[0]||null,dogru:!!(window.KESL||[]).filter(k=>k.kod===arg.p_hedef.kod).map(k=>k.dogru)[0],online:true,yuz:true,sehir:window.SEHIR||''}) : name==='talep_gonder' ? {ok:!window.COK, neden:window.COK?'cok':undefined} : name==='talep_durum' ? (window.__tal.some(x=>x[0]==='talep_gonder') ? [{student:'x',at:'2026-12-24',goruldu:false}] : []) : 'ab12cd34'); } if (name==='public_library') return res(window.PUBN ? [{id:'pz1',body:'',created_at:'2026-12-17T10:00:00Z',file_path:'krc/y6.pdf',file_name:'6. Sinif 2. Yazili Fasikulu.pdf',file_size:900000,grade:null,topic:'Yazılıya Hazırlık',link_url:null,thumb:null,teacher:'KRC Matematik'}].concat(NOTES.filter(n=>n.share==='all').slice(0,1)) : []); if (name==='student_view') { const D=['pzt','sal','car','per','cum','cmt','paz'][(new Date().getDay()+6)%%7]; const t1={teacher_id:'t1',name:'Ela',brand1:'KRC',brand2:'Matematik',hours:{[D]:['17:00-17:40','17:50-18:30'],cmt:['10:00-10:40']},lessons:[{k:D+'-1700',online:false},{k:'cmt-1000',online:true}],last:{date:'2026-12-05',topic:'Üslü sayılar',hw:'Test 3'},files:NOTES.filter(n=>n.share==='all').slice(0,2)}; const t2={teacher_id:'t2',name:'Ela',brand1:'Ahmet',brand2:'Fizik',hours:{[D]:['19:00-20:00']},lessons:[{k:D+'-1900',online:false}],last:null,files:NOTES.filter(n=>n.share==='all').slice(2)}; return res(Object.assign({name:'Ela',teachers:[t1,t2]},t1)); } return res(null) },
    storage: { from(){ return { createSignedUrl(){ return res({signedUrl:'about:blank'}) }, upload(){ return res({}) }, remove(p){ (window.__rm = window.__rm || []).push(p); return res([]) }, list(){ return res(window.__rm ? [] : [{name:'a.pdf'}]) } } } }
  } } };
})();
""" % (json.dumps(MODE), json.dumps(NOTES))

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
    if MODE != 'tur': pg.add_init_script("try{localStorage.getItem('krcTur')||localStorage.setItem('krcTur',JSON.stringify({d:1,k:1}))}catch(e){}")   # tanıtım turu öteki testlerin üstünü örtmesin
    if os.environ.get('FULL'): pg.add_init_script('window.FULL=1')
    if MODE == 'tel': pg.add_init_script('window.TELF=1')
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
    pg.wait_for_timeout(1500)
    # açılış animasyonu: dokununca hemen geçilir
    if pg.locator('#splash').count(): pg.locator('#splash').click(); pg.wait_for_timeout(600)
    # uygulama ana sayfadan açılır; diğer testler Ders Programım'dan başlar
    if MODE == 'hidden':
        pg.evaluate("localStorage.setItem('krcHide','1')"); pg.reload(); pg.wait_for_timeout(1500)
        if pg.locator('#splash').count(): pg.locator('#splash').click(); pg.wait_for_timeout(600)
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(500)
        nt = pg.text_content('#notesL'); print('notes', nt[:60])
        pg.click('#tabbar button[data-page="pay"]'); pg.wait_for_timeout(500)
        pt = pg.text_content('#payFeed > .post:not(.clone)'); print('pay', pt[:160])
        pg.screenshot(path=str(OUT / 'hidden_pay.png'))
        assert 'Bölümler' in nt and '•••' in pt and '₺' not in pt
    elif MODE == 'morepos':
        xs = []
        for pgname in ['pay', 'pay', 'home', 'home', 'prog', 'notes']:
            pg.click('#tabbar button[data-page="%s"]' % pgname); pg.wait_for_timeout(60)
            J = "(() => { const m = document.getElementById('moreB').getBoundingClientRect(); const v = [...document.querySelectorAll('#hFeed .post>.day, #tFeed .post:not(.clone)>.day, #nFeed .post:not(.clone)>.day, #payFeed .post:not(.clone)>.day')].find(x => x.offsetParent); const r = v.getBoundingClientRect(); const h = [...document.querySelectorAll('.phead h1')].find(x => x.offsetParent).getBoundingClientRect(); return [Math.round(m.left), Math.round(m.top), Math.round(r.top), Math.round(r.height), Math.round(h.top)].join(','); })()"
            a = pg.evaluate(J)
            pg.wait_for_timeout(600)
            b = pg.evaluate(J)
            xs.append((pgname, a, b))
        print('more x', xs)
        assert all(a == b for _, a, b in xs) and len(set(b for _, _, b in xs)) == 1, xs
    elif MODE == 'homefit':
        r = pg.evaluate("(() => { const d = document.querySelector('#hFeed .post>.day').getBoundingClientRect(); const po = document.querySelector('#hFeed .poster').getBoundingClientRect(); const tb = document.getElementById('tabbar').getBoundingClientRect(); return [Math.round(d.bottom), Math.round(po.bottom), Math.round(tb.top), innerHeight]; })()")
        print('homefit card bottom, poster bottom, tabbar top, h', r)
        pg.screenshot(path=str(OUT / ('homefit_%sx%s.png' % (os.environ.get('VW','400'), os.environ.get('VH','860')))))
        assert r[1] <= r[2] + 1
    elif MODE == 'barpos':
        res = []
        if os.environ.get('EMPTY'): pg.screenshot(path=str(OUT / 'barpos_e0.png'))
        for pgname, bar, feed in [('prog', '#todayV .abar', 'tFeed'), ('notes', '#tAbar', 'nFeed'), ('prog', '#todayV .abar', 'tFeed'), ('notes', '#tAbar', 'nFeed')]:
            pg.click('#tabbar button[data-page="%s"]' % pgname); pg.wait_for_timeout(60)
            early = pg.evaluate("b => Math.round(document.querySelector(b).getBoundingClientRect().left)", bar)
            pg.wait_for_timeout(640)
            if os.environ.get('EMPTY'): pg.screenshot(path=str(OUT / ('barpos_e_%s.png' % pgname)))
            r = pg.evaluate("([b, f]) => { const br = document.querySelector(b).getBoundingClientRect(); const ps = [...document.getElementById(f).children]; const fr = document.getElementById(f).getBoundingClientRect(); const cur = ps.reduce((a, p) => Math.abs(p.getBoundingClientRect().top - fr.top) < Math.abs(a.getBoundingClientRect().top - fr.top) ? p : a); const cr = (cur.querySelector('.day') || cur).getBoundingClientRect(); return [Math.round(br.left), Math.round(cr.right + 14), Math.round(br.bottom), Math.round(cr.bottom), cur.classList.contains('clone')]; }", [bar, feed])
            print(pgname, 'bar left/expected, bar bottom/card bottom', r, 'early', early); res.append(r + [early])
        assert all(abs(r[0] - r[1]) < 3 and not r[4] and abs(r[5] - r[0]) < 3 for r in res) and res[1] == res[3]
        b0 = pg.evaluate("Math.round(document.querySelector('#tAbar').getBoundingClientRect().bottom)")
        pg.evaluate("const f=document.getElementById('nFeed'); f.style.scrollSnapType='none'; f.style.scrollBehavior='auto'; f.scrollTop += 170"); pg.wait_for_timeout(400)
        b1 = pg.evaluate("Math.round(document.querySelector('#tAbar').getBoundingClientRect().bottom)")
        print('mid-scroll bar bottom', b0, b1); assert abs(b0 - b1) < 3
        if os.environ.get('RESIZE'):
            for w, h in [(1100, 700), (716, 860), (900, 640)]:
                pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(500)
                pg.evaluate("const f=document.getElementById('nFeed'); f.scrollTop += 120"); pg.wait_for_timeout(400)
                q = pg.evaluate("() => { const b = document.querySelector('#tAbar').getBoundingClientRect(), f = document.getElementById('nFeed'), fr = f.getBoundingClientRect(), d = f.querySelector(':scope > .post:not(.clone) .day').getBoundingClientRect(), p = d.top - f.querySelector(':scope > .post:not(.clone)').getBoundingClientRect().top; return [Math.round(b.left), Math.round(d.right + 14), Math.round(b.bottom), Math.round(fr.top + p + d.height)]; }")
                print('resize', w, h, q); pg.screenshot(path=str(OUT / ('rs_%d.png' % w)))
                assert abs(q[0] - q[1]) < 3 and abs(q[2] - q[3]) < 3
    elif MODE == 'blink':
        res = []
        for pn in ['prog', 'home', 'notes', 'pay', 'home']:
            pg.click('#tabbar button[data-page="%s"]' % pn); pg.wait_for_timeout(700)
            pg.evaluate("() => { window.__op = []; const t0 = performance.now(); const f = () => { const s = document.querySelector('section:not([hidden]) .feed'); const v = [...document.querySelectorAll('#appV section')].filter(x => x.offsetParent).map(x => +getComputedStyle(x).opacity); window.__op.push(Math.min(1, ...v, ...[...document.querySelectorAll('#appV section .feed')].filter(x=>x.offsetParent).map(x => +getComputedStyle(x).opacity))); if (performance.now() - t0 < 600) requestAnimationFrame(f); }; requestAnimationFrame(f); }")
            pg.click('#tabbar button[data-page="%s"]' % pn); pg.wait_for_timeout(120); pg.click('#tabbar button[data-page="%s"]' % pn); pg.wait_for_timeout(700)
            nx = {'prog': 'notes', 'home': 'prog', 'notes': 'pay', 'pay': 'home'}[pn]
            pg.evaluate("() => { window.__op = []; const t0 = performance.now(); const f = () => { window.__op.push(Math.min(1, ...[...document.querySelectorAll('#appV section, #appV section *')].filter(x => x.offsetParent && x.getAnimations().length).map(x => +getComputedStyle(x).opacity))); if (performance.now() - t0 < 600) requestAnimationFrame(f); }; requestAnimationFrame(f); }")
            pg.click('#tabbar button[data-page="%s"]' % nx); pg.wait_for_timeout(700)
            m1 = pg.evaluate("Math.min(...window.__op)"); print('blink first tap', pn, '->', nx, m1); res.append(m1)
            pg.click('#tabbar button[data-page="%s"]' % pn); pg.wait_for_timeout(700)
            mn = pg.evaluate("Math.min(...window.__op)"); print('blink', pn, 'min opacity', mn); res.append(mn)
        assert all(m > 0.99 for m in res)
    elif MODE == 'pubnotes':
        # başka öğretmenin herkese açık dosyaları kitaplıkta görünür, düzenlenemez; kendi dosyası iki kez görünmez
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(900)
        info = pg.get_attribute('#nInfo', 'data-n') + ' '; print('pubnotes info', info)
        if not os.environ.get('ANON'):
            # e-postayla kayıtlı öğretmen: başkalarının dosyaları eklenmez
            assert info.startswith('4 '), info; print('pubnotes e-postalı öğretmen: eklenmedi')
        else:
            has = pg.evaluate("() => !!document.querySelector('#notesL .ncard[data-pid=\"pz1\"]') || [...document.querySelectorAll('#notesL summary')].some(x => /Yazılıya/.test(x.textContent))")
            print('pubnotes has', has); assert info.startswith('5 ') and has, info
            # yayıncı etiketi görünür; dosyayı seçip ✎'ye basınca düzenleme açılmaz
            pg.evaluate("() => { const c = document.querySelector('#notesL .ncard[data-pid=\"pz1\"]'); if (c) { c.closest('details') && (c.closest('details').open = true); } }")
            c = pg.query_selector('#notesL .ncard[data-pid="pz1"]')
            if c: c.scroll_into_view_if_needed(); c.click(); pg.wait_for_timeout(300)
            print('pubnotes tag', pg.evaluate("() => { const c = document.querySelector('#notesL .ncard[data-pid=\"pz1\"] .ntag'); return c && c.textContent; }"))
            assert pg.evaluate("document.querySelector('#tAbar [data-pa=\"edit\"]').hidden && !document.querySelector('#tAbar .rap').hidden"), 'başkasının dosyasında düzenle düğmesi görünmemeli'
            print('pubnotes edit sheet open?', pg.evaluate("() => document.getElementById('ntScrim').classList.contains('open')"), 'toast', pg.evaluate("() => (document.querySelector('.toast, #toast') || {}).textContent"))
            assert not pg.evaluate("() => document.getElementById('ntScrim').classList.contains('open')")
    elif MODE == 'authback':
        pg.wait_for_timeout(900)
        if pg.is_visible('#splash'): pg.click('#splash'); pg.wait_for_timeout(600)
        st = lambda: pg.evaluate("() => ['aStart','aPick','aLib','authFold','aShowX'].map(i => { const e = document.getElementById(i); return e && e.offsetParent !== null ? 1 : 0; }).join('')")
        r = [st()]
        pg.click('#aStart'); pg.wait_for_timeout(300); r.append(st())
        pg.click('#aPickBk'); pg.wait_for_timeout(400); r.append(st())
        pg.click('#aStart'); pg.wait_for_timeout(300); pg.go_back(); pg.wait_for_timeout(400); r.append(st())
        pg.click('#aShow'); pg.wait_for_timeout(300); r.append(st())
        pg.click('#aFoldBk'); pg.wait_for_timeout(400); r.append(st())
        pg.click('#aLib'); pg.wait_for_timeout(600); bt = pg.text_content('#pubBack'); pg.click('#pubBack'); pg.wait_for_timeout(500); r.append(st())
        print('authback', r, 'pubBack', bt)
        assert r == ['10101', '01000', '10101', '10101', '00010', '10101', '10101'] and 'Geri' in bt, r
    elif MODE == 'loopwheel':
        # PC: her tekerlek hareketi tam bir kutu; sondan sonra ilk kutuya döner, geri sekme yok
        bad = []
        for pn, fid in [('prog', 'tFeed'), ('notes', 'nFeed')]:
            pg.click('#tabbar button[data-page="%s"]' % pn); pg.wait_for_timeout(800)
            real = pg.evaluate("f => [...document.getElementById(f).querySelectorAll(':scope > .post:not(.clone)')].map(p => p.offsetTop - document.getElementById(f).offsetTop)", fid)
            box = pg.evaluate("f => { const r = document.getElementById(f).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }", fid)
            pg.mouse.move(box[0] + box[2] / 2, box[1] + 20)
            seen = []
            for i in range(len(real) + 1):
                pg.evaluate("f => { const F = document.getElementById(f); window.__back = 0; let mx = F.scrollTop; window.__mx = 0; const t0 = performance.now(); const g = () => { if (F.scrollTop > mx) mx = F.scrollTop; else if (F.scrollTop < mx - 30 && F.scrollTop > 2 && mx - F.scrollTop < F.clientHeight * 0.6) window.__back = 1; if (performance.now() - t0 < 900) requestAnimationFrame(g); }; requestAnimationFrame(g); }", fid)
                for _ in range(3): pg.mouse.wheel(0, 100); pg.wait_for_timeout(16)
                pg.wait_for_timeout(1000)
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
            for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const ao = getComputedStyle(a); if (ao.overflowX !== 'visible' || ao.overflow !== 'visible') { const ar = R(a); if (r0.left + e.scrollWidth > ar.right + 2 && !(o.textOverflow === 'ellipsis' && o.overflow !== 'visible')) cut.add(e.textContent.trim().slice(0, 24) + ' (üst kesiyor)'); break; } } }));
          [...document.querySelectorAll('#appV input[placeholder]')].filter(vis).forEach(i => { const c = document.createElement('canvas').getContext('2d'); const o = getComputedStyle(i); c.font = o.fontWeight + ' ' + o.fontSize + ' ' + o.fontFamily; const need = c.measureText(i.placeholder).width + parseFloat(o.paddingLeft) + parseFloat(o.paddingRight); if (need > i.clientWidth + 1) cut.add('arama: ' + i.placeholder); });
          if (cut.size) P.push('kesik yazı ' + [...cut].slice(0, 4).join(' | '));
          return P;
        }'''
        allp = {}
        pages = ['home', 'prog', 'notes', 'kos', 'oyun', 'pay']
        for w, h in sizes:
            pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(700)
            # döndürme / pencere boyutu değişince sekmeye dokunmadan da düzgün olmalı
            pr = pg.evaluate(CHECK)
            for x in pr: allp.setdefault('döndürünce ' + ' '.join(x.split(' ')[:3]), []).append('%dx%d' % (w, h))
            if pr: print('STAB döndürünce %dx%d' % (w, h), pr); pg.screenshot(path=str(OUT / ('stab_rot_%dx%d.png' % (w, h))))
            for pn in pages:
                bt = pg.query_selector('#tabbar button[data-page="%s"]' % pn)
                if not bt or not bt.is_visible(): continue
                bt.click(); pg.wait_for_timeout(750)
                pr = pg.evaluate(CHECK)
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
        pg.set_viewport_size({'width': 400, 'height': 860}); pg.wait_for_timeout(300)
    elif MODE == 'wiggle':
        out = []
        for a, b in [('home', 'prog'), ('prog', 'notes'), ('notes', 'pay'), ('pay', 'home'), ('home', 'notes')]:
            pg.click('#tabbar button[data-page="%s"]' % a); pg.wait_for_timeout(800)
            pg.evaluate("w => window.__want = w", {'prog': 'tabProg', 'notes': 'tabNotes', 'pay': 'tabPay', 'home': 'tabHome'}[b])
            pg.evaluate("() => { window.__xs = []; const t0 = performance.now(); const f = () => { const s = [...document.querySelectorAll('#appV > section, #appV section')].find(x => x.offsetParent && x.querySelector('.feed') && x.querySelector('.feed').offsetParent && x.id === window.__want); const d = s && s.querySelector('.post:not(.clone) .day, .post:not(.clone) > *'); window.__xs.push(d ? Math.round(d.getBoundingClientRect().left) : null); if (performance.now() - t0 < 700) requestAnimationFrame(f); }; requestAnimationFrame(f); }")
            pg.click('#tabbar button[data-page="%s"]' % b); pg.wait_for_timeout(800)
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
            pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(450)
            for pgname, bar, feed in [('prog', '#todayV .abar', 'tFeed'), ('notes', '#tAbar', 'nFeed')]:
                pg.click('#tabbar button[data-page="%s"]' % pgname); pg.wait_for_timeout(700)
                g = "([b,f]) => { const r = document.querySelector(b).getBoundingClientRect(), fe = document.getElementById(f), fr = fe.getBoundingClientRect(), p = fe.querySelector(':scope > .post:not(.clone)'), d = p.querySelector('.day') || p; return [Math.round(r.left), Math.round(r.right), Math.round(r.top), Math.round(r.bottom), Math.round(d.getBoundingClientRect().right), innerWidth, innerHeight, Math.round(fr.bottom)]; }"
                a = pg.evaluate(g, [bar, feed])
                pg.evaluate("f => { const e=document.getElementById(f); e.style.scrollSnapType='none'; e.style.scrollBehavior='auto'; e.scrollTop += Math.round(e.clientHeight*0.4); }", feed); pg.wait_for_timeout(400)
                m = pg.evaluate(g, [bar, feed])
                pg.evaluate("f => { const e=document.getElementById(f); e.style.scrollSnapType=''; e.scrollTop -= Math.round(e.clientHeight*0.4); }", feed); pg.wait_for_timeout(300)
                ok = abs(a[2]-m[2]) < 3 and abs(a[0]-m[0]) < 3 and a[1] <= a[5] and a[3] <= a[6] - 60 and a[2] >= 0
                print('sweep', w, h, pgname, 'settled', a[:4], 'midscroll', m[:4], 'OK' if ok else 'BAD')
                if not ok: bad.append((w, h, pgname)); pg.screenshot(path=str(OUT / ('sw_%d_%s.png' % (w, pgname))))
        pg.set_viewport_size({'width': 400, 'height': 860}); pg.wait_for_timeout(400)
        print('sweep bad', bad); assert not bad
    elif MODE == 'loop':
        pg.click('#tabbar button[data-page="prog"]'); pg.wait_for_timeout(500)
        pg.evaluate("const f=document.getElementById('tFeed'); f.style.scrollBehavior='auto'; const ps=f.querySelectorAll(':scope > .post:not(.clone)'); f.scrollTop=ps[ps.length-1].offsetTop-f.offsetTop"); pg.wait_for_timeout(500)
        end = pg.evaluate("document.getElementById('tFeed').scrollTop")
        pg.evaluate("const f=document.getElementById('tFeed'); f.scrollTop=f.scrollHeight")
        pg.wait_for_timeout(600)
        back = pg.evaluate("document.getElementById('tFeed').scrollTop")
        clones = pg.evaluate("document.querySelectorAll('#tFeed > .clone').length")
        print('loop end', end, '-> after', back, 'clones', clones)
        first = pg.evaluate("(() => { const f=document.getElementById('tFeed'); return f.querySelector(':scope > .post:not(.clone)').offsetTop - f.offsetTop; })()")
        assert end > 100 and abs(back - first) < 6 and clones == 2
        pg.evaluate("document.getElementById('tFeed').scrollTop = 0"); pg.wait_for_timeout(600)
        rev = pg.evaluate("document.getElementById('tFeed').scrollTop")
        print('reverse ->', rev, 'last real', end)
        assert abs(rev - end) < 6
        # sağa-sola: son sekmeden ilk sekmeye
        pg.click('#tabbar button[data-page="pay"]'); pg.wait_for_timeout(400)
        pg.evaluate("(() => { const t = (x, type) => { const tt = new Touch({identifier: 1, target: document.body, clientX: x, clientY: 300}); document.body.dispatchEvent(new TouchEvent(type, {touches: type === 'touchend' ? [] : [tt], changedTouches: [tt], bubbles: true})); }; t(300, 'touchstart'); t(100, 'touchend'); })()")
        pg.wait_for_timeout(400)
        print('tab after swipe', pg.evaluate("document.querySelector('#tabbar [aria-current]').dataset.page"))
        assert pg.evaluate("document.querySelector('#tabbar [aria-current]').dataset.page") == 'home'
    elif MODE == 'noscroll':
        cards = []
        for pgname in ['home', 'prog', 'notes', 'pay']:
            pg.click('#tabbar button[data-page="%s"]' % pgname); pg.wait_for_timeout(600)
            over = pg.evaluate('document.scrollingElement.scrollHeight - innerHeight')
            pg.mouse.wheel(0, 400); pg.wait_for_timeout(200)
            print(pgname, 'over', over, 'scrollY', pg.evaluate('scrollY'), 'card', pg.evaluate("(() => { const e = document.querySelector('#hFeed .day, #tFeed > .post:not(.clone) .day, #nFeed > .post:not(.clone) > .day, #payFeed .ppage'); const v = [...document.querySelectorAll('#hFeed .post>.day, #tFeed > .post:not(.clone)>.day, #nFeed > .post:not(.clone)>.day, #payFeed > .post:not(.clone)>.day')].find(x => x.offsetParent); if (!v) return null; const r = v.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })()"))
            pg.screenshot(path=str(OUT / ('ns_' + pgname + '.png')))
            assert pg.evaluate('scrollY') == 0
            cards.append(pg.evaluate("(() => { const v = [...document.querySelectorAll('#hFeed .post>.day, #tFeed .post:not(.clone)>.day, #nFeed .post:not(.clone)>.day, #payFeed .post:not(.clone)>.day')].find(x => x.offsetParent); const r = v.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; })()"))
        print('cards', cards, 'pads', pg.evaluate("['tabHome','tabProg','tabNotes','tabPay'].map(id => document.getElementById(id).style.paddingTop)"))
        if int(os.environ.get('VW', '400')) >= 700: assert all(abs(c[0] - cards[0][0]) <= 2 and abs(c[1] - cards[0][1]) <= 2 for c in cards)
    elif MODE == 'dbgw':
        pg.click('#tabbar button[data-page="prog"]'); pg.wait_for_timeout(500)
        print(pg.evaluate("[...(function(){let a=[],e=document.getElementById('tFeed');while(e){const c=getComputedStyle(e);a.push([e.id||e.className,Math.round(e.getBoundingClientRect().left),Math.round(e.getBoundingClientRect().width),c.marginLeft,c.marginRight,c.paddingLeft,c.paddingRight,c.display]);e=e.parentElement}return a})()]"))
    elif MODE == 'widths':
        js = "s => { const e = document.querySelector(s); if (!e || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width), Math.round(r.height)]; }"
        for pgname, sels in [('home', ['.hCard', 'header']), ('prog', ['#tFeed > .post:not(.clone) .day', '#tFeed', 'header']), ('notes', ['#nFeed > .post:not(.clone) > *', '#nFeed', '.lhead']), ('pay', ['#payFeed .ppage', '#payFeed', '.ctitle'])]:
            pg.click('#tabbar button[data-page="%s"]' % pgname); pg.wait_for_timeout(500)
            print(pgname, [(sl, pg.evaluate(js, sl)) for sl in sels + ['#moreB']])
            pg.screenshot(path=str(OUT / ('w_' + pgname + '.png')))
    elif MODE == 'homepage':
        pg.screenshot(path=str(OUT / 'homepage.png'))
        t = pg.text_content('#homeV'); print('home:', t[:120])
        assert 'Hocam' in t and pg.is_visible('#tabHome') and not pg.locator('#splash').count()
        pg.click('#homeV [data-go="pay"]'); pg.wait_for_timeout(300); assert pg.is_visible('#tabPay')
    elif MODE not in ('widths', 'dbgw', 'noscroll', 'loop', 'barpos', 'homefit', 'morepos', 'hidden', 'sweep', 'blink', 'wiggle', 'stab', 'loopwheel', 'pubnotes', 'authback', 'payreset', 'paypesin', 'invcode', 'theme', 'parentpay', 'kos', 'oyun', 'tur', 'isaret', 'tel', 'talep', 'kesfet') and pg.is_visible('#tabbar button[data-page="prog"]'):
        pg.click('#tabbar button[data-page="prog"]'); pg.wait_for_timeout(300)
    if MODE == 'prog':
        pg.screenshot(path=str(OUT / 'prog.png'), full_page=False)
    elif MODE == 'feed':
        pg.wait_for_timeout(500); pg.screenshot(path=str(OUT / 'feed1.png'))
        pg.evaluate("const f=document.getElementById('tFeed'); f.scrollBy({top: f.clientHeight})"); pg.wait_for_timeout(900)
        pg.screenshot(path=str(OUT / 'feed2.png'))
        print('ok')
        pg.click('#moreB'); pg.wait_for_timeout(300); pg.screenshot(path=str(OUT / 'menu.png'))
        pg.click('#menuX')
    elif MODE == 'mark':
        pg.click('.slot.f .mb.ok'); pg.wait_for_timeout(500)
        # yanlışlıkla işaretleme: Geri al düğmesi
        pg.click('#undo'); pg.wait_for_timeout(500)
        print('undo cleared:', pg.locator('.slot.f >> nth=0').get_attribute('class'))
        assert 'done' not in pg.locator('.slot.f >> nth=0').get_attribute('class')
        pg.click('.slot.f .mb.ok'); pg.wait_for_timeout(500)
        pg.click('.slot.f .mb.ok'); pg.wait_for_timeout(500)
        print('toggle:', pg.text_content('#toastT'))
        assert 'kaldırıldı' in pg.text_content('#toastT')
        pg.click('.slot.f .mb.ok'); pg.wait_for_timeout(500)
        pg.click('.slot.f >> nth=1 >> .mb.no'); pg.wait_for_timeout(500)
        pg.screenshot(path=str(OUT / 'mark.png'))
        pg.click('#tabbar button[data-page="pay"]'); pg.wait_for_timeout(400)
        pg.screenshot(path=str(OUT / 'pay.png'))
        pg.evaluate("const f=document.getElementById('payFeed'); f.scrollTo({top: f.querySelectorAll(':scope > .post:not(.clone)')[1].offsetTop - f.offsetTop})"); pg.wait_for_timeout(500)
        pg.screenshot(path=str(OUT / 'pay2.png'))
        print('kerem borç satırı:', pg.text_content('#payFeed > .post:not(.clone) >> nth=1 >> .pr.big'))
    elif MODE == 'swipe':
        cdp = pg.context.new_cdp_session(pg)
        def swipe(x1, x2, y=400):
            cdp.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':[{'x':x1,'y':y}]})
            for i in range(1,6): cdp.send('Input.dispatchTouchEvent', {'type':'touchMove','touchPoints':[{'x':x1+(x2-x1)*i/5,'y':y}]})
            cdp.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]}); pg.wait_for_timeout(300)
        swipe(330, 60); print('after left swipe:', pg.text_content('#pageT'))
        swipe(330, 60); print('after 2nd left:', pg.text_content('#pageT'))
        print('alive:', pg.evaluate('1+1', ), pg.url)
        swipe(150, 390, 200)
        print('url after:', pg.url)
        print('after right:', pg.evaluate("document.getElementById('pageT').textContent"))
    elif MODE == 'talep':
        # ders talebi: giriş sayfasındaki kutu ve ?ders linki, 3 adımlı form, öğretmenin listesi, öğrenci düğmesi
        png = os.environ.get('TALPNG'); rol = os.environ.get('ROL', '')
        def cek(n):
            if png: pg.wait_for_timeout(150); pg.screenshot(path=png + n + '.png')
        def E(): return pg.inner_text('#talV .err')
        def ileri(): pg.click('#talV [data-tn]'); pg.wait_for_timeout(150)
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
            pg.fill('#tl_parent', 'Örnek Veli'); pg.fill('#tl_phone', '0500 12'); ileri(); assert 'Telefon' in E(); pg.fill('#tl_phone', '+90 500 123 45 67'); ileri(); assert 'onay' in E()
            sec('days', 'cmt'); sec('times', 'ogle'); pg.check('#talV [data-tonay]'); sigar('adım 3'); cek(ek + '3')
        gon = lambda: [x[1] for x in pg.evaluate('window.__tal') if x[0] == 'talep_gonder']
        if rol == 'link':
            assert pg.is_visible('#talV') and 'KRC Matematik' in pg.inner_text('.tlH') and pg.evaluate("window.__tal[0][1].p_hedef.kod") == 'ab12cd34', 'linkle form açılmadı'
            doldur(); pg.click('#talV [data-tg]'); pg.wait_for_timeout(300); assert pg.input_value('#tl_student') == 'Deniz <b>Örnek</b>', 'geri dönünce bilgi silindi'
            ileri(); assert pg.is_checked('#talV [data-tonay]'); ileri(); pg.wait_for_timeout(300); assert 'Talebiniz ulaştı' in pg.inner_text('#talV') and '<b>Örnek</b>' in pg.inner_text('.tlOz'); sigar('son'); cek('4')
            g = gon(); assert len(g) == 1 and g[0]['p_hedef'] == {'kod': 'ab12cd34'} and [g[0]['p'][k] for k in ('phone', 'reasons', 'days', 'times', 'score', 'mode', 'city', 'area')] == ['0500 123 45 67', ['temel', 'sinav'], ['cmt'], ['ogle'], '65', 'online', 'Ankara', ''], g
            pg.click('#talV [data-tson]'); pg.wait_for_timeout(600); assert not pg.is_visible('#talV') and pg.is_visible('#aTal') and 'ders' not in pg.url, pg.url
        elif rol == 'giris':
            assert pg.is_visible('#aTal'); cek('0'); pg.click('#aStart'); assert not pg.is_visible('#aTal'); pg.click('#aPickBk'); pg.wait_for_timeout(300); pg.click('#aTal'); pg.wait_for_timeout(300); pg.click('.ksK'); pg.wait_for_timeout(300); doldur(True, 'y')
            pg.evaluate('window.COK = 1'); ileri(); pg.wait_for_timeout(200); assert 'yarın' in E()
            for k in range(4): assert pg.is_visible('#talV'); pg.go_back(); pg.wait_for_timeout(300)
            assert not pg.is_visible('#talV') and pg.is_visible('#aTal') and not pg.evaluate("document.getElementById('authV').inert"), 'geri tuşu'
        elif rol == 'ogrenci':
            assert pg.is_visible('#sProg [data-talep]'); cek('o0'); pg.click('#sProg [data-talep]'); pg.wait_for_timeout(300); cek('o1'); pg.click('[data-tsec="1"]'); pg.wait_for_timeout(300)
            doldur(ek='o'); ileri(); pg.wait_for_timeout(300); assert gon()[0]['p_hedef'] == {'ogretmen': 't2'}; pg.click('#talV [data-tson]'); pg.wait_for_timeout(600); assert not pg.is_visible('#talV') and pg.is_visible('#stuV') and 'iletildi' in pg.inner_text('#sProg .tlS')
        elif rol == 'veli':
            pg.click('#tabbar button[data-page="home"]'); pg.wait_for_timeout(500); assert pg.is_visible('#homeV [data-talep]') and not pg.query_selector('#homeV [data-taller]') and not pg.query_selector('#tabbar .nokta'); cek('v0')
            pg.click('#homeV [data-talep]'); pg.wait_for_timeout(300); pg.click('.ksK'); pg.wait_for_timeout(300); assert pg.is_visible('#talV .tlM')
        else:
            pg.click('#tabbar button[data-page="home"]'); pg.wait_for_timeout(600); k = '#homeV [data-taller]'; assert '2 yeni' in pg.inner_text(k) and pg.query_selector('#tabbar .nokta') and pg.evaluate("document.querySelector('#hFeed .hCard').hasAttribute('data-taller')"); cek('t0'); pg.click(k); pg.wait_for_timeout(500)
            assert 'krcmatematik.github.io/?ders=ab12cd34' in pg.inner_text('#talV .tlL') and pg.locator('.tlKt').count() == 3 and pg.evaluate('window.__x === undefined'); sigar('liste'); cek('t1')
            assert pg.get_attribute('.tlKt a.tlN >> nth=0', 'href') == 'tel:+905001234567' and pg.get_attribute('.tlKt a.ys >> nth=0', 'href').startswith('https://wa.me/905001234567?text=')
            pg.click('.tlKt >> nth=0 >> [data-tdur="arandi"]'); pg.wait_for_timeout(200); assert '1 yeni' in pg.inner_text('#talV header'); pg.click('[data-tsuz="arandi"]'); pg.wait_for_timeout(150); assert pg.locator('.tlKt').count() == 1; pg.click('[data-tsuz="hepsi"]')
            pg.click('#talV summary'); pg.wait_for_timeout(150); pg.click('[data-tay="online"]'); pg.fill('#talSeh', 'Örnekşehir'); sigar('ayar'); cek('t2'); pg.click('[data-tkay]'); pg.wait_for_timeout(300)
            u = [x[1] for x in pg.evaluate('window.__ups') if x[0] == 'programs' and 'ders_yuz' in x[1]][-1]; assert u['ders_online'] is False and u['ders_yuz'] is True and u['ders_sehir'] == 'Örnekşehir' and 'Yüz yüze (Örnekşehir)' in pg.inner_text('#talV summary'), u
            pg.on('dialog', lambda d: d.accept()); pg.click('.tlKt >> nth=2 >> [data-tsil]'); pg.wait_for_timeout(300); assert pg.locator('.tlKt').count() == 2
            pg.keyboard.press('Escape'); pg.wait_for_timeout(400); assert not pg.is_visible('#talV') and pg.is_visible('#homeV')
    elif MODE == 'kesfet':
        # Keşfet: liste, süzme, öğretmen seçip talep; öğretmenin başvurusu; sahibin onayı
        png = os.environ.get('TALPNG'); rol = os.environ.get('ROL', '')
        def cek(n):
            if png: pg.wait_for_timeout(200); pg.screenshot(path=png + n + '.png')
        def sigar(ad):
            d = pg.evaluate("() => { const K = document.querySelector('.tlK').getBoundingClientRect(), y = document.querySelector('.tlY'), f = document.querySelector('.tlK footer'); return [y.scrollWidth <= y.clientWidth + 1, K.bottom <= innerHeight + 1, !f || f.getBoundingClientRect().bottom <= innerHeight, [...document.querySelectorAll('#talV button, #talV a.tlN')].filter(b => !b.hidden && (b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().height < 34)).map(b => b.textContent)]; }")
            assert d[:3] == [True] * 3 and not d[3], (ad, d)
        kes = lambda: pg.evaluate('window.__kes'); T = lambda: pg.inner_text('#talV')
        def uyar(v):  # onaysız öğretmende iletişim adımında uyarı
            for a in ("[data-ts='mode'][data-k='online']", "[data-ts='grade'][data-k='8']", "[data-ts='goal'][data-k='lgs']"): pg.click(a) if pg.query_selector(a) else None
            pg.fill('#tl_city', 'Ankara'); pg.click('[data-tn]'); pg.wait_for_timeout(100); pg.fill('#tl_student', 'Deniz Örnek'); pg.fill('#tl_school', 'Okul'); pg.click('[data-ts="reasons"] >> nth=0'); pg.click('[data-tn]'); pg.wait_for_timeout(150)
            assert (pg.query_selector('.ksU') is not None) == v, 'onaysız uyarısı'; sigar('uyarı'); cek('u' + str(int(v)))
            for k in range(2): pg.click('[data-tg]'); pg.wait_for_timeout(200)
        if rol == 'giris':
            assert not pg.query_selector('#aKes') and pg.is_visible('#aTal'); cek('0'); pg.click('#aTal'); pg.wait_for_timeout(300); assert pg.locator('.ksK').count() == 3 and pg.evaluate('window.__x === undefined'); sigar('liste'); cek('1'); R = pg.evaluate("[...document.querySelectorAll('.ksF')].map(e => [e.textContent, e.style.backgroundImage.slice(0, 16)])"); assert R == [['', 'url("krc-logo.web'[:16]], ['İ', ''], ['', 'url("data:image/']], R
            assert '5–8. sınıf' in T() and '9, 10. sınıf, mezun' in T()
            pg.fill('[data-kq]', 'örnekşehir'); assert pg.locator('.ksK').count() == 1; pg.fill('[data-kq]', ''); pg.click('[data-kmod="yuz"]'); assert pg.locator('.ksK').count() == 2; pg.click('[data-kmod=""]'); pg.select_option('[data-ksin]', '9'); assert pg.locator('.ksK').count() == 1; pg.select_option('[data-ksin]', '')
            pg.click('.ksK >> nth=1'); pg.wait_for_timeout(300); assert pg.is_visible('#talV .tlM') and pg.evaluate("window.__tal.pop()[1].p_hedef.kod") == 'kod22222' and pg.get_attribute('.tlIg', 'href') == 'https://www.instagram.com/ornek.hoca/'; sigar('instagram'); assert pg.inner_text('.tlH span') == 'İ'; pg.click('[data-skog]'); pg.wait_for_timeout(300); assert 'İkinci Örnek' in pg.inner_text('#talV'); sigar('şikâyet'); cek('s'); pg.click('[data-skn="sahte"]'); pg.click('[data-skgon]'); pg.wait_for_timeout(300); assert pg.evaluate("(p => p.kind + p.kod + p.neden)(window.__sik.filter(x => x[0] === 'sikayet_gonder').pop()[1].p)") == 'ogretmenkod22222sahte'; pg.click('[data-skkapat]'); pg.wait_for_timeout(400); assert pg.is_visible('#talV .tlM'); cek('2'); uyar(True)
            pg.go_back(); pg.wait_for_timeout(300); assert pg.locator('.ksK').count() == 3, 'geri tuşu listeye dönmedi'; pg.go_back(); pg.wait_for_timeout(300); assert not pg.is_visible('#talV') and pg.is_visible('#aTal')
            pg.click('#aTal'); pg.wait_for_timeout(300); assert pg.locator('.ksO').count() == 1; pg.click('.ksK >> nth=0'); pg.wait_for_timeout(300); assert not pg.query_selector('.tlIg'); uyar(False); pg.click('[data-tg]'); pg.wait_for_timeout(300); pg.click('#ksL .tlS'); pg.wait_for_timeout(300); assert pg.evaluate("JSON.stringify(window.__tal.pop()[1].p_hedef)") == '{}'
        elif rol == 'tek':
            # liste boşken de önce öğretmen seçilir: KRC Matematik kartı
            pg.click('#aTal'); pg.wait_for_timeout(400); assert pg.locator('.ksK').count() == 1 and 'KRC Matematik' in T() and not pg.query_selector('#talV .tlM'); sigar('boş liste'); cek('t'); pg.click('.ksK'); pg.wait_for_timeout(300); assert pg.is_visible('#talV .tlM') and pg.evaluate("JSON.stringify(window.__tal.pop()[1].p_hedef)") == '{}'
            # öğretmen kaydı: ad ve Instagram zorunlu, hesaba yazılır; girişte bu alanlar yok
            for k in range(2): pg.go_back(); pg.wait_for_timeout(300)
            pg.click('#aShow'); pg.wait_for_timeout(300); assert not pg.is_visible('#aN'); pg.click('#tUp'); assert pg.is_visible('#aN') and not pg.is_visible('#aI') and pg.locator('.rolP [aria-pressed="true"]').count() == 0; A = lambda: (pg.click('#aBtn'), pg.wait_for_timeout(150), pg.inner_text('#aErr'))[2]
            pg.fill('#aE', 'a@ornek.com'); pg.fill('#aP', 'deneme1'); pg.fill('#aP2', 'deneme1'); assert 'kim olduğunuzu' in A(); cek('k0'); pg.click('#rS'); assert not pg.is_visible('#aI'); pg.fill('#aN', 'Örnek Veli'); pg.check('#aKv'); assert pg.evaluate("document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.rolP button')].every(b => b.scrollWidth <= b.clientWidth)"), 'kayıt taştı'; cek('kv'); A(); assert pg.evaluate("JSON.stringify([window.__kayit.options.data.kind, window.__kayit.options.data.full_name, 'instagram' in window.__kayit.options.data])") == '["student","Örnek Veli",false]'; pg.evaluate('window.__kayit = null'); pg.click('#tUp'); pg.uncheck('#aKv'); pg.fill('#aN', ''); pg.click('#rT'); assert pg.is_visible('#aI'); assert 'Adınızı' in A(); pg.fill('#aN', 'Örnek Öğretmen'); assert 'Instagram' in A(); pg.fill('#aI', 'https://instagram.com/ornek.hoca?igsh=1'); assert 'KVKK' in A() and pg.evaluate('!window.__kayit'); cek('k'); pg.check('#aKv'); A()
            assert pg.evaluate("(d => d.full_name + '|' + d.instagram + '|' + d.kind)(window.__kayit.options.data)") == 'Örnek Öğretmen|ornek.hoca|undefined'
        elif rol == 'uye':
            # e-postayla kaydolan öğrenci / veli: Ödemeler ve Keşfet sorusu yok, ders talebi ve herkese açık kitaplık var
            pg.click('#tabbar button[data-page="home"]'); pg.wait_for_timeout(700); assert not pg.is_visible('#payTab') and not pg.query_selector('[data-kesgit]') and pg.is_visible('#homeV [data-talep]') and 'Zeynep' in pg.inner_text('#homeV') and 'Hocam' not in pg.inner_text('#homeV'), pg.inner_text('#homeV')[:200]; cek('u')
            pg.click('#homeV [data-talep]'); pg.wait_for_timeout(300); assert pg.locator('.ksK').count() == 3; pg.go_back(); pg.wait_for_timeout(300)
            # başkasının dosyası seçilince ⋯ çıkar
            pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(700); assert not pg.is_visible('#tAbar .rap'); S = pg.evaluate("(() => { const c = [...document.querySelectorAll('#notesL .post:not(.clone) .ncard[data-pid]')].map(c => c.dataset.pid); return c; })()"); 
            pub = pg.evaluate("(() => { let r = null; for (const c of document.querySelectorAll('#notesL .ncard[data-pid]')) { c.click(); if (!document.querySelector('#tAbar .rap').hidden) { r = c.dataset.pid; break; } } return r; })()"); assert pub, 'şikâyet edilecek dosya yok'; assert pg.evaluate("document.querySelector('#tAbar [data-pa=\"edit\"]').hidden"); pg.evaluate("id => [...document.querySelectorAll('#notesL .post:not(.clone) .ncard')].find(c => c.dataset.pid === id).scrollIntoView({block:'center'})", pub); pg.wait_for_timeout(1200); cek('f'); assert pg.evaluate("(() => { const b = document.querySelector('#tAbar .rap'), r = b.getBoundingClientRect(), t = document.querySelector('#tabbar').getBoundingClientRect(); return !b.offsetParent || (r.top >= 0 && r.right <= innerWidth && r.bottom <= t.top + 1) || innerWidth >= 1000 })()"), '⋯ taşıyor'; pg.evaluate("document.querySelector('#tAbar .rap').click()"); pg.wait_for_timeout(300); assert 'Dosyayı Şikâyet Et' in pg.inner_text('#talV'); pg.go_back(); pg.wait_for_timeout(300); assert not pg.is_visible('#talV') and pg.is_visible('#tabNotes')
        elif rol == 'ogrenci':
            pg.click('#sProg [data-talep]'); pg.wait_for_timeout(300); pg.click('[data-tsec="0"]'); pg.wait_for_timeout(400); assert pg.is_visible('[data-kdeg]'); sigar('değiştir'); cek('o'); pg.click('[data-kdeg]'); pg.wait_for_timeout(300); assert pg.locator('.ksK').count() == 3; pg.click('.ksK >> nth=0'); pg.wait_for_timeout(300); assert pg.is_visible('#talV .tlM')
            for k in range(2): pg.go_back(); pg.wait_for_timeout(300)
            assert not pg.is_visible('#talV') and pg.is_visible('#stuV')
            pg.click('#sMore'); pg.wait_for_timeout(300); assert pg.is_visible('#sSil') and pg.is_visible('#sBil'); pg.click('#sSil'); pg.wait_for_timeout(300); assert 'Hesabımı Sil' in pg.inner_text('#talV') and 'bağlantınız' in pg.inner_text('#talV'); pg.go_back(); pg.wait_for_timeout(300); assert not pg.is_visible('#talV')
        else:
            pg.click('#tabbar button[data-page="home"]'); pg.wait_for_timeout(600)
            if rol == 'sahip': assert '1 yeni öğretmen' in pg.inner_text('#homeV [data-taller]') and pg.query_selector('#tabbar .nokta')
            cek(rol + 'h'); assert pg.is_visible('[data-kesgit]')
            if rol != 'sahip':
                pg.click('[data-kesgit]'); pg.wait_for_timeout(500); assert pg.is_visible('#ks_name'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300); pg.keyboard.press('Escape'); pg.wait_for_timeout(400); assert not pg.is_visible('#talV'); pg.click('[data-kesgec]'); pg.wait_for_timeout(200); assert not pg.query_selector('[data-kesgit]')
            pg.click('#homeV [data-taller]'); pg.wait_for_timeout(600); sigar('kutu'); cek(rol + 'l')
            if rol == 'sahip':
                pg.click('[data-kesv]'); pg.wait_for_timeout(300); assert pg.locator('[data-kid]').count() == 2 and pg.get_attribute('[data-kid] a >> nth=0', 'href') == 'https://www.instagram.com/ornek.hoca/' and pg.evaluate('window.__x === undefined'); sigar('başvurular'); cek('sv')
                pg.click('[data-kid] >> nth=0 >> [data-kkar="onayli"]'); pg.wait_for_timeout(300); assert kes()[-1] == ['kesfet_karar', {'p_id': 'b1', 'p_durum': 'onayli'}] and not pg.query_selector('#talV header .tlR'); pg.on('dialog', lambda d: d.accept()); pg.click('[data-kid] >> nth=0 >> [data-kkar="red"]'); pg.wait_for_timeout(300); assert kes()[-1][1]['p_durum'] == 'red'
                pg.click('[data-tg]'); pg.wait_for_timeout(300); assert pg.is_visible('.tlL')
            else:
                assert not pg.query_selector('[data-kesv]'), 'başvurular başka öğretmene göründü'; pg.click('[data-kesb]'); pg.wait_for_timeout(200); K = lambda: (pg.click('[data-ksk]'), pg.wait_for_timeout(250)); E = lambda: pg.inner_text('#talV .err')
                K(); assert 'Adınızı' in E(); pg.fill('#ks_name', 'Örnek Öğretmen'); K(); assert 'Instagram' in E(); pg.fill('#ks_ig', 'https://www.instagram.com/ornek.hoca/?hl=tr'); K(); assert 'sınıf' in E(); pg.click('[data-ksg="7"]'); pg.click('[data-ksg="8"]'); K(); assert 'şehri' in E(); pg.fill('#ks_seh', 'Örnekşehir'); pg.fill('#ks_bio', 'LGS matematik'); sigar('başvuru'); cek('b'); K(); pg.wait_for_timeout(300)
                b = [x[1]['p'] for x in kes() if x[0] == 'kesfet_basvur']; assert b == [{'name': 'Örnek Öğretmen', 'instagram': 'ornek.hoca', 'grades': ['7', '8'], 'bio': 'LGS matematik'}], b
                assert 'görünüyorsunuz' in T() and pg.is_visible('.tlL'); cek('bs'); pg.click('[data-kesb]'); pg.wait_for_timeout(200); assert pg.input_value('#ks_ig') == 'ornek.hoca'; pg.uncheck('[data-kister]'); pg.wait_for_timeout(100); K(); pg.wait_for_timeout(300); assert kes()[-1][0] == 'kesfet_cik' and 'görünmek istiyorum' in T()
            pg.keyboard.press('Escape'); pg.wait_for_timeout(400); assert not pg.is_visible('#talV') and pg.is_visible('#homeV')
    elif MODE == 'tel':
        # öğrenci telefonu: numara biçimi, forma yazma, kutudaki simge, Ara / WhatsApp penceresi (veritabanına giden satır __ups'ta)
        src = SITE.parent.joinpath('app.js').read_text(encoding='utf-8'); a = src.index('function telYaz'); fn = src[a:src.index('\n}\n', a) + 2]; g = '0500 123 45 67'
        f = pg.evaluate("s => { const t = eval('(' + s + ')'); return ['', '0500 123 45 67', '5001234567', '+90 500 123 45 67', '00905001234567', '905001234567', '(0212) 123 45 67', '+49 151 23456789', '123', '0500 123 45 6', 'abc', '0500 123 45 678', '+90 500 123'].map(t); }", fn)
        assert f == ['', g, g, g, g, g, '0212 123 45 67', '+4915123456789', None, None, None, None, None], f
        pg.click('#tabbar button[data-page="prog"]'); pg.wait_for_timeout(700); png = os.environ.get('TELPNG')
        if os.environ.get('FULL'):
            # dolu günde herkeste numara varken üç düğme kutuya sığıyor, üst üste binmiyor; eşit boyda
            k = pg.evaluate("() => [...document.querySelectorAll('#tFeed > .post:not(.clone) .slot.hm')].map(s => { const S = s.getBoundingClientRect(), b = [...s.querySelectorAll('.mb')].map(e => e.getBoundingClientRect()); return [b.length, b.every(r => r.left >= S.left && r.right <= S.right && r.bottom <= S.bottom), b.every((r, i) => b.every((q, j) => i === j || r.right <= q.left + 0.5 || q.right <= r.left + 0.5 || r.bottom <= q.top + 0.5 || q.bottom <= r.top + 0.5)), Math.round(Math.min(...b.map(r => r.width))), Math.round(Math.min(...b.map(r => r.height)))]; })")
            print('telefon düğmeleri', k); pg.screenshot(path=png + '4.png') if png else None
            assert any(x[0] == 3 for x in k) and all(x[0] in (2, 3) and x[1] and x[2] and x[3] >= 20 and x[4] >= 22 for x in k), k
        else:
            kutu = '#tFeed > .post:not(.clone) .day.today .slot.f >> nth=0'; ad = pg.inner_text(kutu + ' >> .nm'); ups = "() => window.__ups.filter(x => x[0] === 'students').map(x => x[1]).pop()"
            def ac(): pg.click(kutu + ' >> .t'); pg.wait_for_selector('#scrim.open'); pg.wait_for_timeout(120)
            def tel(): return pg.locator(kutu + ' >> [data-tel]').count()
            assert tel() == 0
            ac(); pg.fill('#edT2', '0500 12'); pg.click('#edF button[type=submit]'); assert pg.is_visible('#scrim.open') and 'Telefon' in pg.inner_text('#edE'), 'yanlış numara kabul edildi'
            pg.fill('#edT2', '+90 500 123 45 67'); pg.click('#edF button[type=submit]'); pg.wait_for_timeout(600); u = pg.evaluate(ups); assert u['phone'] == g and u['name'] == ad and tel() == 1, u
            if png: pg.wait_for_timeout(5500); pg.screenshot(path=png + '1.png')
            pg.click(kutu + ' >> [data-tel]'); pg.wait_for_timeout(400); assert pg.is_visible('#telScrim') and not pg.is_visible('#scrim')
            assert [pg.get_attribute('#telC', 'href'), pg.get_attribute('#telW', 'href'), pg.inner_text('#telN'), pg.inner_text('#telT')] == ['tel:+905001234567', 'https://wa.me/905001234567', g, ad]
            if png: pg.screenshot(path=png + '2.png')
            pg.keyboard.press('Escape'); pg.wait_for_timeout(400); assert not pg.is_visible('#telScrim')
            # aynı öğrencide numara gelir; başka ada geçince eski numara taşınmaz, yeni yazılan silinmez
            ac(); assert pg.input_value('#edT2') == g
            if png: pg.screenshot(path=png + '3.png')
            pg.fill('#edN', 'Yeni Öğrenci'); pg.press('#edN', 'Tab'); pg.wait_for_timeout(80); assert pg.input_value('#edT2') == '', 'önceki öğrencinin numarası taşındı'
            pg.fill('#edT2', '05009998877'); pg.fill('#edN', 'Yeni Öğrencim'); pg.press('#edN', 'Tab'); pg.wait_for_timeout(80); assert pg.input_value('#edT2') == '05009998877'
            pg.click('#edX2'); pg.wait_for_timeout(300)
            # numara silinince simge kalkar, konu durur; yalnız numara varken "son ders" tarihi uydurulmaz
            assert u['date'] == '' or u['topic'] or u['hw'], u
            ac(); pg.fill('#edK', 'Kesirler'); pg.fill('#edT2', ''); pg.click('#edF button[type=submit]'); pg.wait_for_timeout(600); u = pg.evaluate(ups); assert u['phone'] == '' and u['topic'] == 'Kesirler' and tel() == 0, u
    elif MODE == 'yaz':
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(500)
        # + kutunun sağ üst köşesinde, başlığa değmiyor; başlık öteki bölümlerle aynı yükseklikte
        y = pg.evaluate("() => { const b = document.querySelector('#nFeed > .post:not(.clone) .dhadd'), d = b.closest('.day'), h = d.querySelector('h2'), g = document.createRange(); g.selectNodeContents(h); const B = b.getBoundingClientRect(), D = d.getBoundingClientRect(), H = g.getBoundingClientRect(), o = document.querySelector('#nFeed > .post:not(.clone) .day:not(.k-home):not(:has(.dhadd))'); return [D.right - B.right, B.top - D.top, B.left - H.right, (H.top - D.top) - (o.querySelector('h2').getBoundingClientRect().top - o.getBoundingClientRect().top)].map(Math.round); }")
        print('artı', y); assert 0 <= y[0] <= 26 and 0 <= y[1] <= 34 and abs(y[3]) <= 8, y
        pop = pg.evaluate("() => { const c = document.createElement('canvas').getContext('2d'), w = f => { c.font = '20px ' + f; return c.measureText('Yazılıya Hazırlık').width; }; return w('Poppins, monospace') !== w('monospace'); }"); assert (y[2] >= 2 and abs(y[3]) <= 3) or not pop, y   # Poppins yoksa (GitHub) yedek yazı daha geniş
        pg.evaluate("document.querySelector('#nFeed [data-yazadd]').click()"); pg.wait_for_timeout(400)
        print('ntG', pg.eval_on_selector('#ntG', 'e=>e.value'), 'foHidden', pg.eval_on_selector('#ntFo', 'e=>e.hidden'))
        pg.screenshot(path=str(OUT / 'yaz_dlg.png'))
        pg.fill('#ntL', 'drive.google.com/file/d/abc'); pg.fill('#ntB', '9. sınıf 1. dönem 1. yazılı')
        pg.click('#ntF button[type=submit]'); pg.wait_for_timeout(1200)
        pg.screenshot(path=str(OUT / 'yaz.png'))
    elif MODE == 'pdf':
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(500)
        pg.evaluate("document.querySelector('#nFeed [data-yazadd]').click()"); pg.wait_for_timeout(400)
        pg.set_input_files('#ntFile', os.environ['PDF']); pg.wait_for_timeout(4000)
        print('fn', pg.text_content('#ntFn'), 'thumb', pg.eval_on_selector('#ntTh', 'e=>!e.hidden && (e.src||"").length'))
        pg.screenshot(path=str(OUT / 'pdf_dlg.png'))
        pg.click('#ntF button[type=submit]'); pg.wait_for_timeout(1500)
        print('msg', pg.text_content('#ntE'))
        pg.evaluate("const f=document.getElementById('nFeed'); f.scrollTo({top: f.children[0].offsetTop - f.offsetTop})"); pg.wait_for_timeout(600)
        pg.screenshot(path=str(OUT / 'pdf.png'))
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
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(500)
        pg.evaluate("document.querySelector('#nFeed [data-yazadd]').click()"); pg.wait_for_timeout(400)
        pg.set_input_files('#ntFile', os.environ['PDF']); pg.wait_for_timeout(3500)
        pg.click('#ntF button[type=submit]'); pg.wait_for_timeout(1500)
        pg.evaluate("(()=>{const f=document.getElementById('nFeed');f.scrollTo({top:f.children[1].offsetTop-f.offsetTop})})()"); pg.wait_for_timeout(600); pg.click('#nFeed > .post:not(.clone) >> nth=1 >> .ncard[data-pid] >> nth=0'); pg.wait_for_timeout(300)
        pg.click('#tAbar [data-pa=save]'); pg.wait_for_timeout(1300)
        pg.screenshot(path=str(OUT / 'tbar.png'))
        print('sel', len(pg.query_selector_all('#notesL .ncard.sel')), 'saved', len(pg.query_selector_all('#nFeed .svl .ncard')), 'bar visible', pg.is_visible('#tAbar'))
        pg.click('#tAbar [data-pa=edit]'); pg.wait_for_timeout(400)
        print('edit open', pg.eval_on_selector('#ntScrim','e=>e.classList.contains("open")'))
        pg.click('#ntX'); pg.wait_for_timeout(300)
        pg.click('#tabbar button[data-page="prog"]'); pg.wait_for_timeout(400)
        print('bar on prog', pg.is_visible('#tAbar'))
    elif MODE == 'full':
        pg.wait_for_timeout(600); pg.screenshot(path=str(OUT / 'full.png'))
        print('classes', pg.evaluate("[...document.querySelectorAll('#tFeed > .post:not(.clone)')].map(p=>p.className+':'+(p.scrollHeight<=document.getElementById('tFeed').clientHeight+1))"))
    elif MODE == 'tabs':
        def ab(): return pg.evaluate("(()=>{const b=document.querySelector('#todayV .abar');if(!b)return 'none';const r=b.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),b.style.bottom,b.style.left,getComputedStyle(b).display]})()")
        pg.wait_for_timeout(500); print('start', ab())
        pg.evaluate("const f=document.getElementById('tFeed'); f.scrollTo({top: f.children[3].offsetTop - f.offsetTop})"); pg.wait_for_timeout(700); print('scrolled', ab())
        for t in ['notes','prog','pay','prog','notes','pay','prog']:
            pg.click('#tabbar button[data-page="%s"]' % t); pg.wait_for_timeout(500); print(t, ab())
        pg.screenshot(path=str(OUT / 'tabs.png'))
    elif MODE == 'lpost':
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(700)
        print(pg.evaluate("(()=>{const f=document.getElementById('nFeed'),p=f.children[0],po=p.querySelector('.poster');const fr=f.getBoundingClientRect(),pr=po.getBoundingClientRect();return {feedBottom:Math.round(fr.bottom),posterBottom:Math.round(pr.bottom),postH:p.scrollHeight,feedH:f.clientHeight,tab:Math.round(document.querySelector('#tabbar').getBoundingClientRect().top)}})()"))
        pg.screenshot(path=str(OUT / 'lpost.png'))
    elif MODE == 'dbg':
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(700)
        print('pre', pg.evaluate("(()=>{const b=document.querySelector('#nFeed [data-yazadd]');const r=b.getBoundingClientRect();const pts=[[r.left+r.width/2,r.top+r.height/2],[r.left+5,r.top+5],[r.right-5,r.bottom-5]];return pts.map(p=>{const e=document.elementFromPoint(p[0],p[1]);return e.tagName+'.'+e.className})})()"))
        r = pg.evaluate("(()=>{const r=document.querySelector('#nFeed [data-yazadd]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
        pg.mouse.click(r[0], r[1]); pg.wait_for_timeout(600)
        print('mouse scrim', pg.eval_on_selector('#ntScrim','e=>e.classList.contains("open")'))
        pg.evaluate("document.querySelector('#nFeed [data-yazadd]').click()"); pg.wait_for_timeout(600)
        print('jsclick scrim', pg.eval_on_selector('#ntScrim','e=>e.classList.contains("open")'), pg.evaluate("document.querySelectorAll('#nFeed [data-yazadd]').length"))
        print('scrim', pg.eval_on_selector('#ntScrim','e=>e.classList.contains("open")'), pg.evaluate("(()=>{const b=document.querySelector('#ntF button[type=submit]');const r=b.getBoundingClientRect();return [r.top,r.bottom,innerHeight,getComputedStyle(b).visibility]})()"))
        pg.screenshot(path=str(OUT / 'dbg.png'))
        print(pg.evaluate("(()=>{const b=document.querySelector('#nFeed [data-yazadd]');const r=b.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height),e.tagName+'.'+e.className, getComputedStyle(b).position, getComputedStyle(b).zIndex, getComputedStyle(b).pointerEvents]})()"))
    elif MODE == 'gest':
        cdp = pg.context.new_cdp_session(pg)
        for tab, fid in [('prog','tFeed'),('notes','nFeed'),('pay','payFeed')]:
            pg.click('#tabbar button[data-page="%s"]' % tab); pg.wait_for_timeout(600)
            r = pg.evaluate("(id=>{const r=document.getElementById(id).getBoundingClientRect();return [r.left+r.width/2, r.top+r.height/2]})('%s')" % fid)
            b = pg.evaluate("document.getElementById('%s').scrollTop" % fid)
            pg.mouse.move(r[0], r[1]); pg.mouse.wheel(0, 400)
            pg.wait_for_timeout(1200)
            print(tab, 'scrollTop', b, '->', pg.evaluate("document.getElementById('%s').scrollTop" % fid))
    elif MODE == 'fgrid':
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(500)
        if os.environ.get('PDF'):
            pg.evaluate("document.querySelector('#nFeed [data-yazadd]').click()"); pg.wait_for_timeout(400)
            pg.select_option('#ntG', '5'); pg.wait_for_timeout(200)
            pg.set_input_files('#ntFile', os.environ['PDF']); pg.wait_for_timeout(3500)
            pg.evaluate("document.querySelector('#ntF button[type=submit]').click()"); pg.wait_for_timeout(1500)
        print('thumbs stored', pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('krcThumbs')||'{}')).length"), 'cache has thumb', pg.evaluate("(localStorage.getItem('krcCache')||'').indexOf('data:image')>=0"))
        pg.reload(); pg.wait_for_timeout(1500)
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(500)
        pg.evaluate("const f=document.getElementById('nFeed'); f.scrollTo({top: f.querySelectorAll(':scope > .post:not(.clone)')[2].offsetTop - f.offsetTop})"); pg.wait_for_timeout(700)
        print('imgs after reload', pg.evaluate("document.querySelectorAll('#nFeed img').length"))
        pg.screenshot(path=str(OUT / 'fgrid1.png'))
        pg.evaluate("document.querySelector('#nFeed > .post:nth-child(4) .fgrid>details>summary').click()"); pg.wait_for_timeout(500)
        pg.screenshot(path=str(OUT / 'fgrid2.png'))
    elif MODE == 'home':
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(600)
        pg.screenshot(path=str(OUT / 'home.png'))
        # kitap rafı: 4 raf, 14 kitap; yazı kitaptan taşmıyor, kitap raftan taşmıyor, kendi rafının tahtasında duruyor
        k = pg.evaluate("() => { const o = []; document.querySelectorAll('#nFeed > .post:not(.clone) .bk').forEach(e => { const r = e.getBoundingClientRect(), t = e.closest('.raf').querySelector('.tah').getBoundingClientRect(); let y = 0; e.querySelectorAll('.bkB,.bkK').forEach(s => { const g = document.createRange(); g.selectNodeContents(s); const q = g.getBoundingClientRect(); y = Math.max(y, q.right - r.right, r.left + 7 - q.left, q.bottom - r.bottom, r.top - q.top); }); o.push([e.getAttribute('aria-label'), Math.round(y * 10) / 10, Math.round(Math.abs(t.top - r.bottom)), r.right <= t.right + 1 && r.left >= t.left - 1]); }); return o; }")
        pop = pg.evaluate("() => { const c = document.createElement('canvas').getContext('2d'), w = f => { c.font = '20px ' + f; return c.measureText('Kaydedilenler').width; }; return w('Poppins, monospace') !== w('monospace'); }")
        print('kitaplar', k); assert len(k) == 14 and all(x[2] <= 1 and x[3] for x in k) and (not pop or all(x[1] <= 0.6 for x in k)), k
        assert pg.evaluate("() => getComputedStyle(document.getElementById('tAbar')).visibility") == 'hidden', 'klasörlerde yan düğmeler görünüyor'
        pg.click('#nFeed > .post:not(.clone) .bk[data-sub="7"]'); pg.wait_for_timeout(1300)
        assert pg.evaluate("() => [...document.querySelectorAll('#nFeed > .post:not(.clone) .k-o .grp.lv1[open]')].map(d => d.dataset.sub).join()") == '7', 'dokunulan kitap açılmadı'
        assert pg.evaluate("() => { const o = [...document.querySelectorAll('#nFeed > .post:not(.clone) :is(.k-o,.k-l,.k-y)')], c = o[0].querySelector('.grp[data-sub=\"7\"]'), d = o[0].querySelector('.grp[data-sub=\"8\"]'); return [o.reduce((n, p) => n + p.querySelectorAll('.lv2').length, 0), o.map(p => p.querySelectorAll('.lv1').length).join(), c.querySelector('.gl').textContent, d.querySelectorAll(':scope > .gl > .ngrid > .ncard').length]; }") == [0, '4,4,4', 'Henüz dosya yok.', 2], 'sınıfta tema klasörü var ya da dosyalar eksik'
        pg.click('#nFeed > .post:not(.clone) .k-o .grp.lv1[data-sub="5"] > summary'); pg.wait_for_timeout(400)
        assert pg.evaluate("() => [...document.querySelectorAll('#nFeed > .post:not(.clone) .k-o .grp.lv1[open]')].map(d => d.dataset.sub).join()") == '5', 'öteki kitap rafa dönmedi'
        pg.evaluate("() => document.querySelectorAll('#nFeed > .post:not(.clone) .k-o details').forEach(d => { d.open = false; })"); pg.wait_for_timeout(500)
        assert pg.evaluate("() => getComputedStyle(document.getElementById('tAbar')).visibility") == 'hidden', 'kapalı klasörlerde yan düğmeler görünüyor'
        pg.evaluate("() => { const c = document.querySelector('#nFeed > .post:not(.clone) .k-o .ncard'); for (let d = c.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; c.scrollIntoView({ block: 'center' }); }"); pg.wait_for_timeout(700)
        assert pg.evaluate("() => getComputedStyle(document.getElementById('tAbar')).visibility") == 'visible', 'dosya varken yan düğmeler yok'
        print('after tap scrollTop', pg.evaluate("document.getElementById('nFeed').scrollTop"), 'target', pg.evaluate("(()=>{const f=document.getElementById('nFeed');return f.children[2].offsetTop-f.offsetTop})()"))
        pg.screenshot(path=str(OUT / 'home2.png'))
    elif MODE == 'offline':
        pg.context.set_offline(True); pg.evaluate("dispatchEvent(new Event('offline'))"); pg.wait_for_timeout(300)
        print('bar visible', pg.is_visible('#offBar'))
        pg.screenshot(path=str(OUT / 'offline.png'))
        pg.click('#tFeed > .post:not(.clone) >> nth=0 >> .slot.f >> nth=0 >> [data-mark="done"]'); pg.wait_for_timeout(400)
        q = pg.evaluate("JSON.parse(localStorage.getItem('krcQueue')||'[]').length")
        print('queued', q, 'bar text', pg.text_content('#offBar'), 'done tiles', len(pg.query_selector_all('#tFeed .slot.done')))
        pg.screenshot(path=str(OUT / 'offline2.png'))
        pg.context.set_offline(False); pg.evaluate("dispatchEvent(new Event('online'))"); pg.wait_for_timeout(1200)
        print('bar after online', pg.is_visible('#offBar'), 'queue after', pg.evaluate("JSON.parse(localStorage.getItem('krcQueue')||'[]').length"))
    elif MODE == 'fuzz':
        pg.on('dialog', lambda d: (print('DIALOG', d.message), d.dismiss()))
        pg.wait_for_timeout(600); pg.screenshot(path=str(OUT / 'fuzz1.png'))
        for t in ['notes','pay','prog']:
            pg.click('#tabbar button[data-page="%s"]' % t); pg.wait_for_timeout(600)
            pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(400)
        pg.screenshot(path=str(OUT / 'fuzz2.png'))
        print('xss', pg.evaluate('window.__x||0'))
    elif MODE == 'sikayet':
        # sade menü, şikâyet / sorun bildirme, gelen bildirimler, hesap silme
        rol = os.environ.get('ROL', ''); T = lambda: pg.inner_text('#talV'); son = lambda ad: [x[1] for x in pg.evaluate('window.__sik || []') if x[0] == ad]
        cek = lambda ad: pg.screenshot(path=str(OUT / f'sik_{rol or "o"}_{ad}.png'))
        def dolas():
            pg.click('#moreB'); pg.wait_for_timeout(300); d = pg.evaluate("[...document.querySelectorAll('#mnA .ghost')].filter(e => e.offsetParent).map(e => e.innerText.trim())"); cek('menu'); pg.click('#ayarB'); pg.wait_for_timeout(200); cek('ayar')
            assert pg.is_visible('#menuScrim .mnY a[href="kullanim-sartlari.html"]') and not pg.is_visible('#mnA') and pg.is_visible('#mnB') and pg.is_visible('#bakB'); pg.click('#mnG'); assert pg.is_visible('#mnA'); pg.click('#ayarB'); return d
        if rol == 'sahip':
            pg.click('#tabbar button[data-page="home"]'); pg.wait_for_timeout(900); assert '3 yeni' in pg.inner_text('[data-sikler]'); cek('ana'); dolas(); assert not pg.is_visible('#silB') and 'Gelen Bildirimler (3 yeni)' in pg.inner_text('#bilB')
            pg.click('#bilB'); pg.wait_for_timeout(400); assert pg.locator('[data-skid]').count() == 3 and '<img' in T() and not pg.evaluate('window.__x||0'); cek('liste')
            pg.on('dialog', lambda d: d.accept()); pg.click('[data-skid="r1"] [data-skk="kaldirildi"]'); pg.wait_for_timeout(300); assert son('sikayet_karar')[-1] == {'p_id': 'r1', 'p_durum': 'kaldirildi'} and pg.is_visible('[data-skid="r1"] >> text=Yeniden Yayınla'); assert pg.locator('[data-skid="r3"] [data-skk]').count() == 1
        else:
            d = dolas(); assert 5 <= len(d) <= 6, d
            pg.click('#bilB'); pg.wait_for_timeout(300); assert not pg.is_visible('#menuScrim .sheet'); pg.click('[data-skgon]'); assert 'neden seçin' in T(); pg.click('[data-skn="calismiyor"]'); pg.fill('#skNot', 'Deneme <b>not</b>'); cek('sorun'); pg.click('[data-skgon]'); pg.wait_for_timeout(300); assert 'ulaştı' in T() and {k: v for k, v in son('sikayet_gonder')[-1]['p'].items() if v is not None} == {'kind': 'sorun', 'neden': 'calismiyor', 'aciklama': 'Deneme <b>not</b>'}; pg.click('[data-skkapat]'); pg.wait_for_timeout(400); assert not pg.is_visible('#talV')
            pg.click('#moreB'); pg.click('#ayarB'); pg.click('#silB'); pg.wait_for_timeout(300); assert pg.is_disabled('[data-sksil]'); pg.fill('#skOnay', 'evet'); assert pg.is_disabled('[data-sksil]'); pg.fill('#skOnay', 'sil'); assert pg.is_enabled('[data-sksil]'); cek('sil')
            pg.go_back(); pg.wait_for_timeout(300); assert not pg.is_visible('#talV') and not son('hesabimi_sil')
            pg.click('#moreB'); pg.click('#ayarB'); pg.click('#silB'); pg.wait_for_timeout(300); pg.fill('#skOnay', 'SİL'); pg.click('[data-sksil]'); pg.wait_for_timeout(700); assert pg.evaluate('window.__rm') == [['u1/a.pdf']] and son('hesabimi_sil') == [{'p_onay': 'SIL'}] and not pg.is_visible('#talV')
        print('sikayet ok')
    elif MODE == 'bak':
        pg.click('#moreB'); pg.wait_for_timeout(300)
        pg.click('#ayarB'); pg.wait_for_timeout(200)
        with pg.expect_download() as dl: pg.click('#bakB')
        d = dl.value; path = d.path(); import json; j = json.load(open(path)); print('backup keys', sorted(j.keys()), 'name', d.suggested_filename)
    elif MODE == 'perf':
        print('perf', pg.evaluate("(()=>{const n=performance.getEntriesByType('navigation')[0];return {dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd)}})()"))
        print('render ms', pg.evaluate("(()=>{const t=performance.now();for(let i=0;i<10;i++){document.querySelector('#tabbar button[data-page=notes]').click();document.querySelector('#tabbar button[data-page=prog]').click();}return Math.round((performance.now()-t)/10)})()"))
        print('dom nodes', pg.evaluate("document.getElementsByTagName('*').length"))
    elif MODE == 'teachwin':
        pg.wait_for_timeout(800)
        print('teacher view', pg.is_visible('#appV'), 'student view', pg.is_visible('#stuV'), 'url', pg.url)
    elif MODE == 'sessdrop':
        pg.wait_for_timeout(500)
        pg.context.set_offline(True); pg.evaluate("dispatchEvent(new Event('offline'))")
        pg.evaluate("window.__authcb && window.__authcb('SIGNED_OUT', null)"); pg.wait_for_timeout(500)
        print('teacher still', pg.is_visible('#appV'), 'auth', pg.is_visible('#authV'), 'cache', pg.evaluate("!!localStorage.getItem('krcCache')"))
        pg.context.set_offline(False)
        pg.click('#moreB'); pg.wait_for_timeout(300); assert pg.locator('#mnA .ghost:visible').count() <= 7; pg.click('#outB'); pg.evaluate("window.__authcb('SIGNED_OUT', null)"); pg.wait_for_timeout(500)
        print('after real logout auth', pg.is_visible('#authV'), 'cache', pg.evaluate("!!localStorage.getItem('krcCache')"))
    elif MODE == 'libfeed':
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(500)
        pg.screenshot(path=str(OUT / 'lib1.png'))
        for i in range(2):
            pg.evaluate("const f=document.getElementById('nFeed'); f.scrollTo({top: f.children[%d].offsetTop - f.offsetTop})" % (i+1)); pg.wait_for_timeout(500)
            pg.screenshot(path=str(OUT / ('lib%d.png' % (i+2))))
        pg.evaluate("const f=document.getElementById('nFeed'); f.scrollTo({top: f.children[3].offsetTop - f.offsetTop})"); pg.wait_for_timeout(500)
        pg.screenshot(path=str(OUT / 'lib5.png'))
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
        for t in ('prog', 'kos', 'notes'): pg.click('#tabbar button[data-page="%s"]' % t); pg.wait_for_timeout(300); assert not pg.is_visible('#anonBar')
        pg.click('#moreB'); pg.wait_for_timeout(300); assert pg.is_visible('#epM'); pg.click('#menuX'); pg.wait_for_timeout(200)
        pg.click('#tabbar button[data-page="home"]'); pg.wait_for_timeout(400); assert pg.is_visible('#anonBar')
        pg.click('#anonBar'); pg.wait_for_timeout(300); pg.fill('#anE', 'a@b.co'); pg.click('#anBtn'); pg.wait_for_timeout(300)
        print('ok', pg.text_content('#anOk')[:30])
        pg.screenshot(path=str(OUT / 'anon_sheet.png'))
        assert pg.is_visible('#anonBar') and (pg.is_visible('#payTab') == (os.environ['ANON'] != 'student'))
    elif MODE == 'guestgone':
        # boş misafir hesabı sunucuda silindi: oturum yenilenemez → aynı türde yeni misafir sessizce açılır; e-postalı hesapta giriş ekranı
        pg.evaluate("window.__anon=null; window.__authcb('SIGNED_OUT', null)"); pg.wait_for_timeout(1900)
        pg.evaluate("window.__authcb('SIGNED_OUT', null)"); pg.wait_for_timeout(500)
        an = pg.evaluate('JSON.stringify(window.__anon)'); auth = pg.is_visible('#authV')
        print('anon', an, 'auth', auth)
        if os.environ.get('ANON'): assert an and os.environ['ANON'] in an and not auth
        else: assert an == 'null' and auth
    elif MODE == 'start':
        pg.screenshot(path=str(OUT / 'start0.png'))
        pg.click('#aStart'); pg.wait_for_timeout(200); pg.screenshot(path=str(OUT / 'start1.png'))
        assert not pg.query_selector('#aPick [data-kind="parent"]') and 'Veli' in pg.text_content('#aPick [data-kind="student"]')
        pg.click('#aPick [data-kind="student"]'); pg.wait_for_timeout(300)
        print('anon opts', pg.evaluate('JSON.stringify(window.__anon)')[:80])
        assert 'student' in pg.evaluate('JSON.stringify(window.__anon)')
    elif MODE == 'pay':
        pg.click('#tabbar button[data-page="pay"]'); pg.wait_for_timeout(500)
        pg.fill('.post:not(.clone) .ppage .pfee', '600'); pg.keyboard.press('Enter'); pg.wait_for_timeout(400)
        print('fee', pg.input_value('.post:not(.clone) .ppage .pfee'))
        pg.fill('.post:not(.clone) .ppage .pdone', '4'); pg.keyboard.press('Enter'); pg.wait_for_timeout(400)
        print('done', pg.input_value('.post:not(.clone) .ppage .pdone'), pg.text_content('.post:not(.clone) .ppage .pr.big'))
        assert '2.400' in pg.text_content('.post:not(.clone) .ppage .pr.big')
        pg.fill('.post:not(.clone) .ppage .pamt', '1500'); pg.click('.post:not(.clone) .ppage [data-padd]'); pg.wait_for_timeout(400)
        print('lines', pg.locator('.post:not(.clone) .ppage .pyl2').count(), pg.text_content('.post:not(.clone) .ppage .pyl2'))
        # ödeme alınınca ders sayacı sıfırlanır, ödemeye ders notu yazılır, eksik ödeme sonraki döneme kalan olarak geçer
        rs = (pg.input_value('.post:not(.clone) .ppage .pdone'), pg.text_content('.post:not(.clone) .ppage .pr.big'), pg.text_content('.post:not(.clone) .ppage'))
        print('reset', rs[0], rs[1], 'kalan' in rs[2].lower())
        # 4 ders × 600 = 2.400; 1.500 ödendi → 3 ders ödendi sayılmaz: 1.500/600 → kalan 900 = 1 ders + 300 ₺
        assert rs[0] == '1' and '900' in rs[1] and '3 ders' in pg.text_content('.post:not(.clone) .ppage .pyl2') and '(' not in pg.text_content('.post:not(.clone) .ppage .pyl2') and 'Önceki ödemeden kalan' in rs[2]
        pg.click('.post:not(.clone) .ppage [data-pedit]'); pg.wait_for_timeout(200); pg.fill('.post:not(.clone) .ppage .peamt', '1200'); pg.click('.post:not(.clone) .ppage [data-psave]'); pg.wait_for_timeout(400)
        print('edited', pg.text_content('.post:not(.clone) .ppage .pyl2'))
        pg.screenshot(path=str(OUT / 'pay.png'))
        print('edited sayaç', pg.input_value('.post:not(.clone) .ppage .pdone'), pg.text_content('.post:not(.clone) .ppage .pr.big'))
        assert '1.200' in pg.text_content('.post:not(.clone) .ppage .pyl2') and '2 ders' in pg.text_content('.post:not(.clone) .ppage .pyl2') and pg.input_value('.post:not(.clone) .ppage .pdone') == '2' and '1.200' in pg.text_content('.post:not(.clone) .ppage .pr.big')
        pg.click('.post:not(.clone) .ppage [data-pdel]'); pg.wait_for_timeout(400)
        print('after del', pg.locator('.post:not(.clone) .ppage .pyl2').count(), pg.input_value('.post:not(.clone) .ppage .pdone'))
        assert pg.locator('.post:not(.clone) .ppage .pyl2').count() == 0 and pg.input_value('.post:not(.clone) .ppage .pdone') == '4'
        pg.click('.post:not(.clone) .ppage [data-pmode="pesin"]'); pg.wait_for_timeout(400)
        print('pesin', pg.text_content('.post:not(.clone) .ppage .chip'), pg.text_content('.post:not(.clone) .ppage .pr.big'))
        pg.screenshot(path=str(OUT / 'pay_pesin.png'))
        assert ('Peşin' in pg.text_content('.post:not(.clone) .ppage .chip') or 'Ders yok' in pg.text_content('.post:not(.clone) .ppage .chip')) and pg.locator('.post:not(.clone) .ppage >> nth=0 >> .addp').count() == 0
    elif MODE == 'invcode':
        # marka adı girilmemiş yeni öğretmen: "krc-matematik" kodları alınmış olsa da bir kod alabilmeli
        pg.wait_for_timeout(1500)
        pg.evaluate("() => document.getElementById('icB').click()"); pg.wait_for_timeout(1200)
        l = pg.text_content('#icL'); t = pg.evaluate('window.__codeTries || 0'); print('invcode', l, 'krc denemesi', t)
        assert '?bos=ogretmen-' in l and t == 0, l
    elif MODE == 'theme':
        # gece/gündüz düğmesi: tema değişir, saklanır, yenileyince kalır; veli hesabında Ödemeler yok
        bg = lambda: pg.evaluate("() => [document.documentElement.dataset.theme || 'auto', getComputedStyle(document.body).backgroundColor, document.querySelector('#menuScrim .thT').getAttribute('aria-label')]")
        a = bg(); pg.evaluate("() => document.querySelector('#menuScrim .thT').click()"); pg.wait_for_timeout(300); b = bg()
        pg.reload(); pg.wait_for_timeout(1500); c = bg()
        pg.evaluate("() => document.querySelector('#menuScrim .thT').click()"); pg.wait_for_timeout(300); d = bg()
        print('theme', a, b, c, d)
        exp1 = 'dark' if os.environ.get('CS') != 'dark' else 'light'
        assert b[0] == exp1 and c[0] == exp1 and b[1] != a[1] and d[0] != exp1 and b[2] != a[2]
    elif MODE == 'parentpay':
        pg.wait_for_timeout(800)
        hid = pg.evaluate("() => [document.getElementById('payTab').hidden, document.getElementById('tabbar').classList.contains('two'), !!document.querySelector('#hFeed [data-go=pay]')]")
        print('parentpay', hid); assert hid == [True, True, False]
    elif MODE == 'kos':
        # Koş: sınav sayaçları ve zamanlayıcı (başlat → sekme etiketinde süre, duraklat, sıfırla, kronometre)
        pg.click('#tabbar button[data-page="kos"]'); pg.wait_for_timeout(800)
        ex = pg.evaluate("() => [...document.querySelectorAll('#kFeed .kEx')].map(e => e.querySelector('b').textContent + ':' + e.querySelector('.kDays').textContent)")
        print('kos sınavlar', ex); assert len(ex) == 2 and all(x.split(':')[1].isdigit() for x in ex)
        pg.screenshot(path=str(OUT / ('kos_%dx%d_%s.png' % (pg.viewport_size['width'], pg.viewport_size['height'], os.environ.get('CS', 'light')))))
        pg.click('#kFeed [data-ka="start"]'); pg.wait_for_timeout(2300)
        t1 = pg.text_content('#kFeed .kTime'); lab = pg.text_content('#kosTab .kosL'); print('kos çalışıyor', t1, lab)
        assert t1 < '25:00' and ':' in lab
        pg.click('#tabbar button[data-page="prog"]'); pg.wait_for_timeout(1200); lab2 = pg.text_content('#kosTab .kosL'); print('başka sekmede', lab2); assert ':' in lab2
        pg.click('#tabbar button[data-page="kos"]'); pg.wait_for_timeout(700)
        pg.click('#kFeed [data-ka="pause"]'); pg.wait_for_timeout(1200); a = pg.text_content('#kFeed .kTime'); pg.wait_for_timeout(1200); b = pg.text_content('#kFeed .kTime'); print('duraklat', a, b); assert a == b
        pg.click('#kFeed [data-ka="reset"]'); pg.wait_for_timeout(300); assert pg.text_content('#kFeed .kTime') == '25:00' and pg.text_content('#kosTab .kosL') == 'Koş'
        pg.click('#kFeed [data-km="sure"]'); pg.wait_for_timeout(300); pg.click('#kFeed [data-kq="10"]'); pg.wait_for_timeout(300); assert pg.text_content('#kFeed .kTime') == '10:00'
        pg.click('#kFeed [data-km="kron"]'); pg.wait_for_timeout(300); pg.click('#kFeed [data-ka="start"]'); pg.wait_for_timeout(2200); k = pg.text_content('#kFeed .kTime'); print('kronometre', k); assert k >= '00:02'
        pg.click('#kFeed [data-ka="pause"]')
    elif MODE == 'isaret':
        # ✓ kutunun sol altında, ✕ sağ altında ve kutudan taşmıyor; renkler eski tarayıcıda da çalışsın diye light-dark() yok
        for f in ('app.css', 'oyun/oyun.css'): assert 'light-dark(' not in (SITE.parent / f).read_text().replace('light-dark() bilmeyen', ''), f
        pg.click('#tabbar button[data-page="prog"]'); pg.wait_for_timeout(900)
        r = pg.evaluate("() => [...document.querySelectorAll('#tFeed > .post:not(.clone) .slot.hm')].map(s => { const q = s.getBoundingClientRect(), a = s.querySelector('.mb.ok').getBoundingClientRect(), b = s.querySelector('.mb.no').getBoundingClientRect(); return [a.left - q.left, q.right - b.right, q.bottom - a.bottom, q.bottom - b.bottom, b.left - a.right, s.scrollWidth - s.clientWidth].map(Math.round); })")
        print('işaretler', r); assert r and all(2 <= x[0] <= 14 and 2 <= x[1] <= 14 and 2 <= x[2] <= 14 and x[2] == x[3] and x[4] >= 2 and x[5] <= 1 for x in r)
        c = pg.evaluate("() => { document.documentElement.dataset.theme = 'dark'; const f = () => getComputedStyle(document.querySelector('#tFeed .pname')).color, d = f(); document.documentElement.dataset.theme = 'light'; return [d, f()]; }"); print('Matematik yazısı', c); assert c == ['rgb(246, 238, 228)', 'rgb(27, 31, 42)']
    elif MODE == 'tur':
        vw = pg.viewport_size; ek = '%dx%d_%s' % (vw['width'], vw['height'], os.environ.get('CS', 'light'))
        ic = lambda: pg.evaluate("() => { const k = document.querySelector('.turK').getBoundingClientRect(), i = document.querySelector('.turI').getBoundingClientRect(), y = document.querySelector('#tur').classList.contains('yok'); return [k.left >= 0 && k.top >= 0 && k.right <= innerWidth + 1 && k.bottom <= innerHeight + 1, y, Math.max(0, Math.min(k.bottom, i.bottom) - Math.max(k.top, i.top)) * Math.max(0, Math.min(k.right, i.right) - Math.max(k.left, i.left)) / Math.max(1, i.width * i.height)]; }")
        pg.wait_for_selector('#tur.sor', timeout=15000); pg.wait_for_timeout(300); assert 'Ali Hoca' in pg.text_content('.turK') and ic()[0]; pg.screenshot(path=str(OUT / ('tur_0_%s.png' % ek)))
        pg.click('[data-t="bas"]'); top = 0
        while pg.query_selector('#tur'):
            top += 1; pg.wait_for_timeout(1000); r = ic(); print('adım', top, pg.text_content('.turY b'), r); pg.screenshot(path=str(OUT / ('tur_%d_%s.png' % (top, ek))))
            bas = pg.text_content('.turY b')
            assert r[0] and r[2] < 0.62 and (not r[1] or (os.environ.get('EMPTY') and bas == 'Ders bitince')), 'balon dışarıda, hedefsiz ya da hedefi örtüyor'
            # ışığın ortasında gerçekten anlatılan şey mi var
            sec = {'Sekmeler': '#tabbar', 'Haftanın günleri': '.day', 'Ders ekle': '.slot', 'Çalışma ekle': '.slot', 'Ders bitince': '.mk', 'Çalıştınız mı?': '.mk', 'Üç nokta': '#moreB'}.get(bas)
            if sec and not r[1]: assert pg.evaluate("s => { const t = document.querySelector('#tur'), i = t.querySelector('.turI').getBoundingClientRect(); t.style.pointerEvents = 'none'; const k = t.querySelector('.turK'); k.style.pointerEvents = 'none'; const e = document.elementFromPoint((i.left + i.right) / 2, (i.top + i.bottom) / 2); t.style.pointerEvents = k.style.pointerEvents = ''; return !!(e && e.closest(s)); }", sec), ('ışık yanlış yerde', bas)
            pg.click('.turB .btn:not(.sec)'); pg.wait_for_timeout(200); assert top < 9
        assert top >= (3 if os.environ.get('EMPTY') else 5) and pg.evaluate("JSON.parse(localStorage.krcTur).d") == 1
        for i, k in enumerate(['notes', 'kos', 'oyun', 'pay']):
            if not pg.is_visible('#tabbar button[data-page="%s"]' % k): continue
            pg.click('#tabbar button[data-page="%s"]' % k); pg.wait_for_selector('#tur', timeout=15000); pg.wait_for_timeout(900); r = ic(); print('ipucu', k, r); pg.screenshot(path=str(OUT / ('tur_i%d_%s.png' % (i, ek)))); assert r[0] and not r[1]
            pg.click('.turB .btn'); pg.wait_for_timeout(300); assert not pg.query_selector('#tur')
        pg.click('#tabbar button[data-page="kos"]'); pg.wait_for_timeout(2600); assert not pg.query_selector('#tur'), 'ipucu ikinci kez çıktı'
        # menüden yeniden aç, telefonun geri tuşu kapatır
        pg.click('#moreB'); pg.wait_for_timeout(300); pg.click('#menuScrim [data-tur]'); pg.wait_for_timeout(700); assert pg.is_visible('.turK') and pg.is_visible('#tabProg')
        pg.go_back(); pg.wait_for_timeout(500); assert not pg.query_selector('#tur') and pg.is_visible('#appV')
        # “Şimdi Değil” deyince bir daha ne tur ne ipucu
        pg.evaluate("localStorage.removeItem('krcTur')"); pg.reload(); pg.wait_for_timeout(1500)
        if pg.locator('#splash').count(): pg.locator('#splash').click(); pg.wait_for_timeout(600)
        pg.wait_for_selector('#tur.sor', timeout=15000); pg.click('[data-t="gec"]'); pg.wait_for_timeout(300)
        pg.click('#tabbar button[data-page="notes"]'); pg.wait_for_timeout(2600); assert not pg.query_selector('#tur')
    elif MODE == 'oyun':
        # Oyunlarım: sekme açılınca dosyalar iner, liste gelir, oyun açılır, ✕ ve geri tuşu adım adım döner
        bt = pg.query_selector_all('#tabbar button'); say = [b.text_content().strip() for b in bt if b.is_visible()]; print('sekmeler', say); assert 'Oyunlarım' in say and say.index('Oyunlarım') == 3
        assert pg.evaluate("() => !window.KRCOyun"), 'oyun dosyaları sekme açılmadan inmiş'
        pg.click('#tabbar button[data-page="oyun"]'); pg.wait_for_selector('#oyL .oyCard', timeout=15000); pg.wait_for_timeout(500)
        for g in (5, 6, 7, 8):
            pg.click('#oyL [data-oyg="%d"]' % g); pg.wait_for_timeout(200)
            c = pg.evaluate("() => [document.querySelectorAll('#oyL .oyCard').length, document.querySelectorAll('#oyL .oyTm').length]"); print(g, 'oyun, tema', c); assert c[0] >= 17 and c[1] >= 7
            bol = pg.evaluate("""() => { const o = [], R = document.createRange(); document.querySelectorAll('#oyL .oyCard b, #oyL .oyCard small, #oyL .oyTm').forEach(e => { const W = document.createTreeWalker(e, 4); let n; while ((n = W.nextNode())) for (const m of n.data.matchAll(/[^\\s-]+/g)) { R.setStart(n, m.index); R.setEnd(n, m.index + m[0].length); if (new Set([...R.getClientRects()].map(r => Math.round(r.top))).size > 1) o.push(m[0]); } }); return o; }""")
            pop = pg.evaluate("() => { const c = document.createElement('canvas').getContext('2d'), w = f => { c.font = '20px ' + f; return c.measureText('Bölen Balonları').width; }; return w('Poppins, monospace') !== w('monospace'); }")
            assert not bol or not pop, ('ortasından bölünen kelime', g, bol)   # Poppins yoksa (GitHub) yedek yazı daha geniş, ölçülmez
            pg.screenshot(path=str(OUT / ('oyun_%d_%dx%d_%s.png' % (g, pg.viewport_size['width'], pg.viewport_size['height'], os.environ.get('CS', 'light')))))
        pg.evaluate("() => { document.querySelector('.oypage').scrollTop = 400; }"); sc = pg.evaluate("() => document.querySelector('.oypage').scrollTop")
        pg.evaluate("() => document.querySelector('[data-oy=\"g8-kapat\"]').click()"); pg.wait_for_timeout(350); assert pg.evaluate("() => KRCOyun._t.scr") == 'intro'
        pg.click('.oyLv[data-lv="0"]'); pg.wait_for_timeout(400); assert pg.evaluate("() => KRCOyun._t.scr") == 'play'
        pg.click('.oyPlay [data-o="x"]'); pg.wait_for_timeout(350); assert pg.evaluate("() => KRCOyun._t.scr") == 'intro'
        pg.go_back(); pg.wait_for_timeout(400); assert pg.query_selector('.oyPlay') is None and pg.is_visible('#oyL')
        assert abs(pg.evaluate("() => document.querySelector('.oypage').scrollTop") - sc) < 3, 'liste yerinden oynadı'
        pg.click('#tabbar button[data-page="home"]'); pg.wait_for_timeout(600); pg.click('#tabbar button[data-page="oyun"]'); pg.wait_for_timeout(700); assert pg.query_selector_all('#oyL .oyCard')
        # ana sayfa: son oynanan oyun kartı; dokununca o oyunun girişi açılır
        pg.click('#tabbar button[data-page="home"]'); pg.wait_for_timeout(700); t = pg.text_content('#homeV [data-oyac]'); print('son oyun', ' '.join(t.split())); assert 'Üçgeni Kapat' in t and '/9' in t
        pg.screenshot(path=str(OUT / ('sonoyun_%dx%d_%s.png' % (pg.viewport_size['width'], pg.viewport_size['height'], os.environ.get('CS', 'light')))))
        pg.click('#homeV [data-oyac]'); pg.wait_for_timeout(900); assert pg.evaluate("() => KRCOyun._t.scr + KRCOyun._t.G.id") == 'introg8-kapat'
        pg.go_back(); pg.wait_for_timeout(500); assert pg.is_visible('#oyL') and pg.query_selector('.oyPlay') is None
    elif MODE == 'paypesin':
        # dersi ✓ işaretle → Ödemeler'de sayaç 1; ödeme al → sayaç 0, notta ders tarihi; ödemeden sonra yeni ders → sayaç 1
        pg.click('#tabbar button[data-page="prog"]'); pg.wait_for_timeout(700)
        nm = pg.evaluate("() => { const sl = [...document.querySelectorAll('#tFeed > .post:not(.clone) .slot.f')].find(x => x.getBoundingClientRect().height && x.getBoundingClientRect().top >= 0 && x.querySelector('.mb.ok') && x.querySelector('.nm')); window.__sl = sl; return sl.querySelector('.nm').textContent.trim(); }")
        pg.evaluate("() => window.__sl.querySelector('.mb.ok').click()"); pg.wait_for_timeout(500)
        pg.click('#tabbar button[data-page="pay"]'); pg.wait_for_timeout(600)
        sel = pg.evaluate("n => { const s = [...document.querySelectorAll('#payFeed > .post:not(.clone) .ppage')].find(x => x.dataset.name === n); return s ? s.closest('.post').dataset.day : null; }", nm)
        print('payreset öğrenci', nm, sel)
        card = '#payFeed > .post:not(.clone)[data-day="%s"] .ppage' % sel
        pg.evaluate("c => { const e = document.querySelector(c).closest('.post'); const f = document.getElementById('payFeed'); f.style.scrollBehavior = 'auto'; f.scrollTop = e.offsetTop - f.offsetTop; }", card); pg.wait_for_timeout(400)
        pg.fill(card + ' .pfee', '500'); pg.keyboard.press('Enter'); pg.wait_for_timeout(500)
        pg.click(card + ' [data-pmode="pesin"]'); pg.wait_for_timeout(600)
        txt = pg.text_content(card); print('paypesin', ' '.join(txt.split())[:260])
        pg.screenshot(path=str(OUT / 'paypesin.png'))
        import re as _re; assert 'otomatik' in txt and _re.search(r'₺500 · \d{1,2} Ara', txt) and 'dersi' in txt and pg.locator(card + ' [data-padd]').count() == 0
    elif MODE == 'payreset':
        # dersi ✓ işaretle → Ödemeler'de sayaç 1; ödeme al → sayaç 0, notta ders tarihi; ödemeden sonra yeni ders → sayaç 1
        pg.click('#tabbar button[data-page="prog"]'); pg.wait_for_timeout(700)
        nm = pg.evaluate("() => { const sl = [...document.querySelectorAll('#tFeed > .post:not(.clone) .slot.f')].find(x => x.getBoundingClientRect().height && x.getBoundingClientRect().top >= 0 && x.querySelector('.mb.ok') && x.querySelector('.nm')); window.__sl = sl; return sl.querySelector('.nm').textContent.trim(); }")
        pg.evaluate("() => window.__sl.querySelector('.mb.ok').click()"); pg.wait_for_timeout(500)
        pg.click('#tabbar button[data-page="pay"]'); pg.wait_for_timeout(600)
        sel = pg.evaluate("n => { const s = [...document.querySelectorAll('#payFeed > .post:not(.clone) .ppage')].find(x => x.dataset.name === n); return s ? s.closest('.post').dataset.day : null; }", nm)
        print('payreset öğrenci', nm, sel)
        card = '#payFeed > .post:not(.clone)[data-day="%s"] .ppage' % sel
        pg.evaluate("c => { const e = document.querySelector(c).closest('.post'); const f = document.getElementById('payFeed'); f.style.scrollBehavior = 'auto'; f.scrollTop = e.offsetTop - f.offsetTop; }", card); pg.wait_for_timeout(400)
        pg.fill(card + ' .pfee', '500'); pg.keyboard.press('Enter'); pg.wait_for_timeout(500)
        c0 = pg.input_value(card + ' .pdone'); b0 = pg.text_content(card + ' .pr.big')
        pg.fill(card + ' .pamt', b0.split('₺')[-1].replace('.', '')); pg.click(card + ' [data-padd]'); pg.wait_for_timeout(500)
        c1 = pg.input_value(card + ' .pdone'); note = pg.text_content(card + ' .pyl2'); b1 = pg.text_content(card + ' .pr.big'); t = pg.text_content('#toastT')
        print('payreset önce', c0, b0, '| sonra', c1, b1, '| not', note, '| toast', t)
        assert c1 == '0' and '₺0' in b1 and '1 ders' in note and '(' not in note and 'sıfırlandı' in t, (c0, c1, note)
        pg.fill(card + ' .pdone', '2'); pg.keyboard.press('Enter'); pg.wait_for_timeout(600)
        c2 = pg.input_value(card + ' .pdone'); b2 = pg.text_content(card + ' .pr.big'); e2 = pg.text_content(card + ' .pErr')
        print('payreset elle 2 ders', c2, b2, repr(e2))
        assert c2 == '2' and '1.000' in b2 and not e2.strip()
    elif MODE == 'paytap':
        pg.click('#tabbar button[data-page="pay"]'); pg.wait_for_timeout(500)
        pg.tap('.post:not(.clone) .ppage .pdone'); pg.wait_for_timeout(300)
        print('focused', pg.evaluate('document.activeElement.className'))
        pg.keyboard.press('Control+A'); pg.keyboard.type('3'); pg.keyboard.press('Enter'); pg.wait_for_timeout(500)
        print('after', pg.input_value('.post:not(.clone) .ppage .pdone'), pg.text_content('.post:not(.clone) .ppage .pr.big'), pg.text_content('.post:not(.clone) .ppage .pErr'))
    elif MODE == 'paykeep':
        pg.click('#tabbar button[data-page="pay"]'); pg.wait_for_timeout(500)
        pg.evaluate("const f=document.getElementById('payFeed'); f.scrollTo({top: f.querySelectorAll(':scope > .post:not(.clone)')[1].offsetTop - f.offsetTop, behavior:'instant'})"); pg.wait_for_timeout(500)
        before = pg.evaluate("document.getElementById('payFeed').scrollTop")
        pg.fill('#payFeed > .post:not(.clone) >> nth=1 >> .pfee', '750'); pg.keyboard.press('Enter'); pg.wait_for_timeout(600)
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
