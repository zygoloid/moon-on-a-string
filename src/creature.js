// A living Flipkin: mesh loading, fur, bones and every way they move.
import { T, U, sea } from './gfx.js';
import { build } from './mesher.js';
import { MODELS } from './models.js';
import { spec, defOf, SPLAY } from './people.js';
const cache = new Map(), waiting = new Map(); let worker = null, jobId = 0;
function startWorker() {
  try {
    if (typeof Worker === 'undefined') return; worker = new Worker(new URL('./meshworker.js', import.meta.url), { type: 'module' });
    worker.onmessage = e => { const { key, mesh, err } = e.data, w = waiting.get(key) || []; waiting.delete(key); if (err) console.error('mesh', key, err); if (jobs.has(key)) { const f = jobs.get(key); jobs.delete(key); f(err ? null : mesh); return; } const g = err ? null : finish(key, mesh); w.forEach(f => f(g)); };
    worker.onerror = e => { e.preventDefault?.(); worker = null; for (const [k, f] of [...jobs]) { jobs.delete(k); f(null); } for (const [key, fs] of [...waiting]) { waiting.delete(key); const [id, form, q] = key.split('|'); setTimeout(() => { const g = make(id, form, +q); fs.forEach(f => f(g)); }, 0); } };
  } catch (e) { worker = null; }
}
const jobs = new Map(); export function shapeJob(id, prop, f) { if (!worker) return f(null); const key = 'p' + jobId++; jobs.set(key, f); worker.postMessage({ key, id, prop }); } // a small thing, modelled in the background
function toGeo(m) {
  const g = new T.BufferGeometry(), A = (a, n, N) => new T.BufferAttribute(a, n, N);
  g.setAttribute('position', A(m.pos, 3)); g.setAttribute('normal', A(m.nor, 3)); g.setAttribute('color', A(m.col, 3)); g.setAttribute('fur', A(m.fur, 1)); g.setAttribute('skinIndex', A(m.si, 4)); g.setAttribute('skinWeight', A(m.sw, 4)); g.setIndex(A(m.idx, 1)); g.userData.box = m.box; const b = m.box;
  g.boundingSphere = new T.Sphere(new T.Vector3(0, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2), Math.hypot(b.x1, b.y1 - b.y0, b.z1 - b.z0) * .7 + .1); g.boundingBox = new T.Box3(new T.Vector3(-b.x1, b.y0, b.z0), new T.Vector3(b.x1, b.y1, b.z1)); return g;
}
function finish(key, mesh) { const g = toGeo(mesh); cache.set(key, g); return g; }
function make(id, form, q) { const key = id + '|' + form + '|' + q; return cache.get(key) || finish(key, build(spec(id, form), q)); }
export function geo(id, form, q, cb) {
  const key = id + '|' + form + '|' + q, g = cache.get(key); if (g) { cb(g); return g; }
  if (!worker) { const g2 = make(id, form, q); cb(g2); return g2; }
  if (waiting.has(key)) waiting.get(key).push(cb); else { waiting.set(key, [cb]); worker.postMessage({ key, id, form, q }); }
}
startWorker();
export const meshStats = () => ({ cached: cache.size, waiting: waiting.size, worker: !!worker });
// ---------- fur and scales ----------
function creatureMat(shell) {
  const m = new T.MeshLambertMaterial({ vertexColors: true });
  if (shell) { m.transparent = false; }
  const uniforms = { uMorph: { value: 0 }, uR: { value: .35 }, uC: { value: new T.Vector3(0, .3, 0) }, uHue: { value: new T.Vector3(1, 1, 1) }, uGlow: { value: new T.Vector3(0, 0, 0) }, uShell: { value: shell || 0 }, uFlash: { value: 0 }, uMoonlit: { value: 0 }, uSkinWet: { value: 0 }, uSee: { value: 0 } };
  m.userData.u = uniforms;
  sea(m, {
    key: shell ? 'fur' : 'crit', uniforms, wet: false,
    vHead: `attribute float fur;varying float vFur;varying vec3 vR;varying vec3 vNw;uniform float uMorph,uR,uShell;uniform vec3 uC;`,
    vPos: `vFur=fur;vR=position;${shell ? 'transformed+=normal*uShell*.019*min(fur,1.)*step(fur,1.05);' : ''}`,
    vWorld: `if(uMorph>0.){vec3 c=(modelMatrix*vec4(uC,1.)).xyz;vec3 dd=wp-c;float l=length(dd)+1e-4;float s=length(modelMatrix[0].xyz);float wob=1.+.06*sin(dd.y*14./s+uTime*22.);wp=c+mix(dd,dd/l*uR*s*wob,uMorph);}vNw=normalize(mat3(modelMatrix)*objectNormal);`,
    fHead: `varying float vFur;varying vec3 vR;varying vec3 vNw;uniform float uMorph,uShell,uFlash,uMoonlit,uSkinWet,uSee;uniform vec3 uHue,uGlow;
float fn3(vec3 p){return (vn(p.xy)+vn(p.yz+7.)+vn(p.zx+3.))/3.;}`,
    fCol: `if(uSee>0.){vec3 a=vWP-cameraPosition,b=uMe+vec3(0.,.9,0.)-cameraPosition;float t=dot(a,b)/dot(b,b),r=mix(.2,.8,t),k=1.-smoothstep(.5,1.6,length(a));if(t>0.&&t<.88)k=max(k,1.-smoothstep(r*.7,r*1.3,length(a-b*t)));if(k>0.&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*.998+.001<k)discard;}` + (shell ? `{float s=vn(vR.xy*230.+vR.z*140.)*.5+vn(vR.zy*230.+vR.x*140.)*.5;if(vFur>1.05||s<.30+uShell*.42)discard;diffuseColor.rgb*=.78+uShell*.42;}` : '') +
      `diffuseColor.rgb*=uHue;if(uMoonlit>0.&&vFur<1.9){float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.16,.2,.42),vec3(.85,.93,1.15),smoothstep(.02,.75,l)),uMoonlit);}
       if(vFur<1.12){float st=vn(vec2(vR.x*46.+vR.y*20.,vR.z*18.+vR.y*50.))*.6+vn(vR.xz*90.+vR.y*70.)*.4;diffuseColor.rgb*=.84+.32*st;}`,
    fEnd: `{vec3 V=normalize(cameraPosition-vWP);vec3 N=normalize(vNw);float nv=max(dot(N,V),0.);float f=1.-nv;vec3 c=gl_FragColor.rgb;vec3 H=normalize(uSun+V);
      if(vFur>2.9&&vFur<3.5){c=vec3(1.5)*max(uSunC.g,.45);}
      else if(vFur>=3.5){c=diffuseColor.rgb*(1.1+.35*sin(uTime*2.4))*1.5;}
      else if(vFur>1.9){float sp=pow(max(dot(N,H),0.),90.);c+=uSunC*sp*.8+skyCol(reflect(-V,N))*(.04+.3*pow(f,3.));}
      else if(vFur>1.12){if(abs(vFur-1.2)<.02)c+=diffuseColor.rgb*(uSunC*.42+uSkyH*.12);float sp=pow(max(dot(N,H),0.),38.);c+=uSunC*sp*.42*(vFur-.7)+skyCol(reflect(-V,N))*(.03+.32*pow(f,4.))*(vFur-.6);}
      else {if(abs(vFur-.9)<.01)c+=diffuseColor.rgb*uSunC*.3;c+=diffuseColor.rgb*(uSkyH*.55+uSunC*.35)*pow(f,2.6)*.95;c+=uSunC*pow(max(dot(N,H),0.),14.)*.10*uSkinWet;}
      c+=uGlow*(.25+f*1.1)+vec3(1.)*uFlash*.7;
      if(uMorph>0.){vec3 w=mix(uSeaS*1.3,vec3(.85,.97,1.)*max(uSunC.g,.3),pow(f,2.));w+=pow(max(dot(N,H),0.),60.)*uSunC;c=mix(c,w,smoothstep(.25,.95,uMorph)*.9);}
      gl_FragColor.rgb=c;}`,
  }); return m;
}
const boneSpec = new Map();
const rigInfo = (id, form) => { const k = id + form; let b = boneSpec.get(k); if (!b) { const s = spec(id, form); b = { bones: s.bones, rig: s.rig }; boneSpec.set(k, b); } return b; };
const lerp = (a, b, t) => a + (b - a) * t, S = Math.sin, C = Math.cos, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
class Body { // one form of a creature
  constructor(id, form, mat, q) {
    const info = rigInfo(id, form); this.rig = info.rig; this.id = id; this.form = form; this.b = {}; this.list = []; const pos = {};
    for (const [n, par, p] of info.bones) { const b = new T.Bone(); b.name = n; const pp = par ? pos[par] : [0, 0, 0]; b.position.set(p[0] - pp[0], p[1] - pp[1], p[2] - pp[2]); b.userData.p0 = b.position.clone(); pos[n] = p; if (par) this.b[par].add(b); this.b[n] = b; this.list.push(b); }
    this.group = new T.Group(); this.group.add(this.b.root); this.group.updateMatrixWorld(true); this.skel = new T.Skeleton(this.list); this.mat = mat; this.shells = []; this.pos = pos;
    this.legs = Object.keys(this.b).filter(n => /^leg.[LR]$/.test(n)); this.arms = Object.keys(this.b).filter(n => /^arm\d$/.test(n));
  }
  setGeo(g) {
    if (!g) return; if (this.mesh) { this.mesh.geometry = g; for (const s of this.shells) s.geometry = g; } else { this.mesh = new T.SkinnedMesh(g, this.mat); this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.bind(this.skel, new T.Matrix4()); this.mesh.frustumCulled = true; this.group.add(this.mesh); }
    this.box = g.userData.box; this.mesh.boundingSphere = g.boundingSphere.clone(); this.mesh.boundingSphere.radius *= 1.35; this.mesh.boundingBox = g.boundingBox;
    const u = this.mat.userData.u; this.mr = Math.max(.24, (this.box.y1 - this.box.y0) * .32); this.mc = (this.box.y0 + this.box.y1) / 2;
  }
  furry(n) { // closer looks get real strands
    if (!this.mesh || n === this.shells.length) return; while (this.shells.length > n) this.group.remove(this.shells.pop());
    for (let i = this.shells.length; i < n; i++) { const m = creatureMat((i + 1) / n), u = m.userData.u, u0 = this.mat.userData.u; for (const k in u) if (k !== 'uShell') u[k] = u0[k]; const s = new T.SkinnedMesh(this.mesh.geometry, m); s.bind(this.skel, new T.Matrix4()); s.boundingSphere = this.mesh.boundingSphere; s.receiveShadow = true; this.shells.push(s); this.group.add(s); }
    this.shells.forEach((s, i) => s.material.userData.u.uShell.value = (i + 1) / n);
  }
}
export class Creature {
  // look: {hue:[r,g,b], size, lit}
  constructor(id, look = {}, q = .8) {
    this.hang = id === 'echo' || /:(long|down):/.test(id); // hair that hangs streams out behind; bunches and puffs tip back
    this.id = id; this.look = look; this.group = new T.Group(); this.mat = creatureMat(0); const u = this.u = this.mat.userData.u; if (look.hue) u.uHue.value.fromArray(look.hue); u.uMoonlit.value = look.lit ? 1 : 0;
    this.def = defOf(id); if (this.def.glow) { const c = new T.Color(this.def.glow); this.glow = c; }
    this.bodies = {}; this.form = 'land'; this.want = 'land'; this.morph = 0; this.t = Math.random() * 100; this.phase = Math.random() * 6; this.v = 0; this.turn = 0; this.blink = 1 + Math.random() * 3; this.mood = 'idle'; this.moodT = 0; this.lookAt = null; this.hy = 0; this.hx = 0; this.act = null; this.q = q; this.fur = 0; this.air = 0; this.grown = look.grown ?? 1; this.sq = 0; this.sv = 0;
  }
  body(form = this.form) {
    let b = this.bodies[form]; if (!b) { b = this.bodies[form] = new Body(this.id, form, this.mat); b.group.visible = false; this.group.add(b.group); if (this.q > .6) geo(this.id, form, .5, g => { if (!b.mesh) { b.setGeo(g); this.fit(form); } }); geo(this.id, form, this.q, g => { b.setGeo(g); this.fit(form); if (this.fur) b.furry(this.fur); }); }
    return b;
  }
  preload() { this.body('land'); this.body('sea'); return this; }
  ready() { return !!this.body().mesh; }
  fit(form) { const b = this.bodies[form]; if (!b || !b.box) return; const d = this.def, sz = this.szs?.[d.hover ? 'sea' : form] || this.look.size || 1, k = form === 'land' && !d.hover ? d.h / (b.box.y1 - Math.max(0, b.box.y0)) : d.sl / (b.box.z1 - b.box.z0); b.k = k * sz; b.group.scale.setScalar(b.k); this.top = form === this.form ? (form === 'land' ? b.box.y1 * b.k : b.box.y1 * b.k) : this.top; }
  height() { const b = this.bodies[this.form]; return b && b.box ? b.box.y1 * b.k + this.up(b) : .6; }
  up(b) { return this.def.hover && b.form === 'land' && !this.flat ? .36 + .21 * b.k : 0; } // a sky whale floats, with her tummy just clear of the grass
  length() { const b = this.bodies[this.form]; return b && b.box ? (b.box.z1 - b.box.z0) * b.k : .8; }
  setForm(f, now) { if (f === this.want) return false; this.want = f; this.body(f); if (now) { this.form = f; this.morph = 0; } return true; }
  setFur(n) { this.fur = n; for (const f in this.bodies) this.bodies[f].furry(n); }
  play(act, dur = 1) { this.act = act; this.at = 0; this.ad = dur; }
  bump(v) { this.sv += v; }
  // dt seconds, v speed m/s, turn rate, look: world position or null
  update(dt, o = {}) {
    this.t += dt; const u = this.u, v = this.v = lerp(this.v, o.v || 0, 1 - Math.exp(-dt * 9)); this.turn = lerp(this.turn, clamp(o.turn || 0, -3, 3), 1 - Math.exp(-dt * 6));
    if (this.want !== this.form) { this.morph += dt * 4.2; if (this.morph >= 1 && this.body(this.want).mesh) { this.form = this.want; this.morph = 1; this.sv += 3; this.onflip && this.onflip(this.form); } this.morph = Math.min(this.morph, 1); } else if (this.morph > 0) this.morph = Math.max(0, this.morph - dt * 3.2);
    this.sv += (-this.sq * 160 - this.sv * 11) * dt; this.sq += this.sv * dt; this.sq = clamp(this.sq, -.4, .5);
    for (const f in this.bodies) this.bodies[f].group.visible = f === this.form;
    const B = this.body(); if (!B.mesh) return; const e = this.morph, m = e * e * (3 - 2 * e); u.uMorph.value = m > .001 ? m : 0; u.uR.value = B.mr; u.uC.value.set(0, B.mc, 0); u.uSkinWet.value = this.form === 'sea' ? 1 : 0; u.uFlash.value = Math.max(0, u.uFlash.value - dt * 4);
    if (this.glow) { const g = (.12 + .5 * U.uNight.value) * (.8 + .2 * S(this.t * 2)) * (this.id === 'moon' || this.id === 'sun' ? .6 : 1); u.uGlow.value.set(this.glow.r * g, this.glow.g * g, this.glow.b * g); } else if (this.look.lit) { const g = .10 + .25 * U.uNight.value; u.uGlow.value.set(g * .5, g * .7, g); }
    const sq = this.sq; B.group.scale.set(B.k * (1 - sq * .5), B.k * (1 + sq), B.k * (1 - sq * .5)); if (this.def.hover) B.group.position.y = this.up(B) * (1 + .1 * S(this.t * 1.3));
    if (o.far && ((this.skip = (this.skip || 0) + 1) % 3)) return;
    this.pose(B, dt, v, o);
  }
  pose(B, dt, v, o) {
    const b = B.b, t = this.t, k = B.k, len = this.form === 'land' ? Math.max(.25, this.def.h * .75) : this.def.sl, act = this.act; let a = 0; // a: action progress 0..1
    if (act) { this.at += dt; a = this.at / this.ad; if (a >= 1) { this.act = null; a = 0; } } const A = this.act, bell = A ? S(a * Math.PI) : 0;
    for (const n of B.list) { n.rotation.set(0, 0, 0); n.position.copy(n.userData.p0); n.scale.setScalar(1); }
    const br = S(t * 2.1 + this.phase), run = clamp(v / (len * 5), 0, 1), move = clamp(v / (len * .8), 0, 1); this.phase += dt * (v > .02 ? clamp(v / len, .5, 9) * 3.6 / (1 + run * .7) : 0); const ph = this.phase;
    // look
    let ty = 0, tx = 0; if (o.look) { const g = B.group, w = V1.copy(o.look); this.group.worldToLocal(w); ty = clamp(Math.atan2(w.x, w.z), -1.1, 1.1); tx = clamp(-Math.atan2(w.y - (B.pos.head?.[1] || .4) * k, Math.hypot(w.x, w.z)), -.6, .6); if (w.z < -.1 * len && Math.abs(w.x) < 1e-3) ty = 0; } else { ty = S(t * .37 + this.look0()) * .35 * (1 - move) + S(t * .9) * .05; tx = S(t * .5 + 2) * .08; }
    this.hy = lerp(this.hy, ty, 1 - Math.exp(-dt * 5)); this.hx = lerp(this.hx, tx, 1 - Math.exp(-dt * 5));
    // blink
    this.blink -= dt; const cl = this.blink < .12 ? .12 : 1; if (this.blink < 0) this.blink = 1.5 + Math.random() * 4; const sleepy = this.mood === 'sleep' ? .1 : this.mood === 'happy' ? .35 : 1; for (const s of ['eyeL', 'eyeR']) if (b[s]) b[s].scale.y = Math.min(cl, sleepy);
    if (b.body) { const s = 1 + br * .012; b.body.scale.set(s, s, 1); }
    const h = b.head; if (h) { h.rotation.y = this.hy * .7; h.rotation.x = this.hx * .6; if (b.neck) { b.neck.rotation.y = this.hy * .3; b.neck.rotation.x = this.hx * .4; } h.rotation.z = S(t * .7 + 1) * .04 + (this.mood === 'curious' ? .28 * S(t * 1.3) : 0); if (this.grown < 1) h.scale.setScalar(1 + (1 - this.grown) * .9); }
    if (b.jaw) b.jaw.rotation.x = (this.mood === 'happy' ? .22 : .0) + (A === 'call' ? .5 * Math.abs(S(a * 9)) : 0) + (A === 'eat' ? .3 * Math.abs(S(a * 20)) : 0);
    this[B.rig] ? this[B.rig](b, dt, v, { ph, run, move, br, t, k, o, B }) : 0;
    // actions, on top of everything
    const r = b.root; const u1 = 1 / k;
    if (A === 'hop') { r.position.y += bell * .5 * u1 * len; r.rotation.x -= bell * .15; } if (A === 'flip') { r.position.y += bell * .9 * u1 * len; r.rotation.x -= a * a * (3 - 2 * a) * Math.PI * 2; if (this.form === 'land') { r.position.y += S(a * Math.PI) * .2; } }
    if (A === 'spin') { r.rotation.y += a * a * (3 - 2 * a) * Math.PI * 4; r.position.y += bell * .25 * u1 * len; } if (A === 'shake') r.rotation.z += S(a * 46) * .14 * (1 - a); if (A === 'lunge') { r.position.z += bell * bell * .9 * u1 * len; r.rotation.x += bell * .15; }
    if (A === 'big') { const s = 1 + bell * .35; r.scale.setScalar(s); r.rotation.z += S(a * 30) * .03; } if (A === 'hit') { r.position.z -= bell * .35 * u1 * len; r.rotation.x -= bell * .4; } if (A === 'bow') { r.rotation.x += bell * .45; if (h) h.rotation.x += bell * .5; }
    if (A === 'call' && h) { h.rotation.x -= bell * .5; } if (A === 'eat' && h && this.form === 'land') { h.rotation.x += bell * .55; if (b.neck) b.neck.rotation.x += bell * .7; } if (A === 'dance') { r.rotation.y += S(a * 19) * .5; r.position.y += Math.abs(S(a * 19)) * .16 * u1 * len; r.rotation.z += S(a * 19) * .18; }
    if (A === 'dig') { r.rotation.x += .35 * bell; if (b.legFL) { b.legFL.rotation.x = S(t * 26) * .9; b.legFR.rotation.x = -S(t * 26) * .9; } }
    if (this.mood === 'sleep') { r.rotation.z = 0; if (this.form === 'land' && b.legFL) { r.position.y -= (B.pos.legFL[1] * .42); for (const L of B.legs) b[L].rotation.x = -1.1; if (h) h.rotation.x = .5 + br * .03; } }
  }
  look0() { return this.seed || (this.seed = Math.random() * 9); }
  ears(b, amt = 0) { const t = this.t, tw = Math.max(0, S(t * 1.7 + this.look0()) - .93) * 5; if (b.earL) { b.earL.rotation.z = tw * .5 - amt * .2; b.earR.rotation.z = -tw * .2 + amt * .2; b.earL.rotation.x = -amt * .7 + S(t * 1.1) * .04; b.earR.rotation.x = -amt * .7 + S(t * 1.1 + 1) * .04; if (this.mood === 'scared') { b.earL.rotation.x = b.earR.rotation.x = -.6; } } }
  tail(b, w, amp, up = 0) { const t = this.t; ['tail1', 'tail2', 'tail3'].forEach((n, i) => { if (b[n]) { b[n].rotation.y = S(t * w - i * .8) * amp * (1 + i * .35) - this.turn * .12; b[n].rotation.x = up * (i ? .3 : 1); } }); }
  quad(b, dt, v, { ph, run, move, t }) {
    const g = run > .55; // trot, then gallop
    const amp = move * lerp(.42, .85, run), P = g ? { FL: 0, FR: .5, BL: 3.3, BR: 3.7 } : { FL: 0, FR: Math.PI, BL: Math.PI * 1.08, BR: .08 };
    for (const n in P) { const a = ph + P[n], f = S(a), l = b['leg' + n]; l.rotation.x = -f * amp; const lift = Math.max(0, C(a)) * move; b['leg' + n + '2'].rotation.x = (n[0] === 'F' ? .95 : .8) * lift * (.6 + run * .7) + (n[0] === 'B' ? -.0 : 0); }
    b.root.position.y += Math.abs(S(ph + (g ? 0 : .5))) * move * (g ? .10 : .025); b.body.rotation.x += g ? S(ph + .6) * .13 * run : 0; if (b.hips) { b.hips.rotation.x = g ? -S(ph + .6) * .16 : 0; b.hips.rotation.y = S(ph) * .05 * move; } b.body.rotation.z = S(ph) * .02 * move - this.turn * .06 * run; if (b.neck) b.neck.rotation.x += S(ph * 2 + 1) * .04 * move;
    this.ears(b, run); this.tail(b, this.mood === 'happy' ? 13 : 2.2 + v, this.mood === 'happy' ? .55 : .16 + .05 * move, S(t * .8) * .05 + run * .3);
  }
  lizard(b, dt, v, { ph, move, t }) { const w = S(ph) * move; b.body.rotation.y = w * .16; b.hips.rotation.y = -w * .32; for (const [n, p] of [['FL', 0], ['FR', Math.PI], ['BL', Math.PI], ['BR', 0]]) { b['leg' + n].rotation.y = S(ph + p) * .7 * move * (n[1] === 'L' ? 1 : -1); b['leg' + n].position.y += Math.max(0, C(ph + p)) * .03 * move; } this.tail(b, 3 + v * 4, .2 + .2 * move); this.ears(b); }
  newt(b, dt, v, { ph, move, t }) { const w = 2.4 + v * 5; b.root.position.y += S(t * 1.6) * .02; b.body.rotation.y = S(t * w) * .1; this.tail(b, w, .22 + .2 * move); for (const n of ['FL', 'FR', 'BL', 'BR']) { const s = n[1] === 'L' ? 1 : -1; b['leg' + n].rotation.z = s * (.25 + S(t * 2 + (n[0] === 'F' ? 0 : 2)) * .2); b['leg' + n].rotation.y = s * move * .8; } if (b.earL) { b.earL.rotation.y = S(t * 2.4) * .2 - move * .4; b.earR.rotation.y = -S(t * 2.4) * .2 + move * .4; } }
  frog(b, dt, v, { ph, move, t }) { const j = Math.max(0, S(ph * .8)) * move; b.root.position.y += j * .35; b.root.rotation.x = -C(ph * .8) * .35 * move; for (const s of ['L', 'R']) { const m = s === 'L' ? 1 : -1; b['legB' + s].rotation.x = j * 1.5; b['legB' + s + '2'].rotation.x = j * 1.6; b['legF' + s].rotation.x = -j * 1.1; } const c = Math.max(0, S(t * 1.4)) * (1 - move); b.jaw.scale.set(1 + c * .12, 1 + c * .7, 1 + c * .15); }
  person(b, dt, v, { ph, move, run, t, o }) {
    const sw = this.swim = lerp(this.swim || 0, o.swim ? 1 : 0, 1 - Math.exp(-dt * 7)), gl = this.gl = lerp(this.gl || 0, o.glide ? 1 : 0, 1 - Math.exp(-dt * 9)), rd = this.rd = lerp(this.rd || 0, o.ride ? 1 : 0, 1 - Math.exp(-dt * 9)), air = this.pa = lerp(this.pa || 0, o.air && !o.glide ? 1 : 0, 1 - Math.exp(-dt * 12)), pull = this.pl = lerp(this.pl || 0, o.pull ? 1 : 0, 1 - Math.exp(-dt * 8)), sit = this.st = lerp(this.st || 0, o.sit ? 1 : 0, 1 - Math.exp(-dt * 9)), aim = this.am = lerp(this.am || 0, o.aim ? 1 : 0, 1 - Math.exp(-dt * 12)), g = (1 - sw) * (1 - gl) * (1 - rd) * (1 - air);
    for (const [s, p, m] of [['L', 0, 1], ['R', Math.PI, -1]]) {
      const f = S(ph + p), k = S(t * (3 + v) + p); b['leg' + s].rotation.x = -f * (.55 + .35 * run) * move * g + sw * (.9 + k * .35) - gl * (.25 + S(t * 3 + p) * .1) - rd * 1.25 + air * (m > 0 ? -.7 : .3); b['leg' + s].rotation.z = m * rd * .55; b['leg' + s + '2'].rotation.x = Math.max(0, C(ph + p)) * (.7 + run * .7) * move * g + sw * .3 * (1 + k) + rd * 1.1 + air * .8;
      b['arm' + s + '2'].rotation.z = 0; b['arm' + s].rotation.x = f * (.5 + .5 * run) * move * g + S(t * 1.5) * .03 - gl * 2.95 - rd * .8 + sw * (-1.4 + S(t * 3.4) * .9) - air * .5; b['arm' + s].rotation.z = m * (.10 + sw * (.5 + C(t * 3.4) * .5) + air * .9 + gl * .3 + run * .1); b['arm' + s + '2'].rotation.x = -(.25 + run * .75 * move) * g - rd * .5 - sw * .3;
    }
    if (sit > .01) for (const [s, m] of [['L', 1], ['R', -1]]) { const L = b['leg' + s], L2 = b['leg' + s + '2'], A = b['arm' + s], sw2 = S(t * 2.6 + (m > 0 ? 0 : 1.9)); L.rotation.x = lerp(L.rotation.x, -1.5, sit); L.rotation.z = lerp(L.rotation.z, m * .1, sit); L2.rotation.x = lerp(L2.rotation.x, 1.25 + sw2 * .28, sit); A.rotation.x = lerp(A.rotation.x, .18, sit); A.rotation.z = lerp(A.rotation.z, m * .3, sit); } /* legs swinging, hands on the seat */
    if (pull > .01) { b.armR.rotation.x = lerp(b.armR.rotation.x, -2.7 + S(t * 3) * .1, pull); b.armR2.rotation.x *= 1 - pull; } if (aim > .01) { b.armR.rotation.x = lerp(b.armR.rotation.x, 1.0, aim); b.armR2.rotation.x = lerp(b.armR2.rotation.x, -1.6, aim); b.armL.rotation.x = lerp(b.armL.rotation.x, -1.4, aim); }
    if (this.act === 'throw') { const a = this.at / this.ad; b.armR.rotation.x = 1.2 - 3.4 * Math.min(1, a * 2.2); } if (this.act === 'wave' || this.act === 'cheer') { // up to the side, elbow bent, and down again gently
      const w = this.act === 'wave', e0 = clamp(Math.min(this.at * 4.5, (this.ad - this.at) * 4.5), 0, 1), e = e0 * e0 * (3 - 2 * e0); for (const [s, m] of w ? [['R', -1]] : [['L', 1], ['R', -1]]) { const A = b['arm' + s], F = b['arm' + s + '2']; A.rotation.x = lerp(A.rotation.x, -.25, e); A.rotation.z = lerp(A.rotation.z, m * (w ? 1.75 : 2.3 + S(t * 12) * .15), e); F.rotation.x = lerp(F.rotation.x, 0, e); F.rotation.z = e * m * (w ? .95 + S(this.at * 11) * .42 : .3); }
      if (!w) b.root.position.y += Math.abs(S(t * 11)) * .2 * e; }
    b.armL.rotation.z -= SPLAY; b.armR.rotation.z += SPLAY;
    b.root.position.y += Math.abs(S(ph)) * .045 * move * g; b.body.rotation.x = run * .22 * g + sw * 1.15 + gl * .5; if (b.head) b.head.rotation.x -= sw * .95 + gl * .35 + run * .12 * g; b.body.rotation.z = -this.turn * .05 * run; b.body.rotation.y = S(ph) * .1 * move * g; if (b.hood) b.hood.rotation.x = -run * .2 - gl * .3 + S(t * 9) * .05 * (run + gl); if (b.hair) b.hair.rotation.x = (run + gl) * (this.hang ? .3 : -.25) + S(t * 8) * .06 * (run + gl);
    if (this.mood === 'happy' && b.mouth) b.mouth.scale.set(1.35, 1.8, 1);
  }
  biped(b, dt, v, { ph, move, run, t }) { for (const [s, p] of [['L', 0], ['R', Math.PI]]) { const f = S(ph + p); b['legF' + s].rotation.x = -f * .8 * move; b['legF' + s + '2'].rotation.x = Math.max(0, C(ph + p)) * .9 * move; b['wing' + s].rotation.x = f * .7 * move + S(t * 1.3) * .06; b['wing' + s + '2'].rotation.x = -.5 * move; } b.root.position.y += Math.abs(S(ph)) * .05 * move; b.body.rotation.x = run * .3; this.tail(b, 2.4, .2, S(t) * .06); this.ears(b); }
  bird(b, dt, v, { ph, move, run, t, o }) {
    const fly = this.air = lerp(this.air, o.fly ? 1 : 0, 1 - Math.exp(-dt * 6)), W = o.glide ? .12 : 1, f = S(t * (this.def.h < .7 ? 17 : 8.5)) * W; const fold = 1 - fly, flap = this.act === 'call' || this.mood === 'happy' ? .35 * Math.abs(S(t * 14)) : 0;
    for (const [s, m] of [['L', 1], ['R', -1]]) { const w = b['wing' + s], w2 = b['wing' + s + '2']; w.rotation.order = 'YZX'; w.rotation.y = m * fold * 1.42; w.rotation.z = m * (fly * (f * .85 + .1) + fold * (flap - .12)); w.rotation.x = -fold * 1.4 * (1 - flap); w.scale.x = 1 - fold * .25; w2.rotation.z = m * (fly * S(t * (this.def.h < .7 ? 17 : 8.5) - .9) * .5 * W);  const l = b['legF' + s], p = m > 0 ? 0 : Math.PI; l.rotation.x = -S(ph * 1.2 + p) * .75 * move * fold + fly * 1.1; b['legF' + s + '2'].rotation.x = Math.max(0, C(ph * 1.2 + p)) * 1.0 * move * fold; }
    b.root.position.y += fly * -f * .05 + Math.abs(S(ph * 1.2)) * .03 * move * fold; b.body.rotation.x = fly * .35; if (b.head) { b.head.rotation.x -= fly * .3; b.head.position.z += S(ph * 2.4) * .025 * move * fold; } if (b.tail1) { b.tail1.rotation.x = -fly * .1 + S(t * 1.1) * .05; b.tail1.rotation.y = -this.turn * .2; }
  }
  bug(b, dt, v, { t, o }) { const w = this.id === 'butter' ? 11 : this.id === 'bat' ? 13 : 30, f = S(t * w); for (const [s, m] of [['L', 1], ['R', -1]]) { b['wing' + s].rotation.z = m * (f * .85 + .1); b['wing' + s + '2'].rotation.z = m * S(t * w - .8) * .45; if (b['ear' + s]) b['ear' + s].rotation.z = -m * S(t * 1.9) * .1; } b.root.position.y += .12 - f * .025 + S(t * 1.7) * .06; b.root.rotation.x = clamp(v * .06, 0, .4); b.root.rotation.z = -this.turn * .12; if (b.tail1) b.tail1.rotation.x = -.1 + S(t * 2) * .12; }
  fish(b, dt, v, { t, move }) { const w = 3 + Math.min(v, 6) * 2.6, a = .1 + .16 * move; b.root.position.y += S(t * 1.3) * .025; b.root.rotation.y = S(t * w) * a * .35; if (b.head) b.head.rotation.y = this.hy * .25 - S(t * w + .5) * a * .5; ['tail1', 'tail2', 'tail3'].forEach((n, i) => { if (b[n]) b[n].rotation.y = S(t * w - .7 * (i + 1)) * a * (1.1 + i * .7) - this.turn * .1; }); this.fins(b, t); b.root.rotation.z = -this.turn * .1; if (b.earL) { b.earL.rotation.z = S(t * 2) * .1; b.earR.rotation.z = -S(t * 2) * .1; } }
  fins(b, t) { if (b.finL) { b.finL.rotation.z = S(t * 3.4) * .3; b.finR.rotation.z = -S(t * 3.4) * .3; b.finL.rotation.y = S(t * 3.4 + 1) * .25; b.finR.rotation.y = -S(t * 3.4 + 1) * .25; } }
  whale(b, dt, v, { t, move }) { const w = 1.8 + Math.min(v, 7) * 1.3, a = .09 + .16 * move; b.root.position.y += S(t * 1.1) * .03; b.root.rotation.x = S(t * w) * a * .3; ['tail1', 'tail2', 'tail3'].forEach((n, i) => { if (b[n]) { b[n].rotation.x = S(t * w - .7 * (i + 1)) * a * (1.2 + i * .7); b[n].rotation.y = -this.turn * .1; } }); if (b.head) { b.head.rotation.y = this.hy * .25; } this.fins(b, t * .6); b.root.rotation.z = -this.turn * .1; }
  seal(b, dt, v, q) { this.whale(b, dt, v, q); if (b.head) b.head.rotation.y = this.hy * .6; const f = S(q.t * (1.5 + v)) * .5; b.finL.rotation.z = f; b.finR.rotation.z = -f; }
  turtle(b, dt, v, { t }) { const f = S(t * (1.5 + v * .8)); b.root.position.y += S(t * 1.2) * .03; b.finL.rotation.z = f * .55; b.finR.rotation.z = -f * .55; b.finL.rotation.y = -C(t * (1.5 + v * .8)) * .3; b.finR.rotation.y = C(t * (1.5 + v * .8)) * .3; b.legBL.rotation.y = f * .3; b.legBR.rotation.y = -f * .3; b.root.rotation.z = -this.turn * .12; }
  ray(b, dt, v, { t }) { const w = 2 + v * .7, f = S(t * w), g = S(t * w - 1); b.root.position.y += -f * .05; b.wingL.rotation.z = f * .42 + .06; b.wingR.rotation.z = -f * .42 - .06; b.wingL2.rotation.z = g * .5; b.wingR2.rotation.z = -g * .5; this.tail(b, 1.6, .12); b.root.rotation.z = -this.turn * .15; }
  seahorse(b, dt, v, { t, move }) { b.root.position.y += S(t * 1.5) * .05; b.root.rotation.x = move * .35; b.fin.rotation.y = S(t * 22) * .3; b.tail1.rotation.x = S(t * 1.2) * .1; b.tail2.rotation.x = S(t * 1.2 - .7) * .16; b.tail3.rotation.x = S(t * 1.2 - 1.4) * .2 - .1; b.finL.rotation.y = S(t * 24) * .35; b.finR.rotation.y = -S(t * 24) * .35; }
  octo(b, dt, v, { t, move }) { const p = S(t * (2 + v)); b.root.position.y += p * .05; b.earL.rotation.z = p * .5; b.earR.rotation.z = -p * .5; b.head.scale.y *= 1 + p * .04; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39, q = b['arm' + i], c = p * .35 + S(t * 1.3 + i) * .08; q.rotation.x = -C(a) * c; q.rotation.z = S(a) * c; } b.root.rotation.x = move * .3; }
  star(b, dt, v, { t }) { b.root.rotation.z = S(t * .8) * .25; b.root.position.y += S(t * 1.2) * .04; for (let i = 0; i < 5; i++) { const q = b['arm' + i], a = i / 5 * 6.283; q.rotation.x = C(a) * S(t * 1.7 + i * 1.3) * .22; q.rotation.y = -S(a) * S(t * 1.7 + i * 1.3) * .22; } }
  float(b, dt, v, { t }) { b.root.position.y += S(t * 1.3) * .05; b.body.rotation.y = S(t * .6) * .2; b.body.rotation.z = S(t * .9) * .1; const s = 1 + S(t * 2.6) * .025; b.body.scale.setScalar(s); if (v > .1) b.root.rotation.x += v * .05; }
  slug(b, dt, v, { t }) { const w = S(t * 2 + 0); b.root.position.y += S(t * 1.2) * .03; b.body.scale.z = 1 + w * .035; b.body.scale.y = 1 - w * .03; if (b.tail1) b.tail1.rotation.y = S(t * 1.4) * .2; if (b.finL) { b.finL.rotation.z = S(t * 2.6) * .4 + .1; b.finR.rotation.z = -S(t * 2.6) * .4 - .1; } if (b.earL) { b.earL.rotation.z = S(t * 1.6) * .12; b.earR.rotation.z = -S(t * 1.6 + .6) * .12; b.earL.rotation.x = S(t * 1.1) * .1; } }
  shrimp(b, dt, v, { t }) { b.root.position.y += S(t * 2.2) * .05; b.root.rotation.x = S(t * 1.1) * .1; b.finL.rotation.z = S(t * 9) * .3; b.finR.rotation.z = -S(t * 9) * .3; b.finL.rotation.x = C(t * 9) * .2; b.finR.rotation.x = C(t * 9) * .2; ['tail1', 'tail2', 'tail3'].forEach((n, i) => b[n].rotation.x = S(t * 2.2 - i * .7) * .16); if (b.earL) b.earL.rotation.y = S(t * 1.5) * .2; }
  legsWave(b, B, v, ph, t, amp = .45) { for (const n of B.legs) { const i = 'ABCD'.indexOf(n[3]), s = n[4] === 'L' ? 1 : -1, a = ph * 1.3 + i * 1.57 + (s > 0 ? 0 : Math.PI), m = clamp(v * 2, 0, 1); b[n].rotation.y = S(a) * amp * m; b[n].rotation.z = s * (Math.max(0, C(a)) * .4 * m + S(t * 1.6 + i) * .03); } }
  spider(b, dt, v, { ph, t, B }) { this.legsWave(b, B, v, ph, t); b.root.position.y += S(t * 3) * .008; b.tail1.rotation.x = S(t * 1.6) * .07; if (this.mood === 'happy') { b.legAL.rotation.z = .8 + S(t * 9) * .3; b.legAR.rotation.z = -.8 - S(t * 9 + 1) * .3; } }
  crab(b, dt, v, { ph, t, B }) { this.legsWave(b, B, v, ph, t, .35); b.root.position.y += S(t * 1.6) * .02; if (b.armL) { b.armL.rotation.y = S(t * 1.8) * .2; b.armR.rotation.y = -S(t * 1.8 + 1) * .2; b.armL.rotation.x = S(t * 1.3) * .12; } if (b.finL) { b.finL.rotation.x = S(ph * 1.4) * .4 + S(t * 5) * .08; b.finR.rotation.x = -S(ph * 1.4) * .4 - S(t * 5) * .08; } if (b.earL) { b.earL.rotation.y = S(t * 2) * .15; b.earR.rotation.y = -S(t * 2.3) * .15; } this.tail(b, 1.5, .06); }
  tardi(b, dt, v, { ph, t, B, move }) { for (const n of B.legs) { const i = 'ABCD'.indexOf(n[3]), s = n[4] === 'L' ? 1 : -1, a = t * (2 + v * 2) + i * .9 + (s > 0 ? 0 : Math.PI); b[n].rotation.x = S(a) * .4; b[n].rotation.z = s * C(a) * .15; } b.root.position.y += S(t * 1.1) * .06; b.root.rotation.z = S(t * .7) * .08; b.jaw.scale.setScalar(1 + S(t * 3) * .05); }
  dispose() { this.group.removeFromParent(); for (const f in this.bodies) this.bodies[f].skel.dispose(); }
}
const V1 = new T.Vector3();
