// A forklift: it steers from the back, it lifts from the front, and it has no idea that the boxes are full of clay.
import { G, emit, rr, pick } from './state.js';
import { I } from './input.js';
import { hud, toast, word, shout } from './hud.js';
import { S } from './sfx.js';
import { push } from './phys.js';
import { clamp, damp, wrap } from './people.js';
import { P, bagMesh, noMap, spot } from './kit.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot, C = 1.3, CH = 1.1; // a crate is 1.3 wide and 1.1 high, pallet included
const crateMesh = (m, k) => bagMesh(m, b => {
  const lamp = k === 'lamp', c = lamp ? 0xc68b59 : pick([0x8fa3b5, 0xa9b49a, 0xb39ab0]);
  for (const s of [-.5, 0, .5]) b.box(0, 0, s, C, .12, .16, 0x8a5a3b, { id: 1870 }); b.box(0, .12, 0, C, .04, C, 0x9a6b45, { id: 1871 });
  b.box(0, .16, 0, C - .1, CH - .2, C - .1, c, { id: 1872 + (lamp ? 0 : 1) }); for (const y of [.18, .82]) b.box(0, y, 0, C - .06, .1, C - .06, lamp ? 0x9a5f35 : 0x6d7a8c, { id: 1874 });
  for (const s of [-1, 1]) { if (lamp) { b.box(0, .4, s * (C / 2 - .045), .52, .4, .02, 0xf1e3c0, { id: 1875 }); b.poly([[-.1, .46, s * (C / 2 - .03)], [.1, .46, s * (C / 2 - .03)], [.13, .58, s * (C / 2 - .03)], [0, .77, s * (C / 2 - .03)], [-.13, .58, s * (C / 2 - .03)]], 0xe4572e, { id: 1876 }); b.box(s * (C / 2 - .045), .4, 0, .02, .4, .52, 0xf1e3c0, { id: 1875 }); } else b.box(0, .44, s * (C / 2 - .045), .6, .26, .02, 0xe9edf3, { id: 1877 }); }
});
// o: { R (room), at:[x,z,yaw], crates:[{x,z,y,k,yaw}], racks:[{x,z,w,d,ys}], bed:{x0,x1,z0,z1,y}, slots:[[x,z]], each: lamps a crate, need, time }
export async function forklift(m, o) {
  const R = o.R, Y = R.y, L = { x: R.X + o.at[0], z: R.Z + o.at[1], yaw: o.at[2], v: 0, w: 0, h: .1, hv: 0, load: null, st: 0, roll: 0 }, N = o.crates.filter(c => c.k === 'lamp').length; let broke = 0, done = 0, left = o.time || 0, cool = 0, beep = 0, tip = 0;
  const body = bagMesh(m, b => { b.box(0, .2, -.35, 1.05, .62, 1.5, 0xf7b21f, { id: 1880 }); b.box(0, .2, -1.05, 1.12, .95, .42, 0x2f3b48, { id: 1881, top: .92 }); b.box(0, .82, -.35, .6, .1, .55, 0x23232b, { id: 1882 }); b.box(0, .9, -.62, .6, .5, .1, 0x23232b, { id: 1882 }); for (const s of [-1, 1]) { b.tube([s * .5, .8, .3], [s * .46, 2.05, .1], .035, 6, 0x23232b, { id: 1883 }); b.tube([s * .5, .8, -1.05], [s * .46, 2.05, -.75], .035, 6, 0x23232b, { id: 1883 }); b.tube([s * .5, .26, .42], [s * .66, .26, .42], .27, 12, 0x23232b, { id: 1884 }); b.tube([s * .42, .2, -1], [s * .58, .2, -1], .2, 12, 0x23232b, { id: 1884 }); } b.box(0, 2.03, -.32, 1.02, .06, .98, 0xf7b21f, { id: 1885 }); b.tube([0, .8, .25], [0, 1.18, .08], .03, 6, 0x4a4f63, { id: 1883 }); b.tube([-.14, 1.18, .08], [.14, 1.18, .08], .025, 6, 0x4a4f63, { id: 1883 }); for (const s of [-1, 1]) b.box(s * .36, .1, .66, .09, 2.5, .1, 0x4a4f63, { id: 1886 }); b.box(0, 2.55, .66, .8, .08, .1, 0x4a4f63, { id: 1886 }); b.ball(.36, 2.14, -.7, .08, 0xff7a3a, { id: 1887, k: 5, n: 8, m: 5 }); });
  const mast = bagMesh(m, b => { for (const s of [-1, 1]) b.box(s * .27, 0, .72, .07, 2.4, .07, 0x8d99ae, { id: 1888 }); }), fork = bagMesh(m, b => { b.box(0, .02, .78, .86, .5, .07, 0x2f3b48, { id: 1889 }); for (const s of [-1, 1]) b.box(s * .3, 0, 1.4, .13, .06, 1.25, 0xcfd6de, { id: 1890 }); for (let i = 0; i < 4; i++) b.box(0, .5 + i * .22, .78, .8, .05, .05, 0x2f3b48, { id: 1889 }); });
  const man = m.actor('vetri', L.x, L.z, L.yaw, { ghost: 1, y: Y }); man.brain = null; man.free = 1; man.update = function (dt) { this.x = L.x - sin(L.yaw) * .42; this.z = L.z - cos(L.yaw) * .42; this.y = Y + .42; this.yaw = L.yaw; this.d = 4; this.man.spd = 0; this.sync(dt); }; man.play('drive');
  P().man.hidden = true; P().locked = true; const free = () => { P().man.hidden = false; P().locked = false; hud.stick = ''; hud.pads = null; }; m.un.push(free); hud.stick = 'Drive. It steers from the back'; const pads = [['a', 'Up', 1], ['b', 'Down', 1]]; noMap(m);
  const K = o.crates.map((c, i) => { const g = crateMesh(m, c.k), q = { i, k: c.k, x: R.X + c.x, z: R.Z + c.z, y: c.y || 0, yaw: c.yaw || 0, g, in: 0, vx: 0, vz: 0 }; return q; });
  const put = q => { q.g.position.set(q.x, Y + q.y, q.z); q.g.rotation.y = q.yaw; }; K.forEach(put);
  const tipOf = () => [L.x + sin(L.yaw) * 1.45, L.z + cos(L.yaw) * 1.45];
  // what is under this spot: a shelf, the lorry, another crate, or the floor
  const under = (x, z, y, self) => { let b = 0; for (const r of o.racks) if (Math.abs(x - R.X - r.x) < r.w / 2 + .15 && Math.abs(z - R.Z - r.z) < r.d / 2 + .1) for (const h of r.ys) if (h <= y + .12 && h > b) b = h; const B = o.bed; if (B && x - R.X > B.x0 - .2 && x - R.X < B.x1 + .3 && Math.abs(z - R.Z - (B.z0 + B.z1) / 2) < (B.z1 - B.z0) / 2 + .2 && B.y <= y + .12) b = Math.max(b, B.y); for (const q of K) if (q !== self && !q.gone && Math.abs(q.x - x) < 1 && Math.abs(q.z - z) < 1 && q.y + CH <= y + .14) b = Math.max(b, q.y + CH); return b; };
  const smash = (q, v, w) => { if (cool > 0 || q.k !== 'lamp') { S.hit(v); G.cam.add(.2); return; } cool = .9; const n = Math.round(clamp(v, .5, 4) * rr(34, 52)); broke += n; S.hit(5); S.crash?.(); word(w || pick(['KLINK!', 'KRSH!', 'TINKLE!']), q.x, Y + q.y + 1.6, q.z, '#ff9a5a', 1.2); toast(`${n} lamps broken`, 'red', 2.2); emit('buzz', 180); G.cam.add(.35); };
  const total = N * o.each, mt = m.meter('lamps', 'Lamps', 1), tm = o.time ? m.meter('tea', o.clock || 'The watchman’s tea', 1) : null; m.goal(o.goal || 'Load the crates with the flame on them');
  const cam = { rail: 1, f(dt, c) { cam.x = damp(cam.x ?? L.x, clamp(L.x, R.X - R.w / 2 + 6.5, R.X + R.w / 2 - 6.5), 3, dt); c.position.set(cam.x, Y + 6.1, R.Z + R.d / 2 + 6.4); c.lookAt(cam.x, Y + 1.15, R.Z - .4 + (L.z - R.Z) * .25); c.fov = 43; } }; const keep = m.tick(() => { if (!G.cut && (!G.cam.shot || G.cam.shot.rail || G.cam.shot.room)) G.cam.shot = cam; });
  m.board = { kind: 'lift', L, K, o, R, under, get done() { return done; } };
  const FX = fx => { for (const q of K) if (q.k === 'lamp' && !q.in && q !== L.load) fx.quad(q.x, Y + q.y + 1.5 + sin(G.time * 3 + q.i) * .06, q.z, .42, .42, 5, [1, .62, .2], 1); if (L.load && o.slots) for (const s of o.slots) if (!s.q) fx.quad(R.X + s[0], Y + o.bed.y + .05, R.Z + s[1], 1.3, 1.3, 3, [.4, 1, .6], .8, { flat: 0 }); const [a, b] = tipOf(); fx.quad(a, Y + under(a, b, L.h + .05, L.load) + .04, b, .8, .8, 3, [1, 1, 1], .3, { flat: 0 }); fx.quad(L.x + sin(L.yaw) * .5, Y + 2.25, L.z + cos(L.yaw) * .5, .5, .5, 0, [1, .95, .8], .8); if (L.v < -.2 && G.time * 3 % 1 < .5) fx.quad(L.x - sin(L.yaw) * .7, Y + 2.2, L.z - cos(L.yaw) * .7, 1.4, 1.4, 0, [1, .5, .15], .9); }; G.fxq.push(FX);
  const lampS = spot(m, [L.x, Y + 2.2, L.z], [L.x, Y, L.z + 3], .82, 1.1);
  const u = m.tick(dt => {
    if (G.cut) return; cool -= dt; hud.pads = pads; const t = I.my, s = I.mx, up = I.held?.a ? 1 : 0, dn = I.held?.b ? 1 : 0, f = [sin(L.yaw), cos(L.yaw)], ld = L.load;
    L.v = damp(L.v, t * (t > 0 ? 3.6 : 2.7) * (ld ? .8 : 1), Math.abs(t) > .1 ? 2.4 : 5, dt); L.st = damp(L.st, s, 7, dt);
    // the back wheels steer: the pivot is at the front axle
    const w = -L.st * L.v * .62; let ny = wrap(L.yaw + w * dt), px = L.x + f[0] * .42, pz = L.z + f[1] * .42; px += f[0] * L.v * dt; pz += f[1] * L.v * dt; let nx = px - sin(ny) * .42, nz = pz - cos(ny) * .42;
    // walls, shelves and other people's crates
    const blk = [[nx + sin(ny) * .3, nz + cos(ny) * .3, .62], [nx - sin(ny) * .75, nz - cos(ny) * .75, .62]]; if (ld) blk.push([nx + sin(ny) * 1.5, nz + cos(ny) * 1.5, .6]); let ox = 0, oz = 0, hit = 0;
    blk.forEach(([x, z, r], i) => { const y0 = i === 2 ? Y + ld.y + .1 : Y + .25, q = push(x, z, r, y0, y0 + .8); if (q.n) { ox += q.x - x; oz += q.z - z; hit = Math.max(hit, Math.abs(L.v)); if (i === 2 && Math.abs(L.v) > 1.2) smash(ld, Math.abs(L.v)); }
      for (const c of K) { if (c === ld || c.gone) continue; const dx = c.x - x, dz = c.z - z, d = hyp(dx, dz), lo = i === 2 ? ld.y : 0, hi = i === 2 ? ld.y + CH : 2.2; if (d < r + .58 && c.y < hi - .06 && c.y + CH > lo + .06) { const k = r + .58 - d; { ox -= dx / (d || 1) * k; oz -= dz / (d || 1) * k; if (Math.abs(L.v) > 1.3) { smash(c, Math.abs(L.v)); } } hit = Math.max(hit, Math.abs(L.v) * .5); } } });
    for (const r of o.racks) { const x = blk[0][0] - R.X, z = blk[0][1] - R.Z; if (Math.abs(z - r.z) < r.d / 2 + .4 && x < r.x + r.w / 2 + .45 && x > r.x - 1) { ox += r.x + r.w / 2 + .45 - x; } }
    if (hit > .5) L.v *= .35; L.x = nx + ox; L.z = nz + oz; L.yaw = ny;
    // forks
    const [tx, tz] = tipOf(); L.hv = damp(L.hv, (up - dn) * 1.35, 8, dt); let nh = clamp(L.h + L.hv * dt, .02, 3.95); { const cx = ld ? ld.x : tx, cz = ld ? ld.z : tz, top = ld ? CH : .1; for (const r of o.racks) if (cx - R.X < r.x + r.w / 2 + .45 && cx - R.X > r.x - 1.2 && Math.abs(cz - R.Z - r.z) < r.d / 2 + .3) for (const h of r.ys) if (h) { const lo = h - .14 - top; if (L.h <= lo + .02 && nh > lo) { nh = lo; L.hv = 0; } if (!ld && L.h >= h && nh < h + .02) nh = h + .02; } }
    if (!ld) {
      if (up) { let b = null; for (const c of K) { if (c.gone || c.in) continue; const dx = c.x - tx, dz = c.z - tz, dy = Math.abs(wrap(c.yaw - L.yaw)), a = Math.min(dy % (PI / 2), PI / 2 - dy % (PI / 2)); if (hyp(dx, dz) < .62 && a < .42 && L.h < c.y + .3 && nh >= c.y + .02 && L.h > c.y - .32 && !K.some(q => q !== c && !q.gone && Math.abs(q.x - c.x) < .9 && Math.abs(q.z - c.z) < .9 && q.y > c.y + .5 && q.y < c.y + CH + .3)) b = c; } if (b) { L.load = b; b.off = [b.x - tx, b.z - tz]; b.ry = wrap(b.yaw - L.yaw); nh = Math.max(nh, b.y + .03); S.clunk(); emit('buzz', 60); if (!tip++) toast('Got it. Now back out slowly', '', 3); } }
      // forks cannot go through a crate or a shelf from above or below
      for (const c of K) if (!c.gone && hyp(c.x - tx, c.z - tz) < .9 && nh > c.y + .3 && L.h <= c.y + .3 && !c.in) nh = Math.min(nh, c.y + .3);
    } else {
      const base = under(ld.x, ld.z, ld.y, ld); if (nh - .02 <= base && dn) { nh = base + .02; const v = Math.abs(L.hv); L.load = null; ld.y = base; if (v > 1.25 && base === 0 && false) smash(ld, v); S.thump(ld.x, ld.z); emit('buzz', 50); const B = o.bed; if (B && base === B.y) { let s = null, d = 1e9; for (const q of o.slots) if (!q.q) { const e = Math.abs(R.Z + q[1] - ld.z) * 4 - q[0]; if (e < d) { d = e; s = q; } } if (s && ld.k === 'lamp') { s.q = ld; ld.in = 1; ld.tx = R.X + s[0]; ld.tz = R.Z + s[1]; done++; S.win(); word(pick(['LOADED!', 'NEXT!', 'GENTLY!']), ld.x, Y + 3.2, ld.z, '#ffd23f', 1.4); o.each2?.(done, N); } else if (s) { toast(pick(['That is soap. We cannot light soap', 'Those are tax forms. Tempting, but no']), 'red', 3); S.no(); ld.tx = R.X + B.x0 - 1.6; ld.tz = ld.z; ld.y = 0; ld.x = ld.tx; } } }
      else if (nh < base) nh = base;
    }
    if (!up && !dn && !L.load) L.hv *= .8; L.h = nh;
    if (L.load) { const q = L.load; q.x = tx + sin(L.yaw) * .08; q.z = tz + cos(L.yaw) * .08; q.y = L.h - .02; q.yaw = L.yaw + q.ry; const wob = Math.abs(L.v * L.st) * (L.h > 1.6 ? 1 : .3); if (wob > 2.3) smash(q, 1.6, 'WOBBLE!'); put(q); }
    for (const c of K) if (c.in && c.tx !== undefined) { c.x = damp(c.x, c.tx, 6, dt); c.z = damp(c.z, c.tz, 6, dt); c.yaw = damp(c.yaw, Math.round(c.yaw / (PI / 2)) * PI / 2, 6, dt); put(c); }
    L.roll = damp(L.roll, L.st * L.v * .012, 5, dt); const rz = L.roll + (hit > .5 ? rr(-.02, .02) : 0); for (const [g, y] of [[body, 0], [mast, Math.max(0, L.h - 1) * .75], [fork, L.h]]) { g.position.set(L.x, Y + y, L.z); g.rotation.set(0, L.yaw, rz, 'YXZ'); }
    lampS[0] = L.x + sin(L.yaw) * .4; lampS[1] = Y + 2.1; lampS[2] = L.z + cos(L.yaw) * .4; lampS[3] = sin(L.yaw) * .82; lampS[4] = -.57; lampS[5] = cos(L.yaw) * .82;
    if (L.v < -.4 && (beep -= dt) < 0) { beep = .55; S.beep?.(); } if (Math.abs(L.v) > .3 && Math.random() < dt * 8) S.chop?.(L.x, L.z, 1);
    const have = total - broke; mt.v = clamp((have - o.need) / (total - o.need)); mt.n = `${have.toLocaleString('en-IN')} lamps whole`; mt.c = mt.v < .25 ? 'bad' : mt.v < .5 ? 'warn' : ''; if (have < o.need) m.fail('Too many broken lamps. Clay remembers everything');
    if (tm) { left -= dt; tm.v = clamp(left / o.time); tm.c = left < 25 ? 'bad' : left < 60 ? 'warn' : ''; if (left <= 0) m.fail(o.why || 'The watchman finished his tea'); }
    P().x = L.x; P().z = L.z;
  });
  try { await m.until(() => done >= N && !L.load); } finally { u(); keep(); free(); m.noMeter('lamps'); m.noMeter('tea'); m.board = null; const i = G.fxq.indexOf(FX); if (i >= 0) G.fxq.splice(i, 1); }
  return { have: total - broke, K, L, off() { for (const g of [body, mast, fork]) g.removeFromParent(); for (const q of K) q.g.removeFromParent(); m.drop(man); } };
}
void shout;
