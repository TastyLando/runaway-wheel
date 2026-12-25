// Birinci sürpriz: YASAK GÜZELİM YASAK! — 1 birim = 1 CSS pikseli; 3B oyuncular sayfanın gerçek harflerine çarpar.
import { THREE, V, ara, kis, mesh, renk, kutu, sil, Teker, Cark, Usta, tabela, baca, araba, direkler } from './sahne3d.js';
import { sesHazirla, cal, tak, hepsiniSus } from './ses.js';
const $ = i => document.getElementById(i), PI = Math.PI, GORDU = 'teker-kacti-mudur';
const E = { d: t => t, io: t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, o: t => 1 - (1 - t) ** 3, i: t => t * t * t, i2: t => t * t, geri: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2 };
const az = matchMedia('(prefers-reduced-motion: reduce)').matches; const IPTAL = Symbol('iptal');
const SESLER = ['pop', 'b1_tahta', 'ip_cek', 'ip_birak', 'firlat', 'yuvarlan', 'baca_carp', 'baca_yikil', 'gum', 'carp', 'motor_rolanti', 'sayfa', 'teker_gicirti', 'puf', 'devril', 'goz_kirp', 'anahtar_dus', 'garaj', 'r_vur', 'b1_seken', 'gumburtu'];

export async function sahneKur() {
  const S = $('sahne'), logo = $('logo'), kart = $('kart'), los = $('los'), karart = $('karart'), balonlar = $('balonlar'), dokun = $('dokun'), fisYer = $('fisYer');
  // ---- logo: oyunun gerçek logosu, harf harf
  const LJ = await (await fetch('assets/logo/logo.json')).json(); const z = new Image(); z.src = 'assets/logo/zemin.webp'; z.className = 'zemin'; z.alt = '';
  const harf = LJ.harf.map(([h, x, y, w, q], i) => { const e = new Image(); e.src = `assets/logo/h${i}.webp`; e.alt = ''; e.style.cssText = `left:${x / LJ.w * 100}%;top:${y / LJ.h * 100}%;width:${w / LJ.w * 100}%`; return { e, h, i, x, y, w, q, dx: 0, dy: 0, r: 0, vx: 0, vy: 0, vr: 0, m: 0 }; });
  await Promise.all([z, ...harf.map(h => h.e)].map(i => i.decode().catch(() => { }))); logo.replaceChildren(z, ...harf.map(h => h.e));
  let ren; try { ren = new THREE.WebGLRenderer({ canvas: $('tuval'), alpha: true, antialias: true, powerPreference: 'low-power' }); } catch { dokun.remove(); return; }
  ren.setClearColor(0, 0); ren.localClippingEnabled = true; ren.toneMapping = THREE.NoToneMapping; const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 50, 9000);
  sc.add(new THREE.HemisphereLight('#cfe0ea', '#5a4632', 1.7)); const gun = new THREE.DirectionalLight('#ffe0b0', 2.3); gun.position.set(-.5, .9, 1); sc.add(gun); const rim = new THREE.DirectionalLight('#59c3e8', 1.7); rim.position.set(.9, .5, -.8); sc.add(rim);
  await Promise.all([document.fonts.load('40px Lastik'), document.fonts.load('600 40px Fredoka')]).catch(() => { });
  const [cark, usta] = await Promise.all([Cark.yap('assets/model/gearboss_0.glb'), Usta.yap('assets/model/usta.glb')]); const tek = new Teker(), dir = direkler(), oto = araba(), bc = baca(), tab = tabela(['TEKERE', 'DOKUNMAK YASAK'], ['Paslı Çark', 'Müdür']);
  sc.add(dir, tek.kok, tab, cark.kok, usta.kok, oto, bc); usta.hazirla();
  const uyku = mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: '#bfe6f5', transparent: true, opacity: .55, roughness: .05 })); sc.add(uyku);
  const vida = new THREE.Group(); { const m = renk('#c9ced3', .3, .6); const b = sil(.13, .08, m, 0, .22, 0, .13, 6); vida.add(b, sil(.06, .4, m, 0, 0, 0)); vida.rotation.z = 1.2; } sc.add(vida);
  // gölgeler
  const gT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, '#000c'); g.addColorStop(.6, '#0006'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const golge = () => { const o = mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: gT, transparent: true, depthWrite: false })); o.rotation.x = -PI / 2; o.renderOrder = -1; sc.add(o); return o; }; const gl = { tek: golge(), cark: golge(), usta: golge(), oto: golge(), tab: golge(), d0: golge(), d1: golge() };
  // toz + taş
  const tT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 34, q = 20 + (i * 13 % 14), g = x.createRadialGradient(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 0, 64 + Math.cos(a) * r, 64 + Math.sin(a) * r, q); g.addColorStop(0, '#fff5'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return new THREE.CanvasTexture(c); })();
  const tozlar = [], taslar = []; const tasG = new THREE.DodecahedronGeometry(1, 0), tasM = ['#d23a2a', '#e9ddc8', '#8f8371', '#a7301f'].map(c => renk(c, .9));
  function toz(x, y, n = 8, b = 1, c = '#b49a7c') { for (let i = 0; i < n; i++) { const m = new THREE.SpriteMaterial({ map: tT, color: c, transparent: true, depthWrite: false, rotation: Math.random() * 6 }), s = new THREE.Sprite(m); const a = Math.random() * 6.3; s.position.set(x + Math.cos(a) * u * .3 * b, -y + Math.random() * u * .4 * b, u * (1.6 + Math.random())); sc.add(s); tozlar.push({ s, vx: Math.cos(a) * u * (1 + Math.random() * 2.4) * b, vy: u * (.4 + Math.random() * 1.5) * b, t: 0, o: .9 + Math.random() * 1.1 * Math.max(1, b * .7), b: u * (1.1 + Math.random() * 1.4) * b }); } }
  function tas(x, y, n, g = 1) { for (let i = 0; i < n; i++) { const o = new THREE.Mesh(tasG, tasM[i % 4]); o.scale.setScalar(u * (.06 + Math.random() * .17) * g); o.position.set(x, -y, (Math.random() - .3) * u); sc.add(o); taslar.push({ o, vx: (Math.random() - .5) * u * 13, vy: u * (3 + Math.random() * 8), vr: (Math.random() - .5) * 14 }); } }

  // ---- ölçüler
  let W, H, u, cx, gy, sx, uc, logoR = { l: 0, t: 0, k: 1 }, kart0; const y3 = y => -y;
  function olc() {
    W = S.clientWidth; H = S.clientHeight; u = Math.min(W * .128, H * .098, 84); gy = H - Math.max(46, H * .085); const genis = 7.55 * u; cx = W < 700 ? 2.3 * u : W / 2 - genis / 2 + 2.3 * u; sx = cx + 3.72 * u; uc = Math.min(u * 1.12, W * .118);
    const d = Math.min(ren_dpr(), 2); ren.setPixelRatio(d); ren.setSize(W, H, false); cam.aspect = W / H; const D = H / 2 / Math.tan(cam.fov * PI / 360); cam.position.set(W / 2, -H / 2, D); cam.near = D * .2; cam.far = D * 3; cam.updateProjectionMatrix();
    const a = logo.getBoundingClientRect(), b = S.getBoundingClientRect(); logoR = { l: a.left - b.left, t: a.top - b.top, k: a.width / LJ.w };
    const kw = W < 700 ? 74 : 128; kart.style.width = kw + 'px'; kart0 = W < 700 ? { x: W - 52, y: gy - 5.35 * u, r: 8, w: kw } : { x: Math.max(100, cx - 4.4 * u), y: gy - 3.4 * u, r: -7, w: kw }; kart0.h = kart0.w * 1142 / 640;
  }
  const ren_dpr = () => (window.devicePixelRatio || 1) * (W < 700 ? .85 : 1);
  // ---- zaman çizgisi: iptal edilebilir, sekme gizliyken durur
  let tur = 0, an = 0; const is_ = new Set();
  function git(ms, f, e = E.d) { const t = tur, t0 = an; return new Promise((r, h) => { const k = { t, a() { const p = ms ? kis((an - t0) / ms) : 1; f && f(e(p), p); if (p >= 1) { is_.delete(k); r(); } }, x() { h(IPTAL); } }; is_.add(k); }); }
  const bekle = ms => git(ms);
  const poz = (o, x, y, z = 0) => o.position.set(x, -y, z);
  let sars = 0; const sarsinti = g => { if (!az) sars = Math.max(sars, g); };

  // ---- konuşma balonu ve ses yazıları
  function balon(m, x, y, sn = '') { const b = document.createElement('div'); b.className = 'balon ' + sn; b.textContent = m; balonlar.append(b); const w = b.offsetWidth / 2 + 8, X = Math.max(w, Math.min(W - w, x)), Y = Math.max(b.offsetHeight + 56, y); b.style.left = X + 'px'; b.style.top = Y + 'px'; b.style.setProperty('--ok', Math.max(-w + 26, Math.min(w - 26, x - X)) + 'px'); return b; }
  async function de(m, x, y, ms = 1100, kim, sn) { const b = balon(m, x, y, sn); if (kim) konus(kim, Math.min(ms * .7, m.length * 62)); try { await bekle(ms); } finally { b.remove(); } }
  function konus(k, ms) { const a0 = k.i.agiz; git(ms, (p) => { k.ifade({ agiz: p < 1 ? .75 + .75 * Math.abs(Math.sin(p * ms / 75)) : 1 }); }).catch(() => { }); }
  async function yaz(m, x, y, ms = 420, a = -6) { const b = document.createElement('div'); b.className = 'ses'; b.textContent = m; b.style.left = Math.max(60, Math.min(W - 60, x)) + 'px'; b.style.top = y + 'px'; b.style.setProperty('--a', a + 'deg'); balonlar.append(b); try { await bekle(ms); } finally { b.remove(); } }
  const haykir = (m, c = '') => { const b = document.createElement('div'); b.className = 'haykir ' + c; b.textContent = m; balonlar.append(b); return b; };

  // ---- durum
  let mod, adim, mesgul, uyuyor, bagli, bakis = 0, tekP = { x: 0, y: 0, z: 0 }, arkada = false; const harfYaz = h => { h.e.style.transform = h.dx || h.dy || h.r ? `translate3d(${h.dx}px,${h.dy}px,0) rotate(${h.r}rad)` : ''; };
  const kartYaz = (x, y, r, s = 1) => { kart.style.transform = `translate3d(${x - kart0.w / 2}px,${y - kart0.h / 2}px,0) rotate(${r}deg) scale(${s})`; };
  const tekKoy = (x, y, z = 0) => { tekP = { x, y, z }; poz(tek.kok, x, y, z); };
  function direkKoy() { dir.scale.setScalar(u); poz(dir, cx, gy, -.3 * u); }
  const arkaTeker = v => { oto.userData.T.ab.visible = !v; };
  function kur(m = mod) {
    tur++; for (const k of [...is_]) { is_.delete(k); k.x(); } hepsiniSus(); balonlar.replaceChildren(); fisYer.replaceChildren(); S.classList.remove('olay', 'fiste'); document.body.classList.remove('olay'); los.style.opacity = karart.style.opacity = 0; karart.textContent = ''; S.style.transform = ''; sars = 0;
    tozlar.splice(0).forEach(t => sc.remove(t.s)); taslar.splice(0).forEach(t => sc.remove(t.o)); olc(); mod = m; adim = 0; mesgul = false; arkada = false;
    for (const h of harf) { Object.assign(h, { dx: 0, dy: 0, r: 0, vx: 0, vy: 0, vr: 0, m: 0 }); h.e.style.opacity = 1; harfYaz(h); } kartYaz(kart0.x, kart0.y, kart0.r); kart.style.opacity = 1;
    direkKoy(); tab.visible = true; tab.scale.setScalar(u); poz(tab, sx, gy, -.2 * u); tab.rotation.set(0, -.1, .025); tab.userData.tahta.rotation.set(0, 0, 0); tab.userData.tahta.position.set(0, 2.05, 0); bc.visible = vida.visible = usta.kok.visible = false; bc.rotation.set(0, 0, 0); bc.userData.g.visible = true;
    cark.don.rotation.set(0, 0, 0); cark.kok.rotation.set(0, 0, 0); cark.bijon(false); cark.ifade({ ac: .8, kas: 1, bx: 0, by: 0, agiz: 1, kolSol: 0, kolSag: 0, kolGor: 0 }); usta.poz = {}; usta.pozG = 0; usta.cekicGor(true); klip(false); tek.kok.rotation.set(0, 0, 0); tek.don.rotation.z = 0; tek.yuz.rotation.z = 0; tek.kok.visible = true; tek.kok.scale.setScalar(u * .95);
    const T = oto.userData.T; T.ob.visible = false; arkaTeker(false); oto.userData.gv.rotation.z = -.045;
    if (mod === 1) { uyuyor = bagli = true; dir.visible = true; oto.visible = cark.kok.visible = false; tab.userData.yaz(['TEKERE', 'DOKUNMAK YASAK'], ['Paslı Çark', 'Müdür']); tek.ifade({ solAc: 0, sagAc: 0, kas: 0, kasz: 0, bx: 0, by: 0, alt: 0 }); alan(cx - 2.2 * u, gy - 3.2 * u, 7.5 * u, 3.4 * u); }
    else { uyuyor = bagli = false; dir.visible = false; ikinciKur(); }
  }
  function alan(x, y, w, h) { x = Math.max(0, x); w = Math.min(w, W - x); dokun.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; }
  const klipD = new THREE.Plane(V(0, 1, 0), 0), klipL = []; usta.m.traverse(o => o.isMesh && klipL.push(o.material)); function klip(v) { klipL.forEach(m => { m.clippingPlanes = v ? [klipD] : null; m.needsUpdate = true; }); }
  const otoKoy = x => { oto.scale.setScalar(uc); poz(oto, x, gy, -.6 * u); }; const jant = (arka) => V(oto.position.x + (arka ? -1.45 : 1.45) * uc, oto.position.y + .62 * uc, oto.position.z + .98 * uc);
  function carkTak(arka = false) { const p = jant(arka); cark.kok.visible = true; cark.kok.position.copy(p); cark.kok.scale.setScalar(uc * .72); cark.bijon(true); cark.ifade({ kolGor: 0 }); }
  function ustaBin() { usta.kok.visible = true; usta.cekicGor(false); usta.kok.scale.setScalar(uc * 1.02); usta.kok.rotation.set(0, PI / 2 - .5, 0); usta.kok.position.set(oto.position.x - .28 * uc, oto.position.y + .22 * uc, oto.position.z); klipD.constant = -(oto.position.y + 1.42 * uc); klip(true); usta.oyna('idle', 0); usta.poz = { upper_armR: [-.9, 0, 0], forearmR: [-.6, 0, 0], upper_armL: [-.9, 0, 0], forearmL: [-.6, 0, 0], head: [0, 0, 0] }; usta.pozG = 1; }

  // ================= BİRİNCİ ZİYARET =================
  const D1 = [
    async () => { // 1. dokunuş
      uyuyor = false; cal('pop', { v: .8 }); uyku.visible = false; toz(cx + .7 * u, gy - 2 * u, 2, .4, '#cfeefa'); await bekle(220); await git(160, p => tek.ifade({ solAc: p })); await bekle(520);
      cark.kok.visible = true; cark.kok.scale.setScalar(1.35 * u); cark.ifade({ ac: .72, kas: .5, bx: -.5, by: -.2 }); const cr = 1.35 * u, y = gy - 3.9 * u; tek.ifade({ bx: 1, by: .5 }); await git(520, p => { poz(cark.kok, ara(W + cr * 1.2, W - cr * .35, p), y, .4 * u); cark.kok.rotation.z = ara(.7, .22, p); cark.kok.rotation.y = -.35; }, E.geri);
      const s = de('Güzelim...', W - cr * .5, y - cr * 1.05, 1500, cark); await bekle(500); cark.ifade({ kolSol: 2.25, by: -.7, bx: -.6 }); await git(240, p => cark.ifade({ kolGor: p }), E.geri); await git(420, p => cark.ifade({ kolSol: 2.25 + .16 * Math.sin(p * PI * 4) })); await s; await bekle(150);
      await git(420, p => { poz(cark.kok, ara(W - cr * .35, W + cr * 1.3, p), y, .4 * u); cark.ifade({ kolGor: 1 - p }); }, E.i2); cark.kok.visible = false; tek.ifade({ bx: 0, by: 0 }); await bekle(260); await git(200, p => tek.ifade({ solAc: 1 - p })); uyuyor = true;
    },
    async () => { // 2. dokunuş
      uyuyor = false; cal('pop', { v: .6 }); uyku.visible = false; await git(180, p => tek.ifade({ solAc: p, sagAc: p })); const cr = 1.55 * u, y1 = gy - 4.15 * u, y0 = y1; cark.kok.visible = true; cark.kok.scale.setScalar(cr); cark.kok.rotation.set(0, -.2, 0); cark.ifade({ ac: .66, kas: .9, bx: -.3, by: -.3 });
      const X = Math.min(sx, W - cr * .8); cal('teker_gicirti', { v: .22, h: .7 }); await git(1500, p => { poz(cark.kok, ara(W + cr * 1.2, X, p), y0 + Math.abs(Math.sin(p * PI * 3)) * -.08 * u, -.7 * u); cark.don.rotation.z = (1 - p) * 1.4; tek.ifade({ bx: p * .9, by: p * .4 }); }, E.io);
      await bekle(250); await de('Burada ne yazıyor?', X, y1 - cr * .95, 1500, cark); cark.ifade({ by: -.9, bx: -.1 }); const t = tab.userData.tahta;
      for (let i = 0; i < 2; i++) { await git(130, p => cark.ifade({ kolGor: Math.max(cark.i.kolGor, p), kolSag: 2.4 - .5 * p })); await git(70, p => cark.ifade({ kolSag: 1.9 + .95 * p })); cal('b1_tahta', { v: 1, h: 1.5 }); tak(.25, .5); sarsinti(2); yaz('TAK.', sx + (i ? .6 : -.7) * u, gy - 1.1 * u, 400, i ? 7 : -8).catch(() => { }); git(330, p => { t.rotation.z = Math.sin(p * 20) * .07 * (1 - p); t.position.z = -.12 * (1 - p); }).catch(() => { }); await bekle(330); }
      cark.ifade({ by: .1, bx: 0, ac: .6 }); await de('Oku bakayım.', X, y1 - cr * .95, 1350, cark); await git(700, p => { poz(cark.kok, ara(X, W + cr * 1.3, p), y1, -.7 * u); cark.ifade({ kolGor: 1 - p }); }, E.i2); cark.kok.visible = false;
      tek.ifade({ bx: 0, by: 0 }); await bekle(300); for (let i = 0; i < 2; i++) await git(330, p => tek.ifade({ kasz: Math.sin(p * PI) * 1.2 })); 
    },
    birinciOlay
  ];
  const kavis = (P, t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i, g = k => P[Math.max(0, Math.min(n, k))]; const c = (a, b, d, e) => .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3); const [A, B, C, D] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [c(A[0], B[0], C[0], D[0]), c(A[1], B[1], C[1], D[1])]; };
  function devir(h, yon, g = 1) { if (h.m) return; h.m = 1; h.vx = yon * u * (1.6 + Math.random() * 2.6) * g; h.vy = -u * (2.4 + Math.random() * 2.6) * g; h.vr = yon * (1.4 + Math.random() * 3.4); cal('carp', { v: .5, h: .7 + Math.random() * .4 }); }

  async function birinciOlay() {
    S.classList.add('olay'); document.body.classList.add('olay'); if (S.getBoundingClientRect().top < -40) S.scrollIntoView({ behavior: 'smooth' });
    // --- YASAK
    const R1 = Math.min(W * .56, H * .36), Y1 = H * .47; cark.kok.visible = true; cark.kok.rotation.set(0, 0, 0); cark.don.rotation.z = 0; cark.ifade({ ac: .8, kas: .7, bx: 0, by: 0, kolGor: 0 }); tek.ifade({ solAc: 1, sagAc: 1, bx: .4, by: .8, kasz: .4 });
    git(500, p => los.style.opacity = p * .86).catch(() => { }); await git(620, p => { poz(cark.kok, ara(W + 2 * u, W / 2, p), ara(gy - 3 * u, Y1 - H * .05, p), 1.5 * u); cark.kok.scale.setScalar(ara(1.4 * u, R1 * .62, p)); }, E.o);
    const boy = (a, b, ms, e = E.io) => git(ms, p => { cark.kok.scale.setScalar(ara(a, b, p)); poz(cark.kok, W / 2, Y1 - H * .05 * (1 - p), 1.5 * u); }, e);
    await boy(R1 * .62, R1, 1100); await git(350, p => cark.ifade({ ac: ara(.8, .5, p), kas: ara(.7, 1.15, p) })); await bekle(600);
    let b = haykir('YASAK GÜZELİM...'); konus(cark, 700); await bekle(1050); const R2 = R1 * 1.42; git(260, p => { cark.kok.scale.setScalar(ara(R1, R2, p)); }, E.o).catch(() => { }); await bekle(180); b.remove(); b = haykir('YASAK!', 'cok'); cark.ifade({ agiz: 1.9, ac: .95, kas: 1.3 }); cal('gum', { v: .9 }); sarsinti(13); await bekle(850); b.remove();
    // --- arkada Teker lastiği geriyor
    arkada = true; tek.ifade({ solAc: .62, sagAc: .62, kas: 1.1, kasz: 0, bx: .1, by: .2, alt: .35 }); const Rs = Math.min(W * .40, H * .25), Ys = H * .40; await git(650, p => { cark.kok.scale.setScalar(ara(R2, Rs, p)); poz(cark.kok, W / 2, ara(Y1, Ys, p), 1.5 * u); cark.ifade({ agiz: ara(1.9, 1, p), ac: ara(.95, .7, p), kas: ara(1.3, .3, p) }); los.style.opacity = ara(.86, .62, p); }, E.io);
    const X0 = cx, Y0 = gy - 1.45 * u; cal('ip_cek', { v: .35, h: .5 }); const ger = git(2300, p => { tekKoy(X0 - .9 * u * p, Y0 + .32 * u * p + Math.sin(p * 90) * u * .012 * p, 1.1 * u * p); tek.don.rotation.z = p * 1.1; }, E.o); ger.catch(() => { });
    await de('Şimdi anlaşabildik mi?', W / 2, Ys - Rs * 1.02, 1500, cark); cal('ip_cek', { v: .9, h: .38 }); const gi = yaz('Gıııııııııc...', cx + .2 * u, gy - 3.15 * u, 1500, -4); gi.catch(() => { }); await bekle(520); cark.ifade({ bx: -.7, by: -.9, ac: .9, kas: -.2 }); await de('Ne o?', W / 2, Ys - Rs * 1.02, 900, cark); await ger;
    // --- fırlar
    cal('ip_birak', { v: 1 }); cal('firlat', { v: 1 }); bagli = arkada = false; sarsinti(7); toz(cx, gy, 7, .9); tek.ifade({ alt: 0, solAc: .85, sagAc: .85, kas: .8 }); const q0 = { ...tekP }; const cx1 = W * .66, cy1 = gy - 1.35 * u;
    git(420, p => los.style.opacity = .62 * (1 - p)).catch(() => { }); git(1500, p => { cark.kok.rotation.y = p * PI * 4; cark.kok.scale.setScalar(ara(Rs, 1.3 * u, kis(p * 1.8))); poz(cark.kok, ara(W / 2, cx1, kis(p * 1.8)), ara(Ys, cy1, E.i2(kis(p * 1.8))), .2 * u); cark.ifade({ ac: 1, kas: -.7, bx: 0, by: 0 }); }, E.o).catch(() => { });
    const don = (dx) => { tek.don.rotation.z -= dx / (u * .95); };
    let ex = q0.x; const A = [[q0.x, q0.y], [W * .55, H * .55], [W * .86, H * .40], [W + 2.4 * u, H * .30]]; await git(520, p => { const [x, y] = kavis(A, p); don(x - ex); ex = x; tekKoy(x, y, ara(q0.z, u, p)); tek.yuz.rotation.z = -.2; }, E.i2);
    // --- başlıktaki harfler
    tek.yuz.rotation.z = .15; const L = logoR, hm = h => ({ x: L.l + (h.x + h.w / 2) * L.k, y: L.t + (h.y + h.q / 2) * L.k }); cal('yuvarlan', { v: .7, dongu: 1.2, h: 1.2 }); const ust = harf.slice(0, 5), alt = harf.slice(5, 9); ex = W + 2 * u;
    const B = [[W + 2 * u, L.t + 40 * L.k], [L.l + 1010 * L.k, L.t + 150 * L.k], [L.l + 640 * L.k, L.t + 175 * L.k], [L.l + 260 * L.k, L.t + 215 * L.k], [-2.4 * u, L.t + 330 * L.k]];
    await git(1150, p => { const [x, y] = kavis(B, p); don(x - ex); ex = x; tekKoy(x, y, u * .9); for (const h of ust) if (!h.m && hm(h).x > x - u * .6) { devir(h, -1); sarsinti(4); } for (const h of alt) if (!h.m && hm(h).x > x + u * 1.2) devir(h, -.5, .6); }); alt.forEach(h => devir(h, -.5, .6));
    git(900, p => { const h = harf[9]; h.r = .22 * p + Math.sin(p * 14) * .1 * (1 - p); h.dy = 6 * p; harfYaz(h); }).catch(() => { }); // İ harfi düşmez, yalnız eğilir
    // --- ekran görüntüsü rampaya devrilir, "!" bacaya dönüşür
    const kx = Math.min(W * .36, W / 2 - 120), ks = W < 700 ? 1.42 : 1.7, kr = 62, kh = kart0.h * ks, kw = kart0.w * ks, ca = Math.cos(kr * PI / 180), sa = Math.sin(kr * PI / 180), ky = gy - (kh * ca + kw * sa) / 2 + 4; cal('devril', { v: .8 }); git(560, p => kartYaz(ara(kart0.x, kx, p), ara(kart0.y, ky, E.i2(p)), ara(kart0.r, kr, p), ara(1, ks, p)), E.io).then(() => { toz(kx, gy, 5, .6); sarsinti(3); }).catch(() => { });
    const un = harf[10], um = hm(un), bx = Math.min(um.x, W - u * .9), bt = L.t + (un.y + 10) * L.k, bh = gy - bt, bk = Math.min(1, 5.4 * u / bh * 1.05); bc.visible = true; poz(bc, bx, gy, -.5 * u); cal('gumburtu', { v: .5, h: 1.3 }); git(300, p => un.e.style.opacity = 1 - p).catch(() => { });
    git(620, p => { const g = bc.userData.g; g.scale.set(bh * bk * ara(.35, 1, p), bh * ara(.22, 1, p), bh * bk * ara(.35, 1, p)); g.position.y = bh - bh * ara(.22, 1, p); }, E.geri).then(() => { sarsinti(5); toz(bx, gy, 6, .8); }).catch(() => { }); await bekle(480);
    // --- rampa
    const r0 = [kx - kh * sa / 2 - .2 * u, gy - .95 * u], r1 = [kx + kh * sa / 2, ky - kh * ca / 2 - kw * sa / 2 - u * .55]; ex = -2 * u; cal('yuvarlan', { v: .9, dongu: .9, h: 1.3 }); tek.yuz.rotation.z = -.12; cark.kok.rotation.y = 0; cark.ifade({ ac: .85, kas: 1.1, bx: -.9, by: 0 });
    await git(520, p => { const x = ara(-2 * u, r0[0], p); don(x - ex); ex = x; tekKoy(x, gy - .95 * u, .3 * u); }); await git(230, p => { const x = ara(r0[0], r1[0], p); don(x - ex); ex = x; tekKoy(x, ara(r0[1], r1[1], p), .3 * u); });
    const hx = W * .40, hy = H * .40, dx = Math.min(W * .68, bx - 1.3 * u), dy = H * .38; cal('firlat', { v: .4, h: 1.4 }); git(480, p => { poz(cark.kok, ara(cx1, dx, p), ara(cy1, dy, p), .4 * u); cark.ifade({ kolGor: kis(p * 2), kolSol: ara(.6, 1.5, p), kolSag: ara(.6, 1.5, p) }); }, E.o).catch(() => { });
    await git(430, p => { const x = ara(r1[0], hx, p); don(x - ex); ex = x; tekKoy(x, ara(r1[1], hy, p), .4 * u); }, E.o); const asili = (ms) => git(ms, p => { tekKoy(hx + p * .12 * u, hy + Math.sin(p * PI * 2) * .06 * u, .4 * u); tek.don.rotation.z -= .012; });
    tek.ifade({ solAc: 1, sagAc: 1, kas: 0, kasz: .5, bx: .8, by: .1 }); b = balon('DUR!', dx, dy - 1.45 * u); cark.ifade({ agiz: 1.7 }); await asili(850); b.remove(); cark.ifade({ agiz: 1, ac: .62, kas: .2 }); b = balon('Heh.', dx, dy - 1.45 * u); await asili(700); await git(230, p => tek.ifade({ solAc: ara(1, .58, p), sagAc: ara(1, .58, p), kas: 1.2 * p, kasz: .5 * (1 - p), alt: .35 * p })); await asili(330); b.remove(); cark.ifade({ ac: 1, kas: -.6 });
    // --- çarpışma
    const vx = tekP.x; cal('firlat', { v: .9, h: 1.2 }); await git(150, p => tekKoy(ara(vx, vx - .5 * u, p), hy, .4 * u), E.o); let vur = false; const v0 = tekP.x; await git(360, p => { const x = ara(v0, bx - 1.1 * u, p); don((x - ex) * 1.6); ex = x; tekKoy(x, ara(hy, dy, p), .5 * u); if (x > dx - 1.6 * u) { if (!vur) { vur = true; cal('carp', { v: 1 }); sarsinti(6); cark.ifade({ ac: 1, kas: -1, agiz: 1.5 }); } poz(cark.kok, Math.max(dx, x + 1.5 * u), dy, .2 * u); cark.kok.rotation.z = -p * 2.5; } }, E.i2);
    cal('baca_carp', { v: 1 }); sarsinti(12); tas(bx, dy, 14); toz(bx, dy, 8, .8, '#cbb79d'); const ky2 = gy - 1.25 * u, kxs = Math.min(W * .56, bx - 2.6 * u); git(700, p => { const x = ara(bx - 1.1 * u, bx - .2 * u, p); tekKoy(x, ara(dy, gy - .95 * u, E.i2(p)), -1.6 * u); tek.don.rotation.z += .12; }).catch(() => { }); const cxs = cark.kok.position.x; await git(700, p => { poz(cark.kok, ara(cxs, kxs, p), ara(dy, ky2, E.i2(p)), .4 * u); cark.kok.rotation.z = ara(-2.5, -PI * 2, p); cark.ifade({ kolSol: ara(1.5, .6, p), kolSag: ara(1.5, .6, p) }); }); cark.kok.rotation.z = 0; toz(kxs, gy, 6, .7); cal('b1_seken', { v: .8 }); sarsinti(4);
    // --- baca ağır ağır devrilir
    git(1100, p => { bc.rotation.z = Math.sin(p * PI * 3) * .02 + p * .035; }).catch(() => { }); await bekle(500); cark.ifade({ ac: 1, kas: -.4, bx: .7, by: .9, agiz: 1 }); await bekle(620); cal('gumburtu', { v: .8, h: .8 }); const dus = git(1900, p => { bc.rotation.z = .035 + (PI / 2 - .05) * p ** 3.1; cark.ifade({ bx: ara(.7, -.1, p), by: 1 }); }); await bekle(420); await de('Allah Allah...', kxs, ky2 - 1.4 * u, 1150, cark); await dus;
    cal('gum', { v: 1 }); cal('baca_yikil', { v: 1 }); yaz('GÜM!', W * .45, gy - 3.6 * u, 900, -5).catch(() => { }); sarsinti(20); for (let i = 0; i < 6; i++) { toz(bx - bh * (.1 + i * .15), gy - .4 * u, 6, 1.7); tas(Math.max(20, bx - bh * (.1 + i * .15)), gy - .5 * u, 4); } await bekle(230); bc.visible = false; cark.kok.visible = false; tab.userData.tahta.rotation.z = -.5; tab.userData.tahta.position.y = 1.55; tab.rotation.z = -.2; dir.userData.D.forEach((d, i) => d.rotation.z = i ? -.5 : .3); enkaz();
    await bekle(1500);
    // --- Teker çıkar, göz kırpar
    const tx = W * .5; tek.ifade({ solAc: 1, sagAc: 1, kas: 0, kasz: .3, alt: 0, bx: 0, by: 0 }); tek.yuz.rotation.z = 0; ex = tekP.x; cal('yuvarlan', { v: .5, dongu: .8 }); const x9 = tekP.x; await git(780, p => { const x = ara(x9, tx, p); don(x - ex); ex = x; tekKoy(x, gy - .95 * u - Math.abs(Math.sin(p * PI * 2)) * .3 * u, 1.2 * u); }, E.o); await bekle(260); cal('goz_kirp', { v: .8 }); await git(150, p => tek.ifade({ sagAc: 1 - p })); await bekle(170); await git(130, p => tek.ifade({ sagAc: p })); await bekle(200);
    cal('yuvarlan', { v: .8, dongu: .9, h: 1.3 }); tek.ifade({ bx: 1 }); await git(720, p => { const x = ara(tx, W + 2.5 * u, p); don(x - ex); ex = x; tekKoy(x, gy - .95 * u - Math.abs(Math.sin(p * PI * 3)) * .2 * u, 1.2 * u); }, E.i2); tek.kok.visible = false; await bekle(450);
    await ustaGelir(); try { localStorage.setItem(GORDU, '1'); } catch { } await fis();
  }
  // baca parçaları yerde kalır
  function enkaz() { const r = ['#d23a2a', '#f1e6d2']; for (let i = 0; i < 5; i++) { const g = sil(.42, .75, renk(r[i % 2], .8), 0, 0, 0, .46, 22); g.scale.setScalar(u); g.rotation.set(.2 * (i - 2), .4 * i, PI / 2 + (i % 3 - 1) * .35); poz(g, W * (.10 + i * .21), gy - .4 * u, -1.9 * u + (i % 2) * u * .5); sc.add(g); taslar.push({ o: g, sabit: 1, vx: 0, vy: 0, vr: 0 }); } }
  const ustaKoy = (x, z = .6 * u, r = 0) => { usta.kok.visible = true; usta.kok.scale.setScalar(u * 1.25); poz(usta.kok, x, gy, z); usta.kok.rotation.set(0, r, 0); };
  const IT = { spine: [.22, 0, 0], chest: [.15, 0, 0], upper_armR: [-1.35, 0, -.1], forearmR: [-.25, 0, 0], upper_armL: [-1.35, 0, .1], forearmL: [-.25, 0, 0], head: [-.25, 0, 0] }, KALDIR = { upper_armR: [-2.3, 0, -.15], forearmR: [-.9, 0, 0], upper_armL: [-.2, 0, .1], chest: [-.1, 0, 0] };
  async function yuru(x0, x1, ms, z, r) { await git(ms, p => { poz(usta.kok, ara(x0, x1, p), gy - Math.abs(Math.sin(p * ms / 1000 * 8)) * .07 * u, z); usta.kok.rotation.z = Math.sin(p * ms / 1000 * 8) * .045; usta.kok.rotation.y = r; const s = Math.sin(p * ms / 1000 * 8) * .5; usta.poz = { ...usta.poz, thighR: [s, 0, 0], thighL: [-s, 0, 0], shinR: [Math.max(0, -s) * .9, 0, 0], shinL: [Math.max(0, s) * .9, 0, 0] }; usta.pozG = Math.max(usta.pozG, .999); }); usta.kok.rotation.z = 0; for (const k of ['thighR', 'thighL', 'shinR', 'shinL']) delete usta.poz[k]; }

  async function ustaGelir() {
    const xo = W < 700 ? W * .52 : W * .48; oto.visible = true; oto.userData.gv.rotation.z = -.05; const T = oto.userData.T; T.ob.visible = false; usta.cekicGor(false); usta.oyna('idle', 0); usta.poz = IT; usta.pozG = 1; cal('teker_gicirti', { v: .7, h: .6 }); let kiv = 0;
    const xs = -3.6 * uc; for (const ms of [1]) await git(2600, p => { const q = p + Math.sin(p * PI * 6) * .012, x = ara(xs, xo, q); otoKoy(x); for (const k of ['ab', 'ou', 'au']) T[k].rotation.z = -x / (.62 * uc); poz(usta.kok, x - 3.25 * uc, gy - Math.abs(Math.sin(p * 22)) * .05 * u, -.4 * u); usta.kok.visible = true; usta.kok.scale.setScalar(uc * 1.12); usta.kok.rotation.set(0, PI / 2 - .25, Math.sin(p * 22) * .03); const s = Math.sin(p * 22) * .5; usta.poz = { ...IT, thighR: [s, 0, 0], thighL: [-s, 0, 0] }; if (p > kiv) { kiv += .24; cal('teker_gicirti', { v: .5, h: .55 + Math.random() * .2 }); toz(x + 1.45 * uc, gy, 1, .35); } }, E.io);
    const ux = usta.kok.position.x; await git(260, p => { usta.pozG = 1 - p; usta.kok.rotation.y = ara(PI / 2 - .25, .45, p); }); usta.poz = {}; usta.oyna('shock', .15, true); await de('Siteyi de yıktın la!', Math.max(ux, 60), gy - 2.95 * uc, 1700); usta.oyna('idle', .3);
    // Çark enkazdan çıkar
    const cr = Math.min(1.15 * u, W * .13), kx = Math.min(xo + 3.5 * uc, W - cr * .95), ky = gy - cr * 1.02; cark.kok.visible = true; cark.don.rotation.z = 0; cark.kok.rotation.set(0, -.25, .3); cark.kok.scale.setScalar(cr); cark.ifade({ ac: .75, kas: 1.1, bx: -.6, by: 0, kolGor: 0, agiz: 1 }); toz(kx, gy, 6, .7); cal('b1_seken', { v: .5 }); await git(620, p => poz(cark.kok, kx, ara(gy + cr * 1.3, ky, p), 1.0 * u), E.geri);
    cal('puf', { v: .5 }); toz(kx, ky, 6, .5); await git(420, p => { cark.kok.rotation.z = .3 * (1 - p) + Math.sin(p * 34) * .10 * (1 - p); }); await de('Bunun hesabını soracağım.', kx - .5 * u, ky - cr * 1.1, 1700, cark);
    // bakışmalar
    usta.poz = { head: [0, 0, 0] }; usta.pozG = 1; const bak = (y, x, ms = 230) => { const [x0, y0] = usta.poz.head; return git(ms, p => usta.poz.head = [ara(x0, x, p), ara(y0, y, p), 0], E.io); }; await bekle(250); await git(260, p => usta.kok.rotation.y = ara(.45, 1.0, p)); await bak(.35, .02); await bekle(650); await bak(.05, .42); await bekle(620); cark.ifade({ by: -.5, bx: -.9, kas: .4 }); await bak(.35, .02); await bekle(560); cark.ifade({ by: .1, bx: -.8, kas: -.3 }); await bak(.05, .42); await bekle(620); await git(420, p => cark.ifade({ ac: ara(.75, 1, p), kas: ara(-.3, -1.1, p) })); await bak(.35, .02); await de('Usta?', kx, ky - cr * 1.1, 900, cark);
    usta.cekicGor(true); usta.poz = { ...KALDIR, head: [0, .35, 0] }; usta.pozG = 0; await git(450, p => usta.pozG = p, E.o); await de('Güzelim, bak...', kx - .3 * u, ky - cr * 1.1, 1050, cark);
    karart.style.opacity = 1; await bekle(420); for (let i = 0; i < 3; i++) { karart.textContent = 'TAK!'; tak(1, 1 - i * .04); await bekle(230); karart.textContent = ''; await bekle(210); } await bekle(650);
    // --- ön sağ
    cark.kok.rotation.set(0, 0, 0); cark.don.rotation.z = 0; carkTak(); cark.ifade({ ac: 1, kas: -.2, bx: -.4, by: .2 }); oto.userData.gv.rotation.z = 0; usta.pozG = 0; const vx = jant().x + 1.15 * uc; usta.kok.scale.setScalar(uc * 1.12); poz(usta.kok, Math.min(vx, W - .5 * uc), gy, 1.0 * u); usta.kok.rotation.set(0, -1.1, 0); usta.poz = { upper_armR: [-.95, 0, 0], forearmR: [-.6, 0, 0], spine: [.35, 0, 0], head: [.3, 0, 0] }; usta.pozG = 1; await bekle(200); await git(260, p => karart.style.opacity = 1 - p); await bekle(320);
    cal('ip_cek', { v: .4, h: 1.6 }); await git(520, p => { usta.poz.upper_armR = [-.95 - .3 * Math.sin(p * PI * 2), 0, .25 * p]; cark.don.rotation.z = -.06 * Math.sin(p * PI); }); tak(.5, 1.2); await bekle(300); usta.poz = {}; usta.cekicGor(false); const ux1 = usta.kok.position.x; await yuru(ux1, oto.position.x - .2 * uc, 900, .9 * u, -PI / 2); await git(180, p => usta.kok.scale.setScalar(uc * 1.12 * (1 - p * .15))); cal('r_vur', { v: .7 }); ustaBin(); oto.userData.gv.position.y = -.05; await git(260, p => oto.userData.gv.position.y = -.05 * (1 - p), E.geri);
    cark.ifade({ ac: 1, kas: 1, agiz: 1.6, by: .3, bx: -.2 }); await de('LA BEN MÜDÜRÜM!', jant().x, gy - 1.55 * uc, 1500, cark); cal('garaj', { v: .35, h: 1.4 }); await bekle(350); cal('motor_rolanti', { v: .45, dongu: 6.5 }); const tit = git(5200, p => oto.userData.gv.position.y = Math.sin(p * 520) * .012); tit.catch(() => { }); await bekle(450); await de('Ön sağsın.', usta.kok.position.x + .1 * uc, gy - 2.9 * uc, 1250); await bekle(500);
    await uzaklas(['Ya—', '—sak—', 'Güze—', '—liiiim...']); await bekle(500);
  }
  async function uzaklas(hece, yon = 1) {
    const x0 = oto.position.x, x1 = W + 4 * uc, r = .72 * uc, us = usta.kok.position.x - x0; let n = -1, b = null; const T = oto.userData.T; cark.ifade({ ac: 1, kas: -1, bx: 0, by: 0 }); if (hece) toz(x0 - 1.45 * uc, gy, 4, .6);
    await git(3900, p => { const x = ara(x0, x1, p); otoKoy(x); poz(usta.kok, x + us, gy - .22 * uc, oto.position.z); const a = -(x - x0) / r; for (const k in T) T[k].rotation.z = a * 1.1; const j = jant(arkaT); cark.kok.position.set(j.x, j.y, j.z); cark.don.rotation.z = a; if (hece) { const k = Math.floor(p / .235); if (k !== n) { n = k; b?.remove(); b = null; if (hece[k] && j.x < W + uc) { b = balon(hece[k], Math.min(j.x, W - 46), gy - 1.5 * uc, 'kisik'); cark.ifade({ agiz: 1.6 }); } } if (b) b.style.left = Math.min(j.x, W - b.offsetWidth / 2 - 8) + 'px'; } }, t => t * t * .75 + t * .25);
    b?.remove(); oto.visible = usta.kok.visible = cark.kok.visible = false; klip(false); usta.pozG = 0;
  }
  let arkaT = false;

  // ================= FİŞ + TAMİR =================
  async function fis() {
    const f = document.createElement('div'); f.className = 'fis'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'Hasar tespit tutanağı'); const s = (a, b) => `<dt>${a}</dt><dd>${b}</dd>`;
    f.innerHTML = `<h3>USTA OTO TAMİR</h3><p>Her türlü iş yapılır</p><h4>HASAR TESPİT TUTANAĞI</h4><dl>${s('Kırık tabela', '1 adet') + s('Devrilen harf', '9 adet') + s('Yıkılan baca', '1 adet') + s('Kayıp teker', '1 adet') + s('Takılan müdür', '1 adet')}</dl><dl style="margin-top:10px">${s('İşçilik', '500 TL') + s('Malzeme', '12.500 TL') + s('Hatır indirimi', '-13.000 TL')}</dl><dl class="top">${s('TOPLAM', '0 TL')}</dl><q>Bi daha elleme yeter.</q><cite>Usta</cite><div><button type="button">Usta, topla şurayı</button><button type="button">Bi daha yap</button></div>`;
    S.classList.add('fiste'); fisYer.append(f); cal('sayfa', { v: .7 }); const [b1, b2] = f.querySelectorAll('button'); let sec; const sc_ = new Promise(r => { b1.onclick = () => r('topla'); b2.onclick = () => r('tekrar'); }); const t = tur;
    await git(1700, p => { const q = 1 - p; f.style.transform = `translate(${Math.sin(p * 7.5) * 60 * q}px,${-(H * .95) * q}px) rotate(${Math.sin(p * 7.5 + 1.2) * 13 * q - 1.2}deg)`; }, E.o); b1.focus({ preventScroll: true }); sec = await sc_; if (t !== tur) throw IPTAL;
    await git(280, p => { f.style.transform = `translateY(${H * p}px) rotate(${-1 - 8 * p}deg)`; }, E.i2); f.remove(); S.classList.remove('fiste'); if (sec === 'tekrar') { await topla(true); return birinciBastan(); } await topla(false);
  }
  async function birinciBastan() { kur(1); }
  async function topla(hizli) {
    usta.cekicGor(true); usta.poz = {}; usta.pozG = 0; usta.oyna('idle', 0); const x1 = W * .5; ustaKoy(-2 * u, 1.2 * u, PI / 2 - .3); await yuru(-2 * u, x1, hizli ? 700 : 1500, 1.2 * u, PI / 2 - .3); usta.kok.rotation.y = .2; usta.poz = { ...KALDIR }; usta.pozG = 0; await git(320, p => usta.pozG = p, E.o); await bekle(160); await git(100, p => { usta.poz = { ...KALDIR, upper_armR: [ara(-2.3, -.7, p), 0, -.15], forearmR: [ara(-.9, -.2, p), 0, 0], spine: [.35 * p, 0, 0] }; }, E.i2);
    tak(1.1); cal('gum', { v: .5, h: 1.3 }); sarsinti(10); toz(x1 + u, gy, 6, .8); const h0 = harf.map(h => [h.dx, h.dy, ((h.r + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI]); for (const h of harf) h.m = 2; const k0 = kartSon.slice(), ust = tur; const eski = taslar.splice(0); eski.forEach(t => sc.remove(t.o));
    direkKoy(); dir.visible = true; dir.userData.D.forEach((d, i) => d.rotation.z = (i ? -1 : 1) * .04); tek.kok.visible = true; tek.kok.rotation.set(0, 0, 0); tek.yuz.rotation.z = 0; tek.don.rotation.z = 0; tek.ifade({ solAc: 0, sagAc: 0, kas: 0, kasz: 0, bx: 0, by: 0, alt: 0 }); bagli = uyuyor = true; tab.userData.tahta.rotation.z = 0; tab.userData.tahta.position.y = 2.05; tab.rotation.z = .025;
    await git(520, p => { harf.forEach((h, i) => { h.dx = h0[i][0] * (1 - p); h.dy = h0[i][1] * (1 - p); h.r = h0[i][2] * (1 - p); harfYaz(h); }); harf[10].e.style.opacity = p; kartYaz(ara(k0[0], kart0.x, p), ara(k0[1], kart0.y, p), ara(k0[2], kart0.r, p), ara(k0[3], 1, p)); const s = Math.max(.01, p); dir.scale.setScalar(u * s); tek.kok.scale.setScalar(u * .95 * s); }, E.geri); for (const h of harf) { h.m = 0; h.dx = h.dy = h.r = 0; harfYaz(h); } if (hizli) return;
    await git(300, p => usta.pozG = 1 - p); const vx = x1 + 1.5 * u; vida.visible = true; vida.scale.setScalar(u * .8); poz(vida, vx, gy - .1 * u, 1.4 * u); await bekle(420); usta.cekicGor(false); usta.poz = {}; await yuru(x1, vx - .5 * u, 450, 1.2 * u, .9);
    const EGIL = { spine: [.75, 0, 0], chest: [.45, 0, 0], upper_armR: [-1.0, 0, 0], thighR: [-.1, 0, 0] }; usta.poz = EGIL; usta.pozG = 0; await git(380, p => usta.pozG = p, E.io); cal('b1_seken', { v: .3, h: 1.6 }); const TUT = { upper_armR: [-.75, 0, .2], forearmR: [-1.25, 0, .35], head: [.35, -.15, 0] }; await git(420, p => { usta.poz = Object.fromEntries(['spine', 'chest', 'upper_armR', 'forearmR', 'head'].map(k => [k, (EGIL[k] || [0, 0, 0]).map((v, i) => ara(v, (TUT[k] || [0, 0, 0])[i], p))])); const h = new THREE.Vector3(); usta.k.handR.getWorldPosition(h); if (p > .05) { vida.position.copy(h).add(V(0, .12 * u, .15 * u)); } }, E.io); usta.kok.rotation.y = .45; const elde = git(9000, () => { if (!vida.visible) return; const h = new THREE.Vector3(); usta.k.handR.getWorldPosition(h); vida.position.copy(h).add(V(0, .12 * u, .15 * u)); }); elde.catch(() => { }); await bekle(850);
    await git(260, p => usta.poz.head = [ara(.35, 0, p), ara(-.15, .75, p), 0]); await bekle(850); await git(240, p => usta.poz.head = [ara(0, .35, p), ara(.75, -.15, p), 0]); await de('Fazladır.', usta.kok.position.x, gy - 2.95 * u, 1200); await git(300, p => { usta.poz.upper_armR = [ara(-.75, .1, p), 0, ara(.2, .1, p)]; usta.poz.forearmR = [ara(-1.25, -.4, p), 0, ara(.35, 0, p)]; usta.poz.head = [ara(.35, 0, p), 0, 0]; }); vida.visible = false; await bekle(250);
    const a = usta.kok.position.x, m = a + (W + 2 * u - a) * (W < 700 ? .3 : .45); usta.poz = {}; await yuru(a, m, Math.max(500, (m - a) * 3.4), 1.2 * u, PI / 2 - .1); cal('baca_yikil', { v: .22, h: .8 }); cal('anahtar_dus', { v: .18, h: .8 }); await bekle(1150); await yuru(m, W + 2 * u, Math.max(700, (W + 2 * u - m) * 3.4), 1.2 * u, PI / 2 - .1); usta.kok.visible = false; kur(1);
  }
  let kartSon = [0, 0, 0, 1]; { const e = kartYaz; }

  // ================= İKİNCİ ZİYARET =================
  function ikinciKur() {
    tab.userData.yaz(['ALLAH AŞKINA', 'DOKUNMAYIN'], ['Paslı Çark', 'Eski Müdür', arkaT ? 'Şu an Arka Sağ' : 'Şu an Ön Sağ']); uc = Math.min(u * 1.0, W * .105); const xo = W < 700 ? 2.85 * uc : cx - .2 * u; oto.visible = true; otoKoy(xo); oto.userData.gv.rotation.z = 0; for (const k in oto.userData.T) oto.userData.T[k].rotation.z = 0; oto.userData.T.ob.visible = arkaT; arkaTeker(arkaT); carkTak(arkaT); cark.ifade({ ac: .55, kas: -.5, bx: .2, by: -.1 });
    tek.ifade({ solAc: 1, sagAc: 1, kas: 0, kasz: 0, bx: 0, by: 0, alt: 0 }); const k = W < 700 ? .62 : .8; tek.kok.scale.setScalar(u * k); tekKoy(W < 700 ? W - 1.0 * u : sx + 2.55 * u, gy - k * u, W < 700 ? 1.3 * u : .4 * u); if (W < 700) { poz(tab, W - 1.62 * u, gy, -.8 * u); } alan(0, gy - 3.3 * u, W < 700 ? W : sx + 1.7 * u, 3.5 * u); if (W >= 700) dokun.style.left = xo - 2.8 * uc + 'px';
  }
  const carkUst = () => [cark.kok.position.x, gy - 1.5 * uc];
  const D2 = [
    async () => { await git(260, p => cark.ifade({ ac: ara(.55, .85, p), bx: ara(.2, 0, p) })); await bekle(350); await de('Güzelim...', ...carkUst(), 1500, cark); cark.ifade({ ac: .6, by: -.4 }); },
    async () => { cark.ifade({ ac: .95, kas: -1, by: .2 }); tek.ifade({ bx: -1, by: 0 }); await bekle(350); await de('Ben çoluk çocuk sahibiyim.', ...carkUst(), 2000, cark); await git(280, p => tek.ifade({ solAc: ara(1, .65, p), sagAc: ara(1, .65, p) })); },
    async () => {
      S.classList.add('olay'); document.body.classList.add('olay'); cal('b1_tahta', { v: .4, h: .8 }); ustaBin(); usta.poz = { head: [0, -.7, 0] }; const yy = usta.kok.position.y; await git(480, p => { usta.kok.position.y = yy - (1 - p) * 1.3 * uc; usta.kok.position.z = oto.position.z + p * .75 * uc; usta.kok.rotation.y = ara(PI / 2, .5, p); }, E.geri); await bekle(420);
      await de(arkaT ? 'Önü de değiştirelim.' : 'Arkaya da lazım zaten.', usta.kok.position.x, gy - 2.95 * uc, 1700); await bekle(200); await git(500, p => { cark.ifade({ ac: ara(.95, 1.12, p), kas: ara(-1, -1.4, p), by: .1, bx: 0 }); cark.pup.forEach(q => q.scale.setScalar(ara(1, .55, p))); }, E.o); await bekle(650); karart.style.opacity = 1; await bekle(500);
      for (let i = 0; i < 3; i++) { karart.textContent = 'TAK!'; tak(1, 1 - i * .04); await bekle(230); karart.textContent = ''; await bekle(210); } await bekle(900); cark.pup.forEach(q => q.scale.setScalar(1)); arkaT = !arkaT; kur(2); karart.style.opacity = 1; await git(500, p => karart.style.opacity = 1 - p);
    }
  ];

  // ================= DÖNGÜ =================
  dokun.onclick = async () => { sesHazirla(SESLER); if (mesgul) return; mesgul = true; const D = mod === 1 ? D1 : D2; const t = tur; try { await D[adim](); if (t === tur) { adim++; mesgul = false; } } catch (e) { if (e !== IPTAL) { console.error(e); kur(mod); } } };
  $('gec').onclick = () => { try { if (mod === 1) localStorage.setItem(GORDU, '1'); } catch { } kur(mod); }; addEventListener('keydown', e => { if (e.key === 'Escape' && S.classList.contains('olay') && !document.body.classList.contains('filmde')) kur(mod); });
  let oW = innerWidth, oH = innerHeight; new ResizeObserver(() => { if (!W) return; const dw = Math.abs(S.clientWidth - W), dh = Math.abs(S.clientHeight - H); if (dw > 1 || (dh > 1 && !S.classList.contains('olay'))) { const a = adim; if (S.classList.contains('olay') && dw < 2) return; kur(mod); adim = Math.min(a, 2); } }).observe(S);
  let gorunur = true; new IntersectionObserver(([e]) => gorunur = e.isIntersecting, { threshold: .02 }).observe(S);
  let gorduMu = null; try { gorduMu = localStorage.getItem(GORDU); } catch { } kur(gorduMu ? 2 : 1);
  let son = performance.now(), sayac = 0, y0 = 0;
  // kartın son yeri tamir için saklanır
  const eskiYaz = kartYaz; new MutationObserver(() => { const m = /translate3d\(([-\d.e]+)px, ?([-\d.e]+)px.*rotate\(([-\d.e]+)deg\) scale\(([\d.]+)\)/.exec(kart.style.transform); if (m) kartSon = [+m[1] + kart0.w / 2, +m[2] + kart0.h / 2, +m[3], +m[4]]; }).observe(kart, { attributes: true, attributeFilter: ['style'] });
  let elle = false; function kare(n) { requestAnimationFrame(kare); if (!elle) ilerle(n); }
  function ilerle(n) {
    if (!elle) if (document.hidden || !gorunur || document.body.classList.contains('filmde')) { son = n; return; } sayac++; if (!elle && !is_.size && !tozlar.length && !taslar.some(t => !t.sabit) && sayac % 2) return;
    const dt = Math.min(.1, (n - son) / 1000); son = n; an += dt * 1000; for (const k of [...is_]) if (is_.has(k)) k.a(); const s = an / 1000;
    // harf fiziği
    for (const h of harf) if (h.m === 1) { h.vy += 34 * u * dt; h.dx += h.vx * dt; h.dy += h.vy * dt; h.r += h.vr * dt; const w = h.w * logoR.k * .82, q = h.q * logoR.k * .82, c = Math.abs(Math.cos(h.r)), z = Math.abs(Math.sin(h.r)), yh = (q * c + w * z) / 2, my = logoR.t + (h.y + h.q / 2) * logoR.k, mx = logoR.l + (h.x + h.w / 2) * logoR.k, taban = gy + 6 + (h.i % 4) * 7; if (my + h.dy + yh > taban) { h.dy = taban - yh - my; if (h.vy > 3 * u) { cal('b1_tahta', { v: Math.min(.5, h.vy / u / 40), h: 1.2 + Math.random() * .5 }); if (h.vy > 9 * u) { toz(mx + h.dx, gy, 2, .4); sarsinti(3); } } h.vy *= -.28; h.vx *= .62; const hd = Math.round(h.r / (PI / 2)) * PI / 2; h.vr = (h.vr * .4) + (hd - h.r) * 7; if (Math.abs(h.vy) < u * .6) { h.vy = 0; h.r += (hd + (h.i % 3 - 1) * .05 - h.r) * .25; h.vr *= .5; } } const hw = (w * c + q * z) / 2; if (mx + h.dx - hw < 2) { h.dx = 2 + hw - mx; h.vx = Math.abs(h.vx) * .5; } if (mx + h.dx + hw > W - 2) { h.dx = W - 2 - hw - mx; h.vx = -Math.abs(h.vx) * .5; } harfYaz(h); }
    for (let i = tozlar.length; i--;) { const t = tozlar[i]; t.t += dt / t.o; if (t.t >= 1) { sc.remove(t.s); t.s.material.dispose(); tozlar.splice(i, 1); continue; } t.vx *= .95; t.vy *= .96; t.s.position.x += t.vx * dt; t.s.position.y += t.vy * dt; t.s.scale.setScalar(t.b * (.6 + 1.7 * E.o(t.t))); t.s.material.opacity = .85 * (1 - t.t) ** 1.3; t.s.material.rotation += dt * .3; }
    for (const t of taslar) if (!t.sabit) { t.vy -= 30 * u * dt; const p = t.o.position; p.x += t.vx * dt; p.y += t.vy * dt; t.o.rotation.x += t.vr * dt; t.o.rotation.z += t.vr * dt; if (p.y < -gy + t.o.scale.x * .7) { p.y = -gy + t.o.scale.x * .7; t.vy *= -.35; t.vx *= .6; t.vr *= .5; if (Math.abs(t.vy) < u) t.sabit = 1; } }
    // boşta hareket
    if (mod === 1 && bagli) { if (!arkada) { const n1 = Math.sin(s * 1.7), n2 = Math.sin(s * .85 + 1); tekKoy(cx + n2 * .06 * u, gy - (1.45 + n1 * .035) * u, 0); tek.kok.rotation.z = n2 * .05; tek.kok.rotation.y = .12 + n2 * .04; } const sag = arkada ? 0 : 0; dir.userData.bagla({ x: (tekP.x - cx) / u, y: (gy - tekP.y) / u + .1, z: tekP.z / u + .3, g: .84 }); uyku.visible = uyuyor; if (uyuyor) { const b = (s * .42) % 1, r = .1 + .27 * Math.sin(b * PI); uyku.scale.setScalar(r * u); uyku.position.set(tekP.x + (.24 + r * .8) * u, -tekP.y - (.12 - r * .3) * u, .62 * u); } } else { dir.userData.L.forEach(l => l.visible = false); uyku.visible = false; } if (bagli) dir.userData.L.forEach(l => l.visible = true);
    if (mod === 2 && !S.classList.contains('olay')) { const b = (s % 4.3) / .16; if (b < 1 && !mesgul) tek.ifade({ solAc: Math.abs(1 - 2 * b), sagAc: Math.abs(1 - 2 * b) }); else if (!mesgul && adim < 2) tek.ifade({ solAc: 1, sagAc: 1, bx: Math.sin(s * .6) > .4 ? -.9 : 0 }); tek.kok.rotation.z = Math.sin(s * 1.3) * .05; }
    if (cark.kok.visible && !mesgul && mod === 2) cark.ifade({ by: -.2 + .15 * Math.sin(s * .9) });
    usta.kok.visible && usta.guncelle(dt); const gK = (g, o, w, x = o.position.x, z = o.position.z) => { g.visible = o.visible; if (!o.visible) return; const y = Math.max(0, o.position.y + gy); g.position.set(x, -gy + 1, z); const k = Math.max(.3, 1 - y / (9 * u)); g.scale.set(w * k, w * .42 * k, 1); g.material.opacity = k; };
    gK(gl.tek, tek.kok, 2.5 * u); gK(gl.cark, cark.kok, oto.visible && cark.i.kolGor < .1 && cark.bj?.visible ? 1 : 2.6 * u); gK(gl.usta, usta.kok, klipL[0].clippingPlanes ? 1 : 2 * u); gK(gl.oto, oto, 6.6 * uc); gK(gl.tab, tab, 1.6 * u); gK(gl.d0, dir, 1.1 * u, dir.position.x - 1.95 * u); gK(gl.d1, dir, 1.1 * u, dir.position.x + 1.95 * u);
    if (sars > .3) { sars *= Math.exp(-dt * 7.5); S.style.setProperty('--s', 1); const t = `translate(${(Math.random() - .5) * sars}px,${(Math.random() - .5) * sars}px)`; $('tuval').style.transform = t; logo.style.transform = t; } else if (sars) { sars = 0; $('tuval').style.transform = logo.style.transform = ''; }
    if (!elle || cizsin) ren.render(sc, cam);
  }
  let cizsin = true;
  requestAnimationFrame(kare);
  if (location.hostname === 'localhost') window.__teker = { kur, get adim() { return adim; }, get mesgul() { return mesgul; }, harf, usta, cark, tek, oto, async git(ms) { elle = true; const n = Math.round(ms / 20); for (let i = 0; i < n; i++) { cizsin = i === n - 1; ilerle(son + 20); for (let j = 0; j < 12; j++) await null; } cizsin = true; }, serbest() { elle = false; son = performance.now(); } };
}
