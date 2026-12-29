// The same page is the game on a laptop and the controller on a phone.
const phone = location.pathname.endsWith('/phone') || /[?#]phone/.test(location.href) || (!window.LOCAL && matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600);
if (phone) { document.body.className = 'phone'; import('./pad.js'); } else import('./main.js').catch(e => { console.error(e); const m = document.getElementById('bootmsg'); if (m) m.textContent = 'Could not start: ' + e.message; });
