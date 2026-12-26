// Takes the pictures for the opening story out of the game itself. Run the game with /?bot, load this in the page, then: await story(url)
// Each picture is sent to url + name. Places are square; people come cut out, on a clear background.
window.story = async function (url, only) {
  const A = window.__ahimsaka, { scene, cam, renderer, hero, monk } = A, N = 1100, keep = A.MAPS.slice(), out = [], cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const send = async (name, c, q) => { const b = await new Promise(r => c.toBlob(r, 'image/webp', q)); out.push([name, c.width, c.height, Math.round(b.size / 1024)]); await fetch(url + name, { method: 'POST', body: b.slice() }); };
  const size = (w, h) => { renderer.setPixelRatio(1); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const aim = (fov, from, to) => { cam.fov = fov; cam.up.set(0, 1, 0); cam.position.set(...from); cam.lookAt(...to); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
  /** Goes to a place, empty of people and danger. */
  const go = (i, change = {}) => { keep.forEach((m, k) => { A.MAPS[k] = m; }); A.MAPS[i] = { ...keep[i], ...change }; A.setQuality(0); look(i, 5, { nextRow: 1e9, nextPower: 1e9 }); A.fingers.length = 0; for (const e of A.ents) (e.o.root || e.o).visible = e.patch.visible = false; A.advance(1 / 600); hero.root.visible = monk.root.visible = false; for (const o of scene.children) if (o.isInstancedMesh || o.isSprite || o.isPoints) o.visible = false; };
  const plate = async (name, fov, from, to, ex = 1.05) => { size(N, N); aim(fov, from, to); renderer.toneMappingExposure = ex; renderer.render(scene, cam); const c = cv(N, N); c.getContext('2d').drawImage(renderer.domElement, 0, 0); renderer.toneMappingExposure = 1.05; await send(name, c, .7); };
  /** Cuts something out: the same view on black and on white tells how clear each point is. */
  const cut = async (name, o, fov, from, to, w, h, frames = 1, pose = () => {}, q = .8, touch = () => {}) => {
    const hid = scene.children.filter(x => x !== o && !x.isLight && x.visible && !x.children.some(k => k.isLight)); hid.forEach(x => { x.visible = false; }); const fog = scene.fog, T = hero.root.constructor; scene.fog = null; o.visible = true; size(w * 2, h * 2); aim(fov, from, to);
    const shot = v => { renderer.setClearColor(v, 1); renderer.render(scene, cam); const c = cv(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(renderer.domElement, 0, 0, w, h); return g.getImageData(0, 0, w, h); };
    const c = cv(w * frames, h), g = c.getContext('2d');
    for (let f = 0; f < frames; f++) { pose(f / frames); o.updateMatrixWorld(true); const b = shot(0x000000), wh = shot(0xffffff), d = b.data; for (let i = 0; i < d.length; i += 4) { const a = 255 - Math.max(0, Math.min(wh.data[i] - d[i], wh.data[i + 1] - d[i + 1], wh.data[i + 2] - d[i + 2])); if (a < 6) { d[i + 3] = 0; continue; } for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, d[i + k] * 255 / a); d[i + 3] = a; } touch(d); g.putImageData(b, f * w, 0); }
    hid.forEach(x => { x.visible = true; }); scene.fog = fog; o.visible = false; renderer.setClearColor(0, 1); await send(name, c, q);
  };
  const want = n => !only || only.includes(n), calm = () => { hero.sword.visible = hero.shield.visible = hero.quiver.visible = hero.beads.parent.visible = false; }, armed = n => { hero.sword.visible = hero.shield.visible = hero.quiver.visible = hero.beads.parent.visible = true; hero.beads.count = n; };
  const person = (n, turn) => { const l = A.townsfolk(n), g = new hero.root.constructor(); l.autoUpdate = false; l.levels.forEach((v, i) => { v.object.visible = i === 0; }); l.rotation.y = turn; g.add(l); scene.add(g); return g; };
  const stand = () => { for (let i = 0; i < 40; i++) A.poseAhimsaka(hero, { phase: 0, stand: 1 }, 1 / 30); folded(); };
  /** Hands folded in front of him: each arm is turned from its resting line to hang down, then forward. */
  const folded = () => { const B = hero.A.bone, V = hero.A.p.constructor, Q = hero.A.q[0].constructor; for (const [s, x] of [['L', 1], ['R', -1]]) { for (const n of ['clav', 'uarm', 'farm', 'wrist', 'hand']) B[n + s].quaternion.identity(); const u = B['uarm' + s].quaternion.setFromUnitVectors(B['farm' + s].position.clone().normalize(), new V(x * .2, -1, .02).normalize()), f = new Q().setFromUnitVectors(B['wrist' + s].position.clone().normalize(), new V(-x * .62, -.28, .74).normalize()); B['farm' + s].quaternion.copy(u).invert().multiply(f); } };
  hero.root.position.set(0, 0, 0); hero.body.rotation.set(0, 0, 0);
  if (want(1)) { // the night he was born
    go(3, { id: 'night', sky: [0x0a1240, 0x24307c, 0x6a5aa0], fog: 0x3a3a78, near: 20, far: 130, sun: [0x9ab4ff, 1.7, [-8, 12, -8]], hemi: [0x5068c0, 0x3a2a50, 1.3], lamp: [0xffa040, 3.2], rim: [0x8aa0ff, .7], disc: [0xe8ecff, [.35, .42, -.85], .045], stars: 1 });
    await plate('night.webp', 62, [0, 3.2, 3], [0, 4.4, -12], .8);
    const g = new hero.root.constructor(), w = hero.sword.clone(); w.position.set(0, 0, 0); w.quaternion.identity(); w.rotation.set(0, .9, Math.PI); w.visible = true; g.add(w); scene.add(g); await cut('sword.webp', g, 20, [0, .3, 2.7], [0, .3, 0], 130, 660, 1, undefined, .85, d => { for (let i = 0; i < 130 * 430 * 4; i += 4) { const l = Math.max(d[i], d[i + 1], d[i + 2]), v = 150 + (l > 90 ? (l - 90) * .5 : 0) + (i / 4 % 130 < 65 ? 34 : -12); d[i] = v; d[i + 1] = v * .97; d[i + 2] = v * .88; } }); scene.remove(g);
  }
  if (want(2)) { // the best student at Takkasila
    go(0); await plate('school.webp', 55, [1.2, 1.8, 4], [-1.5, 2.6, -14]); calm(); stand(); hero.root.position.set(0, 0, 0); hero.root.rotation.y = Math.PI - .35; await cut('student.webp', hero.root, 26, [0, 1.35, 3.6], [0, 1.12, 0], 480, 640);
    const g = person('man0', .7), h = person('man1', -.5), k = person('man2', .2); h.position.set(.62, 0, -.2); k.position.set(-.66, 0, -.35); g.attach(h); g.attach(k); await cut('others.webp', g, 32, [0, 1.35, 4], [0, 1.1, 0], 640, 560); scene.remove(g);
  }
  if (want(3)) { // the fee
    go(0, { id: 'dusk', sky: [0x3a1238, 0xa82a2a, 0xff8a3a], fog: 0xb8482e, near: 14, far: 90, sun: [0xff8a4a, 3.6, [8, 6, -8]], hemi: [0xc05a50, 0x4a2030, 1.3], lamp: [0xff9040, 1.6], rim: [0xffa060, 1], disc: [0xffd08a, [.2, .2, -.9], .07], stars: .2 });
    await plate('dusk.webp', 55, [-1.2, 1.7, 4], [1.5, 2.6, -14]); const e = person('elder0', .25); await cut('teacher.webp', e, 24, [0, 1.5, 3.4], [0, 1.28, 0], 560, 680); scene.remove(e);
    calm(); stand(); hero.root.rotation.y = -.5; await cut('pupil.webp', hero.root, 26, [0, 1.35, 3.6], [0, 1.2, 0], 420, 560);
  }
  if (want(4)) { // the forest
    go(2, { id: 'blood', sky: [0x0a0a14, 0x4a0c14, 0xb01c1c], fog: 0x541414, near: 8, far: 70, sun: [0xff6a4a, 3, [6, 9, -8]], hemi: [0x9a4048, 0x2a1016, 1.4], lamp: [0xff4020, 1], rim: [0xff5030, 1.2], disc: [0xff5a3a, [0, .28, -.9], .11], stars: .4 });
    await plate('forest.webp', 60, [0, 1.7, 4], [0, 3.2, -12]); armed(40); for (let i = 0; i < 40; i++) A.poseAhimsaka(hero, { phase: 1.2 }, 1 / 30); hero.root.rotation.y = Math.PI - .3; await cut('killer.webp', hero.root, 27, [0, 1.35, 3.4], [0, 1.2, 0], 620, 720);
  }
  if (want(5)) { // the monk on the road
    go(1, { id: 'gold', sky: [0x3a5aa8, 0xf0a050, 0xffd890], fog: 0xf0b878, near: 24, far: 150, sun: [0xffc070, 4.2, [-2, 6, -12]], hemi: [0xe0b0a0, 0x9a6a48, 1.7], rim: [0xffd890, 1.1], disc: [0xfff0c0, [0, .14, -1], .08] });
    await plate('road.webp', 58, [0, 2.3, 4], [0, 2.7, -14]); monk.glow.visible = false; const halo = monk.A.bone.head.children.find(x => x.isMesh); halo.visible = false; monk.root.position.set(0, 0, 0); monk.root.rotation.y = 0; for (let i = 0; i < 60; i++) A.poseBuddha(monk, 0, true);
    await cut('monk.webp', monk.root, 25.5, [0, 1.6, 5.4], [0, 1.08, 0], 170, 380, 12, t => A.poseBuddha(monk, t * Math.PI * 2, true)); monk.glow.visible = halo.visible = true;
    armed(40); hero.root.rotation.y = 0; hero.root.position.set(0, 0, 0); for (let i = 0; i < 40; i++) A.poseAhimsaka(hero, { phase: 0 }, 1 / 30); await cut('runner.webp', hero.root, 26, [0, 1.8, 5], [0, .95, 0], 300, 440, 12, t => A.poseAhimsaka(hero, { phase: t * Math.PI * 2 }, 1));
  }
  keep.forEach((m, k) => { A.MAPS[k] = m; }); return JSON.stringify(out);
};
