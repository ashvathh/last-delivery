// Chapter 7, Rider 40,418: forty thousand people with numbers, one voice without a name, and a lot of robots.
import { G, rr, pick, emit } from './state.js';
import { mission, cine, message } from './story.js';
import { live } from './marks.js';
import { toast, word, narrate, fade, shout, hud, choose, esc } from './hud.js';
import { S, play } from './sfx.js';
import { ground, land } from './phys.js';
import { nearest, place } from './map.js';
import { life, giveRider } from './life.js';
import { clamp, lerp, damp } from './people.js';
import { I } from './input.js';
import { stand, bikeAt } from './ch1.js';
import { npc, meet, free } from './tales.js';
import { ladders } from './player.js';
import { P, here, night, quiet, letter, bagMesh, solid, spot, hyp } from './kit.js';
import { HUB } from './naya.js';
import { wear } from './wear.js';
import { board, box, disc, text, dots, INK, PAPER, SAF, RED, TEAL, GOLD } from './board.js';
import { Pal, wrangle, herdBots, eyes } from './bots.js';
import { dispatch } from './dispatch.js';
import { flyDrone } from './drone.js';
import { floorArrows, FLOORS } from './arrows.js';
import { Tail, gather, boxIn } from './convoy.js';
import { ease } from './thrill.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, phone = { kind: 'phone' }, DING = { name: 'JhatPat', kind: 'phone' };
const hush = m => { quiet(m, 0); life.traffic = 0; };
const shoot = (p, at, fov, q, at2, f2, t) => cine.set({ p, at, fov }, { p: q, at: at2 || at, fov: f2 || fov - 4 }, t || 7);
const Y0 = 1.3, GZ = () => live.zoya, RID = { 2: '#6a1b9a', 3: '#23232b' };
const rider = (m, id, x, z, yaw, o = {}) => { const a = m.actor(id, x, z, yaw, { tint: { ...RID, ...(o.tint || {}) }, ...(o.y !== undefined ? { y: o.y } : {}) }); a.brain = null; a.nm = o.nm || ''; if (o.act) a.play(o.act, { at: rr(0, 3), fade: .01 }); return a; };
const GOPAL = { tint: { 2: '#6a1b9a', 3: '#8a7a55' } }, gop = a => ({ actor: a, name: 'Gopal, 62' });
// the yard outside the garage, full of people who have been given a number
const crowd7 = (m, n = 16, o = {}) => { const [x, z] = GZ(), ids = ['m1', 'w5', 'm3', 'w6', 'm5', 'm6', 'w3', 'm2'], L = []; for (let i = 0; i < n; i++) { const a = (o.a0 ?? -2.5) + (i % 8) / 7 * (o.sp ?? 2.4), r = 5.6 + (i >> 3) * 1.8 + (i % 3) * .3, q = free(x + sin(a) * r * 1, z + cos(a) * r, .4); L.push(rider(m, ids[i % 8], q.x, q.z, Math.atan2(x - q.x, z - q.z), { act: pick(['folded', 'stand', 'idle2', 'folded', 'talk2']) })); } return L; };

// ===================================================================== 1. MONDAY
mission({
  id: 'v1', main: 1, scoped: 1, title: 'Monday', sub: 'The robots have arrived. They have also stopped', pay: 1900, rep: 100, music: 'comic', endText: 'DING!', load: ['w6', 'zoya', 'rosy', 'raman', 'pintu', 'm4', 'w5', 'm1', 'm3'],
  giver: () => ({ x: GZ()[0], z: GZ()[1], name: 'Zoya’s Garage', icon: 'Z' }),
  stages: [
    {
      at: () => ({ x: GZ()[0] - 3, z: GZ()[1] + 3, yaw: -.6, hour: 20.4, rain: 0 }), music: 'tender', quiet: 1, run: async m => {
        night(m, 20.4);
        quiet(m, .1);
        await m.off();
        await fade(1, .25);
        const [x, z] = GZ(), C = crowd7(m, 16), zz = m.actor('zoya', x + .6, z - .2, -PI / 2), ro = m.actor('rosy', x - .4, z + 2.4, -PI / 2 - .4), ra = m.actor('raman', x - .2, z - 2.6, -PI / 2 + .4), g = rider(m, 'm4', x - 4.2, z + .8, PI / 2 + .1, { ...GOPAL, nm: 'Gopal, 62' }), w = rider(m, 'w4', x - 4.1, z - 1.1, PI / 2 - .1);
        for (const q of [zz, ro, ra]) q.brain = null;
        P().put(x - 1.9, z - 1.4, -PI / 2, Y0);
        const wide = () => shoot([x - 1.2, 3.6, z + 7.6], [x - 2.6, 2.3, z], 48, [x - 1.2, 3.3, z + 6.6]);
        fade(0, .5);
        await m.scene(async () => {
          wide();
          await m.lines([
            ['zoya', 'Listen! LISTEN. From Monday they do not need us. A robot does not eat. A robot does not have a mother.', { mood: 'angry', do: 'angry1' }],
            [() => cine.near(w, 14, 1.6, 1.55, { fov: 31 })],
            ['w6', 'I have four point nine stars. I have a CERTIFICATE. My son framed it.', { actor: w, name: 'Rider 8,806', mood: 'sad' }],
            [() => cine.near(g, -14, 1.6, 1.6, { fov: 31 })],
            ['gopal', 'I was delivering in this city before it was a city. I used to deliver to the FROGS.', { ...gop(g), mood: 'calm' }],
            [() => cine.near(ro, 12, 1.5, 1.5, { fov: 31 })],
            ['rosy', 'Nobody decides anything on an empty stomach. There are eleven cups. Take a sip and pass it on. NOT YOU. You had two.', { mood: 'angry' }],
            [wide],
            ['zoya', 'Vetri. You are good at impossible things. What do we do?', { mood: 'worry' }],
            [() => cine.near(P(), 14, 1.4, 1.62, { fov: 30 })],
            ['vetri', 'Nothing.', { mood: 'calm' }],
            ['vetri', 'They have robots that know every street. Fine. Tomorrow, let everybody see what a street is.', { mood: 'sly' }],
            [() => cine.near(ra, -12, 1.4, 1.6, { fov: 30 })],
            ['raman', 'I have taken nine hundred orders for tea, and only one of them was polite. I like these people.', { mood: 'happy' }],
          ]);
        });
        void C;
        await fade(1, .4);
      },
    },
    {
      at: () => ({ x: -676, z: 196, yaw: PI, hour: 9, rain: 0 }), music: 'comic', quiet: 1, run: async m => {
        night(m, 9);
        quiet(m, .12);
        life.traffic = 0;
        m.noBike = 1;
        const pts = [[-671.4, 178], [-671.4, 14], [-677, 6], [-752, 4.6]];
        P().put(-676.6, 172, PI, Y0);
        const zz = m.actor('zoya', -679, 170, 2.4), nurse = m.actor('w3', -755.5, 7.4, PI / 2, { tint: { 2: '#f6f3ec', 5: '#f6f3ec', 7: '#8ecae6' } }); zz.brain = nurse.brain = null; nurse.nm = 'The nurse';
        await here(m, { x: -676.6, z: 172, yaw: PI, y: Y0 });
        await m.scene(async () => {
          const d = new Pal(m, -671.4, 174, PI, { mark: 1 }); eyes([d]);
          shoot([-673.8, 2.5, 169.6], [-671.6, 1.9, 174], 42, [-673.4, 2.3, 170.4], null, 36, 6);
          await m.lines([['unknown', 'Good morning! I am a Pal. I am carrying your medicine. I have been carrying it since six o’clock. Ding!', { name: 'JhatPat Pal', kind: '', actor: { head: d.head } }]]);
          cine.two(P(), zz, { d: 3 });
          await m.lines([
            ['zoya', 'Forty metres in three hours! It stopped for a LEAF, Vetri! Oh, this is the best Monday of my life.', { mood: 'happy', do: 'happy' }],
            ['vetri', 'What is in the box?', { mood: 'worry' }],
            ['zoya', 'Who cares? Let it FAIL!'],
            [() => cine.near(P(), 12, 1.3, 1.62, { fov: 29 })],
            ['vetri', 'The robot can fail. I would enjoy that. But somebody is waiting for the box.', { mood: 'calm' }],
            [() => cine.near(zz, -12, 1.3, 1.58, { fov: 30 })],
            ['zoya', '…I hate it when you do that.', { mood: 'sad' }],
          ]);
          d.g.visible = false; d.x = 9999;
        });
        m.goal('Three Pals, one street. Clear the way for them');
        toast('They stop at everything. Run ahead and sort it out', '', 5);
        let said = 0;
        m.chat([[9, 0], ['zoya', 'I cannot believe I am cheering for a FRIDGE. Go LEFT, you fridge!', {}], [24, 0], ['vetri', 'It asked a cow if she wanted a coupon.', { auto: true }], [.3, 0], ['zoya', 'Did she?', {}], [22, 0], ['zoya', 'Children are following you. You look like the leader of a very slow army.', {}]]);
        await wrangle(m, pts, {
          n: 3, gap: 21, v: 2.8, time: 168 + m.fails * 25, ice: 'The ice in the box', label: 'At the clinic',
          hazards: [{ s: 34, kind: 'cow', side: -1 }, { s: 62, kind: 'light', side: -1 }, { s: 90, kind: 'flower', side: -1 }, { s: 118, kind: 'hole', side: -1 }, { s: 142, kind: 'dog', side: -1 }, { s: 192, kind: 'cricket', side: -1 }, { s: 226, kind: 'light', side: -1 }],
          home: (b, n) => { nurse.play('happy'); if (n === 1 && !said) { said = 1; m.say('w3', 'It ARRIVED! It is wearing FLOWERS!', { actor: nurse, name: 'The nurse', auto: true, bg: true }); } },
        });
        await m.sleep(.6);
        await m.scene(async () => {
          P().put(-752.6, 8.6, -PI / 2, Y0); nurse.face(P(), true); P().yaw = Math.atan2(nurse.x - P().x, nurse.z - P().z);
          cine.two(P(), nurse, { d: 2.9 });
          await m.lines([
            ['w3', 'You did that. Not them.', { actor: nurse, name: 'The nurse', mood: 'calm' }],
            ['vetri', 'They were very brave about the dog.', { mood: 'happy' }],
            ['w3', 'There are two hundred and eleven more, Mr. Rider. Standing all over the city, being polite. And I have forty people who cannot wait for polite.', { actor: nurse, name: 'The nurse', mood: 'worry' }],
            [() => cine.near(P(), -12, 1.2, 1.62, { fov: 28 })],
            ['vetri', 'Does anybody still have your telephone number? On paper?', { mood: 'calm' }],
          ]);
        });
        G.lockHour = false;
        await fade(1, .3);
      },
    },
  ],
  then() { P().put(GZ()[0] - 8, GZ()[1] + 4, 0); bikeAt(GZ()[0] - 9, GZ()[1] + 6, PI); fade(0, .5); message('rosy', 'I have found a blackboard. It was a school’s. The school did not need it, it was a Tuesday. Come to the garage. Bring CHALK.'); },
});

// ===================================================================== 2. ROSY'S BOARD
const J = (L, k = 1) => L.map(([t, a, b, wait, what, need, red]) => ({ t: t * k, a, b, wait, what, need, red }));
const DAY1 = J([[.6, 'mall', 'lawn', 34, 'Lunch for nine'], [2.2, 'fount', 'bay', 34, 'A birthday cake', 'egg'], [6, 'metro', 'gaon', 36, 'A lost shoe'], [13, 'bridge', 'one', 38, 'Ice for a wedding', 'heavy'], [18, 'garage', 'clinic', 34, 'Forty tiffins'], [25, 'gaon', 'mall', 36, 'Eggs. Many eggs', 'egg'], [31, 'lawn', 'cyber', 36, 'Somebody’s keys']], .74);
const DAY2 = J([[.6, 'cyber', 'clinic', 40, 'A blood test', '', 1], [1.6, 'heights', 'mall', 40, 'Past the big gate', 'gate'], [5, 'garage', 'gaon', 36, 'Hot dinner'], [9, 'river', 'south', 36, 'A sewing machine', 'heavy'], [14, 'fount', 'one', 36, 'A pot of curd', 'egg'], [18, 'bay', 'river', 34, 'Past the big gate', 'gate'], [22, 'clinic', 'metro', 30, 'Spectacles', '', 1], [27, 'mall', 'north', 36, 'A cage. With a parrot'], [32, 'hub', 'garage', 36, 'A fridge. Alive', 'heavy']], .64);
const NIGHT = J([[.5, 'north', 'clinic', 34, 'Blood. Two bags', '', 1], [1.2, 'cyber', 'clinic', 36, 'Oxygen', 'heavy', 1], [6, 'gaon', 'clinic', 34, 'A midwife', '', 1], [11, 'heights', 'clinic', 38, 'Insulin. Locked in', 'gate', 1], [16, 'mall', 'clinic', 34, 'Blood. O negative', '', 1], [20, 'garage', 'gaon', 32, 'Dry blankets'], [24, 'bridge', 'clinic', 36, 'Ampoules. Glass ones', 'egg', 1], [29, 'one', 'clinic', 36, 'Oxygen, again', 'heavy', 1], [33, 'river', 'clinic', 34, 'A very small incubator', '', 1]], .6);
mission({
  id: 'v2', main: 1, scoped: 1, title: 'Rosy’s Board', sub: 'No app. One piece of chalk', pay: 2000, rep: 102, music: 'drive', endText: 'EVERYBODY GOT HOME', load: ['rosy', 'zoya', 'biju', 'kamala', 'm4', 'm2', 'meher', 'raman'],
  giver: () => ({ x: GZ()[0], z: GZ()[1], name: 'Zoya’s Garage', icon: 'Z' }),
  stages: [
    {
      at: () => ({ x: GZ()[0] - 3, z: GZ()[1] + 2, yaw: 1, hour: 11.4, rain: 0 }), music: 'comic', quiet: 1, run: async m => {
        night(m, 11.4);
        quiet(m, .1);
        await m.off();
        await fade(1, .2);
        const [x, z] = GZ(), bd = bagMesh(m, b => { b.box(0, .9, 0, 3.4, 1.9, .1, 0x21443b, { id: 1700 }); b.box(0, .8, .02, 3.6, .12, .16, 0x8a5a3b, { id: 1701 }); b.box(0, 2.8, .02, 3.6, .12, .16, 0x8a5a3b, { id: 1701 }); for (const s of [-1, 1]) { b.box(s * 1.76, .8, .02, .12, 2.1, .16, 0x8a5a3b, { id: 1701 }); b.tube([s * 1.5, .9, 0], [s * 1.7, 0, -.5], .04, 5, 0x6d4c35); b.tube([s * 1.5, .9, 0], [s * 1.7, 0, .4], .04, 5, 0x6d4c35); } for (let i = 0; i < 9; i++) b.box(-1.2 + (i % 3) * 1.1, 1.2 + (i / 3 | 0) * .5, .06, .7 - (i % 4) * .1, .05, .01, 0xf6e7c1, { id: 1702 }); });
        bd.position.set(x + .5, Y0, z); bd.rotation.y = -PI / 2;
        const r = m.actor('rosy', x - .8, z + 1.3, -PI / 2 - .5), zz = m.actor('zoya', x - 1.2, z - 1.6, -PI / 2 + .6), b = m.actor('biju', x - 3.4, z + 2.4, PI / 2 + .7), g = rider(m, 'm4', x - 3.9, z - .6, PI / 2, { ...GOPAL }), t1 = rider(m, 'm2', x - 3.7, z - 2.2, 1.2), t2 = rider(m, 'm2', x - 4.4, z - 2.9, 1.1);
        for (const q of [r, zz, b]) q.brain = null;
        void t1; void t2;
        P().put(x - 2.6, z + .5, PI / 2, Y0);
        fade(0, .4);
        await m.scene(async () => {
          shoot([x - 6.8, 3.4, z + 4.4], [x - 1.4, 2.4, z], 46, [x - 6, 3.2, z + 3.8]);
          await m.lines([
            ['rosy', 'In 1987 I ran eleven boys with one blackboard. We never lost a parcel. We lost a boy, but he was only asleep.', { mood: 'calm', do: 'talk1' }],
            [() => cine.near(zz, 12, 1.5, 1.58, { fov: 31 })],
            ['zoya', 'Aunty, the app decides who goes where. It has nine thousand computers.', { mood: 'worry' }],
            [() => cine.near(r, -12, 1.5, 1.5, { fov: 31 })],
            ['rosy', 'Does it know that Gopal has never broken an egg?', { mood: 'sly' }],
            [() => cine.near(g, 12, 1.5, 1.6, { fov: 31 })],
            ['gopal', 'Forty-one years. Not one.', { ...gop(g), mood: 'happy' }],
            [() => cine.near(r, 12, 1.5, 1.5, { fov: 31 })],
            ['rosy', 'Does it know the Twins can lift a fridge, if they are not speaking to each other? Then it knows NOTHING. Vetri! You hold the chalk.', { mood: 'angry' }],
          ]);
        });
        m.goal('');
        await dispatch(m, DAY1, { crew: ['zoya', 'biju', 'gopal', 'twins'], need: 5, slack: 2, title: 'LUNCHTIME' });
        S.win();
        await m.scene(async () => { cine.near(r, 12, 1.5, 1.5, { fov: 31 }); await m.lines([['rosy', 'Good. Now they have told their neighbours. PICK UP THAT TELEPHONE, BIJU!', { mood: 'angry' }]]); });
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: GZ()[0] - 3, z: GZ()[1] + 1, yaw: 1, hour: 17.4, rain: 0 }), music: 'drive', quiet: 1, run: async m => {
        night(m, 17.4);
        quiet(m, .1);
        const [x, z] = GZ(), k = m.actor('kamala', x - 1, z - .4, -PI / 2), r = m.actor('rosy', x - .4, z + 2, -PI / 2 - .5); k.brain = r.brain = null;
        await here(m, { x: x - 3, z: z - .2, yaw: PI / 2, y: Y0 });
        await m.scene(async () => {
          cine.two(P(), k, { d: 3 });
          await m.lines([
            ['kamala', 'The rich buildings have put guards on their gates. No app, no entry.', { mood: 'calm' }],
            ['vetri', 'Can you get through?', { mood: 'worry' }],
            ['kamala', 'I am suspended. I have no badge, no gun, and no authority of any kind.', { mood: 'calm' }],
            [() => cine.near(k, 12, 1.3, 1.6, { fov: 29 })],
            ['kamala', 'They do not know that.', { mood: 'sly' }],
            ['kamala', 'I have only this FACE.', { mood: 'angry' }],
          ]);
        });
        await dispatch(m, DAY2, { crew: ['zoya', 'biju', 'gopal', 'twins', 'kamala'], need: 7, slack: 2, title: 'EVENING' });
        S.win();
        await fade(1, .35);
      },
    },
    {
      at: () => ({ x: GZ()[0] - 3, z: GZ()[1] + 1, yaw: 1, hour: 23, rain: .8 }), music: 'storm', quiet: 1, run: async m => {
        night(m, 23, .8);
        quiet(m, 0);
        const [x, z] = GZ(), r = m.actor('rosy', x - 1, z - .4, -PI / 2), ra = m.actor('raman', x - .6, z + 2, -PI / 2 - .5); r.brain = ra.brain = null;
        await here(m, { x: x - 3, z: z - .2, yaw: PI / 2, y: Y0 });
        await m.scene(async () => {
          cine.two(P(), r, { d: 3 });
          await m.lines([
            ['rosy', 'That was the clinic. A bus has gone over at North Gate. Thirty people. And the Avenue is under water, and every robot in the city has stopped to say EXCUSE ME.', { mood: 'worry' }],
            [() => cine.near(P(), 12, 1.3, 1.62, { fov: 29 })],
            ['vetri', 'The Avenue is shut?', { mood: 'shock' }],
            [() => cine.near(ra, 12, 1.4, 1.6, { fov: 30 })],
            ['raman', 'Then draw it on the board as shut, kanna. A closed road is only a line. It is when you do not KNOW that it hurts you.', { mood: 'calm' }],
          ]);
        });
        await dispatch(m, NIGHT, { crew: ['zoya', 'biju', 'gopal', 'twins', 'kamala'], need: 8, slack: 1, title: 'THE NIGHT', pace: 1.02 + m.fails * .1, shut: e => e.name === 'Crescent Avenue' && Math.min(...e.pts.map(p => p[0])) > -1010 && Math.max(...e.pts.map(p => p[0])) < -770, why: 'They were nearly there. Nearly is a terrible word' });
        S.win();
        await fade(1, .5);
        G.hour = 6.2; G.rain = G.rainTo = 0;
        const g = rider(m, 'm4', x - 3.4, z + 1.6, PI / 2, { ...GOPAL }), me = m.actor('meher', 0, 0, 0, { ghost: 1 }); me.x = 9999;
        g.play('sit'); g.lift = .3;
        P().put(x - 3.2, z + .2, PI / 2, Y0);
        fade(0, .6);
        play('tender');
        await m.scene(async () => {
          shoot([x - 6.4, 2.9, z + 4.2], [x - 1.8, 2, z + .4], 44, [x - 5.8, 2.7, z + 3.6]);
          await m.lines([
            ['meher', 'Good morning, Neelapatnam. Last night, thirty people got to a hospital, and everything they needed got there first. There was no app. There was a blackboard.', { kind: 'phone' }],
            ['meher', 'The clinic asked me to thank them by name. They do not know the names. Only numbers. So: thank you, 212. Thank you, 8,806. Thank you, 40,417.', { kind: 'phone', mood: 'sad' }],
            [() => cine.near(g, 12, 1.4, 1.2, { fov: 31 })],
            ['gopal', 'Forty-one years, and I have been on the radio. As a NUMBER.', { ...gop(g), mood: 'sad' }],
            [() => { S.ring?.(); cine.near(P(), -12, 1.3, 1.62, { fov: 29 }); }],
            ['unknown', 'Ding! This is an automatic message. Your performance last night was… Sorry. Sorry, I dropped my— Your performance was very— …Well DONE.', { ...DING, mood: 'happy' }],
            ['vetri', '…Zoya. Since when does a computer drop its pen?', { mood: 'shock' }],
          ]);
        });
        G.lockHour = false;
        await fade(1, .3);
      },
    },
  ],
  then() { P().put(GZ()[0] - 8, GZ()[1] + 4, 0); bikeAt(GZ()[0] - 9, GZ()[1] + 6, PI); fade(0, .5); message('zoya', 'I listened to it eleven times. There is a CHAIR in the background. It squeaks. Vetri, the app has a CHAIR.'); },
});

// ===================================================================== 3. PRESS ONE FOR NOBODY
const TREE = {
  root: ['Ding! Welcome to JhatPat. Your call is very important to a computer.', [['For parcels', 'parcels'], ['For complaints', 'feel'], ['To hear this again', 'root']]],
  parcels: ['Is your parcel late, early, or somebody else’s?', [['Late', 'late'], ['Early', 'early'], ['Somebody else’s', 'else']]],
  late: ['“Late” is an old-fashioned word. We now say “anticipated”. Ding!', [['But where is it?', 'where'], ['That is not a word', 'shout'], ['Go back', 'root']]],
  early: ['An early parcel is a gift. Would you like to be charged for the gift?', [['Yes', 'paid'], ['No', 'paid'], ['Go back', 'root']]],
  else: ['Congratulations! You have met your neighbour. Ding!', [['I want a refund', 'refund'], ['I like my neighbour', 'root'], ['Go back', 'root']]],
  where: ['Your parcel is in a better place.', [['WHAT?', 'shout'], ['Talk to a person', 'person'], ['Go back', 'root']]],
  refund: ['Refunds are available on the thirtieth of February.', [['Talk to a person', 'person'], ['Which year?', 'hold'], ['Go back', 'root']]],
  paid: ['Thank you! You have been charged for the question.', [['Talk to a person', 'person'], ['I did not ask one', 'paid'], ['Go back', 'root']]],
  feel: ['Complaints are now called feelings. To have a feeling, press one. To have fewer feelings, press two.', [['Have a feeling', 'shout'], ['Have fewer', 'hold'], ['Talk to a person', 'person']]],
  shout: ['I am sorry. I only understand QUIET anger. Ding!', [['I AM QUIET!', 'shout'], ['Talk to a person', 'person'], ['Go back', 'root']]],
  person: ['All our persons are busy being replaced. You are number nine hundred and four. …You are number nine hundred and five.', [['Hold the line', 'hold'], ['How is it going UP?', 'person'], ['Go back', 'root']]],
  hold: ['♪ Dum, dum, da-dum… ♪ Did you know? You are still holding. Ding!', [['Keep holding', 'hold'], ['Hum along', 'hold'], ['Go back', 'root']]],
};
async function pressOne(m) {
  let at = 'root', q = 0, seen = 0; m.board = { kind: 'ask', want: 3 };
  for (; ;) {
    const [t, O] = TREE[at];
    if (!q) { await m.say('unknown', t, { ...DING, auto: true }); S.ui(); }
    const L = [...O.map(o => o[0]), 'Say nothing'], i = await choose(L, m.dead); seen++;
    if (i < 3) { q = 0; at = O[i][1]; if (at === 'hold') S.brass?.(); if (seen === 7) toast('A machine gets bored of silence. A person gets worried', 'gold', 5); continue; }
    q++; S.tick();
    await m.sleep(.7);
    if (q === 1) await m.say('unknown', 'I did not catch that. Ding!', { ...DING, auto: true });
    else if (q === 2) await m.say('unknown', 'I… still did not catch that. Ding.', { ...DING, auto: true });
    else break;
  }
  m.board = null;
}
// the booth on the roof of the Hub: egg boxes, one lamp, one microphone, no window that opens
const ROOF = () => ({ x: HUB.x - 14, z: HUB.z - 22, y: live.hub.h });
const boothMesh = (m, lit = 1) => { const R = ROOF(), g = bagMesh(m, b => { b.box(0, 0, 0, 4.6, .12, 3.6, 0x3a2c28, { id: 1720 }); b.box(0, .12, -1.72, 4.6, 2.7, .12, 0x6d4c35, { id: 1721 }); for (const s of [-1, 1]) b.box(s * 2.24, .12, 0, .12, 2.7, 3.5, 0x6d4c35, { id: 1721 }); b.box(0, 2.82, -.1, 5, .14, 4, 0x9aa1ab, { id: 1722 }); for (let i = 0; i < 9; i++) for (let k = 0; k < 5; k++) b.cyl(-2 + i * .5, .5 + k * .5, -1.6, .2, .12, 4, k % 2 ? 0xd9a066 : 0xc68b59, { r1: .06, id: 1723 + (i + k) % 2 }); b.box(0, .12, -.55, 2.4, .74, .8, 0x8a5a3b, { id: 1726 }); b.box(0, .86, -.55, 2.6, .06, .95, 0xb07a45, { id: 1727 }); b.tube([.86, .9, -.7], [.62, 1.22, -.5], .02, 5, 0x23232b); b.ball(.6, 1.26, -.48, .075, 0x23232b, { n: 8, m: 5, id: 1728 }); b.box(-.7, .92, -.6, .7, .5, .06, 0x23232b, { id: 1729 }); b.box(-.7, .95, -.565, .62, .42, .02, 0x7ff0ff, { id: 1730, k: lit ? 2 : 0 }); b.box(1.6, 2.2, -1.62, .5, .26, .1, 0xd2261c, { id: 1731, k: lit ? 2 : 0 }); for (let i = 0; i < 7; i++) b.box(-1.9 + i * .09, .12, -1.2, .06, .32, .24, [0xe0218a, 0xffd23f, 0x3a86ff][i % 3], { id: 1732 + i % 3 }); b.box(1.7, .12, -1.2, .5, .7, .5, 0x3f7a5a, { id: 1735 }); }, false); g.position.set(R.x, R.y, R.z); spot(m, [R.x + .9, R.y + 2.7, R.z + 1.7], [R.x - .1, R.y + .7, R.z - 1], .35, .62); solid(m, R.x, R.z - 1.7, 2.3, .1, 0, R.y, R.y + 3); solid(m, R.x, R.z - .55, 1.25, .5, 0, R.y, R.y + 1); for (const s of [-1, 1]) solid(m, R.x + s * 2.24, R.z, .1, 1.75, 0, R.y, R.y + 3); return R; };
const LEE = { tint: { 2: '#e0218a' } };
const leela = (m, R, o = {}) => { const a = m.actor('w4', R.x + (o.x ?? .1), R.z - 1.12, 0, { y: R.y + .12, ghost: 1, ...LEE }); a.free = 1; a.fy = R.y + .12; a.brain = null; a.nm = 'Leela'; a.play('sit'); return a; };
const LV = a => ({ actor: a, name: 'Leela' });
// a way up the back of the Hub
const hubLadder = m => { const x = HUB.x - HUB.hw - 1, z = HUB.z - 12, yaw = -PI / 2, l = { x: HUB.x - HUB.hw - .55, z, yaw, y0: Y0, y1: live.hub.h, l: null }; ladders.push(l); const g = bagMesh(m, b => { const H = l.y1 - l.y0; for (const s of [-.24, .24]) b.tube([s, 0, 0], [s, H + .9, 0], .035, 5, 0xffd23f, { id: 140 }); for (let y = .3; y < H; y += .34) b.tube([-.24, y, 0], [.24, y, 0], .025, 4, 0xffd23f, { id: 140 }); }); g.position.set(l.x, l.y0, l.z); g.rotation.y = yaw; m.un.push(() => { const i = ladders.indexOf(l); if (i >= 0) ladders.splice(i, 1); }); return { l, foot: [x - .6, z] }; };
// hold up the right card before the red light goes out
const CUES = { up: ['🥭', 'Your mangoes are looking forward to meeting you. Ding!', '#ffd23f'], right: ['☔', 'It may rain. This is not our fault. Ding!', '#8ecae6'], down: ['🎂', 'Happy birthday, valued number! Ding!', '#f4a6b7'], left: ['🛵', 'Your rider is near. Your rider is VERY near. Ding!', '#c77dff'] };
async function cueCards(m, a, script, o = {}) {
  const K = ['up', 'right', 'down', 'left']; let cur = null, t = 0, T = 1, oops = 0, hot = 0, last = '', pickd = null, ln = ''; const free = () => { P().locked = false; hud.stick = ''; }; P().locked = true; hud.stick = 'Hold up the right card'; m.un.push(free); const mt = m.meter('oops', 'They noticed');
  const B = board(m, 560, 250, (g, tt) => { box(g, 5, 5, 550, 240, '#3a2c28', 7, 14); dots(g, 9, 9, 542, 232, '#4d3c36', 10, 1.8); const on = !!cur; disc(g, 82, 78, 40, on ? RED : '#4a2a28', 6); if (on) { text(g, CUES[cur][0], 82, 82, 44, INK, { f: 'sans-serif' }); g.strokeStyle = GOLD; g.lineWidth = 8; g.beginPath(); g.arc(82, 78, 48, -PI / 2, -PI / 2 + PI * 2 * clamp(t / T)); g.stroke(); } text(g, on ? 'ON AIR' : 'off air', 82, 146, 20, on ? '#ff7a6b' : '#8a7a70', { line: 5 }); for (const [k, x, y] of [['up', 350, 62], ['left', 246, 126], ['right', 454, 126], ['down', 350, 190]]) { const h = pickd === k && hot > 0; box(g, x - 46, y - 32 - (h ? 10 : 0), 92, 62, h ? '#fff' : CUES[k][2], 5, 8); text(g, CUES[k][0], x, y + 1 - (h ? 10 : 0), 36, INK, { f: 'sans-serif' }); } disc(g, 350, 126, 13, PAPER, 4); void tt; void last; }, { at: 'low', u: 40 });
  m.board = { kind: 'cue', get cur() { return cur; } };
  const u = m.tick(dt => { hot -= dt; mt.v = oops / (o.max || 4); mt.c = oops > 1 ? 'warn' : ''; if (!cur) return; t -= dt; const x = Math.abs(I.mx) > .55 ? I.mx > 0 ? 'right' : 'left' : Math.abs(I.my) > .55 ? I.my > 0 ? 'up' : 'down' : null; let r = null; if (x) { r = x === cur ? 1 : 0; pickd = x; hot = .5; } else if (t <= 0) r = 0; if (r !== null) { if (r) { S.pick(); emit('buzz', 30); ln = CUES[cur][1]; } else { oops++; S.no(); emit('buzz', 160); ln = pick(['Your… umbrella… has been… divorced. Ding!', 'Happy mangoes to you. Ding?', 'It may birthday. This is not your fault. Ding!']); } cur = null; if (oops >= (o.max || 4)) m.fail('A man in a purple tie came up to ask whether she was feeling well'); } });
  try { let k = 0; for (const s of script) { if (typeof s === 'number') { for (let i = 0; i < s; i++) { let q; do q = pick(K); while (q === last); last = q; T = t = (o.t || 2.5) - Math.min(1, k * .07); k++; cur = q; S.tick(); await m.until(() => !cur); await m.say('leela', ln, { ...LV(a), auto: true, kind: '', mood: 'happy' }); await m.until(() => Math.abs(I.mx) + Math.abs(I.my) < .4); } } else if (typeof s === 'function') s(); else await m.say(s[0], s[1], { auto: true, kind: '', ...(s[0] === 'leela' ? LV(a) : {}), ...(s[2] || {}) }); } } finally { u(); B.close(); free(); m.noMeter('oops'); m.board = null; }
}
mission({
  id: 'v3', main: 1, scoped: 1, title: 'Press One for Nobody', sub: 'Somewhere behind the machine there is a chair', pay: 2000, rep: 104, music: 'comic', endText: 'GOOD MORNING', load: ['zoya', 'raman', 'w5', 'w4'],
  giver: () => ({ x: GZ()[0], z: GZ()[1], name: 'Zoya’s Garage', icon: 'Z' }),
  stages: [
    {
      at: () => ({ x: GZ()[0] - 3, z: GZ()[1] + 1, yaw: 1, hour: 14, rain: 0 }), quiet: 1, run: async m => {
        night(m, 14);
        quiet(m, .1);
        await m.off();
        await fade(1, .2);
        const [x, z] = GZ(), zz = m.actor('zoya', x - 1.4, z - .9, -PI / 2 + .3), ra = m.actor('raman', x - 1.2, z + 1.2, -PI / 2 - .3); zz.brain = ra.brain = null;
        P().put(x - 3.4, z, PI / 2, Y0);
        fade(0, .4);
        await m.scene(async () => {
          shoot([x - 5.6, 2.9, z + 3.4], [x - 2, 2.3, z], 44, [x - 5, 2.7, z + 2.9]);
          await m.lines([
            ['zoya', 'There is one number. It is on the bottom of the app, in grey, on grey. My mother rang it once and got a person.', { do: 'talk1' }],
            ['vetri', 'How?'],
            [() => cine.near(zz, 12, 1.4, 1.58, { fov: 30 })],
            ['zoya', 'She does not remember. She fell asleep with the phone in her hand.', { mood: 'calm' }],
            [() => cine.near(ra, -12, 1.4, 1.6, { fov: 30 })],
            ['raman', 'Interesting. When somebody goes quiet on the telephone, a machine gets bored. But a person gets WORRIED.', { mood: 'sly' }],
          ]);
        });
        P().man.layer('call', 'phone', 'r');
        m.un.push(() => P().man.layer('call', null));
        m.goal('Get a real person to answer');
        await pressOne(m);
        m.goal('');
        play('tender');
        await m.sleep(.6);
        await m.scene(async () => {
          cine.near(P(), 12, 1.4, 1.62, { fov: 30 });
          await m.lines([
            ['unknown', '…Hello?', DING],
            ['unknown', '…Are you all right? Sir? Madam? You can just breathe, if you like. I will wait.', { ...DING, mood: 'worry' }],
            [() => cine.near(P(), -10, 1.15, 1.62, { fov: 27 })],
            ['vetri', 'Good morning.', { mood: 'calm' }],
            ['unknown', '…It is you. Forty thousand, four hundred and eighteen. You say that every time. To the APP.', { ...DING, mood: 'shock' }],
            ['vetri', 'Somebody had to be in there.', { mood: 'happy' }],
            ['unknown', 'I cannot talk. They count my words. I can only say what is on the cards. Please. Do not hang up. LISTEN to the cards.', { ...DING, mood: 'worry' }],
          ]);
        });
        const ACR = ['Returns are not possible.', 'Our robots are smiling.', 'Open your door, please.', 'Feedback is a gift.'];
        for (let n = 0; ; n++) {
          const B = board(m, 520, 260, (g, t) => { box(g, 5, 5, 510, 250, PAPER, 7, 8); dots(g, 9, 9, 502, 242, '#eadfca', 10, 1.6); ACR.forEach((l, i) => { if (t < i * .9 + .2) return; const hot = n > 0 || t > 9; if (hot) disc(g, 44, 45 + i * 56, 21, GOLD, 4); text(g, l[0], 44, 46 + i * 56, 30, INK, { w: 800, f: '"Baloo 2", sans-serif' }); text(g, l.slice(1), 66, 47 + i * 56, 23, INK, { a: 'left', w: 700, f: '"Baloo 2", sans-serif' }); }); }, { u: 46 });
          for (const l of ACR) await m.say('unknown', l + ' Ding!', { ...DING, auto: true });
          if (!n) await m.say('raman', 'Telegrams were paid by the word. Kayal used to hide a whole word in the first letters. Read it DOWNWARDS, kanna.', { auto: true, kind: '', actor: ra, mood: 'happy' });
          m.board = { kind: 'ask', want: 2 };
          const i = await choose(['In the lobby', 'In the lift', 'On the roof', 'Under the floor'], m.dead);
          m.board = null; B.close();
          if (i === 2) break;
          S.no();
          await m.say('unknown', 'I will repeat that. Slowly. …You ARE listening, are you not? Ding!', { ...DING, auto: true });
        }
        S.win(); word('ROOF!', undefined, 0, 0, '#ffd23f', 1.6);
        P().man.layer('call', null);
        await m.sleep(.9);
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: HUB.x - HUB.hw - 9, z: HUB.z - 10, yaw: PI / 2, hour: 21.6, rain: 0 }), music: 'stealth', quiet: 1, run: async m => {
        night(m, 21.6);
        quiet(m, .05);
        m.noBike = 1;
        const H = hubLadder(m), R = boothMesh(m), a = leela(m, R);
        await here(m, { x: HUB.x - HUB.hw - 7, z: HUB.z - 10, yaw: PI / 2, y: Y0 });
        const F = fx => { fx.quad(R.x + 1.6, R.y + 2.32, R.z - 1.5, 1.6, 1.6, 0, [1, .25, .2], .6 + .2 * sin(G.time * 3)); fx.quad(R.x, R.y + .14, R.z + 1.4, 7, 5, 0, [1, .85, .55], .3, { flat: 0 }); }; G.fxq.push(F);
        m.goal('Climb onto the roof of the Hub');
        m.mark('lad', H.foot[0], H.foot[1], { y: Y0, near: 1 });
        await m.until(() => P().y > live.hub.h - .4 && P().mode === 'foot');
        m.unmark('lad');
        m.goal('There is a light on up here');
        await m.at(R.x, R.z + 2.2, 'Say good morning', { r: 1.8, y: R.y });
        await m.scene(async () => {
          P().put(R.x + .1, R.z + 1.5, PI, R.y); a.play('sit');
          const over = () => shoot([R.x + 1.5, R.y + 1.95, R.z + 3.2], [R.x, R.y + 1.25, R.z - .8], 42, [R.x + 1.2, R.y + 1.85, R.z + 2.7]), her = (d = 1) => shoot([R.x - .5 * d, R.y + 1.5, R.z + .75], [R.x + .1, R.y + 1.32, R.z - 1.05], 38, [R.x - .4 * d, R.y + 1.46, R.z + .5]);
          over();
          await m.lines([
            ['vetri', 'Good morning.', { mood: 'happy' }],
            [() => her()],
            ['leela', '…You are taller than your rating.', { ...LV(a), mood: 'shock' }],
            [over],
            ['vetri', 'There is a DOOR. It is open. Why are you still in here?', { mood: 'worry' }],
            [() => her(-1)],
            ['leela', 'The door is not locked. The CONTRACT is locked. Four years. If I stop, I owe them for the microphone.', { ...LV(a), mood: 'sad' }],
            ['leela', 'I am Leela. I have said “Ding” two million times. I have never once met a—', { ...LV(a), mood: 'calm' }],
            [() => { S.alert(); her(); }],
            ['leela', 'Red light! It is LIVE! The cards! Hold up the CARDS!', { ...LV(a), mood: 'shock', kind: 'shout' }],
          ]);
        });
        m.goal('Hold up the card that matches the light');
        G.cam.shot = { rail: 1, f(dt, c) { c.position.set(R.x + 1.3, R.y + 1.95, R.z + 2.5); c.lookAt(R.x - .1, R.y + .95, R.z - .9); c.fov = 44; } };
        const keep = m.tick(() => { if (!G.cut && !G.cam.shot) G.cam.shot = { rail: 1, f(dt, c) { c.position.set(R.x + 1.3, R.y + 1.95, R.z + 2.5); c.lookAt(R.x - .1, R.y + .95, R.z - .9); c.fov = 44; } }; });
        await cueCards(m, a, [
          2, ['leela', 'I read every line. The mangoes. The rain. The day your rating falls, that is me as well. They write it. I only say it nicely.', { mood: 'sad' }],
          2, ['vetri', 'Who is “they”?'], ['leela', 'One old gentleman. He came up once. He wiped his shoes. He said I had a lovely voice, and would I mind never using it.', { mood: 'worry' }],
          3, ['vetri', 'There is a sack in this building. Canvas. Forty-one letters.'], ['leela', 'Item forty-one R! “Do not scan. Do not open. Do not DROP.” I read that label on Sunday!', { mood: 'shock' }],
          3, ['vetri', 'Where did they put it?'], ['leela', 'I only read the labels. Nobody tells a voice where things ARE. But there are cameras inside. And lasers. And three hundred of those polite little fridges.', { mood: 'worry' }],
          4, ['vetri', 'So nobody could walk in.'], ['leela', 'Nobody could WALK in, no.', { mood: 'sly' }],
        ], { t: 2.6 + m.fails * .4, max: 4 });
        keep(); G.cam.shot = null;
        S.win();
        await m.scene(async () => {
          shoot([R.x + 1.5, R.y + 1.95, R.z + 3.2], [R.x, R.y + 1.25, R.z - .8], 42, [R.x + 1.2, R.y + 1.85, R.z + 2.7]);
          await m.lines([
            ['leela', 'There is a hatch in the roof. For the pigeons. It is about THIS big.', { ...LV(a), mood: 'calm' }],
            ['vetri', '…I know a boy who has something about that big.', { mood: 'sly' }],
          ]);
        });
        G.lockHour = false;
        await fade(1, .3);
      },
    },
  ],
  then() { P().put(HUB.x - HUB.hw - 8, HUB.z - 8, 0); bikeAt(HUB.x - HUB.hw - 9, HUB.z - 5, 0); fade(0, .5); message('pintu', 'Vetri Anna! Zoya Akka says you need my DRONE. It is not a toy. It is SIXTY GRAMS. The box says “toy” but the box is wrong.'); },
});

// ===================================================================== 4. SIXTY GRAMS
const RK = [-28, -17, -6, 6, 17, 28], H7 = (x, z, y = 0) => [HUB.x + x, Y0 + y, HUB.z + z];
mission({
  id: 'v4', main: 1, scoped: 1, title: 'Sixty Grams', sub: 'It is not a toy. The box is wrong', pay: 2100, rep: 106, music: 'stealth', endText: 'NOT A TOY', load: ['pintu', 'zoya', 'w5', 'w4'],
  giver: () => ({ x: HUB.x - HUB.hw - 6, z: HUB.z - 12, name: 'Behind the Hub', icon: 'P' }),
  stages: [
    {
      at: () => ({ x: HUB.x - HUB.hw - 9, z: HUB.z - 10, yaw: PI / 2, hour: 22.6, rain: 0 }), music: 'comic', quiet: 1, run: async m => {
        night(m, 22.6);
        quiet(m, .05);
        await m.off();
        const x = HUB.x - HUB.hw - 6, z = HUB.z - 13, p = npc(m, 'pintu', [x, z], -PI / 2, 'Pintu'), zz = npc(m, 'zoya', [x + 1.4, z - 1.8], -PI / 2 + .5, 'Zoya'); zz.brain = null;
        const dr = bagMesh(m, b => { b.box(0, 0, 0, .2, .08, .28, 0xf7a516, { id: 1600 }); for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { b.tube([0, .04, 0], [a * .22, .06, c * .22], .014, 4, 0x23232b, { id: 1602 }); b.box(a * .22, .09, c * .22, .26, .008, .025, 0x23232b, { id: 1605 }); } }); m.tick(() => dr.position.set(p.x + sin(p.yaw) * .5, Y0 + 1.5 + sin(G.time * 3) * .08, p.z + cos(p.yaw) * .5));
        await meet(m, p, [
          ['pintu', 'Rules. One: do not crash. Two: do not crash. Three: her name is Lakshmi, after the cow.', { mood: 'calm' }],
          ['vetri', 'How long does the battery last?', { mood: 'worry' }],
          ['pintu', 'Long enough for one song. A SHORT song. But their robots charge on green mats. So can she.', { mood: 'sly' }],
          ['zoya', 'The hatch is above the middle aisle. Leela will talk on the loudspeaker. She can only use the cards, so… listen sideways.', { actor: zz, mood: 'calm' }],
          ['pintu', 'And Vetri Anna? If she gets scared, go UP. Everybody forgets about up.', { mood: 'happy' }],
        ]);
        await fade(1, .35);
      },
    },
    {
      at: () => ({ x: HUB.x - HUB.hw - 8, z: HUB.z - 13, yaw: PI / 2, hour: 22.8, rain: 0 }), quiet: 1, run: async m => {
        night(m, 22.8);
        quiet(m, 0);
        m.noBike = 1;
        P().put(HUB.x - HUB.hw - 8, HUB.z - 13, PI / 2, Y0);
        setTimeout(() => fade(0, .6), 80);
        const Lx = [H7(-17, -24, 5.9), H7(-6, -2, 5.9), H7(17, 20, 5.9), H7(28, -6, 5.9), H7(6, -32, 5.9), H7(-28, 24, 5.9)], N = ['“One cricket bat. For a Mr. Das. He has moved.”', '“Eleven hundred paper hats.”', '“Return to sender. Sender has also moved.”', '41-R', '“This side up.” It is upside down', '“Fragile: feelings.”'];
        const cr = Lx.map((q, i) => { const g = bagMesh(m, b => { b.box(0, 0, 0, 1.1, .8, .9, i === 3 ? 0x8a5a3b : 0xc68b59, { id: 1740 + i }); b.box(0, .25, -.455, .5, .3, .02, 0xffffff, { id: 1750 }); b.box(0, .25, .455, .5, .3, .02, 0xffffff, { id: 1750 }); b.box(0, .8, 0, .16, .012, .92, 0xf1e3c0, { id: 1751 }); }, false); g.position.set(...q); solid(m, q[0], q[2], .55, .45, 0, q[1], q[1] + .8); return { x: q[0], y: q[1] + .4, z: q[2], label: N[i], right: i === 3 }; });
        const pads = [H7(-22.5, 6, .05), H7(11.5, -10, .05), H7(22.5, 31, .05), H7(0, -36, .05)], hot = m.tick(() => { });
        void hot;
        m.goal('Read the labels. Find item 41-R');
        await flyDrone(m, {
          at: H7(0, 6, 7.6), yaw: 0, top: Y0 + 8.7, bat: 74 + m.fails * 12, spots: cr, pads,
          fans: [[HUB.x, HUB.z - 12, 3.2], [HUB.x + 11.5, HUB.z + 8, 3.1], [HUB.x - 22.5, HUB.z - 14, 2.9], [HUB.x + 22.5, HUB.z - 20, 2.9]],
          beams: [{ x: HUB.x + 11.5, z: HUB.z - 14, yaw: 0, len: 9, y0: Y0 + .8, y1: Y0 + 6, w: 1.1 }, { x: HUB.x + 22.5, z: HUB.z + 6, yaw: 0, len: 9, y0: Y0 + .8, y1: Y0 + 8, w: .9, p: 1 }, { x: HUB.x - 11.5, z: HUB.z + 12, yaw: 0, len: 9, y0: Y0 + .8, y1: Y0 + 6.4, w: 1, p: 2 }, { x: HUB.x + 22.5, z: HUB.z - 14, yaw: 0, len: 9, y0: Y0 + 2, y1: Y0 + 8, w: 1.3, p: .4 }, { x: HUB.x - 22.5, z: HUB.z - 2, yaw: 0, len: 9, y0: Y0 + .8, y1: Y0 + 7, w: 1.2, p: 1.5 }],
          exit: H7(0, 6, 8), hints: [[3, 'Attention please. Will the robot on the TOP SHELF kindly put its hat back on. Ding!'], [17, 'A pair of spectacles has been found on the EAST side. Nowhere near the west. Ding!'], [34, 'The last rack is feeling lonely. The very LAST one. Ding!'], [52, 'Somebody has left a fan running near rack six. Just… AFTER the red line. Ding!']],
          found: () => { m.goal('Got it! Back up through the hatch'); S.alert(); play('chase'); m.chat([[.2, 0], ['unknown', 'That is NOT a pigeon. I repeat, not a pigeon. …It is a very small pigeon. Ding!', { name: 'The loudspeaker' }], [2.4, 0], ['pintu', 'UP! Everybody forgets about UP!', {}]]); },
        });
        S.win(); word('SHE IS OUT!', undefined, 0, 0, '#ffd23f', 1.8);
        await fade(1, .35);
        P().put(HUB.x - HUB.hw - 7.6, HUB.z - 13, PI / 2, Y0);
        const p = m.actor('pintu', HUB.x - HUB.hw - 6, HUB.z - 13, -PI / 2), zz = m.actor('zoya', HUB.x - HUB.hw - 5, HUB.z - 14.6, -PI / 2 + .4); p.brain = zz.brain = null;
        fade(0, .4);
        play('comic');
        await m.scene(async () => {
          cine.two(P(), p, { d: 2.9 });
          await m.lines([
            ['pintu', 'Not ONE scratch. …One scratch. She will tell people it was a shark.', { mood: 'happy' }],
            ['vetri', 'East side, last rack, top shelf. It is really there. My mother’s sack.', { mood: 'happy' }],
            [() => cine.near(zz, 12, 1.4, 1.58, { fov: 31 })],
            ['zoya', 'And it weighs eleven kilos, and Lakshmi weighs sixty grams. How do we get it OUT?', { mood: 'worry' }],
            ['leela', 'The robots move everything. And the robots only follow the arrows on the floor. Ding.', { name: 'Leela', kind: 'phone', mood: 'sly' }],
            ['leela', 'I do not know who paints the arrows. But I know which computer they are painted IN.', { name: 'Leela', kind: 'phone', mood: 'happy' }],
          ]);
        });
        G.lockHour = false;
        await fade(1, .3);
      },
    },
  ],
  then() { P().put(HUB.x - HUB.hw - 8, HUB.z - 8, 0); bikeAt(HUB.x - HUB.hw - 9, HUB.z - 5, 0); fade(0, .5); message('leela', 'It is me. I have never written a message before. Only read them. Come up. Bring something to eat that is not a mango.'); },
});

// ===================================================================== 5. TURN LEFT AT THE ARROW
mission({
  id: 'v5', main: 1, scoped: 1, title: 'Turn Left at the Arrow', sub: 'Have a word with the floor', pay: 2100, rep: 108, music: 'tense', endText: 'DOCK FOUR', load: ['w5', 'zoya', 'raman', 'w4'],
  giver: () => ({ x: HUB.x - HUB.hw - 1.6, z: HUB.z - 12, name: 'The roof of the Hub', icon: 'L' }),
  stages: [
    {
      at: () => ({ x: HUB.x - HUB.hw - 6, z: HUB.z - 11, yaw: PI / 2, hour: 1, rain: 0 }), quiet: 1, run: async m => {
        night(m, 1);
        quiet(m, 0);
        await m.off();
        m.noBike = 1;
        await fade(1, .25);
        const R = boothMesh(m), a = leela(m, R, { x: .15 }), F = fx => { fx.quad(R.x, R.y + .14, R.z + 1.4, 7, 5, 0, [1, .85, .55], .3, { flat: 0 }); fx.quad(R.x - .7, R.y + 1.3, R.z - .4, 1.6, 1.2, 0, [.5, .95, 1], .35); }; G.fxq.push(F);
        P().put(R.x - .9, R.z + 1.1, PI - .3, R.y); P().locked = true;
        const over = () => shoot([R.x + 1.5, R.y + 1.95, R.z + 3.2], [R.x, R.y + 1.25, R.z - .8], 42, [R.x + 1.2, R.y + 1.85, R.z + 2.7]), her = (d = 1) => shoot([R.x - .3 * d, R.y + 1.5, R.z + .8], [R.x + .5, R.y + 1.32, R.z - 1.05], 38, [R.x - .2 * d, R.y + 1.46, R.z + .55]);
        fade(0, .5);
        await m.scene(async () => {
          over();
          await m.lines([
            ['vetri', 'If we steal it from in here, it is only a theft. It is his building.', { mood: 'calm' }],
            [() => her()],
            ['leela', 'So do not steal it. SEND it. Dock four. There is a truck at dock four at five every morning.', { ...LV(a), mood: 'sly' }],
            [over],
            ['vetri', 'And then it is on the road.', { mood: 'happy' }],
            [() => her(-1)],
            ['leela', 'Is the road better?', { ...LV(a), mood: 'calm' }],
            [() => cine.near(P(), -14, 1.3, 1.62, { fov: 29 })],
            ['vetri', 'The road is OURS.', { mood: 'sly' }],
          ]);
        });
        const cam = { rail: 1, f(dt, c) { c.position.set(R.x + .6, R.y + 1.9, R.z + 2.6); c.lookAt(R.x, R.y + 1, R.z - 1); c.fov = 44; } }, keep = m.tick(() => { if (!G.cut && (!G.cam.shot || G.cam.shot.rail)) G.cam.shot = cam; });
        const say = [
          [['leela', 'A robot goes straight until something stops it. Then it turns right. If you draw an arrow, it obeys the arrow. They are very well brought up.', { mood: 'calm' }]],
          [['leela', 'Now there are two on the floor. The blue one is carrying biscuits. It has to get home as well, or the biscuits ring a bell.', { mood: 'worry' }]],
          [['leela', 'Three. Red squares are the shredder. I do not like the shredder. I have to say “Thank you for your parcel” afterwards.', { mood: 'sad' }]],
          [['leela', 'Last floor. And then dock four. I have never helped anybody before. I have only THANKED them for it.', { mood: 'happy' }]],
        ];
        const f0 = G.s.flags.v5i || 0;
        for (let i = f0; i < FLOORS.length; i++) {
          await m.lines(say[i].map(([w, t, x]) => [w, t, { ...LV(a), ...x, auto: true, kind: '' }]));
          m.goal(i ? `Send every robot home. Floor ${i + 1} of ${FLOORS.length}` : 'Draw arrows. Send the star to dock 4');
          await floorArrows(m, FLOORS[i], { title: ['NIGHT SHIFT', 'BISCUITS', 'THE SHREDDER', 'DOCK FOUR'][i] });
          G.s.flags.v5i = i + 1;
        }
        G.s.flags.v5i = 0;
        m.goal('');
        keep(); G.cam.shot = null;
        await m.scene(async () => {
          her();
          await m.lines([
            ['leela', 'It is in. It is IN the truck. Forty-one R. “Do not scan, do not open, do not DROP.” Ding. Ding! DING!', { ...LV(a), mood: 'happy' }],
            [over],
            ['vetri', 'Leela. When this is over, what will you do?', { mood: 'calm' }],
            [() => her(-1)],
            ['leela', 'I will answer a telephone. And I will say: hello. And then I will stop talking, and hear what they SAY.', { ...LV(a), mood: 'happy' }],
          ]);
        });
        G.lockHour = false;
        await fade(1, .3);
      },
    },
  ],
  then() { P().put(HUB.x - HUB.hw - 8, HUB.z - 8, 0); bikeAt(HUB.x - HUB.hw - 9, HUB.z - 5, 0); fade(0, .5); message('zoya', 'Five o’clock. Big purple lorry. I have told a few people. I said “bring a friend”. I may have said it nine hundred times.'); },
});

// ===================================================================== 6. NINE HUNDRED SCOOTERS
const KERBS = [[-1040, -60, 3], [-1040, 60, 3], [-968, 0, 3], [-900, -60, 3], [-900, 80, 3], [-785, -80, 3], [-785, 90, 3], [-850, 0, 3], [-840, 146, 2], [-840, -165, 2], [-968, 146, 2], [-968, -165, 2]];
const TRUCK = () => { const L = [[-1040, -165], [-900, -165], [-785, -165], [-785, 0], [-785, 146], [-900, 146], [-1040, 146], [-1040, 0], [-900, 0], [-785, 0], [-785, -165], [-900, -165], [-900, 0], [-900, 146], [-785, 146], [-785, 285], [-669, 285]], o = []; for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], n = Math.ceil(hyp(b[0] - a[0], b[1] - a[1]) / 7); for (let k = 0; k < n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } o.push(L.at(-1)); return o; };
mission({
  id: 'v6', main: 1, scoped: 1, title: 'Nine Hundred Scooters', sub: 'Bring a friend', pay: 2300, rep: 112, music: 'drive', endText: 'THE ROAD IS OURS', load: ['zoya', 'kamala', 'raman', 'm3'],
  giver: () => ({ x: HUB.x - 20, z: HUB.z + HUB.hd + 14, name: 'Outside the Hub', icon: 'J' }),
  stages: [
    {
      at: () => ({ x: HUB.x + 14, z: -8, yaw: PI / 2, hour: 5, rain: 0, bike: [HUB.x + 18, -5, PI / 2] }), quiet: 1, run: async m => {
        night(m, 5.2);
        quiet(m, .1);
        life.traffic = 0;
        const zz = npc(m, 'zoya', [HUB.x + 22, -9], -PI / 2, 'Zoya');
        await m.off();
        await meet(m, zz, [
          ['zoya', 'The lorry has left. Two men, one flask, no idea. If one scooter gets in its way, it is an accident.', { mood: 'sly' }],
          ['vetri', 'And if it is two?'],
          ['zoya', 'Coincidence. Twenty-two is a TRAFFIC JAM. They are waiting at the kerbs, all over the grid. Ride past them. They will follow you.', { mood: 'happy', do: 'talk1' }],
          ['vetri', 'Follow ME? Where?', { mood: 'worry' }],
          ['zoya', 'Vetri. They have followed an APP for four years. You are at least visible.', { mood: 'calm' }],
        ]);
        m.goal('Get on Toofan');
        m.mark('bk', G.bike.x, G.bike.z, { gps: false, icon: 'T' });
        await m.until(() => P().car);
        m.unmark('bk');
        const T = m.st.T = new Tail(m, { gap: 2.9 });
        m.goal('Pick up riders at the purple marks');
        m.chat([[7, 0], ['zoya', 'Do NOT brake suddenly. There are people behind you who believe in you.', {}], [13, 0], ['meher', 'Good morning, Neelapatnam. If you are stuck behind a scooter, look behind that scooter. And behind that one.', {}], [12, 0], ['zoya', 'Somebody’s grandmother has joined. She does not have a parcel. She has a DRUM.', {}]]);
        await gather(m, T, KERBS, { need: 22, time: 140 + m.fails * 25 });
        word('TWENTY-TWO!', undefined, 0, 0, '#ffd23f', 1.8);
        S.brass?.();
        play('chase');
        m.chat([[.3, 0], ['zoya', 'There it is! Purple lorry! Get in FRONT, and then… just be slow. Be as slow as a government office!', {}], [14, 0], ['m3', 'WHERE DID ALL OF YOU COME FROM?', { name: 'The driver', kind: 'phone' }]]);
        const N = nearest(P().x, P().z), pts = TRUCK(); let bi = 0, bd = 1e9; pts.slice(0, 90).forEach((p, i) => { const d = Math.abs(hyp(p[0] - N.x, p[1] - N.z) - 75); if (d < bd) { bd = d; bi = i; } });
        const c = await boxIn(m, T, pts.slice(bi), { v: 9.2 + clamp(ease(m)) * 1.4 - m.fails * .6 });
        S.win(); word('STOP!', c.x, c.y + 5, c.z, '#ff7a6b', 1.8); S.skid?.();
        m.goal('');
        await m.sleep(1.4);
        m.st.tx = c.x; m.st.tz = c.z; m.st.ty = c.yaw;
        G.s.flags.v6 = [+c.x.toFixed(1), +c.z.toFixed(1), +c.yaw.toFixed(2)];
        await fade(1, .4);
      },
    },
    {
      at: () => { const f = G.s.flags.v6 || [-785, 60, 0]; return { x: f[0] - sin(f[2]) * 8, z: f[1] - cos(f[2]) * 8, yaw: f[2], hour: 6, rain: 0 }; }, music: 'tense', quiet: 1, run: async m => {
        night(m, 6);
        quiet(m, 0);
        m.noBike = 1;
        const [x, z, yaw] = G.s.flags.v6 || [-785, 60, 0], F = [sin(yaw), cos(yaw)], R = [F[1], -F[0]], at = (f, r) => [x + F[0] * f + R[0] * r, z + F[1] * f + R[1] * r], c = m.car('rig', x, z, yaw, 0x6a1b9a, { noEnter: 1, phys: 1 }); c.y = ground(x, z, 3, .3);
        for (let i = 0; i < 14; i++) { const [X, Z] = at(-9 - (i / 7 | 0) * 3.4 - (i % 2) * .8, -5 + (i % 7) * 1.65), q = m.car('scooter', X, Z, yaw + rr(-.2, .2), [0x6a4fd0, 0xe0218a, 0x7b2cbf][i % 3], { noEnter: 1, phys: 1 }); giveRider(q); }
        const [px, pz] = at(-6.4, 0), [kx, kz] = at(-6.2, 1.8), [zx, zz_] = at(-6.6, -1.9), k = m.actor('kamala', kx, kz, 0), zz = m.actor('zoya', zx, zz_, 0); k.brain = zz.brain = null;
        P().put(px, pz, yaw, ground(px, pz, 3, .3)); for (const q of [k, zz]) q.yaw = yaw;
        const sack = bagMesh(m, b => { b.egg(0, .3, 0, .42, .34, .34, 0xc9b79c, { n: 10, m: 7, id: 1760 }); b.tube([0, .58, 0], [.12, .82, .03], .09, 6, 0xc9b79c, { id: 1761 }); b.box(0, .26, .34, .4, .24, .02, 0xf6f3ec, { id: 1762 }); }); const [sx, sz] = at(-5.2, .1); sack.position.set(sx, ground(sx, sz, 3, .3), sz); sack.rotation.y = yaw + PI;
        await here(m, { x: px, z: pz, yaw, y: ground(px, pz, 3, .3) });
        m.goal('Open the sack');
        await m.at(sx - F[0] * .8, sz - F[1] * .8, 'Open the sack', { r: 1.6 });
        S.page();
        await m.scene(async () => {
          cine.near(P(), 14, 1.4, 1.5, { fov: 31 });
          await m.lines([
            ['vetri', '…It is light.', { mood: 'worry' }],
            [() => { sack.scale.set(1.1, .35, 1.1); shoot([sx + R[0] * 1.2 - F[0] * 1.3, 2.5, sz + R[1] * 1.2 - F[1] * 1.3], [sx, 1.6, sz], 38, [sx + R[0] - F[0] * 1.1, 2.3, sz + R[1] - F[1] * 1.1], null, 32, 5); }],
            ['zoya', 'It is EMPTY? We stopped a CITY for an empty BAG?', { actor: zz, mood: 'angry' }],
          ]);
        });
        await letter(m, ['Item 41-R. *Contents withdrawn, in person.*', 'Twenty-first of June, 6:15 in the evening.', 'Reason: “I would rather carry it myself. One cannot be too careful with registered post.”', 'Shoes: wiped.'], { head: 'JhatPat Hub. Slip 41-R', sign: 'V. Pillai' });
        await m.scene(async () => {
          cine.near(k, -12, 1.4, 1.6, { fov: 30 });
          await m.lines([
            ['kamala', 'He took it out on Sunday. While we were all on a TRAIN. …Yes, it is my badge. The Deputy Commissioner never found the form. He could not find my desk, either.', { mood: 'sly' }],
            [() => cine.near(P(), 12, 1.2, 1.62, { fov: 28 })],
            ['vetri', 'He may not open it. He may not burn it. If one of them is lost, he has to pay for it for ever. He can only carry it. Until the ninth of July.', { mood: 'calm' }],
            ['vetri', 'Eleven kilos. He is sixty-four. He has been carrying that up his LADDER.', { mood: 'shock' }],
            [() => cine.near(zz, 12, 1.4, 1.58, { fov: 30 })],
            ['zoya', 'Do not you dare feel sorry for him.', { mood: 'angry' }],
            ['vetri', 'I do not. …A bit. In the knees.', { mood: 'sad' }],
            [() => { S.ring?.(); cine.near(k, 12, 1.3, 1.6, { fov: 30 }); }],
            ['kamala', 'Your telephone, Vetri. It says “Number withheld, with apologies”.', { mood: 'worry' }],
          ]);
        });
        G.lockHour = false;
        await fade(1, .3);
      },
    },
  ],
  then() { const f = G.s.flags.v6 || [-785, 60, 0], n = nearest(f[0], f[1]); P().put(n.x + n.dz * 2, n.z - n.dx * 2, 0); bikeAt(n.x + n.dz * 3, n.z - n.dx * 3 + 2, 0); fade(0, .5); message('pillai', 'My dear boy. I do not like to ring while people are standing in the road. Shall we say six o’clock, by the fountain? I shall telephone. Do sit down, it may take a little while.'); },
});

// ===================================================================== 7. AFTER YOU
const DUEL = [
  ['Good evening, Vetri. I hope I am not interrupting your revolution?', ['Not at all, sir. We were just closing the road. It can wait for you.', 1], ['What do you WANT?', 0], ['No, sir. In fact we were just about to stop.', 2]],
  ['I only wish to help. I should like to give every one of them their number back. All I ask is a small signature.', ['That is generous. Where do I sign?', 2], ['How kind. They have names, sir. I will ask whether they would like the numbers as well.', 1], ['Keep your numbers!', 0]],
  ['Your father looks tired, I thought. It would be a pity if he had to go back to that hill.', ['LEAVE MY FATHER OUT OF THIS!', 0], ['You are right, sir. Perhaps we should all go home.', 2], ['He sends his regards, sir. He asks whether you are taking your medicine.', 1]],
  ['Ha. Very good. You know, I could simply have you all arrested. It would only take a form.', ['Of course, sir. I believe Inspector Kamala still has a spare one. She would be glad to post it to you.', 1], ['Try it, old man!', 0], ['Please, sir. There is no need for a form. I will tell them to move.', 2]],
  ['Those letters are waste paper in twelve days. I am only keeping them dry. You might thank me.', ['Thank you, sir. You may keep them, then.', 2], ['You are a THIEF!', 0], ['Thank you, sir. Truly. Nobody else would have carried them so carefully. May I offer to carry them now?', 1]],
  ['You are your mother’s son. She was also very… polite. She asked me for a slip.', ['Did you ever find it, sir?', 1], ['Do not you TALK about her!', 0], ['I am sorry about that, sir. She should have given you the sack.', 2]],
];
async function politeDuel(m) {
  let lost = 0, i = 0; const mt = m.meter('tea', 'His temper', 0), ms = m.meter('calm', 'Your manners', 1);
  for (; i < DUEL.length; i++) {
    const [q, ...O] = DUEL[i], L = [...O].sort(() => Math.random() - .5);
    await m.say('pillai', q, { kind: 'phone', auto: true, mood: 'happy' });
    m.board = { kind: 'ask', want: L.findIndex(o => o[1] === 1) };
    let t = 11 + m.fails * 3 - i * .5; const T = t, u = m.tick(dt => { t -= dt; ms.v = clamp(t / T); ms.c = t < 3 ? 'bad' : ''; ms.n = 'Answer him. Politely'; }), g = G.choosePhone; void g;
    const late = new Promise(r => { const w = m.tick(() => { if (t <= 0) { w(); r(-1); } }); });
    let c; const el = choose(L.map(o => o[0]), () => m.over || t <= 0); try { c = await Promise.race([el, late]); } catch { c = -1; } el.catch?.(() => { }); u(); m.board = null;
    if (c < 0) { document.querySelector('.pick')?.remove(); G.choice = null; }
    const r = c < 0 ? 3 : L[c][1];
    if (r === 1) { await m.say('vetri', L[c][0], { auto: true, kind: '', mood: 'happy' }); S.pick(); word(pick(['TOUCHÉ!', 'AFTER YOU!', 'LOVELY!']), P().x, P().y + 2.6, P().z, '#ffd23f', 1.2); mt.v = (i + 1) / DUEL.length; await m.say('pillai', ['…Quite.', 'Hm. …Hm.', '…He REMEMBERED the medicine?', 'I see. That is— I see.', '…That will not be necessary.', '…'][i], { kind: 'phone', auto: true, mood: 'worry' }); }
    else { lost++; S.no(); emit('buzz', 150); if (c >= 0) await m.say('vetri', L[c][0], { auto: true, kind: '', mood: r === 0 ? 'angry' : 'worry' }); await m.say('pillai', r === 0 ? 'Oh, dear. There is no need to SHOUT, my boy. I shall ring again when you are calmer.' : r === 2 ? 'How sensible. I shall have that typed at once. In three copies.' : 'Silence? I shall take that as a yes. So kind.', { kind: 'phone', auto: true, mood: 'happy' }); toast(r === 0 ? 'Rude. He wins when you shout' : r === 2 ? 'Polite, but you AGREED to something' : 'Too slow. He takes silence for a yes', 'red', 3.4); if (lost > 2) { m.fail('You have agreed to something. Nobody is sure what. He is already having it typed'); await m.sleep(1); } i--; }
  }
  m.noMeter('tea'); m.noMeter('calm');
}
mission({
  id: 'v7', main: 1, scoped: 1, title: 'After You', sub: 'The politest fight in the history of the city', pay: 2200, rep: 114, music: 'tense', endText: 'QUITE.', load: ['w6', 'zoya', 'raman', 'joseph', 'm4', 'w4', 'm1', 'm3', 'w5'],
  giver: () => { const f = place('fountain'); return { x: f.x - 8, z: f.z - 10, name: 'The fountain', icon: 'F' }; },
  stages: [
    {
      at: () => { const f = place('fountain'); return { x: f.x - 8, z: f.z - 8, yaw: PI, hour: 18, rain: 0 }; }, music: 'tender', quiet: 1, run: async m => {
        night(m, 18);
        quiet(m, 0);
        life.traffic = 0;
        await m.off();
        m.noBike = 1;
        await fade(1, .25);
        const f = place('fountain'), [x, z] = [f.x - 8, f.z - 11], ids = ['m1', 'w5', 'm3', 'w4', 'm5', 'm6', 'w3', 'm2'];
        for (let i = 0; i < 22; i++) { const a = -2.2 + i * .2, r = 10 + (i % 3) * 1.8, q = free(x + sin(a) * r, z + cos(a) * r, .5); rider(m, ids[i % 8], q.x, q.z, Math.atan2(x - q.x, z - q.z), { act: pick(['folded', 'stand', 'idle2']) }); }
        const zz = m.actor('zoya', x + 2, z + .8, -PI / 2 - .4), ra = m.actor('raman', x - 2.1, z + .6, PI / 2 + .3); zz.brain = ra.brain = null;
        P().put(x, z, 0, Y0);
        fade(0, .5);
        await m.scene(async () => {
          shoot([x + 2, 7.5, z - 13], [x, 1.8, z + 4], 48, [x + 1, 6.6, z - 11], null, 44, 9);
          await narrate('At six o’clock, forty thousand people switched off their telephones. It was the loudest thing I have ever heard.', m.dead);
          cine.two(P(), zz, { d: 3 });
          await m.lines([
            ['zoya', 'He will be nice. That is his whole trick. You get angry, and you look mad. Or you get tired, and you say yes.', { mood: 'worry' }],
            ['vetri', 'So what is left?'],
            [() => cine.near(ra, 12, 1.3, 1.6, { fov: 30 })],
            ['raman', 'Your mother used to say: never be ruder than your enemy. Be more POLITE than him. And give him nothing. It drives them out of their minds.', { mood: 'happy' }],
            [() => { S.ring?.(); cine.near(P(), -12, 1.3, 1.62, { fov: 29 }); }],
            ['zoya', 'That is him.', { mood: 'worry', auto: true }],
          ]);
        });
        P().man.layer('call', 'phone', 'r'); m.un.push(() => P().man.layer('call', null)); P().locked = true;
        const cam = { rail: 1, f(dt, c) { const a = .5 + sin(G.time * .12) * .5, d = 3.3; c.position.set(x + sin(a) * d, 3, z + cos(a) * d); c.lookAt(x, 2.72, z); c.fov = 38; } }, keep = m.tick(() => { if (!G.cut && (!G.cam.shot || G.cam.shot.rail)) G.cam.shot = cam; });
        m.goal('Be more polite than him. Agree to nothing');
        play('tense');
        await politeDuel(m);
        m.goal('');
        keep(); G.cam.shot = null;
        await m.scene(async () => {
          cine.near(P(), 10, 1.15, 1.62, { fov: 27 });
          await m.lines([
            ['pillai', 'I looked for that slip for thirty years.', { ...phone, mood: 'sad' }],
            ['vetri', 'I am sorry, sir. It must have been a long time.', { mood: 'calm' }],
            [() => { S.bell?.(P().x, P().z); }],
            ['pillai', 'I do not need your— I do NOT need your SYMPATHY! I have a BUYER! Friday! At MIDNIGHT! And there will not be one single LAMP on that coast to—', { ...phone, kind: 'phone', mood: 'angry' }],
            [() => { S.bell?.(P().x, P().z); word('DING-DING.', undefined, 0, 0, '#ffffff', 1.4); }],
            ['pillai', '…I beg your pardon. I raised my voice. How very… Good evening.', { ...phone, mood: 'shock' }],
          ]);
          P().man.layer('call', null);
          cine.two(P(), ra, { d: 2.9 });
          await m.lines([
            ['raman', 'He SHOUTED. In thirty years nobody has ever heard that man shout.', { mood: 'shock' }],
            ['vetri', 'There was a bell. Two strokes, close together.', { mood: 'calm' }],
            ['joseph', 'That is a ship’s bell, kanna. I would know it in my grave. He is not in an office at all. He is AT SEA.', { ...phone, mood: 'shock' }],
          ]);
        });
        G.lockHour = false;
        await fade(1, .3);
      },
    },
  ],
  then() { const f = place('fountain'); P().put(f.x - 12, f.z - 14, 0); bikeAt(f.x - 14, f.z - 14, 0); fade(0, .5); message('leela', 'They have sent down new cards. All red. “Send every robot. Fill every road.” Two thousand of them, Vetri. Tonight. I am supposed to say it nicely.'); },
});

// ===================================================================== 8. RIDER 40,418
const MAPS = [
  ['###########', '#..#.OO#..#', '#....XO...#', '#....XX.#.#', '###..XO..##', '#....XX.#.#', '#...#OO...#', '###########'],
  ['#############', '#....#XO#..##', '#.#...OX.o..#', '#..#.oXO....#', '#....#XO.o..#', '#.##..XX....#', '#..#..XX....#', '#..#..OX##..#', '#############'],
  ['###############', '#.....#XX##...#', '#.....#XX.....#', '#......OX..#..#', '#...oo.OO.#.o.#', '#.....#OOoo..##', '##.....XO.....#', '#...#..OX.#.#.#', '###############'],
];
const CROSS = [[-780, 150], [-1035, 150], [-780, -160]];
mission({
  id: 'v8', main: 1, scoped: 1, title: 'Rider 40,418', sub: 'It is only a number', pay: 2900, rep: 140, music: 'tense', endText: 'CHAPTER SEVEN COMPLETE', load: ['w6', 'zoya', 'rosy', 'raman', 'meher', 'kamala', 'm4', 'w5', 'w4', 'm1', 'm3', 'm2', 'm5', 'w3'],
  giver: () => ({ x: GZ()[0], z: GZ()[1], name: 'Zoya’s Garage', icon: 'Z' }),
  stages: [
    {
      at: () => ({ x: GZ()[0] - 3, z: GZ()[1] + 1, yaw: 1, hour: 20.1, rain: 0 }), quiet: 1, run: async m => {
        night(m, 20.1);
        quiet(m, .05);
        life.traffic = 0;
        await m.off();
        await fade(1, .25);
        const [x, z] = GZ(), g = rider(m, 'm4', x - 3.8, z + .3, PI / 2, { ...GOPAL }), r = m.actor('rosy', x - 2.5, z + 1.7, -PI / 2 - .9), zz = m.actor('zoya', x - 1.4, z - 1.2, -PI / 2 + .4); r.brain = zz.brain = null; g.play('sit'); g.lift = .3;
        crowd7(m, 10);
        P().put(x - 2.6, z - .4, -PI / 2 + .4, Y0);
        fade(0, .5);
        await m.scene(async () => {
          shoot([x - 6.4, 2.8, z + 3.6], [x - 3, 1.9, z + .2], 42, [x - 5.8, 2.6, z + 3.1]);
          await m.lines([
            ['gopal', 'I am only sitting down. I have been standing up since 1985.', { ...gop(g), mood: 'calm' }],
            [() => cine.near(r, 12, 1.4, 1.5, { fov: 30 })],
            ['rosy', 'His hand is cold. Vetri. His hand is COLD.', { mood: 'shock' }],
            [() => cine.near(g, -10, 1.2, 1.15, { fov: 29 })],
            ['gopal', 'It is nothing. There is an elephant on my chest. A small one.', { ...gop(g), mood: 'sad' }],
            [() => { S.horn(x - 30, z, 'truck'); cine.near(zz, 12, 1.3, 1.58, { fov: 30 }); }],
            ['zoya', 'The ambulance is on Sector Road. It has not MOVED. The robots are standing in front of it. Hundreds. They are all saying EXCUSE ME.', { mood: 'shock' }],
            [() => cine.near(P(), 12, 1.2, 1.62, { fov: 28 })],
            ['vetri', 'Leela.', { mood: 'calm' }],
            ['leela', 'I have the cards here. They say: “Stay where you are. Smile.”', { name: 'Leela', ...phone, mood: 'sad' }],
            ['vetri', 'What happens if you do not read the card?', { mood: 'calm' }],
            ['leela', '…Nobody has ever tried.', { name: 'Leela', ...phone, mood: 'shock' }],
          ]);
        });
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: CROSS[0][0] + 9, z: CROSS[0][1] + 11, yaw: PI, hour: 20.5, rain: 0 }), music: 'chase', quiet: 1, run: async m => {
        night(m, 20.5);
        hush(m);
        m.noBike = 1;
        await fade(1, .05);
        const f0 = G.s.flags.v8i || 0;
        for (let i = f0; i < 3; i++) {
          const [x, z] = CROSS[i], R = { x, z, y: Y0 }, map = MAPS[i], W = map[0].length, H = map.length, cell = 2, ex = W * cell / 2 + 2.6;
          const cam = { rail: 1, f(dt, c) { const D = 11.5 + W * .5; c.position.set(x, Y0 + D * 1.12, z + D * .72); c.lookAt(x, Y0, z - .4); c.fov = 46; } }, keep = m.tick(() => { if (!G.cut && (!G.cam.shot || G.cam.shot.rail)) G.cam.shot = cam; });
          P().put(x + ex, z + H * cell / 2 + 1.4, PI, Y0);
          const amb = m.car('van', x, z + H * cell / 2 + 5, PI, 0xf6f3ec, { noEnter: 1, phys: 1 }); amb.y = Y0; const L = fx => { const k = sin(G.time * 11); fx.quad(amb.x - .4, amb.y + 2.3, amb.z, 1.6, 1.6, 0, [1, .2, .15], .5 + .5 * k); fx.quad(amb.x + .4, amb.y + 2.3, amb.z, 1.6, 1.6, 0, [.3, .5, 1], .5 - .5 * k); }; G.fxq.push(L);
          setTimeout(() => fade(0, .4), 60);
          m.goal(`Clear the red and white lane for the ambulance. ${i + 1} of 3`);
          if (!i) { toast('She speaks, and they ALL move, until something stops them', '', 6); m.chat([[.5, 0], ['leela', 'Attention. All Pals. This is… this is LEELA. I do not have a card.', { name: 'Leela, on every loudspeaker' }]]); }
          if (i === 1) m.chat([[.4, 0], ['leela', 'They LISTENED! They have never listened. Nobody ever told them they could!', { name: 'Leela, on every loudspeaker' }], [9, 0], ['unknown', 'Leela? This is the purple tie. Put the card BACK, please.', { name: 'A voice in a purple tie' }], [.3, 0], ['leela', 'No, thank you. Ding.', { name: 'Leela, on every loudspeaker' }]]);
          if (i === 2) m.chat([[.4, 0], ['rosy', 'He is asking for his egg box, Vetri. He says it is not DELIVERED yet. HURRY.', {}], [12, 0], ['leela', 'Come on, my polite little fridges. For once in your lives. MOVE.', { name: 'Leela, on every loudspeaker' }]]);
          const say = { UP: ['Up the road, please!', 'North! All of you!'], DOWN: ['Down! Back down!', 'South, my darlings!'], LEFT: ['LEFT! Everybody left!', 'Left! The OTHER left!'], RIGHT: ['Right! Go right!', 'To the right, thank you!'] };
          const K = await herdBots(m, R, map, { cell, label: 'Out of the lane', max: [12, 16, 20][i] + m.fails * 4, voice: k => { shout({ head: v => v.set(x, Y0 + 7, z - H * cell / 2) }, pick(say[k]), 1.5); } });
          G.s.flags.v8i = i + 1;
          S.win(); word('GO! GO! GO!', x, Y0 + 5, z, '#7dffa8', 1.6);
          for (const b of K.B) b.hop = 1;
          S.horn(amb.x, amb.z, 'truck');
          let t = 0; const go = m.tick(dt => { t += dt; amb.v = Math.min(17, amb.v + 13 * dt); amb.z -= amb.v * dt; for (const b of K.B) b.place(dt); });
          await m.sleep(2);
          go();
          await fade(1, .3);
          keep(); G.cam.shot = null; amb.hide = true; m.dropCar(amb); K.wall.visible = false; K.wall.removeFromParent?.(); for (const b of K.B) { b.g.visible = false; b.g.removeFromParent?.(); b.x = 9999; } const j = G.fxq.indexOf(L); if (j >= 0) G.fxq.splice(j, 1);
        }
        G.s.flags.v8i = 0;
        m.goal('');
      },
    },
    {
      at: () => ({ x: GZ()[0] - 3, z: GZ()[1] + 1, yaw: -1.4, hour: 21.6, rain: 0 }), music: 'tender', quiet: 1, run: async m => {
        night(m, 21.6);
        hush(m);
        m.noBike = 1;
        await fade(1, .05);
        const [x, z] = GZ(), C = crowd7(m, 16), zz = m.actor('zoya', x - .4, z + .9, -PI / 2 - .3), l = m.actor('w4', x - 3.5, z - .5, PI / 2 - .2, LEE), r = m.actor('rosy', x - .6, z + 2.8, -PI / 2 - .5), g = rider(m, 'm4', x - 4.6, z + 1.4, PI / 2 + .2, { ...GOPAL }); for (const q of [zz, l, r]) q.brain = null; g.x = 9999;
        P().put(x - 1.2, z - 1, -PI / 2 + .1, Y0);
        setTimeout(() => fade(0, .6), 80);
        await m.scene(async () => {
          shoot([x + .8, 2.9, z + 5.4], [x - 2.6, 2.2, z - .2], 46, [x + .4, 2.7, z + 4.8]);
          await m.lines([
            ['rosy', 'That was the clinic. He is awake. He has asked for tea. He has asked who is going to deliver his EGGS.', { mood: 'happy' }],
            [() => cine.near(l, 12, 1.3, 1.6, { fov: 30 })],
            ['leela', 'I walked out. I just… stood up. The chair squeaked, and I walked OUT. It is so LOUD out here.', { ...LV(l), mood: 'happy' }],
            [() => cine.near(zz, -12, 1.3, 1.58, { fov: 30 })],
            ['zoya', 'The app is still on. It is asking for a rider number. To say good night.', { mood: 'calm' }],
            [() => cine.near(l, -12, 1.2, 1.6, { fov: 29 })],
            ['leela', 'Then somebody should tell it who we are.', { ...LV(l), mood: 'calm' }],
          ]);
          const say = async (a, n, who, nm, d = 12) => { cine.near(a, d, 1.15, a === P() ? 1.62 : 1.58, { fov: 27 }); await m.lines([[n, who, { actor: a === P() ? undefined : a, name: nm, mood: 'calm', auto: true }]]); };
          await say(zz, 'zoya', 'Forty thousand, four hundred and seventeen. …No. Zoya. Zoya Khan.', 'Zoya', 12);
          await say(C[3], 'w6', 'Anjali. My son is called Dev. He framed the certificate.', 'Rider 8,806', -12);
          await say(C[0], 'm1', 'Imran. I sing. Nobody has ever ordered that.', 'Rider 212', 10);
          await say(C[2], 'm3', 'Suresh. I still do not know what is in most of the boxes.', 'Rider 9,005', -10);
          await say(C[5], 'm6', 'Thomas. The other Thomas.', 'Rider 31', 12);
          await say(l, 'leela', 'Leela. Hello. I have been in your ear for four years. It is very nice to meet you.', 'Leela', -10);
          cine.near(P(), 12, 1.1, 1.62, { fov: 26 });
          await m.lines([['vetri', 'Vetri. My mother chose it. It means that you get there in the end.', { mood: 'happy', auto: true }]]);
          shoot([x - 2, 9, z + 9], [x - 3, 1.6, z], 46, [x - 2, 12, z + 13], null, 50, 6);
          await m.lines([['unknown', '…Number not recognised. Ding.', { name: 'JhatPat', kind: 'phone' }]]);
          await m.sleep(1);
          // and then every light in the city goes out, one street at a time
          S.power?.(); play('stealth');
          const { U } = await import('./gfx.js'); shoot([x - 14, 26, z + 34], [x - 120, 4, z - 90], 56, [x - 18, 30, z + 40], null, 58, 9);
          await m.sleep(1.4);
          for (const v of [.7, .45, .2, 0]) { U.uPower.value = v; S.clunk(); G.cam.add(.12); await m.sleep(.6); }
          await m.sleep(1.2);
          cine.near(P(), -12, 1.2, 1.62, { fov: 28 });
          await m.lines([
            ['zoya', 'Who turned off the CITY?', { mood: 'shock', auto: true }],
            ['raman', '“Not one single lamp on that coast.” That is what he said.', { ...phone, mood: 'worry' }],
            ['vetri', 'It is not Friday yet.', { mood: 'shock' }],
            ['raman', 'He is not waiting for Friday, kanna. You made him ANGRY. The sale is TONIGHT.', { ...phone, mood: 'shock' }],
          ]);
        });
        await fade(1, .5);
        G.lockHour = false;
      },
    },
  ],
  then() { G.s.ch7 = 1; P().put(GZ()[0] - 8, GZ()[1] + 4, 0); bikeAt(GZ()[0] - 9, GZ()[1] + 6, PI); fade(0, .5); message('joseph', 'Kanna, my lamp has gone out. And this time it is not the oil. There is a ship out there with no lights on. I can HEAR it. Come to the lighthouse. Come in the dark.'); toast('Chapter Eight begins at the lighthouse', 'gold', 7); },
});
void esc; void SAF; void TEAL; void lerp; void damp; void land; void stand; void live; void Pal;
