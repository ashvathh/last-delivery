// The hills as an old man would draw them on the back of a timetable.
import { TRACK, PLACES, edges, W } from './map.js';
export { W };
const INK = '#17121f';
export function NODESPIC(g, X, Z, k) {
  g.lineCap = g.lineJoin = 'round';
  for (const e of edges) { if (e.reg !== 3) continue; g.strokeStyle = '#b08d57'; g.lineWidth = Math.max(2.5, 7 * k); g.beginPath(); e.pts.forEach(([x, z], i) => i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 4; g.setLineDash([7, 6]); g.beginPath(); TRACK.forEach(([x, z], i) => i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))); g.stroke(); g.setLineDash([]);
  for (const p of PLACES) { if (p.reg !== 3) continue; g.fillStyle = '#7a3b69'; g.beginPath(); g.arc(X(p.x), Z(p.z), 6, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.font = '700 14px "Baloo 2"'; g.textAlign = 'center'; g.fillStyle = INK; g.fillText(p.name, X(p.x), Z(p.z) + 21); }
  for (let i = 0; i < 26; i++) { const x = 60 + (i * 137) % 600, y = 50 + (i * 89) % 390; g.strokeStyle = '#8a7a4a88'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 9, y + 5); g.quadraticCurveTo(x, y - 11, x + 9, y + 5); g.stroke(); }
}
