"""Servis çalışanı (sw.js) testi: dosya hatasız mı, gerçekten kuruluyor ve dosyaları önbelleğe alıyor mu?
Bu test, telefonlara güncellemenin ulaşıp ulaşmadığını kontrol eder."""
import os, sys, pathlib, subprocess, threading, http.server, functools, socketserver
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
chk = subprocess.run(['node', '--check', str(ROOT / 'sw.js')], capture_output=True, text=True)
print('syntax', chk.returncode == 0, chk.stderr.strip()[:200])
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
srv = socketserver.TCPServer(('127.0.0.1', 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    ctx = b.new_context()
    ctx.route('**/*supabase*', lambda r: r.abort())
    ctx.route('https://fonts.**', lambda r: r.abort())
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:%d/' % port)
    st = pg.evaluate("""async () => { const r = await Promise.race([navigator.serviceWorker.ready, new Promise(s => setTimeout(() => s(null), 8000))]);
      if (!r) return {ok:false}; const ks = await caches.keys(); const c = await caches.open(ks[0]); const urls = (await c.keys()).map(q => q.url.replace(location.origin, ''));
      return {ok: !!r.active, keys: ks, urls}; }""")
    print('sw', st)
    ok = chk.returncode == 0 and st.get('ok') and any('app.js?v=' in u for u in st.get('urls', [])) and any('app.css?v=' in u for u in st.get('urls', []))
    # oyun dosyalarının hepsi telefona inmiş olmalı (internetsiz de oynansın)
    oy = [f for f in ('oyun.css', 'oyun.js', 'motor.js', 'motor2.js', 'motor3.js', 'sekil.js', 'g5.js', 'g6.js', 'g7.js', 'g8.js') if not any('oyun/%s?v=' % f in u for u in st.get('urls', []))]
    print('eksik oyun dosyası', oy); ok = ok and not oy
    # yeni sürüm gelince: form ya da ders talebi açıkken sayfa yenilenmez (yazılanlar gitmez), kapanınca yenilenir
    pg.reload(); pg.wait_for_function('!!navigator.serviceWorker.controller'); pg.wait_for_timeout(600)
    pg.evaluate("window.__im = 1; document.getElementById('talV').hidden = false; navigator.serviceWorker.dispatchEvent(new Event('controllerchange')); document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(700)
    kaldi = pg.evaluate('window.__im === 1'); pg.evaluate("document.getElementById('talV').hidden = true; setTimeout(() => document.dispatchEvent(new Event('visibilitychange')), 0)"); pg.wait_for_timeout(1500); yeni = pg.evaluate('window.__im === undefined')
    print('formdayken yenilenmedi', kaldi, 'sonra yenilendi', yeni); ok = ok and kaldi and yeni
    # kayıt ekranında yazılmış bilgi varken de yenilenmez
    pg.wait_for_function('!!navigator.serviceWorker.controller'); pg.wait_for_timeout(600); yazili = pg.evaluate("(() => { sessionStorage.removeItem('krcUpd'); window.__im = 1; const v = document.getElementById('authV'); if (v.hidden) return 'kayıt ekranı yok'; const i = v.querySelector('input[type=email]'); i.value = 'ornek@example.com'; navigator.serviceWorker.dispatchEvent(new Event('controllerchange')); return 'var'; })()"); pg.wait_for_timeout(700)
    kaldi2 = pg.evaluate('window.__im === 1'); print('kayıt ekranı', yazili, 'yazılıyken yenilenmedi', kaldi2); ok = ok and yazili == 'var' and kaldi2
    # sayfa çevrimdışı da açılmalı
    ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(800)
    off = pg.evaluate("!!document.getElementById('authV') || !!document.getElementById('appV')")
    print('offline page', off)
    oyn = pg.evaluate("""async () => { try { const v = (document.querySelector('script[src*="app.js"]').getAttribute('src').match(/\\?v=\\d+/) || [''])[0]; for (const f of ['oyun', 'motor', 'motor2', 'motor3', 'sekil', 'g5', 'g6', 'g7', 'g8']) await new Promise((s, n) => { const x = document.createElement('script'); x.src = 'oyun/' + f + '.js' + v; x.onload = s; x.onerror = () => n(f); document.head.appendChild(x); }); return KRCOyun.games.length; } catch (e) { return String(e); } }""")
    print('internetsiz oyun sayısı', oyn); ok = ok and oyn == 100
    ok = ok and off
    b.close()
srv.shutdown()
print('errors:', [] if ok else ['sw failed'] + errs)
