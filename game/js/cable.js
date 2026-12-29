// One drum of cable, one scooter, and one rule that every child with a pencil knows: do not cross your own line.
import { THREE, worldMat } from './gfx.js';
import { G, emit, pick } from './state.js';
import { I } from './input.js';
import { hud, toast, word, shout } from './hud.js';
import { S } from './sfx.js';
import { ground } from './phys.js';
import { clamp, lerp } from './people.js';
import { P, bagMesh, hyp } from './kit.js';
import { lightUp } from './dark.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, MAX = 1800;
// a flat ribbon that grows
function ribbon(m) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(MAX * 6), nor = new Float32Array(MAX * 6), col = new Float32Array(MAX * 6), mat = new Float32Array(MAX * 8), idx = []; for (let i = 0; i < MAX * 2; i++) { nor[i * 3 + 1] = 1; col.set([1, .78, .16], i * 3); mat.set([5, 201, 0, 0], i * 4); } for (let i = 0; i < MAX - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('mat', new THREE.BufferAttribute(mat, 4)); g.setIndex(idx); g.setDrawRange(0, 0);
  const q = new THREE.Mesh(g, worldMat); q.frustumCulled = false; G.gfx.scene.add(q); m.un.push(() => { q.removeFromParent(); g.dispose(); });
  const put = (L, i) => { const p = L[i], a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)]; let dx = b.x - a.x, dz = b.z - a.z; const l = hyp(dx, dz) || 1; dx /= l; dz /= l; const w = .13; pos.set([p.x + dz * w, p.y, p.z - dx * w, p.x - dz * w, p.y, p.z + dx * w], i * 6); };
  return { q, sync(L, from = 0) { for (let i = Math.max(0, from - 1); i < Math.min(L.length, MAX); i++) put(L, i); g.attributes.position.needsUpdate = true; g.setDrawRange(0, Math.max(0, Math.min(L.length, MAX) - 1) * 6); }, off() { q.removeFromParent(); } };
}
const cross = (a, b, c, d) => { const o = (p, q, r) => (q.x - p.x) * (r.z - p.z) - (q.z - p.z) * (r.x - p.x); const A = o(a, b, c), B = o(a, b, d), C = o(c, d, a), D = o(c, d, b); return A * B < 0 && C * D < 0; };
const mast = (m, x, z, y, c) => { const g = bagMesh(m, b => { b.box(0, 0, 0, .9, .2, .7, 0x4a4f63, { id: 1840 }); b.box(0, .2, 0, .8, 1.35, .55, c, { id: 1841 }); b.box(0, .5, .29, .5, .7, .04, 0xf1ece0, { id: 1842 }); b.poly([[-.08, 1.05, .32], [.1, 1.05, .32], [-.02, .82, .32], [.1, .82, .32], [-.1, .52, .32], [-.02, .74, .32], [-.12, .74, .32]], 0xd2342a, { id: 1843 }); b.cyl(0, 1.55, 0, .05, 1.6, 6, 0x4a4f63, { id: 1840 }); b.ball(0, 3.2, 0, .2, 0xfff0c0, { id: 1844, k: 5, n: 8, m: 6 }); }); g.position.set(x, y, z); return g; };
// o: { boxes: [{ x, z, nm, say, r }], from: [x,z], len, time, why, first }
export async function oneLine(m, o) {
  const rb = ribbon(m), L = [], N = o.boxes.length, bike = G.bike; let used = 0, left = o.time, held = true, got = 0, warn = 0, shock = 0;
  const Y = (x, z) => ground(x, z, (P().y ?? 1.3) + 1.2, .3) + .07;
  const drum = bagMesh(m, b => { for (const s of [-.24, .24]) b.tube([s, 0, 0], [s + .05, 0, 0], .42, 14, 0xb07a45, { id: 1850 }); b.tube([-.22, 0, 0], [.24, 0, 0], .3, 12, 0xffb21f, { id: 1851 }); b.tube([-.36, 0, 0], [.4, 0, 0], .05, 6, 0x4a4f63, { id: 1852 }); });
  const B = o.boxes.map((q, i) => { const y = ground(q.x, q.z, 3, .4), g = mast(m, q.x, q.z, y, 0x2f6f5c); g.rotation.y = q.yaw || 0; return { ...q, i, y, g, on: 0 }; });
  const add = (x, z) => { const y = Y(x, z), l = L.at(-1); if (l) used += hyp(x - l.x, z - l.z); L.push({ x, z, y }); rb.sync(L, L.length - 1); G.trail = L; };
  add(...o.from); hud.mapZ = .62;
  const mt = m.meter('len', 'Cable', 1), bt = o.time ? m.meter('bat', o.clock || 'The robots’ batteries', 1) : null;
  const FX = fx => { for (const q of B) { if (q.on) { fx.quad(q.x, q.y + 3.2, q.z, 3, 3, 0, [1, .85, .5], .8); continue; } const k = .7 + .3 * sin(G.time * 4 + q.i); fx.quad(q.x, q.y + 3.2, q.z, 1.8 * k, 1.8 * k, 3, [.5, .9, 1], .9); fx.quad(q.x, q.y + .1, q.z, 7, 7, 3, [.5, .9, 1], .5, { flat: 0 }); } const e = L.at(-1); if (!held) { fx.quad(e.x, e.y + .06, e.z, 4.6 + sin(G.time * 6) * .4, 4.6, 3, [1, .8, .2], 1, { flat: 0 }); if (Math.random() < .3) fx.quad(e.x, e.y + .3, e.z, .7, .7, 5, [1, .95, .6], 1); } for (let i = Math.max(0, L.length - 26); i < L.length; i += 3) fx.quad(L[i].x, L[i].y + .1, L[i].z, 1.6, 1.1, 0, [1, .75, .25], .4, { flat: 0 }); const n = (G.time * 34) % Math.max(1, used); let s = 0; for (let i = 1; i < L.length; i++) { s += hyp(L[i].x - L[i - 1].x, L[i].z - L[i - 1].z); if (s > n) { fx.quad(L[i].x, L[i].y + .2, L[i].z, 2.2, 2.2, 0, [1, .95, .7], 1); break; } } }; (G.fxq ||= []).push(FX);
  // after a few knots, somebody points at the box that comes next in a line that works
  let tips = 0; const hintOf = () => { const n = B.findIndex(q => !q.on); return B.every(q => q.on === (q.i < n ? 1 : 0)) ? n : -1; };
  const rewind = (i, why) => { L.length = Math.max(2, i); used = 0; for (let k = 1; k < L.length; k++) used += hyp(L[k].x - L[k - 1].x, L[k].z - L[k - 1].z); rb.sync(L, 0); held = false; shock = .5; if (++tips === 3 && o.way && hintOf() >= 0) m.chat([[1, 0], ['zoya', `Try this one next: ${B[hintOf()].nm}. I have turned it yellow.`, {}]]); S.zap(); S.no(); G.cam.add(.4); emit('buzz', 240); toast(why, 'red', 3.5); };
  m.board = { kind: 'cable', B, L, get held() { return held; }, get end() { return L.at(-1); }, o, get used() { return used; }, log: [] };
  const last = () => B.reduce((a, q) => q.on ? Math.max(a, q.k) : a, 1), loose = () => { let d = 0; for (let k = last(); k < L.length; k++) d += hyp(L[k].x - L[k - 1].x, L[k].z - L[k - 1].z); return d; }, reel = ['x', 'Reel it back to the last box'];
  const lab = () => m.goal(held ? `Join every box with one line. ${got} of ${N}` : 'Go back and pick up the end of the cable');
  lab();
  const u = m.tick(dt => {
    const f = bike.yaw, c = cos(f), s = sin(f); drum.visible = !bike.hide; drum.position.set(bike.x - s * .95, bike.y + 1.02 + (bike.lift || 0), bike.z - c * .95); drum.rotation.set(held ? -used * 2.2 : 0, f, 0, 'YXZ');
    if (G.cut) return; shock -= dt; const p = P(), e = L.at(-1), px = p.car ? bike.x - s * 1.2 : p.x, pz = p.car ? bike.z - c * 1.2 : p.z;
    if (held) {
      const d = hyp(px - e.x, pz - e.z);
      if (d > 1.15) {
        const n = { x: px, z: pz }; let hit = -1, tail = 0, stop = L.length - 1; while (stop > 1 && tail < 15) { tail += hyp(L[stop].x - L[stop - 1].x, L[stop].z - L[stop - 1].z); stop--; } for (let i = 0; i < stop; i++) if (Math.abs(L[i].x - px) < 4 && Math.abs(L[i].z - pz) < 4 && cross(L[i], L[i + 1], e, n)) { hit = i; break; }
        if (hit >= 0) { let k = L.length - 1, back = 0; while (k > 2 && back < 16) { back += hyp(L[k].x - L[k - 1].x, L[k].z - L[k - 1].z); k--; } m.board.log?.push([px, pz, L[hit].x, L[hit].z]); word('ZZZAP!', px, 2.4, pz, '#ffd23f', 1.4); rewind(Math.max(last(), k), 'You crossed your own cable. Go back for the end'); lab(); m.mark('end', L.at(-1).x, L.at(-1).z, { gps: false, color: '#ffd23f' }); }
        else if (d > 14) { held = false; lab(); }
        else { const steps = Math.ceil(d / 1.5); for (let i = 1; i <= steps; i++) add(lerp(e.x, px, i / steps), lerp(e.z, pz, i / steps)); if (Math.random() < .25) S.rung(); }
      }
      const rest = o.len - used; mt.v = clamp(rest / o.len); mt.n = `Cable: ${Math.max(0, rest) | 0} m`; mt.c = rest < o.len * .12 ? 'bad' : rest < o.len * .25 ? 'warn' : '';
      if (rest <= 0) { if (o.short) { o.short(); held = 2; } else m.fail('The drum is empty. It was the long way round'); return; }
      for (const q of B) if (!q.on && hyp(q.x - px, q.z - pz) < 4.4) { add(q.x, q.z); q.on = 1; q.k = L.length; got++; S.win(); emit('buzz', 120); lightUp(q.x, q.z, q.r || 74); word(pick(['LIGHT!', 'CLUNK!', 'VILAKKU!', 'ON!']), q.x, q.y + 5, q.z, '#ffd23f', 1.6); lab(); if (q.say) m.chat([[.5, 0], q.say]); o.each?.(q, got); }
    } else if (held === false && hyp(p.x - e.x, p.z - e.z) < 3.4) { held = true; m.unmark('end'); S.pick(); emit('buzz', 60); lab(); }
    if (held !== 2 && !o.short && loose() > 24) { hud.extra = reel; if (I.act) { I.act = false; rewind(last(), 'Back to the last box'); lab(); m.mark('end', L.at(-1).x, L.at(-1).z, { gps: false, color: '#ffd23f' }); } } else if (hud.extra === reel) hud.extra = null;
    if (o.time) { left -= dt; bt.v = clamp(left / o.time); bt.c = left < 20 ? 'bad' : left < 45 ? 'warn' : ''; if (left <= 0) m.fail(o.why || 'The robots’ batteries ran down. They said good night'); if (left < 20 && (warn -= dt) < 0) { warn = 1; S.beep?.(); } }
    G.blips = B.map(q => ({ x: q.x, z: q.z, c: q.on ? '#ffd23f' : '#7fe3ff', s: 6 }));
    for (const q of B) if (!q.on) m.mark('b' + q.i, q.x, q.z, { color: tips > 2 && hintOf() === q.i ? '#ffd23f' : '#7fe3ff', gps: false, y: q.y + 2, name: q.nm }); else m.unmark('b' + q.i);
  });
  try { await m.until(() => got >= N); } finally { u(); if (hud.extra === reel) hud.extra = null; m.noMeter('len'); m.noMeter('bat'); for (const q of B) m.unmark('b' + q.i); m.unmark('end'); m.board = null; hud.mapZ = 0; const i = G.fxq.indexOf(FX); if (i >= 0) G.fxq.splice(i, 1); }
  return { used, L, rb, drum, off() { rb.off(); drum.removeFromParent(); for (const q of B) q.g.removeFromParent(); G.trail = null; } };
}
void shout; void PI;
