/* Instagram, Facebook, Google gibi uygulamaların linke eklediği izleme parçaları (fbclid, igsh, utm_…) adres çubuğundan silinir; kendi parametrelerimiz kalır */
try {
  const q0 = location.search.slice(1).split('&').filter(Boolean), q1 = q0.filter(x => !/^(fbclid|igshid|igsh|gclid|gbraid|wbraid|dclid|msclkid|ttclid|twclid|yclid|mibextid|_gl|srsltid|utm_[a-z_]+)(=|$)/i.test(x));
  if (q1.length !== q0.length) history.replaceState(history.state, '', location.pathname + (q1.length ? '?' + q1.join('&') : '') + location.hash);
} catch (e) {}
(function () {
const SB_URL = 'https://krvfryxhuaiweuqzskry.supabase.co';
const SB_KEY = 'sb_publishable_80QzNZZSKn65sHJHbrFLNg_BO7_E0Dw';
const ALL = [['pzt','Pazartesi'],['sal','Salı'],['car','Çarşamba'],['per','Perşembe'],['cum','Cuma'],['cmt','Cumartesi'],['paz','Pazar']];
const TM = /^([01]\d|2[0-3]):[0-5]\d$/;
const key = (d, s) => d + '-' + s[0].replace(':', '');
const $ = id => document.getElementById(id);
const TR = {'ç':'c','ğ':'g','ı':'i','ö':'o','ş':'s','ü':'u','â':'a','î':'i','û':'u'};
const sid = n => 's-' + (n.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => TR[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x');
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const fmtD = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); if (!m) return ''; return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }); };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let avatar = null, pDraft = null, brand1 = null, brand2 = null, renk1 = null, renk2 = null, greet = null;
let notes = [], fees = {}, pays = [], marks = {}, adj = {}, page = 'prog';
const weekDate = i => { const n = new Date(); n.setHours(12, 0, 0, 0); n.setDate(n.getDate() - ((n.getDay() + 6) % 7) + i); return ymd(n); };
/* uygulama her açılışta ana sayfadan başlar; arka plandan dönünce kaldığı yerde kalır */
page = 'home';
let sb = null, me = null, slots = {}, studs = {}, hours = null, DAYS = ALL.map(([d, n]) => [d, n, []]);
let cur = null, undoFn = null, toastT = 0, signUp = false, loading = false;
let hide = false; try { hide = localStorage.getItem('krcHide') === '1'; } catch (e) {}
const CK = 'krcCache', TK = 'sb-krvfryxhuaiweuqzskry-auth-token';
/* kapak resimleri ayrı tutulur: hem önbellek taşmasın hem her yenilemede tekrar inmesin */
const THK = 'krcThumbs';
const okThumb = t => typeof t === 'string' && t.length < 300000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(t) ? t : null;
let thumbMap = (() => { try { return JSON.parse(localStorage.getItem(THK) || '{}') || {}; } catch (e) { return {}; } })();
/* saklanan kapak hangi dosyanınsa yalnız onunla gösterilir: { f: dosya, t: kapak ya da 0 }; dosya başka cihazda değiştirildiyse kapak yeniden indirilir */
const kapakOf = n => { const c = thumbMap[n.id]; return c && c.f && c.f === n.file_path ? c : null; };
const withThumbs = L => L.map(n => { const c = kapakOf(n); return n.thumb || !(c && c.t) ? n : Object.assign({}, n, { thumb: c.t }); });
function saveThumbs() {
  notes.forEach(n => { if (n.thumb) thumbMap[n.id] = { f: n.file_path, t: n.thumb }; });
  const ids = new Set(notes.map(n => n.id)); Object.keys(thumbMap).forEach(k => { if (!ids.has(k)) delete thumbMap[k]; });
  let keys = notes.filter(n => (kapakOf(n) || {}).t).map(n => n.id);
  while (true) { try { const o = {}; keys.forEach(k => o[k] = thumbMap[k]); localStorage.setItem(THK, JSON.stringify(o)); return; } catch (e) { if (!keys.length) { try { localStorage.removeItem(THK); } catch (x) {} return; } keys = keys.slice(0, Math.floor(keys.length / 2)); } }
}
/* öğrenci ekranı ve açık kitaplık sunucudan resimsiz gelir (kz: dosya kapağının, az: öğretmen resminin kısa özeti). Önce yazılar görünür; yalnız bu cihazda olmayan resimler sonra istenir */
const RSK = 'krcResim';
let resimler = (() => { try { return JSON.parse(localStorage.getItem(RSK) || '{}') || {}; } catch (e) { return {}; } })();
const resimTak = (F, T) => { F.forEach(f => { if (!f.thumb && resimler[f.kz]) f.thumb = resimler[f.kz]; }); T.forEach(t => { if (!t.avatar && resimler[t.az]) t.avatar = resimler[t.az]; }); };
const resimsiz = (k, v) => k === 'thumb' || k === 'avatar' ? undefined : v;   /* saklanan veride resim yinelenmez */
const resimBek = new Set();   /* yolda olan resim ikinci kez istenmez */
async function resimIste(F, T, toks) {
  const al = x => x && !(x in resimler) && !resimBek.has(x) && resimBek.add(x), id = F.filter(f => al(f.kz)), az = T.map(t => t.az).filter(al); let yeni = 0;
  for (let i = 0; i < Math.max(id.length, az.length && 1); i += 20) {
    let r; try { r = await sb.rpc('kucuk_resimler', { p_ids: id.slice(i, i + 20).map(f => f.id), p_az: i ? [] : az.slice(0, 10), p_tokens: (toks || []).slice(0, 10) }); } catch (e) { break; }
    if (r.error || !r.data) break;
    const { k = {}, a = {} } = r.data; F.forEach(f => { if (f.kz && k[f.id]) { resimler[f.kz] = okThumb(k[f.id]) || 0; yeni++; } }); Object.entries(a).forEach(([x, v]) => { resimler[x] = okPic(v) ? v : 0; yeni++; });
  }
  [...id.map(f => f.kz), ...az].forEach(x => resimBek.delete(x)); if (!yeni) return false;
  /* ekrandakiler önce, en çok 1,5 MB saklanır; yer kalmadıysa yarısı bırakılır */
  const kul = new Set([...F.map(f => f.kz), ...T.map(t => t.az)]); let K = Object.keys(resimler).sort((a, b) => kul.has(b) - kul.has(a));
  while (K.length) { const o = {}; let n = 0; K.forEach(k => { n += String(resimler[k]).length; if (n < 15e5) o[k] = resimler[k]; }); try { localStorage.setItem(RSK, JSON.stringify(o)); break; } catch (e) { K = K.slice(0, K.length >> 1); } }
  return true;
}
function saveCache() {
  try { if (me) localStorage.setItem(CK, JSON.stringify({ uid: me.id, email: me.email || '', hours, slots, studs, avatar, brand1, brand2, renk1, renk2, greet, notes: notes.map(n => n.thumb ? Object.assign({}, n, { thumb: null }) : n), fees, pays, marks, adj })); } catch (e) {}
  saveThumbs();
}
function readCache() {
  try {
    const c = JSON.parse(localStorage.getItem(CK) || 'null'), t = JSON.parse(localStorage.getItem(TK) || 'null');
    const tu = t && (t.user || (t.currentSession && t.currentSession.user));
    return c && tu && tu.id === c.uid ? c : null;
  } catch (e) { return null; }
}

/* önbellekten açılışta kullanıcı, telefonda saklı oturumdan tam okunur: Ana Sayfa seçimi, ad ve hesap türü internetten gelmesi beklenmeden ilk andan bellidir */
function sakliKul(c) {
  try { const t = JSON.parse(localStorage.getItem(TK) || 'null'), u = t && (t.user || (t.currentSession && t.currentSession.user)); if (u && u.id === c.uid) return Object.assign({ email: c.email }, u); } catch (e) {}
  return { id: c.uid, email: c.email };
}

/* standart haftalık program: 40 dk ders + 10 dk ara */
function stdRows(from, to) {
  const m = t => +t.slice(0, 2) * 60 + +t.slice(3), f = x => String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');
  const out = []; for (let s = m(from); s + 40 <= m(to); s += 50) out.push(f(s) + '-' + f(s + 40)); return out;
}
const STD_HOURS = (() => { const wd = stdRows('17:00', '21:00'), we = stdRows('10:00', '18:00'); return { pzt: wd, sal: wd, car: wd, per: wd, cum: wd, cmt: we, paz: we }; })();
function setHours(h) {
  hours = h;
  DAYS = ALL.map(([d, n]) => [d, n, (Array.isArray(h && h[d]) ? h[d] : []).map(r => String(r).split('-')).filter(p => p.length === 2 && TM.test(p[0]) && TM.test(p[1])).sort((a, b) => a[0].localeCompare(b[0]))]);
}

/* ---------- auth ---------- */
function showAuth(text) {
  if (!text && window.__tasiH && sb) { window.__tasiH = false; text = 'Yeni adresimiz krcmatematik.com. Programınız hesabınızda duruyor; bir kez giriş yapmanız yeterli.'; }   /* eski adresten gelen e-postalı hesap */
  hideSplash();
  uiMode = null; hideAllViews(); $('authV').hidden = false;
  $('authP').textContent = text || 'Kendi ders programınızı tutmak için giriş yapın ya da yeni hesap açın.';
  $('authBox').hidden = !sb; $('authTop').hidden = false; $('authV').classList.remove('picking', 'folding'); $('aShowX').hidden = false; $('authFold').hidden = true; $('aStartE').textContent = ''; $('aPick').hidden = true;
  if (text && text !== 'Yükleniyor…') openFold();
}
/* giriş ekranında adımlar: başlangıç → (kim için? seçimi) ya da (giriş formu); her adımda "← Geri" ve telefonun geri tuşu başa döner */
function authStep(st) {
  const v = $('authV'); v.classList.toggle('picking', st === 'pick'); v.classList.toggle('folding', st === 'fold');
  $('aPick').hidden = st !== 'pick'; $('authFold').hidden = st !== 'fold'; $('aShowX').hidden = st === 'fold'; $('aStartE').textContent = '';
  try { if (st && !(history.state && history.state.auth)) history.pushState({ auth: st }, ''); } catch (e) {}
}
function authBack() { if (history.state && history.state.auth) { try { history.back(); return; } catch (e) {} } authStep(null); }
addEventListener('popstate', () => { if (!$('authV').hidden && ($('authV').classList.contains('picking') || $('authV').classList.contains('folding'))) authStep(null); });
function openFold() { authStep('fold'); }
$('aStart').onclick = () => authStep('pick');
$('aPickBk').onclick = authBack; $('aFoldBk').onclick = authBack;
document.querySelectorAll('#aPick [data-kind]').forEach(b => b.onclick = () => startGuest(b.dataset.kind, b));
async function startGuest(kind, B) {
  const E = $('aStartE'); E.textContent = '';
  if (!sb) { E.textContent = 'İnternet bağlantınızı kontrol edip tekrar deneyin.'; return; }
  B.disabled = true;
  try {
    const { error } = await sb.auth.signInAnonymously({ options: { data: { role: 'teacher', kind, kvkk_ok: new Date().toISOString() } } });
    if (error) throw error;
  } catch (err) { E.textContent = /anonymous.*disabled|not enabled/i.test(String(err && err.message)) ? 'Bu özellik şu an kapalı. “Giriş yapın” bölümünden hesap açabilirsiniz.' : trErr(err && err.message); }
  finally { B.disabled = false; }
}
/* imleci kutuya koyar; telefon ve tablette koymaz (klavye kendiliğinden açılıp ekranı kapatmasın) */
const imlec = id => { if (matchMedia('(pointer: coarse)').matches) return; setTimeout(() => { try { $(id).focus(); } catch (e) {} }, 50); };
$('aShow').onclick = () => { openFold(); imlec('aE'); };
function setTab(up) {
  signUp = up;
  $('tIn').setAttribute('aria-selected', up ? 'false' : 'true');
  $('tUp').setAttribute('aria-selected', up ? 'true' : 'false');
  $('upX').hidden = $('upN').hidden = !up; $('roleX').hidden = !up;
  $('aP').autocomplete = up ? 'new-password' : 'current-password';
  $('aBtn').textContent = up ? 'Hesabı oluştur' : 'Giriş yap';
  $('aHint').textContent = up ? 'Şifreniz en az 6 karakter olmalı. Programınızı yalnızca siz görürsünüz.' : 'Programınızı yalnızca siz görürsünüz.';
  $('aErr').textContent = ''; $('aOk').hidden = true;
  setForgot(false);
  $('forgotX').hidden = up;
  if (up) setRoleChoice(null);
}
$('tIn').onclick = () => setTab(false);
$('tUp').onclick = () => setTab(true);
$('aKv').addEventListener('change', () => { $('aErr').textContent = ''; });
['aN','aI','aE','aP','aP2'].forEach(id => $(id).addEventListener('input', () => { $('aErr').textContent = ''; }));
const trErr = m => {
  m = String(m || '');
  if (/invalid login credentials/i.test(m)) return 'E-posta ya da şifre yanlış.';
  if (/already registered|already exists/i.test(m)) return 'Bu e-postayla zaten bir hesap var. “Giriş yap” bölümünden giriş yapın.';
  if (/email not confirmed/i.test(m)) return 'E-posta adresiniz henüz onaylanmamış. Gelen kutunuzdaki onay bağlantısına dokunun.';
  if (/password/i.test(m) && /(6|short|least)/i.test(m)) return 'Şifre en az 6 karakter olmalı.';
  if (/rate limit|too many/i.test(m)) return 'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin.';
  if (/invalid.*email|email.*invalid/i.test(m)) return 'E-posta adresinizi kontrol edin.';
  if (/fetch|network/i.test(m)) return 'İnternet bağlantınızı kontrol edip tekrar deneyin.';
  return 'Bir sorun oldu, tekrar deneyin. (' + m + ')';
};
$('authF').addEventListener('submit', async e => {
  e.preventDefault();
  if (forgot) { sendReset(); return; }
  const email = $('aE').value.trim(), pw = $('aP').value, E = $('aErr');
  if (pw.length < 6) { E.textContent = 'Şifre en az 6 karakter olmalı.'; return; }
  const ad = $('aN').value.trim(), ig = igAd($('aI').value);
  if (signUp && asStudent === null) { E.textContent = 'Önce kim olduğunuzu seçin: öğretmen ya da öğrenci / veli.'; $('rT').focus(); return; }
  if (signUp && ad.length < 3) { E.textContent = 'Adınızı soyadınızı yazın.'; $('aN').focus(); return; }
  if (signUp && !asStudent && !/^[A-Za-z0-9._]{1,30}$/.test(ig)) { E.textContent = 'Instagram kullanıcı adınızı yazın. Örnek: krc.matematik'; $('aI').focus(); return; }
  if (signUp && pw !== $('aP2').value) { E.textContent = 'İki şifre aynı değil.'; return; }
  if (signUp && !$('aKv').checked) { E.textContent = 'Hesap açmak için Kullanım Şartları ve KVKK metni kutucuğunu işaretlemelisiniz.'; return; }
  $('aBtn').disabled = true;
  try {
    if (signUp) {
      let meta = { role: 'teacher', kvkk_ok: new Date().toISOString(), sart_ok: '2026-12-24', full_name: ad, ...(asStudent ? { kind: 'student' } : { instagram: ig }) };

      const { data, error } = await sb.auth.signUp({ email, password: pw, options: { data: meta } });
      if (error) throw error;
      if (!data.session) { setTab(false); $('aOk').hidden = false; $('aOk').textContent = 'Hesabınız oluşturuldu. E-postanıza gelen onay bağlantısına dokunun, ardından buradan giriş yapın.'; }
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password: pw });
      if (error) throw error;
    }
  } catch (err) { E.textContent = trErr(err && err.message); }
  finally { $('aBtn').disabled = false; }
});
/* ---------- password reset ---------- */
const HASH = new URLSearchParams(location.hash.slice(1));
let recovering = HASH.get('type') === 'recovery' && !!HASH.get('access_token');
const recErr = HASH.get('error_code') || HASH.get('error');
const clearHash = () => { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} };
let forgot = false;
function setForgot(on) {
  forgot = on;
  document.querySelector('#authBox .tabs').hidden = on;
  $('pwX').hidden = on; $('aP').required = !on;
  $('aHint').hidden = on;
  $('forgotB').textContent = on ? '← Girişe dön' : 'Şifremi unuttum';
  $('aBtn').textContent = on ? 'Bağlantı gönder' : (signUp ? 'Hesabı oluştur' : 'Giriş yap');
  $('authP').textContent = on ? 'E-posta adresinizi yazın. Şifrenizi yenilemeniz için size bir bağlantı gönderelim.' : 'Kendi ders programınızı tutmak için giriş yapın ya da yeni hesap açın.';
  $('aErr').textContent = ''; $('aOk').hidden = true;
  if (on) imlec('aE');
}
$('forgotB').onclick = () => setForgot(!forgot);
async function sendReset() {
  const email = $('aE').value.trim(), E = $('aErr');
  $('aOk').hidden = true;
  if (!/^\S+@\S+\.\S+$/.test(email)) { E.textContent = 'E-posta adresinizi yazın.'; $('aE').focus(); return; }
  if (!sb) { E.textContent = 'İnternete bağlanılamadı, birazdan tekrar deneyin.'; return; }
  $('aBtn').disabled = true;
  try {
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    if (error) throw error;
    E.textContent = ''; $('aOk').hidden = false;
    $('aOk').textContent = 'E-postanıza şifre yenileme bağlantısı gönderildi. Gelen kutunuzu (ve spam klasörünü) kontrol edip bağlantıya dokunun.';
  } catch (err) { E.textContent = trErr(err && err.message); }
  finally { $('aBtn').disabled = false; }
};
let pwSetup = false;
function showRecover(first) {
  pwSetup = !!first;
  uiMode = null; hideAllViews(); $('authV').hidden = false; $('authBox').hidden = true; $('recBox').hidden = false; $('authTop').hidden = true; $('authFold').hidden = false;
  $('authP').textContent = first ? 'E-postanız onaylandı, dersleriniz yerinde. Giriş yaparken kullanacağınız şifreyi belirleyin.' : 'Yeni şifrenizi belirleyin.'; $('rE').textContent = '';
  setTimeout(() => $('rP').focus(), 50);
}
['rP', 'rP2'].forEach(id => $(id).addEventListener('input', () => { $('rE').textContent = ''; }));
$('recBox').addEventListener('submit', async e => {
  e.preventDefault();
  const pw = $('rP').value, E = $('rE');
  if (pw.length < 6) { E.textContent = 'Şifre en az 6 karakter olmalı.'; return; }
  if (pw !== $('rP2').value) { E.textContent = 'İki şifre aynı değil.'; return; }
  $('rBtn').disabled = true;
  try {
    const { data, error } = await sb.auth.updateUser({ password: pw, data: { pw_set: true } });
    if (error) throw error;
    recovering = false; clearHash(); $('recBox').hidden = true; $('rP').value = $('rP2').value = '';
    openApp(data.user);
    toast(pwSetup ? 'Hesabınız hazır. Artık her cihazdan giriş yapabilirsiniz.' : 'Yeni şifreniz kaydedildi'); pwSetup = false;
  } catch (err) { E.textContent = /same|different/i.test(String(err && err.message)) ? 'Yeni şifre eskisiyle aynı olamaz.' : trErr(err && err.message); }
  finally { $('rBtn').disabled = false; }
});
const isAnon = () => !!(me && me.is_anonymous);
/* gece/gündüz modu: sistem ayarına uyar; düğmeyle seçilirse o seçim saklanır */
const THEMEK = 'krcTheme';
const sysDark = () => { try { return matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; } };
const curDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : sysDark(); };
function thLabels() {
  const d = curDark(), lbl = d ? 'Gündüz modu' : 'Gece modu';
  document.querySelectorAll('.thT').forEach(b => { b.setAttribute('aria-label', lbl); b.title = lbl; const i = b.querySelector('.thI'); if (i) i.textContent = d ? '☀️' : '🌙'; const l = b.querySelector('.thL'); if (l) l.textContent = lbl; });
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = $('splash') ? '#000000' : d ? '#0A0806' : '#E3913B';
}
window.thLabels = thLabels;   /* açılış ekranı (index.html) kapanınca üst şeridin rengini geri verir */
function applyTheme(t) {
  const h = document.documentElement;
  if (t === 'light' || t === 'dark') { h.dataset.theme = t; h.style.colorScheme = t; } else { delete h.dataset.theme; h.style.colorScheme = ''; }
  thLabels();
}
document.addEventListener('click', e => { const b = e.target.closest('.thT'); if (!b) return; const t = curDark() ? 'light' : 'dark'; try { localStorage.setItem(THEMEK, t); } catch (x) {} applyTheme(t); });
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', thLabels); } catch (e) {}
try { applyTheme(localStorage.getItem(THEMEK)); } catch (e) { thLabels(); }
const selfStu = () => !!(me && me.user_metadata && me.user_metadata.kind === 'student');
/* öğrenci ve veli hesaplarında Ödemeler sekmesi yok */
const noPay = () => selfStu() || !!(me && me.user_metadata && me.user_metadata.kind === 'parent');
function anonUI() { $('epM').hidden = !isAnon(); if (page === 'home' && !$('appV').hidden) renderHome(); $('payTab').hidden = noPay(); $('tabbar').classList.toggle('two', noPay()); talRozet(); if (noPay() && page === 'pay') showPage('prog'); }
/* misafir hesap: e-posta ekleme penceresi (ana sayfadaki kart ve ⋯ menüsü açar) */
const epostaAc = $('epM').onclick = () => { $('anErr').textContent = ''; $('anOk').hidden = true; $('anBtn').hidden = false; $('anNo').textContent = 'Vazgeç'; $('anonSh').hidden = false; setTimeout(() => { try { $('anE').focus(); } catch (e) {} }, 50); };
$('anNo').onclick = () => { $('anonSh').hidden = true; };
$('anonSh').onclick = e => { if (e.target === $('anonSh')) $('anonSh').hidden = true; };
$('anonF').addEventListener('submit', async e => {
  e.preventDefault();
  const email = $('anE').value.trim(), E = $('anErr');
  if (!email) return;
  $('anBtn').disabled = true; E.textContent = '';
  try {
    const { data, error } = await sb.auth.updateUser({ email, data: { pw_set: false } }, { emailRedirectTo: location.origin + location.pathname });
    if (error) throw error;
    const nu = data && data.user;
    if (nu && nu.email === email && !nu.new_email) { $('anonSh').hidden = true; me = nu; showRecover(true); return; }
    $('anOk').hidden = false; $('anBtn').hidden = true; $('anNo').textContent = 'Kapat';
    $('anOk').textContent = 'E-postanıza bir onay bağlantısı gönderdik. Bağlantıya dokunun; ardından şifrenizi belirleyeceksiniz. Gelen kutunuzu ve spam klasörünü kontrol edin.';
  } catch (err) { E.textContent = trErr(err && err.message); }
  finally { $('anBtn').disabled = false; }
});
$('outB').onclick = async () => { if (isAnon() && !confirm('Henüz e-posta eklemediniz. Çıkış yaparsanız bu derslere bir daha ulaşamazsınız. Yine de çıkılsın mı?')) return; userOut = true; if (!sb) return; try { await sb.auth.signOut(); } catch (e) {} };

/* ---------- data ---------- */
let lastSig = '';
let userOut = false, sessWait = false, sessGone = false;
const GK = 'krcGuest'; /* bu cihazda son kullanılan misafir hesabının türü */
const QK = 'krcQueue';
let queue = (() => { try { return JSON.parse(localStorage.getItem(QK) || '[]') || []; } catch (e) { return []; } })(); queue.forEach(o => { delete o.gid; });
/* sunucu tek istekte en çok 1000 satır verir: kayıt sayısı bunu geçince kalanı da istenir (yoksa bazı ✓'ler ve ödemeler sessizce eksik gelirdi) */
async function tumu(yap) {
  const r = await yap(); if (r.error || !(r.count > (r.data || []).length)) return r;
  let t = r.data || [];
  while (t.length < r.count) { const s = await yap().range(t.length, t.length + 999); if (s.error) return s; if (!(s.data || []).length) break; t = t.concat(s.data); }
  return { data: t, error: null };
}
async function loadAll(quiet) {
  if (!sb || !me || loading || uiMode !== 'teacher') return; loading = true;
  const uid = me.id; let yine = false;
  try {
    /* bekleyen değişiklikler önce gönderilir; gönderilemezse ekrandaki (telefondaki) hal korunur */
    if (!(await flushQ())) return;
    const n0 = yazN, eskidi = () => !me || me.id !== uid || uiMode !== 'teacher' ? true : yazN !== n0 ? (yine = true) : false;
    const since = new Date(); since.setDate(since.getDate() - 400);
    /* profil resmi (45 KB'a kadar) her tazelemede inmez: ilk açılışta, uygulamaya dönünce ve on dakikada bir */
    const resimli = !quiet || loadAll.u !== uid || Date.now() - loadAll.r > 6e5;
    const [p, s, t, nt, fe, py, mk, aj] = await Promise.all([
      sb.from('programs').select('hours,' + (resimli ? 'avatar,' : '') + 'brand1,brand2,renk1,renk2,invite_code,greet_name').maybeSingle(),
      sb.from('slots').select('k,name,online,note'),
      sb.from('students').select('sid,name,date,topic,hw,hw_done,phone'),
      sb.from('notes').select(NCOLS_LITE).order('created_at', { ascending: false }),
      sb.from('fees').select('sid,name,monthly,per_lesson,pay_mode,pesin_bas,pesin_ara'),
      tumu(() => sb.from('payments').select('id,sid,name,amount,month,paid_on,note,lessons,upto,owed,created_at,left,rest', { count: 'exact' }).order('paid_on', { ascending: false }).order('id')),
      tumu(() => sb.from('lesson_marks').select('d,k,sid,name,status', { count: 'exact' }).gte('d', ymd(since)).order('d', { ascending: false }).order('k')),
      tumu(() => sb.from('lesson_adjust').select('sid,month,extra', { count: 'exact' }).order('sid').order('month'))
    ]);
    if (p.error || s.error || t.error) throw (p.error || s.error || t.error);
    /* yükleme sürerken bir şey kaydedildiyse gelen veri eskidir: ekrandakinin üstüne yazılmaz, yeniden yüklenir */
    if (eskidi()) return;
    if (!nt.error) {
      notes = withThumbs(nt.data || []);
      /* yalnızca henüz elimizde olmayan kapakları indir */
      const miss = notes.filter(n => n.file_path && !n.thumb && !kapakOf(n)).map(n => n.id);
      if (miss.length) {
        const th = await sb.from('notes').select('id,thumb').in('id', miss.slice(0, 60));
        if (eskidi()) return;
        if (!th.error) { (th.data || []).forEach(r => { const n = notes.find(x => x.id === r.id); if (n) thumbMap[r.id] = { f: n.file_path, t: r.thumb || 0 }; }); notes = withThumbs(notes); }
      }
    }
    loadPubNotes();
    if (!fe.error) { const f = {}; (fe.data || []).forEach(r => f[r.sid] = { name: r.name, monthly: Number(r.monthly) || 0, per: Number(r.per_lesson) || 0, pesin: r.pay_mode === 'pesin', bas: r.pesin_bas || null, ara: Array.isArray(r.pesin_ara) ? r.pesin_ara : null }); fees = f; }
    if (mk && !mk.error) { const m = {}; (mk.data || []).forEach(r => m[r.d + '|' + r.k] = { sid: r.sid, name: r.name, status: r.status }); marks = m; }
    if (aj && !aj.error) { const a = {}; (aj.data || []).forEach(r => { if (r.extra) a[r.sid + '|' + r.month] = r.extra; }); adj = a; }
    if (!py.error) pays = (py.data || []).map(r => ({ ...r, amount: Number(r.amount) || 0, owed: r.owed == null ? null : Number(r.owed), rest: r.rest == null ? null : Number(r.rest) }));
    const noHours = !p.data || p.data.hours == null;
    setHours(noHours ? STD_HOURS : p.data.hours);
    if (noHours) sb.from('programs').upsert({ user_id: me.id, hours: STD_HOURS, updated_at: new Date().toISOString() }).then(() => {}, () => {});
    myCode = p.data && p.data.invite_code ? p.data.invite_code : '';
    if (resimli) { avatar = p.data && okPic(p.data.avatar) ? p.data.avatar : null; applyAvatar(); loadAll.r = Date.now(); loadAll.u = uid; } brand1 = p.data ? p.data.brand1 : null; brand2 = p.data ? p.data.brand2 : null; renk1 = p.data ? p.data.renk1 : null; renk2 = p.data ? p.data.renk2 : null; greet = p.data && p.data.greet_name ? p.data.greet_name : null; applyBrand();
    const sl = {}; (s.data || []).forEach(r => sl[r.k] = { name: r.name, online: !!r.online, note: r.note || '' }); slots = sl;
    const st = {}; (t.data || []).forEach(r => st[r.sid] = { name: r.name, date: r.date || '', topic: r.topic || '', hw: r.hw || '', hw_done: !!r.hw_done, phone: r.phone || '' }); studs = st;
    showMsg('');
    /* veri değişmediyse ekranı yeniden çizme (kaydırma yeri ve resimler yerinde kalsın) */
    const sig = JSON.stringify([hours, slots, studs, fees, pays, marks, adj, avatar, brand1, brand2, renk1, renk2, greet, notes.map(n => [n.id, n.body, n.topic, n.grade, n.share, n.file_path, n.link_url, !!n.thumb])]);
    if (sig !== lastSig || !quiet) { lastSig = sig; render(); saveCache(); }
    if (!myCode) ensureCode();
    if (!quiet || Date.now() - (talYukle.t || 0) > 28e4) { talYukle.t = Date.now(); talYukle(); }   /* ders talepleri: sessiz tazelemede beş dakikada bir */
  } catch (err) {
    if (!quiet) showMsg('Program yüklenemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin.');
  } finally { loading = false; if (yine) setTimeout(() => loadAll(quiet), 300); }
}
let sonYuk = 0;   /* öğrenci ekranı ve açık kitaplık en son ne zaman yüklendi */
const refresh = q => uiMode === 'student' ? loadStudent(q) : uiMode === 'public' ? loadPublic() : loadAll(q);
const tazelenir = () => !!me || tokenMode || uiMode === 'public';   /* hesapsız açılan öğrenci bağlantısı ve açık kitaplık da: açık kalan uygulama dünkü dersi göstermesin */
document.addEventListener('visibilitychange', () => { if (document.hidden || !tazelenir() || uiMode !== 'teacher' && Date.now() - sonYuk < 6e4) return; loadAll.r = talYukle.t = 0; refresh(true); });
let tick = 0;
/* gece yarısını açık geçiren ya da ertesi gün arka plandan dönen uygulama yeni güne geçer; yoksa dünün kutusu “Bugün” görünür ve ✓ yanlış haftaya yazılır */
let cizGun = ymd(new Date());
function gunKontrol() {
  const g = ymd(new Date()); if (g === cizGun) return false;
  if (mSel === cizGun.slice(0, 7)) mSel = g.slice(0, 7);
  cizGun = g; if (KT.day !== g) { KT.rounds = 0; KT.day = g; tmSave(); }
  if (uiMode === 'teacher' && !$('appV').hidden) { delete feedYer.tFeed; render(); if (page === 'kos') renderKos(); }
  else if (uiMode === 'student' && stuData && !$('stuV').hidden) { delete feedYer.sFeed; renderStudent(); }
  return true;
}
setInterval(gunKontrol, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) gunKontrol(); });
/* tam gece yarısı dokunulursa: eski günün düğmesi işlem yapmaz, önce ekran yenilenir */
$('todayV').addEventListener('click', e => { if (!gunKontrol()) return; e.preventDefault(); e.stopImmediatePropagation(); toast('Yeni güne geçildi, program yenilendi.'); }, true);
/* öğretmenin ekranı dakikada bir (telefonda yapılan değişiklik bilgisayarda da görünsün), öğrencininki ve herkese açık kitaplık üç dakikada bir tazelenir */
setInterval(() => { tick++; if (uiMode !== 'teacher' && tick % 3) return; if (!document.hidden && tazelenir() && navigator.onLine !== false && !document.querySelector('.scrim.open')) refresh(true); }, 60000);
/* bağlantı durumu: çevrimdışıyken uyar, bağlantı gelince verileri tazele */
function netState() {
  let b = $('offBar');
  if (!b) { b = document.createElement('div'); b.id = 'offBar'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
  const off = navigator.onLine === false, n = queue.filter(benimOp).length;
  b.classList.toggle('wait', !off && n > 0);
  b.textContent = off ? (n ? 'İnternet yok · ' + n + ' değişiklik telefonda bekliyor, bağlanınca kaydedilecek.' : 'İnternet bağlantısı yok. Yaptığınız değişiklikler bağlanınca kaydedilecek.') : n + ' değişiklik kaydediliyor…';
  /* çevrimiçiyken kısa süren kayıtlarda yazı yanıp sönmesin */
  clearTimeout(netState.t); if (off || !n) b.hidden = !off; else if (b.hidden) netState.t = setTimeout(() => { if (queue.some(benimOp)) b.hidden = false; }, 2500);
}
addEventListener('offline', netState);
addEventListener('online', () => { flushBek = 0; netState(); flushQ().then(() => { if (tazelenir()) refresh(true); }); });
netState();

/* ---------- render ---------- */
/* boş pazar: kanepede uyuklayan matematikçi (özgün çizim) */
/* Ali hocanın hesabında kendi karakteriyle (pazar.webp), diğer hesaplarda çizimle */
const OWNER_ID = 'c1a87efe-072a-45b0-b15c-2feb9743ba22';
const sundayRest = () => me && me.id === OWNER_ID
  ? `<figure class="sunRest photo" aria-label="Pazar günü dinlenme"><img src="pazar.webp" width="960" height="540" alt="Kanepede uyuyan Ali hoca, karnında kedi" loading="lazy" decoding="async"><figcaption><b>Bugün Ali hocayı kimse aramasın.</b><span>Pazar: dinlenme denklemi çözülüyor 😴</span><button type="button" class="lnk" data-hours>Pazara ders saati ekle</button></figcaption></figure>`
  : SUNDAY_REST;
const SUNDAY_REST = `<figure class="sunRest" aria-label="Pazar günü dinlenme"><svg viewBox="0 0 320 190" role="img" aria-hidden="true">
  <ellipse cx="160" cy="178" rx="138" ry="7" class="sr-sh"/>
  <rect x="34" y="62" width="252" height="58" rx="22" class="sr-back"/>
  <rect x="30" y="108" width="260" height="46" rx="16" class="sr-sofa"/>
  <rect x="14" y="84" width="40" height="78" rx="18" class="sr-arm"/><rect x="266" y="84" width="40" height="78" rx="18" class="sr-arm"/>
  <rect x="30" y="158" width="10" height="16" rx="3" class="sr-leg"/><rect x="280" y="158" width="10" height="16" rx="3" class="sr-leg"/>
  <g transform="rotate(-8 80 96)"><rect x="40" y="86" width="84" height="24" rx="5" class="sr-book"/><rect x="40" y="105" width="84" height="5" class="sr-pages"/><text x="82" y="101" class="sr-bookt">MATEMATİK</text></g>
  <path d="M112 102 C150 82 220 84 262 96 L264 126 C210 118 150 120 112 128 Z" class="sr-blanket"/>
  <path d="M132 100 l10 22 M162 92 l10 26 M192 90 l10 28 M222 92 l10 28 M248 95 l8 26" class="sr-stripe"/>
  <g class="sr-feet"><rect x="256" y="90" width="22" height="13" rx="6" class="sr-sock"/><rect x="258" y="105" width="22" height="13" rx="6" class="sr-sock"/><text x="267" y="100.5" class="sr-pi">π</text><text x="269" y="115.5" class="sr-pi">π</text></g>
  <circle cx="98" cy="84" r="23" class="sr-face"/>
  <path d="M84 70 q14 -18 30 -4" class="sr-hair"/>
  <path d="M86 84 q5 4 10 0 M102 84 q5 4 10 0" class="sr-eye"/><path d="M93 95 q5 3 10 0" class="sr-eye"/>
  <circle cx="84" cy="91" r="3.5" class="sr-blush"/><circle cx="113" cy="91" r="3.5" class="sr-blush"/>
  <g class="sr-z"><text x="124" y="56">z</text><text x="140" y="40">z</text><text x="158" y="22">Z</text></g>
  <g class="sr-cup"><rect x="292" y="152" width="20" height="20" rx="5" class="sr-mug"/><path d="M312 157 q7 4 0 10" class="sr-handle"/><path class="sr-steam" d="M297 146 q-4 -6 0 -12 q4 -6 0 -12 M306 146 q-4 -6 0 -12 q4 -6 0 -12"/></g
></svg><figcaption><b>Bugün x'i kimse aramasın.</b><span>Pazar: dinlenme denklemi çözülüyor 😴</span><button type="button" class="lnk" data-hours>Pazara ders saati ekle</button></figcaption></figure>`;
/* görünen sayfa hemen, görünmeyenler telefon boştayken ya da o sekme açılınca çizilir: dokunuşlar beklemez */
const kirli = {}; let bosT = 0;
const bosta = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1200 }) : setTimeout(f, 200);
function sayfaCiz(p) { if (!kirli[p]) return; kirli[p] = false; if (p === 'notes') renderNotes(); else renderPay(); }
function sonraCiz(p) { kirli[p] = true; if (page === p && !$('appV').hidden) { sayfaCiz(p); return; } if (!bosT) bosT = bosta(function git() { bosT = 0; const k = Object.keys(kirli).find(x => kirli[x]); if (!k) return; sayfaCiz(k); bosT = bosta(git); }); }
/* adın en uzun sözcüğü yazı boyunun kaç katı yer tutuyor (Poppins ExtraBold harf genişlikleri): yazı kutuya sığacak kadar küçülür (app.css, --w), “Matemati-k” gibi ortadan bölünmez */
const HARF = {}; "19 |24'|30.|31Iİijl|35ıî|37f|39 1|42t|43/|45r|47()|49L|51z|52 7|55E|56F|57sş2|58J-|59+|60T|61Zcç39|62SŞe|63x|64Poö6|65kv8|66Ry05|67B|68abdgğpqâ|69hnuüû4|70Y|71UÜ|73K|74DHX|75V|76ACÇGĞN|79OÖQ|81&|88w|94M".split('|').forEach(x => [...x.slice(2)].forEach(c => { HARF[c] = +x.slice(0, 2) / 100; })); HARF.m = 1.07; HARF.W = 1.08;
const emGen = t => [...t].reduce((a, c) => a + (HARF[c] || (c.codePointAt(0) > 0x2FFF ? 1.35 : .76)), 0), enUzun = ad => (Math.max(1, ...String(ad).split(/\s+/).map(emGen)) * 1.03).toFixed(2);
function render() {
  { const t = (new Date().getDay() + 6) % 7, p = ALL[t][0] + '-'; document.body.classList.toggle('noToday', !Object.keys(slots).some(k => k.startsWith(p))); }
  const q = hide ? '' : $('q').value.trim().toLocaleLowerCase('tr');
  $('q').hidden = hide;
  $('hideB').innerHTML = hide ? '🙉 Öğrenci Bilgilerini Göster' : '🙈 Öğrenci Bilgilerini Gizle';
  $('hideB').setAttribute('aria-pressed', hide ? 'true' : 'false');
  const today = (new Date().getDay() + 6) % 7;
  const any = DAYS.some(x => x[2].length);
  document.querySelector('.bar').hidden = !any;
  let total = 0, full = 0;
  const names = new Set();
  const card = (i, big) => {
    const [d, name, list] = DAYS[i];
    let n = 0;
    const rows = list.map(s => {
      const k = key(d, s), v = slots[k];
      if (!big) { total++; if (v) { full++; names.add(v.name); } }
      if (v) n++;
      const hit = q && v && v.name.toLocaleLowerCase('tr').includes(q);
      const mkS = big && v ? isaretOf(weekDate(i), k) : '';
      const cls = 'slot' + (v ? ' f' : '') + (hit ? ' hit' : '') + (q && !hit ? ' dim' : '') + (mkS === 'done' ? ' done' : mkS === 'cancel' ? ' cancel' : '') + (big && v && !(hide && i !== today) ? ' hm' : '');
      const mkUI = big && v && !(hide && i !== today) ? `<span class="mk"><span role="button" tabindex="0" class="mb ok${mkS === 'done' ? ' sel' : ''}" data-mark="done" aria-label="${selfStu() ? 'Çalıştım' : 'Ders yapıldı'}" title="${selfStu() ? 'Çalıştım' : 'Ders yapıldı'}">✓</span>${studs[sid(v.name)] && studs[sid(v.name)].phone ? `<span role="button" tabindex="0" class="mb tel" data-tel aria-label="${esc(v.name)} telefon" title="Ara">${TELI}</span>` : ''}<span role="button" tabindex="0" class="mb no${mkS === 'cancel' ? ' sel' : ''}" data-mark="cancel" aria-label="${selfStu() ? 'Telafisini yapacağım' : 'Ders iptal edildi'}" title="${selfStu() ? 'Telafisini yapacağım' : 'Ders iptal edildi'}">${selfStu() ? '↻' : '✕'}</span></span>` : '';
      const st = v && studs[sid(v.name)];
      const last = big && v ? `<span class="lb"><span><i><span class="uz">Son işlenen konu</span><span class="ks">Konu</span>${st && st.date ? `<span class="uz"> (${esc(fmtD(st.date))})</span>` : ''}:</i> ${st && st.topic ? esc(st.topic) : '<span class="no">henüz girilmedi</span>'}</span><span><i>Ödev:</i> ${st && st.hw ? esc(st.hw) + (st.hw_done ? ' <b class="hwok">✓ yaptı</b>' : '') : '<span class="no">yok</span>'}</span></span>`
                 : st && (st.topic || st.hw) ? `<span class="last"><i>Son ders${st.date ? ' ' + esc(fmtD(st.date)) : ''}:</i> ${esc(st.topic || '–')}${st.hw ? `<br><i>Ödev:</i> ${esc(st.hw)}` : ''}</span>` : '';
      const nmIn = big && v && !(hide && i !== today);
      const body = v && hide && i !== today ? '<span class="who">Dolu</span>' : v ? `<span class="who">${nmIn ? '' : esc(v.name)}${v.online ? '<span class="on">Online</span>' : ''}${v.note && !nmIn ? `<em>${esc(v.note)}</em>` : ''}${last}</span>`
                     : hide && i !== today ? '<span class="free">Boş</span>' : big ? '<span class="free">Boş +</span>' : `<span class="free">Boş · öğrenci ekle</span>`;
      return `<button type="button" class="${cls}" data-k="${k}" data-d="${i}" data-s="${s[0]}–${s[1]}">${nmIn ? `<span class="t tn"><span class="tc"><b>${s[0]}</b><s>${s[1]}</s>${v.note ? `<em>${esc(v.note)}</em>` : ''}</span><span class="nm" style="--w:${enUzun(v.name)}">${esc(v.name)}</span></span>` : `<span class="t"><b>${s[0]}</b><s>${s[1]}</s></span>`}<span>${body}${mkUI}</span></button>`;
    }).join('');
    const title = name + (big ? `<span class="dt">${esc(fmtD(weekDate(i)))}</span>` : '') + (i === today ? '<span class="tag">Bugün</span>' : '');
    return `<section class="day${i === today ? ' today' : ''}"><div class="dh"><h2>${title}</h2><small>${n}/${list.length}<span class="dl"> dolu</span></small></div>${big ? `<div class="rows2${list.length > 6 ? ' two three' : ' two'}">${rows}</div>` : rows}</section>`;
  };
  DAYS.forEach((x, i) => { if (x[2].length) card(i, false); });
  const abar = `<div class="abar"><button type="button" data-act="hide" aria-pressed="${hide}" aria-label="${hide ? 'Bilgileri göster' : 'Bilgileri gizle'}"><svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button><button type="button" data-act="hours" aria-label="Ders saatlerini düzenle"><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button><button type="button" data-act="share" aria-label="Boş saatlerimi gönder"><svg viewBox="0 0 24 24"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg></button><span class="sp"></span><button type="button" data-act="notif" aria-label="Sabah bildirimi"><svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg></button></div>`;
  const tut = feedTut('tFeed'); cetvelCiz();
  $('todayV').innerHTML = !any
    ? `<div class="rest empty"><h2>Programınız henüz boş</h2><p>Önce ders verdiğiniz günleri ve saatleri ekleyin, sonra her saate öğrencinizi yazın.</p><button type="button" class="btn" data-hours>Ders saatlerini ekle</button></div>`
    : feedHtml(DAYS.map((x, i) => i), i => DAYS[i][1], i => DAYS[i][2].length,
        i => (DAYS[i][2].length ? card(i, true) : `<section class="day${i === today ? ' today' : ''}"><div class="dh"><h2>${DAYS[i][1]}${i === today ? '<span class="tag">Bugün</span>' : ''}</h2><small>ders yok</small></div>${DAYS[i][0] === 'paz' ? sundayRest() : ''}<div class="rest">Bu gün ders yok. <button type="button" class="lnk" data-hours>Saat ekle</button></div></section>`), 'tFeed') + abar;
  feedInit('tFeed'); tut();
  $('sum').innerHTML = `<b class="bh">Bu hafta </b><span>${full}</span> / ${total} saat dolu`;
  $('meter').style.width = (total ? full / total * 100 : 0) + '%';
  $('names').innerHTML = [...names].sort((a, b) => a.localeCompare(b, 'tr')).map(n => `<option value="${esc(n)}">`).join('');
  sonraCiz('notes'); sonraCiz('pay'); if (page === 'home') renderHome();
  requestAnimationFrame(() => { alignCards(); feedSize(PFEED[page] || 'tFeed'); tut(); });
}

/* ---------- gün kaydırma (sosyal medya düzeni) ---------- */
/* Matematik Çantası: her sekmenin kutusunun altında, kaydırınca yerinden oynamayan bir alet (cetvel, terazi, sayı doğrusu, raf); kutu onun kadar kısalır */
const ALET = { tFeed: 'alCet', payFeed: 'alTer', oFeed: 'alDog', nFeed: 'alRaf' };
const aletBoy = id => { const e = ALET[id] && $(ALET[id]); return e && e.offsetParent ? e.offsetHeight + (parseFloat(getComputedStyle(e).marginTop) || 0) : 0; };
const feedPos = {};
const SHORT = { pzt: 'Pzt', sal: 'Sal', car: 'Çar', per: 'Per', cum: 'Cum', cmt: 'Cmt', paz: 'Paz', Pazartesi: 'Pzt', Salı: 'Sal', Çarşamba: 'Çar', Perşembe: 'Per', Cuma: 'Cum', Cumartesi: 'Cmt', Pazar: 'Paz' };
function feedHtml(idx, label, count, body, id) {
  const today = (new Date().getDay() + 6) % 7;
  const order = idx.slice().sort((a, b) => ((a - today + 7) % 7) - ((b - today + 7) % 7));
  return ''
    + `<div class="feed" id="${id}">${order.map(i => `<div class="post" data-day="${i}">${body(i)}</div>`).join('')}</div>`;
}
function feedBars(id) {
  const f = $(id); if (!f) return;
  let b = f.previousElementSibling;
  if (!b || !b.classList.contains('sbars')) { b = document.createElement('div'); b.className = 'sbars'; b.setAttribute('aria-hidden', 'true'); f.parentNode.insertBefore(b, f); }
  const n = [...f.children].length;   /* tek kutuda çizgi yok ama yeri kalır: başlık öteki sekmelerle aynı hizada durur */
  b.innerHTML = n < 2 ? '' : Array.from({ length: n }, () => '<i></i>').join('');
}
const buzz = () => { try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {} };
function feedMark(id, d) {
  feedPos[id] = d; if (id === 'tFeed') cetvelGun();
  const f = $(id), b = f && f.previousElementSibling;
  if (b && b.classList.contains('sbars')) { const ix = [...f.children].findIndex(p => +p.dataset.day === d); [...b.children].forEach((s, i) => s.classList.toggle('on', i <= ix)); }
  document.querySelectorAll(`[data-feed="${id}"] .story`).forEach(b => b.classList.toggle('cur', +b.dataset.go === d));
}
function feedGo(id, d) { const f = $(id), p = document.querySelector(`#${id} .post[data-day="${d}"]`); if (f && p) { if (f._birak) f._birak(); f.scrollTo({ top: p.offsetTop - f.offsetTop, behavior: 'smooth' }); f.scrollIntoView({ behavior: 'smooth', block: 'start' }); } feedMark(id, d); }
/* akışta bakılan kutu; geçiş sürüyorsa gidilen kutu */
function bakilan(f) {
  if (!f || !f.clientHeight) return null; const h = f._hedef && f._hedef(); if (h && h.parentElement === f) return h;
  let p = null, en = 1e9; [...f.children].forEach(c => { const u = Math.abs(c.offsetTop - f.offsetTop - f.scrollTop); if (u < en) { en = u; p = c; } }); return p;
}
/* ekran yeniden çizilirken bakılan gün / sayfa değişmesin: çizmeden önce yeri tutulur, çizdikten sonra geri konur (yer: aynı bölümün anahtarı) */
const feedYer = {};
function feedTut(id, yer) {
  const f = $(id), ayni = feedYer[id] === (yer || ''); feedYer[id] = yer || ''; if (!f || !f.clientHeight || !ayni) return () => {};
  const p = bakilan(f); if (!p) return () => {};
  const g = p.dataset.day, git = () => { const n = $(id), y = n && [...n.children].find(c => c.dataset.day === g); if (!y) return; feedJump(n, y.offsetTop - n.offsetTop); feedMark(id, +g); };
  return () => { git(); requestAnimationFrame(git); };
}
const feedObs = {};
/* sekme kayma animasyonu bitince yan düğmelerin yerini yeniden hesapla */
document.addEventListener('animationend', e => { if (/^pgIn/.test(e.animationName)) placeBars(); });
/* ---------- kutudan kutuya geçiş (gün, raf, öğrenci) ----------
   Parmakla da tekerlekle de hep bir kutu ilerlenir; sondan sonra ilki, ilkten önce sonuncusu gelir. Kaydırma tarayıcıya bırakılmaz: iPhone'da hızlı
   kaydırınca son kutuda takılıyor, geçişten sonra yer değiştiriyordu. Döngü için kopya kutu da tutulmaz: geçiş sürerken ilk kutunun kendisi
   sonuncunun altına yerleştirilir, bitince yerine döner; böylece içi kaydırılmış ya da açılmış bir kutu döngüden sonra başka görünmez. */
function feedJump(f, top) { if (f._birak) f._birak(); const sb0 = f.style.scrollBehavior; f.style.scrollBehavior = 'auto'; f.scrollTop = top; f.style.scrollBehavior = sb0; }
/* sekme açılınca en son bakılan gün / sayfa yerinde olsun: eski tarayıcılar (2022 ve öncesi) gizlenen kutunun yerini kaybedip başka günden açıyordu */
function feedAc(id) {
  const g = feedPos[id], git = () => { feedSize(id); const f = $(id); if (!f || !f.clientHeight || g == null) return; const p = [...f.children].find(c => +c.dataset.day === g), y = p && p.offsetTop - f.offsetTop; if (p && Math.abs(y - f.scrollTop) > 2) { feedJump(f, y); feedMark(id, g); } };
  git(); requestAnimationFrame(git);
}
const LOOPF = ['tFeed', 'payFeed', 'sFeed'];
/* dokunulan yerde, bu yönde (1: ileri, -1: geri) kendi içinde kayabilen bir kutu var mı; varsa önce onun içi kayar */
const icKayar = (el, son, yon) => { for (; el && el !== son; el = el.parentElement) if (el.scrollHeight > el.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(el).overflowY) && (yon > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 2)) return true; return false; };
const yanKayar = (el, son) => { for (; el && el !== son; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true; return false; };
function feedLoop(id) {
  const f = $(id); if (!f || !LOOPF.includes(id) || f.dataset.loop) return; f.dataset.loop = '1';
  let K = [], H = 0, Y = 0, hed = 0, sar = false, an = 0, g = null, el = 0, t = null;   // kutular, boyları, bulunulan yer, gidilen yer (px; döngüde sınırsız sayılır), ilk kutu altta mı, süren geçiş, parmak, son dokunma
  const sira = y => { const n = K.length; return ((Math.round(y / H) % n) + n) % n; };
  /* sınırsız sayılan yeri gerçek yere çevirir; son kutuyla ilk kutunun arasındaysa ilk kutu sonuncunun altına yerleşir */
  const koy = y => { const T = K.length * H, p = ((y % T) + T) % T, s = p > T - H + .5; Y = y; if (s !== sar) { sar = s; K[0].style.transform = s ? `translateY(${T}px)` : ''; } f.scrollTop = p; };
  const birak = () => { if (an) cancelAnimationFrame(an); an = 0; g = null; if (sar && K[0]) K[0].style.transform = ''; sar = false; f.style.scrollSnapType = f.style.scrollBehavior = ''; };
  f._birak = birak; f._hedef = () => an || (g && g.biz) ? K[sira(hed)] : null;
  /* geçişe hazırlan; süren bir geçiş varsa bulunduğu yerden devam edilir (art arda hızlı kaydırınca takılmaz) */
  const hazir = () => { if (an) { cancelAnimationFrame(an); an = 0; return true; } K = [...f.children].filter(p => p.classList.contains('post')); H = f.clientHeight; if (K.length < 2 || !H) return false; Y = f.scrollTop; hed = Math.round(Y / H) * H; f.style.scrollSnapType = 'none'; f.style.scrollBehavior = 'auto'; return true; };
  /* yon kutu ilerle (0: yerine otur); hiz: parmağın bırakıldığı andaki hızı (px/ms), yoksa yumuşak başlayıp biter */
  const git = (yon, hiz) => {
    hed += yon * H; if (yon) feedMark(id, +K[sira(hed)].dataset.day);
    const y0 = Y, yol = hed - y0, ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : hiz == null ? 420 : Math.max(200, Math.min(340, 3 * Math.abs(yol) / Math.max(.1, Math.abs(hiz)))); let t0 = null;
    const adim = z => { if (t0 === null) t0 = z; const u = ms ? Math.min(1, (z - t0) / ms) : 1; if (u >= 1) { koy(hed); birak(); return; } koy(y0 + yol * (hiz != null ? 1 - Math.pow(1 - u, 3) : u < .5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2)); an = requestAnimationFrame(adim); };
    an = requestAnimationFrame(adim);
  };
  f._cevir = yon => { if ((g && g.biz) || !hazir()) return false; git(yon); return true; };
  f.addEventListener('touchstart', e => {
    const p = e.touches[0]; el = Date.now(); if (e.touches.length > 1) { const b = g && g.biz; g = null; if (b) git(0, 1); return; }
    g = { x: p.clientX, y: p.clientY, y0: p.clientY, biz: false, yan: false, iz: [[e.timeStamp, p.clientY]] };
    if (an && hazir()) { g.biz = g.yak = true; g.Y = Y; g.alt = hed - H; g.ust = hed + H; }   // geçiş sürerken dokunuldu: olduğu yerde durur, parmağı izler
  }, { passive: true });
  f.addEventListener('touchmove', e => {
    el = Date.now(); if (!g) return; const p = e.touches[0], dx = p.clientX - g.x, dy = p.clientY - g.y0;
    if (!g.biz && !g.yan) {
      if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;   // dokunma payı: düğmeye basarken parmak titreyebilir
      const yon = dy < 0 ? 1 : -1;
      if (Math.abs(dx) > Math.abs(dy)) { if (yanKayar(e.target, f)) { g = null; return; } g.yan = true; }   // yana kaydırma sekme değiştirir (aşağıda)
      else if (!e.cancelable || icKayar(e.target, f, yon) || e.target === document.activeElement || !hazir()) { g = null; return; }   // önce kutunun içi kayar
      else { const ters = icKayar(e.target, f, -yon); g.biz = true; g.Y = Y; g.y = p.clientY; g.alt = hed - (ters && yon > 0 ? 0 : H); g.ust = hed + (ters && yon < 0 ? 0 : H); }
    }
    if (e.cancelable) e.preventDefault(); if (g.yan) return;
    g.iz.push([e.timeStamp, p.clientY]); if (g.iz.length > 5) g.iz.shift();
    koy(Math.max(g.alt, Math.min(g.ust, g.Y - (p.clientY - g.y))));
  }, { passive: false });
  const kaldir = e => {
    const G = g; g = null; el = 0; if (!G || !G.biz) return;
    const p = e.changedTouches && e.changedTouches[0], son = G.iz[G.iz.length - 1], ilk = G.iz[0], yol = p ? G.y0 - p.clientY : 0, yan = p ? Math.abs(p.clientX - G.x) : 0, d = Y - hed;
    const hiz = e.type === 'touchcancel' || e.timeStamp - son[0] > 90 || son[0] - ilk[0] < 1 ? 0 : (ilk[1] - son[1]) / (son[0] - ilk[0]), yon = Math.sign(yol);
    if (yan > 70 && yan > Math.abs(yol) * 1.6) git(0, 1);   // aslında yana kaydırmış: sekme değişecek
    else if (Math.abs(hiz) > .3 && Math.abs(yol) > 18 && Math.sign(hiz) === yon) git(hed + yon * H >= G.alt && hed + yon * H <= G.ust ? yon : 0, hiz);   // hızlı kaydırma
    else git(Math.abs(d) > H * (G.yak ? .5 : .3) ? Math.sign(d) : 0, .6);   // yavaş çekip bırakma: yakın olana oturur
  };
  f.addEventListener('touchend', kaldir); f.addEventListener('touchcancel', kaldir);
  /* tarayıcı kendisi kaydırdıysa (klavye, ekran okuyucu) iki kutunun arasında kalmasın */
  const otur = () => {
    if (an || !f.clientHeight) return; if (el && Date.now() - el < 3000) { t = setTimeout(otur, 160); return; }   // parmak hâlâ ekranda
    const ae = document.activeElement, h = f.clientHeight; if (ae && ae.tagName === 'INPUT' && f.contains(ae)) return;
    if (Math.abs(f.scrollTop - Math.round(f.scrollTop / h) * h) > 1.5 && hazir()) git(0, .8);
  };
  f.addEventListener('scroll', () => { if (an || (g && g.biz)) return; clearTimeout(t); t = setTimeout(otur, 160); }, { passive: true });
  f.addEventListener('focusout', () => { clearTimeout(t); t = setTimeout(otur, 300); });   // yazı kutusundan çıkınca (yazarken yer değiştirilmez)
  /* bilgisayarda fare tekerleği: her tekerlek hareketi tam bir kutu ilerler (yarım kayıp geri sekme yok); kutunun içi kayabiliyorsa önce içi kayar */
  let acc = 0, lock = false, rel = null;
  f.addEventListener('wheel', e => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? f.clientHeight : 1);
    if (icKayar(e.target, f, dy > 0 ? 1 : -1)) return;
    e.preventDefault();
    clearTimeout(rel); rel = setTimeout(() => { lock = false; acc = 0; }, 200);
    if (lock) return;
    acc += dy; if (Math.abs(acc) < 40) return;
    lock = true; const yon = acc > 0 ? 1 : -1; acc = 0; f._cevir(yon);
  }, { passive: false });
}
/* klavye: ok ve sayfa tuşları da bir kutu ilerletir */
document.addEventListener('keydown', e => {
  const yon = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!yon || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || document.querySelector('.scrim.open, .oyPlay, #tur') || (e.target.closest && e.target.closest('input, textarea, select, [contenteditable], #talV'))) return;
  const f = LOOPF.map($).find(x => x && x.offsetParent); if (!f || !f._cevir) return; const k = f.children[Math.round(f.scrollTop / f.clientHeight)], ic = k && k.querySelector('.day');
  if (ic && icKayar(ic, f, yon)) { ic.scrollBy({ top: yon * ic.clientHeight * (e.key[0] === 'P' ? .85 : .25), behavior: 'smooth' }); e.preventDefault(); return; }
  if (f._cevir(yon)) e.preventDefault();
});
function feedSize(id) {
  const f = $(id); if (!f || !f.offsetParent) return;
  /* klavye açılınca (yazı yazılırken) akışı küçültme: kutu yerinden kaymasın. Tablet döndürüldüyse (en değişir) ya da klavye kapandıysa (boy büyür) yeniden ölçülür */
  const ae = document.activeElement; if (ae && ae.tagName === 'INPUT' && f.contains(ae) && innerWidth === f._en && innerHeight <= f._by) return;
  f._en = innerWidth; f._by = innerHeight;
  const tb = document.querySelector('.tabbar:not([hidden])'), top = f.getBoundingClientRect().top + scrollY;
  /* alttaki sekme çubuğunun kapladığı yükseklik (yüzen çubukta alttaki boşluk dahil; yandaki çubukta 0) */
  const tbH = tb && tb.offsetHeight ? Math.max(0, innerHeight - tb.getBoundingClientRect().top) : 0;
  const boy = Math.floor(Math.max(innerHeight < 560 ? 180 : ALET[id] ? 300 : 360, innerHeight - top - (tbH > innerHeight / 2 ? 0 : tbH) - aletBoy(id) - 10)), ob = boy + '|' + innerWidth + '|' + innerHeight;
  if (f._ob !== ob || f.style.height !== f._oh) {   /* aynı yer için yeniden yazıp düzeni bozma */
    const kac = LOOPF.includes(id) ? [...f.children].indexOf(bakilan(f)) : -1;
    f.style.height = boy + 'px';
    /* sayfa da kaymasın: altta kalan öğeler varsa akışı o kadar kısalt. Gövdenin kendi boyu ölçülür: belgenin kayma boyuna eski Safari'de kutuların
       ekranda görünmeyen içi de katılıyor, açık Kitaplık'ta ve öğrencinin Kitaplık'ında kutu 300 piksele düşüyordu */
    const over = Math.ceil(document.body.getBoundingClientRect().bottom + scrollY - innerHeight);
    if (over > 0) f.style.height = Math.max(innerHeight < 560 ? 160 : 300, f.offsetHeight - over) + 'px';
    f._ob = ob; f._oh = f.style.height;
    if (kac > 0) feedJump(f, kac * f.clientHeight);   /* boy değişince bakılan kutu yerinde kalsın */
  }
  if (id === 'tFeed' || id === 'sFeed') fitPosts(f);
  if (id === 'kFeed' || id === 'skFeed') kOlc();
  if (id === 'hFeed') gunOlc();
  placeBars();
}
/* çok dersli günler: kutu reels sayfasına sığana kadar yazıları küçült */
const fitM = new Map(), satir = (p, i) => ['--lk', '--lo'].forEach((a, j) => { const n = [[1, 1], [2, 1], [2, 2], [3, 3]][i][j]; if (n > 1) p.style.setProperty(a, n); else p.style.removeProperty(a); });
/* iOS 15 ve öncesi yazıyı kutunun genişliğine göre küçültemez: genişlik ders kutusundan ölçülüp verilir (app.css, --sw) */
const KUTUYA = !!(window.CSS && CSS.supports && CSS.supports('width:1cqi'));
const slotGen = p => { if (KUTUYA) return; const s = p.querySelector('.slot .t.tn'), k = s && s.closest('.slot'); if (!k || !k.clientWidth) return; const c = getComputedStyle(k); p.style.setProperty('--sw', Math.floor(k.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)) + 'px'); };
function fitPosts(f) {
  const H = f.clientHeight, W = f.clientWidth, yz = document.fonts ? document.fonts.status : ''; if (!H) return;
  [...f.children].forEach(p => {
    const d = p.querySelector('.day'), im = [H, W, yz, innerWidth, d ? d.innerHTML.replace(/ (sel|done|cancel|hit|dim)\b/g, '') : ''].join('|');
    let l = fitM.get(im);
    if (l == null) {   /* ilk kez görülen içerik: sığana kadar kademe kademe küçült, sonucu hatırla */
      p.classList.remove('d1', 'd2', 'd3', 'd4', 'd5'); satir(p, 0); slotGen(p);
      const over = () => p.scrollHeight > H + 1 || (d && d.scrollHeight > d.clientHeight + 1);
      for (l = 0; l < (innerWidth <= 380 ? 3 : 4) && over();) { p.classList.add('d' + ++l); slotGen(p); }   /* dar telefonda üç sütun yapılmaz: adlar ortadan bölünürdü */
      if (l === 4 && over()) { p.classList.remove('d4'); l = 3; slotGen(p); }   /* üç sütun da yetmiyorsa kutunun içi zaten kayacak: okunaklı iki sütunda kalsın */
      /* kısaltılan konu ve ödev yazısı: kutuda ne kadar yer varsa o kadar satır (3+3, 2+2, 2+1, 1+1) */
      let ls = 0; if (l >= 3) for (ls = 3; ls > 0; ls--) { satir(p, ls); if (!over()) break; }
      satir(p, ls); if (fitM.size > 60) fitM.clear(); fitM.set(im, [l, ls]); return;
    }
    for (let n = 1; n <= 5; n++) p.classList.toggle('d' + n, n <= l[0]);
    satir(p, l[1]); slotGen(p);
  });
}
/* bir öğe o sırada animasyonla kayıyorsa ne kadar kaymış (sekme geçişi, gün cetveli, Kitaplık klasörü) */
const kayma = e => { try { const tr = e ? getComputedStyle(e).transform : 'none'; if (tr && tr !== 'none') { const m = new DOMMatrixReadOnly(tr); return [m.m41, m.m42]; } } catch (x) {} return [0, 0]; };
/* sağdaki düğmeler: yer varsa kutunun hemen sağına */
function placeBars() {
  [['#todayV .abar', 'tFeed'], ['#tAbar', 'nFeed'], ['#pAbar', 'pFeed'], ['#sAbar', 'sNFeed']].forEach(([bs, fid]) => {
    const b = document.querySelector(bs), f = $(fid); if (!b) return;
    let x = null, y = null;
    if (f && f.offsetParent) {
      const fr = f.getBoundingClientRect();
      let cur = null, best = 1e9; [...f.children].forEach(p => { const d = Math.abs(p.getBoundingClientRect().top - fr.top); if (d < best) { best = d; cur = p; } });
      const kart = cur && cur.querySelector('.day'), r0 = (kart || f).getBoundingClientRect();
      /* kutu ya da içindeki kart kayarken (animasyon) ölçülse bile son yerini hesapla: kaymayı çıkar */
      const [fx, ty] = kayma(f), tx = fx + kayma(kart)[0];
      /* kaydırma sırasında oynamasın: kartın, kendi gönderisinin üstüne göre yerini kutunun üstüne ekle (kaydırma miktarından bağımsız) */
      const pr = cur ? cur.getBoundingClientRect() : fr, off = r0.bottom - pr.top;
      const r = { right: r0.right - tx, bottom: fr.top - ty + off, top: fr.top - ty + (r0.top - pr.top), left: r0.left - tx };
      y = Math.round(innerHeight - Math.min(Math.max(r.bottom, fr.top + 260), fr.bottom)) + (innerWidth >= 700 && r.right + 61.5 <= innerWidth ? 0 : 12);
      y = Math.min(Math.max(20, y), innerHeight - 260);
      if (innerWidth >= 700 && r.right + 61.5 <= innerWidth) x = Math.round(r.right + 14);
    }
    b.classList.toggle('side', x !== null); b.style.left = x !== null ? x + 'px' : ''; b.style.bottom = y !== null ? y + 'px' : '';
  });
  /* geniş ekran: ⋯ düğmesi yan düğmelerin hizasında, arama kutusunun yüksekliğinde */
  const m = $('moreB'); if (!m) return;
  const bar = page === 'prog' ? document.querySelector('#todayV .abar') : page === 'notes' ? $('tAbar') : null;
  const sec = PAGES[page] && $(PAGES[page][0]), h1 = sec && sec.querySelector('.phead h1');
  if (innerWidth >= 700 && h1 && h1.offsetParent && !$('appV').hidden) {
    const hr = h1.getBoundingClientRect(), fe = $(PFEED[page]), fr = fe && fe.offsetParent ? fe.getBoundingClientRect() : sec.getBoundingClientRect();
    /* ⋯ her sekmede aynı dikey hizada: yan düğmelerin sütunu (kutunun 14px sağı, 48px genişlik); yer yoksa kutunun sağ köşesi */
    let x; if (bar && bar.classList.contains('side')) { const br = bar.getBoundingClientRect(); x = br.left + br.width / 2 - 23; }
    else { const card = sec.querySelector('.post>.day') || fe; const cr = card && card.offsetParent ? card.getBoundingClientRect() : fr;
      /* sekme kayarken ölçülse de son yeri: kaymayı çıkar */
      const tx = kayma(fe)[0], right = cr.right - tx - (card === fe ? 0 : kayma(card)[0]); x = right + 61.5 <= innerWidth ? right + 14 + 24 - 23 : fr.right - tx - 46; }
    m.classList.add('atbar'); m.style.left = Math.round(x) + 'px'; m.style.top = Math.round(hr.top + hr.height / 2 - 23) + 'px';
  } else if (m.classList.contains('atbar')) { m.classList.remove('atbar'); m.style.left = m.style.top = ''; }
}
addEventListener('resize', () => ['tFeed', 'sFeed', 'nFeed', 'sNFeed', 'pFeed', 'payFeed', 'hFeed', 'kFeed', 'oFeed', 'skFeed', 'soFeed'].forEach(feedSize));
try { document.fonts.ready.then(() => ['tFeed', 'sFeed'].forEach(feedSize)); } catch (e) {}
let pbT = null;
document.addEventListener('scroll', e => { if (e.target && e.target.classList && e.target.classList.contains('feed')) { clearTimeout(pbT); pbT = setTimeout(placeBars, 120); } }, true);
function feedInit(id) {
  { const f = $(id); if (f && f._birak) f._birak(); }
  feedLoop(id); feedBars(id); { const fp = $(id) && $(id).querySelector(':scope > .post'); feedMark(id, fp ? +fp.dataset.day : 0); }
  feedSize(id); requestAnimationFrame(() => feedSize(id));
  const f = $(id); if (!f || !('IntersectionObserver' in window)) return;
  if (feedObs[id]) feedObs[id].disconnect();
  const o = feedObs[id] = new IntersectionObserver(es => { es.forEach(en => { if (en.isIntersecting) feedMark(id, +en.target.dataset.day); }); }, { root: f, threshold: 0.55 });
  [...f.children].forEach(p => o.observe(p));
}
document.addEventListener('click', e => {
  const g = e.target.closest('.story[data-go]'); if (!g) return;
  feedGo(g.parentNode.dataset.feed, +g.dataset.go);
});
/* menü iki sayfa: sık kullanılanlar + Ayarlar */
function mnSayfa(ayar) {
  $('mnA').hidden = ayar; $('mnB').hidden = !ayar; $('mnG').hidden = !ayar; $('mnT').textContent = ayar ? 'Ayarlar' : 'Menü'; $('who').hidden = ayar;
  $('icB').hidden = $('hideB').hidden = noPay(); $('silB').hidden = !!(me && me.id === OWNER_ID); $('sayB').hidden = !kesSahip();
  $('bilB').querySelector('span').textContent = kesSahip() ? 'Gelen Bildirimler' + (sikYeni() ? ` (${sikYeni()} yeni)` : '') : 'Sorun Bildir';
}
/* çark: dokununca çeyrek tur döner */
const carkDon = b => { if (!matchMedia('(prefers-reduced-motion:reduce)').matches) try { b.querySelector('svg').animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(90deg)' }], { duration: 420, easing: 'cubic-bezier(.3,.1,.2,1)' }); } catch (e) {} };
$('moreB').onclick = () => { carkDon($('moreB')); mnSayfa(false); $('menuScrim').classList.add('open'); };
$('ayarB').onclick = () => { mnSayfa(true); $('mnG').focus(); }; $('mnG').onclick = () => { mnSayfa(false); $('ayarB').focus(); };
$('menuX').onclick = () => $('menuScrim').classList.remove('open');
$('sMore').onclick = () => { carkDon($('sMore')); $('sMnScrim').classList.add('open'); };
$('sMnScrim').addEventListener('click', e => { if (e.target === $('sMnScrim') || e.target.closest('#sMnX, .ghost')) $('sMnScrim').classList.remove('open'); });
/* menü #appV'nin dışında olduğundan oradaki dinleyici bu düğmeyi görmez */
$('menuScrim').querySelector('[data-hours]').onclick = () => openHours();
$('menuScrim').addEventListener('click', e => { if (e.target === $('menuScrim') || e.target.closest('.menu .ghost:not(.alt)')) $('menuScrim').classList.remove('open'); });
['tabNotes', 'tabPay', 'tabHome', 'tabOyun'].forEach(t => $(t).addEventListener('click', e => { const a = e.target.closest('.hb [data-act]'); if (!a) return; if (a.dataset.act === 'avatar') $('meLogo').click(); else if (a.dataset.act === 'brand') $('brandBtn').click(); }));
$('todayV').addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act;
  if (act === 'hide') $('hideB').click();
  else if (act === 'hours') openHours();
  else if (act === 'share') $('icB').click();
  else if (act === 'notif') $('notifB').click();
});

/* ---------- sağa/sola kaydırarak sekme değiştirme ---------- */
(() => {
  let sx = 0, sy = 0, ok = false;
  const skip = t => t.closest('#tur, .evP, .cet, .oyPlay, .oyGr, .gchips, .stories, input, textarea, select, .scrim, .sheet, [contenteditable]');
  addEventListener('touchstart', e => {
    if (e.touches.length !== 1 || document.querySelector('.scrim.open')) { ok = false; return; }
    ok = !skip(e.target); sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  addEventListener('touchend', e => {
    if (!ok) return; ok = false;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    const dir = dx < 0 ? 1 : -1;
    if (uiMode === 'teacher' && !$('appV').hidden) {
      /* döngü: son sekmeden sonra ilk sekmeye, ilkten önce sonuncuya */
      if (page === 'kos') { kosGeri(); return; }
      const ks = Object.keys(PAGES).filter(k => k !== 'kos' && (k !== 'pay' || !noPay())), n = (ks.indexOf(page) + dir + ks.length) % ks.length;
      showPage(ks[n]);
    } else if (uiMode === 'student' && !$('stuV').hidden) {
      const ks = Object.keys(SPAGES), n = (ks.indexOf(spage) + dir + ks.length) % ks.length;
      showSPage(ks[n]);
    }
  }, { passive: true });
})();

/* ---------- ders yapıldı / iptal ---------- */
/* ---------- internetsiz çalışma: yazma kuyruğu ---------- */
const saveQ = () => { try { localStorage.setItem(QK, JSON.stringify(queue)); } catch (e) {} };
const isNetErr = e => navigator.onLine === false || /fetch|network|load failed|networkerror|timed? ?out|aborted/i.test(String(e && (e.message || e.details || e)));
const uuid = () => { try { if (crypto.randomUUID) return crypto.randomUUID(); } catch (e) {} const b = new Uint8Array(16); crypto.getRandomValues(b); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128; const x = [...b].map(v => v.toString(16).padStart(2, '0')).join(''); return x.slice(0, 8) + '-' + x.slice(8, 12) + '-' + x.slice(12, 16) + '-' + x.slice(16, 20) + '-' + x.slice(20); };
function runOp(o) {
  const q = sb.from(o.t); let b;
  if (o.a === 'upsert') b = q.upsert(o.row);
  else if (o.a === 'insert') b = q.insert(o.row);
  else { b = q.delete(); Object.keys(o.m).forEach(c => { b = b.eq(c, o.m[c]); }); }
  /* 20 sn'de yanıt gelmezse bağlantı yok sayılır, değişiklik telefonda bekler */
  const ac = window.AbortController && b.abortSignal ? new AbortController() : null; if (ac) b = b.abortSignal(ac.signal);
  let t; const sure = new Promise((_, no) => { t = setTimeout(() => { try { ac && ac.abort(); } catch (e) {} no(new Error('timeout')); }, 20000); });
  return Promise.race([Promise.resolve(b), sure]).finally(() => clearTimeout(t));
}
/* geçici sorun mu (internet, sunucu yoğun, oturum yenileniyor)? Öyleyse değişiklik atılmaz, sonra yeniden denenir */
const geciciErr = r => { const e = r.error, st = +(r.status || (e && e.status) || 0), c = String((e && e.code) || ''); return isNetErr(e) || st === 401 || st === 403 || st === 408 || st === 429 || st >= 500 || /^(42501|57014|53\d{3}|08\d{3}|PGRST00\d|PGRST30\d)$/.test(c) || /jwt/i.test(String(e && e.message)); };
/* Her değişiklik ÖNCE telefona yazılır, sonra sırayla tek tek gönderilir: uygulama kapansa da, internet kopsa da kaybolmaz ve sırası bozulmaz.
   yazN: yazma sayacı; arka planda yüklenen veri bir yazmadan eskiyse kullanılmaz */
let yazN = 0, flushP = null, flushT = 0, flushBek = 0; const bekler = new Map();
function benimOp(o) { return (o.uid || (o.row && o.row.user_id) || (me && me.id)) === (me && me.id); }
const bitir = (o, r) => { const f = bekler.get(o.no); if (f) { bekler.delete(o.no); f(r); } return !!f; };
function dbOp(o) {
  if (!sb || !me) return Promise.resolve({ error: new Error('no client') });
  yazN++; o = Object.assign({}, o, { key: o.t + '|' + o.key, uid: me.id, no: uuid() });
  /* aynı kaydın bekleyen eski hâli yerine yenisi geçer (o an gönderilmekte olana dokunulmaz) */
  if (o.a !== 'insert') queue = queue.filter(x => { const eski = x.key === o.key && benimOp(x) && !x.gid && !(x.a === 'insert' && o.a === 'upsert'); if (eski) bitir(x, { error: null, queued: true }); return !eski; });
  queue.push(o); saveQ(); netState();
  return new Promise(ok => { bekler.set(o.no, ok); flushQ(); });
}
/* kütüphaneye doğrudan yapılan diğer yazmalar için: sayaç işler, yarım yüklenen eski veri üstüne yazmaz */
const yaz = async p => { yazN++; try { return await p; } finally { yazN++; } };
function flushQ() {
  if (!queue.some(benimOp)) return Promise.resolve(true);
  if (!sb || !me) return Promise.resolve(false);
  if (!flushP) flushP = flushRun().finally(() => { flushP = null; netState(); if (queue.some(o => benimOp(o) && bekler.has(o.no))) flushQ(); });
  return flushP;
}
async function flushRun() {
  clearTimeout(flushT); const uid = me.id;
  for (;;) {
    if (!me || me.id !== uid) return false;
    const o = queue.find(benimOp); if (!o) { flushBek = 0; return true; }
    let r;
    if (navigator.onLine === false) r = { error: new Error('network') };
    else { o.gid = true; try { r = await runOp(o); } catch (e) { r = { error: e }; } delete o.gid; }
    if (r.error && o.a === 'insert' && String(r.error.code) === '23505') r = { error: null };   /* önceki denemede ulaşmış */
    /* oturum açıkken 6 kez “yetki yok” denirse bu değişiklik hiç kabul edilmeyecek demektir; arkasındakileri bekletmesin (oturum süresi dolması, 401, buna girmez) */
    let red = false;
    if (r.error && (String(r.status) === '403' || String(r.error.code) === '42501')) { let ot = null; try { ot = (await sb.auth.getSession()).data.session; } catch (e) {} if (ot && ot.user && ot.user.id === uid) { o.red = (o.red || 0) + 1; red = o.red >= 6; } }
    if (r.error && !red && geciciErr(r)) {
      queue.filter(benimOp).forEach(x => bitir(x, { error: null, queued: true })); saveQ();
      flushBek = Math.min(30000, flushBek ? flushBek * 2 : 2000); if (navigator.onLine !== false) flushT = setTimeout(flushQ, flushBek);
      return false;
    }
    const i = queue.indexOf(o); if (i >= 0) queue.splice(i, 1); saveQ(); yazN++;
    if (!bitir(o, r) && r.error) { toast('Bekleyen bir değişiklik kaydedilemedi, liste yenilendi.'); lastSig = ''; }
  }
}
/* öğrencinin o gün, artık dersi olmayan bir saatinde kalmış işaretleri */
const eskiIs = (d, id) => gunIs(d).filter(x => marks[x].sid === id && !(slots[x.slice(11)] && sid(slots[x.slice(11)].name) === id)).sort();
/* yüzlerce işaret her kutu ve her öğrenci için baştan taranmasın diye güne ve öğrenciye göre dizin tutulur; işaret değişince (isN) yenilenir */
let isN = 0; const isDz = {};
function isDizin() {
  if (isDz.o === marks && isDz.n === isN) return isDz; isDz.o = marks; isDz.n = isN; isDz.gun = {}; isDz.ogr = {};
  Object.entries(marks).forEach(e => { const g = e[0].slice(0, 10), k = e[1].sid; (isDz.gun[g] = isDz.gun[g] || []).push(e[0]); (isDz.ogr[k] = isDz.ogr[k] || []).push(e); });
  return isDz;
}
const gunIs = d => isDizin().gun[d] || [], ogrIs = k => isDizin().ogr[k] || [];
/* dersin o günkü işaretinin yeri: kendi saati. Saati sonradan değişen dersin işareti eski saatinde bırakıldıysa (parası alınmış ya da yeni saatinde başka öğrencinin işareti var) orası */
function isaretYeri(d, k) {
  const v = slots[k], y = d + '|' + k; if (!v) return y;
  const id = sid(v.name), m = marks[y]; if (m && m.sid === id) return y;
  if (Object.keys(slots).filter(x => x.slice(0, 3) === k.slice(0, 3) && sid(slots[x].name) === id).length > 1) return y;
  const a = eskiIs(d, id)[0]; return a && (m || markStamp(a) <= sonKesim(id)) ? a : y;
}
/* yalnızca bu öğrencinin işareti gösterilir; saate sonradan başka öğrenci yazıldıysa öncekinin ✓'si ona geçmez */
const isaretOf = (d, k) => { const m = marks[isaretYeri(d, k)]; return m && slots[k] && m.sid === sid(slots[k].name) ? m.status : ''; };
/* işareti olduğu gibi yazar (m yoksa siler); kaydedilemezse eski hâline döner */
async function isaretYaz(key, m) {
  const d = key.slice(0, 10), k = key.slice(11), old = marks[key];
  if (m) marks[key] = m; else delete marks[key]; isN++;
  isaretCiz(); saveCache(); let r;
  try {
    r = m ? await dbOp({ t: 'lesson_marks', a: 'upsert', row: { user_id: me.id, d, k, sid: m.sid, name: m.name, status: m.status, updated_at: new Date().toISOString() }, key })
          : await dbOp({ t: 'lesson_marks', a: 'delete', m: { d, k }, key });
  } catch (e) { r = { error: e }; }
  if (!r.error) return true;
  if (old) marks[key] = old; else delete marks[key]; isN++; isaretCiz(); saveCache(); toast('Kaydedilemedi, internet bağlantınızı kontrol edin.'); return false;
}
/* ✓ / ✕ yalnızca ders kutularının işaretini değiştirir; bütün programı yeniden çizmek telefonda gecikme yapıyordu */
function isaretCiz() {
  document.querySelectorAll('#tFeed .slot.f').forEach(b => {
    const m = isaretOf(weekDate(+b.dataset.d), b.dataset.k); b.classList.toggle('done', m === 'done'); b.classList.toggle('cancel', m === 'cancel');
    b.querySelectorAll('[data-mark]').forEach(x => x.classList.toggle('sel', x.dataset.mark === m));
  });
  cetvelCiz(); sonraCiz('pay'); if (page === 'home') renderHome();
}
async function setMark(k, di, status) {
  const v = slots[k]; if (!v || !sb || !me) return;
  const key = isaretYeri(weekDate(di), k), id = sid(v.name), old = marks[key] || null, baska = !!old && old.sid !== id;
  const isAd = x => selfStu() ? (x === 'done' ? '“çalıştım”' : '“telafi”') : (x === 'done' ? '“ders yapıldı”' : '“ders iptal”');
  if (baska && !confirm(`Bu saatte ${fmtD(key.slice(0, 10))} günü ${old.name} için ${isAd(old.status)} işareti var. Silinip ${v.name} için işaretlensin mi?`)) return;
  const clear = !!old && !baska && old.status === status;
  /* aynı gün eski saatinde ✓ kalmış: ders taşındıysa ikinci kez sayılmasın, gerçekten ikinci dersse sayılsın */
  const a = status === 'done' && !clear && eskiIs(key.slice(0, 10), id).find(x => x !== key && marks[x].status === 'done');
  if (a && !confirm(`${v.name} için ${fmtD(a.slice(0, 10))} günü ${kSaat(a.slice(11))} saatinde zaten ${isAd('done')} işareti var.\n\nBu ikinci bir ders mi? Tamam derseniz ikisi de sayılır.`)) return;
  buzz();
  if (!(await isaretYaz(key, clear ? null : { sid: id, name: v.name, status }))) return;
  const back = async () => { if (await isaretYaz(key, old)) toast('İşaret geri alındı'); };
  if (clear) { toast((old.status === 'done' ? '✓' : selfStu() ? '↻' : '✕') + ' ' + v.name + ' · işaret kaldırıldı', back); return; }
  toast(selfStu() ? (status === 'done' ? '✓ ' + v.name + ' · çalıştım' : '↻ ' + v.name + ' · telafisini yapacağım') : (status === 'done' ? '✓ ' + v.name + ' · ders yapıldı' + (fees[id] && fees[id].pesin && fees[id].per > 0 ? ' · ' + money(fees[id].per) + ' ödendi' : '') : '✕ ' + v.name + ' · ders iptal'), back);
}
const doneOf = k => Math.max(0, monthMarks(k, 'done') + (adj[k + '|' + mSel] || 0));
const monthMarks = (k, st) => ogrIs(k).filter(([key, m]) => key.startsWith(mSel) && m.status === st).length;

/* ---------- slot editor ---------- */
$('appV').addEventListener('click', e => {
  if (e.target.closest('[data-hours]')) { openHours(); return; }
  const tl = e.target.closest('[data-tel]'); if (tl) { const s = tl.closest('.slot'), v = s && slots[s.dataset.k]; if (v) openTel(v.name); return; }
  const mbt = e.target.closest('[data-mark]');
  if (mbt) { const sb2 = mbt.closest('.slot'); if (sb2) setMark(sb2.dataset.k, +sb2.dataset.d, mbt.dataset.mark); return; }
  const b = e.target.closest('.slot'); if (!b) return;
  if (hide && +b.dataset.d !== (new Date().getDay() + 6) % 7) { toast('Bilgiler gizli. Görmek için yandaki göz simgesine dokunun.'); return; }
  if (b.classList.contains('f') && b.querySelector('.mk')) {
    const key = b.dataset.k + '|' + b.dataset.d;
    if (tapT && tapK === key) { clearTimeout(tapT); tapT = null; popCheck(b); if (!b.classList.contains('done')) setMark(b.dataset.k, +b.dataset.d, 'done'); else buzz(); return; }
    clearTimeout(tapT); tapK = key; tapT = setTimeout(() => { tapT = null; openSlot(b); }, 280); return;
  }
  openSlot(b);
});
let tapT = null, tapK = '';
function popCheck(b) {
  const r = b.getBoundingClientRect(), s = document.createElement('div');
  s.className = 'popck'; s.textContent = '✓'; s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
  document.body.appendChild(s); setTimeout(() => s.remove(), 900);
}
function openSlot(b) {
  cur = b.dataset.k; const v = slots[cur];
  $('edT').textContent = DAYS[+b.dataset.d][1]; $('edP').textContent = b.dataset.s;
  $('edN').value = v ? v.name : ''; $('edO').checked = !!(v && v.online); $('edX').value = v ? (v.note || '') : '';
  ['edT2', 'edK', 'edH', 'edD'].forEach(i => { $(i).value = $(i).dataset.ilk = ''; }); delete $('edD').dataset.elle; fillLast(v ? v.name : '');
  $('edC').hidden = !v; $('edE').textContent = '';
  $('scrim').classList.add('open');
  /* imleç yalnızca boş saatte ad kutusuna gider ve kullanıcı bir kutuya dokunduysa elinden alınmaz (yazdığı, öğrencinin adına karışmasın) */
  if (!v) odakla('edN', 'edF'); else { $('edT').tabIndex = -1; $('edT').focus({ preventScroll: true }); }
  showStuCode(v ? v.name : '');
}
const odakla = (id, kap) => setTimeout(() => { const a = document.activeElement; if (!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && $(kap).contains(a))) $(id).focus(); }, 50);
/* öğrencinin son ders günü: bugün ya da en yakın geçmiş ders günü (haftada birkaç dersi olabilir) */
function sonDersGunu(name) {
  const id = sid(name), bug = (new Date().getDay() + 6) % 7; let en = 7;
  Object.keys(slots).forEach(k => { if (sid(slots[k].name) === id) en = Math.min(en, (bug - ALL.findIndex(a => a[0] === k.slice(0, 3)) + 7) % 7); });
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - en % 7); return ymd(d);
}
function fillLast(name) {
  const st = name ? studs[sid(name)] : null;
  { const t = $('edT2'); if (st && st.phone) { t.value = st.phone; t.dataset.ilk = st.phone; } else { if (!name || t.value === t.dataset.ilk) t.value = ''; t.dataset.ilk = ''; } } /* ad değişince önceki öğrencinin numarası yenisine geçmesin; yeni yazılan numara silinmesin */
  /* dokunulmamış kutular öğrencinin bilgisiyle dolar; elle yazılan konu, ödev ve tarih ad düzeltilince silinmez */
  const koy = (i, v) => { const e = $(i); if (e.value.trim() === (e.dataset.ilk || '').trim()) e.value = v; e.dataset.ilk = v; };
  koy('edK', st ? (st.topic || '') : ''); koy('edH', st ? (st.hw || '') : '');
  const D = $('edD'); D.dataset.ilk = st && st.date ? st.date : ''; konuTarih();
}
/* yeni konu ya da ödev yazılınca tarih kendiliğinden son ders gününe gelir; elle seçilen tarihe dokunulmaz */
function konuTarih() {
  const D = $('edD'), ilk = D.dataset.ilk || ''; if (D.dataset.elle) return;
  const ayni = ['edK', 'edH'].every(i => $(i).value.trim() === ($(i).dataset.ilk || '').trim());
  const g = ayni ? '' : sonDersGunu($('edN').value.trim()); D.value = ayni ? (ilk || ymd(new Date())) : ilk > g ? ilk : g;
}
['edK', 'edH'].forEach(i => $(i).addEventListener('input', konuTarih)); $('edD').addEventListener('input', () => { $('edD').dataset.elle = '1'; });
$('edN').addEventListener('change', () => fillLast($('edN').value.trim()));
const close = () => { $('scrim').classList.remove('open'); cur = null; const a = document.activeElement; if (a && $('edF').contains(a)) a.blur(); };
$('edX2').onclick = close;
$('scrim').addEventListener('click', e => { if (e.target === $('scrim')) close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (adBit) { adVazgec(); return; } if (bDon) { closePic(); return; } close(); closeTel(); closeHours(); closePic(); $('bScrim').classList.remove('open'); $('nScrim').classList.remove('open'); $('ntScrim').classList.remove('open'); $('pyScrim').classList.remove('open'); } });

/* telefon: boşsa '', geçersizse null; Türkiye numarası 05XX XXX XX XX, yabancı numara + ile saklanır. Numarayı yalnızca öğretmen görür. */
function telYaz(x) {
  x = String(x || '').trim(); if (!x) return ''; if (/[^\d\s()+.\/-]/.test(x)) return null;
  const arti = /^\s*(\+|00)/.test(x); let d = x.replace(/\D/g, '').replace(/^00/, '');
  if (/^90\d{10}$/.test(d)) d = d.slice(2); else if (/^0[1-9]\d{9}$/.test(d)) d = d.slice(1); else if (arti) return d.length >= 8 && d.length <= 15 && !d.startsWith('90') ? '+' + d : null;
  return /^[2-5]\d{9}$/.test(d) ? `0${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8)}` : null;
}
const telUlus = p => p[0] === '+' ? p.slice(1).replace(/\D/g, '') : '90' + p.replace(/\D/g, '').slice(1);
const TELI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';
function openTel(name) {
  const st = studs[sid(name)], p = st && telYaz(st.phone); if (!p) return; const u = telUlus(p); buzz();
  $('telT').textContent = name; $('telN').textContent = p; $('telC').href = 'tel:+' + u; $('telW').href = 'https://wa.me/' + u; $('telScrim').classList.add('open'); setTimeout(() => $('telC').focus(), 50);
}
const closeTel = () => $('telScrim').classList.remove('open');
$('telX').onclick = closeTel; $('telC').addEventListener('click', closeTel); $('telW').addEventListener('click', closeTel); $('telScrim').addEventListener('click', e => { if (e.target === $('telScrim')) closeTel(); });
async function writeStud(id, val) {
  if (val) studs[id] = val; else delete studs[id];
  saveCache();
  const r = val ? await dbOp({ t: 'students', a: 'upsert', row: { user_id: me.id, sid: id, name: val.name, date: val.date || '', topic: val.topic || '', hw: val.hw || '', hw_done: !!val.hw_done, phone: val.phone || '', updated_at: new Date().toISOString() }, key: id })
                : await dbOp({ t: 'students', a: 'delete', m: { sid: id }, key: id });
  if (!r.error) saveCache();
  return !r.error;
}
async function write(k, val, label) {
  const prev = slots[k] ? { ...slots[k] } : null;
  if (val) slots[k] = val; else delete slots[k];
  render(); saveCache();
  const r = val ? await dbOp({ t: 'slots', a: 'upsert', row: { user_id: me.id, k, name: val.name, online: !!val.online, note: val.note || '', updated_at: new Date().toISOString() }, key: k })
                : await dbOp({ t: 'slots', a: 'delete', m: { k }, key: k });
  if (r.error) { if (prev) slots[k] = prev; else delete slots[k]; render(); saveCache(); showMsg('Kaydedilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.'); return; }
  toast(label, () => write(k, prev, 'Geri alındı'));
}
/* Öğrenci adıyla tanınır (sid). Ad değişince “aynı öğrenci mi?” diye sorulur: aynıysa bütün kayıtları (ders, ödeme, ödev, dosya, bağlantı) sunucuda tek işlemde yeni ada geçer.
   Yeni ad programda dersi olan başka bir öğrencininse sorulmaz, bu saat ona verilir. Dönen: 'ayni', 'baska' ya da '' (vazgeçildi) */
let adBit = null;
function adSor(eski, yeni) {
  const id = sid(yeni), var2 = !!(studs[id] || fees[id] || pays.some(p => p.sid === id) || ogrIs(id).length);
  $('adP').innerHTML = `<b>${esc(eski)}</b> yerine <b>${esc(yeni)}</b> yazdınız.`;
  $('adA').innerHTML = `Dersleri, ödemeleri, ödevi ve bağlantısı <b>${esc(yeni)}</b> adıyla devam eder.` + (var2 ? `<br>Bu adla açılmış kayıt da onunla birleşir. Birleşen kayıtlar geri ayrılamaz.` : '');
  $('adB').innerHTML = `<b>${esc(eski)}</b> adlı öğrencinin kayıtları durur, bu saate <b>${esc(yeni)}</b> yazılır.`;
  $('adE').textContent = ''; adKilit(false); $('adScrim').classList.add('open'); klavOdak($('adEvet'));
  return new Promise(ok => { adBit = v => { adBit = null; $('adScrim').classList.remove('open'); ok(v); }; });
}
function adKilit(v) { ['adEvet', 'adHayir', 'adVaz'].forEach(i => { $(i).disabled = v; }); $('adEvet').textContent = v ? 'Düzeltiliyor…' : 'Evet, Adını Düzelt'; }
const adVazgec = () => { if (adBit && !$('adVaz').disabled) adBit(''); };
/* sunucuda düzeltir, sonra bütün bilgileri yeniden yükler; olmazsa sebebini döndürür */
async function adDuzelt(eski, yeni) {
  const ag = 'Bunun için internet gerekiyor. Bağlantınızı kontrol edip tekrar deneyin.';
  if (!sb || !me || navigator.onLine === false || !(await flushQ())) return ag;
  let r, t; try { r = await Promise.race([yaz(sb.rpc('ogrenci_ad_duzelt', { p_eski: eski, p_yeni: yeni })), new Promise((_, no) => { t = setTimeout(() => no(new Error('timeout')), 20000); })]); } catch (e) { r = { error: e }; } finally { clearTimeout(t); }
  if (r.error) return isNetErr(r.error) ? ag : 'Ad düzeltilemedi, tekrar deneyin.';
  const yok = !!r.data && r.data.neden === 'yok';   /* önceki denemede düzelmiş ama yanıtı gelmemiş olabilir: yeniden yükleyip bakılır */
  if (!yok && !(r.data && r.data.ok)) return 'Bu ad kullanılamıyor, başka bir ad yazın.';
  for (let i = 0; i < 100 && loading; i++) await new Promise(ok => setTimeout(ok, 100));   /* o sırada süren yükleme eski veriyi getiriyordur, bitmesi beklenir */
  lastSig = ''; await loadAll(true); return !yok || (slots[cur] && sid(slots[cur].name) === sid(yeni)) ? '' : 'Öğrenci bulunamadı. Sayfayı yenileyip tekrar deneyin.';
}
$('adHayir').onclick = () => { if (adBit) adBit('baska'); };
$('adVaz').onclick = adVazgec; $('adScrim').addEventListener('click', e => { if (e.target === $('adScrim')) adVazgec(); });
$('adEvet').onclick = async () => {
  const bit = adBit; if (!bit) return; adKilit(true); $('adE').textContent = '';
  const h = await adDuzelt(slots[cur].name, $('edN').value.trim());
  if (adBit !== bit) return; adKilit(false); if (h) $('adE').textContent = h; else bit('ayni');
};
$('edF').addEventListener('submit', async e => {
  e.preventDefault(); if (adBit) return;
  const name = $('edN').value.trim();
  if (!name) { $('edE').textContent = 'Öğrenci adını yazın ya da “Boşalt”a dokunun.'; return; }
  const phone = telYaz($('edT2').value); if (phone === null) { $('edE').textContent = 'Telefon numarasını kontrol edin. Örnek: 05XX XXX XX XX'; $('edT2').focus(); return; }
  const k = cur, id = sid(name), eski = slots[k] && slots[k].name;
  let ayni = false;
  if (eski && sid(eski) !== id && !Object.keys(slots).some(x => x !== k && sid(slots[x].name) === id)) { fillLast(name); const c = await adSor(eski, name); if (!c || cur !== k) return; ayni = c === 'ayni'; }
  const prevS = studs[id] ? { ...studs[id] } : null;
  /* adı düzeltilen öğrencide dokunulmamış kutular boş görünse de eski bilgisi korunur */
  const kutu = (i, v) => ayni && $(i).value.trim() === ($(i).dataset.ilk || '').trim() ? v : $(i).value.trim();
  const topic = kutu('edK', prevS ? prevS.topic : ''), hw = kutu('edH', prevS ? prevS.hw : ''), tel = ayni && $('edT2').value === $('edT2').dataset.ilk ? (prevS ? prevS.phone || '' : '') : phone;
  const date = ayni && !$('edD').dataset.elle ? (prevS && topic === prevS.topic && hw === prevS.hw ? prevS.date : [prevS ? prevS.date : '', sonDersGunu(name)].sort().pop()) : $('edD').value;
  const sv = (topic || hw || tel) ? { name, date: topic || hw ? date : '', topic, hw, phone: tel, hw_done: !!(prevS && prevS.hw === hw && prevS.hw_done) } : null;
  const changed = JSON.stringify(sv && [sv.date, sv.topic, sv.hw, sv.phone || '']) !== JSON.stringify(prevS && [prevS.date, prevS.topic, prevS.hw, prevS.phone || '']);
  const slotV = { name, online: $('edO').checked, note: $('edX').value.trim() }, bu = slots[k];
  close();
  (async () => {
    if (changed) {
      const ok = await writeStud(id, sv); if (!ok) showMsg('Öğrenci bilgisi kaydedilemedi, tekrar deneyin.');
      /* konu geçmişi: öğrenci ekranında "işlenen konular" listesinde görünür */
      if (ok && topic && (!prevS || prevS.topic !== topic || prevS.date !== date)) dbOp({ t: 'topic_log', a: 'insert', row: { id: uuid(), user_id: me.id, sid: id, d: date || ymd(new Date()), topic: topic.slice(0, 300), hw: hw.slice(0, 300) }, key: uuid() });
    }
    if (ayni) {   /* adı sunucuda düzeltildi; “Geri al” yok, adı yeniden yazarak düzeltilir */
      if (bu && (bu.online !== slotV.online || (bu.note || '') !== slotV.note)) await write(k, slotV, name + ' kaydedildi');
      render(); saveCache(); toast('Adı düzeltildi: ' + name); return;
    }
    await write(k, slotV, name + ' kaydedildi');
    if (changed) { const f = undoFn; undoFn = async () => { await writeStud(id, prevS); render(); if (f) f(); }; }
  })();
});
$('edC').onclick = () => { const k = cur, n = slots[k] && slots[k].name; close(); write(k, null, (n || 'Saat') + ' kaldırıldı'); };
$('edN').addEventListener('input', () => $('edE').textContent = ''); $('edT2').addEventListener('input', () => $('edE').textContent = '');
$('q').addEventListener('input', () => { render(); const f = $('tFeed'); if (!f || !$('q').value.trim()) return; const rp = [...f.children], k = rp.findIndex(p => p.querySelector('.slot.hit')); if (k >= 0) feedGo('tFeed', +rp[k].dataset.day); });
$('hideB').onclick = () => { hide = !hide; try { localStorage.setItem('krcHide', hide ? '1' : '0'); } catch (e) {} render(); };

/* pencereler hep en üstten açılır; bir önceki açılışta kaydırılan yerde kalmaz */
document.querySelectorAll('.scrim').forEach(s => { let acikti = false; new MutationObserver(() => { const o = s.classList.contains('open'), h = s.querySelector('.sheet'); if (o && !acikti && h) h.scrollTop = 0; acikti = o; }).observe(s, { attributes: true, attributeFilter: ['class'] }); });

/* ---------- hours editor ---------- */
let draft = null;
const addMin = (t, m) => { if (!TM.test(t)) return '16:00'; const [h, mm] = t.split(':').map(Number); const x = Math.min(h * 60 + mm + m, 23 * 60 + 59); return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
/* programda saati bulunmayan dersler (saat başka cihazdan silinmiş ya da eskiden kopmuş olabilir) */
const kopuk = () => { if (!hours) return []; const v = new Set(); DAYS.forEach(([d, , l]) => l.forEach(r => v.add(key(d, r)))); return Object.keys(slots).filter(k => !v.has(k)).sort(); };
const kSaat = k => k.slice(4, 6) + ':' + k.slice(6, 8);
let hSil = new Set();
/* taslak satırı: [başlangıç, bitiş, dersin bağlı olduğu ilk saat]. Saat değişse de ders bu bağla birlikte taşınır */
function openHours() {
  draft = {}; hSil = new Set(); DAYS.forEach(([d, , l]) => draft[d] = l.map(r => [r[0], r[1], key(d, r)]));
  drawHours(); $('hE').textContent = ''; $('hScrim').classList.add('open');
}
function closeHours() { $('hScrim').classList.remove('open'); }
const hBag = r => r[2] && slots[r[2]] ? slots[r[2]] : null;
function drawHours() {
  const bagli = new Set(Object.values(draft).flat().map(r => r[2]).filter(Boolean)), kp = kopuk().filter(k => !bagli.has(k) && !hSil.has(k));
  $('hDays').innerHTML = ALL.map(([d, n], i) => `<div class="hd" data-d="${d}"><h4>${n}<span>${i === 0 ? '<button type="button" class="lnk" data-copy>Hafta içine uygula</button>' : ''}<button type="button" class="lnk" data-add>+ Saat ekle</button></span></h4>${draft[d].map((r, j) => { const v = hBag(r); return `<div class="hr" data-j="${j}"><input type="time" value="${esc(r[0])}" data-f="0" aria-label="${n} başlangıç"> – <input type="time" value="${esc(r[1])}" data-f="1" aria-label="${n} bitiş"><button type="button" class="x" data-del aria-label="Saati sil">×</button>${v ? `<small>${hide ? 'Ders' : esc(v.name)} kayıtlı</small>` : ''}</div>`; }).join('')}${kp.filter(k => k.slice(0, 3) === d).map(k => `<div class="hr hk" data-kk="${k}"><small>⚠️ ${kSaat(k)} ${hide ? 'Ders' : esc(slots[k].name)}: saati programda yok</small><button type="button" class="lnk" data-kgeri>Saatini Geri Ekle</button><button type="button" class="lnk" data-ksil>Sil</button></div>`).join('')}</div>`).join('');
}
$('hDays').addEventListener('input', e => {
  const t = e.target; if (!t.dataset.f) return;
  draft[t.closest('.hd').dataset.d][+t.closest('.hr').dataset.j][+t.dataset.f] = t.value; $('hE').textContent = '';
});
$('hDays').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.closest('.hd').dataset.d, D = b.dataset; $('hE').textContent = '';
  if ('add' in D) {
    const l = draft[d], last = l[l.length - 1], s = last ? addMin(last[1], 10) : '16:00';
    l.push([s, addMin(s, 50)]); drawHours();
    const ins = $('hDays').querySelectorAll(`.hd[data-d="${d}"] input`); if (ins.length > 1) ins[ins.length - 2].focus();
  } else if ('del' in D) {
    const j = +b.closest('.hr').dataset.j, r = draft[d][j], v = hBag(r);
    if (v && !confirm((hide ? 'Bu saatte ders var' : v.name + ' bu saatte kayıtlı') + '. Saati silerseniz dersi de programdan silinir.\n\nSaati değiştirmek istiyorsanız “Vazgeç” deyip saatin üstüne dokunun; ders yeni saatine taşınır.')) return;
    if (v) hSil.add(r[2]); draft[d].splice(j, 1); drawHours();
  }
  else if ('kgeri' in D) { const k = b.closest('.hk').dataset.kk; draft[d].push([kSaat(k), addMin(kSaat(k), 50), k]); draft[d].sort((x, y) => x[0].localeCompare(y[0])); drawHours(); }
  else if ('ksil' in D) { hSil.add(b.closest('.hk').dataset.kk); drawHours(); }
  else if ('copy' in D) {
    /* pazartesinin saatleri uygulanır; o günlerde öğrencisi olan saatler korunur */
    ['sal', 'car', 'per', 'cum'].forEach(g => {
      const eski = draft[g], out = draft.pzt.map(r => { const e2 = eski.find(x => x[0] === r[0]); return [r[0], r[1], e2 ? e2[2] : undefined]; });
      eski.forEach(x => { if (hBag(x) && !out.some(r => r[2] === x[2])) out.push(x); }); draft[g] = out.sort((x, y) => String(x[0]).localeCompare(String(y[0])));
    }); drawHours();
  }
});
$('hX').onclick = closeHours;
$('hScrim').addEventListener('click', e => { if (e.target === $('hScrim')) closeHours(); });
$('hF').addEventListener('submit', async e => {
  e.preventDefault();
  const out = {}, tasi = {}, E = $('hE');
  for (const [d, n] of ALL) {
    const l = draft[d].filter(r => r[0] || r[1] || hBag(r));
    for (const r of l) {
      if (!TM.test(r[0]) || !TM.test(r[1])) { E.textContent = n + ': saatleri tam olarak yazın (örn. 16:30).'; return; }
      if (r[1] <= r[0]) { E.textContent = n + ' ' + r[0] + ': bitiş saati başlangıçtan sonra olmalı.'; return; }
    }
    const st = l.map(r => r[0]);
    if (new Set(st).size !== st.length) { E.textContent = n + ': aynı başlangıç saati iki kez var.'; return; }
    l.forEach(r => { const y = key(d, r); if (hBag(r) && r[2] !== y) tasi[r[2]] = y; });
    out[d] = l.sort((a, b) => a[0].localeCompare(b[0])).map(r => r[0] + '-' + r[1]);
  }
  /* taşınacağı saatte, saati programda olmayan başka bir öğrencinin eski kaydı varsa sessizce silinmez */
  for (const k of Object.keys(tasi)) { const y = tasi[k], v = slots[y]; if (v && !tasi[y] && !hSil.has(y) && sid(v.name) !== sid(slots[k].name)) { E.textContent = ALL.find(a => a[0] === y.slice(0, 3))[1] + ' ' + kSaat(y) + ' saatinde ' + (hide ? 'başka bir dersin' : v.name + ' için') + ' eski bir kaydı var. Önce o günün altındaki ⚠️ satırından silin ya da geri ekleyin.'; return; } }
  closeHours();
  const ops = [], ts = () => new Date().toISOString(), eskiS = slots, eskiM = marks, yeniS = {}, yeniM = Object.assign({}, marks);
  /* dersler: taşınanlar yeni saatine geçer (karşılıklı yer değiştirme de olur), silinenler gider, gerisi aynen kalır */
  Object.keys(eskiS).forEach(k => { if (!tasi[k] && !hSil.has(k)) yeniS[k] = eskiS[k]; });
  Object.keys(tasi).forEach(k => { yeniS[tasi[k]] = eskiS[k]; });
  /* bu haftanın ✓ / ✕ işaretleri de dersle gider; yoksa ders işaretsiz görünür ve ikinci kez sayılabilir */
  const hafta = weekDate(0), tasM = Object.keys(eskiM).filter(x => x.slice(0, 10) >= hafta && tasi[x.slice(11)] && eskiM[x].sid === sid(eskiS[x.slice(11)].name));
  const yeniK = x => x.slice(0, 11) + tasi[x.slice(11)];
  tasM.forEach(x => { delete yeniM[x]; }); const gidenM = tasM.filter(x => { const y = yeniK(x), m = eskiM[x], c = sonKesim(m.sid); /* ödemesi alınmış ders yeni saatiyle ödenmemiş sayılmasın */ if (yeniM[y] || (markStamp(x) <= c && markStamp(y) > c)) { yeniM[x] = m; return false; } yeniM[y] = m; return true; });
  Object.keys(tasi).forEach(k => { const y = tasi[k], v = eskiS[k]; ops.push({ t: 'slots', a: 'upsert', row: { user_id: me.id, k: y, name: v.name, online: !!v.online, note: v.note || '', updated_at: ts() }, key: y }); });
  gidenM.forEach(x => { const y = yeniK(x), m = eskiM[x]; ops.push({ t: 'lesson_marks', a: 'upsert', row: { user_id: me.id, d: y.slice(0, 10), k: y.slice(11), sid: m.sid, name: m.name, status: m.status, updated_at: ts() }, key: y }); });
  ops.push({ t: 'programs', a: 'upsert', row: { user_id: me.id, hours: out, updated_at: ts() }, key: 'hours' });
  Object.keys(eskiS).forEach(k => { if (!yeniS[k]) ops.push({ t: 'slots', a: 'delete', m: { k }, key: k }); });
  gidenM.forEach(x => { if (!yeniM[x]) ops.push({ t: 'lesson_marks', a: 'delete', m: { d: x.slice(0, 10), k: x.slice(11) }, key: x }); });
  slots = yeniS; marks = yeniM; setHours(out); undoFn = null; render(); saveCache();
  const n = Object.keys(tasi).length, R = await Promise.all(ops.map(dbOp));
  if (R.some(r => r.error)) { showMsg('Ders saatlerinin bir kısmı kaydedilemedi. Program sunucudaki hâliyle yenilendi, kontrol edin.'); lastSig = ''; loadAll(false); }
  else toast('Ders saatleri kaydedildi' + (n ? ' · ' + n + ' ders yeni saatine taşındı' : ''));
});

/* ---------- profile photo ---------- */
function okPic(v) { return typeof v === 'string' && v.length <= 300000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v); }
function applyAvatar() { ['meLogo', 'tbL', 'bFo'].forEach(i => { $(i).style.backgroundImage = avatar ? 'url("' + avatar + '")' : ''; }); document.querySelectorAll('.pav[data-act]').forEach(b => b.style.backgroundImage = avatar ? 'url("' + avatar + '")' : ''); }
function showPrev() { $('pPrev').style.backgroundImage = pDraft ? 'url("' + pDraft + '")' : ''; $('pDel').hidden = !pDraft; }
let bDon = false;   /* fotoğraf penceresi Fotoğrafım ve İsmim'den açıldıysa kapanınca oraya dönülür */
function closePic() { $('pScrim').classList.remove('open'); if (bDon) { bDon = false; $('bScrim').classList.add('open'); } }
$('meLogo').onclick = () => { if (!me) return; pDraft = avatar; showPrev(); $('pE').textContent = ''; $('pScrim').classList.add('open'); };
$('pPick').onclick = () => $('pFile').click();
$('pDel').onclick = () => { pDraft = null; showPrev(); };
$('pX').onclick = closePic;
$('pScrim').addEventListener('click', e => { if (e.target === $('pScrim')) closePic(); });
$('pFile').addEventListener('change', () => {
  const f = $('pFile').files && $('pFile').files[0]; $('pFile').value = '';
  if (!f) return;
  if (!/^image\//.test(f.type)) { $('pE').textContent = 'Lütfen bir fotoğraf seçin.'; return; }
  const url = URL.createObjectURL(f), img = new Image();
  img.onload = () => {
    const S = 320, c = document.createElement('canvas'); c.width = c.height = S;
    const m = Math.min(img.naturalWidth, img.naturalHeight), sx = (img.naturalWidth - m) / 2, sy = (img.naturalHeight - m) / 2;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, S, S); x.drawImage(img, sx, sy, m, m, 0, 0, S, S);
    URL.revokeObjectURL(url);
    let d = c.toDataURL('image/jpeg', 0.85); if (d.length > 280000) d = c.toDataURL('image/jpeg', 0.6);
    pDraft = d; $('pE').textContent = ''; showPrev();
  };
  img.onerror = () => { URL.revokeObjectURL(url); $('pE').textContent = 'Bu fotoğraf açılamadı, başka bir fotoğraf deneyin.'; };
  img.src = url;
});
$('pF').addEventListener('submit', async e => {
  e.preventDefault();
  if (pDraft === avatar) { closePic(); return; }
  if (!sb) { $('pE').textContent = 'İnternete bağlanılamadı, birazdan tekrar deneyin.'; return; }
  $('pSave').disabled = true;
  const yeniF = pDraft, r = await yaz(sb.from('programs').upsert({ user_id: me.id, avatar: yeniF, updated_at: new Date().toISOString() }));
  $('pSave').disabled = false;
  if (r.error) { $('pE').textContent = 'Fotoğraf kaydedilemedi, tekrar deneyin.'; return; }
  avatar = yeniF; applyAvatar(); saveCache(); closePic();
  toast(avatar ? 'Fotoğrafınız kaydedildi' : 'KRC logosuna dönüldü');
});

/* ---------- pages ---------- */
const PAGES = { home: ['tabHome', 'Ana Sayfa'], prog: ['tabProg', 'Ders Programım'], kos: ['tabKos', 'Koş'], oyun: ['tabOyun', 'Oyunlarım'], notes: ['tabNotes', 'Kitaplık'], pay: ['tabPay', 'Ödemeler'] };
/* sayfa görünümünü (gizle/göster ve sınıflar) ayarlar; ölçüm için de kullanılır */
const PFEED = { home: 'hFeed', prog: 'tFeed', notes: 'nFeed', kos: 'kFeed', oyun: 'oFeed', pay: 'payFeed' };
function pageView(p) {
  Object.entries(PAGES).forEach(([k, [id]]) => $(id).hidden = k !== p);
  $('pageT').textContent = p === 'home' ? homeDate() : PAGES[p][1];
  $('appV').classList.toggle('reels', p === 'prog');
  $('appV').classList.toggle('lib', p === 'notes');
  $('appV').classList.toggle('payp', p === 'pay');
  $('appV').classList.toggle('homep', p === 'home' || p === 'kos' || p === 'oyun');
}
/* bütün sekmelerde kutu aynı yükseklikte başlasın: her sayfanın başlık alanı farklı olduğu için en uzun başlığa göre üstten boşluk verilir */
function alignCards() {
  if ($('appV').hidden) return;
  /* başlıkların yüksekliği sabit: ekran boyu, uyarı satırı ya da ilerleme çizgileri değişmedikçe sonuç aynıdır, yeniden ölçülmez (her sekme geçişinde altı sayfayı ölçmek telefonu yavaşlatıyordu) */
  const im = [innerWidth, innerHeight, document.fonts ? document.fonts.status : '', noPay(), $('msg').hidden || $('msg').textContent.length, ...Object.keys(PAGES).map(k => { const c = $(PAGES[k][0]); return [c.style.paddingTop, ...[...c.querySelectorAll('.phead,.sbars')].map(x => x.hidden ? 0 : 1)].join(''); })].join('|');
  if (im === alignCards.im) return;
  /* ölçerken açık sekme hiç gizlenmez (gizlenip açılınca geçiş animasyonu baştan başlıyor, kutu "kıvırıyordu");
     diğer sekmeler aynı anda, ekrana çizilmeden açılıp kendi üstlerine göre ölçülür */
  const cur = page, tops = {}, cls = ['reels', 'lib', 'payp', 'homep'], ac = cls.filter(c => $('appV').classList.contains(c));
  Object.keys(PAGES).forEach(k => {
    if (k === 'pay' && noPay()) return;
    const sec = $(PAGES[k][0]); sec.hidden = false; sec.style.paddingTop = '0px';
    $('appV').classList.remove(...cls); $('appV').classList.add({ prog: 'reels', notes: 'lib', pay: 'payp', home: 'homep', kos: 'homep', oyun: 'homep' }[k]);
    const f = $(PFEED[k]); if (f && f.offsetParent) tops[k] = f.getBoundingClientRect().top - sec.getBoundingClientRect().top;
  });
  $('appV').classList.remove(...cls); ac.forEach(c => $('appV').classList.add(c));
  Object.entries(PAGES).forEach(([k, [id]]) => { if (k !== cur) $(id).hidden = true; });
  const vals = Object.values(tops); if (!vals.length) return;
  const common = Math.max(...vals);
  Object.keys(tops).forEach(k => { $(PAGES[k][0]).style.paddingTop = (k === 'home' ? 0 : Math.round(common - tops[k])) + 'px'; });   /* Ana Sayfa'da kutu yok, başlığı en üstte durur */
  alignCards.im = [innerWidth, innerHeight, document.fonts ? document.fonts.status : '', noPay(), $('msg').hidden || $('msg').textContent.length, ...Object.keys(PAGES).map(k => { const c = $(PAGES[k][0]); return [c.style.paddingTop, ...[...c.querySelectorAll('.phead,.sbars')].map(x => x.hidden ? 0 : 1)].join(''); })].join('|');
}
addEventListener('resize', () => { clearTimeout(alignCards.t); alignCards.t = setTimeout(() => { alignCards(); placeBars(); }, 120); });
function showPage(p) {
  if (!PAGES[p] || (p === 'pay' && noPay())) p = 'prog';
  let slide = 0; { const ks = Object.keys(PAGES), a = ks.indexOf(page), b = ks.indexOf(p); if (a >= 0 && b >= 0 && a !== b && !$('appV').hidden) slide = (b - a + ks.length) % ks.length <= ks.length / 2 ? 48 : -48; }
  /* kayma bitince yan düğmelerin yerini yeniden hesapla (kayarken ölçülen konum yanlış olur) */
  clearTimeout(showPage.t); showPage.t = setTimeout(() => { feedSize(PFEED[p]); placeBars(); requestAnimationFrame(placeBars); if (oyHazir) bosta(oyunOnCiz); }, 340);
  page = p; try { localStorage.setItem('krcPage', p === 'kos' ? 'home' : p); } catch (e) {}
  if (p !== 'home') { EV = null; gunSec = ''; }
  if (p === 'home') renderHome();
  if (p === 'kos') renderKos();
  if (p === 'oyun') renderOyun();
  pageView(p); sayfaCiz(p); alignCards(); placeBars();
  /* yandan kayarak gelme: bölüm göründükten sonra başlatılır, ilk karede de kaymış yerden başlar (kıvırtma yok) */
  if (slide && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const sec = $(PAGES[p][0]); sec.querySelectorAll(':scope :is(.feed,.lhead,.ctitle,.bar,.hTop,.sbars)').forEach(el => { if (!el.offsetParent || !el.animate) return; (el._pgA || { cancel() {} }).cancel(); el._pgA = el.animate([{ transform: 'translateX(' + slide + 'px)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' }); el._pgA.finished.then(placeBars, () => {}); }); }
  /* üst boşluk (hizalama) değişince kutu yüksekliğini de yeniden hesapla: ana sayfa dahil */
  feedAc(PFEED[p]); if (p === 'pay') teraziSalla();
  document.body.classList.add('appOn'); scrollTo(0, 0);
  requestAnimationFrame(placeBars);
  document.querySelectorAll('#tabbar button').forEach(b => b.dataset.page === (p === 'kos' ? 'home' : p) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  scrollTo(0, 0);
}
$('tabbar').addEventListener('click', e => { const b = e.target.closest('button[data-page]'); if (!b) return; /* açık sekmeye tekrar dokununca ekran yeniden çizilip göz kırpmasın */ if (b.dataset.page === page && !$('appV').hidden && document.body.classList.contains('appOn')) return; showPage(b.dataset.page); });
const hiddenBox = () => '<div class="blank">Bilgiler gizli. Görmek için üstteki “Bilgileri göster”e dokunun.</div>';
const sheetClose = id => () => $(id).classList.remove('open');

/* ---------- notes ---------- */
let curNote = null, ntFileSel = null, ntFileGone = false, ntThumb = null;
/* PDF'in ilk sayfasından küçük resim (pdf.js yalnızca gerektiğinde yüklenir) */
const PDFJS = 'lib/pdfjs/';
let pdfjsP = null;
function loadPdfjs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (!pdfjsP) pdfjsP = new Promise((ok, no) => { const s = document.createElement('script'); s.src = PDFJS + 'pdf.min.js'; s.onload = () => { if (window.pdfjsLib) { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; ok(window.pdfjsLib); } else no(new Error('pdfjs')); }; s.onerror = () => { pdfjsP = null; no(new Error('pdfjs')); }; document.head.appendChild(s); });
  return pdfjsP;
}
async function pdfThumb(buf) {
  const lib = await loadPdfjs();
  const doc = await lib.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise;
  try {
    const pg = await doc.getPage(1), v1 = pg.getViewport({ scale: 1 }), sc = 360 / v1.width, vp = pg.getViewport({ scale: sc });
    const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    await pg.render({ canvasContext: x, viewport: vp }).promise;
    let q = 0.72, d = c.toDataURL('image/jpeg', q);
    while (d.length > 190000 && q > 0.3) { q -= 0.15; d = c.toDataURL('image/jpeg', q); }
    return d.length <= 190000 ? d : null;
  } finally { doc.destroy(); }
}
const NCOLS = 'id,body,student,created_at,file_path,file_name,file_size,share,student_sid,grade,topic,link_url,thumb';
const NCOLS_LITE = NCOLS.replace(',thumb', '');
let ntShTouched = false;
const PDF_ICON = '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 14h6M9 17h4"/></svg>';
const fmtDT = v => { const d = new Date(v); return isNaN(d) ? '' : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }); };
const fmtSize = b => !b ? '' : b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB';
const LINK_ICON = '<svg viewBox="0 0 24 24"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>';
const okLink = u => /^https:\/\/[^\s<>"]+$/i.test(String(u || ''));
const gName = g => g ? g + '. sınıf' : 'Genel';
const linkHost = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'Bağlantı'; } };
let libG = 'all', sLibG = 'all';
/* Kitaplık klasör yapısı: kademe › sınıf (YKS'de ders) › tema / konu klasörü.
   Veritabanında yeni alan yok: sınıf "grade"de, klasör "topic"te durur. YKS = 12 + "TYT Matematik / 08 Oran-Orantı". */
const KADEME = [['o', 'Ortaokul'], ['l', 'Lise'], ['y', 'YKS'], ['g', 'Genel']];
const YKS_DERS = ['TYT Matematik', 'TYT-AYT Geometri', 'AYT Matematik', 'YKS Denemeleri'];
const YKS_RE = /^(TYT|AYT|YKS)[\s-]/;
const TEMA_N = 6;
const temas = () => { const a = []; for (let i = 1; i <= TEMA_N; i++) a.push('Tema ' + i); return a; };
const numd = a => a.map((t, i) => (i < 9 ? '0' : '') + (i + 1) + ' ' + t);
const LIB_SKEL = {
  '5': temas().concat(['Yazılılar', 'Denemeler']), '6': temas().concat(['Yazılılar', 'Denemeler']), '7': temas().concat(['Yazılılar', 'Denemeler']),
  '8': numd(['Çarpanlar ve Katlar', 'Üslü İfadeler', 'Kareköklü İfadeler', 'Veri Analizi', 'Olasılık', 'Cebirsel İfadeler ve Özdeşlikler', 'Doğrusal Denklemler', 'Eşitsizlikler', 'Üçgenler', 'Eşlik ve Benzerlik', 'Dönüşüm Geometrisi', 'Geometrik Cisimler']).concat(['Yazılılar', 'LGS Denemeleri']),
  '9': temas().concat(['Yazılılar']), '10': temas().concat(['Yazılılar']), '11': temas().concat(['Yazılılar']),
  '12': numd(['Üstel ve Logaritmik Fonksiyonlar', 'Diziler', 'Trigonometri', 'Dönüşümler', 'Türev', 'İntegral', 'Çemberin Analitik İncelemesi']).concat(['Yazılılar']),
  'TYT Matematik': numd(['Temel Kavramlar ve Sayılar', 'Bölme-Bölünebilme-EBOB-EKOK', 'Rasyonel Sayılar', 'Denklem ve Eşitsizlikler', 'Mutlak Değer', 'Üslü ve Köklü Sayılar', 'Çarpanlara Ayırma', 'Oran-Orantı', 'Problemler', 'Veri ve Grafik', 'Mantık', 'Kümeler', 'Fonksiyonlar', 'Polinomlar', 'İkinci Dereceden Denklemler', 'Sayma ve Olasılık']),
  'TYT-AYT Geometri': numd(['Doğruda ve Üçgende Açılar', 'Özel Üçgenler', 'Üçgende Yardımcı Doğrular', 'Benzerlik', 'Üçgende Alan', 'Çokgenler ve Dörtgenler', 'Çember ve Daire', 'Katı Cisimler', 'Analitik Geometri', 'Dönüşümler']),
  'AYT Matematik': numd(['Polinomlar ve Parabol', 'Eşitsizlikler', 'Trigonometri', 'Logaritma', 'Diziler', 'Limit ve Süreklilik', 'Türev', 'İntegral']),
  'YKS Denemeleri': []
};
const subsOf = k => k === 'o' ? ['5', '6', '7', '8'] : k === 'l' ? ['9', '10', '11', '12'] : k === 'y' ? YKS_DERS : [''];
const subName = (k, s) => k === 'y' ? s : k === 'g' ? 'Genel' : gName(+s) + (s === '8' ? ' · LGS' : '');
function libPath(n) {
  const g = +n.grade || 0, t = String(n.topic || '').trim();
  if (!g) return { k: 'g', s: '', f: t };
  if (g === 12 && YKS_RE.test(t)) { const i = t.indexOf(' / '); return { k: 'y', s: i < 0 ? t : t.slice(0, i), f: i < 0 ? '' : t.slice(i + 3) }; }
  return { k: g <= 8 ? 'o' : 'l', s: String(g), f: t };
}
/* bir klasörün veritabanındaki karşılığı: grade + topic */
const fDb = (k, s, f) => k === 'y' ? { g: 12, t: s + (f ? ' / ' + f : '') } : k === 'g' ? { g: 0, t: f } : { g: +s, t: f };
const slotKey = f => { let m = /^Tema (\d+)/.exec(f); if (m) return 'T' + (+m[1]); m = /^(\d+) /.exec(f); if (m) return 'N' + (+m[1]); return 'x' + f.toLocaleLowerCase('tr'); };
function fOrder(s, f) {
  if (!f) return 99999;
  let m = /^Tema (\d+)/.exec(f); if (m) return +m[1];
  const sk = LIB_SKEL[s] || [], i = sk.indexOf(f); if (i >= 0) return 1000 + i;
  m = /^(\d+) /.exec(f); if (m) return 1000 + (+m[1]) - 1;
  const j = sk.map(slotKey).indexOf(slotKey(f)); if (j >= 0) return 1000 + j;
  return 50000;
}
const LNK = 'krcLibNames';
const libNames = () => { try { return JSON.parse(localStorage.getItem(LNK) || '{}') || {}; } catch (e) { return {}; } };
/* list → { k: { s: { f: [notlar] } } }; skel: boş klasörleri de ekle (öğretmen görünümü) */
function libTree(list, skel) {
  const T = {};
  const put = (k, s, f) => { T[k] = T[k] || {}; T[k][s] = T[k][s] || {}; T[k][s][f] = T[k][s][f] || []; return T[k][s][f]; };
  list.forEach(n => { const p = libPath(n); put(p.k, p.s, p.f).push(n); });
  if (skel) {
    const ren = libNames();
    KADEME.forEach(x => subsOf(x[0]).forEach(s => {
      put(x[0], s, '').length; if (!T[x[0]][s][''].length) delete T[x[0]][s][''];
      const used = Object.keys(T[x[0]][s]).map(slotKey);
      (LIB_SKEL[s] || []).forEach(f0 => { const d = fDb(x[0], s, f0), f = ren[d.g + '|' + d.t] ? libPath({ grade: d.g, topic: ren[d.g + '|' + d.t] }).f : f0; if (used.indexOf(slotKey(f)) < 0) { put(x[0], s, f); used.push(slotKey(f)); } });
    }));
  }
  return T;
}
const cntOf = o => Array.isArray(o) ? o.length : Object.keys(o).reduce((a, k) => a + cntOf(o[k]), 0);
const subKeys = (k, o) => subsOf(k).filter(s => o[s]).concat(Object.keys(o).filter(s => subsOf(k).indexOf(s) < 0).sort((a, b) => a.localeCompare(b, 'tr')));
const fKeys = (s, o) => Object.keys(o).sort((a, b) => (fOrder(s, a) - fOrder(s, b)) || a.localeCompare(b, 'tr', { numeric: true }));
const scopeOf = cur => { if (!cur || cur === 'all') return { k: '', s: null }; const i = cur.indexOf('|'); return i < 0 ? { k: cur, s: null } : { k: cur.slice(0, i), s: cur.slice(i + 1) }; };
/* seçili kademe/sınıf listede yoksa "Tümü"ne dön */
function libFix(list, cur, skel) {
  if (cur === 'all' || skel) return cur;
  const c = scopeOf(cur), P = list.map(libPath);
  if (c.s !== null && P.some(p => p.k === c.k && p.s === c.s)) return cur;
  return P.some(p => p.k === c.k) ? c.k : 'all';
}
/* opt: { skel: boş klasörleri göster, edit: klasör adı düzenlenebilir, open: hepsini açık göster (arama) } */
function libGroups(list, cur, card, opt) {
  opt = opt || {};
  const T = libTree(list, opt.skel), c = scopeOf(cur), op = opt.open ? ' open' : '';
  /* renkli kutu: sınıf klasöründe büyük sınıf sayısı (YKS'de TYT/AYT), konu klasöründe yalnız ad */
  const sum = (title, ic, extra) => `<summary>${ic ? `<span class="fic" aria-hidden="true">${esc(ic)}</span>` : ''}<span class="fnm">${esc(title)}</span>${extra || ''}</summary>`;
  const folder = (k, s, f, items, solo) => {
    if (!f && solo) return '<div class="ngrid">' + items.map(card).join('') + '</div>';
    const d = fDb(k, s, f);
    const rn = opt.edit && f ? `<button type="button" class="rn" data-rg="${d.g}" data-rt="${esc(d.t)}" aria-label="Klasör adını düzenle">✎</button>` : '';
    const body = items.length ? '<div class="ngrid">' + items.map(card).join('') + '</div>' : '<div class="gEmpty">Bu klasör boş.</div>';
    return `<details class="grp lv2"${op || (solo && items.length) ? ' open' : ''}>${sum(f || 'Diğer', '', rn)}<div class="gl">${body}</div></details>`;
  };
  const folders = (k, s) => { const o = T[k][s], fs = fKeys(s, o), solo = fs.length === 1; return fs.length ? '<div class="fgrid">' + fs.map(f => folder(k, s, f, o[f], solo)).join('') + '</div>' : '<div class="gEmpty">Bu klasör boş.</div>'; };
  const subs = k => '<div class="fgrid">' + subKeys(k, T[k]).map(s => k === 'g' ? folders(k, s) : `<details class="grp lv1" data-sub="${esc(s)}" ${op}><summary><span class="fnm">${esc(subName(k, s))}</span></summary><div class="gl">${folders(k, s)}</div></details>`).join('') + '</div>';
  const none = '<div class="blank">Bu bölümde henüz dosya yok.</div>';
  if (c.k && !T[c.k]) return none;
  if (c.k && c.s !== null) return T[c.k][c.s] ? folders(c.k, c.s) : none;
  if (c.k) return subs(c.k) || none;
  return '<div class="fgrid">' + KADEME.filter(x => T[x[0]]).map(x => `<details class="grp lv0 k-${x[0]}"${op}>${sum(x[1], SEC_IC[x[0]] || '📁')}<div class="gl">${subs(x[0])}</div></details>`).join('') + '</div>';
}
const SEC_IC = { yaz: '📝', o: '📐', l: '📘', y: '🎯', sv: '🔖' };
const SVK = 'krcSaved';
const savedIds = () => { try { return JSON.parse(localStorage.getItem(SVK) || '[]') || []; } catch (e) { return []; } };
const isSaved = id => savedIds().indexOf(id) >= 0;
const libCtx = {};
const svBody = (list, card) => { const s = list.filter(n => isSaved(n.id)); return s.length ? '<div class="ngrid">' + s.map(card).join('') + '</div>' : '<div class="blank">Henüz kaydettiğiniz dosya yok. Bir dosya seçip sağdaki kaydet düğmesine dokunarak buraya ekleyebilirsiniz.</div>'; };
function toggleSave(id) {
  const s = savedIds(), i = s.indexOf(id); if (i >= 0) s.splice(i, 1); else s.push(id);
  try { localStorage.setItem(SVK, JSON.stringify(s)); } catch (e) {}
  buzz(); const on = i < 0;
  document.querySelectorAll(`.bm[data-save="${id}"]`).forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  Object.keys(libCtx).forEach(fid => { const c = libCtx[fid], el = document.querySelector(`#${fid} .svl`); if (el) el.innerHTML = svBody(c.list, c.card); });
  toast(on ? '🔖 Kaydedilenlere eklendi' : 'Kaydedilenlerden çıkarıldı');
}
document.addEventListener('click', e => { const b = e.target.closest('[data-save]'); if (b) { e.stopPropagation(); toggleSave(b.dataset.save); } }, true);
/* Kitaplık: sade sınıf düğmeleri; dokununca o klasör açılır, “‹ Geri” ya da telefonun geri tuşu sınıflara döndürür.
   libAc: hangi klasör açık ('' sınıflar, 'yaz', 'sv', 'g' ya da 'o|7' gibi bölüm|sınıf) */
const libAc = {};
/* ekran değişince klavyeyle gezenin yeri kaybolmasın; parmakla dokunana odak çerçevesi gösterilmez */
let klav = false; addEventListener('keydown', () => { klav = true; }, true); addEventListener('pointerdown', () => { klav = false; }, true);
const klavOdak = e => { if (klav && e) e.focus({ preventScroll: true }); };
const KLD = { 'TYT Matematik': ['TYT', 'Mat<span>ematik</span>'], 'TYT-AYT Geometri': ['GEO', 'TYT · AYT'], 'AYT Matematik': ['AYT', 'Mat<span>ematik</span>'], 'YKS Denemeleri': ['YKS', 'Deneme'] };
const klAd = (k, x) => subName(k, x).replace('sınıf', 'Sınıf');
function klIc(id) {
  const { list, card, opt } = libCtx[id], ac = libAc[id] || '', bos = t => `<div class="blank">${t}</div>`, izgara = l => '<div class="ngrid">' + l.map(card).join('') + '</div>';
  /* sınıfı seçilmeden yüklenen ya da düğmesi olmayan bir sınıfa kayıtlı dosyalar: varsa “Genel” klasörü olur (yoksa hiçbir yerde görünmezlerdi) */
  const gl = list.filter(n => { const p = libPath(n); return !isYaz(n) && (p.k === 'g' || !subsOf(p.k).includes(p.s)); });
  let body, ad = 'Bölümler';
  if (!ac) {
    const b = (k, ic, t) => `<button type="button" class="kl" data-kl="${esc(k)}" aria-label="${esc(t)}">${ic}</button>`, uz = (k, i, t) => b(k, `<i aria-hidden="true">${i}</i><b>${t}</b>`, t);
    const bl = (t, ic, c) => `<div class="klB"><h3>${t}</h3><div class="klG${c || ''}">${ic}</div></div>`;
    body = `<div class="klS"><div class="klB"><div class="klG uz${gl.length ? ' uc' : ''}">${uz('yaz', '📝', 'Yazılıya Hazırlık')}${uz('sv', '🔖', 'Kaydedilenler')}${gl.length ? uz('g', '📁', 'Genel') : ''}</div></div>`
      + KADEME.slice(0, 3).map(([k, t]) => bl(t, subsOf(k).map(x => { const d = KLD[x] || [x, x === '8' ? 'LGS' : 'Sınıf']; return b(k + '|' + x, `<b>${d[0]}</b><small>${d[1]}</small>`, klAd(k, x)); }).join(''))).join('') + '</div>';
  } else if (ac === 'sv') { ad = 'Kaydedilenler'; body = '<div class="svl">' + svBody(list, card) + '</div>'; }
  else if (ac === 'g') { ad = 'Genel'; body = gl.length ? izgara(gl) : bos('Henüz dosya yok.'); }
  else if (ac === 'yaz') {
    ad = 'Yazılıya Hazırlık'; const dl = list.filter(isYaz), yl = list.filter(n => !isYaz(n) && /yazılı/i.test(libPath(n).f));
    body = (dl.length ? izgara(dl) : '') + (yl.length ? libGroups(yl, 'all', card, { edit: opt.edit, open: true }) : '') + (dl.length || yl.length ? '' : bos('Henüz yazılıya hazırlık dosyası yok.'));
  } else {   /* sınıfın dosyaları konu klasörü olmadan, konu sırasıyla */
    const c = scopeOf(ac), fs = (libTree(list, false)[c.k] || {})[c.s] || {}, all = fKeys(c.s, fs).reduce((a, f) => a.concat(fs[f]), []);
    ad = klAd(c.k, c.s); body = all.length ? izgara(all) : bos('Henüz dosya yok.' + (opt.edit ? '<br>Üstteki + ile ekleyebilirsiniz.' : ''));
  }
  const bas = ac ? `<div class="dh"><button type="button" class="gerB" data-klgeri aria-label="Sınıflara dön">‹ Geri</button><h2>${esc(ad)}</h2></div>` : `<h2 class="gzl">${ad}</h2>`;
  return `<div class="post" data-day="0"><section class="day lpage ${ac ? 'k-ic' : 'k-home'}" data-ac="${esc(ac)}">${bas}${body}</section>${opt.poster ? opt.poster(ad, 'Kitaplık') : ''}</div>`;
}
function libPager(list, card, opt, id) { libCtx[id] = { list, card, opt: opt || {} }; return `<div class="feed" id="${id}">${klIc(id)}</div>`; }
function klGit(id, k, geri) {
  const f = $(id), once = libAc[id] || ''; if (!f || !libCtx[id] || once === k) return;
  libAc[id] = k; delete feedYer[id]; f.innerHTML = klIc(id); feedInit(id);
  if (!geri) try { history.pushState({ kl: id, k }, ''); } catch (e) {}
  const d = f.querySelector('.day'), h = k ? f.querySelector('[data-klgeri]') : [...f.querySelectorAll('.kl')].find(b => b.dataset.kl === once);
  if (d && d.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) d.animate([{ transform: `translateX(${k ? 32 : -32}px)`, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
  klavOdak(h);
}
document.addEventListener('click', e => {
  const t = e.target.closest('.kl[data-kl],[data-klgeri]'), f = t && t.closest('.feed'); if (!f) return; e.stopPropagation(); buzz();
  if (t.dataset.kl) klGit(f.id, t.dataset.kl); else if (history.state && history.state.kl === f.id) history.back(); else klGit(f.id, '', true);
}, true);
/* telefonun geri tuşu: açık klasörü kapatır; Kitaplık'ta bir şey değiştiyse true döner */
function klPop() {
  const h = history.state || {}, id = ['nFeed', 'sNFeed', 'pFeed'].find(i => $(i) && $(i).offsetParent && libAc[i]); if (h.kl) { klGit(h.kl, h.k || '', true); return true; }
  if (!id) return false; klGit(id, '', true); return true;
}
addEventListener('popstate', () => { if (!isPub() && !TAL && !document.querySelector('.oyPlay')) { if (klPop()) return; if (page === 'kos' && !(history.state && history.state.kos) && uiMode === 'teacher' && !$('appV').hidden) showPage('home'); } });
try { if (history.state && (history.state.kl || history.state.kos)) history.replaceState(null, ''); } catch (e) {}   /* sayfa yenilendi: açık klasör kalmadı */

/* sağdaki kaydet/indir/paylaş/düzenle düğmeleri yalnız ekranda dosya varken görünür; klasörlere bakarken gizlenir */
const ABAR = [['notesL', 'tAbar'], ['sFiles', 'sAbar'], ['pubL', 'pAbar']];
function abarGor() {
  ABAR.forEach(([l, b]) => { const L = $(l), B = $(b); if (!L || !B || !L.offsetParent) return; const f = L.querySelector('.feed'), k = (f || L).getBoundingClientRect(); const var1 = [...L.querySelectorAll('.ncard')].some(e => { if (e.closest('details:not([open])')) return false; const r = e.getBoundingClientRect(); return r.height > 4 && r.bottom > k.top + 20 && r.top < Math.min(k.bottom, innerHeight) - 20; }); B.classList.toggle('gizli', !var1); B.inert = !var1; });
}
{ let z = 0; const son = () => { clearTimeout(z); z = setTimeout(abarGor, 90); }; document.addEventListener('scroll', son, true); document.addEventListener('toggle', son, true); document.addEventListener('click', son, true); document.addEventListener('input', son, true); addEventListener('resize', son); if ('MutationObserver' in window) ABAR.forEach(([l]) => { const e = $(l); if (e) new MutationObserver(son).observe(e, { childList: true, subtree: true }); }); }

/* yükleme formu: seçili sınıfın klasörleri */
const YAZ = 'Yazılıya Hazırlık';
const SKEL = '<div class="skel" role="status" aria-label="Yükleniyor"><i class="sk1"></i><div class="sk2"><i></i><i></i><i></i><i></i></div><i class="sk3"></i></div>';
const isYaz = n => !(+n.grade) && String(n.topic || '').trim() === YAZ;
function fillFolders(gv, sel) {
  const yz = gv === 'yaz'; $('ntFoL').hidden = $('ntFo').hidden = yz;
  if (yz) { $('ntFo').innerHTML = `<option value="${YAZ}">${YAZ}</option>`; $('ntFo').value = YAZ; ntNewShow(); return; }
  const k = gv === 'y' ? 'y' : gv ? (+gv <= 8 ? 'o' : 'l') : 'g', T = libTree(notes, true);
  const opt = (v, label) => `<option value="${esc(v)}">${esc(label)}</option>`;
  let h = '';
  if (k === 'y') YKS_DERS.forEach(d => { const o = (T.y && T.y[d]) || {}; h += `<optgroup label="${esc(d)}">${opt(d, d + ' (klasörsüz)')}${fKeys(d, o).filter(Boolean).map(f => opt(d + ' / ' + f, f)).join('')}${opt('new|' + d, '+ Yeni klasör…')}</optgroup>`; });
  else { const s = k === 'g' ? '' : gv, o = (T[k] && T[k][s]) || {}; h = opt('', 'Klasörsüz') + fKeys(s, o).filter(Boolean).map(f => opt(f, f)).join('') + opt('new|', '+ Yeni klasör…'); }
  $('ntFo').innerHTML = h;
  if (sel != null && ![].slice.call($('ntFo').options).some(o => o.value === sel)) $('ntFo').insertAdjacentHTML('afterbegin', opt(sel, (k === 'y' ? sel.replace(/^[^/]*\/ /, '') : sel) || 'Klasörsüz'));
  $('ntFo').value = sel != null ? sel : (k === 'y' ? 'TYT Matematik' : '');
  ntNewShow();
}
function ntNewShow() { const nw = $('ntFo').value.indexOf('new|') === 0; $('ntNew').hidden = !nw; if (!nw) $('ntTp').value = ''; }
async function renameFolder(g, t) {
  const i = g === 12 && YKS_RE.test(t) ? t.indexOf(' / ') : -1, pre = i < 0 ? '' : t.slice(0, i + 3), f = t.slice(pre.length);
  const m = /^(Tema \d+|\d+)(?:(?: · | )(.*))?$/.exec(f), keep = m ? m[1] : '', rest = m ? (m[2] || '') : f;
  const name = window.prompt(keep ? `“${keep}” kısmı sırayı korumak için kalır. Klasörün adı:` : 'Klasörün yeni adı:', rest);
  if (name == null) return;
  const nn = name.trim().replace(/\s+/g, ' ').replace(/ \/ /g, ' - ').slice(0, 70);
  const nf = keep ? keep + (nn ? (/^Tema/.test(keep) ? ' · ' : ' ') + nn : '') : nn;
  if (!nf) { toast('Klasör adı boş olamaz.'); return; }
  const nt = pre + nf;
  if (nt === t) return;
  const own = notes.filter(n => (+n.grade || 0) === g && String(n.topic || '').trim() === t), ids = own.map(n => n.id), ren = libNames();
  if (own.length) {
    if (!sb) { toast('İnternete bağlanılamadı, birazdan tekrar deneyin.'); return; }
    const r = await yaz(sb.from('notes').update({ topic: nt, updated_at: new Date().toISOString() }).in('id', ids));
    if (r.error) { toast('Klasör adı değiştirilemedi, tekrar deneyin.'); return; }
    notes = notes.map(n => ids.indexOf(n.id) >= 0 ? Object.assign({}, n, { topic: nt }) : n);
    saveCache();
  }
  Object.keys(ren).forEach(o => { if (ren[o] === t) ren[o] = nt; });
  const sk = libPath({ grade: g, topic: t }), base = (LIB_SKEL[sk.s] || []).filter(x => slotKey(x) === slotKey(sk.f))[0];
  if (base) { const d = fDb(sk.k, sk.s, base); ren[d.g + '|' + d.t] = nt; }
  try { localStorage.setItem(LNK, JSON.stringify(ren)); } catch (e) {}
  renderNotes(); toast('Klasör adı değişti');
}
const fileBtns = (n, attr, ov) => (n.file_path ? '<div class="tw">' + (okThumb(n.thumb) ? `<button type="button" class="fthumb" ${attr}="${esc(n.id)}" aria-label="Dosyayı aç"><img src="${esc(n.thumb)}" alt="" loading="lazy"></button>` : `<button type="button" class="fthumb ph" ${attr}="${esc(n.id)}" aria-label="Dosyayı aç">${PDF_ICON}</button>`) + (ov || '') + '</div>' : '') + (n.file_path ? `<button type="button" class="fbtn" ${attr}="${esc(n.id)}">${PDF_ICON}<span>${esc(n.file_name || 'Dosya.pdf')} <small>${esc(fmtSize(n.file_size))}</small></span></button>` : '')
  + (okLink(n.link_url) ? `<a class="fbtn lnkb" href="${esc(n.link_url)}" target="_blank" rel="noopener">${LINK_ICON}<span>${esc(n.body && !n.file_path ? n.body.split('\n')[0].slice(0, 60) : 'Bağlantıyı aç')} <small>${esc(linkHost(n.link_url))}</small></span></a>` : '');
/* başka öğretmenlerin herkese açık paylaştığı dosyalar (ör. KRC Matematik'in yazılıya hazırlık PDF'leri): misafir hesapların kitaplığında salt okunur görünür */
let pubNotes = [];
const libAll = () => pubNotes.length ? notes.concat(pubNotes.filter(p => !notes.some(n => n.id === p.id))) : notes;
async function loadPubNotes() {
  if (!sb) return;
  /* e-postayla kaydolmuş öğretmenler kendi dosyalarını paylaşır: onların kitaplığına başkalarının dosyaları eklenmez (misafirler, öğrenciler ve veliler görür) */
  if (!isAnon() && !noPay()) { if (pubNotes.length) { pubNotes = []; try { renderNotes(); if (page === 'home') renderHome(); } catch (e) {} } return; }
  if (loadPubNotes.u === me.id && Date.now() - loadPubNotes.t < 6e5) return;   /* on dakikada bir yeter */
  let r; try { r = await sb.rpc('acik_kitaplik'); } catch (e) { return; }
  if (r.error || !Array.isArray(r.data)) return; loadPubNotes.t = Date.now(); loadPubNotes.u = me && me.id;
  const mine = new Set(notes.map(n => n.id));
  const next = r.data.filter(x => !mine.has(x.id)).map(x => ({ ...x, body: x.body || '', student: '', share: 'all', _pub: true }));
  const sig = a => a.map(x => x.id + (x.topic || '') + (x.file_path || '') + (x.thumb ? 1 : 0)).join('|');
  const ciz = () => { try { renderNotes(); if (page === 'home') renderHome(); } catch (e) {} };
  resimTak(next, []); if (sig(next) !== sig(pubNotes)) { pubNotes = next; ciz(); }
  if (await resimIste(pubNotes, [])) { resimTak(pubNotes, []); ciz(); }
}
function renderNotes() {
  { const n = libAll().filter(x => x.file_path || okLink(x.link_url)).length; const el = $('nInfo'); if (el) el.dataset.n = n; if (el) el.textContent = n ? 'Ders notları' : 'Henüz dosya yok'; }
  const q = $('nq').value.trim().toLocaleLowerCase('tr');
  const list = libAll().filter(n => !q || (n.body + ' ' + n.student + ' ' + (n.file_name || '') + ' ' + (n.topic || '') + ' ' + gName(n.grade)).toLocaleLowerCase('tr').includes(q));
  libG = libFix(list, libG, !q); rafCiz(!!q);
  const card = n => `<div class="ncard${LSEL.tea.sel === n.id ? ' sel' : ''}" data-id="${esc(n.id)}" data-pid="${esc(n.id)}" role="button" tabindex="0" aria-label="Seç"><small>${esc(fmtDT(n.created_at))}${n._pub && n.teacher ? `<span class="ntag">${esc(n.teacher)}</span>` : ''}${n.student ? `<b>${esc(n.student)}</b>` : ''}${(n.file_path || n.link_url) && n.share && n.share !== 'none' ? `<i class="shr">👁 ${esc(n.share === 'all' ? 'Kitaplıkta herkese açık' : (n.student || 'Öğrenci') + ' görebilir')}</i>` : ''}${isSaved(n.id) ? '<i class="svd" aria-label="Kaydedildi">🔖</i>' : ''}</small>${n.body ? `<div class="nb">${esc(n.body)}</div>` : ''}${n.file_path || okLink(n.link_url) ? `<div class="nf">${fileBtns(n, 'data-open')}</div>` : ''}</div>`;
  const tut = feedTut('nFeed', String(libG));
  $('notesL').innerHTML = q ? (list.length ? libGroups(list, 'all', card, { edit: true, open: true }) : '<div class="blank">Aramanıza uyan kayıt yok.</div>')
    : libPager(list, card, { skel: true, edit: true }, 'nFeed');
  if (!q) { feedInit('nFeed'); tut(); }
}
$('nq').addEventListener('input', renderNotes);
function ntFileShow() {
  const name = ntFileSel ? ntFileSel.name : (!ntFileGone && curNote && curNote.file_path ? curNote.file_name : '');
  const size = ntFileSel ? ntFileSel.size : (!ntFileGone && curNote ? curNote.file_size : 0);
  $('ntFn').textContent = name ? name + (size ? ' · ' + fmtSize(size) : '') : 'Dosya seçilmedi';
  $('ntFx').hidden = !name;
  $('ntPick').textContent = name ? 'Değiştir' : 'PDF seç';
  const th = ntFileSel ? ntThumb : (!ntFileGone && curNote && curNote.file_path ? okThumb(curNote.thumb) : null);
  $('ntTh').hidden = !th; if (th) $('ntTh').src = th; else $('ntTh').removeAttribute('src');
}
/* ntNo: açılan formun sırası; ntId: yeni notun kimliği (yanıtı kaybolan kayıt tekrar denenince ikinci kez eklenmesin); ntYuk: yüklenmiş ama kaydı yazılamamış dosya */
let ntNo = 0, ntId = '', ntYuk = null, yukleme = 0;
function openNote(n, pre) {
  ntNo++; ntId = uuid();
  curNote = n || null; ntFileSel = null; ntFileGone = false; ntThumb = null;
  $('ntT').textContent = n ? 'Düzenle' : 'PDF / Not ekle';
  $('ntP').textContent = n ? fmtDT(n.created_at) : 'PDF yükleyin ya da bağlantı ekleyin; sınıf ve konu seçerseniz kitaplıkta o klasörde görünür.';
  $('ntS').value = n ? n.student : ''; $('ntB').value = n ? n.body : '';
  const sc = scopeOf(pre && pre !== 'yaz' ? pre : libG), np = n ? libPath(n) : null;
  const gv = pre === 'yaz' || (n && isYaz(n)) ? 'yaz' : np ? (np.k === 'y' ? 'y' : n.grade ? String(n.grade) : '') : sc.k === 'y' ? 'y' : (sc.k === 'o' || sc.k === 'l') && sc.s ? sc.s : '';
  $('ntG').value = gv;
  fillFolders(gv, n ? String(n.topic || '').trim() : (sc.k === 'y' && sc.s ? sc.s : null));
  $('ntTp').value = ''; $('ntL').value = n ? (n.link_url || '') : '';
  ntShTouched = false; $('ntSh').value = n ? (n.share || 'none') : 'all';
  $('ntDel').hidden = !n; $('ntE').textContent = ''; ntFileShow();
  $('ntScrim').classList.add('open');
}
async function openFile(n) {
  if (!n || !n.file_path) return; sonAc(n);
  if (!sb) { toast('Dosyayı açmak için internet gerekli.'); return; }
  const w = window.open('', '_blank');
  const r = await sb.storage.from('notlar').createSignedUrl(n.file_path, 3600);
  if (r.error || !r.data) { if (w) w.close(); toast('Dosya açılamadı, tekrar deneyin.'); return; }
  if (w) w.location.href = r.data.signedUrl; else location.href = r.data.signedUrl;
}
$('noteAdd').onclick = () => { const k = $('nq').value.trim() ? '' : libAc.nFeed || ''; openNote(null, k === 'yaz' || k.includes('|') ? k : ''); };   /* açık klasöre eklenir */
$('notesL').addEventListener('click', e => {
  const gb = e.target.closest('.gchips button'); if (gb) { libG = gb.dataset.g; renderNotes(); return; }
  const rb = e.target.closest('[data-rt]'); if (rb) { e.preventDefault(); renameFolder(+rb.dataset.rg, rb.dataset.rt); return; }
  { const l = e.target.closest('a.fbtn'), c = l && l.closest('.ncard'); if (c) sonAc(libAll().find(n => n.id === c.dataset.pid)); if (l || e.target.closest('summary')) return; }
  libTap(e, 'tea');
});
$('tAbar').addEventListener('click', e => libAct(e, 'tea'));
$('notesL').addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('ncard')) { e.preventDefault(); const n = libAll().find(n => n.id === e.target.dataset.id); if (n && n._pub) openFile(n); else openNote(n); }
});
$('ntG').addEventListener('change', () => fillFolders($('ntG').value, null));
$('ntFo').addEventListener('change', () => { ntNewShow(); if (!$('ntNew').hidden) $('ntTp').focus(); });
$('ntPick').onclick = () => $('ntFile').click();
$('ntFile').addEventListener('change', () => {
  const f = $('ntFile').files && $('ntFile').files[0]; $('ntFile').value = '';
  if (!f) return;
  if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') { $('ntE').textContent = 'Sadece PDF dosyası yüklenebilir.'; return; }
  if (f.size > 50 * 1048576) { $('ntE').textContent = 'Dosya 50 MB’dan büyük. Google Drive’a yükleyip bağlantısını “Bağlantı” kutusuna yapıştırın.'; return; }
  /* dosyayı hemen belleğe al: Android'de seçilen dosya sonradan okunamayabiliyor */
  $('ntE').textContent = ''; $('ntFn').textContent = 'Dosya okunuyor…';
  const rd = f.arrayBuffer ? f.arrayBuffer() : new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsArrayBuffer(f); });
  rd.then(buf => {
    ntFileSel = new File([buf], f.name, { type: 'application/pdf' }); ntThumb = null; ntFileShow();
    const mine = ntFileSel;
    pdfThumb(buf).then(t => { if (ntFileSel === mine) { ntThumb = t; ntFileShow(); } }).catch(() => {});
  }).catch(() => { ntFileSel = null; ntFileShow(); $('ntE').textContent = 'Dosya okunamadı. PDF’i önce telefonunuza indirip (İndirilenler) oradan seçin.'; });
});
$('ntFx').onclick = () => { if (ntFileSel) { ntFileSel = null; ntThumb = null; } else ntFileGone = true; ntFileShow(); };
$('ntX').onclick = sheetClose('ntScrim');
$('ntScrim').addEventListener('click', e => { if (e.target === $('ntScrim')) $('ntScrim').classList.remove('open'); });
$('ntB').addEventListener('input', () => $('ntE').textContent = '');
$('ntF').addEventListener('submit', async e => {
  e.preventDefault();
  const body = $('ntB').value.trim(), student = $('ntS').value.trim(), E = $('ntE');
  const keepOld = curNote && curNote.file_path && !ntFileGone && !ntFileSel;
  const share = $('ntSh').value;
  const gv = $('ntG').value, fo = gv === 'yaz' ? YAZ : $('ntFo').value, grade = gv === 'y' ? 12 : gv && gv !== 'yaz' ? +gv : null;
  let topic = fo;
  if (fo.indexOf('new|') === 0) {
    const nm = $('ntTp').value.trim().replace(/\s+/g, ' ').replace(/ \/ /g, ' - ');
    if (!nm) { E.textContent = 'Yeni klasörün adını yazın.'; return; }
    topic = fo.slice(4) ? fo.slice(4) + ' / ' + nm : nm;
  }
  let link = $('ntL').value.trim();
  if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
  link = link.replace(/^http:\/\//i, 'https://');
  if (share === 'student' && !student) { E.textContent = '“Sadece bu öğrenci” için öğrenci adını yazın.'; return; }
  if (link && !okLink(link)) { E.textContent = 'Bağlantı geçerli görünmüyor. https:// ile başlayan tam adresi yapıştırın.'; return; }
  if (!body && !ntFileSel && !keepOld && !link) { E.textContent = 'Bir PDF seçin, bağlantı ekleyin ya da not yazın.'; return; }
  if (!sb) { E.textContent = 'İnternete bağlanılamadı, birazdan tekrar deneyin.'; return; }
  const btn = $('ntF').querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = ntFileSel ? 'Yükleniyor…' : 'Kaydediliyor…';
  /* yükleme sürerken pencere kapatılıp başka bir not açılabilir: bundan sonra yalnızca gönderilen formun bilgileri kullanılır */
  const cn = curNote, fs = ntFileSel, th0 = ntThumb, gone = ntFileGone, no = ntNo, nid = ntId, acik = () => no === ntNo;
  let newPath = null; yukleme++;
  try {
    const row = { body, student, share, student_sid: student ? sid(student) : '', grade, topic, link_url: link || null };
    if (fs) {
      if (ntYuk && ntYuk.f === fs) newPath = ntYuk.yol;
      else {
        newPath = me.id + '/' + uuid() + '.pdf';
        const up = await sb.storage.from('notlar').upload(newPath, fs, { contentType: 'application/pdf', upsert: false });
        if (up.error) throw up.error;
        ntYuk = { f: fs, yol: newPath };
      }
      Object.assign(row, { file_path: newPath, file_name: fs.name.slice(0, 200), file_size: fs.size, thumb: (acik() ? ntThumb : th0) || null });
    } else if (cn && cn.file_path && gone) {
      Object.assign(row, { file_path: null, file_name: null, file_size: null, thumb: null });
    }
    const guncelle = id => yaz(sb.from('notes').update({ ...row, updated_at: new Date().toISOString() }).eq('id', id).select(NCOLS).single());
    let r = cn ? await guncelle(cn.id) : await yaz(sb.from('notes').insert({ id: nid, user_id: me.id, ...row }).select(NCOLS).single());
    /* önceki deneme aslında ulaşmış, yalnızca yanıtı kaybolmuş */
    if (r.error && !cn && String(r.error.code) === '23505') r = await guncelle(nid);
    if (r.error) throw r.error;
    ntYuk = null;
    const old = cn && cn.file_path;
    if (old && old !== r.data.file_path) sb.storage.from('notlar').remove([old]).catch(() => {});
    notes = notes.some(n => n.id === r.data.id) ? notes.map(n => n.id === r.data.id ? r.data : n) : [r.data, ...notes];
    if (acik()) $('ntScrim').classList.remove('open'); renderNotes(); saveCache(); toast(fs ? 'PDF yüklendi' : 'Kaydedildi');
  } catch (err) {
    /* internet koptuysa kaydın ulaşıp ulaşmadığı bilinmez: dosya silinmez, tekrar denemede aynı dosya kullanılır */
    if (newPath && !isNetErr(err)) { sb.storage.from('notlar').remove([newPath]).catch(() => {}); ntYuk = null; }
    const em = String(err && (err.message || err.error || err) || '');
    const ht = /size|large|exceed/i.test(em) ? 'Dosya çok büyük (en fazla 50 MB). Google Drive bağlantısı ekleyebilirsiniz.' : /fetch|network|load failed/i.test(em) ? 'Dosya gönderilemedi. İnternetinizi kontrol edin; sorun sürerse PDF’i telefonunuza indirip oradan seçin.' : 'Kaydedilemedi: ' + em.slice(0, 160);
    if (acik()) E.textContent = ht; else toast((fs ? fs.name.slice(0, 40) + ' yüklenemedi. ' : '') + ht);
  } finally { yukleme--; btn.disabled = false; btn.textContent = 'Kaydet'; }
});
$('ntDel').onclick = async () => {
  if (!curNote || !sb) return;
  const n = curNote;
  if (n.file_path) {
    const btn = $('ntDel'); if (btn.dataset.sure !== '1') { btn.dataset.sure = '1'; btn.textContent = 'PDF de silinsin mi? Tekrar dokunun'; setTimeout(() => { btn.dataset.sure = ''; btn.textContent = 'Sil'; }, 4000); return; }
    btn.dataset.sure = ''; btn.textContent = 'Sil';
  }
  const r = await yaz(sb.from('notes').delete().eq('id', n.id));
  if (r.error) { $('ntE').textContent = 'Silinemedi, tekrar deneyin.'; return; }
  notes = notes.filter(x => x.id !== n.id);
  $('ntScrim').classList.remove('open'); renderNotes(); saveCache();
  if (n.file_path) { sb.storage.from('notlar').remove([n.file_path]).catch(() => {}); toast('Silindi'); return; }
  toast('Not silindi', async () => {
    const back = await yaz(sb.from('notes').insert({ user_id: me.id, body: n.body, student: n.student, created_at: n.created_at, grade: n.grade || null, topic: n.topic || '', link_url: n.link_url || null, share: n.share || 'none', student_sid: n.student_sid || '' }).select(NCOLS).single());
    if (!back.error) { notes = [back.data, ...notes].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))); renderNotes(); saveCache(); }
  });
};

/* ---------- teacher code (öğrenci bağlantısı) ---------- */
const slug = s => String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => TR[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');
const ADRES = window.KRC_ADRES || 'https://krcmatematik.github.io';   /* paylaşılan bağlantılardaki adres (index.html başında seçilir) */
let myCode = '';
async function ensureCode() {
  if (!sb || !me || myCode) return;
  /* marka adını değiştirmemiş öğretmen "krc-matematik" kodunu almasın: "ogretmen-xxxx" alır.
     Adı alınmışsa önce -2…-4, sonra rastgele ek denenir (eskiden 6 deneme bitince hiç kod alınamıyor, her açılışta 6 hata veriyordu) */
  const own = !!((brand1 && brand1.trim()) || (brand2 && brand2.trim()));
  const base = (own && slug(bTxt(brand1, '') + ' ' + bTxt(brand2, ''))) || 'ogretmen';
  const rnd = () => Math.random().toString(36).slice(2, 6);
  const tries = own ? [base, base + '-2', base + '-3', base + '-4'] : [];
  for (let i = 0; i < 5; i++) tries.push(base + '-' + rnd());
  for (const c of tries) {
    if (myCode) break;
    if (c.length < 3) continue;
    const r = await yaz(sb.from('programs').upsert({ user_id: me.id, invite_code: c, updated_at: new Date().toISOString() }));
    if (!r.error) myCode = c; else if (!/duplicate|unique|23505|409/i.test(String(r.error.message || '') + ' ' + String(r.error.code || '') + ' ' + String(r.status || ''))) return;
  }
}
const bosLink = c => ADRES + '/?bos=' + encodeURIComponent(c);
function icShow() {
  const l = myCode ? bosLink(myCode) : '';
  $('icL').textContent = l || 'Bağlantı hazırlanıyor…';
  $('icWa').href = 'https://wa.me/?text=' + encodeURIComponent('Merhaba! Boş ders saatlerimi buradan görebilirsiniz: ' + l);
}
$('icB').onclick = async () => {
  $('icE').textContent = ''; icShow(); $('icScrim').classList.add('open');
  if (!myCode) { await ensureCode(); icShow(); if (!myCode) $('icE').textContent = 'Bağlantı oluşturulamadı, internet bağlantınızı kontrol edin.'; }
};
$('icX').onclick = () => $('icScrim').classList.remove('open');
function openProfile() {
  $('menuScrim').classList.remove('open');
  $('pfPic').style.backgroundImage = avatar ? 'url("' + avatar + '")' : '';
  $('pfName').innerHTML = adHtml(brand1, brand2, renk1, renk2);
  const names = Object.values(slots).map(v => sid(v.name)).filter(Boolean);
  $('pfS').textContent = new Set(names).size; $('pfF').textContent = notes.length; $('pfL').textContent = Object.keys(slots).length;
  const th = notes.filter(n => okThumb(n.thumb)).slice(0, 9);
  $('pfG').innerHTML = th.length ? th.map(n => `<button type="button" data-open="${esc(n.id)}"><img src="${esc(n.thumb)}" alt=""></button>`).join('') : '<div class="blank" style="grid-column:1/-1">PDF ekledikçe kapakları burada görünür.</div>';
  $('profScrim').classList.add('open');
}
$('profB').onclick = openProfile;
$('bakB').onclick = () => {
  $('menuScrim').classList.remove('open');
  const d = { uygulama: 'KRC Matematik', tarih: new Date().toISOString(), saatler: hours, dersler: slots, ogrenciler: studs, ucretler: fees, odemeler: pays, isaretler: marks, ders_duzeltme: adj, kitaplik: notes.map(n => Object.assign({}, n, { thumb: undefined })) };
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' }));
  a.href = url; a.download = 'krc-yedek-' + ymd(new Date()) + '.json'; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
  toast('Yedek dosyası indirildi');
};
$('profX').onclick = () => $('profScrim').classList.remove('open');
[['pfFo', 'meLogo'], ['pfAd', 'brandBtn']].forEach(([a, b]) => { $(a).onclick = () => { $('profScrim').classList.remove('open'); $(b).click(); }; });
$('profScrim').addEventListener('click', e => { if (e.target === $('profScrim')) { $('profScrim').classList.remove('open'); return; } const b = e.target.closest('[data-open]'); if (b) openFile(notes.find(n => n.id === b.dataset.open)); });
$('icScrim').addEventListener('click', e => { if (e.target === $('icScrim')) $('icScrim').classList.remove('open'); });
$('icCopy').onclick = async () => { if (!myCode) return; const l = bosLink(myCode); try { await navigator.clipboard.writeText(l); toast('Bağlantı kopyalandı'); } catch (e) { toast(l); } };

/* ---------- herkese açık boş saatler (?bos=) ---------- */
const BOS_PARAM = (() => { try { return (new URLSearchParams(location.search).get('bos') || '').trim().toLowerCase(); } catch (e) { return ''; } })();
async function openBos() {
  uiMode = 'bos'; hideAllViews(); $('bosV').hidden = false; scrollTo(0, 0);
  $('bosL').innerHTML = SKEL;
  if (!sb) return;
  let r; try { r = await sb.rpc('free_slots', { p_code: BOS_PARAM }); } catch (e) { r = { error: e }; }
  if (r.error) { $('bosL').innerHTML = '<div class="blank">Yüklenemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin.</div>'; return; }
  if (!r.data) { $('bosL').innerHTML = '<div class="blank">Bu bağlantı geçerli değil.</div>'; return; }
  const d = r.data, hrs = d.hours || {}, taken = new Set(d.taken || []);
  $('bA').textContent = bTxt(d.brand1, 'KRC'); $('bB').textContent = bTxt(d.brand2, 'Matematik'); renkle('bA', 'bB', d.renk1, d.renk2);
  $('bLogo').style.backgroundImage = okPic(d.avatar) ? 'url("' + d.avatar + '")' : '';
  const today = (new Date().getDay() + 6) % 7;
  let total = 0;
  const html = [0, 1, 2, 3, 4, 5, 6].map(o => (today + o) % 7).map(i => {
    const dk = ALL[i][0];
    const rows = (Array.isArray(hrs[dk]) ? hrs[dk] : []).map(String).filter(x => /^\d\d:\d\d-\d\d:\d\d$/.test(x)).sort()
      .filter(x => !taken.has(dk + '-' + x.slice(0, 2) + x.slice(3, 5)));
    total += rows.length;
    if (!rows.length) return '';
    return `<section class="day${i === today ? ' today' : ''}"><div class="dh"><h2>${i === today ? 'Bugün · <span class="dn">' + esc(ALL[i][1]) + '</span>' : esc(ALL[i][1])}</h2><small>${rows.length} boş</small></div>${rows.map(x => `<div class="slot"><span class="t"><b>${esc(x.slice(0, 5))}</b><s>${esc(x.slice(6))}</s></span><span class="who"><span class="free">Boş</span></span></div>`).join('')}</section>`;
  }).join('');
  $('bosL').innerHTML = total ? html : '<div class="blank">Bu hafta boş ders saati kalmadı.</div>';
}
$('bosLib').onclick = () => { try { history.replaceState(null, '', location.pathname); } catch (e) {} openPublic(); };

/* ---------- herkese açık kitaplık ---------- */
let pubData = null, pubG = 'all';
const PUB_PARAM = (() => { try { return new URLSearchParams(location.search).has('kitaplik'); } catch (e) { return false; } })();
const OYN_PARAM = (() => { try { return new URLSearchParams(location.search).has('oyunlar'); } catch (e) { return false; } })();
const isPub = () => uiMode === 'public' || uiMode === 'oyunlar';
const pubBackT = () => { const p = uiMode === 'oyunlar' ? OYN_PARAM : PUB_PARAM; $(uiMode === 'oyunlar' ? 'oynBack' : 'pubBack').textContent = me ? 'Geri dön' : (p ? 'Giriş yap' : '← Geri'); };
/* giriş sayfasından hesapsız oyunlar; ?oyunlar adresiyle doğrudan da açılır */
function openOyunPub() {
  uiMode = 'oyunlar'; hideAllViews(); $('oynV').hidden = false; scrollTo(0, 0); pubBackT();
  try { if (!OYN_PARAM) history.pushState({ pub: 1 }, '', location.pathname + '?oyunlar'); } catch (e) {}
  renderOyun();
}
function openPublic() {
  uiMode = 'public'; libAc.pFeed = ''; hideAllViews(); $('pubV').hidden = false; scrollTo(0, 0);
  pubBackT();
  try { if (!PUB_PARAM) history.pushState({ pub: 1 }, '', location.pathname + '?kitaplik'); } catch (e) {}
  renderPublic(); loadPublic();
}
async function loadPublic() {
  if (!sb) { $('pMsg').textContent = 'Yükleniyor…'; $('pMsg').hidden = false; return; }
  let r; try { r = await sb.rpc('acik_kitaplik'); } catch (e) { r = { error: e }; }
  if (r.error) { $('pMsg').textContent = 'Kitaplık yüklenemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin.'; $('pMsg').hidden = false; return; }
  $('pMsg').hidden = true; sonYuk = Date.now(); const ham = JSON.stringify(r.data); if (pubData && loadPublic.s === ham) return; loadPublic.s = ham;   /* değişen yok: ekran yeniden çizilmez */
  pubData = Array.isArray(r.data) ? r.data : []; resimTak(pubData, []); renderPublic();
  if (await resimIste(pubData, [])) { resimTak(pubData, []); renderPublic(); }
}
function renderPublic() {
  if (uiMode !== 'public') return;
  if (!pubData) { $('pubL').innerHTML = SKEL; return; }
  const q = $('pq').value.trim().toLocaleLowerCase('tr');
  const list = pubData.filter(n => n.file_path || okLink(n.link_url)).filter(n => !q || ((n.body || '') + ' ' + (n.file_name || '') + ' ' + (n.topic || '') + ' ' + gName(n.grade) + ' ' + (n.teacher || '')).toLocaleLowerCase('tr').includes(q));
  pubG = libFix(list, pubG);
  const multi = new Set(pubData.map(n => n.teacher)).size > 1;
  const card = n => `<div class="ncard${LSEL.pub.sel === n.id ? ' sel' : ''}" data-pid="${esc(n.id)}"><small>${esc(fmtDT(n.created_at))}${multi && n.teacher ? `<span class="ntag">${esc(n.teacher)}</span>` : ''}${isSaved(n.id) ? '<i class="svd" aria-label="Kaydedildi">🔖</i>' : ''}</small>${n.body ? `<div class="nb">${esc(n.body)}</div>` : ''}<div class="nf">${fileBtns(n, 'data-popen')}</div></div>`;
  const tut = feedTut('pFeed', String(pubG));
  $('pubL').innerHTML = q ? (list.length ? libGroups(list, 'all', card, { open: true }) : '<div class="blank">Aramanıza uyan kayıt yok.</div>')
    : libPager(list, card, {}, 'pFeed');
  if (!q) { feedInit('pFeed'); tut(); }
}
$('aLib').onclick = openPublic; $('aOyun').onclick = openOyunPub;
$('pq').addEventListener('input', renderPublic);
$('pubL').addEventListener('click', e => {
  const gb = e.target.closest('.gchips button'); if (gb) { pubG = gb.dataset.g; renderPublic(); return; }
  if (pubData) libTap(e, 'pub');
});
/* kitaplık: dosya seç + sağ alttaki Kaydet / İndir / Paylaş */
const LSEL = { tea: { list: () => libAll(), bar: 'tAbar', root: 'notesL', attr: 'open', sel: null }, pub: { list: () => pubData || [], bar: 'pAbar', root: 'pubL', attr: 'popen', sel: null }, stu: { list: () => stuFiles, bar: 'sAbar', root: 'sFiles', attr: 'sopen', sel: null } };
function libTap(e, w) {
  const C = LSEL[w], L = C.list();
  const fb = e.target.closest(`.fbtn[data-${C.attr}]`); if (fb) { openFile(L.find(n => n.id === fb.dataset[C.attr])); return; }
  const c = e.target.closest('.ncard[data-pid]'); if (!c) return;
  const id = c.dataset.pid;
  if (C.sel === id && e.target.closest('.fthumb')) { openFile(L.find(n => n.id === id)); return; }
  C.sel = id; buzz();
  document.querySelectorAll(`#${C.root} .ncard[data-pid]`).forEach(x => x.classList.toggle('sel', x.dataset.pid === id));
  libBar(w);
}
function libBar(w) {
  const C = LSEL[w], s = $(C.bar).querySelector('[data-pa="save"]'), on = !!C.sel && isSaved(C.sel);
  s.setAttribute('aria-pressed', on); s.classList.toggle('on', on);
  $(C.bar).classList.toggle('has', !!C.sel);
  /* ⋯ yalnızca başkasının paylaştığı dosya seçiliyken */
  const rp = $(C.bar).querySelector('[data-pa="rapor"]'); if (rp) { const n = C.sel && C.list().find(x => x.id === C.sel); rp.hidden = !(n && (w === 'pub' ? !notes.some(x => x.id === n.id) : n._pub));
    const ed = $(C.bar).querySelector('[data-pa="edit"]'); if (ed) ed.hidden = !rp.hidden; placeBars(); }
}
const svdMark = (n, root) => document.querySelectorAll(`#${root} .ncard[data-pid="${n.id}"]`).forEach(c => { const sm = c.querySelector('small'), m = sm && sm.querySelector('.svd'); if (isSaved(n.id)) { if (sm && !m) sm.insertAdjacentHTML('beforeend', '<i class="svd" aria-label="Kaydedildi">🔖</i>'); } else if (m) m.remove(); });
async function libAct(e, w) {
  const b = e.target.closest('[data-pa]'); if (!b) return;
  const C = LSEL[w];
  let n = C.sel ? C.list().find(x => x.id === C.sel) : null;
  if (!n) {
    /* seçim yoksa: ekrandaki sayfanın ilk dosyası */
    const f = document.querySelector(`#${C.root} .feed`), fr = f && f.getBoundingClientRect();
    let cur = null, best = 1e9; if (f) [...f.children].forEach(p => { const d = Math.abs(p.getBoundingClientRect().top - fr.top); if (d < best) { best = d; cur = p; } });
    const c = cur && [...cur.querySelectorAll('.ncard[data-pid]')].find(x => x.offsetParent);
    if (!c) { toast('Önce bir dosyaya dokunun.'); return; }
    C.sel = c.dataset.pid; n = C.list().find(x => x.id === C.sel);
    document.querySelectorAll(`#${C.root} .ncard[data-pid]`).forEach(x => x.classList.toggle('sel', x.dataset.pid === C.sel)); libBar(w);
    if (!n) return;
  }
  const a = b.dataset.pa;
  if (a === 'rapor') { sikAc({ kind: 'dosya', id: n.id, ad: n.file_name || n.body || 'Dosya' }); return; }
  if (a === 'edit') { if (n._pub) { toast((n.teacher || 'Başka bir öğretmen') + ' paylaştı; bu dosyayı düzenleyemezsiniz.'); return; } openNote(n); return; }
  if (a === 'save') { toggleSave(n.id); svdMark(n, C.root); document.querySelectorAll(`#${C.root} .ncard[data-pid]`).forEach(x => x.classList.toggle('sel', x.dataset.pid === C.sel)); libBar(w); return; }
  if (a === 'share') {
    const url = location.origin + location.pathname + '?kitaplik', title = n.file_name || n.body || 'KRC Matematik Kitaplık';
    try { if (navigator.share) { await navigator.share({ title, text: title, url }); return; } } catch (err) { return; }
    try { await navigator.clipboard.writeText(title + ' · ' + url); toast('Bağlantı kopyalandı'); } catch (err) { toast(url); }
    return;
  }
  if (a === 'down') {
    if (!n.file_path) { if (okLink(n.link_url)) window.open(n.link_url, '_blank'); return; }
    if (!sb) { toast('İndirmek için internet gerekli.'); return; }
    const wn = window.open('', '_blank');
    const r = await sb.storage.from('notlar').createSignedUrl(n.file_path, 3600, { download: n.file_name || 'dosya.pdf' });
    if (r.error || !r.data) { if (wn) wn.close(); toast('İndirilemedi, tekrar deneyin.'); return; }
    if (wn) wn.location.href = r.data.signedUrl; else location.href = r.data.signedUrl;
  }
}
$('pAbar').addEventListener('click', e => libAct(e, 'pub'));
function closePublic() {
  try { if (/kitaplik|oyunlar/.test(location.search)) history.replaceState(null, '', location.pathname); } catch (e) {}
  uiMode = null;
  if (tokenMode) { openTokenStudent(); return; }
  if (me) { openApp(me); return; }
  showAuth();
}
$('pubBack').onclick = closePublic; $('oynBack').onclick = closePublic;
addEventListener('popstate', () => { if (isPub() && !TAL && !document.querySelector('.oyPlay') && !klPop()) closePublic(); });   /* oyun açıkken geri tuşu oyunun kendi adımlarına gider */

/* ---------- öğrenci bağlantısı (hesapsız) ---------- */
const TOKK = 'krcTokens', TSK = 'krcTokStu';
const readTokens = () => { try { const a = JSON.parse(localStorage.getItem(TOKK) || '[]'); return Array.isArray(a) ? a.filter(t => /^[a-z0-9]{8,40}$/.test(t)) : []; } catch (e) { return []; } };
const saveTokens = a => { try { localStorage.setItem(TOKK, JSON.stringify(a)); } catch (e) {} };
const TOK_PARAM = (() => { try { return (new URLSearchParams(location.search).get('o') || '').split(',').map(s => s.trim().toLowerCase()).filter(t => /^[a-z0-9]{8,40}$/.test(t)); } catch (e) { return []; } })();
if (TOK_PARAM.length) { const cur = readTokens(); TOK_PARAM.forEach(t => { if (!cur.includes(t)) cur.push(t); }); saveTokens(cur); }
let tokenMode = false;
const readTok = () => { try { return stuTak(JSON.parse(localStorage.getItem(TSK) || 'null')); } catch (e) { return null; } }, saveTok = () => { try { localStorage.setItem(TSK, JSON.stringify(stuData, resimsiz)); } catch (e) {} };
const tokUrl = a => location.origin + location.pathname + '?o=' + a.join(',');
function setManifest() {
  const toks = tokenMode ? readTokens() : [], el = $('mfst'); if (!el) return;
  if (!toks.length) { el.href = 'manifest.webmanifest'; return; }
  const m = { name: 'Ders Programım', short_name: 'Ders Programım', start_url: tokUrl(toks), scope: location.origin + location.pathname, display: 'standalone', background_color: '#FFF7EC', theme_color: '#E3913B',
    icons: [{ src: location.origin + location.pathname + 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: location.origin + location.pathname + 'icon-512.png', sizes: '512x512', type: 'image/png' }] };
  el.href = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(m));
}
function openTokenStudent() {
  tokenMode = true; const first = uiMode !== 'student'; uiMode = 'student';
  try { history.replaceState(null, '', tokUrl(readTokens())); } catch (e) {}
  setManifest();
  if (!stuData) stuData = readTok();
  if (first) { hideAllViews(); $('stuV').hidden = false; $('sTabbar').hidden = false; showSPage(spage); }
  if (stuData) renderStudent(); else sMsg('Yükleniyor…');
  loadTokens(true);
}
async function loadTokens(quiet) {
  if (!sb) return;
  const toks = readTokens();
  const rs = await Promise.all(toks.map(t => sb.rpc('baglanti_ekrani', { p_token: t }).then(r => r, e => ({ error: e }))));
  if (!tokenMode) return;
  if (rs.some(r => r.error)) { if (!quiet || !stuData) sMsg('Bilgiler yüklenemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin.'); if (stuData) return; }
  const keep = [], T = [];
  rs.forEach((r, i) => { if (r.error) { keep.push(toks[i]); return; } if (r.data) { keep.push(toks[i]); T.push(Object.assign(r.data, { _tok: toks[i] })); } });
  if (keep.length !== toks.length) { saveTokens(keep); try { history.replaceState(null, '', keep.length ? tokUrl(keep) : location.pathname); } catch (e) {} setManifest(); }
  if (!T.length) {
    if (rs.some(r => r.error)) return;
    tokenMode = false; uiMode = null; stuData = null; try { localStorage.removeItem(TSK); } catch (e) {}
    if (me) { openApp(me); return; }
    showAuth(); openFold(); $('aErr').textContent = 'Bu öğrenci bağlantısı artık geçerli değil. Öğretmeninizden yeni bağlantıyı isteyin.'; return;
  }
  sonYuk = Date.now(); await stuKoy({ name: T[0].name, teachers: T, brand1: T[0].brand1, brand2: T[0].brand2 }, quiet, saveTok);
}

/* ---------- student accounts ---------- */
const SK = 'krcStu', RK = 'krcRole';
let uiMode = null, stuData = null, spage = 'prog', asStudent = false;
const cachedRole = uid => { try { const r = JSON.parse(localStorage.getItem(RK) || 'null'); return r && r.uid === uid ? r.role : null; } catch (e) { return null; } };
const saveRole = rl => { try { localStorage.setItem(RK, JSON.stringify({ uid: me.id, role: rl })); } catch (e) {} };
function readStu() {
  try {
    const c = JSON.parse(localStorage.getItem(SK) || 'null'), t = JSON.parse(localStorage.getItem(TK) || 'null');
    const tu = t && (t.user || (t.currentSession && t.currentSession.user));
    if (!(c && tu && tu.id === c.uid)) return null;
    stuTak(c.data); return c;
  } catch (e) { return null; }
}
const saveStu = () => { try { if (me && stuData) localStorage.setItem(SK, JSON.stringify({ uid: me.id, email: me.email || '', data: stuData }, resimsiz)); } catch (e) {} };
const stuDos = T => T.flatMap(t => t.files || []);
/* saklanan ya da yeni gelen öğrenci verisine cihazdaki resimleri takar */
function stuTak(d) { if (d) { const T = d.teachers || [d]; resimTak(stuDos(T), T); if (T[0] && T[0].avatar) d.avatar = T[0].avatar; } return d; }
/* yeni gelen veriyi gösterir ve saklar: değişen yoksa ekran yeniden çizilmez (okurken kaymasın), eksik resimler arkadan iner */
async function stuKoy(d, quiet, sakla) {
  const ham = JSON.stringify(d), T = d.teachers || [d]; sMsg('');
  if (!(quiet && stuData && stuKoy.s === ham)) { stuKoy.s = ham; stuData = stuTak(d); sakla(); renderStudent(); } else d = stuData;
  const G = d.teachers || [d]; if (await resimIste(stuDos(G), G, T.map(t => t._tok).filter(Boolean)) && stuData && uiMode === 'student') { stuTak(stuData); renderStudent(); }
}
function hideAllViews() { hideSplash(); document.body.classList.remove('appOn');
  ['appV', 'stuV', 'authV', 'pubV', 'oynV', 'bosV'].forEach(id => $(id).hidden = true);
  ['tabbar', 'sTabbar'].forEach(id => $(id).hidden = true);
  $('claimBox').hidden = true; $('recBox').hidden = true;
}
function openTeacher() {
  if (uiMode === 'teacher') { anonUI(); loadAll(true); return; }
  uiMode = 'teacher'; hideAllViews();
  $('appV').hidden = false; $('tabbar').hidden = false; showPage(page);
  $('who').textContent = me.email ? 'Giriş yapılan hesap: ' + me.email : 'Misafir hesap (e-posta eklenmedi)';
  anonUI();
  render(); loadAll(false);
}
function openStudent() {
  const first = uiMode !== 'student'; uiMode = 'student';
  if (first) { hideAllViews(); $('stuV').hidden = false; $('sTabbar').hidden = false; showSPage(spage); renderStudent(); }
  loadStudent(!first);
}
function setRole(rl) { saveRole(rl); rl === 'student' ? openStudent() : openTeacher(); }
function showClaim() {
  uiMode = null; hideAllViews(); $('authV').hidden = false; $('authBox').hidden = true; $('claimBox').hidden = false; $('authTop').hidden = true; $('authFold').hidden = false;
  $('authP').textContent = 'Bu hesap bir öğretmene bağlı değil. Öğretmeninizden size özel bağlantıyı isteyin; bağlantıya dokunmanız yeterli.';
  $('cE').textContent = '';
}
async function resolveRole(u) {
  if (!sb || !u) return;
  let r;
  try {
    r = await Promise.race([sb.from('profiles').select('role').maybeSingle(), new Promise(res => setTimeout(() => res({ error: 'timeout' }), 8000))]);
  } catch (e) { r = { error: e || 'err' }; }
  if (!me || me.id !== u.id) return;
  if (r.error) { if (!uiMode) setRole(cachedRole(u.id) || 'teacher'); else if (uiMode === 'teacher') loadAll(true); else loadStudent(true); return; }
  let rl = r.data ? r.data.role : null;
  const meta = u.user_metadata || {};
  if (!rl && meta.role === 'student') {
    if (meta.tcode) { const c = await sb.rpc('join_teacher', { p_code: meta.tcode, p_name: meta.tname || '' }); if (c.data && c.data.ok) rl = 'student'; }
    else if (meta.code) { const c = await sb.rpc('claim_student_code', { p_code: meta.code }); if (c.data && c.data.ok) rl = 'student'; }
    if (!rl) { showClaim(); return; }
  }
  setRole(rl || 'teacher');
}
function openApp(user) {
  /* bu cihazda başka hesap açıldıysa öncekinin dersleri ekranda kalmasın */
  if (me && me.id !== user.id) { slots = {}; studs = {}; setHours(null); notes = []; fees = {}; pays = []; adj = {}; marks = {}; avatar = null; brand1 = brand2 = renk1 = renk2 = greet = null; lastSig = ''; }
  me = user; uiMode = null;
  try { if (user.is_anonymous) localStorage.setItem(GK, (user.user_metadata && user.user_metadata.kind) || 'teacher'); else localStorage.removeItem(GK); } catch (e) {}
  const cr = cachedRole(user.id);
  if (cr === 'student') openStudent();
  else if (cr === 'teacher') openTeacher();
  else { hideAllViews(); $('authV').hidden = false; $('authBox').hidden = true; $('authP').textContent = 'Yükleniyor…'; }
  resolveRole(user);
}
$('cOut').onclick = async () => { userOut = true; if (sb) try { await sb.auth.signOut(); } catch (e) {} };
function setRoleChoice(st) {   /* null: seçilmedi, false: öğretmen, true: öğrenci / veli */
  asStudent = st;
  $('rT').setAttribute('aria-pressed', st === false); $('rS').setAttribute('aria-pressed', st === true);
  $('aIx').hidden = st !== false; $('aErr').textContent = '';
  if (signUp) $('aHint').textContent = 'Şifreniz en az 6 karakter olmalı. Programınızı yalnızca siz görürsünüz.';
}
$('rT').onclick = () => setRoleChoice(false);
$('rS').onclick = () => setRoleChoice(true);


/* student screens */
const SPAGES = { prog: ['sProg', 'Ders Programım'], notes: ['sNotes', 'Kitaplık'], kos: ['sKos', 'Koş'], oyun: ['sOyun', 'Oyunlarım'] };
const SFEED = { prog: 'sFeed', notes: 'sNFeed', kos: 'skFeed', oyun: 'soFeed' };
/* kutunun altındaki satır: öğretmenin fotoğrafı ve adı */
function sPoster(gun, sec) {
  const d = stuData || {}, T = Array.isArray(d.teachers) && d.teachers.length ? d.teachers : [d];
  return `<div class="poster"><span class="pav" style="${okPic(T[0].avatar) ? `background-image:url('${esc(T[0].avatar)}')` : ''}"></span><div><span class="pname">${adHtml(T[0].brand1, T[0].brand2, T[0].renk1, T[0].renk2)}${T.length > 1 ? ' +' + (T.length - 1) : ''}</span><small>${esc(sec)} · ${esc(gun)}</small></div></div>`;
}
function showSPage(p) {
  if (!SPAGES[p]) p = 'prog';
  spage = p;
  Object.entries(SPAGES).forEach(([k, [id]]) => $(id).hidden = k !== p);
  $('sT').textContent = SPAGES[p][1];
  if (p === 'kos') renderKos();
  if (p === 'oyun') renderOyun(); else if (oyHazir) setTimeout(() => bosta(oyunOnCiz), 600);
  document.body.classList.add('appOn'); feedAc(SFEED[p]);
  document.querySelectorAll('#sTabbar button').forEach(b => b.dataset.spage === p ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  scrollTo(0, 0);
}
$('sTabbar').addEventListener('click', e => { const b = e.target.closest('button[data-spage]'); if (b) showSPage(b.dataset.spage); });
const sMsg = t => { $('sMsg').textContent = t; $('sMsg').hidden = !t; };
async function loadStudent(quiet) {
  if (tokenMode) return loadTokens(quiet);
  if (!sb || !me || uiMode !== 'student') return;
  const r = await sb.rpc('ogrenci_ekrani');
  if (uiMode !== 'student') return;
  if (r.error) { if (!quiet) sMsg('Bilgiler yüklenemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin.'); return; }
  if (!r.data) { showClaim(); return; } sonYuk = Date.now();
  const bit = stuKoy(r.data, quiet, saveStu); talDurum(); await bit;
}
function renderStudent() {
  const d = stuData || {};
  $('sA').textContent = bTxt(d.brand1, 'KRC'); $('sB').textContent = bTxt(d.brand2, 'Matematik'); { const t = (d.teachers || [d])[0] || d; renkle('sA', 'sB', t.renk1, t.renk2); }
  $('sLogo').style.backgroundImage = okPic(d.avatar) ? 'url("' + d.avatar + '")' : '';
  $('sWho').textContent = tokenMode ? (d.name ? 'Öğrenci: ' + d.name : '') : (d.name ? 'Öğrenci: ' + d.name + ' · ' : '') + (me && me.email ? me.email : '');
  $('sSil').hidden = tokenMode;
  $('sOut').textContent = tokenMode ? '🚪 Bu Telefondan Çıkar' : '🚪 Çıkış Yap';
  const T = Array.isArray(d.teachers) && d.teachers.length ? d.teachers : [d];
  const multi = T.length > 1, today = (new Date().getDay() + 6) % 7;
  const tName = t => (bTxt(t.brand1, 'KRC') + ' ' + bTxt(t.brand2, 'Matematik')).trim();
  const list = [];
  T.forEach(t => {
    const hrs = t.hours || {};
    (t.lessons || []).forEach(l => {
      const dk = String(l.k).slice(0, 3), di = ALL.findIndex(a => a[0] === dk);
      const st = String(l.k).slice(4, 6) + ':' + String(l.k).slice(6, 8);
      const row = (Array.isArray(hrs[dk]) ? hrs[dk] : []).map(String).find(r => r.startsWith(st + '-'));
      if (di >= 0 && row && TM.test(st)) list.push({ di, st, en: row.split('-')[1], online: !!l.online, tn: multi ? tName(t) : '' });
    });
  });
  const mins = s => +s.slice(0, 2) * 60 + +s.slice(3);
  const dayRows = i => {
    const les = list.filter(x => x.di === i);
    const empty = (STD_HOURS[ALL[i][0]] || []).map(r => r.split('-')).filter(([s, e]) => !les.some(x => mins(s) < mins(x.en) && mins(x.st) < mins(e))).map(([s, e]) => ({ st: s, en: e, empty: true }));
    return les.concat(empty).sort((a, b) => a.st.localeCompare(b.st));
  };
  const slotHtml = x => x.empty
    ? `<button type="button" class="slot sadd"><span class="t"><b>${esc(x.st)}</b><s>${esc(x.en)}</s></span><span class="who"><span class="free">Boş · Ders ekle · Öğretmen ekle</span></span></button>`
    : `<div class="slot f"><span class="t"><b>${esc(x.st)}</b><span class="nm">Ders</span><s>${esc(x.en)}</s></span><span class="who">${x.online ? '<span class="on">Online</span>' : ''}${x.tn ? `<span class="tn">${esc(x.tn)}</span>` : ''}</span></div>`;
  const dayHtml = (i, isToday) => { const rows = dayRows(i), n = rows.filter(x => !x.empty).length; return `<section class="day${isToday ? ' today' : ''}"><div class="dh"><h2>${isToday ? 'Bugün · <span class="dn">' + esc(ALL[i][1]) + '</span>' : esc(ALL[i][1])}</h2><small>${n} ders</small></div>${rows.length ? `<div class="rows2${rows.length > 6 ? ' two three' : ' two'}">${rows.map(x => x.empty ? slotHtml(x).replace('Boş · Ders ekle · Öğretmen ekle', 'Boş') : slotHtml(x)).join('')}</div>` : '<div class="rest">Bu gün ders yok.</div>'}</section>${sPoster(ALL[i][1], 'Programım')}`; };
  const tutS = feedTut('sFeed');
  $('sToday').innerHTML = feedHtml([0, 1, 2, 3, 4, 5, 6], i => ALL[i][0], i => list.filter(x => x.di === i).length, i => dayHtml(i, i === today), 'sFeed');
  $('sToday').classList.remove('tbox');
  /* sıradaki ders */
  const nowD = new Date(), nowM = nowD.getHours() * 60 + nowD.getMinutes();
  let nx = null;
  for (let o = 0; o < 8 && !nx; o++) { const di = (today + o) % 7; const c = list.filter(x => x.di === di && (o > 0 || mins(x.st) > nowM)).sort((a, b) => a.st.localeCompare(b.st))[0]; if (c) nx = { o, di, x: c }; }
  const nxHtml = nx ? `<div class="rest nextBox"><span class="nxL">Sıradaki dersiniz</span><b>${nx.o === 0 ? 'Bugün' : nx.o === 1 ? 'Yarın' : esc(ALL[nx.di][1])} · ${esc(nx.x.st)}</b>${nx.x.online ? '<span class="on">Online</span>' : ''}${multi && nx.x.tn ? `<span class="tn">${esc(nx.x.tn)}</span>` : ''}</div>` : '';
  const sumBody = nxHtml + T.map((t, ti) => {
    const L = t.last, H = (t.history || []).filter(x => x.topic);
    if (!(L && (L.topic || L.hw)) && !H.length) return '';
    const hwBtn = L && L.hw ? `<button type="button" class="hwb${L.hw_done ? ' on' : ''}" data-hw="${ti}">${L.hw_done ? '✓ Ödevi yaptım' : 'Ödevi yaptım olarak işaretle'}</button>` : '';
    const hist = H.length ? `<details class="hist"><summary>İşlenen konular (${H.length})</summary><ul>${H.map(x => `<li><span>${x.d ? esc(fmtD(x.d)) : ''}</span>${esc(x.topic)}</li>`).join('')}</ul></details>` : '';
    return `<div class="rest lastBox"><div class="lbT">Son ders${multi ? ' · ' + esc(tName(t)) : ''}${L && L.date ? ' · ' + esc(fmtD(L.date)) : ''}</div>${L && L.topic ? `<div><i>İşlenen konu:</i> ${esc(L.topic)}</div>` : ''}${L && L.hw ? `<div><i>Ödev:</i> ${esc(L.hw)}</div>` : ''}${hwBtn}${hist}</div>`;
  }).join('');
  /* özet (sıradaki ders, ödev, işlenen konular) reels'in ilk sayfası olarak */
  if (sumBody) $('sFeed').insertAdjacentHTML('afterbegin', `<div class="post" data-day="-1"><section class="day sumDay"><div class="dh"><h2>Merhaba ${esc((stuData && stuData.name) || '')}</h2><small>Özet</small></div>${sumBody}</section>${sPoster('Özet', 'Programım')}</div>`);
  $('sLast').innerHTML = '';
  $('sDays').innerHTML = ''; $('sWk').hidden = true;
  feedInit('sFeed'); tutS();

  const files = [];
  T.forEach(t => (t.files || []).forEach(n => { if (n.file_path || okLink(n.link_url)) files.push(Object.assign({}, n, { tn: multi ? tName(t) : '' })); }));
  files.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  stuFiles = files;
  sLibG = libFix(files, sLibG);
  const scard = n => `<div class="ncard${LSEL.stu.sel === n.id ? ' sel' : ''}" data-pid="${esc(n.id)}"><small>${esc(fmtDT(n.created_at))}${n.tn ? `<span class="ntag">${esc(n.tn)}</span>` : ''}${isSaved(n.id) ? '<i class="svd" aria-label="Kaydedildi">🔖</i>' : ''}</small>${n.body ? `<div class="nb">${esc(n.body)}</div>` : ''}<div class="nf">${fileBtns(n, 'data-sopen')}</div></div>`;
  const tutN = feedTut('sNFeed', String(sLibG));
  $('sFiles').innerHTML = libPager(files, scard, { poster: sPoster }, 'sNFeed');
  feedInit('sNFeed'); tutN();
  $('skFeed').querySelector('.poster').outerHTML = sPoster('Hedefe koş', 'Koş'); $('soFeed').querySelector('.poster').outerHTML = sPoster('Oyna, öğren', 'Oyunlarım');
  if (SFEED[spage] === 'skFeed' || SFEED[spage] === 'soFeed') feedSize(SFEED[spage]);
}
let stuFiles = [];
function openAddTeacher() { toast(tokenMode ? 'Yeni öğretmeninizin gönderdiği bağlantıya dokunmanız yeterli; dersler burada birleşir.' : 'Bu saate ders eklemek için öğretmeninizle görüşün.'); }
$('sProg').addEventListener('click', e => { if (e.target.closest('.sadd')) openAddTeacher(); });
$('stuV').addEventListener('click', async e => {
  const b = e.target.closest('[data-hw]'); if (!b || !sb || !stuData) return;
  const t = (stuData.teachers || [])[+b.dataset.hw]; if (!t || !t.last) return;
  const done = !t.last.hw_done; b.disabled = true; buzz();
  const r = t._tok ? await sb.rpc('token_hw', { p_token: t._tok, p_done: done }) : await sb.rpc('student_hw', { p_teacher: t.teacher_id, p_done: done });
  b.disabled = false;
  if (r.error || r.data === false) { toast('Kaydedilemedi, internet bağlantınızı kontrol edin.'); return; }
  t.last.hw_done = done; if (tokenMode) saveTok(); else saveStu();
  b.classList.toggle('on', done); b.textContent = done ? '✓ Ödevi yaptım' : 'Ödevi yaptım olarak işaretle';
  toast(done ? '👏 Ödev yapıldı olarak işaretlendi. Öğretmeniniz görecek.' : 'İşaret kaldırıldı');
});
$('sFiles').addEventListener('click', e => { const gb = e.target.closest('.gchips button'); if (gb) { sLibG = gb.dataset.g; renderStudent(); return; } libTap(e, 'stu'); });
$('sAbar').addEventListener('click', e => libAct(e, 'stu'));
$('sOut').onclick = async () => {
  if (tokenMode) {
    if (!confirm('Bu telefondaki öğrenci bağlantıları silinsin mi? Tekrar görmek için öğretmeninizin gönderdiği bağlantıya dokunmanız gerekir.')) return;
    saveTokens([]); try { localStorage.removeItem(TSK); } catch (e) {} tokenMode = false; uiMode = null; stuData = null;
    try { history.replaceState(null, '', location.pathname); } catch (e) {} setManifest();
    if (me) openApp(me); else showAuth(); return;
  }
  userOut = true; if (sb) try { await sb.auth.signOut(); } catch (e) {}
};

/* teacher: invite codes in the lesson sheet */
const waLink = (name, url) => 'https://wa.me/?text=' + encodeURIComponent(`Merhaba! ${name} için ders programı ve ders notları bu bağlantıda: ${url}\nBağlantıya dokunmanız yeterli, kayıt ya da şifre gerekmez. İsterseniz “Ana ekrana ekle” ile uygulama gibi kullanabilirsiniz.`);
let stuCodeFor = '';
const stuUrl = tk => ADRES + '/?o=' + tk;
async function showStuCode(name, renew) {
  stuCodeFor = name || '';
  const box = $('edStu');
  if (!name || !sb || uiMode !== 'teacher') { box.hidden = true; return; }
  box.hidden = false; $('edStuP').textContent = 'Yükleniyor…'; $('edStuA').innerHTML = '';
  let r; try { r = await sb.rpc('student_token', { p_name: name, p_new: !!renew }); } catch (e) { r = { error: e }; }
  if (stuCodeFor !== name) return;
  if (r.error || !r.data) { $('edStuP').textContent = 'Bağlantı alınamadı, internet bağlantınızı kontrol edin.'; return; }
  const url = stuUrl(r.data);
  $('edStuP').textContent = `${name} bu bağlantıya dokununca ders saatlerini ve paylaştığınız notları görür. Kayıt ya da şifre gerekmez.`;
  $('edStuA').innerHTML = `<a class="waBtn" target="_blank" rel="noopener" aria-label="WhatsApp ile gönder" title="WhatsApp ile gönder" href="${esc(waLink(name, url))}"><svg viewBox="0 0 32 32" aria-hidden="true"><path class="wa-b" d="M16 3.2C9 3.2 3.3 8.8 3.3 15.7c0 2.3.6 4.5 1.8 6.4L3.2 28.8l6.9-1.8c1.8 1 3.9 1.5 5.9 1.5 7 0 12.7-5.6 12.7-12.6S23 3.2 16 3.2z"/><path class="wa-p" d="M11.6 9.6c-.3-.6-.6-.6-.9-.6h-.8c-.3 0-.7.1-1.1.5-.4.4-1.4 1.4-1.4 3.4s1.5 3.9 1.7 4.2c.2.3 2.8 4.5 6.9 6.1 3.4 1.3 4.1 1.1 4.8 1 .7-.1 2.4-1 2.7-1.9.3-.9.3-1.7.2-1.9-.1-.2-.4-.3-.8-.5s-2.4-1.2-2.7-1.3c-.4-.1-.6-.2-.9.2-.3.4-1 1.3-1.3 1.5-.2.3-.5.3-.9.1-.4-.2-1.7-.6-3.2-2-1.2-1.1-2-2.4-2.2-2.8-.2-.4 0-.6.2-.8l.6-.7c.2-.2.3-.4.4-.7.1-.3.1-.5 0-.7-.1-.2-.9-2.2-1.3-3.1z"/></svg></a><button type="button" class="btn sec" data-sc="copy" data-url="${esc(url)}">Kopyala</button><button type="button" class="btn sec" data-sc="new">Yenile</button>`;
}
$('edStuA').addEventListener('click', async e => {
  const b = e.target.closest('button[data-sc]'); if (!b) return;
  const name = stuCodeFor; if (!name) return;
  if (b.dataset.sc === 'copy') {
    try { await navigator.clipboard.writeText(b.dataset.url); toast('Bağlantı kopyalandı'); } catch (err) { toast(b.dataset.url); }
    return;
  }
  if (!confirm(name + ' için yeni bağlantı oluşturulsun mu? Eski bağlantı artık çalışmaz.')) return;
  b.disabled = true; await showStuCode(name, true); toast('Yeni bağlantı hazır, öğrenciye tekrar gönderin');
});

$('ntSh').addEventListener('change', () => { ntShTouched = true; $('ntE').textContent = ''; });
$('ntS').addEventListener('input', () => { if (!ntShTouched && !curNote) $('ntSh').value = $('ntS').value.trim() ? 'student' : 'all'; });

/* ---------- payments ---------- */
const TL = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 2, minimumFractionDigits: 0 });
const money = v => TL.format(v || 0);
const ym = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
let mSel = ym(new Date()), curPay = null;
const monthName = m => { const [y, mo] = m.split('-').map(Number); return new Date(y, mo - 1, 1).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }); };
const shiftMonth = (m, k) => { const [y, mo] = m.split('-').map(Number); return ym(new Date(y, mo - 1 + k, 1)); };
function parseAmt(v) {
  v = String(v || '').replace(/[\s₺]|TL/gi, '');
  if (!v) return null;
  if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, '');
  const n = Number(v);
  return isFinite(n) ? Math.round(n * 100) / 100 : NaN;
}
const amtStr = v => String(Math.round(v * 100) / 100).replace('.', ',');
function payStudents() {
  const m = new Map();
  Object.values(slots).forEach(v => m.set(sid(v.name), v.name));
  Object.entries(fees).forEach(([k, v]) => { if (!m.has(k)) m.set(k, v.name); });
  pays.filter(p => p.month === mSel).forEach(p => { if (!m.has(p.sid)) m.set(p.sid, p.name); });
  Object.entries(marks).forEach(([key, x]) => { if (key.startsWith(mSel) && !m.has(x.sid)) m.set(x.sid, x.name); });
  return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1], 'tr'));
}
const paidOf = k => pays.filter(p => p.month === mSel && p.sid === k).reduce((a, p) => a + p.amount, 0);
/* ---- ödeme dönemi: "Ödeme al" denince ders sayacı sıfırlanır; sayaç son ödemeden sonra yapılan dersleri sayar ---- */
const hm = d => String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0');
const nowStamp = () => { const d = new Date(); return ymd(d) + ' ' + hm(d); };
const markStamp = key => key.slice(0, 10) + ' ' + (key.split('-').pop() || '0000');
const payCut = p => p.upto || (p.created_at ? (d => ymd(d) + ' ' + hm(d))(new Date(p.created_at)) : (p.paid_on || '0000-00-00') + ' 2359');
/* en yeni ödeme başta: alınış sırasına göre. Dersi önceden ✓ yapılıp parası alınan ödemenin kesimi ileri tarihte olabilir; sonraki ödeme onun gerisine düşmesin diye kesim de hiç geri gitmez */
const odSira = p => Date.parse(p.created_at || (p.paid_on || '1970-01-01') + 'T23:59') || 0;
const paysOf = k => pays.filter(p => p.sid === k).sort((a, b) => odSira(b) - odSira(a) || payCut(b).localeCompare(payCut(a)));
const sonKesim = k => paysOf(k).reduce((m, p) => payCut(p) > m ? payCut(p) : m, '');
const legacyAdj = k => Object.entries(adj).filter(([x]) => x.startsWith(k + '|') && /^\d{4}-\d{2}$/.test(x.slice(k.length + 1)) && !pesinAy(k, x.slice(k.length + 1))).reduce((a, [, v]) => a + v, 0);
/* ---- peşin dönemleri: peşinken ✓ yapılan ders ödenmiş sayılır ve öğrenci aylığa geçse de öyle kalır. ara: biten dönemler [başlangıç ya da null, bitiş, ders ücreti]; bas: süren dönemin başlangıcı.
   pesinF(k): dersin saatini alır, peşin ödendiyse ücretini, ödenmediyse 0 verir */
const pesinAcik = k => { const f = fees[k] || {}; return !!f.pesin && f.per > 0; };
const pesinAra = k => { const f = fees[k] || {}; return Array.isArray(f.ara) ? f.ara : []; };
function pesinF(k) {
  const A = pesinAra(k), acik = pesinAcik(k), b = acik ? fees[k].bas || sonKesim(k) : '';
  return st => { const x = A.find(([a, z]) => (!a || st > a) && st <= z); return x ? +x[2] || (fees[k] || {}).per || 0 : acik && st > b ? fees[k].per : 0; };
}
const pesinBiten = (k, m) => pesinAra(k).filter(([a, z]) => (!a || a.slice(0, 7) <= m) && z.slice(0, 7) >= m).pop();   /* o aya değen, bitmiş son dönem */
const pesinAy = (k, m) => (pesinAcik(k) && (fees[k].bas || '').slice(0, 7) <= m) || !!pesinBiten(k, m);
/* o ay peşin ödenen dersler: [işaret, ücret], elle eklenen ya da düşülen ders (ex) ve toplam tutar */
function otoOde(k, m) {
  const F = pesinF(k), l = ogrIs(k).filter(([key, x]) => key.startsWith(m) && x.status === 'done').map(([key]) => [key, F(markStamp(key))]).filter(x => x[1] > 0).sort((a, b) => a[0] < b[0] ? 1 : -1);
  const ex = pesinAy(k, m) ? adj[k + '|' + m] || 0 : 0, per = +(pesinBiten(k, m) || [])[2] || (fees[k] || {}).per || 0;
  return { l, ex, per, n: l.length + ex, tutar: Math.max(0, l.reduce((a, x) => a + x[1], 0) + ex * per) };
}
/* peşine geçen öğrencinin aylıktan kalan borcu */
const pesinBorc = k => pesinAcik(k) && fees[k].bas ? Math.max(0, periodOf(k).debt) : 0;
const ucretRow = (k, name, f) => ({ user_id: me.id, sid: k, name, per_lesson: f.per || null, monthly: f.monthly || null, pay_mode: f.pesin ? 'pesin' : 'aylik', pesin_bas: f.bas || null, pesin_ara: f.ara && f.ara.length ? f.ara : null, updated_at: new Date().toISOString() });
/* ders başı ücretle aylık ödeyenler dönemle hesaplanır; peşin ödeyenler ve sabit aylık ücretliler eskisi gibi ay ay */
const isPeriod = k => { const f = fees[k] || {}; return !(f.pesin && f.per > 0) && !(!(f.per > 0) && f.monthly > 0); };
/* ödeme alındıktan SONRA ✓ yapılan ama saati ödemeden önce olan dersler: o ödemede sayılmamıştı, sonraki döneme geçer (yoksa hiç sayılmaz).
   Elle eklenmiş ders varsa önce onunla eşleşir ki aynı ders iki kez sayılmasın */
function gecDers(k) {
  const F = pesinF(k), S = ogrIs(k).filter(([, m]) => m.status === 'done').map(([key]) => markStamp(key)).filter(x => !F(x));
  let on = '', gec = 0, kalan = 0, ek = (adj[k + '|p:0'] || 0) + legacyAdj(k);
  paysOf(k).reverse().forEach(p => {
    const c = payCut(p) > on ? payCut(p) : on, n = S.filter(x => x > on && x <= c).length;
    gec = p.lessons == null ? 0 : Math.max(0, n + kalan + gec + Math.min(0, ek) - p.lessons - (p.left || 0));
    on = c; kalan = p.left || 0; ek = adj[k + '|p:' + p.id] || 0;
  });
  return gec;
}
function periodOf(k) {
  const last = paysOf(k)[0] || null, cut = sonKesim(k), F = pesinF(k);
  const stamps = ogrIs(k).filter(([key, m]) => m.status === 'done' && markStamp(key) > cut && !F(markStamp(key))).map(([key]) => markStamp(key)).sort();
  const dates = stamps.map(x => x.slice(0, 10));
  const pk = k + '|p:' + (last ? last.id : '0');
  const extra = (adj[pk] || 0) + (last ? 0 : legacyAdj(k));
  /* eksik ödemede ödenmeyen dersler sonraki döneme ders olarak geçer (left); tam derse denk gelmeyen para farkı rest */
  const left = last && last.left ? last.left : 0, gec = gecDers(k);
  const count = Math.max(0, dates.length + extra + left + gec), per = (fees[k] || {}).per || 0;
  const carry = !last ? 0 : last.rest != null ? last.rest : last.owed != null ? Math.round((last.owed - last.amount) * 100) / 100 : 0;
  return { last, stamps, dates, marksN: dates.length, legacy: last ? 0 : legacyAdj(k), left, gec, pk, count, carry, debt: Math.round((carry + count * per) * 100) / 100 };
}
/* ödeme bölüşümü: borç (owed) ve ödenen tutardan kaç ders ödendi, kaç ders sonraki döneme kaldı */
function paySplit(owed, amt, count, per) {
  const remain = Math.round((owed - amt) * 100) / 100;
  const left = per > 0 && remain > 0 ? Math.min(count, Math.floor(remain / per + 1e-9)) : 0;
  const rest = Math.round((remain - left * per) * 100) / 100, paidN = Math.max(0, count - left);
  return { left, rest, lessons: paidN, note: paidN > 0 ? paidN + ' ders' : (count ? 'Kısmi ödeme' : '') };
}
/* bu ay alınan ve bekleyen toplamlar (Ödemeler ve Ana Sayfa aynı hesabı kullanır) */
function payTotals() {
  let got = 0, wait = 0;
  payStudents().forEach(([k]) => {
    const f = fees[k] || {}, pd = paidOf(k); got += pd + otoOde(k, mSel).tutar;
    if (pesinAcik(k)) wait += pesinBorc(k);
    else if (isPeriod(k)) wait += Math.max(0, periodOf(k).debt);
    else wait += Math.max(0, (f.monthly || 0) - pd);
  });
  return { got, wait };
}
let payWait = false;
function renderPay() {
  const ae = document.activeElement;
  if (ae && ae.tagName === 'INPUT' && $('payL').contains(ae)) { payWait = true; return; }
  payWait = false;
  $('mT').textContent = monthName(mSel);
  /* bilgiler gizliyken kutular kalır, içlerindeki tutar ve sayılar ••• görünür */
  const H = '•••';
  const list = payStudents();
  /* yeniden çizince en başa dönmesin: ekranda hangi öğrenci varsa ona geri dön */
  let keepSid = null; const of = $('payFeed');
  { const c = bakilan(of), sec = c && c.querySelector('.ppage'); keepSid = sec ? sec.dataset.sid : null; }
  let exp = 0, got = 0, doneAll = 0;
  const rows = list.map(([k, name]) => {
    if (isPeriod(k)) { doneAll += doneOf(k); return periodCard(k, name, list.findIndex(x => x[0] === k), H); }
    const f = fees[k] || {}, done = doneOf(k), pes = pesinAcik(k), borc = pes ? pesinBorc(k) : 0;
    const paid = paidOf(k) + otoOde(k, mSel).tutar, fee = pes ? paid : f.per > 0 ? f.per * done : (f.monthly || 0);
    doneAll += done;
    got += paid; if (fee > 0) exp += fee;
    const st = borc > 0 ? ['c-part', 'Kalan ' + money(borc)] : pes ? (fee > 0 ? ['c-ok', 'Peşin ödendi'] : ['c-none', 'Ders yok']) : fee <= 0 ? (paid > 0 ? ['c-ok', 'Ödendi'] : ['c-none', f.per > 0 ? 'Ders yok' : 'Ücret girilmedi']) : paid >= fee ? ['c-ok', 'Ödendi'] : paid > 0 ? ['c-part', 'Kalan ' + money(fee - paid)] : ['c-no', 'Ödenmedi'];
    const pl = pays.filter(p => p.month === mSel && p.sid === k);
    const row = (l, v, cls) => `<div class="pr${cls ? ' ' + cls : ''}"><span>${l}</span>${v}</div>`;
    const isM = !(f.per > 0) && f.monthly > 0;
    return `<div class="post" data-day="${list.findIndex(x => x[0] === k)}"><section class="day ppage" data-sid="${esc(k)}" data-name="${esc(name)}"${borc > 0 ? ' data-borc="1"' : ''}><div class="ph"><b>${esc(name)}</b><span class="chip ${hide ? 'c-none' : st[0]}">${hide ? H : esc(st[1])}</span></div>
      ${row('Ödeme şekli', `<span class="pmode" role="group" aria-label="${esc(name)} ödeme şekli"><button type="button" data-pmode="aylik" class="${pes ? '' : 'on'}">Aylık</button><button type="button" data-pmode="pesin" class="${pes ? 'on' : ''}">Peşin</button></span>`)}
      ${hide ? row(isM ? 'Aylık ücret' : 'Ders başı ücret', `<b>${H}</b>`) : row(isM ? 'Aylık ücret' : 'Ders başı ücret', isM ? `<b>${esc(money(f.monthly))}</b>` : `<label class="ped"><input class="pfee" inputmode="decimal" enterkeyhint="done" placeholder="Yazın" value="${f.per > 0 ? esc(amtStr(f.per)) : ''}" aria-label="${esc(name)} ders başı ücret"> ₺ <i aria-hidden="true">✎</i></label>`)}
      ${hide ? row('Bu ay yapılan ders', `<b>${H}</b>`) : row('Bu ay yapılan ders', `<label class="ped"><input class="pdone" inputmode="numeric" enterkeyhint="done" value="${done}" aria-label="${esc(name)} bu ay yapılan ders"> ders <i aria-hidden="true">✎</i></label>`)}
      ${row(pes ? 'Bu ay tutar' : 'Bu ay borç', `<b>${hide ? H : esc(money(fee))}</b>`, 'big')}
      ${row('Ödenen', `<b class="okc">${hide ? H : esc(money(paid))}</b>`)}
      ${borc > 0 ? row('Aylıktan kalan borç', `<b>${hide ? H : esc(money(borc))}</b>`) : ''}
      ${pes ? pesinList(k, H) + (pl.length ? `<div class="sep">Alınan ödemeler</div>${hide ? `<div class="gEmpty">${pl.length} ödeme · ${H}</div>` : pl.map(odeSatir).join('')}` : '') + (borc > 0 && !hide ? odeAl(name, borc) : '') : `<div class="sep">${esc(monthName(mSel))} ödemeleri</div>
      ${hide ? `<div class="gEmpty">${pl.length ? pl.length + ' ödeme · ' + H : 'Bu ay ödeme yok.'}</div>` : pl.length ? pl.map(odeSatir).join('') : '<div class="gEmpty">Bu ay ödeme yok.</div>'}
      ${otoOde(k, mSel).l.length ? pesinList(k, H) : ''}${hide ? '' : odeAl(name, fee - paid)}`}
      <div class="err pErr" role="alert"></div></section></div>`;
  });
  { const T = payTotals(); got = T.got; exp = T.wait; }
  teraziCiz(rows.length, got, exp, H);
  $('payInfo').textContent = hide ? monthName(mSel) + ' · Bilgiler gizli' : monthName(mSel) + ' · Alınan ' + money(got) + (exp > 0 ? ' · Bekleyen ' + money(exp) : '');
  $('pStats').innerHTML = `<div><small>Bu ay alınan</small><b>${esc(money(got))}</b></div><div><small>Bekleyen</small><b>${esc(money(exp))}</b></div><div><small>Yapılan ders</small><b>${doneAll}</b></div>`;
  $('payL').innerHTML = rows.length ? `<div class="feed" id="payFeed">${rows.join('')}</div>` : '<div class="blank">Henüz öğrenci yok. Ders programına öğrenci ekleyince burada görünür.</div>';
  if (rows.length) {
    const f = $('payFeed');
    const go = () => { const sec = keepSid && [...f.querySelectorAll('.post .ppage')].find(x => x.dataset.sid === keepSid); if (!sec) return; feedJump(f, sec.closest('.post').offsetTop - f.offsetTop); };
    go(); feedInit('payFeed'); go(); requestAnimationFrame(go);
  }
}
const odeSatir = p => `<div class="pyl2" data-pid="${esc(p.id)}"><span><b>${esc(money(p.amount))}</b> · ${esc(fmtD(p.paid_on))}${p.note ? ' · ' + esc(p.note) : ''}</span><button type="button" class="ic" data-pedit aria-label="Ödemeyi düzelt">✎</button><button type="button" class="ic" data-pdel aria-label="Ödemeyi sil">×</button></div>`;
const odeAl = (name, tutar) => `<div class="addp"><input class="pamt" inputmode="decimal" enterkeyhint="done" placeholder="Tutar" value="${tutar > 0 ? esc(amtStr(tutar)) : ''}" aria-label="${esc(name)} alınan tutar"><span>₺</span><button type="button" class="btn" data-padd>+ Ödeme al</button></div>`;
/* peşin öğrenci: ✓ işaretlenen her ders o anda ödenmiş sayılır; listede her ödeme tarihiyle görünür. Öğrenci aylığa geçince de bu liste kalır */
function pesinList(k, H) {
  const { l, ex, per, n } = otoOde(k, mSel), pes = pesinAcik(k);
  const hhmm = key => { const t = key.split('-').pop() || ''; return t.length === 4 ? t.slice(0, 2) + ':' + t.slice(2) : ''; };
  let h = `<div class="sep">${esc(monthName(mSel))} ${pes ? '' : 'peşin '}ödemeleri <small>(otomatik)</small></div>`;
  if (hide) return h + `<div class="gEmpty">${n > 0 ? n + ' ödeme · ' + H : 'Bu ay ödeme yok.'}</div>`;
  h += `<div class="otoL${pes ? '' : ' iki'}">` + l.map(([key, u]) => `<div class="pyl2 auto"><span><b>${esc(money(u))}</b> · ${esc(fmtD(key.slice(0, 10)))}${hhmm(key) ? ' · ' + hhmm(key) + ' dersi' : ''}</span></div>`).join('');
  if (ex) h += `<div class="pyl2 auto"><span>${ex > 0 ? '<b>' + esc(money(per * ex)) + '</b> · ' + ex + ' ders elle eklendi' : Math.abs(ex) + ' ders elle düşüldü (−' + esc(money(per * Math.abs(ex))) + ')'}</span></div>`;
  h += '</div>';
  if (!l.length && !ex) h += `<div class="gEmpty">Peşin ödüyor: dersi “✓ yapıldı” işaretlediğiniz anda ${per > 0 ? esc(money(per)) : 'ücreti'} ödenmiş sayılır.</div>`;
  return h;
}
/* ders başı ücretle aylık ödeyen öğrencinin kartı: son ödemeden beri yapılan dersler, borç, son ödemeler */
function periodCard(k, name, idx, H) {
  const f = fees[k] || {}, P = periodOf(k), per = f.per || 0, oto = otoOde(k, mSel), otoVar = oto.l.length > 0 || oto.ex !== 0, eskiPes = pesinAra(k).length > 0;
  const row = (l, v, cls) => `<div class="pr${cls ? ' ' + cls : ''}"><span>${l}</span>${v}</div>`;
  const st = P.debt < 0 ? ['c-ok', 'Fazla ödeme ' + money(-P.debt)] : P.debt > 0 ? (P.count === 0 ? ['c-part', 'Kalan ' + money(P.debt)] : ['c-no', 'Ödenmedi']) : per > 0 ? (P.last || otoVar ? ['c-ok', 'Ödendi'] : ['c-none', 'Ders yok']) : ['c-none', 'Ücret girilmedi'];
  const since = P.last ? 'Son ödemeden beri ders' : eskiPes ? 'Aylıkta yapılan ders' : 'Yapılan ders';
  const pl = paysOf(k).slice(0, 3);
  const line = p => `<div class="pyl2" data-pid="${esc(p.id)}"><span><b>${esc(money(p.amount))}</b> · ${esc(fmtD(p.paid_on))}${p.note ? '<br><small>' + esc(p.note) + '</small>' : ''}</span><button type="button" class="ic" data-pedit aria-label="Ödemeyi düzelt">✎</button><button type="button" class="ic" data-pdel aria-label="Ödemeyi sil">×</button></div>`;
  return `<div class="post" data-day="${idx}"><section class="day ppage" data-sid="${esc(k)}" data-name="${esc(name)}" data-period="1"><div class="ph"><b>${esc(name)}</b><span class="chip ${hide ? 'c-none' : st[0]}">${hide ? H : esc(st[1])}</span></div>
    ${row('Ödeme şekli', `<span class="pmode" role="group" aria-label="${esc(name)} ödeme şekli"><button type="button" data-pmode="aylik" class="on">Aylık</button><button type="button" data-pmode="pesin">Peşin</button></span>`)}
    ${hide ? row('Ders başı ücret', `<b>${H}</b>`) : row('Ders başı ücret', `<label class="ped"><input class="pfee" inputmode="decimal" enterkeyhint="done" placeholder="Yazın" value="${per > 0 ? esc(amtStr(per)) : ''}" aria-label="${esc(name)} ders başı ücret"> ₺ <i aria-hidden="true">✎</i></label>`)}
    ${hide ? row(since, `<b>${H}</b>`) : row(since, `<label class="ped"><input class="pdone" inputmode="numeric" enterkeyhint="done" value="${P.count}" aria-label="${esc(name)} ${since}"> ders <i aria-hidden="true">✎</i></label>`)}
    ${P.carry ? row(P.carry > 0 ? 'Önceki ödemeden kalan' : 'Önceki fazla ödeme', `<b>${hide ? H : esc(money(Math.abs(P.carry)))}</b>`) : ''}
    ${row('Borç', `<b>${hide ? H : esc(money(Math.max(0, P.debt)))}</b>`, 'big')}
    ${pl.length || !otoVar ? `<div class="sep">Son ödemeler</div>${hide ? `<div class="gEmpty">${pl.length ? pl.length + ' ödeme · ' + H : 'Henüz ödeme yok.'}</div>` : pl.length ? pl.map(line).join('') : `<div class="gEmpty">${eskiPes ? 'Aylığa geçtikten sonra ödeme yok.' : 'Henüz ödeme yok.'}</div>`}` : ''}
    ${otoVar ? pesinList(k, H) : ''}
    ${hide ? '' : odeAl(name, P.debt)}
    <div class="err pErr" role="alert"></div></section></div>`;
}
$('mPrev').onclick = () => { mSel = shiftMonth(mSel, -1); renderPay(); };
$('mNext').onclick = () => { mSel = shiftMonth(mSel, 1); renderPay(); };
function drawPayList() {
  const l = pays.filter(p => p.month === mSel && p.sid === curPay.sid);
  $('pyList').innerHTML = l.length ? `<div class="sep">${esc(monthName(mSel))} ödemeleri</div>` + l.map(p => `<div class="pyl"><span><b>${esc(money(p.amount))}</b> · ${esc(fmtD(p.paid_on))}${p.note ? ' · ' + esc(p.note) : ''}</span><button type="button" data-del="${esc(p.id)}" aria-label="Ödemeyi sil">×</button></div>`).join('') : '';
}
$('payL').addEventListener('focusout', () => { setTimeout(() => { if (payWait) renderPay(); }, 0); });
async function saveFee(inp) {
  const sec = inp.closest('.ppage'), k = sec.dataset.sid, name = sec.dataset.name, E = sec.querySelector('.pErr');
  const fee = parseAmt(inp.value), oldFee = fees[k] ? fees[k].per || 0 : 0;
  if (Number.isNaN(fee) || (fee !== null && fee < 0)) { E.textContent = 'Ücreti rakamla yazın (örn. 500).'; return; }
  E.textContent = '';
  if ((fee || 0) === oldFee) return;
  const r = await dbOp({ t: 'fees', a: 'upsert', row: ucretRow(k, name, Object.assign({}, fees[k], { per: fee || 0 })), key: k });
  if (r.error) { E.textContent = 'Kaydedilemedi, tekrar deneyin.'; return; }
  fees[k] = Object.assign(fees[k] || { name, monthly: 0 }, { name, per: fee || 0 });
  saveCache(); toast('Ücret kaydedildi'); setTimeout(renderPay, 0);
}
async function saveDone(inp) {
  const sec = inp.closest('.ppage'), k = sec.dataset.sid, E = sec.querySelector('.pErr');
  const v = inp.value.trim(), n = Number(v);
  if (!/^\d{1,3}$/.test(v)) { E.textContent = 'Ders sayısını rakamla yazın (örn. 4).'; return; }
  E.textContent = '';
  if (sec.dataset.period) {
    const P = periodOf(k), key = P.pk, old = adj[key] || 0, extra = n - P.marksN - P.legacy - P.left - P.gec;
    if (extra === old) return;
    if (Math.abs(extra) > 500) { E.textContent = 'Ders sayısı çok büyük.'; return; }
    const r = await dbOp({ t: 'lesson_adjust', a: 'upsert', row: { user_id: me.id, sid: k, month: key.slice(k.length + 1), extra, updated_at: new Date().toISOString() }, key });
    if (r.error) { E.textContent = 'Kaydedilemedi, tekrar deneyin.'; return; }
    if (extra) adj[key] = extra; else delete adj[key];
    saveCache(); toast('Ders sayısı kaydedildi'); setTimeout(renderPay, 0); return;
  }
  const key = k + '|' + mSel, old = adj[key] || 0, extra = n - monthMarks(k, 'done');
  if (extra === old) return;
  if (Math.abs(extra) > 500) { E.textContent = 'Ders sayısı çok büyük.'; return; }
  const r = await dbOp({ t: 'lesson_adjust', a: 'upsert', row: { user_id: me.id, sid: k, month: mSel, extra, updated_at: new Date().toISOString() }, key });
  if (r.error) { E.textContent = 'Kaydedilemedi, tekrar deneyin.'; return; }
  if (extra) adj[key] = extra; else delete adj[key];
  saveCache(); toast('Ders sayısı kaydedildi'); setTimeout(renderPay, 0);
}
$('payL').addEventListener('change', e => { if (e.target.classList.contains('pfee')) saveFee(e.target); else if (e.target.classList.contains('pdone')) saveDone(e.target); });
$('payL').addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
  e.preventDefault();
  if (e.target.classList.contains('pamt')) e.target.closest('.ppage').querySelector('[data-padd]').click();
  else if (e.target.classList.contains('peamt')) e.target.closest('.pyl2').querySelector('[data-psave]').click();
  else e.target.blur();
});
async function delPay(p) {
  const r = await dbOp({ t: 'payments', a: 'delete', m: { id: p.id }, key: p.id });
  if (r.error) { toast('Silinemedi, tekrar deneyin.'); return; }
  pays = pays.filter(x => x.id !== p.id); renderPay(); saveCache();
  toast('Ödeme silindi', async () => {
    const back = await dbOp({ t: 'payments', a: 'insert', row: { user_id: me.id, ...p }, key: p.id });
    if (!back.error) { pays = [p, ...pays]; renderPay(); saveCache(); }
  });
}
/* ödeme alınınca ders sayacı sıfırlanır; ödenen tutar kaç derse yetiyorsa o kadar ders ödenmiş sayılır, kalan dersler sonraki döneme geçer.
   Peşine geçmiş öğrencide yalnız aylıktan kalan borç ödenir: kesim, peşin döneminin başlangıcını geçmez ki peşin dersler ona katılmasın */
function odemeRow(k, name, amt, P) {
  const S = paySplit(P.debt, amt, P.count, (fees[k] || {}).per || 0), son = pesinAcik(k) && fees[k].bas ? fees[k].bas : nowStamp();
  return { id: uuid(), sid: k, name, amount: amt, paid_on: ymd(new Date()), month: ym(new Date()), note: S.note, lessons: S.lessons, left: S.left, rest: S.rest, upto: [son, ...P.stamps].sort().pop(), owed: P.debt, created_at: new Date().toISOString() };
}
$('payL').addEventListener('click', async e => {
  const sec = e.target.closest('.ppage'); if (!sec || !sb || !me) return;
  const k = sec.dataset.sid, name = sec.dataset.name, E = sec.querySelector('.pErr');
  const line = e.target.closest('.pyl2'), p = line && pays.find(x => x.id === line.dataset.pid);
  const mb = e.target.closest('[data-pmode]');
  if (mb) {
    const pes = mb.dataset.pmode === 'pesin', f = fees[k] || { name, monthly: 0, per: 0 };
    if (!!f.pesin === pes) return;
    if (pes && !(f.per > 0)) { E.textContent = 'Peşin için önce ders başı ücreti yazın.'; return; }
    const yeni = Object.assign({ monthly: 0, per: 0 }, f, { name, pesin: pes }), kes = sonKesim(k), ayAdj = Object.keys(adj).filter(x => x.startsWith(k + '|') && /^\d{4}-\d{2}$/.test(x.slice(k.length + 1)) && adj[x]), ay = x => x.slice(k.length + 1); let ode = null;
    if (pes) {
      /* aylıktan ödenmemiş ders varsa sorulur: ödendiyse ödenmiş sayılır, ödenmediyse borç olarak görünmeye devam eder */
      const P = periodOf(k), simdi = [nowStamp(), ...P.stamps].sort().pop(), yalnizDers = P.marksN === P.count && !P.carry;
      const odendi = P.count > 0 && P.debt > 0 && confirm(`${hide ? 'Bu öğrencinin' : name + ' için'} ödenmemiş ${P.count} ders${hide ? 'i' : ' (' + money(P.debt) + ')'} görünüyor. Bunlar da ödendi mi?\n\nTamam: ödenmiş sayılır.\nVazgeç: borç olarak kalır.`);
      if (odendi && !yalnizDers) ode = odemeRow(k, name, P.debt, P);
      /* peşin dönemi: hesap kapalıysa son ödemeden, değilse şimdiden başlar */
      yeni.bas = (odendi && yalnizDers) || (!P.count && !P.carry && !P.marksN) ? kes || null : simdi;
      /* aylıkken sayılan elle düzeltmeler peşin ders sanılmasın diye ilk dönemin hesabına geçer (toplam değişmez) */
      const E2 = ayAdj.filter(x => !pesinAy(k, ay(x)));
      if (E2.length) {
        const p0 = k + '|p:0', t = Math.max(-500, Math.min(500, E2.reduce((x, y) => x + adj[y], adj[p0] || 0))), yaz1 = (key, extra) => dbOp({ t: 'lesson_adjust', a: 'upsert', row: { user_id: me.id, sid: k, month: ay(key), extra, updated_at: new Date().toISOString() }, key });
        if ((await yaz1(p0, t)).error) { E.textContent = 'Kaydedilemedi, tekrar deneyin.'; return; }
        adj[p0] = t; for (const x of E2) { await yaz1(x, 0); delete adj[x]; }
      }
    } else {
      /* biten peşin dönemi saklanır: o derslerin ödemesi altta görünmeye devam eder, borç sayılmaz */
      const F = pesinF(k), b = f.bas || [kes, ...pesinAra(k).map(x => x[1])].sort().pop() || null, l = ogrIs(k).filter(([key, m]) => m.status === 'done' && F(markStamp(key)) && markStamp(key) > (b || '')).map(([key]) => markStamp(key));
      if (f.per > 0 && (l.length || ayAdj.some(x => !pesinBiten(k, ay(x)) && ay(x) >= (b || '').slice(0, 7)))) yeni.ara = [...pesinAra(k), [b, [nowStamp(), ...l].sort().pop(), f.per]];
      yeni.bas = null;
    }
    if (ode) { const o = await dbOp({ t: 'payments', a: 'insert', row: { user_id: me.id, ...ode }, key: ode.id }); if (o.error) { E.textContent = 'Kaydedilemedi, tekrar deneyin.'; return; } pays = [ode, ...pays]; }
    const r = await dbOp({ t: 'fees', a: 'upsert', row: ucretRow(k, name, yeni), key: k });
    if (r.error) { E.textContent = 'Kaydedilemedi, tekrar deneyin.'; return; }
    fees[k] = yeni; saveCache(); renderPay();
    toast(pes ? name + ' · peşin ödüyor' : name + ' · aylık ödüyor');
    return;
  }
  if (e.target.closest('[data-padd]')) {
    const amt = parseAmt(sec.querySelector('.pamt').value);
    if (amt === null || Number.isNaN(amt) || amt <= 0) { E.textContent = 'Alınan tutarı rakamla yazın (örn. 1500).'; return; }
    const btn = e.target.closest('[data-padd]'); btn.disabled = true;
    const row = sec.dataset.period || sec.dataset.borc ? odemeRow(k, name, amt, periodOf(k)) : { id: uuid(), sid: k, name, amount: amt, month: mSel, paid_on: ymd(new Date()), note: '' };
    const r = await dbOp({ t: 'payments', a: 'insert', row: { user_id: me.id, ...row }, key: row.id });
    btn.disabled = false;
    if (r.error) { E.textContent = 'Kaydedilemedi, tekrar deneyin.'; return; }
    pays = [row, ...pays]; document.activeElement && document.activeElement.blur && document.activeElement.blur(); renderPay(); saveCache();
    try { navigator.vibrate && navigator.vibrate(15); } catch (x) {}
    toast('✓ ' + name + ' · ' + money(amt) + ' ödeme alındı' + (sec.dataset.period ? (row.left ? ' · ' + row.left + ' ders sonraki döneme kaldı' : ' · ders sayacı sıfırlandı') : ''));
    return;
  }
  if (p && e.target.closest('[data-pdel]')) { delPay(p); return; }
  if (p && e.target.closest('[data-pedit]')) {
    line.innerHTML = `<input class="peamt" inputmode="decimal" value="${esc(amtStr(p.amount))}" aria-label="Tutar"><input class="pedate" type="date" value="${esc(p.paid_on || '')}" aria-label="Tarih"><button type="button" class="ic ok" data-psave aria-label="Kaydet">✓</button>`;
    line.classList.add('edit'); const i = line.querySelector('.peamt'); i.focus(); try { i.select(); } catch (x) {}
    return;
  }
  if (p && e.target.closest('[data-psave]')) {
    const amt = parseAmt(line.querySelector('.peamt').value), d = line.querySelector('.pedate').value;
    if (amt === null || Number.isNaN(amt) || amt <= 0) { E.textContent = 'Tutarı rakamla yazın.'; return; }
    if (!d) { E.textContent = 'Tarihi seçin.'; return; }
    const nw = Object.assign({}, p, { amount: amt, paid_on: d });
    if (p.owed != null && p.lessons != null) { const cnt = (p.lessons || 0) + (p.left || 0), S = paySplit(p.owed, amt, cnt, (fees[p.sid] || {}).per || 0); Object.assign(nw, { lessons: S.lessons, left: S.left, rest: S.rest, note: S.note }); }
    const r = await dbOp({ t: 'payments', a: 'upsert', row: { user_id: me.id, ...nw }, key: p.id });
    if (r.error) { E.textContent = 'Kaydedilemedi, tekrar deneyin.'; return; }
    E.textContent = ''; pays = pays.map(x => x.id === p.id ? nw : x);
    document.activeElement && document.activeElement.blur && document.activeElement.blur(); renderPay(); saveCache(); toast('Ödeme düzeltildi');
  }
});
$('payL').addEventListener('input', e => { const sec = e.target.closest('.ppage'); if (sec) sec.querySelector('.pErr').textContent = ''; });
$('pyX') && $('payL').addEventListener('click', e => {
  const b = e.target.closest('.prow'); if (!b) return;
  curPay = { sid: b.dataset.sid, name: b.dataset.name };
  const f = fees[curPay.sid] || {}, done = doneOf(curPay.sid), paid = paidOf(curPay.sid);
  const fee = f.per > 0 ? f.per * done : (f.monthly || 0);
  $('pyT').textContent = curPay.name; $('pyP').textContent = monthName(mSel) + ' · ✓ ' + done + ' ders yapıldı' + (f.per > 0 ? ' · borç ' + money(fee) : '');
  $('pyFee').value = f.per > 0 ? amtStr(f.per) : '';
  $('pyAmt').value = fee > paid ? amtStr(fee - paid) : '';
  $('pyDate').value = ymd(new Date()); $('pyNote').value = ''; $('pyE').textContent = '';
  drawPayList(); $('pyScrim').classList.add('open');
});
$('pyX').onclick = sheetClose('pyScrim');
$('pyScrim').addEventListener('click', e => { if (e.target === $('pyScrim')) $('pyScrim').classList.remove('open'); });
['pyFee', 'pyAmt'].forEach(id => $(id).addEventListener('input', () => $('pyE').textContent = ''));
$('pyList').addEventListener('click', async e => {
  const b = e.target.closest('button[data-del]'); if (!b || !sb) return;
  const p = pays.find(x => x.id === b.dataset.del); if (!p) return;
  const r = await dbOp({ t: 'payments', a: 'delete', m: { id: p.id }, key: p.id });
  if (r.error) { $('pyE').textContent = 'Silinemedi, tekrar deneyin.'; return; }
  pays = pays.filter(x => x.id !== p.id); drawPayList(); renderPay(); saveCache();
  toast('Ödeme silindi', async () => {
    const row = { id: uuid(), sid: p.sid, name: p.name, amount: p.amount, month: p.month, paid_on: p.paid_on, note: p.note };
    const back = await dbOp({ t: 'payments', a: 'insert', row: { user_id: me.id, ...row }, key: row.id });
    if (!back.error) { pays = [row, ...pays]; renderPay(); saveCache(); }
  });
});
$('pyF').addEventListener('submit', async e => {
  e.preventDefault();
  const E = $('pyE'), fee = parseAmt($('pyFee').value), amt = parseAmt($('pyAmt').value);
  if (Number.isNaN(fee) || (fee !== null && fee < 0)) { E.textContent = 'Ders başı ücreti rakamla yazın (örn. 500).'; return; }
  if (Number.isNaN(amt) || (amt !== null && amt <= 0)) { E.textContent = 'Alınan tutarı rakamla yazın (örn. 1500).'; return; }
  if (amt !== null && !$('pyDate').value) { E.textContent = 'Ödeme tarihini seçin.'; return; }
  if (!sb) { E.textContent = 'İnternete bağlanılamadı, birazdan tekrar deneyin.'; return; }
  const k = curPay.sid, name = curPay.name, oldFee = fees[k] ? fees[k].per || 0 : 0;
  $('pySave').disabled = true;
  try {
    if ((fee || 0) !== oldFee) {
      const r = await dbOp({ t: 'fees', a: 'upsert', row: ucretRow(k, name, Object.assign({}, fees[k], { per: fee || 0 })), key: k });
      if (r.error) throw r.error;
      fees[k] = Object.assign(fees[k] || { name, monthly: 0 }, { name, per: fee || 0 });
    }
    if (amt !== null) {
      const row = { id: uuid(), sid: k, name, amount: amt, month: mSel, paid_on: $('pyDate').value, note: $('pyNote').value.trim() };
      const r = await dbOp({ t: 'payments', a: 'insert', row: { user_id: me.id, ...row }, key: row.id });
      if (r.error) throw r.error;
      pays = [row, ...pays];
    }
    $('pyScrim').classList.remove('open'); renderPay(); saveCache();
    toast(amt !== null ? name + ': ' + money(amt) + ' ödeme kaydedildi' : name + ': ücret kaydedildi');
  } catch (err) { E.textContent = 'Kaydedilemedi, tekrar deneyin.'; }
  finally { $('pySave').disabled = false; }
});

/* ---------- açılış ekranı ---------- */
function hideSplash() {
  const S = $('splash'); if (!S || S.classList.contains('out')) return;
  setTimeout(() => { S.classList.add('out'); if (page === 'home' && !$('appV').hidden) try { renderHome(); } catch (e) {} setTimeout(() => { S.remove(); thLabels(); }, 450); }, Math.max(0, 6000 - performance.now()));
}

/* ---------- ana sayfa ---------- */
const TRM = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
function homeDate() { const n = new Date(); return n.getDate() + ' ' + TRM[n.getMonth()] + ' ' + ALL[(n.getDay() + 6) % 7][1]; }
/* Ana Sayfa'da görünenlerin seçimi ve sırası (iletki hep en üstte): telefonda ve hesapta saklanır, öteki cihazlara hesapla gelir (yeni olan geçerli) */
const EVK = 'krcEv', EV_AD = { bugun: ['📐', 'Gün İletkisi'], pay: ['💳', 'Bu Ay'], talep: ['📩', 'Ders Taleplerim'], kos: ['🏃', 'Koş'], oyun: ['🎮', 'Oyunlarım'], notes: ['📚', 'Kitaplık'] };
const evAd = k => k === 'talep' && ogrVeli() ? ['✏️', 'Ders Talebi'] : EV_AD[k];
const evHep = () => Object.keys(EV_AD).filter(k => k !== 'pay' || !noPay());
let EV = null, evGon = '';   // düzenleme açıkken { o: sıra, s: sürüklenen }; hesaba gönderilen son seçim
function evOku() {
  let y = null; try { y = JSON.parse(localStorage.getItem(EVK) || 'null'); } catch (e) {} if (!y || !me || y.u !== me.id) y = null;
  const h = me && me.user_metadata && me.user_metadata.ev; return h && Array.isArray(h.o) && (!y || +h.t > +y.t) ? h : y;
}
const evSira = () => { const e = evOku(), hep = evHep(); return e && Array.isArray(e.o) ? e.o.filter((k, i) => hep.includes(k) && e.o.indexOf(k) === i).sort((a, b) => (b === 'bugun') - (a === 'bugun')) : noPay() ? ['bugun', 'talep', 'kos', 'oyun'] : ['bugun', 'pay', 'talep']; };
function evGonder() {   /* internet yoksa sonraki açılışta gönderilir */
  const e = evOku(), h = me && me.user_metadata && me.user_metadata.ev; if (!e || !sb || !sb.auth.updateUser || !me || !me.user_metadata || (h && +h.t >= +e.t) || evGon === me.id + e.t || navigator.onLine === false) return;
  evGon = me.id + e.t; Promise.resolve(sb.auth.updateUser({ data: { ev: { t: e.t, o: e.o } } })).then(r => { if (r && r.error) evGon = ''; }, () => { evGon = ''; });
}
const evYaz = () => { try { localStorage.setItem(EVK, JSON.stringify({ u: me && me.id, t: Date.now(), o: EV.o })); } catch (e) {} };
function evAc() { if (EV || page !== 'home' || !me) return; EV = { o: evSira(), s: null }; buzz(); renderHome(); klavOdak(document.querySelector('.evB')); }
function evBit() { if (!EV) return; EV = null; renderHome(); evGonder(); klavOdak(document.querySelector('#hFeed [data-evac]')); }
function evCiz() {
  const kalan = evHep().filter(k => !EV.o.includes(k)), sat = (k, ek) => { const [i, a] = evAd(k); return `<li class="evS" data-k="${k}">${ek ? `<button type="button" class="evE" data-evekle="${k}" aria-label="${a}: ekle"></button>` : `<button type="button" class="evX" data-evsil="${k}" aria-label="${a}: kaldır"></button>`}<span><i aria-hidden="true">${i}</i>${a}</span>${ek || k === 'bugun' ? '' : `<button type="button" class="evT" data-evt="${k}" aria-label="${a}: taşı (yukarı ve aşağı ok)"></button>`}</li>`; };
  $('homeV').innerHTML = `<div class="phead"><div class="pr1"><h1 style="--w:12.4">Ana Sayfayı Düzenle</h1></div><div class="pr2"><div class="pinfo tek">Sürükleyerek sıralayın</div><button type="button" class="btn evB" data-evbit>Bitti</button></div></div><div class="sbars hbars" aria-hidden="true"></div>`
    + `<div class="feed" id="hFeed"><div class="post" data-day="0"><section class="day hpage evP"><h3>Ana Sayfa’da Görünenler</h3>${EV.o.length ? `<ul class="evL">${EV.o.map(k => sat(k)).join('')}</ul>` : '<p class="hEmpty">Ana Sayfa boş. Aşağıdan ekleyin.</p>'}${kalan.length ? `<h3>Ekleyebilecekleriniz</h3><ul>${kalan.map(k => sat(k, 1)).join('')}</ul>` : ''}</section></div></div>`;
  feedSize('hFeed');
}
{ /* basılı tutma (0,5 sn): düzenleme açılır; parmak kalkınca altındaki düğmeye basılmış sayılmaz */
  const H = $('homeV'); let z = 0, x = 0, y = 0, yut = false; const dur = () => { clearTimeout(z); z = 0; };
  H.addEventListener('pointerdown', e => { yut = false; dur(); if (EV || e.button || !e.target.closest('.gA,.gH')) return; x = e.clientX; y = e.clientY; z = setTimeout(() => { z = 0; yut = true; evAc(); }, 500); });
  H.addEventListener('pointermove', e => { if (z && Math.hypot(e.clientX - x, e.clientY - y) > 10) dur(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => H.addEventListener(t, dur)); document.addEventListener('scroll', dur, true);
  H.addEventListener('contextmenu', e => { if (e.target.closest('.gA,.gH,.hCard')) e.preventDefault(); });
  H.addEventListener('click', e => {
    if (yut && e.detail) { yut = false; e.preventDefault(); e.stopPropagation(); return; }
    const b = e.target.closest('[data-evac],[data-evbit],[data-evsil],[data-evekle]'); if (!b) return; e.stopPropagation(); const d = b.dataset;
    if ('evac' in d) evAc(); else if ('evbit' in d) evBit(); else if (EV) { const k = d.evsil || d.evekle, i = EV.o.indexOf(k); buzz(); if (d.evsil) EV.o.splice(i, 1); else if (k === 'bugun') EV.o.unshift(k); else EV.o.push(k); evYaz(); evCiz(); klavOdak(document.querySelector(`[data-${d.evsil ? 'evekle' : 'evsil'}="${k}"]`)); }
  }, true);
  /* sürükleyerek sıralama: satır parmağı izler, yarısını geçtiği komşusu yer değiştirir (tutulan satır sökülmez, sökülürse tarayıcı parmağı bırakır) */
  H.addEventListener('pointerdown', e => { const b = e.target.closest('.evT'); if (!b || !EV || e.button) return; e.preventDefault(); const li = b.closest('li'); EV.s = { li, y: e.clientY, id: e.pointerId }; li.classList.add('tut'); try { b.setPointerCapture(e.pointerId); } catch (x) {} });
  H.addEventListener('pointermove', e => {
    const S = EV && EV.s; if (!S || e.pointerId !== S.id) return; const li = S.li; let d = e.clientY - S.y;
    const git = (n, on) => { const a = li.offsetTop; if (on) li.after(n); else li.before(n); S.y += li.offsetTop - a; d = e.clientY - S.y; buzz(); };
    for (let n; (n = li.nextElementSibling) && d > n.offsetHeight / 2;) git(n, false);
    for (let n; (n = li.previousElementSibling) && n.dataset.k !== 'bugun' && -d > n.offsetHeight / 2;) git(n, true);
    li.style.transform = `translateY(${d}px)`;
  });
  const birak = e => { const S = EV && EV.s; if (!S || e.pointerId !== S.id) return; EV.s = null; S.li.classList.remove('tut'); S.li.style.transform = ''; const o = [...H.querySelectorAll('.evL li')].map(l => l.dataset.k); if (o.join() !== EV.o.join()) { EV.o = o; evYaz(); } };
  H.addEventListener('pointerup', birak); H.addEventListener('pointercancel', birak);
  H.addEventListener('keydown', e => {
    if (EV && e.key === 'Escape') { evBit(); return; }
    const b = e.target.closest && e.target.closest('.evT'), yon = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0; if (!b || !yon || !EV) return; e.preventDefault(); e.stopPropagation();
    const k = b.dataset.evt, i = EV.o.indexOf(k), j = i + yon; if (j < 0 || j >= EV.o.length || EV.o[j] === 'bugun') return; EV.o.splice(i, 1); EV.o.splice(j, 0, k); evYaz(); evCiz(); const n = document.querySelector(`[data-evt="${k}"]`); if (n) n.focus({ preventScroll: true });
  });
}
function renderHome() {
  const box = $('homeV'); if (!box) return;
  if (!gunT && page === 'home' && !$('appV').hidden && !document.querySelector('#splash:not(.out)')) gunT = performance.now();   /* uygulama açılınca güneş bir kez yerine yürür */
  if (EV) { if (!EV.s) evCiz(); return; }
  evGonder();
  const h = new Date().getHours(), hi = h < 5 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
  const stu = selfStu() || (me && me.user_metadata && me.user_metadata.kind === 'parent'), ilkAd = ((me && me.user_metadata && me.user_metadata.full_name) || '').trim().split(/\s+/)[0], who = stu ? (greet || ilkAd ? ' ' + (greet || ilkAd) : '') : (greet ? ' ' + greet + ' Hocam' : ' Hocam');
  const ti = (new Date().getDay() + 6) % 7, [d, , list] = DAYS[ti], dt = weekDate(ti);
  const now = String(h).padStart(2, '0') + ':' + String(new Date().getMinutes()).padStart(2, '0');
  const les = list.map(s => ({ s, v: slots[key(d, s)], m: isaretOf(dt, key(d, s)) })).filter(x => x.v);
  const nx = les.find(x => x.s[1] > now && !x.m);
  const nm = x => hide ? 'Ders' : esc(x.v.name);
  const [gn, ay, gad] = homeDate().split(' ');   /* altında ad, tarih ve ders sayısı (logo alttaki Ana Sayfa sekmesinde); dar ekranda sığmayan parça (önce ders sayısı, sonra gün adı) görünmez */
  const title = `<div class="phead hb"><div class="pr1"><h1 class="hHi" style="--w:${(emGen(hi + who + ' 👋') * 1.02).toFixed(2)}">${hi}${esc(who)} 👋</h1></div><div class="pr2"><div class="pinfo hbI"><button type="button" class="pname" data-act="brand">${adHtml(brand1, brand2, renk1, renk2)}</button> <span>· ${gn} ${ay}</span> <span>${gad}</span> <span>· ${les.length ? les.length + ' ' : ''}${stu ? 'çalışma' : 'ders'}${les.length ? '' : ' yok'}</span></div><button type="button" class="gDz" data-evac>Düzenle</button></div></div><div class="sbars hbars" aria-hidden="true"></div>`;
  /* bildirimler: üstte tek satırlık şerit; birden çoksa sırayla (düğmesindeki sayı kalanları gösterir) */
  const kp = kopuk(), B = [
    kp.length && `<button type="button" class="hCard" data-hours><span class="hH">⚠️ Saati Olmayan ${kp.length} Ders <span>Düzelt ›</span></span><span class="hEmpty">${hide ? 'Bilgiler gizli.' : kp.slice(0, 4).map(k => `${ALL.find(a => a[0] === k.slice(0, 3))[1]} ${kSaat(k)} ${esc(slots[k].name)}`).join(' · ') + (kp.length > 4 ? ` ve ${kp.length - 4} ders daha` : '')}</span></button>`,
    sikYeni() && sikKart(), !ogrVeli() && (talYeni() || kesBekleyen()) && talKart().replace(/<br>/g, ' · '),
    isAnon() && '<button type="button" class="hCard" id="anonBar"><span class="hH">💾 Programınızı Kaydedin <span>Ekle ›</span></span><span class="hEmpty">E-postanızı ekleyin, her cihazda açılsın.</span></button>',
    kesSorulur() && kesSoru()
  ].filter(Boolean);
  const bi = B.length ? `<div class="gBi">${B[gunBi % B.length]}${B.length > 1 ? `<button type="button" class="gBn" data-gbn aria-label="Sonraki bildirim, ${B.length} bildirim var">+${B.length - 1}</button>` : ''}</div>` : '';
  /* halkalar: hangileri, hangi sırayla görüneceğini kullanıcı seçer (basılı tutunca düzenlenir). [içindeki yazı, adı, alt yazı, doluluk 0–1, düğmenin işi] */
  const IK = { talep: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>', iste: '<path d="M4 20l1-4L16.5 4.5l3 3L8 19z"/><path d="m14 7 3 3"/>', oyun: '<rect x="2" y="7" width="20" height="11.5" rx="5.75"/><path d="M7.6 10.4v4.7M5.2 12.75H10M15.4 11.2h.01M18.2 14.2h.01"/>', notes: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>' };
  const K = {
    pay: () => { const m0 = mSel; mSel = ym(new Date()); const { got, wait } = payTotals(); mSel = m0; return [hide ? '•••' : esc(money(got)), 'Bu Ay', hide ? 'Gizli' : wait > 0 ? esc(money(wait)) + ' bekliyor' : 'Bekleyen yok', hide || !(got + wait > 0) ? 0 : got / (got + Math.max(0, wait)), 'data-go="pay"']; },
    talep: () => { if (ogrVeli()) return [talDurumT ? '✓' : '', 'Ders Talebi', !talDurumT ? 'Ders isteyin' : /gördü/.test(talDurumT) ? 'Öğretmen gördü' : 'Talep iletildi', talDurumT ? 1 : 0, 'data-talep', 'iste']; const n = talYeni(), kb = kesBekleyen(); return [n || kb || '', 'Talepler', n ? 'yeni talep' : kb ? 'yeni öğretmen' : 'Yeni yok', n + kb ? 1 : 0, 'data-taller']; },
    /* sınava kalan gün; sayaç çalışırken süre (tmTick ile canlı) */
    kos: () => { const x = EXAMS.find(e => daysTo(e.d) >= 0), n = x ? daysTo(x.d) : 0; return KT.run ? [fmtT(tmLeft()), 'Koş', 'çalışıyor', Math.max(.001, tmPay()), 'data-go="kos"'] : [!x ? '✓' : n || 'Bugün', 'Koş', !x ? 'Sınavlar yapıldı' : n ? (x.k === 'LGS' ? 'LGS’ye gün' : 'YKS’ye gün') : x.k, x ? Math.max(.03, 1 - n / 270) : 1, 'data-go="kos"']; },
    oyun: () => { let lo = null; try { const o = JSON.parse(localStorage.getItem('krcOyun') || '{}'); if (o.last && /^g([5-9]|1[0-2])-[a-z0-9]+$/.test(o.last.id)) lo = Object.assign({}, o.last, { y: ((o.s || {})[o.last.id] || []).reduce((a, b) => a + (+b || 0), 0) }); } catch (e) {}
      return lo ? [`★ ${lo.y}/9`, 'Oyunlarım', esc(lo.ad), lo.y / 9, `data-go="oyun" data-oyac="${esc(lo.id)}"`] : ['', 'Oyunlarım', '197 oyun', 0, 'data-go="oyun"']; },
    notes: () => ['', 'Kitaplık', 'Ders notları', 0, 'data-go="notes"']
  };
  /* çalışan sayaç, halkası kaldırılmış olsa da görünür */
  const sec = evSira(), hal = sec.concat(KT.run && !sec.includes('kos') ? ['kos'] : []).filter(k => K[k]).map(k => {
    let H; try { H = K[k](); } catch (e) { return ''; } const [v, ad, alt, p, is, ik] = H, yz = String(v).replace(/&[^;]+;/g, '•');
    return `<button type="button" class="gH k-${k}" data-ev="${k}" ${is}><span class="gD"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="z" cx="50" cy="50" r="45"/>${p > 0 ? `<circle class="p" cx="50" cy="50" r="45" transform="rotate(-90 50 50)" stroke-dasharray="${(282.74 * Math.min(1, p)).toFixed(1)} 283"/>` : ''}</svg>${v !== '' ? `<b${k === 'kos' && KT.run ? ' class="kTime"' : ''} style="--n:${Math.max(2.4, emGen(yz)).toFixed(2)}">${v}</b>` : `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${IK[ik || k]}</svg>`}</span><span class="gL">${ad}</span><small style="--n:${(emGen(alt) * 1.07).toFixed(2)}">${alt}</small></button>`;
  }).join('');
  const govde = `${sec.includes('bugun') ? gunIletki(les, nx, nm, stu, ti) : ''}${hal ? `<div class="gHs">${hal}</div>` : ''}` || '<button type="button" class="evD" data-evac>+ Ana Sayfaya Ekle</button>';
  box.innerHTML = title + `<div class="feed" id="hFeed"><div class="post" data-day="0"><section class="day hpage gun">${bi}<div class="gG">${govde}</div></section></div></div>`;
  feedSize('hFeed');
}
/* Gün İletkisi: günün saatleri iletkinin yayına dizilir. Dersler kendi saatinde birer yuvarlak, güneş (akşam ay) şu anki saatte durur; ortada sıradaki ya da dokunulan ders.
   Çizim svg'dir, dokunulan yerler (orta ve dersler) üstüne yüzdeyle yerleşen düğmelerdir. Ölçü birimi: genişlik 396, yükseklik 222, iletkinin merkezi (200,196) */
let gunSec = '', gunBi = 0, gunT = 0;
function gunIletki(les, nx, nm, stu, ti) {
  const n0 = new Date(), sa = n0.getHours(), sim = sa * 60 + n0.getMinutes(), dk = t => { const [x, y] = t.split(':').map(Number); return x * 60 + (y || 0); };
  const T0 = Math.min(540, ...les.map(x => Math.floor(dk(x.s[0]) / 60) * 60)), T1 = Math.max(1260, ...les.map(x => Math.ceil(dk(x.s[1]) / 60) * 60));
  const aci = t => Math.PI * (.94 - .88 * (Math.min(T1, Math.max(T0, t)) - T0) / (T1 - T0)), P = (r, a) => [+(200 + r * Math.cos(a)).toFixed(1), +(196 - r * Math.sin(a)).toFixed(1)];
  let cz = '', sy = ''; const ar = (T1 - T0) / 60 > 13 ? 240 : 180;
  for (let t = T0; t <= T1; t += 10) { const a = aci(t), u = t % 60 ? t % 30 ? 5 : 8 : 13; cz += `M${P(187, a)}L${P(187 - u, a)}`; if (!((t - T0) % ar)) { const [x, y] = P(133, a); sy += `<text x="${x}" y="${y + 4}">${t / 60}</text>`; } }
  const A = aci(sim), gece = sa >= 18 || sa < 6, simdi = les.find(x => dk(x.s[0]) <= sim && dk(x.s[1]) > sim && !x.m), od = simdi || nx, anah = x => key(DAYS[ti][0], x.s);
  const sure = n => n < 60 ? n + ' dk' : Math.floor(n / 60) + ' sa' + (n % 60 ? ' ' + n % 60 + ' dk' : '');
  /* yuvarlaklar birbirine binmesin: sık derslerde küçülür */
  const or = les.map(x => 166 * aci((dk(x.s[0]) + dk(x.s[1])) / 2)), ara = or.reduce((m, y, i) => i ? Math.min(m, Math.abs(or[i - 1] - y)) : m, 99), R = Math.max(7, Math.min(14.5, ara / 2 - 1.2));
  const sc = les.find(x => anah(x) === gunSec) || od, S = sc === od ? '' : gunSec;
  const yuv = les.map((x, i) => { const [cx, cy] = P(166, or[i] / 166), o = x === od, r = o ? Math.min(17, Math.max(R, ara / 2 + 1)) : R, h = x.m === 'done' ? '✓' : x.m === 'cancel' ? '✕' : hide ? '•' : esc((([...String(x.v.name).trim()][0]) || '•').toLocaleUpperCase('tr'));
    return `<g class="gB${x.m === 'done' ? ' ok' : x.m === 'cancel' ? ' no' : o ? ' od' : ''}${S && x === sc ? ' sc' : ''}">${o || (S && x === sc) ? `<circle class="hl" cx="${cx}" cy="${cy}" r="${(r + 3.5).toFixed(1)}"/>` : ''}<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}"/><text x="${cx}" y="${(cy + r * .33).toFixed(1)}" style="font-size:${(r * .94).toFixed(1)}px">${h}</text></g>`; }).join('');
  const dug = les.map((x, i) => { const [cx, cy] = P(166, or[i] / 166), g = Math.max(16, Math.min(44, ara)); return `<button type="button" class="gBd" data-gd="${esc(anah(x))}" aria-pressed="${x === sc}" aria-label="${esc(x.s[0])} ${nm(x)}${x.m === 'done' ? ', yapıldı' : x.m === 'cancel' ? ', iptal' : ''}" style="left:${((cx - g / 2 - 2) / 3.96).toFixed(2)}%;top:${((cy - 22 + 12) / 2.22).toFixed(2)}%;width:${(g / 3.96).toFixed(2)}%"></button>`; }).join('');
  let y1, y2, y3, y4 = '', yaz;
  if (sc) {
    const st = !hide && studs[sid(sc.v.name)], bas = dk(sc.s[0]), son = dk(sc.s[1]);
    y1 = S ? (sc.m === 'done' ? 'Yapıldı' : sc.m === 'cancel' ? 'İptal Edildi' : son <= sim ? 'Saati Geçti' : 'Bugün') : simdi ? (stu ? 'Şu An Çalışma' : 'Şu An Derste') : 'Sıradaki';
    y2 = hide ? 'Ders' : String(sc.v.name); y3 = S ? sc.s[0] + ' – ' + sc.s[1] : simdi ? sure(son - sim) + ' kaldı' : sc.s[0] + ' · ' + sure(bas - sim) + ' sonra'; if (st && st.hw) y4 = 'Ödev: ' + st.hw;
  } else {
    const [yd, , yl] = DAYS[(ti + 1) % 7], Y = yl.filter(s => slots[key(yd, s)]), D = stu ? 'çalışma' : 'ders', bos = !Object.keys(slots).length;
    y1 = bos ? 'Programınız Boş' : les.length ? (stu ? 'Çalışmalar Bitti' : 'Dersler Bitti') : stu ? 'Bugün Çalışma Yok' : 'Bugün Ders Yok'; y2 = bos ? (stu ? 'Çalışma Ekleyin' : 'Ders Ekleyin') : les.length ? 'Elinize Sağlık' : 'İyi Dinlenmeler';
    y3 = bos ? 'Programım’ı açın' : Y.length ? `Yarın ${Y.length} ${D} · ilki ${Y[0][0]}` : `Yarın da ${D} yok`;
  }
  { const h = [...y4]; while (h.length > 9 && emGen(h.join('')) > 17.5) h.pop(); if (h.length < [...y4].length) y4 = h.join('').trim() + '…'; }
  yaz = [y1, y2, y3, y4].filter(Boolean).join(', ');
  if (emGen(y2) > 11) y2 = y2.replace(/(\S)\S*$/, '$1.');   /* çok uzun adda soyadın baş harfi */
  const bu = Math.min(44, 198 / Math.max(1, emGen(y2))), b1 = y4 ? 92 : 99, b2 = b1 + 14 + bu * .8, b3 = b2 + 25;
  const snr = les.filter(x => !x.m && x !== od && dk(x.s[0]) > sim), [gx, gy] = P(190, A), ge = performance.now() - gunT, gel = gunT && ge < 1500;
  return `<div class="gSol"><div class="gA${gel ? ' gel' : ''}" data-ev="bugun"${gel ? ` style="--gg:-${Math.round(ge)}ms"` : ''}><svg viewBox="2 -12 396 222" aria-hidden="true"><defs><linearGradient id="gG" x1="0" x2="1"><stop offset="0" stop-color="#E3913B" stop-opacity=".14"/><stop offset="1" stop-color="#E3913B" stop-opacity=".62"/></linearGradient><radialGradient id="gS"><stop offset="0" stop-color="${gece ? '#BFD4FF' : '#FFC46B'}" stop-opacity=".95"/><stop offset=".35" stop-color="${gece ? '#9DBBFF' : '#F5A742'}" stop-opacity=".45"/><stop offset="1" stop-color="${gece ? '#9DBBFF' : '#F5A742'}" stop-opacity="0"/></radialGradient><radialGradient id="gC" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#E3913B" stop-opacity=".2"/><stop offset="1" stop-color="#E3913B" stop-opacity="0"/></radialGradient></defs>
    <path class="gZ" d="M10 196A190 190 0 0 1 390 196V199Q390 206 383 206H17Q10 206 10 199Z"/><path d="M52 196A148 148 0 0 1 348 196Z" fill="url(#gC)"/>${sim > T0 ? `<path class="gE" d="M${P(166, aci(T0))}A166 166 0 0 1 ${P(166, A)}" stroke="url(#gG)" style="--gu:${(166 * (aci(T0) - A)).toFixed(1)}"/>` : ''}<path class="gT" d="${cz}"/><path class="gIc" d="M52 196A148 148 0 0 1 348 196"/><g class="gN">${sy}</g>${yuv}
    <g class="gGu" style="--ga:${((A - aci(T0)) * 180 / Math.PI).toFixed(2)}deg"><circle cx="${gx}" cy="${gy}" r="22" fill="url(#gS)"/>${gece ? `<path transform="translate(${gx},${gy})" d="M3-8A8.5 8.5 0 1 0 8 3 7 7 0 0 1 3-8Z" fill="#EAF1FF" stroke="#7F9BD8" stroke-width=".8"/>` : `<circle class="gSu" cx="${gx}" cy="${gy}" r="8"/><path class="gRy" d="${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, q = i % 2 ? 14 : 16; return `M${(gx + 11.5 * Math.cos(a)).toFixed(1)} ${(gy + 11.5 * Math.sin(a)).toFixed(1)}L${(gx + q * Math.cos(a)).toFixed(1)} ${(gy + q * Math.sin(a)).toFixed(1)}`; }).join('')}"/>`}</g>
    <text class="g1" x="200" y="${b1}" style="--n:${emGen(y1).toFixed(2)}">${y1}</text><text class="g2" x="200" y="${b2.toFixed(1)}" style="font-size:${bu.toFixed(1)}px">${esc(y2)}</text><text class="g3" x="200" y="${b3.toFixed(1)}" style="--n:${emGen(y3).toFixed(2)}">${esc(y3)}</text>${y4 ? `<text class="g4" x="200" y="${(b3 + 20).toFixed(1)}" style="--n:${emGen(y4).toFixed(2)}">${esc(y4)}</text>` : ''}</svg><button type="button" class="gO" data-go="prog" aria-label="${esc(yaz)}. Programı aç"></button>${dug}</div>${snr.length ? `<div class="gSn"><span>Sonra</span>${snr.map(x => `<b>${esc(x.s[0])}</b> ${nm(x)}`).join('<i></i>')}</div>` : ''}</div>`;
}
/* Ana Sayfa hiç kaymaz: iletkinin ve halkaların boyu, ekranda kalan yere en iyi sığacak biçimde seçilir. Yer azaldıkça önce “Sonra” satırı, sonra alt yazılar gizlenir;
   yan duran telefonda halkalar iletkinin yanına geçer. Sayfa yandan kayarken genişlik 799,99 gibi ölçülebilir: +.05 olmazsa halkalar kayma bitince birkaç piksel oynar */
function gunOlc() {
  const s = document.querySelector('#hFeed .gun'); if (!s || !s.offsetParent) return;
  const q = f => s.querySelector(f), a = q('.gA'), hs = q('.gHs'), sn = q('.gSn'), bi = q('.gBi'), n = hs ? hs.children.length : 0, W = Math.floor(s.getBoundingClientRect().width + .05), H = s.clientHeight - 10 - (bi ? bi.offsetHeight + 10 : 0), gen = W >= 600, g = 12, ust = gen ? (H < 620 ? 94 : 128) : 108;
  let en = null;
  for (let sv = 0; sv < 4 && !en; sv++) {
    const snH = sn && !sv ? (gen ? 32 : 28) : 0, yz = 6 + (gen ? 22 : 18) + (sv < 2 ? (gen ? 19 : 16) : 0), dk = sv < 3 ? 52 : 30, gy = sv < 2 ? g : 6, ak = !a ? 0 : sv < 3 ? 140 : 70;
    for (const yan of [0, 1]) {
      if (yan && !(a && n && W > 460 && H < 340)) continue;
      const aw = yan ? W * .52 : W, gw = yan ? W * .48 - 18 : W, ae = a ? Math.floor(Math.min(aw * 222 / 396, H - snH)) : 0;
      if (!n) { if (ae >= ak) en = { p: 1, ah: ae, d: 0, cw: 0, yan: 0, sv }; continue; }
      for (let c = 1; c <= n; c++) {
        const r = Math.ceil(n / c), cw = Math.floor((gw - g * (c - 1)) / c); if (cw < (sv < 3 ? 74 : 56)) break;
        for (let ah = ae; ah >= ak; ah -= 4) {
          const d = Math.floor(Math.min(cw - 6, ((yan || !a ? H : H - ah - snH - (sv < 3 ? 14 : 6)) - gy * (r - 1)) / r - yz, ust)); if (d < dk) { if (!a) break; continue; }
          const p = (a ? 2 * Math.sqrt(ah / (aw * 222 / 396)) : 0) + Math.sqrt(d / ust) - (n % c === 1 && c > 1 ? .12 : 0) + c * .01; if (!en || p > en.p + 1e-6) en = { p, ah, d, cw: Math.min(cw, Math.max(Math.round(d * 1.9), 92)), c, yan, sv }; if (!a) break;
        }
      }
    }
  }
  if (!en) en = { ah: 70, d: 30, cw: 50, c: 5, yan: 0, sv: 3 };
  s.classList.toggle('yan', !!en.yan); s.classList.toggle('s1', en.sv > 0); s.classList.toggle('s2', en.sv > 1);
  if (a) { a.style.height = en.ah + 'px'; a.style.width = (en.ah * 396 / 222).toFixed(1) + 'px'; a.style.setProperty('--fk', Math.max(1, Math.min(1.28, .95 / (en.ah / 222))).toFixed(3)); }   /* küçük iletkide yazılar oranla büyür */
  if (hs) { hs.style.setProperty('--d', en.d + 'px'); hs.style.setProperty('--cw', en.cw + 'px'); hs.style.width = en.c * en.cw + g * (en.c - 1) + 'px'; }
}

/* ---------- Koş: sınav sayaçları + Pomodoro / süre / kronometre ---------- */
/* resmî tarihler: LGS — MEB 2027 Sınav Uygulama Takvimi; YKS — ÖSYM 2027 Sınav Takvimi */
const EXAMS = [
  { k: 'LGS', d: '2027-06-13', who: '8. sınıf', line: '13 Haziran 2027 Pazar', src: 'MEB' },
  { k: 'YKS', d: '2027-06-19', who: 'TYT · AYT · YDT', line: 'TYT 19 Haziran · AYT–YDT 20 Haziran 2027', src: 'ÖSYM' }
];
const daysTo = d => { const [y, m, dd] = d.split('-').map(Number), a = new Date(); a.setHours(0, 0, 0, 0); return Math.round((new Date(y, m - 1, dd) - a) / 864e5); };
const TMK = 'krcTimer';
const tmDef = () => ({ mode: 'pomo', run: false, end: 0, left: 25 * 60e3, start: 0, acc: 0, phase: 'work', work: 25, brk: 5, sure: 30, rounds: 0, day: ymd(new Date()) });
let KT = (() => { try { return Object.assign(tmDef(), JSON.parse(localStorage.getItem(TMK) || '{}')); } catch (e) { return tmDef(); } })();
if (KT.day !== ymd(new Date())) { KT.rounds = 0; KT.day = ymd(new Date()); }
const tmSave = () => { try { localStorage.setItem(TMK, JSON.stringify(KT)); } catch (e) {} };
const tmTotal = () => (KT.mode === 'pomo' ? (KT.phase === 'work' ? KT.work : KT.brk) : KT.sure) * 60e3;
const tmLeft = () => KT.mode === 'kron' ? (KT.run ? Date.now() - KT.start : 0) + KT.acc : KT.run ? Math.max(0, KT.end - Date.now()) : KT.left;
const fmtT = ms => { const t = Math.round(ms / 1000), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), sec = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(sec).padStart(2, '0'); };
function tmBeep(n) {
  try { const C = window.AudioContext || window.webkitAudioContext; const a = tmBeep.a || (tmBeep.a = new C()); a.resume && a.resume();
    for (let i = 0; i < (n || 3); i++) { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * 0.32; o.frequency.value = 880; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.26); } } catch (e) {}
  try { navigator.vibrate && navigator.vibrate([220, 120, 220, 120, 220]); } catch (e) {}
}
function tmNotify(msg) {
  tmBeep(); toast('⏰ ' + msg);
  try { if (document.hidden && window.Notification && Notification.permission === 'granted' && navigator.serviceWorker) navigator.serviceWorker.ready.then(r => r.showNotification('KRC · Koş', { body: msg, icon: 'icon-192.png', tag: 'krc-timer' })); } catch (e) {}
}
function tmDone() {
  if (KT.mode === 'pomo') {
    if (KT.phase === 'work') { KT.rounds++; KT.phase = 'break'; tmNotify(KT.rounds + '. pomodoro bitti, ' + KT.brk + ' dakika mola!'); }
    else { KT.phase = 'work'; tmNotify('Mola bitti, çalışmaya devam!'); }
    KT.end = Date.now() + tmTotal(); KT.left = tmTotal(); KT.run = true;
  } else { KT.run = false; KT.left = tmTotal(); tmNotify('Süre doldu!'); }
  tmSave(); renderKos();
}
const tmPay = () => { const t = tmTotal(); return KT.mode === 'kron' ? (tmLeft() / 1000 % 60) / 60 : t ? Math.max(0, Math.min(1, 1 - tmLeft() / t)) : 0; };
function tmTick() {
  if (KT.run && KT.mode !== 'kron' && Date.now() >= KT.end) { tmDone(); return; }
  const ms = tmLeft(), txt = fmtT(ms), tot = tmTotal();
  const pct = KT.mode === 'kron' ? (ms / 1000 % 60) / 60 : tot ? 1 - ms / tot : 0;
  document.querySelectorAll('.kTime').forEach(e => { if (e.textContent !== txt) { e.textContent = txt; if (e.dataset.n) e.dataset.n = txt.length; } });
  const oran = Math.max(0, Math.min(1, pct)).toFixed(3), yay = (282.74 * oran).toFixed(1) + ' 283';   /* değişmeyen halka yeniden çizilmez */
  document.querySelectorAll('.kRing').forEach(e => { if (e.style.getPropertyValue('--p') !== oran) e.style.setProperty('--p', oran); });
  if (KT.run) document.querySelectorAll('.k-kos .gD .p').forEach(e => { if (e.getAttribute('stroke-dasharray') !== yay) e.setAttribute('stroke-dasharray', yay); });
  document.querySelectorAll('.kosL').forEach(e => { const t = KT.run ? txt : 'Koş'; if (e.textContent !== t) e.textContent = t; });
}
/* saat yalnız süre işlerken çalışır; dururken telefonu saniyede dört kez uyandırmaz */
let tmT = 0; const tmKur = () => { if (KT.run && !tmT) tmT = setInterval(tmTick, 250); if (!KT.run && tmT) { clearInterval(tmT); tmT = 0; } tmTick(); };
if (KT.run) tmKur();
/* halkanın çapı: bulunduğu kutuya sığan en büyük daire. Rakamlar da bu çapa göre yazılır (app.css, --d): eski iPhone'larda yazı kutuya göre
   boyutlanamadığı için halka küçülünce rakamlar kesiliyordu */
function kOlc() { document.querySelectorAll('.kHl').forEach(k => { const b = Math.floor(Math.min(k.clientWidth, k.clientHeight)); if (b > 0) { k.style.setProperty('--d', b + 'px'); k.classList.toggle('kk', b < 132); } }); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) tmTick(); });
function kosCard() {
  const ex = EXAMS.map(x => { const n = daysTo(x.d), past = n < 0;
    return `<div class="kEx"><div class="kExH"><b>${x.k}</b><small>${esc(x.who)}</small></div>
      <div class="kDays">${past ? '✓' : n === 0 ? 'Bugün!' : n}</div><div class="kDl">${past ? 'Sınav yapıldı' : n === 0 ? 'Başarılar!' : 'gün<span class="kHk"> kaldı</span><span class="kHf"> · ' + Math.floor(n / 7) + ' hafta</span>'}</div>
      <div class="kDate">${esc(x.line)}<br><span>Kaynak: ${x.src}</span></div></div>`; }).join('');
  const mode = KT.mode, run = KT.run, paused = !run && (mode === 'kron' ? KT.acc > 0 : KT.left !== tmTotal());
  const seg = [['pomo', 'Pomodoro'], ['sure', 'Süre'], ['kron', 'Kronometre']].map(([k, l]) => `<button type="button" data-km="${k}" class="${mode === k ? 'on' : ''}" aria-pressed="${mode === k}">${l}</button>`).join('');
  const lbl = mode === 'pomo' ? (KT.phase === 'work' ? 'Çalışma' : 'Mola') : mode === 'sure' ? 'Geri sayım' : 'Geçen süre';
  const set = mode === 'pomo' ? `<div class="kSet"><label>Çalışma <input class="kIn" data-kset="work" inputmode="numeric" value="${KT.work}" ${run ? 'disabled' : ''}> dk</label><label>Mola <input class="kIn" data-kset="brk" inputmode="numeric" value="${KT.brk}" ${run ? 'disabled' : ''}> dk</label></div><div class="kRounds">Bugün ${KT.rounds} pomodoro 🍅</div>`
    : mode === 'sure' ? `<div class="kSet"><label>Süre <input class="kIn" data-kset="sure" inputmode="numeric" value="${KT.sure}" ${run ? 'disabled' : ''}> dk</label></div><div class="kChips">${[10, 20, 30, 40, 60, 90].map(m => `<button type="button" data-kq="${m}" ${run ? 'disabled' : ''}>${m} dk</button>`).join('')}</div>` : '';
  return `<div class="kTop">${ex}</div>
    <div class="kTimer" data-m="${mode}"><div class="kSeg" role="group" aria-label="Zamanlayıcı türü">${seg}</div>
      <div class="kHl"><div class="kRing" role="timer" aria-live="off"><div class="kIn2"><small>${lbl}</small><b class="kTime" data-n="${fmtT(tmLeft()).length}">${fmtT(tmLeft())}</b></div></div></div>
      <div class="kBtns"><button type="button" class="btn" data-ka="${run ? 'pause' : 'start'}">${run ? '⏸ Duraklat' : paused ? '▶ Devam' : '▶ Başlat'}</button><button type="button" class="btn sec" data-ka="reset">↺ Sıfırla</button>${mode === 'pomo' ? `<button type="button" class="btn sec" data-ka="skip">⏭ Geç</button>` : ''}</div>
      ${set}</div>`;
}
/* ---------- Oyunlarım: dosyaları (oyun/) sonradan yüklenir, app.js ile aynı sürüm numarasını taşır. Önce haritaya yeten küçük dosyalar, harita görününce oyunların kendisi ---------- */
const OYF1 = ['oyun', 'liste', 'karsi', 'karakter', 'macera'];   /* harita */
const OYF2 = ['motor', 'motor2', 'motor3', 'sekil', 'halat', 'sunger', 'g5', 'g6', 'g7', 'g8', 'lgs', 'lgs2', 'lgs3', 'lgs4', 'lgs5', 'lgs6', 'lgs7', 'burs5', 'burs6', 'burs7', 'burs8', 'lise', 'l9a', 'l9b', 'l9c', 'l9d', 'l9e', 'l9f', 'l9g', 'burs9', 'l10a', 'l10b', 'l10c', 'l10d', 'l10e', 'l10f', 'l10g', 'l10h', 'l11a', 'l11b', 'l11c', 'l11d', 'l11e', 'l11f', 'l11g'];   /* oyunların kendisi, yüklenme sırasıyla */
/* bir sınıfın oyunlarına gereken dosyalar; d: LGS ve Bursluluk durakları (onlara dokununca iner). g6 g5'in, g7 ile g8 öncekilerin yardımcılarını kullanır: 5–8'de alt sınıfların dosyaları da iner (tests/oyun_test.py ayri) */
const oyGer = (g, d) => OYF2.filter(f => /^(motor|halat|sunger)$/.test(f) || (g > 8 ? f === 'lgs' || f === 'lise' || (d ? f === 'burs' + g : new RegExp(`^l${g}[a-z]$`).test(f)) : /^(lgs|burs[5-8])/.test(f) ? d : /^l(ise|\d)|^burs/.test(f) ? 0 : /^g\d/.test(f) ? !d && +f[1] <= g : 1));
let oyP = null, oyHazir = false, oyAcil = false, oyDur = null, oyG = 0; const oyT = {}, oyVar = {};
const oyDosya = f => new Promise((ok, no) => {
  const s = document.querySelector('script[src*="app.js"]'), v = ((s && s.getAttribute('src').match(/\?v=\d+/)) || [''])[0], c = f === 'css', x = document.createElement(c ? 'link' : 'script');
  if (c) { x.rel = 'stylesheet'; x.href = 'oyun/oyun.css' + v; } else { x.src = 'oyun/' + f + '.js' + v; x.async = false; } x.onload = ok; x.onerror = () => { x.remove(); no(new Error('oyun/' + f)); }; document.head.appendChild(x);
}), oyAl = f => oyVar[f] || (oyVar[f] = oyDosya(f));
function loadOyun() {
  if (oyP) return oyP;
  oyP = Promise.all(['css', ...OYF1].map(oyDosya)).then(() => { if (!(window.KRCOyun && KRCOyun.games.length && KRCOyun.krk && KRCOyun.gunAc)) throw new Error('oyun'); oyHazir = true; KRCOyun.sayac = sayOyun; KRCOyun.degis = () => { dogruCiz(); const g = KRCOyun.info().g; if (oyG && g !== oyG) oyunArka(); oyG = g; }; KRCOyun.iste = (g, d) => loadOyunTam(g, d, true); setTimeout(() => bosta(oyunOnCiz), 1500); setTimeout(oyunArka, 2600); });
  oyP.catch(() => { oyP = null; document.querySelectorAll('script[src^="oyun/"], link[href^="oyun/"]').forEach(x => x.remove()); });
  return oyP;
}
/* bakılan sınıfın oyunları arkada iner; 8. sınıfta LGS durakları da */
const oyunArka = () => { if (!oyHazir) return; const g = KRCOyun.info().g; if (!oyT[g]) bosta(() => loadOyunTam(g).then(() => { if (g === 8 && !oyT['8d']) bosta(() => loadOyunTam(8, true).catch(() => {})); }).catch(() => {})); };
/* arkada birer birer (ekran takılmasın); bir oyuna dokunulduysa kalanlar hemen, birlikte. Yarıda kalan dosyadan sonrası baştan alınır: sonrakiler ona dayanır */
function loadOyunTam(g, d, hemen) {
  const ad = g + (d ? 'd' : ''); if (hemen) { oyAcil = true; if (oyDur) oyDur(); }
  if (!oyT[ad]) {
    const L = oyGer(g, d); oyT[ad] = loadOyun().then(async () => {
      for (let i = 0; i < L.length;) if (oyAcil) { const S = await Promise.allSettled(L.slice(i).map(oyAl)), k = S.findIndex(x => x.reason); if (k >= 0) { L.slice(i + k).forEach(f => { delete oyVar[f]; }); throw S[k].reason; } i = L.length; } else { try { await oyAl(L[i]); } catch (e) { delete oyVar[L[i]]; throw e; } i++; if (!oyAcil) await new Promise(ok => { oyDur = ok; bosta(ok); }); }
      if (!(KRCOyun.sunger && KRCOyun.games.every(x => x.g !== g || !x.lgs !== !d || x.gen))) { L.forEach(f => { delete oyVar[f]; }); throw new Error('oyun'); } KRCOyun.var[ad] = true; oyAcil = false;
    });
    oyT[ad].catch(() => { if (oyAcil) toast('Oyun yüklenemedi. İnternet bağlantınızı kontrol edip tekrar dokunun.'); delete oyT[ad]; oyAcil = false; });
  }
  return oyT[ad];
}
function renderOyun() {
  const st = uiMode === 'student' || uiMode === 'oyunlar';
  if (!st) { dogruCiz(); feedSize('oFeed'); }
  const el = $(uiMode === 'oyunlar' ? 'oynL' : st ? 'sOyunL' : 'oyL'); el.classList.add('oyWrap');
  if (oyHazir) { KRCOyun.mount(el); dogruCiz(); setTimeout(oyunArka, 400); return; }
  el.innerHTML = '<p class="oyYuk">Oyunlar yükleniyor…</p>';
  loadOyun().then(() => { KRCOyun.mount(el); dogruCiz(); if (!st) feedSize('oFeed'); setTimeout(oyunArka, 400); }).catch(() => { el.innerHTML = '<div class="oyYuk"><p>Oyunlar yüklenemedi. İnternet bağlantınızı kontrol edin.</p><button type="button" class="btn" data-oyt>Tekrar dene</button></div>'; });
}
document.addEventListener('click', e => { if (e.target.closest('[data-oyt]')) renderOyun(); });
/* harita, sekmeye dokunulmadan önce arkada bir kez çizilir: sayfa aynı anda açılıp gizlenir, ekrana yansımaz. Dokununca yalnız gösterilir. Öğretmende Ana Sayfa'dayken: iki sayfanın eni aynıdır */
function oyunOnCiz() {
  const ogr = uiMode === 'student', S = $(ogr ? 'sOyun' : 'tabOyun'), V = $(ogr ? 'stuV' : 'appV');
  if (!oyHazir || oyunOnCiz.v === uiMode || !(ogr || uiMode === 'teacher') || !S.hidden || V.hidden || V.inert || document.hidden || document.querySelector('.scrim.open') || (!ogr && page !== 'home')) return;
  oyunOnCiz.v = uiMode; S.hidden = false; try { renderOyun(); } finally { S.hidden = true; }
  if (!ogr) { const f = $('oFeed'); f.style.height = ''; f._ob = f._oh = ''; }   /* kutunun boyu sekme açılınca ölçülür */
}
/* harita, açılış ekranı kapanır kapanmaz (dokunup geçilse de) arkada hazırlanır; sekmeye dokununca beklenmez */
{ const S = $('splash'), hazirla = () => { if (oyP || (navigator.connection && navigator.connection.saveData) || navigator.onLine === false) return; bosta(() => loadOyun().then(dogruCiz).catch(() => {})); }, kapandi = () => !S || S.classList.contains('out') || !S.isConnected;
  if (S) new MutationObserver((_, g) => { if (kapandi()) { g.disconnect(); hazirla(); } }).observe(S, { attributes: true, attributeFilter: ['class'] });
  addEventListener('load', () => setTimeout(hazirla, kapandi() ? 200 : 3500)); }
/* ---------- Matematik Çantası ---------- */
/* Cetvel (Programım): sürgü bakılan günde durur, sürüklenince ya da güne dokununca o gün açılır; noktalar o günün dersleri, yapılanın içi dolu */
function cetvelCiz() {
  const e = $('alCet'), var1 = DAYS.some(x => x[2].length); e.hidden = !var1; if (!var1) return;
  if (!$('ceT').firstChild) $('ceT').innerHTML = Array.from({ length: 71 }, (_, i) => `<line x1="${(1.6 + i * 96.8 / 70).toFixed(2)}%" x2="${(1.6 + i * 96.8 / 70).toFixed(2)}%" y1="0" y2="${i % 10 ? i % 5 ? 4 : 7 : 11}"${i % 10 ? '' : ' class="b"'}/>`).join('');
  const bug = (new Date().getDay() + 6) % 7;
  const h = DAYS.map(([d, ad, list], i) => { const m = list.map(s => key(d, s)).filter(k => slots[k]).map(k => isaretOf(weekDate(i), k));
    return `<button type="button" data-cg="${i}"${i === bug ? ' class="bug"' : ''} aria-label="${ad}, ${m.length ? m.length + ' ders' : 'ders yok'}"><b>${SHORT[d]}</b><span class="n${Math.min(9, m.length)}">${m.length ? m.map(x => `<i${x === 'done' ? ' class="yp"' : x === 'cancel' ? ' class="ip"' : ''}></i>`).join('') : '<s></s>'}</span></button>`; }).join('');
  if (e._h !== h) { e._h = h; $('ceG').innerHTML = h; } cetvelGun();
}
function cetvelGun() {
  const e = $('alCet'), g = feedPos.tFeed; if (g == null || !e._h) return; if (!e.classList.contains('cek')) e.style.setProperty('--g', g);
  [...$('ceG').children].forEach((b, i) => { if (i === g) b.setAttribute('aria-current', 'date'); else b.removeAttribute('aria-current'); });
}
function gunGit(i) {
  const f = $('tFeed'), once = feedPos.tFeed, p = f && [...f.children].find(c => +c.dataset.day === i); if (!p || once === i) return;
  buzz(); feedJump(f, p.offsetTop - f.offsetTop); feedMark('tFeed', i); const k = p.querySelector('.day');
  if (k && k.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) k.animate([{ transform: `translateX(${i > once ? 26 : -26}px)`, opacity: .35 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
{ const e = $('alCet'); let r = null, x0 = 0;
  const kac = ev => Math.max(0, Math.min(6, (ev.clientX - r.left) / r.width * 7 - .5)), bit = () => { if (!r) return; r = null; e.classList.remove('cek'); cetvelGun(); };
  e.addEventListener('pointerdown', ev => { if (ev.button) return; r = $('ceG').getBoundingClientRect(); x0 = ev.clientX; try { e.setPointerCapture(ev.pointerId); } catch (x) {} gunGit(Math.round(kac(ev))); });
  e.addEventListener('pointermove', ev => { if (!r || (!e.classList.contains('cek') && Math.abs(ev.clientX - x0) < 5)) return; e.classList.add('cek'); e.style.setProperty('--g', kac(ev).toFixed(3)); gunGit(Math.round(kac(ev))); });
  e.addEventListener('pointerup', bit); e.addEventListener('pointercancel', bit);
  e.addEventListener('click', ev => { const b = ev.target.closest('[data-cg]'); if (b && !ev.detail) gunGit(+b.dataset.cg); });   /* klavye */
}
/* Terazi (Ödemeler): sol kefe toplam (alınan + bekleyen), sağ kefe alınan; bekleyen kalmayınca denge */
let terA = 0, terG = 0;
function teraziCiz(n, got, wait, H) {
  const e = $('alTer'), top = Math.round((got + wait) * 100) / 100, bek = wait > 0; e.hidden = !n; if (!n) return;
  $('teT').textContent = hide ? H : money(top); $('teA').textContent = hide ? H : money(got); e.classList.toggle('denk', !hide && top > 0 && !bek);
  e.setAttribute('aria-label', hide ? 'Terazi, bilgiler gizli' : `Terazi: toplam ${money(top)}, alınan ${money(got)}` + (bek ? `, bekleyen ${money(wait)}` : top > 0 ? ', ödemeler tamam' : ''));
  terA = hide || !bek ? 0 : 1.6 + 2.4 * Math.min(1, wait / top); e.style.setProperty('--a', terA.toFixed(2) + 'deg'); teraziSalla();
}
function teraziSalla() {   /* yalnız ekrandayken ve ağırlık değişince birkaç kez salınıp durur */
  const e = $('alTer'), on = terG; if (!e.offsetParent || on === terA) return; terG = terA;
  if (!e.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const f = [on, terA + (terA - on) * .55, terA - (terA - on) * .3, terA + (terA - on) * .14, terA], o = { duration: 1300, easing: 'ease-in-out' };
  $('teB').animate(f.map(a => ({ transform: `rotate(${-a}deg)` })), o); e.querySelectorAll('.teP').forEach(p => p.animate(f.map(a => ({ transform: `rotate(${a}deg)` })), o));
}
/* Sayı doğrusu (Oyunlarım): seçili sınıfta kazanılan yıldızlar; her 9 yıldız (bir oyun) bir adım, üstte sıradaki oyun */
function dogruCiz() {
  const e = $('alDog'); if (!oyHazir || !window.KRCOyun || !KRCOyun.ozet) return;
  const { s, m, sira } = KRCOyun.ozet(), y = m ? s / m * 100 : 0; let a = '', t = '';
  for (let v = 0; v < s; v += 9) { const u = Math.min(s, v + 9); a += `M${v} 12Q${(v + u) / 2} ${u - v < 5 ? 0 : -8} ${u} 12`; }
  for (let v = 0; v <= m; v += 9) t += `<line x1="${v}" x2="${v}" y1="${v % 27 ? 3 : 0}" y2="${v % 27 ? 9 : 12}"${v % 27 ? '' : ' class="b"'}/>`;
  $('doA').setAttribute('viewBox', `0 0 ${m} 12`); $('doA').innerHTML = `<path d="${a}"/>`; $('doT').setAttribute('viewBox', `0 0 ${m} 12`); $('doT').innerHTML = t;
  e.style.setProperty('--y', y.toFixed(2) + '%'); $('doN').textContent = s; $('doM').textContent = m; $('do0').style.visibility = y < 7 ? 'hidden' : ''; $('doM').style.visibility = y > 90 ? 'hidden' : '';
  $('doS').hidden = false; $('doS').innerHTML = sira ? `Sıradaki: <b>${esc(sira.ad)} ›</b>` : 'Hepsi Tamam 🎉'; $('doS').disabled = !sira; $('doS').dataset.id = sira ? sira.id : ''; e.classList.add('var');
}
$('doS').onclick = () => { const id = $('doS').dataset.id; if (id && oyHazir) KRCOyun.open(id); };
/* Raf (Kitaplık): en son açılan dosya, yoksa en son eklenen */
const SDK = 'krcSonDosya'; let rafN = null;
const dosyaMi = n => !!(n && (n.file_path || okLink(n.link_url)));
function sonAc(n) { if (uiMode !== 'teacher' || !dosyaMi(n) || !libAll().some(x => x.id === n.id)) return; try { localStorage.setItem(SDK, n.id); } catch (e) {} rafCiz(); }
function rafCiz(ara) {
  const e = $('alRaf'); if (ara != null) e.hidden = ara; let id = ''; try { id = localStorage.getItem(SDK) || ''; } catch (x) {}
  const l = libAll().filter(dosyaMi), a = l.find(n => n.id === id), n = rafN = a || l.slice().sort((x, y) => String(y.created_at).localeCompare(String(x.created_at)))[0] || null;
  $('raK').textContent = n ? (a ? 'Kaldığınız Yer' : 'Son Eklenen') : 'Rafınız Boş'; $('raB').disabled = !n; if (!n) { $('raA').textContent = 'Henüz dosya yok'; return; }
  const p = libPath(n), yer = isYaz(n) ? 'Yazılıya Hazırlık' : p.k === 'g' || !subsOf(p.k).includes(p.s) ? '' : klAd(p.k, p.s).replace(' · LGS', '');
  $('raA').innerHTML = `<span>${esc(String(n.body || '').trim().split('\n')[0] || String(n.file_name || n.topic || 'Dosya').replace(/\.pdf$/i, ''))}</span>${yer ? `<em> · ${esc(yer)}</em>` : ''}<i aria-hidden="true">›</i>`;
}
$('raB').onclick = () => { const n = rafN; if (!n) return; if (n.file_path) openFile(n); else { sonAc(n); window.open(n.link_url, '_blank', 'noopener'); } };
const kosGeri = () => { if (history.state && history.state.kos) history.back(); else showPage('home'); };
function renderKos() {
  const s = $('sKosV'); if (s && !$('stuV').hidden) s.innerHTML = kosCard();
  const box = $('kosV'); if (!box) return;
  const title = `<div class="phead"><div class="pr1"><button type="button" class="gerB" data-kosgeri aria-label="Ana Sayfa'ya dön">‹ Geri</button><h1>Koş</h1></div><div class="pr2"><div class="pinfo">Sınava kalan günler ve çalışma sayacı</div></div></div><div class="sbars hbars" aria-hidden="true"></div>`;
  const keep = $('kFeed') && $('kFeed').querySelector('.day'), st = keep ? keep.scrollTop : 0;
  box.innerHTML = title + `<div class="feed" id="kFeed"><div class="post" data-day="0"><section class="day hpage kpage">${kosCard()}</section></div></div>`;
  const nd = $('kFeed').querySelector('.day'); if (nd) nd.scrollTop = st;
  feedSize('kFeed'); kOlc(); tmKur();
  if (!$('tabHome') || !$('tabHome').hidden) try { renderHome(); } catch (e) {}
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-km],[data-ka],[data-kq]'); if (!t || !t.closest('.kTimer')) return;
  if (t.dataset.km) { if (KT.run) { toast('Önce sayacı durdurun.'); return; } KT.mode = t.dataset.km; KT.phase = 'work'; KT.acc = 0; KT.left = tmTotal(); }
  else if (t.dataset.kq) { KT.sure = +t.dataset.kq; KT.left = tmTotal(); }
  else { const a = t.dataset.ka;
    tmBeep.a || (() => { try { const C = window.AudioContext || window.webkitAudioContext; tmBeep.a = new C(); } catch (x) {} })();
    if (a === 'start') { if (KT.mode === 'kron') KT.start = Date.now(); else { if (!KT.left || KT.left <= 0) KT.left = tmTotal(); KT.end = Date.now() + KT.left; } KT.run = true; }
    else if (a === 'pause') { if (KT.mode === 'kron') KT.acc += Date.now() - KT.start; else KT.left = Math.max(0, KT.end - Date.now()); KT.run = false; }
    else if (a === 'reset') { KT.run = false; KT.acc = 0; if (KT.mode === 'pomo') KT.phase = 'work'; KT.left = tmTotal(); }
    else if (a === 'skip') { KT.end = Date.now(); KT.run = true; tmSave(); tmDone(); return; }
  }
  tmSave(); renderKos();
});
document.addEventListener('change', e => {
  const i = e.target.closest('[data-kset]'); if (!i) return;
  const v = Math.round(Number(String(i.value).replace(',', '.'))), k = i.dataset.kset, lim = k === 'brk' ? 60 : k === 'work' ? 120 : 600;
  if (!(v >= 1 && v <= lim)) { toast('1 ile ' + lim + ' dakika arası yazın.'); renderKos(); return; }
  KT[k] = v; if (!KT.run) KT.left = tmTotal(); tmSave(); renderKos();
});

$('kosV').addEventListener('click', e => { if (e.target.closest('[data-kosgeri]')) kosGeri(); });
$('homeV').addEventListener('click', e => { if (e.target.closest('#anonBar')) { epostaAc(); return; }
  if (e.target.closest('[data-gbn]')) { gunBi++; renderHome(); klavOdak(document.querySelector('[data-gbn]')); return; }
  { const g = e.target.closest('[data-gd]'); if (g) { const k = g.dataset.gd; gunSec = gunSec === k ? '' : k; renderHome(); klavOdak([...document.querySelectorAll('[data-gd]')].find(x => x.dataset.gd === k)); return; } }
  const c = e.target.closest('[data-go]'); if (!c) return; if (c.dataset.go === 'kos') try { history.pushState({ kos: 1 }, ''); } catch (x) {} showPage(c.dataset.go); const o = c.dataset.oyac; if (o) loadOyun().then(() => { if (!$('tabOyun').hidden && !document.querySelector('.oyPlay')) KRCOyun.open(o); }).catch(() => {}); });
setInterval(() => { if (page === 'home' && !document.hidden && $('appV') && !$('appV').hidden) renderHome(); }, 60000);

/* ---------- brand text ---------- */
const bTxt = (v, d) => typeof v === 'string' ? v : d;
/* başlık yazısının iki kısmının rengi: yalnız bu adlar; gerçek renkleri gündüz ve gece için ayrı ayrı app.css'te (--r-…) */
const RENK = [['normal', 'Normal'], ['turuncu', 'Turuncu'], ['kirmizi', 'Kırmızı'], ['pembe', 'Pembe'], ['mor', 'Mor'], ['mavi', 'Mavi'], ['turkuaz', 'Turkuaz'], ['yesil', 'Yeşil'], ['sari', 'Sarı']];
function renkVar(v, d) { const r = RENK.some(x => x[0] === v) ? v : d; return r === 'normal' ? 'var(--ink)' : 'var(--r-' + r + ')'; }
function adHtml(a, b, r1, r2) { return `<b style="color:${renkVar(r1, 'turuncu')}">${esc(bTxt(a, 'KRC'))}</b> <span style="color:${renkVar(r2, 'normal')}">${esc(bTxt(b, 'Matematik'))}</span>`; }
function renkle(i1, i2, r1, r2) { $(i1).style.color = renkVar(r1, 'turuncu'); $(i2).style.color = renkVar(r2, 'normal'); }
function applyBrand() { $('brA').textContent = bTxt(brand1, 'KRC'); $('brB').textContent = bTxt(brand2, 'Matematik'); renkle('brA', 'brB', renk1, renk2); document.querySelectorAll('.pname[data-act]').forEach(b => b.innerHTML = adHtml(brand1, brand2, renk1, renk2)); }
const bRenk = i => (document.querySelector(`#bR${i} input:checked`) || {}).value || (i === 1 ? 'turuncu' : 'normal');
function bRenkSec(r1, r2) { [[1, r1 || 'turuncu'], [2, r2 || 'normal']].forEach(([i, v]) => { const x = document.querySelector(`#bR${i} input[value=${RENK.some(r => r[0] === v) ? v : i === 1 ? 'turuncu' : 'normal'}]`); x.checked = true; }); }
[1, 2].forEach(i => { $('bR' + i).innerHTML = RENK.map(([v, ad]) => `<label title="${ad}"><input type="radio" name="bR${i}" value="${v}" aria-label="${ad}"><i style="background:var(--r-${v})"></i></label>`).join(''); $('bR' + i).addEventListener('change', bPrev); });
function bPrev() { $('bPa').textContent = $('bIn1').value.trim(); $('bPb').textContent = $('bIn2').value.trim(); renkle('bPa', 'bPb', bRenk(1), bRenk(2)); }
$('brandBtn').onclick = () => {
  if (!me) return;
  $('bIn1').value = bTxt(brand1, 'KRC'); $('bIn2').value = bTxt(brand2, 'Matematik'); $('bIn3').value = greet || ''; bRenkSec(renk1, renk2); bPrev(); $('bE').textContent = '';
  $('bScrim').classList.add('open'); odakla('bIn1', 'bF');
};
$('bFo').onclick = $('bFoY').onclick = () => { $('bScrim').classList.remove('open'); bDon = true; $('meLogo').click(); };   /* fotoğraf penceresi bunun yerine açılır; kapanınca yazılanlarla geri gelir */
{ /* alttaki yuvarlak resme basılı tutma (0,5 sn): Profilim açılır; parmak kalkınca sekmeye basılmış sayılmaz */
  const T = $('tabbar'), bu = e => e.target.closest('[data-page=home]'); let z = 0, x = 0, y = 0, yut = false; const dur = () => { clearTimeout(z); z = 0; };
  T.addEventListener('pointerdown', e => { yut = false; dur(); if (e.button || !bu(e)) return; x = e.clientX; y = e.clientY; z = setTimeout(() => { z = 0; if (!me) return; yut = true; buzz(); $('profB').click(); }, 500); });
  T.addEventListener('pointermove', e => { if (z && Math.hypot(e.clientX - x, e.clientY - y) > 10) dur(); });
  ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, () => { dur(); if (yut) setTimeout(() => { yut = false; }, 400); }, true)); T.addEventListener('pointerleave', dur);
  T.addEventListener('contextmenu', e => { if (bu(e)) e.preventDefault(); });
  document.addEventListener('click', e => { if (yut && e.detail) { yut = false; e.preventDefault(); e.stopPropagation(); } }, true);
}
['bIn1', 'bIn2'].forEach(id => $(id).addEventListener('input', () => { bPrev(); $('bE').textContent = ''; }));
$('bReset').onclick = () => { $('bIn1').value = 'KRC'; $('bIn2').value = 'Matematik'; bRenkSec(); bPrev(); };
$('bX').onclick = () => $('bScrim').classList.remove('open');
$('bScrim').addEventListener('click', e => { if (e.target === $('bScrim')) $('bScrim').classList.remove('open'); });
$('bF').addEventListener('submit', async e => {
  e.preventDefault();
  const a = $('bIn1').value.trim(), b = $('bIn2').value.trim();
  if (!a && !b) { $('bE').textContent = 'En az bir kısmı doldur.'; return; }
  if (!sb) { $('bE').textContent = 'İnternete bağlanılamadı, birazdan tekrar deneyin.'; return; }
  const def = a === 'KRC' && b === 'Matematik', r1 = bRenk(1) === 'turuncu' ? null : bRenk(1), r2 = bRenk(2) === 'normal' ? null : bRenk(2);
  $('bSave').disabled = true;
  const g = $('bIn3').value.trim().slice(0, 40) || null;
  const r = await yaz(sb.from('programs').upsert({ user_id: me.id, brand1: def ? null : a, brand2: def ? null : b, renk1: r1, renk2: r2, greet_name: g, updated_at: new Date().toISOString() }));
  $('bSave').disabled = false;
  if (r.error) { $('bE').textContent = 'Kaydedilemedi, tekrar deneyin.'; return; }
  brand1 = def ? null : a; brand2 = def ? null : b; renk1 = r1; renk2 = r2; greet = g; applyBrand(); saveCache(); if (page === 'home') renderHome();
  $('bScrim').classList.remove('open'); toast('İsim ve renkler kaydedildi');
});

/* ---------- morning notification ---------- */
const VAPID = 'BCNY75U9BFAo-4JJVAsl7k4Q8ni92aql9s8N3GnCqr7wX7hnnwrGmoxopLFLDVgfCxJ30EqrVvuNQAII9mEMnHU';
const pushOk = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const b64u = v => { const r = atob((v + '='.repeat((4 - v.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
const curSub = async () => (await navigator.serviceWorker.ready).pushManager.getSubscription();
const nMsg = (err, ok) => { $('nE').textContent = err || ''; $('nOk').hidden = !ok; $('nOk').textContent = ok || ''; };
$('notifB').onclick = async () => {
  nMsg(); $('nScrim').classList.add('open');
  if (!pushOk) { $('nOn').disabled = $('nSave').disabled = true; nMsg(isIOS ? 'iPhone’da bildirim için iOS 16.4 ya da üstü gerekir ve uygulama ana ekrana eklenip oradan açılmalıdır.' : 'Bu tarayıcı bildirimleri desteklemiyor. Uygulamayı Chrome ile açmayı deneyin.'); return; }
  let on = false, t = '08:00';
  try { const sub = await curSub(); if (sub && sb) { const r = await sb.from('push_subs').select('notify_time').eq('endpoint', sub.endpoint).maybeSingle(); if (r.data) { on = true; t = r.data.notify_time; } } } catch (e) {}
  $('nOn').checked = on; $('nT').value = t; $('nTest').hidden = !on;
};
$('nX').onclick = () => $('nScrim').classList.remove('open');
$('nScrim').addEventListener('click', e => { if (e.target === $('nScrim')) $('nScrim').classList.remove('open'); });
$('nF').addEventListener('submit', async e => {
  e.preventDefault(); nMsg();
  if (!sb || !me) { nMsg('İnternete bağlanılamadı, birazdan tekrar deneyin.'); return; }
  const t = $('nT').value;
  if (!TM.test(t)) { nMsg('Saati tam olarak yazın (örn. 08:00).'); return; }
  $('nSave').disabled = true;
  try {
    if ($('nOn').checked) {
      if (Notification.permission === 'denied') throw new Error('perm');
      if ((await Notification.requestPermission()) !== 'granted') throw new Error('perm');
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID) }));
      const j = sub.toJSON();
      const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone) || 'Europe/Istanbul';
      const r = await sb.from('push_subs').upsert({ user_id: me.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, notify_time: t, tz });
      if (r.error) throw r.error;
      $('nTest').hidden = false;
      nMsg('', 'Tamam! Her sabah ' + t + '’de o günün dersleri gönderilecek.');
    } else {
      const sub = await curSub();
      if (sub) { const r = await sb.from('push_subs').delete().eq('endpoint', sub.endpoint); if (r.error) throw r.error; }
      $('nTest').hidden = true;
      nMsg('', 'Bu cihazda sabah bildirimi kapatıldı.');
    }
  } catch (err) {
    nMsg(err && err.message === 'perm' ? 'Bildirim izni verilmedi. Chrome’da bu site için bildirimlere izin verip tekrar deneyin.' : 'Kaydedilemedi, tekrar deneyin.');
  } finally { $('nSave').disabled = false; }
});
$('nTest').onclick = async () => {
  nMsg(); $('nTest').disabled = true;
  try {
    const { data } = await sb.auth.getSession();
    const res = await fetch(SB_URL + '/functions/v1/morning-push', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY, Authorization: 'Bearer ' + (data.session && data.session.access_token) }, body: JSON.stringify({ test: true }) });
    const j = await res.json();
    nMsg(j.sent ? '' : 'Deneme bildirimi gönderilemedi. Bildirimi kapatıp yeniden açmayı deneyin.', j.sent ? 'Deneme bildirimi gönderildi, birkaç saniye içinde gelir.' : '');
  } catch (e) { nMsg('Deneme bildirimi gönderilemedi, internet bağlantınızı kontrol edin.'); }
  finally { $('nTest').disabled = false; }
};

/* ---------- toast / msg ---------- */
function toast(t, fn) {
  undoFn = fn; $('toastT').textContent = t; $('undo').hidden = !fn; $('toast').classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => { $('toast').classList.remove('show'); undoFn = null; }, 5000);
}
$('undo').onclick = () => { const f = undoFn; $('toast').classList.remove('show'); undoFn = null; if (f) f(); };
function showMsg(t) { const m = $('msg'); m.textContent = t; m.hidden = !t; }

/* ---------- full screen / install ---------- */
const standalone = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
const fsOk = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
function fsUpdate() {
  const on = !!(document.fullscreenElement || document.webkitFullscreenElement);
  $('fsB').hidden = !fsOk || standalone();
  $('fsB').innerHTML = on ? '⛶ Tam Ekrandan Çık' : '⛶ Tam Ekran';
}
$('fsB').onclick = async () => {
  const el = document.documentElement;
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else await (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' });
  } catch (e) { toast('Bu tarayıcı tam ekrana izin vermedi.'); }
};
document.addEventListener('fullscreenchange', fsUpdate);
document.addEventListener('webkitfullscreenchange', fsUpdate);
fsUpdate();
let installEvt = null;
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/* Instagram, Facebook gibi uygulamaların kendi penceresi yükleme yapamaz: Android'de düğme aynı sayfayı Chrome'da açar (?yukle), orada düğme öne çıkar. Uygulama Google Play'e gelince bu düğme mağazaya götürebilir. */
const IC_PENCERE = /Instagram|FBA[NV]|FB_IAB/.test(navigator.userAgent), CHROME_AC = IC_PENCERE && /Android/.test(navigator.userAgent);
const YUKLE_PARAM = !CHROME_AC && (() => { try { return new URLSearchParams(location.search).has('yukle'); } catch (e) { return false; } })();
function aInstShow() { $('aInstX').hidden = standalone() || !(installEvt || isIOS || CHROME_AC || YUKLE_PARAM); }
if (CHROME_AC) {
  const q = location.search.slice(1).split('&').filter(x => x && !/^yukle(=|$)/.test(x)).concat('yukle').join('&'), a = $('aInstC');
  a.href = `intent://${location.host}${location.pathname}?${q}#Intent;scheme=https;package=com.android.chrome;end`; a.hidden = false; $('aInst').hidden = true;
  a.onclick = () => setTimeout(() => { if (document.hidden) return; $('aInstH').textContent = 'Chrome açılmadıysa: sağ üstteki ⋮ menüsünden siteyi tarayıcıda açın, bu düğme orada da çıkar.'; $('aInstH').hidden = false; }, 1500);
}
if (YUKLE_PARAM) {
  try { const q = location.search.slice(1).split('&').filter(x => x && !/^yukle(=|$)/.test(x)).join('&'); history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash); } catch (e) {}
  const on = () => { const x = $('aInstX'); if (!x.offsetParent) return false; $('aInst').classList.add('one'); x.scrollIntoView({ block: 'center' }); return true; };
  let n = 0; const t = setInterval(() => { if (on() || ++n > 40) clearInterval(t); }, 250);
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('installB').hidden = standalone(); aInstShow(); if (!isIOS && !$('aInstH').hidden) $('aInstH').textContent = 'Şimdi hazır, düğmeye bir daha dokunun.'; });
$('aInst').onclick = async () => {
  if (installEvt) {
    installEvt.prompt();
    try { await installEvt.userChoice; } catch (e) {}
    installEvt = null; $('installB').hidden = $('aInstH').hidden = true; aInstShow(); return;
  }
  const H = $('aInstH');
  H.textContent = isIOS
    ? (IC_PENCERE ? 'Önce sağ üstteki ⋯ menüsünden siteyi Safari’de (tarayıcıda) açın. ' : '') + 'iPhone’da: Safari’de alttaki Paylaş düğmesine (kare ve yukarı ok) dokunun → “Ana Ekrana Ekle” → “Ekle”. Uygulama ana ekranınıza gelir.'
    : 'Tarayıcının menüsünden (⋮) “Uygulamayı yükle” ya da “Ana ekrana ekle”yi seçin.';
  H.hidden = !H.hidden;
};
aInstShow();
$('installB').onclick = async () => {
  if (!installEvt) return;
  installEvt.prompt();
  try { await installEvt.userChoice; } catch (e) {}
  installEvt = null; $('installB').hidden = true;
};
addEventListener('appinstalled', () => { $('installB').hidden = true; $('aInstX').hidden = true; toast('Uygulama ana ekrana eklendi'); });
if ('serviceWorker' in navigator) {
  const SW = navigator.serviceWorker, SURUM = (($('sbjs').getAttribute('src') || '').match(/v=(\d+)/) || [])[1], hadCtl = !!SW.controller;
  let swReg = null, yeniVar = false, dokundu = false;
  /* ilk ziyarette önce sayfa açılsın, çevrimdışı dosyaları sonra insin */
  addEventListener('load', () => setTimeout(() => SW.register('sw.js', { updateViaCache: 'none' }).then(r => { swReg = r; try { r.update().catch(() => {}); } catch (e) {} }).catch(() => {}), hadCtl ? 0 : 2500));
  /* uygulamaya geri dönünce yeni sürüm var mı bak */
  document.addEventListener('visibilitychange', () => { if (!document.hidden && swReg) try { swReg.update().catch(() => {}); } catch (e) {} });
  /* oyunlar ve sesler telefon boştayken iner */
  addEventListener('load', () => setTimeout(() => { if (!(navigator.connection && navigator.connection.saveData)) SW.ready.then(r => bosta(() => r.active && r.active.postMessage('tamamla'))); }, 6000));
  ['pointerdown', 'keydown', 'wheel'].forEach(t => addEventListener(t, e => { if (!(e.target.closest && e.target.closest('#splash'))) dokundu = true; }, { capture: true, passive: true }));
  /* form, ders talebi, oyun, kayıt ekranı, tanıtım turu açıkken ya da dosya yüklenirken yenilenmez (yazılanlar gitmesin) */
  const mesgul = () => yukleme > 0 || !$('talV').hidden || (!$('authV').hidden && [...$('authV').querySelectorAll('input')].some(i => /^(text|email|password|tel)$/.test(i.type) && i.value)) || document.querySelector('.scrim.open, .oyPlay, #tur') || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
  /* yeni sürüm indi: henüz dokunulmadıysa hemen, kullanılıyorsa uygulamadan çıkılınca geçilir; açık sekme korunur, açılış ekranı yeniden oynamaz */
  const yenile = () => {
    if (!yeniVar || mesgul() || (dokundu && !document.hidden)) return;
    /* döngüye girmesin: 15 sn içinde ikinci kez yenileme */
    let last = 0; try { last = +sessionStorage.getItem('krcUpd') || 0; } catch (e) {}
    if (Date.now() - last < 15000) return;
    try { sessionStorage.setItem('krcUpd', String(Date.now())); sessionStorage.setItem('krcYer', page + '|' + spage); } catch (e) {}
    yeniVar = false; location.reload();
  };
  try { const y = sessionStorage.getItem('krcYer'); sessionStorage.removeItem('krcYer'); if (y && Date.now() - (+sessionStorage.getItem('krcUpd') || 0) < 15000) { const [a, b] = y.split('|'); if (PAGES[a]) page = a; if (SPAGES[b]) spage = b; } } catch (e) {}
  SW.addEventListener('controllerchange', async () => {
    if (!hadCtl) return; let ks = []; try { ks = await caches.keys(); } catch (e) {}
    if (Math.max(0, ...ks.map(k => +(/^krc-ders-v(\d+)$/.exec(k) || [])[1] || 0)) <= +SURUM) return;   /* sayfa zaten en yeni sürüm: boşuna yenilenmesin */
    yeniVar = true; yenile();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) dokundu = false; yenile(); });
}

/* ---------- ders talepleri: herkes için 3 adımlı form, öğretmende gelen talepler listesi ---------- */
const DERS_PARAM = (() => { try { const q = new URLSearchParams(location.search); return q.has('ders') ? (q.get('ders') || '').trim().toLowerCase() : null; } catch (e) { return null; } })();
const TLP = {
  sinif: [['5', '5'], ['6', '6'], ['7', '7'], ['8', '8'], ['9', '9'], ['10', '10'], ['11', '11'], ['12', '12'], ['mezun', 'Mezun']],
  hedef: [['okul', 'Okul dersleri'], ['lgs', 'LGS'], ['yks', 'YKS']], neden: [['temel', 'Temeli eksik'], ['not', 'Notu düşük'], ['sinav', 'Sınava hazırlık'], ['ileri', 'Daha ileri gitmek']],
  gun: [['pzt', 'Pzt'], ['sal', 'Sal'], ['car', 'Çar'], ['per', 'Per'], ['cum', 'Cum'], ['cmt', 'Cmt'], ['paz', 'Paz']], saat: [['sabah', 'Sabah'], ['ogle', 'Öğleden sonra'], ['aksam', 'Akşam']],
  durum: [['yeni', 'Yeni'], ['arandi', 'Arandı'], ['basladi', 'Başladı'], ['olmadi', 'Olmadı']]
};
const tlAd = (l, k) => (TLP[l].find(x => x[0] === k) || ['', ''])[1], tlSinif = g => g === 'mezun' ? 'Mezun' : g + '. sınıf';
const ogrVeli = () => noPay(), talOgr = () => uiMode === 'teacher' && !ogrVeli();
const marka = b => (bTxt(b.brand1, 'KRC') + ' ' + bTxt(b.brand2, 'Matematik')).trim();
let TAL = null, talepler = [], talAyar = null, talKod = '', talDurumT = '';
const talEl = $('talV');
const talAlt = v => ['authV', 'appV', 'stuV', 'pubV', 'oynV', 'bosV', 'tabbar', 'sTabbar'].forEach(i => { $(i).inert = v; });
/* pencere aç / kapat; telefonun geri tuşu bir önceki adıma döner. Linkle doğrudan açılınca ilk adım geçmişe eklenmez */
function talAc(d, ilk) { TAL = Object.assign({ derin: 0, eski: document.activeElement }, d); talEl.hidden = false; talAlt(true); document.body.classList.add('talOn'); if (!ilk) talIt(); }
function talIt() { if (!TAL) return; try { history.pushState({ tal: 1 }, ''); TAL.derin++; } catch (e) {} }
function talKapat() {
  if (!TAL) return; const e = TAL.eski; TAL = null; talEl.hidden = true; talEl.innerHTML = ''; talAlt(false); document.body.classList.remove('talOn');
  if (/[?&](ders|kesfet)\b/.test(location.search)) try { history.replaceState(null, '', location.pathname); } catch (x) {}
  try { e && e.focus({ preventScroll: true }); } catch (x) {}
  if (uiMode === 'teacher' && page === 'home') renderHome();
}
function talSon() { if (!TAL) return; const n = TAL.derin; talKapat(); if (n > 0) try { history.go(-n); } catch (e) {} }
function talGeri() { if (!TAL) return; if (TAL.derin > 0) { try { history.back(); return; } catch (e) {} } talGeriYap(); }
function talGeriYap() { if (!TAL) return; TAL.derin = Math.max(0, TAL.derin - 1); if (TAL.kucuk) { TAL.kucuk = false; talForm(); const i = TAL.odak && $('tl_' + TAL.odak); TAL.odak = ''; if (i) i.focus(); } else if (TAL.form && !TAL.bitti && TAL.adim > 1) { TAL.adim--; talForm(); } else if (TAL.ust && !TAL.bitti) { const u = TAL.ust; u.derin = TAL.derin; TAL = u; u.ciz(); } else talKapat(); }
addEventListener('popstate', () => { if (TAL) talGeriYap(); else if (/[?&](ders|kesfet)\b/.test(location.search)) try { history.replaceState(null, '', location.pathname); } catch (e) {} });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && TAL) { e.preventDefault(); talGeri(); } });
const tlUst = (ad, sag) => `<header class="tp"><button type="button" class="tlG" data-tg aria-label="Geri">‹</button><b id="talT">${ad}</b>${sag || ''}</header>`;
/* ---- form ---- */
const talepYeni = hedef => {
  const s = uiMode === 'student' && stuData ? stuData : null;
  return { form: true, adim: 1, hedef: hedef || {}, ciz: talForm, v: { mode: '', city: '', area: '', grade: '', goal: '', student: s && s.name ? s.name : '', school: '', score: '', reasons: [], note: '', parent: '', phone: '', days: [], times: [], yil: '', onay: false }, bilgi: null };
};
function talepAc(hedef, ilk) { talAc(talepYeni(hedef), ilk); talepBilgi(); }
function talepSec(hedef) { talUst(talepYeni(hedef)); talepBilgi(); }
async function talepBilgi() {
  const T = TAL; talForm();
  let r = null; for (let i = 0; !sb && i < 40; i++) await new Promise(ok => setTimeout(ok, 150));
  try { r = sb ? await sb.rpc('talep_bilgi', { p_hedef: T.hedef }) : { error: 1 }; } catch (e) { r = { error: e }; }
  if (TAL !== T) return;
  if (r.error) T.hata = 'Form yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.';
  else if (!r.data) T.hata = 'Bu ders talebi bağlantısı geçerli değil. Öğretmeninizden yeni bağlantı isteyin.';
  else { T.bilgi = r.data; if (!(r.data.online && r.data.yuz)) T.v.mode = r.data.yuz ? 'yuz' : 'online'; }
  talForm();
  /* formun başında “Başka öğretmen seç”: keşfette seçenek varsa ve öğretmenin kendi linkiyle gelinmediyse */
  if (DERS_PARAM === null && !T.ust && !T.hata) { if (!KES) await kesYukle(); if (TAL === T && T.adim === 1) { const d = talEl.querySelector('[data-kdeg]'); if (d) d.hidden = !(KES && KES.length > 1); } }
}
/* öğrencinin birden çok öğretmeni varsa önce hangisi olduğu sorulur */
function talepOgrenci() {
  const L = stuData && Array.isArray(stuData.teachers) ? stuData.teachers : [], H = t => t._tok ? { token: t._tok } : t.teacher_id ? { ogretmen: t.teacher_id } : {};
  if (L.length < 2) { talepAc(L[0] ? H(L[0]) : {}); return; }
  talAc({ sec: L.map(H) });
  talEl.innerHTML = `<div class="tlK">${tlUst('Ders Talebi')}<div class="tlY"><h2>Hangi öğretmenden?</h2>${L.map((t, i) => `<button type="button" class="tlS" data-tsec="${i}">${esc(marka(t))}</button>`).join('')}</div></div>`;
}
const tlSec = (ad, l, cok, et) => { const v = TAL.v[ad]; return `<div class="tlC" role="group" aria-label="${et}">${TLP[l].map(([k, t]) => `<button type="button" data-ts="${ad}" data-k="${k}"${cok ? ' data-cok' : ''} aria-pressed="${cok ? v.includes(k) : v === k}">${t}</button>`).join('')}</div>`; };
const tlIn = (ad, l, x) => `<label for="tl_${ad}">${l}</label><input class="inp" id="tl_${ad}" data-ti="${ad}" value="${esc(TAL.v[ad])}" ${x || ''}>`;
function talForm() {
  const T = TAL, v = T.v, b = T.bilgi, sehir = b && b.sehir;
  if (T.hata) { talEl.innerHTML = `<div class="tlK">${tlUst('Özel Ders Talebi')}<div class="tlY"><div class="blank">${esc(T.hata)}</div></div><footer><button type="button" class="tlN" data-tson>Kapat</button></footer></div>`; return; }
  if (!b) { talEl.innerHTML = `<div class="tlK">${tlUst('Özel Ders Talebi')}<div class="tlY">${SKEL}</div></div>`; return; }
  const kim = b.ad ? esc(b.ad) : b.greet ? esc(b.greet) + ' Hoca' : esc(marka(b));
  if (T.bitti) {
    talEl.innerHTML = `<div class="tlK">${tlUst('Özel Ders Talebi')}<div class="tlY tlOk"><div class="tlTik" aria-hidden="true">✓</div><h2>Talebiniz ulaştı</h2><p class="tlA">${kim} en kısa sürede sizi arayacak.</p><div class="tlOz"><b>${tlSinif(v.grade)} · ${tlAd('hedef', v.goal)} · ${v.mode === 'online' ? 'Online' : 'Yüz yüze'}</b><br>${esc(v.student)}</div></div><footer>${uiMode ? '' : '<button type="button" class="tlN" data-toyun>🎮 Oyunlara göz at</button>'}<button type="button" class="tlN${uiMode ? '' : ' iki'}" data-tson>Kapat</button></footer></div>`;
    return;
  }
  if (T.kucuk) {
    talEl.innerHTML = `<div class="tlK">${tlUst('Özel Ders Talebi')}<div class="tlY tlOk"><div class="tlTik vl" aria-hidden="true">🤝</div><h2>Velinizle Birlikte Gönderin</h2><p class="tlA">Yazdıklarınız duruyor. ${talVeliLink() ? 'Veliniz yanınızdaysa buradan göndersin. Değilse formu ona yollayın, kendi telefonundan doldursun.' : 'Veliniz kontrol etsin, son adımı birlikte tamamlayın.'}</p></div><footer><button type="button" class="tlN" data-tveli>Velim Yanımda</button>${talVeliLink() ? '<button type="button" class="tlN iki" data-tvelig>Formu Velime Gönder</button>' : ''}</footer></div>`;
    return;
  }
  const ic = [
    () => `${b.instagram && b.ad ? `<a class="tlS tlIg" href="https://www.instagram.com/${encodeURIComponent(b.instagram)}/" target="_blank" rel="noopener">📷 Instagram’ında Gör<small>@${esc(b.instagram)}</small></a>` : ''}<h2>Nasıl bir ders istiyorsunuz?</h2><p class="tlA">Üç kısa adım, yaklaşık 1 dakika.</p>
      ${b.online && b.yuz ? `<div class="tlM" role="group" aria-label="Ders şekli"><button type="button" data-ts="mode" data-k="online" aria-pressed="${v.mode === 'online'}"><span aria-hidden="true">💻</span><b>Online</b><small>Görüntülü ders</small></button><button type="button" data-ts="mode" data-k="yuz" aria-pressed="${v.mode === 'yuz'}"><span aria-hidden="true">🏠</span><b>Yüz yüze</b><small>${sehir ? esc(sehir) : 'Evde ders'}</small></button></div>` : `<p class="tlT1">${v.mode === 'online' ? '💻 Dersler online yapılıyor.' : '🏠 Dersler yüz yüze yapılıyor' + (sehir ? ': ' + esc(sehir) : '') + '.'}</p>`}
      ${v.mode === 'online' ? tlIn('city', 'Hangi şehirden katılacaksınız?', 'maxlength="60" autocomplete="address-level1"') : ''}${v.mode === 'yuz' ? (sehir ? '' : tlIn('city', 'Hangi şehirdesiniz?', 'maxlength="60" autocomplete="address-level1"')) + tlIn('area', 'İlçe ve mahalle', 'maxlength="120" autocomplete="off"') : ''}
      <label>Öğrencinin sınıfı</label>${tlSec('grade', 'sinif', 0, 'Öğrencinin sınıfı')}<label>Hedef</label>${tlSec('goal', 'hedef', 0, 'Hedef')}`,
    () => `<h2>Öğrenciyi tanıyalım</h2><p class="tlA">Dersi ona göre planlayalım.</p>${tlIn('student', 'Öğrencinin adı soyadı', 'maxlength="60" autocomplete="off"')}${tlIn('school', 'Okulu', 'maxlength="80" autocomplete="off"')}${tlIn('score', 'Son matematik yazılı notu <em>(isteğe bağlı)</em>', 'inputmode="numeric" maxlength="3" autocomplete="off"')}
      <label>Neden ders almak istiyorsunuz?</label>${tlSec('reasons', 'neden', 1, 'Neden ders almak istiyorsunuz?')}<textarea class="inp" data-ti="note" maxlength="500" aria-label="Eklemek istedikleriniz" placeholder="Eklemek istedikleriniz…">${esc(v.note)}</textarea>`,
    () => `<h2>Size nasıl ulaşalım?</h2><p class="tlA">Bilgileri yalnızca ${kim} görür.</p>${T.ust && b.ad && !b.dogru ? '<p class="ksU">Bu öğretmeni henüz kontrol etmedik. Bilgilerinizi göndermeden önce öğretmeni tanıdığınızdan emin olun.</p>' : ''}${tlIn('parent', 'Velinin adı soyadı', 'maxlength="60" autocomplete="name"')}${tlIn('phone', 'Telefon', 'type="tel" inputmode="tel" maxlength="24" autocomplete="tel" placeholder="05XX XXX XX XX"')}${tlIn('yil', T.veliyle ? 'Velinin doğum yılı' : 'Formu dolduran kişinin doğum yılı', 'inputmode="numeric" maxlength="4" autocomplete="off"')}
      <label>Uygun günler <em>(isteğe bağlı)</em></label>${tlSec('days', 'gun', 1, 'Uygun günler')}<label>Uygun saatler <em>(isteğe bağlı)</em></label>${tlSec('times', 'saat', 1, 'Uygun saatler')}
      <label class="tlKv"><input type="checkbox" id="tl_onay" data-tonay${v.onay ? ' checked' : ''}><span>Öğrencinin velisiyim ya da kendim için ders istiyorum. <a href="gizlilik.html" target="_blank" rel="noopener">Aydınlatma metnini</a> okudum, bilgilerin ders talebi için kullanılmasını kabul ediyorum.</span></label>`
  ][T.adim - 1]();
  talEl.innerHTML = `<div class="tlK">${tlUst('Özel Ders Talebi', `<span class="tlS3" aria-label="Adım ${T.adim}, toplam 3">${T.adim} / 3</span>${T.hedef.kod && b.ad && !b.logo ? '<button type="button" class="tlUc" data-skog aria-label="Bu öğretmeni şikâyet et" title="Bu Öğretmeni Şikâyet Et"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg></button>' : ''}`)}<div class="tlBr"><i style="width:${T.adim / 3 * 100}%"></i></div><div class="tlH"><span></span><b>${esc(b.ad || marka(b))}${b.ad ? ` <em>(${esc(b.brans || 'Matematik')} Öğretmeni)</em>` : ''}</b>${T.adim === 1 && DERS_PARAM === null && !T.ust ? `<button type="button" class="lnk" data-kdeg${KES && KES.length > 1 ? '' : ' hidden'}>Başka Öğretmen Seç</button>` : ''}</div><div class="tlY">${ic}</div><footer><p class="err" role="alert"></p><button type="button" class="tlN" data-tn>${T.adim < 3 ? 'Devam' : 'Talebi Gönder'}</button></footer></div>`;
  const H = talEl.querySelector('.tlH span'); if (okPic(b.avatar)) H.style.backgroundImage = 'url("' + b.avatar + '")'; else if (b.ad && !b.logo) { H.className = 'hrf'; H.textContent = b.ad.trim().charAt(0).toLocaleUpperCase('tr'); }
}
/* doğum yılından yaş (yanlış yazıldıysa null). Bu yıl 18 olacaklar henüz küçük sayılır. Yıl kaydedilmez, hiçbir yere gönderilmez */
const talYas = () => { const y = String(TAL.v.yil).trim(), n = new Date().getFullYear() - y; return /^\d{4}$/.test(y) && n >= 5 && n <= 110 ? n : null; };
/* velinin formu kendi telefonunda açacağı bağlantı: öğretmenin kodu biliniyorsa */
const talVeliLink = () => TAL.hedef.kod ? ADRES + '/?ders=' + TAL.hedef.kod : Object.keys(TAL.hedef).length ? '' : ADRES + '/?ders';
/* eksik ya da yanlış ilk alan: [mesaj, alan] */
function talEksik(a) {
  const v = TAL.v, b = TAL.bilgi, k = x => String(x).trim().length < 2;
  if (a === 1) {
    if (!v.mode) return ['Online ya da yüz yüze seçin.'];
    if (k(v.city) && (v.mode === 'online' || !b.sehir)) return ['Şehrinizi yazın.', 'city'];
    if (v.mode === 'yuz' && k(v.area)) return ['İlçe ve mahallenizi yazın.', 'area'];
    if (!v.grade) return ['Öğrencinin sınıfını seçin.']; if (!v.goal) return ['Hedefi seçin.'];
  }
  if (a === 2) {
    if (k(v.student)) return ['Öğrencinin adını soyadını yazın.', 'student']; if (k(v.school)) return ['Öğrencinin okulunu yazın.', 'school'];
    const n = String(v.score).trim(); if (n && !(/^\d{1,3}$/.test(n) && +n <= 100)) return ['Yazılı notu 0 ile 100 arasında olmalı.', 'score'];
    if (!v.reasons.length && k(v.note)) return ['Neden ders almak istediğinizi seçin.'];
  }
  if (a === 3) { if (k(v.parent)) return ['Velinin adını soyadını yazın.', 'parent']; if (!telYaz(v.phone)) return ['Telefon numarasını kontrol edin. Örnek: 05XX XXX XX XX', 'phone']; if (talYas() === null) return ['Doğum yılını kontrol edin. Dört rakamla yazın.', 'yil']; if (!v.onay) return ['Göndermek için onay kutusunu işaretleyin.', 'onay']; }
  return null;
}
async function talIleri() {
  const T = TAL; if (!T || !T.bilgi || T.bitti) return; const x = talEksik(T.adim), E = () => talEl.querySelector('.err');
  if (x) { E().textContent = x[0]; const i = x[1] && $('tl_' + x[1]); if (i) i.focus(); return; }
  if (T.adim < 3) { T.adim++; talIt(); talForm(); return; }
  if (talYas() < 19) { T.kucuk = T.veliyle = true; T.v.yil = ''; T.v.onay = false; talIt(); talForm(); talEl.querySelector('[data-tveli]').focus(); return; }   /* küçük tek başına gönderemez */
  if (T.gidiyor) return; T.gidiyor = true; const B = talEl.querySelector('[data-tn]'); B.disabled = true; B.textContent = 'Gönderiliyor…';
  const v = T.v, yuz = v.mode === 'yuz'; let r;
  try { r = await sb.rpc('talep_gonder', { p_hedef: T.hedef, p: { mode: v.mode, city: yuz && T.bilgi.sehir ? T.bilgi.sehir : v.city.trim(), area: yuz ? v.area.trim() : '', grade: v.grade, goal: v.goal, student: v.student.trim(), school: v.school.trim(), score: String(v.score).trim(), reasons: v.reasons, note: v.note.trim(), parent: v.parent.trim(), phone: telYaz(v.phone), days: v.days, times: v.times, onay: true } }); } catch (e) { r = { error: e }; }
  T.gidiyor = false; if (TAL !== T) return;
  if (!r.error && r.data && r.data.ok) { T.bitti = true; buzz(); talForm(); const s = talEl.querySelector('[data-tson]'); if (s) s.focus(); talDurum(); return; }
  const n = r.data && r.data.neden, B2 = talEl.querySelector('[data-tn]'); if (B2) { B2.disabled = false; B2.textContent = T.adim < 3 ? 'Devam' : 'Talebi Gönder'; }
  if (E()) E().textContent = n === 'cok' ? 'Bugün çok sayıda talep gönderildi. Lütfen yarın tekrar deneyin.' : n === 'link' ? 'Bu bağlantı artık geçerli değil. Öğretmeninizden yeni bağlantı isteyin.' : n === 'bilgi' ? 'Bilgilerden biri kabul edilmedi. Alanları kontrol edip tekrar deneyin.' : 'Gönderilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.';
}
/* gönderen, uygulamada talebinin görülüp görülmediğini görür */
async function talDurum() {
  if (!sb || !me || tokenMode || !(uiMode === 'student' || ogrVeli())) return;
  let r; try { r = await sb.rpc('talep_durum'); } catch (e) { return; }
  const d = !r.error && Array.isArray(r.data) && r.data[0], y = d ? (d.goruldu ? '✓ Öğretmen talebinizi gördü.' : '✓ Talebiniz iletildi, öğretmen sizi arayacak.') : '';
  if (y === talDurumT) return; talDurumT = y;
  if (uiMode === 'teacher' && page === 'home' && !TAL) renderHome();
  const b = document.querySelector('#sProg .tlS'); if (b) b.innerHTML = '<span aria-hidden="true">✏️</span> Ders Talebi Oluştur' + (y ? `<small>${esc(y)}</small>` : '');
}
/* ---- öğretmen: gelen talepler ---- */
const talYeni = () => talepler.filter(t => t.status === 'yeni').length;
function talRozet() {
  const n = talOgr() ? talYeni() : 0, b = document.querySelector('#tabbar [data-page="home"]'), k = kesBekleyen(), sk = sikYeni();
  b.classList.toggle('nokta', n + k + sk > 0); if (n + k + sk) b.setAttribute('aria-label', 'Ana Sayfa' + (n ? `, ${n} yeni ders talebi` : '') + (k ? `, ${k} yeni öğretmen` : '') + (sk ? `, ${sk} yeni bildirim` : '')); else b.setAttribute('aria-label', 'Ana Sayfa');
  $('talM').querySelector('span').textContent = ogrVeli() ? 'Ders Talebi Oluştur' : 'Ders Taleplerim' + (n ? ` (${n} yeni)` : '');
}
async function talYukle() {
  if (!sb || !me || uiMode !== 'teacher') return; if (ogrVeli()) { talRozet(); talDurum(); return; }
  if (!kesBenOk && !isAnon()) { await kesBenYukle(); if (kesSorulur() && page === 'home' && !TAL) renderHome(); }
  if (await sikYukle()) { talRozet(); if (page === 'home' && !TAL) renderHome(); }
  if (await kesBasYukle()) { talRozet(); if (page === 'home' && !TAL) renderHome(); }
  let r; try { r = await sb.from('lesson_requests').select('id,created_at,status,mode,city,area,grade,goal,student,school,score,reasons,note,parent,phone,days,times').order('created_at', { ascending: false }).limit(200); } catch (e) { return; }
  if (r.error || !talOgr()) return; const s = JSON.stringify(r.data || []); if (s === talYukle.s) { talRozet(); return; }
  talYukle.s = s; talepler = r.data || []; talRozet();
  if (TAL && TAL.liste) { if (!/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '')) talListeKal(); } else if (page === 'home' && !TAL) renderHome();
}
function talKart() {
  if (ogrVeli()) return `<button type="button" class="hCard" data-talep><span class="hH">✏️ Ders Talebi Oluştur <span>Başla ›</span></span><span class="hEmpty">${esc(talDurumT || 'Online ya da yüz yüze matematik dersi isteyin.')}</span></button>`;
  const n = talYeni(), kb = kesBekleyen(), y = talepler.filter(t => t.status === 'yeni').slice(0, 2);
  return `<button type="button" class="hCard${n ? ' talY' : ''}" data-taller><span class="hH">📩 Ders Taleplerim ${n ? `<i class="tlR">${n} yeni</i>` : ''}<span>Aç ›</span></span><span class="hEmpty">${n ? (hide ? 'Bilgiler gizli.' : y.map(t => `${esc(t.student)} · ${tlSinif(t.grade)}`).join('<br>') + (n > 2 ? `<br>ve ${n - 2} talep daha` : '')) : talepler.length ? 'Yeni talep yok.' : 'Linkinizi paylaşın, ders isteyenler buraya düşsün.'}${kb ? `<br><b>👩‍🏫 ${kb} yeni öğretmen, kontrol edin</b>` : ''}</span></button>`;
}
/* telefonun paylaş ekranı; yoksa bağlantı kopyalanır */
async function talPaylas(l, yazi) { if (yazi && navigator.share) { try { await navigator.share({ title: 'Özel Ders Talebi', text: yazi, url: l }); } catch (x) {} return; } try { await navigator.clipboard.writeText(l); toast('Link kopyalandı'); } catch (x) { toast(l); } }
const talLink = () => ADRES + '/?ders' + (me && me.id === OWNER_ID ? '' : '=' + talKod);
async function talepListe() {
  talAc({ liste: true, ciz: talListeKal }); talListe();
  const T = TAL; let a; try { a = await sb.from('programs').select('ders_online,ders_yuz,ders_sehir,talep_kod').maybeSingle(); } catch (e) { a = { error: e }; }
  if (!a.error) { const d = a.data || {}; talAyar = { online: d.ders_online !== false, yuz: d.ders_yuz !== false, sehir: d.ders_sehir || '' }; talKod = d.talep_kod || ''; }
  if (!isAnon() && !talKod && me && me.id !== OWNER_ID) { try { const k = await sb.rpc('talep_kodum'); if (!k.error && k.data) talKod = k.data; } catch (e) {} }
  await kesBenYukle(); await kesBasYukle(); if (TAL === T) talListeKal(); talRozet(); talYukle();
}
function talListe() {
  const n = talYeni(), A = talAyar, f = TAL.suz || 'hepsi', L = talepler.filter(t => f === 'hepsi' || t.status === f), hazir = me && (me.id === OWNER_ID || talKod);
  const kart = t => {
    const wa = telUlus(t.phone), yer = t.mode === 'online' ? 'Online' + (t.city ? ', ' + t.city : '') : 'Yüz yüze' + (t.area || t.city ? ', ' + [t.area, t.city].filter(Boolean).join(', ') : ''), ne = (t.reasons || []).map(x => tlAd('neden', x)).filter(Boolean).join(', '), za = [(t.days || []).map(x => tlAd('gun', x)).join(', '), (t.times || []).map(x => tlAd('saat', x).toLocaleLowerCase('tr')).join(', ')].filter(Boolean).join(' · ');
    return `<article class="tlKt" data-tid="${esc(t.id)}"><h3>${esc(t.student)}${t.status === 'yeni' ? '<i class="tlR">Yeni</i>' : ''}</h3><p class="tlO1">${tlSinif(t.grade)} · ${tlAd('hedef', t.goal)} · ${esc(yer)}</p><p>${esc(t.school)} · Son yazılı: <b>${t.score == null ? 'belirtilmedi' : +t.score}</b>${ne ? '<br>Neden: ' + esc(ne) : ''}${t.note ? '<br>“' + esc(t.note) + '”' : ''}${za ? '<br>Uygun: ' + esc(za) : ''}<br>Veli: <b>${esc(t.parent)}</b> · ${esc(t.phone)}<br><small>${esc(fmtDT(t.created_at))}</small></p>
      <div class="tlD"><a class="tlN" href="tel:+${wa}">📞 Ara</a><a class="tlN ys" href="https://wa.me/${wa}?text=${encodeURIComponent('Merhaba, ' + t.student + ' için ders talebinizi aldım.')}" target="_blank" rel="noopener">WhatsApp</a></div>
      <div class="tlC kck" role="group" aria-label="Durum">${TLP.durum.map(([k, x]) => `<button type="button" data-tdur="${k}" aria-pressed="${t.status === k}">${x}</button>`).join('')}<button type="button" class="tlSil" data-tsil aria-label="Talebi sil">Sil</button></div></article>`;
  };
  talEl.innerHTML = `<div class="tlK gn">${tlUst('Ders Taleplerim', n ? `<i class="tlR">${n} yeni</i>` : '')}<div class="tlY">
    ${isAnon() ? '<div class="tlAy"><b>Talep almak için hesabınız olmalı</b><p>Misafir hesapta paylaşılacak link verilmez. E-posta ekleyince linkiniz burada görünür.</p></div>' : `<div class="tlAy"><b>Ders Talebi Linkim</b><p class="tlL">${hazir ? esc(talLink().replace('https://', '')) : 'Hazırlanıyor…'}</p><div class="tlD"><button type="button" class="tlN" data-tpay${hazir ? '' : ' disabled'}>Linkimi Paylaş</button><button type="button" class="tlN iki" data-tkop${hazir ? '' : ' disabled'}>Kopyala</button></div>
      ${A ? `<details${TAL.ayar ? ' open' : ''}><summary>Ders şeklim: ${[A.online && 'Online', A.yuz && 'Yüz yüze' + (A.sehir ? ' (' + esc(A.sehir) + ')' : '')].filter(Boolean).join(', ')}</summary><div class="tlC"><button type="button" data-tay="online" aria-pressed="${A.online}">💻 Online</button><button type="button" data-tay="yuz" aria-pressed="${A.yuz}">🏠 Yüz yüze</button></div><label for="talSeh">Yüz yüze ders verdiğim şehir</label><input class="inp" id="talSeh" maxlength="60" value="${esc(A.sehir)}" placeholder="Boş bırakırsanız veliye sorulur"><button type="button" class="tlN" data-tkay>Kaydet</button></details>` : ''}</div>${A ? kesKutu() : ''}`}
    ${hide ? hiddenBox() : `${talepler.length ? `<div class="tlC kck" role="group" aria-label="Süz">${[['hepsi', 'Hepsi']].concat(TLP.durum).map(([k, x]) => `<button type="button" data-tsuz="${k}" aria-pressed="${f === k}">${x}</button>`).join('')}</div>` : ''}${L.length ? L.map(kart).join('') : `<div class="blank">${talepler.length ? 'Bu durumda talep yok.' : 'Henüz ders talebi yok. Linkinizi paylaşınca gelenler burada görünür.'}</div>`}`}</div></div>`;
}
function talListeKal() { if (!TAL || !TAL.liste) return; const y = talEl.querySelector('.tlY'), s = y ? y.scrollTop : 0; talListe(); talEl.querySelector('.tlY').scrollTop = s; }
async function talIsaret(t, st) {
  const eski = t.status; if (eski === st) return; t.status = st; talYukle.s = ''; talListeKal(); talRozet();
  let r; try { r = await sb.from('lesson_requests').update({ status: st }).eq('id', t.id); } catch (e) { r = { error: e }; }
  if (r.error) { t.status = eski; talListeKal(); talRozet(); toast('Kaydedilemedi, tekrar deneyin.'); }
}
talEl.addEventListener('input', e => { const i = e.target.closest('[data-ti]'); if (i && TAL && TAL.form) { TAL.v[i.dataset.ti] = i.value; const E = talEl.querySelector('.err'); if (E) E.textContent = ''; } });
talEl.addEventListener('change', e => { if (e.target.matches('[data-tonay]') && TAL) { TAL.v.onay = e.target.checked; talEl.querySelector('.err').textContent = ''; } });
talEl.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input[data-ti]')) { e.preventDefault(); talIleri(); } });
talEl.addEventListener('toggle', e => { if (TAL && e.target.tagName === 'DETAILS') TAL.ayar = e.target.open; }, true);
talEl.addEventListener('click', async e => {
  const b = e.target.closest('button,a'); if (!b || !TAL) return; const D = b.dataset;
  if ('tg' in D) { talGeri(); return; } if ('tson' in D) { talSon(); return; }
  if ('toyun' in D) { talKapat(); openOyunPub(); return; }
  if ('tn' in D) { talIleri(); return; }
  if ('tveli' in D) { TAL.odak = 'yil'; talGeri(); return; }
  if ('tvelig' in D) { talPaylas(talVeliLink(), 'Matematik özel dersi almak istiyorum. Bu formu doldurur musun?'); return; }
  if (D.tsec) { const h = TAL.sec[+D.tsec], n = TAL.derin; talKapat(); talepAc(h, true); if (TAL) TAL.derin = n; return; }
  if (D.ts) {
    const v = TAL.v; buzz(); const E = talEl.querySelector('.err'); if (E) E.textContent = '';
    if ('cok' in D) { const L = v[D.ts], i = L.indexOf(D.k); if (i < 0) L.push(D.k); else L.splice(i, 1); b.setAttribute('aria-pressed', i < 0); return; }
    v[D.ts] = D.k; if (D.ts !== 'mode') { b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
    const y = talEl.querySelector('.tlY').scrollTop; talForm(); talEl.querySelector('.tlY').scrollTop = y; const q = talEl.querySelector(`[data-ts="mode"][data-k="${D.k}"]`); if (q) q.focus(); return;
  }
  if (!TAL.liste) return;
  const kt = b.closest('[data-tid]'), t = kt && talepler.find(x => x.id === kt.dataset.tid);
  if (D.tsuz) { TAL.suz = D.tsuz; talListeKal(); return; }
  if (D.tdur && t) { buzz(); talIsaret(t, D.tdur); return; }
  if ('tsil' in D && t) {
    if (!confirm(t.student + ' için gelen talep kalıcı olarak silinsin mi? Bu işlem geri alınamaz.')) return;
    const r = await sb.from('lesson_requests').delete().eq('id', t.id); if (r.error) { toast('Silinemedi, tekrar deneyin.'); return; }
    talepler = talepler.filter(x => x !== t); talYukle.s = ''; talListeKal(); talRozet(); toast('Talep silindi'); return;
  }
  if ('tpay' in D || 'tkop' in D) { talPaylas(talLink(), 'tpay' in D && 'Matematik özel dersi için talep formu:'); return; }
  if (D.tay) { const o = D.tay === 'online' ? 'yuz' : 'online'; if (talAyar[D.tay] && !talAyar[o]) { toast('En az biri seçili olmalı.'); return; } talAyar[D.tay] = !talAyar[D.tay]; b.setAttribute('aria-pressed', talAyar[D.tay]); return; }
  if ('tkay' in D) {
    talAyar.sehir = $('talSeh').value.trim(); b.disabled = true; let r; try { r = await yaz(sb.from('programs').upsert({ user_id: me.id, ders_online: talAyar.online, ders_yuz: talAyar.yuz, ders_sehir: talAyar.sehir, updated_at: new Date().toISOString() })); } catch (x) { r = { error: x }; }
    if (r.error) { b.disabled = false; toast('Kaydedilemedi, tekrar deneyin.'); return; } if (TAL) TAL.ayar = false; talListeKal(); toast('Kaydedildi');
  }
});
document.addEventListener('click', e => { const b = e.target.closest('[data-talep],[data-taller]'); if (!b) return; if ('taller' in b.dataset) talepListe(); else if (uiMode === 'student') talepOgrenci(); else talepBasla(); });
$('aTal').onclick = talepBasla;
$('talM').onclick = () => { $('menuScrim').classList.remove('open'); if (ogrVeli()) talepBasla(); else talepListe(); };

/* ---------- Keşfet: onaylı öğretmenler listesi, öğretmenin başvurusu, site sahibinin onayı ---------- */
const KES_PARAM = (() => { try { return new URLSearchParams(location.search).has('kesfet'); } catch (e) { return false; } })();
let KES = null, kesBen = null, kesBas = [], kesBenOk = false, kesSorma = false; try { kesSorma = localStorage.getItem('krcKesSor') === '1'; } catch (e) {}
const kesSorulur = () => talOgr() && !isAnon() && kesBenOk && !kesBen && !kesSorma;
const kesSoru = () => `<div class="hCard talY kesS"><span class="hH">🧭 Veliler Sizi Bulsun mu?</span><span class="hEmpty">Adınızı ve sınıflarınızı yazın, Keşfet’teki öğretmen listesinde hemen görünün.</span><div class="tlD"><button type="button" class="tlN" data-kesgit><span>Keşfet’te </span>Görün</button><button type="button" class="tlN iki" data-kesgec>Şimdi Değil</button></div></div>`;
const kesSahip = () => !!(me && me.id === OWNER_ID && uiMode === 'teacher'), kesBekleyen = () => kesSahip() ? kesBas.filter(x => x.status === 'bekliyor').length : 0;
/* 5,6,7,8 → "5–8. sınıf" */
function sinifYaz(g) {
  const n = (g || []).filter(x => x !== 'mezun').map(Number).sort((a, b) => a - b), p = []; let i = 0;
  while (i < n.length) { let j = i; while (n[j + 1] === n[j] + 1) j++; p.push(j - i > 1 ? n[i] + '–' + n[j] : n.slice(i, j + 1).join(', ')); i = j + 1; }
  return [p.length ? p.join(', ') + '. sınıf' : '', (g || []).includes('mezun') ? 'mezun' : ''].filter(Boolean).join(', ');
}
const kesYer = k => [k.online !== false && 'Online', k.yuz !== false && 'Yüz yüze' + (k.sehir ? ' · ' + k.sehir : '')].filter(Boolean).join(', ');
const kesFoto = k => `<span class="ksF" data-foto="${esc(k.kod || k.id || 'ben')}" aria-hidden="true">${esc((k.name || '?').trim().charAt(0).toLocaleUpperCase('tr'))}</span>`;
/* resim yüklemeyenlerde baş harf; site sahibinin varsayılan resmi KRC logosu */
const kesResim = (p, logo) => okPic(p) ? p : logo ? 'krc-logo.webp' : '';
const kesFotoKoy = L => L.forEach(k => { const p = kesResim(k.photo, k.logo); if (p) talEl.querySelectorAll('.ksF').forEach(e => { if (e.dataset.foto === (k.kod || k.id)) { e.style.backgroundImage = 'url("' + p + '")'; e.textContent = ''; } }); });
async function kesYukle() { for (let i = 0; !sb && i < 40; i++) await new Promise(ok => setTimeout(ok, 150)); if (!sb) return false; let r; try { r = await sb.rpc('kesfet_liste'); } catch (e) { return false; } if (r.error || !Array.isArray(r.data)) return false; KES = r.data; return true; }
/* pencerenin içinde bir üst ekran açar; geri tuşu altındakine döner */
function talUst(d) { const u = TAL; TAL = Object.assign(d, { ust: u, derin: u.derin, eski: u.eski }); talIt(); TAL.ciz(); }
/* ---- veli / öğrenci: liste ---- */
function talepBasla() { return kesfetAc(); }   /* önce her zaman öğretmen listesi */
/* liste boşken de seçilecek bir öğretmen olsun: sitenin kendisi */
const KES0 = { kod: '', id: 'ben', name: 'KRC Matematik', photo: null, grades: ['5', '6', '7', '8', '9', '10', '11', '12', 'mezun'], bio: '', online: true, yuz: true, sehir: '', dogru: true, logo: true };
async function kesfetAc(ilk) {
  talAc({ kesfet: true, q: '', mod: '', sinif: '', ciz: kesCiz }, ilk); const T = TAL; kesCiz();
  if (!(await kesYukle()) && !KES) T.hata = true; if (TAL === T) kesCiz();
}
function kesCiz() {
  const T = TAL;
  talEl.innerHTML = `<div class="tlK gn">${tlUst('Öğretmenleri Keşfet')}<div class="tlY">${T.hata && !KES ? '<div class="blank">Liste yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.</div>' : !KES ? SKEL : `
    <p class="tlA">Öğretmeninizi seçin, sonra ders bilgilerini yazın.</p>
    ${KES.length > 2 ? `<input class="inp" type="search" data-kq placeholder="Ad ya da şehir ara" aria-label="Ad ya da şehir ara" value="${esc(T.q)}" autocomplete="off"><div class="ksS"><div class="tlC kck" role="group" aria-label="Ders şekli">${[['', 'Hepsi'], ['online', 'Online'], ['yuz', 'Yüz yüze']].map(([k, x]) => `<button type="button" data-kmod="${k}" aria-pressed="${T.mod === k}">${x}</button>`).join('')}</div><select class="inp" data-ksin aria-label="Sınıf"><option value="">Bütün sınıflar</option>${TLP.sinif.map(([k]) => `<option value="${k}"${T.sinif === k ? ' selected' : ''}>${tlSinif(k)}</option>`).join('')}</select></div>` : ''}
    <div id="ksL"></div>`}</div></div>`;
  if (KES) kesListe();
}
function kesListe() {
  if (!KES.length) { $('ksL').innerHTML = kesKart(KES0); kesFotoKoy([KES0]); return; }
  const T = TAL, q = T.q.trim().toLocaleLowerCase('tr'), L = KES.filter(k => (!T.mod || k[T.mod] !== false) && (!T.sinif || (k.grades || []).includes(T.sinif)) && (!q || (k.name + ' ' + (k.sehir || '')).toLocaleLowerCase('tr').includes(q)));
  $('ksL').innerHTML = (L.length ? L.map(kesKart).join('') : '<div class="blank">Aramanıza uyan öğretmen yok.</div>')
    + '<button type="button" class="tlS" data-kesec="">Fark etmez, benim için siz seçin</button>';
  kesFotoKoy(L);
}
const kesKart = k => (`<button type="button" class="ksK" data-kesec="${esc(k.kod)}">${kesFoto(k)}<span class="ksT"><b>${esc(k.name)}${k.dogru ? ' <i class="ksO">✓ Onaylı</i>' : ''}</b><small>${esc(sinifYaz(k.grades))}</small><small>${esc(kesYer(k))}</small>${k.bio ? `<em>${esc(k.bio)}</em>` : ''}</span><span class="tlO" aria-hidden="true">›</span></button>`);
/* ---- öğretmen: başvuru ---- */
const KD = { bekliyor: ['✓ Keşfet’te görünüyorsunuz', 'Site yöneticisi hesabınıza bakınca adınızın yanına “Onaylı” yazılır.'], onayli: ['✓ Keşfet’te görünüyorsunuz · Onaylı', 'Veliler sizi listede bulup ders talebi gönderebilir.'], red: ['Keşfet’te görünmüyorsunuz', 'Site yöneticisi sizi listeden çıkardı.'] };
function kesKutu() {
  const n = kesBekleyen(), d = kesBen && KD[kesBen.status];
  return `<div class="tlAy"><b>🧭 Keşfet</b><p>${d ? `<b class="ksD ${kesBen.status}">${d[0]}</b><br>${d[1]}` : 'Veliler sizi öğretmen listesinde bulsun, ders talebini size göndersin.'}</p><button type="button" class="tlN iki" data-kesb>${d ? 'Bilgilerimi Düzenle' : 'Keşfet’te görünmek istiyorum'}</button>${kesSahip() ? `<button type="button" class="tlN iki" data-kesv>👩‍🏫 Keşfet’teki Öğretmenler${n ? ` <i class="tlR">${n} yeni</i>` : ''}</button>` : ''}</div>`;
}
async function kesBenYukle() { if (isAnon()) return; let r; try { r = await sb.rpc('kesfet_benim'); } catch (e) { return; } if (!r.error) { kesBen = r.data || null; kesBenOk = true; } }
async function kesBasYukle() { if (!kesSahip()) return false; let r; try { r = await sb.rpc('kesfet_basvurular'); } catch (e) { return false; } if (r.error || !Array.isArray(r.data)) return false; const f = JSON.stringify(r.data) !== JSON.stringify(kesBas); kesBas = r.data; return f; }
function kesBasvuru() {
  const m = (me && me.user_metadata) || {}, b = kesBen || { name: m.full_name || m.name, instagram: m.instagram }, a = talAyar || { online: true, yuz: true, sehir: '' };
  talUst({ kesb: true, ciz: kesbCiz, v: { ister: true, name: b.name || '', instagram: b.instagram || '', grades: (b.grades || []).slice(), bio: b.bio || '', online: a.online, yuz: a.yuz, sehir: a.sehir } });
}
function kesbCiz() {
  const v = TAL.v;
  talEl.innerHTML = `<div class="tlK">${tlUst('Keşfet')}<div class="tlY"><label class="tlKv ksI"><input type="checkbox" data-kister${v.ister ? ' checked' : ''}><span><b>Keşfet’te görünmek istiyorum</b></span></label>
    ${v.ister ? `<label for="ks_name">Adınız soyadınız</label><input class="inp" id="ks_name" data-ks="name" maxlength="60" autocomplete="name" value="${esc(v.name)}">
    <label for="ks_ig">Instagram hesabınız</label><input class="inp" id="ks_ig" data-ks="instagram" maxlength="80" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="kullaniciadi" value="${esc(v.instagram)}"><p class="ksN">Veliler sizi seçince “Instagram’ında Gör” düğmesiyle sayfanıza bakabilir.</p>
    <label>Ders verdiğiniz sınıflar</label><div class="tlC" role="group" aria-label="Ders verdiğiniz sınıflar">${TLP.sinif.map(([k, t]) => `<button type="button" data-ksg="${k}" aria-pressed="${v.grades.includes(k)}">${t}</button>`).join('')}</div>
    <label>Ders şekliniz</label><div class="tlC"><button type="button" data-ksm="online" aria-pressed="${v.online}">💻 Online</button><button type="button" data-ksm="yuz" aria-pressed="${v.yuz}">🏠 Yüz yüze</button></div>
    <label for="ks_seh">Yüz yüze ders verdiğiniz şehir</label><input class="inp" id="ks_seh" data-ks="sehir" maxlength="60" autocomplete="off" value="${esc(v.sehir)}">
    <label for="ks_bio">Kendinizi kısaca tanıtın <em>(isteğe bağlı)</em></label><textarea class="inp" id="ks_bio" data-ks="bio" maxlength="200" placeholder="Örn. LGS matematik, 8 yıl deneyim">${esc(v.bio)}</textarea>
    <p class="ksN">Adınız, profil fotoğrafınız, Instagram hesabınız, sınıflarınız, şehriniz ve tanıtımınız herkese açık görünür. İstediğiniz zaman çıkabilirsiniz.</p>` : `<p class="tlA">${kesBen ? 'Kaydedince Keşfet’ten çıkarılırsınız. Ders talebi linkiniz çalışmaya devam eder.' : 'Keşfet’te görünmezsiniz.'}</p>`}
    </div><footer><p class="err" role="alert"></p><button type="button" class="tlN" data-ksk>${!v.ister || kesBen ? 'Kaydet' : 'Keşfet’te Görün'}</button></footer></div>`;
}
const igAd = x => String(x || '').trim().replace(/^https?:\/\//i, '').replace(/^(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '');
async function kesKaydet() {
  const T = TAL, v = T.v, E = talEl.querySelector('.err'), hata = (m, i) => { E.textContent = m; if (i) $(i).focus(); };
  if (v.ister) {
    if (v.name.trim().length < 3) return hata('Adınızı soyadınızı yazın.', 'ks_name'); if (!/^[A-Za-z0-9._]{1,30}$/.test(igAd(v.instagram))) return hata('Instagram kullanıcı adınızı yazın. Örnek: krc.matematik', 'ks_ig');
    if (!v.grades.length) return hata('En az bir sınıf seçin.'); if (!v.online && !v.yuz) return hata('Online ya da yüz yüze, en az birini seçin.'); if (v.yuz && v.sehir.trim().length < 2) return hata('Yüz yüze ders verdiğiniz şehri yazın.', 'ks_seh');
  } else if (!kesBen) { talGeri(); return; }
  if (T.gidiyor) return; T.gidiyor = true; const B = talEl.querySelector('[data-ksk]'); B.disabled = true; let r = null;
  try {
    if (!v.ister) r = await sb.rpc('kesfet_cik');
    else { r = await yaz(sb.from('programs').upsert({ user_id: me.id, ders_online: v.online, ders_yuz: v.yuz, ders_sehir: v.sehir.trim(), updated_at: new Date().toISOString() })); if (!r.error) { talAyar = { online: v.online, yuz: v.yuz, sehir: v.sehir.trim() }; r = await sb.rpc('kesfet_basvur', { p: { name: v.name.trim(), instagram: igAd(v.instagram), grades: v.grades, bio: v.bio.trim() } }); } }
  } catch (e) { r = { error: e }; }
  T.gidiyor = false; if (TAL !== T) return; const d = r.data;
  if (r.error || (v.ister && !(d && d.ok))) { B.disabled = false; hata(d && d.neden === 'hesap' ? 'Bunun için öğretmen hesabı gerekir.' : d && d.neden === 'bilgi' ? 'Bilgilerden biri kabul edilmedi, kontrol edin.' : 'Kaydedilemedi, tekrar deneyin.'); return; }
  kesBen = v.ister ? { name: v.name.trim(), instagram: igAd(v.instagram), grades: v.grades.slice(), bio: v.bio.trim(), status: d.status } : null; KES = null; buzz();
  toast(!v.ister ? 'Keşfet’ten çıkarıldınız' : d.status === 'red' ? 'Kaydedildi' : 'Kaydedildi, Keşfet’te görünüyorsunuz'); talGeri();
}
document.addEventListener('click', async e => { const b = e.target.closest('[data-kesgit],[data-kesgec]'); if (!b) return; if ('kesgec' in b.dataset) { kesSorma = true; try { localStorage.setItem('krcKesSor', '1'); } catch (x) {} renderHome(); toast('İstediğinizde Ders Taleplerim’den açabilirsiniz'); return; } await talepListe(); if (TAL && TAL.liste) kesBasvuru(); });
/* ---- site sahibi: listedeki öğretmenler ---- */
function kesBasvurular() { talUst({ kesv: true, ciz: kesvCiz }); const T = TAL; kesBasYukle().then(f => { if (f && TAL === T) kesvCiz(); }); }
function kesvCiz() {
  const y = talEl.querySelector('.tlY'), s = y && TAL.cizildi ? y.scrollTop : 0, n = kesBekleyen(); TAL.cizildi = true;
  talEl.innerHTML = `<div class="tlK gn">${tlUst('Keşfet’teki Öğretmenler', n ? `<i class="tlR">${n} yeni</i>` : '')}<div class="tlY">${kesBas.length ? kesBas.map(k => `<article class="tlKt" data-kid="${esc(k.id)}"><div class="ksB">${kesFoto(k)}<div><h3>${esc(k.name)}</h3><a href="https://www.instagram.com/${encodeURIComponent(k.instagram)}/" target="_blank" rel="noopener">Instagram: @${esc(k.instagram)} ↗</a></div></div>
    <p>${esc(sinifYaz(k.grades))}<br>${esc(kesYer(k))}${k.bio ? '<br>“' + esc(k.bio) + '”' : ''}<br><b class="ksD ${esc(k.status)}">${k.status === 'onayli' ? '✓ Listede, onaylı' : k.status === 'red' ? 'Listede değil' : '👀 Listede, kontrolünüzü bekliyor'}</b> · <small>${esc(fmtDT(k.at))}</small></p>
    <div class="tlD">${k.status !== 'onayli' ? `<button type="button" class="tlN ys" data-kkar="onayli">${k.status === 'red' ? 'Listeye Al' : 'Onayla'}</button>` : ''}${k.status !== 'red' ? `<button type="button" class="tlN iki" data-kkar="red">Listeden Çıkar</button>` : ''}</div></article>`).join('') : '<div class="blank">Keşfet’te henüz başka öğretmen yok.</div>'}</div></div>`;
  kesFotoKoy(kesBas); talEl.querySelector('.tlY').scrollTop = s;
}
async function kesKarar(id, d) {
  const k = kesBas.find(x => x.id === id); if (!k || k.gidiyor) return; k.gidiyor = true; let r; try { r = await sb.rpc('kesfet_karar', { p_id: id, p_durum: d }); } catch (e) { r = { error: e }; }
  k.gidiyor = false; if (r.error || !r.data) { toast('Kaydedilemedi, tekrar deneyin.'); return; }
  k.status = d; KES = null; buzz(); toast(d === 'onayli' ? k.name + ' onaylandı' : k.name + ' listeden çıkarıldı'); talRozet(); if (TAL && TAL.kesv) kesvCiz();
}
talEl.addEventListener('input', e => { if (!TAL) return; const D = e.target.dataset; if ('kq' in D) { TAL.q = e.target.value; kesListe(); } else if (D.ks && TAL.kesb) { TAL.v[D.ks] = e.target.value; talEl.querySelector('.err').textContent = ''; } });
talEl.addEventListener('change', e => { if (!TAL) return; const D = e.target.dataset; if ('ksin' in D) { TAL.sinif = e.target.value; kesListe(); } else if ('kister' in D) { TAL.v.ister = e.target.checked; kesbCiz(); talEl.querySelector('[data-kister]').focus(); } });
talEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !TAL) return; const D = b.dataset;
  if ('kesec' in D && TAL.kesfet) { talepSec(D.kesec ? { kod: D.kesec } : {}); return; }
  if ('kdeg' in D && TAL.form) { const n = TAL.derin; talKapat(); kesfetAc(true); TAL.derin = n; return; }
  if ('kmod' in D) { TAL.mod = D.kmod; b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); kesListe(); return; }
  if ('kesb' in D) { kesBasvuru(); return; } if ('kesv' in D) { kesBasvurular(); return; } if ('ksk' in D) { kesKaydet(); return; }
  if (D.ksg || D.ksm) { const v = TAL.v; buzz(); talEl.querySelector('.err').textContent = ''; if (D.ksm) v[D.ksm] = !v[D.ksm]; else { const i = v.grades.indexOf(D.ksg); if (i < 0) v.grades.push(D.ksg); else v.grades.splice(i, 1); } b.setAttribute('aria-pressed', D.ksm ? v[D.ksm] : v.grades.includes(D.ksg)); return; }
  if (D.kkar) { const id = b.closest('[data-kid]').dataset.kid; if (D.kkar === 'red' && !confirm(kesBas.find(x => x.id === id).name + ' listeden çıkarılsın mı?')) return; kesKarar(id, D.kkar); }
});

/* ---------- şikâyet / sorun bildirme ve hesap silme ---------- */
const SKN = { ogretmen: [['yanlis', 'Bilgileri yanlış'], ['sahte', 'Sahte hesap'], ['uygunsuz', 'Uygunsuz içerik'], ['diger', 'Diğer']], dosya: [['uygunsuz', 'Uygunsuz içerik'], ['yanlis', 'İçinde yanlış var'], ['telif', 'İzinsiz paylaşılmış'], ['diger', 'Diğer']], sorun: [['calismiyor', 'Bir şey çalışmıyor'], ['uygunsuz', 'Uygunsuz içerik'], ['oneri', 'Önerim var'], ['diger', 'Diğer']] };
const SKT = { ogretmen: 'Öğretmeni Şikâyet Et', dosya: 'Dosyayı Şikâyet Et', sorun: 'Sorun Bildir' };
const SKNT = Object.fromEntries(Object.values(SKN).flat());
let sikler = [];
const sikYeni = () => kesSahip() ? sikler.filter(x => x.status === 'yeni').length : 0;
const sikKart = () => `<button type="button" class="hCard talY" data-sikler><span class="hH">🚩 Gelen Bildirimler <i class="tlR">${sikYeni()} yeni</i><span>Aç ›</span></span><span class="hEmpty">Şikâyet ve sorun bildirimlerini kontrol edin.</span></button>`;
async function sikYukle() {
  if (!sb || !kesSahip()) return false; let r; try { r = await sb.rpc('sikayet_liste'); } catch (e) { return false; }
  if (r.error || !Array.isArray(r.data) || JSON.stringify(r.data) === JSON.stringify(sikler)) return false; sikler = r.data; return true;
}
const sikPencere = d => { if (TAL) talUst(d); else { talAc(d); TAL.ciz(); } };
function sikAc(o) { sikPencere({ sik: o, v: { neden: '', not: '' }, ciz: sikCiz }); }
function sikCiz() {
  const T = TAL, o = T.sik, v = T.v;
  if (T.bitti) { talEl.innerHTML = `<div class="tlK">${tlUst(SKT[o.kind])}<div class="tlY tlOk"><div class="tlTik" aria-hidden="true">✓</div><h2>Bize ulaştı</h2><p class="tlA">Teşekkür ederiz, inceleyeceğiz.</p></div><footer><button type="button" class="tlN" data-skkapat>Kapat</button></footer></div>`; return; }
  talEl.innerHTML = `<div class="tlK">${tlUst(SKT[o.kind])}<div class="tlY">${o.ad ? `<p class="tlA"><b>${esc(o.ad)}</b></p>` : ''}<h2>${o.kind === 'sorun' ? 'Konu nedir?' : 'Neden şikâyet ediyorsunuz?'}</h2>
    <div class="tlC" role="group" aria-label="Neden">${SKN[o.kind].map(([k, t]) => `<button type="button" data-skn="${k}" aria-pressed="${v.neden === k}">${t}</button>`).join('')}</div>
    <label for="skNot">Açıklama <em>(isteğe bağlı)</em></label><textarea class="inp" id="skNot" rows="4" maxlength="500">${esc(v.not)}</textarea>
    <p class="tlA">${o.kind === 'sorun' ? 'Cevap isterseniz telefonunuzu ya da e-postanızı da yazın.' : 'Şikâyet yalnızca site yöneticisine gider. Karşı taraf kimin şikâyet ettiğini görmez.'}</p></div><div class="err" role="alert"></div><footer><button type="button" class="tlN" data-skgon>Gönder</button></footer></div>`;
}
async function sikGonder(b) {
  const T = TAL, o = T.sik, v = T.v, E = talEl.querySelector('.err'); if (T.gidiyor) return;
  if (!v.neden) { E.textContent = 'Önce bir neden seçin.'; return; }
  if (!sb) { E.textContent = 'İnternet bağlantınızı kontrol edin.'; return; }
  T.gidiyor = true; b.disabled = true; E.textContent = ''; let r; try { r = await sb.rpc('sikayet_gonder', { p: { kind: o.kind, kod: o.kod, id: o.id, neden: v.neden, aciklama: v.not } }); } catch (e) { r = { error: e }; }
  T.gidiyor = false; if (TAL !== T) return;
  if (!r.error && r.data && r.data.ok) { T.bitti = true; buzz(); sikCiz(); talEl.querySelector('[data-skkapat]').focus(); return; }
  b.disabled = false; const n = r.data && r.data.neden;
  E.textContent = n === 'cok' ? 'Bugün çok fazla bildirim gönderildi. Yarın tekrar deneyin.' : n === 'hedef' ? 'Bu içerik artık yayında değil.' : 'Gönderilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.';
}
/* site sahibi: gelen bildirimler */
function sikListe() { sikPencere({ skl: true, ciz: sikListeCiz }); const T = TAL; sikYukle().then(f => { if (f && TAL === T) sikListeCiz(); }); }
function sikListeCiz() {
  const y = talEl.querySelector('.tlY'), s = y && TAL.cizildi ? y.scrollTop : 0, n = sikYeni(); TAL.cizildi = true;
  talEl.innerHTML = `<div class="tlK gn">${tlUst('Gelen Bildirimler', n ? `<i class="tlR">${n} yeni</i>` : '')}<div class="tlY">${sikler.length ? sikler.map(k => `<article class="tlKt" data-skid="${esc(k.id)}"><h3>${k.kind === 'ogretmen' ? '👩‍🏫 ' + esc(k.hedef) : k.kind === 'dosya' ? '📄 ' + esc(k.hedef) : '💬 Sorun bildirimi'}</h3>
    <p><b>${esc(SKNT[k.neden] || '')}</b>${k.teacher ? '<br>Paylaşan: ' + esc(k.teacher) : ''}${k.aciklama ? '<br>“' + esc(k.aciklama) + '”' : ''}${k.instagram ? `<br><a class="tlL" href="https://www.instagram.com/${encodeURIComponent(k.instagram)}/" target="_blank" rel="noopener">Instagram: @${esc(k.instagram)} ↗</a>` : ''}<br><small>${esc(fmtDT(k.at))}</small> <span class="skDur">${k.status === 'yeni' ? '· Yeni' : k.status === 'kaldirildi' ? '· Yayından kaldırıldı' : '· Bakıldı'}</span></p>
    ${k.kind === 'dosya' && (k.file_path || okLink(k.link_url)) ? '<button type="button" class="tlN iki" data-skac style="margin-bottom:8px">Dosyayı Aç</button>' : ''}<div class="tlD">${k.status === 'yeni' ? `<button type="button" class="tlN ys" data-skk="bakildi">${k.kind === 'sorun' ? 'Baktım' : 'Sorun Yok'}</button>` : k.status === 'kaldirildi' ? '<button type="button" class="tlN iki" data-skk="bakildi">Yeniden Yayınla</button>' : ''}${k.kind !== 'sorun' && k.status !== 'kaldirildi' ? '<button type="button" class="tlN kir" data-skk="kaldirildi">Yayından Kaldır</button>' : ''}</div></article>`).join('') : '<div class="blank">Henüz bildirim yok.</div>'}</div></div>`;
  talEl.querySelector('.tlY').scrollTop = s;
}
async function sikKarar(id, d) {
  const k = sikler.find(x => x.id === id); if (!k || k.gidiyor) return;
  if (d === 'kaldirildi' && !confirm(k.hedef + ' yayından kaldırılsın mı?')) return;
  k.gidiyor = true; let r; try { r = await sb.rpc('sikayet_karar', { p_id: id, p_durum: d }); } catch (e) { r = { error: e }; }
  k.gidiyor = false; if (r.error || !r.data) { toast('Kaydedilemedi, tekrar deneyin.'); return; }
  k.status = d; KES = null; buzz(); toast(d === 'kaldirildi' ? 'Yayından kaldırıldı' : 'Kaydedildi'); await sikYukle(); talRozet(); if (TAL && TAL.skl) sikListeCiz();
}
/* ---------- kullanım sayacı: gün gün yalnız sayı (kaç cihaz girdi, hangi oyun kaç kez açıldı); ad, hesap, cihaz bilgisi gitmez. "Bugün sayıldı" işareti cihazda durur. Sahibin cihazları sayılmaz */
const SAY = { ac: (/^krcmatematik\.(github\.io|com)$/.test(location.hostname) && !navigator.webdriver) || window.__sayac === true /* deneme */, b: null };
function sayGun() { const g = ymd(new Date()); if (!SAY.b || SAY.b.g !== g) { let o = null; try { o = JSON.parse(localStorage.getItem('krcSay') || 'null'); } catch (e) {} SAY.b = o && o.g === g && Array.isArray(o.k) ? o : { g, k: [] }; } return SAY.b; }
function saySahip() { try { if (me && me.id === OWNER_ID) localStorage.setItem('krcSayma', '1'); return localStorage.getItem('krcSayma') === '1'; } catch (e) { return true; } }
/* L: günde bir kez sayılanlar, H: her seferinde sayılanlar */
async function sayGonder(L, H = []) {
  if (!SAY.ac || saySahip() || !sb || navigator.onLine === false) return; const b = sayGun(), y = L.filter(k => !b.k.includes(k)), p = y.concat(H); if (!p.length) return;
  b.k.push(...y); const yaz = () => { try { localStorage.setItem('krcSay', JSON.stringify(b)); } catch (e) {} }; yaz(); let r; try { r = await sb.rpc('sayac_ekle', { p }); } catch (e) { r = { error: e }; }
  if (r && r.error) { b.k = b.k.filter(k => !y.includes(k)); yaz(); }
}
const sayGir = () => { if (!document.hidden) sayGonder(['kisi'].concat(tokenMode || uiMode === 'student' ? ['ogrenci'] : !me ? [] : isAnon() ? ['misafir'] : uiMode === 'teacher' ? ['ogretmen'] : [])); };
function sayOyun(id) { sayGonder(['kisi', 'oynayan'], ['oyun', 'o:' + id]); }
[4000, 20000].forEach(t => setTimeout(sayGir, t)); document.addEventListener('visibilitychange', () => setTimeout(sayGir, 1500));
/* site sahibi: sayaç ekranı */
const SYA = { patron: ["Ali Hoca'yı Yen", '⚔️'], duello: ['Düello', '👥'], gun: ['Günün 5 Sorusu', '📅'] };
function sayAc() { const T = { syc: true, d: null, ciz: sayCiz }; sikPencere(T); loadOyun().then(() => { if (TAL === T || (TAL && TAL.syc)) sayCiz(); }).catch(() => {}); sayYukle(); }
async function sayYukle() { const T = TAL; let r; try { r = sb ? await sb.rpc('sayac_ozet') : { error: 1 }; } catch (e) { r = { error: e }; } if (TAL !== T || !T.syc) return; T.hata = !!r.error || !r.data; if (!T.hata) T.d = r.data; sayCiz(); }
function sayCiz() {
  const T = TAL, d = T.d, y = talEl.querySelector('.tlY'), s = y && T.cizildi ? y.scrollTop : 0; T.cizildi = true;
  let h = T.hata ? '<div class="blank">Sayılar yüklenemedi. İnternet bağlantınızı kontrol edin.</div>' : '<div class="blank">Yükleniyor…</div>';
  if (d) {
    const G = i => { const t = new Date(d.bugun + 'T12:00:00'); t.setDate(t.getDate() - i); return ymd(t); }, al = (g, k) => +((d.gunler[g] || {})[k] || 0), b = k => al(d.bugun, k), ad = g => { const t = new Date(g + 'T12:00:00'); return t.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }); };
    const gun = Array.from({ length: 7 }, (_, i) => G(i)).filter(g => d.ilk && g >= d.ilk), enb = Math.max(1, ...gun.map(g => al(g, 'kisi'))), bak = Math.max(0, b('kisi') - b('ogretmen') - b('ogrenci') - b('misafir'));
    const tur = [[b('ogretmen'), 'öğretmen'], [b('ogrenci'), 'öğrenci ya da veli'], [b('misafir'), 'misafir'], [bak, 'hesap açmadan bakan']].filter(x => x[0]).map(x => `${x[0]} ${x[1]}`).join(' · ');
    h = `<h2>Bugün</h2><div class="syK"><div><b>${b('kisi')}</b><span>kişi girdi</span></div><div><b>${b('oynayan')}</b><span>kişi oynadı</span></div><div><b>${b('oyun')}</b><span>oyun açıldı</span></div></div>${tur ? `<p class="tlA syT">${tur}</p>` : ''}
      ${gun.length ? `<h2>Son 7 Gün</h2><div class="syG">${gun.map((g, i) => `<div><span>${i ? new Date(g + 'T12:00:00').toLocaleDateString('tr-TR', { weekday: 'long' }) : 'Bugün'}</span><i><u style="width:${Math.round(al(g, 'kisi') / enb * 100)}%"></u></i><b>${al(g, 'kisi')} kişi</b><small>${al(g, 'oyun')} oyun</small></div>`).join('')}</div>` : ''}
      ${d.oyunlar.length ? `<h2>En Çok Oynananlar</h2><p class="tlA">Son 7 gün</p><ol class="syO">${d.oyunlar.map(([id, n]) => { const o = window.KRCOyun && KRCOyun.byId && KRCOyun.byId[id], a = SYA[id] || (o ? [o.ad, o.ic, o.g] : [id, '🎮']); return `<li><i aria-hidden="true">${esc(a[1])}</i><span>${esc(a[0])}${a[2] ? `<small>${a[2]}. sınıf</small>` : ''}</span><b>${n}</b></li>`; }).join('')}</ol>` : ''}
      <h2>Kayıtlı Hesap</h2><p class="syH"><b>${d.hesap}</b> hesap${d.yeni ? `, <b>${d.yeni}</b> tanesi son 7 günde açıldı` : ''}</p>
      <p class="tlA syT">${d.ilk ? `Sayım ${ad(d.ilk)} günü başladı. ` : 'Henüz sayılan giriş yok. '}Sizin girdiğiniz cihazlar sayılmaz. Bir kişi iki cihazdan girerse iki sayılır. İsim tutulmaz.</p>`;
  }
  talEl.innerHTML = `<div class="tlK gn">${tlUst('Kullanım Sayacı')}<div class="tlY">${h}</div></div>`; talEl.querySelector('.tlY').scrollTop = s;
}
/* hesabı ve ona bağlı her şeyi sil */
function silAc() { if (!me || tokenMode || me.id === OWNER_ID) return; sikPencere({ sil: true, ciz: silCiz }); }
function silCiz() {
  const og = uiMode === 'teacher';
  talEl.innerHTML = `<div class="tlK">${tlUst('Hesabımı Sil')}<div class="tlY"><h2>Bu işlem geri alınamaz</h2><p class="tlA">Şunlar kalıcı olarak silinir:</p>
    <ul class="skSil"><li>Hesabınız ve giriş bilgileriniz</li>${og ? '<li>Ders programınız ve öğrencileriniz</li><li>Ödeme ve ders kayıtlarınız</li><li>Kitaplığa yüklediğiniz dosyalar</li>' + (ogrVeli() ? '' : '<li>Gelen ders talepleri ve Keşfet kartınız</li>') : '<li>Öğretmeninizle olan bağlantınız</li>'}<li>Gönderdiğiniz ders talepleri</li></ul>
    ${og ? '<button type="button" class="tlN iki" data-skyed>💾 Önce Verilerimi İndir</button>' : ''}
    <label for="skOnay">Onaylamak için kutuya <b>SİL</b> yazın</label><input class="inp" id="skOnay" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false"></div><div class="err" role="alert"></div><footer><button type="button" class="tlN kir" data-sksil disabled>Hesabımı Kalıcı Olarak Sil</button></footer></div>`;
}
const silOnay = v => /^s[iıİI]l$/i.test(String(v).trim());
async function silYap(b) {
  const T = TAL, E = talEl.querySelector('.err'); if (T.gidiyor || !silOnay($('skOnay').value)) return;
  if (!sb) { E.textContent = 'Hesabı silmek için internet gerekli.'; return; }
  T.gidiyor = true; b.disabled = true; b.textContent = 'Siliniyor…'; E.textContent = '';
  try {
    /* önce yüklenen dosyalar, sonra hesap */
    const D = sb.storage.from('notlar');
    for (let i = 0; i < 50; i++) { const l = await D.list(me.id, { limit: 100 }); if (l.error) throw l.error; if (!l.data.length) break; const x = await D.remove(l.data.map(f => me.id + '/' + f.name)); if (x.error) throw x.error; }
    const r = await sb.rpc('hesabimi_sil', { p_onay: 'SIL' }); if (r.error || !r.data || !r.data.ok) throw r.error || new Error((r.data && r.data.neden) || 'hata');
  } catch (e) { T.gidiyor = false; if (TAL === T) { b.disabled = false; b.textContent = 'Hesabımı Kalıcı Olarak Sil'; E.textContent = 'Silinemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.'; } return; }
  userOut = true; talSon(); toast('Hesabınız silindi'); try { await sb.auth.signOut({ scope: 'local' }); } catch (e) {}
}
$('sayB').onclick = sayAc; $('bilB').onclick = () => { if (kesSahip()) sikListe(); else sikAc({ kind: 'sorun' }); };
$('silB').onclick = silAc; $('sSil').onclick = silAc; $('sBil').onclick = () => sikAc({ kind: 'sorun' });
document.addEventListener('click', e => { if (e.target.closest('[data-sikler]')) sikListe(); });
talEl.addEventListener('input', e => { if (!TAL) return; if (e.target.id === 'skNot' && TAL.sik) TAL.v.not = e.target.value; else if (e.target.id === 'skOnay') talEl.querySelector('[data-sksil]').disabled = !silOnay(e.target.value); });
talEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !TAL) return; const D = b.dataset;
  if ('skog' in D && TAL.form) { sikAc({ kind: 'ogretmen', kod: TAL.hedef.kod, ad: TAL.bilgi.ad }); return; }
  if (D.skn) { TAL.v.neden = D.skn; buzz(); talEl.querySelector('.err').textContent = ''; b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
  if ('skgon' in D) { sikGonder(b); return; } if ('skkapat' in D) { TAL.bitti = false; talGeri(); return; }
  if (D.skk) { sikKarar(b.closest('[data-skid]').dataset.skid, D.skk); return; }
  if ('skac' in D) { const k = sikler.find(x => x.id === b.closest('[data-skid]').dataset.skid); if (k.file_path) openFile(k); else window.open(k.link_url, '_blank', 'noopener'); return; }
  if ('skyed' in D) { $('bakB').onclick(); return; } if ('sksil' in D) silYap(b);
});

/* ---------- start ---------- */
setTab(false);
const cached = readCache(), stuCached = readStu();
const useTokens = !recovering && (TOK_PARAM.length > 0 || (!cached && !stuCached && readTokens().length > 0));
if (recovering) showAuth('Yükleniyor…');
else if (useTokens) { tokenMode = true; uiMode = null; hideAllViews(); $('stuV').hidden = false; $('sTabbar').hidden = false; showSPage(spage); stuData = readTok(); if (stuData) renderStudent(); else sMsg('Yükleniyor…'); uiMode = 'student'; }
else if (stuCached) {
  stuData = stuCached.data; me = sakliKul(stuCached);
  if (!cachedRole(me.id)) saveRole('student');
  openApp(me);
} else if (cached) {
  setHours(cached.hours || STD_HOURS); slots = cached.slots || {}; studs = cached.studs || {}; avatar = okPic(cached.avatar) ? cached.avatar : null; applyAvatar(); brand1 = cached.brand1 == null ? null : cached.brand1; brand2 = cached.brand2 == null ? null : cached.brand2; renk1 = cached.renk1 || null; renk2 = cached.renk2 || null; applyBrand(); notes = withThumbs(cached.notes || []); fees = cached.fees || {}; pays = cached.pays || []; marks = cached.marks || {}; adj = cached.adj || {}; greet = typeof cached.greet === 'string' ? cached.greet : null;
  me = sakliKul(cached); if (!cachedRole(me.id)) saveRole('teacher');
  openApp(me);
} else showAuth('Yükleniyor…');
let started = false;
function start() {
  if (started) return; started = true;
  if (OYN_PARAM && !tokenMode) openOyunPub();
  if (KES_PARAM && DERS_PARAM === null) kesfetAc(true);
  if (DERS_PARAM !== null) talepAc(DERS_PARAM ? { kod: DERS_PARAM } : {}, true);
  if (!window.supabase) { if (!uiMode) showAuth('Sayfa yüklenemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin.'); else showMsg('İnternete bağlanılamadı; gösterilen program son kaydedilen hali.'); return; }
  sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: recovering, flowType: 'implicit', storageKey: TK, lock: (name, timeout, fn) => fn() } });
  if (!me) { $('authBox').hidden = true; }
  if (recErr && !recovering) {
    clearHash();
    setTimeout(() => { if (!me) { showAuth(); openFold(); $('aErr').textContent = 'Şifre yenileme bağlantısının süresi dolmuş ya da daha önce kullanılmış. E-postanızı yazıp “Şifremi unuttum”a yeniden dokunun.'; } }, 300);
  }
  if (BOS_PARAM) { openBos(); }
  else if (PUB_PARAM && !tokenMode) { openPublic(); }
  else if (tokenMode) { uiMode = null; openTokenStudent(); }
  sb.auth.onAuthStateChange((ev, session) => {
    const u = session && session.user;
    setTimeout(() => {
      if (u && recovering) { me = u; showRecover(); return; }
      if (u && !u.is_anonymous && u.user_metadata && u.user_metadata.pw_set === false) { me = u; showRecover(true); return; }
      if (uiMode === 'bos') { me = u || null; return; }
      /* öğretmen hesabı açıksa bu cihazda öğretmen ekranı öncelikli (öğrenci bağlantısı denemek için açılmış olsa bile) */
      if (tokenMode && u && cachedRole(u.id) !== 'student') { tokenMode = false; uiMode = null; stuData = null; try { history.replaceState(null, '', location.pathname); } catch (e) {} setManifest(); openApp(u); return; }
      if (tokenMode || isPub()) { me = u || null; if (isPub()) pubBackT(); return; }
      if (u) { if (!uiMode || !me || me.id !== u.id) openApp(u); else { const esk = JSON.stringify(me.user_metadata || 0); me = u; if (uiMode === 'teacher' && JSON.stringify(u.user_metadata || 0) !== esk) anonUI(); resolveRole(u); } }   /* başka cihazda değişen seçim, sunucunun öteki yanıtları beklenmeden görünür */
      else if (!userOut && (me || readCache()) && !sessGone) {
        /* oturum internet yokken yenilenemedi: ekrandaki veriler silinmez, bağlantı gelince tekrar denenir */
        if (!sessWait) { sessWait = true; const retry = async () => { removeEventListener('online', retry); let s = null; try { s = (await sb.auth.refreshSession()).data.session; } catch (e) {} sessWait = false; if (!s && navigator.onLine !== false) { sessGone = true; sb.auth.signOut().catch(() => {}); } }; if (navigator.onLine === false) addEventListener('online', retry); else setTimeout(retry, 1500); }
      }
      else { const wasOut = userOut; userOut = false; sessGone = false; me = null; slots = {}; studs = {}; setHours(null); avatar = null; applyAvatar(); brand1 = brand2 = renk1 = renk2 = null; applyBrand(); notes = []; fees = {}; pays = []; adj = {}; marks = {}; lastSig = ''; stuData = null; talepler = []; talYukle.s = ''; talAyar = null; talKod = ''; talDurumT = ''; kesBen = null; kesBenOk = false; kesBas = []; try { localStorage.removeItem(CK); localStorage.removeItem(SK); } catch (e) {}
        /* boş misafir hesabı sunucuda silindiyse (veri girilmeden 3 gün açılmayınca) aynı türde yeni misafir hesabı sessizce açılır */
        let k = null; try { k = wasOut ? null : localStorage.getItem(GK); if (wasOut) localStorage.removeItem(GK); } catch (e) {}
        if (k) { sb.auth.signInAnonymously({ options: { data: { role: 'teacher', kind: k, kvkk_ok: new Date().toISOString() } } }).then(r => { if (r.error) showAuth(); }).catch(() => showAuth()); }
        else showAuth(); }
    }, 0);
  });
}
/* eski adresten gelen misafirin programı: oturum burada yenilenir (yalnız misafir hesabı kabul edilir), sonra uygulama açılır */
async function misafirTasi() {
  let o = null; try { o = JSON.parse(localStorage.getItem('krcTasiR') || 'null'); if (o && localStorage.getItem(TK)) { localStorage.removeItem('krcTasiR'); o = null; } } catch (e) {} if (!o || !o.r) return;
  const c = window.AbortController ? new AbortController() : null, z = setTimeout(() => c && c.abort(), 9000); let r = null, j = null;
  try { r = await fetch(SB_URL + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY }, body: JSON.stringify({ refresh_token: o.r }), signal: c ? c.signal : undefined }); j = await r.json(); } catch (e) {}
  clearTimeout(z);
  try {
    if (r && r.ok && j && j.access_token && j.user && j.user.is_anonymous) { j.expires_at = j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600); localStorage.setItem(GK, o.g); localStorage.setItem(TK, JSON.stringify(j)); localStorage.removeItem('krcTasiR'); setTimeout(() => toast('Programınız yeni adresimize taşındı'), 1200); }
    else if (r && (r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429))) localStorage.removeItem('krcTasiR');
    else setTimeout(() => toast('Programınız henüz taşınamadı. İnternet gelince sayfayı yenileyin.'), 1200);
  } catch (e) {}
}
/* giriş kitaplığı bu dosyadan önce çalışır (defer); yüklenemediyse de uygulama açılır, uyarı gösterilir */
if ((() => { try { return !!localStorage.getItem('krcTasiR'); } catch (e) { return false; } })()) misafirTasi().then(start, start); else if (window.__tasiB) window.__tasiB.then(start); else start();   /* __tasiB: eski adreste, misafirin yeni adrese geçip geçmeyeceği belli olana kadar */
/* programı yeni adrese taşınmış misafir eski adresi açtı ama yeni adrese ulaşılamadı: programının nerede olduğu söylenir */
{ const haber = () => setTimeout(() => toast('Programınız yeni adresimizde: krcmatematik.com'), 900); if (window.__tasiE) haber(); else addEventListener('krcTasiE', haber, { once: true }); }
/* ilk açılışta (önbellek yokken) yazı tipi ya da veri geç gelince yan düğmeleri yeniden yerleştir */
(function () {
  let t = null; const again = () => { clearTimeout(t); t = setTimeout(() => { try { alignCards(); placeBars(); } catch (e) {} }, 150); };
  try { document.fonts.ready.then(again); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', again); } catch (e) {}
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(again); ['tFeed', 'nFeed', 'pFeed', 'hFeed', 'payFeed', 'sNFeed', 'appV'].forEach(id => { const el = $(id); if (el) ro.observe(el); }); document.querySelectorAll('.phead').forEach(el => ro.observe(el)); }
  addEventListener('load', again);
})();
/* ---------- tanıtım turu: ilk girişte sorar, gerçek düğmeleri tek tek gösterir; sonra her sekmede bir kez ipucu ---------- */
(() => {
  const TK2 = 'krcTur';
  let st = {}; try { st = JSON.parse(localStorage.getItem(TK2) || '{}') || {}; } catch (e) {}
  const save = () => { try { localStorage.setItem(TK2, JSON.stringify(st)); } catch (e) {} };
  const dok = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  /* öğenin gerçekten görünen parçası: ekran ve içinde kaydığı kutularla kırpılır */
  const kirp = e => { const r = e.getBoundingClientRect(); let x = Math.max(0, r.left), y = Math.max(0, r.top), x2 = Math.min(innerWidth, r.right), y2 = Math.min(innerHeight, r.bottom); for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (p.matches('.feed, .day')) { const q = p.getBoundingClientRect(); x = Math.max(x, q.left); y = Math.max(y, q.top); x2 = Math.min(x2, q.right); y2 = Math.min(y2, q.bottom); } return { left: x, top: y, right: x2, bottom: y2, w: x2 - x, h: y2 - y, tam: r.width * r.height }; };
  const gor = e => { if (!e || !e.isConnected) return false; const k = kirp(e); return k.w > 4 && k.h > 4 && k.w * k.h > Math.min(k.tam * 0.6, 12000); };
  const ilk = s => [...document.querySelectorAll(s)].find(gor);
  /* istenen öğe ekranda değilse kutuyu onun bulunduğu güne getirir */
  const getir = s => { let e = ilk(s); if (e) return e; e = document.querySelector('#tFeed > .post ' + s.replace(/^#tFeed /, '')); const p = e && e.closest('.post'), f = $('tFeed'); if (p && f) { const b = f.style.scrollBehavior; f.style.scrollBehavior = 'auto'; f.scrollTop = p.offsetTop - f.offsetTop; f.style.scrollBehavior = b; const d = e.closest('.day'); if (d && !gor(e)) d.scrollTop = Math.max(0, e.offsetTop - 80); } return ilk(s); };
  const SEK = dok ? 'Alttaki düğmelere dokunun ya da parmağınızı <b>sağa sola kaydırın</b>, sekmeler arasında geçin.' : 'Alttaki düğmelerle sekmeler arasında geçin. Telefon ve tablette <b>sağa sola kaydırarak</b> da geçilir.';
  const YUK = dok ? '<b>Yukarı ya da aşağı kaydırın</b>, haftanın öteki günlerini görün.' : 'Fare tekerleğiyle <b>yukarı aşağı gidin</b>, haftanın öteki günlerini görün.';
  const adimlar = () => {
    if (uiMode === 'student') return [
      { git: () => showSPage('prog'), h: () => $('sTabbar'), el: 'x', b: 'Sekmeler', y: SEK },
      { h: () => ilk('#sFeed > .post > .day') || $('sToday'), el: 'y', b: 'Dersleriniz', y: dok ? '<b>Yukarı ya da aşağı kaydırın</b>; sıradaki dersi, ödevi ve haftanın günlerini görün.' : 'Fare tekerleğiyle <b>yukarı aşağı gidin</b>; sıradaki dersi, ödevi ve haftanın günlerini görün.' },
      { h: () => document.querySelector('#sTabbar [data-spage="notes"]'), b: 'Kitaplık', y: 'Öğretmeninizin paylaştığı ders notları ve dosyalar burada.' },
      { h: () => document.querySelector('#sTabbar [data-spage="oyun"]'), b: 'Oyunlarım', y: '5, 6, 7 ve 8. sınıf için matematik oyunları. İnternetsiz de oynanır.' }
    ];
    const bos = !document.querySelector('#tFeed .slot'), oz = selfStu(), L = [{ git: () => showPage('prog'), h: () => $('tabbar'), el: 'x', b: 'Sekmeler', y: SEK }];
    if (bos) L.push({ h: () => ilk('#todayV [data-hours]'), el: 't', b: 'Ders saatleri', y: oz ? 'Önce çalışacağınız gün ve saatleri buradan ekleyin.' : 'Önce ders verdiğiniz gün ve saatleri buradan ekleyin. Sonra her saate öğrencinizi yazarsınız.' });
    else {
      L.push({ h: () => ilk('#tFeed > .post > .day'), el: 'y', b: 'Haftanın günleri', y: YUK });
      L.push({ h: () => getir('#tFeed .slot:not(.f)') || getir('#tFeed .slot'), el: 't', b: oz ? 'Çalışma ekle' : 'Ders ekle', y: oz ? '<b>Boş saate dokunun</b>, çalışacağınız dersi yazın. Dolu saate dokununca düzenlersiniz.' : '<b>Boş saate dokunun</b>, öğrencinizin adını yazın. Dolu saate dokununca konu ve ödev de girersiniz.' });
      L.push({ h: () => getir('#tFeed .slot.f .mk'), el: 't', b: oz ? 'Çalıştınız mı?' : 'Ders bitince', y: '<i class="turM ok">✓</i> ' + (oz ? 'çalıştım' : 'ders yapıldı') + ' &nbsp; <i class="turM no">✕</i> ' + (oz ? 'telafisini yapacağım' : 'iptal oldu') + (noPay() ? '' : '<br>✓ dersler Ödemeler sayacına kendiliğinden eklenir.') });
    }
    L.push({ h: () => $('moreB'), el: 't', b: 'Çark', y: 'Profil, gece modu, ayarlar ve <b>çıkış</b> burada. Bu turu da “Nasıl kullanılır?” ile yeniden açabilirsiniz.' });
    return L;
  };
  const IP = {
    notes: () => ({ h: () => ilk('#nFeed > .post > .day') || ilk('#notesL') || ilk('#tabNotes .phead'), b: 'Kitaplık', y: 'Bir <b>sınıfa dokunun</b>, dosyaları açılır; <b>‹ Geri</b> ile dönersiniz.' + (gor($('noteAdd')) ? ' Üstteki <b>+</b> ile kendi dosyanızı ekleyin.' : ' Dosyaya dokununca açılır.') }),
    kos: () => ({ h: () => ilk('.kTimer'), b: 'Koş', y: 'Pomodoro, süre ya da kronometre seçin, <b>Başlat</b>\'a dokunun. LGS ve YKS\'ye kalan gün de bu sayfada.' }),
    oyun: () => ({ h: () => ilk('.oyGr'), el: 't', b: 'Oyunlarım', y: 'Önce <b>sınıfı</b>, sonra <b>Tek Kişilik</b> ya da <b>İki Kişilik</b> seçin. Oyunlarda 3 seviye, 3 can var.' }),
    pay: () => ({ h: () => ilk('#payFeed > .post > .day') || ilk('#payFeed') || ilk('#tabPay .blank') || ilk('#tabPay .phead'), b: 'Ödemeler', y: 'Her öğrencinin ders sayısı ve tutarı burada. Ödeme gelince <b>Ödeme al</b>\'a dokunun: sayaç sıfırlanır, tarihi not düşülür.' })
  };
  let R = null, A = [], n = 0, tip = false, zs = [];
  const yer = () => {
    if (!R || !A[n]) return; const K = R.querySelector('.turK'), I = R.querySelector('.turI'), E = R.querySelector('.turE'), a = A[n], h = a.h && a.h(), W = innerWidth, H = innerHeight;
    if (!h || !gor(h)) { R.classList.add('yok'); I.style.cssText = `left:${W / 2}px;top:${H / 2}px;width:0;height:0`; K.style.top = Math.max(12, (H - K.offsetHeight) / 2) + 'px'; K.style.left = Math.max(12, (W - K.offsetWidth) / 2) + 'px'; return; }
    R.classList.remove('yok'); const r = kirp(h), x = Math.max(4, r.left - 6), y = Math.max(4, r.top - 6), x2 = Math.min(W - 4, r.right + 6), y2 = Math.min(H - 4, r.bottom + 6), kh = K.offsetHeight, kw = K.offsetWidth;
    I.style.cssText = `left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border-radius:${Math.min(24, (y2 - y) / 2)}px`;
    let t = y2 + 14 + kh < H - 8 ? y2 + 14 : y - 14 - kh > 8 ? y - 14 - kh : H - kh - 16;   /* altına, sığmazsa üstüne, o da olmazsa ekranın dibine */
    let l = Math.max(12, Math.min(W - kw - 12, (x + x2) / 2 - kw / 2)); if (t === H - kh - 16 && x > kw + 24) l = x - kw - 14; else if (t === H - kh - 16 && W - x2 > kw + 24) l = x2 + 14;
    K.style.top = Math.max(8, t) + 'px'; K.style.left = l + 'px';
    E.style.left = (x + x2) / 2 + 'px'; E.style.top = (a.el === 'y' ? y + (Math.min(y2, t > y ? t : y2) - y) * 0.5 : (y + y2) / 2) + 'px';
  };
  const son = () => { if (!R) return; zs.forEach(clearTimeout); R.remove(); R = null; removeEventListener('keydown', tus, true); removeEventListener('resize', yer); if (history.state && history.state.tur) try { history.back(); } catch (e) {} };
  const bit = () => { if (!tip) { st.d = 1; if (uiMode === 'student') st.t = { notes: 1, kos: 1, oyun: 1, pay: 1 }; else st.t = st.t || {}; } save(); son(); };
  function tus(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); gec(); } else if (e.key === 'ArrowRight' && A.length > 1) git(1); else if (e.key === 'ArrowLeft' && n > 0) git(-1); else if (e.key === 'Tab') { const b = [...R.querySelectorAll('button')], i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); } }
  const gec = () => { if (R && R.dataset.s === 'sor') { st.d = 1; st.k = 1; } bit(); };   /* “Şimdi Değil”: ipuçları da çıkmaz */
  const git = d => { if (n + d >= A.length) { bit(); return; } n = Math.max(0, n + d); ciz(); };
  const ac = () => {
    if (R) son(); R = document.createElement('div'); R.id = 'tur'; R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true'); R.setAttribute('aria-label', 'Nasıl kullanılır?');
    R.innerHTML = '<div class="turI"></div><div class="turE" aria-hidden="true">👆</div><div class="turK"></div>'; document.body.appendChild(R);
    R.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const a = b.dataset.t; if (a === 'gec') gec(); else if (a === 'bas') basla(); else git(+a); });
    addEventListener('keydown', tus, true); addEventListener('resize', yer); try { history.pushState({ tur: 1 }, ''); } catch (e) {}
  };
  const ciz = () => {
    const a = A[n], K = R.querySelector('.turK'), cok = A.length > 1; R.dataset.s = 'adim'; R.className = 'el-' + (a.el || 'yok'); if (a.git) a.git();
    K.innerHTML = `<span class="turA" aria-hidden="true"></span><div class="turY" aria-live="polite"><b>${a.b}</b><p>${a.y}</p></div><div class="turB">${cok ? `<button type="button" class="lnk" data-t="gec">Geç</button><span class="turN" aria-label="${A.length} adımın ${n + 1}. adımı">${A.map((_, i) => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</span>${n ? '<button type="button" class="btn sec" data-t="-1">Geri</button>' : ''}<button type="button" class="btn" data-t="1">${n === A.length - 1 ? 'Tamam' : 'İleri'}</button>` : '<span class="turN"></span><button type="button" class="btn" data-t="gec">Anladım</button>'}</div>`;
    zs.forEach(clearTimeout); yer(); zs = [120, 380, 700].map(t => setTimeout(yer, t)); K.querySelector('.btn:not(.sec)').focus({ preventScroll: true });
  };
  const basla = () => { tip = false; st.t = {}; delete st.k; if (!R) ac(); if (uiMode === 'student') showSPage('prog'); else showPage('prog'); A = adimlar(); n = 0; ciz(); };
  const sor = () => {
    tip = false; A = [{}]; n = 0; ac(); R.dataset.s = 'sor'; R.className = 'el-yok sor';
    R.querySelector('.turK').innerHTML = `<span class="turA" aria-hidden="true"></span><div class="turY"><b>Merhaba, ben Ali Hoca! 👋</b><p>Uygulamayı birlikte tanıyalım mı? Yarım dakika sürer.</p></div><div class="turB"><button type="button" class="btn sec" data-t="gec">Şimdi Değil</button><button type="button" class="btn" data-t="bas">Tanıyalım</button></div>`;
    yer(); R.querySelector('[data-t="bas"]').focus({ preventScroll: true });
  };
  addEventListener('popstate', () => { if (R && !(history.state && history.state.tur)) gec(); });
  document.addEventListener('click', e => { if (!e.target.closest('[data-tur]')) return; $('menuScrim').classList.remove('open'); setTimeout(basla, 60); });
  const uygun = () => !R && !document.hidden && !$('splash') && !document.querySelector('.scrim.open, #anonSh:not([hidden]), .oyPlay') && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') && (uiMode === 'teacher' ? !$('appV').hidden : uiMode === 'student' && !!stuData && !$('stuV').hidden);
  let tk = 0, son1 = '';
  setInterval(() => {
    if (!uygun()) { tk = 0; return; } const p = uiMode + page; if (p !== son1) { son1 = p; tk = 0; } if (++tk < 2) return;   /* ekran bir an dursun, sonra */
    if (!st.d) { sor(); return; }
    if (uiMode !== 'teacher' || st.k || (st.t || {})[page] || !IP[page]) return;
    const a = IP[page](); if (!a.h()) return; st.t = Object.assign(st.t || {}, { [page]: 1 }); save(); tip = true; A = [a]; n = 0; ac(); ciz();
  }, 700);
})();
})();
