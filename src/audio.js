// Everything is synthesised: monks chanting the Aṅgulimāla Paritta (chant.js) over a drone, a low drum that follows the running speed, and bells.
import { RATE, BEAT, STEPS } from './chant.js';
let ac, master, music, droneGain, noiseBuf, on = true, step = 0, nextT = 0, root = 110, tempo = 0, mood = 0, playing = false, drones = [], choir, choirGain, verse, hushed = false;
// the monks sit on the drone's note, or a fourth or fifth above it when the drone is too low for a voice
const pace = () => [1, 4 / 3, 1.5].map(k => root * k / 110).sort((a, b) => Math.abs(a - 1) - Math.abs(b - 1))[0], level = () => hushed ? .0001 : playing ? .62 : .36;
// The verse is sung once in the background (work.js), and joins in when it is ready.
export function setVerse(v) { verse = v; if (ac) join(); }
function join() {
  if (choir || !Array.isArray(verse)) return; const b = ac.createBuffer(2, verse[0].length, RATE); b.copyToChannel(verse[0], 0); b.copyToChannel(verse[1], 1); verse = null;
  choir = ac.createBufferSource(); choir.buffer = b; choir.loop = true; choir.playbackRate.value = pace(); const air = ac.createBiquadFilter(), low = ac.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 1700; air.gain.value = 7; low.type = 'highpass'; low.frequency.value = 70;
  choirGain = ac.createGain(); choirGain.gain.value = 0; choirGain.gain.setTargetAtTime(level(), ac.currentTime, .9); choir.connect(air); air.connect(low); low.connect(choirGain); choirGain.connect(master); const t = ac.currentTime + .1; choir.start(t); step = 0; nextT = t;
}
const swell = s => { if (choirGain) choirGain.gain.setTargetAtTime(level(), ac.currentTime, s); };
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
export const audio = {
  init() {
    if (ac) { ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); master = ac.createGain(); master.gain.value = on ? .7 : 0;
    const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    music = ac.createGain(); music.gain.value = .55; music.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    droneGain = ac.createGain(); droneGain.gain.value = .0; droneGain.gain.linearRampToValueAtTime(.13, ac.currentTime + 3);
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; droneGain.connect(f); f.connect(music);
    for (const [m, det] of [[1, -4], [1, 5], [1.5, 2], [2, -3]]) {
      const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
      o.type = 'sawtooth'; o.frequency.value = root * m; o.detune.value = det; g.gain.value = .35; l.frequency.value = .11 + m * .07; lg.gain.value = .2;
      l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(droneGain); o.start(); l.start(); drones.push([o, m]);
    }
    setInterval(tick, 40); join();
  },
  get on() { return on; },
  toggle() { on = !on; if (master) master.gain.setTargetAtTime(on ? .7 : 0, ac.currentTime, .05); return on; },
  run(v) { playing = v; hushed = false; swell(.6); },
  // when the Buddha says stop, the chanting stops too
  hush() { playing = false; hushed = true; swell(.5); },
  tempo(v) { tempo = v; },
  theme(r, m) { root = r; mood = m; if (choir) choir.playbackRate.setTargetAtTime(pace(), ac.currentTime, .01); if (ac) for (const [o, k] of drones) o.frequency.setTargetAtTime(r * k, ac.currentTime, 1.2); },
  suspend(v) { if (ac) v ? ac.suspend() : ac.resume(); },
  finger(n) { pluck(root * 4 * 2 ** (SCALE[n % 10] / 12), .11, .28, 'triangle'); },
  power() { [0, 4, 7, 12].forEach((s, i) => bell(root * 4 * 2 ** (s / 12), .13, 1.2, i * .06)); },
  hit() { drum(70, .9, .35); noise(.4, .25, 500); },
  slash() { noise(.22, .14, 3200, 'bandpass'); },
  smash() { noise(.45, .22, 1200); drum(120, .4, .15); },
  /** The wave of loving-kindness: a soft bowl. */
  metta() { bell(root * 2, .2, 2.2); bell(root * 3, .1, 1.8, .04); bell(root * 4, .07, 1.5, .09); noise(.5, .05, 1800, 'bandpass'); },
  calm() { [0, 7, 12].forEach((s, i) => bell(root * 4 * 2 ** (s / 12), .1, .9, i * .05)); },
  clang() { [1, 2.76, 5.4].forEach((k, i) => tone('triangle', 520 * k, .16 / (i + 1), .35 - i * .08)); noise(.18, .06, 4200, 'bandpass'); },
  jump() { noise(.08, .12, 900); }, slide() { noise(.14, .3, 600); },
  mara() { pluck(root, .3, 1.4, 'sawtooth'); pluck(root * 1.06, .3, 1.4, 'sawtooth'); },
  near() { noise(.3, .22, 2400, 'bandpass'); tone('sine', 700, .12, .18, 0, master, 1500); },
  // a couple of short syllables, pitched for whoever is talking
  voice(w) { const f = { A: 130, M: 82, K: 105, T: 150, S: 230, V: 200, F: 260, G: 120, W: 180, H: 62, C: 620 }[w] || 160; if (ac) for (let i = 0; i < 4; i++) tone('sawtooth', f * (1 + ((i * 37 + w.charCodeAt(0)) % 7 - 3) * .05), .055, .085, ac.currentTime + i * .1, droneless()); },
  gong() { [1, 1.48, 2.02, 2.7, 3.9].forEach((k, i) => bell(root * k, .3 / (i + 1), 6)); },
};
let vf; function droneless() { if (!vf) { vf = ac.createBiquadFilter(); vf.type = 'bandpass'; vf.frequency.value = 900; vf.Q.value = .8; const g = ac.createGain(); g.gain.value = 2.2; vf.connect(g); g.connect(master); } return vf; }
function env(g, v, d, t) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0008, t + d); }
function tone(type, f, v, d, at = 0, out = master, f2) { if (!ac) return; const t = Math.max(ac.currentTime, at || ac.currentTime), o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * .6); env(g, v, d, t); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .05); }
function pluck(f, v, d, type) { tone(type, f, v, d); }
function bell(f, v, d, dl = 0) { if (!ac) return; const t = ac.currentTime + dl; tone('sine', f, v, d, t); tone('sine', f * 2.76, v * .35, d * .5, t); }
function drum(f, v, d, at, out) { tone('sine', f * 1.7, v, d, at, out, f); }
function noise(v, d, fr, type = 'lowpass', at = 0, out = master) { if (!ac) return; const t = Math.max(ac.currentTime, at || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = fr; env(g, v, d, t); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + d + .05); }
// A temple drum under the verse, counted on the same beat as the words. It doubles up as he runs faster.
function tick() {
  if (!ac || ac.state !== 'running') return; const beat = BEAT / pace();
  if (nextT < ac.currentTime - .02) { const k = Math.ceil((ac.currentTime - nextT) / beat); nextT += k * beat; step += k; }
  while (nextT < ac.currentTime + .12) {
    const k = step % 16;
    if (step % STEPS === 0) [1, 2.76, 5.4].forEach((m, i) => tone('sine', root * 4 * m, hushed ? 0.001 : .1 / (i + 1), 4 / (i + 1), nextT, music));
    if (playing) {
      if (k === 0 || k === 8) drum(58, k ? .5 : .85, .5, nextT, music);
      if (tempo > .3 && (k === 4 || k === 12 || k === 14)) drum(84, .34, .24, nextT, music);
      if (tempo > .65 && k % 2) tone('triangle', 300, .07, .05, nextT, music);
    }
    step++; nextT += beat;
  }
}
