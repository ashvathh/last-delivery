// Two old men, two lists of complaints. Read them side by side and it turns out to be one list.
import { G, emit } from './state.js';
import { I } from './input.js';
import { hud } from './hud.js';
import { S } from './sfx.js';
import { clamp, damp } from './people.js';
import { P, noMap } from './kit.js';
import { board, box, disc, text, dots, INK, PAPER, GOLD, RED } from './board.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, HAND = 'Kalam, sans-serif', SK = 17;
const wrapT = (g, s, w) => { const o = []; let l = ''; for (const q of s.split(' ')) { const k = l ? l + ' ' + q : q; if (g.measureText(k).width > w && l) { o.push(l); l = q; } else l = k; } if (l) o.push(l); return o; };
// L: [{ a, b }] in pairs. order: how the right-hand list is shuffled. o: { a, b: names, on(i, n), wrong(i, j) }
export async function pairs(m, L, order, o = {}) {
  const N = L.length, mp = noMap(m), free = () => { P().locked = false; hud.stick = ''; mp(); }, px = ['x', 'This one'], pb = ['x', 'It is the same day'], pc = ['b', 'Go back']; m.un.push(free); P().locked = true; hud.stick = 'Choose a complaint';
  const got = L.map(() => 0); let side = 0, ai = 0, bi = 0, ry = 0, bad = 0, won = 0, wrong = 0, n = 0; const next = (list, k, d) => { for (let q = 1; q <= N; q++) { const j = (k + d * q + N * 9) % N; if (!got[list(j)]) return j; } return k; }, idA = j => j, idB = j => order[j];
  const B = board(m, 780, 500, (g, t, dt) => {
    box(g, 5, 5, 770, 490, '#4a6f8a', 7, 14); dots(g, 9, 9, 762, 482, '#547b97', 11, 2.4); text(g, o.a || 'THE ELDER', 198, 34, 25, '#ffb4a8', { line: 7 }); text(g, o.b || 'THE YOUNGER', 582, 34, 25, '#a8d4ff', { line: 7 });
    // the chalk line goes, a bit at a time
    g.save(); g.setLineDash([9, 7]); g.strokeStyle = `rgba(255,255,255,${.9 - .8 * n / N})`; g.lineWidth = 6; g.beginPath(); g.moveTo(390 + sin(t * 30) * (bad > 0 ? 3 : 0), 58); g.lineTo(390, 58 + 424 * (1 - n / N * .55)); g.stroke(); g.restore(); bad -= dt;
    const card = (x, j, id, s, on, held) => {
      const y = 60 + j * 71, k = got[id]; if (k > 0 && k < 1) got[id] = Math.min(1, k + dt * 1.8); const sh = bad > 0 && (on || held) ? sin(bad * 55) * 6 : 0, w = 352; g.save(); g.translate(x + sh, y); const c = k ? '#d8f0df' : held ? GOLD : on ? '#ffe9a8' : '#fff8e2'; box(g, 0, 0, w, 62, c, on || held ? 6 : 3.6, 8); if (on && !held) { g.strokeStyle = GOLD; g.lineWidth = 3; g.strokeRect(-5 - sin(t * 7), -5 - sin(t * 7), w + 10 + sin(t * 7) * 2, 72 + sin(t * 7) * 2); }
      g.font = `700 ${SK}px ${HAND}`; const q = wrapT(g, s, w - 24); q.forEach((r, i) => text(g, r, 12, 32 + (i - (q.length - 1) / 2) * 20, SK, k ? '#1f7a3f' : INK, { a: 'left', f: HAND, w: 700 })); g.restore();
    };
    for (let j = 0; j < N; j++) card(20, j, j, L[j].a, !won && side === 0 && ai === j, side === 1 && ai === j); for (let j = 0; j < N; j++) card(408, j, order[j], L[order[j]].b, side === 1 && bi === j, 0);
    for (let j = 0; j < N; j++) { const k = got[order[j]]; if (!k) continue; const y0 = 91 + order[j] * 71, y1 = 91 + j * 71; g.strokeStyle = INK; g.lineWidth = 8; const e = clamp(k * 1.2); g.beginPath(); g.moveTo(372, y0); g.lineTo(372 + 36 * e, y0 + (y1 - y0) * e); g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke(); disc(g, 372, y0, 6, GOLD, 3); if (e >= 1) disc(g, 408, y1, 6, GOLD, 3); }
  }, { u: 64 }); B.e.style.top = '46%';
  let busy = 0; m.board = { kind: 'pairs', get side() { return side; }, get a() { return ai; }, get b() { return bi; }, get want() { return side ? order.indexOf(ai) : ai; }, get busy() { return busy || won; } };
  const u = m.tick(dt => {
    if (G.cut) return; if (won) { won += dt; hud.extra = hud.extra2 = null; return; } if (busy) { hud.extra = hud.extra2 = null; busy = Math.max(0, busy - dt); return; } hud.extra = side ? pb : px; hud.extra2 = side ? pc : null;
    if (Math.abs(I.my) > .5) { if (ry <= 0) { const d = -Math.sign(I.my); if (side) bi = next(idB, bi, d); else ai = next(idA, ai, d); S.ui(); ry = .21; } ry -= dt; } else ry = 0;
    if (side && (I.press.has('b') || I.mx < -.7)) { side = 0; S.ui(); return; }
    if (I.act) {
      I.act = false; if (!side) { side = 1; if (got[order[bi]]) bi = next(idB, bi, 1); S.pick(); hud.stick = 'Now the other list'; return; }
      if (order[bi] === ai) { got[ai] = .01; n++; S.ok(); S.stamp(); emit('buzz', 110); side = 0; hud.stick = 'Choose a complaint'; busy = .5; const w = ai; if (n < N) ai = next(idA, ai, 1); else { won = .01; S.win(); } o.on?.(w, n); } else { wrong++; bad = .4; S.no(); emit('buzz', 60); o.wrong?.(ai, order[bi]); }
    }
  });
  try { await m.until(() => won > 2.4); } finally { u(); B.close(); free(); hud.extra = hud.extra2 = null; m.board = null; } void cos; void PI; void PAPER; void RED; void damp;
  return { wrong };
}
// They will not count together. Somebody has to say NOW.
export async function heave(m, o = {}) {
  const N = o.n || 3, F = o.f || [[1.5, 2.1], [1.9, 2.7], [2.3, 3.4]], mp = noMap(m), free = () => { P().locked = false; hud.few = ''; mp(); }, pr = ['x', 'NOW!']; m.un.push(free); P().locked = true; hud.few = 'x'; let i = 0, t = 0, cool = .8, miss = 0, won = 0, fl = 0, fc = GOLD, push = 0; const TOL = .33 + (m.fails || 0) * .06; const v = k => sin(t * F[Math.min(i, N - 1)][k] + k * 1.9);
  const B = board(m, 620, 210, (g, tt, dt) => {
    fl -= dt; push = damp(push, 0, 5, dt); box(g, 5, 5, 610, 200, '#4a6f8a', 7, 14); dots(g, 9, 9, 602, 192, '#547b97', 11, 2.4); for (let q = 0; q < N; q++) disc(g, 310 + (q - (N - 1) / 2) * 30, 182, 9, q < i ? GOLD : '#35536a', 4);
    for (const k of [0, 1]) { const x = k ? 460 : 160, a = v(k), ok = Math.abs(a) < TOL; g.save(); g.translate(x, 150); g.fillStyle = '#35536a'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 112, PI * 1.12, PI * 1.88); g.lineTo(0, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = ok ? '#7dffa8' : '#2f9e5b'; g.beginPath(); g.arc(0, 0, 108, -PI / 2 - TOL * 1.15, -PI / 2 + TOL * 1.15); g.lineTo(0, 0); g.closePath(); g.fill(); g.stroke(); g.rotate(a * 1.15); g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -98 - push * 12); g.stroke(); g.strokeStyle = k ? '#3a86ff' : '#d2342a'; g.lineWidth = 8; g.stroke(); g.restore(); disc(g, x, 150, 13, PAPER, 5); text(g, k ? 'THE YOUNGER' : 'THE ELDER', x, 24, 19, PAPER, { line: 6 }); }
    if (fl > 0) text(g, fc === GOLD ? 'HEAVE!' : 'NOT TOGETHER!', 310, 92, fc === GOLD ? 40 : 28, fc, { line: 9 });
  }, { u: 52, at: 'low' });
  m.board = { kind: 'heave', get ok() { return cool <= 0 && !won && Math.abs(v(0)) < TOL * .8 && Math.abs(v(1)) < TOL * .8; } };
  const u = m.tick(dt => {
    if (G.cut) return; if (won) { won += dt; hud.extra = null; return; } t += dt; cool -= dt; hud.extra = cool > 0 ? null : pr;
    if (I.act) { I.act = false; if (cool > 0) return; const ok = Math.abs(v(0)) < TOL && Math.abs(v(1)) < TOL; fl = .8; fc = ok ? GOLD : '#ffb4a8'; if (ok) { i++; push = 1; S.rumble(.5); S.ok(); G.cam.add(.4); emit('buzz', 180); cool = 1.1; o.on?.(i); if (i >= N) { won = .01; S.win(); } } else { miss++; S.no(); emit('buzz', 50); cool = .5; o.miss?.(miss, Math.abs(v(0)) < TOL ? 1 : 0); } }
  });
  try { await m.until(() => won > 1.6); } finally { u(); B.close(); free(); hud.extra = null; m.board = null; }
  return { miss };
}
