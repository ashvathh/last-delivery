// What every part of the game shares.
export const G = {
  time: 0, dt: 0, hour: 22, day: 1, rain: 0, rainTo: 0, wet: 0, cover: .42, mode: 'title', cut: false, frozen: false, quality: 'auto', people: [], cars: [], fx: null, P: null, cam: null, mission: null, heat: 0, slow: 1,
  opt: { vol: .8, music: .6, bubbles: 1, invert: false, sens: 1, steer: 'stick', quality: 'auto', cb: false, side: 'right', assist: true, hints: true, guides: false },
  s: null, // the save
};
const L = {}; export const on = (e, f) => { (L[e] ||= []).push(f); return () => { L[e] = L[e].filter(x => x !== f); }; }, emit = (e, ...a) => { for (const f of L[e] || []) f(...a); };
// frame-by-frame waiting for scripts
const wait = new Set(); export class Stop extends Error { constructor(why) { super('stop'); this.stop = why || true; } }
export function tickWaits(dt) { for (const w of [...wait]) { if (w.dead?.()) { wait.delete(w); w.no(new Stop(w.dead())); continue; } let r; try { w.t += dt; r = w.f(dt, w.t); } catch (e) { wait.delete(w); w.no(e); continue; } if (r) { wait.delete(w); w.ok(r); } } }
export const until = (f, dead) => new Promise((ok, no) => wait.add({ f, ok, no, dead, t: 0 }));
export const sleep = (s, dead) => until((d, t) => t >= s, dead);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const R = Math.random, pick = a => a[R() * a.length | 0], rr = (a, b) => a + R() * (b - a);
export const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
