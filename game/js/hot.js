// Hot Parcels: Chhaya's errands. Twenty-four levels, and every one has more people after you than the last.
import { G, on } from './state.js';
import { mission, message } from './story.js';
import { ladder } from './ladder.js';
import { live } from './marks.js';
import { toast } from './hud.js';
import { nearest, route } from './map.js';
import { bikeAt } from './ch1.js';
import { onBike } from './ch3.js';
import { free } from './tales.js';
import { point, did } from './world.js';
import { pay, best } from './jobs.js';
import { medal, stars, mmss } from './lib.js';
import { P, night } from './kit.js';
import { save } from './save.js';
import { getaway } from './thrill.js';

const hyp = Math.hypot, road = e => e.type !== 'lane';
// name, from, by way of, to, hour, rain, what is after you
const HB = 'suv', CO = 'jeep', PU = 'escoot', RA = 'rally';
const T = [
  ['One Small Box', [-206, 101], [], [75, -141], 17.5, 0, HB, 'What is in it? “Socks.” Then why is there a car behind you?'],
  ['Definitely Socks', [75, -141], [], [384, 255], 19, 0, HB, 'The lighthouse. They know a short cut. So do you'],
  ['The Wet One', [-20, -333], [[-60, -80]], [300, 70], 21, 1, HB, 'Rain, and a street full of brakes'],
  ['Two Behind, One Ahead', [199, -53], [[-60, 40]], [-206, 101], 20, .4, HB, 'The gap is narrower than it looks'],
  ['Market Rush', [300, 70], [[75, -141]], [-60, 150], 17, 0, HB, 'Four corners, four cars'],
  ['Night Fish', [27, 360], [[-60, 40], [75, -141]], [199, -53], 23, .6, HB, 'It smells. That is how they keep finding you'],
  ['The Long Way Round', [-206, 101], [[-60, -80], [199, -186]], [384, 255], 22, 0, HB, 'From one end of the town to the other'],
  ['Searchlight', [384, 255], [[300, 70], [75, -141]], [-206, 101], 23.5, 0, HB, 'Now there is something above you too'],
  ['Everybody Wants Socks', [-20, -333], [[199, -53], [-60, 40]], [27, 360], 1, 1, HB, 'The whole Harbour is awake'],
  ['Across the Bridge', [-206, 101], [[-466, 0], [-668, 0]], [-668, 205], 18, 0, HB, 'New side, new number plates'],
  ['Purple Rain', [-668, 205], [[-780, 150], [-900, -160]], [-1018, 40], 20, .8, PU, 'Riders. They fit through the same gaps as you'],
  ['Platinum Pigeons', [-1018, 40], [[-1096, 236], [-780, 150]], [-668, -160], 13, 0, PU, 'The app has given them your photograph'],
  ['Flyover Two-Step', [-668, -160], [[-780, 150]], [-1096, 236], 21.5, 0, HB, 'Under it, over it, and past the men parked on it'],
  ['The Drone Sees All', [-1096, 236], [[-1018, -60], [-780, -160]], [-668, 0], 22.5, 0, PU, 'It does not see under trees. Please remember the trees'],
  ['Rush Hour, Reversed', [-900, -300], [[-900, -160], [-668, -160]], [-668, 205], 18.5, 0, HB, 'You are the only one going this way'],
  ['Six Black Cars', [-668, 205], [[-1018, 150], [-1018, -160]], [-780, -160], 23, .5, HB, 'Somebody counted. Somebody was right'],
  ['Home Before Sunrise', [-1018, -160], [[-668, -160], [-668, 0], [-466, 0]], [-206, 101], 4.8, .3, HB, 'All of Naya Nagar, and then the bridge'],
  ['Hill Start', [-900, -306], [], [-1088, -585], 6.5, .2, RA, 'One road. No side streets. No mercy'],
  ['Hairpin', [-1088, -585], [], [-890, -883], 7.5, .5, RA, 'They know the bends. They were born in them'],
  ['Tea Time', [-890, -883], [[-1108, -908]], [-873, -960], 16, 0, RA, 'Up through the tea and down through the church'],
  ['Forest Road', [-890, -883], [[-1108, -908], [-853, -1041]], [-640, -1024], 20.5, .6, RA, 'It is very dark, and the light is not yours'],
  ['The Other Way Down', [-640, -1024], [[-890, -883], [-1088, -585]], [-900, -306], 22, .8, RA, 'From the dam to the plains, with company'],
  ['No Socks Left', [-890, -883], [[-900, -306], [-900, -160]], [-668, 205], 23.5, 1, HB, 'Hills to the river. Do not stop. Do not blink'],
  ['The Last Box', [-900, -306], [[-1018, 40], [-668, 0], [-466, 0], [75, -141]], [384, 255], 3, 1, HB, 'North Gate to the lighthouse. Everybody. Everything'],
];
const need = i => i < 9 ? 'm6' : i < 17 ? 'n1' : 'h1', where = i => i < 9 ? '' : i < 17 ? 'Opens in Chapter 2' : 'Opens in Chapter 3';
export const HOT = T.map((t, i) => ({ id: 'x' + (i + 1), n: i + 1, t: t[0], d: t[7], need: need(i), where: where(i) }));
const mix = ['side', 'block', 'side', 'behind', 'block', 'side', 'block', 'behind', 'side', 'block'];

for (const [i, [name, from, via, to, hour, rain, type, line]] of T.entries()) {
  const q = i / (T.length - 1), k = .12 + q * 1.15, n = 2 + Math.round(q * 8), at = () => { const w = nearest(...from, road), p = route(...from, ...(via[0] || to), road), a = p[Math.min(3, p.length - 1)]; return { x: w.x, z: w.z, yaw: Math.atan2(a[0] - w.x, a[1] - w.z) }; };
  const ev = Array.from({ length: n }, (_, j) => [.1 + .78 * j / Math.max(1, n - 1), mix[(j + i) % mix.length]]);
  if (i === 7 || i === 8 || i > 12) ev.push([.06 + (i % 3) * .08, 'heli']);
  ev.sort((a, b) => a[0] - b[0]);
  mission({
    id: 'x' + (i + 1), title: `Hot Parcel ${i + 1}: ${name}`, sub: line, music: 'chase', endText: 'STILL HOT!', job: 1, hard: k, pay: 0, stages: [{
      at: () => ({ ...at(), ride: 1, hour, rain }), run: async m => {
        night(m, hour, rain);
        const a = at();
        onBike(m, a.x, a.z, a.yaw);
        m.noBike = 1;
        const t0 = G.time;
        let L = 0, w = from;
        for (const s of [...via, to]) {
          const p = route(...w, ...s, road);
          for (let j = 1; j < p.length; j++) L += hyp(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]);
          w = s;
        }
        toast(line, '', 5);
        await getaway(m, { to, via, type, color: type === PU ? 0x6a1b9a : 0x1c1c24, n: 1 + Math.round(q * 2), max: 2 + Math.round(q * 4), top: .78, keep: 1 + Math.round(q * 3), drone: type === PU, events: ev, goal: `Hot Parcel ${i + 1}. Get it there!`, turn: 'Not here. Keep going!', caught: 'They wanted the socks very badly', seal: 'STILL HOT!', safe: 'Chhaya has already sold it to somebody else' });
        const t = G.time - t0, g = [L / 14.6, L / 12, 1e9], md = medal(t, g), id = 'x' + (i + 1), old = G.s.done[id + 'm'] || 0;
        if (best(id, +t.toFixed(1), 1)) toast('New best time', 'gold');
        did('race');
        pay(m, (180 + i * 45) * (old ? .5 : 1) + Math.max(0, md - old) * 90);
        if (md > old) G.s.done[id + 'm'] = md;
        m.d.title = `${name} · ${mmss(t)} · ${stars(md)}`;
        setTimeout(() => { m.d.title = `Hot Parcel ${i + 1}: ${name}`; }, 6000);
        G.lockHour = false;
      },
    }],
    then() { save('job'); LAD.after(i); },
  });
}

const LAD = ladder(HOT, { title: 'Hot Parcels', say: 'Small box. Big enemies. No questions.', later: 'Chhaya: “Next one is on the other side of the river. Come back later.”', groups: [['Harbour Town', 0, 9], ['Naya Nagar', 9, 17], ['Kurinji Hills', 17, 24]] });
export const counter = back => LAD.board(back);
let spot = null;
point({ id: 'hot', at: () => spot ||= free(live.udan.x - 15, live.udan.z + 15), icon: '♨', color: '#d2342a', r: 2.2, name: 'Hot Parcels', label: 'Hot Parcels', when: () => !!G.s.done.m6, f: () => counter() });

// the two boards introduce themselves once, when you are ready for them
const hello = () => {
  const s = G.s;
  if (!s || G.mission || G.cut || G.mode !== 'play') return;
  if (s.done.m3 && !s.flags.hiThief && !s.done.y1) { s.flags.hiThief = 1; message('kamala', 'I have a list of thieves and two bad knees. You have one good scooter. Come to the police station when you want some exercise. It is marked *Stop, Thief!* on your map.'); }
  if (s.done.m6 && !s.flags.hiHot && !s.done.x1) { s.flags.hiHot = 1; message('chhaya', 'I have some small boxes. Other people also want the small boxes. It gets worse every time. *Hot Parcels*, next to Udan. No questions.'); }
};
on('enter-game', () => setTimeout(hello, 9000));
on('saved', () => setTimeout(hello, 6000));
