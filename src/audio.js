// Everything is synthesised: a tanpura-like drone, hand drums that follow the running speed, plucked notes and bells.
let ac, master, music, droneGain, noiseBuf, on = true, step = 0, nextT = 0, root = 110, tempo = 0, mood = 0, playing = false, drones = [];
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
    setInterval(tick, 40);
  },
  get on() { return on; },
  toggle() { on = !on; if (master) master.gain.setTargetAtTime(on ? .7 : 0, ac.currentTime, .05); return on; },
  run(v) { playing = v; if (ac) nextT = ac.currentTime + .05; step = 0; },
  tempo(v) { tempo = v; },
  theme(r, m) { root = r; mood = m; if (ac) for (const [o, k] of drones) o.frequency.setTargetAtTime(r * k, ac.currentTime, 1.2); },
  suspend(v) { if (ac) v ? ac.suspend() : ac.resume(); },
  finger(n) { pluck(root * 4 * 2 ** (SCALE[n % 10] / 12), .11, .28, 'triangle'); },
  power() { [0, 4, 7, 12].forEach((s, i) => bell(root * 4 * 2 ** (s / 12), .13, 1.2, i * .06)); },
  hit() { drum(70, .9, .35); noise(.4, .25, 500); },
  slash() { noise(.22, .14, 3200, 'bandpass'); },
  smash() { noise(.45, .22, 1200); drum(120, .4, .15); },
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
const KEHERWA = [3, 0, 1, 1, 0, 1, 2, 0], RIFF = [0, -1, 2, 1, -1, 3, 2, -1, 4, -1, 3, 2, 1, -1, 2, -1];
function tick() {
  if (!ac || !playing || ac.state !== 'running') return;
  if (nextT < ac.currentTime - .3) nextT = ac.currentTime;
  while (nextT < ac.currentTime + .12) {
    const k = KEHERWA[step % 8], bar = Math.floor(step / 16);
    if (k === 3) drum(62, .75, .3, nextT, music); if (k === 2) drum(95, .5, .22, nextT, music); if (k) tone('triangle', k === 1 ? 420 : 300, .16, .07, nextT, music);
    if (step % 2 && tempo > .4) noise(.05, .04, 6000, 'highpass', nextT, music);
    const r = RIFF[(step + bar * 3) % 16];
    if (r >= 0 && bar % 4 !== 3) { const semi = mood ? [0, 1, 5, 7, 8][r] : SCALE[r]; tone('sawtooth', root * 2 * 2 ** (semi / 12), .07, .3, nextT, music); }
    step++; nextT += .2 - tempo * .075;
  }
}
