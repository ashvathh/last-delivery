// Skeleton poses: motion-capture clips, hand-made poses and reaching (two-bone arms and legs).
import * as THREE from 'three';
export const BN = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'];
const PAR = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20];
const SWAP = [0, 1, 2, 3, 4, 5, 10, 11, 12, 13, 6, 7, 8, 9, 18, 19, 20, 21, 14, 15, 16, 17];
export const I = Object.fromEntries(BN.map((b, i) => [b, i]));
const N = 22;
const V = THREE.Vector3, Q = THREE.Quaternion;
const UPPER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;

export function b64buf(s) {
  const bin = atob(s), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u.buffer;
}

// ------------------------------------------------------------------ pose
export class Pose {
  constructor() { this.q = new Float32Array(N * 4); this.p = new Float32Array([0, 1, 0]); for (let i = 0; i < N; i++) this.q[i * 4 + 3] = 1; }
  copy(o) { this.q.set(o.q); this.p.set(o.p); return this; }
  get(i, out) { return out.set(this.q[i * 4], this.q[i * 4 + 1], this.q[i * 4 + 2], this.q[i * 4 + 3]); }
  set(i, q) { this.q[i * 4] = q.x; this.q[i * 4 + 1] = q.y; this.q[i * 4 + 2] = q.z; this.q[i * 4 + 3] = q.w; }
  blend(o, t, bones) {
    if (t <= 0) return this;
    const a = this.q, b = o.q, one = i => {
      const k = i * 4; let d = a[k] * b[k] + a[k + 1] * b[k + 1] + a[k + 2] * b[k + 2] + a[k + 3] * b[k + 3];
      const s = d < 0 ? -t : t, r = 1 - t; let l = 0;
      for (let j = 0; j < 4; j++) { a[k + j] = a[k + j] * r + b[k + j] * s; l += a[k + j] * a[k + j]; }
      l = 1 / Math.sqrt(l || 1); for (let j = 0; j < 4; j++) a[k + j] *= l;
    };
    if (bones) for (const i of bones) one(i);
    else { for (let i = 0; i < N; i++) one(i); for (let j = 0; j < 3; j++) this.p[j] += (o.p[j] - this.p[j]) * t; }
    return this;
  }
  mirror() {
    const c = this.q.slice();
    for (let i = 0; i < N; i++) { const s = SWAP[i] * 4, d = i * 4; this.q[d] = c[s]; this.q[d + 1] = -c[s + 1]; this.q[d + 2] = -c[s + 2]; this.q[d + 3] = c[s + 3]; }
    this.p[0] *= -1; return this;
  }
  rotate(i, x, y, z) { q1.setFromEuler(e1.set(x, y, z, 'YXZ')); this.get(i, q2).premultiply(q1); this.set(i, q2); return this; }
}
const q1 = new Q(), q2 = new Q(), q3 = new Q(), q4 = new Q(), e1 = new THREE.Euler();
const v1 = new V(), v2 = new V(), v3 = new V(), v4 = new V(), v5 = new V(), m1 = new THREE.Matrix4();

// ------------------------------------------------------------------ clips
export const Clips = { data: null, meta: null, stride: 91 };
export function sampleClip(name, t, out, mirror = false) {
  const c = Clips.meta[name]; let f = t * c.fps;
  if (c.loop) { f %= c.n; if (f < 0) f += c.n; } else f = clamp(f, 0, c.n - 1);
  const a = Math.floor(f), b = c.loop ? (a + 1) % c.n : Math.min(a + 1, c.n - 1), u = f - a, S = Clips.stride, D = Clips.data, A = (c.o + a) * S, B = (c.o + b) * S, q = out.q;
  for (let i = 0; i < N; i++) {
    const s = i === 0 ? 84 : (i - 1) * 4, k = i * 4; let d = 0; for (let j = 0; j < 4; j++) d += D[A + s + j] * D[B + s + j];
    const g = d < 0 ? -u : u; let l = 0; for (let j = 0; j < 4; j++) { q[k + j] = D[A + s + j] * (1 - u) + D[B + s + j] * g; l += q[k + j] ** 2; }
    l = 1 / Math.sqrt(l || 1); for (let j = 0; j < 4; j++) q[k + j] *= l;
  }
  for (let j = 0; j < 3; j++) out.p[j] = (D[A + 88 + j] * (1 - u) + D[B + 88 + j] * u) / 32767 * 3;
  return mirror ? out.mirror() : out;
}
export const clipLen = n => (Clips.meta[n].n - 1) / Clips.meta[n].fps;

// ------------------------------------------------------------------ solving a pose from limb directions
// d: {hipX, up, shX, up2, LA, LF, RA, RF, LU, LL, RU, RL, face} unit vectors, athlete faces +Z, left is +X
const X = new V(1, 0, 0), Y = new V(0, 1, 0), Z = new V(0, 0, 1);
const basis = (x, y, z, out) => out.setFromRotationMatrix(m1.makeBasis(x, y, z));
const T_LA = basis(new V(1, 0, 0), new V(0, -1, 0), new V(0, 0, -1), new Q()).invert(), T_RA = basis(new V(-1, 0, 0), new V(0, 1, 0), new V(0, 0, -1), new Q()).invert();
const T_LEG = basis(new V(0, -1, 0), new V(1, 0, 0), new V(0, 0, 1), new Q()).invert();
const lastH = new WeakMap();
const W = Array.from({ length: N }, () => new Q());
function limb(dir, hinge, T, out) { v3.copy(dir).normalize(); v4.copy(hinge).addScaledVector(v3, -hinge.dot(v3)); if (v4.lengthSq() < 1e-6) v4.set(-v3.y, v3.x, 0); v4.normalize(); v5.crossVectors(v3, v4); return basis(v3, v4, v5, out).multiply(T); }
export function solvePose(d, out, mem = d) {
  let H = lastH.get(mem); if (!H) { H = { L: new V(0, -1, 0), R: new V(0, 1, 0) }; lastH.set(mem, H); }
  const frame = (xa, up, q) => { v2.copy(up).normalize(); v1.copy(xa).addScaledVector(v2, -xa.dot(v2)).normalize(); v3.crossVectors(v1, v2); return basis(v1, v2, v3, q); };
  frame(d.hipX, d.up, W[0]); frame(d.shX, d.up2 || d.up, W[3]);
  q1.copy(W[0]).invert().multiply(W[3]);
  q2.identity().slerp(q1, .34); W[1].copy(W[0]).multiply(q2); q2.identity().slerp(q1, .67); W[2].copy(W[0]).multiply(q2);
  // head
  if (d.face) { v1.copy(d.face).normalize(); q2.setFromAxisAngle(Y, clamp(Math.atan2(v1.x, v1.z), -1.1, 1.1)); q3.setFromAxisAngle(X, clamp(-Math.asin(clamp(v1.y, -1, 1)), -.6, .6)); W[5].copy(q2).multiply(q3); } else W[5].copy(W[3]);
  W[4].copy(W[3]).slerp(W[5], .5);
  for (const s of ['L', 'R']) {
    const L = s === 'L', A = d[s + 'A'], F = d[s + 'F'], h = H[s], o = L ? 6 : 10;
    v1.crossVectors(A, F); const bend = v1.length();
    const def = v2.set(0, L ? -1 : 1, 0).applyQuaternion(W[3]);
    if (bend > .12) { v1.divideScalar(bend); if (v1.dot(h) < -.2 && bend < .3) v1.copy(h); h.lerp(v1, .5).normalize(); } else h.lerp(def, .06).normalize();
    // clavicle follows the arm upwards
    v1.copy(A).applyQuaternion(q1.copy(W[3]).invert()); const lift = clamp(v1.y, -.5, 1) * .42;
    W[o].copy(W[3]).multiply(q1.setFromAxisAngle(Z, L ? lift : -lift));
    limb(A, h, L ? T_LA : T_RA, W[o + 1]); limb(F, h, L ? T_LA : T_RA, W[o + 2]);
    W[o + 3].copy(W[o + 2]);
    const U = d[s + 'U'], S = d[s + 'L_'], p = L ? 14 : 18;
    v1.crossVectors(U, S); v2.copy(X).applyQuaternion(W[0]); const kb = v1.length(); if (kb > .15 && v1.dot(v2) > 0) v2.lerp(v1.divideScalar(kb), clamp((kb - .15) * 2) * .7).normalize();
    v1.copy(v2); limb(U, v1, T_LEG, W[p]); limb(S, v1, T_LEG, W[p + 1]);
    // feet stay flat-ish, pointing with the shin's heading
    v1.set(0, 0, 1).applyQuaternion(W[p + 1]); v1.y = 0; if (v1.lengthSq() < .01) v1.set(0, 0, 1).applyQuaternion(W[0]).setY(0); v1.normalize();
    q1.setFromUnitVectors(Z, v1); W[p + 2].copy(W[p + 1]).slerp(q1, .75); W[p + 3].copy(W[p + 2]);
  }
  for (let i = 0; i < N; i++) out.set(i, PAR[i] < 0 ? W[i] : q1.copy(W[PAR[i]]).invert().multiply(W[i]));
  return out;
}
const n3 = a => new V(a[0], a[1], a[2]).normalize();
// Hand-authored pose: yaw/pitch/roll of hips & chest plus limb directions
export function makePose(k) {
  const hy = k.hip || [0, 0, 0], cy = k.chest || hy, r = (e, v) => v.applyEuler(new THREE.Euler(e[1], e[0], e[2], 'YXZ'));
  const d = { hipX: r(hy, new V(1, 0, 0)), up: r([hy[0], hy[1], hy[2]], new V(0, 1, 0)), shX: r(cy, new V(1, 0, 0)), up2: r(cy, new V(0, 1, 0)), face: n3(k.face || [0, 0, 1]), LA: n3(k.LA || [.25, -1, .05]), LF: n3(k.LF || [.1, -1, .25]), RA: n3(k.RA || [-.25, -1, .05]), RF: n3(k.RF || [-.1, -1, .25]), LU: n3(k.LU || [.08, -1, .05]), LL_: n3(k.LL || [.02, -1, -.05]), RU: n3(k.RU || [-.08, -1, .05]), RL_: n3(k.RL || [-.02, -1, -.05]) };
  const p = new Pose(); solvePose(d, p, {}); solvePose(d, p, d); p.p[1] = k.y ?? 1; p.p[0] = k.x || 0; p.p[2] = k.z || 0; return p;
}


// ---- clips
export async function loadClips(url) {
  const j = await (await fetch(url)).json(); Clips.data = new Int16Array(b64buf(j.b64)); Clips.meta = j.clips;
  for (const n of ['walk', 'walk2', 'walk3', 'jog', 'run', 'sneak']) Clips.meta[n].off = stride(n);      // where the left foot is furthest ahead
}
const LEG = [[14, 0], [15, 14], [16, 15], [18, 0], [19, 18], [20, 19]], LO = { 14: [.11, 0, 0], 15: [0, -.45, 0], 16: [0, -.45, 0], 18: [-.11, 0, 0], 19: [0, -.45, 0], 20: [0, -.45, 0] };
function stride(n) {
  const p = new Pose(), T = clipLen(n) + 1 / 30, w = {}, at = {}; let best = -9, off = 0;
  for (let i = 0; i < 40; i++) { sampleClip(n, i / 40 * T, p); w[0] = p.get(0, new Q()); at[0] = new V(); for (const [b, a] of LEG) { at[b] = new V(...LO[b]).applyQuaternion(w[a]).add(at[a]); w[b] = w[a].clone().multiply(p.get(b, new Q())); } const d = at[16].z - at[20].z; if (d > best) { best = d; off = i / 40; } }
  return off;
}
// Phase 0..1 with the feet in step across clips
export const samplePhase = (n, ph, out, mir) => { const c = Clips.meta[n]; return sampleClip(n, ((ph + c.off) % 1) * c.n / c.fps, out, mir); };
export const stepLen = n => Clips.meta[n].adv;
