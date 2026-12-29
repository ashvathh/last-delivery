// A drawing held up in front of the game while the game goes on behind it: locks, dials, sheet music.
import { G, emit } from './state.js';
import { I } from './input.js';
import { hud } from './hud.js';
import { S } from './sfx.js';
import { clamp, lerp, damp } from './people.js';

const $ = i => document.getElementById(i), PI = Math.PI, sin = Math.sin, cos = Math.cos;
export const INK = '#17121f', PAPER = '#f3e6c8', SAF = '#f7a516', RED = '#d2342a', TEAL = '#14a39a', GOLD = '#ffd23f';

// one canvas, w x h units, drawn every frame. at: 'mid' | 'low' | 'side'
export function board(m, w, h, draw, o = {}) {
  const e = document.createElement('div'), c = document.createElement('canvas'), k = 2;
  e.className = 'board ' + (o.at || 'mid') + (o.bare ? ' bare' : '');
  c.width = w * k;
  c.height = h * k;
  c.style.aspectRatio = `${w}/${h}`;
  c.style.width = `min(calc(var(--u)*${o.u || 56}), 88vw)`;
  e.append(c);
  $('hud').append(e);
  if (o.at === 'low') $('hud').classList.add('blow');
  const g = c.getContext('2d');
  let t = 0, dead = false;
  const u = m.tick(dt => { t += dt; if (dead) return; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = g.lineCap = 'round'; draw(g, t, dt); });
  const close = () => { if (dead) return; dead = true; u(); e.remove(); if (o.at === 'low' && !document.querySelector('#hud .board.low')) $('hud').classList.remove('blow'); };
  m.un.push(close);
  return { close, g, e, c };
}
export const box = (g, x, y, w, h, fill, lw = 4, r = 0) => { g.beginPath(); r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } };
export const disc = (g, x, y, r, fill, lw = 4) => { g.beginPath(); g.arc(x, y, r, 0, PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } };
export const text = (g, s, x, y, size, col = INK, o = {}) => { g.font = `${o.w || 400} ${size}px ${o.f || 'Modak, "Baloo 2", sans-serif'}`; g.textAlign = o.a || 'center'; g.textBaseline = o.b || 'middle'; if (o.line) { g.strokeStyle = o.lc || INK; g.lineWidth = o.line; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
export const dots = (g, x, y, w, h, col, s = 9, r = 1.9) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = col; for (let j = 0, q = y; q < y + h + s; q += s * .5, j++) for (let p = x + (j % 2 ? s / 2 : 0); p < x + w + s; p += s) { g.beginPath(); g.arc(p, q, r, 0, 7); g.fill(); } g.restore(); };
const hold = (m, stick, f) => { const p = G.P, was = p.locked; p.locked = true; hud.stick = stick; const off = () => { p.locked = was && G.cut; hud.stick = ''; }; m.un.push(off); return () => { const i = m.un.indexOf(off); if (i >= 0) m.un.splice(i, 1); off(); f?.(); }; };

// ---- Picking a lock. Only one pin at a time really pushes back: find it by feel, lift it till it clicks, set it.
export async function pick(m, o = {}) {
  const n = o.pins ?? 4, W = 640, H = 330, st = o.state?.L ? o.state : Object.assign(o.state || {}, { L: Array.from({ length: n }, () => ({ want: .3 + Math.random() * .5, up: 0, set: 0 })), order: [...Array(n).keys()].sort(() => Math.random() - .5), step: 0 }), L = st.L, order = st.order, tol = o.tol ?? .1;
  let at = 0, x = 0, sx = 0, step = st.step, away = false, noise = 0, turn = 0, slip = 0, done = false, was = 0, said = 0;
  const bind = () => order[step], X0 = 176, GAP = (W - X0 - 84) / n, near = () => { const p = L[at]; return at === bind() && !p.set ? clamp(1 - Math.abs(p.up - p.want) / (tol * 2.4)) : 0; };
  const free = hold(m, 'Left and right: find the stiff pin. Up: lift it'), pr = ['x', 'Set the pin'];
  hud.extra = pr;
  const mt = o.quiet === false ? null : m.meter('noise', 'Noise');
  const B = board(m, W, H, (g, t) => {
    box(g, 6, 6, W - 12, H - 12, '#c9973f', 7, 14);
    dots(g, 10, 10, W - 20, H - 20, '#b5832e', 10, 2);
    text(g, o.title || 'THE LOCK', 24, 34, 30, PAPER, { a: 'left', line: 7 });
    for (let i = 0; i < n; i++) disc(g, W - 30 - i * 26, 34, 9, i < n - step ? '#6b5320' : '#43c06d', 3.5);
    // the barrel turns when it is done
    const Y = 196;
    box(g, 92, Y, W - 150, 86, '#8d6a24', 5, 10);
    box(g, 92, Y + 46, W - 160, 32, '#2b2430', 4, 6);
    g.fillStyle = '#43c06d33';
    for (let i = 0; i < n; i++) {
      const p = L[i], px = X0 + i * GAP, wob = i === bind() && i === at && !p.set ? sin(t * 60) * near() * 1.8 : 0, b = i === bind() && !p.set, J = Y + (p.want - p.up) * 60, bot = Y + 72 - p.up * 60, top = J - 42;
      box(g, px - 17, 62, 34, Y - 62 + 46, '#2b2430', 4);
      // spring
      g.beginPath();
      for (let q = 0; q <= 8; q++) { const yy = 66 + (top - 66) * q / 8; g.lineTo(px + (q % 2 ? 11 : -11), yy); }
      g.strokeStyle = p.set ? '#77809a' : '#c9cfdb'; g.lineWidth = 3.4; g.stroke();
      const hot = b && i === at, c1 = p.set ? '#43c06d' : '#8d99ae', c2 = p.set ? '#43c06d' : o.dark ? '#8d99ae' : hot ? '#ff8a3d' : '#e9edf3';
      box(g, px - 13 + wob, top, 26, 42, c1, 3.6, 3);
      box(g, px - 13 + wob, J, 26, Math.max(12, bot - J), c2, 3.6, 3);
      if (o.dark && !p.set) box(g, px - 11 + wob, J - 6, 22, 12, '#8d99ae', 0);
      if (i === at && !p.set) { g.beginPath(); g.moveTo(px - 9, 54); g.lineTo(px + 9, 54); g.lineTo(px, 64); g.closePath(); g.fillStyle = PAPER; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); }
    }
    g.strokeStyle = GOLD; g.lineWidth = 3.4; g.setLineDash([9, 7]); g.beginPath(); g.moveTo(100, Y); g.lineTo(W - 64, Y); g.stroke(); g.setLineDash([]);
    // the pick: a hairpin, bent
    const p = L[at], tx = X0 + sx * GAP, ty = Y + 74 - p.up * 60 + (slip > 0 ? sin(t * 70) * 5 : 0);
    g.lineWidth = 13; g.strokeStyle = INK; for (const q of [0, 1]) { g.beginPath(); g.moveTo(-10, Y + 70); g.lineTo(tx - 46, Y + 66); g.quadraticCurveTo(tx - 10, Y + 66, tx, ty); g.stroke(); g.lineWidth = 6.5; g.strokeStyle = slip > 0 ? '#ff7a6b' : '#e9edf3'; }
    if (turn > 0) text(g, 'CLICK!', W / 2, 150, 74 + sin(t * 20) * 4, GOLD, { line: 14 });
  }, { u: o.u || 54, at: o.at });
  if (o.leave) hud.extra2 = ['b', 'Step away'];
  m.board = { kind: 'pick', get danger() { return o.danger?.(); }, get at() { return at; }, get bind() { return bind(); }, get up() { return L[at].up; }, get want() { return L[at].want; } };
  try {
    await m.until(dt => {
      hud.extra = pr;
      if (o.leave && I.press.has('b') && !done) { away = true; return true; }
      slip -= dt;
      if (done) { turn += dt; return turn > .7; }
      const p = L[at];
      if (Math.abs(I.mx) > .55 && Math.abs(I.mx) > Math.abs(I.my)) { x -= dt; if (x <= 0) { at = (at + (I.mx > 0 ? 1 : n - 1)) % n; x = .26; S.tick(); if (at === bind()) emit('buzz', 45); } } else x = 0;
      sx = damp(sx, at, 16, dt);
      if (!p.set) p.up = clamp(p.up + (I.my > .3 ? I.my * .62 : I.my < -.3 ? I.my * 1 : -.16) * dt * (at === bind() ? .8 : 1.5));
      L.forEach((q, i) => { if (i !== at && !q.set) q.up = Math.max(0, q.up - dt * 1.4); });
      const k = near();
      if (k > .3 && (was -= dt) < 0) { was = lerp(.3, .06, k); emit('buzz', 14 + k * 50); S.tick(); }
      noise = Math.max(0, noise - dt * .05);
      if (I.act) {
        I.act = false;
        if (at === bind() && Math.abs(p.up - p.want) < tol) { p.set = 1; p.up = p.want; step++; S.clunk(); S.pick(); emit('buzz', 160); if (step >= n) { done = true; S.gate(); } }
        else { slip = .4; noise += o.noise ?? .28; S.no(); emit('buzz', 90); p.up = 0; if (!said++ && o.hint) o.hint(at === bind()); if (o.loose && step > 0 && Math.random() < o.loose) { step--; L[order[step]].set = 0; } }
      }
      if (mt) { mt.v = noise; mt.c = noise > .7 ? 'bad' : noise > .4 ? 'warn' : ''; if (noise >= 1) m.fail(o.why || 'Somebody heard you arguing with the lock'); }
      o.each?.(dt);
      return false;
    });
  } finally { st.step = step; m.board = null; B.close(); free(); hud.extra2 = null; if (mt) m.noMeter('noise'); if (hud.extra === pr) hud.extra = null; }
  if (away) return false;
  S.ok();
  return true;
}

// ---- A box with numbers on it. Resolves true when it opens, false if you step away
export async function dial(m, code, o = {}) {
  const C = String(code), n = C.length, W = 470, H = 250, D = Array(n).fill(0), V = Array(n).fill(0); let at = 0, rx = 0, ry = 0, open = 0, bad = 0;
  const free = hold(m, 'Up and down turn a wheel. Left and right choose one'), pr = ['x', 'Try it'], bk = ['b', 'Step away'];
  hud.extra = pr;
  const B = board(m, W, H, (g, t) => {
    const j = bad > 0 ? sin(t * 60) * 7 : 0;
    g.save(); g.translate(j, 0);
    box(g, 6, 6, W - 12, H - 12, o.color || '#4a4f63', 7, 14);
    dots(g, 10, 10, W - 20, H - 20, '#00000022', 10, 2);
    text(g, o.title || 'FOUR NUMBERS', W / 2, 36, 28, PAPER, { line: 7 });
    for (let i = 0; i < n; i++) {
      const w = 74, px = W / 2 + (i - (n - 1) / 2) * (w + 16) - w / 2;
      box(g, px, 66, w, 118, open ? '#43c06d' : PAPER, i === at && !open ? 8 : 5, 8);
      g.save(); g.beginPath(); g.rect(px + 4, 70, w - 8, 110); g.clip();
      for (let q = -2; q <= 2; q++) { const d = ((Math.round(V[i]) + q) % 10 + 10) % 10; text(g, String(d), px + w / 2, 126 + (q + Math.round(V[i]) - V[i]) * 62, 58, q ? '#17121f55' : INK, { w: 800, f: '"Baloo 2", sans-serif' }); }
      g.restore();
      if (i === at && !open) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(px + w / 2 - 12, 125 + s * 66); g.lineTo(px + w / 2 + 12, 125 + s * 66); g.lineTo(px + w / 2, 125 + s * 80); g.closePath(); g.fillStyle = SAF; g.fill(); }
    }
    text(g, open ? 'IT OPENS!' : o.hint || '', W / 2, 220, open ? 32 : 19, open ? GOLD : PAPER, open ? { line: 8 } : { f: '"Baloo 2", sans-serif', w: 700 });
    g.restore();
  }, { u: 40 });
  m.board = { kind: 'dial', code: C, D };
  try {
    return await m.until(dt => {
      hud.extra = pr;
      bad -= dt; rx -= dt; ry -= dt;
      for (let i = 0; i < n; i++) V[i] = damp(V[i], D[i], 16, dt);
      if (open) { open += dt; return open > 1 ? 'open' : false; }
      if (Math.abs(I.mx) > .55 && Math.abs(I.mx) > Math.abs(I.my)) { if (rx <= 0) { at = (at + (I.mx > 0 ? 1 : n - 1)) % n; rx = .28; S.ui(); } } else rx = 0;
      if (Math.abs(I.my) > .55 && Math.abs(I.my) > Math.abs(I.mx)) { if (ry <= 0) { D[at] += I.my > 0 ? 1 : -1; ry = .2; S.tick(); emit('buzz', 22); } } else ry = 0;
      if (I.act) { I.act = false; if (D.every((d, i) => ((d % 10) + 10) % 10 === +C[i])) { open = .01; S.gate(); emit('buzz', 200); } else { bad = .45; S.no(); emit('buzz', 80); o.wrong?.(); } }
      return I.press.has('b') || I.press.has('back') ? 'away' : false;
    }) === 'open';
  } finally { m.board = null; B.close(); free(); if (hud.extra === pr) hud.extra = null; void bk; }
}

// ---- A few words that float over somebody's head and stay there
export function float(m, at, o = {}) {
  const e = document.createElement('div');
  e.className = 'flt ' + (o.kind || '');
  $('tags').append(e);
  const v = { on: true, t: '' }, q = G.gfx.cam.position.clone();
  const u = m.tick(() => {
    const p = typeof at === 'function' ? at() : at;
    if (!v.on || !p || G.cut || !v.t) { e.style.display = 'none'; return; }
    q.set(p[0], p[1], p[2]).project(G.gfx.cam);
    if (q.z > 1 || Math.abs(q.x) > 1.1 || Math.abs(q.y) > 1.1) { e.style.display = 'none'; return; }
    e.style.display = '';
    e.style.left = clamp((q.x + 1) / 2, .16, .84) * 100 + '%';
    e.style.top = clamp((1 - q.y) / 2, .08, .9) * 100 + '%';
    if (e.h !== v.t) e.innerHTML = e.h = v.t;
  });
  v.off = () => { u(); e.remove(); };
  m.un.push(v.off);
  return v;
}
// half-heard talk: letters you were too far away for come out as dots. q: 0 nothing, 1 everything
export const mumble = (s, q, seed = 1) => { let k = seed; return s.split(' ').map(w => { k = (k * 73 + w.length * 31 + 7) % 101; return k / 101 < q ? w : w.replace(/[^\s.,!?…“”]/g, '·'); }).join(' '); };
