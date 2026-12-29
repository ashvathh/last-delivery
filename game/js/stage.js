// One night only: a stage, a prompter, four things a ghost can do, and a house full of people who paid.
import { G, rr, pick, emit } from './state.js';
import { I } from './input.js';
import { hud, toast, word, choose, narrate } from './hud.js';
import { S } from './sfx.js';
import { clamp, damp, lerp } from './people.js';
import { P } from './kit.js';
import { board, box, disc, text, dots, INK, PAPER, SAF, RED, TEAL, GOLD } from './board.js';
import { room, picture } from './rooms.js';
import { nid } from './bag.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
// painted cloths for the back of the stage
export const CLOTHS = {
  sea(g, w, h, lamp = 1) { const G2 = g.createLinearGradient(0, 0, 0, h); G2.addColorStop(0, '#1f2a5a'); G2.addColorStop(.6, '#5a4a8a'); G2.addColorStop(.62, '#22466b'); G2.addColorStop(1, '#163049'); g.fillStyle = G2; g.fillRect(0, 0, w, h); g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(w * .2, h * .2, h * .09, 0, 7); g.fill(); g.strokeStyle = '#17121f'; g.lineWidth = .05; g.stroke(); g.fillStyle = '#2b2440'; g.beginPath(); g.moveTo(w * .52, h * .66); g.quadraticCurveTo(w * .75, h * .46, w * .98, h * .66); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f3e6c8'; g.beginPath(); g.moveTo(w * .72, h * .56); g.lineTo(w * .735, h * .2); g.lineTo(w * .785, h * .2); g.lineTo(w * .8, h * .56); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d2342a'; for (const y of [.28, .42]) g.fillRect(w * (.733 - (y - .2) * .035), h * y, w * (.054 + (y - .2) * .07), h * .06); g.fillStyle = lamp ? '#ffd23f' : '#3a3f55'; g.fillRect(w * .735, h * .13, w * .05, h * .07); g.strokeRect(w * .735, h * .13, w * .05, h * .07); if (lamp) { g.globalAlpha = .4; g.fillStyle = '#ffe9a0'; g.beginPath(); g.moveTo(w * .74, h * .165); g.lineTo(0, h * .0); g.lineTo(0, h * .42); g.closePath(); g.fill(); g.globalAlpha = 1; } g.strokeStyle = '#8fd6ea'; g.lineWidth = .035; for (let i = 0; i < 26; i++) { const x = (i * 37 % 100) / 100 * w, y = h * (.68 + (i * 53 % 30) / 100); g.beginPath(); g.arc(x, y, h * .03, PI * 1.1, PI * 1.9); g.stroke(); } },
};
const POSE = { up: ['lampUp', 'LIFT THE LAMP'], left: ['weep', 'WEEP'], right: ['accuse', 'POINT'], down: ['kneel', 'KNEEL'] };
const ICON = {
  up(g, x, y, s) { disc(g, x, y - s * .35, s * .22, GOLD, 3); g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.moveTo(x, y - s * .1); g.lineTo(x, y + s * .5); for (const a of [-1, 1]) { g.moveTo(x + a * s * .34, y - s * .55); g.lineTo(x + a * s * .48, y - s * .7); } g.stroke(); },
  left(g, x, y, s) { g.lineWidth = 4; g.strokeStyle = INK; disc(g, x, y - s * .1, s * .34, '#fff', 4); g.fillStyle = '#3a86ff'; for (const a of [-1, 1]) { g.beginPath(); g.ellipse(x + a * s * .14, y + s * .14, s * .07, s * .16, 0, 0, 7); g.fill(); } g.beginPath(); g.arc(x, y + s * .16, s * .13, PI, 0); g.stroke(); },
  right(g, x, y, s) { box(g, x - s * .5, y - s * .16, s * .5, s * .34, '#d9a066', 4, 5); box(g, x - s * .04, y - s * .16, s * .54, s * .16, '#d9a066', 4, 6); },
  down(g, x, y, s) { disc(g, x - s * .04, y - s * .42, s * .17, '#fff', 4); g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.moveTo(x - s * .04, y - s * .22); g.lineTo(x - s * .06, y + s * .16); g.lineTo(x + s * .26, y + s * .16); g.lineTo(x + s * .26, y + s * .5); g.moveTo(x - s * .06, y + s * .16); g.lineTo(x - s * .1, y + s * .5); g.lineTo(x - s * .42, y + s * .5); g.stroke(); },
};
const ARROW = { up: '▲', left: '◀', right: '▶', down: '▼' };

export function theatre(m, o = {}) {
  const R = room(m, 'stage', { w: 13, d: 7, h: 5.2, wall: 0x6b2737, wall2: 0x4b1826, floor: 0xb07a45, floor2: 0x7a4f2a, name: 'Natraj Talkies', cam: { dist: 13.6, up: 4.5, ty: 1.35, fov: 35, k: .16 }, start: [0, 0], light: o.light ?? 1.35,
    put: [['crates', -5.3, -2.2, .3], ['ladder', 5.6, -3.1, 0, { h: 3.4 }]],
    build(b, sld) {
      // the front of the stage, footlights, curtains bunched at the sides
      b.box(0, -1.1, 3.62, 13.4, 1.1, .16, 0x5b2a1c, { id: 1110 });
      for (let i = 0; i < 9; i++) { const x = -5.2 + i * 1.3; b.lathe(x, .0, 3.45, [[.16, 0], [.16, .1], [.05, .18]], 9, 0xffd23f, { id: 1111 }); b.ball(x, .16, 3.38, .06, 0xfff2c0, { k: 5, id: 1112 }); }
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.lathe(s * (6.3 - i * .24), 0, 2.7 - i * .05, [[.2, 0], [.16, 2.2], [.2, 5.2]], 8, i % 2 ? 0xb3202c : 0x8c1c2a, { id: 1113 + i % 2 });
      for (let i = 0; i < 13; i++) { const x = -6 + i; b.lathe(x, 4.35, 2.8, [[.02, 0], [.5, .35], [.52, .9]], 10, i % 2 ? 0xb3202c : 0x8c1c2a, { id: 1115 + i % 2, sz: .4 }); }
      b.box(0, 5.1, 2.8, 13.4, .3, .3, 0xffd23f, { id: 1117 });
      // the hall below: rows of seats going away into the dark towards us
      b.box(0, -1.4, 8.4, 15, .3, 9.4, 0x2a1c2c, { id: 1118 });
      for (let r = 0; r < 4; r++) for (let i = -5; i <= 5; i++) { if (i === 0) continue; b.box(i * 1.05, -1.1, 5.4 + r * 1.25, .8, .86, .12, 0x7a2232, { id: 1119 + r }); }
      sld(0, 3.55, 7, .3, 0, 0, 3);
    } });
  R.cloth = null;
  R.hang = (lamp = 1) => { R.cloth?.removeFromParent(); R.cloth = picture(m, (g, w, h, done) => { CLOTHS.sea(g, w, h, lamp); done(); }, 9.4, 4, R.X, R.y + .35, R.Z - 3.36, 0, { res: 70, lit: 1 }); };
  R.hang(1);
  // backs of heads
  R.house = [];
  const IDS = ['m1', 'w1', 'm3', 'w3', 'm5', 'w2', 'm2', 'w5', 'm6', 'w4'];
  let n = 0;
  for (let r = 0; r < (o.rows ?? 3); r++) for (let i = -5; i <= 5; i++) { if (i === 0 || (i * 7 + r * 5) % 4 === 1) continue; const a = R.actor(IDS[n++ % 10], i * 1.05, 5.05 + r * 1.25, PI, { y: R.y - 1.1, ghost: 1 }); a.brain = null; a.free = 1; a.fy = R.y - 1.1; a.play('sit', { at: rr(0, 4) }); R.house.push(a); }
  return R;
}
// spotlight that goes where it is told
export function spot(m, R) { const q = { x: 0, z: 0, X: 0, Z: 0, on: 1, r: 1.7 }; const f = fx => { if (!q.on) return; q.x = damp(q.x, q.X, 4, G.dt || .016); q.z = damp(q.z, q.Z, 4, G.dt || .016); fx.quad(R.X + q.x, R.y + .03, R.Z + q.z, q.r * 2.2, q.r * 1.7, 0, [1, .95, .7], .75, { flat: 0 }); fx.quad(R.X + q.x, R.y + .035, R.Z + q.z, q.r * 2, q.r * 1.5, 3, [1, 1, .85], .8, { flat: 0 }); }; (G.fxq ||= []).push(f); const off = () => { const i = G.fxq.indexOf(f); if (i >= 0) G.fxq.splice(i, 1); }; m.un.push(off); q.off = off; return q; }

// A script. cues: ['say', who, text, opts] · ['go', x, z] · ['pose', 'up', line] · ['ask', text, [lines], right] · ['do', fn]
export async function perform(m, R, cues, o = {}) {
  const hall = m.meter('hall', 'The house'); let v = o.start ?? .5, show = null, B = null, ft = 0, fc = '';
  const L = spot(m, R), k = o.lvl ?? .6, set = d => { v = clamp(v + d); if (d > 0) { S.clap(d > .08 ? 14 : 5, .16); for (const a of R.house) if (Math.random() < .3) a.play('happy', { fade: .2 }); setTimeout(() => R.house.forEach(a => { if (!a.dead) a.play('sit', { fade: .4 }); }), 1500); } else { S.no(); G.cam.add(.25); } };
  const u = m.tick(dt => { hall.v = damp(hall.v, v, 5, dt); hall.c = v < .25 ? 'bad' : v < .45 ? 'warn' : ''; hall.n = v > .85 ? 'The house: in love' : v > .6 ? 'The house: leaning in' : v > .35 ? 'The house: polite' : 'The house: coughing'; ft -= dt; if (v <= 0) m.fail(o.why || pick(['Somebody threw a shoe. It was a good shoe', 'The house has gone to buy peanuts'])); });
  const card = (draw, w = 640, h = 132) => board(m, w, h, draw, { at: 'low', u: 52 });
  P().noRide = 1;
  hud.few = 'y';
  try {
    for (const c of cues) {
      if (c[0] === 'say') { await m.say(c[1], c[2], { auto: true, ...(c[3] || {}) }); }
      else if (c[0] === 'do') await c[1](v);
      else if (c[0] === 'cut') { P().locked = true; try { await c[1](v); } finally { P().locked = false; } }
      else if (c[0] === 'go') {
        L.X = c[1]; L.Z = c[2]; L.on = 1;
        m.goal(c[3] || 'Into the light!');
        const T = c[4] ?? lerp(5, 3.4, k); let t = T;
        m.board = { kind: 'stage', go: [R.X + c[1], R.Z + c[2]] };
        const mt = m.meter('cue', 'Your cue', 1);
        const ok = await m.until(dt => { t -= dt; mt.v = t / T; mt.c = t < 1.3 ? 'bad' : ''; return hyp(P().x - R.X - c[1], P().z - R.Z - c[2]) < 1 ? 'ok' : t <= 0 ? 'late' : false; });
        m.noMeter('cue');
        set(ok === 'ok' ? .05 : -.13);
        if (ok !== 'ok') toast('Late! They noticed', 'red', 1.6);
        P().man.stop(.2);
      } else if (c[0] === 'pose') {
        const want = c[1], T = c[3] ?? lerp(3.6, 2.2, k); let t = T, got = null, done = 0;
        P().locked = true;
        hud.stick = 'Strike a pose: ' + Object.entries(POSE).map(([d, p]) => `${ARROW[d]} ${p[1].toLowerCase()}`).join('  ');
        P().yaw = o.yaw ?? .25;
        m.goal('Do what the script says!');
        m.board = { kind: 'stage', want };
        B = card((g, tt) => {
          box(g, 5, 5, 630, 122, PAPER, 6, 10);
          dots(g, 9, 9, 622, 114, '#e6d9b8', 9, 1.6);
          let fs = 24; g.font = `800 ${fs}px "Baloo 2"`; const tw = g.measureText(c[2]).width; if (tw > 584) fs = Math.max(15, fs * 584 / tw); text(g, c[2], 28, 34, fs, INK, { a: 'left', f: '"Baloo 2", sans-serif', w: 800 });
          box(g, 26, 60, 588 * clamp(t / T), 12, t < .9 ? RED : TEAL, 0, 4);
          ['up', 'left', 'right', 'down'].forEach((d, i) => { const x = 100 + i * 146, on = got === d; box(g, x - 64, 80, 128, 42, on ? d === want ? '#43c06d' : '#ff7a6b' : '#fff', 4, 8); ICON[d](g, x - 34, 101, 28); text(g, ARROW[d], x + 28, 102, 24, INK, { f: 'sans-serif', w: 800 }); });
          void tt;
        });
        await m.until(dt => {
          if (got) { done += dt; return done > 1.05; }
          t -= dt;
          const d = Math.abs(I.mx) > .6 && Math.abs(I.mx) >= Math.abs(I.my) ? I.mx < 0 ? 'left' : 'right' : Math.abs(I.my) > .6 ? I.my > 0 ? 'up' : 'down' : null;
          if (d && t < T - .25) { got = d; P().man.play(POSE[d][0], { fade: .12 }); if (d === want) { set(t > T * .5 ? .1 : .07); S.ok(); word(pick(['OOOH!', 'AAH!', 'WAH!', '…gasp!']), R.X + rr(-3, 3), R.y + .6, R.Z + 5, '#ffd23f', 1.1); emit('buzz', 50); } else { set(-.12); word(pick(['…eh?', 'PFFT!', 'Ha ha!']), R.X + rr(-3, 3), R.y + .6, R.Z + 5, '#ff7a6b', 1.1); } }
          if (t <= 0 && !got) { got = 'none'; set(-.14); toast('The silence was not in the script', 'red', 1.8); }
          return false;
        });
        B.close();
        hud.stick = '';
        P().locked = false;
        await m.sleep(.15);
        P().man.stop(.3);
      } else if (c[0] === 'ask') {
        m.board = { kind: 'ask', right: c[3] };
        P().locked = true;
        if (c[1]) toast(c[1], 'gold', 4);
        const i = await choose(c[2], m.dead);
        P().locked = false;
        set(i === c[3] ? .12 : c[4]?.[i] ?? -.05);
        await m.say('vetri', c[2][i], { auto: true, kind: 'shout' });
        if (c[5]?.[i]) await m.say(...c[5][i]);
      }
      m.board = null;
    }
  } finally { u(); B?.close(); m.noMeter('hall'); m.noMeter('cue'); L.off(); hud.stick = hud.few = ''; P().locked = false; m.board = null; }
  void show; void fc; void ft; void narrate; void nid; void cos; void SAF;
  return v;
}
