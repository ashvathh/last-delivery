// The list of everything there is to do, and how much of it is done.
import { G, on } from './state.js';
import { MISSIONS, nextMain } from './story.js';
import { nextAt, points, kmax, cmax, count, RANKS, rankOf, initTea } from './world.js';
import { RACES, RUNS } from './jobs.js';
import { TALES, taleOpen } from './tales.js';
import { SKY } from './more.js';
import { HOT } from './hot.js';
import { THIEF } from './thief.js';
import { REG } from './map.js';
import { RAMPS } from './ramps.js';
import { live } from './marks.js';
import { stars, mmss } from './lib.js';
const at = id => { const p = points.find(q => q.id === id); return p ? p.at ? p.at() : p : {}; };
export function jobsList() {
  const s = G.s, o = []; if (!s) return o; const n = nextMain(); if (n) { const d = MISSIONS[n], g = nextAt() || live.udan; o.push({ id: n, t: 'Story: ' + d.title, sub: d.sub, x: g.x, z: g.z }); } else o.push({ id: 'end', t: 'The story is finished', sub: 'Everything else in town is still open', dim: 1 }); if (!s.done.m1) return o;
  o.push({ id: 'shift', t: 'Udan courier shifts', sub: `${RANKS[rankOf(s.rep)][1]} · ${s.stats.drops} delivered`, ...xz(at('udan')) }); if (s.done.m2) o.push({ id: 'fare', t: 'Biju’s auto', sub: s.best.fare ? `Best: ${s.best.fare} fares` : 'People with places to be', ...xz(at('fare')) }); if (s.done.n2) o.push({ id: 'zoya', t: 'JhatPat shifts', sub: s.best.zrush ? `Best: ${s.best.zrush} orders` : 'Zoya has a spare e-scooter', ...xz(at('zoya')) }); if (s.done.h1) o.push({ id: 'hpost', t: 'Kurinji Post', sub: 'Letters, tea and forty litres of milk', ...xz(at('hpost')) });
  for (const t of TALES) if (taleOpen(t)) o.push({ id: t.id, t: 'Side story: ' + t.title, sub: t.sub, ...xz(at(t.id)) });
  for (const r of RACES) if (s.done[r.need || 'm1']) o.push({ id: r.id, t: 'Race: ' + r.t, sub: `${stars(s.done[r.id + 'm'] || 0)} ${s.best[r.id] ? mmss(s.best[r.id]) : r.d}`, ...xz(at(r.id)) });
  if (s.done.m4) for (const r of RUNS) o.push({ id: r.id, t: 'Roofs: ' + r.t, sub: `${stars(s.done[r.id + 'm'] || 0)} ${s.best[r.id] ? mmss(s.best[r.id]) : 'Over the roofs'}`, ...xz(at(r.id)) });
  for (const r of SKY) if (s.flags.kite && s.done[r.need]) o.push({ id: r.id, t: 'Kite: ' + r.t, sub: `${stars(s.done[r.id + 'm'] || 0)} ${s.best[r.id] ? mmss(s.best[r.id]) : r.d}`, ...xz(at(r.id)) });
  const RO = RAMPS.filter(r => (r.reg || 1) <= REG.open), jl = RO.filter(r => !s.done['j-' + r.id]); if (jl.length) { const q = jl.sort((a, b) => Math.hypot(a.x - G.P.x, a.z - G.P.z) - Math.hypot(b.x - G.P.x, b.z - G.P.z))[0]; o.push({ id: 'jump', t: `Stunt jumps ${RO.length - jl.length} of ${RO.length}`, sub: 'Nearest: ' + q.name, x: q.x, z: q.z }); }
  o.push({ id: 'kites', t: `Kites ${count('k')} of ${kmax()}`, sub: s.flags.kmap ? 'On your map' : 'Stuck on rooftops. Biju sells a map', dim: 1 }, { id: 'cards', t: `Postcards ${count('c')} of ${cmax()}`, sub: REG.open > 1 ? 'And the letters he never posted' : 'Old letters, blown around the town', dim: 1 });
  if (s.done.m3) { const k = THIEF.filter(h => s.done[h.id]).length; if (k < THIEF.length) o.splice(1, 0, { id: 'wanted', t: `Stop, Thief! ${k + 1} of ${THIEF.length}`, sub: THIEF[k].t, ...xz(at('wanted')) }); }
  if (s.done.m6) { const k = HOT.filter(h => s.done[h.id]).length; if (k < HOT.length) o.splice(1, 0, { id: 'hot', t: `Hot Parcels: level ${k + 1} of ${HOT.length}`, sub: HOT[k].t, ...xz(at('hot')) }); }
  return o;
}
const xz = p => ({ x: p.x, z: p.z });
export { progress } from './progress.js';
on('enter-game', () => { if (!initTea.done) { initTea.done = 1; initTea(); } });
