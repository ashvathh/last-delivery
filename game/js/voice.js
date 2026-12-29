// "WHAT? They cannot hear you in the balcony!" Breathe in, let it out, and stop before it becomes a fire drill.
import { G, emit } from './state.js';
import { I } from './input.js';
import { hud } from './hud.js';
import { S } from './sfx.js';
import { clamp, damp } from './people.js';
import { P, noMap } from './kit.js';
import { board, box, disc, text, dots, INK, PAPER, GOLD, RED } from './board.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI;
// T: [{ nm, lo, hi, sp, soft, loud, good }]. o: { say(text) }
export async function voice(m, T, o = {}) {
  const mp = noMap(m), free = () => { P().locked = false; hud.few = ''; mp(); }, pr = ['x', 'Hold to speak up, let go in the gold']; m.un.push(free); P().locked = true; hud.few = 'x'; let i = 0, v = 0, on = false, busy = 0, won = 0, tries = 0, shown = 0, lo = T[0].lo, hi = T[0].hi, tb = 0; const heard = T.map(() => 0), R = []; const seat = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) seat.push({ r, k, x: 250 + r * 26 + k * 44, y: 326 - r * 88 - k * 2, c: ['#d2342a', '#14a39a', '#e0218a', '#5fa8d3', '#f2c14e', '#6a1b9a'][(r * 5 + k * 7) % 6], w: (k * 37 + r * 11) % 10 / 10 });
  const B = board(m, 700, 430, (g, t, dt) => {
    box(g, 5, 5, 690, 420, '#5c1f2c', 7, 14); dots(g, 9, 9, 682, 412, '#6b2836', 11, 2.4); g.fillStyle = '#f7a516'; for (let q = 0; q < 23; q++) { g.beginPath(); g.arc(24 + q * 29.6, 13, 13, 0, PI); g.fill(); }
    // the floors, and who is asleep on them
    for (let r = 0; r < 3; r++) { const y = 348 - r * 88; box(g, 218 + r * 26, y, 460 - r * 26, 16, '#8a5a34', 4, 3); text(g, T[r].nm, 666, y - 66, 17, heard[r] > .5 ? '#7dffa8' : PAPER, { a: 'right', line: 5 }); }
    for (const q of seat) { const h = heard[q.r], up = h * (5 + 5 * Math.abs(sin(t * 7 + q.w * 6))); box(g, q.x - 15, q.y - 6, 30, 28, q.c, 3.4, 8); g.save(); g.translate(q.x, q.y - 20 - up); g.rotate(h > .5 ? 0 : .5 + q.w * .3); disc(g, 0, 0, 12, ['#8a5a3b', '#a8714a', '#6d4c35'][(q.k + q.r) % 3], 3.2); g.fillStyle = INK; g.beginPath(); g.arc(0, -3, 12, PI, 0); g.fill(); if (h > .5) { g.beginPath(); g.arc(-4, 1, 1.8, 0, 7); g.arc(4, 1, 1.8, 0, 7); g.fill(); } g.restore(); if (h < .5 && q.k % 4 === 1) text(g, 'z', q.x + 12 + sin(t * 2 + q.w * 9) * 3, q.y - 40 - (t * 10 + q.w * 20) % 14, 15, PAPER, { line: 4 }); }
    // him, on the step, with his hands folded
    box(g, 26, 348, 176, 60, '#6d3f2a', 5, 4); g.save(); g.translate(112, 348); box(g, -17, -42, 14, 42, '#f6f3ec', 4, 4); box(g, 3, -42, 14, 42, '#f6f3ec', 4, 4); box(g, -24, -108, 48, 72, '#7db3cc', 4.5, 12); disc(g, 0, -126, 20, '#a8714a', 4.5); g.fillStyle = '#c9ccd2'; g.beginPath(); g.arc(0, -130, 20, PI * 1.02, -.02); g.fill(); g.strokeStyle = INK; g.lineWidth = 3.4; g.beginPath(); g.arc(-8, -125, 6.5, 0, 7); g.moveTo(14.5, -125); g.arc(8, -125, 6.5, 0, 7); g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(2, -112, 5, 1.6 + v * 7, 0, 0, 7); g.fill(); g.restore();
    for (let q = R.length - 1; q >= 0; q--) { const e = R[q]; e.t += dt; if (e.t > 1) { R.splice(q, 1); continue; } if (e.t < 0) continue; g.strokeStyle = `rgba(255,243,214,${(1 - e.t) * .8})`; g.lineWidth = 3 + e.v * 6; g.beginPath(); g.arc(122, 236, 20 + e.t * (120 + e.v * 480), -1.1, .55); g.stroke(); }
    // how loud
    lo = damp(lo, T[Math.min(i, 2)].lo, 8, dt); hi = damp(hi, T[Math.min(i, 2)].hi, 8, dt); shown = damp(shown, v, 30, dt); box(g, 30, 62, 34, 262, PAPER, 5, 8); const Y = k => 320 - k * 254; g.fillStyle = GOLD; g.fillRect(33, Y(hi), 28, Y(lo) - Y(hi)); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(33, Y(hi), 28, Y(lo) - Y(hi)); g.fillStyle = shown > hi ? RED : shown > lo ? '#2f9e5b' : '#5fa8d3'; g.fillRect(41, Y(shown), 12, 320 - Y(shown)); g.beginPath(); g.moveTo(70, Y(shown)); g.lineTo(88, Y(shown) - 9); g.lineTo(88, Y(shown) + 9); g.closePath(); g.fillStyle = INK; g.fill();
    if (on || shown > .1) { const z = 24 + shown * 40; g.save(); g.translate(176 + cos(t * 40) * shown * 3, 176); g.rotate(-.12); text(g, 'I AM SORRY', 0, 0, Math.min(z, 46), PAPER, { line: 9 }); g.restore(); }
  }, { u: 58 });
  m.board = { kind: 'voice', get v() { return v; }, get lo() { return T[Math.min(i, 2)].lo; }, get hi() { return T[Math.min(i, 2)].hi; }, get busy() { return busy || won; } };
  let rg = 0; const u = m.tick(dt => {
    if (G.cut) return; if (won) { won += dt; hud.extra = null; v = Math.max(0, v - dt * 2); return; } heard.forEach((h, q) => { if (h > 0 && h < 1) heard[q] = Math.min(1, h + dt * 3); }); if (busy) { hud.extra = null; v = Math.max(0, v - dt * 2.4); return; } hud.extra = pr; const h = I.actHold;
    if (h) { on = true; tb += dt; v = clamp(v + dt * T[i].sp * (.45 + v * 1.1)); rg -= dt; if (rg <= 0) { rg = .16; R.push({ t: 0, v }); S.tick(); } }
    else if (on) {
      on = false; const q = T[i], ok = v >= q.lo && v <= q.hi; busy = 1; emit('buzz', ok ? 120 : 50); if (ok) { heard[i] = .01; S.ok(); for (let k = 0; k < 4; k++) R.push({ t: -k * .1, v }); } else { tries++; S.no(); if (v > q.hi) G.cam.add(.3); }
      (async () => { try { await o.say?.(ok ? q.good : v > q.hi ? q.loud : q.soft, ok); } catch { } busy = 0; if (ok) { i++; if (i >= T.length) { won = .01; S.win(); } } })();
    } else v = Math.max(0, v - dt * 1.6);
  }); void tb;
  try { await m.until(() => won > 1); } finally { u(); B.close(); free(); hud.extra = null; m.board = null; }
  return { tries };
}
