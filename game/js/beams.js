// Two lighthouses, four hands, one ship that would rather not be looked at.
import { G, emit, rr, pick } from './state.js';
import { I } from './input.js';
import { hud, toast, word, shout } from './hud.js';
import { S } from './sfx.js';
import { clamp, damp, lerp, wrap } from './people.js';
import { P, noMap, hyp, spot } from './kit.js';
import { live } from './marks.js';
import { isle } from './isle.js';
import { lamp2, Beam } from './dark.js';
import { board, box, disc, text, dots, INK, PAPER, GOLD } from './board.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI;
// ---- seven saucepans, one flame: bring every spot of light to the middle, before their arms get tired
export async function saucepans(m, o = {}) {
  const N = o.names.length, L = o.names.map((n, i) => ({ n, x: cos(i * 2.4 + .6) * rr(95, 150), y: sin(i * 2.4 + .6) * rr(60, 104), vx: 0, vy: 0, ok: 0, w: rr(0, 9) })); let at = 0, done = 0, hold = 0, t = 0; const pr = ['x', 'Next saucepan']; P().locked = true; hud.stick = 'Tilt the saucepan'; const mp = noMap(m), free = () => { P().locked = false; hud.stick = ''; mp(); }; m.un.push(free);
  const R = 24, good = q => hyp(q.x, q.y) < R, mt = m.meter('beam', 'The beam');
  const B = board(m, 620, 420, (g, tt) => {
    box(g, 5, 5, 610, 410, '#17203f', 7, 14); dots(g, 9, 9, 602, 402, '#202c55', 10, 1.8); text(g, 'THE SAUCEPAN LIGHTHOUSE', 24, 36, 25, PAPER, { a: 'left', line: 6 }); const cx = 310, cy = 226, n = L.filter(good).length;
    g.save(); g.beginPath(); g.arc(cx, cy, 172, 0, PI * 2); g.fillStyle = '#0b1230'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.clip(); g.globalCompositeOperation = 'lighter';
    L.forEach((q, i) => { const x = cx + q.x, y = cy + q.y, G1 = g.createRadialGradient(x, y, 2, x, y, 46), k = i === at ? 1 : .72; G1.addColorStop(0, `rgba(255,226,150,${k})`); G1.addColorStop(.5, `rgba(240,150,50,${k * .5})`); G1.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G1; g.beginPath(); g.arc(x, y, 46, 0, 7); g.fill(); }); g.restore();
    g.strokeStyle = n === N ? '#7dffa8' : '#ffffff88'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, R + 14, 0, 7); g.stroke(); for (const a of [0, 1, 2, 3]) { g.beginPath(); g.moveTo(cx + cos(a * PI / 2) * (R + 6), cy + sin(a * PI / 2) * (R + 6)); g.lineTo(cx + cos(a * PI / 2) * (R + 24), cy + sin(a * PI / 2) * (R + 24)); g.stroke(); }
    const q = L[at]; g.strokeStyle = GOLD; g.lineWidth = 5; g.beginPath(); g.arc(cx + q.x, cy + q.y, 30 + sin(tt * 6) * 3, 0, 7); g.stroke();
    L.forEach((q, i) => { const x = 40, y = 78 + i * 44; disc(g, x + 6, y, 15, good(q) ? '#43c06d' : '#5a6484', 4); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 20, y); g.lineTo(x + 38, y); g.stroke(); text(g, q.n, x + 46, y + 1, 17, i === at ? GOLD : PAPER, { a: 'left', w: 800, f: '"Baloo 2", sans-serif', line: i === at ? 5 : 0 }); });
    text(g, `${n} of ${N}`, 556, 380, 26, n === N ? '#7dffa8' : GOLD, { line: 6 });
  }, { u: 56 });
  m.board = { kind: 'pans', L, good, get at() { return at; } };
  const u = m.tick(dt => { if (G.cut) return; t += dt; hud.extra = pr; const q = L[at]; q.vx = damp(q.vx, I.mx * 118, 6, dt); q.vy = damp(q.vy, -I.my * 118, 6, dt); L.forEach((s, i) => { if (i !== at) { s.vx = damp(s.vx, 0, 5, dt); s.vy = damp(s.vy, 0, 5, dt); const k = (o.tired ?? 2.6) * (1 + t * .008); s.x += sin(t * .9 + s.w) * k * dt; s.y += cos(t * .7 + s.w * 2) * k * dt + k * .28 * dt; } s.x = clamp(s.x + s.vx * dt, -150, 150); s.y = clamp(s.y + s.vy * dt, -150, 150); });
    if (I.act) { I.act = false; let k = 0; do at = (at + 1) % N; while (++k < N && good(L[at])); S.ui(); emit('buzz', 20); } const n = L.filter(good).length; if (n > done) { S.pick(); emit('buzz', 40); } done = n; mt.v = n / N; hold = n === N ? hold + dt : 0; });
  try { await m.until(() => hold > .9); } finally { u(); B.close(); free(); hud.extra = null; m.noMeter('beam'); m.board = null; }
  S.win();
}
// ---- the crossing. o: { ship, path: [[x,z]], v, need, time, rocks: [[x,z,r]], smoke }
export async function crossing(m, o) {
  const A = live.light, B = live.ilight, lamps = [{ nm: 'Joseph', x: A.x, y: A.y, z: A.z, a: Math.atan2(o.ship.x - A.x, o.ship.z - A.z) + .3, v: 0, lit: 0 }, { nm: 'Thomas', x: B.x, y: B.y + 1.7, z: B.z, a: Math.atan2(o.ship.x - B.x, o.ship.z - B.z) - .32, v: 0, lit: 0 }], sh = o.ship; let cur = 0, prog = 0, left = o.time, pi = 1, t = 0, both = 0, said = 0, sm = 6, best = 0, lastW = -9; const smoke = [];
  P().locked = true; hud.stick = 'Turn the lamp'; const pr = ['x', 'Take the other lamp'], mp = noMap(m), free = () => { P().locked = false; hud.stick = ''; mp(); isle.hand = 0; isle.reach = 0; lamp2.on = 0; }; m.un.push(free);
  isle.hand = 1; isle.lit = 0; lamp2.on = 0; const mt = m.meter('two', 'Both lamps on the ship'), tm = m.meter('mid', 'Midnight', 1);
  const d = hyp(B.x - A.x, B.z - A.z), px = (B.z - A.z) / d, pz = -(B.x - A.x) / d, at = [sh.x, sh.z]; const cam = { rail: 1, f(dt, c) { at[0] = damp(at[0], sh.x, .8, dt); at[1] = damp(at[1], sh.z, .8, dt); cam.k = damp(cam.k ?? 0, cur ? 1 : -1, 2.4, dt); const ox = (B.x - A.x) / d * 34 * cam.k, oz = (B.z - A.z) / d * 34 * cam.k; c.position.set(at[0] - px * 175 + ox, 92, at[1] - pz * 175 + oz); c.lookAt(at[0] + px * 12 + ox * .8, 4, at[1] + pz * 12 + oz * .8); c.fov = 54; } }; const keep = m.tick(() => { if (!G.cut && (!G.cam.shot || G.cam.shot.rail)) G.cam.shot = cam; });
  const BM = lamps.map((_, i) => new Beam(m, i ? 0xffd780 : 0xffb04a)), SP = [-1, 1].map(e => { const q = spot(m, [0, 0, 0], [0, 0, 1], .3, 0); q.e = e; return q; });
  // is there something solid, or something smoky, between this lamp and the ship?
  const blocked = L => { const dx = sh.x - L.x, dz = sh.z - L.z, D = hyp(dx, dz) || 1; for (const [x, z, r] of [...(o.rocks || []), ...smoke.map(s => [s.x, s.z, s.r * clamp(s.t * 2) * clamp((s.life - s.t) * 1.5)])]) { const k = ((x - L.x) * dx + (z - L.z) * dz) / D; if (k < 20 || k > D - 12) continue; if (Math.abs((x - L.x) * dz - (z - L.z) * dx) / D < r) return [x, z]; } return null; };
  const err = L => wrap(Math.atan2(sh.x - L.x, sh.z - L.z) - L.a);
  const FX = fx => {
    lamps.forEach((L, i) => { const col = i ? [1, .92, .62] : [1, .78, .4], D = hyp(sh.x - L.x, sh.z - L.z), b = L.block && Math.abs(err(L)) * D < 18 ? hyp(L.block[0] - L.x, L.block[1] - L.z) : 640; fx.quad(L.x, L.y, L.z, 30, 30, 0, col, 1); BM[i].set(L.x, L.y, L.z, L.a, b, i === cur ? 1.15 : .8, 40); if (L.block && b < 640) fx.quad(L.block[0], 14, L.block[1], 46, 46, 0, col, .6); });
    const on = lamps.map(L => L.lit > 0); if (on[0] || on[1]) { const k = on[0] && on[1] ? 1 : .45; fx.quad(sh.x, 12, sh.z, 110, 60, 0, [1, .9, .6], k * .7); if (on[0] && on[1]) { fx.quad(sh.x, 14, sh.z, 120 + sin(G.time * 5) * 5, 120, 3, [.5, 1, .65], .9, { flat: 0 }); } }
    for (const s of smoke) { const k = clamp(s.t * 2) * clamp((s.life - s.t) * 1.5); for (let j = 0; j < 5; j++) fx.quad(s.x + sin(j * 2.5 + s.p) * s.r * .55, 6 + j * 2, s.z + cos(j * 2.5 + s.p) * s.r * .55, s.r * 1.5 * k, s.r * 1.3 * k, 1, [.5, .52, .62], .95 * k); } // a grey cloud
    fx.quad(sh.x - sin(sh.yaw) * 52, .6, sh.z - cos(sh.yaw) * 52, 15, 15, 1, [.6, .7, .8], .35, { flat: 0 });
  }; (G.fxq ||= []).push(FX);
  m.goal('Turn both lamps on to the ship, and keep them there'); m.board = { kind: 'cross', lamps, err, get cur() { return cur; }, blocked };
  const u = m.tick(dt => {
    if (G.cut) return; t += dt; left -= dt; hud.extra = pr; const q = o.path[pi], a = Math.atan2(q[0] - sh.x, q[1] - sh.z), dy = wrap(a - sh.yaw), vv = o.v * (1 + .25 * sin(t * .4)); sh.yaw += clamp(dy, -1, 1) * Math.min(1, dt * .5); sh.x += sin(sh.yaw) * vv * dt; sh.z += cos(sh.yaw) * vv * dt; sh.roll = -clamp(dy, -.5, .5) * .06 + sin(t * .8) * .01; sh.y = sin(t * .7) * .2; sh.set(); if (hyp(q[0] - sh.x, q[1] - sh.z) < 22) pi = (pi + 1) % o.path.length;
    if (I.act) { I.act = false; cur ^= 1; S.clunk(); emit('buzz', 40); }
    lamps.forEach((L, i) => { const w = i === cur ? -I.mx * .3 : 0; L.v = damp(L.v, w, i === cur ? 3.4 : 1.5, dt); L.a = wrap(L.a + L.v * dt); L.block = blocked(L); const D = hyp(sh.x - L.x, sh.z - L.z), on = Math.abs(err(L)) * D < 21 && !L.block; L.lit = on ? .25 : Math.max(0, L.lit - dt); if (on && !L.was) { S.tick(); if (i === cur) emit('buzz', 25); } L.was = on; });
    SP.forEach((q, i) => { const L = lamps[i], on = L.lit > 0, dx = L.x - sh.x, dz = L.z - sh.z, l = hyp(dx, dz), X = sh.x + dx / l * 25, Z = sh.z + dz / l * 25; q[0] = X; q[1] = 14; q[2] = Z; q[3] = -dx / l * .95; q[4] = -.3; q[5] = -dz / l * .95; q[6] = .1; q[7] = damp(q[7], on ? 1.5 : 0, 8, dt); });
    if (o.smoke) { sm -= dt; if (sm <= 0) { sm = rr(10, 14); const L = lamps[Math.random() < .5 ? 0 : 1], f = rr(.75, .86); smoke.push({ x: lerp(L.x, sh.x, f), z: lerp(L.z, sh.z, f), r: rr(17, 23), t: 0, life: rr(4, 5.2), p: rr(0, 6) }); S.whoosh(.2); if (said++ < 1) toast('A launch is making smoke. Wait, or be ready on the other side of it', '', 4); } } for (let i = smoke.length - 1; i >= 0; i--) { smoke[i].t += dt; if (smoke[i].t > smoke[i].life) smoke.splice(i, 1); }
    const b = lamps[0].lit > 0 && lamps[1].lit > 0; if (b) { both += dt; prog = Math.min(o.need, prog + dt); if (both > .3 && both - dt <= .3 && t - lastW > 9) { lastW = t; S.win(); word('CROSSED!', sh.x, 30, sh.z, '#7dffa8', 1.4); } } else { both = 0; prog = Math.max(best * .8, prog - dt * .1); } best = Math.max(best, prog);
    mt.v = prog / o.need; mt.c = b ? '' : prog > 1 ? 'warn' : ''; mt.n = b ? 'BOTH LAMPS!' : lamps[0].lit > 0 ? 'Joseph has her. Thomas?' : lamps[1].lit > 0 ? 'Thomas has her. Joseph?' : 'Both lamps on the ship'; tm.v = clamp(left / o.time); tm.c = left < 25 ? 'bad' : left < 50 ? 'warn' : ''; const s = Math.max(0, Math.ceil(left / o.time * 420)); tm.n = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} to midnight`;
    if (left <= 0) m.fail('Twelve o’clock. The hammer fell in the dark');
  });
  try { await m.until(() => prog >= o.need); } finally { u(); keep(); hud.extra = null; m.noMeter('two'); m.noMeter('mid'); m.board = null; const i = G.fxq.indexOf(FX); if (i >= 0) G.fxq.splice(i, 1); }
  return { lamps, left };
}
void shout; void pick;
