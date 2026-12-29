// Six wheels, one eye, no sense of direction: the JhatPat Pal, and what to do about it.
import { G, emit, rr, pick } from './state.js';
import { I } from './input.js';
import { hud, toast, word, shout } from './hud.js';
import { S } from './sfx.js';
import { land, ground, push } from './phys.js';
import { clamp, damp, lerp, wrap } from './people.js';
import { P, bagMesh, spot, noMap, solid } from './kit.js';
import { carry } from './lib.js';
import { ease } from './thrill.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
const MOOD = { ok: [.35, .95, 1], stuck: [1, .8, .25], sad: [1, .35, .25], go: [.35, 1, .5], blind: [.2, .2, .25] };
export class Pal {
  constructor(m, x, z, yaw = 0, o = {}) {
    Object.assign(this, { m, x, z, yaw, y: o.y ?? ground(x, z, 3, .3), v: 0, mood: 'ok', t: rr(0, 9), lift: 0, k: o.k || 1, n: o.n || 0, hop: 0 });
    const c = o.c ?? 0xf4f1ea, d = o.d ?? 0x6a1b9a;
    this.g = bagMesh(m, b => {
      b.box(0, .24, 0, .82, .5, 1.06, c, { id: 1510, top: .92, topz: .94 }); b.box(0, .74, -.06, .78, .16, .86, d, { id: 1511, top: .86, topz: .9 }); b.box(0, .4, .52, .56, .25, .05, 0x17121f, { id: 1512 }); b.box(0, .27, .53, .7, .06, .04, d, { id: 1511 });
      for (const s of [-1, 1]) { for (const z of [-.36, 0, .36]) b.tube([s * .36, .17, z], [s * .48, .17, z], .17, 10, 0x23232b, { id: 1513 }); b.box(s * .415, .42, 0, .02, .2, .6, 0xffde21, { id: 1514 }); }
      b.tube([-.3, .85, -.34], [-.3, 1.75, -.4], .018, 4, 0x23232b, { id: 1515 }); b.poly([[-.3, 1.75, -.4], [-.3, 1.5, -.38], [-.3, 1.6, -.74]], 0xe0218a, { id: 1516 }); b.poly([[-.3, 1.75, -.4], [-.3, 1.6, -.74], [-.3, 1.5, -.38]], 0xe0218a, { id: 1516 });
      if (o.mark) { b.box(0, .9, -.06, .4, .02, .4, 0xffffff, { id: 1517 }); b.box(0, .925, -.06, .3, .01, .09, 0xd2342a, { id: 1518 }); b.box(0, .925, -.06, .09, .01, .3, 0xd2342a, { id: 1518 }); }
    });
    this.place(0);
  }
  place(dt) { this.t += dt; this.hop = Math.max(0, this.hop - dt * 2.4); const w = Math.min(1, this.v / 1.5); this.g.position.set(this.x, this.y + this.lift + Math.abs(sin(this.t * 13)) * .02 * w + sin(this.hop * PI) * .5, this.z); this.g.rotation.set(sin(this.t * 13) * .012 * w, this.yaw, sin(this.t * 9) * .015 * w + (this.tip || 0), 'YXZ'); this.g.scale.setScalar(this.k); }
  eye(fx) { const f = [sin(this.yaw), cos(this.yaw)], x = this.x + f[0] * .58 * this.k, z = this.z + f[1] * .58 * this.k, y = this.y + this.lift + .525 * this.k, c = MOOD[this.mood], b = this.t % 4.3 < .12 ? .12 : 1; const r = [f[1], -f[0]]; for (const s of [-1, 1]) { fx.quad(x + r[0] * .13 * s, y, z + r[1] * .13 * s, .15, .17 * b, 0, c, 1); fx.quad(x + r[0] * .13 * s, y, z + r[1] * .13 * s, .34, .34, 0, c, .35); } }
  get head() { return v => v.set(this.x, this.y + 1.25, this.z); }
  say(t, d = 2.2) { shout({ head: this.head }, t, d); S.ui(); }
}
export const eyes = L => { const F = fx => { for (const b of L) if (hyp(b.x - G.cam.c.position.x, b.z - G.cam.c.position.z) < 70 && b.g.visible) b.eye(fx); }; (G.fxq ||= []).push(F); return F; };

// ---- a street dog, a banana cart, a string of flowers
export function dogMesh(m, x, z, yaw, c = 0xc68b59) { const g = bagMesh(m, b => { b.egg(0, .42, 0, .17, .18, .34, c, { n: 10, m: 7, id: 1520 }); b.egg(0, .62, .36, .13, .13, .15, c, { n: 9, m: 6, id: 1521 }); b.egg(0, .57, .5, .07, .06, .1, 0xe8dcc0, { n: 7, m: 5, id: 1522 }); b.ball(0, .59, .59, .025, 0x17121f, { n: 5, m: 3 }); for (const s of [-1, 1]) { b.poly([[s * .05, .72, .34], [s * .14, .86, .3], [s * .13, .68, .34]], 0x6d4c35, { id: 1523 }); b.poly([[s * .05, .72, .34], [s * .13, .68, .34], [s * .14, .86, .3]], 0x6d4c35, { id: 1523 }); for (const q of [-.2, .2]) b.tube([s * .1, .34, q], [s * .1, 0, q + .02], .035, 5, c, { id: 1524 }); b.ball(s * .055, .655, .475, .02, 0x17121f, { n: 5, m: 3 }); } b.tube([0, .5, -.3], [0, .78, -.44], .03, 5, c, { id: 1525, r2: .012 }); }); g.position.set(x, ground(x, z, 3, .3), z); g.rotation.y = yaw; return g; }
export function fruitCart(m, x, z, yaw) { const g = bagMesh(m, b => { b.box(0, .7, 0, 1.9, .12, 1.1, 0x8a5a3b, { id: 1530 }); for (const s of [-1, 1]) for (const q of [-.45, .45]) b.tube([s * .8, .34, q], [s * .87, .34, q], .34, 10, 0x23232b, { id: 1531 }); for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) b.tube([-.75 + i * .18, .84, -.4 + k * .24], [-.7 + i * .18, .93, -.24 + k * .24], .045, 5, 0xffd23f, { id: 1532, r2: .02 }); b.tube([-.9, .8, -.5], [-.9, 2.1, -.5], .03, 5, 0x6d4c35); b.tube([.9, .8, -.5], [.9, 2.1, -.5], .03, 5, 0x6d4c35); b.poly([[-1.2, 2.15, -.9], [1.2, 2.15, -.9], [1.2, 2, .8], [-1.2, 2, .8]], 0xe0218a, { id: 1533, k: 7 }); b.poly([[-1.2, 2.14, -.9], [-1.2, 1.99, .8], [1.2, 1.99, .8], [1.2, 2.14, -.9]], 0xb01a6c, { id: 1534 }); }, false); const y = ground(x, z, 3, .3); g.position.set(x, y, z); g.rotation.y = yaw; solid(m, x, z, 1, .6, yaw, y, y + 1.4); return g; }

const lineOf = pts => { const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { len: s.at(-1), at(d) { d = clamp(d, 0, s.at(-1)); let i = 1; while (i < s.length - 1 && s[i] < d) i++; const f = (d - s[i - 1]) / (s[i] - s[i - 1] || 1), a = pts[i - 1], b = pts[i], L = s[i] - s[i - 1] || 1; return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, dx: (b[0] - a[0]) / L, dz: (b[1] - a[1]) / L }; } }; };
export { lineOf };
// ================================================================ Three robots, one street, no common sense
// H: hazards along the way: { s, kind, name, … }. Every robot stops at every one of them, politely
export async function wrangle(m, pts, o = {}) {
  const L = lineOf(pts), k = o.lvl ?? ease(m), N = o.n || 3, B = [], gap = o.gap || 26, V = o.v || 2.7;
  for (let i = 0; i < N; i++) { const s = Math.max(0, (N - 1 - i) * gap), p = L.at(s); const b = new Pal(m, p.x, p.z, Math.atan2(p.dx, p.dz), { mark: 1, n: i + 1 }); b.s = s; b.at = null; b.done = {}; b.wait = 0; B.push(b); }
  B.reverse(); B.sort((a, b) => b.s - a.s); eyes(B);
  const T = o.time ?? 150; let tm = T, home = 0, holdT = 0; const ice = m.meter('ice', o.ice || 'The ice', 1), mh = m.meter('home', o.label || 'Home'), pr = ['x', ''];
  const Z = o.hazards.map(h => { const p = L.at(h.s), r = [p.dz, -p.dx]; return Object.assign(h, { p, r, y: ground(p.x, p.z, 3, .3), off: (a, f = 0) => [p.x + r[0] * a + p.dx * f, p.z + r[1] * a + p.dz * f], t: 0, on: 1 }); });
  for (const h of Z) KIND[h.kind].make?.(m, h);
  m.board = { kind: 'wrangle', get want() { // where somebody sensible would run next
    let best = null, bs = -1; for (const b of B) if (b.at && !b.out) { const a = KIND[b.at.kind].act(b.at, b, B); if (a && b.s > bs) { bs = b.s; best = a; } } return best; }, get B() { return B; } };
  const F = fx => { for (const h of Z) KIND[h.kind].fx?.(fx, h); for (const b of B) if (b.at && !b.out) { fx.quad(b.x, b.y + 2.2 + sin(G.time * 5) * .1, b.z, .9, .9, 5, [1, .8, .25], 1); } const w = m.board?.want; if (w) { fx.quad(w.x, w.y + .12, w.z, 2.2, 2.2, 3, [1, .8, .25], .9, { flat: 0 }); } };
  G.fxq.push(F);
  const u = m.tick(dt => {
    if (G.cut) return; tm -= dt; ice.v = clamp(tm / T); ice.c = tm < T * .15 ? 'bad' : tm < T * .35 ? 'warn' : ''; mh.v = home / N; mh.n = `${o.label || 'Home'}: ${home} of ${N}`;
    for (const h of Z) { h.t -= dt; KIND[h.kind].tick?.(h, dt, m, B); }
    for (const b of B) { const id = 'pal' + b.n; if (b.at && !b.out) m.mark(id, b.x, b.z, { color: '#ffd23f', gps: false, y: b.y + .6 }); else m.unmark(id); }
    B.forEach((b, i) => {
      if (b.out) { b.place(dt); return; }
      const nx = Z.find(h => !b.done[Z.indexOf(h)] && h.s > b.s - .5), ah = B.find(q => q !== b && !q.out && q.s > b.s && q.s - b.s < 2.6); let go = V; b.at = null; b.mood = 'ok';
      if (nx) { const K = KIND[nx.kind], d = nx.s - b.s; if (d < 2.4) { if (K.open(nx, b)) { if (d < .3) { b.done[Z.indexOf(nx)] = 1; K.pass?.(nx, b); } } else { go = 0; b.at = nx; b.mood = K.mood || 'stuck'; if ((b.wait -= dt) <= 0) { b.wait = rr(4, 6); b.say(pick(K.say)); } } } }
      if (ah) go = 0;
      b.v = damp(b.v, go, 5, dt); b.s += b.v * dt; const p = L.at(b.s); b.x = p.x; b.z = p.z; b.yaw = wrap(b.yaw + wrap(Math.atan2(p.dx, p.dz) - b.yaw) * Math.min(1, 7 * dt)); const gy = ground(p.x, p.z, b.y + 1, .3); b.y = damp(b.y, gy, 12, dt); b.place(dt);
      if (b.s >= L.len - .4) { b.out = 1; b.v = 0; b.mood = 'go'; b.hop = 1; home++; S.win(); word('DING!', b.x, b.y + 2, b.z, '#ffd23f', 1.4); b.say(pick(['Delivered! Five stars! Ding!', 'I have arrived! Did you miss me? Ding!']), 2.6); o.home?.(b, home); }
      void i;
    });
    // hands: whatever is nearest and needs doing
    let a = null, ad = 2.1; for (const h of Z) { const q = KIND[h.kind].act(h, B.find(b => b.at === h) || null, B); if (q) { const d = hyp(q.x - P().x, q.z - P().z); if (d < ad) { ad = d; a = q; } } }
    if (a) { pr[1] = a.label; hud.extra = pr; if (a.hold) { if (I.actHold) { holdT += dt; m.noMeter2 = 1; const mm = m.meter('hold', a.label); mm.v = clamp(holdT / a.hold); if (holdT >= a.hold) { holdT = 0; m.noMeter('hold'); a.f(); I.act = false; } } else if (holdT > 0) { holdT = Math.max(0, holdT - dt * 2); if (!holdT) m.noMeter('hold'); } } else if (I.act) { I.act = false; a.f(); } } else { if (hud.extra === pr) hud.extra = null; if (holdT) { holdT = 0; m.noMeter('hold'); } }
    if (tm <= 0) m.fail(o.why || 'The ice has melted. So has the medicine');
  });
  G.cam.zoom = 1.45; m.un.push(() => { G.cam.zoom = 1; });
  try { await m.until(() => home >= N); } finally { u(); G.cam.zoom = 1; for (const b of B) m.unmark('pal' + b.n); hud.extra = null; m.noMeter('ice'); m.noMeter('home'); m.noMeter('hold'); m.board = null; const j = G.fxq.indexOf(F); if (j >= 0) G.fxq.splice(j, 1); carry(null); }
  return B;
}
const near = (x, z, y, label, f, o = {}) => ({ x, z, y, label, f, ...o });
const KIND = {
  cow: { say: ['Excuse me, large object. Ding!', 'Obstacle has eyelashes.', 'Would the obstacle like a coupon?'],
    make(m, h) { const [x, z] = h.off(0, 1.4), c = h.c = { x, z, y: h.y, rot: Math.atan2(h.r[0], h.r[1]), t: 0, i: 99 }; G.cows.push(c); m.un.push(() => { const i = G.cows.indexOf(c); if (i >= 0) G.cows.splice(i, 1); }); const [cx, cz] = h.off(h.side * 8.4, 5); fruitCart(m, cx, cz, Math.atan2(h.p.dx, h.p.dz)); h.cart = h.off(h.side * 6.9, 5); h.mk = 0; },
    open: h => h.gone,
    act(h, b) { if (h.gone) return null; if (!b && !h.got) return null; return h.got ? near(h.c.x - h.p.dx * 1.6, h.c.z - h.p.dz * 1.6, h.y, 'Offer her a banana', () => { h.got = 0; h.gone = 1; h.k = 0; carry(null); S.moo(h.c.x, h.c.z); word('MOO.', h.c.x, h.y + 2.6, h.c.z, '#ffffff', 1.3); }) : near(...h.cart, h.y, 'Buy a banana', () => { h.got = 1; carry(1); S.coin?.(); S.pick(); }); },
    tick(h, dt) { if (h.gone && h.k < 1) { h.k = Math.min(1, h.k + dt / 2.2); const [x, z] = h.off(h.side * 7 * h.k, 1.4); h.c.x = x; h.c.z = z; h.c.rot = Math.atan2(h.r[0] * h.side, h.r[1] * h.side); h.c.t = h.k < 1 ? G.time : 0; } } },
  light: { say: ['The little man is red.', 'I am waiting for the little man.', 'I could wait for ever. Ding!'],
    make(m, h) { const [x, z] = h.off(h.side * 6.4); h.pole = h.off(h.side * 5.3); const g = bagMesh(m, b => { b.cyl(0, 0, 0, .08, 3, 7, 0x2f4858, { id: 1540 }); b.box(0, 2.6, .05, .42, .95, .3, 0x17121f, { id: 1541 }); b.box(0, 1.05, .1, .2, .3, .12, 0xffd23f, { id: 1542 }); b.ball(0, 1.2, .17, .05, 0xd2342a, { n: 7, m: 4, id: 1543 }); }, false); g.position.set(x, h.y, z); g.rotation.y = Math.atan2(-h.r[0] * h.side, -h.r[1] * h.side); h.gx = [x - h.r[0] * h.side * .22, z - h.r[1] * h.side * .22]; },
    open: h => h.t > 0,
    act: (h, b) => b && h.t <= 0 ? near(...h.pole, h.y, 'Press the button', () => { h.t = 6.5; S.pick(); word('GREEN!', ...[h.gx[0], h.y + 3.6, h.gx[1]], '#43c06d', 1.2); }) : null,
    fx(fx, h) { const g = h.t > 0 && (h.t > 2 || sin(G.time * 16) > 0); fx.quad(h.gx[0], h.y + (g ? 2.85 : 3.3), h.gx[1], .8, .8, 0, g ? [.3, 1, .45] : [1, .3, .25], .9); fx.quad(h.gx[0], h.y + (g ? 2.85 : 3.3), h.gx[1], .3, .3, 0, [1, 1, 1], .9); } },
  hole: { say: ['The road has stopped.', 'I am not a boat. Ding!', 'Recalculating the road.'],
    make(m, h) { const a = Math.atan2(h.p.dx, h.p.dz), [x, z] = h.off(0, 1.7); const g = bagMesh(m, b => { b.box(0, .02, 0, 9.4, .03, 1.7, 0x3a2c28, { id: 1550 }); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b.egg(-4 + i, .1, s * 1.05, .5, .2, .3, 0x8a6a4a, { n: 7, m: 4, id: 1551 }); for (const s of [-1, 1]) { b.lathe(s * 4.4, 0, 1.6, [[.28, 0], [.28, .04], [.07, .7], [0, .7]], 8, 0xff7b00, { id: 1552 }); } }, false); g.position.set(x, h.y + .02, z); g.rotation.y = a; const pl = h.pl = bagMesh(m, b => b.box(0, 0, 0, 1.5, .1, 3.2, 0xb5895a, { id: 1553 })); const [px, pz] = h.off(h.side * 7, 0); pl.position.set(px, h.y + .3, pz); pl.rotation.set(0, a, .1); h.stack = h.off(h.side * 5.7, 0); h.cen = [x, z]; h.ang = a; },
    open: h => h.laid,
    act(h, b) { if (h.laid) return null; if (!b && !h.got) return null; return h.got ? near(...h.off(1.3, -.4), h.y, 'Lay the plank', () => { h.got = 0; h.laid = 1; carry(null); h.pl.visible = true; h.pl.position.set(h.cen[0], h.y + .14, h.cen[1]); h.pl.rotation.set(0, h.ang, 0); S.clunk(); word('THUNK!', h.cen[0], h.y + 1.6, h.cen[1], '#ffd23f', 1.2); }) : near(...h.stack, h.y, 'Take the plank', () => { h.got = 1; h.pl.visible = false; carry(1); S.pick(); }); } },
  dog: { say: ['Help. I am being licked.', 'It is on me. It is ON me. Ding!', 'Is this a review?'], mood: 'sad',
    make(m, h) { const [x, z] = h.off(-1.2, .4); h.g = dogMesh(m, x, z, 1); h.hx = h.off(-1.9, .2); h.t = 0; },
    open: h => h.t > 0,
    act: (h, b) => b && h.t <= 0 ? near(...h.hx, h.y, 'Tickle her tummy', () => { h.t = 7; S.pick(); word('HA HA HAFF!', h.g.position.x, h.y + 1.5, h.g.position.z, '#ffd23f', 1.3); }, { hold: .9 }) : null,
    tick(h, dt, m, B) { const b = B.find(q => q.at === h), g = h.g; if (h.t > 0) { g.rotation.z = damp(g.rotation.z, 2.7, 6, dt); g.position.y = h.y + .24; return; } g.rotation.z = damp(g.rotation.z, 0, 8, dt); if (b) { const a = G.time * 2.4, x = b.x + sin(a) * 1.15, z = b.z + cos(a) * 1.15; g.rotation.y = Math.atan2(b.x - x, b.z - z) + .5; g.position.set(x, h.y + Math.abs(sin(G.time * 9)) * .16, z); if (Math.random() < dt * .8) S.woof?.(x, z); } else { const [x, z] = h.off(-1.2, .4); g.position.set(damp(g.position.x, x, 3, dt), h.y, damp(g.position.z, z, 3, dt)); } } },
  flower: { say: ['I am married?', 'Everything is orange now.', 'I cannot see. It smells wonderful. Ding!'], mood: 'blind',
    make(m, h) { const [x, z] = h.off(h.side * 3.2, .6), a = h.a = m.actor('w2', x, z, Math.atan2(-h.r[0] * h.side, -h.r[1] * h.side), { tint: { 2: '#e0218a', 7: '#ffd23f' } }); a.brain = null; a.nm = ''; h.F = new Map(); },
    open: (h, b) => b.wiped === h,
    act: (h, b) => b && b.garl === h ? near(b.x + h.p.dx * 1.25, b.z + h.p.dz * 1.25, h.y, 'Take the flowers off its eye', () => { b.wiped = h; const g = h.F.get(b); if (g) g.visible = false; S.pick(); b.hop = 1; b.say('Oh! You are not a door. Ding!'); }) : null,
    tick(h, dt, m, B) { const b = B.find(q => q.at === h); if (b && b.garl !== h) { b.garl = h; h.a.play('happy'); shout(h.a, pick(['Bless you, little one!', 'First time on our street!', 'So thin! Eat something!']), 2.4); const g = bagMesh(m, q => { for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; q.ball(sin(a) * .36, .56 + cos(a) * .24, .56, .1, i % 3 ? 0xff9f1c : 0xffd23f, { n: 6, m: 4, id: 1560 + i % 2 }); } }); h.F.set(b, g); S.pick(); } for (const [q, g] of h.F) if (g.visible) { g.position.copy(q.g.position); g.rotation.copy(q.g.rotation); } } },
  cricket: { say: ['I will wait for the end of the over.', 'Is it always this long? Ding!', 'HOWZAT means what?'],
    make(m, h) { const [bx, bz] = h.off(-3.4, 2.4), [wx, wz] = h.off(3.6, 2.4), a = h.bat = m.actor('pintu', bx, bz, Math.atan2(h.r[0], h.r[1])), w = h.bow = m.actor('m2', wx, wz, Math.atan2(-h.r[0], -h.r[1]), { scale: .8, tint: { 2: '#8ecae6' } }); for (const q of [a, w]) { q.brain = null; q.nm = ''; } const g = bagMesh(m, b => { for (const s of [-.16, 0, .16]) b.cyl(s, 0, 0, .025, .75, 5, 0xe9d8a6, { id: 1570 }); }, false); const [sx, sz] = h.off(-4.1, 2.4); g.position.set(sx, h.y, sz); g.rotation.y = Math.atan2(h.p.dx, h.p.dz); h.ball = h.off(h.side * 7.5, 9); h.bm = bagMesh(m, b => b.ball(0, .09, 0, .09, 0xd2342a, { n: 7, m: 5, id: 1571 })); h.bm.position.set(h.ball[0], h.y, h.ball[1]); },
    open: h => h.over,
    act(h, b) { if (h.over) return null; if (!b && !h.got) return null; return h.got ? near(h.bow.x - h.r[0] * .9, h.bow.z - h.r[1] * .9, h.y, 'Bowl the last ball', () => { h.got = 0; h.over = 1; carry(null); h.bm.visible = false; h.bat.play('sad'); h.bow.play('happy'); S.win(); word('BOWLED!', h.bat.x, h.y + 2.4, h.bat.z, '#ffd23f', 1.5); shout(h.bat, 'That was a NO BALL!', 2.4); h.bat.go?.([h.off(-6.4, 3)], 2); h.bow.go?.([h.off(6.2, 3)], 2); }) : near(...h.ball, h.y, 'Get the ball', () => { h.got = 1; h.bm.visible = false; S.pick(); }); } },
};

// ================================================================ One voice, forty robots: everybody moves at once
// map: strings, # wall, . floor, o robot, X the road to keep clear, C a cow-shaped obstacle, = yard (where they should end)
export async function herdBots(m, R, map, o = {}) {
  const start = map; map = map.map(r => r.replace(/O/g, 'X').replace(/o/g, '.')); const rows = map.length, cols = map[0].length, S0 = o.cell || 2.1, W = (c, r) => [R.x + (c - (cols - 1) / 2) * S0, R.z + (r - (rows - 1) / 2) * S0], cell = (c, r) => map[r]?.[c] ?? '#', B = [];
  const wall = bagMesh(m, b => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const [x, z] = W(c, r), q = cell(c, r), X = x - R.x, Z = z - R.z; if (q === '#') { b.box(X, 0, Z, S0 * .98, .62, S0 * .98, 0x23232b, { id: 1580 }); b.box(X, .62, Z, S0 * .98, .16, S0 * .98, 0xffb21f, { id: 1581 }); for (const k of [-.3, .3]) b.box(X + k * S0, .785, Z, S0 * .16, .012, S0 * .9, 0x23232b, { id: 1582 }); } else if (q === 'X') b.box(X, .05, Z, S0, .03, S0, (c + r) % 2 ? 0xe9e4da : 0xc9302a, { id: 1586 + (c + r) % 2 }); else b.box(X, .05, Z, S0, .03, S0, q === '=' ? 0x43c06d : (c + r) % 2 ? 0x7b80a6 : 0x6c7198, { id: 1584 + (c + r) % 2 }); } }, false); wall.position.set(R.x, R.y, R.z); for (const k of [-1, 1]) spot(m, [R.x + k * cols * S0 * .28, R.y + 13, R.z + 5], [R.x + k * cols * S0 * .2, R.y, R.z - .5], .5, .3);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if ('oO'.includes(start[r][c])) { const [x, z] = W(c, r), b = new Pal(m, x, z, 0, { y: R.y, k: .92 }); b.c = c; b.r = r; b.fx = x; b.fz = z; B.push(b); }
  const E = eyes(B), used = () => new Set(B.map(b => b.c + ',' + b.r)); let mv = 0, moving = 0, D = [0, 0], hist = [], ok = 0, pr = ['b', 'Take it back'], held = 0;
  const DN = { '0,-1': 'UP', '0,1': 'DOWN', '-1,0': 'LEFT', '1,0': 'RIGHT' }, flip = o.flip || 1; // flip: the camera looks the other way
  hud.stick = 'Tell them all: left, right, up or down'; P().locked = true; const mt = m.meter('clear', o.label || 'The road'), ms = o.max ? m.meter('says', 'Words left', 1) : null; hud.extra2 = pr;
  m.board = { kind: 'herd', get busy() { return moving > 0; }, get n() { return mv; } };
  const goal = b => o.goal ? o.goal === cell(b.c, b.r) : cell(b.c, b.r) !== 'X';
  const cmd = (dx, dz) => { hist.push(B.map(b => [b.c, b.r])); const order = [...B].sort((a, b) => (b.c - a.c) * dx + (b.r - a.r) * dz), occ = used(); let any = 0; for (const b of order) { let n = 0; occ.delete(b.c + ',' + b.r); while (n < 20 && cell(b.c + dx, b.r + dz) !== '#' && !occ.has((b.c + dx) + ',' + (b.r + dz))) { b.c += dx; b.r += dz; n++; } occ.add(b.c + ',' + b.r); if (n) any = Math.max(any, n); b.yaw2 = Math.atan2(dx, dz); [b.tx, b.tz] = W(b.c, b.r); b.fx = b.x; b.fz = b.z; } if (!any) { hist.pop(); S.no(); return; } mv++; D = [dx, dz]; moving = .22 + any * .09; for (const b of B) { b.mt = 0; b.md = moving; } o.voice?.(DN[dx + ',' + dz], mv); S.whoosh(.12); emit('buzz', 60); };
  const mp = noMap(m), u = m.tick(dt => {
    if (G.cut) return; hud.extra2 = hist.length ? pr : null; moving -= dt; if (Math.abs(I.mx) < .4 && Math.abs(I.my) < .4) held = 0;
    for (const b of B) { if (b.tx !== undefined && b.mt < b.md) { b.mt += dt; const k = clamp(b.mt / b.md), e = k * k * (3 - 2 * k); b.x = lerp(b.fx, b.tx, e); b.z = lerp(b.fz, b.tz, e); b.v = 3; if (k >= 1) b.v = 0; b.yaw = wrap(b.yaw + wrap(b.yaw2 - b.yaw) * Math.min(1, 14 * dt)); } else b.v = 0; b.mood = goal(b) ? 'go' : 'ok'; b.place(dt); }
    const n = B.filter(goal).length; mt.v = n / B.length; mt.n = `${o.label || 'Out of the road'}: ${n} of ${B.length}`; if (ms) { ms.v = clamp(1 - mv / o.max); ms.n = `Words left: ${Math.max(0, o.max - mv)}`; ms.c = o.max - mv < 3 ? 'bad' : ''; }
    if (moving <= 0) {
      if (n === B.length) { ok += dt; } else { ok = 0; if (o.max && mv >= o.max) { m.fail(o.why || 'Leela has lost her voice'); return; } }
      const x = Math.abs(I.mx) > .55 ? Math.sign(I.mx) : 0, y = !x && Math.abs(I.my) > .55 ? Math.sign(I.my) : 0; if ((x || y) && !held && n < B.length) { held = 1; cmd(x * flip, -y * flip); }
      if (I.press.has('b') && hist.length) { const q = hist.pop(); mv = Math.max(0, mv - 1); B.forEach((b, i) => { [b.c, b.r] = q[i]; b.fx = b.x; b.fz = b.z; [b.tx, b.tz] = W(b.c, b.r); b.mt = 0; b.md = .25; }); moving = .25; S.page(); }
    }
  });
  try { await m.until(() => ok > .35); } finally { u(); mp(); hud.stick = ''; hud.extra2 = null; P().locked = false; m.board = null; m.noMeter('clear'); m.noMeter('says'); }
  void D; void E; return { B, wall, moves: mv };
}
void push; void toast; void land;
