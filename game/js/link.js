// The wire between phone and laptop. Two carriers, one shape:
//   online - the page's own live room (both devices open the same page)
//   local  - a WebSocket to server.js on your own Wi-Fi
// Everything sent is the whole current state, so a lost message never sticks.
//   phone -> laptop: { t: clock, sx, sy: stick, lx, ly: running total of the look drag, b: held buttons, n: [press counters], tl: tilt, ev: [[id, name, value]...], k }
//   laptop -> phone: { v: { ui, pads: { id: {...} } } }
export const BTN = ['a', 'b', 'x', 'y', 'l', 'r', 'menu', 'phone', 'ok', 'back', 'up', 'down', 'left', 'right'];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), num = v => Number(v) || 0;
export class Link {
  constructor(role) { this.role = role; this.ok = false; this.why = ''; this.pad = null; this.info = null; this.host = null; this.code = String(1000 + Math.floor(Math.random() * 9000)); this.lag = 0; this.evq = []; if (window.LOCAL) this.socket(); else this.openRoom(); }
  get on() { return !!this.pad && performance.now() - this.pad.seen < 2500; }
  async openRoom() {
    if (!window.claude?.use) { this.why = 'offline'; return; } const room = await window.claude.use('room').catch(() => null); if (!room) { this.why = 'offline'; return; } this.room = room; this.ok = true;
    const fail = () => { this.ok = false; }; room.onConnection?.(c => { this.ok = c; }, fail);
    room.onPeers(({ peers }) => { const me = peers.find(p => p.sameTab); if (this.role === 'host') { let best = null; for (const p of peers) if (p.presence.role === 'pad' && me && p.presence.to === me.peer) { if (!best || num(p.presence.t0) > num(best.presence.t0)) best = p; } if (best) this.take(best.peer, best.presence); } else { const hosts = peers.filter(p => p.presence.role === 'host'), mine = hosts.filter(p => p.isMe), h = hosts.find(p => p.peer === this.host) || (mine.length ? mine.at(-1) : hosts[0]); this.host = h ? h.peer : null; this.hear(h && h.presence.v); } }, fail);
    if (this.role === 'host') room.presence({ role: 'host', code: this.code }).catch(() => { });
  }
  take(id, q) {
    const now = performance.now(); let p = this.pad; if (!p || p.id !== id) { if (p && now - p.seen < 700 && num(q.t0) < p.t0) return; p = this.pad = { id, t: -1, t0: num(q.t0), n: null, press: [], lx: null, ly: null, sx: 0, sy: 0, dlx: 0, dly: 0, b: 0, tl: 0, seen: now, eid: null }; this.onPad?.(true); }
    if (q.t === p.t) return; p.t = q.t; p.seen = now; p.sx = clamp(num(q.sx), -1, 1); p.sy = clamp(num(q.sy), -1, 1); p.b = num(q.b) | 0; p.tl = clamp(num(q.tl), -1, 1); p.tilt = !!q.ti; p.lag = clamp(num(q.l), 0, 900);
    this.onTake?.(); const lost = document.hidden; const lx = num(q.lx), ly = num(q.ly); if (p.lx !== null && !lost) { p.dlx += clamp(lx - p.lx, -3, 3); p.dly += clamp(ly - p.ly, -3, 3); } p.lx = lx; p.ly = ly;
    const n = Array.isArray(q.n) ? q.n.map(v => num(v) | 0) : []; if (p.n && !lost) BTN.forEach((k, i) => { if ((n[i] | 0) > (p.n[i] | 0) && p.press.length < 8) p.press.push(k); }); p.n = n;
    const ev = Array.isArray(q.ev) ? q.ev.slice(-6).filter(Array.isArray) : [], top = ev.reduce((m, e) => Math.max(m, num(e[0])), 0); if (p.eid === null) p.eid = top; for (const e of ev) if (num(e[0]) > p.eid) this.evq.push([String(e[1]).slice(0, 24), e[2]]); p.eid = Math.max(p.eid, top);
  }
  hear(v) { this.info = v || null; const e = v?.e; if (e && e[0] !== this.le) { this.le = e[0]; const r = performance.now() - e[0] - e[1]; if (r > 0 && r < 5000) this.lag = this.lag ? this.lag * .8 + r * .1 : r / 2; } this.onHear?.(this.info); }
  socket() {
    const ws = this.ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?role=${this.role}`); ws.onopen = () => { this.ok = true; }; ws.onclose = () => { this.ok = false; this.info = null; this.host = null; this.onHear?.(null); if (!this.over) setTimeout(() => this.socket(), 800); };
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.bye) { this.over = true; this.why = 'other'; this.onHear?.(null); return; } if (this.role === 'host') { if (d.gone) { if (this.pad?.id === d.gone) this.pad.seen = -1e9; } else this.take(d.id, d.q); } else { this.host = d.v ? 'local' : null; this.hear(d.v); } };
  }
  tell(v) { const p = this.pad; if (p) v.e = [p.t, Math.round(performance.now() - p.seen)]; if (this.ws) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify({ v })); } else if (this.room) this.room.presence({ v }).catch(() => { }); }
  send(q) { if (this.ws) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(q)); } else if (this.room) this.room.presence({ role: 'pad', to: this.host, ...q }).catch(() => { }); }
}
