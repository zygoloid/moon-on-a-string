import { build } from './mesher.js';
import { spec } from './people.js';
import { shape } from './shapes.js';
onmessage = e => { const { key, id, form, q, prop } = e.data; try { const m = prop ? shape(id, prop) : build(spec(id, form), q); postMessage({ key, mesh: m }, [m.pos.buffer, m.nor.buffer, m.col.buffer, m.fur.buffer, m.si.buffer, m.sw.buffer, m.idx.buffer]); } catch (err) { postMessage({ key, err: String(err) }); } };
