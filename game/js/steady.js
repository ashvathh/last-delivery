// Somebody has to hold the other end. One long board, one restless boat, and nine ladies with opinions.
import { G, emit, rr } from './state.js';
import { I } from './input.js';
import { hud, toast, word, shout } from './hud.js';
import { S } from './sfx.js';
import { clamp, damp, lerp } from './people.js';
import { P, bagMesh, hyp } from './kit.js';
import { board, box, text, INK, PAPER } from './board.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI;
// o: { a: [x, y, z] our end, b: () => [x, y, z] theirs, plank: a mesh along +z with its middle at 0, L: its length, walkers: [{ a: [actors], say, sway, sp, stop, eek }], off(i, actors) }
export async function steady(m, o) {
  const N = o.walkers.length, p = P(), pr = ['x', 'Hold tight']; let i = 0, s = -.9, th = 0, om = 0, t = 0, stop = 0, eek = 0, hold = 0, wob = 0, msg = '', mt = 0, drops = 0, said = 0, wait = 0, cx = null, tired = 0;
  const A = o.a, end = () => o.b(), at = (k, side = 0) => { const b = end(), dx = b[0] - A[0], dz = b[2] - A[2], l = hyp(dx, dz) || 1, y = lerp(A[1], b[1], k) - sin(clamp(k) * PI) * .16; return [lerp(A[0], b[0], k) + dz / l * side * cos(th), y - side * sin(th), lerp(A[2], b[2], k) - dx / l * side * cos(th)]; };
  const yawOf = () => { const b = end(); return Math.atan2(b[0] - A[0], b[2] - A[2]); };
  const lay = () => { const b = end(), mid = at(.5), d = hyp(b[0] - A[0], b[2] - A[2]); o.plank.position.set((A[0] + b[0]) / 2, (A[1] + b[1]) / 2 - .02, (A[2] + b[2]) / 2); o.plank.rotation.set(-Math.atan2(b[1] - A[1], d), yawOf(), th, 'YXZ'); void mid; };
  p.locked = true; p.stay = true; { const w = yawOf(); p.put(A[0] - sin(w) * .75, A[2] - cos(w) * .75, w, A[1]); } p.man.play('crouch', { fade: .2 }); hud.stick = 'Left and right: keep the board level';
  const free = () => { p.locked = false; p.stay = false; hud.stick = ''; p.man.stop(.2); }; m.un.push(free);
  const B = board(m, 380, 84, (g, tt) => {
    box(g, 4, 4, 372, 76, PAPER, 5, 12); const X = v => 190 + clamp(v, -1.15, 1.15) * 150; g.fillStyle = '#e9b8ae'; g.fillRect(24, 40, 332, 24); g.fillStyle = '#f2dc9a'; g.fillRect(X(-.72), 40, X(.72) - X(-.72), 24); g.fillStyle = '#7fc79a'; g.fillRect(X(-.42), 40, X(.42) - X(-.42), 24); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(24, 40, 332, 24);
    const x = X(th / .34); g.save(); g.translate(x, 52); g.rotate(th * .8); box(g, -26, -7, 52, 14, Math.abs(th) > .245 ? '#d2342a' : '#8a5a34', 4, 5); g.restore(); text(g, o.walkers[i]?.nm || `${Math.min(i + 1, N)} of ${N}`, 190, 24, 19, INK, { w: 800, f: '"Baloo 2", sans-serif' }); void tt;
  }, { at: 'low', u: 30 });
  m.board = { kind: 'steady', get th() { return th; }, get om() { return om; } };
  const shot = { f(dt, c) { const q = at(clamp(s + .16, .12, .95)), w = yawOf(), sd = o.side || 1; cx ||= [...q]; for (const k of [0, 1, 2]) cx[k] = damp(cx[k], q[k], 2.6, dt); c.position.set(cx[0] + cos(w) * 6.4 * sd - sin(w) * 2.6, cx[1] + 2.7, cx[2] - sin(w) * 6.4 * sd - cos(w) * 2.6); c.lookAt(cx[0], cx[1] + .85, cx[2]); c.fov = 46; } }; G.cam.shot = shot; m.un.push(() => { if (G.cam.shot === shot) G.cam.shot = null; });
  const u = m.tick(dt => {
    lay(); { const w = yawOf(); p.x = A[0] - sin(w) * .75; p.z = A[2] - cos(w) * .75; p.y = A[1]; p.yaw = w; } if (G.cut) return; t += dt; mt -= dt; hud.extra = null; const q = o.walkers[i]; if (!q) return;
    const walking = s > 0 && s < 1, D = hyp(end()[0] - A[0], end()[2] - A[2]);
    // the board: it wants to tip, she wants to help, the sea has its own ideas
    const k = walking ? 1 : .25, act = q.sway || 1; wob = sin(t * (1.7 + act * .3)) * .9 + sin(t * 2.9 + i) * .5 + (stop > 0 && q.stop?.dance ? sin(t * 5.4) * 1.5 : 0);
    const mx = clamp(Math.abs(I.mx) > .1 ? I.mx : 0, -1, 1); om += (th * 3.2 * k + wob * .42 * act * k + mx * 2.3 - om * 1.9) * dt; if (!walking) om += -th * 5 * dt; th = clamp(th + om * dt, -.42, .42);
    if (Math.abs(th) > .41) om *= -.2;
    const bad = Math.abs(th) > .245, awful = Math.abs(th) > .34; if (bad && walking) { tired += dt; if (Math.floor(t * 6) % 3 === 0) emit('buzz', 20); }
    // she walks when it is level, waits when it is not, and goes back when it is awful
    if (eek > 0) { eek -= dt; s = Math.max(.04, s - dt * 1.5 / D); th = damp(th, 0, 3, dt); om *= Math.exp(-3 * dt); }
    else if (awful && walking) { eek = 1.1; drops++; S.no(); emit('buzz', 160); word(['AIYO!', 'OHO!', 'AYYO!'][drops % 3], ...at(s).map((v, j) => j === 1 ? v + 2.1 : v), '#ff7a6b', 1.3); shout(q.a[0], q.eek || ['I felt that!', 'Young MAN!', 'My HIP!', 'I am going BACK!'][drops % 4], 2); }
    else if (stop > 0) { stop -= dt; }
    else { const v = (q.sp || 1.35) * (s < 0 ? 1.3 : bad ? 0 : Math.abs(th) > .15 ? .6 : 1); s += v * dt / D; if (q.stop && !q.stop.d && s > (q.stop.at || .5)) { q.stop.d = 1; stop = q.stop.t || 2.4; if (q.stop.say) shout(q.a[0], q.stop.say, 2.6); if (q.stop.act) q.a[0].play(q.stop.act, { fade: .2 }); } }
    if (s > .02 && said < i + 1) { said = i + 1; if (q.say) shout(q.a[0], q.say, 3.2); }
    const w = yawOf(); q.a.forEach((a, j) => { const sj = s - j * .95 / D, on = clamp(sj), z = at(on), back = Math.min(0, sj) * D; a.brain = null; a.free = 1; a.x = z[0] + sin(w) * back; a.z = z[2] + cos(w) * back; a.fy = a.y = z[1] + .08; a.want = a.yaw = w + (stop > 0 && q.stop?.act === 'look' ? 1.2 : 0); if (stop <= 0 && a.man.act && eek <= 0) a.play(null); a.sp = stop > 0 || bad && walking ? 0 : eek > 0 ? 1 : q.sp || 1.35; });
    if (s - (q.a.length - 1) * .95 / D >= 1.04) { q.a.forEach(a => { a.play(null); a.sp = 0; }); S.ok(); emit('buzz', 60); word(['ACROSS!', 'THERE!', 'NEXT!'][i % 3], ...at(1).map((v, j) => j === 1 ? v + 2.2 : v), '#7dffa8', 1.2); o.off(i, q.a); i++; s = -.9 - (o.walkers[i]?.a.length || 1) * .1; stop = 0; wait = 0; }
  });
  void hold; void wait; void rr; void toast; void pr; void bagMesh;
  try { await m.until(() => i >= N); } finally { u(); B.close(); free(); if (G.cam.shot === shot) G.cam.shot = null; m.board = null; }
  return { drops, tired };
}
