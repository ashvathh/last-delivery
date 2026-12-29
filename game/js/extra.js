// More of Chapters 2 and 3: extra escapes inside the missions, and four new missions between them.
import { G, on, emit, sleep, rr, pick } from './state.js';
import { MISSIONS, mission, cine, message, guardBrain } from './story.js';
import { live } from './marks.js';
import { hud, toast, word, shout, fade, markers } from './hud.js';
import { S, play } from './sfx.js';
import { ground, land, push } from './phys.js';
import { Y0, bridgeY } from './town.js';
import { METRO, PEAK, nearest, route } from './map.js';
import { life } from './life.js';
import { clamp, damp, lerp, wrap } from './people.js';
import { carry, handOver, ride, tail, crank } from './lib.js';
import { stand, bikeAt, faceCam, kerb } from './ch1.js';
import { rider, wheels, zg, KM } from './ch2.js';
import { fog, pillion, onBike, wait } from './ch3.js';
import { npc, meet, free } from './tales.js';
import { ONE, HUB } from './naya.js';
import { P, pathOf, bagMesh, people, pathCar, rings, mash, falling, quake, night, sirenLights, quiet, letter } from './kit.js';
import { openWorld } from './realm.js';
import { getaway, hunted, outrun, heli, along } from './thrill.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
const YL = (x, z) => land(x, z), YT = (x, z) => ground(x, z, 200, .3);
const NAVY = 0x22304f, BLACK = 0x1c1c24, PURPLE = 0x6a1b9a;
const heads = a => ({ head: v => a.head(v) });
const insert = (id, at, stage) => MISSIONS[id].stages.splice(at, 0, stage);

// somebody drives up, says one thing, and means it
async function pullUp(m, L, o = {}) {
  const p = P(), yaw = p.yaw, s = o.side ?? 1, x = p.x - sin(yaw) * 11 + cos(yaw) * 3.2 * s, z = p.z - cos(yaw) * 11 - sin(yaw) * 3.2 * s;
  const n = nearest(x, z, e => e.type !== 'lane'), c = m.car(o.type || 'suv', n ? n.x : x, n ? n.z : z, yaw, o.color ?? BLACK, { noEnter: 1, lit: 1 });
  c.y = Math.max(bridgeY(c.x, c.z), land(c.x, c.z));
  S.skid();
  S.horn(c.x, c.z, 'truck');
  await m.scene(async () => {
    const h = { x: c.x, y: c.y, z: c.z };
    cine.set({ p: [p.x + sin(yaw) * 3 - cos(yaw) * 2.4 * s, p.y + 1.9, p.z + cos(yaw) * 3 + sin(yaw) * 2.4 * s], at: [h.x, h.y + 1, h.z], fov: 46 }, { p: [p.x + sin(yaw) * 2.2 - cos(yaw) * 2 * s, p.y + 1.8, p.z + cos(yaw) * 2.2 + sin(yaw) * 2 * s], at: [h.x, h.y + 1, h.z], fov: 38 }, 4);
    await m.sleep(.5);
    await m.lines(L);
  });
  const at = [c.x, c.z, c.yaw, 0];
  m.dropCar(c);
  return at;
}

// ---------------------------------------------------------------------  n1: the kites on the fence are not private
{
  const [kx, kz, kyaw] = KM.at(-1);
  insert('n1', 5, {
    at: () => { const n = nearest(kx + sin(kyaw) * 6, kz + cos(kyaw) * 6, e => e.type !== 'lane'); return { x: n.x, z: n.z, yaw: Math.atan2(n.dx, n.dz), ride: 1, hour: 10.9, rain: 0 }; },
    music: 'chase', run: async m => {
      night(m, 10.9);
      if (P().car !== G.bike) await wait(m);
      const at = await pullUp(m, [['guard', 'You. Yellow jacket. Who told you to read the fence?', { name: 'Blue Crescent', kind: 'phone' }], ['vetri', 'It is a public fence.'], ['guard', 'Nothing here is public.', { name: 'Blue Crescent', kind: 'phone' }]]);
      await getaway(m, { to: live.gaon, r: 10, n: 1, max: 3, top: .78, at: [at], events: [[.28, 'side'], [.55, 'block'], [.72, 'side']], heli: false, goal: 'Lose them! Into Old Gaon, to the big tree', seal: 'TOO NARROW!', safe: 'Old Gaon’s lanes are older than cars. They gave up', chat: [[3, 0], ['vetri', 'One day on this side of the bridge. One!', { kind: 'think' }]] });
    },
  });
}

// ---------------------------------------------------------------------  n2: everybody in the city can see this order
insert('n2', 3, {
  at: { x: -1018, z: 34, yaw: PI, hour: 12.8, rain: 0 }, music: 'chase', run: async m => {
    night(m, 12.8);
    rider(m);
    if (!P().car || P().car === G.bike) {
      if (P().car) P().leave(true);
      const c = wheels(m, P().x, P().z, PI);
      P().enter(c, true);
      G.cam.snap(PI);
    }
    m.st2 ||= [5, 5, 5, 4];
    await m.phone('zoya', [['zoya', 'Flash order! One tiffin, triple stars. There is a small catch.', { mood: 'sly' }], ['vetri', 'How small?'], ['zoya', 'Every rider in the city can see it on the map. Whoever ARRIVES with it gets paid.', { mood: 'happy' }]]);
    await getaway(m, { to: [-668, -160], type: 'escoot', color: PURPLE, n: 2, max: 5, top: .86, drone: 1, events: [[.12, 'side'], [.24, 'heli'], [.42, 'side'], [.6, 'behind'], [.74, 'side']], goal: 'Flash order! Get the tiffin to the Mall', caught: 'They have the tiffin', seal: 'DING!', safe: 'Delivered. Seven riders are writing sad reviews', chat: [[4, 0], ['zoya', 'They will not hurt you. They only want the rice!', {}], [5, 0], ['vetri', 'That is what the drone said too!', { auto: true }]] });
    m.bonus += 150;
    toast('Triple stars! +₹150', 'gold');
  },
});

// ---------------------------------------------------------------------  n3: out from under the light
insert('n3', 6, {
  at: () => ({ x: ONE.x + 120, z: ONE.z + 27, yaw: PI / 2, hour: 23.7, rain: 0, bike: [ONE.x + 123, ONE.z + 28, PI / 2] }), music: 'chase', quiet: 1, run: async m => {
    night(m, 23.7);
    quiet(m, .3);
    if (P().car !== G.bike) await wait(m);
    const [zx, zz] = zg();
    await getaway(m, { to: [-668, zz], via: [[-780, -160], [-668, 0]], n: 2, max: 4, top: .82, events: [[.05, 'heli'], [.22, 'side'], [.38, 'block'], [.55, 'side'], [.7, 'block'], [.84, 'side']], goal: 'Get to Zoya’s garage. Stay out of the light!', turn: 'Keep going!', seal: 'SHUTTER DOWN!', safe: 'The light swept past. Then it went home', chat: [[2.5, 0], ['zoya', 'Vetri, why is there a HELICOPTER on my street?', {}], [.4, 0], ['vetri', 'I looked at a cupboard!', { auto: true }], [5, 0], ['zoya', 'Garage shutter is open. You have until I lose my nerve.', {}]] });
    await m.off();
    const z = npc(m, 'zoya', [zx + 1, zz + 1.4], -1.2, 'Zoya');
    await meet(m, z, [['zoya', 'I saw a man fly off a building. I assume that was the plan.', { do: 'hips', mood: 'sly' }], ['vetri', 'He is alive, Zoya. My father is alive.', { mood: 'happy' }], ['zoya', '…Okay. Okay! Minus one star for making me cry in a garage.', { mood: 'sad' }]]);
    G.lockHour = false;
  },
});

// ---------------------------------------------------------------------  n4: no ticket
insert('n4', 2, {
  at: () => ({ x: METRO.x + 12.4, z: 276, yaw: PI / 2, hour: 23.5, rain: .3 }), music: 'chase', quiet: 1, run: async m => {
    night(m, 23.5, .3);
    m.noBike = 1;
    const g = m.actor('guard', P().x - 9, P().z + 1, PI / 2);
    await m.scene(async () => {
      cine.near(g, 8, 2.2, 1.6, { fov: 34 });
      await m.lines([['guard', 'Forty years on the railways. NOBODY rides my roof.', { name: 'Ticket Inspector', actor: g, kind: 'shout', mood: 'angry' }], [() => cine.near(P(), 10, 1.5, 1.62, { fov: 30 })], ['vetri', 'I would like to buy a ticket.', { mood: 'worry' }]]);
    });
    m.drop(g);
    await hunted(m, { to: [-780, 222], n: 2, d: 10, r: 3, events: [[.25, 1], [.5, 1], [.72, 2]], goal: 'Run! Lose the inspectors in the streets', yell: ['TICKET!', 'Fine! Double fine!', 'Stop that roof!', 'Whistle! Blow the WHISTLE!'], caught: 'Fined. Twice', seal: 'PHEW!', safe: 'They stopped to argue about whose fault it was' });
  },
});

// ---------------------------------------------------------------------  n5: the Hub would like its paper back
insert('n5', 3, {
  at: () => ({ x: live.hub.door[0] + 6, z: live.hub.door[1] + 9, yaw: PI / 2, ride: 1, hour: 21.2, rain: 0 }), music: 'chase', quiet: 1, run: async m => {
    night(m, 21.2);
    quiet(m, .3);
    onBike(m, live.hub.door[0] + 6, live.hub.door[1] + 9, PI / 2);
    await getaway(m, { to: [-776, -118], via: [[-1018, 60], [-900, -160]], type: 'escoot', color: PURPLE, n: 2, max: 5, top: .88, drone: 1, events: [[.06, 'heli'], [.2, 'side'], [.36, 'side'], [.5, 'block'], [.66, 'side'], [.8, 'behind']], goal: 'After that lorry! Shake off Hub security', turn: 'It went this way!', caught: 'Hub security would like you to rate your arrest', seal: 'LOST THEM!', safe: 'Under the flyover, the drone lost its signal', chat: [[3, 0], ['zoya', 'The Hub has sent EVERYONE. Even accounts!', {}], [6, 0], ['zoya', 'The drone hates bridges. And trees. And honestly, its job.', {}]] });
    G.lockHour = false;
  },
});

// ---------------------------------------------------------------------  n7: two on a scooter
insert('n7', 5, {
  at: () => ({ x: -662, z: 222, yaw: PI, ride: 1, hour: 18.6, rain: 0 }), music: 'chase', quiet: 1, run: async m => {
    night(m, 18.6);
    quiet(m, .35);
    onBike(m, -662, 222, PI);
    m.noBike = 1;
    const a = pillion(m);
    await pullUp(m, [['guard', 'The old watchman! He is ALIVE! Get him!', { name: 'Blue Crescent', kind: 'shout' }], ['raman', 'You kept my scooter.', { mood: 'happy' }], ['vetri', 'Appa. Later. HOLD ON.', { mood: 'shock' }]]);
    await getaway(m, { to: [-724, -120], via: [[-980, 150], [-1018, -60], [-780, -160]], n: 2, max: 5, top: .84, events: [[.06, 'heli'], [.15, 'side'], [.27, 'block'], [.4, 'side'], [.52, 'behind'], [.62, 'block'], [.74, 'side'], [.86, 'block']], goal: 'Get your father to Inspector Kamala’s cordon!', turn: 'Kamala is closing the roads behind you!', caught: 'They have your father. Again', seal: 'SIRENS!', safe: 'Kamala’s jeeps closed the road behind you', chat: [[2, 0], ['raman', 'You brake too late. You always braked too late.', { mood: 'worry' }], [3.5, 0], ['vetri', 'You have been dead for THREE YEARS!', { auto: true, mood: 'angry' }], [.4, 0], ['raman', 'I was still worried about the braking.', { mood: 'calm' }], [7, 0], ['kamala', 'Vetri, bring him to the flyover. I have nine jeeps and a very bad mood.', {}]] });
    m.drop(a);
  },
});

// ---------------------------------------------------------------------  h1: headlights in the fog
{
  const half = () => { const L = pathOf([[-1088, -585], [-874, -768]]); let s = 0; for (let i = 1; i < L.length; i++) s += hyp(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); const q = along(L, s * .52); return [q.x, q.z]; };
  insert('h1', 2, {
    at: { x: -1086, z: -588, yaw: PI * .8, ride: 1, hour: 6.9, rain: 0 }, music: 'chase', run: async m => {
      night(m, 6.9);
      fog(m, .9);
      quiet(m, 0);
      onBike(m, -1086, -588, PI * .8);
      m.noBike = 1;
      let a = m.actors.find(q => q.id === 'raman' && !q.dead);
      if (!a) a = pillion(m);
      a.car = G.bike;
      const r = ride(m, 'Appa’s nerves', .5);
      await getaway(m, { to: half(), n: 2, type: 'rally', color: 0x23232b, max: 3, top: .78, heli: false, events: [[.3, 'behind'], [.62, 'block']], goal: 'Two jeeps in the fog. Do not let them pass!', caught: 'They ran you off the road', seal: 'CRUNCH!', safe: 'The mountain coughed, and the jeeps stopped to look at it', chat: [[1, 0], ['raman', 'Those headlights have been behind us since the second bend.', { mood: 'worry' }], [.4, 0], ['vetri', 'How long have you been counting?', { auto: true }], [.3, 0], ['raman', 'Three years, kanna. It is a habit now.', { mood: 'sad' }]] });
      r.end();
    },
  });
}

// ---------------------------------------------------------------------  h4: bait
insert('h4', 3, {
  at: { x: -640, z: -1024, yaw: -PI / 2, ride: 1, hour: 18.5, rain: 0 }, music: 'chase', run: async m => {
    night(m, 18.6);
    quiet(m, 0);
    life.traffic = 0;
    m.noBike = 1;
    const t = npc(m, 'then', [-634, -1021], -PI / 2, 'Thenmozhi');
    if (P().car !== G.bike) onBike(m, -640, -1024, -PI / 2);
    await m.scene(async () => {
      cine.near(t, 10, 2, 1.6, { fov: 34 });
      await m.lines([['then', 'Headlights. Three pairs. Nobody visits me at night.', { mood: 'worry', actor: t }], [() => cine.near(P(), -10, 1.6, 1.62, { fov: 30 })], ['vetri', 'They are not here for you. Kaveri walked through their gate.'], ['then', 'She has a baby with her. They are half a kilometre from here!', { mood: 'shock', actor: t }], ['vetri', 'Then those jeeps should be looking at something else. I am very YELLOW.', { mood: 'sly' }]]);
    });
    await getaway(m, { to: [-872, -868], via: [[-853, -1041]], n: 3, type: 'rally', color: 0x23232b, max: 5, top: .82, heli: false, at: [[-662, -1022, -PI / 2 + PI, 0]], events: [[.14, 'behind'], [.3, 'block'], [.5, 'side'], [.64, 'block'], [.8, 'behind']], goal: 'Be the bait. Lead the jeeps away from the elephants', caught: 'They caught the bait', turn: 'They are still following. Good!', seal: 'BYE BYE!', safe: 'Three jeeps, one ditch. Kaveri is safe', chat: [[3, 0], ['then', 'It is working! They are ALL following you!', {}], [.3, 0], ['vetri', 'Yes! Wonderful! Hooray!', { auto: true, mood: 'shock' }], [7, 0], ['then', 'Kaveri is across. Now please do not die.', {}]] });
    m.drop(t);
  },
});

// ---------------------------------------------------------------------  h5: down the quick way
insert('h5', 3, {
  at: () => ({ x: PEAK.x + 9, z: PEAK.z - 4, y: YT(PEAK.x + 9, PEAK.z - 4), yaw: -.5, hour: 18.6, rain: .4 }), music: 'chase', quiet: 1, run: async m => {
    night(m, 18.7, .4);
    quiet(m, 0);
    m.noBike = 1;
    const ex = PEAK.x - 1, ez = PEAK.z + 10.2, G2 = [], Y = YT(ex, ez), edge = [ex, ez, Y]; // the steps come up on the west side; the south rim is all air
    for (const [i, [x, z]] of [[PEAK.x - 10.4, PEAK.z + 2], [PEAK.x - 10.6, PEAK.z - 1], [PEAK.x - 9.6, PEAK.z - 4]].entries()) {
      const a = m.actor('guard', x, z, PI / 2, { y: YT(x, z) });
      a.n = i;
      G2.push(a);
    }
    shout(G2[0], 'He has the order! There!', 2.4);
    S.alert();
    m.goal('They came up the steps. Run for the edge, and jump!');
    m.mark('go', edge[0], edge[1], { y: edge[2], gps: false, color: '#d2342a', icon: '!' });
    let gr = 0;
    const u = m.tick(dt => {
      for (const a of G2) {
        const px = P().x, pz = P().z, zz = PEAK.z + (a.n === 2 ? -8.4 : 3.6), over = (a.x - PEAK.x) * (px - PEAK.x) < 0 && (a.n === 2 ? a.z < PEAK.z + 2 && pz < PEAK.z + 2 : a.z < zz + .4 || pz < zz); // round the temple, not through it
        a.go(over ? [[PEAK.x + Math.sign(a.x - PEAK.x) * 5, zz], [PEAK.x - Math.sign(a.x - PEAK.x) * 5.2, zz], [px, pz]].slice(Math.abs(a.z - zz) < 1.2 ? 1 : 0) : [[px, pz]], 4.9 - Math.min(1.6, m.fails * .4) + a.n * .12, { rush: 1 });
        if (Math.abs(a.y - P().y) < 1.8 && hyp(a.x - P().x, a.z - P().z) < 1.1) {
          gr += dt;
          if (gr > .5) m.fail('They have you, and the paper');
        }
      }
    });
    await m.until(() => hyp(P().x - edge[0], P().z - edge[1]) < 2.6 || P().mode === 'glide' || P().y < Y - 2);
    u();
    m.unmark('go');
    if (P().mode !== 'glide') {
      P().x = ex - 1;
      P().z = ez + 2;
      P().y = Y + 5;
      P().startGlide({ yaw: -.9, v: 14 });
      G.cam.snap(-.9);
    }
    P().stay = true;
    m.un.push(() => { P().stay = false; });
    word('UDAAAN!', undefined, 0, 0, '#ff7a6b', 2.2);
    S.whoosh(.4);
    const H = heli(m, { up: 16, r: 5, full: () => { G.cam.add(.8); S.whoosh(.5); if (P().gl) { P().gl.vy = -7; P().gl.v += 3; } word('WHUMP!', undefined, 0, 0, '#8fd6ea', 1.6); if (!m.st.wind) toast('The rotor wind pushed you down! Dodge the light', 'red', 2.4); m.st.wind = 1; } });
    m.chat([[1.5, 0], ['raman', 'Kanna. Why is there a helicopter at my temple?', {}], [.4, 0], ['vetri', 'I rang the bell!', { auto: true }], [5, 0], ['raman', 'Down the valley! The tea catches people. It caught me once.', {}]]);
    try {
      await rings(m, [[-952, -1100, 141], [-992, -1074, 133], [-1036, -1048, 125], [-1072, -1010, 117], [-1082, -960, 109], [-1064, -912, 102], [-1024, -884, 95], [-972, -874, 88]].map(([x, z, y], i) => ({ x, z, y, r: 8 - i * .15, up: 5 })), { land: 70, why: 'You came down among the wrong people', goal: (i, n) => `Dodge the helicopter! Ring ${i + 1} of ${n}` });
    } finally {
      H.stop();
    }
    m.goal('Land in the bazaar');
    await m.until((dt, t) => P().mode !== 'glide' || t > 16);
    toast('The helicopter does not like wires. Kurinji has a lot of wires', 'gold');
    G.lockHour = false;
  },
});

// =====================================================================  THE GHOST ROUND (between the tower and the metro)
const VAN = [[-668, 110], [-668, 0], [-668, -160], [-780, -160], [-900, -160], [-1018, -160]];
mission({
  id: 'n3b', main: 1, follows: 'n3', scoped: 1, title: 'The Ghost Round', sub: 'Who posts parcels to nobody?', pay: 1250, rep: 46, music: 'tense', endText: 'ONE BRICK!', load: ['zoya'],
  giver: () => ({ x: zg()[0], z: zg()[1], name: 'Zoya’s Garage', icon: 'Z' }),
  stages: [
    {
      at: () => ({ x: zg()[0] - 1, z: zg()[1] - 4, yaw: 0, hour: 21.4, rain: 0, bike: [zg()[0] - 5, zg()[1] - 6, PI] }), run: async m => {
        night(m, 21.4);
        const [x, z] = zg(), a = m.actor('zoya', x + 1.2, z + .4, -PI / 2);
        a.play('phone');
        await meet(m, a, [['zoya', 'I pulled the numbers. Forty parcels a night go to Crescent One. To flats that have no doors.', { do: 'talk1', mood: 'worry' }], ['vetri', 'Somebody is posting things to nobody.'], ['zoya', 'Every single night. Paid in advance. Marked “delivered, five stars”.', { mood: 'calm' }], [() => cine.near(a, 10, 1.6, 1.5, { fov: 30 })], ['vetri', 'Who gives five stars to an empty floor?'], ['zoya', 'I want to see inside ONE parcel. The ghost van leaves in two minutes. No number on the side. It does not stop at lights.', { do: 'hips', mood: 'sly' }], ['vetri', 'So we follow it. Quietly.'], ['zoya', 'You follow it. I am emotional support.', { mood: 'happy' }]]);
      },
    },
    {
      at: { x: -664, z: 176, yaw: PI, ride: 1, hour: 21.7, rain: 0 }, music: 'tense', run: async m => {
        night(m, 21.7);
        quiet(m, .4);
        onBike(m, -664, 176, PI);
        m.noBike = 1;
        const pts = pathOf(VAN), c = pathCar(m, 'van', pts, { speed: 10.5 + Math.min(2.5, 3 - m.fails), v: 6, color: 0x3a3f55 });
        S.horn(c.x, c.z, 'auto');
        m.goal('Follow the ghost van. Not too close');
        m.chat([[3, 0], ['zoya', 'Stay back. If he sees you he will just drive home and have dinner.', {}], [9, 0], ['zoya', 'What do you think is in them? I think it is money. No. Snakes.', {}], [.4, 0], ['vetri', 'Why would anybody post snakes?', { auto: true }], [.4, 0], ['zoya', 'Why would anybody post ANYTHING to a floor that is not there?', {}]]);
        await tail(m, c, { near: 16, far: 78, done: () => hyp(c.x + 1018, c.z + 160) < 26 || c.gone });
        c.hold = 1;
        m.st.van = [c.x, c.z];
      },
    },
    {
      at: () => ({ x: -996, z: -156, yaw: -PI / 2, hour: 22, rain: 0, bike: [-990, -158, PI / 2] }), music: 'stealth', run: async m => {
        night(m, 22);
        quiet(m, .1);
        m.noBike = 1;
        const vx = -1024, vz = -160;
        let van = m.cars.find(c => c.type === 'van' && !c.gone);
        if (van) m.dropCar(van);
        van = m.car('van', vx, vz, PI / 2, 0x3a3f55, { noEnter: 1, lit: 1 });
        van.y = Y0;
        await m.off();
        const w = [[-1032, -154], [-1016, -168]].map(([x, z], i) => {
          const q = free(x, z), a = m.actor('guard', q.x, q.z, i ? 0 : PI, {});
          guardBrain(m, a, { path: i ? [[-1014, -168, 2.4], [-1036, -168, 2]] : [[-1036, -152, 2.2], [-1012, -152, 2.6]], range: 11, fov: 60 });
          return a;
        });
        m.goal('Take one parcel from the back of the van. Do not be seen');
        toast('{b} to sneak. Go when they turn away', '', 5);
        await m.at(vx - 3.6, vz, 'Take one parcel', { r: 1.5, color: '#d2342a' });
        carry(1);
        S.pick();
        for (const a of w) {
          a.brain = null;
          a.cone = null;
        }
        shout(w[0], 'Hey! That one is for flat 2901!', 2.4);
        await m.sleep(.7);
        shout(w[1], 'There IS no flat 2901!', 2.2);
        await m.sleep(.9);
        carry(null);
        w.forEach(a => m.drop(a));
      },
    },
    {
      at: () => ({ x: -1019, z: -160, yaw: PI / 2, hour: 22.1, rain: 0, bike: [-990, -158, PI / 2] }), music: 'chase', quiet: 1, run: async m => {
        night(m, 22.1);
        quiet(m, .1);
        m.noBike = 1;
        if (!m.cars.some(c => c.type === 'van')) m.car('van', -1024, -160, PI / 2, 0x3a3f55, { noEnter: 1, lit: 1 }).y = Y0;
        await hunted(m, { to: [-900, -96], n: 2, d: 9, r: 3, events: [[.28, 1], [.48, 1], [.78, 2]], goal: 'Run! Lose them in Food Street', yell: ['He took a parcel!', 'Nobody has EVER taken a parcel!', 'Is that allowed?!', 'STOP! Sign for it at least!'], caught: 'They took the parcel back. And your lunch', seal: 'PHEW!', safe: 'Lost in a crowd of people buying momos' });
      },
    },
    {
      at: { x: -898, z: -92, yaw: 0, hour: 22.3, rain: 0, bike: [-895, -90, 0] }, music: 'chase', run: async m => {
        night(m, 22.3);
        if (!P().car) bikeAt(P().x + 3, P().z + 2, 0);
        await letter(m, ['One (1) floor tile, cracked.', '*Invoice:* cement, one ton. Flat 2901, Crescent One.', 'Delivered to: *Resident*. Rating: five stars.', 'Copy to: Neela Cooperative Bank, housing loans.'], { head: 'JhatPat · Proof of Delivery', sign: 'Order 88,214 of 88,300' });
        await m.scene(async () => {
          cine.near(P(), 12, 1.4, 1.62, { fov: 28 });
          await m.lines([['vetri', 'It is a tile. One broken tile.', { mood: 'worry' }], ['vetri', 'The parcels are not for anybody. They are PROOF. If a flat gets post, the bank thinks somebody lives there.', { mood: 'shock' }]]);
        });
        await wait(m);
        await getaway(m, { to: [-668, zg()[1]], via: [[-1018, 40], [-780, 150]], n: 2, max: 5, top: .83, drone: 1, events: [[.08, 'side'], [.18, 'heli'], [.32, 'block'], [.46, 'side'], [.6, 'block'], [.76, 'side']], goal: 'Get the parcel to Zoya’s garage', turn: 'Halfway!', seal: 'SHUTTER DOWN!', safe: 'Nobody saw which shutter closed', chat: [[2, 0], ['vetri', 'Zoya! It is a tile!', { auto: true }], [.3, 0], ['zoya', 'Worth how much?', {}], [.3, 0], ['vetri', 'Four hundred and twelve home loans!', { auto: true, mood: 'shock' }], [6, 0], ['zoya', '…I liked it better when it was snakes.', {}]] });
        await m.off();
        const [x, z] = zg(), a = npc(m, 'zoya', [x + 1, z + 1.4], -1.2, 'Zoya');
        await meet(m, a, [['zoya', 'So the bank lends money for flats that are not there. And we carry the lie up the stairs every night.', { do: 'talk1', mood: 'angry' }], ['vetri', 'Somewhere there is a real list. Which bricks went where, and who signed.'], ['zoya', 'The van driver talks to one man. Every Thursday, on the last metro. Front coach.', { mood: 'sly' }], ['vetri', 'I hope you are not about to say “sit on the roof”.'], ['zoya', 'I would NEVER. …It is quite a flat roof, though.', { mood: 'happy' }]]);
        G.lockHour = false;
      },
    },
  ],
  then() { message('zoya', 'Last metro. Thursday. Front coach. I looked it up: that coach is “reserved for maintenance” every Thursday. It has never once been maintained.'); },
});

// =====================================================================  PAPER TRAIL (four copies, four roads)
const COPY = [
  { to: () => { const k = kerb(173, -44); return [k.x, k.z]; }, who: 'meher', nm: 'Meher', at: () => [186, -50], hour: 9.6, lvl: .3, n: 1, ev: [[.3, 'side'], [.65, 'side']], via: [[-60, 40]], goal: 'Copy one: to Meher at Radio Neela', line: [['meher', 'It is four hundred pages long, Vetri.', { do: 'talk1', mood: 'shock' }], ['vetri', 'Can you read it on the radio?'], ['meher', 'Slowly. With feeling. By lunch the whole city will know the price of sand.', { mood: 'sly' }]] },
  { to: () => [384, 255], who: 'joseph', nm: 'Joseph Thatha', at: () => [live.light.door[0], live.light.door[1] - 3], hour: 12.5, lvl: .5, n: 2, ev: [[.15, 'heli'], [.3, 'side'], [.48, 'block'], [.7, 'side']], goal: 'Copy two: to Joseph at the lighthouse', line: [['joseph', 'I will put it with the old charts. Nobody has ever wanted to steal a chart.', { do: 'talk1', mood: 'happy' }], ['vetri', 'What if they come?'], ['joseph', 'There are two hundred and eleven steps, kanna. Let them come.', { mood: 'sly' }]] },
  { to: () => { const k = kerb(94, -138); return [k.x, k.z]; }, who: 'kamala', nm: 'Inspector Kamala', at: () => [94, -131], hour: 16, lvl: .72, n: 2, via: [[200, 90], [-60, -80]], ev: [[.08, 'heli'], [.18, 'side'], [.3, 'block'], [.45, 'side'], [.58, 'block'], [.72, 'side'], [.84, 'behind']], goal: 'Copy three: to Inspector Kamala. They know now', line: [['kamala', 'You were chased here by three cars and an aircraft.', { do: 'talk1', mood: 'shock' }], ['vetri', 'Is it enough evidence?'], ['kamala', 'The CHASING is enough evidence. The book is a bonus.', { mood: 'sly' }]] },
];
mission({
  id: 'n6b', main: 1, follows: 'n6', scoped: 1, title: 'Paper Trail', sub: 'Four copies. Four roads. One has to arrive', pay: 1900, rep: 64, music: 'chase', endText: 'READ ALL ABOUT IT!', load: ['rosy', 'meher', 'joseph', 'kamala'],
  giver: () => ({ x: live.udan.x, z: live.udan.z + 2, name: 'Udan Couriers', icon: 'U' }),
  stages: [
    {
      at: () => ({ x: live.udan.x + .4, z: live.udan.z + 1.6, yaw: PI, hour: 8.8, rain: 0, bike: [live.udan.x + 3.4, live.udan.z + 2, 2.6] }), music: 'tender', run: async m => {
        night(m, 8.8);
        const u = live.udan, r = m.actor('rosy', u.x + .4, u.z - 5, 0, {}), b = m.actor('biju', u.x - 2.4, u.z - .6, .7);
        b.play('sitthink');
        await meet(m, r, [['rosy', 'I was at the copy shop at five in the morning. The boy asked, “Aunty, what is all this?” I said, homework.', { do: 'talk1', mood: 'sly' }], ['vetri', 'How many copies?'], ['rosy', 'Four. In 1987 I sent one wedding invitation by post and it arrived in 1994. Now I send four of everything.', { mood: 'calm' }], [() => cine.near(b, 10, 1.7, 1.5, { fov: 32 })], ['biju', 'Boss, there is a black car at the end of the lane. It was there yesterday also. It is pretending to be a different car.', { mood: 'worry', actor: b }], [() => cine.near(r, -12, 1.6, 1.5, { fov: 30 })], ['rosy', 'Then they will chase the first copy, and learn. They will chase the second harder. Do you understand, kanna?', { mood: 'worry' }], ['vetri', 'By the fourth, I should be very fast.', { mood: 'happy' }]]);
        b.play('happy');
        carry(1);
        m.goal('Load the copies on Toofan');
        await m.at(u.x + 3.4, u.z + .8, 'Load the scooter', { r: 1.8 });
        carry(null);
        S.clunk();
        await wait(m);
      },
    },
    ...COPY.map((c, i) => ({
      at: () => { const [x, z] = i ? COPY[i - 1].to() : [-206, 101], n = nearest(x, z, e => e.type !== 'lane'); return { x: n.x, z: n.z, yaw: Math.atan2(n.dx, n.dz), ride: 1, hour: c.hour, rain: 0 }; }, music: 'chase', run: async m => {
        night(m, c.hour);
        if (P().car !== G.bike) await wait(m);
        await getaway(m, { to: c.to(), via: c.via, lvl: Math.max(.1, c.lvl - m.fails * .12), n: c.n, max: 2 + i * 1.5 | 0, top: .8 + i * .03, events: c.ev, goal: c.goal, caught: 'They have a copy. Good thing there are more', seal: 'DELIVERED!', safe: `${i + 1} of 4 delivered` });
        await m.off();
        const [ax, az] = c.at(), a = npc(m, c.who, [ax, az], 0, c.nm);
        m.goal(`Give it to ${c.nm}`);
        carry(1);
        await m.at(a.x + sin(a.yaw) * 1.4, a.z + cos(a.yaw) * 1.4, 'Hand it over', { r: 1.9 });
        await handOver(m, a);
        await meet(m, a, c.line);
        if (!i) m.chat([[2, 0], ['rosy', 'One gone. I can hear Meher clearing her throat already.', {}]]);
      },
    })),
    {
      at: () => { const k = kerb(94, -138); return { x: k.x, z: k.z, yaw: PI, ride: 1, hour: 18.4, rain: .3 }; }, music: 'chase', run: async m => {
        night(m, 18.4, .3);
        quiet(m, .5);
        if (P().car !== G.bike) await wait(m);
        await m.phone('rosy', [['rosy', 'Last copy. The night train to the capital leaves in five minutes. My cousin is the guard. He owes me for 1994.', {}], ['vetri', 'Which platform?'], ['rosy', 'The one with all the men in black standing on it.', { mood: 'worry' }]]);
        await getaway(m, { to: [18, -326], via: [[200, -186]], lvl: Math.max(.2, .8 - m.fails * .12), n: 2, max: 5, top: .86, time: 95, clock: 'Night train', events: [[.08, 'block'], [.22, 'heli'], [.34, 'side'], [.5, 'block'], [.68, 'side'], [.84, 'block']], goal: 'Copy four: onto the night train!', caught: 'The train left without it', seal: 'HOOOOT!', safe: 'The station square is full of families. Leave the scooter!' });
        await m.off();
        await hunted(m, { to: [-20, -341], n: 3, d: 10, r: 2.8, speed: 4.9, events: [[.4, 2]], goal: 'Through the crowd! Get it to the guard', yell: ['The book! He has the book!', 'Close the platform!', 'Excuse me, madam. MOVE, madam!'], caught: 'So close that you could smell the engine', seal: 'ALL ABOARD!', safe: 'The guard put it under his lunch. Nobody will ever look there' });
        S.whistle2(.3);
        const g = npc(m, 'm4', [-20, -344], 0, 'The guard', { tint: { 2: '#23407a' } });
        await meet(m, g, [['m4', 'You are Rosy’s boy. She said you would be out of breath.', { name: 'The Guard', actor: g, mood: 'happy' }], ['vetri', 'It has to reach the capital. Please.'], ['m4', 'Son, I once delivered a wedding invitation seven years late. I have been waiting thirty years to be forgiven.', { name: 'The Guard', actor: g, mood: 'calm' }]]);
        G.lockHour = false;
      },
    },
  ],
  then() { bikeAt(18, -326, PI); message('kamala', 'I read all night. The cement did not only go to Crescent One. There is a second address, up in the hills. Finish this first.'); message('rosy', 'Sunday. The party ordered a cake. From US. I said yes before I knew why.'); },
});

// =====================================================================  THREE LAMPS (the telephones are dead)
const lampAt = (m, x, z) => { // an iron bowl on three legs, and whatever burns in it
  const y = YL(x, z), g = bagMesh(m, b => {
    for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; b.box(sin(a) * .5, 0, cos(a) * .5, .12, 1.3, .12, 0x2f3340, { id: 850 }); }
    b.lathe(0, 1.2, 0, [[.2, 0], [.85, .35], [.95, .6], [.82, .55], [.2, .2]], 12, 0x4a4f63, { id: 851 });
    for (let i = 0; i < 5; i++) b.box(rr(-.3, .3), 1.5, rr(-.3, .3), .9, .14, .14, 0x7a5638, { id: 852, rot: rr(0, 3) });
  });
  g.position.set(x, y, z);
  const L = { x, z, y, k: 0 };
  const F = fx => {
    if (L.k < .02) return;
    for (let i = 0; i < 3; i++) fx.quad(x + sin(G.time * 7 + i * 2) * .16, y + 2 + i * .55 * L.k, z, (2.3 - i * .5) * L.k, (2.8 - i * .5) * L.k, 0, [1, .55 + i * .12, .2], .95);
    fx.quad(x, y + 3, z, 17 * L.k, 17 * L.k, 0, [1, .6, .25], .5);
  };
  G.fxq.push(F);
  m.un.push(() => { const i = G.fxq.indexOf(F); if (i >= 0) G.fxq.splice(i, 1); });
  return L;
};
const light = async (m, L, n) => {
  await m.at(L.x, L.z + 1.7, 'Light the lamp', { r: 1.9, y: L.y });
  await mash(m, 'Matches. Wet matches', 15 + n * 3, { word: 'Strike!', slip: .13 });
  S.whoosh(.4);
  word('FWOOOMP!', L.x, L.y + 3, L.z, '#ffb347', 2);
  await m.until(dt => { L.k = damp(L.k, 1, 2.4, dt); return L.k > .94; });
};
const LAMP = () => [[-846, -1033], [live.church[0] + 14, live.church[1] - 4], [-622, -1034]].map(([x, z]) => { const q = free(x, z, 1.1); return [q.x, q.z]; });
mission({
  id: 'h4b', main: 1, follows: 'h4', scoped: 1, title: 'Three Lamps', sub: 'The telephones are dead. The hills are not', pay: 2000, rep: 66, music: 'tense', endText: 'SOMEBODY ANSWERED!', load: ['then', 'muthu'],
  giver: () => ({ x: -884, z: -876, name: 'Kurinji Bazaar', icon: '✹' }),
  stages: [
    {
      at: { x: -886, z: -878, yaw: PI, hour: 18.7, rain: 0, bike: [-882, -882, PI] }, music: 'tender', run: async m => {
        night(m, 18.8);
        fog(m, .12);
        quiet(m, .3);
        const a = npc(m, 'raman', [-888, -874], PI, 'Raman'), t = npc(m, 'then', [-885.4, -873.4], PI, 'Thenmozhi');
        await meet(m, a, [['then', 'All three wires. Cut clean. Nobody up here can call anybody down there.', { mood: 'angry', actor: t }], ['raman', 'Good.', { mood: 'calm' }], ['then', 'GOOD?', { mood: 'shock', actor: t }], [() => cine.near(a, 10, 1.6, 1.68, { fov: 30 })], ['raman', 'Thirty years, Joseph and I said good night with lamps. One lamp: all well. Two lamps: watch the water. Three…', { mood: 'calm' }], ['vetri', 'Three?'], ['raman', 'Three lamps means: come. We never once used three.', { mood: 'sad' }], [() => cine.near(P(), 8, 1.5, 1.62, { fov: 30 })], ['vetri', 'The Viewpoint. The church. The dam.', { mood: 'calm' }], ['raman', 'You can see all three from the lighthouse. On a clear night. If somebody is still looking.', { mood: 'worry' }], ['then', 'And from the estate. The minute the first one burns, they will know what we are doing.', { mood: 'worry', actor: t }]]);
        await wait(m);
      },
    },
    {
      at: { x: -878, z: -872, yaw: PI, ride: 1, hour: 19.2, rain: 0 }, music: 'tense', run: async m => {
        night(m, 19.3);
        fog(m, .2);
        quiet(m, .2);
        m.lamps = LAMP().map(([x, z]) => lampAt(m, x, z));
        const L = m.lamps[0];
        if (P().car !== G.bike) await wait(m);
        m.goal('Ride to the Viewpoint and light the first lamp');
        m.mark('far', L.x, L.z, { icon: '✹', color: '#ffb347', gps: false });
        await m.goTo(-853, -1041, { r: 9 });
        m.unmark('far');
        await m.off();
        await light(m, L, 0);
        await m.scene(async () => {
          cine.set({ p: [L.x + 7, L.y + 4, L.z + 9], at: [L.x, L.y + 2, L.z], fov: 46 }, { p: [L.x + 9, L.y + 5, L.z + 12], at: [L.x, L.y + 2.4, L.z], fov: 50 }, 5);
          await m.lines([['vetri', 'One. All well.', { mood: 'calm' }]]);
          S.horn(L.x, L.z, 'truck');
          await m.lines([['vetri', 'That did not take long.', { mood: 'worry' }]]);
        });
        G.s.flags.lamp1 = 1;
      },
    },
    {
      at: { x: -851, z: -1038, yaw: 0, hour: 19.6, rain: 0, bike: [-856, -1042, 0] }, music: 'chase', run: async m => {
        night(m, 19.7);
        fog(m, .35);
        quiet(m, 0);
        m.lamps = LAMP().map(([x, z]) => lampAt(m, x, z));
        m.lamps[0].k = 1;
        await wait(m);
        await getaway(m, { to: [-873, -957], n: 2, max: 4, type: 'rally', color: 0x23232b, top: .83, heli: false, events: [[.1, 'behind'], [.32, 'block'], [.55, 'side'], [.74, 'block']], goal: 'To the church, for the second lamp!', caught: 'One lamp. It was not enough', seal: 'DONG!', safe: 'The church gate is one scooter wide' });
        await m.off();
        const L = m.lamps[1];
        m.goal('Light the second lamp');
        await light(m, L, 1);
        await m.scene(async () => {
          cine.set({ p: [L.x + 6, L.y + 3, L.z + 8], at: [L.x, L.y + 2, L.z], fov: 46 }, null, 4);
          await m.lines([['vetri', 'Two. Watch the water.', { mood: 'calm' }]]);
        });
        await hunted(m, { to: [-873, -957], n: 3, d: 11, r: 2.8, speed: 4.8, events: [[.4, 2]], goal: 'They climbed the wall! Back to Toofan!', yell: ['Put that OUT!', 'He is making a campfire!', 'Somebody bring water! Somebody bring a BUCKET!'], caught: 'They put the lamp out with tea', safe: 'Go, go, go!' });
        G.s.flags.lamp2 = 1;
      },
    },
    {
      at: { x: -873, z: -957, yaw: -PI / 2, hour: 20.1, rain: .3, bike: [-870, -954, -PI / 2] }, music: 'chase', run: async m => {
        night(m, 20.2, .3);
        fog(m, .7);
        quiet(m, 0);
        m.lamps = LAMP().map(([x, z]) => lampAt(m, x, z));
        m.lamps[0].k = m.lamps[1].k = 1;
        if (P().car !== G.bike) await wait(m);
        await getaway(m, { to: [-640, -1024], n: 2, max: 5, type: 'rally', color: 0x23232b, top: .86, events: [[.05, 'heli'], [.2, 'behind'], [.34, 'block'], [.5, 'side'], [.64, 'block'], [.8, 'behind']], goal: 'Last lamp! To the dam, through the fog', caught: 'Two lamps. Nobody comes for two', seal: 'KRRRUNCH!', safe: 'A jeep, a gatepost, and a long silence', chat: [[2, 0], ['then', 'I can see two! I can SEE them, Vetri!', {}], [6, 0], ['raman', 'If he is asleep, all of this is only a very long bonfire.', { mood: 'worry' }]] });
        await m.off();
        const L = m.lamps[2];
        m.goal('Light the third lamp');
        await light(m, L, 2);
        fog(m, .02);
        await m.scene(async () => {
          cine.set({ p: [L.x - 6, L.y + 3, L.z - 9], at: [L.x, L.y + 2.2, L.z], fov: 46 }, { p: [L.x - 9, L.y + 5, L.z - 14], at: [L.x + 10, L.y + 4, L.z + 60], fov: 40 }, 7);
          await m.lines([['vetri', 'Three.', { mood: 'calm' }], ['vetri', '…Come on, Thatha. Look up.', { mood: 'worry' }]]);
          await m.sleep(1.4);
          cine.set({ p: [360, 30, 190], at: [436, 44, 262], fov: 40 }, { p: [372, 32, 200], at: [436, 46, 262], fov: 34 }, 6);
          G.hour = 20.4;
          await m.sleep(1);
          S.bell();
          word('BLINK', 436, 50, 262, '#ffd23f', 2);
          await m.lines([['joseph', 'Three. In thirty years… three.', { name: 'Joseph Thatha', mood: 'shock' }], ['joseph', 'Rosy! ROSY! Get the boats, get the Inspector, get your shoes! The hill is CALLING!', { name: 'Joseph Thatha', kind: 'shout', mood: 'shock' }]]);
          cine.near(P(), 10, 1.6, 1.62, { fov: 30 });
          await m.lines([['vetri', 'He is still looking.', { mood: 'happy' }]]);
        });
        G.lockHour = false;
      },
    },
  ],
  then() { bikeAt(live.control.x + 3, live.control.z + 4, .6); openWorld(); message('raman', 'It is in the Peak Temple. In the bell that does not ring. Take the ropeway. I am too old for ropeways and too young for heaven.'); message('joseph', 'I have not run down two hundred and eleven steps since 1996. I would like to complain, and also to thank you.'); },
});

// =====================================================================  EVERYBODY UP (the slope starts to walk)
const FOLKS = [
  { id: 'w2', nm: 'Selvi’s sister', at: [-1100, -912], say: 'My mother’s radio! I cannot leave the radio!', back: 'The radio is on my lap. It is still playing the weather. The weather is US.' },
  { id: 'pintu', nm: 'Small boy', at: [-1060, -884], say: 'Is the hill REALLY moving? Can I see?', back: 'Go slower. No, FASTER. I want to tell everybody.' },
];
mission({
  id: 'h6b', main: 1, follows: 'h6', scoped: 1, title: 'Everybody Up', sub: 'The slope above the tea lines starts to walk', pay: 2300, rep: 72, music: 'chase', endText: 'ALL HERE. ALL.', load: ['then', 'muthu', 'pintu', 'w2'],
  giver: () => ({ x: -884, z: -876, name: 'Kurinji Bazaar', icon: '!' }),
  stages: [
    {
      at: { x: -886, z: -878, yaw: PI, hour: 16.4, rain: .7, bike: [-882, -882, PI] }, music: 'tense', run: async m => {
        night(m, 16.5, .7);
        quiet(m, .3);
        quake(m, .2);
        const t = npc(m, 'then', [-888, -874], PI, 'Thenmozhi'), u = npc(m, 'muthu', [-885.2, -873.4], PI, 'Muthu');
        u.play('folded');
        await meet(m, t, [['then', 'The slope over the tea lines is moving. A finger’s width since lunch. It will not stay a finger.', { do: 'talk1', mood: 'shock' }], ['vetri', 'How many people under it?'], ['muthu', 'Sixty-one. I have the list. I have every list.', { mood: 'worry', actor: u }], [() => cine.near(t, -10, 1.6, 1.5, { fov: 30 })], ['then', 'Most of them are walking to the church already. Two are not. They went back for things.', { mood: 'worry' }], ['vetri', 'What things?'], ['muthu', 'A radio. And a very small boy went back for “a better look”.', { mood: 'angry', actor: u }], ['vetri', 'I will get them.', { mood: 'calm' }]]);
        await wait(m);
      },
    },
    ...FOLKS.map((f, i) => ({
      at: () => i ? { x: -873, z: -957, yaw: -PI / 2, ride: 1, hour: 17.1, rain: .9 } : { x: -888, z: -884, yaw: -PI / 2, ride: 1, hour: 16.7, rain: .8 }, music: 'chase', run: async m => {
        night(m, 16.8 + i * .4, .85);
        fog(m, .12 + i * .08);
        quiet(m, 0);
        quake(m, .3 + i * .15);
        m.noBike = 1;
        if (P().car !== G.bike) await wait(m);
        const n = nearest(...f.at, e => e.type === 'ghat') || { x: f.at[0], z: f.at[1] }, a = m.actor(f.id, n.x - (n.dz || 0) * 4.6, n.z + (n.dx || 0) * 4.6, 0);
        a.nm = f.nm;
        a.play('wave');
        const drop = falling(m, () => {
          const v = Math.max(6, P().speed || 0), y = P().yaw, q = nearest(P().x + sin(y) * v * 1.8, P().z + cos(y) * v * 1.8, e => e.type === 'ghat') || { x: P().x, z: P().z, dx: 0, dz: 1 }, o = rr(-3.4, 3.4);
          return [q.x - q.dz * o, q.z + q.dx * o, YL(q.x, q.z)];
        }, { first: 2, every: m.fails > 1 ? [1.8, 2.8] : i ? [.8, 1.5] : [1.1, 2] });
        const T = m.timer(i ? 92 : 98, 'The hill');
        T.t += m.fails * 14;
        m.goal(`Fetch ${f.nm.replace(/^S/, i ? 's' : 'S')} from the tea lines`.replace('Fetch small boy', 'Fetch the small boy'));
        await m.goTo(n.x, n.z, { r: 6, stop: 1, ride: 1 });
        shout(a, f.say, 2.6);
        a.free = 1;
        a.play(null);
        a.go([G.bike.x, G.bike.z], 3.6);
        await m.until((dt, t) => hyp(a.x - G.bike.x, a.z - G.bike.z) < 1.7 || t > 5);
        a.goal = null;
        a.car = G.bike;
        a.seat = [0, 1.02, -.82];
        a.man.play('pass', { fade: .2 });
        S.clunk();
        m.goal('Take them up to the church!');
        m.chat([[2.4, 0], [f.id, f.back, { name: f.nm, actor: a }]]);
        await m.goTo(-873, -957, { r: 7, stop: 1, ride: 1 });
        T.stop();
        drop();
        a.car = null;
        a.x += 1.6;
        a.free = 0;
        a.man.stop(.2);
        shout(a, i ? 'AGAIN! Can we go AGAIN?' : 'God bless you. And your brakes.', 2.4);
        await m.sleep(1.2);
        m.drop(a);
      },
    })),
    {
      at: { x: -873, z: -957, yaw: -PI / 2, ride: 1, hour: 17.8, rain: 1 }, music: 'chase', run: async m => {
        night(m, 17.9, 1);
        fog(m, .15);
        quiet(m, 0);
        quake(m, .5);
        m.noBike = 1;
        await m.phone('muthu', [['muthu', 'Sixty-one names. Sixty people. I have counted four times.', { mood: 'worry' }], ['vetri', 'Who is missing?'], ['muthu', '…Thenmozhi. She went back up to hang her measuring tape. ON THE HILL.', { mood: 'shock' }]]);
        if (P().car !== G.bike) await wait(m);
        const pts = pathOf([[-1108, -908], [-890, -883], [-873, -957]]);
        m.goal('Thenmozhi is at the top of the tea lines. Go!');
        await m.goTo(-1104, -906, { r: 7, stop: 1, ride: 1 });
        const a = m.actor('then', P().x + 3, P().z + 2, 0);
        a.nm = 'Thenmozhi';
        await m.scene(async () => {
          a.face(P(), true);
          cine.two(P(), a, { d: 3, push: .1 });
          await m.lines([['then', 'A metre! It moved a METRE while I was holding the tape!', { mood: 'shock', actor: a }], ['vetri', 'Thenmozhi.', { mood: 'worry' }], ['then', 'I have never had data this GOOD…', { mood: 'happy', actor: a }], ['vetri', 'THENMOZHI. Look behind you.', { kind: 'shout', mood: 'shock' }]]);
          G.cam.add(1.6);
          S.rumble(1);
          word('KRRRRAAAAK!', undefined, 0, 0, '#ff7a6b', 2.6);
          await m.sleep(.9);
        });
        a.free = 1;
        a.car = G.bike;
        a.seat = [0, 1.02, -.82];
        a.man.play('pass', { fade: .1 });
        if (P().car !== G.bike) P().enter(G.bike, true);
        const p0 = along(pts, 46), b = G.bike;
        Object.assign(b, { x: p0.x, z: p0.z, y: YL(p0.x, p0.z) + .1, yaw: Math.atan2(p0.dx, p0.dz), v: 0, vx: 0, vz: 0 });
        G.cam.snap(b.yaw);
        await outrun(m, pts, { mud: 1, head: 44, goal: 'RIDE! The hill is coming down behind you!', r: 10, seal: 'STILL HERE!', caught: 'The hill was faster', chat: [[1.4, 0], ['then', 'FASTER! No, wait, let me write that down. FASTER!', { actor: a }], [4.5, 0], ['vetri', 'Are you still MEASURING?', { auto: true, mood: 'shock' }], [.3, 0], ['then', 'It is doing forty kilometres an hour!', { actor: a }], [.3, 0], ['vetri', 'So are WE!', { auto: true, mood: 'shock' }]] });
        a.car = null;
        m.drop(a);
      },
    },
    {
      at: { x: -873, z: -957, yaw: PI, hour: 18.8, rain: .8, bike: [-870, -954, -PI / 2] }, music: 'tender', quiet: 1, run: async m => {
        night(m, 18.9, .7);
        quiet(m, 0);
        await m.off();
        const x = live.church[0], z = live.church[1] + 15, L = people(m, [['w1', x - 3, z + 2, PI, 'folded'], ['m2', x + 3.4, z + 2.6, PI, 'stand'], ['w5', x - 1.2, z + 3.4, PI, 'stand'], ['m4', x + 1.4, z + 4, PI, 'stand']]);
        const u = npc(m, 'muthu', [x, z - .4], 0, 'Muthu'), t = npc(m, 'then', [x + 1.8, z], 0, 'Thenmozhi');
        await meet(m, u, [['muthu', 'Sixty. Sixty-ONE.', { do: 'talk1', mood: 'happy' }], [() => cine.near(t, 10, 1.6, 1.5, { fov: 32 })], ['then', 'The tea lines are gone. The canteen is gone. My tape is gone.', { mood: 'sad', actor: t }], ['muthu', 'And everybody is here. Write THAT in your notebook.', { mood: 'calm' }], [() => cine.near(P(), 8, 1.5, 1.62, { fov: 30 })], ['vetri', 'That was one hill. How much rain is in the lake?', { mood: 'worry' }], [() => cine.near(t, -8, 1.3, 1.5, { fov: 28 })], ['then', 'All of it. All the rain there is.', { mood: 'worry', actor: t }], ['then', 'I need to be on that dam by ten o’clock. And I need you, your father, and the strongest rope in Kurinji.', { mood: 'calm', actor: t }]]);
        L.forEach(a => a.play('happy'));
        G.lockHour = false;
      },
    },
  ],
  then() { openWorld(); message('muthu', 'I have written it in the station book. “Sixty-one passengers. All arrived.” It is the best line in the book.'); message('meher', 'I hear the hills are about to be on the news. I would like them to be on it for a good reason. I am driving up. Yes, me. Driving.'); },
});
