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
  O.su.bitir(true); O.su.hazirla();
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
  const f = R.querySelector('.oyFb'); f.innerHTML = `<div class="oyFbI"><div class="oyFbT"><b>${ok ? '✓ Doğru!' : `Doğru Cevap: ${/<svg/.test(s.opts[s.a]) ? 'yeşil çerçeveli' : s.opts[s.a]}`}</b>${w ? `<div>${O.bag(w)}</div>` : ''}</div><button type="button" class="btn">${son ? 'Sonucu Gör' : ok ? 'Sıradaki Soru' : 'Anladım, Devam'}</button></div>`; f.className = 'oyFb sc ' + (ok ? 'good' : 'bad');
  if (innerHeight > innerWidth) { R.classList.add('ak'); if (R.scrollHeight > R.clientHeight + 1 || R.querySelector('.ptQ').offsetHeight > R.querySelector('.gnO').clientHeight + 1) R.classList.remove('ak'); }   /* dikey ekranda yer varsa çözüm kartın altında durur */
  const b = f.querySelector('.btn'); b.onclick = git; try { b.focus({ preventScroll: true }); } catch (e) {} if (!ok) O.su.ekran(R, f);
}
const SOZ = [['Olur böyle günler. Çözümlere bak, yarın gel!', 0], ['Fena değil! Çözümlere bir göz at.', 2], ['Güzel! Yarın beşte beş bekliyorum.', 3], ['Az kalsın hepsi! Yarın tamamlarız.', 4], ['Beşte beş! Tam öğrencim!', 5]];
/* once: bitirmeden önceki yıldız toplamı; null ise daha önce bitirilmiş günün özeti */
function gunSon(once) {
  O.su.bitir(true);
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
/* her ünite bir ada: oyunlar yol üzerinde sırayla durur (üçlü sıralar kıvrılarak iner), adanın sonunda Ali Hoca bekler */
const SUSU = ['🌴', '⛺', '🌵', '🏔️', '🍄', '🌻', '🗿', '🌳', '🎡', '🏰', '🌋', '🐚', '🎪'], DNZ = ['⛵', '🐬', '🐢', '🐳', '🦀', '🚤', '🐙'], S3 = 3;
const yer = j => { const r = Math.floor(j / S3), m = j % S3; return `grid-row:${r + 1};grid-column:${(r % 2 ? S3 - 1 - m : m) + 1}`; };
let eski = null;
function haritaK(g) {
  const z = O.ozet().sira, sira = z && z.id; let n = 0;
  return `<div class="hr" data-g="${g}"><svg class="hrS" aria-hidden="true"></svg>${O.T[g].map((t, i) => {
    const G = O.games.filter(x => x.g === g && x.t === t.k), v = S.kupaV(g, t.k), son = G.length, dolu = son + 1, bos = (S3 - dolu % S3) % S3;
    return `<section class="hrA oyTm" style="--c:${t.c}"><h2><i>${i + 1}</i><span>${t.ad}</span>${t.tag ? `<em>${t.tag}</em>` : ''}</h2><div class="hrD"><svg class="hrY" aria-hidden="true"></svg>${G.map((x, j) => { const y = sum(O.yildiz(x.id)); return `<button type="button" class="hrN${y ? ' var' : ''}${y === 9 ? ' tam' : ''}${x.id === sira ? ' sira' : ''}" data-oy="${x.id}" style="${yer(j)};--y:${Math.round(y / 9 * 100)}%" aria-label="${x.ad}. ${x.konu}. ${y ? y + ' yıldız' : 'Henüz oynanmadı'}${x.id === sira ? '. Sıradaki oyun' : ''}"><span class="hrI" aria-hidden="true">${x.ic}</span><b>${x.ad}</b>${y ? `<u aria-hidden="true">★ ${y}</u>` : ''}</button>`; }).join('')}<button type="button" class="hrN ali${v ? ' var' : ''}" data-oyp="${t.k}" style="${yer(son)}" aria-label="Ali Hoca'yı Yen. ${v ? 'Kupa kazanıldı' : 'Bu ünitenin kupası'}"><span class="hrI" aria-hidden="true"><img src="${S.RESIM}" width="560" height="514" alt="" draggable="false"></span><b>Ali Hoca'yı Yen</b><u aria-hidden="true">${v ? '🏆' : '⚔️'}</u></button>${range(1, bos).map(b => `<span class="hrZ" style="${yer(dolu + b - 1)}" aria-hidden="true">${SUSU[n++ % SUSU.length]}</span>`).join('')}</div></section>`; }).join('')}<span class="hrT" aria-hidden="true">${K.ciz(K.bende())}</span></div>`;
}
const f1 = U.f1;
/* öğenin ortası, kok'e göre. offset ile ölçülür: sayfa kayarak ya da büyüyerek açılırken de doğru çıkar */
const orta = (e, kok) => { let x = e.offsetWidth / 2, y = e.offsetHeight / 2; for (let o = e; o && o !== kok; o = o.offsetParent) { x += o.offsetLeft; y += o.offsetTop; } return [x, y]; };
function haritaC(el) {
  const H = el && el.querySelector('.hr'); if (!H || !H.clientWidth) return; H.dataset.b = H.clientWidth + 'x' + H.clientHeight;
  H.querySelectorAll('.hrD').forEach(D => {
    const w = D.clientWidth, h = D.clientHeight, P = [...D.querySelectorAll('.hrN')].map(n => orta(n.querySelector('.hrI'), D).concat(n.classList.contains('var'))), k = Math.min(58, w / 6 - 4); let y = `M${P[0][0]} ${P[0][1]}`, d = '';
    P.slice(1).forEach((b, i) => { const a = P[i], ayni = Math.floor(i / S3) === Math.floor((i + 1) / S3), m = f1((a[0] + b[0]) / 2), s = a[0] > w / 2 ? k : -k, e = ayni ? `C${m} ${a[1]} ${m} ${b[1]} ${b[0]} ${b[1]}` : `C${f1(a[0] + s)} ${a[1]} ${f1(b[0] + s)} ${b[1]} ${b[0]} ${b[1]}`; y += e; if (a[2]) d += `M${a[0]} ${a[1]}${e}`; });
    const s = D.querySelector('.hrY'); s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.innerHTML = `<path d="${y}" class="y0"/>${d ? `<path d="${d}" class="y1"/>` : ''}<path d="${y}" class="y2"/>`;
  });
  /* adalar arası deniz yolu */
  const A = [...H.querySelectorAll('.hrA')], s = H.querySelector('.hrS'); let y = '', t = ''; A.slice(1).forEach((b, i) => { const a = A[i], p = orta(a.querySelector('.ali .hrI'), H), q = orta(b.querySelector('.hrI'), H), son = a.offsetTop + a.offsetHeight, alt = b.offsetTop >= son - 2; y += alt ? `M${f1(p[0])} ${f1(p[1])}C${f1(p[0])} ${f1(p[1] + 90)} ${f1(q[0])} ${f1(q[1] - 110)} ${f1(q[0])} ${f1(q[1])}` : `M${f1(p[0])} ${f1(p[1])}C${f1(p[0] + 80)} ${f1(p[1])} ${f1(q[0] - 80)} ${f1(q[1])} ${f1(q[0])} ${f1(q[1])}`; if (alt) t += `<text x="${f1(a.offsetLeft + a.offsetWidth * (i % 2 ? .23 : .77))}" y="${f1((son + b.offsetTop + 9) / 2)}" text-anchor="middle" dominant-baseline="central">${DNZ[i % DNZ.length]}</text>`; });
  s.setAttribute('viewBox', `0 0 ${H.clientWidth} ${H.clientHeight}`); s.innerHTML = `<path d="${y}"/>${t}`;
  /* karakter sıradaki oyunun başında durur; yeni oyuna geçilince oraya zıplar */
  const T = H.querySelector('.hrT'), n = H.querySelector('.sira') || A[A.length - 1].querySelector('.ali'), yan = e => { const p = orta(e.querySelector('.hrI'), H), dar = e.offsetWidth < 92, x = dar ? 25 : 43; return [p[0] + (+e.style.gridRowStart % 2 ? -x : x), p[1] - (dar ? 22 : 7)]; }, c = yan(n), id = n.dataset.oy || n.dataset.oyp, g = H.dataset.g; T.style.left = c[0] + 'px'; T.style.top = c[1] + 'px';
  const o = eski && eski.g === g && eski.id !== id && H.querySelector(`[data-oy="${eski.id}"]`); eski = { g, id };
  if (o && T.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const p = yan(o), x = p[0] - c[0], z = p[1] - c[1]; T.animate([0, .25, .5, .75, 1].map((k, i) => ({ transform: `translate(${x * (1 - k)}px,${z * (1 - k) - (i % 2 ? 26 : 0)}px)` })), { duration: 1100, easing: 'ease-in-out' }); }
}
/* genişlik değişince ya da sayfa görünür olunca yollar yeniden çizilir */
const izle = el => { haritaC(el); if (el.dataset.hrOn) return; el.dataset.hrOn = '1'; const f = () => { const H = el.querySelector('.hr'); if (H && H.dataset.b !== H.clientWidth + 'x' + H.clientHeight) haritaC(el); }; if (window.ResizeObserver) new ResizeObserver(f).observe(el); else addEventListener('resize', f); };

O.ustK = g => `<div class="mcU">${K.karK()}${gunK(g)}</div>`; O.haritaK = haritaK; O.haritaC = izle; O.gunAc = gunAc;
O._m = { gunSor, bugun, kaydir, seri, get Q() { return Q; }, gunCevap };
})();
