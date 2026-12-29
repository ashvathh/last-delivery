// Everyone in the town: loading, dressing, moving and expressions.
import { THREE, personMat } from './gfx.js';
import { Pose, sampleClip, samplePhase, clipLen, stepLen, makePose, Clips, I, b64buf } from './pose.js';
const V = THREE.Vector3, Q = THREE.Quaternion, PAR = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20];
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const wrap = a => { a = (a + Math.PI) % (Math.PI * 2); return a < 0 ? a + Math.PI : a - Math.PI; };
const defs = new Map(); const base = 'assets/people/';
export async function loadDef(id) {
  if (defs.has(id)) return defs.get(id);
  const p = (async () => {
    const [j, tex] = await Promise.all([fetch(base + id + '.json').then(r => r.json()), new THREE.TextureLoader().loadAsync(base + id + '.webp')]); const m = j.meta, B = b64buf(j.b64), n = m.n;
    tex.flipY = false; tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 4; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
    const P = new Uint16Array(B, m.P, n * 3), pos = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) pos[i] = m.lo[i % 3] + P[i] / 65535 * (m.hi[i % 3] - m.lo[i % 3]);
    const N = new Int8Array(B, m.N, n * 4), nor = new Int8Array(n * 3), slot = new Uint8Array(n); for (let i = 0; i < n; i++) { nor[i * 3] = N[i * 4]; nor[i * 3 + 1] = N[i * 4 + 1]; nor[i * 3 + 2] = N[i * 4 + 2]; slot[i] = N[i * 4 + 3]; }
    const A = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nor, 3, true), slot: new THREE.BufferAttribute(slot, 1), uv: new THREE.BufferAttribute(new Uint16Array(B, m.U, n * 2), 2, true), skinIndex: new THREE.BufferAttribute(new Uint8Array(B, m.J, n * 4), 4), skinWeight: new THREE.BufferAttribute(new Uint8Array(B, m.W, n * 4), 4, true) };
    const mk = Object.keys(m.M), mor = mk.map(k => { const [a, b, c, s] = m.M[k], vi = new Uint16Array(B, a, c), d = new Int8Array(B, b, c * 3), o = new Float32Array(n * 3); for (let i = 0; i < c; i++) for (let x = 0; x < 3; x++) o[vi[i] * 3 + x] = d[i * 3 + x] / 127 * s; return new THREE.BufferAttribute(o, 3); });
    const geo = m.L.map(([o, c], l) => { const g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); g.setIndex(new THREE.BufferAttribute(new Uint16Array(B, o, c), 1)); if (mor.length && l === 0) { g.morphAttributes.position = mor; g.morphTargetsRelative = true; } g.boundingSphere = new THREE.Sphere(new V(0, .9, 0), 1.6); return g; });
    return { id, m, tex, geo, mk, K: m.bones[14][1] / .934 };
  })(); defs.set(id, p); const d = await p; defs.set(id, d); return d;
}
export const def = id => defs.get(id);
const t1 = new Pose(), t2 = new Pose(), t3 = new Pose(), v = new V(), v2 = new V(), v3 = new V(), v4 = new V(), q = new Q(), q2 = new Q(), q3 = new Q(), m4 = new THREE.Matrix4();
const UP = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], ARMS = [6, 7, 8, 9, 10, 11, 12, 13], RARM = [10, 11, 12, 13], LARM = [6, 7, 8, 9];
const GMASK = [6, 7, 8, 9, 10, 11, 12, 13], GEST = { calm: ['openR', 'low', 'openL', 'count', 'both', 'low'], lively: ['openR', 'both', 'idea', 'away', 'openL', 'count', 'chest'], angry: ['jab', 'fist', 'both', 'up', 'jab'], sad: ['low', 'chest', 'openR', 'low'], sly: ['openR', 'chin', 'away', 'idea'] };
export const MASK = { up: UP, arms: ARMS, r: RARM, l: LARM, r3: [3, 4, 5, 10, 11, 12, 13] };

// Hand-made poses (limb directions; the figure faces +Z and its left is +X)
export const POSES = {};
export function initPoses() {
  const P = (k, o) => { POSES[k] = makePose(o); };
  P('ride', { y: .62, z: -.02, hip: [0, -.08, 0], chest: [0, .10, 0], face: [0, .02, 1], LA: [.32, -.72, .62], LF: [-.10, -.28, 1], RA: [-.32, -.72, .62], RF: [.10, -.28, 1], LU: [.30, -.36, 1], LL: [-.06, -1, .02], RU: [-.30, -.36, 1], RL: [.06, -1, .02] });
  P('rideTuck', { y: .60, z: -.06, hip: [0, .22, 0], chest: [0, .55, 0], face: [0, .05, 1], LA: [.35, -.80, .50], LF: [-.10, -.1, 1], RA: [-.35, -.8, .50], RF: [.10, -.1, 1], LU: [.30, -.40, 1], LL: [-.05, -1, -.16], RU: [-.30, -.40, 1], RL: [.05, -1, -.16] });
  P('drive', { y: .52, hip: [0, -.22, 0], chest: [0, -.10, 0], face: [0, 0, 1], LA: [.22, -.72, .66], LF: [-.18, .06, 1], RA: [-.22, -.72, .66], RF: [.18, .06, 1], LU: [.14, -.10, 1], LL: [.02, -.90, .45], RU: [-.14, -.10, 1], RL: [-.02, -.90, .45] });
  P('pass', { y: .52, hip: [0, -.22, 0], chest: [0, -.08, 0], face: [0, 0, 1], LA: [.20, -1, .25], LF: [-.25, -.35, 1], RA: [-.20, -1, .25], RF: [.25, -.35, 1], LU: [.12, -.06, 1], LL: [.02, -1, .15], RU: [-.12, -.06, 1], RL: [-.02, -1, .15] });
  P('hang', { y: .93, hip: [0, -.1, 0], chest: [0, -.05, 0], face: [0, -.1, 1], LA: [.16, 1, .10], LF: [-.1, 1, .02], RA: [-.16, 1, .10], RF: [.1, 1, .02], LU: [.08, -1, .35], LL: [.02, -1, -.45], RU: [-.08, -1, .12], RL: [-.02, -1, -.55] });
  P('ledge', { y: .93, hip: [0, .05, 0], chest: [0, 0, 0], face: [0, .5, 1], LA: [.30, .95, .35], LF: [-.05, .9, .45], RA: [-.30, .95, .35], RF: [.05, .9, .45], LU: [.2, -.8, .65], LL: [0, -1, -.6], RU: [-.2, -1, .2], RL: [0, -1, -.45] });
  P('mantle', { y: .70, hip: [0, .70, 0], chest: [0, .85, 0], face: [0, -.1, 1], LA: [.40, -.9, .35], LF: [-.15, -1, .1], RA: [-.40, -.9, .35], RF: [.15, -1, .1], LU: [.25, .10, 1], LL: [0, -1, -.35], RU: [-.15, -1, -.25], RL: [0, -1, -.45] });
  P('crouch', { y: .60, hip: [.15, .35, 0], chest: [.1, .60, 0], face: [0, -.02, 1], LA: [.35, -1, .45], LF: [-.25, -.35, 1], RA: [-.45, -1, .1], RF: [0, -.6, .8], LU: [.28, -.30, 1], LL: [.04, -1, -.55], RU: [-.32, -.55, .85], RL: [-.05, -.95, -1] });
  P('land', { y: .58, hip: [0, .45, 0], chest: [0, .70, 0], face: [0, -.2, 1], LA: [.9, -.6, .1], LF: [.5, -.7, .5], RA: [-.9, -.6, .1], RF: [-.5, -.7, .5], LU: [.3, -.35, 1], LL: [0, -1, -.75], RU: [-.3, -.35, 1], RL: [0, -1, -.75] });
  P('air', { y: .93, hip: [0, .1, 0], chest: [0, .18, 0], face: [0, -.1, 1], LA: [.95, .25, .2], LF: [.6, .65, .4], RA: [-.95, .25, .2], RF: [-.6, .65, .4], LU: [.15, -.55, .85], LL: [0, -1, -.35], RU: [-.15, -1, -.35], RL: [0, -.75, -.75] });
  P('fall', { y: .93, hip: [0, .15, 0], chest: [0, .1, 0], face: [0, -.5, 1], LA: [.9, .8, .1], LF: [.4, 1, .2], RA: [-.9, .8, .1], RF: [-.4, 1, .2], LU: [.2, -.8, .6], LL: [0, -1, -.4], RU: [-.2, -.95, .1], RL: [0, -.9, -.6] });
  P('carry', { LA: [.18, -1, .15], LF: [-.18, .02, 1], RA: [-.18, -1, .15], RF: [.18, .02, 1] });
  P('give', { chest: [0, .15, 0], LA: [.12, -.55, .85], LF: [-.18, .12, 1], RA: [-.12, -.55, .85], RF: [.18, .12, 1] });
  P('point', { chest: [.25, .05, 0], RA: [-.15, .02, 1], RF: [-.05, .06, 1], face: [-.05, 0, 1] });
  P('phoneR', { RA: [-.32, -1, .22], RF: [.16, 1, .28], face: [-.12, -.05, 1] });
  P('phoneSee', { RA: [-.12, -.9, .45], RF: [.28, .35, 1], face: [0, -.42, 1] });
  P('camera', { chest: [0, .05, 0], LA: [.25, -.62, .75], LF: [-.40, .75, .65], RA: [-.25, -.62, .75], RF: [.40, .75, .65], face: [0, 0, 1] });
  P('folded', { LA: [.32, -1, .28], LF: [-1, .12, .55], RA: [-.32, -1, .28], RF: [1, .02, .62], hip: [0, -.04, 0], face: [0, .05, 1] });
  P('hips', { LA: [.65, -1, -.15], LF: [-.75, -.75, .35], RA: [-.65, -1, -.15], RF: [.75, -.75, .35], chest: [0, -.05, 0], face: [0, .05, 1] });
  P('namaste', { LA: [.42, -1, .30], LF: [-.62, .55, .62], RA: [-.42, -1, .30], RF: [.62, .55, .62], chest: [0, .14, 0], face: [0, -.18, 1] });
  P('surrender', { LA: [.9, -.05, .1], LF: [.15, 1, .1], RA: [-.9, -.05, .1], RF: [-.15, 1, .1], face: [0, 0, 1] });
  P('tumble', { y: .45, hip: [0, 1.0, 0], chest: [0, 1.5, 0], face: [0, -1, .3], LA: [.5, -.6, .8], LF: [-.5, -.2, .8], RA: [-.5, -.6, .8], RF: [.5, -.2, .8], LU: [.25, .2, 1], LL: [0, -.8, -.7], RU: [-.25, .2, 1], RL: [0, -.8, -.7] });
  P('swim', { y: .25, hip: [0, 1.25, 0], chest: [0, 1.15, 0], face: [0, .15, 1], LA: [.5, -.1, 1], LF: [.1, -.15, 1], RA: [-.7, -.4, -.4], RF: [-.4, -.6, .1], LU: [.12, -.45, -1], LL: [0, -.2, -1], RU: [-.12, -.2, -1], RL: [0, -.55, -1] });
  P('blow', { chest: [0, -.06, 0], LA: [.42, -.28, .86], LF: [-.62, .62, .42], RA: [-.42, -.24, .88], RF: [.6, .62, .5], face: [0, .06, 1] });
  P('lampUp', { chest: [0, -.05, 0], LA: [.35, -1, .1], LF: [.05, -1, .25], RA: [-.35, .9, .35], RF: [-.08, 1, .15], face: [-.1, .45, 1], LU: [.12, -1, -.18], LL: [0, -1, -.2], RU: [-.16, -1, .22], RL: [0, -1, 0] });
  P('weep', { chest: [0, .32, 0], hip: [0, .12, 0], LA: [.32, -.6, .7], LF: [-.5, .8, .3], RA: [-.32, -.6, .7], RF: [.5, .8, .3], face: [.3, -.6, 1] });
  P('kneel', { y: .46, z: -.05, hip: [0, .12, 0], chest: [0, .18, 0], face: [0, .25, 1], LA: [.7, -.35, .7], LF: [.2, .35, 1], RA: [-.7, -.35, .7], RF: [-.2, .35, 1], LU: [.18, -.5, 1], LL: [0, -1, -.05], RU: [-.16, -1, .1], RL: [0, -.12, -1] });
  P('accuse', { chest: [.3, -.05, 0], hip: [.1, 0, 0], RA: [-.12, .12, 1], RF: [-.02, .1, 1], LA: [.6, -.7, -.5], LF: [.1, -.9, .5], face: [-.05, .02, 1], LU: [.2, -1, .45], LL: [0, -1, -.1], RU: [-.14, -1, -.4], RL: [0, -1, -.35] });
  P('wheel', { chest: [0, .2, 0], LA: [.4, -.35, 1], LF: [-.15, .25, 1], RA: [-.4, -.35, 1], RF: [.15, .25, 1], LU: [.15, -1, .35], LL: [0, -1, -.15], RU: [-.18, -1, -.25], RL: [0, -1, -.2], y: .88, hip: [0, .1, 0] });
  // Hands that talk: small, everyday gestures, mixed on the fly while someone is speaking
  const rest = { LA: [.20, -1, .06], LF: [.10, -1, .28], RA: [-.20, -1, .06], RF: [-.10, -1, .28] }, g = (k, o) => P('g_' + k, { ...rest, ...o });
  g('openR', { RA: [-.26, -1, .26], RF: [-.34, .06, 1], face: [-.04, .02, 1] }); g('openL', { LA: [.26, -1, .26], LF: [.34, .06, 1], face: [.05, .02, 1] }); g('both', { RA: [-.28, -1, .22], RF: [-.40, .02, 1], LA: [.28, -1, .22], LF: [.40, .02, 1], chest: [0, .04, 0] }); g('low', { RA: [-.24, -1, .16], RF: [-.10, -.34, 1], LA: [.24, -1, .16], LF: [.10, -.34, 1] }); g('idea', { RA: [-.28, -1, .36], RF: [-.12, .72, .8], face: [-.03, .06, 1] }); g('chest', { RA: [-.40, -1, .24], RF: [.86, .52, .62], face: [.03, -.05, 1] }); g('count', { RA: [-.28, -1, .30], RF: [.34, .30, 1], LA: [.28, -1, .30], LF: [-.34, .16, 1], face: [0, -.08, 1] }); g('away', { RA: [-.50, -1, .26], RF: [-.80, .16, .72], face: [-.12, 0, 1] }); g('jab', { RA: [-.30, -.92, .56], RF: [.02, .28, 1], chest: [.10, .08, 0] }); g('up', { RA: [-.46, -1, .30], RF: [-.42, .66, .76], LA: [.46, -1, .30], LF: [.42, .66, .76], chest: [0, -.04, 0] }); g('fist', { RA: [-.34, -1, .34], RF: [.16, .52, .9], LA: [.24, -1, .1], LF: [.05, -.8, .5], chest: [.06, .07, 0] }); g('chin', { RA: [-.22, -1, .42], RF: [.42, 1, .42], face: [.05, -.06, 1] });
  P('boat', { y: .60, hip: [.35, -.05, 0], chest: [.3, .1, 0], face: [0, 0, 1], LA: [.35, -.9, .3], LF: [-.3, -.35, 1], RA: [-.5, -.75, -.55], RF: [-.35, -.4, -.8], LU: [.3, -.12, 1], LL: [0, -1, .1], RU: [-.3, -.12, 1], RL: [0, -1, .1] });
}

let uid = 1;
export class Person {
  constructor(id, o = {}) {
    const d = this.d = defs.get(id); if (!d || d.then) throw new Error('not loaded: ' + id); this.id = id; this.uid = uid++; this.group = new THREE.Group(); this.K = d.K; this.scale = o.scale || 1; this.group.scale.setScalar(this.scale);
    const w = d.m.bones; this.bones = w.map((p, i) => { const b = new THREE.Bone(), a = PAR[i] < 0 ? [0, 0, 0] : w[PAR[i]]; b.position.set(p[0] - a[0], p[1] - a[1], p[2] - a[2]); return b; }); this.bones.forEach((b, i) => { if (i) this.bones[PAR[i]].add(b); }); this.rest = this.bones[0].position.clone(); this.lift = w[0][1] - w[14][1];
    this.skel = new THREE.Skeleton(this.bones, w.map(p => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2])));
    this.mat = personMat(d.tex); for (const k in d.m.tint) this.mat.uniforms.uTint.value[k].set(d.m.tint[k]); for (const k in o.tint || {}) this.mat.uniforms.uTint.value[k].set(o.tint[k]);
    this.lod = d.geo.map((g, i) => { const m = new THREE.SkinnedMesh(g, this.mat); m.castShadow = i < 3; m.receiveShadow = true; m.frustumCulled = false; m.bind(this.skel, new THREE.Matrix4()); m.visible = i === 0; m.matrixAutoUpdate = false; this.group.add(m); return m; }); this.group.add(this.bones[0]);
    if (d.mk.length) { this.face = Object.fromEntries(d.mk.map(k => [k, 0])); this.lod[0].morphTargetInfluences = d.mk.map(() => 0); this.lod[0].morphTargetDictionary = {}; }
    this.pose = new Pose(); this.prev = new Pose(); this.fade = 1; this.fadeT = .2; this.act = null; this.layers = []; this.mood = {}; this.talk = 0; this.blinkT = Math.random() * 4; this.look = null; this.lookW = 0; this.spd = 0; this.ph = Math.random(); this.t = Math.random() * 9; this.walk = o.walk || 'walk'; this.idle = o.idle || 'stand'; this.grip = 0; this.hidden = false; this.level = 0; this.skip = 0;
  }
  setTint(k, c) { this.mat.uniforms.uTint.value[k].set(c); }
  // act: a clip or a pose that takes over the whole body until it ends or is cleared
  play(name, o = {}) { if (name === 'talk1' || name === 'talk2') { this.gest = name === 'talk1' ? 'lively' : 'calm'; this.gab = true; this.stop(o.fade ?? .3); return null; } this.gab = false; if (this.act?.name === name && !o.again) { Object.assign(this.act, o); return this.act; } this.prev.copy(this.pose); this.fade = 0; this.fadeT = o.fade ?? .22; const pose = !!POSES[name] && !Clips.meta[name]; this.act = { name, pose, t: o.at || 0, speed: 1, loop: pose ? 1 : Clips.meta[name].loop, ...o }; return this.act; }
  hush() { this.gest = null; this.gab = false; }
  stop(fade = .25) { if (!this.act) return; this.prev.copy(this.pose); this.fade = 0; this.fadeT = fade; this.act = null; }
  // layer: the same, only for some bones (arms, upper body), on top of whatever the legs do
  layer(key, name, mask = 'up', o = {}) { let l = this.layers.find(x => x.key === key); if (!name) { if (l) l.off = 1; return; } if (l && l.name === name && !l.off) return l; if (l) this.layers.splice(this.layers.indexOf(l), 1); l = { key, name, pose: !!POSES[name] && !Clips.meta[name], mask: MASK[mask], w: 0, t: 0, speed: 1, k: 9, amt: 1, ...o }; this.layers.push(l); return l; }
  loco(out, dt) {
    const s = this.spd / (this.K * this.scale), sn = this.sneak; if (s < .12) { this.t += dt; if (sn) { sampleClip('sneak', .2, t3); out.copy(POSES.crouch); out.p[1] += Math.sin(this.t * 2.2) * .008; return; } sampleClip(this.idle, this.t, out); return; }
    let a, b, w; if (sn) { a = b = 'sneak'; w = 0; } else if (s < 1.35) { a = b = this.walk; w = 0; } else if (s < 2.9) { a = this.walk; b = 'jog'; w = (s - 1.35) / 1.55; } else { a = 'jog'; b = 'run'; w = clamp((s - 2.9) / 1.6); }
    const L = lerp(stepLen(a), stepLen(b), w) * (s > 4.4 ? 1 + (s - 4.4) * .12 : 1); this.ph = (this.ph + s * dt / L) % 1; samplePhase(a, this.ph, out); if (w > 0) { samplePhase(b, this.ph, t2); out.blend(t2, w); }
    if (s < .8 && !sn) { sampleClip(this.idle, this.t += dt, t2); out.blend(t2, 1 - (s - .12) / .68); }
    if (s > 4.4) { const k = clamp((s - 4.4) / 2.2); out.rotate(1, .16 * k, 0, 0); }
  }
  update(dt, dist = 0) {
    const g = this.group; if (this.hidden) { g.visible = false; return; } g.visible = true; const lv = dist < (this.d.mk.length ? 14 : 9) ? 0 : dist < 34 ? 1 : 2; if (lv !== this.level) { this.lod[this.level].visible = false; this.lod[lv].visible = true; this.level = lv; }
    this.acc = (this.acc || 0) + dt; const every = dist > 70 ? 4 : dist > 38 ? 2 : 1; if (++this.skip % every) return; dt = this.acc; this.acc = 0;
    const P = this.pose, a = this.act;
    if (a) {
      a.t += dt * a.speed; if (a.pose) { P.copy(POSES[a.name]); if (a.breathe !== 0) { P.p[1] += Math.sin((this.t += dt) * 2) * .004; } } else { const L = clipLen(a.name); sampleClip(a.name, a.from !== undefined ? a.from + (a.loop ? a.t : Math.min(a.t, (a.to ?? L) - a.from)) : a.t, P); if (!a.loop && a.t >= (a.to ?? L) - (a.from || 0) - (a.early || .12)) { const f = a.done; if (!a.hold) this.stop(.25); f?.(); } }
      if (a.legs) { this.loco(t1, dt); for (const i of [0, 14, 15, 16, 17, 18, 19, 20, 21]) for (let k = 0; k < 4; k++) P.q[i * 4 + k] = t1.q[i * 4 + k]; P.p.set(t1.p); }
    } else this.loco(P, dt);
    if (this.fade < 1) { this.fade = Math.min(1, this.fade + dt / this.fadeT); const e = this.fade * this.fade * (3 - 2 * this.fade); t3.copy(this.prev); t3.blend(P, e); P.copy(t3); }
    for (let i = this.layers.length - 1; i >= 0; i--) { const l = this.layers[i]; l.t += dt * l.speed; l.w = damp(l.w, l.off ? 0 : 1, l.k, dt); if (l.off && l.w < .02) { this.layers.splice(i, 1); continue; } if (l.pose) t1.copy(POSES[l.name]); else { sampleClip(l.name, l.t, t1); if (!Clips.meta[l.name].loop && l.t > clipLen(l.name) - .25) l.off = 1; } P.blend(t1, l.w * l.amt, l.mask); }
    if (this.gest || this.gw > .01) this.gesture(P, dt, dist); this.tweak?.(P, dt); this.apply(P); if (this.look || this.lookW > .01) this.gaze(dt); this.after?.(dt); if (this.face && lv === 0) this.faces(dt);
  }
  gesture(P, dt, dist) { const on = this.gab || this.talk > 0, held = this.act?.pose && this.act.name !== 'stand' ? this.act.name : ''; if (on) this.gq = .55; else this.gq = (this.gq || 0) - dt; const W = !this.gest || held && held !== 'hips' || this.act && !this.act.pose && this.act.name !== 'stand' || this.spd > .3 || this.layers.some(l => !l.off && l.key !== 'g') ? 0 : this.gq > 0 ? 1 : 0; this.gw = damp(this.gw || 0, W, W ? 5 : 3.2, dt); if (this.gw < .01 && !W) { this.gt = 0; return; } const set = GEST[this.gest] || GEST.calm; this.gt = (this.gt || 0) - dt; if (!this.gp) { this.gp = new Pose().copy(POSES.g_low); } if (this.gt <= 0 && on) { let n; do n = set[Math.random() * set.length | 0]; while (n === this.gn && set.length > 1); this.gn = n; this.gt = (this.gest === 'calm' ? 1.5 : .95) + Math.random() * 1.1; this.gb = 1; } this.gb = damp(this.gb || 0, 0, 3.5, dt); this.gp.blend(POSES['g_' + (this.gn || 'low')], 1 - Math.exp(-dt * (this.gest === 'angry' ? 9 : 5.6))); t1.copy(this.gp); const m = held === 'hips' ? RARM : GMASK, k = this.gw * (held === 'hips' ? 1 : .94); this.gph = (this.gph || 0) + dt; const s = Math.sin(this.gph * 7.2) * (this.gest === 'angry' ? .13 : .06) * (on ? 1 : 0) + this.gb * -.10; t1.rotate(8, s, 0, 0); t1.rotate(12, s * 1.1 + .02 * Math.sin(this.gph * 3.1), 0, 0); P.blend(t1, k, m); if (this.talk > 0 || this.gab) { P.rotate(4, .035 * Math.sin(this.gph * 5.1) * this.gw, .05 * Math.sin(this.gph * 1.7) * this.gw, .03 * Math.sin(this.gph * 2.3) * this.gw); } }
  apply(P) { const b = this.bones, K = this.K; for (let i = 0; i < 22; i++) b[i].quaternion.set(P.q[i * 4], P.q[i * 4 + 1], P.q[i * 4 + 2], P.q[i * 4 + 3]); b[0].position.set(P.p[0] * K, (P.p[1] - .934) * K + this.rest.y, P.p[2] * K + this.rest.z); }
  gaze(dt) { // turn neck and head towards a point
    const on = this.look ? 1 : 0; this.lookW = damp(this.lookW, on, 6, dt); if (this.look) (this.lookAt ||= new V()).lerp(typeof this.look === 'function' ? this.look() : this.look, this.lookAt.lengthSq() ? 1 - Math.exp(-9 * dt) : 1); this.group.updateMatrixWorld(true); const h = this.bones[5]; h.getWorldPosition(v); v2.copy(this.lookAt).sub(v); v2.applyQuaternion(this.group.getWorldQuaternion(q).invert()); this.bones[3].getWorldQuaternion(q2).premultiply(q); v3.set(0, 0, 1).applyQuaternion(q2); let y = wrap(Math.atan2(v2.x, v2.z) - Math.atan2(v3.x, v3.z)); if (Math.abs(y) > 2) y = 0; y = clamp(y, -1.05, 1.05); const x = clamp(-Math.atan2(v2.y, Math.hypot(v2.x, v2.z)), -.5, .5);
    q.setFromEuler(new THREE.Euler(x, y, 0, 'YXZ')); q3.identity().slerp(q, this.lookW * .42); this.bones[4].quaternion.premultiply(q3); q3.identity().slerp(q, this.lookW * .5); this.bones[5].quaternion.slerp(new Q(), this.lookW * .55).premultiply(q3);
  }
  faces(dt) {
    this.blinkT -= dt; if (this.blinkT < 0) this.blinkT = 2 + Math.random() * 3.5; const f = this.face, M = { blink: 0, jaw: 0, smile: .22, frown: 0, angry: 0, brow: .12, ooh: 0, grip: this.grip, ...this.mood }; if (this.blinkT < .14) M.blink = 1; if (this.talk > 0) { this.talk -= dt; const t = performance.now() / 1000; M.jaw = Math.max(M.jaw, .10 + .40 * Math.abs(Math.sin(t * 11 + this.uid)) * (.5 + .5 * Math.sin(t * 5.3))); M.ooh = Math.max(M.ooh, .5 * Math.max(0, Math.sin(t * 7.1 + 1))); }
    const T = this.lod[0].morphTargetInfluences; this.d.mk.forEach((k, i) => { f[k] = damp(f[k], M[k] || 0, k === 'blink' || k === 'jaw' ? 28 : 9, dt); T[i] = f[k]; });
  }
  // Reach: bend an arm (or leg) so the hand lands on a world point. side 'L'|'R'
  reach(side, target, w = 1, leg = false, pole) {
    const o = leg ? (side === 'L' ? 14 : 18) : (side === 'L' ? 7 : 11), A = this.bones[o], B = this.bones[o + 1], C = this.bones[o + 2]; this.group.updateMatrixWorld(true); A.getWorldPosition(v); B.getWorldPosition(v2); C.getWorldPosition(v3); const a = v.distanceTo(v2), b = v2.distanceTo(v3); v4.copy(target).sub(v); let d = clamp(v4.length(), Math.abs(a - b) + .01, (a + b) * .998); const dir = v4.clone().normalize(); const cur = v2.clone().sub(v); let side_ = pole ? pole.clone() : cur.clone(); side_.addScaledVector(dir, -side_.dot(dir)); if (side_.lengthSq() < 1e-5) side_.set(0, -1, 0).addScaledVector(dir, dir.y); side_.normalize();
    const ca = (a * a + d * d - b * b) / (2 * a * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), elbow = v.clone().addScaledVector(dir, a * ca).addScaledVector(side_, a * sa), hand = v.clone().addScaledVector(dir, d);
    const turn = (bone, from, to) => { const wq = bone.getWorldQuaternion(new Q()), r = new Q().setFromUnitVectors(from.normalize(), to.normalize()); if (w < 1) r.slerp(new Q(), 1 - w); const pq = bone.parent.getWorldQuaternion(new Q()); bone.quaternion.copy(pq.invert().multiply(r.multiply(wq))); bone.updateMatrixWorld(true); };
    turn(A, v2.clone().sub(v), elbow.clone().sub(v)); B.getWorldPosition(v2); C.getWorldPosition(v3); turn(B, v3.clone().sub(v2), hand.sub(v2));
  }
  head(out = new V()) { return this.bones[5].getWorldPosition(out).add(v.set(0, .13 * this.scale, 0)); }
  dispose() { this.group.removeFromParent(); this.mat.dispose(); this.skel.dispose(); }
}
