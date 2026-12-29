// Chapter 8, Not One Single Lamp: one night, one dark city, one ship, and a law about light that everybody had forgotten.
import { G, rr, pick, emit } from './state.js';
import { mission, cine, message } from './story.js';
import { live } from './marks.js';
import { toast, word, narrate, fade, shout, hud, choose } from './hud.js';
import { S, play } from './sfx.js';
import { I } from './input.js';
import { ground, land } from './phys.js';
import { nearest, place } from './map.js';
import { life } from './life.js';
import { clamp, lerp, damp, wrap } from './people.js';
import { stand, bikeAt } from './ch1.js';
import { npc, meet } from './tales.js';
import { P, here, night, quiet, letter, bagMesh, solid, spot, hyp } from './kit.js';
import { aboard, ashore } from './sea.js';
import { blackout, darker, lightUp, keepLit, ping, lamp2, coast, LAMPS, NIGHT, sheets } from './dark.js';
import { darkWalk } from './grope.js';
import { ship, DECK } from './bigship.js';
import { HUB } from './naya.js';
import { isle } from './isle.js';
import { ladderRoof, foot } from './ch1.js';
import { become, me } from './kayal.js';
import { saucepans, crossing } from './beams.js';
import { steer, stacks } from './helm.js';
import { seabed, tide } from './flood.js';
import { Pal, eyes } from './bots.js';
import { circuit, CIRCUITS } from './wires.js';
import { oneLine } from './cable.js';
import { room } from './rooms.js';
import { forklift } from './lift.js';
import { carryFlame } from './flame.js';
import { auction } from './sale.js';
import { pillai } from './ch4.js';
import { wear, bare, disguise } from './wear.js';
import { route } from './map.js';
import { giveRider } from './life.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, phone = { kind: 'phone' }, Y0 = 1.3;
const shoot = (p, at, fov, q, at2, f2, t) => cine.set({ p, at, fov }, q ? { p: q, at: at2 || at, fov: f2 || fov - 4 } : null, t || 7);
// every stage of this night starts like this: the hour, the streets that are lit by now, and nobody on the road
const HL = () => [HUB.x, HUB.z + 12, 70];
const gloom = (m, h, L = [], d = 0, dens = 0) => { night(m, h); blackout(m, L, d); quiet(m, dens); life.traffic = dens * .5; if (!m.hushed) { m.hushed = 1; } };
const DOOR = () => live.light.door, JY = () => land(DOOR()[0], DOOR()[1] - 2);
const candle = (m, x, y, z, k = 1) => { const F = fx => { const f = .85 + .15 * sin(G.time * 13 + x) * sin(G.time * 7.3); fx.quad(x, y, z, 2.6 * k * f, 2.6 * k * f, 0, [1, .62, .22], .8); fx.quad(x, y, z, .5 * k, .7 * k, 0, [1, .95, .7], 1); }; G.fxq.push(F); const off = () => { const i = G.fxq.indexOf(F); if (i >= 0) G.fxq.splice(i, 1); }; m.un.push(off); spot(m, [x, y + 2.2, z], [x, y - 2, z], .1, .48 * k); return off; };

// ===================================================================== 1. I CAN HEAR IT
export const SHIP = { x: 300, z: 690, yaw: 1.15 };
const ROCKS = [[392, 452, 4], [368, 478, 3.4], [410, 492, 4.4], [352, 512, 4.2], [384, 524, 3.2], [326, 532, 3.6], [414, 540, 4], [360, 556, 4.6], [390, 578, 3.6], [330, 584, 4], [302, 566, 3.4], [356, 610, 3.4], [420, 606, 4], [282, 610, 3.8], [330, 632, 3]];
export const teeth = (m, L = ROCKS) => { bagMesh(m, b => { for (const [x, z, r] of L) { const n = 3 + (x % 3); for (let i = 0; i < n; i++) { const a = i * 2.3 + x, d = i ? r * .55 : 0, h = (i ? .5 : 1) * r * (.75 + (z % 5) * .09); b.lathe(x + sin(a) * d, -2, z + cos(a) * d, [[r * (i ? .5 : .85), 0], [r * (i ? .42 : .62), h * .55 + 2], [r * .22, h + 2], [0, h + 2.25]], 7, i % 2 ? 0x5b5168 : 0x6b6078, { id: 1830 + i % 3 }); } } }); for (const [x, z, r] of L) solid(m, x, z, r * .72, r * .72, .4, -4, 4); const F = fx => { for (const [x, z, r] of L) if (hyp(x - P().x, z - P().z) < 60) { const k = 1 + .08 * sin(G.time * 1.6 + x); fx.quad(x, .32, z, r * 2.7 * k, r * 2.7 * k, 3, [.85, .95, 1], .35, { flat: 0 }); } }; G.fxq.push(F); };
const FOLK = [
  { id: 'w1', x: 256, z: 236, nm: 'Saroja', tint: { 2: '#e0218a' }, snd: S.anklet, hi: 'Vetri? From the wedding! I am wearing ankle bells. I thought: somebody will hear a dancer.' },
  { id: 'm4', x: 214, z: 176, nm: 'Old Hamid', tint: { 2: '#f1ece0' }, snd: (x, z) => S.moo(x, z), hi: 'That was me. Lakshmi is at home. I was calling her so that she would call ME.' },
  { id: 'pintu', x: 232, z: 142, nm: 'Pintu', snd: S.bike, hi: 'I have a bicycle bell! I do not have the bicycle. It is somewhere. It is VERY dark, Vetri Anna.' },
  { id: 'rosy', x: 276, z: 132, nm: 'Rosy Aunty', snd: S.cooker, every: 3, hi: 'I was COOKING. The lights went, so I walked. I brought the cooker. Do not TOUCH it, it is hot.' },
  { id: 'biju', x: 314, z: 156, nm: 'Biju', snd: (x, z) => S.trumpet(x, z, .6), hi: 'Oh, thank God. I only know the one tune. I was starting to hate it.' },
  { id: 'm6', x: 322, z: 204, nm: 'The parrot man', snd: S.squawk, tint: { 2: '#2f9e5b' }, hi: 'Say good evening, Raja. …He says a password. I am so sorry.' },
  { id: 'w2', x: 356, z: 222, nm: 'Mrs. Fernandes', snd: (x, z) => S.bell(x, z), hi: 'I took the bell off the church. I will put it BACK, young man.' },
];
mission({
  id: 'd1', main: 1, scoped: 1, title: 'I Can Hear It', sub: 'A city with no lights, and a ship with none either', pay: 2300, rep: 116, music: 'stealth', endText: 'LISTEN', load: ['joseph', 'rosy', 'biju', 'pintu', 'w1', 'w2', 'm4', 'm6', 'guard'],
  giver: () => ({ x: DOOR()[0], z: DOOR()[1] - 3, name: 'Joseph Thatha', icon: 'J' }),
  stages: [
    {
      at: () => ({ x: DOOR()[0] + 1, z: DOOR()[1] - 5, yaw: 0, hour: NIGHT.d1, rain: 0 }), quiet: 1, run: async m => {
        gloom(m, NIGHT.d1, [], .35);
        await m.off();
        const [dx, dz] = DOOR(), j = npc(m, 'joseph', [dx, dz - 2.4], PI, 'Joseph Thatha'); candle(m, dx - .5, JY() + 1.25, dz - 2.9);
        await meet(m, j, [
          ['joseph', 'That is my last match. If you are a wave, say nothing.', { mood: 'worry' }],
          ['vetri', 'It is Vetri. Thatha, what happened to the lamp?', { mood: 'worry' }],
          ['joseph', 'Four men came at tea time. Clean shoes. They took the glass away “for a polish”. They gave me a RECEIPT. They had been to my brother’s island first.', { mood: 'angry' }],
          ['joseph', 'Forty years, kanna. I have sat here with fever. I have sat here with a goat. The night the oil ran dry, I sat here with a candle. I have never once sat here in the DARK.', { mood: 'sad' }],
          [() => { S.cooker(dx - 90, dz - 40); cine.over(P(), j, { fov: 32 }); }],
          ['vetri', 'What was that?', { mood: 'shock' }],
          ['joseph', 'People. When the lights go, everybody in Harbour walks to the lighthouse. Their grandmothers told them to. Tonight they are walking, and there is no light at the end of it.', { mood: 'worry' }],
          ['joseph', 'They are down by the old fort, going round and round. You cannot SHOW them the way. But you can still whistle, no?', { mood: 'calm' }],
        ]);
        await fade(1, .35);
      },
    },
    {
      at: () => ({ x: 290, z: 222, yaw: -PI / 2, hour: NIGHT.d1, rain: 0 }), quiet: 1, run: async m => {
        gloom(m, NIGHT.d1, [], .84);
        darker(.84, true);
        m.noBike = 1;
        const n = nearest(290, 222); P().put(n.x, n.z, Math.atan2(-n.dx, -n.dz), Y0); G.cam.snap(Math.atan2(-n.dx, -n.dz));
        G.bike.hide = true; m.un.push(() => { G.bike.hide = false; });
        fade(0, .8);
        const [dx, dz] = DOOR();
        toast('{x} whistle. The sound shows you what is there', '', 7);
        candle(m, dx - .5, JY() + 1.25, dz - 2.9, 1.4);
        const F = FOLK.map(f => { const q = nearest(f.x, f.z); const o = (q.e?.hw || 3) + .9; return { ...f, x: q.x + (q.dz || 0) * o, z: q.z - (q.dx || 0) * o }; });
        const L = await darkWalk(m, {
          folk: F, home: [dx - 1, dz - 4.5, 4], drains: [[238, 238], [210, 158], [254, 136], [296, 144], [317, 180], [342, 213], [372, 232], [396, 244]].map(([x, z], i) => { const q = nearest(x, z), o = i % 2 ? .9 : -.9; return [q.x + q.dz * o, q.z - q.dx * o]; }),
          goal: (k, N) => { if (k === N) { m.unmark(); m.goal('Everybody is here. Bring them to the lighthouse'); m.mark('go', dx - 1, dz - 4.5, { gps: false }); play('tender'); } else m.goal(`Listen for them. ${k} of ${N} are holding on`); },
          each: (a, k) => { if (k === 4) m.chat([[2.4, 0], ['rosy', 'WHO is standing on my sari? There are nine hundred metres of beach!', { kind: '', actor: a.who === 'rosy' ? a : undefined }]]); if (k === 6) m.chat([[3, 0], ['pintu', 'If we are a train, I am the engine’s ASSISTANT.', { kind: '' }]]); },
        });
        m.un.push(() => { for (const a of L) a.man.layer('hold', null); });
        await fade(1, .35);
        L.forEach((a, i) => { a.x = dx - 4.5 + (i % 4) * 1.5; a.z = dz - 4.6 - (i >> 2) * 1.5; a.y = JY(); a.yaw = .2; a.free = 0; });
        darker(.35, true);
        const j = m.actor('joseph', dx, dz - 2.4, PI); P().put(dx + .6, dz - 4.4, -.2);
        fade(0, .4);
        await m.scene(async () => {
          shoot([dx - 7.5, JY() + 2.9, dz - 9], [dx - 1, JY() + 1.1, dz - 3.4], 42, [dx - 6.4, JY() + 2.6, dz - 8.4]);
          await m.lines([
            ['joseph', 'Seven! And one cooker. Come in, come in, mind the step, there is no light, it is a LIGHTHOUSE.', { mood: 'happy' }],
            [() => cine.near(L[3], 12, 1.4, 1.5, { fov: 30 })],
            ['rosy', 'It is not only Harbour. I rang my cousin in Naya, I rang the hills. Everything. Like somebody closed a drawer.', { actor: L[3], mood: 'worry' }],
            [() => cine.near(j, -10, 1.3, 1.6, { fov: 28 })],
            ['joseph', 'Shh. All of you. Listen. …There. That is not the sea.', { mood: 'worry' }],
            [() => { S.rumble(.25); cine.near(P(), 14, 1.2, 1.62, { fov: 28 }); }],
            ['vetri', 'An engine. A big one. Going very slowly, so that nobody will hear it.', { mood: 'calm' }],
            ['joseph', 'My boat is under the rocks. No motor. Take the bell. Ring it, and listen to what comes back. That is how my grandfather found the island.', { actor: j, mood: 'calm' }],
          ]);
        });
        await fade(1, .3);
      },
    },
    {
      at: { x: 400, z: 404, yaw: PI, hour: 21.95, rain: 0 }, quiet: 1, run: async m => {
        gloom(m, 21.95, [], .9);
        darker(.9, true);
        teeth(m);
        const sh = ship(m, SHIP.x, SHIP.z, SHIP.yaw, { wall: 1 });
        const b = aboard(m, 400, 406, -.1, { type: 'rowboat', color: 0x6d4c35, end: [400, 340, 0] });
        fade(0, .8);
        toast('{x} ring the bell. Rocks answer. So do ships', '', 7);
        const ports = [[-1, 8], [1, -14], [-1, -30]].map(([s, v]) => { const [x, y, z] = sh.w(s * 8.5, v, 4); return { x, y, z, ox: sh.w(s * 11.5, v)[0], oz: sh.w(s * 11.5, v)[2], done: 0, k: 0 }; }), kp = m.kp ||= {}; ports.forEach((q, i) => { if (kp[i]) q.done = 1; }); if (ports.some(q => q.done)) { const [bx, , bz] = sh.w(-30, 62); b.x = bx; b.z = bz; b.yaw = SHIP.yaw + PI; }
        const TALK = [
          [['clerk', 'Lot one. One coast. Slightly used.', 1], ['unknown', 'And the people on it?', 0], ['clerk', 'They come off, madam. With a little warm water.', 1]],
          [['unknown', 'Is any of this LEGAL?', 0], ['clerk', 'It is signed, sir. That is so much better.', 1], ['unknown', 'And when does the hammer fall?', 0], ['clerk', 'At midnight. We are very punctual thieves.', 1]],
          [['unknown', 'And if somebody objects?', 0], ['clerk', 'Clause nine. Harbour Act, 1896. “Any person may stop a sale at sea, by showing a lamp upon the shore, before the stroke of midnight.”', 1], ['unknown', '…Any person? With any LAMP?', 0], ['clerk', 'Do look out of the window, sir. Do you see a shore?', 1]],
        ];
        let cool = 0, cur = null, seen = 0, hurt = 0; const pr = ['x', 'Ring the bell'];
        const torch = [[-1, 0, .22], [1, 1.8, -.19]].map(([s, p, w]) => ({ s, p, w, x: 0, z: 0 }));
        const FX = fx => { for (const q of ports) { if (q.done) continue; fx.quad(q.x, q.y, q.z, 1.9, 1.9, 0, [1, .72, .3], .75); fx.quad(q.x, q.y, q.z, .55, .55, 0, [1, .95, .75], 1); if (hyp(q.ox - b.x, q.oz - b.z) < 40) fx.quad(q.ox, .45, q.oz, 6, 6, 3, [1, .78, .35], .85, { flat: 0 }); } for (const q of torch) { fx.quad(q.x, .5, q.z, 7.4, 7.4, 0, [.8, .9, 1], .75, { flat: 0 }); fx.quad(q.x, .5, q.z, 7, 7, 3, [1, 1, 1], .6, { flat: 0 }); const [a, c, e] = sh.w(q.s * 7.4, 34 * sin(G.time * q.w + q.p) - 4, DECK + 1.6); fx.quad(a, c, e, 1.6, 1.6, 0, [.8, .9, 1], .9); } };
        G.fxq.push(FX);
        const say = async q => { cur = q; m.goal('Keep still under the window, and listen'); const k = ports.indexOf(q); for (const [w, t, sly] of TALK[k]) { await m.say(w, t, { auto: true, kind: '', name: sly ? 'A polite voice' : 'Somebody rich', bg: true, actor: { head: v => v.set(q.x, q.y + 1, q.z) } }); if (m.over || m.failed) return; } };
        m.goal('Row towards the sound. Find the ship');
        m.board = { kind: 'bell', ports, rocks: ROCKS, ship: sh, torch, get cool() { return cool; }, b };
        const warn = m.meter('seen', 'Their torches'); let near = false, talk = 0;
        const u = m.tick(dt => {
          if (G.cut) return; cool -= dt; hurt -= dt; hud.extra = near ? null : pr; const p = P().car || P();
          if (I.act) { I.act = false; if (cool <= 0) { cool = 1.7; ping(p.x, p.z, { max: 74, v: 46, hold: 2, pri: 2 }); S.bell(); emit('buzz', 40); } }
          const d = hyp(p.x - sh.x, p.z - sh.z); if (!near && d < 74) { near = true; m.goal('Three windows are open. Row under them'); S.rumble(.4); ping(sh.x, sh.z, { max: 60, v: 40, hold: 3 }); m.chat([[.6, 0], ['joseph', 'I hear two engines now. One of them is your heart. Go round her, kanna. QUIETLY.', phone]]); }
          sh.y = -.1 + sin(G.time * .7) * .12; sh.roll = sin(G.time * .5) * .008; sh.set();
          for (const q of torch) { const [a, , c] = sh.w(q.s * (12.5 + 2.5 * sin(G.time * .6 + q.p)), 34 * sin(G.time * q.w + q.p) - 4); q.x = a; q.z = c; }
          const lit = torch.some(q => hyp(q.x - p.x, q.z - p.z) < 3.9); seen = clamp(seen + (lit ? dt * .6 : -dt * .14)); warn.v = seen; warn.c = seen > .55 ? 'bad' : seen > .25 ? 'warn' : ''; if (lit && Math.random() < dt * 3) S.alert(); if (seen >= 1) m.fail('They saw you. They waved. Then they threw a net');
          const q = ports.find(q => !q.done && hyp(q.ox - p.x, q.oz - p.z) < 5); if (q) { talk = q.k += dt * (Math.abs(p.v || 0) < 2.4 ? 1 : 0); if (q.k > .5 && cur !== q) say(q); if (q.k > 9.5) { q.done = 1; kp[ports.indexOf(q)] = 1; S.pick(); cur = null; const n = ports.filter(q => q.done).length; m.goal(n < 3 ? `Listen at the other windows. ${n} of 3` : ''); if (n < 3) toast(['Go on round her', 'One window left'][n - 1], 'gold', 2.5); } } void talk;
          for (const [x, z, r] of ROCKS) if (hurt < 0 && hyp(x - p.x, z - p.z) < r * .75 + 1.6) { hurt = 1.5; S.hit(6); word('KRRK!', p.x, 2, p.z, '#ff7a6b', 1); G.cam.add(.5); emit('buzz', 160); }
        });
        try { await m.until(() => ports.every(q => q.done)); } finally { u(); hud.extra = null; m.noMeter('seen'); m.board = null; const i = G.fxq.indexOf(FX); if (i >= 0) G.fxq.splice(i, 1); }
        await m.sleep(1.2);
        await m.scene(async () => {
          const u2 = m.tick(dt => { b.gas = b.turn = 0; b.brake = .4; b.step(dt); }); const X = b.x, Z = b.z;
          shoot([X + 3.4, 2.1, Z + 3.8], [X, 1.35, Z], 34, [X + 2.8, 1.9, Z + 3.1]);
          await m.lines([
            ['vetri', 'Thatha. The ship is not hiding in the dark.', { mood: 'shock' }],
            ['joseph', 'Then what is it doing there?', phone],
            ['vetri', 'There is an old law. If one person shows one lamp from the shore before midnight, they cannot sell.', { mood: 'worry' }],
            ['vetri', 'He did not turn off the city so that nobody would SEE. He turned it off because the city could have said NO.', { mood: 'angry' }],
            ['joseph', '…One lamp. Then I will light a newspaper, and we go home.', { ...phone, mood: 'happy' }],
            ['vetri', 'One lamp is a star, Thatha. One lamp is a man looking for his glasses. They will say they did not notice.', { mood: 'calm' }],
            [() => shoot([X - 2.4, 1.5, Z + 2.2], [X, 1.4, Z], 30, [X - 40, 9, Z + 60], [X + 30, 4, Z - 220], 46, 8)],
            ['vetri', 'We need so many that nobody could ever call it a mistake.', { mood: 'calm' }],
          ]);
          u2();
        });
        await fade(1, .4);
        ashore(m, b, [DOOR()[0] + 2, DOOR()[1] - 6, PI]);
      },
    },
  ],
  then() { P().put(DOOR()[0] + 2, DOOR()[1] - 6, PI); bikeAt(DOOR()[0] + 5, DOOR()[1] - 9, PI); fade(0, .5); message('zoya', 'Every rider in Naya is sitting in the dark outside the Hub. Two thousand robots inside, all of them switched off. Vetri. What do robots run ON?'); },
});

// ===================================================================== 2. SIXTY VOLTS EACH
const LEE = { tint: { 2: '#e0218a' } }, RID = { 2: '#6a1b9a', 3: '#23232b' }, CLIN = [-1035, 206];
const kerbfolk = (m, L) => L.map(([id, x, z, yaw, act]) => { const a = m.actor(id, x, z, yaw, { tint: RID }); a.brain = null; if (act) a.play(act, { at: rr(0, 3), fade: .01 }); return a; });
const arcs = (m, get) => { const F = fx => { for (const L of get()) for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], n = 5, y = a.y + 1.72; let px = a.x, py = y, pz = a.z; for (let k = 1; k <= n; k++) { const f = k / n, j = k < n ? .22 : 0, x = lerp(a.x, b.x, f) + rr(-j, j), yy = y + rr(-j, j), z = lerp(a.z, b.z, f) + rr(-j, j); fx.quad((px + x) / 2, (py + yy) / 2, (pz + z) / 2, .34, .34, 0, [.6, .85, 1], .9); fx.quad(x, yy, z, .16, .16, 0, [1, 1, 1], 1); px = x; py = yy; pz = z; } } }; G.fxq.push(F); m.un.push(() => { const i = G.fxq.indexOf(F); if (i >= 0) G.fxq.splice(i, 1); }); };
mission({
  id: 'd2', main: 1, scoped: 1, title: 'Sixty Volts Each', sub: 'Two thousand robots, and nobody plugged into them', pay: 2400, rep: 118, music: 'tense', endText: 'LIGHT', load: ['zoya', 'w4', 'm1', 'm3', 'm5', 'm6', 'w3', 'w6'],
  giver: () => ({ x: HUB.x + 6, z: -13, name: 'Outside the Hub', icon: 'Z' }),
  stages: [
    {
      at: () => ({ x: HUB.x + 9, z: -11, yaw: PI + .6, hour: NIGHT.d2, rain: 0 }), quiet: 1, run: async m => {
        gloom(m, NIGHT.d2, [], .25);
        await m.off();
        const x = HUB.x + 4, z = -15, zz = npc(m, 'zoya', [x, z], .5, 'Zoya'), l = m.actor('w4', x - 1.7, z + .7, .7, LEE); l.brain = null; l.nm = 'Leela'; candle(m, x - .9, Y0 + .5, z + 1.6, 1.1);
        kerbfolk(m, [['m1', x - 6, z + 5.5, 2.4, 'sitthink'], ['m3', x - 7.6, z + 4.6, 2.2, 'sit'], ['w3', x - 9, z + 6, 2, 'sit'], ['m5', x + 8, z + 4.8, -2.3, 'sit'], ['w6', x + 9.4, z + 5.6, -2.2, 'sitthink'], ['m6', x + 6.4, z + 6.6, -2.8, 'look']]);
        await meet(m, zz, [
          ['zoya', 'Ask me what robots run on.', { mood: 'sly' }],
          ['vetri', 'What do robots run on?', { mood: 'calm' }],
          ['zoya', 'Batteries. Sixty volts each. He switched off a whole city, and he forgot that he had parked two THOUSAND batteries in the middle of it.', { mood: 'happy' }],
          [() => cine.near(l, 12, 1.3, 1.58, { fov: 30 })],
          ['leela', 'I told them “Good night” at half past nine. I have written a new card. It says “Good MORNING”.', { actor: l, name: 'Leela', mood: 'happy' }],
          [() => cine.two(P(), zz, { d: 3 })],
          ['vetri', 'And a street lamp wants how much?'],
          ['zoya', 'Two hundred and forty. Four robots in a row, holding hands. Not three. Not FIVE. Five, and the lamp goes “phut”, and I have nine lamps in the world.', { mood: 'worry' }],
          ['zoya', 'And Vetri. The clinic has its own battery, for the machines. It says forty minutes. Gopal Uncle is on one of the machines.', { mood: 'sad' }],
        ]);
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: HUB.x + 7, z: -12, yaw: PI + .3, hour: 22.2, rain: 0 }), quiet: 1, run: async m => {
        const i0 = G.s.flags.d2i || 0, Z = -23, X = HUB.x, lines = [], done = []; gloom(m, 22.2, i0 > 2 ? [HL()] : [], .2); m.noBike = 1;
        const rows = [[X - 13, 2], [X - 6.5, 4], [X + 1.5, 4], [X + 9.5, 4], [X + 15, 4]]; for (const [rx, n] of rows) { const L = []; for (let k = 0; k < n; k++) L.push(new Pal(m, rx + (k % 2) * .25, Z - 2 - k * 1.75, 0, { c: 0xf4f1ea })); lines.push(L); }
        for (let i = 0; i < i0; i++) { done.push(lines[i]); if (i === 3) done.push(lines[4]); }
        const all = lines.flat(); eyes(all); arcs(m, () => done); m.tick(dt => { for (const b of all) { b.mood = done.some(L => L.includes(b)) ? 'go' : 'ok'; b.place(dt); } });
        const lamps = [[X - 13, 1], [X - 6.5, 2.6]].map(([x, h], i) => { const g = bagMesh(m, b => { b.cyl(0, 0, 0, .3, .12, 10, 0x4a4f63, { id: 1860 }); b.cyl(0, 0, 0, .05, h, 6, 0x4a4f63, { id: 1860 }); b.ball(0, h + .16, 0, i ? .26 : .16, 0xfff0c0, { id: 1861, n: 10, m: 7 }); }); g.position.set(x + 1.1, Y0, Z + 1.6); return { x: x + 1.1, y: Y0 + h + .16, z: Z + 1.6, on: i < i0 }; });
        const F = fx => { lamps.forEach((q, i) => { if (q.on) { fx.quad(q.x, q.y, q.z, i ? 6 : 3, i ? 6 : 3, 0, [1, .85, .5], .8); fx.quad(q.x, q.y, q.z, 1, 1, 0, [1, 1, .9], 1); } }); }; G.fxq.push(F);
        const zz = m.actor('zoya', X + 5, Z + 4.4, PI), l = m.actor('w4', X + 3.4, Z + 4.2, PI, LEE); zz.brain = l.brain = null; l.nm = 'Leela'; P().put(X + 6.6, Z + 4.8, PI, Y0); P().locked = true; candle(m, X + 4.2, Y0 + .5, Z + 5.4);
        const cam = { rail: 1, f(dt, c) { c.position.set(X + 9, 5.6, Z + 17); c.lookAt(X - 1.5, 4.4, Z - 12); c.fov = 50; } }, keep = m.tick(() => { if (!G.cut && (!G.cam.shot || G.cam.shot.rail)) G.cam.shot = cam; });
        setTimeout(() => fade(0, .5), 60);
        const SAY = [
          [['zoya', 'First something small: my bicycle lamp. A hundred and twenty volts. So the wire goes through TWO robots on its way.', { mood: 'calm' }]],
          [['zoya', 'Now a real one. Two hundred and forty. Four robots. You can go round and round as much as you like, but you must count them.', { mood: 'happy' }]],
          [['leela', 'The sign. Please. For four years I wanted to turn that sign OFF. Tonight I want to turn it on.', { actor: l, name: 'Leela', mood: 'happy' }]],
          [['zoya', 'Two wires. The street, and the clinic. Four robots each, and they must not touch. Gopal Uncle’s machine says eleven minutes.', { mood: 'worry' }]],
        ];
        for (let i = i0; i < 4; i++) {
          await m.lines(SAY[i].map(([w, t, x]) => [w, t, { auto: true, kind: '', ...x }]));
          m.goal(['Light the bicycle lamp: 120 volts', 'Light the lamp: exactly 240 volts', 'Light the sign: exactly 240 volts', 'Light the street AND the clinic'][i]);
          await circuit(m, CIRCUITS[i], { title: ['A BICYCLE LAMP', 'A STREET LAMP', 'THE SIGN', 'THE STREET AND THE CLINIC'][i] });
          m.goal(''); done.push(lines[i]); if (i === 3) done.push(lines[4]); G.s.flags.d2i = i + 1; for (const b of lines[i]) b.hop = 1; S.zap(); S.clunk();
          if (i < 2) { lamps[i].on = true; word(i ? 'LIGHT!' : 'Ooooh.', lamps[i].x, lamps[i].y + 1.6, lamps[i].z, '#ffd23f', 1.6); await m.sleep(1.6); }
          if (i === 1) lightUp(X - 5, Z, 17, { quiet: 1 });
          if (i === 2) { lightUp(...HL()); word('DING!', X, 14, -40, '#ff8ad0', 2); S.ding(); await m.sleep(2); await m.lines([['leela', '…It is rather beautiful, when it is OURS.', { actor: l, name: 'Leela', mood: 'happy', auto: true, kind: '' }]]); }
        }
        G.s.flags.d2i = 0;
        keep(); G.cam.shot = null;
        await m.scene(async () => {
          lightUp(X + 58, 0, 40); lightUp(CLIN[0], CLIN[1], 60);
          shoot([CLIN[0] + 46, 22, CLIN[1] + 44], [CLIN[0], 6, CLIN[1]], 44, [CLIN[0] + 40, 19, CLIN[1] + 38]);
          await m.sleep(1.2);
          await m.lines([['unknown', 'This is the clinic. The machine has stopped beeping at us. He is asking whether anybody SAVED HIM AN EGG.', { name: 'The night nurse', kind: 'phone', mood: 'happy' }]]);
          cine.near(zz, 12, 1.4, 1.58, { fov: 31 });
          await m.lines([
            ['zoya', 'One street, one clinic, one very ugly sign. From out at sea, that is a cigarette.', { actor: zz, mood: 'calm' }],
            [() => cine.near(P(), -12, 1.3, 1.62, { fov: 29 })],
            ['vetri', 'Then we need a longer wire.', { mood: 'sly' }],
          ]);
        });
        await fade(1, .35);
        P().locked = false;
      },
    },
  ],
  then() { keepLit([HL(), [HUB.x + 58, 0, 40], [CLIN[0], CLIN[1], 60]]); P().put(HUB.x + 10, -11, 0); bikeAt(HUB.x + 13, -8, PI / 2); fade(0, .5); message('zoya', 'I found a drum behind the metro station. Four hundred metres of cable. It says “Property of the City”. Vetri. WE are the city.'); },
});

// ===================================================================== 3. ONE LINE
const kerbAt = (x, z, s = 1) => { const n = nearest(x, z), o = n.e.hw + 1; return { x: n.x + (n.dz || 0) * o * s, z: n.z - (n.dx || 0) * o * s, yaw: Math.atan2(-(n.dz || 0) * s, (n.dx || 0) * s) }; };
const len = p => { let s = 0; for (let i = 1; i < p.length; i++) s += hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
// the boxes in the order of one line that works, each on the left-hand kerb of that line, and how long the line is
const line1 = (from, L) => { let at = from, s = 0; const way = [], B = L.map(([x, z, nm, say, via = []]) => { const q = [at, ...via, [x, z]], r = []; for (let i = 1; i < q.length; i++) r.push(...route(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1])); way.push(via); const n = r.length, a = r[n - 2] || at, b = r[n - 1] || [x, z]; let dx = x - at[0], dz = z - at[1]; if (n > 1) { dx = b[0] - a[0]; dz = b[1] - a[1]; } const k = nearest(x, z), sd = dx * (k.dx || 0) + dz * (k.dz || 0) >= 0 ? 1 : -1; s += len(r); at = [x, z]; return { ...kerbAt(x, z, sd), nm, say }; }); return { B, s, way }; };
const RUNS = [
  { from: [-1072, 1], k: 1.5, say: 'Four boxes round the lawn. One line, and it must not cross itself, or everything goes “bzzt”.', boxes: [[-1035, 78, 'Crescent One', ['zoya', 'Sixteen floors, and the watchman has switched on every single one. For the first time it looks FINISHED.', {}], [[-1035, 0]]], [-968, 150, 'Food Street', ['unknown', 'My dosa plate is HOT again! Everybody sit down!', { name: 'Food Street' }], [[-1035, 150]]], [-900, 108, 'Lawn Station', ['unknown', 'There are thirty people in this lift. We have become friends. Please do not hurry.', { name: 'Somebody in a lift' }], [[-900, 150]]], [-968, 0, 'The mall', ['unknown', 'The fish tank! Somebody check on the FISH!', { name: 'The mall guard' }], [[-900, 0]]]] },
  { from: [-893, 1], k: 1.4, say: 'Five now. Look at the small map BEFORE you ride. The nearest box is not always the next one.', boxes: [[-900, -120, 'The night school', ['unknown', 'Good. Page forty-one. Do not think I did not SEE you close that book, Farhan.', { name: 'The night school' }]], [-707, -160, 'The water pumps', ['zoya', 'The PUMPS! Somewhere on the thirtieth floor, a man covered in soap is crying with happiness.', {}], [[-900, -160]]], [-668, -80, 'Riverside flats', ['unknown', 'We thought it was the end of the world. We had already eaten the ice cream.', { name: 'Riverside flats' }], [[-668, -160]]], [-840, 75, 'Sector 9 dairy', ['unknown', 'The milk is saved! Tell the scooter it can have a yoghurt!', { name: 'The dairy' }], [[-668, 0], [-780, 0], [-780, 75]]], [-900, 112, 'The riders’ hostel', ['leela', 'Four hundred riders in that hostel, and they are all waving at the lamp. It is only a lamp. I am crying at a LAMP.', {}], [[-900, 75]]]] },
  { from: [-780, 146], k: 1.35, say: 'Six. This is the hard one. If you tie yourself in a knot, reel it back to the last box. Nobody is watching. Everybody is watching.', boxes: [[-780, 188, 'The bakery', ['unknown', 'The ovens! Six hundred buns! TELL the ship we have BUNS!', { name: 'The bakery' }]], [-900, 255, 'The old people’s home', ['unknown', 'We liked the dark. Mr. Rao was telling a ghost story. Now he is only a man in a blanket.', { name: 'The old people’s home' }], [[-780, 290], [-900, 290]]], [-900, 185, 'The metro control room', ['unknown', 'Metro control. All trains, you may now stop apologising.', { name: 'Metro control' }]], [-1001, 150, 'The dance school', ['unknown', 'And ONE, two, three! You see? The floor was there all the time!', { name: 'The dance school' }], [[-900, 150]]], [-840, 0, 'The fire station', ['unknown', 'Fire station here. We have found our trousers.', { name: 'The fire station' }], [[-1035, 150], [-1035, 0]]], [-763, 0, 'Fountain Plaza', ['leela', 'The fountain! And the riders are putting their feet in it. That is against eleven rules. I used to read them out.', {}]]] },
];
mission({
  id: 'd3', main: 1, scoped: 1, title: 'One Line', sub: 'Do not lift the pencil. Do not cross your own line', pay: 2500, rep: 120, music: 'drive', endText: 'NAYA SAYS NO', load: ['zoya', 'w4', 'rosy', 'm1'],
  giver: () => ({ x: HUB.x + 16, z: -10, name: 'The drum of cable', icon: 'Z' }),
  stages: [
    ...RUNS.map((R, ri) => ({
      at: () => ({ x: R.from[0] - 3, z: R.from[1] + 1.6, yaw: PI / 2, hour: 22.4 + ri * .1, rain: 0, bike: [R.from[0] + 1.2, R.from[1] + .4, PI / 2] }), quiet: 1, run: async m => {
        gloom(m, 22.4 + ri * .1, [HL(), [HUB.x + 58, 0, 40], [CLIN[0], CLIN[1], 60], ...(ri ? [[-968, 75, 120]] : []), ...(ri > 1 ? [[-790, -70, 160]] : [])], .12);
        if (!ri) { await m.off(); const zz = npc(m, 'zoya', [HUB.x + 18, -11], -PI / 2, 'Zoya'); await meet(m, zz, [
          ['zoya', 'The drum goes on the back of Toofan. You ride, it unrolls. Every box you touch, a whole block wakes up.', { mood: 'happy' }],
          ['vetri', 'That is all?'],
          ['zoya', 'One line. It must never cross itself. Did you never do that as a child? With the pencil, and the little house?', { mood: 'sly' }],
          ['vetri', 'I always lifted the pencil.', { mood: 'calm' }],
          ['zoya', 'Do not lift the pencil.', { mood: 'angry' }],
        ]); await fade(1, .3); P().put(R.from[0] - 3, R.from[1] + 1.6, PI / 2, Y0); bikeAt(R.from[0] + 1.2, R.from[1] + .4, PI / 2); G.cam.snap(PI / 2); fade(0, .4); } else { if (P().car) P().leave(true); P().put(R.from[0] - 3, R.from[1] + 1.6, PI / 2, Y0); bikeAt(R.from[0] + 1.2, R.from[1] + .4, PI / 2); G.cam.snap(PI / 2); fade(0, .4); }
        m.goal('Get on Toofan'); m.mark('bk', G.bike.x, G.bike.z, { gps: false, icon: 'T' }); await m.until(() => P().car); m.unmark('bk');
        const q = line1(R.from, R.boxes), B = q.B, L = q.s * R.k + 40;
        m.chat([[.4, 0], ['zoya', R.say, {}]]);
        const K = await oneLine(m, { from: R.from, boxes: B, way: q.way, len: L, time: L / 6.2 + 45 + m.fails * 30 });
        m.board = null; m.goal(''); void K; word(['FOUR!', 'NINE!', 'ALL OF NAYA!'][ri], undefined, 0, 0, '#ffd23f', 1.8); S.win();
        await m.sleep(2.2); await fade(1, .35);
      },
    })),
    {
      at: () => ({ x: -640, z: 1.6, yaw: PI / 2, hour: 22.62, rain: 0, bike: [-637, .6, PI / 2] }), music: 'drive', quiet: 1, run: async m => {
        const NAYA = [[-985, 20, 200], [-760, -20, 185], [-1040, 200, 70]]; gloom(m, 22.62, NAYA, 0);
        if (P().car) P().leave(true); P().put(-640, 1.6, PI / 2, Y0); bikeAt(-637, .6, PI / 2); G.cam.snap(PI / 2); fade(0, .4);
        m.goal('Get on Toofan'); m.mark('bk', G.bike.x, G.bike.z, { gps: false, icon: 'T' }); await m.until(() => P().car); m.unmark('bk');
        const T = kerbAt(-372, 6, -1), from = [-634, 0]; let empty = 0;
        m.chat([[.5, 0], ['zoya', 'Last drum. Over the river, into Harbour. The other side has not had a lamp since supper. Go STRAIGHT, Vetri. It is a short drum.', {}], [9, 0], ['leela', 'How short?', {}], [.4, 0], ['zoya', 'I will tell you when he has finished.', {}]]);
        const len2 = hyp(T.x - from[0], T.z) - 34;
        oneLine(m, { from, boxes: [{ ...T, nm: 'The first street in Harbour', r: 80 }], len: len2, short: () => { empty = 1; } }).catch(() => { });
        await m.until(() => empty); const end = { x: G.trail.at(-1).x, z: G.trail.at(-1).z, y: G.trail.at(-1).y };
        S.no(); S.skid?.(); word('TUNK.', end.x, end.y + 2.4, end.z, '#ff7a6b', 1.8); m.goal('');
        await m.sleep(1);
        const n = 14, R = []; for (let i = 0; i < n; i++) { const b = new Pal(m, end.x - 60 - i * 2.2, end.z + (i % 2 ? .5 : -.5), PI / 2, { y: end.y - .06 }); R.push(b); } eyes(R); let go = 0, joined = 0; const L = [[]]; arcs(m, () => L);
        m.tick(dt => { R.forEach((b, i) => { b.mood = joined ? 'go' : 'ok'; const f = (i + .5) / n, tx = lerp(end.x + 1, T.x - 1, 1 - f), tz = lerp(end.z, T.z + 1.4, 1 - f), d = hyp(tx - b.x, tz - b.z); if (go && d > .1) { const v = Math.min(d / dt, 9); b.v = v; b.yaw = Math.atan2(tx - b.x, tz - b.z); b.x += sin(b.yaw) * v * dt; b.z += cos(b.yaw) * v * dt; b.y = ground(b.x, b.z, b.y + 1, .3); } else { b.v = 0; b.ok = go; b.yaw = PI / 2; } b.place(dt); }); });
        await m.scene(async () => {
          const p = P(); cine.near(p.car ? { x: p.x, z: p.z, y: p.y, yaw: p.yaw, man: p.man } : p, 40, 3, 1.9, { fov: 36 });
          await m.lines([['vetri', 'Zoya. It is empty. I can SEE the box. Thirty metres.', { mood: 'worry', auto: true }], ['zoya', 'There is no more cable in Naya. I am sorry. I am so sorry. I am looking at my own curtain rail.', { kind: 'phone', mood: 'sad', auto: true }], ['leela', '…Zoya. What did you say about holding hands?', { kind: 'phone', mood: 'calm', auto: true }]]);
          go = 1; S.ding(); shoot([end.x - 26, end.y + 2.2, end.z + 5], [end.x - 60, end.y + .6, end.z], 40, [end.x - 4, end.y + 3.4, end.z + 7], [end.x - 14, end.y + .5, end.z], 44, 5);
          for (const b of R) b.hop = rr(.2, 1);
          await m.sleep(3.4);
          shoot([T.x + 9, end.y + 3.2, T.z + 9], [end.x + 12, end.y + .6, end.z], 44, [T.x + 7, end.y + 2.6, T.z + 7], null, 40, 5);
          await m.until(() => R.every(b => b.ok && b.v === 0)); for (const b of [...R].reverse()) { L[0].unshift(b); S.zap(); b.hop = .7; await m.sleep(.11); } joined = 1;
          await m.lines([['leela', 'Hold hands, my darlings. Ding.', { kind: 'phone', mood: 'happy', auto: true }]]);
          lightUp(T.x, T.z, 85); S.win(); S.brass?.(392, .5); word('HARBOUR!', T.x, T.y ? T.y + 6 : 8, T.z, '#ffd23f', 2.2); shoot([T.x + 34, 15, T.z + 30], [T.x - 20, 4, T.z - 6], 44, [T.x + 44, 20, T.z + 38], null, 48, 6);
          await m.sleep(3);
          // from the ship it looks like this
          shoot([SHIP.x, 15, SHIP.z], [-700, 6, 60], 30, [SHIP.x, 15.5, SHIP.z], null, 26, 8);
          await m.lines([['unknown', 'Excuse me. There appears to be some… Naya.', { name: 'Somebody rich', kind: 'phone', auto: true }], ['clerk', 'Quite so. A street party, madam. They are very POOR at electricity here. Shall we begin?', { name: 'A polite voice', kind: 'phone', auto: true }]]);
        });
        await fade(1, .4);
        for (const k of ['len', 'bat']) m.noMeter(k);
      },
    },
  ],
  then() { G.s.pow = []; keepLit([[-985, 20, 200], [-760, -20, 185], [-1040, 200, 70], [-372, 6, 85]]); P().put(-380, 8, PI / 2); bikeAt(-377, 6, PI / 2); fade(0, .5); message('rosy', 'I have been to every shop in Harbour. There is not ONE candle. Not one matchbox. An old gentleman bought them all last week. He was very polite. He asked for a RECEIPT.'); },
});

// ===================================================================== 4. SOLD OUT
const NAYA = [[-985, 20, 200], [-760, -20, 185], [-1040, 200, 70]], WEST = [-372, 6, 85], WARE = () => { const n = nearest(-118, 312); return [n.x, n.z + 6]; };
const rack = (b, x, z, d, ys) => { for (const q of [-1, 1]) for (const p of [-1, 1]) b.box(x + q * .72, 0, z + p * (d / 2 - .06), .1, ys.at(-1) + 1.5, .1, 0x2f6fb0, { id: 1895 }); for (const y of ys) if (y) { b.box(x, y - .12, z, 1.56, .12, d, 0xe4762e, { id: 1896 }); for (const p of [-1, 1]) b.box(x + .74, y - .14, z, .06, .16, d, 0xffb21f, { id: 1897 }); } };
const RACKZ = [-4.6, -2.7, -.8, 1.1, 3], RACKY = [0, 1.75, 3.4];
const STORE = { w: 25, d: 13, h: 6.4, name: 'Warehouse Six', wall: 0x6d7a8c, wall2: 0x4f5b6b, floor: 0x8d939d, fk: 4, light: .55, start: [3, 4.4], build(b, sld) {
  for (const z of RACKZ) { rack(b, -11, z, 1.86, RACKY); } sld(-11.75, -.8, .1, 4.8, 0, 0, 6);
  // the lorry, backed in through the door on the right
  b.box(10.9, .62, 0, 3.4, .22, 4.7, 0x8a5a3b, { id: 1900 }); b.box(10.9, .3, 0, 3.4, .32, 3.4, 0x23232b, { id: 1901 }); for (const p of [-1, 1]) { b.box(10.9, .84, p * 2.3, 3.4, .42, .1, 0xe4762e, { id: 1902 }); b.tube([10.4, .42, p * 1.7], [10.4, .42, p * 2.05], .42, 12, 0x17121f, { id: 1903 }); } b.box(12.45, .84, 0, .1, 2.2, 4.7, 0x14a39a, { id: 1904 }); sld(11, 0, 1.55, 2.4, 0, 0, .8);
  for (const [x, w] of [[-6, 2], [0, 2], [6, 2]]) { b.box(x, 5.4, -1, w, .1, .5, 0xcfd6de, { id: 1905 }); } b.box(1.5, 3.9, -6.45, 7, 1.3, .06, 0xf1e3c0, { id: 1906 }); for (const [x, c] of [[-1.2, 0xd2342a], [.3, 0x17121f], [1.8, 0x17121f], [3.2, 0xd2342a]]) b.box(x, 4.2, -6.4, .9, .55, .03, c, { id: 1907 });
}, put: [['cabinet', 5, -5.9, 0], ['cabinet', 5.6, -5.9, 0], ['desk', 7.4, -5.6, 0], ['chair', 7.4, -4.7, PI], ['bulb', 7.4, -4.8, 0, { h: 3.4 }]] };
const CRATES = [
  { x: -11, z: 3, y: 0, k: 'lamp' }, { x: -11, z: 1.1, y: 1.75, k: 'lamp' }, { x: -11, z: -.8, y: 0, k: 'soap' }, { x: -11, z: -.8, y: 1.75, k: 'soap' }, { x: -11, z: -2.7, y: 1.75, k: 'soap' }, { x: -11, z: -2.7, y: 3.4, k: 'lamp' }, { x: -11, z: -4.6, y: 0, k: 'soap' }, { x: -11, z: -4.6, y: 3.4, k: 'lamp' }, { x: -11, z: 1.1, y: 0, k: 'soap' }, { x: -11, z: 3, y: 3.4, k: 'soap' },
  { x: -3.4, z: -4.9, y: 0, k: 'lamp' }, { x: -3.4, z: -4.9, y: 1.1, k: 'soap' }, { x: 1.6, z: -4.8, y: 0, k: 'soap' }, { x: 1.6, z: -4.8, y: 1.1, k: 'lamp' }, { x: 3.2, z: -4.9, y: 0, k: 'soap' }, { x: -5.6, z: 5.2, y: 0, k: 'soap' },
];
mission({
  id: 'd4', main: 1, scoped: 1, title: 'Sold Out', sub: 'One gentleman, forty thousand lamps, one receipt', pay: 2600, rep: 122, music: 'comic', endText: 'GENTLY!', load: ['rosy', 'biju', 'chhaya', 'm4'],
  giver: () => ({ x: WARE()[0], z: WARE()[1], name: 'Rosy Aunty, at the docks', icon: 'R' }),
  stages: [
    {
      at: () => ({ x: WARE()[0] + 1.6, z: WARE()[1] + 1, yaw: PI / 2, hour: NIGHT.d4, rain: 0 }), quiet: 1, run: async m => {
        gloom(m, NIGHT.d4, [...NAYA, WEST], .15);
        await m.off();
        const [x, z] = WARE(), r = npc(m, 'rosy', [x, z], PI / 2, 'Rosy Aunty'), b = m.actor('biju', x + 1.4, z + 2.4, -2.4), c = m.actor('chhaya', x - 1.8, z + 1.8, 2); b.brain = c.brain = null; candle(m, x + .6, Y0 + .4, z + 1.3, .9);
        await meet(m, r, [
          ['rosy', 'Every candle. Every matchbox. Every little clay lamp for Diwali, and that is not until OCTOBER. He bought the birthday candles out of my cousin’s BAKERY.', { mood: 'angry' }],
          ['vetri', 'Did he say what for?', { mood: 'worry' }],
          ['rosy', '“For a party, madam.” And the shop says: how old are you, sir? And he says: “Forty thousand.” And they LAUGHED.', { mood: 'sad' }],
          [() => cine.near(c, 10, 1.4, 1.58, { fov: 30 })],
          ['chhaya', 'Warehouse Six. That one, behind me. I visited it once, in my previous career. It is all in crates, with a little flame painted on the side.', { actor: c, mood: 'sly' }],
          [() => cine.near(b, -10, 1.4, 1.62, { fov: 31 })],
          ['biju', 'And I have borrowed a lorry! From a man who is asleep! I have left him a note, and my second-best trumpet.', { actor: b, mood: 'happy' }],
          [() => cine.over(P(), r, { fov: 32 })],
          ['vetri', 'Forty thousand lamps. By hand?', { mood: 'worry' }],
          ['chhaya', 'There is a forklift. How hard can it be? It has only four levers, and three of them are wrong.', { actor: c, mood: 'happy' }],
        ]);
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: WARE()[0] + 1.6, z: WARE()[1] + 1, yaw: PI / 2, hour: 22.8, rain: 0 }), quiet: 1, run: async m => {
        gloom(m, 22.8, [...NAYA, WEST], .1);
        const R = room(m, 'hall', STORE);
        const b = R.actor('biju', 9.1, 3.4, -PI / 2 - .5), c = R.actor('chhaya', 5.2, 4.6, -PI / 2 - .4), w = R.actor('m4', 7.4, -4.75, -.3, { tint: { 2: '#5f6680', 3: '#3a4150' } }); b.brain = c.brain = w.brain = null; w.play('sitthink'); w.nm = 'The watchman'; w.lift = 0;
        fade(0, .5);
        m.chat([[.8, 0], ['chhaya', 'The watchman is on his tea. It is a big flask. When it is empty, we are burglars.', { kind: '' }], [9, 0], ['biju', 'Forks IN, then UP, then BACK! Like taking a cake from an oven! A cake that wants to kill you!', { kind: '' }], [26, 0], ['chhaya', 'There is soap on some of these. Do not bring me soap. I have standards.', { kind: '' }], [30, 0], ['biju', 'The top shelf! Go right up to it, THEN lift. If you lift first, everything in the world falls on you. I have seen it. It was me.', { kind: '' }]]);
        const F = await forklift(m, { R, at: [-1.5, 1.2, -PI / 2], crates: CRATES, racks: RACKZ.map(z => ({ x: -11, z, w: 1.5, d: 1.8, ys: RACKY })), bed: { x0: 9.2, x1: 12.4, z0: -2.2, z1: 2.2, y: .84 }, slots: [[11.6, -1.5], [11.6, 0], [11.6, 1.5], [10.1, -1.5], [10.1, 0], [10.1, 1.5]], each: 6803, need: 40000, time: 460 + m.fails * 60, each2: (k, N) => { if (k === 3) m.chat([[.6, 0], ['m4', '…Zzz. No, sir. Nobody, sir. Only a very large yellow mouse.', { name: 'The watchman', kind: '' }]]); if (k === N) b.play('happy'); } });
        G.s.flags.lamps8 = F.have;
        m.goal('');
        b.play('elated'); word('FULL!', R.X + 10, 5, R.Z, '#ffd23f', 1.8);
        await m.sleep(1.4);
        await fade(1, .35);
        F.off();
        R.leave();
        const [x, z] = WARE(), r = m.actor('rosy', x, z, PI / 2), b2 = m.actor('biju', x + 2.6, z - .4, -PI / 2), c2 = m.actor('chhaya', x + 1.8, z + 2, -2.4), t = m.car('truck', x + 6.4, z + .6, PI, 0x14a39a, { noEnter: 1, phys: 1 }); for (const a of [r, b2, c2]) a.brain = null; t.y = ground(t.x, t.z, 3, .3); candle(m, x + .6, Y0 + .4, z + 1.3, .7);
        P().put(x + 1.3, z - .9, .2, Y0);
        fade(0, .4);
        await m.scene(async () => {
          cine.two(P(), r, { d: 3.1 });
          await m.lines([
            ['rosy', `${F.have.toLocaleString('en-IN')} lamps! I counted. I did not count. I believe you.`, { actor: r, mood: 'happy' }],
            [() => cine.near(b2, 10, 1.3, 1.62, { fov: 30 })],
            ['biju', 'Oil in the lamp, wick in the oil, and… who has a match?', { actor: b2, mood: 'happy' }],
            [() => { cine.set({ p: [x + 4.6, 2.5, z + 4.6], at: [x + 1, 1.35, z + .3], fov: 42 }, { p: [x + 4, 2.3, z + 4], at: [x + 1, 1.35, z + .3], fov: 38 }, 6); }],
            ['chhaya', '…He bought all the matches.', { actor: c2, mood: 'shock' }],
            ['rosy', 'Your lighter, Biju!', { actor: r, mood: 'worry' }],
            ['biju', 'I stopped smoking in MAY! You were all so PROUD!', { actor: b2, mood: 'sad' }],
            [() => cine.near(P(), 12, 1.2, 1.62, { fov: 28 })],
            ['vetri', '“That is my last match.” That is what he said. Joseph Thatha. He lit one candle with it.', { mood: 'calm' }],
            ['vetri', 'There is one flame left in Harbour, and it is at the lighthouse. Rosy Aunty. How do you deliver a FLAME?', { mood: 'worry' }],
            [() => cine.near(r, 10, 1.25, 1.5, { fov: 29 })],
            ['rosy', 'For once in your life, child? SLOWLY.', { actor: r, mood: 'sly' }],
          ]);
        });
        await fade(1, .4);
      },
    },
  ],
  then() { const [x, z] = WARE(); P().put(x + 1, z, 0); bikeAt(x + 3, z - 3, PI / 2); fade(0, .5); message('joseph', 'The candle is this high now: (I am showing you with my fingers). Hurry. I am holding my breath so as not to blow on it.'); },
});

// ===================================================================== 5. THE LIGHTEST PARCEL
const stopAt = (x, z, nm, folk, say, o = {}) => { const n = nearest(x, z), w = n.e.hw - .6; return { x: n.x + (n.dz || 0) * w, z: n.z - (n.dx || 0) * w, nm, say, folk: folk.map(([id, a, b, tint]) => { const h = n.e.hw + 1.6 - w + b; return [id, (n.dx || 0) * a + (n.dz || 0) * h, (n.dz || 0) * a - (n.dx || 0) * h, tint]; }), ...o }; };
const FLAMES = () => [
  stopAt(300, 222, 'the fort', [['w1', 0, .4, { 2: '#e0218a' }], ['m4', 1.4, .8, { 2: '#f1ece0' }], ['w3', -1.5, .9, { 2: '#14a39a' }]], [['w1', 'It is TINY! Give it to me, give it to me. Now YOU, Uncle. Now her. Pass it ON!', {}]]),
  stopAt(272, 116, 'the Marine Park', [['pintu', 0, .4], ['m2', 1.5, .8, { 2: '#d2342a' }], ['w6', -1.4, .7, { 2: '#ffd23f' }]], [['pintu', 'Vetri Anna, it is a chain REACTION. One, two, four, eight. I have done the sum. In twenty minutes it is EVERYBODY.', {}]]),
  stopAt(140, 78, 'the old mill', [['m5', 0, .4, { 2: '#5f6680' }], ['m1', 1.4, .8, { 2: '#8a5a3b' }], ['w2', -1.5, .9]], [['m5', 'The night shift thanks you. The night shift had not noticed that it was night.', { name: 'The mill' }]]),
  stopAt(72, 4, 'the Clock Tower', [['meher', 0, .4], ['m3', 1.5, .9, { 2: '#2f9e5b' }], ['m6', -1.4, .8, { 2: '#f7a516' }]], [['meher', 'My radio is dead, so I am using my MOUTH! PUT A LAMP IN YOUR WINDOW! Any lamp! TELL YOUR NEIGHBOUR!', {}]]),
  stopAt(-14, 66, 'the Fish Market', [['selvi', 0, .4], ['w4', 1.4, .8, { 2: '#8ecae6' }], ['m2', -1.5, .9, { 2: '#3a86ff' }]], [['selvi', 'Sixty boats, sixty lamps. Tell your ship out there that the fish are watching it.', {}]]),
  stopAt(-205, 103, 'Udan', [['rosy', 0, .4], ['biju', 1.5, .8], ['raman', -1.5, .7]], [['rosy', 'Home. Bring it here. Careful, careful, CAREFUL. …I am not crying. It is the smoke.', {}]]),
];
mission({
  id: 'd5', main: 1, scoped: 1, title: 'The Lightest Parcel', sub: 'Weight: nothing. Do not shake. Do not hurry', pay: 2700, rep: 126, music: 'tender', endText: 'HARBOUR SAYS NO', load: ['joseph', 'rosy', 'biju', 'raman', 'pintu', 'meher', 'selvi', 'w1', 'w2', 'w3', 'w4', 'w6', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'muthu', 'then'],
  giver: () => ({ x: DOOR()[0], z: DOOR()[1] - 3, name: 'The last flame', icon: 'J' }),
  stages: [
    {
      at: () => ({ x: DOOR()[0] + 2, z: DOOR()[1] - 6, yaw: 0, hour: NIGHT.d5, rain: 0, bike: [DOOR()[0] + 5, DOOR()[1] - 9, PI] }), quiet: 1, run: async m => {
        gloom(m, NIGHT.d5, [...NAYA, WEST], .72);
        await m.off();
        const [dx, dz] = DOOR(), j = npc(m, 'joseph', [dx, dz - 2.4], PI, 'Joseph Thatha'), off = candle(m, dx - .5, JY() + 1.1, dz - 2.9, .8);
        await meet(m, j, [
          ['joseph', 'Shh. Breathe that way.', { mood: 'worry' }],
          ['vetri', 'That is all of it?', { mood: 'worry' }],
          ['joseph', 'That is all the fire in Harbour. A finger of it. My father lit this lamp from HIS father’s. It went to the island in a teacup once. It has moved house. It has never gone OUT.', { mood: 'calm' }],
          [() => cine.near(j, 10, 1.1, 1.6, { fov: 28 })],
          ['joseph', 'Now listen, because you will not like it. The wind you must fear is not the sea’s. It is YOURS. Ride as you always ride, and you will blow it out yourself before the first corner.', { mood: 'calm' }],
          ['vetri', 'How fast can I go?', { mood: 'calm' }],
          ['joseph', 'As fast as an old man who has remembered something nice.', { mood: 'happy' }],
          [() => { off(); cine.near(P(), -12, 1.2, 1.55, { fov: 28 }); P().man.play('give'); }],
          ['vetri', 'I have carried a goat, a groom and a piano. This is the first parcel that ever looked back at me.', { mood: 'calm' }],
        ]);
        P().man.stop?.();
        m.goal('Get on Toofan. Gently'); m.mark('bk', G.bike.x, G.bike.z, { gps: false, icon: 'T' }); await m.until(() => P().car); m.unmark('bk');
        darker(.8);
        const S5 = FLAMES();
        m.chat([[1, 0], ['joseph', 'Slowly! SLOWLY! …Good. Like that. As if it were asleep.', {}]]);
        const F = await carryFlame(m, { stops: S5, home: [dx + 2, dz - 7, 'the lighthouse'], time: 400 + m.fails * 60, each: (k, N) => { if (k === 3) darker(.6); if (k === 5) darker(.45); if (k === N) S.brass?.(392, .6); } });
        await m.sleep(3.4);
        await fade(1, .4);
        darker(.3, true);
        // one to two, two to four, four to a coast
        const C = coast(m), say = async (w, t, x = {}) => m.lines([[w, t, { kind: 'phone', auto: true, ...x }]]); C.f[1] = .08; C.f[2] = .5; let up = m.tick(dt => { C.f[1] = Math.min(1, C.f[1] + dt * .16); });
        await m.scene(async () => {
          fade(0, .5);
          shoot([-236, 46, 210], [40, 6, 20], 50, [-250, 74, 250], [40, 4, 0], 54, 9);
          await say('meher', 'I can see it from up here. It is going from window to window. Like GOSSIP.');
          await m.sleep(2.4);
          up(); C.f[1] = 1; up = m.tick(dt => { C.f[3] = Math.min(1, C.f[3] + dt * .22); });
          shoot([-560, 74, -420], [-880, 100, -960], 46, [-590, 84, -450], [-890, 110, -980], 42, 9);
          await say('muthu', 'Kurinji here. Something is on fire in Harbour. Is it a festival?', { name: 'Muthu' });
          await say('then', 'It is not on fire, you old teapot. It is ANSWERING. Light the stoves! Light the goats! NOT the goats!', { name: 'Thenmozhi' });
          await m.sleep(1.6);
          up(); C.f[3] = 1; isle.lit = 1; up = m.tick(dt => { C.f[4] = Math.min(1, C.f[4] + dt * .4); });
          shoot([-120, 60, 640], [50, 14, 900], 44, [-130, 66, 610], null, 40, 8);
          await say('thomas', 'Nine chimneys, one lighthouse, and a boy with a torch in his mouth. The island is awake, Joseph.');
          await m.sleep(2);
          up();
        });
        await fade(1, .4);
        C.off(); F.off();
      },
    },
    {
      at: () => ({ x: -205, z: 97, yaw: PI / 2, hour: 23.3, rain: 0 }), music: 'tense', quiet: 1, run: async m => {
        gloom(m, 23.3, [...NAYA, WEST, [70, 10, 200], [-150, 80, 160], [300, 180, 160]], .1);
        if (P().car) P().leave(true);
        const x = -207, z = 96.5, r = m.actor('rosy', x, z, PI / 2), a = m.actor('raman', x + .4, z + 2.2, 2), b = m.actor('biju', x - 1.2, z - 1.6, 1); for (const q of [r, a, b]) q.brain = null; P().put(x + 2, z, -PI / 2, Y0); candle(m, x + .8, Y0 + .3, z + 1, .5); candle(m, x - .6, Y0 + .3, z - .4, .4);
        fade(0, .5);
        await m.scene(async () => {
          cine.two(P(), a, { d: 3 });
          await m.lines([
            ['raman', 'It is twenty past eleven. They will see us now. All of us.', { actor: a, mood: 'happy' }],
            [() => cine.near(P(), 12, 1.3, 1.62, { fov: 29 })],
            ['vetri', 'Then why are they still there?', { mood: 'worry' }],
            ['chhaya', 'Because they have moved the HAMMER, that is why.', { kind: 'phone', mood: 'worry' }],
            ['chhaya', 'I am at Pier 9, talking to a very sad waiter. The polite man has looked out of the window. He has drawn the curtains. He says: “Shall we do it a little EARLIER?”', { kind: 'phone', mood: 'angry' }],
            [() => cine.near(a, -10, 1.3, 1.66, { fov: 29 })],
            ['raman', 'The law says before midnight. If the hammer falls at half past eleven, midnight is only a time to go to BED.', { actor: a, mood: 'shock' }],
            [() => cine.near(P(), -12, 1.15, 1.62, { fov: 27 })],
            ['vetri', 'Then somebody in that room must keep them bidding.', { mood: 'calm' }],
            ['chhaya', 'I hoped you would say that. What is your jacket size?', { kind: 'phone', mood: 'sly' }],
          ]);
        });
        await fade(1, .4);
      },
    },
  ],
  then() { G.s.pow = []; keepLit([...NAYA, WEST, [70, 10, 200], [-150, 80, 160], [300, 180, 160]]); P().put(-203, 97, PI / 2); bikeAt(-200, 99, PI / 2); fade(0, .5); message('chhaya', 'Pier 9. Bring clean hands. I have a boat, a dinner jacket and a number: 41. Do NOT buy anything.'); },
});

// ===================================================================== 6. NUMBER FORTY-ONE
const LIT6 = () => [...NAYA, WEST, [70, 10, 200], [-150, 80, 160], [300, 180, 160]];
const SALOON = { w: 15, d: 8.4, h: 4, name: 'The saloon of the Courtesy', wall: 0x5b2238, wall2: 0x3d1628, floor: 0x7a4a2f, floor2: 0x5d3521, light: .95, start: [5.6, 2.6], cam: { dist: 11, up: 4.4, ty: 1.1, fov: 38 }, put: [
  ['rug', -.6, .1, 0, { w: 8.4, d: 5.6, c: 0x2b3a67, c2: 0xc9973f }], ['window', -3.4, -4.12, 0, { y: 1.35, w: 1.5, h: 1.1, moon: 0 }], ['window', 0, -4.12, 0, { y: 1.35, w: 1.5, h: 1.1, moon: 0 }], ['window', 3.4, -4.12, 0, { y: 1.35, w: 1.5, h: 1.1, moon: 0 }], ['clock', -6.2, -4.1, 0, { y: 2.6 }], ['frame', -5, -4.13, 0, { y: 1.7, w: .9, h: .7, c2: 0x8fd6ea }], ['plant', 6.7, -3.6, 0], ['plant', -7, 3.4, 0], ['table', 5.7, -2.6, 0, { w: .9, d: .9, c: 0x5b3a29 }],
], build(b, sld) {
  // the desk with the hammer on it, and a corner with a curtain round it
  b.box(-5.7, 0, 0, .8, 1.02, 1.5, 0x5b3a29, { id: 1910 }); b.box(-5.7, 1.02, 0, .95, .07, 1.65, 0x8a5a3b, { id: 1911 }); sld(-5.7, 0, .5, .85, 0, 0, 1.2);
  for (let i = 0; i < 13; i++) b.cyl(4.25 + (i % 2) * .05, 0, -3.9 + i * .2, .11, 3.1, 6, i % 2 ? 0x8c2f39 : 0x7a2631, { id: 1912 + i % 2 }); b.tube([4.27, 3.1, -4.1], [4.27, 3.1, -1.3], .03, 6, 0xffd23f, { id: 1914 }); for (let i = 0; i < 5; i++) b.cyl(-3.4 + (i - 2) * .3, 1.2, -4.02, .1, 0, 5, 0x8c2f39, { id: 1915 });
  for (const x of [-5, 1.6]) { b.tube([x, 3.6, -1], [x, 4, -1], .02, 4, 0xffd23f, { id: 1916 }); b.lathe(x, 3.35, -1, [[.34, 0], [.12, .24], [0, .26]], 12, 0xffd23f, { id: 1917 }); b.ball(x, 3.34, -1, .1, 0xfff2c0, { k: 5, id: 1918 }); }
} };
const SEATS = [[-1.9, -2.5, 'm3', 12, { 2: '#f6f3ec', 3: '#23232b' }], [-1.9, -.7, null, 41], [-1.9, 1.1, 'w3', 23, { 2: '#14a39a', 3: '#f6f3ec' }], [.7, -2.6, 'm6', 30, { 2: '#4a5d3a', 3: '#4a5d3a' }], [.7, -.8, 'm1', 19, { 2: '#6a1b9a', 3: '#23232b' }], [.7, 1.1, 'rane', 7]];
const saloon = (m, o = {}) => {
  const R = room(m, 'stage', SALOON), C = (x, z) => { const g = bagMesh(m, b => { b.box(0, .42, 0, .5, .08, .5, 0x8c2f39, { id: 1920 }); b.box(0, .5, -.23, .5, .62, .06, 0x8c2f39, { id: 1920 }); for (const p of [-1, 1]) for (const q of [-1, 1]) b.box(p * .21, 0, q * .21, .05, .42, .05, 0xffd23f, { id: 1921 }); }); g.position.set(R.X + x, R.y, R.Z + z); g.rotation.y = -PI / 2; };
  const A = {}; for (const [x, z, id, no, tint] of SEATS) { C(x, z); if (!id) continue; const a = R.actor(id, x, z, -PI / 2, { ghost: 1, tint }); a.brain = null; a.free = 1; a.fy = R.y; a.play('sit', { at: rr(0, 3) }); A[no] = a; a.no = no; if (no === 7) { a.hat = wear(a.man, 'wide'); a.sh = wear(a.man, 'shades'); } if (no === 12) wear(a.man, 'tash'); if (no === 30) wear(a.man, 'beard'); wear(a.man, 'paddle', { at: 'R', y: .02 }); }
  const k = R.actor('m5', -6.5, 0, PI / 2, { tint: { 2: '#17121f', 3: '#17121f', 5: '#f6f3ec' } }); k.brain = null; wear(k.man, 'bow', { at: 'chest', y: .22, z: .14 }); wear(k.man, 'specs'); A.k = k;
  // a cup of tea, steaming, behind a curtain
  const F = fx => { const x = R.X + 5.7, z = R.Z - 2.6, u = G.time * .4 % 1; fx.quad(x, R.y + .95 + u * .5, z, .16 + u * .2, .3, 0, [.8, .85, .9], .4 * (1 - u)); }; G.fxq.push(F); void o; return { R, A };
};
const PIER9 = [27, 364];
mission({
  id: 'd6', main: 1, scoped: 1, title: 'Number Forty-One', sub: 'Bid on everything. Buy nothing', pay: 2800, rep: 130, music: 'tense', endText: 'NOT SOLD', load: ['chhaya', 'rane', 'm1', 'm3', 'm4', 'm5', 'm6', 'w3', 'joseph', 'rosy'],
  giver: () => ({ x: PIER9[0], z: PIER9[1], name: 'Chhaya, at Pier 9', icon: 'C' }),
  stages: [
    {
      at: () => ({ x: PIER9[0] + 1.6, z: PIER9[1], yaw: -PI / 2, hour: NIGHT.d6, rain: 0 }), quiet: 1, run: async m => {
        gloom(m, NIGHT.d6, LIT6(), .1);
        await m.off();
        const [x, z] = PIER9, c = npc(m, 'chhaya', [x, z], PI / 2, 'Chhaya'); candle(m, x + .7, Y0 + .4, z + 1.2, .7);
        await meet(m, c, [
          ['chhaya', 'You are now Mr. Forty-One, of Geneva. You own lakes. You are BORED by lakes.', { mood: 'sly' }],
          ['vetri', 'Why forty-one?', { mood: 'calm' }],
          ['chhaya', 'It was the only number left. The others all wanted lucky ones.', { mood: 'calm' }],
          ['vetri', 'And what do I do?', { mood: 'worry' }],
          ['chhaya', 'Rich people do not want a thing. They want the thing that somebody ELSE wants. So you want it. Loudly. And just before you get it, you stop.', { mood: 'sly' }],
          ['vetri', 'And if I do not stop in time?', { mood: 'worry' }],
          ['chhaya', 'Then you have bought a coast, on a courier’s wages. Look at their FACES, Vetri. Before you raise your hand, find somebody who will raise it higher.', { mood: 'calm' }],
        ]);
        await fade(1, .4);
      },
    },
    {
      at: () => ({ x: PIER9[0] + 1.6, z: PIER9[1], yaw: -PI / 2, hour: 23.5, rain: 0 }), quiet: 1, run: async m => {
        gloom(m, 23.5, LIT6(), 0);
        disguise(m, 'gala'); wear(P().man, 'bow', { at: 'chest', y: .22, z: .14 }); wear(P().man, 'paddle', { at: 'R', y: .02 });
        const { R, A } = saloon(m), k = A.k, me = P(), X = R.X, Z = R.Z, y = R.y, AU = { actor: k, name: 'The auctioneer', kind: '' };
        me.put(X - 1.9, Z - .7, -PI / 2, y); me.locked = true; m.un.push(() => { P().stay = false; P().locked = false; P().man.stop?.(); }); me.stay = true; me.man.play('sit');
        const wide = { p: [X - 6.3, y + 2.75, Z + 3.4], at: [X - .5, y + .95, Z - .7], fov: 46 };
        fade(0, .6);
        await m.scene(async () => {
          shoot([X - 6.9, y + 2.9, Z + 3.9], [X - 1, y + 1, Z - .6], 50, [X - 6.3, y + 2.7, Z + 3.4]);
          await m.lines([
            ['clerk', 'Ladies and gentlemen. We begin a little early. The weather is… festive.', { ...AU, mood: 'calm' }],
            ['clerk', 'Lot one. One coast. Forty kilometres, two hills, one river. Comes with several people.', AU],
            [() => { shoot([X + 2.6, y + 1.5, Z - .6], [X + 5, y + 1.1, Z - 2.7], 34, [X + 3, y + 1.45, Z - .9]); }],
            ['vetri', '…I know that cough. I have climbed fourteen steps to that cough every night for three years.', { mood: 'worry', do: '' }],
            [() => { shoot(wide.p, wide.at, wide.fov); }],
            ['clerk', 'Shall we say one hundred crore?', AU],
          ]);
        });
        me.man.play('sit');
        const E = await auction(m, {
          man: k, wide, T: 150, start: 100, hard: -Math.min(2.4, m.fails * .8), meUp: () => { me.man.layer('pad', 'lampUp', 'r3'); setTimeout(() => me.man.layer('pad', null), 1300); },
          L: [
            { a: A[12], no: 12, lim: 540, hot: '“Ha! MINE. I shall put a golf course on it!”', warm: '“If HE wants it, there must be oil…”', cold: '“For that money I could buy a hospital. Or a smaller hospital.”' },
            { a: A[23], no: 23, lady: 1, lim: 640, hot: '“I MUST have it. I have already told people.”', warm: '“I would hate to lose to a man in that jacket…”', cold: '“My feet hurt, and it is only a beach.”' },
            { a: A[30], no: 30, lim: 760, hot: '“Attack! Attack!”', warm: '“Is young Geneva attacking? Then so must I…”', cold: '“Retreat. My wife is going to find out.”' },
            { a: A[19], no: 19, lim: 860, hot: '“Say a number. ANY number. I am winning.”', warm: '“Papa said: never let Switzerland have the last word…”', cold: '“I have run out of Papa.”' },
            { a: A[7], no: 7, lady: 1, lim: 1, hot: '…', warm: '…', cold: '(She has not moved all evening.)' },
          ],
          asks: [
            { q: 'Forgive me. Is the SEA included?', a: '…The sea is extra, sir.', heat: [12, 23], r: { 12: 'Extra? Then I want the SEA!' }, pause: 7 },
            { q: 'One small thing. Does it come with the goats?', a: 'The goats are not negotiable, sir.', heat: [23, 19], r: { 23: 'There are GOATS?' }, pause: 7 },
            { q: 'Could you read us clause four again? Slowly?', a: '“Clause… four. The buyer… shall not… be told… anything unpleasant.”', heat: [30, 12], r: { 30: 'Finally! A man who reads the ORDERS!' }, pause: 8 },
            { q: 'I have dropped my glasses.', a: 'You are not wearing glasses, sir. …Oh. I see. Everybody LOOK for the gentleman’s glasses!', heat: [19, 30], pause: 8 },
          ],
          events: [[.3, () => { m.chat([[.2, 0], ['meher', 'If you can hear me on this telephone: the whole of Harbour is on its rooftops.', phone]]); }], [.58, () => { S.rumble(.3); k.play('look', { fade: .3 }); m.chat([[.2, 0], ['clerk', 'Do draw that curtain closer, somebody. There is a glare.', AU]]); }], [.8, () => { play('chase'); }]],
        });
        G.s.flags.bid8 = E.price;
        await fade(1, .3);
      },
    },
    {
      at: () => ({ x: PIER9[0] + 1.6, z: PIER9[1], yaw: -PI / 2, hour: 23.86, rain: 0 }), quiet: 1, run: async m => {
        gloom(m, 23.86, LIT6(), 0);
        for (const a of [...m.actors]) m.drop(a);
        disguise(m, 'gala'); wear(P().man, 'bow', { at: 'chest', y: .22, z: .14 });
        const { R, A } = saloon(m), k = A.k, me = P(), X = R.X, Z = R.Z, y = R.y, AU = { actor: k, name: 'The auctioneer', kind: '' }, r = A[7], pr = Math.max(860, G.s.flags.bid8 || 860), cr = n => `${n} crore`;
        me.put(X - 1.9, Z - .7, -PI / 2, y); me.stay = true; me.locked = true; m.un.push(() => { P().stay = false; P().locked = false; P().man.stop?.(); });
        await m.sleep(.35); me.man.play('sit', { fade: .01 });
        fade(0, .4);
        await m.scene(async () => {
          shoot([X - 6.1, y + 2.3, Z + 2.4], [X - 1.4, y + 1, Z - .7], 42, [X - 5.6, y + 2, Z + 1.8]);
          S.hammer?.(undefined, 0, .7);
          await m.lines([
            ['clerk', `${cr(pr + 10)}, to Number forty-one. Our quiet friend from Geneva. Any more? …No?`, AU],
            [() => cine.near(me, 8, 1.35, 1.18, { fov: 30 })],
            ['vetri', '(Somebody. Anybody. PLEASE.)', { mood: 'shock', do: '' }],
            [() => { shoot([X - 4.6, y + 1.7, Z + .8], [X - 6.5, y + 1.45, Z], 30, [X - 4.9, y + 1.65, Z + .6]); S.hammer?.(undefined, 0, .8); }],
            ['clerk', 'Going once. Going twice. And for the third time, ladies and gentlemen…', AU],
            [() => { r.man.layer('pad', 'lampUp', 'r3'); shoot([X - 1.2, y + 1.45, Z + 2.2], [X + .7, y + 1.15, Z + 1.1], 30, [X - .9, y + 1.4, Z + 2]); }],
            ['rane', 'One crore more.', { actor: r, name: 'Number 7', mood: 'calm' }],
          ]);
          S.brass?.(330, .5); await m.sleep(.7);
          r.hat.visible = false; r.sh.visible = false; r.man.layer('pad', null); me.face?.(r, true);
          cine.near(r, 10, 1.15, 1.2, { fov: 28 });
          await m.lines([
            ['rane', 'Good evening, courier. Do not look so surprised. The Inspector said I might go out, if I wore a hat.', { actor: r, mood: 'sly' }],
            [() => cine.near(me, -12, 1.25, 1.2, { fov: 29 })],
            ['vetri', 'Madam Rane? You do not even LIKE this coast.', { mood: 'shock', do: '' }],
            [() => cine.near(r, -10, 1.1, 1.2, { fov: 27 })],
            ['rane', G.s.flags.hand === 'line' ? 'No. But once, on a dam, somebody told me that he delivers everything. I thought: then for once, let it ARRIVE.' : 'No. But once, on a dam, somebody took my hand and did not say one word about it. I have been thinking about that word.', { actor: r, mood: 'calm' }],
          ]);
          // the curtain in the corner moves
          const p = pillai(m, X + 5.6, Z - 2.9, -PI / 2, y); p.brain = null; p.fy = y; p.free = 1; S.rung(); p.go?.([X + 3.4, Z - .9], 1);
          shoot([X + .6, y + 1.75, Z + 1.7], [X + 4.2, y + 1.35, Z - 1.6], 38, [X + .9, y + 1.7, Z + 1.3]);
          await m.sleep(1.7); p.goal = null; p.face(me, true);
          await m.lines([
            ['pillai', 'I did wonder about Number forty-one. You thanked the waiter. Nobody in this room has ever thanked a waiter.', { actor: p, name: 'Mr. Pillai', kind: '', mood: 'calm' }],
            [() => { bare(me.man); cine.over(me, p, { fov: 34 }); }],
            ['vetri', 'Look out of the window, sir.', { mood: 'calm', do: '' }],
          ]);
          const C = coast(m); C.f.fill(.96); C.f[0] = 0;
          G.indoors = ''; shoot([SHIP.x + 6, 13, SHIP.z - 6], [SHIP.x - 360, 26, 60], 50, [SHIP.x + 4, 13.4, SHIP.z - 10], [SHIP.x - 330, 22, 40], 44, 9);
          play('tender'); await m.sleep(3.2);
          await m.lines([['clerk', '…Sir. There are LAMPS. There are… I cannot count them, sir. They are all the way up the HILLS.', { name: 'The auctioneer', kind: 'phone', auto: true }]]);
          C.off(); G.indoors = SALOON.name; G.cam.shot = R.shot;
          cine.near(p, 10, 1.2, 1.6, { fov: 28 });
          await m.lines([
            ['pillai', 'How very pretty. But do read to the end, kanna. “Upon the shore of the HARBOUR.” And where does the harbour stop? You ought to know. It is on every chart.', { actor: p, name: 'Mr. Pillai', kind: '', mood: 'calm' }],
            ['pillai', '“The harbour is that water where two lamps meet.” Your friend on the island has found a candle, I see. But this side is dark. One lamp meets nobody. So there IS no harbour. We are simply at sea. Do go on, please.', { actor: p, name: 'Mr. Pillai', kind: '', mood: 'sly' }],
            [() => { shoot([X - 4.6, y + 1.7, Z + .8], [X - 6.5, y + 1.45, Z], 30); }],
            ['clerk', 'It is eight minutes to twelve, sir. We… shall have a short pause. For BRANDY.', AU],
            [() => cine.near(me, 10, 1.15, 1.6, { fov: 28 })],
            ['vetri', 'Thatha. Can you light the lamp without the glass?', { kind: '', mood: 'worry' }],
            ['joseph', 'The glass is what THROWS it, kanna! Without the glass it is only a candle with ideas!', { kind: 'phone', mood: 'angry' }],
            ['rosy', 'What does it need? Something round? Something SHINY? …Joseph. How many saucepans does a lighthouse want?', { kind: 'phone', mood: 'sly' }],
          ]);
        });
        await fade(1, .4);
        R.leave();
      },
    },
  ],
  then() { P().put(DOOR()[0] + 2, DOOR()[1] - 6, 0); bikeAt(DOOR()[0] + 5, DOOR()[1] - 9, PI); fade(0, .5); message('rosy', 'Every woman in Harbour is walking up the lighthouse hill with a saucepan. If anybody asks: it is a LIGHTHOUSE, not a kitchen.'); },
});

// ===================================================================== 7. WHERE TWO LAMPS MEET
const SEA7 = [[300, 690], [238, 640], [262, 560], [350, 548], [404, 610], [372, 690]];
const RK7 = [[404, 398, 13], [352, 452, 12], [300, 424, 12], [262, 470, 11], [172, 862, 13], [232, 800, 12], [150, 806, 12], [286, 836, 12]];
const onDeck = (m, sh, id, u, v, yaw, o = {}) => { const p = sh.w(u, v, DECK + .03), a = m.actor(id, p[0], p[2], sh.yaw + yaw, { ghost: 1, y: p[1], ...(o.tint ? { tint: o.tint } : {}) }); a.brain = null; a.fy = p[1]; a.free = 1; if (o.act) a.play(o.act, { at: rr(0, 3), fade: .01 }); return a; };
const cheer = (m, x, z, n = 9) => { for (let i = 0; i < n; i++) setTimeout(() => { if (!m.over) S.horn(x + rr(-60, 60), z + rr(-60, 60), pick(['auto', 'truck', 'scooter'])); }, i * 160 + rr(0, 120)); };
mission({
  id: 'd7', main: 1, scoped: 1, title: 'Where Two Lamps Meet', sub: 'Two brothers, two lamps, seven minutes', pay: 3000, rep: 136, music: 'chase', endText: '40,418', load: ['joseph', 'rosy', 'biju', 'pintu', 'raman', 'kamala', 'rane', 'w1', 'w2', 'w3', 'm1', 'm3', 'm4', 'm5', 'm6'],
  giver: () => ({ x: DOOR()[0], z: DOOR()[1] - 3, name: 'The saucepan lighthouse', icon: 'J' }),
  stages: [
    {
      at: () => ({ x: DOOR()[0] + 1, z: DOOR()[1] - 7, yaw: 0, hour: NIGHT.d7, rain: 0 }), quiet: 1, run: async m => {
        gloom(m, NIGHT.d7, LIT6(), .25);
        await m.off(); await fade(1, .25);
        m.noBike = 1; await become(m, 'joseph', {}); document.getElementById('view').style.filter = ''; const { then30 } = await import('./map.js'); then30.on = 0;
        const [dx, dz] = DOOR(), y = JY(), J = me('Joseph'), CR = [['rosy', -2.3, -3.4], ['w1', -3.7, -4.4, { 2: '#e0218a' }], ['m4', -4.6, -6, { 2: '#f1ece0' }], ['pintu', 2.5, -3.5], ['w2', 3.9, -4.6], ['m6', 4.8, -6.2, { 2: '#2f9e5b' }], ['biju', 0, -8.6]], A = CR.map(([id, x, z, tint]) => { const a = m.actor(id, dx + x, dz + z, Math.atan2(-x, -(z + 5.4)), { tint }); a.brain = null; a.man.layer('pan', 'lampUp', 'arms'); return a; });
        const F = fx => { for (const a of A) { const h = a.y + 2.05, x = a.x + sin(a.yaw) * .1, z = a.z + cos(a.yaw) * .1; fx.quad(x, h, z, .62, .62, 9, [.72, .75, .82], .95); fx.quad(x, h, z, .9 + .1 * sin(G.time * 7 + a.x), .9, 0, [1, .75, .35], .6); } fx.quad(dx, y + 1.3, dz - 5.4, 3.4, 3.4, 0, [1, .65, .25], .8); fx.quad(dx, y + 1.35, dz - 5.4, .5, .8, 0, [1, .95, .7], 1); }; G.fxq.push(F); m.un.push(() => { const i = G.fxq.indexOf(F); if (i >= 0) G.fxq.splice(i, 1); }); spot(m, [dx, y + 2.4, dz - 5.4], [dx, y, dz - 5.4], -1.2, .5);
        P().put(dx, dz - 3.2, PI, y); P().locked = true;
        const wide = { p: [dx + 7.5, y + 4.2, dz - 13], at: [dx - .4, y + 1.7, dz - 4.6] };
        fade(0, .5);
        await m.scene(async () => {
          shoot(wide.p, wide.at, 46, [dx + 6.4, y + 3.8, dz - 12]);
          await m.lines([
            ['rosy', 'Forty-six saucepans, nine steel plates, one pressure cooker, and a TUBA. Where do you want them?', { actor: A[0], mood: 'happy' }],
            [() => cine.near(P(), 10, 1.3, 1.6, { fov: 30 })],
            ['joseph', 'Two hundred years of engineering. French glass. And tonight we do it with BREAKFAST.', { ...J, mood: 'worry' }],
            [() => cine.near(A[3], -10, 1.2, 1.35, { fov: 31 })],
            ['pintu', 'It is only a mirror, Thatha! A mirror does not know that it is a saucepan!', { actor: A[3], mood: 'happy' }],
            [() => shoot(wide.p, wide.at, 44)],
            ['joseph', 'Then hold them STILL! All the light has to land in one place. No, up. No, UP. Mrs. Fernandes, that is the MOON.', { ...J, mood: 'angry' }],
          ]);
        });
        const cam = { rail: 1, f(dt, c) { c.position.set(dx + 1.2, y + 3.1, dz - 14); c.lookAt(dx + .3, y + 2.1, dz - 4); c.fov = 44; } }, keep = m.tick(() => { if (!G.cut && (!G.cam.shot || G.cam.shot.rail)) G.cam.shot = cam; });
        m.goal('Bring all seven spots of light to the middle');
        m.chat([[2, 0], ['m4', 'My arms are ninety, Joseph! They were never told about this!', { name: 'Old Hamid', kind: '' }], [14, 0], ['rosy', 'If anybody drops MY saucepan, there will be no dinner until OCTOBER!', { kind: '' }]]);
        await saucepans(m, { names: ['Rosy', 'Saroja', 'Hamid', 'Pintu', 'Mrs. F.', 'Raja', 'Biju'], tired: 2.4 - Math.min(1.4, m.fails * .5) });
        m.goal(''); keep();
        lamp2.on = 1; lamp2.a = Math.atan2(SHIP.x - live.light.x, SHIP.z - live.light.z) + .9; lamp2.reach = 330; lamp2.dip = 30; S.brass?.(330, .7); play('chase'); sheets(m);
        await m.scene(async () => {
          shoot([live.light.x - 74, 60, live.light.z - 84], [live.light.x + 30, 42, live.light.z + 90], 46, [live.light.x - 66, 58, live.light.z - 76], null, 42, 7);
          const u = m.tick(dt => { lamp2.a -= dt * .06; });
          await m.lines([['joseph', 'Look at that. LOOK at it! Appa, are you looking? It is a FRYING PAN!', { kind: 'phone', mood: 'happy', auto: true }]]);
          u(); cine.near(A[0], 12, 1.3, 1.5, { fov: 30 });
          await m.lines([
            ['rosy', 'Good. You do not need me. Biju! The auto! I have just remembered one more lamp.', { actor: A[0], mood: 'calm' }],
            ['joseph', 'NOW? Where?', { ...J, mood: 'shock' }],
            ['rosy', 'Somewhere I have never been. I always sent the child.', { actor: A[0], mood: 'sad' }],
          ]);
        });
        await fade(1, .35);
      },
    },
    {
      at: () => ({ x: DOOR()[0] + 1, z: DOOR()[1] - 7, yaw: 0, hour: 23.88, rain: 0 }), music: 'chase', quiet: 1, run: async m => {
        gloom(m, 23.88, LIT6(), .4); m.noBike = 1; if (P().car) P().leave(true); P().put(DOOR()[0], DOOR()[1] - 4, 0, JY());
        const C = coast(m); C.f.set([0, .9, .92, .9, .95]); const rise = m.tick(dt => { for (let i = 1; i < 5; i++) C.f[i] = Math.min(.9997, C.f[i] + dt * .0011); }); void rise;
        stacks(m, RK7.map(([x, z, r]) => [x, z, r, 27]));
        const sh = ship(m, SHIP.x, SHIP.z, SHIP.yaw);
        setTimeout(() => fade(0, .5), 80);
        m.chat([[.6, 0], ['thomas', 'Brother! I have her! No. I have a rock. I have a very SURPRISED rock.', {}], [11, 0], ['joseph', 'Turn it gently, you donkey! It weighs two tonnes, it does not STOP when you stop!', {}], [16, 0], ['thomas', 'I have waited thirty years to be shouted at like this.', {}], [20, 0], ['vetri', 'The captain is trying to hide behind the rocks. Your side cannot see her, Thatha. Tell Thomas.', {}]]);
        toast('{s} turns the lamp. {x} takes the other one', '', 7);
        await crossing(m, { ship: sh, path: SEA7, v: 5.2, need: 11 - Math.min(5, m.fails * 1.5), time: 180 + m.fails * 25, rocks: RK7, smoke: 1 });
        m.goal(''); G.s.flags.ship8 = [+sh.x.toFixed(1), +sh.z.toFixed(1), +sh.yaw.toFixed(2)];
        S.win(); G.cam.add(.4);
        await fade(1, .35);
      },
    },
    {
      at: () => ({ x: DOOR()[0] + 1, z: DOOR()[1] - 7, yaw: 0, hour: 23.97, rain: 0 }), music: 'tense', quiet: 1, run: async m => {
        gloom(m, 23.97, LIT6(), 0); m.noBike = 1; if (P().car) P().leave(true); P().dress?.();
        const [sx, sz, sy] = G.s.flags.ship8 || [SHIP.x, SHIP.z, SHIP.yaw], sh = ship(m, sx, sz, sy), C = coast(m); C.f.set([0, .9998, .9998, .9998, .9998]);
        const L1 = live.light, L2 = live.ilight; lamp2.on = 1; lamp2.a = Math.atan2(sx - L1.x, sz - L1.z); lamp2.reach = hyp(sx - L1.x, sz - L1.z); lamp2.dip = 32; isle.hand = 1; isle.lit = 1; isle.beam = Math.atan2(sx - L2.x, sz - L2.z); isle.reach = hyp(sx - L2.x, sz - L2.z); m.un.push(() => { isle.hand = 0; isle.reach = 0; lamp2.on = 0; }); sheets(m);
        const at = (u, v, y = 0) => sh.w(u, v, DECK + y), put = (u, v, yaw) => { const p = at(u, v, .03); P().put(p[0], p[2], sy + yaw, p[1]); }; put(-1.2, 27, .4); const FL = solid(m, sx, sz, 40, 40, 0, DECK - .4, DECK + .02); void FL; put(-1.2, 27, .4);
        spot(m, at(-9, 30, 9), at(0, 27, 0), .55, .55); spot(m, at(12, 20, 10), at(0, 27, 0), .55, .4);
        const p = pillai(m, ...[at(1.7, 28.2)].map(q => q[0]), at(1.7, 28.2)[2], sy - 1.9, at(0, 0)[1]); p.brain = null; p.fy = at(1.7, 28.2, .03)[1]; p.free = 1; const k = onDeck(m, sh, 'm5', .6, 29.8, -2.6, { tint: { 2: '#17121f', 3: '#17121f', 5: '#f6f3ec' } }), r = onDeck(m, sh, 'rane', -3.4, 26.2, 1.2), bs = [['m3', -4.6, 29.4, 2, { 2: '#f6f3ec' }], ['w3', -3.2, 30.6, 2.4, { 2: '#14a39a' }], ['m6', 3.8, 30.4, -2.2, { 2: '#4a5d3a' }], ['m1', 4.8, 28.6, -1.8, { 2: '#6a1b9a' }]].map(([id, u, v, y2, tint]) => onDeck(m, sh, id, u, v, y2, { tint, act: 'look' })), AU = { actor: k, name: 'The auctioneer', kind: '' }, PL = { actor: p, name: 'Mr. Pillai', kind: '' };
        fade(0, .5);
        await m.scene(async () => {
          shoot(at(-8, 20, 6.5), at(.6, 28.5, 1.1), 44, at(-6.6, 21, 5.4));
          S.horn(sx, sz, 'truck');
          await m.lines([
            ['clerk', 'Two lamps, sir. They are both… on US.', { ...AU, mood: 'shock' }],
            [() => { cine.near(p, 14, 1.4, 1.6, { fov: 30 }); p.play('surrender', { fade: .3 }); }],
            ['pillai', 'So I see. One forgets how BRIGHT it is, when one is standing in it.', { ...PL, mood: 'worry' }],
            [() => { p.play(null); cine.over(p, P(), { fov: 33 }); }],
            ['vetri', '“The harbour is that water where two lamps meet.” We are in the harbour, sir.', { mood: 'calm' }],
            [() => cine.near(p, -12, 1.3, 1.6, { fov: 29 })],
            ['pillai', 'Then we are. And in a harbour there may be objections. Let us be correct about it. Who has COUNTED them?', { ...PL, mood: 'calm' }],
            [() => shoot([sx + 30, 4, sz - 34], at(0, 24, 3), 40, [sx + 26, 3.6, sz - 30])],
            ['kamala', 'I HAVE! Kamala, Harbour Police! With one constable for every street, and one for the goats! FORTY THOUSAND, FOUR HUNDRED AND SEVENTEEN!', { kind: 'phone', mood: 'angry' }],
            [() => cine.near(p, 10, 1.15, 1.6, { fov: 27 })],
            ['pillai', 'Seventeen. What an untidy number. Reflections, Inspector. Fireflies. One can always argue with an untidy number.', { ...PL, mood: 'sly' }],
            [() => cine.near(P(), -12, 1.2, 1.62, { fov: 28 })],
            ['vetri', 'Sir. Look up. Old Chowk side. Third floor of a two-floor building.', { mood: 'calm' }],
          ]);
        });
        // fourteen steps
        const l = LADP(), top = [l.l.x, l.l.z], [fx, fz] = foot(l), dirx = top[0] - fx, dirz = top[1] - fz, dl = hyp(dirx, dirz) || 1, tx = top[0] + dirx / dl * 1.9, tz = top[1] + dirz / dl * 1.9, ty = l.y1; let litUp = 0;
        const ro = m.actor('rosy', tx, tz, Math.atan2(-dirx, -dirz), { y: ty, ghost: 1 }); ro.brain = null; ro.fy = ty; ro.man.layer('lamp', 'lampUp', 'r3');
        const FX = fx => { if (litUp <= 0) return; const kk = clamp(litUp), y = ty + 1.95; fx.quad(tx, y, tz, 4.6 * kk, 4.6 * kk, 0, [1, .62, .22], .95); fx.quad(tx, y, tz, .5, .8, 0, [1, .95, .7], 1); fx.quad(tx, y, tz, 15 * kk, 15 * kk, 0, [1, .6, .2], .25); }; G.fxq.push(FX); m.un.push(() => { const i = G.fxq.indexOf(FX); if (i >= 0) G.fxq.splice(i, 1); }); const lt = m.tick(dt => { if (litUp > 0) litUp += dt * 1.4; }); void lt;
        await fade(1, .3); fade(0, .4); play('tender');
        await m.scene(async () => {
          shoot([tx + (dirz / dl) * 3 - dirx / dl * 3.4, ty + 1.9, tz - (dirx / dl) * 3 - dirz / dl * 3.4], [tx, ty + 1.35, tz], 38, [tx + (dirz / dl) * 2.4 - dirx / dl * 2.8, ty + 1.75, tz - (dirx / dl) * 2.4 - dirz / dl * 2.8], null, 33, 8);
          await m.lines([['rosy', '…thirteen. …FOURTEEN. My KNEE. Three years I sent that child up here, every night, in the rain. And I never once came to see who it was for.', { actor: ro, mood: 'sad' }], ['rosy', 'Well, Mr. Pillai. This one is from your own roof.', { actor: ro, mood: 'calm' }]]);
          litUp = .01; const sl = spot(m, [tx, ty + 2, tz], [tx, ty, tz], -1.2, .01), gl = m.tick(() => { sl[7] = Math.min(.8, litUp * .8); }); void gl; S.pick(); await m.sleep(1.5);
          shoot([tx - 26, ty + 9, tz + 30], [tx, ty + 1, tz], 32, [tx - 46, ty + 20, tz + 56], [tx + 4, ty + 2, tz], 44, 7); await m.sleep(3);
          const C0 = C.f; C0.fill(1); C0[0] = 0;
          cine.near(p, 8, 1.05, 1.6, { fov: 26 }); p.man.mood = { frown: .5, brow: .7 };
          await m.lines([
            ['pillai', 'That is… That is MY roof.', { ...PL, mood: 'shock' }],
            [() => { shoot([sx + 30, 4, sz - 34], at(0, 24, 3), 40); }],
            ['kamala', '…Forty thousand, four hundred and EIGHTEEN.', { kind: 'phone', mood: 'happy' }],
            [() => cine.near(P(), 12, 1.1, 1.62, { fov: 26 })],
            ['vetri', 'That used to be my number.', { mood: 'happy' }],
          ]);
          G.hour = 0; shoot([20, 30, 40], [70, 24, -14], 40, [30, 28, 30]); for (let i = 0; i < 4; i++) { S.bell(); await m.sleep(.75); }
          shoot(at(-3.2, 26.6, 1.8), at(.6, 29.8, 1.3), 34, at(-2.8, 27, 1.7));
          await m.lines([['clerk', 'Midnight. Lot one is… withdrawn. Objected to. By, ah. Everybody.', { ...AU, mood: 'worry' }]]);
          S.hammer?.(undefined, 0, 1); cheer(m, 0, 60, 12); S.win();
          shoot([sx, 16, sz], [sx - 340, 24, 40], 48, [sx + 2, 40, sz + 20], [sx - 320, 14, 30], 56, 8);
          await m.sleep(4.4);
        });
        await fade(1, .5);
      },
    },
  ],
  then() { P().put(27, 364, 0); bikeAt(30, 362, 0); fade(0, .5); message('chhaya', 'I do not want to spoil the party. But the captain has just jumped off that ship. With the brandy. And the ship has not stopped.'); },
});
const LADP = () => ladderRoof(-60, -80, 7, 8);

// ===================================================================== 8. THE DIFFERENCE
const GATE8 = [[402, 742, 19], [338, 716, 18], [280, 668, 17], [246, 604, 17], [262, 540, 17], [214, 492, 17], [148, 476, 18]], FROM8 = [470, 772];
const ROCK8 = (() => { const L = []; GATE8.forEach(([x, z, w], i) => { const q = GATE8[i - 1] || FROM8, a = Math.atan2(x - q[0], z - q[1]); for (const e of [-1, 1]) for (const [d, r, f] of [[w + 9.5, 8.5, 0], [w + 25, 10, (i % 2 ? 9 : -9)]]) L.push([x + cos(a) * d * e + sin(a) * f, z - sin(a) * d * e + cos(a) * f, r]); }); for (const q of [[330, 610, 11], [300, 560, 10], [196, 560, 11], [204, 640, 12], [340, 770, 10], [396, 672, 12], [300, 500, 10], [262, 470, 9]]) L.push(q); return L.filter(([x, z, r]) => GATE8.every(([gx, gz, w], i) => { const q = GATE8[i - 1] || FROM8, dx = gx - q[0], dz = gz - q[1], l = hyp(dx, dz), t = clamp(((x - q[0]) * dx + (z - q[1]) * dz) / (l * l)), px = q[0] + dx * t, pz = q[1] + dz * t; return hyp(x - px, z - pz) > r + 12.5 + (i ? 1.5 : 4); })); })();
mission({
  id: 'd8', main: 1, scoped: 1, title: 'The Difference', sub: 'Nine thousand tonnes, eleven millionaires, no captain', pay: 4200, rep: 160, music: 'chase', endText: 'CHAPTER EIGHT COMPLETE', load: ['joseph', 'rosy', 'raman', 'kamala', 'rane', 'chhaya', 'zoya', 'm1', 'm3', 'm4', 'm5', 'm6', 'w3', 'cop'],
  giver: () => ({ x: PIER9[0], z: PIER9[1], name: 'The ship with no captain', icon: '!' }),
  stages: [
    {
      at: () => ({ x: PIER9[0] + 1.6, z: PIER9[1], yaw: 0, hour: NIGHT.d8, rain: 0 }), quiet: 1, run: async m => {
        gloom(m, .05, LIT6(), 0); m.noBike = 1; if (P().car) P().leave(true); await fade(1, .3);
        const sh = ship(m, FROM8[0], FROM8[1], Math.atan2(GATE8[0][0] - FROM8[0], GATE8[0][1] - FROM8[1])), C = coast(m), sy = sh.yaw; C.f.fill(1); C.f[0] = 0; stacks(m, ROCK8); isle.hand = 1; isle.lit = 1; isle.beam = Math.atan2(sh.x - live.ilight.x, sh.z - live.ilight.z); lamp2.on = 1; lamp2.a = Math.atan2(sh.x - live.light.x, sh.z - live.light.z); lamp2.dip = 32; lamp2.reach = 480; isle.reach = 420; m.un.push(() => { isle.hand = 0; isle.reach = 0; lamp2.on = 0; });
        const at = (u, v, y = 0) => sh.w(u, v, DECK + y); const FL = solid(m, sh.x, sh.z, 40, 40, 0, DECK - .4, DECK + .02); void FL; const q = at(-.6, 31, .03); P().put(q[0], q[2], sy + .6, q[1]);
        const r = onDeck(m, sh, 'rane', 1.2, 31.6, -1.6), k = onDeck(m, sh, 'm5', 2.4, 33.4, -2.4, { tint: { 2: '#17121f', 3: '#17121f', 5: '#f6f3ec' } }), g = onDeck(m, sh, 'm6', -2.4, 34, 2.4, { tint: { 2: '#4a5d3a', 3: '#4a5d3a' }, act: 'look' }); spot(m, at(-9, 31, 9), at(0, 32, 0), .55, .55);
        fade(0, .5);
        await m.scene(async () => {
          shoot(at(-5.4, 26.6, 3.6), at(.6, 32.4, 1.2), 42, at(-4.6, 27.4, 3.2)); S.rumble(.6);
          await m.lines([
            ['clerk', 'The captain has gone, the crew has gone, and the engine is at FULL! There is nobody driving this ship!', { actor: k, name: 'The auctioneer', kind: '', mood: 'shock' }],
            [() => cine.near(r, 10, 1.25, 1.62, { fov: 30 })],
            ['rane', 'There are rocks out there. I have seen the chart. I was going to put a hotel on them.', { actor: r, kind: '', mood: 'worry' }],
            [() => cine.near(P(), -10, 1.25, 1.62, { fov: 29 })],
            ['vetri', 'Thatha. She is going on to the rocks. With everybody.', { mood: 'worry' }],
            ['thomas', '…They wanted a dark coast, boy. For thirty years they were very glad of the dark. We could simply go to bed.', { kind: 'phone', mood: 'angry' }],
            ['joseph', 'Thomas.', { kind: 'phone', mood: 'calm' }],
            ['thomas', '…I KNOW, I know. I am turning it. That is the difference between them and us. It is a very annoying difference.', { kind: 'phone', mood: 'sad' }],
            [() => cine.over(r, P(), { fov: 33 })],
            ['rane', 'Can you drive a ship?', { actor: r, kind: '', mood: 'worry' }],
            ['vetri', 'I drove a train once.', { mood: 'calm' }],
            ['rane', 'And how did that END?', { actor: r, kind: '', mood: 'shock' }],
            ['vetri', 'On time.', { mood: 'sly' }],
          ]);
        });
        await fade(1, .3);
        for (const a of [...m.actors]) m.drop(a); setTimeout(() => fade(0, .4), 100);
        m.chat([[1, 0], ['joseph', 'I shall light the gap, and Thomas will light the rocks. Steer for MY lamp. Turn her before you need to. She has the manners of a buffalo.', {}], [22, 0], ['rane', 'There is champagne coming down the STAIRS.', { name: 'Madam Rane', kind: 'phone' }], [18, 0], ['thomas', 'There is a nice one coming up on your left. I sat on it for a week once, in 1994.', {}], [18, 0], ['m6', 'I should like to withdraw my bid!', { name: 'Number 30', kind: 'phone' }]]);
        toast('{a} ahead, {b} astern. Turn her EARLY', '', 6);
        const E = await steer(m, { ship: sh, gates: GATE8, rocks: ROCK8, from: FROM8, hull: 3 + Math.min(2, m.fails), v0: 5, hit: h => { if (h < 2) m.chat([[.4, 0], ['joseph', 'That was a rock. The rock was there FIRST, kanna.', {}]]); }, each: (i, n) => { if (i === n - 1) play('tender'); } });
        G.s.flags.hull8 = E.hits < .5 ? 0 : 1; m.goal(''); S.win(); word('THROUGH!', sh.x, 34, sh.z, '#7dffa8', 2); S.horn(sh.x, sh.z, 'truck'); cheer(m, 60, 360, 10);
        await m.sleep(1.2);
        await fade(1, .4);
      },
    },
    {
      at: () => ({ x: PIER9[0] + 1.6, z: PIER9[1], yaw: 0, hour: 1.1, rain: 0 }), music: 'tender', quiet: 1, run: async m => {
        gloom(m, 1.1, LIT6(), 0); m.noBike = 1; P().man.hidden = false;
        const sh = ship(m, 112, 470, -1.45), C = coast(m), [x, z] = PIER9; void sh; C.f.fill(1); C.f[0] = 0; isle.lit = 1;
        const k = m.actor('kamala', x + 1.4, z - .2, -PI / 2), r = m.actor('rane', x + .6, z + 2.6, -2.6), au = m.actor('m5', x - 1.8, z + 2.4, 2.7, { tint: { 2: '#17121f', 3: '#17121f', 5: '#f6f3ec' } }), c = m.actor('chhaya', x - 2.6, z - .6, 1.4), B = [['m3', 3.6, 3.4, { 2: '#f6f3ec' }], ['w3', 4.8, 2.8, { 2: '#14a39a' }], ['m6', 5.8, 3.6, { 2: '#4a5d3a' }], ['m1', 6.8, 2.7, { 2: '#6a1b9a' }]].map(([id, a, b, tint]) => { const q = m.actor(id, x + a, z + b, PI + rr(-.4, .4), { tint }); q.brain = null; q.play('sitthink', { at: rr(0, 3) }); return q; }); void B; for (const a of [k, r, au, c]) a.brain = null; const co = m.actor('cop', x + 8, z + 1.4, -1.9); co.brain = null;
        P().put(x - .6, z - .2, PI / 2, Y0); candle(m, x + .4, Y0 + .4, z + 1.2, .6);
        fade(0, .6);
        await m.scene(async () => {
          shoot([x - 5.4, 3.3, z - 4.6], [x + 1.6, 1.4, z + 1], 44, [x - 4.6, 3, z - 4]);
          await m.lines([
            ['kamala', `Eleven buyers, one auctioneer, nine hundred crore in promises, and ${G.s.flags.hull8 ? 'a hole the size of a goat' : 'not one scratch on the paint'}. It has been a lovely evening.`, { actor: k, mood: 'happy' }],
            [() => cine.near(r, 10, 1.3, 1.62, { fov: 30 })],
            ['rane', 'I believe I am under arrest again. May I keep the hat?', { actor: r, mood: 'calm' }],
            [() => cine.two(P(), k, { d: 2.9 })],
            ['kamala', 'She may. And HIM? Where is he?', { actor: k, mood: 'angry' }],
            [() => cine.near(au, -10, 1.3, 1.62, { fov: 31 })],
            ['clerk', 'He left at five minutes past, madam, in a small boat. With a canvas sack. He folded his napkin. He asked me to give this to the courier.', { actor: au, name: 'The auctioneer', mood: 'worry' }],
          ]);
        });
        await letter(m, ['Dear Vetri,', 'I counted them as well, from the boat. I also made it *40,418*. It was the most beautiful thing that anybody has ever done to me.', 'But an objection only stops a SALE. The letters are still the letters, and I have until midnight on the *ninth of July*. I shall keep them dry.', 'I am going home. You know the way. *Mind the ladder.*'], { head: 'The Courtesy, 12:05 am', sign: 'V. Pillai. (The waiter has stolen a spoon.)' });
        await m.scene(async () => {
          cine.near(P(), 12, 1.25, 1.62, { fov: 29 });
          await m.lines([
            ['vetri', 'He is not running away. He has gone HOME.', { mood: 'worry' }],
            [() => { S.ring(); cine.near(P(), -14, 1.2, 1.62, { fov: 28 }); }],
            ['raman', 'Kanna. I am at the tide gate. It is open, and both the winches are gone. He SOLD them. In May. There is a receipt nailed to the wall.', { kind: 'phone', mood: 'worry' }],
            ['vetri', 'We will find another winch in the morning, Appa. It is one gate.', { mood: 'calm' }],
            ['raman', 'I am not ringing about the gate.', { kind: 'phone', mood: 'sad' }],
          ]);
          G.rainTo = .25; const bed = seabed(m); tide(m, -3.4, 7); shoot([-88, 8.5, 368], [-60, -2.5, 470], 48, [-84, 10.5, 366], [-62, -2, 520], 50, 11);
          await m.lines([
            ['raman', 'I am looking at boats lying on their sides. I can see the old island road, kanna. The one that went under when you were four.', { kind: 'phone', mood: 'worry' }],
            ['raman', 'The sea has gone OUT.', { kind: 'phone', mood: 'shock' }],
          ]);
          await m.sleep(1.4); bed.off(); cine.near(P(), 8, 1.05, 1.62, { fov: 26 }); S.thunder(.4); G.fx.flash = .8;
          await m.lines([['vetri', 'Tides go out, Appa.', { mood: 'worry' }], ['raman', 'Not like this. When it goes out as far as this, it is only taking a RUN-UP.', { kind: 'phone', mood: 'shock' }]]);
          await m.sleep(1.2);
        });
        await fade(1, .7);
        G.lockHour = false;
      },
    },
  ],
  then() { G.s.ch8 = 1; G.s.pow = []; G.rainTo = .5; P().put(27, 362, 0); bikeAt(30, 360, 0); fade(0, .6); message('zoya', 'The power is back. We found the city’s fuses. They were in his FRIDGE, Vetri. In alphabetical order.'); toast('Chapter Nine begins at the edge of the sea', 'gold', 7); },
});
void narrate; void letter; void choose; void lerp; void damp; void wrap; void lightUp; void keepLit; void lamp2; void coast; void LAMPS; void here; void stand; void place; void rr; void ground; 
