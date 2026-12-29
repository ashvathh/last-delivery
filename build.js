// Turns game/ into the website in dist/. The files in game/ are never changed, so a
// new version of the game is just a new game/ folder. Every edit below must find its
// place in the game's code, or the build stops and says which one didn't.

const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const GAME = path.join(__dirname, 'game'), WEB = path.join(__dirname, 'web'), OUT = path.join(__dirname, 'dist');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4',
};
const SQUEEZE = new Set(['.html', '.js', '.css', '.json', '.txt']);

const EDITS = {
  'js/link.js': [['${location.host}/ws?role=${this.role}', '${location.host}/ws?role=${this.role}&${window.SITE.ask(this.role)}']],
  'js/menus.js': [
    ["await (await fetch('/link.json')).json()", 'window.SITE'],
    ['Scan with your phone to use it as the controller. Both on the same Wi-Fi.', 'Scan with your phone to use it as the controller, or open <b style="overflow-wrap:anywhere">${info.short}</b>'],
    ['Scan this with the phone on the same Wi-Fi. If the page never opens, the Wi-Fi is blocking it: turn on the phone’s hotspot, join the laptop to it, and start the game again.', 'Scan this with your phone, or type the address below into its browser. Any Wi-Fi or mobile data will do.'],
    ['${esc(info.url)}', '${esc(info.short)}'],
    ['Needs a one-time phone warning', 'Set on the phone'],
    ['Phones share tilt only with secure pages, so this uses a second code. Scan it, then accept the warning once: it comes from your own laptop. On the phone, open its menu and turn on tilt.</p><div class="pair" style="position:static;box-shadow:none;margin:auto"><div class="qr">${info?.tiltQr || \'\'}</div></div>', 'On the phone, while you are riding or walking, tap Vetri’s phone at the top right. Then open Settings and turn on “Tilt to steer”.</p>'],
  ],
  // A phone holding an old code needs a way to type the new one.
  'js/pad.js': [
    ["'Found it. Open the game on your laptop and you’re in.'", "'Open Last Delivery on your laptop and press Play. This phone joins by itself.'"],
    ['<button id="jb" hidden>Play from this phone</button>', '<button id="jb" hidden>Play from this phone</button><a href="/" style="color:inherit;padding:1em">Code ${window.SITE.room}. Does the laptop show another one?</a>'],
  ],
  // Each player's progress lives in their own browser, with two older copies beside it.
  'js/save.js': [
    ["if (window.LOCAL) { mode = 'file'; status.where = 'on this laptop'; return; }", 'navigator.storage?.persist?.().catch(() => { });'],
    ["  if (mode === 'file') { const r = await later(fetch('/save/' + i,", "  if (mode === 'browser') return ['-b', '-c'].map(k => { try { return localStorage.getItem(LK(i) + k); } catch { return null; } }).filter(Boolean);\n  if (mode === 'file') { const r = await later(fetch('/save/' + i,"],
    ['near = ls.set(s.slot, w);', "near = ls.set(s.slot, w); if (why === 'mission' || ring++ % 12 === 11) try { const k = LK(s.slot), b = localStorage.getItem(k + '-b'); if (b) localStorage.setItem(k + '-c', b); localStorage.setItem(k + '-b', JSON.stringify(w)); } catch { }"],
    ['localStorage.removeItem(LK(i));', "for (const k of ['', '-b', '-c']) localStorage.removeItem(LK(i) + k);"],
  ],
};

const manifest = {};
function put(url, body, forever) {
  const ext = path.extname(url), file = path.join(OUT, url);
  body = Buffer.from(body);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, body);
  const item = manifest['/' + url] = { type: TYPES[ext], tag: crypto.createHash('sha1').update(body).digest('hex').slice(0, 16), size: body.length, forever };
  if (SQUEEZE.has(ext)) { const gz = zlib.gzipSync(body, { level: 9 }); if (gz.length < body.length * 0.95) { fs.writeFileSync(file + '.gz', gz); item.gz = gz.length; } }
}
function swap(text, find, to, where) {
  if (text.split(find).length !== 2) throw new Error(`Build: expected exactly one place in ${where} with: ${find.slice(0, 70)}`);
  return text.replace(find, () => to);
}
function walk(dir, base = '') {
  return fs.readdirSync(path.join(dir, base), { withFileTypes: true }).filter(e => !e.name.startsWith('.')).flatMap(e => e.isDirectory() ? walk(dir, path.posix.join(base, e.name)) : [path.posix.join(base, e.name)]);
}

// ---- the game's files, under an address that changes whenever they do ----
const files = new Map();
for (const d of ['js', 'css', 'assets', 'vendor']) for (const f of walk(GAME, d)) {
  if (!TYPES[path.extname(f)]) continue;
  let body = fs.readFileSync(path.join(GAME, f));
  if (EDITS[f]) { let t = body.toString(); for (const [a, b] of EDITS[f]) t = swap(t, a, b, f); body = Buffer.from(t); }
  files.set(f, body);
}
for (const f of ['site.js', 'qrcode.js']) files.set(f, fs.readFileSync(path.join(WEB, f)));
const all = crypto.createHash('sha1');
for (const [f, b] of files) all.update(f).update(b);
const root = `g/${all.digest('hex').slice(0, 10)}`;
fs.rmSync(OUT, { recursive: true, force: true });
for (const [f, b] of files) put(`${root}/${f}`, b, true);

// Everything a page will import, so the browser can ask for it all at once.
function needs(start) {
  const seen = new Set(), go = f => {
    if (seen.has(f) || !files.has(f)) return;
    seen.add(f);
    for (const m of files.get(f).toString().matchAll(/(?:^|[;\n}])\s*(?:import|export)\b[^'"();]*?from\s*['"](\.[^'"]+)['"]|(?:^|[;\n}])\s*import\s*['"](\.[^'"]+)['"]/g)) go(path.posix.join(path.posix.dirname(f), m[1] || m[2]));
  };
  go(start);
  if (start === 'js/main.js') { go('vendor/three.module.min.js'); go('vendor/three.core.min.js'); }
  return [...seen];
}

const page = fs.readFileSync(path.join(GAME, 'index.html'), 'utf8');
for (const [name, start] of [['play', 'js/main.js'], ['phone', 'js/pad.js']]) {
  const pre = needs(start).map(f => `<link rel="modulepreload" href="${f}">`).join('\n');
  let p = swap(page, '<meta charset="utf-8">', `<meta charset="utf-8">\n<base href="/${root}/">\n<script>window.LOCAL = 1;</script>\n<script src="qrcode.js"></script>\n<script src="site.js" data-page="${name}"></script>`, 'index.html');
  p = swap(p, '</head>', `${pre}\n</head>`, 'index.html').replace(/<link rel="artifact-thumbnail"[^>]*>\n?/, '').replace(/<meta name="claude:search"[^>]*>\n?/, '');
  put(`${name}.html`, p);
}

// ---- the front page ----
put('index.html', fs.readFileSync(path.join(WEB, 'index.html'), 'utf8').replaceAll('{{game}}', `/${root}`));
put('credits.txt', fs.readFileSync(path.join(GAME, 'CREDITS.txt')));
put('fonts-licence.txt', fs.readFileSync(path.join(GAME, 'vendor/fonts/OFL.txt')));
for (const f of walk(path.join(WEB, 'art'))) put(`art/${f}`, fs.readFileSync(path.join(WEB, 'art', f)));
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest));
const mb = Object.entries(manifest).filter(([k]) => k.startsWith('/g/')).reduce((s, [, m]) => s + (m.gz || m.size), 0) / 1048576;
console.log(`Built. The whole game is ${mb.toFixed(1)} MB to download at most.`);
