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
import json
from bekle import ZAMAN, dur
from playwright.sync_api import sync_playwright
html = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').read_text()
FAKE = """(function(){const D=['pzt','sal','car','per','cum','cmt','paz'][(new Date().getDay()+6)%7];window.supabase={createClient(){return{auth:{onAuthStateChange(cb){setTimeout(()=>cb('INITIAL_SESSION',null),10);return{data:{subscription:{unsubscribe(){}}}}},getSession(){return Promise.resolve({data:{session:null}})}},from(){return{}},rpc(n,a){if(n==='free_slots')return Promise.resolve({data:a.p_code==='krc-matematik'?{brand1:'KRC',brand2:'Matematik',hours:{[D]:['17:00-17:40','17:50-18:30','18:40-19:20'],cmt:['10:00-10:40','10:50-11:30']},taken:[D+'-1750','cmt-1000']}:null});return Promise.resolve({data:null})},storage:{from(){return{}}}}}};})();"""
with sync_playwright() as p:
    br = p.chromium.launch(**LAUNCH, args=['--no-sandbox'])
    pg = br.new_page(viewport={'width':390,'height':844}); errs=[]; pg.add_init_script(ZAMAN)
    pg.add_init_script("try{localStorage.getItem('krcTur')||localStorage.setItem('krcTur',JSON.stringify({d:1,k:1}))}catch(e){}")
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/sw.js', lambda r: r.fulfill(status=404, body=''))
    pg.route('http://local.test/**', lambda r: r.fulfill(status=200, content_type='text/html', body=html) if r.request.resource_type=='document' else r.fulfill(status=200, body=b''))
    _assets_done = serve_assets(pg) if not globals().get('_sa_pg') else None; globals()['_sa_pg'] = 1
    pg.route('**/lib/supabase.js*', lambda r: r.fulfill(status=200, content_type='application/javascript', body=FAKE))
    pg.goto('http://local.test/?bos=krc-matematik'); pg.wait_for_selector('#bosL .slot', state='attached')
    if pg.locator('#splash').count(): pg.locator('#splash').click()
    pg.wait_for_selector('#splash', state='detached'); dur(pg); pg.screenshot(path='bos.png', full_page=True)
    # yalnız boş saatler görünür; dolu saat ve öğrenci adı yok
    print('boş saatler', pg.eval_on_selector_all('#bosL .slot', 'e => e.map(x => x.textContent)')); assert pg.is_visible('#bosV') and not pg.is_visible('#authV') and pg.locator('#bosL .slot').count() > 0 and pg.eval_on_selector_all('#bosL .slot', "e => e.every(x => /Boş/.test(x.textContent))")
    pg.goto('http://local.test/?bos=yanlis-kod'); pg.wait_for_selector('#bosL .blank', state='attached'); assert 'geçerli değil' in pg.text_content('#bosL')
    _assets_done = serve_assets(pg) if not globals().get('_sa_pg') else None; globals()['_sa_pg'] = 1
    # açılış ekranı, Android'in uygulama açılırken gösterdiği ekranla (manifest rengi) aynı renkte: gündüz ve gece; kapanınca üst şerit kendi rengine döner
    zemin = json.loads((pathlib.Path(__file__).resolve().parent.parent / 'manifest.webmanifest').read_text(encoding='utf-8'))['background_color'].lstrip('#'); zemin = 'rgb(%d, %d, %d)' % tuple(int(zemin[i:i + 2], 16) for i in (0, 2, 4))
    for tema, serit in (('light', '#E3913B'), ('dark', '#0A0806')):
        pg.emulate_media(color_scheme=tema); pg.goto('http://local.test/'); pg.wait_for_selector('#splash'); r = pg.evaluate("() => { const S = document.getElementById('splash'), c = e => getComputedStyle(e).color; return [getComputedStyle(S).backgroundColor, document.querySelector('meta[name=theme-color]').content, c(document.getElementById('spB'))] }"); print('açılış', tema, r)
        assert r == [zemin, '#000000', 'rgb(244, 241, 234)'], (tema, r); pg.wait_for_load_state('load'); assert pg.get_attribute('meta[name=theme-color]', 'content') == '#000000'; pg.locator('#splash').click(); pg.wait_for_selector('#splash', state='detached'); pg.wait_for_function('s => document.querySelector("meta[name=theme-color]").content === s', arg=serit)
    # Android'de kurulu uygulama: açılış, telefonun simgeyi gösterdiği yerden (ekranın tam ortası) başlar, sonunda halka kendi yerine oturur; tarayıcıda bu geçiş yok
    assert not pg.evaluate("document.querySelector('#splash.kur')")
    pg.add_init_script("if (sessionStorage.kurulu) { Object.defineProperty(navigator, 'userAgent', { get: () => 'Linux; Android 14' }); const m = matchMedia.bind(window); window.matchMedia = q => /standalone/.test(q) ? { matches: true, addEventListener() {} } : m(q); }")
    pg.evaluate("sessionStorage.kurulu = 1"); pg.goto('http://local.test/'); pg.wait_for_selector('#splash.kur')
    r = pg.evaluate("() => { const R = document.querySelector('.spRing'), o = () => { const r = R.getBoundingClientRect(); return Math.round(r.top + r.height / 2); }, git = t => R.getAnimations().forEach(a => { a.pause(); a.currentTime = t; }); git(0); const b = o(); git(5000); return [b, Math.round(innerHeight / 2), o(), R.offsetTop + 68]; }"); print('kurulu uygulamada halka', r)
    assert abs(r[0] - r[1]) <= 1 and abs(r[2] - r[3]) <= 1 and r[2] < r[0] - 20, r
    # Google Play uygulaması siyah ekranla açılır, önce simge görünmez: açılış tarayıcıdaki gibi baştan başlar
    pg.add_init_script("if (sessionStorage.kurulu === '2') Object.defineProperty(document, 'referrer', { get: () => 'android-app://com.krcmatematik.app/' });")
    pg.evaluate("sessionStorage.kurulu = 2"); pg.goto('http://local.test/'); pg.wait_for_selector('#splash'); assert pg.evaluate("matchMedia('(display-mode: standalone)').matches && !document.querySelector('#splash.kur')"), 'Play uygulamasında açılış'
    pg.evaluate("sessionStorage.removeItem('kurulu')"); pg.emulate_media(color_scheme='light')
    pg.goto('http://local.test/'); pg.wait_for_selector('#authV:not([hidden])'); pg.wait_for_selector('#aLib')
    print('login ok', pg.is_visible('#aLib'), errs)
    br.close()
