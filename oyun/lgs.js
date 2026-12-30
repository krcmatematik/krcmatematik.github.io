/* KRC Oyunlarım — LGS Durağı: geçmiş yılların LGS sorularının ölçtüğü beceriler, KRC'nin kendi hikâyesi, sayıları ve çizimiyle.
   Her kalıp { y: benzerinin çıktığı yıl, yap() → { s: hikâye, so: soru, c: cevap, D: çeldiriciler, f: yazılış, sah: sahne, sok: [verilen, istenen, yol], why, d } }
   d alanındaki sayılardan cevap, testte (oyun_kontrol.js) ikinci bir yolla yeniden hesaplanır. */
(function () {
'use strict';
const O = window.KRCOyun, U = O.U, E = O.E, { int, pick, shuf, take, gcd, lcm, divisors, range, sum, num, opts, svg, f1, txt, line } = U;
const B = s => `<b>${s}</b>`, ara = (f, n) => { for (let i = 0; i < (n || 4000); i++) { const z = f(); if (z) return z; } throw new Error('LGS: sayı bulunamadı'); };
const KISI = [['Defne', "Defne'nin"], ['Kerem', "Kerem'in"], ['Elif', "Elif'in"], ['Mert', "Mert'in"], ['Nil', "Nil'in"], ['Emre', "Emre'nin"], ['Duru', "Duru'nun"], ['Bora', "Bora'nın"], ['Selin', "Selin'in"], ['Arda', "Arda'nın"]];
const bas = s => String(s).charAt(0).toLocaleUpperCase('tr') + String(s).slice(1), R1 = '#4F9BD6', R2 = '#E9A53B';

/* ================= Kalıplar: Çarpanlar ve Katlar ================= */
const KAT = {
  /* en büyük iki çarpandan sayının kendisi */
  ikiCarpan: { y: 2022, yap() {
    const [k, m] = take(KISI, 2), [ne, yer] = pick([['pul', 'albümüne'], ['misket', 'kavanozuna'], ['çıkartma', 'defterine'], ['kart', 'kutusuna']]);
    const sayi = () => ara(() => { const n = int(12, 98), d = divisors(n); return d.length >= 4 && [n, d[d.length - 2], d[d.length - 3]]; }), [a, b] = ara(() => { const x = sayi(), y = sayi(); return x[0] !== y[0] && x[1] !== y[1] && [x, y]; });
    const v = a[1] + a[2] + b[1] + b[2], kal = a[0] + b[0] - v, t = pick([0, 1]), c = t ? kal : a[0] + b[0];
    return { s: `${k[1]} ve ${m[1]} ${ne} sayılarının, <u>kendileri hariç</u> en büyük iki çarpanı yazılmıştır.<span class="lgT"><i>${k[0]}: ${B(a[1])} ve ${B(a[2])}</i><i>${m[0]}: ${B(b[1])} ve ${B(b[2])}</i></span>${t ? `İkisi de kendi satırındaki iki sayının toplamı kadar ${ne} dağıtmıştır.` : ''}`,
      so: t ? `Buna göre ikisinde toplam kaç ${ne} kalmıştır?` : `Buna göre ikisinin toplam kaç ${ne} vardır?`, c, D: [t ? a[0] + b[0] : kal, v, a[0] + b[0] - a[1] - b[1], a[1] * 2 + b[1] * 2, c + 6, c - 5],
      sah: { t: 'bolen', v: int(6, 11) * 2 }, sok: [`Sayıların kendisi dışındaki en büyük iki çarpanı: ${a[1]}, ${a[2]} ve ${b[1]}, ${b[2]}.`, t ? `Önce sayıların kendisi, sonra dağıtılanlar çıkınca kalan.` : 'İki sayının toplamı.', 'Büyük çarpan, sayının kendisinden küçük en büyük böleni. Onu 2 ile, 3 ile, 5 ile çarpıp dene: hangi sayının en büyük iki çarpanı bunlar olur?'],
      why: `${a[1]} · ${a[0] / a[1]} = ${B(a[0])} ve ${b[1]} · ${b[0] / b[1]} = ${B(b[0])}. ${t ? `Toplam ${a[0] + b[0]}, dağıtılan ${v}, kalan ${B(kal)}.` : `Toplam ${B(c)}.`}`, d: { a: a.slice(1), b: b.slice(1), t } };
  } },
  /* eklenince aralarında asal */
  cuval: { y: 2023, yap() {
    const [ad, br, ne] = pick([['yem çuvalında', 'kg', 'yem'], ['kum torbasında', 'kg', 'kum'], ['gübre torbasında', 'kg', 'gübre'], ['pirinç çuvalında', 'kg', 'pirinç']]), a = int(24, 58), b = int(10, 21);
    const iyi = ara(() => { const x = int(2, 9), y = int(2, 9); return x !== y && gcd(a + x, b + y) === 1 && [x, y]; }), D = [], G = new Set();
    ara(() => { const x = int(2, 9), y = int(2, 9), g = gcd(a + x, b + y), k = x + '-' + y; if (g > 1 && !G.has(k) && (D.length || g > 2)) { G.add(k); D.push([x, y]); } return D.length === 3; });
    return { s: `İki ${ad} ${B(`${a} ${br}`)} ve ${B(`${b} ${br}`)} ${ne} vardır. İkisine de biraz ${ne} eklenince içlerindeki ${ne} miktarları <u>aralarında asal</u> sayılar olmuştur.`,
      so: `Eklenen ${ne} miktarları sırasıyla hangisi olabilir?`, c: iyi.join('-'), D: D.map(x => x.join('-')), f: x => { const [p, r] = x.split('-'); return `${p} ${br} ve ${r} ${br}`; },
      sah: { t: 'cuval', a, b, br }, sok: [`Başlangıçta ${a} ve ${b}.`, 'Ekledikten sonra aralarında asal olan çift.', "Şıkları tek tek ekle. Yeni iki sayının 1'den başka ortak böleni kalmamalı: 2, 3, 5 ve 7 ile dene."],
      why: `${a} + ${iyi[0]} = ${a + iyi[0]} ve ${b} + ${iyi[1]} = ${b + iyi[1]}: ortak bölenleri yalnız ${B(1)}. Öteki şıklarda ortak bölen kalıyor, örneğin ${a + D[0][0]} ile ${b + D[0][1]} ikisi de ${gcd(a + D[0][0], b + D[0][1])}${U.ek(gcd(a + D[0][0], b + D[0][1]), 'e')} bölünür.`, d: { a, b } };
  } },
  /* eşit sayılar farklı sayıda torbaya */
  takas: { y: 2023, yap() {
    const [k, m] = take(KISI, 2), [ne, neyi, kap, kapa, tek] = pick([['ceviz', 'cevizi', 'kese', 'keseye', 'kesesini'], ['boncuk', 'boncuğu', 'kutu', 'kutuya', 'kutusunu'], ['çıkartma', 'çıkartması', 'zarf', 'zarfa', 'zarfını'], ['fındık', 'fındığı', 'kavanoz', 'kavanoza', 'kavanozunu']]), [p, q] = pick([[3, 4], [3, 5], [4, 5], [4, 6], [5, 6], [2, 5], [2, 7], [3, 7], [6, 8]]), L = lcm(p, q), s = 10 * int(Math.max(3, Math.ceil(L / 10)), 11), N = L * (Math.floor(s / L) + 1), t = pick([0, 1]);
    const A = N / p, Z = N / q, c = t ? N - Z + A : N - A + Z;
    return { s: `${k[0]} ile ${m[1]} ${ne} sayıları eşittir ve ${s}${U.ek(s, 'den')} fazladır. ${k[0]} hepsini ${B(p)} ${kapa}, ${m[0]} ise ${B(q)} ${kapa} eşit sayıda ve hiç artmadan koymuştur. Sonra birer ${tek} değiştirmişlerdir.`,
      so: `${(t ? m : k)[1]} şimdi <u>en az</u> kaç ${neyi} vardır?`, c, D: [t ? N - A + Z : N - Z + A, N, L - L / q + L / p, c + L, N + A, c - 2],
      sah: { t: 'bol', ad: `Kaç ${ne}`, v: L * 2 - 1, min: 2, max: 160, R: [{ ad: k[0], bol: p, kap }, { ad: m[0], bol: q, kap }] },
      sok: [`Sayılar eşit, ${s}${U.ek(s, 'den')} fazla. Hem ${p}${U.ek(p, 'e')} hem ${q}${U.ek(q, 'e')} tam bölünüyor.`, `Değişimden sonra ${(t ? m : k)[1]} elindeki en az sayı.`, `Sayı, ${p} ile ${q}${U.ek(q, 'in')} ortak katı: önce EKOK, sonra ${s}${U.ek(s, 'den')} büyük ilk kat. En son bir kendi kabını çıkar, ötekininkini ekle.`],
      why: `EKOK(${p}, ${q}) = ${L}, ${s}${U.ek(s, 'den')} büyük ilk katı ${B(N)}. Kaplarında ${A} ve ${Z} tane var: ${N} − ${t ? Z : A} + ${t ? A : Z} = ${B(c)}.`, d: { p, q, s, t } };
  } },
  /* aynı çuvallar iki kez tartılıyor */
  kantar: { y: 2020, yap() {
    const [ne, cl, clar, cin] = pick([['patates', 'çuval', 'çuvallar', 'çuvalın'], ['kömür', 'torba', 'torbalar', 'torbanın'], ['gübre', 'çuval', 'çuvallar', 'çuvalın'], ['çimento', 'torba', 'torbalar', 'torbanın']]);
    const z = ara(() => { const g = 12 * int(4, 8), u = int(5, 11), v = u + int(3, 9); if (gcd(u, v) > 1) return 0; const K = 5 * int(5, 9), D = divisors(g).filter(x => x < K), m = D[D.length - 1]; return g > K && m >= 12 && g * v <= 1500 && (v - u) * g / m <= 60 && [g * u, g * v, K, m, g]; }), [t1, t2, K, m, g] = z, c = (t2 - t1) / m;
    return { s: `Kütleleri eşit, kilogram cinsinden tam sayı ve ${B(`${K} kg`)}'dan az olan ${ne} ${clar}ı tartılınca toplam ${B(`${t1} kg`)} gelmiştir. Aynı ${clar}dan biraz daha konunca toplam ${B(`${t2} kg`)} olmuştur.`,
      so: `Sonradan <u>en az</u> kaç ${cl} konmuştur?`, c, D: [(t2 - t1) / g, t2 / m, t1 / m, c * 2, c + 3, c - 2],
      sah: { t: 'bol', ters: 1, ad: `Bir ${cl} kaç kg`, v: 10, min: 2, max: K - 1, R: [{ ad: 'İlk tartım', top: t1, kap: cl, br: 'kg' }, { ad: 'Son tartım', top: t2, kap: cl, br: 'kg' }] },
      sok: [`Toplamlar ${t1} kg ve ${t2} kg. Bir ${cl} ${K} kg'dan az.`, `Eklenen ${cl} sayısının en azı.`, `Bir ${cin} kütlesi iki toplamı da böler. En az ${cl} için bu kütle olabildiğince büyük olmalı, ama ${K}${U.ek(K, 'den')} küçük kalmalı.`],
      why: `EBOB(${t1}, ${t2}) = ${g}, ama ${K} kg'dan küçük olmalı. ${g}${U.ek(g, 'in')} uygun en büyük böleni ${B(m)}. Eklenen: (${t2} − ${t1}) ÷ ${m} = ${B(c)}.`, d: { t1, t2, K } };
  } },
  /* terazi dengede, ekranda yalnız yüzler basamağı görünüyor */
  gizliRakam: { y: 2025, yap() {
    const [A, Z] = pick([['bilye', 'zar'], ['düğme', 'boncuk'], ['gofret', 'çikolata'], ['silgi', 'kalemtıraş'], ['deniz kabuğu', 'çakıl taşı']]);
    const [m, n, h, k] = ara(() => { const m = int(3, 9), n = m + int(1, 5); if (gcd(m, n) > 1) return 0; const h = int(1, 9), K = range(1, 300).filter(k => Math.floor(2 * m * n * k / 100) === h); return K.length === 1 && K[0] > 1 && K[0] * n < 100 && [m, n, h, K[0]]; }), t = pick([0, 1]), a = n * k, b = m * k, c = t ? b : a, T = 2 * m * n * k;
    return { s: `${B(m)} özdeş ${A} ile ${B(n)} özdeş ${Z} terazide dengededir. Kütleleri gram cinsinden doğal sayıdır. Hepsi birlikte tartılınca üç basamaklı bir sayı çıkmış, yalnız yüzler basamağı okunabilmiştir.<span class="lgE" role="img" aria-label="Ekranda ${h}, sonraki iki rakam okunmuyor">${h}<i></i><i></i><em>g</em></span>`,
      so: `Buna göre 1 ${t ? Z : A} kaç gramdır?`, c, f: x => x + ' g', D: [t ? a : b, c + (t ? m : n), c - (t ? m : n), k, T / (m + n) | 0, c + 1],
      sah: { t: 'terazi', br: 'g', top: 1, sol: { ad: A, n: m, r: R1 }, sag: { ad: Z, n, r: R2 }, st: [{ ad: `1 ${A}`, k: 'b0', v: 5, min: 1, max: 99, br: ' g' }, { ad: `1 ${Z}`, k: 'b1', v: 5, min: 1, max: 99, br: ' g' }] },
      sok: [`${m} ${A} = ${n} ${Z}. Toplam kütle ${h}00 ile ${h}99 g arasında.`, `Bir ${t ? Z : A} kaç gram.`, `Bir kefedeki kütle hem ${m}${U.ek(m, 'in')} hem ${n}${U.ek(n, 'in')} katı. İki kefe birlikte ${2 * m * n}${U.ek(2 * m * n, 'in')} katı olur: hangi kat ${h}00 ile ${h}99 arasında?`],
      why: `Bir kefe EKOK(${m}, ${n}) = ${m * n}${U.ek(m * n, 'in')} katı, toplam ${2 * m * n}${U.ek(2 * m * n, 'in')} katı. Yüzler basamağı ${h} olan tek kat ${B(T)}. Bir kefe ${T / 2} g: ${T / 2} ÷ ${t ? n : m} = ${B(c + ' g')}.`, d: { m, n, h, t } };
  } },
  /* en az paket, bozuk çıkanlar */
  paket: { y: 2026, yap() {
    const [A, Z, boz, kap, ne] = pick([['kırmızı elma', 'yeşil elma', 'çürük', 'kasa', 'elma'], ['tükenmez kalem', 'kurşun kalem', 'kırık', 'kutu', 'kalem'], ['sade kurabiye', 'çilekli kurabiye', 'kırık', 'paket', 'kurabiye'], ['mavi balon', 'sarı balon', 'delik', 'paket', 'balon']]), [kda, kin, ka, kla] = { kasa: ['kasada', 'kasaların', 'kasaya', 'kasalara'], kutu: ['kutuda', 'kutuların', 'kutuya', 'kutulara'], paket: ['pakette', 'paketlerin', 'pakete', 'paketlere'] }[kap], Boz = bas(boz);
    const z = ara(() => { const g = int(6, 15), u = int(7, 19), v = int(7, 19), x = int(g + 1, 3 * g), y = int(2, 2 * g); return u !== v && gcd(u, v) === 1 && x % g && y % g && x !== y && Math.ceil(x / g) + Math.ceil(y / g) > Math.ceil((x + y) / g) && [g, u, v, x, y]; }), [g, u, v, x, y] = z, a = g * u, b = g * v, p = Math.ceil(x / g), r = Math.ceil(y / g), c = u + v - p - r;
    return { s: `${B(a)} ${A} ile ${B(b)} ${Z}, her ${kda} eşit sayıda ve tek çeşit ${ne} olacak biçimde <u>en az</u> sayıda ${kap} kullanılarak ayrılmıştır. Sonra ${B(x)} ${A} ile ${B(y)} ${Z} ${boz} çıkmıştır.`,
      so: `İçinde ${boz} ${ne} bulunmayan ${kin} sayısı <u>en fazla</u> kaçtır?`, c, D: [u + v, u + v - Math.ceil((x + y) / g), c + p + 1, c - 1, c + 2, u + v - 2],
      sah: { t: 'bol', ters: 1, ad: `Bir ${kda} kaç tane`, v: 4, min: 2, max: 30, R: [{ ad: A, top: a, kap }, { ad: Z, top: b, kap }] },
      sok: [`${a} ve ${b} ürün, ${kap} başına eşit sayıda. ${Boz}: ${x} ve ${y}.`, `${Boz} ürün bulunmayan en fazla ${kap}.`, `En az ${kap} için ${kap} başına ürün en çok olmalı: EBOB. Temiz ${kap} en fazla olsun diye ${boz} olanların hepsi olabildiğince aynı ${kla} doldurulmuş say; iki çeşit birbirine karışmaz.`],
      why: `EBOB(${a}, ${b}) = ${g}: ${u} + ${v} = ${u + v} ${kap}. ${x} ${boz} en az ${p} ${ka}, ${y} ${boz} en az ${r} ${ka} sığar. ${u + v} − ${p} − ${r} = ${B(c)}.`, d: { a, b, x, y } };
  } },
  /* parası eşit bölünüyor, fiyatlar farklı */
  ikiFiyat: { y: 2019, yap() {
    const k = pick(KISI), [A, Z, ne, yer] = pick([['çam', 'ceviz', 'fidan', 'okulun bahçesine dikiyor'], ['lale', 'sümbül', 'soğan', 'parka götürüyor'], ['çizgili', 'kareli', 'defter', 'köy okuluna gönderiyor'], ['suluboya', 'pastel boya', 'kutu', 'anaokuluna veriyor']]);
    const z = ara(() => { const p = 5 * int(4, 16), q = p + 5 * int(1, 8), f = int(3, 9), M = f * p * q / (q - p); return Number.isInteger(M) && M % p === 0 && M % q === 0 && M / q >= 3 && M <= 1500 && [p, q, f, M]; }), [p, q, f, M] = z, L = lcm(p, q);
    return { s: `${k[0]} parasının yarısıyla tanesi ${B(`${p} TL`)} olan ${A} ${ne === 'fidan' ? 'fidanlarından' : ne === 'soğan' ? 'soğanlarından' : ne === 'defter' ? 'defterlerden' : 'kutularından'}, öteki yarısıyla tanesi ${B(`${q} TL`)} olan ${Z} ${ne === 'fidan' ? 'fidanlarından' : ne === 'soğan' ? 'soğanlarından' : ne === 'defter' ? 'defterlerden' : 'kutularından'} alıyor. Aynı çeşitten ${B(f)} tanesini kendine ayırıp kalanların hepsini ${yer}. Kalanlarda iki çeşidin sayısı eşittir.`,
      so: `${k[0]} toplam kaç lira harcamıştır?`, c: 2 * M, f: x => num(x) + ' TL', D: [M, 2 * L, f * (p + q), 2 * M + 2 * L, 2 * M - 2 * p, M + L],
      sah: { t: 'terazi', br: 'TL', ad: ['Yarısı', 'Öteki yarısı'], sol: { ad: A, b: p, r: R1 }, sag: { ad: Z, b: q, r: R2 }, st: [{ ad: A, k: 'n0', v: 2, min: 1, max: 60, br: '' }, { ad: Z, k: 'n1', v: 2, min: 1, max: 60, br: '' }], fark: 1 },
      sok: [`İki çeşide eşit para: ${p} TL'lik ve ${q} TL'lik. ${f} tane ayrılınca sayılar eşitleniyor.`, 'Harcanan paranın tamamı (iki yarı birlikte).', `Ucuz olandan daha çok alınır, fark ${f} tane. İki yarı da ${p} ile ${q}${U.ek(q, 'in')} ortak katı: EKOK kadar para için kaç tane fark ediyor?`],
      why: `EKOK(${p}, ${q}) = ${L} TL ile ${L / p} ve ${L / q} tane alınır, fark ${L / p - L / q}. Fark ${f} olsun diye ${f / (L / p - L / q)} katı: yarısı ${num(M)} TL, tamamı ${B(num(2 * M) + ' TL')}.`, d: { p, q, f } };
  } },
  /* iki çeşit süs, kütleler eşit, toplam sınırlı */
  sus: { y: 2020, yap() {
    const [ad, A, Z] = pick([['bir uçurtmanın kuyruğuna', 'mavi fiyonk', 'sarı fiyonk'], ['bir avizeye', 'küçük kristal', 'büyük kristal'], ['bir rüzgâr çanına', 'ince çubuk', 'kalın çubuk'], ['bir duvar süsüne', 'küçük ponpon', 'büyük ponpon']]);
    const z = ara(() => { const a = int(2, 8), b = a + int(1, 6), L = lcm(a, b), S = 10 * int(9, 32), k = Math.ceil(S / (2 * L)) - 1; return gcd(a, b) < a && k >= 2 && k <= 6 && S % (2 * L) && L <= 72 && [a, b, L, S, k]; }), [a, b, L, S, k] = z, c = k * (L / a - L / b);
    return { s: `Tanesi ${B(`${a} g`)} olan ${A} ve tanesi ${B(`${b} g`)} olan ${Z} ${ad} asılmıştır. İki çeşidin toplam kütleleri birbirine eşittir ve asılanların hepsi ${B(`${S} g`)}'dan azdır.`,
      so: `İki çeşidin sayıları arasındaki fark <u>en fazla</u> kaçtır?`, c, D: [(k + 1) * (L / a - L / b), 2 * c, k * (L / a + L / b), L / a - L / b, c - 1, c + 2],
      sah: { t: 'terazi', br: 'g', top: 1, sol: { ad: A, b: a, r: R1 }, sag: { ad: Z, b, r: R2 }, st: [{ ad: A, k: 'n0', v: 1, min: 1, max: 99, br: '' }, { ad: Z, k: 'n1', v: 1, min: 1, max: 99, br: '' }] },
      sok: [`Kütleler eşit; toplam ${S} g'dan az.`, 'Sayıları arasındaki farkın en büyüğü.', `Bir çeşidin kütlesi ${a} ile ${b}${U.ek(b, 'in')} ortak katı. İkisi birlikte ${S}${U.ek(S, 'den')} küçük kalacak en büyük katı bul, sonra kaç tane ettiklerine bak.`],
      why: `EKOK(${a}, ${b}) = ${L}. Toplam 2 · ${L} = ${2 * L}${U.ek(2 * L, 'in')} katı ve ${S}${U.ek(S, 'den')} küçük: en çok ${2 * L * k}. Çeşit başına ${L * k} g: ${L * k / a} − ${L * k / b} = ${B(c)}.`, d: { a, b, S } };
  } },
  /* alanlardan ortak kenar: kâğıdın alanı */
  kagit: { y: 2021, yap() {
    const [ad, br, bo] = pick([['bir karton', 'cm', 'cm²'], ['bir hobi bahçesi', 'm', 'm²'], ['bir sınıf panosu', 'dm', 'dm²'], ['bir çocuk parkı', 'm', 'm²']]);
    const z = ara(() => { const [g, h] = take([3, 5, 7, 11, 13], 2), A = take(range(2, 7), 2), Z = take(range(2, 7), 2), H = Math.max(sum(A), sum(Z)) + 2; if (gcd(A[0], A[1]) > 1 || gcd(Z[0], Z[1]) > 1 || sum(A) === sum(Z)) return 0; const G = g + h, c = G * (H + int(0, 2)), D = []; [G * (H - 1), G * (H - 2), c + g, c - h, c + h, c - g, c + 2].forEach(x => { if (x > 0 && !(x % G === 0 && x / G >= H) && D.indexOf(x) < 0) D.push(x); }); return D.length >= 3 && [g, h, A, Z, H, c, D]; }), [g, h, A, Z, H, c, D] = z;
    return { s: `Dikdörtgen biçimindeki ${ad} altı dikdörtgen bölüme ayrılmış, dördünün alanı ${bo} olarak yazılmıştır. Bütün kenarlar ${br} cinsinden <u>1'den büyük</u> doğal sayılardır.`,
      so: `Tamamının alanı kaç ${bo} olabilir?`, c, D: shuf(D.slice(0, 2).concat(take(D.slice(2), 2))), sah: { t: 'plan', br, K: [A.map(x => x * g), Z.map(x => x * h)] },
      sok: [`Soldaki sütunda ${A[0] * g} ve ${A[1] * g}, sağdaki sütunda ${Z[0] * h} ve ${Z[1] * h}.`, 'Bütün dikdörtgenin alanı (hangisi olabilir).', `Alt alta duran bölümlerin eni ortaktır: en, iki alanın 1'den büyük ortak böleni. Toplam eni bul; boyda alttaki boş bölümün de en az 2 olduğunu unutma.`],
      why: `Solda ortak en ${g}, sağda ${h}: toplam en ${B(g + h)}. Boylar ${A[0]} + ${A[1]} = ${sum(A)} ve ${Z[0]} + ${Z[1]} = ${sum(Z)}; altta en az 2 daha var, boy en az ${H}. Alan ${g + h}${U.ek(g + h, 'in')} katı ve en az ${(g + h) * H}: ${B(c)} = ${g + h} · ${c / (g + h)}.`, d: { K: [A.map(x => x * g), Z.map(x => x * h)] } };
  } },
  /* üst üste dizilen kutular: hangisi olamaz */
  kule: { y: 2020, yap() {
    const [ne, br] = pick([['minder', 'cm'], ['koli', 'cm'], ['tahta blok', 'cm'], ['kitap kutusu', 'cm']]);
    const z = ara(() => { const K = take(range(1, 7), 4).sort((a, b) => a - b), S = sum(K); if (K[0] > 2 || S > 17) return 0; const U3 = take(K, 3), M = U3.map(t => 3 * S - t), c0 = shuf(M).map(m => m * int(2, 3)); const olur = x => M.some(m => x % m === 0); if (new Set(c0).size < 3) return 0; const c = ara(() => { const x = pick(c0) + pick([-4, -3, -2, 2, 3, 4, 5]); return !olur(x) && x > 0 && !c0.includes(x) && x; }, 60); return [K, U3, M, c0, c, S]; }), [K, U3, M, c0, c, S] = z;
    return { s: `Yükseklikleri ${K.map(x => (x > 1 ? x : '') + '<var>k</var>').join(', ')} cm olan dört çeşit ${ne} ile şekildeki üç blok yapılıyor (<var>k</var> doğal sayı). Bloklar bozulmadan üst üste konup bir kule kuruluyor, sonra <u>en üstteki</u> ${ne} alınıyor.`,
      so: `Kulenin son yüksekliği hangisi <u>olamaz</u>?`, c, D: c0, f: x => x + ' ' + br, sah: { t: 'kule', K, U3, br, R: U3.map(u => [u].concat(shuf(K.filter(x => x !== u)))) },
      sok: [`Üç blok da ${K.map(x => (x > 1 ? x : '') + 'k').join(' + ')} = ${S}k. En üstte ${U3.map(x => (x > 1 ? x : '') + 'k').join(', ')} olabilir.`, 'Kulenin olamayacağı yükseklik.', `Üç blok ${3 * S}k eder. En üstteki alınınca geriye ne kalır? Her durum için kalan, bir sayının katıdır; şıkları bunlara böl.`],
      why: `Üç blok ${3 * S}<var>k</var>. En üstteki alınınca ${M.map(m => `${m}<var>k</var>`).join(', ')} kalır. ${c0.map(x => { const m = M.find(m => x % m === 0); return `${x} = ${m} · ${x / m}`; }).join(', ')}. ${B(c)} ise ${M.join(', ')} sayılarından hiçbirine bölünmez.`, d: { K, U3 } };
  } },
  /* iki torba türü, eşit kütle, en az bilye */
  torba: { y: 2024, yap() {
    const [ne, neler, kap, kda] = pick([['boncuk', 'boncuklar', 'kese', 'kesede'], ['bilye', 'bilyeler', 'torba', 'torbada'], ['çakıl', 'çakıllar', 'kova', 'kovada'], ['demir top', 'demir toplar', 'kutu', 'kutuda']]);
    const z = ara(() => { const p = int(2, 5), t = int(3, 7), q = p * t, A = p * int(t, 3 * t), Z = p * int(t, 4 * t); if (A >= Z || Z % A === 0 || A % q === 0 || Z > 72) return 0; const L = lcm(A, Z), S = 50 * int(3, 16), k = Math.floor(S / (2 * L)) + 1, say = m => Math.floor(m / q) + (m % q) / p, c = k * (L / A * say(A) + L / Z * say(Z)); return L <= 240 && k >= 2 && k <= 4 && S % (2 * L) && c <= 90 && [p, q, A, Z, L, S, k, say(A), say(Z), c]; }, 20000), [p, q, A, Z, L, S, k, x, y, c] = z, T = 2 * L * k;
    return { s: `Tanesi ${B(`${p} g`)} olan mavi ve tanesi ${B(`${q} g`)} olan sarı ${neler}, her küçük ${kda} ${B(`${A} g`)}, her büyük ${kda} ${B(`${Z} g`)} olacak biçimde hiç artmadan yerleştiriliyor. Küçüklerin toplam kütlesi büyüklerinkine eşit, hepsi birlikte ${B(`${S} g`)}'dan fazladır.`,
      so: `Toplam ${ne} sayısı <u>en az</u> kaçtır?`, c, D: [T / p, (k - 1) * c / k, (k + 1) * c / k, k * (L / A + L / Z), k * L / Z * y * 2, c + 4].filter(v => v < 400),
      sah: { t: 'terazi', br: 'g', top: 1, sol: { ad: `Küçük ${kap}`, b: A, r: R1 }, sag: { ad: `Büyük ${kap}`, b: Z, r: R2 }, st: [{ ad: `Küçük ${kap}`, k: 'n0', v: 1, min: 1, max: 60, br: '' }, { ad: `Büyük ${kap}`, k: 'n1', v: 1, min: 1, max: 60, br: '' }] },
      sok: [`${bas(ne)}: ${p} g ve ${q} g. ${bas(kap)}: ${A} g ve ${Z} g. Kütleler eşit, toplam ${S} g'dan fazla.`, `Toplam ${ne} sayısının en azı.`, `Önce kütleyi bul: ${A} ile ${Z}${U.ek(Z, 'in')} EKOK'u, sonra toplamı ${S}${U.ek(S, 'i')} aşan ilk kat. Az tane için ağır olanlardan olabildiğince çok kullan.`],
      why: `EKOK(${A}, ${Z}) = ${L}; toplam ${2 * L}${U.ek(2 * L, 'in')} katı ve ${S}${U.ek(S, 'den')} büyük: ${B(num(T) + ' g')}. Küçükten ${L * k / A} tane, her birinde en az ${x} ${ne}; büyükten ${L * k / Z} tane, her birinde en az ${y} ${ne}. ${L * k / A} · ${x} + ${L * k / Z} · ${y} = ${B(c)}.`, d: { p, q, A, Z, S } };
  } },
  /* çarpanlar eşit toplamlı iki gruba */
  ikiGrup: { y: 2023, yap() {
    const c0 = pick([1, 1, 2, 2, 4]), [n, g, m, D] = pick(GRUP.filter(z => z[2] === c0)), renk = pick([['Mavi', 'Sarı'], ['Güneş', 'Ay'], ['Yıldız', 'Bulut']]);
    return { s: `${B(n)} sayısının bütün pozitif tam sayı çarpanları ${renk[0]} ve ${renk[1]} takımlarına dağıtılıyor. İki takımdaki sayıların toplamı eşit oluyor. ${B(n)} ${renk[0]} takımında, ${B(g)} ise ${renk[1]} takımındadır.`,
      so: `${renk[1]} takımındaki <u>en küçük</u> sayı kaçtır?`, c: m, D: D.filter(x => x !== m && x <= Math.max(g, 6)).concat(D.filter(x => x > g)).slice(0, 5), sah: { t: 'grup', n, D, sab: { [n]: 0, [g]: 1 }, renk },
      sok: [`${n}${U.ek(n, 'in')} çarpanları: ${D.join(', ')}.`, `${renk[1]} takımının en küçük sayısı.`, `Bütün çarpanları topla, yarısını al. ${renk[0]} takımında ${n} var; yarıya ulaşmak için ona kaç eklenmeli?`],
      why: `Çarpanların toplamı ${sum(D)}, her takım ${sum(D) / 2}. ${renk[0]} takımında ${n} var, ${sum(D) / 2 - n} daha gerekir (${g} öteki takımda). ${coz(n, g).length === 1 ? `Tek yol: ${n} + ${coz(n, g)[0].join(' + ')}. ` : 'Her uygun dağılımda sonuç aynıdır: '}${renk[1]} takımının en küçüğü ${B(m)}.`, d: { n, g } };
  } },
  /* köşe çarpımları aralarında asal */
  kose: { y: 2021, yap() {
    const [u, v, c, e] = pick(KOSE);
    return { s: `Şekildeki yedi daireye birbirinden farklı sayma sayıları yazılacaktır; ikisi yazılmıştır. Her karenin içindeki sayı, köşelerindeki dört dairenin çarpımıdır. <var>A</var> ile <var>B</var> <u>aralarında asaldır</u>.`,
      so: `<var>A</var> + <var>B</var> <u>en az</u> kaçtır?`, c, D: [e[0] * 2 + e[1], e[0] + e[1] * 2, u * v + e[1], c + u, c + 10, c - 9, c + 23], sah: { t: 'kose', u, v },
      sok: [`${u} ve ${v}, A'nın köşelerinde. Sayılar birbirinden farklı.`, 'A + B toplamının en küçüğü.', `Ortadaki daire hem A'yı hem B'yi böler; aralarında asal olduklarına göre orada ne yazar? Sonra A'nın çarpanlarını B'de hiç kullanma.`],
      why: `Ortak dairede ${B(1)} olmalı. En küçük toplam A = ${u} · ${v} · 1 · ${e[2]} = ${e[0]} ve B = 1 · ${e[3].join(' · ')} = ${e[1]} ile olur; ortak bölenleri yok. ${e[0]} + ${e[1]} = ${B(c)}.`, d: { u, v } };
  } },
  /* ortak kenarından üst üste yapıştırılan kartonlar */
  yapistir: { y: 2019, yap() {
    const [ad, br, bo] = pick([['kumaş parçası', 'cm', 'cm²'], ['ahşap levha', 'cm', 'cm²'], ['oluklu karton', 'dm', 'dm²'], ['keçe parçası', 'cm', 'cm²']]);
    const z = ara(() => { const T = take([35, 55, 65, 77, 91, 143, 42, 66, 70, 110, 130, 154, 78, 105, 85, 119, 51, 95], 3), s = int(2, 4), Y = yapis(T, s); return Y.length >= 2 && Y[0].v > Y[1].v && Y[0].v <= 400 && [T, s, Y]; }), [T, s, Y] = z, e = Y[0];
    return { s: `Yüz alanları ${T.map(x => B(x + ' ' + bo)).join(', ')} olan üç dikdörtgen ${ad} vardır. Kenarları ${br} cinsinden <u>1'den büyük</u> tam sayılardır. İkisi seçilip eşit kenarları boyunca ${B(`${s} ${br}`)}'lik kısımları üst üste gelecek biçimde birleştiriliyor ve bir dikdörtgen elde ediliyor.`,
      so: `Oluşan dikdörtgenin alanı <u>en fazla</u> kaç ${bo} olur?`, c: e.v, D: Y.slice(1).map(z => z.v).concat([e.x + e.y, e.v - s * e.h, e.v + e.h, e.v - e.h]), sah: { t: 'yapis', T, s, br, bo },
      sok: [`Alanlar ${T.join(', ')}. Üst üste gelen kısım ${s} ${br}.`, 'Oluşan dikdörtgenin en büyük alanı.', `İki parçanın birleşen kenarı eşit: bu kenar iki alanın 1'den büyük ortak böleni. Öteki kenarları topla, ${s} çıkar, ortak kenarla çarp; her ikili için dene.`],
      why: Y.filter((z, i) => Y.findIndex(q => q.x === z.x && q.y === z.y) === i).map(z => `${z.x} ile ${z.y}: ortak kenar ${z.h}, alan ${z.h} · (${z.x / z.h} + ${z.y / z.h} − ${s}) = ${z.v}`).join('. ') + `. En büyüğü ${B(e.v)}.`, d: { T, s } };
  } },
  /* oda planı: bilinmeyen bölümlerin en küçük toplamı */
  odalar: { y: 2018, yap() {
    const [ad, ko] = pick([['Bir sergi salonunun', 'koridor'], ['Bir seranın', 'yürüyüş yolu'], ['Bir okul bahçesinin', 'yürüyüş yolu'], ['Bir kreşin', 'koridor']]);
    const z = ara(() => { const h1 = pick([5, 7, 6, 4, 9]), h2 = pick([5, 7, 3, 8, 4]), A = take(range(2, 5), 2), Z = take(range(2, 7), 2), W = Math.max(sum(A), sum(Z)) + int(1, 4), M = W * int(2, 3); if (h1 === h2 || gcd(A[0], A[1]) > 1 || gcd(Z[0], Z[1]) > 1) return 0; const P = odaPlan(A.map(x => x * h1), M, Z.map(x => x * h2)); return P.length >= 2 && P[0].v < P[1].v && P[0].v <= 160 && P[0].h1 === h1 && P[0].h2 === h2 && P[0].W === Math.min(...P.map(q => q.W)) && [A.map(x => x * h1), M, Z.map(x => x * h2), P]; }), [A, M, Z, P] = z, e = P[0];
    return { s: `${ad} dikdörtgen planı, dikdörtgen bölümlere ayrılmıştır. Bazı bölümlerin alanı m² olarak yazılmıştır; ortadaki bölüm ${ko}dur. Bütün kenarlar metre cinsinden doğal sayıdır.`,
      so: `Alanı yazılmayan iki bölümün alanları toplamı <u>en az</u> kaç m²'dir?`, c: e.v, D: P.slice(1, 3).map(z => z.v).concat([e.u, e.v - e.u, e.v + e.h1, e.v + e.h2, e.v - e.h1]), sah: { t: 'oda', A, M, Z },
      sok: [`Üst sıra ${A.join(' ve ')}, orta ${M}, alt sıra ${Z.join(' ve ')} m².`, 'İki boş bölümün alanları toplamının en küçüğü.', `Üst sıradaki bölümlerin boyu ortak: iki alanın ortak böleni. Alt sırada da öyle. Planın eni ${M}${U.ek(M, 'in')} bir böleni ve iki sıraya da sığmalı; sığan en küçük eni seç.`],
      why: `Üst sıranın boyu ${e.h1}, enler ${A.map(x => x / e.h1).join(' ve ')}. Alt sıranın boyu ${e.h2}, enler ${Z.map(x => x / e.h2).join(' ve ')}. Planın eni ${M}${U.ek(M, 'i')} bölen ve ikisinden de büyük olan ${B(e.W)}. Boş bölümler ${e.W - sum(A) / e.h1} · ${e.h1} = ${e.u} ve ${e.W - sum(Z) / e.h2} · ${e.h2} = ${e.v - e.u}: toplam ${B(e.v)}.`, d: { A, M, Z } };
  } }
};
/* çarpanları iki eşit toplamlı gruba ayırma: n birinci, g ikinci grupta; birinci grubun n dışındaki bütün seçimleri */
function coz(n, g) { const D = divisors(n), t = sum(D), K = D.filter(x => x !== n && x !== g), Y = []; if (t % 2) return Y; const h = t / 2 - n, git = (i, k, S) => { if (k === 0) { Y.push(S); return; } for (let j = i; j >= 0; j--) if (K[j] <= k) git(j - 1, k - K[j], S.concat(K[j])); }; if (h >= 0) git(K.length - 1, h, []); return Y; }
const GRUP = []; range(12, 200).forEach(n => { const D = divisors(n); if (D.length < 6 || D.length > 12) return; D.slice(1, -1).forEach(g => { const Y = coz(n, g); if (!Y.length || !Y[0].length || Y.length > 3) return; const m = new Set(Y.map(S => D.find(x => x !== n && !S.includes(x)))); if (m.size === 1 && [...m][0] !== g) GRUP.push([n, g, [...m][0], D]); }); });
const KOSE = []; range(2, 11).forEach(u => range(u + 1, 12).forEach(v => { let en = 1e9, e = null; range(2, 13).forEach(x => { if (x === u || x === v) return; const A = u * v * x, S = range(2, 13).filter(z => z !== u && z !== v && z !== x && gcd(z, A) === 1); if (S.length < 3) return; const b = S[0] * S[1] * S[2]; [[S[0], S[1], S[2]]].forEach(K => { if (A + b < en) { en = A + b; e = [A, b, x, K]; } }); }); if (e && en <= 500 && Math.max(...e[3], e[2]) <= 13) KOSE.push([u, v, en, e]); }));
function yapis(T, s) { const Y = []; [[0, 1], [0, 2], [1, 2]].forEach(([i, j]) => divisors(gcd(T[i], T[j])).forEach(h => { const a = T[i] / h, b = T[j] / h; if (h > 1 && a > s && b > s) Y.push({ x: T[i], y: T[j], h, v: h * (a + b - s) }); })); return Y.sort((a, b) => b.v - a.v); }
function odaPlan(A, M, Z) { const P = []; divisors(M).forEach(W => divisors(gcd(A[0], A[1])).forEach(h1 => divisors(gcd(Z[0], Z[1])).forEach(h2 => { const x = W - sum(A) / h1, y = W - sum(Z) / h2; if (x > 0 && y > 0) P.push({ W, h1, h2, u: x * h1, v: x * h1 + y * h2 }); }))); return P.sort((a, b) => a.v - b.v); }

/* ================= Sahneler: öğrenci elle dener ================= */
const el = (c, h) => { const d = document.createElement('div'); d.className = c; if (h) d.innerHTML = h; return d; };
const dizi = (n, r, w) => { /* kefede üst üste duran n parça: en çok 15 tanesi çizilir */ const k = Math.min(n, 15), S = k > 10 ? 5 : k > 3 ? 4 : 3; let s = ''; for (let i = 0; i < k; i++) { const y = Math.floor(i / S), g = Math.min(S, k - y * S); s += `<circle cx="${f1((i % S - (g - 1) / 2) * w)}" cy="${f1(-w / 2 - y * w * .9)}" r="${f1(w / 2 - .8)}" fill="${r}" class="lgP"/>`; } return s; };
const SAH = {
  /* eşit kollu terazi: iki ayarla kefeler oynar; toplamlar yazar */
  terazi(z, A, K) {
    const V = { n0: z.sol.n, n1: z.sag.n, b0: z.sol.b, b1: z.sag.b }; z.st.forEach(s => { V[s.k] = s.v; });
    const g = el('lgCz'), alt = el('lgAy' + (z.st.length > 1 ? ' iki' : '')), ciz = () => {
      const a = V.n0 * V.b0, b = V.n1 * V.b1, u = a === b ? 0 : Math.max(-13, Math.min(13, (b - a) / Math.max(a, b) * 30)), r = u * Math.PI / 180, L = [150 - 84 * Math.cos(r), 52 - 84 * Math.sin(r)], S = [150 + 84 * Math.cos(r), 52 + 84 * Math.sin(r)], kefe = ([x, y], n, c, t, i) => `<g class="lgK" style="transform:translate(${f1(x)}px,${f1(y)}px)"><path d="M0 0L-38 56M0 0L38 56" class="lgIp"/><path d="M-44 56H44Q38 72 0 72Q-38 72-44 56Z" class="lgKe"/><g transform="translate(0 56)">${dizi(n, c, n > 10 ? 13 : 16)}</g>${n > 15 ? txt(0, 26, '×' + n, 'tx b lgX') : ''}<g transform="translate(0 88)">${txt(0, 0, `${num(t)} ${z.br}`, 'tx b')}</g></g>`;
      g.innerHTML = svg(300, 178, `<path d="M150 50V160M112 164H188" class="lgDr"/><g class="lgKol" style="transform:rotate(${f1(u)}deg)"><path d="M66 52H234" class="lgDr"/></g><circle cx="150" cy="52" r="7" class="lgMr${a === b ? ' tam' : ''}"/>${kefe(L, V.n0, z.sol.r, a)}${kefe(S, V.n1, z.sag.r, b)}`, 'lgSv');
      not.innerHTML = a === b ? `<b class="tam">✓ Dengede</b>${z.top ? ` · Toplam <b>${num(a + b)} ${z.br}</b>` : ''}${z.fark && V.n0 !== V.n1 ? ` · Fark <b>${Math.abs(V.n0 - V.n1)} tane</b>` : ''}` : `${a > b ? 'Sol' : 'Sağ'} taraf <b>${num(Math.abs(a - b))} ${z.br}</b> fazla`; }, not = el('lgN');
    K.append(g, not, alt); z.st.forEach(s => alt.appendChild(A.step({ label: bas(s.ad), v: s.v, min: s.min, max: s.max, f: x => x + s.br, on: x => { V[s.k] = x; ciz(); } }))); ciz();
  },
  /* bölme denemesi. ters: toplam belli, kap başına sayı denenir; değilse kap sayısı belli, toplam denenir */
  bol(z, A, K) {
    const g = el('lgB'), ciz = v => { g.innerHTML = z.R.map((r, i) => { const T = z.ters ? r.top : v, b = z.ters ? v : r.bol, k = Math.floor(T / b), a = T % b; return `<div class="lgR"><span class="lgRa"><b>${bas(r.ad)}</b><small>${z.ters ? `${num(T)}${r.br ? ' ' + r.br : ' tane'}` : `${b} ${r.kap}`}</small></span><span class="lgKt" style="--r:${i ? R2 : R1}" aria-hidden="true">${range(1, Math.min(12, z.ters ? k : b)).map(() => '<i></i>').join('')}${(z.ters ? k : b) > 12 ? '<em>…</em>' : ''}</span><span class="lgSo${a ? '' : ' tam'}"><b>${z.ters ? `${k} ${r.kap}` : `${k} tane`}</b><small>${a ? `${a} ${r.br || 'tane'} arttı` : '✓ artmadı'}</small></span></div>`; }).join(''); };
    K.append(g, A.step({ label: z.ad, v: z.v, min: z.min, max: z.max, on: ciz })); ciz(z.v);
  },
  /* sayının kendisi hariç en büyük iki çarpanı */
  bolen(z, A, K) { const g = el('lgBo'), ciz = v => { const d = divisors(v); g.innerHTML = `<span class="lgBs">${v}</span><p>Kendisi hariç en büyük iki çarpanı</p><div>${[d[d.length - 2], d[d.length - 3]].map(x => `<i>${x === undefined ? '–' : x}</i>`).join('')}</div>`; }; K.append(g, A.step({ label: 'Sayı dene', v: z.v, min: 4, max: 99, on: ciz })); ciz(z.v); },
  /* iki çuval dolar */
  cuval(z, A, K) {
    const V = [0, 0], g = el('lgCz'), alt = el('lgAy iki'), ciz = () => { const T = [z.a + V[0], z.b + V[1]], m = Math.max(z.a, z.b) + 9; g.innerHTML = svg(300, 170, T.map((t, i) => { const x = i ? 218 : 82, h = 40 + 84 * t / m, w = 62, y = 150 - h; return `<path d="M${x - w / 2 + 6} ${f1(y)}Q${x - w / 2 - 9} ${f1(150 - h / 2)} ${x - w / 2 - 2} 150H${x + w / 2 + 2}Q${x + w / 2 + 9} ${f1(150 - h / 2)} ${x + w / 2 - 6} ${f1(y)}Z" class="lgCu" style="--r:${i ? R2 : R1}"/><path d="M${x - w / 2 + 3} ${f1(y + 8)}H${x + w / 2 - 3}" class="lgBg"/><path d="M${x - w / 2 + 6} ${f1(y)}Q${x - 14} ${f1(y - 13)} ${x} ${f1(y - 4)}Q${x + 14} ${f1(y - 13)} ${x + w / 2 - 6} ${f1(y)}Z" class="lgCu" style="--r:${i ? R2 : R1}"/>${txt(x, 150 - h / 2 + 6, `${t} ${z.br}`, 'tx b lgCy')}`; }).join('') + line(20, 151, 280, 151, 'lgZe'), 'lgSv'); };
    K.append(g, alt); [0, 1].forEach(i => alt.appendChild(A.step({ label: `${i ? 'II' : 'I'}. ekle`, v: 0, min: 0, max: 9, f: x => `+${x} ${z.br}`, on: x => { V[i] = x; ciz(); } }))); ciz();
  },
  /* iki takım: sayıya dokununca öteki takıma geçer */
  grup(z, A, K) {
    const Y = {}; z.D.forEach((x, i) => { Y[x] = z.sab[x] !== undefined ? z.sab[x] : 0; }); const g = el('lgG'), ciz = () => { const T = [0, 1].map(k => sum(z.D.filter(x => Y[x] === k))); g.innerHTML = [0, 1].map(k => `<div class="lgGr${T[0] === T[1] ? ' tam' : ''}" style="--r:${k ? R2 : R1}"><b>${z.renk[k]}</b><div>${z.D.filter(x => Y[x] === k).map(x => `<button type="button" data-x="${x}"${z.sab[x] !== undefined ? ' disabled' : ''} aria-label="${x}, öteki takıma geçir">${x}</button>`).join('')}</div><span>Toplam <b>${T[k]}</b></span></div>`).join(''); };
    A.tap(g, e => { const b = e.target.closest('[data-x]'); if (!b || b.disabled) return; A.snd.tap(); Y[b.dataset.x] = 1 - Y[b.dataset.x]; ciz(); }); K.append(g, el('lgN', 'Sayıya dokun, öteki takıma geçsin.')); ciz();
  },
  /* iki sütunlu plan: sütun enleri denenir, bölünen boy yazar */
  plan(z, A, K) {
    const V = [1, 1], g = el('lgCz'), alt = el('lgAy iki'), ciz = () => { let s = ''; const X = [[34, 116], [150, 116]]; z.K.forEach((k, j) => { const [x, w] = X[j], h = [58, 44].map((v, i) => 34 + 26 * k[i] / Math.max(k[0], k[1])); let y = 24; k.forEach((a, i) => { const b = a / V[j], ok = Number.isInteger(b) && b > 1 && V[j] > 1; s += `<rect x="${x}" y="${f1(y)}" width="${w}" height="${f1(h[i])}" class="lgBl" style="--r:${j ? R2 : R1}"/>${txt(x + w / 2, y + h[i] / 2, a, 'tx b')}${txt(j ? x + w + 16 : x - 16, y + h[i] / 2, ok ? b : '?', ok ? 'tx b lgOl' : 'tx')}`; y += h[i]; }); s += `<rect x="${x}" y="${f1(y)}" width="${w}" height="${f1(172 - y)}" class="lgBl bos"/>${txt(x + w / 2, (y + 172) / 2, '?', 'tx')}${txt(x + w / 2, 12, V[j] > 1 ? `${V[j]} ${z.br}` : '?', V[j] > 1 ? 'tx b lgOl' : 'tx')}`; }); g.innerHTML = svg(300, 178, s, 'lgSv'); };
    K.append(g, alt); [0, 1].forEach(j => alt.appendChild(A.step({ label: j ? 'Sağ en' : 'Sol en', v: 1, min: 1, max: 20, f: x => x > 1 ? x + ' ' + z.br : '?', on: x => { V[j] = x; ciz(); } }))); ciz();
  },
  /* üç blok: k denenir, kutuların yüksekliği yazar */
  kule(z, A, K) {
    const RK = ['#7FC4E8', '#F0A8C8', '#7DBE8A', '#A08FD6'], g = el('lgCz'), ciz = k => { const S = sum(z.K), b = 142 / S; g.innerHTML = svg(300, 170, z.R.map((B0, j) => { let y = 10, x = 12 + j * 98; return B0.map(c => { const h = c * b, s = `<rect x="${x}" y="${f1(y)}" width="54" height="${f1(h)}" class="lgBl" style="--r:${RK[z.K.indexOf(c)]}"/>${txt(x + 74, y + h / 2, k ? c * k : (c > 1 ? c : '') + 'k', 'tx b' + (h < 11 ? ' lgKc' : ''))}`; y += h; return s; }).join(''); }).join('') + line(4, 153, 296, 153, 'lgZe'), 'lgSv'); };
    K.append(g, A.step({ label: '<var>k</var> dene', v: 0, min: 0, max: 9, f: x => x ? x : '?', on: ciz })); ciz(0);
  },
  /* yedi daire, iki kare: daireye dokun, sayı seç */
  kose(z, A, K) {
    const P = [[80, 24], [24, 80], [80, 136], [150, 80], [220, 24], [276, 80], [220, 136]], V = [z.u, null, z.v, null, null, null, null]; let sec = 3; const g = el('lgCz'), tus = el('lgTu'), ciz = () => { const c = I => I.every(i => V[i]) ? num(I.reduce((x, i) => x * V[i], 1)) : '?', a = c([0, 1, 2, 3]), b = c([3, 4, 5, 6]);
      g.innerHTML = svg(300, 160, `<path d="M80 24L136 80L80 136L24 80Z" class="lgBl" style="--r:${R1}"/><path d="M220 24L276 80L220 136L164 80Z" class="lgBl" style="--r:${R2}"/>${txt(80, 72, 'A', 'tx b')}${txt(80, 91, a, 'tx b lgOl')}${txt(220, 72, 'B', 'tx b')}${txt(220, 91, b, 'tx b lgOl')}${P.map((p, i) => `<g data-i="${i}" class="lgDa${i === sec ? ' sec' : ''}${i === 0 || i === 2 ? ' sab' : ''}"><circle cx="${p[0]}" cy="${p[1]}" r="20"/>${txt(p[0], p[1], V[i] || '', 'tx b')}</g>`).join('')}`, 'lgSv'); tus.querySelectorAll('button').forEach(b0 => { b0.disabled = V.includes(+b0.textContent); }); };
    tus.innerHTML = range(1, 13).map(x => `<button type="button">${x}</button>`).join(''); A.tap(tus, e => { const b = e.target.closest('button'); if (!b || b.disabled) return; A.snd.tap(); V[sec] = +b.textContent; const n = [3, 1, 4, 5, 6].find(i => !V[i]); if (n !== undefined) sec = n; ciz(); });
    A.tap(g, e => { const c = e.target.closest('[data-i]'); if (!c || c.classList.contains('sab')) return; A.snd.tap(); sec = +c.dataset.i; V[sec] = null; ciz(); }); K.append(g, tus); ciz();
  },
  /* üç karton: ikisi seçilir, ortak kenar denenir */
  yapis(z, A, K) {
    let P = [0, 1], h = 1; const g = el('lgCz'), tus = el('lgTu uc'), ciz = () => { const X = P.map(i => z.T[i]), w = X.map(a => a / h), ok = h > 1 && w.every(v => Number.isInteger(v) && v > z.s), t = ok ? w[0] + w[1] - z.s : 0, b = 214 / Math.max(1, t), a = ok ? [w[0] * b, w[1] * b] : [100, 130], u = ok ? z.s * b : 22, x1 = 43 + a[0] - u;
      g.innerHTML = svg(300, 142, `<rect x="43" y="30" width="${f1(a[0])}" height="78" class="lgBl" style="--r:${R1}"/><rect x="${f1(x1)}" y="30" width="${f1(a[1])}" height="78" class="lgBl" style="--r:${R2};fill-opacity:.55"/>${txt(43 + (a[0] - u) / 2, 69, X[0], 'tx b')}${txt(x1 + u + (a[1] - u) / 2, 69, X[1], 'tx b')}${txt(22, 69, h > 1 ? h : '?', ok ? 'tx b lgOl' : 'tx')}${txt(43 + a[0] / 2, 18, ok ? w[0] : '?', ok ? 'tx b lgOl' : 'tx')}${txt(x1 + a[1] / 2, 122, ok ? w[1] : '?', ok ? 'tx b lgOl' : 'tx')}<path d="M${f1(x1)} 26v-6M${f1(x1 + u)} 26v-6" class="lgDr in"/>${txt(x1 + u / 2, 10, `${z.s} ${z.br}`, 'tx lgKc')}`, 'lgSv'); tus.innerHTML = [[0, 1], [0, 2], [1, 2]].map(q => `<button type="button" data-q="${q.join('')}" aria-pressed="${q.join('') === P.join('')}">${z.T[q[0]]} ile ${z.T[q[1]]}</button>`).join(''); };
    A.tap(tus, e => { const b = e.target.closest('[data-q]'); if (!b) return; A.snd.tap(); P = b.dataset.q.split('').map(Number); ciz(); }); K.append(g, tus, A.step({ label: 'Ortak kenar', v: 1, min: 1, max: 20, f: x => x > 1 ? `${x} ${z.br}` : '?', on: x => { h = x; ciz(); } })); ciz();
  },
  /* oda planı: üst ve alt sıranın boyu denenir, enler yazar */
  oda(z, A, K) {
    const V = [1, 1], g = el('lgCz'), alt = el('lgAy iki'), ciz = () => { const sat = (y, h, L, v, j) => { let x = 34; return L.map(a => { const w = a === null ? 70 : 58 + (a === Math.max(...L.filter(q => q)) ? 22 : 0), b = a / v, ok = a !== null && v > 1 && Number.isInteger(b), s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="lgBl${a === null ? ' bos' : ''}" style="--r:${j ? R2 : R1}"/>${txt(x + w / 2, y + h / 2, a === null ? '?' : a, a === null ? 'tx' : 'tx b')}${a === null ? '' : txt(x + w / 2, j ? y + h + 11 : y - 10, ok ? b : '?', ok ? 'tx b lgOl' : 'tx')}`; x += w; return s; }).join('') + txt(17, y + h / 2, v > 1 ? v : '?', v > 1 ? 'tx b lgOl' : 'tx'); };
      g.innerHTML = svg(300, 178, sat(24, 46, [null, z.A[0], z.A[1]], V[0], 0) + `<rect x="34" y="70" width="208" height="30" class="lgBl" style="--r:#9BC59F"/>${txt(138, 85, z.M, 'tx b')}` + sat(100, 52, [z.Z[0], null, z.Z[1]], V[1], 1), 'lgSv'); };
    K.append(g, alt); [0, 1].forEach(j => alt.appendChild(A.step({ label: j ? 'Alt boy' : 'Üst boy', v: 1, min: 1, max: 20, f: x => x > 1 ? x + ' m' : '?', on: x => { V[j] = x; ciz(); } }))); ciz();
  }
};

/* genel çizim: V ayarları (düğmeler), c(v, D) çizimi, n(v, D) altındaki yazıyı verir; data-d taşıyan parçaya dokununca D kümesine girer çıkar */
SAH.ciz = (z, A, K) => {
  const v = (z.V || []).map(s => s.v), D = new Set(z.D0 || []), g = el('lgCz' + (z.kisa ? ' kisa' : '')), not = el('lgN'), ciz = () => { g.innerHTML = svg(z.w || 300, z.h || 160, z.c(v, D), 'lgSv'); if (z.n) not.innerHTML = z.n(v, D); };
  K.append(g); if (z.n) K.append(not); if (v.length) { const a = el('lgAy' + (v.length > 1 ? ' iki' : '')); K.append(a); z.V.forEach((s, i) => a.appendChild(A.step({ label: s.ad, v: s.v, min: s.min, max: s.max, by: s.by, f: s.f, on: x => { v[i] = x; ciz(); } }))); }
  if (z.dokun) A.tap(g, e => { const b = e.target.closest('[data-d]'); if (!b) return; A.snd.tap(); const i = +b.dataset.d; if (z.tek) { D.clear(); D.add(i); } else if (D.has(i)) D.delete(i); else D.add(i); ciz(); }); ciz();
};
/* kutuları boyama: her dokunuşta sıradaki renk */
SAH.boya = (z, A, K) => {
  const R = ['', '#8CC8EE', '#F3C66B', '#9ED3A2', '#E9A9C4'], v = z.L.map(() => 0), g = el('lgKa'); g.style.setProperty('--n', 3); const ciz = () => { g.innerHTML = z.L.map((k, i) => `<button type="button" data-d="${i}"${v[i] ? ` style="--r:${R[v[i]]};color:#1D1206"` : ''}><span>${k}</span></button>`).join(''); };
  A.tap(g, e => { const b = e.target.closest('[data-d]'); if (!b) return; A.snd.tap(); v[+b.dataset.d] = (v[+b.dataset.d] + 1) % R.length; ciz(); }); K.append(g, el('lgN', 'Eşit olanları aynı renge boya: dokundukça renk değişir.')); ciz();
};
/* kartlar: dokununca arkasındaki ara adım görünür. L: [ön, arka, küçük başlık] */
SAH.kart = (z, A, K) => {
  const g = el('lgKa' + (z.cls ? ' ' + z.cls : '')), D = new Set(); g.style.setProperty('--n', z.sut || (z.L.length > 4 ? 3 : 2)); const ciz = () => { g.innerHTML = z.L.map((k, i) => `<button type="button" data-d="${i}" class="${D.has(i) ? 'ac' : ''}"${z.renk ? ` style="--r:${z.renk[i]}"` : ''}>${k[2] ? `<small>${k[2]}</small>` : ''}<span>${D.has(i) ? k[1] : k[0]}</span></button>`).join(''); };
  A.tap(g, e => { const b = e.target.closest('[data-d]'); if (!b) return; A.snd.tap(); const i = +b.dataset.d; if (D.has(i)) D.delete(i); else D.add(i); ciz(); }); K.append(g, el('lgN', z.not || 'Karta dokun, ara adımı görünsün.')); ciz();
};

/* İpucu: soru üç adımda açılır; can götürmez */
function sok(t) {
  const d = el('lgSk'), AD = ['Ne verilmiş?', 'Ne isteniyor?', 'Nasıl çözülür?'], b = document.createElement('button'); let n = 1; b.type = 'button'; b.className = 'btn oyGo';
  const ciz = () => { d.querySelectorAll('section').forEach(e => e.remove()); b.insertAdjacentHTML('beforebegin', t.sok.slice(0, n).map((x, i) => `<section${i === n - 1 ? ' class="yeni"' : ''}><h3><i>${i + 1}</i>${AD[i]}</h3><p>${O.bag(x)}</p></section>`).join('')); b.textContent = n < 3 ? AD[n] : 'Soruya Dön'; };
  d.appendChild(b); const w = O.pencere('İpucu', d); b.onclick = () => { O.snd.tap(); if (n < 3) { n++; ciz(); } else w.kapat(); }; ciz();
}
/* ilk yanlışta cevap söylenmez: o şık elenir, İpucu açılır, bir daha denenir. Çözüm ikinci yanlışta (ya da son can gidince) gelir */
E.lgs = (t, A) => {
  const K = el('lgS s-' + t.sah.t); let ilk = -1; A.S.appendChild(K); SAH[t.sah.t](t.sah, A, K);
  const box = A.opts(t.opts, i => {
    const B0 = [...box.children]; if (i === ilk) return; if (i !== t.a && ilk < 0 && O._t.S.lives > 1) { ilk = i; B0[i].classList.add('yanlis'); A.miss('Cevabı hemen söylemiyorum. Önce ipucuna bak, sonra bir daha dene.', () => { B0[i].classList.remove('yanlis'); B0[i].classList.add('gitti'); B0[i].disabled = true; sok(t); }, '💡 İpucuna Bak'); return; }
    B0.forEach((x, k) => x.classList.add(k === t.a ? 'dogru' : k === i ? 'yanlis' : 'sonuk')); if (i === t.a) A.ok(t.why); else A.no((/<svg/.test(t.opts[t.a]) ? '' : O.H.dc(t.opts[t.a])) + t.why);
  }, t.cls);
  A.C.append(box, A.btn('💡 İpucu', () => sok(t), 'sec lgSb')); A.key(e => { const i = +e.key - 1; if (i >= 0 && i < t.opts.length) box.children[i].click(); });
  return { auto: ok => { let i = t.a; if (!ok) do i = (i + 1) % t.opts.length; while (i === ilk); box.children[i].click(); } };
};

const yil = (y, b) => `<span class="lgY">${b ? '🏅' : '🎓'} ${y} ${b ? "Bursluluk'ta" : "LGS'de"} benzeri çıktı</span>`;
/* durak: seviye başına kalıp adları; her oynayışta seviyenin kalıpları karışık sırayla gelir */
const DN = {}; /* sıradaki kalıplar: bir seviyenin bütün kalıpları gelmeden aynısı yinelenmez */
const sira = (id, L) => { const Q = DN[id] = DN[id] || [], R = []; while (R.length < 5) { if (!Q.length) Q.push(...shuf(L)); const i = Q.findIndex(x => !R.includes(x)); R.push(...Q.splice(i < 0 ? 0 : i, 1)); } return R; };
const durak = (o, KP, SV) => (O.lgs.K[o.id] = KP) && O.add(Object.assign({ g: 8, ic: '🎓', ad: 'LGS Durağı', e: 'lgs', run: '🎓', lgs: true, n: 5, lv: ['LGS havasına gir', 'LGS ayarında', 'LGS\'nin zorları'],
  gen(lv, i, S) { if (!S.sr) S.sr = sira(o.id + lv, SV[lv]); const ad = S.sr[i % S.sr.length]; let z; for (let k = 0; !z; k++) try { z = KP[ad].yap(); } catch (e) { if (k > 9) throw e; } /* sayılar uygun düşmediyse yeniden dener */ const q = opts(z.c, z.D.filter(x => typeof x !== 'number' || (Number.isInteger(x) && (z.eksi || x > 0))), z.f);
    return { k: ad + '|' + JSON.stringify(z.d) + (z.s.length % 97), q: `${KP[ad].y ? yil(KP[ad].y, o.bur) : ''}${z.s ? `<span class="lgH">${z.s}</span>` : ''}<b class="lgSor">${z.so}</b>`, gun: KP[ad].gun, opts: q.opts, a: q.a, vals: q.vals, cls: z.cls, why: z.why, sah: z.sah, sok: z.sok, kalip: ad, d: z.d, c: z.c }; } }, o));
O.lgs = { K: {}, SAH, KAT, GRUP, KOSE, coz, yapis, odaPlan, durak: (...a) => durak(...a), bur: (o, KP, SV) => durak(Object.assign({ t: 'burs', ic: '🏅', run: '🏅', ad: 'Bursluluk Durağı', bur: true, konu: 'Bursluluk sorularının ikizleri', lv: ['Sınav havasına gir', 'Sınav ayarında', 'Sınavın zorları'], nasil: O.lgs.NASIL.replace("LGS'de", 'Bursluluk Sınavı\'nda') }, o), KP, SV), B, ara, KISI, bas, R1, R2, NASIL: 'LGS\'de çıkmış soruların <b>ikizleri</b>: aynı düşünme, yeni hikâye, yeni sayılar. Önce sahnede elinle dene, sonra şıkkı seç. Takılırsan <b>💡 İpucu</b> düğmesine dokun, can götürmez. İlk yanlışta bir hakkın daha olur.' };
durak({ id: 'g8-lgsck', t: 'ck', konu: 'Çıkmış soruların ikizleri', kod: 'M.8.1.1.1 · M.8.1.1.2 · M.8.1.1.3',
  nasil: O.lgs.NASIL,
  hatirla: ['“En büyük, en uzun, en az sayıda parça” → <b>EBOB</b>', '“Eşitlenince, yeniden birlikte, en küçük ortak” → <b>EKOK</b>', 'Yan yana duran dikdörtgenlerin ortak kenarı, alanlarının <b>ortak bölenidir</b>.'] },
  KAT, [['ikiCarpan', 'cuval', 'takas', 'kantar', 'gizliRakam'], ['paket', 'ikiFiyat', 'sus', 'kagit', 'kule'], ['torba', 'ikiGrup', 'kose', 'yapistir', 'odalar']]);
})();
