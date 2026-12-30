// Saves on this phone first. If the page can keep things in the person's account, there too, so another phone can carry on.
const K = 'moonstring-1'; let mem = null, doc = null, answered = false, theirs = null, lastPut = 0, timer = null, state = 'local';
const late = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms))]);
export const get = () => { try { return JSON.parse(localStorage.getItem(K)); } catch (e) { return mem; } };
export function put(S) { const s = JSON.stringify(S); mem = JSON.parse(s); try { localStorage.setItem(K, s); if (state === 'none') state = 'local'; } catch (e) { if (state === 'local') state = 'none'; } later(); }
// clears this phone, and the account too once we know what is in it. Waits, so that a reload cannot cut it short
export const wipe = async () => { mem = null; clearTimeout(timer); timer = null; try { localStorage.removeItem(K); } catch (e) { } if (doc && answered) { try { await late(doc.set({ save: '', at: Date.now() }), 4000); } catch (e) { } } };
export const newer = () => theirs;
export const settle = () => { theirs = null; answered = !!doc; later(); }; // the player has chosen which game to keep
export const note = () => state === 'cloud' ? 'Your game saves by itself, here and in your account.' : state === 'none' ? 'This browser will not let the game save. Keep this page open!' : 'Your game saves by itself, on this phone.';
export function flush() { if (timer) { clearTimeout(timer); timer = null; send(); } }
async function send() { const S = get() || mem; if (!S || !doc || !answered) return; lastPut = Date.now(); try { await late(doc.set({ save: JSON.stringify(S), at: S.t || Date.now() }), 15000); state = 'cloud'; } catch (e) { } }
function later() { if (!doc || !answered || timer) return; timer = setTimeout(() => { timer = null; send(); }, Math.max(1500, 45000 - (Date.now() - lastPut))); }
// Looks in the account once. Until a real answer comes, nothing is ever written there. found() is told if it holds a later game than this phone.
export async function cloud(found) {
  try {
    const C = window.claude; if (!C || !C.use) return; const [db, user] = await Promise.all([C.use('db'), C.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
    const d = db.doc('data/users/' + id + '/save'), snap = await late(d.get(), 15000); if (snap.metadata && snap.metadata.fromCache) return;
    const v = snap.exists ? snap.data() : null; let s = null; try { s = v && v.save ? JSON.parse(v.save) : null; } catch (e) { return; } doc = d; state = 'cloud'; const mine = get();
    if (s && s.q && s.q.step > 0 && Array.isArray(s.friends) && (!mine || (s.t || 0) > (mine.t || 0) + 5000)) { theirs = s; found(s); } else { answered = true; later(); }
  } catch (e) { doc = null; }
}
