// Pass it on. A line of people, a lot of sand, and a tune that somebody always starts.
import { G, emit, pick } from './state.js';
import { I } from './input.js';
import { hud, word, shout } from './hud.js';
import { S } from './sfx.js';
import { clamp, lerp } from './people.js';
import { P, bagMesh } from './kit.js';

const sin = Math.sin, PI = Math.PI;
export const bagShape = (b, x = 0, y = 0, z = 0, c = 0xc9b184, r = 0) => b.box(x, y, z, .74, .24, .42, c, { id: 2190, rot: r, bev: 1 });
// A: the line, in order; me: which place is ours (the player stands there). n bags, bpm rising from a to b. on(k, n)
export async function chain(m, A, me, o) {
  const L = A.map(a => a || P()), beat0 = 60 / o.bpm[0], beat1 = 60 / o.bpm[1], mt = m.meter('wall', o.meter || 'The wall'), pr = ['x', 'Catch!'], pt = ['x', 'Pass it on!'], bags = []; let k = 0, done = 0, t = 0, next = .6, good = 0, streak = 0, ready = null, miss = 0, lead = 0;
  const T = () => lerp(beat0, beat1, clamp(done / o.n)), at = i => { const a = L[i]; return [a.x, (a.y ?? 1.3) + 1.05, a.z]; };
  P().locked = true; P().stay = true; const X0 = P().x, Z0 = P().z; hud.few = 'x'; const free = () => { P().locked = false; P().stay = false; hud.few = ''; P().man.layer('bag', null); }; m.un.push(free);
  const FX = fx => { const b = ready; if (!b) return; const q = at(me), k2 = clamp(b.e / b.w); fx.quad(q[0], q[1] + .1, q[2], 1.1 + (1 - k2) * 2.4, 1.1 + (1 - k2) * 2.4, 3, Math.abs(1 - k2) < .22 ? [.4, 1, .55] : [1, .85, .3], .95); }; (G.fxq ||= []).push(FX);
  const spawn = () => { const g = bagMesh(m, b => bagShape(b, 0, -.12, 0, pick([0xc9b184, 0xbfa676, 0xd2bd92]))); bags.push({ g, i: 0, f: 0, st: 'go' }); k++; };
  m.board = { kind: 'chain', get ready() { return ready && { d: ready.w - ready.e }; } };
  // a bag flies from place to place. At ours it waits for two hands
  const u = m.tick(dt => {
    P().x = X0; P().z = Z0; if (G.cut) return; t += dt; const Q = T(); next -= dt; if (next <= 0 && k < o.n + miss && bags.filter(b => b.i < me).length < 1 + (done > o.n * .5 ? 1 : 0)) { next = Q * 2; spawn(); }
    mt.v = clamp(done / o.n); mt.n = `${o.meter || 'The wall'}: ${done} of ${o.n}`; ready = null; hud.extra = null;
    for (let i = bags.length - 1; i >= 0; i--) {
      const b = bags[i]; if (b.st === 'drop') { b.v = (b.v || 0) - 12 * dt; b.g.position.y += b.v * dt; b.g.rotation.z += dt * 4; if (b.g.position.y < (L[me].y ?? 1.3) + .1) { b.g.position.y = (L[me].y ?? 1.3) + .1; b.st = 'lost'; b.t = 0; S.land?.(5); } continue; } if (b.st === 'lost') { b.t += dt; if (b.t > 2.5) { b.g.removeFromParent(); bags.splice(i, 1); } continue; }
      b.f += dt / (Q * .92); const j = b.i + 1, p = at(b.i), q = at(Math.min(j, L.length - 1)), f = clamp(b.f); b.g.position.set(lerp(p[0], q[0], f), lerp(p[1], q[1], f) + sin(f * PI) * .75, lerp(p[2], q[2], f)); b.g.rotation.set(f * 1.6, f * 2, 0);
      const wait = j === me || b.i === me; // coming to us, or leaving us
      if (wait) { b.e = b.f * Q * .92; b.w = Q * .92; if (!ready || b.f > ready.f) ready = b; }
      if (b.f >= 1 && !wait) { b.i = j; b.f = 0; if (j === L.length - 1) { b.g.removeFromParent(); bags.splice(i, 1); done++; good++; o.on?.(done, o.n); S.land?.(4); } else { const a = L[j]; if (a !== P()) a.play?.('give', { fade: .08 }); } }
      if (wait && b.f > 1 + .2 / b.w) { b.st = 'drop'; streak = 0; miss++; S.no(); emit('buzz', 140); word(pick(['OOF!', 'MY FOOT!', 'AIYO!']), ...at(me), '#ff7a6b', 1.2); if (miss === 2 || miss === 6) shout(L[me - 1], pick(['Look at ME, not at your feet!', 'We have more. Slowly!']), 2.4); }
    }
    if (ready) { hud.extra = ready.i === me ? pt : pr; if (I.act) { I.act = false; const e = Math.abs(ready.w - ready.e); if (e < .2) { const b = ready, out = b.i === me; b.i = out ? me + 1 : me; b.f = 0; streak++; S.clunk(); emit('buzz', 30); P().man.play(out ? 'give' : 'carry', { fade: .06 }); P().man.layer('bag', out ? null : 'carry', 'arms'); if (out && b.i === L.length - 1) { /* straight on to the wall */ } if (streak === 8) word('ONE RHYTHM!', ...at(me), '#7dffa8', 1.2); } else if (ready.e > ready.w * .35) { streak = 0; S.no(); } } } else if (I.act) I.act = false;
    lead += dt; if (lead > Q) { lead -= Q; S.drum?.(.12); }
  });
  try { await m.until(() => done >= o.n); } finally { u(); const i = G.fxq.indexOf(FX); if (i >= 0) G.fxq.splice(i, 1); hud.extra = null; m.noMeter('wall'); m.board = null; free(); bags.forEach(b => b.g.removeFromParent()); P().man.stop(.2); }
  return { miss, good };
}
