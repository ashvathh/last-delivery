// A very polite man, a pencil, and three words that he cannot find because all the others are standing in front of them.
import { G, emit } from './state.js';
import { I } from './input.js';
import { hud } from './hud.js';
import { S } from './sfx.js';
import { P, noMap } from './kit.js';
import { board, box, text, dots, INK, PAPER, GOLD, RED } from './board.js';

const sin = Math.sin, PI = Math.PI, HAND = 'Kalam, sans-serif';
const clean = w => w.toLowerCase().replace(/[^a-z’']/g, '');
// L: { words: 'One regrets…', want: 'I am sorry', wrong: [[/pattern/, 'what he says to that']] }. o: { title, say(text, ok), hint }
export async function strike(m, L, o = {}) {
  const W = L.words.split(' ').map(t => ({ t, off: 0, k: 0 })), want = L.want.split(' ').map(clean).join(' '), mp = noMap(m), free = () => { P().locked = false; hud.stick = ''; mp(); }, px = ['x', 'Cross it out'], pz = ['x', 'Put it back'], pa = ['a', 'Let him say it']; m.un.push(free); P().locked = true; hud.stick = 'Move along the words';
  let at = 0, rx = 0, won = 0, tries = 0, sh = 0, hint = 0, lay = null; const left = () => W.filter(w => !w.off), said = () => left().map(w => clean(w.t)).filter(Boolean).join(' ');
  // which words to keep: the first way of finding them in order
  const keep = (() => { const q = want.split(' '), r = new Set(); let j = 0; if (L.keep) return new Set(L.keep); W.forEach((w, i) => { if (j < q.length && clean(w.t) === q[j]) { r.add(i); j++; } }); return r; })();
  const place = g => { const Z = L.size || 31; g.font = `700 ${Z}px ${HAND}`; let x = L.x || 62, y = L.y || 128; lay = W.map(w => { const wd = g.measureText(w.t).width; if (x + wd > 640) { x = 62; y += 54; } const q = { x, y, w: wd }; x += wd + 14; return q; }); };
  const B = board(m, 700, 450, (g, t, dt) => {
    if (!lay) place(g); box(g, 5, 5, 690, 440, '#6f8f86', 7, 14); dots(g, 9, 9, 682, 432, '#7b9b91', 11, 2.4); const jx = sh > 0 ? sin(sh * 60) * 5 : 0; sh -= dt; g.save(); g.translate(jx, 0); g.rotate(-.006); box(g, 34, 58, 632, 268, '#fff8e2', 5, 3); g.strokeStyle = '#cfe0ea'; g.lineWidth = 2; for (let y = 96; y < 320; y += 27) { g.beginPath(); g.moveTo(38, y); g.lineTo(662, y); g.stroke(); }
    W.forEach((w, i) => { const q = lay[i]; w.k += ((w.off ? 1 : 0) - w.k) * Math.min(1, dt * 12); if (i === at && !won) { const p = sin(t * 7) * 1.5; g.fillStyle = w.off ? '#f1d9cf' : '#ffe9a8'; g.beginPath(); g.roundRect(q.x - 6 - p, q.y - 25 - p - ((L.size || 31) - 31) * .72, q.w + 12 + p * 2, 36 + p * 2 + ((L.size || 31) - 31) * 1.05, 8); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); } if (hint && keep.has(i) && !w.off) { g.fillStyle = 'rgba(47,158,91,.22)'; g.fillRect(q.x - 3, q.y - 22, q.w + 6, 31); } g.globalAlpha = 1 - w.k * .62; text(g, w.t, q.x, q.y - 5 - ((L.size || 31) - 31) * .22, L.size || 31, won && !w.off ? '#1f7a3f' : INK, { a: 'left', f: HAND, w: 700 }); g.globalAlpha = 1; if (w.k > .02) { g.strokeStyle = RED; g.lineWidth = 5; g.beginPath(); g.moveTo(q.x - 5, q.y - 4 - ((L.size || 31) - 31) * .15 + sin(i * 3) * 3); g.lineTo(q.x - 5 + (q.w + 10) * w.k, q.y - 8 - ((L.size || 31) - 31) * .4 + sin(i * 5) * 4); g.stroke(); } }); g.restore();
    text(g, o.title || 'WHAT HE MEANS TO SAY', 350, 34, 26, GOLD, { line: 7 });
    const s = left().map(w => w.t).join(' '), n = left().length; box(g, 34, 344, 632, 74, won ? '#d8f0df' : PAPER, 5, 12); g.font = `700 ${n > 14 ? 19 : n > 7 ? 24 : 34}px ${HAND}`; g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; if (!n) g.fillText('“…”', 350, 383); else if (n > 14) { const h = Math.ceil(n / 2), a = left().map(w => w.t); g.fillText('“' + a.slice(0, h).join(' '), 350, 368, 600); g.fillText(a.slice(h).join(' ') + '”', 350, 396, 600); } else g.fillText(`“${s}”`, 350, 383, 600);
  }, { u: 60 });
  m.board = { kind: 'strike', W, keep, get at() { return at; }, get won() { return won; }, get busy() { return busy; } }; let busy = false;
  const line = d => { const c = lay[at]; let b = -1, bd = 1e9; lay.forEach((q, i) => { if (Math.sign(q.y - c.y) !== d) return; const e = Math.abs(q.y - c.y) * 4 + Math.abs(q.x + q.w / 2 - c.x - c.w / 2); if (e < bd) { bd = e; b = i; } }); if (b >= 0) { at = b; S.ui(); } };
  const u = m.tick(dt => {
    if (G.cut) return; if (won) { won += dt; hud.extra = hud.extra2 = null; return; } hud.extra = busy ? null : W[at].off ? pz : px; hud.extra2 = busy ? null : pa; if (busy) { I.act = false; return; }
    const h = Math.abs(I.mx) > Math.abs(I.my), v = h ? I.mx : -I.my; if (Math.abs(v) > .5 && lay) { if (rx <= 0) { if (h) { at = (at + Math.sign(v) + W.length) % W.length; S.ui(); } else line(Math.sign(v)); rx = .19; } rx -= dt; } else rx = 0;
    if (I.act) { I.act = false; const w = W[at]; w.off ^= 1; if (w.off) S.page(); else S.ui(); emit('buzz', 20); }
    if (I.press.has('a')) {
      const s = said(); if (s === want) { won = .01; S.win(); emit('buzz', 200); return; }
      tries++; sh = .4; S.no(); if (tries >= 3) hint = 1; const f = L.wrong?.find(q => q[0].test(s)), t = left().map(w => w.t).join(' '); busy = true;
      (async () => { try { await o.say?.(t ? t + '…' : '…', f ? f[1] : s.split(' ').length > 7 ? 'Shorter, sir.' : 'Nearly, sir. It is still wearing its coat.'); } catch { } busy = false; })();
    }
  });
  void PI;
  try { await m.until(() => won > 1.5); } finally { u(); B.close(); free(); hud.extra = hud.extra2 = null; m.board = null; }
  return { tries };
}
