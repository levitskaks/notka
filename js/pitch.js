// YIN pitch detector (de Cheveigné & Kawahara, 2002), monophonic.

/**
 * @param {Float32Array} buf time-domain samples, length >= 2 * window
 * @returns {{freq:number, clarity:number, cm:Float32Array, tau:number, sampleRate:number}|null}
 *   clarity 0 (freq 0) when there is no clear note.
 */
export function detectPitch(buf, sampleRate, { minF = 70, maxF = 1400, threshold = 0.15 } = {}) {
  const W = Math.min(1024, buf.length >> 1);
  const tauMin = Math.max(2, Math.floor(sampleRate / maxF));
  const tauMax = Math.min(Math.floor(sampleRate / minF), buf.length - W - 1);
  if (tauMax <= tauMin) return null;

  const d = new Float32Array(tauMax + 2);
  for (let tau = 1; tau <= tauMax + 1; tau++) {
    let s = 0;
    for (let i = 0; i < W; i++) {
      const x = buf[i] - buf[i + tau];
      s += x * x;
    }
    d[tau] = s;
  }
  // Cumulative mean normalised difference.
  const cm = new Float32Array(tauMax + 2);
  cm[0] = 1;
  let run = 0;
  for (let tau = 1; tau <= tauMax + 1; tau++) {
    run += d[tau];
    cm[tau] = run > 0 ? (d[tau] * tau) / run : 1;
  }

  let tau = -1;
  for (let t = tauMin; t <= tauMax; t++) {
    if (cm[t] < threshold) {
      while (t + 1 <= tauMax && cm[t + 1] < cm[t]) t++;
      tau = t;
      break;
    }
  }
  // No clear note: still hand back the curve, so a caller can look for one expected note in it.
  if (tau < 0) return { freq: 0, clarity: 0, cm, tau: 0, sampleRate };

  const a = cm[tau - 1];
  const b = cm[tau];
  const c = cm[tau + 1];
  const denom = a - 2 * b + c;
  const better = denom !== 0 ? tau + (a - c) / (2 * denom) : tau;
  return { freq: sampleRate / better, clarity: 1 - b, cm, tau, sampleRate };
}

export const freqToMidi = (f) => 69 + 12 * Math.log2(f / 440);

export function rms(buf) {
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / buf.length);
}

/**
 * Two notes sounding together (a synth's release under the next note) share a longer
 * period, so YIN reads a low "ghost" note. Lists the clean shorter periods tau/k
 * (k = 2..4) as frequencies, cleanest first.
 */
export function subPeriods(pitch, maxDip = 0.3) {
  const { cm, tau, sampleRate } = pitch || {};
  const out = [];
  if (!cm) return out;
  for (let k = 2; k <= 4; k++) {
    const c = Math.round(tau / k);
    if (c < 3) break;
    let t = c;
    for (let j = c - 2; j <= c + 2; j++) if (cm[j] < cm[t]) t = j;
    if (cm[t] <= maxDip) out.push({ freq: sampleRate / t, dip: cm[t] });
  }
  return out.sort((x, y) => x.dip - y.dip);
}

/** How clean the period of `midi` is in a frame (0 = a perfect repeat, ~1 = none), or 1. */
export function periodDip(pitch, midi) {
  const { cm, sampleRate } = pitch || {};
  if (!cm) return 1;
  const c = sampleRate / (440 * 2 ** ((midi - 69) / 12));
  const lo = Math.floor(c * 0.985), hi = Math.ceil(c * 1.015);
  if (lo < 2 || hi >= cm.length) return 1;
  let best = 1;
  for (let t = lo; t <= hi; t++) {
    if (cm[t] < best && cm[t] <= cm[t - 1] && cm[t] <= cm[t + 1]) best = cm[t];
  }
  return best;
}

/** `low` sounds as if it were under `high` (an octave, octave + fifth, two octaves, ...). */
const subOf = (low, high) => [12, 19, 24, 28, 31, 36].includes(high - low);

/**
 * Turns a stream of analysis frames into note onsets.
 * Pure logic (no audio APIs) so it can be unit-tested.
 *
 * Synths and digital pianos differ from an acoustic piano: the previous note keeps
 * sounding (release, reverb) when the next one starts, and soft patches rise over
 * several frames. So an attack is a rise above the lowest level since the last note
 * (not only above the previous frame), and after an attack only frames heard after it
 * count, so the fading tail of the previous note is never reported again.
 */
export class OnsetTracker {
  constructor({ sensitivity = 2 } = {}) {
    this.setSensitivity(sensitivity);
    this.tune = 0;           // piano tuning offset in semitones (e.g. -0.3 = flat)
    this.lastPitch = null;   // {f, level} for the parents' mic check
    this.floor = null;       // level of the room between notes
    this.prev = 0;
    this.valley = 0;         // lowest level since the last onset
    this.rising = false;     // level still climbing after the last onset
    this.hist = [];
    this.last = null;        // last emitted midi while the sound continues
    this.attack = false;
    this.silent = 0;
    this.expRun = 0;         // frames in a row the expected note was heard under another one
  }

  // The gate follows the room: a note must be this many times louder than the quiet between
  // notes. A fixed level does not work: the iPad hears a synth's small speakers ~10x quieter
  // than an acoustic piano. minLevel only stops digital hiss from counting.
  setSensitivity(s) {
    const i = Math.max(0, Math.min(2, s - 1));
    this.minLevel = [0.004, 0.001, 0.0005][i];
    this.overFloor = [5, 3, 2.2][i];
  }

  /**
   * @param {number[]} [expect] notes the song waits for now. When the previous key still sounds,
   *   the strongest pitch is often the old note (or a low "ghost" of both), so the expected note
   *   is also looked for on its own: its exact period must repeat cleanly.
   * @returns {number|null} midi of a new onset
   */
  frame(level, pitch, ignore = false, expect = []) {
    // Room level: learnt only from frames without a clear note (a held or fading note is not
    // the room). Falls fast, rises over a couple of seconds.
    if (!pitch || pitch.clarity < 0.6) {
      if (this.floor === null) this.floor = level;
      else if (level < this.floor) this.floor += (level - this.floor) * 0.3;
      else if (level < this.floor * 3) this.floor += (level - this.floor) * 0.02; // louder bursts are sound, not room
    }
    if (this.floor === null) this.floor = 0;
    // A clear, steady pitch is a note even when it is only a little above the room
    // (room noise has no pitch), so a soft note from far away still counts.
    const clear = pitch && pitch.clarity > 0.9;
    const gate = Math.max(this.minLevel * (clear ? 0.5 : 1), this.floor * (clear ? 1.6 : this.overFloor));
    const prev = this.prev;
    this.prev = level;

    if (level < gate) {
      if (++this.silent > 3) { this.last = null; this.hist = []; }
      this.valley = Math.min(this.valley, level);
      this.rising = false;
      return null;
    }
    this.silent = 0;
    if (this.rising) {
      if (level >= prev) this.valley = level;
      else this.rising = false;
    } else {
      this.valley = Math.min(this.valley, level);
    }
    // A sharp jump is a key press; a slow climb (a soft synth patch) only counts for a new pitch,
    // because chorus and detuned voices make a held note swell and dip on its own.
    const sharp = level > prev * 1.35;
    const climb = level > this.valley * 2 && level > prev * 1.08;
    if ((sharp || climb) && level > gate * 1.3 && (!this.attack || (sharp && this.attack === 'slow'))) {
      this.attack = sharp ? 'sharp' : 'slow';
      this.hist = [];          // forget the previous note's tail
    }
    if (ignore || !pitch) { this.expRun = 0; return null; }

    const heard = this.expected(pitch, expect);
    if (heard !== null) {
      this.last = heard;
      this.attack = false;
      this.hist = [heard];
      this.valley = level;
      this.rising = true;
      return heard;
    }
    if (pitch.clarity < 0.75) return null;

    let f = freqToMidi(pitch.freq) - this.tune;
    if (this.last !== null && Math.round(f) < this.last - 4) {
      // Probably a ghost of two notes together. Right after a new attack the new note is the
      // one that is not the last; otherwise it is still the last note over a fading one.
      const subs = subPeriods(pitch).map((p) => freqToMidi(p.freq) - this.tune);
      const isLast = (x) => Math.abs(x - this.last) < 0.5;
      const pick = this.attack ? subs.find((x) => !isLast(x)) : subs.find(isLast);
      if (pick !== undefined) f = pick;
    }
    const m = Math.round(f);
    this.lastPitch = { f, raw: f + this.tune, clarity: pitch.clarity, level, t: Date.now() };
    if (Math.abs(f - m) > 0.4 || m < 40 || m > 90) return null;

    this.hist.push(m);
    if (this.hist.length > 3) this.hist.shift();
    const n = this.hist.length;
    const stable2 = n >= 2 && this.hist[n - 1] === this.hist[n - 2];
    const stable3 = n >= 3 && stable2 && this.hist[n - 3] === m;
    if (!stable2) return null;
    // A slow swell that settled on the same note was not a new key press.
    if (this.attack === 'slow' && m === this.last && stable3) this.attack = false;
    // Two notes sounding together (the old one fading) can read as a lower octave of one of them;
    // an octave jump has to hold one frame longer.
    const octaveOfLast = this.last !== null && m !== this.last && (m - this.last) % 12 === 0;
    if (octaveOfLast && !stable3) return null;

    const newNote = this.last === null || this.attack === 'sharp' || (this.attack === 'slow' && m !== this.last);
    // A different (non-octave) pitch held steady without a clear attack: soft legato.
    const legato = this.last !== null && m !== this.last && (m - this.last) % 12 !== 0 && stable3;
    if (newNote || legato) {
      this.expRun = 0;
      this.last = m;
      this.attack = false;
      this.valley = level;
      this.rising = true;
      return m;
    }
    return null;
  }

  /** An expected note sounding under (or with) the old one: needs a key press and 2 frames, or 3 without. */
  expected(pitch, expect) {
    if (!expect.length || this.last === null) { this.expRun = 0; return null; }
    const top = pitch.clarity >= 0.75 ? Math.round(freqToMidi(pitch.freq) - this.tune) : null;
    const found = expect.find((e) => e !== this.last && e !== top
      && !subOf(e, this.last) && !(top !== null && subOf(e, top))
      && periodDip(pitch, e + this.tune) < 0.3
      // a higher note that repeats as cleanly makes `e` only its shadow (octave, fifth below)
      && [12, 19, 24].every((k) => periodDip(pitch, e + k + this.tune) >= 0.3));
    if (found === undefined) { this.expRun = 0; return null; }
    this.expRun = this.expFor === found ? this.expRun + 1 : 1;
    this.expFor = found;
    if (this.expRun < (this.attack ? 2 : 3)) return null;
    this.expRun = 0;
    return found;
  }
}
