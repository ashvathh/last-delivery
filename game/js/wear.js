// Hats, moustaches, trays and trumpets: things people put on so that nobody looks at the rest of them.
import { worldMat } from './gfx.js';
import { G } from './state.js';
import { Bag, mesh } from './bag.js';

const PI = Math.PI, cos = Math.cos, sin = Math.sin;
// head pieces: 0,0,0 is the middle of the skull; +z is the nose
const MAKE = {
  band(b) { b.lathe(0, .045, -.005, [[.108, 0], [.118, .02], [.122, .085], [.112, .1], [0, .105]], 18, 0xb3202c, { id: 901, sz: 1.14 }); b.lathe(0, .043, -.005, [[.120, 0], [.121, .03], [.1, .031]], 18, 0xffd23f, { id: 902, sz: 1.14 }); b.lathe(0, .048, .125, [[0, 0], [.085, .0], [.075, .012], [0, .014]], 12, 0x17121f, { id: 903, sz: .75 }); b.egg(0, .11, .137, .022, .026, .008, 0xffd23f, { n: 8, m: 5, id: 904 }); for (let i = 0; i < 7; i++) b.tube([0, .145, .02], [sin(i) * .03, .2 + .012 * i, .02 + cos(i) * .03], .012, 5, i % 2 ? 0xffffff : 0xf4d9d9, { id: 905, r2: .004 }); },
  gamcha(b) { for (let i = 0; i < 4; i++) b.lathe(0, .03 + i * .026, -.008, [[.12 - i * .004, 0], [.137 - i * .006, .012], [.126 - i * .007, .03], [0, .034]], 18, i % 2 ? 0xf3e6c8 : 0xc8322b, { id: 906 + i % 2, sz: 1.14 }); b.egg(.07, .06, -.145, .034, .03, .026, 0xc8322b, { n: 8, m: 5, id: 908 }); b.slab([[-.02, 0], [.03, 0], [.045, -.17], [-.03, -.16]], -.166, -.152, 0xf3e6c8, { id: 909 }); },
  specs(b) { for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, c = (i + 1) / 12 * PI * 2; b.tube([s * .036 + sin(a) * .027, -.016 + cos(a) * .024, .128], [s * .036 + sin(c) * .027, -.016 + cos(c) * .024, .128], .0038, 4, 0x17121f, { id: 910 }); } b.tube([s * .063, -.014, .124], [s * .084, -.004, .02], .0034, 4, 0x17121f, { id: 910 }); } b.tube([-.01, -.012, .131], [.01, -.012, .131], .0034, 4, 0x17121f, { id: 910 }); },
  shades(b) { for (const s of [-1, 1]) { b.box(s * .036, -.034, .124, .058, .042, .012, 0x17121f, { id: 931 }); b.tube([s * .063, -.014, .124], [s * .084, -.004, .02], .0042, 4, 0x17121f, { id: 931 }); } b.box(0, -.014, .127, .03, .01, .01, 0x17121f, { id: 931 }); },
  bow(b) { for (const s of [-1, 1]) b.poly([[0, -.012, 0], [0, .012, 0], [s * .055, .034, .004], [s * .055, -.034, .004]], 0xd2342a, { id: 932 }); b.box(0, -.013, .003, .022, .026, .014, 0xa82a20, { id: 933 }); },
  wide(b) { b.lathe(0, .03, -.01, [[.3, -.02], [.29, -.006], [.13, .016], [.128, .085], [.1, .115], [0, .12]], 18, 0x0a2a66, { id: 934 }); b.lathe(0, .045, -.01, [[.133, 0], [.133, .03]], 18, 0xffd23f, { id: 935 }); },
  paddle(b) { b.tube([0, -.05, 0], [0, .24, 0], .014, 6, 0x8a5a3b, { id: 936 }); b.box(0, .23, 0, .3, .32, .018, 0xf6f3ec, { id: 937 }); b.box(0, .26, .011, .24, .05, .004, 0xd2342a, { id: 938 }); b.box(0, .47, .011, .24, .05, .004, 0xd2342a, { id: 938 }); },
  tash(b) { for (const s of [-1, 1]) { b.tube([0, -.066, .137], [s * .032, -.073, .128], .0115, 6, 0x231a1a, { id: 911, r2: .0095 }); b.tube([s * .032, -.073, .128], [s * .06, -.055, .105], .0095, 6, 0x231a1a, { id: 911, r2: .002 }); } },
  beard(b) { b.lathe(0, -.15, .035, [[0, 0], [.045, .02], [.082, .075], [.088, .1], [.07, .11]], 14, 0xe8e4da, { id: 912, sz: 1.15, a0: -PI * .62, a1: PI * .62 }); for (const s of [-1, 1]) b.tube([0, -.066, .138], [s * .045, -.075, .12], .013, 6, 0xf6f3ec, { id: 913, r2: .004 }); },
  crown(b) { b.lathe(0, .04, 0, [[.112, 0], [.118, .025], [.112, .05], [.118, .055]], 18, 0xffd23f, { id: 914, sz: 1.12 }); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, h = i % 9 === 0 ? .16 : .1; b.at(sin(a) * .112, .09, cos(a) * .125, a); b.poly([[-.03, 0, 0], [.03, 0, 0], [0, h, .012]], 0xffd23f, { id: 915 }); b.poly([[.03, 0, -.004], [-.03, 0, -.004], [0, h, .008]], 0xd99a1c, { id: 915 }); b.egg(0, .03, .008, .011, .014, .008, i % 2 ? 0xd2342a : 0x14a39a, { n: 7, m: 4, id: 916 }); b.end(); } },
  veil(b) { b.lathe(0, -.3, -.01, [[.21, 0], [.18, .1], [.135, .28], [.128, .38], [.09, .455], [0, .475]], 18, 0xeaf6f6, { id: 917, sz: 1.1, a0: PI * .24, a1: PI * 1.76 }); },
  police(b) { b.lathe(0, .05, -.005, [[.108, 0], [.112, .035], [.145, .07], [.13, .095], [0, .1]], 18, 0xb99a5b, { id: 918, sz: 1.12 }); b.lathe(0, .048, -.005, [[.113, 0], [.114, .03], [.1, .031]], 18, 0x2b1d14, { id: 919, sz: 1.12 }); b.lathe(0, .05, .12, [[0, 0], [.085, 0], [.075, .012], [0, .014]], 12, 0x17121f, { id: 920, sz: .7 }); b.egg(0, .1, .148, .018, .022, .008, 0xe9e2cf, { n: 8, m: 5, id: 921 }); },
  cap(b) { b.lathe(0, .04, -.008, [[.11, 0], [.117, .012], [.115, .05], [.1, .075], [.055, .088], [0, .09]], 18, 0xf6f3ec, { id: 922, sz: 1.14 }); b.lathe(0, .042, -.008, [[.1175, 0], [.118, .014], [.11, .016]], 18, 0xc9ccd2, { id: 923, sz: 1.14 }); },
  topi(b) { b.box(0, .055, -.005, .2, .085, .235, 0xf6f3ec, { id: 922, top: .82 }); },
  straw(b) { b.lathe(0, .045, -.005, [[.27, -.03], [.26, -.015], [.128, .012], [.124, .1], [.08, .135], [0, .14]], 20, 0xe3b95f, { id: 923, sz: 1.08 }); b.lathe(0, .053, -.005, [[.131, 0], [.129, .025], [.1, .026]], 20, 0xc8322b, { id: 924, sz: 1.08 }); },
  hood(b) { b.lathe(0, -.17, -.02, [[.16, 0], [.15, .1], [.133, .2], [.125, .28], [.08, .335], [0, .345]], 18, 0x3a4150, { id: 925, sz: 1.12, a0: PI * .2, a1: PI * 1.8 }); },
  // in a hand: 0,0,0 is the palm
  trumpet(b) { b.tube([0, .02, -.16], [0, .02, .30], .011, 7, 0xffd23f, { id: 930 }); b.tube([0, -.035, -.06], [0, -.035, .17], .010, 7, 0xe8b02a, { id: 931 }); for (const z of [-.06, .17]) b.tube([0, .02, z], [0, -.035, z], .010, 6, 0xffd23f, { id: 930 }); b.tube([0, .02, .30], [0, .02, .40], .013, 12, 0xffd23f, { id: 930, r2: .066 }); for (let i = 0; i < 3; i++) b.tube([0, -.05, .01 + i * .042], [0, .065, .01 + i * .042], .013, 7, 0xf6e7c1, { id: 932 }); b.tube([0, .02, -.185], [0, .02, -.16], .016, 8, 0xf6e7c1, { id: 933, r2: .009 }); },
  tray(b) { b.lathe(0, 0, 0, [[0, 0], [.2, 0], [.215, .03], [.205, .032], [.195, .008], [0, .008]], 20, 0xb9c4cf, { id: 934 }); },
  drum(b) { b.lathe(0, -.17, 0, [[.17, 0], [.2, .17], [.17, .34]], 16, 0xd2342a, { id: 935 }); for (const y of [-.171, .171]) b.lathe(0, y, 0, [[0, 0], [.172, 0]], 16, 0xf3e6c8, { id: 936 }); },
};
// put one on somebody. where: 'head' | 'R' | 'L' | 'chest'
export function wear(man, kind, o = {}) {
  const b = new Bag(); b.f = [0, 0, 0, 1, 0]; MAKE[kind](b);
  const q = mesh(b, worldMat, { moves: true }), at = o.at || (/trumpet|tray/.test(kind) ? 'R' : 'head'), B = man.bones[at === 'head' ? 5 : at === 'R' ? 13 : at === 'L' ? 9 : 3];
  q.frustumCulled = false;
  if (at === 'head') q.position.set(0, .115 + (o.y || 0), .018 + (o.z || 0)); else q.position.set(o.x || 0, o.y || 0, o.z || 0);
  if (o.rot) q.rotation.set(...o.rot);
  q.scale.setScalar((o.s || 1) * (at === 'head' ? man.K ?? 1 : 1));
  B.add(q);
  (man.worn ||= []).push(q);
  return q;
}
export function bare(man) { for (const q of man?.worn || []) { q.removeFromParent(); q.geometry.dispose(); } if (man) man.worn = []; }
// somebody else's clothes, for the length of a mission. t = { slot: colour }
export const OUTFITS = {
  band: { t: { 2: '#d2342a', 3: '#f6f3ec', 4: '#f6f3ec', 5: '#ffd23f' }, w: ['band', 'tash'] },
  chai: { t: { 2: '#f3e6c8', 3: '#6d4c35', 4: '#6d4c35', 5: '#c8322b' }, w: ['gamcha', 'tash'] },
  clerk: { t: { 2: '#cfe3ee', 3: '#3a3f4b', 4: '#3a3f4b', 5: '#23407a' }, w: ['specs'] },
  porter: { t: { 2: '#c8322b', 3: '#4a4f63', 4: '#4a4f63', 5: '#8c2f39' }, w: ['gamcha'] },
  ghost: { t: { 2: '#eaf6f6', 3: '#dfe9ea', 4: '#dfe9ea', 5: '#cfdfe2' }, w: ['veil'] },
  hood: { t: { 2: '#3a4150', 3: '#23232b', 4: '#23232b', 5: '#3a4150' }, w: ['hood'] },
  gala: { t: { 2: '#17121f', 3: '#17121f', 4: '#17121f', 5: '#f6f3ec' }, w: ['tash'] },
  farmer: { t: { 2: '#7a9e7e', 3: '#e8d8b0', 4: '#e8d8b0', 5: '#7a9e7e' }, w: ['straw', 'tash'] },
};
export function disguise(m, k) {
  const p = G.P, o = OUTFITS[k];
  if (m.dis !== k) { bare(p.man); m.dis = k; for (const s in o.t) p.man.setTint(s, o.t[s]); for (const w of o.w) wear(p.man, w); }
  if (!m.disU) { m.disU = 1; const off = () => { bare(p.man); m.dis = m.disU = null; p.dress(); }; m.un.push(off); }
}
