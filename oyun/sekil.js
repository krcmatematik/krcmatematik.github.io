/* KRC Oyunlarım — ortak şekiller: üçgen, açı sahneleri, kesir resimleri, akış şeması, tren, küp yapıları */
(function () {
'use strict';
const O = window.KRCOyun, U = O.U, H = O.H;
const { svg, P2, f1, sector, arc, txt, line, poly2, dot, angMark, fr, num, sum, range } = U;
const RAD = Math.PI / 180;

/* noktaları kutuya sığdır (oran korunur, y yukarı → ekran) */
const sigdir = (P, W, Hh, m) => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min((W - 2 * m[0]) / (x1 - x0 || 1), (Hh - 2 * m[1]) / (y1 - y0 || 1)), dx = (W - (x1 - x0) * k) / 2, dy = (Hh - (y1 - y0) * k) / 2; const f = P.map(p => [dx + (p[0] - x0) * k, Hh - dy - (p[1] - y0) * k]); f.k = k; return f; };
/* açılarından üçgen: B solda, C sağda, A tepe */
const ucAci = (a, b, c) => { const AB = Math.sin(c * RAD) / Math.sin(a * RAD); return [[AB * Math.cos(b * RAD), AB * Math.sin(b * RAD)], [0, 0], [1, 0]]; };
/* kenarlarından üçgen: a = |BC|, b = |AC|, c = |AB| */
const ucKen = (a, b, c) => { const x = (a * a + c * c - b * b) / (2 * a); return [[x, Math.sqrt(Math.max(0, c * c - x * x))], [0, 0], [a, 0]]; };
const yon = (v, p) => Math.atan2(v[1] - p[1], p[0] - v[0]) / RAD; /* ekranda v'den p'ye yön (derece, saat yönünün tersi) */
/* bir köşedeki iç açı işareti */
const icAci = (v, p, q0, r, lab, cls, lr) => { let a1 = yon(v, p), a2 = yon(v, q0); let d = a2 - a1; while (d < 0) d += 360; if (d > 180) { const t = a1; a1 = a2; a2 = t; } return angMark(v[0], v[1], a1, a2, r, lab, cls, lr); };
/* kenar etiketi: ağırlık merkezinden dışa doğru */
const kenEt = (p, q0, G, s, cls, d) => { const m = [(p[0] + q0[0]) / 2, (p[1] + q0[1]) / 2], L = Math.hypot(p[0] - q0[0], p[1] - q0[1]) || 1; let n = [-(q0[1] - p[1]) / L, (q0[0] - p[0]) / L]; if ((m[0] - G[0]) * n[0] + (m[1] - G[1]) * n[1] < 0) n = [-n[0], -n[1]]; return txt(m[0] + n[0] * (d || 13 + String(s).replace(/<[^>]+>/g, '').length * 3.4), m[1] + n[1] * (d || 15), s, cls || 'tx b'); };
const merkez = P => [sum(P.map(p => p[0])) / P.length, sum(P.map(p => p[1])) / P.length];
/* açıları yazılı üçgen; et: [A,B,C] etiketleri (boş: yazma) */
const ucgenA = (a, b, c, et, o) => { o = o || {}; const W = o.W || 372, Hh = o.H || 214, P = sigdir(ucAci(a, b, c), W, Hh, o.m || [34, 26]), [A, B, C] = P; let g = poly2(P, 'sh'); const an = [a, b, c], V = [[A, B, C], [B, C, A], [C, A, B]]; V.forEach((v, i) => { if (et[i]) { const dik = an[i] === 90 && et[i] === 'dik'; g += icAci(v[0], v[1], v[2], 24, et[i], et[i] === '?' ? 'cy' : '', dik ? 0 : an[i] < 38 ? 56 : an[i] < 60 ? 45 : 38); } }); if (o.ad) g += txt(A[0], A[1] - 13, 'A', 'tx b') + txt(B[0] - 13, B[1] + 6, 'B', 'tx b') + txt(C[0] + 13, C[1] + 6, 'C', 'tx b'); return svg(W, Hh, g, o.cls); };
/* kenar uzunlukları yazılı üçgen */
const ucgenK = (a, b, c, et, o) => { o = o || {}; const W = o.W || 300, Hh = o.H || 200, P = sigdir(ucKen(a, b, c), W, Hh, o.m || [40, 30]), [A, B, C] = P, G = merkez(P); let g = poly2(P, 'sh') + kenEt(B, C, G, et[0]) + kenEt(A, C, G, et[1]) + kenEt(A, B, G, et[2]); if (o.dik) g += icAci(P[o.dik - 1], P[o.dik % 3], P[(o.dik + 1) % 3], 14, 'dik'); return svg(W, Hh, g, o.cls); };

/* köşe V'den çıkan kollar: yon[] derece; aci: [[i,j,etiket,cls]] (i'den j'ye saat yönünün tersi) */
const kollar = (yonler, acilar, o) => { o = o || {}; const W = 372, Hh = o.H || 212, V = o.V || [186, 112], L = o.L || 150; let g = ''; acilar.forEach((z, k) => { const a1 = yonler[z[0]], a2 = yonler[z[1]]; let d = a2 - a1; while (d <= 0) d += 360; const r = z[4] || 30 + (k % 2) * 8; g += angMark(V[0], V[1], a1, a1 + d, r, z[2], z[3], z[2] === 'dik' ? 0 : d < 30 ? r + 34 : d < 50 ? r + 24 : r + 18); }); yonler.forEach(a => { let k = L; const cx = Math.cos(a * RAD), cy = -Math.sin(a * RAD); if (cx) k = Math.min(k, ((cx > 0 ? W - 12 : 12) - V[0]) / cx); if (cy) k = Math.min(k, ((cy > 0 ? Hh - 8 : 8) - V[1]) / cy); g += line(V[0], V[1], V[0] + cx * k, V[1] + cy * k, 'dg'); }); return svg(W, Hh, g + dot(V[0], V[1], 4)); };

/* kesir resimleri */
const pasta1 = (n, d, o) => { o = o || {}; let g = ''; for (let i = 0; i < d; i++) g += `<path d="${sector(50, 50, 44, 90 - (i + 1) * 360 / d, 90 - i * 360 / d)}" class="kp ${i < n ? 'sc' : ''}"/>`; return svg(100, 100, g, 'mini ' + (o.cls || '')); };
const cubuk1 = (n, d) => { let g = ''; const w = 132 / d; for (let i = 0; i < d; i++) g += `<rect x="${f1(4 + i * w)}" y="16" width="${f1(w)}" height="34" class="kp ${i < n ? 'sc' : ''}"/>`; return svg(140, 66, g, 'mini'); };

/* tren */
const tren = L => `<div class="oyTren"><span class="lk" aria-hidden="true">🚂</span>${L.map(x => `<span class="vg ${x === '?' ? 'bo' : ''}"><b>${x}</b></span>`).join('')}</div>`;

/* akış şeması. ad: [{o:'×',v:3}] ; kr:{c:'>',v:20,e:{o,v},h:{o,v}} ; tek:{n,o,v} tekrar */
const OPAD = (o, v) => ({ '×': `${v} ile çarp`, '+': `${v} ekle`, '−': `${v} çıkar`, '÷': `${v}${U.ek(v, 'e')} böl` }[o]);
const isle = (x, z) => z.o === '×' ? x * z.v : z.o === '+' ? x + z.v : z.o === '−' ? x - z.v : x / z.v;
const akis = (gir, ad, cik, kr) => `<div class="oyFlow${kr ? ' kr' : ''}"><div class="fb ov" data-s="0">Sayıyı al: <b>${gir}</b></div>${ad.map((z, i) => `<div class="fb" data-s="${i + 1}">${z.tek ? `<em>${z.tek} kez tekrarla:</em> ` : ''}${OPAD(z.o, z.v)}</div>`).join('')}${kr ? `<div class="fb kr2" data-s="${ad.length + 1}">Sayı ${num(kr.v)}${U.ek(kr.v, 'den')} ${kr.c === '>' ? 'büyük' : 'küçük'} mü?</div><div class="fbR"><div><small>Evet</small><div class="fb" data-s="e">${OPAD(kr.e.o, kr.e.v)}</div></div><div><small>Hayır</small><div class="fb" data-s="h">${OPAD(kr.h.o, kr.h.v)}</div></div></div>` : ''}<div class="fb ov" data-s="son">Sonuç: <b>${cik}</b></div></div>`;
const kosu = (x, ad, kr) => { const iz = [x]; ad.forEach(z => { for (let i = 0; i < (z.tek || 1); i++) x = isle(x, z); iz.push(x); }); if (kr) { const e = kr.c === '>' ? x > kr.v : x < kr.v; iz.kol = e ? 'e' : 'h'; x = isle(x, e ? kr.e : kr.h); iz.push(x); } iz.son = x; return iz; };
/* cevap verilince robot adımları sırayla yürür */
const yuru = (A, iz, n) => { const F = A.S.querySelector('.oyFlow'); if (!F) return; const st = range(0, n).map(i => [String(i), iz[i]]); if (iz.kol) st.push([String(n + 1), iz[n]], [iz.kol, iz.son]); st.push(['son', iz.son]); st.forEach(([k, v], i) => A.later(() => { const b = F.querySelector(`[data-s="${k}"]`); if (!b) return; b.classList.add('ak'); let t = b.querySelector('.iz'); if (!t) { t = H.el('span', 'iz'); b.appendChild(t); } t.textContent = num(v); }, 90 + i * 210)); };

/* ---------- eş küplü yapı ---------- */
/* h[r][c]: r 0 arkada, c 0 solda. Hangi yüzler görünüyor: üçgen kafeste ressam sırası */
const gorunur = h => { const M = {}, R = h.length, C = h[0].length, koy = (s, m, id) => { M[s + ',' + m] = id; }; const S = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) S.push([r, c]); S.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1])); const ust = (r, c, z, id) => { koy(c - r - 1, c + r + 1 - 2 * z, id); koy(c - r, c + r + 1 - 2 * z, id); }; S.forEach(([r, c]) => ust(r, c, 0, 'z' + r + c)); S.forEach(([r, c]) => { for (let k = 0; k < h[r][c]; k++) { koy(c - r - 1, c + r + 1 - 2 * k, 'x'); koy(c - r - 1, c + r - 2 * k, 'x'); koy(c - r, c + r + 1 - 2 * k, 'x'); koy(c - r, c + r - 2 * k, 'x'); ust(r, c, k + 1, 'u' + r + c + (k + 1)); } }); const V = new Set(Object.values(M)); return S.every(([r, c]) => V.has(h[r][c] ? 'u' + r + c + h[r][c] : 'z' + r + c)); };
const kupler = (h, o) => { o = o || {}; const R = h.length, C = h[0].length, mx = Math.max(...h.flat()), k = Math.min(300 / ((R + C) * 0.866), 176 / ((R + C) * 0.5 + mx), 40), W = 360, Hh = 224, cx = W / 2 - (C - R) * 0.433 * k, top = (Hh - 14 - ((R + C) * 0.5 + mx) * k) / 2 + mx * k; const I = (c, r, z) => [cx + (c - r) * 0.866 * k, top + (c + r) * 0.5 * k - z * k], F = (P, q0) => poly2(P.map(p => I(...p)), q0); let g = F([[0, 0, 0], [C, 0, 0], [C, R, 0], [0, R, 0]], 'kz'); for (let i = 1; i < C; i++) { const a = I(i, 0, 0), b = I(i, R, 0); g += line(a[0], a[1], b[0], b[1], 'kzl'); } for (let i = 1; i < R; i++) { const a = I(0, i, 0), b = I(C, i, 0); g += line(a[0], a[1], b[0], b[1], 'kzl'); } const S = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) S.push([r, c]); S.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1])); S.forEach(([r, c]) => { for (let z = 0; z < h[r][c]; z++) g += F([[c, r + 1, z], [c + 1, r + 1, z], [c + 1, r + 1, z + 1], [c, r + 1, z + 1]], 'yz2') + F([[c + 1, r, z], [c + 1, r + 1, z], [c + 1, r + 1, z + 1], [c + 1, r, z + 1]], 'yz3') + F([[c, r, z + 1], [c + 1, r, z + 1], [c + 1, r + 1, z + 1], [c, r + 1, z + 1]], 'yz1'); }); if (o.yon !== false) { const a = I(C / 2, R, 0), b = I(C, R / 2, 0); g += `<g class="yn2">${txt(a[0] - 34, a[1] + 21, 'ÖN ↗', 'tx b')}${txt(b[0] + 38, b[1] + 21, '↖ SAĞ', 'tx b')}</g>`; } return svg(W, Hh, g); };
const gorunum = { ust: h => h.map(r => r.map(x => x > 0)), on: h => { const C = h[0].length, m = range(0, C - 1).map(c => Math.max(...h.map(r => r[c]))), z = Math.max(...m); return range(0, z - 1).map(i => m.map(x => x > z - 1 - i)); }, sag: h => { const m = h.map(r => Math.max(...r)).reverse(), z = Math.max(...m); return range(0, z - 1).map(i => m.map(x => x > z - 1 - i)); } };
const izgara = M => { const R = M.length, C = M[0].length, u = 22, n = Math.max(R, C, 3), W = n * u + 8, ox = 4 + (n - C) * u / 2, oy = 4 + (n - R) * u / 2; let g = ''; M.forEach((r, i) => r.forEach((x, j) => { if (x) g += `<rect x="${ox + j * u}" y="${oy + i * u}" width="${u}" height="${u}" class="gk"/>`; })); return svg(W, W, g, 'mini'); };

/* olası durumlar */
const ZAR = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const durum = t => `<div class="oyDur ${t === 'ay' || t === 'harf' ? 'kucuk' : ''}">${t === 'zar' ? ZAR.map(z => `<span class="zar">${z}</span>`).join('') : ({ kart: range(1, 10), gun: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'], para: ['Yazı', 'Tura'], ay: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'], harf: [...'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'] }[t]).map(z => `<span>${z}</span>`).join('')}</div>`;
Object.assign(H, { durum, sigdir, ucAci, ucKen, yon, icAci, kenEt, merkez, ucgenA, ucgenK, kollar, pasta1, cubuk1, tren, akis, isle, kosu, yuru, OPAD, gorunur, kupler, gorunum, izgara });
})();
