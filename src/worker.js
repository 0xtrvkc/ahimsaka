// The background worker: shapes the places and obstacles and sings the verse, so the page itself never stalls.
import { PLACES, mapData } from './maps.js';
import { SHAPES, obstacleData } from './obstacles.js';
import { chant } from './chant.js';
const bufs = (o, s = new Set()) => { if (ArrayBuffer.isView(o)) s.add(o.buffer); else if (o && typeof o === 'object') for (const v of Object.values(o)) bufs(v, s); return s; };
const send = (kind, id, v, d) => postMessage({ kind, id, v, d }, [...bufs(d)]);
postMessage({ kind: 'hello' });
const place = k => { for (let v = 0; v < 3; v++) send('map', k, v, mapData(PLACES[k], v)); };
place(0); const things = v => { for (const id in SHAPES) if (v < SHAPES[id]) send('thing', id, v, obstacleData(id, v)); };
things(0); place(1); for (let v = 1; v < 6; v++) things(v);
send('verse', 0, 0, await chant(110, () => {}));
for (let k = 2; k < PLACES.length; k++) place(k);
postMessage({ kind: 'done' });
