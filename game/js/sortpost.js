// Thirty years late, and nobody lives where it says. Four bags, four people, and a lot of gossip.
import { G, emit } from './state.js';
import { I } from './input.js';
import { hud } from './hud.js';
import { S } from './sfx.js';
import { clamp, damp, lerp } from './people.js';
import { P, noMap } from './kit.js';
import { board, box, disc, text, dots, INK, PAPER, GOLD, RED } from './board.js';

const sin = Math.sin, PI = Math.PI, HAND = 'Kalam, sans-serif';
const wrapT = (g, s, w) => { const o = []; let l = ''; for (const q of s.split(' ')) { const k = l ? l + ' ' + q : q; if (g.measureText(k).width > w && l) { o.push(l); l = q; } else l = k; } if (l) o.push(l); return o; };
// B: [{ nm, sub, col }], L: [{ no, who, was, now, to, why }]. o: { on(q, n), wrong(q), title }
export async function sortPost(m, BAGS, L, o = {}) {
  const Q = L.map(q => ({ ...q })), N = L.length, K = BAGS.length, mp = noMap(m), free = () => { P().locked = false; hud.stick = ''; mp(); }, pr = ['x', 'Into this bag']; m.un.push(free); P().locked = true; hud.stick = 'Choose a bag'; let at = 1, rx = 0, k = 0, fly = null, done = 0, wrong = 0, won = 0, note = '', nt = 0, bad = 0, streak = 0, best = 0, cx = 1; const fill = BAGS.map(() => 0), X = i => 350 + (i - (K - 1) / 2) * 164;
  const env = (g, q, s = 1) => { g.save(); g.scale(s, s); box(g, -190, -84, 380, 168, '#f1e2bd', 5, 4); g.strokeStyle = '#c8322b'; g.lineWidth = 6; g.setLineDash([16, 12]); g.strokeRect(-181, -75, 362, 150); g.setLineDash([]); box(g, 122, -66, 50, 58, RED, 3, 2); text(g, '₹', 147, -36, 28, PAPER, { f: 'sans-serif', w: 800 }); g.save(); g.translate(98, -30); g.rotate(-.24); g.strokeStyle = 'rgba(35,64,122,.75)'; g.lineWidth = 3.4; g.beginPath(); g.arc(0, 0, 25, 0, PI * 2); g.stroke(); text(g, '9 JUN', 0, -5, 13, 'rgba(35,64,122,.85)', { f: 'sans-serif', w: 800 }); text(g, '1996', 0, 9, 13, 'rgba(35,64,122,.85)', { f: 'sans-serif', w: 800 }); g.restore(); box(g, -172, -66, 62, 25, '#ffffff', 2.5, 2); text(g, 'R ' + q.no, -141, -53, 16, INK, { f: 'sans-serif', w: 800 }); text(g, q.who, -166, -8, 29, INK, { a: 'left', f: HAND, w: 700 }); text(g, q.was, -166, 24, 20, '#5b5168', { a: 'left', f: HAND, w: 700 }); text(g, 'Vilakku Island', -166, 50, 20, '#5b5168', { a: 'left', f: HAND, w: 700 }); g.restore(); };
  const B = board(m, 700, 460, (g, t, dt) => {
    box(g, 5, 5, 690, 450, '#7a5a44', 7, 14); dots(g, 9, 9, 682, 442, '#85644c', 11, 2.4); text(g, o.title || 'THIRTY YEARS LATE', 24, 34, 25, GOLD, { a: 'left', line: 7 }); text(g, `Sorted: ${done} of ${N}`, 676, 34, 21, PAPER, { a: 'right', line: 6 });
    cx = damp(cx, at, 14, dt); BAGS.forEach((b, i) => { const on = i === at && !fly, y = 372 - (on ? 6 + sin(t * 6) * 2 : 0); g.save(); g.translate(X(i), y); const f = fill[i]; g.beginPath(); g.moveTo(-62, -44); g.quadraticCurveTo(-74 - f, 20, -58, 56); g.lineTo(58, 56); g.quadraticCurveTo(74 + f, 20, 62, -44); g.closePath(); g.fillStyle = b.col; g.fill(); g.strokeStyle = on ? GOLD : INK; g.lineWidth = on ? 7 : 5; g.stroke(); if (on) { g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); } box(g, -66, -56, 132, 20, 'rgba(23,18,31,.55)', 4, 8); for (let q = 0; q < Math.min(4, f); q++) box(g, -46 + q * 24, -68 + (q % 2) * 4, 26, 20, '#f1e2bd', 2.5, 2); text(g, b.nm, 0, -8, 23, PAPER, { line: 6 }); text(g, b.sub, 0, 20, 16, PAPER, { f: HAND, w: 700, line: 4 }); text(g, String(f), 0, 43, 17, GOLD, { line: 4 }); g.restore(); });
    const q = Q[0]; if (fly) { fly.t += dt * 2.6; const f = clamp(fly.t); g.save(); g.translate(lerp(350, X(fly.to), f), lerp(140, 330, f) - sin(f * PI) * 60); g.rotate(f * 2.4 * (fly.to < K / 2 ? -1 : 1)); g.globalAlpha = f > .85 ? (1 - f) / .15 : 1; env(g, fly.q, 1 - f * .72); g.restore(); }
    else if (q && !won) { k = damp(k, 1, 9, dt); g.save(); g.translate(350 + (bad > 0 ? sin(bad * 50) * 9 : 0), lerp(-90, 146, k)); g.rotate((1 - k) * .3 + sin(t * 1.4) * .008); env(g, q); g.restore(); bad -= dt; g.font = `700 21px ${HAND}`; const S2 = wrapT(g, nt > 0 ? note : `“${q.now}”`, 590); box(g, 40, 244, 620, S2.length > 1 ? 62 : 38, nt > 0 ? '#ffd9cc' : '#fff8e2', 4, 10); S2.forEach((s, i) => text(g, s, 350, 264 + i * 25, 21, INK, { f: HAND, w: 700 })); }
    if (nt > 0) nt -= dt; if (won) text(g, 'EVERY LAST ONE!', 350, 180, 46, GOLD, { line: 10 }); else if (streak > 3) text(g, `${streak} in a row!`, 350, 58, 19, '#7dffa8', { line: 5 }); void disc;
  }, { u: 60 });
  m.board = { kind: 'sortpost', get q() { return fly ? null : Q[0]; }, get at() { return at; }, get won() { return won; } };
  const u = m.tick(dt => {
    if (G.cut) return; if (won) { won += dt; hud.extra = null; return; } hud.extra = fly || nt > 1.6 ? null : pr;
    if (Math.abs(I.mx) > .5) { if (rx <= 0) { at = clamp(at + Math.sign(I.mx), 0, K - 1); S.ui(); rx = .2; } rx -= dt; } else rx = 0;
    if (fly) { if (fly.t >= 1) { fill[fly.to]++; fly = null; k = 0; if (!Q.length) { won = .01; S.win(); emit('buzz', 220); } } if (I.act) I.act = false; return; }
    if (I.act) { I.act = false; const q = Q[0]; if (nt > 1.6) return; if (q.to === at) { Q.shift(); fly = { q, to: at, t: 0 }; done++; streak++; best = Math.max(best, streak); S.whoosh(.12); S.ok(); emit('buzz', 40); nt = 0; o.on?.(q, done); } else { wrong++; streak = 0; bad = .4; S.no(); emit('buzz', 110); note = q.why || 'Not there. Read it again'; nt = 2.6; o.wrong?.(q); } }
  });
  try { await m.until(() => won > 1.6); } finally { u(); B.close(); free(); hud.extra = null; m.board = null; }
  return { wrong, best };
}
