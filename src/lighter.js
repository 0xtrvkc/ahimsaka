// Lighter versions of a shape, for phones. A far-off house is a few pixels wide, so it should not cost thirty thousand triangles.
// Every version is only a shorter list of corners into the same points, kept behind the full one in the same index, so it costs next to no memory.
import * as THREE from 'three';

/** Pulls all points in one small box together, and drops the triangles that vanish. whole: also keeps the thin slivers between two boxes, so cloth and skin never show gaps. shape: only the outline matters (for shadows). */
function clump(P, N, K, kw, ix, cell, shape, whole) {
  const n = P.length / 3, cells = new Map(), key = new Float64Array(n), inv = 1 / cell; let ks = 1; if (K) { let m = 0; for (let i = 0; i < K.length; i++) if (K[i] > m) m = K[i]; ks = (kw === 2 ? 15.99 : 3.99) / (m || 1); }
  for (let i = 0; i < n; i++) {
    const k = ((Math.floor(P[i * 3] * inv) + 4096) * 8192 + Math.floor(P[i * 3 + 1] * inv) + 4096) * 8192 + Math.floor(P[i * 3 + 2] * inv) + 4096; key[i] = k;
    let c = cells.get(k); if (!c) cells.set(k, c = { x: 0, y: 0, z: 0, n: 0, l: new Map() }); c.x += P[i * 3]; c.y += P[i * 3 + 1]; c.z += P[i * 3 + 2]; c.n++;
  }
  const to = new Uint32Array(n), w = N.length / n;
  const side = shape ? () => 0 : i => { const x = N[i * w], y = N[i * w + 1], z = N[i * w + 2], a = Math.abs(x), b = Math.abs(y), c = Math.abs(z), s = a > b && a > c ? (x > 0 ? 0 : 1) : b > c ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5; if (!K) return s; const W = K.length / n; return kw === 2 ? s + 6 * (Math.floor(K[i * W] * ks) + 16 * Math.floor(K[i * W + 1] * ks)) : s + 6 * (Math.floor(K[i * W] * ks) + 4 * Math.floor(K[i * W + 1] * ks) + 16 * Math.floor(K[i * W + 2] * ks)); };
  const kind = new Uint32Array(n);
  for (let i = 0; i < n; i++) { const c = cells.get(key[i]), s = kind[i] = side(i), d = (P[i * 3] - c.x / c.n) ** 2 + (P[i * 3 + 1] - c.y / c.n) ** 2 + (P[i * 3 + 2] - c.z / c.n) ** 2, b = c.l.get(s); if (!b || d < b[1]) c.l.set(s, [i, d]); }
  for (let i = 0; i < n; i++) to[i] = cells.get(key[i]).l.get(kind[i])[0];
  const out = [], seen = new Set(); for (let t = 0; t < ix.length; t += 3) { const a = to[ix[t]], b = to[ix[t + 1]], c = to[ix[t + 2]]; if (whole ? key[a] === key[b] && key[b] === key[c] : key[a] === key[b] || key[b] === key[c] || key[a] === key[c]) continue; const lo = Math.min(a, b, c), hi = Math.max(a, b, c), k = (lo * 2097152 + (a + b + c - lo - hi)) * 2097152 / 4096 + hi / 4096; if (shape) { if (seen.has(k)) continue; seen.add(k); } out.push(a, b, c); }
  return out;
}
/** steps: [size of the boxes, from how many metres away] for each version. shadow: size of the boxes for the one that casts the shadow. */
export function lighter(P, N, K, kw, ix, steps, shadow, whole) {
  const all = [ix], r = [[0, ix.length]], at = [0]; let end = ix.length, least = ix.length; const put = l => { const s = [end, l.length]; all.push(l); end += l.length; return s; };
  for (const [cell, far] of steps) { const l = clump(P, N, K, kw, ix, cell, false, whole); if (!far) { if (l.length < least * .9) { all[0] = l; end = least = l.length; r[0] = [0, end]; } } else if (l.length < least * .85) { least = l.length; r.push(put(l)); at.push(far); } }
  let s = r[r.length - 1]; if (shadow) { const l = clump(P, N, K, kw, ix, shadow, true); s = l.length < ix.length * .8 ? put(l) : r[0]; }
  const I = P.length / 3 < 65536 ? new Uint16Array(end) : new Uint32Array(end); let o = 0; for (const l of all) { I.set(l, o); o += l.length; }
  let half = 0; for (let i = 2; i < P.length; i += 3) half = Math.max(half, Math.abs(P[i])); return { I, lod: { r, at, s, half } };
}
export const STREET = [[[.05, 0], [.075, 12], [.13, 28], [.24, 60]], .2], BODY = [[[.006, 0], [.014, 8], [.026, 26], [.06, 48]], .06, true], SCAN = [[[.008, 0], [.03, 9], [.045, 15], [.06, 28], [.12, 56]], .1], THING = [[[.01, 0], [.03, 12], [.06, 26], [.12, 55]], .1];
/** Gives a finished geometry its lighter versions. */
export function lighten(g, [steps, shadow, whole]) {
  if (g.userData.lod || !g.index) return g; const A = g.attributes, u = A.uv, { I, lod } = lighter(A.position.array, A.normal.array, (u || A.color)?.array, u ? 2 : 3, g.index.array, steps, shadow, whole);
  g.setIndex(new THREE.BufferAttribute(I, 1)); g.userData.lod = lod; g.drawRange.start = 0; g.drawRange.count = lod.r[0][1]; return g;
}
/** Only the lighter shape, for things drawn in great numbers. */
export function thinned(g, cell) { const A = g.attributes, o = new THREE.BufferGeometry(); for (const k in A) o.setAttribute(k, A[k]); const [a, n] = g.userData.lod?.r[0] || [0, g.index.count]; o.setIndex(clump(A.position.array, A.normal.array, A.color?.array, 3, g.index.array.subarray(a, a + n), cell)); return o; }
/** From now on every mesh picks its version right before it is drawn. */
export function pickByDistance() {
  THREE.Mesh.prototype.onBeforeRender = function (r, s, cam, g) { const l = g.userData.lod; if (!l) return; const cz = cam.matrixWorld.elements[14], e = this.matrixWorld.elements, k = Math.hypot(e[0], e[1], e[2]), z = cz - e[14], d = (Math.abs(z) - l.half * k) / k; if (z < 3.5 - l.half * k && z < -3 && cam.matrixWorld.elements[10] > .7) { g.drawRange.count = 0; return; } let i = l.r.length - 1; while (i && d < l.at[i]) i--; g.drawRange.start = l.r[i][0]; g.drawRange.count = l.r[i][1]; };
  THREE.Mesh.prototype.onBeforeShadow = function (r, o, c, sc, g) { const l = g.userData.lod; if (l) { g.drawRange.start = l.s[0]; g.drawRange.count = l.s[1]; } };
}
