// Sculpts the world once: shape, then rain running downhill, then a PNG the game reads. node tools/bake.mjs
import { N, CELL, HALF, HMIN, HMAX, rawHeight, pads, smooth, SPOT } from '../src/land.js'; import zlib from 'zlib'; import fs from 'fs';
const H = new Float32Array(N * N); let t0 = Date.now(); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = rawHeight(i * CELL - HALF, j * CELL - HALF); console.log('shape', Date.now() - t0);
let seed = 7; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 0x9e3779b9 | 0; let t = seed ^ seed >>> 16; return (t >>> 0) / 4294967296; };
const grad = (x, y) => { const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * N + i, a = H[k], b = H[k + 1], c = H[k + N], d = H[k + N + 1]; return [(b - a) * (1 - v) + (d - c) * v, (c - a) * (1 - u) + (d - b) * u, a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v]; };
const brush = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const w = Math.max(0, 2.4 - Math.hypot(a, b)); if (w) brush.push([a, b, w]); } const bs = brush.reduce((s, b) => s + b[2], 0);
for (let n = 0; n < 420000; n++) {
  let x = 3 + rnd() * (N - 7), y = 3 + rnd() * (N - 7), dx = 0, dy = 0, sp = 1, w = 1, sed = 0;
  for (let s = 0; s < 46; s++) {
    const [gx, gy, h] = grad(x, y); dx = dx * .08 - gx * .92; dy = dy * .08 - gy * .92; const l = Math.hypot(dx, dy); if (l < 1e-5) break; dx /= l; dy /= l; const ox = x, oy = y; x += dx; y += dy; if (x < 3 || y < 3 || x > N - 5 || y > N - 5) break;
    const dh = grad(x, y)[2] - h, cap = Math.max(-dh, .02) * sp * w * 3.2; const i = ox | 0, j = oy | 0, u = ox - i, v = oy - j, k = j * N + i;
    if (sed > cap || dh > 0) { const dep = dh > 0 ? Math.min(dh, sed) : (sed - cap) * .3; sed -= dep; H[k] += dep * (1 - u) * (1 - v); H[k + 1] += dep * u * (1 - v); H[k + N] += dep * (1 - u) * v; H[k + N + 1] += dep * u * v; }
    else { const er = Math.min((cap - sed) * .22, -dh); for (const [a, b, q] of brush) H[k + a + b * N] -= er * q / bs; sed += er; }
    sp = Math.sqrt(Math.max(.01, sp * sp - dh * 3)); w *= .975;
  }
} console.log('rain', Date.now() - t0);
for (let it = 0; it < 2; it++) { const G = H.slice(); for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i, m = (G[k - 1] + G[k + 1] + G[k - N] + G[k + N]) / 4; H[k] = G[k] * .6 + m * .4; } }
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = pads(H[j * N + i], i * CELL - HALF, j * CELL - HALF);
// hollows are darker
const blur = (A, r) => { let B = A; for (let p = 0; p < 2; p++) { const o = new Float32Array(N * N), o2 = new Float32Array(N * N); for (let j = 0; j < N; j++) { let s = 0; for (let i = -r; i < N; i++) { if (i + r < N) s += B[j * N + i + r]; if (i - r - 1 >= 0) s -= B[j * N + i - r - 1]; if (i >= 0) o[j * N + i] = s / (Math.min(N - 1, i + r) - Math.max(0, i - r) + 1); } } for (let i = 0; i < N; i++) { let s = 0; for (let j = -r; j < N; j++) { if (j + r < N) s += o[(j + r) * N + i]; if (j - r - 1 >= 0) s -= o[(j - r - 1) * N + i]; if (j >= 0) o2[j * N + i] = s / (Math.min(N - 1, j + r) - Math.max(0, j - r) + 1); } } B = o2; } return B; };
const b1 = blur(H, 2), b2 = blur(H, 7); const img = Buffer.alloc((N * 3 + 1) * N); let lo = 99, hi = -99;
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, v = Math.max(0, Math.min(65535, Math.round((H[k] - HMIN) / (HMAX - HMIN) * 65535))), ao = Math.max(0, Math.min(1, .5 + (H[k] - b1[k]) * .28 + (H[k] - b2[k]) * .075)); lo = Math.min(lo, H[k]); hi = Math.max(hi, H[k]); const o = j * (N * 3 + 1) + 1 + i * 3; img[o] = v >> 8; img[o + 1] = v & 255; img[o + 2] = Math.round(ao * 255); }
for (let j = 0; j < N; j++) { const o = j * (N * 3 + 1); img[o] = 1; for (let i = N * 3 - 1; i >= 3; i--) img[o + 1 + i] = img[o + 1 + i] - img[o + 1 + i - 3] & 255; }
const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; }), crc = b => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; }, chunk = (t, d) => { const l = Buffer.alloc(4), c = Buffer.alloc(4), b = Buffer.concat([Buffer.from(t), d]); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); }, hd = Buffer.alloc(13); hd.writeUInt32BE(N, 0); hd.writeUInt32BE(N, 4); hd[8] = 8; hd[9] = 2;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(img, { level: 9 })), chunk('IEND', Buffer.alloc(0))]); fs.writeFileSync(new URL('../world.png', import.meta.url), png); console.log('png', png.length, 'range', lo.toFixed(1), hi.toFixed(1), Date.now() - t0);
fs.writeFileSync(new URL('../test/height.f32', import.meta.url), Buffer.from(H.buffer));
