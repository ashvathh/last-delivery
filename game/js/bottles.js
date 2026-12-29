// One thousand and ninety-six bottles, and what an old man wrote on the backs of them.
import { G, emit } from './state.js';
import { I } from './input.js';
import { hud } from './hud.js';
import { S } from './sfx.js';
import { clamp, damp } from './people.js';
import { P, noMap } from './kit.js';
import { board, box, disc, text, dots, INK, PAPER, GOLD } from './board.js';

const sin = Math.sin, PI = Math.PI, TX = 'Kalam, sans-serif';
const CAP = { o: '#f7842b', g: '#2f9e5b', b: '#2f6db5' }, NAME = { o: 'FEVER SYRUP', g: 'COUGH MIXTURE', b: 'FOR THE STOMACH' };
// wrap a line of handwriting
const lines = (g, s, w) => { const o = []; let l = ''; for (const q of s.split(' ')) { const k = l ? l + ' ' + q : q; if (g.measureText(k).width > w && l) { o.push(l); l = q; } else l = k; } if (l) o.push(l); return o; };
// L: [{ c: cap, y: year, d: date, note }], need: which are right. o: { need, title, ask, on(q, n) }
export async function bottles(m, L, o = {}) {
  const N = L.length, W = 8, ok = q => q.c === 'o' && q.y >= 2026, need = L.filter(ok).length, mp = noMap(m), free = () => { P().locked = false; hud.stick = ''; mp(); }, pr = ['x', 'Turn it round'], pt = ['x', 'Into the crate'], pb = ['b', 'Put it back']; m.un.push(free); P().locked = true; hud.stick = 'Look along the shelves';
  let at = 0, rx = 0, open = null, k = 0, got = 0, wrong = 0, msg = '', mt = 0, won = 0, cx = 0, cy = 0; const H = Math.ceil(N / W), X = i => 92 + i % W * 74, Y = i => 150 + (i / W | 0) * 104;
  const bottle = (g, q, x, y, s, lab) => { g.save(); g.translate(x, y); g.scale(s, s); box(g, -20, -48, 40, 66, '#8a4a22', 4, 8); g.fillStyle = 'rgba(255,220,170,.28)'; g.fillRect(-15, -42, 7, 54); box(g, -11, -62, 22, 15, '#8a4a22', 4, 2); box(g, -14, -76, 28, 17, CAP[q.c], 4, 4); if (lab) { box(g, -18, -34, 36, 36, PAPER, 2.5, 1); g.fillStyle = INK; g.fillRect(-12, -27, 24, 3); g.fillRect(-12, -20, 18, 3); g.fillRect(-12, -13, 21, 3); } g.restore(); };
  const B = board(m, 700, 460, (g, t, dt) => {
    box(g, 5, 5, 690, 450, '#4a3a2c', 7, 14); dots(g, 9, 9, 682, 442, '#54422f', 11, 2.4); text(g, o.title || 'THE SHELF', 24, 36, 26, GOLD, { a: 'left', line: 7 }); text(g, `In the crate: ${got} of ${need}`, 676, 36, 21, PAPER, { a: 'right', line: 6 });
    for (let r = 0; r < H; r++) { box(g, 40, 170 + r * 104, 620, 12, '#8a5a34', 4); }
    // the light of one small lamp
    cx = damp(cx, X(at), 9, dt); cy = damp(cy, Y(at) - 30, 9, dt);
    L.forEach((q, i) => { if (q.in) return; const x = X(i), y = Y(i), s = i === at && !open ? 1.12 : 1; if (open && i === at) return; g.globalAlpha = 1; bottle(g, q, x + (q.sh > 0 ? sin(q.sh * 50) * 4 : 0), y, s, 1); if (q.seen) { g.fillStyle = 'rgba(23,18,31,.45)'; g.beginPath(); g.arc(x + 14, y - 38, 6, 0, 7); g.fill(); } if (q.sh > 0) q.sh -= dt; });
    const gr = g.createRadialGradient(cx, cy, 40, cx, cy, 250); gr.addColorStop(0, 'rgba(20,12,30,0)'); gr.addColorStop(1, 'rgba(20,12,30,.62)'); g.save(); g.beginPath(); g.roundRect(9, 56, 682, 396, 10); g.clip(); g.fillStyle = gr; g.fillRect(9, 56, 682, 396); g.restore();
    if (!open && !won) { const p = sin(t * 7) * 2; g.strokeStyle = GOLD; g.lineWidth = 5; g.beginPath(); g.roundRect(X(at) - 29 - p, Y(at) - 88 - p, 58 + p * 2, 112 + p * 2, 10); g.stroke(); }
    if (open) { k = damp(k, 1, 9, dt); const q = open; g.fillStyle = `rgba(20,12,30,${.62 * k})`; g.beginPath(); g.roundRect(9, 9, 682, 442, 10); g.fill(); g.save(); g.translate(350, 238 + (1 - k) * 60); g.scale(.6 + .4 * k, .6 + .4 * k); bottle(g, q, -214, 34, 2.5, 0); box(g, -118, -130, 412, 74, PAPER, 5, 4); text(g, NAME[q.c], -100, -106, 25, q.c === 'o' ? '#c4531a' : q.c === 'g' ? '#1f7a3f' : '#23407a', { a: 'left' }); text(g, `Swamy’s Medicals. ${q.d} ${q.y}`, -100, -76, 20, INK, { a: 'left', f: TX, w: 700 }); g.save(); g.rotate(-.012); box(g, -118, -40, 412, 146, '#fff8e2', 5, 3); g.fillStyle = '#5b5168'; g.font = `400 23px ${TX}`; g.textAlign = 'left'; lines(g, q.note, 372).forEach((s, i) => g.fillText(s, -98, -8 + i * 29)); g.restore(); g.restore(); }
    if (mt > 0) { mt -= dt; text(g, msg, 350, 436, 21, '#ffb08a', { line: 7 }); } else if (!open) text(g, won ? 'THAT IS ALL OF THEM' : o.ask || 'Orange caps. This year’s only', 350, 436, 19, PAPER, { f: TX, w: 700, line: 5 });
  }, { u: 60 });
  m.board = { kind: 'bottles', L, W, ok, get at() { return at; }, get open() { return open; }, get won() { return won; } };
  const step = (a, b) => { for (let i = 1; i < N; i++) { const q = b ? at + b * W * i : at + a * i; if (q < 0 || q >= N || a && (q / W | 0) !== (at / W | 0)) return; if (!L[q].in) { at = q; S.ui(); return; } } };
  const u = m.tick(dt => {
    if (G.cut) return; if (won) { won += dt; hud.extra = hud.extra2 = null; return; }
    if (open) {
      hud.extra = pt; hud.extra2 = pb;
      if (I.act) { I.act = false; const q = open; open = null; k = 0; if (ok(q)) { q.in = 1; got++; S.clunk(); S.ok(); emit('buzz', 60); o.on?.(q, got); if (got >= need) { won = .01; S.win(); } else if (L[at].in) { const i = L.findIndex((e, j) => !e.in && j > at); at = i < 0 ? L.findIndex(e => !e.in) : i; } } else { wrong++; q.sh = .5; S.no(); msg = q.c !== 'o' ? 'That one is not for fever' : 'That one is too old'; mt = 2.2; } }
      else if (I.press.has('b')) { open = null; k = 0; S.page(); } return;
    }
    hud.extra = pr; hud.extra2 = null; const v = Math.abs(I.mx) > Math.abs(I.my) ? [Math.sign(I.mx), 0] : [0, -Math.sign(I.my)], mg = Math.max(Math.abs(I.mx), Math.abs(I.my)); if (mg > .5) { if (rx <= 0) { step(...v); rx = .2; } rx -= dt; } else rx = 0;
    if (I.act) { I.act = false; open = L[at]; open.seen = 1; k = 0; S.page(); emit('buzz', 20); o.read?.(open); }
  });
  void clamp; void disc; void PI;
  try { await m.until(() => won > 1.5); } finally { u(); B.close(); free(); hud.extra = hud.extra2 = null; m.board = null; }
  return { wrong };
}
