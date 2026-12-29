// Who can be left alone with whom? Nobody has ever got through this puzzle without raising their voice.
import { G, emit } from './state.js';
import { I } from './input.js';
import { hud, toast } from './hud.js';
import { S } from './sfx.js';
import { clamp, damp } from './people.js';
import { P, noMap } from './kit.js';
import { board, box, disc, text, dots, INK, PAPER, GOLD, RED } from './board.js';

const sin = Math.sin, PI = Math.PI, EM = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif', TX = 'Kalam, sans-serif';
export const CROSS = [
  { cap: 1, title: 'ROOM FOR ONE', best: 7, who: [['The dog', '🐕', '#c98f5a'], ['The cat', '🐈', '#8d99ae'], ['Mrs. D’Souza’s fish', '🐟', '#5fa8d3']], bad: [[0, 1, 'The dog has seen the CAT'], [1, 2, 'The cat has eaten the FISH']], way: [2, 0, 1, 2, 4, 0, 2] },
  { cap: 2, title: 'ROOM FOR TWO', best: 7, who: [['The goat', '🐐', '#e8dcc0'], ['The flower seller', '💐', '#e0218a'], ['A boy of six', '👦', '#f7a516'], ['The dog', '🐕', '#c98f5a'], ['The cat', '🐈', '#8d99ae'], ['Mrs. D’Souza’s fish', '🐟', '#5fa8d3']], bad: [[0, 1, 'The goat has eaten the FLOWERS'], [2, 0, 'The boy has pulled the goat’s BEARD'], [3, 4, 'The dog has seen the CAT'], [4, 5, 'The cat has eaten the FISH']], way: [17, 0, 6, 1, 40, 16, 17] },
];
// the shortest way home from here: which ones to take next
export function next(L, left, side) { const n = L.who.length, F = (1 << n) - 1, bits = m => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; }, ok = s => !L.bad.some(([a, b]) => s >> a & 1 && s >> b & 1), Q = [[left, side, -1]], seen = new Set([left * 2 + side]); while (Q.length) { const [l, s, f] = Q.shift(); if (l === 0) return f < 0 ? 0 : f; const h = s ? F & ~l : l; for (let k = 0; k <= F; k++) { if (k & ~h || bits(k) > L.cap) continue; const nl = s ? l | k : l & ~k; if (!ok(s ? F & ~nl : nl)) continue; const q = nl * 2 + 1 - s; if (seen.has(q)) continue; seen.add(q); Q.push([nl, 1 - s, f < 0 ? k : f]); } } return -1; }
export async function crossing2(m, L, o = {}) {
  const n = L.who.length, F = (1 << n) - 1; let left = F, side = 0, inb = 0, at = 0, bx = 0, go = 0, rx = 0, trips = 0, won = 0, msg = '', mt = 0, bad = null, hint = 0, hot = -1, hist = []; const here = () => side ? F & ~left & ~inb : left, bits = k => { let c = 0; while (k) { c += k & 1; k >>= 1; } return c; }, X = [120, 580], pos = L.who.map((_, i) => [X[0], 0]);
  const pr = ['x', 'Into the boat'], po = ['x', 'Out of the boat'], pa = ['a', 'Row across'], list = () => { const r = []; for (let i = 0; i < n; i++) if (here() >> i & 1) r.push(i); for (let i = 0; i < n; i++) if (inb >> i & 1) r.push(i); return r; }; P().locked = true; hud.stick = 'Choose somebody'; const mp = noMap(m), free = () => { P().locked = false; hud.stick = ''; mp(); }; m.un.push(free);
  const spot = i => { if (inb >> i & 1) { const k = [...Array(n).keys()].filter(q => inb >> q & 1).indexOf(i); return [200 + bx * 300 + (k - (bits(inb) - 1) / 2) * 52, 250]; } const s = left >> i & 1 ? 0 : 1, row = i % 3, col = i / 3 | 0; return [X[s] + (s ? 1 : -1) * (n > 3 ? col * 62 - 26 : 6), 150 + row * 74]; };
  const B = board(m, 700, 440, (g, t, dt) => {
    mt -= dt; box(g, 5, 5, 690, 430, '#3f8f98', 7, 14); dots(g, 9, 9, 682, 422, '#47999f', 11, 2.4); g.strokeStyle = '#8fd0d0'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { const y = 96 + i * 34, x = 220 + (i * 71 + t * 14) % 230; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 8, x + 28, y); g.stroke(); }
    for (const s of [0, 1]) { const x = s ? 500 : 14; box(g, x, 74, 186, 296, s ? '#cbbfa4' : '#c98f7a', 6, 6); g.fillStyle = s ? '#b8ab8e' : '#b67c68'; for (let i = 0; i < 6; i++) g.fillRect(x + 4, 84 + i * 48, 178, 5); text(g, s ? 'THE HIGH ROOF' : 'THE LOW ROOF', x + 93, 58, 22, PAPER, { line: 6 }); }
    text(g, L.title, 350, 32, 26, GOLD, { line: 7 }); text(g, `Trips: ${trips}`, 350, 392, 20, PAPER, { line: 5 });
    const x = 200 + bx * 300, y = 262 + sin(t * 2) * 3; g.save(); g.translate(x, y); g.rotate(sin(t * 1.6) * .02); g.beginPath(); g.moveTo(-88, -2); g.lineTo(88, -2); g.quadraticCurveTo(70, 34, 40, 36); g.lineTo(-44, 36); g.quadraticCurveTo(-74, 32, -88, -2); g.closePath(); g.fillStyle = RED; g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.fillStyle = '#f6f3ec'; g.fillRect(-78, 6, 156, 6); g.restore(); disc(g, x + (side ? -1 : 1) * 66, y - 20, 15, '#f7a516', 4); text(g, '🧑🏾', x + (side ? -1 : 1) * 66, y - 19, 20, INK, { f: EM });
    const li = list(); for (let i = 0; i < n; i++) { const [a, b] = spot(i), p = pos[i]; p[0] = damp(p[0], a, go ? 40 : 11, dt); p[1] = damp(p[1] || b, b, go ? 40 : 11, dt); const sel = !go && !won && li[at] === i, sh = bad && (bad[0] === i || bad[1] === i) ? sin(t * 40) * 5 : 0; if (sel) { g.globalAlpha = .9; disc(g, p[0] + sh, p[1], 31 + sin(t * 7) * 2, GOLD, 0); g.globalAlpha = 1; } if (hint >> i & 1 && !go) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(p[0], p[1], 36 + sin(t * 5) * 3, 0, 7); g.stroke(); } disc(g, p[0] + sh, p[1], 26, L.who[i][2], 4.5); text(g, L.who[i][1], p[0] + sh, p[1] + 2, 32, INK, { f: EM }); }
    const s = mt > 0 ? msg : won ? 'EVERYBODY ACROSS!' : li[at] !== undefined ? L.who[li[at]][0] : `Room for ${L.cap === 1 ? 'one' : 'two'}, and Vetri`; g.fillStyle = INK; g.fillRect(9, 404, 682, 28); text(g, s, 350, 419, 20, mt > 0 && bad ? '#ff9a8a' : PAPER, { f: TX, w: 700 });
  }, { u: 60 });
  m.board = { kind: 'ferry', L, get left() { return left; }, get side() { return side; }, get inb() { return inb; }, get busy() { return go || won || bad; }, get sel() { return list()[at]; } };
  const u = m.tick(dt => {
    if (G.cut) return; const li = list(); at = clamp(at, 0, Math.max(0, li.length - 1)); hud.extra = go || won || bad || !li.length ? null : inb >> li[at] & 1 ? po : pr; hud.extra2 = go || won || bad ? null : pa;
    if (won) { won += dt; return; }
    if (bad) { if (mt < 0) { [left, side] = hist.pop() || [F, 0]; bx = side; inb = 0; bad = null; trips = Math.max(0, trips - 1); if (++hot >= 1) { const h = next(L, left, side); hint = h > 0 ? h : 0; toast(h > 0 ? 'Hint: take the ones with a white ring' : 'Hint: row back alone', '', 4); } } return; }
    if (go) { bx = clamp(bx + (side ? 1 : -1) * dt * .75); if (Math.random() < dt * 5) S.splash(.12); if (bx === side) { go = 0; if (side) left &= ~inb; else left |= inb; inb = 0; at = 0; hint = 0; S.clunk(); if (left === 0) { won = .01; S.win(); emit('buzz', 260); } else if (hot >= 2) { const h = next(L, left, side); hint = h > 0 ? h : 0; } } return; }
    const v = Math.abs(I.mx) > Math.abs(I.my) ? I.mx : -I.my; if (Math.abs(v) > .5) { if (rx <= 0) { at = (at + Math.sign(v) + li.length) % Math.max(1, li.length); rx = .22; S.ui(); } rx -= dt; } else rx = 0;
    if (I.act && li.length) { I.act = false; const i = li[at], b = 1 << i; if (inb & b) { inb &= ~b; S.clunk(); } else if (bits(inb) >= L.cap) { S.no(); msg = L.cap === 1 ? 'There is only room for one' : 'There is only room for two'; mt = 1.4; } else { inb |= b; S.pick(); } const l2 = list(); at = Math.max(0, l2.indexOf(i)); }
    if (I.press.has('a')) { hist.push([left, side]); if (hist.length > 60) hist.shift(); const stay = side ? F & ~left & ~inb : left & ~inb, b = L.bad.find(([a, c]) => stay >> a & 1 && stay >> c & 1); trips++; if (b) { bad = b; msg = b[2]; mt = 2.2; S.no(); emit('buzz', 200); o.bad?.(b); } else { side = 1 - side; go = 1; S.splash(.3); } }
  });
  try { await m.until(() => won > 1.6); } finally { u(); B.close(); free(); hud.extra = hud.extra2 = null; m.board = null; }
  return trips;
}
void PI;
