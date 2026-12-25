// Sesler yalnız ilk dokunuştan sonra yüklenir ve çalar.
let ac; const D = {}, cal_ = new Set();
export function sesHazirla(adlar) { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); } if (ac.state === 'suspended') ac.resume(); for (const a of adlar) if (!D[a]) D[a] = fetch(`assets/ses/${a}.mp3`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).catch(() => null); }
export async function cal(ad, { v = .7, h = 1, dongu = 0, sus = 0 } = {}) {
  if (!ac || !D[ad]) return; const t0 = performance.now(), b = await D[ad]; if (!b || performance.now() - t0 > 700) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = h; g.gain.value = v; s.connect(g).connect(ac.destination);
  s.start(); if (dongu) { s.loop = true; g.gain.setValueAtTime(v, ac.currentTime + dongu * .7); g.gain.linearRampToValueAtTime(0, ac.currentTime + dongu); s.stop(ac.currentTime + dongu); } cal_.add(s); s.onended = () => cal_.delete(s);
}
export function tak(v = 1, f = 1) { // çekiç: metalik vuruş, sentez
  if (!ac) return; const t = ac.currentTime; [[930, .5], [2560, .3], [4980, .16], [160, .7]].forEach(([q, g0]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = q * f; g.gain.setValueAtTime(g0 * v * .5, t); g.gain.exponentialRampToValueAtTime(.0008, t + (q < 200 ? .12 : .3)); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .32); });
}
export function hepsiniSus() { for (const s of cal_) try { s.stop(); } catch { } cal_.clear(); }
