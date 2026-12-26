// The second and third shape of every obstacle. The first is in obstacles.js.
import * as THREE from 'three';
const TIMBER = 0x7a5636, DARK = 0x4a3222, BAMBOO = 0xa08a4c, STONE = 0xc2b498, SAND = 0xcab38c, BRICK = 0x96543a, IRON = 0x55504e, ROPE = 0xa88c5c, STRAW = 0xc0a05c, WHITE = 0xd9cfba, P = Math.PI, S2 = [-1, 1], O = [0, 0, 0];
const DYES = [0x8f2a22, 0xc78a22, 0x2c4a6e, 0x7a3350, 0x54602c];
export function shapes({ box, rod, lash, sheet, oilLamp }) {
  const times = (n, f) => { for (let i = 0; i < n; i++) f(i); };
  const book = (b, x, y, z, r, c = 0x8f2a22) => { times(6, q => b.box(q % 2 ? 0xd8bf8a : 0xc4a870, [x, y - .06 + q * .024, z], [.5, .02, .8], r, { m: 'wood' })); for (const s of S2) b.box(DARK, [x, y + s * .09, z], [.54, .028, .84], r, { m: 'wood' }); b.box(c, [x, y, z], [.56, .215, .05], r, { m: 'cloth' }); };
  const eyes = (b, c, dx, y, z, r, x = 0) => { for (const s of S2) b.sph(c, [x + s * dx, y, z], [r, r * .52, r * .5], [0, 0, s * .35], { glow: 1, boost: 2.6 }); };
  const poles = (b, h = 2.5, m = 'bark', c = TIMBER, r = .08) => { for (const s of S2) rod(b, c, [s * 1.05, -.05, 0], [s * 1.02, h, 0], r, m); };
  const fruit = (b, c, x, y, z, w, r, n = 16) => times(n, i => { const a = i * 2.4, q = w * Math.sqrt(i / n); b.sph(c, [x + Math.cos(a) * q, y + (w - q) * .55, z + Math.sin(a) * q], [r, r * 1.1, r], [a, 0, a], { lo: 1, m: 'leather', jitter: .5 }); });
  const shaft = (b, r, y0, y1, seg, c = SAND, fl = 0) => { b.lathe(c, [[r * 1.12, y0], [r, y0 + .15], [r * .9, y1], [.001, y1]], O, O, 1, { seg, m: 'stone' }); times(fl, i => { const a = i / fl * P * 2; b.cyl(c, [Math.cos(a) * r * .96, (y0 + y1) / 2, Math.sin(a) * r * .96], r * .13, r * .15, y1 - y0 - .1, O, { seg: 6, m: 'stone' }); }); };
  return {
    manuscripts: [
      b => { // a low reading desk with books open and stacked
        box(b, TIMBER, [0, .5, 0], [2, .07, .9], 'plank'); for (const s of S2) { box(b, DARK, [s * .8, .24, 0], [.1, .48, .8], 'wood'); } rod(b, DARK, [-.8, .15, 0], [.8, .15, 0], .035); book(b, -.62, .66, 0, [0, .2, 0]); book(b, -.6, .86, 0, [0, -.12, 0], 0xb99a62); for (const s of S2) b.box(0xdcc692, [.42 + s * .2, .6, 0], [.4, .02, .55], [0, 0, s * .22], { m: 'wood' }); oilLamp(b, .85, .54, .2); },
      b => { // bundles spilled from a tipped chest
        b.box(TIMBER, [-.55, .34, 0], [.9, .6, .8], [0, .15, .22], { m: 'plank' }); for (const x of [-.8, -.3]) b.box(IRON, [x, .35, 0], [.06, .64, .84], [0, .15, .22], { m: 'iron' }); book(b, .25, .12, .15, [0, .7, 0]); book(b, .72, .12, -.2, [0, -.4, 0], 0x2c4a6e); book(b, .5, .34, 0, [.1, .25, .12], 0xc78a22); times(6, i => b.box(0xd8bf8a, [.1 + i * .16, .03, .5 + (i % 2) * .12], [.42, .01, .06], [0, b.r() * 2, 0], { m: 'wood' })); }],
    altar: [
      b => { // a round stepped hearth
        b.cyl(BRICK, [0, .13, 0], .95, 1.0, .26, O, { seg: 28, m: 'brick' }).cyl(BRICK, [0, .36, 0], .74, .78, .22, O, { seg: 28, m: 'brick' }).cyl(0x1c1411, [0, .48, 0], .56, .6, .04, O, { seg: 20, m: 'rock' }); times(7, i => b.flame([Math.cos(i * .9) * .28 * (i > 0), .46, Math.sin(i * .9) * .28 * (i > 0)], .6 + (i % 2) * .2, 1)); times(8, i => oilLamp(b, Math.cos(i * .785) * .86, .26, Math.sin(i * .785) * .86)); },
      b => { // three bronze fire bowls on stands
        for (const [x, h, k] of [[-.7, .42, .8], [0, .6, 1], [.7, .42, .8]]) { times(3, i => rod(b, IRON, [x + Math.cos(i * 2.1) * .24, 0, Math.sin(i * 2.1) * .24], [x + Math.cos(i * 2.1) * .12, h, Math.sin(i * 2.1) * .12], .025, 'iron')); b.lathe(0x9a7230, [[.001, 0], [.2, .03], [.32, .14], [.34, .2], [.29, .18], [.001, .08]], [x, h - .05, 0], O, k, { seg: 22, m: 'brass' }); b.flame([x, h + .05, 0], .55, .85); b.flame([x + .1, h + .05, .05], .4, .6); } }],
    jars: [
      (b, G) => { // one great storage jar on its side among smaller ones
        G.prop('planter_pot_clay', -.35, .4, 0, 1.0, .3, 0xd8a080, [1, 1.25, 1], 0, 1.45); G.prop('antique_ceramic_vase_01', .62, 0, .1, .9, 1, 0xc88c68).prop('antique_ceramic_vase_01', .9, 0, -.35, .7, 2, 0xe0b090).prop('planter_pot_clay', .45, 0, -.5, .55, 2, 0xc08060); },
      (b, G) => { // a potter's rack
        for (const y of [.12, .55]) box(b, TIMBER, [0, y, 0], [2, .05, .6], 'plank'); for (const s of S2) box(b, DARK, [s * .95, .3, 0], [.07, .6, .56], 'wood'); times(5, i => G.prop(i % 2 ? 'antique_ceramic_vase_01' : 'planter_pot_clay', -.78 + i * .39, .57, 0, .4 + (i % 2) * .06, i, [0xd8a080, 0xe0b898, 0xb87050][i % 3])); times(4, i => G.prop('planter_pot_clay', -.66 + i * .44, .15, .02, .34, i * 2, 0xc88c68)); }],
    fence: [
      b => { // a farm gate with a cross brace
        for (const x of [-1, 1]) rod(b, TIMBER, [x, -.05, 0], [x, 1.02, 0], .08, 'bark'); for (const y of [.2, .5, .8]) box(b, TIMBER, [0, y, 0], [1.95, .11, .05], 'plank'); b.box(TIMBER, [0, .5, .05], [2.0, .1, .04], [0, 0, .3], { m: 'plank' }); for (const s of S2) lash(b, s, .8, 0, .1); },
      b => { // a woven wattle hurdle
        times(8, i => rod(b, DARK, [-1 + i * .286, -.05, 0], [-1 + i * .286, .98 + b.r() * .08, 0], .032)); times(9, k => b.tube(k % 2 ? 0x8a7440 : BAMBOO, Array.from({ length: 15 }, (_, i) => [-1.08 + i * .154, .1 + k * .092, Math.sin(i * P / 2 + (k % 2) * P) * .055]), .03, { n: 28, seg: 5, m: 'wood' })); }],
    log: [
      (b, G) => { // a stack of cut trunks
        for (const [y, z] of [[.24, .26], [.24, -.26], [.64, 0]]) { b.limb(0x6b5a44, [[-1.1, y, z], [0, y + .02, z], [1.1, y, z]], [.25, .24, .25], { n: 10, seg: 14, m: 'bark' }); for (const s of S2) b.cyl(0xb09468, [s * 1.1, y, z], .22, .22, .03, [0, 0, P / 2], { seg: 16, m: 'wood' }); } for (const x of [-.6, .6]) b.tube(ROPE, [[x, .05, .55], [x, .5, .44], [x, .92, 0], [x, .5, -.44], [x, .05, -.55]], .025, { n: 16, seg: 5, m: 'cloth' }); G.tuft('grass', .9, .5, .4, .5); },
      (b, G) => { // a split trunk, hollow and mossy
        b.limb(0x5c4c38, [[-1.15, .3, .1], [-.3, .34, -.05], [.5, .5, 0], [1.1, .72, .1]], [.33, .33, .27, .16], { n: 20, seg: 14, m: 'bark', fine: .8 }).cyl(0x17100a, [-1.15, .3, .1], .24, .24, .04, [0, 0, P / 2], { seg: 16, m: 'wood' }); rod(b, 0x5c4c38, [.2, .5, 0], [.05, 1.0, .25], .06, 'bark'); rod(b, 0x5c4c38, [.7, .5, 0], [.9, 0, .3], .07, 'bark'); b.sph(0x647a30, [-.5, .6, 0], [.5, .1, .26], O, { m: 'bark' }); G.tuft('fern', -.8, .4, .7, .8).tuft('fern', .3, -.4, .6, .8).tuft('weed', .9, .35, .5, .5); }],
    roots: [
      (b, G) => { G.tuft('fern', .7, .35, .7, .9).tuft('weed', -.7, .4, .5, .6); G.prop('rock_07', -.85, -.05, .25, .55, 1, 0x8a8a70); },
      (b, G) => { b.sph(0x4b3a28, [0, -.05, 0], [1.05, .22, .6], O, { m: 'mud' }); G.tuft('grass', 0, .5, .4, .8).tuft('fern', .9, -.2, .5, .6); times(5, i => b.cyl(0xcbbfa0, [-.3 + i * .15, .16, .5], .014, .018, .14, O, { seg: 6, m: 'leather' }).lathe(0xc05a34, [[.08, 0], [.06, .04], [.001, .06]], [-.3 + i * .15, .22, .5], O, 1, { seg: 10, m: 'leather' })); }],
    spears: [
      b => { // crossed stakes
        rod(b, TIMBER, [-1.15, .5, 0], [1.15, .5, 0], .07, 'bark'); times(4, i => { const x = -.84 + i * .56; for (const s of S2) rod(b, 0x8a6a44, [x - s * .2, 0, -s * .3], [x + s * .2, .98, s * .3], .05, 'bark'); lash(b, x, .5, 0, .1); }); },
      b => { // a rack of spears and shields
        for (const s of S2) rod(b, TIMBER, [s * 1.0, -.05, 0], [s * 1.0, .8, 0], .06, 'bark'); for (const y of [.25, .68]) rod(b, TIMBER, [-1.05, y, 0], [1.05, y, 0], .04); times(6, i => { const x = -.8 + i * .32; rod(b, 0x8a6a44, [x, 0, .22], [x, .86, -.05], .024); b.add(new THREE.ConeGeometry(.045, .2, 4), 0x9aa0a4, [x, .94, -.07], [-.3, 0, 0], [1, 1, .4], { m: 'steel' }); }); for (const [x, c] of [[-.5, 0x8f2a22], [.5, 0x2c4a6e]]) b.lathe(c, [[.33, 0], [.3, .02], [.12, .09], [.001, .1]], [x, .42, .22], [P / 2 - .25, 0, 0], 1, { seg: 26, m: 'leather' }).tor(0x9a7230, [x, .42, .22], .32, .018, [-.25, 0, 0], { seg: 26, m: 'brass' }).sph(0x9a7230, [x, .44, .32], [.06, .06, .04], O, { m: 'brass' }); }],
    crates: [
      b => { // a fruit stall's low table
        box(b, TIMBER, [0, .4, 0], [2.05, .07, .95], 'plank'); for (const s of S2) for (const z of [-.36, .36]) box(b, DARK, [s * .9, .19, z], [.08, .38, .08], 'wood'); sheet(b, 0xc78a22, 0, .42, 2.0, .34, .5, 1); fruit(b, 0xc8781c, -.62, .5, 0, .3, .085, 20); fruit(b, 0x8a1f2a, .05, .5, 0, .28, .075, 20); fruit(b, 0x6f8a2a, .68, .5, 0, .28, .08, 20); },
      b => { // slatted crates
        for (const [x, y, z, r, c] of [[-.58, .27, 0, .1, 0xd8a81c], [.5, .27, .05, -.14, 0x9a2a22], [-.05, .27, -.42, .3, 0x6f8a2a]]) { for (const k of [-.17, 0, .17]) for (const s of S2) { b.box(TIMBER, [x + Math.sin(r) * s * .34, y + k, z + Math.cos(r) * s * .34], [.8, .12, .035], [0, r, 0], { m: 'plank' }); b.box(TIMBER, [x + Math.cos(r) * s * .4, y + k, z - Math.sin(r) * s * .4], [.035, .12, .68], [0, r, 0], { m: 'plank' }); } fruit(b, c, x, y + .2, z, .3, .09, 16); } }],
    firepit: [
      b => { // a crack in the ground with fire in it
        times(9, i => { const x = -1 + i * .25, z = Math.sin(i * 1.7) * .16; b.box(0xf06a10, [x, .04, z], [.34, .04, .3 + (i % 3) * .08], [0, i, 0], { glow: 1, boost: 1.5 }); b.flame([x, .02, z], .62 + (i % 3) * .16, 1.1); for (const s of S2) b.box(0x2c1d1a, [x, .07, z + s * .34], [.32, .2 + b.r() * .16, .2], [b.r() * .4, i, s * .3], { m: 'rock' }); }); },
      b => { // an iron grate over coals
        b.box(0xe04408, [0, .1, 0], [1.9, .08, .8], O, { glow: 1, boost: 1.4, paint: (x, y, z) => Math.sin(x * 9 + z * 13) > .2 ? 0x4a1004 : 0xf06a10 }); times(9, i => rod(b, IRON, [-.96 + i * .24, .34, -.5], [-.96 + i * .24, .34, .5], .028, 'iron')); for (const z of [-.48, .48]) rod(b, IRON, [-1.08, .34, z], [1.08, .34, z], .04, 'iron'); for (const s of S2) for (const z of [-.48, .48]) b.cone(IRON, [s * 1.05, .3, z], .07, .6, O, { seg: 5, m: 'iron' }); times(8, i => b.flame([-.8 + i * .23, .1, (i % 2 - .5) * .4], .6 + (i % 3) * .15, 1.05)); }],
    cloth: [
      b => { // one wide patterned hanging
        poles(b, 2.75, 'wood', BAMBOO, .05); rod(b, BAMBOO, [-1.2, 2.6, 0], [1.2, 2.6, 0], .04); sheet(b, 0x7a3350, 0, 2.6, 2.0, 1.28, 0, 2); times(7, i => b.sph(0xe0921a, [-.9 + i * .3, 1.3, .06], [.05, .07, .05], O, { lo: 1, m: 'cloth' })); for (const s of S2) lash(b, s * 1.03, 2.55, 0); },
      b => { // robes on a sagging rope between crossed poles
        for (const s of S2) for (const z of [-.3, .3]) rod(b, TIMBER, [s * 1.1, -.05, z], [s * 1.02, 2.75, -z * .25], .045); const y = x => 2.62 - .16 * (1 - x * x); b.tube(ROPE, Array.from({ length: 9 }, (_, i) => { const x = -1.02 + i * .255; return [x, y(x), 0]; }), .02, { n: 18, seg: 5, m: 'cloth' }); times(3, i => { const x = -.62 + i * .62; sheet(b, [0xc78a22, 0xd9c8a0, 0x2c4a6e][i], x, y(x), .56, 1.05 + i % 2 * .12, 0, i); }); }],
    yoke: [
      b => { // bundles of reeds hung from a beam
        poles(b, 2.5); rod(b, TIMBER, [-1.2, 2.45, 0], [1.2, 2.45, 0], .09, 'bark'); times(5, i => { const x = -.8 + i * .4; b.lathe(STRAW, [[.001, 0], [.2, .04], [.11, .45], [.17, .9], [.001, .95]], [x, 1.45 + (i % 2) * .06, 0], O, 1, { seg: 12, m: 'thatch' }).tor(0x8f2a22, [x, 1.92 + (i % 2) * .06, 0], .115, .02, [P / 2, 0, 0], { seg: 12, m: 'cloth' }); }); },
      b => { // an ox yoke and plough slung across two forked posts
        poles(b, 1.9, 'bark', DARK); for (const s of S2) rod(b, DARK, [s * 1.02, 1.75, 0], [s * 1.2, 2.25, 0], .05, 'bark'); b.limb(TIMBER, [[-1.3, 1.95, 0], [-.6, 1.75, 0], [0, 1.95, 0], [.6, 1.75, 0], [1.3, 1.95, 0]], [.09, .12, .13, .12, .09], { n: 20, seg: 9, m: 'wood' }); for (const s of S2) b.tor(ROPE, [s * .6, 1.6, 0], .16, .03, O, { seg: 18, m: 'cloth' }); b.limb(TIMBER, [[-.9, 2.3, .05], [0, 2.15, .05], [.9, 2.5, .05]], [.06, .08, .05], { n: 10, seg: 7, m: 'wood' }); b.box(IRON, [.95, 2.4, .05], [.3, .22, .05], [0, 0, .6], { m: 'iron' }); }],
    bough: [
      (b, G) => { // a tangle of hanging creepers on a bent sapling
        b.limb(0x5a4c34, [[-1.15, -.1, 0], [-1.1, 1.4, 0], [-.6, 2.2, 0], [.3, 2.35, 0], [1.2, 1.95, 0]], [.12, .1, .085, .07, .04], { n: 22, seg: 9, m: 'bark' }); times(8, i => G.puff(i % 2 ? 'light' : 'leaf', new THREE.Vector3(-.9 + i * .27, 2.5 + b.r() * .3, 0), .9, [0, .7, .7], 0xe0f0c0, .85)); G.vines(-.55, 2.3, .1, .9, .85).vines(.25, 2.3, .14, .9, .95).vines(.85, 2.1, .08, .7, .7); },
      (b, G) => { // a dead bough, snapped and bare
        b.limb(0x7a6c58, [[-1.6, 1.75, 0], [-.4, 1.62, .04], [.6, 1.85, 0], [1.6, 2.6, 0]], [.1, .16, .19, .22], { n: 18, seg: 10, m: 'bark' }); for (const [x, y, dx, dy] of [[-.9, 1.72, -.3, .6], [-.4, 1.66, .15, .75], [.1, 1.75, -.2, .6], [.5, 1.85, .3, .7], [-.1, 1.7, .35, .5]]) b.limb(0x7a6c58, [[x, y, 0], [x + dx * .5, y + dy * .6, .08], [x + dx, y + dy, 0]], [.06, .04, .015], { n: 6, seg: 6, m: 'bark' }); G.vines(.3, 1.8, .15, .8, .4); times(5, i => G.puff('dry', new THREE.Vector3(-.9 + i * .4, 2.3, 0), .5, [0, .7, .7], 0xd8a860, .8)); }],
    torana: [
      b => { // a plain lintel with a carved wheel
        for (const s of S2) { b.lathe(SAND, [[.22, 0], [.24, .2], [.16, .3], [.15, 2.0], [.24, 2.15], [.24, 2.3], [.001, 2.3]], [s * .98, 0, 0], O, 1, { seg: 8, m: 'stone' }); } box(b, SAND, [0, 1.68, 0], [2.3, .28, .3], 'stone'); box(b, STONE, [0, 1.86, 0], [2.4, .09, .36], 'stone'); b.tor(SAND, [0, 2.35, 0], .4, .065, O, { seg: 30, m: 'stone' }).cyl(SAND, [0, 2.35, 0], .1, .1, .16, [P / 2, 0, 0], { seg: 14, m: 'stone' }); times(8, i => b.box(SAND, [Math.cos(i * P / 4) * .22, 2.35 + Math.sin(i * P / 4) * .22, 0], [.32, .04, .06], [0, 0, i * P / 4], { m: 'stone' })); },
      b => { // a brick arch with bells
        for (const s of S2) box(b, BRICK, [s * 1, .8, 0], [.34, 1.6, .5], 'brick'); times(11, i => { const a = P * i / 10; b.box(i % 2 ? BRICK : STONE, [-Math.cos(a) * 1.0, 1.65 + Math.sin(a) * .85, 0], [.34, .3, .5], [0, 0, P / 2 - a], { m: 'brick' }); }); rod(b, TIMBER, [-1, 1.98, 0], [1, 1.98, 0], .05); times(5, i => b.lathe(0x9a7230, [[.001, .24], [.05, .22], [.08, .1], [.12, 0], [.1, 0]], [-.7 + i * .35, 1.62, 0], O, 1, { seg: 14, m: 'brass' }).cyl(ROPE, [-.7 + i * .35, 1.9, 0], .01, .01, .12, O, { m: 'cloth' })); }],
    ironbough: [
      b => { // a hanging portcullis of spikes
        poles(b, 2.7, 'iron', IRON); for (const y of [1.95, 2.3, 2.65]) rod(b, IRON, [-1.15, y, 0], [1.15, y, 0], .05, 'iron'); times(8, i => { const x = -.88 + i * .25; rod(b, IRON, [x, 1.75, 0], [x, 2.7, 0], .035, 'iron'); b.cone(i % 3 ? IRON : 0xff5a1a, [x, 1.62, 0], .05, .32, [P, 0, 0], i % 3 ? { seg: 5, m: 'iron' } : { seg: 5, glow: 1, boost: 1.4 }); }); },
      b => { // chains and hooks
        poles(b, 2.75, 'rust', IRON, .1); rod(b, IRON, [-1.3, 2.65, 0], [1.3, 2.65, 0], .09, 'rust'); times(6, i => { const x = -.8 + i * .32, n = 4 + i % 2; times(n, k => b.tor(IRON, [x, 2.5 - k * .14, 0], .065, .02, [0, k % 2 * P / 2, 0], { seg: 10, m: 'iron' })); b.tor(i % 2 ? 0xff5a1a : IRON, [x, 2.46 - n * .14 - .1, 0], .11, .025, O, i % 2 ? { seg: 14, glow: 1, boost: 1.3 } : { seg: 14, m: 'iron' }); }); }],
    column: [
      (b, G) => { // a square pillar with a lion-less capital, leaning, wrapped in creepers
        box(b, STONE, [0, .15, 0], [1.4, .3, 1.2], 'stone'); b.box(SAND, [.04, 1.55, 0], [.72, 2.5, .72], [0, .12, -.035], { m: 'stone' }); for (const y of [.6, 1.7, 2.5]) b.box(STONE, [.04 + (y - 1.55) * .035, y, 0], [.84, .13, .84], [0, .12, -.035], { m: 'stone' }); b.box(SAND, [.1, 3.05, 0], [1.1, .3, 1.0], [0, .12, -.035], { m: 'stone' }); G.vines(.05, 2.8, .45, .7, 1.7); G.tuft('grass', -.7, .4, .4, .5).tuft('weed', .75, .3, .5, .5); },
      (b, G) => { // a fluted pillar snapped in two drums, one lying down
        box(b, STONE, [-.1, .12, -.1], [1.5, .24, 1.3], 'stone'); shaft(b, .46, .24, 1.35, 24, SAND, 12); b.lathe(SAND, [[.001, 0], [.42, .02], [.44, .5], [.5, .56], [.62, .75], [.5, .84], [.001, .84]], [.05, 1.33, 0], [.06, .5, .16], 1, { seg: 24, m: 'stone' }); b.cyl(SAND, [.35, .36, .66], .36, .38, 1.1, [0, .25, P / 2], { seg: 20, m: 'stone' }); G.prop('rock_09', -.75, -.04, .5, .7, 2, 0xe8dcc0, [1, 1.4, 1]).tuft('dry', -.4, .75, .4, .5); },
      (b, G) => { // a tall eight-sided pillar with a bell capital and a wheel
        b.lathe(STONE, [[.78, 0], [.78, .2], [.6, .24], [.6, .42], [.4, .5]], O, O, 1, { seg: 8, m: 'stone' }); shaft(b, .38, .45, 2.7, 8); b.lathe(SAND, [[.33, 2.68], [.46, 2.75], [.5, 2.95], [.36, 3.1], [.56, 3.16], [.56, 3.3], [.001, 3.3]], O, O, 1, { seg: 22, m: 'stone' }).tor(SAND, [0, 3.72, 0], .36, .06, O, { seg: 26, m: 'stone' }); times(4, i => b.box(SAND, [0, 3.72, 0], [.7, .045, .06], [0, 0, i * P / 4], { m: 'stone' })); times(14, i => { const a = i * .449; b.sph(i % 2 ? 0xe0921a : 0xb8401a, [Math.cos(a) * .41, 1.7 + Math.sin(a * 3) * .05, Math.sin(a) * .41], [.06, .05, .06], O, { lo: 1, m: 'cloth', jitter: .3 }); }); G.tuft('grass', .7, .5, .35, .5); }],
    oxcart: [
      b => { // a covered wagon
        for (const s of S2) b.tor(DARK, [s * .93, .6, .1], .52, .055, [0, P / 2, 0], { seg: 28, m: 'wood' }).cyl(DARK, [s * .93, .6, .1], .1, .12, .22, [0, 0, P / 2], { seg: 12, m: 'wood' }); for (const s of S2) times(4, i => b.box(TIMBER, [s * .93, .6, .1], [.045, 1.0, .06], [i * P / 4, 0, 0], { m: 'wood' })); box(b, TIMBER, [0, .95, 0], [1.6, .3, 2], 'plank'); const n = 9; times(n, i => { const a = P * (i + .5) / n; b.box(i % 2 ? 0xd9c8a0 : 0x8f2a22, [-Math.cos(a) * .82, 1.15 + Math.sin(a) * 1.0, 0], [.34, .04, 2.0], [0, 0, P / 2 - a], { m: 'cloth' }); }); b.box(0x1c130e, [0, 1.5, .8], [1.2, .75, .05], O, { m: 'cloth' }); rod(b, TIMBER, [0, .85, 1], [0, .25, 1.9], .055); },
      (b, G) => { // tipped over, its load of jars and sacks spilled
        b.box(0xb08a5c, [0, .95, -.1], [1.75, 1.6, .1], [-.28, 0, .06], { m: 'plank' }); for (const s of S2) b.box(DARK, [s * .85, .95, 0], [.08, 1.7, .3], [-.28, 0, .06], { m: 'wood' }); b.tor(DARK, [-.62, 1.5, .4], .5, .055, [-.28, 0, 0], { seg: 28, m: 'wood' }); times(4, i => b.box(TIMBER, [-.62, 1.5, .4], [.045, .96, .05], [-.28, 0, i * P / 4], { m: 'wood' })); b.tor(DARK, [.7, .1, .7], .5, .055, [P / 2, 0, 0], { seg: 28, m: 'wood' }); for (const [x, z, c] of [[-.5, .65, 0xc0a878], [.05, .8, 0xb09868], [.35, .45, 0xc8b080]]) b.sph(c, [x, .24, z], [.34, .27, .26], [0, x * 3, .1], { m: 'cloth' }); G.prop('planter_pot_clay', -.95, 0, .3, .5, 1, 0xd8a080); }],
    banyan: [
      (b, G) => { times(9, i => G.puff('leaf', new THREE.Vector3(Math.cos(i * .7) * .9, 4.3 + b.r() * .9, Math.sin(i * .7) * .8), 2.0, [0, .7, .7], 0xb0c880, .75)); times(5, i => rod(b, 0x65523c, [-.9 + i * .45, 0, .6 - (i % 2) * .2], [-.6 + i * .3, 3.6, .3], .045, 'bark')); G.vines(0, 4, .6, 1.4, 2.2).tuft('fern', .7, .8, .7, .9); },
      (b, G) => { times(9, i => G.puff(i % 2 ? 'bodhi' : 'light', new THREE.Vector3(Math.cos(i * .7) * 1, 4.9 + b.r() * .5, Math.sin(i * .7) * .8), 2.0, [0, .7, .7], 0xd8d890, .75)); times(3, i => b.limb([0x8f2a22, 0xe0921a, 0xd9cfba][i], [[-.55, 1.2 + i * .3, .42], [0, 1.15 + i * .3, .58], [.55, 1.25 + i * .3, .42]], [.05, .06, .05], { n: 10, seg: 7, m: 'cloth' })); times(5, i => oilLamp(b, -.6 + i * .3, .02, .95)); G.tuft('weed', -.9, .6, .5, .6); }],
    termite: [
      (b, G) => { b.sph(0x7a4a30, [0, -.08, .1], [1.1, .22, .8], O, { m: 'earth' }); G.tuft('grass', 0, .8, .5, .8).tuft('dry', 1, .2, .5, .5); },
      (b, G) => { b.sph(0x7a4a30, [0, -.08, 0], [1.05, .2, .75], O, { m: 'earth' }); rod(b, 0x5c4c38, [-.6, 0, .5], [.5, 1.5, .55], .06, 'bark'); G.tuft('weed', -.8, .6, .6, .6); }],
    cetiya: [
      b => { // a tall drum with niches and lamps
        b.lathe(WHITE, [[.95, 0], [.95, .25], [.82, .3], [.82, .5], [.62, .56], [.6, 1.5], [.7, 1.56], [.7, 1.66], [.52, 1.72], [.46, 2.0], [.26, 2.26], [.001, 2.32]], O, O, 1, { seg: 32, m: 'stucco' }); times(5, i => b.cyl(0xc79a42, [0, 2.36 + i * .13, 0], .2 - i * .035, .22 - i * .035, .05, O, { seg: 16, m: 'brass' })); times(9, i => { const a = i * P / 8; b.box(0x3a2418, [Math.cos(a) * .6, 1.05, Math.sin(a) * .6], [.2, .4, .06], [0, P / 2 - a, 0], { m: 'stucco' }); oilLamp(b, Math.cos(a) * .72, .5, Math.sin(a) * .72); }); },
      b => { // a square stepped shrine of brick
        times(5, i => box(b, i % 2 ? WHITE : BRICK, [0, .15 + i * .28, 0], [1.9 - i * .28, .29, 1.6 - i * .22], i % 2 ? 'stucco' : 'brick')); b.lathe(WHITE, [[.36, 1.48], [.42, 1.6], [.38, 1.85], [.2, 2.06], [.001, 2.1]], O, O, 1, { seg: 24, m: 'stucco' }).cone(0xc79a42, [0, 2.4, 0], .09, .7, O, { seg: 10, m: 'brass' }); for (const s of S2) { rod(b, BAMBOO, [s * .85, 0, .6], [s * .85, 2.3, .6], .025); sheet(b, s > 0 ? 0xc78a22 : 0x8f2a22, s * .7, 2.25, .3, .8, .6, s); } times(4, i => oilLamp(b, -.45 + i * .3, .58, .74)); }],
    cauldron: [
      b => { // a wide pan of molten copper on stones
        times(7, i => b.sph(0x3a2a26, [Math.cos(i * .9) * .75, .25, Math.sin(i * .9) * .7], [.3, .34, .28], [i, i, 0], { m: 'rock' })); b.lathe(0x5a4a44, [[.001, .5], [.7, .55], [1.02, .95], [1.06, 1.1], [.98, 1.08], [.001, .9]], O, O, 1, { seg: 34, m: 'rust' }).cyl(0xff7a1a, [0, 1.02, 0], .95, .95, .04, O, { glow: 1, boost: 1.6, seg: 28 }); times(7, i => b.flame([Math.cos(i * .9) * .5, 1.0, Math.sin(i * .9) * .5], .6, 1.1)); times(6, i => b.flame([Math.cos(i + .4) * .5, 0, Math.sin(i + .4) * .5], .6, .7)); },
      b => { // a hanging pot on chains between iron horns
        for (const s of S2) b.limb(IRON, [[s * .95, 0, 0], [s * 1.1, 1.4, 0], [s * .8, 2.4, 0], [s * .15, 2.85, 0]], [.13, .11, .08, .04], { n: 16, seg: 8, m: 'iron' }); times(6, i => b.tor(IRON, [0, 2.7 - i * .14, 0], .07, .02, [0, i % 2 * P / 2, 0], { seg: 10, m: 'iron' })); b.lathe(0x6a5044, [[.001, .7], [.4, .74], [.66, 1.1], [.68, 1.45], [.56, 1.75], [.64, 1.84], [.58, 1.84]], O, O, 1, { seg: 28, m: 'rust' }).cyl(0xff7a1a, [0, 1.76, 0], .55, .55, .04, O, { glow: 1, boost: 1.6, seg: 22 }); times(8, i => b.flame([Math.cos(i * .8) * .4, 0, Math.sin(i * .8) * .4], .7, 1)); }],
    // Māra's army, one of each kind
    shade: [
      b => { // a peta, the hungry ghost: a huge belly, a needle-thin neck, never full
        eyes(b, 0x9dffb0, .045, 2.33, .19, .034); b.sph(0x24382c, [0, 1.02, .2], [.42, .4, .36], O, { m: 'skin' }); b.sph(0x0a120d, [0, 1.0, .555], [.04, .05, .02], O); b.sph(0x060a08, [0, 2.2, .2], [.045, .075, .02], O); b.limb(0xa03a48, [[0, 2.17, .22], [0, 2.02, .27], [.03, 1.86, .25]], [.022, .026, .012], { n: 8, seg: 6, m: 'wet' }); for (const s of S2) b.limb(0x24382c, [[s * .24, 1.62, .1], [s * .5, 1.25, .35], [s * .34, 1.0, .7]], [.045, .035, .03], { n: 8, seg: 6, m: 'skin' }); b.lathe(0xb0844c, [[.001, 0], [.13, .02], [.2, .1], [.18, .1], [.11, .04], [.001, .02]], [0, .95, .78], O, 1, { seg: 16, m: 'wood' }); },
      b => { // a yakkha: horns, tusks and a trident
        eyes(b, 0xff3a1a, .08, 1.93, .3, .036); for (const s of S2) { b.limb(0xcdbb94, [[s * .13, 2.08, .05], [s * .36, 2.2, .06], [s * .42, 2.5, .1], [s * .3, 2.68, .14]], [.07, .06, .04, .008], { n: 14, seg: 8, m: 'wood' }); b.limb(0xf0e6cc, [[s * .075, 1.76, .27], [s * .1, 1.8, .34], [s * .11, 1.9, .35]], [.022, .018, .004], { n: 6, seg: 6, m: 'glaze' }); } b.box(0x120304, [0, 1.78, .28], [.17, .035, .03], O); rod(b, DARK, [.98, 0, .25], [.98, 2.05, .25], .035); b.cyl(IRON, [.98, 2.05, .25], .025, .025, .46, [0, 0, P / 2], { m: 'iron' }); for (const x of [-.22, 0, .22]) b.cone(IRON, [.98 + x, x ? 2.27 : 2.36, .25], .04, x ? .44 : .62, O, { m: 'iron' }); for (let i = 0; i < 9; i++) { const a = -.95 + i * .2375; b.sph(0xd9cfba, [Math.sin(a) * .42, 1.5 - Math.cos(a) * .24, .3 + Math.cos(a) * .06], [.05, .06, .05], O, { m: 'stone', lo: 1 }); } },
      b => { // three small ones, with a cold flame over each
        for (const [x, y, z, k] of [[-.62, 1.49, .15, .66], [.6, 1.65, .1, .66], [0, 2.13, -.45, .7]]) { eyes(b, 0x7ac8ff, .062 * k, y, z + .245 * k, .03, x); b.sph(0x2a6cff, [x, y + .42, z], [.055, .09, .055], O, { glow: 1, boost: 1.6 }); b.sph(0xcfeaff, [x, y + .4, z], [.028, .05, .028], O, { glow: 1, boost: 2.4 }); } },
      b => { // Taṇhā, one of Māra's three daughters: gold, flowers and a jewel held out
        eyes(b, 0xff8ad0, .058, 2.01, .215, .026); const g = { m: 'brass' }; b.tor(0xd9a53a, [0, 2.16, .02], .17, .022, [P / 2 - .25, 0, 0], g); for (let i = 0; i < 5; i++) b.cone(0xd9a53a, [(i - 2) * .07, 2.29 - Math.abs(i - 2) * .03, .15 - Math.abs(i - 2) * .025], .03, .2 - Math.abs(i - 2) * .035, O, g); b.sph(0xff2a6a, [0, 2.21, .19], .03, O, { glow: 1, boost: 1.5 }); for (let i = 0; i < 15; i++) { const a = -1.25 + i * .178; b.sph(i % 2 ? 0xff7ab0 : 0xffc23a, [Math.sin(a) * .3, 1.62 - Math.cos(a) * .42, .24 + Math.cos(a) * .1], [.055, .05, .055], O, { m: 'leather', lo: 1 }); } b.add(new THREE.OctahedronGeometry(.15), 0xff2a5a, [0, 1.2, .72], O, 1, { glow: 1, boost: 1.3 }); for (const s of S2) b.limb(0x2a1024, [[s * .3, 1.55, .1], [s * .4, 1.2, .35], [s * .1, 1.1, .66]], [.06, .05, .035], { n: 8, seg: 7, m: 'skin' }); },
      b => { // a captain of the army: crested helmet, round shield and spear
        eyes(b, 0xffb03a, .062, 2.1, .27, .026); b.lathe(0x8a6a34, [[.27, -.06], [.26, .05], [.2, .2], [.06, .29], [.001, .3]], [0, 2.2, .02], O, 1, { seg: 20, m: 'brass' }); for (let i = 0; i < 7; i++) b.cone(0xa02018, [0, 2.52 + Math.sin(i * .5) * .04, .2 - i * .075], .05, .26, [-.2 - i * .12, 0, 0], { m: 'cloth' }); b.lathe(0x5a2a1a, [[.44, -.02], [.46, 0], [.42, .04], [.2, .1], [.001, .12]], [-.55, 1.15, .42], [P / 2, 0, 0], 1, { seg: 26, m: 'leather' }); b.tor(0x9a7230, [-.55, 1.15, .42], .45, .025, O, { m: 'brass' }); b.sph(0x9a7230, [-.55, 1.15, .55], [.1, .1, .06], O, { m: 'brass' }); rod(b, DARK, [.72, 0, .3], [.72, 2.5, .3], .03); b.cone(0xb9bec2, [.72, 2.68, .3], .065, .4, O, { m: 'steel' }); }],
    // what people threw at him on his alms round. They turn to flowers.
    stones: [
      b => { for (const [x, y, z, r] of [[0, 1.75, .1, .34], [-.62, 1.5, -.3, .2]]) b.sph(0x9a5a34, [x, y, z], [r * 1.1, r * .8, r], [x, y, 0], { m: 'mud', fine: .2 }); for (let i = 0; i < 4; i++) b.box(0xa85a38, [.35 + (i % 2) * .4, 1.4 + i * .22, .2 - i * .2], [.28, .06, .22], [i, i * 2, i * .7], { m: 'leather' }); },
      b => { times(4, i => rod(b, TIMBER, [-.75 + i * .42, 1.35 + (i % 2) * .45, -.3], [-.35 + i * .42, 1.75 - (i % 2) * .2, .35], .05)); b.sph(0x8d857a, [.1, 1.95, 0], [.22, .17, .2], O, { m: 'rock', fine: .2 }); }],
  };
}

/** Where the scanned bodies stand in each shape: [x, z, turn, width, height, depth]. */
const N = [0, 0, 0, 1, 1, 1];
/** A cast of light for bodies that share one shape. */
export const TINT = { shade: [0, 0x0d2a1c, 0x3a0a06, 0x101c3c, 0x34082c, 0x2a1c06] };
export const STAND = {
  shade: [[N], [[0, 0, 0, .68, 1.16, .7]], [[0, 0, 0, 1.28, .96, 1.2]], [[-.62, 0, .15, .62, .74, .66], [.6, 0, .1, .62, .82, .66], [0, 0, -.45, .7, 1.06, .7]], [[0, 0, 0, .82, 1, .84]], [[0, 0, 0, 1.08, 1.05, 1.05]]],
  roots: [[[0, 0, 0, 1, 1, 1]], [[0, 0, P, 1.05, .8, 1.25]], [[-.35, 0, .5, .75, 1.05, .8], [.45, .05, 2.4, .7, .85, .8]]],
  banyan: [[[0, 0, 0, 1, 1, 1]], [[0, 0, 2.1, .85, 1.1, .85]], [[0, 0, 0, 1.08, .92, 1.04]]],
  termite: [[[0, 0, 0, 1, 1, 1]], [[-.42, 0, 1, .62, .8, .7], [.48, .1, 3, .55, 1.05, .6]], [[0, 0, 2.2, .72, 1.3, .8]]],
};
