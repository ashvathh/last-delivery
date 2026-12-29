// The longest night: a city without a single lamp, sound that draws the walls, and light that comes back one street at a time.
import { THREE, U } from './gfx.js';
import { G, on, emit, rr } from './state.js';
import { S } from './sfx.js';
import { edges, regionAt, nearest } from './map.js';
import { ground, land } from './phys.js';
import { clamp, damp } from './people.js';
import { live } from './marks.js';
import { isle } from './isle.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
// ---- which streets have light
G.lit = [];
export const isOut = () => !!(G.s?.done.v8 && !G.s.done.d8);
export const NIGHT = { d1: 21.7, d2: 22.1, d3: 22.4, d4: 22.75, d5: 23, d6: 23.4, d7: 23.8, d8: 23.97 };
const put = () => { const L = G.lit; U.uLit.value.forEach((v, i) => { const q = L[i]; if (q) v.set(q[0], q[1], q[2], q[3] ?? 1); else v.set(0, 0, 0, 0); }); };
// the state of the night outside missions, and after one has been cleaned up
G.relight = () => {
  const mine = G.mission && /^d\d$/.test(G.mission.d.id), out = isOut() && !(G.mission && !mine);
  U.uDark.value = 0; pings.length = 0; dim = 0; G.base = out ? 0 : 1; U.uPower.value = G.base; G.lit = out ? (G.s.pow || []).map(q => [...q, 1]) : []; put();
  if (G.s) isle.lit = out && !G.s.done.d5 ? 0 : G.s.flags.vilakku ? 1 : 0; // the island’s lamp was put out first of all
  if (out && !G.mission) { G.hour = NIGHT[Object.keys(NIGHT).find(i => !G.s.done[i])] ?? 21.7; G.rainTo = 0; }
};
// a mission of this night says what is lit, whatever really happened last time
export const blackout = (m, L = [], d = 0) => { isle.lit = m.d?.id >= 'd6' ? 1 : 0; isle.hand = 0; G.base = 0; U.uPower.value = 0; G.lit = L.map(q => [q[0], q[1], q[2], 1]); put(); dim = d; U.uDark.value = d; m.un.push(() => { dim = 0; }); };
export const darker = (d, now) => { dim = d; if (now) U.uDark.value = d; };
let dim = 0;
// clunk, flicker, and there is a street
export function lightUp(x, z, r, o = {}) { const q = [x, z, r, 0]; G.lit.push(q); if (G.lit.length > 16) G.lit.shift(); let t = 0; if (!o.quiet) S.clunk(); const u = on('tick', dt => { t += dt; q[3] = t < .5 ? (sin(t * 60) > .2 ? .8 : .1) : Math.min(1, .6 + t * .5); if (t > 1) { q[3] = 1; u(); } }); return q; }
export const keepLit = L => { const s = G.s; s.pow ||= []; for (const q of L) if (!s.pow.some(p => hyp(p[0] - q[0], p[1] - q[1]) < 12)) s.pow.push([Math.round(q[0]), Math.round(q[1]), Math.round(q[2])]); if (s.pow.length > 16) s.pow.splice(0, s.pow.length - 16); };

// ---- sound that you can see
export const pings = [];
export const ping = (x, z, o = {}) => { const p = { x, z, r: .4, max: o.max || 26, v: o.v || 19, a: o.a ?? 1, hold: o.hold ?? 1.5, t: 0, pri: o.pri || 0 }; pings.push(p); if (pings.length > 5) { let i = 0; pings.forEach((q, k) => { if (q.pri < pings[i].pri || q.pri === pings[i].pri && q.t + q.r > pings[i].t + pings[i].r) i = k; }); pings.splice(i, 1); } return p; };
on('tick', dt => {
  for (let i = pings.length - 1; i >= 0; i--) { const p = pings[i]; if (p.r < p.max) p.r += p.v * dt * (1.15 - .5 * p.r / p.max); else p.t += dt; p.l = p.a * (1 - clamp(p.t / p.hold)); if (p.l <= 0) pings.splice(i, 1); }
  U.uPing.value.forEach((v, i) => { const p = pings[i]; p ? v.set(p.x, p.z, p.r, p.l) : v.set(0, 0, 0, 0); });
  if (G.lit.length || U.uLit.value[0].w) put();
  U.uDark.value = damp(U.uDark.value, dim, 2.2, dt);
});

// ---- the lamp at the harbour lighthouse, which goes round when somebody turns it
export const lamp2 = { on: 0, a: PI, reach: 0, col: [1, .9, .6] };
export const beamFx = (fx, x, y, z, a, L, k, col, dip = 7) => { fx.quad(x, y, z, 9 * k, 9 * k, 0, col, 1); fx.quad(x, y, z, 3 * k, 3 * k, 0, [1, 1, .9], 1); const n = 17; for (let i = 1; i <= n; i++) { const f = i / n, d = 4 + f * f * L, w = 3 + f * 15; fx.quad(x + sin(a) * d, y - f * dip, z + cos(a) * d, w, w, 0, col, .2 * k * (1 - f * .7)); } };
const F2 = fx => { if (lamp2.on > .02) beamFx(fx, live.light.x, live.light.y + .4, live.light.z, lamp2.a, lamp2.reach || 190, lamp2.on, lamp2.col, lamp2.dip ?? 7); }; F2.keep = 1;
on('enter-game', () => { if (!G.fxq.includes(F2)) G.fxq.push(F2); lamp2.on = 0; G.relight(); });
on('missionEnd', () => { lamp2.on = 0; G.relight(); });

// a beam you could cut with scissors: a sheet of light from the lamp down to the water and out along it
export class Beam {
  constructor(m, col = 0xffc560) { const n = 7, g = new THREE.BufferGeometry(); this.p = new Float32Array((n + 1) * 4 * 3); this.c = new Float32Array((n + 1) * 4 * 3); const ix = []; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const a = i * 4 + k; ix.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); } g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 3)); g.setIndex(ix); this.n = n; this.col = new THREE.Color(col); this.g = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false })); this.g.frustumCulled = false; G.gfx.fx.add(this.g); this.off = () => { this.g.removeFromParent(); g.dispose(); }; m.un.push(this.off); }
  set(x, y, z, a, L, k = 1, w = 44) { const s = sin(a), c = cos(a); this.g.visible = k > .01 && L > 1; for (let i = 0; i <= this.n; i++) { const f = i / this.n, d = 3 + f * f * L * .5 + f * L * .5, W = 1.6 + (d / 420) * w * .5, Y = y + (1.6 - y) * Math.min(1, d / 210), al = k * (.86 * (1 - f * .7)) * (.94 + .06 * sin(G.time * 9)); for (let j = 0; j < 4; j++) { const o = [-1, -.94, .94, 1][j] * W, q = (i * 4 + j) * 3, e = j === 0 || j === 3 ? .35 : 1; this.p[q] = x + s * d + c * o; this.p[q + 1] = Y; this.p[q + 2] = z + c * d - s * o; this.c[q] = this.col.r * al * e; this.c[q + 1] = this.col.g * al * e; this.c[q + 2] = this.col.b * al * e; } } this.g.geometry.attributes.position.needsUpdate = this.g.geometry.attributes.color.needsUpdate = true; }
}
// both lighthouses as sheets of light, wherever they are pointing
export const sheets = m => { const a = new Beam(m, 0xffc270), b = new Beam(m, 0xffe6a4), u = m.tick(() => { const A = live.light, B = live.ilight; a.set(A.x, A.y + .4, A.z, lamp2.a, (lamp2.reach || 300) + 60, lamp2.on); b.set(B.x, B.y + 1.7, B.z, isle.beam, (isle.reach || 300) + 60, isle.lit ? 1 : 0); }); return () => { u(); a.off(); b.off(); }; };

// ---- forty thousand, four hundred and eighteen lamps, one point of light each
export const LAMPS = 40418;
let pts = null;
export function coast(m) {
  if (!pts) {
    const R = [[], [], [], [], []], P = new Float32Array(LAMPS * 3), A = new Float32Array(LAMPS * 2), share = [0, .46, .34, .15, .05]; for (const e of edges) { const q = e.pts[e.pts.length >> 1], r = regionAt(q[0], q[1]); if (R[r]) R[r].push(e); }
    let i = 0; const cum = R.map(L => { let s = 0; return L.map(e => (s += e.len)); });
    for (let r = 1; r < 5; r++) { const n = r === 4 ? LAMPS - i : Math.round(LAMPS * share[r]), L = R[r], C = cum[r], T = C.at(-1) || 1; for (let k = 0; k < n; k++, i++) {
      const t = Math.random() * T; let lo = 0, hi = L.length - 1; while (lo < hi) { const q = (lo + hi) >> 1; if (C[q] < t) lo = q + 1; else hi = q; } const e = L[lo]; let s = Math.random() * e.len, j = 1; while (j < e.pts.length - 1 && e.s[j] < s) j++; const a = e.pts[j - 1], b = e.pts[j], f = clamp((s - e.s[j - 1]) / (e.s[j] - e.s[j - 1] || 1)), dx = b[0] - a[0], dz = b[1] - a[1], l = hyp(dx, dz) || 1, sd = (Math.random() < .5 ? -1 : 1) * (e.hw + rr(1, 15)), x = a[0] + dx * f - dz / l * sd, z = a[1] + dz * f + dx / l * sd, y = Math.max(land(x, z), .6) + (Math.random() < .45 ? rr(.7, 1.6) : rr(2.5, r === 2 ? 24 : 10));
      P.set([x, y, z], i * 3); A.set([r, Math.random()], i * 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aL', new THREE.BufferAttribute(A, 2));
    pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uF: { value: new Float32Array(5) }, uH: { value: 900 } },
      vertexShader: 'attribute vec2 aL; uniform float uTime,uF[5],uH; varying vec3 vC; void main(){ int r=int(aL.x+.5); float f=0.; for(int i=0;i<5;i++) if(i==r) f=uF[i]; float on=smoothstep(aL.y,aL.y+.012,f); vec4 p=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; float d=max(1.,-p.z); gl_PointSize=on<.02?0.:clamp(uH*2.4/d,uH*.0042,uH*.024)*(.85+.3*sin(uTime*(5.+aL.y*7.)+aL.y*90.)); vC=mix(vec3(1.,.56,.17),vec3(1.,.78,.42),fract(aL.y*37.))*on*(1.15+.7*fract(aL.y*91.)); if(on<.02) gl_Position=vec4(2.,2.,2.,1.); }',
      fragmentShader: 'varying vec3 vC; void main(){ float r=length(gl_PointCoord*2.-1.); if(r>1.) discard; float a=1.-r; gl_FragColor=vec4(vC*(a*a*.9+smoothstep(.5,.2,r)*.8),1.); }' })); pts.frustumCulled = false;
  }
  const f = pts.material.uniforms.uF.value; f.fill(0); G.gfx.fx.add(pts); const u = on('tick', () => { pts.material.uniforms.uH.value = G.gfx.h; }), off = () => { u(); pts.removeFromParent(); }; m.un.push(off);
  return { f, off, count: () => { let n = 0; const a = pts.geometry.attributes.aL.array; for (let i = 0; i < LAMPS; i++) if (f[a[i * 2] | 0] > a[i * 2 + 1]) n++; return n; } };
}
void emit; void ground; void nearest;
