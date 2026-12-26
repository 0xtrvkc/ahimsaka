// The background worker: shapes the places and obstacles and sings the verse, so the page itself never stalls.
import { PLACES, mapData } from './maps.js';
import { KIND, obstacleData } from './obstacles.js';
import { chant } from './chant.js';
const bufs = (o, s = new Set()) => { if (ArrayBuffer.isView(o)) s.add(o.buffer); else if (o && typeof o === 'object') for (const v of Object.values(o)) bufs(v, s); return s; };
const send = (kind, id, v, d) => postMessage({ kind, id, v, d }, [...bufs(d)]);
postMessage({ kind: 'hello' });
const place = k => { for (let v = 0; v < 3; v++) send('map', k, v, mapData(PLACES[k], v)); };
place(0); for (const id of Object.keys(KIND)) send('thing', id, 0, obstacleData(id)); place(1);
send('verse', 0, 0, await chant(110, () => {}));
for (let k = 2; k < PLACES.length; k++) place(k);
postMessage({ kind: 'done' });
