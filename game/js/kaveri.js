// How to hide an elephant. (You do not. You ask her to be a hill.)
import { G, emit, rr, pick } from './state.js';
import { I } from './input.js';
import { hud, toast, word, shout } from './hud.js';
import { S } from './sfx.js';
import { land } from './phys.js';
import { Elephant } from './rails.js';
import { clamp, damp, lerp, wrap } from './people.js';
import { P, bagMesh } from './kit.js';
import { ease } from './thrill.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
export const jackfruit = m => { const g = bagMesh(m, b => { b.egg(0, 0, 0, .3, .24, .22, 0x9aa83a, { n: 10, m: 7, id: 759 }); b.tube([.26, .04, 0], [.42, .16, 0], .04, 5, 0x6d4c35); }); P().man.layer('carry', 'carry', 'arms', { k: 14 }); m.un.push(() => P().man.layer('carry', null)); m.tick(() => { g.position.set(P().x + sin(P().yaw) * .5, P().y + 1.15, P().z + cos(P().yaw) * .5); g.rotation.y = P().yaw; }); return g; };
// leaves on her back and head: from ten metres, in the dark, a rather nice hill
export function dressAsHill(m, E) {
  const g = bagMesh(m, b => { for (let i = 0; i < 46; i++) { const a = rr(0, 6.28), r = rr(.1, 1.1), x = sin(a) * r * .8, z = cos(a) * r * 1.5, y = .75 + (1.1 - r) * .55; b.ball(x, y, z, rr(.24, .44), pick([0x2f6f45, 0x3d7a4c, 0x4a8d55, 0x28603c]), { n: 7, m: 4, sy: .7, id: 1400 + i % 4 }); } for (let i = 0; i < 7; i++) b.tube([rr(-.6, .6), 1.1, rr(-1, 1)], [rr(-.8, .8), 1.9, rr(-1.2, 1.2)], .02, 4, 0x6d4c35, { id: 1405, r2: .008 }); });
  m.tick(() => { g.position.set(E.x, E.y + 2.15 * E.k, E.z); g.rotation.set(E.tilt || 0, E.yaw, 0, 'YXZ'); g.scale.setScalar(E.k); });
  return g;
}
// path: where the fruit should go. guards: [{x,z,out,look}], out = the way he faces when bored, look = the way that matters
export async function tusker(m, E, path, guards, o = {}) {
  const k = o.lvl ?? ease(m), L = guards.map((g, i) => { const a = m.actor('guard', g.x, g.z, g.out, { tint: { 2: '#4a5a6a' } }); a.brain = null; a.nm = ''; return { ...g, a, st: 'away', t: 2 + i * 1.7 }; });
  // seen from the side, like a very slow, very large platform game
  const V = o.view ?? 0; let cx = E.x, cz = E.z, cy_ = E.y; const shot = { rail: 1, f(dt, c) { const p = P(), mx = lerp(p.x, E.x, .42) + (path[i][0] - p.x) * .12, mz = lerp(p.z, E.z, .42) + (path[i][1] - p.z) * .12; cx = damp(cx, mx, 2.4, dt); cz = damp(cz, mz, 2.4, dt); cy_ = damp(cy_, Math.max(p.y, E.y), 2.4, dt); const D = o.dist ?? 17; c.position.set(cx - sin(V) * D, Math.max(cy_ + (o.up ?? 6.4), land(cx - sin(V) * D, cz - cos(V) * D) + 2.4), cz - cos(V) * D); c.lookAt(cx + sin(V) * 4, cy_ + 1.5, cz + cos(V) * 4); c.fov = 48; } };
  const cam = m.tick(() => { if (!G.cut && (!G.cam.shot || G.cam.shot.rail)) G.cam.shot = shot; G.cam.yaw = V; });
  let lost = 0;
  let sus = 0, frz = false, i = 0, moved = 0, seenL = null, talk = 0;
  const mt = m.meter('hill', 'Are you a hill?'), ms = m.meter('way', o.label || 'To the bungalow'), R0 = o.range ?? 30;
  hud.duck = 1;
  const pr = ['b', 'Be a hill'];
  const lenTo = j => { let s = hyp(path[j][0] - P().x, path[j][1] - P().z); for (let q = j + 1; q < path.length; q++) s += hyp(path[q][0] - path[q - 1][0], path[q][1] - path[q - 1][1]); return s; }, L0 = lenTo(0);
  const F = fx => { for (const g of L) { const on = g.st === 'look', w = g.st === 'turn', y = g.a.y + 1.5, f = g.a.yaw; for (let j = 1; j < 9; j++) { const d = j * R0 / 9; fx.quad(g.a.x + sin(f) * d, land(g.a.x + sin(f) * d, g.a.z + cos(f) * d) + .12, g.a.z + cos(f) * d, 2 + j * .95, 2 + j * .95, 0, on ? sus > .4 ? [1, .35, .25] : [1, .92, .6] : [.5, .55, .7], on ? .5 : .16, { flat: 0 }); } fx.quad(g.a.x + sin(f) * .4, y, g.a.z + cos(f) * .4, .7, .7, 0, [1, .95, .7], 1); if (w) fx.quad(g.a.x, g.a.y + 2.5, g.a.z, .7, .7, 5, [1, .85, .3], 1); if (on) fx.quad(g.a.x, g.a.y + 2.5, g.a.z, .7, .7, 5, [1, .3, .2], 1); } };
  (G.fxq ||= []).push(F);
  m.board = { kind: 'tusker', get danger() { return L.some(g => (g.st === 'turn' || g.st === 'look') && g.near); }, get frz() { return frz; }, get goal() { return lost ? [E.x, E.z] : path[i]; }, get far() { return hyp(E.x - P().x, E.z - P().z); } };
  m.goal(o.goal || 'Walk her to the bungalow. When a lamp turns: be a hill');
  const u = m.tick(dt => {
    if (G.cut) return;
    const p = P(); hud.extra2 = pr; talk -= dt;
    frz = p.sneak;
    // she follows the fruit, and stops when the fruit stops
    const d = hyp(E.x - p.x, E.z - p.z);
    E.hold = frz; E.max = 2.1;
    if (d > 12.5 && !lost) { lost = 1; S.trumpet?.(E.x, E.z, 1); toast('She has found something to eat. Go back and show her the fruit', '', 3); word('MUNCH.', E.x, E.y + 4, E.z, '#ffffff', 1.4); } if (lost && d < 4.6) { lost = 0; S.pick(); }
    if (lost) E.goal = null; else if (!frz && d > 4.4) E.goal = [[p.x - sin(p.yaw) * 1.5, p.z - cos(p.yaw) * 1.5]]; else if (d < 4) E.goal = null;
    if (hyp(path[i][0] - p.x, path[i][1] - p.z) < 6 && i < path.length - 1) i++;
    m.mark('go', path[i][0], path[i][1], { gps: false, color: '#43c06d', y: land(...path[i]) });
    moved = E.sp > .3 || p.sp > .5 ? 1 : 0; seenL = null;
    for (const g of L) {
      const D = Math.min(hyp(g.a.x - E.x, g.a.z - E.z), hyp(g.a.x - p.x, g.a.z - p.z)); g.near = D < R0 + 5;
      g.t -= dt;
      const y = g.st === 'look' || g.st === 'turn' && g.t < .25 ? g.look + sin(G.time * 1.1) * .25 : g.out + sin(G.time * .5 + g.x) * .3; g.a.yaw = wrap(g.a.yaw + clamp(wrap(y - g.a.yaw), -1, 1) * 5 * dt); g.a.want = null;
      if (g.t <= 0) { if (g.st === 'away') { g.st = 'turn'; g.t = lerp(1.35, .85, clamp(k)); if (g.near) { S.tick(); emit('buzz', 60); shout(g.a, pick(['Hm?', 'What was that?', 'Who is it?']), 1.1); } } else if (g.st === 'turn') { g.st = 'look'; g.t = rr(2.2, 3.2 + k); } else { g.st = 'away'; g.t = lerp(6, 4.2, clamp(k)) + rr(0, 1.6); if (g.near && talk < 0) { talk = 5; shout(g.a, pick(['Was that hill there yesterday?', 'Nice hill.', 'Only a hill. With ears.', 'I need new glasses.', 'Hills do not sneeze. I imagined it.']), 2.4); } } }
      if (g.st === 'look') { const see = t => { const dx = t.x - g.a.x, dz = t.z - g.a.z, q = hyp(dx, dz); return q < R0 && Math.abs(wrap(Math.atan2(dx, dz) - g.a.yaw)) < .55; }; if (see(E) || see(p)) { seenL = g; if (moved || !frz) sus += (moved ? .62 : .3) * (1 + k * .3) * dt; } }
    }
    if (!seenL) sus = Math.max(0, sus - .12 * dt);
    mt.v = clamp(sus); mt.c = sus > .6 ? 'bad' : sus > .3 ? 'warn' : ''; mt.n = frz ? 'You are a hill' : sus > .3 ? 'Hills do not walk' : 'Are you a hill?';
    ms.v = clamp(1 - lenTo(i) / L0);
    if (sus >= 1) { S.alert(); E.trumpet(); m.fail(pick(['“THAT HILL HAS A TRUNK!”', '“Sir! SIR! The hill is WALKING!”'])); }
  });
  try { await m.until(() => i === path.length - 1 && hyp(path[i][0] - P().x, path[i][1] - P().z) < 3.6 && hyp(E.x - P().x, E.z - P().z) < 11); } finally { u(); cam(); if (G.cam.shot === shot) G.cam.shot = null; hud.duck = 0; hud.extra2 = null; m.board = null; m.unmark('go'); m.noMeter('hill'); m.noMeter('way'); const j = G.fxq.indexOf(F); if (j >= 0) G.fxq.splice(j, 1); E.hold = false; }
  return L.map(g => g.a);
}
export { Elephant };
void I; void toast; void word; void damp; void PI;
