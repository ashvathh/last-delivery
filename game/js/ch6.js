// Chapter 6, Long, Long, Short: a hill railway, a hill with ears, and a woman with a red bicycle.
import { G, rr, pick, emit } from './state.js';
import { mission, cine, message } from './story.js';
import { live } from './marks.js';
import { toast, word, narrate, fade, shout, hud } from './hud.js';
import { S, play } from './sfx.js';
import { ground, land } from './phys.js';
import { nearest } from './map.js';
import { life } from './life.js';
import { clamp, lerp, damp } from './people.js';
import { I } from './input.js';
import { stand, bikeAt } from './ch1.js';
import { fog, onBike, wait } from './ch3.js';
import { npc, meet, free } from './tales.js';
import { P, here, night, quiet, letter, people, bagMesh, solid, mash } from './kit.js';
import { rail, rope } from './hills.js';
import { toy, ropeway, cabins, cabinSeat } from './rails.js';
import { isle } from './isle.js';
import { aboard, ashore, channel, patrol, lookoutFor, oars } from './sea.js';
import { room } from './rooms.js';
import { wear } from './wear.js';
import { driveTrain, diesel } from './engine.js';
import { signalBox, LANES, lamps, bearing, plot, handcar } from './yard.js';
import { jackfruit, dressAsHill, tusker, Elephant } from './kaveri.js';
import { KTINT, become, me, oldVillage, bicycle, persuade, doorstep, postRound, stampWork } from './kayal.js';
import { ease } from './thrill.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
const hush = m => { quiet(m, 0); life.traffic = 0; };
const shoot = (p, at, fov, q, at2, f2, t) => cine.set({ p, at, fov }, { p: q, at: at2 || at, fov: f2 || fov - 4 }, t || 7);
const YT = (x, z) => ground(x, z, 200, .3);
const NG = () => live.st_northgate, KS = () => live.st_kurinji, phone = { kind: 'phone' };
const plat = (q, a, b = 0) => [q.x + sin(q.yaw) * a + cos(q.yaw) * b, q.z + cos(q.yaw) * a - sin(q.yaw) * b];
const holdToy = (m, s, flip) => { toy.auto = false; toy.flip = !!flip; toy.s = s; toy.v = 0; toy.drive = () => { toy.v = 0; }; m.un.push(() => { toy.auto = true; toy.flip = false; toy.drive = null; toy.wait = 14; }); };

// ===================================================================== 1. YOU DO NOT DRIVE A TRAIN
mission({
  id: 'q1', main: 1, scoped: 1, title: 'You Do Not Drive a Train', sub: 'You ask', pay: 1800, rep: 90, music: 'drive', endText: 'POOP POOP!', load: ['muthu', 'then', 'zoya'],
  giver: () => { const [x, z] = plat(NG(), 3); return { x, z, y: NG().y, name: 'North Gate Station', icon: 'S' }; },
  stages: [
    {
      at: () => { const [x, z] = plat(NG(), 1); return { x, z, y: NG().y, yaw: NG().yaw, hour: .3, rain: .3 }; }, music: 'tense', quiet: 1, run: async m => {
        night(m, .3, .3);
        hush(m);
        await m.off();
        const q = NG(); holdToy(m, rail.len - toy.len / 2 - 3, true);
        const at = (id, a, b) => { const [x, z] = plat(q, a, b); const n = m.actor(id, x, z, q.yaw + PI, { y: q.y }); n.fy = q.y; return n; }, a = at('muthu', 3.4, 0), t = at('then', 4.8, .7);
        { const [x, z] = plat(q, 1.4); stand(x, z, q.yaw, q.y); }
        await m.scene(async () => {
          cine.two(P(), a, { d: 3 });
          await m.lines([
            ['muthu', 'The 23:40 is too FAT for my hill. She stops here. At half past, they hang your father’s coach behind a hired diesel and send it up. On MY line. Without ASKING.', { do: 'talk1', mood: 'angry' }],
            ['vetri', 'Up to where?', { mood: 'worry' }],
            [() => cine.near(t, 12, 1.5, 1.6, { fov: 31 })],
            ['then', 'The old Rane estate. Its own gate, its own guards, no telephone. Once he is in there, there is not one piece of paper that says he exists.', { mood: 'worry' }],
            [() => cine.near(a, -12, 1.4, 1.6, { fov: 30 })],
            ['muthu', 'BUT. To get there, they must go through Kurinji. And at Kurinji there are POINTS. One lever, and that coach rolls into my siding. And my siding has a gate. And my gate has a goat.', { mood: 'sly' }],
            ['vetri', 'Then we have to be up there first.', { mood: 'calm' }],
            ['muthu', 'We do. And I have hurt my shovelling arm.', { mood: 'sad' }],
            ['vetri', 'How?'],
            ['muthu', 'Shovelling. So. YOU will drive.', { mood: 'calm' }],
            [() => cine.near(P(), 14, 1.3, 1.62, { fov: 29 })],
            ['vetri', G.s.done.s18 ? 'That was ONE time. In DAYLIGHT. With a goat to help.' : 'I have never driven a train.', { mood: 'shock' }],
            [() => cine.over(P(), a, { fov: 32 })],
            ['muthu', 'You do not DRIVE a train, boy. You ASK.', { mood: 'happy' }],
          ]);
        });
        await fade(1, .35);
      },
    },
    {
      at: () => { const [x, z] = plat(NG(), 1); return { x, z, y: NG().y, yaw: NG().yaw, hour: .6, rain: .3 }; }, quiet: 1, run: async m => {
        night(m, .6, .3);
        hush(m);
        m.noBike = 1;
        await fade(1, .05);
        const a = m.actor('muthu', 0, 0, 0, { ghost: 1 }), mu = (t, x) => ['muthu', t, { actor: a, kind: '', ...(x || {}) }];
        setTimeout(() => fade(0, .5), 80);
        const s0 = rail.len - toy.len / 2 - 3;
        m.goal('Coal, then steam. Stop at the red signal');
        if (!m.fails) m.chat([[.8, 0], mu('Coal first! She does nothing on an empty stomach. Four shovels.'), [2, 0], mu('Now, steam. GENTLY. Push her up a little and wait for her to think about it.')]);
        await driveTrain(m, { from: s0, to: 928, flip: true, cab: [a], fire: .18, p: .2, end: 'SIGNAL', mast: 1, talk: [[1010, mu('Stop her at the signal. A driver who cannot stop is only a passenger with a hat.')]] });
        const D = diesel(m), dz = m.tick(() => D.put(Math.min(rail.len - 4, 928 + 62 - Math.min(16, (D.t = (D.t || 0) + 1 / 60) * 4)), -1));
        await m.scene(async () => {
          await m.sleep(.3); cine.near(a, 24, 2.2, 1.7, { fov: 34 });
          await m.lines([['muthu', 'She LIKES you. She let go of the brake as if you were family.', { mood: 'happy' }]]);
          D.t = 0; const p = rail.at(944), q = rail.at(976); S.horn(p.x, p.z, 'truck'); cine.set({ p: [p.x + 3.4, p.y + 3.2, p.z + 1], at: [q.x, q.y + 1.6, q.z], fov: 44 }, { p: [p.x + 3, p.y + 2.8, p.z + 1], at: [q.x, q.y + 1.6, q.z], fov: 36 }, 5);
          await m.lines([['vetri', 'Mr. Muthu. Behind us.', { mood: 'worry', auto: true }]]);
          await m.sleep(.8);
          cine.near(a, -20, 1.8, 1.7, { fov: 32 });
          await m.lines([['muthu', '…That is the diesel. That is EARLY. Nobody is EARLY on my hill!', { mood: 'shock' }]]);
        });
        dz(); D.put(-99, -1);
        m.goal('Get to Kurinji before the diesel. Slow down for the red numbers');
        await driveTrain(m, {
          from: 928, to: toy.stops[1], flip: true, cab: [a], fire: .55, p: .5, v0: 0, goats: [842, 700, 560, 455],
          chase: { train: 1, peek: 7, gap: 92, v: 7.1 + clamp(ease(m)) * .7 - m.fails * .35, name: 'The diesel', why: 'The diesel’s lamps came round the bend. They had seen you' }, end: 'KURINJI',
          talk: [[908, mu('Red on the board means a bend! Take it slow, or we will be walking!')], [872, mu('Goats! WHISTLE at them! They know my whistle. They hate it.')], [780, mu('It gets steep now. Feed her! FEED HER!', { kind: 'shout' })], [660, ['vetri', 'How did you do this for thirty-eight years?', { auto: true }], [.2, 0], mu('Slowly.')], [470, mu('I can see my canteen! Begin to stop NOW. She takes a long time to change her mind.')]],
        });
        m.goal('');
        S.whistle2(.3);
        word('KURINJI!', undefined, 0, 0, '#ffd23f', 1.6);
        S.win();
        await m.sleep(1.5);
        await fade(1, .35);
      },
    },
    {
      at: () => { const [x, z] = plat(KS(), 1); return { x, z, y: KS().y, yaw: KS().yaw, hour: 1.2, rain: .2 }; }, music: 'tense', quiet: 1, run: async m => {
        night(m, 1.2, .2);
        hush(m);
        const q = KS(); holdToy(m, toy.stops[1], true);
        const [x, z] = plat(q, 2.6), a = m.actor('muthu', x, z, q.yaw + PI, { y: q.y }); a.fy = q.y;
        { const [X, Z] = plat(q, .6); stand(X, Z, q.yaw, q.y); }
        fade(0, .4);
        await m.scene(async () => { cine.two(P(), a, { d: 2.9 }); await m.lines([['muthu', 'Four minutes ahead of them. FOUR! In thirty-eight years I have never been ahead of anything.', { do: 'happy', mood: 'happy' }], ['vetri', 'Where is this lever?', { mood: 'worry' }], ['muthu', 'In the signal box. Run! …Vetri. There are five levers. Did I say one? There are five.', { mood: 'worry' }]]); });
        G.lockHour = false;
      },
    },
  ],
  then() { const [x, z] = plat(KS(), 3); bikeAt(KS().x + 14, KS().z - 18, 2); void x; void z; message('then', 'The signal box is the green hut by the line. The signalman has been asleep since Tuesday. Do not wake him, he will want to explain it.'); },
});

// ===================================================================== 2. THE POINTS
const BOX = () => live.cabin6;
const T3 = (L, v) => L.map(([i, to, t, n, tag]) => ({ in: i, to, t, n: n || 3, v, tag }));
mission({
  id: 'q2', main: 1, scoped: 1, title: 'The Points', sub: 'Five levers. One of them is the right one. It keeps changing', pay: 1900, rep: 92, music: 'tense', endText: 'RIGHT AWAY!', load: ['muthu', 'then', 'm4', 'zoya'],
  giver: () => ({ x: BOX()[0], z: BOX()[1], y: land(...BOX()), name: 'The Signal Box', icon: 'L' }),
  stages: [
    {
      at: () => ({ x: BOX()[0] + 1.4, z: BOX()[1] - 2.2, yaw: 0, hour: 1.4, rain: .2 }), quiet: 1, run: async m => {
        night(m, 1.4, .2);
        hush(m);
        await m.off();
        const [x, z] = BOX(), a = npc(m, 'muthu', [x, z], PI, 'Muthu', { y: YT(x, z) });
        await meet(m, a, [
          ['muthu', 'Look at the board. Two lines come in. One line goes through. Then it opens like a hand, and every train wants its OWN finger.', { do: 'talk1' }],
          ['vetri', 'Why are there nine trains? It is half past one in the morning.', { mood: 'shock' }],
          ['muthu', 'They all run to MY timetable. This is yesterday evening.', { mood: 'calm' }],
          ['muthu', 'You can make a train wait at a signal. But not for LONG. Drivers are like milk.', { do: 'talk1' }],
          ['muthu', 'Blue goes to the platform. Orange to the goods yard. Green to the dam. RED goes in my siding.', { do: 'talk1' }],
          ['vetri', 'And if I get it wrong?'],
          ['muthu', 'Then somebody’s milk goes to the dam, and I hear about it until I DIE. Practise first. Milk, mail, and Tuesday’s tea.', { mood: 'worry' }],
        ]);
        await signalBox(m, T3([['a', 0, .8], ['a', 1, 6], ['b', 2, 12.5], ['a', 3, 18.5], ['b', 0, 21.5]], 50 - m.fails * 4), { need: 4, slack: 1, pat: 22, title: 'MILK, MAIL, TEA', why: 'The milk is at the dam. Muthu is lying down' });
        S.win();
        await m.scene(async () => { cine.near(a, 14, 1.5, 1.6, { fov: 31 }); await m.lines([['muthu', 'Not bad. NOT BAD. Now stop smiling. That was the easy one, and I can hear a diesel.', { mood: 'worry' }]]); });
      },
    },
    {
      at: () => ({ x: BOX()[0] + 1.4, z: BOX()[1] - 2.2, yaw: 0, hour: 1.6, rain: .2 }), music: 'chase', quiet: 1, run: async m => {
        night(m, 1.6, .2);
        hush(m);
        const [x, z] = BOX(), a = npc(m, 'muthu', [x, z], PI, 'Muthu', { y: YT(x, z) });
        a.play('talk1');
        m.chat([[1, 0], ['muthu', 'The one with the STAR is his. Red. My siding. If you only get one right tonight, get THAT one.', { kind: '', actor: a }], [22, 0], ['muthu', 'Use the signals! Make somebody WAIT! They are used to it!', { kind: '', actor: a }]]);
        const L = T3([['a', 1, .5], ['b', 0, 3.4], ['a', 2, 7.5], ['b', 1, 9.2], ['a', 0, 13.6, 4], ['b', 3, 17.2, 3, 1], ['a', 2, 18.4], ['b', 0, 23.4], ['a', 1, 25.2, 4]], 56 - m.fails * 4);
        let star = 0;
        await signalBox(m, L, { need: 6, slack: 2, pat: 15 + m.fails * 2, title: 'THE HIRED DIESEL', home: q => { if (q.tag) { star = 1; word('GOT HIM!', undefined, 0, 0, '#ff7a6b', 2); S.win(); } } });
        if (!star) { m.fail('The coach with the star went up to the estate'); await m.sleep(1); }
        await fade(1, .4);
      },
    },
    {
      at: () => { const [x, z] = plat(KS(), -9, 3); return { x, z, yaw: 0, hour: 1.9, rain: .1 }; }, music: 'tender', quiet: 1, run: async m => {
        night(m, 1.9, .1);
        hush(m);
        const q = KS(); holdToy(m, 300);
        const p = rail.at(404), yaw = Math.atan2(p.dx, p.dz), X = p.x + cos(yaw) * 5.2, Z = p.z - sin(yaw) * 5.2, y = YT(X, Z);
        const coach = bagMesh(m, b => { b.box(0, .5, 0, 2.2, .3, 7.6, 0x2b2b33, { id: 1440 }); b.box(0, .8, 0, 2.4, 2.1, 7.8, 0x23407a, { id: 1441 }); b.box(0, 1.3, 0, 2.44, .14, 7.84, 0xf6e7c1, { id: 1442 }); b.box(0, 2.9, 0, 2.6, .16, 8, 0xc9cfdb, { id: 1443 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { b.box(s * 1.21, 1.6, -2.6 + i * 1.7, .03, .8, 1.1, 0x2b2430, { id: 1444 }); for (let k = 0; k < 5; k++) b.box(s * 1.24, 1.58, -3.05 + i * 1.7 + k * .22, .03, .86, .035, 0x17121f, { id: 1445 }); } for (const s of [-1, 1]) for (const z2 of [-2.6, 2.6]) b.tube([s * .85, .38, z2], [s * .95, .38, z2], .36, 12, 0x17121f, { id: 1446 }); b.box(0, .85, 3.92, 1, 1.95, .05, 0x14101c, { id: 1447 }); b.box(0, .7, 4.1, 1.2, .1, .4, 0x5f6680, { id: 1448 }); b.box(.12, .8, 4.1, .2, .06, .2, 0xc9973f, { id: 1449 }); b.cyl(.12, .86, 4.1, .09, .2, 8, 0xffe9a8, { id: 1450, k: 2 }); b.box(.12, 1.06, 4.1, .2, .06, .2, 0xc9973f, { id: 1449 }); b.tube([.03, 1.1, 4.1], [.21, 1.1, 4.1], .02, 5, 0xc9973f, { id: 1449 }); });
        coach.position.set(X, y - .1, Z); coach.rotation.y = yaw; solid(m, X, Z, 1.25, 3.9, yaw, y - 1, y + 3);
        const ex = X + sin(yaw) * 5.6, ez = Z + cos(yaw) * 5.6, ey = YT(ex, ez), at = (id, r, f) => { const x = ex + cos(yaw) * r + sin(yaw) * f, z = ez - sin(yaw) * r + cos(yaw) * f; return m.actor(id, x, z, 0, { y: YT(x, z) }); }, a = at('muthu', 1.9, -.3), t = at('then', -2.4, .2);
        P().put(ex, ez + .3, yaw + PI, ey);
        const F = fx => { const lx = X + sin(yaw) * 4.25 + cos(yaw) * .12, lz = Z + cos(yaw) * 4.25 - sin(yaw) * .12; fx.quad(lx, y + .86, lz, 1.7, 1.7, 0, [1, .85, .45], .7 + sin(G.time * 7) * .1); fx.quad(lx, y + .86, lz, .4, .4, 0, [1, 1, .9], 1); };
        G.fxq.push(F);
        a.face(P(), true); t.face(P(), true);
        fade(0, .5);
        m.goal('Open the coach');
        await m.at(ex, ez, 'Open the door', { r: 2, y: ey });
        S.gate();
        await m.scene(async () => {
          shoot([ex + sin(yaw) * 2.4 + .4, ey + 1.9, ez + cos(yaw) * 2.4], [X, y + 1.5, Z], 40, [ex + sin(yaw) * 1.1, ey + 1.8, ez + cos(yaw) * 1.1], null, 34, 5);
          await m.lines([
            ['vetri', 'Appa?', { mood: 'worry' }],
            [() => { S.bell?.(X, Z); }],
            ['vetri', '…There is nobody in here.', { mood: 'shock' }],
            [() => cine.near(a, 12, 1.5, 1.6, { fov: 31 })],
            ['muthu', 'But… the STAR! It had a STAR on it!', { actor: a, mood: 'shock' }],
            [() => cine.near(t, 12, 1.4, 1.55, { fov: 30 })],
            ['then', 'They took him off at the tunnel. In a jeep. They sent the coach on, for anybody who was watching.', { actor: t, mood: 'worry' }],
            [() => { const lx = X + sin(yaw) * 4.1, lz = Z + cos(yaw) * 4.1; shoot([lx + sin(yaw) * 1.5 + cos(yaw) * .7, y + 1.5, lz + cos(yaw) * 1.5 - sin(yaw) * .7], [lx, y + .85, lz], 34, [lx + sin(yaw) * 1.1 + cos(yaw) * .5, y + 1.35, lz + cos(yaw) * 1.1 - sin(yaw) * .5], null, 28, 5); }],
            ['vetri', 'He left the lamp.', { mood: 'sad', auto: true }],
            [() => cine.near(P(), 10, 1.2, 1.62, { fov: 28 })],
          ]);
        });
        await letter(m, ['(Scratched into the brass of a signal lamp, with a nail)', '*They have another lamp where we are going. I asked.*', 'Look for me after dark, kanna. You know what I will be saying.', 'You will not listen. *You never do.*'], { head: 'Long, long, short', sign: 'R.' });
        G.lockHour = false;
        await fade(1, .3);
      },
    },
  ],
  then() { bikeAt(KS().x + 14, KS().z - 18, 2); const q = free(KS().x + 11, KS().z - 17, .5); P().put(q.x, q.z, 1); fade(0, .5); message('then', 'If he has a lamp, he will use it. You need high ground and a straight line. Bring me two straight lines and I will tell you exactly where he is. It is called engineering.'); },
});

// ===================================================================== 3. TWO LINES ON A MAP
const CLUBBACK = () => { const [x, z] = live.club; return { x: x + 4, z: z - 18.2 }; };
const LAMPAT = () => { const c = CLUBBACK(); return { x: c.x, z: c.z + 1, y: YT(c.x, c.z) + 9.4, code: 'LLS', o: 0 }; };
const DECOY = () => [
  { x: -1035, z: -905, code: 'steady', why: 'That is a kitchen. It has been on all evening' },
  { x: -1150, z: -985, code: 'flicker', why: 'That is only a bad bulb. It is not saying anything' },
  { x: -985, z: -1068, code: 'SSL', o: 1.3, why: 'Short, short, long. That is a jeep, turning' },
  { x: -1060, z: -1125, code: 'SLS', o: 2.2, c: [.7, .9, 1], why: 'Short, long, short. That is somebody signalling to somebody else' },
  { x: -1010, z: -960, code: 'steady', c: [1, .6, .35], why: 'That is a cooking fire' },
].map(l => ({ ...l, y: Math.max(YT(l.x, l.z) + 5, 80) }));
const HILLVIEW = { view: [-1190, -1160, -780, -780] };
const BEND = [-908, -898], ROCK = [-930, -1105], bendYaw = () => { const [x, z] = BEND, y = YT(x, z); let w = .8, bd = 9; for (let k = -4; k < 7; k++) { const q = .8 + k * .35, d = Math.abs(YT(x + sin(q) * 1.9, z + cos(q) * 1.9) - y) + Math.abs(k) * .01; if (d < bd) { bd = d; w = q; } } return w; }, bendAt = () => { const w = bendYaw(); return { x: BEND[0] + sin(w) * 2.6, z: BEND[1] + cos(w) * 2.6, yaw: w + PI }; };
mission({
  id: 'q3', main: 1, scoped: 1, title: 'Two Lines on a Map', sub: 'Somewhere down there, somebody is saying “do not come”', pay: 1900, rep: 94, music: 'tender', endText: 'FOUND YOU', load: ['then', 'zoya', 'muthu'],
  giver: () => ({ x: BEND[0], z: BEND[1], y: YT(...BEND), name: 'The bend above the tea', icon: 'V' }),
  stages: [
    {
      at: () => ({ ...bendAt(), hour: 20.6, rain: 0, bike: [-905, -884, 1] }), quiet: 1, run: async m => {
        night(m, 20.8);
        quiet(m, .1);
        await m.off();
        const [x, z] = BEND, Y0 = YT(x, z), yw = bendYaw();
        const a = npc(m, 'then', [x, z], yw, 'Thenmozhi', { y: Y0 }), LL = [LAMPAT(), ...DECOY().slice(0, 3)];
        lamps(m, LL);
        await meet(m, a, [
          ['then', 'From here, one light is a direction. It is not a PLACE. For a place you need two directions, from two hills. Where they cross, that is your father.', { do: 'talk1' }],
          [() => shoot([x + 5, YT(x, z) + 3.6, z + 5], [-1080, 82, -1040], 46, [x + 3, YT(x, z) + 3.2, z + 3])],
          ['vetri', 'There are lamps all over that valley.', { mood: 'worry' }],
          ['then', 'Yes. Kitchens. Jeeps. A bad bulb. But only one of them will be telling you to go home.', { mood: 'happy' }],
          [() => cine.near(P(), 12, 1.4, 1.62, { fov: 30 })],
          ['vetri', 'Long, long, short.', { mood: 'calm' }],
        ]);
        m.goal('Find the lamp that says: long, long, short');
        toast('Look around. Watch each lamp for a moment before you decide', '', 6);
        P().put(x - 2.4, z - 1.6, -2.3, YT(x - 2.4, z - 1.6));
        m.st.a = await bearing(m, LL, { yaw: Math.atan2(-1050 - P().x, -930 - P().z) });
        G.s.flags.q3a = m.st.a;
        await plot(m, [{ x, z, a: m.st.a, name: 'The bend' }], HILLVIEW);
        await m.scene(async () => { cine.near(a, 14, 1.5, 1.6, { fov: 31 }); await m.lines([['then', 'He is somewhere on that line. Which is nine kilometres long, and most of it is tea.', { mood: 'sly' }], ['then', 'Now from the top. The ropeway is running. I asked it to. GO.', { mood: 'calm' }]]); });
      },
    },
    {
      at: () => ({ ...bendAt(), hour: 21.2, rain: 0, bike: [-905, -884, 1] }), quiet: 1, run: async m => {
        night(m, 21.4);
        quiet(m, .1);
        const LL = [LAMPAT(), ...DECOY()], A = live.rope_a, B = live.rope_b;
        lamps(m, LL);
        ropeway.on = false; ropeway.u = 0; m.un.push(() => { ropeway.on = true; ropeway.slow = 1; });
        m.goal('Get to the ropeway');
        await m.goTo(live.view[0], live.view[1], { r: 7, stop: 1 });
        await m.off();
        const C = cabins[0];
        m.goal('Get in the cabin');
        await m.at(C.x, C.z, 'Get in', { r: 2.2, y: A.y });
        S.gate();
        const face = () => Math.atan2(-1090 - C.x, -1060 - C.z); P().board(() => { const q = cabinSeat(0), a = face(); return { ...q, x: q.x + sin(a) * .35, z: q.z + cos(a) * .35, yaw: a }; }, { pose: 'stand', still: 1 });
        const off = () => { if (P().mode === 'pass') P().alight(B.x - 1, B.z - 1.4, B.yaw, B.y); }; m.un.push(off);
        ropeway.on = true; ropeway.slow = 1.75;
        G.cam.snap(Math.atan2(-1090 - C.x, -1060 - C.z));
        m.goal('To the top');
        m.chat([[1.4, 0], ['zoya', 'Your father is BLINKING at us and we are doing GEOMETRY?', {}], [.3, 0], ['vetri', 'It is what he would want.', { auto: true }], [.3, 0], ['zoya', 'Your family is so weird. I love it.', {}], [3.5, 0], ['vetri', 'From up here it is all lamps. Every one of them is somebody who has not gone to bed.', { auto: true }], [.6, 0], ['then', 'My father used to say the valley is a letter that the hill reads every night.', {}], [.5, 0], ['vetri', 'What does it say?', { auto: true }], [.4, 0], ['then', 'Mostly “where are my glasses”.', {}]]);
        await m.until(() => C.s > rope.L - 3.2);
        ropeway.on = false;
        S.gate();
        off();
        const [x, z] = ROCK;
        m.goal('Walk out to the rock');
        await m.at(x, z, 'Look out over the valley', { r: 2, y: YT(x, z) });
        m.goal('Long, long, short. There are more lamps now');
        const b = await bearing(m, LL, { yaw: Math.atan2(-1060 - P().x, -990 - P().z) });
        const L = [{ x: BEND[0], z: BEND[1], a: G.s.flags.q3a ?? Math.atan2(LL[0].x - BEND[0], LL[0].z - BEND[1]), name: 'The bend' }, { x: P().x, z: P().z, a: b, name: 'The summit' }];
        await plot(m, L, { ...HILLVIEW, hit: { x: LL[0].x, z: LL[0].z, name: 'THE PLANTERS’ CLUB' } });
        await m.scene(async () => {
          cine.near(P(), 12, 1.4, 1.62, { fov: 29 });
          await m.lines([
            ['then', 'The Planters’ Club. It has been shut since they arrested her. Except that it is not shut. There are nine men in the garden, and all of them are bored.', phone],
            [() => { const l = LAMPAT(); cine.set({ p: [l.x + 60, 104, l.z - 34], at: [l.x, l.y - 3, l.z], fov: 40 }, { p: [l.x + 44, 100, l.z - 26], at: [l.x, l.y - 3, l.z], fov: 34 }, 9); }],
            ['vetri', 'How thick are the walls?', { mood: 'calm' }],
            ['then', 'The walls are thick. The window bars are 1931. You would need something that can pull four tonnes. Very quietly.', phone],
            [() => cine.near(P(), -12, 1.2, 1.62, { fov: 28 })],
            ['vetri', '…I know somebody who weighs four tonnes.', { mood: 'sly' }],
            ['then', 'I said QUIETLY, Vetri.', phone],
          ]);
        });
        G.lockHour = false;
        await fade(1, .35);
      },
    },
  ],
  then() { const A = live.rope_a, q = free(A.x + 3, A.z + 12, .5); P().put(q.x, q.z, 0); bikeAt(A.x + 6, A.z + 13, 0); fade(0, .5); message('zoya', 'You are going to sneak up on nine guards. With an ELEPHANT. I resigned from the wrong job.'); },
});

// ===================================================================== 4. A HILL WITH EARS
const EST = () => { const c = CLUBBACK(); return [[-1022, -1098], [-1042, -1104], [-1060, -1098], [-1076, -1086], [c.x + 3, c.z - 5]]; };
const KAN = { tint: { 2: '#5f7a3a', 3: '#3d4a2a' } };
const herdUp = (m, x, z, yaw) => { const E = new Elephant(x, z, yaw, { k: 1 }); m.un.push(() => E.remove()); return E; };
mission({
  id: 'q4', main: 1, scoped: 1, title: 'A Hill With Ears', sub: 'Four tonnes. On tiptoe', pay: 2100, rep: 98, music: 'stealth', endText: 'NICE HILL', load: ['raman', 'guard', 'm6'],
  giver: () => ({ x: -1016, z: -1092, y: YT(-1016, -1092), name: 'Kannan and Kaveri', icon: 'E' }),
  stages: [
    {
      at: () => ({ x: -1013, z: -1089, yaw: -2.2, hour: 22.4, rain: 0 }), quiet: 1, run: async m => {
        night(m, 22.4);
        hush(m);
        await m.off();
        const E = herdUp(m, -1025, -1097, .6), a = npc(m, 'm6', [-1016, -1092], .6, 'Kannan', { ...KAN, y: YT(-1016, -1092) }), N = { actor: a, name: 'Kannan, forest guard' };
        await meet(m, a, [
          ['m6', 'She remembers him. He used to walk up on Sundays and tell her about your school marks.', { ...N, do: 'talk1', mood: 'happy' }],
          ['vetri', 'What did she think?', { mood: 'calm' }],
          ['m6', 'She thought arithmetic could be better.', { ...N, mood: 'sly' }],
          [() => { E.trumpet(); shoot([-1018, YT(-1018, -1090) + 2.4, -1088], [E.x, E.y + 2.3, E.z], 40, [-1019, YT(-1018, -1090) + 2.2, -1090]); }],
          ['vetri', 'Kannan. How do you hide an elephant?', { mood: 'worry' }],
          [() => cine.near(a, 12, 1.5, 1.6, { fov: 31 })],
          ['m6', 'You do not hide her. You ask her to be a HILL. She is very good at it. She once did it for a whole Thursday.', { ...N, mood: 'calm' }],
          ['m6', 'Hold the jackfruit. When you walk, she walks. When you go down, she stops. And when a lamp turns, neither of you BREATHES.', { ...N, do: 'talk1', mood: 'worry' }],
        ]);
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: -1024, z: -1093, yaw: -2, hour: 22.8, rain: 0 }), quiet: 1, run: async m => {
        night(m, 22.8);
        hush(m);
        m.noBike = 1;
        P().put(-1024, -1093, -1.9, YT(-1024, -1093));
        G.cam.snap(-1.9);
        const E = herdUp(m, -1019, -1090, -1.9);
        dressAsHill(m, E);
        jackfruit(m);
        fade(0, .45);
        m.chat([[1.4, 0], ['m6', 'Slowly. She has never been a hill on a slope before.', { name: 'Kannan', kind: 'phone' }]]);
        const c = CLUBBACK(), G3 = [{ x: -1048, z: -1082, out: .3, look: PI - .25 }, { x: -1070, z: -1072, out: .2, look: PI + .1 }, { x: c.x + 15, z: c.z + 1, out: 1.2, look: PI - .1 }];
        await tusker(m, E, EST(), G3, { lvl: clamp(.6 - m.fails * .15, 0, 1), range: 27, view: .22, dist: 14.5, up: 5.6 });
        word('SHHHH…', undefined, 0, 0, '#ffffff', 1.6);
        S.pick();
        await m.sleep(.6);
        await fade(1, .35);
      },
    },
    {
      at: () => { const c = CLUBBACK(); return { x: c.x + 2, z: c.z - 4, yaw: 0, hour: 23.1, rain: 0 }; }, quiet: 1, run: async m => {
        night(m, 23.1);
        hush(m);
        m.noBike = 1;
        const c = CLUBBACK(), wz = c.z + 1.4, y0 = YT(c.x, c.z - 1);
        // a garden door with a cage over it, 1931
        const frame = bagMesh(m, b => { b.box(0, -.4, .02, 2.1, 2.75, .1, 0x14101c, { id: 1450 }); for (const s of [-1, 1]) b.box(s * 1.12, -.6, -.36, .18, 3.1, .86, 0xf6e7c1, { id: 1451 }); b.box(0, 2.36, -.36, 2.6, .2, .95, 0xf6e7c1, { id: 1451 }); b.box(0, -.7, -.36, 2.1, .72, .8, 0xc9b79c, { id: 1455 }); });
        const iron = bagMesh(m, b => { for (let i = 0; i < 9; i++) b.cyl(-.96 + i * .24, 0, 0, .035, 2.35, 6, 0x5f6680, { id: 1452 }); for (const q of [.12, 1.15, 2.2]) b.box(0, q, 0, 2.06, .09, .08, 0x5f6680, { id: 1453 }); });
        frame.position.set(c.x, y0, wz - .04); iron.position.set(c.x, y0, wz - .78);
        const E = herdUp(m, c.x, c.z - 8, PI), a = m.actor('raman', c.x, wz - .42, PI, { y: y0 + .02, ghost: 1 }); a.free = 1; a.fy = y0 + .02; a.brain = null;
        dressAsHill(m, E);
        const px = c.x + 1.55, pz = c.z - 1.5; P().put(px, pz, Math.atan2(c.x - px, wz - pz), YT(px, pz));
        const F = fx => { fx.quad(c.x + .55, y0 + .4, wz - .5, 1.5, 1.5, 0, [1, .85, .45], .55); fx.quad(c.x + .55, y0 + .4, wz - .5, .35, .35, 0, [1, 1, .9], 1); };
        G.fxq.push(F);
        fade(0, .4);
        const win = () => shoot([c.x - 2.1, y0 + 1.75, c.z - 2.7], [c.x + .5, y0 + 1.3, wz - .8], 40, [c.x - 1.7, y0 + 1.7, c.z - 2.2]);
        await m.scene(async () => {
          win();
          await m.lines([
            ['raman', 'I distinctly said do not come.', { mood: 'calm', actor: a }],
            [() => cine.near(P(), -12, 1.3, 1.62, { fov: 30 })],
            ['vetri', 'You said it three times. That is how I found you.', { mood: 'happy' }],
            [win],
            ['raman', '…I see the flaw.', { mood: 'sad', actor: a }],
            [() => shoot([c.x - 3.4, y0 + 2.1, c.z + .2], [E.x + .4, E.y + 1.9, E.z], 50, [c.x - 3, y0 + 2, c.z - .2])],
            ['raman', 'Kanna. There is a HILL behind you. It is eating.', { mood: 'shock', actor: a }],
            ['vetri', 'She was passing.', { mood: 'sly' }],
            [win],
            ['raman', 'KAVERI! You have put on weight!', { mood: 'happy', actor: a }],
          ]);
        });
        m.goal('Tie the rope to the bars');
        await m.at(c.x + .3, c.z - .4, 'Tie the rope', { r: 1.6, y: YT(c.x, c.z - .6) });
        S.clunk();
        const rope = bagMesh(m, b => b.tube([0, 1.2, 0], [0, 2, -6.9], .05, 6, 0xd8b48a, { id: 1454 })); rope.position.set(c.x, y0, wz - .8);
        E.x = c.x; E.z = c.z - 8; E.goal = null; E.hold = true;
        P().put(c.x + 1.9, E.z + .6, PI / 2 + PI, YT(c.x + 1.9, E.z + .6)); P().locked = true;
        const side = { rail: 1, f(dt, cc) { cc.position.set(c.x + 9.5, y0 + 3.6, c.z - 6.4); cc.lookAt(c.x, y0 + 1.5, c.z - 4.2); cc.fov = 46; } }, cu = m.tick(() => { if (!G.cut) G.cam.shot = side; });
        m.goal('Ask her to pull');
        await mash(m, 'PULL!', 17, { word: 'Again! Again!', slip: .06, each: v => { iron.position.z = wz - .8 - v * .34; rope.position.z = iron.position.z; iron.rotation.x = v * .1; E.z = c.z - 8 - v * 1.1; E.tilt = -.05 * v; if (Math.random() < .3) { S.hit(3); G.fx.puff(c.x + rr(-.8, .8), y0 + 1.2, wz - .8, 2, [.9, .86, .8], .3); } } });
        E.trumpet();
        S.crash(.8); S.hit(12); G.cam.add(1);
        word('CRRRUNCH!', c.x, y0 + 3, c.z, '#ffd23f', 1.6);
        for (let i = 0; i < 14; i++) G.fx.puff(c.x + rr(-1, 1), y0 + rr(.4, 2), wz - .6, 3, [.92, .88, .8], .5, 1.5);
        iron.position.set(c.x + .3, YT(c.x, c.z - 4) + .12, c.z - 3); iron.rotation.x = -1.52; rope.visible = false;
        await m.sleep(1.4);
        a.go([[c.x, c.z - 1.9]], 1.4);
        await m.sleep(1.3);
        cu(); G.cam.shot = null; P().locked = false;
        await m.scene(async () => {
          const qx = c.x + 1.9, qz = c.z - 2.3; P().put(qx, qz, -PI / 2, YT(qx, qz)); a.want = null; a.x = c.x; a.z = c.z - 2.2; a.fy = null; a.y = YT(a.x, a.z); a.face(P(), true); P().yaw = Math.atan2(a.x - qx, a.z - qz);
          cine.two(P(), a, { d: 3, side: 1 });
          P().man.mood = { smile: .7, brow: .5 };
          await m.lines([
            ['raman', 'You are thinner.', { mood: 'sad', actor: a }],
            ['vetri', 'It has been two DAYS, Appa.', { mood: 'happy' }],
            [() => cine.near(a, 12, 1.2, 1.6, { fov: 29 })],
            ['raman', 'Two days is a long time to be thin.', { mood: 'calm', actor: a }],
            [() => { cine.two(P(), a, { d: 2.7, side: 1 }); shout({ head: v => v.set(c.x + 12, y0 + 2, c.z + 8) }, 'Did you hear a TRUMPET?', 2.4); }],
            ['raman', 'I believe we are leaving.', { mood: 'worry', actor: a }],
            ['vetri', 'Can you walk to the railway?'],
            [() => cine.near(a, -12, 1.2, 1.6, { fov: 29 })],
            ['raman', 'I can walk to the railway. I would rather not RUN to the railway.', { mood: 'calm', actor: a }],
          ]);
        });
        await fade(1, .4);
        G.lockHour = false;
      },
    },
  ],
  then() { const q = free(KS().x + 11, KS().z - 17, .5); P().put(q.x, q.z, 1); bikeAt(KS().x + 14, KS().z - 18, 2); fade(0, .5); message('m6' in {} ? '' : 'muthu', 'Your father is in my canteen. He has corrected my menu. There is a trolley in the siding, with a handle at each end. Come quickly, he is starting on the tablecloths.'); },
});

// ===================================================================== 5. A HANDLE AT EACH END
mission({
  id: 'q5', main: 1, scoped: 1, title: 'A Handle at Each End', sub: 'He pulls. You push. He talks', pay: 1900, rep: 96, music: 'tender', endText: 'TOGETHER', load: ['raman', 'muthu', 'then'],
  giver: () => { const [x, z] = plat(KS(), 3); return { x, z, y: KS().y, name: 'Kurinji Station', icon: 'S' }; },
  stages: [
    {
      at: () => { const [x, z] = plat(KS(), 1); return { x, z, y: KS().y, yaw: KS().yaw, hour: 23.6, rain: 0 }; }, quiet: 1, run: async m => {
        night(m, 23.6);
        hush(m);
        await m.off();
        holdToy(m, 420);
        const q = KS(), at = (id, a, b) => { const [x, z] = plat(q, a, b); const n = m.actor(id, x, z, q.yaw + PI, { y: q.y }); n.fy = q.y; return n; }, a = at('raman', 3.2, 0), u = at('muthu', 4.6, .8);
        { const [x, z] = plat(q, 1.2); stand(x, z, q.yaw, q.y); }
        await m.scene(async () => {
          cine.near(u, -14, 1.7, 1.6, { fov: 33 });
          await m.lines([
            ['muthu', 'They are searching every road. But nobody searches a RAILWAY. They think it only goes when I say.', { actor: u, mood: 'sly' }],
            [() => cine.two(P(), a, { d: 3 })],
            ['raman', 'Then’s house, at the dam. Four hundred metres of line, over the viaduct. On that.', { mood: 'calm' }],
            ['vetri', 'That is a plank with wheels.', { mood: 'worry' }],
            [() => cine.near(u, 12, 1.5, 1.6, { fov: 31 })],
            ['muthu', 'That is a Class Two Permanent Way Trolley. It is older than your FATHER.', { actor: u, mood: 'angry' }],
            [() => cine.near(a, 12, 1.3, 1.6, { fov: 29 })],
            ['raman', 'A handle at each end, kanna. When I pull, you push. It does not work any other way.', { mood: 'happy' }],
            [() => cine.near(P(), -12, 1.25, 1.62, { fov: 28 })],
            ['vetri', 'You said: ask me when I am out.', { mood: 'calm' }],
            [() => cine.near(a, -12, 1.1, 1.6, { fov: 27 })],
            ['raman', '…Yes. I did say that.', { mood: 'sad' }],
          ]);
        });
        await fade(1, .35);
      },
    },
    {
      at: () => { const [x, z] = plat(KS(), 1); return { x, z, y: KS().y, yaw: KS().yaw, hour: 23.8, rain: 0 }; }, quiet: 1, run: async m => {
        night(m, 23.8);
        hush(m);
        m.noBike = 1;
        await fade(1, .05);
        holdToy(m, 470);
        const a = m.actor('raman', 0, 0, 0, { ghost: 1 });
        setTimeout(() => fade(0, .6), 80);
        m.goal('Pump in time with him');
        await handcar(m, {
          from: 372, to: 34, father: a, beat: .9, top: 2.9, label: 'To the dam', talk: [
            .6, ['raman', 'Up. And down. And up. There.', { mood: 'calm' }], 1.2,
            ['raman', 'She was twenty-three. She had a red bicycle, and an opinion about commas.', { mood: 'happy' }],
            ['vetri', 'Where did you meet?', {}],
            ['raman', 'We did not meet. I kept the tide gate. She kept the post office, on the island. There was a mile of water in between.', { mood: 'calm' }],
            ['raman', 'But at ten o’clock every night the two lighthouses said good night to each other. And I had a lamp. So I said good night as well. Nobody had told me not to.', { mood: 'happy' }],
            ['vetri', 'And she answered?', {}],
            ['raman', 'With her bicycle lamp. She spelled everything out. In FULL. It took her eleven minutes to say “good evening”.', { mood: 'happy' }],
            .8, ['raman', 'Fourteen months, kanna. I knew her handwriting, in light, before I ever heard her voice.', { mood: 'sad' }],
            ['vetri', 'What happened to the island, Appa?', {}],
            ['raman', 'A young man came to measure the beach. He measured it twice, and thanked them for the tea.', { mood: 'worry' }],
          ],
          fast: {
            s: 178, gap: 58, top: 5.4, beat: .62, v: 5.35 + clamp(ease(m)) * .35 - m.fails * .4, name: 'The diesel', why: 'Two men in a diesel, very out of breath, very pleased with themselves',
            go: () => { play('chase'); S.horn(P().x, P().z, 'truck'); m.goal('FASTER! Up, down, up!'); },
            talk: [['vetri', 'Appa. There is a light behind us.', { mood: 'shock' }], ['raman', 'So there is. Up. And DOWN, kanna. And UP!', { mood: 'worry' }], 4, ['raman', 'You are pushing when I am pushing!', { mood: 'angry' }], ['vetri', 'I have been pushing my whole LIFE, Appa!', {}], 2, ['raman', 'I can see Then’s window! She has put the kettle on!', { mood: 'happy' }]],
          },
        });
        play('tense');
        m.goal('');
        await m.scene(async () => {
          const p = rail.at(128), q = rail.at(150); void q;
          shoot([p.x + 26, p.y + 9, p.z + 16], [p.x, p.y, p.z], 46, [p.x + 22, p.y + 7, p.z + 13], null, 40, 5);
          await m.lines([['raman', 'I took the pin out of the viaduct points. It is not sabotage. It is maintenance.', { actor: a, mood: 'sly' }]]);
          S.crash(.6); word('CLUNK. …CLUNK.', undefined, 0, 0, '#ffffff', 1.6);
          await m.sleep(1.2);
        });
        await fade(1, .4);
      },
    },
    {
      at: () => ({ x: live.control.x + 3, z: live.control.z + 4, y: live.control.y, yaw: 0, hour: 1, rain: 0 }), music: 'tender', quiet: 1, run: async m => {
        night(m, 1);
        hush(m);
        await fade(1, .05);
        const R = room(m, 'warm', { w: 6.6, d: 4.6, name: 'The control house', wall: 0xd98a5b, wall2: 0xa85a3b, floor: 0x9a6b45, light: 1.2, put: [['window', 0, -2.24, 0, { y: 1.1, w: 1.8, h: 1.1 }], ['stove', -2.8, -1.7, 0], ['table', 0, .1, 0, { w: 1.5 }], ['chair', -1.05, .1, PI / 2], ['chair', 1.05, .1, -PI / 2], ['shelf', 2.2, -2.05, 0, { w: 1.6, h: 1.8 }], ['bed', -2.6, .8, 0, { c: 0xff7b00 }], ['bulb', 0, .2, 0], ['rug', 0, .1, 0, { c: 0x14655d, c2: 0xf6e7c1 }], ['clock', 1.1, -2.28, 0, { y: 1.9 }]] });
        const a = R.actor('raman', 1.05, .1, -PI / 2, { ghost: 1 }); a.free = 1; a.brain = null; a.play('sit');
        R.put(-1.5, .75, PI / 2); P().man.play('sit'); P().x = R.X - 1.05; P().z = R.Z + .1; P().yaw = PI / 2;
        fade(0, .5);
        await m.scene(async () => {
          const two = s => cine.set({ p: [R.X + s * .5, R.y + 1.7, R.Z + 3.3], at: [R.X, R.y + 1.15, R.Z], fov: 42 }, { p: [R.X + s * .4, R.y + 1.6, R.Z + 2.9], at: [R.X, R.y + 1.15, R.Z], fov: 39 }, 9);
          const F1 = (k, d = 1.5) => cine.set({ p: [R.X + k * .1, R.y + 1.5, R.Z + d], at: [R.X + k * 1, R.y + 1.32, R.Z + .1], fov: 34 }, { p: [R.X + k * .15, R.y + 1.45, R.Z + d * .88], at: [R.X + k * 1, R.y + 1.32, R.Z + .1], fov: 31 }, 9);
          two(1);
          await m.lines([
            ['raman', 'Then has put four sugars in this. She thinks I am in shock.', { actor: a, mood: 'calm' }],
            ['vetri', 'Are you?'],
            ['raman', 'I am a little in shock.', { actor: a, mood: 'sad' }],
            [() => F1(-1)],
            ['vetri', 'You never told me one word of this. Twenty-nine years.', { mood: 'sad' }],
            [() => F1(1)],
            ['raman', 'I promised her. She said: “If he knows, they will ask him. And he has an honest face, poor child. He gets it from you.”', { actor: a, mood: 'happy' }],
            [() => two(-1)],
            ['raman', 'But the lamp is lit now. She always said: when somebody lights that lamp, the promise is finished.', { actor: a, mood: 'calm' }],
            [() => F1(1, 1.25)],
            ['raman', 'So. Sit. I was not there for the first part. She told it to me so many times that I remember it better than she did.', { actor: a, mood: 'happy' }],
            ['raman', 'It was a Friday. The seventh of June. She was late, because of a comma.', { actor: a, mood: 'happy' }],
          ]);
        });
        await fade(1, .6);
        P().man.stop(.01);
        G.lockHour = false;
      },
    },
  ],
  then() { P().put(live.control.x + 3, live.control.z + 5, 0, null); fade(0, .5); bikeAt(live.control.x + 6, live.control.z + 6, 1); toast('Go back in when you are ready to hear the rest', 'gold', 5); },
});

// ===================================================================== 6. REGISTERED
const HUTS = () => { const L = [[24, 770], [20, 822], [70, 778], [62, 818], [36, 762]], used = new Set(); return L.map(([x, z]) => { let b = null, bd = 1e9; for (const h of isle.huts) { if (used.has(h) || h.w > 8.5 || h === live.ikeep) continue; const d = hyp(h.x - x, h.z - z); if (d < bd) { bd = d; b = h; } } used.add(b); return b; }); };
const KAY = me('Kayal'), POSTDOOR = () => live.ipost.door;
const ruralBike = m => { G.bike.hide = true; m.noBike = 1; m.un.push(() => { G.bike.hide = false; }); };
const crowd6 = (m, dark) => { const c = live.ibanyan, L = [['w3', 5, 2.4, 2, { 2: '#f7a516' }, 'talk1'], ['m2', 6.4, 1.4, -1, { 2: '#8ecae6' }, 'happy'], ['m3', -4.6, 3.6, .6, { 2: '#14a39a' }, 'folded'], ['w5', -3.4, 5, 2.6, { 2: '#e0218a' }, 'talk2']]; for (const [id, x, z, y, t, act] of dark ? [] : L) { const q = free(c[0] + x, c[1] + z, .5), a = m.actor(id, q.x, q.z, y, { tint: t, y: YT(q.x, q.z) }); a.brain = null; a.play(act, { at: rr(0, 2) }); } };
mission({
  id: 'q6', main: 1, scoped: 1, title: 'Registered', sub: 'Thirty years ago. A Friday', pay: 0, rep: 100, music: 'comic', endText: 'FORTY-ONE', load: ['w1', 'w2', 'w3', 'w4', 'w5', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'raman'],
  giver: () => ({ x: live.control.x + 2, z: live.control.z + 4, y: live.control.y, name: 'The rest of the story', icon: 'K' }),
  stages: [
    {
      at: () => ({ x: POSTDOOR()[0] + 1, z: POSTDOOR()[1] + .4, yaw: PI / 2, hour: 8, rain: 0 }), quiet: 1, run: async m => {
        await fade(1, .3);
        night(m, 8);
        hush(m);
        ruralBike(m);
        await become(m, 'w1', KTINT);
        oldVillage(m);
        crowd6(m);
        const [x, z] = POSTDOOR();
        P().put(x + .6, z, PI / 2, YT(x + .6, z));
        const c = m.actor('m1', x + 3.4, z + .3, -PI / 2, { tint: { 2: '#f6f3ec', 3: '#23232b' }, y: YT(x + 3.4, z + .3) }); wear(c.man, 'specs'); c.brain = null;
        await m.page(async () => {
          fade(0, .3);
          shoot([-20, 34, 740], [40, 4, 800], 46, [-12, 30, 748]);
          await m.panel(1.5, 2.5, 97, 47, 'Vilakku Island. Forty houses, one well, one tree, two hundred opinions.', 6);
          const hy = YT(x, z); shoot([x + 8, hy + 4.2, z + 6], [x - 1.5, hy + 1.8, z], 44, [x + 6.6, hy + 3.7, z + 4.8]);
          await m.panel(1.5, 51.5, 46, 46, 'And one post office. She had painted it herself. Twice, because the first red was the wrong red.', 6, { cy: 1 });
          cine.near(P(), 12, 1.6, 1.6, { fov: 30 });
          await m.panel(49.5, 51.5, 49, 46, 'Kayal. Twenty-three. Postmistress, by examination. She got ninety-eight. She was still writing to them about the other two.', 7, { cy: 1 });
        });
        await m.scene(async () => {
          cine.two(P(), c, { d: 3 });
          const N = { actor: c, name: 'A polite young man' };
          await m.lines([
            ['clerk', 'Good morning. I am so sorry to trouble you. I am only here to measure the beach.', { ...N, mood: 'happy' }],
            ['kayal', 'You measured it yesterday.', { ...KAY, mood: 'calm' }],
            ['clerk', 'I like to be certain. How many people live here, would you say?', { ...N, mood: 'happy' }],
            [() => cine.near(P(), 14, 1.3, 1.55, { fov: 29 })],
            ['kayal', 'More every time somebody asks.', { ...KAY, mood: 'sly' }],
            [() => cine.near(c, -12, 1.4, 1.6, { fov: 30 })],
            ['clerk', 'What a beautiful island. It would be a pity if anything had to be done about it. Thank you SO much for the tea.', { ...N, mood: 'calm' }],
            [() => { c.go([[x + 10, z + 4], [x + 16, z + 8]], 1.2); cine.near(P(), -10, 1.1, 1.55, { fov: 27 }); }],
            ['kayal', 'Carbolic. And ink. And his shoes are clean. On a BEACH.', { ...KAY, mood: 'worry' }],
            ['kayal', 'He has not come to measure us. He has come to SUBTRACT us.', { ...KAY, mood: 'angry' }],
          ]);
        });
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: POSTDOOR()[0] + 2.4, z: POSTDOOR()[1] - 1, yaw: PI / 2, hour: 8.4, rain: 0 }), music: 'comic', quiet: 1, run: async m => {
        night(m, 8.4);
        hush(m);
        ruralBike(m);
        await become(m, 'w1', KTINT);
        oldVillage(m);
        const bk = bicycle(m, 41, 789.4, -1.32); bk.y = YT(41, 789.4); P().put(41.4, 787.2, -.6, YT(41.4, 787.2)); G.cam.snap(-1.32);
        fade(0, .4);
        await m.scene(async () => { cine.near(P(), 14, 1.6, 1.6, { fov: 31 }); await m.lines([['kayal', 'Fourteen letters, one bill, and a postcard with a camel on it. Nobody on this island knows a camel.', { ...KAY, mood: 'happy' }], [() => cine.set({ p: [bk.x - 2.4, bk.y + 1.5, bk.z - 2.2], at: [bk.x, bk.y + .75, bk.z], fov: 42 }, { p: [bk.x - 2, bk.y + 1.4, bk.z - 1.8], at: [bk.x, bk.y + .75, bk.z], fov: 38 }, 5)], ['kayal', 'You do not have to stop. You only have to have an arm.', { ...KAY, mood: 'sly' }]]); });
        m.goal('Get on the bicycle'); m.mark('bk', bk.x, bk.z);
        await m.until(() => P().car === bk); m.unmark('bk');
        m.goal('Throw the post onto the doorsteps, before the mail boat goes');
        toast('Throw when the door is right beside you', '', 4);
        const r = await postRound(m, { s0: 128, n: 15, time: 82 + m.fails * 16 });
        S.win(); word(r.good >= r.n * .7 ? 'WHAT AN ARM!' : 'DELIVERED!', undefined, 0, 0, '#ffd23f', 1.8);
        await narrate('Nobody on that island had ever locked a door. They did not have the keys.', m.dead);
        await fade(1, .4);
      },
    },
    {
      at: () => ({ x: POSTDOOR()[0] + 2.4, z: POSTDOOR()[1] - 1, yaw: PI / 2, hour: 9, rain: 0 }), music: 'roam', quiet: 1, run: async m => {
        night(m, 9);
        hush(m);
        ruralBike(m);
        await become(m, 'w1', KTINT);
        oldVillage(m);
        crowd6(m);
        const [px, pz] = POSTDOOR(), n0 = nearest(px, pz), H = HUTS(), bk = bicycle(m, n0.x, n0.z, Math.atan2(n0.dx, n0.dz));
        bk.y = YT(n0.x, n0.z);
        P().put(n0.x - 1.2, n0.z, 0, YT(n0.x - 1.2, n0.z));
        fade(0, .4);
        m.st.i = G.s.flags.q6i || 0;
        await m.scene(async () => { cine.near(P(), 12, 1.5, 1.6, { fov: 31 }); await m.lines([['kayal', 'Nobody can open registered post. Not the police. Not the Minister. It belongs to the name on the front until that name signs for it.', { ...KAY, mood: 'calm' }], ['kayal', 'So. Everybody puts the paper for their own house in an envelope. And posts it to THEMSELVES.', { ...KAY, mood: 'sly' }], ['kayal', 'Now I only have to explain that to two hundred fishermen.', { ...KAY, mood: 'worry' }]]); });
        const V = [
          { id: 'm6', name: 'Fernando', tint: { 2: '#4f7cac' }, prop: 'boats', look: [-3.4, 1.8], hint: 'Three little boats on the sand. Each one has a girl’s name on it.', hint2: 'Boats, boats, boats. He did not build those for himself.', open: [['m6', 'Post? To MYSELF? I know where I live, Kayal. I am standing in it.', { name: 'Fernando', mood: 'happy' }]], say: [['It is the law, Fernando. Section fourteen.', ['The law came here once. It got seasick.']], ['If the house is ever gone, your three girls can still prove it was theirs.', ['…For the girls?', 'Give me that pen. How do you spell “Fernando”?']], ['Everybody else has done it.', ['Then everybody else can row off the edge of the map in a nice straight line.']]], right: 1 },
          { id: 'w2', name: 'Granny Chellam', tint: { 2: '#f6f3ec' }, prop: 'paper', look: [0, .6], hint: 'She is studying it very hard. She is holding it upside down.', hint2: 'Still upside down. She will not say so. So I must not say so either.', open: [['w2', 'I have read it. All of it. It is very well written.', { name: 'Granny Chellam', mood: 'calm' }]], say: [['Then you have seen what it says, Granny.', ['Of course I have SEEN it. I have seen it perfectly. Go away.']], ['Just put your thumb here.', ['That is exactly what the last young man said.']], ['My eyes are bad today. Shall I read it out, so that I can check it?', ['…Yes. For your eyes. Sit.', 'Slowly, child. I like to hear where I live.']]], right: 2 },
          { id: 'm4', name: 'The schoolmaster', tint: { 2: '#c9b79c' }, prop: 'clock', look: [-2.1, .5], hint: 'A timetable. And a second timetable, for when to read the first.', hint2: 'What does a man with two timetables like best in all the world?', open: [['m4', 'It is 9:52. I have between now and 9:54.', { name: 'The schoolmaster', mood: 'calm' }]], say: [['It has to be stamped by midnight tomorrow, sir. Not one minute after.', ['A DEADLINE! At last! Somebody on this island with a DEADLINE!', 'I shall do it in ink.']], ['Whenever you have a moment, sir.', ['A moment. Which moment? A moment is not a TIME, Kayal.']], ['Do it for love, sir.', ['I teach arithmetic.']]], right: 0 },
          { id: 'm5', name: 'The Pereira brothers', tint: { 2: '#d2342a' }, two: 'm2', prop: 'line', look: [.7, 1.4], hint: 'A chalk line down the middle of the house. Two chairs. Two of everything.', hint2: 'Two of everything. They have never agreed about ONE of anything.', open: [['m5', 'Tell my brother I am not speaking to him.', { name: 'The elder Pereira', mood: 'angry' }], ['m2', 'Tell HIM he just did.', { name: 'The younger Pereira', mood: 'angry' }]], say: [['Could you not share one envelope?', ['NO!', 'He would LICK it!']], ['One letter each. Neither of you ever has to know what the other one wrote.', ['…He would not KNOW?', 'Two envelopes. And two pens. HIS pen is on HIS side.']], ['Whose house is it, really?', ['Mine!', 'Now look what you have done.']]], right: 1 },
          { id: 'w4', name: 'A girl of nine', tint: { 2: '#ffd23f' }, k: .74, prop: 'cat', look: [1, .6], hint: 'The cat has its own chair. And that is the CAT’S name on the door.', hint2: 'The cat is looking at me. I think the cat is in charge.', open: [['w4', 'Mother says to say she is not at home.', { name: 'A girl of nine', mood: 'calm' }]], say: [['Is she really not at home?', ['She says to say she is REALLY not at home.']], ['Cats cannot own houses, kanna.', ['He says neither can YOU.']], ['One for your mother, then. And one for the cat?', ['…He would like that. He has a LOT of opinions.', 'MOTHER! The post lady is all right!']]], right: 2 },
        ];
        const AC = V.map((v, i) => { const h = H[i], yaw = h.rot, x = h.door[0], z = h.door[1], a = m.actor(v.id, x, z, yaw, { tint: v.tint, scale: v.k, y: YT(x, z) }); a.brain = null; a.nm = v.name; doorstep(m, v.prop, a); if (v.two) { const b = m.actor(v.two, x + cos(yaw) * 1.4, z - sin(yaw) * 1.4, yaw, { tint: { 2: '#3a86ff' }, y: YT(x, z) }); b.brain = null; } return a; });
        for (let i = m.st.i; i < V.length; i++) {
          const v = V[i], a = AC[i], h = H[i], x = a.x + sin(h.rot) * 1.8, z = a.z + cos(h.rot) * 1.8;
          m.goal(`Ride to ${v.name[0] === 'A' ? 'the girl with the cat' : v.name.replace(/^The /, 'the ')}. ${i} of ${V.length}`);
          if (i === 1) m.chat([[1.5, 0], ['kayal', 'Forty houses. Forty different reasons. That is not a list, it is a jigsaw.', { ...KAY, kind: '', auto: true }]]);
          await m.goTo(x, z, { r: 5, y: YT(x, z) });
          if (P().car) { await m.off(); }
          await m.at(x, z, 'Knock', { r: 1.7, y: YT(x, z) });
          S.hit(2);
          await persuade(m, a, { ...v, me: KAY, right: v.right });
          G.s.flags.q6i = i + 1;
        }
        G.s.flags.q6i = 0;
        S.win();
        await narrate('Five by lunch. By the next evening she had forty: all of the houses, both of the brothers, and a cat.', m.dead);
        await fade(1, .4);
      },
    },
    {
      at: () => ({ x: isle.foot[0], z: isle.foot[1] - 3, yaw: 0, hour: 18.6, rain: 0 }), music: 'tender', quiet: 1, run: async m => {
        night(m, 18.7);
        hush(m);
        ruralBike(m);
        await become(m, 'w1', KTINT);
        oldVillage(m, { night: 1 });
        const [x, z0] = isle.foot, z = z0 - 4.6, y = YT(x, z), t = m.actor('m6', x, z, PI, { tint: { 2: '#2f3b48', 3: '#3a3f4b' }, y }); wear(t.man, 'police'); t.nm = 'Thomas, thirty years younger'; t.brain = null;
        isle.lit = 1; m.un.push(() => { isle.lit = G.s.flags.vilakku ? 1 : 0; });
        P().put(x + .3, z - 1.9, 0, YT(x + .3, z - 1.9));
        fade(0, .5);
        await m.scene(async () => {
          const T = { actor: t, name: 'Thomas, thirty years younger' };
          cine.two(P(), t, { d: 3 });
          await m.lines([
            ['thomas', 'I have no house to put in an envelope, postmistress. I have only the lamp.', { ...T, mood: 'happy' }],
            ['kayal', 'Then write about the lamp.', { ...KAY, mood: 'calm' }],
            ['thomas', 'Nobody can take a LAMP. What would they do with it?', { ...T, mood: 'happy' }],
            [() => cine.near(t, 12, 1.4, 1.6, { fov: 30 })],
            ['thomas', 'That young man came to see me too. The tidy one. He brought a letter, all typed. He only wants it out for ONE night. For the birds, he says.', { ...T, mood: 'calm' }],
            [() => cine.near(P(), -12, 1.15, 1.55, { fov: 28 })],
            ['kayal', 'Which night, Thomas?', { ...KAY, mood: 'shock' }],
            ['thomas', 'Sunday. …He asked so nicely.', { ...T, mood: 'worry' }],
          ]);
        });
        await narrate('She did not tell him no. She said afterwards that it was the only thing in her life she had ever posted too late.', m.dead);
        await fade(1, .4);
        G.lockHour = false;
      },
    },
  ],
  then() { P().put(live.control.x + 3, live.control.z + 5, 0, null); bikeAt(live.control.x + 6, live.control.z + 6, 1); fade(0, .5); toast('He has stopped to blow his nose. Go back in when you are ready', 'gold', 5); },
});

// ===================================================================== 7. DO NOT COME
const SAND = () => { let z = 700; while (land(-84, z) < 1.25 && z < 726) z += .5; return [-84, z + 2.5, 0]; };
const SIGNAL_HILL = () => { const [x, z] = live.ifort; return [x - 2, z + 8]; };
const POST_IN = { w: 7, d: 4.8, h: 3, name: 'Vilakku Island Post Office', wall: 0xd98a5b, wall2: 0xb3303a, floor: 0xa5764c, light: 1.25, cam: { dist: 7.6, up: 3.5, fov: 40 }, start: [1.2, -.9], yaw: 0, put: [['counter', 0, .5, 0, { w: 4.4 }], ['pigeon', -.3, -2.2, 0, { w: 3.4, h: 1.7, nx: 12, fill: .8 }], ['clock', 2.4, -2.38, 0, { y: 2.1 }], ['window', -2.7, -2.36, 0, { y: 1.1, w: 1, h: 1.2, cc: 0xd2342a }], ['bulb', 0, -.3, 0, { c: 0xd2342a }], ['stool', 1.5, -1.4, 0], ['door', 3.38, 1, -PI / 2, { c: 0x1f3b4d }], ['frame', 1.75, -2.36, 0, { y: 1.5, w: .4, h: .5 }]] };
// long and short, by hand
async function lampKey(m, code, o = {}) {
  let i = 0, held = 0, was = false, idle = 0, bad = 0; const pr = ['x', 'Lamp: hold for long, tap for short'], show = m.meter('lamp', 'Say it'); hud.extra = pr; hud.stick = 'Long. Long. Short'; P().locked = true;
  const F = fx => { if (was) { const h = P().man.head(new G.gfx.cam.position.constructor()); fx.quad(h.x + sin(P().yaw) * .5, h.y + .15, h.z + cos(P().yaw) * .5, 5, 5, 0, [1, .9, .5], .9); fx.quad(h.x + sin(P().yaw) * .5, h.y + .15, h.z + cos(P().yaw) * .5, 1.6, 1.6, 0, [1, 1, .9], 1); } }; G.fxq.push(F);
  m.board = { kind: 'lamp', get want() { return code[i]; }, get held() { return held; } };
  try {
    await m.until(dt => {
      hud.extra = pr; const on = I.actHold; show.v = i / code.length; show.n = `${[...code].slice(0, i).map(c => c === 'L' ? '▬' : '●').join(' ')}`.trim() || 'Say it: ▬ ▬ ●';
      if (on) { held += dt; idle = 0; if (!was) { S.tick(); P().man.layer('sig', 'lampUp', 'r'); } } else { idle += dt; if (was) { const c = held > .45 ? 'L' : 'S'; P().man.layer('sig', null); if (c === code[i]) { i++; S.pick(); emit('buzz', 60); word(c === 'L' ? 'LONG' : 'SHORT', P().x, P().y + 2.6, P().z, '#ffd23f', .8); } else { i = 0; bad++; S.no(); toast(c === 'L' ? 'That was a long one' : 'That was a short one. Hold it', 'red', 1.8); } held = 0; } }
      was = on; return i >= code.length;
    });
  } finally { hud.extra = null; hud.stick = ''; P().locked = false; m.noMeter('lamp'); m.board = null; P().man.layer('sig', null); const k = G.fxq.indexOf(F); if (k >= 0) G.fxq.splice(k, 1); }
  void bad; void o;
}
mission({
  id: 'q7', main: 1, scoped: 1, title: 'Do Not Come', sub: 'The ninth of June. Eleven o’clock at night', pay: 0, rep: 110, music: 'tense', endText: 'HE CAME', load: ['w1', 'm1', 'm6', 'raman', 'guard'],
  giver: () => ({ x: live.control.x + 2, z: live.control.z + 4, y: live.control.y, name: 'The end of the story', icon: 'K' }),
  stages: [
    {
      at: () => ({ x: POSTDOOR()[0] + 1, z: POSTDOOR()[1], yaw: 0, hour: 23, rain: 0 }), quiet: 1, run: async m => {
        await fade(1, .3);
        night(m, 23);
        hush(m);
        ruralBike(m);
        await become(m, 'w1', KTINT);
        const R = room(m, 'warm', POST_IN);
        fade(0, .5);
        await m.scene(async () => { cine.set({ p: [R.X + .4, R.y + 1.75, R.Z + 2.6], at: [R.X + 1.2, R.y + 1.4, R.Z - .9], fov: 38 }, { p: [R.X + .8, R.y + 1.7, R.Z + 1.9], at: [R.X + 1.2, R.y + 1.45, R.Z - .9], fov: 33 }, 7); await m.lines([['kayal', 'Forty-one letters. One stamp. One hour. A letter with tomorrow’s date is only paper.', { ...KAY, mood: 'worry' }], ['kayal', 'Right way up. Then thump. Mother always said I should have been a drummer.', { ...KAY, mood: 'sly' }]]); });
        let out = 0;
        await stampWork(m, { n: 41, time: 80 + m.fails * 10, spoil: 6, each: d => { if (d >= 22 && !out) { out = 1; S.clunk(); G.slow = .35; setTimeout(() => { G.slow = 1; }, 900); play('stealth'); word('…', undefined, 0, 0, '#ffffff', 1.4); m.chat([[.2, 0], ['kayal', 'The lamp. Thomas’s lamp has gone OUT.', { ...KAY, kind: '', auto: true, mood: 'shock' }], [.6, 0], ['kayal', 'Nineteen more. Do not look at the window. Nineteen more.', { ...KAY, kind: '', auto: true }]]); } } });
        S.win();
        word('FORTY-ONE!', undefined, 0, 0, '#ffd23f', 2);
        await m.sleep(1);
        // and then somebody knocks, very politely
        const c = R.actor('m1', 2.6, 1.4, -PI / 2, { tint: { 2: '#f6f3ec', 3: '#23232b' } }); wear(c.man, 'specs'); c.brain = null; c.man.group.visible = true;
        S.hit(2); await m.sleep(.35); S.hit(2);
        play('tense');
        R.put(.4, -.75, 0);
        await m.scene(async () => {
          const N = { actor: c, name: 'The polite young man' };
          c.x = R.X + .5; c.z = R.Z + 1.7; c.yaw = PI; c.want = null;
          const wide = () => cine.set({ p: [R.X + 3, R.y + 1.75, R.Z + .9], at: [R.X + .4, R.y + 1.35, R.Z + .5], fov: 42 }, { p: [R.X + 2.7, R.y + 1.7, R.Z + .8], at: [R.X + .4, R.y + 1.35, R.Z + .5], fov: 39 }, 9);
          wide();
          await m.lines([
            ['clerk', 'Good evening. I am so sorry to trouble you, so late. I believe there is a sack.', { ...N, mood: 'happy' }],
            ['kayal', 'There is a sack.', { ...KAY, mood: 'calm' }],
            ['clerk', 'I should like to take it with me. To save you the bother.', { ...N, mood: 'calm' }],
            [() => cine.near(P(), 10, 1.2, 1.55, { fov: 28 })],
            ['kayal', 'Do you have the slip?', { ...KAY, mood: 'calm' }],
            [() => cine.near(c, 12, 1.3, 1.6, { fov: 29 })],
            ['clerk', 'I beg your pardon?', { ...N, mood: 'worry' }],
            [() => cine.near(P(), -10, 1.1, 1.55, { fov: 27 })],
            ['kayal', 'Registered post. Forty-one items. It goes to the name on the front, or it goes to the boat. Which name is yours?', { ...KAY, mood: 'calm' }],
            [wide],
            ['clerk', '…You know that I could simply pick it up.', { ...N, mood: 'angry' }],
            ['kayal', 'Seven years. Section fifty-two. You have read it. You look like a man who READS.', { ...KAY, mood: 'angry' }],
            [() => cine.near(c, -8, 1, 1.6, { fov: 26 })],
            ['clerk', 'I have never broken a rule in my life, madam.', { ...N, mood: 'worry' }],
            ['kayal', 'I know. I can smell it.', { ...KAY, mood: 'calm' }],
            [() => cine.near(c, 8, .95, 1.6, { fov: 25 })],
            ['clerk', 'Then it will have to wait for the boat.', { ...N, mood: 'calm' }],
            ['clerk', 'It is a pity. I do not think there is going to BE one.', { ...N, mood: 'sad' }],
            [() => { c.go([[R.X + 2.8, R.Z + 1.5]], 1.1); wide(); }],
            ['clerk', 'Do mind the step, on your way out. It is so very dark.', { ...N, mood: 'happy' }],
          ]);
        });
        await narrate('He would move two hundred people in the night. But he would not open somebody else’s letter. She said that was the most frightening thing about him.', m.dead);
        await fade(1, .4);
      },
    },
    {
      at: () => ({ x: POSTDOOR()[0] + 1.4, z: POSTDOOR()[1], yaw: PI / 2, hour: .2, rain: 0 }), music: 'stealth', quiet: 1, run: async m => {
        night(m, .2);
        hush(m);
        ruralBike(m);
        await become(m, 'w1', KTINT);
        oldVillage(m, { night: 1, dark: 1 });
        isle.lit = 0; m.un.push(() => { isle.lit = G.s.flags.vilakku ? 1 : 0; });
        const [px, pz] = POSTDOOR(), n = nearest(px, pz), bk = bicycle(m, n.x, n.z, Math.atan2(n.dx, n.dz)); bk.y = YT(n.x, n.z);
        P().put(n.x - 1, n.z, 0, YT(n.x - 1, n.z));
        // people with one bag each, going down to the barges in a line, with nobody shouting
        const line = [[30, 786], [10, 778], [-14, 760], [-36, 736], [-52, 706]], ids = ['w3', 'm6', 'w2', 'm4', 'w4', 'm5', 'w5', 'm3', 'm2', 'w1'];
        for (let i = 0; i < 10; i++) { const k = i * .42, a = line[Math.min(3, k | 0)], b = line[Math.min(4, (k | 0) + 1)], f = k % 1, x = a[0] + (b[0] - a[0]) * f + 1.2, z = a[1] + (b[1] - a[1]) * f + 1.2, c = m.actor(ids[i], x, z, 0, { y: YT(x, z), scale: i === 4 ? .74 : 1, ghost: 1 }); c.brain = null; const rest = line.slice((k | 0) + 1).map(q => [q[0] + 1.2 + rr(-.6, .6), q[1] + 1.2]); c.go(rest.length ? rest : [[-52, 706]], .8); c.layer('bag', 'carry', 'arms'); }
        const Lg = [[-30, 742], [2, 768], [-56, 712]].map(([x, z], i) => { const g = m.actor('guard', x - 3, z - 2, 1 + i, { y: YT(x - 3, z - 2) }); g.brain = null; g.play('folded'); return g; });
        G.fxq.push(fx => { for (const g of Lg) fx.quad(g.x + .3, g.y + 1.1, g.z, .8, .8, 0, [.9, .95, 1], .9); });
        fade(0, .5);
        m.chat([[1, 0], ['kayal', 'Nobody is shouting. Why is nobody SHOUTING?', { ...KAY, kind: '', auto: true }], [2, 0], ['kayal', 'Because somebody asked them nicely.', { ...KAY, kind: '', auto: true }], [5, 0], ['kayal', 'Ten past twelve. He will be sitting at that gate with his silly lamp, wondering why I am late.', { ...KAY, kind: '', auto: true }], [3, 0], ['kayal', 'If he sees no light he will come. In that BOAT. He will row straight into them.', { ...KAY, kind: '', auto: true }]]);
        const [sx, sz] = SIGNAL_HILL(), sy = YT(sx, sz);
        m.goal('Get up Signal Hill, with your bicycle lamp');
        await m.goTo(sx, sz, { r: 6, y: sy });
        if (P().car) await m.off();
        P().yaw = Math.atan2(live.gate[0] - P().x, live.gate[1] - P().z); G.cam.snap(P().yaw);
        await m.scene(async () => { cine.near(P(), 14, 1.4, 1.55, { fov: 30 }); await m.lines([['kayal', 'Long, long, short. Do. Not. Come.', { ...KAY, mood: 'worry' }], ['kayal', 'For once in your life, you stubborn man, READ it.', { ...KAY, mood: 'sad' }]]); });
        P().yaw = Math.atan2(live.gate[0] - P().x, live.gate[1] - P().z); G.cam.snap(P().yaw);
        m.goal('Tell him: do not come');
        await lampKey(m, 'LLS');
        await m.sleep(.5);
        m.goal('Again. So that he is sure');
        await lampKey(m, 'LLS');
        await m.scene(async () => { cine.set({ p: [P().x - sin(P().yaw) * 3 + 1, P().y + 2.2, P().z - cos(P().yaw) * 3], at: [P().x + sin(P().yaw) * 40, P().y - 2, P().z + cos(P().yaw) * 40], fov: 48 }, null, 6); await m.sleep(1.6); await m.lines([['kayal', '…Nothing. Good. He has understood.', { ...KAY, mood: 'sad' }]]); });
        await fade(1, .5);
      },
    },
    {
      at: { x: -120, z: 425, yaw: 0, hour: 1, rain: .6 }, music: 'storm', quiet: 1, run: async m => {
        night(m, 1, .6);
        hush(m);
        fog(m, .3);
        ruralBike(m);
        await become(m, 'vetri', { 2: '#8a7a55', 3: '#4a4f63', 4: '#4a4f63', 5: '#f3e6c8' }, ['tash']);
        const RA = me('Raman, thirty years younger');
        const b = aboard(m, -160, 440, .3, { type: 'rowboat', color: 0x6d4c35, end: SAND() }); void b;
        const view = document.getElementById('view'); m.un.push(() => { view.style.filter = ''; });
        // her lamp, going on and off, and the sea only there when it is
        let bl = 0; const [hx, hz] = SIGNAL_HILL(), hy = YT(hx, hz) + 3;
        m.tick(dt => { const q = G.time % 3.6, on = q < .7 || q > 1 && q < 1.7 || q > 2 && q < 2.25; bl = damp(bl, on ? 1 : 0, 14, dt); view.style.filter = `sepia(.42) saturate(1.1) brightness(${(.36 + bl * .95).toFixed(3)})`; });
        G.fxq.push(fx => { const D = clamp(hyp(hx - P().x, hz - P().z) / 220, .3, 1.6); fx.quad(hx, hy + 16, hz, (44 * bl + 3) * D, (44 * bl + 3) * D, 0, [1, .9, .5], bl * .9); fx.quad(hx, hy + 16, hz, 13 * D, 13 * D, 0, [1, 1, .9], bl); });
        const L = [patrol(m, [[-150, 500], [-40, 512]], { r: 5.6 }), patrol(m, [[-40, 560], [-160, 566]], { r: 5.6 }), patrol(m, [[-140, 618], [-30, 610]], { r: 6 })];
        const u = lookoutFor(m, L, { why: 'A man in a rowing boat, at one in the morning. They sent him home. He went back for his other oar' });
        fade(0, .6);
        m.chat([[1.2, 0], ['raman', 'Long. Long. Short.', { ...RA, kind: '', auto: true, mood: 'happy' }], [.8, 0], ['raman', 'I never learned that one.', { ...RA, kind: '', auto: true, mood: 'happy' }], [8, 0], ['raman', 'You can only see the rocks when she blinks. So. Look when she blinks, row when she does not.', { ...RA, kind: '', auto: true }], [13, 0], ['raman', 'She sounds ANGRY. Can a lamp sound angry?', { ...RA, kind: '', auto: true }]]);
        await channel(m, [[-148, 474], [-116, 506], [-138, 540], [-104, 572], [-126, 606], [-90, 640], [-70, 664]], { goal: (i, n) => `Row towards her lamp. ${i} of ${n}`, r: 9, top: 1 });
        u(); m.noMeter('lamp');
        await fade(1, .4);
        ashore(m, b, SAND());
      },
    },
    {
      at: () => { const q = SAND(); return { x: q[0], z: q[1], yaw: 0, hour: 1.6, rain: .3 }; }, music: 'tender', quiet: 1, run: async m => {
        night(m, 1.6, .3);
        hush(m);
        ruralBike(m);
        await become(m, 'vetri', { 2: '#8a7a55', 3: '#4a4f63', 4: '#4a4f63', 5: '#f3e6c8' }, ['tash']);
        const RA = me('Raman, thirty years younger'), s0 = SAND(), q = { x: s0[0], z: s0[1] }, y = YT(q.x, q.z), k = m.actor('w1', q.x + 1.3, q.z + 1.5, PI + .7, { tint: KTINT, y: YT(q.x + 1.3, q.z + 1.5) }); k.brain = null;
        P().put(q.x, q.z, .7, y);
        const bk = bicycle(m, q.x + 3.4, q.z + 2.6, 1); bk.y = YT(q.x + 3.4, q.z + 2.6);
        const K = { actor: k, name: 'Kayal' };
        fade(0, .6);
        await m.scene(async () => {
          cine.two(P(), k, { d: 3 });
          await m.lines([
            ['kayal', 'I said DO NOT COME.', { ...K, mood: 'angry' }],
            ['raman', 'You did. Four times. Your spelling is beautiful.', { ...RA, mood: 'happy' }],
            [() => cine.near(k, 12, 1.2, 1.55, { fov: 29 })],
            ['kayal', '…You are shorter than your handwriting.', { ...K, mood: 'calm' }],
            [() => cine.near(P(), -12, 1.2, 1.62, { fov: 28 })],
            ['raman', 'I am sitting down inside, madam. I have been rowing.', { ...RA, mood: 'happy' }],
            [() => cine.two(P(), k, { d: 2.5, side: -1 })],
            ['kayal', 'They have taken everybody. I have forty-one letters in a sack and no boat will ever come for them.', { ...K, mood: 'sad' }],
            ['raman', 'A boat has come.', { ...RA, mood: 'calm' }],
            [() => cine.near(k, -10, 1.05, 1.55, { fov: 27 })],
            ['kayal', 'Not the letters. If they leave here without the mail boat, the date is broken. They have to WAIT. They are safe exactly because nobody can touch them. Not even me.', { ...K, mood: 'worry' }],
            ['kayal', 'You can take me, though. I am not registered.', { ...K, mood: 'sly' }],
          ]);
        });
        await m.page(async () => {
          const row = m.car('rowboat', -128, 566, 2.7, 0x6d4c35, { noEnter: 1, phys: 1 }); row.y = .2; row.v = 3; oars(m, row); const sit = (a, d) => { a.free = 1; a.update = function (dt) { this.x = row.x + sin(row.yaw) * d; this.z = row.z + cos(row.yaw) * d; this.y = row.y + .12; this.yaw = row.yaw + (d > 0 ? PI : 0); this.d = 5; this.sync(dt); }; a.play('sit'); }; sit(k, 1.3); const ra = m.actor('m2', row.x, row.z, 0, { ghost: 1, tint: { 2: '#8a7a55' } }); ra.brain = null; sit(ra, -.6);
          const LF = fx => { const x = row.x + sin(row.yaw) * 2.4, z = row.z + cos(row.yaw) * 2.4; fx.quad(x, 1.5, z, 3.4, 3.4, 0, [1, .85, .45], .8); fx.quad(x, 1.5, z, .9, .9, 0, [1, 1, .9], 1); fx.quad(x, .4, z, 12, 12, 0, [1, .85, .45], .3, { flat: 0 }); }; G.fxq.push(LF); const mv = m.tick(dt => { row.x += sin(row.yaw) * .55 * dt; row.z += cos(row.yaw) * .55 * dt; row.y = .2 + sin(G.time * 1.3) * .06; });
          cine.set({ p: [-114, 5.6, 548], at: [-126.6, 1.6, 564], fov: 40 }, { p: [-115, 5.2, 549], at: [-125.8, 1.6, 562], fov: 36 }, 9);
          await m.panel(1.5, 2.5, 47, 46, 'She never told him what was in them. She made him promise not to ask. He kept that promise for thirty years, and it nearly killed him.', 8);
          mv(); row.hide = 1; m.drop(ra); G.fxq.splice(G.fxq.indexOf(LF), 1); k.free = 0; delete k.update; k.x = bk.x - .45; k.z = bk.z - 1.05; k.y = YT(k.x, k.z); k.yaw = .9; k.play('happy'); P().put(bk.x - 1.2, bk.z - .2, .95, YT(bk.x - 1.2, bk.z - .2)); G.rain = G.rainTo = 0;
          G.hour = 9; cine.set({ p: [q.x + 6.4, y + 1.6, q.z + 5], at: [bk.x, bk.y + .8, bk.z], fov: 34 }, { p: [q.x + 6, y + 1.5, q.z + 4.6], at: [bk.x, bk.y + .8, bk.z], fov: 31 }, 8);
          await m.panel(50.5, 2.5, 48, 46, 'They were married in a post office, because it was the only kind of building she trusted. The next spring she rode herself to the hospital. On the red bicycle. That was me.', 9, { cy: 1 });
          G.hour = 18.8; shoot([live.gate[0] + 26, 9, live.gate[1] - 20], [live.gate[0], 6, live.gate[1]], 42, [live.gate[0] + 22, 8, live.gate[1] - 17]);
          await m.panel(1.5, 50.5, 47, 47, 'When I was four there was a fever, and the road to the doctor was under water. I remember a red bell. I thought I had made it up.', 9, { cy: 1 });
          G.hour = .5; cine.near(k, 8, 1.1, 1.55, { fov: 26 });
          await m.panel(50.5, 50.5, 48, 47, '“One day somebody will put that lamp back on,” she told him. “Then the boat can come.”', 7);
        });
        await fade(1, .5);
        G.lockHour = false;
      },
    },
  ],
  then() { P().put(live.control.x + 3, live.control.z + 5, 0, null); bikeAt(live.control.x + 6, live.control.z + 6, 1); fade(0, .5); message('kamala', 'I have found a judge who likes mornings no better than the last time, but she likes registered post. Bring your father to the control house at first light. Bring EVERYBODY.'); },
});

// ===================================================================== 8. THIRTY DAYS
mission({
  id: 'q8', main: 1, scoped: 1, title: 'Thirty Days', sub: 'The whole family, one train', pay: 2600, rep: 130, music: 'drive', endText: 'CHAPTER SIX COMPLETE', load: ['raman', 'muthu', 'then', 'kamala', 'w2', 'rosy', 'zoya', 'm6', 'biju'],
  giver: () => ({ x: live.control.x + 2, z: live.control.z + 4, y: live.control.y, name: 'The control house', icon: 'D' }),
  stages: [
    {
      at: () => ({ x: live.control.x + 2, z: live.control.z + 5, yaw: 0, hour: 5.8, rain: 0 }), music: 'tender', quiet: 1, run: async m => {
        night(m, 6);
        hush(m);
        await m.off();
        await fade(1, .25);
        const x = live.control.x + 4, z = live.control.z + 8, Y = (a, b) => YT(a, b), A = (id, dx, dz, yaw, o = {}) => m.actor(id, x + dx, z + dz, yaw, { y: Y(x + dx, z + dz), ...o });
        const a = A('raman', 0, 0, PI), j = A('w2', 1.9, .5, PI + .5), k = A('kamala', 3.2, -.4, PI + .9), t = A('then', -1.9, .3, PI - .5), r = A('rosy', -3.1, -.6, PI - .9), zz = A('zoya', -4, -2, 1.4), u = A('muthu', 4.4, -1.8, -1.6);
        for (const q of [a, j, k, t, r, zz, u]) q.brain = null;
        P().put(x + .2, z - 2.8, 0, Y(x + .2, z - 2.8));
        fade(0, .5);
        const J = { actor: j, name: 'The judge who hates mornings' };
        await m.scene(async () => {
          cine.set({ p: [x + 1, Y(x, z) + 2.1, z - 6.6], at: [x, Y(x, z) + 1.3, z], fov: 44 }, { p: [x + .5, Y(x, z) + 2, z - 5.8], at: [x, Y(x, z) + 1.35, z], fov: 40 }, 9);
          await m.lines([
            ['w2', 'First, the two gentlemen. I have looked for the paper that says Mr. Raman was arrested. There is no paper. So he was never arrested. So he cannot have escaped. Good morning, Mr. Raman.', { ...J, mood: 'sly' }],
            ['w2', 'And a courier who signs for a bottle has signed for a BOTTLE. The posters come down today. It was not even a good photograph.', { ...J, mood: 'calm' }],
            [() => cine.near(k, -12, 1.5, 1.6, { fov: 31 })],
            ['kamala', 'And my badge?', { mood: 'sly' }],
            ['w2', 'You threw it at a Deputy Commissioner, Inspector. That needs a form. He is looking for the form.', { ...J, mood: 'calm' }],
            [() => cine.near(j, 12, 1.5, 1.55, { fov: 31 })],
            ['w2', 'Now. Registered post is good for thirty years. If a letter has not been signed for by then, it is waste paper.', { ...J, mood: 'calm' }],
            ['vetri', 'Thirty years. That was the ninth of June. That was the night we brought the boats home.', { mood: 'shock' }],
            [() => cine.near(j, 12, 1.5, 1.55, { fov: 31 })],
            ['w2', 'Yes. But the Post Office is a gentleman. After thirty years it allows thirty days of grace. Nobody has ever needed them. I had to look it up.', { ...J, mood: 'sly' }],
            ['w2', 'The ninth of July. Midnight. Whoever signs for a letter by then owns what is written in it. After that, it is pulped, and the land belongs to whoever holds the next piece of paper.', { ...J, mood: 'calm' }],
            [() => cine.near(k, -12, 1.5, 1.6, { fov: 31 })],
            ['kamala', 'And I will give you one guess who has the next piece of paper.', { mood: 'angry' }],
            [() => cine.near(P(), 12, 1.3, 1.62, { fov: 29 })],
            ['vetri', 'He is not hiding the letters. He is only WAITING.', { mood: 'angry' }],
            [() => cine.near(a, 12, 1.2, 1.6, { fov: 29 })],
            ['raman', 'Forty-one letters. Eighteen days. Your mother would say that was plenty. She would say it with commas.', { mood: 'happy' }],
            [() => cine.near(r, 12, 1.4, 1.5, { fov: 30 })],
            ['rosy', 'They are in the Hub. In Naya Nagar. So we go to Naya Nagar. Why is everybody standing about? WHO has eaten?', { mood: 'angry' }],
            [() => { S.horn(x + 40, z - 40, 'truck'); cine.near(t, 12, 1.4, 1.55, { fov: 30 }); }],
            ['then', 'Jeeps. On the dam road. They have found the hill with the hole in it.', { mood: 'worry' }],
            [() => cine.near(u, -12, 1.4, 1.6, { fov: 30 })],
            ['muthu', 'EVERYBODY ON MY TRAIN! Boy! You ASKED her very nicely last time!', { mood: 'happy', kind: 'shout' }],
          ]);
        });
        await fade(1, .35);
      },
    },
    {
      at: () => ({ x: live.st_damst.x, z: live.st_damst.z, y: live.st_damst.y, yaw: live.st_damst.yaw, hour: 6.6, rain: 0 }), quiet: 1, run: async m => {
        night(m, 6.6);
        hush(m);
        m.noBike = 1;
        await fade(1, .05);
        const a = m.actor('muthu', 0, 0, 0, { ghost: 1 }), f = m.actor('raman', 0, 0, 0, { ghost: 1 });
        const fit = (id, k, z, side = .5, act = 'sit') => { const q = m.actor(id, 0, 0, 0, { ghost: 1 }); q.free = 1; q.brain = null; q.play(act); q.update = function (dt) { const c = toy.cars[k]; this.x = c.x + sin(c.yaw) * z + cos(c.yaw) * side; this.z = c.z + cos(c.yaw) * z - sin(c.yaw) * side; this.y = c.y + .74; this.yaw = c.yaw; this.d = 8; this.sync(dt); }; return q; };
        fit('rosy', 1, 1.6); fit('then', 1, 0, -.5); fit('kamala', 1, -1.6); fit('w2', 2, 1.6); fit('zoya', 2, 0, -.5); fit('biju', 2, -1.6); fit('m6', 3, 1.4);
        setTimeout(() => fade(0, .5), 80);
        const mu = (t, x) => ['muthu', t, { actor: a, kind: '', ...(x || {}) }], ra = (t, x) => ['raman', t, { actor: f, kind: '', ...(x || {}) }], v = 6.8 + clamp(ease(m)) * .5 - m.fails * .35;
        const jeep = [m.car('rally', 0, 0, 0, 0x23232b, { noEnter: 1, phys: 1, ghost: 1 }), m.car('rally', 0, 0, 0, 0x5c1a1b, { noEnter: 1, phys: 1, ghost: 1 })]; let gp = 90;
        // two jeeps on the ballast behind, bouncing, regretting it
        const jx = () => jeep.forEach((c, i) => { const s = clamp(toy.s - toy.len / 2 - gp * .55 - i * 9 - 6, 4, rail.len - 4), p = rail.at(s), yaw = Math.atan2(p.dx, p.dz); c.x = p.x + cos(yaw) * (i ? 1.1 : -1.1); c.z = p.z - sin(yaw) * (i ? 1.1 : -1.1); c.y = p.y + .35 + Math.abs(sin(G.time * 9 + i * 2)) * .12; c.yaw = yaw; c.pitch = sin(G.time * 11 + i) * .05; c.v = 8; c.hide = gp > 105; });
        m.goal('Get everybody to Kurinji');
        await driveTrain(m, { from: 32, to: toy.stops[1], cab: [a, f], fire: .5, p: .55, goats: [150, 268], end: 'KURINJI',
          talk: [[50, mu('Everybody sit DOWN! This is not a wedding!'), [.3, 0], ['rosy', 'It should be. Who has the bananas?', { kind: '' }]], [120, ra('You are braking too late.'), [.3, 0], ['vetri', 'I am not braking at ALL, Appa!', { auto: true }], [.3, 0], ra('That is what I said.')], [205, ['biju', 'Boss! They are driving on the RAILS! On the SLEEPERS! It is VERY bad for the suspension!', { kind: '' }]]], chase: { gap: 80, peek: 13, v, name: 'The jeeps', why: 'They climbed onto the last coach. Rosy hit one with a tiffin' }, each: (dt, st, l) => { void st; void l; const q = hud.meters.gap; if (q) gp = damp(gp, q.v * 120, 3, dt); jx(); } });
        await m.scene(async () => { await m.sleep(.2); const c = toy.cars[1]; cine.set({ p: [c.x + 5, c.y + 3, c.z - 6], at: [c.x, c.y + 1.6, c.z], fov: 46 }, null, 4); await m.lines([['muthu', 'WATER! She needs water! Forty seconds! Nobody get off! ROSY, I SAID NOBODY!', { actor: a, kind: 'shout', mood: 'shock' }], ['rosy', 'There is a canteen. I am only LOOKING.', { mood: 'calm' }]]); });
        m.goal('All the way down. Do not let her run away');
        const E = herdUp(m, rail.at(640).x + 9, rail.at(640).z + 3, -1.4); E.salute = 1;
        gp = 80;
        await driveTrain(m, { from: toy.stops[1], to: rail.len - toy.len / 2 - 5, cab: [a, f], fire: .55, p: .6, goats: [476, 590, 742, 905], end: 'NORTH GATE',
          talk: [[396, mu('Downhill now! All the way! She will want to RUN! Do not let her!')], [500, ra('Your mother used to ride down a hill like this with her feet off the pedals.'), [.3, 0], ['vetri', 'Appa, I am BUSY!', { auto: true }], [.3, 0], ra('She was busy as well.')], [604, ['zoya', 'Vetri! Why is there an ELEPHANT waving at us?', { kind: '' }], [.3, 0], ['vetri', 'She is not waving! …Yes. She is waving.', { auto: true }]], [760, ['kamala', 'I have not enjoyed a crime this much since I joined the police.', { kind: '' }]], [930, mu('Brake early! EARLY! There is a wall at the bottom and I am FOND of it!')]], chase: { gap: 86, peek: 21, v: v + 1.1, name: 'The jeeps', why: 'They climbed onto the last coach. Rosy hit one with a tiffin' }, each: (dt) => { const q = hud.meters.gap; if (q) gp = damp(gp, q.v * 120, 3, dt); jx(); } });
        for (const c of jeep) c.hide = true;
        m.goal('');
        S.whistle2(.35);
        word('ON TIME!', undefined, 0, 0, '#ffd23f', 2.4);
        S.win();
        await m.sleep(1);
        await fade(1, .4);
      },
    },
    {
      at: () => { const [x, z] = plat(NG(), 1); return { x, z, y: NG().y, yaw: NG().yaw, hour: 7.6, rain: 0 }; }, music: 'tender', quiet: 1, run: async m => {
        night(m, 7.6);
        hush(m);
        holdToy(m, rail.len - toy.len / 2 - 3);
        const q = NG(), at = (id, a, b = 0) => { const [x, z] = plat(q, a, b), n = m.actor(id, x, z, q.yaw + PI, { y: q.y }); n.fy = q.y; n.brain = null; return n; }, a = at('raman', 2.4), u = at('muthu', 4.4, .6), r = at('rosy', -2.2, .5), zz = at('zoya', -3.4, -.2);
        void r; void u;
        { const [x, z] = plat(q, .5); stand(x, z, q.yaw, q.y); }
        fade(0, .5);
        await m.scene(async () => {
          cine.two(P(), a, { d: 3 });
          await m.lines([
            ['muthu', '7:36. The timetable says 7:36. BOY. Do you know what you have DONE? You have been ON TIME.', { actor: u, mood: 'shock' }],
            ['raman', 'You braked early.', { mood: 'happy' }],
            ['vetri', 'I was worried about the wall.', { mood: 'sly' }],
            [() => cine.near(a, 12, 1.2, 1.6, { fov: 28 })],
            ['raman', 'She would have been unbearable about this. She would have written to the railway.', { mood: 'happy' }],
            [() => cine.near(P(), -12, 1.15, 1.62, { fov: 27 })],
            ['vetri', 'Appa. What was in HER letter? She was the postmistress. She must have posted one.', { mood: 'calm' }],
            [() => cine.near(a, -10, 1.05, 1.6, { fov: 26 })],
            ['raman', 'There were forty-one, kanna. I counted the list a hundred times. There was not one from her.', { mood: 'sad' }],
            [() => { const [x, z] = plat(NG(), -1.1, .8); zz.x = x; zz.z = z; zz.face(P(), true); zz.want = null; cine.near(zz, 14, 1.5, 1.6, { fov: 31 }); }],
            ['zoya', 'Hate to break up the crying. Look at your phones. Every rider in Naya Nagar just got the same message.', { actor: zz, mood: 'worry' }],
          ]);
        });
        await letter(m, ['Dear Partner!', 'Good news! From Monday, robots will deliver *everything*. Your rating is now *zero*. Ding!', 'Please return your jacket, your scooter, and your water bottle.', 'Questions? *Nobody is available to take your questions.*'], { head: 'JhatPat', sign: 'V. Pillai, Owner' });
        await m.scene(async () => { cine.near(P(), 10, 1, 1.62, { fov: 26 }); await m.lines([['vetri', 'Forty thousand riders.', { mood: 'shock' }], ['zoya', 'Forty thousand very ANGRY riders.', { actor: zz, mood: 'sly' }]]); });
        G.lockHour = false;
        await fade(1, .3);
      },
    },
  ],
  then() { G.s.ch6 = 1; const q = NG(); P().put(q.x + 8, q.z + 14, 0); bikeAt(q.x + 11, q.z + 15, 0); fade(0, .5); message('zoya', 'My garage. Tonight. Bring your father, he makes good tea. Bring the old lady, she makes good threats. There are nine hundred riders on my street and I have eleven cups.'); toast('Chapter Seven begins at Zoya’s garage', 'gold', 7); },
});
void LANES; void solid; void nearest; void people; void wait; void onBike; void lerp;
