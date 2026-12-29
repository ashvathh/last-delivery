// The lightest parcel there is. It weighs nothing, it cannot be signed for, and it hates speed.
import { G, emit, rr, pick, on } from './state.js';
import { I } from './input.js';
import { hud, toast, word, shout } from './hud.js';
import { S } from './sfx.js';
import { ground } from './phys.js';
import { edges } from './map.js';
import { clamp, damp, lerp } from './people.js';
import { P, spot, hyp } from './kit.js';
import { lightUp } from './dark.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI;
// little clay lamps along the kerbs round a place, nearest first
const kerbLamps = (x, z, R, max = 90) => { const L = []; for (const e of edges) { let s = 2; for (let i = 1; i < e.pts.length; i++) { const a = e.pts[i - 1], b = e.pts[i], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; for (; s < l; s += 4.6) for (const q of [-1, 1]) { const X = a[0] + dx * s + dz * q * (e.hw + 1.4) + rr(-.5, .5), Z = a[1] + dz * s - dx * q * (e.hw + 1.4) + rr(-.5, .5), d = hyp(X - x, Z - z); if (d < R) L.push({ x: X, z: Z, d, p: rr(0, 9) }); } s -= l; } } L.sort((a, b) => a.d - b.d); const k = Math.max(1, L.length / max), o = []; for (let i = 0; i < L.length; i += k) o.push(L[i | 0]); for (const q of o) q.y = ground(q.x, q.z, 40, .3) + .12; return o; };
const FL = (fx, x, y, z, k, p) => { const f = .82 + .18 * sin(G.time * 11 + p) * sin(G.time * 6.1 + p * 3); fx.quad(x, y + .1 * k, z, 1.5 * k * f, 1.5 * k * f, 0, [1, .6, .2], .85); fx.quad(x, y + .1 * k, z, .22 * k, .4 * k * f, 0, [1, .95, .7], 1); };
// o: { stops: [{ x, z, nm, folk: [[id, dx, dz, tint]], say, r }], home: [x,z,label], time, gust }
export async function carryFlame(m, o) {
  const bike = G.bike, N = o.stops.length, lit = []; let f = 1, i = 0, left = o.time, gust = 0, gt = 5.5, warn = 0, ga = 0, hot = 0, rest = 0, out = false, v0 = 0, tips = 0, still = 0, last = { x: o.home[0], z: o.home[1], nm: o.home[2] || 'the lighthouse' }; const pr = ['x', 'Hold: cup your hand round it'];
  const mt = m.meter('flame', 'The flame', 1), tm = o.time ? m.meter('clock', '11:00 pm', 1) : null, sp = spot(m, [bike.x, bike.y + 1, bike.z], [bike.x, bike.y, bike.z + 1], -1.2, 1);
  const cast = k => { const q = o.stops[k]; if (!q || q.A) return; q.A = q.folk.map(([id, dx, dz, tint], j) => { const a = m.actor(id, q.x + dx, q.z + dz, Math.atan2(-dx, -dz), { tint }); a.brain = null; a.play(j ? 'look' : 'wave', { at: rr(0, 3), fade: .01 }); a.lp = rr(0, 9); return a; }); };
  cast(0); cast(1);
  const FX = fx => {
    const P0 = P(), c = G.cam.c.position; if (!out && f > 0) { const b = bike, x = b.x + sin(b.yaw) * .62, z = b.z + cos(b.yaw) * .62, y = b.y + 1.12; const lean = ga * .28; FL(fx, x + lean * cos(b.yaw), y, z - lean * sin(b.yaw), .35 + f * .75, 0); }
    for (const q of lit) { const t = G.time - q.t0; let n = 0; for (const l of q.L) { if (l.d > t * 17) break; const D = hyp(l.x - c.x, l.z - c.z); if (D > 125) continue; if (++n > 70) break; const k = clamp((t * 17 - l.d) / 6) * .8; if (D < 34) FL(fx, l.x, l.y, l.z, k, l.p); else fx.quad(l.x, l.y + .1, l.z, 1.3 * k + D * .008, 1.3 * k + D * .008, 0, [1, .68, .28], .9); } for (const a of q.A || []) if (!a.dead) FL(fx, a.x + sin(a.yaw) * .42, a.y + 1.12, a.z + cos(a.yaw) * .42, .5, a.lp); }
    if (gust > 0 || warn > 0) for (let k = 0; k < 9; k++) { const u = ((G.time * (gust > 0 ? 1.5 : .7) + k * .37) % 1), s = ga || .5, w = (k * 3.7 % 9) - 4.5, a = G.cam.yaw, X = P0.x + cos(a) * s * (u * 22 - 11) + sin(a) * (4 + w * 1.4), Z = P0.z - sin(a) * s * (u * 22 - 11) + cos(a) * (4 + w * 1.4); fx.quad(X, P0.y + .5 + (k % 4) * .8, Z, 1.6, .07, 2, [.9, .95, 1], (gust > 0 ? .8 : .35) * sin(u * PI)); }
    const q = o.stops[i]; if (!out && q) fx.quad(q.x, ground(q.x, q.z, 40, .3) + .1, q.z, 7, 7, 3, [1, .75, .3], .8, { flat: 0 }); if (out) fx.quad(last.x, ground(last.x, last.z, 40, .3) + .1, last.z, 7, 7, 3, [1, .4, .25], .9, { flat: 0 });
  }; (G.fxq ||= []).push(FX);
  const go = () => { const q = out ? last : o.stops[i]; m.goal(out ? `The flame is out. Light it again at ${last.nm}` : `Carry the flame to ${q.nm}. Slowly`); m.mark('go', q.x, q.z, { color: out ? '#ff7a6b' : '#f7a516' }); };
  go(); m.board = { kind: 'flame', get f() { return f; }, get to() { return out ? last : o.stops[i]; }, get gust() { return gust > 0 || warn > 0 && warn < .7; }, get out() { return out; }, get hot() { return hot; } };
  const pfft = why => { f = 0; out = true; S.no(); S.whoosh(.2); emit('buzz', 220); word('PFFT.', bike.x, bike.y + 2, bike.z, '#8ecae6', 1.8); toast(why, 'red', 3.6); go(); };
  let hurt = 0; const a1 = on('bump', v => { hurt = Math.max(hurt, v || 3); }), a2 = on('crash', (a, b, v) => { if (a === bike || b === bike) hurt = Math.max(hurt, v || 3); }), u1 = () => { a1(); a2(); };
  const u = m.tick(dt => {
    const p = P(), riding = p.car === bike; if (G.cut) return; const v = Math.abs(bike.v || 0), sh = !out && I.actHold ? 1 : 0; hud.extra = out ? null : pr;
    if (I.act) I.act = false;
    // your palm gets hot
    let on2 = sh && rest <= 0; if (on2) { hot += dt * .3; if (hot >= 1) { rest = 1.4; hot = .5; word(pick(['OW!', 'HOT!']), bike.x, bike.y + 2, bike.z, '#ff7a6b', 1); S.no(); on2 = false; } } else { hot = Math.max(0, hot - dt * .5); rest -= dt; }
    if (riding) p.man.layer('cup', on2 ? 'give' : null, 'arms');
    bike.mods ||= {}; bike.mods.top = on2 ? .42 : .8;
    // wind: some of it is yours, some of it comes off the sea
    if (!out) { if (warn > 0) { warn -= dt; if (warn <= 0) { gust = rr(1.3, 2.1); S.whoosh(.32); emit('buzz', 120); } } else if (gust > 0) gust -= dt; else { gt -= dt; if (gt <= 0) { gt = rr(6.5, 11) * (o.gust || 1); warn = 1.25; ga = Math.random() < .5 ? -1 : 1; S.whoosh(.12); if (tips < 2) { tips++; toast('Wind! Hold {x} to cup your hand round the flame', '', 2.6); } } } }
    const own = clamp((v - 7.4) / 5), drain = own * .34 + (gust > 0 ? (on2 ? .05 : .55) : 0); if (hurt > 0) { if (!out && riding) f -= clamp(hurt * .05, .1, .4); hurt = 0; } if (riding && v0 - v > 5) f -= .16; v0 = v;
    if (!out) { f = clamp(f - drain * dt + (drain < .02 ? .055 * dt : 0)); if (own > .45 && (still += dt) > 1.2 && tips < 5) { still = 0; tips++; toast('Too fast! The wind of your own riding will blow it out', '', 3); } if (!riding && gust > 0 && !on2) f -= .1 * dt; if (f <= 0) pfft(own > .2 ? 'You blew it out by riding too fast' : 'The wind took it'); }
    sp[0] = bike.x + sin(bike.yaw) * .6; sp[1] = bike.y + 1.5; sp[2] = bike.z + cos(bike.yaw) * .6; sp[7] = out ? 0 : (.35 + .75 * f) * (.92 + .08 * sin(G.time * 13));
    mt.v = f; mt.n = out ? 'Out' : on2 ? 'Cupped in your hand' : gust > 0 ? 'WIND!' : own > .1 ? 'Too fast!' : 'The flame'; mt.c = f < .3 ? 'bad' : f < .6 || own > .1 ? 'warn' : '';
    if (tm) { left -= dt; tm.v = clamp(left / o.time); tm.n = `11:${String(Math.floor(30 * (1 - clamp(left / o.time)))).padStart(2, '0')} pm`; tm.c = left < 30 ? 'bad' : left < 70 ? 'warn' : ''; if (left <= 0) m.fail('Half past eleven, and Harbour is still dark'); }
    const q = out ? last : o.stops[i]; if (q && hyp(q.x - p.x, q.z - p.z) < 5.2 && p.speed < 2) {
      if (out) { out = false; f = 1; S.pick(); word('LIT!', q.x, 3.4, q.z, '#ffd23f', 1.2); m.unmark('go'); go(); gt = 4; }
      else { q.t0 = G.time; q.L = kerbLamps(q.x, q.z, q.r || 85); lit.push(q); f = 1; gt = Math.max(gt, 5); gust = warn = 0; last = q; i++; lightUp(q.x, q.z, q.lr || 60, { quiet: 1 }); S.win(); emit('buzz', 120); word(pick(['VILAKKU!', 'LIGHT!', 'AH!']), q.x, 4.6, q.z, '#ffd23f', 1.7); for (const a of q.A) a.play('happy', { at: rr(0, 1) }); if (q.say) m.chat([[.7, 0], ...q.say]); m.unmark('go'); cast(i); cast(i + 1); if (i > 2) for (const a of o.stops[i - 3].A || []) if (!a.dead) m.drop(a); if (i < N) go(); o.each?.(i, N); }
    }
  });
  try { await m.until(() => i >= N); } finally { u(); u1(); hud.extra = null; m.noMeter('flame'); m.noMeter('clock'); m.unmark('go'); m.board = null; if (bike.mods) bike.mods.top = 1; P().man.layer('cup', null); sp[7] = 0; }
  return { lit, off() { const k = G.fxq.indexOf(FX); if (k >= 0) G.fxq.splice(k, 1); } };
}
void damp; void lerp; void shout;
