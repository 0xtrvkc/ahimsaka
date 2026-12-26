// A small group of monks chanting the Aṅgulimāla Paritta, sung entirely by code: no recording is used.
// The words are the ones Ahimsaka speaks after he stops (MN 86). So all through the chase, the road is chanting what he will become.
//   Yatohaṃ bhagini ariyāya jātiyā jāto, nābhijānāmi sañcicca pāṇaṃ jīvitā voropetā,
//   tena saccena sotthi te hotu, sotthi gabbhassa.
export const RATE = 22050, BEAT = .17, STEPS = 96; // one short syllable is one beat; each line fills two bars of sixteen
// [consonant, vowel, closing sound, beats, note]. Notes are semitones around the reciting tone. '-' is a breath.
const VERSE = [
  ['y', 'a', '', 1, 0], ['t', 'o', '', 2, 0], ['h', 'a', 'ng', 2, 2], ['bh', 'a', '', 1, 0], ['g', 'i', '', 1, 0], ['n', 'i', '', 1, 0], ['', 'a', '', 1, 0], ['r', 'i', '', 1, 0], ['y', 'aa', '', 2, 2], ['y', 'a', '', 1, 0], ['j', 'aa', '', 2, 0], ['t', 'i', '', 1, 0], ['y', 'aa', '', 2, 0], ['j', 'aa', '', 2, 2], ['t', 'o', '', 6, -2], ['-', '', '', 6, 0],
  ['n', 'aa', '', 2, 0], ['bh', 'i', '', 1, 0], ['j', 'aa', '', 2, 2], ['n', 'aa', '', 2, 0], ['m', 'i', '', 1, 0], ['s', 'a', 'ny', 2, 0], ['c', 'i', 'c', 2, 2], ['c', 'a', '', 1, 0], ['p', 'aa', '', 2, 0], ['nn', 'a', 'ng', 2, 0], ['j', 'ii', '', 2, 2], ['v', 'i', '', 1, 0], ['t', 'aa', '', 2, 0], ['v', 'o', '', 2, 0], ['r', 'o', '', 2, 2], ['p', 'e', '', 2, 0], ['t', 'aa', '', 3, -2], ['-', '', '', 1, 0],
  ['t', 'e', '', 2, 0], ['n', 'a', '', 1, 0], ['s', 'a', 'c', 2, 2], ['c', 'e', '', 2, 0], ['n', 'a', '', 1, 0], ['s', 'o', 't', 2, 2], ['th', 'i', '', 1, 0], ['t', 'e', '', 2, 0], ['h', 'o', '', 2, 0], ['t', 'u', '', 1, 0], ['s', 'o', 't', 2, 2], ['th', 'i', '', 1, 0], ['g', 'a', 'b', 2, 0], ['bh', 'a', 's', 2, -2], ['s', 'a', '', 6, -2], ['-', '', '', 3, 0],
];
const V = { a: [620, 1210, 2480], aa: [730, 1130, 2450], i: [320, 2120, 2850], ii: [290, 2240, 2950], u: [340, 880, 2300], e: [420, 1930, 2600], o: [460, 860, 2430] };
// where each consonant pulls the mouth, how much voice, breath and hiss it has, the pitch of the hiss, and its length in seconds
const C = {
  y: [[290, 2180, 2850], .75, 0, 0, 0, .06], r: [[420, 1330, 1750], .55, 0, 0, 0, .04], v: [[310, 850, 2250], .6, 0, 0, 0, .055], h: [null, .12, .55, 0, 0, .06],
  m: [[270, 1000, 2200], .5, 0, 0, 0, .07], n: [[270, 1480, 2500], .5, 0, 0, 0, .065], nn: [[280, 1380, 1950], .5, 0, 0, 0, .06], ny: [[270, 2050, 2750], .5, 0, 0, 0, .1], ng: [[280, 1150, 2300], .55, 0, 0, 0, .15],
  t: [[330, 1650, 2600], 0, 0, 0, 0, .055, .22, 3800], th: [[330, 1650, 2600], 0, 0, 0, 0, .05, .3, 3600, .06], p: [[330, 850, 2250], 0, 0, 0, 0, .06, .16, 1100], c: [[290, 2050, 2800], 0, 0, 0, 0, .055, .42, 3300, .035],
  g: [[280, 1900, 2350], .16, 0, 0, 0, .05, .14, 2000], b: [[270, 850, 2250], .16, 0, 0, 0, .06, .1, 900], bh: [[270, 850, 2250], .16, 0, 0, 0, .05, .14, 1000, .045], j: [[280, 2080, 2800], .16, 0, 0, 0, .05, .24, 3000, .02], s: [[320, 1650, 2650], 0, 0, .5, 5600, .095],
};
/** One monk's plan, five milliseconds at a time: pitch, mouth shape, voice, breath, hiss. */
function plan(monk, rnd) {
  const F = .005, N = Math.ceil(STEPS * BEAT / F), t = { f0: new Float32Array(N), f: [0, 1, 2].map(() => new Float32Array(N)), v: new Float32Array(N), h: new Float32Array(N), s: new Float32Array(N), sf: new Float32Array(N).fill(3000) };
  let at = 0, shape = V.a, note = 0; const put = (from, to, sh, v, h, s, sf, nt) => { for (let i = Math.max(0, Math.round(from / F)); i < Math.min(N, Math.round(to / F)); i++) { for (let k = 0; k < 3; k++) t.f[k][i] = sh[k]; t.v[i] = v; t.h[i] = h; t.s[i] = s; t.sf[i] = sf || 3000; t.f0[i] = nt; } };
  const consonant = (key, from, next, nt) => { const [sh, v, h, s, sf, d, burst, bf, puff = 0] = C[key], S = sh || next; put(from, from + d, S, v, h, s, sf, nt); let e = from + d; if (burst) { put(e, e + .014, S, v * .3, 0, burst, bf, nt); e += .014; if (puff) { const mid = S.map((x, k) => (x + next[k]) / 2); put(e, e + puff, mid, key === 'bh' || key === 'j' ? .45 : .04, .4, key === 'c' ? .22 : 0, bf, nt); e += puff; } } return e; };
  for (const [on, vo, off, beats, nt] of VERSE) {
    const a = at * BEAT + monk.late + (rnd() - .5) * .018, b = (at + beats) * BEAT + monk.late; at += beats;
    if (on === '-') { put(a, b, shape, 0, 0, 0, 0, note); put(b - .3, b - .06, V.a, 0, .05 * monk.breath, 0, 0, note); continue; }
    shape = V[vo]; note = nt; let s = on ? consonant(on, a, shape, nt) : a; const last = off ? (C[off][1] > .3 ? .15 : off === 's' ? .09 : .075) : 0;
    put(s, b - last, shape, vo.length > 1 || vo === 'o' || vo === 'e' ? 1 : .92, .012, 0, 0, nt);
    if (off) { const [sh, v, h, ss, sf] = C[off]; put(b - last, b, sh, v, h, ss, sf, nt); }
  }
  const blur = (x, w, n = 2) => { for (let r = 0; r < n; r++) { const y = x.slice(); let sum = 0, c = 0; for (let i = -w; i < N; i++) { if (i + w < N) { sum += y[i + w]; c++; } if (i - w - 1 >= 0) { sum -= y[i - w - 1]; c--; } if (i >= 0) x[i] = sum / c; } } };
  for (const f of t.f) blur(f, 4); blur(t.f0, 7); blur(t.v, 1, 2); blur(t.h, 1, 2); blur(t.s, 1, 1); return { ...t, N, F };
}
const MONKS = [ // timing, tuning in cents, mouth size, loudness, place left to right
  { late: 0, cents: 0, size: 1, gain: 1, pan: 0, breath: 1 }, { late: .022, cents: -9, size: .95, gain: .8, pan: -.6, breath: 1.4 }, { late: .034, cents: 7, size: 1.05, gain: .72, pan: .55, breath: .8 },
  { late: .012, cents: -508, size: .92, gain: .6, pan: .2, breath: 1 }, { late: .046, cents: 13, size: 1.02, gain: .55, pan: -.9, breath: 1.2 }, { late: .028, cents: -16, size: .97, gain: .55, pan: .95, breath: .6 },
];
async function sing(monk, seed, L, R, root, rest) {
  let q = seed; const rnd = () => (q = (q * 1664525 + 1013904223) >>> 0) / 4294967296, p = plan(monk, rnd), total = L.length, res = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0]), T = 1 / RATE, spf = p.F * RATE;
  let ph = 0, cyc = 1, amp = 1, open = .6, drift = 0, was = 0, lp = 0, hs = [0, 0], dc = 0; const gl = Math.cos((monk.pan + 1) * Math.PI / 4) * monk.gain, gr = Math.sin((monk.pan + 1) * Math.PI / 4) * monk.gain, tune = 2 ** (monk.cents / 1200), vib = 4.6 + rnd() * .8, vp = rnd() * 6;
  const set = (r, f, bw) => { r[2] = -Math.exp(-2 * Math.PI * bw * T); r[1] = 2 * Math.exp(-Math.PI * bw * T) * Math.cos(2 * Math.PI * f * T); r[0] = 1 - r[1] - r[2]; };
  const BW = [75, 95, 140, 240, 320]; let v = 0, h = 0, s = 0, f0 = root, ha = 0, hb = 0;
  for (let i = 0; i < total; i++) {
    if (i % 8192 === 8191) await rest();
    if (i % 32 === 0) { const x = Math.min(p.N - 1.001, i / spf), a = Math.floor(x), k = x - a, g = w => w[a] + (w[a + 1] - w[a]) * k; v = g(p.v); h = g(p.h); s = g(p.s); drift += (rnd() - .5) * .0016 - drift * .02;
      f0 = root * tune * 2 ** (g(p.f0) / 12) * (1 + drift + .0045 * Math.sin(i * T * vib * 6.283 + vp)); for (let n = 0; n < 3; n++) set(res[n], g(p.f[n]) * monk.size, BW[n] + (n === 0 ? h * 120 : 0)); set(res[3], 3250 * monk.size, BW[3]); set(res[4], 4100 * monk.size, BW[4]); const w = 2 * Math.PI * Math.min(9000, g(p.sf)) * T, al = Math.sin(w) / 3; ha = [al / (1 + al), 2 * Math.cos(w) / (1 + al), (1 - al) / (1 + al)]; }
    ph += f0 * T * cyc; if (ph >= 1) { ph -= 1; cyc = 1 + (rnd() - .5) * .012; amp = 1 + (rnd() - .5) * .07; open = .58 + .03 * rnd(); }
    // breath through the vocal folds: opens slowly, closes fast. Its slope is what we hear.
    const o1 = open * .68, flow = ph < o1 ? .5 * (1 - Math.cos(Math.PI * ph / o1)) : ph < open ? Math.cos(Math.PI / 2 * (ph - o1) / (open - o1)) : 0, slope = flow - was; was = flow;
    const n = rnd() * 2 - 1; lp += (n - lp) * .5; let x = slope * v * amp * 3.2 + (h * .16 + v * .012 * (ph < open ? 1 : .2)) * lp;
    for (const r of res) { const y = r[0] * x + r[1] * r[3] + r[2] * r[4]; r[4] = r[3]; r[3] = y; x = y; }
    hb = ha[0] * n + ha[1] * hs[0] - ha[2] * hs[1]; hs[1] = hs[0]; hs[0] = hb; x += hb * s * .33; dc += (x - dc) * .004; x -= dc; L[i] += x * gl; R[i] += x * gr;
  }
}
/** The hall. The ring at the end wraps round to the start, so the verse can loop with no seam. */
async function hall(x, off, rest) {
  const n = x.length, y = new Float32Array(n), D = [1187, 1301, 1423, 1559, 1693, 1811].map(d => d + off), fb = [.86, .85, .84, .83, .82, .81];
  for (const [k, d] of D.entries()) { await rest(); const b = new Float32Array(d); let j = 0, lp = 0; for (let i = 0; i < n * 2; i++) { const o = b[j]; lp += (o - lp) * .42; b[j] = x[i % n] + lp * fb[k]; j = (j + 1) % d; if (i >= n) y[i - n] += o / 6; } }
  for (const d of [241 + off, 83 + off]) { await rest(); const b = new Float32Array(d); let j = 0; for (let i = 0; i < n * 2; i++) { const inp = y[i % n], o = b[j], v = inp + o * .6; b[j] = v; j = (j + 1) % d; if (i >= n) y[i - n] = o - .6 * v; } }
  for (let i = 0; i < n; i++) x[i] = x[i] + y[i] * .5;
}
/** Sings the verse in slices of a few milliseconds, handing the page back in between, so the game never stalls. */
export async function chant(root = 110, rest = () => new Promise(r => setTimeout(r, 8))) {
  const n = Math.round(STEPS * BEAT * RATE), L = new Float32Array(n), R = new Float32Array(n);
  for (let k = 0; k < MONKS.length; k++) await sing(MONKS[k], 7919 * (k + 3), L, R, root, rest);
  await hall(L, 0, rest); await hall(R, 29, rest); let top = 0; for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(L[i]), Math.abs(R[i])); for (let i = 0; i < n; i++) { L[i] *= .85 / top; R[i] *= .85 / top; } return [L, R];
}
