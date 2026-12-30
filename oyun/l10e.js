/* KRC Oyunlarım — 10. sınıf, Nicelikler ve Değişimler (2): Rasyonel Fonksiyon, Ters Fonksiyon, Denklem ve Eşitsizlik. Durakların biçimi lise.js'in başında anlatılır */
(function () {
'use strict';
const O = window.KRCOyun, U = O.U, L = O.lise, { int, pick, shuf, take, range, sum, num, par, ek, f1 } = U, { B, ara, bas, KISI } = O.lgs, { X, RK, yv, im, fx, kat, sek, arl, nb, esz } = L, { onc6, YOK, TR, PB, MV, ks, K2, kkS, kar, karA, kko, karK, kkoK, ayr, tamS, I_, nkt, pn, fv, ic, yon, tamC } = L.k10;
const DUZ = x => x, is = () => pick([-1, 1]), gx = s => fx('g', s), ff = s => fx('f', s), tf = s => nb(`<var>f</var><sup>−1</sup>(${X}) = ${s}`), tfv = x => nb(`<var>f</var><sup>−1</sup>(${num(x)})`);
/* a/(x − r) + k */
const ras = (a, r, k) => { a = yv(a); r = yv(r); k = yv(k); return !a ? num(k) : ks(num(Math.abs(a)), ic(r), a < 0) + (k ? im(k) : ''); }, rasK = s => gx(ras(...s.split('|').map(Number))), rasD = (a, r, k, x) => Math.abs(x - r) < 1e-9 ? NaN : a / (x - r) + k, haric = k => nb(`ℝ − {${num(k)}}`);
/* hiperbolün iki kolu */
const hip = (D, a, r, k, c, s) => !a ? D.egri(() => k, c, s) : D.egri(x => a / (x - r) + k, c, s, -999, r - 2 / D.g) + D.egri(x => a / (x - r) + k, c, s, r + 2 / D.g, 999);
Object.assign(L.k10, { ras, rasK, haric });

/* ================= Rasyonel Fonksiyon ================= */
const RSY = {
  deger: { gun: 1, yap() {
    const [a, r, k, h] = ara(() => { const a = is() * pick([4, 6, 8, 10, 12, 15, 18, 20, 24]), r = is() * int(1, 7), k = is() * int(1, 9), h = is() * int(2, 6); return a % h === 0 && Math.abs(a / h) > 1 && a / h + k && [a, r, k, h]; }), x = r + h, c = a / h + k;
    return { s: '', so: `${gx(ras(a, r, k))} fonksiyonu için ${fv('g', x)} kaçtır?`, c, D: tamS(c, [-a / h + k, a / h - k, a / h, a * h + k, (a + k) / h, c + 1, c - 1, -c]), eksi: 1, sifir: 1, sah: YOK,
      sok: [`${gx(ras(a, r, k))}`, `x = ${num(x)} iken değer.`, 'Önce paydayı hesapla, sonra böl; en son dışarıdaki sayıyı kat.'], why: `Payda ${num(x)}${im(-r)} = ${num(h)}. ${num(a)}/${par(h)} = ${num(a / h)}; ${num(a / h)}${im(k)} = ${B(num(c))}.`, d: { a, r, k, h } };
  } },
  tanim: { gun: 1, yap() {
    const [a, r, k] = ara(() => { const a = is() * int(1, 9), r = is() * int(1, 9), k = is() * int(1, 9); return Math.abs(r) !== Math.abs(k) && Math.abs(a) !== Math.abs(r) && Math.abs(a) !== Math.abs(k) && [a, r, k]; }), t = pick([0, 1]), c = t ? k : r;
    return { s: '', so: t ? `${gx(ras(a, r, k))} fonksiyonunun görüntü kümesi hangisidir?` : `${gx(ras(a, r, k))} fonksiyonunun en geniş tanım kümesi hangisidir?`, c, D: tamS(c, [t ? r : k, -c, t ? -r : -k, a, 0]), eksi: 1, sifir: 1, f: haric, sah: YOK,
      sok: [`Paydanın içi ${duzI(r)}, dışında ${num(k)}.`, t ? 'g(x)\'in <b>alamadığı</b> değer.' : 'x\'in <b>alamadığı</b> değer.', t ? 'Payı 0 olmayan bir kesir 0 olabilir mi? Kesir 0 olamazsa g(x) hangi değeri alamaz?' : 'Payda 0 olamaz.'], why: t ? `Kesir hiçbir x için 0 olmaz; bu yüzden g(x), ${num(k)}${ek(k, 'e')} eşit olamaz: ${B(haric(k))}.` : `Payda ${X} = ${num(r)} iken 0 olur: ${B(haric(r))}.`, d: { a, r, k, t } };
  } },
  kaydir: { gun: 1, yap() {
    const [a, r, k] = ara(() => { const a = pick([1, 2, 3, 5, -1, -2, -4]), r = is() * int(1, 7), k = is() * int(1, 7); return Math.abs(r) !== Math.abs(k) && [a, r, k]; }), c = [a, r, k].join('|');
    return { s: '', so: `${ff(ras(a, 0, 0))} fonksiyonunun grafiği ${yon(r, k)} öteleniyor. Oluşan grafik hangi fonksiyonundur?`, c, D: ayr(c, [[a, -r, k], [a, r, -k], [a, k, r], [a, -r, -k]]), f: rasK, sah: YOK,
      sok: [`${ras(a, 0, 0)}; ${yon(r, k)}.`, 'Yeni kural.', 'Sağa öteleme paydadaki x\'ten çıkarma, yukarı öteleme kesrin dışında toplama olur.'], why: `Paydaya ${ic(r)} yazılır, kesrin dışına ${k > 0 ? '+' : '−'} ${Math.abs(k)} eklenir: ${B(rasK(c))}.`, d: { a, r, k } };
  } },
  oku: { gun: 2, yap() {
    const [a, r, k] = ara(() => { const a = pick([1, 2, 2, -1, -2, 4, -4]), r = is() * int(1, 4), k = is() * int(1, 3); return Math.abs(r) !== Math.abs(k) && [a, r, k]; }), c = [a, r, k].join('|');
    return { s: '', so: 'Grafiği verilen fonksiyon hangisidir?', c, D: [[a, -r, k], [a, r, -k], [-a, r, k], [a, k, r]].map(x => x.join('|')), f: rasK, sah: sek({ x: [-7, 7], y: [-5, 5], h: 180 }, D => D.zemin() + D.cizgi([[r, -6], [r, 6]], MV, 'n') + D.cizgi([[-9, k], [9, k]], MV, 'n') + hip(D, a, r, k, RK.ana)),
      sok: [`Grafik x = ${num(r)} ve y = ${num(k)} doğrularına yaklaşıyor.`, 'Grafiğin kuralı.', `Dikey kesik çizgi paydayı, yatay kesik çizgi dışarıdaki sayıyı verir. Kollar sağ üst${a > 0 ? '' : 'te değil, sağ alt'} yanda: a ${a > 0 ? 'pozitif' : 'negatif'}.`], why: `Payda ${X} = ${num(r)} iken 0; dışarıda ${num(k)}. 1 birim sağda değer ${num(k + a)}: a = ${num(a)}. ${B(rasK(c))}`, d: { a, r, k } };
  } },
  orant: { gun: 1, yap() {
    const [ad, u, so] = pick([['işçi', 'gün', (a, b, c) => `${a} işçinin ${b} günde bitirdiği işi, aynı hızla çalışan ${c} işçi kaç günde bitirir?`], ['musluk', 'saat', (a, b, c) => `Özdeş ${a} musluk bir havuzu ${b} saatte dolduruyor. ${c} musluk aynı havuzu kaç saatte doldurur?`], ['hız', 'saat', (a, b, c) => `Bir trenin saatte ${a * 10} km hızla ${b} saatte aldığı yol, saatte ${c * 10} km hızla kaç saat sürer?`], ['kişi', 'gün', (a, b, c) => `Bir kamptaki yiyecek ${a} kişiye ${b} gün yetiyor. Aynı yiyecek ${c} kişiye kaç gün yeter?`]]), [a, b, c] = ara(() => { const a = int(3, 12), b = int(4, 15), c = int(2, 18); return a !== c && a * b % c === 0 && a * b / c > 1 && a * b / c !== b && b * c / a !== a * b / c && [a, b, c]; }), z = a * b / c;
    return { s: '', so: so(a, b, c), c: z, D: tamC(z, [b * c / a, b + (a - c), b - (a - c), z + 1, z - 1, z + 2, a * b, z * 2].filter(Number.isInteger)), f: v => `${v} ${u}`, sah: YOK,
      sok: [`${a}${ad === 'hız' ? '0 km/sa' : ' ' + ad} için ${b} ${u}.`, `${c}${ad === 'hız' ? '0 km/sa' : ' ' + ad} için süre.`, `${bas(ad)} artınca süre azalır: çarpımları hep aynı kalır. y = k/x.`], why: `Çarpım sabit: ${a} · ${b} = ${a * b}. ${a * b}/${c} = ${B(`${z} ${u}`)}.`, d: { ad, a, b, c } };
  } },
  ifade: { gun: 1, yap() {
    const a = is() * int(1, 9), r = is() * int(1, 9), C = `${arl(I_('(', r, 'inf', ')'))} aralığında ${a > 0 ? 'azalandır' : 'artandır'}.`, D = [`${arl(I_('(', r, 'inf', ')'))} aralığında ${a > 0 ? 'artandır' : 'azalandır'}.`, `${X} = ${num(r)} için değeri 0'dır.`, 'Bütün tanım kümesinde pozitiftir.', `Tanım kümesi ${haric(-r)} kümesidir.`];
    return { s: '', so: `${gx(ras(a, r, 0))} fonksiyonu için hangisi <u>doğrudur</u>?`, c: C, D: take(D, 3), f: DUZ, cls: 'bir', sah: YOK,
      sok: [`Pay ${num(a)}, payda ${duzI(r)}.`, 'Doğru olan cümle.', `Payda ${num(r)}${ek(r, 'den')} büyük x'lerde pozitiftir ve büyür. Kesir nasıl değişir?`], why: `${X} &gt; ${num(r)} iken x arttıkça payda büyür, kesrin mutlak değeri küçülür${a < 0 ? '; kesir negatif olduğu için değeri artar' : ''}. ${B(C)}`, d: { a, r } };
  } },
  sirala: { gun: 1, yap() {
    const T = { '0|1': .4, '1|inf': 2.5 }, z = pick(Object.keys(T)), v = T[z], E = { a: [X, v], b: [X + K2, v * v], c: [ks('1', X), 1 / v], d: [kkS(X), Math.sqrt(v)] }, t = pick([1, -1]), c = Object.keys(E).reduce((p, k) => t * E[k][1] > t * E[p][1] ? k : p);
    return { s: '', so: `${nb(z === '0|1' ? `0 &lt; ${X} &lt; 1` : `${X} &gt; 1`)} ise hangisi <u>en ${t > 0 ? 'büyüktür' : 'küçüktür'}</u>?`, c, D: Object.keys(E).filter(k => k !== c), f: k => E[k][0], sah: YOK,
      sok: [z === '0|1' ? 'x, 0 ile 1 arasında.' : 'x, 1\'den büyük.', `En ${t > 0 ? 'büyük' : 'küçük'} ifade.`, `Bir örnek seç: x = ${z === '0|1' ? '1/4' : '4'} için dört ifadeyi hesapla, sonra başka bir değerle doğrula.`], why: `Örneğin x = ${z === '0|1' ? '1/4 için x = 1/4, x² = 1/16, 1/x = 4, √x = 1/2' : '4 için x = 4, x² = 16, 1/x = 1/4, √x = 2'}. En ${t > 0 ? 'büyük' : 'küçük'} ${B(E[c][0])}.`, d: { z, t } };
  } },
  coz: { gun: 1, yap() {
    const [a, r, k, h] = ara(() => { const a = is() * pick([6, 8, 10, 12, 14, 15, 18, 20, 24]), r = is() * int(1, 7), k = is() * int(1, 9), h = is() * int(2, 7); return a % h === 0 && a / h + k && h !== a / h && [a, r, k, h]; }), m = a / h + k, c = r + h;
    return { s: '', so: `${nb(`${ras(a, r, k)} = ${num(m)}`)} ise ${X} kaçtır?`, c, D: tamS(c, [h, h - r, -h + r, a / h + r, c + 1, c - 1, c + 2, m]), eksi: 1, sifir: 1, sah: YOK,
      sok: [`Kesir ile ${num(k)} toplanınca ${num(m)} oluyor.`, 'x\'in değeri.', 'Önce kesrin değerini bul. Sonra pay hangi sayıya bölünürse bu değer çıkar?'], why: `Kesir ${num(m)}${im(-k)} = ${num(a / h)}. Payda ${num(a)}/${par(a / h)} = ${num(h)}: ${ic(r)} = ${num(h)}, ${B(`x = ${num(c)}`)}.`, d: { a, r, k, h } };
  } },
  yaklas: { gun: 1, yap() {
    const [a, d] = pick([[1, 50], [1, 100], [2, 50], [3, 100], [5, 20], [4, 25], [1, 200], [6, 10], [10, 10], [2, 25]]), c = a * d + 1, y = 1 / d;
    return { s: '', so: `${nb(`${ks(a, X)} &lt; ${num(y, 3)}`)} koşulunu sağlayan <u>en küçük</u> pozitif tam sayı <var>x</var> kaçtır?`, c, D: tamC(c, [c - 1, d, d + 1, c + 1, a * d * 10, c - 2, 10 * a + 1]), sah: YOK,
      sok: [`${a}/x, ${num(y, 3)}${ek3(y)} küçük olmalı.`, 'En küçük x.', `x büyüdükçe ${a}/x küçülür. Eşitliği sağlayan x\'i bul, bir fazlasını düşün.`], why: `${a}/x = ${num(y, 3)} iken x = ${a * d}. Kesir küçülsün diye x bundan büyük olmalı: ${B(c)}.`, d: { a, d } };
  } },
  alan: { gun: 2, yap() {
    const [a, p] = ara(() => { const a = pick([4, 6, 8, 10, 12]), p = int(1, 6); return a / p <= 6 && a / p >= 1 && (a / p) % .5 === 0 && a / p !== p && [a, p]; }), t = pick([0, 1]), q2 = a / p;
    return { s: `Eğri ${ff(ks(t ? '<var>a</var>' : num(a), X))} fonksiyonunun grafiğidir.`, so: t ? `Boyalı dikdörtgenin alanı ${num(a)} ise <var>a</var> kaçtır?` : 'Boyalı dikdörtgenin alanı kaç birimkaredir?', c: a, D: tamC(a, [2 * a, a / 2, p + q2, a + 2, a - 2, a + 4, p * p, a + p].filter(Number.isInteger)), sah: sek({ x: [-1.2, 8.8], y: [-1, 7], h: 190 }, D => D.zemin({ sayi: false }) + D.cok([[0, 0], [p, 0], [p, q2], [0, q2]], PB, .25) + D.egri(x => a / x, RK.ana, '', a / 7.5, 9) + D.nokta(p, q2, PB) + D.yaz(p, 0, t ? 'p' : num(p), '', 0, 13, 'b') + D.yaz(8.2, a / 8.2, 'f', RK.ana, 0, -13, 'b')),
      sok: ['Dikdörtgenin bir köşesi eğrinin üstünde.', t ? 'a sayısı.' : 'Dikdörtgenin alanı.', 'Köşenin yüksekliği f(p) = a/p\'dir. Alan en ile boyun çarpımı.'], why: t ? `Alan p · a/p = a: ${B(`a = ${num(a)}`)}. Köşe eğri üzerinde nereye kayarsa kaysın alan değişmez.` : `Boy ${num(a)}/${num(p)} = ${num(q2)}; alan ${num(p)} · ${num(q2)} = ${B(num(a))}.`, d: { a, p, t } };
  } },
  problem: { yap() {
    const [T0, a, b, w] = ara(() => { const T0 = 100 * int(12, 60), a = int(8, 30), b = a + int(2, 20); return T0 % a === 0 && T0 % b === 0 && [T0, a, b, pick([0, 1, 2])]; }), c = T0 / a - T0 / b, [s, u] = [[`Kirası ${num(T0)} TL olan bir otobüsün ücreti, geziye katılanlar arasında eşit paylaşılıyor. Katılan sayısı ${a} yerine ${b} olursa kişi başı ücret kaç TL <u>azalır</u>?`, 'TL'], [`Bir okul ${num(T0)} fidanı sınıflara eşit paylaştırıyor. Sınıf sayısı ${a} yerine ${b} olsaydı bir sınıfa kaç fidan <u>daha az</u> düşerdi?`, 'fidan'], [`${num(T0)} m² boyanacak yüzey işçilere eşit paylaştırılıyor. İşçi sayısı ${a} yerine ${b} olursa bir işçiye düşen alan kaç m² <u>azalır</u>?`, 'm²']][w];
    return { s: '', so: s, c, D: tamC(c, [T0 / a, T0 / b, b - a, T0 / (b - a), c + 10, c - 10, c * 2, c + 5].filter(Number.isInteger)), f: x => `${num(x)} ${u}`, sah: YOK,
      sok: [`Paylaşılan ${num(T0)}; paylaşan ${a} ya da ${b}.`, 'İki durumdaki payların farkı.', 'Pay = toplam/kişi sayısı: ters orantılıdır. Kişi sayılarının farkına bölmek yanıltır.'], why: `${num(T0)}/${a} = ${num(T0 / a)}, ${num(T0)}/${b} = ${num(T0 / b)}. Fark ${B(`${num(c)} ${u}`)}.`, d: { T0, a, b, w } };
  } },
  kesisim: { gun: 1, yap() {
    const m = pick([1, 1, 2, 3, 4, 5]), n = int(2, 9), a = m * n * n, t = m > 1 ? pick([0, 1]) : 0, c = t ? m * n : n;
    return { s: '', so: `${ff(ks(num(a), X))} fonksiyonunun grafiği ile ${nb(`<var>y</var> = ${kat(m, X)}`)} doğrusu, birinci bölgede bir noktada kesişiyor. Bu noktanın ${t ? 'y' : 'x'} koordinatı kaçtır?`, c, D: tamC(c, [t ? n : a, a / m, m * n, n + 1, n - 1, n * n, 2 * n, c + 2, a / 2].filter(Number.isInteger)), sah: YOK,
      sok: [`${num(a)}/x ile ${m > 1 ? m : ''}x eşitlenecek.`, `Kesişme noktasının ${t ? 'y' : 'x'}'i.`, 'Eşitliğin iki yanını x ile çarp: x² kaç? Birinci bölgede x pozitiftir.'], why: `${num(a)}/x = ${kat(m, X)} ise ${kat(m, X + K2)} = ${num(a)}${m > 1 ? `, ${X}${K2} = ${n * n}` : ''}: ${X} = ${t ? n : B(n)}.${t ? ` ${m} · ${n} = ${B(c)}.` : ''}`, d: { m, n, t } };
  } },
  onculu: { yap() {
    const [a, r, k] = ara(() => { const a = is() * int(1, 6), r = is() * int(1, 7), k = is() * int(1, 7); return Math.abs(r) !== Math.abs(k) && [a, r, k]; });
    return onc6([[[`Tanım kümesi ${haric(r)} kümesidir.`, 1], [`Tanım kümesi ${haric(k)} kümesidir.`, 0]], [[`Görüntü kümesinde ${num(k)} yoktur.`, 1], [`Görüntü kümesinde ${num(-k)} yoktur.`, 0]], [['Bire birdir.', 1], ['Çift fonksiyondur.', 0]], [[`${arl(I_('(', '-inf', r, ')'))} aralığında ${a > 0 ? 'azalandır' : 'artandır'}.`, 1], [`${arl(I_('(', '-inf', r, ')'))} aralığında ${a > 0 ? 'artandır' : 'azalandır'}.`, 0]]], `${gx(ras(a, r, k))} fonksiyonu için`, '', { sok: [`a = ${num(a)}; x = ${num(r)} ve y = ${num(k)} doğruları.`, 'Doğru olan ifadeler.', `Grafiği iki kesik çizgiye göre çiz: kollar ${a > 0 ? 'sağ üstte ve sol altta' : 'sol üstte ve sağ altta'}.`] });
  } }
};
function duzI(r) { return `x ${r > 0 ? '−' : '+'} ${Math.abs(r)}`; } function ek3(y) { return { '0.02': '\'den', '0.01': '\'den', '0.05': '\'ten', '0.04': '\'ten', '0.005': '\'ten', '0.1': '\'den' }[String(yv(y, 4))] || '\'den'; }
const va = '<var>a</var>', vr = '<var>r</var>', vk = '<var>k</var>', gri = (h, s) => `<span style="color:var(--soft)">${fx(h, s)}</span><br>`, RP = [{ ad: va, oku: 'a sayısı', min: -4, max: 4, v: 1 }, { ad: vr, oku: 'r sayısı, sağa sola öteleme', min: -3, max: 3, v: 0 }, { ad: vk, oku: 'k sayısı, yukarı aşağı öteleme', min: -3, max: 3, v: 0 }];
L.durak({ g: 10, t: 'nic', id: 'g10-birbolu', ic: '1/<var>x</var>', ad: 'Rasyonel Fonksiyon', konu: 'g(x) = a/(x − r) + k, ters orantı', kod: 'MAT.10.4.4',
  hatirla: ['Payda <b>0 olamaz</b>: a/(x − r) için x ≠ r.', 'Grafik <b>x = r</b> ve <b>y = k</b> doğrularına yaklaşır, onlara hiç değmez.', 'a &gt; 0 ise iki parçada da azalan, a &lt; 0 ise iki parçada da artan. <b>x · y = a</b> ters orantıdır.'],
  goster: { x: [-5.6, 6.4], y: [-4.8, 6.4], p: RP.map(p => ({ ...p })),
    ciz: ([a, r, k], D) => { const o = Math.abs(r) > .01 || Math.abs(k) > .01 || Math.abs(a - 1) > .01; return D.zemin() + (o ? hip(D, 1, 0, 0, RK.gri, 'n') : '') + (Math.abs(a) > .05 ? D.cok([[r, k], [r + 2, k], [r + 2, k + a / 2], [r, k + a / 2]], PB, .22) : '') + D.cizgi([[r, D.alt], [r, D.ust]], MV, 'n') + D.cizgi([[D.sol, k], [D.sag, k]], MV, 'n') + hip(D, Math.abs(a) > .05 ? a : 0, r, k, RK.ana) + (Math.abs(a) > .05 ? D.nokta(r + 2, k + a / 2, PB) : ''); },
    yazi: ([a, r, k]) => gri('f', ks('1', X)) + `<b>${gx(ras(a, r, k))}</b>` + (Math.abs(a) > .05 ? `<small>dikdörtgenin alanı ${num(yv(Math.abs(a), 1))}</small>` : '<small>sabit fonksiyon</small>'),
    adim: [{ v: [1, 0, 0], s: '<b>1/x:</b> x büyüdükçe değer küçülür: 1, 1/2, 1/4… 0\'a yaklaşır ama <b>hiç 0 olmaz</b>.' }, { v: [1, 0, 0], ms: 0, s: 'x = 0 için tanımsız: grafik iki parça. Her parçada <b>azalan</b> ama bütünde değil: f(−1) = −1, f(1) = 1.' }, { v: [4, 0, 0], s: '<b>a = 4:</b> her noktada x · y = 4, yani <b>ters orantı</b>. Boyalı dikdörtgenin alanı hep 4.' }, { v: [-2, 0, 0], s: '<b>a = −2:</b> x eksenine göre yansır; iki parçada da <b>artan</b> olur.' }, { v: [2, 3, 0], s: '<b>r = 3:</b> payda x = 3\'te 0 olur. Grafik x = 3 doğrusuna yaklaşır; tanım kümesi ℝ − {3}.' }, { v: [2, 3, 1], s: '<b>k = 1:</b> bu kez y = 1 doğrusuna yaklaşır. Görüntü kümesi ℝ − {1}.' }] },
  oyna: { x: [-6, 6], y: [-5.4, 5.8], p: RP.map(p => ({ ...p })), v0: [1, 0, 0], soru: 'Grafiğini, kesik çizgili <b>mavi grafiğin</b> üstüne getir.', tamam: (v, h) => `Tamam! ${gx(ras(h.a, h.r, h.k))}`,
    hedef: i => ({ a: [1, pick([-1, 3, -3]), pick([2, -2]), pick([4, -4, -1]), pick([-2, 3, -3])][i], r: i === 1 ? 0 : is() * int(1, 3), k: i === 0 ? 0 : i === 1 ? is() * int(1, 2) : is() * int(1, 3) }), ok: ([a, r, k], h) => a === h.a && r === h.r && k === h.k, coz: h => [h.a, h.r, h.k],
    ciz: ([a, r, k], h, D) => D.zemin() + D.cizgi([[r, D.alt], [r, D.ust]], RK.acik, 'n') + D.cizgi([[D.sol, k], [D.sag, k]], RK.acik, 'n') + hip(D, a, r, k, RK.ana) + hip(D, h.a, h.r, h.k, RK.mavi, 'h'), yazi: ([a, r, k]) => `<b>${gx(ras(a, r, k))}</b>` } },
  RSY, [['tanim', 'oku', 'kaydir', 'deger', 'orant'], ['coz', 'ifade', 'sirala', 'alan', 'tanim'], ['problem', 'yaklas', 'onculu', 'kesisim', 'coz']]);

/* ================= Ters Fonksiyon ================= */
/* (x + b)/a yazılışı */
const bol = (b, a) => a === 1 ? L.dog(1, b) : ks(X + im(b), num(a)), TRS = {
  deger: { gun: 1, yap() {
    const [a, b, c] = ara(() => { const a = pick([2, 3, 4, 5, -2, -3]), b = is() * int(1, 9), c = is() * int(1, 9); return a * c + b && a * c + b !== c && [a, b, c]; }), m = a * c + b;
    return { s: '', so: `${ff(L.dog(a, b))} ise ${tfv(m)} kaçtır?`, c, D: tamS(c, [a * m + b, m - b, (m + b) / a, -c, c + 1, c - 1, c + 2, a + b]), eksi: 1, sah: YOK,
      sok: [`${ff(L.dog(a, b))}`, `Görüntüsü ${num(m)} olan x.`, `f(x) = ${num(m)} denklemini çöz.`], why: `${L.dog(a, b)} = ${num(m)}: ${kat(a, X)} = ${num(m - b)}, ${X} = ${B(num(c))}.`, d: { a, b, c } };
  } },
  kural: { gun: 1, yap() {
    const [a, b] = ara(() => { const a = pick([2, 3, 4, 5, 7]), b = is() * int(1, 9); return b % a && [a, b]; }), f = s => { const [t, b, a] = s.split('|').map(Number); return tf(t ? L.dog(a, b) : bol(b, a)); }, c = `0|${-b}|${a}`;
    return { s: '', so: `${ff(L.dog(a, b))} fonksiyonunun tersi hangisidir?`, c, D: [`0|${b}|${a}`, `1|${-b}|${a}`, `0|${-a}|${Math.abs(b) === 1 ? a + 1 : Math.abs(b)}`, `1|${b}|${-a}`], f, sah: YOK,
      sok: [`Önce ${a} ile çarpılıyor, sonra ${num(Math.abs(b))} ${b > 0 ? 'ekleniyor' : 'çıkarılıyor'}.`, 'Ters fonksiyonun kuralı.', 'İşlemleri sondan başa ve tersleriyle yap.'], why: `Önce ${b > 0 ? `${b} çıkarılır` : `${-b} eklenir`}, sonra ${a}${ek(a, 'e')} bölünür: ${B(f(c))}.`, d: { a, b } };
  } },
  nokta: { gun: 1, yap() {
    const [x, y] = ara(() => { const x = is() * int(1, 9), y = is() * int(1, 9); return Math.abs(x) !== Math.abs(y) && [x, y]; }), t = pick([0, 1]), c = `${y}|${x}`;
    return { s: '', so: t ? `Bire bir ve örten <var>f</var> fonksiyonunun grafiği ${nkt([x, y])} noktasından geçiyor. ${nb('<var>f</var><sup>−1</sup>')} fonksiyonunun grafiği hangi noktadan geçer?` : `${nkt([x, y])} noktasının ${nb(`<var>y</var> = ${X}`)} doğrusuna göre simetriği hangisidir?`, c, D: ayr(c, [[x, y], [-x, y], [x, -y], [-y, -x], [-x, -y]]).filter(z => z !== c), f: pn, sah: YOK,
      sok: [`Nokta ${nkt([x, y])}.`, t ? 'Tersin grafiğindeki nokta.' : 'Simetrik nokta.', t ? `f(${num(x)}) = ${num(y)} ise ters fonksiyon ${num(y)}${ek(y, 'i')} hangi sayıya götürür?` : 'y = x doğrusuna göre yansımada koordinatlar yer değiştirir.'], why: `${t ? `f(${num(x)}) = ${num(y)} ise ${tfv(y)} = ${num(x)}` : 'Koordinatlar yer değiştirir'}: ${B(nkt([y, x]))}.`, d: { x, y, t } };
  } },
  karesel: { gun: 1, yap() {
    const [r, k] = ara(() => { const r = is() * int(1, 7), k = is() * int(1, 9); return Math.abs(r) !== Math.abs(k) && [r, k]; }), c = `1|${k}|${r}`, f = s => tf(kko(...s.split('|').map(Number)));
    return { s: `<var>f</var>: ${arl(I_('[', r, 'inf', ')'))} → ${arl(I_('[', k, 'inf', ')'))}, ${ff(kar(1, r, k))}`, so: 'fonksiyonunun tersi hangisidir?', c, D: ayr(c, [[1, -k, r], [1, r, k], [1, k, -r], [1, -k, -r], [-1, k, r]]), f, sah: YOK,
      sok: [`Tanım kümesi ${arl(I_('[', r, 'inf', ')'))}: parantezin içi negatif değil.`, 'Ters fonksiyonun kuralı.', `y = ${kar(1, r, k)} eşitliğinde önce ${num(k)}${ek(k, 'i')} geçir, karekök al, sonra x\'i yalnız bırak.`], why: `${ic(r)} = ${kkS('<var>y</var>' + im(-k))}, ${X} = ${kkS('<var>y</var>' + im(-k))}${im(r)}. Harfleri değiştir: ${B(f(c))}.`, d: { r, k } };
  } },
  karekok: { gun: 1, yap() {
    const [r, k] = ara(() => { const r = is() * int(1, 9), k = is() * int(1, 7); return Math.abs(r) !== Math.abs(k) && [r, k]; }), c = `1|${k}|${r}`, f = s => tf(kar(...s.split('|').map(Number)));
    return { s: '', so: `${ff(kko(1, r, k))} fonksiyonunun tersinin kuralı hangisidir? ${nb(`(${X} ≥ ${num(k)})`)}`, c, D: ayr(c, [[1, -k, r], [1, r, k], [1, k, -r], [1, -k, -r]]), f, sah: YOK,
      sok: [`${ff(kko(1, r, k))}`, 'Ters fonksiyonun kuralı.', `Önce ${num(k)}${ek(k, 'i')} öteki yana geçir, sonra iki yanın karesini al.`], why: `<var>y</var>${im(-k)} = ${kkS(ic(r))}, (<var>y</var>${im(-k)})${K2} = ${ic(r)}, ${X} = (<var>y</var>${im(-k)})${K2}${im(r)}. Harfleri değiştir: ${B(f(c))}.`, d: { r, k } };
  } },
  rasyonel: { gun: 1, yap() {
    const [a, r, k] = ara(() => { const a = pick([1, 2, 3, 5, -2, -3]), r = is() * int(1, 7), k = is() * int(1, 7); return Math.abs(r) !== Math.abs(k) && [a, r, k]; }), c = `${a}|${k}|${r}`, f = s => tf(ras(...s.split('|').map(Number)));
    return { s: '', so: `${ff(ras(a, r, k))} fonksiyonunun tersi hangisidir?`, c, D: ayr(c, [[a, r, k], [a, -k, r], [a, k, -r], [a, -r, -k]]), f, sah: YOK,
      sok: [`${ff(ras(a, r, k))}`, 'Ters fonksiyonun kuralı.', `Önce ${num(k)}${ek(k, 'i')} geçir. Kesir ile payda, çarpımları ${num(a)} olan iki sayıdır: yer değiştirebilirler.`], why: `(<var>y</var>${im(-k)})(${ic(r)}) = ${num(a)}: ${ic(r)} = ${ks(num(Math.abs(a)), '<var>y</var>' + im(-k), a < 0)}. ${B(f(c))}`, d: { a, r, k } };
  } },
  kendisi: { gun: 1, yap() {
    const n = int(2, 9), F1 = { x: X, eksi: `−${X}`, fark: `${n} − ${X}`, bol: ks(num(n), X), ebol: ks(num(n), X, 1) }, F2 = { kat: `${n}${X}`, ek: `${X} + ${n}`, dog: `${n}${X} − 1`, rs: ks('1', X) + ` + ${n}`, yari: ks(X, num(n)), ter: `${n} − ${n}${X}` }, c = pick(Object.keys(F1)), D = take(Object.keys(F2), 3), T = { ...F1, ...F2 };
    return { s: '', so: 'Hangi fonksiyonun tersi <u>kendisidir</u>?', c, D, f: k => ff(T[k]), sah: YOK,
      sok: ['Dört kural.', 'Tersi kendisine eşit olan fonksiyon.', 'Bir sayı seç, kuralı iki kez üst üste uygula: başladığın sayıya dönüyor musun?'], why: `${B(ff(T[c]))}: kural iki kez uygulanınca x'e dönülür. Grafiği y = x doğrusuna göre simetriktir.`, d: { c, D, n } };
  } },
  kisit: { gun: 1, yap() {
    const [r, k] = ara(() => { const r = is() * int(1, 7), k = is() * int(1, 9); return r !== k && [r, k]; }), t = pick([0, 1]), m = int(1, 3), c = t ? I_('[', r, 'inf', ')') : I_('(', '-inf', r, ']'), D = [t ? I_('[', r - m, 'inf', ')') : I_('(', '-inf', r + m, ']'), I_('(', '-inf', 'inf', ')'), I_('[', r - 4, r + 4, ']'), t ? I_('(', '-inf', r + m, ']') : I_('[', r - m, 'inf', ')')];
    return { s: '', so: `${ff(kar(1, r, k))} fonksiyonu hangi aralıkta tanımlanırsa <u>bire bir</u> olur ve tersi bulunabilir?`, c, D: take(D, 3), f: arl, sah: YOK,
      sok: [`Tepe noktası ${nkt([r, k])}.`, 'f\'nin bire bir olduğu aralık.', 'Aralıkta tepenin iki yanından da nokta varsa aynı değer iki kez alınır.'], why: `Parabol ${X} = ${num(r)}${ek(r, 'de')} yön değiştirir. Yalnız bir yanı alınmalı: ${B(arl(c))}.`, d: { r, k, t, m } };
  } },
  grafik: { gun: 2, yap() {
    const [P, p] = ara(() => { const s = is(), P = [-5, -int(1, 3), int(1, 3), 5].map((x, i) => [x, 0]); let y = -s * 4; P.forEach((q2, i) => { if (i) y += s * int(1, 4); q2[1] = y; }); const N = []; for (let x = -5; x <= 5; x++) { const i = P.findIndex((q2, j) => j && x <= q2[0]), [a, b] = P[i - 1] || P[0], [c, d] = P[Math.max(1, i)], v = b + (d - b) * (x - a) / (c - a); if (Number.isInteger(yv(v, 6))) N.push([x, yv(v, 6)]); } const Q = N.filter(q2 => q2[0] !== q2[1] && q2[0] && Math.abs(q2[0]) < 6); return Math.abs(P[3][1]) < 5 && Q.length > 2 && [P, pick(Q)]; }), M = [P[0][1], P[3][1]];
    return { s: '', so: `Grafiğe göre ${tfv(p[1])} kaçtır?`, c: p[0], D: tamS(p[0], [p[1], -p[0], p[0] + 1, p[0] - 1, p[0] + 2, -p[1], p[0] - 2]), eksi: 1, sah: sek({ x: [-6.6, 6.6], y: [-5, 5], h: 180 }, D => D.zemin() + D.cizgi(P, RK.ana) + [P[0], P[3]].map(q2 => D.nokta(q2[0], q2[1], RK.ana)).join('')),
      sok: [`Görüntüsü ${num(p[1])} olan nokta aranıyor.`, 'Ters fonksiyonun değeri, yani x.', `Bu kez <b>y ekseninden</b> başla: ${num(p[1])}${ek(p[1], 'den')} yatay git, grafiğe değince x'i oku.`], why: `f(${num(p[0])}) = ${num(p[1])} olduğundan ${tfv(p[1])} = ${B(num(p[0]))}.`, d: { P, p, M } };
  } },
  tanimG: { gun: 1, yap() {
    const [a, b, x1, x2] = ara(() => { const a = pick([2, 3, -2, -3, 4]), b = is() * int(1, 7), x1 = int(-4, 1), x2 = x1 + int(2, 5); return a * x1 + b !== x1 && [a, b, x1, x2]; }), Y = [a * x1 + b, a * x2 + b].sort((p, q2) => p - q2), c = I_('[', Y[0], Y[1], ']');
    return { s: '', so: `Tanım kümesi ${arl(I_('[', x1, x2, ']'))} olan ${ff(L.dog(a, b))} fonksiyonunun <u>tersinin tanım kümesi</u> hangisidir?`, c, D: [I_('[', x1, x2, ']'), I_('[', Y[0] - b, Y[1] - b, ']'), I_('[', Y[0], Y[1] + Math.abs(a), ']'), I_('[', -Y[1], -Y[0], ']'), I_('[', x1 - b, x2 - b, ']')].filter((x, i, A) => x !== c && A.indexOf(x) === i), f: arl, sah: YOK,
      sok: [`f'nin tanım kümesi ${arl(I_('[', x1, x2, ']'))}.`, 'Tersin tanım kümesi.', 'Tersin tanım kümesi, f\'nin görüntü kümesidir. Uçların görüntülerini hesapla.'], why: `${fv('f', x1)} = ${num(a * x1 + b)}, ${fv('f', x2)} = ${num(a * x2 + b)}. Görüntü kümesi, tersin tanım kümesidir: ${B(arl(c))}.`, d: { a, b, x1, x2 } };
  } },
  katsayi: { gun: 1, yap() {
    const [a, b, n] = ara(() => { const a = pick([2, 3, 4, 5, -2, -3, -4]), b = is() * int(1, 9), n = is() * int(2, 7); return a * n + b && [a, b, n]; }), m = a * n + b;
    return { s: '', so: `${ff(`<var>a</var>${X}${im(b)}`)} ve ${nb(`<var>f</var><sup>−1</sup>(${num(m)}) = ${num(n)}`)} ise <var>a</var> kaçtır?`, c: a, D: tamS(a, [(m + b) / n, (n - b) / m, -a, a + 1, a - 1, m - b, 2 * a]).filter(x => x), eksi: 1, sah: YOK,
      sok: [`Tersi ${num(m)}${ek(m, 'i')} ${num(n)}${ek(n, 'e')} götürüyor.`, 'a katsayısı.', `f(${num(n)}) kaç olmalı? Kuralda yerine yaz.`], why: `f(${num(n)}) = ${num(m)}: ${num(n)}a${im(b)} = ${num(m)}, ${num(n)}a = ${num(m - b)}, ${B(`a = ${num(a)}`)}.`, d: { a, b, n } };
  } },
  kesisim: { gun: 1, yap() {
    const [a, n] = ara(() => { const a = pick([2, 3, 4, 5, -1, -2, -3]), n = is() * int(1, 9); return (1 - a) * n && [a, n]; }), b = n - a * n;
    return { s: '', so: `${ff(L.dog(a, b))} fonksiyonunun grafiği ile tersinin grafiği hangi noktada kesişir?`, c: `${n}|${n}`, D: ayr(`${n}|${n}`, [[-n, -n], [0, b], [b, 0], [n, -n], [b, b], [n + 1, n + 1]]), f: pn, sah: YOK,
      sok: [`${ff(L.dog(a, b))}`, 'İki grafiğin ortak noktası.', 'Grafikler y = x doğrusuna göre simetriktir. f, bu doğruyu nerede kesiyorsa tersi de orada keser.'], why: `${L.dog(a, b)} = ${X}: ${kat(a - 1, X)} = ${num(-b)}, ${X} = ${num(n)}. Nokta ${B(nkt([n, n]))}.`, d: { a, n } };
  } },
  problem: { yap() {
    const t = pick([0, 1, 2]); if (t === 0) { const c = 5 * int(-2, 20), F = 1.8 * c + 32; return { s: '', so: `Santigrat derece ${nb(`F = 1,8 · C + 32`)} kuralıyla fahrenhayta çevrilir. ${num(yv(F))} °F kaç °C'dir?`, c, D: tamS(c, [yv(1.8 * F + 32), F - 32, c + 5, c - 5, c + 10, c - 10, Math.round(F / 1.8)]), eksi: 1, sifir: 1, f: x => `${num(x)} °C`, sah: YOK, sok: [`Sonuç ${num(yv(F))} °F.`, 'Santigrat karşılığı.', 'Ters kuralı uygula: önce 32 çıkar, sonra 1,8\'e böl.'], why: `${num(yv(F))} − 32 = ${num(yv(F - 32))}; ${num(yv(F - 32))}/1,8 = ${B(`${num(c)} °C`)}.`, d: { t, c } }; }
    if (t === 1) { const a = pick([12, 15, 18, 20, 25]), b = pick([30, 40, 45, 50, 60]), c = int(4, 18); return { s: '', so: `Bir taksinin ücreti ${nb(`f(x) = ${a}x + ${b}`)} kuralıyla hesaplanıyor (x: kilometre). ${num(a * c + b)} TL ödeyen yolcu kaç kilometre gitmiştir?`, c, D: tamC(c, [Math.round((a * c + b) / a), c + 1, c - 1, c + 2, Math.round((a * c + 2 * b) / a), c + 3, c - 2]), f: x => `${x} km`, sah: YOK, sok: [`Ödenen ${num(a * c + b)} TL, açılış ${b} TL.`, 'Gidilen yol.', 'Ters fonksiyonun değeri isteniyor: önce açılış ücretini çıkar, sonra böl.'], why: `${num(a * c + b)} − ${b} = ${num(a * c)}; ${num(a * c)}/${a} = ${B(`${c} km`)}.`, d: { t, a, b, c } }; }
    const a = int(2, 9), b = int(3, 19), c = int(3, 14), k = pick(KISI)[0]; return { s: '', so: `${k} aklından bir sayı tutup ${a} ile çarpıyor, sonuca ${b} ekliyor ve ${a * c + b} buluyor. Tuttuğu sayı kaçtır?`, c, D: tamC(c, [a * c, Math.round((a * c + 2 * b) / a), c + 1, c - 1, c + b, c + 2, Math.round((a * c + b) / a)]), sah: YOK, sok: [`Son sayı ${a * c + b}.`, 'Başlangıçtaki sayı.', 'Sondan başa git: her işlemin tersini yap.'], why: `${a * c + b} − ${b} = ${a * c}, ${a * c}/${a} = ${B(c)}.`, d: { t, a, b, c } };
  } },
  onculu: { yap() {
    return onc6([[['Bir fonksiyonla tersinin grafikleri y = x doğrusuna göre simetriktir.', 1], ['Bir fonksiyonla tersinin grafikleri y eksenine göre simetriktir.', 0]], [['f artan ise f<sup>−1</sup> de artandır.', 1], ['f artan ise f<sup>−1</sup> azalandır.', 0]], [['f(3) = 7 ise f<sup>−1</sup>(7) = 3 olur.', 1], ['f(3) = 7 ise f<sup>−1</sup>(3) = 7 olur.', 0]], [['f\'nin görüntü kümesi, f<sup>−1</sup> fonksiyonunun tanım kümesidir.', 1], ['f<sup>−1</sup>(x) her zaman 1/f(x) ile aynıdır.', 0]], [['f(x) = x + 5 ise f<sup>−1</sup>(x) = x − 5 olur.', 1], ['f(x) = x + 5 ise f<sup>−1</sup>(x) = 5 − x olur.', 0]]], 'Bire bir ve örten <var>f</var> fonksiyonu için', '', { sok: ['Üç ifade.', 'Doğru olanlar.', 'Basit bir örnekle dene: f(x) = 2x.'] });
  } }
};
/* Göster: 0: 2x − 2, 1: x², 2: x², x ≥ 0, 3: 2/x */
const TF = [x => 2 * x - 2, x => x * x, x => x * x, x => 2 / x], TFY = ['2' + X + ' − 2', X + K2, X + K2, ks('2', X)], TTY = [ks(X + ' + 2', '2'), '', kkS(X), ks('2', X)], nkL = (g, D) => g === 0 ? [[-9, -20], [11, 20]] : g === 1 ? range(-32, 32).map(i => [i / 10, i * i / 100]) : g === 2 ? range(0, 32).map(i => [i / 10, i * i / 100]) : null, kat2 = (P, u) => P.map(([x, y]) => [x + (y - x) * u, y + (x - y) * u]);
const terC = ([g, p, u], D) => {
  g = Math.round(g); u /= 100; const F = TF[g], y = F(p), q2 = kat2([[p, y]], u)[0], ciz = (P, c, s) => D.cizgi(P, c, s), KL = g === 3 ? [range(0, 40).map(i => { const x = .28 * Math.pow(25, i / 40); return [x, 2 / x]; }), range(0, 40).map(i => { const x = -.28 * Math.pow(25, i / 40); return [x, 2 / x]; })] : [nkL(g, D)];
  return D.zemin() + D.cizgi([[-20, -20], [20, 20]], RK.gri, 'n') + KL.map(P => ciz(P, RK.ana)).join('') + (u > .01 ? KL.map(P => ciz(kat2(P, u), MV)).join('') : '') + (u > .01 ? D.cizgi([[p, y], q2], PB, 'n') + D.nokta(q2[0], q2[1], MV) : '') + D.nokta(p, y, RK.ana);
};
const EG = [-2, -.5, .5, 2], TH = m => { const b = Math.abs(m) === 2 ? is() * pick([2, 4, 6, 8]) : is() * pick([1, 2]), e = 1 / m, k = -b / m; return { m, b, e, k }; };
L.durak({ g: 10, t: 'nic', id: 'g10-ters', ic: '<var>f</var><sup>−1</sup>', ad: 'Ters Fonksiyon', konu: 'y = x doğrusuna göre yansıma', kod: 'MAT.10.4.5',
  hatirla: [`${nb('<var>f</var>(a) = b')} ise ${nb('<var>f</var><sup>−1</sup>(b) = a')}: girdi ile çıktı yer değiştirir.`, 'Grafikler <b>y = x</b> doğrusuna göre simetriktir.', 'Ters fonksiyon için f <b>bire bir ve örten</b> olmalı; x² gibi fonksiyonların tanım kümesi sınırlanır.'],
  goster: { x: [-4.6, 5.6], y: [-3.8, 6.8], p: [{ ad: '<var>f</var>', oku: 'fonksiyon', kc: 1, sec: ['2x − 2', 'x²', 'x², x ≥ 0', '2/x'], v: 0 }, { ad: 'Nokta', min: .5, max: 3, by: .5, v: 3 }, { ad: 'Katla', min: 0, max: 100, v: 0, f: x => x < 3 ? 'kapalı' : x > 97 ? 'katlandı' : num(Math.round(x)) + '%' }], ciz: terC,
    yazi: ([g, p, u]) => { g = Math.round(g); p = yv(p, 2); const y = yv(TF[g](p), 2); return `<b>${ff(TFY[g])}</b><small>${fv('f', p)} = ${num(y)}${u > 97 ? g === 1 ? ' · tersi fonksiyon değil' : ` · ${tfv(y)} = ${num(p)}` : ''}</small>`; },
    adim: [{ v: [0, 3, 0], s: 'f(x) = 2x − 2: önce 2 ile <b>çarp</b>, sonra 2 <b>çıkar</b>. f(3) = 4.' }, { v: [0, 3, 100], ms: 2600, s: 'Geri dönmek için sondan başa: 2 <b>ekle</b>, 2\'ye <b>böl</b>. f<sup>−1</sup>(4) = 3. (3, 4) noktası (4, 3) olur.' }, { v: [0, 1, 100], ms: 1800, s: 'x ile y yer değiştirince bütün grafik <b>y = x</b> doğrusuna göre yansır.' }, { b: [1, 2, 0], v: [1, 2, 100], ms: 2600, s: 'x² yansıyınca bir x\'e iki y düşüyor, çünkü f(2) = f(−2) = 4. Bire bir olmayan fonksiyonun tersi <b>fonksiyon değildir</b>.' }, { b: [2, 2, 0], v: [2, 2, 100], ms: 2600, s: 'Tanım kümesini <b>x ≥ 0</b> ile sınırla: artık bire bir. Tersi √x.' }, { b: [3, 1, 0], v: [3, 1, 100], ms: 2600, s: '2/x yansıyınca kendi üstüne düşer: <b>tersi kendisidir</b>.' }] },
  oyna: { x: [-6, 6], y: [-5.6, 6], p: [{ ad: 'Eğim', kc: 1, sec: ['−2', '−1/2', '1/2', '2'], v: 3 }, { ad: vk, oku: 'k sayısı', min: -4, max: 4, v: 0 }], v0: [3, 0], dene: 1, soru: h => `Turuncu doğru ${ff(kesL(h.m, h.b))}. Mavi doğruyu <b>f<sup>−1</sup></b> yap.`, yazi: v => `<b>${nb(`<var>y</var> = ${kesL(EG[Math.round(v[0])], v[1])}`)}</b>`,
    hedef: i => { const h = TH([2, .5, 2, -2, -.5][i]); return Math.abs(h.k) <= 4 ? h : TH(h.m); }, ok: (v, h) => EG[Math.round(v[0])] === h.e && Math.round(v[1]) === h.k, coz: h => [EG.indexOf(h.e), h.k],
    ciz: (v, h, D) => D.zemin() + D.cizgi([[-20, -20], [20, 20]], RK.gri, 'n') + D.kirik(x => h.m * x + h.b, [], RK.ana) + D.kirik(x => EG[Math.round(v[0])] * x + v[1], [], MV), neden: (v, h) => { const x = 2, y = h.m * x + h.b, z = yv(EG[Math.round(v[0])] * y + v[1], 2); return z === x ? 'Bu nokta tuttu ama doğru başka yerde ayrılıyor.' : `f(2) = ${num(y)}; seninki ${num(y)}${ek(y, 'i')} ${num(z)}${ek(z, 'e')} götürüyor, 2'ye götürmeli.`; }, tamam: (v, h) => `Doğru! ${tf(kesL(h.e, h.k))}` } },
  TRS, [['nokta', 'deger', 'kural', 'grafik', 'kendisi'], ['karekok', 'rasyonel', 'kisit', 'tanimG', 'katsayi'], ['karesel', 'problem', 'onculu', 'grafik', 'kesisim']]);
/* eğim 1/2 ise kesirli yazılış */
function kesL(m, b) { return Number.isInteger(m) ? L.dog(m, b) : ks(X, '2', m < 0) + (b ? im(b) : ''); }

/* ================= Denklem ve Eşitsizlik ================= */
const kume = L0 => L0.length ? nb(`{${L0.map(x => num(x)).join(', ')}}`) : '∅', kmS = s => kume(s === '' ? [] : s.split(',').map(Number)), disi = (a, b, d) => `${arl(I_('(', '-inf', a, d ? ']' : ')'))} ∪ ${arl(I_(d ? '[' : '(', b, 'inf', ')'))}`, SGE = { '<': '&lt;', '>': '&gt;', '≤': '≤', '≥': '≥' };
/* aralık şıkkı: 'i|a|b|kapalı' içi, 'd|a|b|kapalı' dışı, 'a|…' olduğu gibi aralık */
const arY = s => { const [t, a, b, d] = s.split('|'); return t === 'i' ? arl(I_(+d ? '[' : '(', a, b, +d ? ']' : ')')) : t === 'd' ? disi(+a, +b, +d) : arl(s.slice(2)); };
const DES = {
  kareDenk: { gun: 1, yap() {
    const [r, n] = ara(() => { const r = is() * int(1, 9), n = int(1, 9); return n !== Math.abs(r) && [r, n]; }), S = (...a) => a.sort((x, y) => x - y).join(), c = S(r - n, r + n);
    return { s: '', so: `${nb(`(${ic(r)})${K2} = ${n * n}`)} denkleminin çözüm kümesi hangisidir?`, c, D: [S(-r - n, -r + n), S(r + n), S(-n, n), S(r - n * n, r + n * n), S(r - n)].filter((x, i, A) => x !== c && A.indexOf(x) === i), f: kmS, sah: YOK,
      sok: [`Karesi ${n * n} olan ifade: ${duzI(r)}.`, 'Çözüm kümesi.', `Karesi ${n * n} olan <b>iki</b> sayı vardır.`], why: `${ic(r)} = ${n} ya da ${ic(r)} = −${n}: ${B(kmS(c))}.`, d: { r, n } };
  } },
  kareEsit: { gun: 1, yap() {
    const [r, n] = ara(() => { const r = is() * int(1, 9), n = int(2, 9); return n !== Math.abs(r) && [r, n]; }), s = pick(['<', '≤', '>', '≥']), k = s === '≤' || s === '≥' ? 1 : 0, ici = s === '<' || s === '≤', c = `${ici ? 'i' : 'd'}|${r - n}|${r + n}|${k}`;
    return { s: '', so: `${nb(`(${ic(r)})${K2} ${SGE[s]} ${n * n}`)} eşitsizliğinin çözüm kümesi hangisidir?`, c, D: [`${ici ? 'd' : 'i'}|${r - n}|${r + n}|${k}`, `${ici ? 'i' : 'd'}|${-r - n}|${-r + n}|${k}`, ici ? `a|${I_('(', '-inf', r + n, k ? ']' : ')')}` : `a|${I_(k ? '[' : '(', r + n, 'inf', ')')}`, `${ici ? 'i' : 'd'}|${-n}|${n}|${k}`], f: arY, cls: 'bir', sah: YOK,
      sok: [`(${duzI(r)})² ile ${n * n} karşılaştırılıyor.`, 'Çözüm kümesi.', `Karesi ${n * n} olan sayılar ${n} ve −${n}. Karesi ${ici ? 'daha küçük' : 'daha büyük'} olanlar bu ikisinin ${ici ? 'arasında' : 'dışında'}.`], why: ici ? `−${n} ${SGE[s]} ${ic(r)} ${SGE[s]} ${n}, her yana ${num(r)} eklenir: ${B(arY(c))}.` : `${ic(r)} ${SGE[k ? '≤' : '<']} −${n} ya da ${ic(r)} ${SGE[s]} ${n}: ${B(arY(c))}.`, d: { r, n, s } };
  } },
  kokler: { gun: 1, yap() {
    const [p, q2] = ara(() => { const p = int(-9, 9), q2 = int(-9, 9); return p < q2 && p * q2 && p + q2 && (p + q2) % 2 === 0 && [p, q2]; }), S = (...a) => a.sort((x, y) => x - y).join(), c = S(p, q2);
    return { s: '', so: `${nb(`${karA(1, -(p + q2), p * q2)} = 0`)} denkleminin çözüm kümesi hangisidir?`, c, D: [S(-p, -q2), S(p, -q2), S(-p, q2), S((p + q2) / 2), S(p - 1, q2 + 1)].filter((x, i, A) => x !== c && A.indexOf(x) === i && new Set(x.split(',')).size === x.split(',').length), f: kmS, sah: YOK,
      sok: [`x'in katsayısı ${num(-(p + q2))}, sabit terim ${num(p * q2)}.`, 'Çözüm kümesi.', `Tam kareye tamamla: (${duzI((p + q2) / 2)})² = ?`], why: `(${ic((p + q2) / 2)})${K2} = ${((q2 - p) / 2) ** 2}: ${ic((p + q2) / 2)} = ±${(q2 - p) / 2}. ${B(kmS(c))}`, d: { p, q2 } };
  } },
  kacTam: { gun: 1, yap() {
    const [p, q2] = ara(() => { const p = int(-8, 6), q2 = p + 2 * int(1, 5); return p * q2 && p + q2 && [p, q2]; }), k = pick([0, 1]), c = q2 - p + (k ? 1 : -1);
    return { s: '', so: `${nb(`${karA(1, -(p + q2), p * q2)} ${k ? '≤' : '&lt;'} 0`)} eşitsizliğini sağlayan kaç <u>tam sayı</u> vardır?`, c, D: tamC(c, [q2 - p, c + 2, c - 2, c + 1, c - 1, q2 - p + (k ? -1 : 1), Math.abs(p * q2)]), sah: YOK,
      sok: [`x'in katsayısı ${num(-(p + q2))}, sabit terim ${num(p * q2)}.`, 'Uygun tam sayıların sayısı.', `Önce = 0 denkleminin köklerini bul. Parabolün kolları yukarı: negatif olduğu yer köklerin arası. Uçlar ${k ? 'dâhil' : 'dâhil değil'}.`], why: `Kökler ${num(p)} ve ${num(q2)}. Çözüm ${arl(I_(k ? '[' : '(', p, q2, k ? ']' : ')'))}: ${B(c)} tam sayı.`, d: { p, q2, k } };
  } },
  kokDenk: { gun: 1, yap() {
    const [m, b, n] = ara(() => { const m = pick([1, 2, 3, 4, 5]), b = is() * int(1, 9), n = int(2, 9); return (n * n - b) % m === 0 && [m, b, n]; }), c = (n * n - b) / m;
    return { s: '', so: `${nb(`${kkS(L.dog(m, b))} = ${n}`)} ise ${X} kaçtır?`, c, D: tamS(c, [(n - b) / m, (n * n + b) / m, n * n - b, n * n, c + 1, c - 1, c + 2, c + m]), eksi: 1, sifir: 1, sah: YOK,
      sok: [`Kökün içi ${duzD(m, b)}.`, 'x\'in değeri.', `Karekökü ${n} olan sayı kaç?`], why: `${L.dog(m, b)} = ${n * n}: ${m === 1 ? '' : `${kat(m, X)} = ${n * n - b}, `}${B(`x = ${num(c)}`)}.`, d: { m, b, n } };
  } },
  kokEsit: { gun: 1, yap() {
    const [r, n] = [is() * int(1, 9), int(2, 6)], s = pick(['<', '≤', '>', '≥']), k = s === '≤' || s === '≥', kuc = s === '<' || s === '≤', e = r + n * n, c = kuc ? I_('[', r, e, k ? ']' : ')') : I_(k ? '[' : '(', e, 'inf', ')');
    return { s: '', so: `${nb(`${kkS(ic(r))} ${SGE[s]} ${n}`)} eşitsizliğinin çözüm kümesi hangisidir?`, c, D: [kuc ? I_('(', '-inf', e, k ? ']' : ')') : I_('[', r, e, k ? ']' : ')'), kuc ? I_(k ? '[' : '(', e, 'inf', ')') : I_(k ? '[' : '(', r + n, 'inf', ')'), kuc ? I_('[', r, r + n, k ? ']' : ')') : I_('[', r, 'inf', ')'), kuc ? I_('[', 0, Math.max(1, n * n), k ? ']' : ')') : I_(k ? '[' : '(', n * n, 'inf', ')')].filter((x, i, A) => x !== c && A.indexOf(x) === i), f: arl, sah: YOK,
      sok: [`Kökün içi ${duzI(r)}, sınır ${n}.`, 'Çözüm kümesi.', kuc ? `İki koşul var: kökün içi negatif olamaz <b>ve</b> karesi alınınca ${n * n}${ek(n * n, 'den')} küçük kalmalı.` : `Karekök ${n}${ek(n, 'den')} büyükse kökün içi ${n * n}${ek(n * n, 'den')} büyüktür; o zaman tanımlı da olur.`], why: kuc ? `0 ≤ ${ic(r)} ${SGE[s]} ${n * n}: ${B(arl(c))}. Kökün içi negatif olamaz.` : `${ic(r)} ${SGE[s]} ${n * n}: ${B(arl(c))}.`, d: { r, n, s } };
  } },
  rasDenk: { gun: 1, yap() {
    const [a, r, m] = ara(() => { const a = is() * pick([6, 8, 10, 12, 15, 18, 20, 24, 30]), r = is() * int(1, 9), m = is() * int(2, 6); return a % m === 0 && a / m + r && [a, r, m]; }), c = a / m + r;
    return { s: '', so: `${nb(`${ks(num(Math.abs(a)), ic(r), a < 0)} = ${num(m)}`)} ise ${X} kaçtır?`, c, D: tamS(c, [a / m, a / m - r, a * m + r, m + r, c + 1, c - 1, -c, c + 2]), eksi: 1, sah: YOK,
      sok: [`Pay ${num(a)}, sonuç ${num(m)}.`, 'x\'in değeri.', `${num(a)} hangi sayıya bölünürse ${num(m)} eder? Payda o sayı olmalı.`], why: `${ic(r)} = ${num(a)}/${par(m)} = ${num(a / m)}: ${B(`x = ${num(c)}`)}.`, d: { a, r, m } };
  } },
  rasEsit: { gun: 1, yap() {
    const [n, m] = ara(() => { const m = int(2, 6), n = int(2, 9); return n !== m && [n, m]; }), a = n * m, b = pick([0, 1]), c = b ? `a|${I_('(', 0, n, ')')}` : `d|0|${n}|0`;
    return { s: '', so: `${nb(`${ks(a, X)} ${b ? '&gt;' : '&lt;'} ${m}`)} eşitsizliğinin çözüm kümesi hangisidir?`, c, D: b ? [`a|${I_('(', '-inf', n, ')')}`, `a|${I_('(', n, 'inf', ')')}`, `d|0|${n}|0`, `a|${I_('(', 0, a * m, ')')}`] : [`a|${I_('(', n, 'inf', ')')}`, `a|${I_('(', 0, n, ')')}`, `a|${I_('(', '-inf', n, ')')}`, `a|${I_('(', '-inf', 0, ')')}`], f: arY, cls: 'bir', sah: YOK,
      sok: [`${a}/x ile ${m} karşılaştırılıyor.`, 'Çözüm kümesi.', 'x\'in pozitif ve negatif olduğu durumları ayır: x negatifken kesir de negatiftir.'], why: `x &gt; 0 iken ${a}/x ${b ? '&gt;' : '&lt;'} ${m} için ${X} ${b ? '&lt;' : '&gt;'} ${n}. x &lt; 0 iken kesir negatif, ${m}${ek(m, 'den')} ${b ? 'büyük olamaz' : 'hep küçük'}: ${B(arY(c))}.`, d: { n, m, b } };
  } },
  grafik: { gun: 2, yap() {
    const [a, r, n, m, t] = ara(() => { const a = is(), r = int(-3, 3), n = int(1, 3), m = int(-3, 3), t = pick(['<', '>']); return r && Math.abs(m - a * n * n) < 7 && Math.abs(r) + n < 6 && r - n !== -(r + n) && [a, r, n, m, t]; }), k = m - a * n * n, ici = (a > 0) === (t === '<'), c = `${ici ? 'i' : 'd'}|${r - n}|${r + n}|0`;
    return { s: '', so: `Parabol <var>f</var> fonksiyonunun grafiğidir. ${nb(`<var>f</var>(${X}) ${SGE[t]} ${num(m)}`)} eşitsizliğinin çözüm kümesi hangisidir?`, c, D: [`${ici ? 'd' : 'i'}|${r - n}|${r + n}|0`, `${ici ? 'i' : 'd'}|${-r - n}|${-r + n}|0`, ici ? `a|${I_('(', '-inf', r + n, ')')}` : `a|${I_('(', r + n, 'inf', ')')}`, ici ? `a|${I_('(', r - n, 'inf', ')')}` : `a|${I_('(', '-inf', r - n, ')')}`], f: arY, cls: 'bir', sah: sek({ x: [-7, 7], y: [-5, 5], h: 180 }, D => D.zemin() + D.cizgi([[-9, m], [9, m]], MV, 'n') + D.egri(x => a * (x - r) ** 2 + k, RK.ana) + D.nokta(r - n, m, PB) + D.nokta(r + n, m, PB)),
      sok: [`Kesişme noktalarının x'i ${num(r - n)} ve ${num(r + n)}.`, 'Çözüm kümesi (x değerleri).', `Parabolün y = ${num(m)} doğrusunun ${t === '<' ? 'altında' : 'üstünde'} kaldığı yer nerede?`], why: `Parabol, ${num(r - n)} ile ${num(r + n)} ${ici ? 'arasında' : 'dışında'} doğrunun ${t === '<' ? 'altında' : 'üstünde'}: ${B(arY(c))}.`, d: { a, r, n, m, t } };
  } },
  top: { yap() {
    const [t1, t2] = ara(() => { const t1 = int(1, 4), t2 = t1 + int(1, 5); return [t1, t2]; }), v = 5 * (t1 + t2), h = 5 * t1 * t2, c = t2 - t1;
    return { s: '', so: `Yukarı atılan bir topun ${nb('t saniye')} sonraki yüksekliği ${nb(`h(t) = ${v}t − 5t${K2}`)} metredir. Top kaç saniye boyunca ${h} metreden <u>yüksekte</u> kalır?`, c, D: tamC(c, [t2, t1, t1 + t2, c + 1, c + 2, c - 1, c + 3]), f: x => `${x} s`, sah: YOK,
      sok: [`h(t) &gt; ${h} isteniyor.`, 'Geçen süre.', `h(t) = ${h} olan iki anı bul: 5'e bölüp tam kareye tamamla. Top bu iki an arasında daha yüksektedir.`], why: `${v}t − 5t${K2} = ${h} ise t${K2} − ${t1 + t2}t + ${t1 * t2} = 0: t = ${t1} ve t = ${t2}. Arada ${t2} − ${t1} = ${B(`${c} s`)}.`, d: { t1, t2 } };
  } },
  bahce: { yap() {
    const [p, q2] = ara(() => { const p = int(3, 12), q2 = p + 2 * int(1, 6); return [p, q2]; }), C = 2 * (p + q2), A = p * q2, t = pick([0, 1]), c = t ? q2 : p;
    return { s: '', so: `Çevresi ${nb(`${C} m`)} olan dikdörtgen biçimindeki bir bahçenin alanı en az ${nb(`${num(A)} m²`)} olacaktır. Bir kenarı <u>en ${t ? 'çok' : 'az'}</u> kaç metre olabilir?`, c, D: tamC(c, [t ? p : q2, (p + q2) / 2, c + 1, c - 1, c + 2, c - 2, q2 - p]), f: x => `${x} m`, sah: YOK,
      sok: [`İki kenarın toplamı ${C / 2}, alan en az ${num(A)}.`, `Kenarın alabileceği en ${t ? 'büyük' : 'küçük'} değer.`, `Kenar x ise alan x(${C / 2} − x). Bunu ${num(A)}${ek(A, 'e')} eşitle, iki kökü bul.`], why: `x(${C / 2} − x) = ${num(A)} için x = ${p} ya da x = ${q2}. Alan bu ikisinin arasında ${num(A)}${ek(A, 'den')} büyük: ${p} ≤ x ≤ ${q2}. Yanıt ${B(`${c} m`)}.`, d: { p, q2, t } };
  } },
  kacKok: { gun: 1, yap() {
    const [a, r, k] = ara(() => { const a = is() * int(1, 4), r = is() * int(1, 7), k = is() * int(2, 9); return Math.abs(r) !== Math.abs(k) && [a, r, k]; }), t = pick(['yok', 'bir']), c = t === 'bir' ? k : k - Math.sign(a), D = t === 'bir' ? [r, -k, 0, k + 1, k - 1] : [k, k + Math.sign(a), k + 2 * Math.sign(a), k + 5 * Math.sign(a)];
    return { s: '', so: `m aşağıdakilerden hangisi iken ${nb(`${kar(a, r, k)} = m`)} denkleminin <u>${t === 'bir' ? 'tek bir' : 'hiç'}</u> gerçek çözümü ${t === 'bir' ? 'vardır' : 'yoktur'}?`, c, D: tamS(c, D), eksi: 1, sifir: 1, sah: YOK,
      sok: [`Tepe noktası ${nkt([r, k])}, kollar ${a > 0 ? 'yukarı' : 'aşağı'}.`, 'm\'nin değeri.', `y = m yatay doğrusu parabolü kaç noktada keser? Tepeden ${t === 'bir' ? 'geçince' : a > 0 ? 'aşağıda' : 'yukarıda'} ne olur?`], why: t === 'bir' ? `Yatay doğru parabole yalnız tepede değer: ${B(`m = ${num(k)}`)}.` : `En ${a > 0 ? 'küçük' : 'büyük'} değer ${num(k)}. m bundan ${a > 0 ? 'küçükse' : 'büyükse'} kesişme olmaz: ${B(`m = ${num(c)}`)}.`, d: { a, r, k, t } };
  } },
  tuzak: { gun: 1, yap() {
    const n = int(2, 7), a = n * n - n, c = `${n}`;
    return { s: '', so: `${nb(`${kkS(X + im(a))} = ${X}`)} denkleminin çözüm kümesi hangisidir?`, c, D: [`${1 - n},${n}`, `${1 - n}`, '', `${-n}`], f: kmS, sah: YOK,
      sok: [`Kökün içi x + ${a}, sağ yan x.`, 'Çözüm kümesi.', 'Kare alınca iki aday çıkar. İkisini de <b>ilk denklemde</b> dene: karekök negatif olamaz.'], why: `Kare alınınca ${X}${K2} − ${X} − ${a} = 0: ${X} = ${n} ya da ${X} = ${num(1 - n)}. ${num(1 - n)} için sol yan ${n - 1}, sağ yan ${num(1 - n)}: uymaz. ${B(kmS(c))}`, d: { n } };
  } },
  onculu: { yap() {
    const r = int(1, 6), n = int(1, 5);
    return onc6([[[`${nb(`(x − ${r})² = ${n * n}`)} denkleminin iki çözümü vardır.`, 1], [`${nb(`(x − ${r})² = ${n * n}`)} denkleminin tek çözümü vardır.`, 0]], [[`${nb(`(x − ${r})² = −${n}`)} denkleminin gerçek çözümü yoktur.`, 1], [`${nb(`√(x − ${r}) = −${n}`)} denkleminin bir çözümü vardır.`, 0]], [[`${nb(`(x − ${r})² ≥ 0`)} eşitsizliğini her gerçek sayı sağlar.`, 1], [`${nb(`(x − ${r})² &lt; 0`)} eşitsizliğini sağlayan sayılar vardır.`, 0]], [[`${nb(`1/x &gt; 0`)} eşitsizliğinin çözüm kümesi (0, ∞) aralığıdır.`, 1], [`${nb(`1/x &lt; 1`)} eşitsizliğinin çözüm kümesi (1, ∞) aralığıdır.`, 0]]], 'Gerçek sayılarda', '', { sok: ['Üç ifade.', 'Doğru olanlar.', 'Grafikleri düşün: parabol, karekök, 1/x. Yatay doğru onları nerede keser?'] });
  } }
};
function duzD(m, b) { return `${m === 1 ? '' : m}x ${b > 0 ? '+' : '−'} ${Math.abs(b)}`; }
/* Göster: f, y = m doğrusu ve çözüm */
const EFN = [{ f: x => (x - 1) ** 2 - 4, y: `(${X} − 1)${K2} − 4`, a: -Infinity }, { f: x => x < -4 ? NaN : Math.sqrt(x + 4) - 1, y: kkS(X + ' + 4') + ' − 1', a: -4 }, { f: x => Math.abs(x) < 1e-9 ? NaN : 2 / x, y: ks('2', X), a: -Infinity }];
/* f(x) = m kökleri ve “<”, “>” için aralıklar [sol, sağ, sol uç dâhil mi] */
const kokE = (g, m) => g === 0 ? (m < -4 - 1e-9 ? [] : m < -4 + 1e-6 ? [1] : [1 - Math.sqrt(m + 4), 1 + Math.sqrt(m + 4)]) : g === 1 ? (m < -1 - 1e-9 ? [] : [(m + 1) ** 2 - 4]) : Math.abs(m) < 1e-9 ? [] : [2 / m], arE = (g, m, t) => { const K = kokE(g, m), I0 = Infinity; if (g === 0) return t === 1 ? (K.length > 1 ? [[K[0], K[1]]] : []) : K.length > 1 ? [[-I0, K[0]], [K[1], I0]] : K.length ? [[-I0, 1], [1, I0]] : [[-I0, I0]]; if (g === 1) return t === 1 ? (K.length && K[0] > -4 + 1e-9 ? [[-4, K[0], 1]] : []) : K.length ? [[K[0], I0]] : [[-4, I0, 1]]; if (t === 1) return Math.abs(m) < 1e-9 ? [[-I0, 0]] : m > 0 ? [[-I0, 0], [K[0], I0]] : [[K[0], 0]]; return Math.abs(m) < 1e-9 ? [[0, I0]] : m > 0 ? [[0, K[0]]] : [[-I0, K[0]], [0, I0]]; };
const esC = ([g, t, m], D) => {
  g = Math.round(g); t = Math.round(t); const { f } = EFN[g], K = kokE(g, m), A = t ? arE(g, m, t) : [], ciz = (c, a, b, w) => g === 2 ? D.egri(f, c, w, Math.max(a, -99), Math.min(b, -2 / D.g)) + D.egri(f, c, w, Math.max(a, 2 / D.g), Math.min(b, 99)) : D.egri(f, c, w, Math.max(a, g === 1 ? -4 : -99), Math.min(b, 99)), sn = x => ucte2(x, D.sol - 1, D.sag + 1);
  return D.zemin() + D.cizgi([[D.sol, m], [D.sag, m]], MV, 'n') + ciz(RK.ana, -99, 99) + A.map(([a, b]) => D.cizgi([[sn(a), 0], [sn(b), 0]], RK.yesil, 'x') + ciz(RK.yesil, a, b, 'x')).join('') + K.map(x => D.cizgi([[x, m], [x, 0]], RK.gri, 'n') + D.nokta(x, m, PB) + D.nokta(x, 0, t ? RK.yesil : PB, '', t > 0)).join('') + (A.length && A[0][2] ? D.nokta(-4, 0, RK.yesil) : '');
}, ucte2 = (x, a, b) => Math.max(a, Math.min(b, x)), yk = x => (Number.isInteger(yv(x, 6)) ? '' : '≈ ') + num(yv(x, 2)), esY = ([g, t, m]) => { g = Math.round(g); t = Math.round(t); m = yv(m, 1); const K = kokE(g, m), A = t ? arE(g, m, t) : [], ar = ([a, b, k]) => a === -Infinity && b === Infinity ? 'bütün gerçek sayılar' : arl(I_(k ? '[' : '(', a === -Infinity ? '-inf' : yv(a, 2), b === Infinity ? 'inf' : yv(b, 2), ')')); return `<b>${nb(`${EFN[g].y} ${['=', '&lt;', '&gt;'][t]} ${num(m)}`)}</b><small>${t ? A.length ? A.map(ar).join(' ∪ ') : 'çözüm yok' : K.length ? K.map(x => `${X} ${yk(x).startsWith('≈') ? yk(x) : '= ' + yk(x)}`).join(' ya da ') : 'çözüm yok'}</small>`; };
/* Oyna: uçları tam sayı olan aralık */
const EO = [() => { const r = int(-4, 4), n = int(1, 3), m = int(1, 4); return { f: x => (x - r) ** 2 + m - n * n, y: `${kar(1, r, m - n * n)} &lt; ${m}`, m, a: r - n, b: r + n }; }, () => { const r = int(-6, 2), n = pick([1, 2]), k = int(-3, 1); return { f: x => x < r ? NaN : Math.sqrt(x - r) + k, y: `${kko(1, r, k)} &lt; ${n + k}`, m: n + k, a: r, b: r + n * n }; }, () => { const n = int(1, 5), m = pick([1, 2]); return { f: x => Math.abs(x) < 1e-9 ? NaN : n * m / x, y: `${ks(n * m, X)} &gt; ${m}`, m, a: 0, b: n, h: 1 }; }, () => { const r = int(-4, 4), n = int(1, 3), m = int(-3, 1); return { f: x => -((x - r) ** 2) + m + n * n, y: `${kar(-1, r, m + n * n)} &gt; ${num(m)}`, m, a: r - n, b: r + n }; }, () => { const [p, q2] = ara(() => { const p = int(-5, 3), q2 = p + 2 * int(1, 2); return p * q2 && p + q2 && [p, q2]; }); return { f: x => (x - p) * (x - q2), y: `${karA(1, -(p + q2), p * q2)} &lt; 0`, m: 0, a: p, b: q2 }; }];
L.durak({ g: 10, t: 'nic', id: 'g10-esitsizlik', ic: '&lt; =', ad: 'Denklem ve Eşitsizlik', konu: 'Karesel, karekök, rasyonel', kod: 'MAT.10.4.6',
  hatirla: ['f(x) = m: grafiğin y = m doğrusunu <b>kestiği</b> yerler. f(x) &lt; m: <b>altında</b> kaldığı yerler.', `${nb(`${X}${K2} &lt; 9`)} ise ${nb(`−3 &lt; ${X} &lt; 3`)}; ${nb(`${X}${K2} &gt; 9`)} ise ${nb(`${X} &lt; −3`)} ya da ${nb(`${X} &gt; 3`)}.`, 'Kare alarak bulduğun kökleri <b>ilk denklemde dene</b>; karekökün içi negatif, payda 0 olamaz.'],
  goster: { x: [-5.4, 6.4], y: [-4.8, 6.4], p: [{ ad: '<var>f</var>', oku: 'fonksiyon', kc: 1, sec: ['Karesel', 'Karekök', 'Rasyonel'], v: 0 }, { ad: 'Koşul', sec: ['=', '&lt;', '&gt;'], v: 0 }, { ad: '<var>m</var>', oku: 'm sayısı', min: -4, max: 4, v: 0 }], ciz: esC, yazi: esY,
    adim: [{ b: [0, 0, 3], v: [0, 0, 0], ms: 1600, s: 'f(x) = 0: grafiğin y = 0 doğrusunu <b>kestiği</b> yerler. (x − 1)² = 4 ise x − 1 = ±2: x = −1 ya da x = 3.' }, { b: [0, 1, 0], v: [0, 1, 0], ms: 0, s: 'f(x) &lt; 0: grafiğin doğrunun <b>altında</b> kaldığı yer, köklerin arası: (−1, 3).' }, { b: [0, 2, 0], v: [0, 2, 0], ms: 0, s: 'f(x) &gt; 0: grafiğin <b>üstte</b> kaldığı yer, köklerin dışı. Çözüm iki parça.' }, { b: [0, 0, 0], v: [0, 0, -4], ms: 1800, s: 'm = −4 iken doğru tepeye değiyor: <b>tek çözüm</b>, x = 1. Daha aşağıda çözüm yok.' }, { b: [1, 1, 3], v: [1, 1, 1], ms: 1600, s: 'Karekökte ikinci bir koşul var: içi negatif olamaz. √(x + 4) − 1 &lt; 1 için <b>[−4, 0)</b>.' }, { b: [2, 2, 3], v: [2, 2, 1], ms: 1600, s: '2/x &gt; 1 için yalnız <b>(0, 2)</b>. x negatifken 2/x de negatiftir; iki yanı x ile çarparken işareti unutma.' }] },
  oyna: { x: [-8.2, 8.2], y: [-5, 6.5], p: [{ ad: 'Sol uç', min: -8, max: 8, v: -8 }, { ad: 'Sağ uç', min: -8, max: 8, v: 8 }], v0: [-8, 8], dene: 1, soru: h => `${nb(h.y)} eşitsizliğinin çözüm aralığını x ekseninde kur.`, yazi: v => { const [a, b] = v.map(Math.round); return a < b ? `<b>${num(a)} ile ${num(b)} arası</b>` : '<b>Sol uç daha küçük olmalı</b>'; },
    hedef: i => ara(() => { const h = EO[i](); return h.a >= -8 && h.b <= 8 && Math.abs(h.m) < 5 && h; }), ok: (v, h) => Math.round(v[0]) === h.a && Math.round(v[1]) === h.b, coz: h => [h.a, h.b],
    ciz: (v, h, D) => { const [a, b] = v; return D.zemin() + D.cizgi([[D.sol, h.m], [D.sag, h.m]], RK.gri, 'n') + (h.h ? D.egri(h.f, RK.ana, '', -99, -2 / D.g) + D.egri(h.f, RK.ana, '', 2 / D.g, 99) : D.egri(h.f, RK.ana)) + (a < b ? D.cizgi([[a, 0], [b, 0]], MV, 'x') : '') + D.nokta(a, 0, MV) + D.nokta(b, 0, MV); },
    neden: (v, h) => { const [a, b] = v.map(Math.round); if (a >= b) return 'Sol uç, sağ uçtan küçük olmalı.'; const x = a < h.a ? (a + h.a) / 2 : b > h.b ? (b + h.b) / 2 : a > h.a ? (a + h.a) / 2 : (b + h.b) / 2, dis = x < h.a || x > h.b; return `${X} = ${num(yv(x, 1))} ${dis ? 'aralığında ama eşitsizliği sağlamıyor' : 'dışarıda kaldı ama eşitsizliği sağlıyor'}.`.replace('aralığında ama', 'aralığın içinde ama'); }, tamam: (v, h) => `Doğru! Çözümün uçları ${num(h.a)} ve ${num(h.b)}.` } },
  DES, [['kareDenk', 'kokDenk', 'rasDenk', 'grafik', 'kokler'], ['kareEsit', 'kacTam', 'kokEsit', 'kacKok', 'rasEsit'], ['top', 'bahce', 'tuzak', 'onculu', 'kareEsit']]);
L.test(10, 'nic', 'Nicelikler ve Değişimler');
})();
