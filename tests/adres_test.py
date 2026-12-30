"""Yeni adres: eski adresten (krcmatematik.github.io) gelen, kayıtlarıyla birlikte krcmatematik.com'a geçiyor mu? İki site de diskteki dosyalarla, gerçek adlarıyla açılır; giriş sunucusu sahtedir."""
import base64, json, mimetypes, os, pathlib, re, sys
from playwright.sync_api import sync_playwright
KOK = pathlib.Path(__file__).resolve().parent.parent; ESKI, YENI = 'https://krcmatematik.github.io', 'https://krcmatematik.com'; TK = 'sb-krvfryxhuaiweuqzskry-auth-token'
kotu = []
def denetle(ad, sart, ek=''): print(('tamam ' if sart else 'HATA  ') + ad, '' if sart else ek); sart or kotu.append(ad)
def basliklar(yol):
    """yeni adreste (Cloudflare) dosyanın başlıkları: yalnız _headers dosyasında yazanlar"""
    o, ben = {}, False
    for s in (KOK / '_headers').read_text().splitlines():
        if not s.strip() or s.startswith('#'): continue
        if not s[0].isspace(): ben = s.strip() == yol
        elif ben: a, d = s.split(':', 1); o[a.strip()] = d.strip()
    return o
# Cloudflare ayarları: proje adı, iki adres, yayına girmemesi gereken dosyalar
AYAR = json.loads('\n'.join(x for x in (KOK / 'wrangler.jsonc').read_text().splitlines() if not x.strip().startswith('//'))); GIZLI = (KOK / '.assetsignore').read_text().split()
denetle('Cloudflare ayarları', AYAR['name'] == 'krcmatematik' and AYAR['assets']['directory'] == './' and {(r['pattern'], r['custom_domain']) for r in AYAR['routes']} == {('krcmatematik.com', True), ('www.krcmatematik.com', True)}, AYAR)
denetle('testler ve araçlar yayına girmiyor', {'.git', '.github', 'tests', 'tools', 'wrangler.jsonc', '.assetsignore'} <= set(GIZLI), GIZLI); denetle('yeni adresin işareti', json.loads((KOK / 'adres.json').read_text()) == {'adres': YENI})
denetle('sayfaya bir şey eklenmesi kapalı', 'no-transform' in basliklar('/').get('Cache-Control', ''), basliklar('/'))
# uygulamanın adı her yerde aynı: sekme, ana ekran simgesi, sayfalar (Google Play'deki ad da bu)
M = json.loads((KOK / 'manifest.webmanifest').read_text()); SAYFA = {f: (KOK / f).read_text() for f in ('index.html', 'gizlilik.html', 'kullanim-sartlari.html', 'hesap-sil.html')}
denetle('ad her yerde KRC Matematik', {M['name'], M['short_name'], *re.findall(r'<title>(.*?)</title>|apple-mobile-web-app-title" content="(.*?)"', SAYFA['index.html'])[0][:1]} == {'KRC Matematik'} and 'apple-mobile-web-app-title" content="KRC Matematik"' in SAYFA['index.html'] and all('KRC Matematik' in t and not re.search('KRC( |%20)Ders( |%20)Program', t) for t in SAYFA.values()), [M['name'], M['short_name']] + [f for f, t in SAYFA.items() if re.search('KRC( |%20)Ders( |%20)Program', t)])
HTML = (KOK / 'index.html').read_text(); assert HTML.count('YONLENDIR = false') + HTML.count('YONLENDIR = true') == 1
OTURUM = {'access_token': 'eski-at', 'refresh_token': 'yenile-123', 'expires_at': 1, 'token_type': 'bearer', 'user': {'id': 'm1', 'is_anonymous': True, 'user_metadata': {'kind': 'teacher', 'role': 'teacher'}}}
HESAP = {'access_token': 'h-at', 'refresh_token': 'h-rt', 'expires_at': 9999999999, 'user': {'id': 'h1', 'email': 'ornek@example.com', 'is_anonymous': False, 'user_metadata': {'role': 'teacher'}}}
OYUN = json.dumps({'s': {'g8-lgsck': [3, 2, 0], 'g6-asal': [1, 0, 0]}, 'ad': 'şeker 🎓'})
FAKE = """window.supabase={createClient(){const u=()=>{try{return (JSON.parse(localStorage.getItem('%s'))||{}).user||null}catch(e){return null}};window.__acilan=u();return{auth:{onAuthStateChange(cb){setTimeout(()=>cb('INITIAL_SESSION',u()?{user:u()}:null),10);return{data:{subscription:{unsubscribe(){}}}}},getSession(){return Promise.resolve({data:{session:u()?{user:u()}:null}})},
signInAnonymously(){window.__yeniMisafir=1;return Promise.resolve({data:null,error:{message:'yok'}})},signOut(){return Promise.resolve({})}},from(){const b=new Proxy(()=>b,{get:(t,k)=>k==='then'?(f=>Promise.resolve({data:[],error:null}).then(f)):()=>b});return b},rpc(n){return n==='baglanti_ekrani'?new Promise(()=>{}):Promise.resolve({data:null,error:null})},channel(){const c={on(){return c},subscribe(){return c}};return c},removeChannel(){}, storage:{from(){return{createSignedUrl(){return Promise.resolve({data:null})}}}}}}};""" % TK
class Giris:
    """Giriş sunucusunun gerçek kuralı: yenileme anahtarı bir kez kullanılır. Etkin anahtarın hemen öncesi gelirse etkin olan verilir; daha eskisi gelirse anahtar çalınmış sayılır, oturum tümden kapanır."""
    def __init__(s): s.etkin, s.onceki, s.kapali, s.n, s.gelen = 'R1', None, False, 1, []
    def jwt(s, gecti=False): return '.'.join(base64.urlsafe_b64encode(json.dumps(x).encode()).decode().rstrip('=') for x in ({'alg': 'HS256', 'typ': 'JWT'}, {'sub': 'm1', 'exp': 1000 if gecti else 9999999999})) + '.imza'
    def oturum(s, r, gecti=False): return {'access_token': s.jwt(gecti), 'refresh_token': r, 'expires_in': 3600, 'expires_at': 1000 if gecti else 9999999999, 'token_type': 'bearer', 'user': OTURUM['user']}
    def yenile(s, r, nereden=''):
        s.gelen.append((nereden, r))
        if not s.kapali and r == s.etkin: s.n += 1; s.onceki, s.etkin = r, 'R%d' % s.n; return 200, s.oturum(s.etkin)
        if not s.kapali and r == s.onceki: return 200, s.oturum(s.etkin)
        s.kapali = True; return 400, {'code': 400, 'error_code': 'refresh_token_already_used', 'msg': 'Invalid Refresh Token: Already Used'}
def ac(p, acik, eskiK=None, yeniK=None, ayakta=True, token=200, kur=False, giris=None):
    """acik: yönlendirme açık mı; eskiK/yeniK: iki adreste cihazda duran kayıtlar; ayakta: yeni adres yanıt veriyor mu; token: giriş sunucusunun yanıtı; giris: gerçek giriş kitaplığı bu sahte sunucuyla konuşur"""
    br = p.chromium.launch(executable_path=os.environ.get('CHROME') or None); cx = br.new_context(viewport={'width': 390, 'height': 760}, service_workers='block'); D = {'hata': [], 'token': [], 'istek': [], 'yanit': token, 'ayakta': ayakta}
    html = re.sub(r'YONLENDIR = (false|true)', 'YONLENDIR = ' + ('true' if acik else 'false'), HTML)
    def ver(r):
        u = r.request.url; D['istek'].append(u); m = re.match(r'https?://([^/]+)(/[^?#]*)', u); h, y = m.groups()
        if 'supabase.co' in h:
            izin = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*'}
            if r.request.method == 'OPTIONS': return r.fulfill(status=204, headers={**izin, 'Access-Control-Allow-Headers': r.request.headers.get('access-control-request-headers', '*')})
            if giris and '/auth/v1/token' in y and D['yanit'] == 200: k, g = giris.yenile(r.request.post_data_json['refresh_token'], 'eski' if 'github.io' in (r.request.headers.get('origin') or r.request.headers.get('referer') or '') else 'yeni'); return r.fulfill(status=k, content_type='application/json', headers=izin, body=json.dumps(g))
            if giris and '/auth/v1/token' not in y: return r.fulfill(status=200, content_type='application/json', headers=izin, body='[]' if '/rest/' in y and '/rpc/' not in y else 'null')
            if '/auth/v1/token' in y:
                D['token'].append(r.request.post_data_json)
                token = D['yanit']
                if token == 0: return r.abort()
                g = json.loads(json.dumps(OTURUM)); g.update(access_token='yeni-at', refresh_token='yeni-rt', expires_in=3600, expires_at=9999999999)
                if token == 'hesap': g['user']['is_anonymous'] = False
                return r.fulfill(status=200 if token == 'hesap' else token, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body=json.dumps(g if token in (200, 'hesap') else {'error': 'x'}))
            return r.fulfill(status=200, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body='null')
        if h not in ('krcmatematik.github.io', 'krcmatematik.com', 'www.krcmatematik.com', 'krcmatematik.pages.dev', 'krcmatematik.deneme.workers.dev', 'baska.example'): return r.abort()
        if h == 'krcmatematik.com' and not D['ayakta']: return r.fulfill(status=522, body='x')
        if h == 'baska.example': return r.fulfill(status=200, content_type='text/html', body='<title>baska</title>')
        if y == '/bos': return r.fulfill(status=200, content_type='text/html', body='<title>bos</title>')
        if y == '/': return r.fulfill(status=200, content_type='text/html', body=html)
        if 'lib/supabase' in y and not giris: return r.fulfill(status=200, content_type='application/javascript', body=FAKE)
        f = KOK / y.lstrip('/'); f = f if f.is_file() else None
        return r.fulfill(status=200, headers={**(basliklar(y) if h == 'krcmatematik.com' else {'Access-Control-Allow-Origin': '*'}), 'Content-Type': mimetypes.guess_type(y)[0] or 'text/plain'}, body=f.read_bytes()) if f else r.fulfill(status=404, body='')
    cx.route('**/*', ver); pg = cx.new_page(); pg.on('pageerror', lambda e: D['hata'].append(str(e))); D['pg'] = pg
    if kur: pg.add_init_script("Object.defineProperty(navigator, 'standalone', { get: () => true })")
    for a, L in ((ESKI, eskiK), (YENI, yeniK)):
        if L and (a == ESKI or ayakta): pg.goto(a + '/bos'); pg.evaluate("L => { for (const k in L) localStorage.setItem(k, typeof L[k] === 'string' ? L[k] : JSON.stringify(L[k])); }", L)
    D['istek'].clear(); D['kapat'] = br.close; return D
oku = lambda pg, k: pg.evaluate('k => localStorage.getItem(k)', k)
def vardi(D, y='/'):
    try: D['pg'].wait_for_url(YENI + y, timeout=9000); D['pg'].wait_for_function("!location.hash && window.supabase && document.readyState === 'complete' && (window.__acilan !== undefined)"); D['pg'].wait_for_timeout(250); return True
    except Exception: print('   kaldığı yer', D['pg'].url[:120]); return False
def kaldi(D, sn=1.5): D['pg'].wait_for_timeout(int(sn * 1000)); return D['pg'].url.startswith(ESKI) and not any('#tasi' in x for x in D['istek'])
with sync_playwright() as p:
    MIS = {TK: OTURUM, 'krcGuest': 'teacher', 'krcOyun': OYUN, 'krcTheme': 'dark', 'krcCache': '{"uid":"m1"}', 'krcTokens': ['aaaa1111bbbb2222']}
    # yönlendirme kapalıyken kimse götürülmez; deneme bağlantısı götürür
    D = ac(p, False, {'krcOyun': OYUN}); D['pg'].goto(ESKI + '/?oyunlar'); denetle('kapalıyken eski adreste kalıyor', kaldi(D) and not any('krcmatematik.com' in x for x in D['istek'])); denetle('kapalıyken bağlantılar eski adresle', D['pg'].evaluate('KRC_ADRES') == ESKI)
    D['pg'].goto(ESKI + '/?adres=yeni'); denetle('deneme bağlantısı', vardi(D) and oku(D['pg'], 'krcOyun') == OYUN); denetle('hata yok', not D['hata'], D['hata']); D['kapat']()
    # misafir: program, yıldızlar, tema taşınır; oturum yeni adreste yenilenir, kayıtlar adres çubuğunda kalmaz
    M = {k: v for k, v in MIS.items() if k != 'krcTokens'}
    D = ac(p, True, M); D['pg'].goto(ESKI + '/'); denetle('misafir geçti', vardi(D)); pg = D['pg']; t = json.loads(oku(pg, TK) or '{}')
    denetle('misafirin programı', t.get('access_token') == 'yeni-at' and D['token'] == [{'refresh_token': 'yenile-123'}] and pg.evaluate('(window.__acilan || {}).id') == 'm1' and pg.is_visible('#appV') and not pg.evaluate('!!window.__yeniMisafir'), (t, D['token'])); denetle('misafirin kayıtları', oku(pg, 'krcOyun') == OYUN and oku(pg, 'krcTheme') == 'dark' and oku(pg, 'krcGuest') == 'teacher' and oku(pg, 'krcTasiR') is None and oku(pg, 'krcCache') != '{"uid":"m1"}')
    denetle('adres temiz', pg.url == YENI + '/' and not any('yenile-123' in x or 'tasi=' in x.split('#')[0] for x in D['istek']), pg.url)
    # ikinci kez eski adresten gelince yeni adresteki oturum ezilmez
    pg.goto(ESKI + '/'); denetle('ikinci geliş', vardi(D) and json.loads(oku(pg, TK))['access_token'] == 'yeni-at' and len(D['token']) == 1, D['token']); denetle('hata yok', not D['hata'], D['hata']); D['kapat']()
    # e-postalı hesap: oturumu taşınmaz, ne yapacağı yazar
    D = ac(p, True, {TK: HESAP, 'krcOyun': OYUN}); D['pg'].goto(ESKI + '/'); denetle('e-postalı geçti', vardi(D)); pg = D['pg']; denetle('e-postalı: oturum taşınmadı, açıklama var', oku(pg, TK) is None and oku(pg, 'krcTasiR') is None and not D['token'] and 'bir kez giriş' in pg.inner_text('#authP') and pg.is_visible('#aE') and oku(pg, 'krcOyun') == OYUN, pg.inner_text('#authP')); D['kapat']()
    # öğrenci bağlantısı: hem adreste hem cihazda
    D = ac(p, True, {'krcTokens': ['aaaa1111bbbb2222']}, {'krcTokens': ['cccc3333dddd4444']}); D['pg'].goto(ESKI + '/?o=eeee5555ffff6666'); D['pg'].wait_for_url(re.compile(r'https://krcmatematik\.com/\?o='), timeout=9000); D['pg'].wait_for_timeout(500); denetle('öğrenci bağlantıları birleşti', sorted(json.loads(oku(D['pg'], 'krcTokens'))) == ['aaaa1111bbbb2222', 'cccc3333dddd4444', 'eeee5555ffff6666'] and '#' not in D['pg'].url, D['pg'].url); D['kapat']()
    # iki adreste de oynamışsa yıldızı çok olan kalır; başka ayarlar ezilmez
    D = ac(p, True, {'krcOyun': '{"s":{"g5-x":[1]}}', 'krcTheme': 'dark'}, {'krcOyun': OYUN, 'krcTheme': 'light'}); D['pg'].goto(ESKI + '/'); denetle('yeni adresin kayıtları ezilmedi', vardi(D) and oku(D['pg'], 'krcOyun') == OYUN and oku(D['pg'], 'krcTheme') == 'light'); D['kapat']()
    # yerinde kalması gerekenler
    D = ac(p, True, M, ayakta=False); D['pg'].goto(ESKI + '/'); denetle('yeni adres kapalıysa kalıyor', kaldi(D) and D['pg'].evaluate('!!window.__acilan')); D['kapat']()
    D = ac(p, True, M, kur=True); D['pg'].goto(ESKI + '/'); denetle('ana ekrandaki uygulama kalıyor', kaldi(D)); D['pg'].evaluate("localStorage.setItem('krcTasiO', JSON.stringify({ u: 'm1', r: 'yenile-123', g: 'teacher' }))"); D['pg'].reload(); denetle('misafiri taşınmışsa uygulama da geçiyor', vardi(D) and json.loads(oku(D['pg'], TK))['access_token'] == 'yeni-at'); D['kapat']()
    D = ac(p, True, dict(M, krcQueue=[{'t': 'slots'}])); D['pg'].goto(ESKI + '/'); D['pg'].evaluate("localStorage.setItem('krcQueue', '[{\"t\":\"slots\"}]')"); denetle('gönderilmemiş kayıt varken bekliyor', kaldi(D, .6)); D['kapat']()
    D = ac(p, True, M); D['pg'].goto(ESKI + '/#access_token=x&type=recovery'); denetle('şifre bağlantısı eski adreste açılıyor', kaldi(D)); D['kapat']()
    # giriş sunucusu yanıtları: kopuksa kayıt beklenir ve sonra tamamlanır; geçersizse ve misafir değilse kabul edilmez
    D = ac(p, True, M, token=0); D['pg'].goto(ESKI + '/'); denetle('kopuk internette oturum saklanıyor', vardi(D) and 'yenile-123' in (oku(D['pg'], 'krcTasiR') or '') and oku(D['pg'], TK) is None and not D['pg'].evaluate('!!window.__yeniMisafir')); D['kapat']()
    for kod in (400, 'hesap'): D = ac(p, True, M, token=kod); D['pg'].goto(ESKI + '/'); denetle(f'kabul edilmeyen oturum ({kod})', vardi(D) and oku(D['pg'], TK) is None and oku(D['pg'], 'krcTasiR') is None); D['kapat']()
    # yarım kalan taşıma: internet gelince yeni adres yenilenince tamamlanır
    D = ac(p, True, M, token=0); pg = D['pg']; pg.goto(ESKI + '/'); vardi(D); D['yanit'] = 200; pg.reload(); pg.wait_for_function("k => localStorage.getItem(k)", arg=TK, timeout=9000); denetle('yarım kalan taşıma tamamlandı', json.loads(oku(pg, TK))['access_token'] == 'yeni-at' and oku(pg, 'krcTasiR') is None); D['kapat']()
    # gerçek giriş kitaplığı ve sunucunun gerçek kuralı: taşınan misafir eski adresi haftalar sonra yeniden açsa da oturumu yaşar
    G = Giris(); EM = {TK: G.oturum('R1', gecti=True), 'krcGuest': 'teacher', 'krcOyun': OYUN}; eskideki = lambda: pg.evaluate('k => [localStorage.getItem(k), localStorage.getItem("krcGuest"), JSON.parse(localStorage.getItem("krcTasiO") || "null")]', TK)
    yeniGeldi = lambda: (pg.wait_for_url(YENI + '/', timeout=9000), pg.wait_for_function("() => !document.getElementById('appV').hidden && (JSON.parse(localStorage.getItem('krcCache') || '{}').uid === 'm1')", timeout=9000), pg.wait_for_timeout(600))
    # kitaplığın yaptığı iş: sıradaki anahtarı sunucudan alıp cihaza yazar
    yenile = lambda: pg.evaluate("async k => { const s = JSON.parse(localStorage.getItem(k) || 'null'); if (!s) return false; const r = await fetch('https://krvfryxhuaiweuqzskry.supabase.co/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token }) }), j = await r.json(); if (r.ok) localStorage.setItem(k, JSON.stringify(j)); return r.ok; }", TK)
    D = ac(p, True, EM, giris=G); pg = D['pg']; pg.goto(ESKI + '/'); yeniGeldi(); denetle('gerçek kitaplık: program yeni adreste açıldı', pg.url == YENI + '/' and G.gelen == [('yeni', 'R1')], (pg.url, G.gelen))
    for i in range(3): assert yenile()   # yeni adreste geçen günler: anahtar defalarca yenilenir
    pg.goto(ESKI + '/bos'); e = eskideki(); denetle('eski adreste kullanılabilir oturum kalmadı', e[0] is None and e[1] is None and e[2]['u'] == 'm1', e)
    D['ayakta'] = False; pg.goto(ESKI + '/'); pg.wait_for_timeout(2500); denetle('yeni adrese ulaşılamazken de eski anahtar kullanılmıyor', not G.kapali and not any(n == 'eski' for n, _ in G.gelen), G.gelen); D['ayakta'] = True   # bu sırada eski adresteki uygulama açılır
    pg.goto(ESKI + '/'); yeniGeldi(); denetle('eski adresi yeniden açınca oturum yaşıyor', not G.kapali and yenile(), G.gelen)
    # taşınırken süren yenileme eski adrese anahtarı geri yazmış olabilir: açılışta, uygulama başlamadan kaldırılır
    pg.goto(ESKI + '/bos'); pg.evaluate("([k, v]) => { localStorage.setItem(k, JSON.stringify(v)); localStorage.setItem('krcGuest', 'teacher'); }", [TK, G.oturum('R1', gecti=True)]); pg.goto(ESKI + '/'); yeniGeldi(); denetle('geri yazılan anahtar kullanılmadı', not G.kapali and yenile(), G.gelen); denetle('hata yok', not D['hata'], D['hata']); D['kapat']()
    # misafir eski adresteyken yeni adrese ulaşılamazsa uygulama her zamanki gibi açılır, oturumunu kullanır; sonra taşınınca da sorun çıkmaz
    G = Giris(); D = ac(p, True, EM | {TK: G.oturum('R1', gecti=True)}, ayakta=False, giris=G); pg = D['pg']; pg.goto(ESKI + '/'); pg.wait_for_function("() => !document.getElementById('appV').hidden", timeout=9000); pg.wait_for_timeout(1200); denetle('ulaşılamazsa eski adreste çalışıyor', G.gelen == [('eski', 'R1')] and json.loads(oku(pg, TK))['refresh_token'] == 'R2' and oku(pg, 'krcTasiO') is None, G.gelen)
    D['ayakta'] = True; pg.goto(ESKI + '/'); yeniGeldi(); denetle('sonraki açılışta taşındı', G.gelen[-1] == ('yeni', 'R2') and yenile() and not G.kapali, G.gelen); denetle('hata yok', not D['hata'], D['hata']); D['kapat']()
    # yönlendirme kapalıyken de, deneme bağlantısıyla taşınmış misafir yeni adrese gider; yeni adres kapalıysa nerede olduğu söylenir, yeni misafir hesabı açılmaz
    Y = {'krcTasiO': {'u': 'm1', 'r': 'yenile-123', 'g': 'teacher'}}
    D = ac(p, False, Y); D['pg'].goto(ESKI + '/'); denetle('taşınmış misafir her zaman yeni adrese gidiyor', vardi(D)); D['kapat']()
    D = ac(p, True, Y, ayakta=False); D['pg'].goto(ESKI + '/'); denetle('yeni adres kapalıysa haber veriyor', kaldi(D, 2.5) and 'krcmatematik.com' in D['pg'].inner_text('#toast') and not D['pg'].evaluate('!!window.__yeniMisafir')); D['kapat']()
    # bu adreste sonradan açılmış başka misafir programı kaybolmaz, yerinde kalır
    B2 = json.loads(json.dumps(OTURUM)); B2['user']['id'] = 'm2'; D = ac(p, True, dict(Y, **{TK: B2, 'krcGuest': 'teacher'})); D['pg'].goto(ESKI + '/'); denetle('başka misafir programı yerinde', kaldi(D) and json.loads(oku(D['pg'], TK))['user']['id'] == 'm2'); D['kapat']()
    # başka siteden hazırlanmış bağlantı kayıt yazamaz; gönderen belli değilse sorar
    kotuL = YENI + '/#tasi=' + base64.urlsafe_b64encode(json.dumps({'v': 1, 'd': {'krcTheme': 'dark'}, 'r': 'kotu'}).encode()).decode().rstrip('=')
    D = ac(p, True); D['pg'].goto('https://baska.example/'); D['pg'].evaluate('u => { location.href = u; }', kotuL); denetle('başka siteden gelen yok sayılıyor', vardi(D) and oku(D['pg'], 'krcTheme') is None and not D['token']); D['kapat']()
    D = ac(p, True); S = []; D['pg'].on('dialog', lambda d: (S.append(d.message), d.dismiss())); D['pg'].goto(kotuL); denetle('gönderen belli değilse soruyor', vardi(D) and len(S) == 1 and oku(D['pg'], 'krcTheme') is None, S); D['kapat']()
    # www, güvenli olmayan bağlantı ve Cloudflare'nin kendi adresleri de tek adrese gider
    for a in ('https://www.krcmatematik.com', 'http://krcmatematik.com', 'https://krcmatematik.pages.dev', 'https://krcmatematik.deneme.workers.dev'): D = ac(p, False); D['pg'].goto(a + '/?oyunlar'); D['pg'].wait_for_url(YENI + '/?oyunlar', timeout=9000); denetle(a + ' → krcmatematik.com', True); D['kapat']()
print('errors:', kotu); sys.exit(1 if kotu else 0)
