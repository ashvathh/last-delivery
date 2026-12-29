// Writing a name. One stroke at a time, in the direction that the stroke wants to go.
import { G, emit } from './state.js';
import { I } from './input.js';
import { hud } from './hud.js';
import { S } from './sfx.js';
import { clamp, damp, lerp } from './people.js';
import { P, noMap } from './kit.js';
import { board, box, disc, text, dots, INK, PAPER, GOLD, RED } from './board.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, HAND = 'Kalam, sans-serif';
const arc = (cx, cy, rx, ry, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [cx + cos(t) * rx, cy + sin(t) * ry]; });
// every letter in a box: 0..1 across, 0..1 down. w: how wide it is
const ABC = {
  V: { w: .9, s: [[[0, 0], [.45, 1]], [[.45, 1], [.9, 0]]] }, E: { w: .72, s: [[[0, 0], [0, 1]], [[0, 0], [.72, 0]], [[0, .5], [.6, .5]], [[0, 1], [.72, 1]]] }, T: { w: .84, s: [[[0, 0], [.84, 0]], [[.42, 0], [.42, 1]]] },
  R: { w: .74, s: [[[0, 0], [0, 1]], [[0, 0], [.4, 0], ...arc(.4, .25, .32, .25, -PI / 2, PI / 2, 9), [0, .5]], [[.32, .5], [.74, 1]]] }, I: { w: .12, s: [[[.06, 0], [.06, 1]]] },
  C: { w: .8, s: [arc(.5, .5, .5, .5, -PI * .28, -PI * 1.72, 18)] }, H: { w: .78, s: [[[0, 0], [0, 1]], [[0, .5], [.78, .5]], [[.78, 0], [.78, 1]]] }, L: { w: .66, s: [[[0, 0], [0, 1], [.66, 1]]] }, A: { w: .9, s: [[[.45, 0], [0, 1]], [[.45, 0], [.9, 1]], [[.18, .62], [.72, .62]]] }, M: { w: 1, s: [[[0, 1], [0, 0], [.5, .62], [1, 0], [1, 1]]] },
};
// o: { title, line, speed, gate() how many strokes are allowed so far, on(i, n), shaky, foot(g, t) }
export async function pen(m, word, o = {}) {
  const W = 760, HH = 400, hgt = 132, gapp = 34; let x = 0; const st = []; for (const c of word.toUpperCase()) { const L = ABC[c]; for (const q of L.s) st.push(q.map(([a, b]) => [x + a * hgt, b * hgt])); x += L.w * hgt + gapp; } const wid = x - gapp, k = Math.min(1, 640 / wid), ox = (W - wid * k) / 2, oy = 150 + (1 - k) * 40;
  const T = st.map(q => { const p = q.map(([a, b]) => [ox + a * k, oy + b * k]), l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, l, len: l.at(-1) }; });
  const at = (q, s) => { s = clamp(s, 0, q.len); let i = 1; while (i < q.l.length - 1 && q.l[i] < s) i++; const f = (s - q.l[i - 1]) / Math.max(.001, q.l[i] - q.l[i - 1]), a = q.p[i - 1], b = q.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), dx: (b[0] - a[0]) / L, dy: (b[1] - a[1]) / L }; };
  const mp = noMap(m), free = () => { P().locked = false; hud.stick = ''; mp(); }; m.un.push(free); P().locked = true; hud.stick = 'Write'; let i = 0, s = 0, lift = .4, won = 0, wob = 0, tick = 0; const N = T.length, px = { x: T[0].p[0][0], y: T[0].p[0][1] - 60 }, open = () => !o.gate || i < o.gate(); const ink = T.map(() => []);
  const B = board(m, W, HH, (g, t) => {
    box(g, 5, 5, W - 10, HH - 10, '#fff8e2', 7, 10); g.strokeStyle = '#cfe0ea'; g.lineWidth = 2; for (let y = 90; y < HH - 20; y += 30) { g.beginPath(); g.moveTo(12, y); g.lineTo(W - 12, y); g.stroke(); } g.strokeStyle = 'rgba(210,50,42,.5)'; g.beginPath(); g.moveTo(46, 10); g.lineTo(46, HH - 10); g.stroke();
    text(g, o.title || 'Sign here', 66, 44, 25, '#5b5168', { a: 'left', f: HAND, w: 700 }); if (o.line) text(g, o.line, 66, 78, 19, '#7b7188', { a: 'left', f: HAND, w: 700 }); g.strokeStyle = INK; g.lineWidth = 3; g.setLineDash([3, 7]); g.beginPath(); g.moveTo(60, oy + hgt * k + 26); g.lineTo(W - 40, oy + hgt * k + 26); g.stroke(); g.setLineDash([]);
    // the way that it wants to go
    T.forEach((q, j) => { if (j < i) return; g.strokeStyle = j === i ? 'rgba(247,165,22,.65)' : 'rgba(120,110,140,.2)'; g.lineWidth = j === i ? 17 : 13; g.beginPath(); q.p.forEach((p, n) => n ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); });
    T.forEach((q, j) => { if (j > i) return; const L = ink[j]; if (L.length < 2) return; g.strokeStyle = '#23407a'; for (let n = 1; n < L.length; n++) { g.lineWidth = L[n][2]; g.beginPath(); g.moveTo(L[n - 1][0], L[n - 1][1]); g.lineTo(L[n][0], L[n][1]); g.stroke(); } });
    if (!won) { const q = at(T[i], s); if (lift <= 0 && open()) { const a = Math.atan2(q.dy, q.dx), r = 40 + sin(t * 7) * 5; g.save(); g.translate(q.x + cos(a) * r, q.y + sin(a) * r); g.rotate(a); g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(15, 0); g.lineTo(-9, -13); g.lineTo(-3, 0); g.lineTo(-9, 13); g.closePath(); g.fill(); g.stroke(); g.restore(); disc(g, q.x, q.y, 9, GOLD, 4); } }
    g.save(); g.translate(px.x + sin(t * 60) * wob, px.y - (lift > 0 || won ? 26 : 0)); g.rotate(.62); g.fillStyle = '#d2342a'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(-8, -122, 16, 96, 5); g.fill(); g.stroke(); g.fillStyle = GOLD; g.beginPath(); g.rect(-8, -40, 16, 14); g.fill(); g.stroke(); g.fillStyle = '#c9ccd2'; g.beginPath(); g.moveTo(-8, -26); g.lineTo(8, -26); g.lineTo(0, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); o.foot?.(g, t, i, N);
  }, { u: 62 });
  m.board = { kind: 'pen', get dir() { if (won || lift > 0 || !open()) return null; const q = at(T[i], s + 4); return [q.dx, -q.dy]; }, get i() { return i; } };
  const u = m.tick(dt => {
    if (G.cut) return; if (won) { won += dt; return; } wob = damp(wob, 0, 6, dt); const q = at(T[i], s); px.x = damp(px.x, q.x, lift > 0 ? 9 : 40, dt); px.y = damp(px.y, q.y, lift > 0 ? 9 : 40, dt); if (!open()) return; if (lift > 0) { lift -= dt; return; } if (I.act) I.act = false;
    const L = Math.hypot(I.mx, I.my); if (L < .35) return; const n = at(T[i], s + 5), d = (I.mx * n.dx - I.my * n.dy) / L; if (d < .42) { wob = 2; return; } const v = (o.speed || 210) * k * Math.min(1, L) * (.35 + .65 * d) * (n.dx * q.dx + n.dy * q.dy < .5 ? .5 : 1); s += v * dt; const w = o.shaky || 0; ink[i].push([at(T[i], s).x + sin(s * .31) * w, at(T[i], s).y + cos(s * .23) * w, 9 + sin(s * .05 + i) * 2.4]); tick -= dt; if (tick < 0) { tick = .09; S.tick(); }
    if (s >= T[i].len - .5) { S.ui(1); emit('buzz', 45); i++; s = 0; lift = .22; o.on?.(i, N); if (i >= N) { i = N - 1; won = .01; ink[i].push([T[i].p.at(-1)[0], T[i].p.at(-1)[1], 10]); S.stamp(); emit('buzz', 160); } }
  });
  try { await m.until(() => won > (o.hold ?? 1.6)); } finally { u(); B.close(); free(); m.board = null; } void PAPER; void RED; void dots;
}
export const strokes = w => [...w.toUpperCase()].reduce((n, c) => n + ABC[c].s.length, 0);
