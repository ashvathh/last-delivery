// Solid things: turned boxes in a grid, round posts, ramps, and the ground.
import { rawLand, canalD, CW, QUAY, W, PIERS, edges, nodes, HILL, TANK, place, TRACK, STEPS, ROPE, ravineD, PEAK, DAMX, DAMY, DAMZ, gorge, regionAt } from './map.js';
const C = 10, grid = new Map(), key = (i, j) => (i + 500) * 2000 + j + 500; let stamp = 0;
export const solids = [];
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export function addBox(x, z, hx, hz, rot, y0, y1, o = {}) { const b = { x, z, hx, hz, c: Math.cos(rot), s: Math.sin(rot), rot, y0, y1, t: 0, ...o }; put(b, Math.hypot(hx, hz)); return b; }
export function addPost(x, z, r, y0, y1, o = {}) { const b = { x, z, r, y0, y1, t: 0, ...o }; put(b, r); return b; }
export function removeSolid(b) { b.off = true; }
// A ramp is a box whose top climbs along its local z from ya to yb
function put(b, R) { solids.push(b); const w = b.r ? b.r : Math.abs(b.hx * b.c) + Math.abs(b.hz * b.s), h = b.r ? b.r : Math.abs(b.hx * b.s) + Math.abs(b.hz * b.c); for (let i = Math.floor((b.x - w) / C); i <= Math.floor((b.x + w) / C); i++) for (let j = Math.floor((b.z - h) / C); j <= Math.floor((b.z + h) / C); j++) { const k = key(i, j); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(b); } }
// Big things that move and can be stood on: train roofs, lifts, cable cars
export const movers = []; export function addMover(o) { const b = { x: 0, z: 0, hx: 1, hz: 1, c: 1, s: 0, rot: 0, y0: 0, y1: 1, t: 0, mover: 1, dx: 0, dy: 0, dz: 0, dr: 0, ...o }; b.R = Math.hypot(b.hx, b.hz); movers.push(b); return b; }
export function moveTo(b, x, y0, y1, z, rot) { b.dx = x - b.x; b.dy = y1 - b.y1; b.dz = z - b.z; let r = rot - b.rot; while (r > Math.PI) r -= 2 * Math.PI; while (r < -Math.PI) r += 2 * Math.PI; b.dr = r; b.x = x; b.z = z; b.y0 = y0; b.y1 = y1; b.rot = rot; b.c = Math.cos(rot); b.s = Math.sin(rot); }
export function dropMover(b) { const i = movers.indexOf(b); if (i >= 0) movers.splice(i, 1); }
export function near(x, z, r, f) { stamp++; for (const b of movers) if (!b.off && Math.abs(b.x - x) < b.R + r && Math.abs(b.z - z) < b.R + r) f(b); for (let i = Math.floor((x - r) / C); i <= Math.floor((x + r) / C); i++) for (let j = Math.floor((z - r) / C); j <= Math.floor((z + r) / C); j++) { const a = grid.get(key(i, j)); if (a) for (const b of a) if (b.t !== stamp && !b.off) { b.t = stamp; f(b); } } }

// ---- ground
const G = 2, NX = W.w / G + 1, NZ = W.h / G + 1; export const H = new Float32Array(NX * NZ);
export function buildLand() {
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) H[j * NX + i] = rawLand(W.x0 + i * G, W.z0 + j * G);
  const e = edges.find(e => e.type === 'hill'), n = e.pts.length; let y = e.pts.map(([x, z]) => rawLand(x, z)); for (let k = 0; k < 40; k++) y = y.map((v, i) => i === 0 || i === n - 1 ? v : (y[i - 1] + v + y[i + 1]) / 3); e.y = y;
  const D = new Float32Array(NX * NZ).fill(99), Y = new Float32Array(NX * NZ); for (let i = 1; i < n; i++) { const [ax, az] = e.pts[i - 1], [bx, bz] = e.pts[i], x0 = Math.floor((Math.min(ax, bx) - 14 - W.x0) / G), x1 = Math.ceil((Math.max(ax, bx) + 14 - W.x0) / G), z0 = Math.floor((Math.min(az, bz) - 14 - W.z0) / G), z1 = Math.ceil((Math.max(az, bz) + 14 - W.z0) / G); for (let j = z0; j <= z1; j++) for (let k = x0; k <= x1; k++) { const px = W.x0 + k * G, pz = W.z0 + j * G, dx = bx - ax, dz = bz - az, t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz), 0, 1), d = Math.hypot(px - ax - dx * t, pz - az - dz * t), q = j * NX + k; if (d < D[q]) { D[q] = d; Y[q] = y[i - 1] + (y[i] - y[i - 1]) * t; } } }
  for (let q = 0; q < H.length; q++) if (D[q] < 14) { const t = clamp((D[q] - 6) / 7, 0, 1), k = t * t * (3 - 2 * t); H[q] = Y[q] * (1 - k) + H[q] * k; }
  hillRoads();
}
// Cut the ghat roads and the railway into the hillside
export const trackY = []; const cut = (list, wide, soft) => { const D = new Map(), Y = new Map(); for (const [pts, y, skip] of list) for (let i = 1; i < pts.length; i++) { if (skip?.(i)) continue; const [ax, az] = pts[i - 1], [bx, bz] = pts[i], R = wide + soft + 1, x0 = Math.max(0, Math.floor((Math.min(ax, bx) - R - W.x0) / G)), x1 = Math.min(NX - 1, Math.ceil((Math.max(ax, bx) + R - W.x0) / G)), z0 = Math.max(0, Math.floor((Math.min(az, bz) - R - W.z0) / G)), z1 = Math.min(NZ - 1, Math.ceil((Math.max(az, bz) + R - W.z0) / G)), dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1; for (let j = z0; j <= z1; j++) for (let k = x0; k <= x1; k++) { const px = W.x0 + k * G, pz = W.z0 + j * G, t = clamp(((px - ax) * dx + (pz - az) * dz) / L2, 0, 1), d = Math.hypot(px - ax - dx * t, pz - az - dz * t), q = j * NX + k; if (d < (D.get(q) ?? wide + soft)) { D.set(q, d); Y.set(q, y[i - 1] + (y[i] - y[i - 1]) * t); } } } for (const [q, d] of D) { const t = clamp((d - wide) / soft, 0, 1), k = t * t * (3 - 2 * t); H[q] = Y.get(q) * (1 - k) + H[q] * k; } };
const smooth = (y, n) => { for (let k = 0; k < n; k++) { const o = y.slice(); for (let i = 1; i < y.length - 1; i++) y[i] = (o[i - 1] + o[i] + o[i + 1]) / 3; } return y; };
function hillRoads() {
  const hn = new Map(), at = n => { if (!hn.has(n)) { const p = nodes[n]; if (!(p.reg > 2)) hn.set(n, 1.3); else { let a = 0; for (let i = 0; i < 8; i++) a += rawLand(p.x + Math.sin(i * .785) * 9, p.z + Math.cos(i * .785) * 9); hn.set(n, a / 8); } } return hn.get(n); };
  const list = []; for (const e of edges) if (e.type === 'ghat' && !e.dead) { const y = e.pts.map(([x, z]) => rawLand(x, z)); y[0] = at(e.a); y[y.length - 1] = at(e.b); smooth(y, 140); e.y = y; list.push([e.pts, y]); } cut(list, 6.5, 9);
  const y = TRACK.map(([x, z]) => H[Math.round((z - W.z0) / G) * NX + Math.round((x - W.x0) / G)]), gap = TRACK.map(([x, z]) => ravineD(x, z)[0] < 40); for (let i = 0; i < y.length; i++) if (gap[i]) { let a = i, b = i; while (gap[a]) a--; while (gap[b]) b++; for (let k = a + 1; k < b; k++) y[k] = y[a] + (y[b] - y[a]) * (k - a) / (b - a) + 0; i = b; } smooth(y, 60); y[0] = y[1]; trackY.push(...y); cut([[TRACK, y, i => gap[i] || gap[i - 1]]], 3.4, 6); TRACK.gap = gap;
  { const n = STEPS.length, L = [0]; for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(STEPS[i][0] - STEPS[i - 1][0], STEPS[i][1] - STEPS[i - 1][1])); const a = rawLand(...STEPS[0]), b = rawLand(PEAK.x, PEAK.z); const go = () => cut([[STEPS, L.map(l => a + (b - a) * Math.min(1, l / L[n - 2]))]], 1.7, 2.2); go(); const [bx, bz] = ROPE.b, r = Math.atan2(ROPE.a[0] - bx, ROPE.a[1] - bz), s = Math.sin(r), c = Math.cos(r), hq = (x, z) => Math.round((z - W.z0) / G) * NX + Math.round((x - W.x0) / G), y0 = H[hq(bx, bz)] - .15; // room for the upper ropeway station
    for (let z = bz - 26; z <= bz + 26; z += G) for (let x = bx - 26; x <= bx + 26; x += G) { const q = hq(x, z), px = W.x0 + (q % NX) * G - bx, pz = W.z0 + Math.floor(q / NX) * G - bz, u = Math.abs(px * c - pz * s) - 7.6, v = Math.abs(px * s + pz * c + 2.5) - 9, d = Math.hypot(Math.max(0, u), Math.max(0, v)); H[q] = Math.min(H[q], y0 + d * 1.5); } go(); }
}
const TP = place('tank');
export function land(x, z) {
  if (x < W.x0 || z < W.z0 || x >= W.x0 + W.w || z >= W.z0 + W.h) return -8;
  if (z > QUAY - 3 && z < QUAY + 5 && x < 330) return z > QUAY ? -6 : 1.3; if (x < -330 && x > -390 && z < QUAY + 4) { const d = canalD(x, z); if (d < CW + 5) return d < CW ? -4 : z < -352 ? H[Math.round((z - W.z0) / G) * NX + Math.round((x - W.x0) / G)] : 1.3; }
  { const p = TP, d = Math.max(Math.abs(x - p.x), Math.abs(z - p.z)); if (d < TANK) return 1.3 - .4 * Math.min(7, Math.floor((TANK - d) / 1.2)); }
  const u = (x - W.x0) / G, v = (z - W.z0) / G, i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * NX + i; return (H[q] * (1 - a) + H[q + 1] * a) * (1 - b) + (H[q + NX] * (1 - a) + H[q + NX + 1] * a) * b;
}
const topAt = (b, x, z) => { if (b.ramp === undefined) return b.y1; const lz = (x - b.x) * b.s + (z - b.z) * b.c; return b.ya + (b.yb - b.ya) * clamp((lz + b.hz) / (2 * b.hz), 0, 1); };
// Highest thing to stand on that is not above y + step
export let floorOf = null;
export function ground(x, z, y = 1e3, step = .55, pad = 0) {
  let g = land(x, z); floorOf = null;
  near(x, z, pad + .1, b => { if (b.y0 > y + step && b.ramp === undefined || b.thin) return; let hit; if (b.r) hit = Math.hypot(x - b.x, z - b.z) < b.r + pad; else { const dx = x - b.x, dz = z - b.z; hit = Math.abs(dx * b.c - dz * b.s) < b.hx + pad && Math.abs(dx * b.s + dz * b.c) < b.hz + pad; } if (!hit) return; const t = topAt(b, x, z); if (t <= y + step && t > g) { g = t; floorOf = b; } }); return g;
}
// Push a round body out of everything solid between its feet and head. Returns contacts.
export const out = { x: 0, z: 0, n: 0, nx: 0, nz: 0, b: null, d: 0 };
export function push(x, z, r, y0, y1, skip = null) {
  out.n = 0; out.nx = out.nz = 0; out.b = null; out.d = 0;
  for (let it = 0; it < 3; it++) { let any = false; near(x, z, r + .2, b => {
    if (b === skip || b.y1 <= y0 || b.y0 >= y1 || b.soft) return; if (b.ramp !== undefined && topAt(b, x, z) <= y0 + .5) return; let nx, nz, d;
    if (b.r) { nx = x - b.x; nz = z - b.z; const L = Math.hypot(nx, nz) || 1e-5; d = r + b.r - L; if (d <= 0) return; nx /= L; nz /= L; }
    else { const dx = x - b.x, dz = z - b.z, lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, qx = clamp(lx, -b.hx, b.hx), qz = clamp(lz, -b.hz, b.hz); let ex = lx - qx, ez = lz - qz; const L = Math.hypot(ex, ez); if (L > r) return; if (L > 1e-5) { d = r - L; ex /= L; ez /= L; } else { const px = b.hx - Math.abs(lx), pz = b.hz - Math.abs(lz); if (px < pz) { ex = lx < 0 ? -1 : 1; ez = 0; d = px + r; } else { ex = 0; ez = lz < 0 ? -1 : 1; d = pz + r; } } nx = ex * b.c + ez * b.s; nz = -ex * b.s + ez * b.c; }
    x += nx * d; z += nz * d; any = true; out.n++; if (d > out.d) { out.d = d; out.nx = nx; out.nz = nz; out.b = b; } }); if (!any) break; }
  out.x = x; out.z = z; return out;
}
// Straight line against boxes, posts and land: distance or Infinity
export function ray(ox, oy, oz, dx, dy, dz, max, see = false) {
  let best = max; const n = Math.ceil(max / C) + 1; stamp++; let li, lj;
  for (let k = 0; k <= n * 2; k++) { const t = Math.min(k * C / 2, best), i0 = Math.floor((ox + dx * t) / C), j0 = Math.floor((oz + dz * t) / C); if (i0 !== li || j0 !== lj) { li = i0; lj = j0; for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const a = grid.get(key(i, j)); if (a) for (const b of a) { if (b.t === stamp || b.off) continue; b.t = stamp; if (b.soft || b.glass || see && b.low) continue; let t0 = 0, t1 = best;
    if (b.r) { const X = ox - b.x, Z = oz - b.z, A = dx * dx + dz * dz, B = X * dx + Z * dz, Q = X * X + Z * Z - b.r * b.r, D = B * B - A * Q; if (D < 0 || A < 1e-9) continue; const s = Math.sqrt(D); t0 = Math.max(0, (-B - s) / A); t1 = Math.min(t1, (-B + s) / A); }
    else { const X = ox - b.x, Z = oz - b.z, lx = X * b.c - Z * b.s, lz = X * b.s + Z * b.c, ax = dx * b.c - dz * b.s, az = dx * b.s + dz * b.c; if (Math.abs(ax) < 1e-9) { if (Math.abs(lx) > b.hx) continue; } else { let u = (-b.hx - lx) / ax, v = (b.hx - lx) / ax; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } if (Math.abs(az) < 1e-9) { if (Math.abs(lz) > b.hz) continue; } else { let u = (-b.hz - lz) / az, v = (b.hz - lz) / az; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } }
    if (Math.abs(dy) < 1e-9) { if (oy < b.y0 || oy > b.y1) continue; } else { let u = (b.y0 - oy) / dy, v = (b.y1 - oy) / dy; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } if (t0 < t1 && t0 < best) best = t0; } } } if (t >= best) break; }
  for (let t = 2; t < best; t += 2) if (oy + dy * t < land(ox + dx * t, oz + dz * t)) { best = t; break; } return best >= max ? Infinity : best;
}
export function sees(a, b, ay = 1.5, by = 1.2) { const dx = b.x - a.x, dy = b.y + by - a.y - ay, dz = b.z - a.z, L = Math.hypot(dx, dy, dz); return L < .5 || ray(a.x, a.y + ay, a.z, dx / L, dy / L, dz / L, L - .3, true) === Infinity; }
export { topAt };
