// A stethoscope, somebody else's hands, and the oldest rhythm there is.
import { G, emit, rr } from './state.js';
import { I } from './input.js';
import { hud } from './hud.js';
import { S } from './sfx.js';
import { clamp, damp } from './people.js';
import { P, noMap, hyp } from './kit.js';
import { board, box, disc, text, dots, INK, PAPER, GOLD, RED } from './board.js';

const sin = Math.sin, PI = Math.PI, TX = 'Kalam, sans-serif';
// L: { name, bpm, skip: every nth beat goes missing, at: [x, y] on the chest, skin, shirt, small, need, say }
export async function listen(m, L) {
  const mp = noMap(m), free = () => { P().locked = false; hud.stick = ''; mp(); }, pr = ['x', 'Tap with the heart']; m.un.push(free); P().locked = true; hud.stick = 'Move the stethoscope';
  let x = 350, y = 330, st = 'find', t = 0, near = 0, lock = 0, bt = 0, n = 0, good = 0, miss = 0, last = -9, flash = 0, bad = 0, done = 0, two = 0, tap = 0; const T = 60 / L.bpm, need = L.need || 8, hist = [], s = L.small ? .74 : 1, C = [350, 214], [hx, hy] = [C[0] + L.at[0] * s, C[1] + L.at[1] * s];
  const beatAt = k => k * T, gone = k => L.skip && k % L.skip === L.skip - 1;
  const B = board(m, 700, 440, (g, tt, dt) => {
    box(g, 5, 5, 690, 430, '#23405a', 7, 14); dots(g, 9, 9, 682, 422, '#2b4c69', 11, 2.4);
    // the patient, from the collar to the blanket
    g.save(); g.translate(C[0], C[1]); g.scale(s, s); const br = 1 + sin(tt * (L.small ? 3.4 : 2.2)) * .012; g.scale(br, 1); g.beginPath(); g.moveTo(-58, -150); g.quadraticCurveTo(-60, -118, -150, -100); g.quadraticCurveTo(-196, -84, -204, 0); g.lineTo(-196, 190); g.lineTo(196, 190); g.lineTo(204, 0); g.quadraticCurveTo(196, -84, 150, -100); g.quadraticCurveTo(60, -118, 58, -150); g.closePath(); g.fillStyle = L.skin || '#a8693f'; g.fill(); g.strokeStyle = INK; g.lineWidth = 7 / s; g.stroke();
    g.strokeStyle = 'rgba(23,18,31,.35)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-12, -92); g.quadraticCurveTo(-70, -104, -128, -84); g.moveTo(12, -92); g.quadraticCurveTo(70, -104, 128, -84); g.moveTo(0, -60); g.lineTo(0, 60); for (let i = 0; i < 3; i++) { g.moveTo(-104, 70 + i * 26); g.quadraticCurveTo(-60, 52 + i * 26, -22, 66 + i * 26); g.moveTo(104, 70 + i * 26); g.quadraticCurveTo(60, 52 + i * 26, 22, 66 + i * 26); } g.stroke();
    g.fillStyle = L.shirt || '#e07a3f'; g.beginPath(); g.moveTo(-150, -101); g.quadraticCurveTo(-196, -84, -204, 0); g.lineTo(-196, 190); g.lineTo(-128, 190); g.quadraticCurveTo(-140, 20, -92, -110); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(150, -101); g.quadraticCurveTo(196, -84, 204, 0); g.lineTo(196, 190); g.lineTo(128, 190); g.quadraticCurveTo(140, 20, 92, -110); g.closePath(); g.fill(); g.stroke(); g.restore();
    // the tube, the disc, and what comes up it
    if (flash > 0) { const r = 34 + (1 - flash) * 70 * near; g.globalAlpha = flash * near; g.strokeStyle = '#ffd6d6'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.stroke(); g.globalAlpha = 1; }
    g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y + 110, 560, 460, 640, 440); g.stroke(); g.strokeStyle = '#2f9e5b'; g.lineWidth = 7; g.stroke(); disc(g, x, y, 25 + flash * near * 6, '#c9cfdb', 5); disc(g, x, y, 14, '#8d99ae', 3);
    text(g, L.name.toUpperCase(), 350, 34, 26, GOLD, { line: 7 });
    // a strip of paper: what the heart does, and what your finger did
    box(g, 60, 382, 580, 44, PAPER, 5, 8); g.save(); g.beginPath(); g.rect(64, 386, 572, 36); g.clip(); g.strokeStyle = '#d9c79a'; g.lineWidth = 1.5; g.beginPath(); for (let q = 0; q < 30; q++) { const X = 64 + ((q * 24 - t * 130) % 600 + 600) % 600; g.moveTo(X, 386); g.lineTo(X, 422); } g.stroke();
    if (st === 'count') { const X = v => 420 + (v - t) * 130; g.strokeStyle = RED; g.lineWidth = 4; g.beginPath(); g.moveTo(60, 406); const k0 = Math.floor((t - 3) / T), k1 = Math.ceil((t + 1.9) / T); for (let k = Math.max(0, k0); k <= k1; k++) { const q = X(beatAt(k) + bt); if (gone(k)) { g.lineTo(q, 406); continue; } g.lineTo(q - 9, 406); g.lineTo(q - 4, 389); g.lineTo(q + 3, 421); g.lineTo(q + 8, 406); } g.lineTo(640, 406); g.stroke(); g.fillStyle = 'rgba(243,230,200,.86)'; g.fillRect(424, 386, 214, 36); for (const h of hist) disc(g, X(h.t), 416, 5, h.ok ? '#2f9e5b' : '#8d99ae', 2); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(421, 384); g.lineTo(421, 424); g.stroke(); }
    g.restore();
    const msg = done ? L.done || 'THAT WILL DO' : st === 'find' ? near > .75 ? 'Hold it there…' : near > .3 ? 'Warmer…' : 'Listen for it' : bad > 0 ? 'Listen first. Then tap' : `${good} of ${need}`; text(g, msg, 530, 406, 20, INK, { w: 800, f: '"Baloo 2", sans-serif' }); void dt; void TX;
  }, { u: 60 });
  m.board = { kind: 'heart', get st() { return st; }, get at() { return [x, y]; }, goal: [hx, hy], get wait() { const k = Math.ceil((t - bt) / T); let q = k; while (gone(q)) q++; return beatAt(q) + bt - t; }, get done() { return done; } };
  const u = m.tick(dt => {
    if (G.cut) return; t += dt; flash = Math.max(0, flash - dt * 4.5); bad -= dt; tap -= dt; const d = hyp(x - hx, y - hy); near = damp(near, clamp(1 - (d - 12) / 150), 10, dt);
    if (done) { done += dt; hud.extra = null; }
    // the beat goes on whether anybody is listening or not
    const k = Math.floor((t - bt) / T); if (k !== n) { n = k; if (!gone(k)) { flash = 1; S.lub(.05 + near * near * .42); two = T * .32; if (near > .5) emit('buzz', 26 + near * 30); } } if (two > 0) { two -= dt; if (two <= 0) S.lub((.05 + near * near * .42) * .7, 1); }
    if (st === 'find') { hud.extra = null; x = clamp(x + I.mx * 210 * dt, 180, 520); y = clamp(y - I.my * 210 * dt, 90, 350); lock = near > .8 && Math.hypot(I.mx, I.my) < .3 ? lock + dt : 0; if (lock > .7) { st = 'count'; hud.stick = 'Hold still, and listen'; S.ok(); x = hx; y = hy; } }
    else if (!done) {
      hud.extra = pr; x = damp(x, hx, 8, dt); y = damp(y, hy, 8, dt);
      if (I.act) { I.act = false; const kk = Math.round((t - bt) / T), e = Math.abs(t - bt - beatAt(kk)), ok = e < Math.min(.17, T * .34) && !gone(kk) && kk !== last; hist.push({ t, ok }); if (hist.length > 24) hist.shift(); if (ok) { last = kk; good++; S.tick(); emit('buzz', 18); if (good >= need) { done = .01; S.ok(); } } else if (tap <= 0) { miss++; bad = 1; good = Math.max(0, good - 1); S.no(); } tap = .12; }
    }
  });
  void rr;
  try { await m.until(() => done > .9); } finally { u(); B.close(); free(); hud.extra = null; m.board = null; }
  return { miss };
}
