// One hub for every way to play a note: screen, computer keys, MIDI, microphone.
import { audioCtx, speakersBusy } from './audio.js';
import { detectPitch, rms, OnsetTracker } from './pitch.js';

// Physical key codes, so it works with any layout (Russian, Czech, English).
const KEYMAP = {
  KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7,
  KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11, KeyK: 12, KeyO: 13, KeyL: 14,
  KeyP: 15, Semicolon: 16, Quote: 17,
};

export class InputHub {
  constructor() {
    this.listeners = new Set();
    this.statusListeners = new Set();
    this.octave = 4; // computer keyboard base octave (C4)
    this.keysDown = new Map();
    this.midi = { status: 'off', names: [] };
    this.mic = { on: false, level: 0, error: null };
    this.tracker = new OnsetTracker();
    this.expect = () => []; // notes the current song waits for (set by main.js)
    this.wantMic = false; // the child/parent switched the mic on and has not switched it off
    // iOS stops the mic and the audio engine when the app leaves the screen; bring them back.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.wantMic) this.reviveMic();
    });
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  onStatus(fn) { this.statusListeners.add(fn); return () => this.statusListeners.delete(fn); }
  emit(ev) { for (const fn of this.listeners) fn(ev); }
  status() { for (const fn of this.statusListeners) fn(); }

  down(midi, source, vel = 0.8) { this.emit({ type: 'down', midi, source, vel }); }
  up(midi, source) { this.emit({ type: 'up', midi, source }); }

  initKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest && e.target.closest('input, select, textarea')) return;
      if (e.code === 'KeyX') { this.octave = Math.min(6, this.octave + 1); return; }
      if (e.code === 'KeyZ') { this.octave = Math.max(2, this.octave - 1); return; }
      const off = KEYMAP[e.code];
      if (off === undefined) return;
      e.preventDefault();
      const midi = (this.octave + 1) * 12 + off;
      this.keysDown.set(e.code, midi);
      this.down(midi, 'keys');
    });
    window.addEventListener('keyup', (e) => {
      const midi = this.keysDown.get(e.code);
      if (midi === undefined) return;
      this.keysDown.delete(e.code);
      this.up(midi, 'keys');
    });
  }

  async initMidi() {
    if (!navigator.requestMIDIAccess) { this.midi.status = 'unsupported'; this.status(); return; }
    try {
      const access = await navigator.requestMIDIAccess();
      const bind = () => {
        this.midi.names = [];
        access.inputs.forEach((inp) => {
          inp.onmidimessage = (e) => this.onMidiMessage(e.data);
          this.midi.names.push(inp.name);
        });
        this.midi.status = this.midi.names.length ? 'connected' : 'waiting';
        this.status();
      };
      bind();
      access.onstatechange = bind;
    } catch {
      this.midi.status = 'denied';
      this.status();
    }
  }

  onMidiMessage([st, d1, d2]) {
    const cmd = st & 0xf0;
    if (cmd === 0x90 && d2 > 0) this.down(d1, 'midi', d2 / 127);
    else if (cmd === 0x80 || (cmd === 0x90 && d2 === 0)) this.up(d1, 'midi');
  }

  setMicSensitivity(s) { this.tracker.setSensitivity(s); }
  setTuning(cents) { this.tracker.tune = (cents || 0) / 100; }

  /** Is the mic stream still delivering sound? (iOS ends it silently in the background.) */
  micAlive() {
    const t = this.stream?.getAudioTracks()[0];
    return !!t && t.readyState === 'live';
  }

  async startMic() {
    if (this.mic.on && this.micAlive()) return true;
    if (this.mic.on) this.releaseMic();
    try {
      const ctx = audioCtx();
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      this.src = ctx.createMediaStreamSource(this.stream);
      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 2048;
      this.src.connect(this.analyser);
      this.buf = new Float32Array(this.analyser.fftSize);
      this.deadFrames = 0;
      this.stream.getAudioTracks()[0]?.addEventListener('ended', () => {
        if (this.wantMic && document.visibilityState === 'visible') this.reviveMic();
      });
      this.timer = setInterval(() => this.micTick(), 30);
      this.mic.on = true;
      this.mic.error = null;
      this.wantMic = true;
    } catch (err) {
      this.mic.error = window.isSecureContext ? 'denied' : 'insecure';
      this.mic.on = false;
    }
    this.status();
    return this.mic.on;
  }

  /** Drops the current stream but keeps the wish to listen. */
  releaseMic() {
    clearInterval(this.timer);
    this.src?.disconnect();
    this.src = null;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.mic.on = false;
    this.mic.level = 0;
  }

  stopMic() {
    this.wantMic = false;
    this.releaseMic();
    this.status();
  }

  /** Restarts a mic that iOS stopped or froze. */
  async reviveMic() {
    if (this.reviving) return;
    this.reviving = true;
    try {
      audioCtx();
      if (!this.micAlive()) await this.startMic();
    } finally {
      this.reviving = false;
    }
  }

  micTick() {
    const ctx = this.analyser.context;
    if (ctx.state !== 'running') { audioCtx(); this.mic.level = 0; return; }
    this.analyser.getFloatTimeDomainData(this.buf);
    const level = rms(this.buf);
    // A real microphone always has a little noise; exact digital silence for ~1.5 s means a dead stream.
    if (level === 0) {
      const now = performance.now();
      if (++this.deadFrames > 50 && document.visibilityState === 'visible' && now - (this.lastRevive || 0) > 10000) {
        this.deadFrames = 0;
        this.lastRevive = now;
        this.releaseMic();
        this.reviveMic();
      }
      return;
    }
    this.deadFrames = 0;
    this.mic.level = level;
    const busy = speakersBusy() || !!window.speechSynthesis?.speaking;
    // Pitch on every frame, even below the gate: a fading note must not be mistaken for room noise.
    const pitch = !busy && level > this.tracker.minLevel * 0.3 ? detectPitch(this.buf, this.analyser.context.sampleRate) : null;
    const midi = this.tracker.frame(level, pitch, busy, this.expect());
    if (midi !== null) {
      this.down(midi, 'mic');
      setTimeout(() => this.up(midi, 'mic'), 250);
    }
  }
}
