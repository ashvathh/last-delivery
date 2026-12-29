// A wall is only as good as its holes. Eleven streets brought the wrong things, and every one of them is the right shape.
import { G, emit } from './state.js';
import { I } from './input.js';
import { hud, toast } from './hud.js';
import { S } from './sfx.js';
import { clamp, damp } from './people.js';
import { P, noMap } from './kit.js';
import { board, box, disc, text, dots, INK, PAPER, GOLD, RED } from './board.js';

const sin = Math.sin, PI = Math.PI;
const path = (g, f, fill, lw = 4) => { g.beginPath(); f(g); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } };
// each one draws its outline, and then its face
const OUT = {
  door: g => g.rect(-21, -40, 42, 80), sign: g => { g.rect(-62, -11, 124, 24); g.rect(-50, -17, 7, 7); g.rect(43, -17, 7, 7); }, bed: g => g.roundRect(-52, -17, 104, 36, 13), rug: g => { g.roundRect(-46, -11, 92, 22, 11); }, tv: g => { g.rect(-25, -18, 50, 40); g.moveTo(-14, -34); g.lineTo(0, -18); g.lineTo(13, -36); g.lineTo(3, -18); g.lineTo(-3, -18); g.closePath(); },
  pot: g => { g.arc(0, 2, 24, 0, PI * 2); g.rect(20, -6, 26, 11); g.rect(-6, -32, 12, 11); }, clock: g => { g.arc(0, 0, 23, 0, PI * 2); g.rect(-20, 19, 9, 11); g.rect(11, 19, 9, 11); }, shoe: g => { g.moveTo(-26, -16); g.lineTo(-6, -16); g.quadraticCurveTo(4, -2, 20, 0); g.quadraticCurveTo(31, 3, 30, 14); g.lineTo(-26, 14); g.closePath(); },
};
const FACE = {
  door: g => { path(g, OUT.door, '#8a5a34'); for (const y of [-32, 4]) box(g, -14, y, 28, 28, '#a06c40', 2.5); disc(g, 14, 2, 3, GOLD, 2); g.strokeStyle = PAPER; g.lineWidth = 1.6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-20, 30 - i * 9); g.lineTo(-15, 30 - i * 9); g.stroke(); } },
  sign: g => { path(g, OUT.sign, RED); text(g, 'UDAN', -4, 1, 20, PAPER); }, bed: g => { path(g, OUT.bed, '#5fa8d3'); g.strokeStyle = '#d9ecf5'; g.lineWidth = 3; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(i * 19, -13); g.lineTo(i * 19, 15); g.stroke(); } }, rug: g => { path(g, OUT.rug, '#c8322b'); for (const x of [-30, -12, 6, 24]) { g.fillStyle = GOLD; g.fillRect(x, -9, 5, 18); } disc(g, 38, 0, 6, '#8d241e', 2.5); },
  tv: g => { path(g, OUT.tv, '#4f7cac'); box(g, -19, -12, 30, 28, '#d8f0ea', 2.5, 5); disc(g, 18, -5, 3, PAPER, 1.5); disc(g, 18, 6, 3, PAPER, 1.5); }, pot: g => { path(g, OUT.pot, '#aeb6c2'); disc(g, 0, 2, 15, '#c9cfdb', 2.5); }, clock: g => { path(g, OUT.clock, '#f2c14e'); disc(g, 0, 0, 17, PAPER, 2.5); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -11); g.lineTo(0, 0); g.lineTo(8, 5); g.stroke(); }, shoe: g => { path(g, OUT.shoe, '#23232b'); g.strokeStyle = '#8d99ae'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-8, -10); g.lineTo(2, -4); g.stroke(); g.fillStyle = '#5b3a29'; g.fillRect(-26, 11, 56, 4); },
};
export const HOLES = [['tv', 118, 112], ['bed', 306, 214], ['door', 520, 160], ['pot', 214, 176], ['rug', 424, 96], ['clock', 610, 236], ['sign', 304, 106], ['shoe', 408, 240]];
// L: holes in the order they give way: [kind, x, y]. o: { at: seconds between, names: { kind: 'text' }, on(kind, n), last: kind that is only offered at the end, soak }
export async function plug(m, L, o = {}) {
  const mp = noMap(m), free = () => { P().locked = false; hud.stick = ''; mp(); }; m.un.push(free); P().locked = true;
  const H = L.map(([k, x, y], i) => ({ k, x, y, i, open: 0, t: 0, shut: 0, pop: 0, d: i * (o.at || 6.5) + 1.2 })), all = L.map(q => q[0]), order = all.map((k, i) => [k, (i * 5 + 3) % all.length]).sort((a, b) => a[1] - b[1]).map(q => q[0]), IT = order.map(k => ({ k, used: 0 }));
  let at = 0, sel = null, h = 0, water = .04, t = 0, rx = 0, won = 0, shut = 0, msg = '', mt = 0, held = 0; const pr = ['x', 'Take it'], pp = ['x', 'Push it in'], pb = ['b', 'Something else'], list = () => IT.filter(q => !q.used && (q.k !== o.last || shut >= L.length - 1)), openH = () => H.filter(q => q.open && !q.shut);
  hud.stick = 'Choose what fits'; const slot = (i, n) => 350 + (i - (n - 1) / 2) * 92;
  const B = board(m, 700, 460, (g, tt, dt) => {
    box(g, 5, 5, 690, 450, '#2b3a55', 7, 14); g.save(); g.beginPath(); g.roundRect(9, 9, 682, 442, 10); g.clip();
    // the sacks
    for (let r = 0; r < 9; r++) for (let c = -1; c < 11; c++) { const x = c * 70 + (r % 2 ? 35 : 0) + 6, y = 60 + r * 28; g.fillStyle = ['#c9b184', '#bfa676', '#d2bd92'][(r * 3 + c * 5 + 9) % 3]; g.beginPath(); g.roundRect(x, y, 67, 26, 9); g.fill(); g.strokeStyle = '#6b5836'; g.lineWidth = 2.5; g.stroke(); }
    for (const q of H) { if (!q.open) { if (q.w > 0) { g.globalAlpha = .4 + .3 * sin(tt * 20); disc(g, q.x, q.y, 14, '#4a90a4', 0); g.globalAlpha = 1; } continue; } g.save(); g.translate(q.x, q.y); const s = 1.06; g.scale(s, s);
      if (!q.shut) { const on = sel && openH()[h] === q; path(g, OUT[q.k], '#123c4a', on ? 7 : 4); if (on) { g.strokeStyle = GOLD; g.lineWidth = 4 + sin(tt * 9) * 1.5; g.beginPath(); OUT[q.k](g); g.stroke(); } g.restore(); g.fillStyle = 'rgba(95,190,205,.8)'; const w = 13 + sin(tt * 17 + q.i) * 3; g.beginPath(); g.moveTo(q.x - 6, q.y); g.quadraticCurveTo(q.x - 2, q.y + 40, q.x - w * 1.7, 330); g.lineTo(q.x + w * 1.7, 330); g.quadraticCurveTo(q.x + 14, q.y + 30, q.x + 7, q.y); g.closePath(); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) disc(g, q.x + sin(tt * 13 + i * 2.1 + q.i) * w * 1.8, 312 + sin(tt * 19 + i) * 9, 4.5, '#fff', 0); }
      else { const k = 1 + q.pop * .35; g.scale(k, k); FACE[q.k](g); g.restore(); q.pop = Math.max(0, q.pop - dt * 3); } }
    // what has come through
    const wy = 344 - water * 130; g.fillStyle = 'rgba(58,150,165,.72)'; g.beginPath(); g.moveTo(0, wy); for (let x = 0; x <= 700; x += 35) g.lineTo(x, wy + sin(x * .03 + tt * 2.4) * 4); g.lineTo(700, 344); g.lineTo(0, 344); g.closePath(); g.fill(); g.strokeStyle = '#dff6f5'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= 700; x += 35) g.lineTo(x, wy + sin(x * .03 + tt * 2.4) * 4); g.stroke();
    g.fillStyle = '#4a3a2c'; g.fillRect(0, 344, 700, 116); dots(g, 0, 344, 700, 116, '#54422f', 11, 2.2); g.restore();
    const Q = list(); Q.forEach((q, i) => { const x = slot(i, Q.length), on = i === at, big = Math.max(...{ door: [42, 80], sign: [124, 34], bed: [104, 36], rug: [92, 22], tv: [50, 58], pot: [70, 60], clock: [46, 52], shoe: [58, 32] }[q.k]); g.save(); g.translate(x, 392 - (on && !sel ? 5 + sin(tt * 6) * 2 : 0)); if (on) { box(g, -44, -40, 88, 76, sel ? '#f7a516' : '#6b5540', 4, 10); } const s = Math.min(1, 74 / big); g.scale(s, s); if (sel !== q) FACE[q.k](g); g.restore(); });
    if (sel) { const q = openH()[h]; g.save(); held = damp(held, 1, 9, dt); g.translate(q ? q.x + 26 : 350, q ? q.y + 22 + sin(tt * 5) * 4 : 250); g.rotate(sin(tt * 3) * .05); g.scale(1.06, 1.06); g.globalAlpha = .92; FACE[sel.k](g); g.restore(); }
    text(g, o.title || 'HOLD THE WALL', 24, 34, 26, GOLD, { a: 'left', line: 7 }); text(g, `Holes closed: ${shut} of ${L.length}`, 676, 34, 21, PAPER, { a: 'right', line: 6 });
    const nm = mt > 0 ? msg : Q[at] ? o.names?.[Q[at].k] || '' : ''; text(g, nm, 350, 440, 18, mt > 0 ? '#ffb08a' : PAPER, { f: 'Kalam, sans-serif', w: 700, line: 5 });
  }, { u: 60 });
  m.board = { kind: 'plug', get list() { return list().map(q => q.k); }, get at() { return at; }, get sel() { return sel?.k; }, get holes() { return openH().map(q => q.k); }, get h() { return h; }, get won() { return won; } };
  const u = m.tick(dt => {
    if (G.cut) return; t += dt; mt -= dt; if (won) { won += dt; hud.extra = hud.extra2 = null; return; }
    const Q = list(), O = openH(); at = clamp(at, 0, Math.max(0, Q.length - 1)); h = clamp(h, 0, Math.max(0, O.length - 1));
    // the next one gives way when it is time, or as soon as there is nothing left to do
    const nx = H.find(q => !q.open); if (nx) { if (!O.length) nx.d = Math.min(nx.d, t + 1.1); if (nx.k === o.last && shut < L.length - 1) nx.d = t + 1.4; nx.w = nx.d - t < 1 ? 1 : 0; if (t > nx.d) { nx.open = 1; S.splash(.9); S.rumble?.(.3); emit('buzz', 160); G.cam.add(.4); o.open?.(nx.k); } }
    water = clamp(water + (O.length * .0105 * (o.soak || 1) - (O.length ? 0 : .02)) * dt, 0, 1); if (water >= 1) { m.fail(o.why || 'The water got in faster than the furniture'); return; }
    hud.extra = sel ? O.length ? pp : null : Q.length ? pr : null; hud.extra2 = sel ? pb : null;
    const v = Math.abs(I.mx) > .5 ? Math.sign(I.mx) : Math.abs(I.my) > .5 && sel ? -Math.sign(I.my) : 0; if (v) { if (rx <= 0) { if (sel) { if (O.length > 1) { h = (h + v + O.length) % O.length; S.ui(); } } else if (Q.length > 1) { at = (at + v + Q.length) % Q.length; S.ui(); } rx = .24; } rx -= dt; } else rx = 0;
    if (I.press.has('b') && sel) { sel = null; hud.stick = 'Choose what fits'; S.page(); return; }
    if (I.act) {
      I.act = false; if (!sel) { if (Q[at]) { sel = Q[at]; held = 0; h = 0; hud.stick = 'Choose the hole'; S.pick(); } return; }
      const q = O[h]; if (!q) return; if (q.k === sel.k) { q.shut = 1; q.pop = 1; sel.used = 1; sel = null; shut++; hud.stick = 'Choose what fits'; S.clunk(); S.ok(); emit('buzz', 90); G.cam.add(.2); o.on?.(q.k, shut); if (shut >= L.length) { won = .01; S.win(); } }
      else { S.no(); S.splash(.5); emit('buzz', 120); msg = 'POP! That is not the shape of it'; mt = 1.6; sel = null; hud.stick = 'Choose what fits'; water = Math.min(.98, water + .02); }
    }
  });
  void toast;
  try { await m.until(() => won > 1.4); } finally { u(); B.close(); free(); hud.extra = hud.extra2 = null; m.board = null; }
  return { water };
}
