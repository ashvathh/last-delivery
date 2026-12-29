// Saving, with belt and braces.
//   At home (server.js): a file in "Last Delivery saves" in your home folder, outside the game's own folder, with the last versions kept beside it.
//   Online: your own private store in the page's database, with older copies.
//   Always: a second copy in this browser. Loading takes whichever is newest and whole.
import { G, emit } from './state.js';
export const SLOTS = 3, VER = 1; const LK = i => 'last-delivery-slot-' + i;
let db = null, uid = null, mode = 'browser', busy = null, queued = false; export const status = { ok: true, at: 0, where: '', err: '' };
const sum = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const wrapS = s => { const d = JSON.stringify(s); return { v: VER, rev: s.rev, at: s.at, sum: sum(d), d }; }, open_ = w => { try { if (typeof w === 'string') w = JSON.parse(w); if (!w || !w.d || sum(w.d) !== w.sum) return null; const s = JSON.parse(w.d); return s && s.rev ? s : null; } catch { return null; } };
const later = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('slow')), ms))]);
export async function initSaves() {
  if (window.LOCAL) { mode = 'file'; status.where = 'on this laptop'; return; }
  if (window.claude?.use) try { const [d, u] = await later(Promise.all([window.claude.use('db'), window.claude.use('user')]), 9000); if (d && u) { uid = await later(u.id(), 6000); db = d; mode = 'cloud'; status.where = 'in your Claude account'; return; } } catch { }
  status.where = 'in this browser';
}
const ls = { get(i) { try { return localStorage.getItem(LK(i)); } catch { return null; } }, set(i, w) { try { localStorage.setItem(LK(i), JSON.stringify(w)); return true; } catch { return false; } }, del(i) { try { const o = localStorage.getItem(LK(i)); if (o) localStorage.setItem(LK(i) + '-erased', o); localStorage.removeItem(LK(i)); } catch { } } };
const doc = (i, k = '') => db.doc(`data/users/${uid}/slot${i}${k}`);
async function readFar(i) {
  if (mode === 'file') { const r = await later(fetch('/save/' + i, { cache: 'no-store' }), 6000); if (!r.ok) return []; return (await r.json()).copies || []; }
  if (mode === 'cloud') { const out = []; for (const k of ['', '-b', '-c']) { try { const s = await later(doc(i, k).get(), 7000); if (s.exists) out.push(s.data()); else if (!k && s.metadata?.fromCache) status.unsure = true; } catch { if (!k) status.unsure = true; } } return out; } return [];
}
export async function loadSlot(i) { let far = []; try { far = await readFar(i); } catch (e) { status.unsure = true; } const all = [...far, ls.get(i)].map(open_).filter(Boolean); all.sort((a, b) => b.rev - a.rev || b.at - a.at); return all[0] ? migrate(all[0]) : null; }
export const loadAll = () => { status.unsure = false; return Promise.all([0, 1, 2].map(loadSlot)); };
// The first write to a slot looks at what is there. A different game, or a further one, is copied aside first, never written over.
const seen = {}; async function guard(s) { if (seen[s.slot] === s.born) return; const o = await later(doc(s.slot).get(), 8000), w = o.exists ? open_(o.data()) : null; if (w && (w.born !== s.born || w.rev > s.rev)) await later(doc(s.slot, '-earlier-' + w.born + '-' + w.rev).set(o.data()), 9000); seen[s.slot] = s.born; }
const fill = (s, d) => { for (const k in d) if (s[k] === undefined || typeof s[k] === 'number' && !isFinite(s[k]) || s[k] === null && typeof d[k] === 'number') s[k] = d[k]; else if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && s[k] && typeof s[k] === 'object') fill(s[k], d[k]); return s; };
function migrate(s) { fill(s, fresh(s.slot || 0)); s.v = VER; return s; } // later chapters add to this: a save is only ever carried forward, never thrown away
let ring = 0;
export async function save(why = '') {
  const s = G.s; if (!s || G.noSave) return; if (busy) { queued = true; return busy; } s.rev++; s.at = Date.now(); const w = wrapS(s), near = ls.set(s.slot, w);
  busy = (async () => { let ok = near; try {
    if (mode === 'file') { const r = await later(fetch('/save/' + s.slot, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...w, why }) }), 8000); if (!r.ok) throw new Error('save ' + r.status); ok = true; }
    else if (mode === 'cloud') { await guard(s); await later(doc(s.slot).set(w), 9000); ok = true; if (why === 'mission' || ring++ % 12 === 11) await later(doc(s.slot, ring % 2 ? '-b' : '-c').set(w), 9000).catch(() => { }); } status.err = ''; } catch (e) { status.err = near ? 'near' : 'lost'; } status.ok = ok; status.at = Date.now(); emit('saved', why, ok, status.err); })(); await busy; busy = null; if (queued) { queued = false; return save(why); }
}
export function saveNow() { const s = G.s; if (!s || G.noSave) return; s.rev++; s.at = Date.now(); const w = wrapS(s); ls.set(s.slot, w); if (mode === 'file') try { navigator.sendBeacon('/save/' + s.slot, JSON.stringify({ ...w, why: 'close' })); } catch { } else if (mode === 'cloud' && seen[s.slot] === s.born) doc(s.slot).set(w).catch(() => { }); }
export async function eraseSlot(i) { ls.del(i); if (mode === 'file') await fetch('/save/' + i + '/erase', { method: 'POST' }).catch(() => { }); else if (mode === 'cloud') try { const o = await doc(i).get(); if (o.exists) await doc(i, '-erased').set({ ...o.data() }); for (const k of ['', '-b', '-c']) await doc(i, k).delete().catch(() => { }); } catch { } }
// A save as text, to carry between the Wi-Fi game and the online one
export const toCode = s => btoa(unescape(encodeURIComponent(JSON.stringify(wrapS(s))))), fromCode = t => { try { return open_(decodeURIComponent(escape(atob(t.trim())))); } catch { return null; } };
export function fresh(slot) { return { v: VER, rev: 1, at: Date.now(), slot, born: Date.now(), play: 0, money: 120, rep: 0, ch: 1, done: {}, mission: null, flags: {}, got: {}, best: {}, up: {}, outfit: {}, msgs: [], day: 1, hour: 21.6, pos: null, bike: { color: '#f7a516' }, own: ['toofan'], stats: { km: 0, jobs: 0, jumps: 0, stars: 0, drops: 0, fares: 0, races: 0, chai: 0, days: 0, long: 0 }, tips: {} }; }
