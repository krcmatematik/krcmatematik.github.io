/* KRC Oyunlarım — 10. sınıf, Sayılar: Asal Çarpan ve Bölen, EBOB ve EKOK, Bölünebilme ve Kalan. Durakların biçimi lise.js'in başında anlatılır */
(function () {
'use strict';
const O = window.KRCOyun, U = O.U, L = O.lise, { int, pick, shuf, take, gcd, range, sum, num, ek, f1 } = U, { B, ara, bas, KISI } = O.lgs, { X, RK, yv, nb, yz } = L, { tamC, onc6, duz, YOK, TR, PB } = L.k10;
const DUZ = x => x, ucte = (x, a, b) => Math.max(a, Math.min(b, x)), AR = { 2: RK.mavi, 3: TR, 5: PB, 7: RK.mor, 11: RK.yesil, 13: RK.kirmizi }, UST = '⁰¹²³⁴⁵⁶⁷⁸⁹', lcm = (a, b) => a / gcd(a, b) * b, obeb = A => A.reduce((a, b) => gcd(a, b)), okek = A => A.reduce(lcm);
/* asal çarpanlar: [[asal, üs], …]; bölenler; üslü yazılış: 2³ · 3² · 5 */
const ayir = n => { const F = []; for (let p = 2; n > 1; p++) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) F.push([p, e]); } return F; }, bolS = n => ayir(n).reduce((a, [, e]) => a * (e + 1), 1), boll = n => range(1, n).filter(d => n % d === 0), degF = F => F.reduce((a, [p, e]) => a * p ** e, 1), usY = F => nb(F.filter(([, e]) => e).map(([p, e]) => e > 1 ? `${p}<sup>${e}</sup>` : p).join(' · ')) || '1', usS = F => F.filter(([, e]) => e).map(([p, e]) => p + (e > 1 ? UST[e] : '')).join(' · ') || '1';
const in_ = n => num(n) + ek(n, 'in'), e_ = n => num(n) + ek(n, 'e'), i_ = n => num(n) + ek(n, 'i'), eb = (...a) => nb(`EBOB(${a.join(', ')})`), ko = (...a) => nb(`EKOK(${a.join(', ')})`);
L.tema(10, { k: 'say', ad: 'Sayılar', c: '#2A8C9C' });
Object.assign(L.k10, { ayir, bolS, boll, usY, usS, obeb, okek, AR, UST });

/* ================= Asal Çarpan ve Bölen ================= */
/* bölenler tablosu: 2'nin kuvvetleri sütunlar, 3'ünküler satırlar, 5'inkiler ayrı tablolar; üsler ara değerdeyken yeni sıra belirir. bos: sayılar yazılmaz */
const bolT = (D, [a, b, c], bos) => {
  const k = D.yz, us = (bos ? 50 : 68) * k, gen = D.W - 24 * k, yuk = D.H - 12 * k - us, yan = gen / yuk > 1.2, h = bos ? 0 : .72, kol = a + 1 + h, sat = b + 1 + h, n = c + 1, ar = .4, s = Math.min(50 * k, yan ? gen / (kol * n + ar * c) : gen / kol, yan ? yuk / sat : yuk / (sat * n + ar * c)), tw = yan ? s * (kol * n + ar * c) : s * kol, th = yan ? s * sat : s * (sat * n + ar * c), x0 = (D.W - tw) / 2, y0 = us + (yuk - th) / 2, son = x => Math.ceil(x - 1e-6), op = (x, i) => ucte(x - i + 1, 0, 1), yt = (x, y, t, z, r, o) => `<text x="${f1(x)}" y="${f1(y)}" class="lsT b" text-anchor="middle" dominant-baseline="central" style="font-size:${f1(z)}px${r ? `;fill:${r}` : ''}" opacity="${f1(o)}">${t}</text>`;
  let S = '';
  range(0, son(c)).forEach(z => { const oz = op(c, z), ox = x0 + (yan ? z * s * (kol + ar) : 0), oy = y0 + (yan ? 0 : z * s * (sat + ar));
    if (!bos) { S += range(0, son(a)).map(i => yt(ox + s * (h + i + .5), oy + s * .4, '2' + UST[i], Math.min(16 * k, s * .4), AR[2], oz * op(a, i))).join('') + range(0, son(b)).map(j => yt(ox + s * .36, oy + s * (h + j + .5), '3' + UST[j], Math.min(16 * k, s * .4), AR[3], oz * op(b, j))).join('') + (c > .01 ? yt(ox + s * .36, oy + s * .4, '5' + UST[z], Math.min(16 * k, s * .4), AR[5], oz * ucte(c, 0, 1)) : ''); }
    range(0, son(a)).forEach(i => range(0, son(b)).forEach(j => { const o = oz * op(a, i) * op(b, j), x = ox + s * (h + i), y = oy + s * (h + j), d = 2 ** i * 3 ** j * 5 ** z; S += `<rect x="${f1(x + s * .05)}" y="${f1(y + s * .05)}" width="${f1(s * .9)}" height="${f1(s * .9)}" rx="${f1(s * .18)}" style="fill:var(--c);fill-opacity:${bos ? .55 : .15};stroke:var(--c);stroke-width:${bos ? 0 : 1.6}" opacity="${f1(o)}"/>` + (bos ? '' : yt(x + s / 2, y + s / 2, d, Math.min(17 * k, s * .4), '', o)); })); });
  return S;
};
const usV = v => [[2, Math.round(v[0])], [3, Math.round(v[1])], [5, Math.round(v[2])]], degV = v => degF(usV(v)), usP = [{ ad: "2'nin üssü", min: 0, max: 4, v: 2 }, { ad: "3'ün üssü", min: 0, max: 3, v: 1 }, { ad: "5'in üssü", min: 0, max: 1, v: 0 }].map(p => Object.assign(p, { f: x => num(Math.round(x)) }));
/* üs sürgülerinin bütün konumları: [[a, b, c], değer] */
const usT = (P => range(0, P[0].max).flatMap(a => range(0, P[1].max).flatMap(b => range(0, P[2].max).map(c => [[a, b, c], degF([[2, a], [3, b], [5, c]])]))))(usP);
const SAYI = range(12, 400).filter(n => { const F = ayir(n); return F.length > 1 && F.every(([p]) => p < 12) && bolS(n) > 5; });
const BLN = {
  bolenUs: { gun: 1, yap() {
    const P = [2, 3, ...take([5, 7, 11], int(0, 1))], F = P.map((p, i) => [p, i > 1 ? int(1, 2) : int(1, 4)]).sort((x, y) => x[0] - y[0]), E = F.map(x => x[1]), c = E.reduce((a, e) => a * (e + 1), 1);
    return { s: '', so: `${nb(`A = ${usY(F)}`)} sayısının kaç <u>pozitif</u> böleni vardır?`, c, D: tamC(c, [E.reduce((a, e) => a * e, 1), sum(E), sum(E) + F.length, c - 2, c + E[0] + 1, c * 2, c - 1, c + 2, c + 3]), sah: YOK,
      sok: [`Üsler ${E.join(', ')}.`, 'Pozitif bölen sayısı.', 'Her asal çarpandan hiç almamak da bir seçenektir: üs 3 ise 4 seçenek vardır.'], why: `Her üsse 1 eklenip çarpılır: ${E.map(e => `(${e} + 1)`).join('')} = ${B(c)}.`, d: { F } };
  } },
  bolenSayi: { gun: 1, yap() {
    const n = pick(SAYI), F = ayir(n), E = F.map(x => x[1]), c = bolS(n);
    return { s: '', so: `${n} sayısının kaç <u>pozitif</u> böleni vardır?`, c, D: tamC(c, [E.reduce((a, e) => a * e, 1), sum(E) + F.length, F.length, c - 2, c + 2, c - 1, c + 4, c * 2, c + 1]), sah: YOK,
      sok: [`Sayı ${n}.`, 'Pozitif bölen sayısı.', `${n} sayısını asal çarpanlarına ayır, her üsse 1 ekle, çarp.`], why: `${n} = ${usY(F)}. ${E.map(e => `(${e} + 1)`).join('')} = ${B(c)}.`, d: { n } };
  } },
  usBul: { gun: 1, yap() {
    const [p, r] = take([2, 3, 5, 7], 2), e = int(1, 4), x = int(2, 7), t = (e + 1) * (x + 1), ters = pick([0, 1]);
    return { s: '', so: `${nb(ters ? `${p}<sup>${e}</sup> · ${r}<sup>${X}</sup>`.replace('<sup>1</sup>', '') : `${p}<sup>${X}</sup> · ${r}<sup>${e}</sup>`.replace('<sup>1</sup>', ''))} sayısının ${t} pozitif böleni varsa ${X} kaçtır?`, c: x, D: tamC(x, [x + 1, x - 1, t / e, t - e - 1, x + 2, x + 3, e + 1]), sah: YOK,
      sok: [`Bilinen üs ${e}, pozitif bölen sayısı ${t}.`, 'Bilinmeyen üs.', `Bilinen üs ${e + 1} seçenek verir. Öteki kaç seçenek vermeli?`], why: `(${X} + 1) · ${e + 1} = ${t}, ${X} + 1 = ${x + 1}: ${B(`x = ${x}`)}.`, d: { p, r, e, x } };
  } },
  enKucuk: { gun: 1, yap() {
    const T = { 3: [4, [6, 9, 8]], 4: [6, [8, 10, 12]], 5: [16, [12, 32, 25]], 6: [12, [18, 20, 32, 6]], 8: [24, [30, 36, 16, 20]], 9: [36, [24, 64, 48, 100]], 10: [48, [36, 80, 60, 24]], 12: [60, [72, 84, 48, 36]] }, t = +pick(Object.keys(T).slice(1)), [c, D] = T[t];
    return { s: '', so: `Tam ${B(t)} pozitif böleni olan <u>en küçük</u> doğal sayı kaçtır?`, c, D: tamC(c, shuf(D)), sah: YOK,
      sok: [`Pozitif bölen sayısı ${t}.`, 'En küçük doğal sayı.', `${i_(t)} çarpanlarına ayır; her çarpanın 1 eksiği bir üs olur. Büyük üssü küçük asala ver, seçenekleri karşılaştır.`], why: `${c} = ${usY(ayir(c))}: ${ayir(c).map(([, e]) => `(${e} + 1)`).join('')} = ${t}. Daha küçük hiçbir sayının ${t} pozitif böleni yoktur: ${B(c)}.`, d: { t } };
  } },
  tekBolen: { gun: 1, yap() {
    const a = int(1, 4), F = [[2, a], [3, int(1, 3)], ...(pick([0, 1]) ? [[pick([5, 7]), int(1, 2)]] : [])], T = F.reduce((x, [, e]) => x * (e + 1), 1), t = T / (a + 1), cift = pick([0, 1]), c = cift ? T - t : t;
    return { s: '', so: `${nb(`A = ${usY(F)}`)} sayısının pozitif bölenlerinden kaç tanesi <u>${cift ? 'çift' : 'tek'}</u> sayıdır?`, c, D: tamC(c, [T, T - c, a * t, t + 1, c + 1, c - 1, c + 2, c * 2, c + 3]), sah: YOK,
      sok: [`${T} pozitif bölen var, 2'nin üssü ${a}.`, `${cift ? 'Çift' : 'Tek'} bölenlerin sayısı.`, 'Bir bölen ne zaman tek sayı olur? 2\'den kaç tane alınmalı?'], why: `Tek bölende 2 yoktur: ${F.slice(1).map(([, e]) => `(${e} + 1)`).join('')} = ${t} tek bölen.${cift ? ` Bütün bölenler ${T}, çift olanlar ${T} − ${t} = ${B(c)}.` : ` Yanıt ${B(c)}.`}`, d: { F, cift } };
  } },
  kati: { gun: 1, yap() {
    const [n, m] = ara(() => { const n = pick(SAYI), m = pick([4, 6, 9, 10, 12, 15]); return n % m === 0 && n / m > 3 && bolS(n / m) > 1 && [n, m]; }), c = bolS(n / m);
    return { s: '', so: `${in_(n)} pozitif bölenlerinden kaç tanesi ${in_(m)} katıdır?`, c, D: tamC(c, [bolS(n), bolS(n) - c, n / m, bolS(m), c + 1, c + 2, c - 1, c + 3]), sah: YOK,
      sok: [`${n} ve ${m}. ${n} = ${m} · ${n / m}.`, `${in_(m)} katı olan bölenler.`, `Böyle bir bölen ${m} · k biçimindedir. k hangi sayıyı bölmelidir?`], why: `${m} · k, ${i_(n)} bölüyorsa k da ${i_(n / m)} böler. ${n / m} = ${usY(ayir(n / m))}, pozitif bölen sayısı ${B(c)}.`, d: { n, m } };
  } },
  dikdortgen: { gun: 1, yap() {
    const n = pick(SAYI.filter(n => n < 200).concat([16, 36, 36, 64, 100, 144])), t = bolS(n), c = Math.ceil(t / 2);
    return { s: '', so: `Kenar uzunlukları santimetre cinsinden doğal sayı ve alanı ${nb(`${n} cm²`)} olan kaç <u>farklı</u> dikdörtgen vardır?${t % 2 ? ' (Kare de bir dikdörtgendir.)' : ''}`, c, D: tamC(c, [t, c - 1, c + 1, t - 1, c + 2, c + 3, t + 1]), sah: YOK,
      sok: [`Alan ${n}. İki kenarın çarpımı ${n} olmalı.`, 'Farklı dikdörtgen sayısı.', 'Bir kenar bir bölen, öteki kenar onun eşi. Aynı çifti iki kez sayma.'], why: `${in_(n)} ${t} pozitif böleni var. Bölenler çiftler hâlinde eşleşir${t % 2 ? `, ${Math.sqrt(n)} kendisiyle eşleşir (kare)` : ''}: ${B(c)}.`, d: { n } };
  } },
  sira: { yap() {
    const [n, a, b, c] = ara(() => { const n = pick(SAYI.filter(n => n < 200)), a = int(3, 8), b = int(10, 25), c = boll(n).filter(d => d >= a && d <= b).length; return c > 2 && [n, a, b, c]; }), [w, y] = pick([['sandalye', 'sıraya'], ['fidan', 'sıraya'], ['kitap', 'rafa']]);
    return { s: '', so: `${n} ${w}, her ${y === 'rafa' ? 'rafta' : 'sırada'} eşit sayıda olacak biçimde ${y.replace('sıraya', 'sıralara').replace('rafa', 'raflara')} dizilecektir. Bir ${y} en az ${a}, en çok ${b} ${w} konabiliyorsa kaç <u>farklı</u> dizme biçimi vardır?`, c, D: tamC(c, [bolS(n), c - 1, c + 1, c + 2, bolS(n) - c, c + 3, b - a]), sah: YOK,
      sok: [`${n} ${w}; bir ${y} ${a} ile ${b} arasında.`, 'Farklı dizme sayısı.', `Bir ${y} konan sayı ${in_(n)} böleni olmalı. Bölenleri yaz, sınırlara uyanları say.`], why: `${in_(n)} ${a} ile ${b} arasındaki bölenleri: ${boll(n).filter(d => d >= a && d <= b).join(', ')}. ${B(c)} biçim.`, d: { n, a, b } };
  } },
  enCok: { gun: 1, yap() {
    const H = [48, 60, 64, 72, 80, 81, 84, 90, 96, 99, 100, 108, 121, 125, 128, 144, 169, 98, 75, 56, 54], Y = ara(() => { const Y = take(H, 4), S = Y.map(bolS).sort((a, b) => b - a), e = Y.find(y => bolS(y) === S[0]); return S[0] > S[1] && e < Math.max(...Y) && Y; }), c = Y.reduce((a, b) => bolS(b) > bolS(a) ? b : a);
    return { s: '', so: 'Hangi sayının pozitif bölen sayısı <u>en fazladır</u>?', c, D: Y.filter(y => y !== c), sah: YOK,
      sok: ['Dört sayı.', 'Pozitif böleni en çok olan.', 'Büyük sayının böleni çok olmak zorunda değildir. Her birini asal çarpanlarına ayır.'], why: `${[...Y].sort((a, b) => a - b).map(y => nb(`${y} = ${usY(ayir(y))}`) + `: ${bolS(y)}`).join('; ')}. En çok ${B(c)}.`, d: { Y } };
  } },
  ayrisim: { gun: 1, yap() {
    const F = ara(() => { const F = [[2, int(1, 4)], [3, int(1, 3)], [pick([5, 7]), int(1, 2)]], n = degF(F); return n > 60 && n < 1300 && F; }), n = degF(F), c = usY(F), D = shuf([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [1, -1, 0], [-1, 1, 0]]).map(z => F.map(([p, e], i) => [p, e + z[i]])).filter(G => G.every(([, e]) => e > 0)).map(usY);
    return { s: '', so: `${num(n)} sayısının asal çarpanlarına ayrılmış biçimi hangisidir?`, c, D, f: DUZ, sah: YOK,
      sok: [`Sayı ${num(n)}.`, 'Asal çarpanlarının üslü yazılışı.', 'Çift olduğu sürece 2\'ye, sonra 3\'e, sonra 5\'e ya da 7\'ye böl; kaçar kez böldüğünü say.'], why: `${F.map(([p, e]) => `${e_(p)} ${e} kez`).join(', ')} bölünür: ${nb(`${num(n)} = `)}${B(c)}.`, d: { n } };
  } },
  katla: { gun: 1, yap() {
    const [p, k] = ara(() => { const p = pick([2, 3, 5, 7]), k = int(1, 5); return p ** k < 130 && [p, k]; }), c = k + 1, m = p ** k;
    return { s: '', so: `A sayısı ${e_(p)} bölünmüyor. ${nb(`${num(m)} · A`)} sayısının pozitif bölen sayısı, A sayısınınkinin kaç katıdır?`, c, D: tamC(c, [k, p, k + 2, p * k, p + 1, k + 3, m, c + 4]), sah: YOK,
      sok: [`${num(m)} = ${usS([[p, k]])}; A'da ${p} çarpanı yok.`, 'İki bölen sayısının oranı.', `A'nın bölenler tablosu, yeni asal çarpanın her kuvveti için bir kez daha yazılır.`], why: `${num(m)} · A'da ${in_(p)} üssü ${k}; ${k} + 1 = ${c} seçenek ekler. Bölen sayısı ${B(`${c} katına`)} çıkar.`, d: { p, k } };
  } },
  kare: { gun: 1, yap() {
    const c = pick([36, 64, 81, 100, 121, 144, 196, 225, 256]), D = take([24, 48, 60, 72, 80, 90, 96, 108, 120, 125, 128, 150, 180, 200, 216], 3);
    return { s: '', so: 'Hangi sayının pozitif bölen sayısı <u>tek</u> sayıdır?', c, D, sah: YOK,
      sok: ['Dört sayı.', 'Bölen sayısı tek olan.', 'Bölenler çiftler hâlinde eşleşir: 3 varsa n/3 de vardır. Hangi sayıda bir bölen kendisiyle eşleşir?'], why: `${c} = ${Math.sqrt(c)}² tam karedir; ${Math.sqrt(c)} kendisiyle eşleşir. ${c} = ${usY(ayir(c))}, bölen sayısı ${bolS(c)}: ${B(c)}.`, d: { c, D } };
  } },
  tablo: { gun: 2, yap() {
    const [p, r] = pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 2]]), a = int(2, 4), b = int(1, 2), n = p ** a * r ** b, t = pick([0, 0, 1]), W = Math.min(52, 236 / (a + 1)), h = 58 + (b + 1) * 36, i0 = int(1, a), j0 = int(1, b), v0 = p ** i0 * r ** j0; if (n > 1000 || (t && i0 === a && j0 === b)) return ara(() => 0, 1);
    const x0 = 152 - W * (a + 1) / 2;
    return { s: 'Tabloda A sayısının bütün pozitif bölenleri vardır.', so: t ? '“?” yerine hangi sayı gelmelidir?' : 'A sayısı kaçtır?', c: t ? v0 : n, D: tamC(t ? v0 : n, t ? [p ** i0 + r ** j0, p ** (i0 - 1) * r ** j0, p ** i0 * r ** (j0 - 1), v0 * p, v0 * r, n] : [n / p, n / r, n * p, n * r, p ** a + r ** b, (a + 1) * (b + 1)]), f: num,
      sah: { t: 'ciz', h, c: () => L.kagit(h, range(0, b).map(j => range(0, a).map(i => { const x = x0 + i * W, y = 22 + j * 36, v = p ** i * r ** j, g = !i || !j; return `<rect x="${f1(x)}" y="${y}" width="${f1(W - 4)}" height="32" rx="8" style="fill:var(--c);fill-opacity:${g ? .2 : .07};stroke:var(--c);stroke-width:1.6"/>` + (g || (t && i === i0 && j === j0) ? yz(x + W / 2 - 2, y + 16, g ? v : '?', 'b', g ? '' : PB) : ''); }).join('')).join('') + yz(x0 + W * (a + 1) / 2 - 2, h - 18, `${(a + 1) * (b + 1)} bölen`, 'k')) },
      sok: ['İlk satır ve ilk sütun yazılı.', t ? 'İşaretli kutudaki bölen.' : 'En büyük bölen, sayının kendisidir.', 'Her kutu, bulunduğu satırın ve sütunun başındaki sayıların çarpımıdır.'], why: t ? `Sütunun başında ${p ** i0}, satırın başında ${r ** j0}: ${p ** i0} · ${r ** j0} = ${B(v0)}.` : `Sayının kendisi son kutudadır: ${p ** a} · ${r ** b} = ${B(num(n))}.`, d: { p, r, a, b, t, i0, j0 } };
  } },
  onculu: { yap() {
    const F = [[2, int(1, 4)], [3, int(1, 3)], [5, int(1, 2)]], n = degF(F), T = bolS(n), t = T / (F[0][1] + 1), y = (g, d, e) => pick([0, 1]) ? [d(g), 1] : [d(e), 0], m = pick([12, 15, 18, 20, 36, 45]), kr = F.every(([, e]) => e % 2 === 0), Y = ara(() => { const L0 = shuf([y(T, x => `Pozitif bölen sayısı ${x}${L.dir(x)}.`, pick([T - 2, T + 2, sum(F.map(x => x[1])) + 3].filter(x => x !== T))), y(t, x => `${x} tane <u>tek</u> pozitif böleni vardır.`, pick([T - t, t + 1].filter(x => x !== t))), [`${m}, A'nın bir bölenidir.`, +(n % m === 0)], ['A bir tam karedir.', +kr]]).slice(0, 3); return L0.some(x => x[1]) && L0; }), o = L.onc(Y);
    return { s: `${nb(`A = ${usY(F)}`)} sayısı için${o.h}`, so: 'ifadelerinden hangileri doğrudur?', c: o.c, D: o.D, f: DUZ, sah: YOK, sok: [`Üsler ${F.map(x => x[1]).join(', ')}.`, 'Doğru olan ifadeler.', 'Tek bölende 2 bulunmaz. Tam karede bütün üsler çifttir. Bölende hiçbir üs A\'dakini aşamaz.'], why: `${T} pozitif bölen, ${t} tek bölen; ${m} = ${usY(ayir(m))}. ${Y.map((x, i) => `${['I', 'II', 'III'][i]} ${x[1] ? 'doğru' : 'yanlış'}`).join(', ')}: ${B(o.c)}.`, d: { F, Y: Y.map(x => duz(x[0]) + x[1]) } };
  } }
};
/* Oyna: hedef üretici; her hedefin sürgülerle en az bir çözümü vardır */
const BH = [
  () => { const t = pick([4, 6, 8, 9, 10, 12]); return { t, y: `Tam <b>${t} pozitif böleni</b> olan bir sayı kur.` }; },
  () => { const t = pick([4, 6, 8, 12]), b = pick([3, 5]); return { t, b, y: `<b>${t} pozitif böleni</b> olan ve <b>${e_(b)} bölünen</b> bir sayı kur.` }; },
  () => { const t = pick([4, 6, 8]), s = pick([5, 15, 10]); return { t, z: 2, b: 3, y: `<b>${t} pozitif böleni</b> olan bir <b>tek</b> sayı kur.`, s }; },
  () => { const a = pick([20, 30, 40]); return { tek: 1, a, y: `Pozitif bölen sayısı <b>tek</b> olan, <b>${a}'${{ 20: 'den', 30: 'dan', 40: 'tan' }[a]} büyük</b> bir sayı kur.` }; },
  () => { const [t, n] = pick([[6, 12], [8, 24], [9, 36], [10, 48], [12, 60]]); return { t, n, y: `<b>${t} pozitif böleni</b> olan <b>en küçük</b> sayıyı kur.` }; }];
const bhOk = (n, h) => n > 1 && (!h.t || bolS(n) === h.t) && (!h.b || n % h.b === 0) && (!h.z || n % h.z !== 0) && (!h.tek || bolS(n) % 2 === 1) && (!h.a || n > h.a) && (!h.n || n === h.n);
L.durak({ g: 10, t: 'say', id: 'g10-bolen', ic: '<var>p</var><sup>n</sup>', ad: 'Asal Çarpan ve Bölen', konu: 'Pozitif bölen sayısı', kod: 'MAT.10.3.1',
  hatirla: ['Sayıyı <b>asal çarpanlarına</b> ayır: 72 = 2<sup>3</sup> · 3<sup>2</sup>.', 'Pozitif bölen sayısı: her üsse <b>1 ekle, çarp</b>. (3 + 1)(2 + 1) = 12.', 'Bölen sayısı <b>tek</b> ise sayı tam karedir.'],
  goster: { x: [0, 1], y: [0, 1], p: usP, ciz: (v, D) => bolT(D, v), yazi: v => { const F = usV(v), n = degF(F), G = F.filter(x => x[1]); return `<b>${n} = ${usY(F)}</b><small>${G.length ? G.map(([, e]) => `(${e} + 1)`).join('') + ' = ' : ''}${bolS(n)} pozitif bölen</small>`; },
    adim: [{ v: [2, 1, 0], s: '12 = 2<sup>2</sup> · 3. Her bölen bu çarpanlardan kurulur: kaç tane 2, kaç tane 3 alacağını <b>seçersin</b>.' }, { v: [2, 1, 0], ms: 0, s: '2\'den 0, 1 ya da 2 tane: <b>3 seçenek</b>. 3\'ten 0 ya da 1 tane: <b>2 seçenek</b>. 3 · 2 = 6 bölen.' }, { v: [3, 1, 0], ms: 1800, s: '2\'nin üssü 1 artınca tabloya <b>bir sütun</b> eklenir: 24\'ün 4 · 2 = 8 böleni var.' }, { v: [3, 2, 0], ms: 1800, s: '3\'ün üssü 1 artınca <b>bir satır</b> eklenir: 72\'nin 4 · 3 = 12 böleni var.' }, { v: [3, 2, 1], ms: 2400, s: 'Yeni bir asal çarpan bütün tabloyu <b>bir kez daha</b> yazdırır: 360\'ın 4 · 3 · 2 = 24 böleni var.' }, { v: [4, 0, 0], ms: 2400, s: '16 = 2<sup>4</sup> için 5 bölen: sayı <b>tek</b>. Bölenler çiftler hâlinde eşleşir, yalnız 4 kendisiyle eşleşir (4 · 4 = 16).' }] },
  oyna: { p: usP, v0: [0, 0, 0], dene: 1, soru: h => h.y, yazi: v => `<b>${degV(v)}${degV(v) > 1 ? ' = ' + usY(usV(v)) : ''}</b>`, ciz: (v, h, D) => bolT(D, v, 1), ok: (v, h) => bhOk(degV(v), h), coz: h => usT.find(([, n]) => bhOk(n, h))[0], hedef: i => ara(() => { const h = BH[i](); return usT.some(([, n]) => bhOk(n, h)) && h; }),
    neden: v => `${degV(v)} sayısının ${bolS(degV(v))} pozitif böleni var.`, tamam: v => `Doğru! ${degV(v)} = ${usY(usV(v))}: ${bolS(degV(v))} pozitif bölen.` } },
  BLN, [['bolenUs', 'ayrisim', 'bolenSayi', 'katla', 'usBul'], ['tablo', 'enCok', 'tekBolen', 'dikdortgen', 'kare'], ['kati', 'sira', 'enKucuk', 'onculu', 'tekBolen']]);

/* ================= EBOB ve EKOK ================= */
const TAS = (x, y, b, p, o) => `<g opacity="${f1(o === undefined ? 1 : o)}"><rect x="${f1(x - b / 2)}" y="${f1(y - b / 2)}" width="${f1(b)}" height="${f1(b)}" rx="${f1(b * .26)}" style="fill:${AR[p]}"/><text x="${f1(x)}" y="${f1(y)}" class="lsT b" text-anchor="middle" dominant-baseline="central" style="fill:#fff;font-size:${f1(b * .56)}px">${p}</text></g>`, TL = F => F.flatMap(([p, e]) => Array(e).fill(p));
/* iki sayının taşları: [ortak, yalnız A, yalnız B] */
const ayrik = (a, b) => { const A = TL(ayir(a)), B0 = TL(ayir(b)), O2 = []; A.slice().forEach(p => { const i = B0.indexOf(p); if (i >= 0) { B0.splice(i, 1); A.splice(A.indexOf(p), 1); O2.push(p); } }); return [O2, A, B0]; };
/* n taş için yerler: sütun sayısına göre ortalanmış */
const yerler = (n, kol, b) => range(0, n - 1).map(i => { const st = Math.floor(i / kol), son = Math.ceil(n / kol), bu = st === son - 1 ? n - st * kol : kol; return [(i % kol - (bu - 1) / 2) * b * 1.14, (st - (son - 1) / 2) * b * 1.14]; });
/* u: 0 ayrı, 1 kesişmiş. vur: 0 hepsi, 1 EBOB, 2 EKOK */
const vennC = (D, a, b, u, vur, ad, alt) => {
  const k = D.yz, us = 62 * k, altB = (alt ? 34 : 10) * k, yuk = D.H - us - altB - 18 * k, R = Math.min((D.W - 20 * k) / 4.12, yuk / 2, 118 * k), cy = us + 18 * k + yuk / 2, s0 = R * 1.04, s1 = R * .56, s = s0 + (s1 - s0) * u, xa = D.W / 2 - s, xb = D.W / 2 + s, [O2, A, C] = ayrik(a, b), bt = Math.min(R * .4, 34 * k), T = [];
  const orta = yerler(O2.length, O2.length > 3 ? 2 : 1, bt), ya = yerler(A.length, A.length > 2 ? 2 : 1, bt), yc = yerler(C.length, C.length > 2 ? 2 : 1, bt), yanX = R * .56;
  O2.forEach((p, i) => { const [dx, dy] = orta[i], y = cy + dy; [[xa, 1], [xb, -1]].forEach(([x, yn]) => { const x0 = x + yn * R * .36; T.push(TAS(x0 + (D.W / 2 - x0) * u + dx, y, bt, p)); }); });
  A.forEach((p, i) => T.push(TAS(xa - (R * .36 + (yanX - R * .36) * u) + ya[i][0], cy + ya[i][1], bt, p, vur === 1 ? .25 : 1))); C.forEach((p, i) => T.push(TAS(xb + (R * .36 + (yanX - R * .36) * u) + yc[i][0], cy + yc[i][1], bt, p, vur === 1 ? .25 : 1)));
  const hh = Math.sqrt(Math.max(0, R * R - s * s)), mer = s < R ? `<path d="M${f1(D.W / 2)} ${f1(cy - hh)}A${f1(R)} ${f1(R)} 0 0 1 ${f1(D.W / 2)} ${f1(cy + hh)}A${f1(R)} ${f1(R)} 0 0 1 ${f1(D.W / 2)} ${f1(cy - hh)}Z" style="fill:var(--c);fill-opacity:${vur === 1 ? .38 : 0};stroke:none"/>` : '';
  return [[xa, 0], [xb, 1]].map(([x]) => `<circle cx="${f1(x)}" cy="${f1(cy)}" r="${f1(R)}" style="fill:var(--c);fill-opacity:${vur === 2 ? .26 : .08};stroke:var(--c);stroke-width:2.4"/>`).join('') + mer + T.join('') + yz(xa - R * .3 * u, cy - R - 10 * k + R * .08 * u, ad[0], 'b hal', '', u > .5 ? 'end' : 'middle') + yz(xb + R * .3 * u, cy - R - 10 * k + R * .08 * u, ad[1], 'b hal', '', u > .5 ? 'start' : 'middle') + (alt ? yz(D.W / 2, D.H - 18 * k, alt, 'b hal', 'var(--c)') : '');
};
const CF = [[24, 36], [20, 30], [8, 15]], IKI2 = [[12, 18], [24, 36], [18, 30], [20, 30], [16, 24], [28, 42], [36, 60], [40, 60], [45, 75], [30, 42], [24, 40], [48, 72], [36, 48], [54, 72], [60, 84], [32, 48], [50, 75], [18, 45], [63, 84], [42, 70]];
const EBK = {
  ebob: { gun: 1, yap() {
    const [a, b] = shuf(pick(IKI2)), c = gcd(a, b);
    return { s: '', so: `${eb(a, b)} kaçtır?`, c, D: tamC(c, [c / 2, c / 3, c * 2, lcm(a, b), Math.abs(a - b), c * 3, c + 2, c + 6].filter(x => x !== c)), sah: YOK,
      sok: [`${a} ve ${b}.`, 'En büyük ortak bölen.', 'İki sayıyı asal çarpanlarına ayır; ortak asalların <b>küçük</b> üslerini al.'], why: `${nb(`${a} = ${usY(ayir(a))}`)}, ${nb(`${b} = ${usY(ayir(b))}`)}. Ortak olanlar ${usY(ayir(c))} = ${B(c)}.`, d: { a, b } };
  } },
  ekok: { gun: 1, yap() {
    const [a, b] = shuf(pick(IKI2)), c = lcm(a, b), g = gcd(a, b);
    return { s: '', so: `${ko(a, b)} kaçtır?`, c, D: tamC(c, [a * b, c * 2, c / 2, g, a + b, c + g, c * 3]), f: num, sah: YOK,
      sok: [`${a} ve ${b}.`, 'En küçük ortak kat.', 'İki sayıyı asal çarpanlarına ayır; geçen bütün asalların <b>büyük</b> üslerini al.'], why: `${nb(`${a} = ${usY(ayir(a))}`)}, ${nb(`${b} = ${usY(ayir(b))}`)}. ${usY(ayir(c))} = ${B(num(c))}.`, d: { a, b } };
  } },
  uslu: { gun: 1, yap() {
    const P = take([2, 3, 5, 7], 3).sort((a, b) => a - b), E = ara(() => { const E = [0, 1].map(() => P.map((p, i) => int(i > 1 ? 0 : 1, 4))); return !E[0].every((e, i) => e === E[1][i]) && E[0].some((e, i) => e > E[1][i]) && E[0].some((e, i) => e < E[1][i]) && E; }), t = pick([0, 1]), F = f => P.map((p, i) => [p, f(E[0][i], E[1][i])]), G = [F(Math.min), F(Math.max), F((a, b) => a + b), F((a, b) => Math.abs(a - b)), F(a => a), F((a, b) => b)].map(usY), c = G[t];
    return { s: `${nb(`A = ${usY(F(a => a))}`)} ve ${nb(`B = ${usY(F((a, b) => b))}`)}`, so: `${t ? ko('A', 'B') : eb('A', 'B')} hangisidir?`, c, D: G.filter((x, i, A) => x !== c && x !== '1' && A.indexOf(x) === i).slice(0, 4), f: DUZ, sah: YOK,
      sok: ['İki sayı asal çarpanlarına ayrılmış.', t ? 'En küçük ortak kat.' : 'En büyük ortak bölen.', t ? 'EKOK\'ta geçen her asal, <b>büyük</b> üssüyle bulunur.' : 'EBOB\'da yalnız ortak asallar, <b>küçük</b> üsleriyle bulunur.'], why: `${P.map((p, i) => `${p} için üsler ${E[0][i]} ve ${E[1][i]}: ${t ? Math.max(E[0][i], E[1][i]) : Math.min(E[0][i], E[1][i])}`).join('; ')}. ${B(c)}`, d: { P, E, t } };
  } },
  carpim: { gun: 1, yap() {
    const [a, b] = shuf(pick(IKI2)), g = gcd(a, b), k = lcm(a, b), t = pick([0, 0, 1]), c = t ? a * b : b;
    return { s: '', so: t ? `EBOB'u ${g}, EKOK'u ${k} olan iki doğal sayının çarpımı kaçtır?` : `İki doğal sayının EBOB'u ${g}, EKOK'u ${k}${L.dir(k)}. Sayılardan biri ${a} ise öteki kaçtır?`, c, D: tamC(c, t ? [g + k, k, k * g * 2, k / g, k * g + g, k * k / g, k * 2] : [k / a, a + g, k - a, k / g, b + g, b * 2, b / 2, b - g]), f: num, sah: YOK,
      sok: [`EBOB ${g}, EKOK ${k}${t ? '' : `, bir sayı ${a}`}.`, t ? 'Sayıların çarpımı.' : 'Öteki sayı.', 'Ortak çarpanlar çarpımda iki kez geçer: birini EBOB, ötekini EKOK sayar.'], why: `A · B = EBOB · EKOK = ${g} · ${k} = ${num(g * k)}${t ? `: ${B(num(c))}.` : `. ${num(g * k)}/${a} = ${B(c)}.`}`, d: { g, k, a: t ? 0 : a } };
  } },
  asal: { gun: 1, yap() {
    const [a, b] = ara(() => { const a = pick([4, 5, 7, 8, 9, 11, 12, 15, 16, 20]), b = int(4, 25); return gcd(a, b) === 1 && a !== b && a * b < 400 && [a, b]; }), t = pick([0, 1]), c = t ? b : a * b;
    return { s: '', so: t ? `A ile ${a} <u>aralarında asaldır</u> ve ${nb(`EKOK(A, ${a}) = ${a * b}`)}. A kaçtır?` : `Aralarında asal iki doğal sayının çarpımı ${a * b} ise EKOK'u kaçtır?`, c, D: tamC(c, t ? [a * b - a, a * b, b + a, b + 1, b - 1, b * 2, b + 2] : [1, a * b / 2, a + b, a * b * 2, a * b - 1, a * b + 1, Math.round(a * b / 3)]), f: num, sah: YOK,
      sok: [t ? `Sayılardan biri ${a}, EKOK ${a * b}.` : `Çarpım ${a * b}.`, t ? 'Öteki sayı.' : 'En küçük ortak kat.', 'Aralarında asal sayıların ortak asal çarpanı yoktur: EBOB\'u 1\'dir.'], why: `EBOB 1 olduğundan EKOK, sayıların çarpımıdır: ${t ? `A = ${a * b}/${a} = ${B(b)}` : B(a * b)}.`, d: { a, b, t } };
  } },
  hangiAsal: { gun: 1, yap() {
    const f = s => s.replace(',', ' ile '), C = [[8, 15], [9, 16], [14, 25], [12, 35], [21, 10], [16, 27], [15, 28], [20, 33], [22, 35], [26, 45], [18, 25]], D = [[12, 15], [14, 21], [9, 33], [25, 35], [16, 30], [22, 33], [26, 39], [27, 45], [20, 34], [15, 57], [21, 51], [49, 63]], c = pick(C).join(), Y = take(D, 3).map(String);
    return { s: '', so: 'Hangi iki sayı <u>aralarında asaldır</u>?', c, D: Y, f, sah: YOK,
      sok: ['Dört sayı çifti.', 'Ortak asal çarpanı olmayan çift.', 'Sayıların kendileri asal olmak zorunda değil. Her çifti asal çarpanlarına ayır.'], why: `${c.split(',').map(x => nb(`${x} = ${usY(ayir(+x))}`)).join(', ')}: ortak çarpan yok, ${B(f(c))} aralarında asaldır.`, d: { c, Y } };
  } },
  karo: { gun: 1, yap() {
    const [a, b, g] = ara(() => { const [x, y] = pick(IKI2), m = pick([1, 1, 2]), a = x * m, b = y * m, g = gcd(a, b); return a !== b && g > 3 && a * b / g / g < 60 && [Math.max(a, b), Math.min(a, b), g]; }), t = pick([0, 1, 1]), c = t ? a * b / g / g : g;
    return { s: '', so: `Boyutları ${nb(`${a} cm`)} ve ${nb(`${b} cm`)} olan dikdörtgen biçimindeki kâğıt, hiç artmadan <u>en büyük</u> eş karelere ayrılıyor. ${t ? 'Kaç kare oluşur?' : 'Bir karenin kenarı kaç santimetredir?'}`, c, D: tamC(c, t ? [g, a / g + b / g, a * b / g, 2 * (a / g + b / g), c * 2, c + 2, c - 1, c * 4] : [g / 2, g * 2, a - b, g / 3, g + 2, a * b / g / g, g + 4]), sah: YOK,
      sok: [`Kenarlar ${a} ve ${b}.`, t ? 'Kare sayısı.' : 'En büyük karenin kenarı.', 'Karenin kenarı iki uzunluğu da bölmeli ve en büyük olmalı.'], why: `${eb(a, b)} = ${g}. ${t ? `Bir yönde ${a}/${g} = ${a / g}, öteki yönde ${b}/${g} = ${b / g} kare: ${B(c)}.` : `Karenin kenarı ${B(g + ' cm')}.`}`, d: { a, b, t } };
  } },
  agac: { gun: 1, yap() {
    const [a, b, g] = ara(() => { const [x, y] = pick(IKI2), g = gcd(x, y); return g > 3 && [Math.max(x, y), Math.min(x, y), g]; }), c = 2 * (a + b) / g;
    return { s: '', so: `Kenarları ${nb(`${a} m`)} ve ${nb(`${b} m`)} olan dikdörtgen bahçenin çevresine, köşelere de birer tane gelecek biçimde <u>eşit aralıklarla</u> fidan dikilecektir. En az kaç fidan gerekir?`, c, D: tamC(c, [c / 2, c + 4, c - 4, c + 1, (a + b) / g + 1, g, c * 2, c + 2]), sah: YOK,
      sok: [`Kenarlar ${a} ve ${b}; köşelerde fidan var.`, 'En az fidan sayısı.', 'Az fidan için aralık en büyük olmalı; aralık iki kenarı da bölmeli.'], why: `Aralık ${eb(a, b)} = ${g} m. Çevre 2 · (${a} + ${b}) = ${2 * (a + b)} m, ${2 * (a + b)}/${g} = ${B(c)} fidan.`, d: { a, b } };
  } },
  otobus: { gun: 1, yap() {
    const [a, b, k] = ara(() => { const [a, b] = take([8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 25, 30], 2), k = lcm(a, b); return k !== a && k !== b && k < 200 && k < a * b && [a, b, k]; }), t0 = int(6, 12) * 60 + pick([0, 0, 15, 30]), S = t => `${String(Math.floor(t / 60)).padStart(2, '0')}.${String(t % 60).padStart(2, '0')}`, c = t0 + k;
    return { s: '', so: `İki hatta otobüsler ${a} ve ${b} dakikada bir kalkıyor. Saat ${S(t0)}'${{ 0: { 6: 'da', 7: 'de', 8: 'de', 9: 'da', 10: 'da', 11: 'de', 12: 'de' }[t0 / 60], 15: 'te', 30: 'da' }[t0 % 60]} <u>birlikte</u> kalktıklarına göre bir sonraki birlikte kalkış saati kaçtır?`, c, D: tamC(c, [t0 + a * b, t0 + a + b, t0 + 2 * k, t0 + k / 2, t0 + k + 30, t0 + k - gcd(a, b), t0 + k + a].filter(t => t < 1440)), f: S, sah: YOK,
      sok: [`Aralıklar ${a} ve ${b} dakika; başlangıç ${S(t0)}.`, 'İlk ortak kalkış saati.', 'Geçen süre iki aralığın da katı olmalı ve en küçük olmalı. Sonra dakikayı saate çevir.'], why: `${ko(a, b)} = ${k} dakika${k > 59 ? `, ${Math.floor(k / 60)} saat${k % 60 ? ` ${k % 60} dakika` : ''}` : ''}. ${S(t0)} + ${k} dakika: ${B(S(c))}.`, d: { a, b, t0 } };
  } },
  artan: { yap() {
    const [A, r, m, k, c] = ara(() => { const A = take([4, 5, 6, 8, 9, 10, 12], pick([2, 2, 3])), k = okek(A), r = int(1, Math.min(...A) - 1), m = pick([0, 0, 100]), c = Math.ceil((m + 1 - r) / k) * k + r; return k > 11 && k < 130 && (m || c === k + r || r > 0) && !A.some(x => x === k) && [A.sort((a, b) => a - b), r, m, k, m ? c : k + r]; }), w = pick(['bilye', 'kalem', 'fındık']);
    return { s: '', so: `Bir kutudaki ${w}${{ bilye: 'ler', kalem: 'ler', 'fındık': 'lar' }[w]} ${A.map(x => `${x}'${{ 4: 'er', 5: 'er', 6: 'şar', 8: 'er', 9: 'ar', 10: 'ar', 12: 'şer' }[x]}`).join(', ')} sayıldığında her seferinde ${r} ${w} artıyor. Kutuda ${m ? `100'den fazla ${w} varsa ` : `${Math.max(...A)}${ek(Math.max(...A), 'den')} çok ${w} varsa `}<u>en az</u> kaç ${w} vardır?`, c, D: tamC(c, [c - r, c + k, c - 2 * r, c + r, A.reduce((a, b) => a * b) + r, k - r, c + 1, c - 1]), sah: YOK,
      sok: [`Gruplar ${A.join(', ')}; her seferinde artan ${r}.`, `En az ${w} sayısı.`, `${r} ${w} kenara konursa kalan sayı bütün gruplara tam bölünür.`], why: `${ko(...A)} = ${k}. Sayı, ${in_(k)} katından ${r} fazladır${m ? `, 100'ü ilk geçen: ${c - r} + ${r}` : `: ${k} + ${r}`} = ${B(c)}.`, d: { A, r, m } };
  } },
  uclu: { yap() {
    const [A, c, t] = ara(() => { const g = pick([2, 3, 4, 5, 6]), A = take(range(2, 12), 3).map(x => x * g).sort((a, b) => a - b), t = pick([0, 1]), c = t ? okek(A) : obeb(A); return A[2] < 91 && (t ? c < 400 && c > A[2] && c < A[0] * A[1] * A[2] : c > 3) && [A, c, t]; });
    return { s: '', so: `${t ? ko(...A) : eb(...A)} kaçtır?`, c, D: tamC(c, t ? [c * 2, c / 2, lcm(A[0], A[1]), lcm(A[1], A[2]), obeb(A), c + A[0], c * 3] : [c / 2, c * 2, gcd(A[0], A[1]), gcd(A[1], A[2]), gcd(A[0], A[2]), c + 1, c + 2, c / 3, c * 3]), f: num, sah: YOK,
      sok: [`Sayılar ${A.join(', ')}.`, t ? 'Üçünün de katı olan en küçük sayı.' : 'Üçünü de bölen en büyük sayı.', 'Önce ikisi için bul, sonra sonucu üçüncüyle işleme sok.'], why: `${A.map(x => nb(`${x} = ${usY(ayir(x))}`)).join('; ')}. ${nb(usY(ayir(c)))}${ayir(c).length > 1 || ayir(c)[0][1] > 1 ? ` = ${B(num(c))}` : `: ${B(c)}`}.`, d: { A, t } };
  } },
  venn: { gun: 2, yap() {
    const [a, b, t, c] = ara(() => { const [a, b] = shuf(pick(IKI2)), z = ayrik(a, b), t = pick(['ebob', 'ekok', 'ekok', 'a']); return a % b && b % a && Math.max(...z.map(x => x.length)) < 5 && [a, b, t, { ebob: gcd(a, b), ekok: lcm(a, b), a }[t]]; }), g = gcd(a, b);
    return { s: 'Şemada A ve B sayılarının asal çarpanları vardır.', so: t === 'a' ? 'A sayısı kaçtır?' : `${t === 'ebob' ? eb('A', 'B') : ko('A', 'B')} kaçtır?`, c, D: tamC(c, [g, lcm(a, b), a, b, a / g, b / g, a * b, sum(TL(ayir(lcm(a, b)))), c * 2, c + g]), f: num,
      sah: { t: 'ciz', h: 176, c: () => { const D = { W: 300, H: 176 + 44, yz: 1 }; return L.kagit(176, `<g transform="translate(0 -52)">${vennC(D, a, b, 1, 0, ['A', 'B'])}</g>`); } },
      sok: ['Kesişimdeki taşlar iki sayıda da var.', { ebob: 'En büyük ortak bölen.', ekok: 'En küçük ortak kat.', a: 'A sayısının kendisi.' }[t], { ebob: 'EBOB yalnız ortak çarpanlardan kurulur.', ekok: 'EKOK bütün taşlardan kurulur; ortak olanlar bir kez alınır.', a: 'A\'nın halkasının içindeki bütün taşları çarp, kesişim de içeride.' }[t]], why: `${{ ebob: `Kesişim: ${TL(ayir(g)).join(' · ')}`, ekok: `Bütün taşlar: ${TL(ayir(lcm(a, b))).join(' · ')}`, a: `A halkası: ${TL(ayir(a)).join(' · ')}` }[t]} = ${B(num(c))}.`.replace(/: (\d+) = <b>\1</, ': <b>$1<'), d: { a, b, t } };
  } },
  disli: { yap() {
    const [a, b] = ara(() => { const [a, b] = pick(IKI2).slice().sort((x, y) => x - y); return b % a && b < 73 && [a, b]; }), k = lcm(a, b), t = pick([0, 1]), c = k / (t ? b : a);
    return { s: '', so: `Birbirine geçen iki dişlinin ${a} ve ${b} dişi vardır. Başta karşı karşıya duran iki diş, yeniden <b>ilk kez</b> karşı karşıya geldiğinde <u>${t ? 'büyük' : 'küçük'}</u> dişli kaç tam dönüş yapmıştır?`, c, D: tamC(c, [k / (t ? a : b), k, gcd(a, b), a, b, c + 1, c * 2, c + 2, c + 3]), sah: YOK,
      sok: [`Diş sayıları ${a} ve ${b}.`, `${t ? 'Büyük' : 'Küçük'} dişlinin dönüş sayısı.`, 'İki dişliden aynı sayıda diş geçer. Bu sayı ikisinin de katıdır.'], why: `Geçen diş sayısı ${ko(a, b)} = ${k}. ${k}/${t ? b : a} = ${B(c)} dönüş.`, d: { a, b, t } };
  } },
  onculu: { yap() {
    return onc6([[['Ardışık iki doğal sayı (1\'den büyük) aralarında asaldır.', 1], ['Ardışık iki çift doğal sayı aralarında asaldır.', 0]], [['A, B\'yi bölüyorsa EBOB(A, B) = A olur.', 1], ['A, B\'yi bölüyorsa EKOK(A, B) = A olur.', 0]], [['EBOB(A, B) · EKOK(A, B) = A · B olur.', 1], ['EKOK(A, B) her zaman A · B çarpımına eşittir.', 0]], [['İki sayının EKOK\'u, EBOB\'unun bir katıdır.', 1], ['İki sayının EBOB\'u, sayıların ikisinden de büyük olabilir.', 0]], [['Farklı iki asal sayı aralarında asaldır.', 1], ['Aralarında asal iki sayının ikisi de asal olmak zorundadır.', 0]], [['Aralarında asal sayıların EKOK\'u çarpımlarıdır.', 1], ['Aralarında asal sayıların EBOB\'u 0\'dır.', 0]]], '1\'den büyük A ve B doğal sayıları için', '', { sok: ['Üç ifade.', 'Doğru olanlar.', 'Küçük sayılarla dene: 4 ile 9, 6 ile 12, 6 ile 8.'] });
  } }
};
/* Oyna: A verilir, B sürgülerle kurulur */
const AH = [12, 18, 20, 24, 30, 36, 45, 48], EH = [
  a => { const b = pick(usT)[1], g = gcd(a, b); return g > 1 && g < a && { a, e: g, y: `<b>EBOB(${a}, B) = ${g}</b> olsun. B'yi kur.` }; },
  a => { const b = pick(usT)[1], k = lcm(a, b); return k !== a && k !== b && k < 800 && { a, k, y: `<b>EKOK(${a}, B) = ${k}</b> olsun. B'yi kur.` }; },
  () => { const a = pick([8, 9, 12, 16, 20, 18, 45, 24]); return { a, e: 1, y: `${a} ile <b>aralarında asal</b>, 1'den büyük bir B sayısı kur.` }; },
  a => { const b = pick(usT)[1], g = gcd(a, b), k = lcm(a, b); return g > 1 && b !== a && k < 800 && a % b && b % a && { a, e: g, k, y: `<b>EBOB(${a}, B) = ${g}</b> ve <b>EKOK(${a}, B) = ${k}</b> olsun.` }; },
  a => { const b = pick(usT)[1], g = gcd(a, b); return g > 1 && b !== a && a * b < 3000 && b > 9 && { a, e: g, c: a * b, y: `<b>${a} · B = ${num(a * b)}</b> olsun. EBOB(${a}, B) kaç çıkacak, önce düşün.` }; }], ehOk = (b, h) => b > 1 && (!h.e || gcd(h.a, b) === h.e) && (!h.k || lcm(h.a, b) === h.k) && (!h.c || h.a * b === h.c);
L.durak({ g: 10, t: 'say', id: 'g10-ebob', ic: '∩', ad: 'EBOB ve EKOK', konu: 'Ortak bölen, ortak kat, aralarında asal', kod: 'MAT.10.3.2',
  hatirla: ['<b>EBOB:</b> ortak asalların küçük üsleri. <b>EKOK:</b> geçen bütün asalların büyük üsleri.', 'EBOB(A, B) · EKOK(A, B) = <b>A · B</b>.', '<b>Aralarında asal:</b> ortak asal çarpan yok, EBOB 1, EKOK çarpımdır.'],
  goster: { x: [0, 1], y: [0, 1], p: [{ ad: 'Sayılar', sec: CF.map(x => x.join(', ')), v: 0 }, { ad: 'Yaklaştır', min: 0, max: 100, v: 0, f: x => x < 5 ? 'ayrı' : x > 95 ? 'ortak' : num(Math.round(x)) + '%' }, { ad: 'Göster', sec: ['Çarpan', 'EBOB', 'EKOK'], v: 0 }],
    ciz: ([i, u, g], D) => { const [a, b] = CF[Math.round(i)]; g = Math.round(g); const O2 = ayrik(a, b)[0], c = P => P.length ? P.join(' · ') : '1'; return vennC(D, a, b, u / 100, g, [a, b], ['', `EBOB: ${O2.length > 1 ? c(O2) + ' = ' : ''}${gcd(a, b)}`, `EKOK: ${c(TL(ayir(lcm(a, b))))} = ${lcm(a, b)}`][g] || `${a} = ${usS(ayir(a))} ve ${b} = ${usS(ayir(b))}`); },
    yazi: ([i, u, g]) => { const [a, b] = CF[Math.round(i)]; g = Math.round(g); return `<b>${a} ve ${b}</b><small>${g ? `${gcd(a, b)} · ${lcm(a, b)} = ${a} · ${b}` : u > 95 ? 'ortak çarpanlar üst üste' : 'asal çarpanları'}</small>`; },
    adim: [{ v: [0, 0, 0], s: '24 ve 36\'yı <b>asal çarpanlarından</b> kur: 24 = 2<sup>3</sup> · 3, 36 = 2<sup>2</sup> · 3<sup>2</sup>.' }, { v: [0, 100, 0], ms: 2600, s: 'Ortak olan taşları <b>üst üste</b> getir: 2, 2 ve 3 iki sayıda da var.' }, { b: [0, 100, 1], v: [0, 100, 1], ms: 0, s: '<b>EBOB</b>, kesişimdeki taşların çarpımı: 2 · 2 · 3 = 12. İkisini de bölen en büyük sayı.' }, { b: [0, 100, 2], v: [0, 100, 2], ms: 0, s: '<b>EKOK</b>, bütün taşların çarpımı; ortaklar <b>bir kez</b> alınır: 72. İkisinin de katı olan en küçük sayı.' }, { b: [0, 100, 0], v: [0, 0, 0], ms: 2400, s: 'A · B çarpımında ortak taşlar <b>iki kez</b> geçer: biri EBOB, geri kalanı EKOK eder. 12 · 72 = 24 · 36.' }, { b: [2, 0, 0], v: [2, 100, 0], ms: 2000, s: '8 ve 15\'in ortak taşı yok: <b>aralarında asal</b>. EBOB 1, EKOK 8 · 15 = 120. İkisi de asal sayı değil!' }] },
  oyna: { p: usP, v0: [0, 0, 0], dene: 1, soru: h => h.y, yazi: (v, h) => `<b>A = ${h.a}, B = ${degV(v)}</b>`, ciz: (v, h, D) => vennC(D, h.a, degV(v), 1, 0, ['A = ' + h.a, 'B = ' + degV(v)]), ok: (v, h) => ehOk(degV(v), h), coz: h => usT.find(([, n]) => ehOk(n, h))[0], hedef: i => ara(() => { const h = EH[i](pick(AH)); return h && usT.some(([, n]) => ehOk(n, h)) && !(h.a === h.e) && h; }),
    neden: (v, h) => `EBOB ${gcd(h.a, degV(v))}, EKOK ${num(lcm(h.a, degV(v)))}, çarpım ${num(h.a * degV(v))} oldu.`, tamam: (v, h) => `Doğru! B = ${degV(v)}: EBOB ${gcd(h.a, degV(v))}, EKOK ${num(lcm(h.a, degV(v)))}.` } },
  EBK, [['ebob', 'ekok', 'hangiAsal', 'uslu', 'venn'], ['carpim', 'karo', 'otobus', 'asal', 'uclu'], ['artan', 'agac', 'disli', 'onculu', 'carpim']]);

/* ================= Bölünebilme ve Kalan ================= */
const RKT = n => sum([...String(n)].map(Number)), KURAL = { 2: 'son rakama bak', 5: 'son rakama bak', 10: 'son rakama bak', 3: 'rakamları topla', 9: 'rakamları topla', 4: 'son iki basamağa bak', 8: 'son üç basamağa bak' }, BIL = { 6: [2, 3], 12: [3, 4], 15: [3, 5], 30: [3, 10], 45: [5, 9], 18: [2, 9], 36: [4, 9], 20: [4, 5] };
/* m'ye bölümden kalanın gerekçesi */
const kalN = (n, m) => m === 3 || m === 9 ? `Rakamlar toplamı ${[...String(n)].join(' + ')} = ${RKT(n)}; ${in_(RKT(n))} ${e_(m)} bölümünden kalan ${n % m}` : m === 4 || m === 8 ? `Son ${m === 4 ? 'iki' : 'üç'} basamak ${String(n).slice(m === 4 ? -2 : -3)}; ${e_(m)} bölümünden kalan ${n % m}` : `Son rakam ${n % 10}; ${e_(m)} bölümünden kalan ${n % m}`;
/* rakam kartları: L0 → '7', 'a' (renkli), '?' */
const kartC = (L0, h, not) => ({ t: 'ciz', h, c: () => { const w = Math.min(46, 250 / L0.length - 8), x0 = 150 - (L0.length * (w + 8) - 8) / 2; return L.kagit(h, L0.map((r, i) => { const b = !/^\d$/.test(r), x = x0 + i * (w + 8); return `<rect x="${f1(x)}" y="22" width="${f1(w)}" height="58" rx="10" style="fill:${b ? PB : 'var(--c)'};fill-opacity:.13;stroke:${b ? PB : 'var(--c)'};stroke-width:2"/><text x="${f1(x + w / 2)}" y="51" class="lsT b" text-anchor="middle" dominant-baseline="central" style="font-size:27px${b ? `;fill:${PB}` : ''}">${r}</text>`; }).join('') + (not ? yz(150, h - 17, not, 'k') : '')); } });
const rasg = b => int(10 ** (b - 1), 10 ** b - 1);
const KLN = {
  kalan: { gun: 1, yap() {
    const m = pick([9, 9, 3, 4, 8, 8]), n = ara(() => { const n = rasg(pick([4, 5, 6])); return n % m && !/(\d)\1\1/.test(n) && n; }), c = n % m;
    return { s: '', so: `${num(n)} sayısının ${m} ile bölümünden kalan kaçtır?`, c, D: tamC(c, shuf(range(1, m - 1)).concat([m, m + 1, m + 2])), sah: YOK,
      sok: [`Sayı ${num(n)}, bölen ${m}.`, 'Bölümden kalan.', `Bölme yapma: ${m} için ${KURAL[m]}.`], why: `${kalN(n, m)}: ${B(c)}.`, d: { n, m } };
  } },
  rakam: { gun: 1, yap() {
    const m = pick([9, 9, 8]), [R, i, c, kal] = ara(() => { const b = pick([4, 5]), R = [...String(rasg(b))], i = m === 8 ? b - 1 : int(1, b - 1), kal = pick([0, 0, int(1, m - 1)]), U2 = range(0, 9).filter(x => +R.map((r, j) => j === i ? x : r).join('') % m === kal); return U2.length === 1 && U2[0] > 0 && [R, i, U2[0], kal]; }), S = R.map((r, j) => j === i ? 'A' : r);
    return { s: '', so: `${S.length === 4 ? 'Dört' : 'Beş'} basamaklı ${nb(S.join(''))} sayısı${kal ? `nın ${m} ile bölümünden kalan ${kal}${L.dir(kal)}` : ` ${m} ile tam bölünüyor`}. A rakamı kaçtır?`, c, D: tamC(c, shuf(range(1, 9))), sah: YOK,
      sok: [`Bölen ${m}${kal ? `, kalan ${kal}` : ', kalan 0'}.`, 'A rakamı.', `${m} için ${KURAL[m]}; ${kal ? `sonucun kalanı ${kal} olmalı` : `sonuç ${in_(m)} katı olmalı`}.`], why: m === 8 ? `Son üç basamak ${R.map((r, j) => j === i ? c : r).slice(-3).join('')} olmalı${kal ? `; ${e_(8)} bölümünden kalan ${kal}` : `, ${in_(8)} katı`}: ${B(`A = ${c}`)}.` : `Öteki rakamlar toplamı ${sum(R.filter((r, j) => j !== i).map(Number))}. ${sum(R.filter((r, j) => j !== i).map(Number))} + ${c} = ${sum(R.filter((r, j) => j !== i).map(Number)) + c}${kal ? `, ${e_(m)} bölümünden kalan ${kal}` : `, ${in_(m)} katı`}: ${B(`A = ${c}`)}.`, d: { S: S.join(''), m, kal } };
  } },
  kacDeger: { gun: 1, yap() {
    const m = pick([3, 4, 4, 6, 8, 3]), [R, i, U2] = ara(() => { const R = [...String(rasg(4))], i = m === 3 ? int(1, 3) : m === 4 ? int(2, 3) : m === 8 ? int(1, 3) : 3, U2 = range(0, 9).filter(x => +R.map((r, j) => j === i ? x : r).join('') % m === 0); return U2.length > 1 && [R, i, U2]; }), S = R.map((r, j) => j === i ? 'A' : r), t = pick([0, 1]), c = t ? sum(U2) : U2.length;
    return { s: '', so: `Dört basamaklı ${nb(S.join(''))} sayısı ${m} ile tam bölündüğüne göre A'nın alabileceği değerlerin <u>${t ? 'toplamı' : 'sayısı'}</u> kaçtır?`, c, D: tamC(c, t ? [Math.max(...U2), c + 3, c - 3, c + 1, c + 2, c - U2[1], c + 9] : [c + 1, c - 1, c + 2, c + 3, 9, 10]), sah: YOK,
      sok: [`Bölen ${m}.`, `Uygun rakamların ${t ? 'toplamı' : 'sayısı'}.`, BIL[m] ? `${m} için ${BIL[m].join(' ve ')} ile ayrı ayrı bölünmeli.` : `${m} için ${KURAL[m]}. 0 da bir rakamdır.`], why: `Uygun rakamlar: ${U2.join(', ')}. ${t ? 'Toplamları' : 'Sayısı'} ${B(c)}.`, d: { S: S.join(''), m, t } };
  } },
  iki: { yap() {
    const m = pick([45, 15, 30, 12, 36, 45]), [S, c, W] = ara(() => { const R = [...String(rasg(4))], i = pick([0, 1, 1, 2]); if (!i) return 0; const S = R.map((r, j) => j === i ? 'A' : j === 3 ? 'B' : r), W = range(0, 9).flatMap(a => range(0, 9).map(b => [a, b])).filter(([a, b]) => +S.join('').replace('A', a).replace('B', b) % m === 0); return W.length > 1 && W.length < 8 && [S, Math.max(...W.map(sum)), W]; }), e = W.find(w => sum(w) === c);
    return { s: '', so: `Dört basamaklı ${nb(S.join(''))} sayısı ${m} ile tam bölünüyor. ${nb('A + B')} <u>en çok</u> kaçtır?`, c, D: tamC(c, W.map(sum).concat([c + 1, c - 1, c + 3, c - 3, 18, c - 2])), sah: YOK,
      sok: [`Bölen ${m} = ${BIL[m].join(' · ')}; ${BIL[m].join(' ve ')} aralarında asal.`, 'A + B\'nin en büyük değeri.', `Önce ${BIL[m][1] === 9 && BIL[m][0] === 5 ? '5' : m === 12 || m === 36 ? '4' : m === 30 ? '10' : '5'} ile bölünmeyi sağlayan B'leri bul, sonra rakamlar toplamına bak.`], why: `Uygun (A, B) çiftleri: ${W.map(w => nb(`(${w.join(', ')})`)).join(', ')}. En büyük toplam ${e.join(' + ')} = ${B(c)}.`, d: { S: S.join(''), m } };
  } },
  hangisi: { gun: 1, yap() {
    const m = pick([12, 15, 45, 36, 6, 18]), [p, r] = BIL[m], n = f => ara(() => { const n = rasg(4); return f(n) && n; }), c = n(x => x % m === 0), D = [n(x => x % p === 0 && x % r), n(x => x % r === 0 && x % p), n(x => x % p === 0 && x % r), n(x => x % r === 0 && x % p)];
    return { s: '', so: `Hangi sayı ${m} ile <u>tam</u> bölünür?`, c, D: take(D, 4).filter((x, i, A) => A.indexOf(x) === i), f: num, sah: YOK,
      sok: ['Dört sayı.', `${in_(m)} katı olan sayı.`, `${m} = ${p} · ${r}: sayı hem ${p} hem ${r} ile bölünmeli.`], why: `${num(c)}: ${p === 5 || p === 2 ? `son rakam ${c % 10}` : p === 4 ? `son iki basamak ${String(c).slice(-2)}` : `rakamlar toplamı ${RKT(c)}`}, ${r === 5 || r === 10 ? `son rakam ${c % 10}` : r === 4 ? `son iki basamak ${String(c).slice(-2)}` : `rakamlar toplamı ${RKT(c)}`}; ikisine de bölünür: ${B(num(c))}.`, d: { c, D, m } };
  } },
  islem: { gun: 1, yap() {
    const m = pick([5, 6, 7, 8, 9, 10, 11]), [a, b] = [int(2, m - 1), int(2, m - 1)], t = pick(['+', '·', '·', '−', '2']), v = { '+': a + b, '·': a * b, '−': a - b + (a < b ? m : 0), 2: a * a }[t], c = v % m; if (!c || (t === '−' && a === b)) return ara(() => 0, 1);
    return { s: '', so: `A sayısının ${m} ile bölümünden kalan ${a}${t === '2' ? '' : `, B sayısınınki ${b}`} ise ${t === '2' ? nb(`A<sup>2</sup>`) : nb(`A ${t} B`)} sayısının ${m} ile bölümünden kalan kaçtır?${t === '−' ? ` (A &gt; B)` : ''}`, c, D: tamC(c, [v, m - c, a, b, c + 1, c - 1, c + 2].filter(x => x < m || x === v)), sah: YOK,
      sok: [`Kalanlar ${a}${t === '2' ? '' : ` ve ${b}`}, bölen ${m}.`, 'Sonucun kalanı.', 'A yerine kalanını yaz: aradaki fark bölenin katıdır, kalanı değiştirmez. Sonuç bölenden büyükse bir daha böl.'], why: `${t === '2' ? `${a} · ${a} = ${v}` : t === '−' ? (a < b ? `${a} − ${b} = ${a - b}, negatif çıkarsa ${m} eklenir` : `${a} − ${b} = ${v}`) : `${a} ${t} ${b} = ${v}`}${v >= m ? `; ${in_(v)} ${e_(m)} bölümünden kalan ${B(c)}` : `: ${B(c)}`}.`, d: { m, a, b, t } };
  } },
  bolme: { gun: 1, yap() {
    const [m, k, r, c] = ara(() => { const m = pick([12, 15, 18, 20, 24, 30, 36, 40, 45, 60]), k = pick(boll(m).filter(x => x > 2 && x < m)), r = int(k + 1, m - 1), c = r % k; return c && [m, k, r, c]; });
    return { s: '', so: `Bir sayının ${m} ile bölümünden kalan ${r}${L.dir(r)}. Bu sayının ${k} ile bölümünden kalan kaçtır?`, c, D: tamC(c, [r, Math.floor(r / k), k - c, c + 1, c - 1, c + 2, m / k, r - c].filter(x => x < k || x === r)).concat(range(1, k - 1).filter(x => x !== c)).filter((x, i, A) => A.indexOf(x) === i), sah: YOK,
      sok: [`Sayı = ${m} · (bölüm) + ${r}.`, `${e_(k)} bölümünden kalan.`, `${m}, ${in_(k)} katıdır; o parça kalansız bölünür. Geriye ne kalır?`], why: `${m} · (bölüm) ${e_(k)} tam bölünür. ${in_(r)} ${e_(k)} bölümünden kalan ${B(c)}.`, d: { m, k, r } };
  } },
  kod: { gun: 2, yap() {
    const [R, c, m] = ara(() => { const R = range(1, 5).map(() => int(0, 9)), m = pick([10, 10, 9]), c = (m - sum(R) % m) % m; return R[0] && c && c < 10 && (m === 10 || c < 9) && [R, c, m]; }), t = sum(R);
    return { s: `Bir ürün kodunda son rakam, bütün rakamların toplamı <b>${in_(m)} katı</b> olacak biçimde seçilir.`, so: '“?” yerine hangi rakam gelmelidir?', c, D: tamC(c, [t % m, m - c, c + 1, c - 1, c + 2, c - 2, c + 3].filter(x => x < 10)), sah: kartC(R.map(String).concat('?'), 112, 'denetim rakamı en sonda'),
      sok: [`İlk beş rakamın toplamı ${t}.`, 'Denetim rakamı.', `Toplamı ${in_(m)} bir sonraki katına tamamla.`], why: `${R.join(' + ')} = ${t}. ${t} + ${c} = ${t + c}, ${in_(m)} katı: ${B(c)}.`, d: { R, m } };
  } },
  kart: { gun: 2, yap() {
    const m = pick([6, 12, 15, 30, 45, 12]), [R, i, c] = ara(() => { const R = [...String(rasg(5))], i = int(1, 4), U2 = range(0, 9).filter(x => +R.map((r, j) => j === i ? x : r).join('') % m === 0); return U2.length === 1 && U2[0] && [R, i, U2[0]]; });
    return { s: '', so: `Kartlardaki beş basamaklı sayı ${m} ile tam bölünüyor. “?” hangi rakamdır?`, c, D: tamC(c, shuf([c + 3, c - 3, c + 1, c - 1, c + 2, c + 4, c - 2, c + 5, c - 5].filter(x => x < 10))), sah: kartC(R.map((r, j) => j === i ? '?' : r), 102),
      sok: [`Bölen ${m} = ${BIL[m].join(' · ')}.`, 'Eksik rakam.', `Sayı ${BIL[m].join(' ve ')} ile ayrı ayrı bölünmeli: ${BIL[m].map(x => `${x} için ${KURAL[x]}`).join('; ')}.`], why: `Sayı ${num(+R.map((r, j) => j === i ? c : r).join(''))}: rakamlar toplamı ${RKT(R.map((r, j) => j === i ? c : r).join(''))}, son iki basamak ${R.map((r, j) => j === i ? c : r).slice(-2).join('')}. Yanıt ${B(c)}.`, d: { S: R.map((r, j) => j === i ? '?' : r).join(''), m } };
  } },
  sifre: { gun: 1, yap() {
    const [m, n, c] = ara(() => { const m = pick([4, 5, 6, 8, 9, 12]), n = int(60, 400), c = n % m; return c && [m, n, c]; });
    return { s: '', so: `Bir şifreleme yönteminde mesajın harfleri sırayla 1'den ${e_(m)} kadar numaralı kutulara, ${m}. kutudan sonra yeniden 1. kutudan başlanarak yazılıyor. Mesajın ${n}. harfi kaçıncı kutudadır?`, c, D: tamC(c, [m - c, Math.floor(n / m), c + 1, c - 1, c + 2, c - 2, m].filter(x => x <= m)), sah: YOK,
      sok: [`${m} kutu, ${n}. harf.`, 'Kutunun numarası.', `Her ${m} harfte bir aynı kutuya dönülür: ${in_(n)} ${e_(m)} bölümünden kalana bak.`], why: `${n} = ${m} · ${Math.floor(n / m)} + ${c}. ${Math.floor(n / m)} tam turdan sonra ${B(c + '. kutu')}.`, d: { m, n } };
  } },
  enBuyuk: { yap() {
    const m = pick([12, 15, 30, 45, 36, 18, 6]), t = pick([0, 1]), U2 = range(100, 999).filter(n => n % m === 0 && new Set(String(n)).size === 3), c = t ? U2[0] : U2[U2.length - 1], D = range(100, 999).filter(n => n % m === 0 && n !== c);
    return { s: '', so: `Rakamları <u>farklı</u>, ${m} ile tam bölünebilen <u>${t ? 'en küçük' : 'en büyük'}</u> üç basamaklı sayı kaçtır?`, c, D: tamC(c, t ? [D[0], c + m, c - 1, U2[1], U2[2], c + 2 * m, 102] : [D[D.length - 1], U2[U2.length - 2], c - m, c + 1, 987, U2[U2.length - 3], c - 2 * m]).filter(x => x > 99 && x < 1000), sah: YOK,
      sok: [`Bölen ${m} = ${BIL[m].join(' · ')}.`, `${t ? 'En küçük' : 'En büyük'} üç basamaklı sayı, rakamları farklı.`, `${t ? '100\'den' : '999\'dan'} başlayıp ${in_(m)} katlarını ${t ? 'büyüterek' : 'küçülterek'} dene, rakamları tekrar edeni atla.`], why: `${in_(m)} katlarından rakamları farklı ${t ? 'ilk' : 'son'} üç basamaklı: ${m} · ${c / m} = ${B(c)}.`, d: { m, t } };
  } },
  eklenen: { gun: 1, yap() {
    const [m, n, c, t] = ara(() => { const m = pick([6, 12, 15, 30, 45]), n = rasg(4), t = pick([0, 1]), c = t ? n % m : m - n % m; return c > 1 && c < m && [m, n, c, t]; });
    return { s: '', so: `${num(n)} sayısı${t ? `ndan <u>en az</u> kaç çıkarılırsa` : `na <u>en az</u> kaç eklenirse`} ${m} ile tam bölünür?`, c, D: tamC(c, [m - c, c + 1, c - 1, c + 3, c - 3, c + 5, m]), sah: YOK,
      sok: [`Sayı ${num(n)}, bölen ${m}.`, `${t ? 'Çıkarılacak' : 'Eklenecek'} en küçük sayı.`, t ? 'Kalan kadar çıkarmak yeter.' : 'Kalanı bölene tamamlamak yeter.'], why: `${num(n)} = ${m} · ${Math.floor(n / m)} + ${n % m}. ${t ? `Kalan ${n % m} çıkarılır` : `${m} − ${n % m} = ${m - n % m} eklenir`}: ${B(c)}.`, d: { m, n, t } };
  } },
  onculu: { yap() {
    const n = ara(() => { const n = rasg(4); return [12, 15, 45, 6].filter(m => n % m === 0).length && n; }), y = m => pick([0, 1]) ? [`${m} ile tam bölünür.`, +(n % m === 0)] : [`${m} ile bölümünden kalan ${n % m}${L.dir(n % m)}.`, 1], z = m => { const k = (n % m + int(1, m - 1)) % m; return [`${m} ile bölümünden kalan ${k}${L.dir(k)}.`, 0]; }, Y = ara(() => { const L0 = take([12, 15, 45, 9, 8, 4, 6, 30], 3).sort((a, b) => a - b).map(m => pick([y, y, z])(m)); return L0.some(x => x[1]) && L0.some(x => !x[1]) && L0; }), o = L.onc(Y);
    return { s: `${B(num(n))} sayısı için${o.h}`, so: 'ifadelerinden hangileri doğrudur?', c: o.c, D: o.D, f: DUZ, sah: YOK, sok: [`Sayı ${num(n)}; rakamlar toplamı ${RKT(n)}, son iki basamak ${String(n).slice(-2)}.`, 'Doğru olan ifadeler.', 'Birleşik bölenleri aralarında asal çarpanlara ayır: 12 için 3 ve 4, 45 için 5 ve 9.'], why: `${Y.map((x, i) => { const m = +x[0].match(/\d+/)[0]; return `${['I', 'II', 'III'][i]}: ${m} ile kalan ${n % m}, ${x[1] ? 'doğru' : 'yanlış'}`; }).join('; ')}. ${B(o.c)}`, d: { n, Y: Y.map(x => x[0] + x[1]) } };
  } }
};
const BLE = [9, 3, 4, 8, 5], SYL = [7358, 4926, 8145], SONB = { 4: 2, 8: 3, 5: 1 };
const GRI = '#7C8792';
/* basamak kartları; t: 0 bütün, 1 gri parçalar ayrılmış, kalanı belirleyen parça aşağıda */
const kalC = ([m, u, n], D) => {
  const M = BLE[Math.round(m)], S = SYL[Math.round(n)], R = [...String(S)].map(Number), t = u / 100, k = D.yz, us = 70 * k, yuk = D.H - us - 8 * k, r = yuk / 4.3, w = Math.min(70 * k, (D.W - 24 * k) / 4 - 8 * k), ad = 8 * k, x0 = (D.W - 4 * w - 3 * ad) / 2, X0 = i => x0 + i * (w + ad) + w / 2, top = M === 9 || M === 3, sn = SONB[M], renkli = i => top || i >= 4 - sn, y1 = us + r * .5, y2 = us + r * 1.55, y3 = us + r * 2.65, y4 = us + r * 3.7, pz = Math.min(23 * k, r * .52), kz = Math.min(13.5 * k, w * .235, r * .4), yt = (x, y, h, z, c, o) => `<text x="${f1(x)}" y="${f1(y)}" class="lsT b" text-anchor="middle" dominant-baseline="central" style="font-size:${f1(z)}px${c ? `;fill:${c}` : ''}"${o === undefined ? '' : ` opacity="${f1(o)}"`}>${h}</text>`, kt = (x, y, en, h, c, o, z) => `<g opacity="${f1(o)}"><rect x="${f1(x - en / 2)}" y="${f1(y - r * .33)}" width="${f1(en)}" height="${f1(r * .66)}" rx="${f1(7 * k)}" style="fill:${c};fill-opacity:.16;stroke:${c};stroke-width:1.6"/>${yt(x, y, h, z || kz)}</g>`;
  let s = R.map((d, i) => `<rect x="${f1(X0(i) - w / 2)}" y="${f1(y1 - r * .45)}" width="${f1(w)}" height="${f1(r * .9)}" rx="${f1(10 * k)}" style="fill:${renkli(i) ? 'var(--c)' : GRI};fill-opacity:${renkli(i) ? .22 : .16};stroke:${renkli(i) ? 'var(--c)' : GRI};stroke-width:2"/>` + yt(X0(i), y1, d, pz)).join('');
  const T = top ? R.map(String) : [String(S).slice(-sn)], top0 = top ? sum(R) : S % 10 ** sn, son = (4 - 1) / 2, g = 1 - t * .62;
  if (top) R.forEach((d, i) => { const o = 10 ** (3 - i), b = Math.min(w * .62, 34 * k), X1 = D.W / 2 + (i - son) * (b + 14 * k); if (i < 3) s += kt(X0(i), y2, w, t < .04 ? `${d} · ${o}` : `${d} · ${o - 1}`, t < .04 ? 'var(--c)' : GRI, g); if (t >= .04 || i === 3) s += kt(X0(i) + (X1 - X0(i)) * t, y2 + (y3 - y2) * t, i === 3 && t < .04 ? w : b, d, 'var(--c)', 1, Math.min(17 * k, r * .4)); if (i < 3 && t > .9) s += yt(X1 + (b + 14 * k) / 2, y3, '+', 15 * k, '', (t - .9) * 10); });
  else { const a = 4 - sn, xa = (X0(0) + X0(a - 1)) / 2, xb = (X0(a) + X0(3)) / 2, wa = X0(a - 1) - X0(0) + w, wb = Math.max(w, X0(3) - X0(a) + w * .8); s += kt(xa, y2, Math.max(wa, w), `${String(S).slice(0, a)} · ${10 ** sn}`, GRI, g) + kt(xb + (D.W / 2 - xb) * t, y2 + (y3 - y2) * t, wb * (1 - t * .25), T[0], 'var(--c)', 1, Math.min(17 * k, r * .4)); }
  if (t > .9) { const q = Math.floor(top0 / M), kl = top0 % M; s += yt(D.W / 2, y4, `${top ? R.join(' + ') + ' = ' : ''}${top0} = ${q ? `${q} · ${M} + ` : ''}${kl}`, Math.min(16 * k, r * .42, D.W / 17), '', (t - .9) * 10); }
  return s;
};
/* Oyna: rakam kartları a ve b sürgüleriyle dolar */
const KH = [() => ({ m: 9, r: 0 }), () => ({ m: 4, r: int(1, 3) }), () => ({ m: pick([15, 6]), r: 0 }), () => ({ m: pick([12, 45, 30]), r: 0 }), () => ({ m: pick([12, 15, 45]), r: int(2, 9) })], khS = (h, v) => +h.k.replace('a', Math.round(v[0])).replace('b', Math.round(v[1]));
L.durak({ g: 10, t: 'say', id: 'g10-kalan', ic: '÷', ad: 'Bölünebilme ve Kalan', konu: 'Bölmeden kalanı bulma', kod: 'MAT.10.3.3',
  hatirla: ['<b>3 ve 9:</b> rakamlar toplamı. <b>4:</b> son iki, <b>8:</b> son üç basamak. <b>2, 5, 10:</b> son rakam.', '12, 15, 45 gibi bölenleri <b>aralarında asal</b> iki çarpana ayır: 45 için 5 ve 9.', 'Toplamın ve çarpımın kalanı, <b>kalanların</b> toplamından ve çarpımından bulunur.'],
  goster: { x: [0, 1], y: [0, 1], p: [{ ad: 'Bölen', sec: BLE.map(String), v: 0 }, { ad: 'Ayır', min: 0, max: 100, v: 0, f: x => x < 5 ? 'bütün' : x > 95 ? 'ayrı' : num(Math.round(x)) + '%' }, { ad: 'Sayı', sec: SYL.map(String), v: 0 }], ciz: kalC,
    yazi: ([m, u, n]) => { const M = BLE[Math.round(m)], S = SYL[Math.round(n)]; return `<b>${S}, bölen ${M}</b><small>${u > 95 ? `kalan ${S % M}` : u < 5 ? KURAL[M] : 'gri parça tam bölünür'}</small>`; },
    adim: [{ v: [0, 0, 0], s: '7358\'in 9\'a bölümünden kalanı <b>bölme yapmadan</b> bulalım. Sayıyı basamaklarına ayır.' }, { v: [0, 100, 0], ms: 2800, s: '1000 = 999 + 1, 100 = 99 + 1, 10 = 9 + 1. Gri parçalar 9\'un katı: <b>kalanı etkilemez</b>.' }, { v: [0, 100, 0], ms: 0, s: 'Geriye <b>rakamlar</b> kalır: 7 + 3 + 5 + 8 = 23. Kalan 5. 3 ile bölerken de aynı yol.' }, { b: [2, 0, 0], v: [2, 100, 0], ms: 2400, s: '100, 4\'ün katı. Yalnız <b>son iki basamak</b> kalır: 58\'in 4\'e bölümünden kalan 2.' }, { b: [3, 0, 0], v: [3, 100, 0], ms: 2400, s: '1000, 8\'in katı. <b>Son üç basamağa</b> bak: 358\'in 8\'e bölümünden kalan 6.' }, { b: [4, 0, 2], v: [4, 100, 2], ms: 2200, s: '10; 2, 5 ve 10\'un katı: <b>son rakam</b> yeter. 8145 hem 5\'e hem 9\'a bölünür. 5 ile 9 aralarında asal: <b>45\'e de bölünür</b>.' }] },
  oyna: { p: [{ ad: 'a', oku: 'a rakamı', min: 0, max: 9, v: 0 }, { ad: 'b', oku: 'b rakamı', min: 0, max: 9, v: 0 }], v0: [0, 0], dene: 1, soru: h => h.r ? `Sayının <b>${h.m} ile bölümünden kalan ${h.r}</b> olsun.` : `Sayı <b>${h.m} ile tam</b> bölünsün.`, yazi: (v, h) => `<b>${khS(h, v)}</b>`,
    ciz: (v, h, D) => { const k = D.yz, w = Math.min(64 * k, (D.W - 40 * k) / 4 - 8 * k), hh = w * 1.3, x0 = D.W / 2 - (4 * w + 24 * k) / 2, y = Math.max(56 * k, (D.H - hh) / 2); return [...h.k].map((r, i) => { const b = r === 'a' || r === 'b', x = x0 + i * (w + 8 * k), d = b ? Math.round(v[r === 'a' ? 0 : 1]) : r, c = b ? PB : 'var(--c)'; return `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(hh)}" rx="${f1(12 * k)}" style="fill:${c};fill-opacity:.14;stroke:${c};stroke-width:2.4"/><text x="${f1(x + w / 2)}" y="${f1(y + hh / 2)}" class="lsT b" text-anchor="middle" dominant-baseline="central" style="font-size:${f1(w * .62)}px${b ? `;fill:${PB}` : ''}">${d}</text>` + (b ? yz(x + w / 2, y + hh + 14 * k, r, 'b hal', PB) : ''); }).join(''); },
    ok: (v, h) => khS(h, v) % h.m === h.r, coz: h => range(0, 9).flatMap(a => range(0, 9).map(b => [a, b])).find(v => khS(h, v) % h.m === h.r), hedef: i => ara(() => { const h = KH[i](), k = pick(['1a2b', '3a5b', '7a1b', '4a7b', '6a3b', '8a4b', '2ab6', '5ab4', '9ab2']); h.k = h.m === 30 || h.m === 45 || h.m === 15 ? pick(['1a2b', '3a5b', '7a1b', '4a7b', '6a3b', '8a4b']) : k; const Z = range(0, 9).flatMap(a => range(0, 9).map(b => [a, b])).filter(v => khS(h, v) % h.m === h.r); return h.r < h.m && Z.length > 1 && khS(h, [0, 0]) % h.m !== h.r && h; }),
    neden: (v, h) => { const n = khS(h, v), P = BIL[h.m]; return `${P ? P.map(x => `${x} ile kalan ${n % x}`).join(', ') : `Kalan ${n % h.m}`}${P && h.r ? `, ${h.m} ile kalan ${n % h.m}` : ''}.`; }, tamam: (v, h) => `Doğru! ${khS(h, v)} = ${h.m} · ${Math.floor(khS(h, v) / h.m)}${h.r ? ` + ${h.r}` : ''}.` } },
  KLN, [['kalan', 'rakam', 'hangisi', 'kod', 'sifre'], ['kacDeger', 'bolme', 'islem', 'kart', 'eklenen'], ['iki', 'enBuyuk', 'onculu', 'kart', 'bolme']]);
L.test(10, 'say', 'Sayılar');
})();
