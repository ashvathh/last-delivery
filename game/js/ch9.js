// Chapter 9, The Big Water: one day, one city, and everybody in it.
import { G, rr, pick, emit, on } from './state.js';
import { U } from './gfx.js';
import { mission, cine, message } from './story.js';
import { live } from './marks.js';
import { toast, word, narrate, fade, shout, hud, choose } from './hud.js';
import { S, play } from './sfx.js';
import { I } from './input.js';
import { ground, land } from './phys.js';
import { nearest, place } from './map.js';
import { life } from './life.js';
import { clamp, lerp, damp, wrap } from './people.js';
import { stand, bikeAt, ladderRoof, foot } from './ch1.js';
import { pillion } from './ch3.js';
import { npc, meet } from './tales.js';
import { P, here, night, quiet, letter, bagMesh, solid, spot, hyp } from './kit.js';
import { pillai } from './ch4.js';
import { wear } from './wear.js';
import { DAY, seabed, tide, deep, RX, JEEP, bedY, Wave, smash } from './flood.js';
import { flock } from './flock.js';
import { outWave } from './wavechase.js';
import { goat } from './goat.js';
import { roofNet } from './lib.js';
import { barge, loadBarge, BARGE } from './scales.js';
import { Elephant } from './rails.js';
import { pack, LOADS } from './pack.js';
import { Pal, eyes } from './bots.js';
import { ONE } from './naya.js';
import { ropes } from './rope.js';
import { crossing2, CROSS } from './ferry.js';
import { aboard } from './sea.js';

G.nine = 1; // the ninth chapter is here: the sea may misbehave
const sin = Math.sin, cos = Math.cos, PI = Math.PI, phone = { kind: 'phone' }, Y0 = 1.3;
export const shoot = (p, at, fov, q, at2, f2, t) => cine.set({ p, at, fov }, q ? { p: q, at: at2 || at, fov: f2 || fov - 4 } : null, t || 7);
// a stage of this day: the hour, the rain, the sky, and how many people are about
export const day = (m, h, rain = .1, dens = .3) => { night(m, h, rain); quiet(m, dens); if (rain > .85) { G.storm = 1; m.un.push(() => { G.storm = 0; }); } };
const white = { tint: { 2: '#f6f3ec' } };

// ===================================================================== 1. THE RUN-UP
const EDGE = [-50, 362], SLIP = [-62, 392];
const autoOf = m => {
  // Biju’s auto, on a road that has not had an auto on it since before there were autos
  const c = m.car('auto', RX(642) + .6, 642, PI, 0x1f7a3f); Object.assign(c, { rail: 1, ai: 1, noEnter: 1, lit: 1, v: 0, side: 1.1 }); const b = m.actor('biju', c.x, c.z, 0, { ghost: 1 }); b.free = 1; b.brain = null; b.car = c; b.man.play(c.sp.pose, { fade: .01 }); c.gt = goat(m, c.x, c.z, 0, -1.2, .8); c.b = b; let vy = 0;
  c.place = dt => { const z = c.z, x = RX(z) + c.side, a = Math.atan2(RX(z - 1) - RX(z + 1), -2), y = ground(x, z, c.y + .6, .7); c.x = x; c.yaw = a; if (dt && c.y > y + .12) { vy -= 15 * dt; c.y = Math.max(y, c.y + vy * dt); if (c.y === y) { S.land(6); c.pitch = .1; } } else { vy = Math.max(0, (y - c.y) / Math.max(dt || .016, .008)) * .8; if (vy > 8) vy = 8; c.y = y; } const y2 = ground(RX(z - 1.4) + c.side, z - 1.4, c.y + .8, .7); c.pitch = damp(c.pitch, -clamp((y2 - c.y) / 1.4, -.4, .4), 9, dt || .1); c.gt.set(c.x - sin(a) * .55 + cos(a) * .62, c.y + .34, c.z - cos(a) * .55 - sin(a) * .62, a + .5); };
  c.place(0); return c;
};
const GROUPS = [
  { nm: 'The fish buyers', x: -96, z: 424, cast: [['m3', 0, 0, 'sweep'], ['m1', 2.2, 1, 'talk1'], ['w3', -1.8, 1.8, 'hips'], ['m6', 1, -2, 'point']], quips: ['Do you MIND? We are SHOPPING!', 'I had my hand on that pomfret!', 'I am going, I am GOING. With the fish.'] },
  { nm: 'The Net Colony Eleven', x: -14, z: 452, sp: 5.2, scat: 2.4, cast: [['m2', 0, 0, 'happy', { 2: '#f6f3ec', 3: '#f6f3ec' }], ['m5', 6, 3, 'talk1', { 2: '#f6f3ec', 3: '#f6f3ec' }], ['m2', -5, 4, 'hips', { 2: '#f6f3ec', 3: '#f6f3ec' }], ['m1', 1, 8, 'look', { 2: '#f6f3ec', 3: '#f6f3ec' }], ['m5', -4, -4, 'talk2', { 2: '#f6f3ec', 3: '#f6f3ec' }]], quips: ['Ninety-nine for nine! It is the best pitch in the HISTORY of the WORLD!', 'He says run! RUN! Take two!', 'Bad light! Match drawn! Bring the stumps!'] },
  { nm: 'The bride and the groom', x: -106, z: 486, sp: 3.9, cast: [['w3', 0, 0, 'happy', { 2: '#c8322b' }], ['m1', 1.2, .4, 'folded', { 2: '#f6f3ec' }], ['m6', -2.4, 2.6, 'phoneSee', { 2: '#23232b' }]], quips: ['One more! With the sea behind us! …Darling. Where IS the sea?', 'You look lovely! KEEP LOOKING LOVELY! RUN!'] },
  { nm: 'The shell committee', x: -26, z: 500, sp: 3.5, cast: [['w1', 0, 0, 'sweep', { 2: '#14a39a' }], ['w5', 1.8, 1.4, 'talk1', { 2: '#e0218a' }], ['w1', -1.6, 1.2, 'talk2', { 2: '#f2c14e' }], ['w3', 1, -2, 'hips', { 2: '#6a1b9a' }]], quips: ['We were here FIRST! We have a committee!', 'My BUCKET! Somebody take the bucket!', 'This will be in the minutes, young man!'] },
];
mission({
  id: 'y1', main: 1, scoped: 1, title: 'The Run-Up', sub: 'The sea has gone out. It has left the door open', pay: 2600, rep: 124, music: 'tense', endText: 'THAT WAS THE SMALL ONE', load: ['raman', 'joseph', 'selvi', 'then', 'pintu', 'biju', 'm1', 'm2', 'm3', 'm5', 'm6', 'w1', 'w2', 'w3', 'w5'],
  giver: () => ({ x: EDGE[0], z: EDGE[1], name: 'The edge of the sea', icon: '!' }),
  stages: [
    {
      at: m => (seabed(m), { x: EDGE[0] - 1, z: EDGE[1] - 1, yaw: 0, hour: 6.05, rain: .1 }), quiet: 1, run: async m => {
        day(m, 6.05, .08, .15); seabed(m); U.uWater.value = -3.4; m.noBike = 1; if (P().car) P().leave(true);
        const [x, z] = EDGE, r = m.actor('raman', x - 1.6, z + 2.6, 0), j = m.actor('joseph', x + .2, z + 3.4, .3), s = m.actor('selvi', x + 2, z + 2.8, -.2); for (const a of [r, j, s]) a.brain = null; j.play('look'); s.play('hips');
        const C = GROUPS.flatMap(g => g.cast.map(([id, dx, dz, act, tint]) => { const a = m.actor(id, g.x + dx, g.z + dz, rr(-3, 3), { ...(tint ? { tint } : {}), ghost: 1 }); a.brain = null; a.free = 1; a.play(act, { fade: .01, at: rr(0, 3) }); return a; })); void C;
        m.goal('Look at the sea'); await m.at(x - .4, z + 1.6, 'Look at the sea', { r: 1.6 });
        await fade(1, .25); P().put(x - .4, z + 2.4, 0); bikeAt(-55.4, 363, 0); setTimeout(() => fade(0, .4), 60);
        await m.scene(async () => {
          shoot([-44, 4.6, 358], [-54, -1.2, 420], 50, [-47, 9, 364], [-58, -2, 510], 52, 11);
          await m.lines([
            ['selvi', 'Sixty boats. All lying down. It looks like a HOSPITAL.', { mood: 'worry' }],
            ['joseph', 'Seventy years I have been looking at this sea. I have never once seen it without its clothes on.', { mood: 'worry' }],
            [() => cine.two(r, j, { d: 3.2, side: -1 })],
            ['vetri', 'How far out is it, Appa?', { mood: 'worry' }],
            ['raman', 'Past the island. You could walk to Thomas’s for breakfast.', { mood: 'worry' }],
          ]);
          const t = m.actor('then', x + 6.4, z + .4, -PI / 2); t.brain = null; t.free = 1; t.go([[x + 2, z + 1.2]], 3.2); S.step?.(1);
          shoot([x - 2.4, 2.5, z + 5.8], { head: v => t.head(v) }, 38);
          await m.sleep(.7);
          await m.lines([['then', 'NOBODY walks anywhere! Who has a SAUCER?', { kind: 'shout', mood: 'shock', name: 'Thenmozhi' }]]);
          t.goal = null; t.x = x + 1.6; t.z = z + 1.4; t.face(P(), true); P().yaw = Math.atan2(t.x - P().x, t.z - P().z); cine.near(t, -16, 1.3, 1.62, { fov: 31 });
          await m.lines([
            ['then', 'I have driven all night. There is a storm out there as big as a COUNTRY. This is my tea. I am the storm. Look.', { name: 'Thenmozhi', mood: 'angry' }],
            [() => { S.whoosh(.2); }],
            ['then', 'I blow. All the tea goes to the other side. The saucer is dry. Lovely! Everybody goes and picks up fish.', { name: 'Thenmozhi', mood: 'sly' }],
            ['vetri', 'And when you stop blowing?', { mood: 'worry' }],
          ]);
          S.splash(.4); emit('splash', t.x, t.z, .6);
          await m.lines([
            ['then', '…These were my good shoes.', { name: 'Thenmozhi', mood: 'sad' }],
            [() => cine.two(P(), t, { d: 2.8 })],
            ['joseph', 'How much of it comes back?', { mood: 'worry' }],
            ['then', 'All of it. With INTEREST. Watch the crows. When the crows go, it has turned.', { name: 'Thenmozhi', mood: 'calm' }],
            [() => shoot([-74, 5.6, 392], [-40, -1, 450], 46, [-70, 5, 396], [-34, -1, 456], 44, 8)],
            ['raman', 'Half of Harbour is out there shopping, kanna. I shouted. They WAVED.', { mood: 'worry' }],
            [() => cine.near(P(), 14, 1.2, 1.62, { fov: 28 })],
            ['vetri', 'Nobody here listens to a shout, Appa. But there is one noise that everybody in this town has jumped away from, every day, for ten years.', { mood: 'sly' }],
          ]);
          S.horn(-55, 363, 'scooter'); await m.sleep(.5); S.horn(-55, 363, 'scooter'); await m.sleep(.5);
        });
      },
    },
    {
      at: m => (seabed(m), { x: -62, z: 363, yaw: 0, hour: 6.2, rain: .1, ride: 1 }), music: 'drive', quiet: 1, run: async m => {
        day(m, 6.2, .08, 0); seabed(m); U.uWater.value = -3.4; for (const a of [...m.actors]) m.drop(a); if (!P().car) { G.bike.x = -62; G.bike.z = 362; G.bike.yaw = 0; G.bike.v = G.bike.vx = G.bike.vz = 0; P().enter(G.bike, true); G.cam.snap(0); } P().stay = true; m.noBike = 1;
        const w = m.actor('w2', -78, 398, .4, { tint: { 2: '#e8dcc0' } }); w.brain = null; w.free = 1; w.y = -1.72; w.play('sit', { fade: .01 }); const ch = bagMesh(m, b => { b.box(0, .4, 0, .56, .06, .5, 0xd2342a, { id: 2001 }); b.box(0, .46, -.24, .56, .5, .05, 0xd2342a, { id: 2002 }); for (const s of [-.24, .24]) for (const q of [-.2, .2]) b.box(s, 0, q, .05, .4, .05, 0x5d3f25, { id: 2003 }); b.tube([.5, 0, .1], [.5, 1.7, .1], .03, 5, 0x5d3f25, { id: 2004 }); b.lathe(.5, 1.5, .1, [[1.05, 0], [.55, .32], [0, .44]], 10, 0xf7a516, { id: 2005 }); }); ch.position.set(-78, -1.74, 398); ch.rotation.y = .4;
        const tm = m.timer(200 + m.fails * 30, 'Until the crows go'); tm.end = () => m.fail('The crows have gone. And there are still people out there');
        m.chat([[1, 0], ['raman', 'Go BEHIND them, kanna. And then hoot. Like a sheepdog. With a carburettor.', {}], [16, 0], ['then', 'You are bringing them in like GOATS! I am going to write this down!', { name: 'Thenmozhi' }], [18, 0], ['selvi', 'I have eleven in the net! They are complaining about the CATERING!', {}]]);
        await flock(m, { home: SLIP, r: 11, groups: GROUPS, goal: (a, b) => `Bring everybody in to the slipway: ${a} of ${b}. Get behind them and hoot`, each: (a, b) => { if (a === Math.round(b * .6)) m.chat([[.3, 0], ['joseph', 'Look at them run! They did not run like this for the tax man!', {}]]); } });
        m.goal('One more: the old lady with the umbrella'); S.win(); m.chat([[.2, 0], ['selvi', 'That is nearly everyone. Except for Mrs. Rao. She has brought a CHAIR.', {}]]);
        await m.goTo(-78, 401.5, { r: 5, y: -1.72, icon: 'R' }); await m.until(() => P().speed < 3); await m.scene(async () => {
          P().car && (P().car.v = P().car.vx = P().car.vz = 0); const h = { x: w.x, z: w.z, y: -1.72, yaw: .4, head: v => w.head(v) }; cine.near(h, 24, 2.3, 1.3, { fov: 33, ty: 1.05 });
          S.horn(-78, 398, 'scooter'); await m.sleep(.5);
          await m.lines([
            ['w2', 'I am not a CHICKEN, young man.', { actor: w, name: 'Mrs. Rao', mood: 'angry' }],
            ['vetri', 'Mrs. Rao. The sea is coming back. Please.', { mood: 'worry' }],
            ['w2', 'Eighty-one years I have waited for a quiet beach. …It is the boy with the boat. You put me on a WET SEAT.', { actor: w, name: 'Mrs. Rao', mood: 'calm' }],
            ['vetri', 'This one is dry, madam.', { mood: 'calm' }],
            ['w2', 'Is it INSURED?', { actor: w, name: 'Mrs. Rao', mood: 'sly' }],
          ]);
        });
        w.man.stop(.1); w.car = G.bike; w.seat = [0, 1.02, -.82]; w.man.play('pass', { fade: .1 }); ch.removeFromParent(); m.goal('Take Mrs. Rao up the slipway'); shout(w, 'My CHAIR!', 1.6);
        m.chat([[1.4, 0], ['w2', 'You drive like my husband. He is dead.', { name: 'Mrs. Rao', kind: '', actor: w }]]);
        await m.goTo(-62, 366, { r: 6, y: Y0 }); tm.stop(); m.st.t = tm.t; S.win();
      },
    },
    {
      at: m => (seabed(m), { x: -62, z: 364, yaw: 0, hour: 6.35, rain: .1, ride: 1 }), music: 'drive', run: async m => {
        day(m, 6.35, .08, 0); seabed(m); U.uWater.value = -3.4; for (const a of [...m.actors]) m.drop(a); m.noBike = 1; P().stay = false; if (!P().car) { P().enter(G.bike, true); }
        const r = m.actor('raman', -55.6, 366.4, -PI / 2), s = m.actor('selvi', -55.2, 364.6, -1.4), c = m.st.auto = autoOf(m), pk = m.actor('pintu', RX(640) - 2.4, 640.6, 0, { y: -1.7 }); pk.brain = null; pk.free = 1; pk.play('look'); for (const a of [r, s]) a.brain = null;
        await m.scene(async () => {
          P().car && (P().car.v = P().car.vx = P().car.vz = 0); cine.over(P(), r, { fov: 36, h: 2 });
          await m.lines([['selvi', 'Forty-one, forty-two, and one chair. That is everybody.', { mood: 'happy' }]]);
          S.ring(); await m.lines([
            ['rosy', 'Vetri. I have counted my boys, and I am one short. And one goat. Where is PINTU?', { kind: 'phone', mood: 'worry' }],
            [() => cine.near(r, 12, 1.2, 1.62, { fov: 30 })],
            ['raman', '…Kanna. Where is Biju’s auto?', { mood: 'worry' }],
            [() => { shoot([RX(560) + 2, 1.4, 566], [c.x, -.6, c.z], 20, [RX(560) + 2, 1.2, 572], [c.x, -.6, c.z], 12, 6); S.horn(c.x, c.z, 'auto'); }],
            ['biju', 'We are the FIRST AUTO in the HISTORY of the WORLD to drive to the ISLAND!', { kind: 'phone', mood: 'happy' }],
            ['pintu', 'I have done the sum, Vetri Anna! It is only three hundred metres! And the goat is NAVIGATING!', { kind: 'phone', mood: 'happy' }],
          ]);
        });
        m.goal('Ride out along the old road and bring them back'); m.chat([[1.4, 0], ['raman', 'Stay on the stones, kanna! The sand is slow and the pools are slower!', {}], [2, 0], ['rosy', 'Tell Biju that I am going to be very CALM with him.', {}]]);
        await m.goTo(JEEP[0] - 2.6, JEEP[1] - 1.5, { r: 9, y: -1.7, icon: '?' });
        await m.until(() => { const k = P().car; if (k) { k.vx *= .93; k.vz *= .93; } return P().speed < 2; });
        await m.scene(async () => {
          const J = { x: JEEP[0], y: -1.72, z: JEEP[1] }; if (P().car) P().leave(true); G.bike.x = RX(498) - .6; G.bike.z = 498; G.bike.v = G.bike.vx = G.bike.vz = 0; P().put(J.x - 2.1, J.z - .4, PI / 2, -1.72); G.bike.hide = false; play('tender');
          shoot([J.x - 5.2, .3, J.z - 3.6], [J.x + .3, -.7, J.z], 40, [J.x - 4.4, .1, J.z - 2.9], [J.x + .3, -.7, J.z], 36, 8);
          await m.lines([
            ['vetri', 'Appa. There is a jeep out here. On the old road. It has been under the sea for years.', { mood: 'calm' }],
            ['raman', '…What colour is it?', { kind: 'phone', mood: 'worry' }],
            [() => cine.near(P(), 26, 1.35, 1.6, { fov: 31 })],
            ['vetri', 'White, once. There is a red cross on the door.', { mood: 'sad' }],
          ]);
          await m.sleep(1.1); shoot([J.x - 2.1, .5, J.z + 1.7], [J.x + .1, -.72, J.z - .45], 32, [J.x - 1.8, .36, J.z + 1.45], [J.x + .1, -.72, J.z - .45], 27, 9);
          await m.lines([
            ['raman', 'When your mother had the fever, I rang the doctor. He said: “I am on my way.” And he never came.', { kind: 'phone', mood: 'sad' }],
            ['raman', 'All these years. I have crossed the STREET, so as not to say good morning to that man.', { kind: 'phone', mood: 'sad' }],
            [() => cine.near(P(), -18, 1.15, 1.6, { fov: 27 })],
            ['vetri', 'He came, Appa. He got half way.', { mood: 'sad' }],
          ]);
          await m.sleep(1.6);
          await m.lines([
            ['raman', '…Is his bag there?', { kind: 'phone', mood: 'sad' }],
            ['vetri', 'It is on the seat.', { mood: 'calm' }],
            ['raman', 'Bring it. He will be wanting it back.', { kind: 'phone', mood: 'calm' }],
          ]);
        });
        G.s.flags.bag9 = 1; toast('You have the doctor’s bag', 'gold', 4); play('drive'); P().put(RX(498) + .9, 497.4, 0, -1.72);
        if (!P().car) { G.bike.yaw = 0; P().enter(G.bike, true); G.cam.snap(0); }
        m.goal('Ride on to Pintu and Biju'); m.chat([[2.4, 0], ['biju', 'I can see you! WAVE, Pintu! …Boss, small question. How do you get a wheel out from between two stones?', {}]]);
        await m.goTo(RX(634), 634, { r: 7, y: -1.7, icon: 'B' }); await m.until(() => { const k = P().car; if (k) { k.vx *= .94; k.vz *= .94; } return P().speed < 2.5; });
      },
    },
    {
      at: m => (seabed(m), { x: RX(632), z: 632, yaw: 0, y: -1.72, hour: 6.45, rain: .1, ride: 1 }), music: 'tense', quiet: 1, run: async m => {
        day(m, 6.45, .1, 0); seabed(m); U.uWater.value = -3.4; m.noBike = 1; P().stay = false; for (const a of [...m.actors]) m.drop(a); for (const q of [...m.cars]) if (q !== G.bike) m.dropCar(q);
        const c = autoOf(m), b = c.b; b.car = null; b.x = RX(639) - 1.1; b.z = 639; b.y = -1.72; b.free = 1; b.man.group.rotation.set(0, 0, 0); b.man.stop(.01); const pk = m.actor('pintu', RX(640) - 2.6, 640.4, PI, { y: -1.7 }); pk.brain = null; pk.free = 1; c.pitch = .12; b.play('happy');
        if (P().car) P().leave(true); G.bike.x = RX(630) - 1; G.bike.z = 630; G.bike.yaw = PI; G.bike.y = -1.7; G.bike.v = G.bike.vx = G.bike.vz = 0; P().put(RX(636.6) - 1.4, 636.6, 0, -1.72);
        await m.scene(async () => {
          b.face(P(), true); pk.face(P(), true); cine.two(P(), b, { d: 3.4, side: 1, push: .06 });
          await m.lines([
            ['biju', 'Boss! LOOK! We are standing in the middle of the SEA! I have played it a TUNE!', { mood: 'happy' }],
            ['vetri', 'Biju. Rosy Aunty says she is going to be very calm.', { mood: 'angry' }],
            ['biju', '…Oh no.', { mood: 'shock' }],
            [() => { pk.yaw = .3; pk.want = null; cine.near(pk, 16, 1.5, 1.5, { fov: 31 }); }],
            ['pintu', 'Vetri Anna. There is a white line over there. It was not there when we came.', { mood: 'worry' }],
            [() => { m.wave = new Wave(m, { z: 770, h: 13, x0: 40, x1: 900, calm: 1 }); shoot([RX(640) + 9, .3, 640], [230, 3, 770], 34, [RX(640) + 10, .4, 641], [230, 5, 770], 22, 7); S.rumble(.4); }],
            ['pintu', 'And it is getting THICKER.', { mood: 'shock' }],
          ]);
          m.wave.drop(); m.wave = null;
          S.caw(); emit('buzz', 200); await m.sleep(.6); shoot([RX(630) + 5, .4, 628], [RX(640) - 1, -.4, 641], 40, [RX(630) + 4.4, .2, 629], [RX(640) - 1, -.2, 641], 34, 6);
          for (let i = 0; i < 7; i++) setTimeout(() => { if (!m.over) S.caw(); }, i * 170);
          await m.lines([
            ['biju', 'The crows are leaving. Why are the CROWS leaving?', { mood: 'worry' }],
            ['vetri', 'Does the auto start?', { mood: 'worry' }],
            ['biju', 'It is THINKING about it!', { mood: 'shock' }],
          ]);
          S.zap?.(); S.horn(c.x, c.z, 'auto'); const w = m.wave = new Wave(m, { z: 742, h: 8 }); shoot([RX(600) - 9, 1.6, 612], [RX(650), 3.4, 690], 48, [RX(600) - 9, 1.2, 610], [RX(650), 4.6, 690], 44, 5); S.rumble(.9);
          for (let i = 0; i < 6; i++) { w.z -= 2.4; await m.sleep(.18); }
          await m.lines([['vetri', 'PINTU! ON THE BACK! BIJU! DRIVE!', { kind: 'shout', mood: 'shock' }]]);
        });
        b.car = c; b.man.play(c.sp.pose, { fade: .01 }); m.drop(pk); const p2 = pillion(m, 'pintu'); p2.seat = [0, 1.0, -.7]; G.bike.x = RX(634) - .9; G.bike.z = 634; P().put(RX(634), 632, PI, -1.72); G.bike.yaw = PI; P().enter(G.bike, true); G.cam.snap(PI); P().stay = true; play('chase');
        // the auto keeps just ahead: near enough to see, far enough to be rude to
        let av = 8; m.tick(dt => { if (G.cut || c.gone) return; const gap = P().z - c.z, want = clamp(17 + (15 - gap) * .5, 9, 23); av = damp(av, want, 2, dt); c.v = av; c.z -= av * dt * cos(Math.atan2(RX(c.z - 1) - RX(c.z + 1), 2)); if (c.z < 372) { c.z = 372; c.v = av = 0; } if (c.z < 392) c.side = lerp(-3, c.side, clamp((c.z - 372) / 20)); c.place(dt); });
        m.chat([[.3, 0], ['pintu', 'It is behind us! It is ALL behind us!', { actor: p2, kind: '' }], [1.6, 0], ['biju', 'The goat has SEEN it! The goat wants to DRIVE!', {}], [3, 0], ['pintu', 'It is doing SIXTY, Anna! We are doing fifty-FIVE!', { actor: p2, kind: '' }], [3.5, 0], ['biju', 'WE ARE FLYYYYING! TELL MY MOTHERRRR!', {}]]);
        const R = await outWave(m, { from: 634, end: 374, gap: 58 }); m.st.best = R.best; const w = R.w; w.z = Math.max(w.z, 396);
        // up the slipway, and then the sea arrives at the front door
        m.board = null; m.goal(''); let k = 0; shoot([-49, 4.4, 358], [-62, 2, 377], 58, [-49.6, 3.6, 359], [-62, 3.4, 374], 60, 2.2); P().locked = true; const u = m.tick(dt => { k += dt; w.z = Math.max(374, w.z - 30 * dt); if (w.z <= 375 && !w.hit) { w.hit = 1; smash(-62, 372, 70, 2.4); setTimeout(() => S.splash(1.4), 260); w.k = .7; } if (w.hit) { w.k = damp(w.k, 0, 1.4, dt); } }); await m.until(() => k > 2.4 || P().z < 366); u();
        await m.until(() => { const q = P().car; if (q) { q.vx *= .95; q.vz *= .95; } return P().speed < 3; });
        await fade(1, .4); P().locked = false; cine.off();
      },
    },
    {
      at: { x: -40, z: 366, yaw: PI / 2, hour: 6.7, rain: .3 }, music: 'tender', quiet: 1, run: async m => {
        day(m, 6.7, .3, .1); for (const a of [...m.actors]) m.drop(a); for (const q of [...m.cars]) if (q !== G.bike) m.dropCar(q); m.noBike = 1; P().stay = false; if (P().car) P().leave(true); deep(m, 1.42, .1); m.wl = .3;
        const x = -40, z = 365.6; bikeAt(x - 6, z - 2.4, .8); P().put(x, z, PI / 2); const r = m.actor('raman', x + 1.8, z - .2, -PI / 2), t = m.actor('then', x + 1.2, z + 1.9, -2.2), j = m.actor('joseph', x - .4, z + 2.4, 2.8), pk = m.actor('pintu', x - 1.5, z + .4, 1.5), b = m.actor('biju', x - 2.2, z - 1.2, 1.2), ro = m.actor('rosy', x - .8, z - 1.8, .6), gt = goat(m, x - 2.9, z + 1.4, 1.2, Y0); for (const a of [r, t, j, pk, b, ro]) a.brain = null; for (let i = 0; i < 5; i++) { const q = m.actor(['m3', 'w3', 'm1', 'w1', 'm2'][i], x + 5 + i * 1.3, z + rr(-2, 3), -PI / 2 + rr(-.4, .4)); q.brain = null; q.play(pick(['talk1', 'look', 'hips']), { at: rr(0, 2) }); } void gt;
        setTimeout(() => fade(0, .5), 60); S.splash(.6);
        await m.scene(async () => {
          shoot([x - 5.6, 3.1, z + 6], [x + .6, 1.7, z], 44, [x - 4.6, 2.7, z + 5.2], [x + .6, 1.7, z], 40, 9);
          await m.lines([
            ['joseph', '…Well. That was not so bad.', { mood: 'calm' }],
            ['then', 'That was the SMALL one.', { mood: 'worry', name: 'Thenmozhi' }],
            [() => cine.near(t, 12, 1.25, 1.62, { fov: 30 })],
            ['joseph', 'How do you know?', { mood: 'worry' }],
            ['then', 'Because we are still having a CONVERSATION.', { mood: 'angry', name: 'Thenmozhi' }],
            [() => cine.two(ro, b, { d: 2.9, side: -1 })],
            ['rosy', 'Biju. I am very calm.', { mood: 'calm' }],
            ['biju', 'It was the GOAT’S idea!', { mood: 'shock' }],
            [() => cine.two(P(), r, { d: 2.7, side: -1 })],
          ]);
          P().man.play('give'); await m.sleep(.6);
          await m.lines([
            ['raman', '“J. Cherian, Doctor.” It is still LOCKED. It is still dry inside.', { mood: 'sad' }],
            ['raman', 'I shall say good morning to him. If there is a morning.', { mood: 'calm' }],
            [() => cine.near(t, -14, 1.3, 1.62, { fov: 31 })],
            ['then', 'It is like stairs. One wave, and then a higher one. The next is at nine. And at MIDNIGHT it has the moon to help it.', { mood: 'worry', name: 'Thenmozhi' }],
            [() => cine.over(r, P(), { fov: 32 })],
            ['vetri', 'And they all come in by the same door.', { mood: 'worry' }],
            ['raman', 'The tide gate. The one with no winches.', { mood: 'calm' }],
            [() => cine.near(P(), 10, 1.15, 1.62, { fov: 27 })],
            ['vetri', 'Then we need something STRONGER than a winch.', { mood: 'angry' }],
            [() => cine.near(r, 12, 1.2, 1.62, { fov: 29 })],
            ['raman', '…I know somebody. She weighs four tonnes, and she owes me a bunch of bananas.', { mood: 'sly' }],
          ]);
        });
        await fade(1, .4);
      },
    },
  ],
  then() { fade(0, .5); P().put(-40, 363.6, PI); bikeAt(-43, 363.6, PI); message('muthu', 'I have put the lady on the 7:10. She has a first class ticket. She has eaten it.'); },
});

// ===================================================================== 2. TWENTY-FOUR TONNES
const GX = -349, GZ = 352, WY = 9.3;
const gateUp = (m, y = 2.8) => { live.gates.forEach(g => { g.position.y = y; g.userData.sol.off = y > 0; }); live.wheelM.forEach(w => { w.visible = false; }); m.un.push(() => { live.gates.forEach(g => { g.position.y = -4.6; g.userData.sol.off = false; }); live.wheelM.forEach(w => { w.visible = true; }); }); };
const HEAVY = [
  { id: 'flat', type: 'flat', t: 9, x: -391, z: 329, yaw: PI / 2, color: 0x2a7f62 }, { id: 'bus', type: 'bus', t: 7, x: -394, z: 349, yaw: 1.9 }, { id: 'ice', type: 'truck', t: 3, x: -372, z: 322, yaw: .6 }, { id: 'van', type: 'van', t: 2, x: -378, z: 344, yaw: 2.4 },
  { id: 'jeep', type: 'jeep', t: 2, x: -368, z: 362, yaw: -.4 }, { id: 'auto', type: 'auto', t: .5, x: -384, z: 318, yaw: 1.2, color: 0x1f7a3f },
];
const onions = (m, c) => { const g = bagMesh(m, b => { for (let i = 0; i < 60; i++) { const k = i / 60; b.ball(rr(-.9, .9), rr(0, .8) * (1 - Math.abs(k - .5)), -3.6 + k * 5.2, rr(.22, .34), pick([0xb5475f, 0xc65a6e, 0x9d3a55]), { n: 6, m: 4, id: 2030 + i % 4 }); } }); m.tick(() => { if (c.gone) { g.visible = false; return; } g.position.set(c.x, c.y + 1.25, c.z); g.rotation.set(c.pitch || 0, c.yaw, c.roll || 0, 'YXZ'); }); return g; };
const folkOn = (m, bg, n) => { const ids = ['m1', 'w3', 'm3', 'w1', 'm5', 'w5', 'm2', 'm6', 'w4', 'm4'], L = []; for (let i = 0; i < n; i++) { const a = m.actor(ids[i % ids.length], -360.5 - (i % 3) * 1.1, 326 + i * 1.25, PI / 2, { ghost: 1, tint: { 2: pick(['#e0218a', '#14a39a', '#f2c14e', '#d2342a', '#8ecae6', '#f6f3ec', '#6a1b9a']) } }); a.brain = null; a.free = 1; L.push(a); } void bg; return L; };
// what is standing on the barge: whatever he really parked there, or something like it
const cargo = (m, bg) => { const L = m.kp?.load?.some(q => q[6]) ? m.kp.load : HEAVY.map((q, i) => [q.id, q.type, [-350.6, -350.4, -345.4, -346, -354, -345][i], [329, 332.4, 336, 339.6, 339.6, 342][i], PI / 2, q.color ?? null, i < 5]), V = L.filter(q => q[6]).map(([id, type, x, z, yaw, col]) => { const c = m.car(type, x, z, yaw, col, { noEnter: 1 }); c.y = bg.y + .02; m.tick(() => { c.y = bg.y + .02; }); if (id === 'flat') onions(m, c); return c; }); const s = m.kp?.sat || [-345, 341, -PI / 2], E = new Elephant(s[0], s[1], s[2]); E.hold = 1; E.fy = bg.y; m.tick(() => { E.fy = bg.y; }); m.un.push(() => E.remove()); return { V, E }; };
const wearHat = a => { try { wear(a.man, 'wide'); } catch { } }, foot0 = a => [a.x, a.z];
mission({
  id: 'y2', main: 1, scoped: 1, title: 'Twenty-Four Tonnes', sub: 'Everything heavy in Harbour, please', pay: 2700, rep: 126, music: 'drive', endText: 'SHUT THAT DOOR!', load: ['raman', 'joseph', 'then', 'muthu', 'kamala', 'rane', 'biju', 'selvi', 'chhaya', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'w1', 'w3', 'w4', 'w5'],
  giver: () => ({ x: -363, z: 347, name: 'The tide gate', icon: '!' }),
  stages: [
    {
      at: { x: -364, z: 347, yaw: PI / 2, hour: 7.1, rain: .4 }, quiet: 1, run: async m => {
        day(m, 7.1, .4, .1); gateUp(m); deep(m, .35, 0); m.noBike = 1; if (P().car) P().leave(true); const bg = barge(m);
        const [x, z] = [-363, 347], r = m.actor('raman', x + 1, z - 1.6, -.6), t = m.actor('then', x + 2, z + .4, -1.9), j = m.actor('joseph', x - .8, z + 2.2, 2.6); for (const a of [r, t, j]) a.brain = null; r.play('look');
        const E = new Elephant(-386, 322, .8, { speed: 2.6 }); m.un.push(() => E.remove()); const mu = m.actor('muthu', -387.4, 319, .8); mu.brain = null; mu.free = 1;
        P().put(x - .5, z - .6, PI / 2);
        await m.scene(async () => {
          shoot([-374, 5.4, 338], [-352, 4, 350], 48, [-371, 4.6, 340], [-352, 4.4, 350], 44, 9);
          await m.lines([
            ['joseph', 'My grandfather oiled those winches every Sunday. He said they would outlive the PRIME MINISTER.', { mood: 'sad' }],
            [() => { const d = foot0(r); cine.near(P(), 12, 1.3, 1.62, { fov: 32 }); void d; }],
          ]);
        });
        await letter(m, ['*RECEIVED*', 'Two winches, cast iron, 1931. Harbour type. *Used.*', 'Sold for scrap. ₹ 8,200.', 'Also one oil can. (He was so fond of it.)'], { head: 'Sixth of May', sign: 'V. P., with thanks' });
        await m.scene(async () => {
          cine.near(t, -12, 1.35, 1.62, { fov: 31 });
          await m.lines([
            ['then', 'So. The gates are hanging up THERE. The guides are full of rust. To drag them down through that, you need twenty-four TONNES. By nine o’clock.', { mood: 'angry', name: 'Thenmozhi' }],
            [() => cine.two(P(), t, { d: 2.9 })],
            ['vetri', 'What weighs twenty-four tonnes?', { mood: 'worry' }],
            ['joseph', 'My brother’s opinions.', { mood: 'sly' }],
            [() => { r.man.play('point', { fade: .2 }); r.yaw = PI * .72; cine.near(r, 24, 1.5, 1.62, { fov: 32 }); }],
            ['raman', '…There is the old barge. If we tie HER to the gate. Over the beam. And she goes DOWN…', { mood: 'calm' }],
            [() => shoot([-367, 6.6, 322], [-349, 2.6, 340], 50, [-365, 9, 320], [-349, 3.4, 342], 48, 8)],
            ['then', '…then the gate goes down with her! It is a pair of SCALES! Raman, I could kiss you. I will not, I have a cold.', { mood: 'happy', name: 'Thenmozhi' }],
            [() => cine.near(P(), -14, 1.25, 1.62, { fov: 30 })],
            ['vetri', 'So we want something heavy.', { mood: 'calm' }],
            ['then', 'We want EVERYTHING heavy.', { mood: 'angry', name: 'Thenmozhi' }],
          ]);
          E.go([[-375.6, 333]], 3.2); mu.go([[-374.6, 329.6]], 3); E.trumpet(); shoot([-369.6, 1.9, 337.6], { head: v => v.set(E.x, 2.5, E.z) }, 48); await m.sleep(1.5); E.trumpet();
          await m.lines([
            ['muthu', 'Four TONNES! First class! She has eaten her ticket. And then the inspector’s HAT.', { mood: 'happy' }],
            ['vetri', 'Can she pull a gate down?', { mood: 'happy' }],
            ['muthu', 'PULL? Certainly not. She is a lady of a certain age. But nobody in the world is better at SITTING DOWN.', { mood: 'sly' }],
          ]);
          void bg;
        });
        await fade(1, .3);
      },
    },
    {
      at: { x: -366, z: 340, yaw: -PI / 2, hour: 7.6, rain: .5 }, run: async m => {
        day(m, 7.6, .5, 0); gateUp(m); deep(m, .5, 0); m.noBike = 1; for (const a of [...m.actors]) m.drop(a); if (P().car) { P().stay = false; P().leave(true); } if (!m.fresh) P().put(-366, 340, -PI / 2); G.cam.snap(-PI / 2); bikeAt(-362, 372 - 3, 0); fade(0, .4);
        const bg = barge(m), E = new Elephant(-377, 335, 1.2, { speed: 2.6 }); m.un.push(() => E.remove()); const mu = m.actor('muthu', -379, 332, 1), t = m.actor('then', -361, 322, -PI / 2), r = m.actor('raman', -361, 346.5, -2.2), k = m.actor('kamala', -365, 360, -1.4); for (const a of [mu, t, r, k]) a.brain = null; t.play('hips');
        const tm = m.timer(330 + m.fails * 60, 'Until the wave'); tm.end = () => m.fail('Nine o’clock. The wave came in, and there was nobody to shut the door');
        m.chat([[.6, 0], ['meher', 'This is Radio Neela, by candle. If you own something HEAVY, bring it to the tide gate. If you do not know if it is heavy, bring it anyway!', { name: 'Radio Neela' }], [2, 0], ['then', 'Drive them on over the gangway. Park them like biscuits in a TIN! I want twenty-two on the deck, and then we talk!', { name: 'Thenmozhi' }]]); m.goal('Get 22 tonnes on to the barge');
        const say9 = {
          flat: [['m3', 'Nine tonnes of ONIONS. I want them BACK. All of them. I have counted.', { name: 'The onion man' }]], bus: [['m5', 'This is the 42A. This bus TERMINATES here. All change, please!', { name: 'The bus driver' }]],
          ice: [['selvi', 'Three tonnes of ice and one shark! Do not ask me about the SHARK!', {}]], van: [['zoya', 'I have always wanted to see one of those SINK.', {}]],
          jeep: [['kamala', 'That is POLICE property, Vetri! …Next to the onions, please.', {}], ['rane', 'I am still IN this vehicle.', { name: 'Madam Rane' }]], auto: [['biju', 'Not my AUTO! She has only just learned to SWIM!', {}]], kav: [['muthu', 'SIT, my queen! …MAGNIFICENT! Look at that! That is how it is DONE!', {}]],
        };
        const V0 = HEAVY.map(q => ({ ...q })); let L; const pr = loadBarge(m, bg, V0, 22, { ele: E, on: v => { const q = say9[v.id]; if (q && !v.said) { v.said = 1; say9[v.id] = null; m.chat([[.4, 0], ...q]); } } }); { const q = m.board.V; onions(m, q[0].c); const rn = m.actor('rane', 0, 0, 0, { ghost: 1 }); rn.free = 1; rn.brain = null; rn.car = q[4].c; rn.seat = [-.42, .78, -.72]; rn.man.play('sit', { fade: .01 }); }
        L = await pr; tm.stop(); m.kp ??= {}; m.kp.load = L.V.map(v => [v.id, v.type, v.c.x, v.c.z, v.c.yaw, v.color ?? null, v.on]); m.kp.sat = [E.x, E.z, E.yaw]; m.st.t = tm.t; S.win(); m.goal('');
        await m.sleep(.8); await fade(1, .35);
      },
    },
    {
      at: { x: -362, z: 354.8, yaw: PI / 2, hour: 8.8, rain: .8 }, music: 'tense', quiet: 1, run: async m => {
        day(m, 8.8, .8, 0); gateUp(m); deep(m, .7, .2); m.noBike = 1; for (const a of [...m.actors]) m.drop(a); for (const c of [...m.cars]) if (c !== G.bike) m.dropCar(c); if (P().car) { P().stay = false; P().leave(true); }
        const bg = barge(m); bg.set(BARGE.top - .24); const K = cargo(m, bg), F = folkOn(m, bg, 13); const t = m.actor('then', -360.6, 344.4, 1.9), r = m.actor('raman', -361.6, 342.6, 1.6), j = m.actor('joseph', -362.4, 345.6, 2); for (const a of [t, r, j]) a.brain = null; P().put(-363, 343.8, PI / 2); void K;
        let gy = 2.8, gw = 2.8; m.tick(dt => { gy = damp(gy, gw, 1.6, dt); live.gates.forEach(g => { g.position.y = gy; }); });
        await m.sleep(.1); fade(0, .5);
        await m.scene(async () => {
          shoot([-368, 6.4, 326], [-350, 1.8, 337], 50, [-366, 7.4, 324], [-349, 2, 337], 48, 8);
          await m.lines([
            ['then', 'It is GROANING! That is good! That is a good groan! But it is not enough. I need two tonnes more, and we have run out of LORRIES!', { mood: 'shock', name: 'Thenmozhi' }],
            [() => cine.near(P(), 12, 1.25, 1.62, { fov: 31 })],
            ['vetri', '…How much does a PERSON weigh?', { mood: 'sly' }],
          ]);
          F.forEach((a, i) => setTimeout(() => a.go([[-357, a.z * .3 + 334 * .7], [-353 + (i % 5) * 2.1, 327 + ((i * 5) % 13) * 1.05]], 4.6, { rush: 1 }), i * 110)); m.tick(() => F.forEach(a => { a.fy = a.x > -359.6 ? bg.y + .02 : undefined; })); shoot([-362, 4.4, 348], [-352, 1.6, 334], 48, [-359, 4.8, 347], [-351, 1.4, 334], 46, 7);
          await m.lines([['selvi', 'EVERYBODY ON! Fat ones in the MIDDLE! I am not being rude, it is PHYSICS!', { kind: 'phone', mood: 'happy' }]]);
          await m.sleep(1.6); bg.set(BARGE.top - .5); bg.sway = .03; gw = 1.1; S.rumble(.8); S.clunk(); G.cam.add(1.1); emit('buzz', 300); word('GRRRAAAAAK', GX, 9, GZ, '#ffd23f', 2); shoot([-364, 3.4, 341], [-349, 4.6, 351], 44, [-363, 3.2, 342], [-349, 3.4, 351], 40, 5); await m.sleep(1.6); S.clunk(); G.cam.add(.4);
          await m.lines([
            ['then', 'It is MOVING! It is… it has stopped.', { mood: 'shock', name: 'Thenmozhi' }],
            [() => cine.near(r, 14, 1.3, 1.62, { fov: 31 })],
            ['raman', 'Twenty-three tonnes, nine hundred and thirty-five. The dial does not lie.', { mood: 'worry' }],
            ['joseph', 'What are we short?', { mood: 'worry' }],
            ['raman', '…Sixty-five kilos.', { mood: 'calm' }],
          ]);
          for (const a of [t, r, j, ...F]) { a.want = null; a.man.look = null; a.face(P(), true); } t.face(P(), true); shoot([-365.4, 1.9, 342.4], [-359.4, 2, 343.8], 46, [-365, 1.9, 342.7], [-359.4, 2, 343.8], 40, 5); await m.sleep(1.5); cine.near(P(), 4, 1.3, 1.62, { fov: 30, d2: 1.05, t: 4 }); await m.sleep(.7);
          await m.lines([
            ['joseph', 'What do you weigh, kanna?', { mood: 'sly' }],
            ['vetri', '…I had two dosas this morning.', { mood: 'worry' }],
            ['then', 'If you WALK on, it will only groan. It wants a KNOCK. It wants you from the top.', { mood: 'calm', name: 'Thenmozhi' }],
            ['vetri', 'The top of WHAT?', { mood: 'shock' }],
          ]);
        });
        m.goal('Run over the footbridge, under the gate'); m.chat([[1, 0], ['kamala', 'The water at Pier 7 has gone OUT again, Vetri! You have about a minute!', {}]]); solid(m, -337, 351.6, 1.7, 1.7, 0, 0, 9.32, { ramp: 1, ya: 9.32, yb: 6.9 }); bagMesh(m, b => { for (let i = 0; i < 7; i++) b.box(-337, 6.9 + i * .345, 353.1 - i * .47, 3.3, .3, .5, 0x9c6f45, { id: 2040 + i % 2 }); });
        m.up = 0; const net = roofNet(m, () => m.up ? WY : -9); const T2 = m.timer(95 + m.fails * 20, 'The wave'); void T2;
        await m.goTo(-358.6, 355.4, { foot: 1, r: 2 }); await m.goTo(-339.9, 356, { foot: 1, r: 1.8 }); m.goal('Round to the steps, and up!'); await m.goTo(-337, 362.2, { foot: 1, r: 1.1 }); await m.goTo(-339.3, 350, { foot: 1, r: 1.3, y: WY }); m.up = 1; m.goal('Out to the middle. And then… down');
        await m.at(-349, 351, 'JUMP!', { y: WY, r: 1.7, color: '#d2342a' }); hud.timer?.stop(); m.up = 0;
        await m.scene(async () => {
          P().put(-349, 350.6, PI, WY); shoot([-355, 11.4, 353.6], { head: v => P().man.head(v) }, 44); P().man.play('crouch', { fade: .2 });
          await m.lines([['vetri', 'Two dosas. Please let it have been TWO.', { mood: 'worry' }]]);
          net.end(); const p = P(), y1 = bg.y + .02, z0 = 350.6, z1 = 341.2; let k = 0; p.man.play('air', { fade: .1 }); S.jump(); G.slow = .45; shoot([-360, 5, 344], { head: v => P().man.head(v) }, 40);
          await m.until(dt => { k += dt / 1.15; const e = clamp(k), h = (1 - e) * WY + e * y1 + 2.4 * e * (1 - e) * 1.6; p.put(-349, z0 + (z1 - z0) * e, PI, h); return k >= 1; }); G.slow = 1; p.man.play('land', { fade: .05 });
          bg.set(BARGE.top - 1.2); bg.sway = .05; gw = -4.6; S.land(20); S.crash?.(); S.rumble(1); G.cam.add(2); emit('buzz', 600); word('KA-DUNNNNG!', GX, 7, GZ - 2, '#ffd23f', 3.2); for (let i = 0; i < 24; i++) G.fx.splash(GX + rr(-8, 8), .8, BARGE.z + rr(-10, 10), rr(1.5, 3)); for (const a of F) { a.fy = undefined; a.play('happy', { at: rr(0, 2) }); } F.forEach(a => { m.tick(() => { a.fy = bg.y + .02; }); }); m.tick(() => { p.put(-349, 341.2, PI, bg.y + .02); });
          gy = Math.min(gy, .2); shoot([-364, 2.6, 338], [-349, 1.4, 349], 46, [-363, 2.4, 339], [-349, 1, 349], 42, 5); await m.sleep(1.7);
          const w = new Wave(m, { z: 470, h: 6.4, x0: -560, x1: -140, lvl: .4 }); shoot([-376, 13, 331], [-346, 2, 362], 54, [-374, 11.5, 333], [-347, 4, 358], 52, 4); S.rumble(.9); let hit = 0; await m.until(dt => { w.z -= 46 * dt; if (w.z < 364 && !hit) { hit = 1; smash(GX, 358, 16, 4, { word: 'BHOOOOOM!', s: 3.4, cam: 2.4 }); G.fx.flash = .5; for (let i = 0; i < 30; i++) G.fx.splash(GX + rr(-12, 12), rr(5, 10), 353 + rr(-3, 2), rr(2, 4)); } if (hit) w.k = damp(w.k, .02, 3, dt); return hit && (hit += dt) > 2.6; }); w.drop();
          shoot([-363, 3.6, 330], [-350, .8, 338], 48, [-361.6, 3.2, 331.4], [-350, .8, 338], 44, 6); S.win(); for (let i = 0; i < 6; i++) setTimeout(() => { if (!m.over) S.horn(BARGE.x, BARGE.z, pick(['truck', 'auto', 'bus'])); }, i * 190);
          await m.lines([['then', 'It HOLDS! It HOLDS! Do not anybody get OFF!', { mood: 'happy', kind: 'shout', name: 'Thenmozhi' }]]);
          await m.sleep(.5);
        });
        await fade(1, .4);
      },
    },
    {
      at: { x: -363, z: 346, yaw: PI / 2, hour: 9.2, rain: .5 }, music: 'tender', quiet: 1, run: async m => {
        day(m, 9.2, .5, 0); gateUp(m, -4.6); deep(m, .7, .2); m.noBike = 1; P().man.stop?.(); for (const a of [...m.actors]) m.drop(a); for (const c of [...m.cars]) if (c !== G.bike) m.dropCar(c); const bg = barge(m); bg.set(BARGE.top - 1.2); cargo(m, bg);
        const x = -363, z = 345, t = m.actor('then', x + 1.7, z + .3, -PI / 2), r = m.actor('raman', x + .8, z + 2, -2.6), k = m.actor('kamala', x + .5, z - 2, -.4), ra = m.actor('rane', x + 2.2, z - 2.8, -.9), j = m.actor('joseph', x - 1.6, z + 1.6, 2.2); for (const a of [t, r, k, ra, j]) a.brain = null; wearHat(ra); P().put(x, z, PI / 2); bikeAt(-372, 341, 0); await m.sleep(.1); fade(0, .6);
        await m.scene(async () => {
          shoot([x - 4.6, 2.9, z + 4.4], [x + 1, 1.7, z - .4], 44, [x - 4, 2.7, z + 3.8], [x + 1, 1.7, z - .4], 40, 8);
          await m.lines([
            ['joseph', 'Ha! HA! In your FACE, sea!', { mood: 'happy' }],
            [() => cine.near(t, -10, 1.3, 1.62, { fov: 31 })],
            ['then', 'Four metres.', { mood: 'calm', name: 'Thenmozhi' }],
            ['vetri', 'What is four metres?', { mood: 'calm' }],
            ['then', 'The top of the gate. I have just measured it.', { mood: 'worry', name: 'Thenmozhi' }],
            [() => cine.near(P(), 14, 1.25, 1.62, { fov: 30 })],
            ['vetri', '…And tonight? With the moon?', { mood: 'worry' }],
            [() => cine.near(t, 10, 1.05, 1.62, { fov: 27 })],
            ['then', 'Six.', { mood: 'sad', name: 'Thenmozhi' }],
          ]);
          await m.sleep(1.2);
          await m.lines([
            [() => cine.two(P(), r, { d: 2.8 })],
            ['raman', 'Then it was never a wall, kanna. It is only a clock. We have bought fifteen hours.', { mood: 'calm' }],
            [() => cine.near(k, 14, 1.3, 1.62, { fov: 31 })],
            ['kamala', 'Fifteen hours to put forty thousand people somewhere ELSE. The schools are on the ground floor. The hill road is under a river. WHERE?', { mood: 'angry' }],
            [() => cine.near(ra, 12, 1.35, 1.7, { fov: 32 })],
            ['rane', 'May I say something? I have been sitting in a jeep, on a barge, next to an elephant. One has had time to think.', { mood: 'calm' }],
            ['rane', 'I know a building. The brochure says thirty-one floors. There are sixteen. There is marble. And nobody has ever lived in it.', { mood: 'sad' }],
            [() => cine.near(P(), -10, 1.2, 1.62, { fov: 28 })],
            ['vetri', 'Crescent One. Madam, it LEANS.', { mood: 'shock' }],
            ['rane', 'Two degrees. One gets used to it.', { mood: 'calm' }],
            ['kamala', 'And the STAIRS? They fell DOWN, madam. I was there.', { mood: 'angry' }],
            ['rane', 'They were put back. By order of the court. With real cement. I had never seen any before.', { mood: 'calm' }],
            [() => cine.near(r, 12, 1.25, 1.62, { fov: 30 })],
            ['raman', 'I was the watchman there for three years, kanna. Those sixteen floors were built by men who had still been PAID. It will lean. It will not fall. Not as long as its feet stay dry.', { mood: 'calm' }],
            [() => cine.over(P(), ra, { fov: 32 })],
            ['rane', 'I was keeping it for rich people. There turn out to be rather FEW of them.', { mood: 'sad' }],
            ['kamala', 'And who has the KEYS?', { mood: 'angry' }],
            ['rane', 'You do, Inspector. They are evidence. Left pocket.', { mood: 'sly' }],
          ]);
        });
        await fade(1, .4);
      },
    },
  ],
  then() { fade(0, .5); P().put(-366, 348, PI); message('kamala', 'Four hundred front doors, Vetri. I am standing in the lobby with a RING of keys. It weighs more than my jeep.'); },
});

// ===================================================================== 3. WHAT WOULD YOU TAKE?
const bridgeTop = x => ground(x, 0, 40, .5);
const YARD = () => [live.udan.x, live.udan.z];
// the one lorry in Harbour that is not on a barge. Its owner is asleep in the front
const lorry9 = (m, x, z, yaw, full = 0) => { const c = m.car('truck', x, z, yaw, 0x2f7f86, { noEnter: 1 }); const g = bagMesh(m, b => { const L = [[-.45, -1.2, .5, .7, .6, 0x4f7cac], [.4, -1.3, .6, .5, .5, 0xc8322b], [-.35, -.5, .7, .9, .5, 0x8a5a34], [.4, -.45, .5, .6, .6, 0xf2c14e], [0, -.9, .5, 1.5, .3, 0x2f9e5b], [-.4, .05, .6, .6, .5, 0x8d6a9f], [.35, .1, .5, 1, .5, 0xb5475f]]; L.slice(0, full * 3).forEach(([a, q, w, h, d, col], i) => b.box(a, .9, q, w, h, d, col, { id: 2050 + i, rot: i * .3 })); }); g.position.set(c.x, c.y, c.z); g.rotation.y = yaw; return c; };
export const street9 = (m, L) => L.map(([id, x, z, yaw, act, tint]) => { const a = m.actor(id, x, z, yaw, tint ? { tint: { 2: tint } } : {}); a.brain = null; if (act) a.play(act, { fade: .01, at: rr(0, 3) }); return a; });
mission({
  id: 'y3', main: 1, scoped: 1, title: 'What Would You Take?', sub: 'One lorry. Eleven streets. Nothing sticking out', pay: 2500, rep: 128, music: 'comic', endText: 'EVERYBODY OUT', load: ['rosy', 'biju', 'selvi', 'pintu', 'raman', 'kamala', 'rane', 'zoya', 'm1', 'm2', 'm3', 'm4', 'm5', 'w1', 'w2', 'w3', 'w4', 'w5'],
  giver: () => ({ x: YARD()[0], z: YARD()[1] + 1.4, name: 'Udan Couriers', icon: '!' }),
  stages: [
    {
      at: () => ({ x: YARD()[0] + .4, z: YARD()[1] + 1.8, yaw: PI, hour: 10.6, rain: .6 }), quiet: 1, run: async m => {
        day(m, 10.6, .6, 0); deep(m, .3, 0); m.noBike = 1; if (P().car) P().leave(true); const [x, z] = YARD(); await fade(1, .25);
        const lx = x - 7, lz = z + 7, c = lorry9(m, lx, lz, 1.9), k = m.actor('kamala', x - 1.6, z + 4.2, 2.6), b = m.actor('biju', x - 4.4, z + 5.2, 1.2), ro = m.actor('rosy', x + 1.4, z + 2.2, 2.4), s = m.actor('selvi', x + 3.2, z + 5.4, -2.2); for (const a of [k, b, ro, s]) a.brain = null; void c;
        street9(m, [['m4', x + 5, z + 7, -2, 'folded', '#f1ece0'], ['w1', x + 6.4, z + 5.6, -2.2, 'hips', '#e0218a'], ['m3', x + 7.4, z + 7.6, -2.4, 'talk1', '#d2342a'], ['w3', x + 4.6, z + 9, -2.6, 'phone', '#14a39a'], ['m1', x + 8.6, z + 6, -1.9, 'look', '#f2c14e']]);
        P().put(x + .2, z + 3.4, PI * .9); bikeAt(x + 3, z - .2, 1.2); setTimeout(() => fade(0, .4), 80);
        await m.scene(async () => {
          shoot([x + 9.4, 3.9, z + 12], [x - 1, 2.2, z + 4], 46, [x + 7.8, 3.5, z + 11], [x - 1, 2.2, z + 4], 42, 9);
          await m.lines([
            ['kamala', 'LISTEN! People go in the BUSES. Every bus, every auto, every ice cream van! And you take NOTHING! Only what is ALIVE!', { kind: 'shout', mood: 'angry' }],
            [() => cine.near(s, -12, 1.3, 1.62, { fov: 31 })],
            ['selvi', 'And if a thing is alive to ME, Inspector?', { mood: 'sad' }],
            [() => cine.near(k, 10, 1.25, 1.62, { fov: 30 })],
            ['kamala', '…One lorry. ONE. Whatever fits on it, comes. Whatever does not fit, learns to swim.', { mood: 'calm' }],
            [() => cine.near(b, 14, 1.4, 1.62, { fov: 32 })],
            ['biju', 'I still have the one I borrowed! The owner is asleep in the front! I have put a BLANKET on him!', { mood: 'happy' }],
            [() => cine.two(P(), ro, { d: 2.8 })],
            ['rosy', 'Eleven streets, on one lorry. Vetri. You have been putting too much into too little for ten years. Go.', { mood: 'calm' }],
          ]);
        });
        const said = [];
        await pack(m, LOADS[0], { on: q => { if (q.i === 5) m.chat([[.2, 0], ['selvi', 'That is my mother’s parrot. Say good morning to it, or it will tell people things about you.', {}]]); void said; } });
        m.goal(''); await m.scene(async () => {
          m.drop(ro); m.drop(b); s.x = x + 1.9; s.z = z + 4.6; s.y = Y0; s.face(P(), true); P().yaw = Math.atan2(s.x - P().x, s.z - P().z); cine.two(s, P(), { d: 2.7, side: -1 });
          await m.lines([['selvi', 'It is all THERE. You did not leave out the net.', { mood: 'happy' }], ['vetri', 'You would have gone back for it.', { mood: 'calm' }], ['selvi', '…I would have gone back for it.', { mood: 'sad' }]]);
        });
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: YARD()[0] + .4, z: YARD()[1] + 3, yaw: 0, hour: 12.2, rain: .8 }), quiet: 1, run: async m => {
        day(m, 12.2, .8, 0); deep(m, .5, 0); m.noBike = 1; for (const a of [...m.actors]) m.drop(a); for (const c of [...m.cars]) if (c !== G.bike) m.dropCar(c); if (P().car) P().leave(true); const [x, z] = YARD();
        lorry9(m, x - 7, z + 7, 1.9); const h = m.actor('m4', x + 1.8, z + 4.6, -2.3, { tint: { 2: '#f1ece0' } }), k = m.actor('kamala', x - 2.4, z + 4.4, 1.9), w = m.actor('w5', x + 3.4, z + 5.4, -2.2, { tint: { 2: '#2f9e5b' } }); for (const a of [h, k, w]) a.brain = null; P().put(x + .1, z + 3.2, .8);
        const dr = bagMesh(m, b => { b.box(0, 0, 0, 1, 2.05, .09, 0x8a5a34, { id: 2060 }); for (const [a, q] of [[-.24, .2], [.24, .2], [-.24, 1.15], [.24, 1.15]]) b.box(a, q, .05, .36, .72, .03, 0x6f4526, { id: 2061 }); b.ball(.4, 1, .1, .05, 0xd9b45a, { n: 7, m: 5, id: 2062 }); for (let i = 0; i < 13; i++) b.box(-.47, .62 + i * .085, .06, .1, .02, .02, 0xf6f3ec, { id: 2063 }); }); dr.position.set(x + 2.6, Y0, z + 3.9); dr.rotation.set(-.09, -2.3, 0); setTimeout(() => fade(0, .5), 80);
        await m.scene(async () => {
          shoot([x - 1.6, 3.1, z + 8], [x + 1.4, 2.35, z + 4.2], 42, [x - 1, 3, z + 7.4], [x + 1.5, 2.35, z + 4.2], 38, 8);
          await m.lines([
            ['kamala', 'Hamid Bhai. That is a DOOR.', { mood: 'angry' }],
            ['m4', 'It is my front door, madam.', { actor: h, name: 'Old Hamid', mood: 'calm' }],
            ['kamala', 'You are bringing a door, and leaving the HOUSE?', { mood: 'shock' }],
            [() => cine.near(h, 12, 1.2, 1.6, { fov: 30 })],
            ['m4', 'My daughter lives in Canada. She is forty-four. She is also this high. And this high. Every birthday, look. With a pencil.', { actor: h, name: 'Old Hamid', mood: 'sad' }],
            [() => { const d = [x + 2.6, z + 3.9]; shoot([d[0] - .55, 2, d[1] - 1.5], [d[0] + .2, 1.95, d[1] - .25], 34, [d[0] - .4, 2.5, d[1] - 1.35], [d[0] + .22, 2.65, d[1] - .27], 30, 6); }],
          ]);
          await m.sleep(1.4); cine.near(k, 10, 1.15, 1.62, { fov: 28 });
          await m.lines([['kamala', '…', { mood: 'sad' }], ['kamala', 'The door goes on FIRST.', { mood: 'angry' }]]);
        });
        dr.removeFromParent(); await pack(m, LOADS[1], { on: q => { if (q.i === 6) m.chat([[.2, 0], ['biju', 'Is the clock RIGHT? No? Then it is coming home with me.', {}]]); } });
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: YARD()[0] + .4, z: YARD()[1] + 3, yaw: PI, hour: 14.3, rain: .95 }), music: 'tender', quiet: 1, run: async m => {
        day(m, 14.3, .95, 0); deep(m, .75, .15); m.noBike = 1; for (const a of [...m.actors]) m.drop(a); for (const c of [...m.cars]) if (c !== G.bike) m.dropCar(c); if (P().car) P().leave(true); const [x, z] = YARD();
        lorry9(m, x - 7, z + 7, 1.9); const ro = m.actor('rosy', x + .6, z + 1.2, 0), r = m.actor('raman', x + 2.6, z + 3, -1.7), b = m.actor('biju', x - 2, z + 3.4, 2.2), pk = m.actor('pintu', x - 1.2, z + 2, 1.6), gt = goat(m, x - 3.2, z + 2.2, 1.2, Y0); for (const a of [ro, r, b, pk]) a.brain = null; P().put(x + .8, z + 3.6, PI); void gt; setTimeout(() => fade(0, .5), 80);
        await m.scene(async () => {
          shoot([x - 4.6, 3.3, z + 7.4], [x + .4, 2.3, z + 1.6], 46, [x - 3.8, 3.1, z + 6.8], [x + .4, 2.3, z + 1.6], 42, 9);
          await m.lines([
            ['rosy', 'Now us. Forty years, in one afternoon. Do not look at me like that, I am looking for my GLASSES.', { mood: 'worry' }],
            ['vetri', 'They are on your head, Aunty.', { mood: 'calm' }],
            ['rosy', 'I KNOW where they are.', { mood: 'angry' }],
            [() => cine.near(r, -14, 1.3, 1.62, { fov: 31 })],
            ['raman', 'I have only the one thing. I have carried it round from the back myself.', { mood: 'calm' }],
            [() => cine.near(P(), 12, 1.2, 1.62, { fov: 29 })],
            ['vetri', '…The red bicycle. That is HERS.', { mood: 'sad' }],
            ['raman', 'It has gone to every house on an island, kanna. It can manage one lorry.', { mood: 'calm' }],
          ]);
        });
        await pack(m, LOADS[2], { hint: 80, on: q => { if (q.i === 8) m.chat([[.2, 0], ['rosy', 'Page one, line one. One tin of biscuits. Your father ate them. He has never paid.', {}]]); } });
        play('tender'); await fade(1, .3); for (const a of [b, pk]) m.drop(a); lorry9(m, x - 7, z + 7, 1.9, 2); ro.x = x + .2; ro.z = z + .9; ro.yaw = PI; ro.want = null; P().put(x + 2.1, z + 1.2, -1.6); r.x = x + 3.2; r.z = z + 2.2; setTimeout(() => fade(0, .4), 80);
        await m.scene(async () => {
          shoot([x - 1.8, 2.9, z + 4.8], [x + 1, 2.45, z + .8], 40, [x - 1.4, 2.85, z + 4.3], [x + 1, 2.45, z + .8], 36, 10); ro.yaw = 1.2;
          await m.lines([
            ['rosy', 'There. “CLOSED.” In forty years I have never found that card. It was under the GOAT.', { mood: 'sad' }],
            ['vetri', 'Aunty. You have written something under it.', { mood: 'calm' }],
            ['rosy', 'I have written “until Tuesday”. One has to be realistic.', { mood: 'sly' }],
          ]);
          await m.sleep(.5);
        });
        await fade(1, .4);
      },
    },
    {
      at: () => ({ x: ONE.x + 8, z: ONE.z + 26, yaw: PI, hour: 15.8, rain: 1 }), music: 'tender', quiet: 1, run: async m => {
        day(m, 15.8, 1, 0); deep(m, .9, .2); m.noBike = 1; for (const a of [...m.actors]) m.drop(a); for (const c of [...m.cars]) if (c !== G.bike) m.dropCar(c); if (P().car) P().leave(true); await fade(1, .1);
        const X = ONE.x, Z = ONE.z, BY = bridgeTop(-566);
        await m.page(async () => {
          // over the big bridge, everybody
          const ids = ['m1', 'w3', 'm3', 'w1', 'm5', 'w5', 'm2', 'w4', 'm4', 'w2'], W = []; for (let i = 0; i < 14; i++) { const a = m.actor(ids[i % 10], -556 - i * 1.7, (i % 3 - 1) * 1.9 + rr(-.4, .4), -PI / 2, { ghost: 1, y: BY, tint: { 2: pick(['#e0218a', '#14a39a', '#f2c14e', '#d2342a', '#8ecae6', '#f6f3ec', '#6a1b9a', '#2f9e5b']) } }); a.brain = null; a.go([[a.x - 40, a.z]], rr(1.1, 1.5), { rush: 1 }); if (i % 2) a.man.layer('ph', 'carry', 'arms'); W.push(a); }
          const E = new Elephant(-561, .4, -PI / 2, { speed: 1.4 }); E.fy = BY; E.go([[-620, .4]], 1.4); m.un.push(() => E.remove()); fade(0, .3);
          cine.set({ p: [-588, BY + 2.6, 6.4], at: [-566, BY + 1.8, 0], fov: 42 }, { p: [-586, BY + 2.4, 6], at: [-568, BY + 1.8, 0], fov: 38 }, 9); await m.panel(1.5, 2.5, 60, 46, 'They walked. All eleven streets of them. It took five hours, and nobody pushed.', 6);
          const R = []; for (let i = 0; i < 6; i++) R.push(new Pal(m, X + 16 - i * 2.2, Z + 25 + (i % 2) * 1.6, PI / 2, { mark: 0 })); eyes(R); const gk = bagMesh(m, b => { R.forEach((q, i) => b.box(q.x, q.y + .92, q.z, .7, .45, .5, [0x8d6a9f, 0xc8322b, 0x4f7cac, 0xf2c14e, 0x2f9e5b, 0xb5475f][i], { id: 2070 + i, rot: i * .2 })); }); void gk;
          cine.set({ p: [X + 12, 3.2, Z + 31.4], at: [X + 10, 1.95, Z + 25.4], fov: 40 }, { p: [X + 11, 3, Z + 30.6], at: [X + 10, 1.95, Z + 25.4], fov: 37 }, 8); await m.panel(63, 2.5, 35.5, 46, '“Excuse me. Is this your GRANDMOTHER’S? Which floor?”', 5.4);
          cine.set({ p: [X + 34, 3, Z + 52], at: [X, 34, Z], fov: 52 }, { p: [X + 32, 3, Z + 50], at: [X, 30, Z], fov: 50 }, 8); await m.panel(1.5, 50.5, 32, 47, 'It leaned, a little. It had been waiting a long time for somebody to lean on.', 6, { cy: 1 });
          const ra = m.actor('rane', X + 6, Z + 21, 0), ha = m.actor('m4', X + 6.4, Z + 22.8, PI, { tint: { 2: '#f1ece0' } }); wearHat(ra); ra.brain = ha.brain = null; ra.play('give'); cine.two(ra, ha, { d: 2.8, side: -1 }); await m.panel(35, 50.5, 31, 47, '“Flat 804. Sea view. I am… extremely sorry about the sea.”', 6, { cy: 1 });
          const [ux, uz] = YARD(); P().man.hidden = true; cine.set({ p: [ux + 2.4, 2.9, uz + 5], at: [ux - .6, 2.7, uz - 1], fov: 38 }, { p: [ux + 2, 2.2, uz + 4.4], at: [ux - .6, 2.1, uz - 1], fov: 35 }, 7); await m.panel(67.5, 50.5, 31, 47, 'Harbour Town. Population: one goat’s hoofprint, and the rain.', 6, { cy: 1 });
        });
        P().man.hidden = false; await fade(1, .2); for (const a of [...m.actors]) m.drop(a);
        const px = X + 8, pz = Z + 26, k = m.actor('kamala', px + .4, pz - 1.8, 0), zy = m.actor('zoya', px + 2.2, pz - .6, -1.7), r = m.actor('raman', px - 1.7, pz - .7, 1.5), pk = m.actor('pintu', px - 1.3, pz - 2.4, .7); for (const a of [k, zy, r, pk]) a.brain = null; street9(m, [['m3', px - 4, pz - 5, .4, 'talk1', '#d2342a'], ['w1', px - 2.8, pz - 5.6, -.6, 'hips', '#e0218a'], ['m1', px + 3.4, pz - 6, .2, 'look', '#f2c14e'], ['w5', px + 4.8, pz - 5.2, -.8, 'talk2', '#2f9e5b']]); P().put(px, pz, PI); bikeAt(px + 4, pz + 2, 0); setTimeout(() => fade(0, .5), 80);
        await m.scene(async () => {
          shoot([px - 3.4, 3.1, pz + 3], [px + .2, 2.35, pz - 1.6], 44, [px - 2.8, 3, pz + 2.6], [px + .2, 2.35, pz - 1.6], 40, 9);
          await m.lines([
            ['kamala', 'Forty thousand, one hundred and SIX. I have counted heads until I see heads.', { mood: 'calm' }],
            [() => cine.near(P(), 12, 1.25, 1.62, { fov: 30 })],
            ['vetri', 'It was forty thousand four hundred and eighteen lamps. Last night.', { mood: 'worry' }],
            [() => cine.near(pk, 10, 1.4, 1.5, { fov: 31 })],
            ['pintu', 'Three hundred and twelve, Vetri Anna. I took it away in my head.', { mood: 'worry' }],
            [() => { S.ring(); cine.near(k, -12, 1.2, 1.62, { fov: 28 }); }],
            ['selvi', 'Vetri! The water is over the GATE! It came over the top like MILK! Old Chowk is full, and there are still people there!', { kind: 'phone', mood: 'shock' }],
            [() => cine.near(r, 12, 1.2, 1.62, { fov: 29 })],
            ['raman', 'It is only four o’clock.', { mood: 'shock' }],
            ['selvi', 'They went UP. They are on the ROOFS.', { kind: 'phone', mood: 'worry' }],
            [() => cine.near(P(), -10, 1.1, 1.62, { fov: 27 })],
            ['vetri', '…Where is the boat?', { mood: 'angry' }],
          ]);
        });
        await fade(1, .4);
      },
    },
  ],
  then() { fade(0, .5); P().put(ONE.x + 8, ONE.z + 26, 0); message('joseph', 'She is tied up at the Harbour end of the big bridge. She is old, she is rude, and she has never sunk twice. Hurry.'); },
});

// ===================================================================== 4. ROOM FOR THREE
export const DEEP = 2.15, B4 = { x: -482, z: 48, hx: 7.5, hz: 9.6, top: DEEP + .72 }, BRIDGE9 = [-498, 0];
const PEOPLE4 = [
  { id: 'm1', nm: 'The man on the 42A', on: 'bus', x: -434, z: 64, yaw: .02, tint: { 2: '#d2342a' }, hey: 'HERE! I have a ticket for the WHOLE DAY!', say: 'Seven rupees, that ticket. I want it in writing that the bus was LATE.' },
  { id: 'w1', nm: 'Saroja', on: 'ward', x: -396, z: 0, yaw: 1.2, tint: { 2: '#e0218a' }, hey: 'It is OAK! It FLOATS! I TOLD my husband!', say: 'My wedding wardrobe. My husband said it was too heavy. Look at it GO.' },
  { id: 'm4', nm: 'Mr. Bhat', on: 'lamp', x: -441.6, z: -62, yaw: .8, act: 'hang', tint: { 2: '#f6f3ec' }, hey: 'I am NOT a cat! But if you have a LADDER…', say: 'Forty years I have paid the tax for this lamp. It was time that it did something for ME.' },
  { id: 'cop', nm: 'The constable', on: 'booth', x: -438, z: 156, yaw: 2.6, act: 'point', hey: 'You there! Boats give way to the RIGHT!', say: 'I was not told to stop. So I have not stopped. …There has not been much traffic.' },
  { id: 'm6', nm: 'The parrot man', on: 'auto', x: -443, z: -118, yaw: .1, tint: { 2: '#2f9e5b' }, hey: 'Raja! Say HELP! …No, Raja. Not the PASSWORD!', say: 'He has told the whole street my bank number. Fortunately the street has gone.' },
  { id: 'w5', nm: 'The new bride', on: 'raft', x: -374, z: 3, yaw: .4, tint: { 2: '#c8322b' }, hey: 'This is NOT the honeymoon in the PICTURE!', say: 'He went for the camera. He said: “Stay there, darling, the light is lovely.”' },
];
export const boat4 = (m, x, z, yaw) => { const b = aboard(m, x, z, yaw, { color: 0x1d6fa5, end: [B4.x, B4.z, PI / 2, B4.top] }); b.y = DEEP; return b; };
mission({
  id: 'y4', main: 1, scoped: 1, title: 'Room for Three', sub: 'She is old, she is rude, and she floats', pay: 2800, rep: 130, music: 'chase', endText: 'THREE AT A TIME', load: ['joseph', 'kamala', 'selvi', 'raman', 'rosy', 'cop', 'm1', 'm4', 'm6', 'w1', 'w2', 'w4', 'w5'],
  giver: () => ({ x: BRIDGE9[0] - 4, z: 2, name: 'Joseph’s boat', icon: '!' }),
  stages: [
    {
      at: { x: B4.x, z: B4.z, y: B4.top, yaw: PI / 2, hour: 16.6, rain: .9 }, quiet: 1, run: async m => {
        day(m, 16.6, .95, 0); deep(m, DEEP); m.noBike = 1; if (P().car) P().leave(true); await fade(1, .2); barge(m, B4); const x = B4.x + 9.5, z = B4.z, y = B4.top;
        const j = m.actor('joseph', x - 3.6, z - .6, -PI / 2, { y }), k = m.actor('kamala', x - 6.2, z - 2.2, .9, { y }); for (const a of [j, k]) a.brain = null; const b = m.car('boat', x + 1.6, z + 1.2, PI / 2, 0x1d6fa5); b.y = DEEP; P().put(x - 5.8, z + .4, PI / 2, y); bikeAt(-505, -2, -PI / 2); const E4 = new Elephant(B4.x - 4.6, B4.z - 6, 1); E4.fy = y; E4.hold = 1; m.un.push(() => E4.remove()); setTimeout(() => fade(0, .5), 80);
        await m.scene(async () => {
          shoot([x - 10.4, y + 3.6, z + 4.6], [x + 20, y + 1, z - 4], 50, [x - 9, y + 3, z + 4], [x + 20, y + 1.4, z - 3], 46, 9);
          await m.lines([
            ['joseph', 'This morning she sank for us. Tonight she floats for us. There is a good BARGE.', { mood: 'calm' }],
            ['kamala', 'That is Canal Road. That was a BUS STOP. I once gave a man a fine for parking there.', { mood: 'sad' }],
            [() => cine.two(P(), j, { d: 2.7, side: 1 })],
            ['joseph', 'Take her. You know how. She pulls to the left, and she does not like to be told.', { mood: 'calm' }],
            ['vetri', 'How many does she hold?', { mood: 'worry' }],
            ['joseph', 'Three. And you. Four, and we will be looking for all five of you.', { mood: 'worry' }],
            [() => cine.near(j, 14, 1.25, 1.62, { fov: 30 })],
            ['joseph', 'And do not go right up to them, kanna. She has edges. Stop a little way off, and give them the ROPE.', { mood: 'calm' }],
            ['vetri', 'And if I miss?', { mood: 'worry' }],
            ['joseph', 'Then you will hear about it. Nobody shouts like a person on a wardrobe.', { mood: 'sly' }],
          ]);
        });
        await fade(1, .3); for (const a of [...m.actors]) m.drop(a); m.dropCar(b); boat4(m, x + 3, z, PI / 2); play('chase'); setTimeout(() => fade(0, .4), 80);
        toast('Get within reach, stop the boat, then hold {x} and let go on the green', '', 7);
        m.st.tries = await ropes(m, P().car, PEOPLE4, {
          drop: [x, z], side: [-3.4, 0], stay: 1, flow: [.5, .15], goal: (a, b) => `Get people off the street: ${a} of ${b}. Room for three`, dropGoal: n => `Take ${n === 1 ? 'your passenger' : 'them'} back to the barge`,
          on: (q, n) => { if (n === 3) m.chat([[3, 0], ['kamala', 'That is a full boat! I can see it from here! BACK, Vetri!', {}]]); }, ashore: (Q, n) => { if (n === 3) m.chat([[.5, 0], ['kamala', 'Three hundred and nine to go. The fishing boats have got most of them. Keep going!', {}], [2, 0], ['selvi', 'I have forty in a TRAWLER, and they are SINGING. Bring me somebody who can sing!', {}]]); },
        });
        m.goal(''); S.win(); await m.sleep(1); await fade(1, .35); { const c = P().car; P().stay = false; if (c) { P().leave(true); P().put(x - 6, z, PI / 2, y); m.dropCar(c); } }
      },
    },
    {
      at: () => ({ x: B4.x, z: B4.z, y: B4.top, yaw: PI / 2, hour: 17.4, rain: .9 }), quiet: 1, music: 'comic', run: async m => {
        day(m, 17.4, .95, 0); deep(m, DEEP); m.noBike = 1; for (const a of [...m.actors]) m.drop(a); for (const c of [...m.cars]) if (c !== G.bike) m.dropCar(c); await fade(1, .1);
        const X = -396, Z = 6; boat4(m, X, Z - 4, PI / 2); P().stay = true; const b = P().car; m.tick(() => { b.vx *= .9; b.vz *= .9; });
        // a low roof with a great deal of trouble on it
        const L0 = [X + 4.6, Z - 3.4], g = bagMesh(m, q => { q.box(0, 0, 0, 5.4, 1.42, 4.4, 0xc98f7a, { id: 2100 }); q.box(0, 1.42, 0, 5.6, .12, 4.6, 0xd9c3a3, { id: 2101 }); for (const e of [-1, 1]) q.box(e * 2.7, 1.5, 0, .16, .34, 4.6, 0xf1ece0, { id: 2102 }); }); g.position.set(L0[0], 1.3, L0[1]); const top = 2.84;
        const kid = m.actor('pintu', L0[0] - .4, L0[1] + 1, -1.5, { y: top, scale: .8, tint: { 2: '#f7a516' } }), w = m.actor('w4', L0[0] - 1.2, L0[1] - .9, -1.4, { y: top, tint: { 2: '#e0218a' } }), d = m.actor('w2', L0[0] + .9, L0[1] - .4, -1.4, { y: top, tint: { 2: '#5fa8d3' } }); for (const a of [kid, w, d]) { a.brain = null; a.fy = top; a.free = 1; } kid.play('happy'); const gt = goat(m, L0[0] - 1.6, L0[1] + .3, -1.2, top, .95); void gt; fade(0, .5);
        const nm = { kid: { actor: kid, name: 'A boy of six', kind: '' }, w: { actor: w, name: 'The flower seller', kind: '' }, d: { actor: d, name: 'Mrs. D’Souza', kind: '' } };
        await m.scene(async () => {
          shoot([X - 1.6, 4, Z - .4], [L0[0], 3.6, L0[1]], 46, [X - .9, 3.9, Z - .8], [L0[0], 3.7, L0[1]], 42, 9);
          await m.lines([
            ['w2', 'Young man! You will take my FISH first! She is a prize-winning FISH!', { ...nm.d, mood: 'angry' }],
            ['w4', 'And let that animal eat forty garlands? He has had six already!', { ...nm.w, mood: 'angry' }],
            ['pintu', 'I pulled his beard and he went MEHHH!', { ...nm.kid, mood: 'happy' }],
            [() => cine.near(P(), 14, 1.4, 1.5, { fov: 32 })],
            ['vetri', 'Thatha. The engine has stopped. And there is a dog, a cat, a fish, a goat, a flower shop and a small boy.', { mood: 'worry' }],
            ['joseph', 'Then ROW, kanna. The high roof is only across the lane. And whatever you do: do not leave the wrong two TOGETHER.', { kind: 'phone', mood: 'sly' }],
          ]);
        });
        await crossing2(m, CROSS[0], { bad: q => { m.chat([[.2, 0], ['w2', q[0] === 1 ? 'My FISH! …She is only frightened. Row BACK!' : 'They are on my HAT! Row back!', nm.d]]); } });
        m.chat([[.2, 0], ['w2', 'Six more trips than necessary. My husband could have done it in his HEAD.', nm.d]]); await m.sleep(1.6);
        await crossing2(m, CROSS[1], { bad: q => { m.chat([[.2, 0], q[1] === 1 ? ['w4', 'My MARIGOLDS! Row back, row BACK!', nm.w] : ['pintu', 'MEHHHHH!', nm.kid]]); } });
        await fade(1, .35);
      },
    },
    {
      at: () => ({ x: B4.x, z: B4.z, y: B4.top, yaw: PI / 2, hour: 18.2, rain: 1 }), quiet: 1, music: 'tense', run: async m => {
        day(m, 18.2, 1, 0); deep(m, DEEP); m.noBike = 1; for (const a of [...m.actors]) m.drop(a); { const c = P().car; P().stay = false; if (c) { P().leave(true); if (c !== G.bike) m.dropCar(c); } } for (const c of [...m.cars]) if (c !== G.bike) m.dropCar(c); await fade(1, .1);
        barge(m, B4); const x = B4.x + 9.5, z = B4.z, y = B4.top, k = m.actor('kamala', x - 6.4, z - 1.6, .8, { y }), s = m.actor('selvi', x - 4.2, z + 1.4, -2.2, { y }), r = m.actor('raman', x - 7.6, z + 1.6, 1.4, { y }); for (const a of [k, s, r]) a.brain = null; P().put(x - 5.4, z + .1, -2, y); bikeAt(-505, -2, -PI / 2); const bt = m.car('boat', x + 1.6, z + 1.2, PI / 2, 0x1d6fa5, { noEnter: 1 }); bt.y = DEEP; street9(m, [['m1', x - 11, z - 4, 1.2, 'talk1', '#d2342a'], ['w1', x - 12, z + 4, 1.4, 'hips', '#e0218a'], ['w5', x - 13, z - 2.4, 1.5, 'look', '#c8322b']]).forEach(a => { a.fy = y; a.y = y; }); fade(0, .5);
        await m.scene(async () => {
          shoot([x - 1.6, y + 2.5, z + 4.6], [x - 6, y + 1.3, z], 44, [x - 2.2, y + 2.4, z + 4], [x - 6, y + 1.3, z], 40, 9);
          await m.lines([
            ['kamala', 'Three hundred… three hundred and ONE. We are ELEVEN short.', { mood: 'worry' }],
            [() => cine.near(s, -12, 1.3, 1.62, { fov: 31 })],
            ['selvi', 'The nine old ladies. From the Shanti Home, behind the Clock Tower. They told EVERYBODY they had already left.', { mood: 'sad' }],
            ['vetri', 'Why would they say that?', { mood: 'worry' }],
            ['selvi', 'So as not to be a bother.', { mood: 'sad' }],
            [() => cine.near(r, 12, 1.2, 1.62, { fov: 30 })],
            ['raman', 'Nine, and two is eleven. Who are the other two?', { mood: 'worry' }],
          ]);
          S.ring(); cine.near(P(), -12, 1.2, 1.62, { fov: 28 });
          await m.lines([
            ['rosy', 'Vetri. Do not SHOUT. I am on a roof, with nine ladies and a flask.', { kind: 'phone', mood: 'calm' }],
            ['vetri', 'You went BACK?', { mood: 'shock' }],
            ['rosy', 'Somebody had to not believe them. Bring the boat. …No. Do NOT bring the boat.', { kind: 'phone', mood: 'worry' }],
            ['rosy', 'There is a wire down in the street. A big one. The water is SPARKLING.', { kind: 'phone', mood: 'shock' }],
          ]);
        });
        await fade(1, .4);
      },
    },
  ],
  then() { fade(0, .5); P().put(BRIDGE9[0] - 6, 0, -PI / 2); message('biju', 'Boss, there is a pile of planks on the roof of the cotton shop. I know because I put them there. In MARCH. I was going to build a bridge to the cinema.'); },
});
void message; void on; void live; void narrate; void choose; void I; void land; void nearest; void place; void life; void wrap; void stand; void ladderRoof; void foot; void npc; void meet; void here; void letter; void solid; void spot; void hyp; void pillai; void wear; void DAY; void tide; void bedY; void white; void hud; void phone;
