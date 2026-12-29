// Sixty volts each: robots in a row, and a wire that has to go through exactly the right number of them.
import { G, emit, pick } from './state.js';
import { I } from './input.js';
import { hud, toast } from './hud.js';
import { S } from './sfx.js';
import { clamp } from './people.js';
import { P, noMap } from './kit.js';
import { board, box, disc, text, dots, INK, PAPER, RED, GOLD } from './board.js';

const PI = Math.PI, sin = Math.sin, D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
// map: I straight, L bend, R robot (straight, sixty volts), . nothing. ends: [row the wire comes in, row the lamp is on]. sol: [col, row, in, out]
export const CIRCUITS = [
  { n: 2, ends: [[1, 1]], map: ['LILRL', 'LLLRR', 'LRLIL'], sol: [[[0,1,1,0],[0,0,0,1],[1,0,1,1],[2,0,1,2],[2,1,2,1],[3,1,1,1],[4,1,1,1]]] },
  { n: 4, ends: [[1, 2]], map: ['LRLLLL', 'L.LLLL', 'RLRRIL', 'LRLLLI'], sol: [[[0,1,1,2],[0,2,2,2],[0,3,2,1],[1,3,1,1],[2,3,1,0],[2,2,0,0],[2,1,0,1],[3,1,1,2],[3,2,2,2],[3,3,2,1],[4,3,1,0],[4,2,0,0],[4,1,0,1],[5,1,1,2],[5,2,2,1]]] },
  { n: 4, ends: [[0, 3]], map: ['LLLLLIL', 'LLRRLLR', 'ILLLLII', 'ILLILIL', '.ILRRLL'], sol: [[[0,0,1,2],[0,1,2,1],[1,1,1,0],[1,0,0,1],[2,0,1,2],[2,1,2,2],[2,2,2,3],[1,2,3,2],[1,3,2,1],[2,3,1,2],[2,4,2,1],[3,4,1,1],[4,4,1,1],[5,4,1,0],[5,3,0,0],[5,2,0,0],[5,1,0,3],[4,1,3,0],[4,0,0,1],[5,0,1,1],[6,0,1,2],[6,1,2,2],[6,2,2,2],[6,3,2,1]]] },
  { n: 4, ends: [[0, 1], [4, 3]], map: ['LLRRLLIL', 'LLLLRRRL', 'LLLLLLLR', 'RRRLLILL', 'LLLRLRIL'], sol: [[[0,0,1,2],[0,1,2,1],[1,1,1,0],[1,0,0,1],[2,0,1,1],[3,0,1,1],[4,0,1,2],[4,1,2,2],[4,2,2,1],[5,2,1,0],[5,1,0,0],[5,0,0,1],[6,0,1,1],[7,0,1,2],[7,1,2,1]],[[0,4,1,0],[0,3,0,0],[0,2,0,1],[1,2,1,2],[1,3,2,2],[1,4,2,1],[2,4,1,0],[2,3,0,0],[2,2,0,1],[3,2,1,2],[3,3,2,1],[4,3,1,2],[4,4,2,1],[5,4,1,1],[6,4,1,1],[7,4,1,0],[7,3,0,1]]] },
];
const LINK = [[0, 1], [1, 2], [2, 3], [3, 0]];
const want = (q, i, o) => q === 'L' ? LINK.findIndex(([a, b]) => { const e = (i + 2) % 4; return a === e && b === o || b === e && a === o; }) : i % 2; // which turn of the tile lets the wire through
// follow the wire as it lies now
export function flow(L, A, k) {
  const W = L.map[0].length, H = L.map.length, path = [], seen = new Set(); let c = 0, r = L.ends[k][0], d = 1, v = 0;
  for (let i = 0; i < 90; i++) {
    const q = L.map[r]?.[c], n = r * W + c; if (q === undefined || q === '.') break; if (seen.has(n + ':' + d % 2) || seen.has(n)) break; let o = -1; if (q === 'L') { const l = LINK[A[n] % 4], e = (d + 2) % 4; if (l[0] === e) o = l[1]; else if (l[1] === e) o = l[0]; } else if (A[n] % 2 === (d % 2 ? 1 : 0)) o = d;
    if (o < 0) break; seen.add(n); path.push([c, r, d, o]); if (q === 'R') v += 60; if (c === W - 1 && r === L.ends[k][1] && o === 1) return { path, v, end: 1 }; c += D[o][0]; r += D[o][1]; d = o; if (c < 0 || r < 0 || c >= W || r >= H) break;
  }
  return { path, v, end: 0 };
}
export async function circuit(m, L, o = {}) {
  const W = L.map[0].length, H = L.map.length, C = Math.min(70, 350 / H, 500 / W), X0 = 350 - W * C / 2, Y0 = 72, need = L.n * 60, A = [], X = c => X0 + (c + .5) * C, Y = r => Y0 + (r + .5) * C; let cx = W >> 1, cy = H >> 1, rx = 0, ry = 0, msg = '', mt = 0, won = 0, tries = 0, pop = 0, hint = null, T = null, spin = null;
  const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(W * 97 + H * 13 + 7); for (let i = 0; i < W * H; i++) A[i] = R() * 4 | 0;
  const trace = () => { T = L.ends.map((_, k) => flow(L, A, k)); }; trace();
  const pr = ['x', 'Turn the piece'], pa = ['a', 'Switch it on']; P().locked = true; hud.stick = 'Move over the wires'; const mp = noMap(m), free = () => { P().locked = false; hud.stick = ''; mp(); }; m.un.push(free);
  const wire = (g, pts, on, t) => { const p = () => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); }; p(); g.strokeStyle = INK; g.lineWidth = 17; g.stroke(); p(); g.strokeStyle = on ? '#ffd23f' : '#b5662e'; g.lineWidth = 9; g.stroke(); if (on) { p(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.setLineDash([5, 15]); g.lineDashOffset = -t * 60; g.stroke(); g.setLineDash([]); } };
  const B = board(m, 700, 470, (g, t, dt) => {
    pop -= dt; box(g, 5, 5, 690, 460, '#1d3a3a', 7, 14); dots(g, 9, 9, 682, 452, '#24494a', 10, 1.8); text(g, o.title || 'SIXTY VOLTS EACH', 24, 36, 25, PAPER, { a: 'left', line: 6 }); text(g, `The lamp wants ${need} volts`, 676, 36, 21, GOLD, { a: 'right', line: 6 });
    box(g, X0 - 6, Y0 - 6, W * C + 12, H * C + 12, INK, 0, 8);
    const on = T.map(q => new Set(q.path.map(p => p[1] * W + p[0])));
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const q = L.map[r][c], n = r * W + c, x = X(c), y = Y(r), h = C / 2, lit = on.some(s => s.has(n)); g.fillStyle = q === '.' ? '#16292a' : (c + r) % 2 ? '#31595a' : '#2b5051'; g.fillRect(x - h, y - h, C, C); if (q === '.') { for (const s of [-1, 1]) { g.strokeStyle = '#24494a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 9, y - 9 * s); g.lineTo(x + 9, y + 9 * s); g.stroke(); } continue; }
      g.save(); g.translate(x, y); if (spin && spin.n === n) g.rotate(-PI / 2 * clamp(1 - (spin.t += dt) / .12)); const a = A[n];
      if (q === 'L') { const l = LINK[a % 4]; wire(g, [[D[l[0]][0] * h, D[l[0]][1] * h], [0, 0], [D[l[1]][0] * h, D[l[1]][1] * h]], lit, t); }
      else { const v = a % 2 ? [[-h, 0], [h, 0]] : [[0, -h], [0, h]]; wire(g, v, lit, t); if (q === 'R') { g.save(); if (!(a % 2)) g.rotate(PI / 2); box(g, -C * .3, -C * .27, C * .6, C * .54, lit ? '#a05cff' : '#5a3a86', 5, 9); g.restore(); box(g, -C * .2, -C * .17, C * .4, C * .17, INK, 0, 4); disc(g, -C * .09, -C * .08, C * .05, lit ? '#7ff0ff' : '#4a5568', 0); disc(g, C * .09, -C * .08, C * .05, lit ? '#7ff0ff' : '#4a5568', 0); text(g, '60', 0, C * .13, C * .24, lit ? '#ffd23f' : '#b9a7d6', { w: 800, f: '"Baloo 2", sans-serif' }); } }
      g.restore();
    }
    L.ends.forEach(([a, b], k) => { const q = T[k], x = X0 - 6, y = Y(a), x2 = X0 + W * C + 6, y2 = Y(b), full = won && q.end, dim = q.end ? clamp(q.v / need) : 0; wire(g, [[x - 34, y], [x, y]], true, t); box(g, x - 62, y - 20, 34, 40, RED, 5, 6); text(g, '⚡', x - 45, y + 2, 24, '#fff', { f: 'sans-serif' }); wire(g, [[x2, y2], [x2 + 30, y2]], q.end, t); const hot = pop > 0 && q.end && q.v > need; if (q.end && (won || pop > 0)) { g.globalAlpha = .5; disc(g, x2 + 48, y2, 40 + sin(t * 30) * 3, hot ? '#ff7a6b' : '#ffe9a0', 0); g.globalAlpha = 1; } disc(g, x2 + 48, y2 - 2, 22, full ? '#fff3b0' : hot ? '#5a4a4a' : q.end && pop > 0 ? '#c98a3a' : '#cfd6de', 5); box(g, x2 + 38, y2 + 16, 20, 14, '#8d99ae', 4, 2); void dim; });
    // the needle
    { const q = T.reduce((a, b) => a.path.length > b.path.length ? a : b), L2 = L.ends.length > 1; T.forEach((q, k) => { const x = L2 ? 210 + k * 280 : 350, v = q.v, c = v > need ? '#ff7a6b' : v === need ? '#7dffa8' : '#e9edf3'; text(g, `${L2 ? ['Street', 'Clinic'][k] + ': ' : ''}${v} volts`, x, 446, 24, mt > 0 && !L2 ? '#0000' : c, { line: mt > 0 && !L2 ? 0 : 6 }); }); void q; if (mt > 0) { if (L2) { g.fillStyle = '#1d3a3a'; g.fillRect(20, 428, 660, 34); } text(g, msg, 350, 446, 23, won ? GOLD : '#ff9a8a', { line: 7 }); } }
    if (!won) { const x = X0 + cx * C, y = Y0 + cy * C, p = 2 + sin(t * 7) * 2; g.strokeStyle = GOLD; g.lineWidth = 6; g.strokeRect(x + p, y + p, C - p * 2, C - p * 2); if (hint && (hint[0] !== cx || hint[1] !== cy)) { g.globalAlpha = .4 + .3 * sin(t * 5); g.strokeStyle = '#fff'; g.strokeRect(X0 + hint[0] * C + 5, Y0 + hint[1] * C + 5, C - 10, C - 10); g.globalAlpha = 1; } }
  }, { u: 60 });
  m.board = { kind: 'wires', L, A, W, get at() { return [cx, cy]; }, get won() { return won; }, next: () => { for (const p of L.sol) for (const [c, r, i, e] of p) { const q = L.map[r][c], w = want(q, i, e), a = A[r * W + c]; if (q === 'L' ? a % 4 !== w : a % 2 !== w) return [c, r]; } return null; } };
  const u = m.tick(dt => {
    if (G.cut) return; mt -= dt; hud.extra = won ? null : pr; hud.extra2 = won ? null : pa; if (won) { won += dt; return; }
    const mv = (v, r) => { if (Math.abs(v) > .5) { if (r <= 0) return [Math.sign(v), r === 0 ? .26 : .13]; return [0, r - dt || .0001]; } return [0, 0]; };
    let d; [d, rx] = mv(I.mx, rx > 0 ? rx - dt > 0 ? rx - dt : -1 : rx); if (d) { cx = clamp(cx + d, 0, W - 1); S.ui(); } [d, ry] = mv(I.my, ry > 0 ? ry - dt > 0 ? ry - dt : -1 : ry); if (d) { cy = clamp(cy - d, 0, H - 1); S.ui(); }
    if (I.act) { I.act = false; const n = cy * W + cx; if (L.map[cy][cx] === '.') S.no(); else { A[n]++; spin = { n, t: 0 }; S.clunk(); emit('buzz', 25); const w = T.map(q => q.end), v0 = Math.max(...T.map(q => q.path.length)); trace(); if (T.some((q, i) => q.end && !w[i])) S.zap(); else if (Math.max(...T.map(q => q.path.length)) > v0) S.tick(); hint = null; } }
    if (I.press.has('a')) {
      if (T.every(q => q.end && q.v === need)) { won = .01; msg = pick(['LIGHT!', 'IT WORKS!']); mt = 9; S.zap(); S.win(); emit('buzz', 260); }
      else { tries++; const q = T.find(q => !q.end || q.v !== need); if (!q.end) { msg = 'The wire does not reach the lamp yet'; S.no(); } else { pop = 1; if (q.v > need) { msg = `${q.v} volts. PHUT. That was a lamp`; S.zap(); S.hit(4); emit('buzz', 160); G.cam.add(.4); } else { msg = `Only ${q.v} volts. It glows like a tired tomato`; S.no(); } } mt = 3.2; if (tries >= 3) { const h = m.board.next(); if (h) { hint = h; toast('Hint: the white square wants turning', '', 4); } } }
    }
  });
  try { await m.until(() => won > 1.5); } finally { u(); B.close(); free(); hud.extra = hud.extra2 = null; m.board = null; }
  return tries;
}
