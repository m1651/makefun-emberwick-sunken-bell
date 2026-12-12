// Synthesized sound for Emberwick: every effect and the ambient bell loop are
// made with WebAudio oscillators and noise, so the game ships no audio files.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let bellStep = 0;

export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, slideTo, delay) {
  if (!ctx) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol || 0.2, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq, delay) {
  if (!ctx) return;
  const t0 = ctx.currentTime + (delay || 0);
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq || 1200;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol || 0.25, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
}

// A struck bell: inharmonic partials over a long decay.
function bell(freq, vol, delay) {
  tone(freq, 2.6, 'sine', vol, null, delay);
  tone(freq * 2.02, 1.7, 'sine', vol * 0.55, null, delay);
  tone(freq * 2.94, 1.0, 'sine', vol * 0.3, null, delay);
  tone(freq * 4.2, 0.55, 'sine', vol * 0.16, null, delay);
}

export const sfx = {
  cardPlay() { noiseBurst(0.12, 0.14, 2600); tone(520, 0.1, 'triangle', 0.1, 760); },
  attack() { noiseBurst(0.16, 0.3, 900); tone(190, 0.18, 'sawtooth', 0.13, 70); },
  bigAttack() { noiseBurst(0.3, 0.42, 620); tone(130, 0.34, 'sawtooth', 0.2, 46); bell(196, 0.12); },
  block() { tone(340, 0.16, 'square', 0.07, 300); noiseBurst(0.08, 0.1, 1800); },
  hurt() { tone(240, 0.22, 'sawtooth', 0.16, 110); noiseBurst(0.14, 0.2, 700); },
  poison() { tone(880, 0.28, 'sine', 0.08, 330); tone(1174, 0.2, 'sine', 0.05, 440, 0.07); },
  buff() { tone(392, 0.24, 'triangle', 0.13); tone(587, 0.3, 'triangle', 0.13, null, 0.09); },
  debuff() { tone(587, 0.26, 'triangle', 0.11, 311); },
  draw() { noiseBurst(0.07, 0.07, 3200); },
  gold() { tone(1318, 0.14, 'sine', 0.12); tone(1760, 0.22, 'sine', 0.11, null, 0.07); },
  heal() { tone(523, 0.4, 'sine', 0.11); tone(659, 0.45, 'sine', 0.1, null, 0.1); tone(784, 0.55, 'sine', 0.09, null, 0.2); },
  click() { tone(700, 0.06, 'triangle', 0.08, 560); },
  error() { tone(196, 0.16, 'square', 0.08, 175); },
  victory() { bell(392, 0.2); bell(523, 0.2, 0.22); bell(659, 0.22, 0.44); bell(784, 0.26, 0.7); },
  defeat() { bell(220, 0.22); bell(174, 0.22, 0.5); tone(87, 2.2, 'sine', 0.16, null, 0.9); },
  bossBell() { bell(98, 0.34); bell(147, 0.2, 0.05); noiseBurst(0.5, 0.12, 300); },
  potion() { tone(440, 0.18, 'sine', 0.1, 880); noiseBurst(0.12, 0.06, 2400, 0.05); },
  upgrade() { bell(659, 0.16); bell(988, 0.16, 0.16); },
};

// Slow drowned-bell ambience: a low toll every few seconds over a watery drone.
const BELL_NOTES = [196, 220, 261.6, 196, 174.6, 220, 146.8, 196];

export function startMusic() {
  if (!ctx || musicTimer) return;
  const drone = ctx.createOscillator();
  const droneGain = ctx.createGain();
  drone.type = 'sine';
  drone.frequency.value = 73.4;
  droneGain.gain.value = 0.028;
  drone.connect(droneGain);
  droneGain.connect(master);
  drone.start();
  const toll = () => {
    bell(BELL_NOTES[bellStep % BELL_NOTES.length], 0.055);
    if (bellStep % 4 === 2) noiseBurst(1.6, 0.016, 420);
    bellStep++;
  };
  toll();
  musicTimer = setInterval(toll, 3400);
}
