/* Su balonu. Yanlış cevapta Ali Hoca balonu ekrana atar; Ali Hoca'yı Yen'de doğru cevapta öğrenci ona atar, çift vuruşta başından
   bir kova su dökülür; Düello'da balon yanlış yapanın yarısına çarpar. Yalnız görüntüdür: dokunmayı engellemez, çözümü bekletmez,
   soruların rastgeleliğine karışmaz (Math.random). “Hareketi azalt” açıksa uçuş ve sarsıntı olmaz, su kısaca belirip kaybolur. */
(function () {
'use strict';
const O = window.KRCOyun, YER = 'oyun/', rn = (a, b) => a + Math.random() * (b - a), range = O.U.range, sec = L => L[Math.random() * L.length | 0], sik = (v, a, b) => Math.max(a, Math.min(b, v));
/* balon renkleri: ana, koyu, açık */
const RENK = [['#FF8A3D', '#D9541A', '#FFC796'], ['#2FB3D9', '#11749B', '#A4E6F6'], ['#F2588C', '#B9265A', '#FFB9D1'], ['#8E6EE8', '#5A3CB4', '#D2C4FF'], ['#3FB96A', '#1B7E42', '#B0EDC6']];
const canli = () => !!Element.prototype.animate, az = () => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } };

/* ---------- ses: tek dosyada iki ses (0 balon, 2. saniye kova) ---------- */
let HAM = null, SES = null, ist = false;
const coz = () => { const A = O.ac(); if (!HAM || !A) return; const h = HAM; HAM = null; try { A.decodeAudioData(h, b => { SES = b; }, () => {}); } catch (e) {} };
const ses = (kova, v, hiz) => { if (O.kayit().mute) return; O.vib(kova ? [30, 60, 30, 60, 30] : 60); const A = O.ac(); if (!A || !SES) { coz(); return; } try { const s = A.createBufferSource(), g = A.createGain(); s.buffer = SES; s.playbackRate.value = hiz || 1; g.gain.value = v; s.connect(g).connect(A.destination); s.start(0, kova ? 2 : 0, kova ? 2.3 : 1.7); } catch (e) {} };
/* oyun açılırken resimler ve ses önden gelir; ilk balon gecikmesin */
const RSM = {}, var_ = f => !!RSM[f] && RSM[f].complete && RSM[f].naturalWidth > 0;
const hazirla = () => { if (ist) return; ist = true; ['ali', 'ali-catik', 'ali-usur', 'leke', 'damla', 'kol', 'akis'].forEach(f => { RSM[f] = new Image(); RSM[f].src = YER + f + '.webp'; }); fetch(YER + 'su.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => { HAM = b; coz(); }).catch(() => { ist = false; }); };

/* Ali Hoca'nın yüzü: '' her zamanki, 'catik' kaşları çatık (yanlışta), 'usur' üşüyen (ıslanınca). Resmi henüz inmediyse yüz değişmez */
const yuz = (im, ad) => { const f = 'ali' + (ad ? '-' + ad : ''); if (!ad || var_(f)) im.src = YER + f + '.webp'; };

/* ---------- parçalar ---------- */
const an = (e, K, ms, o) => e.animate(K, Object.assign({ duration: ms, fill: 'both', easing: 'linear' }, o));
const oge = (k, c, x, y, w, h, t) => { const e = document.createElement(t || 'i'); e.className = c; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; k.appendChild(e); return e; };
const resim = (k, f, x, y, w, h) => { const e = oge(k, '', x, y, w, h, 'img'); e.alt = ''; e.src = YER + f + '.webp'; return e; };
const damla = (k, x, y, b) => { const e = oge(k, 'suD', x - b / 2, y - b * .63, b, b * 1.26); e.style.backgroundPosition = (Math.random() * 6 | 0) * 20 + '% 0'; return e; };
let no = 0;
const balonH = r => { const n = 'su' + ++no, g = 'M100 14C152 16 189 62 189 121c0 62-38 109-89 109S11 183 11 121C11 62 48 16 100 14z'; return `<svg viewBox="0 0 200 236" aria-hidden="true"><defs><radialGradient id="${n}a" cx=".35" cy=".29" r=".8"><stop offset="0" stop-color="${r[2]}"/><stop offset=".4" stop-color="${r[0]}"/><stop offset="1" stop-color="${r[1]}"/></radialGradient><radialGradient id="${n}b" cx=".68" cy=".78" r=".4"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><path d="M91 20L82 4q18-7 36 0l-9 16z" fill="${r[1]}"/><path d="${g}" fill="url(#${n}a)"/><path d="${g}" fill="url(#${n}b)"/><path d="M88 22q12 5 24 0" fill="none" stroke="${r[1]}" stroke-width="4" stroke-linecap="round"/><ellipse cx="64" cy="76" rx="19" ry="33" transform="rotate(30 64 76)" fill="#fff" opacity=".66"/><circle cx="42" cy="124" r="7" fill="#fff" opacity=".5"/><path d="M36 164c12 27 32 44 57 50" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".25"/></svg>`; };
const balon = (k, b, r) => { const e = oge(k, 'suB', 0, 0, b, b * 1.18, 'div'); e.innerHTML = balonH(r); return e; };
/* derinlikli uçuş: a ve b = [x, y, büyüklük]; öne gelen hızla büyür, uzağa giden küçülerek yavaşlar */
const ucus = (e, b0, a, b, ms, yay, d0, d1, bekle) => { const n = 14, za = 1 / a[2], zb = 1 / b[2], F = []; for (let i = 0; i <= n; i++) { const t = i / n, z = za + (zb - za) * t, x = (a[0] * za + (b[0] * zb - a[0] * za) * t) / z, y = (a[1] * za + (b[1] * zb - a[1] * za) * t) / z - yay * 4 * t * (1 - t), w = .09 * Math.sin(t * 19); F.push({ transform: `translate(${x - b0 / 2}px,${y - b0 * .59}px) rotate(${d0 + (d1 - d0) * t}deg) scale(${(1 + w) / z},${(1 - w) / z})` }); } return an(e, F, ms, { delay: bekle || 0 }); };
/* camdan süzülen damla: durur, hızlanır, arkasında ince ıslak iz bırakır */
function akan(k, x, y, b, u, d, ms) {
  const n = 6, T = [0], P = [0]; for (let i = 0; i < n; i++) { T.push(T[i] + rn(.6, 1.4)); P.push(P[i] + (i % 2 ? rn(.12, .5) : rn(.9, 1.7))); }
  const iz = oge(k, 'suI', x - b * .19, y, b * .38, u), e = damla(k, x, y, b), s = ms + 380;
  an(iz, T.map((v, i) => ({ transform: `scaleY(${Math.max(.002, P[i] / P[n])})`, offset: v / T[n], easing: 'ease-in-out' })), ms, { delay: d }); an(iz, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: .85, offset: .55 }, { opacity: 0 }], s, { delay: d });
  an(e, T.map((v, i) => ({ transform: `translateY(${u * P[i] / P[n]}px) scale(1,${i % 2 ? 1.12 : .94})`, offset: v / T[n], easing: 'ease-in-out' })), ms, { delay: d }); an(e, [{ opacity: 0 }, { opacity: 1, offset: .05 }, { opacity: 1, offset: .78 }, { opacity: 0 }], s, { delay: Math.min(d, 60) });
}
/* leke, sıçrayan damlalar, balonun parçaları, camda kalan ve süzülen damlalar. o: { alt: damlaların ineceği yer, en: genişlik, sure, dam, kos, yas } */
function patla(k, x, y, W, r, o) {
  const T = `rotate(${rn(-16, 16)}deg) scaleX(${Math.random() < .5 ? -1 : 1})`, L = resim(k, 'leke', x - W / 2, y - W / 2, W, W), e1 = o.yas || 1;
  an(L, [{ transform: `scale(.16) ${T}`, opacity: .5, easing: 'cubic-bezier(.1,.8,.3,1)' }, { transform: `scale(1.06,${1.06 * e1}) ${T}`, opacity: 1, offset: .09, easing: 'ease-out' }, { transform: `scale(1,${e1}) ${T}`, opacity: 1, offset: .15 }, { transform: `translateY(1%) scale(1,${1.03 * e1}) ${T}`, opacity: 1, offset: .32, easing: 'ease-in' }, { transform: `translateY(${o.kay || 15}%) scale(.98,${1.18 * e1}) ${T}`, opacity: 0 }], o.sure);
  for (let i = 0; i < o.sac; i++) { const a = rn(0, 6.283), u = rn(.36, .82) * W, X = Math.cos(a) * u, Y = Math.sin(a) * u * e1, d = `rotate(${a * 57.3 - 90}deg)`; an(damla(k, x, y, rn(.02, .052) * W), [{ transform: `${d} scale(.4)`, opacity: 1 }, { transform: `translate(${X * .75}px,${Y * .75}px) ${d} scale(1,1.25)`, opacity: 1, offset: .5 }, { transform: `translate(${X}px,${Y + W * .1}px) ${d} scale(.7)`, opacity: 0 }], rn(330, 620), { easing: 'cubic-bezier(.12,.7,.4,1)' }); }
  if (r) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + rn(-.4, .4), u = rn(.2, .46) * W, b = rn(.045, .09) * W, X = Math.cos(a) * u, Y = Math.sin(a) * u, d = rn(-220, 220), e = oge(k, 'suP', x - b / 2, y - b / 2, b, b * .74); e.style.background = r[i % 2]; an(e, [{ transform: 'scale(.4)', opacity: 1, easing: 'ease-out' }, { transform: `translate(${X}px,${Y - W * .05}px) rotate(${d}deg)`, opacity: 1, offset: .32, easing: 'ease-in' }, { transform: `translate(${X * 1.12}px,${Y + W * .7}px) rotate(${d * 2}deg)`, opacity: 0 }], 850); }
  for (let i = 0; i < o.dam; i++) { const a = rn(0, 6.283), u = Math.sqrt(Math.random()) * .6 * W, X = sik(x + Math.cos(a) * u, 8, o.en - 8), Y = sik(y + Math.sin(a) * u * .85 * e1, 6, o.alt - 24), b = (.028 + .044 * Math.random() ** 1.7) * Math.min(W, 640);
    if (i < o.kos) akan(k, X, Y, b, Math.max(20, Math.min(o.alt - Y + b * 2, rn(.45, 1.2) * W)), rn(40, 420), rn(.6, .95) * o.sure); else an(damla(k, X, Y, b * .8), [{ transform: 'scale(.2,.16)', opacity: 0 }, { transform: 'scale(1.1,.9)', opacity: 1, offset: .06 }, { transform: 'scale(1,.82)', opacity: 1, offset: .6 }, { transform: 'scale(.95,.8)', opacity: 0 }], rn(.75, 1.1) * o.sure, { delay: rn(0, 80) }); }
}
/* MSN'deki titreşim gibi kısa sarsıntı; yatayda, sayfanın boyunu değiştirmeden */
const salla = (G, R, g) => { try { if (!CSS.supports('translate', '1px')) return; } catch (e) { return; } const F = []; for (let i = 0; i < 10; i++) { const s = g * (1 - i / 9); F.push({ translate: `${(i % 2 ? 1 : -1) * s * rn(.75, 1)}px ${-s * rn(0, .45)}px` }); } [...R.children].forEach(e => { if (!e.matches('.su,.suA,.oyPen')) { const a = e.animate(F, { duration: 360 }); a.id = 'salla'; G.an.push(a); } }); };

/* ---------- gösteriler ---------- */
const SUR = new Set(); /* sürenler: { e: katmanlar, tm: zamanlayıcılar, an: sarsıntılar, don: bitince yapılacak } */
const basla = (R, sure, don) => { const g = { e: [], tm: [], an: [], don, kat(c, k) { const e = document.createElement('div'); e.className = c; e.setAttribute('aria-hidden', 'true'); (k || R).appendChild(e); g.e.push(e); return e; }, sonra(f, ms) { g.tm.push(setTimeout(f, ms)); } }; SUR.add(g); g.sonra(() => kapat(g, true), sure); return g; };
const kapat = (g, hemen) => { if (!SUR.delete(g)) return; g.tm.forEach(clearTimeout); g.an.forEach(a => a.cancel()); if (g.don) g.don(); g.e.forEach(e => { if (hemen || !e.isConnected || !canli()) e.remove(); else { e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, fill: 'forwards' }); setTimeout(() => e.remove(), 140); } }); };
const bitir = hemen => [...SUR].forEach(g => kapat(g, hemen));
/* hareket azaltılmışsa: su lekesi yerinde belirip kaybolur */
const solgun = (R, k, x, y, W) => { const g = basla(R, 1500), e = resim(g.kat('su' + (k || ''), R), 'leke', x - W / 2, y - W / 2, W, W); an(e, [{ opacity: 0 }, { opacity: .85, offset: .2 }, { opacity: .85, offset: .5 }, { opacity: 0 }], 1400); };
/* sahnedeki Ali Hoca'nın çizildiği yer (object-fit: contain, alttan) */
const yeri = (R, im) => { const B = R.getBoundingClientRect(), r = im.getBoundingClientRect(), s = Math.min(r.width / 560, r.height / 514), w = 560 * s, h = 514 * s, p = im.parentElement.getBoundingClientRect(); return { x: r.left - B.left + (r.width - w) / 2, y: r.bottom - B.top - h, w, h, alt: Math.min(r.bottom, p.bottom) - B.top }; };

/* Ali Hoca ekrana atar. kutu: çözüm kutusu (arkasından çıkar); im: sahnedeki resmi (varsa o eğilip kalkar) */
function ekran(R, kutu, im) {
  if (!canli()) return; bitir(true); const W = R.clientWidth, H = R.clientHeight, L = Math.min(W * 1.42, H * 1.3, 1000), alt = R.classList.contains('ak') ? kutu.getBoundingClientRect().top - R.getBoundingClientRect().top : H - kutu.offsetHeight, hx = W / 2, hy = im ? H * .46 : Math.max(H * .24, alt * .47);
  if (az()) { ses(false, .5); solgun(R, '', hx, hy, L); return; }
  const g = basla(R, 2960, () => { if (im) im.style.visibility = ''; }), A = g.kat('suA' + (im ? ' sh' : '')), S = g.kat('su'), r = sec(RENK), b = L * .42;
  let x, y, w, h, k0, ust = false, kes = alt + Math.min(60, kutu.offsetHeight / 2); /* ust: yatay telefonda kutu sahnenin üstüne biniyor, Ali Hoca kutunun üstüne kadar yükselir */ if (im) { const v = yeri(R, im); ust = alt < v.alt; w = v.w; h = v.h; x = v.x; y = Math.min(v.alt, alt) - h * .74; k0 = v.y - y; im.style.visibility = 'hidden'; if (!ust) kes = v.alt; } else { w = sik(Math.min(W * .6, 340, (alt - 36) / .84), 90, 340); h = w * 514 / 560; x = W / 2 - w * .56; y = alt - h * .74; k0 = h * .74 + 66; }   /* kutu yerine oturana dek görünmesin */
  /* kutu açılırken Ali Hoca bekler; sahnenin altı ve kutunun ortasından aşağısı görünmez */
  const G0 = im ? 0 : R.classList.contains('ak') ? 20 : 110; A.style.height = kes + 'px';
  /* el: arka (avuç ve kol), balon, ön (balonu saran parmaklar); balon elden çıkınca açık el. Ölçüler Ali Hoca'nın genişliğine göre, el dirsekten döner */
  const ali = resim(A, var_('ali-catik') ? 'ali-catik' : 'ali', x, y, w, h), kx = x + w * .74, ky = y - w * .02, kg = w * .418, kh = w * .8107, kol = oge(A, 'suK', kx, ky, kg, kh, 'div'), el = n => { const e = oge(kol, 'suE', 0, 0, kg, kh); e.style.backgroundPosition = n * 50 + '% 0'; return e; }, bg = w * .284, arka = el(0), el1 = balon(kol, bg, r), on = el(1), acik = el(2);
  el1.style.left = w * .2 - bg / 2 + 'px'; el1.style.top = w * .2407 - bg * .602 + 'px'; el1.style.transform = 'rotate(-24deg)';
  const AT = 455, UC = 290, son = 1570, o = t => t / son, Y = v => `translateY(${v}px)`, AN = [-.05, .06, -8, 1.27], BA = [0, im ? .95 : .78 + 66 / w, 6, 1], T = a => `translate(${a[0] * w}px,${a[1] * w}px) rotate(${a[2]}deg) scale(${a[3]})`;
  an(ali, [{ transform: Y(k0), easing: 'cubic-bezier(.2,1.3,.4,1)' }, { transform: Y(0), offset: o(180), easing: 'ease-out' }, { transform: `translate(${w * .02}px,${h * .02}px) rotate(3deg)`, offset: o(395), easing: 'ease-in' }, { transform: `translate(${-w * .02}px,${-h * .03}px) rotate(-5deg) scale(1.07)`, offset: o(AT), easing: 'ease-out' }, { transform: Y(0), offset: o(660) }, { transform: Y(-h * .05), offset: o(820), easing: 'ease-in' }, { transform: Y(0), offset: o(920), easing: 'ease-out' }, { transform: Y(-h * .05), offset: o(1040), easing: 'ease-in' }, { transform: Y(0), offset: o(1160), easing: 'ease-in' }, { transform: Y(k0), offset: o(1400) }, { transform: Y(k0) }], son, { delay: G0 });
  an(kol, [{ transform: T(BA) }, { transform: T(BA), offset: o(im ? 70 : 20), easing: 'cubic-bezier(.2,1.2,.4,1)' }, { transform: T([0, 0, 2, 1]), offset: o(205), easing: 'ease-in-out' }, { transform: T([0, .012, 3, 1]), offset: o(300), easing: 'ease-out' }, { transform: T([.03, -.01, 14, .93]), offset: o(395), easing: 'ease-in' }, { transform: T(AN), offset: o(AT), easing: 'ease-out' }, { transform: T([-.05, .3, -13, 1.36]), offset: o(535), easing: 'ease-in' }, { transform: T([-.02, 1.2, -6, 1.25]), offset: o(675) }, { transform: T([-.02, 1.2, -6, 1.25]) }], son, { delay: G0 });
  if (im) g.sonra(() => { im.style.visibility = ''; A.style.visibility = 'hidden'; }, 1405);
  /* balonun elden çıkışı da aynı canlandırma saatine bağlı: cihaz takılsa da balon avuçtan kopar */
  const e = balon(S, b, r), q = AN[2] / 57.3, vx = w * .2 - kg / 2, vy = w * .2407 - kh * .9, t0 = { delay: G0 + AT }, bx = kx + kg / 2 + AN[0] * w + AN[3] * (vx * Math.cos(q) - vy * Math.sin(q)), by = ky + kh * .9 + AN[1] * w + AN[3] * (vx * Math.sin(q) + vy * Math.cos(q));
  [arka, el1, on].forEach(z => an(z, [{ opacity: 1 }, { opacity: 0 }], 1, t0)); [acik, e].forEach(z => an(z, [{ opacity: 0 }, { opacity: 1 }], 1, t0)); ucus(e, b, [bx, by, bg * AN[3] / b], [hx, hy, 1], UC, H * .045, AN[2] - 24, 70, G0 + AT);
  g.sonra(() => { e.remove(); ses(false, .44, rn(.95, 1.05)); salla(g, R, 11); patla(S, hx, hy, L, r, { alt: H, en: W, sure: 1700, sac: 18, dam: 30, kos: 17 }); }, G0 + AT + UC);
}
/* üşüme: başın iki yanında titreşen küçük dalgalar */
const TITRE = '<svg viewBox="0 0 34 60" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M10 6q-8 6 0 12t0 12 0 12 0 12M25 12q-7 5 0 10t0 10 0 10 0 9" stroke="#fff" stroke-width="8.5" opacity=".85"/><path d="M10 6q-8 6 0 12t0 12 0 12 0 12M25 12q-7 5 0 10t0 10 0 10 0 9" stroke="#3FA9DC" stroke-width="4.6"/></g></svg>';
const titre = (g, C, v, ms) => g.sonra(() => [[.105, 1], [.70, -1]].forEach(([x, y]) => { const e = oge(C, 'suT', v.x + v.w * x, v.y + v.h * .26, v.w * .1, v.w * .18, 'div'); e.innerHTML = TITRE; an(e, [{ transform: `scaleX(${y}) scale(.7)`, opacity: 0 }, { transform: `scaleX(${y}) translateX(-6%)`, opacity: 1, offset: .12 }, ...range(1, 9).map(i => ({ transform: `scaleX(${y}) translateX(${i % 2 ? 8 : -8}%) translateY(${i % 2 ? -3 : 3}%)`, opacity: 1, offset: .12 + i * .085 })), { transform: `scaleX(${y}) scale(.8)`, opacity: 0 }], 1150); }), ms);
/* öğrenci Ali Hoca'ya atar: balon dokunulan şıktan kalkar. vur: çarptığı an. Sıradaki soruya kadar geçecek süreyi döndürür */
function aliye(R, sik1, im, vur) {
  if (!canli()) { vur(); return 1250; } bitir(true); const v = yeri(R, im), B = R.getBoundingClientRect(), q = sik1.getBoundingClientRect(), hx = v.x + v.w * .47, hy = v.y + v.h * .42, W = v.w * 1.2;
  if (az()) { vur(); ses(false, .42, 1.2); solgun(R, '', hx, hy, W); return 1250; }
  const UC = 330, g = basla(R, 1800), S = g.kat('su'), C = g.kat('suC', S), r = sec(RENK), b = Math.min(R.clientWidth, R.clientHeight) * .3; C.style.height = v.alt + 'px';
  const e = balon(S, b, r); ucus(e, b, [q.left - B.left + q.width / 2, q.top - B.top, 1], [hx, hy, v.w * .3 / b], UC, R.clientHeight * .07, -20, 150);
  g.sonra(() => { e.remove(); ses(false, .4, rn(1.1, 1.24)); vur(); patla(C, hx, hy, W, r, { alt: v.alt, en: R.clientWidth, sure: 1050, sac: 13, dam: 15, kos: 9 }); }, UC); titre(g, C, v, UC + 260); return 1750;
}
/* çift vuruş: Ali Hoca'nın başından bir kova su dökülür */
const KOVA = `<svg viewBox="0 0 200 212" aria-hidden="true"><defs><linearGradient id="suKv" x1="0" x2="1"><stop offset="0" stop-color="#F08A6E"/><stop offset=".28" stop-color="#E0573D"/><stop offset=".72" stop-color="#C53F28"/><stop offset="1" stop-color="#8F2716"/></linearGradient></defs><path d="M14 36C10 118 52 150 100 150s90-32 86-114" fill="none" stroke="#8A9096" stroke-width="6" stroke-linecap="round"/><path d="M12 34l21 158c3 22 131 22 134 0l21-158z" fill="url(#suKv)"/><path d="M22 92q78 26 156 0M27 132q73 24 146 0" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="5"/><ellipse cx="100" cy="34" rx="88" ry="21" fill="#7E2212"/><ellipse cx="100" cy="37" rx="78" ry="15" fill="#A9DDF3"/><ellipse cx="100" cy="34" rx="88" ry="21" fill="none" stroke="#F4A58F" stroke-width="7"/><path d="M42 72l12 92" stroke="#fff" stroke-opacity=".35" stroke-width="9" stroke-linecap="round"/></svg>`;
function kova(R, sik1, im, vur) {
  if (!canli()) { vur(); return 1250; } bitir(true); const v = yeri(R, im), hx = v.x + v.w * .45, W = v.w, BAS = v.y + v.h * .03;
  if (az()) { vur(); ses(true, .4); solgun(R, '', hx, v.y + v.h * .4, W * 1.2); return 1450; }
  const g = basla(R, 2200), S = g.kat('su'), C = g.kat('suC', S), q = W * .5, px = hx + W * .05, py = Math.max(q * .92, BAS - W * .17), en = W * .33, boy = BAS + v.h * .1 - py, D = 420; C.style.height = v.alt + 'px';
  const ku = oge(C, 'suC2', px - en * .62, py, en, Math.max(20, boy), 'div'), su = resim(ku, 'akis', 0, 0, en, en * 4), kv = oge(S, 'suV', px - q * .06, py - q * .17, q, q * 1.06, 'div'); kv.innerHTML = KOVA;
  an(kv, [{ transform: `translate(${W * .1}px,${-py - q}px) rotate(12deg)`, easing: 'cubic-bezier(.2,1.1,.4,1)' }, { transform: 'rotate(0)', offset: .19, easing: 'ease-in' }, { transform: 'rotate(-112deg)', offset: .36, easing: 'ease-out' }, { transform: 'rotate(-126deg)', offset: .62 }, { transform: 'rotate(-118deg)', offset: .74, easing: 'ease-in' }, { transform: `translate(${W * .12}px,${-py - q * 1.6}px) rotate(-60deg)` }], 1300);
  an(su, [{ transform: `translateY(${-en * 4}px)` }, { transform: `translateY(${Math.max(20, boy)}px)` }], 760, { delay: D - 70, easing: 'cubic-bezier(.3,.1,.7,1)' });
  g.sonra(() => { ses(true, .42); }, D - 60);
  g.sonra(() => { vur(); patla(C, hx, BAS + v.h * .06, W * 1.02, null, { alt: v.alt, en: R.clientWidth, sure: 900, sac: 16, dam: 8, kos: 6, yas: .62, kay: 30 }); }, D + 40);
  g.sonra(() => patla(C, hx, v.y + v.h * .42, W * 1.22, null, { alt: v.alt, en: R.clientWidth, sure: 1150, sac: 10, dam: 14, kos: 10, kay: 22 }), D + 190); titre(g, C, v, D + 480); return 2150;
}
/* Düello: balon karşıdaki oyuncudan gelir, yalnız yanlış yapanın yarısını ıslatır (yarı ters duruyorsa su da onun aşağısına akar) */
function yari(Y, i, oteki) {
  if (!canli()) return; const W = Y.clientWidth, H = Y.clientHeight, L = Math.min(W * 1.4, H * 1.6), dik = innerHeight > innerWidth, hx = W / 2, hy = H * .5;
  if (az()) { ses(false, .5); solgun(Y, ' yr', hx, hy, L); return; }
  const UC = 270, g = basla(Y, 2100), S = g.kat('su yr'), r = RENK[i ? 0 : 1], b = L * .38, e = balon(S, b, r), s = oteki.querySelector('.dlS'); if (s) s.animate([{ transform: 'none' }, { transform: 'scale(1.3) rotate(-12deg)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
  ucus(e, b, dik ? [W * .5, -b * .1, .2] : [i ? -b * .1 : W + b * .1, H * .3, .2], [hx, hy, 1], UC, H * .06, 0, 120);
  g.sonra(() => { e.remove(); ses(false, .44, rn(.96, 1.1)); salla(g, Y, 9); patla(S, hx, hy, L, r, { alt: H, en: W, sure: 1650, sac: 14, dam: 18, kos: 10 }); }, UC);
}
O.su = { hazirla, coz, bitir, yuz, ekran, aliye, kova, yari, canli: () => canli() && !az(), get suren() { return SUR.size; } };
})();
