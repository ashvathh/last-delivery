// Vilakku Island. Vilakku means lamp. It has been a joke for thirty years.
import { THREE, worldMat } from './gfx.js';
import { G, on } from './state.js';
import { rng, nearest, ISLE, ILIGHT, IN, nodes, isleBlock } from './map.js';
import { Bag, mesh } from './bag.js';
import { addBox, addPost, land } from './phys.js';
import { Y0 } from './town.js';
import { live } from './marks.js';
import { go, sb, post, gable, lamp, w3, B, D } from './hills.js';

const S = Math.sin, C = Math.cos, PI = Math.PI, hyp = Math.hypot, R = rng(90210), rr = (a, b) => a + R() * (b - a), pick = a => a[R() * a.length | 0];
export const isle = { huts: [], reef: [], lit: 0, beam: 0, ship: { x: -262, z: 900, y: 5.5 }, top: 21 };
let T;
const roadD = (x, z) => { const n = nearest(x, z, null, 1); return n ? n.d - n.e.hw : 99; };

export async function buildIsle(t) {
  T = t;
  await T.tick('Finding the island');
  ground_();
  jetty();
  village();
  tower();
  dock();
  ship();
  fort();
  green();
  reef();
  light();
}

function ground_() {
  const q = 4;
  for (let z = 676; z < 1086; z += q) for (let x = -268; x < 152; x += q) {
    const h = (X, Z) => land(X, Z) - (roadD(X, Z) < -.6 ? .16 : .03), y = [h(x, z + q), h(x + q, z + q), h(x + q, z), h(x, z)];
    if (Math.max(...y) < -2.6) continue;
    const mx = x + 2, mz = z + 2, my = (y[0] + y[1] + y[2] + y[3]) / 4, st = (Math.max(...y) - Math.min(...y)) / q, c = T.chunk(mx, mz), n = S(mx * .07) + S(mz * .09 + mx * .03);
    c.far = 700;
    let col = n > .3 ? 0x4f8a57 : 0x5d9a5c;
    if (my < 1.1 && st < .6) col = n > 0 ? 0xe8d3a0 : 0xdcc48e;
    else if (st > 1.1) col = n > .2 ? 0x6b5a78 : 0x7a6885;
    else if (st > .72) col = 0x7d7a6a;
    else if (/Dock/.test(isleBlock(mx, mz))) col = 0xb7a88c;
    c.g.poly([[x, y[0], z + q], [x + q, y[1], z + q], [x + q, y[2], z], [x, y[3], z]], col, { world: 1, k: 8, id: 2, ns: [[x, z + q], [x + q, z + q], [x + q, z], [x, z]].map(([X, Z]) => { const a = land(X + 2, Z) - land(X - 2, Z), b = land(X, Z + 2) - land(X, Z - 2), L = hyp(a, 4, b); return [-a / L, 4 / L, -b / L]; }) });
  }
}

function jetty() {
  go(-60, 694, 0, 0);
  sb(0, .92, 0, 6, .4, 62, 0x9a7b56, { id: 1001, k: 6 });
  for (let z = -30; z <= 28; z += 6) for (const s of [-2.8, 2.8]) { B.cyl(s, -6, z, .2, 8, 6, 0x6d4c35, { id: 1002 }); post(s, z, .22, 2); }
  for (let z = -29; z < 30; z += 2) D.box(0, 1.33, z, 6, .02, .1, 0x6d4c35, { id: 1003 });
  for (const [x, z] of [[2.2, -24], [2.2, 6]]) { B.cyl(x, 1.3, z, .09, 4, 6, 0x2f4858, { id: 1004 }); B.box(x, 5.2, z, .5, .5, .5, 0x4a4f63, { id: 1005 }); }
  sb(-1.9, 1.32, 14, 1.4, 1.1, 1.4, 0xb5895a, { id: 1006 });
  live.ijet = [-60, 668];
}

const WASH = [0x9fb4b0, 0xb8ab94, 0xa7a0b8, 0xc2b280, 0x8fa7a0, 0xb99f9a], ROOF = [0x7a4a3f, 0x5f5a66, 0x6b5a4a, 0x83594c];
function hut(x, z, rot, w, d, h, o = {}) {
  const y = land(x, z); let lo = 0;
  go(x, z, rot, y);
  for (const [u, v] of [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]) { const p = w3(u, 0, v); lo = Math.min(lo, land(p[0], p[2]) - y); }
  const col = o.col ?? pick(WASH);
  sb(0, lo - .5, 0, w, h - lo + .5, d, col, { id: 1010, k: 9 });
  if (o.open) { for (let i = -2; i <= 2; i++) { B.at(i * w * .22, h, 0, 0); B.poly([[-.08, 0, d / 2 + .4], [.08, 0, d / 2 + .4], [.08, 2, 0], [-.08, 2, 0]], 0x5a4a3f, { id: 1011 }); B.poly([[.08, 0, -d / 2 - .4], [-.08, 0, -d / 2 - .4], [-.08, 2, 0], [.08, 2, 0]], 0x5a4a3f, { id: 1011 }); B.end(); } } else gable(0, h, 0, w + 1, 2 + w * .1, d + 1.1, o.roof ?? pick(ROOF), col);
  const f = d / 2 + .03;
  B.poly([[-.55, 0, f], [.55, 0, f], [.55, 2.1, f], [-.55, 2.1, f]], o.door ?? 0x2f3340, { id: 1012, k: 6 });
  for (const s of w > 5 ? [-1, 1] : [1]) { const X = s * w * .3; B.poly([[X - .55, 1, f], [X + .55, 1, f], [X + .55, 2.1, f], [X - .55, 2.1, f]], 0x1d2030, { id: 1013 }); D.box(X, 1.4, f, 1.4, .16, .06, 0x8d7355, { id: 1014, rot: .1 }); }
  const p = w3(0, 0, d / 2 + 1);
  isle.huts.push({ x, z, rot, w, d, h, y, door: [p[0], p[2]] });
  return isle.huts.at(-1);
}
function village() {
  const L = [[24, 770, .4], [36, 762, -.2], [20, 822, 2.4], [70, 778, -1.2], [68, 806, -1.7], [62, 818, 2.6], [50, 824, 3.0], [36, 820, 3.3], [22, 806, 2.2], [8, 784, 1.3], [30, 838, 3.2], [50, 842, 3.1], [66, 838, 2.7], [2, 774, .9], [-8, 756, .3], [12, 744, -.2]];
  for (const [i, [x, z, r]] of L.entries()) { if (roadD(x, z) < 4.6 || land(x, z) < 1.9 || land(x + 5, z) < 1.2) continue; hut(x, z, r, rr(5.4, 7.6), rr(4.8, 6.2), rr(2.7, 3.3), { open: i % 4 === 2 }); }
  // the post office: one room, one counter, one red box outside
  const q = hut(23, 782, 1.31, 9, 7, 3.6, { col: 0xb5483c, roof: 0x4a3b45, door: 0x1f3b4d });
  live.ipost = { x: 23, z: 782, door: q.door };
  { const p = [q.door[0] - .7, q.door[1] + 2.6]; go(p[0], p[1], 0); B.lathe(0, 0, 0, [[.3, 0], [.3, .12], [.26, .14], [.26, 1.1], [.31, 1.15], [.31, 1.24], [.2, 1.36], [0, 1.42]], 12, 0x9c3a34, { id: 1015 }); B.box(0, .9, .22, .26, .06, .12, 0x14141c, { id: 1016 }); post(0, 0, .33, 1.4); live.ibox = p; }
  // the well, and the tree the village was built around
  go(48, 800, 0); B.lathe(0, 0, 0, [[1.3, -.4], [1.3, .9], [1.05, .9], [1.05, .3], [0, .3]], 14, 0x8d8a96, { id: 1017 }); post(0, 0, 1.3, .9);
  go(38, 796, 0); for (const [x, z, r] of [[0, 0, .8], [1, .7, .3], [-1.1, .5, .35], [.4, -1.2, .3], [-2.6, 1.8, .16], [2.8, 1.2, .14], [2.4, -2.2, .15], [-2.2, -2.4, .16]]) B.tube([x, -.4, z], [x * .8, 5.4, z * .8], r, 7, 0x6d5a48, { id: 1018, r2: r * .8 });
  for (const [x, y, z, r, c] of [[0, 7.4, 0, 4.2, 0x3d7a4c], [3.4, 6.6, 1.6, 2.9, 0x4a8d55], [-3.2, 6.7, 1.9, 3, 0x346b45], [1.2, 6.5, -3.4, 2.8, 0x4a8d55], [-2.4, 7, -2.6, 2.6, 0x3d7a4c]]) B.ball(x, y, z, r, c, { n: 11, m: 6, sy: .7, k: 7, id: 1019 });
  post(0, 0, 1.2, 6); live.ibanyan = [38, 796];
}

// The lighthouse nobody lit: a tower with a stair wound round the outside, because the keepers were twins and one of them liked the view
function tower() {
  const { x, z } = ILIGHT, y = land(x, z); isle.y = y;
  go(x, z, 0, y);
  B.lathe(0, -2, 0, [[9, 1.6], [9, 2.06], [0, 2.06]], 24, 0x8d8a96, { id: 1021, k: 4 }); addPost(x, z, 9, y - 2, y + .06);
  const pr = [[4.2, 0]]; for (let i = 0; i <= 6; i++) pr.push([4 - i * .1, .4 + i * 3.3, i % 2 ? 0x39406a : 0xcfd2dc]);
  B.lathe(0, 0, 0, pr, 22, 0xcfd2dc, { id: 1022 }); addPost(x, z, 3.95, y, y + 20.6);
  const N = 66;
  for (let i = 0; i < N; i++) { const a = PI + i * .2856, Y = (i + 1) * .3182; B.at(S(a) * 5.1, Y, C(a) * 5.1, a); B.box(0, -.36, 0, 1.66, .36, 1.95, i % 2 ? 0x9c99a6 : 0xaeabb8, { id: 1023 + i % 2 }); if (i % 3 === 0 && i > 3) B.box(0, 0, .9, .1, 1, .1, 0x2f3b48, { id: 1025 }); B.end(); addBox(x + S(a) * 5.1, z + C(a) * 5.1, .83, .97, a, y + Y - .36, y + Y); if (i > 1) { addBox(x + S(a) * 6.14, z + C(a) * 6.14, .95, .06, a, y + Y - .3, y + Y + 1.25, { cam: 0 }); const b = a + .2856; D.tube([S(a) * 6.05, Y + .95, C(a) * 6.05], [S(b) * 6.05, Y + 1.27, C(b) * 6.05], .035, 4, 0x2f3b48, { id: 1025 }); } }
  isle.foot = [x + S(PI) * 7, z + C(PI) * 7]; isle.a1 = PI + (N - 1) * .2856;
  B.lathe(0, 20.4, 0, [[3.7, 0], [4.15, .3], [4.15, .6], [0, .6]], 22, 0x2f3b48, { id: 1026 }); addPost(x, z, 4.15, y + 20.4, y + 21);
  for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; if (Math.abs(((a - isle.a1) % (PI * 2) + PI * 3) % (PI * 2) - PI) < .34) continue; D.tube([S(a) * 4.05, 21, C(a) * 4.05], [S(a) * 4.05, 22, C(a) * 4.05], .04, 3, 0x2f3b48); }
  B.lathe(0, 21, 0, [[1.6, 0], [1.6, .5]], 12, 0x2f3b48, { id: 1027 }); addPost(x, z, 1.6, y + 21, y + 24.4);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; B.tube([S(a) * 1.55, 21.4, C(a) * 1.55], [S(a) * 1.55, 24, C(a) * 1.55], .06, 4, 0x2f3b48, { id: 1028 }); }
  B.lathe(0, 24, 0, [[2.1, 0], [1.5, .9], [.4, 1.7], [0, 2.4]], 14, 0x39406a, { id: 1029 });
  const g = new Bag(); g.f = [0, 0, 0, 1, 0]; g.lathe(0, 0, 0, [[.2, 0], [.75, .5], [.85, 1.1], [.75, 1.7], [.2, 2.2]], 12, 0xffe9a0, { k: 2, id: 1030 });
  isle.lens = mesh(g, worldMat, { moves: true }); isle.lens.position.set(x, y + 21.5, z); isle.lens.visible = false; T.group.add(isle.lens);
  hut(x - 17, z - 8, .8, 7.5, 6, 3, { col: 0xc9c6d2, roof: 0x39406a }); live.ikeep = isle.huts.at(-1);
  live.ilight = { x, z, y: y + 21, foot: isle.foot };
}

function dock() {
  const box = (x, z, r, col, n = 1) => { go(x, z, r); for (let i = 0; i < n; i++) { sb(0, i * 2.6, 0, 2.5, 2.55, 6.1, col[i % col.length], { id: 1040 + i, k: 5 }); for (let q = -2.6; q <= 2.7; q += .75) D.box(0, i * 2.6 + .1, q, 2.56, 2.35, .12, 0x23232b, { id: 1043 }); } };
  const K = [0x1d3f8f, 0x8c2f39, 0x2f6f5c, 0x4a4f63];
  for (const [x, z, r, n, k] of [[-196, 866, .1, 2, 0], [-192, 866, .1, 1, 1], [-206, 912, 1.4, 2, 2], [-200, 918, 1.4, 1, 0], [-184, 910, .3, 1, 3], [-160, 902, 1.2, 2, 1], [-160, 868, .5, 1, 2], [-210, 878, 0, 1, 3], [-190, 896, 1.5, 1, 0], [-172, 862, -.4, 2, 3]]) if (roadD(x, z) > 6.2) box(x, z, r, [K[k], K[(k + 1) % 4]], n);
  for (const [x, z, r] of [[-188, 921, .3], [-157, 916, .1], [-154, 892, -1.4], [-190, 862, 1.2]]) { if (roadD(x, z) < 5.5) continue; go(x, z, r); B.poly([[-2.4, 0, 2.6], [2.4, 0, 2.6], [2.4, 2.4, 0], [-2.4, 2.4, 0]], 0x3c4a3f, { id: 1045 }); B.poly([[2.4, 0, -2.6], [-2.4, 0, -2.6], [-2.4, 2.4, 0], [2.4, 2.4, 0]], 0x3c4a3f, { id: 1045 }); sol2(0, 0, 0, 4.8, 1.9, 4.2); }
  for (const [x, z, r] of [[-214, 868, 2.2], [-214, 918, 1], [-180, 872, -2.4], [-166, 884, -1.6]]) { if (land(x, z) < .6) continue; go(x, z, r); B.cyl(0, 0, 0, .14, 8, 6, 0x4a4f63, { id: 1046 }); B.box(0, 7.8, .5, 1.6, .7, .4, 0xffffff, { id: 1047, k: 2 }); post(0, 0, .25, 8); lamp(0, 7, 6, 17, '#dfe9ff', 1); }
  // the quay the ship ties up to, and the gangway
  go(-220, 900, 0, 0); sb(0, -5, 0, 30, 6.5, 44, 0x8d8a96, { id: 1048, k: 9 }); for (let z = -20; z <= 20; z += 8) { B.lathe(-14.2, 1.5, z, [[.24, 0], [.2, .4], [.32, .5], [0, .62]], 8, 0x33343c, { id: 1049 }); }
  for (let i = 0; i < 16; i++) { const f = i / 15; go(-234 - f * 20.2, 900, 0, 1.5 + (isle.ship.y - 1.5) * f); sb(0, -.24, 0, 1.55, .24, 2.6, 0xb5895a, { id: 1050 }); if (i % 3 === 0) for (const s of [-1.25, 1.25]) D.box(0, 0, s, .08, 1, .08, 0x2f3b48, { id: 1051 }); }
  live.iquay = [-226, 900];
}
const sol2 = (x, y, z, w, h, d) => { const [X, Y, Z] = w3(x, y, z); addBox(X, Z, w / 2, d / 2, Math.atan2(B.f[4], B.f[3]), Y, Y + h); };

// MV Purnima. Full moon. Two hundred tonnes of nothing in particular, according to its papers
function ship() {
  const { x, z, y } = isle.ship; go(x, z, 0, 0);
  B.box(0, -3, 3, 15, y + 3, 72, 0x23283f, { id: 1060 }); B.box(0, -3, 3, 15.1, 3.9, 72.1, 0x8c2f39, { id: 1061 }); addBox(x, z + 3, 7.5, 36, 0, -6, y);
  for (const [a, b, c] of [[-3, .9, 0x8c2f39], [.9, y + 1.1, 0x23283f]]) { B.poly([[-7.5, a, -33], [0, a, -47], [0, b, -49], [-7.5, b, -33]], c, { id: 1062 }); B.poly([[0, a, -47], [7.5, a, -33], [7.5, b, -33], [0, b, -49]], c, { id: 1062 }); }
  B.poly([[-7.5, y, -33], [7.5, y, -33], [0, y, -48]].reverse(), 0x6b6f7d, { id: 1063, n: [0, 1, 0] }); for (const [w, d, q] of [[5, 2.5, -35.5], [3.2, 2.5, -40.5]]) addBox(x, z + q, w, d, 0, -6, y);
  B.poly([[-7.5, y + .02, 39], [7.5, y + .02, 39], [7.5, y + .02, -33], [-7.5, y + .02, -33]], 0x6b6f7d, { id: 1063, k: 3 });
  for (const s of [-1, 1]) { for (const [a, b] of s > 0 ? [[-33, -2.5], [2.5, 39]] : [[-33, 39]]) sb(s * 7.4, y, (a + b) / 2, .24, 1.05, b - a, 0xdfe3ea, { id: 1064, sol: { low: 1 } }); }
  sb(0, y, 39.2, 15, 1.05, .24, 0xdfe3ea, { id: 1064, sol: { low: 1 } });
  // the house at the back, with stairs up to the wheelhouse
  sb(1, y, 28, 11, 5, 12, 0xe8e4da, { id: 1065, k: 9 }); sb(1, y + 5, 30, 9, 3, 7, 0xe8e4da, { id: 1066, k: 9 }); B.box(1, y + 6.1, 26.45, 8, 1.1, .1, 0x1d2a3f, { id: 1067 }); B.lathe(1, y + 8, 32, [[1.5, 0], [1.4, 4], [1.6, 4.2], [0, 4.2]], 14, 0xc8322b, { id: 1068 }); B.box(1, y + 8, 28, .2, 5, .2, 0x2f3b48, { id: 1069 });
  for (let i = 0; i < 16; i++) sb(-5.9, y, 18.4 + i * .62, 1.7, (i + 1) * .3125, .64, 0x9aa1ab, { id: 1070 + i % 2 });
  sb(-5.6, y + 4.7, 31, 2.4, .3, 6, 0x9aa1ab, { id: 1072 });
  const K = [0x1d3f8f, 0x8c2f39, 0x2f6f5c, 0xb5792a, 0x4a4f63]; let k = 0;
  for (const [cx, cz, n] of [[-4.6, -26, 1], [0, -26, 2], [4.6, -20, 1], [-1.8, -17.5, 1], [-5, -11, 2], [1.8, -10.5, 1], [5.2, -7, 1], [-1.6, -3.5, 2], [-5.4, 1, 1], [2, 3.2, 1], [-2, 9.5, 1], [4.9, 11, 2], [1.4, 15, 1]]) for (let i = 0; i < n; i++) { const c = K[k++ % 5]; sb(cx, y + i * 2.6, cz, 2.5, 2.55, 6.1, c, { id: 1075 + i, k: 5 }); for (let q = -2.6; q <= 2.7; q += .75) D.box(cx, y + i * 2.6 + .1, cz + q, 2.56, 2.35, .12, 0x23232b, { id: 1078 }); }
  for (const [lx, lz] of [[-6.6, -30], [6.6, -14], [-6.6, 14], [6.6, 22]]) { B.cyl(lx, y, lz, .1, 5.5, 5, 0x4a4f63, { id: 1079 }); lamp(lx, y + 5, lz, 11, '#ffe2a0', .9); }
}

function fort() {
  const [x, z] = [-80, 900], y = land(x, z); go(x, z, 0, y);
  for (let i = 0; i < 11; i++) { const a = i / 14 * PI * 2 + 1.9; if (i === 4) continue; B.at(S(a) * 11, 0, C(a) * 11, a); const h = 1.4 + (i * 7 % 5) * .5; B.box(0, -2, 0, 5, h + 2, 1, 0x8d8696, { id: 1080, k: 9 }); B.end(); const p = w3(S(a) * 11, 0, C(a) * 11); addBox(p[0], p[2], 2.5, .5, a, y - 2, y + h); }
  B.cyl(0, 0, 0, .16, 11, 6, 0x5f5a66, { id: 1081 }); B.box(0, 8.4, 0, 4.4, .14, .14, 0x5f5a66, { id: 1081 }); post(0, 0, .3, 11);
  live.ifort = [x, z]; live.ifly = [x - 4, z + 9];
}

function green() {
  for (let i = 0, n = 0; i < 5200 && n < 620; i++) {
    const x = rr(-245, 130), z = rr(700, 1062), y = land(x, z); if (y < .9 || roadD(x, z) < 1.8 || hyp(x - ILIGHT.x, z - ILIGHT.z) < 13 || hyp(x + 80, z - 900) < 15 || x < -156 && z > 852 && z < 930) continue;
    const st = hyp(land(x + 2, z) - land(x - 2, z), land(x, z + 2) - land(x, z - 2)) / 4; if (st > .85) continue; let bad = false;
    for (const h of isle.huts) if (hyp(x - h.x, z - h.z) < 6.4) { bad = true; break; } if (bad || hyp(x - 38, z - 796) < 9 || hyp(x - 48, z - 800) < 4) continue;
    n++; (y < 4.5 && R() < .72 ? T.spots.palm : R() < .66 ? T.spots.tree : T.spots.bush).push({ x, z, s: y < 4.5 ? rr(.85, 1.3) : rr(1, 1.9), reg: 4 });
  }
}

// The teeth: rocks with their heads just under the water, which is the rude part
function reef() {
  for (let i = 0; i < 900 && isle.reef.length < 34; i++) {
    const x = rr(-210, 110), z = rr(512, 640), r = rr(1.5, 3.4); if (Math.abs(x + 60) < 7 && z > 628 || isle.reef.some(q => hyp(q.x - x, q.z - z) < 19)) continue;
    isle.reef.push({ x, z, r }); go(x, z, rr(0, 6), 0); const h = rr(.7, 2.2);
    B.lathe(0, -2.5, 0, [[r * 1.25, 0], [r * 1.05, 2.3], [r * .7, 2.5 + h * .6], [r * .2, 2.5 + h], [0, 2.5 + h]], 7, i % 2 ? 0x55506a : 0x645d7a, { id: 1090, k: 9 }); addPost(x, z, r * 1.02, -4, h);
  }
  (G.fxq ||= []); const foam = fx => { const p = G.P; if (!p || p.z < 440 || p.z > 720) return; for (const q of isle.reef) if (Math.abs(q.x - p.x) < 90 && Math.abs(q.z - p.z) < 90) { const k = 1 + S(G.time * 1.7 + q.x) * .12; fx.quad(q.x, .22, q.z, q.r * 3.4 * k, q.r * 3.4 * k, 3, [1, 1, 1], .55, { flat: 0 }); } }; foam.keep = 1; G.fxq.push(foam);
}

// the beam, once somebody lights it again
function light() {
  const beam = fx => {
    if (!isle.lit || !live.ilight) return;
    const { x, y, z } = live.ilight, a = isle.beam, Y = y + 1.7;
    fx.quad(x, Y, z, 9 * isle.lit, 9 * isle.lit, 0, [1, .92, .6], 1);
    if (G.hour > 6.2 && G.hour < 18.2) return;
    const n = 15, L = isle.reach || 190; for (let i = 1; i <= n; i++) { const f = i / n, d = 4 + f * f * L, w = 3 + f * 15; fx.quad(x + S(a) * d, Y - f * (isle.dip ?? 6), z + C(a) * d, w, w, 0, [1, .92, .62], .2 * isle.lit * (1 - f * .72)); }
  };
  beam.keep = 1; (G.fxq ||= []).push(beam);
  on('tick', dt => { if (isle.lens) isle.lens.visible = isle.lit > .02; if (isle.lit && !isle.hand) isle.beam += dt * .55; });
  on('enter-game', () => { isle.lit = G.s?.flags.vilakku ? 1 : 0; isle.hand = 0; if (!G.fxq.includes(beam)) G.fxq.push(beam); });
}
