// The biggest pair of scales in the world: on one end a tide gate, on the other end everything heavy in Harbour.
import { G, emit, rr, pick } from './state.js';
import { hud, toast, word, markers } from './hud.js';
import { S } from './sfx.js';
import { I } from './input.js';
import { clamp, damp } from './people.js';
import { P, bagMesh, solid, hyp } from './kit.js';
import { live } from './marks.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI;
export const BARGE = { x: -349, z: 334, hx: 7.5, hz: 9.6, top: 1.32 };
const B = BARGE;
// the barge herself, one gangway to the west, a rope over the beam and a dial that means it
export function barge(m, at) {
  const B = at || BARGE;
  const g = bagMesh(m, b => {
    const R = 0x8c3a2a, D = 0x9c6f45, D2 = 0x8a5f3a; for (let i = 0; i < 16; i++) b.box(-7.5 + (i + .5) * .9375, -.14, 0, .9, .14, 19.2, i % 2 ? D : D2, { id: 2010 + i % 2 });
    b.box(0, -3.4, 0, 15.2, 3.26, 19.4, R, { id: 2012 }); b.box(0, -1.2, 0, 15.3, .24, 19.5, 0xf6f3ec, { id: 2013 }); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) b.lathe(s * 7.75, -.95 + (i % 2) * .1, -8.4 + i * 2.8, [[.46, 0], [.5, .16], [.46, .32]], 9, 0x23232b, { id: 2014 });
    for (const [x, z, w, d] of [[7.4, 0, .25, 19.2], [0, 9.5, 15, .25], [0, -9.5, 15, .25]]) { b.box(x, 0, z, w, .62, d, 0xf2c14e, { id: 2015 }); } for (let i = 0; i < 12; i++) b.box(-6.9 + i * 1.25, .1, 9.64, .4, .44, .02, 0x23232b, { id: 2016 });
    for (const x of [-5.4, 5.4]) { b.box(x, 0, 8.6, .5, 2.6, .5, 0x5c6475, { id: 2017 }); b.lathe(x, 2.5, 8.6, [[.34, 0], [.4, .2], [.34, .4]], 10, 0x2f3b48, { id: 2018 }); }
  }); g.position.set(B.x, B.top, B.z); if (at) { const r = [solid(m, B.x, B.z, B.hx + .1, B.hz, 0, -4, B.top), solid(m, B.x + 0, B.z + 9.5, B.hx, .15, 0, B.top, B.top + .62), solid(m, B.x, B.z - 9.5, B.hx, .15, 0, B.top, B.top + .62)]; void r; let t = 0; m.tick(dt => { t += dt; g.rotation.z = sin(t * .7) * .006; g.rotation.x = sin(t * .5) * .004; }); return { g, y: B.top }; }
  const gang = bagMesh(m, b => { b.box(0, -.1, 0, 3, .12, 17, 0xb5895a, { id: 2019 }); for (let i = 0; i < 8; i++) b.box(0, .02, -7.4 + i * 2.1, 2.9, .03, .16, 0x5d3f25, { id: 2020 }); }); gang.position.set(-358, 1.35, B.z);
  const rope = [-1, 1].map(s => bagMesh(m, b => b.tube([0, 0, 0], [0, 1, 0], .13, 7, 0xd9b45a, { id: 2021 }))), rop2 = [-1, 1].map(() => bagMesh(m, b => b.tube([0, 0, 0], [0, 1, 0], .13, 7, 0xd9b45a, { id: 2021 }))), run = (r, a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = hyp(...d); r.position.set(...a); r.scale.set(1, L, 1); r.rotation.set(0, 0, 0); r.quaternion.setFromUnitVectors(r.up.clone().set(0, 1, 0), r.up.clone().set(d[0] / L, d[1] / L, d[2] / L)); };
  const deck = solid(m, B.x, B.z, B.hx + .1, B.hz, 0, -4, B.top), plank = solid(m, -358, B.z, 1.6, 8.5, 0, -2, B.top + .02), rails = [solid(m, B.x + 7.4, B.z, .15, B.hz, 0, B.top, B.top + .62), solid(m, B.x, B.z + 9.5, B.hx, .15, 0, B.top, B.top + .62), solid(m, B.x, B.z - 9.5, B.hx, .15, 0, B.top, B.top + .62)]; void plank;
  const q = { g, deck, y: B.top, load: 0, sway: 0, set(y) { q.y = y; g.position.y = y; deck.y1 = y; rails.forEach(r => { r.y0 = y; r.y1 = y + .62; }); }, ropes() { live.gates.forEach((G2, i) => { const x = G2.position.x, sx = i ? 5.4 : -5.4; run(rope[i], [B.x + sx, q.y + 2.7, B.z + 8.6], [x, 9.5, 350]); run(rop2[i], [x, 9.5, 350], [x, G2.position.y + 6.2, 351.6]); }); }, inside(x, z, k = 0) { return Math.abs(x - B.x) < B.hx - k && Math.abs(z - B.z) < B.hz - k; } };
  let t = 0; m.tick(dt => { t += dt; g.rotation.z = sin(t * .8) * .004 + q.sway; q.sway = damp(q.sway, 0, 2, dt); q.ropes(); }); q.ropes(); return q;
}
// L: [{ id, type, t (tonnes), nm, x, z, yaw, color }]. need: how many tonnes. o.ele: the elephant
export async function loadBarge(m, bg, L, need, o = {}) {
  const V = L.map(q => { const c = m.car(q.type, q.x, q.z, q.yaw, q.color ?? null, q.o || {}); c.keep = 1; return { ...q, c, on: 0, sol: null }; }), E = o.ele; let tot = 0, shown = -1, ban = 0, sat = 0;
  const mt = m.meter('tons', 'The barge'), lab = t => (t % 1 ? (t < 1 ? '½' : Math.floor(t) + '½') : String(t)) + ' tonnes';
  m.board = { kind: 'scales', V, E, get tot() { return tot; }, need, B, get ban() { return ban; }, get sat() { return sat; } };
  const fit = c => { const s = sin(c.yaw), k = cos(c.yaw), l = c.sp.L / 2 - .5, w = c.sp.W / 2; return [[l, w], [l, -w], [-l, w], [-l, -w]].every(([a, b]) => bg.inside(c.x + s * a + k * b, c.z + k * a - s * b, -.35)); };
  const u = m.tick(dt => {
    if (G.cut) return; const p = P(); let T = 0;
    for (const v of V) {
      const c = v.c, mine = p.car === c, was = v.on; v.on = Math.abs(c.v) < 1.2 && fit(c) ? 1 : 0; if (v.on) T += v.t;
      if (v.on && !was) { S.land(8 + v.t); S.clunk(); emit('buzz', 90); bg.sway = clamp((B.z - c.z) * .0006 * v.t, -.02, .02); word(`+${lab(v.t).replace(' tonnes', '')}`, c.x, bg.y + 3.4, c.z, '#7dffa8', 1.5); o.on?.(v); }
      if (!mine && !v.sol) v.sol = solid(m, c.x, c.z, c.sp.W / 2, c.sp.L / 2 - .1, c.yaw, 0, c.y + c.sp.H); if (mine && v.sol) { v.sol.off = true; v.sol = null; }
      if (!mine && bg.inside(c.x, c.z)) { c.y = bg.y + .02; if (v.sol) { v.sol.y1 = c.y + c.sp.H; } }
      const id = 'ld' + v.id; if (v.on || mine) { if (m.marks.has(id)) { markers.delete(id); m.marks.delete(id); } } else { markers.set(id, { x: c.x, z: c.z, y: 1.3 + c.sp.H * .5, big: 1, color: '#f7a516', txt: lab(v.t) }); m.marks.add(id); }
    }
    if (E) {
      const d = hyp(E.x - p.x, E.z - p.z), here = bg.inside(E.x, E.z, 1.2); if (sat) T += 4; const pr = !p.car && !sat && d < 5 ? here ? ['x', 'Give her the bananas'] : ban ? null : ['x', 'Show her the bananas'] : null; if (pr) { hud.extra = pr; if (I.act) { I.act = false; if (here) { sat = 1; ban = 0; E.goal = null; E.hold = 1; p.man.play('give'); E.trumpet(); S.land(20); G.cam.add(.8); emit('buzz', 260); word('+4', E.x, bg.y + 4.6, E.z, '#7dffa8', 1.9); bg.sway = .02; o.on?.({ id: 'kav', t: 4 }); } else { ban = 1; E.hold = 0; p.man.play('give'); S.ok(); o.follow?.(); } } } else if (hud.extra && /bananas/.test(hud.extra[1])) hud.extra = null;
      if (ban && !sat) { const D = hyp(p.x - E.x, p.z - E.z); if (D > 16 || p.car) { if (D > 26) { ban = 0; E.goal = null; toast('Kaveri has lost interest. Go back to her with the bananas', '', 4); } } else if (D > 3.4) { E.goal = [[p.x - (p.x - E.x) / D * 2.6, p.z - (p.z - E.z) / D * 2.6]]; E.max = clamp(D * .55, 1.6, 3.6); } else E.goal = null; }
      E.fy = bg.inside(E.x, E.z, -.6) ? bg.y : E.x > -360 ? 1.36 : undefined; if (E.x > -341.6 - .4) E.x = -342; E.z = bg.inside(E.x, E.z, -1) ? clamp(E.z, B.z - B.hz + 1.6, B.z + B.hz - 1.8) : E.z;
      if (!sat && !ban) { markers.set('ldkav', { x: E.x, z: E.z, y: 3, big: 1, color: '#f7a516', txt: '4 tonnes' }); m.marks.add('ldkav'); } else { markers.delete('ldkav'); m.marks.delete('ldkav'); }
    }
    tot = T; bg.load = damp(bg.load, T, 2.5, dt); bg.set(B.top - bg.load * .011); mt.v = clamp(T / need); mt.c = T >= need ? '' : 'warn'; if (shown !== T) { shown = T; mt.n = `On the barge: ${T % 1 ? Math.floor(T) + '½' : T} of ${need} tonnes`; o.each?.(T); }
  });
  try { await m.until(() => tot >= need && !P().car); } finally { u(); m.noMeter('tons'); m.board = null; if (hud.extra && /bananas/.test(hud.extra[1])) hud.extra = null; for (const v of V) { markers.delete('ld' + v.id); m.marks.delete('ld' + v.id); } markers.delete('ldkav'); }
  return { V, tot };
}
void rr; void pick; void PI;
