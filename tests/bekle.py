"""Testlerin bekleme araçları: sabit süre (wait_for_timeout) yerine ekranın durulması ya da bir koşulun gerçekleşmesi beklenir.
Sabit süre yalnız “şu kadar sürede bir şey olmamalı” denetiminde ve hareketin ortasını ölçerken kullanılır; orada nedeni yazılıdır."""
# sayfa açılmadan eklenir: kısa zamanlayıcıları sayar (0,9 sn'ye kadar; bildirimin kapanması gibi uzun olanlar sayılmaz)
# Playwright 1.49'un sahte saatinde iki kusur var: (1) saat işlerken ileri alınınca (fast_forward) yarım kalan adım saati geri sıçratabiliyor, o sırada kurulan
# zamanlayıcılar çalışmıyordu (yeni sürümlerde aynı biçimde düzeltildi); (2) dokunma olaylarının saatini, olayın işlendiği an sayıyor (OLAY: gerçek saati saklar)
# Koş'un sekmesi yok, Ana Sayfa kutusundan açılır: kutu yoksa düzenleme ekranından eklenir
KUTU = "(k => { const q = s => document.querySelector(s); if (document.getElementById('tabHome').hidden) q('#tabbar [data-page=home]').click(); if (q('[data-evbit]')) q('[data-evbit]').click(); if (!q('#hFeed [data-go=' + k + ']')) { q('[data-evac]').click(); q('[data-evekle=' + k + ']').click(); q('[data-evbit]').click(); } })"   # Ana Sayfa'yı açar, bu kutu yoksa ekler
KOSAC = "(() => { %s('kos'); document.querySelector('#hFeed [data-go=kos]').click(); })()" % KUTU
DUZAC = "(() => { const q = s => document.querySelector(s); if (document.getElementById('tabHome').hidden) q('#tabbar [data-page=home]').click(); q('[data-evac]').click(); })()"
OLAY = "window.__olay = Object.getOwnPropertyDescriptor(Event.prototype, 'timeStamp');"
SAAT = "(() => { const c = (window.__pwClock || {}).controller; if (window.__olay) Object.defineProperty(Event.prototype, 'timeStamp', window.__olay); if (!c || !c._advanceNow) return; const a = c._advanceNow.bind(c); c._advanceNow = t => { if (t >= c._now.ticks) a(t); }; })();"
ZAMAN = SAAT + "(() => { const st = window.setTimeout, ct = window.clearTimeout, Z = window.__zam = new Map(); window.setTimeout = function (f, ms, ...a) { const id = st.call(window, (...x) => { Z.delete(id); if (typeof f === 'function') f(...x); }, ms, ...a); if ((+ms || 0) <= 900) Z.set(id, 1); return id; }; window.clearTimeout = function (id) { Z.delete(id); return ct.call(window, id); }; })()"
DUR = """() => new Promise(ok => { let n = 0, t = 0, d = false, iz = ''; const mo = new MutationObserver(() => { d = true; }); mo.observe(document, {subtree: true, childList: true, attributes: true, characterData: true});
  const f = () => { const an = document.getAnimations().some(a => { const c = a.effect && a.effect.getComputedTiming(); return a.playState === 'running' && c && c.iterations !== Infinity && c.endTime < 5000; }), y = [scrollY, ...[...document.querySelectorAll('.feed, .sheet, .day')].map(e => e.scrollTop)].join();
    n = d || an || y !== iz || window.__zam.size || document.fonts.status !== 'loaded' ? 0 : n + 1; d = false; iz = y; if (n > 3 || ++t > 480) { mo.disconnect(); ok(n > 3); } else requestAnimationFrame(f); };
  requestAnimationFrame(f); })"""
def dur(pg):
    """Ekran durulana kadar bekler: süren animasyon, kaydırma, kısa zamanlayıcı, yazı tipi yüklemesi, değişen öğe kalmayınca döner"""
    assert pg.evaluate(DUR), 'ekran 8 saniyede durulmadı'
def olsun(pg, js, ne, arg=None, sure=8000):
    """Koşul gerçekleşene kadar bekler; gerçekleşmezse neyin olmadığını söyleyip kalır"""
    try: pg.wait_for_function(js, arg=arg, timeout=sure)
    except Exception as e: raise AssertionError('%s olmadı (%s)' % (ne, str(e).split('\n')[0][:120]))
