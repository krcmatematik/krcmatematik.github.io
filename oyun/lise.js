/* KRC Oyunlarım — lise durakları (9–12). Her durağın üç bölümü vardır:
   Göster: ders anlatırken oynatılan çizim (sürgüler, adım adım açıklama) · Oyna: beş hedef · Sına: sorular (motoru lgs.js'teki E.lgs).
   L.durak({ g, t: tema, id, ic: matematik işareti, ad, konu, kod, hatirla: [],
     goster: { p: [sürgü], x, y: görünen aralık, ciz(v, D) → svg, yazi(v) → sol üstteki kutu, adim: [{ b: başlangıç (yazılmazsa olduğu yerden), v: sürgülerin gideceği yer, s: açıklama, ms }] },
     oyna: { p, v0, x, y, hedef(i) → h, soru(h), ok(v, h), coz(h) → hedefi sağlayan v, ciz(v, h, D), yazi(v, h), dene: 'Dene' düğmesiyle mi bakılır, neden(v, h) } },
     KP: soru kalıpları (lgs.js'teki biçimde, y yok; gun: 1 → kısa, Günün 5 Sorusu ve Düello'da da çıkar), SV: seviyelerin kalıpları)
   sürgü: { ad, oku: ekran okuyucuya adı, min, max, by, v, f: yazılış } ya da { ad, sec: [seçenekler], v: sırası, kc: seçenek yazıları uzunsa 1 (küçük yazılır) } */
(function () {
'use strict';
const O = window.KRCOyun, U = O.U, { int, shuf, range, num, f1 } = U, L = O.lise = {}, snd = O.snd;
const el = (c, h, t) => { const d = document.createElement(t || 'div'); d.className = c; if (h) d.innerHTML = h; return d; }, duz = h => String(h).replace(/<[^>]+>/g, '');
const RK = L.RK = { ana: 'var(--c)', mavi: '#2A8C9C', pembe: '#BF4F87', gri: '#7C8792', yesil: '#46935C', kirmizi: '#D9533F', acik: '#E3A25A', mor: '#7C6BC4', turuncu: '#C97A22' };
/* hesap artığı kalmasın: 0,30000000000000004 → 0,3 */
const yv = L.yv = (x, md) => { const k = 10 ** (md === undefined ? 2 : md); return Math.round((x + Number.EPSILON) * k) / k || 0; };

/* ================= Çizim tahtası ================= */
/* koordinat düzlemi: iki eksende birim aynı; x ve y aralığı mutlaka görünür, tahta daha genişse düzlem sürer */
L.duz = (W, H, o) => {
  const g = Math.min(W / (o.x[1] - o.x[0]), H / (o.y[1] - o.y[0])), x0 = W / 2 - (o.x[0] + o.x[1]) / 2 * g, y0 = H / 2 + (o.y[0] + o.y[1]) / 2 * g, X = v => x0 + v * g, Y = v => y0 - v * g;
  const D = { X, Y, g, W, H, sol: -x0 / g, sag: (W - x0) / g, alt: -(H - y0) / g, ust: y0 / g, dar: W < 420, yz: W > 640 ? 1.35 : W > 420 ? 1.15 : 1 };
  const yaz = D.yaz = (x, y, s, r, dx, dy, c, t) => `<text x="${f1(X(x) + (dx || 0) * D.yz)}" y="${f1(Y(y) + (dy || 0) * D.yz)}" class="lsT ${c || ''}"${r ? ` style="fill:${r}"` : ''} text-anchor="${t || 'middle'}" dominant-baseline="central">${s}</text>`;
  /* kareli zemin, eksenler ve sayılar */
  D.zemin = q => { q = q || {}; const b = g > 22 ? 1 : g > 11 ? 2 : 5, yb = q.sayi === false ? 0 : g > 27 * D.yz ? 1 : g > 14 * D.yz ? 2 : 5; let s = '', e = ''; for (let i = Math.ceil(D.sol / b) * b; i <= D.sag; i += b) s += `M${f1(X(i))} 0V${H}`; for (let i = Math.ceil(D.alt / b) * b; i <= D.ust; i += b) s += `M0 ${f1(Y(i))}H${W}`;
    if (yb && q.eksen !== false) { for (let i = Math.ceil(D.sol / yb) * yb; i <= D.sag; i += yb) if (i && X(i) > 9 && X(i) < W - 9) e += `<text x="${f1(X(i))}" y="${f1(Y(0) + 12 * D.yz)}" class="lsR" text-anchor="middle" dominant-baseline="central">${num(i)}</text>`; for (let i = Math.ceil(D.alt / yb) * yb; i <= D.ust; i += yb) if (i && Y(i) > 9 && Y(i) < H - 9) e += `<text x="${f1(X(0) - 7)}" y="${f1(Y(i))}" class="lsR" text-anchor="end" dominant-baseline="central">${num(i)}</text>`; }
    return `<path d="${s}" class="lsZ"/>` + (q.eksen === false ? '' : `<path d="M0 ${f1(Y(0))}H${W}M${f1(X(0))} 0V${H}" class="lsE"/>`) + e; };
  D.cizgi = (P, r, c) => `<path d="M${P.map(p => f1(X(p[0])) + ' ' + f1(Y(p[1]))).join('L')}" class="lsF ${c || ''}" style="stroke:${r || RK.ana}"/>`;
  /* doğru parçalarından oluşan y = f(x): yalnız kırıldığı yerler verilir; a, b: x aralığı */
  D.kirik = (f, K, r, c, a, b) => { const x1 = Math.max(D.sol - 1, a === undefined ? -1e9 : a), x2 = Math.min(D.sag + 1, b === undefined ? 1e9 : b); return x2 <= x1 ? '' : D.cizgi([x1, ...(K || []).filter(x => x > x1 && x < x2), x2].map(x => [x, f(x)]), r, c); };
  /* eğri: ekranda dört pikselde bir nokta */
  D.egri = (f, r, c, a, b) => { const x1 = Math.max(D.sol, a === undefined ? -1e9 : a), x2 = Math.min(D.sag, b === undefined ? 1e9 : b); if (x2 <= x1) return ''; const n = Math.max(2, Math.ceil((x2 - x1) * g / 4)); let s = '', ac = 0; for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n, y = f(x), iyi = Number.isFinite(y) && Math.abs(Y(y) - H / 2) < H * 2; if (iyi) s += (ac ? 'L' : 'M') + f1(X(x)) + ' ' + f1(Y(y)); ac = iyi; } return s && `<path d="${s}" class="lsF ${c || ''}" style="stroke:${r || RK.ana}"/>`; };
  D.cok = (P, r, o2, c) => `<path d="M${P.map(p => f1(X(p[0])) + ' ' + f1(Y(p[1]))).join('L')}Z" class="lsC ${c || ''}" style="fill:${r};stroke:${r}${o2 === undefined ? '' : ';fill-opacity:' + o2}"/>`;
  D.nokta = (x, y, r, h, acik, dx, dy) => `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="${f1(6.5 * D.yz)}" class="lsN" style="${acik ? `fill:var(--card);stroke:${r || RK.ana}` : `fill:${r || RK.ana};stroke:var(--card)`}"/>` + (h ? yaz(x, y, h, r, dx === undefined ? 0 : dx, dy === undefined ? -17 : dy, 'b hal') : '');
  D.ok = (x1, y1, x2, y2, r) => { const a = X(x1), b = Y(y1), c = X(x2), d = Y(y2), u = Math.hypot(c - a, d - b); if (u < 14) return ''; const p = (c - a) / u, q = (d - b) / u, m = c - p * 9, n = d - q * 9; return `<path d="M${f1(a + p * 9)} ${f1(b + q * 9)}L${f1(m)} ${f1(n)}M${f1(m - p * 7 - q * 5)} ${f1(n - q * 7 + p * 5)}L${f1(m)} ${f1(n)}L${f1(m - p * 7 + q * 5)} ${f1(n - q * 7 - p * 5)}" class="lsF ok" style="stroke:${r}"/>`; };
  /* köşedeki açı: a'dan b'ye derece, saat yönünün tersine; h: yazısı. 90° kare köşeyle gösterilir */
  D.aci = (x, y, a, b, r, R0, h) => { const t = k => k * Math.PI / 180, q = (R0 || 24) * D.yz, cx = X(x), cy = Y(y), P = (k, u) => f1(cx + (u || q) * Math.cos(t(k))) + ' ' + f1(cy - (u || q) * Math.sin(t(k))), m = (a + b) / 2, w = q * .62, dik = Math.abs(b - a - 90) < .01; return `<path d="M${f1(cx)} ${f1(cy)}L${dik ? `${P(a, w)}L${P(m, w * Math.SQRT2)}L${P(b, w)}` : `${P(a)}A${f1(q)} ${f1(q)} 0 ${b - a > 180 ? 1 : 0} 0 ${P(b)}`}Z" class="lsC" style="fill:${r};stroke:${r}"/>` + (h ? `<text x="${f1(cx + (q + 15 * D.yz) * Math.cos(t(m)))}" y="${f1(cy - (q + 15 * D.yz) * Math.sin(t(m)))}" class="lsT b hal" text-anchor="middle" dominant-baseline="central">${h}</text>` : ''); };
  /* iki nokta arasının ortasına, çizginin yanına yazı */
  D.boy = (p, q2, h, r, u) => { const dx = X(q2[0]) - X(p[0]), dy = Y(q2[1]) - Y(p[1]), l = Math.hypot(dx, dy) || 1, k = (u === undefined ? 15 : u) * D.yz; return `<text x="${f1((X(p[0]) + X(q2[0])) / 2 + dy / l * k)}" y="${f1((Y(p[1]) + Y(q2[1])) / 2 - dx / l * k)}" class="lsT b hal"${r ? ` style="fill:${r}"` : ''} text-anchor="middle" dominant-baseline="central">${h}</text>`; };
  return D;
};
/* sorudaki küçük çizim (300 × h): SAH.ciz sahnesi. Beyaz kâğıtta durur, dışına taşan çizgi kesilir */
L.kagit = (h, s) => `<svg width="300" height="${h}" viewBox="0 0 300 ${h}"><rect width="300" height="${h}" rx="13" class="lsKg"/>${s}<rect x=".8" y=".8" width="298.4" height="${h - 1.6}" rx="12" class="lsKn"/></svg>`;
/* ---------- geometri ---------- */
/* P: { A: [x, y], … }; dolu: ['ABC', …] çokgenler; cizgi: ['AD', …]; kesik: ['AH', …]; aci: [köşe, kol, kol, yazı, renk, yarıçap]; kenar: [uç, uç, yazı, renk, yan (−1: içeri)];
   grup: ['ABC', 'DEF'] ayrı şekiller (yazılar her şeklin kendi dışına); arka: D → alta çizilecek; es: [uç, uç, çentik sayısı]; ok: [uç, uç] paralel işareti; ad: köşe adları (yazılmazsa hepsi; '' ise hiç). Renk: ana çizgi rengi */
L.geo = (D, o) => {
  const P = o.P, N = Object.keys(P), ox = N.reduce((a, k) => a + P[k][0], 0) / N.length, oy = N.reduce((a, k) => a + P[k][1], 0) / N.length, C0 = o.merkez || [ox, oy], grp = k => { const z = (o.grup || []).find(z => [...k].every(x => z.includes(x))); return z ? [0, 1].map(i => [...z].reduce((a, x) => a + P[x][i], 0) / z.length) : C0; }, r0 = o.renk || RK.ana, yon = (a, b) => Math.atan2(P[b][1] - P[a][1], P[b][0] - P[a][0]) * 180 / Math.PI, dolu = o.dolu || [];
  let s = (o.arka ? o.arka(D) : '') + dolu.map((z, i) => D.cok([...z].map(k => P[k]), (o.dr && o.dr[i]) || r0, .13, 'k0')).join('');
  (o.aci || []).forEach(([v, a, b, h, r, R0]) => { let x = yon(v, a), y = yon(v, b); while (y < x) y += 360; if (y - x > 180) { [x, y] = [y, x + 360]; } s += D.aci(P[v][0], P[v][1], x, y, r || RK.pembe, R0 || 22, h); });
  (o.kesik || []).forEach(z => { s += D.cizgi([P[z[0]], P[z[1]]], RK.gri, 'n'); }); (o.cizgi || []).forEach(z => { s += D.cizgi([P[z[0]], P[z[1]]], Array.isArray(z) && z[2] ? z[2] : 'var(--ink)', 'i'); });
  (o.es || []).forEach(([a, b, n]) => { const x1 = D.X(P[a][0]), y1 = D.Y(P[a][1]), x2 = D.X(P[b][0]), y2 = D.Y(P[b][1]), l = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / l, v = (y2 - y1) / l, k = 6 * D.yz; let d = ''; for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * 5 * D.yz, x = (x1 + x2) / 2 + u * t, y = (y1 + y2) / 2 + v * t; d += `M${f1(x - v * k)} ${f1(y + u * k)}L${f1(x + v * k)} ${f1(y - u * k)}`; } s += `<path d="${d}" class="lsF e" style="stroke:var(--ink);stroke-width:2.4"/>`; });
  (o.ok || []).forEach(([a, b]) => { const x1 = D.X(P[a][0]), y1 = D.Y(P[a][1]), x2 = D.X(P[b][0]), y2 = D.Y(P[b][1]), l = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / l, v = (y2 - y1) / l, k = 7 * D.yz, x = x1 + (x2 - x1) * .4, y = y1 + (y2 - y1) * .4; s += `<path d="M${f1(x - u * k - v * k * .7)} ${f1(y - v * k + u * k * .7)}L${f1(x)} ${f1(y)}L${f1(x - u * k + v * k * .7)} ${f1(y - v * k - u * k * .7)}" class="lsF e" style="stroke:var(--ink);stroke-width:2.4"/>`; });
  (o.kenar || []).forEach(([a, b, h, r, y]) => { const C = grp(a + b), p = P[a], q = P[b], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = D.X(q[0]) - D.X(p[0]), dy = D.Y(q[1]) - D.Y(p[1]), l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, d = nx * (D.X(mx) - D.X(C[0])) + ny * (D.Y(my) - D.Y(C[1])), k = (d >= 0 ? 1 : -1) * (y || 1) * (10 + 3.4 * duz(h).length * Math.abs(nx) + 4) * D.yz; s += `<text x="${f1(D.X(mx) + nx * k)}" y="${f1(D.Y(my) + ny * k)}" class="lsT b hal"${r ? ` style="fill:${r}"` : ''} text-anchor="middle" dominant-baseline="central">${h}</text>`; });
  (o.ad === undefined ? N : [...o.ad]).forEach(k => { const C = grp(k), x = D.X(P[k][0]) - D.X(C[0]), y = D.Y(P[k][1]) - D.Y(C[1]), l = Math.hypot(x, y) || 1, u = (o.yon && o.yon[k]) || [x / l, y / l]; s += `<circle cx="${f1(D.X(P[k][0]))}" cy="${f1(D.Y(P[k][1]))}" r="${f1(3.4 * D.yz)}" style="fill:var(--ink)"/><text x="${f1(D.X(P[k][0]) + u[0] * 14 * D.yz)}" y="${f1(D.Y(P[k][1]) + u[1] * 14 * D.yz)}" class="lsT b hal" text-anchor="middle" dominant-baseline="central">${(o.adlar && o.adlar[k]) || k}</text>`; });
  return s;
};
/* şekle göre kendiliğinden ölçeklenen soru çizimi */
L.sekG = (o, h, ek) => { const V = Object.values(o.P), xs = V.map(p => p[0]), ys = V.map(p => p[1]), h0 = h || 170, a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), pay = o.pay || [30, 27], g = Math.min((300 - 2 * pay[0]) / (b - a || 1), (h0 - 2 * pay[1]) / (d - c || 1)); return L.sek({ h: h0, x: [(a + b) / 2 - 150 / g, (a + b) / 2 + 150 / g], y: [(c + d) / 2 - h0 / 2 / g, (c + d) / 2 + h0 / 2 / g] }, D => L.geo(D, o), ek); };
/* tabanı (0,0)–(a,0) olan üçgen: B ve C açıları (derece) ya da üç kenar */
L.ucA = (B, C, a) => { a = a || 10; const t = k => k * Math.PI / 180, A = 180 - B - C, c = a * Math.sin(t(C)) / Math.sin(t(A)); return { A: [c * Math.cos(t(B)), c * Math.sin(t(B))], B: [0, 0], C: [a, 0] }; };
L.ucK = (a, b, c) => { const x = (a * a + c * c - b * b) / (2 * a), y = Math.sqrt(Math.max(0, c * c - x * x)); return { A: [x, y], B: [0, 0], C: [a, 0] }; };
/* 0'dan başlayan iki eksenli durum grafiği. xs, ys: eksende yazılacak değerler; L0: [[x, y, x, y, renk]] ; ax, ay: eksen adları; o.P: kesik çizgiyle eksenlere indirilen noktalar */
L.durum = (xs, ys, L0, ax, ay, o) => { const h = (o && o.h) || 176, XE = Math.max(...xs), YE = Math.max(...ys), en = Math.max(...ys.map(y => num(y).length)), x0 = 18 + en * 8.2, y0 = h - 38, W = 262 - x0, H = y0 - 30, sx = v => x0 + v / XE * W * .9, sy = v => y0 - v / YE * H * .94; return Object.assign({ t: 'ciz', h, c: () => L.kagit(h, ((o && o.P) || L0.map(z => [z[2], z[3]])).map(([c, d]) => `<path d="M${f1(sx(0))} ${f1(sy(d))}H${f1(sx(c))}V${y0}" class="lgGk"/>`).join('') + `<path d="M${x0} 16V${y0}H286M${x0 - 3} 21l3 -6l3 6M281 ${y0 - 3}l6 3l-6 3" class="lgIp"/>` + L0.map(([a, b, c, d, r]) => `<path d="M${f1(sx(a))} ${f1(sy(b))}L${f1(sx(c))} ${f1(sy(d))}" class="lsF" style="stroke:${r || RK.ana}"/>`).join('') + ys.map(y => `<text x="${x0 - 6}" y="${f1(sy(y))}" class="tx s b gy" text-anchor="end" dominant-baseline="central">${num(y)}</text>`).join('') + xs.map(x => U.txt(sx(x), y0 + 12, num(x), 'tx s b gx')).join('') + `<text x="${x0 + 8}" y="13" class="tx xs" dominant-baseline="central">${ay}</text><text x="288" y="${y0 + 27}" class="tx xs" text-anchor="end" dominant-baseline="central">${ax}</text>`) }, (o && o.ek) || {}); };
/* ---------- döngülü akış şeması: 300 × 200'lük çizim, s kat büyütülür. q: { bas, ilk: [], kos, gov: [], son }; ak: etkin kutu (0 başla, 1 ilk değerler, 2 koşul, 3 döngü, 4 çıktı) */
L.dongu = (q, ak, x0, y0, s) => {
  const X = x => f1(x0 + x * s), Y = y => f1(y0 + y * s), st = i => i === ak ? 'fill:var(--c);fill-opacity:.2;stroke:var(--c);stroke-width:3.4' : 'fill:var(--card);stroke:var(--ink);stroke-width:1.8', ok = d => `<path d="${d}" class="lsF i" style="stroke:var(--ink)"/>`, P = L0 => 'M' + L0.map(([x, y]) => X(x) + ' ' + Y(y)).join('L'), uc = (x, y, a) => { const t = k => a + k * 2.6; return `<path d="M${f1(x0 + x * s + 9 * Math.cos(t(1)))} ${f1(y0 + y * s + 9 * Math.sin(t(1)))}L${X(x)} ${Y(y)}L${f1(x0 + x * s + 9 * Math.cos(t(-1)))} ${f1(y0 + y * s + 9 * Math.sin(t(-1)))}" class="lsF i" style="stroke:var(--ink)"/>`; };
  const kutu = (i, x, y, w, h, r) => `<rect x="${X(x - w / 2)}" y="${Y(y - h / 2)}" width="${f1(w * s)}" height="${f1(h * s)}" rx="${f1(r * s)}" style="${st(i)}"/>`, yz1 = (L0, x, y) => L0.map((z, j) => `<text x="${X(x)}" y="${f1(y0 + y * s + (j - (L0.length - 1) / 2) * 16 * Math.max(1, s * .9))}" class="lsT${duz(z).length > 15 ? ' k' : ''}" text-anchor="middle" dominant-baseline="central">${z}</text>`).join(''), gh = Math.max(48, 14 + q.gov.length * 17);
  return ok(P([[78, 31], [78, 44]])) + uc(78, 44, 0 + Math.PI / 2) + ok(P([[78, 88], [78, 104]])) + uc(78, 104, Math.PI / 2) + ok(P([[144, 134], [164, 134]])) + uc(164, 134, 0) + ok(P([[228, 134 - gh / 2], [228, 96], [80, 96]])) + uc(80, 96, Math.PI) + ok(P([[78, 164], [78, 185], [168, 185]])) + uc(168, 185, 0)
    + kutu(0, 78, 18, 104, 26, 13) + kutu(1, 78, 66, 120, 44, 6) + `<path d="${P([[78, 104], [144, 134], [78, 164], [12, 134]])}Z" style="${st(2)}"/>` + kutu(3, 230, 134, 132, gh, 6) + `<path d="${P([[176, 172], [292, 172], [284, 198], [168, 198]])}Z" style="${st(4)}"/>`
    + yz1([q.bas], 78, 18) + yz1(q.ilk, 78, 66) + yz1([q.kos], 78, 134) + yz1(q.gov, 230, 134) + yz1([q.son], 230, 185) + `<text x="${X(153)}" y="${f1(y0 + 134 * s - 9)}" class="lsT k" text-anchor="middle" dominant-baseline="central">E</text><text x="${X(78) - 0 + 10}" y="${Y(174)}" class="lsT k" text-anchor="start" dominant-baseline="central">H</text>`; };
/* çizge: N: { A: [x, y] }, E: [[uç, uç, yazı]]; vur: kalın çizilecek kenarlar ("AB"), ren: köşe → renk, not: köşe → üstündeki yazı */
L.cizge = (D, N, E, o) => { o = o || {}; const V = (o.vur || []).map(k => [...k].sort().join('')), r = 13 * D.yz; let s = ''; E.forEach(([a, b, h]) => { const p = N[a], q = N[b], v = V.includes([a, b].sort().join('')), x1 = D.X(p[0]), y1 = D.Y(p[1]), x2 = D.X(q[0]), y2 = D.Y(q[1]), l = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / l, w = (y2 - y1) / l; s += `<path d="M${f1(x1 + u * r)} ${f1(y1 + w * r)}L${f1(x2 - u * r)} ${f1(y2 - w * r)}" class="lsF ${v ? '' : 'i'}" style="stroke:${v ? TRN : 'var(--ink)'}" data-k="${a}${b}"/>`; if (h !== undefined) { const k = w >= 0 && u < 0 || w < 0 ? 1 : -1, nx = -w * k, ny = u * k; s += L.yz((x1 + x2) / 2 + nx * 12 * D.yz, (y1 + y2) / 2 + ny * 12 * D.yz, h, 'b hal', v ? TRN : ''); } });
  Object.keys(N).forEach(k => { const x = D.X(N[k][0]), y = D.Y(N[k][1]), c = o.ren && o.ren[k]; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" style="fill:${c || 'var(--card)'};stroke:${c || 'var(--ink)'};stroke-width:2.2" data-n="${k}"/><text x="${f1(x)}" y="${f1(y)}" class="lsT b" text-anchor="middle" dominant-baseline="central"${c ? ' style="fill:#fff"' : ''}>${k}</text>`; if (o.not && o.not[k] !== undefined) s += L.yz(x, y + (N[k][1] >= (o.orta || 0) ? -1 : 1) * 24 * D.yz, o.not[k], 'b hal', RK.pembe); }); return s; };
const TRN = '#C97A22';
/* K = [x1, x2, y1, y2] kutusunu tahtaya sığdırır; üstten (köşedeki yazı), yandan, alttan boşluk: piksel */
L.sig = (D, K, ust, yan, alt) => { const g = Math.min((D.W - 2 * yan) / (K[1] - K[0]), (D.H - ust - alt) / (K[3] - K[2])), e = (D.H - ust - alt - g * (K[3] - K[2])) / 2, m = (K[0] + K[1]) / 2; return L.duz(D.W, D.H, { x: [m - D.W / 2 / g, m + D.W / 2 / g], y: [K[2] - (alt + e) / g, K[3] + (ust + e) / g] }); };
L.sek = (o, f, ek) => Object.assign({ t: 'ciz', h: o.h || 170, c: v => L.kagit(o.h || 170, f(L.duz(300, o.h || 170, o), v)) }, ek || {});
/* çizimsiz soru: yazı ekranın ortasında, kartta durur */
O.lgs.SAH.yok = (z, A) => { A.S.parentElement.classList.add('bos'); };

/* ---------- yazım ---------- */
const X = L.X = '<var>x</var>', im = L.im = x => (x < 0 ? ' − ' : ' + ') + num(Math.abs(x));
L.fx = (h, s) => `<span class="nb"><var>${h}</var>(${X}) = ${s}</span>`; /* satır sonunda bölünmez */
const kat = L.kat = (a, s) => (a === 1 ? '' : a === -1 ? '−' : num(a)) + s;
L.dog = (a, b) => { a = yv(a); b = yv(b); return !a ? num(b) : kat(a, X) + (b ? im(b) : ''); };                      /* ax + b */
L.kay = (a, r, k) => { a = yv(a); r = yv(r); k = yv(k); const i = r ? X + im(-r) : X; return !a ? num(k) : (r && a !== 1 ? kat(a, `(${i})`) : r ? i : kat(a, X)) + (k ? im(k) : ''); };   /* a(x − r) + k */
L.mut = (a, r, k, ic) => { a = yv(a); r = yv(r); k = yv(k); return !a ? num(k) : kat(a, `|${ic || (r ? X + im(-r) : X)}|`) + (k ? im(k) : ''); };   /* a|x − r| + k */
/* svg içinde değişken */
L.tv = s => `<tspan class="lsV">${s}</tspan>`;
/* svg içinde üslü sayı; dosdoğru yazı: piksel yerinde */
L.tus = (b, e) => `${b}<tspan dy="-.42em" font-size=".68em">${typeof e === 'number' ? num(e) : e}</tspan>`;
L.yz = (x, y, s, c, r, t) => `<text x="${f1(x)}" y="${f1(y)}" class="lsT ${c || ''}"${r ? ` style="fill:${r}"` : ''} text-anchor="${t || 'middle'}" dominant-baseline="central">${s}</text>`;
L.tab = (H, R) => `<table class="lgTb"><tr>${H.map(x => `<th>${x}</th>`).join('')}</tr>${R.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
/* eşitsizlik: '<|3' → x < 3 ; aralık: '[|-2|5|)' → [−2, 5) */
const SG = { '<': '&lt;', '>': '&gt;', '≤': '≤', '≥': '≥' };
L.sg = s => SG[s]; L.ters = s => ({ '<': '>', '>': '<', '≤': '≥', '≥': '≤' })[s];
const nb = L.nb = s => `<span class="nb">${s}</span>`;
L.esz = (k, d) => { const [s, v] = String(k).split('|'); return nb(`${d || X} ${SG[s]} ${num(+v)}`); };
L.arl = k => { const [a, x, y, b] = String(k).split('|'), n = v => v === 'inf' ? '∞' : v === '-inf' ? '−∞' : num(+v); return nb(`${a}${n(x)}, ${n(y)}${b}`); };
/* öncüllü soru. Y: [cümle, doğru mu] (üç tane, en az biri doğru) → { h: cümleler, c, D } */
const RO = ['I', 'II', 'III'], OC = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]], ocY = k => k.length === 1 ? `Yalnız ${RO[k[0]]}` : k.length === 3 ? 'I, II ve III' : `${RO[k[0]]} ve ${RO[k[1]]}`;
L.onc = Y => { const c = ocY(Y.map((y, i) => y[1] ? i : -1).filter(i => i >= 0)); return { h: `<span class="lsOc">${Y.map((y, i) => `<i><b>${RO[i]}.</b><span>${y[0]}</span></i>`).join('')}</span>`, c, D: shuf(OC.map(ocY).filter(x => x !== c)) }; };
/* "12'dir", "0,45'tir": sayının okunuşuna göre (ondalıkta virgülden sonrası) */
const DIRT = { bir: 'dir', iki: 'dir', 'üç': 'tür', 'dört': 'tür', 'beş': 'tir', 'altı': 'dır', yedi: 'dir', sekiz: 'dir', dokuz: 'dur', on: 'dur', yirmi: 'dir', otuz: 'dur', 'kırk': 'tır', elli: 'dir', 'altmış': 'tır', 'yetmiş': 'tir', seksen: 'dir', doksan: 'dır', 'yüz': 'dür', bin: 'dir', milyon: 'dur', milyar: 'dır', 'sıfır': 'dır' };
L.dir = n => { const s = num(n).split(','); return "'" + DIRT[U.oku(s[1] ? +s[1] : Math.abs(n)).split(' ').pop()]; };
/* temayı haritaya yazar (dosya yeniden yüklenirse yinelenmez) */
L.tema = (g, t) => { const T = O.T[g], e = T.find(x => x.k === t.k); if (e) Object.assign(e, t); else T.push(t); };

/* ================= Durağın sayfası ================= */
const BL = [['g', '▶ Göster'], ['o', 'Oyna'], ['s', 'Sına']], az = () => matchMedia('(prefers-reduced-motion: reduce)').matches, SN = s => s < 60 ? `${s} saniye` : `${Math.floor(s / 60)} dakika${s % 60 ? ` ${s % 60} saniye` : ''}`;
let Z = null;
/* sürgüler: on() değer değiştikçe, son() bırakınca */
function surgu(P, v, on, son) {
  const k = el('lsK1' + (P.length > 3 ? ' cok' : '')); k.style.setProperty('--lw', Math.max(...P.map(p => duz(p.ad).length)));
  P.forEach((p, i) => {
    const ad = duz(p.oku || p.ad); let s;
    if (p.sec) { s = el('lsR1 sec' + (p.kc ? ' kc' : ''), `<span class="lsAd">${p.ad}</span><div role="group" aria-label="${ad}">${p.sec.map((x, j) => `<button type="button" data-j="${j}">${x}</button>`).join('')}</div>`); s.ciz = () => s.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === Math.round(v[i]))); s.onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; snd.tap(); v[i] = +b.dataset.j; s.ciz(); on(i); if (son) son(i); }; }
    else { s = el('lsR1', `<span class="lsAd">${p.ad}</span><input type="range" min="${p.min}" max="${p.max}" step="${p.by || 1}" aria-label="${ad}"><output></output>`); const g = s.querySelector('input'); s.ciz = () => { g.value = v[i]; s.style.setProperty('--p', (v[i] - p.min) / (p.max - p.min)); s.lastElementChild.innerHTML = p.f ? p.f(v[i], v) : num(yv(v[i])); if (p.f) g.setAttribute('aria-valuetext', duz(p.f(v[i], v))); }; g.addEventListener('input', () => { v[i] = +g.value; s.ciz(); on(i); }); if (son) g.addEventListener('change', () => son(i)); }
    k.appendChild(s); s.ciz();
  });
  k.ciz = () => [...k.children].forEach(s => s.ciz()); return k;
}
/* çizim tahtası: ciz(D) → svg içi, yazi() → köşedeki kutu; boyu değişince yeniden çizilir */
function tahta(kok, T, ciz, yazi) {
  const P = el('lsP'), D0 = el('lsD' + (T.sag ? ' sag' : '')); P.innerHTML = '<svg aria-hidden="true"></svg>'; P.appendChild(D0); kok.appendChild(P); let bek = 0;
  P.hemen = () => { const W = P.clientWidth, H = P.clientHeight; if (!W || !H) return; const s = P.firstChild, y = yazi(); s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.innerHTML = ciz(L.duz(W, H, { x: T.x || [-6, 6], y: T.y || [-6, 6] })); if (D0._h !== y) { D0._h = y; D0.innerHTML = y; D0.hidden = !y; } };
  P.ciz = () => { if (!bek) bek = requestAnimationFrame(() => { bek = 0; if (P.isConnected) P.hemen(); }); };
  if (window.ResizeObserver) new ResizeObserver(() => P.ciz()).observe(P); return P;
}
/* v dizisini hedefe yumuşakça götürür */
function yurut(v, h, ms, her, bit) {
  const b = v.slice(), t0 = performance.now(), Q = Z, no = Q.no = (Q.no || 0) + 1, son = () => { h.forEach((x, i) => { v[i] = x; }); her(); if (bit) bit(); }; if (az() || !ms) { son(); return; }
  const ad = t => { if (Z !== Q || Q.no !== no) return; const u = Math.max(0, Math.min(1, (t - t0) / ms)); if (u >= 1) { son(); return; } const e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; h.forEach((x, i) => { v[i] = b[i] + (x - b[i]) * e; }); her(); requestAnimationFrame(ad); }; requestAnimationFrame(ad);
}
/* R: oyun ekranı, G: durak, X0: { t: tema, st: yıldızlar, LV: seviye adları } */
L.ac = (R, G, X0) => {
  R.className = 'oyPlay no-math lsA'; Z = { R, G, X0 };
  R.innerHTML = `<div class="lsW"><div class="lsU"><button type="button" class="oyBt" data-o="x" aria-label="Oyunlara dön">✕</button><div><h2>${G.ad}</h2><p>${X0.t.ad.length > 26 ? '' : `${G.g}. Sınıf · `}${X0.t.ad} · ${G.kod}</p></div></div>
    <div class="lsS" role="group" aria-label="Bölüm seç">${BL.map(([k, a]) => `<button type="button" data-ls="${k}">${a}</button>`).join('')}</div><div class="lsB"></div></div>`;
  R.querySelectorAll('[data-ls]').forEach(b => { b.onclick = () => { snd.tap(); git(b.dataset.ls); }; }); git(G._s || 'g'); R.scrollTop = 0;
  const b = R.querySelector('[data-ls][aria-pressed=true]'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {}
};
L.kapat = () => { Z = null; };
function git(s) {
  const { R, G, X0 } = Z, K = R.querySelector('.lsB'); G._s = s; Z = { R, G, X0, s }; R.querySelectorAll('[data-ls]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ls === s)); K.innerHTML = ''; K.className = 'lsB b-' + s;
  ({ g: goster, o: oyna, s: sina })[s](K, G);
}
const dug = (h, c, f) => { const b = el('btn ' + (c || ''), h, 'button'); b.type = 'button'; b.onclick = () => { snd.tap(); f(b); }; return b; };
/* ---------- Göster ---------- */
function goster(K, G) {
  const T = G.goster, v = T.p.map(p => p.v), Q = Z, n = T.adim.length; let a = -1, dur = 0;
  const P = tahta(K, T, D => T.ciz(v, D), () => T.yazi ? T.yazi(v) : ''), Y = el('lsY', '<button type="button" aria-label="Önceki adım">‹</button><p aria-live="polite"></p><button type="button" aria-label="Sonraki adım">›</button>'), k = el('lsK'), S = surgu(T.p, v, () => { Q.no = (Q.no || 0) + 1; durdur(); acik(false); P.ciz(); }), D = el('lsO'), acik = a => { Y.hidden = !a; K.classList.toggle('adm', a); };   /* kısa ekranda açıklama açıkken sürgüler gizlenir (oyun.css .adm); tahtaya dokununca geri gelir */
  const her = () => { S.ciz(); P.hemen(); }, dg = () => { oy.innerHTML = dur ? '❚❚ Durdur' : '▶ Oynat'; }, durdur = () => { if (dur) { clearTimeout(dur); dur = 0; dg(); } };
  const adim = (i, sonra) => { a = i; const x = T.adim[i]; if (x.b) x.b.forEach((y, j) => { v[j] = y; }); acik(true); Y.children[1].innerHTML = `<small>${i + 1} / ${n}</small>${O.bag(x.s, 26).replace(/[[(]−?[\d∞]+, −?[\d∞]+[\])]/g, nb)}`; Y.children[0].disabled = !i; Y.children[2].disabled = i === n - 1; yurut(v, x.v, x.ms === undefined ? 1100 : x.ms, her, sonra); };
  const surdur = () => { if (Z !== Q || !P.isConnected) return; if (a >= n - 1) { dur = 0; dg(); return; } adim(a + 1, () => { if (dur) dur = setTimeout(surdur, a === n - 1 ? 400 : 1600 + duz(T.adim[a].s).length * 45); }); };
  const oy = dug('', 'lsKo', () => { if (dur) { durdur(); return; } if (a >= n - 1) a = -1; dur = 1; dg(); surdur(); });
  D.append(oy, dug('Baştan', 'sec', () => { durdur(); a = -1; acik(false); yurut(v, T.p.map(p => p.v), 500, her); })); acik(false); P.onclick = () => { if (!Y.hidden && getComputedStyle(S).display === 'none') { durdur(); acik(false); } };
  Y.children[0].onclick = () => { snd.tap(); durdur(); if (a > 0) adim(a - 1); }; Y.children[2].onclick = () => { snd.tap(); durdur(); if (a < n - 1) adim(a + 1); };
  k.append(S, D); K.append(Y, k); dg(); P.hemen(); Z.g = { v, adim, P, S, get a() { return a; }, get oynuyor() { return !!dur; } };
}
/* ---------- Oyna: beş hedef ---------- */
const HD = 5;
function oyna(K, G) {
  const T = Object.assign({ x: G.goster.x, y: G.goster.y, sag: G.goster.sag }, G.oyna), PR = T.p || G.goster.p, v = PR.map((p, i) => T.v0 ? T.v0[i] : p.v), Q = Z, kay = O.kayit(), yeni = i => { let h = T.hedef(i); for (let c = 0; c < 80 && ((!T.dene && T.ok(v, h)) || JSON.stringify(h) === son); c++) h = T.hedef(i); son = JSON.stringify(h); return h; };
  let son = '', i = 0, h = yeni(0), t0 = 0, ceza = 0, kilit = false, say = 0; const k = el('lsK'), B = el('lsH'), Y = el('lsQ'), sn = () => t0 ? Math.round((Date.now() - t0) / 1000) + ceza : 0;
  const ust = () => { B.innerHTML = `<b>${i + 1}. Hedef</b><span role="img" aria-label="${i} hedef tamam">${range(1, HD).map(j => `<i${j <= i ? ' class="v"' : ''}></i>`).join('')}</span><em>${sn()} sn</em>`; Y.innerHTML = O.bag(typeof T.soru === 'function' ? T.soru(h) : T.soru, 26); };
  const basla = () => { if (t0) return; t0 = Date.now(); say = setInterval(() => { if (Z !== Q || !P.isConnected) { clearInterval(say); return; } B.lastElementChild.textContent = sn() + ' sn'; }, 500); };
  const bak = dene => {
    if (kilit) return; basla(); P.hemen(); if (!T.ok(v, h)) { if (dene) { snd.no(); ceza += 5; ust(); Y.innerHTML += `<small class="yn">+5 sn. ${T.neden ? T.neden(v, h) : 'Olmadı, bir daha dene.'}</small>`; P.classList.remove('shake'); void P.offsetWidth; P.classList.add('shake'); } return; }
    kilit = true; snd.ok(); P.classList.add('tam'); B.querySelectorAll('i')[i].className = 'v'; if (T.tamam) Y.innerHTML = O.bag(T.tamam(v, h), 26);
    setTimeout(() => { if (Z !== Q || !P.isConnected) return; P.classList.remove('tam'); if (++i >= HD) { bitti(); return; } h = yeni(i); kilit = false; ust(); P.hemen(); }, T.tamam ? 1900 : 1000);
  };
  const P = tahta(K, T, D => T.ciz(v, h, D), () => T.yazi ? T.yazi(v, h) : ''), S = surgu(PR, v, () => { basla(); P.ciz(); }, T.dene ? null : () => bak());
  k.append(B, Y, S); if (T.dene) { const d = el('lsO'); d.append(dug('Dene', 'lsKo', () => bak(true))); k.append(d); } K.appendChild(k); ust(); P.hemen(); Z.o = { v, get h() { return h; }, get i() { return i; }, S, bak, T, P };
  function bitti() {
    clearInterval(say); const s = Math.max(1, sn()); if (!kay.ls || typeof kay.ls !== 'object') kay.ls = {}; const e = +kay.ls[G.id] || 0, r = !e || s < e; if (r) { kay.ls[G.id] = s; O.kaydet(); } snd.win(); K.innerHTML = ''; K.className = 'lsB b-son';
    const d = el('lsSon', `<span aria-hidden="true">🎯</span><h2>5 Hedef Tamam!</h2><p>Süren <b>${SN(s)}</b>. ${r ? e ? `Yeni rekor! Eskisi ${SN(e)}.` : 'İlk rekorun bu.' : `En iyi süren ${SN(e)}.`}</p>`), o = el('lsO'), b = dug('Yeniden Oyna', 'lsKo', () => git('o')); o.append(b, dug("Sına'ya Geç", 'sec', () => git('s'))); d.append(o); K.appendChild(d); b.focus({ preventScroll: true });
  }
}
/* ---------- Sına ---------- */
function sina(K, G) { const { LV, st } = Z.X0; K.innerHTML = `<div class="lsSn"><div class="oyBox oyHat"><h3>💡 Hatırla</h3>${G.hatirla.map(x => `<p>${x}</p>`).join('')}</div><div class="oyLvs">${LV.map((l, i) => `<button type="button" class="oyLv" data-o="lv" data-lv="${i}"><b>${l}</b><small>${G.lv[i]}</small><span class="oyS3" role="img" aria-label="${st[i]} yıldız">${'★'.repeat(st[i])}<em>${'★'.repeat(3 - st[i])}</em></span></button>`).join('')}</div><p class="lsNt">Her seviyede 5 soru var. İlk yanlışta bir hakkın daha olur; takılırsan <b>💡 İpucu</b> can götürmez.</p></div>`; }

/* ================= Kayıt ================= */
/* şıkkın uzunluğuna göre yazı boyu: ‘kck’ küçük, ‘bir’ alt alta */
const boySec = t => { const n = Math.max(...t.opts.map(x => duz(x).replace(/&[lg]t;/g, '<').length)); if (!t.cls) t.cls = n > 23 ? 'bir' : n > 12 ? 'kck' : ''; return t; };
L.durak = (o, KP, SV) => { O.lgs.durak(Object.assign({ lise: true, lgs: false, bur: false, run: '🎓', lv: ['Isınma', 'Konunun özü', 'Yeni nesil'], nasil: '' }, o), KP, SV); const G = O.byId[o.id], f = G.gen; G.gen = (...a) => boySec(f(...a)); };
/* Tema Testi: temanın bütün duraklarından karışık 10 soru (4 kolay, 4 orta, 2 zor). Haritada bayraklı durak; listede (O.games) yer almaz */
L.test = (g, t, ad) => {
  const id = `g${g}-${t}tt`, D = () => O.games.filter(x => x.g === g && x.t === t && x.lise && x.gen);
  O.byId[id] = { g, t, id, tt: true, ic: '🏁', ad: 'Tema Testi', konu: ad, e: 'lgs', run: '🎓', n: 10, lv: ['10 soru', '', ''], nasil: `<b>${ad}</b> temasının bütün duraklarından karışık 10 soru. Üç canın var. İlk yanlışta bir hakkın daha olur; takılırsan <b>💡 İpucu</b> can götürmez.`, get hatirla() { return D().map(x => `<b>${x.ad}:</b> ${x.hatirla[0]}`); },
    gen(lv, i, S) { if (!S.d) { S.d = []; while (S.d.length < 10) S.d.push(...shuf(D())); S.s = {}; } const G = S.d[i % 10], z = G.id + (i > 3 ? i > 7 ? 2 : 1 : 0), s = S.s[z] = S.s[z] || { j: int(0, 4) }, q = G.gen(+z.slice(-1), s.j++, s); q.k = G.id + '|' + q.k; return q; } };
};
/* ================= 10 ve 11. sınıf duraklarının ortak yardımcıları ================= */
/* burada dururlar: her sınıf yalnız kendi dosyalarını indirir */
(function () {
const { int, pick, take, gcd, range, num, kok, f1 } = U, { B } = O.lgs, { X, RK, onc, nb } = L;
const YOK = { t: 'yok' }, DR = Math.PI / 180, TR = '#C97A22', PB = RK.pembe, MV = RK.mavi, ink = 'var(--ink)', V = s => `<var>${s}</var>`, uz = z => `|${V(z)}|`, der = x => num(x) + '°', cm = v => num(v) + ' cm', cm2 = v => num(v) + ' cm²', duz = h => String(h).replace(/<[^>]+>/g, ''), arada = (p, r, u) => [p[0] + (r[0] - p[0]) * u, p[1] + (r[1] - p[1]) * u];
/* k√a / d: 'k|a|d' olarak taşınır (kd sadeleştirir, KD yazar, val değerini verir) */
const kd = (k, a, d) => { a = a === undefined ? 1 : a; d = d || 1; if (!k || !a) return '0|1|1'; for (let i = 2; i * i <= a; i++) while (a % (i * i) === 0) { a /= i * i; k *= i; } const g = gcd(Math.abs(k), d); return `${k / g}|${a}|${d / g}`; }, val = s => { const [k, a, d] = String(s).split('|').map(Number); return k * Math.sqrt(a) / d; };
const ks = (a, b, e) => `<span class="fr" role="img" aria-label="${e ? 'eksi ' : ''}${duz(a)} bölü ${duz(b)}">${e ? '<u>−</u>' : ''}<span><i>${a}</i><i>${b}</i></span></span>`, KD = s => { const [k, a, d] = String(s).split('|').map(Number), u = Math.abs(k), p = a === 1 ? num(u) : kok(a, u); return d === 1 ? (k < 0 ? '−' : '') + p : ks(p, num(d), k < 0); }, KC = s => nb(KD(s) + ' cm');
/* çeldiriciler: doğrudan ve birbirinden değerce farklı, eldekiler */
const cel = (c, L0, eksi) => L0.filter((x, i, A) => x !== undefined && isFinite(val(x)) && (eksi || val(x) > 0) && Math.abs(val(x) - val(c)) > 1e-9 && A.findIndex(y => y !== undefined && Math.abs(val(y) - val(x)) < 1e-9) === i), tamC = (c, L0) => L0.filter((x, i, A) => x > 0 && x !== c && Number.isInteger(x) && A.indexOf(x) === i), onc6 = (H, bas0, so, ek) => { const Y = take(H, 3).map(h => h[pick([0, 1])]); if (!Y.some(y => y[1])) Y[int(0, 2)] = pick(H.filter(h => !Y.includes(h[1])))[0]; const o = onc(Y); return Object.assign({ s: bas0 + o.h, so: so || 'ifadelerinden hangileri doğrudur?', c: o.c, D: o.D, f: x => x, sah: YOK, why: `${Y.map((y, i) => `${['I', 'II', 'III'][i]} ${y[1] ? 'doğru' : 'yanlış'}`).join(', ')}: ${B(o.c)}.`, d: { Y: Y.map(y => duz(y[0]).slice(0, 40) + y[1]) } }, ek); };
/* tam değerler: sin ve cos, 30° ve 45°'nin katlarında */
const SN0 = { 0: [0, 1, 1], 30: [1, 1, 2], 45: [1, 2, 2], 60: [1, 3, 2], 90: [1, 1, 1] }, sinT = a => { a = ((a % 360) + 360) % 360; const e = a > 180 ? -1 : 1; if (a > 180) a -= 180; if (a > 90) a = 180 - a; const [k, r, d] = SN0[a]; return [e * k, r, d]; }, tamT = (f, a) => { const s = sinT(a), c = sinT(a + 90); if (f === 'sin') return kd(...s); if (f === 'cos') return kd(...c); const [p, r] = f === 'tan' ? [s, c] : [c, s]; return kd(Math.sign(r[0]) * p[0] * r[2], p[1] * r[1], p[2] * Math.abs(r[0]) * r[1]); };
const FN = { sin: a => Math.sin(a * DR), cos: a => Math.cos(a * DR), tan: a => Math.tan(a * DR), cot: a => 1 / Math.tan(a * DR) }, FX = f => nb(`${f} ${X}`), FA = (f, a) => nb(`${f} ${der(a)}`);
const kareli = (D, x1, x2, y1, y2) => `<path d="${range(x1, x2).map(i => `M${f1(D.X(i))} ${f1(D.Y(y1))}V${f1(D.Y(y2))}`).join('')}${range(y1, y2).map(i => `M${f1(D.X(x1))} ${f1(D.Y(i))}H${f1(D.X(x2))}`).join('')}" class="lsZ" style="stroke-width:1.2"/>`;
/* kenar yazısı: çizginin e yanına, yazının enine göre açılır */
const kyn = (D, p, r, h, c, e) => { const dx = D.X(r[0]) - D.X(p[0]), dy = D.Y(r[1]) - D.Y(p[1]); return D.boy(p, r, h, c, (e || 1) * (13 + 3.6 * duz(h).length * Math.abs(dy) / (Math.hypot(dx, dy) || 1))); };
/* yazışlar ve çeldiriciler */
const kkS = s => `<span class="kk"><span class="kks">√</span><span class="ko">${s}</span></span>`, nkt = p => nb(`(${num(p[0])}, ${num(p[1])})`), pn = s => nkt(s.split('|').map(Number)), nA = (h, p) => nb(`${h}(${num(p[0])}, ${num(p[1])})`), ayr = (c, L0) => L0.map(x => x.join('|')).filter((x, i, A) => x !== c && A.indexOf(x) === i), tamS = (c, L0) => L0.filter((x, i, A) => Number.isInteger(x) && x !== c && A.indexOf(x) === i), I_ = (a, x, y, b) => `${a}|${x}|${y}|${b}`, yon = (r, k) => `${Math.abs(r)} birim ${r > 0 ? 'sağa' : 'sola'}, ${Math.abs(k)} birim ${k > 0 ? 'yukarı' : 'aşağı'}`;
L.k10 = { kyn, kd, val, ks, KD, KC, cel, tamC, onc6, tamT, FN, FX, FA, kareli, arada, V, uz, der, cm, cm2, duz, YOK, DR, TR, PB, MV, ink, kkS, nkt, pn, nA, ayr, tamS, I_, yon };
})();
L._t = { get Z() { return Z; }, git };
})();
