/* KRC Oyunlarım — 9. sınıf, Nicelikler ve Değişimler: Doğrusal Fonksiyon, Mutlak Değer, Denklem ve Eşitsizlik. Durakların biçimi lise.js'in başında anlatılır */
(function () {
'use strict';
const O = window.KRCOyun, U = O.U, L = O.lise, { int, pick, shuf, take, gcd, range, num, par, fr, q, qh, ek } = U, { B, ara, KISI } = O.lgs, { X, RK, yv, im, fx, dog, kay, mut, tv, sek, tab, sg, ters, esz, arl, onc, nb } = L;
const is = () => pick([-1, 1]), TL = x => num(x) + ' TL', gx = s => fx('g', s), kes = (a, b) => qh(q(a, b));   /* a/b, sadeleşmiş */
L.tema(9, { k: 'nic', ad: 'Nicelikler ve Değişimler', c: '#C97A22' });
const va = '<var>a</var>', vr = '<var>r</var>', vk = '<var>k</var>', ab = k => { const [a, b] = k.split('|'); return gx(dog(+a, +b)); };

/* ================= Doğrusal Fonksiyon ================= */
const sifirY = (a, r, k) => Number.isInteger(2 * a) && Number.isInteger(r) && Number.isInteger(k) ? kes(2 * (r * a - k), 2 * a) : num(yv(r - k / a));   /* a(x − r) + k'nin sıfırı */
const DOG = {
  /* fonksiyonun bir noktadaki değeri */
  deger: { gun: 1, yap() {
    const a = is() * int(2, 5), r = is() * int(1, 6), k = is() * int(1, 9), x = ara(() => { const x = int(-6, 9); return x !== r && x && x; }), i = x - r, c = a * i + k;
    return { s: '', so: `${gx(kay(a, r, k))} fonksiyonu için <var>g</var>(${num(x)}) kaçtır?`, c, D: [a * (x + r) + k, a * i - k, a * x - r + k, a * (i + k), c + a, -c], eksi: 1, sah: { t: 'yok' },
      sok: [`${gx(kay(a, r, k))}`, `<var>x</var> = ${num(x)} iken fonksiyonun değeri.`, `Önce parantezin içi: ${num(x)} ile hesapla. Sonra ${num(a)} ile çarp, en son ${k > 0 ? num(k) + ' ekle' : num(-k) + ' çıkar'}.`],
      why: `<var>g</var>(${num(x)}) = ${num(a)} · ${par(i)} ${k > 0 ? '+' : '−'} ${Math.abs(k)} = ${num(a * i)} ${k > 0 ? '+' : '−'} ${Math.abs(k)} = ${B(num(c))}.`, d: { a, r, k, x } };
  } },
  /* sıfırı */
  sifir: { gun: 1, yap() {
    const a = is() * int(2, 7), z = is() * int(1, 9), b = -a * z;
    return { s: '', so: `${gx(dog(a, b))} fonksiyonunun sıfırı kaçtır?`, c: z, D: [-z, b, -b, z + 1, a, z - 1], eksi: 1, sah: { t: 'yok' },
      sok: [`${gx(dog(a, b))}`, 'Sıfır: fonksiyonun değerini 0 yapan x. Grafiğin x eksenini kestiği yer.', `${dog(a, b)} = 0 denklemini çöz.`], why: `${dog(a, b)} = 0 ise ${dog(a, 0)} = ${num(-b)}, ${X} = ${B(num(z))}.`, d: { a, b } };
  } },
  /* öteleme → kural */
  kaydir: { gun: 1, yap() {
    const z = ara(() => { const a = pick([2, 3, 4, -2, -3]), r = is() * int(1, 6), k = is() * int(1, 6), K = [[a, r, k], [a, -r, k], [a, r, -k], [a, -r, -k], [a, k, r]], S = new Set(K.map(([a, r, k]) => -a * r + k)); return Math.abs(r) !== Math.abs(k) && S.size === 5 && K; }), [a, r, k] = z[0], f = s => { const [a, r, k] = s.split('|').map(Number); return gx(kay(a, r, k)); };
    return { s: '', so: `<var>f</var>(${X}) = ${dog(a, 0)} fonksiyonunun grafiği ${Math.abs(r)} birim ${r > 0 ? 'sağa' : 'sola'}, ${Math.abs(k)} birim ${k > 0 ? 'yukarı' : 'aşağı'} öteleniyor. Oluşan grafik hangi fonksiyonundur?`, c: z[0].join('|'), D: shuf(z.slice(1).map(x => x.join('|'))), f, sah: { t: 'yok' },
      sok: [`${dog(a, 0)}; ${Math.abs(r)} birim ${r > 0 ? 'sağ' : 'sol'}, ${Math.abs(k)} birim ${k > 0 ? 'yukarı' : 'aşağı'}.`, 'Yeni fonksiyonun kuralı.', `Sağa öteleme x'ten <b>çıkarılır</b>, sola öteleme eklenir. Yukarı öteleme sona eklenir, aşağı öteleme sondan çıkarılır.`],
      why: `${r > 0 ? 'Sağa' : 'Sola'} ${Math.abs(r)}: ${X} yerine ${X} ${r > 0 ? '−' : '+'} ${Math.abs(r)}. ${k > 0 ? 'Yukarı' : 'Aşağı'} ${Math.abs(k)}: sona ${k > 0 ? '+' : '−'} ${Math.abs(k)}. ${B(gx(kay(a, r, k)))}`, d: { a, r, k } };
  } },
  /* grafikten kural */
  oku: { gun: 2, yap() {
    const [a, b] = ara(() => { const a = pick([1, 2, 3, -1, -2, -3, 0.5, -0.5]), b = is() * int(1, 4); return (Math.abs(a) !== 0.5 || b % 2 === 0) && Math.abs(a) !== Math.abs(b) && [a, b]; }), z = -b / a, x1 = Number.isInteger(z) && Math.abs(z) < 6 ? z : ara(() => { const x = int(-3, 3); return x && Math.abs(a * x + b) < 5 && x; });
    return { s: '', so: 'Grafiği verilen doğrusal fonksiyon hangisidir?', c: a + '|' + b, D: [`${-a}|${b}`, `${a}|${-b}`, `${-a}|${-b}`, `${b}|${a}`], f: ab,
      sah: sek({ x: [-6, 6], y: [-5, 5], h: 180 }, D => D.zemin() + D.kirik(x => a * x + b, [], RK.ana) + D.nokta(0, b, RK.ana) + D.nokta(x1, a * x1 + b, RK.ana)),
      sok: [`Doğru (0, ${num(b)}) ve (${num(x1)}, ${num(yv(a * x1 + b))}) noktalarından geçiyor.`, 'Doğrunun kuralı: g(x) = ax + b.', 'b, doğrunun y eksenini kestiği sayıdır. a eğimdir: x 1 artınca y kaç artıyor ya da azalıyor?'],
      why: `y eksenini ${num(b)}${ek(b, 'de')} kesiyor: b = ${num(b)}. ${X} ${num(Math.abs(x1))} ${x1 > 0 ? 'artınca' : 'azalınca'} y ${num(Math.abs(yv(a * x1)))} ${a * x1 > 0 ? 'artıyor' : 'azalıyor'}: a = ${num(a)}. ${B(gx(dog(a, b)))}`, d: { a, b, x1 } };
  } },
  /* tabloda eksik değer */
  tablo: { yap() {
    const a = is() * int(2, 5), b = is() * int(1, 9), [x1, x2, x3] = ara(() => { const L = take(range(-4, 9), 3).sort((p, r) => p - r); return L[1] - L[0] > 1 && L[2] - L[1] !== L[1] - L[0] && L; }), i = int(0, 2), xs = [x1, x2, x3], y = x => a * x + b, c = y(xs[i]), [u, w] = xs.filter((x, j) => j !== i), t = y(w) - y(u);
    return { s: `<var>g</var> doğrusal bir fonksiyondur.${tab([X, ...xs.map(num)], [[`<var>g</var>(${X})`, ...xs.map((x, j) => j === i ? '?' : num(y(x)))]])}`, so: 'Tablodaki soru işaretinin yerine hangi sayı gelmelidir?', c, D: [c + a, c - a, y(u) + (y(w) - y(u)) / 2, y(w) + t, 2 * y(w) - y(u), c + 2 * a], eksi: 1, sah: { t: 'yok' },
      sok: [`(${num(u)}, ${num(y(u))}) ve (${num(w)}, ${num(y(w))}) biliniyor.`, `<var>g</var>(${num(xs[i])}).`, `Doğrusal fonksiyonda x her 1 arttığında y hep aynı miktarda değişir. Önce bu miktarı bul: y'deki değişim ÷ x'teki değişim.`],
      why: `${X} ${w - u} artınca <var>g</var>(${X}) ${num(Math.abs(t))} ${t > 0 ? 'artıyor' : 'azalıyor'}: x 1 artınca ${num(Math.abs(a))}. ${num(u)}${ek(u, 'den')} ${num(xs[i])}${ek(xs[i], 'e')} ${num(Math.abs(xs[i] - u))} birim ${xs[i] > u ? 'ileri' : 'geri'}: ${num(y(u))} ${a * (xs[i] - u) > 0 ? '+' : '−'} ${Math.abs(a * (xs[i] - u))} = ${B(num(c))}.`, d: { xs, ys: xs.map(y), i } };
  } },
  /* işareti */
  isaret: { gun: 1, yap() {
    const a = is() * int(2, 6), z = is() * int(1, 8), b = -a * z, p = pick([1, 0]), s = (a > 0) === !!p ? '>' : '<';
    return { s: '', so: `${gx(dog(a, b))} fonksiyonu hangi <var>x</var> değerleri için <u>${p ? 'pozitiftir' : 'negatiftir'}</u>?`, c: `${s}|${z}`, D: [`${ters(s)}|${z}`, `${s}|${-z}`, `${ters(s)}|${-z}`], f: k => esz(k), sah: { t: 'yok' },
      sok: [`${gx(dog(a, b))}`, `Grafiğin x ekseninin ${p ? 'üstünde' : 'altında'} kaldığı yer.`, `Önce sıfırını bul. Sonra karar ver: a ${a > 0 ? 'pozitif, fonksiyon artan' : 'negatif, fonksiyon azalan'}. Sıfırın hangi yanında ${p ? 'pozitif' : 'negatif'} olur?`],
      why: `${dog(a, b)} ${p ? '&gt;' : '&lt;'} 0 ise ${dog(a, 0)} ${p ? '&gt;' : '&lt;'} ${num(-b)}. ${a < 0 ? `${num(a)} ile bölünce yön değişir: ` : ''}${B(esz(`${s}|${z}`))}.`, d: { a, b, p } };
  } },
  /* iki değerden üçüncüsü */
  ikiNokta: { gun: 1, yap() {
    const a = is() * int(2, 6), b = is() * int(1, 9), [p, r] = ara(() => { const p = int(-3, 4), r = p + int(2, 5); return p && r && [p, r]; }), t = r + int(3, 7), y = x => a * x + b, c = y(t);
    return { s: '', so: `<var>g</var> doğrusal bir fonksiyondur. <var>g</var>(${num(p)}) = ${num(y(p))} ve <var>g</var>(${num(r)}) = ${num(y(r))} ise <var>g</var>(${num(t)}) kaçtır?`, c, D: [c - a, c + a, 2 * y(r) - y(p), y(p) + y(r), a * t, -c], eksi: 1, sah: { t: 'yok' },
      sok: [`${X} = ${num(p)} iken ${num(y(p))}, ${X} = ${num(r)} iken ${num(y(r))}.`, `${X} = ${num(t)} iken değeri.`, `x ${r - p} artınca y ne kadar değişmiş? x 1 artınca ne kadar değişir? Sonra ${num(r)}${ek(r, 'den')} ${num(t)}${ek(t, 'e')} kadar git.`],
      why: `Artış hızı (${num(y(r))} − ${par(y(p))}) ÷ ${r - p} = ${num(a)}. ${num(r)}${ek(r, 'den')} ${num(t)}${ek(t, 'e')} ${t - r} birim var: ${num(y(r))} + ${t - r} · ${par(a)} = ${B(num(c))}.`, d: { p, r, t, yp: y(p), yr: y(r) } };
  } },
  /* tanım kümesinden görüntü kümesi */
  goruntu: { gun: 1, yap() {
    const z = ara(() => { const a = is() * int(2, 4), b = is() * int(1, 7), x1 = -int(1, 4), x2 = int(1, 5), ka = pick([0, 1]), kb = pick([0, 1]), p = a * x1 + b, r = a * x2 + b; return p !== -r && [a, b, x1, x2, ka, kb, p, r]; }), [a, b, x1, x2, ka, kb, p, r] = z, K = (x, k, y, m) => `${k ? '[' : '('}|${x}|${y}|${m ? ']' : ')'}`, c = a > 0 ? K(p, ka, r, kb) : K(r, kb, p, ka), [lo, hi, lk, hk] = a > 0 ? [p, r, ka, kb] : [r, p, kb, ka];
    return { s: '', so: `Tanım kümesi ${arl(K(x1, ka, x2, kb))} olan ${gx(dog(a, b))} fonksiyonunun görüntü kümesi hangisidir?`, c, D: [K(lo, !lk, hi, !hk), K(lo, hk, hi, lk), K(lo - b, lk, hi - b, hk), K(-hi, lk, -lo, hk), K(lo, lk, hi + 1, hk)], f: arl, sah: { t: 'yok' },
      sok: [`${gx(dog(a, b))}, ${X} ${arl(K(x1, ka, x2, kb))} aralığında.`, 'g(x) hangi sayıları alır?', `Uçlardaki değerleri hesapla. ${a > 0 ? 'Fonksiyon artan: küçük uç küçük değere gider.' : 'Fonksiyon azalan: uçlar <b>yer değiştirir</b>.'} Uç kapalıysa (köşeli ayraç) karşılığı da kapalıdır.`],
      why: `<var>g</var>(${num(x1)}) = ${num(p)} ve <var>g</var>(${num(x2)}) = ${num(r)}. ${a > 0 ? 'Artan olduğu için sıra korunur' : 'Azalan olduğu için uçlar yer değiştirir'}: ${B(arl(c))}.`, d: { a, b, x1, x2, ka, kb } };
  } },
  /* öncüller */
  onculu: { yap() {
    const a = is() * int(2, 5), z = is() * int(1, 6), b = -a * z, T = [[`<var>g</var> ${a > 0 ? 'artandır' : 'azalandır'}.`, 1], [`Sıfırı ${num(z)}${ek(z, 'i')} değil, ${num(-z)}${ek(z, 'i')} değerindedir.`, 0]], iyi = v => pick([0, 1, 1]) ? 1 : 0;
    const Y = shuf([(t => [`<var>g</var> ${(a > 0) === !!t ? 'artan' : 'azalan'} bir fonksiyondur.`, t])(iyi()), (t => [`Sıfırı ${num(t ? z : -z)} sayısıdır.`, t])(iyi()), (t => [`Grafiği y eksenini (0, ${num(t ? b : -b)}) noktasında keser.`, t])(iyi()), (t => [`${X} &gt; ${num(z)} iken <var>g</var>(${X}) ${(a > 0) === !!t ? 'pozitiftir' : 'negatiftir'}.`, t])(iyi()), (t => [`${X} 1 artınca <var>g</var>(${X}) ${num(Math.abs(t ? a : b))} ${a > 0 ? 'artar' : 'azalır'}.`, t])(Math.abs(a) === Math.abs(b) ? 1 : iyi())]).slice(0, 3);
    if (!Y.some(y => y[1])) return ara(() => 0, 1); const o = onc(Y);
    return { s: `${gx(dog(a, b))} fonksiyonu için${o.h}`, so: 'ifadelerinden hangileri doğrudur?', c: o.c, D: o.D, f: x => x, sah: { t: 'yok' },
      sok: [`${gx(dog(a, b))}: a = ${num(a)}, b = ${num(b)}.`, 'Doğru olan cümleler.', `a'nın işareti artan mı azalan mı olduğunu söyler. Sıfırı için ${dog(a, b)} = 0 çöz. y eksenini kestiği yer için x = 0 yaz.`],
      why: `a = ${num(a)}: ${a > 0 ? 'artan' : 'azalan'}, x 1 artınca ${Math.abs(a)} ${a > 0 ? 'artar' : 'azalır'}. Sıfırı ${num(z)}, ${X} &gt; ${num(z)} iken ${a > 0 ? 'pozitif' : 'negatif'}. <var>g</var>(0) = ${num(b)}. Doğru olan: ${B(o.c)}.`, d: { a, b, Y: Y.map(y => y[1]).join('') } };
  } },
  /* mum, depo, batarya: iki ölçümden başlangıç ya da bitiş */
  mum: { yap() {
    const [ad, ne, br, son] = pick([['Yanan bir mumun boyu', 'boyu', 'cm', 'mum tamamen erir'], ['Eşit hızla boşalan bir deponun içindeki su', 'içindeki su', 'L', 'depo boşalır'], ['Sabit hızla giden bir aracın deposundaki yakıt', 'yakıtı', 'L', 'yakıt biter'], ['Eşit hızla inen bir balonun yüksekliği', 'yüksekliği', 'm', 'balon yere iner']]), zb = br === 'cm' ? 'saat' : 'dakika';
    const [a, h, p, r] = ara(() => { const a = int(2, 7), n = int(8, 16), p = int(1, 3), r = p + int(2, 4); return n > r + 2 && [a, a * n, p, r]; }), t = pick([0, 1]), c = t ? h / a : h, y1 = h - a * p, y2 = h - a * r;
    return { s: `${ad} zamana göre doğrusal azalıyor: ${B(p + '.\u00A0' + zb)}ın sonunda ${B(y1 + ' ' + br)}, ${B(r + '.\u00A0' + zb)}ın sonunda ${B(y2 + ' ' + br)}.`.replace(/dakikaın|dakika<\/b>ın/g, m => m.replace('ın', 'nın')).replace(/saat<\/b>ın/g, 'saat</b>in'), so: t ? `Başladıktan kaç ${zb} sonra ${son}?` : `Başlangıçta ${ne} kaç ${br} idi?`.replace('kaç L idi', 'kaç litre idi').replace('kaç m idi', 'kaç metre idi'), c, D: t ? [Math.ceil(y2 / a), h / a + p, h / a - p, h / a + 1, h] : [y1 + a, h + a, h - a, y1 + y2, y1 + a * r], f: x => t ? `${x} ${zb}` : `${x} ${br}`, sah: { t: 'yok' },
      sok: [`${p}. ${zb}: ${y1} ${br}. ${r}. ${zb}: ${y2} ${br}.`, t ? 'Değerin 0 olduğu an.' : 'Başlangıçtaki (0. andaki) değer.', `Önce hızı bul: ${r - p} ${zb}da ne kadar azalmış? 1 ${zb}da ne kadar azalır? Sonra ${t ? '0 olana kadar ilerle' : '0. ana geri dön'}.`.replace('saatda', 'saatte').replace('saatda', 'saatte')],
      why: `${r - p} ${zb === 'saat' ? 'saatte' : 'dakikada'} ${y1 - y2} ${br} azalmış: 1 ${zb === 'saat' ? 'saatte' : 'dakikada'} ${a} ${br}. Başlangıç: ${y1} + ${p} · ${a} = ${t ? h : B(`${h} ${br}`)}.${t ? ` ${h} ÷ ${a} = ${B(`${h / a} ${zb}`)}.` : ''}`, d: { p, r, y1, y2, t } };
  } },
  /* yansıma ve öteleme */
  yansi: { yap() {
    const z = ara(() => { const a = pick([2, 3, 4, -2, -3]), b = is() * int(1, 7), k = is() * int(1, 6), e = pick([0, 1]), c = e ? [-a, b + k] : [-a, -b + k], K = [c, e ? [-a, -b + k] : [-a, b + k], [a, -b + k], [a, b + k], [-a, c[1] - 2 * k]]; return new Set(K.map(String)).size === 5 && c[1] && [a, b, k, e, K]; }), [a, b, k, e, K] = z, c = K[0];
    return { s: `${gx(dog(a, b))} fonksiyonunun grafiği önce <u>${e ? 'y' : 'x'} eksenine</u> göre yansıtılıyor, sonra ${Math.abs(k)} birim ${k > 0 ? 'yukarı' : 'aşağı'} öteleniyor.`, so: 'Oluşan grafik hangi fonksiyonundur?', c: c.join('|'), D: K.slice(1).map(x => x.join('|')), f: s => { const [a, b] = s.split('|'); return fx('h', dog(+a, +b)); }, sah: { t: 'yok' },
      sok: [`${gx(dog(a, b))}; ${e ? 'y' : 'x'} eksenine göre yansıma, ${Math.abs(k)} birim ${k > 0 ? 'yukarı' : 'aşağı'}.`, 'Son grafiğin kuralı.', e ? 'y eksenine göre yansıma: x yerine −x yazılır. Yalnız x\'in katsayısı işaret değiştirir.' : 'x eksenine göre yansıma: bütün y değerleri işaret değiştirir, yani kuralın tamamı −1 ile çarpılır.'],
      why: `Yansıma: ${e ? `${X} yerine −${X}` : 'kuralın tamamı −1 ile çarpılır'}, ${dog(-a, e ? b : -b)}. Öteleme: ${k > 0 ? '+' : '−'} ${Math.abs(k)}. ${B(fx('h', dog(...c)))}`, d: { a, b, k, e } };
  } },
  /* sondan başa */
  geri: { yap() {
    const z = ara(() => { const a = pick([2, 3, 4, 5, -2, -3]), b = is() * int(1, 9), r = is() * int(1, 4), k = is() * int(1, 6), n = -a * r + k + b; return n && Math.abs(n) < 25 && b !== n && [a, b, r, k, n]; }), [a, b, r, k, n] = z;
    return { s: `Bir <var>f</var> doğrusal fonksiyonunun grafiği ${Math.abs(r)} birim ${r > 0 ? 'sağa' : 'sola'}, ${Math.abs(k)} birim ${k > 0 ? 'yukarı' : 'aşağı'} ötelenince ${gx(dog(a, n))} fonksiyonunun grafiği elde ediliyor.`, so: `<var>f</var>(0) kaçtır?`, c: b, D: [n - k, n, n - a * r - k, n + k, n - a * r + k, -b], eksi: 1, sah: { t: 'yok' },
      sok: [`Son grafik ${dog(a, n)}. Yapılan öteleme: ${Math.abs(r)} ${r > 0 ? 'sağ' : 'sol'}, ${Math.abs(k)} ${k > 0 ? 'yukarı' : 'aşağı'}.`, 'İlk fonksiyonun 0\'daki değeri.', `Geriye doğru git: ${Math.abs(k)} birim ${k > 0 ? 'aşağı' : 'yukarı'}, ${Math.abs(r)} birim ${r > 0 ? 'sola' : 'sağa'} ötele. ${r > 0 ? 'Sola' : 'Sağa'} ötelemek için x yerine ${X} ${r > 0 ? '+' : '−'} ${Math.abs(r)} yaz.`],
      why: `Önce ${k > 0 ? 'aşağı' : 'yukarı'} ${Math.abs(k)}: ${dog(a, n - k)}. Sonra ${r > 0 ? 'sola' : 'sağa'} ${Math.abs(r)}: <var>f</var>(${X}) = ${num(a)}(${X} ${r > 0 ? '+' : '−'} ${Math.abs(r)})${n - k ? (n - k > 0 ? ' + ' : ' − ') + Math.abs(n - k) : ''} = ${dog(a, b)}. <var>f</var>(0) = ${B(num(b))}.`, d: { a, n, r, k } };
  } },
  /* eksenlerle oluşan üçgen */
  alan: { gun: 1, yap() {
    const [a, b] = ara(() => { const a = is() * int(1, 4), z = is() * int(2, 8), b = -a * z; return (a * z * z) % 2 === 0 && Math.abs(b) <= 20 && [a, b]; }), z = -b / a, c = Math.abs(b * z) / 2;
    return { s: '', so: `${gx(dog(a, b))} fonksiyonunun grafiği ile eksenler arasında kalan üçgenin alanı kaç birimkaredir?`, c, D: [2 * c, Math.abs(b) + Math.abs(z), Math.abs(b), c + Math.abs(z), Math.abs(a * b), c + 2], sah: { t: 'yok' },
      sok: [`${gx(dog(a, b))}`, 'Doğrunun iki eksenle yaptığı dik üçgenin alanı.', 'Eksenleri nerede kestiğini bul: x = 0 yaz, sonra g(x) = 0 yap. Bu iki uzunluk üçgenin dik kenarlarıdır.'],
      why: `y eksenini ${num(b)}${ek(b, 'de')}, x eksenini ${num(z)}${ek(z, 'de')} keser. Dik kenarlar ${Math.abs(b)} ve ${Math.abs(z)}: ${Math.abs(b)} · ${Math.abs(z)} ÷ 2 = ${B(num(c))}.`, d: { a, b } };
  } },
  /* grafikten ücret */
  taksi: { gun: 2, yap() {
    const [ad, x, y, so] = pick([['Bir taksinin ücreti', 'yol (km)', 'ücret (TL)', 'km'], ['Bir su tesisatçısının ücreti', 'süre (saat)', 'ücret (TL)', 'saat'], ['Bir bisiklet kiralama ücreti', 'süre (saat)', 'ücret (TL)', 'saat']]), a = 10 * int(1, 5), b = 10 * int(2, 8), n = pick([4, 5, 6]), m = int(8, 14), c = a * m + b;
    return { s: `${ad} grafikteki gibi doğrusal artıyor.`, so: `${m} ${so} için kaç TL ödenir?`, c, D: [a * m, c + a, c - a, (a * n + b) * 2, c + b, m * b], f: TL,
      sah: L.durum([n], [b, a * n + b], [[0, b, n * 1.09, b + a * n * 1.09]], x, y, { P: [[n, a * n + b]] }),
      sok: [`0 ${so} için ${b} TL, ${n} ${so} için ${a * n + b} TL.`, `${m} ${so} için ödenen ücret.`, `Grafik ${b}${ek(b, 'den')} başlıyor: bu açılış ücreti. ${n} ${so} için ne kadar artmış? 1 ${so} için ne kadar?`],
      why: `${n} ${so} için artış ${a * n + b} − ${b} = ${a * n}: 1 ${so} ${a} TL. Ücret = ${a}${X} + ${b}. ${a} · ${m} + ${b} = ${B(TL(c))}.`, d: { n, b, T: a * n + b, m } };
  } }
};
const D5 = { x: [-5.5, 6.5], y: [-5.5, 6.5] }, pA = (m, b) => ({ ad: va, oku: 'a sayısı', min: -m, max: m, by: b, v: 1 }), pR = { ad: vr, oku: 'r sayısı, sağa sola öteleme', min: -5, max: 5, v: 0 }, pK = { ad: vk, oku: 'k sayısı, yukarı aşağı öteleme', min: -5, max: 5, v: 0 }, gri = (h, s) => `<span style="color:var(--soft)">${fx(h, s)}</span><br>`;
L.durak({ g: 9, t: 'nic', id: 'g9-dogrusal', ic: 'f', ad: 'Doğrusal Fonksiyon', konu: 'g(x) = a(x − r) + k, eğim, sıfır, öteleme', kod: 'MAT.9.2.1',
  hatirla: [`${gx(`<var>a</var>(${X} − <var>r</var>) + <var>k</var>`)}: <b>a</b> eğim, <b>r</b> sağa, <b>k</b> yukarı öteleme.`, '<b>a &gt; 0</b> artan, <b>a &lt; 0</b> azalan.', 'Sıfırı bulmak için g(x) = 0, y eksenini kestiği yer için x = 0.'],
  goster: { ...D5, p: [pA(4, .5), { ...pR }, { ...pK }],
    ciz: ([a, r, k], D) => { const y0 = Math.abs(a) > 1.4 ? 1 : 2, o = r || k; return D.zemin() + (a !== 1 || o ? D.kirik(x => x, [], RK.gri, 'n') : '') + (o && a ? D.kirik(x => a * x, [], RK.acik, 'n') + (r && k ? D.kirik(x => a * (x - r), [], RK.acik, 'n') : '') : '') + D.kirik(x => a * (x - r) + k, [], RK.ana) + (o && a ? D.ok(y0, a * y0, y0 + r, a * y0, RK.mavi) + D.ok(y0 + r, a * y0, y0 + r, a * y0 + k, RK.pembe) + D.nokta(y0, a * y0, RK.acik, '', 1) + D.nokta(y0 + r, a * y0 + k, RK.ana) : '') + (a && !(Math.abs(r - k / a) > 9) ? D.nokta(r - k / a, 0, RK.yesil, '', 1) : ''); },
    yazi: ([a, r, k]) => gri('f', X) + `<b>${gx(kay(a, r, k))}</b>` + (yv(a) ? `<small>Sıfırı ${sifirY(a, r, k)} · ${a > 0 ? 'artan' : 'azalan'}</small>` : '<small>sabit fonksiyon</small>'),
    adim: [{ v: [1, 0, 0], s: '<b>f(x) = x</b> referans fonksiyonumuz: x kaçsa y de o. Doğru orijinden geçer; x 1 artınca y de 1 artar.' }, { v: [2, 0, 0], s: '<b>a = 2:</b> her y değeri 2 katına çıkar, doğru dikleşir. x 1 artınca y 2 artar: eğim 2.' }, { v: [.5, 0, 0], s: '<b>a = 0,5:</b> y değerleri yarıya iner, doğru yatıklaşır. Sıfırı yine 0.' }, { v: [-2, 0, 0], s: '<b>a = −2:</b> doğru x eksenine göre yansır. Artık azalan: x arttıkça y azalır.' }, { v: [2, 3, 0], s: '<b>r = 3:</b> x yerine x − 3 yazınca grafik 3 birim <b>sağa</b> kayar. Sıfırı da 3 olur.' }, { v: [2, 3, 1], s: '<b>k = 1:</b> sona eklenen 1, grafiği 1 birim <b>yukarı</b> kaldırır.' }, { v: [2, 3, 1], ms: 0, s: 'Parantezi aç: 2(x − 3) + 1 = <b>2x − 5</b>. Eğim 2, sıfırı 2,5. Sıfırın solunda negatif, sağında pozitif.' }] },
  oyna: { v0: [1, 0, 0], soru: 'Doğrunu, kesik çizgili <b>mavi doğrunun</b> üstüne getir.', tamam: (v, h) => `Tamam! ${gx(dog(h.a, h.b))}`,
    hedef: i => i === 0 ? { a: 1, b: is() * int(1, 4) } : i === 1 ? { a: pick([2, 3, -1, -2, .5]), b: 0 } : i === 2 ? { a: pick([2, 3, -1]), b: is() * int(1, 4) } : i === 3 ? { a: pick([.5, -.5]), b: is() * int(1, 4) } : { a: pick([-2, -3, 1.5, -1.5]), b: is() * int(2, 5) },
    ok: ([a, r, k], h) => a === h.a && k - a * r === h.b, coz: h => [h.a, 0, h.b],
    ciz: ([a, r, k], h, D) => D.zemin() + D.kirik(x => a * (x - r) + k, [], RK.ana) + D.kirik(x => h.a * x + h.b, [], RK.mavi, 'h'), yazi: ([a, r, k]) => `<b>${gx(kay(a, r, k))}</b>` } },
  DOG, [['deger', 'sifir', 'oku', 'tablo', 'kaydir'], ['isaret', 'ikiNokta', 'goruntu', 'onculu', 'mum'], ['yansi', 'geri', 'alan', 'taksi', 'goruntu']]);

/* ================= Mutlak Değer ================= */
const mutK = k => { const [a, r, c] = k.split('|').map(Number); return gx(mut(a, r, c)); }, kum = L => nb(`{${L.map(x => num(x)).join(', ')}}`);
const MUT = {
  /* bir noktadaki değer */
  deger: { gun: 1, yap() {
    const [a, r, k, x] = ara(() => { const a = pick([1, 2, 3, 4, -2, -3]), r = is() * int(1, 7), k = is() * int(1, 9), x = int(-5, 8); return x !== r && x && Math.abs(x - r) > 1 && (x - r < 0 || a !== 1) && [a, r, k, x]; }), i = x - r, c = a * Math.abs(i) + k;
    return { s: '', so: `${gx(mut(a, r, k))} fonksiyonu için <var>g</var>(${num(x)}) kaçtır?`, c, D: [a * i + k, a * Math.abs(x + r) + k, a * Math.abs(i) - k, a * (Math.abs(i) + k), -c, c + 2], eksi: 1, sah: { t: 'yok' },
      sok: [`${gx(mut(a, r, k))}`, `${X} = ${num(x)} iken değer.`, 'Mutlak değerin içi eksi çıkarsa işaretini kaldır. Sonra çarp, en son sondaki sayıyı işleme kat.'],
      why: `|${num(x)} ${r > 0 ? '−' : '+'} ${Math.abs(r)}| = |${num(i)}| = ${Math.abs(i)}. ${a === 1 ? '' : `${num(a)} · ${Math.abs(i)} = ${num(a * Math.abs(i))}. `}${num(a * Math.abs(i))} ${k > 0 ? '+' : '−'} ${Math.abs(k)} = ${B(num(c))}.`, d: { a, r, k, x } };
  } },
  /* en küçük / en büyük değer */
  tepe: { gun: 1, yap() {
    const [a, r, k] = ara(() => { const a = pick([1, 2, 3, 5, -1, -2, -3, -4]), r = is() * int(1, 8), k = is() * int(1, 9); return Math.abs(r) !== Math.abs(k) && [a, r, k]; }), t = pick([0, 0, 1]), ad = a > 0 ? 'en küçük' : 'en büyük', c = t ? r : k;
    return { s: '', so: t ? `${gx(mut(a, r, k))} fonksiyonu ${ad} değerini hangi ${X} için alır?` : `${gx(mut(a, r, k))} fonksiyonunun ${ad} değeri kaçtır?`, c, D: [t ? -r : -k, t ? k : r, t ? -k : a * Math.abs(r) + k, -r, a + k, 0], eksi: 1, sah: { t: 'yok' },
      sok: [`${gx(mut(a, r, k))}: a = ${num(a)}.`, t ? `${bas0(ad)} değerin alındığı ${X}.` : `Fonksiyonun ${ad} değeri.`, 'Mutlak değer en az 0 olabilir. İçini 0 yapan x\'i bul; tepe noktası orasıdır.'],
      why: `|${X} ${r > 0 ? '−' : '+'} ${Math.abs(r)}| en az 0 olur, ${X} = ${num(r)} iken. ${a > 0 ? 'Kat sayı artı olduğu için kollar yukarı açılır' : 'Kat sayı eksi olduğu için kollar aşağı açılır'}: ${ad} değer ${num(k)}. ${t ? `Bu, ${X} = ${B(num(r))} iken olur.` : B(num(k))}`, d: { a, r, k, t } };
  } },
  /* |x − r| = n */
  cozum: { gun: 1, yap() {
    const [r, n] = ara(() => { const r = is() * int(1, 9), n = int(2, 9); return Math.abs(r) !== n && [r, n]; }), K = (a, b) => [Math.min(a, b), Math.max(a, b)].join('|'), c = K(r - n, r + n);
    return { s: '', so: `|${X}${im(-r)}| = ${n} denkleminin çözüm kümesi hangisidir?`, c, D: [K(-r - n, -r + n), K(-n, n), K(r + n, -(r + n)), K(r - n, n - r), K(r + n, r + n + 2)], f: s => { const [a, b] = s.split('|').map(Number); return kum([a, b]); }, sah: { t: 'yok' },
      sok: [`${X}'in ${num(r)}${ek(r, 'e')} uzaklığı ${n}.`, `Bu uzaklıkta olan bütün ${X} sayıları.`, `Sayı doğrusunda ${num(r)}${ek(r, 'den')} ${n} birim sağa ve ${n} birim sola git.`],
      why: `${X}${im(-r)} = ${n} ya da ${X}${im(-r)} = −${n}. ${X} = ${num(r + n)} ya da ${X} = ${num(r - n)}: ${B(kum([r - n, r + n]))}.`, d: { r, n } };
  } },
  /* grafikten kural */
  oku: { gun: 2, yap() {
    const [a, r, k] = ara(() => { const a = pick([1, 1, 2, -1, -1, -2]), r = is() * int(1, 4), k = is() * int(1, 3); return a * k < 0 && Math.abs(r) !== Math.abs(k) && [a, r, k]; });
    return { s: '', so: 'Grafiği verilen fonksiyon hangisidir?', c: [a, r, k].join('|'), D: [[a, -r, k], [a, r, -k], [-a, r, k], [a, k, r]].map(x => x.join('|')), f: mutK,
      sah: sek({ x: [-7, 7], y: [-5, 5], h: 180 }, D => D.zemin() + D.kirik(x => a * Math.abs(x - r) + k, [r], RK.ana) + D.nokta(r, k, RK.ana)),
      sok: [`Tepe noktası (${num(r)}, ${num(k)}).`, 'Grafiğin kuralı.', `a|x − r| + k: tepe (r, k)'dir. Kollar yukarı açılıyorsa a artı, aşağı açılıyorsa a eksidir. Tepeden 1 birim yana gidince y kaç değişiyor?`],
      why: `Tepe (${num(r)}, ${num(k)}): içi ${X}${im(-r)}, sonda ${num(k)}. Kollar ${a > 0 ? 'yukarı' : 'aşağı'}, 1 birimde ${Math.abs(a)} değişiyor: a = ${num(a)}. ${B(gx(mut(a, r, k)))}`, d: { a, r, k } };
  } },
  /* parçalı yazılış */
  parcali: { gun: 1, yap() {
    const [a, r, k] = ara(() => { const a = pick([1, 1, 2, 3]), r = is() * int(1, 6), k = is() * int(1, 8); return a * r + k && -a * r + k && Math.abs(a * r + k) !== Math.abs(-a * r + k) && [a, r, k]; }), sol = pick([1, 1, 0]), c = sol ? [-a, a * r + k] : [a, -a * r + k], K = [c, sol ? [a, -a * r + k] : [-a, a * r + k], [-a, -a * r + k], [a, a * r + k], [-a, a * r - k]];
    return { s: '', so: `${gx(mut(a, r, k))} fonksiyonu ${nb(`${X} ${sol ? '&lt;' : '≥'} ${num(r)}`)} için hangisine eşittir?`, c: c.join('|'), D: K.map(x => x.join('|')).filter(x => x !== c.join('|')), f: s => dog(...s.split('|').map(Number)), sah: { t: 'yok' },
      sok: [`${gx(mut(a, r, k))}, ${X} ${sol ? '&lt;' : '≥'} ${num(r)}.`, 'Mutlak değersiz yazılışı.', `${X} ${sol ? '&lt;' : '≥'} ${num(r)} ise ${X}${im(-r)} ${sol ? 'eksidir, mutlak değerden <b>işareti değişerek</b> çıkar' : 'eksi değildir, mutlak değerden olduğu gibi çıkar'}.`],
      why: `|${X}${im(-r)}| = ${sol ? `−${X}${im(r)}` : `${X}${im(-r)}`}. ${a === 1 ? '' : `${a} ile çarp: ${dog(sol ? -a : a, sol ? a * r : -a * r)}. `}Sonuna ${num(k)} ${k > 0 ? 'ekle' : 'kat'}: ${B(dog(...c))}.`, d: { a, r, k, sol } };
  } },
  /* |ax + b| = c, köklerin toplamı ya da çarpımı */
  kokler: { gun: 1, yap() {
    const [a, x1, x2] = ara(() => { const a = int(2, 5), x1 = int(-8, 6), x2 = x1 + 2 * int(1, 6), b = -a * (x1 + x2) / 2; return b && x1 && x2 && x1 + x2 && [a, x1, x2]; }), b = -a * (x1 + x2) / 2, n = a * (x2 - x1) / 2, t = pick([0, 1]), c = t ? x1 * x2 : x1 + x2;
    return { s: '', so: `|${dog(a, b)}| = ${n} denklemini sağlayan <var>x</var> değerlerinin ${t ? 'çarpımı' : 'toplamı'} kaçtır?`, c, D: [x1, x2, -c, t ? x1 + x2 : x1 * x2, x2 - x1, c + a], eksi: 1, sah: { t: 'yok' },
      sok: [`|${dog(a, b)}| = ${n}`, `İki çözümün ${t ? 'çarpımı' : 'toplamı'}.`, `Mutlak değerin içi ${n} de olabilir −${n} de. İki denklemi ayrı ayrı çöz.`],
      why: `${dog(a, b)} = ${n} ise ${X} = ${num(x2)}. ${dog(a, b)} = −${n} ise ${X} = ${num(x1)}. ${t ? `${num(x1)} · ${par(x2)}` : `${num(x1)} + ${par(x2)}`} = ${B(num(c))}.`, d: { a, b, n, t } };
  } },
  /* |x − r| < n: kaç tam sayı */
  tamSayi: { gun: 1, yap() {
    const a = pick([1, 1, 2]), s = pick(['<', '≤']), n = a === 2 ? 2 * int(2, 6) - (pick([0, 1])) : int(2, 9), r = is() * int(1, 9), S = range(-60, 60).filter(x => s === '<' ? Math.abs(a * x - r) < n : Math.abs(a * x - r) <= n), c = S.length;
    return { s: '', so: `|${dog(a, -r)}| ${sg(s)} ${n} eşitsizliğini sağlayan kaç tam sayı vardır?`, c, D: [c + 1, c - 1, c + 2, 2 * n, n, c - 2], sah: { t: 'yok' },
      sok: [`|${dog(a, -r)}| ${sg(s)} ${n}`, 'Çözüm aralığındaki tam sayıların sayısı.', `Mutlak değeri aç: −${n} ${sg(s)} ${dog(a, -r)} ${sg(s)} ${n}. Uçlar ${s === '<' ? 'dâhil değil' : 'dâhil'}.`],
      why: `−${n} ${sg(s)} ${dog(a, -r)} ${sg(s)} ${n}${a === 1 ? '' : `, her yana ${num(r)} ekleyip ${a}${ek(a, 'e')} böl`}: ${kes(r - n, a)} ${sg(s)} ${X} ${sg(s)} ${kes(r + n, a)}. Tam sayılar ${num(S[0])}${ek(S[0], 'den')} ${num(S[c - 1])}${ek(S[c - 1], 'e')} kadar: ${B(c)} tane.`, d: { a, r, n, s } };
  } },
  /* öteleme */
  kaydir: { gun: 1, yap() {
    const z = ara(() => { const a = pick([1, 2, 3, -1, -2]), r = is() * int(1, 7), k = is() * int(1, 7); return Math.abs(r) !== Math.abs(k) && [a, r, k]; }), [a, r, k] = z;
    return { s: '', so: `<var>f</var>(${X}) = ${mut(a, 0, 0)} fonksiyonunun grafiği ${Math.abs(r)} birim ${r > 0 ? 'sağa' : 'sola'}, ${Math.abs(k)} birim ${k > 0 ? 'yukarı' : 'aşağı'} öteleniyor. Oluşan grafik hangisinindir?`, c: z.join('|'), D: shuf([[a, -r, k], [a, r, -k], [a, -r, -k], [a, k, r]]).map(x => x.join('|')), f: mutK, sah: { t: 'yok' },
      sok: [`${mut(a, 0, 0)}; ${Math.abs(r)} ${r > 0 ? 'sağa' : 'sola'}, ${Math.abs(k)} ${k > 0 ? 'yukarı' : 'aşağı'}.`, 'Yeni kural.', `Tepe noktası (0, 0) idi. Yeni tepe (${num(r)}, ${num(k)}). İçini bu x'te 0 yapan hangisi?`],
      why: `Yeni tepe (${num(r)}, ${num(k)}): içi ${X}${im(-r)} olmalı, sonuna ${num(k)} eklenir. ${B(gx(mut(a, r, k)))}`, d: { a, r, k } };
  } },
  /* tanım aralığında görüntü kümesi */
  goruntu: { gun: 1, yap() {
    const [a, r, k, p, t] = ara(() => { const a = pick([1, 1, 2]), r = is() * int(1, 4), k = is() * int(1, 6), p = r - int(1, 5), t = r + int(1, 6); return Math.abs(p - r) !== Math.abs(t - r) && [a, r, k, p, t]; }), y = x => a * Math.abs(x - r) + k, e = Math.max(y(p), y(t)), m = Math.min(y(p), y(t)), K = (x, z) => `[|${x}|${z}|]`;
    return { s: '', so: `Tanım kümesi [${num(p)}, ${num(t)}] olan ${gx(mut(a, r, k))} fonksiyonunun görüntü kümesi hangisidir?`, c: K(k, e), D: [K(m, e), K(k, m), K(k, e + a), K(p, t), K(0, e)].filter(s => s !== K(k, e)), f: arl, sah: { t: 'yok' },
      sok: [`${X}, ${num(p)} ile ${num(t)} arasında. Tepe noktası ${X} = ${num(r)}${ek(r, 'de')}.`, 'g(x) değerlerinin tamamı.', 'Yalnız uçlara bakmak yetmez: tepe noktası aralığın içinde mi? Oradaki değer en küçüktür. En büyük değer, tepeden uzak olan uçtadır.'],
      why: `Tepe ${X} = ${num(r)} aralığın içinde: en küçük değer ${num(k)}. Uçlarda ${num(y(p))} ve ${num(y(t))}, en büyüğü ${num(e)}. ${B(arl(K(k, e)))}`, d: { a, r, k, p, t } };
  } },
  /* makine toleransı */
  hata: { yap() {
    const [ad, br, m, n] = pick([['Bir paketleme makinesi, üstünde 500 g yazan paketleri en çok 4 g yanılmayla dolduruyor.', 'g', 500, 4], ['Bir tornacı, çapı 32 mm olması gereken milleri en çok 0,5 mm yanılmayla üretiyor.', 'mm', 32, .5], ['Bir seranın sıcaklığı 24 °C\'den en çok 3 °C sapıyor.', '°C', 24, 3], ['Bir şişeleme hattı, 750 mL yazan şişeleri en çok 6 mL yanılmayla dolduruyor.', 'mL', 750, 6], ['Bir terzi, 90 cm olması gereken kumaşları en çok 2 cm yanılmayla kesiyor.', 'cm', 90, 2]]), t = pick([0, 1]), M = (a, b, s) => `|${X} − ${num(a)}| ${s} ${num(b)}`, lo = num(m - n), hi = num(m + n);
    if (t) return { s: ad, so: 'Gerçek değer <var>x</var> ise bu durumu hangi eşitsizlik anlatır?', c: 'a', D: ['b', 'c', 'd'], f: s => ({ a: M(m, n, '≤'), b: M(n, m, '≤'), c: M(m, n, '≥'), d: `|${X} + ${num(m)}| ≤ ${num(n)}` })[s], sah: { t: 'yok' },
      sok: [`Olması gereken ${num(m)} ${br}, yanılma en çok ${num(n)} ${br}.`, 'x için eşitsizlik.', `|x − ${num(m)}|, x'in ${num(m)}${ek(m, 'e')} uzaklığıdır. Bu uzaklık en çok kaç olabilir?`], why: `Gerçek değerin ${num(m)}${ek(m, 'e')} uzaklığı en çok ${num(n)}: ${B(M(m, n, '≤'))}. Yani ${lo} ≤ ${X} ≤ ${hi}.`, d: { m, n, t } };
    return { s: ad, so: 'Gerçek değer en az ve en çok kaç olabilir?', c: `${lo}|${hi}`, D: [`${num(m)}|${hi}`, `${lo}|${num(m)}`, `${num(m - 2 * n)}|${num(m + 2 * n)}`], f: s => s.split('|').map(x => `${x} ${br}`).join(' ve '), sah: { t: 'yok' },
      sok: [`Olması gereken ${num(m)} ${br}, yanılma en çok ${num(n)} ${br}.`, 'En küçük ve en büyük gerçek değer.', `|x − ${num(m)}| ≤ ${num(n)}: ${num(m)}${ek(m, 'den')} iki yana ${num(n)} birim.`], why: `|${X} − ${num(m)}| ≤ ${num(n)} ise ${num(m)} − ${num(n)} ≤ ${X} ≤ ${num(m)} + ${num(n)}: ${B(`${lo} ${br} ve ${hi} ${br}`)}.`, d: { m, n, t } };
  } },
  /* iki uzaklığın toplamı */
  ikiUzaklik: { yap() {
    const [ad, ne, yer] = pick([['Düz bir yolda okul 3. km\'de', 'durak', 'yolun'], ['Düz bir sokakta', 'çeşme', 'sokağın'], ['Düz bir sahil yolunda', 'büfe', 'yolun']]), p = int(1, 9), r = p + int(3, 12), t = pick([0, 1]), c = t ? r - p + 1 : r - p, [A, Z] = pick([['okul', 'park'], ['fırın', 'eczane'], ['müze', 'iskele']]);
    return { s: `Düz bir yolda ${A} ${B(p + '.')}, ${Z} ${B(r + '.')} kilometrededir. <var>x</var>. kilometreye yapılacak bir durağın bu iki yere uzaklıkları toplamı ${nb(`|${X} − ${p}| + |${X} − ${r}|`)} kilometredir.`, so: t ? 'Toplam uzaklığın en küçük olması için <var>x</var> kaç farklı tam sayı olabilir?' : 'Uzaklıklar toplamı en az kaç kilometredir?', c, D: t ? [r - p, r - p - 1, r - p + 2, 1, 2] : [r + p, 0, (r - p) / 2, r - p + 1, r, 2 * (r - p)], sah: { t: 'yok' },
      sok: [`Yerler: ${p} ve ${r}. Durak: x.`, t ? 'Toplamı en küçük yapan tam sayı x\'lerin sayısı.' : 'İki uzaklığın toplamının en küçüğü.', 'Durak iki yerin <b>arasındaysa</b> uzaklıkların toplamı ne olur? Dışındaysa?'],
      why: `Durak arada olduğunda iki uzaklık, iki yerin arasını tam kaplar: toplam ${r} − ${p} = ${t ? r - p : B(r - p + ' km')}. Dışarı çıkınca artar.${t ? ` ${p}${ek(p, 'den')} ${r}${ek(r, 'e')} kadar (uçlar dâhil) ${B(c)} tam sayı.` : ''}`, d: { p, r, t } };
  } },
  /* kök sayısı */
  kokSayi: { gun: 1, yap() {
    const [r, k] = [is() * int(1, 8), is() * int(2, 9)], a = pick([1, 1, 2, -1]), t = pick([0, 1, 2]), so = ['iki farklı', 'yalnız bir', 'hiç'][t], c = t === 1 ? k : a > 0 ? (t ? k - 1 : k + 1) : t ? k + 1 : k - 1, en = (a > 0) === (t === 0) ? 'en küçük' : 'en büyük';
    return { s: '', so: `${mut(a, r, k)} = <var>m</var> denkleminin ${so} çözümü ${t === 2 ? 'yoktur' : 'vardır'}. ${t === 1 ? '<var>m</var> kaçtır?' : `<var>m</var> tam sayısı ${en} kaçtır?`}`, c, D: [k, -k, r, k + (c > k ? -1 : 1), c + (c > k ? 1 : -1), -c, r + k], eksi: 1, sah: { t: 'yok' },
      sok: [`${gx(mut(a, r, k))} grafiği ile y = m yatay doğrusu.`, `${bas0(so)} çözüm ${t === 2 ? 'olmayan' : 'veren'} m.`, `V'nin tepesi (${num(r)}, ${num(k)}) ve kollar ${a > 0 ? 'yukarı' : 'aşağı'}. Yatay doğru tepenin ${a > 0 ? 'üstünden' : 'altından'} geçerse iki, tepeden geçerse bir noktada keser.`],
      why: `Tepe değeri ${num(k)}, kollar ${a > 0 ? 'yukarı' : 'aşağı'}. ${t === 1 ? `Tek çözüm yalnız tepeden geçince olur: ${B(`m = ${num(k)}`)}.` : `${bas0(so)} çözüm için m ${(a > 0) === (t === 0) ? '&gt;' : '&lt;'} ${num(k)} olmalı: ${en} tam sayı ${B(num(c))}.`}`, d: { a, r, k, t } };
  } },
  /* V ile yatay doğru arasındaki üçgen */
  alan: { gun: 1, yap() {
    const [a, r, k, n] = ara(() => { const a = pick([1, 1, 2]), r = is() * int(1, 6), k = -a * int(2, 6), n = pick([0, 0, 1]) ? k + a * int(3, 7) : 0; return n !== k && [a, r, k, n]; }), y = (n - k) / a, h = n - k, c = y * h;
    return { s: '', so: `${gx(mut(a, r, k))} fonksiyonunun grafiği ile ${n ? `y = ${num(n)} doğrusu` : 'x ekseni'} arasında kalan bölgenin alanı kaç birimkaredir?`, c, D: [2 * c, c / 2, 2 * y + h, y + h, c + h, c - y], sah: { t: 'yok' },
      sok: [`Tepe (${num(r)}, ${num(k)}); ${n ? `yatay doğru y = ${num(n)}` : 'x ekseni y = 0'}.`, 'Aradaki üçgenin alanı.', `Üçgenin yüksekliği: tepeden ${n ? 'doğruya' : 'eksene'} uzaklık. Tabanı: |x − r| = ${h} ÷ ${a} denkleminin iki kökü arası.`],
      why: `Yükseklik ${num(n)} − ${par(k)} = ${h}. ${a === 1 ? '' : `${a}`}|${X}${im(-r)}| = ${h} ise tepeden iki yana ${y} birim: taban ${2 * y}. Alan ${2 * y} · ${h} ÷ 2 = ${B(num(c))}.`, d: { a, r, k, n } };
  } }
};
function bas0(s) { return O.lgs.bas(s); }
const ikK = ([a, r, k]) => a ? `<small>${X} &lt; ${num(yv(r))}: ${dog(-a, a * r + k)}</small><small>${X} ≥ ${num(yv(r))}: ${dog(a, k - a * r)}</small>` : '<small>sabit fonksiyon</small>';
L.durak({ g: 9, t: 'nic', id: 'g9-mutlak', ic: '|x|', ad: 'Mutlak Değer', konu: 'g(x) = a|x − r| + k, uzaklık, parçalı yazılış', kod: 'MAT.9.2.2',
  hatirla: [`|${X} − <var>r</var>|, ${X}'in <var>r</var>'ye <b>uzaklığıdır</b>; eksi olamaz.`, 'Grafik V biçimindedir, tepe noktası (<var>r</var>, <var>k</var>). a &gt; 0 ise kollar yukarı, a &lt; 0 ise aşağı.', 'İçi eksiyse mutlak değerden <b>işareti değişerek</b> çıkar.'],
  goster: { x: [-5.5, 6.5], y: [-5.5, 6.5], p: [pA(3, .5), { ...pR }, { ...pK }],
    ciz: ([a, r, k], D) => { const f = x => a * Math.abs(x - r) + k, z = a ? -k / a : -1; return D.zemin() + (a !== 1 || r || k ? D.kirik(Math.abs, [0], RK.gri, 'n') : '') + D.cizgi([[r, D.alt], [r, D.ust]], RK.pembe, 'n') + D.kirik(f, [], RK.mavi, '', undefined, r) + D.kirik(f, [], RK.ana, '', r) + (z > 0 && z < 12 ? D.nokta(r - z, 0, RK.yesil, '', 1) + D.nokta(r + z, 0, RK.yesil, '', 1) : '') + D.nokta(r, k, RK.pembe, `(${num(yv(r, 1))}, ${num(yv(k, 1))})`, 0, r > 3.5 ? -30 : 30, a < 0 ? -15 : 17); },
    yazi: v => gri('f', `|${X}|`) + `<b>${gx(mut(...v))}</b>` + ikK(v),
    adim: [{ v: [1, 0, 0], s: '<b>|x|</b>, x\'in 0\'a uzaklığıdır. Uzaklık eksi olmaz: grafik x ekseninin altına inmez, V olur.' }, { v: [1, 0, 0], ms: 0, s: 'Turuncu kolda x ≥ 0: |x| = x. Mavi kolda x &lt; 0: |x| = <b>−x</b>. Tek kural değil, iki parça.' }, { v: [2, 0, 0], s: '<b>a = 2:</b> her değer iki katına çıkar, V daralır. a = 0,5 olsaydı genişlerdi.' }, { v: [-1, 0, 0], s: '<b>a = −1:</b> kollar aşağı döner. Artık en küçük değil, <b>en büyük</b> değeri var: 0.' }, { v: [1, 3, 0], s: '<b>|x − 3|</b>, x\'in 3\'e uzaklığıdır. Tepe 3 birim sağa, (3, 0)\'a kayar.' }, { v: [1, 3, -2], s: '<b>k = −2:</b> grafik 2 birim aşağı iner. En küçük değer −2, görüntü kümesi [−2, ∞).' }, { v: [1, 3, -2], ms: 0, s: 'Yeşil noktalar |x − 3| = 2 denkleminin çözümleri: 3\'e uzaklığı 2 olan sayılar, <b>1 ve 5</b>.' }] },
  oyna: { v0: [1, 0, 0], soru: "V'ni, kesik çizgili <b>mavi V'nin</b> üstüne getir.", tamam: (v, h) => `Tamam! ${gx(mut(h.a, h.r, h.k))}`,
    hedef: i => i === 0 ? { a: 1, r: is() * int(1, 4), k: 0 } : i === 1 ? { a: 1, r: is() * int(1, 4), k: is() * int(1, 4) } : i === 2 ? { a: pick([-1, -2]), r: is() * int(1, 3), k: int(1, 5) } : i === 3 ? { a: pick([2, 3]), r: is() * int(1, 4), k: -int(1, 5) } : { a: pick([.5, -.5, 1.5, -1.5]), r: is() * int(2, 5), k: is() * int(1, 4) },
    ok: (v, h) => v[0] === h.a && v[1] === h.r && v[2] === h.k, coz: h => [h.a, h.r, h.k],
    ciz: ([a, r, k], h, D) => D.zemin() + D.kirik(x => a * Math.abs(x - r) + k, [r], RK.ana) + D.kirik(x => h.a * Math.abs(x - h.r) + h.k, [h.r], RK.mavi, 'h'), yazi: v => `<b>${gx(mut(...v))}</b>` } },
  MUT, [['deger', 'tepe', 'cozum', 'oku', 'parcali'], ['kokler', 'tamSayi', 'kaydir', 'goruntu', 'hata'], ['ikiUzaklik', 'kokSayi', 'alan', 'goruntu', 'tamSayi']]);

/* ================= Denklem ve Eşitsizlik ================= */
const EK = dog;
const DEN = {
  /* iki yanında x olan denklem */
  coz: { gun: 1, yap() {
    const [a, b, p, x] = ara(() => { const a = is() * int(2, 8), p = is() * int(1, 7), x = is() * int(1, 9), b = is() * int(1, 12); return a - p !== 0 && Math.abs(a - p) > 1 && (a - p) * x + b && [a, b, p, x]; }), r = a * x + b - p * x;
    return { s: '', so: `${EK(a, b)} = ${EK(p, r)} denkleminde <var>x</var> kaçtır?`, c: x, D: [-x, x + 1, x - 1, r - b, a - p, (r + b) / (a - p), (r - b) / (a + p)], eksi: 1, sah: { t: 'yok' },
      sok: [`${EK(a, b)} = ${EK(p, r)}`, `Eşitliği sağlayan ${X}.`, 'x\'li terimleri bir yana, sayıları öbür yana topla. Karşıya geçen terim işaret değiştirir.'],
      why: `${EK(a - p, 0)} = ${num(r)} ${b > 0 ? '−' : '+'} ${Math.abs(b)} = ${num(r - b)}. ${X} = ${num(r - b)} ÷ ${par(a - p)} = ${B(num(x))}.`, d: { a, b, p, r } };
  } },
  /* eşitsizlik, katsayı eksi olabilir */
  esit: { gun: 1, yap() {
    const [a, b, x] = ara(() => { const a = pick([-2, -3, -4, -5, -1, 2, 3, 4]), b = is() * int(1, 12), x = is() * int(1, 9); return a * x + b && [a, b, x]; }), s = pick(['<', '>', '≤', '≥']), r = a * x + b, c = a > 0 ? s : ters(s);
    return { s: '', so: `${EK(a, b)} ${sg(s)} ${num(r)} eşitsizliğinin çözümü hangisidir?`, c: `${c}|${x}`, D: [`${ters(c)}|${x}`, `${c}|${-x}`, `${ters(c)}|${-x}`], f: k => esz(k), sah: { t: 'yok' },
      sok: [`${EK(a, b)} ${sg(s)} ${num(r)}`, `${X}'in alabileceği değerler.`, `Denklem gibi çöz. Dikkat: eşitsizliğin iki yanını <b>eksi</b> bir sayıya bölünce yön değişir.`],
      why: `${EK(a, 0)} ${sg(s)} ${num(r - b)}. ${a < 0 ? `${num(a)}${ek(a, 'e')} bölünce yön değişir: ` : `${a}${ek(a, 'e')} böl: `}${B(esz(`${c}|${x}`))}.`, d: { a, b, r, s } };
  } },
  /* kesirli denklem */
  kesirli: { gun: 1, yap() {
    const z = ara(() => { const m = pick([2, 3, 4]), n = pick([3, 4, 5, 6]), a = is() * int(1, 6), b = is() * int(1, 6), x = int(-6, 12); if (m >= n || (x + a) % m || (x + b) % n || x === 0) return 0; const c = (x + a) / m + (x + b) / n; return c && [m, n, a, b, x, c]; }), [m, n, a, b, x, c] = z, K = (k, d) => `<span class="fr" role="img" aria-label="x ${k > 0 ? 'artı' : 'eksi'} ${Math.abs(k)} bölü ${d}"><span><i>${X}${im(k)}</i><i>${d}</i></span></span>`, e = m * n / gcd(m, n);
    return { s: '', so: `${K(a, m)} + ${K(b, n)} = ${num(c)} denkleminde <var>x</var> kaçtır?`, c: x, D: [-x, x + 2, x - 2, x + 1, c * e, x - 1], eksi: 1, sah: { t: 'yok' },
      sok: [`Paydalar ${m} ve ${n}.`, `Eşitliği sağlayan ${X}.`, `İki yanı ${e} (paydaların en küçük ortak katı) ile çarp; paydalar kalkar. Parantezleri unutma.`],
      why: `${e} ile çarp: ${e / m}(${X}${im(a)}) + ${e / n}(${X}${im(b)}) = ${num(c * e)}. ${EK(e / m + e / n, a * e / m + b * e / n)} = ${num(c * e)}, ${X} = ${B(num(x))}.`, d: { m, n, a, b, c } };
  } },
  /* iki doğrunun grafiğinden çözüm */
  grafik: { gun: 2, yap() {
    const [a, b, p, r, x, y] = ara(() => { const a = pick([1, 2, -1, -2, .5]), p = pick([0, 1, -1, -2, -.5]), x = int(-3, 3), y = int(-3, 3), b = y - a * x, r = y - p * x; return a !== p && x && Math.abs(b) < 6 && Math.abs(r) < 6 && Number.isInteger(b) && Number.isInteger(r) && [a, b, p, r, x, y]; }), t = pick([0, 1, 1]), s = pick(['>', '<']), c = (a > p) === (s === '>') ? '>' : '<';
    return { s: `Grafikte <b style="color:var(--c)">f</b> ve <b style="color:${RK.mavi}">g</b> doğrusal fonksiyonları verilmiştir.`, so: t ? `<var>f</var>(${X}) ${sg(s)} <var>g</var>(${X}) eşitsizliğinin çözümü hangisidir?` : `<var>f</var>(${X}) = <var>g</var>(${X}) denkleminin çözümü kaçtır?`, c: t ? `${c}|${x}` : x, D: t ? [`${ters(c)}|${x}`, `${c}|${y === x ? -y : y}`, `${ters(c)}|${y === x ? -y : y}`, `${c}|${-x}`] : [y, -x, b, r, -y, x + 1].filter(v => v !== x), f: t ? k => esz(k) : undefined, eksi: 1,
      sah: sek({ x: [-7, 7], y: [-5, 5], h: 180 }, D => { const F = x => a * x + b, G = x => p * x + r, ad = (f, h, renk) => { const k = [4.6, -4.6, 3.6, -3.6, 5.6, -5.6].find(u => Math.abs(f(u)) < 4.2 && Math.abs(F(u) - G(u)) > 1.6); return k === undefined ? '' : D.yaz(k, f(k), h, renk, 0, (f === F) === (F(k) > G(k)) ? -13 : 14, 'b hal'); }; return D.zemin() + D.kirik(G, [], RK.mavi) + D.kirik(F, [], RK.ana) + D.nokta(x, y, RK.pembe) + ad(F, 'f', RK.ana) + ad(G, 'g', RK.mavi); }),
      sok: [`Doğrular (${num(x)}, ${num(y)}) noktasında kesişiyor.`, t ? `f'nin g'den ${s === '>' ? 'yüksekte' : 'alçakta'} olduğu ${X} değerleri.` : 'İki fonksiyonun eşit olduğu x.', t ? `Kesişim noktasının hangi yanında f doğrusu g'nin ${s === '>' ? 'üstünde' : 'altında'}? O yandaki x'leri yaz.` : 'Eşit oldukları yer kesişim noktasıdır. Çözüm, bu noktanın x değeridir (y değeri değil).'],
      why: `Kesişim (${num(x)}, ${num(y)}). ${t ? `f, g'nin ${s === '>' ? 'üstünde' : 'altında'} ${c === '>' ? 'sağda' : 'solda'}: ${B(esz(`${c}|${x}`))}.` : `Eşitlik ${B(`${X} = ${num(x)}`)} iken sağlanır.`}`, d: { a, b, p, r, x, y, t, s } };
  } },
  /* ikili eşitsizlik */
  ikili: { gun: 1, yap() {
    const [a, b, p, r] = ara(() => { const a = pick([2, 3, 4, -2, -3]), b = is() * int(1, 7), p = is() * int(1, 15), r = p + int(6, 22); return [a, b, p, r]; }), s1 = pick(['<', '≤']), s2 = pick(['<', '≤']), u = (x, s) => s === '<' ? x > 0 : x >= 0, S = range(-60, 60).filter(x => u(a * x + b - p, s1) && u(r - a * x - b, s2)), c = S.length; if (c < 2) return ara(() => 0, 1);
    return { s: '', so: `${num(p)} ${sg(s1)} ${EK(a, b)} ${sg(s2)} ${num(r)} eşitsizliğini sağlayan kaç <var>x</var> tam sayısı vardır?`, c, D: [c + 1, c - 1, c + 2, r - p, c + 3], sah: { t: 'yok' },
      sok: [`${num(p)} ${sg(s1)} ${EK(a, b)} ${sg(s2)} ${num(r)}`, 'Çözüm aralığındaki tam sayıların sayısı.', `Üç yandan da ${b > 0 ? b + ' çıkar' : -b + ' ekle'}, sonra üç yanı da ${num(a)}${ek(a, 'e')} böl.${a < 0 ? ' Eksiye bölünce iki yön de değişir.' : ''}`],
      why: `${num(p - b)} ${sg(s1)} ${EK(a, 0)} ${sg(s2)} ${num(r - b)}. ${a > 0 ? `${kes(p - b, a)} ${sg(s1)} ${X} ${sg(s2)} ${kes(r - b, a)}` : `${kes(r - b, a)} ${sg(s2)} ${X} ${sg(s1)} ${kes(p - b, a)}`}. ${num(S[0])}${ek(S[0], 'den')} ${num(S[c - 1])}${ek(S[c - 1], 'e')} kadar ${B(c)} tam sayı.`, d: { a, b, p, r, s1, s2 } };
  } },
  /* x aralığından y aralığı */
  aralik: { gun: 1, yap() {
    const [a, b, p, r] = ara(() => { const a = pick([2, 3, -2, -3, -4]), b = is() * int(1, 9), p = is() * int(1, 5), r = p + int(2, 6); return a * p + b !== -(a * r + b) && r && [a, b, p, r]; }), s1 = pick(['<', '≤']), s2 = s1 === '<' ? '≤' : '<', f = k => { const [u, s, t, w] = k.split('|'); return `${num(+u)} ${sg(s)} <var>y</var> ${sg(t)} ${num(+w)}`; }, P = a * p + b, R = a * r + b, c = a > 0 ? [P, s1, s2, R] : [R, s2, s1, P], [u, s, t, w] = c;
    return { s: '', so: `${num(p)} ${sg(s1)} <var>x</var> ${sg(s2)} ${num(r)} ve <var>y</var> = ${EK(a, b)} ise <var>y</var> hangi aralıktadır?`, c: c.join('|'), D: [[u, t, s, w], [u - b, s, t, w - b], [-w, s, t, -u], [u, t, s, w + 1]].map(x => x.join('|')), f, sah: { t: 'yok' },
      sok: [`${num(p)} ${sg(s1)} ${X} ${sg(s2)} ${num(r)}; y = ${EK(a, b)}.`, 'y\'nin alabileceği değerler.', `Eşitsizliği adım adım y'ye dönüştür: önce ${num(a)} ile çarp, sonra ${b > 0 ? b + ' ekle' : -b + ' çıkar'}.${a < 0 ? ' Eksi sayıyla çarpınca yönler değişir.' : ''}`],
      why: `${num(a)} ile çarp: ${a > 0 ? `${num(a * p)} ${sg(s1)} ${EK(a, 0)} ${sg(s2)} ${num(a * r)}` : `${num(a * r)} ${sg(s2)} ${EK(a, 0)} ${sg(s1)} ${num(a * p)}`}. ${b > 0 ? b + ' ekle' : -b + ' çıkar'}: ${B(f(c.join('|')))}.`, d: { a, b, p, r, s1, s2 } };
  } },
  /* iki tarife */
  tarife: { yap() {
    const [ad, A, Z, bir, o] = pick([['Bir fotokopici iki seçenek sunuyor.', 'Üyelik', 'Üyeliksiz', 'sayfa', 'sayfa'], ['Bir spor salonunda iki seçenek var.', 'Kartlı', 'Kartsız', 'giriş', 'girişte'], ['Bir otopark iki seçenek sunuyor.', 'Abone', 'Abonesiz', 'saat', 'saatte']]), [f, p, r, n] = ara(() => { const p = int(2, 9) * (bir === 'sayfa' ? 1 : 10), r = p + int(1, 6) * (bir === 'sayfa' ? 1 : 10), n = int(6, 30); return [n * (r - p), p, r, n]; }), t = pick([0, 1]), c = t ? n + 1 : n;
    return { s: `${ad}${tab(['', 'Sabit ücret', `1 ${bir}`], [[A, TL(f), TL(p)], [Z, TL(0), TL(r)]])}`, so: t ? `${A} seçeneği <u>en az</u> kaç ${bir} için daha ucuz olur?` : `İki seçenek kaç ${bir} için aynı ücrete gelir?`, c, D: [t ? n : n + 1, Math.round(f / r), Math.round(f / p), n - 1, Math.round(f / (r + p)), n + 5], f: x => `${x} ${bir}`, sah: { t: 'yok' },
      sok: [`${A}: ${f} + ${p}x. ${Z}: ${r}x.`, t ? `${A} seçeneğinin ucuz olduğu ilk ${bir} sayısı.` : `Ücretlerin eşit olduğu ${bir} sayısı.`, `x ${bir} için iki ücreti yaz ve ${t ? 'eşitsizliği' : 'denklemi'} kur: ${f} + ${p}x ${t ? '&lt;' : '='} ${r}x.`],
      why: `${f} + ${p}${X} ${t ? '&lt;' : '='} ${r}${X} ise ${f} ${t ? '&lt;' : '='} ${r - p}${X}, ${X} ${t ? '&gt;' : '='} ${n}. ${t ? `En az ${B(`${c} ${bir}`)}.` : B(`${c} ${bir}`)}`, d: { f, p, r, t } };
  } },
  /* biri dolan biri boşalan */
  depo: { yap() {
    const [A, Z, br, ne] = pick([['A deposunda', 'B deposunda', 'L', 'su'], ['Mavi tankta', 'Kırmızı tankta', 'L', 'yağ']]), [a, p, b, r, n] = ara(() => { const p = int(3, 12), r = int(2, 9), n = int(5, 15), b = 5 * int(2, 12), a = b + (p + r) * n; return a % 5 === 0 && a - p * n > 0 && [a, p, b, r, n]; }), t = pick([0, 1, 2]), c = t === 0 ? n : t === 1 ? n + 1 : a - p * n;
    return { s: `${A} ${B(`${a} ${br}`)}, ${Z} ${B(`${b} ${br}`)} ${ne} var. Birincisi dakikada ${B(`${p} ${br}`)} boşalırken ikincisi dakikada ${B(`${r} ${br}`)} doluyor.`, so: t === 0 ? `Kaç dakika sonra ikisinde eşit ${ne} olur?` : t === 1 ? 'Dakikalar tam sayı olarak sayılırsa ikincisindeki miktar <u>ilk kez</u> kaçıncı dakikanın sonunda daha fazla olur?' : `İkisinde eşit ${ne} olduğu anda her birinde kaç litre vardır?`, c, D: t === 2 ? [(a + b) / 2, a - r * n, b + p * n, c + p, c - r] : [n + (t ? 0 : 1), n - 1, Math.round((a - b) / Math.max(1, Math.abs(p - r))), Math.round(a / p), n + 2], f: t === 2 ? x => x + ' ' + br : t ? x => x + '.' : x => x + ' dakika', sah: { t: 'yok' },
      sok: [`${a} − ${p}x ve ${b} + ${r}x.`, t === 0 ? 'Eşit oldukları an.' : t === 1 ? 'İkincisinin öne geçtiği ilk tam dakika.' : 'Eşitlik anındaki miktar.', `x dakika sonraki miktarları yaz, ${t === 1 ? 'eşitsizlik' : 'denklem'} kur: ${b} + ${r}x ${t === 1 ? '&gt;' : '='} ${a} − ${p}x.${t === 2 ? ' x\'i bulunca miktarı da hesapla.' : ''}`],
      why: `${b} + ${r}${X} ${t === 1 ? '&gt;' : '='} ${a} − ${p}${X} ise ${p + r}${X} ${t === 1 ? '&gt;' : '='} ${a - b}, ${X} ${t === 1 ? '&gt;' : '='} ${n}. ${t === 0 ? B(`${n} dakika`) : t === 1 ? `İlk tam dakika ${B(`${c}.`)}` : `${b} + ${r} · ${n} = ${B(`${c} ${br}`)}.`}`, d: { a, p, b, r, t } };
  } },
  /* grup bileti */
  grup: { yap() {
    const [yer, k] = pick([['Bir müzede', 'kişi'], ['Bir hayvanat bahçesinde', 'kişi'], ['Bir planetaryumda', 'kişi']]), [t, g] = ara(() => { const t = 5 * int(6, 24), g = 50 * int(12, 60); return g % t && g / t > 8 && g / t < 40 && [t, g]; }), c = Math.floor(g / t) + 1;
    return { s: `${yer} bilet kişi başı ${B(TL(t))}; istenirse gruplar kişi sayısına bakılmadan toplam ${B(TL(g))} ödüyor.`, so: 'Grup ücretinin daha kazançlı olması için grup <u>en az</u> kaç kişi olmalıdır?', c, D: [c - 1, c + 1, Math.round(g / t / 2), c + 5, c - 2], f: x => `${x} ${k}`, sah: { t: 'yok' },
      sok: [`Tek tek: ${t} · x TL. Grup: ${g} TL.`, 'Grup ücretinin daha az tuttuğu en küçük kişi sayısı.', `Eşitsizliği kur: ${t}x &gt; ${g}. x bir tam sayı olmalı.`],
      why: `${t}${X} &gt; ${num(g)} ise ${X} &gt; ${num(g)} ÷ ${t}. ${t} · ${c - 1} = ${num(t * (c - 1))} yetmez, ${t} · ${c} = ${num(t * c)} geçer: ${B(`${c} kişi`)}.`, d: { t, g } };
  } },
  /* çözüm kümesi ℝ ya da boş */
  parametre: { gun: 1, yap() {
    const [m, n, p] = ara(() => { const m = is() * int(1, 6), n = is() * int(1, 9), p = int(2, 9); return p + m !== 0 && p !== m && [m, n, p]; }), t = pick([0, 1]), a = p + m, c = t ? a : a + n;
    return { s: '', so: t ? `(<var>a</var>${im(-m)})${X}${im(n)} = ${EK(p, n > 0 ? n + 2 : n - 2)} denkleminin çözüm kümesi <u>boş küme</u> ise <var>a</var> kaçtır?` : `(<var>a</var>${im(-m)})${X}${im(n)} = ${p}${X} + <var>b</var> denkleminin çözüm kümesi <u>ℝ</u> ise <var>a</var> + <var>b</var> kaçtır?`, c, D: [p - m, t ? a + n : a - n, t ? n : a, t ? m : p + n, -c, c + 1], eksi: 1, sah: { t: 'yok' },
      sok: [t ? 'Hiçbir x denklemi sağlamıyor.' : 'Bütün gerçek sayılar denklemi sağlıyor.', t ? '<var>a</var>' : '<var>a</var> + <var>b</var>', `x'in katsayıları iki yanda aynı olursa x'ler gider. Kalan sayılar ${t ? 'farklıysa eşitlik hiç olmaz' : 'da aynıysa eşitlik hep doğrudur'}.`],
      why: `Katsayılar eşit olmalı: <var>a</var>${im(-m)} = ${p}, <var>a</var> = ${t ? B(num(a)) : num(a)}. ${t ? `x'ler gidince bir yanda ${num(n)}, öbür yanda ${num(n > 0 ? n + 2 : n - 2)} kalır; eşit olmadıkları için hiçbir ${X} sağlamaz.` : `Sayılar da eşit: <var>b</var> = ${num(n)}. Toplam ${B(num(c))}.`}`, d: { m, n, p, t } };
  } },
  /* harcama sınırı */
  sinir: { yap() {
    const [k] = take(KISI, 1), [ne, sabit, yer] = pick([['davetiye', 'kalıp ücreti', 'Matbaa'], ['tişört baskısı', 'tasarım ücreti', 'Atölye'], ['fotoğraf baskısı', 'kargo ücreti', 'Stüdyo']]), [f, p, T] = ara(() => { const f = 10 * int(4, 20), p = int(6, 35), T = 50 * int(10, 40); return (T - f) % p && (T - f) / p > 6 && (T - f) / p < 90 && [f, p, T]; }), c = Math.floor((T - f) / p);
    return { s: `${yer}, ${ne} için bir kez ${B(TL(f))} ${sabit} ve tane başına ${B(TL(p))} alıyor. ${k[1]} ${B(TL(T))} parası var.`, so: `${k[0]} <u>en çok</u> kaç tane yaptırabilir?`, c, D: [c + 1, Math.floor(T / p), Math.floor((T + f) / p), c - 1, c + 2], sah: { t: 'yok' },
      sok: [`${f} + ${p}x, en çok ${num(T)}.`, 'x\'in alabileceği en büyük tam sayı.', `Eşitsizliği kur: ${f} + ${p}x ≤ ${num(T)}. Sonuç tam sayı değilse aşağı yuvarla.`],
      why: `${p}${X} ≤ ${num(T)} − ${f} = ${num(T - f)}. ${p} · ${c} = ${num(p * c)} sığar, ${p} · ${c + 1} = ${num(p * (c + 1))} sığmaz: ${B(c)}.`, d: { f, p, T } };
  } }
};
const bulD = h => { for (const m of [2, 1, 3, -1, -2, 4, -3, .5, 1.5, 2.5, -4, -.5, -1.5, 0]) { const n = h.q - (m - h.p) * h.x; if (m !== h.p && Number.isInteger(n) && Math.abs(n) <= 6 && (!h.y || (m > h.p ? 1 : -1) === h.y)) return [m, n]; } return null; };
const kesis = ([m, n, p, q]) => Math.abs(m - p) < .01 ? null : (q - n) / (m - p), sayY = x => num(yv(x, 1)), cozH = ([m, n, p, q]) => { const x = kesis([m, n, p, q]); return x === null ? `<small>${Math.abs(n - q) < .01 ? 'Doğrular çakışık' : `Paralel: ${n > q ? 'f hep üstte' : 'g hep üstte'}`}</small>` : `<small>f = g: ${X} = ${sayY(x)}</small><small>f &gt; g: ${X} ${m > p ? '&gt;' : '&lt;'} ${sayY(x)}</small>`; };
/* f, g ve f > g olan yerin x ekseninde yeşil şeridi */
const ikiD = (m, n, p, q, D, h) => { const x = kesis([m, n, p, q]), F = x => m * x + n, G = x => p * x + q, a = x === null ? (n > q ? [D.sol, D.sag] : null) : m > p ? [Math.max(x, D.sol), D.sag] : [D.sol, Math.min(x, D.sag)]; return D.zemin() + (a && a[1] > a[0] ? D.cizgi([[a[0], 0], [a[1], 0]], RK.yesil, 'x') : '') + (x !== null && Math.abs(x) < 9 ? D.cizgi([[x, 0], [x, F(x)]], RK.pembe, 'n') : '') + D.kirik(G, [], RK.mavi, h || '') + D.kirik(F, [], RK.ana) + (x !== null && Math.abs(x) < 9 ? D.nokta(x, 0, RK.yesil, '', 1) + D.nokta(x, F(x), RK.pembe) : ''); };
const mN = { ad: '<var>m</var>', oku: 'f fonksiyonunun eğimi', min: -4, max: 4, by: .5, v: 1 }, nN = { ad: '<var>n</var>', oku: 'f fonksiyonunun sabiti', min: -6, max: 6, v: 1 };
L.durak({ g: 9, t: 'nic', id: 'g9-denklem', ic: '&lt; =', ad: 'Denklem ve Eşitsizlik', konu: 'Doğrusal denklem, eşitsizlik ve problemleri', kod: 'MAT.9.2.3',
  hatirla: ['Denklemin çözümü, iki doğrunun <b>kesiştiği yerin x\'idir</b>.', 'Eşitsizliğin iki yanı <b>eksi</b> bir sayıyla çarpılır ya da bölünürse <b>yön değişir</b>.', 'Problemde önce bilinmeyene x de, sonra denklemi ya da eşitsizliği kur.'],
  goster: { x: [-5.5, 6.5], y: [-5.5, 6.5], p: [mN, nN, { ad: '<var>p</var>', oku: 'g fonksiyonunun eğimi', min: -4, max: 4, by: .5, v: 0 }, { ad: '<var>q</var>', oku: 'g fonksiyonunun sabiti', min: -6, max: 6, v: 4 }],
    ciz: (v, D) => ikiD(...v, D), yazi: v => `<b>${fx('f', dog(v[0], v[1]))}</b><br><span style="color:${RK.mavi}">${fx('g', dog(v[2], v[3]))}</span>${cozH(v)}`,
    adim: [{ v: [1, 1, 0, 4], s: '<b>x + 1 = 4</b> denklemi: turuncu f(x) = x + 1 ile mavi g(x) = 4 nerede aynı yükseklikte? Kesişimin x\'i çözümdür: <b>3</b>.' }, { v: [2, -1, 0, 3], s: '<b>2x − 1 = 3:</b> doğrular (2, 3) noktasında kesişir. Çözüm x = 2; y değeri olan 3 değil.' }, { v: [2, -1, -1, 5], s: 'İki yanda da x varsa iki doğru da eğiktir: <b>2x − 1 = −x + 5</b>. Çözüm yine kesişimin x\'i: 2.' }, { v: [2, -1, -1, 5], ms: 0, s: '<b>2x − 1 &gt; −x + 5</b> eşitsizliği: turuncu mavinin <b>üstünde</b> nerede? Yeşil şerit: x &gt; 2.' }, { v: [-1, 3, 0, 1], s: '<b>−x + 3 &gt; 1:</b> f azalan, bu yüzden üstte olduğu yer <b>solda</b>: x &lt; 2. Eksiye bölünce yön işte bundan değişir.' }, { v: [1, 2, 1, -2], s: 'Eğimler eşitse doğrular paraleldir: <b>x + 2 = x − 2</b> denkleminin çözümü yok, x + 2 &gt; x − 2 ise hep doğru.' }] },
  oyna: { p: [mN, nN], v0: [1, 1], x: [-5.5, 6.5], y: [-5.5, 6.5],
    soru: h => h.y ? `<b>f</b> doğrusunu öyle ayarla ki <var>f</var>(${X}) &gt; <var>g</var>(${X}) eşitsizliğinin çözümü <b>${X} ${h.y > 0 ? '&gt;' : '&lt;'} ${num(h.x)}</b> olsun.` : `<b>f</b> doğrusunu öyle ayarla ki <var>f</var>(${X}) = <var>g</var>(${X}) denkleminin çözümü <b>${X} = ${num(h.x)}</b> olsun.`,
    hedef: i => ara(() => { const h = { p: i < 1 ? 0 : pick([0, 1, -1, .5, -.5, 2]), q: is() * int(1, 5), x: is() * int(1, 4), y: i < 2 ? 0 : i === 2 ? 1 : i === 3 ? -1 : is() }; return Math.abs(h.p * h.x + h.q) < 6 && bulD(h) && h; }), coz: h => bulD(h),
    ok: ([m, n], h) => m !== h.p && Math.abs((h.q - n) / (m - h.p) - h.x) < 1e-9 && (!h.y || (m > h.p ? 1 : -1) === h.y),
    ciz: ([m, n], h, D) => ikiD(m, n, h.p, h.q, D, 'h'), yazi: ([m, n], h) => `<b>${fx('f', dog(m, n))}</b><br><span style="color:${RK.mavi}">${fx('g', dog(h.p, h.q))}</span>${cozH([m, n, h.p, h.q])}` } },
  DEN, [['coz', 'esit', 'grafik', 'kesirli', 'aralik'], ['ikili', 'tarife', 'grup', 'grafik', 'sinir'], ['depo', 'parametre', 'ikili', 'tarife', 'kesirli']]);
L.test(9, 'nic', 'Nicelikler ve Değişimler');
})();
