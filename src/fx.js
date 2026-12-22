// Sonidos generados (sin archivos), vibración, nieve y pétalos.
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { S } from './store.js';
let ctx = null;
const ac = () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
// Nota de caja de música: fundamental más dos armónicos que se apagan rápido.
function bell(f, at, vol = 0.12, dur = 2) {
  const c = ac(), t = c.currentTime + at;
  [[1, 1, dur], [2, 0.35, dur * 0.6], [4.1, 0.12, dur * 0.25]].forEach(([m, v, d]) => {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.05);
  });
}
function rustle(at = 0, dur = 0.5, vol = 0.1, freq = 2600) {
  const c = ac(), n = c.sampleRate * dur | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) { const p = i / n; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * p) * (0.5 + 0.5 * Math.random()); }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8; g.gain.value = vol;
  s.connect(f).connect(g).connect(c.destination); s.start(c.currentTime + at);
}
export function sfx(kind) {
  if (!S.sound) return;
  try {
    if (kind === 'paper') rustle(0, 0.45, 0.16);
    else if (kind === 'crank') { for (let i = 0; i < 6; i++) rustle(i * 0.13, 0.05, 0.3, 1100); }
    else if (kind === 'drop') { rustle(0, 0.08, 0.35, 700); rustle(0.16, 0.06, 0.2, 800); }
    else if (kind === 'open') [587.3, 740, 880, 1174.7].forEach((f, i) => bell(f, i * 0.09, 0.09, 1.4));
    // Melodía propia en escala pentatónica japonesa.
    else if (kind === 'gift') { rustle(0, 0.6, 0.16); [[587.3, .35], [698.5, .7], [880, 1.05], [1174.7, 1.4], [1046.5, 2.1], [880, 2.45], [698.5, 2.8], [880, 3.5], [1174.7, 3.85], [1396.9, 4.2], [1174.7, 4.9]].forEach(([f, t]) => bell(f, t, 0.11, 2.6)); [293.7, 220, 261.6, 293.7].forEach((f, i) => bell(f, .35 + i * 1.4, 0.08, 3)); }
  } catch { /* sin audio */ }
}
export const buzz = (heavy) => { Haptics.impact({ style: heavy ? ImpactStyle.Medium : ImpactStyle.Light }).catch(() => {}); };

// Partículas en un canvas. kind: snow | petal. Devuelve { stop, burst }.
export function particles(host, { kind = 'snow', n = 70 } = {}) {
  const cv = document.createElement('canvas'); cv.className = 'fx'; host.appendChild(cv);
  const g = cv.getContext('2d'); let W, H, run = true, last = performance.now();
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const size = () => { W = host.clientWidth; H = host.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const R = Math.random, ps = [];
  const mk = (o = {}) => ({ k: kind, x: R() * W, y: R() * H, z: 0.4 + R() * 0.8, a: R() * 6.3, va: (R() - .5) * 2, vx: 0, vy: 0, ph: R() * 6.3, ...o });
  for (let i = 0; i < n; i++) ps.push(mk());
  const cols = ['#f7c3d2', '#fbdde6', '#f2a9bf'];
  function frame(t) {
    if (!run) return; const dt = Math.min((t - last) / 1000, .05); last = t; g.clearRect(0, 0, W, H);
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i]; const fall = p.k === 'snow' ? 34 : 52;
      p.vx *= 1 - 1.4 * dt; p.vy *= 1 - 1.4 * dt; p.a += p.va * dt;
      p.x += (p.vx + Math.sin(t / 1100 + p.ph) * 16 * p.z) * dt; p.y += (p.vy + fall * p.z) * dt;
      if (p.y > H + 12) { if (p.once) { ps.splice(i, 1); continue; } p.y = -12; p.x = R() * W; }
      if (p.k === 'snow') { g.globalAlpha = .35 + .45 * p.z / 1.2; g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, 2.2 * p.z, 0, 7); g.fill(); }
      else { g.globalAlpha = .95; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(p.z, p.z * (.55 + .45 * Math.abs(Math.sin(t / 700 + p.ph)))); g.fillStyle = p.c || cols[0]; g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-9, 3, -6, -8, -2, -8); g.lineTo(0, -5); g.lineTo(2, -8); g.bezierCurveTo(6, -8, 9, 3, 0, 9); g.fill(); g.restore(); }
    }
    g.globalAlpha = 1; requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { stop() { run = false; removeEventListener('resize', size); cv.remove(); },
    burst(x, y, m = 80) { for (let i = 0; i < m; i++) { const a = R() * 6.3, v = 60 + R() * 420; ps.push(mk({ k: 'petal', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, c: cols[i % 3], once: i % 3 !== 0, va: (R() - .5) * 6 })); } } };
}
