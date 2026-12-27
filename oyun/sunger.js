/* KRC Oyunlarım — tahta süngeri: yanlış cevap verilince Ali Hoca merdivenle çıkar, yanlış cevabı süngerle siler, doğrusu ekrandaysa tebeşirle yuvarlak içine alır; ardından açıklama açılır.
   Şıkkı olmayan oyunlarda öğrencinin yaptığı çizimi / yazdığı sayıyı siler; toz dağılınca ekran (doğrusu çizildiyse onunla) geri gelir.
   Ekrana dokununca hemen geçilir. Resim hal-sil.webp (1 birim 200 piksel): gövde, üst kol, süngerli ve tebeşirli ön kol. Kol iki kemiklidir, eli hedefe götüren açılar burada hesaplanır. */
(function () {
'use strict';
const O = window.KRCOyun, snd = O.snd, OM = [-.232, 1.703], BY = [-.017, 1.943], L1 = .43, L2 = { s: .585, t: .735 }, YZ = { duz: 0, catik: 1 };
const f2 = v => Math.round(v * 100) / 100, yum = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, kar = (a, b, q) => a + (b - a) * q;
let son = null, silinen = []; /* sürmekte olan; yazısı silinmiş şıklar */
/* omuzdan hedefe (birim, sola bakan gövdede): üst ve ön kolun açıları; dirsek aşağıda kalır */
function kol(x, y, l2) { const dx = x - OM[0], dy = y - OM[1], L = Math.max(.32, Math.min(Math.hypot(dx, dy), (L1 + l2) * .995)), a = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L * L - l2 * l2) / (2 * L1 * L)))), u = a + c, ex = OM[0] + L1 * Math.cos(u), ey = OM[1] + L1 * Math.sin(u); return { u, ex, ey, f: Math.atan2(OM[1] + L * Math.sin(a) - ey, OM[0] + L * Math.cos(a) - ex) }; }
/* şıkkın silinen parçaları: düğmenin çerçevesi kalır, içi silinir */
const parca = b => { const c = [...b.children]; return c.length && ![...b.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()) ? c : [b]; };
const metin = b => { const c = parca(b), r = document.createRange(); r.selectNodeContents(c.length === 1 ? c[0] : b); const q = r.getBoundingClientRect(), k = b.getBoundingClientRect(); return q.width > 4 && q.width <= k.width ? q : k; };
/* çizim svg ise kutusu değil, içindeki resmin kapladığı yer */
const yer = b => { const v = b.viewBox && b.viewBox.baseVal, m = v && v.width && b.getScreenCTM && b.getScreenCTM(), k = b.getBoundingClientRect(); if (!m) return k; const x = v.x * m.a + m.e, y = v.y * m.d + m.f, l = Math.max(k.left, x), t = Math.max(k.top, y); return { left: l, top: t, right: Math.min(k.right, x + v.width * m.a), bottom: Math.min(k.bottom, y + v.height * m.d) }; };
const maske = (g, a, b, p) => { const v = `linear-gradient(90deg,rgba(0,0,0,${a}) ${f2(p - 7)}%,rgba(0,0,0,${b}) ${f2(p + 7)}%)`; g.style.webkitMaskImage = v; g.style.maskImage = v; };
const dizi = v => v ? Array.isArray(v) ? v : [v] : [];
/* w: yanlış şık (ya da şıklar), d: doğru şık (ya da şıklar), bit: açıklamayı açar, alan: şık yoksa silinecek yer */
O.sunger = (w, d, bit, alan) => {
  if (son) son(); const kok = O.kok(), W = innerWidth, H = innerHeight, gor = b => { const r = b.getBoundingClientRect(); return r.width > 3 && r.height > 3 && r.bottom > 0 && r.top < H; };
  const wl = dizi(w).filter(gor), dl = dizi(d).filter(gor), L = [...wl.slice(0, 2).map(el => ({ k: 'sil', el })), ...dl.slice(0, wl.length > 1 ? 0 : wl.length ? 1 : 2).map(el => ({ k: 'cek', el }))]; if (!L.length && alan && gor(alan)) L.push({ k: 'alan', el: alan });
  if (!kok || !L.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return bit();
  const S = Math.max(62, Math.min(118, Math.min(W * .215, H * .125))), e = document.createElement('div'), OL = []; let bitti = false, no = 0;
  e.className = 'sn'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = `<div class="snA"></div><div class="snK" style="font-size:${f2(S)}px"><svg class="snM" viewBox="0 0 100 600"><path d="M22 0 12 600M78 0l10 600"/><path d="${Array.from({ length: 13 }, (_, i) => { const y = 4 + i * 46, k = y / 60; return `M${f2(22 - k)} ${y}H${f2(78 + k)}`; }).join('')}" class="b"/></svg><div class="snY"><i class="g"></i><i class="u"></i><i class="k s"></i><i class="k t"></i></div><div class="hlA snH"><img src="oyun/hal-kafa.webp" alt=""></div></div>`; kok.appendChild(e);
  const q = s => e.querySelector(s), K = q('.snK'), Y = q('.snY'), ks = q('.k.s'), kt = q('.k.t'), ku = q('.u'), Hd = q('.snH'), im = q('.snH img'), AL = q('.snA');
  /* her iş: el(t) elin yeri, X(t) gövdenin yeri, my yükseklik, y hangi yanda durduğu (1 sağ, -1 sol; ekranın ortasına bakan yanda durur ki şıkkın yazısı görünsün), ciz(t) silinen yazı / halka; t işin başından beri geçen ms */
  const yan = x => x < W / 2 + 24 ? 1 : -1, cok = wl.length > 1;
  const kur = {
    sil(z) {
      const m = metin(z.el), mx = m.left + m.width / 2, my = m.top + m.height / 2, y = yan(mx), sg = y > 0, gen = Math.max(S * .34, m.width / 2 - S * .05), c = cok ? .68 : 1, G = [[0, 1], [280, -1], [520, 1], [660, -.2]], P = parca(z.el), Z = document.createElement('div');
      /* tozlu silgi izi */ Z.className = 'snZ'; Z.style.cssText = `left:${f2(m.left - 10)}px;top:${f2(my - S * .17)}px;width:${f2(m.width + 20)}px;height:${f2(S * .34)}px`; AL.appendChild(Z); silinen.push(...P);
      const gx = t => { t /= c; let v = 1; for (let i = 1; i < G.length; i++) if (t > G[i - 1][0]) v = kar(G[i - 1][1], G[i][1], yum(G[i - 1][0], G[i][0], t)); return v * y * gen; };
      z.sure = 660 * c; z.y = y; z.my = my; z.el_ = (t, r) => [mx + gx(t), my + Math.sin(r / 38) * S * .012]; z.X = t => mx + gx(t) * .6 + y * S * .8; z.ses = [[0, 0], [260 * c, 1], [500 * c, 0]].map(([t, i]) => [t, () => snd.sil(i)]);
      /* yazı: ilk geçişte soluklaşır, ikincide yalnız tebeşir izi kalır; arkasında tozlu iz */
      z.ciz = t => { const tx = mx + gx(t), u = t / c; if (u >= 0) P.forEach(g => { const b = g.getBoundingClientRect(), pr = (tx - b.left) / Math.max(1, b.width) * 100; if (u < 280) maske(g, sg ? 1 : .4, sg ? .4 : 1, pr); else maske(g, sg ? .16 : .4, sg ? .4 : .16, u < 520 ? pr : sg ? 200 : -100); }); if (u >= 0) u < 280 ? maske(Z, sg ? 0 : 1, sg ? 1 : 0, (tx - m.left + 10) / (m.width + 20) * 100) : maske(Z, 1, 1, 50); Z.style.opacity = u < 0 ? 0 : f2(1 - yum(610, 1110, u)); };
      z.sonra = () => P.forEach(g => maske(g, .16, .16, 50));
    },
    cek(z) {
      /* tebeşir halkası doğru şıkkın içine çizilir: düzen kaysa da yerinde kalır */
      const d = z.el, n = metin(d), y = yan(n.left + n.width / 2), dr = d.getBoundingClientRect(), rx = Math.min(n.width / 2 + 20, dr.width / 2 + 3), ry = Math.min(n.height / 2 + 13, dr.height / 2 + 5), cx = n.left + n.width / 2, cy = n.top + n.height / 2, P = []; for (let i = 0; i <= 60; i++) { const a = -.75 - i / 60 * 6.75, k = 1 + Math.sin(a * 2 + .6) * .025 + (i / 60 - .5) * .07; P.push([cx + y * Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k + Math.cos(a) * ry * .07]); }
      const yol = 'M' + P.map(p => f2(p[0] - dr.left - d.clientLeft) + ' ' + f2(p[1] - dr.top - d.clientTop)).join('L'), hk = document.createElement('i'); hk.className = 'snC'; hk.innerHTML = `<svg><path d="${yol}" pathLength="100"/><path d="${yol}" pathLength="100" class="i"/></svg>`; if (getComputedStyle(d).position === 'static') d.style.position = 'relative'; d.appendChild(hk); const hp = hk.querySelectorAll('path'), nok = t => P[Math.round(yum(10, 480, t) * 60)];
      z.sure = 480; z.t = 1; z.y = y; z.my = cy; z.el_ = nok; z.X = t => cx + (nok(t)[0] - cx) * .45 + y * (S * .82 + rx * .25); z.ses = [[10, () => snd.tebes()]];
      z.ciz = t => { const h = yum(10, 480, t); hp.forEach(p => { p.style.strokeDashoffset = f2(100 - h * 100); p.style.visibility = h > 0 ? 'visible' : 'hidden'; }); }; z.sonra = () => z.ciz(480);
    },
    alan(z) {
      /* geniş yer: yukarıdan aşağı zikzak; süngerin geçtiği yeri tozlu bir şerit örter, açıklama açılırken toz dağılır */
      const r = yer(z.el), x0 = Math.max(4, r.left), x1 = Math.min(W - 4, r.right), y0 = Math.max(4, r.top), y1 = Math.min(H - 4, r.bottom), gn = x1 - x0, yk = y1 - y0, n = Math.max(1, Math.min(4, Math.round(yk / (S * .62)))), b = yk / n, kl = n > 1 ? b * 1.12 : Math.max(b, S * .34), y = yan((x0 + x1) / 2), P = [], pay = Math.min(gn / 2, Math.max(kl / 2, S * .2));
      const s0 = Math.min(x0 + pay, x1 - 1), s1 = Math.max(s0 + 1, x1 - pay), en = y > 0 ? Math.min(s1, W - S * .95) : Math.max(s0, S * .95); for (let i = 0; i < n; i++) { const yy = y0 + b * (i + .5), A = [y > 0 ? s1 : s0, yy], B = [y > 0 ? s0 : s1, yy]; P.push(...(i % 2 ? [B, A] : [A, B])); } if (n === 1) P.push([P[0][0], P[0][1]]);
      let top = 0; const uz = [0]; for (let i = 1; i < P.length; i++) uz.push(top += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const yol = 'M' + P.map(p => f2(p[0]) + ' ' + f2(p[1])).join('L'), c = `style="stroke-width:${f2(kl)}px" pathLength="100"`, sv = document.createElement('div'); sv.className = 'snS'; sv.innerHTML = `<svg width="${W}" height="${H}"><path d="${yol}" ${c}/><path d="${yol}" class="i" ${c}/></svg>`; AL.appendChild(sv); const pp = sv.querySelectorAll('path');
      const sure = 420 + n * 170, hz = t => { const v = Math.max(0, Math.min(1, t / sure)); return v; }, nok = t => { const u = hz(t) * top; let i = 1; while (i < P.length - 1 && uz[i] < u) i++; const k = (u - uz[i - 1]) / Math.max(1, uz[i] - uz[i - 1]), x = kar(P[i - 1][0], P[i][0], k); return [y > 0 ? Math.min(x, en) : Math.max(x, en), kar(P[i - 1][1], P[i][1], k)]; }, ox = (x0 + x1) / 2;
      z.sure = sure; z.y = y; z.my = y0 + b / 2; z.Y = t => nok(t)[1]; z.el_ = nok; z.X = t => ox + (nok(t)[0] - ox) * .88 + y * S * .72; z.ses = Array.from({ length: n + (n === 1) }, (_, i) => [i * sure / (n + (n === 1)), () => snd.sil(i % 2)]);
      z.ciz = t => { const h = hz(t); pp.forEach(p => { p.style.strokeDashoffset = f2(100 - h * 100); p.style.visibility = h > 0 ? 'visible' : 'hidden'; }); }; z.sonra = () => { sv.style.opacity = 0; };
    }
  };
  /* zaman çizelgesi (ms): 0-240 merdivenle çıkar; işler arasında 250 ms yer değiştirir; sonunda açıklama açılırken iner */
  let T = 240; L.forEach((z, i) => { kur[z.k](z); if (i) T += 250; z.a = T; T += z.sure; z.b = T; z.ses.forEach(([t, f]) => OL.push([z.a + t, f])); }); const SON = L[L.length - 1], AC = T + (SON.t ? 420 : 130);
  const yy = (z, t) => z.Y ? z.Y(t - z.a) : z.my;
  function ciz(t) {
    let i = 0; while (i < L.length - 1 && t >= L[i + 1].a) i++; const z = L[i], s = L[i + 1], g = s ? yum(z.b, s.a - 10, t) : 0, p = z.el_(Math.min(t, z.b) - z.a, t), k = g ? s.el_(0, t) : p, c = !(g > .44 ? s : z).t;
    /* elin yeri ve gövdenin yeri (ayaklar) */
    const tx = kar(p[0], k[0], g), ty = kar(p[1], k[1], g) - Math.sin(Math.PI * g) * S * .2, yn = s ? kar(z.y, s.y, yum(z.b + 35, z.b + 185, t)) : z.y, ys = yn < 0 ? -1 : 1, bx = Math.min(t, z.b) - z.a;
    const X = Math.max(S * .56, Math.min(W - S * .56, g ? kar(z.X(bx), s.X(0), g) : z.X(bx))), taban = Math.max(S * 3.08, (g ? kar(yy(z, z.b), yy(s, s.a), g) : yy(z, Math.min(t, z.b))) + S * 1.6), /* başı ekranın üstünden taşmaz; yukarıdaki yere kolunu uzatır */ u0 = Math.min(1, t / 240) - 1, cik = t < 240 ? -(2.2 * u0 * u0 * u0 + 1.2 * u0 * u0) : 0, in_ = t > AC ? Math.pow((Math.min(t, AC + 240) - AC) / 240, 2) : 0, Yy = taban + (Math.max(-.06, cik) + in_) * (H - taban + S * 3.1);
    const a = kol(ys * (tx - X) / S, (Yy - ty) / S, c ? L2.s : L2.t), der = r => f2(180 - r * 180 / Math.PI), uc = c ? ks : kt;
    K.style.transform = `translate(${f2(X)}px,${f2(Yy)}px)`; Y.style.transform = `scaleX(${f2(Math.abs(yn) < .15 ? ys * .15 : yn)})`; ks.style.opacity = c ? 1 : 0; kt.style.opacity = c ? 0 : 1;
    ku.style.transform = `translate(${OM[0]}em,${-OM[1]}em) rotate(${der(a.u)}deg)`; uc.style.transform = `translate(${f2(a.ex)}em,${f2(-a.ey)}em) rotate(${der(a.f)}deg)`;
    Hd.style.transform = `translate(${f2(BY[0] * ys)}em,${-BY[1]}em) rotate(${f2(-ys * 5 + Math.sin(t / 90) * 1.6)}deg)`; im.style.transform = `translateX(${-1.129 * (c ? YZ.catik : YZ.duz)}em)`;
    L.forEach(v => v.ciz(t - v.a));
  }
  const birak = () => { bitti = true; no++; son = null; removeEventListener('pointerdown', gec, true); removeEventListener('keydown', gec, true); };
  const bitir = hemen => { if (bitti) return; birak(); L.forEach(z => { if (hemen || z.k === 'alan') z.sonra(); }); if (hemen) e.remove(); bit(); }, gec = v => { if (v.type === 'keydown') { if (v.key === 'Escape' || v.key === 'Tab') return; v.preventDefault(); v.stopImmediatePropagation(); } else if (v.target.closest && v.target.closest('.oyTop')) return; bitir(true); };
  son = () => { birak(); e.remove(); };
  const ben = ++no, t0 = performance.now(); let acik = false; OL.sort((a, b) => a[0] - b[0]);
  const kare = () => { if (!e.isConnected || L.some(z => z.k !== 'alan' && !z.el.isConnected)) { e.remove(); if (!bitti) { birak(); bit(); } return; } if (ben !== no && !acik) { e.remove(); return; } const t = performance.now() - t0; while (OL.length && OL[0][0] <= t) OL.shift()[1](); ciz(t); if (t >= AC && !acik) { acik = true; bitir(false); } if (t < AC + (SON.k === 'alan' ? 380 : 250)) requestAnimationFrame(kare); else e.remove(); };
  setTimeout(() => { if (!bitti) { addEventListener('pointerdown', gec, true); addEventListener('keydown', gec, true); } }, 250); kare();
};
/* “Tekrar Dene”: silinen yazılar geri gelir */
O.sungerGeri = () => { silinen.splice(0).forEach(g => { g.style.webkitMaskImage = ''; g.style.maskImage = ''; }); };
O.sungerDur = () => { if (son) son(); silinen = []; };
})();
