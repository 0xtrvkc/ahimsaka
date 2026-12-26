// Leaves as cut-out pictures and scanned things (rocks, pots, baskets, roots). Each stretch of road merges its own into one mesh of each.
import * as THREE from 'three';
import { bodyMat, photo, PHONE, packed, opened } from './builder.js';
import { unpack, inflate } from './people.js';
import { SCAN } from './lighter.js';
import propsBin from './pack/props.bin';
import propsPic from './pack/props.webp';
import leavesPic from './pack/leaves.webp';

const D = unpack(await inflate(propsBin), PHONE ? SCAN : null);
export const leafMat = bodyMat('leaf', { map: photo(leavesPic), alphaTest: .4, side: 2, roughness: .62 }, { bump: 0, rim: .25 });
export const propMat = bodyMat('crowd', { map: photo(propsPic), roughness: .8 }, { bump: 0, rim: .3 });
// where each picture sits on the leaf sheet: [x, y, w, h], y up
const Q = .25, cell = (x, y, w = 1, h = 1) => [x * Q, 1 - (y + h) * Q, w * Q, h * Q];
const PIC = { leaf: cell(0, 0), light: cell(1, 0), bodhi: cell(2, 0), weed: cell(3, 0), fern: cell(0, 1), dry: cell(1, 1), grass: cell(2, 1), rice: cell(3, 1), palm: cell(0, 2, 2), banana: cell(2, 2, 2), vine: cell(0, 3), blossom: cell(1, 3), marigold: cell(2, 3), twigs: cell(3, 3) };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _c = new THREE.Color();

export class Garden {
  constructor(b) { this.b = b; this.r = b.r; this.P = []; this.N = []; this.U = []; this.C = []; this.S = []; this.I = []; this.props = []; }
  /** One flat strip. pts: a row of [left, right] corners from the stem to the tip; n: which way it should seem to face. */
  strip(pic, pts, n, tint, ao, sway) { const [x, y, w, h] = PIC[pic], o = this.P.length / 3, along = pic === 'palm' || pic === 'banana'; _c.set(tint); pts.forEach(([a, b], i) => { const t = i / (pts.length - 1); for (const [p, s] of [[a, 0], [b, 1]]) { this.P.push(...p); const m = typeof n === 'function' ? n(p) : n; this.N.push(...m); const u = along ? t : s, v = along ? s : t; this.U.push(x + (.004 + u * .992) * w, y + (.004 + v * .992) * h); this.C.push(_c.r, _c.g, _c.b, ao[0] + (ao[1] - ao[0]) * t); this.S.push(sway * t); } if (i) { const k = o + i * 2; this.I.push(k - 2, k - 1, k + 1, k - 2, k + 1, k); } }); return this; }
  /** Upright plant: crossed cards standing on the ground. */
  tuft(pic, x, z, h, w = h, tint = 0xffffff, y = 0, cards = PHONE ? 2 : 3) { const a = this.r() * 3; for (let i = 0; i < cards; i++) { const q = a + i * Math.PI / cards, c = Math.cos(q) * w / 2, s = Math.sin(q) * w / 2, l = (this.r() - .5) * h * .25; this.strip(pic, [[[x - c, y - .03, z - s], [x + c, y - .03, z + s]], [[x - c + l, y + h, z - s + l], [x + c + l, y + h, z + s + l]]], [0, 1, 0], tint, [.35, 1], h * .5); } return this; }
  /** A square card floating at p, turned about, for the mass of a tree. */
  puff(pic, p, s, out, tint, ao) { _e.set((this.r() - .5) * 1.5, this.r() * 6.28, this.r() * 6.28); _q.setFromEuler(_e); const at = (a, b) => _v.set(a * s, b * s, 0).applyQuaternion(_q).add(p).toArray(); return this.strip(pic, [[at(-.5, -.5), at(.5, -.5)], [at(-.5, .5), at(.5, .5)]], out, tint, [ao, ao], .8); }
  tree(pic, x, z, h, r, o = {}) {
    const { trunk = 0x6a5844, n = 46, tint = 0xffffff, lean = .5, thick = 1, y = 0, flat = .72 } = o, R = this.r, b = this.b, lx = (R() - .5) * lean, lz = (R() - .5) * lean, top = [x + lx, y + h, z + lz], th = (.13 + r * .045) * thick;
    b.limb(trunk, [[x, y - .2, z], [x + lx * .2, y + h * .3, z + lz * .4], [x + lx * .8, y + h * .72, z + lz * .7], top], [th * 1.7, th * 1.05, th * .85, th * .5], { n: 12, seg: 9, m: 'bark' });
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + R(), q = r * (.55 + R() * .25); b.limb(trunk, [[x + lx * .7, y + h * (.55 + i * .06), z + lz * .6], [top[0] + Math.cos(a) * q * .5, top[1] - .1 + r * .1, top[2] + Math.sin(a) * q * .5], [top[0] + Math.cos(a) * q, top[1] + r * (.2 + R() * .3), top[2] + Math.sin(a) * q]], [th * .55, th * .32, th * .12], { n: 6, seg: 5, m: 'bark' }); }
    const c = new THREE.Vector3(top[0], top[1] + r * .3, top[2]); for (let i = 0; i < (PHONE ? n * .7 : n); i++) { const u = R() * 2 - 1, a = i * 2.39996, q = Math.sqrt(1 - u * u), d = .55 + R() * .45; _n.set(Math.cos(a) * q, u * .9 + .1, Math.sin(a) * q); const p = new THREE.Vector3(_n.x * r * d, _n.y * r * flat * d, _n.z * r * d).add(c), nn = _n.clone().add(new THREE.Vector3(0, .35, 0)).normalize().toArray(), k = .86 + R() * .26; this.puff(pic, p, r * (.62 + R() * .3), nn, _c.set(tint).multiplyScalar(k).getHex(), Math.min(1, .3 + .5 * d * d + .3 * Math.max(0, _n.y))); }
    return this;
  }
  /** A long leaf that bends under its own weight. */
  frond(pic, p, a, l, w, up, droop, tint = 0xffffff) { const N = PHONE ? 4 : 6, pts = []; let x = p[0], y = p[1], z = p[2], e = up; const sx = -Math.sin(a), sz = Math.cos(a); for (let i = 0; i <= N; i++) { pts.push([[x + sx * w / 2, y, z + sz * w / 2], [x - sx * w / 2, y, z - sz * w / 2]]); x += Math.cos(a) * Math.cos(e) * l / N; z += Math.sin(a) * Math.cos(e) * l / N; y += Math.sin(e) * l / N; e -= droop / N; } return this.strip(pic, pts, [Math.cos(a) * .35, .92, Math.sin(a) * .35], tint, [.45, 1], l * .5); }
  palm(x, z, h, y = 0) { const R = this.r, lx = (R() - .5) * 2.2, lz = (R() - .5) * 1.4, t = [x + lx, y + h, z + lz]; this.b.limb(0x6d6252, [[x, y - .2, z], [x + lx * .25, y + h * .45, z + lz * .3], t], [.26, .15, .14, .12], { n: 14, seg: 8, m: 'palm' }); for (let i = 0; i < 17; i++) { const k = i / 17; this.frond('palm', t, i * 2.4, 2.7 + R() * .7, 1.35, 1.15 - k * 1.5, 1.15 + R() * .5, k > .85 ? 0xb89a60 : 0xffffff); } for (let i = 0; i < 5; i++) this.b.sph(0x7d6a34, [t[0] + Math.cos(i * 1.3) * .2, t[1] - .2, t[2] + Math.sin(i * 1.3) * .2], [.13, .16, .13], [0, 0, 0], { lo: 1, m: 'leather' }); return this; }
  banana(x, z, h, y = 0) { const R = this.r; for (let s = 0; s < 2; s++) { const X = x + s * .5 * (R() - .2), Z = z + s * .6, H = h * (1 - s * .3); this.b.limb(0x7d8a4a, [[X, y - .1, Z], [X, y + H * .5, Z], [X + .05, y + H * .62, Z]], [.14, .11, .07], { n: 5, seg: 7, m: 'leaf' }); for (let i = 0; i < 7; i++) this.frond('banana', [X, y + H * .58, Z], i * 2.4 + R(), H * (.62 + R() * .2), H * .24, 1.25 - i * .12, 1.7 + R() * .5); } return this; }
  /** A curtain of vines, hanging from y. */
  vines(x, y, z, w, l, a = 0) { const c = Math.cos(a) * w / 2, s = Math.sin(a) * w / 2; return this.strip('vine', [[[x - c, y - l, z - s], [x + c, y - l, z + s]], [[x - c, y, z - s], [x + c, y, z + s]]], [0, .5, .85], 0xffffff, [.9, .5], 0); }
  /** A scanned thing. s: its longest side in metres. sq: how much to stretch it, as [x, y, z]. */
  prop(id, x, y, z, s = 1, ry = this.r() * 6.28, tint = 0xffffff, sq = [1, 1, 1], rx = 0, rz = 0) { this.props.push([id, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(...sq).multiplyScalar(s)), new THREE.Color(tint)]); return this; }
  /** Everything as plain arrays, which a worker can hand over. */
  data() {
    let leaf = null; if (this.I.length) { const g = new THREE.BufferGeometry(), at = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(a, k, !(a instanceof Float32Array))); at('position', new Float32Array(this.P), 3); at('normal', Int8Array.from(this.N, v => Math.round(v * 127)), 3); at('uv', Uint16Array.from(this.U, v => Math.round(v * 65535)), 2); at('color', Uint8Array.from(this.C, v => Math.round(Math.max(0, Math.min(1, v)) * 255)), 4); at('sway', new Float32Array(this.S), 1); g.setIndex(this.I); leaf = packed(g); }
    return { leaf, props: this.props.map(([id, m, c]) => [id, m.elements, c.getHex()]) };
  }
  meshes(far) { return planted(this.data(), far); }
}
/** far: beyond this many metres only the larger scanned things are drawn. */
export function planted(d, far) {
  const out = [], list = d.props.map(([id, m, c]) => [id, new THREE.Matrix4().fromArray(m), new THREE.Color(c)]); if (d.leaf) { const m = new THREE.Mesh(opened(d.leaf), leafMat); m.castShadow = m.receiveShadow = true; out.push(m); }
  if (list.length) { const near = scanned(list, far); if (far) { const l = new THREE.LOD(), big = list.filter(([, m]) => m.getMaxScaleOnAxis() > .9); l.addLevel(near, 0); l.addLevel(big.length ? scanned(big, far) : new THREE.Object3D(), far); out.push(l); } else out.push(near); }
  return out;
}
function scanned(list, street) {
  const LV = PHONE ? [...SCAN[0].map(s => s[1]).slice(street ? 1 : 0), -1] : [0], part = (g, L) => { const l = g.userData.lod; if (!l) return [0, g.index.count]; if (L < 0) return l.s; let i = l.r.length - 1; while (i && L < l.at[i]) i--; return l.r[i]; }; let n = 0, k = 0; for (const [id] of list) { n += D.mesh[id].attributes.position.count; for (const L of LV) k += part(D.mesh[id], L)[1]; } const P = new Float32Array(n * 3), N = new Int8Array(n * 4), U = new Uint16Array(n * 2), C = new Uint8Array(n * 4), I = n < 65536 ? new Uint16Array(k) : new Uint32Array(k); let o = 0, q = 0; const nm = new THREE.Matrix3(), base = [], rs = []; 
      for (const [id, m, c] of list) { const g = D.mesh[id], p = g.attributes.position, nn = g.attributes.normal, u = g.attributes.uv.array, cc = g.attributes.color.array; nm.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(P, (o + i) * 3); _n.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize(); N[(o + i) * 4] = _n.x * 127; N[(o + i) * 4 + 1] = _n.y * 127; N[(o + i) * 4 + 2] = _n.z * 127; U[(o + i) * 2] = u[i * 2]; U[(o + i) * 2 + 1] = u[i * 2 + 1]; C[(o + i) * 4] = c.r * 255; C[(o + i) * 4 + 1] = c.g * 255; C[(o + i) * 4 + 2] = c.b * 255; C[(o + i) * 4 + 3] = cc[i * 4 + 3]; } base.push(o); o += p.count; }
      for (const L of LV) { const at = q; list.forEach(([id], j) => { const g = D.mesh[id], x = g.index.array, [a, c] = part(g, L); for (let i = a; i < a + c; i++) I[q++] = x[i] + base[j]; }); rs.push([at, q - at]); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); if (PHONE) { let half = 0; for (let i = 2; i < P.length; i += 3) half = Math.max(half, Math.abs(P[i])); g.userData.lod = { r: rs.slice(0, -1), at: [0, ...LV.slice(1, -1)], s: rs[rs.length - 1], half }; g.drawRange.count = rs[0][1]; } const m = new THREE.Mesh(g, propMat); m.castShadow = m.receiveShadow = true; return m;
}
