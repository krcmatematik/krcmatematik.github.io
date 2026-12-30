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

import pathlib, json
from bekle import ZAMAN, dur, olsun
from playwright.sync_api import sync_playwright
html = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').read_text()
FAKE = """window.__calls=[];(function(){const D=['pzt','sal','car','per','cum','cmt','paz'][(new Date().getDay()+6)%7];
const T={'aaaa1111bbbb2222':{name:'Zekeriya',brand1:'KRC',brand2:'Matematik',hours:{[D]:['17:00-17:40','17:50-18:30']},lessons:[{k:D+'-1750',online:false}],last:{date:'2026-12-08',topic:'Kesirler',hw:'Test 2',hw_done:false},history:[{d:'2026-12-08',topic:'Kesirler',hw:'Test 2'},{d:'2026-12-01',topic:'Ondalık sayılar',hw:''}],files:[{id:'f1',body:'Kesir özeti',created_at:'2026-12-01T10:00:00Z',file_path:'u/a.pdf',file_name:'Kesirler.pdf',file_size:900000,grade:5,topic:'Kesirler'}]}};
window.supabase={createClient(){return{auth:{onAuthStateChange(cb){setTimeout(()=>cb('INITIAL_SESSION',null),10);return{data:{subscription:{unsubscribe(){}}}}},getSession(){return Promise.resolve({data:{session:null}})}},from(){return{}},rpc(n,a){window.__calls.push([n,a]);if(n==='baglanti_ekrani')return Promise.resolve({data:T[a.p_token]||null});if(n==='token_hw')return Promise.resolve({data:true});return Promise.resolve({data:null})},storage:{from(){return{createSignedUrl(){return Promise.resolve({data:{signedUrl:'about:blank'}})}}}}}}};})();"""
def acilis(pg):   # açılış ekranını geç, ekran durulsun
    if pg.locator('#splash').count(): pg.locator('#splash').click(); olsun(pg, "() => !document.getElementById('splash')", 'açılış ekranının kapanması')
    dur(pg)
with sync_playwright() as p:
    br = p.chromium.launch(**LAUNCH, args=['--no-sandbox'])
    pg = br.new_page(viewport={'width':390,'height':844}); errs=[]; pg.add_init_script(ZAMAN)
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
    pg.goto('http://local.test/?o=aaaa1111bbbb2222'); pg.wait_for_selector('#stuV [data-hw]', state='attached'); acilis(pg)
    pg.screenshot(path='tok1.png')
    pg.evaluate("document.querySelectorAll('#stuV .hist').forEach(d=>d.open=true)")
    pg.click('#stuV [data-hw]'); dur(pg)
    # ödev işareti yalnız bu bağlantının öğrencisi için gönderilir
    assert [c[1] for c in pg.evaluate('window.__calls') if c[0] == 'token_hw'] == [{'p_token': 'aaaa1111bbbb2222', 'p_done': True}] and pg.is_visible('#stuV .nextBox'), pg.evaluate('window.__calls')
    pg.screenshot(path='tok_hw.png'); assert 'Zekeriya' in pg.text_content('#sWho') and '?o=aaaa1111bbbb2222' in pg.url, pg.url
    # reopen without param -> should remember
    _assets_done = serve_assets(pg) if not globals().get('_sa_pg') else None; globals()['_sa_pg'] = 1
    pg.goto('http://local.test/'); pg.wait_for_selector('#stuV [data-hw]', state='attached'); acilis(pg)
    assert pg.is_visible('#stuV') and not pg.is_visible('#authV') and 'Zekeriya' in pg.text_content('#sWho'), 'bağlantı hatırlanmadı'
    # öğrenci bağlantısından Oyunlarım: sekme, liste, oyunu aç, bir soru çöz, geri dön
    assert [x.strip() for x in pg.locator('#sTabbar button').all_text_contents()] == ['Programım', 'Kitaplık', 'Koş', 'Oyunlarım'], pg.locator('#sTabbar button').all_text_contents()
    pg.click('#sTabbar button[data-spage="oyun"]'); pg.wait_for_selector('#sOyunL [data-oy]', timeout=15000); dur(pg); pg.screenshot(path='tok_oyun.png')
    pg.evaluate("document.querySelector('#sOyunL [data-oy]').click()"); pg.click('.oyLv[data-lv="0"]'); olsun(pg, "() => KRCOyun._t.scr === 'play' && !!KRCOyun._t.S.cur", 'oyunun başlaması')
    pg.evaluate("KRCOyun._t.S.cur.auto(true)"); olsun(pg, '() => KRCOyun._t.S.right === 1', 'doğru cevabın sayılması'); assert pg.evaluate("KRCOyun._t.S.right") == 1 and pg.evaluate("KRCOyun._t.S.lives") == 3
    pg.click('.oyPlay [data-o="x"]'); dur(pg); pg.go_back(); pg.wait_for_selector('.oyPlay', state='detached'); assert pg.is_visible('#sOyunL')
    pg.click('#sTabbar button[data-spage="prog"]'); pg.wait_for_selector('#sProg')
    # öğrenci turu: altta düğmesi var, 4 adım
    pg.evaluate("document.querySelector('#sMnScrim [data-tur]').click()"); pg.wait_for_selector('#tur'); ad = 0
    while pg.query_selector('#tur'):
        ad += 1; pg.wait_for_timeout(800); pg.screenshot(path='tok_tur%d.png' % ad); assert not pg.query_selector('#tur.yok'); pg.click('.turB .btn:not(.sec)'); pg.wait_for_timeout(200)   # adımlar arası geçiş süresi
    print('öğrenci turu', ad); assert ad == 4
    # bad token
    pg2 = br.new_page(); pg2.add_init_script(ZAMAN); pg2.on('pageerror', lambda e: errs.append(str(e)))
    for pat,body in [('**/lib/supabase.js*',FAKE)]:
        pg2.route(pat, lambda r: r.fulfill(status=200, content_type='application/javascript', body=FAKE))
    pg2.route('**/sw.js', lambda r: r.fulfill(status=404, body=''))
    pg2.route('http://local.test/?**', lambda r: r.fulfill(status=200, content_type='text/html', body=html))
    _assets_done = serve_assets(pg2) if not globals().get('_sa_pg2') else None; globals()['_sa_pg2'] = 1
    pg2.goto('http://local.test/?o=zzzz9999zzzz9999'); pg2.wait_for_selector('#authV:not([hidden])'); olsun(pg2, "() => document.getElementById('aErr').textContent.length > 10", 'geçersiz bağlantı uyarısı')
    print('geçersiz bağlantı uyarısı:', pg2.text_content('#aErr')); assert not pg2.is_visible('#stuV'), 'geçersiz bağlantıyla öğrenci ekranı açıldı'
    print('errors', errs)
    br.close()
