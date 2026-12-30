/* KRC Oyunlarım — çekirdek: yardımcılar, ses, oyun listesi ve oyun ekranı.
   Oyun motorları motor.js'te, sınıf sınıf oyunlar g5.js … g8.js'te, lise durakları lise.js ve l9*.js'te. Önce harita (liste.js) gelir, bakılan sınıfın oyunları arkadan yüklenir; sırası app.js'te (OYF1, OYF2, oyGer). */
(function () {
'use strict';
const O = window.KRCOyun = { games: [], byId: {}, E: {}, H: {}, U: null, T: { 5: [], 6: [], 7: [], 8: [], 9: [], 10: [], 11: [], 12: [] }, var: {}, iste: null, get tam() { return !O.iste || !!O.var[grade]; } };

/* ---------- yardımcılar ---------- */
let seed = null;
const rnd = () => { if (seed === null) return Math.random(); seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = a => a[Math.floor(rnd() * a.length)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
const take = (a, n) => shuf(a).slice(0, n);
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
const lcm = (a, b) => a / gcd(a, b) * b;
const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const factors = n => { const f = []; let p = 2; while (n > 1) { while (n % p === 0) { f.push(p); n /= p; } p++; } return f; };
const divisors = n => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
const sum = a => a.reduce((x, y) => x + y, 0);

/* kesirli sayı: hep sadeleşmiş, payda pozitif */
class Q {
  constructor(n, d) { d = d === undefined ? 1 : d; if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; this.n = n / g; this.d = d / g; }
  add(o) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Q(this.n * o.n, this.d * o.d); }
  div(o) { return new Q(this.n * o.d, this.d * o.n); }
  eq(o) { return this.n === o.n && this.d === o.d; }
  get v() { return this.n / this.d; }
  toString() { return this.n + '/' + this.d; }
}
const q = (n, d) => new Q(n, d);

/* ---------- yazım: Türkçe sayı, kesir, üs, kök ---------- */
const NB = '\u00A0';
const grp = s => s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, NB) : s;
/* sayı → "12 345,6" (en çok md ondalık basamak; float artığı bırakmaz) */
const num = (x, md) => {
  md = md === undefined ? 6 : md; const neg = x < 0; let s = Math.abs(x).toFixed(md);
  if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
  const p = s.split('.'); s = grp(p[0]) + (p[1] ? ',' + p[1] : '');
  return (neg && s !== '0' ? '−' : '') + s;
};
const par = x => x < 0 ? '(' + num(x) + ')' : num(x);
const fr = (n, d) => { const neg = n < 0 !== d < 0 && n !== 0; n = Math.abs(n); d = Math.abs(d); return `<span class="fr" role="img" aria-label="${neg ? 'eksi ' : ''}${n} bölü ${d}">${neg ? '<u>−</u>' : ''}<span><i>${num(n)}</i><i>${num(d)}</i></span></span>`; };
const mix = (w, n, d) => { const neg = w < 0; w = Math.abs(w); return `<span class="mx">${neg ? '−' : ''}${w ? num(w) : ''}${fr(n, d)}</span>`; };
/* Q → tam sayı ya da kesir (tam: bileşikse tam sayılı yaz) */
const qh = (x, tam) => { if (x.d === 1) return num(x.n); const a = Math.abs(x.n); if (tam && a > x.d) return mix((x.n < 0 ? -1 : 1) * Math.floor(a / x.d), a % x.d, x.d); return fr(x.n, x.d); };
const up = (b, e) => `${b}<sup>${typeof e === 'number' ? num(e) : e}</sup>`;
const kok = (x, k) => `<span class="kk">${k === undefined || k === 1 ? '' : k}<span class="kks">√</span><span class="ko">${x}</span></span>`;
const yuz = x => '%' + num(x);
const dev = (a, b) => `${a}<span class="ov">${b}</span>`; /* devirli ondalık: 0,3̅ */
/* cebirsel terim: 3x, −x, x² */
const term = (k, v, first) => { if (k === 0) return ''; const s = k < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + '); const a = Math.abs(k); return s + (v ? (a === 1 ? '' : num(a)) + v : num(a)); };
const poly = (...ts) => { let s = ''; ts.forEach(([k, v]) => { if (k) s += term(k, v, !s); }); return s || '0'; };
const X = '<var>x</var>';

/* seçenekler: doğru cevap + birbirinden farklı çeldiriciler. vals sayısal/metin anahtar, f: gösterim */
function opts(correct, cands, f, n, extra) {
  n = n || 4; f = f || (x => num(x)); const key = x => x instanceof Q ? x.toString() : typeof x === 'number' ? num(x, 8) : String(x);
  const seen = new Set([key(correct)]), out = [];
  const add = c => { if (c === undefined || c === null || (typeof c === 'number' && !isFinite(c))) return; const k = key(c); if (seen.has(k) || out.length >= n - 1) return; seen.add(k); out.push(c); };
  cands.forEach(add);
  if (out.length < n - 1) { for (let i = 0; i < 200 && out.length < n - 1; i++) { const c = extra ? extra() : typeof correct === 'number' ? correct + pick([-1, 1]) * int(1, Math.max(3, Math.ceil(Math.abs(correct) * 0.3))) : undefined; if (typeof correct === 'number' && correct >= 0 && c < 0) continue; add(c); } }
  const all = shuf([correct].concat(out));
  return { opts: all.map(f), a: all.indexOf(correct), vals: all };
}
/* sayının okunuşu */
const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'], BOL = ['', 'bin', 'milyon', 'milyar'];
function oku(n) {
  if (n === 0) return 'sıfır'; const w = []; let g = 0;
  while (n > 0) { const u = n % 1000; if (u) { const y = Math.floor(u / 100), o = Math.floor(u % 100 / 10), b = u % 10, p = []; if (y) { if (y > 1) p.push(BIR[y]); p.push('yüz'); } if (o) p.push(ON[o]); if (b) p.push(BIR[b]); if (g === 1 && u === 1) p.length = 0; if (g) p.push(BOL[g]); w.unshift(p.join(' ')); } n = Math.floor(n / 1000); g++; }
  return w.join(' ');
}
/* sayıya gelen ek: ek(6,'in') → 6'nın · tip: in, e, i, de, den */
const EKT = { bir: 'in e i de den', iki: 'nin ye yi de den', 'üç': 'ün e ü te ten', 'dört': 'ün e ü te ten', 'beş': 'in e i te ten', 'altı': 'nın ya yı da dan', yedi: 'nin ye yi de den', sekiz: 'in e i de den', dokuz: 'un a u da dan', on: 'un a u da dan', yirmi: 'nin ye yi de den', otuz: 'un a u da dan', 'kırk': 'ın a ı ta tan', elli: 'nin ye yi de den', 'altmış': 'ın a ı ta tan', 'yetmiş': 'in e i te ten', seksen: 'in e i de den', doksan: 'ın a ı da dan', 'yüz': 'ün e ü de den', bin: 'in e i de den', milyon: 'un a u da dan', milyar: 'ın a ı da dan', 'sıfır': 'ın a ı da dan' };
const ek = (n, t) => { const w = oku(Math.abs(Math.round(n))).split(' ').pop(); return "'" + EKT[w].split(' ')[['in', 'e', 'i', 'de', 'den'].indexOf(t)]; };
/* kesrin iyelik eki, paya göre: 1/5'i, 2/5'si, 3/4'ü */
const iye = n => "'" + ({ 1: 'i', 2: 'si', 3: 'ü', 4: 'ü', 5: 'i', 6: 'sı', 7: 'si', 8: 'i', 9: 'u', 10: 'u' }[n] || 'i');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- çizim ---------- */
const svg = (w, h, inner, cls, at) => `<svg viewBox="0 0 ${w} ${h}" class="oySvg ${cls || ''}" ${at || ''}>${inner}</svg>`;
const P2 = (cx, cy, r, deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy - r * Math.sin(deg * Math.PI / 180)];
const f1 = x => Math.round(x * 100) / 100;
/* a1°→a2° (saat yönünün tersine) daire dilimi */
const sector = (cx, cy, r, a1, a2) => { if (a2 - a1 >= 359.999) return `M${f1(cx - r)} ${f1(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; const [x1, y1] = P2(cx, cy, r, a1), [x2, y2] = P2(cx, cy, r, a2); return `M${f1(cx)} ${f1(cy)}L${f1(x1)} ${f1(y1)}A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 0 ${f1(x2)} ${f1(y2)}Z`; };
const arc = (cx, cy, r, a1, a2) => { const [x1, y1] = P2(cx, cy, r, a1), [x2, y2] = P2(cx, cy, r, a2); return `M${f1(x1)} ${f1(y1)}A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 0 ${f1(x2)} ${f1(y2)}`; };
const txt = (x, y, s, cls, at) => `<text x="${f1(x)}" y="${f1(y)}" class="${cls || 'tx'}" text-anchor="middle" dominant-baseline="central" ${at || ''}>${s}</text>`;
const line = (x1, y1, x2, y2, cls) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" class="${cls || 'ln'}"/>`;
const poly2 = (pts, cls) => `<polygon points="${pts.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" class="${cls || 'sh'}"/>`;
const dot = (x, y, r, cls) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" class="${cls || 'dt'}"/>`;
/* çizim içinde kesir */
const sfr = (x, y, n, d, s, cls) => { s = s || 13; const neg = n < 0; n = Math.abs(n); const w = String(Math.max(n, d)).length * s * 0.36 + 3; return `<g class="${cls || 'tx'}" font-size="${s}">${neg ? `<text x="${f1(x - w - 4)}" y="${f1(y)}" text-anchor="middle" dominant-baseline="central">−</text>` : ''}<text x="${f1(x)}" y="${f1(y - s * 0.62)}" text-anchor="middle" dominant-baseline="central">${n}</text><line x1="${f1(x - w)}" x2="${f1(x + w)}" y1="${f1(y)}" y2="${f1(y)}" class="frl"/><text x="${f1(x)}" y="${f1(y + s * 0.68)}" text-anchor="middle" dominant-baseline="central">${d}</text></g>`; };
/* açı yayı + etiketi: köşe V, iki yön (derece) */
const angMark = (vx, vy, a1, a2, r, label, cls, lr) => { while (a2 < a1) a2 += 360; const m = (a1 + a2) / 2, [lx, ly] = P2(vx, vy, lr || r + 16, m); if (Math.abs(a2 - a1 - 90) < 0.01 && label === 'dik') { const p = P2(vx, vy, 14, a1), s = P2(vx, vy, 14, a2), c = [p[0] + s[0] - vx, p[1] + s[1] - vy]; return `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(c[0])} ${f1(c[1])}L${f1(s[0])} ${f1(s[1])}" class="ar ${cls || ''}"/>`; } return `<path d="${sector(vx, vy, r, a1, a2)}" class="af ${cls || ''}"/><path d="${arc(vx, vy, r, a1, a2)}" class="ar ${cls || ''}"/>${label ? txt(lx, ly, label, 'tx al ' + (cls || '')) : ''}`; };

/* ---------- son sorulan sorular: aynı oyun yeniden açılınca önce hiç sorulmamışlar gelir (yalnız bu cihazda) ---------- */
const GKEY = 'krcGor', GMAX = 160, GSEV = 60;
let gor = (() => { try { const o = JSON.parse(localStorage.getItem(GKEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } })();
const kisa = s => { let h = 5381; s = String(s); for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const gorL = () => { const L = S && S.g ? gor[S.g.id + '/' + S.lv] : null; return Array.isArray(L) ? L : []; };
const gorE = (k, b) => { const a = b || S.g.id + '/' + S.lv, h = kisa(k), L = (Array.isArray(gor[a]) ? gor[a] : []).filter(x => x !== h); L.push(h); delete gor[a]; gor[a] = L.slice(-GMAX); const K = Object.keys(gor); K.slice(0, Math.max(0, K.length - GSEV)).forEach(x => { delete gor[x]; }); try { localStorage.setItem(GKEY, JSON.stringify(gor)); } catch (e) {} };
/* oyun dışı kullanım (karsi.js): a anahtarlı listede sorunun yeri (−1: hiç sorulmadı) ve ekleme */
O.gor = { yer: (a, k) => (Array.isArray(gor[a]) ? gor[a] : []).indexOf(kisa(k)), ekle: (a, k) => gorE(k, a) };
/* hazır listeyi karıştırır, daha önce sorulmamışları öne alır; f: soru anahtarı (görevin k'si) */
const az = (L, f) => { const G0 = gorL(), k = f || (z => Array.isArray(z) ? z[0] : z), P = shuf(L); return G0.length ? P.map((z, i) => [z, G0.indexOf(kisa(k(z))), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]) : P; };

O.U = { rnd, int, pick, shuf, take, az, gcd, lcm, isPrime, factors, divisors, range, sum, Q, q, num, par, fr, mix, qh, up, kok, yuz, dev, term, poly, X, opts, oku, ek, iye, esc, NB,
  svg, P2, f1, sector, arc, txt, line, poly2, dot, sfr, angMark, seed: s => { seed = s === null ? null : s >>> 0; } };

/* ---------- kayıt: yıldızlar bu cihazda tutulur ---------- */
const KEY = 'krcOyun';
let store = (() => { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } })();
if (!store.s || typeof store.s !== 'object') store.s = {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
const starsOf = id => { const a = Array.isArray(store.s[id]) ? store.s[id] : []; return [0, 1, 2].map(i => Math.max(0, Math.min(3, +a[i] || 0))); };
const starSum = id => sum(starsOf(id));

/* ---------- ses ---------- */
let AC = null;
function tone(f, t0, d, type, v, f2) {
  if (store.mute) return;
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; if (!AC) AC = new C(); if (AC.state === 'suspended') AC.resume();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (t0 || 0); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.16, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.03);
  } catch (e) {}
}
const vib = p => { if (store.mute) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const snd = {
  ok() { tone(660, 0, 0.14, 'triangle', 0.18); tone(990, 0.09, 0.22, 'triangle', 0.18); vib(15); },
  no() { tone(210, 0, 0.24, 'sawtooth', 0.07, 130); vib([50, 40, 50]); },
  tap() { tone(520, 0, 0.05, 'triangle', 0.09); },
  pop() { tone(900, 0, 0.09, 'square', 0.06, 240); vib(8); },
  hop() { tone(330, 0, 0.13, 'sine', 0.14, 620); },
  cek() { tone(150, 0, 0.15, 'triangle', 0.13, 108); tone(196, 0.11, 0.13, 'triangle', 0.09, 128); },
  sil(k) { tone(k ? 760 : 620, 0, 0.12, 'sine', 0.06, k ? 560 : 840); tone(k ? 1140 : 930, 0.02, 0.09, 'triangle', 0.02, k ? 840 : 1260); },
  tebes() { [0, 1, 2, 3, 4].forEach(i => tone(1500 + i % 3 * 190, i * 0.09, 0.04, 'triangle', 0.03, 1280)); },
  plop() { tone(300, 0, 0.17, 'sine', 0.24, 82); tone(430, 0.09, 0.07, 'sine', 0.11, 960); tone(560, 0.18, 0.06, 'sine', 0.09, 1200); tone(390, 0.27, 0.07, 'sine', 0.07, 880); vib(20); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.16)); vib([20, 40, 20, 40, 60]); },
  end() { [440, 370, 294].forEach((f, i) => tone(f, i * 0.16, 0.26, 'triangle', 0.12)); }
};

O.snd = snd;

/* ---------- oyun kaydı ---------- */
O.tema = (g, L) => { O.T[g] = L; };
O.UN = g => O.T[g].filter(t => !t.tek); /* kupası olan üniteler; tek: Bursluluk gibi yalnız durağı olan ada (Ali Hoca, Düello, Günün 5 Sorusu yok) */
O.add = o => { const v = O.byId[o.id]; if (v) Object.assign(v, o); else { O.games.push(o); O.byId[o.id] = o; } };
/* liste.js: haritaya yeten bilgiler. Oyunların kendisi (motorlar, sorular) arkadan gelir ve aynı kaydın üstüne yazılır */
O.liste = (T, L) => { Object.assign(O.T, T); L.forEach(([g, t, id, ic, ad, konu, l]) => O.add(Object.assign({ g, t, id, ic, ad, konu }, l ? { lgs: true } : {}))); };
/* sınıfın oyunları (d: LGS ve Bursluluk durakları) henüz gelmediyse app.js hemen indirir (O.iste); dokunulan düğme o sırada yanıp söner, gelince oyun açılır. Son dokunulan geçerli; sayfadan çıkıldıysa açılmaz */
let bekN = 0;
const tamken = (f, b, g, d) => { g = g || grade; if (!O.iste || O.var[g + (d ? 'd' : '')]) { f(); return; } const n = ++bekN; if (b) b.classList.add('oyBk'); const bit = () => { if (b) b.classList.remove('oyBk'); }; O.iste(g, d).then(() => { bit(); if (n === bekN && !R && !(b && !b.offsetParent)) f(); }, bit); };
const LV = ['Kolay', 'Orta', 'Zor'];

/* ---------- liste ---------- */
let listEl = null, kac = store.m === 2 ? 2 : 1, grade = +store.g >= 5 && +store.g <= 12 ? Math.floor(+store.g) : 5;
const SNF = () => Object.keys(O.T).map(Number).filter(g => O.T[g].length); /* oyunu olan sınıflar */
const stars9 = id => { const a = starsOf(id); return `<span class="oySt" role="img" aria-label="${sum(a)} yıldız, en çok 9">${a.map(n => `<i>${'★'.repeat(n)}<em>${'★'.repeat(3 - n)}</em></i>`).join('')}</span>`; };
function list(el, keep) {
  if (!el) return; listEl = el; const sc = el.scrollTop, sp = el.parentElement ? el.parentElement.scrollTop : 0;
  if (!O.T[grade].length) grade = 5; const L = O.games.filter(x => x.g === grade), got = sum(L.map(x => starSum(x.id))), lise = grade > 8;
  let h = `<div class="oyGr snf" role="group" aria-label="Sınıf seç">${SNF().map(g => `${g === 9 ? '<i></i>' : ''}<button type="button" data-oyg="${g}" aria-pressed="${g === grade}" aria-label="${g}. sınıf">${g}</button>`).join('')}</div>
    <div class="oyGr oyKac" role="group" aria-label="Kaç kişi oynayacak">${[[1, '👤 Tek Kişilik'], [2, '👥 İki Kişilik']].map(([n, a]) => `<button type="button" data-oyk="${n}" aria-pressed="${n === kac}">${a}</button>`).join('')}</div>`;
  const liste = store.gr === 'l'; /* Tek Kişilik: harita (varsayılan) ya da liste */
  if (kac === 1) h += `${O.ustK(grade)}<p class="oyInfo"><b>${grade}. Sınıf · ${L.length} ${lise ? 'durak' : 'oyun'}</b><span>🏆 ${O.kupaS(grade)} / ${O.UN(grade).length} &nbsp; ★ ${got} / ${L.length * 9}</span><button type="button" class="oyGor" data-oyv aria-label="${liste ? 'Haritayı göster' : 'Listeyi göster'}">${liste ? '🗺️' : '☰'}</button></p>`; else h += O.ikiliK(grade);
  if (kac === 1 && !liste) h += O.haritaK(grade);
  if (kac === 1 && liste) O.T[grade].forEach((t, i) => {
    const G = L.filter(x => x.t === t.k); if (!G.length) return;
    h += `<section class="oyTm" style="--c:${t.c}"><h2><i>${i + 1}</i><span>${t.ad}</span>${t.tag ? `<em>${t.tag}</em>` : ''}</h2><div class="oyGrid">${G.map(x => `<button type="button" class="oyCard" data-oy="${x.id}"><span class="oyIc" aria-hidden="true">${O.simge(x)}</span><b>${x.ad}</b><small>${x.konu}</small>${stars9(x.id)}</button>`).join('')}</div>${t.tek ? '' : O.patronK(grade, t)}</section>`;
  });
  if (grade === 8 && kac === 1) h += `<p class="oyNote">2026-2027'de 8. sınıflar LGS programını işliyor; oyunlar LGS ünitelerine göre sıralı. <b>Maarif</b> bölümünde yeni programın ek konuları var.</p>`;
  el.innerHTML = h; O.haritaC(el);
  if (!el.dataset.oyOn) { el.dataset.oyOn = '1'; el.addEventListener('click', e => {
    const a = e.target.closest('[data-oyg]'), b = e.target.closest('[data-oy]'), k = e.target.closest('[data-oyk]'), p = e.target.closest('[data-oyp]'), d = e.target.closest('[data-oyd]'), v = e.target.closest('[data-oyv]');
    if (k) { kac = +k.dataset.oyk; store.m = kac; save(); snd.tap(); list(el, true); const y = el.querySelector('[data-oyk][aria-pressed=true]'); if (y) y.focus({ preventScroll: true }); return; }
    if (v) { store.gr = store.gr === 'l' ? 'h' : 'l'; save(); snd.tap(); list(el, true); const y = el.querySelector('[data-oyv]'); if (y) y.focus({ preventScroll: true }); return; }
    const z = e.target.closest('[data-oygun]'); if (z) { tamken(() => O.gunAc(grade), z); return; } if (e.target.closest('[data-oykr]')) { O.krk.ac(); return; }
    if (p) { tamken(() => O.patron(grade, p.dataset.oyp), p); return; } if (d) { tamken(() => O.duello(grade, d.dataset.oyd), d); return; }
    if (a) { grade = +a.dataset.oyg; store.g = grade; save(); list(el); el.scrollTop = 0; if (el.parentElement) el.parentElement.scrollTop = 0; }
    else if (b) open(b.dataset.oy, undefined, b);
  }); }
  if (keep) { el.scrollTop = sc; if (el.parentElement) el.parentElement.scrollTop = sp; }
  if (O.degis) O.degis();
}
/* sekmeye dönüşte hiçbir şey değişmediyse (yıldız, süs, seçim, gün) sayfa yeniden çizilmez; genişlik değişirse yolları macera.js kendisi çizer */
const izi = () => JSON.stringify(store) + '|' + new Date().toDateString();
O.mount = el => { if (el === listEl && el.firstElementChild && el._iz === izi()) { if (O.degis) O.degis(); return; } list(el, true); el._iz = izi(); };
/* seçili sınıfın yıldızları ve sıradaki oyun: önce hiç yıldızı olmayan, hepsi oynandıysa yıldızı eksik ilk oyun (listedeki sırayla) */
O.ozet = () => { const L = O.games.filter(x => x.g === grade), S = [].concat(...O.T[grade].map(t => L.filter(x => x.t === t.k))), n = S.find(x => !starSum(x.id)) || S.find(x => starSum(x.id) < 9); return { g: grade, s: sum(L.map(x => starSum(x.id))), m: L.length * 9, sira: n ? { id: n.id, ad: n.ad } : null }; };
O.simge = x => x.g > 8 && !x.lgs ? `<i class="lsm">${x.ic}</i>` : x.ic; /* lisede matematik işareti (harita ilk açılışta liste.js'ten çizilir, orada da aynı görünsün) */
O.info = () => { const L = O.games.filter(x => x.g === grade); return { g: grade, n: L.length, s: sum(L.map(x => starSum(x.id))) }; };

/* ---------- oyun ekranı ---------- */
let R = null, G = null, S = null, scr = '', lastFocus = null;
const $q = (s, r) => (r || R).querySelector(s);
let ozel = null; /* karşılaşma ekranı (karsi.js): { geri, tus, tik, kapat } */
function kur() {
  if (!R) {
    lastFocus = document.activeElement;
    R = document.createElement('div'); R.className = 'oyPlay no-math'; R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true');
    document.body.appendChild(R); document.documentElement.classList.add('oyOpen');
    R.addEventListener('click', onClick); addEventListener('keydown', onKey);
    try { history.pushState({ oyun: 1 }, ''); } catch (e) {}
  }
}
function open(id, lv, b) {
  const x = O.byId[id], g = x ? x.g : parseInt(String(id).slice(1), 10), d = !!(x && x.lgs); if (!(g >= 5 && g <= 12)) return;
  if (O.iste && !O.var[g + (d ? 'd' : '')]) { tamken(() => open(id, lv), b, g, d); return; }
  G = O.byId[id]; if (!G || !G.gen) return; kur();
  R.setAttribute('aria-label', G.ad); R.style.setProperty('--c', temaOf(G).c);
  if (lv === undefined) intro(); else play(lv);
}
const temaOf = g => O.T[g.g].find(t => t.k === g.t) || { c: '#E3913B', ad: '' };
function destroy() {
  if (!R) return; stop(); if (O.lise) O.lise.kapat(); if (ozel) { const z = ozel; ozel = null; z.kapat(); } R.remove(); R = null; scr = ''; document.documentElement.classList.remove('oyOpen'); removeEventListener('keydown', onKey);
  if (listEl && listEl.isConnected) list(listEl, true);
  try { if (O.onclose) O.onclose(); } catch (e) {}
  try { const c = listEl && G && listEl.querySelector(`[data-oy="${G.id}"]`); (c || lastFocus) && (c || lastFocus).focus({ preventScroll: true }); } catch (e) {}
}
/* ✕ ve telefonun geri tuşu: oyundaysa oyun girişine, girişteyse listeye döner */
function close() { if (!R) return; if (history.state && history.state.oyun) { try { history.back(); return; } catch (e) {} } back(); }
function back() { const w = $q('.oyPen'); if (w) { w.kapat(); try { history.pushState({ oyun: 1 }, ''); } catch (e) {} return; } if (ozel) { if (ozel.geri()) { try { history.pushState({ oyun: 1 }, ''); } catch (e) {} } else destroy(); return; } if (scr === 'play') { intro(); try { history.pushState({ oyun: 1 }, ''); } catch (e) {} } else destroy(); }
addEventListener('popstate', () => { if (R) back(); });
O.ekran = (ad, c, z) => { kur(); stop(); S = null; G = null; ozel = z; scr = 'ozel'; R.className = 'oyPlay no-math'; R.setAttribute('aria-label', ad); R.style.setProperty('--c', c); R.scrollTop = 0; return R; };
O.kok = () => R; O.yildiz = starsOf; O.kayit = () => store; O.kaydet = save; O.sndBtn = () => sndBtn(); O.pencere = (a, b) => pencere(a, b);
/* karşılaşmadan listeye: telefonun geri tuşuyla aynı yol */
O.sayac = () => {}; /* oyun başlayınca app.js'teki kullanım sayacı: yalnız oyunun adı gider */
O.cik = () => { if (ozel) ozel.geri = () => false; close(); };
O.open = open; O.close = () => { if (R) { scr = ''; destroy(); } };
function onKey(e) { const w = $q('.oyPen'); if (w) { if (e.key === 'Escape') { e.preventDefault(); w.kapat(); } return; } if (e.key === 'Escape') { e.preventDefault(); close(); return; } if (ozel) { ozel.tus(e); return; } if (S && S.key && scr === 'play' && !S.lock) S.key(e); else if (S && S.lock && scr === 'play' && (e.key === 'Enter')) { const b = $q('.oyFb .btn'); if (b && document.activeElement !== b) { e.preventDefault(); b.click(); } } }
function onClick(e) {
  const b = e.target.closest('[data-o]'); if (!b) { if (ozel) ozel.tik(e); return; } const a = b.dataset.o;
  if (a === 'x') close(); else if (a === 'lv') { snd.tap(); play(+b.dataset.lv); } else if (a === 'list') { scr = ''; close(); }
  else if (a === 'again') play(S ? S.lv : 0); else if (a === 'intro') intro();
  else if (a === 'tak') O.krk.tak(b);
  else if (a === 'snd') { store.mute = store.mute ? 0 : 1; save(); b.textContent = store.mute ? '🔇' : '🔊'; b.setAttribute('aria-label', store.mute ? 'Sesi aç' : 'Sesi kapat'); snd.tap(); }
}
const sndBtn = () => `<button type="button" class="oyBt oySnd" data-o="snd" aria-label="${store.mute ? 'Sesi aç' : 'Sesi kapat'}">${store.mute ? '🔇' : '🔊'}</button>`;
function intro() {
  stop(); scr = 'intro'; const st = starsOf(G.id), t = temaOf(G); if (G.lise) { son(); O.lise.ac(R, G, { t, st, LV }); return; } R.className = 'oyPlay no-math';
  R.innerHTML = `<div class="oyTop"><button type="button" class="oyBt" data-o="x" aria-label="Oyunlara dön">✕</button><span class="oyTt">${G.g}. sınıf · ${t.ad}</span>${sndBtn()}</div>
    <div class="oyIntro"><div class="oyHero"><span class="oyBig" aria-hidden="true">${G.ic}</span><div><h2>${G.ad}</h2><p>${G.konu}</p></div></div>
      <div class="oyBox"><h3>Nasıl Oynanır?</h3><p>${G.nasil}</p></div>
      <div class="oyBox oyHat"><h3>💡 Hatırla</h3>${G.hatirla.map(x => `<p>${x}</p>`).join('')}</div>
      <div class="oyLvs${G.tt ? ' tek' : ''}">${(G.tt ? ['Teste Başla'] : LV).map((l, i) => `<button type="button" class="oyLv" data-o="lv" data-lv="${i}"><b>${l}</b><small>${G.lv[i]}</small><span class="oyS3" role="img" aria-label="${st[i]} yıldız">${'★'.repeat(st[i])}<em>${'★'.repeat(3 - st[i])}</em></span></button>`).join('')}</div>
      ${G.kod ? `<p class="oyKod">${G.kod}</p>` : ''}</div>`;
  R.scrollTop = 0; const b = $q('.oyLv'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {}
}
function stop() { if (S) { S.timers.forEach(clearTimeout); S.timers = []; S.tok++; if (S.cur && S.cur.end) try { S.cur.end(); } catch (e) {} S.cur = null; S.key = null; } }
/* ana sayfadaki “Son oynadığın” kartı ve lise haritasındaki “Devam Et” buradan okur */
function son(lv) { store.last = { id: G.id, ad: G.tt ? `${G.konu} Testi` : G.ad, ic: G.ic, konu: G.konu, g: G.g, c: temaOf(G).c, lv: lv || 0 }; if (G.lise) { if (!store.ld || typeof store.ld !== 'object') store.ld = {}; store.ld[G.g] = G.id; } save(); }
function play(lv) {
  son(lv); if (G.lise && O.lise) { O.lise.kapat(); G._s = 's'; }
  stop(); scr = 'play'; O.sayac(G.id); R.className = 'oyPlay no-math';
  S = { g: G, lv, i: 0, n: typeof G.n === 'function' ? G.n(lv) : Array.isArray(G.n) ? G.n[lv] : G.n || 8, lives: 3, pts: 0, streak: 0, best: 0, right: 0, keys: new Set(), tok: 0, timers: [], lock: false, part: 0, cur: null, key: null };
  R.innerHTML = `<div class="oyTop"><button type="button" class="oyBt" data-o="x" aria-label="Oyundan çık">✕</button>
      <div class="oyTrack" role="img" aria-label="İlerleme"><i></i><span class="oyRun" aria-hidden="true">${G.run || '🏃'}</span><span class="oyFin" aria-hidden="true">🏁</span></div>
      <div class="oyLife" role="img" aria-label="3 can"><i>❤️</i><i>❤️</i><i>❤️</i></div>${sndBtn()}</div>
    <div class="oyMain"><div class="oyQ"></div><div class="oyS"></div><div class="oyC"></div></div><div class="oyFb" role="status" aria-live="polite"></div>`;
  next();
}
function prog() { const p = Math.min(1, (S.i + S.part) / S.n) * 100; const t = $q('.oyTrack'); if (t) t.style.setProperty('--p', p + '%'); }
function life() { const L = $q('.oyLife'); if (!L) return; [...L.children].forEach((h, i) => h.classList.toggle('off', i >= S.lives)); L.setAttribute('aria-label', S.lives + ' can'); }
const later = (fn, ms) => { const s = S, tok = s.tok, id = setTimeout(() => { if (S === s && s.tok === tok && R) fn(); }, ms); s.timers.push(id); return id; };
function next() {
  stop(); hideFb(); S.lock = false; S.part = 0; prog();
  if (S.i >= S.n) { finish(true); return; }
  /* bu oyunda çıkmamış ve daha önce de sorulmamış soru aranır; hepsi sorulduysa en eskisi gelir */
  const L = gorL(); let t, k, by = 1e9, ayni = 0, on; for (let c = 0; c < 60 && ayni < 6; c++) { const y = G.gen(S.lv, S.i, S), z = y.k || y.q; ayni = z === on ? ayni + 1 : 0; on = z; const p = S.keys.has(z) ? 1e8 : L.indexOf(kisa(z)); if (p < by) { by = p; t = y; k = z; } if (p < 0) break; }
  S.keys.add(k); S.t = t; gorE(k);
  const Q0 = $q('.oyQ'), St = $q('.oyS'), Co = $q('.oyC'); Q0.innerHTML = ''; St.innerHTML = ''; Co.innerHTML = ''; St.className = 'oyS'; Co.className = 'oyC'; St.removeAttribute('style'); $q('.oyMain').className = 'oyMain e-' + (t.e || G.e);
  if (t.q) Q0.innerHTML = bag(t.q);
  S.cur = O.E[t.e || G.e](t, api(S.tok)) || {};
}
/* sayı ile birimi satır sonunda ayrılmasın */
/* satır sonu: sayı ile birimi ayrılmaz, işlem işareti satır başına düşmez (“− 135°” eksi 135 diye okunmasın), en çok n karakterlik işlem hiç bölünmez.
   “|” (\u2060) ve kesirden (.bt) sonra bölünmez boşluk tek başına yetmiyor */
const ISR = '(?:[−+·×÷=≈≤≥]|&lt;|&gt;)', SAYI = `[^\\s<>&]+(?:\u00A0(?!${ISR} )[^\\s<>&]+)*(?:</b>)?`, KSR = '<span class="fr"[^>]*>(?:<u>−</u>)?<span><i>(?:[^<]|</?var>|</?sup>)*</i><i>(?:[^<]|</?var>|</?sup>)*</i></span></span>';
const ISRB = new RegExp(`<[^>]*>| (${ISR}) `, 'g'), ISLEM = new RegExp(`<[^>]*>|${SAYI}(?:\u00A0${ISR} (?:<b>)?${SAYI})+`, 'g'), KSRB = new RegExp(`(?:<b>${KSR}</b>|<span class="mx">[^<]*${KSR}</span>|${KSR}|<span class="oa">[^<]*</span>)\u00A0${ISR}`, 'g');
const bag = (h, n = 18) => String(h).replace(/(\d) (?=(?:cm|mm|dm|km|m|kg|g|TL|L|mL|br|°C)(?:[²³]|\b))/g, '$1\u00A0').replace(ISRB, (m, o, y, s) => o ? (s[y - 1] === '|' ? '\u2060' : '') + '\u00A0' + o + ' ' : m).replace(ISLEM, m => m[0] === '<' || m.replace(/<[^>]*>|\u2060/g, '').replace(/&[lg]t;/g, '<').length > n ? m : m.replace(/ /g, '\u00A0')).replace(KSRB, '<span class="bt">$&</span>');
O.bag = bag;
function hideFb() { const f = $q('.oyFb'); if (f) { f.className = 'oyFb'; f.innerHTML = ''; } }
/* ek: { ad, fn } yanlış cevapta çıkan ikinci düğme (ör. “Açınımı gör”); oyunu ilerletmez */
function fb(cls, title, msg, btn, cb, auto, ek) {
  const f = $q('.oyFb'); let done = false; const go = () => { if (done) return; done = true; cb(); };
  f.innerHTML = `<div class="oyFbI"><div class="oyFbT"><b>${title}</b>${msg ? `<div>${bag(msg, 26)}</div>` : ''}</div>${btn ? `<button type="button" class="btn">${btn}</button>` : ''}${ek ? `<button type="button" class="btn sec ekb">${ek.ad}</button>` : ''}</div>`;
  f.className = 'oyFb sc ' + cls; const b = f.querySelector('.btn'), s = S, tok = s.tok, safe = () => { if (S === s && s.tok === tok) go(); };
  if (b) { b.onclick = safe; try { b.focus({ preventScroll: true }); } catch (e) {} }
  if (ek) f.querySelector('.ekb').onclick = e => { e.stopPropagation(); if (S === s && s.tok === tok) { snd.tap(); ek.fn(pencere); } };
  if (auto) { f.onclick = safe; later(safe, auto); } else f.onclick = null;
}
/* oyunun üstünde açılan küçük pencere; kapanınca soru ekranı kaldığı gibi durur */
function pencere(ad, icerik) {
  const w = document.createElement('div'), alt = ['.oyTop', '.oyMain', '.oyFb', '.ptG', '.dlz'].map(s => $q(s)).filter(Boolean), eski = document.activeElement; w.className = 'oyPen'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', ad);
  w.innerHTML = `<div class="oyPenI"><div class="oyPenB"><b>${ad}</b><button type="button" class="oyBt" aria-label="Kapat">✕</button></div></div>`; w.firstElementChild.appendChild(icerik);
  w.kapat = () => { w.remove(); alt.forEach(e => { e.inert = false; }); try { eski.focus({ preventScroll: true }); } catch (e) {} };
  w.querySelector('.oyBt').onclick = w.kapat; w.onclick = e => { if (e.target === w) w.kapat(); }; alt.forEach(e => { e.inert = true; }); R.appendChild(w); w.querySelector('.oyBt').focus({ preventScroll: true }); return w;
}
/* yanlış cevapta tahta süngeri: yanlış işaretlenen şık silinir, doğrusu halkaya alınır; şık yoksa öğrencinin yazdığı yazı (SILY) ya da çizdiği yer (SILC, yoksa ortadaki çizim) silinir. Bitince ac() açıklamayı açar */
const SILY = { kasa: '.oyDig', market: '.oyCart', birim: '.oyVal b', bilim: '.oyBil .bl', makine: '.oyTb .sen', ikili: '.oyHdf', kirici: '.oyHam ~ .btn' }, SILC = { boya: '.oyKv > :last-child', grafik: '.oyChart svg', pasta: '.oyChart svg', pizza: '.oyPz svg' };
function sil(tok, ac) {
  const s = S, son = () => { if (S === s && s.tok === tok) ac(); }, m = $q('.oyMain'), hep = q => [...m.querySelectorAll(q)], y = hep('.yanlis'), d = hep('.dogru'), sc = d.some(x => x.classList.contains('sc')) || y.some(x => x.classList.contains('sc')), e = (s.t && s.t.e) || G.e; if (!y.length && !d.length && SILY[e]) y.push(...hep(SILY[e]).slice(0, 1)); const o = SILC[e];
  if (!O.sunger) return ac(); O.sunger(y, sc || hep('.oySec').length ? d.filter(x => !x.classList.contains('sc')) : d, son, (o && m.querySelector(o)) || m.querySelector('.oyS').firstElementChild);
}
const OKT = ['Harika!', 'Süper!', 'Doğru!', 'Aferin!', 'Çok iyi!', 'Bravo!'], NOT = ['Olmadı, birlikte bakalım', 'Az kaldı, şöyle:', 'Tekrar düşünelim'];
function api(tok) {
  const A = {
    lv: S.lv, i: S.i, n: S.n, cp: (S.o || S.g || {}).g === 5 ? '×' : '·', S: $q('.oyS'), C: $q('.oyC'), Qe: $q('.oyQ'), root: R, snd, later,
    live: () => !!S && S.tok === tok && !S.lock, alive: () => !!S && S.tok === tok,
    q(h) { A.Qe.innerHTML = bag(h); },
    lock() { S.lock = true; }, unlock() { S.lock = false; },
    tap(el, fn) { el.addEventListener('click', e => { if (A.live()) fn(e); }); },
    part(p) { S.part = p; prog(); },
    key(fn) { S.key = fn; },
    ok(msg, ms) { if (!A.alive()) return; S.lock = true; S.key = null; S.i++; S.part = 0; S.right++; S.streak++; S.best = Math.max(S.best, S.streak); S.pts += 10 + Math.min(10, (S.streak - 1) * 2); snd.ok(); prog(); fb('good', S.streak >= 3 && S.streak % 3 === 0 ? '🔥 ' + S.streak + ' doğru üst üste!' : '✓ ' + pick(OKT), msg, '', next, ms || (msg ? 1900 : 1000)); },
    no(msg, ek) { if (!A.alive()) return; hit(); S.key = null; sil(tok, () => fb('bad', pick(NOT), msg, S.lives > 0 ? 'Anladım, Devam' : 'Sonucu Gör', () => { if (S.lives <= 0) finish(false); else { S.i++; next(); } }, 0, ek)); },
    miss(msg, cb, ad) { if (!A.alive()) return; hit(); sil(tok, () => fb('bad', ad ? 'Bu şık değil' : pick(NOT), msg, S.lives > 0 ? ad || 'Tekrar Dene' : 'Sonucu Gör', () => { if (S.lives <= 0) finish(false); else { hideFb(); if (O.sungerGeri) O.sungerGeri(); S.lock = false; if (cb) cb(); } })); },
    hint(msg, cb) { if (!A.alive()) return; S.lock = true; snd.tap(); fb('info', 'İpucu', msg, 'Tamam', () => { hideFb(); S.lock = false; if (cb) cb(); }); },
    /* düğme */
    btn(label, fn, cls) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn oyGo ' + (cls || ''); b.innerHTML = label; A.tap(b, fn); return b; },
    /* seçenek düğmeleri */
    opts(L, fn, cls) { const d = document.createElement('div'); d.className = 'oyOpts ' + (cls || '') + (L.length === 2 ? ' ik' : ''); L.forEach((h, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'oyOp'; b.innerHTML = `<span>${h}</span>`; b.dataset.i = i; A.tap(b, () => fn(i, b, d)); d.appendChild(b); }); return d; },
    /* − değer + ayarlayıcı */
    step(o) { const d = document.createElement('div'); d.className = 'oyStep ' + (o.cls || ''); let v = o.v; d.innerHTML = `${o.label ? `<span class="etk">${o.label}</span>` : ''}<button type="button" aria-label="azalt">−</button><output>${o.f ? o.f(v) : num(v)}</output><button type="button" aria-label="artır">+</button>`; const bs = d.querySelectorAll('button'), out = d.querySelector('output'); const set = (x, quiet) => { v = Math.max(o.min, Math.min(o.max, Math.round(x / (o.by || 1)) * (o.by || 1))); out.innerHTML = o.f ? o.f(v) : num(v); bs[0].disabled = v <= o.min; bs[1].disabled = v >= o.max; if (!quiet && o.on) o.on(v); }; /* basılı tutunca hızlı sayar */
      let hz = 0, ht = null; const dur = () => { clearTimeout(ht); ht = null; }; [[bs[0], -1], [bs[1], 1]].forEach(([b, k]) => { A.tap(b, () => { if (hz) { hz = 0; return; } snd.tap(); set(v + k * (o.by || 1)); }); b.addEventListener('pointerdown', () => { hz = 0; dur(); const don = () => { if (!A.live() || !b.isConnected || b.disabled) { dur(); return; } hz++; snd.tap(); set(v + k * (o.by || 1)); ht = setTimeout(don, 85); }; ht = setTimeout(don, 420); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, dur)); }); set(v, true); d.val = () => v; d.set = set; d.up = bs[1]; d.down = bs[0]; return d; },
    /* parmakla/fareyle sürükleme: svg içindeki koordinatla */
    drag(el, fn) { let on = false; el.style.touchAction = 'none'; const pt = e => { const m = el.getScreenCTM(); if (!m) return null; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y]; };
      el.addEventListener('pointerdown', e => { if (!A.live() || (e.pointerType === 'mouse' && e.button !== 0)) return; const p = pt(e); if (!p) return; if (fn(p, 'down', e) === false) return; on = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
      el.addEventListener('pointermove', e => { if (!on) return; if (!A.live()) { on = false; return; } const p = pt(e); if (p) fn(p, 'move', e); });
      const up = e => { if (!on) return; on = false; if (!A.live()) return; const p = pt(e); if (p) fn(p, 'up', e); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => { on = false; }); },
    /* test/yardım: svg koordinatından ekran koordinatına */
    at(el, x, y) { const m = el.getScreenCTM(), p = new DOMPoint(x, y).matrixTransform(m); return [p.x, p.y]; }
  };
  return A;
}
function hit() { S.lock = true; S.lives--; S.streak = 0; snd.no(); life(); const m = $q('.oyMain'); if (m) { m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake'); } }
function finish(win) {
  stop(); scr = 'end'; const once = O.krk.topla(), st = win ? S.lives : 0, a = starsOf(G.id), old = a[S.lv]; if (st > old) { a[S.lv] = st; store.s[G.id] = a; save(); }
  const T = win ? st === 3 ? ['Mükemmel!', 'Hiç can kaybetmeden bitirdin.'] : st === 2 ? ['Çok iyi!', 'Yalnızca bir can kaybettin. Üç yıldız için bir daha dene.'] : ['Başardın!', 'Oyunu bitirdin. Bir kez daha oynayıp yıldızını artırabilirsin.'] : ['Canların bitti', 'Olsun, her deneme öğretir. Aşağıdaki hatırlatmaya bak, sonra yeniden dene.'];
  if (win) snd.win(); else snd.end();
  R.innerHTML = `<div class="oyTop"><button type="button" class="oyBt" data-o="x" aria-label="Oyunlara dön">✕</button><span class="oyTt">${G.ad} · ${G.tt ? G.konu : LV[S.lv]}</span>${sndBtn()}</div>
    <div class="oyIntro oyEnd"><div class="oyRes"><div class="oyStars" role="img" aria-label="${st} yıldız">${[1, 2, 3].map(i => `<span class="${i <= st ? 'sc' : ''}" style="animation-delay:${i * 0.18}s">★</span>`).join('')}</div><h2>${T[0]}</h2><p>${T[1]}</p>
      <div class="oyNum"><span><b>${S.right}</b><small>doğru</small></span><span><b>${S.pts}</b><small>puan</small></span><span><b>${S.best}</b><small>üst üste</small></span></div></div>${O.krk.susK(once)}
      ${win ? '' : `<div class="oyBox oyHat"><h3>💡 Hatırla</h3>${G.hatirla.map(x => `<p>${x}</p>`).join('')}</div>`}
      <div class="oyActs">${win && S.lv < 2 && !G.tt ? `<button type="button" class="btn" data-o="lv" data-lv="${S.lv + 1}">${LV[S.lv + 1]} Seviyeye Geç</button><button type="button" class="btn sec" data-o="again">Tekrar Oyna</button>` : `<button type="button" class="btn" data-o="again">Tekrar Oyna</button>`}<button type="button" class="btn sec" data-o="list">Oyunlara Dön</button></div></div>
    ${win && st === 3 ? `<div class="oyConf" aria-hidden="true">${range(1, 26).map(i => `<i style="left:${int(2, 98)}%;animation-delay:${int(0, 9) / 10}s;background:${pick(['#E3913B', '#2A8C9C', '#4C9A62', '#D9644A', '#7C6BC4', '#F2C14E'])}"></i>`).join('')}</div>` : ''}`;
  R.scrollTop = 0; const b = $q('.oyActs .btn'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {}
}
/* testler için */
O._t = { git(i) { if (S) { S.i = i; next(); } }, get S() { return S; }, get G() { return G; }, get scr() { return scr; }, starsOf, reset() { store = { s: {} }; save(); }, setGrade(g) { grade = g; } };
})();
