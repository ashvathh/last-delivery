// What the phone shows: buttons for this very moment, the map, messages, calls.
import { G, on } from './state.js';
import { link, I } from './input.js';
import { hud, markers, gps, toast, menuOpen, menuList, menuPick, lineWaits, talking, WHO, esc, setGps, page } from './hud.js';
import { MISSIONS, nextMain } from './story.js';
import { callBike } from './acts.js';
import { jobsList } from './side.js';
import { S, startAudio } from './sfx.js';
import { land } from './phys.js';
let t = 0, vib = 0, vd = 0, docT = 0, docId = '', lastMv = -1; on('buzz', d => { vib++; vd = Math.max(20, d | 0); });
const B = (k, n, o) => [k, n, ...(o ? [o] : [])];
// Only the buttons that do something right now, with the word for what they do right now
function hands(u, P, s) {
  const pr = k => hud.prompts.find(p => p[0] === k), x = pr('x'), stick = hud.stick || pr('s')?.[1], X = x ? [B('x', x[1], 2)] : [], more = ['a', 'b'].filter(k => pr(k)).map(k => B(k, pr(k)[1]));
  if (P.car) {
    const boat = P.car.sp.boat, off = !P.stay, ask = hud.hintCar || /\{exit\}/.test(hud.goalT || ''); u.m = boat ? 'boat' : 'car'; u.sp = Math.round(Math.abs(P.car.v) * 3.6); u.dim = P.locked && !P.auto ? 1 : 0;
    u.b = [B('a', 'GAS', 1), B('b', 'BRAKE', 1), ...(x ? X : boat ? [] : [B('x', 'DRIFT', 1)]), ...(off ? [B('l', 'Get off', ask ? 2 : 0)] : []), ...(s?.up.boost && !boat ? [B('y', 'CHAI BOOST', 1)] : []), B('r', pr('r')?.[1] || 'Horn', 1)]; return;
  }
  u.m = G.camOn ? 'cam' : 'foot'; const w = P.mode;
  if (hud.pads) { u.hn = stick || 'Fly'; u.b = [...X, ...hud.pads.map(p => B(p[0], p[1], p[2] ?? 1))]; }
  else if (stick) { u.hn = stick; u.sn = /round/.test(stick) ? 1 : 0; u.b = [...X, ...more]; }
  else if (w === 'glide') { u.hn = 'Forward dives · back floats'; u.b = P.stay ? X : [...X, B('b', 'Let go')]; }
  else if (w === 'pass') { u.hn = hud.padHint || 'Drag the right side to look around'; u.b = X; u.ns = hud.padHint ? 0 : 1; }
  else if (w === 'ladder') { u.hn = 'Up and down the ladder'; u.b = [B('a', 'Up', 1), B('b', 'Down', 1)]; }
  else if (w === 'zip') { u.hn = 'Hold tight!'; u.b = [B('a', 'Let go')]; u.ns = 1; }
  else if (w === 'swim') { u.hn = 'Swim to the edge to climb out'; u.b = [B('a', 'Get out'), B('y', 'Faster', 1)]; }
  else if (G.camOn) u.b = [...X, B('y', 'Zoom', 1), B('b', P.sneak ? 'Stand' : 'Crouch')];
  else {
    const L = w === 'foot' && !P.air && !P.locked && P.ledge?.(.95), up = L && L.h > .5 && L.h <= 3.6, a = pr('a');
    u.b = [a ? B('a', a[1], 2) : B('a', P.air && P.kiteOk && P.y - land(P.x, P.z) > 5 ? 'Open kite' : up ? 'Climb' : 'Jump'), B('b', hud.duck ? P.sneak ? 'Get up' : 'Duck' : P.sneak ? 'Stand' : 'Sneak'), ...(P.carry ? [] : [B('y', 'Run', 1)]), ...X]; u.dim = P.locked || w === 'tumble' ? 1 : 0;
    if (hud.few) u.b = u.b.filter(q => hud.few.includes(q[0])); // some jobs need fewer hands
  }
  if (G.indoors) u.nl = 1; // nothing to look round at in a room with one wall off
}
export function uiState() {
  const P = G.P, s = G.s, u = { m: 'title', b: [], v: [vib, vd] }; if (G.mode === 'title' || G.menu) { u.m = menuOpen()?.name === 'map' ? 'map' : 'menu'; u.mn = menuOpen()?.name || ''; const L = menuList(); if (L) { u.m = 'list'; u.ls = L; } else u.lb = menuOpen()?.lb || ['OK', 'Back', '']; }
  else if (G.choice) { u.m = 'choice'; u.c = G.choice; u.ci = G.choiceI; } else if (G.callIn) { u.m = 'call'; u.who = G.callIn; u.nm = WHO[G.callIn]?.[0]; } else if (G.cut || page.on) { u.m = 'cut'; u.sk = G.mission?.skipNow ? 1 : 0; const w = talking(); u.nx = w && !w.auto && w.n >= w.len2 ? 1 : 0; const k = talking(); if (k) u.tx = [WHO[k.who]?.[0] || k.who, k.text.replace(/[*{}]/g, '')]; }
  else hands(u, P, s);
  if (u.m === 'foot' && (lineWaits() || hud.reading)) { const k = talking(); u.b = [B('a', 'Next', !k || k.n >= k.len2 ? 2 : 0)]; u.dim = 0; }
  if (s && G.mode === 'play') { u.g = hud.goalT; u.$ = s.money; u.h = +Math.ceil(G.heat); u.p = [+P.x.toFixed(1), +P.z.toFixed(1), +P.yaw.toFixed(2)]; u.tm = hud.timer ? Math.ceil(hud.timer.t) : null; if (gps.pts.length > 1) { const n = gps.pts.length, st = Math.max(1, Math.ceil(n / 24)); u.r = gps.pts.filter((_, i) => i % st === 0 || i === n - 1).map(p => [Math.round(p[0]), Math.round(p[1])]); } u.mk = [...markers.values()].filter(m => !m.hideMap).slice(0, 30).map(m => [Math.round(m.x), Math.round(m.z), m.color || '#f7a516', m.icon || '', m.big ? 1 : 0, m.name || '']); u.mv = s.mv || 0; if (docT > 0) { u.doc = docId === 'jobs' ? { jobs: jobsList().map(j => [j.id, j.t, j.sub || '', j.x | 0, j.z | 0]) } : { msgs: s.msgs.slice(-14).map(m => [m.f, WHO[m.f]?.[0] || m.f, m.t, m.h]) }; u.docv = docId; } }
  u.wh = G.mode === 'play' && !G.cut && !G.menu && !G.mission?.noBike && P.car !== G.bike ? 1 : 0; u.st = G.opt.steer; u.sd = G.opt.side; return u;
}
// A tab nobody is looking at is stood still by the browser. Say so, or the phone looks broken
let awayT = 0; const away = () => { const n = performance.now(); if (!document.hidden || n - awayT < 600) return; awayT = n; if (link.ok) link.tell({ ui: { m: 'away', b: [], v: [vib, vd] } }); }; link.onTake = away; document.addEventListener('visibilitychange', () => { awayT = 0; away(); });
export function tickFeed(dt) {
  docT -= dt; for (const [n, v] of link.evq.splice(0)) { if (n === 'pick' && Array.isArray(v)) { startAudio(); if (G.menu) menuPick(v[0] | 0, v[1] | 0); } else if (n === 'choose') { G.pickChoice = v; link.evq2 = v; if (G.choice) { G.choosePhone = v; } } else if (n === 'answer') { G.answer = true; } else if (n === 'way' && Array.isArray(v)) { G.way = { x: +v[0], z: +v[1] }; setGps(G.way); toast('Route set', 'gold'); } else if (n === 'bike') { if (G.mode === 'play' && !G.cut && !G.menu && !G.mission?.noBike) callBike(); } else if (n === 'want') { docId = v; docT = 2.5; } else if (n === 'job') { const j = jobsList().find(j => j.id === v); if (j) { G.way = { x: j.x, z: j.z }; setGps(G.way); toast('Route set: ' + j.t, 'gold'); } } else if (n === 'steer') { G.opt.steer = v === 'tilt' ? 'tilt' : 'stick'; } else if (n === 'side') { G.opt.side = v === 'left' ? 'left' : 'right'; try { localStorage.setItem('last-delivery-options', JSON.stringify(G.opt)); } catch { } } }
  t -= dt; if (t > 0) return; t = link.room ? .11 : .05; if (link.ok) link.tell({ ui: uiState() });
}
