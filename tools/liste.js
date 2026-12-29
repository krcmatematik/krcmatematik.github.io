/* oyun/liste.js'i üretir: haritanın çizilmesi için gereken bilgiler (ünite, simge, ad, konu). Oyunların kendisi (sorular, motorlar) sonra yüklenir.
   Bilgilerin aslı g5.js … lgs7.js'tedir, liste elle değiştirilmez; tools/bump.sh çalıştırır, tests/oyun_test.py “harita” karşılaştırır. */
const fs = require('fs'), path = require('path'), vm = require('vm'), KOK = path.join(__dirname, '..'), son = fs.readFileSync(path.join(KOK, 'app.js'), 'utf8').match(/const OYF2 = \[([^\]]*)\]/)[1].match(/[a-z0-9]+/g);
const bos = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : bos(), apply: () => bos(), construct: () => bos(), set: () => true });
const w = { document: bos(), localStorage: { getItem: () => null, setItem() {} }, navigator: {}, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), setTimeout, clearTimeout, requestAnimationFrame() {}, innerWidth: 400, innerHeight: 800, console };
w.window = w; w.globalThis = w; vm.createContext(w);
for (const f of ['oyun', ...son]) vm.runInContext(fs.readFileSync(path.join(KOK, 'oyun', f + '.js'), 'utf8'), w, { filename: f + '.js' });
const O = w.KRCOyun, J = x => JSON.stringify(x);
fs.writeFileSync(path.join(KOK, 'oyun', 'liste.js'), `/* KRC Oyunlarım — haritanın bilgileri. tools/liste.js üretir, elle değiştirilmez. [sınıf, ünite, id, simge, ad, konu, LGS Durağı mı] */
KRCOyun.liste(${J(O.T)}, [
${O.games.map(x => J([x.g, x.t, x.id, x.ic, x.ad, x.konu].concat(x.lgs ? [1] : []))).join(',\n')}
]);
`);
console.log('liste', O.games.length, 'oyun');
