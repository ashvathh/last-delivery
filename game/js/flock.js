// Getting people off a beach with a horn. They have been jumping out of the way of that horn for years.
import { G, rr, pick, emit } from './state.js';
import { hud, toast, word, shout, markers } from './hud.js';
import { S } from './sfx.js';
import { I } from './input.js';
import { clamp, wrap } from './people.js';
import { P, hyp } from './kit.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI;
// o: { home: [x, z], r, groups: [{ nm, icon, x, z, cast: [[id, dx, dz, act, tint]], quips, home, sp, scat }], pen: people at the slip, done(g), each(n, of) }
export async function flock(m, o) {
  const [hx, hz] = o.home, L = [], GR = o.groups.map(g => ({ ...g, n: g.cast.length, said: 0, cool: 0 }));
  GR.forEach((g, gi) => g.cast.forEach(([id, dx, dz, act, tint, sc], i) => { const a = m.actor(id, g.x + dx, g.z + dz, rr(-PI, PI), { ...(tint ? { tint } : {}), ...(sc ? { scale: sc } : {}), ghost: 1 }); a.brain = null; a.free = 1; a.act0 = act; if (act) a.play(act, { fade: .01, at: rr(0, 3) }); L.push({ a, g, gi, i, ox: g.x + dx, oz: g.z + dz, t: 0, calm: 0, st: 0 }); }));
  let done = 0, toot = 0, t = 0; const N = L.length, pr = ['x', 'Toot! Toot!'], live = q => q.st < 2;
  const F = fx => { fx.quad(hx, -1.55, hz, o.r * 2, o.r * 2, 3, [1, .84, .25], .8, { flat: 0 }); if (toot > 0) { const k = 1 - toot / .5; fx.quad(P().x, P().y + .3, P().z, 34 * k, 34 * k, 3, [1, 1, 1], 1 - k, { flat: 0 }); } }; G.fxq.push(F);
  m.goal(o.goal(0, N)); m.board = { kind: 'flock', L, GR, home: o.home, get done() { return done; }, N };
  const u = m.tick(dt => {
    if (G.cut) return; t += dt; toot -= dt; const p = P(), c = p.car; hud.extra = pr;
    if (I.act) { I.act = false; if (toot < .1) { toot = .5; S.horn(p.x, p.z, 'scooter'); setTimeout(() => S.horn(p.x, p.z, 'scooter'), 130); emit('buzz', 40); if (Math.random() < .5) word(pick(['TOOT TOOT!', 'PAARP!', 'TOOT!']), p.x, p.y + 2.2, p.z, '#ffd23f', .9); } }
    const v = c ? hyp(c.vx, c.vz) : p.speed || 0, near = toot > .25 ? 17 : c && v > 3 ? 7 : 3.6;
    for (const g of GR) { g.cx = g.cz = g.k = 0; g.cool -= dt; } for (const q of L) if (live(q)) { q.g.cx += q.a.x; q.g.cz += q.a.z; q.g.k++; }
    for (const [i, g] of GR.entries()) { if (!g.k) { m.unmark('fl' + i); if (!g.off) { g.off = 1; S.ok(); o.done?.(g); } continue; } g.cx /= g.k; g.cz /= g.k; markers.set('fl' + i, { x: g.cx, z: g.cz, y: -.2, big: 1, color: '#f7a516', icon: String(g.k) }); m.marks.add('fl' + i); }
    for (const q of L) {
      const a = q.a; if (q.st === 2) { if (a.z < 372 && !a.goal || (q.t -= dt) < -12) { q.st = 3; m.drop(a); } continue; } if (q.st > 2) continue;
      const dx = a.x - p.x, dz = a.z - p.z, d = hyp(dx, dz) || 1, tx = hx - a.x, tz = hz - a.z, D = hyp(tx, tz) || 1;
      if (D < o.r) { q.st = 2; q.t = 6; a.man.stop(.1); a.go([[hx + rr(-2.5, 2.5), hz - 2], [hx + rr(-2.5, 2.5), 364], [hx + rr(-9, 9), 356]], 4.2, { rush: 1 }); done++; S.pick(); emit('buzz', 30); m.goal(o.goal(done, N)); o.each?.(done, N); continue; }
      const scared = d < near;
      if (scared) {
        if (q.g.cool <= 0 && !q.i && q.g.said < q.g.quips.length) { q.g.cool = 5; shout(a, q.g.quips[q.g.said++], 2.6); }
        const toward = clamp((dx * tx + dz * tz) / (d * D) + .35), k = 1.15 * toward; let ux = dx / d + tx / D * k + (q.g.cx - a.x) * .05, uz = dz / d + tz / D * k + (q.g.cz - a.z) * .05; const U = hyp(ux, uz) || 1; q.dir = Math.atan2(ux / U, uz / U) + rr(-.14, .14) * (q.g.scat || 1); q.t = toot > .25 ? 3.1 : 1.1; if (a.man.act) a.man.stop(.12); }
      if (q.t > 0) { q.t -= dt; q.calm = 0; const v2 = (q.g.sp || 4.7) * (q.t < .5 ? .55 : 1); const px = a.x + sin(q.dir) * 5, pz = a.z + cos(q.dir) * 5; if (!a.goal || Math.abs(wrap(Math.atan2(a.goal.pts[0][0] - a.x, a.goal.pts[0][1] - a.z) - q.dir)) > .2 || hyp(a.goal.pts[0][0] - a.x, a.goal.pts[0][1] - a.z) < 2) a.go([px, Math.max(377, pz)], v2, { rush: 1 }); a.goal.sp = v2; }
      else { q.calm += dt; if (a.goal && !q.back) a.goal = null; if (q.calm > (o.back ?? 9) && hyp(a.x - q.ox, a.z - q.oz) > 3) { if (!q.back) { q.back = 1; a.go([q.ox, q.oz], 1.1); } } else if (q.calm > .8 && !a.goal && !a.man.act && a.act0) a.play(a.act0, { fade: .3 }); }
      if (q.t > 0) q.back = 0;
    }
  });
  try { await m.until(() => done >= N); } finally { u(); hud.extra = null; m.board = null; GR.forEach((g, i) => m.unmark('fl' + i)); const i = G.fxq.indexOf(F); if (i >= 0) G.fxq.splice(i, 1); }
  void toast; return t;
}
