/* KRC Oyunlarım — oyun motorları (3): bilimsel gösterim, rampa (eğim), üçgeni kapat; geometrik cisim ve açınım çizimleri */
(function () {
'use strict';
const O = window.KRCOyun, E = O.E, U = O.U, H = O.H, { el } = H;
const { Q, q, num, fr, qh, svg, P2, f1, sector, arc, txt, line, poly2, dot, range, ek } = U, onluk = H.onluk;

/* ---------- bilimsel gösterim: virgülü kaydır, üs ona göre değişsin ---------- */
/* sayı = m·10^ee (m'nin sonunda 0 yok). t: {m, ee, bir, gizli} — gizli: üssü öğrenci ayarlar */
E.bilim = (t, A) => {
  const hk = t.ee + String(t.m).length - 1, bx = el('div', 'oyBil'); let k = 0, u = 0; A.S.classList.add('dik'); A.S.appendChild(bx); const kat = () => onluk(t.m, t.ee - k), yon = z => `${Math.abs(z)} basamak ${z > 0 ? 'sola' : 'sağa'}`;
  const draw = () => { bx.innerHTML = `<p class="us0">${onluk(t.m, t.ee)}${t.bir ? ' ' + t.bir : ''}</p><p class="bl"><i>=</i> <b class="${k === hk ? 'iy' : ''}">${kat()}</b> · 10<sup>${num(t.gizli ? u : k)}</sup></p><p class="oyMini">${k ? `Virgül ${yon(k)} kaydı` : 'Virgülü henüz kaydırmadın'}</p>`; };
  const sh = d => { if (Math.abs(k + d) > 13) return; k += d; A.snd.tap(); draw(); }, a = A.btn('◀ Virgül sola', () => sh(1), 'sec'), b = A.btn('Virgül sağa ▶', () => sh(-1), 'sec'), r1 = el('div', 'oyRow'); r1.append(a, b);
  const st = t.gizli ? A.step({ label: '10\'un üssü', min: -12, max: 12, v: 0, on: v => { u = v; draw(); } }) : null;
  const go = A.btn('Tamam', () => { if (k !== hk) { A.miss(`Katsayı <b>${kat()}</b> oldu. Bilimsel gösterimde katsayı 1'e eşit ya da 1'den büyük, <b>10'dan küçük</b> olmalı.`); return; } if (t.gizli && u !== hk) { A.miss(`Virgül ${yon(k)} kaydı. ${k > 0 ? 'Katsayı küçüldü, eşitlik bozulmasın diye üs <b>pozitif</b> olur' : 'Katsayı büyüdü, eşitlik bozulmasın diye üs <b>negatif</b> olur'}: 10<sup>${num(hk)}</sup>.`); return; } A.ok(`${onluk(t.m, t.ee)}${t.bir ? ' ' + t.bir : ''} = <b>${kat()} · 10<sup>${num(hk)}</sup></b>${t.bir ? ' ' + t.bir : ''}`, 2300); });
  A.C.append(r1); if (st) A.C.append(st); A.C.append(go); draw(); A.key(e => { if (e.key === 'ArrowLeft') sh(1); if (e.key === 'ArrowRight') sh(-1); });
  return { auto: ok => { const w = ok ? hk : hk + (hk > 0 ? -1 : 1); let g = 0; while (k !== w && g++ < 30) (k < w ? a : b).click(); if (st) while (u !== w && g++ < 60) (u < w ? st.up : st.down).click(); go.click(); } };
};

/* ---------- rampa: eğim = dikey ÷ yatay ---------- */
/* t: {hedef:Q, dik|yat: sabit uzunluk, ip} */
E.rampa = (t, A) => {
  const C = 12, R = 6, u = 27, ox = 24, gy = 186, X = x => ox + x * u, Yy = y => gy - y * u; let d = t.dik || 1, y = t.yat || (t.hedef.eq(q(1, 2)) ? 3 : 2);
  let bg = ''; for (let i = 0; i <= C; i++) bg += line(X(i), Yy(0), X(i), Yy(R), 'gd'); for (let j = 0; j <= R; j++) bg += line(X(0), Yy(j), X(C), Yy(j), 'gd'); A.S.innerHTML = svg(372, 214, bg + '<g class="ob"></g>'); const s = A.S.firstElementChild, ob = s.querySelector('.ob');
  const draw = () => { const a = [X(0), Yy(0)], b = [X(y), Yy(0)], c = [X(y), Yy(d)]; ob.innerHTML = poly2([a, b, c], 'rmp') + line(X(0) - 14, Yy(0), X(C) + 6, Yy(0), 'zmn') + `<path d="M${b[0] - 10} ${b[1]}v-10h10" class="ar"/>` + txt((a[0] + b[0]) / 2, gy + 16, y, 'tx b') + txt(b[0] + 14, (b[1] + c[1]) / 2, d, 'tx b') + `<g class="tpu"><text x="${X(0) - 4}" y="${Yy(0) - 12}" class="tpm" text-anchor="middle" dominant-baseline="central">⚽</text></g>`; }; draw();
  const row = el('div', 'oySts'), S = []; if (!t.dik) S.push(A.step({ label: 'Dikey', min: 1, max: R, v: d, cls: 'mini', on: v => { d = v; draw(); } })); if (!t.yat) S.push(A.step({ label: 'Yatay', min: 1, max: C, v: y, cls: 'mini', on: v => { y = v; draw(); } })); row.append(...S);
  const egm = () => { const z = q(d, y); return `${fr(d, y)}${z.d !== y ? ` = ${qh(z)}` : ''}`; };
  const go = A.btn('Topu yuvarla', () => { if (q(d, y).eq(t.hedef)) { A.lock(); const g = s.querySelector('.tpu'); g.style.transition = 'transform .8s cubic-bezier(.3,.1,.4,1)'; g.style.transform = `translate(${y * u}px,${-d * u}px)`; A.snd.hop(); A.later(() => A.ok(`Eğim = dikey ÷ yatay = <b>${egm()}</b>${t.son ? ' = ' + t.son : ''}`, 2300), 820); } else A.miss(`Senin rampanın eğimi ${egm()}. ${t.ip}`); }); A.C.append(row, go);
  return { auto: ok => { let w = null; for (let i = 1; i <= R && !w; i++) for (let j = 1; j <= C && !w; j++) if ((!t.dik || i === t.dik) && (!t.yat || j === t.yat) && q(i, j).eq(t.hedef) === ok) w = [i, j]; let g = 0; const set = (z, v) => { while (z.val() !== v && g++ < 60) (z.val() < v ? z.up : z.down).click(); }; let n = 0; if (!t.dik) set(S[n++], w[0]); if (!t.yat) set(S[n], w[1]); go.click(); } };
};

/* ---------- üçgeni kapat: iki kenar belli, üçüncü çubuğu seç ---------- */
/* t: {p: taban, s: sol çubuk (s ≤ p), hedef:'enb'|'enk', canli} */
E.kapat = (t, A) => {
  const { p, s } = t, enb = t.hedef === 'enb', mak = enb ? p + s + 1 : p + 1, sol = enb ? s + 1 : 1, W = 372, Hh = 208, by = 172, k = Math.min(344 / (p + sol), 132 / s), x0 = (W - (p + sol) * k) / 2 + sol * k, B = [x0, by], C = [x0 + p * k, by], ans = t.hedef === 'enb' ? p + s - 1 : p - s + 1, kapali = x => x < p + s && x > p - s; let x = t.canli ? p : 1; if (x === ans) x = Math.max(1, x - 1);
  const kol = (a, b, c) => line(a[0], a[1], b[0], b[1], 'kol ' + c), lab = (a, b, v, dy) => txt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + dy, v, 'tx b hal');
  const draw = gor => {
    let g = '', T, D; if (!gor) { T = P2(B[0], B[1], s * k, 62); D = P2(C[0], C[1], Math.min(66, p * k * 0.6), 128); g = kol(B, T, 'k1') + kol(C, D, 'k2 bel') + txt((B[0] + T[0]) / 2 - 15, (B[1] + T[1]) / 2 - 4, s, 'tx b') + txt(D[0] + 14, D[1] - 2, '?', 'tx b cy2'); }
    else if (kapali(x)) { const ax = (p * p + s * s - x * x) / (2 * p); T = [x0 + ax * k, by - Math.sqrt(Math.max(0, s * s - ax * ax)) * k]; g = poly2([T, B, C], 'sh') + kol(B, T, 'k1') + kol(C, T, 'k2') + lab(B, T, s, -14) + lab(C, T, x, -14); }
    else { const uz = x >= p + s; T = [x0 + (uz ? -s : s) * k, by - (uz ? 0 : 11)]; D = [C[0] - x * k, by - 11]; const L = uz ? T : [B[0], by - 11]; g = kol(uz ? B : L, T, 'k1') + kol([C[0], by - 11], D, 'k2') + txt((B[0] + T[0]) / 2, uz ? by + 18 : by - 30, s, 'tx b') + txt((C[0] + D[0]) / 2, by - (uz ? 28 : 30), x, 'tx b') + txt(W / 2, 34, x === p + s || x === p - s ? 'Çubuklar düz çizgide kaldı' : 'Uçlar birleşmiyor', 'tx b cy2'); }
    A.S.innerHTML = svg(W, Hh, kol(B, C, 'k0') + txt((B[0] + C[0]) / 2, by + 18, p, 'tx b') + g);
  };
  const st = A.step({ label: 'Üçüncü çubuk (cm)', min: 1, max: mak, v: x, on: v => { x = v; draw(!!t.canli); } }), go = A.btn('Üçgeni kur', () => { draw(true); const kr = `${p} − ${s} &lt; ? &lt; ${p} + ${s}, yani <b>${p - s} &lt; ? &lt; ${p + s}</b>`; if (x === ans) A.ok(`${kr}. ${t.hedef === 'enb' ? 'En büyük' : 'En küçük'} tam sayı <b>${ans}</b>.`, 2600); else A.miss(kapali(x) ? `${x} cm ile üçgen kapanır ama daha ${t.hedef === 'enb' ? 'uzun' : 'kısa'} bir çubuk da olur.` : x >= p + s ? `${x} cm çok uzun: ${s} + ${p} = ${p + s}. Üçüncü kenar öteki ikisinin <b>toplamından küçük</b> olmalı.` : `${x} cm çok kısa: ${p} − ${s} = ${p - s}. Üçüncü kenar öteki ikisinin <b>farkından büyük</b> olmalı.`, () => draw(!!t.canli)); });
  A.C.append(st, go); draw(!!t.canli); return { auto: ok => { const w = ok ? ans : t.hedef === 'enb' ? ans + 1 : ans > 1 ? ans - 1 : ans + 1; let g = 0; while (st.val() !== w && g++ < 60) (st.val() < w ? st.up : st.down).click(); go.click(); } };
};

/* ---------- geometrik cisimler ---------- */
const yol = (P, c) => `<path d="M${P.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" class="${c}"/>`, elips = (cx, cy, rx, ry, a) => `<path d="M${cx - rx} ${cy}A${rx} ${ry} 0 0 ${a ? 1 : 0} ${cx + rx} ${cy}"`;
const CIS = { silindir: 'Silindir', koni: 'Koni', kpir: 'Kare piramit', upir: 'Üçgen piramit', dpri: 'Dikdörtgenler prizması', kup: 'Küp', upri: 'Üçgen prizma', apri: 'Altıgen prizma', bpri: 'Beşgen prizma' };
const prizmaN = (n, rot) => { const T = range(0, n - 1).map(i => { const a = (rot + i * 360 / n) * Math.PI / 180; return [100 + 58 * Math.cos(a), 42 + 21 * Math.sin(a)]; }), D = T.map(p => [p[0], p[1] + 88]); /* çokgenin izdüşüm dış hattı: en sol ve en sağ köşe arasında ön taraf görünür */
  let g = ''; const cr = i => { const a = T[i], b = T[(i + 1) % n]; return (b[0] - a[0]); }; const on = range(0, n - 1).filter(i => cr(i) < 0); on.forEach(i => { const j = (i + 1) % n; g += poly2([T[i], T[j], D[j], D[i]], 'cs2'); }); range(0, n - 1).forEach(i => { const j = (i + 1) % n; if (!on.includes(i)) g += line(D[i][0], D[i][1], D[j][0], D[j][1], 'csg'); if (!on.includes(i) && !on.includes((i + n - 1) % n)) g += line(T[i][0], T[i][1], D[i][0], D[i][1], 'csg'); }); return g + poly2(T, 'cs1'); };
const cisim = (k, o) => { let g = ''; o = o || {};
  if (k === 'silindir') g = `<path d="M46 40V136A54 16 0 0 0 154 136V40A54 16 0 0 1 46 40Z" class="cs2"/><ellipse cx="100" cy="40" rx="54" ry="16" class="cs1"/>${elips(100, 136, 54, 16, 1)} class="csg"/>` + (o.r ? line(100, 40, 154, 40, 'cso') + dot(100, 40, 2.6) + txt(127, 32, o.r, 'tx s b hal') : '') + (o.h ? txt(170, 90, o.h, 'tx s b') : '');
  else if (k === 'koni') g = `<path d="M100 16L44 134A56 17 0 0 0 156 134Z" class="cs2"/>${elips(100, 134, 56, 17, 1)} class="csg"/>` + line(100, 16, 100, 134, 'csg') + dot(100, 134, 2.4);
  else if (k === 'kpir') { const A = [34, 132], B = [116, 150], C = [168, 116], D = [86, 100], T = [101, 16]; g = poly2([T, A, B], 'cs1') + poly2([T, B, C], 'cs2') + yol([A, D, C], 'csg') + yol([T, D], 'csg'); }
  else if (k === 'upir') { const A = [34, 126], B = [112, 150], C = [168, 112], T = [104, 16]; g = poly2([T, A, B], 'cs1') + poly2([T, B, C], 'cs2') + yol([A, C], 'csg'); }
  else if (k === 'dpri' || k === 'kup') { const [x, y, w, h, dx, dy] = k === 'kup' ? [42, 56, 84, 84, 34, -30] : [22, 62, 118, 72, 40, -32]; g = poly2([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 'cs2') + poly2([[x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w, y]], 'cs1') + poly2([[x + w, y], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + w, y + h]], 'cs3') + yol([[x, y + h], [x + dx, y + h + dy], [x + w + dx, y + h + dy]], 'csg') + yol([[x + dx, y + dy], [x + dx, y + h + dy]], 'csg'); }
  else g = k === 'upri' ? prizmaN(3, 70) : k === 'bpri' ? prizmaN(5, 72) : prizmaN(6, 20);
  return svg(200, 164, g, o.cls === undefined ? 'mini' : o.cls); };
/* açınımlar: ölçüleri gerçekten uyuşur (silindirde dikdörtgenin boyu = çevre, konide yay = taban çevresi) */
const acik = (k, o) => { let g = ''; o = o || {}; const R = (x, y, w, h) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" class="ac"/>`, D = (x, y, r) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" class="ac"/>`, T = P => poly2(P, 'ac');
  if (k === 'silindir') { const r = 20, w = 2 * Math.PI * r, h = 56, x = (200 - w) / 2; g = R(x, 54, w, h) + D(x + w * 0.34, 54 - r, r) + D(x + w * 0.62, 54 + h + r, r); }
  else if (k === 'koni') { const L = 78, r = 26; g = `<path d="${sector(100, 20, L, 210, 330)}" class="ac"/>` + D(100, 20 + L + r, r); }
  else if (k === 'kpir') { const a = 50, h = 48, x = 75, y = 57; g = R(x, y, a, a) + T([[x, y], [x + a, y], [x + a / 2, y - h]]) + T([[x, y + a], [x + a, y + a], [x + a / 2, y + a + h]]) + T([[x, y], [x, y + a], [x - h, y + a / 2]]) + T([[x + a, y], [x + a, y + a], [x + a + h, y + a / 2]]); }
  else if (k === 'upir') { const a = 150, h = a * Math.sqrt(3) / 2, x = 25, y = 148, A = [x, y], B = [x + a, y], C = [x + a / 2, y - h], m = (p, z) => [(p[0] + z[0]) / 2, (p[1] + z[1]) / 2]; const ab = m(A, B), bc = m(B, C), ac = m(A, C); g = T([A, ab, ac]) + T([ab, B, bc]) + T([ac, bc, C]) + T([ab, bc, ac]); }
  else if (k === 'upri') { const a = 42, h = 62, x = 37, y = 52, th = a * Math.sqrt(3) / 2; g = R(x, y, a, h) + R(x + a, y, a, h) + R(x + 2 * a, y, a, h) + T([[x + a, y], [x + 2 * a, y], [x + 1.5 * a, y - th]]) + T([[x + a, y + h], [x + 2 * a, y + h], [x + 1.5 * a, y + h + th]]); }
  else if (k === 'kup') { const a = 38, x = 24, y = 63; g = range(0, 3).map(i => R(x + i * a, y, a, a)).join('') + R(x + a, y - a, a, a) + R(x + a, y + a, a, a); }
  else if (k === 'dpri') { const a = 56, b = 26, h = 44, x = 18, y = 60; g = R(x, y, a, h) + R(x + a, y, b, h) + R(x + a + b, y, a, h) + R(x + 2 * a + b, y, b, h) + R(x, y - b, a, b) + R(x, y + h, a, b); }
  else { const n = 6, a = 27, h = 46, x = 19, y = 59, th = a * Math.sqrt(3) / 2; g = range(0, n - 1).map(i => R(x + i * a, y, a, h)).join(''); const hk = (cx, cy) => T(range(0, 5).map(i => P2(cx, cy, a, i * 60))); g += hk(x + 2.5 * a, y - th) + hk(x + 2.5 * a, y + h + th); }
  return svg(200, 164, g, o.cls === undefined ? 'mini' : o.cls); };
Object.assign(H, { cisim, acik, CIS });
})();
