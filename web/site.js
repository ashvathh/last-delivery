// Runs before the game. Gives this laptop a pairing code and draws what the phone scans.
{
  const page = document.currentScript.dataset.page, A = 'ABCDEFGHJKLMNPQRSTUVWXYZ', rand = n => [...crypto.getRandomValues(new Uint8Array(n))].map(v => A[v % 24]).join('');
  const asked = new URLSearchParams(location.search).get('room') || '', visit = rand(12);
  // A phone can't run the game itself, and a controller needs a code. Both are explained on the front page.
  const small = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
  if (page === 'play' ? small : !/^[A-Z]{5}$/.test(asked)) location.replace('/');

  // Kept in this browser, so the same phone can join again another day without scanning.
  let mine = null;
  try { mine = JSON.parse(localStorage.getItem('last-delivery-link')); } catch (e) { /* private window */ }
  const renew = () => { mine = { room: rand(5), key: rand(20) }; try { localStorage.setItem('last-delivery-link', JSON.stringify(mine)); } catch (e) { /* fine */ } };
  if (page === 'play') { if (!mine || !/^[A-Z]{5}$/.test(mine.room) || !mine.key) renew(); }
  else try { localStorage.setItem('last-delivery-phone', asked); } catch (e) { /* fine */ }

  window.SITE = { ask: role => role === 'host' ? `room=${mine.room}&key=${mine.key}` : `room=${asked}&page=${visit}`, room: asked };
  if (page === 'play') {
    const url = `${location.origin}/${mine.room}`, q = qrcode(0, 'M');
    q.addData(url);
    q.make();
    Object.assign(window.SITE, { url, short: url.replace(/^https?:\/\//, ''), qr: q.createSvgTag({ cellSize: 6, margin: 12, scalable: true }) });
  }

  // Say goodbye when the page closes: hosts can take ten seconds to notice by themselves.
  const Real = window.WebSocket;
  let live = null;
  window.WebSocket = new Proxy(Real, { construct(T, args) {
    live = new Real(...args);
    if (page === 'play') live.addEventListener('message', e => { if (e.data === '{"taken":1}') { e.stopImmediatePropagation(); renew(); location.reload(); } });
    return live;
  } });
  addEventListener('pagehide', () => { if (live && live.readyState === 1) { live.send('{"leaving":1}'); live.close(); } });
}
