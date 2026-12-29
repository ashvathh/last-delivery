// Stop, Thief!: this time you are the one doing the chasing. Inspector Kamala has a list, and bad knees.
import { G, rr, pick } from './state.js';
import { mission } from './story.js';
import { ladder } from './ladder.js';
import { toast, word, shout, markers, setGps } from './hud.js';
import { S } from './sfx.js';
import { nearest, route } from './map.js';
import { ground, push } from './phys.js';
import { life, giveRider, dropRider } from './life.js';
import { clamp, lerp } from './people.js';
import { stand } from './ch1.js';
import { onBike } from './ch3.js';
import { free } from './tales.js';
import { point, did } from './world.js';
import { pay, best } from './jobs.js';
import { medal, stars, mmss } from './lib.js';
import { P, night, bagMesh, pathCar, pathOf } from './kit.js';
import { save } from './save.js';
import { along, ease } from './thrill.js';

const hyp = Math.hypot, sin = Math.sin, cos = Math.cos, PI = Math.PI, road = e => e.type !== 'lane';
const Y = (x, z) => ground(x, z, (P()?.y ?? 1.3) + 3, .5);
const lenOf = p => { let L = 0; for (let i = 1; i < p.length; i++) L += hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; };

// fruit, fish or socks all over the road: ride through it and you know about it
function spill(m, x, z, what) {
  const y = Y(x, z), col = { mango: [0xf7a516, 0xffd23f], fish: [0x8fb8c9, 0xc9dde4], onion: [0xb5426b, 0xd98aa6] }[what] || [0xf7a516, 0xffd23f];
  const g = bagMesh(m, b => { for (let i = 0; i < 26; i++) { const a = rr(0, PI * 2), r = rr(.1, 1.7), s = what === 'fish' ? rr(.07, .11) : rr(.11, .18); b.egg(sin(a) * r, s * .8, cos(a) * r, s, s * .9, s * (what === 'fish' ? 2.8 : 1.1), col[i % 2], { n: 6, m: 4, id: 870 + i % 3 }); } });
  g.position.set(x, y, z);
  S.crash?.(.2);
  return { x, z, y, g, used: 0 };
}

// Run somebody down. They burst away when you get close, throw their shopping at you, and know the way
export async function chaseDown(m, o) {
  const k = o.lvl ?? ease(m), foot = !!o.foot, pts = foot ? o.pts : pathOf(o.via), spills = [], traffic = life.traffic;
  const base = foot ? 5.5 + k * .5 - m.fails * .15 : 14.4 + k * 1.7 - m.fails * .5, turn = 6.5 + k * 3 - m.fails * .4;
  const mouth = { head: (...q) => (c.driver || a)?.head(...q) ?? { x: c.x, y: c.y + 2.1, z: c.z } }
  let c, a, slips = o.slips ?? 1 + Math.round(k * 2), burst = 0, rest = foot ? 3 : .5, drop = 5, grab = 0, far = 0, gps = 0, puffed = 0, got = false, fast = foot ? 7 : 20.5;
  if (foot) {
    const q = along(pts, o.lead ?? 19);
    a = m.actor(o.who || pick(['m2', 'm3', 'm5', 'm6']), q.x, q.z, Math.atan2(q.dx, q.dz), { tint: o.tint });
    a.brain = null;
    const rest_ = [];
    let s = o.lead ?? 19;
    const L = lenOf(pts);
    for (s += 4; s < L; s += 4) { const w = along(pts, s); rest_.push([w.x, w.z]); }
    a.way = rest_;
    c = a;
  } else {
    const L = lenOf(pts), q = along(pts, o.lead ?? 46), rest_ = [];
    for (let s = o.lead ?? 46; s < L; s += 5) { const w = along(pts, s); rest_.push([w.x, w.z]); }
    c = pathCar(m, o.type || 'escoot', rest_, { speed: base, v: 9, color: o.color ?? 0xd2342a });
    if (c.sp.two || c.type === 'auto') c.rider = giveRider(c);
    life.traffic = traffic * .5;
    P().stay = true;
    if (o.loop) c.again = c.path.slice();
    void q;
  }
  m.goal(o.goal);
  m.mark('go', c.x, c.z, { color: '#d2342a', icon: '!', gps: false });
  const mt = m.meter('grab', foot ? 'Nearly' : 'Catching up', 0), br = foot ? m.meter('breath', 'Breath', 1) : null;
  if (foot) P().noRide = 1;
  S.alert();
  if (o.chat) m.chat(o.chat);
  let run = 0;
  const u = m.tick(dt => {
    if (G.cut || got) return;
    run += dt; // nobody runs for ever: after a minute his petrol, or his breath, starts to go
    const tire = clamp((run - 55) / 70), p = P(), d = hyp(c.x - p.x, c.z - p.z), mk = markers.get('go');
    if (mk) { mk.x = c.x; mk.z = c.z; mk.y = (foot ? a.y : c.y) + (foot ? 0 : .4); }
    if ((gps -= dt) < 0) { gps = .6; setGps({ x: c.x, z: c.z }); }
    burst -= dt;
    rest -= dt;
    if (d < (foot ? 5 : 9) && rest < 0) {
      burst = foot ? 1.5 : 2.1;
      rest = lerp(foot ? 6.5 : 6.4, foot ? 4.2 : 4, clamp(k)) + burst + m.fails;
      shout(mouth, pick(['Catch me first!', 'Too slow, uncle!', 'I have a FAMILY! Of goats!', 'You will never…', 'It was like that when I found it!']), 1.5);
    }
    if (foot) {
      p.puff = p.stam < .025 ? 1 : p.stam > .32 ? 0 : p.puff;
      br.v = p.stam;
      br.c = p.puff || p.stam < .25 ? 'bad' : p.stam < .5 ? 'warn' : '';
      // he gets out of breath too, and it shows
      if ((puffed -= dt) < -lerp(6, 9, clamp(k))) { puffed = 1.5; shout(a, pick(['Hahh… hahh…', 'My knee!', 'One… minute…']), 1.3); }
      const v = puffed > 0 ? 3.7 : burst > 0 ? fast : d > 34 ? 3.9 : base - tire * 1.1;
      while (a.way.length > 1 && hyp(a.way[0][0] - a.x, a.way[0][1] - a.z) < 2.6) a.way.shift();
      a.gt = (a.gt || 0) - dt;
      if (a.gt < 0 || a.gv !== v) { a.gt = .5; a.gv = v; a.go(a.way.slice(0, 6), v, { rush: 1 }); }
      if (a.way.length <= 1 && hyp(a.way[0][0] - a.x, a.way[0][1] - a.z) < 3) m.fail(o.lost || 'Gone, like a biscuit in tea');
    } else {
      c.cruise = burst > 0 ? fast - tire * 3 : (d > 85 ? base * .62 : d > 50 ? base * .85 : base) - tire * 3.5;
      if (c.stuck > .2) c.pass = 2;
      if (!(c.stuck > 0)) c.v = Math.max(c.v, Math.min(turn, c.v + 14 * dt)); // he does not brake for corners the way a taxi does
      if (burst > 0) c.v = Math.min(fast, c.v + 5 * dt);
      if (c.again && c.path.length < 12) c.path.push(...c.again.map(w => w.slice()));
      if (c.path.length < 4) m.fail(o.lost || 'Gone, like a biscuit in tea');
      if ((drop -= dt) < 0 && d < 40 && d > 7) {
        drop = lerp(7, 3.4, clamp(k)) + rr(0, 1.5);
        spills.push(spill(m, c.x - sin(c.yaw) * 2.2 + rr(-1, 1), c.z - cos(c.yaw) * 2.2 + rr(-1, 1), o.drop || 'mango'));
        word(pick(['SPLAT!', 'PLOP!', 'THUD!']), c.x, c.y + 1.6, c.z, '#f7a516', .8);
      }
      for (const s of spills) if (!s.used && p.car && hyp(s.x - p.x, s.z - p.z) < 1.9) {
        s.used = 1;
        const w = p.car;
        w.vx *= .5; w.vz *= .5; w.v *= .5;
        w.yaw += rr(-.32, .32);
        G.cam.add(.6);
        word('SKRRRR!', undefined, 0, 0, '#8fd6ea', 1);
        S.skid?.(.6);
      }
      far = d > 130 ? far + dt : 0;
      if (far > 7) m.fail(o.lost || 'Gone, like a biscuit in tea');
    }
    const near = d < (foot ? 1.9 : 5.6 + c.sp.L * .5);
    grab = clamp(grab + (near ? dt / (foot ? .35 : lerp(2.6, 5, clamp(k))) : -dt * .045));
    if (foot && grab >= 1 && slips > 0) { // you have his sleeve. he does not need the sleeve
      slips--;
      grab = 0;
      burst = 2.6;
      rest = 8;
      puffed = 0;
      fast = 9.4;
      p.stam = Math.min(1, p.stam + .45);
      p.sp *= .35;
      G.cam.add(.35);
      S.whoosh(.4);
      word(pick(['SLIPPED!', 'SO CLOSE!', 'RRRIP!']), c.x, a.y + 2, c.z, '#8fd6ea', 1.4);
      toast(pick(['You got his scarf. Only his scarf', 'That was his jacket. He was not in it', 'One slipper. He has another', 'He bit nobody, but he thought about it']), '', 2.4);
    } else if (!foot && grab >= 1 && slips > 0) { // nearly had him, and he knows it
      slips--;
      grab = .12;
      burst = 3.4;
      rest = 8.5;
      fast = 24;
      G.cam.add(.4);
      S.horn(c.x, c.z, 'truck');
      word(pick(['HE’S OFF AGAIN!', 'NITRO!', 'VROOOM!']), undefined, 0, 0, '#ff7a6b', 1.4);
      toast(slips ? pick(['He has done this before. Stay on him!', 'So close! Again!']) : 'He is running out of petrol. One more!', slips ? '' : 'gold', 2.4);
      spills.push(spill(m, c.x - sin(c.yaw) * 2.4, c.z - cos(c.yaw) * 2.4, o.drop || 'mango'));
    } else if (burst <= 0) fast = foot ? 7 : 20.5;
    mt.v = foot ? Math.max(grab, clamp(1 - (d - 1.5) / 16)) : grab;
    mt.c = grab > .5 ? '' : 'warn';
    G.blips = [{ x: c.x, z: c.z, c: '#ff5b4a', s: 8 }];
  });
  try {
    await m.until(() => grab >= 1);
    got = true;
    m.unmark('go');
    if (foot) { a.goal = null; a.play('tumble', { fade: .08 }); }
    else { c.hold = 1; }
    word('GOTCHA!', undefined, 0, 0, '#ffd23f', 2.2);
    S.gate();
    G.cam.add(.5);
    await m.sleep(1.1);
    if (foot) { a.play('surrender'); a.face?.(P()); shout(a, pick(['Fine! FINE. Take it.', 'My mother must not hear of this.', 'You run like a courier.']), 2.2); }
    else { const w = c.driver && dropRider(c, 1); if (w) { w.play('surrender'); w.dead = false; m.actors.push(w); shout(w, pick(['Fine! FINE. Take it.', 'My mother must not hear of this.', 'Who TAUGHT you to drive?']), 2.2); } }
    toast(o.safe, 'gold', 4);
    await m.sleep(1.7);
  } finally {
    u();
    m.noMeter('grab');
    if (br) m.noMeter('breath');
    P().noRide = 0;
    P().puff = 0;
    P().stay = false;
    life.traffic = traffic;
    G.blips = [];
    if (foot) m.drop(a); else if (!c.gone) m.dropCar(c);
  }
}

const W = [
  // name, foot, path, hour, rain, what is dropped or the runner, line, safe
  ['The Wedding Cake', 0, [[-206, 101], [-60, 40], [75, -141], [199, -53], [300, 70], [199, 142], [-60, 150], [-206, 101]], 17, 0, 'scooter', 'mango', 'Four floors of icing, on a scooter', 'The cake survived. The bride’s uncle has already eaten a floor'],
  ['One Left Shoe', 1, [[75, -141], [-20, -60], [-60, 40], [-100, 150]], 11, 0, '', '', 'He takes only left ones. Nobody knows why', 'It was a size nine. He is a size six. We have questions'],
  ['The Goat’s Bell', 0, [[300, 70], [384, 255], [300, 70], [199, -53], [75, -141], [-20, -333], [-60, -80], [-206, 101], [-60, 150]], 7, 0, 'auto', 'onion', 'Without it, nobody knows where the goat is', 'The goat has been in the police station this whole time'],
  ['Kamala’s Lunch', 1, [[199, -53], [140, 40], [199, 142], [60, 160], [-60, 150], [-60, 40]], 13, 0, '', '', 'He took a police officer’s tiffin. From a police jeep', 'Lemon rice. One spoon missing. That is a second charge'],
  ['Fish Express', 0, [[27, 360], [199, 142], [199, -53], [75, -141], [-60, -80], [-206, 101], [-60, 40], [199, -53], [300, 70], [384, 255]], 5.5, .6, 'bike', 'fish', 'A whole crate, still flapping', 'You both smell. The cats have formed a queue'],
  ['The Trophy', 1, [[-60, 150], [-100, 40], [-60, -80], [20, -140], [75, -141], [140, -80], [199, -53], [199, 60]], 22, .3, '', '', 'Harbour Cricket Club, 1987. They only ever won one', 'Harbour Cricket Club is crying. In a good way'],
  ['Forty Phone Chargers', 0, [[-668, 205], [-780, 150], [-1018, 150], [-1018, 40], [-900, -160], [-668, -160], [-668, 0], [-668, 205], [-780, 150]], 20, 0, 'escoot', 'onion', 'All of Sector 4 is on two per cent', 'Sector 4 is charging. Sector 4 says thank you, slowly'],
  ['The Lift Button', 1, [[-900, -160], [-960, -160], [-1018, -160], [-1018, -60], [-1018, 40], [-960, 60]], 9, 0, '', '', 'Thirty-one floors, and he took the only UP', 'He says he was helping people exercise'],
  ['Midnight Mangoes', 0, [[-1018, 40], [-1096, 236], [-1018, 150], [-780, 150], [-668, 0], [-668, -160], [-780, -160], [-900, -160], [-1018, -160], [-1018, 40]], 23.5, .5, 'bike', 'mango', 'He is throwing the evidence at you', 'There is one left. It is evidence. It is delicious evidence'],
  ['The Church Organ’s One Pipe', 0, [[-890, -883], [-873, -765], [-843, -704], [-738, -652], [-850, -618], [-1088, -585], [-900, -306]], 16, .3, 'scooter', 'onion', 'It goes BOOP. Without it there is no Sunday', 'BOOP. Sunday is saved'],
  ['Tea Thief', 0, [[-873, -960], [-1108, -908], [-890, -883], [-843, -704], [-738, -652], [-1088, -585], [-900, -306]], 6.5, .4, 'rally', 'mango', 'Sixty kilos of first flush, leaving by the back road', 'The tea is back. Everybody in Kurinji owes you a cup'],
  ['The Last Name on the List', 0, [[-900, -306], [-1018, 40], [-668, 0], [-466, 0], [-206, 101], [-60, -80], [75, -141], [199, -53], [300, 70], [384, 255]], 2.5, .8, 'bike', 'fish', 'He has outrun everybody. Kamala underlined him twice', 'He asked for your autograph. He also stole the pen'],
];
const need = i => i < 6 ? 'm3' : i < 9 ? 'n1' : 'h1', where = i => i < 6 ? '' : i < 9 ? 'Opens in Chapter 2' : 'Opens in Chapter 3';
export const THIEF = W.map((w, i) => ({ id: 'y' + (i + 1), n: i + 1, t: w[0], d: w[6], need: need(i), where: where(i) }));
const LAD = ladder(THIEF, { title: 'Stop, Thief!', say: 'My knees are fifty-one. Yours are not. Go.', later: 'Kamala: “The next one crossed the river. So will you, later.”', groups: [['Harbour Town', 0, 6], ['Naya Nagar', 6, 9], ['Kurinji Hills', 9, 12]] });
export const wanted = back => LAD.board(back);

for (const [i, [name, foot, via, hour, rain, type, drop, line, safe]] of W.entries()) {
  const id = 'y' + (i + 1), k = .1 + i / (W.length - 1) * .95;
  const way = () => foot ? via.slice(1).flatMap((q, j) => route(via[j][0], via[j][1], q[0], q[1])) : pathOf(via);
  const at = () => { const p = way(), a = along(p, 1), b = along(p, 9), w = foot ? push(a.x, a.z, .5, Y(a.x, a.z) + .4, Y(a.x, a.z) + 1.7) : nearest(a.x, a.z, road); return { x: w.x, z: w.z, yaw: Math.atan2(b.x - w.x, b.z - w.z) }; };
  mission({
    id, title: `Stop, Thief! ${i + 1}: ${name}`, sub: line, music: 'chase', endText: 'GOTCHA!', job: 1, hard: k, pay: 0,
    stages: [{
      at: () => ({ ...at(), ...(foot ? {} : { ride: 1 }), hour, rain }), run: async m => {
        night(m, hour, rain);
        const a = at(), t0 = G.time;
        m.noBike = 1;
        if (foot) stand(a.x, a.z, a.yaw); else onBike(m, a.x, a.z, a.yaw);
        toast(line, '', 4.5);
        await chaseDown(m, { foot, via, pts: foot ? way() : null, type: type || 'escoot', drop, color: [0xd2342a, 0x14a39a, 0xf2c14e, 0x6a1b9a][i % 4], goal: foot ? `Catch him! He gets tired too` : 'Stay on his tail until you catch him!', safe });
        const t = G.time - t0 - 2.8, md = medal(t, foot ? [26 + i * 1.5, 45 + i * 2.5, 1e9] : [50 + i * 6, 90 + i * 9, 1e9]), old = G.s.done[id + 'm'] || 0;
        if (best(id, +t.toFixed(1), 1)) toast('Fastest catch yet', 'gold');
        did('race');
        pay(m, (200 + i * 70) * (old ? .5 : 1) + Math.max(0, md - old) * 90);
        if (md > old) G.s.done[id + 'm'] = md;
        m.d.title = `${name} · ${mmss(t)} · ${stars(md)}`;
        setTimeout(() => { m.d.title = `Stop, Thief! ${i + 1}: ${name}`; }, 6000);
        G.lockHour = false;
      },
    }],
    then() { save('job'); LAD.after(i); },
  });
}
let spot = null;
point({ id: 'wanted', at: () => spot ||= free(100, -130), icon: '⚑', color: '#2a6fb5', r: 2.2, name: 'Stop, Thief!', label: 'Kamala’s wanted list', when: () => !!G.s.done.m3, f: () => wanted() });
