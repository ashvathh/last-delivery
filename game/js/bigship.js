// The Courtesy: ninety metres of ship with every lamp turned off, and later on the same ship with nobody at the wheel.
import { THREE } from './gfx.js';
import { G } from './state.js';
import { bagMesh, solid } from './kit.js';
import { picture } from './rooms.js';
import { removeSolid } from './phys.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI;
export const DECK = 7, HULL = 46;
export function ship(m, x, z, yaw, o = {}) {
  const g = bagMesh(m, b => {
    const y = DECK, L = HULL, w = 8.2, N = 0x20243a, R = 0x7c2833;
    b.box(0, -3, -6, w * 2, 3.9, L * 2 - 24, R, { id: 1810 }); b.box(0, .9, -6, w * 2 + .1, y - .9, L * 2 - 24, N, { id: 1811 });
    for (const [a, q, c, i] of [[-3, .9, R, 1810], [.9, y + 1.4, N, 1811]]) { const z0 = L - 18, z1 = L + 2, lean = q > 2 ? 3 : 0; b.poly([[-w, a, z0], [-w, q, z0], [0, q, z1 + lean], [0, a, z1]], c, { id: i }); b.poly([[0, a, z1], [0, q, z1 + lean], [w, q, z0], [w, a, z0]], c, { id: i }); }
    b.poly([[-w, y, L - 18], [w, y, L - 18], [0, y, L + 3]], 0x5d6170, { id: 1812, n: [0, 1, 0] }); b.poly([[-w, y + .02, L - 18], [w, y + .02, L - 18], [w, y + .02, -L + 6], [-w, y + .02, -L + 6]].reverse(), 0x5d6170, { id: 1812, n: [0, 1, 0], k: 3 });
    for (const s of [-1, 1]) { b.box(s * (w - .1), y, -6, .2, 1.05, L * 2 - 24, 0xc9ccd6, { id: 1813 }); b.poly([[s * w, y, L - 18], [0, y, L + 3], [0, y + 1.4, L + 5], [s * w, y + 1.4, L - 18]], 0xc9ccd6, { id: 1813 }); for (let i = 0; i < 17; i++) b.box(s * (w + .04), 3.6, -L + 12 + i * 4, .1, .78, .78, 0x11131d, { id: 1814 }); }
    b.box(0, y, -L + 6.4, w * 2, 1.05, .2, 0xc9ccd6, { id: 1813 });
    // the white house at the back, three floors, and the wheelhouse on top of it
    b.box(0, y, -24, 13.4, 3.2, 26, 0xe9e5da, { id: 1815, k: 9 }); b.box(0, y + 3.2, -25, 12, 3, 20, 0xe9e5da, { id: 1816, k: 9 }); b.box(0, y + 6.2, -20, 13.8, 2.9, 7, 0xe9e5da, { id: 1817, k: 9 }); b.box(0, y + 7.3, -16.45, 12.8, 1.2, .1, 0x1a2438, { id: 1818 });
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { b.box(s * 6.75, y + 1.2, -34 + i * 2.9, .08, 1.1, 1.5, 0x1a2438, { id: 1819 }); if (i < 6) b.box(s * 6.05, y + 4.2, -32 + i * 2.9, .08, 1.1, 1.5, 0x1a2438, { id: 1819 }); }
    b.lathe(0, y + 6.2, -30, [[2.1, 0], [1.9, 4.6], [2.2, 4.8], [0, 4.8]], 16, 0xc8322b, { id: 1820 }); b.box(0, y + 9.1, -20, .24, 6.5, .24, 0x4a4f63, { id: 1821 }); b.box(0, y + 13, -20, 3.2, .16, .16, 0x4a4f63, { id: 1821 });
    // hatches, one crane, some boxes that are nobody's business
    for (const q of [-4, 9, 22]) { b.box(0, y, q, 9, 1, 8.4, 0x9a5a3a, { id: 1822 }); b.box(0, y + 1, q, 8.4, .18, 7.8, 0x7c4630, { id: 1823 }); }
    b.cyl(5.8, y, 15.5, .5, 7, 8, 0xd9a02a, { id: 1824 }); b.tube([5.8, y + 7, 15.5], [-1, y + 11.5, 26], .3, 6, 0xd9a02a, { id: 1824 }); for (const [cx, cz, c] of [[-5.6, 3, 0x2f6f5c], [-5.8, 16, 0x1d3f8f], [5.6, 3, 0xb5792a]]) b.box(cx, y, cz, 2.4, 2.4, 5, c, { id: 1825, k: 5 });
  });
  const S = { g, x, z, yaw, roll: 0, pitch: 0, y: 0, sol: null, glow: 0 };
  // the name, painted over in dark blue so that you only see it from very close or in a great deal of light
  const nm = nameplate(m, 'M.V. COURTESY', 10.5, 1.15), nm2 = [-1, 1].map(() => nameplate(m, 'COURTESY', 9, 1.1)); S.names = [nm, ...nm2];
  const V = new THREE.Vector3(); S.w = (u, v, y = 0) => { V.set(u, y, v).applyEuler(g.rotation).add(g.position); return [V.x, V.y, V.z]; };
  S.set = (X = S.x, Z = S.z, Y = S.yaw) => { S.x = X; S.z = Z; S.yaw = Y; g.position.set(X, S.y, Z); g.rotation.set(S.pitch, Y, S.roll, 'YXZ'); const at = (q, u, v, y, r) => { const p = S.w(u, v, y); q.position.set(...p); q.rotation.set(S.pitch, Y + r, S.roll, 'YXZ'); }; at(nm, 0, -HULL + 5.85, 4.9, PI); at(nm2[0], -8.32, 18, 5.2, -PI / 2); at(nm2[1], 8.32, 18, 5.2, PI / 2); };
  S.wall = () => { if (S.sol) for (const q of S.sol) removeSolid(q); S.sol = [[0, -6, 8.4, HULL - 12], [0, 34, 5.6, 7], [0, 43, 2.8, 5]].map(([u, v, hw, hd]) => { const [a, , c] = S.w(u, v); return solid(m, a, c, hw, hd, S.yaw, -4, DECK); }); };
  S.ports = o.ports || []; S.set(); if (o.wall) S.wall(); return S;
}
const nameplate = (m, t, w, h) => picture(m, (g, W, H) => { g.fillStyle = '#23283f'; g.fillRect(0, 0, W, H); g.fillStyle = '#efe9da'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${H * .8}px Bungee, "Baloo 2", sans-serif`; g.fillText(t, W / 2, H * .55, W * .96); }, w, h, 0, -50, 0);
void sin; void cos; void G; void PI;
