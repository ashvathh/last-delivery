// The night train: one engine, five coaches with the lights on, and a guard with a lamp at the very end.
import { G } from './state.js';
import { bagMesh } from './kit.js';
import { addMover, moveTo, dropMover } from './phys.js';
import { S } from './sfx.js';

const L0 = 14.6; // a coach and the gap behind it
export function nightTrain(m, o = {}) {
  const z = o.z ?? -364.5, Y = o.y ?? 1.62, dir = o.dir ?? -1, n = o.n ?? 5, parts = [], mov = [];
  const engine = bagMesh(m, b => {
    b.box(0, .5, 0, 2.7, .5, 13, 0x23232b, { id: 1200 });
    b.box(0, 1, -.6, 2.8, 2.5, 11.2, 0xc8322b, { id: 1201, tc: 0x8c1c2a }); b.box(0, 1.5, -.6, 2.84, .4, 11.24, 0xffd23f, { id: 1202 });
    b.box(0, 1, 5.7, 2.6, 1.7, 1.6, 0xc8322b, { id: 1203, top: .92 }); b.box(0, 2.3, 5.02, 2.5, .95, .1, 0x9fd3e6, { id: 1204, k: 1, r: 220 });
    for (const s of [-1, 1]) { b.tube([s * .8, 1.5, 6.48], [s * .8, 1.5, 6.54], .2, 12, 0xfff2c0, { k: 5, id: 1205 }); for (let i = 0; i < 5; i++) b.box(s * 1.42, 2.1, -4.4 + i * 1.5, .03, .8, .9, 0x23232b, { id: 1206 }); }
    b.box(0, 3.5, 0, 1.4, .3, 6, 0x4a4f63, { id: 1207 }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b.tube([s * .95, .42, -4.6 + i * 1.8], [s * 1.05, .42, -4.6 + i * 1.8], .44, 12, 0x17121f, { id: 1208 });
  });
  parts.push(engine);
  for (let k = 0; k < n; k++) {
    const last = k === n - 1;
    parts.push(bagMesh(m, b => {
      b.box(0, .55, 0, 2.5, .4, 13.4, 0x23232b, { id: 1209 });
      b.box(0, .95, 0, 2.8, 2.45, 13.8, last ? 0x23407a : 0x7a1f2b, { id: 1210 }); b.box(0, 1.5, 0, 2.84, .16, 13.84, 0xf6e7c1, { id: 1211 });
      b.lathe(0, 0, 0, [[0, 0]], 3, 0, {}); b.slab([[-1.4, 3.4], [1.4, 3.4], [1.15, 3.78], [-1.15, 3.78]], -6.9, 6.9, 0xc9cfdb, { id: 1212 });
      for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const Z = -5.4 + i * 1.55; if (i === 0 || i === 7) { b.box(s * 1.42, 1.0, Z, .03, 2, .8, 0x4b1826, { id: 1213 }); continue; } b.box(s * 1.42, 1.95, Z, .03, .85, 1.05, last && i > 3 ? 0x2b2430 : 0xffd58a, { id: 1214, k: last && i > 3 ? 0 : 2 }); if (last) for (let q = 0; q < 5; q++) b.box(s * 1.45, 1.92, Z - .44 + q * .22, .03, .92, .035, 0x17121f, { id: 1215 }); }
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const Z = [-5, -3.6, 3.6, 5][i]; b.tube([s * .95, .42, Z], [s * 1.05, .42, Z], .42, 12, 0x17121f, { id: 1208 }); }
      if (last) { b.box(0, 1, -6.95, 1, 2.1, .06, 0x4b1826, { id: 1216 }); b.box(-.9, 1.1, -7.3, .5, .1, .7, 0x23232b, { id: 1217 }); for (const s of [-1.2, 1.2]) b.tube([s, .95, -7.6], [s, 1.95, -7.6], .03, 5, 0xffd23f, { id: 1218 }); b.tube([-1.2, 1.95, -7.6], [1.2, 1.95, -7.6], .03, 5, 0xffd23f, { id: 1218 }); b.box(0, .85, -7.2, 2.6, .12, .9, 0x4a4f63, { id: 1219 }); }
    }));
  }
  for (let k = 0; k <= n; k++) mov.push(addMover({ hx: 1.4, hz: 6.9, y0: Y, y1: Y + 3.7, train: 1 }));
  m.un.push(() => mov.forEach(dropMover));
  const T = { x: 0, v: 0, lamp: 0, dir, z, tail: 0 };
  // x: where the nose of the engine is
  T.set = x => { T.x = x; parts.forEach((p, k) => { const X = x - dir * (6.5 + k * L0); p.position.set(X, Y, z); p.rotation.y = dir < 0 ? -Math.PI / 2 : Math.PI / 2; moveTo(mov[k], X, Y, Y + 3.7, z, p.rotation.y); }); T.tail = x - dir * (6.5 + n * L0 + 7.6); };
  T.step = dt => { T.set(T.x + dir * T.v * dt); T.ck = (T.ck || 0) + T.v * dt; if (T.ck > 13) { T.ck = 0; if (Math.abs(G.P.x - T.x) < 90) S.clack(T.x, z); } };
  const F = fx => { if (T.gone) return; const X = T.x - dir * .4; for (const s of [-.8, .8]) fx.quad(X, Y + 1.5, z + s, 1.8, 1.8, 0, [1, .95, .75], .9); fx.quad(T.tail + dir * 1, Y + 2.6, z, .5, .5, 0, [1, .2, .15], .9); if (T.lamp > 0) { fx.quad(T.tail, Y + 2.3, z + .7, 2.4, 2.4, 0, [1, .9, .5], T.lamp); fx.quad(T.tail, Y + 2.3, z + .7, .8, .8, 0, [1, 1, .9], T.lamp); } };
  (G.fxq ||= []).push(F);
  m.un.push(() => { const i = G.fxq.indexOf(F); if (i >= 0) G.fxq.splice(i, 1); });
  T.set(o.x ?? 0);
  return T;
}
// long and short: the only alphabet two brothers ever needed. 'L' and 'S'
export async function blink(m, T, code, u = .34) { for (const c of code) { T.lamp = 1; S.tick?.(); await m.sleep(c === 'L' ? u * 2.6 : u * .8); T.lamp = 0; await m.sleep(u * 1.1); } }
