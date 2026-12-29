// A noticeboard with numbered levels, each a little harder than the one before
import { G } from './state.js';
import { startMission } from './story.js';
import { toast, listMenu, closeMenu } from './hud.js';
import { stars, mmss } from './lib.js';

// L: [{ id, n, t, d, need, where }]   o: { title, say, groups: [[name, from, to]], later }
export function ladder(L, o) {
  const cleared = () => { let n = 0; while (n < L.length && G.s.done[L[n].id]) n++; return n; };
  const row = h => ({ t: `${h.n}. ${h.t}`, sub: G.s.done[h.need] ? h.n > cleared() + 1 ? 'Finish the one before' : `${stars(G.s.done[h.id + 'm'] || 0)} ${G.s.best[h.id] ? mmss(G.s.best[h.id]) : 'New'}` : h.where, dim: !G.s.done[h.need] || h.n > cleared() + 1, f: () => { closeMenu(); startMission(h.id, 0, { jump: true }); } });
  const board = back => {
    const out = back || closeMenu, home = () => board(back), c = cleared(), h = L[Math.min(c, L.length - 1)];
    listMenu({
      title: o.title, name: 'counter', html: `<p>“${o.say}” ${c < L.length ? `Level ${c + 1} of ${L.length} is next.` : `All ${L.length} levels done.`}</p>`,
      items: [{ ...row(h), t: `Level ${h.n}: ${h.t}` }, ...o.groups.map(([t, a, b]) => ({ t, sub: `Levels ${a + 1} to ${b}`, bar: L.slice(a, b).filter(q => G.s.done[q.id]).length / (b - a), f: () => listMenu({ title: `${t}: levels ${a + 1} to ${b}`, items: [...L.slice(a, b).map(row), { t: 'Back', f: home }], back: home }) })), { t: back ? 'Back' : 'Not now', f: out }], back: out,
    });
  };
  const offer = i => { // straight after a level: the next one, if you want it
    const h = L[i + 1];
    if (!h || h.n !== cleared() + 1) return;
    if (!G.s.done[h.need]) return toast(o.later, 'gold', 4);
    listMenu({ title: `Level ${i + 1} done!`, name: 'counter', html: `<p>The next one is already waiting: “${h.d}”</p>`, items: [{ t: `Level ${h.n}: ${h.t}`, f: row(h).f }, { t: 'That is enough running', f: closeMenu }], back: closeMenu });
  };
  const after = i => setTimeout(() => { if (!G.mission && !G.menu && !G.cut && G.mode === 'play') offer(i); }, 3400);
  return { board, after, cleared };
}
