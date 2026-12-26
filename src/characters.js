import * as THREE from 'three';
import { Builder, charMat, metalMat, canvasTex, bodyMat, photo, PHONE } from './builder.js';
import { BODY } from './lighter.js';
import { unpack, inflate, Person } from './people.js';
import peopleBin from './pack/people.bin';
import crowdBin from './pack/crowd.bin';
import beastBin from './pack/beasts.bin';
import throwBin from './pack/throw.bin';
import skinA from './pack/skinA.webp';
import skinB from './pack/skinB.webp';
import hairPic from './pack/hair.webp';
import crowdPic from './pack/crowd.webp';
import eyePic from './pack/eye.webp';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
function joint(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
const SKIN = 0xb86a38, SKIN2 = 0xa0542a, CLOTH = 0xd4141c, CLOTH2 = 0xa80d1c, HAIR = 0x120c14, GOLD = 0xffb81f, LEATHER = 0x4b2c18;

/** What he collects: one crooked, freshly cut finger. Flesh, nail, bone and blood, nothing else on it. */
export function severedFinger(b, far) {
  const FL = 0xd08858, BL = 0x86000a, mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t))), wet = { m: 'wet', jitter: 0 }, sk = { m: 'skin', jitter: 0 };
  // knuckle creases and the bloody end are painted on, so nothing sits on the finger like a ring
  const crease = [[-.075, 3], [.185, 2]], paint = (x, y, z) => { const edge = -.27 + .045 * Math.sin(z * 38) + .035 * Math.sin(y * 45 + 1); let c = mix(FL, 0xb85a40, (x < .3 ? 0 : .35)); for (const [k, n] of crease) for (let q = 0; q < n; q++) { const w = 1 - Math.abs(x - k - (q - (n - 1) / 2) * .03 - z * z * 3) / .009, top = 1 - Math.abs(z) / .062; if (w > 0 && top > 0 && y > .05 - x * .3) c = mix(c, 0x9a5234, w * Math.min(1, top * 2) * .75); } return c.lerp(new THREE.Color(BL), Math.max(0, Math.min(1, (edge - x) / .035))); };
  b.limb(FL, [[-.42, .02, 0], [-.24, .075, 0], [-.07, .1, 0], [.07, .085, 0], [.19, .045, 0], [.29, -.02, 0], [.385, -.1, 0]], [.112, .108, .101, .104, .117, .106, .096, .098, .105, .094, .09, .088, .079], { n: far ? 22 : 96, seg: far ? 9 : 28, ...sk, paint });
  b.sph(FL, [.388, -.103, 0], [.083, .08, .08], [0, 0, -.7], sk);
  const a = -.68, at = (u, v) => [.33 + Math.cos(a) * u - Math.sin(a) * v, -.05 + Math.sin(a) * u + Math.cos(a) * v, 0];
  b.sph(0xc06a4c, at(.005, .073), [.094, .02, .068], [0, 0, a], sk).sph(0xffc8b4, at(.012, .082), [.086, .02, .058], [0, 0, a], { m: 'glaze', jitter: 0, dirt: .15 }).sph(0xfff0dc, at(.085, .077), [.024, .017, .05], [0, 0, a - .15], { m: 'glaze', jitter: 0, dirt: .3 }).sph(0xffe6da, at(-.05, .088), [.022, .015, .034], [0, 0, a], { m: 'glaze', jitter: 0, dirt: .1 });
  b.sph(BL, [-.418, .02, 0], [.05, .112, .11], [0, 0, .3], { ...wet, lo: far }); if (far) return; for (let i = 0; i < 11; i++) b.sph(i % 2 ? 0xa80812 : 0x600006, [-.44 + (i % 3) * .014, .02 + Math.sin(i * .571) * .086, Math.cos(i * .571) * .086], [.04, .03, .03], [0, 0, i], { ...wet, lo: 1 });
  b.cyl(0xfff0d0, [-.485, .0, 0], .038, .042, .1, [0, 0, 1.3], { m: 'glaze', jitter: 0 }).cyl(0x8a1010, [-.534, -.013, 0], .021, .021, .012, [0, 0, 1.3], wet);
  for (const [x, z, l] of [[-.43, .05, .22], [-.4, -.04, .13], [-.33, .06, .1]]) b.lathe(0x98000c, [[.001, -l], [.021, -l + .012], [.024, -l + .035], [.011, -l * .5], [.022, 0]], [x, -.06, z], [0, 0, 0], 1, { ...wet, seg: 9 });
  b.sph(0x98000c, [-.42, -.35, .05], [.023, .036, .023], [0, 0, 0], wet).sph(0x98000c, [-.4, -.45, .02], [.014, .022, .014], [0, 0, 0], wet);
}
export function makeCrow() {
  const root = new THREE.Group(), b = new Builder(5), K = 0x1a1a2c, o = { m: 'hair' }; b.sph(K, [0, 0, 0], [.13, .12, .3], [0, 0, 0], o).sph(K, [0, .09, -.27], [.1, .1, .11], [0, 0, 0], o).cone(0x6a5a40, [0, .08, -.42], .035, .16, [-P2, 0, 0]).box(K, [0, .02, .36], [.16, .02, .26], [0, 0, 0], o).sph(0xffe060, [.07, .12, -.33], .018, [0, 0, 0], { glow: 1 }).sph(0xffe060, [-.07, .12, -.33], .018, [0, 0, 0], { glow: 1 }); root.add(b.mesh(charMat));
  const wings = [-1, 1].map(s => { const w = joint(root, s * .1, .06, 0); b.box(K, [s * .3, 0, 0], [.6, .025, .3], [0, 0, 0], o).box(K, [s * .7, 0, .06], [.3, .02, .2], [0, s * .3, 0], o); w.add(b.mesh(charMat)); return w; });
  b.limb(0xd98a5c, [[-.12, -.2, 0], [.02, -.17, 0], [.13, -.26, 0]], [.045, .05, .035], { n: 8, seg: 7, m: 'skin' }).sph(0xc00010, [-.13, -.2, 0], [.03, .05, .05], [0, 0, 0], { m: 'wet' }); root.add(b.mesh(charMat)); root.scale.setScalar(1.15); return { root, wings };
}
const P2 = Math.PI / 2;

// ---------- people: real bodies and recorded movement. Their files face +z; the game runs toward -z, so each is turned around once. ----------
const SIZE = PHONE ? BODY : null, D3 = unpack(await inflate(peopleBin), SIZE), CROWD = unpack(await inflate(crowdBin), SIZE);
const hairTex = photo(hairPic), eyeMat = bodyMat('plain', { map: photo(eyePic), roughness: .12 }, { bump: 0, rim: 0 }), hairMat = bodyMat('hair', { map: hairTex, alphaTest: .42, side: 2, roughness: .42 }, { bump: 0, rim: .7 });
/** Something held or worn: sits at point p of a bone, with its +y along `up` and its +z as near `front` as it can be. */
function wear(P, bone, p, up, front) { const g = new THREE.Group(), i = P.D.bones.findIndex(x => x[0] === bone), h = P.sk.heads[i], y = V(...up).normalize(), x = V().crossVectors(y, V(...front)).normalize(); g.position.set(p[0] - h[0], p[1] - h[1], p[2] - h[2]); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, V().crossVectors(x, y))); P.bone[bone].add(g); return g; }
const headOf = (P, b) => P.sk.heads[P.D.bones.findIndex(x => x[0] === b)];
const turned = P => { const root = new THREE.Group(), body = joint(root, 0, 0, 0); P.root.rotation.y = Math.PI; body.add(P.root); return { root, body }; };

export function makeAhimsaka() {
  const A = new Person(D3, 'ahimsaka', { skin: bodyMat('skin', { map: photo(skinA), roughness: .5 }, { times: [22, 22], bump: .55 }), cloth: bodyMat('cloth', { side: 2, roughness: .85 }, { a: 0x9c1a16, b: 0xc98a1e, times: [5, 1.6], bump: .9 }), hair: hairMat, eyes: eyeMat, robe: bodyMat('cloth', { side: 2, roughness: .88 }, { a: 0xb8611a, b: 0x93430f, times: [6, 4], bump: .9 }) }), P = { ...turned(A), A };
  const b = new Builder(3), sh = headOf(A, 'spine3');
  // sword: a short, broad-tipped iron blade, as on the reliefs at Sanchi
  const palm = V(...A.sk.palm.R), ac = V(...A.sk.across.R), fingers = V(...headOf(A, 'handR')).sub(V(...headOf(A, 'farmR'))).normalize(), grip = V(...headOf(A, 'handR')).addScaledVector(fingers, .085).addScaledVector(palm, .032), sword = P.sword = wear(A, 'handR', grip.toArray(), ac.negate().toArray(), fingers.toArray());
  b.cyl(LEATHER, [0, 0, 0], .0155, .0155, .13, [0, 0, 0], { m: 'leather' }).sph(0xa9812f, [0, .078, 0], [.026, .018, .026], [0, 0, 0], { m: 'brass' }).box(0xa9812f, [0, -.07, 0], [.03, .018, .1], [0, 0, 0], { m: 'brass' });
  const bl = new THREE.Shape([[-.022, -.08], [.022, -.08], [.02, -.36], [.036, -.54], [.026, -.63], [0, -.7], [-.026, -.63], [-.036, -.54], [-.02, -.36]].map(p => new THREE.Vector2(...p)));
  b.add(new THREE.ExtrudeGeometry(bl, { depth: .002, bevelEnabled: true, bevelThickness: .004, bevelSize: .007, bevelOffset: -.007, bevelSegments: 1 }).translate(0, 0, -.001).rotateY(P2), 0xb9bec2, [0, 0, 0], [0, 0, 0], 1, { m: 'steel' }); for (let i = 0; i < 5; i++) b.sph(0x5e0408, [(i % 2 ? -.0055 : .0055), -.46 - i * .045, (i % 3 - 1) * .014], [.002, .03, .013], [0, 0, 0], { m: 'wet', lo: 1 }); sword.add(b.mesh(metalMat));
  // round hide shield with a bronze boss
  const e = headOf(A, 'farmL'), w = headOf(A, 'handL'), arm = V(...w).sub(V(...e)).normalize(), out = V(.35, 1, -.35).addScaledVector(arm, -V(.35, 1, -.35).dot(arm)).normalize(), mid = V(...e).lerp(V(...w), .55).addScaledVector(out, .075), shield = P.shield = wear(A, 'farmL', mid.toArray(), out.toArray(), arm.toArray());
  b.lathe(0x5a3a22, [[.001, .05], [.1, .045], [.2, .025], [.262, -.005], [.25, -.018], [.18, .008], [.001, .03]], [0, 0, 0], [0, 0, 0], 1, { seg: 32, m: 'leather' }).tor(0x9a7230, [0, -.006, 0], .262, .011, [P2, 0, 0], { m: 'brass', seg: 36 }).lathe(0x9a7230, [[.001, .098], [.03, .092], [.055, .066], [.075, .046]], [0, 0, 0], [0, 0, 0], 1, { seg: 18, m: 'brass' }); for (let i = 0; i < 12; i++) b.sph(0x9a7230, [Math.cos(i * .5236) * .19, .03, Math.sin(i * .5236) * .19], [.011, .008, .011], [0, 0, 0], { m: 'brass', lo: 1 }); shield.add(b.mesh(metalMat));
  // bow and quiver across his back
  const quiver = P.quiver = wear(A, 'spine3', [-.02, sh[1] - .06, sh[2] - .165], [-.5, 1, .05], [0, 0, -1]);
  b.lathe(0x4a2d1a, [[.001, -.27], [.04, -.265], [.046, -.1], [.055, .2], [.058, .25], [.05, .25]], [0, 0, 0], [0, 0, 0], 1, { seg: 16, m: 'leather' }).tor(0x9a7230, [0, .235, 0], .057, .006, [P2, 0, 0], { m: 'brass' }).tor(0x7d1f18, [0, .06, 0], .053, .008, [P2, 0, 0], { m: 'cloth' }).tor(0x7d1f18, [0, -.15, 0], .046, .008, [P2, 0, 0], { m: 'cloth' });
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .034 * Math.sqrt(i / 9), x = Math.cos(a) * r, z = Math.sin(a) * r, y = .33 + b.r() * .05; b.cyl(0xb08a58, [x, y - .06, z], .0035, .0035, .3, [0, 0, 0], { seg: 4, m: 'wood' }); for (let k = 0; k < 3; k++) b.add(new THREE.BoxGeometry(.02, .075, .001).translate(.011, 0, 0), i % 3 ? 0xd9d2c0 : 0x8a4a30, [x, y + .045, z], [0, k * 2.09 + i, 0], 1, { m: 'cloth' }); }
  b.limb(0x4a2a16, [[.09, .62, .02], [.13, .52, -.02], [.1, .28, -.035], [.075, 0, -.03], [.1, -.28, -.035], [.13, -.5, -.02], [.09, -.6, .02]], [.007, .011, .015, .017, .015, .011, .007], { n: 40, seg: 8, m: 'wood' }).cyl(0xd8cfb8, [.09, .01, .02], .002, .002, 1.22, [0, 0, 0], { seg: 4, m: 'cloth' }); quiver.add(b.mesh(metalMat));
  // the garland of fingers
  const gar = new THREE.Group(), N = 40; gar.position.set(-sh[0], -sh[1], -sh[2]); A.bone.spine3.add(gar); const curve = new THREE.CatmullRomCurve3(D3.garland.map(p => V(...p)), true); b.add(new THREE.TubeGeometry(curve, 90, .0045, 6, true), 0x4a120c, [0, 0, 0], [0, 0, 0], 1, { m: 'leather' }); gar.add(b.mesh(charMat));
  severedFinger(b, 1); const fm = b.mesh(charMat), beads = new THREE.InstancedMesh(fm.geometry, charMat, N), m = new THREE.Matrix4(), q = new THREE.Quaternion(), roll = new THREE.Quaternion(), down = V(1, 0, 0), sc = .094;
  for (let i = 0; i < N; i++) { const k = ((i % 2 ? -(i + 1) / 2 : i / 2) / N + 1) % 1, p = curve.getPointAt(k), o = V(p.x, 0, p.z + .02).normalize(); q.setFromUnitVectors(down, V(o.x * .3 + Math.sin(i * 7) * .16, -1, o.z * .3).normalize()); roll.setFromAxisAngle(down, i * 2.1); m.compose(p.clone().addScaledVector(o, .008).add(V(0, -.036, 0)), q.multiply(roll), V(sc, sc, sc)); beads.setMatrixAt(i, m); }
  beads.count = 3; beads.castShadow = true; beads.frustumCulled = false; gar.add(beads); P.beads = beads; P.beadMax = N;
  P.robe = A.mesh.robe; P.robe.visible = false; P.cloth = A.mesh.cloth; P.from = A.q.map(() => new THREE.Quaternion()); P.fromP = V(); P.fade = 1; P.now = ''; P.lean = 0;
  P.q2 = A.q.map(() => new THREE.Quaternion()); P.p2 = V(); return P;
}
const UPPER = new Set(['spine1', 'spine2', 'spine3', 'neck', 'head', 'clavL', 'uarmL', 'farmL', 'wristL', 'handL', 'clavR', 'uarmR', 'farmR', 'wristR', 'handR']), ARMS = new Set(['clavL', 'uarmL', 'farmL', 'wristL', 'handL', 'clavR', 'uarmR', 'farmR', 'wristR', 'handR']);
const _q = new THREE.Quaternion(), _x = V(1, 0, 0), _z = V(0, 0, 1);
/** Lays part of another movement over the pose just read. */
function over(P, name, t, only, k) { const A = P.A; A.read(name, t, P.q2, P.p2); A.list.forEach((b, i) => { if (only.has(b.name)) A.q[i].slerp(P.q2[i], k); }); }
const bend = (P, bone, axis, a) => { const i = P.A.list.indexOf(P.A.bone[bone]); P.A.q[i].multiply(_q.setFromAxisAngle(axis, a)); };
/** Puts an arm where we say: which way the upper arm and the forearm point, seen from his chest facing +z. k: how much. */
const _w = new THREE.Quaternion(), _u = new THREE.Quaternion(), _f = new THREE.Quaternion(), _g = new THREE.Quaternion(), _mm = new THREE.Matrix4(), _h = V(), _y3 = V();
const frame = (q, d, h) => q.setFromRotationMatrix(_mm.makeBasis(d, h, _y3.crossVectors(d, h)));
function arm(P, s, up, fore, k) {
  const A = P.A, at = n => A.q[A.list.indexOf(A.bone[n])], ur = V().copy(A.bone['farm' + s].position).normalize(), fr = V().copy(A.bone['wrist' + s].position).normalize(), hr = V().crossVectors(ur, fr).normalize();
  up.normalize(); fore.normalize(); _h.crossVectors(up, fore).normalize(); _w.identity(); for (const n of ['pelvis', 'spine1', 'spine2', 'spine3', 'clav' + s]) _w.multiply(at(n));
  frame(_u, up, _h).multiply(frame(_g, ur, hr).invert()); frame(_f, fore, _h).multiply(frame(_g, fr, hr).invert());
  at('farm' + s).slerp(_g.copy(_u).invert().multiply(_f), k); at('uarm' + s).slerp(_g.copy(_w).invert().multiply(_u), k); for (const n of ['wrist', 'hand']) at(n + s).slerp(_g.identity(), k);
}
/** How far forward the recorded run swings this arm. */
const swing = (P, s) => { const A = P.A; _w.identity(); for (const n of ['pelvis', 'spine1', 'spine2', 'spine3', 'clav' + s, 'uarm' + s]) _w.multiply(A.q[A.list.indexOf(A.bone[n])]); return _h.copy(A.bone['farm' + s].position).normalize().applyQuaternion(_w).z; };
/** An arm with nothing on it, running: elbow close to the ribs, bent, swinging front to back. */
function runArm(P, s, k, sw = swing(P, s)) { const x = s === 'L' ? 1 : -1, a = THREE.MathUtils.clamp(sw * .95, -.85, .6), e = a + 1.5 + a * .3; arm(P, s, V(x * .2, -Math.cos(a), Math.sin(a)), V(-x * .2, -Math.cos(e), Math.sin(e)), k); }
/** Palms together in front of his chest: the greeting called añjali. */
function prayArms(P, k, low = 0) { for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; arm(P, s, V(x * .42, -.9, .3 - low * .1), V(-x * .6, .78 - low * .2, .5), k); } }
/** Arms hanging at rest. */
function restArms(P, k) { for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; arm(P, s, V(x * .2, -1, .02), V(x * .04, -1, .2), k); } }
/** The same for a leg. The knee folds the way a knee does, so the shin's direction also turns the thigh outward. */
function leg(P, s, up, fore, foot) {
  const A = P.A, at = n => A.q[A.list.indexOf(A.bone[n])], ur = V().copy(A.bone['calf' + s].position).normalize(), fr = V().copy(A.bone['foot' + s].position).normalize(), side = V(1, 0, 0), hr = side.clone().addScaledVector(ur, -side.dot(ur)).normalize(), hf = side.addScaledVector(fr, -side.dot(fr)).normalize();
  up.normalize(); fore.normalize(); _h.crossVectors(up, fore).normalize(); _w.copy(at('pelvis'));
  frame(_u, up, _h).multiply(frame(_g, ur, hr).invert()); frame(_f, fore, _h).multiply(frame(_g, fr, hf).invert());
  at('calf' + s).copy(_u).invert().multiply(_f); at('thigh' + s).copy(_w).invert().multiply(_u); at('foot' + s).setFromAxisAngle(_x, foot);
}
/** Seated in the air, legs crossed, back straight, the right hand resting on the left in his lap: how the Buddha sits. */
function sit(P, t) {
  const A = P.A, b = Math.sin(t * 1.7); for (const n of ['pelvis', 'spine1', 'spine2', 'spine3', 'neck', 'head', 'clavL', 'clavR']) A.q[A.list.indexOf(A.bone[n])].identity(); bend(P, 'spine2', _x, b * .012); bend(P, 'head', _x, .16);
  A.p.set(0, -.3 + b * .045, 0);
  leg(P, 'L', V(.86, -.16, .5), V(-.95, -.03, .06), .8); leg(P, 'R', V(-.86, -.14, .5), V(.95, .07, .22), .8);
  for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; arm(P, s, V(x * .34, -.92, .2), V(-x * .9, s === 'R' ? -.47 : -.54, .42), 1); A.q[A.list.indexOf(A.bone['wrist' + s])].setFromAxisAngle(_h.copy(A.bone['hand' + s].position).normalize(), x * -1.1); }
}
/** The right hand held up, palm out: "do not be afraid". */
function calmArms(P, k) { arm(P, 'R', V(-.55, -.35, .75), V(-.12, .95, .3), k); }
/** Turns him into the monk he becomes, or back. */
export function dress(P, monk) { P.robe.visible = monk; P.cloth.visible = !monk; P.A.mesh.hair.visible = !monk; P.sword.visible = !monk; P.beads.parent.visible = !monk; P.monk = monk; }
function rideArms(P, t) { const b = Math.sin(t) * .06; for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; arm(P, s, V(x * .3, -.92, .3 + b), V(-x * .34, -.12 + b, .92), 1); } }
export function poseAhimsaka(P, st, dt) {
  const A = P.A, M = A.moves, turn = st.phase / (Math.PI * 2); let name = 'run', t = turn * M.run.dur;
  if (st.dead) { name = 'fall'; t = st.dead * 1.5; } else if (st.kneel) { name = 'kneel'; t = 1.2 + Math.sin(performance.now() / 1400) * .1; } else if (st.stand) { name = 'idle'; t = performance.now() / 1000; } else if (st.ride) { name = 'ride'; t = turn; }
  else if (st.fly) { name = P.monk ? 'sit' : 'fly'; t = turn * 1.2; } else if (st.slide) { name = 'roll'; t = (.1 + st.slide * .74) * M.roll.dur; } else if (st.air) name = 'leap';
  if (P.now !== name) { if (P.now) { A.list.forEach((b, i) => P.from[i].copy(b.quaternion)); P.fromP.copy(A.list[0].position).sub(A.hip); P.fade = 0; } P.was = P.now; P.now = name; P.side = Math.sin(st.phase) > 0; }
  if (name === 'leap') { // a runner's leap: the stride opens wide in the air, then gathers for the ground
    const k = THREE.MathUtils.clamp((9.8 - st.vy) / 19.6, 0, 1); A.read('run', (P.side ? .5 : 0) * M.run.dur + (.18 + k * .2) * M.run.dur); over(P, 'air', k * M.air.dur * .5, ARMS, .45); bend(P, 'spine1', _x, .1 + k * .12); A.p.y += .04;
  } else if (name === 'sit') sit(P, performance.now() / 1000); else A.read(name, t);
  if (st.ride) { A.p.y += .98; A.p.z -= .27; for (const s of ['L', 'R']) { bend(P, 'thigh' + s, _z, s === 'L' ? .5 : -.5); } rideArms(P, st.phase * 2); }
  // the recordings were made for a man with a shield: without it the left arm would stick out, and fly up when the sword swings
  P.bare = THREE.MathUtils.damp(P.bare ?? 0, P.shield.visible ? 0 : 1, 9, dt); const bare = P.bare > .01 && (name === 'run' || name === 'leap'), how = name === 'leap' ? .6 : 1, sw = bare && swing(P, 'L'); if (bare && P.monk) runArm(P, 'R', how);
  if (st.slash > 0 && !st.dead) { const u = 1 - st.slash; over(P, 'slash', (.2 + u * .42) * M.slash.dur, UPPER, Math.min(1, u * 9 + .3) * Math.min(1, st.slash * 5)); }
  if (bare) runArm(P, 'L', P.bare * (how + (1 - how) * Math.min(1, (st.slash || 0) * 5)), sw);
  if (name === 'idle') { P.pray = THREE.MathUtils.damp(P.pray || 0, st.pray ? 1 : 0, 3, dt); if (P.pray > .01) prayArms(P, P.pray); } else if (name === 'kneel') { P.pray = 1; prayArms(P, 1, 1); } else P.pray = 0;
  if (st.metta > 0 && !st.dead && !st.slide) calmArms(P, Math.min(1, st.metta * 3) * Math.min(1, (1 - st.metta) * 12 + .2));
  P.fade = Math.min(1, P.fade + dt / (name === 'sit' ? .45 : P.was === 'sit' && !st.dead && !st.slide ? .38 : st.slide || st.air ? .09 : .16)); const f = P.fade * P.fade * (3 - 2 * P.fade); if (f < 1) { A.q.forEach((q, i) => q.slerpQuaternions(P.from[i], _q.copy(q), f)); A.p.lerpVectors(P.fromP, P.p2.copy(A.p), f); } A.toward(1);
  P.body.rotation.z = THREE.MathUtils.damp(P.body.rotation.z, st.lean || 0, 14, dt); if (P.robe.visible === P.cloth.visible) P.cloth.visible = !P.robe.visible;
}

export function makeBuddha() {
  const A = new Person(D3, 'buddha', { skin: bodyMat('skin', { map: photo(skinB), roughness: .46 }, { times: [22, 22], bump: .4 }), cloth: bodyMat('cloth', { side: 2, roughness: .85 }, { a: 0xcf7414, b: 0xa04c0c, times: [7, 5], bump: .8 }), curls: bodyMat('plain', { color: 0x11131c, roughness: .4 }, { bump: 0 }), hair: hairMat, eyes: eyeMat }), P = { ...turned(A), A }, b = new Builder(9);
  const el = V(...headOf(A, 'farmL')), hn = V(...headOf(A, 'handL')), along = P.along = hn.clone().sub(el).normalize(), bowl = wear(A, 'farmL', hn.clone().addScaledVector(along, .055).add(V(0, .085, 0)).toArray(), [0, 1, 0], [0, 0, 1]); b.lathe(0x1d1b1a, [[.001, -.06], [.05, -.055], [.092, -.02], [.1, .02], [.088, .05], [.082, .048], [.09, .02], [.08, -.015], [.001, -.045]], [0, 0, 0], [0, 0, 0], 1, { seg: 28, m: 'iron' }); bowl.add(b.mesh(charMat));
  const hd = headOf(A, 'head'), tex = canvasTex(256, 256, (c, w) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,232,178,.85)'); g.addColorStop(.3, 'rgba(255,206,120,.34)'); g.addColorStop(.62, 'rgba(255,180,84,.1)'); g.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); glow.scale.set(4.6, 4.6, 1); glow.position.set(0, 1.4, -.35); P.root.add(glow); P.glow = glow;
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, side: 2, blending: THREE.AdditiveBlending, map: canvasTex(256, 256, c => { const g = c.createRadialGradient(128, 128, 60, 128, 128, 126); g.addColorStop(0, 'rgba(255,214,130,.34)'); g.addColorStop(.72, 'rgba(255,214,130,.42)'); g.addColorStop(.83, 'rgba(255,240,196,1)'); g.addColorStop(.9, 'rgba(255,210,120,.5)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); }) })); halo.position.set(0, .13, -.12); A.bone.head.add(halo);
  P.root.scale.setScalar(1.14); return P;
}
export function poseBuddha(P, t, walking) {
  const A = P.A; P.w = THREE.MathUtils.damp(P.w ?? 1, walking ? 1 : 0, 3, 1 / 60); A.read('walk', t / (Math.PI * 2) * A.moves.walk.dur); P.q2 ||= A.q.map(() => new THREE.Quaternion()); P.p2 ||= V(); A.read('idle', t / 4.6, P.q2, P.p2); A.q.forEach((q, i) => q.slerp(P.q2[i], 1 - P.w)); A.p.lerp(P.p2, 1 - P.w);
  for (const n of LEFT) A.q[A.list.indexOf(A.bone[n])].identity(); A.q[A.list.indexOf(A.bone.wristL)].setFromAxisAngle(P.along, P.turn1 ?? -.6); A.q[A.list.indexOf(A.bone.handL)].setFromAxisAngle(P.along, P.turn2 ?? -.85); A.toward(1); // the left arm stays under the robe, holding the bowl
}
const LEFT = ['uarmL', 'farmL', 'wristL', 'handL'];

const crowdMat = bodyMat('crowd', { map: photo(crowdPic), alphaTest: .42, side: 2, roughness: .78 }, { bump: 0, rim: .4 });
/** Someone at the roadside, standing still. Names: man0-2, elder0, woman0-1, girl0, mother0. */
/** Someone by the road, with a simpler body that takes over far away. */
export const townsfolk = name => { const l = new THREE.LOD(); for (const [tag, d] of [['', 0], ['far', PHONE ? 22 : 34]]) { const m = new THREE.Mesh(CROWD.mesh[name + tag], crowdMat); m.castShadow = !tag; m.receiveShadow = true; l.addLevel(m, d); } return l; };
// Villagers who throw things at the monk. Four moments of one throw share their points, and the graphics card melts one into the next.
const THROWERS = unpack(await inflate(throwBin), SIZE), throwerGeo = {};
export function makeThrower(name) {
  const g = throwerGeo[name] ||= (() => { const l = [0, 1, 2, 3].map(i => THROWERS.mesh[name + i]), b = l[0]; b.morphAttributes.position = l.map(x => x.attributes.position); b.morphAttributes.normal = l.map(x => x.attributes.normal); b.morphTargetsRelative = false; return b; })();
  const m = new THREE.Mesh(g, crowdMat); m.castShadow = true; m.receiveShadow = true; m.userData.hands = THROWERS.hands[name]; return m;
}
/** t: 0 waiting, 1 wound up, 2 letting go, 3 bent after the stone. Puts the hand's place, in the world, into out. */
export function poseThrower(m, t, out) {
  const a = Math.min(2, Math.floor(t)), k = t - a, h = m.userData.hands, I = m.morphTargetInfluences; for (let i = 0; i < 4; i++) I[i] = i === a ? 1 - k : i === a + 1 ? k : 0;
  const x = h[a][0] + (h[a + 1][0] - h[a][0]) * k, y = h[a][1] + (h[a + 1][1] - h[a][1]) * k, z = h[a][2] + (h[a + 1][2] - h[a][2]) * k, c = Math.cos(m.rotation.y), s = Math.sin(m.rotation.y); const g = m.scale.x; return out.set(m.position.x + (x * c + z * s) * g, m.position.y + y * g, m.position.z + (z * c - x * s) * g);
}
export function makeMother() { const g = new THREE.Group(), m = townsfolk('mother0'), b = new Builder(21); m.rotation.y = .5; g.add(m); return g; }

// Four-legged animals that run at the player. They face +z, toward the camera.
export const BEAST = unpack(await inflate(beastBin), SIZE);
const coat = {};
export function makeBeast(kind) {
  const root = new THREE.Group(), body = joint(root, 0, 0, 0), B = {}, all = BEAST.sk[kind], list = all.map(([n, par, h]) => { const o = new THREE.Bone(), p = par ? all.find(x => x[0] === par)[2] : [0, 0, 0]; o.position.set(h[0] - p[0], h[1] - p[1], h[2] - p[2]); (par ? B[par] : body).add(o); return B[n] = o; }); root.updateMatrixWorld(true);
  const big = kind === 'elephant', m = new THREE.SkinnedMesh(BEAST.mesh[kind], coat[kind] ||= bodyMat('crowd', { roughness: kind === 'hound' ? .6 : big ? .9 : .62 }, { grain: big ? 'mud' : 'skin', times: big ? [7, 7] : [26, 26], bump: big ? 1.6 : .5, rim: .6 })); m.bind(new THREE.Skeleton(list), new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; body.add(m);
  const b = new Builder(kind.length * 7), drape = (c, c2, w, y0, l, z0, z1, r) => { // a cloth laid over the back, following its curve
    const N = 18, M = 8, g = new THREE.PlaneGeometry(1, 1, N, M), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + .5) * 2 - 1, v = p.getY(i) + .5, a = Math.max(-1, Math.min(1, u * 1.7)) * 1.5, d = Math.max(0, Math.abs(u) - .59) / .41; p.setXYZ(i, Math.sin(a) * w * (1 + d * .05) + Math.sin(v * 16) * .012 * d, y0 - r + Math.cos(a) * r - d * l, z0 + (z1 - z0) * v); } g.computeVertexNormals(); const q = g.clone(); q.index.array.reverse(); q.computeVertexNormals(); const edge = (x, y, z) => { const e = Math.min(z - z0, z1 - z, (y - (y0 - r - l)) * 1); return e < .05 || e > .09 && e < .12 ? c2 : c; }; for (const o of [g, q]) b.add(o, c, [0, 0, 0], [0, 0, 0], 1, { m: 'cloth', paint: edge, jitter: 0 }); };
  if (big) { drape(0x8a1f22, 0xc79a42, .85, 2.53, .55, -.85, .55, .85); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.sph(0xb98a3a, [s * .92, 1.08, -.8 + i * .165], [.035, .06, .035], [0, 0, 0], { lo: 1, m: 'brass' }); }
  else if (kind === 'horse') { drape(0x8f2a22, 0xc79a42, .325, 1.565, .2, -.42, .22, .32); b.limb(0x4a2c1a, [[0, 1.62, .2], [0, 1.6, -.05], [0, 1.67, -.3]], [.1, .13, .1], { n: 8, seg: 9, m: 'leather' }); }
  else if (kind === 'kanthaka') { drape(0xc78a22, 0xf0e0b8, .325, 1.565, .18, -.42, .22, .32); }
  if (big || kind === 'horse' || kind === 'kanthaka') B.root.add(b.mesh(charMat));
  if (kind === 'horse' || kind === 'kanthaka' || kind === 'bull') { const h = new Builder(3), bull = kind === 'bull'; if (bull) { for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; h.sph(i % 3 ? 0xe0921a : 0xa8301a, [Math.sin(a) * .27, -.06 + Math.cos(a) * .32, .12 - Math.cos(a) * .12], [.055, .05, .055], [i, 0, 0], { lo: 1, m: 'cloth' }); } } else { const L = kind === 'horse' ? 0x3a2014 : 0xb98a3a, m = { n: 12, seg: 5, m: kind === 'horse' ? 'leather' : 'brass' }; for (const s of [-1, 1]) h.tube(L, [[0, .72, .56], [s * .098, .62, .58], [s * .104, .44, .56], [s * .07, .36, .78], [s * .03, .29, .9]], .011, m).tube(L, [[s * .07, .36, .8], [s * .15, .3, .45], [s * .13, .24, .0], [s * .05, .24, -.35]], .009, m); h.tor(L, [0, .37, .82], .078, .011, [.9, 0, 0], { seg: 16, m: m.m }); } B.neck.add(h.mesh(charMat)); }
  return { root, body, B, kind, H: { elephant: 2.9, horse: 2.2, kanthaka: 1.62, bull: 1.75 }[kind] || 1.3 };
}
export function poseBeast(q, t) {
  const { B, body, kind } = q, big = kind === 'elephant', cat = kind === 'tiger' || kind === 'hound', w = Math.sin, A = big ? .42 : .72; if (big) t *= .72;
  // elephants amble; the rest gallop, hind pair first, then the front
  const ph = big ? { hL: 0, fL: 1.35, hR: 3.14, fR: 4.5 } : { hL: 0, hR: .55, fL: 2.6, fR: 3.25 }; for (const s of ['L', 'R']) { const f = t - ph['f' + s], h = t - ph['h' + s]; B['f' + s].rotation.x = w(f) * A - .08; B['g' + s].rotation.x = Math.max(0, w(f + 1.75)) * A * 1.75; B['h' + s].rotation.x = w(h) * A * .95 + .05; B['k' + s].rotation.x = -Math.max(0, w(h - 1.35)) * A * 1.1 * (big ? -1 : -.9) - (big ? 0 : .12); }
  const g = big ? w(t * 2) * .03 : w(t - .6); body.position.y = big ? Math.abs(w(t)) * .05 : (w(t + 1.1) + 1) * (cat ? .09 : .08); body.rotation.x = big ? .012 * w(t * 2) : g * (cat ? .1 : .075); B.neck.rotation.x = big ? w(t * 2) * .05 : -g * .14 + .06; B.tail.rotation.set(big ? .2 : .75 + w(t) * .14, 0, w(t * .7) * .16);
  if (B.trunk) { B.trunk.rotation.set(-.25 + w(t * .8) * .22, 0, w(t * .6) * .2); B.tip.rotation.x = -.3 + w(t * .8 - .7) * .3; B.earL.rotation.y = -.15 + w(t * .9) * .3; B.earR.rotation.y = .15 - w(t * .9) * .3; } else if (B.tip) B.tip.rotation.x = -.3 + w(t - 1) * .3;
}
