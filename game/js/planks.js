// Dry feet: a flooded square, a live wire, a few things sticking up out of the water, and never quite enough planks.
import { G, emit, rr } from './state.js';
import { I } from './input.js';
import { hud, toast, word } from './hud.js';
import { S } from './sfx.js';
import { U } from './gfx.js';
import { clamp, damp, lerp, wrap } from './people.js';
import { P, bagMesh, hyp } from './kit.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
// o: something to stand on. T: the tower, in the way. S: start, G: goal. planks: [from, to] by number, counting along the rows
export const YARD = {
  a: { map: ['S..oo....', 'oo.......', '.ooo..o..', 'o........', '...GT....', '.....o...', '.........', '.........', '.........'], P: [[0, 3], [1, 7]] },
  b: { map: ['.........', '.........', '...oo..o.', '....o...o', '...ST....', '....oo.oo', '...o..o.o', '...o.o...', '.....o..G'], P: [[0, 5], [10, 13], [0, 1]] },
};
const parse = L => { const st = [], id = {}; L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.' && c !== 'T') { id[x + ',' + y] = st.length; st.push([x, y, c]); } })); return { st, id, S: st.findIndex(q => q[2] === 'S'), G: st.findIndex(q => q[2] === 'G') }; };
function links(L) {
  const { st, id } = parse(L), E = [], at = (x, y) => L.map[y]?.[x];
  st.forEach(([x, y], a) => {
    for (const [dx, dy] of [[1, 0], [0, 1]]) for (let k = 1; k <= 3; k++) {
      const c = at(x + dx * k, y + dy * k);
      if (c === undefined || c === 'T') break;
      if (c !== '.') { E.push([a, id[(x + dx * k) + ',' + (y + dy * k)], k, dx]); break; }
    }
  });
  return E;
}
const cross = (st, e, f) => { if (e[3] === f[3]) return false; const h = e[3] ? e : f, v = e[3] ? f : e, [hx, hy] = st[h[0]], [vx, vy] = st[v[0]]; return vx > hx && vx < hx + h[2] && hy > vy && hy < vy + v[2]; };
// the shortest way from here, one plank at a time. from: { at, P, c }
export function solver(L) {
  const { st, G: goal } = parse(L), E = links(L), X = E.map(e => E.map(f => cross(st, e, f)));
  const comp = (at, B) => { const s = new Set([at]), q = [at]; while (q.length) { const a = q.pop(); for (const p of B) { const e = E[p], b = e[0] === a ? e[1] : e[1] === a ? e[0] : -1; if (b >= 0 && !s.has(b)) { s.add(b); q.push(b); } } } return s; };
  const key = (at, B, c) => Math.min(...comp(at, B)) + '|' + [...B].sort((a, b) => a - b).join() + '|' + c;
  return from => {
    const k0 = key(from.at, from.P, from.c), seen = new Map([[k0, null]]), Q = [{ ...from, k: k0 }];
    for (let i = 0; i < Q.length && i < 60000; i++) {
      const s = Q[i], C = comp(s.at, s.P);
      if (C.has(goal)) { const out = []; let k = s.k; while (seen.get(k)) { const [p, a] = seen.get(k); out.unshift(a); k = p; } return out; }
      const add = (n, a) => { const k = key(n.at, n.P, n.c); if (!seen.has(k)) { seen.set(k, [s.k, a]); Q.push({ ...n, k }); } };
      if (s.c) E.forEach((e, j) => { if (e[2] !== s.c || s.P.includes(j) || s.P.some(p => X[p][j])) return; const w = C.has(e[0]) ? 0 : C.has(e[1]) ? 1 : -1; if (w >= 0) add({ at: e[w], P: [...s.P, j], c: 0 }, ['lay', j, e[w]]); });
      else for (const p of s.P) for (const w of [0, 1]) if (C.has(E[p][w])) add({ at: E[p][w], P: s.P.filter(q => q !== p), c: E[p][2] }, ['take', p, E[p][w]]); // which side you stand on matters
    }
    return [];
  };
}

// ---- things that stick out of a flood. Every top is at the same height
const TOPS = [
  b => { b.box(0, -3, 0, 2, 2.86, 1.5, 0xd2342a, { id: 2110 }); b.box(0, -.14, 0, 2.3, .14, 1.9, 0xf6c62f, { id: 2111 }); b.box(0, -1.1, .77, 1.7, .5, .04, 0xf6f3ec, { id: 2112 }); }, // a phone and pan stall
  b => { for (const x of [-1, 1]) for (const z of [-.7, .7]) b.box(x, -3, z, .1, 2.9, .1, 0x2f3b48, { id: 2113 }); b.box(0, -.12, 0, 2.5, .12, 1.9, 0x1d6fa5, { id: 2114 }); b.box(0, -.5, .96, 2.4, .38, .05, 0xffd23f, { id: 2115 }); }, // a bus stop
  b => { b.box(0, -3, 0, 1.9, 2.4, 1.9, 0x8a5a34, { id: 2116 }); for (let i = 0; i < 3; i++) b.box(0, -.6 + i * .2, 0, 2.05, .2, 2.05, i % 2 ? 0xc99a6b : 0xb98a58, { id: 2117 + i }); }, // a stack of crates
  b => { b.cyl(0, -3, 0, .95, 2.9, 16, 0x5fa8d3, { id: 2120 }); b.cyl(0, -.1, 0, 1.04, .1, 16, 0x23232b, { id: 2121 }); for (const y of [-.9, -.4]) b.cyl(0, y, 0, .98, .06, 16, 0x3b7ca8, { id: 2122 }); }, // a water tank
  b => { b.box(0, -3, 0, 1.6, 2.88, 1.6, 0xd9cfb8, { id: 2123 }); b.box(0, -.12, 0, 2, .12, 2, 0xf1e6cc, { id: 2124 }); b.box(0, -.7, .82, 1, .3, .04, 0x8a5a34, { id: 2125 }); }, // where a statue used to stand
  b => { b.box(0, -2.4, 0, 1.7, 1.3, 2.4, 0x1f7a3f, { id: 2126 }); b.box(0, -1.1, -.1, 1.6, 1, 1.9, 0xf6c62f, { id: 2127 }); b.box(0, -.1, -.1, 1.75, .1, 2, 0xe0b020, { id: 2128 }); }, // somebody's auto
];
const COL = [0, 0xf2c14e, 0xe07a3f, 0x9c5a34];
const plankMesh = (k, u) => bagMesh(null, b => { const l = k * u + .5; for (const s of [-1, 1]) b.box(s * .19, 0, 0, .35, .09, l, COL[k], { id: 2130 + k, top: 1 }); for (const e of [-1, 1]) b.box(0, .085, e * (l / 2 - .5), .74, .04, .12, 0x5b3a29, { id: 2134 }); for (let i = 0; i < k; i++) b.box(0, .09, (i - (k - 1) / 2) * .34, .6, .02, .16, 0xf6f3ec, { id: 2135 }); });

// o: { x, z: the middle of the yard, u: metres a step, y: height of the tops, planks: extra, done, ask, first }
export async function plankway(m, L, o = {}) {
  const { st, S: s0, G: goal } = parse(L), E = links(L), solve = solver(L), u = o.u || 3.6, W = L.map[0].length, H = L.map.length, Y = o.y ?? 3.05, wx = c => o.x + (c - (W - 1) / 2) * u, wz = r => o.z + (r - (H - 1) / 2) * u, at3 = i => [wx(st[i][0]), wz(st[i][1])];
  st.forEach(([c, r, k], i) => { if (k !== 'o') return; const g = bagMesh(m, TOPS[(i * 5 + c + r) % TOPS.length]); g.position.set(wx(c), Y, wz(r)); g.rotation.y = ((c * 3 + r) % 4) * PI / 2 + ((i * 7) % 5 - 2) * .05; });
  const B = L.P.map(([a, b]) => { const j = E.findIndex(e => e[0] === a && e[1] === b || e[0] === b && e[1] === a), g = plankMesh(E[j][2], u); G.gfx.scene.add(g); m.un.push(() => g.removeFromParent()); return { j, k: E[j][2], g, on: 1 }; });
  const ghost = [1, 2, 3].map(k => { const g = plankMesh(k, u); g.visible = false; G.gfx.scene.add(g); m.un.push(() => g.removeFromParent()); return g; });
  const lie = (q, j) => { const [a, b] = E[j], [x0, z0] = at3(a), [x1, z1] = at3(b); q.position.set((x0 + x1) / 2, Y + .01, (z0 + z1) / 2); q.rotation.set(0, E[j][3] ? PI / 2 : 0, 0); };
  B.forEach(q => lie(q.g, q.j));
  let at = o.from ?? s0, sel = 1, hold = null, walk = null, x = at3(at)[0], z = at3(at)[1], y = Y, yaw = PI / 2, push = 0, fall = null, t = 0, n = 0, asked = 0, hint = null, won = 0, ph = 0, last = -1;
  const edge = (i, d) => { const [dx, dz] = DIR[d]; return E.findIndex(e => dx ? (e[3] && e[dx > 0 ? 0 : 1] === i) : (!e[3] && e[dz > 0 ? 0 : 1] === i)); }, far = (j, i) => E[j][0] === i ? E[j][1] : E[j][0], lying = j => j >= 0 ? B.find(q => q.on && q.j === j) : null, busy = j => B.some(q => q.on && cross(st, E[q.j], E[j]));
  const p = P(), man = p.man, pr = ['x', ''], pa = ['a', o.ask || 'Ask for a hint'], cam = { x, z, w: 0 };
  p.locked = true; hud.stick = 'Tap to look, hold to walk';
  p.board(() => ({ x, y, z, yaw }), { still: 1 }); man.stop(.01);
  const shot = { f(dt, c) { const [gx, gz] = at3(goal); cam.w = Math.min(1, cam.w + dt / 1.2); const tx = lerp(x, gx, .24), tz = lerp(z, gz, .34); cam.x = damp(cam.x, tx, 2.4, dt); cam.z = damp(cam.z, tz, 2.4, dt); c.position.set(cam.x, Y + 14.5, cam.z + 11.5); c.lookAt(cam.x, Y - .4, cam.z + .6); c.fov = 46; } };
  G.cam.shot = shot; const off = () => { p.locked = false; hud.stick = ''; if (G.cam.shot === shot) G.cam.shot = null; if (p.mode === 'pass') { p.mode = 'foot'; p.pf = null; man.group.rotation.set(0, p.yaw, 0); } man.layer('pl', null); }; m.un.push(off);
  const FX = fx => {
    const w = U.uWater.value + .06; for (let i = 0; i < 7; i++) { const a = Math.floor(G.time * 5 + i * 1.7), q = Math.abs(sin(a * 91.7 + i * 13.1)), r = Math.abs(sin(a * 47.3 + i * 7.7)), X = o.x + (q - .5) * W * u * 1.05, Z = o.z + (r - .5) * H * u * 1.05, f = 1 - (G.time * 5 + i * 1.7) % 1; fx.quad(X, w, Z, 2.6 * f + .4, 2.6 * f + .4, 0, [.45, .85, 1], .5 * f); for (let k = 0; k < 3; k++) fx.quad(X + sin(a + k * 2.1) * .5, w, Z + cos(a * 1.3 + k * 2.1) * .5, 1.1, .1, 1, [.75, .95, 1], f, { flat: a + k * 1.3 }); }
    const [ax, az] = at3(goal); fx.quad(ax, Y + .1, az, 2.6, 2.6, 3, [.3, 1, .55], .8, { flat: 0 }); const j = edge(at, sel); if (!walk && !fall) { const [dx, dz] = DIR[sel]; fx.quad(x + dx * 1.35, Y + .16, z + dz * 1.35, .55, .55, 0, hold || lying(j) ? [1, .85, .2] : [1, 1, 1], .7); }
    if (hint && !walk) { const e = E[hint[1]], [x0, z0] = at3(e[0]), [x1, z1] = at3(e[1]), k = .6 + .4 * sin(G.time * 6); for (let i = 0; i <= 6; i++) fx.quad(lerp(x0, x1, i / 6), Y + .22, lerp(z0, z1, i / 6), .5, .5, 0, [1, .3, .75], k); }
  }; (G.fxq ||= []).push(FX);
  const state = () => ({ at, P: B.filter(q => q.on).map(q => q.j), c: hold ? hold.k : 0 }), next = () => solve(state())[0] || null;
  m.board = { kind: 'planks', E, st, get at() { return at; }, get sel() { return sel; }, get hold() { return hold; }, get busy() { return walk || fall || won; }, next, lying: j => !!lying(j), far, dirOf: (j, i) => { const f = far(j, i), dx = st[f][0] - st[i][0], dz = st[f][1] - st[i][1]; return dx > 0 ? 1 : dx < 0 ? 3 : dz > 0 ? 2 : 0; } };
  const nope = (why, w) => { S.no(); emit('buzz', 60); toast(why, 'red', 1.8); if (w) word(w, x, Y + 2.4, z, '#ff7a6b', 1); };
  const u1 = m.tick(dt => {
    if (G.cut) { hud.extra = hud.extra2 = null; return; } t += dt; ph += dt;
    man.spd = walk ? 2.9 : 0; for (const g of ghost) g.visible = false;
    if (Math.random() < dt * .35) S.zap?.();
    if (hold) { const a = yaw + PI / 2 * 0; hold.g.position.set(x + cos(a) * -.34, y + 1.42 + sin(ph * 7) * (walk ? .03 : .005), z + sin(a) * .34); hold.g.rotation.set(walk ? sin(ph * 3.4) * .03 : 0, yaw, 0); }
    if (won) { hud.extra = hud.extra2 = null; won += dt; return; }
    if (fall) { // too short, or no room: down it goes, and up again
      hud.extra = hud.extra2 = null; fall.t += dt; const f = fall.t, [dx, dz] = DIR[fall.d], L2 = hold ? hold.k * u / 2 : 2; if (hold) { hold.g.position.set(x + dx * L2 * clamp(f * 4), Y + .1 - (f < .8 ? clamp((f - .25) * 2) * .9 : clamp((1.3 - f) * 2) * .9), z + dz * L2 * clamp(f * 4)); hold.g.rotation.set(0, dx ? PI / 2 : 0, 0); }
      if (!fall.s && f > .6) { fall.s = 1; const X = x + dx * L2 * 1.7, Z = z + dz * L2 * 1.7; G.fx.splash(X, U.uWater.value, Z, 1.6); G.fx.sparks(X, U.uWater.value + .2, Z, 26, [.6, .9, 1]); S.splash(.6); S.zap?.(); emit('buzz', 200); word('BZZZT!', X, Y + 2, Z, '#8fd6ff', 1.6); }
      if (f > 1.4) { fall = null; toast('Too short! It nearly went for a swim', 'red', 2); } return;
    }
    if (walk) {
      const w = walk, d = hyp(w.x1 - w.x0, w.z1 - w.z0); w.s += dt * 2.9; const k = Math.min(1, w.s / d); x = lerp(w.x0, w.x1, k); z = lerp(w.z0, w.z1, k); y = Y + .1 - sin(k * PI) * .07 * w.k; yaw += wrap(Math.atan2(w.x1 - w.x0, w.z1 - w.z0) - yaw) * Math.min(1, dt * 12);
      if (Math.floor(w.s / .75) !== w.f) { w.f = Math.floor(w.s / .75); S.step?.(2); if (w.k > 1 && w.f % 2) S.rung?.(); } hud.extra = hud.extra2 = null;
      if (k >= 1) { at = w.to; walk = null; push = -.12; sel = (w.d + 2) % 4; y = Y; if (at === goal) { won = .01; S.win(); emit('buzz', 220); } else o.step?.(++n, at); } return;
    }
    // looking about, and stepping out
    const v = Math.abs(I.mx) > Math.abs(I.my) ? [Math.sign(I.mx), 0] : [0, -Math.sign(I.my)], mag = Math.max(Math.abs(I.mx), Math.abs(I.my)), d = mag > .5 ? DIR.findIndex(q => q[0] === v[0] && q[1] === v[1]) : -1;
    if (d < 0) { push = Math.min(0, push + dt); last = -1; } else { if (d !== last) { if (d !== sel) S.ui(); sel = d; last = d; push = Math.min(push, 0); } push += dt; if (push > .16) { const j = edge(at, d), q = lying(j); if (q) { const to = far(j, at), [x1, z1] = at3(to); walk = { x0: x, z0: z, x1, z1, s: 0, to, d, k: q.k, f: 0 }; return; } if (push > .75) { push = -.6; nope(j < 0 ? 'Nothing to stand on over there' : hold ? 'Put the plank down first' : 'No plank there. And the water BITES'); } } }
    yaw += wrap(Math.atan2(DIR[sel][0], DIR[sel][1]) - yaw) * Math.min(1, dt * 11);
    const j = edge(at, sel), q = lying(j), can = hold && j >= 0 && !q && E[j][2] === hold.k && !busy(j); if (hold && !q) { const g = ghost[hold.k - 1], [dx, dz] = DIR[sel]; g.visible = sin(G.time * 7) > -.3; g.position.set(x + dx * hold.k * u / 2, Y + .03, z + dz * hold.k * u / 2); g.rotation.set(0, dx ? PI / 2 : 0, 0); }
    pr[1] = hold ? 'Lay the plank' : 'Pick up the plank'; hud.extra = hold ? (q ? null : pr) : q ? pr : null; hud.extra2 = pa;
    if (I.act) {
      I.act = false;
      if (hold && !q) {
        if (j < 0) nope('Nothing to put the other end on');
        else if (busy(j)) nope('There is a plank in the way');
        else if (E[j][2] < hold.k) nope('Too long! It would stick out on the other side');
        else if (!can) { fall = { t: 0, d: sel, s: 0 }; S.whoosh(.2); }
        else { hold.on = 1; hold.j = j; lie(hold.g, j); hold = null; man.layer('pl', null); S.clunk(); emit('buzz', 50); G.cam.add(.08); if (hint) { hint = next(); if (asked < 3) hint = null; } }
      } else if (!hold && q) { q.on = 0; hold = q; man.layer('pl', 'carry', 'arms'); S.pick(); emit('buzz', 35); if (hint) hint = asked < 3 ? null : next(); }
    }
    if (I.press.has('a')) { asked++; hint = next(); S.ok(); if (hint) toast(hint[0] === 'take' ? 'The pink one: pick it up' : 'The pink gap: lay it there', '', 3); o.hint?.(asked); }
  });
  try { await m.until(() => won > 1); } finally { u1(); const i = G.fxq.indexOf(FX); if (i >= 0) G.fxq.splice(i, 1); hud.extra = hud.extra2 = null; m.board = null; if (hold) hold.g.visible = false; ghost.forEach(g => { g.visible = false; }); off(); p.x = x; p.y = Y; p.z = z; }
  return { asked, t, planks: B };
}
void rr;
