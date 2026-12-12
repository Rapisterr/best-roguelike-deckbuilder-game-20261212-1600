// Tiny synthesized sound effects with WebAudio — no audio files, no network.
let ctx = null;

function ensureContext() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  play() { tone(520, 0.12, 'triangle', 0.08, 760); },
  hit() { tone(180, 0.16, 'sawtooth', 0.1, 70); },
  block() { tone(300, 0.14, 'square', 0.05, 420); },
  hurt() { tone(140, 0.22, 'sawtooth', 0.11, 60); },
  coin() { tone(990, 0.1, 'sine', 0.07); setTimeout(() => tone(1320, 0.14, 'sine', 0.07), 70); },
  turn() { tone(440, 0.1, 'triangle', 0.06, 560); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.09), i * 130)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.09), i * 170)); },
};
