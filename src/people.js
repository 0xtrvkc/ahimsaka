// Real bodies: reads the packed people, and moves them. Bones rest unrotated, so a pose is just one turn per bone.
import * as THREE from 'three';
import { lighten } from './lighter.js';
export const inflate = async u8 => new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
export function unpack(buf, size) {
  const dv = new DataView(buf), hl = dv.getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), base = 4 + hl, A = (T, [o, n]) => new T(buf, base + o, n);
  const mesh = {}; for (const [k, m] of Object.entries(head.mesh)) { const g = new THREE.BufferGeometry(), q = new THREE.InterleavedBuffer ? A(Uint16Array, m.P) : 0, p = new Float32Array(m.n * 3); for (let i = 0; i < m.n; i++) for (let j = 0; j < 3; j++) p[i * 3 + j] = m.lo[j] + q[i * 4 + j] / 65535 * m.sz; g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(A(Int8Array, m.N), 4, true)); if (m.U) g.setAttribute('uv', new THREE.BufferAttribute(A(Uint16Array, m.U), 2, true)); if (m.J) { g.setAttribute('skinIndex', new THREE.BufferAttribute(A(Uint8Array, m.J), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(A(Uint8Array, m.W), 4, true)); } g.setAttribute('color', new THREE.BufferAttribute(A(Uint8Array, m.C), 4, true)); g.setIndex(new THREE.BufferAttribute(A(m.wide ? Uint32Array : Uint16Array, m.I), 1)); mesh[k] = g; if (size && m.I[1] > 900) lighten(g, size); }
  const move = {}; for (const [w, l] of Object.entries(head.move)) { move[w] = {}; for (const [n, c] of Object.entries(l)) move[w][n] = { ...c, Q: A(Int16Array, c.Q), P: A(Float32Array, c.P) }; }
  return { mesh, move, hands: head.hands, sk: head.sk, garland: head.garland, bones: head.bones };
}
const _a = new THREE.Quaternion(), _b = new THREE.Quaternion();
export class Person {
  constructor(D, who, mats) {
    this.D = D; this.moves = D.move[who]; const heads = D.sk[who].heads; this.sk = D.sk[who]; this.root = new THREE.Group(); this.bone = {}; this.list = D.bones.map(([n, par], i) => { const b = new THREE.Bone(); b.name = n; this.bone[n] = b; const h = heads[i], p = par ? heads[D.bones.findIndex(x => x[0] === par)] : [0, 0, 0]; b.position.set(h[0] - p[0], h[1] - p[1], h[2] - p[2]); (par ? this.bone[par] : this.root).add(b); return b; });
    this.hip = this.list[0].position.clone(); this.root.updateMatrixWorld(true); const s = new THREE.Skeleton(this.list); this.mesh = {}; for (const [k, m] of Object.entries(mats)) { const g = D.mesh[who + '.' + k], o = new THREE.SkinnedMesh(g, m); o.bind(s, new THREE.Matrix4()); o.frustumCulled = false; o.castShadow = k !== 'eyes' && k !== 'curls'; o.receiveShadow = true; this.root.add(o); this.mesh[k] = o; }
    this.q = this.list.map(() => new THREE.Quaternion()); this.p = new THREE.Vector3();
  }
  /** Reads one moment of a movement into q (one turn per bone) and p (hip shift). */
  read(name, t, q = this.q, p = this.p) {
    const c = this.moves[name], n = this.list.length; let x = t / c.dur * (c.f - 1); x = c.loop ? ((x % (c.f - 1)) + c.f - 1) % (c.f - 1) : Math.max(0, Math.min(c.f - 1, x)); const i = Math.min(c.f - 2, Math.floor(x)), k = x - i, Q = c.Q;
    for (let b = 0; b < n; b++) { const o = (i * n + b) * 4, r = o + n * 4; _a.set(Q[o], Q[o + 1], Q[o + 2], Q[o + 3]).normalize(); _b.set(Q[r], Q[r + 1], Q[r + 2], Q[r + 3]).normalize(); q[b].copy(_a).slerp(_b, k); } const o = i * 3; p.set(c.P[o] + (c.P[o + 3] - c.P[o]) * k, c.P[o + 1] + (c.P[o + 4] - c.P[o + 1]) * k, c.P[o + 2] + (c.P[o + 5] - c.P[o + 2]) * k);
  }
  /** Moves toward q and p; k is how much of the way to go this frame. only: names of the bones to touch. */
  toward(k, only, q = this.q, p = this.p) { this.list.forEach((b, i) => { if (!only || only.has(b.name)) b.quaternion.slerp(q[i], k); }); if (!only) { _p.copy(this.hip).add(p); this.list[0].position.lerp(_p, k); } }
}
const _p = new THREE.Vector3();
