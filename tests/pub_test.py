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

import pathlib
from bekle import ZAMAN, dur, olsun
from playwright.sync_api import sync_playwright
html = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').read_text()
FAKE = """window.supabase={createClient(){return{auth:{onAuthStateChange(cb){setTimeout(()=>cb('INITIAL_SESSION',null),10);return{data:{subscription:{unsubscribe(){}}}}},getSession(){return Promise.resolve({data:{session:null}})}},from(){return{}},rpc(n){if(n==='public_library')return Promise.resolve({data:[{id:'1',body:'Üslü ifadeler özet',created_at:'2026-12-10T10:00:00Z',file_path:'u/a.pdf',file_name:'Üslü.pdf',file_size:2000000,grade:8,topic:'Üslü İfadeler',teacher:'KRC Matematik'},{id:'2',body:'TYT problemler video',created_at:'2026-12-11T10:00:00Z',link_url:'https://drive.google.com/x',grade:12,topic:'Problemler',teacher:'KRC Matematik'}]});return Promise.resolve({data:null})},storage:{from(){return{createSignedUrl(){return Promise.resolve({data:{signedUrl:'about:blank'}})}}}}}}};"""
def dolu(pg):
    """Sınıfları sırayla açar, dosyası olan ilk klasörde durur"""
    pg.wait_for_selector('#pubL .kl'); dur(pg)
    for k in pg.eval_on_selector_all('#pubL .kl', 'e => e.map(x => x.dataset.kl)'):
        pg.click('#pubL .kl[data-kl="%s"]' % k); dur(pg)
        if pg.locator('#pubL .ncard').count(): return k
        pg.click('#pubL [data-klgeri]'); dur(pg)
    raise AssertionError('herkese açık Kitaplık’ta dosya görünmüyor')
with sync_playwright() as p:
    br = p.chromium.launch(**LAUNCH, args=['--no-sandbox'])
    pg = br.new_page(viewport={'width':390,'height':844}); errs=[]; pg.add_init_script(ZAMAN)
    pg.add_init_script("try{localStorage.getItem('krcTur')||localStorage.setItem('krcTur',JSON.stringify({d:1,k:1}))}catch(e){}")
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/sw.js', lambda r: r.fulfill(status=404, body=''))
    pg.route('http://local.test/**', lambda r: r.fulfill(status=200, content_type='text/html', body=html) if r.request.resource_type=='document' else r.fulfill(status=200, body=b''))
    _assets_done = serve_assets(pg) if not globals().get('_sa_pg') else None; globals()['_sa_pg'] = 1
    pg.route('**/lib/supabase.js*', lambda r: r.fulfill(status=200, content_type='application/javascript', body=FAKE))
    pg.goto('http://local.test/'); pg.wait_for_selector('#aLib', state='attached')
    if pg.locator('#splash').count(): pg.locator('#splash').click()
    pg.wait_for_selector('#splash', state='detached'); dur(pg); pg.screenshot(path='pub_login.png', full_page=True)
    pg.click('#aLib'); dolu(pg); assert '?kitaplik' in pg.url and pg.is_visible('#pubV') and not pg.is_visible('#authV'), pg.url
    # telefonun geri tuşu önce klasörü kapatır, Kitaplık'ta kalınır; ikinci geri girişe döner
    pg.go_back(); dur(pg); assert pg.is_visible('#pubL .kl') and pg.is_visible('#pubV'); pg.go_back(); pg.wait_for_selector('#authV:not([hidden])'); pg.click('#aLib'); dolu(pg)
    pg.screenshot(path='pub_lib.png', full_page=False)
    pg.click('#pubBack'); pg.wait_for_selector('#authV:not([hidden])'); assert not pg.is_visible('#pubV')
    # girişten hesapsız Oyunlarım: liste, oyun, geri tuşu oyundan çıkarır, sonra girişe döner
    pg.click('#aOyun'); pg.wait_for_selector('#oynL [data-oy]', timeout=15000); assert 'oyunlar' in pg.url
    pg.evaluate("document.querySelector('#oynL [data-oy]').click()"); pg.click('.oyLv[data-lv="0"]'); olsun(pg, "() => KRCOyun._t.scr === 'play'", 'oyunun başlaması'); dur(pg)
    pg.go_back(); dur(pg); assert pg.is_visible('#oynV')
    for _ in range(3):
        if pg.query_selector('.oyPlay'): pg.go_back(); dur(pg)
    assert pg.is_visible('#oynL') and not pg.query_selector('.oyPlay') and not pg.is_visible('#authV')
    pg.go_back(); pg.wait_for_selector('#authV:not([hidden])'); assert 'oyunlar' not in pg.url
    pg.click('#aOyun'); pg.wait_for_selector('#oynL [data-oy]'); pg.click('#oynBack'); pg.wait_for_selector('#authV:not([hidden])')
    pg.goto('http://local.test/?oyunlar'); pg.wait_for_selector('#oynL [data-oy]', timeout=15000); pg.click('#oynBack'); pg.wait_for_selector('#authV:not([hidden])')
    _assets_done = serve_assets(pg) if not globals().get('_sa_pg') else None; globals()['_sa_pg'] = 1
    pg.goto('http://local.test/?kitaplik'); pg.wait_for_selector('#pubV:not([hidden])')
    for g, b in (('?fbclid=PAT01_x&utm_source=ig', ''), ('?fbclid=a&oyunlar', '?oyunlar'), ('?kitaplik&igsh=abc', '?kitaplik')):
        pg.goto('http://local.test/' + g); olsun(pg, 'b => location.search === b', g + ' adresinin sadeleşmesi', b)
    pg.goto('http://local.test/?kitaplik'); dolu(pg); pg.click('#pubL [data-klgeri]'); dur(pg); assert pg.is_visible('#pubL .kl') and pg.is_visible('#pubV')
    print('direct pub', pg.is_visible('#pubV'), errs)
    br.close()
