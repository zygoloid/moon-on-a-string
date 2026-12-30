// Everything shared: the save, the player, small helpers.
import { T } from './gfx.js';
export const G = { mode: 'title', S: null, me: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, v: 0, on: true, swim: false, glide: false, ride: null, dive: false, still: 0 }, cam: { yaw: 0, pitch: .16, dist: 7.6, tx: 0, ty: 0, tz: 0, free: 0 }, tide: 0, want: 0, rush: 0, t: 0, dt: 0, q: 2, acts: [], plats: [], blocks: [], floats: [], tick: [] };
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const rnd = (a = 1, b) => b == null ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], angd = (a, b) => { let d = (b - a) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; return d; };
export const v3 = (x, y, z) => new T.Vector3(x, y, z), dist2 = (a, b, c, d) => Math.hypot(a - c, b - d);
export const wait = ms => new Promise(r => setTimeout(r, G.fast ? Math.min(ms, 20) : ms));
export const buzz = p => { try { navigator.vibrate && G.S?.opt?.buzz !== 0 && navigator.vibrate(p); } catch (e) { } };
// tweened value: await tween(ms, f)
export const tween = (ms, f) => new Promise(r => { let t = 0; const d = G.fast ? Math.min(ms, 60) / 1000 : ms / 1000; const k = dt => { t += dt; const q = Math.min(1, t / d); f(q); if (q >= 1) { G.tick.splice(G.tick.indexOf(k), 1); r(); } }; G.tick.push(k); });

// "an eagle", "a unicorn": the right little word in front of a name
export const a_ = w => (/^(?!uni|eu|one)[aeiou]/i.test(w) ? 'an ' : 'a ') + w, A1 = w => { const t = a_(w); return 'A' + t.slice(1); };
