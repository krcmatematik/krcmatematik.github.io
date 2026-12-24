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

import pathlib, json
from playwright.sync_api import sync_playwright
html = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').read_text()
FAKE = """window.__calls=[];(function(){const D=['pzt','sal','car','per','cum','cmt','paz'][(new Date().getDay()+6)%7];
const T={'aaaa1111bbbb2222':{name:'Zekeriya',brand1:'KRC',brand2:'Matematik',hours:{[D]:['17:00-17:40','17:50-18:30']},lessons:[{k:D+'-1750',online:false}],last:{date:'2026-12-08',topic:'Kesirler',hw:'Test 2',hw_done:false},history:[{d:'2026-12-08',topic:'Kesirler',hw:'Test 2'},{d:'2026-12-01',topic:'Ondalık sayılar',hw:''}],files:[{id:'f1',body:'Kesir özeti',created_at:'2026-12-01T10:00:00Z',file_path:'u/a.pdf',file_name:'Kesirler.pdf',file_size:900000,grade:5,topic:'Kesirler'}]}};
window.supabase={createClient(){return{auth:{onAuthStateChange(cb){setTimeout(()=>cb('INITIAL_SESSION',null),10);return{data:{subscription:{unsubscribe(){}}}}},getSession(){return Promise.resolve({data:{session:null}})}},from(){return{}},rpc(n,a){window.__calls.push([n,a]);if(n==='token_view')return Promise.resolve({data:T[a.p_token]||null});if(n==='token_hw')return Promise.resolve({data:true});return Promise.resolve({data:null})},storage:{from(){return{createSignedUrl(){return Promise.resolve({data:{signedUrl:'about:blank'}})}}}}}}};})();"""
with sync_playwright() as p:
    br = p.chromium.launch(**LAUNCH, args=['--no-sandbox'])
    pg = br.new_page(viewport={'width':390,'height':844}); errs=[]
    pg.add_init_script("try{localStorage.getItem('krcTur')||localStorage.setItem('krcTur',JSON.stringify({d:1,k:1}))}catch(e){}")
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/lib/supabase.js*', lambda r: r.fulfill(status=200, content_type='application/javascript', body=FAKE))
    pg.route('**/sw.js', lambda r: r.fulfill(status=404, body=''))
    pg.route('http://local.test/?**', lambda r: r.fulfill(status=200, content_type='text/html', body=html))
    pg.route('http://local.test/', lambda r: r.fulfill(status=200, content_type='text/html', body=html))
    pg.route('http://local.test/*.png', lambda r: r.fulfill(status=200, body=b''))
    pg.route('http://local.test/*.webp', lambda r: r.fulfill(status=200, body=b''))
    pg.route('http://local.test/*.mp3', lambda r: r.fulfill(status=200, body=b''))
    _assets_done = serve_assets(pg) if not globals().get('_sa_pg') else None; globals()['_sa_pg'] = 1
    pg.goto('http://local.test/?o=aaaa1111bbbb2222'); pg.wait_for_timeout(1500)
    pg.screenshot(path='tok1.png')
    pg.evaluate("document.querySelectorAll('#stuV .hist').forEach(d=>d.open=true)")
    pg.click('#stuV [data-hw]'); pg.wait_for_timeout(500)
    print('hw call', [c for c in pg.evaluate('window.__calls') if c[0]=='token_hw'], 'btn', pg.text_content('#stuV [data-hw]'), 'next', pg.is_visible('#stuV .nextBox'))
    pg.wait_for_timeout(2500); pg.screenshot(path='tok_hw.png')
    print('url', pg.url, 'who', pg.text_content('#sWho'))
    # reopen without param -> should remember
    _assets_done = serve_assets(pg) if not globals().get('_sa_pg') else None; globals()['_sa_pg'] = 1
    pg.goto('http://local.test/'); pg.wait_for_timeout(1500)
    print('after reopen visible stuV:', pg.is_visible('#stuV'), pg.url, pg.text_content('#sWho'))
    # öğrenci bağlantısından Oyunlarım: sekme, liste, oyunu aç, bir soru çöz, geri dön
    print('öğrenci sekmeleri', [x.strip() for x in pg.locator('#sTabbar button').all_text_contents()])
    pg.click('#sTabbar button[data-spage="oyun"]'); pg.wait_for_selector('#sOyunL .oyCard', timeout=15000); pg.wait_for_timeout(300); pg.screenshot(path='tok_oyun.png')
    pg.evaluate("document.querySelector('#sOyunL .oyCard').click()"); pg.wait_for_timeout(350); pg.click('.oyLv[data-lv="0"]'); pg.wait_for_timeout(400)
    assert pg.evaluate("KRCOyun._t.scr") == 'play'; pg.evaluate("KRCOyun._t.S.cur.auto(true)"); pg.wait_for_timeout(300); assert pg.evaluate("KRCOyun._t.S.right") == 1 and pg.evaluate("KRCOyun._t.S.lives") == 3
    pg.click('.oyPlay [data-o="x"]'); pg.wait_for_timeout(300); pg.go_back(); pg.wait_for_timeout(400); assert pg.query_selector('.oyPlay') is None and pg.is_visible('#sOyunL')
    pg.click('#sTabbar button[data-spage="prog"]'); pg.wait_for_timeout(400); assert pg.is_visible('#sProg')
    # öğrenci turu: altta düğmesi var, 4 adım
    pg.evaluate("document.querySelector('#sMnScrim [data-tur]').click()"); pg.wait_for_timeout(900); ad = 0
    while pg.query_selector('#tur'):
        ad += 1; pg.wait_for_timeout(800); pg.screenshot(path='tok_tur%d.png' % ad); assert not pg.query_selector('#tur.yok'); pg.click('.turB .btn:not(.sec)'); pg.wait_for_timeout(200)
    print('öğrenci turu', ad); assert ad == 4
    # bad token
    pg2 = br.new_page(); pg2.on('pageerror', lambda e: errs.append(str(e)))
    for pat,body in [('**/lib/supabase.js*',FAKE)]:
        pg2.route(pat, lambda r: r.fulfill(status=200, content_type='application/javascript', body=FAKE))
    pg2.route('**/sw.js', lambda r: r.fulfill(status=404, body=''))
    pg2.route('http://local.test/?**', lambda r: r.fulfill(status=200, content_type='text/html', body=html))
    _assets_done = serve_assets(pg2) if not globals().get('_sa_pg2') else None; globals()['_sa_pg2'] = 1
    pg2.goto('http://local.test/?o=zzzz9999zzzz9999'); pg2.wait_for_timeout(1500)
    print('bad token err:', pg2.text_content('#aErr'), 'authV visible', pg2.is_visible('#authV'))
    print('errors', errs)
    br.close()
