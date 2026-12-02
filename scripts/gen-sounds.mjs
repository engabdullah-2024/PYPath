// Generates PyPath's original sound effects and lesson music loop as WAV files.
// node scripts/gen-sounds.mjs  -> assets/sounds/*.wav
import { writeFileSync } from 'node:fs';

function wav(path, samples, rate) {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const g = peak > 0.95 ? 0.95 / peak : 1;
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i] * g)) * 32767), 44 + i * 2);
  writeFileSync(path, buf);
}

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

/** add a bell/pluck note into buffer */
function note(out, rate, start, dur, freq, amp, { attack = 0.004, decay = 6, harmonics = [1, 0.35, 0.12], type = 'sine' } = {}) {
  const s0 = Math.floor(start * rate);
  const len = Math.floor(dur * rate);
  for (let i = 0; i < len && s0 + i < out.length; i++) {
    const t = i / rate;
    const env = Math.min(1, t / attack) * Math.exp(-decay * t);
    let v = 0;
    harmonics.forEach((h, k) => {
      const ph = 2 * Math.PI * freq * (k + 1) * t;
      v += h * (type === 'square' ? Math.sign(Math.sin(ph)) * 0.5 : Math.sin(ph));
    });
    out[s0 + i] += v * env * amp;
  }
}

const R = 44100;
const sfx = (sec) => new Float64Array(Math.floor(sec * R));

// tap: tiny wooden click
{ const o = sfx(0.06); note(o, R, 0, 0.06, 1800, 0.5, { decay: 90, harmonics: [1, 0.2] }); note(o, R, 0, 0.05, 900, 0.3, { decay: 70 }); wav('assets/sounds/tap.wav', o, R); }
// correct: bright rising two-note chime
{ const o = sfx(0.7); note(o, R, 0, 0.5, hz(84), 0.5, { decay: 7 }); note(o, R, 0.09, 0.6, hz(91), 0.6, { decay: 6 }); wav('assets/sounds/correct.wav', o, R); }
// wrong: soft low descending bonk
{ const o = sfx(0.5); note(o, R, 0, 0.25, hz(55), 0.5, { decay: 10, harmonics: [1, 0.5, 0.25], type: 'square' }); note(o, R, 0.13, 0.35, hz(50), 0.5, { decay: 8, harmonics: [1, 0.5, 0.25], type: 'square' }); wav('assets/sounds/wrong.wav', o, R); }
// complete: little fanfare arpeggio + chord
{ const o = sfx(1.9); [72, 76, 79, 84].forEach((m, i) => note(o, R, i * 0.11, 0.6, hz(m), 0.45, { decay: 5 }));
  [72, 76, 79, 84, 88].forEach((m) => note(o, R, 0.5, 1.4, hz(m), 0.22, { decay: 2.5, attack: 0.02 })); wav('assets/sounds/complete.wav', o, R); }
// streak: rising sparkle
{ const o = sfx(1.0); [79, 83, 86, 91, 95].forEach((m, i) => note(o, R, i * 0.07, 0.5, hz(m), 0.35, { decay: 8 }));
  for (let i = 0; i < o.length; i++) { const t = i / R; o[i] += Math.sin(2 * Math.PI * (300 + 900 * t) * t) * 0.12 * Math.exp(-4 * t) * Math.min(1, t * 20); }
  wav('assets/sounds/streak.wav', o, R); }
// heart lost: short thud
{ const o = sfx(0.35); note(o, R, 0, 0.35, hz(43), 0.7, { decay: 12, harmonics: [1, 0.3] }); wav('assets/sounds/heart.wav', o, R); }

// music: calm, loopable lesson track. C - Am - F - G, 100 bpm, plucked arpeggios + soft bass.
{
  const MR = 22050, bpm = 100, beat = 60 / bpm, bars = 8, sec = bars * 4 * beat;
  const o = new Float64Array(Math.floor(sec * MR));
  const chords = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]];
  const pattern = [0, 2, 1, 3, 2, 1, 3, 2];
  for (let bar = 0; bar < bars; bar++) {
    const ch = chords[Math.floor(bar / 2) % 4];
    const t0 = bar * 4 * beat;
    note(o, MR, t0, 4 * beat, hz(ch[0] - 24), 0.35, { decay: 1.2, attack: 0.02, harmonics: [1, 0.15] });
    note(o, MR, t0 + 2 * beat, 2 * beat, hz(ch[0] - 12), 0.18, { decay: 2, attack: 0.02, harmonics: [1, 0.1] });
    pattern.forEach((p, k) => {
      const end = t0 + k * beat / 2;
      if (end + 0.6 > sec) return; // keep the loop seam clean
      note(o, MR, end, 0.9, hz(ch[p] + 12), k % 2 ? 0.1 : 0.14, { decay: 4.5, harmonics: [1, 0.3, 0.08] });
    });
    // soft pad
    ch.slice(0, 3).forEach((m) => note(o, MR, t0, 4 * beat, hz(m), 0.035, { attack: 0.6, decay: 0.4, harmonics: [1] }));
  }
  // gentle fade at both edges for a seamless loop
  const f = Math.floor(0.05 * MR);
  for (let i = 0; i < f; i++) { o[i] *= i / f; o[o.length - 1 - i] *= i / f; }
  for (let i = 0; i < o.length; i++) o[i] *= 0.55;
  wav('assets/sounds/music.wav', o, MR);
}
console.log('sounds written');
