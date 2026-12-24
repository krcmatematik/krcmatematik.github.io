"""Veri kaybı testi: gerçek veritabanı gibi davranan sahte sunucuyla (gecikme, internet kopması, yanıtı kaybolan kayıt, geçici 401)
rastgele ders ekleme, saat değiştirme, silme, işaretleme ve yenileme yapar; ekran, sunucu ve beklenen hâl hep aynı olmalı.
Kullanım: python3 tests/veri_test.py [tohum] [adım]"""
import functools, http.server, json, os, pathlib, random, sys, threading
from playwright.sync_api import sync_playwright
KOK = pathlib.Path(__file__).resolve().parent.parent
TOHUM = int(sys.argv[1]) if len(sys.argv) > 1 else 1
ADIM = int(sys.argv[2]) if len(sys.argv) > 2 else 60
FAKE = r"""
(function(){
  const PK = {programs:['user_id'],slots:['user_id','k'],students:['user_id','sid'],lesson_marks:['user_id','d','k'],fees:['user_id','sid'],payments:['id'],lesson_adjust:['user_id','sid','month'],topic_log:['id'],notes:['id'],lesson_requests:['id'],profiles:['user_id']};
  const oku = () => JSON.parse(localStorage.getItem('FAKEDB') || '{}'), yazDb = d => localStorage.setItem('FAKEDB', JSON.stringify(d));
  window.__net = JSON.parse(sessionStorage.getItem('NET') || '{"off":false,"kayip":0,"y401":0}');
  window.__ag = o => { Object.assign(window.__net, o); sessionStorage.setItem('NET', JSON.stringify(window.__net)); if ('off' in o) window.dispatchEvent(new Event(o.off ? 'offline' : 'online')); };
  Object.defineProperty(navigator, 'onLine', {get: () => !window.__net.off});
  const user = {id:'u1', email:'test@example.com', is_anonymous:false, user_metadata:{}}, bekle = ms => new Promise(r => setTimeout(r, ms));
  function q(t){
    let op = 'select', row = null, F = [], tek = 0;
    const calis = async () => {
      const N = window.__net; await bekle(5 + Math.random() * 60);
      if (N.off) throw new TypeError('Failed to fetch');
      if (op !== 'select' && N.y401 > 0) { N.y401--; return {data:null, error:{message:'JWT expired', code:'PGRST301'}, status:401}; }
      const D = oku(), T = D[t] = D[t] || [], uy = r => F.every(f => f(r)); let out = [], er = null;
      if (op === 'select') out = T.filter(uy).map(r => Object.assign({}, r));
      else if (op === 'delete') D[t] = T.filter(r => !uy(r));
      else if (op === 'update') T.filter(uy).forEach(r => Object.assign(r, row));
      else { const ay = T.find(r => PK[t].every(c => r[c] === row[c])); if (ay && op === 'insert') er = {message:'duplicate key', code:'23505'}; else if (ay) Object.assign(ay, row); else T.push(Object.assign({}, row)); }
      if (op !== 'select' && !er) { yazDb(D); if (N.kayip > 0) { N.kayip--; throw new TypeError('Failed to fetch'); } }
      await bekle(Math.random() * 90);
      return {data: tek ? (out[0] || null) : out, error: er, status: er ? 409 : 200};
    };
    const b = {select(){return b}, order(){return b}, limit(){return b}, abortSignal(){return b}, eq(c,v){F.push(r=>r[c]===v);return b}, gte(c,v){F.push(r=>r[c]>=v);return b}, in(c,v){F.push(r=>v.includes(r[c]));return b},
      insert(r){op='insert';row=r;return b}, upsert(r){op='upsert';row=r;return b}, update(r){op='update';row=r;return b}, delete(){op='delete';return b}, maybeSingle(){tek=1;return b}, single(){tek=1;return b},
      then(ok,bad){return calis().then(ok,bad)}};
    return b;
  }
  const res = d => Promise.resolve({data:d,error:null});
  window.supabase = {createClient(){ return { auth: {onAuthStateChange(cb){ setTimeout(()=>cb('INITIAL_SESSION',{user}),10); return {data:{subscription:{unsubscribe(){}}}} }, getSession(){return res({session:{user}})}, signOut(){return res(null)}, refreshSession(){return res({session:{user}})}},
    from:q, rpc(){return res(null)}, storage:{from(){return {}}} } }};
})();
"""
GUN = ['pzt', 'sal', 'car', 'per', 'cum', 'cmt', 'paz']
AD = ['Ela', 'Kerem', 'Mira', 'Öznur', 'Elif İkra', 'Ada', 'Enes', 'Umut Osman']
def main():
    R = random.Random(TOHUM); launch = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
    saat = {g: ([['16:30', '17:20'], ['17:30', '18:20'], ['19:00', '20:00']] if g != 'paz' else []) for g in GUN}; ders = {}; isaret = {}
    class Sus(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Sus, directory=str(KOK))); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = 'http://127.0.0.1:%d/' % srv.server_port
    with sync_playwright() as p:
        br = p.chromium.launch(**launch); cx = br.new_context(viewport={'width': 1000, 'height': 900}, service_workers='block'); pg = cx.new_page(); hata = []; pg.on('pageerror', lambda e: hata.append(str(e))); pg.on('dialog', lambda d: d.accept())
        pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith((URL, 'data:', 'blob:')) else r.abort())
        pg.add_init_script("try{localStorage.setItem('krcTur',JSON.stringify({d:1,k:1}));localStorage.setItem('sb-krvfryxhuaiweuqzskry-auth-token',JSON.stringify({user:{id:'u1'}}));localStorage.setItem('krcRole',JSON.stringify({uid:'u1',role:'teacher'}));if(!localStorage.getItem('FAKEDB'))localStorage.setItem('FAKEDB',%s)}catch(e){}" % json.dumps(json.dumps({'programs': [{'user_id': 'u1', 'hours': {g: ['-'.join(x) for x in v] for g, v in saat.items()}, 'invite_code': 'x-y-z', 'greet_name': 'Ali'}]})))
        pg.add_init_script(FAKE); pg.goto(URL)
        J = pg.evaluate
        def ac():
            pg.wait_for_function("document.querySelector('#tFeed .slot') || document.querySelector('#appV:not([hidden])')"); J("document.querySelector('#tabbar button[data-page=prog]').click()"); pg.wait_for_timeout(250)
        def hafta(g): return J("i => { const n = new Date(); n.setHours(12,0,0,0); n.setDate(n.getDate() - ((n.getDay() + 6) %% 7) + i); return n.getFullYear() + '-' + String(n.getMonth()+1).padStart(2,'0') + '-' + String(n.getDate()).padStart(2,'0'); }".replace('%%', '%'), GUN.index(g))
        k = lambda g, s: g + '-' + s.replace(':', '')
        def ekran(): return J("(() => { const o = {}; document.querySelectorAll('#tFeed .post:not(.clone) .slot').forEach(s => { const n = s.querySelector('.nm'); o[s.dataset.k] = s.classList.contains('f') ? n.textContent.trim() : ''; }); return o; })()")
        def denetle(adim, sunucu):
            bek = {k(g, x[0]): ders.get(k(g, x[0]), '') for g in GUN for x in saat[g]}
            e = ekran(); assert e == bek, (TOHUM, adim, 'EKRAN', {a: (bek.get(a), e.get(a)) for a in set(bek) | set(e) if bek.get(a) != e.get(a)}, gecmis[-6:])
            if sunucu:
                pg.wait_for_function("!JSON.parse(localStorage.getItem('krcQueue') || '[]').length", timeout=30000); pg.wait_for_timeout(150)
                D = J("JSON.parse(localStorage.getItem('FAKEDB'))"); s = {r['k']: r['name'] for r in D.get('slots', [])}; assert s == ders, (TOHUM, adim, 'SUNUCU', s, ders, gecmis[-6:])
                m = {r['d'] + '|' + r['k']: r['status'] for r in D.get('lesson_marks', [])}; assert m == isaret, (TOHUM, adim, 'İŞARET', m, isaret, gecmis[-6:])
                h = {g: sorted(v) for g, v in D['programs'][0]['hours'].items()}; assert h == {g: sorted('-'.join(x) for x in saat[g]) for g in GUN}, (TOHUM, adim, 'SAAT', h)
        gecmis = []; ac()
        for i in range(ADIM):
            dolu = [(g, x) for g in GUN for x in saat[g] if ders.get(k(g, x[0]))]; bos = [(g, x) for g in GUN for x in saat[g] if not ders.get(k(g, x[0]))]
            is_ = R.choices(['ekle', 'saat', 'takas', 'silsaat', 'eksaat', 'bosalt', 'isaret', 'ag', 'kayip', '401', 'odak', 'yenile'], [6, 6, 2, 1, 2, 1, 4, 2, 1, 1, 4, 1])[0]; gecmis.append(is_)
            if is_ == 'ekle' and bos:
                g, x = R.choice(bos); ad = R.choice(AD); J("k => document.querySelector(`#tFeed .post:not(.clone) .slot[data-k=\"${k}\"]`).click()", k(g, x[0])); pg.fill('#edN', ad); J("document.querySelector('#edF').requestSubmit()"); ders[k(g, x[0])] = ad; gecmis[-1] += ' ' + k(g, x[0]) + ' ' + ad
            elif is_ == 'bosalt' and dolu:
                g, x = R.choice(dolu); y = k(g, x[0]); J("k => document.querySelector(`#tFeed .post:not(.clone) .slot[data-k=\"${k}\"]`).click()", y); pg.wait_for_selector('#scrim.open'); J("document.querySelector('#edC').click()"); del ders[y]; gecmis[-1] += ' ' + y
            elif is_ in ('saat', 'takas', 'silsaat', 'eksaat'):
                J("document.querySelector('#menuScrim [data-hours], #appV [data-hours]'); document.querySelector('#mnB [data-hours]').click()")
                if not J("document.querySelector('#hScrim').classList.contains('open')"): J("(() => { const b = document.createElement('button'); b.dataset.hours = ''; document.querySelector('#appV').append(b); b.click(); b.remove(); })()")
                gun = [g for g in GUN if saat[g]]; g = R.choice(gun); L = saat[g]; yaz = "([g, j, f, v]) => { const e = document.querySelector(`.hd[data-d=\"${g}\"] .hr[data-j=\"${j}\"] input[data-f=\"${f}\"]`); e.value = v; e.dispatchEvent(new Event('input', {bubbles: true})); }"
                def tasi(es):
                    yeni = {}; ym = {}; hf = hafta(g)
                    for a, b in es.items():
                        if k(g, a) not in ders: continue   # derssiz saatin eski işareti yerinde kalır
                        yeni[k(g, b)] = ders.pop(k(g, a))
                        if hf + '|' + k(g, a) in isaret: ym[hf + '|' + k(g, b)] = isaret.pop(hf + '|' + k(g, a))
                    ders.update(yeni)
                    for a, b in ym.items():
                        if a in isaret: raise SystemExit('atlandı: hedefte eski işaret var')   # uygulama hedefteki işareti korur; modelde ayrıca izlenmez
                        isaret[a] = b
                if is_ == 'saat':
                    es = {}
                    for j in R.sample(range(len(L)), R.randint(1, len(L))):
                        dk = R.randrange(9 * 60, 21 * 60, 5); b = '%02d:%02d' % divmod(dk, 60)
                        if b in [x[0] for x in L] or b in es.values(): continue
                        s = '%02d:%02d' % divmod(dk + 50, 60); J(yaz, [g, j, 0, b]); J(yaz, [g, j, 1, s]); es[L[j][0]] = b; L[j] = [b, s]
                    tasi(es); gecmis[-1] += ' ' + g + str(es)
                elif is_ == 'takas' and len(L) > 1:
                    a, b = L[0][:], L[1][:]; J(yaz, [g, 0, 0, b[0]]); J(yaz, [g, 0, 1, b[1]]); J(yaz, [g, 1, 0, a[0]]); J(yaz, [g, 1, 1, a[1]]); tasi({a[0]: b[0], b[0]: a[0]})
                elif is_ == 'silsaat':
                    j = R.randrange(len(L)); J("([g, j]) => document.querySelector(`.hd[data-d=\"${g}\"] .hr[data-j=\"${j}\"] [data-del]`).click()", [g, j]); y = k(g, L[j][0]); ders.pop(y, None); L.pop(j); gecmis[-1] += ' ' + y
                elif is_ == 'eksaat' and L[-1][1] < '21:30':
                    J("g => document.querySelector(`.hd[data-d=\"${g}\"] [data-add]`).click()", g); v = J("g => { const r = [...document.querySelectorAll(`.hd[data-d=\"${g}\"] .hr:not(.hk)`)].pop(); return [...r.querySelectorAll('input')].map(i => i.value); }", g)
                    if v[0] in [x[0] for x in L] or v[1] <= v[0]: J("document.querySelector('#hX').click()"); continue
                    L.append(v)
                J("document.querySelector('#hF').requestSubmit()"); assert not J("document.querySelector('#hScrim').classList.contains('open')"), (TOHUM, i, 'saat kaydı reddedildi', pg.inner_text('#hE')); saat[g].sort()
            elif is_ == 'isaret' and dolu:
                g, x = R.choice(dolu); y = k(g, x[0]); st = R.choice(['done', 'cancel']); hf = hafta(g) + '|' + y; J("([k, s]) => document.querySelector(`#tFeed .post:not(.clone) .slot[data-k=\"${k}\"] [data-mark=\"${s}\"]`).click()", [y, st]); gecmis[-1] += ' ' + hf + ' ' + st
                if isaret.get(hf) == st: del isaret[hf]
                else: isaret[hf] = st
            elif is_ == 'ag': J("window.__ag({off: !window.__net.off})")
            elif is_ == 'kayip': J("window.__ag({kayip: 1})")
            elif is_ == '401': J("window.__ag({y401: 1})")
            elif is_ == 'odak': J("document.dispatchEvent(new Event('visibilitychange'))")
            elif is_ == 'yenile': pg.wait_for_timeout(30); pg.reload(); ac()
            pg.wait_for_timeout(R.choice([0, 0, 20, 120, 350])); denetle(i, False)
            if i % 12 == 11:
                J("window.__ag({off: false, kayip: 0, y401: 0})"); denetle(i, True); J("document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(500); denetle(i, True)
        J("window.__ag({off: false, kayip: 0, y401: 0})"); denetle('son', True); pg.reload(); ac(); pg.wait_for_timeout(500); denetle('yeniden açılış', True)
        # başka güne bakarken gizle / göster, işaretle: ekran bugüne atlamasın
        gun = J("() => { const f = document.querySelector('#tFeed'), p = [...f.children].filter(x => !x.classList.contains('clone')), h = p[2]; f.style.scrollBehavior = 'auto'; f.scrollTop = h.offsetTop - f.offsetTop; return h.dataset.day; }"); pg.wait_for_timeout(400)
        gor = "() => { const f = document.querySelector('#tFeed'); return [...f.children].sort((a, b) => Math.abs(a.offsetTop - f.offsetTop - f.scrollTop) - Math.abs(b.offsetTop - f.offsetTop - f.scrollTop))[0].dataset.day; }"
        for x in range(3): J("document.querySelector('#hideB').click()"); pg.wait_for_timeout(300); assert J(gor) == gun, 'gizleyince gün değişti'
        assert not hata, hata; print('errors: []'); print('veri ok tohum', TOHUM, 'adım', ADIM, 'ders', len(ders), 'işaret', len(isaret)); br.close()
main()
