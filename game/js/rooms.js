// Indoors. A room is a comic panel with its front wall taken off: you walk about in it and look into things.
import { THREE, U, worldMat, picMat } from './gfx.js';
import { G, rr, pick, emit } from './state.js';
import { Bag, mesh, nid } from './bag.js';
import { hud, toast, word, key } from './hud.js';
import { cine } from './story.js';
import { S } from './sfx.js';
import { I } from './input.js';
import { addBox, removeSolid } from './phys.js';
import { clamp, damp, lerp } from './people.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, Y = 1.3;
// four places out in the open sea, where nobody will ever look. Each has its own light, painted into the town's lamp map
export const SLOT = { warm: [-1200, 470], cool: [-1120, 470], stage: [-1040, 470], hall: [-950, 470], small: [-1200, 400], big: [-1100, 395] };
export function roomLights(lamps) {
  const L = (x, z, r, c, i) => lamps.push({ x, z, r, c, i }), [wx, wz] = SLOT.warm, [cx, cz] = SLOT.cool, [sx, sz] = SLOT.stage, [hx, hz] = SLOT.hall, [mx, mz] = SLOT.small, [bx, bz] = SLOT.big;
  L(wx, wz, 13, '#ffcf8f', 1); L(wx, wz - 1, 6, '#ffb45a', .5);
  L(cx, cz, 13, '#7f9ad8', .55); L(cx - 2, cz, 5, '#ffcf8f', .9); L(cx + 4, cz + 1, 4, '#ffcf8f', .5);
  L(sx, sz - 3, 11, '#ffe2b0', 1); L(sx, sz + 9, 14, '#5c4a8a', .55);
  L(hx, hz, 20, '#e8f0ff', 1); L(hx, hz, 12, '#fff2d8', .5);
  L(mx, mz, 8, '#ffbf73', 1);
  L(bx, bz, 24, '#ffd9a0', .8);
}

// a picture of our own on a wall: maps, posters, photographs
export function picture(m, draw, w, h, x, y, z, rot = 0, o = {}) {
  const c = document.createElement('canvas'), k = o.res || 160;
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.flipY = false;
  t.anisotropy = 4;
  const done = () => { t.needsUpdate = true; };
  draw(g, w, h, done);
  const b = new Bag(true);
  b.f = [0, 0, 0, 1, 0];
  b.pic(0, 0, 0, w, h, [0, 0, 1, 1], { lit: o.lit });
  const q = mesh(b, picMat(t), { moves: true, cast: false });
  q.position.set(x, y, z);
  q.rotation.y = rot;
  G.gfx.scene.add(q);
  m.un.push(() => { q.removeFromParent(); t.dispose(); q.geometry.dispose(); });
  return q;
}
export const pasteFace = (g, id, x, y, w, h, done) => { const i = new Image(); i.onload = () => { const s = Math.max(w / i.width, h / i.height), W = i.width * s, H = i.height * s; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(i, x + (w - W) / 2, y + (h - H) * .3, W, H); g.restore(); done(); }; i.src = `assets/faces/${id}.webp`; };

const bagMeshAt = (m, f, x, y, z, rot) => { const b = new Bag(); b.f = [0, 0, 0, 1, 0]; f(b); const q = mesh(b, worldMat, { moves: true }); q.position.set(x, y, z); q.rotation.y = rot; G.gfx.scene.add(q); m.un.push(() => q.removeFromParent()); return q; };
// ---- furniture. b: the bag, all in the room's own frame, floor at 0
const wood = 0x8a5a3b, dark = 0x5b3a29, pale = 0xc99a6b;
export const F = {
  table(b, o) { const w = o.w || 1.4, d = o.d || .8, h = o.h || .76, c = o.c || wood; b.box(0, h - .06, 0, w, .06, d, c, { id: 940 }); for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(x * (w / 2 - .07), 0, z * (d / 2 - .07), .07, h - .06, .07, c, { id: 941 }); return [w, d, h]; },
  desk(b, o) { const w = o.w || 1.7, d = o.d || .85; b.box(0, .72, 0, w, .06, d, pale, { id: 942 }); for (const s of [-1, 1]) { b.box(s * (w / 2 - .22), 0, 0, .42, .72, d - .06, wood, { id: 943 }); for (let i = 0; i < 3; i++) { b.box(s * (w / 2 - .22), .06 + i * .22, d / 2 - .02, .36, .18, .03, pale, { id: 944 }); b.box(s * (w / 2 - .22), .13 + i * .22, d / 2, .08, .03, .03, 0xffd23f, { id: 945 }); } } return [w, d, .78]; },
  chair(b, o) { const c = o.c || wood; b.box(0, .42, 0, .46, .05, .46, c, { id: 946 }); for (const x of [-.19, .19]) for (const z of [-.19, .19]) b.box(x, 0, z, .05, .42, .05, c, { id: 947 }); for (const x of [-.19, .19]) b.box(x, .47, -.2, .05, .5, .05, c, { id: 947 }); for (const y of [.62, .82]) b.box(0, y, -.2, .4, .09, .04, c, { id: 946 }); return [.46, .46, .5]; },
  armchair(b, o) { const c = o.c || 0x6a8f7a; b.box(0, 0, 0, .9, .42, .85, c, { id: 948 }); b.box(0, .42, -.34, .9, .62, .2, c, { id: 949, top: .92 }); for (const s of [-1, 1]) b.box(s * .4, .42, .04, .16, .22, .74, c, { id: 950 }); b.box(0, .42, .06, .62, .1, .62, 0xf3e6c8, { id: 951, top: .94 }); return [.9, .85, .55]; },
  stool(b, o) { b.cyl(0, .4, 0, .2, .05, 12, o.c || pale, { id: 952 }); for (let i = 0; i < 3; i++) { const a = i * 2.1; b.tube([sin(a) * .16, 0, cos(a) * .16], [sin(a) * .1, .4, cos(a) * .1], .022, 5, dark, { id: 953 }); } return [.36, .36, .46]; },
  bed(b, o) { b.box(0, 0, 0, 1, .36, 2, wood, { id: 954 }); b.box(0, .36, .02, .94, .14, 1.92, 0xf6f3ec, { id: 955 }); b.box(0, .4, .34, .97, .13, 1.28, o.c || 0x4f7cac, { id: 956 }); b.box(0, .5, -.76, .62, .1, .32, 0xffffff, { id: 957, top: .9 }); b.box(0, .3, -1, 1, .6, .06, wood, { id: 954 }); return [1, 2, .5]; },
  shelf(b, o) { const w = o.w || 1.6, h = o.h || 2, n = o.n || 5, d = .32; for (const s of [-1, 1]) b.box(s * (w / 2 - .03), 0, 0, .06, h, d, wood, { id: 958 }); b.box(0, 0, -d / 2 + .02, w, h, .03, dark, { id: 959 }); for (let i = 0; i <= n; i++) b.box(0, i * (h - .05) / n, 0, w, .05, d, wood, { id: 958 }); const gap = h / n; for (let i = 0; i < n; i++) { const y = i * (h - .05) / n + .05; let x = -w / 2 + .1; while (x < w / 2 - .12) { const k = o.full; if (k === 'bottles') { b.cyl(x + .03, y, .02, .034, .13, 8, 0xe9b872, { id: 960 }); b.cyl(x + .03, y + .13, .02, .02, .035, 7, 0xf6f3ec, { id: 961 }); b.box(x + .03, y + .035, .054, .05, .06, .004, 0xf6f3ec, { id: 962 }); x += .098; } else if (k === 'shoes') { const c = pick([0x23232b, 0x5b3a29, 0x2f2a33, 0x3b2a20]); for (const s of [-1, 1]) { b.box(x + .1 + s * .055, y, .02, .085, .07, .26, c, { id: nid(), top: .8 }); b.box(x + .1 + s * .055, y + .06, -.05, .08, .06, .11, c, { id: nid(), top: .8 }); } x += .29; } else if (k === 'files') { const q = rr(.05, .09), z = rr(.2, gap - .08); b.box(x + q / 2, y, .02, q, z, .22, pick([0xc9b79c, 0xb5533c, 0x7a9e7e, 0x4f7cac, 0xe9d8a6, 0x8d8696]), { id: nid() }); b.box(x + q / 2, y + z * .55, .135, q * .7, .05, .004, 0xffffff, { id: 963 }); x += q + .008; } else if (k === 'pots') { const r = rr(.06, .1); b.lathe(x + r, y, .02, [[r * .7, 0], [r, r * .7], [r * .6, r * 1.6], [r * .7, r * 1.8]], 9, pick([0xb5533c, 0xc9a227, 0x8d99ae]), { id: nid() }); x += r * 2 + .05; } else { if (Math.random() < .7) { const q = rr(.03, .07); b.box(x + q / 2, y, .02, q, rr(.16, gap - .09), .2, pick([0xd2342a, 0x14a39a, 0xf7a516, 0x3a86ff, 0x6b3fa0, 0xc9b79c]), { id: nid(), rot: 0 }); x += q + .006; } else x += .08; } } } return [w, d, h]; },
  cabinet(b, o) { const n = o.n || 4; b.box(0, 0, 0, .5, n * .36 + .04, .58, o.c || 0x7d8a99, { id: 964 }); for (let i = 0; i < n; i++) { b.box(0, .04 + i * .36, .29, .44, .32, .03, o.c2 || 0x93a1b1, { id: 965 + i }); b.box(0, .2 + i * .36, .315, .14, .03, .03, 0xe9edf3, { id: 970 }); b.box(0, .27 + i * .36, .31, .12, .05, .01, 0xf6f3ec, { id: 971 }); } return [.5, .58, n * .36]; },
  trunk(b, o) { b.box(0, 0, 0, .95, .4, .55, o.c || 0x3d5a80, { id: 972 }); b.box(0, .4, 0, .97, .12, .57, o.c || 0x3d5a80, { id: 973, top: .94 }); for (const x of [-.3, .3]) b.box(x, 0, 0, .07, .53, .58, 0xb08d57, { id: 974 }); b.box(0, .34, .285, .1, .1, .02, 0xffd23f, { id: 975 }); return [.95, .55, .5]; },
  telescope(b, o) { for (let i = 0; i < 3; i++) { const a = i * 2.1 + .5; b.tube([sin(a) * .38, 0, cos(a) * .38], [0, 1.05, 0], .02, 5, wood, { id: 976 }); } b.tube([0, 1.02, .32], [0, 1.28, -.42], .05, 10, 0xc9973f, { id: 977, r2: .062 }); b.tube([0, .97, .44], [0, 1.03, .28], .03, 8, 0x23232b, { id: 978 }); b.tube([0, 1.265, -.38], [0, 1.3, -.47], .07, 10, 0xffd23f, { id: 979 }); return [.5, .7, 1]; },
  chess(b, o) { b.box(0, .5, 0, .6, .05, .6, wood, { id: 980 }); b.box(0, 0, 0, .1, .5, .1, dark, { id: 981 }); b.box(0, 0, 0, .4, .04, .4, dark, { id: 981 }); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) b.box(-.245 + i * .07, .55, -.245 + j * .07, .07, .008, .07, (i + j) % 2 ? 0x5b3a29 : 0xf3e6c8, { id: 982 + (i + j) % 2, no: 'b' }); const P = (i, j, h, c) => { b.lathe(-.245 + i * .07, .558, -.245 + j * .07, [[.024, 0], [.012, h * .5], [.018, h * .75], [0, h]], 7, c, { id: 984 }); }; for (const [i, j] of [[0, 1], [1, 1], [3, 3], [5, 1], [6, 2], [7, 1]]) P(i, j, .06, 0x23232b); for (const [i, j] of [[0, 6], [2, 5], [4, 4], [6, 6], [7, 6]]) P(i, j, .06, 0xfff6e0); P(4, 0, .12, 0x23232b); P(3, 0, .1, 0x23232b); P(4, 7, .12, 0xfff6e0); P(5, 4, .1, 0xfff6e0); return [.6, .6, .56]; },
  radio(b, o) { b.box(0, 0, 0, .46, .27, .2, 0x7a4a2b, { id: 985 }); b.box(-.08, .05, .101, .24, .17, .004, 0xe9d8a6, { id: 986 }); for (const y of [.06, .15]) b.lathe(.15, y + .03, .1, [[.03, 0], [.03, .02], [0, .02]], 10, 0xffd23f, { id: 987 }); b.tube([.18, .27, 0], [.3, .62, 0], .006, 4, 0xc9cfdb, { id: 988 }); return null; },
  stove(b, o) { b.box(0, 0, 0, .7, .86, .55, 0x9fb7c9, { id: 989 }); for (const s of [-.17, .17]) b.lathe(s, .86, 0, [[.11, 0], [.11, .02], [.05, .03]], 10, 0x23232b, { id: 990 }); b.lathe(-.17, .89, 0, [[.1, 0], [.13, .08], [.1, .16], [.03, .19], [0, .2]], 12, 0xc9cfdb, { id: 991 }); b.tube([-.06, .98, 0], [.04, 1.05, 0], .02, 6, 0xc9cfdb, { id: 991, r2: .012 }); return [.7, .55, .9]; },
  pigeon(b, o) { const w = o.w || 2.2, h = o.h || 1.7, nx = o.nx || 9, ny = o.ny || 6; b.box(0, .4, 0, w, h, .3, wood, { id: 992 }); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = -w / 2 + (i + .5) * w / nx, y = .4 + (j + .08) * h / ny; b.box(x, y, .151, w / nx - .04, h / ny - .05, .004, 0x2b1d14, { id: 993 }); if (Math.random() < (o.fill ?? .6)) b.box(x, y, .16, w / nx * .6, h / ny * rr(.3, .7), .02, pick([0xf6f3ec, 0xe9d8a6, 0xcfe3ee]), { id: nid() }); } b.box(0, 0, 0, w, .4, .3, dark, { id: 994 }); return [w, .3, h + .4]; },
  counter(b, o) { const w = o.w || 3; b.box(0, 0, 0, w, 1, .55, wood, { id: 995 }); b.box(0, 1, 0, w + .1, .06, .7, pale, { id: 996 }); for (let i = 0; i < Math.floor(w / .6); i++) b.box(-w / 2 + .3 + i * .6, .12, .28, .5, .74, .02, pale, { id: 997 }); return [w, .6, 1.06]; },
  safe(b, o) { b.box(0, 0, 0, .7, .95, .6, 0x4a4f63, { id: 998 }); b.box(0, .08, .3, .58, .78, .03, 0x5f6680, { id: 999 }); b.lathe(0, 0, 0, [[0, 0]], 3, 0, {}); b.tube([0, .5, .315], [0, .5, .35], .07, 14, 0xffd23f, { id: 1000 }); b.tube([-.2, .5, .315], [-.2, .5, .36], .03, 8, 0xe9edf3, { id: 1001 }); return [.7, .6, .95]; },
  crates(b, o) { const n = o.n || 3; for (let i = 0; i < n; i++) { const s = rr(.42, .6); b.box(rr(-.3, .3), i > 1 ? .55 : 0, i > 1 ? 0 : (i - .5) * .5, s, s, s, pick([0xc68b59, 0xb5895a, 0xd1a06e]), { id: nid(), rot: rr(-.4, .4) }); } return [1, 1, .9]; },
  boxes(b, o) { const w = o.w || 2.4, n = Math.round(w / .6); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const x = -w / 2 + (i + .5) * w / n + rr(-.02, .02), y = j * .42; b.box(x, y, rr(-.03, .03), w / n - .03, .4, .5, pick([0xc68b59, 0xb5895a, 0xd1a06e, 0xbf9a6a]), { id: nid() }); b.box(x, y + .12, .27, .22, .16, .01, 0xfff6e0, { id: 1035 }); } return [w, .56, 1.27]; },
  plant(b, o) { b.lathe(0, 0, 0, [[.13, 0], [.18, .3], [.2, .32]], 10, 0xb5533c, { id: 1002 }); for (let i = 0; i < 9; i++) { const a = i * .7 + 1, r = rr(.2, .42); b.poly([[0, .3, 0], [sin(a) * r * .6 + .06, .3 + r, cos(a) * r * .6], [sin(a) * r, .28 + r * rr(1, 1.9), cos(a) * r]], pick([0x3f9d5a, 0x2f7f4a, 0x58b368]), { id: 1003 }); } return [.3, .3, .5]; },
  rug(b, o) { const w = o.w || 2.4, d = o.d || 1.6; b.box(0, .004, 0, w, .012, d, o.c || 0x8c2f39, { id: 1004 }); b.box(0, .014, 0, w - .3, .006, d - .3, o.c2 || 0xe9b872, { id: 1005 }); b.box(0, .018, 0, w - .5, .006, d - .5, o.c || 0x8c2f39, { id: 1006 }); return null; },
  bulb(b, o) { const h = o.h || 2.5; b.tube([0, h + .6, 0], [0, h, 0], .01, 4, 0x23232b, { id: 1007 }); b.lathe(0, h - .1, 0, [[.17, 0], [.06, .12], [0, .13]], 12, o.c || 0x14a39a, { id: 1008 }); b.ball(0, h - .1, 0, .06, 0xfff2c0, { k: 5, id: 1009 }); return null; },
  frame(b, o) { const w = o.w || .5, h = o.h || .4; b.box(0, 0, 0, w, h, .03, o.c || 0xc9973f, { id: nid() }); b.box(0, .04, .016, w - .08, h - .08, .004, o.c2 || pick([0x8fd6ea, 0xe9d8a6, 0xf4a6b7, 0x9ad1a3]), { id: nid() }); return null; },
  clock(b, o) { b.tube([0, 0, 0], [0, 0, .05], .2, 18, 0x6d4c35, { id: 1010 }); b.lathe(0, 0, 0, [[0, 0]], 3, 0, {}); b.tube([0, 0, .05], [0, 0, .056], .16, 18, 0xfff6e0, { id: 1011, r2: .158 }); b.box(0, 0, .058, .02, .12, .006, 0x17121f, { id: 1012 }); b.box(.035, -.01, .058, .08, .02, .006, 0x17121f, { id: 1012 }); return null; },
  bench(b, o) { const w = o.w || 1.8; b.box(0, .42, 0, w, .06, .4, pale, { id: 1013 }); for (const s of [-1, 1]) b.box(s * (w / 2 - .15), 0, 0, .1, .42, .36, wood, { id: 1014 }); return [w, .4, .48]; },
  bars(b, o) { const w = o.w || 3, h = o.h || 2.6; if (!w) return null; for (let i = 0; i <= w / .16; i++) b.cyl(-w / 2 + i * .16, 0, 0, .018, h, 5, 0x5f6680, { id: 1015 }); for (const y of [.1, 1.2, h - .05]) b.box(0, y, 0, w, .06, .05, 0x5f6680, { id: 1016 }); return [w, .1, h, { glass: 1 }]; },
  door(b, o) { b.box(0, 0, 0, 1.06, 2.2, .06, 0x6d4c35, { id: 1017 }); b.box(0, 0, .02, .92, 2.1, .06, o.c || 0x3f7f7a, { id: 1018 }); for (const y of [.25, 1.15]) b.box(0, y, .055, .62, .7, .02, o.c || 0x3f7f7a, { id: 1019 }); b.ball(.36, 1.02, .09, .04, 0xffd23f, { id: 1020 }); return null; },
  window(b, o) { const w = o.w || 1.3, h = o.h || 1.1; b.box(0, 0, 0, w + .16, h + .16, .06, 0xfff3d6, { id: 1021 }); b.box(0, .08, .032, w, h, .004, o.c || 0x24386b, { k: 5, id: 1022 }); if (o.moon !== 0) b.tube([w * .22, h * .72, .036], [w * .22, h * .72, .04], .11, 14, 0xfff2c0, { k: 5, id: 1023 }); for (let i = 0; i < 6; i++) b.box(rr(-w / 2 + .06, w / 2 - .06), .1 + rr(0, .22), .036, rr(.1, .22), rr(.08, .3), .004, 0x131a38, { k: 5, id: 1024 }); b.box(0, .08, .045, .05, h, .02, 0xfff3d6, { id: 1025 }); b.box(0, .08 + h / 2, .045, w, .05, .02, 0xfff3d6, { id: 1025 }); for (const s of o.curtain === 0 ? [] : [-1, 1]) b.slab([[-.18, 0], [.18, 0], [.12, h + .1], [-.18, h + .1]].map(([x, y]) => [s * (w / 2 + .02) + x * s, y + .02]), .06, .09, o.cc || 0xd98aa6, { id: 1026 }); return null; },
  ladder(b, o) { const h = o.h || 3; for (const s of [-.22, .22]) b.box(s, 0, 0, .05, h, .05, 0xf7c516, { id: 1027 }); for (let i = 0; i < h / .3; i++) b.box(0, .15 + i * .3, 0, .4, .035, .035, 0xf7c516, { id: 1028 }); return [.5, .15, h]; },
  machine(b, o) { b.box(0, 0, 0, .42, .1, .36, 0x23232b, { id: 1029 }); b.box(0, .1, -.06, .38, .08, .22, 0x3a4150, { id: 1030 }); b.tube([-.24, .21, -.1], [.24, .21, -.1], .035, 8, 0x23232b, { id: 1031 }); b.box(0, .18, -.13, .28, .26, .004, 0xffffff, { id: 1032 }); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) b.cyl(-.16 + i * .04, .1 - r * .012, .07 + r * .045, .014, .012, 6, 0xf6f3ec, { id: 1033 }); return null; },
};

// room(m, 'warm', { w, d, h, wall, floor, name, put: [[kind, x, z, turn, options], …], cam })
export function room(m, slot, o = {}) {
  const [X, Z] = SLOT[slot], w = o.w || 7, d = o.d || 5, h = o.h || 2.9, b = new Bag(), sol = [];
  b.f = [0, 0, 0, 1, 0];
  const sld = (x, z, hw, hd, rot, y0, y1, e) => { const q = addBox(X + x, Z + z, hw, hd, rot, Y + y0, Y + y1, e); sol.push(q); return q; };
  sld(0, 0, w / 2 + 3, d / 2 + 3, 0, -1, 0);
  // floor, three walls with thick cut edges, a skirting board
  const wc = o.wall ?? 0x7fb3a6, w2 = o.wall2 ?? 0x5c8f86, tw = .16;
  b.box(0, -.3, 0, w + tw * 2, .3, d + tw, o.floor ?? 0xb98a5e, { id: 1040, k: o.fk ?? 0 });
  if (!o.fk) for (let i = 1; i < w / .5; i++) b.box(-w / 2 + i * .5, .002, 0, .018, .003, d, o.floor2 ?? 0x8f6844, { id: 1041 });
  b.box(0, 0, -d / 2 - tw / 2, w + tw * 2, h, tw, wc, { id: 1042, tc: 0x17121f });
  for (const s of [-1, 1]) if (!o.open?.includes(s < 0 ? 'l' : 'r')) b.box(s * (w / 2 + tw / 2), 0, 0, tw, h, d + tw, wc, { id: 1043 + s, tc: 0x17121f });
  b.box(0, 0, -d / 2 + .012, w, 1, .024, w2, { id: 1045 });
  b.box(0, 1, -d / 2 + .02, w, .05, .04, 0xfff3d6, { id: 1046 });
  for (const s of [-1, 1]) if (!o.open?.includes(s < 0 ? 'l' : 'r')) { b.box(s * (w / 2 - .012), 0, 0, .024, 1, d, w2, { id: 1045 }); b.box(s * (w / 2 - .02), 1, 0, .04, .05, d, 0xfff3d6, { id: 1046 }); }
  sld(0, -d / 2 - .5, w / 2 + 1, .5, 0, 0, 14); // too high to climb out of
  sld(0, d / 2 + .5, w / 2 + 1, .5, 0, 0, 14);
  for (const s of [-1, 1]) sld(s * (w / 2 + .5), 0, .5, d / 2 + 1, 0, 0, 14);
  for (const [k, x, z, rot = 0, p = {}] of o.put || []) { b.at(x, p.y || 0, z, rot); const q = F[k](b, p); b.end(); if (q && p.solid !== 0) sld(x, z, q[0] / 2, q[1] / 2, rot, p.y || 0, (p.y || 0) + Math.max(q[2], .9), q[3]); }
  o.build?.(b, sld);
  const g = mesh(b, worldMat);
  g.position.set(X, Y, Z);
  g.updateMatrix();
  // outside the panel there is only ink
  const k = new Bag();
  k.f = [0, 0, 0, 1, 0];
  k.box(0, -.34, 0, 60, 30, 60, o.ink ?? 0x1c1626, { id: 1, k: 5, no: 'none' });
  const bk = mesh(k, worldMat, { cast: false });
  bk.receiveShadow = false;
  bk.position.set(X, Y, Z);
  bk.updateMatrix();
  G.gfx.scene.add(g, bk);
  const R = {
    X, Z, w, d, y: Y, m,
    at: (x, z) => [X + x, Z + z],
    put(x, z, yaw = PI) { if (G.P.car) G.P.leave(true); G.P.put(X + x, Z + z, yaw, Y); },
    actor(id, x, z, yaw = 0, q = {}) { const a = m.actor(id, X + x, Z + z, yaw, { y: Y, ...q }); return a; },
    // look at one thing closely: from in front of it, a little above
    peek(x, y, z, o2 = {}) { if (!o2.keep) G.P.man.hidden = true; const D = o2.d ?? 1.25, a = o2.a ?? .3, px = clamp(x + sin(a) * D, -w / 2 + .25, w / 2 - .25), pz = z + cos(a) * D; cine.set({ p: [X + px, Y + y + (o2.up ?? .42), Z + pz], at: [X + x, Y + y, Z + z], fov: o2.fov ?? 38 }, { p: [X + px * .97 + x * .03, Y + y + (o2.up ?? .42) * .9, Z + pz * .97 + z * .03], at: [X + x, Y + y, Z + z], fov: (o2.fov ?? 38) - 3 }, 5); },
    leave() { off(); },
    // a gate of bars that can be opened. dir: 0 across, PI/2 along
    gate(x, z, w = 1.1, rot = 0) { const q = bagMeshAt(m, b2 => F.bars(b2, { w, h: 2.4 }), X + x, Y, Z + z, rot), s = addBox(X + x, Z + z, w / 2, .06, rot, Y, Y + 2.4, { glass: 1 }); sol.push(s); return { x: X + x, z: Z + z, open() { removeSolid(s); q.rotation.y = rot + 1.5; q.position.x += Math.cos(rot) * -w / 2 + Math.sin(rot + 1.5) * 0; q.position.z += Math.sin(rot) * w / 2 - w / 2 * Math.cos(rot); S.gate(); } }; },
  };
  const C = { dist: o.cam?.dist ?? Math.max(d * .5 + 4.6, w * .92), up: o.cam?.up ?? 4.1, fov: o.cam?.fov ?? 40, k: o.cam?.k ?? .3 }, look = new THREE.Vector3(X, Y + .9, Z);
  const shot = { f(dt, c) { const p = G.P; look.x = damp(look.x, X + (p.x - X) * C.k, 5, dt); look.z = damp(look.z, Z + (p.z - Z) * C.k * .6, 5, dt); c.position.set(lerp(X, look.x, .9), Y + C.up, Z + C.dist); c.lookAt(look.x, Y + (o.cam?.ty ?? .95), look.z - .2); c.fov = C.fov; } };
  const nb = m.noBike; m.noBike = 1; // the scooter stays outside
  G.indoors = o.name || 'Indoors';
  U.uPower.value = o.light ?? 1.3;
  m.room = R;
  R.shot = shot;
  const u = m.tick(() => { G.cam.yaw = PI; G.cam.free = 9; if (!G.cut && (!G.cam.shot || G.cam.shot.room)) G.cam.shot = shot; });
  shot.room = 1;
  let gone = false;
  const off = () => { if (gone) return; gone = true; m.noBike = nb; u(); g.removeFromParent(); bk.removeFromParent(); g.geometry.dispose(); bk.geometry.dispose(); for (const s of sol) removeSolid(s); if (G.cam.shot === shot) G.cam.shot = null; if (m.room === R) { m.room = null; G.indoors = ''; U.uPower.value = G.base ?? 1; } };
  m.un.push(off);
  R.put(...(o.start || [0, d / 2 - .7]), o.yaw ?? PI);
  G.cam.shot = shot;
  return R;
}

// ---- Looking for things. items: { at:[x,z], y, name, r, clue, need, cam, run: async (it, n) }
export async function search(m, R, items, o = {}) {
  const L = items.map(i => ({ r: 1.05, ...i })), need = o.need ?? L.filter(i => i.clue).length, mt = o.meter === 0 ? null : m.meter('clues', o.label || 'Clues'), have = m.st.have ||= {};
  let got = 0, best = null;
  const F2 = fx => { if (G.cut) return; for (const i of L) { if (i.done && !i.again || i.when && !i.when(have)) continue; const [x, z] = R.at(...i.at), y = R.y + (i.y ?? 1) + .42 + sin(G.time * 3 + x) * .05, n = i === best; fx.quad(x, y, z, n ? .42 : .26, n ? .42 : .26, 0, i.clue ? [1, .8, .25] : [.75, .85, 1], n ? 1 : .75); } };
  (G.fxq ||= []).push(F2);
  const show = () => { if (mt) { mt.v = got / need; mt.n = `${o.label || 'Clues'} ${got} of ${need}`; } };
  show();
  if (o.goal) m.goal(o.goal);
  try {
    while (got < need) {
      m.board = { kind: 'search', R, L, have };
      const it = await m.until(() => {
        const p = G.P; best = null; let bd = 1e9;
        for (const i of L) { if (i.done && !i.again || i.when && !i.when(have)) continue; const [x, z] = R.at(...i.at), dd = hyp(x - p.x, z - p.z), f = dd - (Math.cos(Math.atan2(x - p.x, z - p.z) - p.yaw) > .3 ? .35 : 0); if (dd < i.r && f < bd) { bd = f; best = i; } }
        hud.extra = best ? ['x', best.verb || 'Look: ' + best.name] : null;
        if (best && I.act) { I.act = false; return best; }
        return false;
      });
      hud.extra = null;
      m.board = null;
      let r;
      try { r = await it.run(it, got, have); } finally { G.P.man.hidden = false; }
      if (r === false) continue;
      it.done = 1;
      if (it.clue) { got++; S.pick(); emit('buzz', 90); show(); if (got < need) toast(it.note || `${need - got} more`, 'gold', 2.6); }
      else S.ui();
    }
  } finally { hud.extra = null; m.board = null; const i = G.fxq.indexOf(F2); if (i >= 0) G.fxq.splice(i, 1); if (mt) m.noMeter('clues'); }
  return have;
}
