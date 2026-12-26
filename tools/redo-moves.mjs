// Converts the recorded movements again and writes them into an existing people.bin, leaving the bodies as they are.
// Usage: node tools/redo-moves.mjs <folder with the downloads> <people.bin>
import fs from 'node:fs'; import { BONES } from './body.mjs'; import { loadMoves, retarget } from './moves.mjs'; import { MOVES } from './clips.mjs';
const [, , DL, FILE] = process.argv, lib = loadMoves(DL + '/ual/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb'), buf = fs.readFileSync(FILE), hl = buf.readUInt32LE(0), head = JSON.parse(buf.subarray(4, 4 + hl)), base = 4 + hl;
if (JSON.stringify(head.bones) !== JSON.stringify(BONES)) throw 'bones differ';
for (const [who, list] of Object.entries(MOVES)) { const s = head.sk[who], H = { heads: s.heads, handEnd: s.hand, acrossL: s.across.L, acrossR: s.across.R };
  for (const [clip, o] of list) { const m = retarget(lib, H, clip, o), c = head.move[who][m.name], n = BONES.length; if (c.f !== m.keys.length || c.Q[1] !== c.f * n * 4) throw 'size ' + m.name; let far = 0;
    m.keys.forEach((k, f) => k.q.forEach((q, b) => { const at = base + c.Q[0] + (f * n + b) * 8, old = [0, 1, 2, 3].map(j => buf.readInt16LE(at + j * 2) / 32767), d = Math.abs(q.reduce((t, v, j) => t + v * old[j], 0)); if (!/arm|wrist|hand/.test(BONES[b][0])) far = Math.max(far, 1 - d); q.forEach((v, j) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), at + j * 2)); })); console.log(who, m.name, 'other bones moved by at most', far.toFixed(5)); } }
fs.writeFileSync(FILE, buf);
