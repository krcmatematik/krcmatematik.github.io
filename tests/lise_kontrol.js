/* Lise durakları: Sına sorularının ekranda yazan metninden ve çiziminden, üretecin yolunu kullanmadan (çoğu tek tek deneyerek) çözümü. oyun_kontrol.js'ten sonra yüklenir.
   Çözücü, doğru şıkkın değerini ya da yazısını, ya da şık başına doğru/yanlış döndürür. */
(function () {
'use strict';
const { ekle, cz, pts, TX, tekD, YK } = window.KNT;
const hata = m => { throw new Error(m); }, aralik = (a, b, s) => { const L = []; for (let i = 0; a + i * s <= b + 1e-9; i++) L.push(a + i * s); return L; }, TAM = aralik(-120, 120, 1), YAR = aralik(-60, 60, .5), top = L => L.reduce((a, b) => a + b, 0);
/* yazıdaki ifade → işlev: -2|x + 3| + 6, 4(x - 1), 3√(5)x, ((x - 5)/2) */
const islev = (s, d) => { d = d || 'x'; const k = s.replace(/\(([^()/]*[+-] [^()/]*)\/([^()]+)\)/g, '(($1)/($2))').replace(/\|([^|]+)\|/g, 'A($1)').replace(/√/g, 'K').replace(/·/g, '*').replace(new RegExp(`(\\d|\\)|${d})\\s*(?=[(AK]|${d})`, 'g'), '$1*').replace(/\^\(?(-?\d+)\)?/g, '**($1)').trim(); if (!new RegExp(`^[-+*/().\\d\\sAK${d}]+$`).test(k)) hata('ifade: ' + s); return new Function(d, 'A', 'K', 'return ' + k).bind(null); }, FN = (s, d) => { const f = islev(s, d); return x => f(x, Math.abs, Math.sqrt); };
/* metindeki "g(x) = …" kuralı */
const kural = (T, ad) => { const m = new RegExp(ad + '\\(x\\) = ([-+|x\\d\\s().√^/·]*[x\\d)|])').exec(T); return m ? FN(m[1]) : hata(ad + ' kuralı yok: ' + T); }, ayniF = (f, g, L) => (L || YAR).every(x => YK(f(x), g(x), 1e-9));
/* eşitsizlik yazısı → koşul: x > 3, -2 ≤ x < 5 ; aralık yazısı → { a, b, ka, kb } */
const KR = { '<': (a, b) => a < b - 1e-9, '>': (a, b) => a > b + 1e-9, '≤': (a, b) => a <= b + 1e-9, '≥': (a, b) => a >= b - 1e-9 }, kosul = (o, d) => { const p = o.trim().split(/\s*([<>≤≥])\s*/); if (p.length < 3) hata('eşitsizlik: ' + o); const F = p.filter((x, i) => i % 2 === 0).map(x => FN(x, d)); return x => F.slice(1).every((f, i) => KR[p[2 * i + 1]](F[i](x), f(x))); }, ayniK = (p, r, L) => (L || YAR).every(x => !!p(x) === !!r(x));
const ARL = /([[(])(-?[\d.]+|-∞), (-?[\d.]+|∞)([\])])/, arl = s => { const m = ARL.exec(s) || hata('aralık: ' + s); return { a: m[2] === '-∞' ? -Infinity : +m[2], b: m[3] === '∞' ? Infinity : +m[3], ka: m[1] === '[', kb: m[4] === ']' }; }, icinde = (r, x) => (r.ka ? x >= r.a - 1e-9 : x > r.a + 1e-9) && (r.kb ? x <= r.b + 1e-9 : x < r.b - 1e-9), arlY = r => `${r.ka ? '[' : '('}${r.a}, ${r.b}${r.kb ? ']' : ')'}`;
/* f'nin r aralığındaki görüntüsü: sık örnekle en küçük ve en büyük değer, uçlarda alınıp alınmadığı */
const goruntu = (f, r) => { const L = aralik(r.a, r.b, (r.b - r.a) / 1200).concat(YAR.filter(x => x > r.a && x < r.b)), Y = L.map(f), a = Math.min(...Y), b = Math.max(...Y), var_ = v => L.some((x, i) => icinde(r, x) && YK(Y[i], v, 1e-9)); return { a: yuv(a), b: yuv(b), ka: var_(a), kb: var_(b) }; }, yuv = x => Math.round(x * 1e6) / 1e6;
/* düzlem çizimi: eksen sayılarından ölçek, sonra yolların noktaları birim olarak */
const duzlem = t => { const e = cz(t), S = [...e.querySelectorAll('.lsR')].map(x => ({ x: +x.getAttribute('x'), y: +x.getAttribute('y'), v: +x.textContent.replace('−', '-'), m: x.getAttribute('text-anchor') === 'middle' })), dg = (L, k) => { const a = L[0], b = L[L.length - 1], s = (b[k] - a[k]) / (b.v - a.v); return z => (z - a[k]) / s + a.v; }, X = dg(S.filter(s => s.m), 'x'), Y = dg(S.filter(s => !s.m), 'y'), Y0 = +(/M0 (\S+?)H/.exec(e.querySelector('.lsE').getAttribute('d')) || hata('eksen'))[1]; if (Math.abs(Y(Y0)) > .02) hata('y ölçeği'); return { e, X, Y, yol: q => [...e.querySelectorAll(q)].map(p => ({ r: (/stroke:([^;"]+)/.exec(p.getAttribute('style')) || [])[1], P: p.getAttribute('d').split(/[ML]/).filter(Boolean).map(z => z.trim().split(' ').map(Number)).map(z => [X(z[0]), Y(z[1])]) })) }; }, gecer = (P, f) => P.every(([x, y]) => Math.abs(f(x) - y) < .06), dogruF = P => { const [a, b] = [P[0], P[P.length - 1]], m = (b[1] - a[1]) / (b[0] - a[0]); return x => a[1] + m * (x - a[0]); };
/* I, II, III: cümle başına doğruluk → şık yazısı */
const oncul = L => { const D = ['I', 'II', 'III'].filter((x, i) => L[i]); return D.length === 1 ? 'Yalnız ' + D[0] : D.length === 3 ? 'I, II ve III' : D.join(' ve '); }, cumle = T => { const m = /I\.(.+?) II\.(.+?) III\.(.+?) (?:ifadelerinden|yargılarından)/.exec(T) || hata('öncül: ' + T); return m.slice(1).map(s => s.trim()); };
const kok = f => tekD(YAR.concat(aralik(-60, 60, .25)).filter(x => Math.abs(f(x)) < 1e-9), 'kök'), say = (T, r) => { const m = r.exec(T) || hata('metin ' + r + ' | ' + T); return m.slice(1).map(x => x === undefined ? x : isNaN(+x) ? x : +x); };
const yonum = (T) => { let dx = 0, dy = 0; for (const m of T.matchAll(/(\d+) birim (sağa|sola|yukarı|aşağı)/g)) { if (m[2] === 'sağa') dx += +m[1]; if (m[2] === 'sola') dx -= m[1]; if (m[2] === 'yukarı') dy += +m[1]; if (m[2] === 'aşağı') dy -= m[1]; } if (!dx && !dy) hata('öteleme'); return [dx, dy]; };

/* ================= 9. sınıf · Nicelikler ve Değişimler ================= */
ekle('g9-dogrusal', {
  deger: T => kural(T, 'g')(say(T, / g\((-?\d+)\) kaçtır/)[0]),
  sifir: T => kok(kural(T, 'g')),
  kaydir: T => { const f = kural(T, 'f'), [dx, dy] = yonum(T); return o => ayniF(kural(o, 'g'), x => f(x - dx) + dy); },
  oku: (T, t) => { const [y] = duzlem(t).yol('path.lsF'); return o => gecer(y.P, kural(o, 'g')); },
  tablo: T => { const [a, b, c, p, r, s] = say(T, /x (-?\d+) (-?\d+) (-?\d+) g\(x\) (-?\d+|\?) (-?\d+|\?) (-?\d+|\?) /), xs = [a, b, c], ys = [p, r, s], B = [0, 1, 2].filter(i => ys[i] !== '?'), i = ys.indexOf('?'); return ys[B[0]] + (ys[B[1]] - ys[B[0]]) * (xs[i] - xs[B[0]]) / (xs[B[1]] - xs[B[0]]); },
  isaret: T => { const f = kural(T, 'g'), p = /pozitiftir\?/.test(T); return o => ayniK(kosul(o), x => p ? f(x) > 1e-9 : f(x) < -1e-9); },
  ikiNokta: T => { const [a, p, b, r, c] = say(T, /g\((-?\d+)\) = (-?\d+) ve g\((-?\d+)\) = (-?\d+) ise g\((-?\d+)\)/); return p + (r - p) * (c - a) / (b - a); },
  goruntu: T => arlY(goruntu(kural(T, 'g'), arl(T))),
  onculu: T => { const f = kural(T, 'g'); return oncul(cumle(T).map(s => { let m; if ((m = /^g (artan|azalan) bir/.exec(s))) return (f(1) > f(0)) === (m[1] === 'artan'); if ((m = /^Sıfırı (-?\d+) sayısı/.exec(s))) return f(+m[1]) === 0; if ((m = /\(0, (-?\d+)\)/.exec(s))) return f(0) === +m[1]; if ((m = /^x > (-?\d+) iken g\(x\) (pozitif|negatif)/.exec(s))) return YAR.every(x => x <= +m[1] || (m[2] === 'pozitif' ? f(x) > 0 : f(x) < 0)); if ((m = /^x 1 artınca g\(x\) (\d+) (artar|azalır)/.exec(s))) return f(5) - f(4) === (m[2] === 'artar' ? 1 : -1) * m[1]; hata('cümle ' + s); })); },
  mum: T => { const [a, y1, b, y2] = say(T, /(\d+)\. \S+ sonunda (\d+) \S+?, (\d+)\. \S+ sonunda (\d+) /), h = x => y1 + (y2 - y1) / (b - a) * (x - a); return /Başlangıçta/.test(T) ? h(0) : tekD(aralik(0, 200, 1).filter(x => Math.abs(h(x)) < 1e-9), 'bitiş'); },
  yansi: T => { const f = kural(T, 'g'), dy = yonum(T)[1], x0 = / x eksenine/.test(T); if (x0 === / y eksenine/.test(T)) hata('eksen'); return o => ayniF(kural(o, 'h'), x => (x0 ? -f(x) : f(-x)) + dy); },
  geri: T => { const g = kural(T, 'g'), [dx, dy] = yonum(T); return g(0 + dx) - dy; },
  alan: T => { const f = kural(T, 'g'), z = kok(f), n = 4000; let a = 0; for (let i = 0; i < n; i++) a += Math.abs(f(z * (i + .5) / n)) * Math.abs(z) / n; return a; },
  taksi: (T, t) => { const N = TX(cz(t)).filter(x => /^\d+$/.test(x.s)), y = N.filter(x => x.x < 58).map(x => +x.s).sort((a, b) => a - b), n = N.filter(x => x.x >= 58).map(x => +x.s); if (y.length !== 2 || n.length !== 1) hata('grafik'); const m = say(T, /artıyor\.(\d+) (?:km|saat) için/)[0]; let u = y[0]; for (let i = 0; i < m; i++) u += (y[1] - y[0]) / n[0]; return u; }
});
ekle('g9-mutlak', {
  deger: T => kural(T, 'g')(say(T, / g\((-?\d+)\) kaçtır/)[0]),
  tepe: T => { const f = kural(T, 'g'), k = /en küçük/.test(T), Y = TAM.map(f), e = k ? Math.min(...Y) : Math.max(...Y); if (Y[0] === e || Y[Y.length - 1] === e) hata('uç değer yok'); return /hangi x için/.test(T) ? tekD(TAM.filter(x => f(x) === e), 'tepe') : e; },
  cozum: T => { const [a, b] = say(T, /^\s*(\|.+?\|) = (\d+) denkleminin/), f = FN(a); return `{${TAM.filter(x => f(x) === b).join(', ')}}`; },
  oku: (T, t) => { const [y] = duzlem(t).yol('path.lsF'); if (y.P.length !== 3) hata('V'); return o => gecer(y.P, kural(o, 'g')); },
  parcali: T => { const f = kural(T, 'g'), k = kosul(/ (x [<≥] -?\d+) için/.exec(T)[1]), L = YAR.filter(k); return o => ayniF(FN(o), f, L); },
  kokler: T => { const [a, b] = say(T, /^\s*(\|.+?\|) = (\d+) denklemini/), f = FN(a), L = TAM.filter(x => f(x) === b); if (L.length !== 2) hata('iki kök'); return /çarpımı/.test(T) ? L[0] * L[1] : L[0] + L[1]; },
  tamSayi: T => TAM.filter(kosul(/^\s*(\|.+?\| [<≤] \d+) /.exec(T)[1])).length,
  kaydir: T => { const f = kural(T, 'f'), [dx, dy] = yonum(T); return o => ayniF(kural(o, 'g'), x => f(x - dx) + dy); },
  goruntu: T => arlY(goruntu(kural(T, 'g'), arl(T))),
  hata: T => { const m = +/(\d+) (?:g yazan|mm olması|°C'den|mL yazan|cm olması)/.exec(T)[1], n = +/en çok ([\d.]+) /.exec(T)[1], L = aralik(0, 1000, .25); if (/hangi eşitsizlik/.test(T)) return o => ayniK(kosul(o), x => Math.abs(x - m) <= n + 1e-9, L); const S = L.filter(x => Math.abs(x - m) <= n + 1e-9); return o => { const k = (o.match(/[\d.]+/g) || []).map(Number); return k[0] === S[0] && k[1] === S[S.length - 1]; }; },
  ikiUzaklik: T => { const f = FN(/toplamı (\|.+\|) kilometredir/.exec(T)[1]), L = aralik(-5, 60, .25), e = Math.min(...L.map(f)); return /kaç farklı tam sayı/.test(T) ? TAM.filter(x => f(x) === e).length : e; },
  kokSayi: T => { const f = FN(/^\s*(.+?) = m denkleminin/.exec(T)[1]), L = aralik(-150, 150, .5), n = m => L.filter(x => f(x) === m).length, k = /iki farklı/.test(T) ? 2 : /yalnız bir/.test(T) ? 1 : 0, M = aralik(-30, 30, 1).filter(m => n(m) === k); return k === 1 ? tekD(M, 'm') : /en küçük/.test(T) ? Math.min(...M) : Math.max(...M); },
  alan: T => { const f = kural(T, 'g'), m = /y = (-?\d+) doğrusu/.exec(T), n = m ? +m[1] : 0; let a = 0; for (let x = -60; x < 60; x += .25) a += Math.max(0, n - f(x + .125)) * .25; return a; }
});
/* "… = …" denkleminin iki yanı */
const yanlar = s => { const p = s.split(' = '); if (p.length !== 2) hata('denklem ' + s); return p.map(x => FN(x)); };
ekle('g9-denklem', {
  coz: T => { const [f, g] = yanlar(/^\s*(.+?) denkleminde/.exec(T)[1]); return tekD(TAM.filter(x => f(x) === g(x)), 'çözüm'); },
  esit: T => { const k = kosul(/^\s*(.+?) eşitsizliğinin/.exec(T)[1]); return o => ayniK(kosul(o), k); },
  kesirli: T => { const [f, g] = yanlar(/^\s*(.+?) denkleminde/.exec(T)[1]); return tekD(YAR.filter(x => YK(f(x), g(x), 1e-9)), 'çözüm'); },
  grafik: (T, t) => { const Y = duzlem(t).yol('path.lsF'), f = dogruF((Y.find(y => /--c/.test(y.r)) || hata('f')).P), g = dogruF((Y.find(y => /#2A8C9C/i.test(y.r)) || hata('g')).P), z = aralik(-20, 20, .25); if (/denkleminin/.test(T)) return z.reduce((a, x) => Math.abs(f(x) - g(x)) < Math.abs(f(a) - g(a)) ? x : a, 0); const s = / f?\(?x?\)? ?([<>]) g\(x\)/.exec(T.replace('f(x)', ' '))[1]; return o => ayniK(kosul(o), x => s === '>' ? f(x) > g(x) + .04 : f(x) < g(x) - .04, aralik(-12, 12, .5)); },
  ikili: T => TAM.filter(kosul(/^\s*(.+?) eşitsizliğini/.exec(T)[1])).length,
  aralik: T => { const [a, s1, s2, b, y] = say(T, /^\s*(-?\d+) ([<≤]) x ([<≤]) (-?\d+) ve y = (.+?) ise y/), g = goruntu(FN(y), { a, b, ka: s1 === '≤', kb: s2 === '≤' }); return `${g.a} ${g.ka ? '≤' : '<'} y ${g.kb ? '≤' : '<'} ${g.b}`; },
  tarife: T => { const [f, p, z, r] = say(T, /1 \S+ \S+ (\d+) TL (\d+) TL \S+ (\d+) TL (\d+) TL/), A = x => f + p * x, B = x => z + r * x; for (let x = 1; x < 500; x++) if (/daha ucuz/.test(T) ? A(x) < B(x) : A(x) === B(x)) return x; hata('tarife'); },
  depo: T => { let [a, b, p, r] = say(T, /deposunda (\d+) L.*?(?:deposunda|tankta) (\d+) L.*?dakikada (\d+) L boşalırken.*?dakikada (\d+) L doluyor/.test(T) ? /(?:deposunda|tankta) (\d+) L.*?(?:deposunda|tankta) (\d+) L.*?dakikada (\d+) L boşalırken.*?dakikada (\d+) L doluyor/ : /tankta (\d+) L.*?tankta (\d+) L.*?dakikada (\d+) L boşalırken.*?dakikada (\d+) L doluyor/), n = 0; while (/ilk kez/.test(T) ? b <= a : b < a) { a -= p; b += r; n++; } if (!/ilk kez/.test(T) && a !== b) hata('eşitlik tam dakikada değil'); return /kaç litre/.test(T) ? a : n; },
  grup: T => { const [t, g] = say(T, /kişi başı (\d+) TL.*?toplam (\d+) TL/); let n = 1; while (n * t <= g) n++; return n; },
  parametre: T => { const m = /^\s*\(a ([+-]) (\d+)\)x ([+-]) (\d+) = (-?\d*)x ([+-]) (\d+|b) denkleminin/.exec(T) || hata('denklem'), k = (s, v) => s === '-' ? -v : +v, L = []; for (let a = -40; a <= 40; a++) for (let b = -40; b <= 40; b++) { const c = m[7] === 'b' ? b : k(m[6], m[7]), F = [0, 1, 2, 7].map(x => (a + k(m[1], m[2])) * x + k(m[3], m[4]) - (m[5] === '' ? 1 : +m[5]) * x - c), sb = F.every(v => v === F[0]); if (/boş küme/.test(T) ? sb && F[0] !== 0 : sb && F[0] === 0) L.push(/boş küme/.test(T) ? a : a + b); } return tekD(L, 'parametre'); },
  sinir: T => { const [f, p, P] = say(T, /bir kez (\d+) TL .*?tane başına (\d+) TL .*? (\d+) TL parası/); let n = 0; while (f + p * (n + 1) <= P) n++; return n; }
});

/* ================= 9. sınıf · Sayılar ================= */
/* yazı → işlem: kesir ((a)/(b)), kök K(…) ya da R(n, …), üs ^(…), devirli kısım {…} */
const YU = { '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6 }, mtn = h => { const e = document.createElement('div'); e.innerHTML = String(h).replace(/<svg[\s\S]*?<\/svg>/g, ''); const f = n => { if (n.nodeType === 3) return n.data; if (n.nodeType !== 1) return ''; const ic = () => [...n.childNodes].map(f).join(''), c = n.classList; if (c.contains('fr')) { const [a, b] = n.querySelectorAll(':scope > span > i'); return `${n.querySelector(':scope > u') ? '-' : ''}((${f(a)})/(${f(b)}))`; } if (c.contains('kk')) { const t = n.childNodes[0].nodeType === 3 ? n.childNodes[0].data : '', k = f(n.querySelector('.ko')); return YU[t] ? `R(${YU[t]}, ${k})` : `${t}K(${k})`; } if (n.tagName === 'SUP') return `^(${ic()})`; if (c.contains('ov')) return `{${ic()}}`; return ic() + (/^(TD|TH|TR|BR|DIV)$/.test(n.tagName) || c.contains('lgH') || c.contains('lgSor') || c.contains('lsOc') ? ' ' : ''); }; return f(e).replace(/(\d)\u00A0(?=\d{3})/g, '$1').replace(/[\u00A0\u2060]/g, ' ').replace(/−/g, '-').replace(/(\d),(?=[\d{])/g, '$1.').replace(/\s+/g, ' ').trim(); };
const hesap = (s, d, v) => { let k = s.replace(/(-?)(\d+)\.\{(\d+)\}/g, (m, e, t, r) => `(${e}(${t} + ${r}/${'9'.repeat(r.length)}))`).replace(/²/g, '^(2)').replace(/·/g, '*').replace(/÷/g, '/').replace(/π/g, 'P'); const D = d || []; k = k.replace(new RegExp(`(\\d|\\)|[${D.join('') || '#'}])\\s*(?=[(KRP]|[${D.join('') || '#'}])`, 'g'), '$1*').replace(/\*\*\(/g, '**('); k = k.replace(/\^\*?\(/g, '**(').replace(/\)\*\*\*/g, ')**'); /* -2^(4): eksi dışarıda kalır */ k = k.replace(/-(\d+(?:\.\d+)?|[a-z])\*\*(\((?:[^()]|\([^()]*\))*\))/g, '-($1**$2)'); if (!new RegExp(`^[-+*/().,\\d\\sKRP${D.join('')}]+$`).test(k)) hata('işlem: ' + s + ' → ' + k); return new Function(...D, 'K', 'R', 'P', 'return ' + k)(...(v || []), Math.sqrt, (n, x) => x < 0 && n % 2 ? -((-x) ** (1 / n)) : x ** (1 / n), Math.PI); };
const deg1 = (h, d, v) => hesap(mtn(h), d, v), bolum = (t, r) => (r.exec(mtn(t.q)) || hata('metin ' + r + ' | ' + mtn(t.q))).slice(1), esdeg = (t, v, e) => { const V = t.opts.map(o => deg1(o)); return (o, x, i) => YK(V[i], v, e || 1e-9); }, RAT = v => { for (let d = 1; d <= 2000; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-10 * d) return d; return 0; }, kareli = n => { for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) return true; return false; };
/* aralık birleşimi yazısı → üyelik */
const uye = s => { const P = s.split('∪').map(z => arl(z.replace(/−/g, '-'))); return x => P.some(r => icinde(r, x)); }, SIK = aralik(-30, 45, .25);
ekle('g9-uslu', {
  deger: (T, t) => esdeg(t, hesap(bolum(t, /^(.+?) işleminin/)[0])),
  carp: (T, t) => { const [s, p] = bolum(t, /^(.+?) = (\d+)\^\(n\) ise/), v = hesap(s); return tekD(aralik(-60, 60, 1).filter(n => YK((+p) ** n, v, 1e-9)), 'n'); },
  esit: (T, t) => { const [s, r] = bolum(t, /^(.+?) = (.+?) ise x/); return tekD(aralik(-40, 40, 1).filter(x => YK(hesap(s, ['x'], [x]), hesap(r), 1e-9)), 'x'); },
  bilimsel: (T, t) => { const [s] = bolum(t, /^(.+?) (?:işleminin sonucunun|sayısının) bilimsel/), v = hesap(s); return o => { const m = /^([\d.]+) · 10\^(-?\d+)$/.exec(o); return !!m && +m[1] >= 1 && +m[1] < 10 && YK(m[1] * 10 ** m[2], v, 1e-9); }; },
  tersKesir: (T, t) => esdeg(t, hesap(bolum(t, /^(.+?) (?:ifadesinin değeri|işleminin sonucu)/)[0])),
  ortak: (T, t) => { const [s, r] = bolum(t, /^(.+?) = (\d+) ise n/); return tekD(aralik(0, 20, 1).filter(n => YK(hesap(s, ['n'], [n]), +r, 1e-12)), 'n'); },
  sirala: (T, t) => { const L = [...mtn(t.q).matchAll(/([abc]) = (\d+)\^\((\d+)\)/g)].map(m => [m[1], m[3] * Math.log(m[2])]); if (L.length !== 3) hata('üç sayı'); return L.sort((p, r) => p[1] - r[1]).map(x => x[0]).join(' < '); },
  bakteri: (T, t) => { const m = mtn(t.q), dk = s => { const g = /(\d+) gün/.exec(s), h = /(\d+) saat/.exec(s), d = /(\d+) dakika/.exec(s); return (g ? g[1] * 1440 : 0) + (h ? h[1] * 60 : 0) + (d ? +d[1] : 0); }, her = dk(/her (.+?)(?:da|de) bir/.exec(m)[1]), son = /Başlangıçta kaç/.test(m), u = +/2\^\((\d+)\)/.exec(m)[1], sure = dk(son ? /çıkıyor\. (.+?) sonra/.exec(m)[1] : /vardır\. ?(.+?) sonra/.exec(m)[1]); let v = 2 ** u; for (let z = her; z <= sure; z += her) v = son ? v / 2 : v * 2; if (sure % her) hata('tam katı değil'); return esdeg(t, v); },
  uzay: (T, t) => { const L = [...mtn(t.q).matchAll(/([\d.]+) · 10\^\((\d+)\) km/g)].map(m => m[1] * 10 ** m[2]); return L[1] / L[0]; },
  rakam: (T, t) => { const [a, b, c, d] = bolum(t, /^(\d+)\^\((\d+)\) · (\d+)\^\((\d+)\) sayısı/).map(BigInt); return String(a ** b * c ** d).length; },
  katla: T => { let k = Math.round(+/Kalınlığı ([\d.]+) mm/.exec(T)[1] * 1000), H = /katlamada (\d+) mm/.exec(T)[1] * 1000, n = 0; while (k <= H) { k *= 2; n++; } return n; }
});
ekle('g9-koklu', {
  sade: (T, t) => { const N = +bolum(t, /^K\((\d+)\) sayısının/)[0]; return o => { const m = /^(\d*)√\((\d+)\)$/.exec(o); return !!m && (+m[1] || 1) ** 2 * m[2] === N && !kareli(+m[2]); }; },
  topla: (T, t) => esdeg(t, hesap(bolum(t, /^(.+?) işleminin/)[0])), carp: (T, t) => hesap(bolum(t, /^(.+?) işleminin/)[0]),
  aralik: (T, t) => { const v = hesap(bolum(t, /^(.+?) sayısı hangi/)[0]); return `${Math.floor(v)} ile ${Math.ceil(v)}`; },
  usluKok: (T, t) => Math.round(hesap(bolum(t, /^(.+?) işleminin/)[0]) * 1e6) / 1e6,
  rasyonel: (T, t) => esdeg(t, hesap(bolum(t, /^(.+?) sayısının paydası/)[0])),
  sirala: (T, t) => { const V = t.opts.map(o => deg1(o)), e = /en büyük/.test(T) ? Math.max(...V) : Math.min(...V); return esdeg(t, e, 1e-12); },
  kupkok: (T, t) => Math.round(hesap(bolum(t, /^(.+?) işleminin/)[0]) * 1e6) / 1e6,
  karo: (T, t) => esdeg(t, 4 * Math.sqrt(+/(\d+) (?:m|dm|cm)²/.exec(T)[1])),
  tarla: (T, t) => { const [a, b] = [...T.matchAll(/(\d+) cm²/g)].map(m => Math.sqrt(m[1])); return esdeg(t, /arasındaki fark/.test(T) ? Math.abs(a - b) : a + b); },
  eslenik: (T, t) => esdeg(t, hesap(bolum(t, /^(.+?) ifadesinin/)[0])), icIce: (T, t) => esdeg(t, hesap(bolum(t, /^(.+?) ifadesinin/)[0])),
  denklem: (T, t) => { const [s, k] = bolum(t, /^(.+?) = (\d+) ise x/); return tekD(aralik(-20, 400, 1).filter(x => YK(hesap(s, ['x'], [x]), +k, 1e-10)), 'x'); }
});
ekle('g9-aralik', {
  yaz: T => { const m = /^\s*(.+?) (eşitsizliğinin|aralığını)/.exec(T), p = m[2] === 'aralığını' ? uye(m[1]) : kosul(m[1]); return o => ayniK(m[2] === 'aralığını' ? kosul(o) : uye(o), p, SIK); },
  oku: (T, t) => { const e = cz(t), S = [...e.querySelectorAll('text')].map(x => [+x.getAttribute('x'), +x.textContent.replace('−', '-')]), a = S[0], b = S[S.length - 1], X = x => Math.round(((x - a[0]) / (b[0] - a[0]) * (b[1] - a[1]) + a[1]) * 100) / 100, C = [...e.querySelectorAll('circle')].map(c => [X(+c.getAttribute('cx')), !/fill:var\(--card\)/.test(c.getAttribute('style'))]).sort((p, r) => p[0] - r[0]); return `${C[0][1] ? '[' : '('}${C[0][0]}, ${C[1][0]}${C[1][1] ? ']' : ')'}`; },
  kesisim: T => { const [a, b] = say(T, /A = (\S+ \S+) ve B = (\S+ \S+) ise/).map(uye); return o => ayniK(uye(o), x => a(x) && b(x), SIK); },
  birlesim: T => { const [a, b] = say(T, /A = (\S+ \S+) ve B = (\S+ \S+) ise/).map(uye); return o => ayniK(uye(o), x => a(x) || b(x), SIK); },
  fark: T => { const [a, b, y] = say(T, /A = (\S+ \S+) ve B = (\S+ \S+) ise ([AB]) \\/), p = uye(a), r = uye(b); return o => ayniK(uye(o), x => y === 'A' ? p(x) && !r(x) : r(x) && !p(x), SIK); },
  say: (T, t) => { const [k, a, b, l] = bolum(t, /^([[(])(.+), (.+)([\])]) aralığında/), x = hesap(a), y = hesap(b); return TAM.filter(n => (k === '[' ? n >= x - 1e-9 : n > x + 1e-9) && (l === ']' ? n <= y + 1e-9 : n < y - 1e-9)).length; },
  tumleyen: T => { const p = uye(/A = (\S+ \S+) ise/.exec(T)[1]); return o => ayniK(uye(o), x => !p(x), SIK); },
  sicaklik: T => { const L = [...T.matchAll(/(\d+) °C ile (\d+) °C/g)].map(m => [+m[1], +m[2]]), S = SIK.filter(x => L.every(([a, b]) => x >= a && x <= b)); return `[${S[0]}, ${S[S.length - 1]}]`; },
  saat: T => { const L = [...T.matchAll(/(\d\d)\.(\d\d)–(\d\d)\.(\d\d)/g)].map(m => [m[1] * 60 + +m[2], m[3] * 60 + +m[4]]); let n = 0; for (let d = 0; d < 1440; d++) if (L.every(([a, b]) => d >= a && d < b)) n++; const h = Math.floor(n / 60); return `${h ? h + ' saat' : ''}${n % 60 ? ' 30 dakika' : ''}`.trim(); },
  parametre: T => { const [p, km, kb, q, n] = say(T, /A = \[(-?\d+), m([\])]) ve B = ([[(])(-?\d+), ∞\).*?tam (\d+) tane/); return tekD(aralik(p, 40, 1).filter(m => TAM.filter(x => x >= p && (km === ']' ? x <= m : x < m) && (kb === '[' ? x >= q : x > q)).length === n), 'm'); }
});
const SNF = v => { const d = RAT(v); return !d ? 'I' : d > 1 ? 'Q' : v < 0 ? 'Z' : 'N'; };
ekle('g9-kumeler', {
  hangisi: (T, t) => { const r = /rasyonel bir|en? ?rasyonel/.test(T.replace('irrasyonel', '')) , V = t.opts.map(o => !!RAT(deg1(o))); return (o, x, i) => V[i] === r; },
  kume: (T, t) => { const k = SNF(hesap(bolum(t, /^(.+?) sayısının içinde/)[0])); return o => o[0] === { N: 'ℕ', Z: 'ℤ', Q: 'ℚ', I: 'ℚ' }[k] && (k === 'I') === (o[1] === '′'); },
  kapali: T => { const Q0 = [-3, -2, -1.5, -1, -.75, -.5, -1 / 3], K = [[/^Tek tam/, TAM.slice(100, 141).filter(x => x % 2), x => Number.isInteger(x) && x % 2 !== 0], [/^Negatif tam/, aralik(-12, -1, 1), x => Number.isInteger(x) && x < 0], [/^Tam kare/, [0, 1, 4, 9, 16, 25], x => Number.isInteger(x) && x >= 0 && Number.isInteger(Math.sqrt(x))], [/^\{-1, 0, 1\}/, [-1, 0, 1], x => [-1, 0, 1].includes(x)], [/^2'nin/, [1, 2, 4, 8, 16], x => x >= 1 && Number.isInteger(Math.log2(x))], [/^Negatif rasyonel/, Q0, x => x < 0]].find(k => k[0].test(T.trim())) || hata('küme'), F = { Toplama: (a, b) => a + b, 'Çıkarma': (a, b) => a - b, 'Çarpma': (a, b) => a * b, 'Bölme': (a, b) => a / b }; return o => K[1].every(a => K[1].every(b => K[2](F[o](a, b)))); },
  arada: (T, t) => { const [a, b] = bolum(t, /^Hangi sayı (.+?) ile (.+?) arasındadır/).map(x => hesap(x)), V = t.opts.map(o => deg1(o)); return (o, x, i) => V[i] > a && V[i] < b; },
  kesir: (T, t) => esdeg(t, hesap(bolum(t, /^(.+?) devirli/)[0])),
  ortasi: (T, t) => { const [a, b] = bolum(t, /doğrusunda (.+?) ile (.+?) sayılarının/).map(x => hesap(x)); return esdeg(t, a + (b - a) / 2); },
  onculu: T => oncul(cumle(T).map(s => { for (const [r, d] of [[/^ℕ ⊂ ℤ ⊂ ℚ/, 1], [/^ℤ ⊂ ℕ/, 0], [/^π sayısı irrasyonel/, 1], [/^π sayısı rasyonel/, 0], [/^Her tam sayı rasyonel/, 1], [/^Her rasyonel sayı tam/, 0], [/^İki rasyonel sayının toplamı her zaman rasyonel/, 1], [/^İki irrasyonel sayının (toplamı|çarpımı) her zaman irrasyonel/, 0], [/^İki farklı rasyonel sayı arasında her zaman bir/, 1], [/^2 ile 3 arasında yalnız bir/, 0], [/^√\(16\) bir doğal/, 1], [/^√\(16\) irrasyonel/, 0], [/^Rasyonel bir sayı ile irrasyonel bir sayının toplamı irrasyonel/, 1], [/^0\.999… sayısı rasyonel/, 1], [/^Devirli ondalık gösterimler irrasyonel/, 0]]) if (r.test(s)) return !!d; hata('cümle ' + s); })),
  kacTam: (T, t) => { const [a, b] = bolum(t, /^(.+?) ile (.+?) arasında/).map(x => hesap(x)); return TAM.filter(x => x > a && x < b).length; },
  sirali: (T, t) => { const k = / ve c < 0 ise/.test(T) ? (a, b, c) => a < b && c < 0 : /a < b < 0/.test(T) ? (a, b) => a < b && b < 0 : /0 < a < 1/.test(T) ? a => a > 0 && a < 1 : hata('koşul'), O2 = t.opts.map(o => mtn(o).replace(/&lt;/g, '<').split(/ ([<>]) /)), P = []; for (let i = 0; i < 4000; i++) { const v = [0, 0, 0].map(() => Math.random() * 8 - 4); if (k(...v)) P.push(v); } return (o, u, i) => { const [l, s, r] = O2[i]; return P.every(v => { const x = hesap(l, ['a', 'b', 'c'], v), y = hesap(r, ['a', 'b', 'c'], v); return s === '<' ? x < y : x > y; }); }; },
  ters: (T, t) => { const x = hesap(bolum(t, /^x = (.+?) ise/)[0]), V = t.opts.map(o => !RAT(hesap(mtn(o), ['x'], [x]))); return (o, u, i) => V[i]; }
});
const XL = [-7.3, -2.1, .4, 1.7, 5.9, 12.2], polE = (t, s) => { const L = XL.map(x => hesap(s, ['x'], [x])); return (o, u, j) => { const z = mtn(t.opts[j]); return XL.every((x, i) => YK(hesap(z, ['x'], [x]), L[i], 1e-8)); }; };
ekle('g9-islem', {
  kareAc: (T, t) => polE(t, bolum(t, /^(.+?) ifadesinin açılımı/)[0]), ikiKare: (T, t) => hesap(bolum(t, /^(.+?) işleminin/)[0]), kisa: (T, t) => hesap(bolum(t, /^(.+?) işleminin/)[0]),
  carpan: (T, t) => polE(t, bolum(t, /^(.+?) ifadesinin çarpan/)[0]), sade: (T, t) => polE(t, bolum(t, /^(.+?) ifadesinin en sade/)[0]),
  ozellik: (T, t) => { const [l, r] = bolum(t, /^(.+?) = (.+?) eşitliğinde/), p = s => (s.match(/\([^)]*[+·][^)]*\)/g) || []).length; if (!YK(hesap(l), hesap(r), 1e-9)) hata('eşitlik yanlış'); if (/^[01]$/.test(r)) return 'Ters eleman'; if (/ [+] 0$| · 1$/.test(l)) return 'Etkisiz eleman'; return p(l) && p(r) ? 'Birleşme' : p(l) ? 'Dağılma' : 'Değişme'; },
  ters: (T, t) => { const v = hesap(bolum(t, /^(.+?) sayısının/)[0]), c = /çarpma/.test(T), V = t.opts.map(o => deg1(o)); return (o, u, i) => { const x = V[i]; return c ? YK(x * v, 1, 1e-9) : YK(x + v, 0, 1e-9); }; },
  deger: T => { const [s, S, P] = say(T, /a ([+-]) b = (-?\d+) ve a · b = (-?\d+) ise/), L = []; for (let a = -30; a <= 30; a++) for (let b = -30; b <= 30; b++) if ((s === '-' ? a - b : a + b) === S && a * b === P) L.push(a * a + b * b); return tekD(L, 'toplam'); },
  tarla: T => { const [k, y, F] = say(T, /her kenarı (\d+) \S+ (uzatılınca|kısaltılınca) alanı (\d+)/); return tekD(aralik(1, 200, 1).filter(x => (y === 'uzatılınca' ? (x + k) ** 2 - x * x : x > k && x * x - (x - k) ** 2) === F), 'kenar'); },
  tanim: T => { const m = /x ∗ y = x \+ y ([+-]) (\d+) işlemi/.exec(T), k = m[1] === '-' ? -m[2] : +m[2], F = (x, y) => x + y + k, e = tekD(TAM.filter(e => [-5, 0, 3, 11].every(x => F(x, e) === x && F(e, x) === x)), 'etkisiz'), a = /göre (-?\d+) sayısının tersi/.exec(T); return a ? tekD(TAM.filter(y => F(+a[1], y) === e), 'ters') : e; },
  kutu: T => { const [s, n] = say(T, /x ([+-]) \(1\/x\) = (\d+) ise/), x = (n + Math.sqrt(n * n + (s === '+' ? -4 : 4))) / 2; if (!YK(s === '+' ? x + 1 / x : x - 1 / x, n, 1e-9)) hata('kök'); return Math.round((x * x + 1 / x / x) * 1e6) / 1e6; }
});
})();
