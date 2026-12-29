// How far you are, in plain words: one bar per chapter, and one for everything else there is to do.
import { G, money } from './state.js';
import { MISSIONS, ORDER, nextMain, startMission } from './story.js';
import { nextAt, points, kites, cards, count, daily, dayText, RANKS, rankOf } from './world.js';
import { RACES, RUNS } from './jobs.js';
import { TALES, taleOpen } from './tales.js';
import { SKY } from './more.js';
import { RAMPS } from './ramps.js';
import { REG } from './map.js';
import { HOT, counter as hotBoard } from './hot.js';
import { THIEF, wanted } from './thief.js';
import { live } from './marks.js';
import { stars, mmss } from './lib.js';
import { listMenu, closeMenu, toast, setGps, esc } from './hud.js';

export const CHAPTERS = [['Harbour Town', 'm'], ['Naya Nagar', 'n'], ['Kurinji Hills', 'h'], ['The Dark Island', 'i'], ['The Man on the Poster', 'p'], ['Long, Long, Short', 'q'], ['Rider 40,418', 'v'], ['Not One Single Lamp', 'd'], ['The Big Water', 'y'], ['Last Delivery', 'e']];
export const missionsOf = c => ORDER.filter(i => i[0] === CHAPTERS[c][1]);
const doneOf = (s, c) => missionsOf(c).filter(i => s?.done?.[i]).length;
// where the story stands: chapter, how many missions of it are behind you, and how many there are
export function story(s) {
  const all = CHAPTERS.map((n, c) => ({ c, n: c + 1, name: n[0], done: doneOf(s, c), of: missionsOf(c).length }));
  const over = c => !!s?.done?.[missionsOf(c).at(-1)]; let c = 0;
  while (c < CHAPTERS.length - 1 && over(c)) c++;
  return { ...all[c], all, over: over(CHAPTERS.length - 1) && all.every(a => a.done === a.of), started: a => a === 0 || over(a - 1) };
}
export const chapterLine = s => { const q = story(s); return q.over ? `Chapters 1 to ${CHAPTERS.length} finished` : `Chapter ${q.n}: ${q.done} of ${q.of} missions`; };

const sum = (L, f) => L.reduce((a, x) => a + f(x), 0), got = (s, k) => Object.keys(s.got || {}).filter(q => q[0] === k && q !== 'k').length;
const MED = [...RACES, ...RUNS, ...SKY], sq = (s, L) => sum(L, r => s.done[r.id + 'm'] || 0);
export function progress(s) {
  if (!s) return { pct: 0 };
  const st = ORDER.filter(i => s.done[i]).length / Math.max(1, ORDER.length), t = TALES.filter(i => s.done[i.id]).length / Math.max(1, TALES.length), x = [...HOT, ...THIEF].filter(h => s.done[h.id]).length / (HOT.length + THIEF.length);
  const md = sq(s, MED) / (MED.length * 3), f = (Math.min(45, got(s, 'k')) / 45 + Math.min(32, got(s, 'c')) / 32) / 2, j = Math.min(1, Object.keys(s.done).filter(k => k.startsWith('j-')).length / 18), u = Math.min(1, sum(Object.values(s.up || {}), a => a) / 10), r = Math.min(1, rankOf(s.rep) / 5);
  return { pct: Math.round((st * .36 + t * .18 + x * .1 + md * .12 + f * .12 + j * .05 + u * .03 + r * .04) * 100) };
}

const at = id => { const p = points.find(q => q.id === id), q = p ? p.at ? p.at() : p : {}; return { x: q.x, z: q.z }; };
const show = (p, name) => () => { if (p.x === undefined) return; G.way = { x: p.x, z: p.z }; setGps(G.way); closeMenu(); toast('Follow the line on the small map: ' + name, 'gold', 3.4); };
const again = (id, back) => () => listMenu({ title: 'Play it again?', html: `<p>“${esc(MISSIONS[id].title)}” pays a quarter the second time. Your progress stays as it is.</p>`, items: [{ t: 'Yes, play it', f: () => { closeMenu(); startMission(id, 0, { jump: true }); } }, { t: 'No, go back', f: back }], back });
const page = (title, html, items, back) => listMenu({ title, html, items: [...items, { t: 'Back', f: back }], back });
const nextOne = () => { const n = nextMain(); if (!n) return null; const d = MISSIONS[n], g = nextAt(); return { id: n, t: d.title, sub: d.sub, x: g.x, z: g.z }; };
const n2 = (a, b) => ({ v: a / Math.max(1, b), s: `${a} of ${b}` });

function chapterPage(c, back) {
  const s = G.s, me = () => chapterPage(c, back), L = missionsOf(c), n = nextMain(), d = doneOf(s, c);
  page(`Chapter ${c + 1}: ${CHAPTERS[c][0]}`, `<p>${d} of ${L.length} missions done${d < L.length ? `, ${L.length - d} to go` : ''}.</p>`, L.map((id, i) => {
    const m = MISSIONS[id];
    if (s.done[id]) return { t: `✓ ${i + 1}. ${m.title}`, sub: 'Done. Play again', f: again(id, me) };
    if (id === n) { const q = nextOne(); return { t: `▶ ${i + 1}. ${m.title}`, sub: G.mission?.d.id === id ? 'You are on this one now' : 'Next. Show me the way', f: G.mission?.d.id === id ? closeMenu : show(q, m.title) }; }
    return { t: `${i + 1}. Not yet`, sub: '', dim: 1 };
  }), back);
}
function talesPage(back) {
  const s = G.s, me = () => talesPage(back), open = TALES.filter(taleOpen), fin = TALES.filter(t => s.done[t.id]), later = TALES.length - open.length - fin.length;
  const done = k => page('Finished side stories', '', [...fin.slice(k, k + 16).map(t => ({ t: '✓ ' + t.title, sub: 'Play again', f: again(t.id, me) })), ...(fin.length > k + 16 ? [{ t: 'More of them', sub: `${fin.length - k - 16} more`, f: () => done(k + 16) }] : [])], k ? () => done(k - 16) : me);
  page('Side stories', `<p>${fin.length} of ${TALES.length} finished. ${later ? `${later} more open up as the main story moves on.` : 'They are all open now.'}</p>`, [
    ...open.slice(0, 20).map(t => ({ t: t.title, sub: t.sub, f: show(at(t.id), t.title) })),
    ...(fin.length ? [{ t: `Finished ones (${fin.length})`, sub: 'Play one again', f: () => done(0) }] : []),
  ], back);
}
function medalPage(back) {
  const s = G.s, me = () => medalPage(back);
  const G3 = [['Street races', RACES, r => s.done[r.need || 'm1'], 'Beat the clock on Toofan'], ['Roof runs', RUNS, () => s.done.m4, 'On foot, over the roofs'], ['Kite courses', SKY, r => s.flags.kite && s.done[r.need], 'Glide through the rings']];
  page('Races, roofs and kites', '<p>Each one gives up to three stars, by time.</p>', G3.map(([t, L, ok, d]) => {
    const o = L.filter(ok), a = sq(s, L);
    return { t: `${t}: ${a} of ${L.length * 3} stars`, sub: o.length ? `${o.length} of ${L.length} open` : 'Opens later in the story', bar: a / (L.length * 3), dim: !o.length, f: () => page(t, `<p>${d}.</p>`, o.map(r => ({ t: r.t, sub: `${stars(s.done[r.id + 'm'] || 0)} ${s.best[r.id] ? mmss(s.best[r.id]) : 'Show me the way'}`, f: show(at(r.id), r.t) })), me) };
  }), back);
}
function findPage(back) {
  const s = G.s, RO = RAMPS.filter(r => (r.reg || 1) <= REG.open), jl = RO.filter(r => !s.done['j-' + r.id]), k = n2(count('k'), kites.length), c = n2(count('c'), cards.length), j = n2(RAMPS.length - RAMPS.filter(r => !s.done['j-' + r.id]).length, RAMPS.length), far = q => Math.hypot(q.x - G.P.x, q.z - G.P.z), near = jl.sort((a, b) => far(a) - far(b))[0];
  page('Things to find', '<p>Anywhere you go. Some are in places that open later.</p>', [
    { t: `Kites: ${k.s}`, sub: s.flags.kmap ? 'They are on your map' : 'On rooftops. Biju sells a map', bar: k.v, f: findMe },
    { t: `Old postcards: ${c.s}`, sub: 'Blown around the streets', bar: c.v, f: findMe },
    { t: `Stunt jumps: ${j.s}`, sub: near ? 'Nearest: ' + near.name : 'All done here', bar: j.v, f: near ? show(near, near.name) : findMe },
  ], back);
  function findMe() { toast('These turn up while you explore', '', 2.4); }
}
function workPage(back) {
  const s = G.s, o = [{ t: 'Udan courier shifts', sub: `${s.stats.drops} parcels delivered`, f: show(at('udan'), 'Udan Couriers') }];
  if (s.done.m2) o.push({ t: 'Biju’s auto', sub: s.best.fare ? `Best: ${s.best.fare} fares` : 'People with places to be', f: show(at('fare'), 'Biju’s auto') });
  if (s.done.n2) o.push({ t: 'JhatPat shifts', sub: s.best.zrush ? `Best: ${s.best.zrush} orders` : 'Zoya has a spare e-scooter', f: show(at('zoya'), 'JhatPat shifts') });
  if (s.done.h1) o.push({ t: 'Kurinji Post', sub: 'Letters, tea and milk', f: show(at('hpost'), 'Kurinji Post') });
  page('Work and money', `<p>You are ${esc(RANKS[rankOf(s.rep)][1])}. Shifts never run out, and pay more as people trust you.</p>`, o, back);
}
function todayPage(back) {
  page('Today’s extra jobs', '<p>Three new ones every day in the game.</p>', daily().t.map(t => ({ t: (t.ok ? '✓ ' : '') + dayText(t), sub: t.ok ? 'Done' : `${t.v < 10 ? +t.v.toFixed(1) : Math.floor(t.v)} of ${t.n} · ${money(t.pay)}`, bar: t.ok ? 1 : t.v / t.n, f: () => { } })), back);
}

export function progressMenu(back) {
  const s = G.s, me = () => progressMenu(back), q = story(s), nx = nextOne(), L = missionsOf(q.c), on = G.mission?.d;
  const dots = L.map((id, i) => `<i class="${s.done[id] ? 'ok' : id === nx?.id ? 'now' : ''}">${s.done[id] ? '✓' : i + 1}</i>`).join('');
  const html = `<div class="pgh"><b>${q.over ? `You have finished all ${CHAPTERS.length} chapters!` : `Chapter ${q.n}: ${q.name}`}</b><div class="dots">${dots}</div><span>${q.over ? 'More is on the way.' : `${q.done} of ${q.of} missions done, ${q.of - q.done} to go.`}</span></div>`;
  const fin = TALES.filter(t => s.done[t.id]).length, ready = TALES.filter(taleOpen).length, hot = HOT.filter(h => s.done[h.id]).length, th = THIEF.filter(h => s.done[h.id]).length, md = sq(s, MED), f = count('k') + count('c') + Object.keys(s.done).filter(k => k.startsWith('j-')).length, fo = kites.length + cards.length + RAMPS.length, dy = daily().t, dd = dy.filter(t => t.ok).length;
  const items = [];
  if (nx) items.push(on?.id === nx.id ? { t: `▶ Now: ${nx.t}`, sub: 'Keep playing', f: closeMenu } : { t: `▶ Next: ${nx.t}`, sub: 'Show me the way', f: show(nx, nx.t) });
  for (const a of q.all) items.push({ t: `Chapter ${a.n}: ${a.name}`, sub: q.started(a.c) ? `${a.done} of ${a.of} missions` : `Opens after Chapter ${a.n - 1}`, bar: a.done / a.of, dim: !q.started(a.c), f: () => chapterPage(a.c, me) });
  if (s.done.m1) items.push(
    { t: 'Side stories', sub: `${fin} of ${TALES.length} done${ready ? `, ${ready} waiting` : ''}`, bar: fin / TALES.length, f: () => talesPage(me) },
    { t: 'Hot Parcels', sub: s.done.m6 ? `Escapes. ${hot} of ${HOT.length} levels` : 'Opens after mission 6', bar: hot / HOT.length, dim: !s.done.m6, f: () => hotBoard(me) },
    { t: 'Stop, Thief!', sub: s.done.m3 ? `${th} of ${THIEF.length} caught` : 'Opens after mission 3', bar: th / THIEF.length, dim: !s.done.m3, f: () => wanted(me) },
    { t: 'Races, roofs and kites', sub: `${md} of ${MED.length * 3} stars`, bar: md / (MED.length * 3), f: () => medalPage(me) },
    { t: 'Things to find', sub: `${f} of ${fo} found`, bar: f / fo, f: () => findPage(me) },
    { t: 'Today’s extra jobs', sub: `${dd} of ${dy.length} done`, bar: dd / dy.length, f: () => todayPage(me) },
    { t: 'Work and money', sub: `${s.stats.drops} parcels delivered`, f: () => workPage(me) },
  );
  listMenu({ title: 'Your progress', name: 'progress', html, items: [...items, { t: 'Back', sub: `Everything together: ${progress(s).pct}%`, f: back }], back });
}
