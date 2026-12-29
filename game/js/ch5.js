// Chapter 5, The Man on the Poster: an old man's roof, eleven hundred signatures, and a town that stops saying hello.
import { G, rr, pick } from './state.js';
import { mission, cine, message, guardBrain } from './story.js';
import { live } from './marks.js';
import { toast, word, narrate, fade, shout, banner } from './hud.js';
import { S, play, siren } from './sfx.js';
import { ground, land, push } from './phys.js';
import { nearest, ILIGHT, place, blockAt } from './map.js';
import { lots } from './town.js';
import { life } from './life.js';
import { clamp, lerp } from './people.js';
import { I } from './input.js';
import { hud } from './hud.js';
import { ladderRoof, foot, stand, bikeAt } from './ch1.js';
import { onBike, wait, pillion } from './ch3.js';
import { npc, meet, free } from './tales.js';
import { P, here, night, quiet, letter, rings, people, bagMesh, solid, gatesAlong } from './kit.js';
import { pillai } from './ch4.js';
import { room, search, picture, pasteFace, SLOT } from './rooms.js';
import { pick as pickLock, dial } from './board.js';
import { disguise, wear, bare } from './wear.js';
import { parade, teaRound, ringRun } from './masks.js';
import { theatre, perform } from './stage.js';
import { nightTrain, blink } from './train.js';
import { mumble, float } from './board.js';
import { pathOf, pathCar } from './kit.js';
import { ease } from './thrill.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
const hush = m => { quiet(m, 0); life.traffic = 0; };
const shoot = (p, at, fov, q, at2, f2, t) => cine.set({ p, at, fov }, { p: q, at: at2 || at, fov: f2 || fov - 4 }, t || 7);
const LAD = () => ladderRoof(-60, -80, 7, 8);
const GAR = () => [live.garage.x, live.garage.z - 3];
const phone = { kind: 'phone' };

// the poster. Not even a good photograph
const FACE = new Image(); FACE.src = 'assets/faces/vetri.webp';
export const poster = (g, w, h) => {
  const s = Math.min(w / 100, h / 140), X = (w - 100 * s) / 2, Y = (h - 140 * s) / 2;
  g.fillStyle = '#b5533c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.strokeStyle = '#8c3a2b'; g.lineWidth = s; g.strokeRect((i % 2 ? -8 : 0) * s + (i * 37 % 11) * 16 * s - 20 * s, (i % 20) * 9 * s, 16 * s, 9 * s); }
  g.save(); g.translate(w / 2, h / 2); g.rotate(-.03); g.translate(-w / 2, -h / 2);
  g.fillStyle = '#f3e6c8'; g.fillRect(X, Y, 100 * s, 140 * s); g.lineWidth = 2 * s; g.strokeStyle = '#17121f'; g.strokeRect(X, Y, 100 * s, 140 * s);
  g.fillStyle = '#d2342a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `400 ${22 * s}px Modak, "Baloo 2"`; g.fillText('WANTED', w / 2, Y + 17 * s);
  if (FACE.complete && FACE.width) { g.save(); g.beginPath(); g.rect(X + 18 * s, Y + 30 * s, 64 * s, 64 * s); g.clip(); g.filter = 'grayscale(1) contrast(1.4)'; const k = 74 * s / FACE.width; g.drawImage(FACE, w / 2 - 37 * s, Y + 26 * s, FACE.width * k, FACE.height * k); g.restore(); }
  g.strokeRect(X + 18 * s, Y + 30 * s, 64 * s, 64 * s);
  g.fillStyle = '#17121f'; g.font = `800 ${8.4 * s}px "Baloo 2"`; g.fillText('R. VETRI, COURIER', w / 2, Y + 104 * s); g.font = `700 ${5.8 * s}px "Baloo 2"`; g.fillText('Yellow jacket. Old scooter. Polite.', w / 2, Y + 114 * s); g.fillText('Do not open the door.', w / 2, Y + 122 * s); g.fillStyle = '#d2342a'; g.font = `800 ${8 * s}px "Baloo 2"`; g.fillText('₹50,000', w / 2, Y + 131 * s);
  g.restore();
};
const bill = (m, x, z, yaw, y) => picture(m, (g, w, h, done) => { const c = document.createElement('canvas'); c.width = 200; c.height = 280; poster(c.getContext('2d'), 200, 280); g.drawImage(c, 14, 14, 172, 252, 0, 0, w, h); done(); }, .7, 1, x, y ?? 2, z, yaw);

// ===================================================================== 1. THIRD FLOOR OF A TWO-FLOOR BUILDING
const HUT = l => { const c = l.l; return { x: c.x, z: c.z, y: l.y1 }; };
const hut = (m, l) => { const h = HUT(l), a = l.yaw, g = bagMesh(m, b => { b.box(0, 0, 0, 3.6, 2.5, 2.8, 0x86b9ad, { id: 1130, k: 9 }); b.box(0, 2.5, 0, 4.1, .16, 3.3, 0xb5533c, { id: 1131 }); b.box(0, 0, 1.42, 1, 2.05, .06, 0x3f7f7a, { id: 1132 }); b.box(1.15, 1, 1.42, .8, .8, .05, 0xffd58a, { k: 2, id: 1133 }); b.cyl(-1.2, 2.6, -.6, .12, 1, 7, 0x4a4f63, { id: 1134 }); b.box(-2.3, 0, .6, .7, .8, .7, 0xb5533c, { id: 1135 }); b.tube([1.7, 2.1, 1.3], [3.2, 2.1, 2.6], .012, 4, 0x17121f, { id: 1136 }); for (let i = 0; i < 4; i++) b.box(1.95 + i * .32, 1.62, 1.52 + i * .28, .26, .46, .03, pick([0xf6f3ec, 0x8ecae6, 0xe9d8a6]), { id: 1137 + i, rot: -.7 }); }); g.position.set(h.x, h.y, h.z); g.rotation.y = a; solid(m, h.x, h.z, 1.8, 1.4, a, h.y, h.y + 2.6); return { ...h, dx: h.x + sin(a) * 1.9, dz: h.z + cos(a) * 1.9, yaw: a }; };
const PILROOM = { w: 8.4, d: 5, name: 'Mr. Pillai’s roof', wall: 0x86b9ad, wall2: 0x4f8a80, put: [['bed', -3.5, -1.4, 0], ['window', -2.05, -2.44, 0, { y: 1.15, w: 1.5, h: 1.15 }], ['telescope', -1.95, -1.7, 0], ['shelf', .1, -2.28, 0, { w: 1.9, h: 2, n: 6, full: 'bottles' }], ['desk', 2.2, -1.98, 0], ['machine', 1.8, -1.95, 0, { y: .78 }], ['chair', 2.2, -1.2, PI], ['shelf', 4.02, -.5, -PI / 2, { w: 2, h: 1.5, n: 5, full: 'shoes' }], ['chess', -.2, .5, 0], ['chair', -.95, .5, PI / 2], ['chair', .55, .5, -PI / 2], ['stove', -3.8, .75, PI / 2], ['radio', 2.75, -1.98, 0, { y: .78 }], ['trunk', 3.1, 1.3, -.35], ['rug', -.2, .5, 0, { w: 2.8, d: 1.8 }], ['bulb', 0, .4, 0], ['plant', -1.02, -2.1, 0], ['clock', 1.5, -2.49, 0, { y: 1.95 }], ['frame', 3.35, -2.48, 0, { y: 1.6, w: .36, h: .5 }]] };
const calendar = (g, w, h, done) => { g.fillStyle = '#fff6e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d2342a'; g.fillRect(0, 0, w, h * .24); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${h * .15}px "Baloo 2"`; g.fillText('JUNE', w / 2, h * .13); g.fillStyle = '#17121f'; g.font = `800 ${h * .075}px "Baloo 2"`; for (let i = 0; i < 30; i++) { const x = w * (.12 + (i + 5) % 7 * .127), y = h * (.34 + Math.floor((i + 5) / 7) * .115); g.fillText(i + 1, x, y); if (i === 8) { g.strokeStyle = '#d2342a'; g.lineWidth = w * .022; for (const r of [.052, .062]) { g.beginPath(); g.ellipse(x, y, w * r * 1.1, h * r, .3, 0, 7); g.stroke(); } } } g.strokeStyle = '#17121f'; g.lineWidth = w * .03; g.strokeRect(0, 0, w, h); done(); };

mission({
  id: 'p1', main: 1, scoped: 1, title: 'Third Floor of a Two-Floor Building', sub: 'Medicine for Mr. Pillai', pay: 0, rep: 60, music: 'tense', endText: 'WANTED', load: ['kamala', 'cop', 'm4', 'rosy'],
  giver: () => { const [x, z] = foot(LAD()); return { x, z, name: 'Mr. Pillai', icon: 'P' }; },
  stages: [
    {
      at: () => { const [x, z] = foot(LAD()); return { x: x + 1, z: z + 1.4, yaw: PI, hour: 20.4, rain: 0 }; }, quiet: 1, run: async m => {
        night(m, 20.4);
        const l = LAD(), [x, z] = foot(l), a = npc(m, 'kamala', [x + 1.6, z + 1], PI, 'Inspector Kamala');
        await m.off();
        await meet(m, a, [
          ['kamala', 'I have no warrant. If I go up that ladder, it is a search.', { do: 'folded' }],
          ['kamala', 'If you go up that ladder, it is a delivery.', { mood: 'sly' }],
          ['vetri', 'Every night for three years. Dry, on time, with a smile.', { mood: 'sad' }],
          ['kamala', 'Then do it once more. I shall be down here, counting pigeons.', { mood: 'calm' }],
          ['vetri', 'It is dark, Inspector.'],
          ['kamala', 'Then it will take me a while.', { mood: 'happy' }],
        ]);
        const h = hut(m, l);
        m.goal('Climb up to Mr. Pillai');
        toast('{x} at the yellow ladder', '', 4);
        m.mark('lad', x, z, { icon: '↑' });
        await m.until(() => P().y > l.y1 - .5 && P().mode === 'foot');
        m.unmark('lad');
        m.goal('Knock');
        await m.at(h.dx, h.dz, 'Knock', { y: l.y1, r: 1.3 });
        S.hit(3);
        shout(P(), 'Mr. Pillai? Udan Couriers!', 2);
        await m.sleep(1.7);
        await narrate('Three years I stood outside this door. He always came out. I never wondered why he never asked me in.', m.dead);
        await fade(1, .4);
      },
    },
    {
      at: () => { const l = LAD(), h = HUT(l); return { x: h.x + sin(l.yaw) * 2.6, z: h.z + cos(l.yaw) * 2.6, y: l.y1, yaw: l.yaw + PI, hour: 20.7, rain: 0 }; }, music: 'stealth', quiet: 1, run: async m => {
        night(m, 20.7);
        await fade(1, .05);
        const R = room(m, 'warm', PILROOM), T = (x, z) => R.at(x, z);
        picture(m, calendar, .5, .66, R.X + 2.75, R.y + 1.45, R.Z - 2.47, 0, { res: 300 });
        picture(m, (g, w, h, done) => { g.fillStyle = '#e9d8a6'; g.fillRect(0, 0, w, h); g.fillStyle = '#5cc3cf'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .7); g.bezierCurveTo(w * .3, h * .55, w * .6, h * .9, w, h * .5); g.lineTo(w, h); g.fill(); g.strokeStyle = '#17121f'; g.lineWidth = w * .012; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(w * (.1 + i * .13), h * .08); g.lineTo(w * (.06 + i * .13), h * .6); g.stroke(); } for (const y of [.2, .36, .5]) { g.beginPath(); g.moveTo(w * .04, h * y); g.lineTo(w * .95, h * y); g.stroke(); } for (let i = 0; i < 26; i++) { g.fillStyle = '#d2342a'; g.beginPath(); g.arc(w * (.08 + (i * 37 % 86) / 100), h * (.1 + (i * 23 % 52) / 100), w * .016, 0, 7); g.fill(); g.stroke(); } g.strokeRect(0, 0, w, h); done(); }, 1.1, .8, R.X - 3.3, R.y + 1.35, R.Z - 2.47, 0, { res: 220 });
        fade(0, .5);
        const one = (it, cam, L, after) => ({ ...it, run: async (q, n, have) => { await m.scene(async () => { R.peek(...cam); await m.lines(L); }); return after?.(q, n, have); } });
        m.st.have = {};
        P().man.hidden = false;
        await search(m, R, [
          one({ at: [-3.25, .75], y: 1.2, name: 'The kettle' }, [-3.8, 1.05, .8, { a: 1.1, d: 1 }], [['vetri', 'Still hot. Two cups. One of them is mine: it has a kite on it.', { mood: 'worry' }], ['vetri', 'He was expecting me. He was only not expecting to STAY.', { mood: 'worry' }]]),
          one({ at: [.1, -1.75], y: 1.6, name: 'The medicine', clue: 1, r: 1.2 }, [.1, 1.2, -2.2, { d: 1.05, a: .2, up: .2 }], [['vetri', 'All of it. Every bottle I ever brought him.', { mood: 'shock' }], ['vetri', 'Full. Sealed. Three years, and he never opened ONE.', { mood: 'shock' }], ['vetri', 'And under the label there is another label. It is not a dose. It is an amount.', { mood: 'worry' }]], () => { toast('Medicine that was never medicine', 'gold', 3); }),
          { at: [-1.95, -1.25], y: 1.3, name: 'The telescope', clue: 1, note: 'Three marks on one brass ring', run: async () => {
            await m.scene(async () => {
              R.peek(-1.95, 1.05, -1.7, { d: 1.1, a: .6 });
              await m.lines([['vetri', 'Three little scratches on the ring. Three places it likes to stop.']]);
              const C = document.createElement('div'); C.className = 'scope'; document.body.append(C);
              const off = () => C.remove(); m.un.push(off);
              G.indoors = '';
              S.clunk(); cine.set({ p: [ILIGHT.x - 50, 44, ILIGHT.z - 250], at: [ILIGHT.x, 36, ILIGHT.z], fov: 17 }, null, 4);
              await m.lines([['vetri', 'One: the island. He could see it was lit before I had finished climbing down.', { mood: 'worry' }]]);
              S.clunk(); cine.set({ p: [live.light.x - 150, 46, live.light.z - 160], at: [live.light.x, 41, live.light.z], fov: 15 }, null, 4);
              await m.lines([['vetri', 'Two: Joseph Thatha. “It was dark last night. You did not notice?”', { mood: 'sad' }]]);
              S.clunk(); const hy = ground(live.home.x, live.home.z, 60, .3), W = bagMesh(m, b => { for (const s of [-2.2, 2.2]) b.cyl(s, 0, 0, .04, 2, 6, 0x6d4c35, { id: 1140 }); b.tube([-2.2, 1.9, 0], [2.2, 1.9, 0], .012, 4, 0x17121f, { id: 1141 }); [[-1.5, 0xf7a516], [-.6, 0xf6f3ec], [.2, 0xf7a516], [1, 0x4f7cac], [1.7, 0xd2342a]].forEach(([x, c], i) => { b.box(x, 1.15, 0, .5, .75, .04, c, { id: 1142 + i }); if (i !== 3) for (const s of [-1, 1]) b.box(x + s * .32, 1.6, 0, .2, .26, .04, c, { id: 1142 + i, rot: 0 }); }); });
              W.position.set(live.home.x, hy, live.home.z); W.rotation.y = .3;
              cine.set({ p: [live.home.x + 5, hy + 7, live.home.z - 24], at: [live.home.x, hy + 1.3, live.home.z], fov: 17 }, null, 4);
              await m.lines([['vetri', 'Three. That is… that is my terrace. That is my WASHING.', { mood: 'shock' }]]);
              off(); G.indoors = 'Mr. Pillai’s roof';
            });
          } },
          one({ at: [3.4, -.5], y: 1.3, name: 'The shoes', clue: 1, r: 1.2 }, [3.95, .85, -.5, { a: -1.2, d: 1.15, up: .5 }], [['vetri', 'Thirty pairs. One for every year, and not a speck of mud on any of them.', { mood: 'worry' }], ['vetri', '“Very polite. Very clean shoes.” Thomas never forgot them.', { mood: 'angry' }], ['vetri', 'A man who lives on a roof does not walk in mud. Other people do that for him.', { mood: 'sad' }]]),
          one({ at: [-.2, 1.1], y: 1, name: 'The chess game' }, [-.2, .62, .5, { d: .95, a: .35, up: .75 }], [['vetri', 'One chair is worn smooth. The other has dust on it.', { mood: 'sad' }], ['vetri', 'He plays both sides. And there is a note under the white king: “Your move, kanna.”', { mood: 'worry' }]]),
          one({ at: [2.75, -1.45], y: 1.55, name: 'The calendar', clue: 1 }, [3, 1.75, -2.45, { d: 1, a: -.1, up: 0 }], [['vetri', 'June. Always June. He never turned the page.', { mood: 'worry' }], ['vetri', 'The ninth has a ring round it. Two rings.', { mood: 'worry' }]], (q, n, have) => { have.date = 1; }),
          one({ at: [1.8, -1.35], y: 1.4, name: 'The typewriter' }, [1.8, 1, -1.95, { d: .95, a: .3, up: .4 }], [['vetri', '“The village is to be moved, for its safety. Please put out the light, for one night.”', { mood: 'angry' }], ['vetri', 'He kept a copy. People like him always keep a copy.', { mood: 'angry' }]]),
          { at: [2.75, 1.75], y: 1, name: 'The trunk', clue: 1, r: 1.35, run: async (q, n, have) => {
            if (!have.said) { have.said = 1; await m.scene(async () => { R.peek(3.05, .45, 1.45, { d: 1.2, a: -.3, up: .55 }); await m.lines([['vetri', 'Four wheels, four numbers. Now, what would HE never forget?']]); }); }
            const ok = await dial(m, '0906', { title: 'THE TRUNK', color: '#3d5a80', hint: have.date ? 'The ninth of June… day first, then month' : 'A date, perhaps? Look around the room', wrong: () => { have.w = (have.w || 0) + 1; if (have.w === 3) toast('The calendar: the 9th of June. 0 9 0 6', '', 6); } });
            if (!ok) return false;
            await m.scene(async () => {
              R.peek(3.05, .5, 1.4, { d: 1.05, a: -.25, up: .7 });
              await m.lines([['vetri', 'Paper. Tied up with red ribbon. A bundle for every month.', { mood: 'worry' }]]);
            });
            await letter(m, ['*1,096 receipts.*', '“One bottle. Received with thanks.”', 'Sealed cap: guards’ wages. Blue cap: the harbour clerk. Red cap: the ship.', 'Every one of them signed. Same pen, same hand: *R. Vetri.*'], { head: 'Delivered by', sign: 'Dry, on time, and with a smile' });
            await m.scene(async () => { cine.near(P(), 8, 1, 1.62, { fov: 26 }); await m.lines([['vetri', '…I carried it.', { mood: 'shock' }], ['vetri', 'All of it. The guards, the ship, the dark. It went up that ladder in MY bag.', { mood: 'sad' }]]); });
          } },
        ], { goal: 'Look around. Who was he?', label: 'Clues' });
        // and then the telephone, which has been waiting politely
        S.ring();
        m.goal('Answer the telephone on the desk');
        const [tx, tz] = T(2.4, -1.35); let rt = 0;
        const u = m.tick(dt => { if ((rt -= dt) < 0) { rt = 2.1; S.ring(); } });
        await m.at(tx, tz, 'Answer it', { r: 1.2, y: R.y });
        u();
        await m.scene(async () => {
          P().man.layer('call', 'phoneR', 'r3');
          cine.near(P(), 14, 1.35, 1.62, { fov: 30 });
          await m.lines([
            ['pillai', 'Good evening, kanna. You are eleven minutes late. The kettle will be cold.', phone],
            ['vetri', 'Mr. Pillai.', { mood: 'worry' }],
            ['pillai', 'After three years, I think you may call me Vasudevan.', phone],
            [() => cine.near(P(), -16, 1.05, 1.6, { fov: 27 })],
            ['vetri', 'You were never ill.', { mood: 'angry' }],
            ['pillai', 'I was never anything. That is the whole art of it. Nobody looks up, Vetri. Not once in thirty years.', phone],
            ['vetri', 'I climbed up here every NIGHT.', { mood: 'angry' }],
            ['pillai', 'And I asked you every night whether you had noticed the lighthouse. And you said: “I notice potholes, sir.” I was fond of that.', phone],
            ['pillai', 'You have lit my lamp. It was beautifully done. But now people will ask who paid for the dark, and I have had to give them an answer.', phone],
            [() => cine.near(P(), 6, .85, 1.6, { fov: 24 })],
            ['pillai', 'It has your handwriting.', phone],
            [() => { S.whistle(P().x + 20, P().z); }],
            ['vetri', 'This town knows me. Every door in it knows me.', { mood: 'angry' }],
            ['pillai', 'No, kanna. It knows a jacket.', phone],
          ]);
          S.clunk();
          P().man.layer('call', null);
        });
        await fade(1, .35);
      },
    },
    {
      at: () => { const l = LAD(), h = HUT(l); return { x: h.x + sin(l.yaw) * 2.8, z: h.z + cos(l.yaw) * 2.8, y: l.y1, yaw: l.yaw, hour: 21.2, rain: 0 }; }, music: 'chase', quiet: 1, run: async m => {
        night(m, 21.2);
        m.noBike = 1;
        const l = LAD(), h = hut(m, l), a = l.yaw, k = m.actor('kamala', h.x + sin(a) * 4.6 - cos(a) * .6, h.z + cos(a) * 4.6 + sin(a) * .6, a + PI, { y: l.y1 });
        P().put(h.x + sin(a) * 2.8, h.z + cos(a) * 2.8, a, l.y1);
        fade(0, .35);
        await m.scene(async () => {
          cine.two(P(), k, { d: 2.7 });
          await m.lines([
            ['kamala', 'The station had a call. A very respectable voice. The courier, it said. The receipts. The roof. It even told them which ladder.', { mood: 'angry' }],
            ['vetri', 'The receipts are real. I signed every one.', { mood: 'sad' }],
            [() => cine.over(P(), k, { fov: 32 })],
            ['kamala', 'I know you did. I watched your face come out of that door.', { mood: 'sad' }],
            ['kamala', 'There are four constables on the way up, and I am obliged to arrest whoever I find on this roof.', { mood: 'worry' }],
            [() => { k.want = a; cine.near(k, 20, 1.6, 1.6, { fov: 30 }); }],
            ['kamala', 'So I am going to turn round and count the steps of this ladder. I believe there are fourteen. I am not fast.', { mood: 'calm' }],
          ]);
        });
        k.face({ x: k.x + sin(a), z: k.z + cos(a) });
        const say = [[.6, 0], ['kamala', 'One.', { auto: true }], [.7, 0], ['kamala', 'Two.', { auto: true }], [.7, 0], ['kamala', 'Three. A nice solid step, three.', { auto: true }], [.7, 0], ['kamala', 'Four.', { auto: true }], [.6, 0], ['kamala', 'Five. Five wobbles.', { auto: true }], [.8, 0], ['kamala', 'Six… was that a KITE?', { auto: true }], [.8, 0], ['kamala', 'Seven.', { auto: true }], [1, 0], ['kamala', 'Eight. I shall have to start again.', { auto: true }]];
        m.chat(say.map(q => typeof q[0] === 'number' ? q : [q[0], q[1], { ...q[2], kind: '', actor: k }]));
        m.goal('Off the roof, before she gets to fourteen!');
        toast('Run off the edge, then {a} again in the air for the kite', '', 5);
        P().kiteOk = true;
        const T = m.timer(15, 'She counts to fourteen'); T.end = () => m.fail('Fourteen. She really does have to turn round now');
        m.mark('go', h.x - 11, h.z + 4, { y: l.y1 + 3, gps: false, color: '#8fd6ea' });
        await m.until(() => P().mode === 'glide' || P().y < l.y1 - 2.2);
        T.stop();
        m.unmark('go');
        if (P().mode !== 'glide') { P().y = l.y1 + 1; P().startGlide({ yaw: -1.35, v: 12 }); }
        P().stay = true;
        m.un.push(() => { P().stay = false; });
        await rings(m, RINGS1.map(([x, z, y]) => ({ x, z, y, r: 7.5, up: 7.5 })), { land: 60, why: 'You came down among the constables', goal: (i, n) => `Over the roofs! ${i + 1} of ${n}` });
        await m.until((dt, q) => P().mode !== 'glide' || q > 14);
        await m.sleep(.5);
        await fade(1, .4);
      },
    },
    {
      at: { x: -204, z: 20, yaw: PI, hour: 23.4, rain: .4 }, music: 'tender', quiet: 1, run: async m => {
        night(m, 23.4, .4);
        hush(m);
        await fade(1, .1);
        P().put(-206, 88, 0);
        await m.page(async () => {
          fade(0, .3);
          await m.panel(1.5, 2.5, 38, 95, '', 1.6, { art: poster });
          shoot([-196, 5.4, 70], [-212, 2.4, 92], 44, [-198, 4.6, 74]);
          await m.panel(41, 2.5, 57.5, 46, 'By midnight it was on every wall from the Fish Market to the Tank. It was not even a good photograph.', 6);
          shoot([live.home.x - 7, 13, live.home.z - 6], [live.home.x, 11, live.home.z], 40, [live.home.x - 6, 12.4, live.home.z - 5]);
          await m.panel(41, 50.5, 57.5, 47, 'Three years I had wondered whether anybody noticed me. Now they all would. For exactly the wrong thing.', 7, { cy: 1 });
        });
        await fade(1, .3);
        G.lockHour = false;
      },
    },
  ],
  then() { G.s.flags.wanted = 1; const [x, z] = GAR(); P().put(x + 2, z - 2, PI); fade(0, .5); bikeAt(x - 2, z - 2, PI); message('rosy', 'Do NOT come home. There are two policemen in my kitchen. I am feeding them. By nine o’clock neither of them will be able to run.'); message('biju', 'Boss. Come in by the back. Knock like a person who is not you.'); },
});
const RINGS1 = [[-128, -116, 13], [-148, -104, 14], [-170, -96, 15], [-196, -96, 14.5], [-222, -78, 14], [-236, -50, 12], [-240, -22, 8.5]];

// ===================================================================== 2. NOBODY LOOKS AT THE TRUMPET
const WED = { via: [[-250, 30], [-92, -12], [-92, -56]], end: [-92, -50] };
mission({
  id: 'p2', main: 1, scoped: 1, title: 'Nobody Looks at the Trumpet', sub: 'One wedding, nine musicians, five constables', pay: 1200, rep: 70, music: 'comic', endText: 'BAJAO!', load: ['biju', 'cop', 'm1', 'm2', 'm3', 'm5', 'm6', 'w1', 'w3', 'w4', 'w5'],
  giver: () => ({ x: GAR()[0], z: GAR()[1], name: 'Biju’s Garage', icon: 'B' }),
  stages: [
    {
      at: () => ({ x: GAR()[0] + 1.6, z: GAR()[1] - 2, yaw: 0, hour: 17.6, rain: 0 }), quiet: 1, run: async m => {
        night(m, 17.6);
        await m.off();
        const [x, z] = GAR(), a = npc(m, 'biju', [x, z], PI, 'Biju');
        await meet(m, a, [
          ['biju', 'Boss! You are FAMOUS! They have made your nose a little bit big, but otherwise it is a beautiful likeness.', { do: 'talk1', mood: 'happy' }],
          ['vetri', 'Where is Toofan?', { mood: 'worry' }],
          ['biju', 'Under the mangoes. I have disguised him. He is a fruit stall.', { mood: 'sly' }],
          ['vetri', 'He is leaking.'],
          ['biju', 'That is JUICE, boss.'],
          ['vetri', 'I need to find out where Pillai keeps his paper. Somebody carried it. Somebody filed it.', { mood: 'angry' }],
          ['biju', 'Blue Crescent! There is a boy there, assistant to an assistant. He is marrying Saroja Aunty’s daughter. Tonight. The whole town is going.', { do: 'talk1' }],
          ['vetri', 'The whole town has my face on a wall, Biju. There are five constables between here and that wedding. How do I walk past five constables?', { mood: 'worry' }],
          [() => { S.pick(); }],
          ['biju', 'LOUDLY, boss.', { mood: 'happy', do: 'happy' }],
        ]);
        await fade(1, .3);
        disguise(m, 'band');
        stand(x, z - 3, PI);
        await m.scene(async () => { fade(0, .3); cine.near(P(), 14, 1.5, 1.6, { fov: 30, ang2: -10, d2: 1.2 }); await m.sleep(.7); await m.lines([['vetri', 'I look like a biscuit tin.', { mood: 'worry' }], ['biju', 'You look like NOBODY, boss. That is the beauty of it. In forty years, nobody has ever looked at the trumpet.', { mood: 'happy' }]]); });
        await fade(1, .3);
      },
    },
    {
      at: { x: -252, z: 24, yaw: PI, hour: 18.4, rain: 0 }, quiet: 1, run: async m => {
        night(m, 18.4);
        hush(m);
        await fade(1, .1);
        disguise(m, 'band');
        const C = [[34, -5.6], [74, 6.4], [112, -6.6], [150, 6.6], [186, -6.4], [214, 6.2]];
        for (const [x, z, yaw] of [[-240, -1.6, PI], [-176, -21.4, 0], [-128, -4.4, PI]]) bill(m, x, z, yaw);
        setTimeout(() => fade(0, .4), 60);
        m.chat([[6, 0], ['biju', 'Left foot, boss! No, the OTHER left foot!', { auto: true }], [26, 0], ['biju', 'I am at the back with the cake. If anybody asks, I am the cake’s cousin.', {}], [30, 0], ['biju', 'That one is eating a samosa! Go now! Go while he is EATING!', {}], [24, 0], ['biju', 'I can see the lights! I can smell the biryani! Do not stop now, boss!', {}]]);
        const { band } = await parade(m, { via: WED.via, cops: C, bpm: 100, v: 1.75, lvl: clamp(.45 - m.fails * .1, .1, 1), goal: 'Stay in your ring. Blow on the beat' });
        void band;
        word('WE HAVE ARRIVED!', undefined, 0, 0, '#ffd23f', 2.2);
        S.win();
        await m.sleep(1.2);
        await fade(1, .35);
      },
    },
    {
      at: { x: -92, z: -50, yaw: PI, hour: 20, rain: 0 }, quiet: 1, run: async m => {
        night(m, 20);
        hush(m);
        await fade(1, .1);
        disguise(m, 'band');
        const q = free(-86, -56, .5), g = m.actor('m5', q.x, q.z, PI * .9, { tint: { 2: '#f6e7c1', 5: '#d2342a', 3: '#f6f3ec' } }); g.nm = 'The groom'; wear(g.man, 'crown', { s: .92 });
        const w = m.actor('w5', q.x + 1.9, q.z + .6, PI, {}); w.nm = 'Saroja';
        const F = people(m, [['w1', q.x - 3, q.z + 2.6, 2.6, 'dance1', { 2: '#e0218a' }], ['m3', q.x - 1.4, q.z + 3.6, PI, 'dance2', { 2: '#14a39a' }], ['w3', q.x + 3.6, q.z + 3.2, -2.6, 'dance3', { 2: '#f7a516' }], ['m6', q.x + 4.8, q.z + 1.4, -2, 'happy', { 2: '#3a86ff' }], ['w4', q.x - 4.6, q.z + .8, 1.6, 'dance1', { 2: '#ffd23f' }]]);
        const fx = f => { for (let i = 0; i < 14; i++) f.quad(q.x - 7 + i * 1.1, 4.4 + sin(i * .8) * .3, q.z + 4.6, .34, .34, 0, [[1, .3, .25], [1, .85, .3], [.3, 1, .6], [.4, .7, 1]][i % 4], .7 + .3 * sin(G.time * 5 + i)); };
        G.fxq.push(fx);
        P().put(q.x - .2, q.z - 1.9, 0);
        fade(0, .4);
        await m.scene(async () => {
          cine.two(P(), g, { d: 2.9 });
          await m.lines([
            ['m5', 'Please! Not the trumpet again! I have a headache in the shape of a trumpet!', { actor: g, name: 'The groom', do: 'talk1', mood: 'worry' }],
            ['vetri', 'Congratulations. One question. Where does Mr. Pillai keep his paper?', { mood: 'calm' }],
            [() => cine.near(g, 14, 1.4, 1.6, { fov: 30 })],
            ['m5', 'WHO? I only make photocopies! I am an assistant to an ASSISTANT!', { actor: g, name: 'The groom', mood: 'shock' }],
            ['vetri', 'Who was he, to Blue Crescent?'],
            ['m5', '…We thought we were paying him to help us. Then one day I did the filing. WE were paying HIM. Rent. On everything. The office. The mill. The chairs.', { actor: g, name: 'The groom', mood: 'worry' }],
            ['m5', 'He came to my interview. He asked me one question. “When you walk into a room, do you ever look up?” I said no, sir. He said, “Good boy.”', { actor: g, name: 'The groom', mood: 'worry' }],
            [() => cine.over(P(), g, { fov: 34 })],
            ['m5', 'It all goes to the Registry Office. The basement. But you will not get in. Nobody at the Registry does ANYTHING before tea.', { actor: g, name: 'The groom' }],
            ['vetri', 'Then I will bring tea.', { mood: 'sly' }],
          ]);
          cine.two(P(), w, { d: 2.7, side: -1 });
          w.face(P());
          await m.lines([
            ['w5', 'You. Trumpet.', { actor: w, name: 'Saroja', mood: 'calm' }],
            ['vetri', '…Madam?', { mood: 'worry' }],
            [() => cine.near(w, 12, 1.35, 1.6, { fov: 29 })],
            ['w5', 'Once a boy drove me across this town with eleven hours of cake on my knees. In a borrowed auto. He took the corners like he was carrying a baby.', { actor: w, name: 'Saroja', mood: 'calm' }],
            ['w5', 'They say he is a thief. I say: a thief takes corners FASTER.', { actor: w, name: 'Saroja', mood: 'happy' }],
            [() => cine.near(P(), -14, 1.2, 1.6, { fov: 27 })],
            ['vetri', '…Thank you, madam.', { mood: 'sad' }],
            ['w5', 'I did not see you. Now sit down and eat something, whoever you are not.', { actor: w, name: 'Saroja', mood: 'happy' }],
          ]);
        });
        for (const a of F) void a;
        await narrate('One person. It is a strange thing. The whole town had stopped saying hello, and one person was enough.', m.dead);
        G.lockHour = false;
        await fade(1, .3);
      },
    },
  ],
  then() { bare(P().man); P().dress(); const [x, z] = GAR(); P().put(x + 2, z - 2, PI); bikeAt(x - 2, z - 2, PI); fade(0, .5); message('biju', 'Boss, the bandmaster wants to know if you are free on the 14th. He says you were terrible, but on time.'); },
});

// ===================================================================== 3. TWO SUGARS
const REG_DOOR = () => [44, -20.6]; // on the pavement, in front of the wall and not in it
const REGHALL = { w: 13.6, d: 8.4, h: 3.4, name: 'The Registry Office', wall: 0xd8c08a, wall2: 0xa3794a, floor: 0xc9b79c, floor2: 0x9f8f78, cam: { dist: 10.9, up: 5.9, fov: 42, k: .3, ty: 1 }, start: [-5.6, 2.8], yaw: PI / 2, light: .72,
  put: [['counter', -6, -2.2, PI / 2, { w: 2.6 }], ['stove', -6.4, .3, PI / 2], ['shelf', -3.6, -3.98, 0, { w: 2.2, h: 2.1, full: 'files' }], ['shelf', -1.2, -3.98, 0, { w: 2.2, h: 2.1, full: 'files' }], ['pigeon', 2.1, -4, 0, { w: 2.6 }], ['shelf', 5.2, -3.98, 0, { w: 2.4, h: 2.1, full: 'files' }], ['cabinet', 6.5, -3.7, 0], ['cabinet', 6.5, 3.4, -PI / 2, { n: 3 }], ['clock', 3.9, -4.17, 0, { y: 2.6 }], ['window', .45, -4.16, 0, { y: 1.5, w: 1, h: 1.1, c: 0x8fd6ea, moon: 0, cc: 0xf7a516 }], ['plant', 6.5, 1.6, 0],
    ['desk', -2.6, -1.3, 0], ['desk', 3, -1.4, 0], ['desk', -2.4, 2.5, 0], ['desk', 3.6, 2.5, 0], ['desk', .4, .3, 0, { w: 1.4 }], ['machine', .1, .25, 0, { y: .78 }], ['machine', .8, .25, 0, { y: .78 }]] };
const sitAt = (R, id, x, z, yaw, tint) => { const a = R.actor(id, x, z, yaw, { ghost: 1, ...(tint ? { tint } : {}) }); a.brain = null; a.free = 1; a.fy = R.y; a.play('sit', { at: rr(0, 3) }); return a; };
mission({
  id: 'p3', main: 1, scoped: 1, title: 'Two Sugars', sub: 'Nobody at the Registry does anything before tea', pay: 1300, rep: 74, music: 'comic', endText: 'KEEP THE CHANGE', load: ['pintu', 'cop', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'w1', 'w2', 'w3', 'chhaya'],
  giver: () => ({ x: REG_DOOR()[0], z: REG_DOOR()[1], name: 'The Registry Office', icon: 'R' }),
  stages: [
    {
      at: () => ({ x: REG_DOOR()[0] - 1.6, z: REG_DOOR()[1] - 1, yaw: 0, hour: 10.6, rain: 0 }), quiet: 1, run: async m => {
        night(m, 10.6);
        await m.off();
        const a = npc(m, 'pintu', [REG_DOOR()[0] - .5, REG_DOOR()[1] - 1.7], 0, 'Pintu');
        await meet(m, a, [
          ['pintu', 'I know who you are.', { do: 'folded', mood: 'sly' }],
          ['vetri', 'I am a lamp post.', { mood: 'worry' }],
          ['pintu', 'You are Vetri Anna. You pulled me off the canal steps. My shoes got WET. I am not telling ANYBODY. I have told only four people.', { mood: 'happy' }],
          ['vetri', 'What are you doing outside the Registry with a kettle?'],
          ['pintu', 'I am the tea boy. Tuesdays and Thursdays. You want to go in? You can be me. I have homework.', { do: 'shrug' }],
          ['vetri', 'And my face?'],
          ['pintu', 'Nobody looks at the tea boy’s FACE. I have had a moustache drawn on since March.', { mood: 'happy' }],
          ['pintu', 'Rules! Do not run, the glasses fall. If the man with the bell rings, give him tea. If people stare, give THEM tea. And never stand and listen with an empty tray. That is how they caught Suresh.', { do: 'talk1', mood: 'angry' }],
          ['vetri', 'What happened to Suresh?'],
          ['pintu', 'He is a lawyer now.', { mood: 'sad' }],
        ]);
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: REG_DOOR()[0], z: REG_DOOR()[1], yaw: 0, hour: 11, rain: 0 }), quiet: 1, run: async m => {
        night(m, 20);
        await fade(1, .05);
        disguise(m, 'chai');
        const R = room(m, 'hall', REGHALL);
        const T = [
          { at: [-2.6, -1.3], need: 1, who: [sitAt(R, 'm1', -3.2, -2.1, .4), sitAt(R, 'm6', -1.9, -2.1, -.3)], lines: [[0, 'Basement, shelf nine. Everything of the old man’s goes to shelf nine.'], [1, 'Who goes down there?'], [0, 'Nobody. Two cages and a safe. One man has the keys, and he goes home at six.'], [1, 'And the night guard?'], [0, 'Every half minute he walks from the stairs to the wall. You could set a clock by him. He sets his by us.']] },
          { at: [3, -1.4], need: 1, who: [sitAt(R, 'm3', 2.4, -2.2, .4, { 2: '#23232b' }), sitAt(R, 'm5', 3.7, -2.2, -.3, { 2: '#0a2a66' })], lines: [[0, 'The paper is signed. Udan Couriers closes tomorrow. At noon.'], [1, 'Forty years! On what grounds?'], [0, 'He owns the building. He has always owned the building.'], [1, 'And the old lady never knew?'], [0, 'She thought the rent was an argument. It was. She was losing it.']] },
          { at: [-2.4, 2.4], need: 1, who: [sitAt(R, 'w1', -3, 1.7, .4), sitAt(R, 'w3', -1.8, 1.7, -.4)], lines: [[0, 'Mr. Pillai sent flowers again. Every birthday, thirty years.'], [1, 'He remembered my mother’s operation. He remembers everybody.'], [0, 'And that boy stole from him! The one with the jacket.'], [1, '…He used to bring our letters. He never once bent a corner.'], [0, 'I know. That is what is so terrible.']] },
          { at: [3.6, 2.4], rings: 1, who: [sitAt(R, 'm4', 3.6, 1.7, 0, { 2: '#6d4c35' })], lines: [[0, 'Form 9 in triplicate.'], [0, 'And a copy of the triplicate.'], [0, 'Where is my BLUE pen?']] },
          { at: [5.7, 0], who: [sitAt(R, 'cop', 6.1, -.6, -.6)], lines: [[0, 'Zzz… samosa… zzz…'], [0, 'Zzz… halt… in the name of… zzz…']] },
        ];
        sitAt(R, 'w2', .4, -.45, 0);
        setTimeout(() => fade(0, .4), 40);
        if (!m.fails) toast('Stand by a table to hear it. If they stare, serve tea', '', 5);
        let first = 0;
        await teaRound(m, R, T, { counter: [-5.1, -2.2], bells: 1, bell: 16, lvl: clamp(.5 - m.fails * .13, 0, 1), goal: 'Serve tea. Listen at the gold rings', heard: q => { if (!first++) toast('Got it. Two more tables', 'gold', 3); } });
        S.win();
        m.goal('Leave. Slowly. Like a tea boy');
        await m.goTo(...R.at(-5.9, 3), { r: 1.2, foot: 1, y: R.y });
        await m.scene(async () => { cine.near(P(), 12, 1.4, 1.62, { fov: 30 }); await m.lines([['m4', 'BOY!', { name: 'The head clerk', actor: T[3].who[0], kind: 'shout' }], ['vetri', '…Sir?', { mood: 'worry' }], [() => cine.near(T[3].who[0], 14, 1.4, 1.3, { fov: 32 })], ['m4', 'Best tea in eleven years. What is your name?', { name: 'The head clerk', actor: T[3].who[0], mood: 'happy' }], [() => cine.near(P(), -10, 1.2, 1.62, { fov: 28 })], ['vetri', 'Suresh, sir.', { mood: 'sly' }]]); });
        await fade(1, .35);
      },
    },
    {
      at: () => ({ x: REG_DOOR()[0], z: REG_DOOR()[1] - 2, yaw: PI, hour: 12.4, rain: 0 }), music: 'tender', quiet: 1, run: async m => {
        night(m, 12.4);
        disguise(m, 'chai');
        P().put(REG_DOOR()[0], REG_DOOR()[1] - 2, PI);
        await fade(0, .4);
        await m.phone('chhaya', [['chhaya', 'Two cages and a safe. The boy with the kettle told me. He has told eleven people.', { mood: 'sly' }], ['vetri', 'Can you open them?'], ['chhaya', 'I can open them in my sleep. But I am one metre fifty and I cannot reach shelf nine. YOU are going to open them.'], ['vetri', 'I have never picked a lock in my life.', { mood: 'worry' }], ['chhaya', 'You have delivered to four thousand doors. You have been polite to every one of them. That is most of it.']]);
        G.lockHour = false;
      },
    },
  ],
  then() { bare(P().man); P().dress(); message('chhaya', 'After dark. The shed behind the ice factory. Bring two hairpins and your patience. I have only got the pins.'); },
});

// ===================================================================== 4. EVERY LOCK IS A PERSON
const SHED = () => { const q = free(-92, 232, .6); return [q.x, q.z]; };
const DEN = { w: 6.6, d: 4.4, h: 2.7, name: 'Behind the ice factory', wall: 0x6b5b7a, wall2: 0x41306e, floor: 0x7a6a5a, floor2: 0x55493d, light: 1.35, cam: { dist: 7.2, up: 3.6, fov: 40 }, put: [['shelf', -1.6, -1.98, 0, { w: 2.2, h: 1.9 }], ['bed', -2.75, .5, 0, { c: 0xe0218a }], ['table', .7, -1.35, 0, { w: 1.9, d: .8 }], ['stool', .7, -.55, 0], ['crates', 2.6, -1.4, .2], ['frame', .6, -2.18, 0, { y: 1.5 }], ['frame', 1.3, -2.18, 0, { y: 1.65, w: .34, h: .46 }], ['bulb', .7, -.9, 0, { h: 2.1, c: 0xd2342a }], ['stove', 2.9, .9, -PI / 2], ['rug', 0, .8, 0, { c: 0x41306e, c2: 0xe0218a }]] };
const VAULT = { w: 17, d: 9.4, h: 3, name: 'The Registry, below', wall: 0x5a6a86, wall2: 0x3b4660, floor: 0x7d8496, fk: 4, light: 1, cam: { dist: 11, up: 6, fov: 43, k: .62, ty: .9 }, start: [7.2, -1.4], yaw: 0,
  put: [['bars', -6.9, .4, 0, { w: 3 }], ['bars', -2.85, .4, 0, { w: 2.8 }], ['bars', -1.45, -.65, PI / 2, { w: 2 }], ['bars', -1.45, -3.95, PI / 2, { w: 1.4 }], ['bars', 2.15, .4, 0, { w: 7.2 }], ['bars', 5.7, -2.15, PI / 2, { w: 5 }],
    ['shelf', -6.6, -2, 0, { w: 2.2, h: 1.9, full: 'files' }], ['shelf', -3.4, -2.5, 0, { w: 2, h: 1.9, full: 'files' }], ['cabinet', -8.1, -4.3, 0], ['cabinet', -7.5, -4.3, 0], ['crates', -2.3, -4, .3],
    ['shelf', .7, -1.5, 0, { w: 2.2, h: 1.9, full: 'files' }], ['shelf', 3.9, -1.5, 0, { w: 2, h: 1.9 }], ['pigeon', 2.3, -4.52, 0, { w: 2.6, fill: 0 }], ['safe', 4.9, -4.2, 0], ['cabinet', -.8, -4.3, 0], ['cabinet', -.2, -4.3, 0],
    ['desk', 7.3, -3.9, 0], ['chair', 7.3, -3.1, PI], ['bulb', 7.2, -1, 0], ['bulb', -4.5, 1.6, 0, { c: 0x4a4f63 }], ['bulb', 1.8, 1.6, 0, { c: 0x4a4f63 }],
    ['boxes', -5.4, 2.9, 0, { w: 3 }], ['boxes', -.6, 2.9, 0, { w: 3 }], ['boxes', 4.2, 2.9, 0, { w: 3 }]] };
mission({
  id: 'p4', main: 1, scoped: 1, title: 'Every Lock Is a Person', sub: 'Two cages, a safe, and a man who walks like a clock', pay: 1500, rep: 78, music: 'stealth', endText: 'CLICK', load: ['chhaya', 'guard', 'rosy'],
  giver: () => ({ x: SHED()[0], z: SHED()[1], name: 'Chhaya’s shed', icon: 'C' }),
  stages: [
    {
      at: () => ({ x: SHED()[0] + 1.2, z: SHED()[1] + 1, yaw: PI, hour: 21, rain: .3 }), quiet: 1, run: async m => {
        night(m, 21);
        await m.off();
        await fade(1, .3);
        const R = room(m, 'cool', DEN), a = R.actor('chhaya', 1.5, -.55, -.9);
        R.put(-.1, .2, PI * .8);
        a.face(P(), true);
        fade(0, .4);
        await m.scene(async () => {
          cine.two(P(), a, { d: 2.4 });
          await m.lines([
            ['chhaya', 'Welcome to my office. Do not touch anything. Everything here belongs to somebody.', { do: 'folded', mood: 'sly' }],
            ['vetri', 'That is a lot of locks.'],
            ['chhaya', 'People throw them away when they lose the key. Imagine. It is the LOCK that did nothing wrong.', { mood: 'angry' }],
            [() => cine.over(P(), a, { fov: 33 })],
            ['chhaya', 'Now listen. Every lock is a person. It wants to open. That is all it was made for. It is only waiting for somebody to be patient with it.', { mood: 'calm' }],
            ['vetri', 'That is not true of people.', { mood: 'sad' }],
            ['chhaya', '…You have had a bad week. Sit. Take a pin.', { mood: 'sad' }],
          ]);
        });
        const say = (t, o) => m.chat([[.1, 0], ['chhaya', t, { auto: true, kind: '', actor: a, ...(o || {}) }]]);
        m.goal('Pick the practice lock');
        say('Move along the pins. Only ONE of them pushes back. When it shivers, that is the one.');
        await pickLock(m, { pins: 3, tol: .13, quiet: false, title: 'A BICYCLE LOCK', hint: right => say(right ? 'Too high, or too low. Lift it till the crack meets the gold line. THEN set it.' : 'Not that one. That one is only being polite. Find the one that shivers.') });
        word('CLICK!', undefined, 0, 0, '#ffd23f', 1.4);
        S.win();
        await m.scene(async () => { cine.near(a, 14, 1.4, 1.5, { fov: 30 }); await m.lines([['chhaya', 'Ha! It LIKED you!', { mood: 'happy', do: 'happy' }], ['chhaya', 'Now one with no window. A real one keeps its middle to itself. You will not see the crack. You will have to feel it in your hand.', { mood: 'sly' }]]); });
        m.goal('Now by feel');
        await pickLock(m, { pins: 3, tol: .14, dark: 1, quiet: false, title: 'A CASHBOX', hint: right => say(right ? 'It buzzes when you are close. It buzzes FASTER when you are there.' : 'Wrong pin. Listen with your thumb.') });
        S.win();
        await m.scene(async () => { cine.two(P(), a, { d: 2.3, side: -1 }); await m.lines([['chhaya', 'Good. The Registry has two cages and a safe. The guard walks from the stairs to the wall and back. When he comes, let go of the lock and get behind something.', { mood: 'calm' }], ['vetri', 'And if he sees me?'], ['chhaya', 'Say you are looking for the toilet. It has worked on every guard but one.', { mood: 'sly' }], ['vetri', 'What did that one do?'], ['chhaya', 'He showed me the toilet. For six hours.', { mood: 'sad' }]]); });
        await fade(1, .35);
      },
    },
    {
      at: () => ({ x: REG_DOOR()[0], z: REG_DOOR()[1] - 1.5, yaw: PI, hour: 23.4, rain: 0 }), quiet: 1, run: async m => {
        night(m, 23.4);
        await fade(1, .05);
        const R = room(m, 'big', VAULT);
        const A = R.gate(-4.8, .4, 1.2, 0), B = R.gate(-1.45, -2.45, 1.6, PI / 2);
        fade(0, .5);
        const g = R.actor('guard', -2.6, 1.5, -PI / 2, { tint: { 2: '#5f7a9a', 3: '#5f7a9a' } });
        G.fxq.push(fx => fx.quad(g.x, R.y + .04, g.z, 3.4, 3.4, 0, [1, .85, .5], .5, { flat: 0 }), fx => fx.quad(g.x + sin(g.yaw) * .4, g.y + 1, g.z + cos(g.yaw) * .4, .5, .5, 0, [1, .9, .6], .9));
        guardBrain(m, g, { path: [[R.X - 7.2, R.Z + 1.5, 2.4, PI], [R.X + 4.6, R.Z + 1.5, lerp(6, 4, clamp(ease(m))), PI]], range: 7.2, fov: 62, speed: 1.2 });
        if (!m.fails) toast('{b} to duck. The rows of boxes hide you', '', 5);
        if (!m.fails) m.chat([[1.5, 0], ['chhaya', 'Two cages and a safe. First cage on the left. I am on the roof. I am BORED.', {}]]);
        let foot_ = 0, warned = 0;
        m.tick(dt => { const d = hyp(g.x - P().x, g.z - P().z); if ((foot_ -= dt) < 0 && d < 9 && g.sp > .4) { foot_ = .52; S.step(2.2, 0); } if (m.board?.kind === 'pick') { const to = g.sp > .4 && d < 6.2 && (g.x - P().x) * Math.sign(sin(g.yaw)) < 0; if (to && G.time > warned) { warned = G.time + 9; toast('Footsteps! {b} to step away', 'red', 2.2); S.tick(); } } });
        const danger = () => g.sp > .4 && hyp(g.x - P().x, g.z - P().z) < 6.4 && (g.x - P().x) * Math.sign(sin(g.yaw)) < 0;
        const open = async (gate, at, n, o) => {
          const state = {};
          for (; ;) {
            m.goal(`${n}. Watch the guard`);
            m.st.lock = at;
            await m.at(...R.at(...at), 'Pick the lock', { r: .8, y: R.y });
            if (await pickLock(m, { ...o, state, leave: 1, at: 'top', u: 36, danger, why: 'The lock made a sound like a dropped spoon' })) break;
            await m.sleep(.25);
          }
          gate?.open();
          word('CLICK!', undefined, 0, 0, '#ffd23f', 1.2);
          save_(m);
        };
        const k = clamp(1 - m.fails * .2, .2, 1);
        await open(A, [-4.8, .95], 'The first cage', { pins: 3, tol: lerp(.16, .11, k), title: 'CAGE ONE' });
        await open(B, [-2.05, -2.45], 'The second cage', { pins: 4, tol: lerp(.15, .1, k), title: 'CAGE TWO' });
        await open(null, [4.9, -3.45], 'The safe', { pins: 4, tol: lerp(.17, .12, k), dark: 1, title: 'THE SAFE' });
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: REG_DOOR()[0], z: REG_DOOR()[1] - 1.5, yaw: PI, hour: 23.9, rain: 0 }), music: 'tense', quiet: 1, run: async m => {
        night(m, 23.9);
        await fade(1, .05);
        const R = room(m, 'big', VAULT);
        R.put(4.2, -3.2, PI);
        fade(0, .4);
        await letter(m, ['*Schedule of Property.* Holder: V. Pillai.', 'Two hundred and twelve houses, Harbour Town. The Cotton Mill. The Registry (leased to the Government). The ground under the police station.', 'JhatPat Hub, Naya Nagar: *all of it.*', 'Udan Couriers, Udan Lane. *Since 1986.* Rent to be raised by one rupee a month, and never explained.'], { head: 'Safe', sign: 'He does not own the town. He owns what it stands on' });
        await m.scene(async () => {
          cine.near(P(), 12, 1.2, 1.62, { fov: 27 });
          await m.lines([['vetri', 'One rupee a month. For forty years. She thought it was an argument.', { mood: 'angry' }]]);
          R.peek(2.3, 1.2, -4.4, { d: 1.5, a: .2 });
          await m.lines([
            ['vetri', 'Shelf nine. This is where the police sent the island’s post. Evidence. Nobody may open it, and nobody may deliver it.', { mood: 'worry' }],
            ['vetri', 'Forty-one little rectangles, where there is no dust.', { mood: 'shock' }],
            ['vetri', '“Items 1 to 41, registered, Vilakku Island. Moved to the Hub, Returns. By order.”', { mood: 'worry' }],
          ]);
          P().man.hidden = false;
          cine.near(P(), -12, 1.3, 1.62, { fov: 28 });
          await m.lines([
            ['chhaya', 'So he has the letters. Thirty-year-old letters. Why does a man who owns half a town want somebody’s old POST?', phone],
            ['vetri', 'I do not know. But he is afraid of forty-one stamps.', { mood: 'calm' }],
            ['chhaya', 'Vetri. The paper about Udan. What time does it say?', phone],
            ['vetri', '…Noon. Tomorrow.', { mood: 'shock' }],
          ]);
        });
        P().man.hidden = false;
        await fade(1, .35);
        G.lockHour = false;
      },
    },
  ],
  then() { P().put(REG_DOOR()[0], REG_DOOR()[1] - 2, PI); fade(0, .5); message('rosy', 'A man came with a paper and a hammer. I gave him lunch. He is crying. Come if you can. Do not come if you cannot.'); },
});
const save_ = m => { m.fails = Math.max(0, m.fails); };

// ===================================================================== 5. THE LAST FOURTEEN
let DL = null;
export const frontDoor = l => { const w = l.hw * 2, bay = l.style === 'flat' ? 3 : 2.6, nb = Math.max(1, Math.floor((w - .6) / bay)), i = l.seed % nb, x = (i - (nb - 1) / 2) * ((w - .4) / nb); return { x: l.x + l.s * (l.hd + .1) + l.c * x, z: l.z + l.c * (l.hd + .1) - l.s * x, yaw: l.rot, l }; };
const doorsNear = () => {
  if (DL) return DL;
  const C = lots.filter(l => !l.reg && !l.shop && l.top && l.hw > 2 && ['Udan Lane', 'Net Colony', 'Dhobi Ghat'].includes(blockAt(l.x, l.z))).map(frontDoor).filter(d => { for (const k of [1, 2.2]) { const x = d.x + sin(d.yaw) * k, z = d.z + cos(d.yaw) * k, q = push(x, z, .4, 1.7, 3); if (hyp(q.x - x, q.z - z) > .15 || Math.abs(ground(x, z, 2.2, .5) - 1.3) > .3) return false; } return true; });
  const o = []; let p = { x: -200, z: 96 };
  while (o.length < 7 && C.length) { let b = null, bd = 1e9; for (const d of C) { const D = hyp(d.x - p.x, d.z - p.z); if (D > 13 && D < bd) { bd = D; b = d; } } if (!b) break; o.push(b); C.splice(C.indexOf(b), 1); for (let i = C.length - 1; i >= 0; i--) if (hyp(C[i].x - b.x, C[i].z - b.z) < 13) C.splice(i, 1); p = b; }
  return DL = o;
};
const planks = m => { const [x, z] = live.udan.door; const g = bagMesh(m, b => { for (const [y, r] of [[.7, .22], [1.35, -.2], [1.9, .12]]) { b.at(0, y, 0, 0); b.slab([[-1.5, -.13 - r * .5], [1.5, -.13 + r * .5], [1.5, .13 + r * .5], [-1.5, .13 - r * .5]], .0, .07, 0xb5895a, { id: 1150 + Math.round(y * 9) }); b.end(); } b.box(0, 1.15, .08, .62, .46, .02, 0xfff6e0, { id: 1170 }); b.box(0, 1.5, .1, .56, .08, .01, 0xd2342a, { id: 1171 }); }); g.position.set(x, 1.3, z - .75); return g; };
mission({
  id: 'p5', main: 1, scoped: 1, title: 'The Last Fourteen', sub: 'Nobody will open the door. Ring anyway', pay: 1400, rep: 90, music: 'tender', endText: 'DELIVERED', load: ['rosy', 'm1', 'm2', 'm4', 'm6', 'w1', 'w2', 'w4', 'cop', 'pintu'],
  giver: () => ({ x: live.udan.door[0], z: live.udan.door[1] + 5, name: 'Udan Couriers', icon: 'U' }),
  stages: [
    {
      at: () => ({ x: live.udan.door[0] + 1, z: live.udan.door[1] + 6, yaw: PI, hour: 12, rain: 0 }), quiet: 1, run: async m => {
        night(m, 12);
        await m.off();
        await fade(1, .25);
        disguise(m, 'hood');
        const [x, z] = live.udan.door, r = m.actor('rosy', x - 1.6, z + 2.4, 0, {}), c = m.actor('m1', x + 1.5, z + 1.2, 0, { tint: { 2: '#cfe3ee' } });
        planks(m);
        people(m, [['m6', x - 5.4, z + 5, 2.2, 'look'], ['w1', x - 6.3, z + 4.2, 1.9, 'stand'], ['m2', x + 5.2, z + 5.4, -2.2, 'folded'], ['w3', x + 6.4, z + 4.4, -2, 'look'], ['w4', x + 4.2, z + 6.6, -2.5, 'stand']]);
        P().put(x - .3, z + 4.4, PI);
        fade(0, .4);
        await m.scene(async () => {
          cine.two(P(), r, { d: 3.1 });
          c.play('sad');
          await m.lines([
            ['m1', 'I am very sorry, madam. It is only a paper. I only bring the paper.', { actor: c, name: 'The man from the Registry', mood: 'sad' }],
            ['rosy', 'I know, beta. You have a nice face for bad news. Eat your banana.', { mood: 'calm' }],
            [() => cine.over(P(), r, { fov: 33 })],
            ['vetri', 'Aunty.', { mood: 'sad' }],
            ['rosy', 'I do not know you. You are a man in a hood.', { mood: 'sly' }],
            ['vetri', 'I am sorry. This is because of me.', { mood: 'sad' }],
            [() => cine.near(r, 14, 1.35, 1.5, { fov: 29 })],
            ['rosy', 'Forty years, man in a hood. My husband painted that sign the day we opened. He fell off the ladder. He said, “Udan! It means FLIGHT!” From the ground.', { mood: 'happy' }],
            ['rosy', 'They can have the walls. I never liked the walls. I am keeping the kettle.', { mood: 'calm' }],
            [() => cine.two(P(), r, { d: 2.5, side: -1 })],
            ['rosy', 'But there are fourteen parcels on my table. They are paid for.', { mood: 'angry' }],
            ['vetri', 'Aunty, nobody in this town will open a door to me.', { mood: 'sad' }],
            [() => cine.near(r, -10, 1.15, 1.5, { fov: 27 })],
            ['rosy', 'Then do not BE there when they open it.', { mood: 'sly' }],
          ]);
        });
        await fade(1, .4);
      },
    },
    {
      at: { x: -204, z: 101, yaw: PI / 2, hour: 21.6, rain: .25 }, music: 'stealth', quiet: 1, run: async m => {
        night(m, 21.6, .25);
        hush(m);
        m.noBike = 1;
        disguise(m, 'hood');
        here(m, { x: -204, z: 101, yaw: PI / 2 });
        const D = doorsNear();
        for (const [i, d] of D.entries()) if (i % 2 === 0) bill(m, d.x + cos(d.yaw) * 1.5 + sin(d.yaw) * .06, d.z - sin(d.yaw) * 1.5 + cos(d.yaw) * .06, d.yaw, 2.2);
        const WHO5 = [
          { id: 'm6', nm: 'Mr. Rao', wait: 4.6, look: 4.4, say: 'A parcel? At this hour? …It is dry. It is completely DRY.' },
          { id: 'w2', nm: 'Judge aunty', wait: 4.4, look: 5, say: 'My reading glasses! Now I can read that poster. …Hm. He does not LOOK like a thief.' },
          { id: 'm1', nm: 'Bruno’s father', dog: 1, wait: 3.9, look: 5.4, tint: { 2: '#7a9e7e' }, say: 'Who is it, Bruno? …Nobody. Nobody, with the right address.', angry: 'Bruno! It is HIM!' },
          { id: 'cop', nm: 'A constable, at home', wait: 4, look: 6, sweep: 1.5, say: 'I am off duty. I saw nothing. …Is that my mother’s PICKLE?', angry: 'YOU! I only just took my shoes off!' },
          { id: 'pintu', nm: 'Pintu', wait: 3, look: 3.6, range: 12, say: 'I can see your foot, Vetri Anna. I am not telling. Good NIGHT!', angry: 'Found you! Found you! …Oh. Sorry. Go, go!' },
          { id: 'm4', nm: 'Mr. Kurien', wait: 3.6, look: 6, turns: 1.5, tint: { 2: '#c9b79c' }, say: 'What kind of thief brings you the right CHANGE?' },
        ].map((w, i) => ({ ...D[i], ...w }));
        m.chat([[3, 0], ['rosy', 'First one is Mr. Rao. He is slow on the stairs. Put it down, ring, and RUN.', {}]]);
        await ringRun(m, WHO5, { lvl: clamp(.62 - m.fails * .15, 0, 1), goal: (i, n) => `Leave a parcel at the door. ${i} of ${n}` });
        S.win();
        toast('Thirteen delivered. One left', 'gold', 3);
        await m.sleep(.8);
        await fade(1, .35);
      },
    },
    {
      at: () => { const d = doorsNear()[6]; return { x: d.x + sin(d.yaw) * 9, z: d.z + cos(d.yaw) * 9, yaw: d.yaw + PI, hour: 23.2, rain: .2 }; }, music: 'tender', quiet: 1, run: async m => {
        night(m, 23.2, .2);
        hush(m);
        m.noBike = 1;
        disguise(m, 'hood');
        const d = doorsNear()[6], fx = sin(d.yaw), fz = cos(d.yaw), x = d.x + fx * 1, z = d.z + fz * 1;
        here(m, { x: d.x + fx * 9, z: d.z + fz * 9, yaw: d.yaw + PI });
        const plate = bagMesh(m, b => { b.box(0, 0, 0, .5, .42, .5, 0x8a5a3b, { id: 1180 }); b.lathe(0, .42, 0, [[0, 0], [.2, 0], [.23, .03], [.2, .035], [0, .02]], 18, 0xe9edf3, { id: 1181 }); b.egg(-.06, .47, .03, .1, .035, .06, 0xf6f3ec, { n: 9, m: 5, id: 1182 }); b.egg(.08, .47, -.02, .08, .03, .035, 0xe07a3b, { n: 9, m: 5, id: 1183 }); b.lathe(.17, .43, .1, [[.04, 0], [.05, .07], [0, .07]], 9, 0xf7c516, { id: 1184 }); b.box(.14, .42, .19, .2, .012, .14, 0xfff6e0, { id: 1185, rot: .3 }); });
        plate.position.set(d.x + fx * .7 + fz * .8, ground(x, z, 2, .5), d.z + fz * .7 - fx * .8);
        const F = f => { f.quad(d.x + fx * 1.3, 1.36, d.z + fz * 1.3, 4.6, 4.6, 0, [1, .8, .45], .75, { flat: 0 }); f.quad(plate.position.x, plate.position.y + .9, plate.position.z, .3, .3, 0, [1, .8, .4], .7); };
        G.fxq.push(F);
        m.goal('The last one. Mrs. Rao, Net Colony');
        await m.at(x, z, 'Put it down and ring', { r: 1.2 });
        await m.scene(async () => {
          cine.set({ p: [x + fx * 2.6 + fz * 1.6, 2.7, z + fz * 2.6 - fx * 1.6], at: [d.x, 2.1, d.z], fov: 40 }, { p: [x + fx * 1.9 + fz * 1.3, 2.4, z + fz * 1.9 - fx * 1.3], at: [d.x, 2, d.z], fov: 34 }, 6);
          await m.lines([['vetri', 'The light is on. The light is never on at this hour.', { mood: 'worry' }]]);
          cine.set({ p: [plate.position.x + fx * 1.05, plate.position.y + 1.1, plate.position.z + fz * 1.05], at: [plate.position.x, plate.position.y + .45, plate.position.z], fov: 34 }, null, 4);
          await m.lines([['vetri', 'A plate. Still warm.', { mood: 'worry' }]]);
        });
        await letter(m, ['Kanna,', 'I know it is you. I know your knock. You have been knocking on this door since you were as high as the bell.', 'There is fish. *Eat it here, where it is dry.*', 'I am going to go inside now and not look out of the window for ten minutes.'], { head: 'Mrs. Rao', sign: 'And take the plate back to Rosy' });
        await m.scene(async () => {
          P().put(plate.position.x + fz * .75, plate.position.z - fx * .75, d.yaw);
          P().man.play('sit', { fade: .2 });
          P().man.mood = { smile: .5, brow: .5 };
          cine.set({ p: [x + fx * 3.6, 1.9, z + fz * 3.6], at: [P().x, 2, P().z], fov: 36 }, { p: [x + fx * 5.4, 2.7, z + fz * 5.4], at: [P().x, 2.3, P().z], fov: 40 }, 12, { linear: 1 });
          play('tender');
          await m.sleep(2);
          await narrate('In four doorways down that lane, somebody had left a lamp on. None of them came out. They had only left it on.', m.dead);
          await m.sleep(.6);
        });
        P().man.stop(.2);
        await fade(1, .4);
        G.lockHour = false;
      },
    },
  ],
  then() { bare(P().man); P().dress(); const [x, z] = GAR(); P().put(x + 2, z - 2, PI); bikeAt(x - 2, z - 2, PI); fade(0, .5); message('meher', 'Fourteen people have rung me tonight to say that they did NOT see you. I have never been so proud of this town. Natraj wants to talk to you. He says he has lost his ghost.'); },
});

// ===================================================================== 6. THE LAMP THAT SLEPT
const TALK = () => { const q = free(live.talkies[0] + 5, live.talkies[1] - 5, .6); return [q.x, q.z]; };
const NAT = { 2: '#7a1f2b', 1: '#c9c9c9' };
const front = R => { // the front row, seat one
  const p = pillai(R.m, R.X - 1.05, R.Z + 4.35, PI, R.y - 1.1); p.free = 1; p.brain = null; p.fy = R.y - 1.1; p.man.play('sit'); return p;
};
mission({
  id: 'p6', main: 1, scoped: 1, title: 'The Lamp That Slept', sub: 'One night only. The ghost is new', pay: 1700, rep: 96, music: 'comic', endText: 'CURTAIN!', load: ['biju', 'chhaya', 'selvi', 'kamala', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'w1', 'w2', 'w3', 'w4', 'w5', 'cop'],
  giver: () => ({ x: TALK()[0], z: TALK()[1], name: 'Natraj Talkies', icon: 'N' }),
  stages: [
    {
      at: () => ({ x: TALK()[0] - 2, z: TALK()[1] - 1.6, yaw: .6, hour: 17.4, rain: 0 }), quiet: 1, run: async m => {
        night(m, 17.4);
        await m.off();
        const [x, z] = TALK(), a = npc(m, 'm3', [x, z], PI, 'Natraj', { tint: NAT }), c = npc(m, 'chhaya', [x + 1.7, z - .5], PI + .5, 'Chhaya');
        await meet(m, a, [
          ['m3', 'Our ghost has stage fright. A GHOST. With a FRIGHT!', { do: 'talk1', mood: 'shock' }],
          ['vetri', 'What is the play, sir?'],
          ['m3', '“The Lighthouse Bride.” Every year for forty years. Act one, the lamp. Act two, the ghost. Act three, a wedding and samosas.', { do: 'talk2' }],
          [() => cine.near(c, 12, 1.4, 1.5, { fov: 30 })],
          ['chhaya', 'The whole town comes. Both sides of the bridge. And in the front row, seat one, the kind old gentleman who pays for the curtains.', { actor: c, mood: 'sly' }],
          [() => cine.near(P(), -12, 1.3, 1.62, { fov: 28 })],
          ['vetri', 'Mr. Pillai.', { mood: 'worry' }],
          ['vetri', 'He told this town a story about me. It was very good. Everybody believed it.', { mood: 'sad' }],
          ['chhaya', 'So?', { actor: c }],
          ['vetri', 'So I would like to tell them one back.', { mood: 'sly' }],
          [() => cine.near(a, 14, 1.4, 1.6, { fov: 30 })],
          ['m3', 'You will say the lines as they are WRITTEN, yes?', { mood: 'worry' }],
          ['vetri', 'Of course, sir.', { mood: 'happy' }],
          ['chhaya', 'He is lying, Natraj. I am the prompter. I will hold the script and close my eyes.', { actor: c, mood: 'happy' }],
        ]);
        await fade(1, .35);
      },
    },
    {
      at: () => ({ x: TALK()[0], z: TALK()[1], yaw: 0, hour: 20, rain: 0 }), quiet: 1, run: async m => {
        night(m, 20);
        await fade(1, .05);
        disguise(m, 'ghost');
        const R = theatre(m), b = R.actor('biju', 4.6, .2, -PI / 2, { tint: { 2: '#d2342a' } }), pl = front(R);
        void pl;
        wear(b.man, 'veil'); b.nm = 'The Bride'; b.brain = null;
        R.put(-4.6, -.6, .3);
        fade(0, .5);
        const N = { actor: { head: v => v.set(R.X, R.y + 3.6, R.Z + 2), mood: {} }, name: 'Natraj', kind: '' }, B = { actor: b, name: 'Biju, the Bride' }, C = { actor: { head: v => v.set(R.X - 6, R.y + 1.6, R.Z + 1.5), mood: {} }, name: 'Chhaya, whispering' };
        const lv = clamp(.45 - m.fails * .15, 0, 1);
        await perform(m, R, [
          ['say', 'm3', 'Long, long ago, on an island with one lamp, there walked… a GHOST!', N],
          ['go', -2.4, .6, 'That is you. Into the light!'],
          ['pose', 'up', 'GHOST, lifting his lamp: “Who walks there, in the dark?”', 4.4],
          ['do', () => { b.go([[R.X + 2, R.Z + .4]], 1.6); }],
          ['say', 'biju', 'Oh! Oh, GHOST! It is only I! A poor… a poor…', B],
          ['say', 'chhaya', 'Bride! BRIDE, Biju!', C],
          ['say', 'biju', 'A poor BIJU!', B],
          ['ask', 'Say something. ANYTHING', ['“She is so sad, she has forgotten her own name!”', '“Line! Somebody! LINE!”', '“I also do not know why I am here.”'], 0],
          ['go', 2.6, -.7, 'Follow the light!'],
          ['pose', 'left', 'GHOST, weeping: “I lost my love to the sea. Also my umbrella.”'],
          ['go', -.6, 1.2],
          ['pose', 'right', 'GHOST, pointing out to sea: “There! A ship, with no lamps!”'],
          ['do', () => { S.crash(.7); G.cam.add(.8); word('CRASH!', R.X - 3, R.y + 3, R.Z - 2.6, '#ff7a6b', 1.6); }],
          ['ask', 'The moon has fallen off the wall!', ['“That was not me.”', '“Even the MOON cannot bear to look!”', '(Pick it up. Bow.)'], 1, { 2: .06 }],
          ['say', 'm3', 'The moon… has SET!', N],
          ['go', 1.2, -.4],
          ['pose', 'down', 'GHOST, falling to his knees: “O waves, let them pass!”'],
          ['say', 'biju', 'He is so SAD! I will marry him! …Is that right? Do I marry him?', B],
        ], { lvl: lv, yaw: .1 });
        word('END OF ACT ONE!', undefined, 0, 0, '#ffd23f', 2);
        S.clap(40, .3);
        await m.sleep(1.4);
        await fade(1, .35);
      },
    },
    {
      at: () => ({ x: TALK()[0], z: TALK()[1], yaw: 0, hour: 21, rain: 0 }), music: 'tense', quiet: 1, run: async m => {
        night(m, 21);
        await fade(1, .05);
        disguise(m, 'ghost');
        const R = theatre(m), pl = front(R), cat = R.house[3], s = R.house[8] || R.house[5];
        R.put(-4.6, -.6, .3);
        fade(0, .6);
        const C = { actor: { head: v => v.set(R.X - 6, R.y + 1.6, R.Z + 1.5), mood: {} }, name: 'Chhaya, whispering' };
        await perform(m, R, [
          ['say', 'chhaya', 'Act two. “O bride, the wind is cold.” Go.', C],
          ['go', -2.6, .8, 'Into the light. And then: your own words'],
          ['pose', 'right', 'NOT IN THE SCRIPT: “There was a young man, with a typed letter.”', 4.2],
          ['say', 'chhaya', '…That is not the line. Vetri. That is NOT the line!', C],
          ['say', 'vetri', 'He did not shout. He did not push. He had very clean shoes, and he asked NICELY.', { kind: 'shout' }],
          ['go', 1.8, -.6],
          ['pose', 'up', '“Keeper,” he said, “put out your lamp. It is only for one night.”'],
          ['do', () => { R.hang(0); S.clunk(); G.cam.add(.3); play('tender'); }],
          ['say', 'vetri', 'And forty families were taken over the water in the dark. So that nobody on this side would have to see it.', {}],
          ['go', 2.8, 1],
          ['pose', 'down', '“They were told: one bag each.” There was a girl of nine. She brought the cat.'],
          ['do', () => { cat.play('happy'); cat.lift = .35; }],
          ['say', 'w4', 'That was ME! That was my CAT!', { actor: cat, name: 'Somebody in the dark', kind: 'shout' }],
          ['do', () => { s.play('happy'); }],
          ['say', 'selvi', 'My grandmother’s door is still THERE!', { actor: s, name: 'Selvi', kind: 'shout' }],
          ['go', -.4, 1.4],
          ['pose', 'left', '“And the lamp slept for thirty years. And everybody on this shore said: what lamp?”'],
          ['say', 'vetri', 'I said it too. I was asked, every single night. I said I only notice potholes.', {}],
          ['pose', 'right', 'He is in the front row. Seat one.', 5],
          ['ask', 'Nobody in the hall is breathing', ['“Who paid for the dark?”', '“Is there anybody here tonight with very clean shoes?”', '“The end! Thank you! Samosas!”'], 0, { 1: .12, 2: -.02 }],
        ], { lvl: clamp(.6 - m.fails * .15, 0, 1), yaw: .1 });
        void pl;
        await m.sleep(.8);
        await fade(1, .25);
      },
    },
    {
      at: () => ({ x: TALK()[0], z: TALK()[1], yaw: 0, hour: 21.4, rain: 0 }), music: 'tense', quiet: 1, run: async m => {
        night(m, 21.4);
        await fade(1, .05);
        disguise(m, 'ghost');
        const R = theatre(m, { light: .8 }), p = front(R), k = R.actor('kamala', 4.9, 5.2, PI, { y: R.y - 1.1, ghost: 1 });
        k.free = 1; k.fy = R.y - 1.1;
        R.hang(0);
        R.put(-.2, 1.6, .2);
        const pc = (d, h, f) => cine.set({ p: [p.x + .5, p.y + h, p.z - d], at: [p.x, p.y + 1.45, p.z], fov: f }, { p: [p.x + .3, p.y + h, p.z - d * .82], at: [p.x, p.y + 1.45, p.z], fov: f - 4 }, 8);
        await m.scene(async () => {
          p.play(null);
          pc(2.2, 1.6, 34);
          fade(0, .5);
          await m.sleep(1.2);
          for (let i = 0; i < 4; i++) { S.clap(1, .5); p.layer('clap', i % 2 ? 'namaste' : 'g_both', 'arms'); await m.sleep(.62); }
          p.layer('clap', null);
          await m.lines([
            ['pillai', 'Well done, kanna. No, truly. The little pause before “clean shoes”. Beautiful.', { actor: p, mood: 'calm' }],
            [() => cine.near(P(), 10, 1.4, 1.62, { fov: 30 })],
            ['vetri', 'It is a true story.', { mood: 'angry' }],
            [() => pc(1.7, 1.5, 30)],
            ['pillai', 'It is a very GOOD story. But it has no paper. And I have eleven hundred pieces of paper.', { actor: p, mood: 'calm' }],
            [() => cine.near(P(), -12, 1.1, 1.62, { fov: 26 })],
            ['vetri', 'Then why are your hands shaking?', { mood: 'calm' }],
            [() => pc(1.25, 1.5, 27)],
            ['pillai', '…I am an old man. I have not been taking my medicine.', { actor: p, mood: 'sad' }],
            [() => cine.set({ p: [R.X, R.y + 2.6, R.Z + 1.2], at: [R.X + 1, R.y - .1, R.Z + 7], fov: 52 }, { p: [R.X + .6, R.y + 2.4, R.Z + 1.8], at: [R.X + 1, R.y - .1, R.Z + 7], fov: 46 }, 8)],
            ['m6', 'He asked ME nicely as well. About my house.', { actor: R.house[2], name: 'A man in row two' }],
            ['w2', 'And my sister. Such a polite letter.', { actor: R.house[6], name: 'A woman in row three' }],
            ['m5', 'He asked my father. My father said thank you.', { actor: R.house[10] || R.house[4], name: 'Somebody at the back' }],
            [() => pc(1.9, 1.7, 32)],
            ['pillai', 'Inspector. I believe that is your courier. In the bedsheet.', { actor: p, mood: 'angry' }],
            [() => cine.set({ p: [k.x - 1.5, k.y + 1.7, k.z - 2], at: [k.x, k.y + 1.5, k.z], fov: 34 }, null, 4)],
            ['kamala', 'I see a ghost, sir. I have no form for a ghost.', { actor: k, mood: 'sly' }],
            ['m3', 'BLACKOUT! It is in the SCRIPT!', { actor: { head: v => v.set(R.X, R.y + 3.6, R.Z + 2), mood: {} }, name: 'Natraj', kind: 'shout' }],
          ]);
          S.clunk();
          await fade(1, .08);
          await m.sleep(.7);
        });
        await narrate('When the lights came back, the ghost was gone, and so was seat one. But nobody went home. They stood about in the road until two in the morning, telling each other about letters.', m.dead);
        G.lockHour = false;
      },
    },
  ],
  then() { bare(P().man); P().dress(); const [x, z] = GAR(); P().put(x + 2, z - 2, PI); bikeAt(x - 2, z - 2, PI); fade(0, .5); message('meher', 'Forty-one calls tonight. Not one of them asked for a song. They all said the same thing: “He was so polite.” Vetri, it is turning.'); message('kamala', 'There is a new man at the station. A Deputy Commissioner. He does not like theatre. Stay under something.'); },
});

// ===================================================================== 7. R.
// hold still: the hardest thing in the game, and there is only one button for it
async function hold(m, L, o = {}) {
  const mt = m.meter('still', 'Heart', .3), pr = ['x', 'HOLD: stay still'], up = ['a', 'Stand up']; let q = 0, loose = 0, done = false, beat = 0, tries = 0;
  hud.extra = pr; hud.stick = 'Not one finger';
  m.board = { kind: 'hold' };
  const u = m.tick(dt => {
    hud.extra = pr; hud.extra2 = o.tempt?.() ? up : null;
    q = clamp(q + ((o.heat?.() ?? .3) - q) * dt * .8);
    if ((beat -= dt) < 0) { beat = lerp(1.05, .42, q); S.thump?.(undefined, undefined, .5); G.cam.add(.05 + q * .1); emitBuzz(); }
    loose = I.actHold ? Math.max(0, loose - dt * 2) : loose + dt;
    mt.v = clamp(q * .75 + loose * .5); mt.c = loose > .3 ? 'bad' : q > .6 ? 'warn' : '';
    if (loose > 1.6) m.fail('The fruit moved. Fruit does not do that');
    if (hud.extra2 && I.press.has('a') && !tries) { tries = 1; o.stand?.(); }
    if (!hud.extra2) tries = 0;
  });
  try { await L(); done = true; } finally { u(); hud.extra = hud.extra2 = null; hud.stick = ''; m.board = null; m.noMeter('still'); }
  void done;
}
import { emit } from './state.js';
const emitBuzz = () => emit('buzz', 60);
const STATION = { w: 13, d: 7.6, h: 3.3, name: 'Harbour Police Station', wall: 0xcfd8de, wall2: 0x23407a, floor: 0xb8ab98, floor2: 0x94897a, light: .8, cam: { dist: 10.4, up: 5.4, fov: 42, k: .3, ty: 1 }, start: [-5.6, 2.6], yaw: PI / 2,
  put: [['counter', -3.9, -.3, 0, { w: 2.2 }], ['desk', -.6, -2.2, 0], ['desk', 2.6, -2.2, 0], ['desk', 4.9, .7, 0], ['shelf', -.7, -3.6, 0, { w: 2.2, full: 'files' }], ['cabinet', 1.2, -3.4, 0], ['cabinet', 1.75, -3.4, 0], ['shelf', 4.1, -3.6, 0, { w: 2, full: 'files' }], ['bench', -4.2, 3.1, PI], ['clock', -2.6, -3.77, 0, { y: 2.4 }], ['window', 2.8, -3.76, 0, { y: 1.5, w: 1.1, h: 1.1, c: 0xffb45a, moon: 0, cc: 0x23407a }], ['plant', 6, -3.2, 0], ['door', 6.3, -1.4, -PI / 2, { c: 0x4a4f63 }], ['machine', 2.3, -2.2, 0, { y: .78 }]] };
const CELL = { w: 6.4, d: 5, h: 3, name: 'Cell Two', wall: 0x7d8a99, wall2: 0x4a5668, floor: 0x8d8686, fk: 4, light: 1.1, cam: { dist: 7.4, up: 3.2, fov: 40, ty: 1 }, start: [-1.4, 1.2], yaw: PI, put: [['bars', 0, -.2, 0, { w: 6.4 }], ['bed', 2.3, -1.4, 0, { c: 0x8d8686 }], ['window', -.6, -2.44, 0, { y: 1.7, w: .8, h: .6, curtain: 0 }], ['stool', -1.2, 1.7, 0], ['bulb', 0, 1, 0]] };
mission({
  id: 'p7', main: 1, scoped: 1, title: 'R.', sub: 'It is only an initial', pay: 1500, rep: 100, music: 'tender', endText: 'APPA', load: ['raman', 'rosy', 'biju', 'kamala', 'chhaya', 'cop', 'm1', 'm2', 'm5', 'm6'],
  giver: () => ({ x: GAR()[0], z: GAR()[1], name: 'Biju’s Garage', icon: 'B' }),
  stages: [
    {
      at: () => ({ x: GAR()[0], z: GAR()[1] - 1, yaw: PI, hour: 7.2, rain: 0 }), quiet: 1, run: async m => {
        night(m, 7.2);
        hush(m);
        await m.off();
        await fade(1, .3);
        const [gx, gz] = GAR(), X = gx, Z = 100; // the yard between the garage and Udan's front door
        P().put(X + 5.2, Z + 5.1, -2.4);
        P().man.play('crouch');
        P().locked = true;
        const cart = bagMesh(m, b => { b.box(0, .7, 0, 2.6, .1, 1.3, 0x8a5a3b, { id: 1190 }); for (const s of [-1, 1]) for (const q of [-1, 1]) b.cyl(s * 1.2, 0, q * .55, .05, 2.3, 6, 0x6d4c35, { id: 1191 }); for (let i = 0; i < 6; i++) b.box(-1.25 + i * .5, 2.25, 0, .5, .06, 1.7, i % 2 ? 0xf6f3ec : 0xd2342a, { id: 1192 + i % 2 }); b.box(0, 0, .62, 2.6, .3, .04, 0xc8322b, { id: 1194 }); b.box(0, .56, .62, 2.6, .18, .04, 0xc8322b, { id: 1194 }); for (const s of [-1.28, 1.28]) { b.box(s, 0, 0, .04, .3, 1.25, 0x8c1c2a, { id: 1193 }); b.box(s, .56, 0, .04, .18, 1.25, 0x8c1c2a, { id: 1193 }); } for (let i = 0; i < 46; i++) b.egg(rr(-1.15, 1.15), .86 + rr(0, .22), rr(-.5, .5), .09, .11, .09, pick([0xf7a516, 0xffd23f, 0xe07a3b]), { n: 7, m: 5, id: 1195 + i % 3 }); });
        cart.position.set(X + 5.2, 1.3, Z + 4); cart.rotation.y = PI;
        const r = m.actor('rosy', X - 1.8, Z - 3.6, .3, {}), b = m.actor('biju', X - .2, Z - 3.9, .1, {}), k = m.actor('kamala', X - 3.6, Z - .6, 2.2, {}), d = m.actor('m2', X - 1, Z - .4, PI, { tint: { 2: '#b99a5b', 3: '#b99a5b' } }), cops = people(m, [['cop', X + 1.8, Z - .6, PI, 'folded'], ['cop', X - 5.2, Z - 2.4, 1.4, 'stand'], ['cop', X + 3.2, Z - 3, -1.8, 'look']]);
        wear(d.man, 'police');
        d.brain = null; void cops;
        const D = { actor: d, name: 'The Deputy Commissioner' };
        const wide = () => cine.set({ p: [X + 6.6, 3, Z + 5.6], at: [X - 1.2, 2, Z - 2], fov: 42 }, { p: [X + 6, 2.8, Z + 4.8], at: [X - 1.2, 2, Z - 2], fov: 38 }, 14);
        // through the slot in the side of the cart, with mangoes overhead
        const peep = () => { P().man.hidden = true; m.un.push(() => { P().man.hidden = false; }); G.cam.shot = { f(dt, c) { c.position.set(X + 5 + sin(G.time * .7) * .01, 1.76 + sin(G.time * 1.9) * .008, Z + 4.02); c.lookAt(X - 2.2, 1.95, Z - 1.6); c.fov = 47; } }; };
        G.cut = true; showIt(false);
        wide();
        await fade(0, .4);
        await m.scene(async () => { wide(); await m.lines([['m2', 'R. Vetri. One thousand and ninety-six signatures. Where is he?', { ...D, mood: 'angry', do: 'hips' }], ['rosy', 'Out. Delivering. It is what he does.', { mood: 'calm', do: 'folded' }], [() => cine.near(b, 10, 1.6, 1.6, { fov: 30 })], ['biju', 'I have never seen him! I do not know what a Vetri IS!', { mood: 'shock', do: 'talk1' }]]); });
        G.cut = false; showIt(true);
        peep();
        P().locked = true;
        m.goal('Under the mango cart. Do not move');
        let hot = .3, tempt = 0; const st = o => { hot = o.h ?? hot; tempt = o.t ?? 0; }, line = (w, t, o) => m.say(w, t, { auto: true, ...(o || {}) });
        await hold(m, async () => {
          await line('m2', 'Then I will take the old woman, for hiding him. And this fat one, for the scooter.', { ...D, mood: 'angry' });
          st({ h: .6, t: 1 });
          await m.sleep(2.2);
          st({ t: 0 });
          const a = m.actor('raman', X - 9, Z + 1.5, PI / 2, {}); a.brain = null;
          a.go([[X - 4.4, Z + .8], [X - 2.6, Z + .6]], 1.5);
          await m.sleep(1.4);
          await line('raman', 'Good morning. I believe you are looking for me.', { actor: a, mood: 'calm' });
          a.face(d); d.face(a);
          await line('m2', 'And who are you?', D);
          await line('raman', '“R.”', { actor: a, mood: 'calm' });
          st({ h: .75 });
          await line('raman', 'It is my initial. It is on every one of your receipts. Look at the leg of it. I taught him that R. I was very particular about the leg.', { actor: a, mood: 'happy' });
          await line('kamala', 'Raman. Do not.', { mood: 'worry' });
          await line('raman', 'I was dead for three years, Inspector. A dead man has a great deal of time to carry bottles.', { actor: a, mood: 'calm' });
          st({ h: 1, t: 1 });
          await line('m2', 'You are telling me it was YOU?', { ...D, mood: 'angry' });
          await line('raman', 'I am telling you there is an R, and here is one.', { actor: a, mood: 'calm' });
          a.face({ x: X + 5.2, z: Z + 4 });
          await line('raman', 'And if my son were here, I would tell him: if you stand up NOW, kanna, I will have done this for nothing.', { actor: a, mood: 'sad', kind: 'shout' });
          st({ h: .9, t: 1 });
          await line('raman', 'So he will stay exactly where he is. He is a good boy. He brakes too late, but he is a good boy.', { actor: a, mood: 'happy' });
          st({ h: .7, t: 0 });
          a.go([[X + 1, Z + 2.4], [X + 1.6, Z + 9]], 1.2); d.go([[X, Z + 2.6], [X + .4, Z + 9]], 1.2);
          await m.sleep(2.4);
        }, { heat: () => hot, tempt: () => tempt, stand: () => { shout({ head: v => v.set(P().x + .7, P().y + 1.1, P().z) }, 'NO. Stay DOWN.', 2); S.no(); } });
        P().man.hidden = false;
        await m.scene(async () => {
          cine.two(k, r, { d: 2.8 });
          k.face(r);
          await m.lines([
            [() => cine.near(k, 12, 1.5, 1.6, { fov: 30 })],
            ['kamala', 'Deputy Commissioner. You can have this as well.', { mood: 'angry', do: 'give' }],
            ['m2', 'What is it?', D],
            ['kamala', 'Nineteen years.', { mood: 'sad' }],
          ]);
          await m.sleep(.6);
        });
        await fade(1, .4);
        P().locked = false;
        P().man.stop(.1);
      },
    },
    {
      at: () => ({ x: live.police[0] - 3, z: live.police[1] + 4, yaw: PI / 2, hour: 16.6, rain: 0 }), music: 'comic', quiet: 1, run: async m => {
        night(m, 20);
        await fade(1, .05);
        disguise(m, 'clerk');
        const R = room(m, 'hall', STATION), sit = (id, x, z, yaw, t) => sitAt(R, id, x, z, yaw, t);
        const gate = R.actor('cop', -3.9, -1.2, 0, {}), blue = sit('m1', -.6, -3, 0, { 2: '#8ecae6' }), reg = sit('m6', 2.6, -3, 0, { 2: '#c9b79c' }), red = sit('w2', 4.9, -.1, 0);
        gate.brain = null; gate.free = 1;
        fade(0, .4);
        const have = m.st.t = m.fails && m.st.t || { rice: 1, pickle: 1, sweet: 1 };
        const A = { actor: gate, name: 'The constable' }, B = { actor: blue, name: 'Blue Stamp' }, C = { actor: reg, name: 'The Register' }, D = { actor: red, name: 'Red Stamp' }, V = ['vetri'];
        const talk = (who, L) => m.scene(async () => { cine.near(who, who === gate ? 24 : 16, 1.75, who === gate ? 1.65 : 1.45, { fov: 33 }); await m.lines(L); });
        const show = () => { const L = [have.rice && 'rice', have.pickle && 'lemon pickle', have.sweet && 'a sweet', have.pen && 'a pen', have.reg && 'the register', have.blue && 'BLUE stamp', have.red && 'RED stamp'].filter(Boolean); hud.bag = L; const q = m.meter('bag', 'You have: ' + L.join(', '), 0); q.v = ((have.blue ? 1 : 0) + (have.red ? 1 : 0) + (have.pen ? .5 : 0) + (have.reg ? .5 : 0)) / 3.2; };
        const T = m.timer(240 + m.fails * 60, 'Visiting ends at six'); T.end = () => m.fail('Six o’clock. Visiting is over. Come back with a form');
        m.goal('Get a visitor’s pass');
        show();
        const spots = [
          { p: [-3.9, .75], n: 'The constable', run: async () => {
            if (have.blue && have.red) { await talk(gate, [['cop', 'Blue. Red. In that order. Nobody has EVER… Welcome, sir. Cell two. Ten minutes.', { ...A, mood: 'shock' }]]); return 'pass'; }
            if (!have.asked) { have.asked = 1; await talk(gate, [['vetri', 'I am a lawyer’s clerk. To see the prisoner Raman.', { mood: 'calm' }], ['cop', 'Form 22. It needs a blue stamp and a red stamp. Blue first. The red gets offended.', A], ['vetri', 'And where…'], ['cop', 'Blue is there. Red is there. I am only the door.', A]]); return; }
            if (have.need && !have.pen) { if (have.pickle) { have.pickle = 0; have.pen = 1; await talk(gate, [['vetri', 'That pen. Behind your ear.'], ['cop', 'This is MY pen. I have had this pen since 1998. I found it on a desk over… Is that LEMON PICKLE?', { ...A, mood: 'shock' }], ['vetri', 'Rosy Aunty’s.', { mood: 'sly' }], ['cop', '…I never liked this pen.', { ...A, mood: 'happy' }]]); S.pick(); show(); } return; }
            await talk(gate, [['cop', 'Blue stamp. Red stamp. Then the door.', A]]);
          } },
          { p: [-.6, -1.2], n: 'Blue Stamp', run: async () => {
            if (have.blue) return talk(blue, [['m1', 'It is a lovely blue, is it not?', { ...B, mood: 'happy' }]]);
            if (have.reg) { have.reg = 0; have.blue = 1; await talk(blue, [['m1', 'The register! With an actual SIGNATURE in it! Do you know how long I have…', { ...B, mood: 'shock' }], [() => { S.stamp(); }], ['m1', 'BLUE.', { ...B, mood: 'happy' }]]); word('THUMP!', blue.x, R.y + 2, blue.z, '#3a86ff', 1.2); show(); return; }
            have.want = 1;
            await talk(blue, [['m1', 'A blue stamp needs a line in the register. And the register is on HIS desk. We have not spoken since the cricket.', { ...B, mood: 'sad' }]]);
          } },
          { p: [2.6, -1.2], n: 'The Register', run: async () => {
            if (have.pen) { have.pen = 0; have.reg = 1; await talk(reg, [['m6', 'My PEN! This is my PEN! Where did you… I have been here since 1998 with a REGISTER and no PEN!', { ...C, mood: 'shock' }], ['vetri', 'May I borrow the register?'], ['m6', 'You may MARRY the register.', { ...C, mood: 'happy' }]]); S.pick(); show(); return; }
            if (have.reg || have.blue) return talk(reg, [['m6', 'Look at it write! Look at it GO!', { ...C, mood: 'happy' }]]);
            have.need = 1;
            await talk(reg, [['m6', 'The register? Take it. But I must write that you took it. And I have no pen. Somebody took my pen.', { ...C, mood: 'sad' }], ['vetri', 'When?'], ['m6', 'In 1998. I know who. I see it every day. Behind his EAR.', { ...C, mood: 'angry' }]]);
          } },
          { p: [4.9, 1.7], n: 'Red Stamp', run: async () => {
            if (have.red) return talk(red, [['w2', 'Mm. Mmm. Go away, I am eating.', { ...D, mood: 'happy' }]]);
            if (!have.blue) return talk(red, [['w2', 'Red comes AFTER blue. I have told them. I have told them for twenty-two YEARS.', { ...D, mood: 'angry' }]]);
            if (have.rice) { have.rice = 0; have.red = 1; await talk(red, [['w2', 'After lunch.', { ...D, mood: 'calm' }], ['vetri', 'It is half past four, madam.'], ['w2', 'I have not HAD lunch. Nobody has asked me if I have had lunch since the monsoon.', { ...D, mood: 'sad' }], ['vetri', '…There is rice. There is a little fish.', { mood: 'calm' }], ['w2', '…', { ...D, mood: 'sad' }], [() => { S.stamp(); }], ['w2', 'RED. You are a good boy. You are not a clerk, are you? Do not tell me.', { ...D, mood: 'happy' }]]); word('THUMP!', red.x, R.y + 2, red.z, '#d2342a', 1.2); show(); }
          } },
        ];
        m.board = { kind: 'tape', R, spots, have };
        const F = fx => { for (const s of spots) { const [x, z] = R.at(...s.p); fx.quad(x, R.y + .03, z, 1.7, 1.7, 3, [1, .8, .25], .7, { flat: 0 }); } };
        G.fxq.push(F);
        for (; ;) {
          const s = await m.until(() => { let b = null; for (const q of spots) { const [x, z] = R.at(...q.p); if (hyp(P().x - x, P().z - z) < 1.05) b = q; } hud.extra = b ? ['x', 'Talk: ' + b.n] : null; if (b && I.act) { I.act = false; return b; } return false; });
          hud.extra = null; T.on = false;
          const r = await s.run();
          T.on = true;
          if (r === 'pass') break;
        }
        T.stop(); m.noMeter('bag'); m.board = null;
        S.win();
        await fade(1, .35);
      },
    },
    {
      at: () => ({ x: live.police[0] - 3, z: live.police[1] + 4, yaw: PI / 2, hour: 17.8, rain: 0 }), music: 'tender', quiet: 1, run: async m => {
        night(m, 20);
        await fade(1, .05);
        disguise(m, 'clerk');
        const R = room(m, 'cool', CELL), a = R.actor('raman', -.9, -1.05, 0, { ghost: 1 });
        a.brain = null;
        R.put(-1.1, .75, PI);
        fade(0, .5);
        await m.scene(async () => {
          cine.two(P(), a, { d: 2.4, side: 1 });
          await m.lines([
            ['raman', 'You are wearing glasses.', { mood: 'happy' }],
            ['vetri', 'They are Biju’s. He offered a moustache as well. I said no.', { mood: 'sad' }],
            ['raman', 'What did she send?'],
            ['vetri', 'One sweet. There was rice, and pickle. I had to spend them.', { mood: 'sad' }],
            [() => cine.over(P(), a, { fov: 32 })],
            ['raman', 'That is what they are for.', { mood: 'happy' }],
            [() => cine.near(P(), 14, 1.1, 1.62, { fov: 27 })],
            ['vetri', 'Why did you DO that, Appa?', { mood: 'angry' }],
            [() => cine.near(a, -10, 1.05, 1.6, { fov: 27 })],
            ['raman', 'For three years you were the son of the man who fell asleep. I sat on top of a tower making kites, and you were down here, carrying that.', { mood: 'sad' }],
            ['raman', 'This one is mine.', { mood: 'calm' }],
            [() => cine.two(P(), a, { d: 2.1, side: -1 })],
            ['vetri', 'They are sending you to the hills. The old Rane estate. Tonight, on the 23:40.', { mood: 'worry' }],
            ['raman', 'I like trains.', { mood: 'calm' }],
            ['vetri', 'I will get you out.', { mood: 'angry' }],
            [() => cine.near(a, 12, 1, 1.6, { fov: 26 })],
            ['raman', 'You will do nothing of the kind. You will find out why a man is frightened of forty-one letters.', { mood: 'calm' }],
            ['raman', 'The postmistress, kanna. On the island. “K.”', { mood: 'sad' }],
            [() => cine.near(P(), -12, 1, 1.62, { fov: 26 })],
            ['vetri', 'What about her?', { mood: 'worry' }],
            [() => { S.hit(3); }],
            ['cop', 'TIME!', { name: 'The constable', kind: 'shout' }],
            [() => cine.over(P(), a, { fov: 30, side: -1 })],
            ['raman', 'Ask me when I am out.', { mood: 'happy' }],
          ]);
        });
        await fade(1, .4);
        G.lockHour = false;
      },
    },
  ],
  then() { bare(P().man); P().dress(); P().put(live.udan.door[0] + 1, live.udan.door[1] + 5, 0); fade(0, .5); message('biju', 'Boss, I have washed off the mangoes. Mostly. He is ready. He is ANGRY. Come at half past ten.'); },
});
const showIt = o => document.getElementById('hud').classList.toggle('off', !o);

// ===================================================================== 8. THE 23:40
// ride beside a window and listen. seconds of standing in the right place are the only currency
async function beside(m, van, L, o = {}) {
  const mt = m.meter('ear', 'Hear him'), ms = m.meter('seen', 'In their headlights'), bub = float(m, () => [P().x, P().y + 2.9, P().z], {}); let i = 0, t = 0, q = 0, seen = 0, far = 0, side = 0;
  const jeep = o.jeep;
  m.board = { kind: 'beside', van, jeep, get side() { return side; } };
  const F = fx => { for (const s of [-1, 1]) { const w = van.pt([s * 2.4, 0, -.9]); fx.quad(w.x, van.y + .08, w.z, 2.6, 2.6, 3, side === s ? [.35, 1, .6] : [1, .8, .25], .9, { flat: 0 }); } if (jeep) for (let k = 1; k < 5; k++) { const f = k * 3.2; fx.quad(jeep.x + sin(jeep.yaw) * f, jeep.y + .07, jeep.z + cos(jeep.yaw) * f, 1.6 + k * 1.1, 1.6 + k * 1.1, 0, seen > .4 ? [1, .4, .3] : [1, .95, .7], .32, { flat: 0 }); } };
  G.fxq.push(F);
  const u = m.tick(dt => {
    const p = P(), dx = p.x - van.x, dz = p.z - van.z, f = dx * sin(van.yaw) + dz * cos(van.yaw), r = dx * cos(van.yaw) - dz * sin(van.yaw), d = hyp(dx, dz);
    const near = Math.abs(f + .9) < 3.4 && Math.abs(r) > .8 && Math.abs(r) < 4.4; side = near ? Math.sign(r) : 0;
    q = near ? Math.min(1, q + dt * 2.4) : clamp(1.15 - d / 13, 0, .8);
    const l = L[i];
    if (l) { bub.t = `<b>${l[0] === 'raman' ? 'Raman' : 'Vetri'}</b> ${mumble(l[1], l[0] === 'vetri' ? 1 : q, i * 5 + 2)}`; if (near) t += dt; else t = Math.max(0, t - dt * .25); const len = 1.5 + l[1].length * .05; mt.v = clamp((i + t / len) / L.length); mt.n = near ? 'You can hear him' : 'Ride beside the window'; if (l[0] !== 'raman' && P().man) P().man.talk = .2; if (t > len) { i++; t = 0; S.tick(); l[2]?.(); } } else bub.t = '';
    if (jeep) { const jx = p.x - jeep.x, jz = p.z - jeep.z, D = hyp(jx, jz), an = Math.abs(Math.atan2(sin(Math.atan2(jx, jz) - jeep.yaw), cos(Math.atan2(jx, jz) - jeep.yaw))); seen = clamp(seen + (D < 15 && an < .17 ? (near ? .16 : .5) : -.35) * dt); ms.v = seen; ms.c = seen > .6 ? 'bad' : seen > .3 ? 'warn' : ''; if (seen >= 1) m.fail('The escort got a very good look at your number plate'); }
    far = d > 75 ? far + dt : 0; if (far > 5) m.fail('The van is gone');
    if (van.path.length < 6 && i < L.length) m.fail('The station gates closed, and he had not finished the sentence');
    markersGo(van);
  });
  try { await m.until(() => i >= L.length); } finally { u(); bub.off(); m.board = null; m.noMeter('ear'); m.noMeter('seen'); const k = G.fxq.indexOf(F); if (k >= 0) G.fxq.splice(k, 1); }
}
import { markers } from './hud.js';
const markersGo = v => markers.set('go', { x: v.x, z: v.z, y: v.y + 1.2, big: 1, color: '#f7a516', icon: 'R' });
const VANWAY = [[88, -142], [70, -14], [-92, -12], [-92, 49], [-253, 51], [-252, -8], [-261, -126], [-100, -180], [-108, -281], [-108, -330], [-60, -334]];
mission({
  id: 'p8', main: 1, scoped: 1, title: 'The 23:40', sub: 'One van, one window, one unfinished sentence', pay: 2400, rep: 120, music: 'chase', endText: 'CHAPTER FIVE COMPLETE', load: ['raman', 'biju', 'zoya', 'kamala', 'cop'],
  giver: () => ({ x: GAR()[0], z: GAR()[1], name: 'Biju’s Garage', icon: 'B' }),
  stages: [
    {
      at: () => ({ x: GAR()[0] + 1, z: GAR()[1] - 2, yaw: 0, hour: 22.6, rain: .4 }), music: 'tense', quiet: 1, run: async m => {
        night(m, 22.6, .4);
        await m.off();
        const [x, z] = GAR(), b = npc(m, 'biju', [x, z], PI, 'Biju'), k = npc(m, 'kamala', [x - 2.2, z - .8], PI - .6, 'Kamala');
        bikeAt(x + 2.6, z - 3.2, PI / 2);
        await meet(m, b, [
          ['biju', 'Here he is, boss. New oil, new chain, and only a SMALL smell of mango.', { do: 'talk1', mood: 'happy' }],
          ['vetri', 'I missed you, old man.', { mood: 'happy' }],
          ['biju', 'He missed you also. He bit a policeman.', { mood: 'sly' }],
          [() => cine.near(k, 12, 1.5, 1.6, { fov: 30 })],
          ['kamala', 'They move your father at eleven. One van, one jeep behind. The long way round, so that nobody sees.', { actor: k, mood: 'calm' }],
          ['vetri', 'You are not a policeman any more, Inspector.'],
          ['kamala', 'No. I am a woman giving directions. Do not touch that van, Vetri. If you so much as scratch it, he goes to the hills for ten years, and so do you.', { actor: k, mood: 'angry' }],
          [() => cine.near(P(), -12, 1.2, 1.62, { fov: 28 })],
          ['vetri', 'I do not want to stop it. He has not finished his sentence.', { mood: 'calm' }],
          [() => cine.near(k, -12, 1.2, 1.6, { fov: 28 })],
          ['kamala', 'There is a barred window on each side. The jeep’s lamps point straight ahead. Do with that what you like.', { actor: k, mood: 'sly' }],
        ]);
        await fade(1, .3);
      },
    },
    {
      at: { x: 67.4, z: -66, yaw: 0, ride: 1, hour: 23, rain: .5 }, quiet: 1, run: async m => {
        night(m, 23, .5);
        quiet(m, .1);
        life.traffic = .35;
        await fade(1, .05);
        onBike(m, 67.4, -66, 0);
        const pts = pathOf(VANWAY), van = pathCar(m, 'pvan', pts, { speed: 11.2 + clamp(ease(m)) * .8 - m.fails * .5, v: 4 }), jeep = pathCar(m, 'jeep', [[88, -160], ...pts], { speed: 11.2, v: 3 });
        { const L = 40; let s = 0; void L; void s; }
        m.tick(dt => { for (const c of [van, jeep]) if (c.stuck > .3) c.pass = 2; const d = hyp(van.x - jeep.x, van.z - jeep.z); jeep.cruise = van.cruise * clamp(.6 + (d - 6) / 12, .2, 1.5); const g = hyp(P().x - van.x, P().z - van.z); van.cruise = (11.2 + clamp(ease(m)) * .8 - m.fails * .5) * (g > 45 ? .62 : 1); siren(0); void dt; });
        fade(0, .4);
        m.goal('Ride beside the window. Keep out of the jeep’s lamps');
        await m.until(() => hyp(P().x - van.x, P().z - van.z) < 22 || van.path.length < 30);
        await beside(m, van, [
          ['raman', 'You brake too LATE!'],
          ['vetri', 'You are in a POLICE VAN, Appa!'],
          ['raman', 'I can still HEAR it!'],
          ['raman', 'Listen. A letter is not finished when it is posted. A registered letter is finished when somebody SIGNS for it.'],
          ['vetri', 'So?'],
          ['raman', 'So those forty-one have been waiting for thirty years. And whatever is inside them is still TRUE, until they are.'],
          ['vetri', 'What is inside them?'],
          ['raman', 'She never told me. She said: if you know, they will ask you.'],
          ['vetri', 'WHO said?'],
          ['raman', 'Mind the COW!'],
          ['vetri', 'There is no cow! WHO SAID IT, Appa?'],
          ['raman', '…She had a red bicycle. She sorted the post by smell. She could tell you who was in love.'],
          ['raman', 'K. for Kayal, kanna.'],
          ['raman', 'Your mother.', () => { play('tender'); G.slow = .55; setTimeout(() => { G.slow = 1; }, 1400); }],
        ], { jeep });
        G.slow = 1;
        m.goal('Follow him to the station');
        markers.delete('go');
        await m.sleep(1.4);
        await fade(1, .5);
      },
    },
    {
      at: { x: 14, z: -356.4, y: 2.2, yaw: -PI / 2, hour: 23.6, rain: .5 }, music: 'chase', quiet: 1, run: async m => {
        night(m, 23.6, .5);
        hush(m);
        m.noBike = 1;
        await fade(1, .05);
        const T = nightTrain(m, { x: -62 });
        P().put(14, -356.4, -PI / 2, 2.2);
        G.cam.snap(-PI / 2);
        people(m, [['m1', -6, -353.6, 0, 'look'], ['w1', -14, -353.4, 0, 'stand'], ['cop', -22, -353.8, .4, 'folded']]);
        const bags = [[2, -355.3], [-9, -357], [-17, -355], [-26, -356.8], [-36, -355.2], [-45, -356.9]].map(([x, z], i) => { const g = bagMesh(m, b => { b.box(0, 0, 0, 1.2, .5, .6, pick([0x3d5a80, 0x8c2f39, 0x2f6f5c]), { id: 1240 + i }); b.box(.1, .5, 0, .9, .4, .5, pick([0xc68b59, 0xb5792a]), { id: 1250 + i }); }); g.position.set(x, 2.2, z); g.rotation.y = i; solid(m, x, z, .6, .35, i, 2, 3.1); return g; });
        void bags;
        fade(0, .35);
        shout({ head: v => v.set(P().x - 6, 4.4, P().z) }, 'The 23:40 to the hills is leaving. It is, for once, on time.', 3);
        S.whistle2?.(.3);
        m.goal('RUN! The last coach!');
        toast('Hold {y} to run', '', 3);
        let win = false;
        const u = m.tick(dt => {
          const p = P(), gap = p.x - T.tail; // how far behind the last coach we are
          T.v = Math.min(T.v + dt * (gap > 22 ? .45 : gap > 9 ? 1.05 : 1.7), gap > 12 ? 5.6 : 9.5);
          T.step(dt);
          p.stam = Math.max(p.stam, .35);
          if (gap < 4.5) win = true;
        });
        await m.until((dt, q) => win || P().x < -56 || q > 22);
        void u;
        if (!win && P().x > -40) m.fail('The platform ran out before you did');
        await m.scene(async () => {
          T.v = 7;
          const a = m.actor('raman', T.tail + 1, -364.5, PI / 2, { y: T_Y, ghost: 1 }); a.free = 1; a.brain = null; a.fy = T_Y;
          m.tick(() => { a.x = T.tail + 1.1; a.yaw = PI / 2; a.sync(0); });
          P().man.play('sad', { fade: .3 });
          cine.set({ p: [P().x + 2.6, 4, -353.2], at: [P().x - 8, 3.4, -363], fov: 46 }, { p: [P().x + 3.2, 4.4, -352.8], at: [P().x - 14, 3.6, -363.5], fov: 42 }, 6);
          await m.sleep(1.4);
          G.cam.shot = { f(dt, c) { c.position.set(T.tail + 8.5, 4.6, -361); c.lookAt(T.tail, 4, -364.5); c.fov = 38; } };
          await m.sleep(1.2);
          await blink(m, T, 'LLS', .36);
          cine.near(P(), -14, 1.4, 1.62, { fov: 28 });
          await m.lines([['vetri', 'Long. Long. Short.', { mood: 'sad' }]]);
          G.cam.shot = { f(dt, c) { c.position.set(T.tail + 26, 5.4, -360.5); c.lookAt(T.tail, 4, -364.5); c.fov = 30; } };
          await blink(m, T, 'LLS', .36);
          const z = m.actor('zoya', P().x + 3, P().z + .4, -PI / 2, { y: P().y }), k = m.actor('kamala', P().x + 4.4, P().z - .6, -PI / 2, { y: P().y });
          void k;
          z.go([[P().x + 1.3, P().z + .5]], 2);
          await m.sleep(1);
          cine.two(P(), z, { d: 2.7, side: 1 });
          await m.lines([
            ['zoya', 'I came as fast as I could. I brought snacks. …What is the light saying?', { mood: 'worry' }],
            ['vetri', '“Do not come.”', { mood: 'sad' }],
            [() => cine.near(z, 12, 1.4, 1.6, { fov: 30 })],
            ['zoya', 'And?', { mood: 'calm' }],
            [() => cine.near(P(), 8, .95, 1.62, { fov: 25 })],
            ['vetri', 'I never learned that one.', { mood: 'angry' }],
          ]);
        });
        await m.page(async () => {
          T.v = 9;
          shoot([T.tail + 34, 13, -384], [T.tail - 14, 3, -364.5], 38, [T.tail + 24, 11, -382]);
          await m.panel(1.5, 2.5, 60, 46, 'I had a name on every wall, no office, no licence, and a father on a train.', 6);
          cine.near(P(), 12, 1.3, 1.62, { fov: 28 });
          await m.panel(63, 2.5, 35.5, 46, 'And a mother. With a red bicycle.', 5, { cy: 1 });
          shoot([-870, 118, -760], [-950, 84, -820], 46, [-890, 112, -775]);
          await m.panel(1.5, 50.5, 97, 47, 'Long, long, short. He had been sending me that message my whole life. It had never once worked.', 8);
        });
        G.lockHour = false;
        await fade(1, .3);
      },
    },
  ],
  then() { G.s.ch5 = 1; P().put(-20, -344, 0); bikeAt(-16, -342, PI / 2); fade(0, .5); message('muthu', 'Boy! I heard. The 23:40 goes up MY hill, on MY rails. I have thirty-eight years, one engine, and a very strong opinion. Come to North Gate. Come NOW.'); toast('Chapter Six begins at North Gate Station', 'gold', 7); },
});
const T_Y = 2.55;
