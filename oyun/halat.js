/* KRC Oyunlarım — halat çekme: Ali Hoca'yı Yen ve Düello'da iki karakter, su birikintisinin iki yanında halat çeker; kaybeden suya oturur.
   Gövde resimleri hal-*.webp: 5×3 ızgara, hücre 360×368, 1 birim 150 piksel; 0-12 sürüklenmeden asılmaya, 13 suda oturma, 14 sevinç. Kafa ayrıdır, boyun noktasına oturur.
   Sahnenin yazı boyu 1 birimdir: bütün ölçüler em. Yalnız süs olan rastgelelikler Math.random ile (soruların sırasına dokunmaz). */
(function () {
'use strict';
const O = window.KRCOyun, snd = O.snd;
/* sola bakan gövdede boyun: [x, y, eğim]; sağa bakanda x ve eğim ters */
const BOYUN = [[-.145, 1.644, -25.8], [-.095, 1.689, -20.5], [-.042, 1.726, -15.3], [.012, 1.755, -10], [.067, 1.777, -4.8], [.123, 1.79, .5], [.179, 1.795, 5.7], [.304, 1.75, 10.7], [.427, 1.698, 15.7], [.549, 1.638, 20.6], [.669, 1.572, 25.6], [.786, 1.5, 30.6], [.9, 1.421, 35.5], [.293, 1.207, 12.6], [.08, 1.939, 2.9]];
const YUZ = { duz: 0, catik: 1, dis: 2, usur: 3 }, HW = .68, IP = 1.18, OTUR = 13, SEVIN = 14;
const durgun = () => matchMedia('(prefers-reduced-motion: reduce)').matches, rg = (a, b) => a + Math.random() * (b - a), kis = (v, a, b) => Math.max(a, Math.min(b, v)), f3 = v => Math.round(v * 1000) / 1000;
/* zaman çizelgesi [[ms, değer], …]; aralar yumuşak geçer */
const deger = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i], q = (t - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * q * q * (3 - 2 * q); } return K[K.length - 1][1]; };
const kafa = s => s === 'ali' ? '<div class="hlA"><img src="oyun/hal-kafa.webp" alt="" draggable="false"></div>' : s === 'ben' ? `<div class="hlS">${O.krk.kafa(O.krk.bende())}</div>` : `<div class="hlE">${s}</div>`;
/* çimen ve su birikintisi (piksel): zemin çizgisi alttan g */
function zemin(W, g, S, c, hw, ada) {
  const h = Math.ceil(g + S * .34), y = h - g, us = x => S * .1 + Math.sin(x / S * 1.9) * S * .035 + Math.sin(x / S * .83 + 1) * S * .03 + (t => (ada ? h - S * .08 : S * .1) * (1 - Math.sqrt(1 - t * t)))(Math.max(0, 1 - Math.min(x, W - x) / (S * .75))), n = Math.ceil(W / (ada ? 6 : 12)), L = []; for (let i = 0; i <= n; i++) L.push(`${f3(W * i / n)} ${f3(us(W * i / n))}`);
  const ot = []; for (let x = S * (ada ? .8 : .3), k = 0; x < W - S * (ada ? .7 : .2); x += S * (.42 + (k * 7 % 5) * .13), k++) { const yy = k % 3 ? us(x) + 1 : y + S * (.12 + (k % 2) * .1), b = S * (.1 + (k * 3 % 4) * .015); if (Math.abs(x - c) < hw * S + S * .25 && k % 3 === 0 || yy > h) continue; ot.push(`M${f3(x)} ${f3(yy)}l${f3(-b * .5)} ${f3(-b * .8)}M${f3(x)} ${f3(yy)}l${f3(b * .06)} ${f3(-b)}M${f3(x)} ${f3(yy)}l${f3(b * .55)} ${f3(-b * .75)}`); }
  const blob = (rx, ry, dy) => { const P = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, k = 1 + Math.sin(a * 3 + 1) * .035 + Math.sin(a * 5 + 2) * .025; P.push(`${f3(c + Math.cos(a) * rx * k)} ${f3(y + dy + Math.sin(a) * ry * k)}`); } return `M${P.join('L')}Z`; };
  const sy = S * .04, rx = hw * S, ry = Math.min(S * .17, g * .62);
  return { h, svg: `<path d="M0 ${h}L${L.join('L')}L${W} ${h}Z" class="z0"/><path d="M${L.join('L')}" class="z1" stroke-width="${f3(S * .055)}"/><path d="${blob(rx + S * .13, ry + S * .055, sy)}" class="z2"/><path d="${blob(rx + S * .02, ry + S * .008, sy)}" class="z3"/><path d="${blob(rx * .8, ry * .66, sy + S * .012)}" class="z4"/><path d="M${f3(c - rx * .55)} ${f3(y + sy - ry * .42)}q${f3(rx * .22)} ${f3(-ry * .3)} ${f3(rx * .5)} ${f3(-ry * .28)}M${f3(c + rx * .2)} ${f3(y + sy + ry * .46)}q${f3(rx * .2)} ${f3(ry * .02)} ${f3(rx * .36)} ${f3(-ry * .2)}" class="z5" stroke-width="${f3(S * .035)}"/><path d="${ot.join('')}" class="z6" stroke-width="${f3(Math.max(1.4, S * .028))}"/>`,
    on: `<path d="M${f3(c - rx)} ${f3(y + sy)}A${f3(rx)} ${f3(ry)} 0 0 0 ${f3(c + rx)} ${f3(y + sy)}Q${f3(c + rx * .5)} ${f3(y + sy - S * .05)} ${f3(c)} ${f3(y + sy - S * .01)}T${f3(c - rx)} ${f3(y + sy)}Z" class="z3" opacity=".82"/><path d="M${f3(c - rx * .8)} ${f3(y + sy + ry * .2)}q${f3(rx * .4)} ${f3(ry * .3)} ${f3(rx * .8)} ${f3(ry * .22)}" class="z5" stroke-width="${f3(S * .03)}"/>` };
}
/* sol, sag: 'ali' | 'ben' | simge. o: { balon: konuşma balonu, ikili: Düello, son: oyunun sonu (kazanan zıplar, yukarıda pay bırakılır) } */
function sahne(el, sol, sag, o) {
  o = o || {}; el.classList.add('hlz'); const KISI = [sol, sag];
  el.insertAdjacentHTML('beforeend', `<svg class="hlZ" aria-hidden="true"></svg><div class="hlT" aria-hidden="true"><i class="hlG"></i><i class="hlG"></i><div class="hlI"></div>${KISI.map((s, i) => { const g = s === 'ali' ? 'ali' : i ? '2' : '1'; return `<div class="hlK k${i}${g === 'ali' && !i ? ' ters' : ''}"><div class="hlZp"><div class="hlB"><img src="oyun/hal-${g}.webp" alt="" draggable="false"></div><div class="hlY">${kafa(s)}</div></div></div>`; }).join('')}<div class="hlR"><svg viewBox="0 0 40 52"><path d="M16 14 8 46l8-5 4 8 2-34zM24 14l9 30-8-4-3 8-1-34z"/><rect x="11" y="4" width="18" height="15" rx="6"/></svg></div></div><svg class="hlO" aria-hidden="true"></svg>`);
  const q = s => el.querySelector(s), Z = q('.hlZ'), OZ = q('.hlO'), Tt = q('.hlT'), I = q('.hlI'), Rb = q('.hlR'), G = [...el.querySelectorAll('.hlG')], K = [...el.querySelectorAll('.hlK')].map((e, i) => ({ e, i, b: e.querySelector('.hlB img'), y: e.querySelector('.hlY'), m: e.querySelector('.hlA img'), p: 0, d: 2, h: 0, kare: -1, f: 1 }));
  /* boyundan yukarısı: uzun şapka, kulak ve boynuz da sahneye sığsın */
  const UST = K.map(k => { const v = k.e.querySelector('.hlS svg'); let u = 1.15; if (v) try { u = Math.max(1.05, (157 - v.getBBox().y) / 100); } catch (e) {} return u; });
  const s = { el, K, S: 0, c: 0, rb: 0, ip: 1, uz: 0, boy: o.son ? 2.14 + Math.max(...UST) : Math.max(3.03, 1.83 + Math.max(...UST)) }; let boy = '', son = 0, no = 0;
  const yuz = (k, ad) => { if (k.m) k.m.style.transform = `translateX(${-YUZ[ad] * 1.129}em)`; };
  const uzk = k => s.dMin + s.yol[k.i] * k.f;
  function ciz() {
    K.forEach((k, i) => { const n = k.kare >= 0 ? k.kare : kis(Math.round((k.p + 1) * 6), 0, 12), B = BOYUN[n], y = i ? 1 : -1, x = s.c + y * k.d; k.x = x;
      k.e.style.transform = `translate(${f3(x)}em,${f3(-k.h)}em)`; k.b.style.transform = `translate(${-(n % 5) * 2.4}em,${f3(-Math.floor(n / 5) * 2.45333)}em)`; k.y.style.transform = `translate(${f3(y * B[0])}em,${-B[1]}em) rotate(${f3(y * B[2] * .55 + (k.eg || 0))}deg)`;
      G[i].style.transform = `translate(${f3(x + y * .05)}em,0) scale(${f3(1 - k.h * .5)})`; G[i].style.opacity = n === OTUR ? 0 : 1; });
    const a = K[0].x + 1.18, b = K[1].x - 1.2; I.style.transform = `translate(${f3(a)}em,${-IP - .08}em)`; I.style.width = Math.max(0, f3(b - a)) + 'em'; Rb.style.transform = `translate(${f3(s.c + s.rb)}em,${-IP}em)`;
    if (o.balon) { const B = o.balon, S = s.S, x = (K[1].x + BOYUN[6][0]) * S, w = B.offsetWidth, su = s.bitti === 1, l = kis(x - (su ? 40 : w * .62), 6, Math.max(6, s.W - w - 6)); B.style.bottom = Math.round(s.g + S * (su ? 2.36 : s.boy) + 14) + 'px'; B.style.left = Math.round(l) + 'px'; B.style.setProperty('--ok', Math.round(kis(x - l, 20, w - 20)) + 'px'); }
  }
  /* sahneyi kutuya göre kurar: birim boy, birikintinin yeri, iki yanın yol payı */
  s.boyut = () => {
    const W = el.clientWidth, H = el.clientHeight, B = o.balon; if (!W || !H) return; const g = Math.round(kis(H * .13, 9, 34)); let bh = 0; if (B) { B.classList.remove('yok'); bh = B.offsetHeight + 18; } const en = o.ikili ? 8.4 : 7; let S = Math.min((H - g - bh - 3) / s.boy, W / en); if (B && S < 30) { S = Math.min((H - g - 5) / s.boy, W / en); B.classList.add('yok'); }
    if (o.enb) S = Math.min(S, o.enb); s.W = W; s.S = S; const u = W / S; s.dMin = HW + .42; const bos = Math.max(.6, u - 3.15 - 2 * s.dMin); s.yol = o.ikili ? [Math.min(2.6, bos / 2), Math.min(2.6, bos / 2)] : [Math.min(3.6, bos) * .3, Math.min(3.6, bos) * .7]; s.c = s.uz ? u / 2 + (s.bitti ? .75 : -.75) : u / 2 + (s.yol[0] - s.yol[1]) / 2 + (o.ikili ? 0 : .06);
    s.g = g; el.style.fontSize = f3(S) + 'px'; Tt.style.bottom = g + 'px';
    const z = zemin(W, g, S, s.c * S, HW, W < innerWidth - 4); [[Z, z.svg], [OZ, z.on]].forEach(([e, h]) => { e.setAttribute('viewBox', `0 0 ${W} ${z.h}`); e.style.height = z.h + 'px'; e.innerHTML = h; }); if (s.bitti < 0 || s.bitti === undefined) K.forEach(k => { k.d = uzk(k); }); else sonHal(); boy = olcu(); ciz();
  };
  const olcu = () => [el.clientWidth, el.clientHeight, o.balon ? o.balon.textContent.length * 1000 + (o.balon.offsetHeight || 0) : 0].join(), izle = () => { if (olcu() !== boy) s.boyut(); }; if (window.ResizeObserver) { s.ro = new ResizeObserver(izle); s.ro.observe(el); if (o.balon) s.ro.observe(o.balon); } else addEventListener('resize', izle);
  /* olay çizelgesi: { ms: [işler] } bir kez çalışır */
  function oynat(iz, olay, ms, bit) {
    const ben = ++no; if (durgun()) { iz.forEach(([n, a, L]) => { n[a] = L[L.length - 1][1]; }); olay.forEach(x => x[2] && x[1]()); ciz(); if (bit) bit(); return; }
    const t0 = performance.now(), L = olay.slice().sort((a, b) => a[0] - b[0]);
    const kare = () => { if (ben !== no || !el.isConnected) return; const t = performance.now() - t0; iz.forEach(([n, a, D]) => { n[a] = deger(D, t); }); while (L.length && L[0][0] <= t) L.shift()[1](); ciz(); if (t < ms) requestAnimationFrame(kare); else if (bit) bit(); }; kare();
  }
  const gecici = (html, ms, x, y) => { const e = document.createElement('div'); e.className = 'hlX'; e.style.transform = `translate(${f3(x)}em,${f3(-y)}em)`; e.innerHTML = html; Tt.appendChild(e); setTimeout(() => e.remove(), ms); };
  /* ayak altındaki toz */
  const toz = k => { const y = k.i ? 1 : -1; gecici(Array.from({ length: 5 }, () => `<i class="toz" style="--x:${f3(-y * rg(-.1, .5) * -1)}em;--y:${f3(-rg(.12, .4))}em;width:${f3(rg(.16, .3))}em;height:${f3(rg(.13, .22))}em;animation-delay:${Math.round(rg(0, 90))}ms"></i>`).join(''), 900, k.x - y * .35, .02); };
  const sicra = () => { gecici(`<i class="hlk"></i><i class="hlk iki"></i>${Array.from({ length: 18 }, (_, i) => { const a = (i + .5) / 18, w = rg(.1, .23); return `<i class="dml" style="--x:${f3((a - .5) * rg(1.6, 2.7))}em;--y:${f3(-rg(.5, 1.35) * (1 - Math.abs(a - .5) * .7))}em;width:${f3(w)}em;height:${f3(w * 1.25)}em;animation-duration:${Math.round(rg(560, 860))}ms"></i>`; }).join('')}`, 1100, s.c, .02); };
  s.yer = (a, b) => { K[0].f = a; K[1].f = b; s.rbH = o.ikili ? (b - a) * .9 : ((1 - a) - (1 - b)) * .45; };
  /* c: çeken taraf (0 sol, 1 sağ), kat: 1 ya da 2 asılış */
  s.cek = (c, kat, bit) => {
    const A = K[c], V = K[1 - c], a = A.d, v = V.d, a1 = uzk(A), v1 = uzk(V), o2 = kat > 1, m = (v + v1) / 2, son = o2 ? 1180 : 940; yuz(A, 'catik'); yuz(V, 'dis');
    oynat([[A, 'p', o2 ? [[0, A.p], [110, .2], [300, .86], [470, .3], [660, .86], [830, .8], [son, .12]] : [[0, A.p], [120, .2], [340, .86], [570, .8], [son, .12]]], [V, 'p', o2 ? [[0, V.p], [130, 0], [320, -1], [480, -.45], [680, -1], [840, -.85], [son, .05]] : [[0, V.p], [140, 0], [360, -1], [580, -.85], [son, .05]]],
      [V, 'd', o2 ? [[0, v], [140, v], [350, m], [500, m], [720, v1], [son, v1]] : [[0, v], [150, v], [430, v1], [son, v1]]], [A, 'd', [[0, a], [son, a1]]], [s, 'rb', [[0, s.rb], [140, s.rb], [380, s.rbH + (c ? .3 : -.3)], [son, s.rbH]]]],
      [[120, () => snd.cek()], [190, () => toz(V)], [330, () => toz(V)]].concat(o2 ? [[480, () => snd.cek()], [560, () => toz(V)], [700, () => toz(V)]] : []).concat([[son - 60, () => { yuz(A, 'duz'); yuz(V, 'duz'); }, 1]]), son, bit);
  };
  /* donan ya da yanılan tarafın ayağı kayar, yerinde kalır */
  s.kay = i => { const k = K[i]; yuz(k, 'dis'); oynat([[k, 'p', [[0, k.p], [200, -.7], [420, -.5], [760, 0]]]], [[120, () => toz(k)], [700, () => yuz(k, 'duz'), 1]], 780); };
  const sonHal = () => { const L = K[s.bitti], W = K[1 - s.bitti]; Object.assign(L, { d: .04, h: -.03, kare: OTUR }); Object.assign(W, { d: s.uz || Math.min(s.dMin + s.yol[W.i] * .75, 2.3), h: 0, kare: SEVIN }); s.ip = 0; };
  /* kaybeden suya düşer, kazanan sevinir */
  s.bit = (i, bit) => {
    const L = K[i], W = K[1 - i], l = L.d, w = W.d, kn = HW + .16, w2 = Math.min(s.dMin + s.yol[W.i] * .75, 2.3), hop = []; for (let t = 1020, k = 0; k < 5; k++, t += 300) hop.push([t, 0], [t + 150, .18], [t + 300, 0]); yuz(L, 'dis'); yuz(W, 'catik');
    oynat([[L, 'p', [[0, L.p], [120, -.1], [380, -1], [700, -1]]], [W, 'p', [[0, W.p], [110, .3], [360, .86], [600, .86], [760, .2]]], [L, 'd', [[0, l], [130, l], [540, kn], [820, .04]]], [L, 'h', [[0, 0], [540, 0], [670, .3], [840, -.03]]], [W, 'd', [[0, w], [380, w + .12], [600, w + .12], [820, w2 + .1], [1000, w2]]], [W, 'h', [[0, 0]].concat(hop)], [s, 'rb', [[0, s.rb], [540, i ? -.9 : .9]]]],
      [[110, () => snd.cek()], [180, () => toz(L)], [320, () => toz(L)], [470, () => toz(L)], [600, () => { L.kare = OTUR; el.classList.add('hlB0'); }, 1], [800, () => { el.classList.add('hlSu'); sicra(); snd.plop(); }, 1], [960, () => { W.kare = SEVIN; yuz(W, 'duz'); yuz(L, L.m ? 'usur' : 'duz'); s.bitti = i; el.classList.add('hlSon', 'kz' + (1 - i)); }, 1]], 2600, bit);
  };
  /* sonuç ekranı: doğrudan son hâl */
  s.son = i => { s.bitti = i; s.uz = 1.95; el.classList.add('hlSu', 'hlB0', 'hlSon', 'dns', 'kz' + (1 - i)); yuz(K[i], 'usur'); s.boyut(); sonHal(); ciz(); };
  /* Ali Hoca'nın kafasının sahnedeki yeri (konuşma balonunun ucu için) */
  s.kafaX = () => (K[1].x + BOYUN[K[1].kare < 0 ? 6 : K[1].kare][0]) * s.S;
  s.kapat = () => { no++; if (s.ro) s.ro.disconnect(); else removeEventListener('resize', izle); };
  s.yer(1, 1); s.boyut(); return s;
}
/* resimler sahne açılmadan insin; TUT'ta durdukları sürece yeni sahne beklemeden çizilir */
const TUT = {}, onyukle = L => L.forEach(a => { if (!TUT[a]) { TUT[a] = new Image(); TUT[a].src = `oyun/hal-${a}.webp`; } });
O.hal = { sahne, onyukle };
})();
