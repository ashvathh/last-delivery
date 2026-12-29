// The politest auction in the world. The trick is to make everybody want it, and never, ever to win.
import { G, emit, rr, pick } from './state.js';
import { I } from './input.js';
import { hud, toast, word } from './hud.js';
import { S } from './sfx.js';
import { clamp, damp, lerp } from './people.js';
import { P, noMap } from './kit.js';
import { board, box, text, dots, disc, float, INK, PAPER, GOLD, RED } from './board.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const crore = n => '₹' + n.toLocaleString('en-IN') + ' crore';
// o: { L: [{ a, no, nm, lim, hot, warm, cold }], me: { x, y, z }, man (auctioneer), wide: { p, at, fov }, T, start, asks: [{ q, a, heat: [no..], pause }], events: [[f, fn]] }
export async function auction(m, o) {
  const L = o.L.map((b, i) => ({ ...b, i, st: i < 2 ? 2 : 1, h: rr(.5, 1), t: rr(1, 2.6), up: 0, seen: 0 })), T = o.T || 150; let price = o.start || 100, top = null, H = 0, hold = 2.5, t = 0, at = 0, look = 0, rx = 0, asks = 0, cool = 0, call = 0, bids = 0, cd = 0, ev = 0, over = false, mine = 0, flash = 0, sw = 0;
  const px = ['x', 'Raise your number'], pa = ['a', 'Ask a polite question'];
  P().locked = true; hud.stick = 'Look at the others'; const mp = noMap(m), free = () => { P().locked = false; hud.stick = ''; mp(); }; m.un.push(free);
  const mb = m.meter('ham', 'The hammer'), mc = m.meter('mid', 'Midnight');
  const heat = b => clamp(1 - Math.pow(price / b.lim, 2.2)), say = b => b.st === 2 ? b.hot : b.st === 1 ? b.warm : b.cold;
  const bub = float(m, () => { const b = L[at], q = b.a.head ? b.a.head(b.v ||= G.gfx.cam.position.clone()) : null; return q ? [q.x, q.y + .42, q.z] : null; }, {});
  const step = () => price < 300 ? 20 : price < 600 ? 25 : 10, last = [];
  const raise = (b, quiet) => { price += step(); top = b; H = 0; call = 0; hold = Math.max(hold, .9); bids++; if (b === 'me') { mine = 0; o.meUp?.(); } else { b.up = 1.5; b.a.play?.('sit'); b.a.man?.layer('pad', 'lampUp', 'r3'); b.st = heat(b) > .55 ? 2 : heat(b) > .12 ? 1 : 0; } S.pick(); emit('buzz', 40); flash = .5; last.unshift([b === 'me' ? 41 : b.no, price]); if (!quiet) m.say('clerk', pick([`${price} from Number ${b === 'me' ? 41 : b.no}.`, `Number ${b === 'me' ? 41 : b.no}. ${price}. Too kind.`, `${price}. Thank you, ${b === 'me' || !b.lady ? 'sir' : 'madam'}.`]), { actor: o.man, name: 'The auctioneer', auto: true, bg: true, kind: '' }).catch(() => { }); };
  // the room and the numbers
  const B = board(m, 380, 150, (g, q) => {
    box(g, 4, 4, 372, 142, '#2a1a2e', 6, 12); dots(g, 8, 8, 364, 134, '#3a2740', 9, 1.7); text(g, crore(price), 190, 40, 38, flash > 0 ? '#fff' : GOLD, { line: 7 }); const s = top === null ? 'No bids yet' : top === 'me' ? 'YOU have the highest bid' : `Number ${top.no} has the highest bid`; text(g, s, 190, 78, 18, top === 'me' ? '#ff9a8a' : PAPER, { w: 800, f: '"Baloo 2", sans-serif' });
    for (let i = 0; i < 3; i++) { const on = H > [.3, .62, .93][i]; disc(g, 128 + i * 62, 116, 17, on ? RED : '#5a4460', 5); text(g, ['1', '2', '!'][i], 128 + i * 62, 118, 20, on ? '#fff' : '#8a7492', { line: on ? 4 : 0 }); } void q;
  }, { at: 'left', u: 30 });
  const cam = { rail: 1, f(dt, c) { sw = damp(sw, look > .22 ? 1 : 0, 5, dt); const b = L[at], a = b.a, f = [sin(a.yaw), cos(a.yaw)], r = [f[1], -f[0]], w = o.wide, A = [a.x + f[0] * 1.95 + r[0] * .55, (a.y || 0) + 1.5, a.z + f[1] * 1.95 + r[1] * .55], Q = [a.x, (a.y || 0) + 1.42, a.z]; cam.a ||= A.slice(); cam.q ||= Q.slice(); for (let i = 0; i < 3; i++) { cam.a[i] = damp(cam.a[i], A[i], 7, dt); cam.q[i] = damp(cam.q[i], Q[i], 7, dt); } const e = sw * sw * (3 - 2 * sw); c.position.set(...[0, 1, 2].map(i => lerp(w.p[i], cam.a[i], e))); c.lookAt(...[0, 1, 2].map(i => lerp(w.at[i], cam.q[i], e))); c.fov = lerp(w.fov, 36, e); } }; const keep = m.tick(() => { if (!G.cut && (!G.cam.shot || G.cam.shot.rail || G.cam.shot.room)) G.cam.shot = cam; });
  m.board = { kind: 'sale', L, get top() { return top; }, get H() { return H; }, get at() { return at; }, get price() { return price; }, get cool() { return cd; }, get asks() { return (o.asks?.length || 0) - asks; }, get t() { return t; } };
  m.goal(o.goal || 'Keep them bidding until midnight. Do not buy the coast');
  let end = null; const u = m.tick(dt => {
    if (G.cut) return; t += dt; hold -= dt; cd -= dt; flash -= dt; mine -= dt;
    const n = L.length, x = Math.abs(I.mx) > .5 ? Math.sign(I.mx) : 0; if (x && rx <= 0) { at = (at + x + n) % n; look = 0.01; rx = .32; S.ui(); } rx = x ? rx - dt : 0; if (!look) look = .01; look = Math.min(1, look + dt); const cur = L[at]; if (look > .45) { cur.seen = t; bub.t = `<b>${cur.no}</b> ${say(cur)}`; } else bub.t = `<b>${cur.no}</b> …`;
    for (const b of L) { b.up -= dt; if (b.up <= 0 && b.up > -1) { b.a.man?.layer('pad', null); b.up = -2; } b.a.mood = b.st === 2 ? { smile: .75, brow: .4 } : b.st === 1 ? { smile: .1, frown: .1 } : { frown: .7, angry: .2 }; b.a.man && (b.a.man.tweak = undefined); }
    // who wants it now
    for (const b of L) { const h = heat(b); b.t -= dt; if (b.t < 0) { b.t = b.st === 2 ? rr(2.2, 4.4) : rr(1.4, 2.8); if (top !== b && hold <= 0) { if (b.st === 2) raise(b); else if (b.st === 1 && top === 'me' && Math.random() < .85) raise(b); } if (b.st === 2 && h < .5 && Math.random() < .5) b.st = 1; if (b.st && h < .06) b.st = 0; } }
    // the hammer
    const sp = 1 / (7.4 - 2.2 * clamp(t / T) - (o.hard || 0)); if (top !== null && hold <= 0) H += dt * sp; const c = H > .93 ? 3 : H > .62 ? 2 : H > .3 ? 1 : 0; if (c > call) { call = c; if (c < 3) { S.hammer?.(undefined, 0, .6); m.say('clerk', c === 1 ? 'Going once.' : 'Going twice.', { actor: o.man, name: 'The auctioneer', auto: true, bg: true, kind: '' }).catch(() => { }); } }
    if (H >= 1 && !over) { over = true; S.hammer?.(undefined, 0, 1.4); G.cam.add(.6); word('SOLD!', undefined, 0, 0, '#ff7a6b', 1.4); m.fail(top === 'me' ? `Sold, to YOU, sir. That will be ${crore(price)}. Cash, or cheque?` : `Sold to Number ${top.no}. One coast, slightly used`); return; }
    mb.v = clamp(H); mb.c = H > .62 ? 'bad' : H > .3 ? 'warn' : ''; mb.n = H > .62 ? 'GOING TWICE' : H > .3 ? 'Going once' : 'The hammer'; const mm = Math.min(59, Math.floor(31 + 28 * t / T)); mc.v = clamp(t / T); mc.n = `11:${mm} pm`;
    hud.extra = top === 'me' ? null : px; hud.extra2 = cd <= 0 && asks < (o.asks?.length || 0) ? pa : null;
    if (I.act) { I.act = false; if (top !== 'me' && mine <= 0) { mine = .6; raise('me'); } }
    if (I.press.has('a') && hud.extra2) { const q = o.asks[asks++]; cd = 13; H = 0; call = 0; hold = q.pause || 5.5; S.ui(); emit('buzz', 50); (async () => { try { await m.say('vetri', q.q, { auto: true, kind: '', bg: true }); await m.say('clerk', q.a, { actor: o.man, name: 'The auctioneer', auto: true, bg: true, kind: '' }); for (const no of q.heat) { const b = L.find(b => b.no === no); if (b) { b.lim += q.add || 160; b.st = 2; b.t = rr(.8, 2); if (q.r?.[no]) { b.a.play?.('sit'); await m.say(b.a.id, q.r[no], { actor: b.a, name: 'Number ' + no, auto: true, bg: true, kind: '' }); } } } } catch { } })(); }
    while (o.events?.[ev] && t / T > o.events[ev][0]) o.events[ev++][1]({ L, get price() { return price; } });
    if (t >= T) end = { price, top };
  });
  try { await m.until(() => end); } finally { u(); keep(); B.close(); bub.off(); free(); hud.extra = hud.extra2 = null; m.noMeter('ham'); m.noMeter('mid'); m.board = null; for (const b of L) { b.a.man?.layer('pad', null); b.a.mood = {}; } }
  return { ...end, bids, last };
}
void toast; void INK; void PI;
