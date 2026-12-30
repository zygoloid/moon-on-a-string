// Turns a creature description (soft blobs + fins, eyes, spikes) into one smooth skinned mesh.
// Pure maths: runs in a worker, on the page, or in Node.
const lin = c => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
const hexCache = new Map();
export function hex(h) {
  if (Array.isArray(h)) return h;
  let v = hexCache.get(h);
  if (!v) { const n = parseInt(h.slice(1), 16); v = [lin((n >> 16) / 255), lin((n >> 8 & 255) / 255), lin((n & 255) / 255)]; hexCache.set(h, v); }
  return v;
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
};
// cheap value noise for patterns
const hash = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); x -= xi; y -= yi; z -= zi;
  const u = x * x * (3 - 2 * x), v = y * y * (3 - 2 * y), w = z * z * (3 - 2 * z), L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hash(xi, yi, zi), hash(xi + 1, yi, zi), u), L(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), u), v),
    L(L(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), u), L(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), u), v), w);
}
// cellular distance, for spots
function cell(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let d1 = 9, id = 0;
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) {
    const a = xi + i, b = yi + j, c = zi + k, h = hash(a, b, c), px = a + .2 + .6 * h, py = b + .2 + .6 * hash(b, c, a), pz = c + .2 + .6 * hash(c, a, b);
    const d = Math.hypot(px - x, py - y, pz - z); if (d < d1) { d1 = d; id = h; }
  } return [d1, id];
}
function rotMat(r) { // euler XYZ in radians -> inverse rows
  const [a, b, c] = r, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  return [cb * cc, ca * sc + sa * sb * cc, sa * sc - ca * sb * cc, -cb * sc, ca * cc - sa * sb * sc, sa * cc + ca * sb * sc, sb, -sa * cb, ca * cb];
}
const mirrorBone = b => b.endsWith('L') ? b.slice(0, -1) + 'R' : /L\d$/.test(b) ? b.replace(/L(\d)$/, 'R$1') : b;
const mx = p => [-p[0], p[1], p[2]];
function expand(parts) {
  const out = [];
  for (const p of parts) {
    out.push(p); if (!p.m) continue;
    const q = { ...p, m: 0, b: mirrorBone(p.b), mir: 1 }; if (p.soft) q.soft = mirrorBone(p.soft);
    if (p.p) q.p = mx(p.p); if (p.a) { q.a = mx(p.a); q.z = mx(p.z); }
    if (p.rot) q.rot = [p.rot[0], -p.rot[1], -p.rot[2]];
    if (p.U) { q.U = mx(p.U); q.V = mx(p.V); } if (p.dir) q.dir = mx(p.dir); if (p.pts) q.pts = p.pts.map(mx);
    out.push(q);
  } return out;
}
// spec: {bones:[[name,parent,[x,y,z]]], parts:[...], res, paint(p,n,col)->col}
//  parts: e ellipsoid{p,r,rot,k,c} · c capsule{a,z,r:[r1,r2],k,c} · eye{p,r,iris,look} · ball{p,r,c} · cone{p,dir,len,r,c,c2,bend} · sheet{p,U,V,st:[[u,v0,v1]],c,c2,ribs,bulge} · tube{pts,r,c}
export function build(spec, quality = 1) {
  const parts = expand(spec.parts), sdf = parts.filter(p => p.t === 'e' || p.t === 'c'), extra = parts.filter(p => !(p.t === 'e' || p.t === 'c'));
  const bi = {}; spec.bones.forEach((b, i) => bi[b[0]] = i);
  for (const p of parts) if (!(p.b in bi)) throw new Error('no bone ' + p.b + ' in ' + spec.name);
  const lo = [9, 9, 9], hi = [-9, -9, -9];
  for (const s of sdf) {
    s.col = hex(s.c); s.k = s.k ?? spec.k ?? .06; s.bi = bi[s.b];
    if (s.t === 'e') { s.R = Array.isArray(s.r) ? s.r : [s.r, s.r, s.r]; s.M = s.rot ? rotMat(s.rot) : null; const m = Math.max(...s.R); s.lo = s.p.map((v, i) => v - (s.M ? m : s.R[i])); s.hi = s.p.map((v, i) => v + (s.M ? m : s.R[i])); }
    else { s.r = Array.isArray(s.r) ? s.r : [s.r, s.r]; s.d = V.sub(s.z, s.a); s.dd = V.dot(s.d, s.d) || 1e-9; s.lo = s.a.map((v, i) => Math.min(v - s.r[0], s.z[i] - s.r[1])); s.hi = s.a.map((v, i) => Math.max(v + s.r[0], s.z[i] + s.r[1])); }
    for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], s.lo[i]); hi[i] = Math.max(hi[i], s.hi[i]); }
  }
  const dist = (s, x, y, z) => {
    if (s.t === 'e') {
      x -= s.p[0]; y -= s.p[1]; z -= s.p[2];
      if (s.M) { const m = s.M, a = m[0] * x + m[1] * y + m[2] * z, b = m[3] * x + m[4] * y + m[5] * z, c = m[6] * x + m[7] * y + m[8] * z; x = a; y = b; z = c; }
      const R = s.R, a = x / R[0], b = y / R[1], c = z / R[2], k0 = Math.sqrt(a * a + b * b + c * c); if (k0 < 1e-6) return -Math.min(R[0], R[1], R[2]);
      const a2 = a / R[0], b2 = b / R[1], c2 = c / R[2]; return k0 * (k0 - 1) / Math.sqrt(a2 * a2 + b2 * b2 + c2 * c2);
    }
    x -= s.a[0]; y -= s.a[1]; z -= s.a[2]; const d = s.d, t = clamp((x * d[0] + y * d[1] + z * d[2]) / s.dd);
    x -= d[0] * t; y -= d[1] * t; z -= d[2] * t; return Math.sqrt(x * x + y * y + z * z) - (s.r[0] + (s.r[1] - s.r[0]) * t);
  };
  const field = (x, y, z) => { let d = 9; for (const s of sdf) { const e = dist(s, x, y, z), k = s.k; if (d - e > k) d = e; else if (e - d < k) { const h = (k - Math.abs(d - e)) / k; d = Math.min(d, e) - h * h * k * .25; } } return d; };
  const P = [], N = [], C = [], G = [], SI = [], SW = [], I = [];
  if (sdf.length) {
    const span = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), res = Math.round((spec.res || 52) * quality), h = span / res, pad = h * 2 + .02;
    const o = lo.map(v => v - pad), nx = Math.ceil((hi[0] - lo[0] + 2 * pad) / h) + 1, ny = Math.ceil((hi[1] - lo[1] + 2 * pad) / h) + 1, nz = Math.ceil((hi[2] - lo[2] + 2 * pad) / h) + 1;
    const F = new Float32Array(nx * ny * nz).fill(9), B = 4, bd = B * h * .87 + .001;
    const at = (i, j, k) => i + nx * (j + ny * k), done = new Uint8Array(F.length);
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const d = field(o[0] + (i + B / 2) * h, o[1] + (j + B / 2) * h, o[2] + (k + B / 2) * h), skip = Math.abs(d) > bd * 1.6;
      for (let c = k; c < Math.min(k + B + 1, nz); c++) for (let b = j; b < Math.min(j + B + 1, ny); b++) for (let a = i; a < Math.min(i + B + 1, nx); a++) {
        const q = at(a, b, c); if (skip) { if (!done[q]) F[q] = d; } else if (!done[q]) { done[q] = 1; F[q] = field(o[0] + a * h, o[1] + b * h, o[2] + c * h); }
      }
    }
    const vid = new Int32Array(F.length).fill(-1), E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
    const v8 = new Float32Array(8);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let m = 0; for (let c = 0; c < 8; c++) { v8[c] = F[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (v8[c] < 0) m |= 1 << c; }
      if (m === 0 || m === 255) continue; let x = 0, y = 0, z = 0, n = 0;
      for (const [a, b] of E) if ((m >> a & 1) !== (m >> b & 1)) { const t = v8[a] / (v8[a] - v8[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
      vid[at(i, j, k)] = P.length / 3; P.push(o[0] + (i + x / n) * h, o[1] + (j + y / n) * h, o[2] + (k + z / n) * h);
    }
    const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const s = F[at(i, j, k)] < 0;
      if (s !== F[at(i + 1, j, k)] < 0) quad(vid[at(i, j - 1, k - 1)], vid[at(i, j, k - 1)], vid[at(i, j, k)], vid[at(i, j - 1, k)], s);
      if (s !== F[at(i, j + 1, k)] < 0) quad(vid[at(i - 1, j, k - 1)], vid[at(i - 1, j, k)], vid[at(i, j, k)], vid[at(i, j, k - 1)], s);
      if (s !== F[at(i, j, k + 1)] < 0) quad(vid[at(i - 1, j - 1, k)], vid[at(i, j - 1, k)], vid[at(i, j, k)], vid[at(i - 1, j, k)], s);
    }
    const face = extra.filter(p => p.t === 'eye' || p.t === 'ball' && p.b === 'head').map(p => ({ p: p.p, R: Array.isArray(p.r) ? p.r[0] : p.r }));
    const nv = P.length / 3, e = h * .6, ds = new Float32Array(sdf.length), W = new Float32Array(spec.bones.length), soft = spec.soft || .045;
    for (let v = 0; v < nv; v++) {
      const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2];
      // snap to the true surface, then take its slope
      let g = [field(x + e, y, z) - field(x - e, y, z), field(x, y + e, z) - field(x, y - e, z), field(x, y, z + e) - field(x, y, z - e)]; g = V.norm(g);
      N.push(...g);
      let dm = 9, col = null, d = 9; W.fill(0);
      for (let q = 0; q < sdf.length; q++) { const s = sdf[q], t = ds[q] = dist(s, x, y, z); if (t < dm) dm = t; const k = s.cb ?? s.k * .55; const hh = clamp(.5 + .5 * (d - t) / k); col = col ? mix(col, s.col, hh) : s.col; d = Math.min(d, t); }
      let fur = spec.fur ?? 1;
      for (let q = 0; q < sdf.length; q++) { const w = Math.exp(-(ds[q] - dm) / soft); if (w > W[sdf[q].bi]) W[sdf[q].bi] = w; if (ds[q] - dm < .004 && sdf[q].g != null) fur = sdf[q].g; }
      if (spec.paint) col = spec.paint([x, y, z], g, col, { noise, cell, mix, smooth, hex, clamp }) || col;
      if (fur <= 1.05) for (const f of face) fur = Math.min(fur, clamp(.1 + (Math.hypot(x - f.p[0], y - f.p[1], z - f.p[2]) - f.R) / .07)); // short fur round the eyes and nose
      C.push(...col); G.push(fur); pushW(W);
    }
  }
  function pushW(W) { const t = []; for (let i = 0; i < W.length; i++) if (W[i] > .02) t.push([W[i], i]); t.sort((a, b) => b[0] - a[0]); t.length = Math.min(t.length, 4); let s = 0; for (const a of t) s += a[0]; for (let i = 0; i < 4; i++) { SI.push(t[i] ? t[i][1] : 0); SW.push(t[i] ? t[i][0] / s : 0); } }
  const vert = (p, n, c, g, b) => { P.push(...p); N.push(...n); C.push(...c); G.push(g); SI.push(b, 0, 0, 0); SW.push(1, 0, 0, 0); return P.length / 3 - 1; };
  const sphere = (p, r, colf, g, b, ns = 10, nr = 7, flip) => {
    const R = Array.isArray(r) ? r : [r, r, r], base = P.length / 3;
    for (let j = 0; j <= nr; j++) for (let i = 0; i <= ns; i++) { const th = j / nr * Math.PI, ph = i / ns * 2 * Math.PI, n = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; vert([p[0] + n[0] * R[0], p[1] + n[1] * R[1], p[2] + n[2] * R[2]], V.norm([n[0] / R[0], n[1] / R[1], n[2] / R[2]]), colf(n), g, b); }
    for (let j = 0; j < nr; j++) for (let i = 0; i < ns; i++) { const a = base + j * (ns + 1) + i, c = a + ns + 1; I.push(a, a + 1, c, a + 1, c + 1, c); }
  };
  for (const s of extra) {
    const b = bi[s.b];
    if (s.t === 'box') { // soft-edged plank or wall
      const [w, h, d] = s.s.map(v => v / 2), M = s.rot ? rotMat(s.rot) : null, tr = v => M ? [M[0] * v[0] + M[3] * v[1] + M[6] * v[2], M[1] * v[0] + M[4] * v[1] + M[7] * v[2], M[2] * v[0] + M[5] * v[1] + M[8] * v[2]] : v, c1 = hex(s.c), c2 = hex(s.c2 || s.c), tp = s.taper ?? 1;
      for (const [n, u, v] of [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]]) { const base = P.length / 3; for (const [a, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const k = [0, 1, 2].map(i => n[i] + u[i] * a + v[i] * q), f = k[1] > 0 ? tp : 1; vert(V.add(s.p, tr([k[0] * w * f, k[1] * h, k[2] * d * f])), V.norm(tr(n)), k[1] > 0 ? c2 : c1, s.g ?? 1.05, b); } I.push(base, base + 1, base + 2, base, base + 2, base + 3); }
    } else if (s.t === 'lathe') {
      const n = s.n || 16, pr = s.prof, base = P.length / 3, c1 = hex(s.c), c2 = hex(s.c2 || s.c); pr.forEach((q, i) => { const a = pr[Math.max(0, i - 1)], z = pr[Math.min(pr.length - 1, i + 1)], nn = V.norm([z[1] - a[1], a[0] - z[0], 0]); for (let j = 0; j <= n; j++) { const t = j / n * Math.PI * 2, C = Math.cos(t), S = Math.sin(t); vert([s.p[0] + q[0] * C, s.p[1] + q[1], s.p[2] + q[0] * S], [nn[0] * C, nn[1], nn[0] * S], q[2] ? hex(q[2]) : mix(c1, c2, i / (pr.length - 1)), s.g ?? 1.3, b); } });
      for (let i = 0; i < pr.length - 1; i++) for (let j = 0; j < n; j++) { const a = base + i * (n + 1) + j, c = a + n + 1; I.push(a, c, a + 1, a + 1, c, c + 1); }
    } else if (s.t === 'eye') {
      const L = V.norm(s.look || [s.p[0] * 1.2 || .001, .06, 1]), iris = hex(s.iris || '#5a3418'), dark = hex('#0c0809'), white = hex(s.white || '#0c0809'), rr = s.r, pu = s.pu ?? .8;
      sphere(s.p, [rr * .9, rr, rr * .9], n => { const d = V.dot(n, L); return d > pu ? dark : d > (s.ir ?? .55) ? mix(iris, dark, smooth(pu - .12, pu, d) * .6) : white; }, 2, b, quality < .8 ? 10 : 18, quality < .8 ? 8 : 14);
      if (quality >= .8 || 1) { const up = V.norm(V.add(L, [(s.p[0] < 0 ? -.1 : .1) + .16, .5, 0])), w = () => [1.6, 1.6, 1.6]; sphere(V.add(s.p, V.mul(up, rr * .87)), rr * .24, w, 3, b, 6, 4); const u2 = V.norm(V.add(L, [-.25, -.38, 0])); sphere(V.add(s.p, V.mul(u2, rr * .9)), rr * .11, () => [.8, .85, .95], 3, b, 5, 3); }
    } else if (s.t === 'ball') sphere(s.p, s.r, () => hex(s.c), s.g ?? 1.6, b, s.n || 10, s.n ? s.n - 2 : 7);
    else if (s.t === 'cone' || s.t === 'tube') {
      let pts, rad; const seg = s.seg || (s.t === 'cone' ? 5 : 4), sides = s.sides || 6;
      if (s.t === 'cone') { const d = V.norm(s.dir), bend = s.bend || [0, 0, 0]; pts = []; for (let i = 0; i <= seg; i++) { const t = i / seg; pts.push(V.add(V.add(s.p, V.mul(d, s.len * t)), V.mul(bend, t * t * s.len))); } rad = t => s.r * Math.pow(1 - t, s.pow || .8) + .0008; }
      else { pts = s.pts; rad = t => { const r = Array.isArray(s.r) ? s.r : [s.r, s.r]; return r[0] + (r[1] - r[0]) * t; }; }
      const c1 = hex(s.c), c2 = hex(s.c2 || s.c), n = pts.length, base = P.length / 3; let up = [0, 1, .01];
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1), T = V.norm(V.sub(pts[Math.min(i + 1, n - 1)], pts[Math.max(i - 1, 0)])); if (Math.abs(V.dot(T, up)) > .95) up = [1, 0, .01]; const X = V.norm(V.cross(up, T)), Y = V.cross(T, X), r = rad(t);
        for (let j = 0; j <= sides; j++) { const a = j / sides * 2 * Math.PI, nn = V.add(V.mul(X, Math.cos(a)), V.mul(Y, Math.sin(a))); const ring = s.rings ? (Math.sin(t * s.rings * Math.PI) > 0 ? .75 : 1) : 1; vert(V.add(pts[i], V.mul(nn, r)), nn, V.mul(mix(c1, c2, t), ring), s.g ?? 1.3, b); }
      }
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) { const a = base + i * (sides + 1) + j, c = a + sides + 1; I.push(a, a + 1, c, a + 1, c + 1, c); }
    } else if (s.t === 'sheet') {
      const U = V.norm(s.U), Vv = V.norm(s.V), n = V.norm(V.cross(U, Vv)), st = s.st, na = s.na || 5, c1 = hex(s.c), c2 = hex(s.c2 || s.c), c3 = s.edge && hex(s.edge), um = st[st.length - 1][0], S = Math.max(st.length * 3, 8), stations = [];
      const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      for (let i = 0; i <= S; i++) { const f = i / S * (st.length - 1), k = Math.min(Math.floor(f), st.length - 2), t = f - k, g = q => st[clamp(q, 0, st.length - 1)]; stations.push([0, 1, 2].map(w => cat(g(k - 1)[w], g(k)[w], g(k + 1)[w], g(k + 2)[w], t))); }
      for (const side of [1, -1]) {
        const base = P.length / 3;
        stations.forEach((q, i) => {
          for (let j = 0; j <= na; j++) {
            const f = j / na, v = q[1] + (q[2] - q[1]) * f, u = q[0], bow = (s.bulge || 0) * Math.sin(f * Math.PI) * (1 - .5 * u / um) + (s.curl || 0) * u * u / um, th = side * (s.th ?? .004) * Math.sin(f * Math.PI) * (1.05 - u / um);
            let c = mix(c1, c2, clamp(s.vgrad ? f : u / um)); if (c3 && (f < .13 || f > .87 || i > S - 2)) c = mix(c, c3, .85); if (s.ribs) { const rb = Math.abs(Math.sin((s.vrib ? u / um : f) * s.ribs * Math.PI)); c = V.mul(c, .78 + .3 * rb); } if (s.eyes) for (const [eu, ev, er, ec] of s.eyes) { const dd = Math.hypot(u - eu, v - ev) / er; if (dd < 1) c = hex(ec); }
            vert(V.add(V.add(s.p, V.add(V.mul(U, u), V.mul(Vv, v))), V.mul(n, bow + th)), V.norm(V.add(V.mul(n, side), V.mul(Vv, side * (s.bulge || 0) * -Math.cos(f * Math.PI) * 4))), c, s.g ?? 1.2, b);
          }
        });
        for (let i = 0; i < S; i++) for (let j = 0; j < na; j++) { const a = base + i * (na + 1) + j, c = a + na + 1; side > 0 ? I.push(a, c, a + 1, a + 1, c, c + 1) : I.push(a, a + 1, c, a + 1, c + 1, c); }
      }
      if (s.soft && spec.bones.length > 1) { /* bend toward a second bone at the tip */ const b2 = bi[s.soft], cnt = (S + 1) * (na + 1) * 2, st0 = P.length / 3 - cnt; for (let q = 0; q < cnt; q++) { const i = Math.floor((q % (cnt / 2)) / (na + 1)) / S, v = st0 + q, w = smooth(.2, .9, i); SI[v * 4 + 1] = b2; SW[v * 4] = 1 - w; SW[v * 4 + 1] = w; } }
    }
  }
  let y0 = 9, y1 = -9, z0 = 9, z1 = -9, x1 = 0; for (let i = 0; i < P.length; i += 3) { y0 = Math.min(y0, P[i + 1]); y1 = Math.max(y1, P[i + 1]); z0 = Math.min(z0, P[i + 2]); z1 = Math.max(z1, P[i + 2]); x1 = Math.max(x1, Math.abs(P[i])); }
  return { pos: new Float32Array(P), nor: new Float32Array(N), col: new Float32Array(C), fur: new Float32Array(G), si: new Uint8Array(SI), sw: new Float32Array(SW), idx: P.length / 3 > 65535 ? new Uint32Array(I) : new Uint16Array(I), box: { y0, y1, z0, z1, x1 } };
}
