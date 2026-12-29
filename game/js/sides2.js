// More people with small problems: the side stories of Chapters 4 to 7.
import { G, rr, pick, dist, emit } from './state.js';
import { cine, message } from './story.js';
import { live } from './marks.js';
import { hud, toast, word, fade, shout, choose, banner } from './hud.js';
import { S, play } from './sfx.js';
import { I } from './input.js';
import { place } from './map.js';
import { life, giveRider } from './life.js';
import { Person } from './people.js';
import { tale, meet, npc, free } from './tales.js';
import { P, bagMesh, night, quiet, people, nearest, ground, land, clamp, damp, wrap, letter } from './kit.js';
import { thomas } from './ch4.js';
import { bikeAt } from './ch1.js';
import { Pal, eyes, dogMesh } from './bots.js';
import { shoot } from './ch9.js';
import { fishing, penalties, lineup, tapes, texting, kiteFight, steps } from './games2.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
export const sky = (m, h, rain = 0, dens = .4) => { G.hour = h; G.rain = G.rainTo = rain; if (!rain) G.wet = Math.min(G.wet, .3); quiet(m, dens); };
// the picture behind a game, and away again afterwards
export const behind = async (cam, f) => { cam(); try { return await f(); } finally { G.cam.shot = null; } };
export const as = (a, o = {}) => ({ actor: a, name: a.nm, ...o });
export const near = (a, d = 2, s = 0) => { const y = a.yaw + s; return { x: a.x + sin(y) * d, z: a.z + cos(y) * d, yaw: y + PI, y: a.y }; };
// said while your hands are busy: along the bottom, clear of the game
export const say2 = (a, s) => { if (s) G.mission?.say?.(a.id || 'x', s, { actor: a, name: a.nm, auto: true, bg: true }).catch(() => { }); };

// =====================================================================  19  THE CHAIRMAN
const JT = () => [live.ijet[0] - 1, live.ijet[1] + 2.6, 1.36], JQ = () => ({ x: JT()[0], z: JT()[1], y: 1.36 });
const bucket = (m, a) => { const g = bagMesh(m, b => { b.tube([0, 0, 0], [0, .42, 0], .2, 12, 0x5fa8d3, { id: 1700, r2: .25 }); b.tube([0, .36, 0], [0, .38, 0], .23, 12, 0x14506e, { id: 1701 }); }); g.position.set(a.x + .75, a.y, a.z + .2); return g; };
const rod = (m, a) => { const g = bagMesh(m, b => { b.tube([0, .9, .3], [0, 2.7, 2.6], .025, 5, 0x6d4c35, { id: 1702, r2: .01 }); b.tube([0, 2.7, 2.6], [0, .2, 3], .006, 3, 0xffffff, { id: 1703 }); }); g.position.set(a.x + .3, a.y, a.z); g.rotation.y = a.yaw; return g; };
tale('s19', 'The Chairman', 'He has not missed a meeting in thirty years', 'i8', 'Thomas', JT, [
  { at: () => ({ x: JT()[0], z: JT()[1] + 2.4, yaw: PI, y: 1.36, hour: 17.4, rain: 0 }), music: 'tender', run: async m => {
    sky(m, 17.4); const q = JQ(), a = thomas(m, q.x, q.z, PI, q.y); a.brain = null; a.play('sit'); bucket(m, a);
    await meet(m, a, [
      ['thomas', 'Shh. Sit. He can hear a man’s SHOES.', { mood: 'calm' }], ['vetri', 'Who can?'],
      ['thomas', 'The Chairman. He lives under this jetty. He was here before I was. He is as long as my arm, and he has a face like a bank.', { do: 'talk1' }],
      ['vetri', 'And you want to catch him.'], ['thomas', 'I have wanted to catch him since 1996. He takes the bait, he leaves the hook, and I do believe that he NODS.', { mood: 'sly' }],
      ['vetri', 'Thirty years. After one fish.'], ['thomas', 'It is a small island, boy. One has to have a colleague.', { mood: 'calm' }],
      ['thomas', 'My hands shake now. Yours do not. Take the rod.', { mood: 'sad' }]], { y: 1.36 });
    rod(m, a); m.goal('Hook in front of a fish, wait, then reel. When it runs, let go');
    const Q = ['Good. A sprat. That is the secretary.', 'Ha! She is the treasurer. She is always cross.'];
    await behind(() => shoot([a.x + 6, a.y + 3.2, a.z - 6], [a.x, a.y + 1.4, a.z], 40, [a.x + 4.6, a.y + 2.6, a.z - 6.6], undefined, 38, 40), () => fishing(m, [{ nm: 'It is a small one!', d: .34, pull: .75, n: 3, col: '#cfd8dc', s: .62 }, { nm: 'It is a rude one!', d: .58, pull: 1, n: 4.4, col: '#f7a516', s: .95 }, { nm: 'IT IS HIM!', d: .88, pull: 1.3, n: 7, col: '#8b2f3a', s: 1.75 }], { on: i => Q[i] && say2(a, Q[i], 3), snap: i => say2(a, i === 2 ? 'He has been snapping that line since you were BORN. Let him run!' : 'When he pulls, you WAIT. When he waits, you pull. It is just like my brother.', 3.6) }));
    m.goal('');
  } },
  { at: () => ({ x: JT()[0], z: JT()[1] + 2.4, yaw: PI, y: 1.36, hour: 18.3, rain: 0 }), music: 'tender', run: async m => {
    sky(m, 18.3); const q = JQ(), a = thomas(m, q.x, q.z, PI, q.y); a.brain = null; bucket(m, a); a.play('crouch');
    await meet(m, a, [
      ['thomas', '…So that is what you look like.', { mood: 'shock' }], ['vetri', 'He is enormous.'], ['thomas', 'He has gone GREY. Look at him. When did that happen?', { mood: 'sad' }],
      ['vetri', 'Do you want me to find a bigger bucket?'],
      ['thomas', 'There were eleven years when nobody came to this island at all. Not a boat. I used to sit here in the evening and tell him the news. There was no news. I told him that as well.', { mood: 'calm' }],
      ['thomas', 'He never once left before the end.', { mood: 'sad' }],
      [() => shoot([a.x + 3.4, a.y + 2.3, a.z - 3], [a.x, a.y + 1, a.z - .6], 34, [a.x + 2.6, a.y + 1.8, a.z - 3.4], undefined, 30, 8)],
      ['vetri', '…I will hold the bucket.'], ['thomas', 'Slowly. He is not a young fish. There. Off you go, sir.', { mood: 'calm' }],
      [() => { S.splash(1.4); word('PLOP.', a.x, a.y + 1.1, a.z - 2.4, '#ffffff', 1.4); }], ['vetri', 'What will you do now?'],
      ['thomas', 'Same time tomorrow. He has seen your bait now. He will have IDEAS about it.', { mood: 'happy' }], ['vetri', 'He nodded.'], ['thomas', 'I TOLD you that he nods!', { mood: 'elated' }]], { y: 1.36 });
  } }], { tidy: 1, pay: 450, load: ['joseph'], end: 'ANY OTHER BUSINESS', then() { message('thomas', 'He was twenty minutes late this evening. He is SULKING. It was a very good meeting.'); } });

// =====================================================================  20  THE SECOND HALF
const PITCH = () => [live.ibanyan[0] + 12, live.ibanyan[1] + 14];
const crowd20 = (m, a) => people(m, [['m4', a.x - 4, a.z + 2.2, 2.2, 'talk1', { 2: '#f1ece0' }], ['w2', a.x - 3, a.z + 3.4, 2.4, 'sitthink'], ['w4', a.x + 3.6, a.z + 3, -2.4, 'happy', { 2: '#e0218a' }], ['m2', a.x + 4.8, a.z + 1.6, -2, 'folded'], ['m1', a.x - 5, a.z + .4, 1.8, 'look', { 2: '#14a39a' }]]);
tale('s20', 'The Second Half', 'It has been half time since 1996', 'i8', 'Joseph and Thomas', PITCH, [
  { at: () => ({ x: PITCH()[0], z: PITCH()[1] + 3, yaw: PI, hour: 16.2, rain: 0 }), music: 'comic', run: async m => {
    sky(m, 16.2); const q = free(...PITCH()), t = thomas(m, q.x, q.z, 0, q.y), j = npc(m, 'joseph', [q.x + 1.7, q.z + .4], -.5, 'Joseph Thatha'), T = as(t), J = as(j); t.brain = j.brain = null; crowd20(m, q);
    if (!m.fails) await meet(m, t, [
      ['joseph', 'It is NIL–ONE.', { ...J, do: 'folded', mood: 'angry' }], ['thomas', 'It was OFFSIDE.', { ...T, mood: 'angry' }], ['vetri', 'What was?'],
      ['thomas', 'The Island against Harbour Town. The Cup. Sixteenth of June, 1996. They were one up at half time.', T], ['vetri', 'And after half time?'],
      ['joseph', 'There was no after. People sat down to eat an orange. Then the letters came, and then the boats came, and nobody ever got UP again.', { ...J, mood: 'sad' }],
      ['thomas', 'I have still got the whistle. I have never blown it. One cannot leave a match at HALF TIME, boy. It is not decent.', { ...T, mood: 'sad' }],
      ['vetri', 'How many players have you got?'], ['thomas', 'Eight knees.', { ...T, mood: 'worry' }], ['joseph', 'He means between ALL of us.', J],
      ['thomas', 'So it will be penalties. Five each. You kick for the Island, and you keep for the Island.', T], ['vetri', 'I am from Harbour.'], ['thomas', 'You ROWED here. That is how it is done.', { ...T, mood: 'happy' }]]);
    G.cut = false; t.play('surrender', { fade: .2 }); S.whistle(P().x, P().z); word('PEEEEP!', t.x, t.y + 3.6, t.z, '#ffd23f', 1.8); await m.sleep(1.1); t.play('hips');
    m.goal('Your kick: {s} aims, hold {x} for power. Their kick: dive!');
    const G1 = ['He looks where he is going to put it! Do NOT look where you are going to put it!', 'My GRANDMOTHER could have kept that out!', 'That is how we did it in ’88!'], R = await behind(() => cine.near(t, 20, 4.4, 2, { fov: 42 }), () => penalties(m, { us: 0, th: 1, them: 1, n: 5, names: ['ISLAND', 'HARBOUR'], on: (k, ok) => { if (ok) say2(t, pick(G1), 2.4); else say2(j, k === 'shot' ? pick(['HA!', 'Biju is a WALL!', 'Did you see that, Thomas?']) : pick(['GOAL! Write it DOWN!', 'And that one was NOT offside!']), 2.2); } }));
    m.goal(''); m.st.R = R; if (R.us <= R.them) m.fail(`Island ${R.us}, Harbour ${R.them}. Thomas says that the sun was in your eyes`);
  } },
  { at: () => ({ x: PITCH()[0], z: PITCH()[1] + 3, yaw: PI, hour: 17.3, rain: 0 }), music: 'tender', run: async m => {
    sky(m, 17.3); const q = free(...PITCH()), t = thomas(m, q.x, q.z, 0, q.y), j = npc(m, 'joseph', [q.x + 1.7, q.z + .4], -.5, 'Joseph Thatha'), T = as(t), J = as(j); t.brain = j.brain = null; for (const a of crowd20(m, q)) a.play(pick(['happy', 'elated', 'dance1']));
    await meet(m, t, [
      [() => { S.whistle(P().x, P().z); word('PEEP! PEEP! PEEEEEP!', t.x, t.y + 3.6, t.z, '#ffd23f', 1.9); }], ['thomas', 'FULL TIME!', { ...T, mood: 'elated', do: 'elated' }], ['joseph', 'Thirty years and eleven minutes. That is a very long match.', { ...J, mood: 'calm' }],
      ['thomas', 'You played well. For an old man.', T], ['joseph', 'I am FOUR MINUTES older than you.', J], ['thomas', 'It shows.', { ...T, mood: 'sly' }],
      [() => cine.two(t, j, { d: 2.4 })], ['joseph', '…Thomas. It was offside.', { ...J, mood: 'sad' }], ['thomas', 'WHAT?', { ...T, mood: 'shock' }],
      ['joseph', 'The goal. I was standing right behind him. It was offside by a yard. I have been meaning to mention it.', { ...J, mood: 'worry' }],
      ['thomas', 'I did not speak to you for THIRTY YEARS!', { ...T, mood: 'angry' }], ['joseph', 'Not because of THAT, surely.', { ...J, mood: 'shock' }], ['thomas', '…No. But it did not HELP.', { ...T, mood: 'happy' }],
      ['vetri', 'Is there an orange?'], ['thomas', 'There is. I kept it for you. It is a different orange.', { ...T, mood: 'happy' }]]);
  } }], { tidy: 1, pay: 550, load: ['joseph'], end: 'FULL TIME', music: 'comic' });

// =====================================================================  21  FIVE VETRIS
const GAR = () => [live.garage.x + 6, live.garage.z + 2]; const BL = '#3a86ff', RD_ = '#d2342a', YE = '#f2c14e', GN = '#2f9e5b', WH = '#f6f3ec';
tale('s21', 'Five Vetris', 'Somebody is being very kind in your name', 'p8', 'Biju', GAR, [
  { at: () => ({ x: GAR()[0], z: GAR()[1] - 3, yaw: 0, hour: 10.5, rain: 0 }), music: 'comic', run: async m => {
    sky(m, 10.5); const a = npc(m, 'biju', GAR(), PI, 'Biju'), D = npc(m, 'w2', [a.x - 1.8, a.z + .5], PI + .4, 'Mrs. D’Souza'), h = npc(m, 'm4', [a.x + 1.9, a.z + .5], PI - .4, 'Old Hamid', { tint: { 2: '#f1ece0' } });
    await meet(m, a, [
      ['biju', 'Vetri! The hero! What a night you have had!', { do: 'elated', mood: 'happy' }], ['vetri', 'I was asleep by nine.'],
      ['w2', 'Such a MODEST boy. You carried my gas cylinder up four floors. You would not even take a biscuit.', { ...as(D), mood: 'happy' }], ['vetri', 'Aunty, I have never been in your building.'],
      ['m4', 'And you mended my gate! In the rain! I called out “Who is that?” and you said: “It is only Vetri.”', { ...as(h), mood: 'happy' }], ['vetri', '…It was not.'],
      ['biju', 'It has been going on for WEEKS. Umbrellas. Roofs. A goat got DOWN from something. I thought that you were showing off.', { mood: 'sly' }],
      ['biju', 'So there is a FALSE Vetri. And he is better than you are. I have asked everybody who is about the right height to come and stand against my wall.', { do: 'talk2', mood: 'sly' }]]);
    m.goal('Listen to the witnesses. Then pick the man');
    const W = [{ sh: BL, m: 0, w: 1 }, { sh: RD_, m: 1 }, { sh: BL, m: 1, h: 1 }, { sh: BL, m: 1, b: 1 }, { sh: YE, m: 1, u: 1 }], W2 = [{ sh: RD_, w: 1, b: 1 }, { sh: GN, w: 1, b: -1, u: 1, m: 1 }, { sh: YE, b: 1, m: 1 }, { sh: BL, w: -1, u: 1 }, { sh: WH, w: -1, b: -1, m: 1 }], W3 = [{ sh: YE, m: 1, k: 1 }, { sh: BL, k: 1, h: 1, u: 1 }, { sh: GN, h: 1 }, { sh: BL, m: 1, h: 1, k: 1 }, { sh: GN, k: 1, h: 1 }];
    const R = await behind(() => cine.near(a, 24, 4.4, 2, { fov: 40 }), () => lineup(m, [
      { men: W, ans: 3, say: [['Mrs. D’Souza', 'A blue shirt. And a moustache, dear. A kind one.'], ['Old Hamid', 'NO cap. I always look at the cap. Mine was stolen by a cow.']] },
      { men: W2, ans: 4, say: [['Selvi', 'He had a watch. He looked at it, and then he stayed anyway.'], ['Auto Mani', 'A bag. But no umbrella! In THAT rain!'], ['Pintu', 'It was NOT a red shirt. Red is MINE.']] },
      { men: W3, ans: 4, say: [['Miss Philomena', 'A cap, and a scarf round his neck. He wiped the plate with it afterwards.'], ['Kumar', 'No umbrella. I offered him mine.'], ['Old Hamid', 'A big moustache! …These are my WIFE’S glasses. Everything I see in them is the other way about.']] }],
      { title: 'WHICH VETRI?', on: (r, ok) => say2(a, ok ? ['Him? He says that he only did the cylinder. Somebody ELSE did the gate!', 'He did the roof! But he heard about it from somebody. Bring in the NEXT five!', 'Take off the CAP, sir!'][r] : pick(['He says that he was at his SISTER’S.', 'Him? He has never carried ANYTHING.', 'No, no. That one owes me money.']), 3) }));
    m.st.w = R.wrong; m.goal('');
  } },
  { at: () => ({ x: GAR()[0], z: GAR()[1] - 3, yaw: 0, hour: 11.4, rain: 0 }), music: 'tender', run: async m => {
    sky(m, 11.4); const c = npc(m, 'cop', GAR(), PI, 'Constable Murugan'), b = npc(m, 'biju', [c.x + 2, c.z + .4], PI - .4, 'Biju'); c.play('sad');
    await meet(m, c, [
      ['biju', 'A POLICEMAN?', { ...as(b), mood: 'shock' }], ['cop', 'Murugan, sir. Constable, sir. It is my day off, sir.', { mood: 'worry' }], ['vetri', 'Why are you being me?'],
      ['cop', 'The posters, sir. “Wanted.” It was I that put them up. Two hundred and twelve of them. With my own brush.', { mood: 'sad' }],
      ['cop', 'You cannot paste a man’s face on two hundred and twelve walls without LOOKING at it. By the fortieth I thought: this boy has not done anything. By the hundredth I was SURE. And I went on pasting. I had been told to.', { mood: 'sad' }],
      ['vetri', '…'], ['cop', 'So I am putting it back. One good thing for every poster. In your name, because it was your name.', { mood: 'calm' }], ['vetri', 'How many have you done?'],
      ['cop', 'A hundred and ninety-eight. The goat counts as two.', { mood: 'happy' }], ['vetri', 'That leaves fourteen.'], ['cop', 'Yes, sir. Mostly gutters, sir.', { mood: 'worry' }],
      ['vetri', 'I know somebody who has always got fourteen of something to do. Come on. I will hold the ladder.', { mood: 'happy' }], ['cop', 'And whose name shall I say, sir?', { mood: 'shock' }], ['vetri', 'Try Murugan. It is a perfectly good name.', { mood: 'happy' }]]);
  } }], { tidy: 1, pay: 450, load: ['biju', 'cop'], end: 'IT WAS ONLY VETRI', then() { message('unknown', 'Murugan here, sir. Mrs. D’Souza asked who was there. I said “Murugan”. She gave me TWO biscuits.'); } });

// =====================================================================  22  REQUESTS
const RAD = () => [live.radio[0] + 3, live.radio[1] + 10];
const TAPES = [{ t: 'Songs for Long Buses', c: '#d2342a' }, { t: 'Goat Noises (do NOT use)', c: '#8a5a34' }, { t: 'Lullabies for Fishermen', c: '#1d6fa5' }, { t: 'Cup Final, 1994, First Half', c: '#2f9e5b' }, { t: 'Rain on a Tin Roof', c: '#5f7a8a' }, { t: 'Speeches of the Mayor, 6 of 40', c: '#6a1b9a' }, { t: 'Wedding Band, Live, Too Loud', c: '#e0218a' }, { t: 'Exercises for Tired Feet', c: '#f7a516' }];
tale('s22', 'Requests', 'Four callers, eight cassettes, one pencil', 'p8', 'Meher', RAD, [
  { at: () => ({ x: RAD()[0], z: RAD()[1] + 3, yaw: PI, hour: 21.6, rain: .3 }), music: 'comic', run: async m => {
    sky(m, 21.6, .3); const a = npc(m, 'meher', RAD(), 0, 'Meher');
    if (!m.fails) await meet(m, a, [
      ['meher', 'Vetri. How are your hands?', { mood: 'worry' }], ['vetri', 'Fine. Why?'], ['meher', 'Because my computer has just died, live on air, in the middle of a mango advertisement. I am on in ninety seconds.', { do: 'talk2', mood: 'worry' }],
      ['meher', 'I have a cupboard full of cassettes from before you were born. And the machine EATS them. So every one has to be wound back by hand.', { do: 'talk1' }], ['vetri', 'By hand? With what?'],
      ['meher', 'Oh, you poor child. Come here. This is called a PENCIL.', { mood: 'sly' }]]);
    m.goal('Find what the caller really wants. Then wind it back'); play('silence');
    const TH = ['“That is it. That is IT. He got the second verse wrong every single time.”', '“The whole of number nine has stopped complaining. One man is CLAPPING.”', '“…Thank you. That is what it sounded like. I can finish my shift now.”', '“Oh, they are TERRIBLE! Listen, Mani! They are still terrible!”'];
    await behind(() => cine.near(a, 30, 3.4, 1.7, { fov: 38 }), () => tapes(m, TAPES, [
      { who: 'Selvi, Net & Rope', ask: 'My father used to hum it at four in the morning, going down to the boat. He said that it was for putting the SEA to sleep.', a: 2 },
      { who: 'Biju', ask: 'Eleven people in one auto, Meher! They have started to ARGUE! Give me something for people who have to sit!', a: 0 },
      { who: 'A nurse, on nights', ask: 'Not music, please. I grew up in one small room, up in the hills. In June you could not hear yourself think. I should like to hear that.', a: 4 },
      { who: 'Auto Mani and wife', ask: 'It is forty years today. He was so out of tune that we laughed all the way through the vows.', a: 6 }],
      { on: i => say2(a, TH[i], 4.2), wrong: (i, k) => say2(a, k === 1 ? 'NOT the goats! We got LETTERS about the goats!' : k === 5 ? 'The Mayor? Do you want them to turn it OFF?' : pick(['Listen to what they are ASKING for. Not to what they say.', 'Not that one. Think of who is ringing.']), 3) }));
    m.goal('');
  } },
  { at: () => ({ x: RAD()[0], z: RAD()[1] + 3, yaw: PI, hour: 23.9, rain: 0 }), music: 'tender', run: async m => {
    night(m, 23.9); quiet(m, .15); const a = npc(m, 'meher', RAD(), 0, 'Meher');
    await meet(m, a, [
      ['meher', 'Midnight. Sign-off. You wind a good tape, Vetri.', { mood: 'happy' }], ['vetri', 'There was one more, at the back. It has got no title. Only a date. June 1996.'],
      ['meher', '…That is the old sign-off. My mother’s voice. She had this microphone before me. Put it on.', { mood: 'calm' }],
      [() => { S.hum(196, .06, 2.2); shoot([a.x + 3.6, a.y + 2, a.z + 4.4], [a.x + .4, a.y + 1.5, a.z], 34, [a.x + 2.6, a.y + 1.8, a.z + 4.8], undefined, 28, 12); }],
      ['The tape', '“This is Radio Neela. Good night to the Harbour. Good night to the boats. And good night to the island. We can see your light.”', { kind: 'phone', noName: 0 }], ['vetri', 'She said good night to the island.'],
      ['meher', 'Every night. And one night there was no light, and nobody over there to say it to. So she stopped.', { mood: 'sad' }], ['vetri', 'There is somebody there now. I have met him. He has got a radio. It is tied together with string.'],
      ['meher', '…Give me the microphone.', { mood: 'shock' }], [() => cine.near(a, 12, 1.5, 1.62, { fov: 27 })],
      ['meher', 'This is Radio Neela. Good night to the Harbour. Good night to the boats. And good night to the island. I am sorry that it has been so long.', { mood: 'calm' }]]);
  } }], { tidy: 1, pay: 500, load: ['meher'], end: 'GOOD NIGHT TO THE ISLAND', then() { message('thomas', 'The radio has just said good night to me. I was not ready. I had to go and stand outside for a bit. Tell her: good night back.'); } });

// =====================================================================  23  THE TELEPHONE KNOWS BEST
const HOME = () => [live.home.x + 8, live.home.z + 1.5];
tale('s23', 'The Telephone Knows Best', 'Raman has been given a mobile', 'q8', 'Raman', HOME, [
  { at: () => ({ x: HOME()[0], z: HOME()[1] + 3, yaw: PI, hour: 18.2, rain: 0 }), music: 'comic', run: async m => {
    sky(m, 18.2, 0, .04); const a = npc(m, 'raman', HOME(), 0, 'Raman');
    await meet(m, a, [
      ['raman', 'Kanna. It is broken. I wrote “Rosy”, and it wrote “Nosy”. And then it SENT it.', { mood: 'worry', do: 'phone' }], ['vetri', 'Oh no.'], ['raman', 'She has not replied. I can FEEL her not replying.', { mood: 'worry' }],
      ['vetri', 'It guesses, Appa. You have to look at what it is guessing.'], ['raman', 'I have worked with one lamp for thirty years. It was on, or it was off. It never once had an OPINION.', { mood: 'sad' }],
      ['raman', 'Sit with me. I say it, you press it. There are three people that I ought to write to.', { mood: 'calm' }]]);
    m.goal('Choose the word that he really means'); a.play('sit'); const A = as(a);
    await behind(() => cine.near(a, 26, 3.2, 1.5, { fov: 36 }), () => texting(m, [
      { to: 'Rosy Aunty', W: [[['Deer', 'Dear', 'Door'], 1], [['Rosy.', 'Nosy.', 'Cosy.'], 0], [['Tank you', 'Spank you', 'Thank you'], 2], [['for the', 'four the', 'fur the'], 0], [['fist.', 'fish.', 'wish.'], 1], [['It was not', 'It was hot', 'It was knot'], 0], [['bird.', 'burnt.', 'bald.'], 1]] },
      { to: 'Inspector Kamala', W: [[['Respected', 'Inspected', 'Infected'], 0], [['Inspector.', 'Insect.', 'Instructor.'], 0], [['I am', 'I ham', 'I jam'], 0], [['at hope.', 'at soap.', 'at home.'], 2], [['You may', 'You mayor', 'Your mare'], 0], [['chop', 'stop', 'shop'], 1], [['sending', 'spending', 'bending'], 0], [['cakes.', 'capes.', 'crates.'], 0]] },
      { to: 'Vetri', W: [[['Banana.', 'Kanna.', 'Canal.'], 1], [['I have', 'I halve', 'I hate'], 0], [['burned', 'churned', 'learned'], 2], [['this', 'thin', 'fish'], 0], [['sew that', 'so that', 'sow hat'], 1], [['you knead', 'you need', 'you kneel'], 1], [['not', 'knot', 'naughty'], 0], [['sit up', 'shut up', 'sip soup'], 0], [['at night', 'at knight', 'a kite'], 0], [['waiting for', 'waving for', 'wading for'], 0], [['a lamb.', 'a lamp.', 'a lump.'], 1]] }],
      { on: (i, w, ok) => { if (!ok) say2(a, pick(['NO! That is a VEGETABLE!', 'Quick! Take it back! She will READ it!', 'What have I ever done to this telephone?', 'It is doing it on PURPOSE.']), 2.4); }, sent: i => say2(a, ['It has gone. Where does it GO?', 'She sends a cake every day. She thinks that I do not know that she counts the slices.', ''][i] || '…', 3) }));
    m.goal(''); a.play('stand');
    await meet(m, a, [
      [() => { S.msg(); emit('buzz', 120); }], ['vetri', '…Appa. That last one was to me.'], ['raman', 'Yes. Has it come?', { mood: 'worry' }], ['vetri', 'I am standing next to you.'], ['raman', 'I know. But has it COME?', { mood: 'worry' }],
      ['vetri', '“I have learned this so that you need not sit up at night waiting for a lamp.”', { mood: 'sad' }], [() => cine.near(a, -10, 1.4, 1.62, { fov: 27 })],
      ['raman', 'I could only ever say four things with that lamp, kanna. This has got ALL of them in it.', { mood: 'calm' }], ['vetri', 'I shall still look for the lamp.'], ['raman', 'Good. So shall I still light it. But now I can tell you what I had for LUNCH.', { mood: 'happy' }]]);
  } }], { tidy: 1, pay: 400, load: ['raman'], end: 'MESSAGE SENT', then() { message('raman', 'I had rice. It was very knife.'); } });

// =====================================================================  24  THE OLD MAN’S SKY
const KF = () => { const p = place('fort'); return [p.x - 4, p.z - 34]; };
tale('s24', 'The Old Man’s Sky', 'Nobody has cut Hamid’s string since 1988', 'q8', 'Pintu', KF, [
  { at: () => ({ x: KF()[0], z: KF()[1] - 3, yaw: 0, hour: 16.8, rain: 0 }), music: 'comic', run: async m => {
    sky(m, 16.8); const a = npc(m, 'pintu', KF(), PI, 'Pintu'), h = npc(m, 'm4', [a.x + 4.4, a.z + 1.4], PI, 'Old Hamid', { tint: { 2: '#f1ece0' } }); h.play('look'); people(m, [['w3', a.x - 3, a.z + 2.6, PI, 'look'], ['m2', a.x - 4.6, a.z + 1.8, PI - .3, 'happy', { 2: '#f2c14e' }], ['w5', a.x + 1.8, a.z + 3.4, PI, 'look']]);
    if (!m.fails) await meet(m, a, [
      ['pintu', 'Vetri Anna! He has cut NINE! In ONE afternoon! Two of them were MINE!', { do: 'angry1', mood: 'angry' }], ['vetri', 'Who has?'], ['pintu', 'Hamid Thatha. You get above him, and across his string, and you PULL, and it does not go. It never goes. It has not gone since 1988.', { do: 'talk1', mood: 'worry' }],
      ['m4', 'My string is older than you are, little one. It has HABITS.', { ...as(h), mood: 'sly' }], ['pintu', 'He TALKS to it.', { mood: 'shock' }], ['vetri', 'What does he say?'], ['pintu', 'He says “not yet”.', { mood: 'worry' }],
      ['vetri', 'Give me the kite.']]);
    m.goal('Cross their string from HIGHER up, and hold {x}'); const Q = ['ONE! That is ONE!', 'You cut KUMAR! He is a PROFESSIONAL!', '…'];
    await behind(() => shoot([a.x - 5, a.y + 1.3, a.z - 6], [a.x + 1, a.y + 4.6, a.z + 6], 52, [a.x - 4, a.y + 1.6, a.z - 6.6], undefined, 50, 40), () => kiteFight(m, [{ nm: 'The Twins', c: '#14a39a', sk: .12 }, { nm: 'Kumar', c: '#f2c14e', sk: .42 }, { nm: 'Old Hamid', c: '#f6f3ec', sk: .78 }], { word: 'CUT!', on: i => say2(i < 2 ? a : h, Q[i], 2.4) })); m.goal('');
  } },
  { at: () => ({ x: KF()[0] + 2.4, z: KF()[1] - 2, yaw: 0, hour: 18.1, rain: 0 }), music: 'tender', run: async m => {
    sky(m, 18.1); const h = npc(m, 'm4', [KF()[0] + 2.4, KF()[1] + .6], PI, 'Old Hamid', { tint: { 2: '#f1ece0' } }), a = npc(m, 'pintu', [h.x - 1.9, h.z + .3], PI + .5, 'Pintu'); h.play('look');
    await meet(m, h, [
      ['m4', '…Look at it GO.', { mood: 'shock' }], ['vetri', 'I am sorry, sir. Thirty-eight years.'], ['m4', 'Sorry? Boy, do you know how TIRING it is? To win? Every single Sunday?', { do: 'talk1', mood: 'happy' }],
      ['m4', 'Nobody offers you peanuts. Nobody sits next to you. They stand over THERE, and they whisper.', { mood: 'sad' }],
      [() => shoot([h.x + 3, h.y + 1.8, h.z - 4], [h.x - .6, h.y + 1.5, h.z], 36, [h.x + 2, h.y + 1.7, h.z - 4.4], undefined, 32, 8)],
      ['pintu', 'Thatha? Do you want a peanut?', { ...as(a), mood: 'worry' }], ['m4', '…What flavour?', { mood: 'shock' }], ['pintu', 'PEANUT.', { ...as(a), mood: 'happy' }],
      ['m4', 'I will tell you the secret of the string. You let the other man hurry. You stay a LITTLE above him, and you wait.', { mood: 'calm' }], ['vetri', '“Not yet.”'], ['m4', 'Not yet, not yet, not yet. And then, one day: NOW. It is a good way with a kite. It is a very stupid way with peanuts.', { mood: 'happy' }]]);
  } }], { tidy: 1, pay: 500, load: ['pintu'], end: 'NOW', then() { message('pintu', 'I beat Hamid Thatha! He says that he had something in his eye. He says that it was ME.'); } });

// =====================================================================  25  AFTER HOURS
const FL = () => [live.stage[0], live.stage[1] + 13];
const troupe = (m, x, z, yaw) => { const L = []; for (let i = 0; i < 6; i++) { const a = -1 + i % 3, b = i / 3 | 0; L.push(new Pal(m, x + cos(yaw) * a * 2.3 - sin(yaw) * (2 + b * 2.1), z - sin(yaw) * a * 2.3 - cos(yaw) * (2 + b * 2.1), yaw, { d: [0x6a1b9a, 0xe0218a, 0x14a39a][i % 3], n: i })); } eyes(L); L.dance = 0; m.tick(dt => { L.forEach((p, i) => { p.mood = 'ok'; if (L.dance > 0) { const t = G.time * 1.75 * PI; p.lift = Math.abs(sin(t)) * .26; p.tip = sin(t) * .12; p.yaw = yaw + (Math.floor(G.time * .44) % 4 === 3 ? G.time * 5 : sin(t * .5) * .5); } else { p.lift = damp(p.lift, 0, 8, dt); p.tip = damp(p.tip || 0, 0, 8, dt); p.yaw = damp(p.yaw, yaw, 4, dt); } p.place(dt); }); }); return L; };
tale('s25', 'After Hours', 'What do two thousand robots do in the evening?', 'v8', 'Zoya', FL, [
  { at: () => ({ x: FL()[0], z: FL()[1] + 3, yaw: PI, hour: 19.8, rain: 0 }), music: 'comic', run: async m => {
    night(m, 19.8); quiet(m, .3); const a = npc(m, 'zoya', FL(), 0, 'Zoya'), l = npc(m, 'w5', [a.x + 1.9, a.z + .2], -.4, 'Leela'), R = troupe(m, a.x - 1, a.z - 1, 0);
    await meet(m, a, [
      ['zoya', 'Do not say anything. Just look.', { mood: 'sly' }], [async () => { shoot([a.x + 6, a.y + 3.4, a.z + 7], [a.x - 1, a.y + .8, a.z - 3], 42, [a.x + 2, a.y + 2.6, a.z + 8], undefined, 38, 5); R.dance = 1; S.pick(); await m.sleep(3.6); }],
      ['vetri', 'They are… DANCING?'], ['leela', 'It is the wedding band. The one that they got stuck behind, that Monday. They have not stopped since. It is one dance. They only know the one.', { ...as(l), mood: 'happy' }],
      ['zoya', 'And Mani’s girl is getting married on Friday. She used to ride with us. She has asked for THEM. Not a band. Them.', { mood: 'happy' }], ['vetri', 'That is wonderful. So what is wrong?'],
      ['leela', 'They follow ONE person, Vetri. Somebody has to stand in the front.', { ...as(l), mood: 'worry' }], ['vetri', 'Zoya. You.'], ['zoya', 'I have two left wheels.', { mood: 'sly' }], ['vetri', 'I do not dance.'], ['leela', 'Neither did they.', { ...as(l), mood: 'sly' }]]);
    R.dance = 0; m.goal('Watch the robots. Then do the same steps with {s}'); G.cut = false;
    await behind(() => shoot([a.x + 7, a.y + 4, a.z + 8], [a.x - 1, a.y + 1, a.z - 2], 44, [a.x - 7, a.y + 4, a.z + 8], undefined, 44, 60), () => steps(m, { rounds: [3, 4, 5, 6, 7], a: 'THEY GO', b: 'YOUR TURN', on: r => { R.dance = 1; setTimeout(() => { R.dance = 0; }, 1500); say2(l, ['Good. Again. They are counting.', 'You have got HIPS, Vetri!', 'That one with the flag is COPYING you!', 'One more! With the spin!', 'THAT is the whole dance!'][r], 2.4); }, miss: n => say2(a, pick(['Other left.', 'That was MY dance. Do THEIRS.', 'One of them has just shaken its flag at you.']), 2) })); m.goal('');
  } },
  { at: () => ({ x: FL()[0] - 1, z: FL()[1] + 1, yaw: 0, hour: 20.4, rain: 0 }), music: 'comic', run: async m => {
    night(m, 20.4); quiet(m, .3); const [x, z] = FL(), y = ground(x, z, 3, .4), R = troupe(m, x - 1, z + .6, 0); const C = people(m, [['w4', x - 4.4, z + 5.4, PI - .5, 'elated', { 2: '#d2342a' }], ['m1', x - 3, z + 6, PI - .3, 'happy', { 2: '#f6f3ec' }], ['w1', x + 2.4, z + 6, PI + .4, 'happy'], ['m2', x + 4, z + 5.4, PI + .5, 'dance1', { 2: '#f2c14e' }], ['zoya', x + 5.4, z + 4, PI + .9, 'happy'], ['w3', x - 6, z + 4, PI - .9, 'dance1']]), bride = C[0]; bride.nm = 'Mani’s girl';
    await m.scene(async () => {
      P().put(x - 1, z + .6, 0); P().man.play('dance2', { fade: .2 }); R.dance = 1; shoot([x + 6, y + 3.6, z + 11], [x - 1, y + 1.1, z], 42, [x - 6, y + 2.4, z + 9], undefined, 36, 7); word('FRIDAY!', x - 1, y + 3.4, z, '#ffd23f', 1.6); await m.sleep(6);
      shoot([x - 1, y + 1.2, z + 5.6], [x - 1, y + 1.5, z], 40, [x - 1, y + 2.4, z + 6.4], undefined, 36, 6); await m.sleep(4); cine.near(bride, 12, 1.5, 1.6, { fov: 30 }); await m.lines([[bride, 'Everybody told me: get a REAL band. Look at them. They have come STRAIGHT FROM WORK.', { name: bride.nm, mood: 'happy' }]]);
      R.dance = 0; P().man.play('happy'); shoot([x - 3.4, y + 1.1, z + 3.4], [x - 1, y + .9, z - 1.4], 36, [x - 2.8, y + 1, z + 3], undefined, 30, 7); await m.lines([['vetri', 'That was very good. Thank you. You may stop now.', { mood: 'happy' }]]); R.forEach((p, i) => { p.hop = 1; if (i === 1) p.say('EXCUSE ME.', 2.6); }); await m.sleep(1.6); await m.lines([['vetri', 'Yes?']]); R[1].say('AGAIN.', 2.6); await m.sleep(1.6); await m.lines([['vetri', '…All right. ONCE more.', { mood: 'happy' }]]); R.dance = 1; P().man.play('dance1', { fade: .2 }); shoot([x + 5, y + 5, z + 9], [x - 1, y + .8, z - 1], 44, [x + 3, y + 9, z + 13], undefined, 44, 6); await m.sleep(4.4); P().man.play('stand');
    });
  } }], { tidy: 1, pay: 550, load: ['zoya'], end: 'ONCE MORE', then() { message('leela', 'They have asked whether there are any more weddings. I said that I would look. I have never seen a machine wait by a TELEPHONE before.'); } });

// =====================================================================  26  THE LICENCE
const RT = () => { const n = nearest(118, -118, e => e.type !== 'lane'); return { x: n.x + n.dz * 5.2, z: n.z - n.dx * 5.2, r: n }; };
tale('s26', 'The Licence', 'It turns out that this is a library card', 'v3', 'Zoya', () => [RT().x, RT().z], [
  { at: () => ({ x: RT().x + 2, z: RT().z + 2, yaw: PI, hour: 9.6, rain: 0 }), music: 'comic', run: async m => {
    sky(m, 9.6, 0, .5); const a = npc(m, 'zoya', [RT().x, RT().z], 0, 'Zoya'), e = npc(m, 'w1', [a.x + 1.8, a.z + .3], -.4, 'Mrs. Iyer'); e.play('folded');
    await meet(m, a, [
      ['zoya', 'I am getting my licence today. Six years late. Give me luck.', { mood: 'worry' }], ['vetri', 'You have been riding for six years without a LICENCE?'], ['w1', 'Next. Name. Vehicle. And who are YOU?', as(e)], ['vetri', 'Vetri, madam. I am only here to be supportive.'],
      ['w1', 'Then you will not mind showing her what one looks like.', { ...as(e), mood: 'calm' }], ['vetri', 'Of course, madam. Here.'], ['w1', 'This is a library card.', { ...as(e), mood: 'angry' }], ['vetri', '…It has got my photograph on it.', { mood: 'worry' }],
      ['w1', 'It says “Children’s Section”. It ran out in 2011.', as(e)], ['zoya', 'Vetri. You jumped over a BUS.', { mood: 'shock' }], ['vetri', 'Nobody ASKED!', { mood: 'worry' }],
      ['w1', 'I am asking. Mrs. Iyer, Licensing. I shall sit behind you. You will do EXACTLY as I say. And if this bag falls off, you have failed.', { ...as(e), mood: 'angry' }]]);
    await fade(1, .35);
  } },
  { at: () => ({ x: RT().r.x, z: RT().r.z, yaw: Math.atan2(RT().r.dx, RT().r.dz), ride: 1, hour: 9.8, rain: 0 }), music: 'roam', run: async m => {
    sky(m, 9.8, 0, .35); const n = RT().r, yaw = Math.atan2(n.dx, n.dz); if (P().car !== G.bike) { if (P().car) P().leave(true); bikeAt(n.x, n.z, yaw); P().enter(G.bike, true); } m.noBike = 0; const e = giveRider(G.bike, new Person('w1')); e.mute = 1; e.name = e.id = 'w1'; e.nm = 'Mrs. Iyer'; m.actors.push(e); fade(0, .4); const N = as(e, { auto: true, bg: true }), tell = q => { m.say('w1', q, N).catch(() => { }); }, kmh = () => Math.abs(P().car?.v || 0) * 3.6;
    const mk = m.meter('marks', 'Mrs. Iyer’s patience', 1), sp = m.meter('spd', 'Speed', 0); let lim = 35, told = 0, off = 0; const T = m.lic = { get lim() { return lim; }, horn: 0, stop: 0 }; m.tick(dt => { const k = kmh(); sp.v = clamp(k / 60); sp.n = lim < 90 ? `Speed ${Math.round(k)} of ${lim}` : `Speed ${Math.round(k)}`; sp.c = k > lim ? 'bad' : k > lim - 5 ? 'warn' : ''; if (k > lim + 3) { mk.v -= dt * (.03 + (k - lim) * .005); if ((told -= dt) < 0) { told = 4; shout(e, pick(['I said THIRTY!', 'Is there a FIRE?', 'My BAG, young man!', 'That was a RED one!']), 2); } } mk.c = mk.v < .3 ? 'bad' : mk.v < .6 ? 'warn' : ''; if (mk.v <= 0) m.fail('Mrs. Iyer has got off. At some speed'); void off; }); m.on('bump', v => { mk.v -= .02 + v * .015; if (v > 2) shout(e, pick(['That was a WALL.', 'I felt that in my TEETH.']), 2); });
    // the round: police station, the clock tower, the market, and home again
    const R1 = q => q.type !== 'lane', c1 = nearest(70, -66, R1), c2 = nearest(8, -14, R1), c3 = nearest(6, 84, R1);
    const drive = async (p, goal) => { m.goal(goal); m.mark('go', p.x, p.z); await m.until(() => P().car && dist(P(), p) < 6.5); };
    const halt = async (p, goal) => { m.goal(goal); m.mark('go', p.x, p.z, { icon: 'S' }); T.stop = p; let s = 0; await m.until(dt => { const d = dist(P(), p); s = P().car && d < 5 && kmh() < 1.6 ? s + dt : 0; return s > .9; }); T.stop = 0; S.ok(); m.unmark('go'); };
    tell('Proceed. At THIRTY. I shall be watching the needle.'); m.sleep(5).then(() => tell('At the white line you will STOP. Not nearly. Not “almost”. STOP.')).catch(() => { }); await halt(c1, 'To the clock tower. Never faster than 35. Stop at the mark'); tell('You did not say sorry to the zebra crossing. Good. Most people do not know that they ought to.'); const sc = c2; T.horn = 0; await (async () => { m.goal('Sound the horn before the corner, one time'); m.mark('go', sc.x, sc.z); let h = 0, was = 0, tip = 0; await m.until(() => { const d = dist(P(), sc); T.horn = d < 42 && !h ? 1 : 0; if (d < 42 && !h && !tip) { tip = 1; toast('Now. The horn', '', 2); } if (I.horn && !was && d < 60) h++; was = I.horn; return P().car && d < 6.5; }); T.horn = 0; if (h === 1) { S.ok(); tell('ONE. Not nine. I have waited eleven years for somebody to press it once.'); } else if (h > 1) { mk.v -= .12; tell(`I said once. That was ${h}. It is a horn, not a TRUMPET.`); } else { mk.v -= .2; tell('And the grandmother round that corner is now a matter for the COURTS.'); } })();
    lim = 45; m.mark('go', c3.x, c3.z); m.goal('To the market. You may do 45. Be ready for anything'); let w = 0; await m.until(dt => { if (kmh() > 18) w += dt; return w > 3.2 || dist(P(), c3) < 60; }); T.stop = 1; shout(e, 'EMERGENCY STOP!', 2.4); S.whistle(P().x, P().z); word('STOP!', undefined, 0, 0, '#d2342a', 2); m.goal('BRAKE! Hold {brake}'); emit('buzz', 300); { let t = 0; await m.until(dt => { t += dt; return kmh() < 1.5 || t > 6; }); T.stop = 0; if (t < 2.7) { S.ok(); tell('Hm. The bag has stayed on. My HAT has not. That is allowed.'); m.bonus += 60; } else { mk.v -= .25; tell('You have just run over an imaginary cow. A large one.'); } } await m.sleep(1.2);
    await halt(c3, 'To the market. Stop there, on the line'); m.noMeter('spd'); m.goal('The questions'); const stop_ = () => { const c = P().car; if (c && T.ask) c.v = c.vx = c.vz = 0; }; m.tick(stop_); T.ask = 1; m.un.push(() => { m.board = null; P().locked = false; }); P().locked = true; const ask = async (q, L, r, good, bad) => { await m.say('w1', q, as(e)); const k = await choose(L, m.dead); if (k === r) { S.ok(); await m.say('w1', good, as(e)); } else { mk.v -= .1; S.no(); await m.say('w1', bad, as(e)); } }; m.board = { kind: 'ask', want: 1 };
    await ask('A cow is lying down in the road. Who has the right of way?', ['I do', 'The cow', 'Whoever is louder'], 1, 'Correct. ALWAYS the cow.', 'Then you do not know this town, and you do not know cows.'); await ask('You have done something wrong. Nobody has seen it. What do you do?', ['Go faster', 'Say sorry anyway', 'Blame Biju'], 1, 'Hm. That is not in the book. It ought to be.', 'A great many people give that answer. I see them again.'); await ask('What is the horn FOR?', ['To say “I am here”', 'To say “I am here”, once', 'To say “MOVE”'], 1, 'ONCE. I may weep.', 'It is for saying “I am here”. ONCE. Who else would it be about?'); m.board = null; P().locked = false; T.ask = 0; m.st.v = mk.v; m.noMeter('marks');
    G.cut = false; await m.say('w1', 'That is the end of the test. Now take me back the way that you USUALLY do it.', { ...as(e), mood: 'sly' }); lim = 999; T.stop = 0; play('chase'); const J = m.meter('joy', 'WHEEE!', 0), home = RT().r; m.goal('Back to the start. As you usually do it'); m.mark('go', home.x, home.z); let yl = 3; await m.until(dt => { const k = kmh(); J.v = damp(J.v, clamp((k - 25) / 45), 1.4, dt); if ((yl -= dt) < 0 && k > 45) { yl = rr(4, 6); shout(e, pick(['FASTER!', 'WHEEEEE!', 'I have been in an OFFICE for thirty-one years!', 'Is THAT the bus? Go ROUND it!', 'My HUSBAND would never!']), 2.4); m.bonus += 15; } return P().car && dist(P(), home) < 7; }); m.noMeter('joy'); await fade(1, .3); P().leave(true);
  } },
  { at: () => ({ x: RT().x + 2, z: RT().z + 2, yaw: PI, hour: 10.6, rain: 0 }), music: 'comic', run: async m => {
    sky(m, 10.6, 0, .5); const e = npc(m, 'w1', [RT().x, RT().z], 0, 'Mrs. Iyer'), a = npc(m, 'zoya', [e.x + 1.9, e.z + .3], -.5, 'Zoya'); fade(0, .4); e.play('hips');
    await meet(m, e, [
      ['w1', 'You ride too close, you think too fast, and you apologised to a pothole.', { mood: 'calm' }], ['vetri', 'So I have failed.', { mood: 'worry' }], ['w1', 'In thirty-one years I have failed four thousand, six hundred and twelve people. Not one of them had ever said sorry to a pothole.', { mood: 'calm' }],
      ['w1', 'Here. Look into this. Do NOT smile.', {}], [() => { S.shutter?.(); word('FLASH!', e.x, e.y + 2.8, e.z, '#ffffff', 1.6); }], ['zoya', 'He looks like a man who has sat on something.', { ...as(a), mood: 'sly' }], ['vetri', '“Valid until 2046.” I have never been valid before.', { mood: 'happy' }],
      ['zoya', 'And now ME!', { ...as(a), mood: 'happy' }], ['w1', 'You ride an electric scooter. Those do not need a licence. They never have.', {}], ['zoya', '…SIX YEARS I have been hiding from policemen!', { ...as(a), mood: 'shock', do: 'angry1' }], ['w1', 'Yes. We did wonder.', { mood: 'sly' }]]);
  } }], { tidy: 1, pay: 600, load: ['zoya'], end: 'VALID', then() { const r = RT().r; bikeAt(r.x + r.dz * 2.6, r.z - r.dx * 2.6, Math.atan2(r.dx, r.dz)); message('unknown', 'This is Mrs. Iyer, Licensing. I have bought a scooter. It is RED. Which pothole do you recommend?'); } });
void banner, land, wrap, letter, dogMesh, life;
