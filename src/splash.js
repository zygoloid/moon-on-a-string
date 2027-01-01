// The rules of a splash-off. No drawing here, so it can be played ten thousand times a second by the balance test.
// The sea is a number from 0 to 6. A creature is in sea shape when the sea is at or above its line.
// Your moves push the sea about. If the sea flips them before they act, their plan fizzles, in either direction. But whoever has just been
// stopped holds on tight for one turn and cannot be stopped again: half of all pairings could otherwise be looped for ever (test/rules.mjs).
import { SP, BEATS, WAVE, MYWAVE, BREATH } from './data.js';
export const TOP = 6, UPS = 3; // the sea's highest step; how many times one creature can get stronger
export function fighter(id, o = {}) { const beads = o.beads || 0, max = Math.round((o.puff ?? SP[id].hp ?? 30) + beads * 3 + (o.hearts || 0) * 2) /* 'puff' in here is what the player sees as health */; return { id, name: o.name || SP[id].name, sp: SP[id], max, puff: max - (o.tired || 0), pow: (o.pow ?? 1) * (1 + beads * .05), best: beads >= 5, guard: 0, up: 0, dazed: 0, wob: 0, steady: 0, out: false, ref: o.ref }; }
export const form = (f, tide) => tide >= f.sp.line ? 'sea' : 'land';
export const mult = (a, b) => BEATS[a] === b ? 1.5 : BEATS[b] === a ? .67 : 1;
export function start(me, foe, tide = 2, seed) { const s = { me, foe, a: Math.max(0, me.findIndex(f => !f.out)), b: 0, tide, turn: 1, over: null, log: [], swapped: false, rnd: seed != null ? rng(seed) : Math.random }; plan(s); return s; }
const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
export const cur = s => s.me[s.a], opp = s => s.foe[s.b];
export function damage(m, a, b, tide) { if (!m.pw) return 0; const A = a.sp[form(a, tide)], B = b.sp[form(b, tide)]; let d = m.pw * 1.2 * (a.best && m.k !== 'hit' ? 1.15 : 1) * a.pow * (1 + .15 * a.up) * mult(A.st, B.st); if (B.soft) d *= 1.3; if (a.dazed) d *= .5; if (b.wob) d *= 1.4; return Math.max(1, Math.round(d)); }
// the foe says what it is about to do
export function plan(s) {
  const f = opp(s), fo = form(f, s.tide), L = f.sp[fo].mv, me = cur(s); if (!L) return; const w = L.map(m => { let v = 1; const d = damage(m, f, me, s.tide); v += d * .12; if (m.h && !m.pw) v += f.puff < f.max * .5 ? 2.4 : -.8; if (m.u) v += f.up < 2 ? .5 : -.4; if (m.g) v += me.puff > f.puff ? .5 : 0; if (m.t) { const nt = clampT(s.tide + m.t); if (form(me, nt) !== form(me, s.tide)) v += .7; if (nt === s.tide) v -= .6; } if (s.last === m.n) v *= .55; return Math.max(.1, v); });
  if (f.sp.boss) { /* a breath, then the wave. Never two breaths in a row, and one straight away when she gets serious */ const br = L.indexOf(BREATH); if (f.ch) { f.ch = 0; s.plan = { m: WAVE, form: fo, steady: f.steady }; s.last = WAVE.n; return; } w[br] = s.last === WAVE.n || s.turn < 2 ? 0 : f.cross ? 99 : 1.8; f.cross = 0; }
  let r = s.rnd() * w.reduce((a, b) => a + b, 0), i = 0; while (r > w[i] && i < w.length - 1) r -= w[i++]; s.plan = { m: L[i], form: fo, steady: f.steady }; s.last = L[i].n;
}
export const clampT = t => Math.max(0, Math.min(TOP, t));
function act(s, ev, a, b, m, who) {
  const other = who === 'me' ? 'foe' : 'me', d = damage(m, a, b, s.tide), mu = mult(a.sp[form(a, s.tide)].st, b.sp[form(b, s.tide)].st);
  ev.push({ e: 'move', who, m, name: m.n }); if (d) { const g = Math.min(b.guard, d), real = d - g; b.guard -= g; b.puff = Math.max(0, b.puff - real); ev.push({ e: 'hit', who: other, d: real, g, mu, wob: b.wob }); } a.dazed = 0; if (d) b.wob = 0;
  if (m.k === 'wave') a.ch = 0; if (m.c) { a.ch = 1; ev.push({ e: 'breath', who }); } if (m.g) { a.guard = Math.min(18, a.guard + Math.round(m.g * a.pow)); ev.push({ e: 'guard', who }); } if (m.h) { const h = Math.min(a.max - a.puff, Math.round(m.h * a.pow)); a.puff += h; if (h) ev.push({ e: 'heal', who, h }); } if (m.u && a.up < UPS) { a.up++; ev.push({ e: 'up', who, n: a.up }); } if (m.d) { b.dazed = 1; ev.push({ e: 'daze', who: other }); } if (m.x) { a.wob = 1; ev.push({ e: 'wobble', who }); }
  if (m.t) { const t0 = s.tide, fa = form(cur(s), t0), fb = form(opp(s), t0); s.tide = clampT(t0 + m.t); ev.push({ e: 'tide', from: t0, to: s.tide }); if (form(cur(s), s.tide) !== fa) ev.push({ e: 'flip', who: 'me', to: form(cur(s), s.tide) }); if (form(opp(s), s.tide) !== fb) ev.push({ e: 'flip', who: 'foe', to: form(opp(s), s.tide) }); }
}
const dead = (s, ev) => {
  { const f = opp(s); if (f.sp.boss && !f.half && f.puff > 0 && f.puff <= f.max * .5) { f.half = f.cross = 1; f.up = Math.min(UPS, f.up + 1); ev.push({ e: 'serious', who: 'foe', n: f.up }); } }
  if (opp(s).puff <= 0 && !opp(s).out) { opp(s).out = true; ev.push({ e: 'out', who: 'foe', i: s.b }); const n = s.foe.findIndex(f => !f.out); if (n < 0) { s.over = 'win'; ev.push({ e: 'win' }); return true; } s.b = n; ev.push({ e: 'in', who: 'foe', i: n }); s.fresh = true; }
  if (cur(s).puff <= 0 && !cur(s).out) { cur(s).out = true; ev.push({ e: 'out', who: 'me', i: s.a }); const n = s.me.findIndex(f => !f.out); if (n < 0) { s.over = 'lose'; ev.push({ e: 'lose' }); return true; } s.a = n; ev.push({ e: 'in', who: 'me', i: n }); }
  return false;
};
export const moves = s => { const f = cur(s), L = f.sp[form(f, s.tide)].mv; return f.ch ? L.map(m => m.c ? MYWAVE : m) : L; };
export function swap(s, i) { if (s.swapped || i === s.a || s.me[i].out || s.over) return null; cur(s).ch = 0; s.a = i; s.swapped = true; return [{ e: 'in', who: 'me', i }]; }
export function play(s, k) { // k: 0 or 1
  const ev = [], me = cur(s); s.fresh = false; act(s, ev, me, opp(s), moves(s)[k], 'me'); if (dead(s, ev)) return ev;
  const f = opp(s);
  if (!s.fresh) {
    const flipped = form(f, s.tide) !== s.plan.form; if (flipped && !s.plan.steady) { ev.push({ e: 'fizzle', who: 'foe', name: s.plan.m.n }); f.steady = 1; f.wob = 1; f.dazed = 0; }
    else { if (flipped) ev.push({ e: 'held', who: 'foe', name: s.plan.m.n }); f.steady = 0; act(s, ev, f, cur(s), s.plan.m, 'foe'); if (dead(s, ev)) return ev; }
  }
  s.turn++; s.swapped = false; plan(s); ev.push({ e: 'plan' }); if (s.turn > (opp(s).sp.boss ? 120 : 60)) { s.over = 'win'; ev.push({ e: 'win' }); } return ev;
}
// ---------- robots, for the balance test and for hints ----------
export function clone(s) { const f = x => ({ ...x }); return { ...s, me: s.me.map(f), foe: s.foe.map(f), rnd: s.rnd }; }
export function score(s) { const v = L => L.reduce((a, f) => a + (f.out ? 0 : .25 + f.puff / f.max + f.guard * .012 + f.up * .06 + (f.ch ? .12 : 0)), 0); return v(s.me) - v(s.foe) * 1.05 - (cur(s).wob ? .08 : 0) + (opp(s).wob ? .1 : 0) + (opp(s).dazed ? .07 : 0); }
export function best(s, swaps = true) { let b = null, bv = -99; const opts = [-1]; if (swaps && !s.swapped) s.me.forEach((f, i) => { if (!f.out && i !== s.a) opts.push(i); }); for (const w of opts) for (let k = 0; k < 3; k++) { const c = clone(s); c.rnd = () => .5; if (w >= 0) swap(c, w); if (!moves(c)[k]) break; play(c, k); const v = score(c) - (w >= 0 ? .03 : 0); if (v > bv) { bv = v; b = [w, k]; } } return b; }
