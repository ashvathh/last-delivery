// Chapter 9, second half: nine ladies, one doctor, fourteen steps and a wall.
import { G, rr, pick, emit } from './state.js';
import { mission, cine, message } from './story.js';
import { toast, word, narrate, fade, shout, hud } from './hud.js';
import { S, play } from './sfx.js';
import { place } from './map.js';
import { bikeAt } from './ch1.js';
import { P, bagMesh, solid, hyp, letter, spot, noMap } from './kit.js';
import { deep } from './flood.js';
import { plankway, YARD } from './planks.js';
import { steady } from './steady.js';
import { listen } from './heart.js';
import { bottles } from './bottles.js';
import { carryDown } from './rungs.js';
import { chain, bagShape } from './chain.js';
import { plug, HOLES } from './plug.js';
import { ONE } from './naya.js';
import { blackout, lightUp, darker } from './dark.js';
import { aboard } from './sea.js';
import { Wave, smash } from './flood.js';
import { Pal, eyes } from './bots.js';
import { Elephant } from './rails.js';
import { ladderRoof, foot } from './ch1.js';
import { pillai } from './ch4.js';
import { wear } from './wear.js';
import { route } from './map.js';
import { THREE, U, waterMat } from './gfx.js';
import { clamp, damp, lerp } from './people.js';
import { I } from './input.js';
import { day, shoot, street9, DEEP, B4 } from './ch9.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, phone = { kind: 'phone' };

// ===================================================================== 5. PLEASE MIND THE GAP
const TOP = 3.05, U5 = 3.6, C5 = () => place('clock'), at5 = (c, r) => { const p = C5(); return [p.x + (c - 4) * U5, p.z + (r - 4) * U5]; };
// white hair, nine saris
const grey = (a, k = 6.4) => { a.man.mat.uniforms.uTint.value[1].setRGB(k * .74, k * .98, k * 1.12); return a; };
const old = c => ({ tint: { 2: c } });
const LADIES = [
  ['w2', 'Mrs. Paul', old('#5fa8d3')], ['w4', 'Miss Philomena', old('#e0218a')], ['w5', 'Mrs. Sen', old('#f2c14e', '#cfcac2')], ['w2', 'Mrs. Dutt', old('#2f9e5b')], ['w4', 'Mrs. George', old('#d2342a', '#cfcac2')],
  ['w5', 'The elder Miss Lobo', old('#8a5a9e')], ['w2', 'The younger Miss Lobo', old('#8a5a9e', '#cfcac2')], ['w4', 'Mrs. Ambika', old('#e07a3f')], ['w2', 'Granny Chellam', old('#f6f3ec')],
];
const SEATS = [[1.6, -2.5, -1.7], [1.7, -1.2, -1.6], [1.6, .1, -1.5], [1.7, 1.4, -1.5], [2.9, -2.1, -1.6], [2.9, -.7, -1.5], [2.9, .7, -1.7], [2.9, 2, -1.5], [1, 2.6, -2.2]];
// the flooded square: a porch at the cotton shop, a ledge on the clock tower, a balcony at the Shanti Home, and a wire that should not be there
function yard5(m, o = {}) {
  const c = C5(), [ax, az] = at5(0, 0), [tx, tz] = at5(3, 4), [gx, gz] = at5(8, 8);
  bagMesh(m, b => {
    b.at(ax, TOP, az, 0); b.box(-1.2, -.3, 0, 5.2, .3, 3.2, 0xb0523f, { id: 2140 }); b.box(-1.2, -1.2, 1.55, 5, .85, .08, 0xf6f3ec, { id: 2141 }); for (let i = 0; i < 9; i++) b.box(-3.4 + i * .55, -1.1, 1.61, .28, .65, .04, i % 2 ? 0xd2342a : 0x1d6fa5, { id: 2142 }); for (const x of [-3.4, 1]) b.box(x, -3, 1.3, .16, 2.8, .16, 0x5b3a29, { id: 2143 });
    b.at(tx, TOP, tz, 0); b.box(.6, -.34, 0, 2.6, .34, 2.4, 0xd9cfb8, { id: 2144 }); b.box(.6, -.5, 0, 2.2, .18, 2, 0xb8ab8e, { id: 2145 }); b.box(1.72, .75, 0, .22, .95, .75, 0x6f7a86, { id: 2146 }); b.box(1.58, 1.02, -.12, .06, .4, .1, 0xd2342a, { id: 2147 });
    b.at(gx, TOP, gz, 0); b.box(1.9, -.3, 0, 6, .3, 7, 0xe9dfc8, { id: 2148 }); b.box(1.9, -.75, -3.4, 6, .45, .1, 0x5fa8d3, { id: 2149 }); for (const z of [-3.4, 3.4]) for (const x of [-.9, 4.6]) b.box(x, -3.2, z, .22, 2.9, .22, 0xcfc2a4, { id: 2150 }); for (let i = 0; i < 5; i++) b.box(4.7, 0, -2.8 + i * 1.4, .1, .95, .1, 0x5fa8d3, { id: 2151 }); b.box(4.7, .92, 0, .14, .1, 6.6, 0x5fa8d3, { id: 2151 }); b.box(1.9, 2.75, 1.5, 6.4, .1, 4.6, 0xd2342a, { id: 2152 });
    for (const x of [-1, 4.7]) b.box(x, 0, 3.5, .12, 2.75, .12, 0x8a5a34, { id: 2153 });
  });
  for (const [x, z, a, b] of [[ax - 1.2, az, 2.6, 1.6], [tx + .6, tz, 1.3, 1.2], [gx + 1.9, gz, 3, 3.5]]) solid(m, x, z, a, b, 0, 1, TOP);
  // the wire: down from the tower, over the lamp post, into the water
  const [wx, wz] = at5(7, 1), pts = [[c.x + 1.4, 11.5, c.z - 1.4], [c.x + 5.4, 8.2, c.z - 5], [wx - 1.6, 5.4, wz + 1], [wx, DEEP - .5, wz]]; bagMesh(m, b => { for (let i = 0; i < 3; i++) { let q = pts[i]; for (let k = 1; k <= 5; k++) { const t = k / 5, r = pts[i].map((v, j) => v + (pts[i + 1][j] - v) * t - (j === 1 ? sin(t * PI) * (i < 2 ? .8 : -.6) : 0)); b.tube(q, r, .05, 5, 0x23232b, { id: 2155 }); q = r; } } });
  let zt = 0; m.tick(dt => { zt -= dt; if (zt < 0) { zt = rr(.5, 1.6); G.fx.sparks(wx, DEEP + .1, wz, 9, [.6, .9, 1]); if (hyp(P().x - wx, P().z - wz) < 40) S.zap(); } }); const F = fx => { const k = Math.random(); fx.quad(wx, DEEP + .3, wz, 5 * k + 2, 5 * k + 2, 0, [.5, .85, 1], .45 + .4 * k); }; (G.fxq ||= []).push(F);
  // whoever has not gone over yet
  const L = o.ladies === 0 ? [] : LADIES.map(([id, nm, t], i) => { const [dx, dz, w] = SEATS[i], a = m.actor(id, gx + dx, gz + dz, w, { y: TOP, ...t }); grey(a, 4.4 + (i * 5 % 4) * .8); a.brain = null; a.fy = TOP; a.free = 1; a.nm = nm; a.play(i % 3 === 1 ? 'talk1' : i % 3 ? 'hips' : 'look', { fade: .01, at: rr(0, 3) }); return a; });
  const r = o.ladies === 0 ? null : m.actor('rosy', gx + .5, gz - .9, -1.9, { y: TOP }); if (r) { r.brain = null; r.fy = TOP; r.free = 1; r.play('hips'); }
  return { L, r, gx, gz, ax, az, tx, tz };
}
const begin5 = async (m, h) => { day(m, h, 1, 0); deep(m, DEEP); m.noBike = 1; for (const a of [...m.actors]) m.drop(a); { const c = P().car; P().stay = false; if (c) { P().leave(true); if (c !== G.bike) m.dropCar(c); } } bikeAt(-505, -2, -PI / 2); await fade(1, .1); };

mission({
  id: 'y5', main: 1, scoped: 1, title: 'Please Mind the Gap', sub: 'Nine ladies, one flask, two planks', pay: 2900, rep: 134, music: 'comic', endText: 'SO AS NOT TO BE A BOTHER', load: ['joseph', 'rosy', 'selvi', 'kamala', 'raman', 'biju', 'w2', 'w4', 'w5'],
  giver: () => ({ x: -498 - 4, z: 2, name: 'Joseph’s boat', icon: '!' }),
  stages: [
    {
      at: () => ({ x: at5(0, 0)[0], z: at5(0, 0)[1], y: TOP, yaw: 1, hour: 18.5, rain: 1 }), quiet: 1, run: async m => {
        await fade(1, .25); await begin5(m, 18.5); const Q = yard5(m), { ax, az, gx, gz } = Q; P().put(ax - .6, az, 1, TOP); const bt = m.car('boat', ax - 1, az + 5.4, PI / 2, 0x1d6fa5, { noEnter: 1 }); bt.y = DEEP; const j = m.actor('joseph', bt.x, bt.z, 0, { ghost: 1 }); j.brain = null; j.car = bt; j.man.play('sit', { fade: .01 }); fade(0, .5);
        await m.scene(async () => {
          shoot([ax + 3, 12, az - 1.6], [ax + 16, 1, az + 16], 56, [ax + 4.4, 10.6, az - .6], [ax + 17, 1.6, az + 16.6], 52, 9);
          await m.lines([
            ['joseph', 'This is as near as she goes, kanna. A boat is WET. And wet is how it gets you.', { mood: 'worry' }],
            [() => shoot([gx - 7, 5, gz - 5], [gx + 1.4, 3.9, gz], 46, [gx - 6, 4.8, gz - 4.4], [gx + 1.4, 3.9, gz], 42, 7)],
            ['rosy', 'VETRI! Do NOT put your foot in that! I have seen what it did to a BUCKET!', { actor: Q.r, mood: 'angry', kind: 'shout' }],
            [() => { bt.gone || (bt.vx = 0); shoot([ax + 2.4, 4.9, az + 1.7], [ax - .5, 4.4, az], 38); }],
            ['vetri', 'Biju. You said a PILE of planks. There are two.', { mood: 'worry' }],
            ['biju', 'Ah. Yes. I also built a HEN HOUSE, boss. It is easy, look. You put one down, you walk, you pick it up behind you, you put it down in front!', { ...phone, mood: 'happy' }],
            ['vetri', 'Have you ever done this?', { mood: 'calm' }],
            ['biju', 'In my head! A thousand times! I only fell in TWICE!', { ...phone, mood: 'happy' }],
            [() => shoot([ax + 5, 6, az + 1], [Q.tx + 1.6, 4, Q.tz], 40, [ax + 7, 5.6, az + 4], [Q.tx + 1.8, 4, Q.tz], 30, 7)],
            ['vetri', 'There is a switch on the Clock Tower.', { mood: 'calm' }],
            ['joseph', 'Then go and SWITCH it. And, kanna? You walk on the wood. Only on the wood.', { mood: 'worry' }],
          ]);
        });
        m.dropCar(bt); m.drop(j); m.goal('Cross the square to the switch on the Clock Tower'); toast('Carry one plank at a time. The stripes show how long it is', '', 6);
        const c = C5(); await plankway(m, YARD.a, { x: c.x, z: c.z, u: U5, y: TOP, ask: 'Ask Biju', hint: n => { m.chat([[.1, 0], ['biju', ['In my head you pick up THAT one, boss!', 'Trust the pink one! I dreamed it!', 'My mother says the pink one. She is very good at this.'][(n - 1) % 3], {}]]); }, step: n => { if (n === 3) m.chat([[.4, 0], ['rosy', 'He walks like his FATHER. Look at that. Like a crane with a parcel.', { kind: '' }]]); } });
        m.goal('');
        const L = at5(3, 4); P().put(L[0] + .4, L[1], PI / 2, TOP); cine.near(P(), 40, 2, 1.6, { fov: 36 });
        await m.scene(async () => { await m.sleep(.4); P().man.play('point'); S.clunk(); await m.sleep(.7); S.clunk(); await m.sleep(.5); S.clunk(); await m.sleep(.4); });
        await letter(m, ['*THIS SWITCH DOES NOT SWITCH*', 'It will be repaired *by June*.', 'Harbour Electric. 3 June 1998.', '(Please do not write on this notice.)', '(*Sorry.*)'], { head: '⚡ NOTICE' });
        await m.scene(async () => {
          cine.near(P(), -14, 1.4, 1.62, { fov: 30 });
          await m.lines([
            ['vetri', '…Of course.', { mood: 'calm' }],
            [() => { P().man.play('happy'); }],
            ['vetri', 'It is a good long notice, though.', { mood: 'sly' }],
          ]);
        });
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: at5(3, 4)[0], z: at5(3, 4)[1], y: TOP, yaw: 1, hour: 18.8, rain: 1 }), quiet: 1, music: 'tense', run: async m => {
        await begin5(m, 18.8); const Q = yard5(m), c = C5(); P().put(at5(3, 4)[0], at5(3, 4)[1], 1, TOP); fade(0, .5); m.goal('Three planks now. Get to the balcony of the Shanti Home'); toast('The water has come up behind you. There is no way back, so there is only one way', '', 5);
        const say = [[2, 'rosy', 'Mrs. Paul wants to know whether you have EATEN.'], [5, 'w4', 'He has nice shoulders. For a person with wet trousers.', 'Miss Philomena'], [8, 'rosy', 'Take your TIME! They are only singing HYMNS over here!'], [11, 'w2', 'My second husband could do this. He was in a circus. He was also a liar.', 'Mrs. Dutt'], [14, 'rosy', 'I can see your FACE now. Stop biting your lip, you did that when you were six!']];
        await plankway(m, YARD.b, { x: c.x, z: c.z, u: U5, y: TOP, ask: 'Ask Biju', hint: n => { m.chat([[.1, 0], ['biju', ['The PINK one, boss! It is always the pink one!', 'I have drawn it on my hand! …I have washed my hand.', 'Turn round! No, the other round!'][(n - 1) % 3], {}]]); }, step: n => { const q = say.find(e => e[0] === n); if (q) m.chat([[.3, 0], [q[1], q[2], { kind: '', ...(q[3] ? { name: q[3] } : {}) }]]); } });
        m.goal(''); word('MADE IT!', Q.gx, TOP + 2.4, Q.gz, '#7dffa8', 1.6); await m.sleep(.9); await fade(1, .35);
      },
    },
    {
      at: () => ({ x: at5(8, 8)[0] + .4, z: at5(8, 8)[1] + .4, y: TOP, yaw: 1, hour: 19.1, rain: 1 }), quiet: 1, music: 'tender', run: async m => {
        await begin5(m, 19.1); const Q = yard5(m), { L, r, gx, gz } = Q; P().put(gx + .1, gz + .5, 1.6, TOP); r.x = gx + .6; r.z = gz - 1.5; r.want = 1.2; const by = (i, x) => ({ actor: L[i], name: L[i].nm, ...x }); fade(0, .5);
        await m.scene(async () => {
          shoot([gx - 2.4, 4.9, gz - 4.2], [gx + 2.2, 3.9, gz + .5], 48, [gx - 1.6, 4.8, gz - 3.8], [gx + 2.2, 3.9, gz + .5], 44, 9);
          await m.lines([
            ['w2', 'We did tell that nice inspector that we had gone, dear. We did not want to be a bother.', by(0, { mood: 'calm' })],
            [() => cine.near(r, 12, 1.4, 1.5, { fov: 31 })],
            ['rosy', 'Forty years I have delivered to this house. Nine ladies. Nine birthdays. And not one VISITOR.', { mood: 'sad' }],
            [() => cine.near(L[1], 10, 1.4, 1.5, { fov: 31 })],
            ['w4', 'You two run along. We have all had a very good look round already.', by(1, { mood: 'happy' })],
            [() => cine.near(r, -12, 1.3, 1.5, { fov: 30 })],
            ['rosy', 'You SEE? One HOUR I have been shouting at them! Now YOU.', { mood: 'angry' }],
            [() => cine.near(P(), 12, 1.3, 1.6, { fov: 30 })],
            ['vetri', 'Madam, I am a courier. I have nine parcels to collect from this address.', { mood: 'calm' }],
            ['vetri', 'They are marked FRAGILE. They are marked THIS WAY UP. And I have never lost a parcel.', { mood: 'calm' }],
            [() => cine.near(L[0], 12, 1.3, 1.5, { fov: 29 })],
            ['w2', '…And who are they addressed to, these parcels?', by(0, { mood: 'worry' })],
            [() => cine.near(P(), -12, 1.2, 1.6, { fov: 29 })],
            ['vetri', 'Flat 804. Sea view. There are forty thousand people in that building, and not one of them can play rummy.', { mood: 'sly' }],
            [() => shoot([gx - 1.8, 4.6, gz - 3], [gx + 2.3, 3.8, gz + .2], 40)],
            ['w2', '…Nobody? Philomena. Find your SHOES.', by(0, { mood: 'shock' })],
          ]);
        });
        // Selvi, a trawler and nineteen tyres
        const tw = trawler(m), T0 = [gx - .6, 26], TZ = gz - 10.4; let bob = 0, k9 = 0; tw.x = gx + 34; tw.z = TZ; const sv = m.actor('selvi', tw.x, tw.z, 0, { ghost: 1 }); sv.brain = null; sv.free = 1; sv.play('hips'); const DK = 1.05; void T0;
        m.tick(dt => { bob += dt; tw.x = k9 ? tw.x + (gx - 1 - tw.x) * (1 - Math.exp(-dt * .9)) : tw.x; tw.g.position.set(tw.x, DEEP + sin(bob * 1.1) * .13, tw.z); tw.g.rotation.set(sin(bob * .8) * .025, 0, sin(bob * 1.3) * .02); sv.x = tw.x - 2.6; sv.z = tw.z + .4; sv.fy = sv.y = DEEP + DK + sin(bob * 1.1) * .13; aboard5.forEach((a, i) => { a.x = tw.x + SPOT[i][0]; a.z = tw.z + SPOT[i][1]; a.fy = a.y = sv.y; }); });
        const aboard5 = [], SPOT = [[-.9, -.9], [.1, -1], [1.1, -.9], [2.1, -1], [-1.8, -.7], [3, -.8], [-3.5, -.6], [-.3, -.2], [.9, -.2], [2, -.1]];
        k9 = 1; await m.scene(async () => {
          S.horn(tw.x, tw.z, 'boat'); shoot([gx - 9, 7, gz - 2], [gx + 4, 3, TZ], 50, [gx - 8, 6, gz - 3], [gx - 1, 3.4, TZ], 44, 7);
          await m.lines([
            ['selvi', 'Nineteen TYRES! I have hung every tyre in Harbour on her! I can come IN! I cannot come CLOSE!', { actor: sv, mood: 'happy', kind: 'shout' }],
            ['vetri', 'How close is close?', { mood: 'worry' }],
            ['selvi', 'If I touch your railing, all of us are a LAMP!', { actor: sv, mood: 'shock', kind: 'shout' }],
            [() => cine.near(r, 12, 1.4, 1.5, { fov: 31 })],
            ['rosy', 'We need something LONG. Something that has been hanging about doing NOTHING for forty years.', { mood: 'sly' }],
            [() => cine.near(L[4], 10, 1.4, 1.5, { fov: 31 })],
            ['w4', 'That is no way to speak about Mr. George.', by(4, { mood: 'angry' })],
            [() => shoot([gx - 1.4, 4.4, gz + 3], [gx + 2, 5.8, gz - 1.2], 40)],
            ['rosy', 'The SIGNBOARD, Mrs. George!', { mood: 'calm' }],
          ]);
        });
        await fade(1, .3); const sign = await signboard(m); r.x = gx + 1.5; r.z = gz - 1.2; r.want = PI; tw.x = gx - 1; [[0], [1], [2, 3], [4], [5, 6], [7], [8]].flat().forEach((i, n) => { const a = L[i]; a.x = gx + 1.2 + (n % 3) * .9; a.z = gz + .2 + (n / 3 | 0) * 1.1; a.want = PI; a.play('look'); }); setTimeout(() => fade(0, .4), 60);
        play('comic'); m.goal('Hold the board steady. All nine of them, please'); toast('{s} left and right to keep the board level. They walk when it is green', '', 6);
        const W = [
          { a: [L[0]], say: 'I used to walk a tightrope. …I did not. I always wanted to SAY that.' },
          { a: [L[1]], say: 'Oh, what a VIEW. Philomena, look down!', stop: { at: .5, t: 2.6, act: 'look', say: 'You can see my old SCHOOL! …You can see its roof.' } },
          { a: [L[2], L[3]], say: 'We are not speaking. We are only holding HANDS.', sway: 1.2 },
          { a: [L[4]], say: 'I have a bus pass! Let me THROUGH!', sp: 2.5, sway: 1.7 },
          { a: [L[5], L[6]], say: 'She pushed me off a wall in 1951!', sway: 1.25, stop: { at: .45, t: 2.2, act: 'happy', dance: 1, say: 'I did NOT! …I am going to do it NOW!' } },
          { a: [L[7]], say: 'I have the biscuits. Save the BISCUITS first!', sway: 1.35 },
          { a: [L[8]], say: 'Is this the queue for the bus?', sp: .95, sway: 1.1, stop: { at: .6, t: 2, act: 'folded', say: 'I shall wait. There is always another one.' } },
        ];
        const res = await steady(m, { a: [gx - .6, TOP, gz - 3.3], b: () => [tw.x, DEEP + DK + sin(bob * 1.1) * .13, tw.z + 1.5], plank: sign, L: 8, walkers: W.map(q => ({ ...q, nm: q.a.map(a => a.nm).join(' and ').replace('The elder Miss Lobo and The younger Miss Lobo', 'The Miss Lobos') })), side: 1, off: (i, A) => { A.forEach(a => { a.want = [0, PI, 1, -1][aboard5.length % 4]; aboard5.push(a); a.play(pick(['talk1', 'talk2', 'look'])); }); if (i === 3) m.chat([[.4, 0], ['selvi', 'Sit DOWN, madam! That is the ENGINE!', { kind: '', actor: sv }]]); } });
        m.st.drops = res.drops; m.goal('');
        // and one more, who knows how walking works
        play('tender'); await m.scene(async () => {
          let k = 0, go = 0; const p0 = [gx - .6, TOP, gz - 3.3], e = () => [tw.x, DEEP + DK, tw.z + 1.5]; r.brain = null; r.free = 1; P().put(gx - .6, gz - 2.5, PI, TOP); P().man.play('crouch');
          const mv = m.tick(dt => { const q = e(), d = hyp(q[0] - p0[0], q[2] - p0[2]); if (go) { k = Math.min(1, k + dt * 1.1 / d); r.sp = k < 1 ? 1.1 : 0; } else r.sp = 0; r.x = p0[0] + (q[0] - p0[0]) * k; r.z = p0[2] + (q[2] - p0[2]) * k; r.fy = r.y = p0[1] + (q[1] - p0[1]) * k + .06; r.want = r.yaw = go ? PI : r.yaw; sign.rotation.z *= .9; }); r.play(null); r.yaw = PI; go = 1;
          G.cam.shot = { f(dt, c) { c.position.set(r.x - 3, r.y + 1.9, r.z - 2.6); c.lookAt(r.x, r.y + 1.3, r.z); c.fov = 38; } }; await m.until(() => k > .42); go = 0; r.play('look'); await m.sleep(.7);
          await m.lines([
            ['vetri', 'Aunty. One foot. And then the other.', { mood: 'worry' }],
            ['rosy', 'I know how WALKING works. …I am looking at my town.', { mood: 'sad' }],
            ['rosy', 'I have been to every door in it. I never saw it with its feet WET.', { mood: 'sad' }],
          ]);
          r.play(null); go = 1; await m.until(() => k >= 1); r.play('hips');
          shoot([gx - 4.6, 4.8, gz - 9], [gx - .7, 3.7, gz - 3], 40);
          await m.lines([
            ['vetri', 'And who holds the board for ME?', { mood: 'worry' }],
            [() => shoot([gx + 3.4, 4.6, gz - 5.4], [tw.x + .2, 3.9, TZ], 44)],
            ['w2', 'We have got you, dear. All NINE of us.', by(0, { mood: 'happy' })],
          ]); mv();
        });
        await fade(1, .4);
      },
    },
    {
      at: () => ({ x: B4.x + 3, z: B4.z, y: B4.top, yaw: PI / 2, hour: 19.8, rain: 1 }), quiet: 1, music: 'tense', run: async m => {
        await begin5(m, 19.8); const { barge } = await import('./scales.js'); barge(m, B4); const x = B4.x + 2, z = B4.z, y = B4.top, k = m.actor('kamala', x - 2.4, z - .8, 1.2, { y }), r = m.actor('rosy', x - .4, z + 1.7, -2.4, { y }), s = m.actor('selvi', x - 1.5, z + 2, 2.6, { y }); for (const a of [k, r, s]) a.brain = null; P().put(x, z - .2, -PI / 2, y); street9(m, [['w2', x - 6, z - 3.4, 1.2, 'talk1', '#5fa8d3'], ['w4', x - 6.6, z - 2, 1.4, 'hips', '#e0218a'], ['w5', x - 5.8, z + 3.8, 2, 'look', '#f2c14e']]).forEach(a => { a.fy = y; a.y = y; }); fade(0, .5);
        await m.scene(async () => {
          shoot([x + 3, y + 2.4, z + 4.2], [x - 1.4, y + 1.2, z], 44, [x + 2.4, y + 2.3, z + 3.6], [x - 1.4, y + 1.25, z], 40, 8);
          await m.lines([
            ['kamala', 'Forty thousand, four hundred and sixteen. And you, Rosy, are seventeen. Wipe your FEET.', { mood: 'calm' }],
            [() => cine.near(r, 12, 1.3, 1.5, { fov: 30 })],
            ['rosy', 'Eighteen. It was eighteen lamps. Count again.', { mood: 'worry' }],
            [() => cine.near(k, -12, 1.2, 1.6, { fov: 29 })],
            ['kamala', 'I have counted four times. Forty thousand, four hundred and SEVENTEEN. We are one short.', { mood: 'worry' }],
            [() => { cine.near(P(), 14, 1.3, 1.62, { fov: 30 }); P().man.play('look'); }],
            ['kamala', 'Who lit the last lamp, Rosy? The eighteenth. Whose ROOF was it?', { mood: 'worry' }],
          ]);
          play('tender'); const q = [-60, 9, -80]; const F = fx => { fx.quad(q[0], 11.5, q[2], 26, 26, 0, [1, .7, .3], .8); fx.quad(q[0], 11.5, q[2], 5, 5, 0, [1, .95, .7], 1); }; G.fxq.push(F); shoot([-420, 34, 40], [-60, 9, -80], 30, [-400, 30, 34], [-60, 10, -80], 17, 8); await m.sleep(3.2);
          await m.lines([['rosy', '…Oh, that stupid, STUPID man.', { mood: 'sad' }]]); await m.sleep(.6);
        });
        await fade(1, .4);
      },
    },
  ],
  then() { fade(0, .5); P().put(-505, 0, -PI / 2); message('raman', 'Kanna. Come up to Crescent One, the third floor. Now, please. Do not stop for anything. It is PINTU.'); },
});

// the trawler, wearing everything
function trawler(m) {
  const g = bagMesh(m, b => {
    b.poly([[-5.6, 1, -1.8], [-5.6, 1, 1.8], [-5, -.6, 1.2], [-5, -.6, -1.2]], 0x2a7f62, { id: 2160 }); for (const s of [-1, 1]) { b.poly(s > 0 ? [[-5.6, 1, 1.8], [3.4, 1, 1.8], [3, -.6, 1.2], [-5, -.6, 1.2]] : [[3.4, 1, -1.8], [-5.6, 1, -1.8], [-5, -.6, -1.2], [3, -.6, -1.2]], 0x2a7f62, { id: 2160 }); b.poly(s > 0 ? [[3.4, 1, 1.8], [6.4, 1.6, 0], [5.2, -.6, 0], [3, -.6, 1.2]] : [[6.4, 1.6, 0], [3.4, 1, -1.8], [3, -.6, -1.2], [5.2, -.6, 0]], 0x2a7f62, { id: 2161 }); b.box(-1.1, .94, s * 1.76, 9, .16, .14, 0xf6f3ec, { id: 2162 }); }
    b.box(-.9, .86, 0, 9.4, .12, 3.4, 0xb98a58, { id: 2163 }); b.poly([[3.6, .98, 1.7], [3.6, .98, -1.7], [6.1, 1.5, 0]], 0xb98a58, { id: 2163 });
    b.box(-4.2, .98, 0, 1.7, 1.9, 2.1, 0xf6f3ec, { id: 2164 }); b.box(-4.2, 2.88, 0, 2, .14, 2.4, 0xd2342a, { id: 2165 }); b.box(-3.33, 2, 0, .04, .6, 1.5, 0x8ecae6, { id: 2166 }); b.tube([-4.4, 3, 0], [-4.4, 5.4, 0], .07, 6, 0x5b3a29, { id: 2167 }); b.poly([[-4.4, 5.3, 0], [-4.4, 4.7, 0], [-5.6, 5, .1]], 0xffd23f, { id: 2168 });
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = -5 + i * 1.04; for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2, c = (k + 1) / 10 * PI * 2; b.tube([x + sin(a) * .4, .42 + cos(a) * .4, s * 1.94], [x + sin(c) * .4, .42 + cos(c) * .4, s * 1.94], .15, 6, 0x23232b, { id: 2170 + i }); } }
  });
  return { g, x: 0, z: 0 };
}
// forty years over the door
async function signboard(m) {
  const { picture } = await import('./rooms.js'), g = bagMesh(m, b => { b.box(0, -.06, 0, .95, .12, 8.4, 0x8a5a34, { id: 2180 }); for (const s of [-1, 1]) b.box(s * .45, .06, 0, .07, .03, 8.4, 0x5b3a29, { id: 2181 }); for (const e of [-1, 1]) b.box(0, .06, e * 4.1, .9, .03, .1, 0x5b3a29, { id: 2181 }); });
  const q = picture(m, (c, w, h) => { c.fillStyle = '#1d6fa5'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff3d6'; c.font = `900 ${h * .62}px "Baloo 2", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SHANTI  HOME', w / 2, h * .54, w * .92); }, 8, .82, 0, 0, 0, 0, { res: 60 });
  q.removeFromParent(); g.add(q); q.position.set(0, .075, 0); q.rotation.set(-PI / 2, 0, PI / 2); return g;
}

// ===================================================================== 6. ON HIS WAY
export const FL9 = 0; const FL = f => 1.3 + f * ONE.fh, LADP = () => ladderRoof(-60, -80, 7, 8), DR = { tint: { 2: '#f6f3ec' } };
const clear9 = async (m, h, o = {}) => { day(m, h, o.rain ?? 1, 0); deep(m, o.sea ?? DEEP, o.mud); m.noBike = 1; for (const a of [...m.actors]) m.drop(a); { const c = P().car; P().stay = false; if (c) { P().leave(true); if (c !== G.bike) m.dropCar(c); } } for (const c of [...m.cars]) if (c !== G.bike) m.dropCar(c); await fade(1, .1); };
// one floor of a tower that nobody ever lived in, with four hundred people living in it
const MATS = [[-3.4, 5.2, 0], [-1, 5.4, .1], [1.4, 5.2, -.1], [3.8, 5.5, 0], [6.2, 5.2, .1], [8.6, 5.3, 0], [8.8, 2.2, 1.5], [9, -.4, 1.6], [-5.6, 5, .2]];
function ward(m) {
  const X = ONE.x, Z = ONE.z + 2.2, y = FL(3), C = [0xd2342a, 0x5fa8d3, 0xf2c14e, 0x2f9e5b, 0xe0218a, 0x8a5a9e];
  bagMesh(m, b => { MATS.forEach(([x, z, r], i) => { b.box(X + x, y + .01, Z + z, 1.1, .09, 2.1, C[i % 6], { id: 2200 + i, rot: r }); b.box(X + x, y + .1, Z + z + .75, .8, .16, .4, 0xf6f3ec, { id: 2210, rot: r }); }); for (const [x, z] of [[3.6, 2.2], [-3.6, 2.4], [6.6, 7.6], [-1, 8]]) { b.cyl(X + x, y, Z + z, .1, .5, 8, 0x5b3a29, { id: 2211 }); b.ball(X + x, y + .62, Z + z, .16, 0xffd98a, { n: 8, m: 6, id: 2212, glow: 1 }); } b.box(X + 2.8, y, Z + 8.6, 1.5, .72, .8, 0x8a5a34, { id: 2213 }); b.box(X - 3.2, y, Z + 9.4, .9, 2.1, .16, 0xa06c40, { id: 2214 }); });
  const F = fx => { for (const [x, z] of [[3.6, 2.2], [-3.6, 2.4], [6.6, 7.6], [-1, 8]]) fx.quad(X + x, y + .65, Z + z, 3.4, 3.4, 0, [1, .7, .32], .5 + .05 * sin(G.time * 9 + x)); }; (G.fxq ||= []).push(F); blackout(m, [[X, Z, 60]], .12); for (const [x, z] of [[3.6, 2.6], [-3.4, 3], [6.8, 7], [-.6, 7.4]]) spot(m, [X + x, y + 2.2, Z + z], [X + x, y, Z + z], -1.2, .15);
  return { X, Z, y, lie: (id, i, o = {}) => { const [x, z, r] = MATS[i], a = m.actor(id, X + x, Z + z + .45, r + PI, { y, ...o }); a.brain = null; a.free = 1; a.fy = y - .33 * (o.scale || 1); a.play('sit', { fade: .01 }); return a; } };
}
const DOC = d => ({ actor: d, name: 'Dr. Cherian' });
mission({
  id: 'y6', main: 1, scoped: 1, title: 'On His Way', sub: 'He said so himself. It was twenty-five years ago', pay: 2700, rep: 136, music: 'tender', endText: 'STEER FOR THE LAMP', load: ['raman', 'rosy', 'kamala', 'joseph', 'pintu', 'selvi', 'm4', 'm6', 'w1', 'w2', 'w4', 'm1', 'm2'],
  giver: () => ({ x: ONE.x + 2, z: ONE.z + 19, name: 'Crescent One', icon: '1' }),
  stages: [
    {
      at: () => ({ x: ONE.x + 2, z: ONE.z + 6, y: FL(3), yaw: 0, hour: 20.3, rain: 0 }), quiet: 1, run: async m => {
        await fade(1, .25); await clear9(m, 20.3, { sea: 1.1, rain: 0 }); const W = ward(m), { X, Z, y } = W;
        const pn = W.lie('pintu', 1, { scale: .8 }), r = m.actor('rosy', X - 2.2, Z + 4.4, .6, { y }), a = m.actor('raman', X + .6, Z + 4.2, -.4, { y }), h = W.lie('m4', 4, { tint: { 2: '#f6f3ec' } }), b1 = W.lie('m2', 2, { scale: .74, tint: { 2: '#5fa8d3' } }), b2 = W.lie('m2', 5, { scale: .7, tint: { 2: '#e07a3f' } }), w = m.actor('w1', X + 8.4, Z + 3.6, .1, { y, tint: { 2: '#14a39a' } }); void h; void b1; void b2; for (const q of [r, a, w]) { q.brain = null; q.fy = y; q.free = 1; } w.play('look');
        const d = m.actor('m6', X + 8.4, Z + .6, -1, { y, ...DR }); grey(d); wear(d.man, 'specs'); d.brain = null; d.fy = y; d.free = 1; P().put(X - .2, Z + 3.2, 0, y); fade(0, .5);
        await m.scene(async () => {
          shoot([X + 6.4, y + 2.7, Z + .6], [X - .4, y + .9, Z + 5], 50, [X + 4.6, y + 2.4, Z + 1.4], [X - .6, y + .8, Z + 5], 44, 9);
          await m.lines([
            ['raman', 'He went back for the goat, kanna. The water was up to his chin. He carried it on his HEAD.', { mood: 'worry' }],
            [() => shoot([X - 1.6, y + 1.5, Z + 3.4], [X - 1, y + .75, Z + 5.6], 40)],
            ['pintu', 'Vetri Anna. I have done the sum. I am thirty-nine point eight.', { actor: pn, mood: 'sad' }],
            ['vetri', 'And the goat?', { mood: 'worry' }],
            ['pintu', 'Thirty-eight point five. It is normal for a goat.', { actor: pn, mood: 'calm' }],
            [() => cine.near(r, 12, 1.3, 1.5, { fov: 30 })],
            ['rosy', 'He has stopped asking QUESTIONS, Vetri. That child has never stopped asking questions in his LIFE.', { mood: 'worry' }],
            ['vetri', 'Is there a doctor in this building?', { mood: 'worry' }],
          ]);
          d.go([[X + 2.6, Z + 2.6]], 1.1); shoot([X + 1.2, y + 1.7, Z + 1.6], [X + 6.4, y + 1.35, Z + 1.2], 40, [X + 1.4, y + 1.7, Z + 1.2], [X + 3.6, y + 1.4, Z + 2.3], 38, 5);
          await m.lines([
            ['m6', 'There is about half of one. I am eighty-one. I have a torch, and a good memory.', { ...DOC(d), mood: 'calm' }],
            ['m6', 'My bag I have not got. It went into the sea twenty-five years ago, with a perfectly good jeep.', { ...DOC(d), mood: 'sad' }],
            [() => cine.near(a, 10, 1.15, 1.66, { fov: 27 })],
          ]);
          await m.sleep(1.4); a.go([[X + 2.4, Z + 7.4]], 1.6); await m.sleep(1.4);
          const bag = bagMesh(m, b => { b.box(0, 0, 0, .46, .28, .24, 0x5b3a29, { id: 2220, top: .8, topz: .7 }); b.tube([-.1, .28, 0], [0, .38, 0], .02, 5, 0x23232b, { id: 2221 }); b.tube([0, .38, 0], [.1, .28, 0], .02, 5, 0x23232b, { id: 2221 }); b.box(0, .1, .125, .12, .12, .01, 0xd2342a, { id: 2222 }); }); const u = m.tick(() => { bag.position.set(a.x + sin(a.yaw) * .34, a.y + .72, a.z + cos(a.yaw) * .34); bag.rotation.y = a.yaw; }); a.man.layer('carry', 'carry', 'arms');
          a.go([[X + 2.1, Z + 4.2]], 1.2); shoot([X + 5, y + 1.9, Z + 5.4], [X + 2.2, y + 1.35, Z + 3.2], 42, [X + 4.4, y + 1.8, Z + 5], [X + 2.3, y + 1.35, Z + 3.2], 36, 8); await m.sleep(2); a.want = Math.atan2(d.x - a.x, d.z - a.z); d.want = a.want + PI;
          await m.lines([
            ['raman', '…Good morning, Doctor.', { mood: 'sad' }],
            ['m6', 'It is half past eight at night.', { ...DOC(d), mood: 'calm' }],
            ['raman', 'I know. I am twenty-five years late with it.', { mood: 'sad' }],
            [() => cine.near(d, -10, 1.1, 1.62, { fov: 27 })],
            ['m6', '“J. Cherian.” …Where did you find this?', { ...DOC(d), mood: 'shock' }],
            ['vetri', 'On the old island road, sir. On the seat. You had got half way.', { mood: 'calm' }],
            ['m6', 'There was a young woman with a fever. I told the husband: “I am on my way.” And then the sea came over the road.', { ...DOC(d), mood: 'sad' }],
            ['m6', 'I stood on the roof of that jeep until morning. I could see the light in your window. …It is you. You are the husband.', { ...DOC(d), mood: 'sad' }],
            [() => cine.near(a, 12, 1.05, 1.66, { fov: 26 })],
            ['raman', 'I thought that you had not come.', { mood: 'sad' }],
            [() => cine.near(d, -10, 1.05, 1.62, { fov: 26 })],
            ['m6', 'So did I. Every day.', { ...DOC(d), mood: 'sad' }],
            [() => { u(); a.man.layer('carry', null); bag.position.set(X + 2.8, y + .72, Z + 8.6); cine.two(a, d, { d: 2.4, side: -1 }); }],
            ['raman', 'You got half way. Nobody else had even set out.', { mood: 'calm' }],
          ]);
          await m.sleep(.8); cine.near(d, 8, 1.2, 1.62, { fov: 30 });
          await m.lines([
            ['m6', 'Dry as a biscuit. LOOK at that. German. …Well! Boy. My hands count for themselves these days. Are yours steady?', { ...DOC(d), mood: 'happy' }],
            ['vetri', 'I am a courier, sir.', { mood: 'calm' }],
            ['m6', 'That will do nicely. Put this on their chests, and tell me what it SAYS.', { ...DOC(d), mood: 'calm' }],
          ]);
        });
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: ONE.x + 2, z: ONE.z + 4, y: FL(3), yaw: 0, hour: 20.6, rain: 0 }), quiet: 1, run: async m => {
        await clear9(m, 20.6, { sea: 1.1, rain: 0 }); const W = ward(m), { X, Z, y } = W; P().put(X + 5.4, Z + 3.7, .3, y); const pn = W.lie('pintu', 1, { scale: .8 }), h = W.lie('m4', 4, { tint: { 2: '#f6f3ec' } }), b1 = W.lie('m2', 2, { scale: .74, tint: { 2: '#5fa8d3' } }), d = m.actor('m6', X + 4.4, Z + 3.4, .8, { y, ...DR }), r = m.actor('rosy', X - 2.2, Z + 4.2, .6, { y }), k = m.actor('kamala', X + .8, Z + 2, -.2, { y }), a = m.actor('raman', X - 3.6, Z + 3, .8, { y }); grey(d); wear(d.man, 'specs'); for (const q of [d, r, k, a]) { q.brain = null; q.fy = y; q.free = 1; } fade(0, .4); const D = x => ({ ...DOC(d), ...x });
        const look = i => { const [x, z] = MATS[i]; P().put(X + x + 1.05, Z + z - .5, -.9, y); d.x = X + x - 1.35; d.z = Z + z + .5; d.want = 1.6; shoot([X + x - .7, y + 1.75, Z + z - 2.9], [X + x, y + .85, Z + z + .3], 46); };
        m.goal('Listen to the hearts for Dr. Cherian'); toast('Find the heart, keep still, and tap {x} with every beat', '', 6);
        look(4); await m.lines([['m4', 'It is only a cough. I am only lying down because everybody else is.', { actor: h, name: 'Old Hamid', mood: 'calm' }]], { auto: true }); await listen(m, { name: 'Old Hamid', bpm: 54, skip: 4, at: [-52, 14], shirt: '#f6f3ec', skin: '#a8693f', need: 6, done: 'IT TRIPS' });
        await m.lines([['vetri', 'It goes three, and then it forgets one.', { mood: 'worry' }], ['m6', 'That is not a fever. That is eighty years. Give him a blanket, and a compliment.', D({ mood: 'sly' })]], { auto: true });
        look(2); await m.lines([['m2', 'It is COLD. Is it going to hurt?', { actor: b1, name: 'Farhan', mood: 'worry' }], ['vetri', 'No. It is only going to eavesdrop.', { mood: 'calm' }]], { auto: true }); await listen(m, { name: 'Farhan, nine', bpm: 104, at: [-34, -6], small: 1, shirt: '#5fa8d3', skin: '#b87748', need: 8, done: 'FAST' });
        await m.lines([['m6', 'A hundred and four. Yes. That IS a fever.', D({ mood: 'worry' })]], { auto: true });
        look(1); await m.lines([['pintu', 'What is it saying, Anna?', { actor: pn, mood: 'sad' }], ['vetri', 'It says it wants to be an engineer.', { mood: 'sad' }]], { auto: true }); await listen(m, { name: 'Pintu', bpm: 132, at: [-44, 6], small: 1, shirt: '#f7a516', skin: '#a8693f', need: 10, done: 'TOO FAST' }); m.goal('');
        await m.scene(async () => {
          d.x = X + 2.2; d.z = Z + 2.6; P().put(X + 1, Z + 3.4, .4, y); shoot([X - 2.6, y + 2.2, Z + .2], [X + 1.4, y + 1.35, Z + 3], 46);
          await m.lines([
            ['m6', 'A hundred and thirty-two. …How many of them were in that water?', D({ mood: 'worry' })],
            [() => cine.near(k, 12, 1.3, 1.6, { fov: 30 })],
            ['kamala', 'Children? On nine floors? Three hundred and six.', { mood: 'worry' }],
            [() => cine.near(d, 10, 1.2, 1.62, { fov: 29 })],
            ['m6', 'Then I need fever syrup before midnight. Not a bottle. A CRATE. Ten crates. And every chemist in this city is under the sea.', D({ mood: 'sad' })],
            [() => cine.near(P(), 12, 1.1, 1.62, { fov: 27 })],
            ['vetri', 'Not every chemist.', { mood: 'shock' }],
            ['vetri', 'I know where there are one thousand and ninety-six bottles. Dry. Sealed. In alphabetical order.', { mood: 'calm' }],
            [() => cine.near(r, 12, 1.25, 1.5, { fov: 29 })],
            ['rosy', 'HIS? But you said those were only MONEY! You said the labels were a LIE!', { mood: 'shock' }],
            ['vetri', 'The labels, Aunty. What was in the BOTTLES?', { mood: 'worry' }],
            ['rosy', 'FEVER SYRUP! From Swamy’s! Forty-one rupees, every single NIGHT! What do you think I AM?', { mood: 'angry' }],
            [() => cine.near(a, -12, 1.2, 1.66, { fov: 29 })],
            ['raman', 'He never opened one. He was never ill. …He only needed somebody to climb the ladder.', { mood: 'sad' }],
            [() => cine.near(k, -12, 1.25, 1.6, { fov: 29 })],
            ['kamala', 'And he is the one who is missing.', { mood: 'calm' }],
            [() => cine.near(P(), -10, 1.2, 1.62, { fov: 29 })],
            ['vetri', 'I will need the boat. Alone. She has to come back FULL.', { mood: 'calm' }],
            ['vetri', 'But there is not one light out there, Appa. What do I steer by?', { mood: 'worry' }],
            [() => cine.near(a, 10, 1.1, 1.66, { fov: 27 })],
            ['raman', 'Yes, there is, kanna. There is ONE.', { mood: 'calm' }],
          ]);
        });
        await fade(1, .4);
      },
    },
    {
      at: () => ({ x: -254, z: 82, yaw: PI, hour: 21, rain: .7 }), quiet: 1, music: 'night', run: async m => {
        await clear9(m, 21, { rain: .7 }); blackout(m, [], .5); G.fog = .35; m.un.push(() => { G.fog = 0; }); const l = LADP(), [fx, fz] = foot(l), T = [fx + sin(l.yaw) * 2.6, fz + cos(l.yaw) * 2.6], b = aboard(m, -254, 82, PI, { color: 0x1d6fa5, end: [B4.x, B4.z, PI / 2, B4.top] }); b.y = DEEP; P().stay = true; const D0 = hyp(T[0] + 254, T[1] - 82);
        const L = [l.l.x, l.y1 + 2.2, l.l.z], sp = spot(m, [b.x, b.y + 2, b.z], [b.x + 8, b.y, b.z], .72, .6); const F = f => { const c = G.cam.c.position, d = hyp(L[0] - c.x, L[2] - c.z), k = clamp(d / 160, .35, 2.4), w = .92 + .08 * sin(G.time * 7) * sin(G.time * 3.1); const top = Math.max(L[1] + 6, c.y + d * .15), n = 12; for (let i = 0; i <= n; i++) { const q = i / n, z = (4 + 9 * q * q) * k; f.quad(L[0], lerp(L[1], top, q), L[2], z, z * 1.25, 0, [1, .66, .28], (.2 + .3 * q) * w); } f.quad(L[0], top, L[2], 34 * k * w, 24 * k * w, 0, [1, .6, .25], .55); f.quad(L[0], top, L[2], 5 * k, 5 * k, 0, [1, .95, .75], .95 * w); f.quad(L[0], L[1], L[2], 3 * k, 3 * k, 0, [1, .95, .75], 1); }; (G.fxq ||= []).push(F);
        // where the cables came down
        const way = route(-254, 82, T[0], T[1], e => e.type !== 'lane'), at = f => { let need = f, tot = 0; const S2 = way.map((p, i) => i ? hyp(p[0] - way[i - 1][0], p[1] - way[i - 1][1]) : 0); tot = S2.reduce((a, q) => a + q, 0); need = f * tot; for (let i = 1; i < way.length; i++) { if (need <= S2[i]) { const k = need / (S2[i] || 1), dx = way[i][0] - way[i - 1][0], dz = way[i][1] - way[i - 1][1], q = hyp(dx, dz) || 1; return [way[i - 1][0] + dx * k, way[i - 1][1] + dz * k, dx / q, dz / q]; } need -= S2[i]; } return [...way.at(-1), 0, 1]; };
        const Zp = [.16, .3, .43, .56, .68, .8].map((f, i) => { const [x, z, dx, dz] = at(f), s = i % 2 ? 1 : -1; return { x: x - dz * 3.4 * s, z: z + dx * 3.4 * s, r: 3.6, t: 0 }; }); let hit = 0, cool = 0;
        (G.fxq).push(f => { for (const q of Zp) { if (hyp(q.x - b.x, q.z - b.z) > 90) continue; for (let i = 0; i < 4; i++) { const a = Math.floor(G.time * 7 + i * 1.3) * 2.4 + i, r = q.r * (.3 + .7 * Math.abs(sin(a * 7.1))), k = 1 - (G.time * 7 + i * 1.3) % 1; f.quad(q.x + sin(a) * r, DEEP + .1, q.z + cos(a) * r, 2.4 * k + .4, 2.4 * k + .4, 0, [.45, .85, 1], .6 * k); } } });
        // what a town leaves floating about when it goes upstairs
        const fl = bagMesh(m, g => { for (let i = 0; i < 34; i++) { const [x, z, dx, dz] = at(.05 + i / 38), s = (i % 2 ? 1 : -1) * (2 + (i * 7) % 4), X = x - dz * s, Z = z + dx * s, c = [0xd2342a, 0xf2c14e, 0x5fa8d3, 0xf6f3ec, 0x8a5a34][i % 5]; if (i % 4 === 0) g.box(X, DEEP - .1, Z, .5, .5, .5, c, { id: 2230, rot: i }); else if (i % 4 === 1) { g.ball(X, DEEP + .05, Z, .22, c, { n: 8, m: 6, id: 2231 }); } else if (i % 4 === 2) g.box(X, DEEP - .02, Z, .3, .1, .8, c, { id: 2232, rot: i }); else { g.box(X, DEEP - .3, Z, .44, .5, .44, c, { id: 2233, rot: i }); g.box(X, DEEP + .1, Z + .2, .44, .5, .06, c, { id: 2233, rot: i }); } } }); let ft = 0; m.tick(dt => { ft += dt; fl.position.y = sin(ft * .9) * .07; });
        noMap(m); fade(0, .9); P().put; const say = [
          [.93, 'Out of Udan Lane. Left at the tea stall.'], [.84, '…The tea stall has gone for a walk.'], [.72, 'Then the pothole. Every night for three years, I missed that pothole. I would give a lot for that pothole.'], [.58, 'Past the cinema. Natraj has left the sign on. It is showing something to the fish.'], [.45, 'Mind the cow. …There is no cow. I am getting like Appa.'], [.32, 'Eleven minutes, from our door to his ladder. If it was twelve, he always asked me why.'], [.2, 'I thought he was cross. I think he was only COUNTING.'],
        ];
        m.board = { kind: 'lamp', boat: b, T, way, get live() { return Zp; } }; m.un.push(() => { m.board = null; });
        m.goal('Steer for the lamp'); toast('There is no map tonight. Keep away from the blue sparks', '', 6); let n = 0, tk = 0;
        await m.until(dt => {
          cool -= dt; tk += dt; sp[0] = b.x + sin(b.yaw) * 1.4; sp[1] = b.y + 1.9; sp[2] = b.z + cos(b.yaw) * 1.4; sp[3] = sin(b.yaw); sp[4] = -.12; sp[5] = cos(b.yaw); const v = hyp(b.vx, b.vz); if (v > 6.4) { b.vx *= 6.4 / v; b.vz *= 6.4 / v; }
          for (const q of Zp) if (cool <= 0 && hyp(q.x - b.x, q.z - b.z) < q.r + .7) { cool = 2.2; hit++; const a = Math.atan2(b.x - q.x, b.z - q.z); b.vx = sin(a) * 6; b.vz = cos(a) * 6; S.zap(); S.no(); emit('buzz', 320); G.fx.sparks(b.x, b.y + .5, b.z, 26, [.6, .9, 1]); G.cam.add(.9); G.fx.flash = .5; word('BZZZT!', b.x, b.y + 2.6, b.z, '#8fd6ff', 1.7); if (hit === 1) m.chat([[.3, 0], ['joseph', 'I FELT that, kanna! Go ROUND the blue ones!', {}]]); }
          if (Math.random() < dt * 1.2) { const q = pick(Zp); if (hyp(q.x - b.x, q.z - b.z) < 34) S.zap(); }
          const d = hyp(b.x - T[0], b.z - T[1]) / D0; if (n < say.length && d < say[n][0] && tk > 2) { m.chat([[.1, 0], ['vetri', say[n][1], { kind: '', mood: 'calm' }]]); n++; tk = 0; }
          return hyp(b.x - T[0], b.z - T[1]) < 7.5;
        }); m.st.hit = hit; m.board = null; m.goal(''); b.vx = b.vz = 0; await m.sleep(.5);
        await m.scene(async () => { shoot([T[0] + sin(l.yaw + .7) * 9, 4.4, T[1] + cos(l.yaw + .7) * 9], [l.x, 5.4, l.z], 46, [T[0] + sin(l.yaw + .6) * 7.6, 3.8, T[1] + cos(l.yaw + .6) * 7.6], [l.x, 6.6, l.z], 42, 7); await m.lines([['vetri', 'Fourteen steps. The water is on the first one.', { mood: 'worry' }], ['pillai', '…You are a day late, kanna. I had begun to think that something had HAPPENED.', { mood: 'calm', name: 'A voice from the roof', actor: { head: v => v.set(L[0], L[1], L[2]) } }]]); });
        await fade(1, .4); { const c = P().car; P().stay = false; if (c) P().leave(true); }
      },
    },
  ],
  then() { fade(0, .5); const l = LADP(); P().put(l.l.x, l.l.z, l.yaw, l.y1); },
});

// ===================================================================== 7. FOURTEEN STEPS
// what he wrote on the backs, where nobody was ever going to look
const SHELF = [
  ['g', 2025, '9 October', 'He told me a joke about a goat. I did not laugh. I laughed at about two in the morning.'], ['o', 2026, '3 March', 'Rain. He was out of breath. I ought to have asked him to sit.'], ['b', 2026, '19 April', 'New boots. I noticed. I did not say that I had noticed.'], ['o', 2024, '11 June', 'He was eleven minutes late. I boiled the kettle four times.'], ['o', 2026, '1 January', '“Happy New Year, sir.” Nobody else said it.'], ['g', 2026, '2 May', 'Seven words tonight. A record.'], ['o', 2026, '14 February', 'A card had been stuck to the bag by mistake. It was not for me. I read it twice.'], ['b', 2024, '30 August', 'It was not him. It was a fat boy with a trumpet. I did not come to the door.'],
  ['o', 2026, '26 March', 'He has a cold. I have eight hundred bottles of medicine, and I did not offer him one.'], ['g', 2024, '24 December', 'He brought me cake. I said I was allergic. I am not allergic.'], ['o', 2025, '7 July', 'He asked if I was lonely. I said that I was busy.'], ['o', 2026, '5 May', 'He is thinner. Somebody ought to tell somebody.'], ['b', 2025, '15 January', 'Four stars. He pointed them out. I had never looked at that side of the sky.'], ['o', 2026, '21 May', 'He mended the fifth step with string. It still wobbles. I like it better.'], ['g', 2025, '3 September', 'I had a sentence ready. I have had it ready since March.'], ['o', 2023, '9 June', 'The first one. A boy in a yellow jacket. He said: “Mind the ladder, sir.” To ME.'],
  ['b', 2026, '11 April', 'He whistled on the way down. I opened the window.'], ['o', 2026, '30 May', 'He was not late. I had the kettle on anyway.'], ['g', 2026, '8 February', 'I counted his steps. Fourteen up. Fourteen down. I count them again afterwards.'], ['o', 2024, '17 November', 'He said “See you tomorrow”. People say that.'], ['o', 2026, '4 June', 'I shall have to do something unkind to him soon. I have put it off until after tea.'], ['b', 2025, '22 July', 'A kite, over the canal. It could have been his. I waved. One feels foolish.'], ['g', 2026, '16 March', 'He forgot his cap. I have it here. I ought to give it back.'], ['o', 2025, '2 December', 'It is only a bottle. One must keep telling oneself that it is only a bottle.'],
].map(([c, y, d, note]) => ({ c, y, d, note }));
// his roof, by the light of one clay lamp that he did not light himself
export function roof9(m, o = {}) {
  const l = LADP(), X = l.l.x, Z = l.l.z, y = l.y1, dx = l.x - X, dz = l.z - Z, q = hyp(dx, dz) || 1, ux = dx / q, uz = dz / q, px = uz, pz = -ux, at = (a, b) => [X + ux * a + px * b, Z + uz * a + pz * b], w = Math.atan2(ux, uz);
  const tb = at(-.4, -.4), sh = at(-2.9, .2);
  bagMesh(m, b => {
    b.at(tb[0], y, tb[1], w); b.cyl(0, 0, 0, .42, .66, 12, 0x8a5a34, { id: 2240 }); b.cyl(0, .66, 0, .56, .05, 16, 0xf6f3ec, { id: 2241 }); b.ball(-.12, .86, .05, .17, 0x8d99ae, { n: 10, m: 8, id: 2242 }); b.tube([.04, .88, .05], [.2, .98, .05], .03, 5, 0x8d99ae, { id: 2242 }); for (const e of [-1, 1]) b.cyl(.24, .71, e * .2, .06, .09, 8, 0xf6f3ec, { id: 2243 }); b.cyl(0, .71, -.34, .09, .05, 10, 0xb5651d, { id: 2244 });
    b.at(sh[0], y, sh[1], w); for (let r = 0; r < 4; r++) { b.box(0, .3 + r * .52, 0, 3.6, .05, .34, 0x8a5a34, { id: 2245 }); if (!o.empty) for (let i = 0; i < 13; i++) { const c = [0xf7842b, 0x2f9e5b, 0x2f6db5][(i * 5 + r * 3) % 7 % 3]; b.box(-1.62 + i * .27, .35 + r * .52, 0, .15, .26, .15, 0x8a4a22, { id: 2246 }); b.box(-1.62 + i * .27, .61 + r * .52, 0, .1, .08, .1, c, { id: 2247 }); } } for (const e of [-1, 1]) b.box(e * 1.78, 0, 0, .08, 2.2, .36, 0x5b3a29, { id: 2248 }); b.end?.();
  });
  const lp = [tb[0] - sin(w) * .34, y + .86, tb[1] - cos(w) * .34], F = fx => { const f = .85 + .15 * sin(G.time * 11) * sin(G.time * 6.3); fx.quad(...lp, 5.4 * f, 5.4 * f, 0, [1, .62, .25], .7); fx.quad(...lp, .3, .5 * f, 0, [1, .95, .7], 1); }; (G.fxq ||= []).push(F); if (!o.light) blackout(m, [[X, Z, 7]], .3);
  const chair = (a, b, r) => bagMesh(m, g => { const [cx, cz] = at(a, b); g.at(cx, y, cz, w + r); g.box(0, .42, 0, .46, .05, .46, 0x5b3a29, { id: 2250 }); g.box(0, .47, -.21, .46, .5, .05, 0x5b3a29, { id: 2250 }); for (const e of [-.19, .19]) for (const f of [-.19, .19]) g.box(e, 0, f, .05, .42, .05, 0x5b3a29, { id: 2250 }); g.end?.(); });
  chair(-.4, -1.5, PI / 2); chair(-.4, .75, -PI / 2);
  const p = pillai(m, ...at(-.4, -1.46), w + PI / 2, y); p.brain = null; p.free = 1; p.fy = y + .02; p.play('sit', { fade: .01 });
  return { l, X, Z, y, at, w, p, sh };
}
const PIL = p => ({ actor: p, name: 'Mr. Pillai' });
mission({
  id: 'y7', main: 1, scoped: 1, title: 'Fourteen Steps', sub: 'You are on my round, sir', pay: 2800, rep: 140, music: 'tender', endText: 'DELIVERED', load: ['m4', 'raman', 'rosy', 'kamala', 'pintu', 'joseph', 'm6', 'm1', 'm3', 'm5', 'w1', 'w2', 'w4', 'w5'],
  giver: () => { const l = LADP(); return { x: l.l.x, z: l.l.z, y: l.y1, name: 'Mr. Pillai', icon: 'P' }; },
  stages: [
    {
      at: () => { const l = LADP(); return { x: l.l.x, z: l.l.z, y: l.y1, yaw: 0, hour: 21.4, rain: .5 }; }, quiet: 1, run: async m => {
        await fade(1, .25); await clear9(m, 21.4, { rain: .5 }); const R = roof9(m), { at, y, p, w } = R, A = (a, b, h) => { const q = at(a, b); return [q[0], y + h, q[1]]; }; P().put(...at(2.6, .5), w + PI, y); fade(0, .7);
        await m.scene(async () => {
          shoot(A(3.4, 2.6, 2.4), A(-.6, -.6, .9), 46, A(2.2, 2, 2), A(-.6, -.7, .95), 40, 10);
          await m.lines([
            ['pillai', 'Good evening, kanna. Do sit. It is only just off the boil.', { ...PIL(p), mood: 'calm' }],
            ['vetri', 'There are two cups.', { mood: 'calm' }],
            ['pillai', 'There are always two cups.', { ...PIL(p), mood: 'calm' }],
            [() => cine.near(P(), 12, 1.3, 1.6, { fov: 30 })],
            ['vetri', 'I have not come for tea, sir. I have come for the bottles.', { mood: 'calm' }],
            [() => cine.near(p, 14, 1.2, 1.15, { fov: 30 })],
            ['pillai', 'Returns? After thirty days one loses the right to a refund.', { ...PIL(p), mood: 'sly' }],
            ['vetri', 'There are three hundred children in Crescent One, with a fever.', { mood: 'worry' }],
            [() => cine.near(p, -10, 1.05, 1.15, { fov: 27 })],
            ['pillai', '…Ah.', { ...PIL(p), mood: 'worry' }],
            ['pillai', 'Take them. Please. Take ALL of them. They are not in order, I am afraid. The shelf came down in the wave, and I have not had the… One has not felt like it.', { ...PIL(p), mood: 'sad' }],
            ['pillai', 'Orange caps, for a fever. This year’s. And, kanna. There is something written on the backs. You need not read it.', { ...PIL(p), mood: 'worry' }],
          ]);
        });
        const heard = {}; m.goal('Find this year’s fever syrup'); const res = await bottles(m, SHELF.map(q => ({ ...q })), { title: 'ONE THOUSAND AND NINETY-SIX', ask: 'Orange caps. This year’s. The rest are not for a fever', read: q => { const k = q.d; if (heard[k]) return; heard[k] = 1; }, on: (q, n) => { if (n === 3) m.chat([[.3, 0], ['pillai', 'You are READING them.', { kind: '', actor: p, name: 'Mr. Pillai' }]]); if (n === 6) m.chat([[.3, 0], ['pillai', 'One likes to keep a record. It means nothing. It is a HABIT.', { kind: '', actor: p, name: 'Mr. Pillai' }]]); } }); m.st.wrong = res.wrong; m.goal('');
        await fade(1, .3); P().put(...at(.9, .9), w + PI + .5, y); setTimeout(() => fade(0, .5), 60);
        await m.scene(async () => {
          cine.near(P(), -12, 1.2, 1.62, { fov: 29 });
          await m.lines([
            ['vetri', 'You wrote down every night.', { mood: 'sad' }],
            [() => cine.near(p, 12, 1.1, 1.15, { fov: 28 })],
            ['pillai', 'It was only bookkeeping.', { ...PIL(p), mood: 'calm' }],
            ['vetri', 'Three years. And you never opened ONE.', { mood: 'sad' }],
            [() => cine.near(p, -8, .95, 1.15, { fov: 25 })],
            ['pillai', 'I was never ill, kanna. And if I had got better… nobody would have come.', { ...PIL(p), mood: 'sad' }],
          ]);
          await m.sleep(1);
        });
        await fade(1, .35);
      },
    },
    {
      at: () => { const l = LADP(); return { x: l.l.x, z: l.l.z, y: l.y1, yaw: 0, hour: 21.8, rain: .8 }; }, quiet: 1, run: async m => {
        await clear9(m, 21.8, { rain: .8 }); const R = roof9(m, { empty: 1 }), { at, y, p, w, l } = R, A = (a, b, h) => { const q = at(a, b); return [q[0], y + h, q[1]]; }, [fx, fz] = foot(l), T = [fx + sin(l.yaw) * 2.4, fz + cos(l.yaw) * 2.4]; const b = m.car('boat', T[0], T[1], l.yaw + PI / 2, 0x1d6fa5, { noEnter: 1 }); b.y = DEEP; const cr = bagMesh(m, g => { for (let i = 0; i < 6; i++) { g.box((i % 2 - .5) * .7, .3 + (i / 4 | 0) * .42, -1.5 + (i >> 1) * .5, .6, .38, .44, 0xc99a6b, { id: 2260 + i }); } }); m.tick(() => { cr.position.set(b.x, b.y, b.z); cr.rotation.y = b.yaw; b.vx *= .8; b.vz *= .8; });
        const sack = bagMesh(m, g => { g.egg(0, .3, 0, .3, .34, .24, 0xd9cba6, { n: 10, m: 8, id: 2265 }); g.tube([0, .58, 0], [0, .72, 0], .08, 6, 0xd9cba6, { id: 2265 }); }); { const q = at(-1, -1.9); sack.position.set(q[0], y, q[1]); } P().put(...at(1.6, -.2), w + PI, y); fade(0, .5);
        await m.scene(async () => {
          shoot(A(3, 2.2, 2.2), A(-.2, -.8, 1), 44, A(2.4, 1.9, 2), A(-.2, -.9, 1), 40, 9);
          await m.lines([
            ['vetri', 'That is the last crate. Now you, sir.', { mood: 'calm' }],
            ['pillai', 'No, no. I shall see to things here. One does not simply LEAVE.', { ...PIL(p), mood: 'calm' }],
            ['vetri', 'The water is on the first step. At midnight there will not be a here.', { mood: 'worry' }],
            [() => cine.near(p, 12, 1.1, 1.15, { fov: 28 })],
            ['pillai', 'There are forty thousand people in that building. I have met most of them. I took their houses. They would be quite right to put me out of a window.', { ...PIL(p), mood: 'sad' }],
            [() => cine.near(P(), 12, 1.2, 1.62, { fov: 29 })],
            ['vetri', 'Forty thousand, four hundred and seventeen. She counts to EIGHTEEN, sir. She has counted four times. She will not stop.', { mood: 'calm' }],
            ['pillai', 'You are being kind. It is not the same thing as being asked.', { ...PIL(p), mood: 'sad' }],
            [() => cine.near(P(), -10, 1.05, 1.62, { fov: 26 })],
            ['vetri', 'You are on my ROUND, sir. Every night for three years. I have never lost a parcel yet.', { mood: 'calm' }],
            [() => cine.near(p, -8, 1, 1.15, { fov: 26 })],
            ['pillai', 'And if I refuse the delivery?', { ...PIL(p), mood: 'sly' }],
            ['vetri', 'Then I have to stand here until you change your mind. And three hundred children have to wait for me.', { mood: 'calm' }],
            ['pillai', '…That is blackmail, kanna.', { ...PIL(p), mood: 'shock' }],
            ['vetri', 'That is the POST, sir.', { mood: 'calm' }],
          ]);
          await m.sleep(.7); shoot(A(2.8, -2.4, 1.8), A(.2, -.6, 1), 42); await m.lines([['pillai', 'It is my knees, you see. They do not go down.', { ...PIL(p), mood: 'worry' }], ['vetri', 'Mine do.', { mood: 'calm' }]]);
        });
        await fade(1, .3); setTimeout(() => fade(0, .4), 80); const TK = (t, o2 = {}) => ['pillai', t, { ...PIL(p), kind: '', ...o2 }], V = (t, o2 = {}) => ['vetri', t, { kind: '', ...o2 }];
        m.goal('Carry Mr. Pillai down the ladder'); toast('Lean {s} left, then right, when he is balanced', '', 5); sack.visible = false;
        const r = await carryDown(m, l, DEEP + .75, {
          back: p, kind: { 3: 'solid', 5: 'wobble', 8: 'gap', 9: 'wet' }, say: [
            [V('Fourteen.'), TK('I have never seen it from the back.')],
            [TK('You are bonier than one had imagined.')],
            [V('And you are lighter than the letters, sir.')],
            [TK('Eleven. You were eleven minutes late, the night of the great rain. I thought that something had HAPPENED.')],
            [V('You could have said so.'), TK('One does not like to be a person who waits.')],
            [TK('It was only to be for one night, you know. The island. One night, one letter. I was thirty-four. I wanted a desk near the window.')],
            [V('And did you get it?'), TK('It had a very good view of a wall.')],
            [TK('And after that, one has to be polite for EVER. If one stops for a moment, one can hear it.')],
            [V('Hear what, sir?'), TK('How quiet they were. Forty families. One would think that SOMEBODY would have shouted.')],
            [TK('Five wobbles.'), V('I know, sir. I know all of them.')],
            [TK('I did mean to have it mended. And then I thought: he will come up faster. And so he will be gone sooner.')],
            [V('Three. A nice solid step, three.'), TK('…Yes. I always thought so.')],
            [TK('What will they do to me, kanna?'), V('I do not know, sir. I only do the deliveries.')],
            [V('Mind the step.'), TK('…Thank you. Nobody has ever said that to ME.')],
          ],
        }); m.st.slips = r.slips; m.goal(''); await fade(1, .4); r.off();
      },
    },
    {
      at: () => ({ x: ONE.x + 2, z: ONE.z + 6, y: FL(3), yaw: 0, hour: 22.4, rain: 0 }), quiet: 1, run: async m => {
        await clear9(m, 22.4, { sea: 1.1, rain: 0 }); const W = ward(m), { X, Z, y } = W, pn = W.lie('pintu', 1, { scale: .8 }); W.lie('m2', 2, { scale: .74, tint: { 2: '#5fa8d3' } }); W.lie('m2', 5, { scale: .7, tint: { 2: '#e07a3f' } });
        const C = [['m4', X - 5.6, Z + 1.4, { 2: '#f6f3ec' }], ['w2', X - 4.4, Z + .4, { 2: '#5fa8d3', 1: '#e9e6e0' }], ['m3', X - 3, Z - .6, { 2: '#e0218a' }], ['w5', X + 6.6, Z + 1.4, { 2: '#f2c14e' }], ['m5', X + 7.6, Z + .2, { 2: '#4f7cac' }], ['w4', X + 5.6, Z - 1.2, { 2: '#e0218a' }], ['m1', X - 5.4, Z - 1.6, { 2: '#8a5a34' }]].map(([id, x, z, t], i) => { const a = m.actor(id, x, z, Math.atan2(X + 1 - x, Z + 1.4 - z), { y, tint: t }); a.brain = null; a.fy = y; a.free = 1; a.play(i % 2 ? 'folded' : 'stand', { fade: .01 }); return a; });
        const r = m.actor('rosy', X - .4, Z + 4.4, PI, { y }), k = m.actor('kamala', X + 5.8, Z + 1.8, -1.2, { y }), d = m.actor('m6', X + 2.4, Z + 4.2, PI, { y, ...DR }), p = pillai(m, X + 4.8, Z - 2.6, 0, y); grey(d); wear(d.man, 'specs'); for (const q of [r, k, d, p]) { q.brain = null; q.fy = y; q.free = 1; } P().put(X + 5.8, Z - 3, 0, y); fade(0, .6);
        await m.scene(async () => {
          p.go([[X + 4.2, Z - .4], [X + 3, Z + 1.1]], .8); shoot([X + .2, y + 1.7, Z + 4], [X + 4.4, y + 1.3, Z - 1.4], 46, [X + .6, y + 1.7, Z + 3.6], [X + 3.6, y + 1.3, Z + .4], 38, 8); await m.sleep(3);
          cine.near(C[0], 10, 1.4, 1.62, { fov: 31 }); await m.sleep(1.4); cine.near(C[3], -10, 1.4, 1.55, { fov: 31 }); await m.sleep(1.3); cine.near(p, 10, 1.2, 1.62, { fov: 28 });
          await m.lines([['pillai', '(They are not shouting. I had so hoped that they would shout.)', { ...PIL(p), mood: 'sad' }]]);
          shoot([X + 4.8, y + 1.8, Z + 4.6], [X + 2.2, y + 1.35, Z + 1.4], 42); r.go([[X + 1.7, Z + 1.7]], 1.2); await m.sleep(1.4);
          await m.lines([
            ['rosy', 'You.', { mood: 'angry' }],
            ['pillai', 'Madam.', { ...PIL(p), mood: 'worry' }],
            [() => cine.near(r, 10, 1.15, 1.5, { fov: 28 })],
            ['rosy', 'One thousand and ninety-six bottles. I carried them from Swamy’s with my own HANDS. In the RAIN.', { mood: 'angry' }],
            ['rosy', '…Have you EATEN?', { mood: 'sad' }],
            [() => cine.near(p, -10, 1.05, 1.62, { fov: 26 })],
            ['pillai', 'I beg your pardon?', { ...PIL(p), mood: 'shock' }],
            ['rosy', 'It is a simple QUESTION.', { mood: 'angry' }],
            [() => { C[0].go([[X + .4, Z + 1.5]], 1.4); shoot([X + 4.4, y + 1.9, Z + 4.4], [X + 1.2, y + 1.3, Z + 1.3], 46); }],
            ['m4', 'He can have half of my mat. …HALF. I am not a saint.', { actor: C[0], name: 'Old Hamid', mood: 'calm' }],
            [() => cine.near(k, 12, 1.2, 1.6, { fov: 29 })],
            ['kamala', 'Forty thousand. Four hundred. And EIGHTEEN.', { mood: 'calm' }],
          ]);
          d.go([[X - 1.7, Z + 4.4]], 1.4); shoot([X - 2.6, y + 1.5, Z + 3.2], [X - 1, y + .75, Z + 5.5], 38);
          await m.lines([
            ['pintu', 'It tastes of ORANGES. …Vetri Anna. Is that the bad man?', { actor: pn, mood: 'calm' }],
            [() => cine.near(P(), 10, 1.2, 1.62, { fov: 28 })],
            ['vetri', 'That is number eighteen.', { mood: 'calm' }],
          ]);
          await m.sleep(1); S.rumble(.7); G.cam.add(.5); shoot([X + 11, y + 2.4, Z + 11], [X - 6, y + .6, Z - 4], 50); await m.sleep(1);
          await m.lines([
            ['raman', 'Kanna! All of you! The water has crossed the river. It is on the LAWN. The tower’s feet are getting WET!', { kind: 'phone', mood: 'shock' }],
          ]);
        });
        await fade(1, .4);
      },
    },
  ],
  then() { fade(0, .5); P().put(ONE.x + 6, ONE.z + 20, 0); message('then', 'I have done the arithmetic. If the ground under that tower gets soft, two degrees becomes ninety. Midnight, six metres. We need a WALL, Vetri. Four hundred metres long. In an hour and a half. I have no idea out of WHAT.'); },
});

// ===================================================================== 8. EXCUSE ME
const FRONT = () => ONE.z + 27, G0 = 1.3;
// a wall of sacks along the front of the tower, as high as you have built it (0 to 1)
function sacks(m, z, k0 = 0, W = 40) {
  const X = ONE.x + 4, R = 9, N = Math.floor(W / .78), g = []; for (let r = 0; r < R; r++) { const q = bagMesh(m, b => { for (let i = 0; i < N; i++) for (const d of r < 4 ? [-.24, .24] : [0]) bagShape(b, X - W / 2 + (i + (r % 2 ? .5 : 0)) * .78, G0 + r * .245, z + d + (r % 2 ? .03 : -.03), [0xc9b184, 0xbfa676, 0xd2bd92, 0xb8a27a][(i * 3 + r) % 4], ((i * 7 + r) % 5 - 2) * .02); }); g.push(q); }
  const set = k => g.forEach((q, r) => { const f = clamp(k * R - r); q.visible = f > .02; q.position.y = 0; q.scale.set(1, 1, 1); }); set(k0); const s = solid(m, X, z, W / 2, .5, 0, 0, G0 + R * .245); void s; return { set, X, top: r => G0 + (r ?? R) * .245 };
}
// storm lanterns along the lawn, and the sea on the far side of the wall, which has a height of its own
const lamps8 = (m, L) => { const X = ONE.x, Z = FRONT(); for (const [x, z] of L) { spot(m, [X + x, 3.4, Z + z], [X + x, 1.3, Z + z], -1.2, .13); bagMesh(m, b => { b.cyl(X + x, G0, Z + z, .05, 2, 6, 0x2f3b48, { id: 2290 }); b.box(X + x, G0 + 2, Z + z, .26, .34, .26, 0xffd98a, { id: 2291, glow: 1 }); }); } const F = fx => { for (const [x, z] of L) fx.quad(X + x, 3.45, Z + z, 3, 3, 0, [1, .74, .35], .5 + .06 * sin(G.time * 8 + x)); }; (G.fxq ||= []).push(F); };
const outside = (m, y) => { const g = new THREE.Mesh(new THREE.PlaneGeometry(300, 240, 60, 48).rotateX(-PI / 2), waterMat); g.position.set(ONE.x + 4, y, FRONT() + 6.7 + 120); G.gfx.scene.add(g); m.un.push(() => { g.removeFromParent(); g.geometry.dispose(); }); let to = y; m.tick(dt => { g.position.y = damp(g.position.y, to, 1.6, dt); }); return { set: v => { to = v; }, get y() { return g.position.y; } }; };
const crowd8 = (m, L) => L.map(([id, x, z, yaw, act, t, s]) => { const a = m.actor(id, x, z, yaw, { ...(t ? { tint: { 2: t } } : {}), ...(s ? { scale: s } : {}) }); a.brain = null; if (act) a.play(act, { fade: .01, at: rr(0, 3) }); return a; });
mission({
  id: 'y8', main: 1, scoped: 1, title: 'Excuse Me', sub: 'Forty thousand people, four hundred metres, ninety minutes', pay: 3400, rep: 160, music: 'chase', endText: 'CHAPTER NINE COMPLETE', load: ['zoya', 'then', 'raman', 'rosy', 'kamala', 'rane', 'selvi', 'biju', 'joseph', 'pintu', 'muthu', 'chhaya', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6'],
  giver: () => ({ x: ONE.x + 6, z: ONE.z + 24, name: 'The lawn of Crescent One', icon: '!' }),
  stages: [
    {
      at: () => ({ x: ONE.x + 6, z: FRONT() - 3, yaw: 0, hour: 22.6, rain: 1 }), quiet: 1, run: async m => {
        await fade(1, .25); await clear9(m, 22.6, { sea: 1.36 }); const X = ONE.x, Z = FRONT(); blackout(m, [[X, ONE.z, 75]], .05); lamps8(m, [[10.4, 3.4], [2.4, 3.8], [6.4, -3]]); const pile = bagMesh(m, b => { for (let r = 0; r < 6; r++) for (let i = 0; i < 9 - r; i++) for (let j = 0; j < 4; j++) bagShape(b, X + 13 + (i - (8 - r) / 2) * .8, G0 + r * .25, Z - 3 + j * .5, [0x9aa0ab, 0x8d949f, 0xa6acb5][(i + r + j) % 3], ((i + j) % 3 - 1) * .06); }); void pile;
        const t = m.actor('then', X + 5.4, Z - 1, .4), z = m.actor('zoya', X + 9.4, Z - 1.4, -1), rn = m.actor('rane', X + 11, Z + .6, -1.6), k = m.actor('kamala', X + 3.4, Z + 1.4, 1.2); for (const q of [t, z, rn, k]) q.brain = null; P().put(X + 6.6, Z + .8, 2.4); crowd8(m, [['m1', X - 3, Z - 4, .8, 'look', '#d2342a'], ['w1', X - 4.4, Z - 3, .9, 'hips', '#14a39a'], ['m5', X - 2, Z - 5.4, .6, 'talk1', '#4f7cac'], ['w4', X + 1, Z - 6, .3, 'talk2', '#e0218a'], ['m3', X + 17, Z - 5, -.8, 'folded', '#e0218a']]); fade(0, .5);
        await m.scene(async () => {
          shoot([X + 1.6, 3.2, Z + 5], [X + 7, 2.2, Z - .8], 48, [X + 2.6, 3, Z + 4.4], [X + 7.4, 2.3, Z - .8], 43, 9);
          await m.lines([
            ['then', 'Ground: soft. Tower: two degrees. Sea: six metres, at midnight. If its feet get wet, it lies DOWN.', { mood: 'worry' }],
            ['kamala', 'With forty thousand people in it.', { mood: 'worry' }],
            [() => cine.near(t, 12, 1.35, 1.55, { fov: 30 })],
            ['then', 'A wall. Two metres and a bit. All the way round. I need sandbags. Nine THOUSAND sandbags. There is not one bag of sand in this whole city!', { mood: 'angry' }],
            [() => shoot([X + 9, 3, Z + 3.4], [X + 12.4, 2, Z - 2.4], 44)],
            ['zoya', 'What about cement?', { mood: 'calm' }],
            ['vetri', 'Zoya. …Nine hundred bags a WEEK.', { mood: 'shock' }],
            ['zoya', 'The basement is FULL of it! It failed every test they gave it! You cannot build a tea stall with it!', { mood: 'happy' }],
            [() => cine.near(t, -12, 1.25, 1.55, { fov: 29 })],
            ['then', 'And what does it do when it gets WET?', { mood: 'shock' }],
            [() => cine.near(rn, 10, 1.35, 1.7, { fov: 31 })],
            ['rane', '…It goes as hard as a rock, and it never, ever moves again. It was in all the complaints.', { mood: 'calm' }],
            [() => cine.near(P(), 12, 1.25, 1.62, { fov: 29 })],
            ['vetri', 'Madam. You bought exactly the right thing. You only put it in the wrong PLACE.', { mood: 'sly' }],
            ['rane', 'Where does one stand? …I have never carried anything before. Is it done with the ARMS?', { mood: 'worry' }],
          ]);
        });
        await fade(1, .3); for (const a of [...m.actors]) m.drop(a);
        const WL = sacks(m, Z + 6, .04), y = Z + 1.4, x0 = X + 12.6, ids = [['m3', '#e0218a'], ['rosy'], ['w2', '#5fa8d3'], ['rane'], null, ['kamala'], ['m4', '#f6f3ec'], ['biju'], ['selvi']], A = ids.map((q, i) => { const x = x0 - i * 1.65, zz = y + (i > 5 ? (i - 5) * 1.2 : 0); if (!q) { P().put(x, zz, 0); return null; } const a = m.actor(q[0], x, zz, 0, q[1] ? { tint: { 2: q[1] } } : {}); a.brain = null; a.want = 0; return a; });
        crowd8(m, [['w1', X + 14.6, y - 2.4, -.6, 'talk1', '#14a39a'], ['m1', X + 15.6, y - .6, -1.4, 'look', '#d2342a'], ['w4', X - 5, y + 1, 1.2, 'happy', '#f2c14e'], ['m5', X - 6, y + 2.4, 1.4, 'talk2', '#4f7cac']]); fade(0, .4);
        const sh = { f(dt, c) { const q = P(); c.position.set(q.x - 1.2 + sin(G.time * .3) * .6, 3.5, q.z + 6.2); c.lookAt(q.x - .1, 2.05, q.z); c.fov = 47; } }; G.cam.shot = sh; m.un.push(() => { if (G.cam.shot === sh) G.cam.shot = null; });
        play('comic'); m.goal('Pass it on! Catch, turn, and throw'); toast('Press {x} when the ring is green', '', 5);
        await chain(m, A, 4, { n: 26, bpm: [58, 96], meter: 'The wall', on: (n, N) => { WL.set(.04 + .5 * n / N); if (n === 5) m.chat([[.1, 0], ['rane', 'I have a BLISTER. …How interesting.', { kind: '', actor: A[3] }]]); if (n === 11) m.chat([[.1, 0], ['rosy', 'SING, somebody! In my day nobody carried anything without a SONG!', { kind: '', actor: A[1] }]]); if (n === 17) m.chat([[.1, 0], ['kamala', 'All four sides, Vetri! It goes right ROUND! They are passing them down the STAIRS!', { kind: '', actor: A[5] }]]); if (n === 22) m.chat([[.1, 0], ['m4', 'Eighty years old, and I am a CONVEYOR BELT!', { kind: '', actor: A[6], name: 'Old Hamid' }]]); } });
        S.win(); m.goal(''); word('A WALL!', X + 2, 5, Z + 6, '#7dffa8', 2.2); await m.sleep(1.2); await fade(1, .35);
      },
    },
    {
      at: () => ({ x: ONE.x + 6, z: FRONT() + 2, yaw: 0, hour: 23.4, rain: 1 }), quiet: 1, music: 'tense', run: async m => {
        await clear9(m, 23.4, { sea: 1.4 }); const X = ONE.x, Z = FRONT(); blackout(m, [[X, ONE.z, 75]], .05); lamps8(m, [[10.6, 1], [2, 1.4], [6.4, -2]]); const OS = outside(m, 2.5); void OS; const WL = sacks(m, Z + 6, 1); void WL; const hm = m.actor('m4', X + 7.6, Z + 3.4, .2, { tint: { 2: '#f6f3ec' } }), r = m.actor('rosy', X + 3.8, Z + 2.8, .6), t = m.actor('then', X + 5.4, Z + 4.2, 0), k = m.actor('kamala', X + 9.6, Z + 1.8, -.6); for (const q of [hm, r, t, k]) q.brain = null; P().put(X + 5.8, Z + 1.6, .2); crowd8(m, [['m1', X - 1, Z + 3, .4, 'look', '#d2342a'], ['w1', X - 2.4, Z + 2.4, .9, 'hips', '#14a39a'], ['selvi', X + 13, Z + 3, -.4, 'point'], ['biju', X + 14.4, Z + 2, -.8, 'talk1']]); fade(0, .5);
        let jets = 0; m.tick(dt => { if (jets && Math.random() < dt * 14) G.fx.splash(X + rr(-8, 16), rr(1.8, 3), Z + 5.3, rr(.5, 1)); });
        await m.scene(async () => {
          shoot([X + 12, 3.4, Z - 2.4], [X + 6, 2.2, Z + 4], 46, [X + 11, 3.2, Z - 1.6], [X + 6, 2.3, Z + 4.4], 41, 8);
          await m.lines([['then', 'Four hundred metres! Two metres twenty! It is the ugliest thing I have ever LOVED!', { mood: 'happy' }]]); jets = 1; S.splash(1); S.rumble(.5); G.cam.add(.6);
          await m.lines([
            [() => cine.near(t, 10, 1.35, 1.55, { fov: 31 })],
            ['then', 'HOLES! We were in a HURRY! Plug them with something! ANYTHING! Has nobody got any THINGS?', { mood: 'shock' }],
            [() => shoot([X + 10.6, 3, Z - .4], [X + 5, 2.1, Z + 3.2], 42)],
            ['vetri', 'Aunty. The LORRY.', { mood: 'shock' }],
            ['rosy', 'Eleven streets of rubbish! I KNEW there was a reason! Bring it DOWN! Bring all of it down!', { mood: 'happy' }],
            [() => cine.near(hm, 12, 1.25, 1.62, { fov: 28 })],
            ['m4', '…Take the door. Go on. My girl is forty-four. I should think she is TALL enough.', { actor: hm, name: 'Old Hamid', mood: 'sad' }],
          ]);
        });
        m.goal('Stop the holes with whatever fits'); toast('Choose the thing with the same shape as the hole', '', 5);
        await plug(m, HOLES, { at: Math.max(5.6, 7 + m.fails), soak: Math.max(.6, 1 - m.fails * .15), last: 'shoe', names: { door: 'Hamid Bhai’s front door. All the birthdays', sign: 'The Udan signboard. By morning, or it is free', bed: 'Biju’s mattress. It has seen things', rug: 'Saroja Aunty’s wedding carpet', tv: 'Selvi’s television. One channel', pot: 'The big pressure cooker. Serves sixty', clock: 'The garage clock. It has never been right', shoe: 'A gentleman’s shoe, black. Not a speck of mud on it' }, on: (kd, n) => { if (kd === 'sign') m.chat([[.1, 0], ['rosy', '“Udan”. It means flight. …It can fly when it is FINISHED.', { kind: '', actor: r }]]); if (kd === 'clock') m.chat([[.1, 0], ['biju', 'It is RIGHT, boss! Twice a day! And NOW!', {}]]); void n; }, open: kd => { if (kd === 'shoe') m.chat([[.1, 0], ['then', 'One more! A little one! About THIS big! And we have run out of THINGS!', { kind: '', actor: t }]]); } });
        m.goal(''); jets = 0; await fade(1, .3);
        const p = pillai(m, X + 7.2, Z + 4.4, 0); p.brain = null; P().put(X + 5.2, Z + 3.2, .9); setTimeout(() => fade(0, .5), 60);
        await m.scene(async () => {
          shoot([X + 9.4, 1.9, Z + 2.2], [X + 6.6, 1.75, Z + 4.4], 42, [X + 8.8, 1.8, Z + 2.6], [X + 6.8, 1.75, Z + 4.4], 36, 8);
          await m.lines([
            ['vetri', 'Sir. That was your SHOE.', { mood: 'shock' }],
            [() => cine.near(p, 10, 1.15, 1.62, { fov: 28 })],
            ['pillai', 'It was a size eight hole.', { ...PIL(p), mood: 'calm' }],
            ['vetri', 'You are standing in the mud.', { mood: 'worry' }],
            ['pillai', '…So I am. It is quite COLD. How do all of you bear it?', { ...PIL(p), mood: 'shock' }],
            [() => cine.near(t, -10, 1.3, 1.55, { fov: 30 })],
            ['then', 'It has stopped. It is HOLDING! We have done it with ten whole minutes to…', { mood: 'happy' }],
          ]);
          S.horn(X, Z + 90, 'boat'); S.rumble(.8); await m.sleep(.8); shoot([X + 6, 5.4, Z + 1], [X, 6, Z + 90], 44, [X + 6, 5.8, Z + 3], [X, 7, Z + 90], 34, 5);
          await m.lines([['selvi', 'That is NOT ten minutes! Vetri! That is NOW!', { mood: 'shock', kind: 'phone' }]]);
        });
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: ONE.x + 4, z: FRONT() + 4.6, yaw: 0, hour: 23.98, rain: 1 }), quiet: 1, music: 'chase', run: async m => {
        await clear9(m, 23.98, { sea: 1.42 }); const X = ONE.x, Z = FRONT(); blackout(m, [[X, ONE.z, 85]], .05); lamps8(m, [[12.4, 2.4], [4, 1.8], [-4.4, 2.4]]); const OS = outside(m, 2.5); const WL = sacks(m, Z + 6, 1, 52); P().put(X + 4, Z + 4.9, 0); P().locked = true; P().stay = true; const ids = [['muthu'], ['w2', '#5fa8d3'], ['m3', '#e0218a'], ['zoya'], ['rane'], ['raman'], null, ['rosy'], ['kamala'], ['m4', '#f6f3ec'], ['biju'], ['w5', '#f2c14e'], ['m5', '#4f7cac'], ['chhaya']], A = ids.map((q, i) => { const x = X + 4 - (i - 6) * 1.12; if (!q) return null; const a = m.actor(q[0], x, Z + 4.9, 0, q[1] ? { tint: { 2: q[1] } } : {}); a.brain = null; a.want = 0; return a; }).filter(Boolean); crowd8(m, [['w1', X - 6, Z + 3, .2, 'look', '#14a39a'], ['m1', X + 14.6, Z + 3, -.2, 'look', '#d2342a']]); const E = new Elephant(X - 9.5, Z + 2.2, 0); E.hold = 1; m.un.push(() => E.remove());
        const hold = a => { a.man.layer('hold', 'surrender', 'arms', { k: 8 }); }; let wv = null, big = 0; m.un.push(() => { P().locked = false; P().stay = false; P().man.layer('hold', null); });
        const wave = (z, h) => { wv?.drop(); wv = new Wave(m, { z, h, x0: X - 130, x1: X + 130, lvl: .6 }); return wv; }; fade(0, .4);
        const view = { k: 0, f(dt, c) { this.k += dt; c.position.set(X + 11.6 + sin(this.k * .2), 4.4, Z + .2); c.lookAt(X + 1.6, 2.7, Z + 8.6); c.fov = 52; } }; G.cam.shot = view; m.un.push(() => { if (G.cam.shot === view) G.cam.shot = null; });
        await m.scene(async () => { G.cam.shot = null; shoot([X - 6, 3, Z + 1.8], [X + 5, 2.5, Z + 5], 46, [X - 4.6, 2.8, Z + 2.2], [X + 5, 2.5, Z + 5], 42, 7); await m.lines([['raman', 'Take my hand, kanna. And hers. When it comes, we LEAN.', { mood: 'worry' }], ['rosy', 'And BREATHE in between! You are no use to anybody BLUE!', { mood: 'angry' }]]); for (const a of A) hold(a); P().man.layer('hold', 'surrender', 'arms', { k: 8 }); });
        G.cam.shot = view; const st = m.meter('arms', 'Your arms', 1), wl = m.meter('wall', 'The wall', 1); let arms = 1, wall = 1, phase = '', pt = 0; const pr = ['x', 'HOLD!'], pn = ['x', 'Let go, and breathe'];
        // the sea comes up to the wall and leans on it. so do we
        const surge = async (h, T, warn, noWin) => {
          const w = wave(Z + 70, h); let hit = 0, t = 0; phase = 'come'; S.rumble(.6); m.goal('Here it comes…');
          return m.until(dt => {
            t += dt; pt += dt; if (!hit) { w.z -= dt * (62 / warn); if (w.z <= Z + 9.5) { hit = 1; t = 0; phase = 'hold'; smash(X + 4, Z + 8, 24, 3, { word: ['DHOOOM!', 'BHADAAAM!', 'DHOOOSSSH!'][Math.min(2, big)], s: 2.4 }); m.goal('HOLD THE WALL!'); } } else { w.z = Z + 9.4 + sin(t * 5) * .4; OS.set(3.05); if (Math.random() < dt * 16) G.fx.splash(X + rr(-14, 20), 3.7, Z + 6, rr(.6, 1.6)); if (Math.random() < dt * 3) { G.cam.add(.25); emit('buzz', 60); } }
            const on = I.actHold; if (on) arms = Math.max(0, arms - dt * (hit ? .13 : .2)); else arms = Math.min(1, arms + dt * .34); if (hit) { if (!on || arms <= 0) wall -= dt * (arms <= 0 ? .16 : .24); else wall = Math.min(1, wall + dt * .02); }
            hud.extra = hit ? pr : arms < .7 && on ? pn : pr; st.v = arms; st.c = arms < .3 ? 'bad' : arms < .6 ? 'warn' : ''; wl.v = wall; wl.c = wall < .35 ? 'bad' : wall < .65 ? 'warn' : ''; for (const a of A) a.lift = hit && on ? -.02 : 0; P().man.layer('push', on ? 'give' : null, 'arms');
            if (noWin && hit && (arms <= .02 || t > T)) return true; if (wall <= 0) { m.fail('The wall gave way. Breathe between the waves'); return true; } return hit && t > T;
          }).then(() => { hud.extra = null; if (!noWin) { OS.set(2.5); w.z = Z + 30; const u = m.tick(dt => { w.z += dt * 14; w.k = Math.max(.1, w.k - dt * .5); if (w.k <= .11) { u(); w.drop(); } }); S.ok(); word(['HA!', 'STILL HERE!'][big] || 'HA!', X + 4, 5.4, Z + 6, '#7dffa8', 2); } big++; });
        };
        hud.few = 'x'; m.un.push(() => { hud.few = ''; }); m.board = { kind: 'hold', get ph() { return phase; }, get arms() { return arms; } };
        toast('Hold {x} while the wave is on the wall. Let go in between, and breathe', '', 6);
        await surge(4.6, 4.2, 4); phase = 'rest'; m.goal('Breathe'); m.chat([[.2, 0], ['zoya', 'Is that IT? I have had worse from my LANDLORD!', { kind: '' }]]); await m.until(dt => { arms = Math.min(1, arms + dt * .34); st.v = arms; return (pt += dt) && arms > .97; }); await m.sleep(1.4);
        await surge(6, 5.6, 3.4); phase = 'rest'; m.goal('Breathe'); m.chat([[.2, 0], ['then', 'Tide says midnight! That was only the one that knocks at the DOOR!', { kind: '' }]]); await m.until(dt => { arms = Math.min(1, arms + dt * .3); st.v = arms; return arms > .97; }); await m.sleep(1.2);
        await surge(8.4, 9, 3.2, 1); phase = ''; m.board = null; hud.extra = null; m.noMeter('arms'); m.noMeter('wall'); m.goal('');
        // two thousand of the politest machines in the world
        G.slow = .35; await m.scene(async () => {
          G.cam.shot = null; const a = A.find(q => q.id === 'raman'); cine.near(P(), 14, 1.3, 1.62, { fov: 30 }); await m.lines([['vetri', 'Appa, I cannot… I cannot HOLD it!', { mood: 'shock' }], [() => a && cine.near(a, -12, 1.3, 1.66, { fov: 30 })], ['raman', 'Nobody can, kanna. That was never the POINT.', { mood: 'calm' }]]); G.slow = 1;
          const R = []; for (let i = 0; i < 26; i++) R.push(new Pal(m, X + 34 + i * 1.5, Z + 3.4, -PI / 2, { mark: 0 })); eyes(R); let go = 1, n = 0; m.tick(dt => { if (go) R.forEach((q, i) => { const tx = X - 9 + i * 1.12; if (q.x > tx) q.x = Math.max(tx, q.x - dt * 17); else q.yaw += (0 - q.yaw) * Math.min(1, dt * 6); q.v = q.x > tx ? 9 : 0; q.place(dt); }); }); void n;
          shoot([X + 11, 3.3, Z + .2], [X + 24, 1.7, Z + 3.4], 46, [X + 8, 3.1, Z], [X + 16, 1.7, Z + 3.4], 48, 4); S.ding?.();
          await m.lines([['leela', 'Hold hands, my darlings. All of you. ALL two thousand.', { kind: 'phone', mood: 'calm' }]]); await m.sleep(1.6); shoot([X - 7, 2.3, Z + 1], [X + 4, 1.8, Z + 3.6], 44, [X - 5.6, 2.2, Z + 1.2], [X + 5, 1.9, Z + 3.8], 40, 8);
          await m.lines([
            ['leela', 'Attention, please. This is a message for the SEA.', { kind: 'phone', mood: 'calm' }],
            ['unknown', 'EXCUSE ME. EXCUSE ME. EXCUSE ME. EXCUSE ME.', { actor: { head: v => v.set(X + 3, 2.6, Z + 3.4) }, name: 'Two thousand Pals' }],
          ]);
          word('EXCUSE ME', X - 4, 3.2, Z + 3.4, '#e0218a', 1.3); word('EXCUSE ME', X + 4, 3.6, Z + 3.4, '#6a1b9a', 1.3); word('EXCUSE ME', X + 11, 3.2, Z + 3.4, '#e0218a', 1.3); S.rumble(1);
          shoot([X + 15, 6.4, Z + 1], [X + 2, 2.6, Z + 7], 50, [X + 12, 4.4, Z + 3], [X + 2, 3.4, Z + 6.6], 34, 8); OS.set(3.5); await m.sleep(3.2);
          await m.lines([['then', 'It is at the top. It is at the very TOP. One more CENTIMETRE and…', { mood: 'shock' }]]); play('tender'); S.bell?.(); await m.sleep(1.4); shoot([X + 5.4, 3.9, Z + 4.6], [X + 1.4, 3.42, Z + 7.6], 26); await m.sleep(1.6);
          await m.lines([['then', '…It has stopped.', { mood: 'calm' }], ['then', 'It is THINKING about it.', { mood: 'worry' }]]); OS.set(1.2); const w = wv, u = m.tick(dt => { if (w) { w.z += dt * 9; w.k = Math.max(.06, w.k - dt * .25); } }); void u; await m.sleep(1.8);
          await m.lines([[() => shoot([X + 13, 4.2, Z + .8], [X + 3, 2.4, Z + 8], 46, [X + 14, 6, Z - 1], [X + 3, 2, Z + 10], 50, 7)], ['unknown', 'Thank you! Mind the step! Ding!', { actor: { head: v => v.set(X + 6, 2.6, Z + 3.4) }, name: 'One small Pal' }]]); S.win(); for (const q of A) { q.man.layer('hold', null); q.play(pick(['happy', 'dance1', 'elated', 'dance2'])); } P().man.layer('hold', null); P().man.layer('push', null); P().man.play('elated'); await m.sleep(2.6);
        });
        P().locked = false; P().stay = false; await fade(1, .6);
      },
    },
    {
      at: () => ({ x: ONE.x + 6, z: FRONT() - 2, yaw: 0, hour: 5.9, rain: 0 }), quiet: 1, music: 'tender', run: async m => {
        await clear9(m, 5.9, { rain: 0, sea: .2, mud: .3 }); G.storm = 0; const X = ONE.x, Z = FRONT(); sacks(m, Z + 6, 1); const a = m.actor('raman', X + 4.4, Z + 1, .5), t = m.actor('then', X + 6, Z + 2.4, 3), r = m.actor('rosy', X + 8.4, Z + .4, -.9), k = m.actor('kamala', X + 9.8, Z + 2, -1.6), pn = m.actor('pintu', X + 7, Z + .2, -.4, { scale: .8 }); for (const q of [a, t, r, k, pn]) q.brain = null; P().put(X + 5.8, Z - .2, .3); crowd8(m, [['m4', X + 1, Z + 3.4, 0, 'sit', '#f6f3ec'], ['w2', X - .6, Z + 3.6, .1, 'sit', '#5fa8d3'], ['m1', X - 3, Z + 1, .4, 'stretch', '#d2342a'], ['w5', X + 13, Z + 3, -.6, 'hips', '#f2c14e'], ['rane', X + 14.6, Z + 3.6, -.9, 'look']]); fade(0, .9);
        await m.page(async () => {
          shoot([X + 40, 30, Z + 60], [X, 34, ONE.z], 46, [X + 36, 26, Z + 54]); await m.panel(1.5, 2.5, 60, 46, 'In the morning the sea was exactly where it belongs. It looked as if butter would not melt in its mouth.', 7);
          shoot([X + 9, 2.4, Z + 12], [X + 3, 2.2, Z + 6], 44, [X + 7, 2.4, Z + 11]); await m.panel(63, 2.5, 35.5, 46, 'The wall was as hard as rock. It is still there. It has a front door in it.', 6, { cy: 1 });
          shoot([X + 1, 2.2, Z - 2.2], [X + 6.6, 2.1, Z + 1.6], 46, [X + 1.8, 2.2, Z - 1.6]); await m.panel(1.5, 50.5, 97, 47, 'Forty thousand people came down sixteen floors, and asked each other whether anybody had seen their shoes.', 7);
        });
        await m.scene(async () => {
          cine.near(pn, 10, 1.4, 1.2, { fov: 32 });
          await m.lines([
            ['pintu', 'Vetri Anna! WHY does it stop? WHERE does it go? If two thousand robots push, is that MORE than one moon? Can I have an egg?', { actor: pn, mood: 'happy' }],
            [() => cine.near(r, 12, 1.35, 1.5, { fov: 30 })],
            ['rosy', '…He is asking QUESTIONS. Oh, thank God. Somebody make him STOP.', { mood: 'happy' }],
            [() => { a.want = 0; cine.two(a, t, { d: 2.8 }); }],
            ['raman', 'Then. Come and look at this. Is my spirit level drunk?', { mood: 'worry' }],
            ['then', 'It says ONE degree. It was two. …The tower is STRAIGHTER. How can it be straighter?', { mood: 'shock' }],
            [() => shoot([X + 26, 3, Z + 34], [X, 30, ONE.z], 50, [X + 24, 3, Z + 31], [X, 34, ONE.z], 46, 6)],
            ['raman', 'It never had anybody in it before.', { mood: 'calm' }],
            [() => cine.near(k, -12, 1.3, 1.6, { fov: 30 })],
            ['kamala', 'Forty thousand, four hundred and sixteen. Seventeen. …Oh, for heaven’s SAKE.', { mood: 'worry' }],
            [() => cine.near(P(), 12, 1.15, 1.62, { fov: 27 })],
            ['vetri', 'Which one?', { mood: 'worry' }],
            ['kamala', 'You KNOW which one.', { mood: 'sad' }],
          ]);
        });
        await fade(1, .4); const W = ward(m), { y } = W; P().put(X + 4.2, ONE.z + 4.2, .4, y); blackout(m, [[X, ONE.z, 90]], 0); G.base = 1; setTimeout(() => fade(0, .5), 80); const bl = bagMesh(m, b => { b.box(X + 5.4, y, ONE.z + 5.6, .62, .3, .42, 0x4f7cac, { id: 2280 }); b.box(X + 5.4, y + .3, ONE.z + 5.6, .3, .015, .2, 0xf6f3ec, { id: 2281 }); b.box(X + 6.2, y, ONE.z + 5.5, .13, .11, .32, 0x23232b, { id: 2282 }); }); void bl;
        await m.scene(async () => { shoot([X + 3.2, y + 1.7, ONE.z + 3.4], [X + 5.6, y + .2, ONE.z + 5.6], 44, [X + 3.8, y + 1.5, ONE.z + 4], [X + 5.6, y + .2, ONE.z + 5.6], 34, 6); await m.sleep(1.4); await m.lines([['vetri', 'He has folded the blanket. …He has left one shoe.', { mood: 'sad' }]]); });
        await letter(m, ['Dear Vetri,', 'Thank you for the lift. An old man gave me half of his mat. It was the best night I have had in *thirty years*.', 'I have taken the letters. You see, once they are delivered, it is *over*. And nobody will ever have a reason to climb up again.', 'They are mine to carry until midnight on the *ninth of July*.', '*V. P.*'], { head: '✉' });
        await m.scene(async () => { cine.near(P(), 12, 1.15, 1.62, { fov: 27 }); await m.lines([['vetri', '“V. P.” …All this time I thought that it was his NAME.', { mood: 'worry' }]]); await m.sleep(.8); });
        await fade(1, .6);
      },
    },
  ],
  then() { G.s.ch9 = 1; G.lockHour = false; G.hour = 6.4; G.rain = G.rainTo = 0; G.storm = 0; fade(0, .6); P().put(ONE.x + 6, ONE.z + 21, 0); bikeAt(ONE.x + 9, ONE.z + 22, PI / 2); message('kamala', 'Eleven streets of mud, forty thousand people, and not one of them is missing. I have written it down. I have written it in INK.'); message('rosy', '“Until Tuesday”, I wrote. It is Saturday. We are opening EARLY. Bring a broom.'); toast('Chapter Ten begins at Udan Couriers', 'gold', 7); },
});
void narrate; void shout; void hud; void cos; void lerp; void damp; void I; void U; void Wave; void smash; void Pal; void eyes; void Elephant; void chain; void bagShape; void plug; void HOLES; void lightUp; void darker; void carryDown; void bottles; void pillai; void street9; void play;
