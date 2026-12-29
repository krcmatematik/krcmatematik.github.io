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
HTML = (KOK / 'index.html').read_text(); assert HTML.count('YONLENDIR = false') + HTML.count('YONLENDIR = true') == 1
OTURUM = {'access_token': 'eski-at', 'refresh_token': 'yenile-123', 'expires_at': 1, 'token_type': 'bearer', 'user': {'id': 'm1', 'is_anonymous': True, 'user_metadata': {'kind': 'teacher', 'role': 'teacher'}}}
HESAP = {'access_token': 'h-at', 'refresh_token': 'h-rt', 'expires_at': 9999999999, 'user': {'id': 'h1', 'email': 'ornek@example.com', 'is_anonymous': False, 'user_metadata': {'role': 'teacher'}}}
OYUN = json.dumps({'s': {'g8-lgsck': [3, 2, 0], 'g6-asal': [1, 0, 0]}, 'ad': 'şeker 🎓'})
FAKE = """window.supabase={createClient(){const u=()=>{try{return (JSON.parse(localStorage.getItem('%s'))||{}).user||null}catch(e){return null}};window.__acilan=u();return{auth:{onAuthStateChange(cb){setTimeout(()=>cb('INITIAL_SESSION',u()?{user:u()}:null),10);return{data:{subscription:{unsubscribe(){}}}}},getSession(){return Promise.resolve({data:{session:u()?{user:u()}:null}})},
signInAnonymously(){window.__yeniMisafir=1;return Promise.resolve({data:null,error:{message:'yok'}})},signOut(){return Promise.resolve({})}},from(){const b=new Proxy(()=>b,{get:(t,k)=>k==='then'?(f=>Promise.resolve({data:[],error:null}).then(f)):()=>b});return b},rpc(n){return n==='token_view'?new Promise(()=>{}):Promise.resolve({data:null,error:null})},channel(){const c={on(){return c},subscribe(){return c}};return c},removeChannel(){}, storage:{from(){return{createSignedUrl(){return Promise.resolve({data:null})}}}}}}};""" % TK
def ac(p, acik, eskiK=None, yeniK=None, ayakta=True, token=200, kur=False, sayfa_kapali=False):
    """acik: yönlendirme açık mı; eskiK/yeniK: iki adreste cihazda duran kayıtlar; ayakta: yeni adres yanıt veriyor mu; token: giriş sunucusunun yanıtı"""
    br = p.chromium.launch(executable_path=os.environ.get('CHROME') or None); cx = br.new_context(viewport={'width': 390, 'height': 760}, service_workers='block'); D = {'hata': [], 'token': [], 'istek': []}
    html = re.sub(r'YONLENDIR = (false|true)', 'YONLENDIR = ' + ('true' if acik else 'false'), HTML)
    def ver(r):
        u = r.request.url; D['istek'].append(u); m = re.match(r'https?://([^/]+)(/[^?#]*)', u); h, y = m.groups()
        if 'supabase.co' in h:
            if '/auth/v1/token' in y:
                D['token'].append(r.request.post_data_json)
                if token == 0: return r.abort()
                g = json.loads(json.dumps(OTURUM)); g.update(access_token='yeni-at', refresh_token='yeni-rt', expires_in=3600, expires_at=9999999999)
                if token == 'hesap': g['user']['is_anonymous'] = False
                return r.fulfill(status=200 if token == 'hesap' else token, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body=json.dumps(g if token in (200, 'hesap') else {'error': 'x'}))
            return r.fulfill(status=200, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body='null')
        if h not in ('krcmatematik.github.io', 'krcmatematik.com', 'www.krcmatematik.com', 'krcmatematik.pages.dev', 'krcmatematik.deneme.workers.dev', 'baska.example'): return r.abort()
        if h == 'krcmatematik.com' and not ayakta: return r.fulfill(status=522, body='x')
        if h == 'baska.example': return r.fulfill(status=200, content_type='text/html', body='<title>baska</title>')
        if y == '/bos': return r.fulfill(status=200, content_type='text/html', body='<title>bos</title>')
        if y == '/': return r.fulfill(status=200, content_type='text/html', body=html)
        if 'lib/supabase' in y: return r.fulfill(status=200, content_type='application/javascript', body=FAKE)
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
    D = ac(p, True, M, kur=True); D['pg'].goto(ESKI + '/'); denetle('ana ekrandaki uygulama kalıyor', kaldi(D)); D['pg'].evaluate("localStorage.setItem('krcTasindi', '1')"); D['pg'].reload(); denetle('misafiri taşınmışsa uygulama da geçiyor', vardi(D)); D['kapat']()
    D = ac(p, True, dict(M, krcQueue=[{'t': 'slots'}])); D['pg'].goto(ESKI + '/'); D['pg'].evaluate("localStorage.setItem('krcQueue', '[{\"t\":\"slots\"}]')"); denetle('gönderilmemiş kayıt varken bekliyor', kaldi(D, .6)); D['kapat']()
    D = ac(p, True, M); D['pg'].goto(ESKI + '/#access_token=x&type=recovery'); denetle('şifre bağlantısı eski adreste açılıyor', kaldi(D)); D['kapat']()
    # giriş sunucusu yanıtları: kopuksa kayıt beklenir ve sonra tamamlanır; geçersizse ve misafir değilse kabul edilmez
    D = ac(p, True, M, token=0); D['pg'].goto(ESKI + '/'); denetle('kopuk internette oturum saklanıyor', vardi(D) and 'yenile-123' in (oku(D['pg'], 'krcTasiR') or '') and oku(D['pg'], TK) is None and not D['pg'].evaluate('!!window.__yeniMisafir')); D['kapat']()
    for kod in (400, 'hesap'): D = ac(p, True, M, token=kod); D['pg'].goto(ESKI + '/'); denetle(f'kabul edilmeyen oturum ({kod})', vardi(D) and oku(D['pg'], TK) is None and oku(D['pg'], 'krcTasiR') is None); D['kapat']()
    # başka siteden hazırlanmış bağlantı kayıt yazamaz; gönderen belli değilse sorar
    kotuL = YENI + '/#tasi=' + base64.urlsafe_b64encode(json.dumps({'v': 1, 'd': {'krcTheme': 'dark'}, 'r': 'kotu'}).encode()).decode().rstrip('=')
    D = ac(p, True); D['pg'].goto('https://baska.example/'); D['pg'].evaluate('u => { location.href = u; }', kotuL); denetle('başka siteden gelen yok sayılıyor', vardi(D) and oku(D['pg'], 'krcTheme') is None and not D['token']); D['kapat']()
    D = ac(p, True); S = []; D['pg'].on('dialog', lambda d: (S.append(d.message), d.dismiss())); D['pg'].goto(kotuL); denetle('gönderen belli değilse soruyor', vardi(D) and len(S) == 1 and oku(D['pg'], 'krcTheme') is None, S); D['kapat']()
    # www, güvenli olmayan bağlantı ve Cloudflare'nin kendi adresleri de tek adrese gider
    for a in ('https://www.krcmatematik.com', 'http://krcmatematik.com', 'https://krcmatematik.pages.dev', 'https://krcmatematik.deneme.workers.dev'): D = ac(p, False); D['pg'].goto(a + '/?oyunlar'); D['pg'].wait_for_url(YENI + '/?oyunlar', timeout=9000); denetle(a + ' → krcmatematik.com', True); D['kapat']()
print('errors:', kotu); sys.exit(1 if kotu else 0)
