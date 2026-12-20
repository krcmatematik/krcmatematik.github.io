/* KRC Ders Programı — formül gösterimi (KaTeX)
   Ödev, konu, not ve açıklamalarda $x^2$ veya $\frac{1}{2}$ gibi yazılan formüller düzgün görünür.
   Kütüphane yalnızca sayfada $ ... $ geçtiğinde indirilir; formül yoksa site hiç yavaşlamaz. */
(function () {
  var B = 'https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/';
  var state = 0, timer = null, obs = null; // state: 0 yok, 1 yükleniyor, 2 hazır, 3 yüklenemedi
  var RE = /\$[^$\n]+\$|\\\(.+?\\\)/;
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, PRE: 1, CODE: 1, OPTION: 1 };

  function skip(n) {
    for (var p = n.parentNode; p && p !== document.body; p = p.parentNode) {
      if (SKIP[p.nodeName] || (p.classList && (p.classList.contains('katex') || p.classList.contains('no-math')))) return true;
    }
    return false;
  }
  function hasMath() {
    if (!document.body) return false;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) {
      if (n.nodeValue.indexOf('$') < 0 && n.nodeValue.indexOf('\\(') < 0) continue;
      if (RE.test(n.nodeValue) && !skip(n)) return true;
    }
    return false;
  }
  function add(tag, attrs, done) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (done) { e.onload = function () { done(true); }; e.onerror = function () { done(false); }; }
    document.head.appendChild(e);
  }
  function load(cb) {
    state = 1;
    add('link', { rel: 'stylesheet', href: B + 'katex.min.css', crossorigin: 'anonymous' });
    add('script', { src: B + 'katex.min.js', crossorigin: 'anonymous' }, function (ok) {
      if (!ok) { state = 3; return; }
      add('script', { src: B + 'contrib/auto-render.min.js', crossorigin: 'anonymous' }, function (ok2) {
        state = ok2 && window.renderMathInElement ? 2 : 3;
        if (state === 2) cb();
      });
    });
  }
  function run() {
    timer = null;
    if (state === 3 || state === 1 || !hasMath()) return;
    if (state === 0) { load(run); return; }
    try {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false }
        ],
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'],
        ignoredClasses: ['katex', 'no-math'],
        throwOnError: false,
        trust: false,
        errorCallback: function () {}
      });
    } catch (e) { /* hatalı formül siteyi bozmasın */ }
    if (obs) obs.takeRecords(); // kendi yaptığımız değişiklikler yeniden tetiklemesin
  }
  function later() { if (!timer) timer = setTimeout(run, 150); }
  function start() {
    later();
    if (window.MutationObserver) (obs = new MutationObserver(later)).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
