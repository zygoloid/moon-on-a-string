// Buildings, boats, bells and small things. Each is one mesh, made once.
import { T, U, sea } from './gfx.js'; import { shape } from './shapes.js'; import { shapeJob } from './creature.js'; import { hatSpot } from './people.js';
const cache = {}; let mat;
export function material() { return mat || (mat = sea(new T.MeshLambertMaterial({ vertexColors: true }), { key: 'prop', vHead: 'attribute float fur;varying float vF;varying vec3 vNw;', vPos: 'vF=fur;vNw=normalize(mat3(modelMatrix)*normal);', fHead: 'varying float vF;varying vec3 vNw;', fEnd: `{vec3 V=normalize(cameraPosition-vWP),N=normalize(vNw),H=normalize(uSun+V);if(vF>3.){gl_FragColor.rgb=diffuseColor.rgb*(.9+1.1*uNight+.15*sin(uTime*3.+vWP.x));}else if(vF>1.2){float sp=pow(max(dot(N,H),0.),50.);gl_FragColor.rgb+=(uSunC*sp*.8+skyCol(reflect(-V,N))*(.05+.35*pow(1.-max(dot(N,V),0.),4.)))*(vF-1.)*1.1;}}` })); }
export function geo(id, o = {}) { const k = id + JSON.stringify(o); return cache[k] || (cache[k] = toGeo(shape(id, o))); }
function toGeo(m) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(m.nor, 3)); g.setAttribute('color', new T.BufferAttribute(m.col, 3)); g.setAttribute('fur', new T.BufferAttribute(m.fur, 1)); g.setIndex(new T.BufferAttribute(m.idx, 1)); g.computeBoundingSphere(); return g; }
export function warm(id, o = {}) { const k = id + JSON.stringify(o); if (cache[k]) return true; if (!going.has(k)) { going.add(k); shapeJob(id, o, m => { if (!cache[k]) cache[k] = m ? toGeo(m) : geo(id, o); }); } return false; } // made in the background: true once it is ready
const going = new Set();
export const sized = (id, o = {}) => LOW[id] && !o.res ? { ...o, res: LOW[id] } : o;
const LOW = { snug: 17, bun: 13, jelly: 13, mound: 14, boulder: 17, dock: 14, landing: 14, poolrock: 17, boathouse: 18, stall: 20, chest: 20, raft: 14, bottle: 20, berg: 20, bench: 18, toadstool: 20, castle: 24, snowman: 20, scallop: 30, vent: 17, gamepost: 24, marsh: 14, telescope: 22 };
export function make(id, o = {}) { o = sized(id, o); const m = new T.Mesh(geo(id, o), material()); m.castShadow = true; m.receiveShadow = true; return m; }
export function putHat(c, hat) { // c: Creature
  if (c.hatMeshes) for (const h of c.hatMeshes) h.removeFromParent(); c.hatMeshes = []; if (!hat) return; for (const f of ['land', 'sea']) { const s = hatSpot(c.id, f), b = c.body(f).b.head; if (!s || !b) continue; const h = make(hat); h.position.set(...s.p); h.scale.setScalar(s.s * 1.05); h.receiveShadow = false; b.add(h); c.hatMeshes.push(h); }
}
export { PROPS, HATIDS } from './shapes.js';
