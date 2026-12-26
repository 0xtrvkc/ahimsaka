// Paste into the page (or load through a test runner). Plays the real game code with no rendering, as fast as it can.
if (!/tale/.test(location.search)) { window.tale?.end(); document.getElementById('tale')?.remove(); }
window.bot = function (opts = {}) {
  const A = window.__ahimsaka, skill = opts.skill ?? 1, max = opts.max ?? 700, log = { hits: [], maps: new Set(), hind: new Set(), pw: {} }; window.__manual = true; A.start(); let t = 0, gear = 2, wait = 0; const dt = 1 / 60;
  const st = { ...A.S.power };
  while (t < max && (A.mode === 'run' || (opts.finale && A.mode === 'fin'))) {
    const S = A.S; t += dt; wait -= dt; if (opts.god) S.gear = 2;
    const horizon = S.v * .95 + 4, near = A.ents.filter(e => !e.gone && e.d > S.D - 1 && e.d - S.D < horizon);
    if (A.mode === 'run' && wait <= 0) {
      const row = S.rows.find(r => r.d > S.D + .8), f = A.fingers.filter(f => f.d > S.D + 2 && f.d - S.D < horizon && f.y < 4), blocked = l => near.some(e => e.lane === l && (e.kind === 'tall'));
      let want = row && row.d - S.D < horizon ? row.safe : S.lane; if (f.length && Math.random() < skill) { const l = Math.round(f[0].x / A.LANE); if (!blocked(l)) want = l; }
      if (S.power.iddhi > 1 ) { const g = A.fingers.find(f => f.d > S.D + 1 && f.y > 4); if (g) want = Math.round(g.x / A.LANE); }
      if (want !== S.lane) { const n = S.lane + Math.sign(want - S.lane); if (!near.some(e => e.lane === n && Math.abs(e.d - S.D) < 2.2)) { A.act(want < S.lane ? 'l' : 'r'); wait = .1; } }
      const e = near.filter(e => e.lane === S.lane).sort((a, b) => a.d - b.d)[0]; if (e) { const tt = (e.d - S.D) / S.v; if (S.monk && e.cut) { if (e.d - S.D < 9) A.act('s'); } else if (e.id === 'shade' && e.d - S.D < 6) A.act('s'); else if (e.kind === 'low' && tt < .36 && tt > .1) A.act('u'); else if (e.kind === 'high' && tt < .3) A.act('d'); }
    }
    A.advance(dt); if (S.gear < gear) log.hits.push([Math.round(S.D), (S.dead?.id) || (A.ents.find(e => e.hit)?.id)]); gear = S.gear; if (S.hind) log.hind.add(S.hind.id); for (const k in S.power) if (S.power[k] > 0) log.pw[k] = 1;
  }
  const S = A.S; window.__manual = !!opts.hold; return JSON.stringify({ t: Math.round(t), mode: A.mode, D: Math.round(S.D), v: +S.v.toFixed(1), fingers: S.fingers, score: Math.round(S.score), chain: S.best, dead: S.dead?.id, hits: log.hits, hind: [...log.hind], pw: Object.keys(log.pw), stage: S.fin?.stage, lotus: S.lotus, monkFrom: S.monk });
};
// Starts straight in the monk's half. monk(200) then plays 200 seconds of it as the fairness test does.
window.monk = function (lotus = 0) { const A = window.__ahimsaka; ending(28.95); for (let i = 0; i < 1200 && !A.S.monk; i++) A.advance(1 / 60); A.S.lotus = lotus; return A.mode;
};
// Is there always a way through? Checks that the monk's lane is never blocked.
window.fairness = function (seconds = 400, asMonk) {
  const A = window.__ahimsaka; window.__manual = true; asMonk ? monk() : A.start(); window.__manual = true; let bad = 0, rows = new Set(), clip = 0; for (let i = 0; i < seconds * 60; i++) { const S = A.S; S.gear = 2; S.inv = 1; A.advance(1 / 60); if (A.mode !== 'run') break;
    for (const r of S.rows) if (!rows.has(r)) { rows.add(r); const inRow = A.ents.filter(e => Math.abs(e.d - r.d) < 2 && !e.run); if (!r.full && inRow.some(e => e.lane === r.safe)) bad++; if (inRow.length === 3 && !inRow.some(e => e.kind !== 'tall')) bad++; }
    for (const e of A.ents) if (!e.gone && !r_full(S, e) && Math.abs(e.d - S.D - S.gap) < e.depth && Math.abs(S.bx - e.lane * A.LANE) < 1.15 && !e.clip) { e.clip = 1; clip++; } }
  window.__manual = false; return JSON.stringify({ rows: rows.size, blockedSafeLanes: bad, monkTouchedObstacle: clip, D: Math.round(A.S.D) }); function r_full(S, e) { return S.rows.some(r => r.full && Math.abs(r.d - e.d) < 2); }
};
// Jump to a place and hold still there, to look at it. i: 0 to 4 for the maps, 5 for Jetavana.
window.look = function (i, secs = 4, more = {}) {
  const A = window.__ahimsaka; if (window._maps) { window._maps.forEach((m, k) => { A.MAPS[k] = m; }); window._maps = null; } window.__manual = true; A.start(); const S = A.S; S.D = i * 420 + 40; S.nextChunk = Math.floor(S.D / 30) * 30 - 30; S.nextRow = S.D + 30; S.lotusD = S.D + 8; S.row = 20; S.nextHind = 1e9; S.nextPower = 22; S.v = 18; Object.assign(S, more);
  if (i === 5) { const M = A.MAPS.slice(); for (let k = 0; k < 5; k++) A.MAPS[k] = { ...A.JETAVANA, low: M[k].low, high: M[k].high, tall: M[k].tall, mover: M[k].mover }; window._maps = M; }
  for (let t = 0; t < secs * 60; t++) { S.gear = 2; S.inv = 1; A.advance(1 / 60); } S.inv = 0; A.hero.root.visible = true; A.advance(1 / 600); A.render(); return A.renderer.info.render.calls + ' calls, ' + A.renderer.info.render.triangles + ' tris';
};
// Close-up of the next finger on the road.
window.closeup = function (dist = 1.5) { const A = window.__ahimsaka, f = A.fingers.find(f => f.d > A.S.D + 6), z = A.S.D - f.d; A.cam.position.set(f.x, f.y + dist * .4, z + dist); A.cam.lookAt(f.x, f.y, z); A.cam.updateMatrixWorld(); A.render(); };
// Milliseconds a frame really takes, waiting for the graphics card each time.
window.cost = function (n = 40) { const A = window.__ahimsaka, gl = A.renderer.getContext(), px = new Uint8Array(4), one = () => { A.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }; one(); const t = performance.now(); for (let i = 0; i < n; i++) one(); return +((performance.now() - t) / n).toFixed(1); };
// Size of the shapes held in memory, in MB, and how many separate things are drawn.
window.memory3d = function () { const A = window.__ahimsaka, seen = new Set(); let b = 0; const add = o => o.traverse(m => { const g = m.geometry; if (!g || seen.has(g)) return; seen.add(g); for (const a of [...Object.values(g.attributes), g.index]) if (a) b += a.array.byteLength; }); add(A.scene); for (const M of [...A.MAPS, A.JETAVANA]) for (const v of M._p?.variants || []) if (v) add(v); return +(b / 1048576).toFixed(1); };
// Lines up obstacles or animals side by side in one place, and looks at them. zoo(3, ['torana:1', 'horse', 'cetiya']), where :1 picks a shape
window.zoo = function (i, ids, dist = 7, y = 1.9) { look(i, .2, { nextRow: 1e9, nextPower: 1e9 }); const A = window.__ahimsaka, S = A.S; for (const e of A.ents) e.o.root ? e.o.root.visible = false : e.o.visible = false; A.fingers.length = 0; const made = ids.map(id => { const [n, s] = id.split(':'); return A.spawn(n, 0, S.D + 9, s && +s); }); A.advance(1 / 600); made.forEach((e, k) => { const r = e.o.root || e.o; r.visible = true; r.position.x = (k - (ids.length - 1) / 2) * 2.7; r.position.z = -9; r.rotation.y = e.o.root ? .75 : .15; if (e.patch) e.patch.visible = false; }); A.hero.root.visible = false; A.cam.position.set(0, y, -9 + dist); A.cam.lookAt(0, 1.25, -9); A.cam.updateMatrixWorld(); A.render(); };
// The hero from any side in one pose. pose(0, 'u', .25) is a jump a quarter second in; angle 0 is behind him.
window.pose = function (i, act, after = .25, angle = 0, dist = 3.4, more = {}) { look(i, .6, { nextRow: 1e9, nextPower: 1e9, ...more }); const A = window.__ahimsaka; for (const e of A.ents) e.gone = true; A.S.inv = 0; if (typeof act === 'function') act(A); else if (act) A.act(act); for (let t = 0; t < after * 60; t++) A.advance(1 / 60); const p = A.hero.root.position; A.hero.root.visible = true; A.cam.position.set(p.x + Math.sin(angle) * dist, p.y + 1.35, p.z + Math.cos(angle) * dist); A.cam.lookAt(p.x, p.y + .95, p.z); A.cam.updateMatrixWorld(); A.render(); };
// Several poses in one picture: sheet([[0, 'u', .2, 1.2], ...])
window.contact = function (list, w = 420, h = 420) { document.getElementById('_c')?.remove(); const c = document.createElement('canvas'), n = Math.min(4, list.length), g = c.getContext('2d'); c.id = '_c'; c.width = n * w; c.height = Math.ceil(list.length / n) * h; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:100vw'; const src = window.__ahimsaka.renderer.domElement; list.forEach((a, k) => { pose(...a); const s = Math.min(src.width, src.height); g.drawImage(src, (src.width - s) / 2, (src.height - s) / 2, s, s, (k % n) * w, Math.floor(k / n) * h, w, h); }); document.body.append(c); };
// Plays the ending and stops t seconds into it, looking from a chosen side.
window.ending = function (t = 20, angle, dist = 4, y = 1.4, at = 'monk') { look(4, .3, { fingers: 998 }); const A = window.__ahimsaka; A.S.fingers = 998; for (let i = 0; i < 60 * 60 && !A.S.fin; i++) { A.S.gear = 2; A.S.inv = 1; if (!A.fingers.length) A.S.nextRow = A.S.D + 20; const f = A.fingers.find(f => f.d > A.S.D + 1); if (f) A.S.lane = Math.round(f.x / A.LANE); A.advance(1 / 60); } const go = Math.round(t * 60); for (let i = 0; i < go; i++) { A.S.gear = Math.max(A.S.gear, 0); A.advance(1 / 60); } if (angle !== undefined) { const p = A[at].root.position; A.cam.position.set(p.x + Math.sin(angle) * dist, y, p.z + Math.cos(angle) * dist); A.cam.lookAt(p.x, y - .1, p.z); A.cam.updateMatrixWorld(); } A.render(); return JSON.stringify({ mode: A.mode, stage: A.S.fin?.stage, t: A.S.fin?.t }); };
// Every shape of several obstacles in one picture, a row for each: shapes([[0, 'column', 4], [1, 'jars', 3]])
window.shapesheet = function (rows, w = 1100, h = 260) { document.getElementById('_c')?.remove(); const c = document.createElement('canvas'), g = c.getContext('2d'); c.id = '_c'; c.width = w; c.height = h * rows.length; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;height:100vh;background:#000'; const src = window.__ahimsaka.renderer.domElement; rows.forEach(([i, id, n], k) => { zoo(i, Array.from({ length: n }, (_, v) => id + ':' + v), 6.4, 1.8); const H = src.width * h / w; g.drawImage(src, 0, (src.height - H) * .5, src.width, H, 0, k * h, w, h); }); document.body.append(c); };
