// Sahnedeki 3B oyuncular: oyunun kendi modelleri (Usta, Paslı Çark) + oyundakiyle aynı ölçülerde Teker.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
export const renk = (c, r = .7, m = 0, e) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...(e ? { emissive: e, emissiveIntensity: 1 } : {}) });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const kutu = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const sil = (r, h, m, x, y, z, r2 = r, n = 20) => mesh(new THREE.CylinderGeometry(r, r2, h, n), m, x, y, z);
const ara = (a, b, t) => a + (b - a) * t, kis = t => Math.max(0, Math.min(1, t));

function kapakGeo() { return new THREE.SphereGeometry(1, 28, 12, 0, PI * 2, 0, PI / 2); }

/** Yüz +Z'ye bakar, yarıçap 1. */
export class Teker {
  constructor() {
    this.kok = new THREE.Group(); this.don = new THREE.Group(); this.yuz = new THREE.Group(); this.kok.add(this.don, this.yuz);
    const k = 2, kau = renk('#34353b', .7), yan = renk('#4a3b3b', .6), jant = renk('#d0583f', .42, .15), koyu = renk('#241a19', .7);
    const torna = (p, m) => { const g = new THREE.LatheGeometry(p.map(([y, r]) => new THREE.Vector2(r * k, y * k)), 56); g.rotateX(PI / 2); return new THREE.Mesh(g, m); };
    const P = [[-.115, .33], [-.15, .37], [-.156, .42], [-.135, .465], [-.08, .478], [.08, .478], [.135, .465], [.156, .42], [.15, .37], [.115, .33]];
    this.don.add(torna(P, kau)); kau.side = jant.side = koyu.side = yan.side = THREE.DoubleSide;
    this.don.add(torna([[.1545, .345], [.161, .375], [.16, .4], [.15, .41]], yan));
    const dis = [];
    for (let i = 0; i < 30; i++) for (const [s, q] of [[-1, 0], [0, .5], [1, 0]]) { const g = new THREE.BoxGeometry(.07, .066, .165); g.translate(0, 0, 0); g.rotateX(s * .35); g.translate(0, 0, s * .184); const a = (i + q) / 30 * PI * 2; g.translate(0, .478 * k + (s ? 0 : .02), 0); g.rotateZ(a); dis.push(g); }
    this.don.add(new THREE.Mesh(mergeGeometries(dis), kau));
    this.don.add(torna([[-.12, .335], [-.12, .3], [-.06, .285], [.06, .285], [.12, .3], [.12, .335]], jant));
    const g = sil(.17, .32, jant, 0, 0, .02); g.rotation.x = PI / 2; this.don.add(g);
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2, o = sil(.024, .44, jant, Math.cos(a) * .37, Math.sin(a) * .37, .02, .024, 8); o.rotation.z = a - PI / 2; this.don.add(o); }
    const ar = mesh(new THREE.CircleGeometry(.6, 40), koyu, 0, 0, -.12); this.don.add(ar);
    const ak = renk('#fbfbf2', .2), mur = renk('#120f11', .25), par = new THREE.MeshBasicMaterial({ color: '#fff' }), kap = renk('#7d6660', .75); kap.side = THREE.DoubleSide;
    this.goz = [-1, 1].map(x => {
      const o = new THREE.Group(); o.position.set(x * .304, .21, .31); this.yuz.add(o); const t = mesh(new THREE.SphereGeometry(.2, 28, 20), ak); t.scale.set(1.24, 1.42, .62); o.add(t);
      const b = new THREE.Group(); o.add(b); const p = mesh(new THREE.SphereGeometry(.112, 22, 16), mur); p.scale.set(1, 1.15, .42); b.add(p); const i = mesh(new THREE.SphereGeometry(.026, 10, 8), par, .04, .052, .044); b.add(i);
      const ust = new THREE.Group(), alt = new THREE.Group(); for (const [q, s] of [[ust, 1], [alt, -1]]) { q.scale.set(.256, .296, .166); const d = new THREE.Group(); const m = new THREE.Mesh(kapakGeo(), kap); m.scale.y = s; d.add(m); q.add(d); q.userData.d = d; o.add(q); }
      const kas = kutu(.34, .072, .07, mur, x * .316, .524, .41); this.yuz.add(kas); return { o, b, i, ust: ust.userData.d, alt: alt.userData.d, kas, x };
    });
    this.i = { solAc: 1, sagAc: 1, kas: 0, kasz: 0, bx: 0, by: 0, alt: 0 }; this.ifade();
  }
  ifade(y) {
    if (y) Object.assign(this.i, y); const i = this.i;
    this.goz.forEach((g, n) => {
      const a = n ? i.sagAc : i.solAc; g.ust.rotation.x = ara(1.32, -.75, a); g.alt.rotation.x = 1 - i.alt * 1.25; g.b.visible = a > .1;
      g.b.position.set(-g.x * .024 + i.bx * .09, -.016 + i.by * .1, .104 - Math.abs(i.bx) * .016); g.i.position.y = ara(-.06, .052, kis((a - .5) / .35)); g.kas.rotation.z = -g.x * i.kas * -.5; g.kas.position.y = .524 + i.kasz * .12 - Math.abs(i.kas) * .04;
    });
  }
}

const yukle = u => new Promise((r, h) => new GLTFLoader().load(u, r, undefined, h));

/** Yüz +Z'ye bakar, dişler dâhil yarıçap ~1. Kolları yalnız burada kullanılır. */
export class Cark {
  static async yap(u) { const c = new Cark(); const g = await yukle(u); c.kur(g.scene); return c; }
  kur(m) {
    this.kok = new THREE.Group(); this.don = new THREE.Group(); this.kok.add(this.don); this.don.add(m); const s = 1 / 5.4; m.scale.setScalar(s); this.m = m; const N = {}; m.traverse(o => { N[o.name] = o; if (o.isMesh) { const a = o.material; a.metalness = /rust/.test(a.name) ? .25 : 0; a.roughness = .62; if (a.name === 'rust') a.color.set('#a4552c'); if (a.name === 'rust2') a.color.set('#7a3b20'); if (a.name === 'rust3') a.color.set('#c47a45'); if (a.name === 'redglow') { a.emissive.set('#ff2a10'); a.emissiveIntensity = .7; } } });
    for (const k in N) if (/^Stand/.test(k)) N[k].visible = false;
    this.pup = [N.PupilL, N.PupilR]; this.p0 = this.pup.map(p => p.position.clone()); this.kas = [N.Brow, N.Brow001 || N['Brow.001']]; this.k0 = this.kas.map(k => k.rotation.z); this.cene = N.Jaw; this.c0 = this.cene ? this.cene.scale.y : 1;
    const km = renk('#6e3820', .65, .1); km.side = THREE.DoubleSide; this.kapak = [N.EyeL, N.EyeR].map(e => { const q = new THREE.Group(); q.scale.set(.80, .76, .50); const d = new THREE.Group(); d.add(new THREE.Mesh(kapakGeo(), km)); q.add(d); e.add(q); return d; });
    const cu = renk('#8a4a28', .5, .4), el = renk('#5b2f1a', .6, .2); this.kol = [-1, 1].map(x => { const o = new THREE.Group(); o.position.set(x * .82, -.1, .1); const b = sil(.055, .8, cu, 0, .4, 0); const e = new THREE.Group(); e.position.y = .84; e.add(mesh(new THREE.SphereGeometry(.13, 16, 12), el)); const pr = sil(.045, .26, el, 0, .2, 0); e.add(pr); for (const q of [-.09, .09]) { const f = sil(.04, .16, el, q, .1, 0); f.rotation.z = -q * 4; e.add(f); } o.add(b, e); o.visible = false; this.kok.add(o); return { o, x, pr }; });
    this.i = { ac: .8, kas: 1, bx: 0, by: 0, agiz: 1, kolSol: 0, kolSag: 0, kolGor: 0 }; this.ifade();
  }
  ifade(y) {
    if (y) Object.assign(this.i, y); const i = this.i;
    this.pup.forEach((p, n) => { p.position.set(this.p0[n].x + i.bx * .26, this.p0[n].y + i.by * .2, this.p0[n].z); if (this.kas[n]) this.kas[n].rotation.z = this.k0[n] * i.kas; this.kapak[n].rotation.x = ara(1.3, -.75, i.ac); });
    if (this.cene) this.cene.scale.y = this.c0 * i.agiz; this.kol.forEach((k, n) => { k.o.visible = i.kolGor > .02; k.o.scale.setScalar(Math.max(.01, i.kolGor)); k.o.rotation.z = -k.x * (n ? i.kolSag : i.kolSol); });
  }
  bijon(var_) { if (!this.bj) { this.bj = new THREE.Group(); const m = renk('#c9ced3', .3, .7); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, o = sil(.085, .1, m, Math.cos(a) * .56, Math.sin(a) * .56, .17, .085, 6); o.rotation.x = PI / 2; this.bj.add(o); } this.don.add(this.bj); } this.bj.visible = var_; }
}

/** Usta: +Z'ye bakar, boy ~2.2. */
export class Usta {
  static async yap(u) { const c = new Usta(); const g = await yukle(u); c.kur(g); return c; }
  kur(g) {
    this.kok = new THREE.Group(); this.m = g.scene; this.kok.add(this.m); this.k = {}; this.r0 = {}; this.cekic = [];
    const acik = { leather: '#7a4526', beard: '#4a4340', shirt: '#4c4a42', skin: '#d99a70', nose: '#cc8059', pants: '#3a3a3f', belt: '#241c18', hair: '#4a413c', wood: '#7d5533', iron: '#7b8086', shoe: '#2a2320', strap: '#33261d', soot: '#5a4636' };
    this.m.traverse(o => { if (o.isBone) { this.k[o.name.replace('.', '')] = o; } if (o.isMesh) { o.frustumCulled = false; if (/^Hammer/.test(o.name)) this.cekic.push(o); if (/^Icosphere/.test(o.name)) o.visible = false; const c = acik[o.material.name]; if (c) o.material.color.set(c); o.material.roughness = .75; } });
    this.mix = new THREE.AnimationMixer(this.m); this.klip = Object.fromEntries(g.animations.map(a => [a.name, a])); this.oyna('idle', 0);
    this.ek = {}; this.poz = {}; this.pozG = 0;
  }
  oyna(ad, gec = .2, tek = false) { const a = this.mix.clipAction(this.klip[ad]); if (this.su === a && !tek) return a; a.reset(); a.setLoop(tek ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = true; a.fadeIn(gec).play(); if (this.su && this.su !== a) this.su.fadeOut(gec); this.su = a; return a; }
  cekicGor(v) { this.cekic.forEach(o => o.visible = v); }
  // poz: kemik -> [x,y,z] radyan, model uzayında (rest'e göre). pozG ağırlığıyla klibin üstüne biner.
  hazirla() { this.m.updateWorldMatrix(true, true); const q = new THREE.Quaternion(), mq = this.m.getWorldQuaternion(new THREE.Quaternion()).invert(); this.mix.stopAllAction(); this.su = null; for (const n in this.k) { const b = this.k[n]; this.r0[n] = { l: b.quaternion.clone(), g: mq.clone().multiply(b.parent.getWorldQuaternion(q.clone())) }; } this.oyna('idle', 0); }
  guncelle(dt) {
    this.mix.update(dt); if (this.pozG > .001) for (const n in this.poz) { const b = this.k[n], r = this.r0[n]; if (!b || !r) continue; const [x, y, z] = this.poz[n]; const R = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)); const L = r.g.clone().invert().multiply(R).multiply(r.g).multiply(r.l); b.quaternion.slerp(L, this.pozG); }
  }
}

function yaziDoku(w, h, ciz) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); ciz(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
/** Köy tabelası: üç tahta, çiviler, elle yazılmış gibi. Genişlik 3, direk dibi y=0. */
export function tabela(satir, alt) {
  const k = new THREE.Group(), od = renk('#6b4a2e', .9), g = new THREE.Group(); k.add(sil(.11, 2.6, od, 0, 1.3, -.12, .13, 10)); g.position.y = 2.05; k.add(g); k.userData.tahta = g; k.userData.yaz = (s, a) => { on.map?.dispose(); on.map = doku(s, a); on.needsUpdate = true; };
  const doku = (s, a) => yaziDoku(768, 512, (x, W, H) => {
    for (let i = 0; i < 3; i++) { const y = i * H / 3; x.fillStyle = ['#d3ad74', '#c99f64', '#d8b47d'][i]; x.fillRect(0, y, W, H / 3); x.globalAlpha = .16; x.strokeStyle = '#5b3a1c'; for (let j = 0; j < 13; j++) { x.lineWidth = 1 + (j * 7 % 3); x.beginPath(); const yy = y + 6 + j * 13; x.moveTo(0, yy); x.bezierCurveTo(W * .3, yy + ((j * 31) % 17) - 8, W * .6, yy + ((j * 53) % 19) - 9, W, yy + ((j * 11) % 9) - 4); x.stroke(); } x.globalAlpha = 1; x.fillStyle = '#3a2412'; x.fillRect(0, y - 3, W, 6); for (const cx of [26, W - 26]) { x.fillStyle = '#3b3d40'; x.beginPath(); x.arc(cx, y + H / 6, 9, 0, 7); x.fill(); x.fillStyle = '#9aa0a6'; x.beginPath(); x.arc(cx - 2, y + H / 6 - 2, 4, 0, 7); x.fill(); } }
    x.fillStyle = '#8f1d12'; x.textAlign = 'center'; x.textBaseline = 'middle'; s.forEach((t, i) => { let p = 132; do { p -= 4; x.font = `${p}px Lastik`; } while (x.measureText(t).width > W - 110); x.save(); x.translate(W / 2, 92 + i * 128); x.rotate((i ? 1 : -1) * .012); x.fillText(t, 0, 0); x.restore(); });
    x.fillStyle = '#2b1a0d'; x.textAlign = 'right'; a.forEach((t, i) => { x.font = `600 ${a.length > 2 ? 46 : 54}px Fredoka`; x.fillText(t, W - 92, H - (a.length > 2 ? 142 : 116) + i * (a.length > 2 ? 48 : 60)); });
  });
  const on = new THREE.MeshStandardMaterial({ map: doku(satir, alt), roughness: .85 }), b = new THREE.Mesh(new THREE.BoxGeometry(3, 2, .12), [od, od, od, od, on, od]); g.add(b); return k;
}
/** Kırmızı-beyaz fabrika bacası. Yükseklik 1, dip y=0; halka halka kırılabilir. */
export function baca() {
  const k = new THREE.Group(), g = new THREE.Group(); k.add(g); const kr = renk('#d23a2a', .7), by = renk('#f1e6d2', .8), n = 7; for (let i = 0; i < n; i++) { const r0 = .125 - i * .007; g.add(sil(r0 - .007, 1 / n + .001, i % 2 ? by : kr, 0, (i + .5) / n, 0, r0, 28)); } g.add(sil(.098, .03, renk('#8f8371', .9), 0, 1, 0, .098, 28)); g.add(sil(.07, .004, renk('#17120f', 1), 0, 1.017, 0, .07, 24)); k.userData.g = g; return k;
}
/** Usta'nın külüstürü: +X'e bakar, sağ yanı bize dönük. Dingil ±1.45, teker yarıçapı .62. */
export function araba() {
  const k = new THREE.Group(), gv = new THREE.Group(); k.add(gv); const b = renk('#c98f1f', .5, .15), b2 = renk('#a8741a', .6, .1), pas = renk('#8a4a28', .9), sy = renk('#1c1a19', .8), kr = renk('#c6c8c8', .3, .6), cam = new THREE.MeshStandardMaterial({ color: '#9fc4cf', transparent: true, opacity: .25, roughness: .1 });
  const s = new THREE.Shape(); const R = .74; s.moveTo(-2.5, .5); s.lineTo(-1.45 - R, .5); s.absarc(-1.45, .5, R, PI, 0, true); s.lineTo(1.45 - R, .5); s.absarc(1.45, .5, R, PI, 0, true); s.lineTo(2.5, .5); s.lineTo(2.55, 1.15); s.lineTo(2.35, 1.42); s.lineTo(-2.4, 1.46); s.lineTo(-2.55, 1.2); s.closePath();
  const eg = new THREE.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 18 }); eg.translate(0, 0, -.95); gv.add(new THREE.Mesh(eg, b));
  gv.add(kutu(2.3, .1, 1.7, b2, -.35, 2.52, 0)); for (const z of [-.82, .82]) { for (const [x0, x1] of [[1.35, .75], [-1.95, -1.45]]) { const p = kutu(.1, 1.25, .1, b, (x0 + x1) / 2, 1.98, z); p.rotation.z = Math.atan2(x0 - x1, 1.1); gv.add(p); } gv.add(kutu(.1, 1.1, .08, b, -.35, 1.98, z)); }
  const on = kutu(.03, 1.2, 1.6, cam, 1.05, 1.98, 0); on.rotation.z = .5; gv.add(on); gv.add(kutu(3.0, .3, 1.7, sy, -.3, 1.45, 0)); gv.add(kutu(.5, .75, .6, sy, -.95, 1.75, 0));
  gv.add(kutu(.14, .16, 2.1, kr, 2.62, .66, 0), kutu(.14, .16, 2.1, kr, -2.62, .66, 0)); for (const z of [-.62, .62]) { const f = sil(.17, .08, renk('#ffe9a8', .3, 0, '#ffcf5a'), 2.56, 1.08, z); f.rotation.z = PI / 2; gv.add(f); gv.add(kutu(.06, .2, .26, renk('#b3261a', .4), -2.56, 1.12, z)); }
  gv.add(kutu(.22, .045, .03, kr, .45, 1.2, 1.02), kutu(.02, .8, .02, b2, -.35, 1, 1.01), kutu(.02, .8, .02, b2, .72, 1, 1.01)); gv.add(kutu(.5, .22, .02, pas, -.02, .72, 1.01), kutu(.28, .14, .02, pas, 2.2, .8, 1.01), kutu(.2, .3, .02, pas, -2.3, .9, 1.01));
  const tk = () => { const g = new THREE.Group(), l = sil(.62, .36, renk('#232326', .8), 0, 0, 0, .62, 30); l.rotation.x = PI / 2; const j = sil(.34, .38, renk('#b9b2a4', .5, .3), 0, 0, 0, .34, 20); j.rotation.x = PI / 2; g.add(l, j); for (let i = 0; i < 4; i++) { const a = i * PI / 2; const o = sil(.045, .4, sy, Math.cos(a) * .17, Math.sin(a) * .17, 0, .045, 6); o.rotation.x = PI / 2; g.add(o); } return g; };
  const T = {}; for (const [n, x, z] of [['ob', 1.45, .8], ['ab', -1.45, .8], ['ou', 1.45, -.8], ['au', -1.45, -.8]]) { T[n] = tk(); T[n].position.set(x, .62, z); k.add(T[n]); }
  const gob = sil(.16, .2, kr, 1.45, .62, .74, .2, 14); gob.rotation.x = PI / 2; k.add(gob); const gob2 = gob.clone(); gob2.position.x = -1.45; k.add(gob2);
  k.userData = { gv, T, gob, gob2 }; return k;
}
/** İki direk + gergi lastiği */
export function direkler() {
  const k = new THREE.Group(), od = renk('#7a5535', .9), sar = renk('#26272b', .8); const D = [-1, 1].map(x => { const g = new THREE.Group(); g.position.x = x * 1.95; g.add(sil(.13, 2.9, od, 0, 1.45, 0, .17, 14)); for (const y of [2.0, 2.4]) g.add(sil(.18, .12, sar, 0, y, 0, .18, 16)); g.rotation.z = -x * .04; k.add(g); return g; });
  const lm = renk('#c23a22', .55); const L = [-1, 1].map(() => { const o = sil(1, 1, lm, 0, 0, 0, 1, 10); k.add(o); return o; }); const a = V(), b = V(), y = V(0, 1, 0);
  k.userData = { D, L, bagla(p, r = .055) { L.forEach((o, i) => { const s = i ? 1 : -1; a.set(s * 1.9, 2.2, 0); b.set(p.x + s * p.g, p.y, p.z); const u = a.distanceTo(b); o.position.copy(a).add(b).multiplyScalar(.5); o.scale.set(r * Math.min(1.2, 1.9 / u + .35), u, r * Math.min(1.2, 1.9 / u + .35)); o.quaternion.setFromUnitVectors(y, b.clone().sub(a).normalize()); }); } }; return k;
}
export { THREE, V, ara, kis, mesh };
