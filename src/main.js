import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { thinned, lighten } from './lighter.js';
import { thrift, Builder, solidMat, canvasTex, world, tinted, ready, flameT, PHONE } from './builder.js';
import { severedFinger, makeCrow, dress, makeAhimsaka, poseAhimsaka, makeBuddha, poseBuddha, makeMother, makeBeast, poseBeast, townsfolk, makeThrower, poseThrower } from './characters.js';
import { obstacleMesh, KIND, SHAPES, BREAKABLE, SHARDS } from './obstacles.js';
import { MAPS, JETAVANA, CHUNK, makeChunk } from './maps.js';
import { opening, built } from './work.js';
import { audio } from './audio.js';
import { MONK, GOAL, INTRO, POWERS, HINDRANCES, DEATHS, DEATH_CLOSERS, HIT_LINES, WHO, OPENING, SIGHT, PLACETALK, POWERTALK, HINDTALK, HURTTALK, NEARTALK, SMASHTALK, RAGETALK, COUNTTALK, IDLE } from './lore.js';

const $ = id => document.getElementById(id), damp = THREE.MathUtils.damp, clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const LANE = 2.35, MAPLEN = 420, AHEAD = PHONE ? 5 : 6, rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
const store = { get(k) { try { return JSON.parse(localStorage.getItem('ahimsaka.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('ahimsaka.' + k, JSON.stringify(v)); } catch { /* private mode */ } } };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- renderer ----------
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); }
catch { $('intro').textContent = 'This browser can’t show 3D, so the game can’t start here. Try Chrome, Edge, Safari or Firefox.'; $('run').hidden = true; window.tale?.end(); throw new Error('no webgl'); }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = PHONE ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
// haze that builds up the way real air does: slowly at first, never quite solid
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  float fk = clamp((vFogDepth - fogNear) / (fogFar - fogNear), 0., 1.); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, 1. - (1. - fk) * (1. - fk * .55));
#endif`;
if (PHONE) {
  // the page's colour filter over the picture makes Safari redraw the whole screen again, so on phones the same colouring is part of the drawing
  THREE.ShaderChunk.colorspace_fragment += `
#ifdef TONE_MAPPING
  gl_FragColor.rgb = clamp((mix(vec3(dot(gl_FragColor.rgb, vec3(.213, .715, .072))), gl_FragColor.rgb, 1.16) - .5) * 1.05 + .5, 0., 1.);
#endif`;
  // five looks at the shadow instead of seventeen
  const sp = THREE.ShaderChunk.shadowmap_pars_fragment, a = sp.indexOf('shadow = ('), b = sp.indexOf('( 1.0 / 17.0 );'); if (a > 0 && b > a) THREE.ShaderChunk.shadowmap_pars_fragment = sp.slice(0, a) + 'shadow = (texture2DCompare(shadowMap, shadowCoord.xy, shadowCoord.z) + texture2DCompare(shadowMap, shadowCoord.xy + vec2(dx3, dy2) * 1.3, shadowCoord.z) + texture2DCompare(shadowMap, shadowCoord.xy + vec2(dx2, dy3) * 1.3, shadowCoord.z) + texture2DCompare(shadowMap, shadowCoord.xy + vec2(dx2, dy2) * 1.3, shadowCoord.z) + texture2DCompare(shadowMap, shadowCoord.xy + vec2(dx3, dy3) * 1.3, shadowCoord.z)) * .2;' + sp.slice(b + 15);
  document.body.classList.add('phone');
}
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, .1, 420);
scene.fog = new THREE.Fog(0xffffff, 40, 150);
const composer = PHONE ? null : new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
if (composer) { composer.addPass(new RenderPass(scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), .42, .55, 1.0)); composer.addPass(new OutputPass()); }
let quality = PHONE ? 0 : 2, sharp = PHONE ? Math.min(1.75, (store.get('sharp') || 1.75) + .25) : 1; // a phone starts one step better than where it ended last time
/** The last resort for a slow phone, for three days: no shadows. */
const plain = PHONE && Date.now() - (store.get('plain') || 0) < 2592e5;
function resize() { const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, PHONE ? sharp : [1, 1.35, 2][quality]); renderer.setPixelRatio(pr); renderer.setSize(w, h, false); composer?.setPixelRatio(pr); composer?.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', resize);

const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1), sun = new THREE.DirectionalLight(0xffffff, 3);
sun.castShadow = !plain; sun.shadow.mapSize.setScalar(PHONE ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: PHONE ? -10 : -16, right: PHONE ? 10 : 16, top: PHONE ? 20 : 30, bottom: PHONE ? -10 : -16, near: 1, far: 70 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
scene.add(hemi, sun, sun.target); sun.target.position.set(0, 0, -12);
const aura = new THREE.PointLight(0xffc67a, 9, 13, 1.7); scene.add(aura); // the monk lights the road he walks on

const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, t: { value: 0 }, disc: { value: new THREE.Color() }, dd: { value: new THREE.Vector3(0, .3, -1) }, ds: { value: .06 }, stars: { value: 1 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), new THREE.ShaderMaterial({ side: 1, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 top,mid,low,disc,dd;uniform float t,ds,stars;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<${PHONE ? 3 : 5};i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
  void main(){vec3 e=normalize(d),S=normalize(dd);float y=max(e.y,0.),g=max(dot(e,S),0.);vec3 c=mix(low,mid,smoothstep(0.,.24,y));c=mix(c,top,smoothstep(.1,.75,y));
  c+=disc*(pow(g,6.)*.1+pow(g,40.)*.16+pow(g,420.)*.5)+disc*smoothstep(cos(ds),cos(ds*.8),dot(e,S))*4.; // haze around the sun, then the sun itself
  if(e.y>.015){vec2 q=e.xz/(e.y+.13)*.95+vec2(t*.006,0.);float k=fbm(q),l=fbm(q+S.xz*.22);float cover=smoothstep(.47,.78,k)*smoothstep(.015,.2,e.y);vec3 lit=mix(mix(low,mid,.35)*.72,disc*.55+low*.5,clamp((k-l)*2.6+.55,0.,1.));c=mix(c,lit,cover*stars);}
  gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); sky.frustumCulled = false; scene.add(sky);
// What shiny things reflect: this place's sky, with its lamps hanging in it.
const pmrem = new THREE.PMREMGenerator(renderer), envs = {};
function envFor(M) {
  if (envs[M.id]) return envs[M.id]; const s = new THREE.Scene(), C = (h, k = 1) => new THREE.Color(h).multiplyScalar(k), u = Object.fromEntries(Object.entries(skyU).map(([k, v]) => [k, { value: v.value }])); u.top = { value: C(M.sky[0], 1.2) }; u.mid = { value: C(M.sky[1], 1.2) }; u.low = { value: C(M.sky[2], 1.1) }; u.disc = { value: C(M.disc[0], .6) }; u.dd = { value: new THREE.Vector3(...M.disc[1]) }; u.ds = { value: M.disc[2] * 1.5 }; u.stars = { value: .6 };
  const m = sky.material.clone(); m.uniforms = u; m.toneMapped = false; s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), m)); const g = new THREE.Mesh(new THREE.CircleGeometry(49, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C(M.ground, .6) })); g.position.y = -2; s.add(g);
  if (M.lamp[1] > 1) for (let i = -3; i < 4; i++) for (const x of [-3, 0, 3]) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.6, .5, .5), new THREE.MeshBasicMaterial({ color: C(M.lamp[0], 7) })); l.position.set(x, 6, i * 7 + 2); s.add(l); }
  return envs[M.id] = pmrem.fromScene(s, .02).texture;
}

// ---------- actors ----------
const hero = makeAhimsaka(), monk = makeBuddha(), mother = makeMother(), kan = makeBeast('kanthaka');
kan.root.rotation.y = Math.PI; kan.root.visible = false; mother.visible = false; scene.add(hero.root, monk.root, mother, kan.root);
const shieldFx = new THREE.Mesh(new THREE.SphereGeometry(1.25, 28, 18), new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { k: { value: 1 } }, vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float k;varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.4);gl_FragColor=vec4(vec3(1.6,1.1,.4)*f*k,1.);}' })); shieldFx.visible = false; scene.add(shieldFx);
const slashFx = new THREE.Mesh(new THREE.RingGeometry(.9, 1.85, 40, 1, 0, 2.7), new THREE.ShaderMaterial({ transparent: true, side: 2, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, c: { value: new THREE.Color() } }, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k;uniform vec3 c;varying vec2 p;void main(){float r=(length(p)-.9)/.95,a=atan(p.y,p.x)/2.7;gl_FragColor=vec4(c*pow(max(r,0.),2.5)*(1.-smoothstep(.93,1.,r))*smoothstep(0.,1.,a)*k,1.);}' })); slashFx.rotation.x = -1.25; scene.add(slashFx);

// ---------- instanced things: fingers, lotuses, sparks ----------
const dummy = new THREE.Object3D(), FN = 260;
const [fingerMesh, fingerFar] = [0, 1].map(far => { const b = new Builder(2); severedFinger(b, far); const mat = tinted({ emissive: 0xff9a6a, emissiveIntensity: .07 }); let g = b.mesh(mat).geometry; if (PHONE) { g = thinned(g, far ? .06 : .017); if (!far) lighten(g, [[], .07]); } const m = new THREE.InstancedMesh(g, mat, FN); m.frustumCulled = false; m.castShadow = !far; scene.add(m); return m; });
/** The monk's flowers: white lotuses with a gold heart, held up in the air. */
const bloomMesh = (() => { thrift.on = PHONE; const b = new Builder(6); for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const a = i * .8976 + r * .45, k = r ? .11 : .21; b.sph(r ? 0xffffff : 0xe4eeff, [Math.cos(a) * k, (r ? .1 : .02), Math.sin(a) * k], [.19, .035, .085], [0, -a, r ? 1.05 : .55], { ao: 0, lo: 1 }); } b.sph(0xffc21a, [0, .06, 0], [.09, .08, .09], [0, 0, 0], { lo: 1 }); const m = new THREE.InstancedMesh(b.mesh().geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, emissive: 0xffe9b0, emissiveIntensity: .34 }), FN); m.frustumCulled = false; m.count = 0; scene.add(m); thrift.on = false; return m; })();
const jewelMesh = (() => { const m = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.34), new THREE.MeshStandardMaterial({ color: 0xff2a5a, emissive: 0xff1a4a, emissiveIntensity: .9, roughness: .15, flatShading: true }), 60); m.frustumCulled = false; scene.add(m); return m; })();
const lotusMesh = (() => { thrift.on = PHONE; const b = new Builder(4); for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const a = i * .785 + r * .39, k = r ? .13 : .24; b.sph(r ? 0xffd9e4 : 0xf58fb0, [Math.cos(a) * k, .08 + r * .07, Math.sin(a) * k], [.17, .035, .075], [0, -a, r ? .85 : .4], { ao: 0 }); } b.sph(0xffc83a, [0, .13, 0], [.07, .06, .07]); const m = new THREE.InstancedMesh(b.mesh().geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, emissive: 0xff8fb0, emissiveIntensity: .3 }), 40); m.frustumCulled = false; m.receiveShadow = true; scene.add(m); thrift.on = false; return m; })();
const SPN = 260, sparks = Array.from({ length: SPN }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), s: 1, g: 9 })); let spI = 0;
const sparkMesh = (() => { const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.05, PHONE ? 1 : 2), new THREE.MeshStandardMaterial({ roughness: .22 }), SPN); m.frustumCulled = false; m.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(m); return m; })();
const _col = new THREE.Color();
function burst(x, y, z, n, color, sp = 4, size = 1, grav = 9) { for (let i = 0; i < n; i++) { const k = spI = (spI + 1) % SPN, s = sparks[k]; s.life = .5 + rnd() * .5; s.p.set(x, y, z); s.v.set((rnd() - .5) * sp * 2, rnd() * sp, (rnd() - .5) * sp * 2); s.s = size * (.6 + rnd() * .8); s.g = grav; (s.c ||= new THREE.Color()).set(color); } }
const motes = (() => { const n = 170, g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (rnd() - .5) * 26; a[i * 3 + 1] = rnd() * 9; a[i * 3 + 2] = -rnd() * 50 + 6; } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const t = canvasTex(32, 32, c => { const r = c.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 32, 32); }); const m = new THREE.Points(g, new THREE.PointsMaterial({ size: .17, map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.frustumCulled = false; scene.add(m); return m; })();
// a dull red patch under every obstacle, so danger reads at a glance on every map
// solid pieces of whatever just broke
const DBN = 220, bits = Array.from({ length: DBN }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Vector3(), s: new THREE.Vector3() })); let dbI = 0;
const bitMesh = (() => { const b = new Builder(8); b.box(0xffffff, [0, 0, 0], [.3, .3, .3], [0, 0, 0], { m: 'wood', jitter: 0 }); const m = new THREE.InstancedMesh(b.mesh(solidMat).geometry, solidMat, DBN); m.frustumCulled = false; m.castShadow = true; m.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(m); return m; })();
function shatter(x, y, z, cols, n = 26, sp = 6) { for (let i = 0; i < n; i++) { const k = dbI = (dbI + 1) % DBN, q = bits[k]; q.life = 1.5 + rnd() * .6; q.p.set(x + (rnd() - .5) * 1.7, y + (rnd() - .4) * 1.2, z + (rnd() - .5) * .8); q.v.set((rnd() - .5) * sp * 1.7, 2.5 + rnd() * sp, -rnd() * sp * 1.6 - 2); q.r.set(rnd() * 14 - 7, rnd() * 14 - 7, rnd() * 14 - 7); q.s.set(.5 + rnd() * 1.5, .25 + rnd() * .8, .4 + rnd() * 1.1); (q.c ||= new THREE.Color()).set(pick(cols)); } }
function bitStep(dt, dz) { let n = 0; for (let i = 0; i < DBN; i++) { const q = bits[i]; if (q.life > 0) { q.life -= dt; q.v.y -= 21 * dt; q.p.addScaledVector(q.v, dt); q.p.z += dz; if (q.p.y < .12 && q.v.y < 0) { q.p.y = .12; q.v.y *= -.42; q.v.x *= .7; q.v.z *= .7; q.r.multiplyScalar(.6); } dummy.position.copy(q.p); dummy.rotation.set(q.r.x * q.life, q.r.y * q.life, q.r.z * q.life); dummy.scale.copy(q.s).multiplyScalar(Math.max(0, Math.min(1, q.life * 3))); dummy.updateMatrix(); bitMesh.setMatrixAt(n, dummy.matrix); bitMesh.setColorAt(n++, q.c); } } shown(bitMesh, n); }
/** Draws only the first n of many: what is not there costs nothing. */
function shown(m, n) { m.count = n; m.visible = n > 0; if (n) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
// gear knocked loose, and the crows that come for his fingers
const loose = [], crows = Array.from({ length: 6 }, () => { const c = makeCrow(); c.root.visible = false; scene.add(c.root); return { ...c, t: 9, a: 0 }; });
function fling(src) { const o = src.clone(); o.visible = true; o.scale.setScalar(1.1); scene.add(o); loose.push({ o, t: 0, p: new THREE.Vector3(S.x + (rnd() - .5), S.y + 1.3, 0), v: new THREE.Vector3((rnd() < .5 ? -1 : 1) * (3 + rnd() * 2), 8, -9), r: rnd() * 5 + 9 }); }
function flock(n) { crows.forEach((c, i) => { if (i >= n) return; c.t = -i * .13; c.a = (i - n / 2) * .5 + (rnd() - .5) * .4; c.x = S.x; c.root.visible = false; }); }
function looseStep(dt, dz) {
  for (let i = loose.length; i--;) { const l = loose[i]; l.t += dt; l.v.y -= 19 * dt; l.p.addScaledVector(l.v, dt); l.p.z += dz * .75; if (l.p.y < .25 && l.v.y < 0) { l.p.y = .25; l.v.y *= -.5; } l.o.position.copy(l.p); l.o.rotation.set(l.t * l.r, l.t * l.r * .7, 0); if (l.t > 2.6 || l.p.z > 8) { scene.remove(l.o); loose.splice(i, 1); } }
  for (const c of crows) { if (c.t > 2.6) { c.root.visible = false; continue; } c.t += dt; if (c.t < 0) continue; c.root.visible = true; const k = c.t; c.root.position.set(c.x + Math.sin(c.a) * k * 4.2 + Math.sin(k * 7 + c.a) * .25, 1.7 + k * 2.6, -.6 - k * 6 - Math.cos(c.a) * k); c.root.rotation.set(.35, -c.a * .8, Math.sin(k * 6) * .2); const w = Math.sin(k * 24) * .9; c.wings[0].rotation.z = -w; c.wings[1].rotation.z = w; }
}
const dangerTex = canvasTex(64, 64, c => { const r = c.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(255,40,20,.95)'); r.addColorStop(1, 'rgba(255,40,10,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
const dangerMat = new THREE.MeshBasicMaterial({ map: dangerTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: new THREE.Color(.8, .22, .14), opacity: .48 }), dangerGeo = new THREE.PlaneGeometry(3, 3.4).rotateX(-Math.PI / 2);
// Gold light on the road and a sword in the air: this can be cut. Red light: it cannot.
const cutMat = dangerMat.clone(); cutMat.color.setRGB(1, 1, 1); cutMat.toneMapped = false; cutMat.opacity = .8; cutMat.map = canvasTex(64, 64, c => { const r = c.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,90,.95)'); r.addColorStop(.55, 'rgba(255,190,40,.7)'); r.addColorStop(1, 'rgba(255,170,20,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
const cutPic = canvasTex(128, 128, c => { c.translate(64, 64); const g = c.createRadialGradient(0, 0, 8, 0, 0, 64); g.addColorStop(0, 'rgba(40,14,2,.85)'); g.addColorStop(.7, 'rgba(40,14,2,.7)'); g.addColorStop(.74, 'rgba(255,201,60,1)'); g.addColorStop(.84, 'rgba(255,201,60,1)'); g.addColorStop(.88, 'rgba(255,170,40,.35)'); g.addColorStop(1, 'rgba(255,170,40,0)'); c.fillStyle = g; c.fillRect(-64, -64, 128, 128); c.rotate(Math.PI / 4); c.fillStyle = '#fff1c4'; c.beginPath(); c.moveTo(0, -42); c.lineTo(7, -31); c.lineTo(5, 12); c.lineTo(-5, 12); c.lineTo(-7, -31); c.fill(); c.fillStyle = '#ffc93c'; c.fillRect(-14, 12, 28, 6); c.fillRect(-3.5, 18, 7, 16); });
// For the monk the same gold light means a living thing: an open hand instead of a sword.
const calmPic = canvasTex(128, 128, c => { c.translate(64, 64); const g = c.createRadialGradient(0, 0, 8, 0, 0, 64); g.addColorStop(0, 'rgba(20,24,60,.88)'); g.addColorStop(.7, 'rgba(20,24,60,.72)'); g.addColorStop(.74, 'rgba(255,214,110,1)'); g.addColorStop(.84, 'rgba(255,214,110,1)'); g.addColorStop(.88, 'rgba(255,190,70,.35)'); g.addColorStop(1, 'rgba(255,170,40,0)'); c.fillStyle = g; c.fillRect(-64, -64, 128, 128); c.strokeStyle = c.fillStyle = '#fff6dc'; c.lineCap = 'round'; c.lineWidth = 8.5; for (const [x, y0, y1] of [[-13, 4, -20], [-4, 0, -29], [5, 0, -28], [14, 4, -20]]) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x * 1.08, y1); c.stroke(); } c.beginPath(); c.moveTo(-14, 16); c.lineTo(-25, 2); c.stroke(); c.beginPath(); c.roundRect(-17.5, -4, 36, 34, 11); c.fill(); });
const ringFx = new THREE.Mesh(new THREE.RingGeometry(.72, 1, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: 2 })); ringFx.visible = false; scene.add(ringFx);
const cutMarks = Array.from({ length: 9 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cutPic, transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.visible = false; s.renderOrder = 5; scene.add(s); return s; }), REACH = () => 6.5 + S.v * .06, CALM = () => 9 + S.v * .12;

function powerMesh(id) {
  const c = POWERS[id].color, b = new Builder(id.length);
  if (id === 'paritta') { b.tor(0xfff0b8, [0, 0, 0], .32, .05).tor(0xffffff, [0, 0, 0], .4, .03, [.3, .4, 0]); b.sph(0xffd24a, [0, -.36, 0], .1); }
  else if (id === 'jivaka') { b.lathe(0xa8562f, [[.001, -.3], [.24, -.28], [.32, 0], [.2, .1], [.22, .16]]); for (let i = 0; i < 6; i++) b.sph(0x6fd05a, [Math.cos(i) * .14, .3 + (i % 3) * .08, Math.sin(i) * .14], [.09, .2, .05], [Math.sin(i) * .5, 0, -Math.cos(i) * .5]); }
  else if (id === 'iddhi') { for (let i = 0; i < 8; i++) b.sph(i % 2 ? 0xeaf6ff : 0x8fd0ff, [Math.cos(i * .785) * .27, 0, Math.sin(i * .785) * .27], [.2, .06, .1], [0, -i * .785, .7]); b.sph(0xffd24a, [0, .08, 0], .12); }
  else if (id === 'vessantara') { b.lathe(0xf2a92c, [[.001, -.3], [.18, -.3], [.1, -.2], [.36, .06], [.38, .14], [.3, .12]]); for (let i = 0; i < 7; i++) b.sph([0xffe08a, 0xc8412b, 0x5ab0d0][i % 3], [Math.cos(i) * .17, .17 + (i % 2) * .08, Math.sin(i) * .17], .09); }
  else if (id === 'kanthaka') { b.tor(0xf7f2ea, [0, 0, 0], .3, .08, [0, 0, -.6], { arc: 4.4 }).tor(0xffc24a, [0, 0, .06], .3, .025, [0, 0, -.6], { arc: 4.4 }); }
  else if (id === 'tanha') { b.sph(0xff5d7a, [-.13, .1, 0], [.2, .2, .14]).sph(0xff5d7a, [.13, .1, 0], [.2, .2, .14]).cone(0xff5d7a, [0, -.17, 0], .3, .44, [Math.PI, 0, 0]); }
  else { b.sph(0xb59cff, [0, 0, 0], .2).tor(0xe6dcff, [0, 0, 0], .34, .03, [1.2, 0, 0]).tor(0xe6dcff, [0, 0, 0], .34, .03, [1.2, 1.2, 0]); }
  const g = new THREE.Group(), m = b.mesh(solidMat); m.scale.setScalar(1.35); g.add(m); const s = new THREE.Sprite(monk.glow.material.clone()); s.material.color.set(c); s.material.fog = false; s.scale.set(2.5, 2.5, 1); g.add(s); return g;
}

// ---------- state ----------
let mode = 'menu', S, chunks = [], ents = [], fingers = [], jewels = [], lotuses = [], powers = [], pool = {}, last = 0, time = 0, shake = 0, camY = 0, curMap = null, hush = 0;
const taught = new Set(store.get('taught') || []);
function fresh() {
  return { D: 0, v: 12, lane: 0, x: 0, y: 0, vy: 0, slide: 0, slash: 0, slashCd: 0, inv: 0, gear: 2, fingers: 0, chain: 0, best: 0, score: 0, phase: 0, jumpBuf: 0, slideBuf: 0,
    nextRow: 70, row: 0, safe: 0, pend: null, rows: [], power: {}, paritta: false, nextPower: 5, hind: null, hindT: 0, nextHind: 700, mapI: 0, nextMapAt: 0, nextChunk: -CHUNK,
    gap: 21, bx: 0, by: 0, bt: 0, lotusD: 20, fin: null, still: 0, dead: null, shadesFrom: 260, open: 0, rage: 0, charge: 0, seen: new Set(), barkT: 0, idleT: 9, talkI: 0, laneT: 9, laneFrom: 0, counts: 0, lastMult: 1, monk: 0, lotus: 0, metta: 0, rise: 0 };
}
/** After he is ordained the road leads back through the places he emptied. */
const BACK = [JETAVANA, ...['savatthi', 'kosala', 'taxila', 'jalini'].map(id => MAPS.find(M => M.id === id))];
const mapAt = d => S?.fin && d >= S.fin.mapFrom ? JETAVANA : S?.monk && d >= S.monk ? BACK[Math.floor((d - S.monk) / MAPLEN) % BACK.length] : MAPS[Math.floor(Math.max(0, d) / MAPLEN) % MAPS.length];

function clearWorld() { for (const c of chunks) free(c.g, 'c' + c.g.userData.key); for (const e of ents) freeEnt(e); for (const m of throwers) free(m.o, 't' + m.n); throwers = []; for (const p of powers) free(p.o, 'p' + p.id); chunks = []; ents = []; fingers = []; jewels = []; lotuses = []; powers = []; }
function take(key, make) { const l = pool[key]; const o = l?.length ? l.pop() : make(); scene.add(o.root || o); return o; }
function free(o, key) { scene.remove(o.root || o); (pool[key] ||= []).push(o); }
function freeEnt(e) { if (e.patch) free(e.patch, e.cut ? 'cutpatch' : 'patch'); free(e.o, e.key); }
function fillChunks() { while (S.nextChunk < S.D + CHUNK * AHEAD) { const M = mapAt(S.nextChunk + 1), v = Math.floor(((S.nextChunk / CHUNK) % 3 + 3) % 3), key = M.id + v; chunks.push({ d: S.nextChunk + CHUNK / 2, g: take('c' + key, () => makeChunk(M, v)) }); S.nextChunk += CHUNK; } }

const BEASTS = { elephant: 'elephant', bull: 'bull', tiger: 'tiger', horse: 'horse', hound: 'hound' };
/** Animals low enough to jump over, and how high his feet must be. The bull, the horse and the elephant stand taller than he can jump. */
const LEAP = { tiger: .85, hound: .85 };
/** Draws from a list like cards from a shuffled pack: everything turns up, in no fixed order, and never the same thing twice running. */
const packs = {}; function deal(key, list) { const p = packs[key] ||= { left: [], last: null }; if (!p.left.length) { p.left = list.slice(); for (let i = p.left.length; --i > 0;) { const j = Math.floor(rnd() * (i + 1)); [p.left[i], p.left[j]] = [p.left[j], p.left[i]]; } if (list.length > 1 && p.left.at(-1) === p.last) p.left.unshift(p.left.pop()); } return p.last = p.left.pop(); }
const choose = (M, kind) => deal(M.id + kind, M[kind]), shapeOf = id => deal(id, Array.from({ length: SHAPES[id] }, (_, i) => i));
function spawn(id, lane, d, shape) {
  const mover = !!BEASTS[id], v = mover ? '' : shape ?? shapeOf(id), key = 'e' + id + v, cut = S.monk ? mover || id === 'shade' || id === 'stones' : BREAKABLE.has(id), o = take(key, () => mover ? makeBeast(id) : obstacleMesh(id, v)), patch = take(cut ? 'cutpatch' : 'patch', () => new THREE.Mesh(dangerGeo, cut ? cutMat : dangerMat));
  const e = { key, cut, id, mover, kind: mover ? LEAP[id] ? 'low' : 'tall' : KIND[id], over: LEAP[id] || .55, lane, d, o, patch, depth: mover ? 1.1 : id === 'oxcart' ? .95 : .5 }; const r = o.root || o; r.position.x = lane * LANE; r.rotation.set(0, 0, 0); r.scale.setScalar(1); ents.push(e); if (id === 'stones') crowdFor(e); return e;
}
// ---------- the people who throw things at the monk ----------
let throwers = []; const THROW = .85, WIND = .75, AHEAD_OF = 3, hand = new THREE.Vector3();
/** Two villagers wait at the roadside a little beyond the place their stones will come down: on the side where nothing they throw crosses the Buddha's lane. */
function crowdFor(e) {
  const side = e.lane || (S.safe > 0 ? -1 : S.safe < 0 ? 1 : pick([-1, 1])); for (const b of e.o.children) { b.userData.from = null; b.visible = false; } e.men = ['thrower', 'thrower_w'].map((n, i) => { const o = take('t' + n, () => makeThrower(n)), t = { n, o, d: e.d + AHEAD_OF + i * .9, e, t: 0, late: i * .06, w: rnd() * 6 }; o.position.set(side * (4.05 + i * 1.05), 0, S.D - t.d); o.rotation.y = Math.atan2(e.lane * LANE - o.position.x, AHEAD_OF + 4); o.scale.setScalar(1.14); throwers.push(t); return t; });
}
/** How far through its flight a throw is, by distance, so that slow time and stumbles need no special care: below 0 waiting or winding up, 1 at the player. */
function flight(e) { const far = e.d - S.D; if (!e.reach && far < (THROW + WIND) * S.v) e.reach = THROW * S.v; return e.reach ? 1 - far / e.reach : -9; }
function throwStep(dt) {
  for (let i = throwers.length; i--;) { const m = throwers[i], z = S.D - m.d; if (z > 6) { free(m.o, 't' + m.n); throwers.splice(i, 1); continue; } m.o.position.z = z; m.o.visible = z > -95; if (!m.o.visible) continue;
    const k = m.e.calm2 && m.k < 0 ? -9 : flight(m.e) - m.late, w = WIND / THROW; m.k = k; const goal = m.e.calm2 ? 0 : k < -w ? .12 + Math.sin(time * 7 + m.w) * .12 : k < -.12 ? Math.min(1, (k + w) / (w - .3)) : k < 0 ? 1 + (k + .12) / .12 : Math.min(3, 2 + k / .16) - clamp((k - .5) * 1.2, 0, .5);
    m.t = m.e.calm2 ? damp(m.t, goal, 3, dt) : k < -w ? damp(m.t, goal, 8, dt) : goal; m.hand = poseThrower(m.o, m.t, m.hand || new THREE.Vector3()); }
}
function volleyStep(e, r) {
  const k0 = flight(e), x1 = e.lane * LANE; r.position.set(0, 0, 0); if (k0 >= 0 && !e.flung) { e.flung = true; audio.slash(); }
  r.children.forEach((b, i) => { const u = b.userData, m = e.men[i % 2], k = (k0 - m.late) / (1 - m.late), f = (k - u.late) / (1 - u.late); b.visible = !!m.hand && m.o.visible; if (!b.visible) return;
    if (f <= 0) { b.position.copy(m.hand); b.position.y += .05 + i * .02; b.scale.setScalar(.8); u.from = null; return; } if (!u.from) { u.from = { x: m.hand.x, y: m.hand.y, dz: S.D - m.hand.z - e.d + 0 }; }
    b.position.set(lerp(u.from.x, x1 + u.x, f), lerp(u.from.y, u.y, f) + 4.4 * f * (1 - f), e.z - u.from.dz * (1 - f)); if (b.position.y < .12) b.position.y = .12; b.scale.setScalar(lerp(.8, 1.5, Math.min(1, f * 1.6))); b.rotation.set(f * u.tilt * 2, f * u.turn, f * u.turn * 1.4); });
}
const JUMP = 9.8, GRAV = 27, AIR = 2 * JUMP / GRAV;
function lay(lane, d, type) {
  const n = 6, v = S.v;
  for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) / n; let y = .75, dd = d + (i - 2.5) * 1.75; if (type === 'low') { const t = (k + .5) * AIR; dd = d + (t - AIR / 2) * v; y = .75 + JUMP * t - GRAV * t * t / 2; } else if (type === 'high') y = .55; fingers.push({ x: lane * LANE, y, d: dd, w: i * .4 }); }
}
function addRow() {
  const M = mapAt(S.nextRow), hard = S.monk ? clamp(.2 + (S.D - S.monk) / 2200, .2, 1) : clamp(S.D / 1800, 0, 1), d = S.nextRow, gap = Math.max(15, S.v * lerp(1.0, .78, hard)), lanes = [-1, 0, 1]; S.row++;
  if (S.fin) { S.nextRow += gap; return; }
  let mover = S.pend; S.pend = null;
  if (S.row > 7 && !mover && rnd() < (S.monk ? .3 : .16) + hard * .14) S.pend = { lane: pick(lanes) };
  // the monk's lane is always clear, and never more than one lane from where he was
  let opts = lanes.filter(l => Math.abs(l - S.safe) <= 1 && (!mover || l !== mover.lane) && (!S.pend || l !== S.pend.lane)); if (!opts.length) { S.pend = null; opts = lanes.filter(l => Math.abs(l - S.safe) <= 1 && (!mover || l !== mover.lane)); }
  S.safe = pick(opts.length ? opts : [S.safe]);
  const row = { d, safe: S.safe, full: false }, free = []; let lure = null;
  if (S.monk && !taught.has('metta') && S.lesson-- > 0) { S.pend = null; for (const l of lanes) if (l !== row.safe) spawn('shade', l, d); lure = [row.safe, 'line']; row.teach = 'metta'; }
  else if (S.row <= 5 && LESSONS.some(k => !taught.has(k))) { const kinds = LESSONS[S.row - 1]; if (kinds === 'cut') { row.full = true; for (const l of lanes) spawn('jars', l, d); lure = [0, 'low']; } else { S.safe = row.safe = [1, 1, -1, 0][S.row - 1]; const id = kinds === 'shade' ? 'shade' : choose(M, kinds); if (kinds === 'low' || kinds === 'high') { row.full = true; for (const l of lanes) spawn(id, l, d); lure = [0, kinds]; } else { for (const l of lanes) if (l !== row.safe) spawn(id, l, d); lure = [row.safe, 'line']; } } row.teach = kinds; }
  else if (!mover && !S.pend && rnd() < .13) { row.full = true; const id = choose(M, 'low'); for (const l of lanes) spawn(id, l, d); lure = [pick(lanes), 'low']; }
  else for (const l of lanes) {
    if (mover?.lane === l) { const e = spawn(S.monk && rnd() < .55 ? 'stones' : M.mover, l, d); e.run = false; continue; }
    if (l === row.safe || S.pend?.lane === l) continue;
    if (rnd() > .62 + hard * .3) { free.push(l); continue; }
    const q = rnd(), id = q < .36 ? choose(M, 'low') : q < .62 ? choose(M, 'high') : (q < (S.monk ? .84 : .76) && S.D > S.shadesFrom) ? 'shade' : choose(M, 'tall'); spawn(id, l, d);
    if (KIND[id] === 'low' || KIND[id] === 'high') if (!lure || rnd() < .5) lure = [l, KIND[id]];
  }
  if (!lure || rnd() < .12) lure = [free.length && rnd() < .6 ? pick(free) : row.safe, 'line'];
  lay(lure[0], d, lure[1]); if (rnd() < .3 && lure[1] === 'line') lay(lure[0], d + gap * .5, 'line');
  S.rows.push(row);
  if (S.hind?.id === 'desire') for (const l of lanes) if (l !== lure[0] && rnd() < .7) jewels.push({ x: l * LANE, d: d + gap * .5 });
  if (S.row >= S.nextPower) { S.nextPower = S.row + 7 + Math.floor(rnd() * 4); const ids = Object.keys(POWERS).filter(p => (!S.monk || (p !== 'tanha' && p !== 'kanthaka')) && (p !== 'jivaka' || S.gear < 2) && (p !== 'paritta' || !S.paritta)), id = S.gear < 2 && rnd() < .3 ? 'jivaka' : pick(ids); const o = take('p' + id, () => powerMesh(id)); powers.push({ id, o, d: d + gap * .5, x: pick(lanes) * LANE }); }
  S.nextRow += gap;
}

// ---------- interface ----------
const timers = {}; function show(el, ms) { el.classList.add('on'); clearTimeout(timers[el.id]); if (ms) timers[el.id] = setTimeout(() => el.classList.remove('on'), ms); }
const hide = el => { clearTimeout(timers[el.id]); el.classList.remove('on'); };
function toast(t, g, bad) { hide($('place')); const e = $('toast'); e.children[0].textContent = t; e.children[1].textContent = g; e.classList.toggle('bad', !!bad); show(e, 2600); }
function say(t, ms = 3600) { $('say').textContent = t; show($('say'), ms); }
function place(M) { hide($('toast')); $('place').innerHTML = ''; $('place').append(M.name); const s = document.createElement('small'); s.textContent = M.sub; $('place').append(s); show($('place'), 2800); }
const touch = matchMedia('(pointer: coarse)').matches || PHONE; document.body.classList.toggle('touch', touch);
const LESSONS = ['tall', 'low', 'high', 'shade', 'cut'], TEACH = { metta: ['Space', 'Loving-kindness calms ghosts, animals and flying stones', 'Tap'], cut: ['Space', 'Gold light and a sword: cut it! Red light: dodge it.', 'Tap'], tall: ['← →', 'Too tall to jump. Follow the lotuses.', 'Swipe'], low: ['↑', 'Jump over it', 'Swipe up'], high: ['↓', 'Slide under it', 'Swipe down'], shade: ['Space', 'Cut through Māra’s shade', 'Tap'] };
const G = { shield: '<svg viewBox="0 0 32 32"><title>Shield</title><circle cx="16" cy="16" r="11.5"/><circle cx="16" cy="16" r="3.5"/></svg>', bow: '<svg viewBox="0 0 32 32"><title>Bow and quiver</title><path d="M9 4c17 3 17 21 0 24M9 4v24M4 16h23M22 12l5 4-5 4"/></svg>', cord: '<svg viewBox="0 0 32 32" style="stroke:#ffc65c"><title>Paritta</title><circle cx="16" cy="13" r="8.5"/><path d="M16 21v7M12 28h8"/></svg>' };
const GM = { bowl: '<svg viewBox="0 0 32 32"><title>Alms bowl</title><path d="M4 13h24c0 8-5 13-12 13S4 21 4 13zM8 13c0-3 16-3 16 0"/></svg>', robe: '<svg viewBox="0 0 32 32"><title>Robe</title><path d="M11 5l5 4 5-4 5 6-4 3v13H10V14l-4-3zM11 5c1 9 6 13 11 15"/></svg>' };
function gearUI() { const [one, two] = S.monk ? [GM.bowl, GM.robe] : [G.shield, G.bow]; $('gear').innerHTML = one.replace('<svg', `<svg class="${S.gear > 1 ? '' : 'lost'}"`) + two.replace('<svg', `<svg class="${S.gear > 0 ? '' : 'lost'}"`) + (S.paritta ? G.cord : ''); hero.shield.visible = !S.monk && S.gear > 1; hero.quiver.visible = !S.monk && S.gear > 0; }
const ui = {}; const setText = (id, v) => { if (ui[id] !== v) { ui[id] = v; $(id).textContent = v; } };
const RAGE = 4, FILL = 70; const mult = () => Math.min(5, 1 + Math.floor(S.chain / 25));
function hud() {
  const have = S.monk ? S.lotus : S.fingers; setText('fingers', have); setText('ofWhat', S.monk ? 'lotuses' : 'of 999 fingers'); setText('scoreN', Math.floor(S.score).toLocaleString('en')); setText('mult', mult() > 1 ? `×${mult()}` : ''); const w = (S.fingers / GOAL * 100).toFixed(1) + '%'; if (ui.w !== w) $('threadFill').style.width = ui.w = w;
  const act = Object.keys(S.power).filter(k => S.power[k] > 0), key = act.join(); if (ui.pk !== key) { ui.pk = key; $('powers').innerHTML = act.map(k => `<div class="pw" style="color:#${POWERS[k].color.toString(16).padStart(6, '0')}">${POWERS[k].name}<i id="p_${k}"></i></div>`).join(''); }
  for (const k of act) $('p_' + k).style.transform = `scaleX(${(S.power[k] / POWERS[k].time).toFixed(3)})`;
  const ch = S.rage > 0 ? S.rage / RAGE : S.charge, cv = Math.round(ch * 100); if (ui.ch !== cv) { ui.ch = cv; $('rage').style.setProperty('--k', cv + '%'); $('rage').classList.toggle('ready', S.charge >= 1); } const m = mult(); if (m > S.lastMult) { pop('×' + m, '#ffc65c', true); audio.power(); } S.lastMult = m;
}
// ---------- talk and pops ----------
function bark(line, force) { if (!line || mode === 'menu' || (!force && S.barkT > 0)) return false; const [w, t] = line, c = $('cap'); c.children[0].textContent = WHO[w][0]; c.children[0].style.color = WHO[w][1]; c.children[1].textContent = t; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); const len = 1500 + t.length * 38; show(c, len); S.barkT = len / 1000 * .85; S.idleT = 5 + rnd() * 4; audio.voice?.(w); return true; }
function pop(t, color = '#ffc65c', big) { const p = $('pop'); p.textContent = t; p.style.color = color; p.className = ''; void p.offsetWidth; p.className = big ? 'go big' : 'go'; }
function talkStep(dt) {
  S.barkT -= dt; S.idleT -= dt; S.laneT += dt; if (S.dead || S.fin) return;
  const CT = S.monk ? MONK.counts : COUNTTALK, have = S.monk ? S.lotus : S.fingers; while (S.counts < CT.length && have >= CT[S.counts][0]) { const [n, w, t] = CT[S.counts++]; if (n >= 100) { pop(n + (S.monk ? ' lotuses' : ' fingers'), S.monk ? '#fff0c0' : '#ff5a4a', true); audio.gong(); } bark([w, t], true); }
  if (S.monk && S.lotus >= (S.nextBig ||= 1500)) { pop(S.nextBig.toLocaleString('en') + ' lotuses', '#fff0c0', true); audio.gong(); S.nextBig += 500; }
  const e = S.barkT <= 0 && ents.find(e => !S.seen.has(e.id) && !e.gone && e.d > S.D + 8 && e.d < S.D + 34); if (e) { S.seen.add(e.id); if (!S.monk) bark(pick(SIGHT[e.id] || IDLE)); else if (MONK.sight[e.id]) bark(pick(MONK.sight[e.id])); } else if (S.idleT <= 0) { const ID = S.monk ? MONK.idle : IDLE, L = (S.monk ? MONK.places : PLACETALK)[curMap?.id] || ID; bark(S.talkI++ % 3 === 2 ? pick(ID) : L[(S.talkI * 2 + (S.seed || 0)) % L.length]); }
}
function screen(id) { for (const s of ['menu', 'howto', 'over', 'pause']) $(s).hidden = s !== id; }
let introI = 0; function introStep() { $('intro').textContent = INTRO[introI]; } introStep(); setInterval(() => { if (mode !== 'menu') return; $('intro').style.opacity = 0; setTimeout(() => { introI = (introI + 1) % INTRO.length; introStep(); $('intro').style.opacity = 1; }, 500); }, 6500);
function bestLine() { const b = store.get('best'), l = b ? [['Best score', b.score], ['Fingers', b.fingers], ['Lotuses', b.lotus], ['Set free', b.freed]].filter(x => x[1]) : []; $('best').replaceChildren(...l.map(([t, n]) => { const s = document.createElement('span'), v = document.createElement('b'); v.textContent = n.toLocaleString('en'); s.append(v, t); return s; })); }

function toMenu() { mode = 'menu'; clearWorld(); S = fresh(); S.v = 9; dressed(false); hero.root.rotation.y = 0; monk.root.rotation.y = 0; mother.visible = false; hero.beads.count = 30; curMap = null; $('hud').hidden = true; $('veil').style.opacity = 0; document.body.classList.remove('running', 'opening'); hide($('cap')); $('rage').hidden = true; screen('menu'); bestLine(); gearUI(); fillChunks(); setLook(mapAt(0), 1); for (const i of ['toast', 'place', 'say', 'teach', 'still']) hide($(i)); audio.run(false); }
function dressed(monk) { dress(hero, monk); document.body.classList.toggle('monk', monk); }
let up = false, wanted = false;
function start() { audio.init(); if (!up) { wanted = true; $('run').textContent = 'Loading…'; return; } clearWorld(); S = fresh(); mode = 'run'; dressed(false); hero.root.rotation.set(0, 0, 0); monk.root.rotation.y = 0; mother.visible = false; curMap = null; $('veil').style.opacity = 0; $('hud').hidden = false; document.body.classList.add('running'); screen(null); document.activeElement?.blur(); for (const i of ['toast', 'place', 'say', 'teach', 'still']) hide($(i)); gearUI(); fillChunks(); setLook(mapAt(0), 1); audio.run(true); for (const c of crows) c.t = 9; S.seed = Math.floor(rnd() * 5); $('rage').hidden = false; ui.ch = -1; if (!calm && !window.__manual) { S.open = OPEN; document.body.classList.add('opening'); } hide($('cap')); S.barkT = 0; bark(pick(OPENING), true); }
const OPEN = 3.4;
function pause(v) { if (v && (mode === 'run' || mode === 'fin')) { S.was = mode; mode = 'pause'; screen('pause'); if (PHONE && pace.fps) { $('fps').hidden = false; $('fps').textContent = `Speed ${pace.fps} frames a second, sharpness ${Math.round(sharp / 1.75 * 100)}%.` + (slowest.length ? ` Slowest moments: ${slowest.map(([ms, p, w, d]) => `${ms} ms at ${d} m (${p}, ${w})`).join('; ')}.` : ''); } audio.suspend(true); $('resume').focus(); } else if (!v && mode === 'pause') { mode = S.was; screen(null); document.activeElement?.blur(); audio.suspend(false); } }
function results(title, text, freed) {
  audio.run(false); $('rage').hidden = true; hide($('cap')); $('hud').hidden = true; document.body.classList.remove('running'); $('overTitle').textContent = title; $('overText').textContent = text; $('oF').textContent = S.fingers; $('oLr').hidden = !S.monk; $('oL').textContent = S.lotus.toLocaleString('en'); $('oD').innerHTML = Math.floor(S.D).toLocaleString('en') + ' <small>m</small>'; $('oC').textContent = S.best; $('oS').textContent = Math.floor(S.score).toLocaleString('en');
  const b = store.get('best') || { score: 0, fingers: 0, freed: 0 }, nb = S.score > b.score; $('newBest').textContent = nb ? 'New best score' : ''; store.set('best', { score: Math.max(b.score, Math.floor(S.score)), fingers: Math.max(b.fingers, S.fingers), lotus: Math.max(b.lotus || 0, S.lotus), freed: b.freed + (freed ? 1 : 0) }); hide($('toast')); hide($('teach')); hide($('place')); hide($('say')); $('pop').className = ''; screen('over'); mode = 'over'; $('again').focus();
}

// ---------- look of the current map ----------
const look = { fog: new THREE.Color(), far: 150, near: 40, sun: new THREE.Color(), si: 3, hs: new THREE.Color(), hg: new THREE.Color(), hi: 1, sd: new THREE.Vector3(0, 10, 0), top: new THREE.Color(), mid: new THREE.Color(), low: new THREE.Color(), mote: new THREE.Color(), lamp: new THREE.Color(), rim: new THREE.Color(), disc: new THREE.Color(), dd: new THREE.Vector3(0, .3, -1), ds: .06, stars: 1 }, tmpC = new THREE.Color(), tmpV = new THREE.Vector3();
function setLook(M, k) {
  const L = (c, h) => c.lerp(tmpC.set(h), k); L(look.fog, M.fog); L(look.sun, M.sun[0]); L(look.hs, M.hemi[0]); L(look.hg, M.hemi[1]); L(look.top, M.sky[0]); L(look.mid, M.sky[1]); L(look.low, M.sky[2]); L(look.mote, M.amb[0]);
  look.near = lerp(look.near, M.near, k); look.far = lerp(look.far, M.far, k); look.si = lerp(look.si, M.sun[1], k); look.hi = lerp(look.hi, M.hemi[2], k); look.sd.lerp(tmpV.set(...M.sun[2]), k); look.lamp.lerp(tmpC.set(M.lamp[0]).multiplyScalar(M.lamp[1]), k); look.rim.lerp(tmpC.set(M.rim[0]).multiplyScalar(M.rim[1]), k); L(look.disc, M.disc[0]); look.dd.lerp(tmpV.set(...M.disc[1]), k); look.ds = lerp(look.ds, M.disc[2], k); look.stars = lerp(look.stars, M.stars, k);
  if (look.env !== M.id) { look.env = M.id; scene.environment = envFor(M); scene.environmentIntensity = M.env ?? 1; }
}
function applyLook(dt) {
  const doubt = S.hind?.id === 'doubt' ? 1 : 0; S.dk = damp(S.dk || 0, doubt, 2, dt);
  scene.fog.color.copy(look.fog); scene.fog.near = lerp(look.near, 8, S.dk); scene.fog.far = lerp(look.far, 34, S.dk); sun.color.copy(look.sun); sun.intensity = look.si; hemi.color.copy(look.hs); hemi.groundColor.copy(look.hg); hemi.intensity = look.hi;
  sun.position.copy(look.sd).multiplyScalar(2).add(sun.target.position); skyU.top.value.copy(look.top); skyU.mid.value.copy(look.mid); skyU.low.value.copy(look.fog).lerp(look.low, .62); skyU.disc.value.copy(look.disc); skyU.dd.value.copy(look.dd); skyU.ds.value = look.ds; skyU.stars.value = look.stars; world.uLamp.value.copy(look.lamp).multiplyScalar(1 - S.dk * .5); world.uRimC.value.copy(look.rim); world.uRib.value = ((S.D % 10) + 10) % 10 - 5; motes.material.color.copy(look.mote);
  const ill = S.hind?.id === 'illwill' ? 1 : 0; S.ik = damp(S.ik || 0, ill, 3, dt); if (S.ik > .01) { world.uLamp.value.lerp(tmpC.set(0xff2008).multiplyScalar(3), S.ik * .7); hemi.color.lerp(tmpC.set(0xff3a1a), S.ik * .5); scene.fog.color.lerp(tmpC.set(0xc02a12), S.ik * .45); }
}

// ---------- input ----------
function act(a) {
  if (mode === 'fin' && S.fin.stage >= 3 && S.fin.stage < 5) { if (S.still > .4) say('You are still running.', 1600); S.still = 0; S.fin.moved = true; }
  if (mode !== 'run' && mode !== 'fin') return; if (mode === 'fin' && S.fin.stage >= 5) return;
  if (a === 'l' || a === 'r') { const n = clamp(S.lane + (a === 'l' ? -1 : 1), -1, 1); if (n !== S.lane) { S.laneFrom = S.lane; S.laneT = 0; S.lane = n; learned('tall'); } }
  if (a === 'e' && mode === 'run' && S.charge >= 1 && S.rage <= 0) { S.rage = RAGE; S.charge = 0; audio.gong(); if (!S.monk) audio.mara(); if (S.monk) { toast('Saccakiriyā', 'An act of truth. The whole road softens.'); bark(pick(MONK.truth), true); } else { shake = calm ? 0 : .35; toast('Lohitapāṇi', 'Bloody-handed. That is what the sutta calls him.'); bark(pick(RAGETALK), true); } }
  if (a === 'u') S.jumpBuf = .16; if (a === 'd') S.slideBuf = .16;
  if (a === 's' && S.monk) { if (S.slashCd <= 0) { S.metta = 1; S.slashCd = .55; S.slashHit = .3; audio.metta(); } return; }
  if (a === 's' && S.slashCd <= 0) { S.slash = 1; S.slashCd = .36; audio.slash(); S.slashHit = .16; }
}
function learned(k) { if (S.teach === k) { hide($('teach')); S.teach = null; taught.add(k); store.set('taught', [...taught]); } }
const KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 's', KeyF: 's', KeyE: 'e' };
addEventListener('keydown', e => {
  if (e.code === 'KeyM') return snd(); if ((e.code === 'KeyP' || e.code === 'Escape') && mode !== 'menu') return pause(mode !== 'pause');
  const a = KEYS[e.code]; if (!a || (mode !== 'run' && mode !== 'fin')) return; e.preventDefault(); if (!e.repeat) act(a);
});
let tp = null; const cv = $('c');
cv.addEventListener('pointerdown', e => { tp = { x: e.clientX, y: e.clientY, done: false }; });
cv.addEventListener('pointermove', e => { if (!tp || tp.done) return; const dx = e.clientX - tp.x, dy = e.clientY - tp.y; if (Math.hypot(dx, dy) > 26) { tp.done = true; act(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'l' : 'r') : (dy < 0 ? 'u' : 'd')); } });
addEventListener('pointerup', () => { if (tp && !tp.done) act('s'); tp = null; }); addEventListener('pointercancel', () => { tp = null; });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
function snd() { const o = audio.toggle(); $('snd').textContent = o ? 'Sound on' : 'Sound off'; $('snd').setAttribute('aria-pressed', o); store.set('mute', !o); }
$('snd').onclick = snd; $('stop').onclick = () => pause(true); $('rage').onclick = () => { act('e'); $('rage').blur(); }; if (store.get('mute')) snd();
$('run').onclick = $('again').onclick = start; $('toMenu').onclick = $('quit').onclick = () => { audio.suspend(false); toMenu(); }; $('resume').onclick = () => pause(false); $('how').onclick = () => { screen('howto'); $('howBack').focus(); }; $('howBack').onclick = () => screen('menu');

// ---------- events ----------
function hurt(e) {
  if (S.inv > 0 || S.dead || S.fin) return;
  if (S.paritta) { S.paritta = false; S.inv = 1.3; gearUI(); audio.power(); burst(S.x, 1.2, 0, 26, 0xffe6a0, 5); smash(e); toast('Paritta', 'The chant held.'); return; }
  shake = calm ? 0 : .6; audio.hit(); note('a hit'); S.chain = 0; S.gear--; if (S.monk) return bear(e); $('veil').className = ''; void $('veil').offsetWidth; $('veil').className = 'hit';
  if (S.gear < 0) { S.dead = { id: e.id, t: 0 }; S.slide = 0; audio.gong(); shatter(S.x, 1, -.6, SHARDS[e.id] || [0xc98a4a], 34, 7); fling(hero.sword); burst(S.x, 1.4, 0, 40, 0xb00010, 5, 1.2); return; }
  fling(S.gear === 1 ? hero.shield : hero.quiver); gearUI(); S.inv = 1.7; S.v *= .72; const lost = Math.min(10, S.fingers); S.fingers -= lost; burst(S.x, 1.5, -.2, 26, 0xb00010, 4.5, 1); if (lost) flock(Math.min(6, 2 + Math.ceil(lost / 2))); S.barkT = 0; bark(S.gear === 1 ? HURTTALK[0] : rnd() < .5 ? HURTTALK[1] : pick(HURTTALK.slice(2)), true);
  toast(HIT_LINES[1 - S.gear], lost ? `Crows carry off ${lost} finger${lost > 1 ? 's' : ''}.` : 'One more hit like that and he is in trouble.', true); if (!e.mover) smash(e);
}
/** The monk is hurt, and bears it. */
function bear(e) {
  $('veil').className = ''; void $('veil').offsetWidth; $('veil').className = 'hit'; gearUI(); petals(S.x, 1.2, 0, 16);
  if (S.gear < 0) { S.dead = { id: e.id, t: 0 }; S.slide = 0; audio.gong(); return; }
  S.inv = 1.7; S.v *= .72; const lost = Math.min(10, S.lotus); S.lotus -= lost; S.barkT = 0; bark(pick(MONK.hurt), true); toast(...MONK.hits[1 - S.gear], true); if (!e.mover) smash(e);
}
const petals = (x, y, z, n) => { for (const c of [0xffffff, 0xffc6d6, 0xffd98a]) burst(x, y, z, Math.ceil(n / 3), c, 3, .95, 1.4); };
/** Loving-kindness reaches something: a ghost or a stone turns to flowers, an animal goes quietly on its way. */
function soothe(e) {
  const x = e.lane * LANE, p = 50 * mult(); S.score += p; pop('+' + p, '#ffe9b0'); audio.calm(); if (e.id === 'stones') { for (const b of e.o.children) if (b.visible) petals(b.position.x, b.position.y, b.position.z, 6); e.calm2 = true; } else petals(x, 1.4, e.z, 27); learned('metta'); if (rnd() < .35) bark(pick(MONK.metta));
  if (e.mover) { e.calm = e.lane || pick([-1, 1]); e.patch.visible = false; } else e.gone = true;
}
function smash(e) { if (e.gone) return; note('breaking things'); if (S.monk) { e.gone = true; petals(e.lane * LANE, 1.2, e.z, 30); if (!e.cut) shatter(e.lane * LANE, 1, e.z, SHARDS[e.id] || [0xc98a4a], 8, 4); return; } e.gone = true; const c = SHARDS[e.id] || [0xb00010, 0x5b3420, 0xffb81f]; shatter(e.lane * LANE, 1, e.z, c, 30, 6.5); burst(e.lane * LANE, 1, e.z, 14, c[0], 5, 1.2); if (!calm) shake = Math.max(shake, .22); if (rnd() < .3) bark(pick(SMASHTALK)); }
function gainPower(id) { note('power-up');
  const p = POWERS[id]; toast(p.name, S.monk ? p.gloss.replace('Fingers', 'Lotuses').replace('your gear', 'your bowl and robe').replace('Run on the air', 'Sit on the air') : p.gloss); S.barkT = 0; bark(S.monk && MONK.powers[id] || POWERTALK[id]); audio.power(); burst(S.x, 1.2, 0, 22, p.color, 4); S.score += 100;
  if (id === 'paritta') { S.paritta = true; gearUI(); } else if (id === 'jivaka') { S.gear = 2; gearUI(); } else S.power[id] = p.time;
  if (id === 'iddhi') { const n = 42, len = S.v * (p.time - 1.2); let l = S.lane; for (let i = 0; i < n; i++) { if (i % 7 === 6) l = clamp(l + pick([-1, 1]), -1, 1); fingers.push({ x: l * LANE, y: 5.3, d: S.D + S.v * .75 + len * i / n, w: i * .3 }); } }
}
function collect(f) { f.gone = true; const n = S.power.vessantara > 0 ? 2 : 1; if (S.monk) S.lotus += n; else S.fingers = Math.min(GOAL, S.fingers + n); S.chain++; S.best = Math.max(S.best, S.chain); S.score += 10 * n * mult(); audio.finger(S.chain); if (S.rage <= 0) S.charge = Math.min(1, S.charge + n / FILL); if (S.monk) burst(f.x, f.y, -.1, 6, pick([0xffffff, 0xffe08a, 0xffd0e0]), 2.4, .8, 2); else burst(f.x, f.y, -.1, 9, pick([0xb00010, 0xd8101c, 0x7a0008]), 3, .62, 12); $('fingers').style.setProperty('--b', 1); clearTimeout(ui.ft); ui.ft = setTimeout(() => $('fingers').style.setProperty('--b', 0), 90); if (!S.monk && !S.fin && S.fingers >= GOAL) finale(); }
function finale() {
  S.rage = 0; S.paritta = false; gearUI(); $('pop').className = ''; hide($('cap')); $('rage').hidden = true; mode = 'fin'; S.fin = { stage: 0, t: 0, mapFrom: Math.ceil((S.D + 70) / CHUNK) * CHUNK, d0: S.D }; S.hind = null; S.pend = null; S.power = {};
  for (const e of ents) if (e.d > S.D + 16) e.gone = true; for (const f of fingers) if (f.d > S.D + 40) f.gone = true; for (const c of [...chunks]) if (c.d - CHUNK / 2 >= S.fin.mapFrom) { free(c.g, 'c' + c.g.userData.key); chunks.splice(chunks.indexOf(c), 1); } S.nextChunk = Math.min(S.nextChunk, S.fin.mapFrom); fillChunks(); S.rows = []; audio.gong(); say('Nine hundred and ninety-nine. One finger left.', 3800);
}
/** Kneeling is over: the monk gets up and follows, and the run goes on with the same score. */
function ordain() {
  S.monk = S.fin.mapFrom; S.fin = null; mode = 'run'; S.gear = 2; S.lotus = 0; S.counts = 0; S.charge = 0; S.rage = 0; S.chain = 0; S.lastMult = 1; S.power = {}; S.seen = new Set(); S.hind = null; S.nextHind = S.D + 700; S.shadesFrom = 0; S.rise = 2.4; S.lesson = 2; S.rows = []; S.safe = 0; S.nextRow = S.D + 62; S.row = 20; S.nextPower = 26; S.score += 9990; S.talkI = 0; S.idleT = 6; S.inv = 0; S.lotusD = S.D + S.gap + 2; ui.ch = -1;
  for (const e of ents) e.gone = true; fingers = []; jewels = []; hero.root.rotation.y = 0; hide($('say')); gearUI(); $('rage').hidden = false; audio.run(true); audio.power(); pop('+9,990', '#fff0c0', true); toast('A new road', 'Collect white lotuses. This road has no end, so see how far he can go.'); setTimeout(() => S.monk && mode === 'run' && bark(pick(MONK.opening), true), 2800);
  const b = store.get('best') || { score: 0, fingers: 0, freed: 0 }; store.set('best', { ...b, score: Math.max(b.score, Math.floor(S.score)), fingers: GOAL, freed: b.freed + 1 });
}
function finaleStep(dt) {
  const F = S.fin; F.t += dt; const at = (st, t) => { if (F.stage === st && F.t > t) { F.stage++; F.t = 0; return true; } };
  if (at(0, 5)) { say('The first person on the road is his own mother, Mantāṇī.', 4200); mother.visible = true; F.md = S.D + 95; }
  if (at(1, 5.2)) say('A monk steps between them.', 3400);
  if (at(2, 5)) { say('“Stop, monk! Stop!”', 2600); }
  if (at(3, 3.4)) { say('“I have stopped, Aṅgulimāla. You stop.”', 5200); show($('still')); $('stillText').textContent = ''; S.still = 0; F.moved = false; audio.gong(); audio.tempo(0); audio.hush(); }
  if (F.stage === 4) {
    if (F.t > 2) S.still = Math.min(5, S.still + dt); $('ring').style.strokeDashoffset = 326.7 * (1 - S.still / 5); if (F.t > 9 && F.moved && S.still < 1) $('stillText').textContent = 'Let go of everything.';
    if (S.still >= 5) { F.stage = 5; F.t = 0; S.lane = 0; hide($('still')); hide($('say')); audio.run(false); audio.gong(); }
  }
  if (F.stage === 5) { // he stops; the monk turns around
    if (F.t > 1.6 && !F.threw) { F.threw = true; fling(hero.sword); hero.sword.visible = false; hero.beads.parent.visible = false; hero.shield.visible = false; S.gear = 0; gearUI(); hero.quiver.visible = false; burst(S.x + .6, 1.2, -.4, 30, 0xffe0a0, 5); audio.slash(); }
    if (F.t > 2.6 && !F.named) { F.named = 1; say('He was named the Harmless One. Today the name is true.', 3000); } if (F.t > 5.4 && !F.robed) { F.robed = 1; dressed(true); petals(S.x, 1, 0, 45); audio.power(); }
    if (F.t > 6 && !F.come) { F.come = 1; say('“Come, monk.”', 2600); } if (F.t > 9) return ordain();
    if (rnd() < dt * 22) burst((rnd() - .5) * 8, 5 + rnd() * 2, -rnd() * 8, 1, pick([0xffc6d6, 0xffe2ea, 0xf79ab8]), .7, 1.5, 1.1);
  }
}

// ---------- step ----------
function step(dt) {
  const fin = S.fin, stopping = fin && fin.stage >= 4, slow = S.power.samadhi > 0 ? .55 : 1, menu = mode === 'menu';
  let target = menu ? 9 : S.monk ? Math.min(31, 14.5 + Math.min(12.5, (S.D - S.monk) / 190) + Math.max(0, S.D - S.monk - 2400) / 1500) : Math.min(29, 14.5 + S.D / 210); S.rise = Math.max(0, S.rise - dt); if (S.hind?.id === 'illwill') target *= 1.18; if (S.power.kanthaka > 0) target = Math.max(target * 1.35, 24); if (fin && !stopping) target = 27; if (stopping) target = fin.stage === 5 ? 0 : 27 * (1 - S.still / 5);
  if (S.dead) { target = 0; S.dead.t += dt; }
  S.v = damp(S.v, target, S.dead ? 7 : stopping ? 2.2 : 1.6, dt); if (stopping && fin.stage === 5 && S.v < .15) S.v = 0;
  const v = S.v * slow, dz = v * dt; S.D += dz; if (!menu && !S.dead) S.score += dz * (stopping ? 0 : 1);
  S.phase += dt * (menu ? 9 : clamp(6 + S.v * .42, 6, 18)) * slow; audio.tempo(clamp((S.v - 14) / 15, 0, 1));
  S.rage = Math.max(0, S.rage - dt); S.metta = Math.max(0, S.metta - dt * 1.5); if (S.monk) { if (S.rage > 0 && S.metta < .45) { S.metta = 1; audio.metta(); } } else if (S.rage > 0 && S.slash < .25) { S.slash = 1; audio.slash(); } if (S.open > 0 && (S.open -= dt) <= 0) document.body.classList.remove('opening');
  for (const k in S.power) if (S.power[k] > 0) { S.power[k] -= dt; if (S.power[k] <= 0) { S.power[k] = 0; if (k === 'iddhi' || k === 'kanthaka') S.inv = Math.max(S.inv, 1.4); } }
  S.inv = Math.max(0, S.inv - dt); S.slashCd -= dt; S.slash = Math.max(0, S.slash - dt * 4.2); S.slashHit = (S.slashHit || 0) - dt;
  // hero
  const fly = S.power.iddhi > 0, ride = S.power.kanthaka > 0; const px = S.x; S.x = damp(S.x, S.lane * LANE, 14, dt); S.jumpBuf -= dt; S.slideBuf -= dt;
  if (fly) { S.y = damp(S.y, 4.3, 4, dt); S.vy = 0; S.slide = 0; } else {
    if (S.jumpBuf > 0 && S.y <= .001 && !S.dead) { S.vy = JUMP; S.y = .002; S.jumpBuf = 0; S.slide = 0; audio.jump(); learned('low'); }
    if (S.slideBuf > 0 && !S.dead) { if (S.y > .05) S.vy = -17; else { S.slide = .68; S.slideBuf = 0; audio.slide(); learned('high'); } }
    if (S.y > 0 || S.vy > 0) { S.vy -= GRAV * dt; S.y += S.vy * dt; if (S.y <= 0) { S.y = 0; S.vy = 0; burst(S.x, .1, 0, 4, 0xd0b080, 2, .8); } }
  }
  S.slide = Math.max(0, S.slide - dt); const air = S.y > .05;
  // world
  fillChunks(); for (let i = chunks.length; i--;) { const c = chunks[i]; c.g.position.z = S.D - c.d; if (c.g.position.z > CHUNK / 2 + 12) { free(c.g, 'c' + c.g.userData.key); chunks.splice(i, 1); } }
  const M = mapAt(S.D + 12); if (M !== curMap) { curMap = M; note('new place'); audio.theme(M.root, M.mood); if (!menu) { const R = S; if (S.open > 0) setTimeout(() => { if (mode === 'run' && S === R) place(M); }, OPEN * 1000); else place(M); S.idleT = 3.2; } } setLook(M, 1 - Math.exp(-dt * 1.3)); applyLook(dt);
  if (mode === 'run') { while (S.nextRow < S.D + 135) addRow();
    if (!S.hind && S.D > S.nextHind) { S.hind = pick(HINDRANCES); S.hindT = 9; S.barkT = 0; setTimeout(() => S.hind && bark(HINDTALK[S.hind.id], true), 900); toast('Māra sends ' + S.hind.name, S.hind.gloss, true); audio.mara(); } else if (S.hind) { S.hindT -= dt; if (S.hindT <= 0) { S.hind = null; S.nextHind = S.D + 520 + rnd() * 250; S.score += 250; toast('“Māra, I see you.”', 'The hindrance passes.'); } }
    talkStep(dt);
  } else if (fin && !S.dead) finaleStep(dt);
  if (S.teachRow && S.teachRow.d < S.D - 1) { hide($('teach')); S.teach = null; S.teachRow = null; }
  const tr = mode === 'run' && (S.row < 16 || S.monk) && S.rows.find(r => r.teach && r.d > S.D && r.d < S.D + 26); if (tr && S.teachRow !== tr) { S.teachRow = tr; S.teach = tr.teach; const T = TEACH[tr.teach]; $('teach').children[0].textContent = touch ? T[2] : T[0]; $('teach').children[1].textContent = T[1]; $('teach').classList.toggle('gold', tr.teach === 'cut' || tr.teach === 'shade'); show($('teach')); }
  // obstacles
  throwStep(dt);
  let marks = 0; for (let i = ents.length; i--;) {
    const e = ents[i], r = e.o.root || e.o; if (e.mover) { if (e.d - S.D < 52 && !S.dead) { if (!e.run) { e.run = true; } if (e.calm) { e.out = (e.out || 0) + dt; } else e.d -= 8 * dt * slow; e.t = (e.t || 0) + dt * (e.calm ? 7 : 11) * slow; } poseBeast(e.o, e.t || 0); }
    if (e.calm) { r.rotation.y = damp(r.rotation.y, e.calm * 1.5, 7, dt); r.position.x += e.calm * dt * Math.min(9, e.out * 22); }
    e.z = S.D - e.d; r.position.z = e.z; r.position.y = e.id === 'shade' ? .12 + Math.sin(time * 3 + e.d) * .1 : 0; if (e.id === 'stones') volleyStep(e, r); e.patch.position.set(e.lane * LANE, .03, e.z);
    if (e.cut && !e.gone && !menu && !S.dead && !fin && e.z < -1 && e.z > -34 && marks < cutMarks.length) { if (e.calm) continue; const m = cutMarks[marks++], pic = S.monk ? calmPic : cutPic, hot = S.monk ? e.z > -CALM() - 2 : e.z > -REACH() - 2 && S.lane === e.lane; if (m.material.map !== pic) m.material.map = pic; const k = clamp((34 + e.z) / 6, 0, 1); m.visible = true; m.position.set(e.lane * LANE, (e.kind === 'low' && !e.mover ? 1.75 : e.id === 'stones' ? 2.95 : e.id === 'elephant' ? 3.5 : e.kind === 'high' ? 1.95 : e.id === 'shade' ? 2.95 : 2.75) + Math.sin(time * 5 + e.d) * .05, e.z + .6); m.material.opacity = k; m.scale.setScalar((hot ? .86 + Math.sin(time * 22) * .1 : .66) * (.7 + k * .3)); }
    if (e.gone || e.z > 4.4) { freeEnt(e); ents.splice(i, 1); continue; }
    if (menu || S.dead || (fin && fin.stage >= 4)) continue; if (S.rage > 0 && e.z < 1 && e.z > -7 - S.v * .1) { if (e.calm) continue; if (S.monk && (e.mover || e.id === 'stones')) { soothe(e); continue; } smash(e); S.monk ? audio.calm() : audio.smash(); S.score += 50 * mult(); continue; }
    if (e.calm) continue; if (S.monk && S.slashHit > 0 && e.cut && e.z < 1 && e.z > -CALM()) { soothe(e); continue; }
    if (!e.past && e.z > e.depth + .4) { e.past = true; if (!e.hit && !fly && !ride && S.inv <= 0 && ((S.laneT < .42 && S.laneFrom === e.lane) || (e.mover && Math.abs(S.lane - e.lane) === 1 && rnd() < .5))) { const p = 25 * mult(); S.score += p; pop('Close! +' + p, '#6ff2e4'); audio.near?.(); if (rnd() < .45) bark(pick(S.monk ? MONK.near : NEARTALK)); } }
    const near = Math.abs(S.x - e.lane * LANE) < 1.2;
    if (!S.monk && S.slashHit > 0 && e.z < .6 && e.z > -REACH() && Math.abs(S.lane - e.lane) < .5) { if (e.cut) { smash(e); audio.smash(); S.score += 50 * mult(); pop('+' + 50 * mult(), '#ffc93c'); learned(e.id === 'shade' ? 'shade' : 'cut'); continue; }
      if (!e.mover && !e.clang && e.z > -4.2) { e.clang = true; audio.clang(); burst(S.x + .3, 1.3, Math.max(e.z + .6, -2.4), 16, 0xfff0b0, 6, .8); if (!calm) shake = Math.max(shake, .14); pop('Too hard to cut', '#ff8a70'); } }
    if (near && Math.abs(e.z) < e.depth + .32) {
      if (ride) { smash(e); audio.smash(); S.score += 50; continue; } if (fly) continue;
      const hit = e.kind === 'low' ? S.y < e.over : e.kind === 'high' ? S.slide <= 0 : true; if (hit && !e.hit) { if (S.inv <= 0) e.hit = true; hurt(e); }
    }
  }
  for (let k = marks; k < cutMarks.length; k++) cutMarks[k].visible = false; S.rows = S.rows.filter(r => r.d > S.D - 4);
  // things to pick up
  const mag = S.power.tanha > 0; let n = 0, nf = 0, nb = 0;
  for (let i = fingers.length; i--;) {
    const f = fingers[i]; let z = S.D - f.d; if (mag && !S.dead && z > -17 && z < 3) { f.x = damp(f.x, S.x, 9, dt); f.y = damp(f.y, S.y + 1, 9, dt); f.d = damp(f.d, S.D, 5, dt); z = S.D - f.d; }
    if (!menu && !S.dead && !f.gone && Math.abs(z) < .75 + v * dt && Math.abs(f.x - S.x) < .95 && f.y > S.y - .5 && f.y < S.y + (S.slide > 0 ? 1.3 : 2.35)) collect(f);
    if (f.gone || z > 4) { fingers.splice(i, 1); continue; } if (n < FN && nf < FN && z > -130) { dummy.position.set(f.x, f.y + Math.sin(time * 4 + f.w) * .06, z); dummy.rotation.set(.75, Math.sin(time * 2.2 + f.w) * .4, .22 + Math.sin(time * 3.1 + f.w) * .14); dummy.scale.setScalar(1.32); dummy.updateMatrix(); if (S.monk) { dummy.rotation.set(.62, time * 1.6 + f.w, 0, 'XYZ'); dummy.scale.setScalar(1.25); dummy.updateMatrix(); bloomMesh.setMatrixAt(nb++, dummy.matrix); if (nb >= FN) break; } else z > (PHONE ? -9 : -15) ? fingerMesh.setMatrixAt(n++, dummy.matrix) : fingerFar.setMatrixAt(nf++, dummy.matrix); }
  } bloomMesh.count = nb; if (nb) bloomMesh.instanceMatrix.needsUpdate = true; fingerMesh.count = n; fingerFar.count = nf; fingerMesh.instanceMatrix.needsUpdate = fingerFar.instanceMatrix.needsUpdate = true; n = 0;
  for (let i = jewels.length; i--;) { const j = jewels[i], z = S.D - j.d; if (!S.dead && Math.abs(z) < .8 && Math.abs(j.x - S.x) < .9 && S.y < 1.2) { j.gone = true; if (!ride && !fly) { S.chain = 0; S.score = Math.max(0, S.score - 200); audio.mara(); burst(S.x, 1, 0, 14, 0xff3a6a, 4); toast('Craving bites', 'Your chain is broken.', true); } } if (j.gone || z > 7) { jewels.splice(i, 1); continue; } if (n < 60) { dummy.position.set(j.x, .95 + Math.sin(time * 3 + j.d) * .1, z); dummy.rotation.set(0, time * 2, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); jewelMesh.setMatrixAt(n++, dummy.matrix); } } jewelMesh.count = n; jewelMesh.instanceMatrix.needsUpdate = true;
  for (let i = powers.length; i--;) { const p = powers[i], z = S.D - p.d; p.o.position.set(p.x, 1.15 + Math.sin(time * 3) * .12, z); p.o.children[0].rotation.y = time * 2.2; if (!S.dead && Math.abs(z) < .9 && Math.abs(p.x - S.x) < 1.1 && S.y < 2) { p.gone = true; gainPower(p.id); } if (p.gone || z > 3.4) { free(p.o, 'p' + p.id); powers.splice(i, 1); } }
  // the monk. He walks; the distance never closes.
  let gapT = menu ? 15 : clamp(22 - S.fingers / GOAL * 5 - (ride ? 3 : 0), 14, 22); if (S.monk) gapT = 15.5 - Math.min(1, S.lotus / GOAL) * 3; if (fin) gapT = fin.stage >= 5 ? 4.6 : fin.stage >= 4 ? lerp(14, 6, S.still / 5) : 14; if (S.dead) gapT = 24;
  S.gap = damp(S.gap, gapT, fin ? 1.1 : .8, dt); const bd = S.D + S.gap, nr = S.rows.find(r => r.d > bd - 1.6); if (nr) { S.bt = nr.safe * LANE; } else if (fin || menu) S.bt = 0;
  S.bx = damp(S.bx, S.bt, 3.4, dt); const over = S.rows.some(r => r.full && Math.abs(r.d - bd) < 5.5); S.by = damp(S.by, over ? 1.55 : 0, 5, dt); const walking = !(fin && fin.stage >= 5);
  monk.root.position.set(S.bx, S.by, -S.gap); aura.position.set(S.bx, S.by + 2.6, -S.gap - 1.4); poseBuddha(monk, time * 4.6, walking); monk.glow.material.opacity = (fin?.stage >= 5 ? .2 : .4) + Math.sin(time * 1.6) * .05; const face = fin && fin.stage >= 5 && fin.t > .8; monk.root.rotation.y = damp(monk.root.rotation.y, face ? Math.PI : 0, 2.4, dt); monk.glow.position.z = face ? .35 * Math.sign(Math.cos(monk.root.rotation.y)) * -1 : -.35;
  if (bd > S.lotusD) { S.lotusD = Math.max(S.lotusD + 3.2, bd - 3); if (S.by < .3) lotuses.push({ x: S.bx, d: bd, b: 0 }); } n = 0;
  for (let i = lotuses.length; i--;) { const l = lotuses[i], z = S.D - l.d; if (z > 6 || (fin?.stage === 5 && z > -1.6)) { lotuses.splice(i, 1); continue; } l.b = Math.min(1, l.b + dt * 2.5); if (n < 40) { dummy.position.set(l.x, .02, z); dummy.rotation.set(0, l.d, 0); dummy.scale.setScalar(1.25 * l.b); dummy.updateMatrix(); lotusMesh.setMatrixAt(n++, dummy.matrix); } } lotusMesh.count = n; lotusMesh.instanceMatrix.needsUpdate = true;
  if (mother.visible) { mother.position.set(-3.1, 0, S.D - fin.md); if (mother.position.z > 9) mother.visible = false; }
  // poses
  const kneel = fin?.stage === 5 && fin.t > 3.2 ? Math.min(1, (fin.t - 3.2) * .8) : 0, stand = fin?.stage === 5 && !kneel && S.v < 4, pray = fin?.stage === 5 && fin.t > 2.4;
  const st = { phase: S.phase, slide: S.slide > 0 ? 1 - S.slide / .68 : 0, vy: S.vy, hurt: S.inv > 1.2 && S.gear < 2, air: air && !fly, fly, ride: ride && !fly, slash: S.slash, metta: S.metta, pray, lean: clamp((px - S.x) / dt * -.035 * -1, -.35, .35), kneel, stand };
  st.dead = S.dead ? S.dead.t + .01 : 0; hero.root.position.set(S.x, S.y, 0);
  if (S.rage > 0 && !S.monk) hero.body.rotation.y += dt * 15; else hero.body.rotation.y = damp(hero.body.rotation.y % (Math.PI * 2), 0, 14, dt); poseAhimsaka(hero, st, dt); hero.beads.count = menu ? 34 : clamp(Math.ceil(S.fingers / GOAL * hero.beadMax), 1, hero.beadMax); hero.root.visible = !(S.inv > 0 && !S.dead && !ride && Math.floor(S.inv * 12) % 2);
  kan.root.visible = st.ride; if (st.ride) { kan.root.position.set(S.x, S.y, 0); poseBeast(kan, time * 15); }
  shieldFx.visible = S.paritta; shieldFx.position.set(S.x, S.y + 1.05, 0); shieldFx.material.uniforms.k.value = .85 + Math.sin(time * 5) * .25;
  ringFx.visible = S.metta > .01; if (ringFx.visible) { const k = 1 - S.metta, w = 1.2 + k * 11; ringFx.position.set(S.x, .16, -1 - k * 3); ringFx.scale.set(w, 1, w); ringFx.material.opacity = S.metta * .8; }
  slashFx.position.set(S.x, S.y + 1.25, -.5); slashFx.rotation.z = -.8 + S.slash * 1.8; slashFx.material.uniforms.k.value = S.slash * 2; slashFx.visible = S.slash > .01; slashFx.material.uniforms.c.value.set(S.rage > 0 ? 0xff2010 : 0xffd890);
  if (S.dead && S.dead.t > 1.5 && mode !== 'over') { const [t, x] = S.monk ? MONK.death : DEATHS[S.dead.id] || DEATHS.shade; if (S.monk) results(t, `${x} ${pick(MONK.closers)}`); else results(t, `${x} ${pick(DEATH_CLOSERS)}`); }
  sparksStep(dt, dz); bitStep(dt, dz); looseStep(dt, dz); moteStep(dt, dz); cameraStep(dt); if (!menu && (!PHONE || ++hudT % 4 === 0)) hud();
  $('veil').style.opacity = S.hind?.id === 'sloth' ? .3 + .42 * Math.max(0, Math.sin(time * 1.9)) ** 2 : fin?.stage === 5 ? 0 : S.dead ? Math.min(.35, S.dead.t * .3) : 0;
}
function sparksStep(dt, dz) { let n = 0; for (let i = 0; i < SPN; i++) { const s = sparks[i]; if (s.life > 0) { s.life -= dt * (s.g < 2 ? .22 : 1); s.v.y -= s.g * dt; if (s.g < 2) s.v.y = Math.max(s.v.y, -.9); s.p.addScaledVector(s.v, dt); s.p.z += dz * .6; dummy.position.copy(s.p); { const w = s.v.length(), k = s.s * Math.max(0, Math.min(1, s.life * 3)); dummy.lookAt(tmpV.copy(s.p).add(s.v)); dummy.scale.set(k * .85, k * .85, k * (.85 + w * .16)); } dummy.updateMatrix(); sparkMesh.setMatrixAt(n, dummy.matrix); sparkMesh.setColorAt(n++, s.c); } } shown(sparkMesh, n); }
function moteStep(dt, dz) { const a = motes.geometry.attributes.position, up = curMap?.id === 'avici' ? 1.6 : -.35; for (let i = 0; i < a.count; i++) { let y = a.getY(i) + (up + Math.sin(time + i) * .3) * dt, z = a.getZ(i) + dz * .9; if (y < 0) y += 9; if (y > 9) y -= 9; if (z > 7) z -= 56; a.setXYZ(i, a.getX(i) + Math.sin(time * .7 + i * 2) * dt * .5, y, z); } a.needsUpdate = true; motes.material.opacity = curMap && ['jalini', 'avici', 'jetavana'].includes(curMap.id) ? 1 : .4; }
const cp = new THREE.Vector3(0, 4.4, 7.4), cl = new THREE.Vector3(0, 1.5, -8);
function cameraStep(dt) {
  const fin = S.fin, end = fin?.stage === 5, por = clamp(1.25 - cam.aspect, 0, .8); shake = Math.max(0, shake - dt); const rs = S.hind?.id === 'restless' && !calm ? 1 : 0; S.rs = damp(S.rs || 0, rs, 2, dt);
  let x = S.x * .68, y = 3.75 + S.y * .72 + por * 1.4, z = 5.9 + por * 4.6, lx = S.x * .6, ly = 1.3 + S.y * .6, lz = -8;
  if (mode === 'menu') { x = 1.7 + Math.sin(time * .22) * .6; y = 2.3; z = 4.9 + por * 3; lx = -.1; ly = 1.75 - por * .4; lz = -5; }
  if (end) { const k = Math.min(1, fin.t / 4); x = lerp(x, 4.4, k); y = lerp(y, 2.0, k); z = lerp(z, 2.6 + por * 4, k); lx = lerp(lx, -.2, k); ly = 1.2; lz = lerp(lz, -2.8, k); }
  const s = mode === 'menu' || end ? 2.5 : S.rise > 0 ? lerp(10, 1.6, Math.min(1, S.rise)) : 10, q = Math.min(1, s / 5); cp.set(damp(cp.x, x, s, dt), damp(cp.y, y, 6 * q, dt), damp(cp.z, z, 5 * q, dt)); cl.set(damp(cl.x, lx, s, dt), damp(cl.y, ly, 6 * q, dt), damp(cl.z, lz, 5 * q, dt));
  if (S.open > 0 && mode === 'run') { // in front of his face, round his side, and back to the run
    const k = 1 - S.open / OPEN, e = k < .28 ? 0 : (k - .28) / .72, q = e * e * (3 - 2 * e), a = lerp(2.75, 0, q), rr = lerp(1.75 + k * .8, Math.hypot(5.9 + por * 4.6, 0), q); cp.set(S.x * .68 * q + Math.sin(a) * rr, lerp(1.75, 3.75 + por * 1.4, q), Math.cos(a) * rr); cl.set(S.x * lerp(1, .6, q), lerp(1.62, 1.3, q), lerp(0, -8, q * q)); }
  cam.position.copy(cp); cam.position.x += (rnd() - .5) * shake * .7 + Math.sin(time * 2.1) * S.rs * .9; cam.position.y += (rnd() - .5) * shake * .7; cam.up.set(Math.sin(time * 1.5) * .14 * S.rs, 1, 0); cam.lookAt(cl); const fov = end || mode === 'menu' ? 50 : S.open > 1.2 && mode === 'run' ? 46 : 60 + clamp((S.v - 14) * .5, 0, 11) + (S.rage > 0 && !S.monk ? 6 : 0); if (Math.abs(cam.fov - fov) > .05) { cam.fov = damp(cam.fov, fov, 3, dt); cam.updateProjectionMatrix(); } sky.position.copy(cam.position); skyU.t.value = time; flameT.value = time;
}

// ---------- loop, with quality that adapts to the machine ----------
let slowT = 0, frames = 0;
// On a phone the picture gets a little softer before the game ever gets slower, and sharper again when there is room.
// Low Power Mode holds every page at 30 frames a second however little it draws, so if softening does not help, sharpness comes back.
const pace = { all: [], low: 0, bad: 0, fps: 0 };
function phonePace(raw) {
  if (raw > .2) return; pace.all.push(raw); if (pace.all.length < 60) return; const l = pace.all.sort((a, b) => a - b), avg = l[30] * 1000, late = l[48] * 1000; pace.all = []; pace.fps = Math.round(1000 / avg); const old = sharp;
  // changing sharpness is itself a small stutter, so one bad moment is not enough and it never goes back and forth in a run
  if (pace.low === 1 && avg > 31 && avg < 35.5) { sharp = 1.5; pace.low = 3; store.set('sharp', 1.5); } // held at 30 by Low Power Mode: softness did not help
  else if (late > 19.5 && pace.low !== 3) { if (++pace.bad >= 3) { pace.bad = 0; if (sharp > 1.26) sharp -= .25; else if (sharp > 1.01) sharp = 1; else if (!pace.low) pace.low = 1; else store.set('plain', Date.now()); } } else pace.bad = 0;
  if (sharp !== old) { if (pace.low !== 3) store.set('sharp', sharp); note('sharpness'); resize(); }
}
/** Remembers the slowest moments of a run and what was going on, for the pause screen. */
const slowest = []; let lastNote = ['', 0]; const note = t => { lastNote = [t, performance.now()]; };
function watch(raw) { if (raw < .034 || raw > 1.5) return; const what = performance.now() - lastNote[1] < 400 ? lastNote[0] : 'running'; slowest.push([Math.round(raw * 1000), curMap?.name || '', what, Math.floor(S.D)]); slowest.sort((a, b) => b[0] - a[0]); slowest.length = Math.min(4, slowest.length); }
function render() { if (quality > 0) composer.render(); else renderer.render(scene, cam); }
function advance(dt) { time += dt; if (mode !== 'pause' && mode !== 'over' && mode !== 'freed') step(dt); else if (mode === 'freed') { S.fin.t += dt; if (rnd() < dt * 22) burst((rnd() - .5) * 8, 5 + rnd() * 2, -rnd() * 8, 1, pick([0xffc6d6, 0xffe2ea]), .7, 1.5, 1.1); sparksStep(dt, 0); poseAhimsaka(hero, { phase: 0, kneel: 1 }, dt); cameraStep(dt); } }
function loop(t) {
  requestAnimationFrame(loop); const raw = (t - last) / 1000; last = t; if (chores.length && (mode !== 'run' || ++choreT % 8 === 0)) chores.shift()(); if (window.__manual || window.tale?.on) return; const dt = Math.min(.05, raw); if (dt <= 0) return; advance(dt); render(); if (PHONE) { if (mode === 'run' && S.open <= 0) { phonePace(raw); watch(raw); } return; }
  if (mode === 'run' && raw < .2 && ++frames > 90) { slowT = raw > 1 / 28 ? slowT + raw : Math.max(0, slowT - raw * .5); if (slowT > 2.2 && quality > 0) { quality--; slowT = 0; frames = 0; if (quality === 0) renderer.shadowMap.autoUpdate = true, sun.shadow.mapSize.set(1024, 1024), sun.shadow.map?.dispose(), sun.shadow.map = null; resize(); } }
}
// ---------- getting ready, in small steps so that taps always work ----------
const breathe = (ms = 0) => new Promise(r => setTimeout(r, ms));
/** Lets the graphics card prepare the materials of o on its own time, before anyone needs them. */
function warm(o) { const was = renderer.getRenderTarget(); if (quality > 0) renderer.setRenderTarget(composer.renderTarget1); const p = renderer.compileAsync(o, cam, scene); renderer.setRenderTarget(was); return p; }
/** Draws one thing into a single dot, so its shapes and pictures are on the graphics card before the player gets to it. leaf: only that part of it. */
function prime(o, leaf) {
  const inside = o.parent === scene, kids = scene.children.map(c => [c, c.visible]), undo = []; for (const [c] of kids) if (!c.isLight) c.visible = false; if (!inside) scene.add(o); o.visible = true;
  o.traverse(m => { const was = [m.visible, m.frustumCulled, m.count, m.autoUpdate]; undo.push(() => { [m.visible, m.frustumCulled] = was; if (m.isInstancedMesh) m.count = was[2]; if (m.isLOD) m.autoUpdate = was[3]; }); m.frustumCulled = false; if (m.isLOD) m.autoUpdate = false; if (m.isInstancedMesh && !m.count) m.count = 1; m.visible = !leaf || !m.isMesh || m === leaf; });
  const rt = renderer.getRenderTarget(), size = renderer.getSize(new THREE.Vector2()); if (quality > 0) renderer.setRenderTarget(composer.renderTarget1); else renderer.setViewport(0, 0, 1, 1);
  renderer.render(scene, cam); renderer.setRenderTarget(rt); renderer.setViewport(0, 0, size.x, size.y); undo.forEach(f => f()); if (!inside) scene.remove(o); for (const [c, v] of kids) c.visible = v;
}
// Small jobs done one at a time: every frame behind the opening story and the menu, now and then in a run.
const chores = []; let choreT = 0, hudT = 0;
function plan() {
  for (const o of [...scene.children]) if (!o.isLight && o !== sun.target && !o.userData.key) chores.push(() => { if (o.parent === scene) prime(o); });
  for (const id of Object.keys(POWERS)) chores.push(() => { const o = powerMesh(id); prime(o); (pool['p' + id] ||= []).push(o); });
  for (const M of [...MAPS, JETAVANA]) { chores.push(() => envFor(M)); for (let v = 0; v < 3; v++) chores.push(() => { const g = makeChunk(M, v), l = []; g.traverse(m => { if (m.isMesh) l.push(m); }); chores.unshift(...l.map(m => () => prime(g, m)), () => (pool['c' + M.id + v] ||= []).push(g)); }); }
  // a stretch of road can be out up to three times at once, and an animal twice
  for (let i = 0; i < 2; i++) { for (const M of [...MAPS, JETAVANA]) for (let v = 0; v < 3; v++) chores.push(() => { const g = makeChunk(M, v); prime(g); (pool['c' + M.id + v] ||= []).push(g); }); for (const id of Object.keys(BEASTS)) chores.push(() => { const o = makeBeast(id); prime(o.root); (pool['e' + id] ||= []).push(o); }); }
}
async function boot() {
  resize(); await opening; toMenu(); await document.fonts?.load("20px Stone").catch(() => 0); await ready(); kan.root.visible = mother.visible = true; await breathe();
  const seen = new Set(Object.values(world).map(u => u.value).filter(v => v?.isTexture)); scene.traverse(o => { for (const m of [o.material].flat()) if (m) for (const v of Object.values(m)) if (v?.isTexture) seen.add(v); });
  for (const t of seen) { if (t.image) renderer.initTexture(t); await breathe(); }
  await warm(scene); kan.root.visible = mother.visible = false; render(); await breathe();
  up = true; $('run').textContent = 'Run'; requestAnimationFrame(t => { last = t; requestAnimationFrame(loop); }); window.tale?.ready(); if (wanted) start();
  for (const n of ['thrower', 'thrower_w']) for (let i = 0; i < 2; i++) { const o = makeThrower(n); await warm(o); (pool['t' + n] ||= []).push(o); chores.push(() => { if (!o.parent) prime(o); }); await breathe(15); }
  for (const id of Object.keys(BEASTS)) { const o = makeBeast(id); await warm(o.root); (pool['e' + id] ||= []).push(o); chores.push(() => prime(o.root)); await breathe(30); }
  await built; plan(); for (const id in SHAPES) for (let v = 0; v < SHAPES[id]; v++) { const o = obstacleMesh(id, v); await warm(o); (pool['e' + id + v] ||= []).push(o); chores.push(() => { if (!o.parent) prime(o); }); await breathe(15); }
}
boot();
// used by test/bot.js
window.__ahimsaka = { chores, slowest, townsfolk, poseAhimsaka, poseBuddha, spawn, monk, get S() { return S; }, get mode() { return mode; }, get ents() { return ents; }, get throwers() { return throwers; }, get fingers() { return fingers; }, act, start, gainPower, advance, render, renderer, HINDRANCES, MAPS, JETAVANA, cam, hero, scene, ready, shatter, setQuality(q) { quality = q; resize(); }, LANE };
