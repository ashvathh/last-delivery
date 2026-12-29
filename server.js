// Hands out the website in dist/, and passes messages between each laptop and its phone.
// Progress is not stored here: it stays in each player's own browser.

const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer, WebSocket } = require('ws');
const PORT = Number(process.env.PORT) || 3000, DIST = path.join(__dirname, 'dist');
const MAX_PADS = 4, MAX_ROOMS = 500, MAX_BEHIND = 128 * 1024, CODE = /^[A-Z]{5}$/;
const PAGES = { '/': '/index.html', '/play': '/play.html', '/phone': '/phone.html' };

let files;
try { files = JSON.parse(fs.readFileSync(path.join(DIST, 'manifest.json'))); } catch (e) { console.error('dist/ is missing. Run: npm run build'); process.exit(1); }

function serve(req, res) {
  const plain = (code, text, head) => { res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8', ...head }); res.end(text); };
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch (e) { return plain(400, 'Bad address'); }
  if (url === '/healthz') return plain(200, 'ok');
  if (url === '/favicon.ico') { res.writeHead(204, { 'Cache-Control': 'max-age=86400' }); return res.end(); }
  if (req.method !== 'GET' && req.method !== 'HEAD') return plain(405, 'Not allowed');
  // /ABCDE is what the phone scans or types.
  const code = url.slice(1).toUpperCase();
  if (CODE.test(code) && !PAGES[url]) return plain(302, '', { Location: `/phone?room=${code}`, 'Cache-Control': 'no-store' });

  const name = PAGES[url] || url, item = Object.hasOwn(files, name) ? files[name] : null;
  if (!item) return plain(404, 'Not found');
  const head = { ETag: `"${item.tag}"`, Vary: 'Accept-Encoding', 'Cache-Control': item.forever ? 'public, max-age=31536000, immutable' : 'no-cache' };
  if ((req.headers['if-none-match'] || '').includes(item.tag)) { res.writeHead(304, head); return res.end(); }
  const gz = item.gz && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  if (gz) head['Content-Encoding'] = 'gzip';
  res.writeHead(200, { ...head, 'Content-Type': item.type, 'Content-Length': gz ? item.gz : item.size });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(path.join(DIST, name) + (gz ? '.gz' : '')).on('error', () => res.destroy()).pipe(res);
}

// ---- rooms: one laptop and its phone ----
const rooms = new Map();
let nextId = 1;
// Every message is the whole current state, so if a connection falls behind, skipping one is better than queueing it.
const send = (s, o) => { if (s && s.readyState === WebSocket.OPEN && s.bufferedAmount < MAX_BEHIND) s.send(typeof o === 'string' ? o : JSON.stringify(o)); };

function join(ws, code, role, key, page) {
  let r = rooms.get(code);
  if (!r) {
    if (rooms.size >= MAX_ROOMS) return ws.close(1013, 'full');
    rooms.set(code, r = { host: null, key: null, pads: new Map() });
  }
  const id = 'p' + nextId++;
  if (role === 'host') {
    if (r.host && r.key !== key) { ws.send('{"taken":1}'); return ws.close(); }
    const old = r.host;
    r.host = ws;
    r.key = key;
    if (old) { old.send('{"bye":1}'); old.close(); }
  } else {
    // The same phone page reconnecting takes its own place back.
    if (page) for (const p of r.pads.values()) if (p.page === page) { p.leave(); p.terminate(); }
    if (r.pads.size >= MAX_PADS) return ws.close(1013, 'full');
    ws.page = page;
    r.pads.set(id, ws);
  }
  ws.leave = () => {
    if (role === 'pad') { if (r.pads.delete(id)) send(r.host, { gone: id }); }
    else if (r.host === ws) { r.host = null; for (const p of r.pads.values()) send(p, { v: null }); }
    if (!r.host && !r.pads.size && rooms.get(code) === r) rooms.delete(code);
  };
  ws.on('message', (data, binary) => {
    ws.alive = true;
    if (binary) return;
    let m;
    try { m = JSON.parse(data); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    if (m.leaving) { ws.leave(); return ws.close(); }
    if (role === 'pad') { if (r.pads.has(id)) send(r.host, { id, q: m }); }
    else if (r.host === ws && r.pads.size) { const t = JSON.stringify({ v: m.v }); for (const p of r.pads.values()) send(p, t); }
  });
  ws.on('close', ws.leave);
}

// Compression is for the laptop's descriptions of the screen, which repeat a lot.
const wss = new WebSocketServer({ noServer: true, maxPayload: 1024 * 1024, perMessageDeflate: { threshold: 256, zlibDeflateOptions: { level: 1, memLevel: 5 }, serverMaxWindowBits: 12 } });
const server = http.createServer(serve);
server.on('upgrade', (req, socket, head) => {
  socket.on('error', () => socket.destroy());
  let u, same = false;
  try { u = new URL(req.url, 'http://x'); same = new URL(req.headers.origin).host === req.headers.host; } catch (e) { /* refused below */ }
  const q = k => u.searchParams.get(k) || '', role = u && q('role');
  if (!same || u.pathname !== '/ws' || !CODE.test(q('room')) || !['host', 'pad'].includes(role) || (role === 'host' && !q('key'))) { socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); return; }
  wss.handleUpgrade(req, socket, head, ws => {
    ws.alive = true;
    ws.on('pong', () => { ws.alive = true; });
    ws.on('error', () => ws.terminate());
    join(ws, q('room'), role, q('key').slice(0, 40), q('page').slice(0, 40));
  });
});
setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 15000).unref();

server.listen(PORT, () => console.log(`Open http://localhost:${PORT}`));
process.on('SIGTERM', () => { for (const ws of wss.clients) ws.close(1012); server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 3000).unref(); });
