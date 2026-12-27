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
    for (const k of shuf(O.T[g].map(x => x.k))) for (let c = 0; c < 80 && L.length < ADET; c++) { const s = birSoru(g, k, [0, 0, 1, 1, 2][L.length]); if (s) { L.push(s); break; } }
    return L;
  } finally { U.seed(null); }
}
function birSoru(g, k, z) {
  const G = pick(O.games.filter(x => x.g === g && x.t === k)), n = typeof G.n === 'function' ? G.n(z) : Array.isArray(G.n) ? G.n[z] : G.n || 8, D = {}; let t; for (let i = 0, r = int(0, n - 1); i <= r; i++) t = G.gen(z, i, D);
  const s = S.cevir(t, t.e || G.e, G.id); if (!s || S.duz(s.q).length + S.duz(String(s.fig || '').replace(/<svg[\s\S]*?<\/svg>/g, '')).length > 190) return null; s.G = G; return s;
}
const gun = () => { const k = O.kayit(); if (!k.gun || typeof k.gun !== 'object') k.gun = {}; if (!k.gun.s || typeof k.gun.s !== 'object') k.gun.s = {}; return k.gun; };
const bugunku = g => { const r = gun().s[g]; return r && r.t === bugun() && Array.isArray(r.c) ? r : null; };
const seri = () => { const d = gun(), b = bugun(); return d.son === b || d.son === kaydir(b, -1) ? +d.seri || 0 : 0; };
let Q = null;
function gunAc(g) {
  const t = bugun(), R = O.ekran('Günün 5 Sorusu', '#D9644A', { geri: () => false, tus, tik, kapat() { Q = null; } }); R.classList.add('ptn', 'gnn');
  const L = gunSor(g, t), k = oz(L.map(s => s.k).join('|')); let r = bugunku(g); if (!r || (r.c.length < ADET && r.k !== k)) r = { t, k, c: [], d: 0 };
  Q = { g, t, L, r, ayni: r.k === k, kilit: false }; if (r.c.length >= ADET) gunSon(null); else gunSoru();
}
const noktalar = b => `<div class="gnD${b ? ' b' : ''}" role="img" aria-label="${Q.r.c.length} soru çözüldü, ${Q.r.d} doğru">${range(0, ADET - 1).map(i => { const c = Q.r.y && Q.r.y[i]; return `<i class="${c === 1 ? 'd' : c === 0 ? 'y' : i === Q.r.c.length && !Q.kilit ? 's' : ''}">${c === 1 ? '✓' : c === 0 ? '✕' : i + 1}</i>`; }).join('')}</div>`;
const gunAd = t => `${+t.slice(8)} ${AY[+t.slice(5, 7) - 1]}`;
function gunSoru() {
  const R = O.kok(), i = Q.r.c.length, s = Q.L[i], T = O.T[Q.g].find(t => t.k === s.G.t); Q.kilit = false; R.classList.remove('ak'); R.style.setProperty('--c', T.c);
  R.innerHTML = `${S.ust('Günün 5 Sorusu', `${gunAd(Q.t)} · ${Q.g}. Sınıf`)}${noktalar()}<div class="gnO"><div class="ptQ"><p class="gnK">${T.ad}</p><div class="ptX">${S.soruH(s)}</div></div></div><div class="oyFb" role="status" aria-live="polite"></div>`;
  const E = R.querySelector('.gnO'), q = R.querySelector('.ptQ'), sg = () => R.scrollHeight <= R.clientHeight + 1 && q.offsetHeight <= E.clientHeight + 1; let t = false;
  /* yatay telefonda şekil solda, şıklar sağda da denenir */
  const M = innerWidth > innerHeight && innerHeight <= 540 && q.querySelector('.krF') && !q.querySelector('.cetvel') ? [[0, 0], [0, 1], [1, 0], [1, 1]] : [[0, 0], [1, 0]];
  for (const e of [0.8, 0.62, 0.3]) { for (const [c, y] of M) { R.classList.toggle('sik', !!c); q.classList.toggle('yan', !!y); if ((t = S.sekil(q, e, sg, y && e > 0.5))) break; } if (t) break; }
  q.querySelectorAll('.oyOp').forEach((b, n) => { b.onclick = () => gunCevap(n); }); R.scrollTop = 0;
}
function gunCevap(n) {
  if (!Q || Q.kilit) return; Q.kilit = true; const R = O.kok(), i = Q.r.c.length, s = Q.L[i], ok = n === s.a, son = i === ADET - 1, r = Q.r, d = gun(), once = K.topla();
  r.c.push(n); (r.y = r.y || []).push(ok ? 1 : 0); if (ok) r.d++; d.s[Q.g] = r;
  if (son) { d.y = Math.max(0, Math.floor(+d.y) || 0) + r.d; if (d.son !== Q.t) { d.seri = d.son === kaydir(Q.t, -1) ? (+d.seri || 0) + 1 : 1; d.son = Q.t; d.g = (Array.isArray(d.g) ? d.g : []).concat(Q.t).slice(-40); } }
  O.kaydet(); if (ok) snd.ok(); else snd.no();
  R.querySelectorAll('.ptQ .oyOp').forEach((b, k) => { b.disabled = true; b.classList.add(k === s.a ? 'dogru' : k === n ? 'yanlis' : 'sonuk'); }); R.querySelector('.gnD').outerHTML = noktalar();
  const git = () => { if (!Q || Q.r !== r || git.b) return; git.b = 1; if (son) gunSon(once); else gunSoru(); }, w = (s.neden && s.neden[n]) || s.why || '';
  const f = R.querySelector('.oyFb'); f.innerHTML = `<div class="oyFbI"><div class="oyFbT"><b>${ok ? '✓ Doğru!' : `Doğru Cevap: ${/<svg/.test(s.opts[s.a]) ? 'yeşil çerçeveli' : s.opts[s.a]}`}</b>${w ? `<div>${O.bag(w, 26)}</div>` : ''}</div><button type="button" class="btn">${son ? 'Sonucu Gör' : ok ? 'Sıradaki Soru' : 'Anladım, Devam'}</button></div>`; f.className = 'oyFb sc ' + (ok ? 'good' : 'bad');
  if (innerHeight > innerWidth) { R.classList.add('ak'); if (R.scrollHeight > R.clientHeight + 1 || R.querySelector('.ptQ').offsetHeight > R.querySelector('.gnO').clientHeight + 1) R.classList.remove('ak'); }   /* dikey ekranda yer varsa çözüm kartın altında durur */
  const b = f.querySelector('.btn'); b.onclick = git; try { b.focus({ preventScroll: true }); } catch (e) {}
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
/* Her ünite bir ada; baştan sona tek bir toprak yol bütün oyunlardan geçer, adanın sonunda Ali Hoca bekler. Adalar iki sütunda kıvrılarak iner: 1 solda, 2 sağda, 3 onun altında, 4 solda, 5 onun altında…
   Geniş ekranda yol adaların içinde dalgalanır, satır sonunda kenardan dönüp alttaki adaya girer. Dar ekranda (dikey) her adada aşağı iner, iki adanın arasından çıkıp yandakine girer.
   Önce yol kurulur, duraklar yolun üstüne, adlar yolun boş kalan yanına konur. */
const SUSU = ['🌴', '🌳', '⛺', '🌻', '🍄', '🌵', '🏔️', '🌲', '🗿', '🎡', '🏰', '🌾', '🎪'], DNZ = ['⛵', '🐬', '🐢', '🐳', '🦀', '🚤', '🐙'];
let eski = null;
function haritaK(g) {
  const z = O.ozet().sira, sira = z && z.id;
  return `<div class="hr" data-g="${g}"><svg class="hrS" aria-hidden="true"></svg>${O.T[g].map((t, i) => {
    const G = O.games.filter(x => x.g === g && x.t === t.k), v = S.kupaV(g, t.k);
    return `<section class="hrA oyTm" style="--c:${t.c}"><h2><i>${i + 1}</i><span>${t.ad}</span>${t.tag ? `<em>${t.tag}</em>` : ''}</h2><div class="hrD">${G.map(x => { const y = sum(O.yildiz(x.id)); return `<button type="button" class="hrN${y ? ' var' : ''}${y === 9 ? ' tam' : ''}${x.id === sira ? ' sira' : ''}" data-oy="${x.id}" style="--y:${Math.round(y / 9 * 100)}%" aria-label="${x.ad}. ${x.konu}. ${y ? y + ' yıldız' : 'Henüz oynanmadı'}${x.id === sira ? '. Sıradaki oyun' : ''}"><span class="hrI" aria-hidden="true">${x.ic}</span><b>${x.ad}</b>${y ? `<u aria-hidden="true">★ ${y}</u>` : ''}</button>`; }).join('')}<button type="button" class="hrN ali${v ? ' var' : ''}" data-oyp="${t.k}" aria-label="Ali Hoca'yı Yen. ${v ? 'Kupa kazanıldı' : 'Bu ünitenin kupası'}"><span class="hrI" aria-hidden="true"><img src="${S.RESIM}" width="560" height="514" alt="" draggable="false"></span><b>Ali Hoca'yı Yen</b><u aria-hidden="true">${v ? '🏆' : '⚔️'}</u></button></div></section>`; }).join('')}<svg class="hrY" aria-hidden="true"></svg><span class="hrT" aria-hidden="true">${K.ciz(K.bende())}</span></div>`;
}
const f1 = U.f1;
/* haritanın kendi rastgelesi: her çizilişte aynı taşlar, aynı otlar; soruların sırasına dokunmaz */
const zar = t => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const gur = (s, f) => Math.sin(s * .113 + f) * .5 + Math.sin(s * .049 + f * 2.3) * .32 + Math.sin(s * .271 + f * 1.7) * .18;

function haritaC(el) {
  const H = el && el.querySelector('.hr'); if (!H || !H.clientWidth) return;
  const A = [...H.querySelectorAll('.hrA')], W = H.clientWidth, tek = W < 318, dikey = W < 980, dar = W < 680, sik = W < 400 && !tek, KY = sik ? 8 : dar ? 9 : 13, RD = sik ? 25 : dar ? 27 : 30, RA = sik ? 30 : dar ? 33 : 37; Object.entries({ tek, dikey, dar, sik }).forEach(k => H.classList.toggle(k[0], k[1]));
  /* ---- 1. adalar ve yolun geçeceği noktalar. yon 1: satır soldan sağa. Nokta: { x, y, n: durak } (adaya göre) */
  const yeri = i => { const sat = tek ? i : i >> 1, yon = sat % 2 ? -1 : 1, ilk = !tek && i % 2 === 0; return { sat, yon, ilk, sol: tek || (yon > 0) === ilk }; }; A.forEach((a, i) => { const y = yeri(i); a.style.gridArea = `${y.sat + 1}/${y.sol ? 1 : 2}`; });
  let kat = 0; const B = A.map((a, i) => {
    const { sat, yon, ilk, sol } = yeri(i), N = [...a.querySelector('.hrD').children], n = N.length, h2 = a.querySelector('h2');
    const w = a.clientWidth, bas = h2.offsetTop + h2.offsetHeight - 17, P = []; let boy;
    N.forEach(e => { e.classList.remove('ust', 'alt', 'sag', 'sol'); e.querySelector('b').style.maxWidth = ''; });
    if (dikey) {
      const p = sik ? 62 : dar ? 66 : 82, g = dar ? Math.min(62, w / 2 - RD - (sik ? 8 : 10)) : 74, ic = sol ? 1 : -1; let t = bas + RD + (i ? 14 : 42), fz = 0;
      N.forEach((e, j) => { const y = ic * ((ilk ? n - 1 - j : j) % 2 ? -1 : 1), x = w / 2 + y * g, b = e.querySelector('b').style; e.classList.add(y < 0 ? 'sag' : 'sol'); b.maxWidth = Math.round(w / 2 + g - RD - (sik ? 8 : 10) - (j === n - 1 ? RA - RD : 0)) + 'px'; const u = Math.max(0, e.querySelector('b').offsetHeight / 2 - (dar ? 14.5 : 20)) * 1.5; t += (j ? p : 0) + fz + u; fz = u; P.push({ x, y: t, n: e }); });
      boy = t + RA + 17;
    } else {
      const bs = i ? 0 : dar ? 34 : 50, ara = (w - bs) / n, k = ara < 200 ? 1 : ara < 420 ? 3 : 5; let U = 0, V = 0;
      const uc = ara < 84 ? 50 - ara / 2 : 0, z0 = bs || uc; for (let q = 0; q < n * k; q++) { const x = z0 + (q + .5) * (w - z0 - uc) / (n * k), e = q % k === (k - 1) / 2 ? N[(q - (k - 1) / 2) / k] : null, ust = kat++ % 2; P.push({ x: yon > 0 ? x : w - x, ust, n: e }); if (e) { e.classList.add(ust ? 'ust' : 'alt'); const b = e.querySelector('b'); b.style.maxWidth = Math.round(Math.min(2 * ara - 14, 2 * Math.min(x, w - x) - 8, 176)) + 'px'; if (ust) U = Math.max(U, b.offsetHeight); else V = Math.max(V, b.offsetHeight); } }
      const y1 = bas + 8 + Math.max(U, 12) + 5 + RA, y2 = y1 + (dar ? 54 : 60); P.forEach(p => { p.y = p.ust ? y1 : y2; }); boy = y2 + RA + 8 + Math.max(V, 14) + 12;
    }
    if (i === A.length - 1) while (!P[P.length - 1].n) P.pop();
    a.style.height = Math.round(boy) + 'px'; return { a, P, w, boy, sat, yon, ilk, sol };
  });
  const T = []; B.forEach((b, i) => { b.x = b.a.offsetLeft; b.y = b.a.offsetTop; b.P.forEach(p => { p.x += b.x; p.y += b.y; p.i = i; if (p.n) { p.r = p.n.classList.contains('ali') ? RA : RD; p.n.style.left = f1(p.x - b.x - p.r) + 'px'; p.n.style.top = f1(p.y - b.y - p.r) + 'px'; p.v = p.n.classList.contains('var'); T.push(p); } }); });
  /* ---- 2. yolun ekseni: üçüncü derece parçalar. k: denizin üstünden mi geçiyor */
  const Y = []; let gecti = false; const ek = (a, x1, y1, x2, y2, b, k) => { Y.push({ p: [a.x, a.y, x1, y1, x2, y2, b.x, b.y], k, v: gecti, b }); return b; };
  const yatay = (a, b, k) => { const m = (b.x - a.x) / 2; return ek(a, a.x + m, a.y, b.x - m, b.y, b, k); }, dik = (a, b, k) => { const m = (b.y - a.y) / 2; return ek(a, a.x, a.y + m, b.x, b.y - m, b, k); };
  /* a'dan yana çık, x'teki şeritten yukarı ya da aşağı git, b'ye yandan gir */
  const serit = (a, x, b) => { const dy = b.y - a.y, s = Math.sign(dy), r = Math.min(dikey ? 46 : 84, Math.abs(dy) * .46), q = y => ({ x: x + gur(y, 1) * 3, y }), y1 = a.y + s * r, y2 = b.y - s * r, n = Math.max(1, Math.round(Math.abs(y2 - y1) / 90)); let o = ek(a, a.x + (x - a.x) * .6, a.y, x, y1 - s * r * .55, { x, y: y1 }, 1); for (let j = 1; j <= n; j++) o = dik(o, j < n ? q(y1 + (y2 - y1) * j / n) : { x, y: y2 }, 1); return ek(o, x, y2 + s * r * .55, b.x + (x - b.x) * .6, b.y, b, 1); };
  const in_ = (a, b) => { const n = Math.max(1, Math.round((b.y - a.y) / 105)); let o = a; for (let j = 1; j <= n; j++) { const t = j / n; o = dik(o, j < n ? { x: a.x + (b.x - a.x) * (3 * t * t - 2 * t * t * t) + (j % 2 ? 1 : -1) * (dar ? 7 : 12), y: a.y + (b.y - a.y) * t } : b, 1); } return o; };
  let o = B[0].P[0]; { const b = B[0], y = b.a.querySelector('h2'); if (dikey) dik({ x: o.x + (b.w / 2 + b.x - o.x) * .7, y: b.y + y.offsetTop + y.offsetHeight - 24 }, o); else yatay({ x: b.x + (dar ? 15 : 22), y: b.P[0].y + (b.P[0].ust ? 24 : -24) }, o); }
  B.forEach((b, i) => {
    b.P.slice(1).forEach(q => { if (o.n) gecti = o.v; o = (dikey ? dik : yatay)(o, q); }); const c = B[i + 1]; if (o.n) gecti = o.v; if (!c) return;
    const q = c.P[0], kn = KY + 9;
    if (c.sat === b.sat && !tek) o = dikey ? serit(o, W / 2, q) : yatay(o, q, 1); else o = dikey ? in_(o, q) : serit(o, b.yon > 0 ? W - kn : kn, q);
  });
  /* ---- 3. eksenden örnekler: yer, dikme, baştan uzaklık */
  const S0 = []; let uz = 0; Y.forEach(e => { const [x0, y0, x1, y1, x2, y2, x3, y3] = e.p, n = Math.max(4, Math.ceil((Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2)) / 6)); e.a = Math.max(0, S0.length - 1);
    for (let t = S0.length ? 1 : 0; t <= n; t++) { const q = t / n, u = 1 - q, x = u * u * u * x0 + 3 * u * u * q * x1 + 3 * u * q * q * x2 + q * q * q * x3, y = u * u * u * y0 + 3 * u * u * q * y1 + 3 * u * q * q * y2 + q * q * q * y3, dx = u * u * (x1 - x0) + 2 * u * q * (x2 - x1) + q * q * (x3 - x2), dy = u * u * (y1 - y0) + 2 * u * q * (y2 - y1) + q * q * (y3 - y2), l = Math.hypot(dx, dy) || 1, z = S0[S0.length - 1]; if (z) uz += Math.hypot(x - z.x, y - z.y); S0.push({ x, y, nx: -dy / l, ny: dx / l, s: uz, v: e.v }); }
    e.z = S0.length - 1; if (e.b.n) e.b.s = e.z; });
  /* kenarları girintili yol parçası (a…z örnekleri, yarı kalınlık h) */
  const govde = (a, z, h, d, f) => { const L = [], M = []; for (let i = a; i <= z; i++) { const p = S0[i], l = h + gur(p.s, f) * d, m = h + gur(p.s, f + 2.1) * d; L.push(f1(p.x + p.nx * l) + ' ' + f1(p.y + p.ny * l)); M.push(f1(p.x - p.nx * m) + ' ' + f1(p.y - p.ny * m)); } M.reverse(); if (!a) { const p = S0[0]; for (let k = 1; k < 8; k++) { const t = Math.PI * k / 8, c = -Math.cos(t) * h, e = -Math.sin(t) * h; M.push(f1(p.x + p.nx * c + p.ny * e) + ' ' + f1(p.y + p.ny * c - p.nx * e)); } } return 'M' + L.concat(M).join('L') + 'Z'; };
  /* tekerlek izi: eksenden o kadar yana kaymış, yer yer silinen çizgi */
  const teker = o => { let d = '', ac = 0; S0.forEach((p, i) => { const k = gur(p.s * 1.7, o) > -.32; if (k) { const l = o + gur(p.s, o * 3) * 1.6; d += (ac ? 'L' : 'M') + f1(p.x + p.nx * l) + ' ' + f1(p.y + p.ny * l); } ac = k; }); return d; };
  const son = S0.length - 1, G = []; Y.forEach(e => { if (!e.v) return; const g = G[G.length - 1]; if (g && g[1] === e.a) g[1] = e.z; else G.push([e.a, e.z]); });
  /* çakıllar, kenardaki otlar, geçilen yerde ayak izleri */
  const rs = zar(7 + +H.dataset.g), nk = (x, y) => `M${f1(x)} ${f1(y)}h.01`, tas = ['', '', '']; let ot = '', iz = '', s1 = 0, s2 = 14, s3 = 10, yan = 1;
  S0.forEach((p, i) => {
    if (p.s >= s1) { s1 = p.s + (dar ? 7 : 6); const l = (rs() * 2 - 1) * KY * .9, k = rs(); tas[k < .46 ? 0 : k < .93 ? 1 : 2] += nk(p.x + p.nx * l, p.y + p.ny * l); }
    if (p.s >= s2) { s2 = p.s + 17 + rs() * 34; const k = rs() < .5 ? -1 : 1, l = KY + 2.4, x = p.x + p.nx * l * k, y = p.y + p.ny * l * k, b = (dar ? 4.6 : 6) * (.8 + rs() * .5); ot += `M${f1(x)} ${f1(y)}l${f1(-b * .5)} ${f1(-b * .8)}M${f1(x)} ${f1(y)}l${f1(b * .08)} ${f1(-b)}M${f1(x)} ${f1(y)}l${f1(b * .55)} ${f1(-b * .75)}`; }
    if (p.v && p.s >= s3) { s3 = p.s + (dar ? 11 : 14); yan = -yan; const l = yan * KY * .34, x = p.x + p.nx * l, y = p.y + p.ny * l, tx = p.ny, ty = -p.nx, u = dar ? 2.4 : 3.2; iz += `M${f1(x + tx * u * .3)} ${f1(y + ty * u * .3)}l${f1(tx * u)} ${f1(ty * u)}M${f1(x - tx * u * 1.1)} ${f1(y - ty * u * 1.1)}h.01`; }
  });
  /* ---- 4. boş yerlere süs: yola, durağa, ada, başlığa en uzak nokta aranır */
  const kutu = (x, y, w, h) => ({ x: x + w / 2, y: y + h / 2, a: w / 2, b: h / 2, r: 0 }), uzak = (E, x, y, en) => { let m = 1e9; for (const e of E) { const d = Math.hypot(Math.max(0, Math.abs(x - e.x) - e.a), Math.max(0, Math.abs(y - e.y) - e.b)) - e.r; if (d < m) { m = d; if (m < en) return m; } } return m; };
  const bul = (E, x0, y0, x1, y1, ad, en) => { let z = null, m = en; for (let y = y0; y <= y1; y += ad) for (let x = x0; x <= x1; x += ad) { const d = Math.min(uzak(E, x, y, m), x - x0 + en + 5, x1 - x + en + 5, y - y0 + en + 5, y1 - y + en + 5); if (d > m + .5) { m = d; z = [x, y]; } } return z; };
  const yaz = (L, n, z, c) => `<text x="${f1(z[0])}" y="${f1(z[1])}" class="${c}" text-anchor="middle" dominant-baseline="central">${L[n % L.length]}</text>`, YE = S0.filter((p, i) => i % 2 === 0).map(p => ({ x: p.x, y: p.y, a: 0, b: 0, r: KY + 3 })); let kara = '', deniz = '', n1 = +H.dataset.g, n2 = 0;
  B.forEach((b, i) => {
    const h = b.a.querySelector('h2'), E = YE.filter(p => p.x > b.x - 20 && p.x < b.x + b.w + 20 && p.y > b.y - 20 && p.y < b.y + b.boy + 20); E.push(kutu(b.x + h.offsetLeft, b.y + h.offsetTop - 17, h.offsetWidth, h.offsetHeight)); [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(k => E.push({ x: b.x + k[0] * b.w, y: b.y + k[1] * b.boy, a: 0, b: 0, r: dar ? 14 : 24 }));
    b.P.forEach(p => { if (!p.n) return; const e = p.n.querySelector('b'), c = p.n.classList, w = e.offsetWidth, k = e.offsetHeight; E.push({ x: p.x, y: p.y, a: 0, b: 0, r: p.r + 7 }, c.contains('ust') ? kutu(p.x - w / 2, p.y - p.r - 6 - k, w, k) : c.contains('alt') ? kutu(p.x - w / 2, p.y + p.r + 8, w, k) : c.contains('sag') ? kutu(p.x + p.r + 7, p.y - k / 2, w, k) : kutu(p.x - p.r - 7 - w, p.y - k / 2, w, k)); });
    const r = dar ? 15 : 18; for (let q = 0; q < (dar ? 1 : dikey ? 2 : 4); q++) { const z = bul(E, b.x + r + 4, b.y + r + 6, b.x + b.w - r - 4, b.y + b.boy - r - 4, dar ? 7 : 10, r); if (!z) break; kara += yaz(SUSU, n1++, z, 'k'); E.push({ x: z[0], y: z[1], a: 0, b: 0, r: dar ? 26 : 74 }); }
  });
  { const E = B.map(b => kutu(b.x - 8, b.y - 20, b.w + 16, b.boy + 42)).concat(S0.filter((p, i) => i % 3 === 0).map(p => ({ x: p.x, y: p.y, a: 0, b: 0, r: KY + 14 }))), r = dar ? 14 : 17, h = H.clientHeight; for (let q = 0; q < (dar ? 5 : 6); q++) { const z = bul(E, r + 4, r + 6, W - r - 4, h - r - 6, dar ? 11 : 14, r); if (!z) break; deniz += yaz(DNZ, n2++, z, 'd'); E.push({ x: z[0], y: z[1], a: 0, b: 0, r: dar ? 130 : 190 }); } }
  /* ---- 5. çizim */
  const s = H.querySelector('.hrS'), y = H.querySelector('.hrY'), kp = Y.filter(e => e.k).map(e => { const p = e.p.map(f1); return `M${p[0]} ${p[1]}C${p.slice(2).join(' ')}`; }).join(''); [s, y].forEach(e => e.setAttribute('viewBox', `0 0 ${W} ${H.clientHeight}`));
  s.innerHTML = `<path d="${kp}" class="k0"/><path d="${kp}"/>${deniz}`;
  y.innerHTML = `<path d="${govde(0, son, KY + 1.5, 3, 1)}" class="t0"/><path d="${govde(0, son, KY, 3, 1)}" class="t1"/>${G.map(g => `<path d="${govde(g[0], g[1], KY, 3, 1)}" class="t2"/>`).join('')}<path d="${teker(KY * .45)}${teker(-KY * .45)}" class="t3"/><path d="${tas[1]}" class="t5"/><path d="${tas[0]}" class="t4"/><path d="${tas[2]}" class="t6"/><path d="${iz}" class="t8"/><path d="${ot}" class="t7"/>${kara}`;
  /* karakter yolun üstünde, sıradaki oyunun az gerisinde durur; yeni oyuna geçilince yoldan yürüyerek gider */
  const R = H.querySelector('.hrT'), ger = p => { let i = p.s; const on = T[T.indexOf(p) - 1], u = dikey && on && on.i === p.i ? (S0[on.s].s + S0[i].s) / 2 : S0[i].s - p.r - (dar ? 19 : 24); while (i > 0 && S0[i].s > u) i--; return i; }, d = T.find(p => p.n.classList.contains('sira')) || T[T.length - 1], id = d.n.dataset.oy || d.n.dataset.oyp, g = H.dataset.g, c = ger(d); R.style.left = f1(S0[c].x) + 'px'; R.style.top = f1(S0[c].y - (dikey ? 0 : 7)) + 'px';
  const e = eski && eski.g === g && eski.id !== id && T.find(p => p.n.dataset.oy === eski.id); eski = { g, id };
  if (e && R.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const a = ger(e), n = 16; R.animate(range(0, n).map(k => { const p = S0[Math.round(a + (c - a) * k / n)]; return { transform: `translate(${f1(p.x - S0[c].x)}px,${f1(p.y - S0[c].y - (k % 2 ? 9 : 0))}px)` }; }), { duration: Math.min(2600, 700 + Math.abs(S0[c].s - S0[a].s) * 5), easing: 'ease-in-out' }); }
  H.dataset.b = W + 'x' + H.clientHeight; H._yol = { S0, T, B, KY };
}
/* genişlik değişince ya da sayfa görünür olunca yollar yeniden çizilir */
const izle = el => { haritaC(el); if (el.dataset.hrOn) return; el.dataset.hrOn = '1'; const f = () => { const H = el.querySelector('.hr'); if (H && H.dataset.b !== H.clientWidth + 'x' + H.clientHeight) haritaC(el); }; if (window.ResizeObserver) new ResizeObserver(f).observe(el); else addEventListener('resize', f); };

O.ustK = g => `<div class="mcU">${K.karK()}${gunK(g)}</div>`; O.haritaK = haritaK; O.haritaC = izle; O.gunAc = gunAc;
O._m = { gunSor, bugun, kaydir, seri, get Q() { return Q; }, gunCevap };
})();
