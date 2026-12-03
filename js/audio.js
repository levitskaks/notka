// Small additive synth: piano-like tones, timbres, soft metronome and sound effects.
import { freqOf } from './music.js';

let ctx = null;
let master = null;
const active = new Map(); // midi -> voice

// The microphone ignores input while our own speakers are sounding.
let quietUntil = 0;
export const speakersBusy = () => performance.now() < quietUntil;
export const markBusy = (ms) => { quietUntil = Math.max(quietUntil, performance.now() + ms); };

export function audioCtx() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    master = ctx.createGain();
    master.gain.value = 0.75;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 6500;
    master.connect(lp).connect(comp).connect(ctx.destination);
    // a small warm room: short damped feedback echo, mixed quietly
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.09;
    const fb = ctx.createGain();
    fb.gain.value = 0.3;
    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 2200;
    const wet = ctx.createGain();
    wet.gain.value = 0.18;
    lp.connect(delay).connect(damp).connect(fb).connect(delay);
    damp.connect(wet).connect(comp);
  }
  // iOS also uses 'interrupted' (screen lock, app switch, a call); resume may fail until it ends.
  if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {});
  return ctx;
}

export const unlock = () => audioCtx();

// [ratio, amplitude, detune cents of a second "string" (0 = none)]
export const TIMBRES = {
  piano: { partials: [[1, 1, 1.6], [2, 0.42, 1.2], [3, 0.22], [4, 0.13], [5, 0.07], [6, 0.04], [7, 0.025]], inharm: 0.0004 },
  bell: { partials: [[1, 1], [2.76, 0.4], [5.4, 0.18], [8.93, 0.08]], tau: 1.4 },
  organ: { partials: [[1, 1, 3], [2, 0.55], [3, 0.3], [4, 0.2], [8, 0.08]], sustain: true },
  xylo: { partials: [[1, 1], [3.93, 0.3], [9.4, 0.08]], tau: 0.22 },
};

function makeVoice(midi, { timbre = 'piano', vel = 0.8, when = 0, gain = 1 } = {}) {
  const c = audioCtx();
  const t = Math.max(when || 0, c.currentTime);
  const T = TIMBRES[timbre] || TIMBRES.piano;
  const f0 = freqOf(midi);
  const tau = T.tau ?? 1.6 * Math.pow(0.5, (midi - 60) / 24); // low notes ring longer
  const out = c.createGain();
  const peak = 0.2 * vel * gain;
  out.gain.setValueAtTime(0, t);
  out.gain.linearRampToValueAtTime(peak, t + 0.006);
  if (T.sustain) out.gain.setTargetAtTime(peak * 0.7, t + 0.006, 0.1);
  else out.gain.setTargetAtTime(0, t + 0.006, tau);
  // softer, darker tone for quiet notes
  const tone = c.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = Math.min(12000, f0 * (6 + vel * 14));
  tone.connect(out);
  out.connect(master);

  const oscs = [];
  for (const [n, a, detune = 0] of T.partials) {
    const f = f0 * n * Math.sqrt(1 + (T.inharm || 0) * n * n);
    if (f > c.sampleRate / 2 - 200) continue;
    const g = c.createGain();
    g.gain.setValueAtTime(detune ? a * 0.6 : a, t);
    if (!T.sustain && n > 1) g.gain.setTargetAtTime(0, t, tau / Math.pow(n, 0.8));
    g.connect(tone);
    for (const cents of detune ? [-detune / 2, detune / 2] : [0]) {
      const o = c.createOscillator();
      o.frequency.value = f;
      o.detune.value = cents;
      o.connect(g);
      o.start(t);
      oscs.push(o);
    }
  }
  const v = { out, oscs, T, tau };
  if (!T.sustain) oscs.forEach((o) => o.stop(t + tau * 6));
  return v;
}

function releaseVoice(v, when) {
  const c = audioCtx();
  const t = Math.max(when || 0, c.currentTime);
  const g = v.out.gain;
  if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t);
  else { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); }
  g.setTargetAtTime(0, t, v.T.sustain ? 0.05 : 0.12);
  v.oscs.forEach((o) => { try { o.stop(t + 0.8); } catch { /* already stopped */ } });
}

export function noteOn(midi, opts = {}) {
  if (active.has(midi)) releaseVoice(active.get(midi));
  const v = makeVoice(midi, opts);
  active.set(midi, v);
  markBusy(v.T.sustain ? 60000 : Math.min(v.tau * 2500, 1800));
}

export function noteOff(midi) {
  const v = active.get(midi);
  if (!v) return;
  active.delete(midi);
  releaseVoice(v);
  if (v.T.sustain) quietUntil = performance.now() + 400;
}

export function allOff() {
  for (const m of [...active.keys()]) noteOff(m);
}

/** Fire-and-forget note of a given length in seconds, optionally scheduled `delay` seconds ahead. */
export function playNote(midi, durSec = 0.5, delay = 0, opts = {}) {
  const c = audioCtx();
  const when = c.currentTime + delay;
  const v = makeVoice(midi, { ...opts, when });
  releaseVoice(v, when + durSec);
  markBusy((delay + durSec) * 1000 + 700);
}

// Soft pitched "ding" built from decaying sines (marimba / bell / wood colours).
const MARIMBA = [[1, 1, 1], [4, 0.18, 0.25], [9.9, 0.05, 0.1]];
const BELL = [[1, 1, 1], [2.76, 0.35, 0.5], [5.4, 0.12, 0.25]];
const WOOD = [[1, 1, 1], [2.6, 0.25, 0.3]];

function ding(freq, { when = 0, dur = 0.5, vol = 0.1, partials = MARIMBA } = {}) {
  const c = audioCtx();
  const t = c.currentTime + 0.005 + when;
  for (const [mult, amp, decay] of partials) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.value = freq * mult;
    const d = dur * decay;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol * amp, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + d + 0.05);
  }
}

/** Metronome: a soft woodblock above the keyboard range (the mic filters it out). */
export function click(accent = false) {
  ding(accent ? 2093 : 1760, { dur: 0.08, vol: accent ? 0.07 : 0.045, partials: WOOD });
}

export function sfx(kind) {
  if (kind === 'good') {
    ding(1568, { dur: 0.7, vol: 0.05, partials: BELL });
    ding(2093, { when: 0.08, dur: 0.8, vol: 0.04, partials: BELL });
    markBusy(500);
  } else if (kind === 'bad') {
    ding(330, { dur: 0.22, vol: 0.07 });
    ding(262, { when: 0.12, dur: 0.3, vol: 0.07 });
    markBusy(500);
  } else if (kind === 'win') {
    [523, 659, 784, 1047].forEach((f, i) => ding(f, { when: i * 0.12, dur: 0.6, vol: 0.1 }));
    [1047, 1319, 1568, 2093].forEach((f, i) => ding(f, { when: 0.55 + i * 0.07, dur: 1.4, vol: 0.06, partials: BELL }));
    markBusy(2200);
  } else if (kind === 'pop') {
    ding(880, { dur: 0.12, vol: 0.08, partials: WOOD });
  }
}
