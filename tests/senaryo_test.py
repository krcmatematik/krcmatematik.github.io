"""Gerçek kullanımda çıkan hataların tekrar gelmemesi için senaryolar (sahte sunucuyla).
Kullanım: python3 tests/senaryo_test.py [gun ay konu odak isaret cok odeme defter not yetki]   (boşsa hepsi)"""
import os, random, sys
from playwright.sync_api import sync_playwright
from sahte import ac, olsun, sakin, sekme, sunucu, vt
SEC = sys.argv[1:] or ['gun', 'ay', 'konu', 'odak', 'isaret', 'cok', 'odeme', 'defter', 'not', 'yetki']
G7 = ['pzt', 'sal', 'car', 'per', 'cum', 'cmt', 'paz']; H = {g: ['16:30-17:20', '17:30-18:20'] for g in G7}
def D(**x): d = {'programs': [{'user_id': 'u1', 'hours': H, 'invite_code': 'x-y-z', 'greet_name': 'Ali'}]}; d.update(x); return d
S = lambda k, n: {'user_id': 'u1', 'k': k, 'name': n, 'online': False, 'note': ''}
KART = lambda k: '#tFeed .post:not(.clone) .slot[data-k="%s"]' % k
PAY = '#payFeed .post:not(.clone) .ppage'
hatalar = []
with sync_playwright() as p:
    URL = sunucu()
    ilk = lambda pg: pg.evaluate("document.querySelector('#tFeed .post:not(.clone) h2').textContent")
    tikla = lambda pg, s: pg.evaluate("s => document.querySelector(s).click()", s)
    gunde = lambda pg, b: olsun(pg, "b => document.querySelector('#tFeed .post:not(.clone) h2').textContent === b", 'ekranın “%s” gününe geçmesi' % b, b)
    metin = lambda pg, s, b: olsun(pg, "([s, b]) => document.querySelector(s).textContent.includes(b)", '%s içinde “%s” yazması' % (s, b), [s, b])
    kapandi = lambda pg, s: (pg.wait_for_selector(s, state='hidden'), sakin(pg))   # pencere kapandı, kayıt sunucuya ulaştı
    def bitti(ad, br, h): hatalar.extend(h); br.close(); print('OK', ad)
    if 'gun' in SEC:
        # uygulama gece yarısını (hafta sonunu) açık geçirir: ekran yeni güne geçer, ✓ ekranda yazan tarihe kaydolur
        br, pg, h = ac(p, URL, D(slots=[S('paz-1630', 'Ela'), S('pzt-1630', 'Kerem')]), '2026-12-27T23:58:00'); sekme(pg, 'prog'); assert ilk(pg).startswith('Pazar27 Ara'), ilk(pg)
        pg.clock.fast_forward('10:00'); gunde(pg, 'Pazartesi28 AraBugün'); sakin(pg)
        tikla(pg, KART('pzt-1630') + ' [data-mark=done]'); sakin(pg); assert [(m['d'], m['name']) for m in vt(pg)['lesson_marks']] == [('2026-12-28', 'Kerem')], vt(pg)['lesson_marks']
        # tam gece yarısı, ekran daha yenilenmeden dokunma: yanlış tarihe yazmaz
        pg.clock.set_system_time('2026-12-29T00:00:05+03:00'); tikla(pg, KART('pzt-1630') + ' [data-mark=cancel]'); gunde(pg, 'Salı29 AraBugün'); sakin(pg); assert len(vt(pg)['lesson_marks']) == 1 and vt(pg)['lesson_marks'][0]['status'] == 'done'
        bitti('gün değişimi', br, h)
    if 'ay' in SEC:
        br, pg, h = ac(p, URL, D(slots=[S('per-1630', 'Ela')]), '2026-12-31T23:58:00'); sekme(pg, 'pay'); assert pg.inner_text('#mT') == 'Aralık 2026'; pg.clock.fast_forward('10:00'); metin(pg, '#mT', 'Ocak 2027')
        # kullanıcı bilerek geçen aya bakıyorsa yerinde kalır
        tikla(pg, '#mPrev'); assert pg.inner_text('#mT') == 'Aralık 2026'; pg.clock.fast_forward(24 * 3600 * 1000); gunde(pg, 'Cumartesi2 OcaBugün'); sakin(pg); assert pg.inner_text('#mT') == 'Aralık 2026'; bitti('ay değişimi', br, h)
    if 'konu' in SEC:
        st = lambda **x: dict({'user_id': 'u1', 'sid': 's-ela', 'name': 'Ela', 'date': '2026-12-03', 'topic': 'Kesirler', 'hw': 'Test 1', 'hw_done': False, 'phone': ''}, **x)
        br, pg, h = ac(p, URL, D(slots=[S('per-1630', 'Ela'), S('sal-1630', 'Ela'), S('cum-1630', 'Lina')], students=[st(), st(sid='s-lina', name='Lina', topic='Üslü sayılar', hw='', date='2026-12-18')]), '2026-12-25T20:00:00'); sekme(pg, 'prog')
        v = lambda i: pg.input_value('#' + i)
        def form(k): tikla(pg, KART(k)); pg.wait_for_selector('#scrim.open'); olsun(pg, "() => document.activeElement.id === (document.getElementById('edN').value ? 'edT' : 'edN')", 'imlecin yerine gitmesi')
        def kaydet(): pg.evaluate("document.querySelector('#edF').requestSubmit()"); kapandi(pg, '#scrim')
        form('sal-1630'); assert v('edD') == '2026-12-03'; pg.fill('#edK', 'Ondalık sayılar'); assert v('edD') == '2026-12-24', v('edD')   # cuma günü: Ela'nın son dersi perşembe
        pg.fill('#edK', 'Kesirler'); assert v('edD') == '2026-12-03'; pg.fill('#edH', 'Test 4'); kaydet(); r = [x for x in vt(pg)['students'] if x['sid'] == 's-ela'][0]; assert (r['topic'], r['hw'], r['date']) == ('Kesirler', 'Test 4', '2026-12-24'), r
        form('per-1630'); pg.fill('#edD', '2026-12-10'); pg.fill('#edK', 'Oran'); assert v('edD') == '2026-12-10'; kaydet(); r = [x for x in vt(pg)['students'] if x['sid'] == 's-ela'][0]; assert (r['topic'], r['date']) == ('Oran', '2026-12-10'), r   # elle seçilen tarih korunur
        # ad yanlış yazılıp düzeltilince yazılan konu ve ödev silinmez; dokunulmamış kutular yeni öğrencininkiyle dolar
        form('per-1730'); pg.fill('#edN', 'Zeynp'); pg.fill('#edK', 'Çarpanlar'); pg.fill('#edN', 'Zeynep'); pg.press('#edN', 'Tab'); assert v('edK') == 'Çarpanlar' and v('edD') == '2026-12-25'; kaydet(); r = [x for x in vt(pg)['students'] if x['sid'] == 's-zeynep']; assert r and r[0]['topic'] == 'Çarpanlar', vt(pg)['students']
        form('cum-1630'); assert v('edK') == 'Üslü sayılar'; pg.fill('#edN', 'Ela'); pg.press('#edN', 'Tab'); assert v('edK') == 'Oran' and v('edH') == 'Test 4' and v('edD') == '2026-12-10', (v('edK'), v('edH'), v('edD')); pg.fill('#edN', 'Yeni Öğrenci'); pg.press('#edN', 'Tab'); assert v('edK') == '' and v('edH') == '' and v('edD') == '2026-12-25'; tikla(pg, '#edX2')
        bitti('konu, ödev ve tarih', br, h)
    if 'odak' in SEC:
        # pencere açılır açılmaz yazmaya başlayınca yazılan, ad kutusuna karışmaz
        for d in range(4):
            br, pg, h = ac(p, URL, D(slots=[S('per-1630', 'Ela')]), '2026-12-24T20:00:00'); sekme(pg, 'prog'); tikla(pg, KART('per-1630')); pg.wait_for_selector('#scrim.open'); pg.click('#edK'); pg.keyboard.type('Ondalık'); pg.click('#edH'); pg.keyboard.type('Test 4'); pg.wait_for_timeout(150); pg.keyboard.type(' bitir')   # bekleme gerekli: uygulamanın imleci sonradan (50 ms) başka kutuya alıp almadığı ancak süre geçince görülür
            assert (pg.input_value('#edN'), pg.input_value('#edK'), pg.input_value('#edH')) == ('Ela', 'Ondalık', 'Test 4 bitir'), [pg.input_value('#' + i) for i in ('edN', 'edK', 'edH')]; hatalar.extend(h)
            tikla(pg, '#edX2'); tikla(pg, KART('per-1730')); pg.wait_for_selector('#scrim.open'); olsun(pg, "() => document.activeElement.id === 'edN'", 'boş saatte imlecin ada gitmesi'); br.close()   # boş saatte imleç adda
        print('OK odak')
    mk = lambda d, k='per-1630': {'user_id': 'u1', 'd': d, 'k': k, 'sid': 's-ela', 'name': 'Ela', 'status': 'done'}
    F = [{'user_id': 'u1', 'sid': 's-ela', 'name': 'Ela', 'per_lesson': 1000, 'pay_mode': 'aylik'}]
    def kart(pg): return pg.evaluate("(s) => { const c = document.querySelector(s), n = t => Number(String(t).replace(/[^0-9,]/g, '').replace(',', '.')) || 0, ch = c.querySelector('.chip').textContent; return {ders: +c.querySelector('.pdone').value, bakiye: /Fazla/.test(ch) ? -n(ch) : n(c.querySelector('.pr.big b').textContent), yazi: ch}; }", PAY)
    def ode(pg, t): sekme(pg, 'pay'); pg.fill(PAY + ' .pamt', str(t)); pg.click(PAY + ' [data-padd]'); sakin(pg)
    def isaretle(pg, k, st='done'): sekme(pg, 'prog'); tikla(pg, KART(k) + ' [data-mark=%s]' % st); sakin(pg)
    def saatle(pg, g, j, b, s): tikla(pg, '#todayV [data-act=hours]'); pg.evaluate("([g, j, v]) => v.forEach((x, f) => { const e = document.querySelector(`.hd[data-d=\"${g}\"] .hr[data-j=\"${j}\"] input[data-f=\"${f}\"]`); e.value = x; e.dispatchEvent(new Event('input', {bubbles: true})); })", [g, j, [b, s]]); pg.evaluate("document.querySelector('#hF').requestSubmit()"); kapandi(pg, '#hScrim')
    if 'isaret' in SEC:
        # ders yapıldı, parası alındı, sonra saati aynı gün ileri alındı: ✓ görünmeye devam eder, ders iki kez sayılmaz
        br, pg, h = ac(p, URL, D(slots=[S('per-1630', 'Ela')], fees=F, lesson_marks=[mk('2026-12-17')]), '2026-12-24T17:25:00'); isaretle(pg, 'per-1630'); ode(pg, 2000); sekme(pg, 'prog'); saatle(pg, 'per', 1, '19:00', '19:50'); saatle(pg, 'per', 0, '18:00', '18:50')
        sinif = lambda k: pg.evaluate("s => document.querySelector(s).className", KART(k)); assert 'done' in sinif('per-1800'), sinif('per-1800'); sekme(pg, 'pay'); k = kart(pg); assert k['bakiye'] == 0 and k['ders'] == 0, k
        isaretle(pg, 'per-1800'); assert 'done' not in sinif('per-1800') and len(vt(pg)['lesson_marks']) == 1, vt(pg)['lesson_marks']; tikla(pg, '#undo'); sakin(pg); assert 'done' in sinif('per-1800') and len(vt(pg)['lesson_marks']) == 2; sekme(pg, 'pay'); assert kart(pg)['bakiye'] == 0, kart(pg); hatalar.extend(h); br.close()
        # aynı hafta saate başka öğrenci yazıldı: öncekinin ✓'si yeni öğrencide görünmez, sormadan silinmez
        br, pg, h = ac(p, URL, D(slots=[S('per-1630', 'Ela')], fees=F, lesson_marks=[mk('2026-12-24')]), '2026-12-25T12:00:00'); sekme(pg, 'prog'); tikla(pg, KART('per-1630')); pg.wait_for_selector('#scrim.open'); pg.fill('#edN', 'Lina'); pg.evaluate("document.querySelector('#edF').requestSubmit()"); pg.wait_for_selector('#adScrim.open'); pg.click('#adHayir'); kapandi(pg, '#scrim')
        assert 'done' not in sinif('per-1630'); pg.cevap = False; isaretle(pg, 'per-1630'); assert len(pg.sorulan) == 1 and 'Ela' in pg.sorulan[0] and 'Lina' in pg.sorulan[0], pg.sorulan; assert [m['name'] for m in vt(pg)['lesson_marks']] == ['Ela']
        pg.cevap = True; isaretle(pg, 'per-1630'); assert [m['name'] for m in vt(pg)['lesson_marks']] == ['Lina'] and 'done' in sinif('per-1630'); tikla(pg, '#undo'); sakin(pg); assert [m['name'] for m in vt(pg)['lesson_marks']] == ['Ela'] and 'done' not in sinif('per-1630'); hatalar.extend(h); br.close()
        # aynı gün ek ders yapılıp programdan silindi: öteki ders kendiliğinden ✓ görünmez; ✓ yapılırken ikinci ders mi diye sorulur
        br, pg, h = ac(p, URL, D(slots=[S('per-1630', 'Ela'), S('per-1730', 'Ela')], fees=F), '2026-12-24T17:25:00'); isaretle(pg, 'per-1630'); assert not pg.sorulan; tikla(pg, KART('per-1630')); pg.wait_for_selector('#scrim.open'); tikla(pg, '#edC'); kapandi(pg, '#scrim'); assert [s['k'] for s in vt(pg)['slots']] == ['per-1730']; assert 'done' not in sinif('per-1730'), sinif('per-1730')
        pg.cevap = False; n = len(pg.sorulan); isaretle(pg, 'per-1730'); assert len(pg.sorulan) == n + 1 and '16:30' in pg.sorulan[-1], pg.sorulan; assert len(vt(pg)['lesson_marks']) == 1 and 'done' not in sinif('per-1730'); isaretle(pg, 'per-1730', 'cancel'); assert len(pg.sorulan) == n + 1 and 'cancel' in sinif('per-1730')
        pg.cevap = True; isaretle(pg, 'per-1730'); assert len(pg.sorulan) == n + 2 and 'done' in sinif('per-1730'); sekme(pg, 'pay'); assert kart(pg)['ders'] == 2, kart(pg); bitti('✓ işareti öğrencisine bağlı', br, h)
    if 'cok' in SEC:
        # bir yılda 1000'den çok ✓ olur; sunucu tek seferde 1000 satır verir: hiçbiri eksik sayılmaz
        import datetime; AD = ['Ela', 'Arda', 'Lina', 'Emir', 'Can']; M = [dict(mk(str(datetime.date(2026, 12, 24) - datetime.timedelta(days=i)), 'per-%02d30' % (9 + j)), sid='s-' + a.lower(), name=a) for i in range(300) for j, a in enumerate(AD)]
        br, pg, h = ac(p, URL, D(fees=[dict(F[0], sid='s-' + a.lower(), name=a) for a in AD], lesson_marks=M), '2026-12-24T17:25:00'); sekme(pg, 'pay'); s = pg.evaluate("[...document.querySelectorAll('#payFeed .post:not(.clone) .ppage .pdone')].map(e => +e.value)"); assert s == [300] * 5, s; bitti('1.500 ders işareti', br, h)
    if 'odeme' in SEC:
        # 3 ders yapıldı, 3.000 alındı, üçüncü ders sonradan ✓ yapıldı: borç da fazla ödeme de yok
        kur = lambda: ac(p, URL, D(slots=[S('per-1630', 'Ela'), S('cum-1630', 'Ela')], fees=F, lesson_marks=[mk('2026-12-10'), mk('2026-12-17')]), '2026-12-24T17:25:00')
        br, pg, h = kur(); ode(pg, 3000); assert kart(pg)['bakiye'] == -1000; isaretle(pg, 'per-1630'); sekme(pg, 'pay'); k = kart(pg); assert k['bakiye'] == 0 and k['yazi'] == 'Ödendi', k
        isaretle(pg, 'per-1630'); sekme(pg, 'pay'); assert kart(pg)['bakiye'] == -1000; isaretle(pg, 'per-1630'); isaretle(pg, 'cum-1630'); sekme(pg, 'pay'); k = kart(pg); assert k['bakiye'] == 1000 and k['ders'] == 2, k
        ode(pg, 1000); k = kart(pg); assert k['bakiye'] == 0 and k['ders'] == 0, k; hatalar.extend(h); br.close()
        # 2 dersin parası alındı, o günkü ders sonradan ✓ yapıldı: 1 ders borç görünür, elle düzeltince de doğru kalır
        br, pg, h = kur(); ode(pg, 2000); isaretle(pg, 'per-1630'); sekme(pg, 'pay'); k = kart(pg); assert k['bakiye'] == 1000 and k['ders'] == 1, k
        pg.fill(PAY + ' .pdone', '3'); pg.press(PAY + ' .pdone', 'Enter'); sakin(pg); k = kart(pg); assert k['ders'] == 3 and k['bakiye'] == 3000, k; hatalar.extend(h); br.close()
        # ders elle eklenip parası alındıktan sonra ✓ yapılırsa iki kez sayılmaz
        br, pg, h = kur(); sekme(pg, 'pay'); pg.fill(PAY + ' .pdone', '3'); pg.press(PAY + ' .pdone', 'Enter'); sakin(pg); ode(pg, 3000); isaretle(pg, 'per-1630'); sekme(pg, 'pay'); k = kart(pg); assert k['bakiye'] == 0 and k['ders'] == 0, k; bitti('ödeme ve sonradan ✓', br, h)
    if 'defter' in SEC:
        # bağımsız hesap defteri: borç = ders sayısı × ücret − alınan para. Haftalarca rastgele ✓ (geç ya da erken) ve ödeme
        for tohum in (range(int(os.environ['TOHUM']), int(os.environ['TOHUM']) + 6) if os.environ.get('TOHUM') else (1, 2, 3)):
            R = random.Random(tohum); KL = ['pzt-1630', 'per-1630', 'cmt-1730']; br, pg, h = ac(p, URL, D(slots=[S(k, 'Ela') for k in KL], fees=F), '2026-11-02T12:00:00'); yap = set(); alinan = 0; gec = []
            for i in range(26):
                pg.clock.fast_forward(R.randint(2, 30) * 3600 * 1000); sakin(pg); hf = pg.evaluate("(() => { const n = new Date(); n.setHours(12, 0, 0, 0); n.setDate(n.getDate() - ((n.getDay() + 6) % 7)); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); })()")
                bos = [k for k in KL if (hf, k) not in yap]; bak = len(yap) * 1000 - alinan
                if R.random() < .62 and bos: k = R.choice(bos); isaretle(pg, k); yap.add((hf, k)); gec.append('✓ ' + hf + ' ' + k)
                else: t = max(500, bak + R.choice([0, 0, 0, 1000, -1000, 500])); ode(pg, t); alinan += t; gec.append('₺ %d' % t)
                sekme(pg, 'pay'); k = kart(pg); assert k['bakiye'] == len(yap) * 1000 - alinan, (tohum, i, k, len(yap) * 1000 - alinan, gec)
            hatalar.extend(h); br.close()
        print('OK hesap defteri')
    if 'not' in SEC:
        n = lambda i, b, f: {'id': i, 'user_id': 'u1', 'body': b, 'student': '', 'created_at': '2026-12-0%sT10:00:00Z' % i[-1], 'file_path': f, 'file_name': f.split('/')[-1], 'file_size': 10, 'share': 'none', 'grade': 7, 'topic': '', 'link_url': None, 'thumb': None, 'student_sid': ''}
        pdf = lambda ad: {'name': ad, 'mimeType': 'application/pdf', 'buffer': b'%PDF-1.4 deneme'}; ad = lambda pg: {x['body']: x['file_name'] for x in vt(pg)['notes']}
        def kur():
            br, pg, h = ac(p, URL, D(notes=[n('n1', 'Birinci', 'u1/bir.pdf'), n('n2', 'İkinci', 'u1/iki.pdf')]))
            pg.evaluate("window.__sil = []; window.__yuk = []; window.__depo = { upload: y => new Promise(r => setTimeout(() => { window.__yuk.push(y); r({data: {}, error: null}); }, 900)), remove: p => { window.__sil.push(...p); return Promise.resolve({data: [], error: null}); }, createSignedUrl: () => Promise.resolve({data: null, error: 1}) }"); sekme(pg, 'notes'); pg.click('#nFeed .kl[data-kl="o|7"]'); sakin(pg); return br, pg, h
        sec = lambda pg, i: pg.evaluate("i => { [...document.querySelectorAll('#notesL .post:not(.clone) .ncard')].find(x => x.dataset.pid === i).click(); document.querySelector('#tAbar [data-pa=edit]').click(); }", i)
        gonder = lambda pg: pg.evaluate("document.querySelector('#ntF').requestSubmit()")
        # yükleme sürerken pencere kapatılıp başka not açılır: dosya doğru nota gider, açık pencereye dokunulmaz
        br, pg, h = kur(); sec(pg, 'n1'); pg.set_input_files('#ntFile', pdf('yeni.pdf')); metin(pg, '#ntFn', 'yeni.pdf'); gonder(pg); metin(pg, '#ntF button[type=submit]', 'Yükleniyor'); tikla(pg, '#ntX'); sec(pg, 'n2'); pg.fill('#ntB', 'yarım yazı'); assert not pg.evaluate('window.__yuk.length'), 'yükleme erken bitti, deneme anlamsız'; olsun(pg, 'window.__yuk.length === 1', 'yüklemenin bitmesi'); sakin(pg)
        assert ad(pg) == {'Birinci': 'yeni.pdf', 'İkinci': 'iki.pdf'}, ad(pg); assert pg.evaluate('window.__sil') == ['u1/bir.pdf'] and pg.is_visible('#ntScrim.open') and pg.input_value('#ntB') == 'yarım yazı' and pg.inner_text('#ntE') == ''; hatalar.extend(h); br.close()
        # kayıt ulaştı ama yanıtı kayboldu: dosya silinmez, tekrar denenince ikinci kopya oluşmaz, dosya yeniden yüklenmez
        br, pg, h = kur(); tikla(pg, '#noteAdd'); pg.fill('#ntB', 'Üçüncü'); pg.set_input_files('#ntFile', pdf('uc.pdf')); metin(pg, '#ntFn', 'uc.pdf'); pg.evaluate("window.__ag({kayip: 1})"); gonder(pg); metin(pg, '#ntE', 'gönderilemedi'); sakin(pg); assert pg.evaluate('window.__sil') == []
        gonder(pg); kapandi(pg, '#ntScrim'); L = [x for x in vt(pg)['notes'] if x['body'] == 'Üçüncü']; assert len(L) == 1 and L[0]['file_path'] == pg.evaluate('window.__yuk[0]') and pg.evaluate('window.__yuk.length') == 1 and not pg.is_visible('#ntScrim.open'), (L, pg.evaluate('window.__yuk')); bitti('PDF yükleme', br, h)
    if 'yetki' in SEC:
        # sunucunun hiç kabul etmediği tek bir değişiklik, arkasındakileri sonsuza dek bekletmez
        br, pg, h = ac(p, URL, D(slots=[S('per-1630', 'Ela')]), '2026-12-24T20:00:00'); sekme(pg, 'prog'); pg.evaluate("window.__ag({y403: 'topic_log'})"); tikla(pg, KART('per-1630')); pg.wait_for_selector('#scrim.open'); pg.fill('#edK', 'Kesirler'); pg.evaluate("document.querySelector('#edF').requestSubmit()"); kapandi(pg, '#scrim'); isaretle(pg, 'per-1630')
        for x in range(9): pg.clock.fast_forward('00:35'); sakin(pg)
        assert vt(pg).get('lesson_marks') and pg.evaluate("JSON.parse(localStorage.getItem('krcQueue') || '[]').length") == 0, (vt(pg).get('lesson_marks'), pg.evaluate("localStorage.getItem('krcQueue')")); bitti('reddedilen kayıt', br, h)
assert not hatalar, hatalar
print('errors: []')
