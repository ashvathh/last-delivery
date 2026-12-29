// Levers, bearings and a trolley with a handle at each end: three ways a railway asks you to think.
import { G, emit, rr, pick } from './state.js';
import { I } from './input.js';
import { hud, toast, word } from './hud.js';
import { S } from './sfx.js';
import { rail } from './hills.js';
import { toy } from './rails.js';
import { clamp, damp, lerp, wrap } from './people.js';
import { P, bagMesh } from './kit.js';
import { board, box, disc, text, dots, INK, PAPER, SAF, RED, TEAL, GOLD } from './board.js';
import { W, NODESPIC } from './mapart.js';
import { diesel } from './engine.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;

// ================================================================ The signal box
// Two lines come in, one goes through, and it opens like a hand. Every train has a colour and wants its own finger.
const V = { A0: [-20, 112], A1: [150, 112], B0: [-20, 232], B1: [150, 232], J: [246, 172], P1: [330, 172], U: [418, 106], D: [418, 238], O1: [700, 62], O2: [700, 136], O3: [700, 208], O4: [700, 284] };
const E = { a: ['A0', 'A1'], a2: ['A1', 'J'], b: ['B0', 'B1'], b2: ['B1', 'J'], j: ['J', 'P1'], u: ['P1', 'U'], d: ['P1', 'D'], u1: ['U', 'O1'], u2: ['U', 'O2'], d1: ['D', 'O3'], d2: ['D', 'O4'] };
const OUT = { u1: 0, u2: 1, d1: 2, d2: 3 };
export const LANES = [['PLATFORM ONE', '#3a86ff'], ['GOODS YARD', '#f7a516'], ['THE DAM', '#43c06d'], ['MUTHU’S SIDING', '#d2342a']];
const LEV = ['SIGNAL A', 'SIGNAL B', 'POINTS 1', 'POINTS 2', 'POINTS 3'];
// trains: [{ in:'a'|'b', to:0..3, t, n:cars, v, tag }]. o.need, o.slack (mistakes allowed)
export async function signalBox(m, trains, o = {}) {
  const L = E, len = k => hyp(V[L[k][1]][0] - V[L[k][0]][0], V[L[k][1]][1] - V[L[k][0]][1]), at = (k, d) => { const [a, b] = L[k].map(q => V[q]), f = d / len(k); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  const lev = [1, 1, 0, 0, 0], T = [], Q = trains.map(q => ({ ...q })), KX = i => 74 + i * 138, PAT = o.pat ?? 20; let sel = 2, rx = 0, t = 0, ok = 0, bad = 0, flash = 0, msg = '', mt_ = 0, ln = lev.map(v => v);
  const free = (() => { const p = P(); p.locked = true; hud.stick = 'Left and right: choose a lever'; const f = () => { p.locked = false; hud.stick = ''; }; m.un.push(f); return f; })();
  const pr = ['x', 'Throw it']; hud.extra = pr;
  const nextOf = k => k === 'a' ? 'a2' : k === 'b' ? 'b2' : k === 'a2' || k === 'b2' ? 'j' : k === 'j' ? (lev[2] ? 'd' : 'u') : k === 'u' ? (lev[3] ? 'u2' : 'u1') : k === 'd' ? (lev[4] ? 'd2' : 'd1') : null;
  const say = (s, d = 2.2) => { msg = s; mt_ = d; };
  const B = board(m, 700, 420, (g, tt) => {
    box(g, 5, 5, 690, 410, '#21443b', 7, 14); dots(g, 9, 9, 682, 402, '#28524778', 10, 1.8);
    text(g, o.title || 'KURINJI SIGNAL BOX', 24, 32, 25, PAPER, { a: 'left', line: 6 });
    text(g, `${ok} of ${o.need ?? trains.length} home`, 520, 32, 22, GOLD, { a: 'right', line: 6 });
    for (let i = 0; i <= (o.slack ?? 2); i++) disc(g, 348 + (i - (o.slack ?? 2)) * 22, 33, 8, i < bad ? RED : '#17121f', 3);
    const live = k => { const chain = { u: !lev[2], d: lev[2], u1: !lev[2] && !lev[3], u2: !lev[2] && lev[3], d1: lev[2] && !lev[4], d2: lev[2] && lev[4] }; return chain[k] ?? true; };
    for (const w of [17, 9]) for (const k in L) { const [a, b] = L[k].map(q => V[q]); g.strokeStyle = w === 17 ? INK : live(k) ? '#f3e6c8' : '#5d7a6d'; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    LANES.forEach(([n, c], i) => { const [x, y] = V['O' + (i + 1)]; g.font = '800 15px "Baloo 2"'; const w = 140; box(g, 548, y - 27, w, 24, c, 4, 6); text(g, n, 548 + w / 2, y - 14, 14, i === 1 ? INK : '#fff', { w: 800, f: '"Baloo 2", sans-serif' }); void x; });
    for (const [i, x, y] of [[0, 150, 112], [1, 150, 232]]) { box(g, x - 5, y - 46, 10, 40, INK, 0); disc(g, x, y - 50, 11, lev[i] ? '#43c06d' : RED, 4); }
    for (const [i, x, y] of [[2, ...V.P1], [3, ...V.U], [4, ...V.D]]) { disc(g, x, y, 14, sel === i ? GOLD : '#c9cfdb', 4); text(g, String(i - 1), x, y + 1, 16, INK, { w: 800, f: '"Baloo 2", sans-serif' }); }
    for (const q of T) for (let c = q.n - 1; c >= 0; c--) { const p = back(q, c * 25); if (!p) continue; g.save(); g.translate(p[0], p[1]); g.rotate(p[2]); box(g, -11, -9, 22, 18, q.dead ? '#77809a' : LANES[q.to][1], 4, c ? 3 : 6); if (!c) disc(g, 7, 0, 3.4, '#fff2c0', 2); if (q.tag && c === q.n - 1) { text(g, '★', 0, 1, 17, '#fff', { f: 'sans-serif', line: 3 }); } g.restore(); }
    for (const [k, y] of [['a', 112], ['b', 232]]) { const n = Q.find(q => q.in === k); if (n && n.t - t < 5) { g.globalAlpha = .5 + .5 * sin(tt * 9); disc(g, 28, y - 30, 12, LANES[n.to][1], 4); g.globalAlpha = 1; text(g, String(Math.max(1, Math.ceil(n.t - t))), 28, y - 29, 15, '#fff', { w: 800, f: '"Baloo 2", sans-serif', line: 3 }); } }
    // nobody waits for ever
    for (const q of T) if (q.w && !q.run && !q.dead && (q.k === 'a' || q.k === 'b')) { const [x, y] = V[q.k === 'a' ? 'A1' : 'B1'], f = clamp(1 - q.w / PAT), X = x - 34, c = f < .3 ? RED : f < .6 ? SAF : '#43c06d'; disc(g, X, y - 32, 13, PAPER, 4); g.fillStyle = c; g.beginPath(); g.moveTo(X, y - 32); g.arc(X, y - 32, 11, -PI / 2, -PI / 2 + f * PI * 2); g.closePath(); g.fill(); }
    // the frame: five big levers
    box(g, 20, 318, 660, 88, '#3a2c28', 5, 8);
    LEV.forEach((n, i) => { const x = KX(i), a = lerp(-.42, .42, ln[i] = damp(ln[i], lev[i], 14, .03)), on = sel === i; if (on) box(g, x - 62, 322, 124, 80, '#ffd23f33', 4, 8); g.save(); g.translate(x - 42, 392); g.rotate(a); box(g, -5, -58, 10, 58, '#c9cfdb', 4, 3); disc(g, 0, -58, 9, i < 2 ? (lev[i] ? '#43c06d' : RED) : GOLD, 4); g.restore(); text(g, n, x + 27, 350, 13, PAPER, { w: 800, f: '"Baloo 2", sans-serif' }); text(g, i < 2 ? (lev[i] ? 'GO' : 'STOP') : lev[i] ? 'DOWN' : 'UP', x + 27, 374, 20, on ? GOLD : '#c9b79c', { line: 5 }); });
    if (mt_ > 0) text(g, msg, 350, 292, 27, flash > 0 ? '#ff7a6b' : GOLD, { line: 8 });
  }, { u: 62 });
  const back = (q, d) => { let k = q.k, x = q.d - d, h = q.h.length - 1; while (x < 0) { if (h < 0) return null; k = q.h[h--]; x += len(k); } return at(k, x); };
  const miss = (q, s) => { q.dead = 1; bad++; flash = 1.2; S.no(); S.hit(6); emit('buzz', 200); say(s); if (bad > (o.slack ?? 2)) m.fail(o.why || 'Three trains in the wrong place. Even here that is a lot'); };
  m.board = { kind: 'points', PAT, lev, T, get sel() { return sel; }, len, nextOf };
  const u = m.tick(dt => {
    t += dt; mt_ -= dt; flash -= dt; hud.extra = pr;
    if (Math.abs(I.mx) > .5) { rx -= dt; if (rx <= 0) { sel = (sel + (I.mx > 0 ? 1 : 4)) % 5; rx = .24; S.ui(); } } else rx = 0;
    if (I.act) { I.act = false; const node = { 2: 'j', 3: 'u', 4: 'd' }[sel]; const over = node && T.some(q => !q.dead && q.h.at(-1) === node && back(q, (q.n - 1) * 25) && q.d < (q.n - 1) * 25 + 8); if (over) { S.no(); say('There is a train ON it!'); emit('buzz', 90); } else { lev[sel] ^= 1; S.clunk(); emit('buzz', 60); } }
    for (const q of [...Q]) if (t >= q.t) { Q.splice(Q.indexOf(q), 1); T.push({ ...q, k: q.in, d: 0, h: [], n: q.n || 3, v: q.v || 46 }); S.whistle2?.(.08); }
    for (const q of [...T]) {
      const L2 = len(q.k); let go = q.v * (q.dead ? .4 : 1);
      if ((q.k === 'a' && !lev[0] || q.k === 'b' && !lev[1]) && !q.run && q.d > L2 - 16 && q.d <= L2) { go = 0; if (!q.dead) { const w = q.w = (q.w || 0) + dt; if (w > PAT) { q.run = 1; S.whistle2?.(.2); say('He is TIRED of waiting!'); flash = 1.2; emit('buzz', 120); } else if (w > PAT - 4 && Math.floor(w * 2) !== q.wt) { q.wt = Math.floor(w * 2); S.tick(); } } }
      const ahead = T.find(r => r !== q && !r.dead && r.k === q.k && r.d > q.d && r.d - (r.n - 1) * 25 - q.d < 34); if (ahead && (q.k === 'a' || q.k === 'b')) go = Math.min(go, 0);
      q.d += go * dt;
      if (q.d >= L2) { const n = nextOf(q.k); if (!n) { T.splice(T.indexOf(q), 1); if (q.dead) continue; if (OUT[q.k] === q.to) { ok++; S.pick(); emit('buzz', 60); say(pick(['HOME!', 'LOVELY!', 'ON TIME!', 'SHABASH!']), 1.1); o.home?.(q, ok); } else miss(q, 'WRONG TRACK!'); continue; } if (n === 'j') { const hit = T.find(r => r !== q && !r.dead && (r.k === 'j' || r.h.at(-1) === (q.k === 'a2' ? 'b2' : 'a2')) && back(r, (r.n - 1) * 25)?.[0] < V.J[0] + 26 && back(r, 0)?.[0] > V.J[0] - 6); if (hit) { miss(q, 'CRUNCH!'); G.cam.add(.6); T.splice(T.indexOf(q), 1); continue; } } q.h.push(q.k); q.d -= L2; q.k = n; }
    }
    if (o.each) o.each(t, ok, bad);
  });
  try { await m.until(() => !Q.length && !T.length && ok + bad >= trains.length && mt_ < .3); if (ok < (o.need ?? 1)) m.fail(o.why || 'Not enough of them got home'); } finally { u(); B.close(); free(); m.board = null; if (hud.extra === pr) hud.extra = null; }
  return ok;
}

// ================================================================ Two lines on a map
// from: { x, z, name }. lights: [{ x, z, y, code|'steady'|'flicker', c }]; the right one is `code`. Resolves with the bearing you took
const CODE = { LLS: [[0, .75], [1.05, 1.8], [2.1, 2.35]], SSL: [[0, .22], [.55, .8], [1.1, 1.9]], SLS: [[0, .22], [.55, 1.3], [1.6, 1.85]] };
const lit = (l, t) => { if (l.code === 'steady') return .75; if (l.code === 'flicker') return Math.random() < .7 ? .8 : .1; const q = (t + (l.o || 0)) % 4.2; return CODE[l.code].some(([a, b]) => q >= a && q < b) ? 1 : 0; };
export function lamps(m, L) { const F = fx => { for (const l of L) { const v = lit(l, G.time); if (v > .05) { const c = l.c || [1, .85, .45], D = hyp(l.x - G.cam.c.position.x, l.z - G.cam.c.position.z), k = clamp(D / 90, .5, 3.6); fx.quad(l.x, l.y, l.z, 2.6 * k, 2.6 * k, 0, c, v * .8); fx.quad(l.x, l.y, l.z, .9 * k, .9 * k, 0, [1, 1, .92], v); } } }; (G.fxq ||= []).push(F); m.un.push(() => { const i = G.fxq.indexOf(F); if (i >= 0) G.fxq.splice(i, 1); }); }
export async function bearing(m, L, o = {}) {
  const right = L.find(l => l.code === 'LLS'), c = document.getElementById('cross'), pr = ['x', 'Take the bearing'], wrongs = [];
  G.camOn = true; G.cam.aim = true; P().noRide = 1; c.classList.add('on');
  const off = () => { G.camOn = false; G.cam.aim = false; P().noRide = 0; c.classList.remove('on'); P().man.group.visible = true; }; m.un.push(off);
  G.cam.yaw = o.yaw ?? P().yaw; G.cam.pitch = .04;
  const B = board(m, 210, 190, (g, t) => { box(g, 5, 5, 200, 180, '#c9973f', 6, 100); disc(g, 105, 95, 74, PAPER, 5); const y = G.cam.yaw; for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2 + y; g.lineWidth = i % 6 ? 2.5 : 5; g.strokeStyle = INK; g.beginPath(); g.moveTo(105 + sin(a) * 72, 95 - cos(a) * 72); g.lineTo(105 + sin(a) * (i % 6 ? 64 : 57), 95 - cos(a) * (i % 6 ? 64 : 57)); g.stroke(); } [['S', 0], ['E', PI / 2], ['N', PI], ['W', -PI / 2]].forEach(([n, a]) => text(g, n, 105 + sin(y - a) * -44, 95 - cos(y - a) * 44, 20, n === 'N' ? RED : INK, { w: 800, f: '"Baloo 2", sans-serif' })); g.fillStyle = RED; g.beginPath(); g.moveTo(105, 14); g.lineTo(97, 32); g.lineTo(113, 32); g.closePath(); g.fill(); g.lineWidth = 3; g.stroke(); void t; }, { at: 'left', u: 17 });
  m.board = { kind: 'bearing', right, L };
  try {
    return await m.until(dt => {
      hud.extra = pr; void dt;
      if (!I.act) return false; I.act = false;
      let b = null, bd = .1; for (const l of L) { const a = Math.atan2(l.x - P().x, l.z - P().z), d = Math.abs(wrap(a - G.cam.yaw)); if (d < bd) { bd = d; b = l; } }
      if (!b) { S.no(); toast('Put the lamp in the middle of the glass', '', 2); return false; }
      if (b !== right) { S.no(); emit('buzz', 90); if (!wrongs.includes(b)) wrongs.push(b); toast(b.why || 'That one is not saying anything', 'red', 2.6); return false; }
      S.shutter(); emit('buzz', 140); word('GOT IT!', undefined, 0, 0, '#ffd23f', 1.3); return Math.atan2(b.x - P().x, b.z - P().z);
    });
  } finally { off(); B.close(); m.board = null; if (hud.extra === pr) hud.extra = null; }
}
// the map on Muthu's table, with the lines drawn so far. lines: [{x,z,a}]
export async function plot(m, lines, o = {}) {
  const [x0, z0, x1, z1] = o.view, WD = 620, HT = 400, k = Math.min(WD / (x1 - x0), HT / (z1 - z0)), X = x => 40 + (x - x0) * k, Z = z => 40 + (z - z0) * k; let done = false, tt = 0;
  P().locked = true; const pr = ['x', 'Fold the map']; m.un.push(() => { P().locked = false; });
  const B = board(m, 700, 480, (g, t) => {
    tt = t; box(g, 5, 5, 690, 470, '#e9d8a6', 7, 6); dots(g, 9, 9, 682, 462, '#dcc88e', 11, 2); g.save(); g.beginPath(); g.rect(18, 18, 664, 444); g.clip(); NODESPIC(g, X, Z, k); 
    lines.forEach((l, i) => { const f = clamp((t - i * .9) / .9), R = 900 * f; g.strokeStyle = [RED, '#23407a', '#2f7f4a'][i % 3]; g.lineWidth = 5; g.setLineDash([14, 8]); g.beginPath(); g.moveTo(X(l.x), Z(l.z)); g.lineTo(X(l.x + sin(l.a) * R), Z(l.z + cos(l.a) * R)); g.stroke(); g.setLineDash([]); disc(g, X(l.x), Z(l.z), 10, [RED, '#23407a', '#2f7f4a'][i % 3], 4); text(g, l.name || '', X(l.x), Z(l.z) - 20, 17, INK, { w: 800, f: '"Baloo 2", sans-serif', line: 5, lc: '#e9d8a6' }); });
    if (o.hit && t > lines.length * .9) { const r = 24 + sin(t * 6) * 4; g.strokeStyle = RED; g.lineWidth = 7; g.beginPath(); g.arc(X(o.hit.x), Z(o.hit.z), r, 0, 7); g.stroke(); text(g, o.hit.name, X(o.hit.x), Z(o.hit.z) - r - 16, 25, RED, { line: 7, lc: '#fff6e0' }); }
    g.restore();
  }, { u: 58 });
  S.page();
  try { await m.until(() => { if (tt > lines.length * .9 + .6) { hud.extra = pr; hud.stick = 'The map'; if (I.act) { I.act = false; done = true; } } return done; }); } finally { B.close(); hud.stick = ''; P().locked = false; if (hud.extra === pr) hud.extra = null; }
}

// ================================================================ The trolley
// A handle at each end. You push when he pulls. L: [[who, text]…] is what he says while you do
export async function handcar(m, o) {
  const dir = o.to > o.from ? 1 : -1, car = bagMesh(m, b => { b.box(0, .5, 0, 1.7, .16, 2.5, 0x8a5a3b, { id: 1320 }); for (const s of [-1, 1]) for (const z of [-.75, .75]) b.tube([s * .78, .32, z], [s * .9, .32, z], .3, 12, 0x23232b, { id: 1321 }); for (const s of [-.32, .32]) b.box(s, .6, 0, .09, .75, .12, 0xc8322b, { id: 1322 }); b.box(0, .3, 0, 1.5, .2, 2, 0x4a4f63, { id: 1323 }); b.tube([.7, .7, 1.1], [.7, 1.2, 1.1], .03, 5, 0x23232b); b.box(.7, 1.2, 1.1, .2, .26, .18, 0xffd58a, { k: 2, id: 1324 }); }), arm = bagMesh(m, b => { b.box(0, -.05, 0, .1, .1, 2.6, 0x23232b, { id: 1325 }); for (const z of [-1.28, 1.28]) b.tube([-.42, 0, z], [.42, 0, z], .035, 6, 0xffd23f, { id: 1326 }); });
  let s = o.from, v = 1.5, ph = 0, want = 1, t = 0, i = 0, tl = 0, good = 0, hit = 0, streak = 0, gap = o.fast?.gap ?? 99, T0 = o.beat ?? .82, top = o.top ?? 5.6, fast = 0, L = o.talk, vz = 0; const F = o.father, DZ = o.fast ? diesel(m) : null;
  const pos = (dz, dy = 0) => { const p = rail.at(s), a = Math.atan2(p.dx * dir, p.dz * dir); return { x: p.x + sin(a) * dz, y: p.y + dy, z: p.z + cos(a) * dz, yaw: a }; };
  P().board(() => { const q = pos(-1.62, .98); return { ...q, y: q.y + .02 }; }, { pose: 'wheel', still: 1 });
  m.un.push(() => { if (P().mode === 'pass') { const q = pos(0); P().alight(q.x + cos(q.yaw) * 2, q.z - sin(q.yaw) * 2, q.yaw); } });
  if (F) { F.free = 1; F.brain = null; F.play('wheel'); F.update = function (dt) { const q = pos(1.62, 1); this.x = q.x; this.y = q.y; this.z = q.z; this.yaw = q.yaw + PI; this.d = 3; this.man.tweak = p => { p.rotate(1, .3 * sin(ph), 0, 0); }; this.sync(dt); }; }
  P().man.tweak = p => { p.rotate(1, -.3 * sin(ph), 0, 0); }; m.un.push(() => { P().man.tweak = null; });
  hud.stick = 'Up, then down, with him';
  let cy = pos(0).yaw, mg = null; const shot = { rail: 1, f(dt, c) { const q = pos(0); cy = wrap(cy + wrap(q.yaw - cy) * (1 - Math.exp(-2.2 * dt))); vz = damp(vz, fast, 2.2, dt); const a = cy + PI * lerp(.80, .1, vz) + sin(G.time * .13) * lerp(.25, .06, vz); c.position.set(q.x + sin(a) * lerp(5.4, 6.6, vz), q.y + lerp(3.2, 4.1, vz), q.z + cos(a) * lerp(5.4, 6.6, vz)); c.lookAt(q.x + sin(cy) * .6, q.y + 1.5, q.z + cos(cy) * .6); c.fov = 46; } };
  const cam = m.tick(() => { if (!G.cut && (!G.cam.shot || G.cam.shot.rail)) G.cam.shot = shot; });
  // two arrows, one above the other, like the handle
  const B = board(m, 150, 270, g => { box(g, 5, 5, 140, 260, PAPER, 6, 14); dots(g, 9, 9, 132, 252, '#e6d9b8', 9, 1.6); const f = clamp(t / T0), y = want > 0 ? 1 : -1; for (const d of [1, -1]) { const X = 75, Y = 135 - d * 72; g.save(); g.translate(X, Y); g.scale(1, d); g.beginPath(); g.moveTo(0, -32); g.lineTo(28, 4); g.lineTo(12, 4); g.lineTo(12, 28); g.lineTo(-12, 28); g.lineTo(-12, 4); g.lineTo(-28, 4); g.closePath(); g.fillStyle = y === d ? hit > 0 ? '#43c06d' : SAF : '#cbbf9f'; g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.restore(); if (y === d) { g.lineWidth = 7; g.strokeStyle = f > .62 ? '#43c06d' : '#8a8f9d'; g.beginPath(); g.arc(X, Y, 38 + (1 - f) * 24, 0, 7); g.stroke(); } } text(g, streak > 3 ? 'x' + streak : '', 75, 136, 27, TEAL, { line: 6, lc: '#fff' }); }, { at: 'left', u: 13 });
  const mt = m.meter('way', o.label || 'To the dam'), len = Math.abs(o.to - o.from);
  m.board = { kind: 'handcar', get want() { return want; }, get f() { return t / T0; } };
  const u = m.tick(dt => {
    if (G.cut) return;
    t += dt; hit -= dt;
    const y = Math.abs(I.my) > .5 ? Math.sign(I.my) : 0;
    if (y === want && t > T0 * .45) { const q = Math.abs(t - T0) < .2; v = Math.min(top, v + (q ? .75 : .32)); streak = q ? streak + 1 : 0; hit = .16; good++; S.clunk(); emit('buzz', q ? 35 : 15); want = -want; t = 0; if (streak && streak % 14 === 0) word(pick(['HEAVE!', 'HO!', 'LIKE THAT!']), P().x, P().y + 2.2, P().z, '#ffd23f', 1); }
    else if (t > T0 * 1.7) { t = T0 * .4; streak = 0; v = Math.max(.6, v - .7); }
    v = Math.max(.5, v - (.42 + v * .05) * dt);
    s += dir * v * dt; ph = damp(ph, want > 0 ? -1.1 : 1.1, 7, dt);
    const q = pos(0); car.position.set(q.x, q.y - .05, q.z); car.rotation.y = q.yaw; arm.position.set(q.x, q.y + 1.3, q.z); arm.rotation.set(0, q.yaw, 0, 'YXZ'); arm.rotation.order = 'YXZ'; arm.rotation.x = -.26 * sin(ph);
    if (Math.floor(s / 6) !== m.ckk) { m.ckk = Math.floor(s / 6); S.clack(q.x, q.z); }
    mt.v = clamp(Math.abs(s - o.from) / len);
    if (o.fast && !fast && (s - o.fast.s) * dir >= 0) { fast = 1; top = o.fast.top; T0 = o.fast.beat; L = o.fast.talk; i = 0; tl = .2; mg = m.meter('gap', o.fast.name); o.fast.go?.(); }
    const l = L?.[i]; if (l && !G.cut && v > 1) { tl -= dt; if (tl <= 0) { i++; if (typeof l === 'number') tl = l; else { m.say(l[0], l[1], { auto: true, bg: true, ...(l[0] === 'raman' ? { actor: F } : {}), ...(l[2] || {}) }); tl = 1.7 + l[1].length * .062; } } }
    if (fast) { gap = Math.min(90, gap + (v - o.fast.v) * dt); mg.v = clamp(gap / 80); mg.c = gap < 18 ? 'bad' : gap < 36 ? 'warn' : ''; mg.n = `${o.fast.name}: ${Math.max(0, Math.round(gap))} m`; DZ.put(s - dir * (gap + 6), dir); if (Math.random() < dt * 4) G.cam.add(clamp(1 - gap / 40) * .12); if (gap < 3) m.fail(o.fast.why); }
  });
  try { await m.until(() => (s - o.to) * dir >= 0 && !(o.talk && i < o.talk.length && o.wait)); } finally { u(); cam(); B.close(); m.board = null; hud.stick = ''; m.noMeter('way'); if (mg) m.noMeter('gap'); DZ?.put(-99, dir); if (G.cam.shot === shot) G.cam.shot = null; }
  void good; void rr; void GOLD; void toy;
  return { car, arm, pos, at: () => s };
}
