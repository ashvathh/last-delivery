// Down a ladder with somebody on your back. Fourteen steps, and he has something to say about most of them.
import { G, emit, rr } from './state.js';
import { I } from './input.js';
import { hud, toast, word } from './hud.js';
import { S } from './sfx.js';
import { clamp, damp, lerp } from './people.js';
import { P, spot } from './kit.js';
import { ray } from './phys.js';
import { board, box, text, INK, PAPER } from './board.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI;
// l: the ladder { x, z, yaw, y1 }, end: where the feet stop. o: { back: actor, say: [[...lines] per step, from the top], kind: { step: 'solid' | 'wobble' | 'gap' | 'wet' } }
export async function carryDown(m, l, end, o) {
  const N = 14, p = P(), y0 = l.y1 - .35, dy = (y0 - end) / N, fx = sin(l.yaw), fz = cos(l.yaw), a = o.back; let step = N, y = y0, ty = y0, th = 0, om = 0, t = 0, ph = 'wait', hold = 0, slip = 0, slips = 0, side = 1, lean = 0, shake = 0, msg = '', mt = 0;
  const x0 = l.x + fx * .4, z0 = l.z + fz * .4, pr = ['x', 'Hold on!'];
  p.board(() => { const s = sin(t * 34) * shake * .06; return { x: x0 + cos(l.yaw) * (lean * .07 + s), y: y + s * .5, z: z0 - sin(l.yaw) * (lean * .07 + s), yaw: l.yaw + PI }; }, { still: 1, pose: 'ladder' }); a.brain = null; a.free = 1; a.car = null; a.want = null; a.play('sit', { fade: .1 }); a.man.layer('hug', 'give', 'arms');
  // look from whichever side has no balcony in the way
  const clear = q => { let r = 0; for (const h of [.8, 2, 3.4, 5]) for (const d of [.75, 1.1]) r += Math.min(4.2, ray(x0, end + h, z0, sin(l.yaw + q * d), .05, cos(l.yaw + q * d), 4.4)); return r; }, sd = clear(-1) > clear(1) ? -1 : 1;
  hud.stick = 'Left foot, right foot'; const shot = { a: 0, f(dt, c) { this.a = damp(this.a, sin(t * .12) * .25, .8, dt); const w = l.yaw + sd * .52 + this.a * .7, d = 3.7; c.position.set(x0 + sin(w) * d, y + 2.5 + sin(t * 30) * shake * .03, z0 + cos(w) * d); c.lookAt(x0 + fx * .15, y + .95, z0 + fz * .15); c.fov = 46; } }; G.cam.shot = shot;
  const lt = spot(m, [x0 + fx * 1.6, y + 1.6, z0 + fz * 1.6], [x0, y, z0], -1.2, .1);
  const free = () => { hud.stick = ''; if (G.cam.shot === shot) G.cam.shot = null; a.man?.layer('hug', null); if (p.mode === 'pass') { p.mode = 'foot'; p.pf = null; } p.man.stop(.1); }; m.un.push(free);
  const kind = () => o.kind[step] || (step <= 2 ? 'wet' : ''), want = () => side;
  const B = board(m, 380, 92, (g, tt) => {
    box(g, 4, 4, 372, 84, PAPER, 5, 12); const X = v => 190 + clamp(v, -1.1, 1.1) * 120, w = ph === 'step' ? .34 : 0, k = kind();
    g.fillStyle = '#e2d3ab'; g.fillRect(60, 46, 260, 22); if (w) { g.fillStyle = '#7fc79a'; g.fillRect(X(-w), 46, X(w) - X(-w), 22); } g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(60, 46, 260, 22); g.fillStyle = '#d2342a'; g.beginPath(); g.moveTo(X(th), 72); g.lineTo(X(th) - 9, 84); g.lineTo(X(th) + 9, 84); g.closePath(); g.fill(); g.fillRect(X(th) - 2.5, 40, 5, 32);
    for (const s of [-1, 1]) { const on = ph === 'step' && s === want() && k !== 'wobble'; box(g, s < 0 ? 14 : 330, 42, 36, 30, on ? '#f7a516' : '#d9c79a', 4, 8); text(g, s < 0 ? '◀' : '▶', s < 0 ? 31 : 349, 58, 18 + (on ? sin(tt * 8) * 2 : 0), INK, { f: 'sans-serif' }); }
    text(g, mt > 0 ? msg : ph === 'wobble' ? 'Hold on until it stops' : ph === 'gap' ? 'Down… feel for it' : `Step ${step}`, 190, 25, 20, INK, { w: 800, f: '"Baloo 2", sans-serif' });
  }, { at: 'low', u: 30 });
  m.board = { kind: 'rungs', get ph() { return ph; }, get want() { return want(); }, get th() { return th; } };
  const down = () => { ty = y0 - dy * (N - step + 1); side = -side; S.rung(); emit('buzz', 35); lean = side * .8; const q = step; step--; ph = 'talk'; say(q); };
  let go = null; const say = async q => { const L = o.say[N - q]; if (L) try { for (const e of L) { if (typeof e === 'function') { e(); continue; } await m.say(e[0], e[1], { auto: true, ...(e[2] || {}) }); } } catch (e) { throw e; } if (step > 0) { ph = kind() === 'wobble' ? 'wobble' : kind() === 'gap' ? 'gap' : 'step'; hold = 0; } else ph = 'end'; };
  const u = m.tick(dt => {
    if (G.cut) return; t += dt; mt -= dt; y = damp(y, ty, 5, dt); lean = damp(lean, 0, 1.2, dt); const k = kind();
    const amp = k === 'solid' ? .12 : k === 'wet' ? .85 : .62; if (ph === 'wobble') { th = sin(t * 9) * (1 - hold * .8); shake = damp(shake, 1 - hold, 4, dt); } else { th = sin(t * (1.9 + (N - step) * .05)) * amp + sin(t * 3.1) * .12; shake = damp(shake, slip > 0 ? .7 : 0, 5, dt); }
    lt[1] = y + 1.7; slip -= dt; if (p.man.act) p.man.act.speed = Math.abs(y - ty) > .03 ? -1 : 0;
    const w = l.yaw + PI, b = y + .16; a.x = x0 - sin(w) * .25 + cos(l.yaw) * lean * .1; a.z = z0 - cos(w) * .25 - sin(l.yaw) * lean * .1; a.fy = a.y = b + .52; a.yaw = a.want = w;
    hud.extra = ph === 'wobble' ? pr : null; hud.stick = ph === 'gap' ? 'Push down, and feel for the step' : ph === 'wobble' ? 'Hold on' : 'Left foot, right foot';
    if (ph === 'step') { const s = Math.abs(I.mx) > .5 ? Math.sign(I.mx) : 0; if (!s) go = 0; else if (go !== s) { go = s; if (slip > 0) return; if (s !== want()) { msg = 'The other foot'; mt = 1; S.no(); slip = .35; } else if (Math.abs(th) > .36) { slips++; slip = .8; msg = 'Wait for the middle'; mt = 1.2; S.no(); S.clunk(); emit('buzz', 150); G.cam.add(.3); if (slips % 3 === 1) word('OOF!', x0, y + 2, z0, '#ff7a6b', 1.1); } else down(); } }
    else if (ph === 'wobble') { if (I.actHold) { hold = Math.min(1, hold + dt / 2.4); if (Math.random() < dt * 9) S.rung(); } else hold = Math.max(0, hold - dt * .5); if (hold >= 1) { S.ok(); ph = 'step'; shake = 0; down(); } }
    else if (ph === 'gap') { if (I.my < -.5) { hold += dt / 1.5; lean = sin(t * 6) * .4; if (hold >= 1) { S.clunk(); down(); } } else hold = Math.max(0, hold - dt); }
  });
  void rr; void toast; void lerp;
  setTimeout(() => { if (ph === 'wait') ph = 'step'; }, 0);
  try { await m.until(() => ph === 'end' && Math.abs(y - ty) < .05); } finally { u(); B.close(); hud.extra = null; hud.stick = ''; m.board = null; if (G.cam.shot === shot) G.cam.shot = null; }
  return { slips, off: free };
}
