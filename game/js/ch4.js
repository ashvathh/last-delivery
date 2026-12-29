// Chapter 4, The Dark Island: one map, two brothers, and a lamp that has been out for thirty years.
import { G } from './state.js';
import { mission, cine, message, guardBrain } from './story.js';
import { live } from './marks.js';
import { toast, word, narrate, fade, shout } from './hud.js';
import { S } from './sfx.js';
import { ground, land } from './phys.js';
import { ILIGHT, nearest } from './map.js';
import { life } from './life.js';
import { clamp } from './people.js';
import { carry, ride, wiring, crank } from './lib.js';
import { stand, bikeAt } from './ch1.js';
import { fog, onBike, wait } from './ch3.js';
import { npc, meet } from './tales.js';
import { P, night, quiet, letter, rings, people } from './kit.js';
import { openWorld } from './realm.js';
import { getaway, hunted, heli } from './thrill.js';
import { chaseDown } from './thief.js';
import { isle } from './isle.js';
import { aboard, ashore, channel, patrol, lookoutFor, seaChase, seaHunt, keeper } from './sea.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
const YT = (x, z) => ground(x, z, 200, .3), DK = isle.ship.y, TOP = () => live.ilight.y;
// two people who borrow somebody else's face: twins, for one, and a neighbour, for the other
export const thomas = (m, x, z, yaw = 0, y) => { const a = m.actor('joseph', x, z, yaw, { tint: { 2: '#2f3b48', 3: '#3a3f4b' }, ...(y !== undefined ? { y } : {}) }); a.id = a.name = 'thomas'; a.nm = 'Thomas'; return a; };
export const pillai = (m, x, z, yaw = 0, y) => { const a = m.actor('m4', x, z, yaw, { tint: { 2: '#7db3cc' }, ...(y !== undefined ? { y } : {}) }); a.id = a.name = 'pillai'; a.nm = 'Mr. Pillai'; return a; };
const hush = m => { quiet(m, 0); life.traffic = 0; };
const JOSEPH = () => [live.light.door[0] + .3, live.light.door[1] - 2];
const shoot = (p, at, fov, q, at2, f2, t) => cine.set({ p, at, fov }, { p: q, at: at2 || at, fov: f2 || fov - 4 }, t || 7);

// =====================================================================  1. THE OTHER LIGHT
mission({
  id: 'i1', main: 1, scoped: 1, title: 'The Other Light', sub: 'An island that is only on one map', pay: 2600, rep: 80, music: 'tense', endText: 'LAND!', load: ['joseph', 'raman'],
  giver: () => ({ x: JOSEPH()[0], z: JOSEPH()[1] - 3, name: 'Joseph’s Lighthouse', icon: 'J' }),
  stages: [
    {
      at: () => ({ x: JOSEPH()[0], z: JOSEPH()[1] - 3, yaw: 0, hour: 21.5, rain: 0, bike: [JOSEPH()[0] - 3, JOSEPH()[1] - 6, 0] }), music: 'tender', run: async m => {
        night(m, 21.5);
        const [x, z] = JOSEPH(), j = npc(m, 'joseph', [x, z], PI, 'Joseph Thatha'), a = npc(m, 'raman', [x + 2, z - .6], PI + .5, 'Raman');
        await meet(m, j, [
          ['joseph', 'Two lamps, kanna. One here. One there. We were born eleven minutes apart, and we never let the sea forget it.', { do: 'talk1', mood: 'sad' }],
          ['vetri', 'You have a brother.'],
          ['joseph', 'Thomas. Thirty years ago, on a night with ninety boats out, his lamp went dark. I rang. I rowed. They turned me back. After that the island was not on the map any more.', { mood: 'worry' }],
          [() => cine.near(a, 10, 1.6, 1.62, { fov: 30 })],
          ['raman', 'The last page of the ledger. One payment, every month, for thirty years. “For the light.”', { actor: a, mood: 'worry' }],
          ['vetri', 'Somebody pays to keep it ON?'],
          ['raman', 'No, kanna. To keep it off.', { actor: a, mood: 'calm' }],
          [() => cine.near(j, -12, 1.5, 1.65, { fov: 28 })],
          ['joseph', 'Take my boat. Take your goat with the wheels. And keep my lamp behind you. As long as you can see it, I can see you.', { mood: 'happy' }],
        ]);
        m.goal('Ride down to the Ferry Jetty');
        await m.goTo(-120, 358, { r: 7, stop: 1, ride: 1 });
        await m.off();
        await m.press('Tie Toofan to the boat');
        S.clunk();
        toast('Forty years old. Never been to sea', 'gold', 3);
      },
    },
    {
      at: { x: -120, z: 425, yaw: 0, hour: 23.2, rain: .3 }, music: 'stealth', quiet: 1, run: async m => {
        night(m, 23.2, .3);
        hush(m);
        aboard(m, -118, 462, 0, { bike: 1, end: [-120, 430, PI] });
        const L = [patrol(m, [[-176, 524], [-62, 519]]), patrol(m, [[-50, 566], [-180, 560]], { r: 8 }), patrol(m, [[-170, 604], [-46, 600]])];
        const u = lookoutFor(m, L, { why: 'The launches turned you round, very politely, with a hook' });
        m.chat([[1, 0], ['joseph', 'Half engine, kanna. The water there has teeth.', {}], [6, 0], ['vetri', 'There are other boats out here. With lamps.', { auto: true }], [.4, 0], ['joseph', 'In my day we had fish out there, not lamps. Go round them.', {}], [12, 0], ['joseph', 'I can see you! You are a very small dot. You are doing well, for a dot.', {}]]);
        await channel(m, [[-118, 490], [-98, 516], [-126, 546], [-92, 578], [-120, 606], [-84, 638]], { goal: (i, n) => `Between the buoys. Stay out of the lamps. ${i} of ${n}`, r: 8 });
        u();
        m.noMeter('lamp');
        for (const q of L) m.dropCar(q.c);
      },
    },
    {
      at: { x: -84, z: 638, yaw: PI / 2, hour: 23.6, rain: .5 }, music: 'chase', quiet: 1, run: async m => {
        night(m, 23.6, .5);
        hush(m);
        const b = P().car?.sp.boat ? P().car : aboard(m, -84, 640, PI / 2, { bike: 1, end: [94, 878, -PI / 2] });
        shout(P(), 'Who goes there?', 1.6);
        await seaChase(m, { to: [132, 893], r: 12, n: 2, more: [[.3, 1], [.6, 1]], goal: 'They heard the engine! Round the island, to the old landing', via: [[-14, 650], [54, 664], [116, 702], [160, 762], [178, 832]], chat: [[.6, 0], ['vetri', 'Thatha! The jetty is full of them!', { auto: true }], [.3, 0], ['joseph', 'Then not the jetty! East side! There is a beach where we used to hide the good rum!', {}]], safe: 'Their boats are too big for this beach' });
        await fade(1, .4);
        ashore(m, b, [97, 880, -PI / 2]);
        bikeAt(88, 874, 0);
        S.splash(.5);
        await fade(0, .5);
      },
    },
    {
      at: { x: 97, z: 880, yaw: -PI / 2, hour: 4.6, rain: 0, bike: [88, 874, 0] }, music: 'tender', quiet: 1, run: async m => {
        night(m, 5.6);
        hush(m);
        await m.page(async () => {
          shoot([-60, 46, 640], [-60, 16, 880], 46, [-50, 40, 655]);
          await m.panel(1.5, 2.5, 58, 46, 'The map says there is nothing here. The map is quite firm about it.', 6);
          shoot([93, 3.2, 869], [87.6, 1.6, 874], 40, [92, 3, 870]);
          await m.panel(61, 2.5, 37.5, 46, 'Toofan has now been to sea. He does not wish to discuss it.', 5);
          shoot([40, 40, 940], [ILIGHT.x, TOP() - 6, ILIGHT.z], 40, [46, 38, 946]);
          await m.panel(1.5, 50.5, 97, 47, 'And up on the rocks, a lighthouse, standing with its eyes shut.', 6, { cy: 1 });
        });
        const h = live.ifort;
        await m.scene(async () => {
          shoot([87, 5, 868], [h[0], land(...h) + 4, h[1]], 26, [87, 5, 868], null, 16, 6);
          const F = fx => { const k = G.time % 4; if (k < 1 || k > 1.4 && k < 2.4 || k > 2.8 && k < 3.05) fx.quad(h[0], land(...h) + 5, h[1], 9, 9, 0, [1, .9, .6], 1); };
          G.fxq.push(F);
          await m.sleep(2.6);
          await m.lines([['vetri', 'There is somebody up there. Long, long, short.', { mood: 'shock' }], ['vetri', '“Do not come.” Everybody I look for says the same thing.', { mood: 'sly' }]]);
          G.fxq.splice(G.fxq.indexOf(F), 1);
        });
        G.lockHour = false;
      },
    },
  ],
  then() { G.s.flags.isle = 1; openWorld(); bikeAt(88, 874, 0); message('joseph', 'You are across! I counted the lamps behind you and then I counted them again. The ferry men will take you back and forth from the jetty now. They say it is a coincidence. Tell me what you find, kanna. Even if it is bad.'); },
});

// =====================================================================  2. THE EMPTY VILLAGE
const LOOK = () => { const h = isle.huts; return [
  [h[2].door, 'Look inside', 'A table laid for five. Five plates, five cups. Thirty years of dust, served evenly.'],
  [[46.2, 800], 'Look down the well', 'The rope is cut. Clean, with a knife. Somebody wanted to be sure.'],
  [[39.8, 795], 'Read the tree', 'Forty names on the trunk, cut by forty children. The last date is the same on all of them.'],
]; };
mission({
  id: 'i2', main: 1, scoped: 1, title: 'The Empty Village', sub: 'Forty houses. Nobody home since June', pay: 2700, rep: 84, music: 'tense', endText: 'IT WAS YOU!', load: ['joseph'],
  giver: () => ({ x: 40, z: 784, name: 'The Empty Village', icon: 'V' }),
  stages: [
    {
      at: { x: 41, z: 785, yaw: .6, hour: 7.4, rain: 0, bike: [36, 780, 1] }, music: 'tender', quiet: 1, run: async m => {
        night(m, 7.4);
        fog(m, .12);
        hush(m);
        m.noBike = 1;
        await m.off();
        for (const [i, [[x, z], t, line]] of LOOK().entries()) { m.goal(`Look around the village. ${i} of 4`); await m.at(x, z, t, { r: 1.7, y: YT(x, z) }); await narrate(line, m.dead); }
        const [x, z] = live.ipost.door;
        m.goal('One building is painted red. Look around the village. 3 of 4');
        await m.at(x, z, 'Open the post office', { r: 1.7, y: YT(x, z), color: '#d2342a' });
        S.gate();
        carry(1);
        await narrate('One room. One counter. One canvas sack, tied, stamped, and never collected.', m.dead);
        await letter(m, ['*Vilakku Island Post Office*', '41 items, registered. *Awaiting boat.*', 'The last stamp says the 9th of June. Thirty years ago.', 'Every letter is from somebody who lived here. Every letter is addressed, across the water, to *themselves*.'], { head: 'REGISTERED POST', sign: 'K., Postmistress' });
        await m.scene(async () => { cine.near(P(), 12, 1.4, 1.62, { fov: 28 }); await m.lines([['vetri', 'Forty-one people posted letters to their own names. Why would anybody do that?', { mood: 'worry' }], ['vetri', '“Awaiting boat.” Well. The boat is late.', { mood: 'calm' }]]); });
        carry(null);
      },
    },
    {
      at: () => ({ x: live.ipost.door[0] - 1.4, z: live.ipost.door[1], yaw: 0, hour: 7.8, rain: 0, bike: [84, 905, 0] }), music: 'chase', quiet: 1, run: async m => {
        night(m, 7.8);
        fog(m, .06);
        hush(m);
        bikeAt(84, 905, .2);
        await hunted(m, { to: [84, 903], r: 3.6, n: 3, d: 12, events: [[.28, 1], [.5, 2], [.76, 1]], goal: 'Not empty after all! Run to Toofan', yell: ['Put the post DOWN!', 'Nobody has collected that in thirty years!', 'Is he a TOURIST?', 'We do not get tourists!'], caught: 'They took the sack. They did not even ask for the slip', seal: 'POST HASTE!', safe: 'On the scooter!' });
      },
    },
    {
      at: { x: 84, z: 905, yaw: .1, ride: 1, hour: 8, rain: 0 }, music: 'chase', quiet: 1, run: async m => {
        night(m, 8);
        fog(m, .03);
        hush(m);
        await wait(m);
        await getaway(m, { to: [-80, 902], r: 8, via: [[-40, 1026], [-176, 884], [-60, 842]], type: 'rally', color: 0x23232b, n: 2, max: 5, top: .84, drone: 1, events: [[.08, 'behind'], [.2, 'block'], [.3, 'heli'], [.44, 'side'], [.58, 'block'], [.72, 'behind']], goal: 'Jeeps! All round the island, and up Signal Hill', turn: 'Keep going! Up the hill!', caught: 'It is a small island. They knew that', seal: 'UP HERE!', safe: 'The road ends. So does their petrol' });
        await m.off();
      },
    },
    {
      at: { x: -84, z: 906, yaw: 2.6, hour: 8.6, rain: 0, bike: [-86, 909, 2.6] }, music: 'tender', quiet: 1, run: async m => {
        night(m, 8.6);
        fog(m, .02);
        hush(m);
        const a = thomas(m, -78, 897, 2.4, YT(-78, 897));
        await meet(m, a, [
          ['thomas', 'You tie a sack like your father. Badly, but it holds.', { do: 'hips', mood: 'sly' }],
          [() => cine.near(P(), -10, 1.3, 1.62, { fov: 26 })],
          ['vetri', '…I know that voice. Pier Nine. “One last delivery. Come alone.”', { mood: 'shock' }],
          ['thomas', 'And you came alone. It was the only sensible thing anybody did that year.', { mood: 'calm' }],
          ['vetri', 'YOU gave me the logbook.'],
          ['thomas', 'Your father gave it to me. Who else? I was the only man in the harbour who had already disappeared.', { mood: 'calm' }],
          ['vetri', 'Your brother thinks you are dead.', { mood: 'sad' }],
          [() => cine.near(a, 12, 1.3, 1.65, { fov: 26 })],
          ['thomas', '…Does he still say good night?', { mood: 'sad' }],
          ['vetri', 'Every night.'],
          ['thomas', 'I know. I can see it from here. I have never once answered.', { mood: 'sad' }],
          ['thomas', 'I put out one lamp, boy. For one night. I have been sitting in it for thirty years.', { mood: 'sad' }],
        ]);
        G.lockHour = false;
      },
    },
  ],
  then() { bikeAt(-86, 909, 2.6); message('raman', 'Thomas! Yes. I should have said. He made me promise. He makes everybody promise. Is he eating?'); message('rosy', 'You are on an ISLAND? Did you take a sweater?'); },
});

// =====================================================================  3. HANDLE WITH CARE
const KEEP = () => live.ikeep.door;
mission({
  id: 'i3', main: 1, scoped: 1, title: 'Handle With Care', sub: 'One lens. Two hundred years old. No spare', pay: 2900, rep: 88, music: 'drive', endText: 'NOT A SCRATCH!', load: ['joseph'],
  giver: () => ({ x: KEEP()[0], z: KEEP()[1], name: 'The Keeper’s House', icon: 'T' }),
  stages: [
    {
      at: () => ({ x: KEEP()[0] + 1.4, z: KEEP()[1] + 1.6, yaw: PI, hour: 16.4, rain: 0, bike: [68, 955, 0] }), music: 'tender', quiet: 1, run: async m => {
        night(m, 16.4);
        hush(m);
        const [x, z] = KEEP(), a = thomas(m, x, z, .8, YT(x, z));
        await meet(m, a, [['thomas', 'You want to know how a man puts out a lighthouse. It is very easy. Somebody asks nicely.', { do: 'talk1', mood: 'sad' }]]);
        await m.page(async () => {
          shoot([30, 12, 700], [-40, 3, 740], 44, [22, 10, 706]);
          await m.panel(1.5, 2.5, 47, 46, '“A young man came with a typed letter. Very polite. Very clean shoes.”', 6);
          shoot([20, 9, 830], [48, 3, 795], 44, [26, 8, 826]);
          await m.panel(50, 2.5, 48.5, 46, '“The village is to be moved, for its safety. Please put out the light, for one night.”', 6);
          shoot([-60, 30, 640], [40, 3, 790], 40, [-50, 26, 650]);
          await m.panel(1.5, 50.5, 58, 47, '“Forty families, on barges, in the dark. So that nobody on the shore would see.”', 6, { cy: 1 });
          shoot([ILIGHT.x - 12, TOP() - 8, ILIGHT.z - 16], [ILIGHT.x, TOP(), ILIGHT.z], 40, [ILIGHT.x - 10, TOP() - 7, ILIGHT.z - 14]);
          await m.panel(61, 50.5, 37.5, 47, '“He gave me five hundred rupees. I have never found anything bad enough to spend it on.”', 7, { cy: 1 });
        });
        await m.scene(async () => {
          stand(x + 1.4, z + 1.6, Math.atan2(-1.4, -1.6));
          a.face(P(), true);
          cine.two(P(), a, { d: 2.8 });
          await m.lines([['thomas', 'Now their ships come when there is no moon. No moon, no lamp, no questions.', { mood: 'angry' }], ['vetri', 'Then we light it.'], ['thomas', 'With what? They took the lens. It is in the camp. The foreman uses it to light his cigarettes.', { mood: 'angry' }], ['vetri', 'Two hundred years old, you said?'], ['thomas', 'And very delicate. So naturally I am sending a courier on a scooter.', { mood: 'sly' }]]);
        });
      },
    },
    {
      at: () => ({ x: -132, z: 850, yaw: -1.2, ride: 1, hour: 17.2, rain: 0 }), music: 'chase', quiet: 1, run: async m => {
        night(m, 17.2);
        hush(m);
        await wait(m);
        m.goal('Ride to the Night Dock');
        await m.goTo(-150, 860, { r: 12, ride: 1 });
        m.chat([[.2, 0], ['thomas', 'That is him! In the jeep! He has the crate on the back seat like a passenger!', {}], [.3, 0], ['vetri', 'Is it wearing a seat belt?', { auto: true }], [.3, 0], ['thomas', 'NO!', {}]]);
        await chaseDown(m, { via: [[-176, 884], [-164, 940], [-40, 1026], [70, 958], [46, 788], [-60, 734], [-176, 884], [-60, 842], [46, 788], [-60, 734], [-176, 884]], loop: 1, type: 'rally', color: 0x23232b, drop: 'onion', lead: 40, lvl: Math.max(.2, .72 - m.fails * .14), slips: 2, goal: 'After that jeep! Stay on his tail', safe: 'He handed over the crate and asked if you were hiring', lost: 'He knows the island better than you do. For now' });
      },
    },
    {
      at: { x: -60, z: 842, yaw: .8, ride: 1, hour: 18.2, rain: 0 }, music: 'drive', quiet: 1, run: async m => {
        night(m, 18.2);
        hush(m);
        await wait(m);
        const T = m.timer(105 + m.fails * 15, 'Last light'), r = ride(m, 'The lens', .9), H = heli(m, { small: 1, k: .5, up: 12, r: 4, full: () => { r.hit?.(.2); G.cam.add(.6); T.t -= 6; word('BZZZT!', undefined, 0, 0, '#ff7a6b', 1); toast('The drone made you jump. Six seconds gone', 'red', 2.2); } });
        m.chat([[2, 0], ['thomas', 'No bumps. No corners. No stopping. Otherwise drive naturally.', {}], [14, 0], ['thomas', 'My grandfather carried it up in a blanket. He sang to it.', {}], [.4, 0], ['vetri', 'I am not singing to it.', { auto: true }], [5, 0], ['vetri', '♪ mm-hm, mm-hmm… ♪', { auto: true }]]);
        m.goal('Carry the lens to the lighthouse. Gently');
        try { await m.goTo(70, 957, { r: 6, stop: 1 }); } finally { H.stop(); }
        T.stop();
        r.stop?.();
        m.noMeter('comfort');
        await m.off();
      },
    },
    {
      at: () => ({ x: KEEP()[0] + 1.4, z: KEEP()[1] + 1.6, yaw: PI, hour: 18.8, rain: 0, bike: [68, 955, 0] }), music: 'tender', quiet: 1, run: async m => {
        night(m, 18.8);
        hush(m);
        const [x, z] = KEEP(), a = thomas(m, x, z, .8, YT(x, z));
        carry(1);
        m.goal('Give Thomas the lens');
        await m.at(x + 1.2, z + 1.4, 'Hand it over. Gently', { r: 1.8, y: YT(x + 1.2, z + 1.4) });
        carry(null);
        await m.scene(async () => {
          cine.two(P(), a, { d: 2.8 });
          await m.lines([['thomas', 'He drove it round the whole island and there is not a scratch on it.', { do: 'happy', mood: 'happy' }], ['vetri', 'I also drove it round the island.'], ['thomas', 'I was including you.', { mood: 'sly' }], [() => cine.near(a, 10, 1.5, 1.65, { fov: 28 })], ['thomas', 'There is a ship at the Night Dock. MV Purnima. Before I light a lamp I like to know who will be standing in it. When does she sail, and what is she carrying?', { mood: 'worry' }], ['vetri', 'Can I just ask them?'], ['thomas', 'Nobody goes aboard.', { mood: 'calm' }], ['vetri', 'Nobody has a delivery, you mean.', { mood: 'happy' }]]);
        });
        G.lockHour = false;
      },
    },
  ],
  then() { bikeAt(68, 955, 0); message('zoya', 'An island. With JEEPS. And you did not call me. I am hurt. I am also packing.'); },
});

// =====================================================================  4. FULL MOON
const DECK = [[-267.4, 933.6, DK + 5], [-267.6, 931, DK + 5], [-267.9, 927, DK + 4.4], [-267.9, 923, DK + 2.4], [-267.9, 917.3, DK], [-267, 911, DK], [-266.6, 905.6, DK], [-265.5, 902, DK], [-265.5, 896, DK], [-264, 892, DK], [-263.6, 887, DK], [-260.6, 885.7, DK], [-260.4, 879, DK], [-259.8, 874, DK], [-260.2, 869, DK], [-262, 862, DK], [-262, 855, DK]];
const watch = (m, L, range = 11) => L.map(([x, z, path, y]) => { const a = m.actor('guard', x, z, 0, y !== undefined ? { y } : {}); guardBrain(m, a, { path, range, fov: 60 }); return a; });
mission({
  id: 'i4', main: 1, scoped: 1, title: 'Full Moon', sub: 'Two hundred tonnes of nothing in particular', pay: 3100, rep: 90, music: 'stealth', endText: 'MAN OVERBOARD!', load: ['joseph'],
  giver: () => ({ x: -146, z: 858, name: 'The Night Dock', icon: 'N' }),
  stages: [
    {
      at: { x: -146, z: 859, yaw: -1.3, hour: 22.6, rain: 0, bike: [-138, 854, 1] }, quiet: 1, run: async m => {
        night(m, 22.6);
        hush(m);
        m.noBike = 1;
        await m.off();
        watch(m, [[-172, 876, [[-172, 872, 2], [-160, 884, 2.4]]], [-188, 904, [[-178, 904, 2], [-206, 904, 2.6]]], [-214, 886, [[-216, 882, 2.4], [-204, 890, 1.6]]], [-222, 908, [[-222, 912, 2.2], [-222, 890, 2.4]]]]);
        toast('{b} to sneak. Containers are good company', '', 5);
        m.chat([[2, 0], ['thomas', 'Four of them. They look at the sea all night. Nobody ever told them to look at the land.', {}]]);
        m.goal('Sneak through the camp to the ship’s gangway');
        await m.goTo(-233, 900, { r: 2.6, foot: 1, y: 1.5 });
      },
    },
    {
      at: { x: -250, z: 900, yaw: -PI / 2, y: 4.8, hour: 22.9, rain: 0, bike: [-138, 854, 1] }, quiet: 1, run: async m => {
        night(m, 22.9);
        hush(m);
        m.noBike = 1;
        watch(m, [[-262, 884, [[-262.6, 893, 2], [-257.6, 885, 2.2]], DK], [-266, 900, [[-266.6, 904, 2.4], [-265.5, 895, 2]], DK], [-257, 920.6, [[-256.2, 920.6, 3], [-259.2, 920.2, 1.8]], DK]], 8.5);
        m.goal('Get up to the wheelhouse. Quietly');
        await m.at(-267.6, 932, 'Read the papers', { r: 1.5, y: DK + 5 });
        await letter(m, ['*MV PURNIMA*', 'Cargo: nothing in particular (200 tonnes).', 'Sails *on the 9th, no moon*. All island paper to be taken out and burnt at sea.', 'Pay as always to *V. P.* He says do not ring. *From the roof he can see everything.*'], { head: 'Orders', sign: 'burn this too' });
        await m.scene(async () => { cine.near(P(), 14, 1.3, 1.62, { fov: 28 }); await m.lines([['vetri', 'The ninth. That is the day after tomorrow.', { mood: 'worry' }], ['vetri', 'V. P. … Who is V. P.?', { mood: 'worry' }], ['guard', 'Who is in my WHEELHOUSE?', { name: 'Captain', kind: 'shout' }]]); });
      },
    },
    {
      at: { x: -267.8, z: 928.6, yaw: PI, y: DK + 5, hour: 23, rain: 0 }, music: 'chase', quiet: 1, run: async m => {
        night(m, 23);
        hush(m);
        const g = DECK.at(-1);
        await hunted(m, { pts: DECK, to: [g[0], g[1]], y: DK, r: 2.6, n: 2, d: 5, chai: [.55], events: [[.4, 1], [.7, 1]], goal: 'Run for the front of the ship!', yell: ['Stop! You have no ticket!', 'Who let a POSTMAN aboard?', 'Catch the jacket!'], caught: 'They showed you the ship’s cupboard. From the inside', seal: 'NOWHERE LEFT!', safe: 'Except down' });
        m.goal('JUMP!');
        m.mark('go', -262, 846, { y: 1, gps: false, color: '#5cc3cf' });
        await m.until(() => P().y < 2.6);
        m.unmark('go');
        word('CHHAPAAK!', -262, 2.5, 848, '#8fd6ea', 2);
        S.splash(1);
        await m.sleep(.9);
        await fade(1, .3);
      },
    },
    {
      at: { x: -60, z: 690, yaw: 0, hour: 23.2, rain: .3 }, music: 'chase', quiet: 1, run: async m => {
        night(m, 23.2, .3);
        hush(m);
        aboard(m, -262, 832, PI, { color: 0x4a4f63, end: [-60, 690, 0] });
        fade(0, .3);
        toast('Somebody left a boat. It would be rude not to', 'gold', 3);
        await seaChase(m, { to: [-60, 652], r: 11, n: 2, more: [[.2, 1], [.45, 1], [.7, 1]], via: [[-252, 782], [-238, 726], [-196, 684], [-140, 660]], goal: 'Get to the Island Jetty!', chat: [[2, 0], ['thomas', 'I can hear shouting. Is that good shouting?', {}], [.3, 0], ['vetri', 'It is EDUCATIONAL shouting!', { auto: true }]], safe: 'They went back to count their boats' });
        const b = P().car;
        await fade(1, .35);
        ashore(m, b, [-60, 676, 0]);
        bikeAt(-56, 738, PI);
        await fade(0, .4);
        await m.phone('thomas', [['vetri', 'The ninth. No moon. They burn everything and they go.', { mood: 'worry' }], ['thomas', 'The ninth of June. Thirty years, to the night. He has a sense of occasion, whoever he is.', { mood: 'angry' }], ['vetri', 'Somebody who signs V. P. And sits on a roof.'], ['thomas', 'I never knew his name. I only remember the shoes.', { mood: 'sad' }]]);
        G.lockHour = false;
      },
    },
  ],
  then() { bikeAt(-56, 738, PI); message('kamala', 'An unregistered ship at an unregistered island? I need one thing to come out there: a light I can put in the report. “Dark” is not a location.'); },
});

// =====================================================================  5. SIXTY-SIX STEPS
const STEPS = () => { const { x, z } = ILIGHT, y = isle.y, o = [[70, 962], [74, 969], [78, 976], [82, 982], [86, 988], [90, 991.6]].map(([X, Z]) => [X, Z, YT(X, Z)]); for (let i = 0; i < 66; i++) { const a = PI + i * .2856; o.push([x + sin(a) * 5.1, z + cos(a) * 5.1, y + (i + 1) * .3182]); } o.push([x + sin(isle.a1) * 3, z + cos(isle.a1) * 3, y + 21]); return o; };
mission({
  id: 'i5', main: 1, scoped: 1, title: 'Sixty-Six Steps', sub: 'Thirty years dark. Tonight, one switch', pay: 3300, rep: 94, music: 'tense', endText: 'VILAKKU!', load: ['joseph', 'zoya', 'biju'],
  giver: () => ({ x: isle.foot[0], z: isle.foot[1] - 3, name: 'The Dark Lighthouse', icon: 'L' }),
  stages: [
    {
      at: () => ({ x: isle.foot[0], z: isle.foot[1] - 3, yaw: 0, hour: 20.4, rain: 0, bike: [70, 957, 0] }), music: 'comic', quiet: 1, run: async m => {
        night(m, 20.4);
        hush(m);
        const [x, z] = isle.foot, a = thomas(m, x - 2.6, z - .4, PI - .6), b = m.actor('biju', x + 1.6, z + .4, PI + .4, {}), c = m.actor('zoya', x + 3, z - .8, PI + .8, {});
        await meet(m, b, [
          ['biju', 'Boss! I brought a bulb! From my cousin’s wedding! It has only been divorced once!', { actor: b, do: 'happy', mood: 'happy' }],
          ['zoya', 'And I brought four hundred JhatPat batteries. They will notice on Monday.', { actor: c, mood: 'sly' }],
          ['thomas', 'In my day it took one man, one match, and oil.', { actor: a, mood: 'calm' }],
          ['vetri', 'What happens the moment it comes on?'],
          ['thomas', 'Everybody on this island will know exactly where we are.', { actor: a, mood: 'sly' }],
          ['zoya', 'So, a party.', { actor: c, mood: 'happy' }],
          ['thomas', 'Sixty-six steps. My brother liked the inside. I liked the view. Carry the lens. Do not look down. I say that to everybody and everybody looks down.', { actor: a, mood: 'happy' }],
        ]);
        carry(1);
      },
    },
    {
      at: () => ({ x: isle.foot[0], z: isle.foot[1], yaw: 0, hour: 20.8, rain: .3 }), music: 'chase', quiet: 1, run: async m => {
        night(m, 20.8, .3);
        hush(m);
        carry(null);
        const p = STEPS(), t = p.at(-1);
        shout(P(), 'They are at the gate!', 1.8);
        await hunted(m, { pts: p, to: [t[0], t[1]], y: t[2], r: 1.6, n: 2, d: 13, speed: 4.9, chai: [.3, .62], events: [], goal: 'Up the steps! All sixty-six', yell: ['He is going UP?', 'My knees!', 'How many ARE there?', 'I am too old for spirals!'], caught: 'They carried you down. All sixty-six', seal: 'SIXTY-SIX!', safe: 'Bolt the hatch!' });
        S.gate();
      },
    },
    {
      at: () => { const t = STEPS().at(-1); return { x: t[0], z: t[1], y: t[2], yaw: PI, hour: 21.2, rain: .3 }; }, quiet: 1, run: async m => {
        night(m, 21.2, .3);
        hush(m);
        const { x, z } = ILIGHT, y = TOP();
        m.chat([[.4, 0], ['biju', 'Boss! They are banging on the hatch! I am banging back so they think it is a drum!', {}]]);
        const q = [x + sin(isle.a1 + 1.7) * 2.7, z + cos(isle.a1 + 1.7) * 2.7];
        m.goal('Fit the lens');
        await m.at(...q, 'Fit the lens', { r: 1.2, y });
        P().put(q[0], q[1], isle.a1 + 1.7 + PI, y);
        await crank(m, 'The lens', 7, { slip: .2 });
        isle.lens.visible = true;
        S.clunk();
        const w = [x + sin(isle.a1 + 3.4) * 2.7, z + cos(isle.a1 + 3.4) * 2.7];
        m.goal('Wire up Zoya’s batteries');
        await m.at(...w, 'Open the lamp box', { r: 1.2, y });
        await wiring(m, 5, 4, 66, 'Lamp circuit');
      },
    },
    {
      at: () => { const t = STEPS().at(-1); return { x: t[0], z: t[1], y: t[2], yaw: PI, hour: 21.6, rain: 0 }; }, music: 'tender', quiet: 1, run: async m => {
        night(m, 21.6);
        hush(m);
        const { x, z } = ILIGHT, y = TOP(), j = live.light;
        isle.lens.visible = true;
        isle.hand = 1;
        isle.beam = PI;
        await m.scene(async () => {
          stand(x + sin(2.6) * 3, z + cos(2.6) * 3, PI, y);
          const a = thomas(m, x + sin(3.5) * 3, z + cos(3.5) * 3, PI, y);
          cine.near(a, 12, 1.5, 1.65, { fov: 30 });
          await m.lines([['thomas', 'You do it. My hand is not… You do it.', { mood: 'sad' }]]);
          shoot([x - 34, y - 6, z - 46], [x, y, z], 46, [x - 30, y - 5, z - 42], null, 42, 9);
          S.clunk();
          let k = 0;
          const u = m.tick(dt => { k += dt; isle.lit = clamp(k / 1.6) * (k < 1.2 && G.time * 9 % 2 < 1 ? .3 : 1); });
          await m.sleep(.6);
          word('FWOOOOM!', x, y + 6, z, '#ffd23f', 2.4);
          S.whoosh(.5);
          await m.sleep(2.6);
          u();
          isle.lit = 1;
          G.s.flags.vilakku = 1;
          await m.lines([['biju', 'IT IS SO BRIGHT! I CAN SEE MY OWN BONES!', { kind: 'shout' }]]);
        });
        await m.phone('joseph', [['joseph', '…Kanna. There is a lamp. Where there is no lamp.', { mood: 'shock' }], ['vetri', 'Say good night, Thatha.', { mood: 'happy' }]]);
        await m.scene(async () => {
          let t = 0;
          const F = fx => { t += .016; const on_ = t % 3.4 < 1 || t % 3.4 > 1.3 && t % 3.4 < 1.6 || t % 3.4 > 1.9 && t % 3.4 < 2.2 || t % 3.4 > 2.5; if (on_) fx.quad(j.x, j.y, j.z, 26, 26, 0, [1, .92, .6], 1); };
          G.fxq.push(F);
          cine.set({ p: [x - 6, y + 2.4, z + 9], at: [j.x, j.y, j.z], fov: 30 }, { p: [x - 5, y + 2.2, z + 7], at: [j.x, j.y, j.z], fov: 12 }, 7);
          await m.sleep(3.4);
          const a = m.actors.find(q => q.id === 'thomas' && !q.dead) || thomas(m, x + sin(3.5) * 3, z + cos(3.5) * 3, PI, y);
          cine.near(a, -12, 1.2, 1.66, { fov: 24 });
          await m.lines([['thomas', 'Long, short, short, long.', { mood: 'sad' }], ['thomas', '…Good night, Joseph.', { mood: 'happy' }]]);
          G.fxq.splice(G.fxq.indexOf(F), 1);
        });
        isle.hand = 0;
        G.lockHour = false;
      },
    },
  ],
  then() { G.s.flags.vilakku = 1; isle.lit = 1; isle.hand = 0; const f = isle.foot; if (P().y > land(P().x, P().z) + 5) P().put(f[0], f[1] - 1.5, PI); bikeAt(70, 957, 0); message('joseph', 'I have been on the telephone to my own brother for two hours. He says I have got louder. I HAVE NOT.'); message('meher', 'Every fisherman on this coast has rung in to ask who lit the island. I said: the post.'); },
});

// =====================================================================  6. THE BOAT IS LATE
const FOLK = [
  { id: 'selvi', at: [-232, 268], nm: 'Selvi', via: [[-120, 330]], hour: 15.4, n: 2, ev: [[.2, 'side'], [.45, 'block'], [.7, 'side']], goal: 'Net Colony. Find Selvi before they do', L: [['selvi', 'Vilakku? My grandmother came from Vilakku. She said the well there tasted of coins.', { mood: 'worry' }], ['vetri', 'The well is still there. So is the tree. So is your boat, I hope.'], ['selvi', 'I have two. And I know six people with one.', { mood: 'happy' }]] },
  { id: 'w4', at: [30, -58], nm: 'Mrs. Rao', via: [[-60, 40]], hour: 16.3, n: 2, ev: [[.12, 'heli'], [.3, 'block'], [.5, 'side'], [.72, 'behind']], goal: 'Old Chowk. Mrs. Nair, third bench', L: [['w4', 'I was nine. They told us to bring one bag each. I brought the cat.', { name: 'Mrs. Nair', mood: 'sad' }], ['vetri', 'Tonight a lamp will bring you in. A real one.'], ['w4', 'I am thirty-nine, boy. My knees are SEVENTY. …What time?', { name: 'Mrs. Nair', mood: 'sly' }]] },
  { id: 'm3', at: [262, -36], nm: 'Raja', via: [[75, -141]], hour: 17.2, n: 3, ev: [[.08, 'side'], [.2, 'heli'], [.34, 'block'], [.5, 'side'], [.64, 'block'], [.8, 'side']], goal: 'Hotel Row. Raja, with the sweets', L: [['m3', 'My father sold laddoos under that banyan. He never sold one here that he liked as much.', { name: 'Raja', mood: 'sad' }], ['vetri', 'Can you steer a boat?'], ['m3', 'I can steer a SHOP. How different can it be?', { name: 'Raja', mood: 'happy' }]] },
];
mission({
  id: 'i6', main: 1, scoped: 1, title: 'The Boat Is Late', sub: 'Thirty years late, and coming tonight', pay: 3500, rep: 96, music: 'chase', endText: 'FOURTEEN BOATS!', load: ['joseph', 'selvi', 'biju'],
  giver: () => ({ x: -60, z: 712, name: 'Island Jetty', icon: 'J' }),
  stages: [
    {
      at: { x: -60, z: 715, yaw: PI, hour: 14.2, rain: 0, bike: [-56, 738, PI] }, music: 'tender', quiet: 1, run: async m => {
        night(m, 14.2);
        hush(m);
        const a = thomas(m, -59, 708, 0, YT(-59, 708));
        await meet(m, a, [
          ['thomas', 'Tonight the Purnima loads. Tomorrow there is nothing left to find.', { do: 'talk1', mood: 'worry' }],
          ['vetri', 'Kamala needs witnesses. People who lived here.'],
          ['thomas', 'Forty families. All of them over there, a mile away, with a view of the place they are not allowed to talk about.', { mood: 'sad' }],
          ['vetri', 'Forty-one letters. Forty-one addresses.', { mood: 'happy' }],
          ['thomas', 'They will not come, boy. Why would they come?'],
          ['vetri', 'Because somebody put the light on.', { mood: 'calm' }],
        ]);
        await fade(1, .4);
        G.hour = 15.2;
        bikeAt(-120, 358, PI);
        P().put(-122, 358, PI);
        G.cam.snap(PI);
        await fade(0, .5);
        toast('Harbour Town. The ferry men asked no questions', 'gold', 3);
      },
    },
    ...FOLK.map((f, i) => ({
      at: () => { const n = i ? nearest(...FOLK[i - 1].at, e => e.type !== 'lane') : { x: -120, z: 358, dx: 0, dz: -1 }; return { x: n.x, z: n.z, yaw: Math.atan2(n.dx, n.dz), hour: f.hour, rain: 0, ride: 1 }; }, music: 'chase', run: async m => {
        night(m, f.hour);
        quiet(m, .35);
        await wait(m);
        const rd = nearest(...f.at, e => e.type !== 'lane');
        await getaway(m, { to: [rd.x, rd.z], r: 9, via: f.via, n: f.n, max: 3 + i, top: .82 + i * .02, events: f.ev, goal: f.goal, caught: 'They would like this to stay a quiet Tuesday', seal: ['ONE!', 'TWO!', 'THREE!'][i], safe: 'They lost you in the traffic', chat: i ? null : [[1, 0], ['biju', 'Boss! Black cars at the jetty! They are reading everybody’s post!', {}], [.3, 0], ['vetri', 'Then we will be faster than the post.', { auto: true }]] });
        await m.off();
        const p = P(), a = npc(m, f.id, [p.x + sin(p.yaw) * 3, p.z + cos(p.yaw) * 3], p.yaw + PI, f.nm);
        m.goal(`Tell ${f.nm} about the light`);
        await m.at(a.x, a.z, `Talk to ${f.nm}`, { r: 2.4 });
        await m.scene(async () => { a.face(p, true); cine.two(p, a, {}); await m.lines(f.L); });
        a.play('happy');
      },
    })),
    {
      at: () => { const n = nearest(262, -36, e => e.type !== 'lane'); return { x: n.x, z: n.z, yaw: Math.atan2(n.dx, n.dz), hour: 18.3, rain: 0, ride: 1 }; }, music: 'chase', run: async m => {
        night(m, 18.3);
        quiet(m, .3);
        await wait(m);
        const T = m.timer(88 + m.fails * 12, 'The tide');
        m.chat([[1, 0], ['selvi', 'We are casting off! If you want to be in front of this, be at the ferry pier NOW!', {}]]);
        await getaway(m, { to: [-120, 356], r: 8, via: [[199, 60]], n: 3, max: 5, top: .86, events: [[.1, 'side'], [.24, 'block'], [.4, 'side'], [.55, 'heli'], [.7, 'block'], [.84, 'side']], goal: 'The tide will not wait. Back to the Ferry Jetty!', caught: 'The boats left without their light', seal: 'CAST OFF!', safe: 'Fourteen engines start at once' });
        T.stop();
        await m.off();
        await m.scene(async () => {
          const B = [[-60, 420], [-40, 440], [-150, 455], [-180, 430], [-20, 415], [-90, 470], [-200, 465]].map(([x, z], i) => { const c = m.car('boat', x, z, .2 - i * .06, [0x1d6fa5, 0xd2342a, 0xf2c14e, 0x2f9e5b][i % 4], { noEnter: 1, phys: 1 }); c.y = .2; return c; });
          const u = m.tick(dt => { for (const c of B) { c.gas = .5; c.mods.top = .5; c.turn = 0; c.step(dt); } });
          shoot([-128, 7, 392], [-90, 2, 450], 52, [-126, 6, 398], null, 46, 8);
          await m.sleep(1.4);
          await m.lines([['selvi', 'Fourteen boats! FOURTEEN! For a place that is not on the map!', { kind: 'shout' }], ['vetri', 'The boat is thirty years late. So we brought some extra.', { mood: 'happy' }]]);
          u();
        });
        G.lockHour = false;
      },
    },
  ],
  then() { bikeAt(-120, 358, PI); message('thomas', 'I can see lamps on the water. I stopped counting at nine because of something in my eye. Come back to the tower. They will need somebody to steer them in.'); },
});

// =====================================================================  7. NO MOON
mission({
  id: 'i7', main: 1, scoped: 1, title: 'No Moon', sub: 'Eleven boats, one lamp, and some people who like it dark', pay: 3800, rep: 98, music: 'tense', endText: 'HOME!', load: ['joseph', 'selvi'],
  giver: () => ({ x: isle.foot[0], z: isle.foot[1] - 3, name: 'The Lighthouse', icon: 'L' }),
  stages: [
    {
      at: () => ({ x: isle.foot[0], z: isle.foot[1] - 3, yaw: 0, hour: 23.4, rain: 0, bike: [70, 957, 0] }), music: 'tense', quiet: 1, run: async m => {
        night(m, 23.4);
        hush(m);
        const [x, z] = isle.foot, a = thomas(m, x - 1.6, z - .6, PI - .4);
        await meet(m, a, [['thomas', 'They cannot see the rocks. I can hear them out there, trying not to shout.', { do: 'talk1', mood: 'worry' }], ['vetri', 'You steer the lamp. I will…'], ['thomas', 'My eyes are thirty years out of practice. You do it. Hold it on a boat and the boat can move. Take it off, and the sea is black again.', { mood: 'calm' }], ['vetri', 'And the launches?'], ['thomas', 'They have not looked at a light in thirty years either. Put it in their FACES.', { mood: 'angry' }]]);
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: ILIGHT.x, z: ILIGHT.z - 3, y: TOP(), yaw: 1.9, hour: 23.8, rain: 0 }), music: 'tense', quiet: 1, run: async m => {
        night(m, 23.8);
        hush(m);
        fade(0, .4);
        m.chat([[3, 0], ['selvi', 'I see it! I see the rocks! Oh, there are a LOT of rocks!', {}], [16, 0], ['thomas', 'More coming from the north! Do not leave anybody sitting in the dark!', {}], [18, 0], ['selvi', 'Somebody is behind us! Somebody with no lamps!', {}]]);
        await keeper(m, { friends: [{ a: 2.0, t: 1 }, { a: 1.5, t: 7 }, { a: 2.5, t: 16 }, { a: 1.2, t: 24 }, { a: 1.9, t: 33 }, { a: 2.7, t: 41 }, { a: 1.5, t: 50 }, { a: 2.2, t: 58 }], foes: [{ a: 2.8, t: 27 }, { a: 1.1, t: 38 }, { a: 2.4, t: 47 }, { a: 1.7, t: 56 }, { a: 2.9, t: 64 }], need: 6, lose: 2 });
        word('EVERYBODY IN!', undefined, 0, 0, '#43c06d', 2.4);
        S.win();
        await m.sleep(1.2);
      },
    },
    {
      at: () => { const { x, z } = ILIGHT, a = isle.a1 + 3; return { x: x + sin(a) * 3, z: z + cos(a) * 3, y: TOP(), yaw: a, hour: .2, rain: 0 }; }, music: 'chase', quiet: 1, run: async m => {
        night(m, .2);
        hush(m);
        const { x, z } = ILIGHT, y = TOP();
        P().put(x + sin(-2.2) * 3, z + cos(-2.2) * 3, -2.2, y);
        G.cam.snap(-2.2);
        await m.scene(async () => { cine.near(P(), 14, 1.6, 1.62, { fov: 30 }); await m.lines([['thomas', 'The ship! She is starting her engines! They are loading the last of it NOW!', { kind: 'phone', mood: 'shock' }], ['vetri', 'How far is the Night Dock?'], ['thomas', 'By road? Too far.', { kind: 'phone' }], ['vetri', 'I was not thinking of the road.', { mood: 'happy' }]]); });
        m.goal('Run off the edge, and open the kite');
        toast('Jump, then {a} again in the air', '', 5);
        P().kiteOk = true;
        await m.until(() => P().mode === 'glide' || P().y < y - 5);
        if (P().mode !== 'glide') { P().y = y + 2; P().startGlide({ yaw: -2.0, v: 14 }); }
        P().stay = true;
        m.un.push(() => { P().stay = false; });
        const H = heli(m, { up: 15, r: 5, full: () => { G.cam.add(.7); if (P().gl) { P().gl.vy = -6; P().gl.v += 3; } word('WHUMP!', undefined, 0, 0, '#8fd6ea', 1.4); } });
        try { await rings(m, [[62, 964, y - 1], [22, 934, y - 3], [-22, 936, y - 1], [-66, 950, y - 4], [-108, 942, y - 10], [-146, 922, y - 18], [-176, 906, y - 27]].map(([X, Z, Y], i) => ({ x: X, z: Z, y: Y, r: 8 - i * .1, up: 6 })), { land: 100, why: 'You came down in the trees', goal: (i, n) => `Glide to the Night Dock. Ring ${i + 1} of ${n}` }); } finally { H.stop(); }
        m.goal('Land on the quay');
        await m.until((dt, q) => P().mode !== 'glide' || q > 16);
        toast('Fourteen boats across the harbour mouth. The Purnima is not going anywhere', 'gold', 4);
        G.lockHour = false;
      },
    },
  ],
  then() { bikeAt(-168, 878, 1); if (land(P().x, P().z) < .4) P().put(-176, 892, 1); message('selvi', 'My grandmother’s house has no roof but it has a DOOR. I knocked. I do not know why I knocked.'); },
});

// =====================================================================  8. MOONSET
// once round the island, well off the beach, and outside the ship
const RING = Array.from({ length: 24 }, (_, i) => { const a = (150 - i * 15) * PI / 180; let r = 150; for (let d = 100; d < 270; d += 3) if (land(-60 + sin(a) * d, 870 + cos(a) * d) > -1.5) r = d; const deg = ((150 - i * 15) % 360 + 360) % 360; r = Math.max(r + 30, deg > 238 && deg < 312 ? 246 : 0); return [-60 + sin(a) * r, 870 + cos(a) * r]; });
mission({
  id: 'i8', main: 1, scoped: 1, title: 'Moonset', sub: 'One launch, one paybook, one name', pay: 4500, rep: 110, music: 'chase', endText: 'CHAPTER FOUR COMPLETE', load: ['joseph', 'kamala', 'selvi', 'raman', 'rosy'],
  giver: () => ({ x: -176, z: 893, name: 'The Night Dock', icon: '!' }),
  stages: [
    {
      at: { x: -178, z: 893, yaw: -PI / 2, hour: 3.4, rain: 0, bike: [-168, 880, 1] }, quiet: 1, run: async m => {
        night(m, 3.4);
        hush(m);
        const a = npc(m, 'kamala', [-182, 893], PI / 2, 'Inspector Kamala');
        await meet(m, a, [['kamala', 'Two hundred tonnes of old paper, eleven men, and one captain who says he thought it was a cruise.', { do: 'hips', mood: 'happy' }], ['vetri', 'And the paybook?'], ['kamala', 'Gone. The paymaster took it. He went out of the kitchen window with a bag and a sandwich.', { mood: 'angry' }], [() => { S.horn(-150, 860, 'truck'); }], ['vetri', 'Would that be him? In the jeep? Eating?', { mood: 'shock' }]]);
      },
    },
    {
      at: { x: -168, z: 880, yaw: .4, ride: 1, hour: 3.6, rain: 0 }, quiet: 1, run: async m => {
        night(m, 3.6);
        hush(m);
        await wait(m);
        m.chat([[4, 0], ['kamala', 'He pays everybody, Vetri. If we have that book we have the name.', {}]]);
        await chaseDown(m, { via: [[-176, 884], [-60, 842], [46, 788], [-60, 734], [-176, 884], [-40, 1026], [70, 958], [46, 788], [-60, 734], [-176, 884]], loop: 1, type: 'rally', color: 0x5c1a1b, drop: 'fish', lead: 44, lvl: Math.max(.15, .6 - m.fails * .14), slips: 2, goal: 'The paymaster! Run him down', safe: 'His jeep is finished. HE is not. He is running for a boat!', lost: 'He finished the sandwich and got away' });
      },
    },
    {
      at: { x: -60, z: 690, yaw: PI, hour: 4.2, rain: .3 }, quiet: 1, run: async m => {
        night(m, 4.2, .3);
        hush(m);
        await fade(1, .25);
        const b = aboard(m, -40, 640, PI / 2, { color: 0xf2c14e, end: [-60, 690, 0] });
        fade(0, .35);
        m.chat([[2, 0], ['selvi', 'That is MY boat! Bring it back with the same number of sides!', {}], [10, 0], ['thomas', 'I have him in the light! Follow the light, boy!', {}]]);
        isle.hand = 1;
        const u = m.tick(dt => { const g = G.blips?.[0]; if (!g) return; const a = Math.atan2(g.x - ILIGHT.x, g.z - ILIGHT.z); isle.beam += Math.atan2(sin(a - isle.beam), cos(a - isle.beam)) * Math.min(1, dt * 2.5); isle.reach = hyp(g.x - ILIGHT.x, g.z - ILIGHT.z); });
        try { m.st.c = await seaHunt(m, RING, { at: [14, 658], i: 0, goal: 'He has a boat! So do you' }); } finally { u(); isle.hand = 0; isle.reach = 0; }
        const c = m.st.c;
        await m.scene(async () => {
          const u2 = m.tick(dt => { for (const q of [c, b]) { q.gas = 0; q.turn = 0; q.brake = .3; q.step(dt); } });
          shoot([c.x + 7, 3.6, c.z + 7], [c.x, 1.4, c.z], 42, [c.x + 5.4, 2.8, c.z + 5.4]);
          await m.sleep(.8);
          await m.lines([['m5', 'All right! ALL RIGHT! Take the book! It is just NUMBERS!', { name: 'The paymaster', kind: 'shout' }], ['vetri', 'It has been a long night. I like numbers.', { mood: 'happy' }]]);
          u2();
        });
        await fade(1, .3);
      },
    },
    {
      at: { x: -60, z: 690, yaw: 0, hour: 5.8, rain: 0 }, music: 'tender', quiet: 1, run: async m => {
        night(m, 5.8);
        hush(m);
        if (P().car) ashore(m, P().car, [-60, 690, 0]);
        P().put(-60, 690, 0);
        const k = m.actor('kamala', -58.6, 692, PI, { y: YT(-59, 692) });
        fade(0, .5);
        await letter(m, ['Guards, island: ₹9,000.', 'Ship, no questions: ₹40,000.', 'For the light (to stay out): *thirty years, paid in full*.', 'By order of *V. P.*, to be collected from: *Roof. Two-floor building. Old Chowk side. Mind the ladder.*'], { head: 'Paybook', sign: 'page 360 of 360' });
        await m.scene(async () => {
          cine.two(P(), k, { d: 2.7 });
          await m.lines([['kamala', 'V. P. I will have every roof in Old Chowk searched by lunch.', { mood: 'angry' }], [() => cine.near(P(), 10, 1.2, 1.62, { fov: 24 })], ['vetri', 'You will not need to.', { mood: 'sad' }], ['vetri', 'Third floor of a two-floor building. The view is good and the rent is an argument.', { mood: 'sad' }], ['kamala', 'You know him?'], ['vetri', 'I carry his medicine up that ladder every night. He always asks me about the lighthouse.', { mood: 'shock' }]]);
        });
      },
    },
    {
      at: { x: -60, z: 690, yaw: 0, hour: 7, rain: 0 }, music: 'tender', quiet: 1, run: async m => {
        night(m, 7);
        hush(m);
        await fade(1, .4);
        for (const a of [...m.actors]) m.drop(a);
        const y = YT(-60, 688), a = thomas(m, -61, 690, PI / 2, y), j = m.actor('joseph', -58.6, 690, -PI / 2, { y }), F = people(m, [['selvi', 40, 794, 0, 'happy'], ['w4', 43, 797, 1, 'look'], ['m3', 45, 792, 3, 'wave'], ['m6', 37, 791, 2, 'talk1'], ['w3', 42, 789, 1, 'happy']]);
        await m.page(async () => {
          fade(0, .3);
          shoot([30, 10, 776], [42, 3, 795], 46, [32, 8, 779]);
          await m.panel(1.5, 2.5, 58, 46, 'By breakfast there was smoke from nine chimneys. By lunch there was an argument about a wall.', 6);
          cine.set({ p: [-56, y + 1.9, 685], at: [-60, y + 1.35, 690], fov: 40 }, { p: [-56.6, y + 1.8, 686], at: [-60, y + 1.35, 690], fov: 34 }, 7);
          a.play('talk2');
          await m.panel(61, 2.5, 37.5, 46, '“You got old.”', 3.5);
          j.play('happy');
          cine.set({ p: [-63.4, y + 1.8, 686], at: [-59.6, y + 1.4, 690], fov: 38 }, { p: [-63, y + 1.7, 686.6], at: [-59.6, y + 1.4, 690], fov: 33 }, 7);
          await m.panel(1.5, 50.5, 37.5, 47, '“You got FAT.” They did not let go of each other for eleven minutes. I timed it.', 6, { cy: 1 });
          G.hour = 19.6;
          shoot([-170, 40, 300], [ILIGHT.x, 34, ILIGHT.z], 40, [-160, 36, 320]);
          await m.panel(40.5, 50.5, 58, 47, 'And on a roof in Harbour Town, an old man with a very good view counted two lamps, where for thirty years there had been one.', 8, { cy: 1 });
        });
        for (const q of F) m.drop(q);
        G.lockHour = false;
      },
    },
  ],
  then() { G.s.ch4 = 1; bikeAt(-56, 738, PI); openWorld(); message('rosy', 'Mr. Pillai rang. He has never rung in his life. He says cancel the medicine. He says to tell you: *well done*. Vetri, why is my hand shaking?'); toast('The island has people in it again. Go and see', 'gold', 7); },
});
