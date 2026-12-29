// Chapter 10, Last Delivery: one sack, forty-one names, and until midnight.
import { G, rr, pick, emit } from './state.js';
import { mission, cine, message } from './story.js';
import { live } from './marks.js';
import { toast, word, narrate, fade, shout, hud, choose, setGps } from './hud.js';
import { S, play } from './sfx.js';
import { ground, land } from './phys.js';
import { nearest, place } from './map.js';
import { life } from './life.js';
import { clamp, lerp, damp, wrap } from './people.js';
import { bikeAt, ladderRoof, foot, kerb, alight } from './ch1.js';
import { ride } from './lib.js';
import { free } from './tales.js';
import { P, letter, bagMesh, solid, hyp, quiet, night, mash } from './kit.js';
import { pillai, thomas } from './ch4.js';
import { wear } from './wear.js';
import { isle } from './isle.js';
import { ONE } from './naya.js';
import { shoot } from './ch9.js';
import { strike } from './strike.js';
import { sortPost } from './sortpost.js';
import { voice } from './voice.js';
import { pairs, heave } from './pairs.js';
import { toy } from './rails.js';
import { rail } from './hills.js';
import { rings } from './kit.js';
import { markers } from './hud.js';
import { picture } from './rooms.js';
import { onBike } from './ch3.js';
import { I } from './input.js';
import { Pal, eyes } from './bots.js';
import { beacon } from './story.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, phone = { kind: 'phone' }, Y0 = 1.3;
// ---- the ninth of July, from breakfast to breakfast
export const today = (m, h, dens = .5) => { night(m, h, 0); G.wet = 0; quiet(m, dens); };
export const PIL = p => ({ actor: p, name: 'Mr. Pillai' });
export const JUDGE = a => ({ actor: a, name: 'The Judge' });
export const signed = () => G.s.flags.e41 || 0;
const grey = (a, k = 6.4) => { a.man.mat.uniforms.uTint.value[1].setRGB(k * .74, k * .98, k * 1.12); return a; };
// eleven kilos of canvas, with a red seal
export function sack(m, s = 1) {
  const g = bagMesh(m, b => {
    b.lathe(0, 0, 0, [[0, 0], [.2, .01], [.26, .1], [.25, .28], [.17, .42], [.07, .47], [.075, .5], [.13, .58], [.1, .6], [0, .56]], 12, 0xcdb58a, { id: 2400 }); b.lathe(0, .455, 0, [[.082, 0], [.09, .02], [.082, .045]], 10, 0xc8322b, { id: 2401 }); b.box(0, .17, .235, .26, .15, .03, 0xf6f3ec, { id: 2402 }); b.box(0, .225, .252, .18, .02, .006, 0x23407a, { id: 2403 }); b.box(0, .195, .252, .13, .02, .006, 0x23407a, { id: 2403 });
  });
  g.scale.setScalar(s); return g;
}
// the sack goes where he goes: on his lap, or against his chest
export const hug = (m, g, a, o = {}) => m.tick(() => { const q = a.man.group, y = q.rotation.y, up = o.up ?? (a.car ? .82 : 1.02), f = o.f ?? .3; g.visible = q.visible && !a.dead; g.position.set(q.position.x + sin(y) * f, q.position.y + up, q.position.z + cos(y) * f); g.rotation.y = y; });
// a camera that rides with a car: right, up, ahead
export const onCar = (c, p, at, fov = 34) => { const w = (r, u, f) => [c.x + cos(c.yaw) * r + sin(c.yaw) * f, c.y + u, c.z - sin(c.yaw) * r + cos(c.yaw) * f]; const s = { f(dt, k) { k.position.set(...w(...p)); k.lookAt(...w(...at)); k.fov = fov; } }; G.cam.shot = s; return s; };
// say one of three things. The wrong ones are answered too; they are only not the end of it
export async function ask(m, o) {
  const L = o.say.map((q, i) => ({ q, i })), gone = new Set();
  for (; ;) {
    const N = L.filter(e => !gone.has(e.i)); P().locked = true; m.board = { kind: 'ask', get want() { return N.findIndex(e => e.i === o.right); } }; const k = N.length > 1 ? N[await choose(N.map(e => e.q[0]), m.dead)] : N[0]; m.board = null; P().locked = false;
    await m.scene(async () => { o.cam?.(0); await m.lines([['vetri', k.q[0], { mood: k.i === o.right ? 'calm' : 'worry' }]]); o.cam?.(1); await m.lines(k.q[1]); });
    if (k.i === o.right) { S.ok(); return gone.size; } gone.add(k.i); S.tick();
  }
}

// ===================================================================== 1. VALUE PAYABLE
const UD = [-212, 101], AT = [-207.4, 107.6];
const STOPS1 = () => [kerb(66, -30), kerb(150, 40), kerb(330, 170), kerb(-60, -70)];
// the man in the back
const fare = (m, c) => { const p = pillai(m, c.x, c.z, c.yaw); p.brain = null; p.free = 1; p.ghost = 1; p.car = c; p.seat = c.sp.back[0]; p.man.play('pass', { fade: .01 }); const g = sack(m, .8); hug(m, g, p, { up: 1.02, f: .34 }); return p; };
const taxi = m => { let c = m.auto; if (!c || c.gone) { c = m.auto = m.car('auto', P().x, P().z, P().yaw, 0x1f7a3f); P().enter(c, true); } if (P().car !== c) P().enter(c, true); m.noBike = 1; let p = m.actors.find(a => a.id === 'pillai' && !a.dead); if (p) m.drop(p); p = fare(m, c); return [c, p]; };
const front = c => () => onCar(c, [-2.7, 1.62, 1.5], [-.1, 1.4, -.35], 36), back = (c, k) => k ? onCar(c, [-1.72, 1.46, .72], [-.24, 1.43, -.72], 29) : onCar(c, [-1.75, 1.5, 1.35], [.04, 1.44, .02], 30);

mission({
  id: 'e1', main: 1, scoped: 1, title: 'Value Payable', sub: 'The ninth of July. Sixteen hours', pay: 2400, rep: 150, music: 'comic', endText: 'NOT FOR SALE', load: ['rosy', 'raman', 'kamala', 'biju', 'w2', 'm4', 'm1', 'w4'],
  giver: () => ({ x: live.udan.x, z: live.udan.z + 1, name: 'Udan Couriers', icon: '!' }),
  stages: [
    {
      at: () => ({ x: UD[0], z: UD[1] + 1, yaw: PI, hour: 8, rain: 0 }), quiet: 1, run: async m => {
        await fade(1, .25); today(m, 8, .4); m.noBike = 1; if (P().car) P().leave(true); bikeAt(-222, 108, 1.2); const r = m.actor('rosy', UD[0] - 2.6, UD[1] + .4, .5), k = m.actor('kamala', UD[0] + 2.4, UD[1] + 1.4, -1.2), j = m.actor('w2', UD[0] + 1, UD[1] - .8, -.4, { tint: { 2: '#23232b' } }), a = m.actor('raman', UD[0] - 4.4, UD[1] + 1.8, 1.1); for (const q of [r, k, j, a]) q.brain = null; r.play('sweep'); k.play('hips'); P().put(UD[0] - .6, UD[1] + 2.6, PI - .3); fade(0, .5);
        await m.page(async () => {
          shoot([-250, 26, 150], [-190, 3, 70], 46, [-240, 22, 140]); await m.panel(1.5, 2.5, 60, 46, 'For twelve days we washed the town. Eleven streets. We hung them up to dry.', 6);
          shoot([UD[0] + 5, 2.6, UD[1] + 8], [UD[0] - 1.6, 2.4, UD[1]], 44, [UD[0] + 4, 2.6, UD[1] + 7]); await m.panel(63, 2.5, 35.5, 46, 'The sign went back up. My father held the ladder this time.', 5, { cy: 1 });
          shoot([-150, 40, 10], [-60, 9, -80], 40, [-130, 34, -10]); await m.panel(1.5, 50.5, 97, 47, 'And forty thousand people looked for one old gentleman with a sack. Nobody had seen him. Nobody EVER sees him. It is what he is best at.', 8);
        });
        await m.scene(async () => {
          shoot([UD[0] + 4, 3, UD[1] + 7.4], [UD[0], 2.2, UD[1] + .6], 44, [UD[0] + 2.8, 2.8, UD[1] + 6.6], [UD[0], 2.25, UD[1] + .6], 40, 9);
          await m.lines([
            ['kamala', 'Every hotel. Every ferry. Every ROOF. He is sixty-four, he has one shoe, and in twelve days NOBODY has seen him.', { mood: 'angry' }],
            ['rosy', 'Sixteen hours, Vetri. At midnight those letters are waste paper. And so are forty houses.', { mood: 'worry' }],
            [() => cine.near(j, 12, 1.35, 1.55, { fov: 30 })],
            ['w2', 'Has he written?', { ...JUDGE(j), mood: 'calm' }],
            [() => cine.near(P(), -12, 1.35, 1.62, { fov: 31 })],
            ['vetri', 'Once, madam. The morning after the water. He signed it “V. P.” It is his name. Vasudevan Pillai.', { mood: 'calm' }],
            [() => cine.near(j, 10, 1.15, 1.55, { fov: 28 })],
            ['w2', 'It is. It is also what one stamps on a PARCEL. Do none of you people ever send parcels?', { ...JUDGE(j), mood: 'sly' }],
            [() => cine.near(r, -12, 1.3, 1.5, { fov: 30 })],
            ['rosy', 'I have sent parcels for FORTY YEARS! V. P. is… V. P. is…', { mood: 'angry' }],
            ['rosy', '…Value Payable.', { mood: 'shock' }],
            [() => shoot([UD[0] - 2.8, 2.9, UD[1] + 3.8], [UD[0] + 1.2, 2.75, UD[1]], 36)],
            ['w2', 'Value Payable Post. The man who carries it need not hand it over, until somebody pays him what it is WORTH.', { ...JUDGE(j), mood: 'calm' }],
            ['w2', 'He may not sell it. He may not burn it. But he may certainly keep it. He is quite within the law. He always IS.', { ...JUDGE(j), mood: 'calm' }],
            ['vetri', 'How much is it worth?', { mood: 'worry' }],
            ['w2', 'It does not say. I should ASK him.', { ...JUDGE(j), mood: 'calm' }],
            [() => cine.near(k, 10, 1.25, 1.6, { fov: 29 })],
            ['kamala', 'I would LOVE to ask him! WHERE IS HE?', { mood: 'angry' }],
          ]);
          // and round the corner, for the four hundredth time
          const c = m.auto = m.car('auto', AT[0] + 26, AT[1], -PI / 2, 0x1f7a3f, { noEnter: 1 }); Object.assign(c, { fixed: 1, rail: 1, ai: 1, lit: 0 }); const b = m.actor('biju', c.x, c.z, 0, { ghost: 1 }); b.free = 1; b.brain = null; b.car = c; b.man.play(c.sp.pose, { fade: .01 }); const p = fare(m, c); let v = 9; const u = m.tick(dt => { const g = AT[0] - c.x; v = Math.min(9, Math.max(0, -g * 1.6)); c.x -= v * dt; c.v = v; c.y = ground(c.x, c.z, c.y + 1, .6); }); S.horn(c.x, c.z);
          shoot([UD[0] - 6, 2.6, UD[1] + 11], [AT[0] + 9, 2, AT[1]], 44, [UD[0] - 3, 2.5, UD[1] + 11.6], [AT[0], 2.1, AT[1]], 40, 4); await m.sleep(2.4);
          await m.lines([
            ['biju', 'Good morning, boss! I cannot STOP! I have had the same passenger for twelve DAYS!', { mood: 'happy' }],
            [() => onCar(c, [-1.95, 1.55, 1.5], [.02, 1.42, 0], 33)],
            ['biju', 'Round and round! He never says where! Very polite. And he TIPS!', { mood: 'happy' }],
            [() => cine.near(k, -12, 1.2, 1.6, { fov: 28 })],
            ['kamala', 'Biju. What does he LOOK like?', { mood: 'calm' }],
            [() => onCar(c, [-1.95, 1.55, 1.5], [.02, 1.42, 0], 33)],
            ['biju', 'Like Mr. Pillai.', { mood: 'happy' }],
            ['kamala', 'BIJU.', { mood: 'angry' }],
            ['biju', 'It IS Mr. Pillai! …Nobody ASKED me!', { mood: 'shock' }],
            [() => onCar(c, [-1.72, 1.46, .72], [-.24, 1.43, -.72], 29)],
            ['pillai', 'Good morning, Inspector. I should have rung. But one is never sure of the hour.', { ...PIL(p), mood: 'calm' }],
            [() => shoot([UD[0] - 1.6, 2.9, UD[1] + 6.4], [UD[0] + 1.8, 2.7, UD[1] + 1.8], 40)],
            ['vetri', 'Inspector. Wait. If you arrest him, that sack is EVIDENCE. It goes in your cupboard. And when does your cupboard open?', { mood: 'worry' }],
            ['kamala', '…Tomorrow. At nine.', { mood: 'sad' }],
            ['vetri', 'Then let me drive.', { mood: 'calm' }],
            [() => { u(); onCar(c, [-1.95, 1.55, 1.5], [.02, 1.42, 0], 33); }],
            ['biju', 'The meter is still going, boss. It ran out of NUMBERS on Sunday. It is doing LETTERS now.', { mood: 'worry' }],
          ]);
          m.drop(b); c.v = 0; c.noEnter = 0; c.fixed = c.ai = c.rail = 0; m.drop(p);
        });
        await fade(1, .25); P().enter(m.auto, true); setTimeout(() => fade(0, .4), 60);
      },
    },
    {
      at: () => ({ x: AT[0], z: AT[1], yaw: -PI / 2, hour: 8.4 }), quiet: 1, music: 'roam', run: async m => {
        today(m, 8.4, .6); life.traffic = .35; const [c, p] = taxi(m), K = STOPS1(); fade(0, .3); const r = ride(m, 'His tea', .8), by = x => ({ ...PIL(p), kind: '', ...x }); void r;
        m.goal('Drive. He will tell you when to stop. Do not spill his tea'); m.chat([[1.5, 0], ['vetri', 'Where to, sir?', { auto: true }], [.3, 0], ['pillai', 'Oh, nowhere in particular. Do go on. You take the corners so much more kindly than the other gentleman.', by()], [2.5, 0], ['pillai', 'He tells me about his goat. I know a great deal about that goat.', by()]]);
        await m.goTo(K[0].x, K[0].z, { r: 6, stop: 1, ride: 1 });
        await m.scene(async () => { front(c)(); await m.lines([['pillai', 'Perhaps here, for a moment. One likes to see the clock.', { ...PIL(p), mood: 'calm' }], ['pillai', 'You will be wanting to ask me something.', { ...PIL(p), mood: 'calm' }]]); });
        await ask(m, {
          right: 2, cam: k => back(c, k), say: [
            ['Where are the letters?', [['pillai', 'On my knee, kanna. Where they have been since Sunday fortnight. Was that all?', { ...PIL(p), mood: 'calm' }]]],
            ['You ought to be in prison, sir.', [['pillai', 'I dare say. I have looked at it from the outside. It wants painting.', { ...PIL(p), mood: 'calm' }]]],
            ['Have you eaten?', [['pillai', '…I beg your pardon?', { ...PIL(p), mood: 'shock' }], ['vetri', 'It is a simple question.', { mood: 'calm' }], ['pillai', 'There was a biscuit. On Tuesday. Mr. Biju’s goat had the other half.', { ...PIL(p), mood: 'sad' }]]],
          ],
        });
        await m.scene(async () => { front(c)(); S.pick(); await m.lines([['vetri', 'Rosy Aunty put an egg roll in my pocket. She always puts two. She says it is in case I meet somebody.', { mood: 'calm' }], [() => back(c, 1)], ['pillai', '…It is still WARM.', { ...PIL(p), mood: 'shock' }]]); });
      },
    },
    {
      at: () => { const k = STOPS1()[0]; return { x: k.x, z: k.z, yaw: k.yaw + PI / 2, hour: 9 }; }, quiet: 1, music: 'roam', run: async m => {
        today(m, 9, .6); life.traffic = .45; const [c, p] = taxi(m), K = STOPS1(), by = x => ({ ...PIL(p), kind: '', ...x }); fade(0, .3); ride(m, 'His tea', .85); m.goal('Drive on. Gently round the corners');
        m.chat([[2, 0], ['pillai', 'They are painting the bakery yellow. It was yellow when I came here. They painted it green in 2003. I thought that it was a mistake.', by()], [2, 0], ['vetri', 'You never told anybody.', { auto: true }], [.3, 0], ['pillai', 'Nobody asked, kanna. One waits to be asked.', by()]]);
        await m.goTo(K[1].x, K[1].z, { r: 6, stop: 1, ride: 1 });
        await m.scene(async () => { front(c)(); await m.lines([['pillai', 'Do you know, I have been past every door in this town. Four hundred times. I never saw them from the FRONT before. Only the roofs.', { ...PIL(p), mood: 'sad' }]]); });
        await ask(m, {
          right: 1, cam: k => back(c, k), say: [
            ['What does that meter say?', [['pillai', 'It says “E”. I do not think that it is a number. I have been paying it in round figures.', { ...PIL(p), mood: 'calm' }]]],
            ['Why did you not go home?', [['pillai', 'I did. On the Saturday. It is quite dry. Fourteen steps. I sat down at ten o’clock, with two cups.', { ...PIL(p), mood: 'calm' }], ['pillai', 'And I found that I was LISTENING. For somebody on the ladder.', { ...PIL(p), mood: 'sad' }], ['pillai', 'Three years, you see. One gets into the way of it. So I came down again, and I hailed the first thing that stopped.', { ...PIL(p), mood: 'sad' }]]],
            ['Everybody is looking for you.', [['pillai', 'I saw. It was very flattering. A lady looked for me underneath this seat. I lifted my feet.', { ...PIL(p), mood: 'calm' }]]],
          ],
        });
      },
    },
    {
      at: () => { const k = STOPS1()[1]; return { x: k.x, z: k.z, yaw: k.yaw + PI / 2, hour: 9.8 }; }, quiet: 1, music: 'tender', run: async m => {
        today(m, 9.8, .6); life.traffic = .45; const [c, p] = taxi(m), K = STOPS1(), by = x => ({ ...PIL(p), kind: '', ...x }); fade(0, .3); ride(m, 'His tea', .85); m.goal('Take the sea road, towards the lighthouse');
        m.chat([[2, 0], ['pillai', 'I was thirty-four. I had a new pair of shoes, and one letter to deliver. To a man with a lamp.', by()], [1.5, 0], ['pillai', 'It was only to be for ONE night. That is what they told me. I believe that I believed them.', by()], [2, 0], ['vetri', 'And in the morning?', { auto: true }], [.4, 0], ['pillai', 'In the morning there was a whole island, and nobody in it. And everybody said that I had done it so NICELY.', by()]]);
        await m.goTo(K[2].x, K[2].z, { r: 6, stop: 1, ride: 1 });
        await m.scene(async () => { shoot([c.x - 10, 7, c.z - 14], [c.x + 14, 7, c.z + 20], 50, [c.x - 8, 6, c.z - 11], [c.x + 20, 8, c.z + 24], 46, 7); await m.lines([['pillai', 'There he is. Joseph. Up and down, forty years, with a can of oil. I used to set my watch by him.', { ...PIL(p), mood: 'calm' }], [front(c)], ['vetri', '“V. P.”, sir. Value Payable. It does not say how much.', { mood: 'calm' }], ['pillai', 'No. I looked. It is most irregular.', { ...PIL(p), mood: 'calm' }]]); });
        await ask(m, {
          right: 2, cam: k => back(c, k), say: [
            ['How much money do you want?', [['pillai', 'I have a great deal of money, kanna. I keep it in the refrigerator. It has never once asked me how I was.', { ...PIL(p), mood: 'calm' }]]],
            ['You can have everything I own.', [['pillai', 'A scooter, a kite, and a jacket. I have seen it all through the telescope. It is charming. No.', { ...PIL(p), mood: 'calm' }]]],
            ['What did it cost you?', [['pillai', '…What did it COST me?', { ...PIL(p), mood: 'shock' }], ['pillai', 'Nobody has ever asked me that. They only ever ask what I will TAKE.', { ...PIL(p), mood: 'sad' }], ['pillai', 'It cost me the ground floor, kanna. I could not very well live among them. Not afterwards. So I went up.', { ...PIL(p), mood: 'sad' }]]],
          ],
        });
        await m.scene(async () => { back(c, 1); await m.lines([['pillai', 'Take me home, please. I should like to look at a ladder.', { ...PIL(p), mood: 'sad' }]]); });
      },
    },
    {
      at: () => { const k = STOPS1()[2]; return { x: k.x, z: k.z, yaw: k.yaw + PI / 2, hour: 10.6 }; }, quiet: 1, music: 'tender', run: async m => {
        today(m, 10.6, .6); life.traffic = .45; const [c, p] = taxi(m), K = STOPS1(), by = x => ({ ...PIL(p), kind: '', ...x }); fade(0, .3); ride(m, 'His tea', .85); m.goal('Drive him home, to Old Chowk');
        m.chat([[2, 0], ['pillai', 'You went round that one.', by()], [.4, 0], ['vetri', 'Round what, sir?', { auto: true }], [.3, 0], ['pillai', 'The pothole. You always do. You lean before you can even see it.', by()], [.3, 0], ['vetri', 'I notice potholes.', { auto: true }], [.5, 0], ['pillai', 'You do. I was always so fond of that.', by()]]);
        await m.goTo(K[3].x, K[3].z, { r: 6, stop: 1, ride: 1 }); m.goal(''); const L = ladderRoof(-60, -80, 7, 8), [fx, fz] = foot(L, 2.4); await fade(1, .25);
        P().leave(true); m.drop(p); const q = pillai(m, fx, fz, Math.atan2(L.x - fx, L.z - fz)); q.brain = null; const g = sack(m); hug(m, g, q); q.man.layer('bag', 'carry', 'arms'); const sx = sin(q.yaw + PI / 2), sz = cos(q.yaw + PI / 2); P().put(fx + sx * 1.5, fz + sz * 1.5, q.yaw + PI + 1); setTimeout(() => fade(0, .4), 60);
        await m.scene(async () => {
          const ox = -sin(q.yaw), oz = -cos(q.yaw); shoot([fx + ox * 5 + sx * 2, 2, fz + oz * 5 + sz * 2], [L.x, 4.6, L.z], 50, [fx + ox * 4 + sx * 1.8, 2, fz + oz * 4 + sz * 1.8], [L.x, 3.6, L.z], 46, 8);
          await m.lines([
            ['pillai', 'Fourteen. They go up very well. It is only the DOWN.', { ...PIL(q), mood: 'calm' }],
            [() => cine.near(q, 12, 1.3, 1.62, { fov: 30 })],
            ['pillai', 'I know what it is worth, now. I had it on the tip of my tongue at the clock.', { ...PIL(q), mood: 'calm' }],
            ['pillai', 'I should like somebody to climb the ladder, kanna. That is the value. Not with medicine. Only… with nothing in his hands.', { ...PIL(q), mood: 'sad' }],
            [() => cine.near(P(), -12, 1.3, 1.62, { fov: 30 })],
            ['vetri', 'That is not for sale, sir.', { mood: 'calm' }],
            ['pillai', '…No. I was afraid that it would not be.', { ...PIL(q), mood: 'sad' }],
            ['vetri', 'It is FREE. But you have to say something first. You know what.', { mood: 'calm' }],
            [() => cine.near(q, -10, 1.1, 1.62, { fov: 27 })],
            ['pillai', 'I have been trying. What do you suppose I have been DOING, for twelve days? There are five doors. I drive up to them. I get as far as “One regrets”.', { ...PIL(q), mood: 'worry' }],
            [() => { cine.near(P(), 12, 1.15, 1.62, { fov: 28 }); }],
            ['vetri', 'Then come on. I have a scooter, and thirteen hours.', { mood: 'sly' }],
            ['vetri', 'We are going to finish the sentence.', { mood: 'happy' }],
            [() => cine.two(P(), q, { d: 3.2, push: .2 })],
            ['pillai', 'One moment. I have not paid the driver. …Here. Do not argue. It is not a bribe, it is a TIP. For the potholes.', { ...PIL(q), mood: 'calm' }],
            ['vetri', 'One rupee.', { mood: 'sly' }],
            ['pillai', 'It is a very GOOD rupee. I have had it since 1996.', { ...PIL(q), mood: 'calm' }],
          ]); S.coin();
        });
        G.s.flags.rupee = 1; G.s.money += 1; toast('+₹1', 'gold', 3); await fade(1, .3);
      },
    },
  ],
  then() { fade(0, .5); const k = kerb(-60, -70); bikeAt(k.x, k.z, k.yaw + PI / 2); P().put(k.px, k.pz, k.yaw + PI); message('biju', 'Boss, he forgot his umbrella. Also his newspaper, eleven biscuits and a TELESCOPE. My auto is a flat now. The goat wants to buy it.'); },
});


// ===================================================================== 2. ONE REGRETS
const BUSQ = [61.6, -46], PLOT = [214, 66], TALK = () => { const q = free(live.talkies[0] + 5, live.talkies[1] - 5, .6); return [q.x, q.z]; }, LAMP = () => [live.light.door[0] + .3, live.light.door[1] - 2], TGATE = [-326, 345], ROOF = () => { const L = ladderRoof(-60, -80, 7, 8), f = foot(L, 2.4); return { L, x: f[0], z: f[1], yaw: Math.atan2(L.x - f[0], L.z - f[1]) }; };
// on the back of the scooter, with eleven kilos on his knees
const behind = (m, x, z, yaw) => { today(m, G.hour, .7); life.traffic = .4; onBike(m, x, z, yaw); m.noBike = 1; let p = m.actors.find(a => a.id === 'pillai' && !a.dead); if (p) m.drop(p); p = pillai(m, x, z, yaw); p.brain = null; p.ghost = 1; p.free = 1; p.car = G.bike; p.seat = [0, 1.02, -.82]; p.man.play('pass', { fade: .01 }); const g = sack(m, .7); hug(m, g, p, { up: 1.22, f: .3 }); let fast = 0; m.tick(dt => { if (P().speed > 19) fast += dt; else fast = 0; if (fast > 4 && !m.st.fast) { m.st.fast = 1; m.chat([[0, 0], ['pillai', 'Is it MEANT to make that noise, kanna?', { ...PIL(p), kind: '' }]]); } }); return p; };
// off the scooter, standing at somebody's door
const doorstep = async (m, x, z, yaw, side = 1) => { m.goal(''); await fade(1, .25); if (P().car) P().leave(true); for (const a of [...m.actors]) if (a.id === 'pillai') m.drop(a); const p = pillai(m, x, z, yaw); p.brain = null; p.want = yaw; const g = sack(m); hug(m, g, p); p.man.layer('bag', 'carry', 'arms'); P().put(x + cos(yaw) * 1.5 * side - sin(yaw) * .5, z - sin(yaw) * 1.5 * side - cos(yaw) * .5, yaw - .35 * side); bikeAt(x - sin(yaw) * 5 + cos(yaw) * 3 * side, z - cos(yaw) * 5 - sin(yaw) * 3 * side, yaw + 1.2); G.bike.noEnter = 1; m.un.push(() => { G.bike.noEnter = 0; }); return p; };
const HAMID = (m, x, z, yaw) => { const a = m.actor('m4', x, z, yaw, { tint: { 2: '#f6f3ec' } }); wear(a.man, 'cap'); a.brain = null; a.nm = 'Old Hamid'; return a; };
const LADY = [['w2', 'Mrs. Paul', '#5fa8d3'], ['w4', 'Miss Philomena', '#e0218a'], ['w5', 'Mrs. Sen', '#f2c14e'], ['w2', 'Mrs. Dutt', '#2f9e5b'], ['w4', 'Mrs. George', '#d2342a'], ['w5', 'The elder Miss Lobo', '#8a5a9e'], ['w2', 'The younger Miss Lobo', '#8a5a9e'], ['w4', 'Mrs. Ambika', '#e07a3f'], ['w2', 'Granny Chellam', '#f6f3ec']];
export const lady = (m, i, x, z, yaw) => { const [id, nm, c] = LADY[i], a = m.actor(id, x, z, yaw, { tint: { 2: c } }), k = 4.4 + (i * 5 % 4) * .8; a.man.mat.uniforms.uTint.value[1].setRGB(k * .74, k * .98, k * 1.12); a.brain = null; a.nm = nm; return a; };

mission({
  id: 'e2', main: 1, scoped: 1, title: 'One Regrets', sub: 'Five doors, one sentence, and it will not come out', pay: 2600, rep: 156, music: 'comic', endText: 'VALUE PAID', load: ['m4', 'w2', 'w4', 'w5', 'm3', 'joseph', 'm6', 'raman', 'rosy', 'kamala', 'biju'],
  giver: () => { const r = ROOF(); return { x: r.x + cos(r.yaw) * 1.6, z: r.z - sin(r.yaw) * 1.6, name: 'The foot of the ladder', icon: 'V' }; },
  stages: [
    {
      at: () => { const k = kerb(-60, -70); return { x: k.x, z: k.z, yaw: k.yaw + PI / 2, hour: 11.4, rain: 0 }; }, quiet: 1, run: async m => {
        G.hour = 11.4; if (!m.fresh) await fade(1, .25); const k = kerb(-60, -70), p = behind(m, k.x, k.z, k.yaw + PI / 2); fade(0, .4); const [x, z] = BUSQ, n = kerb(x, z);
        m.goal('Take him to the bus stop by the Clock Tower'); m.chat([[1.5, 0], ['pillai', 'I shall hold on to the sack, and I shall hold on to you. I have not got a hand for my HAT.', { ...PIL(p), kind: '' }], [.3, 0], ['vetri', 'You are not wearing one, sir.', { auto: true }], [.3, 0], ['pillai', '…No. That was some time ago, then.', { ...PIL(p), kind: '' }]]);
        await m.goTo(n.x, n.z, { r: 6, stop: 1, ride: 1 });
        // nine ladies and a pole
        const f = n.yaw, c = cos(f), s = sin(f), at = (r, u) => [n.px + c * r + s * u, n.pz - s * r + c * u], q = await doorstep(m, ...at(-3.4, 1.3), f - .5 + PI / 2, -1); const [bx, bz] = at(5.4, -.6); bagMesh(m, b => { b.at(bx, Y0, bz, f); b.tube([0, 0, 0], [0, 2.9, 0], .06, 6, 0x6f7a86, { id: 2410 }); b.box(0, 2.35, 0, .9, .9, .06, 0xd2342a, { id: 2411 }); }); for (const e of [0, 1]) picture(m, (g, w, h) => { g.fillStyle = '#fff3d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#17121f'; g.font = `900 ${h * .8}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('9', w / 2, h * .56); }, .74, .74, bx + s * (e ? -.05 : .05), Y0 + 2.8, bz + c * (e ? -.05 : .05), f + e * PI);
        const L = LADY.map((_, i) => { const [ax, az] = at(4.4 - i * .84, i % 2 * .16 - .3); const a = lady(m, i, ax, az, f + PI / 2 + (i % 3 - 1) * .2); a.play(['look', 'talk1', 'hips', 'folded', 'look', 'talk2', 'hips', 'folded', 'look'][i], { fade: .01, at: rr(0, 3) }); return a; }), by = (i, x) => ({ actor: L[i], name: LADY[i][1], ...x }); fade(0, .5);
        const wide = () => shoot([...at(-2.2, 6.2)].toSpliced(1, 0, 2.9), [...at(.4, 0)].toSpliced(1, 0, 2.1), 48, [...at(-1.4, 5.6)].toSpliced(1, 0, 2.8), [...at(.4, 0)].toSpliced(1, 0, 2.15), 44, 8);
        await m.scene(async () => {
          wide();
          await m.lines([
            ['w2', 'If he is joining the queue, he goes to the BACK.', by(0, { mood: 'angry' })],
            [() => cine.near(L[8], 12, 1.4, 1.5, { fov: 31 })],
            ['w2', 'Is this the queue for the bus?', by(8, { mood: 'happy' })],
            [() => cine.near(q, -10, 1.25, 1.62, { fov: 30 })],
            ['pillai', '…I am very much afraid that it is.', { ...PIL(q), mood: 'worry' }],
            [() => cine.near(P(), 12, 1.3, 1.62, { fov: 31 })],
            ['vetri', 'How long have you been waiting, madam?', { mood: 'calm' }],
            [() => cine.near(L[3], -10, 1.35, 1.5, { fov: 31 })],
            ['w2', 'Since the big storm, dear.', by(3, { mood: 'calm' })],
            ['vetri', 'Twelve days?', { mood: 'shock' }],
            ['w2', 'No, no. The OTHER one. In 1997.', by(3, { mood: 'calm' })],
            [() => cine.near(q, 8, 1.05, 1.62, { fov: 26 })],
            ['pillai', '…', { ...PIL(q), mood: 'shock' }],
            [() => cine.two(P(), q, { d: 3 })],
            ['vetri', 'Sir. What did you do to the number nine?', { mood: 'worry' }],
          ]);
        });
        m.goal('Help him. Cross out every word that is only standing in the way'); toast('{s} along the words, {x} to cross one out', '', 6);
        await strike(m, { words: 'It has come to my attention that I, and certain others, stopped for a time your much loved number nine bus.', want: 'I stopped your bus', wrong: [[/^it has/, 'It has come to your WHAT, dear?'], [/others stopped/, 'WHICH others? Are they in the queue?'], [/nine bus$/, 'We KNOW which bus. We are standing at it.']] }, { title: 'WHAT HE MEANS TO SAY', say: async (t, w) => { await m.say('pillai', '“' + t + '”', { ...PIL(q), kind: '', auto: true }); await m.say('w4', w, by(1, { kind: '', auto: true })); } });
        m.goal('');
        await m.scene(async () => {
          cine.near(q, 10, 1.15, 1.62, { fov: 28 }); await m.lines([['pillai', 'I stopped your bus.', { ...PIL(q), mood: 'sad' }], ['pillai', 'It saved four hundred rupees a month.', { ...PIL(q), mood: 'sad' }]]); wide(); await m.sleep(1.3);
          await m.lines([
            ['w2', '…We thought that it was LATE, dear.', by(0, { mood: 'sad' })],
            [() => cine.near(L[1], 10, 1.3, 1.5, { fov: 30 })],
            ['w4', 'So THAT is why nobody ever came. Rosy said nine birthdays, and not one visitor. They could not GET here.', by(1, { mood: 'shock' })],
            [() => cine.near(q, -8, .98, 1.62, { fov: 25 })],
            ['pillai', 'I never once thought about who was ON it.', { ...PIL(q), mood: 'sad' }],
            [() => cine.near(L[5], 10, 1.35, 1.5, { fov: 31 })],
            ['w5', 'Twenty-nine YEARS! I have been holding this UMBRELLA!', by(5, { mood: 'angry' })],
            [() => { cine.near(P(), -12, 1.25, 1.62, { fov: 29 }); P().man.layer('call', 'phoneR', 'r3'); }],
            ['vetri', 'Biju. That auto of yours. What would you say to a number on the front?', { mood: 'sly' }],
            ['biju', 'A NUMBER, boss? Like a BUS?', { ...phone, mood: 'shock' }],
            ['biju', 'I have wanted to be a bus since I was FIVE! Nine ladies! In two trips! Three! The GOAT will do the tickets!', { ...phone, mood: 'happy' }],
            [() => { P().man.layer('call', null); wide(); }],
            ['w2', 'You may stand in the queue, young man. At the back. Do you play rummy? We play on TUESDAYS.', by(0, { mood: 'calm' })],
          ]);
        });
        S.stamp(); word('ONE DOOR', undefined, 0, 0, '#ffd23f', 1.6); await m.sleep(.6); await fade(1, .3);
      },
    },
    {
      at: () => { const n = kerb(...BUSQ); return { x: n.x, z: n.z, yaw: n.yaw + PI / 2, hour: 12.3 }; }, quiet: 1, music: 'roam', run: async m => {
        G.hour = 12.3; await fade(1, .1); const n = kerb(...BUSQ), p = behind(m, n.x, n.z, n.yaw + PI / 2), [x, z] = PLOT; fade(0, .4); G.bike.noEnter = 0; m.goal('Ride to Marine Park. Somebody is building something');
        // four low walls and a door frame, on the grass
        bagMesh(m, b => { b.at(x, Y0, z, 0); const br = 0xc8693f, W = (wx, wz, w, d, h, k) => { b.box(wx, 0, wz, w, h, d, k % 2 ? br : 0xb85c36, { id: 2420 + k }); }; W(-2.6, 0, 3.4, .24, 1.1, 0); W(2.6, 0, 3.4, .24, .8, 1); W(-4.2, -2.6, .24, 5.2, .9, 2); W(4.2, -2.6, .24, 5.2, .6, 3); W(0, -5.2, 8.6, .24, 1.3, 4); for (const e of [-1, 1]) b.box(e * .82, 0, 0, .14, 2.35, .2, 0xf6f3ec, { id: 2430 }); b.box(0, 2.3, 0, 1.9, .16, .24, 0xf6f3ec, { id: 2431 }); for (let i = 0; i < 14; i++) b.box(5.6 + (i % 4) * .5, (i / 4 | 0) * .24, 1.4, .46, .22, .24, i % 2 ? br : 0xb85c36, { id: 2432 }); b.box(-3, 0, -2.2, .8, .5, .5, 0x8a5a34, { id: 2433 }); });
        for (const [a, b, w, d] of [[-2.6, 0, 1.7, .14], [2.6, 0, 1.7, .14], [-4.2, -2.6, .14, 2.6], [4.2, -2.6, .14, 2.6], [0, -5.2, 4.3, .14]]) solid(m, x + a, z + b, w, d, 0, 1, Y0 + 1.2);
        m.chat([[2, 0], ['pillai', 'Rummy. On a Tuesday. She said that it would be on a TUESDAY.', { ...PIL(p), kind: '' }], [2.5, 0], ['pillai', 'I am not sure about this next one, kanna. He was kind to me. I sat in his chair.', { ...PIL(p), kind: '' }]]);
        await m.goTo(x + 1, z + 9, { r: 7, stop: 1, ride: 1 }); const q = await doorstep(m, x - .1, z + 1.9, PI, 1), h = HAMID(m, x + .2, z - 1.7, 2.6); h.play('sweep'); fade(0, .5);
        await m.scene(async () => {
          shoot([x + 4.6, 3, z + 6.4], [x, 2.2, z], 46, [x + 3.6, 2.8, z + 5.6], [x, 2.2, z], 42, 7);
          await m.lines([
            ['pillai', 'There is no door.', { ...PIL(q), mood: 'worry' }],
            ['vetri', 'It is in a wall, sir. At Crescent One. It is holding back the sea.', { mood: 'calm' }],
            ['pillai', 'Then how does one KNOCK?', { ...PIL(q), mood: 'shock' }],
            [() => cine.near(P(), 12, 1.3, 1.62, { fov: 31 })],
            ['vetri', 'On the air.', { mood: 'sly' }],
          ]);
        });
        m.goal('Knock. There is nothing to knock on. Do it anyway'); shoot([x + 1.9, 2.95, z + 3.4], [x, 2.6, z + .4], 40); let kn = 0; const pr = ['x', 'Knock on nothing']; P().locked = true; await m.until(() => { hud.extra = pr; if (I.act) { I.act = false; kn++; word(['…', '…', '(knock)'][kn - 1], x, 2.9 + kn * .1, z, '#ffffff', 1); S.tick(); emit('buzz', 30); } return kn > 2; }); hud.extra = null; P().locked = false; cine.off(); h.play('look'); h.want = 0;
        await m.scene(async () => {
          const H = o => ({ actor: h, name: 'Old Hamid', ...o }); cine.near(h, 10, 1.4, 1.62, { fov: 31 });
          await m.lines([
            ['m4', 'WHO is it?', H({ mood: 'calm' })],
            [() => cine.near(q, -10, 1.2, 1.62, { fov: 29 })],
            ['pillai', 'Nobody. That is to say… it is me.', { ...PIL(q), mood: 'worry' }],
            [() => shoot([x - 3.6, 2.8, z + 3], [x + .1, 2.4, z], 42)],
            ['m4', '…You. You sat in my chair. You had two cups. You told me that my house was going to be a PARK.', H({ mood: 'angry' })],
            ['vetri', 'And is it?', { mood: 'worry' }],
            ['m4', 'It is a CAR park. So. HERE is a park. And in it I am putting a HOUSE.', H({ mood: 'angry' })],
            [() => cine.near(q, 8, 1.05, 1.62, { fov: 27 })],
            ['pillai', 'That seems… extremely fair. Mr. Hamid. One regrets—', { ...PIL(q), mood: 'worry' }],
            [() => cine.near(P(), -12, 1.25, 1.62, { fov: 30 })],
            ['vetri', 'Say all of it, sir. I will take out what we do not need.', { mood: 'calm' }],
          ]);
        });
        m.goal('Three words. They are in there somewhere'); const H = o => ({ actor: h, name: 'Old Hamid', ...o });
        await strike(m, { words: 'One regrets any inconvenience which I am told may have arisen. One is, as it were, sorry to hear of it.', want: 'I am sorry', wrong: [[/^one regrets/, 'ONE regrets? One of WHAT?'], [/sorry to hear/, 'He is sorry to HEAR about it! He was THERE!'], [/told/, 'He was TOLD! By whom? By HIMSELF!'], [/^i am$/, 'You are WHAT?'], [/^sorry$/, 'WHO is?']] }, { say: async (t, w) => { await m.say('pillai', '“' + t + '”', { ...PIL(q), kind: '', auto: true }); await m.say('m4', w, H({ kind: '', auto: true })); } });
        m.goal('');
        await m.scene(async () => {
          play('tender'); cine.near(q, -8, 1.05, 1.62, { fov: 27 }); await m.lines([['pillai', 'I am sorry.', { ...PIL(q), mood: 'sad' }]]); cine.near(h, 10, 1.2, 1.62, { fov: 28 }); await m.sleep(1.8);
          await m.lines([
            ['m4', 'Thirty years. And it was THREE WORDS?', H({ mood: 'sad' })],
            ['pillai', 'They were at the back. Behind all the others.', { ...PIL(q), mood: 'sad' }],
            [() => shoot([x + 3.4, 2.7, z + 3.2], [x, 2.4, z + .2], 40)],
            ['m4', 'My girl is coming from Canada on Saturday. For her birthday. I always mark it on the door. And I have not GOT a door.', H({ mood: 'sad' })],
            [() => cine.near(q, 10, 1.1, 1.62, { fov: 27 })],
            ['pillai', 'I have one. On my roof. It is quite new. Nobody has ever come IN by it.', { ...PIL(q), mood: 'worry' }],
            [() => cine.near(h, -10, 1.15, 1.62, { fov: 28 })],
            ['m4', '…Does it open?', H({ mood: 'calm' })],
            ['pillai', 'I could not tell you.', { ...PIL(q), mood: 'calm' }],
            ['m4', 'Bring it. Saturday, at nine. You can hold the OTHER END.', H({ mood: 'calm' })],
          ]);
        });
        S.stamp(); word('TWO DOORS', undefined, 0, 0, '#ffd23f', 1.6); await m.sleep(.6); await fade(1, .3);
      },
    },
    {
      at: () => { const n = kerb(200, 66); return { x: n.x, z: n.z, yaw: PI, hour: 13.1 }; }, quiet: 1, music: 'comic', run: async m => {
        G.hour = 13.1; await fade(1, .1); const n = kerb(200, 66), p = behind(m, n.x, n.z, PI), [x, z] = TALK(); fade(0, .4); G.bike.noEnter = 0; m.goal('Ride to Natraj Talkies');
        m.chat([[2, 0], ['pillai', 'I said it. It came OUT. Did you see? It is much smaller than one expects.', { ...PIL(p), kind: '' }], [2, 0], ['pillai', 'I shall do the next one all by myself. I have it ready. “I am sorry.” There. “I am sorry.” It is quite EASY.', { ...PIL(p), kind: '' }]]);
        await m.goTo(x, z, { r: 9, stop: 1, ride: 1 }); const yw = Math.atan2(live.talkies[0] - x, live.talkies[1] - z); const q = await doorstep(m, x - sin(yw) * .6, z - cos(yw) * .6, yw, 1), nt = m.actor('m3', x + sin(yw) * 1.9, z + cos(yw) * 1.9, yw + PI); nt.brain = null; nt.play('hips'); const N = o => ({ actor: nt, name: 'Natraj', ...o }); const C = [['m1', 3.4, 1, '#d2342a'], ['w4', 4.2, 1.8, '#14a39a'], ['m5', -3.6, 1.4, '#4f7cac'], ['w5', -4.4, .6, '#e0218a'], ['m6', 2.6, -2.6, '#f2c14e']].map(([id, r, u, t]) => { const f = free(x + cos(yw) * r + sin(yw) * u, z - sin(yw) * r + cos(yw) * u, .4), a = m.actor(id, f.x, f.z, Math.atan2(x - f.x, z - f.z), { tint: { 2: t } }); a.brain = null; a.play('look', { fade: .01, at: rr(0, 3) }); return a; }); fade(0, .5);
        await m.scene(async () => {
          cine.two(q, nt, { d: 3.4, push: .15 });
          await m.lines([
            ['m3', 'YOU! You CLAPPED! Front row, seat one! You clapped, and then you rang the POLICE! In the INTERVAL!', N({ mood: 'angry', kind: 'shout' })],
            [() => cine.near(q, 10, 1.15, 1.62, { fov: 28 })],
            ['pillai', 'I am sorry.', { ...PIL(q), mood: 'happy' }],
            [() => cine.near(P(), -12, 1.25, 1.62, { fov: 30 })],
            ['vetri', '(He did it. All by himself!)', { mood: 'happy' }],
            [() => cine.near(nt, -10, 1.25, 1.62, { fov: 30 })],
            ['m3', 'WHAT?', N({ mood: 'calm' })],
            ['pillai', 'I said that I am sorry.', { ...PIL(q), mood: 'worry' }],
            ['m3', 'I can hear you. I am standing HERE. But can they hear you in the BALCONY?', N({ mood: 'sly' })],
            [() => cine.near(q, -8, 1.05, 1.62, { fov: 27 })],
            ['pillai', '…There is nobody in the balcony.', { ...PIL(q), mood: 'worry' }],
            [() => cine.near(nt, 12, 1.1, 1.62, { fov: 28 })],
            ['m3', 'Forty years I have played to an empty balcony, sir! It is the balcony that you DO it for!', N({ mood: 'angry' })],
          ]);
        });
        m.goal('Speak up! Let them hear it in the balcony'); toast('Hold {x} to get louder. Let go inside the gold', '', 6);
        await voice(m, [
          { nm: 'THE STALLS', lo: .3, hi: .46, sp: .95, soft: 'He is apologising to his own COLLAR!', loud: 'It is an apology! It is not a FIRE!', good: 'The stalls have WOKEN UP! Again! To the circle!' },
          { nm: 'THE CIRCLE', lo: .54, hi: .67, sp: 1.15, soft: 'The circle heard “ry”. RY! What is RY?', loud: 'Now they are HIDING!', good: 'A lady in the circle has put down her SAMOSA! And now… the BALCONY!' },
          { nm: 'THE BALCONY', lo: .78, hi: .89, sp: 1.35, soft: 'From the STOMACH, sir! You have got one! I have SEEN it!', loud: 'The plaster! Mind the PLASTER!', good: '…Oh. Oh, that is THEATRE.' },
        ], { say: async (t, ok) => { shout(q, 'I AM SORRY!', 1.2); if (ok) C.forEach(a => a.play(pick(['happy', 'talk1', 'look']))); await m.say('m3', t, N({ kind: '', auto: true })); } });
        m.goal('');
        await m.scene(async () => {
          shoot([x + sin(yw) * 6 + cos(yw) * 3, 2.7, z + cos(yw) * 6 - sin(yw) * 3], [x, 2.4, z], 46); C.forEach(a => a.play('happy')); S.win?.();
          await m.lines([
            ['m5', '(from a window) WE HEARD YOU! Now let me SLEEP!', { actor: { head: v => v.set(x + cos(yw) * 9, 8, z - sin(yw) * 9) }, name: 'Somebody', kind: 'shout' }],
            [() => cine.near(q, 10, 1.05, 1.62, { fov: 27 })],
            ['pillai', 'I have never SHOUTED in the street before. …May I do it again?', { ...PIL(q), mood: 'happy' }],
            [() => cine.near(nt, -10, 1.15, 1.62, { fov: 29 })],
            ['m3', 'Act THREE. The wedding. We never played it. The police were standing on the bride. Sunday, sir. Seven o’clock. You will bring the SAMOSAS.', N({ mood: 'happy' })],
          ]);
        });
        S.stamp(); word('THREE DOORS', undefined, 0, 0, '#ffd23f', 1.6); await m.sleep(.6); await fade(1, .3);
      },
    },
    {
      at: () => { const n = kerb(130, -290); return { x: n.x, z: n.z, yaw: PI / 2, hour: 14 }; }, quiet: 1, music: 'tender', run: async m => {
        G.hour = 14; await fade(1, .1); const [tx, tz] = TALK(), n = kerb(tx + 20, tz), p = behind(m, n.x, n.z, PI / 2), [x, z] = LAMP(); fade(0, .4); G.bike.noEnter = 0; m.goal('Ride up to the lighthouse');
        m.chat([[2.5, 0], ['pillai', 'Kanna. Might we go round once more, first? By the sea?', { ...PIL(p), kind: '' }], [.4, 0], ['vetri', 'No, sir.', { auto: true }], [.5, 0], ['pillai', 'No. Quite right.', { ...PIL(p), kind: '' }], [4, 0], ['pillai', 'I wiped my feet, you know. When I went to ask him to put it out. There was a mat. I remember thinking what a NICE mat.', { ...PIL(p), kind: '' }]]);
        await m.goTo(x, z, { r: 9, stop: 1, ride: 1, y: ground(x, z, 40, .5) }); const y = ground(x, z, 40, .5); m.goal(''); await fade(1, .25); if (P().car) P().leave(true); m.drop(p); bikeAt(x - 6, z - 4, 1); const yw = 0, q = pillai(m, x - .4, z - 1.4, yw, y); q.brain = null; const g = sack(m); hug(m, g, q); q.man.layer('bag', 'carry', 'arms'); P().put(x - 2, z - 1.9, .5, y); const j = m.actor('joseph', x + .3, z + .9, PI, { y }), t = thomas(m, x + 1.7, z + .7, PI + .3, y); for (const a of [j, t]) a.brain = null; j.play('folded'); t.play('folded'); const T = o => ({ actor: t, name: 'Thomas', ...o }); fade(0, .5);
        await m.scene(async () => {
          shoot([x + 5.4, y + 1.6, z - 5], [x, y + 1.5, z], 46, [x + 4.2, y + 1.6, z - 4.4], [x, y + 1.5, z], 42, 8);
          await m.lines([
            ['joseph', 'Wipe your feet.', { actor: j, mood: 'calm' }],
            [() => cine.near(q, 10, 1.2, 1.62, { fov: 29 })],
            ['pillai', 'I only have the one shoe, I am afraid. The other is in a wall.', { ...PIL(q), mood: 'worry' }],
            [() => cine.near(t, -10, 1.25, 1.62, { fov: 30 })],
            ['thomas', 'I came over on the morning boat. I wanted to see your FACE. For thirty years I only had the shoes.', T({ mood: 'calm' })],
            [() => cine.near(q, -8, 1.05, 1.62, { fov: 27 })],
            ['pillai', '…It is understood that the lamp…', { ...PIL(q), mood: 'worry' }],
          ]);
        });
        m.goal('Who put out the lamp? Three words');
        await strike(m, { words: 'It is understood that the lamp was put out by persons unknown, of whom one may, in a sense, have been me.', want: 'It was me', wrong: [[/unknown/, 'Unknown! He signed the LETTER!'], [/^the lamp was/, 'I KNOW what the lamp was. I was sitting next to it.'], [/put out me/, 'Somebody put YOU out? Good.'], [/^it is/, 'It is NOT understood. That is the trouble with it.']] }, { say: async (s, w) => { await m.say('pillai', '“' + s + '”', { ...PIL(q), kind: '', auto: true }); await m.say('joseph', w, { actor: j, kind: '', auto: true }); } });
        m.goal('');
        await m.scene(async () => {
          cine.near(q, 10, 1.05, 1.62, { fov: 27 }); await m.lines([['pillai', 'It was me.', { ...PIL(q), mood: 'sad' }]]); cine.two(j, t, { d: 2.6 }); await m.sleep(1.5);
          await m.lines([
            ['joseph', 'We know.', { actor: j, mood: 'calm' }],
            ['pillai', 'You KNOW?', { ...PIL(q), mood: 'shock' }],
            ['joseph', 'We only wanted to be told.', { actor: j, mood: 'sad' }],
            [() => cine.near(t, 10, 1.15, 1.62, { fov: 28 })],
            ['thomas', 'You asked for it. But it was MY hand on the tap. That part is mine. I have been wanting to say that in front of him.', T({ mood: 'sad' })],
            [() => cine.near(j, -10, 1.15, 1.62, { fov: 28 })],
            ['joseph', 'Thirty years I thought that you had died of a COLD, you donkey.', { actor: j, mood: 'sad' }],
            [() => shoot([x - 3.4, y + 1.8, z - 3.6], [x + .4, y + 1.5, z + .2], 42)],
            ['joseph', 'You. With the shoe. That board on your roof. Who is it that you play chess with?', { actor: j, mood: 'calm' }],
            ['pillai', 'Myself. I generally lose.', { ...PIL(q), mood: 'calm' }],
            ['joseph', 'Thursdays. I play black. I CHEAT. Thomas will hold the lamp.', { actor: j, mood: 'sly' }],
          ]);
        });
        S.stamp(); word('FOUR DOORS', undefined, 0, 0, '#ffd23f', 1.6); await m.sleep(.6); await fade(1, .3);
      },
    },
    {
      at: () => ({ x: TGATE[0] + 6, z: TGATE[1] - 24, yaw: 0, hour: 15.4 }), quiet: 1, music: 'tender', run: async m => {
        G.hour = 15.4; await fade(1, .1); const [x, z] = TGATE; for (const a of [...m.actors]) m.drop(a); if (P().car) P().leave(true); const n = nearest(x + 40, z - 70, e => e.type !== 'lane'), p = behind(m, n.x, n.z, Math.atan2(x - n.x, z - n.z)); fade(0, .4); G.bike.noEnter = 0; m.goal('One more. The tide gate');
        m.chat([[1, 0], ['pillai', 'I have nothing ready for this one. I have been trying since breakfast.', { ...PIL(p), kind: '' }], [.4, 0], ['vetri', 'Nor have I.', { auto: true }]]);
        await m.goTo(x + 3, z - 8, { r: 7, stop: 1, ride: 1 }); const q = await doorstep(m, x + .4, z - 1.4, -.35, 1), a = m.actor('raman', x - .8, z + 1.6, 1.1); a.brain = null; a.play('crouch', { fade: .01 }); fade(0, .5);
        await m.scene(async () => {
          shoot([x + 5, 2.6, z - 4.4], [x - .6, 2.1, z + .6], 46, [x + 4, 2.5, z - 3.6], [x - .6, 2.1, z + .6], 42, 7);
          await m.lines([
            ['raman', 'I heard the scooter. You changed down too early.', { mood: 'calm' }],
            ['vetri', 'Appa. This is—', { mood: 'worry' }],
            [() => { a.play('stand'); a.want = PI - .4; cine.near(a, 10, 1.25, 1.62, { fov: 29 }); }],
            ['raman', 'I know who it is.', { mood: 'calm' }],
            [() => cine.near(q, -10, 1.1, 1.62, { fov: 27 })],
            ['pillai', 'Mr. Raman. I…', { ...PIL(q), mood: 'worry' }],
          ]);
        });
        // the only thing to do here is nothing
        m.goal('He has run out of words'); P().locked = true; const pr = ['x', 'Say it for him']; let t = 0, k = 0, oops = 0; const st = [[2, '…'], [5.5, 'One…'], [8.5, '…No.'], [11.5, 'It…']]; const vw = { f(dt, c) { c.position.set(x - 3.9 + t * .04, 2.7, z - .9); c.lookAt(x + .1, 2.3, z + .1); c.fov = 42 - Math.min(9, t * .55); } }; G.cam.shot = vw; m.un.push(() => { if (G.cam.shot === vw) G.cam.shot = null; }); play('stealth'); m.board = { kind: 'hush' };
        await m.until(dt => {
          t += dt; hud.extra = t > 1.2 ? pr : null; if (k < st.length && t > st[k][0]) { shout(q, st[k][1], 1.8); k++; } if (I.act) { I.act = false; if (t > 1.2) { S.tick(); t = Math.max(1.3, t - 3.5); if (!oops) m.chat([[.1, 0], ['raman', 'Leave him, kanna. Let him find it.', { kind: '', actor: a }]]); oops = 1; } } return t > 15;
        });
        hud.extra = null; m.board = null; P().locked = false; G.cam.shot = null; m.goal('');
        await m.scene(async () => {
          play('tender'); cine.near(q, -10, 1.1, 1.62, { fov: 27 });
          await m.lines([
            ['pillai', 'She asked me if I had the slip.', { ...PIL(q), mood: 'sad' }],
            ['pillai', 'I could have turned the boats round. There was still time. I knew quite well that she was right.', { ...PIL(q), mood: 'sad' }],
            ['pillai', 'And I went home, and I polished my shoes.', { ...PIL(q), mood: 'sad' }],
            ['pillai', 'Thirty pairs. I have been polishing them ever since.', { ...PIL(q), mood: 'sad' }],
            [() => cine.near(q, 6, .92, 1.62, { fov: 24 })],
            ['pillai', 'I am sorry, Mr. Raman. I am so very sorry.', { ...PIL(q), mood: 'sad' }],
          ]);
          cine.near(a, 10, 1.05, 1.62, { fov: 26 }); await m.sleep(2);
          await m.lines([
            ['raman', 'She would have given that seven out of ten. She was very strict.', { mood: 'sad' }],
            ['raman', 'I do not forgive you. I want us to be clear about that.', { mood: 'calm' }],
            ['pillai', 'No. Quite.', { ...PIL(q), mood: 'sad' }],
            [() => shoot([x + 4.2, 2.6, z - 3.4], [x - .4, 2.3, z + .4], 42, [x + 3.6, 2.6, z - 3], [x - .4, 2.3, z + .4], 38, 9)],
            ['raman', 'But a gate wants two people. One to turn, and one to hold the lamp. I have been doing it with a BRICK.', { mood: 'calm' }],
            ['raman', 'Wednesdays. High tide. Do not be late.', { mood: 'calm' }],
            [() => cine.near(q, -8, 1, 1.62, { fov: 25 })],
            ['pillai', '…I am never late. I only never went ANYWHERE.', { ...PIL(q), mood: 'sad' }],
          ]);
        });
        S.stamp(); await m.sleep(.4); await fade(1, .35);
      },
    },
    {
      at: () => { const r = ROOF(); return { x: r.x + 2, z: r.z, yaw: r.yaw, hour: 16.6 }; }, quiet: 1, music: 'tender', run: async m => {
        today(m, 16.6, .2); m.noBike = 1; await fade(1, .1); if (P().car) P().leave(true); for (const a of [...m.actors]) m.drop(a); const R = ROOF(), s = sin(R.yaw), c = cos(R.yaw), at = (r, u) => [R.x + c * r + s * u, R.z - s * r + c * u], q = pillai(m, ...at(0, .3), R.yaw + PI); q.brain = null; const g = sack(m); let held = 1; hug(m, g, q); q.man.layer('bag', 'carry', 'arms'); const r = m.actor('rosy', ...at(1.2, -2), R.yaw - .3), k = m.actor('kamala', ...at(2.8, -1.4), R.yaw - .8), j = m.actor('w2', ...at(-2.4, -1.4), R.yaw + .7, { tint: { 2: '#23232b' } }); for (const a of [r, k, j]) a.brain = null; r.play('hips'); k.play('folded'); P().put(...at(-.6, -1.9), R.yaw); { const kk = kerb(-60, -70); bikeAt(kk.x, kk.z, kk.yaw + PI / 2); } fade(0, .5);
        const W = () => { const a = at(2.6, -5.4), b = at(.2, -.6), d = at(1.8, -4.8); shoot([a[0], 2.8, a[1]], [b[0], 2.4, b[1]], 46, [d[0], 2.7, d[1]], [b[0], 2.4, b[1]], 42, 8); };
        await m.scene(async () => {
          W();
          await m.lines([
            ['rosy', 'I hear that somebody has been driving round the town, being SORRY. Nobody has come to MY door.', { mood: 'angry' }],
            [() => cine.near(q, 10, 1.15, 1.62, { fov: 28 })],
            ['pillai', 'Madam. I put up your rent. By one rupee, every single month.', { ...PIL(q), mood: 'worry' }],
            ['rosy', 'I thought that it was an ARGUMENT!', { mood: 'angry' }],
            ['pillai', 'It was. I looked forward to it. You were the only person who ever wrote BACK.', { ...PIL(q), mood: 'calm' }],
            ['pillai', 'I am sorry.', { ...PIL(q), mood: 'sad' }],
            [() => cine.near(r, -10, 1.25, 1.5, { fov: 29 })],
            ['rosy', '…First TIME. No “one regrets”. No “as it were”.', { mood: 'shock' }],
            ['pillai', 'I have had a great deal of practice, madam. Since lunch.', { ...PIL(q), mood: 'calm' }],
            [() => cine.near(j, 10, 1.2, 1.55, { fov: 29 })],
            ['w2', 'Seven hours, everybody. Mr. Pillai. Value Payable. Has anybody asked you what it is worth?', { ...JUDGE(j), mood: 'calm' }],
            [() => cine.near(q, -8, 1.05, 1.62, { fov: 27 })],
            ['pillai', 'The boy has. It is not for sale. It is somebody on the ladder.', { ...PIL(q), mood: 'sad' }],
            [() => cine.near(r, 10, 1.15, 1.5, { fov: 28 })],
            ['rosy', 'Fourteen steps, three years, and I sent the CHILD. …Here. I have made a LIST. Do not look at me like that. I make lists.', { mood: 'sad' }],
          ]);
        });
        await letter(m, ['*Mr. Pillai’s roof. Ten o’clock.*', 'Mon: Hamid. He brings half a mat. Tue: the ladies. Rummy. *You lose.*', 'Wed: Raman, by tide. Thu: Joseph. He cheats.', 'Fri: fish. Sat: Vetri. Sun: Natraj, and samosas.', '*For ever.* If you are ill, we come TWICE. *R.*'], { head: '☕ TEA' });
        await m.scene(async () => {
          cine.near(q, 10, 1.05, 1.62, { fov: 26 }); await m.sleep(1.4);
          await m.lines([
            ['pillai', 'There is nobody on the second page.', { ...PIL(q), mood: 'worry' }],
            ['rosy', 'There is no second page. It goes ROUND. Then it is Monday again.', { mood: 'calm' }],
            [() => cine.near(q, -6, .92, 1.62, { fov: 24 })],
            ['pillai', '…It goes ROUND.', { ...PIL(q), mood: 'sad' }],
            [() => cine.near(j, 10, 1.25, 1.55, { fov: 30 })],
            ['w2', 'I should call that paid. Would anybody like to argue? …No. Good. I have not had lunch.', { ...JUDGE(j), mood: 'happy' }],
            [() => { cine.two(P(), q, { d: 3, push: .15 }); P().yaw = R.yaw; }],
            ['pillai', 'Sign here, kanna. Item forty-one R. One sack.', { ...PIL(q), mood: 'calm' }],
            [() => { P().man.play('give'); S.stamp(); q.man.layer('bag', null); held = 0; }],
            ['vetri', '“R. Vetri.” The same hand.', { mood: 'calm' }],
            ['pillai', 'It always was. …Forty-one letters. That is all of them. Yes. Forty-one.', { ...PIL(q), mood: 'worry' }],
            [() => cine.near(q, 8, 1.05, 1.62, { fov: 26 })],
            ['pillai', 'Do be careful with the lining. It is… old.', { ...PIL(q), mood: 'worry' }],
            [() => cine.near(k, -10, 1.2, 1.62, { fov: 29 })],
            ['kamala', 'Forty-one people. Three districts and a sea. And it is five o’clock.', { mood: 'worry' }],
            [() => cine.near(r, 10, 1.15, 1.5, { fov: 28 })],
            ['rosy', 'Then why is everybody STANDING about? CLEAR MY TABLE!', { mood: 'happy' }],
          ]);
        }); void held;
        await fade(1, .4);
      },
    },
  ],
  then() { fade(0, .5); const r = ROOF(); P().put(r.x + cos(r.yaw) * 2, r.z - sin(r.yaw) * 2, r.yaw + PI); const k = kerb(-60, -70); bikeAt(k.x, k.z, k.yaw + PI / 2); message('rosy', 'I have cleared the table. I have rung EVERYBODY. There are thirty riders in my yard and somebody has let in a robot. Bring that sack.'); },
});

// ===================================================================== 3. THE SORTING
const BAGS = [{ nm: 'HARBOUR', sub: 'Vetri, now', col: '#e4564a' }, { nm: 'NAYA NAGAR', sub: 'Zoya’s riders', col: '#6a1b9a' }, { nm: 'THE HILLS', sub: 'Muthu’s train', col: '#2f9e5b' }, { nm: 'THE HARD ONES', sub: 'Vetri, later', col: '#23407a' }];
const LETTERS = [
  { no: 1, who: 'A. Fernando', was: 'House with three boats', now: 'Gone, God rest him. But his three girls sell fish at the Fish Market. LOUDLY.', to: 0, why: 'The Fish Market is in Harbour Town' },
  { no: 26, who: 'Dr. Paul', was: 'House with the red cross', now: 'He has the clinic by the Galaxy Mall. Four hundred patients and one chair.', to: 1, why: 'The Galaxy Mall is in Naya Nagar' },
  { no: 9, who: 'Old Velu', was: 'Tea stall, under the tree', now: 'Ninety-three, and picking tea in Kurinji. He says that it is still too weak.', to: 2, why: 'Kurinji is up in the hills' },
  { no: 19, who: 'The Schoolmaster', was: 'House with two clocks', now: 'He lives across from the Clock Tower. So that he can CORRECT it.', to: 0, why: 'The Clock Tower is in Harbour Town' },
  { no: 17, who: 'J. Pereira', was: 'House with the line, left side', now: 'On the canal. He signs nothing without a witness. He only trusts his brother. He is not SPEAKING to his brother.', to: 3, why: 'That is not an address, it is a problem. The hard ones' },
  { no: 7, who: 'S. Rahim', was: 'The boat shed', now: 'He mends lifts now. He is in Crescent One, somewhere between two floors.', to: 1, why: 'Crescent One is in Naya Nagar' },
  { no: 34, who: 'Fatima', was: 'House that smells of cloves', now: 'Spice shop, behind the Fish Market. You will sneeze before you see it.', to: 0, why: 'Behind the Fish Market. That is Harbour Town' },
  { no: 18, who: 'P. Pereira', was: 'House with the line, right side', now: 'Also on the canal. On the OTHER side of it. He says exactly the same about the first one.', to: 3, why: 'The other half of the problem. The hard ones' },
  { no: 5, who: 'The Priest', was: 'By the well', now: 'He went up to the Peak Temple to borrow a bell. In 1999. He is still arguing.', to: 2, why: 'The Peak Temple is up in the hills' },
  { no: 23, who: 'K. Das', was: 'House with the swing', now: 'His granddaughter has his name, and his ears. She is getting married TONIGHT. On a moving TRAIN.', to: 3, why: 'A moving train is not in any district. The hard ones' },
  { no: 36, who: 'The cat', was: 'Own chair', now: 'Passed on in 2004. He left everything to Mrs. Nair. Old Chowk, third bench.', to: 0, why: 'Old Chowk is in Harbour Town' },
  { no: 31, who: 'B. Moses', was: 'House on stilts', now: 'He shovels coal for Muthu. Muthu says that you can have him for four minutes.', to: 2, why: 'Muthu’s railway is up in the hills' },
  { no: 29, who: 'Granny Chellam', was: 'Up by the old well', now: 'She is ninety-four. She is at the Shanti Home. But she cannot sign. She does not remember her NAME.', to: 3, why: 'The Shanti Home is easy. Her name is not. The hard ones' },
  { no: 41, who: 'Thomas', was: 'The lamp', now: 'He is the only one who ever went BACK.', to: 3, why: 'He is on the island, across the sea. The hard ones' },
];
// the four that are left in Harbour, in any order he likes
const TURN = () => { const mk = place('market'), a = free(mk.x + 6, mk.z + 24, .6), b = kerb(88, -34), c = free(mk.x - 24, mk.z + 14, .6), d = kerb(30, -58); return [{ id: 'girls', x: a.x, z: a.z, nm: 'Fernando’s girls' }, { id: 'master', x: b.px, z: b.pz, nm: 'the Schoolmaster', yaw: b.yaw }, { id: 'spice', x: c.x, z: c.z, nm: 'Fatima' }, { id: 'cat', x: d.px, z: d.pz, nm: 'Mrs. Nair', yaw: d.yaw }]; };
export const count = (m, n) => { G.s.flags.e41 = n; const q = m.meter('signed', 'Signed'); q.v = n / 41; q.n = `Signed: ${n} of 41`; return q; };

mission({
  id: 'e3', main: 1, scoped: 1, title: 'The Sorting', sub: 'Thirty years late, and nobody lives there any more', pay: 2700, rep: 158, music: 'drive', endText: 'THIRTY-SIX!', load: ['rosy', 'raman', 'zoya', 'kamala', 'm1', 'm2', 'm5', 'm4', 'w1', 'w3', 'w4', 'w5', 'w6', 'biju'],
  giver: () => ({ x: live.udan.x, z: live.udan.z + 1, name: 'Rosy’s table', icon: '!' }),
  stages: [
    {
      at: () => ({ x: UD[0], z: UD[1] + 1, yaw: PI, hour: 17, rain: 0 }), quiet: 1, run: async m => {
        await fade(1, .25); today(m, 17, .15); m.noBike = 1; if (P().car) P().leave(true); bikeAt(-224, 109, 1.2); const [x, z] = UD;
        bagMesh(m, b => { b.at(x, Y0, z + .6, 0); b.box(0, .78, 0, 4.2, .1, 1.5, 0x8a5a34, { id: 2440 }); for (const a of [-1.9, 1.9]) for (const c of [-.6, .6]) b.box(a, 0, c, .12, .8, .12, 0x5b3a29, { id: 2441 }); for (let i = 0; i < 26; i++) b.box(-1.7 + (i * 37 % 34) / 10, .88 + (i % 3) * .025, -.5 + (i * 53 % 10) / 10, .34, .02, .22, i % 4 ? 0xf1e2bd : 0xf6f3ec, { id: 2442 + i % 3, rot: i }); b.box(1.7, .88, .3, .3, .2, .3, 0xd2342a, { id: 2446 }); }); solid(m, x, z + .6, 2.1, .75, 0, 1, Y0 + .9);
        const A = [['rosy', -1.5, -1, .3], ['raman', .9, -1.1, -.2], ['zoya', 2.9, .3, -1.6], ['kamala', -3, .9, 1.4], ['m1', 4.6, 2.4, -1.9, { 2: '#6a1b9a' }], ['w1', 5.4, 3.4, -2.1, { 2: '#6a1b9a' }], ['m5', -4.6, 2.8, 1.9, { 2: '#6a1b9a' }], ['w3', -5.6, 3.6, 2.2, { 2: '#6a1b9a' }], ['m2', -4.8, 4.4, 2.3, { 2: '#6a1b9a' }]].map(([id, dx, dz, yw, t]) => { const a = m.actor(id, x + dx, z + dz, yw, t ? { tint: t } : {}); a.brain = null; a.want = yw; return a; }), [r, a, zy, k] = A; r.play('hips'); k.play('folded'); A.slice(4).forEach(q => q.play(pick(['talk1', 'hips', 'look']), { at: rr(0, 3) }));
        const lee = m.actor('w6', x + 11.4, z + 5.6, -1.9, { tint: { 2: '#e0218a' } }); lee.brain = null; lee.man.layer('call', 'phoneR', 'r3'); const bot = new Pal(m, x - 7.6, z + 3, 1.7, { mark: 0 }); eyes([bot]); bot.place(0); m.tick(dt => bot.place(dt)); P().put(x - .3, z - 1, 0); fade(0, .5);
        await m.scene(async () => {
          shoot([x + 4.4, 3.6, z + 6.4], [x, 2, z - .4], 48, [x + 3, 3.3, z + 5.8], [x, 2.1, z - .4], 44, 9);
          await m.lines([
            ['zoya', 'Forty-one. Twenty-seven were EASY. They are gone. My lot took them before the kettle had boiled.', { mood: 'happy' }],
            [() => cine.near(r, 12, 1.3, 1.5, { fov: 30 })],
            ['rosy', 'And fourteen are not. It is always fourteen. Somebody has written “house with a swing”. That is not an ADDRESS. That is a MEMORY.', { mood: 'angry' }],
            [() => cine.near(P(), -10, 1.3, 1.62, { fov: 31 })],
            ['vetri', 'Then we need somebody who knows where everybody went.', { mood: 'worry' }],
            [() => shoot([x + 1.6, 2.8, z + 7.4], [x - .6, 2.2, z], 50)],
            ['rosy', 'Everybody SHUT UP!', { mood: 'angry', kind: 'shout' }],
            ['rosy', '…Now. One at a time. GOSSIP.', { mood: 'sly' }],
          ]);
          S.ring(); await m.sleep(.5);
          await m.lines([
            ['leela', 'Hello. This is Leela. I can help. I have had everybody’s address for four years. I used to say them out loud.', { kind: 'phone', mood: 'calm' }],
            [() => cine.near(P(), 14, 1.3, 1.62, { fov: 31 })],
            ['vetri', 'Leela! Where are you?', { mood: 'happy' }],
            [() => shoot([x + 7.4, 2.7, z + 3.6], [x + 11.3, 2.4, z + 5.6], 38, [x + 8.2, 2.7, z + 4], [x + 11.3, 2.45, z + 5.6], 33, 6)],
            ['leela', 'I am eleven metres away. I am behind the drainpipe. I find that it is easier on the TELEPHONE.', { kind: 'phone', mood: 'worry' }],
          ]);
        });
        m.goal('Fourteen letters, four bags. Listen to the gossip'); toast('Read where they are NOW, not where they were', '', 5);
        const QU = [[2, 'zoya', 'Two of mine have gone already. They did not WAIT for me. I am so proud.'], [5, 'raman', 'The Pereiras. There was a chalk line through the middle of the BREAD, kanna.'], [8, 'rosy', 'The priest owes me a bell. I mean a PAN. He took it to see whether it would ring.'], [11, 'leela', 'Mrs. Nair rates everything one star. She writes: “No cat.”']];
        const res = await sortPost(m, BAGS, LETTERS, { on: (q, n) => { const e = QU.find(v => v[0] === n); if (e) m.chat([[.1, 0], [e[1], e[2], { kind: e[1] === 'leela' ? 'phone' : '' }]]); } });
        m.st.w = res.wrong; m.goal('');
        await m.scene(async () => {
          shoot([x - 4, 3, z + 5.6], [x + .4, 2.2, z], 46, [x - 3, 2.9, z + 5], [x + .6, 2.2, z], 42, 8);
          await m.lines([
            ['rosy', 'Dry. On time. And with a SMILE. The smile is free. The letters are thirty years late, so smile a LOT.', { mood: 'happy' }],
            [() => cine.near(P(), 10, 1.25, 1.62, { fov: 30 })],
            ['vetri', 'Last one back makes the tea!', { mood: 'happy', kind: 'shout' }],
          ]);
          A.slice(4).forEach((q, i) => { q.play(null); q.go([q.x + (i < 2 ? 9 : -9), q.z + 7], 4.6); }); S.whoosh(.2); await m.sleep(1.3);
          await m.lines([['unknown', 'EXCUSE ME. I would also like a letter. Ding.', { actor: { head: v => v.set(bot.x, 2.6, bot.z) }, name: 'The robot' }], [() => cine.near(k, 10, 1.25, 1.6, { fov: 30 })], ['kamala', '…Give it number seven. If it stands on anybody’s foot, I will impound it.', { mood: 'calm' }]]);
        });
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: UD[0] - 6, z: UD[1] + 10, yaw: PI / 2, hour: 17.3 }), quiet: 1, music: 'drive', run: async m => {
        await fade(1, .1); for (const a of [...m.actors]) m.drop(a); today(m, 17.3, .7); life.traffic = .5; const T = TURN();
        await m.page(async () => {
          fade(0, .3); shoot([ONE.x + 40, 24, ONE.z + 70], [ONE.x, 30, ONE.z], 46, [ONE.x + 34, 30, ONE.z + 60]); await m.panel(1.5, 2.5, 48, 46, 'Number seven signed for his between the ninth floor and the tenth. He is mending that lift. He would not let the robot help.', 6);
          { const y = land(-1072, -962); shoot([-1040, y + 20, -900], [-1072, y + 5, -962], 46, [-1046, y + 17, -910]); } await m.panel(51, 2.5, 47.5, 46, 'Number nine said the tea was weak, the pen was weak, and that his hand was perfectly all right, he had something in his EYE.', 6, { cy: 1 });
          { const y = land(-915, -1140); shoot([-868, y + 14, -1080], [-915, y + 5, -1140], 44, [-874, y + 12, -1088]); } await m.panel(1.5, 50.5, 97, 47, 'Number five signed on the back of a bell. Thirty years late, and from one end of the coast to the other, people opened a letter and found out that they had a house.', 8);
        });
        const [bx, bz] = [UD[0] - 2, UD[1] + 12]; onBike(m, bx, bz, PI / 2); G.bike.noEnter = 0; const done = m.st.done ||= {}; let n = 30 + Object.keys(done).length + (Object.keys(done).length > 1) + (Object.keys(done).length > 2); count(m, n);
        const TM = m.timer(230 + m.fails * 60, 'Before the shops shut'); m.goal('Four letters in Harbour Town. Any order you like'); m.chat([[2, 0], ['rosy', 'Four of them are yours. Market, spice shop, Chowk, Clock. Do not stop to EAT.', {}]]);
        const cast = {
          girls: () => [['w3', -1.1, 0, .2, '#e0218a', 'Stella'], ['w5', 0, .4, 0, '#f2c14e', 'Rita'], ['w1', 1.1, 0, -.2, '#14a39a', 'Maggie']],
          master: () => [['m4', 0, 0, 0, '#c9b79c', 'The Schoolmaster']], spice: () => [['w6', 0, 0, 0, '#c8322b', 'Fatima']], cat: () => [['w4', 0, 0, 0, '#ffd23f', 'Mrs. Nair']],
        };
        for (const q of T) { const n0 = nearest(q.x, q.z, e => e.type !== 'lane'); q.yaw ??= Math.atan2(n0.x - q.x, n0.z - q.z); const s = sin(q.yaw), c = cos(q.yaw); q.a = cast[q.id]().map(([id, r, u, y, t, nm], i) => { const a = m.actor(id, q.x + c * r + s * u, q.z - s * r + c * u, q.yaw + y, { tint: { 2: t } }); a.brain = null; a.nm = nm; a.want = q.yaw + y; a.play(['hips', 'talk1', 'folded'][i]); if (id === 'm4') wear(a.man, 'specs'); return a; }); q.p = [q.x + s * 1.9, q.z + c * 1.9]; if (q.id === 'cat') bagMesh(m, b => { b.at(q.x - s * .5, Y0, q.z - c * .5, q.yaw); b.box(0, .42, 0, 1.7, .07, .5, 0x8a5a34, { id: 2450 }); b.box(0, .6, -.22, 1.7, .4, .06, 0x8a5a34, { id: 2451 }); for (const e of [-1, 1]) b.box(e * .7, 0, 0, .08, .42, .42, 0x23232b, { id: 2452 }); }); if (!done[q.id]) m.mark('t-' + q.id, q.x, q.z, { icon: '✉' }); }
        const by = (q, i, x) => ({ actor: q.a[i], name: q.a[i].nm, ...x }), SC = {
          girls: async q => {
            const s = sin(q.yaw), c = cos(q.yaw), at = (r, y, u) => [q.x + c * r + s * u, y, q.z - s * r + c * u]; P().put(q.x - c * 2.1 + s * 1.3, q.z + s * 2.1 + c * 1.3, q.yaw + PI - .9); const all = k => shoot(at(2.6 - k, 2.8, 3.2), at(-.5, 2.35, .2), 46, at(2.1 - k, 2.7, 2.7), at(-.4, 2.4, .2), 42, 8); all(0);
            await m.lines([
              ['w5', 'Is it a BILL?', by(q, 1, { mood: 'angry' })], ['vetri', 'It is from your father.', { mood: 'calm' }],
              [() => cine.near(q.a[0], 10, 1.3, 1.5, { fov: 31 })], ['w3', 'Appa has been gone for eleven YEARS.', by(q, 0, { mood: 'shock' })],
              [() => cine.near(P(), -10, 1.3, 1.62, { fov: 31 })], ['vetri', 'He posted it in 1996. I am sorry. It was held up.', { mood: 'calm' }],
              [() => { all(1.2); q.a.forEach(a => a.play('look')); }], ['w1', '“To my three girls. This is so that nobody can ever tell you it was not yours. I cannot spell Fernando. Kayal did that bit.”', by(q, 2, { mood: 'sad' })],
              ['w5', '…He had TERRIBLE handwriting.', by(q, 1, { mood: 'sad' })], ['w3', 'He had BEAUTIFUL handwriting! Give me that pen!', by(q, 0, { mood: 'sad' })], ['w1', 'I am the ELDEST! Give ME that pen!', by(q, 2, { mood: 'angry' })],
            ]);
          },
          master: async q => {
            cine.two(P(), q.a[0], { d: 3 });
            await m.lines([
              ['m4', 'You are thirty years and twenty-nine days late.', by(q, 0, { mood: 'calm' })], ['vetri', 'Sorry, sir.', { mood: 'worry' }],
              [() => cine.near(q.a[0], 10, 1.25, 1.62, { fov: 30 })], ['m4', 'I posted this at 9:53, in INK. I have been at this window at 9:53 every morning since.', by(q, 0, { mood: 'calm' })],
              ['m4', 'I told my whole class: the post always comes. They laughed. I gave them all detention. …I shall have to write to eighty-six people.', by(q, 0, { mood: 'happy' })],
              [() => cine.near(P(), -10, 1.25, 1.62, { fov: 30 })], ['vetri', 'Sign here, sir. And the time.', { mood: 'happy' }], ['m4', 'The TIME! …Kayal’s boy. You must be. She always asked for the time.', by(q, 0, { mood: 'sad' })],
            ]);
          },
          spice: async q => {
            cine.near(q.a[0], 10, 1.3, 1.55, { fov: 31 });
            await m.lines([
              ['w6', 'A letter from ME? What did I want?', by(q, 0, { mood: 'shock' })], ['vetri', 'Your house, madam. ATCHOO.', { mood: 'worry' }],
              ['w6', '“One house, that smells of cloves.” Yes. And there is something on the back. In my mother’s hand. It is… it is the FISH CURRY.', by(q, 0, { mood: 'shock' })],
              [() => cine.two(P(), q.a[0], { d: 3 })], ['w6', 'TAMARIND! I have been using LIME! For THIRTY YEARS I have been using LIME!', by(q, 0, { mood: 'angry', kind: 'shout' })],
              ['vetri', 'Rosy Aunty has always said that something was wrong with it.', { mood: 'sly' }], ['w6', 'She told me EVERY WEEK! …Do not tell her that it came by registered post.', by(q, 0, { mood: 'worry' })],
            ]);
          },
          cat: async q => {
            cine.two(P(), q.a[0], { d: 3 });
            await m.lines([
              ['vetri', 'Number thirty-six. It is addressed to the cat.', { mood: 'sly' }], [() => cine.near(q.a[0], 10, 1.3, 1.5, { fov: 31 })],
              ['w4', 'He passed on in 2004. He was very rude about it. He left me everything.', by(q, 0, { mood: 'calm' })],
              ['w4', 'I was nine. She came to the door and she knelt down, in her good sari. “One for your mother, then. And one for the cat?”', by(q, 0, { mood: 'happy' })],
              ['w4', 'Nobody else ever asked him.', by(q, 0, { mood: 'sad' })], [() => cine.near(P(), -10, 1.2, 1.62, { fov: 29 })], ['vetri', '…The post lady.', { mood: 'sad' }],
              [() => cine.near(q.a[0], -8, 1.15, 1.5, { fov: 28 })], ['w4', 'You stand just like her. On one leg, as if the other one had somewhere to BE.', by(q, 0, { mood: 'happy' })],
            ]);
          },
        };
        for (; T.some(q => !done[q.id]);) {
          const left = T.filter(q => !done[q.id]); let q = null, gt = 0; await m.until(dt => { const p = P(); gt -= dt; if (gt < 0) { gt = 1.2; const v = left.reduce((a, b) => hyp(a.x - p.x, a.z - p.z) < hyp(b.x - p.x, b.z - p.z) ? a : b); setGps({ x: v.x, z: v.z }); } q = left.find(v => hyp(p.x - v.p[0], p.z - v.p[1]) < 2.6); hud.extra = q && !p.car ? ['x', 'Deliver the letter'] : null; return q && !p.car && I.act; }); I.act = false; hud.extra = null; TM.on = false; m.unmark('t-' + q.id); P().put(q.p[0], q.p[1], q.yaw + PI); q.a.forEach(a => a.face?.(P(), true)); if (hyp(G.bike.x - q.x, G.bike.z - q.z) < 5) { const n0 = nearest(q.x, q.z, e => e.type !== 'lane'); bikeAt(n0.x + n0.dx * 7, n0.z + n0.dz * 7, Math.atan2(n0.dx, n0.dz)); }
          await m.scene(async () => { await SC[q.id](q); S.stamp(); emit('buzz', 120); }); done[q.id] = 1; n = 31 + Object.keys(done).length - 1 + (Object.keys(done).length > 2) + (Object.keys(done).length > 3); count(m, n); word('SIGNED!', q.x, 4, q.z, '#ffd23f', 1.4); q.a.forEach(a => a.play(pick(['happy', 'talk1']))); const k = T.filter(v => !done[v.id]).length; if (k) { m.goal(`${k} more in Harbour Town`); TM.on = true; }
          if (k === 2) count(m, ++n), m.chat([[1, 0], ['zoya', 'Dr. Paul has signed! He signed it on a PATIENT! It is quite legal, the patient was the witness!', {}]]); if (k === 1) count(m, ++n), m.chat([[1, 0], ['leela', 'This is Leela. I am standing at a DOOR. With a PERSON in it. She has given me a biscuit. Ding.', { kind: 'phone' }]]);
        }
        TM.stop(); m.goal(''); S.win(); await m.sleep(.6);
        await m.phone('kamala', [['kamala', 'I have a list, and a RED pencil. Thirty-six out of forty-one. In ONE HOUR. I have never enjoyed a list so much.', { mood: 'happy' }], ['vetri', 'And the other five?', { mood: 'worry' }], ['kamala', 'You have them in your bag. Two brothers, one bride, one lamp, and a lady who does not know who she is.', { mood: 'worry' }], ['kamala', 'Six hours, Vetri.', { mood: 'calm' }]]);
        m.noMeter('signed');
      },
    },
  ],
  then() { message('raman', 'The Pereiras are on the canal, kanna. One on each side. Take a loud voice. Take TWO.'); },
});

// ===================================================================== 4. NOT SPEAKING
const CX = -351.4, CZ = 140, EE = CX + 9.5, EW = CX - 9.5, LEN = 9.35;
const QUARREL = [
  { a: 'He threw my best kite into the SEA.', b: 'I let his kite go. It was pulling him off the rocks, and he would not let go of it.' },
  { a: 'He ate my dinner. On my BIRTHDAY.', b: 'The fish smelled wrong. So I ate it first, to see. I was ill for a week.' },
  { a: 'He was not at my WEDDING.', b: 'I was there. I stood behind the well. I did not have a good enough shirt.' },
  { a: 'He drew a LINE through our mother’s house.', b: 'I drew it crooked. So that he would get the half with the window.' },
  { a: 'He took the BIG boat, and gave me the small one.', b: 'The big one leaked. He never learned to swim.' },
  { a: 'Thirty years, and not one WORD from him.', b: 'Every night I say good night to that wall. The wall has never once answered.' },
];
// two halves of one footbridge. Each of them has kept his own half oiled
export function halves(m) {
  const mk = e => { const g = bagMesh(m, b => { for (let i = 0; i < 17; i++) b.box(e * (.28 + i * .55), 0, 0, .5, .09, 1.7, i % 3 ? 0xa9744a : 0x966540, { id: 2460 + i % 3 }); for (const s of [-1, 1]) { b.box(e * LEN / 2, -.1, s * .72, LEN, .12, .14, 0x5b3a29, { id: 2464 }); for (let i = 0; i < 5; i++) b.box(e * (.4 + i * 2.1), .06, s * .82, .1, .9, .1, 0x5b3a29, { id: 2465 }); b.box(e * LEN / 2, .92, s * .82, LEN, .08, .12, e > 0 ? 0x3a86ff : 0xd2342a, { id: 2466 }); } for (let i = 0; i < 5; i++) b.poly([[e * LEN, -.05, -.8 + i * .34], [e * LEN, -.05, -.46 + i * .34], [e * (LEN + (i % 2 ? .22 : .08)), -.02, -.63 + i * .34]], 0xc98e5a, { id: 2467 }); }); return g; };
  const E = mk(-1), W = mk(1); E.position.set(EE, Y0 + .1, CZ); W.position.set(EW, Y0 + .1, CZ); let k = 0, to = 0; const set = () => { E.rotation.z = -(1 - k) * 1.32; W.rotation.z = (1 - k) * 1.32; }; set(); m.tick(dt => { if (k < to) { k = Math.min(to, k + dt * .55); if (k === to && to === 1) { S.hit(4); G.cam.add(.5); } } set(); });
  return { set: v => { to = v; }, snap: v => { k = to = v; set(); if (v === 1) solid(m, CX, CZ, 9.6, .8, 0, Y0 - .5, Y0 + .16); } };
}
export const banks = m => {
  bagMesh(m, b => { for (const [x, e, c] of [[EE + 2.3, 1, 0xd2342a], [EW - 2.3, -1, 0x3a86ff]]) { b.at(x, Y0, CZ + 2, 0); b.box(0, .4, 0, .5, .06, .5, c, { id: 2470 }); b.box(e * .23, .4, 0, .06, .55, .5, c, { id: 2470 }); for (const i of [-1, 1]) for (const j of [-1, 1]) b.box(i * .2, 0, j * .2, .05, .4, .05, 0x5b3a29, { id: 2471 }); b.box(e * .2, 0, 1.1, .6, .5, .5, 0x8a5a34, { id: 2472 }); b.lathe(e * .2, .5, 1.1, [[.09, 0], [.12, .04], [.1, .28], [.04, .34], [0, .36]], 9, 0xffd9a0, { id: 2473, k: 2 }); } });
  const a = grey(m.actor('m5', EE + 1.7, CZ + 1, -PI / 2, { tint: { 2: '#d2342a' } }), 5), b = grey(m.actor('m2', EW - 1.7, CZ + 1, PI / 2, { tint: { 2: '#3a86ff' } }), 5.6); for (const q of [a, b]) q.brain = null; a.want = -PI / 2; b.want = PI / 2; a.nm = 'The elder Pereira'; b.nm = 'The younger Pereira'; return [a, b];
};
mission({
  id: 'e4', main: 1, scoped: 1, title: 'Not Speaking', sub: 'Numbers seventeen and eighteen', pay: 2600, rep: 160, music: 'comic', endText: 'THIRTY-EIGHT!', load: ['m5', 'm2', 'kamala'],
  giver: () => ({ x: EE + 5, z: CZ + 1, name: 'The Pereiras’ side of the canal', icon: '✉' }),
  stages: [
    {
      at: () => ({ x: EE + 4, z: CZ, yaw: -PI / 2, hour: 17.8, rain: 0 }), quiet: 1, run: async m => {
        await fade(1, .25); today(m, 17.8, .25); m.noBike = 1; if (P().car) P().leave(true); bikeAt(EE + 7.4, CZ - 5, .3); const [a, b] = banks(m), H = halves(m); H.snap(0); a.play('folded'); b.play('folded'); P().put(EE + 2.2, CZ - 1, -PI / 2 + .3); fade(0, .5); const A = x => ({ actor: a, name: a.nm, ...x }), B = x => ({ actor: b, name: b.nm, kind: 'shout', ...x });
        const wide = () => shoot([EE + 5.4, 3.3, CZ + 4.6], [CX - 1, 1.9, CZ + .4], 50, [EE + 4.8, 3.2, CZ + 4.4], [CX - 1.6, 1.95, CZ + .6], 46, 8);
        await m.scene(async () => {
          shoot([CX + 3, 5.4, CZ + 15], [CX, 2.2, CZ], 58, [CX + 1, 4.4, CZ + 13], [CX, 2.2, CZ], 54, 4); await m.sleep(1.6); wide();
          await m.lines([
            ['m5', 'Tell my brother that I am not speaking to him.', A({ mood: 'angry' })],
            ['m2', 'Tell HIM that he just DID!', B({ mood: 'angry' })],
            [() => cine.near(P(), -10, 1.3, 1.62, { fov: 31 })],
            ['vetri', 'Number seventeen, and number eighteen. One each. Registered. You only have to sign.', { mood: 'calm' }],
            [() => cine.near(a, 12, 1.25, 1.62, { fov: 30 })],
            ['m5', 'I sign NOTHING without a witness. And there is only one honest man on this whole canal.', A({ mood: 'calm' })],
            ['vetri', 'Good. Who?', { mood: 'happy' }],
            ['m5', 'My BROTHER.', A({ mood: 'angry' })],
            [() => cine.near(P(), 10, 1.2, 1.62, { fov: 29 })],
            ['vetri', '…Then could you ask him?', { mood: 'worry' }],
            ['m5', 'I am not SPEAKING to him!', A({ mood: 'angry' })],
            [() => shoot([EW + .6, 2.7, CZ + 3], [EW - 1.8, 2.5, CZ + 1], 34)],
            ['m2', 'He is quite RIGHT! He is the only man I would trust with a PEN! The DONKEY!', B({ mood: 'angry' })],
            [wide],
            ['vetri', 'What did he DO to you?', { mood: 'shock' }],
            ['m5', 'Have you got an HOUR? I have a LIST.', A({ mood: 'angry' })],
            ['m2', 'He has a list? *I* have a list!', B({ mood: 'angry' })],
          ]);
        });
        m.goal('Two lists of complaints. Find the same day in both of them'); toast('Choose one on the left, then the one on the right that is the same story', '', 6);
        const back = [['m5', 'I thought that I was FLYING it.', a], ['m5', 'You ate it to see if it was BAD?', a], ['m2', 'It had a hole in it. The shirt. …It was a very nice wedding.', b], ['m5', '…I always thought he could not draw a straight LINE.', a], ['m5', 'I can swim! I can nearly swim.', a], ['m5', 'That was YOU? I thought that it was the PIPES.', a]], no = ['That was a DIFFERENT Tuesday!', 'You are mixing up his lies with MY lies!', 'No, no. That was the year of the GOAT.'];
        let w = 0; play('comic'); await pairs(m, QUARREL, [3, 0, 5, 1, 4, 2], { on: i => { const [id, t, q] = back[i]; m.chat([[.2, 0], [id, t, { actor: q, name: q.nm, kind: '', mood: 'sad' }]]); }, wrong: () => { const q = w % 2 ? b : a; m.chat([[.05, 0], [q.id, no[w++ % 3], { actor: q, name: q.nm, kind: '' }]]); } });
        m.goal('');
        await m.scene(async () => {
          play('tender'); a.play('look'); b.play('look'); wide(); await m.sleep(1.6); cine.near(a, 10, 1.15, 1.62, { fov: 28 });
          await m.lines([
            ['m5', 'Tell my brother…', A({ mood: 'sad' })],
            [() => cine.near(P(), -10, 1.25, 1.62, { fov: 30 })],
            ['vetri', 'No, sir. He is over THERE. He has excellent hearing. He has been not listening to you for thirty years.', { mood: 'sly' }],
            [() => cine.near(a, -10, 1.15, 1.62, { fov: 28 })],
            ['m5', '…There was a bridge here. We sawed it in half in 1997. So that nobody could say that it was HIS.', A({ mood: 'sad' })],
            [() => shoot([EW + .8, 2.7, CZ + 3.4], [EW - 1.4, 2.6, CZ + .8], 38)],
            ['m2', 'I oil mine on Sundays! The hinges! …In CASE!', B({ mood: 'sad' })],
            [() => cine.near(a, 8, 1.05, 1.62, { fov: 27 })],
            ['m5', 'I oil mine on SATURDAYS.', A({ mood: 'sad' })],
          ]);
        });
        await fade(1, .2); a.x = EE + 1.1; a.z = CZ + .2; b.x = EW - 1.1; b.z = CZ + .2; a.play('crouch'); b.play('crouch'); P().put(EE + 3.2, CZ - 2.2, -PI / 2); shoot([CX + 1, 6, CZ + 14.5], [CX, 3.4, CZ], 56, [CX, 5.4, CZ + 13.5], [CX, 2.6, CZ], 52, 20); fade(0, .4); play('chase');
        m.goal('They will not count together. Shout NOW when both needles are in the green'); const bk = ['He pushed EARLY!', 'I pushed on TWO! He pushed on two and a HALF!', 'He has always been LATE! He was born late!'];
        await heave(m, { on: i => { H.set([0, .34, .68, 1][i]); word('HEAVE!', CX, 4 + i, CZ, '#ffd23f', 1.4); if (i === 2) m.chat([[.2, 0], ['m2', 'It is going! He is PUSHING! He is still very strong! For a DONKEY!', { actor: b, name: b.nm, kind: '' }]]); }, miss: (n, who) => { const q = who ? a : b; m.chat([[.05, 0], [q.id, bk[(n - 1) % 3], { actor: q, name: q.nm, kind: '' }]]); } });
        await m.sleep(.6); word('THAK!', CX, 3, CZ, '#ffffff', 1.6); await m.sleep(.9); await fade(1, .3);
      },
    },
    {
      at: () => ({ x: EE + 2, z: CZ, yaw: -PI / 2, hour: 18.05 }), quiet: 1, music: 'tender', run: async m => {
        await fade(1, .1); today(m, 18.05, .2); m.noBike = 1; for (const q of [...m.actors]) m.drop(q); const [a, b] = banks(m), H = halves(m); H.snap(1); const y = Y0 + .16; for (const q of [a, b]) { q.free = 1; q.fy = q.y = y; } a.x = CX + 4.6; a.z = CZ; b.x = CX - 4.6; b.z = CZ; a.yaw = a.want = -PI / 2; b.yaw = b.want = PI / 2; P().put(CX + 6.4, CZ + .2, -PI / 2, y); const A = x => ({ actor: a, name: a.nm, ...x }), B = x => ({ actor: b, name: b.nm, ...x }); fade(0, .5);
        const near = k => shoot([CX + (k ? -.4 : .4), y + 1.9, CZ + 4.2], [CX, y + 1.35, CZ], 42, [CX, y + 1.75, CZ + 3.4], [CX, y + 1.38, CZ], 38, 9);
        await m.scene(async () => {
          let g = 1; const u = m.tick(dt => { if (!g) return; for (const [q, t] of [[a, CX + .62], [b, CX - .62]]) { const d = t - q.x; q.sp = Math.abs(d) > .05 ? 1 : 0; q.x += Math.sign(d) * Math.min(Math.abs(d), dt * 1); } }); a.play(null); b.play(null); shoot([CX - 1, 3.6, CZ + 11], [CX, 2.4, CZ], 48, [CX, 3.2, CZ + 8], [CX, 2.5, CZ], 42, 6); await m.until(() => Math.abs(a.x - b.x) < 1.35); g = 0; a.sp = b.sp = 0; u(); a.play('stand'); b.play('stand'); await m.sleep(1); near(0);
          await m.lines([
            ['m5', '…You have got old.', A({ mood: 'sad' })],
            ['m2', 'You STARTED it.', B({ mood: 'sad' })],
            [() => { P().put(CX + 1.9, CZ - .3, -PI / 2, y); near(1); }],
            ['vetri', 'Sign here, please. And sign there, for each other.', { mood: 'calm' }],
            [() => { a.play('give'); b.play('give'); S.stamp(); emit('buzz', 90); }],
          ]);
          await m.sleep(.7); S.stamp(); await m.sleep(.5); near(0);
          await m.lines([
            ['m5', 'Go on, then. You open yours. You always open yours first.', A({ mood: 'calm' })],
            [() => cine.near(b, 10, 1.15, 1.62, { fov: 28 })],
            ['m2', '“My half of the house. I leave it to my brother. He needs the window. He gets SAD in the dark.”', B({ mood: 'sad' })],
            [() => cine.near(a, -10, 1.15, 1.62, { fov: 28 })],
            ['m5', '…Give me mine.', A({ mood: 'shock' })],
            ['m5', '“To my brother. My half. All of it. Do not TELL him.”', A({ mood: 'sad' })],
          ]);
          near(1); await m.sleep(2.4);
          await m.lines([
            ['vetri', '(“One letter each,” she told them. “And neither of you ever has to know what the other one wrote.”)', { mood: 'sad' }],
            [() => near(0)],
            ['m2', 'So for thirty years… I was guarding YOUR half?', B({ mood: 'sad' })],
            ['m5', 'And I was guarding yours.', A({ mood: 'sad' })],
            ['m2', '…Then you owe me RENT.', B({ mood: 'sly' })],
            [() => { a.play('angry1'); b.play('angry2'); }],
            ['m5', 'RENT? For a house with a TREE in it? You owe ME for the OIL!', A({ mood: 'angry' })],
            [() => cine.near(P(), 10, 1.2, 1.62, { fov: 29 })],
            ['vetri', 'Excuse me. Are the two of you SPEAKING to each other?', { mood: 'happy' }],
            [() => { near(1); a.play('dance1'); b.play('dance2'); }],
            ['m5', 'NO!', A({ mood: 'happy' })], ['m2', 'CERTAINLY NOT!', B({ mood: 'happy' })],
          ]); await m.sleep(1.4);
        });
        count(m, 38); S.win(); word('SIGNED! SIGNED!', undefined, 0, 0, '#ffd23f', 1.8); await m.sleep(1.6);
        await m.phone('muthu', [['muthu', 'BOY! It is a WEDDING train! It is painted, it has got a BAND on it, and it leaves at 8:15! And I do not STOP for letters!', { mood: 'angry' }], ['vetri', 'Muthu Sir. Four minutes. Please.', { mood: 'worry' }], ['muthu', 'I was ON TIME last month! It was in the NEWSPAPER! I am not stopping for ANYBODY!', { mood: 'happy' }], ['vetri', '…Do you mind if somebody gets ON, sir? While you are not stopping?', { mood: 'sly' }]]); m.noMeter('signed'); await fade(1, .3); P().put(EE + 4, CZ, PI / 2); fade(0, .3);
      },
    },
  ],
  then() { const [x, z, y] = PEAK(); fade(1, .01); P().put(x - 5, z - 1.5, .9, y); const n = nearest(x, z, e => e.type !== 'lane'); bikeAt(n.x, n.z, Math.atan2(n.dx, n.dz)); G.cam.snap(.9); setTimeout(() => fade(0, .8), 500); toast('Zoya drove you up to the Peak Temple. She did not use the brake', 'gold', 6); message('muthu', 'I shall pass over the viaduct at 8:31. Not 8:30. Not 8:32. If a person should FALL on my roof at 8:31, that is WEATHER.'); },
});

// ===================================================================== 5. THE 8:15
const PEAK = () => { const x = -904.6, z = -1139; return [x, z, ground(x, z, land(x, z) + 6, .5)]; };
// painted, garlanded, and lit like a birthday cake
function dressTrain(m) {
  const mk = (c, k) => { const g = bagMesh(m, b => { const L = c.L / 2, w = k ? 1.12 : .98, y = c.top + (k ? .04 : -.1), C = [0xffd23f, 0xe0218a, 0x14a39a, 0xf6f3ec]; for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) { const z = -L + .2 + i * (c.L - .4) / 8; b.egg(s * w, y - .12 - sin(i / 8 * PI * 4) ** 2 * .1, z, .07, .08, .07, C[i % 4], { n: 7, m: 5, id: 2480 + i % 4, k: 2 }); } for (let i = 0; i < 12; i++) { const z = -L + .1 + i * (c.L - .2) / 11; b.egg(s * (w + .02), y - .42 - Math.abs(sin(i * .9)) * .16, z, .1, .1, .1, i % 2 ? 0xf7a516 : 0xffd23f, { n: 6, m: 4, id: 2485 }); } } if (!k) { for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; b.egg(sin(a) * .52, 1.5 + cos(a) * .52, L + .12, .13, .13, .1, i % 2 ? 0xf7a516 : 0xe0218a, { n: 6, m: 4, id: 2486 }); } } }); return g; };
  const G4 = toy.cars.map((c, i) => [c, mk(c, i)]); const put = () => { for (const [c, g] of G4) { g.position.copy(c.m.position); g.rotation.copy(c.m.rotation); } }; put(); m.tick(put); G.fxq.push(fx => { for (const [c] of G4) for (const s of [-1, 1]) fx.quad(c.x + cos(c.yaw) * s * 1.15, c.y + c.top - .1, c.z - sin(c.yaw) * s * 1.15, 3.4, 1.5, 0, [1, .72, .32], .4); });
}
// the train goes at the speed that the story needs
const wedTrain = (m, s, v) => { const T = { v, s0: s }; toy.auto = false; toy.flip = false; toy.dir = 1; toy.s = s; toy.v = v; toy.drive = dt => { toy.v = T.f ? T.f() : T.v; toy.s = Math.min(rail.len - 18, toy.s + toy.v * dt); }; m.un.push(() => { toy.auto = true; toy.drive = null; toy.wait = 14; toy.i = 2; toy.dir = -1; }); dressTrain(m); return T; };
const roofPt = (c, r, f) => { const x = c.x + cos(c.yaw) * r + sin(c.yaw) * f, z = c.z - sin(c.yaw) * r + cos(c.yaw) * f; return [x, c.y + c.top + (c.sl || 0) * f, z]; };
const ride5 = (m, a, c, r, f, y) => { a.brain = null; a.free = 1; a.ghost = 1; a.rf = [r, f, y]; m.tick(() => { const [x, h, z] = roofPt(c, a.rf[0], a.rf[1]); a.x = x; a.z = z; a.y = a.fy = h; a.yaw = a.want = c.yaw + a.rf[2]; }); return a; };
const PARTY = [['w3', -.42, .5, PI - .5, 'talk1', '#c8322b', 'The bride'], ['m1', .42, .7, PI + .4, 'happy', '#f6f3ec', 'The groom'], ['w5', .62, -1, -1.2, 'folded', '#2f9e5b', 'The groom’s mother'], ['m2', -.6, 2.3, PI, 'talk2', '#d2342a', ''], ['m5', .5, 2.6, PI, 'dance1', '#d2342a', ''], ['m6', -.7, -1.3, .9, 'phoneSee', '#23232b', 'The photographer']];
mission({
  id: 'e5', main: 1, scoped: 1, title: 'The 8:15', sub: 'Number twenty-three does not stop for letters', pay: 2900, rep: 164, music: 'drive', endText: 'THIRTY-NINE!', load: ['then', 'muthu', 'w3', 'm1', 'w5', 'm2', 'm5', 'm6', 'kamala'],
  giver: () => { const [x, z, y] = PEAK(); return { x, z, y, name: 'The Peak Temple', icon: '✉' }; },
  stages: [
    {
      at: () => { const [x, z, y] = PEAK(); return { x, z, y, yaw: .9, hour: 20.45, rain: 0 }; }, quiet: 1, run: async m => {
        await fade(1, .25); today(m, 20.45, .1); m.noBike = 1; if (P().car) P().leave(true); const [x, z, y] = PEAK(), yw = Math.atan2(-760 - x, -950 - z), s = sin(yw), c = cos(yw), t = m.actor('then', x - s * 1.6 + c * 1.5, z - c * 1.6 - s * 1.5, yw, { y }); t.brain = null; wedTrain(m, 30, 2.4); P().put(x - s * .4, z - c * .4, yw, y); fade(0, .5);
        await m.scene(async () => {
          shoot([x - s * 6.6 - c * 1.4, y + 3.8, z - c * 6.6 + s * 1.4], [x + s * 7, y - .2, z + c * 7], 52, [x - s * 5 - c * 1.6, y + 3.2, z - c * 5 + s * 1.6], [x + s * 7, y - .2, z + c * 7], 47, 9); const b = t;
          await m.lines([
            ['then', 'I have done the sum. Twice. She will be on the viaduct at 8:31. You will be on the viaduct at 8:31. The difference is that she is on RAILS.', { actor: b, mood: 'worry' }],
            [() => { const q = toy.cars[2]; shoot([q.x - 26, q.y + 13, q.z + 22], [q.x, q.y + 2, q.z], 40, [q.x - 20, q.y + 9, q.z + 18], [q.x, q.y + 2, q.z], 34, 6); }],
            ['vetri', 'It has got LIGHTS on it. It looks like a birthday cake.', { mood: 'happy' }],
            [() => cine.near(b, 12, 1.3, 1.55, { fov: 31 })],
            ['then', 'It is a birthday cake that weighs forty tonnes. Come at it from BEHIND. Not from in front. In front there is a chimney.', { actor: b, mood: 'worry' }],
            [() => cine.near(P(), -12, 1.3, 1.62, { fov: 31 })],
            ['vetri', 'Muthu Sir says that if I fall on his roof, it is weather.', { mood: 'sly' }],
            ['then', 'I shall put it in the REPORT.', { actor: b, mood: 'sly' }],
          ]);
        });
        toy.s = 16; const T = { }; toy.drive = dt => { toy.v = T.f(); toy.s = Math.min(rail.len - 18, toy.s + toy.v * dt); }; T.f = () => 7; await fade(1, .2); P().put(x + s * 1.5, z + c * 1.5, yw, y); P().y = y + 3; P().kiteOk = true; P().startGlide({ yaw: yw, v: 13 }); P().stay = true; m.un.push(() => { P().stay = false; }); play('chase'); setTimeout(() => fade(0, .25), 40); toast('Up and down: climb and dive. Left and right: turn', '', 5);
        const R = [[.24, 128], [.46, 117], [.68, 106], [.9, 97]].map(([k, h], i) => ({ x: lerp(x, -752, k), z: lerp(z, -962, k), y: h, r: 9, up: 4 })); m.chat([[1, 0], ['muthu', 'I can SEE you, boy! I can see a big red WEATHER!', {}]]);
        await rings(m, R, { land: 1, why: 'You came down in the tea', goal: (i, n) => `Down to the viaduct. ${i + 1} of ${n}` });
        // now for the last coach
        const C = toy.cars[3]; let t0 = 0, near = 0; const gap = () => { const p = P(), dx = p.x - C.x, dz = p.z - C.z; return { f: dx * sin(C.yaw) + dz * cos(C.yaw), r: dx * cos(C.yaw) - dz * sin(C.yaw), u: p.y - (C.y + C.top) }; };
        T.f = () => { const g = gap(); return clamp(7.6 - Math.max(0, -g.f - 30) * .16, 2.2, 7.6); }; m.goal('Land on the last coach! Come down over it from behind'); m.chat([[.2, 0], ['muthu', 'I am NOT slowing down! I am only going… a little less FAST!', {}]]);
        const F = fx => { const [a, h, b] = roofPt(C, 0, 0), k = 1 + sin(G.time * 5) * .06; fx.quad(a, h + 2.6, b, 7 * k, 7 * k, 3, [.4, 1, .55], .95); fx.quad(a, h + .15, b, 4.6, 4.6, 3, [.4, 1, .55], .8, { flat: 0 }); }; G.fxq.push(F);
        await m.until(dt => {
          t0 += dt; const p = P(), g = gap(), [a, h, b] = roofPt(C, 0, 0); markers.set('ring', { x: a, z: b, y: h + 1.4, big: 1, color: '#3ddc84', icon: '✉' });
          if (p.mode === 'glide') {
            const D = Math.hypot(g.f, g.r); // the last few metres are kind to you
            if (D < 26 && g.u > -1 && g.u < 22) { near = Math.min(1, near + dt * 1.4); const k = near * clamp((28 - D) / 16), q = p.gl; p.yaw += wrap(C.yaw + clamp(-g.r * .07, -.5, .5) * Math.sign(1) - p.yaw) * (1 - Math.exp(-3.4 * k * dt)); q.v = damp(q.v, Math.max(3, toy.v + clamp(-g.f * .55, -5, 6)), 3.2 * k, dt); q.vy = damp(q.vy, D < 7 ? -clamp(g.u * .8, 1.3, 5) : -clamp(g.u - 3, -3, 5) * .7, 3 * k, dt); const pull = 1 - Math.exp(-2.6 * k * dt); p.x -= cos(C.yaw) * g.r * pull; p.z += sin(C.yaw) * g.r * pull; } else { near = Math.max(0, near - dt); if (p.y < C.y + C.top + 7) p.lift = 4; else p.lift = 1; }
            if (toy.s > 335) m.fail('The train got away into the station'); if (D > 170) m.fail('The train is behind you'); return false;
          }
          if (Math.abs(g.r) < 1.6 && Math.abs(g.f) < 22 && Math.abs(g.u) < 1.2) return true; if (t0 > .8 && p.mode !== 'tumble') m.fail('That was not a train'); return false;
        });
        P().lift = 0; P().stay = false; markers.delete('ring'); { const k = G.fxq.indexOf(F); if (k >= 0) G.fxq.splice(k, 1); } S.win(); G.cam.add(.5); word('THAK!', P().x, P().y + 2.4, P().z, '#ffd23f', 1.8); m.goal(''); m.chat([[.1, 0], ['muthu', 'WHAT was that? …It has started to RAIN COURIERS!', {}]]); await m.sleep(1.5); await fade(1, .2);
      },
    },
    {
      at: () => ({ x: -905, z: -826, yaw: -PI / 2, hour: 20.55, rain: 0 }), quiet: 1, music: 'comic', run: async m => {
        await fade(1, .1); today(m, 20.55, .1); m.noBike = 1; for (const a of [...m.actors]) m.drop(a); const T = wedTrain(m, 300, 5.4), C3 = toy.cars[3], C1 = toy.cars[1]; T.f = () => clamp((985 - toy.s) * .03, .25, 5.4); await m.sleep(.06);
        const A = PARTY.map(([id, r, f, y, act, t, nm], i) => { const a = m.actor(id, C1.x, C1.z, 0, { tint: { 2: t }, y: C1.y + 3 }); if (nm) a.nm = nm; ride5(m, a, C1, r, f, y); a.play(act, { fade: .01, at: rr(0, 2) }); if (i === 3 || i === 4) { wear(a.man, 'band'); if (i === 3) wear(a.man, 'trumpet'); } return a; }); { const [x, y, z] = roofPt(C3, 0, -1.6); P().put(x, z, C3.yaw, y + .02); G.cam.snap(C3.yaw); }
        // three garlands across the line, hung by somebody who is not tall
        const AR = [348, 382, 418].map(s => { const q = rail.at(s), yaw = Math.atan2(q.dx, q.dz), h = q.y + 2.8; bagMesh(m, b => { b.at(q.x, h, q.z, yaw); for (const e of [-1, 1]) b.tube([e * 2.7, -6, 0], [e * 2.7, 2.6, 0], .1, 6, 0x5b3a29, { id: 2490 }); for (const [u, k] of [[2.4, .5], [1.75, .32]]) for (let i = 0; i <= 18; i++) { const x = -2.7 + i * .3, d = (1 - (x / 2.7) ** 2) * k; b.egg(x, u - d, 0, .17, .17, .17, i % 3 ? 0xf7a516 : i % 2 ? 0xe0218a : 0xffffff, { n: 7, m: 5, id: 2491 + i % 3 }); } }); return { s, q, was: null, w: 0 }; }); let hits = 0;
        const px = q => (P().x - q.q.x) * q.q.dx + (P().z - q.q.z) * q.q.dz; m.tick(() => { for (const q of AR) { const d = px(q); if (!q.w && d > -15) { q.w = 1; word('DUCK!', undefined, 0, 0, '#ffd23f', 1.4); S.whistle2?.(); A.forEach(a => a.play('crouch')); } if (q.w === 1 && d > 9) { q.w = 2; A.forEach((a, i) => a.play(PARTY[i][4])); } if (q.was !== null && q.was < 0 && d >= 0 && Math.abs(d) < 3) { if (!P().sneak) { hits++; emit('bump', 5); G.cam.add(.6); S.hit(3); word('PHUTT!', P().x, P().y + 1.8, P().z, '#f7a516', 1.4); toast('A face full of flowers. Crouch with {b}', 'red', 3); const v = P(); v.mode = 'foot'; v.sp = 0; v.vx = v.vz = 0; } else S.ok(); } q.was = d; } hud.duck = AR.some(q => q.w === 1) ? 1 : 0; });
        fade(0, .4); play('drive'); m.goal('Walk forward along the roofs, to the first coach. Duck under the flowers'); toast('Press {b} to crouch', '', 4);
        m.chat([[1, 0], ['muthu', 'You are on my ROOF! The band is on my roof ALREADY! The tuba did not fit through the DOOR!', {}]]);
        await m.until(() => { const p = P(), [x, h, z] = roofPt(C1, 0, -2.6), d = hyp(p.x - x, p.z - z); m.mark('at0', x, z, { y: h + 1.4, icon: '✉', gps: false }); if (p.y < C1.y + 1.4) { m.fail('You fell off the wedding'); return true; } return d < 2.2 && AR.every(q => q.w === 2) || d < 2.2 && toy.s > 440; }); m.unmark('at0'); hud.duck = 0; m.goal('');
        const cam = (p, at, f) => onCar(C1, p, at, f), by = (i, x) => ({ actor: A[i], name: A[i].nm, ...x }); P().stay = true; { const p = P(); m.tick(() => { if (!m.st.stand) return; const [x, h, z] = roofPt(C1, -.1, -1.5); p.x = x; p.z = z; p.y = h; p.yaw = C1.yaw; p.on = null; p.sp = p.vx = p.vz = p.vy = 0; p.air = 0; p.mode = 'foot'; p.sync?.(0); }); } m.st.stand = 1; m.un.push(() => { P().stay = false; m.st.stand = 0; });
        A[5].rf = [-.75, -.4, 1.4]; const wide = () => cam([5.4, 5.4, -4.6], [0, 4.1, .2], 46), bride = () => cam([1.1, 4.75, -1.6], [-.42, 4.42, .5], 32), her = () => cam([-1.6, 4.75, 1.2], [.62, 4.45, -1], 32), him = () => cam([.9, 4.8, .9], [-.1, 4.45, -1.5], 32);
        await m.scene(async () => {
          wide();
          await m.lines([
            ['m6', 'LOVELY! One more! With the train behind you! …Where IS the train?', by(5, { mood: 'happy' })],
            ['m1', 'We are standing ON it.', by(1, { mood: 'calm' })],
            [bride],
            ['w3', 'You! From the BEACH! You told us to run!', by(0, { mood: 'shock' })],
            [him],
            ['vetri', 'Registered post, for K. Das. I was told to look for the ears.', { mood: 'sly' }],
            [bride],
            ['w3', '…My grandfather was K. Das. He died when I was six. He smelled of ROPE.', by(0, { mood: 'sad' })],
            ['w3', '“To whoever has got my ears. One house, on Vilakku. With a SWING. It is not for sitting on. Somebody has to PUSH. Push them HIGH. K. Das.”', by(0, { mood: 'sad' })],
            [wide],
            ['m1', 'Is that… a HOUSE?', by(1, { mood: 'shock' })],
            ['w3', 'By the SEA? With a SWING? Oh, SURESH. We do not have to live with your MOTHER!', by(0, { mood: 'happy' })],
            [her],
            ['w5', 'I am standing HERE.', by(2, { mood: 'angry' })],
          ]);
          await m.sleep(.9);
          await m.lines([
            ['w5', '…How big is this swing?', by(2, { mood: 'calm' })],
            [() => { wide(); A[0].play('give'); S.stamp(); emit('buzz', 120); }],
            ['w3', 'Hold still, trombone. I need your BACK.', by(0, { mood: 'happy' })],
          ]);
          A.forEach((a, i) => a.play(['dance1', 'dance2', 'happy', 'happy', 'dance3', 'phoneSee'][i])); play('comic'); word('SIGNED!', undefined, 0, 0, '#ffd23f', 1.8); await m.sleep(1.8); cam([-9, 6, 9], [0, 2.6, -4], 48); await m.sleep(2.2);
          await m.lines([['muthu', 'I am coming down to North Gate at the pace of a gentleman taking a WALK. It is not a stop! It is a STROLL! Get OFF!', { kind: 'phone', mood: 'angry' }]]);
        });
        m.st.stand = 0; await fade(1, .3); const q = live.st_northgate.side; P().stay = false; P().put(q[0], q[2], 0); m.st.off = 1; await m.sleep(.2); fade(0, .4); count(m, 39);
        await m.phone('kamala', [['kamala', 'Thirty-nine! I have broken my pencil. I am using LIPSTICK.', { mood: 'happy' }], ['vetri', 'Two more. The lamp, and the lady who does not know her name.', { mood: 'calm' }], ['kamala', 'She is at the bus stop, Vetri. She has been at the bus stop since NOON. She says that there is always another one.', { mood: 'worry' }]]); m.noMeter('signed'); void hits;
      },
    },
  ],
  then() { const n = kerb(BUSQ[0] - 6, BUSQ[1] - 26); fade(1, .01); P().put(n.px, n.pz, n.yaw); bikeAt(n.x, n.z, n.yaw + PI / 2); setTimeout(() => fade(0, .8), 500); toast('The number nine brought you back to Old Chowk. The goat did the tickets', 'gold', 6); message('biju', 'Boss, the number nine is running! I have done eleven trips! One lady will not get IN. She says it is the wrong bus. She says that hers goes to the SEA.'); },
});

void rr; void pick; void emit; void place; void clamp; void lerp; void alight; void free; void solid; void mash; void isle; void strike; void sortPost; void wear; void nearest; void word; void narrate; void shout; void hud; void phone; void Y0; void letter; void hyp;
