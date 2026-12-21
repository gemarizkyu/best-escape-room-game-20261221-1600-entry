// Tiny WebAudio sound kit: every click, clunk and hiss is synthesised, no audio files.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const a = ac(); const t = a.currentTime + delay;
  const osc = a.createOscillator(); const g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination); osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.08, freq = 900, delay = 0) {
  if (muted) return;
  const a = ac(); const t = a.currentTime + delay;
  const buffer = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = a.createBufferSource(); src.buffer = buffer;
  const filter = a.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(a.destination); src.start(t);
}

export const sfx = {
  click: () => tone(620, 0.05, 'triangle', 0.05),
  examine: () => tone(440, 0.07, 'sine', 0.05, 520),
  pickup: () => { tone(880, 0.09, 'triangle', 0.1); tone(1318, 0.12, 'triangle', 0.09, null, 0.07); },
  unlock: () => { noise(0.08, 0.12, 500); tone(196, 0.16, 'square', 0.07, 147, 0.03); tone(784, 0.14, 'triangle', 0.09, null, 0.1); },
  locked: () => { tone(140, 0.12, 'square', 0.06); tone(117, 0.14, 'square', 0.06, null, 0.09); },
  keypad: () => tone(1046, 0.06, 'square', 0.04),
  wrong: () => tone(220, 0.25, 'sawtooth', 0.06, 160),
  screw: () => { noise(0.15, 0.06, 2400); tone(330, 0.1, 'triangle', 0.05, 262, 0.05); },
  oil: () => noise(0.35, 0.05, 700),
  valveTurn: (pressure) => { noise(0.12, 0.07, 1200); tone(180 + pressure * 4, 0.14, 'triangle', 0.07); },
  hiss: () => noise(0.8, 0.14, 3200),
  bolt: () => { noise(0.1, 0.16, 380); tone(98, 0.3, 'square', 0.1, 73, 0.02); tone(988, 0.18, 'triangle', 0.08, null, 0.12); },
  creak: () => tone(90, 0.7, 'sawtooth', 0.05, 55),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.11, null, i * 0.13)),
  purr: () => { tone(55, 0.5, 'sine', 0.09, 48); tone(58, 0.5, 'sine', 0.07, 50, 0.28); },
};
