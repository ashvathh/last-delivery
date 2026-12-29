// The big water: first it goes out, much too far, and then it comes back for everything it left behind.
import { THREE, U, waterMat } from './gfx.js';
import { G, on, rr, emit, pick } from './state.js';
import { S } from './sfx.js';
import { word } from './hud.js';
import { addBox, land } from './phys.js';
import { clamp, damp, lerp } from './people.js';
import { bagMesh, hyp } from './kit.js';
import { dryBed } from './vehicles.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI;
// ---- one day, held still between missions: hour, rain, how high the sea stands
export const DAY = { y1: [6.05, .1, -3.4], y2: [7.1, .45, .3], y3: [10.6, .7, .3], y4: [16.6, 1, 1.52], y5: [18.5, 1, 1.52], y6: [20.3, 1, 1.52], y7: [21.4, 1, 1.52], y8: [23.1, 1, 1.52] };
const now9 = () => G.nine && G.s?.done.d8 && !G.s.done.y8 ? Object.keys(DAY).find(i => !G.s.done[i]) : null;
const old = G.relight;
G.relight = () => { old?.(); U.uMud.value = 0; const k = !G.mission && now9(); G.sea = k ? DAY[k][2] : 0; if (G.mission && !(G.mission.d.id in DAY)) U.uWater.value = 0; if (k) { G.hour = DAY[k][0]; G.rainTo = DAY[k][1]; G.lockHour = true; U.uMud.value = G.sea > 1 ? .55 : 0; if (k === 'y1') U.uWater.value = Math.min(U.uWater.value, -2.6); } };

// ---- what the sea was sitting on: wet sand, an old stone road to an island, boats lying down, and a white jeep
export const RX = z => -62 + 26 * sin(Math.max(0, z - 392) * .02276);
export const JEEP = [RX(506) + 4.6, 506];
export const BROKEN = [[432, 446], [526, 552], [600, 611]];
const flat = (x, z) => clamp((Math.abs(x - RX(z)) - 14) / 20);
export const bedY = (x, z) => -1.74 + (sin(x * .07 + z * .03) * .26 + sin(z * .11) * .18) * flat(x, z) - Math.max(0, z - 560) * .001;
export const POOLS = [[RX(439) + 1, 439, 9], [RX(539), 539, 7.5], [RX(606) - 1, 606, 8], [-104, 470, 10], [-22, 520, 12], [-110, 572, 14], [20, 452, 13]];
let bed = null;
function makeBed() {
  const H = bedY, sol = [];
  const g = bagMesh(null, b => {
    for (let z = 372; z < 700; z += 10) for (let x = -230; x < 210; x += 10) { const n = sin(x * .31) + sin(z * .23 + x * .07), c = n > .9 ? 0x8f8468 : n > -.4 ? 0x9f9272 : 0x7d7a68; b.poly([[x, H(x, z + 10), z + 10], [x + 10, H(x + 10, z + 10), z + 10], [x + 10, H(x + 10, z), z], [x, H(x, z), z]], c, { k: 8, id: 1950, n: [0, 1, 0] }); }
    // the road: big square stones, some of them missing for good
    for (let z = 374; z < 664; z += 2.9) { if (BROKEN.some(q => z > q[0] - 1 && z < q[1])) { if (z % 3 < 1) b.box(RX(z) + rr(-3, 3), H(RX(z), z) - .1, z, rr(1, 2), .4, rr(1, 2), 0x6f6b7a, { id: 1952, rot: rr(0, 3) }); continue; } const x = RX(z), a = Math.atan2(RX(z + 1) - RX(z - 1), 2), k = (z / 2.9 | 0) % 2; b.at(x, H(x, z), z, a); for (const s of [-1, 0, 1]) b.box(s * 1.75, -.1, sin(z * 3 + s) * .1, 1.68, .2 + sin(z * 7 + s * 2) * .02, 2.76, (s + k) % 2 ? 0x77728a : 0x6d6880, { id: 1951 + ((s + 1 + k) % 2) }); if ((z / 2.9 | 0) % 5 === 0) for (const s of [-1, 1]) { b.box(s * 3.1, -.1, 0, .5, .9 + (z % 3) * .22, .5, 0x5b5168, { id: 1953 }); b.box(s * 3.1, .8 + (z % 3) * .22, 0, .56, .1, .56, 0x4f7a4a, { id: 1954 }); } b.end(); }
    // where the middle arch fell in: up, over, down
    for (const [z0, d] of [[526, 1], [552, -1]]) { const x = RX(z0), n = 8; b.at(x, H(x, z0), z0, d > 0 ? RD(z0) : RD(z0) + PI); for (let i = 0; i < n; i++) { const y0 = RH * i / n + .06, y1 = RH * (i + 1) / n + .06, a = RL * i / n, c = RL * (i + 1) / n - .06; b.poly([[2.7, y0, a], [-2.7, y0, a], [-2.7, y1, c], [2.7, y1, c]], i % 2 ? 0x77728a : 0x6d6880, { id: 1951 + i % 2 }); } b.poly([[2.7, 0, 0], [2.7, RH, RL], [2.7, 0, RL]], 0x4b4560, { id: 1955 }); b.poly([[-2.7, 0, 0], [-2.7, 0, RL], [-2.7, RH, RL]], 0x4b4560, { id: 1955 }); b.poly([[-2.7, 0, RL], [2.7, 0, RL], [2.7, RH, RL], [-2.7, RH, RL]], 0x3f3a52, { id: 1956 }); b.end(); }
    for (let i = 0; i < 110; i++) { const x = rr(-210, 196), z = rr(382, 660); if (Math.abs(x - RX(z)) < 5) continue; b.ball(x, H(x, z) + .1, z, rr(.2, .9), i % 3 ? 0x5b5168 : 0x4f7a4a, { n: 6, m: 4, id: 1957 }); }
    for (let i = 0; i < 46; i++) { const x = RX(400 + i * 5) + rr(-26, 26), z = 400 + i * 5; if (Math.abs(x - RX(z)) < 4.4) continue; const y = H(x, z); for (let k = 0; k < 4; k++) b.box(x + rr(-.5, .5), y, z + rr(-.5, .5), .16, rr(.3, 1), .06, k % 2 ? 0x3f7d4e : 0x5a8f3c, { id: 1958, rot: rr(0, 3) }); }
    // starfish, for those who look down
    for (let i = 0; i < 40; i++) { const x = RX(390 + i * 6.6) + (i % 2 ? 1 : -1) * rr(4, 12), z = 390 + i * 6.6, y = H(x, z) + .05, a0 = rr(0, 6); for (let k = 0; k < 5; k++) { const a = a0 + k * PI * .4; b.poly([[x + sin(a - .5) * .12, y, z + cos(a - .5) * .12], [x + sin(a + .5) * .12, y, z + cos(a + .5) * .12], [x + sin(a) * .42, y, z + cos(a) * .42]], i % 3 ? 0xe0653f : 0xd23a6a, { id: 1959, n: [0, 1, 0] }); } }
    for (const [x, z, a, c, s] of HULLS) { b.at(x, H(x, z) + .5 * s, z, a); const T = p => [p[0] * s, p[1] * s * .8 + p[0] * s * .55, p[2] * s]; const L = 3.4, w = 1.25; b.poly([T([-w, 1, -L]), T([-w, 1, L * .5]), T([-.5, -.1, L * .4]), T([-.5, -.1, -L])], c, { id: 1960 }); b.poly([T([w, 1, L * .5]), T([w, 1, -L]), T([.5, -.1, -L]), T([.5, -.1, L * .4])], c, { id: 1960 }); b.poly([T([-w, 1, L * .5]), T([0, 1.35, L * 1.15]), T([-.5, -.1, L * .4])], c, { id: 1960 }); b.poly([T([0, 1.35, L * 1.15]), T([w, 1, L * .5]), T([.5, -.1, L * .4])], c, { id: 1960 }); b.poly([T([-w, 1, -L]), T([-.5, -.1, -L]), T([.5, -.1, -L]), T([w, 1, -L])], c, { id: 1961 }); b.poly([T([-.9, .3, -L]), T([.9, .3, -L]), T([.9, .3, L * .45]), T([-.9, .3, L * .45])], 0xb5895a, { id: 1962 }); b.end(); }
    // the doctor's jeep. Twenty-something years of barnacles
    { const [x, z] = JEEP; b.at(x, H(x, z) - .28, z, RD(z) + .16); const W = 0xe9e4d4, D = 0x4a4438, R = 0xb5432f; b.box(0, .5, .1, 1.6, .62, 3.5, W, { id: 1963 }); b.box(0, 1.12, 1.05, 1.5, .28, 1.2, 0xd8d2bf, { id: 1964 }); for (const s of [-1, 1]) {  b.box(s * .74, 1.12, -1.55, .08, .9, .08, D, { id: 1965 }); b.box(s * .74, 1.12, .42, .08, .9, .08, D, { id: 1965 }); b.box(s * .82, .62, -.5, .03, .4, .15, R, { id: 1966 }); b.box(s * .82, .745, -.5, .035, .15, .4, R, { id: 1966 }); for (const e of [-1.05, 1.25]) b.tube([s * .7, .38, e], [s * .95, .38, e], .38, 10, 0x2c2a33, { id: 1967 }); } b.box(0, 2.0, -.57, 1.62, .1, 2.2, W, { id: 1964 }); b.box(0, .95, -.45, 1.3, .16, .6, 0x5d3f25, { id: 1968 }); b.box(0, 1.1, -.76, 1.3, .5, .12, 0x5d3f25, { id: 1968 }); b.box(.12, 1.11, -.42, .5, .3, .26, 0x23232b, { id: 1974, top: .84 }); b.box(.12, 1.41, -.42, .2, .06, .05, 0x3a3a44, { id: 1975 }); b.box(.12, 1.24, -.27, .1, .09, .02, 0xd9b45a, { id: 1976 }); for (let i = 0; i < 26; i++) b.ball(rr(-.8, .8), rr(.5, 1.2), pick([1.86, -1.66]) + rr(-.05, .05), rr(.05, .12), i % 3 ? 0xcfc6a8 : 0x4f7a4a, { n: 5, m: 3, id: 1969 }); for (let i = 0; i < 9; i++) b.box(rr(-.8, .8), 1.7, rr(-1.5, .4), .1, .3, .04, 0x3f7d4e, { id: 1958 }); b.end(); }
    // the slipway
    b.poly([[-66.4, 1.33, 364], [-66.4, -1.72, 390], [-57.6, -1.72, 390], [-57.6, 1.33, 364]], 0x9aa0ab, { id: 1970, n: [0, 1, 0] }); for (let i = 0; i < 12; i++) { const z = 366 + i * 2, y = 1.33 - 3.05 * (z - 364) / 26; b.poly([[-66.2, y + .03, z], [-66.2, y - .02, z + .5], [-57.8, y - .02, z + .5], [-57.8, y + .03, z]], 0x7c8290, { id: 1971, n: [0, 1, 0] }); } for (const [x, s] of [[-66.4, 1], [-57.6, -1]]) b.poly(s > 0 ? [[x, 1.33, 364], [x, -4, 364], [x, -4, 390], [x, -1.72, 390]] : [[x, 1.33, 364], [x, -1.72, 390], [x, -4, 390], [x, -4, 364]], 0x6b7280, { id: 1972 });
  });
  g.receiveShadow = true;
  const pg = POOLS.map(([x, z, r]) => { const q = new THREE.Mesh(new THREE.CircleGeometry(r, 22).rotateX(-PI / 2), waterMat); q.position.set(x, bedY(x, z) + .1, z); q.scale.set(1, .2, .8); g.add(q); return q; }); void pg;
  const add = (...a) => { const b = addBox(...a); sol.push(b); return b; };
  add(-10, 536, 220, 164, 0, -6, -1.72); // the bed itself
  add(-62, 377, 4.4, 13, PI, -6, 1.33, { ramp: 1, ya: -1.72, yb: 1.33 });
  for (const [z0, d] of [[526, 1], [552, -1]]) { const x = RX(z0), a = d > 0 ? RD(z0) : RD(z0) + PI, y = -1.72, n = 6; for (let i = 0; i < n; i++) { const zc = RL * (i + .5) / n; add(x + sin(a) * zc, z0 + cos(a) * zc, 2.7, RL / n / 2, a, -6, y + RH * (i + 1) / n, { ramp: 1, ya: y + RH * i / n, yb: y + RH * (i + 1) / n }); } }
  for (const [x, z, a, , s] of HULLS) add(x, z, 1.1 * s, 3.2 * s, a, -3, -.4); add(JEEP[0], JEEP[1], .8, 1.8, RD(JEEP[1]) + .16, -3, .3);
  return { g, sol, on: null };
}
const RL = 10, RH = 2, RD = z => Math.atan2(RX(z + 1) - RX(z - 1), 2);
const HULLS = [[-92, 412, .4, 0xd2342a, 1], [-18, 428, 2.3, 0x1d6fa5, 1.1], [-100, 446, 1.2, 0xf2c14e, .9], [-34, 396, -.6, 0x2f9e5b, 1], [60, 420, 1.9, 0xe07a5f, 1.2], [96, 446, .2, 0x3a86ff, 1], [-108, 612, 1.1, 0x8a5a9e, 1.05], [-20, 588, .7, 0xd2342a, .95]];
export function dry(v) { if (!bed) { if (!v) return; bed = makeBed(); } if (bed.on === v) return; bed.on = v; dryBed.v = v; if (v) G.gfx.scene.add(bed.g); else bed.g.removeFromParent(); for (const b of bed.sol) b.off = !v; }
let holdDry = 0;
export const seabed = m => { holdDry++; dry(true); let d = 0; const off = () => { if (d) return; d = 1; holdDry--; }; m.un.push(off); return { off, H: bedY }; };
on('tick', dt => {
  if (!G.s) return; const want = holdDry > 0 || !G.mission && now9() === 'y1'; if (want !== !!bed?.on) { dry(want); const p = G.P; if (!want && !G.mission && p && p.z > 372 && p.z < 690 && p.y < 0) p.put(-62, 362, PI); }
  if (!want) return; const c = G.P?.car; if (c?.air && c.z > 531 && c.z < 547 && Math.abs(c.x - RX(c.z)) < 3.4 && hyp(c.vx, c.vz) > 8 && c.y < .75) c.vy = Math.max(c.vy, -.4) + 9 * dt; // a kind wind over the broken arch
  if (!c || c.sp.boat || c.air || c.z < 390 || c.z > 676) return;
  // wet sand is slow, pools are slower, stone is a road
  let k = Math.abs(c.x - RX(c.z)) > 3.3 || BROKEN.some(q => c.z > q[0] && c.z < q[1] && c.y < -1.3) ? .34 : 0, v = hyp(c.vx, c.vz); for (const [x, z, r] of POOLS) { const dx = c.x - x, dz = (c.z - z) / .8; if (dx * dx + dz * dz < r * r && c.y < -1.3) { k = 1.15; if (v > 3 && Math.random() < dt * 22) { G.fx.splash(c.x + rr(-.4, .4), c.y + .1, c.z + rr(-.4, .4), .7); if (Math.random() < .2) S.splash(.25); } } }
  if (k && v > 6) { const f = Math.exp(-k * dt * clamp((v - 6) / 6)); c.vx *= f; c.vz *= f; if (k < 1 && v > 8 && Math.random() < dt * 10) G.fx.puff(c.x, c.y + .1, c.z, 1, [.62, .57, .45], .3, .8); }
});
// ---- driving through a street with the sea in it
on('tick', dt => { const c = G.P?.car, w = U.uWater.value; if (!c || c.sp.boat || w < 1.35 || c.air || land(c.x, c.z) < 1) return; const v = hyp(c.vx, c.vz); if (v > 4 && c.y < w && Math.random() < dt * v * 1.3) { G.fx.splash(c.x + sin(c.yaw) * c.sp.wb * .5 + rr(-.5, .5), w + .05, c.z + cos(c.yaw) * c.sp.wb * .5 + rr(-.5, .5), .35 + v * .03); if (Math.random() < .12) S.splash(.18); } });

// let the sea out, or back in: from its level now to `to`, over `t` seconds
export const tide = (m, to, t = 8, f) => { const a = U.uWater.value; let k = 0; const u = m.tick(dt => { k = Math.min(1, k + dt / t); const e = f ? f(k) : k * k * (3 - 2 * k); U.uWater.value = a + (to - a) * e; if (k >= 1) u(); }); m.un.push(() => { U.uWater.value = G.sea || 0; }); return () => { u(); }; };
// the sea at one height, for a whole stage
export const deep = (m, v, mud = .6) => { m.wl = v; U.uWater.value = v; U.uMud.value = mud; const u = m.tick(dt => { U.uWater.value = damp(U.uWater.value, m.wl, .5, dt); }); m.un.push(() => { u(); }); };

// ---- a wall of water, end to end, with an opinion
export class Wave {
  constructor(m, o = {}) {
    Object.assign(this, { z: 700, x0: -290, x1: 270, h: 7, lvl: -.4, k: 1, t: 0, off: 0 }, o); const W = this.w = 20, n = Math.ceil((this.x1 - this.x0) / W); this.S = [];
    const P = [[-1.2, 0], [.2, .22], [1.0, .5], [1.2, .78], [.5, 1.02], [-.5, .98], [-1.6, .84], [-4.4, .62], [-9, .46], [-15, .4]], C = [0x1b7f8c, 0x25979f, 0x41b7b6, 0xd6f6f4, 0xffffff, 0xf0fbfc, 0x57c2c2, 0x2b979d, 0x1f858e];
    for (let i = 0; i < n; i++) { const j = [0, .06, -.05, .09][i % 4], g = bagMesh(m, b => { const N = 5; for (let a = 0; a < N; a++) for (let q = 0; q < P.length - 1; q++) { const xa = -W / 2 + W * a / N, xb = xa + W / N, f = (x, p) => { const e = 1 + sin((x + i * W) * .34) * .07 + sin((x + i * W) * .9) * .04 * (p[1] > .6 ? 1 : .3) + j * 0; return [x, p[1] * e, -p[0] * (p[1] > .4 && p[0] > 0 ? e : 1)]; }; b.poly([f(xa, P[q]), f(xb, P[q]), f(xb, P[q + 1]), f(xa, P[q + 1])], C[q], { id: 1980 + (q > 2 && q < 6 ? 3 : q % 2) }); } for (let a = 0; a < 7; a++) { const x = -W / 2 + W * (a + rr(.2, .8)) / 7, w = rr(.12, .4), h = rr(.3, .62); b.poly([[x - w, .8, -1.24], [x + w, .8, -1.24], [x + rr(-.3, .3), h, -.9]].reverse(), 0xeafafa, { id: 1983 }); } }); g.position.x = this.x0 + W * (i + .5); this.S.push(g); }
    this.sea = new THREE.Mesh(new THREE.PlaneGeometry(this.x1 - this.x0 + 400, 460, 90, 60).rotateX(-PI / 2), waterMat); G.gfx.scene.add(this.sea); m.un.push(() => this.drop()); this.u = m.tick(dt => this.tick(dt)); this.tick(0);
  }
  tick(dt) { if (this.dead) return; this.t += dt; const h = this.h * this.k, y = this.lvl - 1.6; for (const [i, g] of this.S.entries()) { const X = g.position.x, a = sin(this.t * 2.2 + i * .8) * .05, L = this.bend ? this.bend(X) : 0, z = this.z + L, l = land(X, z), s = l > .5 ? Math.max(.05, 1 - (l - .5) / 3) : 1; g.position.set(X, y, z + sin(this.t * 1.3 + i) * .7); g.scale.set(1, Math.max(.1, (h + 1.6) * (1 + a)) * s, 1 + h * .16); } this.sea.position.set((this.x0 + this.x1) / 2, y + (h + 1.6) * .42, this.z + 230 + 9); if (dt && !this.calm) { for (let i = 0; i < 5; i++) { const x = G.P.x + rr(-34, 34); if (Math.random() < dt * 22) G.fx.splash(x, y + h + 1.2, this.z + (this.bend?.(x) || 0) - 1.4, rr(.8, 1.9)); if (Math.random() < dt * 9) G.fx.puff(x, y + .6, this.z - 2.5, 1, [.95, .99, 1], .9, 1.4); } } }
  drop() { if (this.dead) return; this.dead = 1; this.u?.(); this.S.forEach(g => g.removeFromParent()); this.sea.removeFromParent(); }
}
// when it hits something: a white wall, a word and a bad moment for the camera
export function smash(x, z, w = 60, y = 2, o = {}) { S.splash(1.5); S.rumble(1); S.thunder(.1); G.cam.add(o.cam ?? 1.4); emit('buzz', 420); word(o.word || 'DHOOOSSSH!', x, y + 5, z, '#8fd6ea', o.s || 2.6); for (let i = 0; i < 26; i++) { const X = x + rr(-w, w); G.fx.splash(X, y, z + rr(-2, 2), rr(2, 4)); if (i % 2) G.fx.puff(X, y + rr(0, 5), z + rr(-2, 2), 2, [.95, .99, 1], 2.4, 2); } }
void cos; void lerp;
