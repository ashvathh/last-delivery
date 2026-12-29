// Chapter 10, second half: a lady at a bus stop, a lamp, one rupee, and a red bicycle.
import { G, rr, pick, emit } from './state.js';
import { mission, cine, message } from './story.js';
import { live } from './marks.js';
import { toast, word, narrate, fade, shout, hud, choose, page } from './hud.js';
import { S, play } from './sfx.js';
import { ground, land } from './phys.js';
import { nearest, place, route } from './map.js';
import { life } from './life.js';
import { clamp, lerp, damp, wrap } from './people.js';
import { bikeAt, ladderRoof, foot, kerb } from './ch1.js';
import { free } from './tales.js';
import { noMap, P, letter, bagMesh, solid, hyp, quiet, night, spot } from './kit.js';
import { pillai, thomas } from './ch4.js';
import { wear } from './wear.js';
import { isle } from './isle.js';
import { lamp2 } from './dark.js';
import { aboard, channel } from './sea.js';
import { onBike } from './ch3.js';
import { shoot } from './ch9.js';
import { pen, strokes } from './pen.js';
import { today, PIL, JUDGE, lady, count, sack, hug, onCar, halves, banks } from './ch10.js';
import { picture } from './rooms.js';
import { roof9 } from './ch9b.js';
import { strike } from './strike.js';
import { bicycle } from './kayal.js';
import { toy } from './rails.js';
import { ONE } from './naya.js';
import { Pal, eyes } from './bots.js';
import { Elephant } from './rails.js';
import { goat } from './goat.js';
import { I } from './input.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, phone = { kind: 'phone' }, Y0 = 1.3;
const YT = (x, z) => ground(x, z, land(x, z) + 3, .4);
const HUTS = () => { const L = [[24, 770], [20, 822], [70, 778], [62, 818], [36, 762]], used = new Set(); return L.map(([x, z]) => { let b = null, bd = 1e9; for (const h of isle.huts) { if (used.has(h) || h.w > 8.5 || h === live.ikeep) continue; const d = hyp(h.x - x, h.z - z); if (d < bd) { bd = d; b = h; } } used.add(b); return b; }); };
const POSTDOOR = () => live.ipost.door, HERS = () => HUTS()[1], JET = [-60, 716];
const CH = (a, x) => ({ actor: a, name: 'Granny Chellam', ...x });

// ===================================================================== 6. WHAT IS YOUR NAME
const TUNE = [392, 440, 523, 440, 392, 330, 392, 0, 294, 330, 392, 330, 294, 262, 0, 0];
const WAY = () => { const [px, pz] = POSTDOOR(), h = HERS(); return [
  [-41, 735, 'Fish. THERE it is. I told you that it would smell of fish.'], [10, 752, 'Somebody used to SHOUT along here. About a goat. …I think that it was me.'],
  [live.ibanyan[0] - 5, live.ibanyan[1] - 5, 'There is the TREE! They have put a light in it. We only do that for weddings.'], [px + 1.6, pz, 'That is a red door. She painted it twice. The first red was the WRONG red.'],
  [h.door[0] + sin(h.rot) * 1.7, h.door[1] + cos(h.rot) * 1.7, ''],
]; };
// lamps in windows that have been dark for thirty years
function homes(m, all) { const L = isle.huts.filter(h => h !== live.ikeep).map(h => ({ h, k: all ? 1 : 0, on: all ? 1 : 0, p: rr(0, 9) })); m.tick(dt => { for (const q of L) { if (!q.on && hyp(q.h.x - P().x, q.h.z - P().z) < 24) { q.on = 1; S.ui(1); } if (q.on) q.k = Math.min(1, q.k + dt * .7); } }); G.fxq.push(fx => { for (const q of L) if (q.k > 0) { const h = q.h, f = q.k * (.86 + .14 * sin(G.time * 5 + q.p)), x = h.door[0] + sin(h.rot) * .5 + cos(h.rot) * 1.1, z = h.door[1] + cos(h.rot) * .5 - sin(h.rot) * 1.1, y = h.y + 1.7; const D = G.cam.c.position, near = clamp((hyp(D.x - x, D.z - z) - 2.5) / 8); fx.quad(x, y, z, (1 + 3.4 * near) * f, (1 + 3.4 * near) * f, 0, [1, .68, .3], .2 + .55 * near); fx.quad(x, y, z, .22 + .28 * near, .26 + .34 * near, 0, [1, .95, .7], q.k); } }); G.fxq.push(fx => { const [x, z] = live.ibanyan, y = YT(x, z); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 2 + i * .32, w = .8 + .2 * sin(G.time * 3 + i); fx.quad(x + cos(a) * r, y + 3.6 + (i * 7 % 5) * .5, z + sin(a) * r, 1.6 * w, 1.6 * w, 0, [1, .75, .35], .8); fx.quad(x + cos(a) * r, y + 3.6 + (i * 7 % 5) * .5, z + sin(a) * r, .28, .32, 0, [1, 1, .85], 1); } }); return L; }
mission({
  id: 'e6', main: 1, scoped: 1, title: 'What Is Your Name?', sub: 'Number twenty-nine, and number forty-one', pay: 2900, rep: 168, music: 'tender', endText: 'FORTY-ONE!', load: ['w2', 'm4', 'joseph', 'm1', 'w3', 'w4', 'm5', 'kamala'],
  giver: () => { const n = kerb(61.6, -46); return { x: n.px, z: n.pz, name: 'The bus stop', icon: '9' }; },
  stages: [
    {
      at: () => { const n = kerb(61.6, -46); return { x: n.px, z: n.pz + 2, yaw: 0, hour: 21.6, rain: 0 }; }, quiet: 1, run: async m => {
        await fade(1, .25); today(m, 21.6, .06); life.traffic = .1; m.noBike = 1; if (P().car) P().leave(true); const n = kerb(61.6, -46), f = n.yaw, c = cos(f), s = sin(f), at = (r, u) => [n.px + c * r + s * u, n.pz - s * r + c * u], w = (r, y, u) => { const q = at(r, u); return [q[0], y, q[1]]; }; bikeAt(...at(-6, 2.6), f + PI / 2);
        const [bx, bz] = at(1.6, -.5); bagMesh(m, b => { b.at(bx, Y0, bz, f); b.tube([0, 0, 0], [0, 2.9, 0], .06, 6, 0x6f7a86, { id: 2510 }); b.box(0, 2.35, 0, .9, .9, .06, 0xd2342a, { id: 2511 }); b.box(-1.7, .42, -.1, 1.9, .07, .5, 0x8a5a34, { id: 2512 }); for (const e of [-1, 1]) b.box(-1.7 + e * .8, 0, -.1, .08, .42, .42, 0x23232b, { id: 2513 }); b.egg(0, 2.98, .1, .16, .1, .16, 0xffe6a8, { n: 9, m: 6, id: 2514, k: 2 }); }); picture(m, (g, w, h) => { g.fillStyle = '#fff3d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#17121f'; g.font = `900 ${h * .8}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('9', w / 2, h * .56); }, .74, .74, bx + s * .05, Y0 + 2.8, bz + c * .05, f); spot(m, [bx, Y0 + 3.6, bz], [bx, Y0, bz], -1.2, .14); G.fxq.push(fx => fx.quad(bx, Y0 + 2.98, bz, 3, 3, 0, [1, .8, .45], .7));
        const g = lady(m, 8, ...at(-.1, -.3), f); g.free = 1; g.fy = g.y; g.play('sit', { fade: .01 }); g.lift = .02; const [gx, gz] = [g.x, g.z]; m.tick(() => { g.x = gx; g.z = gz; }); P().put(...at(-1.7, 1.1), f + PI - .9); fade(0, .5); const G9 = x => CH(g, x);
        await m.scene(async () => {
          shoot(w(4.6, 2.7, 4.4), w(-.1, 2, -.2), 44, w(3.6, 2.5, 3.8), w(-.1, 1.95, -.2), 40, 9);
          await m.lines([
            ['w2', 'Is this the queue for the bus?', G9({ mood: 'happy' })],
            ['vetri', 'It is, Granny. Where does yours go?', { mood: 'calm' }],
            [() => shoot(w(1.5, 2.15, 1.9), w(-.1, 1.85, -.3), 34, w(1.3, 2.1, 1.7), w(-.1, 1.87, -.3), 31, 9)],
            ['w2', 'To the SEA, dear. Then it smells of fish. And then there is a tree.', G9({ mood: 'happy' })],
            ['vetri', 'They told me that you have forgotten your name.', { mood: 'worry' }],
            ['w2', 'Not FORGOTTEN. I have put it somewhere. For years they have called me “dear”. And “Granny”. And “mind the step”.', G9({ mood: 'calm' })],
            ['w2', 'One does not like to ask.', G9({ mood: 'sad' })],
            [() => cine.near(P(), 12, 1.25, 1.62, { fov: 30 })],
            ['w2', 'She must sign with her own name, young man. And she must KNOW that it is hers. Otherwise it is only ink.', { kind: 'phone', name: 'The Judge', mood: 'worry' }],
            ['vetri', 'There is another number nine tonight, Granny. It goes from the pier. It floats.', { mood: 'sly' }],
            [() => shoot(w(1.5, 2.15, 1.9), w(-.1, 1.85, -.3), 34)],
            ['w2', 'Does it stop at the TREE?', G9({ mood: 'shock' })],
            ['vetri', 'Tonight it does.', { mood: 'calm' }],
            ['w2', '…You have cold hands. You want to EAT something.', G9({ mood: 'worry' })],
          ]);
        });
        await fade(1, .35);
      },
    },
    {
      at: { x: -120, z: 425, yaw: 0, hour: 21.85, rain: 0 }, quiet: 1, music: 'tender', run: async m => {
        await fade(1, .1); today(m, 21.85, .05); for (const a of [...m.actors]) m.drop(a); const b = aboard(m, -140, 446, .4, { color: 0x1d6fa5, end: [JET[0], JET[1], 0] }), g = lady(m, 8, b.x, b.z, 0); g.ghost = 1; g.free = 1; g.car = b; g.seat = [0, .34, 1.35]; g.man.play('sit', { fade: .01 }); const L1 = live.light, L2 = live.ilight; isle.lit = 1; isle.hand = 1; m.un.push(() => { isle.hand = 0; isle.lit = 1; lamp2.on = 0; }); isle.beam = Math.atan2(P().x - L2.x, P().z - L2.z); let sw = 0; m.tick(dt => { sw += dt; if (!m.st.ten) isle.beam += dt * .5; }); fade(0, .5);
        m.chat([[1.5, 0], ['w2', 'I have not been on this bus before. It is very DAMP.', CH(g, { kind: '' })], [2, 0], ['vetri', 'Do you remember when you left, Granny?', { auto: true }], [.5, 0], ['w2', 'They said ONE bag each. I took my spoon. A good spoon is hard to find.', CH(g, { kind: '' })], [1, 0], ['w2', 'Nobody shouted. I thought: if somebody would only SHOUT.', CH(g, { kind: '' })]]);
        await channel(m, [[-128, 482], [-104, 516], [-118, 552], [-92, 584]], { goal: (i, n) => 'Take her across. Follow the lamp', r: 10 });
        const big = { a: 0, b: 0 }, BG = fx => { for (const [l, k, y] of [[L2, big.a, (L2.y || 30) + 1.7], [L1, big.b, (L1.y || 40) + 1]]) if (k > .02) { fx.quad(l.x, y, l.z, 150 * k, 150 * k, 0, [1, .82, .45], .55 * k); fx.quad(l.x, y, l.z, 46 * k, 46 * k, 0, [1, .95, .75], .95 * k); fx.quad(l.x, y, l.z, 13 * k, 13 * k, 0, [1, 1, 1], k); } }; G.fxq.push(BG);
        m.st.ten = 1; await m.scene(async () => {
          G.hour = 22; P().car.v *= .3; const face = (l, k) => { const a = Math.atan2(l.x - P().x, l.z - P().z); const D = hyp(l.x - P().x, l.z - P().z), h = 1.6 + ((l.y || 30) - 1.6) * .55; shoot([P().x - sin(a) * 9 + cos(a) * 2.6, 3.4, P().z - cos(a) * 9 - sin(a) * 2.6], [P().x + sin(a) * D, h, P().z + cos(a) * D], 30, [P().x - sin(a) * 8 + cos(a) * 2.4, 3.2, P().z - cos(a) * 8 - sin(a) * 2.4], [P().x + sin(a) * D, h, P().z + cos(a) * D], 25, 6); void k; }; face(L2);
          isle.beam = Math.atan2(L1.x - L2.x, L1.z - L2.z); lamp2.a = Math.atan2(L2.x - L1.x, L2.z - L1.z); lamp2.reach = 320; lamp2.dip = 12; const blink = async (o, k) => { for (const d of [.7, .7, .3]) { o(1); S.ui(k); await m.sleep(d); o(0); await m.sleep(.28); } o(1); };
          await m.lines([['w2', 'What time is it, dear?', CH(g, { mood: 'calm' })], ['vetri', 'Ten o’clock.', { mood: 'calm' }]]); await blink(v => { isle.lit = v ? 1 : .05; big.a = v ? 1 : 0; }, 1); lamp2.on = 1; face(L1); await m.sleep(.6); await blink(v => { lamp2.on = v ? 1 : .05; big.b = v ? 1 : 0; }, 0); await m.sleep(.6);
          onCar(P().car, [1.15, 1.75, 2.95], [0, 1.32, 1.3], 30);
          await m.lines([['w2', 'There. They are saying good night to each other. They always did that at ten. I used to shut my door by it.', CH(g, { mood: 'happy' })], ['vetri', '…You remember your DOOR?', { mood: 'shock' }], ['w2', 'Well, of COURSE I remember my door. It is only the NAME that I have lost. It is on the other side of it.', CH(g, { mood: 'calm' })]]);
        });
        m.st.ten = 0; isle.hand = 0; G.fxq.splice(G.fxq.indexOf(BG), 1); for (const [i, q] of TUNE.slice(0, 7).entries()) setTimeout(() => S.hum(q, .07), 400 + i * 420); m.chat([[.4, 0], ['vetri', '(She is humming. She does not know that she is humming.)', { auto: true }]]);
        await channel(m, [[-106, 620], [-78, 648], [-66, 668]], { goal: () => 'Take her in to the jetty', r: 10 }); await fade(1, .4); P().stay = false; P().leave(true); m.dropCar(b); P().put(JET[0], JET[1], .6, YT(...JET));
      },
    },
    {
      at: () => ({ x: JET[0], z: JET[1], yaw: .6, hour: 22.3, rain: 0 }), quiet: 1, music: 'silence', run: async m => {
        await fade(1, .1); today(m, 22.3, 0); life.traffic = 0; m.noBike = 1; for (const a of [...m.actors]) m.drop(a); if (P().car) { P().stay = false; P().leave(true); } P().put(JET[0], JET[1], .6, YT(...JET)); G.cam.snap(.6); homes(m); const W = WAY(), g = lady(m, 8, JET[0] + .8, JET[1] + .3, .6); g.free = 1; g.ghost = 1; g.play(null); let i = 0, best = 1e9, k = .15, nt = 0, ni = 0, off = 0, cold = 0, sat = 0; const mt = m.meter('hum', 'Her song', .15);
        // whoever has come home already, trying their keys
        const F = [['m1', 24, 770, 'It FITS! The key FITS!'], ['w3', 70, 778, 'Thirty years! Who left the TAP on?'], ['m5', 62, 818, 'There is a TREE in my kitchen! …I like it.'], ['w4', 36, 762, 'Mother! It still SQUEAKS!']], H = HUTS(); [0, 2, 3, 4].forEach((h, j) => { const q = H[h], [id, , , t] = F[j], x = q.door[0] + sin(q.rot) * .9, z = q.door[1] + cos(q.rot) * .9, a = m.actor(id, x, z, q.rot + PI, { y: YT(x, z) }); a.brain = null; a.play('hips'); a.sayit = t; });
        m.tick(dt => {
          const p = P(); I.run = false; const v = Math.hypot(p.vx, p.vz), cap = 1.75; if (v > cap && !p.air) { p.vx *= cap / v; p.vz *= cap / v; p.sp = Math.min(p.sp, cap); } I.jump = false;
          const tx = p.x + cos(p.yaw) * .82, tz = p.z - sin(p.yaw) * .82, dx = tx - g.x, dz = tz - g.z, d = Math.hypot(dx, dz), q = 1 - Math.exp(-5 * dt); g.x += dx * q; g.z += dz * q; g.y = g.fy = YT(g.x, g.z); g.sp = d > .06 ? Math.min(1.7, v + .1) : 0; g.want = p.yaw; g.yaw += wrap(p.yaw - g.yaw) * (1 - Math.exp(-6 * dt));
          for (const a of m.actors) if (a.sayit && hyp(a.x - p.x, a.z - p.z) < 9) { shout(a, a.sayit, 3); a.sayit = null; a.play('happy'); }
        });
        fade(0, .6); m.goal('Take her arm. When she hums, you are going the right way'); toast('Her door is somewhere in the village. You have been there before, in somebody else’s shoes', '', 7); m.chat([[1, 0], ['w2', 'It smells of rope. That is only the BUS stop. We want fish.', CH(g, { kind: '' })]]);
        m.board = { kind: 'walk', get to() { return W[i]; } };
        await m.until(dt => {
          const p = P(), w = W[i], d = hyp(p.x - w[0], p.z - w[1]); if (d < best - .05) { best = d; off = Math.max(0, off - dt * 3); k = Math.min(1, k + dt * .3); } else if (p.sp > .4) { if (d > best + 2.5) off += dt; if (off > .6) k = Math.max(.05, k - dt * .55); if (off > 2.6 && cold <= 0) { cold = 7; best = d; off = 0; S.no(); m.chat([[.05, 0], ['w2', pick(['No, dear. It does not go like that.', 'It has stopped smelling of anything.', 'This is the wrong way round. I can feel it in my knees.']), CH(g, { kind: '' })]]); } } else k = Math.max(.12, k - dt * .04); cold -= dt; best = Math.min(best + dt * .25, d + 4);
          mt.v = k; mt.n = k > .75 ? 'Her song ♪♪♪' : k > .4 ? 'Her song ♪♪' : k > .18 ? 'Her song ♪' : 'Her song'; nt -= dt; if (nt <= 0 && p.sp > .4) { nt = .44; const f = TUNE[ni++ % TUNE.length]; if (f && k > .16) { S.hum(f, .03 + k * .1); if (k > .35 && f > 380) word('♪', g.x + rr(-.3, .3), g.y + 2 + rr(0, .4), g.z, '#ffd23f', .7); } }
          const R = i === W.length - 1 ? 1.6 : 4.4; if (d < R) { S.pick(); if (w[2]) m.chat([[.1, 0], ['w2', w[2], CH(g, { kind: '' })]]); i++; best = 1e9; off = 0; k = Math.min(1, k + .2); if (i === 3) m.chat([[5, 0], ['vetri', '(She said that. About the red. She remembers.)', { auto: true }]]); } sat += dt; return i >= W.length;
        });
        m.board = null; m.noMeter('hum'); m.goal(''); await m.sleep(.3); await fade(1, .3);
      },
    },
    {
      at: () => { const h = HERS(); return { x: h.door[0] + sin(h.rot) * 1.7, z: h.door[1] + cos(h.rot) * 1.7, yaw: h.rot + PI, hour: 22.6, rain: 0 }; }, quiet: 1, music: 'tender', run: async m => {
        await fade(1, .1); today(m, 22.6, 0); life.traffic = 0; m.noBike = 1; homes(m, 1); for (const a of [...m.actors]) m.drop(a); const h = HERS(), s = sin(h.rot), c = cos(h.rot), [dx, dz] = h.door, at = (r, u) => [dx + c * r + s * u, dz - s * r + c * u], y = YT(...at(0, 1.4)), w = (r, v, u) => { const q = at(r, u); return [q[0], y + v, q[1]]; }, g = lady(m, 8, ...at(-.25, 1.05), h.rot + PI); g.free = 1; g.y = g.fy = YT(g.x, g.z); P().put(...at(-1.6, 1.7), h.rot + PI - .7, YT(...at(-1.6, 1.7))); g.play('point'); fade(0, .6); const G9 = x => CH(g, x); spot(m, w(1.6, 3.4, 2.6), w(.4, 0, 1.4), -1.2, .07);
        const two = () => shoot(w(3.4, 1.9, 3), w(.1, 1.25, 1.1), 42, w(2.9, 1.8, 2.7), w(.1, 1.28, 1.1), 38, 9);
        await m.scene(async () => {
          two(); await m.sleep(1.2);
          await m.lines([
            ['w2', 'That step is too high. I told him. I SAID, the step is too high.', G9({ mood: 'happy' })],
            [() => { g.play('stand'); g.want = h.rot - .4; }],
            ['w2', '…This is my door.', G9({ mood: 'shock' })],
            [() => cine.near(P(), 12, 1.25, 1.62, { fov: 30 })],
            ['vetri', 'Number twenty-nine, Granny. It is a letter. It is for you.', { mood: 'calm' }],
            [() => { g.play('stand'); g.man.layer('hold', 'give', 'arms'); shoot(w(1.7, 1.75, 2.5), w(-.25, 1.4, 1), 34, w(1.5, 1.7, 2.3), w(-.25, 1.42, 1), 31, 8); }],
            ['w2', 'Mm. Yes. It is very well written.', G9({ mood: 'calm' })],
            [() => cine.near(P(), -10, 1.15, 1.62, { fov: 28 })],
            ['vetri', '(She is holding it upside down.)', { mood: 'sad' }],
          ]);
        });
        m.goal('What would the post lady have said?'); P().locked = true; const say = [['You are holding it upside down, Granny.', ['w2', 'I am NOT. I am looking at the back of it.', G9({ mood: 'angry' })]], ['Just put your thumb here.', ['w2', 'That is exactly what the last young man said. He had very clean shoes.', G9({ mood: 'calm' })]], ['My eyes are bad tonight. Shall I read it out, so that you can check it?', ['w2', '…Yes. For YOUR eyes. Sit.', G9({ mood: 'happy' })]]]; let left = say.slice();
        for (; ;) { m.board = { kind: 'ask', get want() { return left.indexOf(say[2]); } }; const n = left.length > 1 ? await choose(left.map(q => q[0]), m.dead) : 0; m.board = null; const q = left[n]; await m.scene(async () => { two(); await m.lines([['vetri', q[0], { mood: 'calm' }], q[1]]); }); if (q === say[2]) break; left = left.filter(v => v !== q); S.tick(); P().locked = true; }
        P().locked = false; m.goal('');
        await m.scene(async () => {
          cine.near(g, 10, 1.40, 1.42, { fov: 31 });
          await m.lines([['w2', 'Slowly, child. I like to hear where I live.', G9({ mood: 'happy' })]]);
        });
        await letter(m, ['The house above the well. One door, *blue*. One step, *too high*.', 'In it lives a lady who knows all of the songs, and who shouts at goats.', 'It is hers, and nobody can tell her that it is not.', 'It belongs to *CHELLAM*.', '(Written down for her by *K.*, because her eyes were bad that day.)'], { head: 'R 29' });
        await m.scene(async () => {
          cine.near(g, -8, 1.30, 1.42, { fov: 29 }); await m.sleep(1.2);
          await m.lines([
            ['w2', 'Chellam. …That is a nice name.', G9({ mood: 'calm' })],
            ['w2', 'Chellam. Chellam! CHELLAM! There is a goat in the BEANS!', G9({ mood: 'shock' })],
            ['w2', '…That is ME.', G9({ mood: 'sad' })],
            [() => cine.near(P(), 10, 1.15, 1.62, { fov: 28 })],
            ['vetri', 'Sign here, Granny Chellam.', { mood: 'happy' }],
            [() => cine.near(g, 10, 1.25, 1.42, { fov: 28 })],
            ['w2', '(very quietly) I cannot, child. I never learned. I held it upside down, so that nobody would see.', G9({ mood: 'sad' })],
            ['w2', 'That girl saw. She never said a word. She only said: “Come on MONDAY, Granny. I shall show you how it goes.”', G9({ mood: 'sad' })],
            ['w2', 'And there was no Monday.', G9({ mood: 'sad' })],
            [() => two()],
            ['vetri', 'It is Thursday. Would Thursday do?', { mood: 'calm' }],
            [() => { P().man.play('give'); }],
            ['w2', '…You will have to hold my hand. It has got the SHAKES.', G9({ mood: 'happy' })],
          ]);
        });
        m.goal('Write it with her. Push the way that the arrow points'); const say2 = { 1: 'It is a MOON!', 4: 'That is a gate. I had a gate.', 8: 'And that is a COMB!', 9: 'A walking stick.', 10: 'ANOTHER walking stick. Good. One can lose one.', 13: 'That is a little tent.' };
        await pen(m, 'CHELLAM', { title: 'R 29. The house above the well', line: 'Signed for by:', shaky: 2.6, speed: 230, hold: 2.6, on: n => { S.hum(TUNE.filter(Boolean)[(n - 1) % 13], .1); if (say2[n]) m.chat([[.02, 0], ['w2', say2[n], G9({ kind: '' })]]); } });
        m.goal(''); count(m, 40);
        await m.scene(async () => {
          cine.near(g, 8, 1.30, 1.42, { fov: 29 }); await m.sleep(1);
          await m.lines([
            ['w2', 'Is that what I LOOK like?', G9({ mood: 'shock' })],
            ['vetri', 'That is exactly what you look like.', { mood: 'happy' }],
            ['w2', '…I am quite LONG.', G9({ mood: 'happy' })],
            [() => two()],
            ['w2', 'Where is she? The girl with the red bicycle. I must show her. She will say that my moon is crooked.', G9({ mood: 'happy' })],
            [() => cine.near(P(), -10, 1.05, 1.62, { fov: 27 })],
            ['vetri', 'She had to go, Granny. She sent me.', { mood: 'sad' }],
            [() => cine.near(g, 10, 1.30, 1.42, { fov: 29 })],
            ['w2', 'Did she? …Well. You took your TIME.', G9({ mood: 'calm' })],
          ]);
        });
        m.noMeter('signed'); await fade(1, .4);
      },
    },
    {
      at: () => ({ x: isle.foot[0], z: isle.foot[1] - 3, yaw: 0, hour: 23.25, rain: 0 }), quiet: 1, music: 'tender', run: async m => {
        await fade(1, .1); today(m, 23.25, 0); m.noBike = 1; homes(m, 1); isle.lit = 1; for (const a of [...m.actors]) m.drop(a); const [x, z0] = isle.foot, z = z0 - 4.6, y = YT(x, z), t = thomas(m, x - .8, z, PI + .3, y), j = m.actor('joseph', x + .8, z, PI - .3, { y }); for (const a of [t, j]) { a.brain = null; a.play('folded'); } P().put(x, z - 2, 0, YT(x, z - 2)); spot(m, [x, y + 4, z - 1], [x, y, z - 1], -1.2, .13); fade(0, .5); const T = o => ({ actor: t, name: 'Thomas', ...o }), J = o => ({ actor: j, ...o }); const two = () => shoot([x - 3.6, y + 1.9, z - 4], [x, y + 1.4, z - .4], 44, [x - 3, y + 1.8, z - 3.6], [x, y + 1.42, z - .4], 40, 9);
        await m.scene(async () => {
          two();
          await m.lines([
            ['thomas', 'I know what it says. I wrote it. I only never knew who I was writing it to.', T({ mood: 'calm' })],
            [() => cine.near(t, 10, 1.2, 1.62, { fov: 29 })],
            ['thomas', '“One lamp. I do not own it. I only keep it. It belongs to whoever is LOOKING for it.”', T({ mood: 'sad' })],
            [() => cine.near(j, -10, 1.2, 1.62, { fov: 29 })],
            ['joseph', 'That is the first sensible thing that you have ever put on paper.', J({ mood: 'calm' })],
            ['thomas', 'Then you sign for it. You kept the other one.', T({ mood: 'calm' })],
            ['joseph', 'It is YOUR name on the front, you donkey.', J({ mood: 'angry' })],
            [() => { two(); }],
            ['vetri', 'There is room for two. She left a long line.', { mood: 'sly' }],
            [() => { t.play('give'); j.play('give'); S.stamp(); emit('buzz', 90); }],
          ]);
          await m.sleep(.6); S.stamp(); await m.sleep(.7);
        });
        count(m, 41); play('comic'); S.win(); word('FORTY-ONE!', undefined, 0, 0, '#ffd23f', 2.6); for (let i = 0; i < 5; i++) setTimeout(() => S.horn(P().x, P().z - 60, i % 2 ? 'boat' : 'auto'), 500 + i * 330); t.play('happy'); j.play('happy'); P().man.play('elated'); await m.sleep(2.8);
        await m.phone('kamala', [['kamala', 'Forty. One. FORTY-ONE! I have counted it FOUR times! With forty minutes to spare! Rosy is kissing a ROBOT!', { mood: 'happy' }], ['rosy', 'I am NOT! He had something on his FACE!', { mood: 'angry' }], ['kamala', 'It is done, Vetri. There is nothing left in the sack. Come HOME.', { mood: 'sad' }]]);
        m.noMeter('signed'); play('stealth'); await m.sleep(1.6);
        await m.phone('pillai', [
          ['pillai', 'My dear boy. I am so sorry to ring. I have not been QUITE honest. One gets into the way of it.', { mood: 'worry' }],
          ['vetri', 'Sir? It is all right. We have got all forty-one.', { mood: 'happy' }],
          ['pillai', 'Yes. There were forty-two.', { mood: 'sad' }],
          ['pillai', 'It was in the lining. It has not got a number. I found it a fortnight ago, and I have been trying to put it down ever since. I find that I cannot.', { mood: 'sad' }],
          ['vetri', '…Who is it for?', { mood: 'worry' }],
          ['pillai', 'It says: “To whoever you turn out to be.”', { mood: 'calm' }],
          ['pillai', 'It is HER handwriting, kanna.', { mood: 'sad' }],
        ]);
        await m.scene(async () => { cine.near(P(), 10, 1, 1.62, { fov: 25 }); await m.sleep(1.8); await m.lines([['joseph', 'Twenty past eleven, kanna. Take the FAST boat.', J({ mood: 'calm' })]]); }); await fade(1, .4);
      },
    },
  ],
  then() { fade(0, .4); P().put(JET[0], JET[1], PI, YT(...JET)); message('pillai', 'I am at home. The kettle is on. There seem to be a great many people on my roof. Do mind the ladder.'); },
});
// ===================================================================== 7. TO WHOEVER YOU TURN OUT TO BE
const ROOF7 = () => ladderRoof(-60, -80, 7, 8), WHARF = [-120, 425];
const lampQ = (fx, x, y, z, k = 1, p = 0) => { const D = G.cam.c.position, nr = clamp((Math.hypot(D.x - x, D.y - y, D.z - z) - 1.6) / 6); k *= .15 + .85 * nr; const f = k * (.86 + .14 * sin(G.time * 7 + p) * sin(G.time * 3.1 + p * 2)); fx.quad(x, y, z, 3.6 * f, 3.6 * f, 0, [1, .68, .28], .75); fx.quad(x, y, z, .36 * k, .42 * k, 0, [1, .96, .78], 1); };
const CROWD7 = [['rosy', .3, -2.7, 'hips'], ['kamala', 2.3, 1.3, 'folded'], ['zoya', -1.7, 2.1, 'talk1'], ['biju', -2.3, -1.6, 'happy'], ['m3', -2.6, 1.1, 'talk2', '#f6f3ec', 'Natraj'], ['selvi', .7, 2.6, 'look'], ['pintu', -.5, 1.9, 'happy', null, null, .8], ['w4', -1.2, -2.7, 'talk1', '#e0218a', 'Miss Philomena'], ['then', -3, -.2, 'folded']];
const party = (m, R) => { const A = CROWD7.map(([id, a, b, act, t, nm, sc]) => { const [x, z] = R.at(a, b), q = m.actor(id, x, z, 0, { y: R.y, ...(t ? { tint: { 2: t } } : {}), ...(sc ? { scale: sc } : {}) }); q.brain = null; q.free = 1; q.fy = R.y; const c = R.at(.4, 0); q.yaw = q.want = Math.atan2(c[0] - x, c[1] - z); if (nm) q.nm = nm; q.play(act, { fade: .01, at: rr(0, 3) }); return q; }); A.by = id => A.find(q => q.id === id); return A; };
const lanterns = (m, R) => { const Q = []; for (let i = 0; i < 9; i++) { const u = i / 8, a = R.at(-3.2, -3.2 + u * 6.4), b = R.at(3.1, -3.2 + u * 6.4); Q.push([a[0], R.y + 2.7 - sin(u * PI) * .45, a[1], i], [b[0], R.y + 2.7 - sin(u * PI) * .45, b[1], i + 3]); } G.fxq.push(fx => { for (const q of Q) lampQ(fx, q[0], q[1], q[2], .55, q[3]); }); const c = R.at(.4, .2); spot(m, [c[0], R.y + 4.4, c[1]], [c[0], R.y, c[1]], -1.2, .13); };
mission({
  id: 'e7', main: 1, scoped: 1, title: 'To Whoever You Turn Out to Be', sub: 'Number forty-two', pay: 1, rep: 200, music: 'chase', endText: 'DELIVERED', load: ['m4', 'rosy', 'raman', 'kamala', 'zoya', 'biju', 'm3', 'selvi', 'pintu', 'w4', 'then', 'm1', 'm5', 'w1', 'w3', 'w5'],
  giver: () => ({ x: JET[0], z: JET[1] - 6, name: 'The fast boat', icon: '!' }),
  stages: [
    {
      at: () => ({ x: JET[0], z: JET[1] - 6, yaw: PI, hour: 23.4, rain: 0 }), quiet: 1, run: async m => {
        await fade(1, .25); today(m, 23.4, 0); for (const a of [...m.actors]) m.drop(a); isle.lit = 1; aboard(m, -72, 656, PI + .5, { color: 0xf6c62f, end: [WHARF[0], WHARF[1], PI] }); const L = [[-104, 622], [-128, 588], [-104, 552], [-132, 518], [-112, 484], [-132, 452]];
        // every boat on the coast has come out to hold a lamp
        const B = []; L.forEach(([x, z], i) => { const q = L[i - 1] || [-72, 656], a = Math.atan2(x - q[0], z - q[1]); for (const s of [-1, 1]) { const b = m.car('boat', x + cos(a) * 12.5 * s, z - sin(a) * 12.5 * s, a + PI / 2, [0x1d6fa5, 0xd2342a, 0xf6c62f, 0x2f9e5b][(i * 2 + (s > 0)) % 4], { noEnter: 1, phys: 1 }); b.y = .2; b.fixed = 1; B.push(b); } }); m.tick(() => { for (const b of B) { b.v = b.vx = b.vz = 0; b.y = .2 + sin(G.time * 1.2 + b.x) * .06; } }); G.fxq.push(fx => { for (const b of B) { lampQ(fx, b.x, b.y + 2.1, b.z, 1.2, b.x); fx.quad(b.x, .5, b.z, 9, 9, 0, [1, .7, .3], .28, { flat: 0 }); } });
        fade(0, .4); m.timer(56 + m.fails * 14, 'Until midnight'); m.goal('Home. As fast as she will go'); m.chat([[1, 0], ['selvi', 'I have told EVERYBODY! Every boat that floats has come out with a lamp! You cannot MISS it! Go between us!', {}], [6, 0], ['rosy', 'He has got twelve people on that roof, and TWO CUPS. Hurry UP.', {}], [7, 0], ['raman', 'She wrote one after all. …Kanna. I counted the list a hundred times. I never looked in the LINING.', {}]]);
        await channel(m, L, { goal: (i, n) => 'Home. Between the lamps', r: 11, top: 1.35 }); hud.timer?.stop(); await fade(1, .25); P().stay = false; if (P().car) { const b = P().car; P().leave(true); m.dropCar(b); }
      },
    },
    {
      at: () => ({ x: WHARF[0], z: WHARF[1], yaw: PI, hour: 23.62, rain: 0 }), quiet: 1, music: 'chase', run: async m => {
        await fade(1, .1); today(m, 23.62, 0); life.traffic = 0; const l = ROOF7(), [fx_, fz_] = foot(l, 1), kk = kerb(-60, -70); onBike(m, WHARF[0], WHARF[1], PI); G.bike.noEnter = 0; m.noBike = 0; const pts = route(WHARF[0], WHARF[1], kk.x, kk.z, e => e.type !== 'lane'), S7 = []; let acc = 0; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], L = hyp(bx - ax, bz - az) || 1; for (; acc < L; acc += 11) { const f = acc / L, n = S7.length, s = n % 2 ? 1 : -1, x = lerp(ax, bx, f), z = lerp(az, bz, f), e = nearest(x, z), o = (e?.e?.hw || 5) + 1.3; S7.push({ x: x + (bz - az) / L * o * s, z: z - (bx - ax) / L * o * s, yaw: Math.atan2(-(bz - az) * s, (bx - ax) * s), d: 0 }); } acc -= L; }
        // the whole of Harbour is standing on the kerb with a lamp
        const ids = ['m1', 'w1', 'm5', 'w3', 'w5', 'w4', 'm3', 'm1', 'w1', 'm5', 'w3', 'w5'], TT = ['#d2342a', '#14a39a', '#4f7cac', '#e0218a', '#f2c14e', '#6a1b9a']; const A = ids.map((id, i) => { const q = S7[i], a = m.actor(id, q.x, q.z, q.yaw, { tint: { 2: TT[i % 6] }, ghost: 1 }); a.brain = null; a.slot = i; a.play(['wave', 'happy', 'elated'][i % 3], { at: rr(0, 2) }); q.a = 1; return a; }); let next = A.length; const cry = ['GO ON!', 'Mind the pothole!', 'Fourteen steps!', 'RUN, Vetri!', 'Have you EATEN?', 'It is not midnight YET!', 'Left! No, STRAIGHT!'];
        m.tick(() => { const p = P(); let at = 0, bd = 1e9; S7.forEach((q, i) => { const d = hyp(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; at = i; } }); for (const a of A) if (a.slot < at - 3 && next < S7.length) { a.slot = next; const q = S7[next++]; a.x = q.x; a.z = q.z; a.y = ground(q.x, q.z, 3, .5); a.yaw = a.want = q.yaw; a.cried = 0; } for (const a of A) if (!a.cried && hyp(a.x - p.x, a.z - p.z) < 13) { a.cried = 1; if (Math.random() < .55) shout(a, pick(cry), 1.6); } });
        G.fxq.push(fx => { const c = G.cam.c.position; for (const [i, q] of S7.entries()) if (hyp(q.x - c.x, q.z - c.z) < 120) lampQ(fx, q.x, ground(q.x, q.z, 3, .5) + 1.25, q.z, .9, i); });
        fade(0, .35); m.timer(64 + m.fails * 14, 'Until midnight'); m.goal('To the ladder!'); m.chat([[.6, 0], ['kamala', 'I have turned every light in this city GREEN. All of them. At once. I have wanted to do that for NINETEEN YEARS.', {}], [5, 0], ['meher', 'This is Meher. If you are out of bed, and I think that you are ALL out of bed: hold up a lamp. There is a boy coming through.', {}]]);
        await m.goTo(kk.x, kk.z, { r: 7, ride: 1 }); hud.timer?.stop(); void fx_; void fz_; await fade(1, .2); if (P().car) P().leave(true);
      },
    },
    {
      at: () => { const [x, z] = foot(ROOF7(), 1); return { x, z, yaw: 0, hour: 23.86, rain: 0 }; }, quiet: 1, music: 'tender', run: async m => {
        await fade(1, .1); today(m, 23.86, 0); m.noBike = 1; for (const a of [...m.actors]) m.drop(a); const l = ROOF7(), [fx, fz] = foot(l, .9), R = roof9(m, { light: 1, empty: 1 }), { at, y, p, w } = R, A = party(m, R), PL = x => ({ ...PIL(p), ...x }); lanterns(m, R); p.play('stand'); p.yaw = p.want = w + PI / 2 * .2; { const q = at(-.9, -.9); p.x = q[0]; p.z = q[1]; } const aw = (a, b, h) => { const q = at(a, b); return [q[0], y + h, q[1]]; };
        P().put(fx, fz, Math.atan2(l.x - fx, l.z - fz)); G.cam.snap(P().yaw); fade(0, .35); m.goal('Up the ladder. Once more'); let last = 0; const NUM = ['ONE!', 'TWO!', 'THREE! A nice solid step!', 'FOUR!', 'FIVE! It WOBBLES!', 'SIX!', 'SEVEN!', 'EIGHT!', 'NINE!', 'TEN!', 'ELEVEN!', 'TWELVE!', 'THIRTEEN!', 'FOURTEEN!']; m.mark('at0', l.x, l.z, { icon: '↑', y: Y0 + 2 }); toast('Climb the yellow ladder', '', 4);
        await m.until(() => { const q = P(), k = clamp((q.y - l.y0) / (l.y1 - l.y0 - .3)), n = q.mode === 'ladder' || q.y > l.y1 - .5 ? Math.floor(k * 14) : 0; if (n > last) { last = n; const t = NUM[n - 1]; word(t.split(' ')[0], l.x, q.y + 2.2, l.z, '#ffd23f', 1); if (n === 3 || n === 5) shout(A.by('biju'), t, 2); S.ui(n % 2); } return q.y > l.y1 - .2 && q.mode === 'foot'; });
        m.unmark('at0'); m.goal(''); await fade(1, .15); P().put(...at(.7, .3), w + PI, y); setTimeout(() => fade(0, .3), 40); const wide = () => shoot(aw(3.3, -3, 2.4), aw(-.6, -.1, 1), 48, aw(2.9, -2.8, 2.2), aw(-.6, -.1, 1.05), 44, 9), b = A.by('biju'), k = A.by('kamala'), z = A.by('zoya'), r = A.by('rosy');
        await m.scene(async () => {
          wide();
          await m.lines([
            ['rosy', 'He is HERE! Move your ELBOWS!', { actor: r, mood: 'happy', kind: 'shout' }],
            [() => cine.near(p, 10, 1.2, 1.62, { fov: 29 })],
            ['pillai', 'Good evening, kanna. You are eleven minutes early. I have run out of cups. They are drinking out of the FLOWERPOTS.', PL({ mood: 'happy' })],
            ['pillai', '…Here. It was sewn into the lining. She had such very small stitches.', PL({ mood: 'sad' })],
            [() => shoot(aw(1.5, -2, 1.75), aw(-.1, -.3, 1.4), 36)],
            ['vetri', '“To whoever you turn out to be.”', { mood: 'sad' }],
            [() => cine.near(p, -10, 1.1, 1.62, { fov: 27 })],
            ['pillai', 'I am so very sorry. I cannot give it to you.', PL({ mood: 'worry' })],
            [() => cine.near(r, 10, 1.2, 1.5, { fov: 29 })],
            ['rosy', 'WHAT?', { actor: r, mood: 'angry' }],
            [() => cine.near(p, 8, 1.05, 1.62, { fov: 26 })],
            ['pillai', 'Look at the stamp. “V. P.” She sent it Value Payable. One rupee. It is the least that one is allowed to charge. She will have looked it UP.', PL({ mood: 'calm' })],
            [wide],
            ['rosy', 'It is TEN MINUTES to midnight! Give it to the BOY!', { actor: r, mood: 'angry', kind: 'shout' }],
            [() => cine.near(p, -8, 1, 1.62, { fov: 25 })],
            ['pillai', 'Madam, I have done everything else in my life the wrong way, in the right words. I should like to do this ONE properly.', PL({ mood: 'sad' })],
            [() => cine.near(P(), 12, 1.2, 1.62, { fov: 29 })],
            ['vetri', 'I have got… five hundred. And a two thousand.', { mood: 'worry' }],
            ['pillai', 'It must be exact.', PL({ mood: 'worry' })],
            [wide],
            ['kamala', 'WHO HAS GOT ONE RUPEE?', { actor: k, mood: 'angry', kind: 'shout' }],
            [() => cine.near(b, 10, 1.3, 1.6, { fov: 31 })],
            ['biju', 'I have a BUTTON! It is a very good button!', { actor: b, mood: 'happy' }],
            [() => cine.near(z, -10, 1.3, 1.55, { fov: 31 })],
            ['zoya', 'I pay for everything with my PHONE! NOBODY has got a rupee! It is not 1996!', { actor: z, mood: 'angry' }],
            [() => { cine.near(P(), -10, 1.05, 1.62, { fov: 26 }); play('silence'); }],
          ]);
          await m.sleep(1.1); await m.lines([['vetri', '…I have.', { mood: 'shock' }], ['vetri', 'I have had it since this morning. Somebody gave it to me. It was not a bribe. It was for the POTHOLES.', { mood: 'sly' }], [() => cine.near(p, 10, 1, 1.62, { fov: 25 })], ['pillai', '…So I did.', PL({ mood: 'sad' })], ['pillai', 'It is a very GOOD rupee.', PL({ mood: 'sad' })]]);
        });
        shoot(aw(1.6, -2.1, 1.75), aw(-.1, -.3, 1.3), 36); m.goal('Pay one rupee'); P().locked = true; const pr = ['x', 'Pay one rupee']; m.board = { kind: 'press' }; await m.until(() => { hud.extra = pr; return I.act; }); I.act = false; hud.extra = null; m.board = null; P().man.play('give'); S.coin(); emit('buzz', 90); G.s.money = Math.max(0, G.s.money - 1); toast('−₹1', 'gold', 3);
        { const a = at(.5, .2), q = at(-.7, -.7); let t = 0; const F = fx => { const x = lerp(a[0], q[0], t), z2 = lerp(a[1], q[1], t), h = y + 1.35 + sin(t * PI) * .9, c = Math.abs(sin(t * 22)); fx.quad(x, h, z2, .13 * c + .03, .14, 0, [1, .92, .55], 1); fx.quad(x, h, z2, .8, .8, 0, [1, .8, .3], .5); }; G.fxq.push(F); await m.until(dt => { t += dt * .9; return t >= 1; }); G.fxq.splice(G.fxq.indexOf(F), 1); S.pick(); } P().locked = false; m.goal('');
        await m.scene(async () => { cine.near(p, -8, 1.05, 1.62, { fov: 26 }); await m.lines([['pillai', 'PAID. In full. …Sign here, kanna. Quickly. With whatever name she gave you.', PL({ mood: 'happy' })], [wide], ['pintu', 'The CLOCK! It is going to STRIKE! Everybody COUNT!', { actor: A.by('pintu'), mood: 'shock', kind: 'shout' }]]); });
      },
    },
    {
      at: () => { const l = ROOF7(); return { x: l.l.x, z: l.l.z, y: l.y1, yaw: 0, hour: 23.99, rain: 0 }; }, quiet: 1, music: 'silence', run: async m => {
        today(m, 23.99, 0); m.noBike = 1; for (const a of [...m.actors]) m.drop(a); const R = roof9(m, { light: 1, empty: 1 }), { at, y, p, w } = R, A = party(m, R); lanterns(m, R); p.play('folded'); { const q = at(-.9, -.9); p.x = q[0]; p.z = q[1]; p.yaw = p.want = w; } P().put(...at(.7, .3), w + PI, y); const aw = (a, b, h) => { const q = at(a, b); return [q[0], y + h, q[1]]; }; shoot(aw(3.3, -3, 2.3), aw(-.6, -.1, 1.1), 46, aw(2.8, -2.7, 2.1), aw(-.6, -.1, 1.1), 42, 40); fade(0, .3); play('silence');
        // twelve strokes of the clock, and twelve strokes in his name
        const N = strokes('VETRI'), T = 3.5 + m.fails * .8, CNT = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN', 'TWELVE']; let bell = 0, t = T - 1.3, done = 0; m.goal('One stroke of the pen for each stroke of the clock'); const u = m.tick(dt => {
          if (done) return; t += dt; if (t >= T && bell < N) { t = 0; bell++; S.bell?.(); S.lub(.3); G.cam.add(.08); emit('buzz', 70); word(CNT[bell - 1], undefined, 0, 0, bell > 9 ? '#ff7a6b' : '#ffd23f', 1.1); if (bell === 6 || bell === 11) A.forEach(a => a.play(bell > 10 ? 'surrender' : 'look')); } if (bell >= N && t > T + 1.4) m.fail('It is tomorrow. By one stroke');
        });
        await pen(m, 'VETRI', { title: 'V. P. Item without a number. One rupee: PAID', line: 'Received by:', speed: 240, hold: 1.5, gate: () => bell, on: (n, all) => { S.hum([392, 440, 523, 587, 659, 784][n % 6], .1); if (n >= all) done = 1; }, foot: (g, tt, i) => { for (let q = 0; q < N; q++) { const x = 130 + q * 45; g.beginPath(); g.arc(x, 350, 11, 0, 7); g.fillStyle = q < i ? '#23407a' : q < bell ? '#ffd23f' : '#fff8e2'; g.fill(); g.lineWidth = 3.4; g.strokeStyle = '#17121f'; g.stroke(); } } });
        u(); done = 1; m.goal(''); while (bell < N) { bell++; S.bell?.(); await m.sleep(.5); } S.win(); word('DELIVERED', undefined, 0, 0, '#ffd23f', 2.4); emit('buzz', 300); A.forEach(a => a.play(pick(['elated', 'dance1', 'dance2', 'happy']))); p.play('happy'); play('comic'); await m.sleep(2.6); await fade(1, .5);
      },
    },
    {
      at: () => { const l = ROOF7(); return { x: l.l.x, z: l.l.z, y: l.y1, yaw: 0, hour: 0.1, rain: 0 }; }, quiet: 1, music: 'tender', run: async m => {
        today(m, .1, 0); m.noBike = 1; for (const a of [...m.actors]) m.drop(a); const R = roof9(m, { light: 1, empty: 1 }), { at, y, p, w } = R, A = party(m, R); lanterns(m, R); { const q = at(-2.2, -.4); p.x = q[0]; p.z = q[1]; p.yaw = p.want = w + .6; p.play('stand'); } A.forEach(a => a.play(pick(['stand', 'look', 'folded']))); const [ex, ez] = at(2.7, -.4); P().put(ex, ez, w, y); P().man.play('sit'); bagMesh(m, b => { b.at(ex - sin(w) * .06, y, ez - cos(w) * .06, w); b.box(0, 0, 0, .56, .42, .5, 0xa9744a, { id: 2520 }); }); const aw = (a, b, h) => { const q = at(a, b); return [q[0], y + h, q[1]]; }; fade(0, .9); play('tender');
        await m.scene(async () => { shoot(aw(5.3, -2.5, 1.9), aw(2.2, -.2, .9), 44, aw(5, -1.9, 1.7), aw(2.3, -.3, .95), 40, 8); await m.sleep(1.2); await m.lines([['rosy', '(whispering) Is it a BILL?', { actor: A.by('rosy'), mood: 'worry' }], ['kamala', '(whispering) SHH.', { actor: A.by('kamala'), mood: 'angry' }]]); });
        await letter(m, ['To whoever you turn out to be,', 'I do not know you yet. I may not even have met your father. (There is a man with a lamp. His spelling is a *disgrace*.)', 'Forty people have trusted me with their doors. It seems only fair that I should have one too.', 'It is *red*. I painted it twice. The post office is yours. The bell sticks. *Kick it.*'], { head: '9 June 1996, late' });
        await letter(m, ['They will tell you that a letter is only paper. It is not. It is somebody who could not come, *and sent their hands*.', 'If you are reading this, you have carried something a very long way. *Put it down now.* Sit.', 'Have you *eaten*?', 'Sign with whatever name I gave you. I am sure that it took me ages. *K.*', '(One rupee. I am sorry. It is the LAW.)'], { head: 'P. T. O.' });
        await m.scene(async () => {
          shoot(aw(4.9, -.9, 1.35), aw(2.6, -.4, 1), 36, aw(4.5, -.8, 1.3), aw(2.6, -.4, 1.02), 30, 9); await m.sleep(3); const a = m.actor('raman', ...at(1.6, .7), w + .8, { y }); a.brain = null; a.free = 1; a.fy = y; const c = [ex, ez]; a.yaw = a.want = Math.atan2(c[0] - a.x, c[1] - a.z); a.play('stand');
          await m.lines([
            [() => shoot(aw(5.2, -2.2, 1.9), aw(2, .1, 1.1), 42, aw(4.8, -2, 1.8), aw(2, .1, 1.12), 38, 9)],
            ['raman', 'I came up as fast as I could. Fourteen. Five wobbles.', { actor: a, mood: 'worry' }],
            ['vetri', 'She says that there is a man with a lamp, Appa.', { mood: 'sad' }],
            [() => cine.near(a, 10, 1.1, 1.62, { fov: 27 })],
            ['raman', '…What does she say about him?', { actor: a, mood: 'worry' }],
            ['vetri', 'That his spelling is a disgrace.', { mood: 'sad' }],
            ['raman', 'It IS. It is. She was quite right. It has never got any BETTER.', { actor: a, mood: 'sad' }],
          ]);
          await m.sleep(1); cine.near(p, 10, 1.15, 1.62, { fov: 28 });
          await m.lines([
            ['pillai', 'I shall just see about the cups. It is late. It has gone midnight. You will all be wanting to get home.', PIL(p)],
            [() => shoot(aw(3.4, -3, 2.4), aw(-.8, -.1, 1), 48, aw(2.9, -2.7, 2.2), aw(-.8, -.1, 1.05), 43, 9)],
            ['kamala', 'Gone midnight. So it is Friday. Who has got FRIDAY?', { actor: A.by('kamala'), mood: 'calm' }],
            ['selvi', 'FISH!', { actor: A.by('selvi'), mood: 'happy' }],
            [() => cine.near(p, -8, 1, 1.62, { fov: 25 })],
            ['pillai', '…It goes ROUND.', { ...PIL(p), mood: 'sad' }],
          ]);
          shoot(aw(9, -8, 8), aw(-.4, -.2, 1), 42, aw(20, -18, 22), aw(-.4, -.2, 0), 48, 9); await m.sleep(4.6);
        });
        await narrate('She posted it on the ninth of June. It was held up. The post always comes.', m.dead); await fade(1, .8);
      },
    },
  ],
  then() { G.lockHour = false; G.hour = 6; fade(0, .7); const u = live.udan; P().put(u.x, u.z + 2, 0); bikeAt(u.x + 5, u.z + 5, 1); message('raman', 'I have oiled the red bicycle, kanna. The chain, the bell, the brakes. She always said that a bicycle should not be kept waiting.'); },
});

// ===================================================================== 8. LAST DELIVERY
// a line of credit, at the edge of the picture where it is in nobody's way
let cr0 = null;
function credit(m, a, b, t = 5.4) { cr0?.remove(); const e = document.createElement('div'); e.style.cssText = 'position:fixed;right:2.6vw;top:17vh;z-index:14;text-align:right;pointer-events:none;opacity:0;font-family:"Baloo 2",sans-serif;color:#fff3d6;text-shadow:0 3px 0 #17121f,3px 0 0 #17121f,-3px 0 0 #17121f,0 -3px 0 #17121f,2px 2px 0 #17121f,-2px 2px 0 #17121f,2px -2px 0 #17121f,-2px -2px 0 #17121f'; const h = document.createElement('div'), p = document.createElement('div'); h.textContent = a; p.textContent = b; h.style.cssText = 'font-weight:900;font-size:clamp(18px,3.6vh,40px);line-height:1.1;color:#ffd23f'; p.style.cssText = 'font-family:Kalam,sans-serif;font-weight:700;font-size:clamp(14px,2.5vh,28px)'; e.append(h, p); document.body.append(e); cr0 = e; const off = () => e.remove(); m.un.push(off); let k = 0; const u = m.tick(dt => { k += dt; const o = clamp(Math.min(k / .5, (t + .6 - k) / .6)); e.style.opacity = o; e.style.transform = `translateX(${(1 - o) * 24}px)`; if (k > t + .6) { off(); u(); } }); }
// the whole cast, going up the screen. A button makes it hurry
async function roll(m, L) {
  const e = document.createElement('div'), w = document.createElement('div'); e.style.cssText = 'position:fixed;inset:0;z-index:15;overflow:hidden;pointer-events:none;background:linear-gradient(90deg,rgba(23,18,31,0) 38%,rgba(23,18,31,.82) 62%);opacity:0'; w.style.cssText = 'position:absolute;right:5vw;width:min(46vw,640px);top:0;text-align:right;font-family:"Baloo 2",sans-serif;color:#fff3d6;will-change:transform'; for (const [a, b, big] of L) { const h = document.createElement('div'), p = document.createElement('div'); h.textContent = a; p.textContent = b || ''; h.style.cssText = `font-weight:900;line-height:1.12;color:#ffd23f;margin-top:${big ? 9 : 4.2}vh;font-size:${big ? 'clamp(30px,8.4vh,96px)' : 'clamp(16px,3.4vh,38px)'}`; p.style.cssText = `font-family:Kalam,sans-serif;font-weight:700;font-size:${big ? 'clamp(17px,3.4vh,38px)' : 'clamp(14px,2.7vh,30px)'}`; w.append(h, p); } e.append(w); document.body.append(e); const off = () => e.remove(); m.un.push(off); await m.sleep(.05);
  const H = innerHeight, T = w.offsetHeight + H * .5; let y = 0; const last = w.lastChild.previousSibling, pr = ['x', 'Faster']; m.board = { kind: 'roll' };
  await m.until(dt => { hud.extra = pr; e.style.opacity = clamp(y / H * 6); y += dt * H * (I.actHold ? .42 : .085); w.style.transform = `translateY(${H - y}px)`; return y > T; }); void last; hud.extra = null; m.board = null; { let k = 1; await m.until(dt => { k -= dt; e.style.opacity = clamp(k); return k <= 0; }); } off();
}
const ROLL = () => { const s = G.s, t = s.stats, h = Math.floor(s.play / 3600), mn = Math.floor(s.play % 3600 / 60); return [
  ['DELIVERY', 'You were Vetri', 1], ['ROSY AUNTY', 'Tea, lists, and the last word'], ['RAMAN', 'One hand on the gate'], ['KAYAL', 'Postmistress, by examination. Ninety-eight per cent'], ['MR. V. PILLAI', 'The desk near the window'], ['INSPECTOR KAMALA', 'Lost property. All of it found'], ['ZOYA', 'Forty riders, and one brake'], ['BIJU', 'Public transport'], ['MUTHU', 'On time. It was in the newspaper'], ['THENMOZHI', 'Sums'], ['MEHER', 'The voice in the dark'], ['LEELA', 'In person'], ['JOSEPH AND THOMAS', 'Good night, good night'], ['GRANNY CHELLAM', 'All of the songs'], ['THE PEREIRA BROTHERS', 'Not speaking to one another'], ['OLD HAMID', 'Doors'], ['NATRAJ', 'Everything else, sir, and the BALCONY'], ['MRS. NAIR', 'One star. “It was over too soon”'], ['THE ROBOTS', 'Excuse me'],
  ['THE GOAT', 'Its own stunts'], ['TIME ON THE ROAD', h ? `${h} hours and ${mn} minutes` : `${mn} minutes`], ['DISTANCE', `${Math.round(t.km || 0)} kilometres, going round every pothole`], ['SIDE JOBS DELIVERED', `${t.drops || 0}. Dry, on time, and with a smile`], ['LETTERS', 'Forty-two of forty-two'], ['MADE FOR ASHVATH', 'With a great deal of tea'], ['THE POST ALWAYS COMES', 'Thank you for carrying it', 1],
]; };
const PO = () => { const [x, z] = POSTDOOR(); return { x, z, y: YT(x + 1.2, z) }; };
mission({
  id: 'e8', main: 1, scoped: 1, title: 'Last Delivery', sub: 'One week later. A Thursday', pay: 5000, rep: 250, music: 'tender', endText: 'THE END', load: ['rosy', 'raman', 'kamala', 'biju', 'm4', 'm3', 'w1', 'w2', 'w4', 'w5', 'm5', 'm2', 'w3', 'm1', 'joseph', 'm6'],
  giver: () => ({ x: live.udan.x, z: live.udan.z + 1, name: 'The red bicycle', icon: '✉' }),
  stages: [
    {
      at: () => ({ x: -212, z: 102, yaw: PI, hour: 6.1, rain: 0 }), quiet: 1, run: async m => {
        await fade(1, .25); today(m, 6.1, .25); life.traffic = .12; if (P().car) P().leave(true); const X = -212, Z = 101, c = m.st.b = bicycle(m, X + 1.3, Z + 5.2, PI / 2 + .3), r = m.actor('rosy', X - 1.5, Z + .4, .5), a = m.actor('raman', X + 1, Z + 3.9, .5); for (const q of [r, a]) q.brain = null; r.want = .5; r.play('hips'); a.play('crouch'); P().put(X - .4, Z + 2.8, .4); fade(0, .7);
        await m.scene(async () => {
          shoot([X + 6, 2.4, Z + 9], [X, 2.1, Z + 2.4], 46, [X + 4.8, 2.3, Z + 8.2], [X, 2.1, Z + 2.6], 42, 9); credit(m, 'One week later', 'Thursday, five past six', 5);
          await m.lines([
            ['raman', 'I did the chain, the bell and the lamp. The brake SQUEAKS. I left the squeak in. She said that it was only polite to let people know.', { actor: a, mood: 'calm' }],
            ['vetri', 'It is a bit small for me, Appa.', { mood: 'sly' }],
            [() => { a.play('stand'); a.yaw = a.want = -2.24; shoot([X + .25, 2.98, Z + 2.35], [X + 1, 2.9, Z + 3.9], 34); }],
            ['raman', 'It was a bit small for HER.', { actor: a, mood: 'happy' }],
            [() => cine.near(r, -10, 1.25, 1.5, { fov: 30 })],
            ['rosy', 'Vetri Raman! The island post office opens at SEVEN. It has been shut for thirty years. You are NOT going to be late for it.', { actor: r, mood: 'angry' }],
            [() => cine.near(P(), 12, 1.25, 1.62, { fov: 30 })],
            ['vetri', 'I am always late, Aunty.', { mood: 'calm' }],
            [() => cine.near(r, 10, 1.1, 1.5, { fov: 28 })],
            ['rosy', '…Have you EATEN?', { actor: r, mood: 'worry' }],
            ['vetri', 'Twice.', { mood: 'happy' }],
            ['rosy', 'Then GO. What are you still doing here?', { actor: r, mood: 'happy' }],
          ]);
        });
        await fade(1, .2); P().enter(c, true); setTimeout(() => fade(0, .4), 50);
      },
    },
    {
      at: () => ({ x: -205, z: 107.6, yaw: PI / 2, hour: 6.2, rain: 0 }), quiet: 1, music: 'roam', run: async m => {
        today(m, 6.2, .4); life.traffic = .06; let c = m.st.b; if (!c || c.gone) c = m.st.b = bicycle(m, P().x, P().z, P().yaw); if (P().car !== c) { if (P().car) P().leave(true); P().enter(c, true); } m.noBike = 1; fade(0, .4); const l = ROOF7(), [fx, fz] = foot(l, .5), k1 = kerb(-60, -70), k2 = kerb(61.6, -46), [hx, hz] = [214, 66];
        // the ground floor
        const p = pillai(m, fx, fz, l.yaw + PI); p.brain = null; p.free = 1; p.ghost = 1; let py = Y0 + 3.6, dn = 0; p.y = p.fy = py; p.x = l.x + sin(l.yaw) * .36; p.z = l.z + cos(l.yaw) * .36; p.play('ladder', { fade: .01 }); m.tick(dt => { if (dn === 2) return; if (hyp(P().x - fx, P().z - fz) < 15) dn = 1; if (dn === 1) { py = Math.max(Y0, py - dt * 1.05); p.y = p.fy = py; if (py <= Y0) { dn = 2; p.x = fx + sin(l.yaw) * .8; p.z = fz + cos(l.yaw) * .8; p.free = 0; p.yaw = p.want = l.yaw; p.play('wave'); } } });
        // the number nine
        const f = k2.yaw, at = (r, u) => [k2.px + cos(f) * r + sin(f) * u, k2.pz - sin(f) * r + cos(f) * u], A9 = m.car('auto', k2.x + sin(f) * -.2, k2.z + cos(f) * -.2, f + PI / 2, 0x1f7a3f, { noEnter: 1 }); A9.fixed = 1; const g9 = goat(m, 0, 0); m.tick(() => g9.set(A9.x, A9.y + 1.95, A9.z, A9.yaw + PI / 2)); const bj = m.actor('biju', ...at(2.4, .2), f); bj.brain = null; bj.play('wave'); for (const [i, r] of [[0, -.4], [1, -1.3], [5, -2.2]]) { const q = lady(m, i, ...at(r, -.2), f + PI / 2 - .5); q.play(['talk1', 'happy', 'folded'][i % 3]); }
        // four walls and a door
        bagMesh(m, b => { b.at(hx, Y0, hz, 0); const br = 0xc8693f, W = (wx, wz, w, d, h, k) => b.box(wx, 0, wz, w, h, d, k % 2 ? br : 0xb85c36, { id: 2420 + k }); W(-2.6, 0, 3.4, .24, 2.6, 0); W(2.6, 0, 3.4, .24, 2.6, 1); W(-4.2, -2.6, .24, 5.2, 2.2, 2); W(4.2, -2.6, .24, 5.2, 1.8, 3); W(0, -5.2, 8.6, .24, 2.4, 4); for (const e of [-1, 1]) b.box(e * .82, 0, 0, .14, 2.35, .2, 0xf6f3ec, { id: 2430 }); b.box(0, 2.3, 0, 1.9, .16, .24, 0xf6f3ec, { id: 2431 }); b.box(.42, 0, .62, .08, 2.2, 1.24, 0x2f6db5, { id: 2434 }); b.box(.37, .95, 1.1, .05, .08, .08, 0xffd23f, { id: 2435 }); for (let i = 0; i < 9; i++) b.box(.372, .5 + i * .17, .3 + (i % 2) * .06, .012, .02, .22, 0xf6f3ec, { id: 2436 }); }); for (const [a, b, w, d] of [[-2.6, 0, 1.7, .14], [2.6, 0, 1.7, .14], [-4.2, -2.6, .14, 2.6], [4.2, -2.6, .14, 2.6], [0, -5.2, 4.3, .14]]) solid(m, hx + a, hz + b, w, d, 0, 1, Y0 + 2.4);
        const hm = m.actor('m4', hx - 1.2, hz + 1.4, .2, { tint: { 2: '#f6f3ec' } }), hd = m.actor('w1', hx + 1.5, hz + 1.5, -.2, { tint: { 2: '#d2342a' } }); wear(hm.man, 'cap'); for (const q of [hm, hd]) { q.brain = null; q.play('wave'); }
        const nt = kerb(66, -30), nq = m.actor('m3', nt.px, nt.pz, nt.yaw, { tint: { 2: '#f6f3ec' } }); nq.brain = null; nq.play('elated'); const kk = kerb(-60, 30), kq = m.actor('kamala', kk.px, kk.pz, kk.yaw); kq.brain = null; kq.play('wave'); const pn = kerb(-130, 92), B = [0, 1].map(i => new Pal(m, pn.px + i * 1.4, pn.pz, pn.yaw, { mark: i })); eyes(B); m.tick(dt => B.forEach(b => b.place(dt)));
        const seen = new Set(), SPOT = [[pn.x, pn.z, () => { credit(m, 'THE ROBOTS', 'Good morning. Ding'); B[0].say?.('GOOD MORNING, VETRI.', 3); m.chat([[.1, 0], ['kamala', 'I taught them to say that. It took four days. One of them says it to LAMP POSTS.', {}]]); }], [kk.x, kk.z, () => { credit(m, 'INSPECTOR KAMALA', 'Lost property. All of it found'); shout(kq, 'No lamp! No helmet! …Oh, GO ON!', 3); }], [k1.x, k1.z, () => { credit(m, 'MR. V. PILLAI', 'The ground floor'); }], [nt.x, nt.z, () => { credit(m, 'NATRAJ', 'Everything else, and the BALCONY'); shout(nq, 'Act FOUR! I have written an act FOUR!', 3); }], [k2.x, k2.z, () => { credit(m, 'BIJU', 'Public transport'); m.chat([[.1, 0], ['biju', 'NUMBER NINE! Ladies, mind the goat! Exact change ONLY! The goat EATS the rest!', { actor: bj }]]); }], [hx, hz + 7, () => { credit(m, 'OLD HAMID', 'Now with door'); }]]; m.tick(() => { SPOT.forEach(([x, z, go], i) => { if (!seen.has(i) && hyp(P().x - x, P().z - z) < 26) { seen.add(i); go(); } }); });
        play('roam'); m.goal('Ride to work. There is no hurry at all'); m.chat([[1.4, 0], ['vetri', '(It squeaks.)', { auto: true }]]);
        await m.goTo(k1.x, k1.z, { r: 9, ride: 1 }); m.goal(''); dn = 1; await m.scene(async () => { const a = [sin(l.yaw), cos(l.yaw)], b = [cos(l.yaw), -sin(l.yaw)]; shoot([l.x + a[0] * 6 + b[0] * 3, 2.8, l.z + a[1] * 6 + b[1] * 3], [l.x + a[0] * .6, 2.9, l.z + a[1] * .6], 44, [l.x + a[0] * 5 + b[0] * 2.6, 2.6, l.z + a[1] * 5 + b[1] * 2.6], [l.x + a[0] * .8, 2.4, l.z + a[1] * .8], 40, 5); await m.lines([['pillai', 'Eleven… twelve… thirteen…', { ...PIL(p), mood: 'worry' }]]); await m.until(() => dn === 2); await m.lines([['pillai', 'FOURTEEN! I came DOWN, kanna! All by myself! It is quite different from UP!', { ...PIL(p), mood: 'happy' }], ['pillai', 'I have had to buy another SHOE.', { ...PIL(p), mood: 'calm' }]]); }); m.goal('Go on. Past the bus stop'); await m.goTo(k2.x, k2.z, { r: 9, ride: 1 }); m.goal('Through Marine Park'); await m.goTo(hx, hz + 8, { r: 8, ride: 1 }); m.goal(''); await m.scene(async () => { shoot([hx + 4.4, 2.9, hz + 7.4], [hx + .1, 2.4, hz + .6], 44, [hx + 3.2, 2.8, hz + 6], [hx + .1, 2.4, hz + .6], 40, 7); hm.play('happy'); await m.lines([['m4', 'FORTY-FIVE! She has not grown at ALL! Look, Vetri! It OPENS! And it SHUTS!', { actor: hm, name: 'Old Hamid', mood: 'happy' }], ['w1', 'He has opened it four hundred times. Since SATURDAY.', { actor: hd, name: 'Hamid’s girl', mood: 'sly' }]]); }); await fade(1, .5);
      },
    },
    {
      at: () => { const q = PO(); return { x: q.x + 5, z: q.z + 1, y: YT(q.x + 5, q.z + 1), yaw: -PI / 2, hour: 6.95, rain: 0 }; }, quiet: 1, music: 'tender', run: async m => {
        await fade(1, .1); today(m, 6.95, 0); life.traffic = 0; m.noBike = 1; for (const a of [...m.actors]) m.drop(a); if (P().car) { const c = P().car; P().leave(true); if (c !== G.bike) m.dropCar(c); }
        await m.page(async () => {
          fade(0, .5); shoot([ONE.x + 46, 22, ONE.z + 78], [ONE.x, 26, ONE.z], 46, [ONE.x + 38, 26, ONE.z + 66]); await m.panel(1.5, 2.5, 48, 46, 'In Crescent One, the ninth floor has kept its forty mats. In case. There is a waiting list for the piano.', 7);
          { const y = land(-1072, -962); shoot([-1040, y + 20, -900], [-1072, y + 5, -962], 46, [-1046, y + 17, -910]); } await m.panel(51, 2.5, 47.5, 46, 'In Kurinji the 8:15 left at 8:15. It was in the newspaper. Muthu has framed the newspaper, and hung it in the engine.', 7, { cy: 1 });
          { halves(m).snap(1); const [e, y2] = banks(m); [e, y2].forEach((q, i) => { q.free = 1; q.x = -351.4 + (i ? -.7 : .7); q.z = 140; q.fy = q.y = 1.46; q.yaw = q.want = i ? PI / 2 : -PI / 2; q.play(['angry1', 'angry2'][i]); }); m.st.br = [e, y2]; } shoot([-345, 4.2, 150], [-351.4, 2.3, 140], 44, [-347, 3.8, 148.4]); await m.panel(1.5, 50.5, 97, 47, 'On the canal there is a bridge. Two brothers stand in the middle of it all day long, not speaking to each other. You can hear them from the Fish Market.', 8);
        });
        for (const a of m.st.br || []) m.drop(a); const q = PO(), { x, z, y } = q, YB = YT(x + 2, z - 2.8), put = (id, dx, dz, yw, o = {}) => { const a = m.actor(id, x + dx, z + dz, yw, { ...o, y: YT(x + dx, z + dz) }); a.brain = null; a.free = 1; a.fy = a.y; a.want = yw; return a; };
        bagMesh(m, b => { b.at(x + .16, y, z - 1.35, PI / 2); b.box(0, 1.9, .1, .1, .1, .34, 0x5b3a29, { id: 2530 }); b.lathe(0, 1.5, .3, [[.17, 0], [.16, .05], [.11, .2], [.07, .3], [0, .33]], 12, 0xffd23f, { id: 2531 }); b.ball(0, 1.48, .3, .045, 0x8a5a34, { n: 7, m: 5, id: 2532 }); }); bagMesh(m, b => { b.at(x + 1.9, YB, z - 2.8, PI / 2); b.box(0, 0, 0, 1.9, .92, .6, 0xa9744a, { id: 2533 }); b.box(0, .92, 0, 2.1, .06, .78, 0x5b3a29, { id: 2534 }); b.box(-.6, .98, 0, .34, .1, .24, 0xd2342a, { id: 2535 }); b.box(.5, .98, .05, .42, .03, .3, 0xf6f3ec, { id: 2536 }); }); const sign = t => picture(m, (g, w, h) => { g.fillStyle = t ? '#2f9e5b' : '#d2342a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff3d6'; g.font = `900 ${h * .5}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t ? 'OPEN' : 'SHUT', w / 2, h * .55); }, .95, .42, x + .14, y + 1.75, z, PI / 2); let sg = sign(0);
        const Q = [['w2', 'gr'], ['m4', 'sm', { 2: '#c9b79c' }], ['m5', 'pe', { 2: '#d2342a' }], ['m2', 'py', { 2: '#3a86ff' }], ['w3', 'br', { 2: '#c8322b' }], ['m1', 'gm', { 2: '#f6f3ec' }], ['w4', 'nr', { 2: '#ffd23f' }], ['w5', 'fa', { 2: '#14a39a' }]].map(([id, k, t], i) => { const dx = 3.4 + i * .95, dz = -1.2 - i * .36 - (i % 2) * .25; const a = k === 'gr' ? lady(m, 8, x + dx, z + dz, -PI / 2) : put(id, dx, dz, -PI / 2, t ? { tint: { 2: t } } : {}); a.free = 1; a.y = a.fy = YT(a.x, a.z); a.want = a.yaw = -PI / 2; if (k === 'sm') wear(a.man, 'specs'); a.play(['stand', 'folded', 'talk1', 'talk2', 'look', 'hips', 'folded', 'look'][i], { fade: .01, at: rr(0, 3) }); a.k = k; return a; }); const by = k => Q.find(a => a.k === k);
        const j = put('joseph', 7.6, -5.6, -1.2), t = thomas(m, x + 8.5, z - 5.4, -1.2, YT(x + 8.5, z - 5.4)), rm = put('raman', 1.5, -4.4, .3); for (const a of [j, t]) { a.brain = null; a.play('folded'); } rm.play('stand'); P().put(x + 1.7, z - .4, -PI / 2, YT(x + 1.7, z - .4)); fade(0, .6);
        const wide = () => shoot([x + 7.6, y + 3.9, z + 7], [x + 1.6, y + 1.5, z], 48, [x + 6.6, y + 3.4, z + 6.2], [x + 1.6, y + 1.5, z], 44, 9);
        await m.scene(async () => {
          shoot([x + 12.5, y + 4.4, z - 9.5], [x + 1.4, y + .9, z - 1.2], 50, [x + 9, y + 2.8, z - 7.6], [x + 1.4, y + .8, z - 1.2], 46, 6); credit(m, 'KAYAL', 'Postmistress, by examination'); await m.sleep(3); await m.lines([
            [() => cine.near(by('sm'), 10, 1.25, 1.62, { fov: 30 })],
            ['m4', 'Six fifty-nine. He is EARLY.', { actor: by('sm'), name: 'The Schoolmaster', mood: 'shock' }],
            [() => shoot([x + 4.4, y + 2, z - 1.8], [x + .8, y + 1.55, z - .5], 40)],
            ['vetri', '“The bell sticks. Kick it.”', { mood: 'happy' }],
          ]);
        });
        let at42 = 0; const cb = () => at42 ? vet_() : shoot([x + 3.4, y + 1.9, z + 1.4], [x + .3, y + 1.6, z - .9], 42), vet_ = () => shoot([x + 3.2, YB + 1.9, z - 4], [x + .9, YB + 1.5, z - 2.7], 40), press = async (t, fn) => { cb(); P().locked = true; const pr = ['x', t]; m.board = { kind: 'press' }; await m.until(() => { hud.extra = pr; return I.act; }); I.act = false; hud.extra = null; m.board = null; await fn(); P().locked = false; };
        m.goal('Open the post office'); await press('Ring the bell', async () => { S.tick(); S.clunk?.(); word('clk.', x + .4, y + 2.2, z - 1.35, '#ffffff', 1.2); emit('buzz', 30); await m.sleep(1); });
        await press('KICK it', async () => { P().man.play('angry2'); S.bell(.5); G.cam.add(.35); word('DONNNG!', x + .4, y + 2.5, z - 1.35, '#ffd23f', 2.2); emit('buzz', 240); Q.forEach(a => a.play('happy')); await m.sleep(1.8); });
        await press('Turn the sign round', async () => { S.page(); if (sg?.parent) sg.parent.remove(sg); else if (sg) sg.visible = false; sg = sign(1); S.win(); emit('buzz', 80); await m.sleep(1.2); });
        m.goal(''); await fade(1, .3); P().put(x + 1, z - 2.8, PI / 2, YT(x + 1, z - 2.8)); const g = by('gr'), gp = [x + 3, z - 2.7]; g.x = gp[0]; g.z = gp[1]; g.y = g.fy = YT(...gp); g.play('stand'); g.yaw = g.want = -PI / 2; Q.slice(1).forEach((a, i) => { a.x = x + 4 + i * .9; a.z = z - 2.5 + (i % 2) * .3; a.y = a.fy = YT(a.x, a.z); a.play(['folded', 'talk1', 'talk2', 'look', 'hips', 'folded', 'look'][i]); }); spot(m, [x + 1.2, YB + 3.2, z - 4.6], [x + 2.6, YB + 1.2, z - 2.7], -1.2, .2); fade(0, .4); const G9 = o => CH(g, o), two = () => shoot([x + 3.4, YB + 2, z - 6.8], [x + 2.2, YB + 1.35, z - 2.7], 42, [x + 3.1, YB + 1.9, z - 6.3], [x + 2.2, YB + 1.38, z - 2.7], 38, 9), gran = () => shoot([x + 1.3, YB + 1.75, z - 3.6], [x + 3, YB + 1.45, z - 2.7], 34), vet = () => shoot([x + 2.9, YB + 1.8, z - 3.6], [x + 1, YB + 1.62, z - 2.8], 32);
        await m.scene(async () => {
          two();
          await m.lines([
            ['w2', 'Is this the queue for the POST?', G9({ mood: 'happy' })],
            ['vetri', 'It is, Granny Chellam. And you are first.', { mood: 'happy' }],
            [gran],
            ['w2', 'I have brought one. I wrote it MYSELF. It took me all WEEK.', G9({ mood: 'happy' })],
            [vet], ['vetri', 'Who is it for?', { mood: 'calm' }],
            [gran], ['w2', 'For that girl. The one with the red bicycle.', G9({ mood: 'calm' })],
          ]);
        });
        await letter(m, ['*THURSDAY WAS FINE.*', 'CHELLAM'], { head: '✉' });
        await m.scene(async () => {
          vet(); await m.sleep(1.4);
          await m.lines([
            ['vetri', '…I do not know her address, Granny.', { mood: 'sad' }],
            [gran], ['w2', 'Well, of COURSE you do. You are standing in it.', G9({ mood: 'happy' })],
          ]); vet(); await m.sleep(1.6);
        });
        at42 = 1; await press('Put it in number forty-two', async () => { P().man.play('give'); S.stamp(); emit('buzz', 120); word('RECEIVED', x + .6, YB + 2.4, z - 2, '#ffd23f', 1.8); await m.sleep(1.5); });
        await fade(1, .25); m.drop(rm); Q.slice(1).forEach((a, i) => { a.x += 1.4; a.y = a.fy = YT(a.x, a.z); }); { const [a, b] = [x + 3.1, z - 1.6]; g.x = a; g.z = b; g.y = g.fy = YT(a, b); g.yaw = g.want = -2.4; } const r2 = put('raman', .9, -4.3, .6), p = pillai(m, x + 3.1, z - 2.9, -PI / 2, YT(x + 3.1, z - 2.9)); p.brain = null; p.free = 1; p.fy = p.y; r2.play('stand'); fade(0, .3); const pl = () => shoot([x + 1.4, YB + 1.8, z - 3.7], [x + 3.1, YB + 1.62, z - 2.9], 32);
        await m.scene(async () => {
          two();
          await m.lines([
            ['pillai', 'I took the number nine. As far as it goes. And then I took a BOAT.', { ...PIL(p), mood: 'happy' }],
            [pl],
            ['pillai', 'I wondered, kanna. Only if it is no trouble. I am a careful man, I know the forms, and I am quite good at stamps.', { ...PIL(p), mood: 'worry' }],
            ['pillai', 'I wondered whether there might be… a desk. Near a window.', { ...PIL(p), mood: 'sad' }],
            [vet], ['vetri', 'It is a very SMALL window, sir.', { mood: 'calm' }],
            [pl], ['pillai', 'What does one see out of it?', { ...PIL(p), mood: 'worry' }],
            [vet], ['vetri', 'Everybody.', { mood: 'happy' }],
          ]);
          pl(); await m.sleep(1.8); credit(m, 'MR. V. PILLAI', 'The desk near the window'); await m.sleep(1.6); S.ring(); await m.sleep(.8); S.ring(); await m.sleep(.6); two();
          await m.lines([
            ['rosy', 'VETRI! Where ARE you? There are FOURTEEN PARCELS!', { kind: 'phone', mood: 'angry' }],
            ['vetri', 'I am at WORK, Aunty!', { mood: 'happy' }],
            ['rosy', 'WHICH one?', { kind: 'phone', mood: 'angry' }],
            [vet], ['vetri', 'Both.', { mood: 'sly' }],
            ['rosy', '…One is for the lighthouse. It ticks. I do not want to KNOW. Dry! On time! And with a SMILE!', { kind: 'phone', mood: 'happy' }],
            ['vetri', 'The smile is free. Is that the last delivery, Aunty?', { mood: 'calm' }],
            ['rosy', 'LAST? What do you mean, “LAST”?', { kind: 'phone', mood: 'shock' }],
          ]);
        });
        m.goal('One word in this is wrong'); play('tender'); shoot([x + 9, y + 5, z + 8], [x, y + 2, z], 46, [x + 13, y + 8, z + 11], [x, y + 2.4, z], 46, 30);
        await strike(m, { words: 'LAST DELIVERY', want: 'DELIVERY', size: 74, x: 66, y: 215 }, { title: 'WHAT IT SAYS ON THE BOX', say: async () => { await m.say('rosy', 'There is still one word too many.', { kind: 'phone', auto: true }); } }); await fade(1, .5);
      },
    },
    {
      at: () => { const q = PO(); return { x: q.x + 5, z: q.z + 1, y: YT(q.x + 5, q.z + 1), yaw: 0, hour: 7.2, rain: 0 }; }, quiet: 1, music: 'tender', run: async m => {
        await fade(1, .1); today(m, 7.2, 0); life.traffic = 0; m.noBike = 1; for (const a of [...m.actors]) m.drop(a); if (P().car) P().leave(true); G.s.ch10 = 1; const L = []; { const E = route(24, 748, JET[0], JET[1], e => e.type !== 'lane'); let acc = 0; for (let i = 1; i < E.length; i++) { const [ax, az] = E[i - 1], [bx, bz] = E[i], d = hyp(bx - ax, bz - az); for (; acc < d; acc += 1.5) L.push([lerp(ax, bx, acc / d), lerp(az, bz, acc / d)]); acc -= d; } } const c = bicycle(m, L[0][0], L[0][1], 0); c.noEnter = 1; P().enter(c, true); P().stay = true; m.un.push(() => { P().stay = false; }); let s = 0, yw = Math.atan2(L[2][0] - L[0][0], L[2][1] - L[0][1]);
        // round and round the bay, for as long as the names last
        const V = 5.2; m.tick(dt => { s += dt * V / 1.5; const n = L.length - 3, k = Math.min(n, s % (n + 14)), i = Math.floor(k), f = k - i, a = L[i], b = L[i + 1], tx = lerp(a[0], b[0], f), tz = lerp(a[1], b[1], f), w = Math.atan2(L[i + 2][0] - a[0], L[i + 2][1] - a[1]); if (hyp(tx - c.x, tz - c.z) > 8) yw = w; yw += wrap(w - yw) * (1 - Math.exp(-4 * dt)); c.x = tx; c.z = tz; c.yaw = yw; c.y = YT(tx, tz); c.v = k < n ? V : 0; c.vx = sin(yw) * c.v; c.vz = cos(yw) * c.v; });
        const cam = { f(dt, k) { const a = yw + 2.3; k.position.set(c.x + sin(a) * 9.5, c.y + 3.6, c.z + cos(a) * 9.5); k.position.y = Math.max(k.position.y, land(k.position.x, k.position.z) + 1.6); const r = [cos(yw + 2.3), -sin(yw + 2.3)]; k.lookAt(c.x + r[0] * 2.4, c.y + 1.5, c.z + r[1] * 2.4); k.fov = 46; } }; G.cam.shot = cam; m.un.push(() => { if (G.cam.shot === cam) G.cam.shot = null; }); await m.sleep(.1); m.goal(''); const mp = noMap(m), sp = document.getElementById('speed'), mo = document.getElementById('cash'), hid = v => { for (const q of [sp, mo]) if (q) q.style.visibility = v; }; hid('hidden'); m.un.push(() => hid('')); fade(0, 1); S.win(); await roll(m, ROLL()); mp(); hid('');
        await fade(1, .8); P().stay = false; P().leave(true); G.cam.shot = null;
      },
    },
  ],
  then() { G.s.ch10 = 1; G.lockHour = false; G.hour = 8; G.rain = G.rainTo = 0; const u = live.udan; P().put(u.x, u.z + 2, 0); bikeAt(u.x + 5, u.z + 5, 1); fade(0, .8); message('unknown', 'Hello? Is that the post office? I have found a letter here. It was behind the REFRIGERATOR. It says 1986. Is it too late?'); toast('The town is yours now. Jobs, races and side stories stay open', 'gold', 8); },
});

void rr; void pick; void place; void lerp; void damp; void ladderRoof; void foot; void free; void solid; void quiet; void night; void pillai; void wear; void onBike; void strokes; void PIL; void JUDGE; void sack; void hug; void page; void narrate; void route; void nearest; void phone; void clamp; void toy; void Elephant;
