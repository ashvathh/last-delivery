// Ways of being somebody else: marching in a band, serving tea, vanishing from doorsteps, and one night on a stage.
import { THREE } from './gfx.js';
import { G, rr, pick, emit } from './state.js';
import { I } from './input.js';
import { hud, toast, word, shout, markers, choose } from './hud.js';
import { S } from './sfx.js';
import { ground, land, sees } from './phys.js';
import { clamp, damp, lerp, wrap } from './people.js';
import { P, bagMesh, pathOf } from './kit.js';
import { board, box, disc, text, dots, float, mumble, INK, PAPER, SAF, RED, TEAL, GOLD } from './board.js';
import { wear } from './wear.js';
import { ease, along } from './thrill.js';
import { point } from './world.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
const lenOf = p => { let L = 0; for (let i = 1; i < p.length; i++) L += hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; };
const fxOn = (m, f) => { (G.fxq ||= []).push(f); const off = () => { const i = G.fxq.indexOf(f); if (i >= 0) G.fxq.splice(i, 1); }; m.un.push(off); return off; };
void THREE; void land; void point;

// ================================================================ The wedding band
const RAGA = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16]; // steps of the scale the band knows
const TUNE = [[4, 1], [4, 1], [5, 1], [4, 1], [7, 2], [6, 2], [4, 1], [4, 1], [5, 1], [4, 1], [8, 2], [7, 2], [4, 1], [4, 1], [9, 1], [8, 1], [7, 1], [6, 1], [5, 2], [8, 1], [8, 1], [7, 1], [5, 1], [6, 2], [4, 2]];

// o.via: streets. o.bpm. Stay in your place, blow on the beat, and nobody will look at your face
export async function parade(m, o) {
  const k = o.lvl ?? ease(m), pts = pathOf(o.via), L = lenOf(pts), V = o.v ?? 1.5, beat = 60 / (o.bpm ?? 100), band = [], cops = [];
  let s = o.from ?? 6, t = 0, seen = 0, look = 0, out = 0, slot = { u: 1.15, v: -2.3 }, next = 9, call = null, hit = 0, miss = 0, streak = 0, ni = 0, notes = [], tn = 2.4, still = 0, good = 1, held = null, squeal = 0;
  const base = 262, F = n => base * 2 ** (RAGA[n] / 12);
  const spot = (u, v) => { const q = along(pts, clamp(s + v, .1, L)), h = hyp(q.dx, q.dz) || 1; return { x: q.x + q.dz / h * u, z: q.z - q.dx / h * u, yaw: Math.atan2(q.dx, q.dz) }; };
  const add = (id, u, v, gear, tint, pose) => { const q = spot(u, v), a = m.actor(id, q.x, q.z, q.yaw, { tint: { 2: '#d2342a', 3: '#f6f3ec', 5: '#ffd23f', ...(tint || {}) } }); a.u = u; a.v = v; a.brain = null; for (const g of gear) g === 'trumpet' ? wear(a.man, 'trumpet', { at: 'head', y: -.075, z: .33 }) : g === 'drum' ? wear(a.man, 'drum', { at: 'chest', y: -.32, z: .3, rot: [PI / 2 - .2, 0, 0] }) : wear(a.man, g); if (pose) a.man.layer('horn', pose, 'arms'); band.push(a); return a; };
  const boss = add('m3', 0, .2, ['band', 'tash']); boss.nm = 'The bandmaster';
  add('m1', -1.15, -2.3, ['band', 'trumpet'], null, 'blow');
  add('m5', 1.15, -4.3, ['band', 'trumpet'], null, 'blow');
  add('m2', -1.15, -4.3, ['band', 'drum'], null, 'g_both');
  add('m6', 0, -6, ['band', 'drum'], null, 'g_both');
  for (const [id, u, v, tint] of o.guests || [['w1', -1.4, -8.4, { 2: '#e0218a' }], ['w3', 1.2, -8.8, { 2: '#14a39a' }], ['m4', 0, -9.6, { 2: '#f7a516' }], ['w4', -1, -10.8, { 2: '#ffd23f' }], ['m1', 1.3, -11.2, { 2: '#3a86ff' }]]) { const a = add(id, u, v, [], { 3: '#6d4c35', 5: '#ffffff', ...tint }); a.guest = 1; }
  o.extra?.(band, spot);
  P().man.layer('horn', 'blow', 'arms');
  const horn = wear(P().man, 'trumpet', { at: 'head', y: -.075, z: .33 });
  { const q = spot(slot.u, slot.v); P().put(q.x, q.z, q.yaw); G.cam.snap(q.yaw); }
  for (const [d, u, kind] of o.cops) { const q = along(pts, d), h = hyp(q.dx, q.dz) || 1, a = m.actor('cop', q.x + q.dz / h * u, q.z - q.dx / h * u, Math.atan2(-q.dz * u, q.dx * u), {}); a.brain = null; a.susp = 0; a.state = 'walk'; a.cone = { R: 9.5 + k * 1.5, F: .62 }; a.y0 = a.yaw; a.play(kind || 'folded'); a.ph = rr(0, 6); cops.push(a); }
  P().noRide = 1;
  hud.few = 'xy';
  const mt = m.meter('face', 'They know your face'), tr = m.meter('way', 'To the wedding');
  const gen = () => { while (tn < t + 5) { const [n, l] = TUNE[ni++ % TUNE.length]; notes.push({ t: tn, n, l: l * beat, long: l > 1 && k > .3 }); tn += l * beat * (k < .5 && ni % 4 === 0 ? 2 : 1); } };
  const ring = fxOn(m, fx => { const q = spot(slot.u, slot.v), d = hyp(P().x - q.x, P().z - q.z), y = ground(q.x, q.z, P().y + .5, .5) + .08, c = d < 1.35 ? [.35, 1, .6] : [1, .45, .25]; fx.quad(q.x, y, q.z, 2.3, 2.3, 3, c, .95, { flat: 0 }); if (call) { const w = spot(call.u, call.v); fx.quad(w.x, y, w.z, 2.6 + sin(G.time * 9) * .2, 2.6, 3, [1, .85, .2], .95, { flat: 0 }); } });
  void ring;
  const B = board(m, 640, 104, (g, T) => {
    box(g, 4, 10, 632, 84, PAPER, 6, 12);
    dots(g, 8, 14, 624, 76, '#e2d3ae', 9, 1.8);
    for (let i = 0; i < 5; i++) { g.strokeStyle = '#17121f55'; g.lineWidth = 2; g.beginPath(); g.moveTo(12, 28 + i * 12); g.lineTo(628, 28 + i * 12); g.stroke(); }
    const X = 112, sc = 150, r = 21 + Math.max(0, hit) * 9;
    disc(g, X, 52, r, hit > 0 ? '#43c06d' : squeal > 0 ? '#ff7a6b' : '#fff6', 6);
    for (const n of notes) { const x = X + (n.t - t) * sc; if (x < -60 || x > 700 || n.d === 2) continue; const y = 78 - n.n * 5.2; if (n.long) { g.strokeStyle = INK; g.lineWidth = 20; g.beginPath(); g.moveTo(x, y); g.lineTo(x + n.l * .8 * sc, y); g.stroke(); g.strokeStyle = n === held ? '#43c06d' : '#ffb84a'; g.lineWidth = 11; g.stroke(); } disc(g, x, y, 13, n.d ? '#43c06d' : n.x ? '#8a8f9d' : n.long ? '#ffb84a' : RED, 4); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 11, y - 3); g.lineTo(x + 11, y - 34); g.stroke(); }
    if (streak > 4) text(g, streak + ' in a row', 520, 14, 20, SAF, { line: 6, b: 'top' });
    void T;
  }, { at: 'low', u: 52 });
  const pr = ['x', 'Blow!'];
  hud.extra = pr;
  m.goal(o.goal || 'Stay in your ring and blow on the beat');
  gen();
  m.board = { kind: 'parade', get slot() { return spot(slot.u, slot.v); }, get due() { const n = notes.find(n => !n.d && !n.x); return n ? n.t - t : 9; }, get held() { return held && t < held.t + held.l * .72; } };
  const u = m.tick(dt => {
    if (G.cut) return;
    t += dt; hit -= dt * 4; squeal -= dt; gen();
    const p = P(), q = spot(slot.u, slot.v), d = hyp(p.x - q.x, p.z - q.z), inn = d < 1.5;
    hud.extra = pr;
    out = inn ? 0 : out + dt;
    if (still > 0) still -= dt; else s += V * dt * (d > 6 ? .55 : 1);
    if (d > 15) m.fail('The band went round a corner. You did not');
    // where to stand changes: that is what makes it a march
    if ((next -= dt) < 0 && !call) { const to = pick([{ u: 1.15, v: -2.3, n: 'FRONT RIGHT!' }, { u: -1.15, v: -2.3, n: 'FRONT LEFT!' }, { u: 1.15, v: -4.3, n: 'BACK RIGHT!' }, { u: -1.15, v: -4.3, n: 'BACK LEFT!' }].filter(a => a.u !== slot.u || a.v !== slot.v)); call = { ...to, w: 2.3 }; shout(boss, to.n, 2); S.whistle?.(boss.x, boss.z); }
    if (call && (call.w -= dt) < 0) { const b = band.find(a => !a.guest && a.u === call.u && a.v === call.v); if (b) { b.u = slot.u; b.v = slot.v; } slot = { u: call.u, v: call.v }; call = null; next = lerp(11, 6.5, clamp(k)); }
    for (const a of band) { const w = spot(a.u, a.v + .9), e = spot(a.u, a.v), D = hyp(e.x - a.x, e.z - a.z), f = (w.x - a.x) * sin(w.yaw) + (w.z - a.z) * cos(w.yaw); a.goal = { pts: [[w.x, w.z]], i: 0, sp: still > 0 ? 0 : clamp(V * (1 + (f - .9) * .8), .1, 3.4), rush: 1 }; if (D > 9) { a.x = e.x; a.z = e.z; } if (a.guest && !a.man.act) a.play(pick(['dance1', 'dance2', 'dance3']), { legs: 1 }); a.lift = Math.abs(sin(t / beat * PI)) * (a.guest ? .06 : .025); }
    // the tune
    for (const n of notes) {
      if (n.d || n.x) continue;
      if (t - n.t > .2) { n.x = 1; miss++; streak = 0; good = damp(good, 0, 1.2, .5); squeal = .3; }
    }
    if (I.act) { I.act = false; const n = notes.find(n => !n.d && !n.x && Math.abs(n.t - t) < .2); if (n) { n.d = 1; streak++; hit = 1; good = Math.min(1, good + .22); S.brass(F(n.n), n.long ? n.l * .8 : beat * .55); if (n.long) held = n; emit('buzz', 25); if (streak % 12 === 0) word(pick(['PAAAA!', 'WAH WAH!', 'PIRIPIRI!']), p.x, p.y + 2.3, p.z, '#ffd23f', 1.2); } else { squeal = .3; S.brass(140, .16, .1); good = Math.max(0, good - .12); streak = 0; } }
    if (held) { if (!I.actHold && t < held.t + held.l * .55) { good = Math.max(0, good - .15); held = null; } else if (t > held.t + held.l * .8) held = null; }
    if (notes.length > 40) notes.splice(0, 12);
    // and the eyes
    let sees_ = false, hot = 0;
    for (const a of cops) { if (a.state === 'alert') continue; a.yaw = a.want = a.y0 + sin(G.time * .55 + a.ph) * .5; const dx = p.x - a.x, dz = p.z - a.z, D = hyp(dx, dz), an = Math.abs(wrap(Math.atan2(dx, dz) - a.yaw)); if (D < a.cone.R && an < a.cone.F) { sees_ = true; const bad = (inn ? 0 : .5) + (good < .45 ? .32 : 0); a.susp = clamp(a.susp + (bad ? 1 : -1) * dt); hot = Math.max(hot, bad); if (!bad && !a.nod) { a.nod = 1; shout(a, pick(['Nice hat.', 'Louder!', 'Lovely tune.', 'Is there food?']), 1.6); } } else a.susp = Math.max(0, a.susp - dt * .5); }
    look = clamp(look + (sees_ && hot ? hot * (.75 + k * .4) : -.1) * dt);
    seen = sees_;
    mt.v = look; mt.c = look > .6 ? 'bad' : look > .3 ? 'warn' : '';
    tr.v = (s - 6) / (L - 6 - (o.stop ?? 2));
    if (look >= 1) m.fail(pick(['The constable knows that nose', 'The constable has your poster in his pocket', 'No bandsman plays that badly. Not even here']));
    if (out > 1.6 && Math.floor(out) !== Math.floor(out - dt)) toast('Get back into the ring!', 'red', 1.2);
    o.each?.(s, L, dt);
  });
  try { await m.until(() => s > L - (o.stop ?? 2)); } finally { u(); B.close(); m.board = null; m.noMeter('face'); m.noMeter('way'); if (hud.extra === pr) hud.extra = null; hud.few = ''; P().man.layer('horn', null); horn.removeFromParent(); }
  void seen; void miss;
  return { band, boss };
}

// ================================================================ Tea, and everything people say in front of the man who brings it
// tables: { at:[x,z], who:[…actors], lines:[[actorIndex, text]…], need:1 } in the room's own frame
export async function teaRound(m, R, tables, o = {}) {
  const k = o.lvl ?? ease(m), full = o.cups ?? 4, cups = [], tray = wear(P().man, 'tray', { at: 'R', y: -.03 });
  let n = full, wob = 0, pv = [0, 0], sus = 0, best = null, bell = null, bt = o.bell ?? 11, crash = 0;
  P().man.layer('tray', 'carry', 'arms');
  const glass = bagMesh(m, b => { b.lathe(0, 0, 0, [[.022, 0], [.03, .07]], 8, 0xc8622b, { id: 1100 }); }); glass.visible = false;
  for (let i = 0; i < full; i++) { const g = bagMesh(m, b => { b.lathe(0, 0, 0, [[0, .004], [.024, .004], [.032, .075], [.033, .078]], 9, 0xe8f2f5, { id: 1101 }); b.lathe(0, .006, 0, [[.022, 0], [.028, .05], [0, .052]], 9, 0xb5622b, { id: 1102 }); }); cups.push(g); }
  tray.visible = false;
  const plate = bagMesh(m, b => { b.lathe(0, 0, 0, [[0, 0], [.2, 0], [.215, .03], [.205, .032], [.195, .008], [0, .008]], 20, 0xb9c4cf, { id: 934 }); });
  for (const q of tables) { q.p = R.at(...q.at); q.got = 0; q.i = 0; q.tt = 0; q.calm = 0; q.bub = float(m, () => [q.p[0], R.y + 2.05, q.p[1]], {}); q.sit = 0; }
  const need = tables.filter(q => q.need), mW = m.meter('wob', 'The tray'), mS = m.meter('sus', 'They stare at you'), mH = m.meter('ear', 'Heard');
  hud.few = 'x';
  m.goal(o.goal || 'Serve tea. Listen');
  const [cx, cz] = R.at(...o.counter), done = () => need.filter(q => q.got >= q.lines.length).length;
  m.board = { kind: 'tea', tables, get n() { return n; }, counter: [cx, cz], get sus() { return sus; }, get bell() { return bell; } };
  const F = fxOn(m, fx => { for (const q of tables) { const hot = q === bell, c = hot ? [1, .3, .2] : q.need && q.got < q.lines.length ? [1, .8, .25] : null; if (c) fx.quad(q.p[0], R.y + .03, q.p[1], 4.4, 4.4, 3, c, hot ? .6 + sin(G.time * 10) * .3 : .5, { flat: 0 }); } if (n < full) fx.quad(cx, R.y + 1.75, cz, .5, .5, 0, [.4, 1, .6], .9); });
  const u = m.tick(dt => {
    if (G.cut) return;
    const p = P(), a = [(p.vx ?? 0), (p.vz ?? 0)], ax = hyp(a[0] - pv[0], a[1] - pv[1]) / Math.max(dt, .008), sp = hyp(...a);
    pv = a;
    if (p.sneak) p.sneak = false;
    // glasses do not like corners
    wob = clamp(wob + (Math.min(ax, 14) * .02 + (sp > 3.2 ? .35 : 0) - .5 * (sp < 2 ? 1.3 : .6)) * dt * (n ? 1 : 0));
    mW.v = wob; mW.c = wob > .7 ? 'bad' : wob > .4 ? 'warn' : '';
    const h = [p.x + sin(p.yaw) * .38, p.y + 1.12, p.z + cos(p.yaw) * .38], w = wob * .16;
    plate.position.set(...h);
    plate.rotation.set(sin(G.time * 9) * w, 0, cos(G.time * 7) * w);
    cups.forEach((g, i) => { g.visible = i < n; const b = i / full * PI * 2 + p.yaw; g.position.set(h[0] + sin(b) * .11, h[1] + .01 + Math.abs(sin(G.time * 9 + i)) * w * .1, h[2] + cos(b) * .11); g.rotation.set(sin(G.time * 11 + i) * w, 0, cos(G.time * 9 + i) * w); });
    if (wob >= 1 && n) { n--; wob = .35; crash = 1; S.crash?.(.3); S.hit(4); word('CRASH!', p.x, p.y + 1.8, p.z, '#ff7a6b', 1); sus = clamp(sus + .3); emit('buzz', 200); }
    // who can we hear, and do they mind
    let near = null, nd = 1e9;
    for (const q of tables) { const d = hyp(q.p[0] - p.x, q.p[1] - p.z); q.d = d; q.calm -= dt; if (d < nd) { nd = d; near = q; } }
    best = nd < 2.5 ? near : null;
    let mind = -.1;
    for (const q of tables) {
      if (!q.lines?.length) continue;
      const ear = clamp(1.25 - Math.max(0, q.d - 2.1) / 2.6) * (q === near ? 1 : .6), over = q.got >= q.lines.length;
      if (over && q.need) { q.bub.t = ''; continue; }
      q.tt += dt;
      const L = q.lines[q.i % q.lines.length], len = 1.6 + L[1].length * .055;
      q.bub.t = mumble(L[1], ear, q.i * 7 + 3);
      if (ear > .85) { q.sit += dt; if (q.need && q === near && q.d < 3.4 && q.calm < 0) mind = Math.max(mind, .085 + k * .06); }
      if (q.who?.[L[0]]) q.who[L[0]].talk = .3;
      if (q.tt > len) { q.tt = 0; if (q.need) { if (q.sit > len * .7) { q.got = Math.max(q.got, q.i % q.lines.length + 1); q.i++; S.pick(); if (q.got >= q.lines.length) { word('GOT IT!', q.p[0], R.y + 2.4, q.p[1], '#ffd23f', 1.4); emit('buzz', 90); q.bub.off(); o.heard?.(q); } } } else q.i++; q.sit = 0; }
    }
    // the man with the bell
    if (o.bells && (bt -= dt) < 0 && !bell) { const c = tables.filter(q => q.rings); bell = pick(c); bell.wait = lerp(16, 10, clamp(k)); S.bell?.(); shout(bell.who[0], pick(['TEA!', 'Boy! TEA!', 'Is it growing, that tea?']), 1.8); }
    if (bell && (bell.wait -= dt) < 0) { shout(bell.who[0], 'What kind of tea boy ARE you?', 2); sus = clamp(sus + .34); bell = null; bt = lerp(14, 9, clamp(k)); }
    sus = clamp(sus + mind * dt);
    mS.v = sus; mS.c = sus > .65 ? 'bad' : sus > .35 ? 'warn' : '';
    const tot = need.reduce((a, q) => a + q.lines.length, 0); mH.v = need.reduce((a, q) => a + q.got, 0) / tot; mH.n = `Heard ${done()} of ${need.length}`;
    const cd = hyp(cx - p.x, cz - p.z);
    hud.extra = cd < 1.7 && n < full ? ['x', 'Fill the tray'] : best && n && best.calm < 5 && best.who?.length ? ['x', 'Serve tea'] : null;
    if (hud.extra && I.act) { I.act = false; if (cd < 1.7 && n < full) { n = full; wob = 0; S.pick(); word('CHAI!', cx, R.y + 2, cz, '#43c06d', 1); } else { n--; best.calm = lerp(12, 8, clamp(k)); sus = Math.max(0, sus - .3); S.clunk(); P().man.play('give', { fade: .15 }); setTimeout(() => P().man.stop?.(.2), 500); if (best === bell) { bell = null; bt = lerp(15, 9, clamp(k)); shout(best.who[0], pick(['Finally.', 'Too much sugar.', 'Too little sugar.']), 1.5); } else shout(best.who[0], pick(['Ah, tea.', 'Put it there.', 'Mm.', 'Good boy.']), 1.2); } }
    if (sus >= 1) m.fail(pick(['A tea boy who listens is not a tea boy', '“I have seen that face. On a WALL.”']));
  });
  try { await m.until(() => done() >= need.length); } finally { u(); F(); hud.extra = null; hud.few = ''; m.board = null; for (const w of ['wob', 'sus', 'ear']) m.noMeter(w); for (const q of tables) q.bub.off(); P().man.layer('tray', null); tray.removeFromParent(); plate.removeFromParent(); cups.forEach(g => g.removeFromParent()); }
  void crash; void glass;
}

// ================================================================ Ring the bell, and be somebody who was never there
// doors: { x, z, yaw (facing out), id, tint, wait, look, say, after, dog, cone }
export async function ringRun(m, doors, o = {}) {
  const k = o.lvl ?? ease(m); let left = o.lives ?? 3, i = 0;
  const parcels = [], hearts = m.meter('luck', 'Chances');
  const show = () => { hearts.v = left / (o.lives ?? 3); hearts.c = left < 2 ? 'bad' : left < 3 ? 'warn' : ''; hearts.n = `Chances ${left}`; };
  show();
  for (const D of doors) {
    const fx = sin(D.yaw), fz = cos(D.yaw), sx = D.x + fx * .9, sz = D.z + fz * .9, y = D.y ?? ground(sx, sz, 3, .6);
    m.goal(o.goal ? o.goal(i, doors.length) : `Leave a parcel at every door. ${i} of ${doors.length}`);
    D.before?.();
    m.board = { kind: 'ring', phase: 'go', x: sx, z: sz, D };
    await m.at(sx, sz, 'Put it down and ring', { r: 1.1, y });
    const box_ = bagMesh(m, b => { b.box(0, 0, 0, .42, .28, .34, 0xc68b59, { id: 170 }); b.box(0, .002, 0, .07, .285, .345, 0xf1e3c0, { id: 172 }); });
    box_.position.set(D.x + fx * .55, y, D.z + fz * .55);
    box_.rotation.y = D.yaw + rr(-.2, .2);
    parcels.push(box_);
    S.bell?.(D.x, D.z);
    P().man.play('give', { fade: .12 });
    setTimeout(() => P().man.stop?.(.15), 420);
    word('DING DONG!', D.x, y + 2.6, D.z, '#ffd23f', 1.1);
    if (D.dog) { S.woof?.(D.x, D.z); word('WOOF!', D.x + fz * 2, y + 1.2, D.z - fx * 2, '#ff7a6b', 1.2); }
    const T = D.wait ?? lerp(4.2, 2.8, clamp(k)), mt = m.meter('door', 'The door opens', 1); let t = T;
    m.goal('Get out of sight!');
    m.board.phase = 'hide';
    await m.until(dt => { t -= dt; mt.v = t / T; mt.c = t < 1.2 ? 'bad' : 'warn'; return t <= 0; });
    m.noMeter('door');
    // somebody comes out
    S.clunk();
    const a = m.actor(D.id, D.x + fx * .25, D.z + fz * .25, D.yaw, { ...(D.tint ? { tint: D.tint } : {}), y, ghost: 1 });
    a.brain = null; a.nm = D.nm || ''; a.susp = 0; a.state = 'walk';
    const R0 = D.range ?? lerp(13, 17, clamp(k)), FV = D.fov ?? .72;
    a.cone = { R: R0, F: FV };
    a.free = 1;
    a.go([[D.x + fx * .95, D.z + fz * .95]], 1.1);
    const LOOK = D.look ?? lerp(4.6, 6.2, clamp(k)); let q = 0, sus = 0, spotted = false;
    const light = fxOn(m, f => { f.quad(D.x + fx * 1.4, y + .05, D.z + fz * 1.4, 4.2, 4.2, 0, [1, .8, .45], .7, { flat: 0 }); f.quad(D.x + fx * .08, y + 1.1, D.z + fz * .08, 1.2, 2.2, 4, [1, .85, .5], .6, { up: 1 }); });
    const eye = m.meter('eye', 'Seen');
    m.board.phase = 'wait';
    await m.until(dt => {
      q += dt;
      const f = clamp((q - .7) / (LOOK - .7)), an = D.yaw + sin(f * PI * 2 * (D.turns ?? 1)) * (D.sweep ?? 1.25);
      if (q > .7) a.yaw = a.want = an;
      const p = P(), dx = p.x - a.x, dz = p.z - a.z, d = hyp(dx, dz), w = Math.abs(wrap(Math.atan2(dx, dz) - a.yaw));
      const v = d < R0 * (p.sneak ? .8 : 1) && w < FV && Math.abs(p.y - a.y) < 4 && sees({ x: a.x, y: a.y, z: a.z }, { x: p.x, y: p.y, z: p.z }, 1.6, p.sneak ? .7 : 1.35) || d < 1.8;
      sus = clamp(sus + (v ? lerp(2.4, 1.1, clamp(d / R0)) : -.5) * dt);
      a.susp = sus; eye.v = sus; eye.c = sus > .5 ? 'bad' : sus > .2 ? 'warn' : '';
      if (sus >= 1) { spotted = true; return true; }
      return q > LOOK;
    });
    m.noMeter('eye');
    a.cone = null;
    if (spotted) {
      left--; show(); S.alert(); a.face(P());
      shout(a, D.angry || pick(['YOU! From the poster!', 'Thief! Take your parcel!', 'Get away from my door!']), 2.2);
      emit('buzz', 250);
      m.st.seen = (m.st.seen || 0) + 1;
      if (left <= 0) { m.fail(o.why || 'Half the lane has seen the man from the poster'); await m.sleep(1); }
      await m.sleep(1.8);
    } else {
      a.go([[D.x + fx * .6, D.z + fz * .6]], .8);
      a.play('kneel', { fade: .2 });
      await m.sleep(.7);
      box_.removeFromParent();
      shout(a, D.say, 2.6);
      S.ok();
      await m.sleep(D.pause ?? 2.2);
    }
    a.play(null);
    a.go([[D.x - fx * .3, D.z - fz * .3]], 1.3);
    await m.sleep(.9);
    m.drop(a);
    light();
    S.clunk();
    i++;
    D.after?.();
  }
  m.board = null;
  m.noMeter('luck');
}
