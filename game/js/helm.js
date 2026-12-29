// Nine thousand tonnes, no captain. She answers the wheel about as fast as a relative you have asked for money.
import { G, emit, rr, pick } from './state.js';
import { I } from './input.js';
import { hud, toast, word } from './hud.js';
import { S } from './sfx.js';
import { clamp, damp, lerp, wrap } from './people.js';
import { P, bagMesh, hyp, noMap } from './kit.js';
import { live } from './marks.js';
import { isle } from './isle.js';
import { lamp2, sheets } from './dark.js';
import { HULL } from './bigship.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI;
export const stacks = (m, L) => bagMesh(m, b => { for (const [x, z, r, h] of L) { const H = h || r * 1.5; for (let i = 0; i < 4; i++) { const a = i * 1.9 + x, d = i ? r * .5 : 0, k = i ? .5 : 1; b.lathe(x + sin(a) * d, -3, z + cos(a) * d, [[r * (i ? .55 : .95), 0], [r * (i ? .48 : .74), H * .5 * k + 3], [r * (i ? .3 : .5), H * .85 * k + 3], [r * .2, H * k + 3], [0, H * k + 3.3]], 8, i % 2 ? 0x5b5168 : 0x6b6078, { id: 1930 + i % 3 }); } } });
// o: { ship, gates: [[x,z,w]], rocks: [[x,z,r]], hull: hits, each }
export async function steer(m, o) {
  const s = o.ship; let v = o.v0 ?? 4, w = 0, rud = 0, eng = 1, gi = 0, hits = 0, hurt = 0, t = 0; const N = o.gates.length, pads = [['a', 'Ahead', 1], ['b', 'Astern', 1]]; P().locked = true; P().stay = true; P().man.hidden = true; hud.stick = 'The wheel. Turn EARLY'; const mp = noMap(m), free = () => { mp(); P().stay = false; P().locked = false; P().man.hidden = false; hud.stick = ''; hud.pads = null; isle.hand = 0; isle.reach = 0; lamp2.on = 0; lamp2.reach = 0; lamp2.dip = 7; }; m.un.push(free);
  const mt = m.meter('hull', 'Her hull', 1), mg = m.meter('gate', 'The channel'); let ca = s.yaw;
  const cam = { rail: 1, f(dt, c) { ca = wrap(ca + wrap(s.yaw + rud * .16 - ca) * Math.min(1, dt * 1.7)); const p = s.w(0, -70, 0); c.position.set(s.x - sin(ca) * 82, 38 + s.y, s.z - cos(ca) * 82); c.lookAt(s.x + sin(ca) * 40, 4, s.z + cos(ca) * 40); c.fov = 56; void p; } }; const keep = m.tick(() => { if (!G.cut && (!G.cam.shot || G.cam.shot.rail)) G.cam.shot = cam; });
  isle.hand = 1; isle.lit = 1; lamp2.on = 1; lamp2.dip = 34;
  const sheetsOff = sheets(m);
  const pts = [[-4, 40], [4, 40], [-7.5, 22], [7.5, 22], [-8.2, 0], [8.2, 0], [-8.2, -22], [8.2, -22], [-7.6, -42], [7.6, -42], [0, 47]];
  const FX = fx => { for (let k = gi; k < Math.min(N, gi + 3); k++) { const [x, z, wd] = o.gates[k], q = o.gates[k - 1] || [s.x, s.z], a = Math.atan2(x - q[0], z - q[1]), al = k === gi ? 1 : .45; for (const e of [-1, 1]) { const X = x + cos(a) * wd * e, Z = z - sin(a) * wd * e; fx.quad(X, 3.4, Z, 9, 9, 0, e < 0 ? [.3, 1, .5] : [1, .35, .3], al); fx.quad(X, 3.4, Z, 3, 3, 6, [1, 1, 1], al); } if (k === gi) for (let j = 0; j < 5; j++) { const f = (j + .5) / 5 * 2 - 1; fx.quad(x + cos(a) * wd * f, .6, z - sin(a) * wd * f, 5, 5, 0, [1, .9, .6], .3, { flat: 0 }); } } for (const [x, z, r] of o.rocks) if (hyp(x - s.x, z - s.z) < 190) { const k = 1 + .06 * sin(t * 1.5 + x); fx.quad(x, .4, z, r * 2.5 * k, r * 2.5 * k, 3, [.85, .95, 1], .5, { flat: 0 }); } const b = s.w(0, 48, 0), st = s.w(0, -47, 0); for (const e of [-1, 1]) fx.quad(b[0] + cos(s.yaw) * e * 3, .7, b[2] - sin(s.yaw) * e * 3, 7 + v, 5, 1, [.9, .97, 1], clamp(v / 6) * .8); if (Math.random() < .5) G.fx.puff?.(st[0] + rr(-4, 4), .6, st[2] + rr(-4, 4), 1, [.85, .95, 1], 2.4); }; G.fxq.push(FX);
  m.goal(`Take her through the rocks. ${0} of ${N}`); m.board = { kind: 'helm', s, gates: o.gates, rocks: o.rocks, get gi() { return gi; }, get v() { return v; }, get w() { return w; } };
  const u = m.tick(dt => {
    if (G.cut) return; t += dt; hurt -= dt; hud.pads = pads; if (I.held?.a) eng = damp(eng, 1.25, 2, dt); else if (I.held?.b) eng = damp(eng, -.55, 2, dt); else eng = damp(eng, .82, 1.2, dt);
    rud = damp(rud, -I.mx, 1.5, dt); v = damp(v, 8.6 * eng, .22, dt); w = damp(w, rud * .19 * clamp(v / 5, -1, 1.2), .75, dt); s.yaw = wrap(s.yaw + w * dt); s.x += sin(s.yaw) * v * dt + cos(s.yaw) * -w * 5 * dt; s.z += cos(s.yaw) * v * dt - sin(s.yaw) * -w * 5 * dt; s.roll = damp(s.roll, w * .5 + sin(t * .7) * .012, 1.5, dt); s.pitch = sin(t * .55) * .008; s.y = sin(t * .6) * .25; s.set();
    // rocks against a hull ninety metres long
    for (const [x, z, r] of o.rocks) { if (hyp(x - s.x, z - s.z) > 70) continue; for (const [a, b] of pts) { const q = s.w(a, b, 0), d = hyp(q[0] - x, q[2] - z); if (d < r * .92) { const nx = (q[0] - x) / (d || 1), nz = (q[2] - z) / (d || 1); s.x += nx * (r * .92 - d); s.z += nz * (r * .92 - d); const L = a * cos(s.yaw) * 0 + (b > 0 ? 1 : -1); w += (nx * cos(s.yaw) - nz * sin(s.yaw)) * L * .05; if (hurt <= 0) { hurt = 2.4; hits += clamp(Math.abs(v) / 5, .5, 1.2); v *= .45; S.hit(12); S.crash?.(); S.rumble(.8); G.cam.add(1.3); emit('buzz', 380); word(pick(['KRRRUNCH!', 'SKREEE!', 'KRRRAAK!']), x, 14, z, '#ff7a6b', 1.8); o.hit?.(hits); } } } }
    const [gx, gz, gw] = o.gates[gi] || [0, 0, 1], q = o.gates[gi - 1] || [o.from[0], o.from[1]], ga = Math.atan2(gx - q[0], gz - q[1]), bow = s.w(0, 30, 0), al = (bow[0] - gx) * sin(ga) + (bow[2] - gz) * cos(ga), sd = Math.abs((bow[0] - gx) * cos(ga) - (bow[2] - gz) * sin(ga));
    if (al > 0 && gi < N) { if (sd < gw * 1.5) { gi++; S.pick(); emit('buzz', 60); m.goal(`Take her through the rocks. ${gi} of ${N}`); o.each?.(gi, N); } else if (al > 46) m.fail('She has gone the wrong side of the marks, and there is no way back'); }
    const g2 = o.gates[Math.min(gi, N - 1)], A = live.light, B = live.ilight; lamp2.a = wrap(lamp2.a + wrap(Math.atan2(g2[0] - A.x, g2[1] - A.z) - lamp2.a) * Math.min(1, dt * 1.6)); lamp2.reach = damp(lamp2.reach || 200, hyp(g2[0] - A.x, g2[1] - A.z), 2, dt); isle.beam = wrap(isle.beam + wrap(Math.atan2(g2[0] - B.x, g2[1] - B.z) - isle.beam) * Math.min(1, dt * 1.6)); isle.reach = damp(isle.reach || 200, hyp(g2[0] - B.x, g2[1] - B.z), 2, dt);
    const H = o.hull || 3; mt.v = clamp(1 - hits / H); mt.c = mt.v < .34 ? 'bad' : mt.v < .7 ? 'warn' : ''; mt.n = hits ? 'Her hull. She is leaking' : 'Her hull'; mg.v = gi / N; if (hits >= H) m.fail('She is full of water, and of very rich people');
    P().x = s.x; P().z = s.z; P().y = 16; P().vy = 0;
  });
  try { await m.until(() => gi >= N); } finally { u(); keep(); free(); sheetsOff(); m.noMeter('hull'); m.noMeter('gate'); m.board = null; const i = G.fxq.indexOf(FX); if (i >= 0) G.fxq.splice(i, 1); }
  return { hits, v };
}
void toast; void lerp; void HULL; void PI;
