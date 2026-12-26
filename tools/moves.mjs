// Copies recorded movement (Quaternius Universal Animation Library, CC0) from its skeleton onto ours.
import fs from 'node:fs'; import { BONES, BI, sub, add, mul, norm, qmul, qinv, qrot, qfrom, qnorm, slerp } from './body.mjs';
const FROM = { pelvis: 'pelvis', spine1: 'spine_01', spine2: 'spine_02', spine3: 'spine_03', neck: 'neck_01', head: 'Head', clav: 'clavicle_', uarm: 'upperarm_', farm: 'lowerarm_', hand: 'hand_', thigh: 'thigh_', calf: 'calf_', foot: 'foot_', toe: 'ball_' };
const NEXT = { uarm: 'farm', farm: 'hand', thigh: 'calf', calf: 'foot' };
export function loadMoves(file) {
  const b = fs.readFileSync(file), jl = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jl)), bin = b.subarray(28 + jl), acc = i => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], n = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type], o = (v.byteOffset || 0) + (a.byteOffset || 0); if (a.componentType !== 5126) throw 'type'; return new Float32Array(bin.buffer.slice(bin.byteOffset + o, bin.byteOffset + o + a.count * n * 4)); };
  const par = []; j.nodes.forEach((n, i) => n.children?.forEach(c => { par[c] = i; })); const rest = j.nodes.map(n => ({ t: n.translation || [0, 0, 0], r: n.rotation || [0, 0, 0, 1] })), idx = Object.fromEntries(j.nodes.map((n, i) => [n.name, i]));
  const world = L => { const G = []; const go = i => G[i] ||= par[i] === undefined ? L[i] : (p => ({ r: qmul(p.r, L[i].r), t: add(p.t, qrot(p.r, L[i].t)) }))(go(par[i])); L.forEach((_, i) => go(i)); return G; };
  const samp = (c, t) => { const T = c.in, n = c.w; let k = 0; while (k < T.length - 2 && T[k + 1] < t) k++; const f = Math.max(0, Math.min(1, (t - T[k]) / (T[k + 1] - T[k] || 1))), a = [...c.out.subarray(k * n, k * n + n)], z = [...c.out.subarray((k + 1) * n, (k + 1) * n + n)]; if (T.length < 2) return a; return n === 4 ? slerp(a, z, f) : a.map((v, i) => v + (z[i] - v) * f); };
  return { clip(name) { const a = j.animations.find(x => x.name === name); if (!a) throw 'no clip ' + name; const ch = a.channels.filter(c => c.target.path !== 'scale').map(c => ({ n: c.target.node, p: c.target.path === 'rotation' ? 'r' : 't', in: acc(a.samplers[c.sampler].input), out: acc(a.samplers[c.sampler].output), w: c.target.path === 'rotation' ? 4 : 3 })), dur = Math.max(...ch.map(c => c.in.at(-1))); return { dur, at(t) { const L = rest.map(r => ({ ...r })); for (const c of ch) L[c.n] = { ...L[c.n], [c.p]: samp(c, t) }; return world(L); } }; }, rest: world(rest), idx };
}
const src = (b, idx) => { const s = /[LR]$/.test(b) ? b.at(-1) : '', k = s ? b.slice(0, -1) : b; return idx[FROM[k] + (s ? s.toLowerCase() : '')]; };
/** Returns keys: for every frame, the hip offset and one local rotation per bone. Our bones all rest unrotated. */
export function retarget(lib, H, name, o = {}) {
  const c = lib.clip(name), R = lib.rest, fps = o.fps || 20, t0 = o.from || 0, t1 = o.to ?? c.dur, n = Math.max(2, Math.round((t1 - t0) * fps) + 1), fix = BONES.map(() => [0, 0, 0, 1]);
  for (const s of ['L', 'R']) { for (const [b, nx] of Object.entries(NEXT)) fix[BI[b + s]] = qfrom(sub(H.heads[BI[nx + s]], H.heads[BI[b + s]]), sub(R[src(nx + s, lib.idx)].t, R[src(b + s, lib.idx)].t)); fix[BI['hand' + s]] = qfrom(sub(H.handEnd[s], H.heads[BI['hand' + s]]), sub(R[lib.idx['middle_01_' + s.toLowerCase()]].t, R[src('hand' + s, lib.idx)].t));
    // palms: the source palm faces down in its rest pose. Turn ours the same way round the arm.
    const h = 'hand' + s, aim = norm(sub(R[lib.idx['middle_01_' + s.toLowerCase()]].t, R[src(h, lib.idx)].t)), ac = norm(sub(R[lib.idx['index_01_' + s.toLowerCase()]].t, R[lib.idx['pinky_01_' + s.toLowerCase()]].t)), mine = qrot(fix[BI[h]], H['across' + s]), flat = v => { const d = v[0] * aim[0] + v[1] * aim[1] + v[2] * aim[2]; return norm(sub(v, mul(aim, d))); }; fix[BI[h]] = qmul(qfrom(flat(mine), flat(ac)), fix[BI[h]]); }
  const legs = (H.heads[BI.thighL][1] - H.heads[BI.footL][1]) / (R[src('thighL', lib.idx)].t[1] - R[src('footL', lib.idx)].t[1]), hip0 = R[src('pelvis', lib.idx)].t, keys = [], soft = {}, tame = (i, q) => soft[i] ? slerp([0, 0, 0, 1], q, soft[i]) : q;
  for (let f = 0; f < n; f++) {
    const W = c.at(t0 + (t1 - t0) * f / (n - 1)), G = BONES.map(([b], i) => { const k = src(b, lib.idx); return k === undefined ? null : qmul(qmul(W[k].r, qinv(R[k].r)), fix[i]); });
    for (const s of ['L', 'R']) { const f0 = G[BI['farm' + s]], h = G[BI['hand' + s]], ax = norm(sub(H.heads[BI['hand' + s]], H.heads[BI['farm' + s]])), d = qmul(qinv(f0), h), tw = qnorm([...mul(ax, d[0] * ax[0] + d[1] * ax[1] + d[2] * ax[2]), d[3]]); G[BI['wrist' + s]] = qmul(f0, slerp([0, 0, 0, 1], tw, .6)); } // half the hand's twist happens in the forearm
    for (const [b, k] of Object.entries(o.soft || {})) { const i = BI[b]; soft[i] = k; } const p = sub(W[src('pelvis', lib.idx)].t, hip0); keys.push({ p: o.still ? [0, p[1] * legs, 0] : mul(p, legs), q: BONES.map(([, par], i) => par === null ? G[i] : tame(i, qnorm(qmul(qinv(G[BI[par]]), G[i])))) });
  }
  return { name: o.as || name, dur: t1 - t0, loop: !!o.loop, keys };
}
