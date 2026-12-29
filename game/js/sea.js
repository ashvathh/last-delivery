// Boats after you, boats you are after, and one very bright lamp.
import { G, rr, pick } from './state.js';
import { I } from './input.js';
import { toast, word, markers, hud } from './hud.js';
import { S } from './sfx.js';
import { land } from './phys.js';
import { clamp, lerp, wrap } from './people.js';
import { giveRider } from './life.js';
import { P, bagMesh } from './kit.js';
import { bikeAt } from './ch1.js';
import { ease } from './thrill.js';
import { isle } from './isle.js';
import { live } from './marks.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;

// a boat to steer, with Toofan tied down in the front, being brave
export function aboard(m, x, z, yaw, o = {}) {
  const b = m.car(o.type || 'boat', x, z, yaw, o.color ?? 0xd2342a), k = G.bike;
  if (o.type === 'rowboat') oars(m, b);
  b.y = .2;
  if (P().car) P().leave(true);
  P().enter(b, true);
  G.cam.snap(yaw);
  P().stay = true;
  m.noBike = 1;
  if (o.bike) {
    k.hide = false;
    k.ghost = true;
    const u = m.tick(() => {
      if (P().car !== b) return;
      const f = .9;
      Object.assign(k, { x: b.x + sin(b.yaw) * f, z: b.z + cos(b.yaw) * f, y: b.y + .32 + sin(b.pitch) * -f, yaw: b.yaw, pitch: b.pitch, roll: b.roll, v: 0, vx: 0, vz: 0, lean: 0 });
    });
    m.un.push(() => { u(); k.ghost = false; });
  }
  const end = o.end || [-60, 700, 0]; // where you are put down when it is over
  m.un.push(() => {
    if (P().car !== b) return;
    P().stay = false;
    P().leave(true);
    P().put(...end);
    if (o.bike) bikeAt(end[0] + 1.6, end[1] + 2, end[2]);
  });
  return b;
}
export const ashore = (m, b, end) => { P().stay = false; P().leave(true); P().put(...end); G.cam.snap(end[2]); m.dropCar(b); G.bike.ghost = false; };

// two oars and an opinion about engines
export function oars(m, b) {
  const L = [-1, 1].map(s => bagMesh(m, q => { q.tube([0, 0, 0], [s * 2.2, -.5, 0], .035, 6, 0xb5895a, { id: 1500 }); q.box(s * 2.45, -.68, 0, .5, .24, .05, 0xb5895a, { id: 1501 }); q.tube([0, 0, 0], [-s * .7, .16, 0], .035, 6, 0xb5895a, { id: 1500 }); })); let k = 0;
  m.tick(dt => { k += dt * (1.2 + Math.abs(b.v) * .42); L.forEach((g, i) => { const s = i ? 1 : -1; g.visible = !b.hide && !b.gone; g.position.set(b.x + cos(b.yaw) * s * 1.02 + sin(b.yaw) * .35, b.y + .62, b.z - sin(b.yaw) * s * 1.02 + cos(b.yaw) * .35); const w = Math.min(1, Math.abs(b.v) / 1.5); g.rotation.set(0, b.yaw + s * sin(k * 2) * .5 * w, s * (.1 + cos(k * 2) * .16 * w), 'YXZ'); }); });
}
// anything with an engine that floats: go for a point, stay off the rocks and the beach
function helm(c, tx, tz, dt, o = {}) {
  let a = wrap(Math.atan2(tx - c.x, tz - c.z) - c.yaw), turn = clamp(-a * 1.8, -1, 1);
  const v = Math.max(5, c.v), bad = (q, d) => { const x = c.x + sin(c.yaw + q) * d, z = c.z + cos(c.yaw + q) * d; if (land(x, z) > -1) return true; for (const r of isle.reef) if (hyp(r.x - x, r.z - z) < r.r + 2.6) return true; return false; };
  if (bad(0, v * .9) || bad(0, v * 1.7)) turn = bad(.6, v * 1.2) && !bad(-.6, v * 1.2) ? 1 : -1;
  c.turn = turn;
  c.gas = o.gas ?? 1;
  c.brake = 0;
  c.step(dt);
}
const black = (m, x, z, yaw, o = {}) => { const c = m.car('boat', x, z, yaw, o.color ?? 0x23232b, { noEnter: 1, phys: 1 }); c.y = .2; giveRider(c); return c; };
export { helm, black };

// buoys: the way through the teeth, and a push from the current if you take them
export async function channel(m, L, o = {}) {
  let i = 0, boost = 0;
  const b = P().car, F = fx => { for (let k = i; k < Math.min(L.length, i + 2); k++) for (const s of [-1, 1]) { const g = L[k], q = L[Math.max(0, k - 1)], a = Math.atan2(g[0] - q[0], g[1] - q[1]) + (k ? 0 : 1e-9), x = g[0] + cos(a) * 6.5 * s, z = g[1] - sin(a) * 6.5 * s; fx.quad(x, 1 + sin(G.time * 2 + k) * .15, z, 2, 2, 0, s < 0 ? [1, .3, .25] : [.3, 1, .5], k === i ? 1 : .4); fx.quad(x, .9, z, .8, .8, 6, [1, 1, 1], k === i ? 1 : .4); } };
  (G.fxq ||= []).push(F);
  const u = m.tick(dt => { boost -= dt; b.mods.top = boost > 0 ? 1.4 : o.top ?? 1; b.mods.acc = boost > 0 ? 2 : 1; });
  try {
    for (i = 0; i < L.length; i++) {
      m.goal(o.goal ? o.goal(i, L.length) : `Between the lights! ${i} of ${L.length}`);
      m.mark('go', L[i][0], L[i][1], { color: '#43c06d', gps: false, y: .6 });
      await m.until(() => hyp(P().x - L[i][0], P().z - L[i][1]) < (o.r ?? 8.5));
      boost = 1.5;
      S.pick();
      S.splash(.4);
      o.each?.(i);
    }
  } finally { u(); b.mods.top = b.mods.acc = 1; m.unmark('go'); const k = G.fxq.indexOf(F); if (k >= 0) G.fxq.splice(k, 1); }
}

// a launch on its rounds, with a lamp on its nose
export function patrol(m, W, o = {}) {
  const k = ease(m), c = black(m, W[0][0], W[0][1], Math.atan2(W[1][0] - W[0][0], W[1][1] - W[0][1])), R = o.r ?? 7.5; let i = 1;
  const q = { c, seen: false };
  c.mods.top = (o.speed ?? .62) + k * .1;
  m.tick(dt => {
    if (c.gone) return;
    const [x, z] = W[i % W.length];
    if (hyp(x - c.x, z - c.z) < 12) i++;
    helm(c, x, z, dt);
    q.a = c.yaw + sin(G.time * .8 + W[0][0]) * .7;
    q.x = c.x + sin(q.a) * 17;
    q.z = c.z + cos(q.a) * 17;
    q.seen = hyp(P().x - q.x, P().z - q.z) < R || hyp(P().x - c.x, P().z - c.z) < 6;
  });
  const F = fx => { if (c.gone || q.x === undefined) return; const col = q.seen ? [1, .45, .3] : [1, .95, .7]; fx.quad(q.x, .35, q.z, R * 2.1, R * 2.1, 0, col, .85, { flat: 0 }); fx.quad(q.x, .4, q.z, R * 1.7, R * 1.7, 3, col, .5, { flat: 0 }); for (let j = 1; j < 6; j++) { const f = j / 6; fx.quad(lerp(c.x, q.x, f), 1.6 - f, lerp(c.z, q.z, f), 1 + f * 7, 1 + f * 7, 0, col, .1); } };
  (G.fxq ||= []).push(F);
  return q;
}
export function lookoutFor(m, L, o = {}) { // everybody's lamps, one meter
  const mt = m.meter('lamp', 'They see you'); let v = 0;
  return m.tick(dt => { if (G.cut) return; const s = L.some(q => q.seen); v = clamp(v + (s ? .5 + ease(m) * .3 : -.22) * dt); mt.v = v; mt.c = v > .6 ? 'bad' : v > .25 ? 'warn' : ''; G.blips = L.map(q => ({ x: q.c.x, z: q.c.z, c: '#ff5b4a', s: 7 })); if (v >= 1) { S.alert(); m.fail(o.why || 'The launches have you in their lamps'); } });
}

// they are behind you and they have bigger engines
export async function seaChase(m, o) {
  const k = o.lvl ?? ease(m), L = [], [tx, tz] = o.to, b = P().car, mt = m.meter('grab', 'Boarding'), D0 = hyp(tx - b.x, tz - b.z); let v = 0, n = 0, more = o.more ? o.more.map(e => [...e]) : [[.35, 1], [.65, 1]];
  const add = (x, z) => { const c = black(m, x, z, Math.atan2(b.x - x, b.z - z)); c.n = n++; c.base = (o.top ?? 1.0) + Math.min(.16, k * .1) - m.fails * .04; L.push(c); };
  const spawn = () => { for (let i = 0; i < 14; i++) { const a = b.yaw + PI + rr(-1, 1) * (.3 + i * .15), d = 34 + i, x = b.x + sin(a) * d, z = b.z + cos(a) * d; if (land(x, z) < -2.5 && !isle.reef.some(r => hyp(r.x - x, r.z - z) < r.r + 4)) return add(x, z); } };
  m.goal(o.goal);
  if (!o.quietMark) m.mark('go', tx, tz, { color: '#f7a516', gps: false, y: .8 });
  for (let i = 0; i < (o.n ?? 2); i++) spawn();
  S.alert();
  if (o.chat) m.chat(o.chat);
  const u = m.tick(dt => {
    let near = 1e9;
    for (const c of L) {
      const d = hyp(c.x - b.x, c.z - b.z), s = c.n % 2 ? 1 : -1, w = d < 26 ? 3.2 : 0;
      c.mods.top = d > 45 ? 1.35 : d < 10 && (b.x - c.x) * sin(b.yaw) + (b.z - c.z) * cos(b.yaw) > 3 && sin(G.time * .8 + c.n * 2.4) < .55 ? Math.min(c.base, b.v * .93 / c.sp.top) : c.base; // they hang on your wake, then make a dash for it
      helm(c, b.x + b.vx * .5 + cos(b.yaw) * w * s, b.z + b.vz * .5 - sin(b.yaw) * w * s, dt);
      if (d > 95) { const x = b.x - sin(b.yaw) * 40, z = b.z - cos(b.yaw) * 40; if (land(x, z) < -2.5) Object.assign(c, { x, z, yaw: b.yaw, vx: b.vx, vz: b.vz }); }
      near = Math.min(near, d);
    }
    v = clamp(v + (near < 5 ? .26 + k * .14 : -.3) * dt);
    mt.v = v;
    mt.c = v > .6 ? 'bad' : v > .3 ? 'warn' : '';
    G.blips = L.map(c => ({ x: c.x, z: c.z, c: '#ff5b4a', s: 7 }));
    if (v >= 1) m.fail(o.caught || 'They climbed aboard, and they did not take off their shoes');
  });
  try {
    if (o.via) channel(m, o.via, { goal: () => o.goal, top: 1, r: 10 }).then(() => m.mark('go', tx, tz, { color: '#f7a516', gps: false, y: .8 })).catch(() => { });
    await m.until(() => { const f = 1 - hyp(tx - b.x, tz - b.z) / D0; for (const e of more) if (!e.used && f > e[0]) { e.used = 1; for (let i = 0; i < e[1]; i++) spawn(); S.horn(b.x, b.z, 'truck'); } return hyp(tx - b.x, tz - b.z) < (o.r ?? 9); });
    word(o.seal || 'SHAKE IT OFF!', undefined, 0, 0, '#ffd23f', 1.8);
    if (o.safe) toast(o.safe, 'gold');
    S.gate();
  } finally { u(); m.noMeter('grab'); m.unmark('go'); G.blips = []; for (const c of L) m.dropCar(c); }
}

// the other way round: he runs, you catch up, and he throws furniture
export async function seaHunt(m, W, o = {}) {
  const k = o.lvl ?? ease(m), b = P().car, c = black(m, ...(o.at || [b.x + sin(b.yaw) * 45, b.z + cos(b.yaw) * 45]), b.yaw, { color: o.color ?? 0x3a0f16 }), mt = m.meter('grab', 'Catching up'), junk = []; let i = o.i ?? 0, v = 0, slips = o.slips ?? 1 + Math.round(k * 2), burst = 2, drop = 4, far = 0, run = 0;
  m.goal(o.goal || 'Stay with him!');
  const u = m.tick(dt => {
    const [x, z] = W[i % W.length], d = hyp(c.x - b.x, c.z - b.z);
    if (hyp(x - c.x, z - c.z) < 16) i++;
    c.mods.top = burst > 0 ? 1.4 : (d > 45 ? .66 : .8 + Math.min(.1, k * .08)) - m.fails * .03 - clamp((run - 45) / 60) * .25;
    burst -= dt;
    run += dt;
    helm(c, x, z, dt);
    markers.set('go', { x: c.x, z: c.z, y: 1.4, big: 1, color: '#d2342a', icon: '!' });
    if ((drop -= dt) < 0 && d < 50 && d > 8) {
      drop = lerp(6, 3.4, clamp(k));
      const y = .1, X = c.x - sin(c.yaw) * 4, Z = c.z - cos(c.yaw) * 4, g = bagMesh(m, q => { q.box(0, 0, 0, 1.5, 1.1, 1.5, 0xb5895a, { id: 1100 }); q.box(0, .4, 0, 1.56, .2, 1.56, 0x6d4c35, { id: 1101 }); });
      g.position.set(X, y, Z);
      g.rotation.y = rr(0, 6);
      junk.push({ x: X, z: Z, g });
      word(pick(['PLOP!', 'SPLOSH!', 'GLUG!']), X, 2, Z, '#8fd6ea', .8);
      S.splash(.4);
    }
    for (const q of junk) if (!q.hit && hyp(q.x - b.x, q.z - b.z) < 2.4) { q.hit = 1; b.vx *= .62; b.vz *= .62; b.v *= .62; G.cam.add(.6); word('BONK!', undefined, 0, 0, '#ff7a6b', 1); q.g.visible = false; }
    v = clamp(v + (d < 15 ? .34 - Math.min(.12, k * .08) : -.04) * dt);
    mt.v = v;
    G.blips = [{ x: c.x, z: c.z, c: '#ff5b4a', s: 8 }];
    far = d > 150 ? far + dt : 0;
    if (far > 6) m.fail(o.lost || 'He got away into the dark');
    if (v >= 1 && slips > 0) { slips--; v = .1; burst = 3; S.horn(c.x, c.z, 'truck'); toast(pick(['He has a second engine!', 'So close!', 'He cut the anchor loose!']), '', 2.2); }
  });
  try { await m.until(() => v >= 1); word('GOTCHA!', undefined, 0, 0, '#ffd23f', 2); S.gate(); } finally { u(); m.noMeter('grab'); markers.delete('go'); G.blips = []; }
  return c;
}

// The lamp room: turn the light. Friends can only move where they can see; everybody else can only move where you cannot.
export async function keeper(m, o) {
  const { x, z, y } = live.ilight, k = ease(m), T = o.land || [128, 905], F = [], E = []; let home = 0, lost = 0, t = 0, wave = 0;
  const pend = o.friends.map(f => ({ ...f })), bad = (o.foes || []).map(f => ({ ...f }));
  isle.hand = 1; isle.lit = 1; isle.beam = o.a0 ?? 1.9; isle.reach = 200;
  let reach = 150;
  P().locked = true;
  hud.stick = 'Turn the lamp';
  P().put(x + sin(isle.beam) * -2.8, z + cos(isle.beam) * -2.8, isle.beam, y);
  G.cam.shot = { f(dt, c) { const a = isle.beam, bx = x + sin(a) * reach, bz = z + cos(a) * reach; c.position.set(x - sin(a) * 13, y + 11, z - cos(a) * 13); c.lookAt(lerp(x, bx, .62), y * .2, lerp(z, bz, .62)); c.fov = 56; } };
  const from = (a, d) => [x + sin(a) * d, z + cos(a) * d], lit = c => { const d = hyp(c.x - x, c.z - z), a = Math.abs(wrap(Math.atan2(c.x - x, c.z - z) - isle.beam)); return a * d < 15 && Math.abs(d - reach) < 46; };
  const mt = m.meter('home', 'Boats home'), F2 = fx => {
    const a = isle.beam, bx = x + sin(a) * reach, bz = z + cos(a) * reach;
    fx.quad(bx, .5, bz, 34, 34, 0, [1, .95, .66], .8, { flat: 0 }); fx.quad(bx, .55, bz, 30, 30, 3, [1, 1, .85], .55, { flat: 0 });
    for (const c of F) fx.quad(c.x, c.y + 3.4, c.z, 2.2, 2.2, 0, c.on ? [.4, 1, .6] : [1, .8, .3], 1);
    for (const c of E) fx.quad(c.x, c.y + 3.4, c.z, 2.4, 2.4, 0, [1, .25, .2], 1);
  };
  (G.fxq ||= []).push(F2);
  m.goal(o.goal || 'Turn the lamp. Light the way in for the fishing boats');
  toast('{s} turns the light, and moves it nearer or farther', '', 7);
  const u = m.tick(dt => {
    t += dt;
    isle.beam = wrap(isle.beam - I.mx * 1.15 * dt);
    reach = clamp(reach + -I.my * -90 * dt, 70, 235);
    isle.reach = reach;
    for (const f of [...pend]) if (t > f.t) { pend.splice(pend.indexOf(f), 1); const [X, Z] = from(f.a, f.d ?? 215), c = m.car('boat', X, Z, f.a + PI, pick([0x1d6fa5, 0xd2342a, 0xf2c14e, 0x2f9e5b]), { noEnter: 1, phys: 1 }); c.y = .2; giveRider(c); c.on = 0; F.push(c); S.horn(X, Z, 'scooter'); }
    for (const f of [...bad]) if (t > f.t) { bad.splice(bad.indexOf(f), 1); const [X, Z] = from(f.a, f.d ?? 225), c = black(m, X, Z, f.a + PI); c.daze = 0; E.push(c); if (!wave++) toast('Black launches! Put the light in their eyes', 'red', 4); }
    for (const c of [...F]) {
      const on = lit(c); c.on = on ? 1.2 : Math.max(0, c.on - dt);
      c.mods.top = 1.2; c.mods.acc = 2.2; helm(c, ...T, dt, { gas: c.on > 0 ? 1 : 0 }); if (!(c.on > 0)) { c.vx *= 1 - dt * 1.4; c.vz *= 1 - dt * 1.4; }
      if (hyp(c.x - T[0], c.z - T[1]) < 13) { home++; F.splice(F.indexOf(c), 1); word(pick(['HOME!', 'IN!', 'SAFE!']), c.x, 6, c.z, '#43c06d', 1.4); S.pick(); m.dropCar(c); }
    }
    for (const c of [...E]) {
      let q = null, bd = 1e9; for (const f of F) { const d = hyp(f.x - c.x, f.z - c.z); if (d < bd) { bd = d; q = f; } }
      c.daze = lit(c) ? c.daze + dt : Math.max(0, c.daze - dt * .5);
      if (c.daze > 1.5 + k * .5) { c.flee = 1; }
      c.mods.top = c.flee ? 1.6 : lit(c) ? .12 : .42 + k * .12;
      const [X, Z] = c.flee || !q ? from(Math.atan2(c.x - x, c.z - z), 330) : [q.x, q.z]; helm(c, X, Z, dt);
      if (c.flee && !c.said) { c.said = 1; word('MY EYES!', c.x, 5, c.z, '#ffd23f', 1.4); S.ok(); }
      if (hyp(c.x - x, c.z - z) > 290 && c.flee) { E.splice(E.indexOf(c), 1); m.dropCar(c); continue; }
      if (!c.flee && q && bd < 6) { F.splice(F.indexOf(q), 1); m.dropCar(q); lost++; c.flee = 1; c.said = 1; word('TAKEN!', c.x, 5, c.z, '#ff7a6b', 1.6); S.no(); if (lost > (o.lose ?? 1)) m.fail('Too many boats were turned back'); }
    }
    mt.v = home / (o.need ?? o.friends.length);
    mt.n = `Boats home ${home} of ${o.need ?? o.friends.length}`;
  });
  try { await m.until(() => home >= (o.need ?? o.friends.length) || !pend.length && !F.length && (home + lost >= o.friends.length)); if (home < (o.need ?? 1)) m.fail('Too many boats were turned back'); } finally { u(); G.cam.shot = null; P().locked = false; hud.stick = ''; isle.hand = 0; isle.reach = 0; m.noMeter('home'); const i = G.fxq.indexOf(F2); if (i >= 0) G.fxq.splice(i, 1); for (const c of [...F, ...E]) m.dropCar(c); }
}
