"""KRC Ders Programı — tüm otomatik testler.
Kullanım: python tests/run_all.py   (CHROME=/yol/chrome isteğe bağlı)
Her test sahte (fake) bir Supabase ile çalışır; gerçek verilere dokunmaz."""
import os, subprocess, sys, pathlib
T = pathlib.Path(__file__).resolve().parent
SITE = str(T.parent / 'index.html')
PDF = str(T / 'sample.pdf')
cases = [
    ['lib_test.py', SITE, m] for m in ['mark', 'feed', 'libfeed', 'yaz', 'tel', 'tabs', 'swipe', 'pay', 'paykeep', 'homepage', 'noscroll', 'loop', 'home', 'offline', 'bak', 'gest']
] + [['lib_test.py', SITE, 'full', {'FULL': '1'}], ['lib_test.py', SITE, 'talep'], ['lib_test.py', SITE, 'kesfet'], ['lib_test.py', SITE, 'kesfet', {'ROL': 'sahip'}], ['lib_test.py', SITE, 'kesfet', {'ROL': 'giris', 'VW': '320', 'VH': '568'}], ['lib_test.py', SITE, 'kesfet', {'ROL': 'tek'}], ['lib_test.py', SITE, 'kesfet', {'ROL': 'uye'}], ['lib_test.py', SITE, 'sikayet'], ['veri_test.py', '1', '60'], ['veri_test.py', '2', '60'], ['veri_test.py', '9', '60'], ['senaryo_test.py', 'gun', 'ay', 'konu', 'odak', 'isaret', 'cok', 'not', 'yetki'], ['senaryo_test.py', 'odeme', 'defter'], ['lib_test.py', SITE, 'sikayet', {'ROL': 'sahip', 'VW': '320', 'VH': '568'}], ['lib_test.py', SITE, 'kesfet', {'ROL': 'ogrenci'}], ['lib_test.py', SITE, 'talep', {'ROL': 'link'}], ['lib_test.py', SITE, 'talep', {'ROL': 'giris', 'VW': '320', 'VH': '568'}], ['lib_test.py', SITE, 'talep', {'ROL': 'ogrenci'}], ['lib_test.py', SITE, 'talep', {'ROL': 'veli', 'ANON': 'parent'}], ['lib_test.py', SITE, 'tel', {'FULL': '1'}], ['lib_test.py', SITE, 'tel', {'FULL': '1', 'VW': '320', 'VH': '568'}], ['lib_test.py', SITE, 'fuzz', {'FUZZ': '1'}], ['lib_test.py', SITE, 'teachwin', {'TOKS': '1'}], ['lib_test.py', SITE, 'sessdrop'], ['lib_test.py', SITE, 'barpos', {'VW': '1152', 'VH': '720'}], ['lib_test.py', SITE, 'hidden', {'VW': '1152', 'VH': '720'}], ['lib_test.py', SITE, 'morepos', {'VW': '1152', 'VH': '720'}], ['lib_test.py', SITE, 'homefit', {'VW': '1152', 'VH': '670'}], ['lib_test.py', SITE, 'homefit', {'VW': '720', 'VH': '1100'}], ['lib_test.py', SITE, 'noscroll', {'VW': '720', 'VH': '1100'}], ['lib_test.py', SITE, 'noscroll', {'VW': '1152', 'VH': '720'}], ['lib_test.py', SITE, 'anon', {'ANON': 'student'}], ['lib_test.py', SITE, 'anon', {'ANON': 'teacher'}], ['lib_test.py', SITE, 'start', {'NOUSER': '1'}], ['lib_test.py', SITE, 'sweep', {'CS': 'dark'}], ['lib_test.py', SITE, 'blink', {'VW': '1388', 'VH': '837'}], ['lib_test.py', SITE, 'blink', {'VW': '390', 'VH': '844'}], ['lib_test.py', SITE, 'wiggle', {'VW': '1728', 'VH': '1080', 'CS': 'dark'}], ['lib_test.py', SITE, 'wiggle', {'VW': '390', 'VH': '844'}], ['lib_test.py', SITE, 'stab', {'CS': 'dark'}], ['lib_test.py', SITE, 'loopwheel', {'VW': '1920', 'VH': '960'}], ['lib_test.py', SITE, 'pubnotes', {'PUBN': '1'}], ['lib_test.py', SITE, 'pubnotes', {'PUBN': '1', 'ANON': 'teacher'}], ['lib_test.py', SITE, 'pubnotes', {'PUBN': '1', 'ANON': 'parent'}], ['lib_test.py', SITE, 'authback', {'NOUSER': '1'}], ['lib_test.py', SITE, 'payreset', {}], ['lib_test.py', SITE, 'paypesin', {}], ['lib_test.py', SITE, 'invcode', {}], ['lib_test.py', SITE, 'theme', {}], ['lib_test.py', SITE, 'theme', {'CS': 'dark'}], ['lib_test.py', SITE, 'parentpay', {'ANON': 'parent'}], ['lib_test.py', SITE, 'kos', {}], ['lib_test.py', SITE, 'guestgone', {'ANON': 'student'}], ['lib_test.py', SITE, 'guestgone', {}], ['lib_test.py', SITE, 'kos', {'ANON': 'student', 'VW': '1388', 'VH': '837', 'CS': 'dark'}], ['lib_test.py', SITE, 'stab', {'CS': 'light', 'ANON': 'student', 'SIZES': '360x740,844x390,750x1100,1388x837,1920x960'}],
     ['lib_test.py', SITE, 'tbar', {'PDF': PDF}], ['lib_test.py', SITE, 'pdf', {'PDF': PDF}], ['lib_test.py', SITE, 'fgrid', {'PDF': PDF}],
     ['lib_test.py', SITE, 'oyun'], ['lib_test.py', SITE, 'oyun', {'VW': '844', 'VH': '390', 'CS': 'dark'}], ['lib_test.py', SITE, 'oyun', {'VW': '1388', 'VH': '837'}], ['lib_test.py', SITE, 'oyun', {'VW': '360', 'VH': '640', 'ANON': 'parent', 'CS': 'dark'}],
     ['lib_test.py', SITE, 'tur'], ['lib_test.py', SITE, 'tur', {'VW': '360', 'VH': '640', 'CS': 'dark'}], ['lib_test.py', SITE, 'tur', {'VW': '1388', 'VH': '837'}], ['lib_test.py', SITE, 'tur', {'VW': '844', 'VH': '390'}], ['lib_test.py', SITE, 'tur', {'EMPTY': '1'}], ['lib_test.py', SITE, 'tur', {'ANON': 'student'}],
     ['lib_test.py', SITE, 'isaret', {'VW': '360', 'VH': '640', 'CS': 'dark'}], ['lib_test.py', SITE, 'isaret', {'ANON': 'student'}], ['lib_test.py', SITE, 'isaret', {'VW': '1388', 'VH': '837'}], ['lib_test.py', SITE, 'isaret', {'VW': '844', 'VH': '390'}],
     ['oyun_test.py', 'kontrol'], ['oyun_test.py', 'ozel'], ['oyun_test.py', 'ozel', {'VW': '844', 'VH': '390', 'CS': 'dark'}], ['oyun_test.py', 'oyna', 'g5', 'g6'], ['oyun_test.py', 'oyna', 'g7'], ['oyun_test.py', 'oyna', 'g8', {'VW': '360', 'VH': '640', 'CS': 'dark'}],
     ['tok_test.py'], ['pub_test.py'], ['bos_test.py'], ['sw_test.py']]
def adi(c): c = [x for x in c if isinstance(x, str)]; return ' '.join(c[2:] if c[0] == 'lib_test.py' else [c[0][:-8]] + c[1:])
if sys.argv[1:]: cases = [c for c in cases if any(adi(c).startswith(a) for a in sys.argv[1:])]   # yalnız istenenler: run_all.py stab oyun
bad = []
for c in cases:
    env = dict(os.environ); name = adi(c)
    if c and isinstance(c[-1], dict): env.update(c[-1]); c = c[:-1]
    r = subprocess.run([sys.executable, str(T / c[0])] + c[1:], capture_output=True, text=True, env=env, timeout=300)
    out = r.stdout + r.stderr
    ok = r.returncode == 0 and ('errors: []' in out or 'errors []' in out or ('login ok True []' in out)) and 'Traceback' not in out and 'xss 1' not in out and 'xss 2' not in out
    if c[0] == 'pub_test.py': ok = r.returncode == 0 and 'Traceback' not in out and 'direct pub True []' in out
    print(('OK   ' if ok else 'FAIL ') + name)
    if not ok: bad.append(name); print(out[-2500:])
print('\n%d/%d geçti' % (len(cases) - len(bad), len(cases)))
sys.exit(1 if bad else 0)
