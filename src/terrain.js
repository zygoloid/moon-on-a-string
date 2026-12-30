// The ground: loads the baked world, answers "how high is it here?", and draws it with detail near you.
import { T, U, sea } from './gfx.js';
import { TRAIL_GL, N, CELL, HALF, HMIN, HMAX, REGIONS, regionWeights, noise, fbm, smooth } from './land.js';
let H = null, AO = null; export let heightTex = null, tintTex = null;
export const height = (x, z) => { let u = (x + HALF) / CELL, v = (z + HALF) / CELL; u = u < 0 ? 0 : u > N - 1.001 ? N - 1.001 : u; v = v < 0 ? 0 : v > N - 1.001 ? N - 1.001 : v; const i = u | 0, j = v | 0, k = j * N + i; u -= i; v -= j; return u + v <= 1 ? H[k] + (H[k + 1] - H[k]) * u + (H[k + N] - H[k]) * v : H[k + N + 1] + (H[k + N] - H[k + N + 1]) * (1 - u) + (H[k + 1] - H[k + N + 1]) * (1 - v); };
export const normal = (x, z, out, e = 1.6) => out.set(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize();
export const slope = (x, z, e = 1.6) => Math.hypot(height(x - e, z) - height(x + e, z), height(x, z - e) - height(x, z + e)) / (2 * e);
export function setHeights(h, ao) { H = h; AO = ao; }
export async function load(url) {
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, N, N).data; const h = new Float32Array(N * N), ao = new Uint8Array(N * N), hf = new Uint16Array(N * N);
  for (let i = 0; i < h.length; i++) { h[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 65535 * (HMAX - HMIN) + HMIN; ao[i] = d[i * 4 + 2]; hf[i] = T.DataUtils.toHalfFloat(h[i]); }
  setHeights(h, ao); heightTex = new T.DataTexture(hf, N, N, T.RedFormat, T.HalfFloatType); heightTex.minFilter = heightTex.magFilter = T.LinearFilter; heightTex.needsUpdate = true; U.uHt = { value: heightTex };
}
// ---------- colours of each region ----------
const C = h => new T.Color(h), PAL = { // grass, dry grass, seabed, wet rock
  kite: ['#5a8a3c', '#8fa050', '#e2cf9c', '#9a8f80'], kelp: ['#4c7f42', '#7f9450', '#b7a873', '#77705c'], coral: ['#74a04c', '#b4b468', '#f3dcc4', '#c9a090'], mirror: ['#a8b87a', '#d0cca0', '#eef0ee', '#b9bcc0'], stairs: ['#648c42', '#9c9e56', '#d8cba4', '#a89c8a'],
  lost: ['#5a8046', '#8f9458', '#a99a80', '#6f6a66'], ember: ['#94683a', '#a8643e', '#3a3438', '#4a3c3c'], frost: ['#eaf2f8', '#d8e8f2', '#b8ccd8', '#7f94a4'], dim: ['#3c5a5a', '#4a6a5a', '#4a4a6e', '#33334e'],
}; const PC = REGIONS.map(r => PAL[r.id].map(C)); const W = new Float32Array(REGIONS.length);
const tmp = [new T.Color(), new T.Color(), new T.Color(), new T.Color()];
export function tint(x, z) { regionWeights(x, z, W); for (let k = 0; k < 4; k++) { let r = 0, g = 0, b = 0; for (let i = 0; i < W.length; i++) { const c = PC[i][k]; r += c.r * W[i]; g += c.g * W[i]; b += c.b * W[i]; } tmp[k].setRGB(r, g, b); } return tmp; }
let tintGrid = null; const TG = 193; // coarse grid of tints, looked up by the mesh builder and the grass
export function makeTints() {
  tintGrid = new Float32Array(TG * TG * 12); const data = new Uint8Array(TG * TG * 4); for (let j = 0; j < TG; j++) for (let i = 0; i < TG; i++) { const x = i / (TG - 1) * 2 * HALF - HALF, z = j / (TG - 1) * 2 * HALF - HALF, t = tint(x, z), o = (j * TG + i) * 12; t.forEach((c, k) => { tintGrid[o + k * 3] = c.r; tintGrid[o + k * 3 + 1] = c.g; tintGrid[o + k * 3 + 2] = c.b; }); const m = fbm(x * .03, z * .03, 2), q = (j * TG + i) * 4, wf = W[7], g = [0, 1, 2].map(k => { const a = t[0].toArray()[k], b = t[1].toArray()[k]; return Math.sqrt(a + (b - a) * smooth(.35, .7, m)); }); data[q] = g[0] * 255; data[q + 1] = g[1] * 255; data[q + 2] = g[2] * 255; data[q + 3] = Math.max(0, 1 - wf * 1.6 - W[8] * 2 - W[6] * .35) * 255; }
  tintTex = new T.DataTexture(data, TG, TG, T.RGBAFormat); tintTex.minFilter = tintTex.magFilter = T.LinearFilter; tintTex.needsUpdate = true;
}
function tintAt(x, z, o, arrs, v) { let u = (x + HALF) / (2 * HALF) * (TG - 1), w = (z + HALF) / (2 * HALF) * (TG - 1); u = Math.min(TG - 1.01, Math.max(0, u)); w = Math.min(TG - 1.01, Math.max(0, w)); const i = u | 0, j = w | 0; u -= i; w -= j; const a = (j * TG + i) * 12, b = a + 12, c = a + TG * 12, d = c + 12, G = tintGrid; for (let k = 0; k < 12; k++) { const q = (G[a + k] * (1 - u) + G[b + k] * u) * (1 - w) + (G[c + k] * (1 - u) + G[d + k] * u) * w; arrs[k / 3 | 0][v * 3 + k % 3] = q * 255; } }
// ---------- mesh ----------
let mat, farMat; const CH = 32, idxCache = {};
function index(n) { // n cells per side, with a skirt ring
  if (idxCache[n]) return idxCache[n]; const m = n + 3, a = []; for (let j = 0; j < m - 1; j++) for (let i = 0; i < m - 1; i++) { const k = j * m + i; (i + j) % 2 ? a.push(k, k + m, k + 1, k + 1, k + m, k + m + 1) : a.push(k, k + m, k + m + 1, k, k + m + 1, k + 1); } return idxCache[n] = new T.BufferAttribute(new Uint16Array(a), 1);
}
function patch(x0, z0, n, step, skirt) {
  const m = n + 3, V = m * m, P = new Float32Array(V * 3), Nn = new Int8Array(V * 4), A = [0, 1, 2, 3].map(() => new Uint8Array(V * 3)), O = new Uint8Array(V); let v = 0, lo = 99, hi = -99;
  for (let j = -1; j <= n + 1; j++) for (let i = -1; i <= n + 1; i++, v++) { const ii = Math.min(n, Math.max(0, i)), jj = Math.min(n, Math.max(0, j)), sk = i !== ii || j !== jj, x = x0 + ii * step, z = z0 + jj * step, gi = Math.min(N - 1, Math.max(0, Math.round((x + HALF) / CELL))), gj = Math.min(N - 1, Math.max(0, Math.round((z + HALF) / CELL))), h = H[gj * N + gi], s = Math.max(1, step / CELL / 2 | 0), hx = H[gj * N + Math.max(0, gi - s)] - H[gj * N + Math.min(N - 1, gi + s)], hz = H[Math.max(0, gj - s) * N + gi] - H[Math.min(N - 1, gj + s) * N + gi], l = Math.hypot(hx, hz, 2 * s * CELL); lo = Math.min(lo, h); hi = Math.max(hi, h);
    P[v * 3] = x; P[v * 3 + 1] = h - (sk ? skirt : 0); P[v * 3 + 2] = z; Nn[v * 4] = hx / l * 127; Nn[v * 4 + 1] = 2 * s * CELL / l * 127; Nn[v * 4 + 2] = hz / l * 127; tintAt(x, z, 0, A, v); O[v] = AO[gj * N + gi]; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Nn, 4, true)); ['aG', 'aD', 'aS', 'aR'].forEach((k, i) => g.setAttribute(k, new T.BufferAttribute(A[i], 3, true))); g.setAttribute('aO', new T.BufferAttribute(O, 1, true)); g.setIndex(index(n)); const w = n * step; g.boundingSphere = new T.Sphere(new T.Vector3(x0 + w / 2, (lo + hi) / 2, z0 + w / 2), Math.hypot(w * .72, (hi - lo) / 2 + 1)); return g;
}
export const chunks = new Map(); let scene, far; const queue = []; export let R = 200;
export function init(sc) {
  scene = sc; makeTints();
  const o = far => ({
    key: 'ground' + far, vHead: `attribute vec3 aG,aD,aS,aR;attribute float aO;varying vec3 vG,vD,vS,vR;varying float vO;varying vec3 vNo;uniform vec2 uFarR;`, uniforms: { uFarR: { value: far ? farR : new T.Vector2(0, 0) } },
    vPos: `vG=aG;vD=aD;vS=aS;vR=aR;vO=aO;vNo=normal;` + (far ? `{float d=length(position.xz-uMe.xz);transformed.y-=smoothstep(uFarR.x,uFarR.x-24.,d)*14.;}` : ''),
    fHead: `varying vec3 vG,vD,vS,vR;varying float vO;varying vec3 vNo;uniform sampler2D uHt;${TRAIL_GL}`,
    fCol: `vec3 N0=normalize(vNo);float hY=vWP.y;vec2 p=vWP.xz;float n1=vn(p*.09),n2=vn(p*.55+3.),n3=vn(p*2.3+9.),n4=${far ? '.5' : 'vn(p*9.)'};
      float sl=1.-N0.y;float grass=smoothstep(1.,2.2,hY+(n2-.5)*1.4+(n1-.5)*1.5);
      vec3 g=mix(vG,vD,smoothstep(.3,.75,n1*.65+n2*.35));g*=.72+.40*n3*.6+.34*n4*.6+.1;
      vec3 s=vS*(.90+.13*n2+.10*n4);${far ? '' : `float rip=sin((p.x*.8+p.y*.45+n1*7.+n2*1.6)*4.6);s*=1.+rip*.045*smoothstep(3.,-1.,hY)*(1.-smoothstep(.02,.16,sl));s*=1.-.35*step(.93,n4)*step(.6,n2);`}
      vec3 c=mix(s,g,grass);float snow=smoothstep(29.,33.,hY+n1*5.+n2*2.);c=mix(c,vec3(.86,.91,.97)*(.93+.1*n4),snow*(1.-smoothstep(.3,.5,sl)));
      float rk=smoothstep(.13,.27,sl+(n2-.5)*.09+(n3-.5)*.05);float st=vn(vec2(hY*1.7+n1*3.,n1*2.))*.55+vn(vec2(hY*6.,p.x*.4+p.y*.4))*.45;vec3 r=vR*(.58+.62*st)*(.85+.3*n4);c=mix(c,r,rk);
      ${'float tr=trail(p)+(n2-.5)*1.1+(n3-.5)*.5;c=mix(c,vec3(.74,.60,.40)*(.82+.22*n3+.16*n4),smoothstep(2.1,1.1,tr)*.94);'}
      diffuseColor.rgb=c*(.40+.95*vO);`,
  });
  mat = sea(new T.MeshLambertMaterial(), o(false)); farMat = sea(new T.MeshLambertMaterial(), o(true)); U.uHt && 0;
  const cells = 128, st = (2 * HALF) / cells; const parts = []; // whole world, coarse
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const m = new T.Mesh(patch(-HALF + a * 64 * st, -HALF + b * 64 * st, 64, st, 6), farMat); m.boundingSphere = m.geometry.boundingSphere; m.renderOrder = 2; scene.add(m); parts.push(m); } far = parts;
}
const farR = new T.Vector2(150, 0);
export function setRange(r) { R = r; farR.x = r - 46; }
// Keep detailed patches around (x,z). budget: patches to build this frame
export function update(x, z, budget = 1) {
  const S = CH * CELL, cx = Math.floor((x + HALF) / S), cz = Math.floor((z + HALF) / S), n = Math.ceil(R / S); let pend = 0; queue.length = 0;
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const a = cx + i, b = cz + j; if (a < 0 || b < 0 || a >= 24 || b >= 24) continue; const mx = a * S - HALF + S / 2, mz = b * S - HALF + S / 2, d = Math.max(0, Math.hypot(mx - x, mz - z) - S * .7); if (d > R) continue; const lod = d < 46 ? 1 : d < 120 ? 2 : 4, k = a * 100 + b, c = chunks.get(k); if (!c || c.lod !== lod && !(c.lod < lod && d < (lod === 2 ? 60 : 134))) queue.push([d + (c ? 60 : 0), a, b, lod, k]); if (c) c.t = tick; }
  tick++; queue.sort((p, q) => p[0] - q[0]); pend = queue.length;
  for (let q = 0; q < Math.min(budget, queue.length); q++) { const [, a, b, lod, k] = queue[q], old = chunks.get(k), g = patch(a * S - HALF, b * S - HALF, CH / lod, CELL * lod, 1.2 * lod); if (old) { old.mesh.geometry.dispose(); old.mesh.geometry = g; old.lod = lod; old.t = tick; } else { const m = new T.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 1; scene.add(m); chunks.set(k, { mesh: m, lod, t: tick }); } }
  if (tick % 30 === 0) for (const [k, c] of chunks) if (tick - c.t > 40) { scene.remove(c.mesh); c.mesh.geometry.dispose(); chunks.delete(k); }
  return pend;
} let tick = 1;
