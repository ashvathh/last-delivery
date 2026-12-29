// One scooter is a nuisance. Two are a coincidence. Nine hundred are a road.
import { G, emit, rr, pick } from './state.js';
import { hud, word, shout, toast } from './hud.js';
import { S } from './sfx.js';
import { ground, land } from './phys.js';
import { nearest } from './map.js';
import { giveRider } from './life.js';
import { clamp, damp, lerp, wrap } from './people.js';
import { P, pathCar } from './kit.js';

const sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
const CHEER = ['Rider 212!', 'Rider 9,005! Reporting!', 'My mother packed lunch!', 'Is this the queue?', 'Rider 38,771! Two stars!', 'I was going home anyway!', 'I have never followed anybody!', 'Rider 31!', 'Where are we going? I do not mind!', 'Rider 40,416! HELLO ZOYA!', 'I brought my cousin!', 'Rider 5! I am OLD!'];
// the tail: everybody drives exactly where you drove
export class Tail {
  constructor(m, o = {}) { this.m = m; this.H = []; this.L = []; this.gap = o.gap || 3.1; this.d = 0; m.tick(dt => this.step(dt)); }
  add(c, quiet) { c.phys = 1; c.ghost = true; c.noEnter = 1; c.keep = 1; c.tail = this.L.length + 1; c.join = 0; c.fx = c.x; c.fz = c.z; c.side = this.L.length % 2 ? 1 : -1; this.L.push(c); if (!quiet) { S.pick(); emit('buzz', 40); } }
  at(back) { const H = this.H; let s = this.d - back, lo = 0, hi = H.length - 1; if (hi < 1) return null; if (s <= H[0].s) return H[0]; while (hi - lo > 1) { const k = (lo + hi) >> 1; if (H[k].s < s) lo = k; else hi = k; } const a = H[lo], b = H[hi], f = clamp((s - a.s) / (b.s - a.s || 1)); return { x: lerp(a.x, b.x, f), z: lerp(a.z, b.z, f), yaw: a.yaw + wrap(b.yaw - a.yaw) * f }; }
  step(dt) {
    const c = P().car || P(), yaw = c.yaw, l = this.H.at(-1), k = l ? hyp(c.x - l.x, c.z - l.z) : 9; if (!l || k > .5) { this.d += l ? Math.min(k, 6) : 0; this.H.push({ x: c.x, z: c.z, yaw, s: this.d }); if (this.H.length > 900) this.H.shift(); }
    this.L.forEach((q, i) => { const row = (i >> 1) + 1, p = this.at(row * this.gap + (l && k <= .5 ? -k : 0)); if (!p) return; q.join = Math.min(1, q.join + dt * .7); const w = (row === 1 ? 1.6 : row === 2 ? 1.25 : .9) * q.side + sin(G.time * .9 + i) * .12, x = p.x + cos(p.yaw) * w, z = p.z - sin(p.yaw) * w, e = q.join * q.join * (3 - 2 * q.join), X = lerp(q.fx, x, e), Z = lerp(q.fz, z, e), v = hyp(X - q.x, Z - q.z) / Math.max(dt, .001); q.v = damp(q.v, Math.min(v, 24), 8, dt); q.spin += q.v * dt / q.sp.wr; q.x = X; q.z = Z; q.y = ground(X, Z, (q.y || 1.3) + .8, .3); const a = q.join < 1 ? Math.atan2(x - q.fx, z - q.fz) : p.yaw; q.lean = damp(q.lean || 0, clamp(wrap(p.yaw - q.yaw) * 4, -.4, .4), 5, dt); q.yaw = wrap(q.yaw + wrap(a - q.yaw) * Math.min(1, 9 * dt)); });
  }
}
// riders waiting at the kerb all over Naya, and then all of them behind you
export async function gather(m, T, spots, o = {}) {
  const Q = spots.map(([x, z, n], i) => { const p = nearest(x, z), R = [p.dz, -p.dx], L = []; for (let k = 0; k < (n || 3); k++) { const X = p.x + R[0] * (p.e.hw - 1.1) - p.dx * k * 1.9, Z = p.z + R[1] * (p.e.hw - 1.1) - p.dz * k * 1.9, c = m.car('scooter', X, Z, Math.atan2(p.dx, p.dz), [0x6a4fd0, 0xe0218a, 0x7b2cbf, 0x9d4edd][(i + k) % 4], { noEnter: 1, phys: 1, ghost: 1 }); c.y = ground(X, Z, 3, .3); c.keep = 1; giveRider(c); L.push(c); } return { x: p.x, z: p.z, L, got: 0 }; });
  const need = o.need, mt = m.meter('tail', 'Behind you'); let tm = o.time;
  const u = m.tick(dt => { if (G.cut) return; tm -= dt; const q0 = Q.filter(q => !q.got).sort((a, b) => hyp(a.x - P().x, a.z - P().z) - hyp(b.x - P().x, b.z - P().z)); G.blips = q0.map(q => ({ x: q.x, z: q.z, c: '#c77dff' })); for (const q of q0.slice(0, 1)) m.mark('go', q.x, q.z, { color: '#c77dff', near: 3 }); for (const q of Q) if (!q.got && hyp(q.x - P().x, q.z - P().z) < 9) { q.got = 1; q.L.forEach((c, i) => setTimeout(() => { if (!m.over) T.add(c, i); }, i * 160)); if (q.L[0].driver) shout(q.L[0].driver, pick(CHEER), 2.4); word(`+${q.L.length}!`, q.x, 4, q.z, '#ffd23f', 1.2); S.win(); } mt.v = clamp(T.L.length / need); mt.n = `Behind you: ${T.L.length} of ${need}`; if (o.timer) { const t = o.timer; t.v = clamp(tm / o.time); } if (tm <= 0) m.fail(o.why || 'The truck got away'); });
  m.board = { kind: 'gather' };
  try { await m.until(() => T.L.length >= need); } finally { u(); m.unmark('go'); m.noMeter('tail'); G.blips = []; m.board = null; }
}
// get in front of the truck with enough people behind you, and it has nowhere to be
export async function boxIn(m, T, pts, o = {}) {
  const c = pathCar(m, 'rig', pts, { speed: o.v || 10, color: 0x6a1b9a, off: 0 }); c.nm = 'truck'; c.lit = 1; let hold = 0, lap = 0; const mt = m.meter('box', 'Boxed in'), F = fx => { if (sin(G.time * 8) > 0) fx.quad(c.x, c.y + 4.4, c.z, 1.2, 1.2, 5, [1, .8, .25], 1); }; G.fxq.push(F);
  m.goal('Get in front of the truck. Then slow down'); m.board = { kind: 'boxin', c };
  const u = m.tick(dt => {
    if (G.cut) return; const p = P(), dx = p.x - c.x, dz = p.z - c.z, f = dx * sin(c.yaw) + dz * cos(c.yaw), s = Math.abs(dx * cos(c.yaw) - dz * sin(c.yaw)), n = T.L.filter(q => hyp(q.x - c.x, q.z - c.z) < 17).length, ok = f > 4 && f < 26 && s < 6.5 && n > 4; m.mark('go', c.x, c.z, { color: '#ffd23f', near: 6, gps: true, y: c.y });
    if (ok) hold = Math.min(1, hold + dt * (.16 + clamp(n / 20) * .2)); else hold = Math.max(0, hold - dt * .09); mt.v = hold; mt.c = ok ? '' : 'warn'; mt.n = ok ? `Boxed in: ${n} riders round it` : f <= 4 ? 'Get in front of it' : 'Let them close up behind you';
    c.cruise = lerp(o.v || 10, 2.2, hold); if (ok && Math.random() < dt * 1.4) { const q = pick(T.L); if (q?.driver) shout(q.driver, pick(['LEFT SIDE!', 'I have the mirror!', 'He is sweating!', 'BRAKE, uncle!', 'I am FILMING this!', 'Beep BEEP!']), 1.4); S.horn(q.x, q.z, 'bike'); }
    if (!c.path.length || c.arrived) { lap = 1; m.fail(o.why || 'The truck reached the harbour road. It did not wave'); }
  });
  try { await m.until(() => hold >= 1); } finally { u(); m.unmark('go'); m.noMeter('box'); m.board = null; const j = G.fxq.indexOf(F); if (j >= 0) G.fxq.splice(j, 1); }
  void lap; c.cruise = 0; c.hold = 1; return c;
}
void hud; void toast; void land; void rr;
