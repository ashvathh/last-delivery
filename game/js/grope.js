// In the dark you walk by ear: whistle, and the sound draws the walls. Everybody you find holds on to the shoulder in front.
import { G, emit, rr, pick } from './state.js';
import { I } from './input.js';
import { hud, toast, word, shout } from './hud.js';
import { S } from './sfx.js';
import { ground } from './phys.js';
import { clamp, damp, lerp, wrap } from './people.js';
import { P, bagMesh, hyp } from './kit.js';
import { ping } from './dark.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI;
// a whistle, two notes, up
export const wheet = () => S.wheet();
// o: { folk: [{ id, x, z, nm, tint, snd(x,z), hi, scale }], home: [x,z,r], drains: [[x,z]], goal(n,N), each(a,n) }
export async function darkWalk(m, o) {
  const H = [], L = [], N = o.folk.length, pr = ['x', 'Whistle']; let d = 0, cool = 0, fear = 0, run = 0, back = 0, fell = 0, hint = 0, t = 0, homeT = 0;
  const Y = (x, z, y) => ground(x, z, (y ?? 1.3) + .8, .3);
  const F = o.folk.map((f, i) => { const a = m.actor(f.id, f.x, f.z, f.yaw ?? rr(0, 6), { ghost: 1, tint: f.tint, scale: f.scale }); a.brain = null; a.nm = f.nm; a.f = f; a.free = 1; a.ct = 1.5 + i * .7; a.play(f.act || 'look', { at: rr(0, 3), fade: .01 }); return a; });
  const pits = (o.drains || []).map(([x, z]) => { const y = Y(x, z), g = bagMesh(m, b => { b.cyl(0, .015, 0, .78, .02, 14, 0x050308, { id: 1800 }); for (let i = 0; i < 10; i++) { const a = i * PI / 5; b.box(sin(a) * .86, .01, cos(a) * .86, .5, .05, .16, 0x8d99ae, { id: 1801, rot: a }); } b.cyl(1.5, .03, .4, .74, .05, 14, 0x6d7a8c, { id: 1802 }); }); g.position.set(x, y, z); g.rotation.y = rr(0, 6); return { x, z, y }; });
  const at = q => { const s = d - q; let lo = 0, hi = H.length - 1; if (hi < 1) return H[0]; if (s <= H[0].s) return H[0]; while (hi - lo > 1) { const k = (lo + hi) >> 1; if (H[k].s < s) lo = k; else hi = k; } const a = H[lo], b = H[hi], f = clamp((s - a.s) / (b.s - a.s || 1)); return { x: lerp(a.x, b.x, f), z: lerp(a.z, b.z, f), y: lerp(a.y, b.y, f), yaw: Math.atan2(b.x - a.x, b.z - a.z) }; };
  const join = a => { a.play(null); a.man.layer('hold', 'give', 'arms'); a.kx = a.x; a.kx0 = a.x; a.kz0 = a.z; a.kx = 0; a.jt = 0; L.push(a); fear = 0; S.pick(); emit('buzz', 50); word(`${L.length} of ${N}`, a.x, a.y + 2.3, a.z, '#ffd23f', 1.1); if (a.f.hi) m.chat([[.1, 0], [a.f.id, a.f.hi, { actor: a, name: a.nm, kind: '' }]]); o.each?.(a, L.length); };
  const drop = (a, say) => { const i = L.indexOf(a); if (i < 0) return; for (const q of L.splice(i)) { q.man.layer('hold', null); q.play('look', { fade: .2 }); q.ct = 1 + rr(0, 1.5); q.sp = 0; } S.no(); shout(a, say, 2); emit('buzz', 200); };
  const mt = m.meter('fear', 'Whistle, or they get frightened');
  hud.extra = pr; P().noRide = 1; m.un.push(() => { P().noRide = 0; });
  m.board = { kind: 'grope', F, L, home: o.home, pits, get cool() { return cool; }, get fear() { return fear; } };
  const FX = fx => { for (const a of F) if (!L.includes(a) && a.pr > 0) fx.quad(a.x, a.y + 2.5, a.z, .8 + a.pr * .5, .8 + a.pr * .5, 3, [1, .85, .35], a.pr); if (L.length === N) fx.quad(o.home[0], Y(o.home[0], o.home[1]) + .08, o.home[1], (o.home[2] || 3) * 2, (o.home[2] || 3) * 2, 3, [1, .75, .3], .9, { flat: 0 }); }; (G.fxq ||= []).push(FX);
  const u = m.tick(dt => {
    if (G.cut) return; t += dt; cool -= dt; fell -= dt; const p = P(); hud.extra = pr;
    const l = H.at(-1), k = l ? hyp(p.x - l.x, p.z - l.z) : 9; if (!l || k > .16) { if (l) d += Math.min(k, 1); H.push({ x: p.x, z: p.z, y: p.y, s: d }); if (H.length > 700) H.shift(); }
    if (I.act) { I.act = false; if (cool <= 0) { cool = 1.25; ping(p.x, p.z, { max: 30, v: 23, hold: 1.7, pri: 2 }); wheet(); emit('buzz', 30); p.man.mood = { smile: 0, o: .6 }; fear = Math.max(0, fear - .55); back = 4; } }
    // everybody still out there keeps making the only noise they know
    for (const a of F) if (!L.includes(a)) { a.pr = Math.max(0, (a.pr || 0) - dt * .8); a.ct -= dt; const q = hyp(a.x - p.x, a.z - p.z); if (a.ct < 0) { a.ct = a.f.every || rr(3.4, 4.6); a.pr = 1; ping(a.x, a.z, { max: 7.5, v: 12, a: .95, hold: 1.1 }); a.f.snd?.(a.x, a.z); if (q < 16 && Math.random() < .4) shout(a, pick(['Hello?', 'Is somebody there?', 'Over here!']), 1.4); } if (q < 2.1 && Math.abs(p.y - a.y) < 1.6) join(a); }
    // the chain
    L.forEach((a, i) => { a.jt = Math.min(1, a.jt + dt * 1.6); const q = at((i + 1) * .98), e = a.jt * a.jt * (3 - 2 * a.jt), X = lerp(a.kx0, q.x, e), Z = lerp(a.kz0, q.z, e), v = hyp(X - a.x, Z - a.z) / Math.max(dt, .001), yw = i ? Math.atan2(L[i - 1].x - X, L[i - 1].z - Z) : Math.atan2(p.x - X, p.z - Z); a.sp = 0; a.goal = null; a.vv = damp(a.vv || 0, Math.min(v, 6), 9, dt); a.x = X; a.z = Z; a.fy = undefined; a.yaw = wrap(a.yaw + wrap(yw - a.yaw) * Math.min(1, 9 * dt)); a.brain = () => { a.man.spd = a.vv; }; });
    // running breaks it, silence frightens it, drains swallow one shoe
    const v = p.sp ?? hyp(p.vx || 0, p.vz || 0); if (L.length && v > 4.3) { run += dt; if (run > 1.1) { run = 0; drop(L.at(-1), pick(['Wait! WAIT!', 'Slower! I have sandals!', 'I let GO!'])); if (hint++ < 2) toast('Do not run. The last one lets go', '', 3.5); } } else run = Math.max(0, run - dt * 2);
    if (L.length) { back -= dt; if (back < 0) fear = Math.min(1, fear + dt * .13); if (fear >= 1) { fear = .3; drop(L.at(-1), pick(['I cannot hear you! I am sitting DOWN!', 'Is anybody still in front?'])); } } else fear = 0;
    mt.v = fear; mt.c = fear > .7 ? 'bad' : fear > .4 ? 'warn' : ''; mt.n = L.length ? fear > .4 ? 'Whistle! They are frightened' : `Holding on: ${L.length} of ${N}` : 'Nobody is holding on yet';
    for (const q of pits) if (fell < 0 && hyp(q.x - p.x, q.z - p.z) < .72 && p.y < q.y + .3) { fell = 3; S.splash(.5); G.cam.add(.7); emit('buzz', 220); word('SPLOSH!', p.x, p.y + 1.6, p.z, '#8ecae6', 1.4); p.man.play('land', { fade: .05 }); const a = Math.atan2(p.x - q.x, p.z - q.z); p.put(q.x + sin(a) * 1.25, q.z + cos(a) * 1.25, p.yaw); if (L.length) drop(L.at(-1), pick(['Was that a DRAIN?', 'I am not stepping in that!'])); }
    for (const a of L) for (const q of pits) if (!a.wet && hyp(q.x - a.x, q.z - a.z) < .5) { a.wet = 1; S.splash(.3); shout(a, pick(['My SHOE!', 'That was cold!']), 1.6); }
    if (L.length === N && hyp(p.x - o.home[0], p.z - o.home[1]) < (o.home[2] || 3)) homeT = 1;
    o.tick?.(dt, { L, N, t });
  });
  try { let was = -1; await m.until(() => { if (L.length !== was) { was = L.length; o.goal?.(was, N); } return homeT; }); } finally { u(); hud.extra = null; m.noMeter('fear'); m.board = null; const i = G.fxq.indexOf(FX); if (i >= 0) G.fxq.splice(i, 1); P().man.mood = {}; }
  for (const a of L) { a.man.layer('hold', null); a.brain = null; a.vv = 0; a.sp = 0; a.free = 0; }
  return L;
}
