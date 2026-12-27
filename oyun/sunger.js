/* KRC Oyunlarım — tahta süngeri: şıklı soruda yanlış cevap verilince Ali Hoca merdivenle çıkar, yanlış şıkkı süngerle siler, doğrusunu tebeşirle yuvarlak içine alır; ardından açıklama açılır.
   Ekrana dokununca hemen geçilir. Resim hal-sil.webp (1 birim 200 piksel): gövde, üst kol, süngerli ve tebeşirli ön kol. Kol iki kemiklidir, eli hedefe götüren açılar burada hesaplanır. */
(function () {
'use strict';
const O = window.KRCOyun, snd = O.snd, OM = [-.232, 1.703], BY = [-.017, 1.943], L1 = .43, L2 = { s: .585, t: .735 }, YZ = { duz: 0, catik: 1 };
const f2 = v => Math.round(v * 100) / 100, yum = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, kar = (a, b, q) => a + (b - a) * q;
let son = null; /* sürmekte olan */
/* omuzdan hedefe (birim, sola bakan gövdede): üst ve ön kolun açıları; dirsek aşağıda kalır */
function kol(x, y, l2) { const dx = x - OM[0], dy = y - OM[1], L = Math.max(.32, Math.min(Math.hypot(dx, dy), (L1 + l2) * .995)), a = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L * L - l2 * l2) / (2 * L1 * L)))), u = a + c, ex = OM[0] + L1 * Math.cos(u), ey = OM[1] + L1 * Math.sin(u); return { u, ex, ey, f: Math.atan2(OM[1] + L * Math.sin(a) - ey, OM[0] + L * Math.cos(a) - ex) }; }
const metin = b => { const r = document.createRange(); r.selectNodeContents(b.querySelector('span') || b); const q = r.getBoundingClientRect(), k = b.getBoundingClientRect(); return q.width > 4 && q.width <= k.width ? q : k; };
/* w: yanlış şık, d: doğru şık, bit: açıklamayı açar */
O.sunger = (w, d, bit) => {
  if (son) son(); const kok = O.kok(); if (!kok || matchMedia('(prefers-reduced-motion: reduce)').matches) return bit();
  const W = innerWidth, H = innerHeight, m = metin(w), n = metin(d), S = Math.max(62, Math.min(118, Math.min(W * .215, H * .125))), e = document.createElement('div'), ws = w.querySelector('span') || w; let bitti = false, no = 0;
  e.className = 'sn'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = `<div class="snZ"></div><div class="snK" style="font-size:${f2(S)}px"><svg class="snM" viewBox="0 0 100 600"><path d="M22 0 12 600M78 0l10 600"/><path d="${Array.from({ length: 13 }, (_, i) => { const y = 4 + i * 46, k = y / 60; return `M${f2(22 - k)} ${y}H${f2(78 + k)}`; }).join('')}" class="b"/></svg><div class="snY"><i class="g"></i><i class="u"></i><i class="k s"></i><i class="k t"></i></div><div class="hlA snH"><img src="oyun/hal-kafa.webp" alt=""></div></div>`; kok.appendChild(e);
  const q = s => e.querySelector(s), K = q('.snK'), Y = q('.snY'), ks = q('.k.s'), kt = q('.k.t'), ku = q('.u'), Hd = q('.snH'), im = q('.snH img'), Z = q('.snZ');
  /* tozlu silgi izi */
  Z.style.cssText = `left:${f2(m.left - 10)}px;top:${f2(m.top + m.height / 2 - S * .17)}px;width:${f2(m.width + 20)}px;height:${f2(S * .34)}px`;
  /* y1, y2: şıkkın hangi yanında durduğu (1 sağ, -1 sol); ekranın ortasına bakan yanda durur ki şıkkın yazısı görünsün */
  const yan = x => x < W / 2 + 24 ? 1 : -1, y1 = yan(m.left + m.width / 2), y2 = yan(n.left + n.width / 2), sg = y1 > 0;
  /* tebeşir halkası doğru şıkkın içine çizilir: düzen kaysa da yerinde kalır */
  const dr = d.getBoundingClientRect(), rx = Math.min(n.width / 2 + 20, dr.width / 2 + 3), ry = Math.min(n.height / 2 + 13, dr.height / 2 + 5), cx = n.left + n.width / 2, cy = n.top + n.height / 2, P = []; for (let i = 0; i <= 60; i++) { const a = -.75 - i / 60 * 6.75, k = 1 + Math.sin(a * 2 + .6) * .025 + (i / 60 - .5) * .07; P.push([cx + y2 * Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k + Math.cos(a) * ry * .07]); }
  const yol = 'M' + P.map(p => f2(p[0] - dr.left - d.clientLeft) + ' ' + f2(p[1] - dr.top - d.clientTop)).join('L'), hk = document.createElement('i'); hk.className = 'snC'; hk.innerHTML = `<svg><path d="${yol}" pathLength="100"/><path d="${yol}" pathLength="100" class="i"/></svg>`; d.style.position = 'relative'; d.appendChild(hk); const hp = hk.querySelectorAll('path');
  /* zaman çizelgesi (ms): 0-240 merdivenle çıkar, 240-900 siler, 900-1140 doğru şıkka geçer, 1150-1620 halkayı çizer, 2050'de açıklama açılırken iner. */
  const mx = m.left + m.width / 2, my = m.top + m.height / 2, gen = Math.max(S * .34, m.width / 2 - S * .05);
  const GEC = [[240, 1], [520, -1], [760, 1], [900, -.2]], gx = t => { let v = 1; for (let i = 1; i < GEC.length; i++) if (t > GEC[i - 1][0]) v = kar(GEC[i - 1][1], GEC[i][1], yum(GEC[i - 1][0], GEC[i][0], t)); return v * y1 * gen; };
  const maske = (g, a, b, p) => { const v = `linear-gradient(90deg,rgba(0,0,0,${a}) ${f2(p - 7)}%,rgba(0,0,0,${b}) ${f2(p + 7)}%)`; g.style.webkitMaskImage = v; g.style.maskImage = v; };
  function ciz(t) {
    const g = yum(900, 1140, t), h = yum(1150, 1620, t), c = t < 1005, son_ = gx(900), k = P[Math.round(h * 60)];
    /* elin yeri ve gövdenin yeri (ayaklar) */
    const tx = g ? kar(mx + son_, k[0], g) : mx + gx(t), ty = g ? kar(my, k[1], g) - Math.sin(Math.PI * g) * S * .2 : my + Math.sin(t / 38) * S * .012, yn = kar(y1, y2, yum(935, 1085, t)), ys = yn < 0 ? -1 : 1;
    const a1 = mx + (g ? son_ : gx(t)) * .6 + y1 * S * .8, a2 = cx + (k[0] - cx) * .45 + y2 * (S * .82 + rx * .25), X = Math.max(S * .56, Math.min(W - S * .56, kar(a1, a2, g))), taban = kar(my, cy, g) + S * 1.6, u0 = Math.min(1, t / 240) - 1, cik = t < 240 ? -(2.2 * u0 * u0 * u0 + 1.2 * u0 * u0) : 0, in_ = t > 2050 ? Math.pow((Math.min(t, 2290) - 2050) / 240, 2) : 0, Yy = taban + (Math.max(-.06, cik) + in_) * (H - taban + S * 3.1);
    const a = kol(ys * (tx - X) / S, (Yy - ty) / S, c ? L2.s : L2.t), der = r => f2(180 - r * 180 / Math.PI), uc = c ? ks : kt;
    K.style.transform = `translate(${f2(X)}px,${f2(Yy)}px)`; Y.style.transform = `scaleX(${f2(Math.abs(yn) < .15 ? ys * .15 : yn)})`; ks.style.opacity = c ? 1 : 0; kt.style.opacity = c ? 0 : 1;
    ku.style.transform = `translate(${OM[0]}em,${-OM[1]}em) rotate(${der(a.u)}deg)`; uc.style.transform = `translate(${f2(a.ex)}em,${f2(-a.ey)}em) rotate(${der(a.f)}deg)`;
    Hd.style.transform = `translate(${f2(BY[0] * ys)}em,${-BY[1]}em) rotate(${f2(-ys * 5 + Math.sin(t / 90) * 1.6)}deg)`; im.style.transform = `translateX(${-1.129 * (t < 1010 ? YZ.catik : YZ.duz)}em)`;
    /* yazı: ilk geçişte soluklaşır, ikincide yalnız tebeşir izi kalır; arkasında tozlu iz */
    const b = ws.getBoundingClientRect(), pr = v => (v - b.left) / Math.max(1, b.width) * 100;
    if (t >= 240 && t < 520) { maske(ws, sg ? 1 : .4, sg ? .4 : 1, pr(tx)); maske(Z, sg ? 0 : 1, sg ? 1 : 0, (tx - m.left + 10) / (m.width + 20) * 100); } else if (t >= 520) { maske(ws, sg ? .16 : .4, sg ? .4 : .16, t < 760 ? pr(tx) : sg ? 200 : -100); maske(Z, 1, 1, 50); }
    Z.style.opacity = t < 240 ? 0 : f2(1 - yum(850, 1350, t)); hp.forEach(p => { p.style.strokeDashoffset = f2(100 - h * 100); p.style.visibility = h > 0 ? 'visible' : 'hidden'; });
  }
  const bitir = hemen => { if (bitti) return; bitti = true; no++; son = null; removeEventListener('pointerdown', gec, true); removeEventListener('keydown', gec, true); if (hemen) { ciz(1900); maske(ws, .16, .16, 50); e.remove(); } bit(); }, gec = v => { if (v.type === 'keydown') { if (v.key === 'Escape' || v.key === 'Tab') return; v.preventDefault(); v.stopImmediatePropagation(); } else if (v.target.closest && v.target.closest('.oyTop')) return; bitir(true); };
  son = () => { bitti = true; no++; e.remove(); son = null; removeEventListener('pointerdown', gec, true); removeEventListener('keydown', gec, true); };
  const ben = ++no, t0 = performance.now(), OL = [[240, () => snd.sil(0)], [500, () => snd.sil(1)], [740, () => snd.sil(0)], [1150, () => snd.tebes()]]; let acik = false;
  const kare = () => { if (!e.isConnected || !w.isConnected || (ben !== no && !acik)) { if (son && !bitti) son(); e.remove(); return; } const t = performance.now() - t0; while (OL.length && OL[0][0] <= t) OL.shift()[1](); ciz(t); if (t >= 2050 && !acik) { acik = true; bitir(false); } if (t < 2300) requestAnimationFrame(kare); else e.remove(); };
  setTimeout(() => { if (!bitti) { addEventListener('pointerdown', gec, true); addEventListener('keydown', gec, true); } }, 250); kare();
};
O.sungerDur = () => { if (son) son(); };
})();
