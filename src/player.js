// The kid: walking, swimming, floating up with the tide, gliding, riding. And the camera that follows.
import { T, U } from './gfx.js'; import { G, clamp, lerp, ease, angd, dist2, v3, buzz, rnd } from './g.js'; import { In } from './input.js'; import { height, normal, slope } from './terrain.js'; import { solids, cellAt } from './flora.js'; import * as A from './audio.js'; import { HALF } from './land.js'; import { Creature } from './creature.js'; import { SP } from './data.js'; import { make } from './props.js'; import { puff } from './fx.js';
const me = G.me; let kid, kite, wasSwim = false, stepT = 0, airT = 0; const n = v3(), look = v3(), ct = v3(), cp = v3();
export const kidId = l => `kid:${l.coat}:${l.skin}:${l.hair}:${l.hairc}`;
export function dress() { const l = G.S.look, id = kidId(l); if (kid && kid.id === id) return kid; if (kid) kid.dispose(); kid = G.kid = new Creature(id, {}, .9); kid.body(); G.scene.add(kid.group); if (!kite) { kite = G.kite = make('kite'); kite.visible = false; bar = make('trapeze'); bar.visible = false; G.scene.add(kite, bar); } G.onDress && G.onDress(); return kid; }
// highest thing you could be standing on
export function floorAt(x, z, y, out) {
  let h = height(x, z); if (out) out.p = null; for (const p of G.plats) { const dx = x - p.x, dz = z - p.z; if (Math.abs(dx) > p.R || Math.abs(dz) > p.R) continue; const c = Math.cos(p.rot), s = Math.sin(p.rot), a = dx * c - dz * s, b = dx * s + dz * c; if (p.round ? Math.hypot(a, b) < p.rx : Math.abs(a) < p.rx && Math.abs(b) < p.rz) { const t = p.top + (p.sl || 0) * b; if (t > h && y > t - .75) { h = t; if (out) out.p = p; } } } return h;
}
function push(r, y) { // out of trees, rocks and walls
  cellAt(me.x, me.z); const cx = Math.floor(me.x / 8), cz = Math.floor(me.z / 8); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const L = solids.get((cx + i) + ',' + (cz + j)); if (L) for (const s of L) { const dx = me.x - s[0], dz = me.z - s[1], d = Math.hypot(dx, dz), R = s[2] + r; if (d < R && y < s[3] && d > .001) { me.x = s[0] + dx / d * R; me.z = s[1] + dz / d * R; } } }
  for (const b of G.blocks) { if (b.on && !b.on()) continue; const by = b.y ? b.y() : null; if (by != null && (y > by[1] || y + 1 < by[0])) continue; if (b.r) { const dx = me.x - b.x, dz = me.z - b.z, d = Math.hypot(dx, dz), R = b.r + r; if (d < R && d > .001) { me.x = b.x + dx / d * R; me.z = b.z + dz / d * R; } } else { const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = me.x - b.x, dz = me.z - b.z, a = dx * c - dz * s, q = dx * s + dz * c, X = b.rx + r, Z = b.rz + r; if (Math.abs(a) < X && Math.abs(q) < Z) { let na = a, nq = q; if (X - Math.abs(a) < Z - Math.abs(q)) na = Math.sign(a || 1) * X; else nq = Math.sign(q || 1) * Z; me.x = b.x + na * c + nq * s; me.z = b.z - na * s + nq * c; } } }
}
const hL = new T.Vector3(), hR = new T.Vector3(), smooth = t => t * t * (3 - 2 * t); let spin = 0, kiteOpen = 0, bar;
const st = {}; let plat = null, platY = 0, platX = 0, platZ = 0;
// ---------- "look at that!" ----------
// G.attend(where) turns her and the camera to face something the game is pointing out, then hands straight back. where: {x,z} or a function giving one (or null once it is gone).
// It waits for a good moment (feet down or gliding, not pulling the moon, throwing or looking around) and gives way at once if the player does anything new.
// soft: never stop her walking for it. weak: do not push aside something already waiting. pitch: camera tilt, lower looks up. wait: seconds it stays worth showing.
let att = null, held = null; // held: while a thumb stays put through the turn, 'forwards' keeps meaning what it meant before, so she carries on the way she was going
G.attend = (w, o = {}) => { if (o.weak && att) return; att = { f: typeof w === 'function' ? w : () => w, left: o.wait ?? 6, soft: o.soft, pitch: o.pitch, live: false, t: 0, ok: 0 }; };
const sameStick = h => Math.hypot(In.x, In.y) > .05 && Math.abs(angd(h.a, Math.atan2(In.x, In.y))) < .4;
function attention(dt, can) {
  me.att = false; const c = G.cam, push = Math.hypot(In.x, In.y) > .05 || In.tx || In.ty; if (held && (!sameStick(held) || !att?.live && Math.abs(angd(c.yaw, held.yaw)) < .06)) held = null; if (!att || !can || me.drive) { if (att?.live) att = null; return null; }
  const p = att.f(); if (!p || dist2(p.x, p.z, me.x, me.z) < 1) { att = null; return null; } const want = Math.atan2(p.x - me.x, p.z - me.z), d = angd(c.yaw, want), hands = G.pulling || G.aim || In.jump && !me.glide;
  if (!att.live) { att.left -= dt; if (att.left < 0) { att = null; return null; } if (hands || G.shot || c.free > 0 || !(me.on || me.swim || me.glide)) return null; if (me.v > .5 && Math.abs(d) < .45) { att = null; return null; } if (att.soft && (me.v > .5 || push)) return null; att.live = true; att.push = push; if (Math.hypot(In.x, In.y) > .05) held ||= { yaw: c.yaw, a: Math.atan2(In.x, In.y) }; }
  att.t += dt; if (hands || c.free > 0 || att.t > 3.2 || (push && (!att.push || !held))) { att = null; return null; } // she has something better to do
  me.att = true; c.yaw += clamp(d * (1 - Math.exp(-dt * 4.5)), -2.7 * dt, 2.7 * dt) * Math.min(1, att.t * 4); c.pitch = ease(c.pitch, att.pitch ?? .13, 3, dt); if (Math.abs(d) < .06) att.ok += dt; if (att.ok > .75) { att = null; if (held) c.free = .5; } return want;
}
export function update(dt) {
  if (!kid) return; const S = G.S, rd = me.ride, sea = G.tide; let mx = In.x, mz = In.y; const m = Math.hypot(mx, mz), can = G.mode === 'play' && !G.busy; const see = attention(dt, can), stop = !can || me.drive || see !== null && !me.glide; if (stop) mx = mz = 0; const mag = stop ? 0 : m;
  const cy = held ? held.yaw : G.cam.yaw, wx = mx * Math.cos(cy) * -1 + mz * -Math.sin(cy), wz = mx * Math.sin(cy) + mz * -Math.cos(cy); const wl = Math.hypot(wx, wz);
  const inSea = me.swim, base = rd ? (inSea ? 11.5 : 12.5) * (rd.rideK || 1) : inSea ? 3.9 : me.glide ? 8.2 : 6.2; const top = base * (mag < .5 ? mag * .75 : lerp(.375, 1, (mag - .5) * 2)); let gvx = 0, gvz = 0; if (wl > .01) { gvx = wx / wl * top; gvz = wz / wl * top; }
  let face = see !== null && !me.glide ? see : null; if (face === null && can && !me.drive && wl < .01 && (In.tx || In.ty)) { face = Math.atan2(-In.tx * Math.cos(cy) - In.ty * Math.sin(cy), In.tx * Math.sin(cy) - In.ty * Math.cos(cy)); } // a tiny push: look that way, go nowhere
  const ac = me.on || inSea ? (rd ? 3.2 : 9) : me.glide ? 1.8 : 3; if (me.glide && wl < .1) { gvx = Math.sin(me.yaw) * 5; gvz = Math.cos(me.yaw) * 5; } me.vx = ease(me.vx, gvx, ac, dt); me.vz = ease(me.vz, gvz, ac, dt); let v = me.v = Math.hypot(me.vx, me.vz); spin = 0; if (v > .25 || face !== null) { const want = face ?? Math.atan2(me.vx, me.vz), y0 = me.yaw, d = angd(me.yaw, want); me.turn = clamp(d / Math.max(dt, .001) * .2, -3, 3); me.yaw += d * (1 - Math.exp(-dt * (rd ? 6 : 12))); if (face !== null) { me.turn = 0; spin = Math.abs(me.yaw - y0) / Math.max(dt, .001); } } else me.turn = 0;
  // riding on something that moves
  const hx = me.x, hz = me.z; if (plat && me.on) { me.x += plat.x - platX; me.z += plat.z - platZ; }
  me.x += me.vx * dt; me.z += me.vz * dt; push(rd ? .5 : .28, me.y); const lim = HALF - 40; me.x = clamp(me.x, -lim, lim); me.z = clamp(me.z, -lim, lim);
  let f = floorAt(me.x, me.z, me.y + (me.on ? .5 : .1), st); // too steep to walk?
  if (!me.swim && f - me.y > .02 && !st.p) { normal(me.x, me.z, n, .8); if (n.y < .66 && (me.on || me.vy < 2)) { const g = 1 - n.y; const back = me.vx * n.x + me.vz * n.z; if (back < 0 || !me.on) { me.x = hx + n.x * dt * 2.5; me.z = hz + n.z * dt * 2.5; f = floorAt(me.x, me.z, me.y + .5, st); } } }
  const th = height(me.x, me.z), draft = rd ? .75 : .82, depth = sea - f; // the sea lifts you
  const wantSwim = rd ? depth > Math.min(1.1, rd.def.h * .7) : depth > .95; const surf = sea - draft;
  if (wantSwim && me.y < surf + .25) {
    if (!me.swim) { me.swim = true; me.glide = false; A.S.splash(Math.min(1.4, .5 + Math.abs(me.vy) * .06)); puff('splash', me.x, sea, me.z, 14); } me.on = false; plat = null;
    if (rd) { const dv = (In.jump ? 1 : 0) - (In.down ? 1 : 0); me.vy = ease(me.vy, dv * 6.5 + (dv === 0 && me.y > surf - .6 ? (surf - me.y) * 3 : 0), 4, dt); me.y += me.vy * dt; const lo = f + .8; if (me.y < lo) { me.y = lo; me.vy = Math.max(0, me.vy); } if (me.y > surf) { me.y = ease(me.y, surf, 9, dt); me.vy = Math.min(me.vy, 0); } me.dive = me.y < surf - .7; }
    else { me.dive = false; const up = G.rate > 0 ? G.rate : 0; me.vy = ease(me.vy, (surf + Math.sin(G.t * 1.6) * .05 - me.y) * 5, 8, dt); me.y += me.vy * dt; if (me.y > surf + .06 && G.rate < 0) me.y = Math.max(surf, me.y + G.rate * dt); if (me.y < surf - 1.2) me.y = Math.min(surf, me.y + 7 * dt); if (me.y < f) me.y = f; }
    if (v > .6 && !rd) { const u = floorAt(me.x, me.z, me.y + .62, st); if (st.p && u > me.y) { me.y = u; me.vy = 0; me.swim = false; me.on = true; kid.bump(-1.5); } } if (In.jumpT > 0 && !rd) { In.jumpT = 0; me.vy = 5.4; me.y += .1; me.swim = false; me.on = false; A.S.splash(.5); }
  } else {
    if (me.swim) { me.swim = false; me.dive = false; } In.jumpT -= dt; airT = me.on ? 0 : airT + dt;
    if (In.jumpT > 0 && (me.on || airT < .13) && can) { In.jumpT = 0; me.vy = rd ? 7.4 : 6.3; me.on = false; airT = 1; plat = null; A.S.jump(); }
    if (me.on) { if (f < me.y - .55 && !(st.p && st.p === plat)) { me.on = false; me.vy = 0; } else { me.y = me.y < f ? Math.min(f, me.y + Math.max(9, v * 1.5) * dt + (st.p ? 1 : 0)) : ease(me.y, f, 22, dt); if (st.p) me.y = f; me.vy = 0; } }
    if (!me.on) { const hold = In.jump && !rd && me.vy < 1.2 && airT > .12 && S.q.kite; if (hold && !me.glide && me.y - Math.max(f, sea) > 1.1) { me.glide = true; A.S.wind(); } if (me.glide && !In.jump && G.busy !== 'swing') me.glide = false; if (me.glide) { let lift = G.updraft ? G.updraft(me.x, me.y, me.z) : 0; me.vy = ease(me.vy, lift || -1.5, lift ? 3 : 5, dt); } else me.vy -= (rd ? 17 : 16) * dt; me.vy = Math.max(me.vy, -22); me.y += me.vy * dt; if (me.y <= f) { me.y = f; if (me.vy < -5) { A.S.land(); puff('dust', me.x, f, me.z, 6); kid.bump(-2.4); rd && rd.bump(-2); } me.vy = 0; me.on = true; me.glide = false; G.boost = 0; } }
  }
  plat = me.plat = me.on ? st.p : null; if (plat) { platX = plat.x; platZ = plat.z; } me.f = f; if (me.y < th) me.y = th;
  me.still = v < .15 && !G.pulling && (me.on || me.swim) ? me.still + dt : 0; me.shallow = !me.swim && sea > me.y + .06;
  if ((me.on || me.swim) && v > 1) { stepT -= dt * v; if (stepT < 0) { stepT = rd ? 2.6 : me.swim ? 2.4 : 1.7; A.S.step(me.shallow || me.swim); if (me.shallow || me.swim) puff('drop', me.x, sea, me.z, rd ? 6 : 3); else if (rd || v > 5) puff('dust', me.x, me.y, me.z, 1); } } if (G.S) G.S.walked = (G.S.walked || 0) + v * dt;
  // body
  const k = kid, seat = rd ? rd.seat() : 0; k.group.position.set(me.x, me.y + seat, me.z); if (rd) { const back = rd.back(); k.group.position.x += Math.sin(me.yaw) * back; k.group.position.z += Math.cos(me.yaw) * back; } k.group.rotation.set(0, me.yaw, 0); me.spin = spin; k.update(dt, { v: rd ? 0 : Math.max(v, Math.min(spin * .4, 1.3)), turn: me.turn, swim: me.swim && !rd, glide: me.glide, ride: !!rd, air: !me.on && !me.swim, pull: G.pulling, aim: G.aim, look: G.lookAt || null });
  if (!G.kiteShow) { // the glider opens in her hands and folds away when she lets go. (visible must be a real true or false: three.js draws 'undefined')
    kiteOpen = clamp(kiteOpen + dt * (me.glide ? 7 : -9), 0, 1); kite.visible = bar.visible = kiteOpen > 0; if (kite.visible) { const b = kid.body().b; hL.set(.145, -.111, .03); hR.set(-.145, -.111, .03); b.armL2.updateWorldMatrix(true, false); b.armR2.updateWorldMatrix(true, false); b.armL2.localToWorld(hL); b.armR2.localToWorld(hR); const s = 1.45 * smooth(kiteOpen); kite.scale.setScalar(s); kite.rotation.set(1.3, me.yaw, -me.turn * .12 + Math.sin(G.t * 3) * .05, 'YXZ'); kite.position.copy(hL).add(hR).multiplyScalar(.5); bar.position.copy(kite.position); bar.rotation.y = me.yaw; bar.scale.setScalar(s / 1.45); kite.position.y += .44 * s / 1.45; kite.position.sub(hL.set(0, .2 * s, 0).applyEuler(kite.rotation)); }
  } else { kite.visible = true; bar.visible = false; kiteOpen = 0; }
  U.uMe.value.set(me.x, me.y, me.z);
}
export function camera(dt, cam) {
  const c = G.cam; if (G.shot) { G.shot(dt, cam); return; } const v = me.v; c.free = Math.max(0, c.free - dt);
  if (me.drive && c.free <= 0) { const w = G.whaleV?.() || 0; c.yaw += angd(c.yaw, me.yaw) * (1 - Math.exp(-dt * .75 * Math.min(1, w / 5))); c.pitch = ease(c.pitch, .3, .8, dt); } else if (v > .8 && c.free <= 0 && !me.att) { const d = angd(c.yaw, me.yaw), k = me.ride ? 1.5 : me.glide ? 1.6 : .95; if (Math.abs(d) < 2.5) c.yaw += d * (1 - Math.exp(-dt * k * Math.min(1, v / 5))); c.pitch = ease(c.pitch, me.dive ? .1 : me.glide ? .34 : .15, .8, dt); }
  const wantD = (me.drive ? 14 : me.ride ? 8.8 : me.glide ? 9.5 : 7.2) * (c.zoom || 1), up = (me.ride ? 2.1 : me.swim ? 1.35 : 1.55); c.dist = ease(c.dist, wantD, 3, dt); const kk = c.snap ? 1 : 1 - Math.exp(-dt * 14), ky = c.snap ? 1 : 1 - Math.exp(-dt * (me.on ? 8 : 11)); c.snap = false; c.tx += (me.x - c.tx) * kk; c.ty += (me.y + up - c.ty) * ky; c.tz += (me.z - c.tz) * kk;
  let D = c.dist; const sy = Math.sin(c.yaw), cyy = Math.cos(c.yaw); let P = c.pitch; for (let i = 0; i < 6; i++) { cp.set(c.tx - sy * Math.cos(P) * D, c.ty + Math.sin(P) * D, c.tz - cyy * Math.cos(P) * D); const h = height(cp.x, cp.z) + .55; if (cp.y >= h) break; if (P < .7) P += .09; else D *= .84; } cp.y = Math.max(cp.y, height(cp.x, cp.z) + .5);
  if (!me.dive && !me.glide) { const f0 = me.y + .25; let up2 = cp.y; for (const t of [.2, .35, .5, .65, .8]) { const h = height(lerp(me.x, cp.x, t), lerp(me.z, cp.z, t)) + .12; up2 = Math.max(up2, f0 + (h - f0) / t); } cp.y = Math.min(up2, cp.y + 6); } // see over any bump between us
  const s = G.tide; if (me.dive || (me.swim && me.ride && me.y < s - 1.4)) cp.y = Math.min(cp.y, s - .35); else cp.y = Math.max(cp.y, s + .5); c.ay = c.ay == null || Math.abs(c.ay - cp.y) > 9 ? cp.y : ease(c.ay, cp.y, 12, dt); cam.position.set(cp.x, c.ay, cp.z); if (!me.dive && c.ay < s + .3) cam.position.y = s + .3;
  look.set(c.tx, c.ty + .55, c.tz); if (G.shake > 0) { G.shake -= dt; cam.position.x += rnd(-1, 1) * G.shake * .25; cam.position.y += rnd(-1, 1) * G.shake * .25; } cam.lookAt(look);
}
