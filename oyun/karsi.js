/* KRC Oyunlarım — karşılaşmalar: tek kişilik “Ali Hoca'yı Yen” ve aynı cihazda iki kişilik “Düello”.
   Sorular var olan oyunlardan gelir; sürükleme, sıralama gibi görevler burada seçmeli soruya çevrilir. */
(function () {
'use strict';
const O = window.KRCOyun, U = O.U, H = O.H, { int, pick, shuf, take, range, sum, num, fr, qh, opts, ek, poly, factors, isPrime, esc } = U, X = '<var>x</var>', snd = O.snd;
const duz = h => String(h).replace(/<[^>]*>/g, ''), svgli = h => /<svg/.test(h), soz = (h, c) => `<div class="oySoz ${c || ''}">${h}</div>`, buyuk = s => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);

/* ---------- görevi seçmeli soruya çevirme ---------- */
/* doğru + çeldiriciler → { opts, a }; aynı yazılanlar elenir */
const sec = (dogru, L) => { const g = [dogru]; L.forEach(x => { if (g.length < 4 && !g.includes(x)) g.push(x); }); if (g.length < 3) return null; const o = shuf(g); return { opts: o, a: o.indexOf(dogru) }; };
const say = (c, L, f) => { const o = opts(c, shuf(L), f); return { opts: o.opts, a: o.a }; };
const DON = [
  m => { const n = int(3, 17) * 10; return [`n${n}`, `Ölçüsü <b>${n}°</b> olan açının açıortayı çiziliyor. Oluşan açıların her biri kaç derecedir?`, n / 2, [n, 180 - n, n * 2, n / 2 + 10], '°', `Açıortay açıyı iki eş açıya böler: ${n} ÷ 2 = <b>${n / 2}</b>`]; },
  m => { const n = int(4, 17) * 5; return [`t${n}`, `Bir açıortay, açıyı her biri <b>${n}°</b> olan iki açıya ayırıyor. Açının tamamı kaç derecedir?`, 2 * n, [n, 180 - n, 90 + n, 2 * n + 10], '°', `2 · ${n} = <b>${2 * n}</b>`]; },
  m => { const n = int(2, 20); return [`a${n}`, `Bir nokta yansıma doğrusuna <b>${n} birim</b> uzakta. Nokta ile görüntüsü arasındaki uzaklık kaç birimdir?`, 2 * n, [n, n + 2, 2 * n + 1, 3 * n], ' birim', `Görüntü doğrunun öbür yanında aynı uzaklıktadır: ${n} + ${n} = <b>${2 * n}</b>`]; },
  m => { const n = int(2, 20); return [`y${n}`, `Bir nokta ile yansımadaki görüntüsü arasında <b>${2 * n} birim</b> var. Nokta, yansıma doğrusuna kaç birim uzaktadır?`, n, [2 * n, n + 1, 4 * n, n + 2], ' birim', `Doğru tam ortadadır: ${2 * n} ÷ 2 = <b>${n}</b>`]; },
  m => { const n = int(3, 24); return [`o${n}`, `C noktası, [AB]'nin <b>orta dikmesi</b> üzerinde. |CA| = <b>${n} cm</b> ise |CB| kaç cm'dir?`, n, [2 * n, n + 2, 3 * n, n + 1], ' cm', 'Orta dikme üzerindeki her nokta, doğru parçasının iki ucuna eşit uzaklıktadır.']; },
  m => { const n = int(2, 20); return [`k${n}`, `ABC üçgeninde [AD] <b>kenarortay</b>. |BC| = <b>${2 * n} cm</b> ise |BD| kaç cm'dir?`, n, [2 * n, 4 * n, n + 1, n + 3], ' cm', `Kenarortay karşı kenarı ortalar: ${2 * n} ÷ 2 = <b>${n}</b>`]; },
  m => { const n = int(2, 20); return [`d${n}`, `[AB]'nin orta dikmesi [AB]'yi D noktasında kesiyor. |AD| = <b>${n} cm</b> ise |AB| kaç cm'dir?`, 2 * n, [n, 3 * n, 2 * n + 2, n + 2], ' cm', `D orta noktadır: 2 · ${n} = <b>${2 * n}</b>`]; }];
const donSor = () => { const [k, q, c, L, br, w] = pick(DON)(); return Object.assign({ k, q, why: w }, say(c, L.filter(x => x > 0), x => num(x) + br)); };
const CV = {
  soru: t => t.start || !t.q || !t.opts || /\bpn\b/.test(t.cls || '') ? null : { q: t.q, fig: t.fig, opts: t.opts, a: t.a, why: t.why, cls: t.cls },
  sepet: t => ({ q: String(t.q || '').replace(/: hangi kutu\?/, ': hangisi?').replace(/, sonra kutusuna at\./, ': hangisi?').replace(/hangi kutuya girer/, 'hangisi').replace(/^([^?]+)$/, '$1 Bu hangisidir?'), fig: svgli(t.item) ? t.item : soz(t.item, t.cls === 'say' ? 'iri' : ''), opts: t.bins, a: t.a, why: t.why }),
  esle: t => { const j = int(0, t.pairs.length - 1), p = t.pairs[j], i = svgli(p[1]) ? 1 : 0; if (svgli(p[1 - i])) return null; const s = sec(p[1 - i], shuf(t.pairs.filter((x, n) => n !== j)).map(x => x[1 - i])); return s && Object.assign(s, { k: t.k + duz(p[0]) + j, q: /ifadelerin değerini bul/.test(t.q) ? t.q.replace('ifadelerin değerini bul.', 'bu ifadenin değeri kaçtır?') : 'Bunun eşi hangisi?', fig: svgli(p[i]) ? p[i] : soz(p[i], duz(p[i]).length < 14 ? 'iri' : ''), why: String(p[2] || '').replace(/<svg[\s\S]*?<\/svg>/g, '').trim() }); },
  sirala: t => { if (t.then || t.adim) return null; const L = t.cards.slice().sort((a, b) => a.v - b.v), b = U.rnd() < 0.5, d = b ? L[L.length - 1] : L[0], s = sec(d.h, shuf(t.cards.filter(c => c !== d)).map(c => c.h)), ad = /\|[A-Z]{2}\|/.test(d.h) ? ['uzun', 'kısa', 'kenar'] : /açısı/.test(d.h) ? ['büyük', 'küçük', 'açı'] : ['büyük', 'küçük', '']; return s && Object.assign(s, { k: t.k + b, q: `<b>En ${ad[b ? 0 : 1]}</b> ${ad[2] ? ad[2] + ' ' : 'olan '}hangisi?`, fig: t.fig, why: `${L.map(c => c.h).join(' &lt; ')}${L.every(c => c.d) ? `<p>${L.map(c => c.d).join(' &lt; ')}</p>` : ''}` }); },
  balon: t => { const d = t.make(true), Y = []; for (let i = 0; i < 40 && Y.length < 3; i++) { const y = t.make(false); if (y.h !== d.h && !Y.some(z => z.h === y.h)) Y.push(y); } const s = sec(d.h, Y.map(y => y.h)); return s && Object.assign(s, { k: t.k + Y.map(y => y.v).concat(d.v).sort().join(), q: t.q.replace(/ sayıları patlat!.*$/, ' sayı hangisi?').replace(/ sadeleşenleri patlat!.*$/, ' sadeleşen hangisi?'), why: `<b>${d.h}</b> kurala uyuyor.`, neden: s.opts.map(h => (Y.find(y => y.h === h) || {}).why || '') }); },
  tavsan: t => Object.assign(say(t.L, [t.a * t.b, t.a + t.b, t.L * 2, t.L + t.a, t.L - Math.min(t.a, t.b)].filter(x => x > 0)), { q: t.q, why: `${t.a} ve ${t.b}${ek(t.b, 'in')} en küçük ortak katı <b>${t.L}</b>.` }),
  serit: t => Object.assign(say(t.g, [t.g * 2, t.g / 2, t.g + 1, Math.min(t.a, t.b), t.g + 2].filter(x => Number.isInteger(x) && x > 0), x => x + ' cm'), { q: t.q, why: `En büyük ortak bölen <b>${t.g}</b>: ${t.a} ÷ ${t.g} = ${t.a / t.g}, ${t.b} ÷ ${t.g} = ${t.b / t.g}` }),
  denklem: t => { const z = t.ad[0]; return Object.assign(say(t.x, [-t.x, t.x + 1, t.x - 1, t.x + 2, t.x * 2]), { q: `Denklemi çöz. ${X} kaçtır?`, fig: soz(`<span class="nb">${z.lh} = ${z.rh}</span>`, 'iri'), why: `${X} = <b>${num(t.x)}</b>. Yerine yaz: ${String(t.sag).replace(' ✓', '')}` }); },
  asansor: t => { const p = t.q.split('<br>'), i = p.pop(); return Object.assign(say(t.son, [-t.son, t.son + 1, t.son - 1, t.yol[0], t.son + 2]), { q: p[0] || 'İşlemin sonucu kaçtır?', fig: soz(i.replace(' = ?', ''), 'iri'), why: t.why }); },
  hazine: t => { const [x, y] = t.h, nk = (a, b) => `(${num(a)}, ${num(b)})`; if (duz(t.q).includes(nk(x, y))) return null; const p = (t.d || {}).p || [y, x], s = sec(nk(x, y), shuf([nk(-x, y), nk(x, -y), nk(y, x), nk(-x, -y), nk(p[0], p[1])]).concat(nk(x + 1, y), nk(x, y - 1), nk(x - 1, y))); return Object.assign(s, { q: t.q + (/noktasını/.test(t.q) ? ' Görüntüsü hangisi?' : /noktada\.$/.test(duz(t.q).trim()) ? ' Bu nokta hangisi?' : ' Hangi noktada?'), why: t.why || t.ok }); },
  pizza: t => { const c = t.val.n * t.n / t.val.d; return Object.assign(say(c, [t.val.n, t.val.d, c + 1, c - 1, t.n - c, c + 2].filter(x => x > 0), x => x + ' dilim'), { q: `${t.kSay > 1 ? 'Her pizza' : 'Pizza'} <b>${t.n} eş dilim</b>. Kaç dilim gerekir?`, fig: soz(`<span class="em">🍕</span>${t.der}`), why: t.ip }); },
  aralik: t => { const { a, b } = t.h; if ((a && b) || !(a || b) || /eşitsizliğini göster|aralığını/.test(t.q)) return null; const v = (a || b).v, k = (a || b).k, s = a ? (k ? '≥' : '>') : k ? '≤' : '<', y = (s, v) => `<span class="nb">${X} ${H.sgH(s)} ${num(v)}</span>`, T = { '>': '<', '<': '>', '≥': '≤', '≤': '≥' }, D = { '>': '≥', '<': '≤', '≥': '>', '≤': '<' }; return Object.assign(sec(y(s, v), [y(T[s], v), y(D[s], v), y(s, v ? -v : 1), y(T[D[s]], v)]), { q: /çöz ve göster/.test(t.q) ? t.q.replace('eşitsizliğini çöz ve göster.', 'eşitsizliğinin çözümü hangisi?') : t.q + '<br>Hangi eşitsizlik bunu anlatır?', why: t.why }); },
  kasa: t => { const s = String(t.ans), L = []; for (let i = 0; i < s.length - 1; i++) if (s[i] !== s[i + 1] && !(i === 0 && s[1] === '0')) L.push(s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2)); const z = s.indexOf('0'); if (z > 0) L.unshift(s.slice(0, z) + s.slice(z + 1)); L.unshift(s.slice(0, -1) + '0' + s.slice(-1)); const r = sec(num(+s), shuf(L.slice(0, 2)).concat(shuf(L.slice(2))).map(x => num(+x))); return r && Object.assign(r, { q: /^Çözümlemesi/.test(t.q) ? 'Çözümlemesi verilen sayı hangisi?' : 'Bu sayı hangisi?', fig: soz(t.q.replace(/^Şifre: ?/, '').replace(/^Çözümlemesi verilen sayıyı yaz: ?(<br>)?/, '')), why: t.why }); },
  bahce: t => { const [w, h] = shuf(t.coz), y = int(0, 3), ad = w === h ? `Bir kenarı <b>${w} birim</b> olan karenin` : `Kenarları <b>${w}</b> ve <b>${h} birim</b> olan dikdörtgenin`, al = w * h, ce = 2 * (w + h); if (y === 0) return Object.assign(say(al, [ce, w + h, al + w, al - h, al + 2].filter(x => x > 0), x => x + ' birimkare'), { k: 'a' + [w, h].sort(), q: `${ad} alanı kaçtır?`, why: `${w} × ${h} = <b>${al}</b>` }); if (y === 1) return Object.assign(say(ce, [al, w + h, ce + 2, ce - 2, ce + 4].filter(x => x > 0), x => x + ' birim'), { k: 'c' + [w, h].sort(), q: `${ad} çevresi kaçtır?`, why: `2 × (${w} + ${h}) = <b>${ce}</b>` }); if (y === 2) return Object.assign(say(h, [al - w, w, h + 1, h - 1, h + 2].filter(x => x > 0), x => x + ' birim'), { k: 'x' + w + '-' + h, q: `Alanı <b>${al} birimkare</b>, bir kenarı <b>${w} birim</b> olan dikdörtgenin öteki kenarı kaçtır?`, why: `${al} ÷ ${w} = <b>${h}</b>` }); return Object.assign(say(h, [ce - w, w + h, h + 1, h + 2, ce - 2 * w].filter(x => x > 0), x => x + ' birim'), { k: 'y' + w + '-' + h, q: `Çevresi <b>${ce} birim</b>, bir kenarı <b>${w} birim</b> olan dikdörtgenin öteki kenarı kaçtır?`, why: `${ce} ÷ 2 = ${ce / 2} ve ${ce / 2} − ${w} = <b>${h}</b>` }); },
  oncelik: t => { let T = t.T, g = 0; const A = [H.ifade(T)]; while (T.length > 1 && g++ < 12) { const i = range(0, T.length - 1).find(i => (T[i].k === 'o' || T[i].k === 'p') && H.opValid(T, i)); if (i === undefined) return null; T = H.opApply(T, i); A.push(H.ifade(T)); } const v = T[0].v; let s = t.T[0].v; if (t.T.every(x => x.k === 'n' || x.k === 'o')) for (let i = 1; i < t.T.length; i += 2) s = H.isle(s, { o: t.T[i].o === '·' ? '×' : t.T[i].o, v: t.T[i + 1].v }); return Object.assign(say(v, [s, v + 1, v - 1, v + 2, v + 10, v * 2].filter(x => Number.isInteger(x) && x >= 0)), { k: t.k, q: 'İşlemin sonucu kaçtır?', fig: soz(`<b class="nb">${A[0]}</b>`, 'iri'), why: A.join(' = ') }); },
  kirici: t => t.sor ? { q: t.sor.q, opts: t.sor.opts, a: t.sor.a, why: t.sor.why } : { q: `<b>${num(t.n[0])}</b> asal sayı mıdır?`, opts: ['✅ Evet, Asal', '❌ Hayır, Değil'], a: t.asal ? 0 : 1, why: t.asal ? `${t.n[0]} yalnız 1'e ve kendisine bölünür.` : `${num(t.n[0])} = ${H.us(factors(t.n[0]))}` },
  birim: t => { const e = t.ee + (t.j - t.i) * t.us, f = e => H.onluk(t.m, e), br = ' ' + t.br[t.j]; return Object.assign(sec(f(e) + br, shuf([f(e + 1), f(e - 1), f(t.ee - (t.j - t.i) * t.us), f(e + t.us), f(e - t.us), f(e + 2)].filter(x => x.length <= 10)).map(x => x + br)), { q: t.q.replace(/ eder\?.*$/, ' eder?'), why: t.why }); },
  penalti: t => ({ q: t.q2, opts: t.opts, a: t.a, why: t.why }),
  kule: t => { const bul = t.tip === 'bul', c = bul ? t.ans : t.ort, L = bul ? t.h.slice(0, -1) : t.h, s = sum(L); return Object.assign(say(c, [c + 1, c - 1, c + 2, Math.max(...L), t.ort, c + 3].filter(x => x >= 0)), { q: bul ? `Üç kulenin yüksekliği`.replace('Üç', { 2: 'İki', 3: 'Üç', 4: 'Dört', 5: 'Beş' }[L.length] || L.length) + ` <b>${L.join(', ')}</b>. Bir kule daha eklenince ortalama <b>${t.ort}</b> oluyor. Eklenen kulenin yüksekliği kaçtır?` : `Kulelerin yükseklikleri <b>${L.join(', ')}</b>. Ortalama yükseklik kaçtır?`, why: bul ? `${t.ort} · ${t.h.length} = ${t.ort * t.h.length} ve ${t.ort * t.h.length} − ${s} = <b>${c}</b>` : `(${L.join(' + ')}) ÷ ${L.length} = <b>${c}</b>` }); },
  gizli: t => { const y = (k, s) => ['🎁'.repeat(k), s || !k ? s : ''].filter(x => x !== '').join(' + '); return Object.assign(say(t.x, [t.x + 1, t.x - 1, t.x + 2, t.b - t.a, t.x * 2].filter(x => x > 0)), { q: 'Bir 🎁 kaçtır?', fig: soz(`<span class="nb">${y(t.kx, t.a)} = ${y(t.mx, t.b)}</span>`, 'iri'), why: `${t.mx ? `İki yandan ${t.mx} 🎁 çıkar: ` : ''}${(t.kx - t.mx) * t.x + t.a} − ${t.a} = ${(t.kx - t.mx) * t.x}${t.kx - t.mx > 1 ? ` ve ${(t.kx - t.mx) * t.x} ÷ ${t.kx - t.mx} = <b>${t.x}</b>` : ''}` }); },
  dilim: t => { const q = t.q.replace('bir yay oluştur.', 'bir yayın ölçüsü kaç derecedir?').replace('olan yayı oluştur.', 'olan yayın ölçüsü kaç derecedir?').replace('olan dilimi oluştur.', 'olan dilimin merkez açısı kaç derecedir?'), h = t.hedef; return q === t.q || /Ölçüsü|Merkez açısı/.test(t.q) ? null : Object.assign(say(h, [360 - h, h / 2, h + 30, h - 20, h + 15].filter(x => x > 0 && x < 360 && Number.isInteger(x)), x => x + '°'), { q, why: t.why }); },
  kutu: t => { const [a, b, c] = t.coz, v = a * b * c, y = 2 * (a * b + a * c + b * c), f = int(0, 2), ad = `Ayrıtları <b>${a}, ${b}</b> ve <b>${c} birim</b> olan dikdörtgenler prizmasının`; if (f === 0) return Object.assign(say(v, [y, a * b + c, a + b + c, v + a, v - b].filter(x => x > 0), x => x + ' birimküp'), { k: 'v' + [a, b, c].sort(), q: `${ad} hacmi kaçtır?`, why: `${a} · ${b} · ${c} = <b>${v}</b>` }); if (f === 1) return Object.assign(say(y, [v, y / 2, y + 2, a * b + a * c + b * c + 4, y - 4].filter(x => x > 0), x => x + ' birimkare'), { k: 'y' + [a, b, c].sort(), q: `${ad} yüzey alanı kaçtır?`, why: `2 · (${a * b} + ${a * c} + ${b * c}) = <b>${y}</b>` }); return Object.assign(say(c, [c + 1, c - 1, a, b, c + 2, a * b - c].filter(x => x > 0), x => x + ' birim'), { k: 'h' + a * b + '-' + c, q: `Taban alanı <b>${a * b} birimkare</b>, hacmi <b>${v} birimküp</b> olan prizmanın yüksekliği kaçtır?`, why: `${v} ÷ ${a * b} = <b>${c}</b>` }); },
  boya: t => { const c = t.ans, [p, r] = t.r, [x, y] = t.i === 0 ? [p, r] : [r, p]; return Object.assign(say(c, [t.v + Math.abs(p - r), t.v * y - x, c + 1, c + 2, c - 1, t.v].filter(z => z > 0), z => z + ' ölçek'), { q: t.q, why: `${t.v} ÷ ${x} = ${qh(U.q(t.v, x))} kat. ${y} · ${qh(U.q(t.v, x))} = <b>${c}</b>` }); },
  ayna: donSor, orta: donSor
};
const cevir = (t, e, id) => { const f = CV[e]; if (!f) return null; const s = f(t); if (!s || !s.opts || s.a < 0) return null; s.k = id + '|' + (s.k || t.k || t.q); s.t = t; s.e = e; return s; };

/* sıradaki soru: konu k ('*': karışık), zorluk z; daha önce sorulmamış olan aranır */
const DR = {}, YOK = {};
const uygun2 = s => s.opts.length > 2 && !s.opts.some(o => svgli(o) || duz(o).length > 34) && !/oyFlow|oyOrn|oyIkt|oyKg|<table/.test(s.fig || '') && duz(s.q).length + duz(String(s.fig || '').replace(/<svg[\s\S]*<\/svg>/g, '')).length < 165;
function soruBul(g, k, z, ikili, cikan) {
  const L = O.games.filter(x => x.g === g && (k === '*' || x.t === k)), ad = (ikili ? 'dl' : 'pt') + '-' + g + '-' + k; let en = null, ey = 1e9;
  for (let c = 0; c < (en ? 140 : 400); c++) {
    const lv = c < 90 ? z : int(0, 2), A = L.filter(x => (YOK[x.id + lv + (ikili ? 'd' : '')] || 0) < 14); if (!A.length) { L.forEach(x => [0, 1, 2].forEach(l => { YOK[x.id + l + (ikili ? 'd' : '')] = 0; })); continue; }
    /* aynı oyunun soruları art arda gelmesin */ const B = c < 70 ? A.filter(x => x.id !== cikan.son) : [], G = pick(B.length ? B : A), nn = typeof G.n === 'function' ? G.n(lv) : Array.isArray(G.n) ? G.n[lv] : G.n || 8, dk = G.id + lv; let D = DR[dk]; if (!D || D.i >= nn) D = DR[dk] = { i: 0, S: {} }; const t = G.gen(lv, D.i, D.S); D.i++;
    const s = cevir(t, t.e || G.e, G.id), yk = dk + (ikili ? 'd' : ''); if (!s || (ikili && !uygun2(s) && !(c > 110 && s.opts.length === 2 && !svgli(s.fig || '')))) { YOK[yk] = (YOK[yk] || 0) + 1; continue; } YOK[yk] = 0;
    if (s.opts.length > 4 && ikili) { const d = s.opts[s.a], K = take(range(0, s.opts.length - 1).filter(i => i !== s.a), 3).concat(s.a); s.opts = s.opts.filter((x, i) => K.includes(i)); s.a = s.opts.indexOf(d); s.cls = ''; s.neden = null; }
    const p = cikan.has(s.k) ? 1e8 : O.gor.yer(ad, s.k); if (p < ey) { ey = p; en = s; en.G = G; } if (p < 0) break;
  }
  if (en) { cikan.add(en.k); en.kabul = () => { O.gor.ekle(ad, en.k); cikan.son = en.G.id; }; } return en;
}
/* şekilleri ekrana göre boyutlar: sığan ilk boyda true. Üstünde yazı olan şekil enk oranından ve okunur yazı boyundan küçük çizilmez (enk < 0.45: son çare, yalnız sığsın) */
function sekil(kok, enk, sigar, tam) {
  const V = [...kok.querySelectorAll('.krF svg')].map(e => { const v = e.viewBox.baseVal, F = e.closest('.krF'), n = Math.max(1, F.querySelectorAll('.oyIkt svg').length), T = [...e.querySelectorAll('text')].filter(t => t.textContent.trim()); return { e, w: v.width, h: v.height, m: (F.clientWidth - 12 * (n - 1)) / n / v.width, b: T.length ? Math.min(...T.map(t => parseFloat(getComputedStyle(t).fontSize) || 12)) : 0 }; });
  if (!V.length) return sigar(); const az = z => !z.b ? 0 : enk < 0.45 ? enk : Math.max(enk, 6.9 / z.b);
  if (enk >= 0.45 && V.some(z => z.m < az(z) && (tam || z.m * z.b < 6.9))) return false; const en = Math.max(...V.map(z => Math.min(az(z), z.m)));
  for (const s of [1.25, 1.05, 0.92, 0.8, 0.7, 0.62, 0.55, 0.5, 0.42, 0.36, 0.3].filter(x => x > en).concat(en)) { V.forEach(z => { const k = Math.min(s, z.m); z.e.style.width = z.w * k + 'px'; z.e.style.height = z.h * k + 'px'; }); if (sigar()) return true; }
  return false;
}
const tema = (g, k) => k === '*' ? { k, ad: 'Karışık Konular', c: '#E3913B' } : O.T[g].find(t => t.k === k);
const konfeti = n => `<div class="oyConf" aria-hidden="true">${range(1, n).map(() => `<i style="left:${int(2, 98)}%;animation-delay:${int(0, 12) / 10}s;background:${pick(['#E3913B', '#2A8C9C', '#4C9A62', '#D9644A', '#7C6BC4', '#F2C14E'])}"></i>`).join('')}</div>`;
const RESIM = 'oyun/ali.webp', ali = c => `<img src="${RESIM}" class="${c || ''}" width="560" height="514" alt="Ali Hoca" draggable="false">`;
const figur = f => !f ? '' : `<div class="krF${svgli(f) ? ' sv' : ''}">${/oySoz/.test(f) ? O.bag(f) : f}</div>`;

/* ================= Ali Hoca'yı Yen ================= */
const LAF = {
  bas: ['Isındım daha yeni! Gel bakalım.', 'Kahvemi içtim, hazırım!', 'Bugün kolay kolay yenilmem.', 'Defteri kalemi al, başlıyoruz!'],
  vur: ['Ah! İyi attın.', 'Brrr, buz gibiymiş!', 'Üşüdüm, üşüdüm!', 'Dur, gömleğim ıslandı!', 'Şans mı, bilgi mi? Göreceğiz.', 'Kim öğretti sana bunu? Ben!', 'Havlum nerede benim?', 'Bir tane daha bilemezsin!'],
  seri: ['Kovayı kim verdi buna?', 'Üst üste mi? Bu kadarı fazla!', 'Biri şunu durdursun!', 'Sırılsıklam oldum!', 'Brrr, dondum burada!'],
  az: ['Tamam tamam, teneffüs verelim mi?', 'Az kaldı… sakın bilme!', 'Galiba fazla iyi anlatmışım.'],
  yan: ['Eee, bunu derste anlatmıştım! 😄', 'Şlap! Çözüme bir bak.', 'Az kaldı ama olmadı.', 'Acele ettin, bir daha oku.', 'Kaşlarımı çattım, bak!'],
  yen: ['Helal olsun, yendin beni!', 'Pes! Kupayı hak ettin.', 'Benden bile iyisin!'], kay: ['Bu tur benim! Çözümlere bak, rövanşa gel.', 'Bu sefer olmadı. Rövanşı bekliyorum!'] };
const CAN = 10; let P = null; /* sürmekte olan karşılaşma */
const kupaV = (g, k) => (O.kayit().kupa || {})[g + '-' + k] || 0;
function patron(g, k) {
  const T = tema(g, k); if (!T) return; const R = O.ekran("Ali Hoca'yı Yen", T.c, { geri: () => P && P.scr === 'oyun' ? (giris(), true) : false, tus, tik, kapat: dur }); R.classList.add('ptn'); P = { g, k, T, scr: '', tm: [], tok: 0 }; giris();
}
const dur = () => { O.su.bitir(true); if (P) { P.tm.forEach(clearTimeout); P.tm = []; P.tok++; } };
const sonra = (f, ms) => { const z = P, t = P.tok; P.tm.push(setTimeout(() => { if (P === z && z.tok === t && O.kok()) f(); }, ms)); };
const ust = (ad, alt) => `<div class="oyTop"><button type="button" class="oyBt" data-o="x" aria-label="Çık">✕</button><div class="krAd"><b>${ad}</b><small>${alt}</small></div>${O.sndBtn()}</div>`;
function giris() {
  dur(); P.scr = 'giris'; O.kok().classList.remove('oyn', 'sik', 'gen', 'ak'); const v = kupaV(P.g, P.k); O.kok().innerHTML = `<div class="ptI" aria-hidden="true"></div>${ust("Ali Hoca'yı Yen", `${P.g}. Sınıf · ${P.T.ad}`)}
    <div class="ptG"><div class="ptBal">${v ? 'Yine mi sen? Rövanşı istiyorum!' : 'Kupamı kolay kolay vermem!'}</div>${ali('ptA')}<div class="ptK"><p>🎈 Her doğru cevap Ali Hoca'ya <b>bir su balonu</b>.</p><p>🔥 3 doğru üst üste gelirse <b>bir kova su</b>, çift vuruş.</p><p>❤️ 3 canın var, yanlışta ıslanan sen olursun.</p><button type="button" class="btn oyGo" data-kr="basla">Başla</button></div></div>`;
  odak('[data-kr=basla]');
}
const odak = s => { const b = O.kok().querySelector(s); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} };
function basla() { dur(); O.su.hazirla(); Object.assign(P, { scr: 'oyun', can: CAN, ben: 3, seri: 0, enS: 0, d: 0, y: 0, n: 0, cik: new Set(), kilit: false });
  O.kok().classList.add('oyn'); O.kok().innerHTML = `<div class="ptI" aria-hidden="true"></div>${ust("Ali Hoca'yı Yen", `${P.g}. Sınıf · ${P.T.ad}`)}<div class="ptC" role="img"></div>
    <div class="ptS"><div class="ptBal" role="status" aria-live="polite"></div>${ali('ptA')}</div><span class="ptV" aria-hidden="true"></span><div class="ptQ"><div class="ptB"><span class="oyLife" role="img"></span><span class="ptR"></span></div><div class="ptX"></div></div><div class="oyFb" role="status" aria-live="polite"></div>`;
  durum(); laf('bas'); yeniSoru(); }
const laf = t => { P.lf = P.lf || {}; const L = LAF[t], s = pick(L.filter(x => x !== P.lf[t])); P.lf[t] = s; O.kok().querySelector('.ptBal').textContent = s; };
function durum() { const R = O.kok(), c = R.querySelector('.ptC'); c.innerHTML = range(1, CAN).map(i => `<i class="${i <= P.can ? '' : 'bos'}"></i>`).join(''); c.setAttribute('aria-label', `Ali Hoca'nın canı ${P.can} / ${CAN}`); const l = R.querySelector('.oyLife'); l.innerHTML = range(1, 3).map(i => `<i class="${i <= P.ben ? '' : 'off'}">❤️</i>`).join(''); l.setAttribute('aria-label', P.ben + ' can'); const r = R.querySelector('.ptR'); r.textContent = P.seri >= 2 ? `🔥 ${P.seri} Doğru! Sırada Kova Var` : ''; r.classList.toggle('sc', P.seri >= 2); }
function yeniSoru() {
  const R = O.kok(), z = P.can > 6 ? 0 : P.can > 3 ? 1 : 2, Qe = R.querySelector('.ptX'), im = R.querySelector('.ptS .ptA'); fbKapat(); im.classList.remove('usu'); O.su.yuz(im, ''); P.kilit = false; let s = null;
  const el = P.cik; let t = false; for (let i = 0; i < 24 && !t; i++) { s = soruBul(P.g, P.k, z, false, el); if (!s) return O.close(); Qe.innerHTML = soruH(s); t = olc(R, i < 14 ? 0.8 : 0.62); } if (!t) olc(R, 0.3); s.kabul();
  P.s = s; P.n++; Qe.querySelectorAll('.oyOp').forEach((b, i) => { b.onclick = () => cevap(i); });
}
/* uzun şıklar üçlü sıraya konmaz, yazısı biraz küçülür */
const soruH = s => { const en = Math.max(0, ...s.opts.map(o => svgli(o) ? 0 : duz(o).length)); return `<div class="oyQ">${O.bag(s.q)}</div>${figur(s.fig)}<div class="oyOpts ${s.cls && /res|cetvel|uc|dar/.test(s.cls) ? s.cls : s.opts.length === 3 && en < 13 ? 'uc dar' : ''}${s.opts.length === 2 ? ' ik' : ''}${en > 13 && !/cetvel/.test(s.cls) ? ' uzun' : ''}">${s.opts.map((o, i) => `<button type="button" class="oyOp" data-i="${i}"><span>${o}</span></button>`).join('')}</div>`; };
/* sahne kalan yere sığsın: dar kalırsa balon yana geçer, hiç sığmazsa yazılar küçülür */
function olc(R, enk) { const S = R.querySelector('.ptS'), Q = R.querySelector('.ptQ'), us = R.querySelector('.oyTop').offsetHeight, sg = () => R.scrollHeight <= R.clientHeight + 1 && Q.offsetHeight + us + 8 <= R.clientHeight; const yatay = innerWidth > innerHeight && innerHeight <= 540 && Q.querySelector('.krF') && !Q.querySelector('.cetvel'); let t = false; for (const [c, y, g] of yatay ? [[0, 0], [0, 1], [1, 0], [1, 1], [0, 1, 1], [1, 1, 1]] : [[0, 0], [1, 0]]) { R.classList.toggle('sik', !!c); R.classList.toggle('gen', !!g); Q.classList.toggle('yan', !!y); S.classList.remove('dar'); if ((t = sekil(Q, enk, sg, y))) break; } if (S.clientHeight < 188) S.classList.add('dar'); return t; }
function cevap(i) {
  if (!P || P.kilit || P.scr !== 'oyun') return; P.kilit = true; const R = O.kok(), s = P.s, ok = i === s.a, im = R.querySelector('.ptA'), v = R.querySelector('.ptV');
  R.querySelectorAll('.ptQ .oyOp').forEach((b, k) => b.classList.add(k === s.a ? 'dogru' : k === i ? 'yanlis' : 'sonuk'));
  if (ok) { P.d++; P.seri++; P.enS = Math.max(P.enS, P.seri); const g = P.seri >= 3 ? 2 : 1; P.can = Math.max(0, P.can - g); snd.ok();
    /* öğrencinin balonu (çift vuruşta kova) Ali Hoca'ya çarpınca can düşer */
    const vur = () => { v.textContent = '−' + g; const B = R.getBoundingClientRect(), r = im.getBoundingClientRect(); v.style.left = r.left - B.left + r.width * 0.74 + 'px'; v.style.top = Math.max(60, r.top - B.top + r.height * 0.22) + 'px'; oyn(v, 'git'); oyn(im, g > 1 ? 'vur2' : 'vur'); im.classList.add('usu'); O.su.yuz(im, 'usur'); durum(); laf(P.can && P.can <= 3 ? 'az' : g > 1 ? 'seri' : 'vur'); }, ms = O.su[g > 1 ? 'kova' : 'aliye'](R, R.querySelectorAll('.ptQ .oyOp')[i], im, vur);
    sonra(P.can ? yeniSoru : () => bitir(true), ms); }
  else { P.y++; P.seri = 0; P.ben--; snd.no(); O.su.yuz(im, 'catik'); if (!O.su.canli()) oyn(im, 'gul'); durum(); laf('yan'); const w = (s.neden && s.neden[i]) || s.why || ''; fbAc(`<b>Doğru Cevap: ${svgli(s.opts[s.a]) ? 'yeşil çerçeveli' : s.opts[s.a]}</b><div>${O.bag(w)}</div>`, P.ben ? 'Anladım, Devam' : 'Sonucu Gör', () => P.ben ? yeniSoru() : bitir(false)); O.su.ekran(R, R.querySelector('.oyFb'), im); }
}
const oyn = (e, c) => { e.classList.remove('vur', 'vur2', 'gul', 'git', 'usu'); void e.offsetWidth; e.classList.add(c); };
function fbAc(h, ad, f) { const e = O.kok().querySelector('.oyFb'); e.innerHTML = `<div class="oyFbI"><div class="oyFbT">${h}</div><button type="button" class="btn">${ad}</button></div>`; e.className = 'oyFb sc bad'; /* dikey ekranda yer varsa çözüm kartın altına girer, soru görünür kalır; yoksa üstüne biner */ const R = O.kok(), S = R.querySelector('.ptS'); if (S && innerHeight > innerWidth) { const d = () => { S.classList.toggle('dar', S.clientHeight < 188); }; R.classList.add('ak'); d(); if (R.scrollHeight > R.clientHeight + 1) { R.classList.remove('ak'); d(); } } const b = e.querySelector('.btn'); let t = 0; b.onclick = () => { if (!t++) f(); }; try { b.focus({ preventScroll: true }); } catch (x) {} }
function fbKapat() { O.su.bitir(); const e = O.kok().querySelector('.oyFb'); O.kok().classList.remove('ak'); if (e) { e.className = 'oyFb'; e.innerHTML = ''; } }
function bitir(w) {
  dur(); P.scr = 'son'; O.kok().classList.remove('oyn', 'sik', 'gen', 'ak'); const once = O.krk.topla(), K = O.kayit(), a = P.g + '-' + P.k, yeni = w && P.ben > ((K.kupa || {})[a] || 0); if (yeni) { K.kupa = Object.assign({}, K.kupa, { [a]: P.ben }); O.kaydet(); } const sus = O.krk.susK(once); if (w) snd.win(); else snd.end();
  O.kok().innerHTML = `<div class="ptI" aria-hidden="true"></div>${ust("Ali Hoca'yı Yen", `${P.g}. Sınıf · ${P.T.ad}`)}<div class="ptG son${sus ? ' ys' : ''}"><div class="ptBal">${pick(LAF[w ? 'yen' : 'kay'])}</div>${ali('ptA' + (w ? ' uz' : ''))}
    <div class="ptK">${w ? '<div class="ptKp" aria-hidden="true">🏆</div>' : ''}<h2>${w ? `Kupa Senin!` : `Ali Hoca'nın ${P.can} Canı Kaldı`}</h2><p>${P.d} doğru, ${P.y} yanlış · En uzun seri ${P.enS}</p>${sus}<button type="button" class="btn oyGo" data-kr="basla">Rövanş</button><div class="ptK2"><button type="button" class="btn sec oyGo" data-kr="kupa">Kupalarım</button><button type="button" class="btn sec oyGo" data-kr="don">Oyunlara Dön</button></div></div></div>${w ? konfeti(34) : ''}`;
  O.kok().scrollTop = 0; odak('[data-kr=basla]');
}
function kupalar() { const d = document.createElement('div'); d.className = 'kpL'; d.innerHTML = O.T[P.g].map(t => { const v = kupaV(P.g, t.k); return `<div class="${v ? 'var' : ''}"><span aria-hidden="true">🏆</span><b>${t.ad}</b><small>${v ? '❤️'.repeat(v) + (v === 3 ? ' Canını hiç kaybetmedin' : ' canla kazandın') : 'Henüz kazanılmadı'}</small></div>`; }).join(''); O.pencere(`${P.g}. Sınıf Kupalarım`, d); }
function tik(e) { const b = e.target.closest('[data-kr]'); if (!b || !P) return; const a = b.dataset.kr; if (a === 'basla') { snd.tap(); basla(); } else if (a === 'don') O.cik(); else if (a === 'kupa') kupalar(); }
function tus(e) { if (!P || P.scr !== 'oyun') return; const i = +e.key - 1; if (!P.kilit && i >= 0 && i < P.s.opts.length) cevap(i); }

/* ================= Düello ================= */
const SIM = ['🦊', '🐼', '🦁', '🐸', '🦉', '🐯', '🐧', 'ali', 'ben'], /* ben: Karakterim'de süslenen */ TUR = 10, DON_MS = 2000; let D = null;
const sim = s => s === 'ali' ? `<img src="${RESIM}" alt="Ali Hoca">` : s === 'ben' ? O.krk.ciz(O.krk.bende()) : s;
function duello(g, k) {
  const T = tema(g, k); if (!T) return; const K = O.kayit().du || {}; dDur();
  const R = O.ekran('Düello', T.c, { geri: () => D && (D.scr === 'oyun' || D.scr === 'say') ? (dGiris(), true) : false, tus: dTus, tik: dTik, kapat: dDur }); R.classList.add('ptn'); D = { g, k, T, scr: '', tm: [], tok: 0, kisi: [0, 1].map(i => ({ ad: (K.ad || [])[i] || '', s: SIM.includes((K.s || [])[i]) ? K.s[i] : !i && O.kayit().sus ? 'ben' : SIM[i] })) }; dGiris();
}
const dDur = () => { O.su.bitir(true); if (D) { D.tm.forEach(clearTimeout); D.tm = []; D.tok++; } };
const dSonra = (f, ms) => { const z = D, t = D.tok; D.tm.push(setTimeout(() => { if (D === z && z.tok === t && O.kok()) f(); }, ms)); };
const adi = i => D.kisi[i].ad.trim() || (D.kisi[i].s === 'ali' ? 'Ali Hoca' : `${i + 1}. Oyuncu`);
function dGiris() {
  dDur(); D.scr = 'giris'; O.kok().classList.remove('dlO'); O.kok().innerHTML = `<div class="ptI" aria-hidden="true"></div>${ust('Düello', `${D.g}. Sınıf · ${D.T.ad}`)}
    <div class="ptG dlG"><div class="dlK">${[0, 1].map(i => `<div class="dlP p${i}"><button type="button" class="dlS" data-dl="sim" data-i="${i}" aria-label="${i + 1}. oyuncunun simgesini değiştir">${sim(D.kisi[i].s)}</button><input type="text" maxlength="12" value="${esc(D.kisi[i].ad)}" placeholder="${i + 1}. Oyuncu" aria-label="${i + 1}. oyuncunun adı" autocomplete="off" data-ad="${i}"></div>`).join('<b class="dlV">VS</b>')}</div>
    <div class="ptK"><p>👆 Resme dokununca simge değişir.</p><p>⚡ Doğruyu <b>ilk bulan</b> puanı alır.</p><p>💦 Yanlış yapan ıslanır, <b>2 saniye bekler</b>.</p><button type="button" class="btn oyGo" data-dl="basla">Başla</button></div></div>`;
  O.kok().querySelectorAll('input').forEach(e => { e.oninput = () => { D.kisi[+e.dataset.ad].ad = e.value; }; });
}
function dBasla() {
  O.su.hazirla();
  const K = O.kayit(); K.du = { ad: D.kisi.map(x => x.ad.trim()), s: D.kisi.map(x => x.s) }; O.kaydet(); if (document.activeElement) document.activeElement.blur(); dDur(); Object.assign(D, { scr: 'say', p: [0, 0], i: 0, cik: new Set(), don: [0, 0], kilit: true, altin: false });
  O.kok().classList.add('dlO'); O.kok().innerHTML = `<div class="dl">${[0, 1].map(i => `<div class="dlY p${i}" data-y="${i}"><div class="dlB"><span class="dlS">${sim(D.kisi[i].s)}</span><b>${esc(adi(i))}</b><em>0</em></div><div class="dlQ"></div></div>`).join('')}<div class="dlC" aria-hidden="true"></div><button type="button" class="dlT" data-dl="menu" aria-label="Duraklat"><span></span></button><div class="dlSay" aria-live="assertive"></div></div>`;
  O.kok().querySelectorAll('.dlY').forEach(y => { y.addEventListener('pointerdown', e => { const b = e.target.closest('.oyOp'); if (b) { e.preventDefault(); dCevap(+y.dataset.y, +b.dataset.i); } else if (D.gec) D.gec(); }); y.addEventListener('click', e => { const b = e.target.closest('.oyOp'); if (b && !e.detail) dCevap(+y.dataset.y, +b.dataset.i); }); });
  const s = O.kok().querySelector('.dlSay'), sy = n => { if (!n) { s.remove(); D.scr = 'oyun'; dSoru(); return; } s.innerHTML = `<b>${n}</b>`; snd.tap(); dSonra(() => sy(n - 1), 650); }; dTop(); sy(3);
}
const dTop = () => { const t = O.kok().querySelector('.dlT span'); t.innerHTML = D.altin ? '⭐<small>Altın Soru</small>' : `${Math.min(TUR, D.i + 1)}<small>/ ${TUR}</small>`; };
function dSoru() {
  D.don = [0, 0]; D.gec = null; dTop(); const Y = [...O.kok().querySelectorAll('.dlY')], z = D.altin ? 2 : D.i < 3 ? 0 : D.i < 7 ? 1 : 2; let s = null;
  /* sığan soru aranır; çok küçük ekranda konuda sığan yoksa sınıfın öteki konularından, o da yoksa yalnız sığdırılarak */
  const koy = enk => { let t = true; Y.forEach(y => { y.querySelector('.dlQ').innerHTML = soruH(s); const o = y.querySelector('.oyOpts'), w = document.createElement('div'); if (s.opts.length === 4 && s.fig && s.opts.every(h => duz(h).length < 8)) o.classList.add('dlK4'); w.className = 'dlW'; o.before(w); w.append(o); w.insertAdjacentHTML('beforeend', '<div class="dlN" role="status"></div>'); let u = false; for (const m of [false, true]) { y.classList.toggle('sik', m); if ((u = sekil(y, enk, () => y.scrollHeight <= y.clientHeight + 1 && y.firstElementChild.offsetTop >= 0))) break; } t = t && u; }); return t; };
  let t = false; for (let c = 0; c < 46 && !t; c++) { s = soruBul(D.g, c < 30 ? D.k : '*', z, true, D.cik); if (!s) return O.cik(); t = koy(c < 16 ? 0.8 : c < 24 ? 0.6 : 0.5); } if (!t) koy(0.3);
  s.kabul(); D.s = s; D.kilit = false;
}
function dCevap(y, i) {
  if (!D || D.scr !== 'oyun' || D.kilit || D.don[y]) return; const Y = O.kok().querySelectorAll('.dlY'), b = Y[y].querySelector(`.oyOp[data-i="${i}"]`), n = Y[y].querySelector('.dlN'); if (!b || b.disabled) return;
  if (i !== D.s.a) { b.disabled = true; b.classList.add('yanlis'); D.don[y] = 1; snd.no(); n.className = 'dlN islak'; n.innerHTML = '<div><span>💦</span><b>Islandın! 2 Saniye Bekle</b></div>'; O.su.yari(Y[y], y, Y[1 - y]); const s = D.s; dSonra(() => { if (D.s === s && !D.kilit) { D.don[y] = 0; n.className = 'dlN'; n.innerHTML = ''; } }, DON_MS); return; }
  D.kilit = true; D.p[y]++; snd.ok(); dGoster(`${esc(adi(y))} Bildi!`, y); Y[y].querySelector('em').textContent = D.p[y]; oyn(Y[y].querySelector('em'), 'vur');
}
/* iki tarafta da doğru şık ve kısa çözüm görünür; dokununca ya da birazdan sıradaki soru gelir */
function dGoster(bas, y) {
  O.su.bitir();
  O.kok().querySelectorAll('.dlY').forEach((e, k) => { e.querySelectorAll('.oyOp').forEach((b, j) => { b.classList.remove('yanlis'); b.classList.add(j === D.s.a ? 'dogru' : 'sonuk'); }); const n = e.querySelector('.dlN'); n.className = 'dlN sonuc' + (k === y ? ' iyi' : ''); n.innerHTML = `<div><b>${k === y ? '✓ ' : ''}${bas}</b><p>Cevap: <b>${D.s.opts[D.s.a]}</b></p><div class="nd">${D.s.why || ''}</div></div>`; });
  const s = D.s; let t = 0; const git = () => { if (t++ || D.s !== s || D.scr !== 'oyun') return; D.gec = null; D.i++; if (D.altin || (D.i >= TUR && D.p[0] !== D.p[1])) return dBitir(); if (D.i >= TUR) D.altin = true; dSoru(); }; dSonra(() => { D.gec = git; }, 700); dSonra(git, 4200);
}
function dMenu() { if (D.scr !== 'oyun') return; const d = document.createElement('div'); d.className = 'dlM'; d.innerHTML = '<button type="button" class="btn oyGo" data-m="dv">Devam Et</button><button type="button" class="btn sec oyGo" data-m="gc">Soruyu Geç</button><button type="button" class="btn sec oyGo" data-m="bt">Oyunu Bitir</button>'; const w = O.pencere('Duraklatıldı', d); d.onclick = e => { const m = e.target.dataset.m; if (!m) return; w.kapat(); if (m === 'gc' && !D.kilit) { D.kilit = true; dGoster('Soru Geçildi', -1); } else if (m === 'bt') dBitir(); }; }
function dBitir() {
  dDur(); D.scr = 'son'; const [a, b] = D.p, k = a === b ? -1 : a > b ? 0 : 1; if (k >= 0) snd.win(); else snd.end(); O.kok().classList.remove('dlO');
  O.kok().innerHTML = `<div class="ptI" aria-hidden="true"></div>${ust('Düello', `${D.g}. Sınıf · ${D.T.ad}`)}<div class="ptG son dlG"><div class="ptKp" aria-hidden="true">${k < 0 ? '🤝' : '🏆'}</div><h2>${k < 0 ? 'Berabere!' : `${esc(adi(k))} Kazandı!`}</h2>
    <div class="dlK">${[0, 1].map(i => `<div class="dlP p${i}${i === k ? ' kz' : ''}"><span class="dlS">${sim(D.kisi[i].s)}</span><b>${esc(adi(i))}</b><em>${D.p[i]}</em></div>`).join('')}</div><div class="ptK"><button type="button" class="btn oyGo" data-dl="basla">Rövanş</button><button type="button" class="btn sec oyGo" data-dl="don">Konuyu Değiştir</button></div></div>${k < 0 ? '' : konfeti(34)}`; O.kok().scrollTop = 0; odak('[data-dl=basla]');
}
function dTik(e) { const b = e.target.closest('[data-dl]'); if (!b || !D) return; const a = b.dataset.dl; if (a === 'sim') { const i = +b.dataset.i, o = D.kisi[1 - i].s; let n = SIM.indexOf(D.kisi[i].s); do n = (n + 1) % SIM.length; while (SIM[n] === o); D.kisi[i].s = SIM[n]; b.innerHTML = sim(SIM[n]); snd.tap(); } else if (a === 'basla') { snd.tap(); dBasla(); } else if (a === 'don') O.cik(); else if (a === 'menu') dMenu(); }
function dTus(e) { if (!D || D.scr !== 'oyun') return; const i = '1234'.indexOf(e.key), j = '7890'.indexOf(e.key); if (i >= 0) dCevap(0, i); else if (j >= 0) dCevap(1, j); }

/* ---------- Oyunlarım sayfasındaki parçalar ---------- */
O.patronK = (g, t) => { const v = kupaV(g, t.k); return `<button type="button" class="oyPat${v ? ' var' : ''}" data-oyp="${t.k}"><img src="${RESIM}" width="560" height="514" alt="" loading="lazy"><span><b>Ali Hoca'yı Yen</b><small>${v ? 'Kupa senin! Rövanş ister misin?' : 'Bu ünitenin kupası seni bekliyor'}</small></span><em aria-hidden="true">${v ? '🏆' : '⚔️'}</em></button>`; };
O.ikiliK = g => { const L = t => O.games.find(x => x.g === g && x.t === t.k); return `<p class="oyIkA"><b>Düello</b> · Aynı telefon ya da tablette iki kişi yarışır. Konuyu seçin.</p><div class="oyGrid ikl">${[{ k: '*', ad: 'Karışık Konular', c: '#E3913B' }].concat(O.T[g]).map(t => `<button type="button" class="oyCard" style="--c:${t.c}" data-oyd="${t.k}"><span class="oyIc" aria-hidden="true">${t.k === '*' ? '🎲' : L(t).ic}</span><b>${t.ad}</b><small>${t.k === '*' ? 'Bütün üniteler' : '10 soru'}</small></button>`).join('')}</div>`; };
O.kupaS = g => O.T[g].filter(t => kupaV(g, t.k)).length;
O.patron = patron; O.duello = duello; O.krs = { cevir, soruH, sekil, figur, ust, konfeti, ali, kupaV, duz, RESIM };
O._k = { cevir, soruBul, uygun2, CV, get P() { return P; }, get D() { return D; }, cevap, dCevap, dGec() { if (D && D.gec) D.gec(); } };
})();
