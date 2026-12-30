// The shape of the world. Used by the baker (tools/bake.mjs) and by the game.
export const SIZE = 1536, CELL = 2, N = SIZE / CELL + 1, HALF = SIZE / 2, HMIN = -60, HMAX = 60;
const fract = x => x - Math.floor(x);
const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10); const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
export const fbm = (x, y, o = 4) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); t += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return s / t; };
export const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;
// Tide range by how many bells have rung
export const TIDES = [[-4, 4], [-9, 8], [-14, 13], [-20, 18], [-26, 24], [-32, 30], [-40, 37], [-46, 42]];
// Places. Everything the story uses has a name here.
export const SPOT = {
  home: [18, 46], hill: [-8, -28], beach: [66, 118], village: [-34, 178], shop: [-52, 168], nan: [28, 52], pools: [2, 74],
  kelpBell: [-345, 10], coralBell: [345, -30], mirrorBell: [-340, -350], stairBell: [74, -352], lostBell: [392, -392], emberBell: [410, 360], frostBell: [-318, 318], frostLedge: [-352, 356],
  dimming: [-10, 520], summit: [30, -480],
};
export const REGIONS = [
  { id: 'kite', name: 'Kite Hill', x: 0, z: 30, r: 190 }, { id: 'kelp', name: 'The Kelpwood', x: -345, z: 20, r: 175 }, { id: 'coral', name: 'The Coral Rooms', x: 345, z: -20, r: 170 }, { id: 'mirror', name: 'Mirror Flats', x: -350, z: -350, r: 190 },
  { id: 'stairs', name: 'The Stairs', x: 30, z: -390, r: 190 }, { id: 'lost', name: 'The Lost and Found', x: 400, z: -390, r: 190 }, { id: 'ember', name: 'Ember Isle', x: 410, z: 360, r: 190 }, { id: 'frost', name: 'Mitten Rock', x: -390, z: 380, r: 190 }, { id: 'dim', name: 'The Dimming', x: -10, z: 520, r: 190 },
];
export function regionAt(x, z) { let b = null, bd = 1e9; const w = (fbm(x * .008 + 5, z * .008, 2) - .5) * 60; for (const r of REGIONS) { const d = Math.hypot(x - r.x, z - r.z) - r.r + w; if (d < bd) { bd = d; b = r; } } return b; }
export function regionWeights(x, z, out) { const w = (fbm(x * .012 + 5, z * .012, 2) - .5) * 70; let s = 0; for (let i = 0; i < REGIONS.length; i++) { const r = REGIONS[i], d = Math.hypot(x - r.x, z - r.z) + w; const v = Math.pow(Math.max(0, 1 - d / 420), 5); out[i] = v; s += v; } for (let i = 0; i < REGIONS.length; i++) out[i] /= s || 1; return out; }
// ---------- sculpting (baker only) ----------
const island = (d, r, h, beach = .55) => { const t = d / r; if (t > 1.6) return -1e3; const k = 1 - t; return k > 0 ? h * Math.pow(k, 1.5) * (1 + beach) / (1) - 0 : k * 26; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * .25; };
const smin = (a, b, k) => -smax(-a, -b, k);
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export function rawHeight(x, z) {
  const wx = x + (fbm(x * .011, z * .011, 4) - .5) * 64, wz = z + (fbm(x * .011 + 40, z * .011 + 7, 4) - .5) * 64, n = fbm(x * .02, z * .02, 5) - .5, nn = fbm(x * .06 + 3, z * .06, 3) - .5;
  let h = -30 + (fbm(x * .006 + 90, z * .006, 4) - .5) * 26 + n * 6;
  const D = (cx, cz) => Math.hypot(wx - cx, wz - cz);
  // the shallow shelf round the middle, with sandbars out to the west and east
  h = smax(h, -11 + n * 6 - Math.max(0, D(0, 20) - 250) * .11, 10);
  for (const [a, b, top] of [[[-100, 30], [-300, 10], -2.6], [[110, 20], [300, -20], -2.6], [[10, -110], [30, -270], -3.2], [[-150, 90], [-330, 300], -8], [[140, 110], [350, 310], -12], [[-335, -60], [-345, -260], -8], [[345, -110], [375, -290], -13], [[-20, 200], [-10, 440], -17]]) { const d = seg(wx, wz, a, b); h = smax(h, top + nn * .7 - Math.max(0, d - 9) * .42, 4); }
  // Kite Hill
  h = smax(h, island(D(0, 20), 178, 12) + n * 5, 8); h = smax(h, island(D(-8, -34), 74, 19) + 1.5 + nn * 1.5, 7); h = smax(h, island(D(74, 60), 60, 7) + nn, 6);
  { const d = Math.hypot(x + 34, z - 182); h = mix(h, -8.2 + nn * .8, smooth(66, 40, d)); }
  // Kelpwood: a rolling shelf with one clearing and a few dry knolls
  { const d = D(-345, 20), t = smooth(185, 120, d); h = mix(h, -7.4 + n * 5 + nn * 2.4, t); for (const [a, b, r, t2] of [[-405, -50, 34, 6.5], [-285, 80, 30, 5], [-400, 100, 26, 4.5]]) h = smax(h, island(D(a, b), r, t2), 4); }
  // Coral Rooms: rounded heads and rooms between them
  { const d = D(345, -20), t = smooth(175, 110, d); const c = Math.pow(Math.max(0, noise(x * .05 + 11, z * .05) - .42) * 1.9, .7) * 8.5; h = mix(h, -7.6 + c + nn * 1.2, t); h = smax(h, island(D(300, 60), 34, 5), 4); h = smax(h, island(D(400, -100), 30, 6), 4); }
  // Mirror Flats
  { const d = D(-350, -350), t = smooth(180, 120, d); h = mix(h, -13.0 + nn * .25, t); for (const [a, b, r, t2] of [[-440, -420, 32, 20], [-250, -300, 26, 17], [-420, -270, 22, 19]]) h = smax(h, island(D(a, b), r, t2) - 13, 3); }
  // The Stairs: terraces climbing north to the summit
  { const u = (-z - 268) / 212, w = Math.abs(wx - 30) / (118 - 40 * smooth(0, 1, u)); if (u > -.6 && u < 1.6 && w < 1.7) { const c = Math.min(u, 1 + (1 - u) * 2.2); let e = c > 0 ? c * 42 * Math.min(1, Math.max(-1, (1 - w) * 2.6)) : c * 42 - Math.max(0, w - 1) * 30; const st = 5.2, q = e / st, f = fract(q); if (e > 0) e = (Math.floor(q) + smooth(.62, .96, f)) * st + nn * .5 + 1; h = smax(h, e + n * 1.5, 3); } }
  // The Lost and Found: a gorge
  { const d = D(400, -390), t = smooth(185, 135, d); const walls = 6 + n * 14; const g = Math.abs(wx - 392 - Math.sin(z * .022) * 24) - 34 - 12 * noise(z * .05, 3); const g2 = Math.abs(wz + 400 + Math.sin(x * .03) * 18) - 22; const gg = smin(g, g2, 14); h = mix(h, mix(-19.4 + nn * .8, walls, smooth(-2, 20, gg)), t); }
  // Ember Isle: a cone with a bowl on top
  { const d = D(410, 360), c = 36 * Math.pow(Math.max(0, 1 - d / 150), 1.25) * 1.02 - (d > 150 ? (d - 150) * .5 : 0) + n * 6 * smooth(20, 60, d), rd = Math.hypot(x - 410, z - 360); let e = c; e = Math.min(e, 24.5 + nn); e = mix(e, 17.5, smooth(30, 17, rd)); h = smax(h, d < 175 ? e : -1e3, 6); { const a = Math.atan2(x - 410, z - 360), notch = smooth(.24, .1, Math.abs(a + 1.9)) * smooth(60, 34, rd) * smooth(14, 26, rd); h = mix(h, Math.min(h, 23.2), notch); } }
  // Mitten Rock: a high snowy block with a sunny shelf
  { const d = D(-400, 385), e = mix(-12, 13 + n * 14 + 20 * smooth(90, 20, D(-425, 405)), smooth(150, 100, d)); h = smax(h, d < 190 ? e : -1e3, 5); const l = Math.hypot(x + 352, z - 356); h = mix(h, 25.6 + nn * .3, smooth(28, 16, l)); const f = Math.hypot(x + 300, z - 300); h = mix(h, -24, smooth(46, 24, f) * smooth(24, 40, l)); }
  // The Dimming: a spiral down into the dark
  { const dx = x + 10, dz = z - 520, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx) / 6.28318; const t = smooth(150, 118, d + n * 26); h = mix(h, -18 + n * 5, t); if (d < 104) { const rr = d / 104, turn = fract(a + .5), k = (1 - rr) * 3 + turn, s = Math.floor(k), f = fract(k); let e = -19 - (k) * 8.4; const lane = fract((1 - rr) * 3 + turn); e = -19 - (s + smooth(.72, .98, lane) + 0) * 8.2 - ((1 - turn)) * 0; const sp = -19 - Math.max(0, (1 - rr) * 3) * 8.4; e = mix(sp, e, .72); h = mix(h, Math.max(e, -44.5), smooth(104, 88, d)); } }
  // the edge of the map falls away
  const ed = Math.max(Math.abs(x), Math.abs(z)); h = mix(h, -56, smooth(HALF - 90, HALF - 10, ed + n * 40));
  return h;
}
// flat places for buildings and bells: [x,z,r,h or null]
export const PADS = [[18, 46, 20, 6.4], [2, 74, 10, 4.2], [66, 118, 12, 1.2], [-345, 10, 17, -3.1], [345, -30, 9, 3.4], [-340, -350, 60, -13], [74, -352, 8, 12.2], [392, -392, 24, -19.4], [410, 360, 14, 17.5], [-352, 356, 15, 25.6], [30, -480, 12, 41.2], [-10, 520, 12, -44.4], [-8, -34, 9, 19.6]];
// The first thing you ever see: an open slope from the top of Kite Hill to the starters' beach, with a footpath down it. Nothing tall may stand in this strip.
const VIEW = [-8, -28, 66, 121], VL = Math.hypot(VIEW[2] - VIEW[0], VIEW[3] - VIEW[1]);
export function view(x, z) { const ux = (VIEW[2] - VIEW[0]) / VL, uz = (VIEW[3] - VIEW[1]) / VL, a = x - VIEW[0], b = z - VIEW[1]; return [a * ux + b * uz, Math.abs(a * uz - b * ux)]; } // how far along, how far to the side
export const TRAIL = [[-8, -29], [4, 2], [31, 38], [47, 74], [63, 104]];
export const TRAIL_GL = `float trail(vec2 p){if(p.x<-20.||p.x>80.||p.y<-34.||p.y>118.)return 99.;float d=99.;vec2 a,b;float t;${TRAIL.slice(1).map((q, i) => `a=vec2(${TRAIL[i].map(v => v.toFixed(1))});b=vec2(${q.map(v => v.toFixed(1))})-a;t=clamp(dot(p-a,b)/dot(b,b),0.,1.);d=min(d,length(p-a-b*t));`).join('')}return d;}`;
export const onTrail = (x, z, r) => { for (let i = 1; i < TRAIL.length; i++) { const [a, b] = TRAIL[i - 1], dx = TRAIL[i][0] - a, dz = TRAIL[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); if (Math.hypot(x - a - dx * t, z - b - dz * t) < r) return true; } return false; };
function open(h, x, z) { const [d, s] = view(x, z); if (d < -6 || d > VL || s > 70) return h; const c = 1.2 + 18.4 * Math.pow(1 - Math.max(0, d) / VL, 1.35) + Math.max(0, s - 15) * .42 + Math.max(0, -d) * 2; return -smax(-h, -c, 2.5); }
export function pads(h, x, z) { for (const [a, b, r, t] of PADS) { const d = Math.hypot(x - a, z - b); if (d < r * 1.9) h = mix(h, t, smooth(r * 1.9, r, d)); } { const d = Math.hypot(x - 345, z + 30); if (d > 9 && d < 26) h = Math.min(h, mix(3.4, -6.5, smooth(9, 15, d))) } return open(h, x, z); }
