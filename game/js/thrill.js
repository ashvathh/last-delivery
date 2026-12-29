// Everything that wants to catch you: cars that cut you off, roadblocks, a helicopter,
// people on foot, and a river. All of it gets harder as the story goes on.
import { G, on, emit, rr, pick } from './state.js';
import { ORDER } from './story.js';
import { hud, toast, word, shout , talking } from './hud.js';
import { S } from './sfx.js';
import { ground, land, push, sees } from './phys.js';
import { bridgeY, Y0 } from './town.js';
import { nearest, route } from './map.js';
import { life, pursue } from './life.js';
import { clamp, damp, lerp, wrap } from './people.js';
import { bagMesh } from './kit.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
const P = () => G.P;
const road = e => e.type !== 'lane';
const onRoad = (x, z) => Math.max(bridgeY(x, z), land(x, z) + .05);

// ---- how hard: 0 in the first mission, 1 in the last one. Every failed try takes a little off
export function lvl(m) {
  if (m.d.hard !== undefined) return m.d.hard;
  const i = ORDER.indexOf(m.d.id);
  return i < 0 ? .3 : Math.min(1.35, i / 25); // 1 at the dam, a little past it on the island and at the end
}
export const ease = m => Math.max(0, lvl(m) - Math.min(.5, m.fails * .12));

const lenOf = pts => {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
};
// the point d metres along a path, and which way the path runs there
export function along(pts, d) {
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i][0] - pts[i - 1][0], dz = pts[i][1] - pts[i - 1][1], L = hyp(dx, dz) || 1e-6;
    if (d <= L || i === pts.length - 1) {
      const k = Math.max(0, Math.min(1, d / L));
      return { x: pts[i - 1][0] + dx * k, z: pts[i - 1][1] + dz * k, dx: dx / L, dz: dz / L };
    }
    d -= L;
  }
  return { x: pts[0][0], z: pts[0][1], dx: 0, dz: 1 };
}
const camSees = (x, z) => {
  const c = G.cam.c.position, dx = x - c.x, dz = z - c.z, d = hyp(dx, dz);
  if (d > 120) return false;
  return dx * sin(G.cam.yaw) + dz * cos(G.cam.yaw) > 0 && sees({ x: c.x, y: c.y, z: c.z }, { x, y: onRoad(x, z), z }, 0, 1.2);
};

// ---- a helicopter (or a small delivery drone) with a searchlight. Stay under something, or keep moving
export function heli(m, o = {}) {
  const k = o.k ?? ease(m), small = o.small ? .32 : 1, up = o.up ?? (o.small ? 11 : 27), R = o.r ?? (o.small ? 3.6 : 6);
  const paint = o.color ?? (o.small ? 0x6a1b9a : 0x3d5f94), trim = o.trim ?? (o.small ? 0xffde21 : 0x8fd6ea);
  const body = bagMesh(m, b => {
    b.egg(0, 0, 0, 1.25 * small, 1.15 * small, 2.1 * small, paint, { n: 10, m: 7, id: 801 });
    b.egg(0, .1 * small, 1.1 * small, .95 * small, .8 * small, 1.1 * small, trim, { n: 9, m: 6, id: 802 });
    b.box(0, .15 * small, -3.3 * small, .3 * small, .4 * small, 3.8 * small, paint, { id: 803 });
    b.box(0, .3 * small, -5.1 * small, .12 * small, 1.5 * small, .8 * small, trim, { id: 804 });
    b.box(0, 1.2 * small, 0, .16 * small, .5 * small, .16 * small, 0x23232b, { id: 805 });
    for (const s of [-1, 1]) b.box(s * .95 * small, -1.4 * small, .2 * small, .1 * small, .1 * small, 2.8 * small, 0x23232b, { id: 806 });
  });
  const rotor = bagMesh(m, b => {
    b.box(0, 0, 0, 7.4 * small, .06, .28 * small, 0x23232b, { id: 807 });
    b.box(0, 0, 0, .28 * small, .06, 7.4 * small, 0x23232b, { id: 808 });
  });
  const h = { x: P().x - sin(P().yaw) * 50, z: P().z - cos(P().yaw) * 50, lx: P().x, lz: P().z, seen: false, v: 0, on: true, t: rr(0, 6) };
  h.y = P().y + up + 14;
  let chop = 0;
  const mt = o.meter === false ? null : m.meter(o.key || 'heli', o.name || (o.small ? 'Drone camera' : 'Searchlight'), 0);
  const u = m.tick(dt => {
    if (!h.on) return;
    const p = P(), vx = p.car?.vx ?? p.vx ?? 0, vz = p.car?.vz ?? p.vz ?? 0;
    h.t += dt;
    // the light hunts a little ahead of you, and wanders
    const wob = lerp(5.5, 2.2, k), lead = .55 + k * .35;
    const ax = p.x + vx * lead + sin(h.t * .9 + (o.seed || 0)) * wob, az = p.z + vz * lead + cos(h.t * 1.17 + (o.seed || 0)) * wob;
    const quick = lerp(.9, 1.9, k);
    h.lx = damp(h.lx, ax, quick, dt);
    h.lz = damp(h.lz, az, quick, dt);
    h.x = damp(h.x, h.lx - sin(p.yaw) * up * .35, 1.1, dt);
    h.z = damp(h.z, h.lz - cos(p.yaw) * up * .35, 1.1, dt);
    h.y = damp(h.y, ground(h.lx, h.lz, p.y + 2, 1) + up, 1.4, dt);
    const hit = hyp(p.x - h.lx, p.z - h.lz) < R;
    h.seen = hit && !G.cut && sees({ x: h.x, y: h.y, z: h.z }, { x: p.x, y: p.y, z: p.z }, -1.5 * small, 1.4);
    h.v = clamp(h.v + (h.seen ? .42 + k * .3 : -.30) * dt);
    if (mt) {
      mt.v = h.v;
      mt.c = h.v > .6 ? 'bad' : h.v > .3 ? 'warn' : '';
    }
    if (h.v >= 1) {
      h.v = .3;
      S.alert();
      o.full?.(h);
    }
    const yaw = Math.atan2(p.x - h.x, p.z - h.z);
    body.position.set(h.x, h.y, h.z);
    body.rotation.set(.18, yaw, sin(h.t * 1.3) * .08, 'YXZ');
    rotor.position.set(h.x, h.y + 1.45 * small, h.z);
    rotor.rotation.y += dt * 31;
    if ((chop -= dt) < 0) {
      chop = o.small ? .07 : .115;
      S.chop(h.x, h.z, o.small);
    }
  });
  const F = fx => {
    if (!h.on) return;
    const y = ground(h.lx, h.lz, P().y + 1.5, 1) + .14, c = h.seen ? [1, .5, .35] : [1, .95, .7];
    fx.quad(h.lx, y, h.lz, R * 2.5, R * 2.5, 0, c, .85, { flat: 0 });
    fx.quad(h.lx, y, h.lz, R * 2, R * 2, 3, c, .55, { flat: 0 });
    if (sin(h.t * 9) > .2) fx.quad(h.x, h.y - 1.3 * small, h.z, 5 * small, 5 * small, 0, [1, .15, .1], .9);
    fx.quad(h.x + sin(body.rotation.y) * 2.2 * small, h.y - .3 * small, h.z + cos(body.rotation.y) * 2.2 * small, 4 * small, 4 * small, 0, c, .9);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const q = (i + .5) / n, w = R * 2 * (1 - q) + .8;
      fx.quad(lerp(h.lx, h.x, q), lerp(y, h.y, q), lerp(h.lz, h.z, q), w, w, 0, c, .07);
    }
  };
  (G.fxq ||= []).push(F);
  G.heli = h;
  h.stop = () => {
    if (!h.on) return;
    h.on = false;
    u();
    body.visible = rotor.visible = false;
    if (mt) m.noMeter(o.key || 'heli');
    const i = G.fxq.indexOf(F);
    if (i >= 0) G.fxq.splice(i, 1);
  };
  return h;
}

// ---- drive for it: somebody behind you, somebody round the corner, and somebody parked across the road
const plan = (k, o) => {
  const n = 2 + Math.round(k * 5), L = [], kinds = ['side', 'block', 'side', 'behind', 'block', 'side', 'block'];
  for (let i = 0; i < n; i++) L.push([lerp(.14, .8, n > 1 ? i / (n - 1) : 0), kinds[i % kinds.length]]);
  if (k > .5 && o.heli !== false) L.push([.3, 'heli']);
  return L.sort((a, b) => a[0] - b[0]);
};
export async function getaway(m, o) {
  const [tx, tz] = o.to, k = o.lvl ?? ease(m), cars = [], blocks = [], type = o.type || 'suv';
  const top = (o.top ?? .80) + Math.min(.24, k * .17) - m.fails * .02, max = o.max ?? 2 + Math.round(k * 3);
  // it can go by way of other places first, so the shortest road is not always yours to take
  const stops = [...(o.via || []), o.to], legs = stops.slice(1).map((q, i) => route(stops[i][0], stops[i][1], q[0], q[1], road));
  let cur = 0;
  const way = () => [...route(P().x, P().z, stops[cur][0], stops[cur][1], road), ...legs.slice(cur).flat()];
  const L0 = Math.max(60, lenOf(way()));
  const ev = (o.events || plan(k, o)).map(e => [...e]);
  const traffic = life.traffic;
  let thin = false, left = L0, rt = 0, pin = 0, H = null, calm = 0, won = false, moved = 0;
  life.traffic = traffic * .45;

  const make = (x, z, yaw, v = 0) => {
    const c = m.chaser(typeof type === 'function' ? type(cars.length) : type, x, z, yaw, { top, acc: 1, color: o.color ?? 0x1c1c24 });
    c.y = onRoad(x, z);
    Object.assign(c, { lit: 1, noEnter: 1, n: cars.length, v, vx: sin(yaw) * v, vz: cos(yaw) * v });
    cars.push(c);
    return c;
  };
  const alive = () => cars.filter(c => !c.gone).length;
  // behind you, on a road, out of the picture
  const spot = far => {
    const p = P(), w = along(way(), 14), yaw = (p.speed || 0) < 5 ? Math.atan2(w.x - p.x, w.z - p.z) : p.yaw; // standing still, “behind” is wherever you are not going
    for (let i = 0; i < 6; i++) {
      const a = yaw + PI + rr(-.5, .5) * i * .5, n = nearest(p.x + sin(a) * (far + i * 6), p.z + cos(a) * (far + i * 6), road);
      if (n && hyp(n.x - p.x, n.z - p.z) > 20 && !camSees(n.x, n.z)) return n;
    }
    return null;
  };
  const behind = far => {
    const n = spot(far), p = P();
    if (!n) return false;
    make(n.x, n.z, Math.atan2(p.x - n.x, p.z - n.z), Math.min(14, p.speed || 0));
    return true;
  };
  // out of a side street, aiming for where you are about to be
  const side = () => {
    const p = P(), pts = way(), q = along(pts, 46 + p.speed * 1.9);
    for (let i = 0; i < 16; i++) {
      const a = rr(0, PI * 2), n = nearest(q.x + sin(a) * 36, q.z + cos(a) * 36, road);
      if (!n || hyp(n.x - p.x, n.z - p.z) < 38 || hyp(n.x - q.x, n.z - q.z) < 18) continue;
      if (Math.min(...pts.map(t => hyp(t[0] - n.x, t[1] - n.z))) < 13) continue;
      const c = make(n.x, n.z, Math.atan2(q.x - n.x, q.z - n.z), 9);
      S.horn(c.x, c.z, 'truck');
      return true;
    }
    return behind(34);
  };
  // two cars across the road, and a gap somebody was too lazy to close
  const block = () => {
    const p = P(), d = 74 + p.speed * 2.1;
    if (left < d + 40) return true;
    const q = along(way(), d), n = nearest(q.x, q.z, road);
    if (!n || n.d > 6 || Math.abs(n.dx * q.dx + n.dz * q.dz) < .9) return false;
    const hw = n.e.hw || 4, gap = lerp(4.6, 3.2, clamp(k)), cnt = Math.max(1, Math.min(3, Math.round((hw * 2 - gap) / 4.7))), s = pick([-1, 1]); // the gap is always there, and always wide enough for a scooter
    const B = { x: n.x, z: n.z, L: [], t: 0 };
    for (let i = 0; i < cnt; i++) {
      const f = s * (-hw + gap + 2.25 + i * 4.7), x = n.x - n.dz * f, z = n.z + n.dx * f;
      const c = m.car(typeof type === 'function' ? 'suv' : type === 'escoot' ? 'suv' : type, x, z, Math.atan2(n.dx, n.dz) + PI / 2 + rr(-.18, .18), o.color ?? 0x1c1c24, { noEnter: 1, lit: 1 });
      c.y = onRoad(x, z);
      B.L.push(c);
    }
    blocks.push(B);
    return true;
  };
  const start = {
    behind: () => behind(30),
    side,
    block,
    heli: () => {
      H ||= heli(m, { k, small: o.drone, full: () => {
        if (alive() < max + 1) side();
        if (!m.st.spot) toast(o.drone ? 'The drone saw you and called more of them! Get under something' : 'The light saw you! More cars are coming. Get under something', 'red', 3);
        else word('SPOTTED!', undefined, 0, 0, '#ff7a6b', 1.1);
        m.st.spot = 1;
      } });
      S.alert();
      word(o.drone ? 'BZZZZ!' : 'DHAGA DHAGA!', undefined, 0, 0, '#8fd6ea', 1.6);
      return true;
    },
    say: e => { m.chat([[.1, 0], e[2]]); return true; },
  };

  m.goal(o.goal || 'Get away!');
  const mark = () => m.mark('go', stops[cur][0], stops[cur][1], { color: o.mark || '#f7a516', icon: o.icon });
  mark();
  if (!o.foot) P().stay = true;
  S.alert();
  for (let i = 0; i < (o.n ?? 1 + Math.round(k)); i++) if (o.at?.[i]) make(...o.at[i]); else if (!behind(30 + i * 10)) ev.unshift([0, 'behind']);
  const T = o.time ? m.timer(o.time + m.fails * 12, o.clock || '') : null;
  if (o.chat) m.chat(o.chat);

  const u = m.tick(dt => {
    if (G.cut) return;
    const p = P(), v = p.car || { vx: 0, vz: 0 }, sp = hyp(v.vx, v.vz), fx = sin(p.yaw), fz = cos(p.yaw);
    for (const c of cars) {
      if (c.gone) continue;
      const d = hyp(c.x - p.x, c.z - p.z), wing = thin ? 0 : c.n % 3; // no room beside you on a hill road, so they queue
      const tail = (p.x - c.x) * fx + (p.z - c.z) * fz > d * .7; // right behind you: far enough back that you can still see your own scooter
      c.mods.top = top * (moved < 6 && sp < 6 && d < 26 ? .22 : moved < 8 && d < 22 ? .7 : d > 60 ? 1.18 : d < 9 ? .95 : 1);
      if (tail && d < 12 && sp > 5) c.mods.top = Math.min(c.mods.top, sp * (d < 9.4 ? .82 : .97) / c.sp.top);
      if (won) {
        c.gas = 0;
        c.brake = 1;
        c.step(dt);
        continue;
      }
      // the second and third come up beside you and lean in
      const f = wing && d < 30 && sp > 7 ? 1 : 0, s = wing === 1 ? 1 : -1;
      pursue(c, { x: p.x + (fx * 5 + fz * 2.4 * s) * f, z: p.z + (fz * 5 - fx * 2.4 * s) * f, vx: v.vx, vz: v.vz }, dt, { near: 22 });
      c.lag = d > 82 ? (c.lag || 0) + dt : 0;
      if (c.lag > 2.2 && c.n < (o.keep ?? 1 + Math.round(k * 2))) {
        const n = !camSees(c.x, c.z) && spot(42);
        if (n) {
          const yaw = Math.atan2(p.x - n.x, p.z - n.z), w = Math.min(15, sp + 1);
          Object.assign(c, { x: n.x, z: n.z, y: onRoad(n.x, n.z), yaw, v: w, vx: sin(yaw) * w, vz: cos(yaw) * w, rt: 0, lag: 0 });
        }
      }
    }
    G.blips = cars.filter(c => !c.gone).map(c => ({ x: c.x, z: c.z, c: '#ff5b4a', s: 7 }));
    if (H?.on) G.blips.push({ x: H.x, z: H.z, c: '#8fd6ea', s: 6 });
    for (const B of blocks) {
      const d = hyp(B.x - p.x, B.z - p.z);
      if (!B.said && d < 62) {
        B.said = 1;
        word('ROADBLOCK!', undefined, 0, 0, '#ff7a6b', 1.7);
        S.horn(B.x, B.z, 'truck');
        G.cam.add(.2);
      }
      // once you are through, they turn round and join in
      if (B.said && !B.woke && d < 9) B.woke = 1;
      if (B.woke && d > 26 && B.L.length) {
        const c = B.L.shift();
        if (alive() < max) make(c.x, c.z, Math.atan2(p.x - c.x, p.z - c.z), 4);
        m.dropCar(c);
        B.L.forEach(q => m.dropCar(q));
        B.L.length = 0;
      }
    }
  });
  try {
    await m.until(dt => {
      const p = P();
      if ((rt -= dt) <= 0) {
        rt = .5;
        left = lenOf(way());
        thin = (nearest(p.x, p.z, road)?.e.hw || 5) < 4.5;
      }
      const done = 1 - left / L0;
      moved += dt;
      for (const e of ev) {
        if (e.used || done < e[0] && moved < (e[0] * L0) / 7) continue;
        if (e[1] !== 'say' && e[1] !== 'heli' && e[1] !== 'block' && alive() >= max) {
          e.used = 1;
          continue;
        }
        if (start[e[1]](e)) e.used = 1;
        else if ((e.tries = (e.tries || 0) + 1) > 40) e.used = 1;
        break;
      }
      let near = 1e9;
      for (const c of cars) if (!c.gone) near = Math.min(near, hyp(c.x - p.x, c.z - p.z));
      const slow = moved > 5 && (p.car ? p.speed < 2.4 && near < 5 : near < 3);
      pin = slow ? pin + dt : Math.max(0, pin - dt * 1.5);
      if (cur < stops.length - 1 && hyp(p.x - stops[cur][0], p.z - stops[cur][1]) < 13) {
        cur++;
        mark();
        S.pick();
        if (o.turn) toast(o.turn, 'gold', 2);
      }
      if (pin > Math.max(1.2, 2.3 - k * .8) + Math.min(2, m.fails * .5)) m.fail(o.caught || 'They boxed you in');
      return cur === stops.length - 1 && hyp(p.x - tx, p.z - tz) < (o.r || 9) && (o.foot ? !p.car : true);
    });
    won = true;
    T?.stop();
    H?.stop();
    m.unmark('go');
    S.gate();
    word(o.seal || 'CLANG!', undefined, 0, 0, '#ffd23f', 2);
    toast(o.safe || 'You made it. They can’t follow you here', 'gold');
    while (calm < 1.1 || talking()?.bg && calm < 8) { // let whoever is on the radio finish the sentence
      await m.sleep(.1);
      calm += .1;
    }
  } finally {
    u();
    T?.stop();
    H?.stop();
    G.blips = [];
    m.unmark('go');
    P().stay = false;
    life.traffic = traffic;
    for (const c of cars) if (!c.gone) m.dropCar(c);
    for (const B of blocks) for (const c of B.L) m.dropCar(c);
  }
}

// ---- run for it: people on foot who know the short cuts
export async function hunted(m, o) {
  const k = o.lvl ?? ease(m), L = [], [tx, tz] = o.to, sp = (o.speed ?? 4.75) + Math.min(1.05, k * .8);
  const ev = (o.events || [[.35, 1], [.65, 1 + Math.round(k)]]).map(e => [...e]);
  const rest = () => { // what is left of a path that is not a street: a deck, a stair, a wall
    let b = 0, bd = 1e9;
    o.pts.forEach((q, i) => { const d = hyp(q[0] - P().x, q[1] - P().z) + Math.abs((q[2] ?? P().y) - P().y) * 3; if (d < bd) { bd = d; b = i; } });
    return b;
  };
  const way = () => o.pts ? [[P().x, P().z], ...o.pts.slice(Math.min(o.pts.length - 1, rest() + 1))] : route(P().x, P().z, tx, tz);
  const L0 = Math.max(30, lenOf(way()));
  let left = L0, rt = 0, gr = 0;
  const make = (x, z, y0) => {
    const y = y0 ?? onRoad(x, z), q = push(x, z, .4, y + .4, y + 1.7);
    const a = m.actor(typeof o.id === 'function' ? o.id(L.length) : o.id || 'guard', q.x, q.z, Math.atan2(P().x - q.x, P().z - q.z), { ...(o.tint ? { tint: o.tint } : {}), ...(y0 !== undefined ? { y: y0 } : {}) });
    a.brain = null;
    a.rp = 0;
    a.n = L.length;
    L.push(a);
    shout(a, pick(o.yell || ['There!', 'Stop!', 'Get him!', 'Oi! Jacket!', 'Pakdo!']), 1.6);
    return a;
  };
  const near3 = a => { let b = 0, bd = 1e9; o.pts.forEach((q, i) => { const d = hyp(q[0] - a.x, q[1] - a.z) + Math.abs((q[2] ?? a.y) - a.y) * 3; if (d < bd) { bd = d; b = i; } }); return b + 1; };
  const back = d => {
    const p = P();
    if (o.pts) {
      const i = rest(), q = o.pts[Math.max(0, i - Math.max(2, Math.round(d / 3)))];
      return { x: q[0], z: q[1], y: q[2] };
    }
    for (let i = 0; i < 6; i++) {
      const a = p.yaw + PI + rr(-.6, .6) * i * .6, n = nearest(p.x + sin(a) * (d + i * 2), p.z + cos(a) * (d + i * 2));
      if (n && hyp(n.x - p.x, n.z - p.z) > d * .7) return n;
    }
    return { x: p.x - sin(p.yaw) * d, z: p.z - cos(p.yaw) * d };
  };
  const cut = n => { // two of them step out of a lane ahead, to one side
    if (o.pts) {
      const q = o.pts[Math.min(o.pts.length - 1, rest() + 8)];
      for (let i = 0; i < n; i++) make(q[0] + rr(-.6, .6), q[1] + rr(-.6, .6), q[2]);
      return S.whistle(q[0], q[1]);
    }
    const q = along(way(), 27);
    for (let i = 0; i < n; i++) {
      for (let t = 0; t < 12; t++) {
        const a = rr(0, PI * 2), w = nearest(q.x + sin(a) * 15, q.z + cos(a) * 15);
        if (!w || hyp(w.x - P().x, w.z - P().z) < 15) continue;
        make(w.x, w.z);
        break;
      }
    }
    S.whistle(q.x, q.z);
  };
  m.goal(o.goal || 'Run!');
  m.mark('go', tx, tz, { color: '#f7a516', y: o.y, ...(o.pts ? { gps: false } : {}) });
  m.trail = o.pts || null;
  const mt = m.meter('breath', 'Breath', 1);
  const cups = (o.chai || (L0 > 230 ? [.3, .55, .78] : L0 > 90 ? [.36, .7] : [])).map((f, i) => { // a glass of tea held out by somebody kind: a second pair of lungs
    const pts = way(), q = along(pts, L0 * f), r = along(pts, L0 * f + 1.5), h = hyp(r.x - q.x, r.z - q.z) || 1, s = i % 2 ? 1 : -1, w = o.pts ? 0 : 2.2, y = o.pts ? o.pts[Math.min(o.pts.length - 1, Math.round(o.pts.length * f))][2] : onRoad(q.x, q.z), c = push(q.x - (r.z - q.z) / h * w * s, q.z + (r.x - q.x) / h * w * s, .5, y + .3, y + 1.6);
    m.mark('tea' + i, c.x, c.z, { color: '#43c06d', gps: false, icon: '☕', y });
    return { x: c.x, z: c.z, y, i };
  });
  for (let i = 0; i < (o.n ?? 1 + Math.round(k * 1.5)); i++) {
    const q = back((o.d ?? 13) + i * 2.5);
    o.pts ? make(q.x, q.z, q.y) : make(q.x + rr(-1, 1), q.z + rr(-1, 1));
  }
  S.alert();
  if (o.chat) m.chat(o.chat);
  P().noRide = 1;
  const nb = m.noBike;
  m.noBike = 1; // no whistling your way out of this one
  const u = m.tick(dt => {
    const p = P();
    mt.v = p.stam;
    mt.c = p.puff || p.stam < .25 ? 'bad' : p.stam < .5 ? 'warn' : '';
    let held = 0;
    for (const c of cups) {
      if (c.got || hyp(c.x - p.x, c.z - p.z) > 2.1 || Math.abs(c.y - p.y) > 2) continue;
      c.got = 1;
      p.stam = 1;
      p.puff = 0;
      m.unmark('tea' + c.i);
      word('CHAI!', c.x, c.y + 1.8, c.z, '#43c06d', 1.1);
      S.pick();
    }
    if (p.stam < .025) p.puff = 1;
    else if (p.stam > .32) p.puff = 0;
    for (const a of L) {
      if (a.dead) continue;
      const d = hyp(a.x - p.x, a.z - p.z);
      a.rp -= dt;
      a.lc = (a.lc || 0) - dt;
      if (a.lun > 0) { // committed: a dive goes where it was pointed. step aside and he meets the road
        a.lun -= dt;
        if (a.lun <= 0) {
          a.trip = 1.25;
          a.goal = null;
          a.play('tumble', { fade: .08 });
          S.thud?.(.3);
          if (d < 4) word(pick(['MISSED!', 'WHIFF!', 'OLÉ!']), a.x, a.y + 2, a.z, '#8fd6ea', .9);
        }
      } else if (a.trip > 0) {
        a.trip -= dt;
        if (a.trip <= 0) {
          a.play(null);
          a.rp = 0;
        }
      } else {
        const front = (a.x - p.x) * sin(p.yaw) + (a.z - p.z) * cos(p.yaw) > d * .5;
        if (a.lc <= 0 && d > .9 && d < (front ? 6.2 : 2.7) && Math.abs(a.y - p.y) < 1.2) {
          a.lun = front ? .55 : .42;
          a.lc = 2.6;
          a.go([[a.x + (p.x - a.x) / d * 8, a.z + (p.z - a.z) / d * 8]], 7.6, { rush: 1 });
          shout(a, pick(['GOT YOU!', 'Mine!', 'Come HERE!', 'Pudichitten!']), .9);
        } else if (a.rp <= 0) {
          a.rp = d < 12 ? .15 : .5;
          a.jam = d > 2 && hyp(a.x - (a.ux ?? 1e9), a.z - (a.uz ?? 1e9)) < a.rp * 2 ? (a.jam || 0) + a.rp : 0; // running at a wall is not running
          a.ux = a.x;
          a.uz = a.z;
          if (a.jam > .6) {
            const s = (a.turn = -(a.turn || 1)), ux = (p.x - a.x) / d, uz = (p.z - a.z) / d;
            a.jam = 0;
            a.rp = 1;
            a.go([[a.x + uz * s * 5 - ux, a.z - ux * s * 5 - uz], [a.x + uz * s * 5 + ux * 5, a.z - ux * s * 5 + uz * 5]], sp + 1, { rush: 1 });
            continue;
          }
          const clear = !o.pts && d < 12 || Math.abs(a.y - p.y) < .7 && d < 7 || !o.pts && sees({ x: a.x, y: a.y, z: a.z }, { x: p.x, y: p.y, z: p.z }, 1.2, 1);
          const pts = clear ? [[p.x, p.z]] : o.pts ? o.pts.slice(near3(a), Math.max(near3(a) + 1, rest() + 1)).slice(0, 6).map(q => [q[0], q[1]]) : route(a.x, a.z, p.x, p.z).slice(1, 7);
          a.go(pts.length ? pts : [[p.x, p.z]], (d > 15 ? Math.max(7, sp) : d > 9 ? 5.5 + k * .35 : sp) + (a.n % 3) * .12, { rush: 1 }); // never far behind, never quite on top of you
        }
      }
      if (d < 1.15 && !(a.trip > 0) && Math.abs(a.y - p.y) < 1.7) held = Math.max(held, a.lun > 0 ? 2.2 : 1);
      a.far = d > 36 ? (a.far || 0) + dt : 0;
      if (a.far > 2.5 && !camSees(a.x, a.z)) {
        const q = back(19);
        if (!camSees(q.x, q.z)) {
          a.x = q.x;
          a.z = q.z;
          a.y = q.y ?? onRoad(q.x, q.z);
        }
        a.far = 0;
      }
    }
    G.blips = L.filter(a => !a.dead).map(a => ({ x: a.x, z: a.z, c: '#ff5b4a', s: 5 }));
    gr = held ? gr + dt * held : Math.max(0, gr - dt);
    if (gr > .42 + Math.min(.6, m.fails * .15)) m.fail(o.caught || 'They grabbed your jacket');
  });
  try {
    await m.until(dt => {
      const p = P();
      if ((rt -= dt) <= 0) {
        rt = .4;
        left = lenOf(way());
      }
      for (const e of ev) {
        if (e.used || 1 - left / L0 < e[0]) continue;
        e.used = 1;
        cut(Math.max(1, e[1] - (m.fails > 1 ? 1 : 0)));
        break;
      }
      return hyp(p.x - tx, p.z - tz) < (o.r || 2.4) && Math.abs(p.y - (o.y ?? p.y)) < 2.5;
    });
    m.unmark('go');
    word(o.seal || 'PHEW!', undefined, 0, 0, '#ffd23f', 1.8);
    toast(o.safe || 'You lost them!', 'gold');
    S.pick();
    for (let w = 0; talking()?.bg && w < 8; w += .1) await m.sleep(.1);
  } finally {
    u();
    m.trail = null;
    P().puff = 0;
    m.noMeter('breath');
    for (const c of cups) m.unmark('tea' + c.i);
    m.unmark('go');
    P().noRide = 0;
    m.noBike = nb;
    G.blips = [];
    for (const a of L) m.drop(a);
  }
}

// ---- outrun it: water (or half a hillside) coming down the road behind you
export async function outrun(m, pts, o = {}) {
  const k = o.lvl ?? ease(m), cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum.at(-1), mud = !!o.mud, col = mud ? [0x7a5638, 0x8f6a48, 0x5d3f25] : [0x2f7f94, 0x4aa3b5, 0xe8fbff];
  const wall = Array.from({ length: 6 }, (_, i) => bagMesh(m, b => {
    const w = 15 - i, h = 4.6 - i * .35;
    for (let j = 0; j < 7; j++) b.egg((j / 6 - .5) * w, h * .45, rr(-.6, .6), w / 7, h * rr(.5, .66), 2.1, col[j % 2], { n: 8, m: 5, id: 820 + j });
    if (!i) for (let j = 0; j < 8; j++) b.egg((j / 7 - .5) * w, h * rr(.85, 1.05), 1.1, .9, .6, .8, col[2], { n: 7, m: 5, id: 830 + j });
    if (mud) for (let j = 0; j < 4; j++) b.box(rr(-w / 2, w / 2), h * rr(.5, 1), .8, rr(.6, 1.2), rr(.5, 1), rr(.6, 1.1), 0xa39a8a, { id: 840 + j, rot: rr(0, 3) });
  }));
  const where = () => { // how far along the path you are
    const p = P();
    let best = 0, bd = 1e9;
    for (let i = 0; i < pts.length; i++) {
      const d = hyp(pts[i][0] - p.x, pts[i][1] - p.z);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return cum[best];
  };
  const mt = m.meter('wave', o.name || (mud ? 'The slide' : 'The river'), 1), end = pts.at(-1);
  let s = where(), f = s - (o.head ?? 52), rum = 0;
  m.goal(o.goal || 'Outrun the water!');
  m.mark('go', end[0], end[1], { color: '#f7a516' });
  if (o.chat) m.chat(o.chat);
  const u = m.tick(dt => {
    if (G.cut) return;
    s = where();
    const gap = s - f;
    f += (o.v ?? lerp(11.5, 15.5, clamp(k)) - Math.min(3, m.fails * .8)) * (gap > 75 ? 1.5 : gap > 45 ? 1.15 : gap < 16 ? .88 : 1) * dt;
    mt.v = clamp(gap / 70);
    mt.c = gap < 20 ? 'bad' : gap < 38 ? 'warn' : '';
    wall.forEach((w, i) => {
      const d = f - i * 5.5;
      w.visible = d > -8;
      const q = along(pts, Math.max(0, d)), y = Math.max(ground(q.x, q.z, land(q.x, q.z) + 1, 1), land(q.x, q.z));
      w.position.set(q.x, y - .5 + sin(G.time * 5 + i) * .22, q.z);
      w.rotation.y = Math.atan2(q.dx, q.dz);
    });
    const q = along(pts, Math.max(0, f));
    if (Math.random() < dt * 26) {
      const a = rr(-7, 7), x = q.x - q.dz * a, z = q.z + q.dx * a, y = land(q.x, q.z);
      if (mud) G.fx.puff(x, y + 1.4, z, 3, [.72, .58, .44], .8, 2.4);
      else G.fx.splash(x, y + 1.6, z, 1.5);
    }
    G.cam.add(clamp(1 - gap / 70) * dt * 1.6);
    if ((rum -= dt) < 0) {
      rum = .7;
      S.rumble(.2 + .7 * clamp(1 - gap / 80));
      if (gap < 24) emit('buzz', 60);
    }
    if (gap < 3) m.fail(o.caught || (mud ? 'The hillside caught you' : 'The river caught you'));
  });
  try {
    await m.until(() => hyp(P().x - end[0], P().z - end[1]) < (o.r || 9));
    word(o.seal || 'MADE IT!', undefined, 0, 0, '#ffd23f', 2.2);
    S.win();
  } finally {
    u();
    m.noMeter('wave');
    m.unmark('go');
    for (const w of wall) w.visible = false;
  }
}
