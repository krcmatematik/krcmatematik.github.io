"""KRC Ders Programı — tüm otomatik testler.
Kullanım: python tests/run_all.py   (CHROME=/yol/chrome isteğe bağlı)
Her test sahte (fake) bir Supabase ile çalışır; gerçek verilere dokunmaz."""
import os, subprocess, sys, pathlib
T = pathlib.Path(__file__).resolve().parent
SITE = str(T.parent / 'index.html')
PDF = str(T / 'sample.pdf')
cases = [
    ['lib_test.py', SITE, m] for m in ['mark', 'feed', 'libfeed', 'yaz', 'tabs', 'swipe', 'pay', 'paykeep', 'homepage', 'noscroll', 'loop', 'home', 'offline', 'bak', 'gest']
] + [['lib_test.py', SITE, 'full', {'FULL': '1'}], ['lib_test.py', SITE, 'fuzz', {'FUZZ': '1'}], ['lib_test.py', SITE, 'teachwin', {'TOKS': '1'}], ['lib_test.py', SITE, 'sessdrop'], ['lib_test.py', SITE, 'barpos', {'VW': '1152', 'VH': '720'}], ['lib_test.py', SITE, 'hidden', {'VW': '1152', 'VH': '720'}], ['lib_test.py', SITE, 'morepos', {'VW': '1152', 'VH': '720'}], ['lib_test.py', SITE, 'homefit', {'VW': '1152', 'VH': '670'}], ['lib_test.py', SITE, 'homefit', {'VW': '720', 'VH': '1100'}], ['lib_test.py', SITE, 'noscroll', {'VW': '720', 'VH': '1100'}], ['lib_test.py', SITE, 'noscroll', {'VW': '1152', 'VH': '720'}], ['lib_test.py', SITE, 'anon', {'ANON': 'student'}], ['lib_test.py', SITE, 'anon', {'ANON': 'teacher'}], ['lib_test.py', SITE, 'start', {'NOUSER': '1'}], ['lib_test.py', SITE, 'sweep', {'CS': 'dark'}], ['lib_test.py', SITE, 'blink', {'VW': '1388', 'VH': '837'}], ['lib_test.py', SITE, 'blink', {'VW': '390', 'VH': '844'}], ['lib_test.py', SITE, 'wiggle', {'VW': '1728', 'VH': '1080', 'CS': 'dark'}], ['lib_test.py', SITE, 'wiggle', {'VW': '390', 'VH': '844'}], ['lib_test.py', SITE, 'stab', {'CS': 'dark'}], ['lib_test.py', SITE, 'loopwheel', {'VW': '1920', 'VH': '960'}], ['lib_test.py', SITE, 'pubnotes', {'PUBN': '1'}], ['lib_test.py', SITE, 'pubnotes', {'PUBN': '1', 'ANON': 'teacher'}], ['lib_test.py', SITE, 'pubnotes', {'PUBN': '1', 'ANON': 'parent'}], ['lib_test.py', SITE, 'authback', {'NOUSER': '1'}], ['lib_test.py', SITE, 'payreset', {}], ['lib_test.py', SITE, 'paypesin', {}], ['lib_test.py', SITE, 'invcode', {}], ['lib_test.py', SITE, 'theme', {}], ['lib_test.py', SITE, 'theme', {'CS': 'dark'}], ['lib_test.py', SITE, 'parentpay', {'ANON': 'parent'}], ['lib_test.py', SITE, 'kos', {}], ['lib_test.py', SITE, 'guestgone', {'ANON': 'student'}], ['lib_test.py', SITE, 'guestgone', {}], ['lib_test.py', SITE, 'kos', {'ANON': 'student', 'VW': '1388', 'VH': '837', 'CS': 'dark'}], ['lib_test.py', SITE, 'stab', {'CS': 'light', 'ANON': 'student', 'SIZES': '360x740,844x390,750x1100,1388x837,1920x960'}],
     ['lib_test.py', SITE, 'tbar', {'PDF': PDF}], ['lib_test.py', SITE, 'pdf', {'PDF': PDF}], ['lib_test.py', SITE, 'fgrid', {'PDF': PDF}],
     ['tok_test.py'], ['pub_test.py'], ['bos_test.py'], ['sw_test.py']]
bad = []
for c in cases:
    env = dict(os.environ)
    if c and isinstance(c[-1], dict): env.update(c[-1]); c = c[:-1]
    name = ' '.join(x for x in c[2:]) or c[0]
    r = subprocess.run([sys.executable, str(T / c[0])] + c[1:], capture_output=True, text=True, env=env, timeout=300)
    out = r.stdout + r.stderr
    ok = r.returncode == 0 and ('errors: []' in out or 'errors []' in out or ('login ok True []' in out)) and 'Traceback' not in out and 'xss 1' not in out and 'xss 2' not in out
    if c[0] == 'pub_test.py': ok = r.returncode == 0 and 'Traceback' not in out and 'direct pub True []' in out
    print(('OK   ' if ok else 'FAIL ') + name)
    if not ok: bad.append(name); print(out[-2500:])
print('\n%d/%d geçti' % (len(cases) - len(bad), len(cases)))
sys.exit(1 if bad else 0)
