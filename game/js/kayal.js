// Thirty years ago: an island with people on it, a red bicycle, and a postmistress who could smell who was in love.
import { G, on, emit, rr, pick } from './state.js';
import { I } from './input.js';
import { hud, toast, word, choose, shout } from './hud.js';
import { S } from './sfx.js';
import { land, ground } from './phys.js';
import { isle } from './isle.js';
import { live } from './marks.js';
import { Person, clamp, damp, lerp, loadDef } from './people.js';
import { P, bagMesh, solid } from './kit.js';
import { edges, nearest, then30 } from './map.js';
import { free } from './tales.js';
import { board, box, disc, text, dots, INK, PAPER, SAF, RED, TEAL, GOLD } from './board.js';
import { wear, bare } from './wear.js';
import { cine } from './story.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
export const KTINT = { 2: '#c8322b', 7: '#f3e6c8' };
// be somebody else entirely, until the mission says otherwise
export async function become(m, id, tint, gear = []) {
  if (id !== 'vetri') await loadDef(id);
  const p = P(); if (p.car) p.leave(true);
  bare(p.man); p.man.dispose(); p.man = new Person(id, { tint }); G.gfx.scene.add(p.man.group); p.man.group.visible = true; p.man.isPlayer = true; for (const k in tint) p.man.setTint(k, tint[k]); for (const w of gear) wear(p.man, w); p.sync(0);
  const c = document.getElementById('view'); c.style.filter = 'sepia(.42) saturate(1.15) contrast(1.02)';
  then30.on = 1; if (!m.was) { m.was = 1; m.un.push(() => { m.was = 0; then30.on = 0; c.style.filter = ''; p.dress(); }); }
}
// lines spoken by whoever the player is just now
export const me = (name, o = {}) => ({ actor: { head: v => P().man.head(v), set talk(x) { P().man.talk = x; }, set mood(x) { P().man.mood = x; } }, name, ...o });
// the houses that had already gone by the time anybody came back to look
let XTRA = null;
const LOOP = [[-60, 734], [-41, 735], [-14, 740], [10, 752], [28, 766], [46, 788], [23, 794], [2, 807], [-25, 826], [-60, 842], [-66, 812], [-68, 780], [-63, 752], [-60, 734]];
export function houses() {
  if (XTRA) return XTRA; XTRA = []; const E = edges.filter(e => e.reg === 4 && e.pts.some(p => p[0] > -75 && p[0] < 100 && p[1] < 850)); let n = 0; const R = () => (sin(++n * 91.7) * 43758.5 % 1 + 1) % 1;
  for (const e of E) for (let i = 0, d = 8; i < e.pts.length - 1; i++) { const a = e.pts[i], b = e.pts[i + 1], L = hyp(b[0] - a[0], b[1] - a[1]); for (; d < L; d += 7.5) { const f = d / L, dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; for (const s of [-1, 1]) for (const off of [9, 10.5, 12]) { const x = a[0] + dx * d + dz * off * s, z = a[1] + dz * d - dx * off * s; if (XTRA.length > 23 || x > 100 || z > 852 || land(x, z) < 1.5) break; if ([...isle.huts, ...XTRA].some(h => hyp(h.x - x, h.z - z) < 11.5)) continue; const q = free(x, z, 3.5); if (hyp(q.x - x, q.z - z) > .1) continue; const near = nearest(x, z); if (near.d < 7.6) continue; const w = 5.2 + R() * 1.2, dd = 4.6 + R() * .6, rot = Math.atan2(-dz * s, dx * s), y = Math.max(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(c => land(x + c[0] * 2.8, z + c[1] * 2.6))); XTRA.push({ x, z, y, rot, w, d: dd, h: 2.7 + R() * .3, extra: 1, door: [x + sin(rot) * (dd / 2 + 1), z + cos(rot) * (dd / 2 + 1)] }); break; } } d -= L; }
  return XTRA;
}
// roofs on, shutters open, washing out, forty families
export function oldVillage(m, o = {}) {
  const X6 = houses(); for (const h of X6) solid(m, h.x, h.z, h.w / 2, h.d / 2, h.rot, h.y - 2, h.y + 4);
  const N = [0xf2c14e, 0xf78154, 0x8ecae6, 0x9ad1a3, 0xf4a6b7, 0xe9d8a6];
  bagMesh(m, b => {
    for (const [i, h] of [...isle.huts, ...X6].entries()) {
      if (h === live.ikeep) continue;
      b.at(h.x, h.y, h.z, h.rot); const w = h.w + .06, d = h.d + .06, c = N[i % 6];
      for (const s of [-1, 1]) { b.poly([[-w / 2, .02, s * d / 2], [w / 2, .02, s * d / 2], [w / 2, h.h - .02, s * d / 2], [-w / 2, h.h - .02, s * d / 2]], c, { id: 1410 + i % 5, k: 9 }); b.poly([[s * w / 2, .02, -d / 2], [s * w / 2, .02, d / 2], [s * w / 2, h.h - .02, d / 2], [s * w / 2, h.h - .02, -d / 2]], c, { id: 1410 + i % 5, k: 9 }); }
      const W = h.w + 1.3, H = 1.7 + h.w * .1, Dp = h.d + 1.5; b.poly([[-W / 2, h.h - .05, Dp / 2], [W / 2, h.h - .05, Dp / 2], [W / 2, h.h + H, 0], [-W / 2, h.h + H, 0]], 0xd9a066, { id: 1416, k: 6 }); b.poly([[W / 2, h.h - .05, -Dp / 2], [-W / 2, h.h - .05, -Dp / 2], [-W / 2, h.h + H, 0], [W / 2, h.h + H, 0]], 0xc68b59, { id: 1417, k: 6 }); for (const s of [-1, 1]) b.poly([[s * h.w / 2, h.h, h.d / 2], [s * h.w / 2, h.h, -h.d / 2], [s * h.w / 2, h.h + H * .9, 0]], c, { id: 1410 + i % 5 });
      if (h.extra) b.box(0, -1.6, 0, w + .5, 1.64, d + .5, 0xc9b79c, { id: 1425, k: 5 });
      const f = d / 2 + .04; b.poly([[-.6, 0, f], [.6, 0, f], [.6, 2.1, f], [-.6, 2.1, f]], [0x14a39a, 0xc8322b, 0x3a86ff, 0x6d4c35][i % 4], { id: 1418 }); for (const s of h.w > 5 ? [-1, 1] : [1]) { const X = s * h.w * .3; b.poly([[X - .55, 1, f], [X + .55, 1, f], [X + .55, 2.1, f], [X - .55, 2.1, f]], o.night ? 0xffd58a : 0x3b5b73, { id: 1419, k: o.dark ? 0 : o.night ? 2 : 1, r: 220 }); }
      b.box(-1.4, 0, f + .3, .4, .35, .4, 0xb5533c, { id: 1420 }); b.ball(-1.4, .5, f + .3, .28, 0x3f9d5a, { n: 7, m: 4, id: 1421 });
      if (i % 3 === 0) { b.tube([-w / 2 - 2.6, 1.9, 0], [-w / 2, 2, 0], .012, 4, INK_, { id: 1422 }); b.cyl(-w / 2 - 2.6, 0, 0, .05, 2, 5, 0x6d4c35, { id: 1423 }); for (let q = 0; q < 4; q++) b.box(-w / 2 - .5 - q * .55, 1.2, 0, .42, .7, .03, N[(i + q) % 6], { id: 1424 + q }); }
      b.end();
    }
    if (o.boats !== 0) for (const [x, z, r, c] of [[-66, 688, .4, 0x1d6fa5], [-52, 690, -.3, 0xd2342a], [-72, 696, 1.2, 0xf2c14e]]) { const y = Math.max(land(x, z), .15); b.at(x, y, z, r); b.box(0, 0, 0, 1.5, .55, 4.4, c, { id: 1430, top: 1.15, topz: 1.1 }); b.box(0, .5, 0, 1.2, .06, 3.6, 0x6d4c35, { id: 1431 }); b.end(); }
  }, false);
  // the red box, when it was red
  const [bx, bz] = live.ibox, y = land(bx, bz); bagMesh(m, b => { b.at(bx, y, bz); b.lathe(0, 0, 0, [[.33, 0], [.33, .12], [.29, .14], [.29, 1.12], [.34, 1.17], [.34, 1.26], [.22, 1.4], [0, 1.46]], 12, 0xe0261c, { id: 1432 }); b.box(0, .92, .26, .28, .07, .1, 0x14141c, { id: 1433 }); b.end(); }, false);
}
const INK_ = 0x17121f;
// her bicycle is a proper bicycle
export function bicycle(m, x, z, yaw) { const c = m.car('cycle', x, z, yaw, 0xd2261c, {}); c.keep = 1; return c; }

// what is lying about on each doorstep. All of it is the answer
export function doorstep(m, kind, a) {
  const g = bagMesh(m, b => {
    b.at(a.x, a.y, a.z, a.yaw);
    if (kind === 'boats') for (let i = 0; i < 3; i++) { const x = -2.4 - i * 1.15, z = 1.5 + i * .35, c = [0xe0218a, 0xffd23f, 0x3a86ff][i]; b.box(x, 0, z, .78, .42, 2.5, c, { id: 1460 + i, top: 1.25, topz: 1.15 }); b.box(x, .36, z, .6, .1, 2, 0x6d4c35, { id: 1463 }); b.box(x, .12, z + 1.3, .55, .22, .06, 0xfff6e0, { id: 1464 }); for (let k = 0; k < 4; k++) b.box(x - .2 + k * .13, .16, z + 1.335, .07, .13, .02, 0x17121f, { id: 1465 }); }
    if (kind === 'paper') { b.box(0, 1.02, .52, .5, .62, .02, 0xfff6e0, { id: 1466 }); for (let i = 0; i < 6; i++) b.box(0, 1.08 + i * .07, .535, .38 - (i % 3) * .05, .022, .01, 0x23407a, { id: 1467 }); b.box(-.14, .99 + .07, .537, .14, .07, .01, 0xc8322b, { id: 1468 }); b.box(1.3, 0, .1, .9, .45, .5, 0x8a5a3b, { id: 1469 }); }
    if (kind === 'clock') { for (const s of [0, 1]) { const x = -1.5 - s * 1.35; b.box(x, 1, .12, 1.15, 1.35, .06, 0x14453c, { id: 1470 + s }); b.box(x, 2.38, .13, 1.2, .1, .08, 0x8a5a3b, { id: 1472 }); for (let i = 0; i < 6; i++) { b.box(x - .3, 1.12 + i * .19, .16, .3, .05, .01, 0xfff6e0, { id: 1473 }); b.box(x + .22, 1.12 + i * .19, .16, .5 - (i % 3) * .1, .05, .01, 0xffd23f, { id: 1474 }); } } b.box(-2.2, 2.6, .15, .5, .5, .06, 0xfff6e0, { id: 1475 }); b.box(-2.2, 2.83, .19, .03, .2, .01, 0x17121f, { id: 1476 }); b.box(-2.12, 2.83, .19, .16, .03, .01, 0x17121f, { id: 1476 }); }
    if (kind === 'line') { b.box(.7, .01, 1.8, .12, .03, 3.4, 0xffffff, { id: 1477 }); b.box(.7, 0, .1, .1, 2.3, .03, 0xffffff, { id: 1478 }); for (const s of [-1, 1]) { b.box(.7 + s * 1.5, 0, 1.4, .5, .45, .5, s > 0 ? 0x3a86ff : 0xd2342a, { id: 1479 + s }); b.box(.7 + s * 1.5, .45, 1.17, .5, .5, .06, s > 0 ? 0x3a86ff : 0xd2342a, { id: 1479 + s }); } }
    if (kind === 'cat') { b.box(1.35, 0, .5, .55, .42, .5, 0xc8322b, { id: 1482 }); b.box(1.35, .42, .27, .55, .55, .06, 0xc8322b, { id: 1482 }); b.egg(1.35, .62, .5, .15, .2, .2, 0xf7a516, { n: 10, m: 7, id: 1483 }); b.ball(1.35, .88, .6, .13, 0xf7a516, { n: 9, m: 6, id: 1484 }); for (const s of [-1, 1]) { b.cyl(1.35 + s * .08, .97, .58, .045, .1, 4, 0xf7a516, { r1: .005, id: 1484 }); b.ball(1.35 + s * .05, .9, .725, .022, 0x17121f, { n: 5, m: 3, id: 1485 }); } b.tube([1.5, .55, .4], [1.72, .5, .62], .04, 5, 0xf7a516, { id: 1483 }); b.box(-.95, 1.5, .1, .9, .3, .04, 0xfff6e0, { id: 1486 }); for (let i = 0; i < 5; i++) b.box(-1.25 + i * .15, 1.56, .125, .08, .17, .01, 0xc8322b, { id: 1487 }); }
    b.end();
  }, false);
  return g;
}
// The seven o'clock round: every doorstep in the village, from a moving bicycle
export async function postRound(m, o = {}) {
  const at = (x, z) => { let b = null, s = 0, best = 0; for (let i = 0; i < LOOP.length - 1; i++) { const a = LOOP[i], c = LOOP[i + 1], L = hyp(c[0] - a[0], c[1] - a[1]), f = clamp(((x - a[0]) * (c[0] - a[0]) + (z - a[1]) * (c[1] - a[1])) / L / L), d = hyp(a[0] + (c[0] - a[0]) * f - x, a[1] + (c[1] - a[1]) * f - z); if (!b || d < b) { b = d; best = s + f * L; } s += L; } return [best, b, s]; };
  const all = [...isle.huts, ...houses()].filter(h => h !== live.ikeep && h !== o.skip).map(h => { const [s, d, T] = at(...h.door); return { h, x: h.door[0], z: h.door[1], y: land(...h.door), d, s: ((s - o.s0) % T + T) % T }; }).filter(q => q.d < 14).sort((a, b) => a.s - b.s), N = Math.min(o.n || 14, all.length), D = [];
  for (let i = 0; i < N; i++) D.push(all[Math.floor(i * all.length / N)]);
  const ids = ['w3', 'm2', 'w5', 'm3', 'w2', 'm6', 'w4', 'm5'], hello = ['Morning, Kayal!', 'Any news of my brother?', 'Is it the bill? Throw it BACK!', 'You are two minutes early!', 'Tea when you come round again!', 'Mind the hens!', 'Good arm, girl!', 'Is it from the hospital?', 'Your tyre is flat! …No. Sorry. It is my eyes.', 'Marry somebody, Kayal!'];
  D.forEach((q, i) => { if (i % 2 === 0) { const a = m.actor(ids[(i / 2 | 0) % 8], q.x + cos(q.h.rot) * 1.5, q.z - sin(q.h.rot) * 1.5, q.h.rot, { y: q.y, tint: { 2: pick(['#f7a516', '#8ecae6', '#14a39a', '#e0218a', '#f6f3ec']) }, scale: i % 6 === 4 ? .74 : 1 }); a.brain = null; a.nm = ''; q.a = a; } });
  let done = 0, good = 0, cd = 0, tm = o.time ?? 95, next = D[0]; const F = [], pr = ['x', 'Throw it'];
  const fx = f => { for (const q of D) if (!q.ok) { const d = hyp(q.x - P().x, q.z - P().z); if (d > 75) continue; const b = 1 + sin(G.time * 5 + q.s) * .08; f.quad(q.x, q.y + .14, q.z, 2.6 * b, 2.6 * b, 3, [1, .8, .25], .9, { flat: 0 }); f.quad(q.x, q.y + 3.4 + sin(G.time * 3 + q.s) * .15, q.z, .8, .8, 5, [1, .8, .25], q === next ? 1 : .45); } };
  (G.fxq ||= []).push(fx);
  const mt = m.meter('post', o.label || 'The morning post'), mc = m.meter('boat', 'The mail boat leaves', 1);
  m.board = { kind: 'post', get err() { let e = 99; for (const q of D) if (!q.ok) e = Math.min(e, aim(q)); return e; } };
  // how far off "exactly beside you" the doorstep is
  const aim = q => { const p = P(), v = p.car ? p.car.v : p.speed, y = p.car ? p.car.yaw : p.yaw, dx = q.x - p.x, dz = q.z - p.z, d = hyp(dx, dz); return d > 17 ? 99 : Math.abs(dx * sin(y) + dz * cos(y) - v * .22); };
  const u = m.tick(dt => {
    if (G.cut) return; cd -= dt; tm -= dt; const p = P(); hud.extra = pr;
    if (!next || next.ok) { const T = at(0, 0)[2], s = ((at(p.x, p.z)[0] - o.s0) % T + T) % T; next = null; let e = 1e9; for (const q of D) if (!q.ok) { const k = ((q.s - s + 5) % T + T) % T; if (k < e) { e = k; next = q; } } }
    if (next) { const n = nearest(next.x, next.z); m.mark('go', n.x, n.z, { color: '#ffd23f', y: next.y }); }
    if (I.act) { I.act = false; if (cd <= 0) { cd = .3; let q = null, e = 99; for (const r of D) if (!r.ok) { const k = aim(r); if (k < e) { e = k; q = r; } }
      if (!q || e > 8.5) { S.no(); toast(q && hyp(q.x - p.x, q.z - p.z) < 26 ? 'Wait until you are beside the door' : 'Nobody lives there', '', 1.4); }
      else { q.ok = 1; const kind = e < 2.4 ? 2 : e < 5 ? 1 : 0, g = bagMesh(m, b => { b.box(0, -.03, 0, .5, .05, .34, 0xfff6e0, { id: 1490 }); b.box(.14, .02, -.06, .1, .01, .1, 0xc8322b, { id: 1491 }); }), side = rr(-1, 1) > 0 ? 1 : -1, tx = q.x + (kind ? 0 : cos(q.h.rot) * 1.5 * side), tz = q.z - (kind ? 0 : sin(q.h.rot) * 1.5 * side); F.push({ q, g, kind, t: 0, x: p.x, y: p.y + 1.4, z: p.z, tx, tz, D: hyp(tx - p.x, tz - p.z) }); S.whoosh(.12); emit('buzz', 30); p.man.layer('throw', 'point', 'r', { k: 18 }); setTimeout(() => P().man.layer('throw', null), 320); } } }
    for (const f of [...F]) { f.t += dt / clamp(f.D / 15, .35, .8); const k = clamp(f.t); f.g.position.set(lerp(f.x, f.tx, k), lerp(f.y, f.q.y + .06, k) + sin(k * PI) * (1.2 + f.D * .1), lerp(f.z, f.tz, k)); f.g.rotation.set(k * 5, k * 14, 0); if (k >= 1) { F.splice(F.indexOf(f), 1); f.g.rotation.set(0, rr(-1, 1), 0); done++; good += f.kind === 2 ? 1 : 0; const w = ['CRASH! The flowerpot', 'On the path!', 'DOORSTEP!'][f.kind]; word(w, f.tx, f.q.y + 2, f.tz, ['#ff7a6b', '#ffffff', '#ffd23f'][f.kind], 1.2); if (!f.kind) { S.crash(.35); G.fx.puff(f.tx, f.q.y + .4, f.tz, 6, [.7, .4, .3], .4, 1); } else S.pick(); const w2 = D.find(r => r.a && hyp(r.x - f.tx, r.z - f.tz) < 9); if (w2 && !w2.sd) { w2.sd = 1; w2.a.play('wave'); shout(w2.a, f.kind ? hello[(D.indexOf(w2) / 2 | 0) % hello.length] : 'My GERANIUM!', 2.6); } } }
    mt.v = done / N; mt.n = `The morning post: ${done} of ${N}`; mc.v = clamp(tm / (o.time ?? 95)); mc.c = tm < 15 ? 'bad' : tm < 32 ? 'warn' : '';
    if (tm <= 0) m.fail('The mail boat has gone. She has never missed it. She will never let herself forget it');
  });
  try { await m.until(() => done >= N && !F.length); } finally { u(); hud.extra = null; m.board = null; m.unmark('go'); m.noMeter('post'); m.noMeter('boat'); const j = G.fxq.indexOf(fx); if (j >= 0) G.fxq.splice(j, 1); }
  return { good, n: N };
}
// a doorstep: what they care about is all round them; what you say has to be about that
export async function persuade(m, a, o) {
  const n = o.name, K = o.me, f = [sin(a.yaw), cos(a.yaw)], at = (r, u) => [a.x + f[1] * r + f[0] * u, a.y, a.z - f[0] * r + f[1] * u], [lx, lz] = o.look || [0, .6]; let tries = 0;
  const peer = t => { const c = at(lx * .45, lz + 3.6), q = at(lx, lz * .6); cine.set({ p: [c[0], a.y + 1.9, c[2]], at: [q[0], a.y + .95, q[2]], fov: 46 }, { p: [c[0], a.y + 1.75, c[2]], at: [q[0], a.y + .95, q[2]], fov: 38 }, 5); return m.lines([['kayal', t, { ...K, kind: '', mood: 'calm' }]]); };
  for (; ;) {
    let pickd = -1;
    await m.scene(async () => { cine.two(P(), a, { d: 2.9 }); await m.lines(tries ? [[a.id, o.again || 'You again, postmistress.', { actor: a, name: n }]] : o.open); await peer(tries ? o.hint2 || o.hint : o.hint); });
    P().locked = true;
    m.board = { kind: 'ask', right: o.right, get want() { return o.right; } };
    pickd = await choose(o.say.map(q => q[0]), m.dead);
    m.board = null;
    P().locked = false;
    await m.scene(async () => { cine.over(P(), a, { fov: 33 }); await m.lines([['kayal', o.say[pickd][0], K]]); cine.near(a, -12, 1.35, 1.55, { fov: 29 }); await m.lines(o.say[pickd][1].map(t => [a.id, t, { actor: a, name: n, mood: pickd === o.right ? 'happy' : 'worry' }])); });
    if (pickd === o.right) { S.stamp(); word('SIGNED!', a.x, a.y + 2.4, a.z, '#ffd23f', 1.5); emit('buzz', 120); return tries; }
    tries++; S.no(); m.st.late = (m.st.late || 0) + 1;
    toast('Not that. Look at what is on the doorstep', 'red', 3.2);
    await m.sleep(.4);
    m.goal(`Try ${n} again`);
    await m.at(a.x + sin(a.yaw) * 1.7, a.z + cos(a.yaw) * 1.7, 'Knock again', { r: 1.6, y: a.y });
  }
}

// Forty-one letters before midnight. They come down the counter; turn them the right way up, and stamp them.
export async function stampWork(m, o = {}) {
  const N = o.n ?? 41, L = [], names = ['A. Fernando', 'Mary K.', 'Old Velu', 'S. Rahim', 'P. Xavier', 'Lakshmi', 'The Priest', 'J. Pereira', 'Meena R.', 'Dr. Paul', 'B. Moses', 'Granny Chellam', 'Two Brothers', 'K. Das', 'The Schoolmaster', 'Fatima', 'Boat 7', 'Anbu']; let made = 0, done = 0, ruined = 0, gap = 0, thump = 0, say = '', st = 0, bell = 0, tm = o.time ?? 75;
  const pr = ['x', 'STAMP!'], tu = ['a', 'Turn it over']; hud.stick = 'Right way up, then stamp'; P().locked = true; const free = () => { P().locked = false; hud.stick = ''; }; m.un.push(free);
  const X0 = 330, B = board(m, 700, 330, (g, t) => {
    box(g, 5, 5, 690, 320, '#8a5a3b', 7, 12); dots(g, 9, 9, 682, 312, '#7c4f32', 11, 2);
    text(g, 'REGISTERED POST', 24, 34, 25, PAPER, { a: 'left', line: 6 }); text(g, `${done} of ${N}`, 676, 34, 28, GOLD, { a: 'right', line: 7 });
    for (let i = 0; i < (o.spoil ?? 5); i++) disc(g, 330 + i * 22, 34, 7.5, i < ruined ? RED : '#17121f', 3);
    box(g, 14, 108, 672, 140, '#6d4c35', 5, 6); for (let i = 0; i < 22; i++) { const x = ((i * 34 + t * 60) % 720); g.strokeStyle = '#5b3a29'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 112); g.lineTo(x, 244); g.stroke(); }
    box(g, X0 - 70, 98, 140, 160, '#ffffff22', 4, 8);
    for (const q of L) { g.save(); g.translate(q.x, 178 + (q.fall ? q.fall * 260 : 0)); g.rotate(q.r + (q.fall || 0) * 2); const f = Math.cos(q.f * PI), k = Math.max(.06, Math.abs(f)); g.scale(1, k); if (f > 0) { box(g, -58, -38, 116, 76, '#fff6e0', 4, 3); g.fillStyle = '#23407a'; for (let i = 0; i < 3; i++) g.fillRect(-46, -14 + i * 13, 60 - i * 14, 4); text(g, q.n, -46, -26, 13, INK, { a: 'left', w: 800, f: '"Baloo 2", sans-serif' }); box(g, 26, -32, 24, 28, '#d2342a', 3); if (q.done) { g.strokeStyle = '#23407a'; g.lineWidth = 4; g.beginPath(); g.arc(20, 4, 23, 0, 7); g.stroke(); text(g, '9 JUN', 20, 5, 13, '#23407a', { w: 800, f: '"Baloo 2", sans-serif' }); } if (q.bad) text(g, 'SPOILT', 0, 6, 32, RED, { line: 6, lc: '#fff' }); } else { box(g, -58, -38, 116, 76, '#efe2c4', 4, 3); g.strokeStyle = INK; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-57, -37); g.lineTo(0, 8); g.lineTo(57, -37); g.stroke(); disc(g, 0, 6, 10, RED, 3); } g.restore(); }
    // the stamp, with a hand behind it
    const y = 66 + Math.max(0, thump) * 210; box(g, X0 - 13, y - 62, 26, 52, '#6d4c35', 5, 10); box(g, X0 - 34, y - 12, 68, 24, '#17121f', 4, 5);
    box(g, 14, 262, 672, 50, '#3a2c28', 4, 6); const mm = Math.floor(tm / (o.time ?? 75) * 60), h = mm >= 60 ? 11 : 11; text(g, `${h}:${String(59 - Math.min(59, mm)).padStart(2, '0')} p.m.`, 90, 288, 25, tm < 12 ? '#ff7a6b' : PAPER, { w: 800, f: '"Baloo 2", sans-serif' }); text(g, 'After midnight, the date is wrong', 420, 288, 17, '#c9b79c', { w: 700, f: '"Baloo 2", sans-serif' });
    if (st > 0) text(g, say, X0, 146, 40, say === 'THUMP!' ? GOLD : '#ff7a6b', { line: 10 });
  }, { u: 60 });
  m.board = { kind: 'stamp', L, X0 };
  const u = m.tick(dt => {
    if (G.cut) return;
    thump -= dt * 5; st -= dt; tm -= dt; hud.extra = pr; hud.extra2 = tu; const pace = lerp(150, 285, clamp(done / N)) * (1 - m.fails * .07);
    if ((gap -= dt) < 0 && made < N + ruined) { made++; gap = lerp(1.3, .62, clamp(done / N)); L.push({ x: 780, r: rr(-.12, .12), f: Math.random() < .42 ? 1 : 0, F: 0, n: pick(names) }); L.at(-1).F = L.at(-1).f; }
    for (const q of [...L]) { q.x -= pace * dt; q.f = damp(q.f, q.F, 16, dt); if (q.fall !== undefined) q.fall += dt * 1.5; if (q.x < X0 - 82 && !q.done && !q.bad) { q.bad = 1; q.fall = 0; ruined++; S.no(); } if (q.x < -90 || q.fall > 1) L.splice(L.indexOf(q), 1); }
    const at = L.filter(q => !q.done && !q.bad).sort((a, b) => a.x - b.x)[0];
    if (I.press.has('a') && at && at.x < 660) { at.F = at.F ? 0 : 1; S.page(); emit('buzz', 20); }
    if (I.act) { I.act = false; thump = 1; S.stamp(); emit('buzz', 45); if (at && Math.abs(at.x - X0) < 66) { if (at.F === 0) { at.done = 1; done++; say = 'THUMP!'; st = .3; S.pick(); if (done % 10 === 0 && done < N) word(`${N - done} TO GO!`, undefined, 0, 0, '#ffd23f', 1.3); } else { at.bad = 1; at.fall = 0; ruined++; say = 'WRONG SIDE!'; st = .7; S.no(); } } else { say = 'Nothing there!'; st = .5; } }
    if (tm < 12 && Math.floor(tm) !== bell) { bell = Math.floor(tm); S.tick(); }
    if (ruined >= (o.spoil ?? 5)) m.fail('Too many spoilt. She only had forty-one forms');
    if (tm <= 0) m.fail('Midnight. Tomorrow’s date is no use to anybody');
    o.each?.(done, dt);
  });
  try { await m.until(() => done >= N); } finally { u(); B.close(); free(); hud.extra = hud.extra2 = null; m.board = null; }
}
void on; void shout; void ground; void hyp; void cos; void SAF; void TEAL;
