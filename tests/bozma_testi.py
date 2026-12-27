"""Testler gerçekten hata yakalıyor mu: kodun bir kopyası bilerek bozulur, ilgili test KALMALIDIR (bozulmamış kopyada geçmelidir).
python3 tests/bozma_testi.py            hepsi
python3 tests/bozma_testi.py bak pdf    yalnız bu testler
Asıl dosyalara dokunulmaz. Her satır: (test, bozma, dosya, eski, yeni)"""
import os, pathlib, re, shutil, subprocess, sys, tempfile
KOK = pathlib.Path(__file__).resolve().parent.parent
BOZ = [
    ('bak', 'yedekten ödemeler silindi', 'app.js', 'odemeler: pays, ', ''),
    ('bak', 'yedeğe yalnız ilk ödeme giriyor', 'app.js', 'odemeler: pays, ', 'odemeler: pays.slice(0, 1), '),
    ('bak', 'yedekten ✓ işaretleri silindi', 'app.js', 'isaretler: marks, ', ''),
    ('bak', 'yedekte öğrenci telefonları eksik', 'app.js', 'ogrenciler: studs, ', 'ogrenciler: Object.fromEntries(Object.entries(studs).map(([k, v]) => [k, { ...v, phone: undefined }])), '),
    ('bak', 'kitaplıktan bir dosya eksik', 'app.js', 'kitaplik: notes.map(', 'kitaplik: notes.slice(1).map('),
    ('offline', '“internet yok” uyarısı gizlendi', 'app.js', 'if (off || !n) b.hidden = !off;', 'if (off || !n) b.hidden = true;'),
    ('offline', 'uyarı saydam kalıyor (görünmüyor)', 'app.css', '#offBar{position:fixed;', '#offBar{position:fixed;opacity:0;'),
    ('offline', '✓ internet yokken sıraya alınmıyor', 'app.js', 'queue.push(o); saveQ(); netState();', 'saveQ(); netState();'),
    ('offline', 'internet gelince bekleyenler gönderilmiyor', 'app.js', 'netState(); flushQ().then(() => { if (me', 'netState(); Promise.resolve().then(() => { if (0 && me'),
    ('offline', 'bekleyen sayısı yazılmıyor', 'app.js', "off ? (n ? 'İnternet yok · '", "off ? (0 ? 'İnternet yok · '"),
    ('fuzz', 'yazılar temizlenmeden sayfaya basılıyor', 'app.js', "const esc = s => String(s == null ? '' : s).replace(", "const esc = s => String(s == null ? '' : s); const escEski = s => String(s).replace("),
    ('fuzz', 'yalnız ders kutusundaki ad temizlenmiyor', 'app.js', '">${esc(v.name)}</span></span>` :', '">${v.name}</span></span>` :'),
    ('fuzz', 'yalnız Ödemeler’deki ad temizlenmiyor', 'app.js', '<div class="ph"><b>${esc(name)}</b>', '<div class="ph"><b>${name}</b>'),
    ('fuzz', '“javascript:” bağlantısı kabul ediliyor', 'app.js', "const okLink = u => /^https:\\/\\/[^\\s<>\"]+$/i.test(String(u || ''));", 'const okLink = u => !!u;'),
    ('fuzz', '“javascript:” kapak resmi kabul ediliyor', 'app.js', "/^data:image\\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(t) ? t : null;", 'true ? t : null;'),
    ('pdf', 'PDF’in kapağı çıkarılmıyor', 'app.js', 'if (ntFileSel === mine) { ntThumb = t; ntFileShow(); }', ''),
    ('pdf', 'dosya depoya gönderilmiyor', 'app.js', "const up = await sb.storage.from('notlar').upload(newPath, fs, { contentType: 'application/pdf', upsert: false });", 'const up = {};'),
    ('pdf', 'dosyanın adı kaydedilmiyor', 'app.js', 'file_name: fs.name.slice(0, 200)', "file_name: ''"),
    ('pdf', 'yüklenen dosya kitaplıkta görünmüyor', 'app.js', '? r.data : n) : [r.data, ...notes];', '? r.data : n) : notes;'),
    ('pdf', 'PDF olmayan dosya kabul ediliyor', 'app.js', "if (!/\\.pdf$/i.test(f.name) && f.type !== 'application/pdf')", 'if (0)'),
    ('feed', 'günler bugünden başlamıyor', 'app.js', 'const order = idx.slice().sort((a, b) => ((a - today + 7) % 7) - ((b - today + 7) % 7));', 'const order = idx.slice();'),
    ('feed', 'yarım kaydırınca iki günün arasında kalıyor', 'app.css', 'overflow-y:auto;scroll-snap-type:y mandatory;', 'overflow-y:auto;'),
    ('feed', 'üstteki çizgiler ilerlemiyor', 'app.js', "s.classList.toggle('on', i <= ix)", "s.classList.toggle('on', i <= 0)"),
    ('libfeed', 'sınıfı seçilmemiş dosya hiçbir yerde görünmüyor', 'app.js', "${gl.length ? uz('g', '📁', 'Genel') : ''}", ''),
    ('home', 'telefonun geri tuşu klasörü kapatmıyor', 'app.js', "{ if (klPop()) return;", '{'),
    ('yaz', '+ açık klasöre eklemiyor', 'app.js', "openNote(null, k === 'yaz' || k.includes('|') ? k : '')", 'openNote(null)'),
    ('duzen', 'basılı tutunca düzenleme açılmıyor', 'app.js', 'yut = true; evAc();', 'yut = true;'),
    ('duzen', 'halka iletkinin üstüne taşınabiliyor', 'app.js', "&& n.dataset.k !== 'bugun' && -d", '&& -d'),
    ('iletki', 'halkalar ekrana göre küçülmüyor', 'app.js', "if (id === 'hFeed') gunOlc();", ''),
    ('ad', 'ad değişince sorulmadan yeni öğrenci açılıyor', 'app.js', "if (eski && sid(eski) !== id", 'if (false'),
    ('ad', 'başka öğrenci denince de eski kayıtlar taşınıyor', 'app.js', "if (adBit) adBit('baska');", "$('adEvet').click();"),
    ('pesin', 'aylığa geçince peşin ödemeler kayboluyor', 'app.js', "yeni.ara = [...pesinAra(k), [b, [nowStamp(), ...l].sort().pop(), f.per]];", ';'),
    ('pesin', 'peşine geçince aylık borcu kayboluyor', 'app.js', '? kes || null : simdi;', '? kes || null : null;'),
    ('alet', 'cetvele dokununca gün açılmıyor', 'app.js', "buzz(); feedJump(f, p.offsetTop - f.offsetTop); feedMark('tFeed', i);", 'buzz();'),
    ('alet', 'cetvel sürüklenince sekme değişiyor', 'app.js', ', .evP, .cet, .oyPlay', ', .evP, .oyPlay'),
    ('alet', 'terazi bekleyeni saymıyor', 'app.js', "$('teT').textContent = hide ? H : money(top);", "$('teT').textContent = hide ? H : money(got);"),
    ('alet', 'raf son açılanı unutuyor', 'app.js', 'localStorage.setItem(SDK, n.id);', ';'),
    ('alet', 'kutu aletin üstüne biniyor', 'app.js', '- aletBoy(id) - 10)', '- 10)'),
    ('kapak', 'dosya değişince eski kapak kalıyor', 'app.js', 'c && c.f && c.f === n.file_path ? c : null', 'c && c.f ? c : null'),
    ('marka', 'yuvarlak resme basılı tutma çalışmıyor', 'app.js', "yut = true; buzz(); $('profB').click();", 'yut = true;'),
    ('marka', 'basılı tutunca sekme de değişiyor', 'app.js', "if (yut && e.detail) { yut = false; e.preventDefault(); e.stopPropagation(); }", ';'),
    ('marka', 'renk kaydedilmiyor', 'app.js', 'renk1: r1, renk2: r2, greet_name', 'greet_name'),
    ('marka', 'öğrenci rengi görmüyor', 'app.js', 'adHtml(T[0].brand1, T[0].brand2, T[0].renk1, T[0].renk2)', 'adHtml(T[0].brand1, T[0].brand2)'),
    ('marka', 'bilinmeyen renk olduğu gibi yazılıyor', 'app.js', 'RENK.some(x => x[0] === v) ? v : d', 'v || d'),
    ('iletki', 'sekmede öğretmenin fotoğrafı görünmüyor', 'app.js', "['meLogo', 'tbL'].forEach", "['meLogo'].forEach"),
    ('iletki', 'güneş yanlış saatte', 'app.js', 'sim = sa * 60 + n0.getMinutes()', 'sim = sa * 60 + n0.getMinutes() + 40'),
    ('iletki', 'derse dokunulunca bilgisi çıkmıyor', 'app.js', "gunSec = gunSec === k ? '' : k;", ''),
    ('iletki', 'Gizle açıkken iletkide ad görünüyor', 'app.js', "y2 = hide ? 'Ders' : String(sc.v.name)", 'y2 = String(sc.v.name)'),
    ('iletki', 'sık dersler üst üste biniyor', 'app.js', 'Math.min(14.5, ara / 2 - 1.2)', '14.5'),
    ('duzen', 'sıralama saklanmıyor', 'app.js', "{ EV.o = o; evYaz(); }", '{ EV.o = o; }'),
    ('kos', 'kutusu kaldırılınca çalışan sayaç görünmüyor', 'app.js', "KT.run && !sec.includes('kos') ? ['kos'] : []", '[]'),
    ('libfeed', '8. sınıf dosyaları Lise rafına gidiyor', 'app.js', "return { k: g <= 8 ? 'o' : 'l', s: String(g), f: t };", "return { k: g <= 7 ? 'o' : 'l', s: String(g), f: t };"),
    ('tabs', 'eski sekmenin sayfası açık kalıyor', 'app.js', '$(id).hidden = k !== p);', "$(id).hidden = k !== p && !(k === 'pay' && window.__pay++)); window.__pay = window.__pay || 0;"),
    ('tabs', 'yan düğmeler her dönüşte biraz kayıyor', 'app.js', "b.style.bottom = y !== null ? y + 'px' : '';", "b.style.bottom = y !== null ? y + (window.__k = (window.__k || 0) + 2) + 'px' : '';"),
    ('tabs', 'Programım’a dönünce bakılan gün unutuluyor', 'app.js', '  git(); requestAnimationFrame(git);\n}\nconst LOOPF', '  feedSize(id); requestAnimationFrame(() => { const f = $(id); if (f && f.children[1]) feedJump(f, f.children[1].offsetTop - f.offsetTop); });\n}\nconst LOOPF'),
    ('swipe', 'yana kaydırma sekme değiştirmiyor', 'app.js', 'if (Math.abs(dx) < 70 ||', 'if (1 ||'),
    ('swipe', 'yana kaydırma ters yöne gidiyor', 'app.js', 'const dir = dx < 0 ? 1 : -1;', 'const dir = dx < 0 ? -1 : 1;'),
    ('swipe', 'dikey kaydırırken de sekme değişiyor', 'app.js', 'if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return;', 'if (Math.abs(dx) < 70) return;'),
    ('swipe', 'sınıf düğmelerini kaydırınca sekme değişiyor', 'app.js', "'#tur, .oyPlay, .oyGr, .gchips,", "'#tur, .oyPlay, .gchips,"),
    ('oyun ozel', 'oyunlarda hep aynı sorular geliyor', 'oyun/oyun.js', "gor[a] = L.slice(-GMAX);", "gor[a] = [];"),
    ('oyun oyna g8', 'karekök işareti ile sayı birbirinden kopuyor', 'oyun/oyun.css', '.kks{font-size:1.12em}', '.kks{display:grid;height:300px}'),
    ('oyun kontrol', 'açıklamada satır işlem işaretiyle başlıyor', 'oyun/oyun.js', "${bag(msg, 26)}", "${msg}"),
    ('oyun kontrol', 'uzun işlem ekrandan taşıyor', 'oyun/oyun.js', "&[lg]t;/g, '<').length > n ? m", "&[lg]t;/g, '<').length > 90 ? m"),
    ('oyun kontrol', 'soru cümlesinde kelime iki kez yazılıyor', 'oyun/g8.js', ".replace(/^Yalnız /, '');", ";"),
    ('oyun karsi', 'balon sorusunun açıklaması yanlış', 'oyun/karsi.js', "9: v => rk(v) + ", "9: v => rk(v + 9) + "),
    ('oyun kontrol', 'Adil Oyun’da yanlış seçenek doğru sayılıyor', 'oyun/g7.js', "a: x === y ? 0 : 1, why: `${B(c[0])}", "a: x >= y ? 0 : 1, why: `${B(c[0])}"),
    ('oyun karsi', 'düelloda donan oyuncu cevap verebiliyor', 'oyun/karsi.js', "D.scr !== 'oyun' || D.kilit || D.don[y]) return;", "D.scr !== 'oyun' || D.kilit) return;"),
    ('oyun karsi', 'tam sayılar için “en uzun kenar” diye soruluyor', 'oyun/karsi.js', r"/\|[A-Z]{2}\|/.test(d.h) ? ['uzun'", r"/\|/.test(d.h) ? ['uzun'"),
    ('oyun karsi', 'kazanılan kupa kaydedilmiyor', 'oyun/karsi.js', "{ [a]: P.ben }); O.kaydet(); }", "{ [a]: P.ben }); }"),
    ('oyun karsi', 'halatta yanlış yerde duruyorlar: can azalınca Ali Hoca suya yaklaşmıyor', 'oyun/karsi.js', "snd.ok(); P.h.yer(P.ben / 3, P.can / CAN);", "snd.ok();"),
    ('oyun karsi', 'düelloda kaybeden değil kazanan suya düşüyor', 'oyun/karsi.js', "h.bit(1 - k);", "h.bit(k);"),
    ('oyun karsi', 'uzun kulak ve şapka sahneden taşıyor', 'oyun/halat.js', "1.83 + Math.max(...UST))", "2.2)"),
    ('oyun ozel', 'sünger doğru şıkkı siliyor', 'oyun/oyun.js', "y = hep('.yanlis'), d = hep('.dogru')", "d = hep('.yanlis'), y = hep('.dogru')"),
    ('oyun ozel', 'sünger yalnız şıklı oyunlarda çıkıyor', 'oyun/oyun.js', "|| m.querySelector('.oyS').firstElementChild);", "|| null);"),
    ('oyun ozel', 'Tekrar Dene deyince silinen yazı geri gelmiyor', 'oyun/oyun.js', "if (O.sungerGeri) O.sungerGeri();", ""),
    ('oyun ozel', 'iki ağaçta da olan asal ★ almıyor', 'oyun/motor.js', "q === p && !e[1].has(k)", "q === p && k === i"),
    ('oyun ozel', 'çarpan ağacının altında taş yok', 'oyun/motor.js', 'sub = null, tas = true;', 'sub = null, tas = false;'),
    ('oyun ozel', 'taşta kalan sayı yazmıyor', 'oyun/motor.js', '${num(z.c)}</text>', '${num(z.N)}</text>'),
    ('oyun kontrol', '8. sınıfta çarpan ağacı yok', 'oyun/g8.js', "agac: Math.max(4, f.length - 1), ", ""),
    ('oyun ozel', 'sünger bitince açıklama açılmıyor', 'oyun/sunger.js', "acik = true; bitir(false);", "acik = true;"),
    ('oyun ozel', 'süngere dokununca geçilmiyor', 'oyun/sunger.js', "return; bitir(true); };", "return; };"),
    ('oyun macera', 'her cihazda başka günün soruları çıkıyor', 'oyun/macera.js', "U.seed(oz(`${t}/${g}/krc`));", "U.seed(oz(`${t}/${g}/krc` + innerWidth));"),
    ('oyun macera', 'gün atlanınca seri kopmuyor', 'oyun/macera.js', "d.son === kaydir(Q.t, -1) ? (+d.seri || 0) + 1 : 1", "(+d.seri || 0) + 1"),
    ('oyun macera', 'yıldızı yetmeyen süs takılabiliyor', 'oyun/karakter.js', "if (x && x[1] > n) {", "if (0) {"),
    ('oyun macera', 'ekran dönünce haritanın yolu yerinde kalıyor', 'oyun/macera.js', "if (H && H.dataset.b !== H.clientWidth + 'x' + H.clientHeight) haritaC(el);", "if (H && !H.dataset.b) haritaC(el);"),
    ('gest', 'tekerlek iki sayfa atlıyor', 'app.js', 'Math.min(ps.length - 1, i + dir))', 'Math.min(ps.length - 1, i + 2 * dir))'),
    ('gest', 'tekerlek çalışmıyor', 'app.js', 'acc += dy; if (Math.abs(acc) < 40) return;', 'return;'),
    ('full', 'kalabalık günde yazılar kutuya göre küçülmüyor', 'app.js', 'for (l = 0; l < (innerWidth <= 380 ? 3 : 4) && over();)', 'for (l = 0; l < 0 && over();)'),
    ('full', 'kısaltılan yazıda konunun kendisi görünmüyor', 'app.css', '.lb .ks,.post.d3 .lb .uz{display:none}.post.d3 .lb .ks{display:inline}.post.d3 .lb>span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:var(--lk,1);', '.lb .ks{display:none}.post.d3 .lb>span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:1;'),
    ('teachwin', 'telefondaki öğrenci bağlantısı öğretmen hesabının önüne geçiyor', 'app.js', "if (tokenMode && u && cachedRole(u.id) !== 'student')", "if (0 && u && cachedRole(u.id) !== 'student')"),
    ('tbar', 'Kaydet düğmesi dosyayı saklamıyor', 'app.js', 'if (i >= 0) s.splice(i, 1); else s.push(id);', 'if (i >= 0) s.splice(i, 1);'),
    ('tbar', 'Düzenle düğmesi başka dosyayı açıyor', 'app.js', "toast((n.teacher || 'Başka bir öğretmen') + ' paylaştı; bu dosyayı düzenleyemezsiniz.'); return; } openNote(n); return; }", "return; } openNote(C.list()[C.list().length - 1]); return; }"),
    ('fgrid', 'kapaklar telefonda saklanmıyor', 'app.js', 'localStorage.setItem(THK, JSON.stringify(o)); return;', "localStorage.setItem(THK, '{}'); return;"),
    ('homepage', 'eski tarayıcıda Ana Sayfa başlıkları sola yapışıyor', 'app.css', 'button{align-items:normal}', 'button{align-items:flex-start}'),
    ('loop', 'son günden sonra ilk güne geçilmiyor', 'app.js', 'p = ((y % T) + T) % T,', 'p = Math.max(0, Math.min(T - H, y)),'),
    ('loop', 'ok tuşlarıyla gün değişmiyor', 'app.js', '  if (f._cevir(yon)) e.preventDefault();\n', ''),
    ('mobil dongu ogretmen', 'hızlı kaydırınca kaydırma yutuluyor', 'app.js', 'const hazir = () => { if (an) { cancelAnimationFrame(an); an = 0; return true; }', 'const hazir = () => { if (an) return false;'),
    ('mobil dongu ogretmen', 'ilk kutu döngüden sonra yerine dönmüyor', 'app.js', "K[0].style.transform = s ? `translateY(${T}px)` : '';", "if (s) K[0].style.transform = `translateY(${T}px)`;"),
    ('mobil dongu ogrenci', 'kutunun içi kaymadan sonraki kutuya geçiliyor', 'app.js', 'const icKayar = (el, son, yon) => { for', 'const icKayar = (el, son, yon) => { return false; for'),
    ('mobil iphone', 'küçük düğmelerde simge sağa kaçıyor', 'app.css', 'button{align-items:normal;padding:1px 6px}', 'button{align-items:normal}'),
    ('mobil iphone', 'sayaç rakamları halkadan taşıyor', 'app.css', '.kIn2 .kTime{font-size:calc(var(--d) * .25)', '.kIn2 .kTime{font-size:calc(var(--d) * .36)'),
    ('mobil iphone', 'kutular ekranı doldurmuyor', 'app.js', '- aletBoy(id) - 10)', '- aletBoy(id) - 210)'),
    ('mobil iphone', 'uzun başlık “…” ile kesiliyor', 'app.css', 'font-size:clamp(16px,calc((100vw - var(--yan,98px)) / var(--w,1)),clamp(24px,5.2vw,32px))', 'font-size:clamp(24px,5.2vw,32px)'),
    ('fgrid', 'kapaklar program verisinin içine yazılıyor', 'app.js', 'notes: notes.map(n => n.thumb ? Object.assign({}, n, { thumb: null }) : n), fees,', 'notes, fees,'),
]
def kos(kopya, test):
    r = subprocess.run([sys.executable, str(kopya / 'tests' / 'run_all.py'), test], capture_output=True, text=True); c = r.stdout + r.stderr
    h = [x.strip() for x in c.splitlines() if re.match(r'\s*(AssertionError|playwright\._impl\._errors\.\w+|\w*Error)\b', x)] or re.findall(r'errors: (\[.+\])', c)
    return r.returncode == 0, (h[-1] if h else c.strip()[-200:]).replace('AssertionError: ', '')
if __name__ == '__main__':
    B = [b for b in BOZ if (not sys.argv[1:] or b[0] in sys.argv[1:]) and (KOK / b[2]).exists()]; kotu = []   # rls: yapı dosyası yalnız geliştirme bilgisayarında
    with tempfile.TemporaryDirectory() as t:
        K = pathlib.Path(t) / 'site'; shutil.copytree(KOK, K, ignore=shutil.ignore_patterns('.git', 'out', '__pycache__'))
        for test in dict.fromkeys(b[0] for b in B):
            ok, h = kos(K, test); print(('geçti' if ok else 'KALDI ✗'), '|', test, '| bozulmamış kod' + ('' if ok else ' | ' + h[:160]), flush=True)
            if not ok: kotu.append((test, 'bozulmamış kopyada kaldı')); continue
            for _, ad, dosya, eski, yeni in [b for b in B if b[0] == test]:
                f = K / dosya; asil = f.read_text(encoding='utf-8')
                if asil.count(eski) < 1: print('UYGULANAMADI ✗ |', test, '|', ad, flush=True); kotu.append((test, ad, 'kodda bulunamadı')); continue
                f.write_text(asil.replace(eski, yeni), encoding='utf-8'); ok, h = kos(K, test); f.write_text(asil, encoding='utf-8')
                print(('kaldı ✓' if not ok else 'GEÇTİ ✗'), '|', test, '|', ad, '' if ok else '| ' + h[:170], flush=True)
                if ok: kotu.append((test, ad, 'test yakalamadı'))
    print('\n%d bozma, %s' % (len(B), 'hepsi yakalandı' if not kotu else 'yakalanmayan: %s' % kotu)); sys.exit(1 if kotu else 0)
