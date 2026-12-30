/* KRC Oyunlarım — Macera Haritası (Tek Kişilik sayfası) ve Günün 5 Sorusu */
(function () {
'use strict';
const O = window.KRCOyun, U = O.U, { int, pick, shuf, sum, range, esc } = U, snd = O.snd, S = O.krs, K = O.krk;

/* ================= Günün 5 Sorusu ================= */
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], HF = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'], ADET = 5;
const iki = n => String(n).padStart(2, '0'), trh = d => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`, gunN = t => { const [y, a, g] = t.split('-').map(Number); return new Date(y, a - 1, g, 12); }, kaydir = (t, n) => { const d = gunN(t); d.setDate(d.getDate() + n); return trh(d); }, bugun = () => trh(new Date()), hafta = t => (gunN(t).getDay() + 6) % 7;
const oz = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };
/* o günün soruları: tarih ve sınıftan üretilir, aynı sınıftaki herkese aynı 5 soru gelir. Beş ayrı ünite; 2 kolay, 2 orta, 1 zor */
function gunSor(g, t) {
  U.seed(oz(`${t}/${g}/krc`)); for (let i = 0; i < 6; i++) U.rnd();
  try {
    const L = [];
    const T = shuf(O.UN(g).map(x => x.k)), B = T.slice(); while (B.length < ADET * 3) B.push(...T); /* lisede ünite beşten azsa sıra başa döner */
    for (const k of T.length < ADET ? B : T) if (L.length < ADET) for (let c = 0; c < 80 && L.length < ADET; c++) { const s = birSoru(g, k, [0, 0, 1, 1, 2][L.length]); if (s) { L.push(s); break; } }
    return L;
  } finally { U.seed(null); }
}
/* günün sorusu her ekrana sığmalı */
const sigar = s => S.duz(s.q).length + S.duz(String(s.fig || '').replace(/<svg[\s\S]*?<\/svg>/g, '')).length <= 190;
function birSoru(g, k, z) {
  const G = pick(O.games.filter(x => x.g === g && x.t === k && !x.lgs && x.gen)), n = typeof G.n === 'function' ? G.n(z) : Array.isArray(G.n) ? G.n[z] : G.n || 8, D = {}; let t; for (let i = 0, r = int(0, n - 1); i <= r; i++) t = G.gen(z, i, D);
  const s = S.cevir(t, t.e || G.e, G.id); if (!s || !sigar(s)) return null; s.G = G; return s;
}
const gun = () => { const k = O.kayit(); if (!k.gun || typeof k.gun !== 'object') k.gun = {}; if (!k.gun.s || typeof k.gun.s !== 'object') k.gun.s = {}; return k.gun; };
const bugunku = g => { const r = gun().s[g]; return r && r.t === bugun() && Array.isArray(r.c) ? r : null; };
const seri = () => { const d = gun(), b = bugun(); return d.son === b || d.son === kaydir(b, -1) ? +d.seri || 0 : 0; };
let Q = null;
function gunAc(g) {
  const t = bugun(), R = O.ekran('Günün 5 Sorusu', '#D9644A', { geri: () => false, tus, tik, kapat() { Q = null; } }); R.classList.add('ptn', 'gnn');
  const L = gunSor(g, t), k = oz(L.map(s => s.k).join('|')); let r = bugunku(g); if (!r || (r.c.length < ADET && r.k !== k)) r = { t, k, c: [], d: 0 };
  Q = { g, t, L, r, ayni: r.k === k, kilit: false }; if (r.c.length >= ADET) gunSon(null); else { if (!r.c.length) O.sayac('gun'); gunSoru(); }
}
const noktalar = b => `<div class="gnD${b ? ' b' : ''}" role="img" aria-label="${Q.r.c.length} soru çözüldü, ${Q.r.d} doğru">${range(0, ADET - 1).map(i => { const c = Q.r.y && Q.r.y[i]; return `<i class="${c === 1 ? 'd' : c === 0 ? 'y' : i === Q.r.c.length && !Q.kilit ? 's' : ''}">${c === 1 ? '✓' : c === 0 ? '✕' : i + 1}</i>`; }).join('')}</div>`;
const gunAd = t => `${+t.slice(8)} ${AY[+t.slice(5, 7) - 1]}`;
function gunSoru() {
  const R = O.kok(), i = Q.r.c.length, s = Q.L[i], T = O.T[Q.g].find(t => t.k === s.G.t); Q.kilit = false; R.classList.remove('ak'); R.style.setProperty('--c', T.c);
  R.innerHTML = `${S.ust('Günün 5 Sorusu', `${gunAd(Q.t)} · ${Q.g}. Sınıf`)}${noktalar()}<div class="gnO"><div class="ptQ"><p class="gnK">${T.ad}</p><div class="ptX">${S.soruH(s)}</div></div></div><div class="oyFb" role="status" aria-live="polite"></div>`;
  const E = R.querySelector('.gnO'), q = R.querySelector('.ptQ'), sg = () => R.scrollHeight <= R.clientHeight + 1 && q.offsetHeight <= E.clientHeight + 1; let t = false;
  /* yatay telefonda şekil solda, şıklar sağda da denenir (1); uzun soruda yazı da sağa geçer (2); şekilsiz uzun soruda yazı solda, şıklar sağda (3) */
  const M = innerWidth > innerHeight && innerHeight <= 540 && !q.querySelector('.cetvel') ? (q.querySelector('.krF') ? [[0, 0], [0, 1], [1, 0], [1, 1], [0, 2], [1, 2]] : [[0, 0], [1, 0], [0, 3], [1, 3]]) : [[0, 0], [1, 0]];
  for (const e of [0.8, 0.62, 0.3]) { for (const [c, y] of M) { R.classList.toggle('sik', !!c); q.classList.toggle('yan', !!y); q.classList.toggle('tam', y === 2); q.classList.toggle('yaz', y === 3); if ((t = S.sekil(q, e, sg, y && y < 3 && e > 0.5))) break; } if (t) break; }
  q.querySelectorAll('.oyOp').forEach((b, n) => { b.onclick = () => gunCevap(n); }); R.scrollTop = 0;
}
function gunCevap(n) {
  if (!Q || Q.kilit) return; Q.kilit = true; const R = O.kok(), i = Q.r.c.length, s = Q.L[i], ok = n === s.a, son = i === ADET - 1, r = Q.r, d = gun(), once = K.topla();
  r.c.push(n); (r.y = r.y || []).push(ok ? 1 : 0); if (ok) r.d++; d.s[Q.g] = r;
  if (son) { d.y = Math.max(0, Math.floor(+d.y) || 0) + r.d; if (d.son !== Q.t) { d.seri = d.son === kaydir(Q.t, -1) ? (+d.seri || 0) + 1 : 1; d.son = Q.t; d.g = (Array.isArray(d.g) ? d.g : []).concat(Q.t).slice(-40); } }
  O.kaydet(); if (ok) snd.ok(); else snd.no();
  R.querySelectorAll('.ptQ .oyOp').forEach((b, k) => { b.disabled = true; b.classList.add(k === s.a ? 'dogru' : k === n ? 'yanlis' : 'sonuk'); }); R.querySelector('.gnD').outerHTML = noktalar();
  const git = () => { if (!Q || Q.r !== r || git.b) return; git.b = 1; if (son) gunSon(once); else gunSoru(); }, w = (s.neden && s.neden[n]) || s.why || '';
  const ac = () => { const f = R.querySelector('.oyFb'); if (!Q || Q.r !== r || !f) return; f.innerHTML = `<div class="oyFbI"><div class="oyFbT"><b>${ok ? '✓ Doğru!' : `Doğru Cevap: ${/<svg/.test(s.opts[s.a]) ? 'yeşil çerçeveli' : s.opts[s.a]}`}</b>${w ? `<div>${O.bag(w, 26)}</div>` : ''}</div><button type="button" class="btn">${son ? 'Sonucu Gör' : ok ? 'Sıradaki Soru' : 'Anladım, Devam'}</button></div>`; f.className = 'oyFb sc ' + (ok ? 'good' : 'bad');
  if (innerHeight > innerWidth) { R.classList.add('ak'); if (R.scrollHeight > R.clientHeight + 1 || R.querySelector('.ptQ').offsetHeight > R.querySelector('.gnO').clientHeight + 1) R.classList.remove('ak'); }   /* dikey ekranda yer varsa çözüm kartın altında durur */
  const b = f.querySelector('.btn'); b.onclick = git; try { b.focus({ preventScroll: true }); } catch (e) {} };
  if (!ok && O.sunger) O.sunger(R.querySelector('.ptQ .oyOp.yanlis'), R.querySelector('.ptQ .oyOp.dogru'), ac); else ac();
}
const SOZ = [['Olur böyle günler. Çözümlere bak, yarın gel!', 0], ['Fena değil! Çözümlere bir göz at.', 2], ['Güzel! Yarın beşte beş bekliyorum.', 3], ['Az kalsın hepsi! Yarın tamamlarız.', 4], ['Beşte beş! Tam öğrencim!', 5]];
/* once: bitirmeden önceki yıldız toplamı; null ise daha önce bitirilmiş günün özeti */
function gunSon(once) {
  const R = O.kok(), r = Q.r, n = seri(), h = hafta(Q.t), G = gun().g || [], yeni = once !== null; R.classList.remove('sik', 'ak'); R.style.setProperty('--c', '#D9644A'); if (yeni) { if (r.d >= 3) snd.win(); else snd.end(); }
  R.innerHTML = `<div class="ptI" aria-hidden="true"></div>${S.ust('Günün 5 Sorusu', `${gunAd(Q.t)} · ${Q.g}. Sınıf`)}<div class="ptG son gnR"><div class="ptBal">${SOZ.filter(x => r.d >= x[1]).pop()[0]}</div>${S.ali('ptA')}
    <div class="ptK">${noktalar(true)}<h2>5 Soruda ${r.d} Doğru</h2><p>${yeni && r.d ? `<b>+${r.d} ★</b> kazandın. ` : ''}Yarın 5 yeni soru var.</p>
      <div class="gnH"><span><b>🔥 ${n} Gün</b><small>${n > 1 ? 'üst üste' : 'seri başladı'}</small></span><ol>${range(0, 6).map(i => { const t = kaydir(Q.t, i - h), v = G.includes(t); return `<li class="${v ? 'v' : ''}${i === h ? ' b' : ''}"><i aria-hidden="true">${v ? '✓' : ''}</i><abbr title="${HF[i]}${v ? ', çözüldü' : ''}">${HF[i].slice(0, i === 5 ? 3 : 1).replace('Cum', 'Ct')}</abbr></li>`; }).join('')}</ol></div>
      ${yeni ? K.susK(once) : ''}<div class="ptK2">${Q.ayni ? '<button type="button" class="btn sec oyGo" data-gn="coz">Çözümler</button>' : ''}<button type="button" class="btn oyGo" data-gn="don">Oyunlara Dön</button></div></div></div>${yeni && r.d === ADET ? S.konfeti(34) : ''}`; R.scrollTop = 0;
}
function cozumler() {
  const d = document.createElement('div'); d.className = 'gnC'; d.innerHTML = Q.L.map((s, i) => { const v = Q.r.c[i], ok = v === s.a; return `<section class="${ok ? 'd' : 'y'}"><h3><i>${ok ? '✓' : '✕'}</i>${i + 1}. Soru</h3><div class="oyQ">${O.bag(s.q)}</div>${S.figur(s.fig)}<p class="cv">Cevap: ${s.opts[s.a]}</p>${ok ? '' : `<p>Senin cevabın: ${s.opts[v]}</p>`}${s.why ? `<div class="nd">${O.bag(s.why)}</div>` : ''}</section>`; }).join('');
  O.pencere('Çözümler', d); S.sekil(d, 0.3, () => true); d.querySelectorAll('.krF svg').forEach(e => { const v = e.viewBox.baseVal, k = Math.min(0.85, (e.closest('.krF').clientWidth - 4) / v.width, 190 / v.height); e.style.width = v.width * k + 'px'; e.style.height = v.height * k + 'px'; });
}
function tik(e) { const b = e.target.closest('[data-gn]'); if (!b || !Q) return; if (b.dataset.gn === 'coz') cozumler(); else O.cik(); }
function tus(e) { if (!Q) return; const i = +e.key - 1; if (!Q.kilit && Q.r.c.length < ADET && i >= 0 && i < Q.L[Q.r.c.length].opts.length) gunCevap(i); }
/* Oyunlarım sayfasındaki kutu */
const gunK = g => { const r = bugunku(g), n = seri(), t = bugun(), b = r && r.c.length >= ADET; return `<button type="button" class="mcG${b ? ' bt' : ''}" data-oygun><span class="mcT" aria-hidden="true"><i>${AY[+t.slice(5, 7) - 1].slice(0, 3)}</i><b>${+t.slice(8)}</b></span><span><b>Günün 5 Sorusu</b><small><i>${b ? `Bugün ${r.d} doğru` : r && r.c.length ? `${r.c.length} / 5 çözüldü` : 'Sorular hazır'}</i>${n ? ` <i>🔥 ${n} gün</i>` : ''}</small></span></button>`; };

/* ================= Macera Haritası ================= */
/* Her ünite bir ada. Adalar iki sütunda kıvrılarak iner: 1 solda, 2 sağda, 3 onun altında, 4 solda… Her adanın kendi toprak yolu vardır: başlıktan başlar, oyunlardan geçer, Ali Hoca'da biter. Adaların arasında yol yoktur.
   Önce yol kurulur, duraklar yolun iki yanına, adlar yolun boş kalan yanına konur. */
const SUSU = ['🌴', '🌳', '⛺', '🌻', '🍄', '🌵', '🏔️', '🌲', '🗿', '🎡', '🏰', '🌾', '🎪'], DNZ = ['⛵', '🐬', '🐢', '🐳', '🦀', '🚤', '🐙'];
let eski = null;
function haritaK(g) {
  const z = O.ozet().sira, sira = z && z.id;
  const lise = g > 8; return `<div class="hrt${lise ? ' lise' : ''}" data-g="${g}"><svg class="hrS" aria-hidden="true"></svg>${O.T[g].map((t, i) => {
    const G = O.games.filter(x => x.g === g && x.t === t.k), v = S.kupaV(g, t.k);
    return `<section class="hrA oyTm" style="--c:${t.c}"><h2><i>${i + 1}</i><span>${t.ad}</span>${t.tag ? `<em>${t.tag}</em>` : ''}</h2><div class="hrD">${G.map(x => { const y = sum(O.yildiz(x.id)); return `<button type="button" class="hrN${x.lgs ? ' lgs' : ''}${y ? ' var' : ''}${y === 9 ? ' tam' : ''}${x.id === sira ? ' sira' : ''}" data-oy="${x.id}" style="--y:${Math.round(y / 9 * 100)}%" aria-label="${x.ad}. ${x.konu}. ${y ? y + ' yıldız' : 'Henüz oynanmadı'}${x.id === sira ? '. Sıradaki oyun' : ''}"><span class="hrI" aria-hidden="true">${O.simge(x)}</span><b>${x.ad}</b>${y ? `<u aria-hidden="true">★ ${y}</u>` : ''}</button>`; }).join('')}${t.tek ? '' : lise ? `<button type="button" class="hrN tt${v ? ' var tam' : ''}" style="--y:100%" data-oy="g${g}-${t.k}tt" aria-label="Tema Testi. 10 soru. ${v ? 'Kupa kazanıldı' : 'Bu temanın kupası'}"><span class="hrI" aria-hidden="true">${O.krs.BAYRAK}</span><b>Tema Testi</b>${v ? '<u aria-hidden="true">🏆</u>' : ''}</button>` : `<button type="button" class="hrN ali${v ? ' var' : ''}" data-oyp="${t.k}" aria-label="Ali Hoca'yı Yen. ${v ? 'Kupa kazanıldı' : 'Bu ünitenin kupası'}"><span class="hrI" aria-hidden="true"><img src="${S.RESIM}" width="560" height="514" alt="" draggable="false"></span><b>Ali Hoca'yı Yen</b><u aria-hidden="true">${v ? '🏆' : '⚔️'}</u></button>`}</div></section>`; }).join('')}<svg class="hrY" aria-hidden="true"></svg><span class="hrT" aria-hidden="true">${lise ? '' : K.ciz(K.bende())}</span></div>`;
}
const f1 = U.f1;
/* haritanın kendi rastgelesi: her çizilişte aynı taşlar, aynı otlar; soruların sırasına dokunmaz */
const zar = t => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const gur = (s, f) => Math.sin(s * .113 + f) * .5 + Math.sin(s * .049 + f * 2.3) * .32 + Math.sin(s * .271 + f * 1.7) * .18;

function haritaC(el) {
  const H = el && el.querySelector('.hrt'); if (!H || !H.clientWidth) return;
  const lise = H.classList.contains('lise'), A = [...H.querySelectorAll('.hrA')], W = H.clientWidth, tek = W < 296, dar = W < 680, sik = W < 400 && !tek, KY = sik ? 8 : dar ? 9 : 13, RD = sik ? 25 : dar ? 27 : 30, RA = sik ? 30 : dar ? 33 : 37; Object.entries({ tek, dar, sik }).forEach(k => H.classList.toggle(k[0], k[1]));
  /* ---- 1. adalar ve yolun geçeceği duraklar { x, y, n: durak } (adaya göre) */
  const sagda = i => !tek && (i % 4 === 1 || i % 4 === 2); A.forEach((a, i) => { a.style.gridArea = `${(tek ? i : i >> 1) + 1}/${sagda(i) ? 2 : 1}`; });
  /* tarayıcı her “yaz, sonra ölç”te sayfayı baştan hesaplar: önce hepsi ölçülür, sonra hepsi yazılır */
  const O1 = A.map(a => a.clientWidth), YN = (i, j) => (j % 2 ? 1 : -1) * (sagda(i) ? -1 : 1), GN = w => { const by = sik ? W < 306 ? 5 : 7 : 10; return dar ? Math.min(62, w / 2 - RD - by) : 74; };
  A.forEach((a, i) => { const w = O1[i], g = GN(w), N = [...a.querySelector('.hrD').children]; N.forEach((e, j) => { const y = YN(i, j); e.classList.remove('sag', 'sol'); e.classList.add(y < 0 ? 'sag' : 'sol'); e.querySelector('b').style.maxWidth = Math.round(w / 2 + g - (j === N.length - 1 ? RA : RD) - (sik ? 7 : 10)) + 'px'; }); });
  const B = A.map((a, i) => {
    const h = a.querySelector('h2'), w = O1[i], P = [], p = sik ? 62 : dar ? 66 : 82, g = GN(w), N = [...a.querySelector('.hrD').children]; let t = h.offsetTop + h.offsetHeight + 25 + RD, fz = 0;
    N.forEach((e, j) => { const y = YN(i, j), b = e.querySelector('b'); const u = Math.max(0, b.offsetHeight / 2 - (dar ? 14.5 : 20)) * (dar ? 1.5 : 2.5); t += (j ? p : 0) + fz + u; fz = u; P.push({ x: w / 2 + y * g, y: t, n: e }); });
    return { a, h, P, w, boy: t + RA + 17 };
  });
  B.forEach(b => { b.a.style.height = Math.round(b.boy) + 'px'; }); B.forEach(b => { b.x = b.a.offsetLeft; b.y = b.a.offsetTop; });
  const T = []; B.forEach((b, i) => { b.P.forEach(p => { p.x += b.x; p.y += b.y; p.i = i; p.r = p.n.classList.contains('ali') ? RA : RD; p.n.style.left = f1(p.x - b.x - p.r) + 'px'; p.n.style.top = f1(p.y - b.y - p.r) + 'px'; p.v = p.n.classList.contains('var'); T.push(p); }); });
  /* ---- 2. yolun ekseni: başlığın altından ilk durağa, oradan durak durak aşağı (üçüncü derece parçalar) */
  const Y = []; B.forEach((b, i) => { const q = b.P[0]; let o = { x: q.x + (b.x + b.w / 2 - q.x) * .7, y: b.y + b.h.offsetTop + b.h.offsetHeight - 24 }; b.P.forEach(z => { const m = (z.y - o.y) / 2; Y.push({ p: [o.x, o.y, o.x, o.y + m, z.x, z.y - m, z.x, z.y], v: !!o.v, b: z, i }); o = z; }); });
  /* ---- 3. eksenden örnekler: yer, dikme, baştan uzaklık */
  const S0 = []; let uz = 0; Y.forEach(e => { const [x0, y0, x1, y1, x2, y2, x3, y3] = e.p, n = Math.max(4, Math.ceil((Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2)) / 6)), ilk = !S0.length || S0[S0.length - 1].i !== e.i; e.a = ilk ? S0.length : S0.length - 1;
    for (let t = ilk ? 0 : 1; t <= n; t++) { const q = t / n, u = 1 - q, x = u * u * u * x0 + 3 * u * u * q * x1 + 3 * u * q * q * x2 + q * q * q * x3, y = u * u * u * y0 + 3 * u * u * q * y1 + 3 * u * q * q * y2 + q * q * q * y3, dx = u * u * (x1 - x0) + 2 * u * q * (x2 - x1) + q * q * (x3 - x2), dy = u * u * (y1 - y0) + 2 * u * q * (y2 - y1) + q * q * (y3 - y2), l = Math.hypot(dx, dy) || 1, z = S0[S0.length - 1]; if (z && z.i === e.i) uz += Math.hypot(x - z.x, y - z.y); S0.push({ x, y, nx: -dy / l, ny: dx / l, s: uz, v: e.v, i: e.i }); }
    e.z = e.b.s = S0.length - 1; if (ilk) B[e.i].a0 = e.a; B[e.i].z0 = e.z; });
  /* kenarları girintili yol parçası (a…z örnekleri, yarı kalınlık h) */
  const govde = (a, z, h, d, f) => { const L = [], M = []; for (let i = a; i <= z; i++) { const p = S0[i], l = h + gur(p.s, f) * d, m = h + gur(p.s, f + 2.1) * d; L.push(f1(p.x + p.nx * l) + ' ' + f1(p.y + p.ny * l)); M.push(f1(p.x - p.nx * m) + ' ' + f1(p.y - p.ny * m)); } M.reverse(); if (!a || S0[a - 1].i !== S0[a].i) { const p = S0[a]; for (let k = 1; k < 8; k++) { const t = Math.PI * k / 8, c = -Math.cos(t) * h, e = -Math.sin(t) * h; M.push(f1(p.x + p.nx * c + p.ny * e) + ' ' + f1(p.y + p.ny * c - p.nx * e)); } } return 'M' + L.concat(M).join('L') + 'Z'; };
  /* tekerlek izi: eksenden o kadar yana kaymış, yer yer silinen çizgi */
  const teker = o => { let d = '', ac = 0; S0.forEach((p, i) => { const k = gur(p.s * 1.7, o) > -.32; if (i && S0[i - 1].i !== p.i) ac = 0; if (k) { const l = o + gur(p.s, o * 3) * 1.6; d += (ac ? 'L' : 'M') + f1(p.x + p.nx * l) + ' ' + f1(p.y + p.ny * l); } ac = k; }); return d; };
  const G = []; Y.forEach(e => { if (!e.v) return; const g = G[G.length - 1]; if (g && g[1] === e.a) g[1] = e.z; else G.push([e.a, e.z]); });
  /* çakıllar, kenardaki otlar, geçilen yerde ayak izleri */
  const rs = zar(7 + +H.dataset.g), nk = (x, y) => `M${f1(x)} ${f1(y)}h.01`, tas = ['', '', '']; let ot = '', iz = '', s1 = 0, s2 = 14, s3 = 10, yan = 1;
  if (!lise) S0.forEach((p, i) => {
    if (p.s >= s1) { s1 = p.s + (dar ? 7 : 6); const l = (rs() * 2 - 1) * KY * .9, k = rs(); tas[k < .46 ? 0 : k < .93 ? 1 : 2] += nk(p.x + p.nx * l, p.y + p.ny * l); }
    if (p.s >= s2) { s2 = p.s + 17 + rs() * 34; const k = rs() < .5 ? -1 : 1, l = KY + 2.4, x = p.x + p.nx * l * k, y = p.y + p.ny * l * k, b = (dar ? 4.6 : 6) * (.8 + rs() * .5); ot += `M${f1(x)} ${f1(y)}l${f1(-b * .5)} ${f1(-b * .8)}M${f1(x)} ${f1(y)}l${f1(b * .08)} ${f1(-b)}M${f1(x)} ${f1(y)}l${f1(b * .55)} ${f1(-b * .75)}`; }
    if (p.v && p.s >= s3) { s3 = p.s + (dar ? 11 : 14); yan = -yan; const l = yan * KY * .34, x = p.x + p.nx * l, y = p.y + p.ny * l, tx = p.ny, ty = -p.nx, u = dar ? 2.4 : 3.2; iz += `M${f1(x + tx * u * .3)} ${f1(y + ty * u * .3)}l${f1(tx * u)} ${f1(ty * u)}M${f1(x - tx * u * 1.1)} ${f1(y - ty * u * 1.1)}h.01`; }
  });
  /* ---- 4. boş yerlere süs: yola, durağa, ada, başlığa en uzak nokta aranır */
  const kutu = (x, y, w, h) => ({ x: x + w / 2, y: y + h / 2, a: w / 2, b: h / 2, r: 0 }), uzak = (E, x, y, en) => { let m = 1e9; for (const e of E) { const d = Math.hypot(Math.max(0, Math.abs(x - e.x) - e.a), Math.max(0, Math.abs(y - e.y) - e.b)) - e.r; if (d < m) { m = d; if (m < en) return m; } } return m; };
  /* alan ikiye bölüne bölüne aranır: bir parçanın ortası uzaklık d ise o parçadaki hiçbir nokta d + yarı köşegenden iyi olamaz; en iyiyi geçemeyecek parçaya hiç bakılmaz */
  const bul = (E, x0, y0, x1, y1, ad, en) => { let z = null, m = en; const ara = (x, y, w, h) => { const c = Math.hypot(w, h) / 2, k = Math.min(x - x0, x1 - x, y - y0, y1 - y) + en + 5; if (k + c <= m + .5) return; const d = Math.min(k, uzak(E, x, y, m - c)); if (d > m + .5) { m = d; z = [x, y]; } if (Math.max(w, h) <= ad * 1.5 || d + c <= m + .5) return; if (w > h) { ara(x - w / 4, y, w / 2, h); ara(x + w / 4, y, w / 2, h); } else { ara(x, y - h / 4, w, h / 2); ara(x, y + h / 4, w, h / 2); } }; if (x1 > x0 && y1 > y0) ara((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0); return z; };
  const yaz = (L, n, z, c) => `<text x="${f1(z[0])}" y="${f1(z[1])}" class="${c}" text-anchor="middle" dominant-baseline="central">${L[n % L.length]}</text>`, YE = S0.filter((p, i) => i % 2 === 0).map(p => ({ x: p.x, y: p.y, a: 0, b: 0, r: KY + 3, i: p.i })); let kara = '', deniz = '', n1 = +H.dataset.g, n2 = 0;
  if (!lise) B.forEach((b, i) => {
    const h = b.h, E = YE.filter(p => p.i === i); E.push(kutu(b.x + h.offsetLeft, b.y + h.offsetTop - 17, h.offsetWidth, h.offsetHeight)); [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(k => E.push({ x: b.x + k[0] * b.w, y: b.y + k[1] * b.boy, a: 0, b: 0, r: dar ? 14 : 24 }));
    b.P.forEach(p => { const e = p.n.querySelector('b'), w = e.offsetWidth, k = e.offsetHeight; E.push({ x: p.x, y: p.y, a: 0, b: 0, r: p.r + 7 }, p.n.classList.contains('sag') ? kutu(p.x + p.r + 7, p.y - k / 2, w, k) : kutu(p.x - p.r - 7 - w, p.y - k / 2, w, k)); });
    const r = dar ? 15 : 18; for (let q = 0; q < (dar ? 1 : 2); q++) { const z = bul(E, b.x + r + 4, b.y + r + 6, b.x + b.w - r - 4, b.y + b.boy - r - 4, dar ? 7 : 10, r); if (!z) break; kara += yaz(SUSU, n1++, z, 'k'); E.push({ x: z[0], y: z[1], a: 0, b: 0, r: dar ? 26 : 74 }); }
  });
  if (!lise) { const E = B.map(b => kutu(b.x - 8, b.y - 20, b.w + 16, b.boy + 42)), r = dar ? 14 : 17, h = H.clientHeight; for (let q = 0; q < (dar ? 5 : 6); q++) { const z = bul(E, r + 4, r + 6, W - r - 4, h - r - 6, dar ? 11 : 14, r); if (!z) break; deniz += yaz(DNZ, n2++, z, 'd'); E.push({ x: z[0], y: z[1], a: 0, b: 0, r: dar ? 130 : 190 }); } }
  /* ---- 5. çizim */
  const s = H.querySelector('.hrS'), y = H.querySelector('.hrY'), hep = h => B.map(b => govde(b.a0, b.z0, h, 3, 1)).join(''); [s, y].forEach(e => e.setAttribute('viewBox', `0 0 ${W} ${H.clientHeight}`)); s.innerHTML = deniz;
  y.innerHTML = `<path d="${hep(KY + 1.5)}" class="t0"/><path d="${hep(KY)}" class="t1"/>${G.map(g => `<path d="${govde(g[0], g[1], KY, 3, 1)}" class="t2"/>`).join('')}<path d="${teker(KY * .45)}${teker(-KY * .45)}" class="t3"/><path d="${tas[1]}" class="t5"/><path d="${tas[0]}" class="t4"/><path d="${tas[2]}" class="t6"/><path d="${iz}" class="t8"/><path d="${ot}" class="t7"/>${kara}`;
  /* karakter yolun üstünde, sıradaki oyunun az gerisinde durur; yeni oyuna yoldan yürüyerek, yeni adaya zıplayarak geçer */
  const R = H.querySelector('.hrT'), ger = p => { let i = p.s; const on = T[T.indexOf(p) - 1], u = on && on.i === p.i ? (S0[on.s].s + S0[i].s) / 2 : S0[i].s - p.r - (dar ? 19 : 24); while (i > B[p.i].a0 && S0[i].s > u) i--; return i; }, d = T.find(p => p.n.classList.contains('sira')) || T[T.length - 1], id = d.n.dataset.oy || d.n.dataset.oyp, g = H.dataset.g, c = ger(d); R.style.left = f1(S0[c].x) + 'px'; R.style.top = f1(S0[c].y) + 'px';
  const e = eski && eski.g === g && eski.id !== id && T.find(p => p.n.dataset.oy === eski.id); eski = { g, id };
  if (e && R.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const a = ger(e), n = 16, x = S0[a], z = S0[c], ay = x.i === z.i; R.animate(range(0, n).map(k => { const t = k / n, p = ay ? S0[Math.round(a + (c - a) * t)] : { x: x.x + (z.x - x.x) * t, y: x.y + (z.y - x.y) * t - Math.sin(Math.PI * t) * 60 }; return { transform: `translate(${f1(p.x - z.x)}px,${f1(p.y - z.y - (ay && k % 2 ? 9 : 0))}px)` }; }), { duration: ay ? Math.min(2600, 700 + Math.abs(z.s - x.s) * 5) : 1100, easing: 'ease-in-out' }); }
  H.dataset.b = W + 'x' + H.clientHeight; H._yol = { S0, T, B, KY };
}
/* genişlik değişince ya da sayfa görünür olunca yollar yeniden çizilir */
const izle = el => { haritaC(el); if (el.dataset.hrOn) return; el.dataset.hrOn = '1'; const f = () => { const H = el.querySelector('.hrt'); if (H && H.dataset.b !== H.clientWidth + 'x' + H.clientHeight) haritaC(el); }; if (window.ResizeObserver) new ResizeObserver(f).observe(el); else addEventListener('resize', f); };

/* lisede Karakterim yerine: en son açılan durak, yoksa haritadaki sıradaki */
const devamK = g => { const k = (O.kayit().ld || {})[g], z = O.byId[k] || O.ozet().sira || O.games.find(x => x.g === g); return `<button type="button" class="mcG dvm" data-oy="${z.id}"><span class="dvI" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg></span><span><b>Devam Et</b><small>${z.ad}</small></span></button>`; };
O.ustK = g => `<div class="mcU">${g > 8 ? devamK(g) : K.karK()}${gunK(g)}</div>`; O.haritaK = haritaK; O.haritaC = izle; O.gunAc = gunAc;
O._m = { gunSor, bugun, kaydir, seri, get Q() { return Q; }, gunCevap, gunSoru, sigar };
})();
