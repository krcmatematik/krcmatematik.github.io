"""Veri testlerinin ortak parçası: gerçek veritabanı gibi davranan sahte sunucu (tarayıcı içinde, localStorage'da) ve küçük bir web sunucusu.
Ağ ayarları: window.__ag({off, kayip, y401, y403}) — kopuk internet, yazılıp yanıtı kaybolan kayıt, süresi dolan oturum, yetki reddi."""
import datetime, functools, http.server, json, os, pathlib, threading
from bekle import ZAMAN, dur, olsun
KOK = pathlib.Path(os.environ.get('KOK') or pathlib.Path(__file__).resolve().parent.parent)
FAKE = r"""
(function(){
  const PK = {programs:['user_id'],slots:['user_id','k'],students:['user_id','sid'],lesson_marks:['user_id','d','k'],fees:['user_id','sid'],payments:['id'],lesson_adjust:['user_id','sid','month'],topic_log:['id'],notes:['id'],lesson_requests:['id'],profiles:['user_id']};
  const oku = () => JSON.parse(localStorage.getItem('FAKEDB') || '{}'), yazDb = d => localStorage.setItem('FAKEDB', JSON.stringify(d));
  window.__net = JSON.parse(sessionStorage.getItem('NET') || '{"off":false,"kayip":0,"y401":0,"y403":""}');
  window.__ag = o => { Object.assign(window.__net, o); sessionStorage.setItem('NET', JSON.stringify(window.__net)); if ('off' in o) window.dispatchEvent(new Event(o.off ? 'offline' : 'online')); };
  Object.defineProperty(navigator, 'onLine', {get: () => !window.__net.off});
  /* window.__KUL: oturumdaki kullanıcı (null: oturum yok); window.__RPC: sunucu işlevlerinin yanıtları */
  let user = '__KUL' in window ? window.__KUL : {id:'u1', email:'test@example.com', is_anonymous:false, user_metadata:{}}, CB = null;
  /* kapaksız görünümler (ogrenci_ekrani, baglanti_ekrani, acik_kitaplik) tam görünümlerden (student_view, token_view, public_library) türetilir: resmin yerine özeti gelir, resimler kucuk_resimler ile istenir */
  const oz = s => s ? ('k' + [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(16) + 'aaaaaaaaaaaa').slice(0, 12) : null, ds = f => (f || []).map(x => { const y = Object.assign({}, x, {kz: oz(x.thumb)}); delete y.thumb; return y; });
  const hf = d => { if (!d) return null; const y = Object.assign({}, d, {az: oz(d.avatar), files: ds(d.files)}); delete y.avatar; if (d.teachers) y.teachers = d.teachers.map(hf); return y; };
  const HAFIF = {ogrenci_ekrani: () => hf(RPC.student_view), baglanti_ekrani: () => hf(RPC.token_view), acik_kitaplik: () => ds(RPC.public_library), kucuk_resimler(a){ const T = [RPC.student_view, RPC.token_view].filter(Boolean).flatMap(d => d.teachers || [d]), k = {}, r = {};
    T.flatMap(t => t.files || []).concat(RPC.public_library || []).forEach(f => { if (f.thumb && a.p_ids.includes(f.id)) k[f.id] = f.thumb; }); T.forEach(t => { if (t.avatar && a.p_az.includes(oz(t.avatar))) r[oz(t.avatar)] = t.avatar; }); return {k, a: r}; }};
  const RPC = window.__RPC || {}, bekle = ms => new Promise(r => setTimeout(r, ms));
  /* __isle: sürmekte olan sunucu işi, __bitti: biten iş sayısı (testler sabit süre yerine bunlara bakar) */
  window.__isle = 0; window.__bitti = 0; const say = p => { window.__isle++; return Promise.resolve(p).finally(() => { window.__isle--; window.__bitti++; }); };
  function q(t){
    let op = 'select', row = null, F = [], tek = 0, bas = 0, sayi = false, kol = '*';
    const calis = async () => {
      const N = window.__net; await bekle(5 + Math.random() * 60);
      if (N.off) throw new TypeError('Failed to fetch');
      if (op !== 'select' && N.y401 > 0) { N.y401--; return {data:null, error:{message:'JWT expired', code:'PGRST301'}, status:401}; }
      if (op !== 'select' && N.y403 === t) return {data:null, error:{message:'permission denied', code:'42501'}, status:403};
      const D = oku(), T = D[t] = D[t] || [], uy = r => F.every(f => f(r)); let out = [], er = null;
      if (op === 'select') { out = T.filter(uy).map(r => Object.assign({}, r)); if (kol !== '*' && !/\bthumb\b/.test(kol)) out.forEach(r => { delete r.thumb; }); }   /* istenmeyen kapak gelmez */
      else if (op === 'delete') D[t] = T.filter(r => !uy(r));
      else if (op === 'update') { T.filter(uy).forEach(r => Object.assign(r, row)); out = T.filter(uy).map(r => Object.assign({}, r)); }
      else {
        if (PK[t][0] === 'id' && !row.id) row = Object.assign({id: 'srv-' + Math.random().toString(36).slice(2)}, row);
        if (t === 'notes' && !row.created_at) row = Object.assign({created_at: new Date().toISOString()}, row);
        const ay = T.find(r => PK[t].every(c => r[c] === row[c]));
        if (ay && op === 'insert') er = {message:'duplicate key', code:'23505'}; else if (ay) Object.assign(ay, row); else T.push(Object.assign({}, row));
        out = [Object.assign({}, row)];
      }
      if (op !== 'select' && !er) { yazDb(D); if (N.kayip > 0) { N.kayip--; throw new TypeError('Failed to fetch'); } }
      await bekle(Math.random() * 90);
      const n = out.length; if (op === 'select') out = out.slice(bas, bas + 1000);   /* gerçek sunucu da tek seferde en çok 1000 satır verir */
      return {data: er ? null : tek ? (out[0] || null) : out, error: er, status: er ? 409 : 200, count: sayi ? n : null};
    };
    const b = {select(c,o){if(o&&o.count)sayi=true;if(c)kol=c;return b}, range(a){bas=a;return b}, order(){return b}, limit(){return b}, abortSignal(){return b}, eq(c,v){F.push(r=>r[c]===v);return b}, gte(c,v){F.push(r=>r[c]>=v);return b}, in(c,v){F.push(r=>v.includes(r[c]));return b},
      insert(r){op='insert';row=r;return b}, upsert(r){op='upsert';row=r;return b}, update(r){op='update';row=r;return b}, delete(){op='delete';return b}, maybeSingle(){tek=1;return b}, single(){tek=1;return b},
      then(ok,bad){return say(calis()).then(ok,bad)}};
    return b;
  }
  const res = d => Promise.resolve({data:d,error:null}), gec = d => bekle(10 + Math.random() * 60).then(() => ({data:d,error:null})), haber = (ev, u) => { user = u; setTimeout(() => CB && CB(ev, u ? {user:u} : null), 5); };
  window.supabase = {createClient(){ return { auth: {onAuthStateChange(cb){ CB = cb; setTimeout(()=>cb('INITIAL_SESSION',user ? {user} : null),10); return {data:{subscription:{unsubscribe(){}}}} }, getSession(){return res({session:user ? {user} : null})}, refreshSession(){return res({session:user ? {user} : null})},
      signOut(){haber('SIGNED_OUT', null); return res(null)}, updateUser(){return res({user})}, resetPasswordForEmail(){return res({})}, signInWithPassword(){return Promise.resolve({data:null, error:{message:'Invalid login credentials'}})},
      signUp(o){return res({user:{id:'y1', email:o.email, user_metadata:(o.options || {}).data || {}}, session:null})}, signInAnonymously(o){ const u = {id:'u1', email:'', is_anonymous:true, user_metadata:o.options.data}; haber('SIGNED_IN', u); return res({user:u, session:{user:u}}) }},
    from:q, rpc(n, a){ (window.__rpc = window.__rpc || []).push([n, a]); const F = (window.__RPCF || {})[n];   /* __RPCF: yanıtı verilen bilgiye göre değişen sunucu işlevleri (kayıtları okuyup yazabilir) */
      return say(F ? bekle(10 + Math.random() * 60).then(() => { const D = oku(), c = F(a, D); yazDb(D); return {data:c, error:null}; }) : gec(n in RPC ? RPC[n] : HAFIF[n] ? HAFIF[n](a || {}) : null)) },
    storage:{from(){const D = Object.assign({createSignedUrl(){return res({signedUrl:'about:blank'})}, upload(){return res({})}, remove(){return res([])}, list(){return res([])}}, window.__depo || {}); return Object.fromEntries(Object.entries(D).map(([k, f]) => [k, (...a) => say(f(...a))]));}} } }};})();
"""
class _Sessiz(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):   # sayfa kapanınca tarayıcı süren indirmeyi keser; bu, sitenin değil bağlantının olayıdır, hata çıktısına karışmaz
        try: super().do_GET()
        except (BrokenPipeError, ConnectionResetError): self.close_connection = True
def sunucu():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(_Sessiz, directory=str(KOK))); threading.Thread(target=s.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d/' % s.server_port
def ac(p, url, db, saat=None, boyut=(1000, 900)):
    """Temiz tarayıcı oturumu açar. saat: '2026-12-24T20:00:00' (Türkiye saati) verilirse saat oradan işler."""
    br = p.chromium.launch(**({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
    cx = br.new_context(viewport={'width': boyut[0], 'height': boyut[1]}, service_workers='block', timezone_id='Europe/Istanbul'); pg = cx.new_page()
    hata = []; pg.on('pageerror', lambda e: hata.append(str(e)[:300])); pg.cevap = True; pg.sorulan = []
    def sor(d): pg.sorulan.append(d.message); d.accept() if pg.cevap else d.dismiss()   # pg.cevap = False: “Vazgeç”
    pg.on('dialog', sor)
    pg.route('**/*', lambda r: r.fulfill(status=200, content_type='application/javascript', body='') if '/lib/supabase.js' in r.request.url else r.continue_() if r.request.url.startswith((url, 'data:', 'blob:')) else r.abort())   # gerçek kitaplık yerine sahte sunucu
    if saat: pg.clock.install(time=datetime.datetime.fromisoformat(saat + '+03:00')); pg.clock.resume()
    pg.add_init_script("try{localStorage.setItem('krcTur',JSON.stringify({d:1,k:1}));localStorage.setItem('sb-krvfryxhuaiweuqzskry-auth-token',JSON.stringify({user:{id:'u1'}}));localStorage.setItem('krcRole',JSON.stringify({uid:'u1',role:'teacher'}));if(!localStorage.getItem('FAKEDB'))localStorage.setItem('FAKEDB',%s)}catch(e){}" % json.dumps(json.dumps(db)))
    pg.add_init_script(ZAMAN); pg.add_init_script(FAKE); pg.goto(url); pg.wait_for_selector('#appV:not([hidden])'); pg.wait_for_function('window.__bitti > 0'); sakin(pg)
    return br, pg, hata
def vt(pg): return pg.evaluate("JSON.parse(localStorage.getItem('FAKEDB'))")
def sakin(pg):
    """Uygulamanın başlattığı bütün sunucu işleri bitip ekran çizilene kadar bekler: üst üste 4 karede sürmekte olan iş yok"""
    assert pg.evaluate("() => new Promise(ok => { let n = 0, t = 0; const f = () => { n = window.__isle ? 0 : n + 1; if (n > 3 || ++t > 1200) ok(n > 3); else requestAnimationFrame(f); }; requestAnimationFrame(f); })"), 'sunucu işleri bitmedi'
def sekme(pg, ad):
    """Sekmeyi açar; sayfası görünüp çizilene kadar bekler"""
    pg.evaluate("t => document.querySelector('#tabbar button[data-page=' + t + ']').click()", ad); olsun(pg, "t => document.querySelector('#tabbar [aria-current=page]')?.dataset.page === t", ad + ' sekmesinin açılması', ad); sakin(pg)
