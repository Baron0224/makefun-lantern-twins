// audio.js — every sound is synthesized with WebAudio: chimes for
// finds, a soft thud for misses, a shimmer for hints, ticks under
// time pressure, and a small fanfare for a cleared scene. No audio
// files, no network.

let audioContext = null;
let masterGain = null;

export function ensureAudio() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioContext = new Ctor();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.5;
  masterGain.connect(audioContext.destination);
  return audioContext;
}

function bellTone(frequency, startAt, duration, volume) {
  const osc = audioContext.createOscillator();
  const harmonic = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = 'sine';
  osc.frequency.value = frequency;
  harmonic.type = 'sine';
  harmonic.frequency.value = frequency * 2.76;
  const harmonicGain = audioContext.createGain();
  harmonicGain.gain.value = 0.18;
  gain.gain.setValueAtTime(0, startAt);
  gain.gain.linearRampToValueAtTime(volume, startAt + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0008, startAt + duration);
  osc.connect(gain);
  harmonic.connect(harmonicGain);
  harmonicGain.connect(gain);
  gain.connect(masterGain);
  osc.start(startAt);
  harmonic.start(startAt);
  osc.stop(startAt + duration + 0.05);
  harmonic.stop(startAt + duration + 0.05);
}

export function playFindChime(streak) {
  if (!ensureAudio()) return;
  const now = audioContext.currentTime;
  const base = 660 * Math.pow(1.0595, Math.min(streak, 10));
  bellTone(base, now, 0.5, 0.32);
  bellTone(base * 1.5, now + 0.07, 0.62, 0.26);
  bellTone(base * 2, now + 0.14, 0.7, 0.16);
}

export function playMissThud() {
  if (!ensureAudio()) return;
  const now = audioContext.currentTime;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(72, now + 0.16);
  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.24);
}

export function playHintShimmer() {
  if (!ensureAudio()) return;
  const now = audioContext.currentTime;
  [880, 1108, 1318, 1760].forEach((freq, i) => {
    bellTone(freq, now + i * 0.06, 0.55, 0.14);
  });
}

export function playTick() {
  if (!ensureAudio()) return;
  const now = audioContext.currentTime;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = 'square';
  osc.frequency.value = 1180;
  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.07);
}

export function playWinFanfare() {
  if (!ensureAudio()) return;
  const now = audioContext.currentTime;
  [523, 659, 784, 1046].forEach((freq, i) => {
    bellTone(freq, now + i * 0.11, 0.9, 0.24);
  });
  bellTone(1568, now + 0.5, 1.1, 0.14);
}

export function playSceneStart() {
  if (!ensureAudio()) return;
  const now = audioContext.currentTime;
  bellTone(523, now, 0.5, 0.16);
  bellTone(784, now + 0.09, 0.65, 0.14);
}

export function playLoseTone() {
  if (!ensureAudio()) return;
  const now = audioContext.currentTime;
  bellTone(392, now, 0.6, 0.2);
  bellTone(294, now + 0.22, 0.9, 0.2);
}
