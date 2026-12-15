// Synthesized WebAudio sounds — no audio files, no network.
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.16, when = 0, slide = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + when;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.08); },
  found(combo = 0) {
    const base = 740 + Math.min(combo, 6) * 70;
    tone(base, 0.16, 'sine', 0.18);
    tone(base * 1.335, 0.22, 'sine', 0.16, 0.07);
    tone(base * 2, 0.3, 'triangle', 0.1, 0.14);
  },
  wrong() { tone(190, 0.22, 'sawtooth', 0.07, 0, -70); },
  hint() { tone(1180, 0.3, 'sine', 0.1); tone(1560, 0.36, 'sine', 0.08, 0.1); },
  tick() { tone(980, 0.05, 'square', 0.035); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.15, i * 0.11)); },
  over() { [392, 330, 262].forEach((f, i) => tone(f, 0.36, 'triangle', 0.13, i * 0.16)); },
  win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, 'triangle', 0.15, i * 0.13)); },
};
