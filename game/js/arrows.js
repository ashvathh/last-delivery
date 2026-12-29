// The Hub at night: robots follow the arrows on the floor. So somebody ought to have a word with the floor.
import { G, emit, pick } from './state.js';
import { I } from './input.js';
import { hud, toast, word } from './hud.js';
import { S } from './sfx.js';
import { clamp, lerp } from './people.js';
import { P, noMap } from './kit.js';
import { board, box, disc, text, dots, INK, PAPER, SAF, RED, TEAL, GOLD } from './board.js';

const PI = Math.PI, D = [[0, -1], [1, 0], [0, 1], [-1, 0]], COL = { D: ['#ffd23f', 'DOCK 4'], A: ['#3a86ff', 'BLUE'], B: ['#43c06d', 'GREEN'], '!': ['#d2342a', ''] };
export const FLOORS = [
  { k: 2, map: ['1........', '........#', '.......!.', '.........', '...#....#', '.....!..D'], R: [[0, 0, 1, 'D']], sol: [[6, 0, 2], [6, 5, 1]] },
  { k: 4, map: ['......D.#.', 'A....!.#.2', '.#...##...', '#.........', '.....!....', '....!..#.1', '..#.......'], R: [[9, 5, 3, 'D'], [9, 1, 3, 'A']], sol: [[3, 1, 3], [9, 3, 3], [4, 3, 0]] },
  { k: 5, map: ['.....A....!', '..!#.#..#.D', '..#.......#', '.........#3', '1..........', '....#......', '..!.2...B..'], R: [[0, 4, 1, 'D'], [4, 6, 0, 'A'], [10, 3, 3, 'B']], sol: [[3, 4, 0], [9, 1, 1], [5, 6, 0], [5, 3, 3]] },
  { k: 6, map: ['3D1.B..A#..', '..........#', '#...#.#.#..', '.#...#.....', '..!....!#!.', '..#!.......', '....##.2..#'], R: [[2, 0, 2, 'D'], [7, 6, 0, 'A'], [0, 0, 1, 'B']], sol: [[2, 0, 3], [7, 6, 2], [7, 3, 0], [0, 0, 2], [3, 1, 0]] },
];
export function trace(map, r, A) { let [c, q, d] = r; const W = map[0].length, path = [[c, q, d]]; for (let i = 0; i < 80; i++) { const k = A[q * W + c]; if (k !== undefined) d = k; let ok = 0; for (const t of [0, 1, 3, 2]) { const e = (d + t) % 4, x = c + D[e][0], y = q + D[e][1]; if (map[y]?.[x] !== undefined && map[y][x] !== '#') { d = e; ok = 1; break; } } path.at(-1)[2] = d; if (!ok) return { path, end: null }; c += D[d][0]; q += D[d][1]; path.push([c, q, d]); const m = map[q][c]; if ('ABD!'.includes(m)) return { path, end: m }; } return { path, end: null }; }

export async function floorArrows(m, L, o = {}) {
  const W = L.map[0].length, H = L.map.length, C = Math.min(62, 372 / H), X0 = 350 - W * C / 2, Y0 = 60, A = {}, X = c => X0 + (c + .5) * C, Y = r => Y0 + (r + .5) * C; let cx = W >> 1, cy = H >> 1, rx = 0, ry = 0, go = 0, T = null, t0 = 0, msg = '', mt = 0, tries = 0, won = 0, hint = null;
  const n = () => Object.keys(A).length, pr = ['x', 'Turn the arrow'], pa = ['a', 'Send them'], pb = ['a', 'Stop'];
  P().locked = true; hud.stick = 'Move over the floor'; const mp = noMap(m), free = () => { P().locked = false; hud.stick = ''; mp(); }; m.un.push(free);
  const robot = (g, x, y, d, c, star) => { g.save(); g.translate(x, y); g.rotate([0, PI / 2, PI, -PI / 2][d]); box(g, -C * .3, -C * .32, C * .6, C * .64, c, 4, 8); box(g, -C * .2, -C * .3, C * .4, C * .16, INK, 0, 3); disc(g, -C * .09, -C * .22, 3.4, '#7ff0ff', 0); disc(g, C * .09, -C * .22, 3.4, '#7ff0ff', 0); g.restore(); if (star) text(g, '★', x, y + 3, C * .38, '#fff', { f: 'sans-serif', line: 4 }); };
  const arrow = (g, x, y, d, c, a = 1) => { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(d * PI / 2); g.beginPath(); g.moveTo(0, -C * .34); g.lineTo(C * .3, C * .02); g.lineTo(C * .13, C * .02); g.lineTo(C * .13, C * .32); g.lineTo(-C * .13, C * .32); g.lineTo(-C * .13, C * .02); g.lineTo(-C * .3, C * .02); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.restore(); };
  const B = board(m, 700, 470, (g, t) => {
    box(g, 5, 5, 690, 460, '#2b2140', 7, 14); dots(g, 9, 9, 682, 452, '#3a2c56', 10, 1.8); text(g, o.title || 'THE FLOOR', 24, 33, 25, PAPER, { a: 'left', line: 6 }); text(g, `Arrows ${n()} of ${L.k}`, 676, 33, 21, n() >= L.k ? '#ff7a6b' : GOLD, { a: 'right', line: 6 });
    box(g, X0 - 5, Y0 - 5, W * C + 10, H * C + 10, INK, 0, 6);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const q = L.map[r][c], x = X0 + c * C, y = Y0 + r * C; g.fillStyle = (c + r) % 2 ? '#e8e0f4' : '#dcd2ec'; g.fillRect(x, y, C, C); if (q === '#') { box(g, x + 3, y + 3, C - 6, C - 6, '#c68b59', 4, 4); g.strokeStyle = '#8a5a3b'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 5, y + C / 2); g.lineTo(x + C - 5, y + C / 2); g.stroke(); } else if (COL[q]) { box(g, x + 3, y + 3, C - 6, C - 6, COL[q][0], 4, 5); if (q === '!') { text(g, '✕', x + C / 2, y + C / 2 + 2, C * .55, '#fff', { f: 'sans-serif', line: 5 }); } else text(g, q === 'D' ? '4' : '', x + C / 2, y + C / 2 + 1, C * .55, INK, { w: 800, f: '"Baloo 2", sans-serif' }); } }
    for (const k in A) arrow(g, X(k % W), Y(k / W | 0), A[k], '#e0218a');
    if (hint && !go) arrow(g, X(hint[0]), Y(hint[1]), hint[2], '#fff', .35 + .3 * Math.sin(t * 5));
    L.R.forEach((r, i) => { const c = COL[r[3]][0]; if (!go) { robot(g, X(r[0]), Y(r[1]), r[2], c, i === 0); return; } const p = T[i].path, f = Math.min((t0) * 5, p.length - 1), a = p[Math.floor(f)], b = p[Math.min(p.length - 1, Math.floor(f) + 1)], k = f % 1; robot(g, lerp(X(a[0]), X(b[0]), k), lerp(Y(a[1]), Y(b[1]), k), b[2] ?? a[2], c, i === 0); });
    if (!go) { const x = X0 + cx * C, y = Y0 + cy * C, p = 2 + Math.sin(t * 7) * 2; g.strokeStyle = GOLD; g.lineWidth = 6; g.strokeRect(x + p, y + p, C - p * 2, C - p * 2); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x + p - 4, y + p - 4, C - p * 2 + 8, C - p * 2 + 8); }
    if (mt > 0) text(g, msg, 350, 448, 24, won ? GOLD : '#ff7a6b', { line: 7 }); else text(g, L.R.length > 1 ? 'Every robot to the dock of its own colour' : 'The star to dock 4', 350, 448, 18, '#c9b7e6', { w: 700, f: '"Baloo 2", sans-serif' });
  }, { u: 58 });
  m.board = { kind: 'arrows', L, A, W, get go() { return go; }, get at() { return [cx, cy]; }, get n() { return n(); } };
  const u = m.tick(dt => {
    if (G.cut) return; mt -= dt; hud.extra = go ? null : pr; hud.extra2 = go ? pb : pa;
    if (go) { t0 += dt; if (Math.floor(t0 * 5) !== m.stp) { m.stp = Math.floor(t0 * 5); S.tick(); } const end = Math.max(...T.map(q => q.path.length - 1)) / 5 + .35; if (I.press.has('a') && !won) { go = 0; return; } if (t0 > end) { const bad = T.findIndex((q, i) => q.end !== L.R[i][3]); if (bad < 0) { if (!won) { won = 1; S.win(); emit('buzz', 200); msg = 'DING! DING! DING!'; mt = 9; t0 = end; } else if (t0 > end + 1) go = 2; } else { go = 0; tries++; S.no(); msg = T[bad].end === '!' ? pick(['Into the shredder. Goodbye, little one', 'That was the shredder']) : T[bad].end ? 'Right idea, wrong dock' : 'Round and round. It is quite happy'; mt = 3; if (tries === 4) toast('Hint: one arrow is drawn in white', 'gold', 4); if (tries >= 4) { const free = L.sol.find(s => A[s[1] * W + s[0]] !== s[2]); hint = free || null; } } } return; }
    const mv = (v, r) => { if (Math.abs(v) > .5) { if (r <= 0) return [Math.sign(v), r === 0 ? .26 : .13]; return [0, r - dt || .0001]; } return [0, 0]; };
    let d; [d, rx] = mv(I.mx, rx > 0 ? rx - dt > 0 ? rx - dt : -1 : rx); if (d) { cx = clamp(cx + d, 0, W - 1); S.ui(); } [d, ry] = mv(I.my, ry > 0 ? ry - dt > 0 ? ry - dt : -1 : ry); if (d) { cy = clamp(cy - d, 0, H - 1); S.ui(); }
    if (I.act) { I.act = false; const k = cy * W + cx, q = L.map[cy][cx]; if ('#ABD!'.includes(q)) { S.no(); } else if (A[k] === undefined) { if (n() >= L.k) { S.no(); msg = 'No arrows left. Take one back'; mt = 2; } else { A[k] = 0; S.clunk(); } } else if (A[k] === 3) { delete A[k]; S.page(); } else { A[k]++; S.clunk(); } emit('buzz', 25); if (hint && A[hint[1] * W + hint[0]] === hint[2]) hint = null; }
    if (I.press.has('a')) { T = L.R.map(r => trace(L.map, r, A)); go = 1; t0 = 0; S.whoosh(.2); }
  });
  try { await m.until(() => go === 2); } finally { u(); B.close(); free(); hud.extra = hud.extra2 = null; m.board = null; }
  return tries;
}
void word; void SAF; void RED; void TEAL;
