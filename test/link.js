// node test/link.js [address]   Checks pages, pairing, and that laptops are kept apart.
const { WebSocket } = require('ws'), assert = require('assert');
const base = process.argv[2] || 'http://localhost:3000', wait = ms => new Promise(r => setTimeout(r, ms)), lag = 400;
async function dial(q, origin = base) {
  const s = new WebSocket(`${base.replace(/^http/, 'ws')}/ws?${q}`, { origin });
  s.got = [];
  s.on('message', d => s.got.push(JSON.parse(d)));
  await new Promise((ok, no) => { s.on('open', ok); s.on('error', no); });
  s.say = o => s.send(JSON.stringify(o));
  await wait(60);
  return s;
}
(async () => {
  for (const [p, want] of [['/', 200], ['/play', 200], ['/phone', 200], ['/credits.txt', 200], ['/save/0', 404], ['/link.json', 404], ['/server.js', 404], ['/manifest.json', 404], ['/game/server.js', 404]]) assert.equal((await fetch(base + p)).status, want, p);
  assert.match((await fetch(base + '/abcde', { redirect: 'manual' })).headers.get('location'), /\/phone\?room=ABCDE$/);
  const a = await dial('role=host&room=AAAAA&key=1'), b = await dial('role=host&room=BBBBB&key=2'), p = await dial('role=pad&room=AAAAA&page=X');
  p.say({ t: 1 }); await wait(lag); assert.deepEqual(a.got.at(-1).q, { t: 1 }); assert.equal(b.got.length, 0);
  a.say({ v: { ui: 1 } }); await wait(lag); assert.deepEqual(p.got.at(-1), { v: { ui: 1 } });
  const was = a.got.at(-1).id, p2 = await dial('role=pad&room=AAAAA&page=X'); await wait(lag); assert.deepEqual(a.got.at(-1), { gone: was });
  const thief = await dial('role=host&room=AAAAA&key=9'); await wait(lag); assert.deepEqual(thief.got, [{ taken: 1 }]);
  const again = await dial('role=host&room=AAAAA&key=1'); await wait(lag); assert.deepEqual(a.got.at(-1), { bye: 1 });
  again.say({ leaving: 1 }); await wait(lag); assert.equal(p2.got.at(-1).v, null);
  await assert.rejects(dial('role=pad&room=AAAAA', 'https://elsewhere.example'));
  await assert.rejects(dial('role=pad&room=no'));
  console.log('All link checks passed'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
