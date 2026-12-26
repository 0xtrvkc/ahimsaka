import * as THREE from 'three';
import { Builder, charMat, metalMat, glowMat, canvasTex } from './builder.js';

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

// All characters face -z, away from the camera.
export function makeAhimsaka() {
  const root = new THREE.Group(), body = joint(root, 0, 0, 0), hips = joint(body, 0, .96, 0), P = { root, body, hips };
  let b = new Builder(3, 'skin');
  // waistcloth
  b.lathe(CLOTH, [[.17, .1], [.2, .04], [.225, -.05], [.25, -.2], [.27, -.33], [.255, -.34], [.2, -.1]], [0, 0, 0], [0, 0, 0], [1, 1, .82], { m: 'cloth' }).tor(GOLD, [0, -.325, 0], .268, .014, [Math.PI / 2, 0, 0]);
  b.tor(LEATHER, [0, .06, 0], .195, .035, [Math.PI / 2, 0, 0]).tor(GOLD, [0, .1, 0], .185, .014, [Math.PI / 2, 0, 0]);
  hips.add(b.mesh(charMat));
  const tail = joint(hips, 0, 0, .17); b.box(CLOTH2, [0, -.27, .015], [.2, .56, .025]).box(GOLD, [0, -.53, .017], [.2, .035, .03]); tail.add(b.mesh(charMat)); P.tail = tail;
  const sash = joint(hips, .13, .04, .15); b.box(0x18b8b0, [0, -.2, .02], [.1, .46, .02]); sash.add(b.mesh(charMat)); P.sash = sash;
  const torso = joint(hips, 0, .1, 0); P.torso = torso;
  b.lathe(SKIN, [[.001, -.02], [.16, 0], [.165, .08], [.19, .2], [.235, .33], [.25, .42], [.2, .52], [.09, .58], [.001, .6]], [0, 0, 0], [0, 0, 0], [1, 1, .68]);
  for (const s of [-1, 1]) {
    b.sph(SKIN, [s * .115, .38, .085], [.115, .14, .075], [0, 0, s * .25]);   // shoulder blades
    b.sph(SKIN, [s * .1, .4, -.1], [.12, .1, .07]);                            // chest
    b.sph(SKIN2, [s * .065, .16, .09], [.05, .14, .045]);                      // lower back
    b.sph(SKIN, [s * .255, .455, 0], [.1, .1, .1]);
    b.cap(SKIN, [s * .12, .53, .01], .055, .12, [0, 0, s * 1.15]);
  }
  b.box(0x5f3018, [0, .3, .137], [.014, .34, .02], [0, 0, 0]);
  b.cyl(SKIN2, [0, .6, 0], .062, .078, .14); torso.add(b.mesh(charMat));
  // the finger garland: fills up as the count climbs
  const gar = joint(torso, 0, 0, 0), N = 44, fg = new THREE.CapsuleGeometry(.024, .085, 4, 8); { const p = fg.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(p.getY(i) > .022 ? [.55, .005, .01] : [.9, .5, .28], i * 3); fg.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  const curve = new THREE.CatmullRomCurve3([V(0, .3, .2), V(.13, .4, .19), V(.19, .56, .07), V(.15, .56, -.08), V(.1, .33, -.2), V(0, .2, -.21), V(-.1, .33, -.2), V(-.15, .56, -.08), V(-.19, .56, .07), V(-.13, .4, .19)], true);
  b.add(new THREE.TubeGeometry(curve, 50, .009, 5, true), 0x6b1712); gar.add(b.mesh(charMat));
  const beads = new THREE.InstancedMesh(fg, new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: .3, clearcoat: .6 }), N), m = new THREE.Matrix4();
  const q = new THREE.Quaternion(), up = V(0, -1, 0);
  for (let i = 0; i < N; i++) { const k = ((i % 2 ? -(i + 1) / 2 : i / 2) / N + 1) % 1, p = curve.getPointAt(k), out = V(p.x, 0, p.z).normalize(); q.setFromUnitVectors(up, out.multiplyScalar(.45).add(V(0, -1, 0)).normalize()); m.compose(p.add(V(0, -.05, 0)), q, V(1, 1, 1)); beads.setMatrixAt(i, m); }
  beads.count = 3; beads.castShadow = true; gar.add(beads); P.beads = beads; P.beadMax = N;
  // head
  const head = joint(torso, 0, .7, 0); P.head = head;
  b.sph(SKIN, [0, .1, -.01], [.115, .14, .125]).sph(SKIN, [0, .02, -.05], [.085, .08, .08]).cone(SKIN2, [0, .08, -.135], .025, .06, [-1.2, 0, 0]);
  for (const s of [-1, 1]) b.sph(SKIN2, [s * .118, .09, .01], [.022, .04, .03]);
  b.sph(HAIR, [0, .165, .03], [.133, .125, .128], [0, 0, 0], { m: 'hair' }).sph(HAIR, [0, -.022, -.058], [.088, .075, .07], [0, 0, 0], { m: 'hair' }).cone(HAIR, [0, -.1, -.075], .06, .12, [Math.PI - .25, 0, 0], { m: 'hair' });
  b.sph(SKIN, [0, .085, -.142], [.026, .024, .024]).sph(SKIN, [0, .125, -.13], [.015, .04, .016]).sph(SKIN2, [0, .165, -.108], [.085, .02, .03]);
  b.sph(0x2a0608, [0, .02, -.122], [.046, .02, .016]).box(0xfff4dc, [0, .026, -.137], [.066, .013, .006], [0, 0, 0], { m: 'glaze' });
  for (const s of [-1, 1]) { b.sph(0xfff8ea, [s * .047, .122, -.112], [.029, .02, .019], [0, 0, s * .15], { m: 'glaze', dirt: 0 }).sph(0x2a0a06, [s * .043, .12, -.1285], [.0115, .013, .006], [0, 0, 0], { m: 'glaze', dirt: 0 }).box(HAIR, [s * .05, .156, -.127], [.066, .018, .024], [0, s * -.25, s * .38], { m: 'hair' }).box(HAIR, [s * .032, .052, -.134], [.056, .016, .016], [0, s * -.2, s * -.3], { m: 'hair' }).cone(HAIR, [s * .066, .03, -.112], .013, .05, [Math.PI, 0, s * .5], { m: 'hair', seg: 6 }).sph(HAIR, [s * .1, .03, -.03], [.03, .07, .05], [0, 0, 0], { m: 'hair' }).tor(GOLD, [s * .128, .035, .0], .022, .006, [0, Math.PI / 2, 0]); }
  for (const y of [.075, .058]) b.box(0xa0000c, [-.076, y, -.104], [.04, .008, .012], [0, .6, -.2], { m: 'wet' });
  b.sph(HAIR, [0, .31, .03], [.075, .075, .075]).tor(0x18d0c0, [0, .255, .03], .055, .022, [Math.PI / 2, 0, 0]);
  const r = b.r; for (let i = 0; i < 34; i++) { const a = (i / 34 - .5) * 3.5, l = .2 + r() * .16; b.cone(HAIR, [Math.sin(a) * .125, .07 - r() * .07, .03 + Math.cos(a) * .115], .036, l, [Math.PI - .35 - r() * .3, 0, -Math.sin(a) * .35], { seg: 5 }); }
  head.add(b.mesh(charMat));
  // arms
  const arm = s => {
    const sh = joint(torso, s * .27, .455, 0); b.cap(SKIN, [0, -.14, 0], .062, .19).sph(SKIN, [0, -.1, .015], [.075, .1, .075]).tor(GOLD, [0, -.09, 0], .074, .013, [Math.PI / 2, 0, 0]); sh.add(b.mesh(charMat));
    const el = joint(sh, 0, -.29, 0); b.cap(SKIN, [0, -.12, 0], .05, .16).sph(SKIN, [0, -.07, 0], [.058, .08, .058]).cyl(LEATHER, [0, -.18, 0], .056, .052, .09).sph(SKIN2, [0, -.285, -.01], [.05, .06, .05]); el.add(b.mesh(charMat)); return [sh, el];
  };
  [P.shL, P.elL] = arm(-1); [P.shR, P.elR] = arm(1);
  const sword = joint(P.elR, 0, -.29, 0); P.sword = sword; sword.rotation.x = 1.45;
  b.cyl(LEATHER, [0, 0, 0], .02, .02, .17).sph(GOLD, [0, .1, 0], .036).box(GOLD, [0, -.09, 0], [.17, .03, .05]);
  b.box(0xd5dbe0, [0, -.38, 0], [.062, .56, .016], [0, 0, 0], { m: 'steel' }).box(0xd5dbe0, [0, -.72, 0], [.085, .16, .016], [0, 0, 0], { m: 'steel' }).add(new THREE.ConeGeometry(.0425, .13, 4).rotateY(Math.PI / 4).scale(1.41, 1, .27), 0xd5dbe0, [0, -.865, 0], [Math.PI, 0, 0], 1, { m: 'steel', flat: 1 }).box(0xa0000c, [.012, -.7, -.007], [.045, .2, .006], [0, 0, .1], { m: 'wet' }); sword.add(b.mesh(metalMat));
  // gear he loses when hit: a shield on the left arm, then bow and quiver
  const shield = joint(P.elL, -.075, -.14, 0); P.shield = shield;
  b.sph(0x0f7f94, [0, 0, 0], [.07, .3, .3]).tor(GOLD, [-.012, 0, 0], .29, .022, [0, Math.PI / 2, 0]).sph(GOLD, [-.07, 0, 0], [.04, .075, .075]);
  for (let i = 0; i < 8; i++) b.sph(GOLD, [-.05, Math.sin(i * .785) * .2, Math.cos(i * .785) * .2], .02); shield.add(b.mesh(charMat));
  const quiver = joint(torso, .0, .3, .2); P.quiver = quiver; quiver.rotation.z = -.5;
  b.cyl(LEATHER, [0, 0, 0], .06, .048, .42).tor(GOLD, [0, .19, 0], .06, .012, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 6; i++) { const x = Math.cos(i) * .03, z = Math.sin(i) * .03; b.cyl(0xc9a26b, [x, .27, z], .006, .006, .2, [0, 0, 0], { seg: 4 }); b.box(i % 2 ? 0xe8e0d0 : 0xb3402a, [x, .35, z], [.035, .09, .006], [0, i, 0]); }
  b.tube(0x5a3318, [[-.13, .42, .04], [-.17, .2, .06], [-.11, 0, .05], [-.17, -.22, .06], [-.13, -.44, .04]], .016, { n: 20 }).cyl(0xe8e0d0, [-.13, -.01, .04], .004, .004, .86, [0, 0, 0], { seg: 4 }); quiver.add(b.mesh(charMat));
  // legs
  const leg = s => {
    const hp = joint(hips, s * .105, -.03, 0); b.cap(SKIN, [0, -.2, 0], .085, .26).sph(SKIN, [0, -.14, .02], [.1, .16, .1]); hp.add(b.mesh(charMat));
    const kn = joint(hp, 0, -.43, 0); b.cap(SKIN, [0, -.2, 0], .056, .3).sph(SKIN, [0, -.13, .03], [.064, .12, .064]).tor(GOLD, [0, -.36, 0], .06, .014, [Math.PI / 2, 0, 0]).sph(SKIN2, [0, -.445, -.06], [.052, .042, .12]); kn.add(b.mesh(charMat)); return [hp, kn];
  };
  [P.hpL, P.knL] = leg(-1); [P.hpR, P.knR] = leg(1);
  root.scale.setScalar(1.08);
  // monk's robe for the ending
  const robe = joint(torso, 0, 0, 0); b.lathe(0xc96a1c, [[.27, -.42], [.25, -.2], [.215, .05], [.255, .3], [.265, .42], [.2, .54], [.1, .58]], [0, 0, 0], [0, 0, 0], [1.03, 1, .8]); robe.add(b.mesh(charMat)); robe.visible = false; P.robe = robe;
  return P;
}

const L = THREE.MathUtils.lerp, D = THREE.MathUtils.damp;
export function poseAhimsaka(P, st, dt) {
  const t = st.phase, k = 16, s = Math.sin(t), c = Math.cos(t), T = {};
  if (st.kneel) Object.assign(T, { y: .5, tx: -.3 - st.kneel * .3, hL: .5, hR: .5, kL: -2.0, kR: -2.0, sL: 1.0, sR: 1.0, eL: 1.6, eR: 1.6, zL: .28, zR: -.28, hx: -.25 });
  else if (st.stand) Object.assign(T, { y: .96, tx: -.03, hL: .02, hR: -.02, kL: -.04, kR: -.04, sL: .05, sR: .05, eL: .25, eR: .25, zL: -.12, zR: .12, hx: 0 });
  else if (st.ride) Object.assign(T, { y: 1.62 + Math.abs(s) * .1, tx: -.45, hL: .9, hR: .9, kL: -1.3, kR: -1.3, sL: .9, sR: 1.9, eL: .7, eR: .5, zL: -.1, zR: .2, hx: .3 });
  else if (st.fly) Object.assign(T, { y: .96 + s * .03, tx: -.75, hL: .35 * s, hR: -.35 * s, kL: -.7, kR: -.5, sL: -.7, sR: -.7, eL: .2, eR: .2, zL: -.7, zR: .7, hx: .6 });
  else if (st.slide) Object.assign(T, { y: .36, tx: .75, hL: 1.75, hR: 1.35, kL: -.25, kR: -1.5, sL: -.5, sR: .3, eL: .4, eR: .6, zL: -.5, zR: .5, hx: -.5 });
  else if (st.air) Object.assign(T, { y: 1.0, tx: -.32, hL: 1.35, hR: -.35, kL: -1.5, kR: -.9, sL: -.9, sR: 1.2, eL: .9, eR: 1.1, zL: -.5, zR: .4, hx: .2 });
  else Object.assign(T, { y: .93 + Math.abs(c) * .085, tx: -.3, hL: s * 1.05 + .22, hR: -s * 1.05 + .22, kL: -.35 - Math.max(0, -c * 1.55), kR: -.35 - Math.max(0, c * 1.55), sL: -s * .95, sR: s * .95, eL: 1.35, eR: 1.25, zL: -.16, zR: .16, hx: .22 });
  if (st.slash > 0) { const u = 1 - st.slash; T.sR = L(2.7, -.3, u); T.eR = .25; T.zR = L(.9, -.9, u); T.ty = L(-.6, .6, u); }
  const d = (o, a, v, kk = k) => { o.rotation[a] = D(o.rotation[a], v, kk, dt); }, run = !st.kneel && !st.stand && !st.ride && !st.fly && !st.slide && !st.air, kk = run ? 30 : 14;
  P.hips.position.y = D(P.hips.position.y, T.y, kk, dt);
  d(P.torso, 'x', T.tx, 12); d(P.torso, 'y', T.ty ?? (run ? s * .16 : 0), 25); d(P.hips, 'y', run ? -s * .12 : 0, 20); d(P.head, 'x', T.hx, 12);
  d(P.hpL, 'x', T.hL, kk); d(P.hpR, 'x', T.hR, kk); d(P.knL, 'x', T.kL, kk); d(P.knR, 'x', T.kR, kk);
  d(P.shL, 'x', T.sL, kk); d(P.shR, 'x', T.sR, st.slash > 0 ? 45 : kk); d(P.shL, 'z', T.zL, 14); d(P.shR, 'z', T.zR, st.slash > 0 ? 45 : 14); d(P.elL, 'x', T.eL, kk); d(P.elR, 'x', T.eR, kk);
  P.tail.rotation.x = -(st.stand || st.kneel ? .05 : .55 + Math.sin(t * 2) * .22); P.sash.rotation.x = -(st.stand || st.kneel ? .05 : .7 + Math.sin(t * 2 + 1) * .3); P.sash.rotation.z = Math.sin(t) * .2;
  d(P.body, 'z', st.lean || 0, 14);
}

const ROBE = 0xff8208, ROBE2 = 0xe05c00, BSKIN = 0xf0b070;
export function makeBuddha() {
  const root = new THREE.Group(), body = joint(root, 0, 0, 0), P = { root, body }; let b = new Builder(9, 'robe');
  // robe, with folds pressed into the lathe
  const g = new THREE.LatheGeometry([[.25, .16], [.275, .2], [.262, .5], [.25, .85], [.235, 1.02], [.25, 1.22], [.27, 1.38], [.225, 1.5], [.1, 1.57], [.001, 1.58]].map(a => new THREE.Vector2(...a)), 64, 0, Math.PI * 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), f = 1 + .05 * Math.sin(a * 9 + y * 7) * Math.min(1, (1.6 - y)) + .03 * Math.sin(a * 17 - y * 5); p.setXYZ(i, x * f, y, z * f * .74); } g.computeVertexNormals();
  b.add(g, ROBE, [0, 0, 0], [0, 0, 0], 1, { ao: .3, jitter: 0 });
  b.sph(BSKIN, [.24, 1.42, 0], [.095, .1, .1]).sph(BSKIN, [.13, 1.47, .02], [.13, .075, .12]);                // bare right shoulder
  b.tube(ROBE2, [[-.24, 1.5, .07], [-.05, 1.36, .19], [.14, 1.14, .19], [.25, .98, .08]], .035, { n: 24 }).tube(ROBE2, [[-.27, 1.44, .06], [-.1, 1.26, .19], [.1, 1.04, .19], [.24, .9, .08]], .025, { n: 24 });
  b.box(ROBE2, [-.17, 1.13, .17], [.17, .74, .035], [.03, 0, .04]); b.cap(ROBE, [-.29, 1.18, -.03], .085, .4, [.1, 0, -.08]);
  b.sph(BSKIN, [-.2, .98, -.2], [.05, .05, .07]).lathe(0x2f2a28, [[.001, 0], [.09, .01], [.13, .07], [.125, .13], [.11, .135]], [-.1, .95, -.24]);
  b.cyl(BSKIN, [0, 1.6, 0], .06, .07, .14); body.add(b.mesh(charMat));
  const head = joint(body, 0, 1.66, 0); P.head = head;
  b.sph(BSKIN, [0, .11, 0], [.115, .145, .125]); for (const s of [-1, 1]) b.sph(BSKIN, [s * .12, .07, .01], [.018, .075, .026]);
  const HB = 0x1c2036; b.sph(HB, [0, .145, .012], [.122, .13, .13]).sph(HB, [0, .285, .015], [.062, .055, .062]);
  for (let i = 0; i < 90; i++) { const y = 1 - (i / 89) * 1.15, a = i * 2.39996, rr = Math.sqrt(Math.max(0, 1 - y * y)), z = Math.sin(a) * rr; if (y < .2 && z < -.1) continue; b.add(ICOS, HB, [Math.cos(a) * rr * .122, .145 + y * .13, .012 + z * .13], [0, 0, 0], .021); }
  // face, seen only when he turns
  for (const s of [-1, 1]) { b.box(0x3a2415, [s * .045, .115, -.119], [.042, .007, .01], [0, 0, s * .1]).box(0x2a1a10, [s * .045, .15, -.115], [.05, .006, .01], [0, 0, -s * .14]); }
  b.cone(BSKIN, [0, .095, -.13], .017, .07, [-.2, 0, 0]).box(0xa8553d, [0, .035, -.117], [.045, .01, .01]).sph(GOLD, [0, .165, -.123], .008); head.add(b.mesh(charMat));
  const arm = joint(body, .285, 1.42, 0); b.cap(BSKIN, [0, -.17, 0], .045, .26).cap(BSKIN, [0, -.42, -.02], .037, .2, [.08, 0, 0]).sph(BSKIN, [0, -.58, -.03], [.03, .065, .042]); arm.add(b.mesh(charMat)); P.arm = arm;
  const foot = s => { const f = joint(body, s * .1, .3, 0); b.cyl(BSKIN, [0, -.14, 0], .04, .036, .26).sph(BSKIN, [0, -.265, -.05], [.045, .032, .11]); f.add(b.mesh(charMat)); return f; }; P.fL = foot(-1); P.fR = foot(1);
  // halo
  const tex = canvasTex(256, 256, (c, w) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,225,150,.9)'); g.addColorStop(.35, 'rgba(255,196,92,.38)'); g.addColorStop(.62, 'rgba(255,170,60,.12)'); g.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); glow.scale.set(5.2, 5.2, 1); glow.position.set(0, 1.35, -.35); root.add(glow); P.glow = glow;
  const ring = new THREE.Mesh(new THREE.RingGeometry(.35, .385, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, .7), toneMapped: false, fog: false, side: 2 })); ring.position.set(0, .14, -.02); head.add(ring);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(.35, 48), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .32, fog: false, side: 2, depthWrite: false })); disc.position.copy(ring.position); disc.position.z -= .005; head.add(disc);
  root.scale.setScalar(1.3); return P;
}
const ICOS = new THREE.IcosahedronGeometry(1, 0);
export function poseBuddha(P, t, walking) {
  const s = walking ? Math.sin(t) : 0; P.body.position.y = walking ? Math.abs(Math.cos(t)) * .018 : 0; P.body.rotation.z = s * .015;
  P.fL.rotation.x = s * .45; P.fR.rotation.x = -s * .45; P.arm.rotation.x = -s * .22;
}

export function makeMother() {
  const b = new Builder(21, 'cloth'), g = new THREE.Group();
  b.lathe(0xe9dcc3, [[.27, .02], [.25, .4], [.2, .85], [.21, 1.1], [.19, 1.3], [.07, 1.4], [.001, 1.41]], [0, 0, 0], [0, 0, 0], [1, 1, .8]).lathe(0xd8c6a4, [[.17, 1.2], [.165, 1.42], [.13, 1.62], [.06, 1.7], [.001, 1.71]], [0, 0, .015]).sph(SKIN, [0, 1.53, .05], [.1, .125, .1]).sph(0xbdb5ad, [0, 1.6, .03], [.115, .09, .11]);
  b.cap(SKIN, [-.2, 1.08, .17], .04, .26, [1.1, 0, .2]).cap(SKIN, [.2, 1.08, .17], .04, .26, [1.1, 0, -.2]).lathe(0x8a4a26, [[.001, 0], [.12, .03], [.15, .1], [.14, .11]], [0, 1.05, .36]).sph(0xf6efe0, [0, 1.13, .36], [.12, .05, .12]);
  g.add(b.mesh(charMat)); return g;
}

// Four-legged animals that run at the player. They face +z, toward the camera.
export function makeBeast(kind) {
  const root = new THREE.Group(), b = new Builder(kind.length * 7, 'hide'), legs = []; let H = 1, stride = 1;
  const leg = (x, z, y, r, col, foot) => { const j = joint(root, x, y, z); b.cyl(col, [0, -y * .27, 0], r, r * .78, y * .56).cyl(col, [0, -y * .75, 0], r * .72, r * .62, y * .46).cyl(foot, [0, -y + .05, 0], r * .8, r * .92, .1); j.add(b.mesh(charMat)); legs.push(j); };
  if (kind === 'elephant') {
    const G = 0x6a7396, G2 = 0x535a80; H = 2.9; stride = .55;
    for (const [x, z] of [[-.42, .6], [.42, .6], [-.42, -.75], [.42, -.75]]) leg(x, z, 1.15, .23, G, G2);
    b.sph(G, [0, 1.65, -.1], [.82, .86, 1.3]).sph(G, [0, 2.05, 1.15], [.52, .6, .5]).sph(G, [0, 2.4, 1.05], [.38, .3, .32]);
    b.tube(G2, [[0, 2.05, 1.5], [0, 1.6, 1.85], [0, 1.05, 1.8], [.05, .65, 2.0], [.08, .7, 2.2]], .16, { n: 18, seg: 10 });
    for (const s of [-1, 1]) { b.sph(G2, [s * .72, 2.05, .95], [.42, .55, .09], [0, s * -.5, s * -.15]).sph(0xb98e84, [s * .73, 2.03, 1.0], [.3, .42, .07], [0, s * -.5, s * -.15]).tube(0xf3ead6, [[s * .26, 1.75, 1.5], [s * .36, 1.5, 1.85], [s * .34, 1.55, 2.2]], .06, { n: 10 }).sph(0x1a0d08, [s * .33, 2.18, 1.52], .05); }
    b.box(0xe0182c, [0, 2.44, -.1], [1.25, .1, 1.5]).box(0xe0182c, [-.8, 2.0, -.1], [.08, .9, 1.4], [0, 0, -.12]).box(0xe0182c, [.8, 2.0, -.1], [.08, .9, 1.4], [0, 0, .12]);
    for (const s of [-1, 1]) b.box(GOLD, [s * .87, 1.58, -.1], [.09, .09, 1.42]); b.box(GOLD, [0, 2.42, 1.33], [.5, .42, .06], [-.4, 0, .78]); b.cone(GOLD, [0, 2.75, 1.05], .13, .28);
  } else if (kind === 'horse' || kind === 'kanthaka') {
    const w = kind === 'kanthaka', C = w ? 0xf7f2ea : 0x5b3420, M = w ? 0xc9a565 : 0x1d120c; H = w ? 1.6 : 2.7;
    for (const [x, z] of [[-.2, .55], [.2, .55], [-.2, -.6], [.2, -.6]]) leg(x, z, .92, .085, C, 0x2a1c14);
    b.sph(C, [0, 1.2, -.02], [.31, .35, .86]).sph(C, [0, 1.24, -.55], [.32, .35, .38]).add(new THREE.CylinderGeometry(.13, .25, .8, 10), C, [0, 1.6, .82], [.6, 0, 0]).sph(C, [0, 1.95, 1.1], [.12, .15, .2]).cyl(C, [0, 1.83, 1.3], .075, .1, .32, [1.95, 0, 0]);
    for (const s of [-1, 1]) b.cone(C, [s * .07, 2.13, 1.02], .04, .14).sph(0x120a06, [s * .105, 1.98, 1.18], .025);
    for (let i = 0; i < 7; i++) b.box(M, [0, 2.08 - i * .1, .92 - i * .06], [.05, .2, .14], [.6, 0, 0]); b.tube(M, [[0, 1.38, -.8], [0, 1.42, -1.05], [0, 1.0, -1.2], [0, .55, -1.12]], w ? .1 : .075, { n: 12 });
    b.box(w ? 0xd9a441 : 0xd81e3a, [0, 1.5, -.05], [.5, .1, .6]).box(w ? GOLD : 0xd81e3a, [0, 1.3, -.05], [.66, .4, .5]);
    if (!w) { b.lathe(0x9b7a3c, [[.18, 1.5], [.2, 1.8], [.24, 2.1], [.08, 2.2]], [0, 0, -.05]).sph(SKIN, [0, 2.32, -.02], .12).cone(GOLD, [0, 2.48, -.02], .13, .24).cap(SKIN, [.27, 1.95, .1], .055, .3, [-.8, 0, .2]).cap(SKIN, [-.25, 1.9, .15], .055, .3, [-.9, 0, -.2]).cap(0xd81e3a, [.3, 1.35, .1], .08, .4).cap(0xd81e3a, [-.3, 1.35, .1], .08, .4).cyl(0x5a3318, [.36, 1.95, .55], .022, .022, 2.2, [1.45, 0, 0]).cone(0xd5dbe0, [.36, 1.82, 1.75], .06, .24, [1.45, 0, 0]); }
  } else if (kind === 'bull') {
    const C = 0xf4ead8, C2 = 0xc8a88a; H = 1.75; for (const [x, z] of [[-.25, .55], [.25, .55], [-.25, -.6], [.25, -.6]]) leg(x, z, .72, .1, C, 0x2a1c14);
    b.sph(C, [0, 1.1, -.05], [.42, .46, .95]).sph(C2, [0, 1.52, .4], [.2, .26, .28]).sph(C, [0, 1.22, .95], [.24, .26, .34]).sph(C2, [0, 1.08, 1.24], [.14, .13, .14]).box(C2, [0, .82, .75], [.06, .35, .5]);
    for (const s of [-1, 1]) b.tube(0x3a2a20, [[s * .15, 1.42, 1.0], [s * .38, 1.52, 1.02], [s * .42, 1.85, 1.0]], .045, { n: 10 }).sph(0x120a06, [s * .19, 1.28, 1.16], .035).sph(C2, [s * .32, 1.3, .9], [.13, .06, .05]); b.tor(0xc8412b, [0, 1.12, .72], .3, .04, [.3, 0, 0]);
  } else { // tiger or hound
    const h = kind === 'hound', C = h ? 0x1d1513 : 0xff7a10, C2 = h ? 0x3b1a12 : 0xf4e3c4; H = 1.2; for (const [x, z] of [[-.2, .5], [.2, .5], [-.2, -.6], [.2, -.6]]) leg(x, z, .62, .1, C, C2);
    b.sph(C, [0, .85, 0], [.3, .3, .85]).sph(C2, [0, .72, .05], [.24, .22, .72]).sph(C, [0, 1.08, .92], [.26, .25, .25]).sph(C2, [0, .99, 1.13], [.14, .11, .13]).sph(0x120a06, [0, 1.05, 1.25], [.05, .035, .03]).tube(C, [[0, .95, -.8], [0, 1.0, -1.2], [.1, 1.4, -1.45]], .05, { n: 10 });
    for (const s of [-1, 1]) { h ? b.cone(C, [s * .16, 1.36, .85], .08, .26) : b.sph(C, [s * .19, 1.3, .86], [.08, .09, .05]); b.sph(h ? 0xff5a1a : 0xffd24a, [s * .1, 1.13, 1.13], .035, [0, 0, 0], { glow: 1, boost: h ? 3 : 1.4 }); }
    if (!h) for (let i = 0; i < 7; i++) b.tor(0x1d120c, [0, .86, -.6 + i * .2], .29, .022, [0, 0, .5], { arc: 2.1 }); else for (let i = 0; i < 6; i++) b.cone(0xff5a1a, [0, 1.2, .5 - i * .2], .06, .26, [-.5, 0, 0], { glow: 1, boost: 2, seg: 5 });
  }
  const m = b.mesh(charMat); root.add(m); return { root, legs, H, stride };
}
export function poseBeast(q, t) { const a = q.stride * .85; q.legs.forEach((l, i) => { l.rotation.x = Math.sin(t + (i === 0 || i === 3 ? 0 : Math.PI) + (i > 1 ? .5 : 0)) * a; }); q.root.children.at(-1).position.y = Math.abs(Math.sin(t)) * .08; }
