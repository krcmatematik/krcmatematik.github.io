/* KRC Oyunlarım — oyun motorları (1): seçmeli görsel soru, açı, kutulama, eşleştirme, kasa, market, bahçe, pizza, sıralama,
   sayı doğrusu, grafik, işlem önceliği, torba kurma, balon, asal kırıcı, tavşanlar, şerit, deney, iksir, birim merdiveni.
   Her motor (t: soru verisi, A: oyun arayüzü) alır; auto(true/false) otomatik testte doğru/yanlış cevap verdirir. */
(function () {
'use strict';
const O = window.KRCOyun, E = O.E, U = O.U;
const { int, pick, shuf, Q, num, fr, svg, P2, f1, sector, arc, txt, line, dot, gcd, sum, range, esc } = U;
const el = (tag, cls, html) => { const d = document.createElement(tag); if (cls) d.className = cls; if (html !== undefined) d.innerHTML = html; if (tag === 'button') d.type = 'button'; return d; };
/* test: svg üzerinde parmakla dokunma/sürükleme benzetimi */
const sim = (A, s, pts) => { const ev = (n, p) => { const c = A.at(s, p[0], p[1]); s.dispatchEvent(new PointerEvent(n, { bubbles: true, cancelable: true, clientX: c[0], clientY: c[1], pointerId: 1, pointerType: 'touch', button: 0 })); }; ev('pointerdown', pts[0]); pts.slice(1).forEach(p => ev('pointermove', p)); ev('pointerup', pts[pts.length - 1]); };
const dc = h => `<p class="oyDc">Doğru cevap: <b>${h}</b></p>`;
Object.assign(O.H, { el, sim, dc });

/* ---------- görsel + seçenekler ---------- */
E.soru = (t, A) => {
  if (t.fig) A.S.innerHTML = /^<div class="oySoz/.test(t.fig) ? O.bag(t.fig, 0) : t.fig; else A.S.classList.add('bos');
  if (t.start) t.start(A);
  const box = A.opts(t.opts, i => {
    const good = i === t.a; if (t.pick) t.pick(i, A, good);
    [...box.children].forEach((x, k) => x.classList.add(k === t.a ? 'dogru' : k === i ? 'yanlis' : 'sonuk'));
    if (t.after) t.after(A, good);
    if (good) A.ok(t.ok === undefined ? t.why : t.ok, t.ms); else A.no((t.nodc ? '' : dc(t.opts[t.a])) + (t.why || ''), t.ek);
  }, t.cls);
  A.C.appendChild(box);
  A.key(e => { const i = +e.key - 1; if (i >= 0 && i < t.opts.length) box.children[i].click(); });
  return { auto: ok => box.children[ok ? t.a : (t.a + 1) % t.opts.length].click() };
};

/* ---------- açıölçer ---------- */
const aciolcer = (cx, cy, r) => { let s = `<path d="M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z" class="aoB"/>`; for (let a = 0; a <= 180; a += 5) { const b = a % 10 === 0, p = P2(cx, cy, r, a), k = P2(cx, cy, r - (a % 90 === 0 ? 20 : b ? 13 : 7), a); s += line(p[0], p[1], k[0], k[1], b ? 'aoT b' : 'aoT'); if (b) { const l = P2(cx, cy, r - (a % 90 === 0 ? 30 : 24), a); s += txt(l[0], l[1] - (a === 0 || a === 180 ? 6 : 0), a, 'aoL'); } } return s + dot(cx, cy, 3, 'aoM'); };
O.H.aciolcer = aciolcer;
const ray = (cx, cy, a, len, cls, lab) => { const p = P2(cx, cy, len, a), h1 = P2(p[0], p[1], 11, a + 155), h2 = P2(p[0], p[1], 11, a - 155), l = P2(cx, cy, len + 11, a); return `<g class="${cls}">${line(cx, cy, p[0], p[1], 'ry')}<path d="M${f1(h1[0])} ${f1(h1[1])}L${f1(p[0])} ${f1(p[1])}L${f1(h2[0])} ${f1(h2[1])}" class="ry"/>${lab ? txt(l[0], l[1], lab, 'tx b') : ''}</g>`; };
O.H.ray = ray;
/* t: {tip:'yap'|'goz'|'tur', hedef, tol, snap, olcer, tur:[min,max,ad], why} */
E.aci = (t, A) => {
  const W = 372, H = 222, cx = 186, cy = 196, r = 158; let a = t.bas || 0;
  A.S.innerHTML = svg(W, H, `<g class="ol">${t.olcer ? aciolcer(cx, cy, r) : ''}</g><g class="wd"></g>${ray(cx, cy, 0, 164, 'r0', 'C')}<g class="r1"></g>${dot(cx, cy, 5, 'dt')}${txt(cx, cy + 16, 'B', 'tx b')}`);
  const s = A.S.firstElementChild, wd = s.querySelector('.wd'), r1 = s.querySelector('.r1');
  const draw = () => { wd.innerHTML = a > 0 ? `<path d="${sector(cx, cy, 46, 0, a)}" class="af"/><path d="${arc(cx, cy, 46, 0, a)}" class="ar"/>` : ''; const e = P2(cx, cy, 142, a); r1.innerHTML = ray(cx, cy, a, 150, 'mv', 'A') + dot(e[0], e[1], 13, 'tutc'); };
  const set = x => { a = Math.max(0, Math.min(180, Math.round(x / t.snap) * t.snap)); draw(); };
  A.drag(s, p => { let d = Math.atan2(cy - p[1], p[0] - cx) * 180 / Math.PI; if (d < -90) d = 180; if (d < 0) d = 0; set(d); });
  const row = el('div', 'oyRow'), mn = A.btn('↻', () => { snd(); set(a - t.snap); }, 'sec kare'), pl = A.btn('↺', () => { snd(); set(a + t.snap); }, 'sec kare'), snd = () => A.snd.tap();
  mn.setAttribute('aria-label', 'Açıyı küçült'); pl.setAttribute('aria-label', 'Açıyı büyüt');
  const go = A.btn('Tamam', () => {
    const ok = t.tip === 'tur' ? a >= t.tur[0] && a <= t.tur[1] : Math.abs(a - t.hedef) <= t.tol;
    if (!t.olcer) s.querySelector('.ol').innerHTML = aciolcer(cx, cy, r);
    const y = `Senin açın <b>${a}°</b>.`;
    if (ok) A.ok(t.tip === 'goz' ? `${y} ${a === t.hedef ? 'Tam isabet!' : `Hedef ${t.hedef}°, çok yakın.`}` : t.tip === 'tur' ? `${y} ${t.why}` : `${t.hedef}° tamam.`);
    else { if (t.hedef !== undefined) r1.innerHTML += ray(cx, cy, t.hedef, 150, 'gh', ''); A.no(`${y} ${t.why}`); }
  });
  row.append(pl, go, mn); A.C.appendChild(row); set(a);
  A.key(e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') set(a + t.snap); if (e.key === 'ArrowRight' || e.key === 'ArrowDown') set(a - t.snap); if (e.key === 'Enter' && document.activeElement !== go) go.click(); });
  return { auto: ok => { const h = t.tip === 'tur' ? (t.tur[0] + t.tur[1]) / 2 : t.hedef, w = h > 90 ? Math.max(0, h - 60) : Math.min(180, h + 60), g = ok ? h : t.tip === 'tur' ? (t.tur[0] > 90 ? 40 : 135) : w; sim(A, s, [P2(cx, cy, 142, a), P2(cx, cy, 120, (a + g) / 2), P2(cx, cy, 120, g)]); go.click(); } };
};

/* ---------- kutulara ayırma: kartı doğru kutuya at (dokun ya da sürükle) ---------- */
E.sepet = (t, A) => {
  A.S.innerHTML = `<div class="oyPost ${t.cls || ''} ${String(t.item).replace(/<[^>]*>/g, '').length > 44 && !/<svg/.test(t.item) ? 'uzun' : ''}"><div>${t.item}</div></div>`; const card = A.S.firstElementChild;
  const bins = el('div', 'oyBins n' + t.bins.length); t.bins.forEach((b, i) => { const x = el('button', 'oyBin', `<span>${b}</span>`); A.tap(x, () => go(i)); bins.appendChild(x); }); A.C.appendChild(bins);
  const go = i => {
    A.lock(); const c = card.getBoundingClientRect(), b = bins.children[i].getBoundingClientRect(), good = i === t.a; card.style.transition = 'transform .32s cubic-bezier(.4,0,.6,1),opacity .32s';
    card.style.transform = `translate(${b.left + b.width / 2 - c.left - c.width / 2}px,${b.top + b.height / 2 - c.top - c.height / 2}px) scale(.18)`; card.style.opacity = '.25';
    A.later(() => { bins.children[t.a].classList.add('dogru'); if (good) { A.ok(t.why); } else { bins.children[i].classList.add('yanlis'); card.style.transform = ''; card.style.opacity = ''; A.no(dc(t.bins[t.a]) + t.why, t.ek); } }, 330);
  };
  let sx = 0, sy = 0, on = false; card.style.touchAction = 'none';
  card.addEventListener('pointerdown', e => { if (!A.live()) return; on = true; sx = e.clientX; sy = e.clientY; card.style.transition = 'none'; try { card.setPointerCapture(e.pointerId); } catch (x) {} });
  card.addEventListener('pointermove', e => { if (!on || !A.live()) return; card.style.transform = `translate(${e.clientX - sx}px,${e.clientY - sy}px) rotate(${(e.clientX - sx) / 30}deg)`; const h = hitBin(e); [...bins.children].forEach((b, k) => b.classList.toggle('over', k === h)); });
  const hitBin = e => [...bins.children].findIndex(b => { const r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 24 && e.clientY <= r.bottom; });
  const up = e => { if (!on) return; on = false; [...bins.children].forEach(b => b.classList.remove('over')); card.style.transition = 'transform .25s'; if (!A.live()) return; const h = hitBin(e); if (h >= 0 && Math.hypot(e.clientX - sx, e.clientY - sy) > 20) { const c0 = card.style.transform; card.style.transform = ''; void c0; go(h); } else card.style.transform = ''; };
  card.addEventListener('pointerup', up); card.addEventListener('pointercancel', () => { on = false; card.style.transform = ''; });
  A.key(e => { const i = +e.key - 1; if (i >= 0 && i < t.bins.length) go(i); });
  return { auto: ok => bins.children[ok ? t.a : (t.a + 1) % t.bins.length].click() };
};

/* ---------- eşleştirme: iki renkten birer kart seç ---------- */
E.esle = (t, A) => {
  const n = t.pairs.length, g = el('div', 'oyMem ' + (t.cls || '')); const mk = (p, i, s) => { const b = el('button', 'oyMc s' + s, `<span>${p[s]}</span>`); b._i = i; b._s = s; return b; };
  const a = shuf(t.pairs.map((p, i) => mk(p, i, 0))), b = shuf(t.pairs.map((p, i) => mk(p, i, 1)));
  if (/iki/.test(t.cls || '')) { const x = el('div'), y = el('div'); a.forEach(c => x.appendChild(c)); b.forEach(c => y.appendChild(c)); g.append(x, y); } else shuf(a.concat(b)).forEach(c => g.appendChild(c));
  A.S.appendChild(g); let sel = null, done = 0; const cards = a.concat(b);
  A.C.innerHTML = `<p class="oyMini"><i class="s0"></i> ile <i class="s1"></i> renkli kartlardan eşlerini bul</p>`;
  cards.forEach(c => A.tap(c, () => {
    if (c.classList.contains('gone')) return;
    if (!sel || sel === c || sel._s === c._s) { if (sel) sel.classList.remove('sc'); sel = sel === c ? null : c; if (sel) { sel.classList.add('sc'); A.snd.tap(); } return; }
    const u = sel; sel = null; u.classList.remove('sc');
    if (u._i === c._i) { [u, c].forEach(z => { z.classList.add('gone'); z.disabled = true; }); done++; A.snd.pop(); A.part(done / n); if (done === n) A.ok(t.ok || 'Bütün eşleri buldun.', 1300); }
    else { [u, c].forEach(z => z.classList.add('yanlis')); const p = t.pairs[u._i], r = t.pairs[c._i]; A.miss((p[2] || `${p[0]} <b>→</b> ${p[1]}`) + '<br>' + (r[2] || `${r[0]} <b>→</b> ${r[1]}`), () => [u, c].forEach(z => z.classList.remove('yanlis'))); }
  }));
  return { auto: ok => { if (!ok) { const x = a.find(c => !c.disabled), y = b.find(c => !c.disabled && c._i !== x._i); if (y) { x.click(); y.click(); return; } } t.pairs.forEach((p, i) => { const x = a.find(c => c._i === i), y = b.find(c => c._i === i); if (!x.disabled) { x.click(); y.click(); } }); } };
};

/* ---------- kasa: okunuşu verilen sayıyı tuşla ---------- */
const BOL = ['birler', 'binler', 'milyonlar', 'milyarlar'];
E.kasa = (t, A) => {
  const L = t.ans.length; let v = '';
  A.S.innerHTML = `<div class="oySafe"><div class="oyDial" aria-hidden="true"><i></i></div><div class="oyDig" aria-live="polite"></div></div>`; const D = A.S.querySelector('.oyDig');
  const draw = () => { const m = t.yuva ? L : Math.max(1, v.length), G = []; for (let k = 0; k < m; k++) { const gi = Math.floor((m - 1 - k) / 3); if (!G.length || G[G.length - 1].g !== gi) G.push({ g: gi, d: [] }); G[G.length - 1].d.push(v[k] === undefined ? '' : v[k]); } D.innerHTML = G.map(x => `<span class="gr"><span class="ds">${x.d.map(c => `<b class="${c === '' ? 'bo' : ''}">${c === '' ? '•' : c}</b>`).join('')}</span><small>${BOL[x.g]}</small></span>`).join(''); };
  const pad = el('div', 'oyPad'); const press = c => { if (c === 'x') v = v.slice(0, -1); else if (v.length < (t.yuva ? L : 12) && !(v === '' && c === '0')) v += c; A.snd.tap(); draw(); };
  const go = () => { if (!v) return; const ok = v === t.ans, sf = A.S.querySelector('.oySafe'); if (ok) { sf.classList.add('acik'); A.ok(`Kasa açıldı: <b>${num(+t.ans)}</b>`); } else A.no(dc(num(+t.ans)) + `<p>Sen <b>${num(+v)}</b> yazdın.</p>` + t.why); };
  ['1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach(c => { const b = el('button', '', c); A.tap(b, () => press(c)); pad.appendChild(b); });
  const x = el('button', 'sil', '⌫'), z = el('button', '', '0'), k = el('button', 'ac', 'Aç'); x.setAttribute('aria-label', 'Sil'); A.tap(x, () => press('x')); A.tap(z, () => press('0')); A.tap(k, go); pad.append(x, z, k); A.C.appendChild(pad); draw();
  A.key(e => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('x'); else if (e.key === 'Enter' && document.activeElement.tagName !== 'BUTTON') go(); });
  return { auto: ok => { const w = ok ? t.ans : (t.ans[0] === '9' ? '8' : '9') + t.ans.slice(1); v = ''; [...w].forEach(c => [...pad.children].find(b => b.textContent === c).click()); k.click(); } };
};

/* ---------- market: sepeti istenen tutara getir ---------- */
E.market = (t, A) => {
  const c = t.items.map(() => 0), g = el('div', 'oyShelf'), tot = () => sum(t.items.map((x, i) => x.p * c[i]));
  const B = t.items.map((x, i) => { const b = el('button', 'oyPr', `<span class="em">${x.e}</span><small>${x.ad}</small><b>${num(x.p)} TL</b><i></i>`); A.tap(b, () => { if (sum(c) < 12) { c[i]++; A.snd.pop(); draw(); } }); g.appendChild(b); return b; });
  A.S.appendChild(g); const bas = el('div', 'oyCart'), row = el('div', 'oyRow'), go = A.btn('🧾 Kasaya git', () => { const s = tot(); if (!s) { A.hint('Önce sepete ürün ekle.'); return; } if (s === t.hedef) A.ok(t.para ? `${num(t.para)} − ${num(s)} = ${num(t.para - s)} TL para üstü` : `Sepet tam ${num(t.hedef)} TL!`); else A.miss(`Sepetin <b>${num(s)} TL</b> tuttu. ${t.para ? `Para üstünün ${num(t.para - t.hedef)} TL kalması için ${num(t.hedef)} TL harcaman gerekir.` : ''} ${num(Math.abs(s - t.hedef))} TL ${s > t.hedef ? 'fazla' : 'eksik'}.`); }), cl = A.btn('Boşalt', () => { c.fill(0); draw(); }, 'sec');
  const draw = () => { B.forEach((b, i) => { b.querySelector('i').textContent = c[i] ? '×' + c[i] : ''; b.classList.toggle('sc', c[i] > 0); }); const L = t.items.map((x, i) => c[i] ? `<button type="button" data-r="${i}" aria-label="${x.ad} çıkar">${x.e}${c[i] > 1 ? '×' + c[i] : ''} <u>−</u></button>` : '').join(''); bas.innerHTML = `<span class="ls">${L || '<em>Sepet boş, ürünlere dokun</em>'}</span><b>${t.goster ? num(tot()) + ' TL' : '? TL'}</b>`; };
  bas.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b && A.live()) { c[+b.dataset.r]--; A.snd.tap(); draw(); } });
  row.append(cl, go); A.C.append(bas, row); draw();
  return { auto: ok => { c.fill(0); draw(); const w = t.coz.slice(); if (!ok) w[0] = (w[0] || 0) + 1; w.forEach((k, i) => { for (let j = 0; j < k; j++) B[i].click(); }); go.click(); } };
};

/* ---------- bahçe: kareli kâğıtta dikdörtgen çiz ---------- */
E.bahce = (t, A) => {
  const C = t.C || 12, Rw = t.R || 9, u = 28, W = C * u + 6, H = Rw * u + 6; let g = ''; for (let i = 0; i <= C; i++) g += line(3 + i * u, 3, 3 + i * u, H - 3, 'gd'); for (let j = 0; j <= Rw; j++) g += line(3, 3 + j * u, W - 3, 3 + j * u, 'gd');
  A.S.innerHTML = svg(W, H, `<rect x="3" y="3" width="${C * u}" height="${Rw * u}" class="cim"/>${g}<g class="rc"></g>`, 'kare'); const s = A.S.firstElementChild, rc = s.querySelector('.rc'); let a = null, b = null;
  const cell = p => [Math.max(0, Math.min(C - 1, Math.floor((p[0] - 3) / u))), Math.max(0, Math.min(Rw - 1, Math.floor((p[1] - 3) / u)))], dim = () => a ? [Math.abs(a[0] - b[0]) + 1, Math.abs(a[1] - b[1]) + 1] : [0, 0];
  const info = el('p', 'oyMini', 'Parmağını sürükleyerek dikdörtgeni çiz'); const draw = () => { if (!a) { rc.innerHTML = ''; return; } const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]), [w, h] = dim(); rc.innerHTML = `<rect x="${3 + x * u}" y="${3 + y * u}" width="${w * u}" height="${h * u}" class="bh"/>${txt(3 + (x + w / 2) * u, 3 + y * u + (y > 0 ? -9 : 12), w, 'tx b')}${txt(3 + x * u + (x > 0 ? -10 : 11), 3 + (y + h / 2) * u, h, 'tx b')}`; info.innerHTML = `Kenarlar: <b>${w}</b> birim ve <b>${h}</b> birim`; };
  A.drag(s, (p, k) => { const c = cell(p); if (k === 'down') a = c; b = c; draw(); });
  const go = A.btn('Bahçeyi kur', () => { if (!a) { A.hint('Önce kareli alanda parmağını sürükleyip bir dikdörtgen çiz.'); return; } const [w, h] = dim(), al = w * h, ce = 2 * (w + h), y = `Çizdiğin bahçe: alan ${w} × ${h} = <b>${al}</b>, çevre 2 × (${w} + ${h}) = <b>${ce}</b>.`; const ok = (t.alan === undefined || al === t.alan) && (t.cevre === undefined || ce === t.cevre) && (!t.enb || al === t.enb) && (!t.enk || ce === t.enk); if (ok) A.ok(y, 2200); else A.miss(y + ' ' + t.ip); });
  A.C.append(info, go); const mid = c => [3 + (c[0] + 0.5) * u, 3 + (c[1] + 0.5) * u];
  return { auto: ok => { const [w, h] = ok ? t.coz : [1, 1]; sim(A, s, [mid([0, 0]), mid([w - 1, 0]), mid([w - 1, h - 1])]); go.click(); } };
};

/* ---------- pizza: siparişteki kadar dilim koy ---------- */
E.pizza = (t, A) => {
  const n = t.n, k = t.kSay, on = new Set(), r = 74; let g = ''; const sw = A.S.clientWidth || 360, sh = Math.max(120, (A.S.clientHeight || 400) - 70); let kol = 1, eb = 0; for (let c = 1; c <= k; c++) { const z = Math.min(sw / c, sh / Math.ceil(k / c)); if (z > eb + 1) { eb = z; kol = c; } } const sat = Math.ceil(k / kol), W = kol * 170 + 10, Hh = sat * 170 + 6;
  for (let p = 0; p < k; p++) { const son = Math.floor(p / kol) === sat - 1 ? k - (sat - 1) * kol : kol, cx = 90 + (p % kol) * 170 + (kol - son) * 85, cy = 88 + Math.floor(p / kol) * 170; g += `<circle cx="${cx}" cy="${cy}" r="${r + 8}" class="tabak"/>`; for (let i = 0; i < n; i++) { const a1 = 90 - (i + 1) * 360 / n, a2 = 90 - i * 360 / n, m = (a1 + a2) / 2, c1 = P2(cx, cy, r * 0.62, m), c2 = P2(cx, cy, r * 0.34, m + (n < 6 ? 14 : 0)); g += `<g class="dl" data-k="${p * n + i}" role="button" tabindex="0" aria-label="${p + 1}. pizza ${i + 1}. dilim"><path d="${sector(cx, cy, r, a1, a2)}" class="hm"/><path d="${sector(cx, cy, r - 7, a1, a2)}" class="pn2"/><g class="mlz"><circle cx="${f1(c1[0])}" cy="${f1(c1[1])}" r="${n > 10 ? 4 : 6.5}"/>${n <= 6 ? `<circle cx="${f1(c2[0])}" cy="${f1(c2[1])}" r="5"/>` : ''}</g></g>`; } }
  A.S.innerHTML = `<div class="oyPz"><div class="oyCus"><span aria-hidden="true">${t.kim}</span><p>${t.der}</p></div>${svg(W, Hh, g)}</div>`; const s = A.S.querySelector('svg');
  const tog = d => { const x = +d.dataset.k; if (on.has(x)) on.delete(x); else on.add(x); d.classList.toggle('sc', on.has(x)); A.snd.pop(); };
  s.addEventListener('click', e => { const d = e.target.closest('.dl'); if (d && A.live()) tog(d); }); s.addEventListener('keydown', e => { const d = e.target.closest('.dl'); if (d && A.live() && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); tog(d); } });
  const need = t.val.n * n / t.val.d; const go = A.btn('🍽️ Servis et', () => { if (on.size === need) A.ok(t.ok); else A.miss(`Tabakta <b>${on.size}</b> dilim var; her dilim bir pizzanın ${fr(1, n)}'i. ${t.ip}`); });
  A.C.appendChild(go);
  return { need, auto: ok => { const w = ok ? need : need === 1 ? 2 : need - 1; [...s.querySelectorAll('.dl')].forEach((d, i) => { if ((i < w) !== on.has(i)) d.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); go.click(); } };
};

/* ---------- sıralama merdiveni ---------- */
E.sirala = (t, A) => {
  const n = t.cards.length, dir = t.dir || 1, left = t.cards.slice(), st = el('div', t.adim ? 'oyAdim' : 'oyStairs' + (dir < 0 ? ' ters' : '')); if (t.fig) { const f = el('div', 'oyFig', /^<div class="oySoz/.test(t.fig) ? O.bag(t.fig, 0) : t.fig); A.S.classList.add(t.ust ? 'ustte' : 'iki'); A.S.appendChild(f); }
  for (let i = 0; i < n; i++) { const d = el('div', 'bs', `<span></span><i style="height:${dir > 0 ? 14 + i * 11 : 14 + (n - 1 - i) * 11}%"></i>`); st.appendChild(d); } A.S.appendChild(st);
  let k = 0; const box = A.opts(t.cards.map(c => c.h), (i, b) => {
    const c = t.cards[i]; if (b.disabled) return; const best = left.reduce((x, y) => (y.v - x.v) * dir < 0 ? y : x);
    if (Math.abs(c.v - best.v) < 1e-9) { left.splice(left.indexOf(c), 1); b.disabled = true; b.classList.add('gitti'); const d = st.children[k]; d.firstElementChild.innerHTML = c.h; d.classList.add('dolu'); k++; A.snd.hop(); A.part(k / (n + (t.then ? 1 : 0))); if (k === n) { if (t.then) sor(); else { const L = t.cards.slice().sort((x, y) => (x.v - y.v) * dir), ar = dir > 0 ? ' &lt; ' : ' &gt; '; A.ok(t.ok || L.map(x => x.h).join(ar) + (L.every(x => x.d) ? `<p>${L.map(x => x.d).join(ar)}</p>` : ''), 2600); } } }
    else { b.classList.add('yanlis'); A.miss(t.adim ? `Sıradaki adım: <b>${best.h}</b> ${t.why || ''}` : `${best.h} ${best.d ? '= ' + best.d : ''} <br>${c.h} ${c.d ? '= ' + c.d : ''}<br>Sıradaki ${dir > 0 ? 'en küçük' : 'en büyük'} olan ${best.h}. ${t.why || ''}`, () => b.classList.remove('yanlis')); }
  }, (t.adim ? 'adim' : 'kart ') + (t.cls || ''));
  A.C.appendChild(box); let sub = null;
  const sor = () => { A.C.innerHTML = ''; A.q(t.then.q); sub = E.soru(Object.assign({ fig: A.S.innerHTML }, t.then), A); };
  return { auto: ok => { if (sub) { sub.auto(ok); return; } if (!ok) { const w = left.reduce((x, y) => (y.v - x.v) * dir > 0 ? y : x); box.children[t.cards.indexOf(w)].click(); return; } const o = t.cards.map((c, i) => [c.v, i]).sort((x, y) => (x[0] - y[0]) * dir); o.forEach(x => box.children[x[1]].click()); if (sub) sub.auto(true); } };
};

/* ---------- paraşütçü: sayı doğrusunda doğru yere in ---------- */
E.nisan = (t, A) => {
  const W = 372, H = 196, x0 = 28, x1 = 344, y = 134, X = v => x0 + (v - t.min) / (t.max - t.min) * (x1 - x0), V = x => t.min + (x - x0) / (x1 - x0) * (t.max - t.min), st = t.snap || (t.max - t.min) / 160; let v = t.bas === undefined ? t.min : t.bas;
  let g = `<rect x="0" y="${y}" width="${W}" height="${H - y}" class="yer" rx="10"/><line x1="8" x2="${W - 8}" y1="${y}" y2="${y}" class="ek"/><path d="M${W - 14} ${y - 5}L${W - 6} ${y}L${W - 14} ${y + 5}M14 ${y - 5}L6 ${y}L14 ${y + 5}" class="ek"/>`;
  t.ticks.forEach(k => { g += line(X(k.v), y - (k.b ? 9 : 5), X(k.v), y + (k.b ? 9 : 5), 'tk' + (k.b ? ' b' : '')); if (k.l !== undefined) g += Array.isArray(k.l) ? U.sfr(X(k.v), y + 30, k.l[0], k.l[1], 13) : txt(X(k.v), y + 24, k.l, 'tx' + (k.b ? ' b' : ' s')); });
  A.S.innerHTML = svg(W, H, g + `<g class="hf"></g><g class="pr"><line x1="0" x2="0" y1="66" y2="${y}" class="ip"/><path d="M-6 ${y - 11}L6 ${y - 11}L0 ${y - 2}Z" class="ok2"/><g class="in"><text x="0" y="40" class="pem" text-anchor="middle" dominant-baseline="central">🪂</text></g></g>`); const s = A.S.firstElementChild, pr = s.querySelector('.pr'), inn = s.querySelector('.in');
  const set = x => { v = Math.max(t.min, Math.min(t.max, t.snap ? t.min + Math.round((x - t.min) / t.snap) * t.snap : x)); pr.setAttribute('transform', `translate(${f1(X(v))} 0)`); };
  A.drag(s, p => set(V(p[0])));
  const L = A.btn('◀', () => { A.snd.tap(); set(v - st); }, 'sec kare'), Rr = A.btn('▶', () => { A.snd.tap(); set(v + st); }, 'sec kare'); L.setAttribute('aria-label', 'Sola'); Rr.setAttribute('aria-label', 'Sağa');
  const go = A.btn('Atla!', () => { A.lock(); inn.style.transition = 'transform .5s cubic-bezier(.4,0,.8,.6)'; inn.style.transform = `translateY(${y - 58}px)`; A.snd.hop(); A.later(() => {
    const d = Math.abs(v - t.hedef), ok = d <= t.tol + 1e-9; s.querySelector('.hf').innerHTML = (t.alt || []).map(k => line(X(k), y - 6, X(k), y + 6, 'tk al')).join('') + `<line x1="${f1(X(t.hedef))}" x2="${f1(X(t.hedef))}" y1="${y - 26}" y2="${y + 2}" class="fl"/><text x="${f1(X(t.hedef) + 7)}" y="${y - 24}" class="fem" text-anchor="middle" dominant-baseline="central">🚩</text>`;
    if (ok) A.ok((d <= t.tol / 3 + 1e-9 ? 'Tam isabet! ' : 'Çok yakın indin! ') + (t.ok || '')); else A.no(t.why);
  }, 520); });
  const row = el('div', 'oyRow'); row.append(L, go, Rr); A.C.appendChild(row); set(v);
  A.key(e => { if (e.key === 'ArrowLeft') set(v - st); if (e.key === 'ArrowRight') set(v + st); if (e.key === 'Enter' && document.activeElement !== go) go.click(); });
  return { auto: ok => { const w = t.hedef - t.min > t.max - t.hedef ? t.min : t.max; sim(A, s, [[X(v), 40], [X((v + t.hedef) / 2), 50], [X(ok ? t.hedef : w), 50]]); go.click(); } };
};

/* ---------- sütun grafiği kur ---------- */
E.grafik = (t, A) => {
  const W = 360, H = 236, L = 34, B = 50, T = 12, n = t.cats.length, ph = H - B - T, pw = W - L - 8, cw = pw / n, Y = v => T + ph - v / t.max * ph, v = t.cats.map(() => 0); let g = ''; for (let k = 0; k <= t.max; k += t.birim) g += line(L, Y(k), W - 8, Y(k), k ? 'gd' : 'ek') + (t.max / t.birim <= 8 || k % (t.birim * 2) === 0 ? txt(L - 14, Y(k), k, 'tx s') : ''); t.cats.forEach((c, i) => { g += txt(L + (i + 0.5) * cw, H - B + 20, c.e, 'em2') + txt(L + (i + 0.5) * cw, H - B + 40, c.ad, 'tx s'); });
  A.S.classList.add('dik'); A.S.innerHTML = `<div class="oyTab">${t.tablo}</div><div class="oyChart">${svg(W, H, g + '<g class="br"></g>')}</div>`; const s = A.S.querySelector('.oyChart svg'), br = s.querySelector('.br');
  const draw = chk => { br.innerHTML = t.cats.map((c, i) => { const x = L + i * cw + cw * 0.2, w = cw * 0.6; return (v[i] ? `<rect x="${f1(x)}" y="${f1(Y(v[i]))}" width="${f1(w)}" height="${f1(Y(0) - Y(v[i]))}" rx="4" class="su ${chk ? (v[i] === c.v ? 'iy' : 'kt') : ''}"/>` : '') + `<rect x="${f1(x - 3)}" y="${f1(Y(v[i]) - 6)}" width="${f1(w + 6)}" height="12" rx="6" class="tut"/>` + (chk && v[i] !== c.v ? `<rect x="${f1(x)}" y="${f1(Y(c.v))}" width="${f1(w)}" height="${f1(Y(0) - Y(c.v))}" rx="4" class="hy"/>` : ''); }).join(''); };
  let col = -1; A.drag(s, (p, k) => { if (k === 'down') { col = Math.floor((p[0] - L) / cw); if (col < 0 || col >= n) return false; } const nv = Math.max(0, Math.min(t.max, Math.round((Y(0) - p[1]) / ph * t.max / t.birim) * t.birim)); if (nv !== v[col]) { v[col] = nv; A.snd.tap(); draw(); } });
  const go = A.btn('Grafiği tamamla', () => { const bad = t.cats.filter((c, i) => v[i] !== c.v); draw(true); if (!bad.length) A.ok('Grafik tabloyla birebir uyuyor.'); else A.miss('Kesik çizgili yükseklikler doğru olanı gösteriyor: ' + bad.map(c => `${c.ad} <b>${c.v}</b>`).join(', ') + '. ' + (t.why || ''), () => draw()); });
  A.C.append(el('p', 'oyMini', 'Sütunu parmağınla yukarı çek'), go); draw();
  return { auto: ok => { t.cats.forEach((c, i) => { const x = L + (i + 0.5) * cw; sim(A, s, [[x, Y(0) - 2], [x, Y(c.v / 2)], [x, Y(ok || i ? c.v : c.v === t.max ? 0 : t.max)]]); }); go.click(); } };
};

/* ---------- işlem önceliği: sıradaki işleme dokun ---------- */
const PR = { '+': 1, '−': 1, '×': 2, '÷': 2, '·': 2 };
const isN = x => x && x.k === 'n', isO = x => x && x.k === 'o';
function opValid(T, i) { const c = T[i]; if (c.k === 'p') return isN(T[i - 1]); if (c.k !== 'o' || !isN(T[i - 1]) || !isN(T[i + 1]) || (T[i + 2] && T[i + 2].k === 'p')) return false; if (isO(T[i - 2]) && PR[T[i - 2].o] >= PR[c.o]) return false; if (isO(T[i + 2]) && PR[T[i + 2].o] > PR[c.o]) return false; return true; }
function opApply(T, i) { T = T.slice(); let v; if (T[i].k === 'p') { v = Math.pow(T[i - 1].v, T[i].e); T.splice(i - 1, 2, { k: 'n', v, y: 1 }); } else { const a = T[i - 1].v, b = T[i + 1].v, o = T[i].o; v = o === '+' ? a + b : o === '−' ? a - b : o === '÷' ? a / b : a * b; T.splice(i - 1, 3, { k: 'n', v, y: 1 }); } for (let j = 1; j < T.length - 1; j++) if (T[j].k === 'n' && T[j - 1].k === '(' && T[j + 1].k === ')') { T.splice(j - 1, 3, T[j]); break; } return T; }
O.H.opValid = opValid; O.H.opApply = opApply;
const tokH = x => x.k === 'n' ? num(x.v) : x.k === 'o' ? x.o : x.k === 'p' ? num(x.e) : x.k;
const ifade = T => T.map(x => x.k === 'p' ? `<sup>${x.e}</sup>` : x.k === 'o' ? ' ' + x.o + ' ' : x.k === 'n' ? U.par(x.v) : x.k).join('');
O.H.ifade = ifade;
E.oncelik = (t, A) => {
  let T = t.T; const hist = []; A.S.classList.add('dik'); A.S.innerHTML = '<div class="oyHs"></div><div class="oyEx"></div>'; const H = A.S.firstElementChild, X = A.S.lastElementChild; const tot = T.filter(x => x.k === 'o' || x.k === 'p').length; let k = 0;
  const draw = () => { X.innerHTML = ''; T.forEach((x, i) => { if (x.k === 'o' || x.k === 'p') { const b = el('button', x.k === 'p' ? 'us' : 'op', tokH(x)); b.setAttribute('aria-label', x.k === 'p' ? 'üs ' + x.e : x.o + ' işlemi'); b.dataset.i = i; A.tap(b, () => tapOp(i, b)); X.appendChild(b); } else X.appendChild(el('span', x.k === 'n' ? 'sy' + (x.y ? ' yeni' : '') : 'pz', x.k === 'n' && x.v < 0 ? U.par(x.v) : tokH(x))); }); };
  const kural = i => { const c = T[i]; const inPar = T.some(x => x.k === '('); let dp = 0; for (let j = 0; j < i; j++) dp += T[j].k === '(' ? 1 : T[j].k === ')' ? -1 : 0; if (inPar && !dp) return 'Önce <b>parantez içi</b> yapılır.'; if (T.some((x, j) => x.k === 'p' && opValid(T, j)) && c.k !== 'p') return 'Önce <b>üslü ifade</b> hesaplanır.'; if (PR[c.o] === 1 && T.some((x, j) => x.k === 'o' && PR[x.o] === 2 && opValid(T, j))) return 'Önce <b>çarpma ve bölme</b>, sonra toplama ve çıkarma yapılır.'; return 'Aynı öncelikteki işlemler <b>soldan sağa</b> yapılır.'; };
  const tapOp = (i, b) => { if (!opValid(T, i)) { b.classList.add('yanlis'); A.miss(kural(i), () => b.classList.remove('yanlis')); return; } hist.push(ifade(T)); T = opApply(T.map(x => Object.assign({}, x, { y: 0 })), i); k++; A.snd.pop(); A.part(k / tot); H.innerHTML = hist.slice(-3).map(h => `<p>${h}</p>`).join(''); draw(); if (T.length === 1) A.ok(`Sonuç: <b>${num(T[0].v)}</b>`, 1700); };
  A.C.appendChild(el('p', 'oyMini', 'Sırası gelen işlemin işaretine dokun')); draw();
  return { auto: ok => { const op = () => [...X.querySelectorAll('button')]; if (!ok) { const w = op().find(b => !opValid(T, +b.dataset.i)); if (w) { w.click(); return true; } } let g = 0; while (T.length > 1 && g++ < 20) op().find(b => opValid(T, +b.dataset.i)).click(); return true; } };
};

/* ---------- torba: çizim ve kurma ---------- */
const RENK = { k: ['#D9503F', 'kırmızı'], m: ['#3F7FC1', 'mavi'], s: ['#F0B429', 'sarı'], y: ['#3F9E63', 'yeşil'], r: ['#8A63C7', 'mor'], b: ['#F4F1EA', 'beyaz'] }; O.H.RENK = RENK;
/* L: ['k','k','m',…] → içi görünen torba */
const torba = (L, w) => { const n = L.length, per = n > 12 ? 6 : n > 6 ? 5 : 4, r = n > 12 ? 7.4 : n > 6 ? 9 : 11.4, rows = Math.ceil(n / per); let g = `<path d="M40 44Q22 90 26 138Q30 172 90 172Q150 172 154 138Q158 90 140 44Z" class="tbg"/><path d="M36 40Q90 54 144 40" class="tbi"/><path d="M60 38Q90 22 120 38" class="tbi"/>`; L.forEach((c, i) => { const ry = Math.floor(i / per), inR = ry === rows - 1 ? n - ry * per : per; const x = 90 + (i % per - (inR - 1) / 2) * (r * 2 + 1.5) + (rows > 1 ? (ry % 2 ? 1 : -1) : 0), y = 168 - r - ry * (r * 1.9); g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${RENK[c][0]}" class="tp"/>`; }); return svg(180, 180, g, w || ''); }; O.H.torba = torba;
/* t: {tot, min, max, renk:[a,b], q, why} — a renginden kaç top konmalı */
E.torbakur = (t, A) => {
  let v = t.bas; const [c1, c2] = t.renk; const draw = () => { A.S.innerHTML = torba(shufFix(range(0, t.tot - 1).map(i => i < v ? c1 : c2))); }; const shufFix = L => { const o = []; L.forEach((x, i) => { o[(i * 7) % L.length] = x; }); return o.every(z => z !== undefined) && o.length === L.length ? o : L; };
  const st = A.step({ label: `<i class="tpk" style="background:${RENK[c1][0]}"></i> ${RENK[c1][1]}`, min: 0, max: t.tot, v, on: x => { v = x; draw(); inf(); } }), info = el('p', 'oyMini'), inf = () => info.innerHTML = `${RENK[c1][1]}: <b>${v}</b> · ${RENK[c2][1]}: <b>${t.tot - v}</b>`;
  const go = A.btn('Tamam', () => { if (v >= t.min && v <= t.max) A.ok(`${t.tot} topun ${v} tanesi ${RENK[c1][1]}. ${t.why}`, 2300); else A.no(`${t.tot} topun ${v} tanesini ${RENK[c1][1]} yaptın. ${t.why}`); });
  A.C.append(info, st, go); draw(); inf(); return { auto: ok => { const h = ok ? t.min : t.min > 0 ? 0 : t.tot; let g = 0; while (st.val() !== h && g++ < 40) (st.val() < h ? st.up : st.down).click(); go.click(); } };
};

/* ---------- balon patlatma ---------- */
E.balon = (t, A) => {
  const sky = el('div', 'oySky'); A.S.appendChild(sky); let got = 0, bag = [], lane = -1, lane2 = -1; const live = new Set(), last = []; const cnt = el('p', 'oyMini'); A.C.appendChild(cnt); const say = () => cnt.innerHTML = `Patlatılan: <b>${got} / ${t.need}</b>`; say();
  const lanes = sky.clientWidth > 620 ? 7 : 4;
  const spawn = () => {
    if (!A.alive()) return; if (!A.live() || document.hidden) { A.later(spawn, 250); return; } if (!bag.length) bag = shuf([1, 1, 1, 0, 0]);
    const good = !!bag.pop(); let m, c = 0; do { m = t.make(good); } while (last.includes(m.h) && ++c < 30); last.push(m.h); if (last.length > 6) last.shift();
    let l; do { l = int(0, lanes - 1); } while (l === lane || (lanes > 3 && l === lane2)); lane2 = lane; lane = l;
    const b = el('button', 'oyBal', `<span>${m.h}</span>`); b.style.left = f1((l + 0.5) / lanes * 100) + '%'; b.style.setProperty('--h', pick([8, 28, 150, 200, 265, 330])); sky.appendChild(b); const H = sky.clientHeight || 300; let an = null; try { an = b.animate([{ transform: 'translate(-50%,0)' }, { transform: `translate(calc(-50% + ${pick([-10, 10])}px),${-(H + 110) / 2}px)`, offset: 0.5 }, { transform: `translate(-50%,${-(H + 110)}px)` }], { duration: t.sure * Math.max(0.75, Math.min(1.5, H / 340)), easing: 'linear' }); } catch (e) {}
    const o = { b, good, m, an }; live.add(o); if (an) an.onfinish = () => { live.delete(o); b.remove(); };
    const hitB = () => { if (!A.live() || !live.has(o)) return; if (good) { live.delete(o); if (an) an.pause(); b.classList.add('pat'); A.snd.pop(); got++; say(); A.part(got / t.need); setTimeout(() => b.remove(), 220); if (got >= t.need) { live.forEach(z => z.an && z.an.pause()); A.ok(t.ok || 'Gökyüzü temiz!', 1300); } } else { live.forEach(z => z.an && z.an.pause()); b.classList.add('yanlis'); A.miss(m.why, () => { live.delete(o); b.remove(); live.forEach(z => z.an && z.an.play()); }); } };
    b.addEventListener('pointerdown', e => { e.preventDefault(); hitB(); }); b.addEventListener('click', hitB);
    A.later(spawn, t.ara);
  };
  A.later(spawn, 200);
  return { end: () => live.forEach(z => { try { z.an && z.an.cancel(); } catch (e) {} }), wait: true, auto: ok => { const o = [...live].find(z => z.good === ok); if (!o) return false; o.b.click(); return true; } };
};

/* ---------- asal kırıcı ---------- */
const us = L => { const m = {}; L.forEach(p => m[p] = (m[p] || 0) + 1); return Object.keys(m).map(Number).sort((a, b) => a - b).map(p => m[p] > 1 ? `${p}<sup>${m[p]}</sup>` : p).join(' · '); }; O.H.us = us;
const bolK = p => ({ 2: 'Birler basamağı çift olan sayılar 2 ile bölünür.', 3: 'Rakamları toplamı 3\'ün katı olan sayılar 3 ile bölünür.', 5: 'Birler basamağı 0 veya 5 olan sayılar 5 ile bölünür.' }[p] || `${p}${U.ek(p, 'in')} katlarını düşün: ${[1, 2, 3, 4].map(k => k * p).join(', ')}…`);
/* taş kırma ve çarpan ağacı: altta taş durur, çekiç vurdukça kırılır; kopan asal parça yukarı uçup ağacın dalına oturur, taşta kalan sayı yazar. Taşta asal sayı kalınca taş altın olur ve biter.
   t: {n:[sayı] ya da [sayı, sayı], ps:[asallar], agac: en çok kaç kez dallanır, asal:true/false, sor?}
   İki sayıda ağaçlar yan yana büyür, çekiç bölebildiği her ağacı dallandırır; iki ağaçta birden bulunan asal ★ alır. sor: ağaç bitince gelen soru (üslü yazılış, EBOB, EKOK) */
E.kirici = (t, A) => {
  const K = t.agac, two = t.n.length > 1, G = 53, D = 37, y0 = 25, H = y0 * 2 + G * K + 2, W1 = two ? 3 * D + 66 : D * (K + 1) + 78, W = two ? W1 * 2 + 14 : W1, T = t.n.map((N, i) => ({ N, c: N, P: [], x: i * (W1 + 14), son: false })); let kay = 0, sub = null, tas = true;
  /* tek ağaç sağa doğru büyür; iki ağaç dar alana sığsın diye kalan sayı bir sağa bir sola iner */
  const X = k => two ? 21 + D + 10 + (k % 2 ? D : 0) : 39 + D + D * k, yon = k => two && k % 2 ? -1 : 1, Y = k => y0 + G * k, bitti = () => T.every(z => z.son), yap = z => z.son ? z.P.concat(z.c) : z.P;
  A.S.classList.add('dik'); A.S.innerHTML = '<div class="oyAgac"></div><div class="oyLad" aria-live="polite"></div>'; const ag = A.S.firstElementChild, ld = A.S.lastElementChild;
  /* ortak asallar: iki ağacın uçlarındaki eşit asallar birer birer eşlenir */
  const ortak = () => { const a = yap(T[0]), b = two ? yap(T[1]) : [], e = [new Set(), new Set()], L = []; a.forEach((p, i) => { const j = b.findIndex((q, k) => q === p && !e[1].has(k)); if (j >= 0) { e[0].add(i); e[1].add(j); L.push(p); } }); return { e, L: L.sort((p, q) => p - q) }; };
  const asal = (x, y, p, s, o, u) => `<g class="ag${s}${o ? ' or' : ''}${u ? ' ucan' : ''}"${u ? ` style="--dx:${f1(u[0])}px;--dy:${f1(u[1])}px"` : ''}><circle cx="${f1(x)}" cy="${y}" r="21" class="agA"/>${txt(x, y + 1, p, 'agT')}${o ? `<g class="agO"><circle cx="${f1(x + 17)}" cy="${y - 16}" r="10"/>${txt(x + 17, y - 15.5, '★', '')}</g>` : ''}</g>`, kutu = (x, y, v, s) => `<g class="ag${s}"><rect x="${f1(x - 31)}" y="${y - 19}" width="62" height="38" rx="12" class="agK"/>${txt(x, y + 1, num(v), 'agS')}</g>`;
  /* taş: sayı küçüldükçe küçülür; vurulunca çekiç iner, kırıntılar saçılır */
  let RH = 0, TY = 0; const TK = [[24, 3], [72, 0], [98, 30], [93, 74], [66, 100], [24, 96], [1, 66], [5, 24]], tasX = z => two ? z.x + W1 / 2 : W / 2, tasC = (z, vur) => { const r = RH * .47 * (.52 + .48 * Math.log(z.c + 1) / Math.log(z.N + 1)), p = L => L.map(q => f1((q[0] - 50) / 50 * r) + ' ' + f1((q[1] - 50) / 50 * r)).join(), as = z.son || z.alt, yer = (x, y, h) => `<g transform="translate(${f1(x)} ${f1(y)})">${h}</g>`;
    /* her parça kendi (0, 0) noktasının çevresinde çizilir: eski iPhone'da da yerinde döner */
    return yer(tasX(z), TY, `<g class="ts${as ? ' as' : ''}${vur ? ' vur' : ''}"><polygon points="${p(TK)}" class="tsB"/><polygon points="${p([TK[0], TK[1], TK[2], [62, 26], [30, 24], TK[7]])}" class="tsI"/>${as ? '' : `<path d="M${p([[72, 0]])}L${p([[64, 14]])}L${p([[72, 24]])}M${p([[1, 66]])}L${p([[15, 70]])}L${p([[20, 84]])}" class="tsC"/>`}<text y="2" class="tsT" style="font-size:${f1(RH * .28)}px">${num(z.c)}</text></g>`
      + (vur ? [[-50, -18, 1], [-36, -40, .7], [30, -44, .8], [52, -20, 1.1], [-48, 14, .8], [50, 18, .7], [-20, 34, .6], [24, 34, .9]].map(q => yer(q[0] * r / 80, q[1] * r / 80, `<path class="tsK" style="--a:${f1(q[0] * r / 34)}px;--b:${f1(q[1] * r / 34)}px" d="M${f1(-r * .12 * q[2])} ${f1(r * .06 * q[2])}l${f1(r * .1 * q[2])} ${f1(-r * .22 * q[2])}l${f1(r * .2 * q[2])} ${f1(r * .12 * q[2])}l${f1(-r * .1 * q[2])} ${f1(r * .22 * q[2])}z"/>`)).join('') + yer(r * .8 + 18, -r * .75 + 24, `<g class="tsH" aria-hidden="true">${txt(-18, -24, '🔨', '')}</g>`) : '')); };
  const draw = (Y0 = []) => {
    /* taşın boyu: ağaca yer kaldıkça büyür */ if (!RH) { const s = Math.min(ag.clientWidth / W, 1.12) || 1; RH = Math.max(82, Math.min(128, ag.clientHeight / s - H)); TY = H + RH / 2; }
    const o = ortak(); let h = ''; /* tek ağaç her adımda ortada kalsın diye kaydırılır */ const n0 = T[0].P.length, sx = two ? 0 : W / 2 - (n0 ? (X(0) - D - 21 + X(n0 - 1) + D + 31) / 2 : X(0)), tr = v => `translate(${f1(v)}px,0)`;
    T.forEach((z, n) => { let g = '', d = '', v = z.N; const son = z.P.length - 1, x0 = z.x; z.P.forEach((p, k) => { const y2 = k === son && Y0[n] ? ' yeni' : '', x = x0 + X(k), y = Y(k), a = x - D * yon(k), b = x + D * yon(k); d += `<path class="agD${y2}" pathLength="1" d="M${f1(x)} ${y + 18}L${f1(a)} ${y + G - 20}"/><path class="agD${y2}" pathLength="1" d="M${f1(x)} ${y + 18}L${f1(b)} ${y + G - 18}"/>`; g += asal(a, y + G, p, y2, o.e[n].has(k), y2 && [(two ? tasX(z) : W / 2 - sx) - a, TY - y - G]); v /= p; g += k === son ? z.son ? asal(b, y + G, v, y2, o.e[n].has(k + 1)) : kutu(b, y + G, v, y2 + ' son') : kutu(b, y + G, v, ''); }); h += d + kutu(x0 + X(0), Y(0), z.N, z.P.length ? '' : ' son') + g; });
    ag.innerHTML = svg(f1(W), tas ? f1(H + RH) : H, (tas ? T.map((z, i) => tasC(z, Y0[i])).join('') : '') + `<g class="agW" style="transform:${tr(sx)}">${h}</g>`, '', `role="img" aria-label="${T.map(z => num(z.N)).join(' ve ')} ${two ? 'sayılarının çarpan ağaçları' : 'sayısının çarpan ağacı'}"`);
    if (n0 && !two && !matchMedia('(prefers-reduced-motion:reduce)').matches) try { ag.querySelector('.agW').animate([{ transform: tr(kay) }, { transform: tr(sx) }], { duration: 320, easing: 'ease-out' }); } catch (e) {} kay = sx;
    const z = T[0]; ld.innerHTML = two ? `<p class="agL">${o.L.length ? `<b>★ Ortak:</b> ${o.L.join(' · ')}` : U.NB}</p>` : z.P.length ? `<p>${num(z.N)} = ${z.P.join(' · ')} · ${z.son ? z.c : `<b>${num(z.c)}</b>`}</p>` : '';
  };
  const bol = p => T.map(z => !z.son && z.c !== p && z.c % p === 0), vur = (p, b) => {
    if (sub || bitti()) return; const d = bol(p), ac = T.filter(z => !z.son); if (!d.some(Boolean)) { b.classList.add('yanlis'); A.miss(ac.some(z => z.c === p) ? `${p} zaten asal.` : ac.length > 1 ? `${ac.map(z => z.c).join(' ve ')} sayılarının ikisi de ${p} ile tam bölünmez. ${bolK(p)}` : `${num(ac[0].c)} sayısı ${p} ile tam bölünmez (kalan ${ac[0].c % p}). ${bolK(p)}`, () => b.classList.remove('yanlis')); return; }
    T.forEach((z, i) => { if (d[i]) { z.P.push(p); z.c /= p; z.son = U.isPrime(z.c); } }); A.snd.pop(); draw(d); if (!bitti()) return; if (!t.sor) { A.ok(`${num(T[0].N)} = ${us(yap(T[0]))}`, 2600); return; }
    A.lock(); A.later(() => { A.unlock(); tas = false; draw(); A.C.innerHTML = ''; const s = t.sor; A.q(s.q); const o = A.opts(s.opts, i => { [...o.children].forEach((x, k) => x.classList.add(k === s.a ? 'dogru' : k === i ? 'yanlis' : 'sonuk')); if (i === s.a) A.ok(s.why, 2600); else A.no(dc(s.opts[s.a]) + s.why); }); A.C.appendChild(o); sub = { auto: ok => o.children[ok ? s.a : (s.a + 1) % 4].click() }; }, 1300);
  };
  const bar = el('div', 'oyHam'), hs = t.ps.map(p => { const b = el('button', '', `<span aria-hidden="true">🔨</span><b>${p}</b>`); b.setAttribute('aria-label', p + ' ile böl'); A.tap(b, () => vur(p, b)); bar.appendChild(b); return b; }), N = t.n[0]; A.C.append(bar);
  const asl = two ? null : A.btn('Bu sayı asal', () => { if (T[0].P.length) { A.hint('Taşı kırmaya başladın; taşta kalan sayıyı bölen çekiçle devam et.'); return; } if (t.asal) { T[0].alt = 1; draw(); A.ok(`${N} asaldır: yalnız 1'e ve kendisine bölünür.`); } else A.miss(`${num(N)} asal değil, 1 ve kendisinden başka böleni de var.`); }, 'sec'); if (asl) A.C.append(asl); draw();
  return { wait: true, auto: ok => { if (sub) { sub.auto(ok); return true; } if (t.asal) { (ok ? asl : hs[0]).click(); return true; } if (!ok) { const i = t.ps.findIndex(p => !bol(p).some(Boolean)); if (i >= 0) { hs[i].click(); return true; } if (asl) { asl.click(); return true; } } let g = 0; while (!bitti() && g++ < 30) hs[t.ps.findIndex(p => bol(p).some(Boolean))].click(); return ok; } };
};

/* ---------- tavşan ile kurbağa: ortak kat ---------- */
E.tavsan = (t, A) => {
  const M = t.M, W = 372, H = 206, x0 = 16, x1 = 356, X = v => x0 + v / M * (x1 - x0), y = 112, pos = [0, 0], st = [t.a, t.b], em = ['🐇', '🐸'], tr = [[0], [0]]; let g = line(x0 - 6, y, x1 + 8, y, 'ek'); const lb = M <= 24 ? 2 : M <= 45 ? 5 : 10; for (let i = 0; i <= M; i++) if (M <= 40 || i % 2 === 0 || i % lb === 0) g += line(X(i), y - (i % lb ? 3 : 7), X(i), y + (i % lb ? 3 : 7), 'tk' + (i % lb ? '' : ' b')) + (i % lb ? '' : txt(X(i), y + 18, i, 'tx s hal'));
  A.S.innerHTML = svg(W, H, g + '<g class="iz"></g><g class="hy2"></g>'); const s = A.S.firstElementChild, iz = s.querySelector('.iz'), hy = s.querySelector('.hy2');
  const arcs = (k, up) => tr[k].slice(1).map((v, i) => { const a = X(tr[k][i]), b = X(v), h = Math.min(34, (b - a) * 0.7) * (up ? -1 : 1); return `<path d="M${f1(a)} ${y}Q${f1((a + b) / 2)} ${f1(y + h * 1.6)} ${f1(b)} ${y}" class="zp z${k}"/>`; }).join('') + tr[k].slice(1).map(v => dot(X(v), y, 3.2, 'zd z' + k)).join('');
  const draw = () => { iz.innerHTML = arcs(0, true) + arcs(1, false); hy.innerHTML = `<text x="${f1(X(pos[0]))}" y="${y - 48}" class="hem" text-anchor="middle">${em[0]}</text>${txt(X(pos[0]) + (pos[0] / M > 0.9 ? -24 : 24), y - 58, pos[0], 'tx b z0')}<text x="${f1(X(pos[1]))}" y="${y + 74}" class="hem" text-anchor="middle">${em[1]}</text>${txt(X(pos[1]) + (pos[1] / M > 0.9 ? -24 : 24), y + 66, pos[1], 'tx b z1')}`; };
  const jump = k => { if (pos[k] + st[k] > M) { A.hint('Yol burada bitiyor. İlk buluşma daha geride; “Baştan”a dokunup yeniden dene.'); return; } pos[k] += st[k]; tr[k].push(pos[k]); A.snd.hop(); draw(); };
  const row = el('div', 'oyRow'), b0 = A.btn(`🐇 +${t.a}`, () => jump(0), 'sec'), b1 = A.btn(`🐸 +${t.b}`, () => jump(1), 'sec'), rs = A.btn('↺', () => { pos[0] = pos[1] = 0; tr[0] = [0]; tr[1] = [0]; draw(); }, 'sec kare'); rs.setAttribute('aria-label', 'Baştan'); row.append(b0, b1, rs);
  const go = A.btn('Burada buluştular!', () => { if (pos[0] === pos[1] && pos[0] === t.L) A.ok(`${t.a} ve ${t.b}${U.ek(t.b, 'in')} en küçük ortak katı <b>${t.L}</b>.`, 2200); else if (pos[0] === 0 && pos[1] === 0) A.hint('İkisi de başlangıçta. Zıplatarak ilerlet.'); else A.miss(pos[0] === pos[1] ? `Bu daha sonraki bir buluşma. İlk buluşma ${t.L} sayısında.` : `Tavşan ${pos[0]}, kurbağa ${pos[1]} sayısında; aynı yerde değiller. Geride kalanı zıplat.`); });
  A.C.append(row, go); draw();
  return { auto: ok => { if (!ok) { b0.click(); go.click(); return; } rs.click(); let g2 = 0; while (pos[0] < t.L && g2++ < 80) b0.click(); while (pos[1] < t.L && g2++ < 160) b1.click(); go.click(); } };
};

/* ---------- şerit kesme: ortak bölen ---------- */
E.serit = (t, A) => {
  let k = 1; const W = 360, mx = Math.max(t.a, t.b), X = v => 10 + v / mx * 340; const bar = (L, y, c, ad) => { let s = txt(180, y - 13, `${ad}: ${L} cm`, 'tx b'); const n = Math.floor(L / k); for (let i = 0; i < n; i++) s += `<rect x="${f1(X(i * k))}" y="${y}" width="${f1(X(k) - 10)}" height="34" class="sr ${c}${i % 2 ? ' c2' : ''}"/>`; if (L % k) s += `<rect x="${f1(X(n * k))}" y="${y}" width="${f1(X(L % k) - 10)}" height="34" class="sr ar2"/>`; return s + `<rect x="10" y="${y}" width="${f1(X(L) - 10)}" height="34" class="srC"/>`; };
  const draw = () => { A.S.innerHTML = svg(W, 168, bar(t.a, 28, 'c0', t.ad[0]) + bar(t.b, 108, 'c1', t.ad[1])); }; const st = A.step({ label: 'Parça boyu', min: 1, max: Math.min(t.a, t.b), v: 1, f: v => v + ' cm', on: v => { k = v; draw(); } });
  const go = A.btn('✂️ Kes', () => { const r1 = t.a % k, r2 = t.b % k; if (!r1 && !r2 && k === t.g) A.ok(`${t.a} ve ${t.b}${U.ek(t.b, 'in')} en büyük ortak böleni <b>${t.g}</b>: ${t.a / t.g} + ${t.b / t.g} parça.`, 2300); else if (!r1 && !r2) A.hint(`${k} cm ikisini de artansız böler, güzel. Ama <b>daha uzun</b> eş parçalar da var, aramaya devam et.`); else A.miss([[t.a, r1], [t.b, r2]].filter(x => x[1]).map(x => `${x[0]} cm'lik şerit ${k} cm'lik parçalara bölününce ${x[1]} cm artıyor.`).join(' ') + ' İki şeridi de tam bölen uzunluğu ara.'); });
  A.C.append(st, go); draw();
  return { auto: ok => { const h = ok ? t.g : range(1, Math.min(t.a, t.b)).find(x => t.a % x || t.b % x) || t.g; let g = 0; while (st.val() !== h && g++ < 200) (st.val() < h ? st.up : st.down).click(); go.click(); } };
};

/* ---------- penaltı deneyi: at, say, göreli sıklığı bul ---------- */
const KL = [96, 180, 264]; /* topun gidebileceği yerler */
const kale = () => { let g = '<rect x="0" y="122" width="360" height="98" rx="16" class="pnC"/>'; for (let x = 60; x <= 300; x += 16) g += line(x, 22, x, 128, 'pnG'); for (let y = 22; y <= 128; y += 15) g += line(56, y, 304, y, 'pnG'); g += '<path d="M54 130V20H306V130" class="pnD"/><g class="pnK"><path d="M180 78L154 52M180 78L206 52M174 108L168 130M186 108L192 130" class="pnKol"/><rect x="167" y="68" width="26" height="42" rx="10" class="pnGv"/><circle cx="180" cy="55" r="12" class="pnBs"/><circle cx="152" cy="50" r="7" class="pnEl"/><circle cx="208" cy="50" r="7" class="pnEl"/></g><ellipse cx="180" cy="206" rx="15" ry="4" class="pnGo"/><g class="pnT"><circle cx="180" cy="192" r="14" class="pnTp"/><path d="M180 184l7.6 5.5-2.9 9h-9.4l-2.9-9zM180 184v-6M187.600 189.500l5.800-2M184.700 198.500l3.700 5M175.300 198.500l-3.700 5M172.400 189.500l-5.800-2" class="pnTc"/></g>'; return svg(360, 220, g, 'uzunca', 'role="img" aria-label="Kale, kaleci ve top"'); };
/* gol: kaleci öbür yana uçar; kurtarış: topla aynı yere */
const sutAt = (S, gol) => { const t = S.querySelector('.pnT'), k = S.querySelector('.pnK'); if (!t) return; const a = pick([0, 2]), x = KL[a] - 180, kx = (gol ? KL[2 - a] : KL[a]) - 180, o = { duration: 380, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }; if (matchMedia('(prefers-reduced-motion:reduce)').matches) o.duration = 1; try { [t, k].forEach(e => e.getAnimations().forEach(z => z.cancel())); t.animate([{ transform: 'none' }, { transform: `translate(${x}px,-124px) scale(.72) rotate(${a ? 300 : -300}deg)` }], o); k.animate([{ transform: 'none' }, { transform: `translate(${kx * 0.72}px,8px) rotate(${kx > 0 ? 52 : -52}deg)` }], o); } catch (e) {} };
Object.assign(O.H, { kale, sutAt });
E.penalti = (t, A) => {
  let n = 0, mesgul = 0, sub = null; A.S.classList.add('dik');
  A.S.innerHTML = `<div class="pnS">${kale()}</div><div class="pnR" style="--n:${t.N > 10 ? 10 : t.N}">${t.at.map(() => '<i></i>').join('')}</div><p class="pnY" aria-live="polite"></p>`; const R = [...A.S.querySelectorAll('.pnR i')], Y = A.S.querySelector('.pnY');
  const draw = () => { R.forEach((e, i) => { const v = i < n - (mesgul ? 1 : 0); e.className = v ? t.at[i] ? 'gol' : 'yok' : ''; e.textContent = v ? t.at[i] ? '⚽' : '✕' : ''; }); const m = mesgul ? n - 1 : n, g = m ? sum(range(0, m - 1).map(i => t.at[i] ? 1 : 0)) : 0; Y.innerHTML = m ? `<b>${m}</b> atış · <b>${g}</b> gol · <b>${m - g}</b> kurtarış` : 'Topa vurmak için düğmeye dokun.'; };
  const sor = () => { if (sub || !A.alive()) return; A.C.innerHTML = ''; A.q(t.q2); const o = A.opts(t.opts, i => { [...o.children].forEach((x, k) => x.classList.add(k === t.a ? 'dogru' : k === i ? 'yanlis' : 'sonuk')); if (i === t.a) A.ok(t.why, 2600); else A.no(dc(t.opts[t.a]) + t.why); }); A.C.appendChild(o); A.key(e => { const i = +e.key - 1; if (i >= 0 && i < 4) o.children[i].click(); }); sub = { auto: ok => o.children[ok ? t.a : (t.a + 1) % 4].click() }; };
  const bitir = k => { if (k !== mesgul) return; mesgul = 0; draw(); if (n >= t.N) A.later(sor, 650); };
  const at = () => { if (n >= t.N) return; if (mesgul) bitir(mesgul); n++; mesgul = n; A.snd.hop(); sutAt(A.S, t.at[n - 1]); draw(); const k = n; A.later(() => bitir(k), 400); };
  const hepsi = () => { if (n >= t.N) return; n = t.N; mesgul = 0; A.snd.pop(); sutAt(A.S, t.at[n - 1]); draw(); A.later(sor, 900); };
  const row = el('div', 'oyRow pnBt'), b1 = A.btn('⚽ Şut çek', at), b2 = A.btn('Kalanını at', hepsi, 'sec'); row.append(b1, b2); A.C.appendChild(row); draw();
  return { wait: true, auto: ok => { if (sub) { sub.auto(ok); return true; } b2.click(); return false; } };
};

/* ---------- iksir: şişeyi çizgiye kadar doldur ---------- */
E.iksir = (t, A) => {
  const on = [], W = 200, H = 220, yb = 200, yt = 26, cap = t.cap, Y = v => yb - v / cap * (yb - yt), cl = ['#E3913B', '#2A8C9C', '#7C6BC4', '#D9644A', '#4C9A62', '#C9568F'];
  const draw = () => { let y = 0, g = ''; on.forEach(i => { const v = t.sise[i].q.v, a = Y(y + v), h = Y(y) - a; g += `<rect x="51" y="${f1(Math.max(4, a))}" width="98" height="${f1(Math.max(0, Y(y) - Math.max(4, a)))}" fill="${cl[i % cl.length]}" class="sv"/>`; void h; y += v; }); let tk = ''; for (let k = 0; k <= cap * t.bol; k++) { const b = k % t.bol === 0; tk += line(149 - (b ? 20 : 11), Y(k / t.bol), 149, Y(k / t.bol), 'tk' + (b ? ' b' : '')) + (b && k ? txt(162, Y(k / t.bol), k / t.bol, 'tx b') : ''); } A.S.innerHTML = svg(W, H, `<path d="M50 8V188Q50 206 68 206H132Q150 206 150 188V8" class="bk"/>${g}${tk}<path d="M50 8V188Q50 206 68 206H132Q150 206 150 188V8M42 8H158" class="bk2"/><line x1="34" x2="150" y1="${f1(Y(t.hedef.v))}" y2="${f1(Y(t.hedef.v))}" class="hdf"/><path d="M34 ${f1(Y(t.hedef.v))}l-10 -6v12z" class="hdo"/>`, 'uzun'); };
  const B = el('div', 'oyVial'); t.sise.forEach((s, i) => { const b = el('button', '', `<i style="background:${cl[i % cl.length]}"></i><b>${s.h}</b>`); A.tap(b, () => { const k = on.indexOf(i); if (k >= 0) on.splice(k, 1); else on.push(i); b.classList.toggle('sc', k < 0); b.setAttribute('aria-pressed', k < 0); A.snd.pop(); draw(); }); B.appendChild(b); });
  const go = A.btn('🧪 Karıştır', () => { if (!on.length) { A.hint('Önce tüplere dokunup kaba dök.'); return; } const T = on.reduce((a, i) => a.add(t.sise[i].q), new Q(0, 1)); if (T.eq(t.hedef)) A.ok(on.map(i => t.sise[i].h).join(' + ') + ` = ${U.qh(t.hedef, true)}`, 2200); else { const f = T.sub(t.hedef); A.miss(`${on.map(i => t.sise[i].h).join(' + ')} = <b>${U.qh(T, true)}</b>. Hedef ${U.qh(t.hedef, true)}: ${U.qh(new Q(Math.abs(f.n), f.d), true)} ${f.n > 0 ? 'fazla' : 'eksik'}.`); } });
  A.C.append(B, go); draw();
  return { auto: ok => { const w = ok ? t.coz : [t.sise.findIndex((s, i) => !s.q.eq(t.hedef))]; t.sise.forEach((s, i) => { if (on.includes(i) !== w.includes(i)) B.children[i].click(); }); go.click(); } };
};

/* ---------- birim merdiveni: virgülü kaydır ---------- */
/* sayı = m × 10^e (m tam sayı): float hatası olmaz */
const onluk = (m, e) => { let s = String(m); if (e >= 0) s = m === 0 ? '0' : s + '0'.repeat(e); else { s = s.padStart(-e + 1, '0'); const k = s.length + e, d = s.slice(k).replace(/0+$/, ''); s = s.slice(0, k) + (d ? ',' + d : ''); } const p = s.split(','); return (p[0].length > 4 ? p[0].replace(/\B(?=(\d{3})+(?!\d))/g, U.NB) : p[0]) + (p[1] ? ',' + p[1] : ''); }; O.H.onluk = onluk;
/* yazılan sayıyı sadeleştir: 007 → 7 · 0,50 → 0,5 · 5, → 5 */
const sade = s => { let [a, b] = s.split(','); a = a.replace(/^0+(?=\d)/, ''); b = (b || '').replace(/0+$/, ''); return a + (b ? ',' + b : ''); };
const obek = s => { const [a, b] = s.split(','); return (a.length > 4 ? a.replace(/\B(?=(\d{3})+(?!\d))/g, U.NB) : a) + (b === undefined ? '' : ',' + b); };
/* cevabı öğrencinin tuşlarla yazdığı soru */
const birimYaz = (t, A) => {
  const c = onluk(t.m, t.ee + (t.j - t.i) * t.us), dg = c.replace(/[^\d,]/g, ''); let v = '';
  A.S.classList.add('dik'); A.S.innerHTML = `<div class="oyLd">${t.br.map((b, i) => `<div class="${i === t.i ? 'bas' : ''} ${i === t.j ? 'son' : ''}" style="--i:${i}"><span>${b}</span></div>`).join('')}</div><div class="oyVal yaz"><b aria-live="polite"></b><span>${t.br[t.j]}</span></div>`; const V = A.S.querySelector('.oyVal b');
  const draw = () => { V.innerHTML = v ? obek(v) : '<i>?</i>'; go.disabled = !v; };
  const ekle = k => { if (k === 'x') v = v.slice(0, -1); else if (k === ',') { if (v.includes(',')) return; v = (v || '0') + ','; } else { if (v === '0') v = ''; if (k === '000' && !v) k = '0'; if (v.replace(',', '').length + k.length > 12) return; v += k; } A.snd.tap(); draw(); };
  const ver = () => { if (!v) return; if (sade(v) === dg) A.ok(`${onluk(t.m, t.ee)} ${t.br[t.i]} = <b>${c} ${t.br[t.j]}</b>`, 2100); else A.no(dc(`${c} ${t.br[t.j]}`) + `<p>Sen <b>${obek(sade(v))}</b> yazdın.</p>` + t.why); };
  const pad = el('div', 'oyPad dort'), go = el('button', 'ac', 'Tamam'); ['1', '2', '3', 'x', '4', '5', '6', '7', '8', '9', 'go', ',', '0', '000'].forEach(k => { if (k === 'go') { A.tap(go, ver); pad.appendChild(go); return; } const b = el('button', k === 'x' ? 'sil' : '', k === 'x' ? '⌫' : k); b.dataset.k = k; if (k === 'x') b.setAttribute('aria-label', 'Sil'); if (k === ',') b.setAttribute('aria-label', 'Virgül'); if (k === '000') b.setAttribute('aria-label', 'Üç sıfır'); A.tap(b, () => ekle(k)); pad.appendChild(b); }); A.C.appendChild(pad); draw();
  A.key(e => { if (/^\d$/.test(e.key)) ekle(e.key); else if (e.key === ',' || e.key === '.') ekle(','); else if (e.key === 'Backspace') ekle('x'); else if (e.key === 'Enter' && document.activeElement.tagName !== 'BUTTON') ver(); });
  return { auto: ok => { v = ''; [...(ok ? dg : dg + '1')].forEach(k => pad.querySelector(`[data-k="${k}"]`).click()); go.click(); } };
};
/* t: {br:[birimler büyükten küçüğe], us:1|2|3, i,j, m,ee, iz:true, yaz:true (cevabı öğrenci yazar)} */
E.birim = (t, A) => {
  if (t.yaz) return birimYaz(t, A);
  let d = 0; const hedef = (t.j - t.i) * t.us; A.S.classList.add('dik'); A.S.innerHTML = `<div class="oyLd">${t.br.map((b, i) => `<div class="${i === t.i ? 'bas' : ''} ${i === t.j ? 'son' : ''}" style="--i:${i}"><span>${b}</span></div>`).join('')}</div><div class="oyVal"><b></b><span></span></div>`; const Lh = A.S.firstElementChild, V = A.S.querySelector('.oyVal b'), Vb = A.S.querySelector('.oyVal span');
  const draw = () => { V.innerHTML = onluk(t.m, t.ee + d); Vb.innerHTML = t.br[t.j] + ' ?'; const k = t.i + d / t.us; [...Lh.children].forEach((x, i) => x.classList.toggle('tok', !!t.iz && Math.abs(i - k) < 0.01)); };
  const sh = k => { if (Math.abs(d + k) > 12) return; d += k; A.snd.tap(); draw(); }; const a = A.btn('◀ ÷10', () => sh(-1), 'sec'), b = A.btn('×10 ▶', () => sh(1), 'sec'), r1 = el('div', 'oyRow'); a.setAttribute('aria-label', 'Virgülü sola kaydır, 10\'a böl'); b.setAttribute('aria-label', 'Virgülü sağa kaydır, 10 ile çarp'); r1.append(a, b);
  const go = A.btn('Tamam', () => { const c = onluk(t.m, t.ee + hedef); if (d === hedef) A.ok(`${onluk(t.m, t.ee)} ${t.br[t.i]} = <b>${c} ${t.br[t.j]}</b>`, 2100); else A.no(dc(`${c} ${t.br[t.j]}`) + t.why); }); A.C.append(r1, go); draw();
  A.key(e => { if (e.key === 'ArrowLeft') sh(-1); if (e.key === 'ArrowRight') sh(1); if (e.key === 'Enter' && document.activeElement !== go) go.click(); });
  return { auto: ok => { const h = ok ? hedef : hedef + 1; let g = 0; while (d !== h && g++ < 30) (d < h ? b : a).click(); go.click(); } };
};
})();
