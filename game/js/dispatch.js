// Rosy's board: no app, no satellites, one piece of chalk, and five people who know the way.
import { G, emit, rr, pick } from './state.js';
import { I } from './input.js';
import { hud, word } from './hud.js';
import { S } from './sfx.js';
import { edges, route } from './map.js';
import { clamp } from './people.js';
import { P } from './kit.js';
import { board, box, disc, text, dots, INK, PAPER, SAF, RED, TEAL, GOLD } from './board.js';

const hyp = Math.hypot, F = { w: 800, f: '"Baloo 2", sans-serif' };
export const SPOTS = { hub: ['The Hub', -1050, -84], cyber: ['Cyber Park', -1098, -165], mall: ['Galaxy Mall', -968, -5], lawn: ['Central Lawn', -968, 148], one: ['Crescent One', -1098, 148], gaon: ['Old Gaon', -1040, 212], fount: ['Fountain', -785, 40], north: ['North Gate', -900, -290], metro: ['Metro', -900, -96], bay: ['Business Bay', -785, -165], river: ['River Steps', -669, -165], clinic: ['The Clinic', -785, 285], south: ['Sunrise Flats', -900, 285], bridge: ['The Bridge', -669, 0], garage: ['Garage', -669, 205], heights: ['The Heights', -1155, -290] };
export const CREW = { zoya: { n: 'Zoya', v: 1.62, c: '#6a4fd0', w: 'fast', d: 'Very fast' }, biju: { n: 'Biju', v: 1, c: '#d2342a', w: '', d: 'Knows everybody' }, gopal: { n: 'Gopal, 62', v: .74, c: '#8a5a3b', w: 'egg', d: 'Has never broken an egg' }, twins: { n: 'The Twins', v: .95, c: '#14a39a', w: 'heavy', d: 'There are two of them' }, kamala: { n: 'Kamala', v: 1.15, c: '#4a6d8c', w: 'gate', d: 'No gate stays shut' } };
export const NEED = { egg: ['🥚', 'gopal', 'Eggs'], heavy: ['🧊', 'twins', 'Heavy'], gate: ['🚧', 'kamala', 'Gate'] };
// J: jobs { t, a, b, need?, red?, wait, what }. o.crew, o.need (delivered to win)
export async function dispatch(m, J, o = {}) {
  const x0 = -1172, z0 = -302, k = 424 / 604, MX = x => 18 + (x - x0) * k * .98, MZ = z => 14 + (z - z0) * k, E = edges.filter(e => e.reg === 2 && e.pts.every(p => p[0] < -655)), speed = 118;
  const R = o.crew.map((id, i) => { const c = CREW[id], s = SPOTS.garage; return { id, ...c, x: s[1] - i * 1, z: s[2] - 12 + i * 6, path: [], job: null, i }; }), Q = J.map((j, i) => ({ ...j, i, st: 0, left: j.wait })), live = () => Q.filter(q => q.st === 1);
  let ck = '', cp = null; const plan = (who, q) => { const k = who.id + '|' + q.i + '|' + (who.x | 0) + '|' + (who.z | 0); if (k !== ck) { ck = k; cp = [path(who, SPOTS[q.a]), path({ x: SPOTS[q.a][1], z: SPOTS[q.a][2] }, SPOTS[q.b])]; } return cp; };
  let t = 0, ri = 0, qi = 0, rx = 0, ry = 0, ok = 0, bad = 0, msg = '', mt = 0, mc = GOLD; const say = (s, c = GOLD, d = 2.4) => { msg = s; mt = d; mc = c; };
  P().locked = true; hud.stick = 'Left and right: who. Up and down: what'; const free = () => { P().locked = false; hud.stick = ''; }; m.un.push(free);
  const pr = ['x', 'Send them'], path = (r, a) => { const L = route(r.x, r.z, a[1], a[2], e => e.reg === 2 && !(o.shut && o.shut(e))); const p = (Array.isArray(L) ? L : L?.pts || []).map(q => Array.isArray(q) ? [q[0], q[1]] : [q.x, q.z]); p.push([a[1], a[2]]); return p; };
  const len = (r, p) => { let s = 0, x = r.x, z = r.z; for (const q of p) { s += hyp(q[0] - x, q[1] - z); [x, z] = q; } return s; };
  const icon = (g, q, x, y, r) => { disc(g, x, y, r, q.red ? RED : q.need ? CREW[NEED[q.need][1]].c : PAPER, 4); if (q.need) text(g, NEED[q.need][0], x, y + 1, r * 1.05, INK, { f: 'sans-serif' }); else text(g, q.red ? '✚' : String(q.i + 1), x, y + 1, r * 1.1, q.red ? '#fff' : INK, q.red ? { f: 'sans-serif' } : F); };
  const B = board(m, 700, 470, (g, tt) => {
    box(g, 5, 5, 690, 460, '#21443b', 7, 12); dots(g, 9, 9, 682, 452, '#28524778', 10, 1.8);
    for (const w of [13, 8]) for (const e of E) { const main = e.type !== 'lane'; if (w === 13 && !main) continue; g.strokeStyle = w === 13 ? '#17302a' : o.shut?.(e) ? '#d2342a88' : main ? '#c9d8cf' : '#5d7a6d'; g.lineWidth = main ? w : 3; g.beginPath(); e.pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](MX(p[0]), MZ(p[1]))); g.stroke(); }
    const L = live(); qi = clamp(qi, 0, Math.max(0, L.length - 1)); const cur = L[qi], who = R[ri];
    // the choice you are about to make
    if (cur && !who.job) { const [p1, p2] = plan(who, cur); g.setLineDash([7, 7]); g.lineWidth = 5; g.strokeStyle = who.c; g.beginPath(); g.moveTo(MX(who.x), MZ(who.z)); p1.forEach(p => g.lineTo(MX(p[0]), MZ(p[1]))); g.stroke(); g.strokeStyle = GOLD; g.beginPath(); g.moveTo(MX(SPOTS[cur.a][1]), MZ(SPOTS[cur.a][2])); p2.forEach(p => g.lineTo(MX(p[0]), MZ(p[1]))); g.stroke(); g.setLineDash([]); }
    for (const q of Q) if (q.st === 1 || q.st === 2) { const a = SPOTS[q.a], b = SPOTS[q.b], on = q === cur; if (q.st === 1) { icon(g, q, MX(a[1]), MZ(a[2]), on ? 17 + Math.sin(tt * 7) * 2 : 13); const f = clamp(q.left / q.wait); g.strokeStyle = f < .25 ? RED : f < .5 ? SAF : '#43c06d'; g.lineWidth = 5; g.beginPath(); g.arc(MX(a[1]), MZ(a[2]), on ? 22 : 17, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); g.stroke(); } if (on || q.st === 2) { const X = MX(b[1]), Y = MZ(b[2]); g.beginPath(); g.moveTo(X, Y - 4); g.lineTo(X, Y - 26); g.lineTo(X + 18, Y - 19); g.lineTo(X, Y - 12); g.fillStyle = q.st === 2 ? q.r.c : GOLD; g.fill(); g.lineWidth = 3.5; g.strokeStyle = INK; g.stroke(); } }
    for (const r of R) { const X = MX(r.x), Y = MZ(r.z); if (r === who) { g.strokeStyle = GOLD; g.lineWidth = 4; g.beginPath(); g.arc(X, Y, 17 + Math.sin(tt * 6) * 1.5, 0, 7); g.stroke(); } disc(g, X, Y, 11, r.c, 4); text(g, r.n[0] === 'T' ? 'TT' : r.n[0], X, Y + 1, 13, '#fff', F); if (r.got) disc(g, X + 9, Y - 9, 5.5, GOLD, 3); }
    for (const s of ['clinic', 'gaon', 'mall', 'hub', 'garage', 'one']) { const q = SPOTS[s]; text(g, q[0], MX(q[1]), MZ(q[2]) + 26, 11.5, '#e6f0ea', { ...F, line: 4, lc: '#17302a' }); }
    // the list
    text(g, o.title || 'TODAY', 456, 34, 20, PAPER, { a: 'left', line: 6 }); text(g, `${ok}/${o.need}`, 680, 34, 24, ok >= o.need ? '#7dffa8' : GOLD, { a: 'right', line: 6 }); for (let i = 0; i <= (o.slack ?? 2); i++) disc(g, 618 - i * 16, 34, 6, i < bad ? RED : '#17302a', 3);
    L.slice(0, 5).forEach((q, i) => { const y = 60 + i * 60, on = i === qi, f = clamp(q.left / q.wait); box(g, 452, y, 232, 53, on ? '#ffd23f' : PAPER, on ? 6 : 4, 6); icon(g, q, 476, y + 27, 15); text(g, q.what, 499, y + 17, 15, INK, { a: 'left', ...F }); text(g, `${SPOTS[q.a][0]} to ${SPOTS[q.b][0]}`, 499, y + 34, 11.5, '#4a3f55', { a: 'left', ...F }); box(g, 499, y + 42, 176, 6, '#c9bfa9', 0, 3); box(g, 499, y + 42, 176 * f, 6, f < .25 ? RED : f < .5 ? SAF : '#43c06d', 0, 3); });
    if (!L.length) text(g, Q.some(q => !q.st) ? 'The telephone is thinking…' : 'That is all of them', 568, 180, 16, '#a9c9b9', F);
    // and who is standing about
    R.forEach((r, i) => { const w = 232 / R.length, x = 452 + i * w, on = i === ri; box(g, x + 1, 366, w - 4, 62, r.job ? '#3b5b50' : on ? '#ffd23f' : PAPER, on ? 6 : 3, 6); disc(g, x + w / 2 - 1, 386, 12, r.c, 3); text(g, r.n[0] === 'T' ? 'TT' : r.n[0], x + w / 2 - 1, 387, 13, '#fff', F); text(g, r.job ? 'riding' : 'free', x + w / 2 - 1, 412, 11, r.job ? '#a9c9b9' : INK, F); });
    text(g, `${who.n}. ${who.d}`, 568, 446, 14.5, PAPER, F); if (mt > 0) text(g, msg, 232, 453, 19, mc, { line: 6 });
  }, { u: 64 });
  m.board = { kind: 'dispatch', R, Q, get ri() { return ri; }, get qi() { return qi; }, live, cost: (r, q) => len(r, path(r, SPOTS[q.a])) / r.v };
  const lose = (q, s) => { q.st = 9; bad++; S.no(); emit('buzz', 160); say(s, '#ff7a6b', 3); if (bad > (o.slack ?? 2)) m.fail(o.why || 'Too many people are still waiting. They have started ringing the robots again'); };
  const u = m.tick(dt => {
    if (G.cut) return; t += dt; mt -= dt; hud.extra = pr;
    for (const q of Q) { if (!q.st && t >= q.t) { q.st = 1; S.ring?.(); S.ui(); emit('buzz', q.red ? 120 : 30); if (q.red) say('RED ONE! ' + q.what + '!', '#ff7a6b', 2.2); } if (q.st === 1 && (q.left -= dt) <= 0) lose(q, `${q.what}: too late`); }
    if (Math.abs(I.mx) > .5) { if ((rx -= dt) <= 0) { ri = (ri + (I.mx > 0 ? 1 : R.length - 1)) % R.length; rx = .24; S.ui(); } } else rx = 0;
    const L = live(); if (Math.abs(I.my) > .5) { if ((ry -= dt) <= 0 && L.length) { qi = (qi + (I.my > 0 ? L.length - 1 : 1)) % L.length; ry = .24; S.ui(); } } else ry = 0;
    if (I.act) { I.act = false; const q = L[qi], r = R[ri]; if (!q) S.no(); else if (r.job) { S.no(); say(`${r.n.split(',')[0]} is already on the road`, '#ffffff', 1.6); } else if (q.need && NEED[q.need][1] !== r.id) { S.no(); say({ egg: 'Eggs? With THEM? Send Gopal', heavy: 'That needs two backs. The Twins', gate: 'They will not open that gate. Kamala' }[q.need], '#ff7a6b', 2.4); } else { q.st = 2; q.r = r; r.job = q; r.got = 0; r.path = path(r, SPOTS[q.a]); S.whoosh(.15); S.clunk(); emit('buzz', 45); say(pick(['Go, go, go!', 'Mind the cow!', 'Helmet!', 'And EAT something!']), GOLD, 1.3); let j = 1; while (j < R.length && R[(ri + j) % R.length].job) j++; if (j < R.length) ri = (ri + j) % R.length; } }
    for (const r of R) { if (!r.job) continue; let d = speed * r.v * (o.pace || 1) * dt; while (d > 0 && r.path.length) { const p = r.path[0], l = hyp(p[0] - r.x, p[1] - r.z); if (l <= d) { r.x = p[0]; r.z = p[1]; r.path.shift(); d -= l; } else { r.x += (p[0] - r.x) / l * d; r.z += (p[1] - r.z) / l * d; d = 0; } } if (!r.path.length) { if (!r.got) { r.got = 1; r.path = path(r, SPOTS[r.job.b]); S.pick(); } else { r.job.st = 3; r.job = null; r.got = 0; ok++; S.win?.(); say(pick(['Delivered!', 'And a cup of tea!', 'She said thank you!', 'Exact change!']), '#7dffa8', 1.6); o.home?.(ok); } } }
  });
  void rr; void word; void TEAL;
  try { await m.until(() => Q.every(q => q.st > 2)); if (ok < o.need) m.fail(o.why || 'Not enough of them got there'); } finally { u(); B.close(); free(); hud.extra = null; m.board = null; }
  return { ok, bad };
}
