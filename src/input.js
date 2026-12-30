// Two thumbs. Left: walk. Right: look. Anywhere on the moon: pull the string.
import { G, clamp } from './g.js';
export const In = { x: 0, y: 0, run: 0, jump: false, jumpT: 0, down: 0, up: 0, stick: null, any: 0 };
const ptr = new Map(); let base, knob;
export function init(cv, ui) {
  guard(); base = document.getElementById('stick'); knob = base.firstElementChild;
  cv.addEventListener('pointerdown', e => {
    In.any = G.t; const w = innerWidth, h = innerHeight; try { cv.setPointerCapture(e.pointerId); } catch (_) { } let k = 'look';
    if (G.mode === 'play') { const m = G.moonXY; if (m && G.S?.q?.string && Math.hypot(e.clientX - m[0], e.clientY - m[1]) < Math.max(46, m[2] * 1.2)) k = 'moon'; else if (e.clientX < w * .56 && e.clientY > h * .42 && ![...ptr.values()].some(p => p.k === 'walk')) k = 'walk'; }
    ptr.set(e.pointerId, { k, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), mv: 0 }); if (k === 'walk') { const x = clamp(e.clientX, 62, w * .6), y = clamp(e.clientY, h * .4, h - 62); ptr.get(e.pointerId).x0 = x; ptr.get(e.pointerId).y0 = y; base.style.transform = `translate(${x}px,${y}px)`; base.classList.add('on'); walk(ptr.get(e.pointerId), e.clientX, e.clientY); } if (k === 'moon') G.pulling = true; e.preventDefault();
  });
  const mv = e => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.mv += Math.abs(dx) + Math.abs(dy); p.x = e.clientX; p.y = e.clientY; if (p.k === 'walk') walk(p, p.x, p.y); else if (p.k === 'moon') G.pullBy && G.pullBy(dy); else if (G.onDrag) G.onDrag(dx, dy); };
  const up = e => { const p = ptr.get(e.pointerId); if (!p) return; ptr.delete(e.pointerId); if (p.k === 'walk') { In.x = In.y = 0; knob.style.transform = ''; base.classList.remove('on'); } if (p.k === 'moon') G.pulling = false; if (p.mv < 12 && performance.now() - p.t < 350 && G.onTap) G.onTap(p.x, p.y); };
  cv.addEventListener('pointermove', mv); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
}
function walk(p, x, y) { let dx = x - p.x0, dy = y - p.y0; const l = Math.hypot(dx, dy), R = 50; if (l > R) { dx *= R / l; dy *= R / l; } knob.style.transform = `translate(${dx}px,${dy}px)`; const q = clamp((l - 7) / (R - 7)); In.x = l ? dx / Math.min(l, R) * q : 0; In.y = l ? dy / Math.min(l, R) * q : 0; }
export const clear = () => { ptr.clear(); In.x = In.y = 0; In.jump = false; In.down = In.up = 0; G.pulling = false; if (base) { base.classList.remove('on'); knob.style.transform = ''; } };
// ---------- choices nobody has seen yet cannot be chosen ----------
// A tap counts only if the finger went DOWN on that same button (so the tap that opens a dialog can never answer it), and, for choices,
// only once they have been on show for a moment. Tapping away in the meantime starts the moment again, for up to 1.6 seconds.
const SHOWN = 380, HELD = 1600, born = new WeakMap(), CHOICE = '.opts button,.card button'; let press = null;
const hit = t => t?.closest?.('button,.say'), age = b => { let s = 0, f = 0; for (let e = b; e; e = e.parentElement) { const q = born.get(e); if (q && q.s > s) { s = q.s; f = q.f; } } return { s, f }; };
export function guard() {
  new MutationObserver(L => { for (const m of L) for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches(CHOICE) || n.querySelector(CHOICE))) { born.set(n, { s: 1e15, f: 1e15 }); requestAnimationFrame(() => requestAnimationFrame(t => born.set(n, { s: t, f: t }))); } }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('pointerdown', e => { const b = hit(e.target), t = e.timeStamp; let ok = true;
    for (const c of document.querySelectorAll('.opts')) { const a = age(c); if (a.s && a.s < 1e15 && t - a.s < SHOWN && t - a.f < HELD) born.set(c, { s: t, f: a.f }); }
    if (b?.matches(CHOICE)) { const a = age(b); ok = !a.s || t - a.s >= SHOWN || t - a.f >= HELD; } press = { b, ok }; }, true);
  document.addEventListener('click', e => { if (!e.isTrusted || !e.detail) return; const b = hit(e.target); if (b && (!press || press.b !== b || !press.ok)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); // scripts and keyboards may click freely
}
