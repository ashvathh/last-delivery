// Sixty grams, four propellers, one battery: Pintu's drone goes where nobody would post a person.
import { G, emit, rr } from './state.js';
import { I } from './input.js';
import { hud, toast, word } from './hud.js';
import { S } from './sfx.js';
import { ground, push } from './phys.js';
import { clamp, damp, lerp, wrap } from './people.js';
import { P, bagMesh } from './kit.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
// o: { at:[x,y,z], yaw, top (ceiling), spots:[{x,y,z,label,right,say}], pads:[[x,y,z]], fans:[[x,z,r,y0]], nets:[{x,z,yaw}], bat (seconds), exit:[x,y,z], hint(t) }
export async function flyDrone(m, o) {
  const d = { x: o.at[0], y: o.at[1], z: o.at[2], vx: 0, vy: 0, vz: 0, yaw: o.yaw || 0, bat: 1, spin: 0, hurt: 0, roll: 0, pitch: 0 }, T = o.bat || 100;
  const body = bagMesh(m, b => { b.box(0, -.04, 0, .2, .08, .28, 0xf7a516, { id: 1600 }); b.box(0, -.02, .15, .09, .06, .04, 0x17121f, { id: 1601 }); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { b.tube([0, 0, 0], [x * .22, .02, z * .22], .014, 4, 0x23232b, { id: 1602 }); b.cyl(x * .22, 0, z * .22, .024, .05, 6, 0xd2342a, { id: 1603 }); } b.poly([[-.03, .05, -.1], [.03, .05, -.1], [0, .16, -.2]], 0xe0218a, { id: 1604 }); b.poly([[.03, .05, -.1], [-.03, .05, -.1], [0, .16, -.2]], 0xe0218a, { id: 1604 }); });
  const rot = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => { const g = bagMesh(m, b => { b.box(0, .055, 0, .26, .008, .025, 0x23232b, { id: 1605 }); b.box(0, .055, 0, .025, .008, .26, 0x23232b, { id: 1605 }); }); g.userData.o = [x * .22, z * .22]; return g; });
  const fans = (o.fans || []).map(([x, z, r]) => { const g = bagMesh(m, b => { b.cyl(0, 0, 0, .3, .5, 8, 0x3a3f4b, { id: 1606 }); for (let i = 0; i < 4; i++) { const a = i * PI / 2; b.box(sin(a) * r * .5, .1, cos(a) * r * .5, a % PI ? r * .92 : .5, .06, a % PI ? .5 : r * .92, 0x9aa6bb, { id: 1607 }); } b.tube([0, .5, 0], [0, 1.4, 0], .06, 5, 0x3a3f4b); }); g.position.set(x, o.top - .5, z); return g; });
  let cy = d.yaw, look = 0, hintI = 0, tt = 0, near = null, done = null, out = false, left = o.home || 40; const mb = m.meter('bat', 'Battery', 1), pr = ['x', 'Read the label'], pads = [['a', 'Up', 1], ['b', 'Down', 1]];
  P().locked = true; const was = P().man.group.visible; const shot = { rail: 1, f(dt, c) { look = damp(look, Math.abs(I.lx || 0) > .02 ? look - I.lx * 1.4 : look, 6, dt); cy = wrap(cy + wrap(d.yaw - cy) * (1 - Math.exp(-2.6 * dt))); const a = cy, D = 1.55, px = d.x - sin(a) * D, pz = d.z - cos(a) * D, q = push(px, pz, .16, d.y + .1, d.y + .5); c.position.set(q.x, Math.min(o.top - .25, d.y + .5), q.z); c.lookAt(d.x + sin(a) * 1.2, d.y + .02, d.z + cos(a) * 1.2); c.fov = 62 + clamp(hyp(d.vx, d.vz) / 6) * 8; } };
  const off = () => { P().locked = false; P().man.group.visible = was; hud.pads = null; if (G.cam.shot === shot) G.cam.shot = null; }; m.un.push(off); hud.pads = pads; hud.stick = 'Fly. Up is forward';
  const F = fx => { for (const q of o.spots) { const y = q.y + .1; if (q.read) { fx.quad(q.x, y + .7, q.z, .5, .5, 0, q.right ? [.3, 1, .5] : [.5, .5, .6], .6); } else { fx.quad(q.x, y, q.z, 1.3, 1.3, 0, [1, .8, .25], .28 + .1 * sin(G.time * 4 + q.x)); fx.quad(q.x, y + .8 + sin(G.time * 3 + q.z) * .08, q.z, .55, .55, 5, [1, .8, .25], 1); } } for (const q of o.pads || []) fx.quad(q[0], q[1] + .06, q[2], 1.5, 1.5, 3, [.3, 1, .55], .9, { flat: 0 }); for (const [x, z, r] of o.fans || []) for (let i = 0; i < 6; i++) { const y = o.top - .8 - ((G.time * 3 + i * 1.1) % 6.6); fx.quad(x + sin(i * 2.4 + G.time) * r * .5, y, z + cos(i * 2.4 + G.time) * r * .5, .12, 1.1, 0, [.8, .9, 1], .35); } for (const l of o.beams || []) { const y = l.y0 + (l.y1 - l.y0) * (.5 + .5 * sin(G.time * l.w + (l.p || 0))); l.y = y; const n = Math.ceil(l.len / .7); for (let i = 0; i <= n; i++) { const k = -l.len / 2 + l.len * i / n; fx.quad(l.x + cos(l.yaw) * k, y, l.z - sin(l.yaw) * k, .5, .5, 0, [1, .25, .2], .55); fx.quad(l.x + cos(l.yaw) * k, y, l.z - sin(l.yaw) * k, .14, .14, 0, [1, .9, .9], 1); } } fx.quad(d.x, d.y, d.z, .16, .16, 0, G.time % .8 < .4 ? [1, .3, .2] : [.3, 1, .5], 1); if (out) { fx.quad(o.exit[0], o.exit[1], o.exit[2], 2.4 + sin(G.time * 5) * .2, 2.4 + sin(G.time * 5) * .2, 3, [.3, 1, .55], 1); } };
  (G.fxq ||= []).push(F);
  m.board = { kind: 'drone', d, get want() { if (out) return o.exit; if (d.bat < .3 && o.pads?.length) { let b = null, e = 1e9; for (const q of o.pads) { const k = hyp(q[0] - d.x, q[2] - d.z); if (k < e) { e = k; b = q; } } return [b[0], b[1] + .1, b[2]]; } const q = o.spots.find(q => q.right); return q.read ? null : [q.x, q.y + .5, q.z - 1.4]; }, top: o.top, beams: o.beams || [], get near() { return near; }, cam: () => cy };
  const bump = (v, w) => { if (d.hurt > 0 || v < 1.3) return; d.hurt = .5; d.bat -= clamp(v * .018, .02, .09); S.hit(v); G.cam.add(.35); emit('buzz', 90); word(w || 'BZZT!', d.x, d.y + .5, d.z, '#ff7a6b', .8); };
  const u = m.tick(dt => {
    if (!G.cut) G.cam.shot = shot; if (G.cut) return; tt += dt; d.hurt -= dt; hud.pads = pads;
    const f = [sin(cy), cos(cy)], r = [-f[1], f[0]], sp = 5.4; const ax = (f[0] * I.my + r[0] * I.mx * .75) * sp, az = (f[1] * I.my + r[1] * I.mx * .75) * sp; d.vx = damp(d.vx, ax, 2.6, dt); d.vz = damp(d.vz, az, 2.6, dt); d.vy = damp(d.vy, (I.held?.a ? 2.7 : 0) - (I.held?.b ? 2.7 : 0), 3.4, dt);
    d.yaw = wrap(d.yaw - I.mx * 1.75 * dt - (I.lx || 0) * .9);
    for (const [x, z, R] of o.fans || []) { const q = hyp(d.x - x, d.z - z); if (q < R) { d.vy -= 9 * dt * (1 - q / R * .4); d.vx += (d.x - x) / (q || 1) * 3 * dt; d.vz += (d.z - z) / (q || 1) * 3 * dt; if (Math.random() < dt * 6) G.cam.add(.05); } }
    let nx = d.x + d.vx * dt, nz = d.z + d.vz * dt; const q = push(nx, nz, .3, d.y - .1, d.y + .15); if (q.n) { const v = hyp(d.vx, d.vz), dot = d.vx * q.nx + d.vz * q.nz; if (dot < 0) { bump(-dot); d.vx -= q.nx * dot * 1.5; d.vz -= q.nz * dot * 1.5; } void v; } d.x = q.x; d.z = q.z;
    d.y += d.vy * dt; const g = ground(d.x, d.z, d.y + .25, .1) + .14; if (d.y < g) { d.y = g; if (d.vy < -1.6) bump(-d.vy, 'TOK!'); d.vy = Math.max(0, d.vy); } if (d.y > o.top - .5) { d.y = o.top - .5; d.vy = Math.min(0, d.vy); }
    for (const l of o.beams || []) { const dx = d.x - l.x, dz = d.z - l.z, a = dx * cos(l.yaw) - dz * sin(l.yaw), b = dx * sin(l.yaw) + dz * cos(l.yaw); if (Math.abs(a) < l.len / 2 && Math.abs(b) < .32 && Math.abs(d.y - l.y) < .34 && !(d.hurt > 0)) { bump(5, 'ZAP!'); d.vx *= -.6; d.vz *= -.6; S.alert?.(); } }
    d.bat -= dt / T; let pad = null; for (const p of o.pads || []) if (hyp(p[0] - d.x, p[2] - d.z) < .8 && Math.abs(d.y - p[1]) < .5) pad = p; if (pad) { d.bat = Math.min(1, d.bat + dt * .34); if (Math.random() < dt * 5) S.tick(); }
    mb.v = clamp(d.bat); mb.n = pad ? 'Charging' : d.bat < .25 ? 'Battery! Find a green pad' : 'Battery'; mb.c = pad ? '' : d.bat < .2 ? 'bad' : d.bat < .4 ? 'warn' : '';
    if (d.bat <= 0) { m.fail(o.why || 'The battery died. Somebody will sweep it up on Thursday'); return; }
    // hints come over the loudspeakers, one by one
    if (!out && o.hints?.[hintI] && tt > o.hints[hintI][0]) { m.chat([[.05, 0], ['unknown', o.hints[hintI][1], { name: 'The loudspeaker' }]]); hintI++; }
    near = null; for (const s of o.spots) if (!s.read && hyp(s.x - d.x, s.y + .4 - d.y, s.z - d.z) < 1.9) near = s; hud.extra = near ? pr : null;
    if (I.act) { I.act = false; if (near) { near.read = 1; S.shutter(); emit('buzz', 60); if (near.right) { word('41-R!', near.x, near.y + 1.4, near.z, '#ffd23f', 1.6); S.win(); if (o.exit) { out = true; o.found?.(); } else done = near; } else { S.no(); toast(near.label, '', 3); } } }
    if (out) { left -= dt; if (hyp(o.exit[0] - d.x, o.exit[1] - d.y, o.exit[2] - d.z) < 1.5) done = 1; }
    // the look of it
    const l = clamp(-(d.vx * r[0] + d.vz * r[1]) / 6, -.5, .5), pt = clamp((d.vx * f[0] + d.vz * f[1]) / 9, -.5, .5); d.roll = damp(d.roll, l, 6, dt); d.pitch = damp(d.pitch, pt, 6, dt); body.position.set(d.x, d.y + sin(tt * 3) * .015, d.z); body.rotation.set(d.pitch, d.yaw, d.roll, 'YXZ'); d.spin += dt * 42; rot.forEach((g, i) => { const [a, b] = g.userData.o; g.position.set(d.x + cos(d.yaw) * a + sin(d.yaw) * b, d.y + .02 + sin(tt * 3) * .015 - d.roll * a * .6 - d.pitch * b * .6, d.z - sin(d.yaw) * a + cos(d.yaw) * b); g.rotation.y = d.spin * (i % 2 ? 1 : -1); }); fans.forEach((g, i) => { g.rotation.y += dt * (4 + i); });
    if (Math.random() < dt * 9) S.buzz?.(.02);
  });
  try { await m.until(() => done); } finally { u(); off(); hud.extra = null; hud.stick = ''; m.noMeter('bat'); m.board = null; const j = G.fxq.indexOf(F); if (j >= 0) G.fxq.splice(j, 1); }
  return d;
}
void rr; void lerp;
