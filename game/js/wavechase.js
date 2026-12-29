// The sea coming back, and a scooter in front of it. You can only see it in the mirror, which is worse.
import { G, emit, rr, pick } from './state.js';
import { hud, toast, word } from './hud.js';
import { S } from './sfx.js';
import { clamp, lerp, damp } from './people.js';
import { P, hyp } from './kit.js';
import { board, INK } from './board.js';
import { Wave, smash } from './flood.js';

const sin = Math.sin, PI = Math.PI;
// Toofan’s left mirror
export function mirror(m, gap, o = {}) {
  return board(m, 300, 190, (g, t) => {
    const d = Math.max(1, gap()), k = clamp(26 / (d + 7), .1, 3.2), sh = clamp(1 - d / 60) * 5, ox = sin(t * 31) * sh, oy = sin(t * 27 + 1) * sh, hz = 92 + oy * .4;
    g.save(); g.beginPath(); g.roundRect(14, 14, 272, 158, 58); g.fillStyle = INK; g.fill(); g.beginPath(); g.roundRect(22, 22, 256, 142, 50); g.clip();
    g.fillStyle = '#b79aa8'; g.fillRect(0, 0, 300, 190); g.fillStyle = '#d9bfae'; g.fillRect(0, hz - 24, 300, 40); g.fillStyle = '#8d7d5c'; g.fillRect(0, hz, 300, 120);
    // the road going away
    g.fillStyle = '#6d6880'; g.beginPath(); g.moveTo(146, hz); g.lineTo(154, hz); g.lineTo(220 + ox, 190); g.lineTo(80 + ox, 190); g.fill();
    const top = hz - 34 * k + oy, crest = x => top + sin(x * .05 + t * 3) * 3 * k + sin(x * .13 - t * 4) * 1.6 * k; const band = (f0, f1, c) => { g.fillStyle = c; g.beginPath(); for (let x = 0; x <= 300; x += 10) g.lineTo(x, lerp(crest(x), hz + 8 * k, f0)); for (let x = 300; x >= 0; x -= 10) g.lineTo(x, lerp(crest(x), hz + 8 * k, f1)); g.closePath(); g.fill(); };
    band(0, 1, '#1b7f8c'); band(.18, .55, '#2aa0a6'); band(0, .2, '#f4fdff'); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= 300; x += 10) g.lineTo(x, crest(x)); g.stroke();
    g.fillStyle = '#ffffff'; for (let i = 0; i < 14; i++) { const x = (i * 47 + t * 60) % 320 - 10, y = crest(x) - ((t * 40 + i * 13) % 26) * k * .5; g.beginPath(); g.arc(x, y, 1.6 + k * 1.6, 0, 7); g.fill(); }
    o.over?.(g, t, d); g.strokeStyle = '#ffffff66'; g.lineWidth = 9; g.beginPath(); g.moveTo(52, 60); g.lineTo(84, 28); g.stroke(); g.restore(); g.strokeStyle = '#cfd6de'; g.lineWidth = 6; g.beginPath(); g.roundRect(20, 20, 260, 146, 52); g.stroke();
  }, { at: 'topr', u: 27, bare: 1 });
}
// o: { from, end (z where it is over), v0, line(k) }
export async function outWave(m, o) {
  const w = m.wave || (m.wave = new Wave(m, { z: o.from })); const zE = o.end, L = o.from - zE; let gap = 60, best = 60, said = 0, roar = 0; w.calm = 0; w.z = Math.max(w.z, P().z + (o.gap || 52));
  const mr = mirror(m, () => gap), easy = Math.min(4, m.fails) * 5; m.goal('RIDE!'); m.board = { kind: 'wave', get gap() { return gap; }, end: zE };
  const u = m.tick(dt => {
    if (G.cut) return; const p = P(), left = clamp((p.z - zE) / L), want = lerp(9, 40, left) + easy, d = w.z - p.z; const v = clamp(15.2 - easy * .15 + (d - want) * .42, o.v0 ?? 11.5, 26); w.z -= v * dt; gap = Math.max(0, w.z - p.z - 2.4); best = Math.min(best, gap);
    G.cam.add(clamp(1 - gap / 50) * dt * 1.4); roar -= dt; if (roar < 0) { roar = .8; S.rumble(.25 + clamp(1 - gap / 45) * .6); emit('buzz', gap < 20 ? 120 : 40); }
    const c = p.car; if (c && Math.random() < dt * clamp(1 - gap / 34) * 30) G.fx.splash(p.x + rr(-5, 5), p.y + rr(0, 3), p.z + rr(1, 6), rr(.6, 1.5));
    if (gap < 22 && said < 1) { said = 1; word('RRRROOOAAAR', p.x + rr(-6, 6), p.y + 5, p.z + 8, '#8fd6ea', 1.4); }
    if (gap <= 0) { smash(p.x, p.z, 14, p.y + 1, { word: pick(['SPLOOOSH!', 'GLUB!']), s: 2 }); m.fail('The sea picked you up, looked at you, and put you down again'); }
    if (hud.duck !== undefined) o.each?.(gap, left);
  });
  try { await m.until(() => P().z < zE); } finally { u(); mr.close(); m.board = null; }
  return { w, best };
}
void hyp; void toast; void damp; void PI;
