// Steam. You do not drive a train: you ask it, and then you live with the answer.
import { G, emit, rr, pick } from './state.js';
import { I } from './input.js';
import { hud, toast, word, shout } from './hud.js';
import { S } from './sfx.js';
import { rail } from './hills.js';
import { toy } from './rails.js';
import { live } from './marks.js';
import { clamp, damp, lerp, wrap } from './people.js';
import { P, bagMesh } from './kit.js';
import { board, box, disc, text, dots, INK, PAPER, SAF, RED, TEAL, GOLD } from './board.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
// how tightly the line bends at s, and so how fast she will take it
const LIM = []; export function limitAt(s) {
  if (!LIM.length) { const raw = []; for (let q = 0; q <= rail.len; q += 5) { const a = rail.at(Math.max(0, q - 9)), p = rail.at(q), b = rail.at(Math.min(rail.len, q + 9)), d = Math.abs(wrap(Math.atan2(b.x - p.x, b.z - p.z) - Math.atan2(p.x - a.x, p.z - a.z))); raw.push(clamp(Math.sqrt(.92 * 9 / Math.max(.004, d)), 6.5, 17)); } for (let i = 0; i < raw.length; i++) { let m = 99; for (let j = -4; j <= 4; j++) m = Math.min(m, raw[clamp(i + j, 0, raw.length - 1)]); LIM.push(m); } }
  return LIM[clamp(Math.round(s / 5), 0, LIM.length - 1)];
}
const slope = s => (rail.at(Math.min(rail.len, s + 6)).y - rail.at(Math.max(0, s - 6)).y) / 12;

// a goat, or a cow, or a man with a suitcase, on the line
function beast(m, s) {
  const p = rail.at(s), g = bagMesh(m, b => { b.egg(0, .62, 0, .22, .26, .42, 0xf3e6c8, { n: 10, m: 7, id: 1300 }); b.egg(0, .95, .46, .13, .15, .19, 0xf3e6c8, { n: 9, m: 6, id: 1301 }); for (const s2 of [-1, 1]) { b.tube([s2 * .06, 1.06, .42], [s2 * .13, 1.24, .3], .022, 5, 0x6d4c35, { id: 1302, r2: .008 }); for (const z of [-.24, .24]) b.tube([s2 * .12, .5, z], [s2 * .12, 0, z], .04, 5, 0x5b4a3a, { id: 1303 }); b.poly([[s2 * .1, .98, .4], [s2 * .28, .95, .36], [s2 * .12, .88, .4]], 0xd8b48a, { id: 1304 }); } b.tube([0, .82, .62], [0, .68, .64], .03, 5, 0xe8dcc0, { id: 1305, r2: .01 }); });
  g.position.set(p.x, p.y + .32, p.z); g.rotation.y = Math.atan2(p.dx, p.dz) + PI / 2;
  return { s, g, p, gone: 0 };
}

// what is behind you: a hired diesel, its lamps, and one coach with bars on the windows
export function diesel(m) {
  const loco = bagMesh(m, b => { b.box(0, .5, 0, 2.3, .4, 8.4, 0x2b2b33, { id: 1330 }); b.box(0, .9, -.6, 1.9, 1.7, 6.2, 0x8c1c2c, { id: 1331 }); b.box(0, 1.5, -.6, 1.94, .24, 6.24, 0xf6c62f, { id: 1332 }); b.box(0, .9, 2.9, 2.3, 2.5, 1.7, 0x8c1c2c, { id: 1333 }); b.box(0, 3.4, 2.9, 2.5, .16, 1.9, 0x5c1a1b, { id: 1334 }); for (const s of [-.6, .6]) b.box(s, 2.3, 3.77, .85, .7, .04, 0x9fd0ff, { id: 1335, k: 1, r: 220 }); b.box(0, 1.02, 3.78, 1.9, .24, .05, 0xf6c62f, { id: 1336 }); for (const s of [-.7, .7]) b.box(s, 1.5, 3.78, .4, .4, .06, 0xfff3c4, { id: 1337, k: 2 }); for (let i = 0; i < 5; i++) for (const s of [-.97, .97]) b.box(s, 1.9, -3 + i * 1.1, .04, .5, .7, 0x23232b, { id: 1338 }); }, true);
  const coach = bagMesh(m, b => { b.box(0, .5, 0, 2.2, .3, 7.6, 0x2b2b33, { id: 1440 }); b.box(0, .8, 0, 2.4, 2.1, 7.8, 0x23407a, { id: 1441 }); b.box(0, 1.3, 0, 2.44, .14, 7.84, 0xf6e7c1, { id: 1442 }); b.box(0, 2.9, 0, 2.6, .16, 8, 0xc9cfdb, { id: 1443 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { b.box(s * 1.21, 1.6, -2.6 + i * 1.7, .03, .8, 1.1, 0x2b2430, { id: 1444 }); for (let k = 0; k < 5; k++) b.box(s * 1.24, 1.58, -3.05 + i * 1.7 + k * .22, .03, .86, .035, 0x17121f, { id: 1445 }); } });
  const D = { s: -99, dir: 1, on: 0, put(s, dir) { D.s = s; D.dir = dir; const put = (g, q) => { const ok = q > 2 && q < rail.len - 2; g.visible = ok; if (!ok) return; const p = rail.at(q), a = rail.at(clamp(q - 2, 0, rail.len)), b = rail.at(clamp(q + 2, 0, rail.len)); g.position.set(p.x, p.y + .1, p.z); g.rotation.set(-Math.atan2((b.y - a.y) * dir, 4), Math.atan2(p.dx * dir, p.dz * dir), 0, 'YXZ'); }; put(loco, s); put(coach, s - dir * 8.6); D.on = loco.visible; } };
  (G.fxq ||= []).push(fx => { if (!D.on) return; const p = loco.position, y = loco.rotation.y; for (const k of [-.7, .7]) { const x = p.x + sin(y) * 3.9 + cos(y) * k, z = p.z + cos(y) * 3.9 - sin(y) * k; fx.quad(x, p.y + 1.7, z, 3, 3, 0, [1, .95, .75], .7); fx.quad(x, p.y + 1.7, z, 1, 1, 0, [1, 1, .95], 1); } for (let i = 1; i < 5; i++) { const q = rail.at(clamp(D.s + D.dir * (4 + i * 6), 0, rail.len)); fx.quad(q.x, q.y + .35, q.z, 3 + i * 2, 3 + i * 2, 0, [1, .95, .75], .34 - i * .06, { flat: 0 }); } });
  return D;
}
// a signal that means it
function mast(m, s, dir) { const p = rail.at(clamp(s, 2, rail.len - 2)), a = Math.atan2(p.dx, p.dz), x = p.x + cos(a) * 2.6 * dir, z = p.z - sin(a) * 2.6 * dir, g = bagMesh(m, b => { b.cyl(0, 0, 0, .09, 5, 7, 0xf1ece0, { id: 1340 }); b.box(0, 4.1, 0, .5, 1.1, .3, 0x23232b, { id: 1341 }); b.box(0, 0, 0, .5, .3, .5, 0x9aa1ab, { id: 1342 }); }, false); g.position.set(x, p.y - .2, z); g.rotation.y = a; const F = fx => { fx.quad(x, p.y + 4.3, z, 2.6, 2.6, 0, [1, .25, .15], .8); fx.quad(x, p.y + 4.3, z, .8, .8, 0, [1, .8, .7], 1); }; G.fxq.push(F); }

// o: { from, to, flip (engine leads towards smaller s), v0, coal, goats:[s…], stops:[{s,name}], chase:{gap,v}, talk, cab:[actors], brake0 }
// resolves when the train stands still at `to`
export async function driveTrain(m, o) {
  const dir = o.flip ? -1 : 1, H = toy.len / 2, C = toy.cars, st = { fire: o.fire ?? .6, p: o.p ?? .55, reg: 0, v: o.v0 ?? 0, tilt: 0, brk: 0, wh: 0, coal: 0, sv: 0, svt: -99 };
  let done = false, scoop = 0, valve = 0, whistled = -9, over = 0, si = 0, gap = o.chase?.gap ?? 0, tt = 0;
  toy.auto = false; toy.flip = !!o.flip; toy.s = o.from; toy.v = 0;
  m.un.push(() => { toy.auto = true; toy.flip = false; toy.drive = null; toy.wait = 14; C.forEach(c => { c.tilt = 0; }); });
  const goats = (o.goats || []).map(s => beast(m, s)), nose = () => toy.s + dir * H, left = () => (o.to - toy.s) * dir, stops = o.stops || [];
  toy.drive = dt => {
    toy.v = st.v; toy.s = clamp(toy.s + dir * st.v * dt, 14, rail.len - 14);
  };
  const cab = (dx, dz) => { const c = C[0]; return { x: c.x + sin(c.yaw) * dz + cos(c.yaw) * dx, y: c.y + .72, z: c.z + cos(c.yaw) * dz - sin(c.yaw) * dx, yaw: c.yaw }; };
  P().board(() => cab(.42, -1.5), { pose: 'wheel', still: 1 });
  m.un.push(() => { if (P().mode === 'pass') { const q = cab(1.9, -1.5); P().alight(q.x, q.z, q.yaw); } });
  for (const [i, a] of (o.cab || []).entries()) { a.free = 1; a.brain = null; a.update = function (dt) { const q = cab(i ? -.1 : -.45, i ? -2.3 : -1.55); this.x = q.x; this.y = q.y; this.z = q.z; this.yaw = q.yaw + (i ? .6 : .35); this.d = 3; this.sync(dt); }; }
  // the camera leans out over the tender like a small boy
  // keep out from under the station roofs
  const side = () => { for (const q of [live.st_damst, live.st_kurinji, live.st_northgate]) if (Math.abs(q.s - toy.s) < 62) { const e = C[0]; return -3.9 * Math.sign((q.x - rail.at(q.s).x) * cos(e.yaw) - (q.z - rail.at(q.s).z) * sin(e.yaw)); } return 3.9; }; let sde = side();
  let cy = C[0].yaw, back = 0, peek = -1, ti = 0; if (o.mast) mast(m, o.to + dir * (H + 1), dir); const DZ = o.chase?.train ? diesel(m) : null; const shot = { rail: 1, f(dt, c) { const e = C[0]; cy = wrap(cy + wrap(e.yaw - cy) * (1 - Math.exp(-2.6 * dt))); const k = clamp(st.v / 14); back = damp(back, tt < peek || Math.abs(I.lx || 0) > .5 ? 1 : 0, 4, dt);
    // look round behind for a moment when there is something to see
    const a = cy + back * PI * .82, b = lerp(lerp(9.6, 11.6, k), 13, back), sd = lerp(sde = damp(sde, side(), 1.6, dt), 4.6 * Math.sign(sde || 1), back); c.position.set(e.x - sin(a) * b + cos(a) * sd, e.y + 5.4, e.z - cos(a) * b - sin(a) * sd); c.lookAt(e.x + sin(a) * lerp(7, 16, back), e.y - .9 + back, e.z + cos(a) * lerp(7, 16, back)); c.fov = 50 + k * 9; } };
  const cam = m.tick(() => { if (!G.cut && (!G.cam.shot || G.cam.shot.rail)) G.cam.shot = shot; G.cam.yaw = C[0].yaw; });
  // her own lamp, down the line
  if (G.hour < 6.2 || G.hour > 18.6) (G.fxq ||= []).push(fx => { const p = rail.at(clamp(nose() + dir * .4, 0, rail.len)); fx.quad(p.x, p.y + 2, p.z, 2.4, 2.4, 0, [1, .9, .6], .6); for (let i = 1; i < 6; i++) { const q = rail.at(clamp(nose() + dir * (2 + i * 5), 0, rail.len)); fx.quad(q.x, q.y + .4, q.z, 2.6 + i * 1.5, 2.6 + i * 1.5, 0, [1, .88, .55], .42 - i * .06, { flat: 0 }); } });
  hud.stick = 'Up: more steam. Down: less, then brake';
  const pr = ['x', 'Coal'], wh = ['a', 'Whistle'];
  hud.extra = pr; hud.extra2 = wh;
  const B = board(m, 700, 140, (g, t) => {
    box(g, 5, 5, 690, 130, '#3a2c28', 6, 14); dots(g, 9, 9, 682, 122, '#4d3c36', 9, 1.8);
    // fire
    box(g, 20, 20, 92, 100, '#17121f', 5, 10);
    for (let i = 0; i < 5; i++) { const h = st.fire * 78 * (.75 + .25 * sin(t * 9 + i * 1.7)); g.fillStyle = ['#d2342a', '#f7a516', '#ffd23f', '#f7a516', '#d2342a'][i]; g.beginPath(); g.moveTo(26 + i * 16, 114); g.quadraticCurveTo(26 + i * 16 + 2, 114 - h * .7, 34 + i * 16, 114 - h); g.quadraticCurveTo(42 + i * 16, 114 - h * .5, 44 + i * 16, 114); g.fill(); }
    text(g, 'FIRE', 66, 34, 17, PAPER, { line: 5 });
    // steam
    const dial = (x, v, lab, lo, hi) => { disc(g, x, 70, 48, PAPER, 6); g.lineWidth = 11; g.lineCap = 'butt'; const A = f => PI * .75 + f * PI * 1.5; g.strokeStyle = RED; g.beginPath(); g.arc(x, 70, 36, A(0), A(lo)); g.stroke(); g.strokeStyle = '#43c06d'; g.beginPath(); g.arc(x, 70, 36, A(lo), A(hi)); g.stroke(); g.strokeStyle = SAF; g.beginPath(); g.arc(x, 70, 36, A(hi), A(1)); g.stroke(); g.lineCap = 'round'; const a = A(clamp(v)); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 70); g.lineTo(x + cos(a) * 33, 70 + sin(a) * 33); g.stroke(); disc(g, x, 70, 6, INK, 0); text(g, lab, x, 104, 15, INK, { w: 800, f: '"Baloo 2", sans-serif' }); };
    dial(172, st.p / 1.1, 'STEAM', .3, .9);
    const lim = limitAt(nose() + dir * 14), k = lim / 18; dial(288, st.v / 18, Math.round(st.v * 3.6) + '', .02, k);
    text(g, 'km/h', 288, 117, 11, PAPER, { w: 800, f: '"Baloo 2", sans-serif' });
    // regulator
    box(g, 350, 20, 34, 100, '#17121f', 5, 8); const ry = 108 - st.reg * 76; box(g, 342, ry - 9, 50, 18, st.brk ? RED : GOLD, 4, 7); text(g, st.brk ? 'BRAKE' : 'STEAM', 367, 130, 12, PAPER, { w: 800, f: '"Baloo 2", sans-serif' });
    // the line ahead
    box(g, 410, 20, 272, 100, PAPER, 5, 8); g.save(); g.beginPath(); g.rect(413, 23, 266, 94); g.clip();
    const X = d => 440 + d * 1.35, N = nose(); g.strokeStyle = '#8a5a3b'; g.lineWidth = 3; for (let d = -20 - N * dir % 8; d < 190; d += 8) { g.beginPath(); g.moveTo(X(d), 82); g.lineTo(X(d), 98); g.stroke(); }
    for (let d = -20; d < 185; d += 5) { const l = limitAt(N + dir * d), c = l < 9 ? RED : l < 11.5 ? SAF : l < 14 ? GOLD : '#43c06d'; g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.moveTo(X(d), 90); g.lineTo(X(d + 5), 90); g.stroke(); }
    let last = 99; for (let d = 0; d < 180; d += 10) { const l = limitAt(N + dir * d); if (l < 12.5 && last - l > 1.4) { text(g, Math.round(l * 3.6) + '', X(d), 64, 20, RED, { w: 800, f: '"Baloo 2", sans-serif' }); disc(g, X(d), 63, 15, null, 4); } last = l; }
    for (const q of goats) { const d = (q.s - N) * dir; if (!q.gone && d > -8 && d < 185) text(g, '🐐', X(d), 74 + sin(t * 8) * 2, 25, INK, { f: 'sans-serif' }); }
    for (const q of [...stops, { s: o.to, name: o.end || 'STOP' }]) { const d = (q.s + dir * H - N) * dir; if (d > -14 && d < 185) { box(g, X(d) - 3, 34, 6, 64, TEAL, 3); text(g, q.name, X(d), 32, 15, TEAL, { w: 800, f: '"Baloo 2", sans-serif' }); } }
    g.restore();
    g.beginPath(); g.moveTo(430, 108); g.lineTo(450, 108); g.lineTo(440, 96); g.closePath(); g.fillStyle = INK; g.fill();
    if (over > .05) { g.globalAlpha = .5 + .5 * sin(t * 18); text(g, 'TOO FAST!', 545, 50, 30, RED, { line: 7, lc: PAPER }); g.globalAlpha = 1; }
  }, { at: 'low', u: 58 });
  m.board = { kind: 'train', st, get lim() { return Math.min(...[0, 12, 24, 36].map(d => limitAt(nose() + dir * d))); }, get left() { return left(); }, get goat() { const q = goats.find(q => !q.gone && (q.s - nose()) * dir > 0); return q ? (q.s - nose()) * dir : 1e9; } };
  const mt = o.chase ? m.meter('gap', o.chase.name || 'They are behind you', 1) : null;
  const u = m.tick(dt => {
    if (G.cut) { st.v = damp(st.v, 0, .8, dt); return; }
    tt += dt; hud.extra = pr; hud.extra2 = wh; scoop -= dt; valve -= dt;
    // hands
    if (Math.abs(I.my) > .25) { if (I.my > 0) { st.reg = Math.min(1, st.reg + I.my * .75 * dt); st.brk = 0; } else { st.reg = Math.max(0, st.reg + I.my * 1.15 * dt); st.brk = st.reg <= .01 ? 1 : 0; } } else st.brk = 0;
    if (I.act && scoop <= 0) { I.act = false; scoop = .42; st.fire = Math.min(1.15, st.fire + .17); st.coal++; S.clunk(); emit('buzz', 30); const e = C[0]; G.fx.puff(e.x, e.y + 3.4, e.z, 5, [.25, .22, .25], .6, 1.6); o.onCoal?.(st); }
    if (I.press.has('a') && tt - whistled > .8) { whistled = tt; S.whistle2(.3); emit('buzz', 90); word(pick(['POOP POOP!', 'TOOOT!', 'PEEEP!']), C[0].x, C[0].y + 4.4, C[0].z, '#ffffff', 1.1); for (const q of goats) { const d = (q.s - nose()) * dir; if (!q.gone && d > -2 && d < 75) { q.gone = .01; S.baa?.(q.p.x, q.p.z); word('MEHH!', q.p.x, q.p.y + 2, q.p.z, '#ffd23f', 1); } } }
    // physics, more or less
    st.fire = Math.max(0, st.fire - (.021 + st.reg * .026) * dt);
    st.p = clamp(st.p + (st.fire * .155 - st.reg * .085 - .018) * dt, 0, 1.12);
    if (st.p > 1.08) { st.p = .8; valve = 1.2; if (tt - st.svt > 7) { st.svt = tt; S.whoosh(.4); word('PSSSSSH!', C[0].x, C[0].y + 4, C[0].z, '#ffffff', 1.4); } if (!st.sv++) toast('Too much fire! The valve blew the steam away', 'red', 3); }
    const sl = slope(nose()) * dir, f = st.reg * st.p * 2.9 - sl * 3.4 - .05 - st.v * .105 - st.brk * 2.7;
    st.v = Math.max(0, st.v + f * dt);
    if (st.v < .06 && f < 0) st.v = 0;
    const lim = limitAt(nose() + dir * 3); over = Math.max(0, st.v / lim - 1.04);
    st.tilt = clamp(st.tilt + (over > 0 ? .25 + over * 2.6 : -.8) * dt); C.forEach((c, i) => { c.tilt = damp(c.tilt || 0, (st.tilt > .02 ? sin(tt * 7 + i) * .05 + .16 * st.tilt : 0), 6, dt); });
    if (over > .03 && Math.random() < dt * 3) { G.cam.add(.3); S.skid?.(); G.fx.sparks(C[0].x, C[0].y + .3, C[0].z, 5); }
    if (st.tilt >= 1) m.fail('She left the rails, quite calmly, at the bend');
    for (const q of goats) { if (q.gone) { q.gone += dt; const k = clamp(q.gone / 1.1); q.g.position.set(q.p.x + q.p.dz * 4 * k, q.p.y + .32 + sin(k * PI) * 1.4, q.p.z - q.p.dx * 4 * k); continue; } const d = (q.s - nose()) * dir; if (d < 1.2 && d > -4) { q.gone = .01; if (st.v > 1.2) m.fail('The goat has a lawyer'); } }
    if (o.chase) { gap += (st.v - (o.chase.v + clamp((gap - 60) / 90) * 2.2)) * dt; gap = Math.min(gap, 150); mt.v = clamp(gap / 120); mt.c = gap < 25 ? 'bad' : gap < 50 ? 'warn' : ''; mt.n = `${o.chase.name || 'Behind you'}: ${Math.max(0, Math.round(gap))} m`; if (DZ) DZ.put(toy.s - dir * (H + 6 + gap), dir); if (peek < 0 && tt > (o.chase.peek ?? 1e9)) { peek = tt + 2.6; S.horn(C[2].x, C[2].z, 'truck'); } if (gap < 4) m.fail(o.chase.why || 'They caught up'); }
    if (stops[si]) { const d = (stops[si].s - toy.s) * dir; if (Math.abs(d) < 4 && st.v < .3) { stops[si].done?.(); word('PERFECT!', C[0].x, C[0].y + 4.4, C[0].z, '#ffd23f', 1.4); S.win(); si++; } else if (d < -9) { m.fail(`You went past ${stops[si].name}. With the people still waving`); } }
    if (left() < -9) m.fail(o.past || 'The buffers. Then the wall. Then the canteen'); else if (Math.abs(left()) < 4.5 && st.v < .25) done = true;
    const q = o.talk?.[ti]; if (q && (nose() - q[0]) * dir >= 0) { ti++; m.chat([[.1, 0], ...q.slice(1)]); }
    o.each?.(dt, st, left());
  });
  try { await m.until(() => done); } finally { u(); cam(); B.close(); m.board = null; hud.stick = ''; hud.extra = hud.extra2 = null; if (mt) m.noMeter('gap'); if (G.cam.shot === shot) G.cam.shot = null; st.v = 0; toy.v = 0; }
  S.whoosh(.3);
  return st;
}
void hyp; void rr; void shout;
