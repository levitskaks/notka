// The owl's voice: phrases pre-recorded by tools/voice.mjs (macOS "Milena (Enhanced)").
// Browser speech is only a fallback for text that has no recording.
import { audioCtx, markBusy } from './audio.js';
import { clean } from './text.js';

let enabled = true;
let manifest = {};
let gen = 0;
let current = null;
const buffers = new Map();

fetch('audio/manifest.json').then((r) => (r.ok ? r.json() : {})).then((m) => { manifest = m; }).catch(() => {});

export const setVoiceEnabled = (on) => { enabled = on; if (!on) stopSpeak(); };

function buffer(file) {
  if (!buffers.has(file)) {
    const c = audioCtx();
    buffers.set(file, fetch(`audio/${file}`)
      .then((r) => r.arrayBuffer())
      .then((b) => new Promise((res, rej) => c.decodeAudioData(b, res, rej))));
  }
  return buffers.get(file);
}

/** Speaks text; resolves when finished or interrupted. */
export function speak(text) {
  stopSpeak();
  const t = clean(text);
  if (!enabled || !t) return Promise.resolve();
  const g = gen;
  const file = manifest[t];
  return (file ? playFile(file, g) : tts(t, g)).catch(() => {});
}

async function playFile(file, g) {
  const c = audioCtx();
  const buf = await buffer(file);
  if (g !== gen) return;
  await new Promise((resolve) => {
    const src = c.createBufferSource();
    src.buffer = buf;
    src.connect(c.destination);
    src.onended = resolve;
    markBusy(buf.duration * 1000 + 250); // the microphone must not hear the owl
    current = { stop() { try { src.stop(); } catch { /* ended */ } resolve(); } };
    src.start();
  });
}

let ruVoice = null;
if ('speechSynthesis' in window) {
  const pickVoice = () => {
    const vs = speechSynthesis.getVoices();
    ruVoice = vs.find((v) => v.lang === 'ru-RU' && /Milena|Google/i.test(v.name)) || vs.find((v) => v.lang?.toLowerCase().startsWith('ru')) || null;
  };
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}

function tts(text, g) {
  if (!('speechSynthesis' in window)) return Promise.resolve();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ru-RU';
    if (ruVoice) u.voice = ruVoice;
    u.rate = 0.95;
    const fallback = setTimeout(resolve, 1500 + text.length * 90);
    u.onend = u.onerror = () => { clearTimeout(fallback); resolve(); };
    current = { stop() { speechSynthesis.cancel(); resolve(); } };
    if (g === gen) speechSynthesis.speak(u); else resolve();
  });
}

export function stopSpeak() {
  gen++;
  const c = current;
  current = null;
  c?.stop();
}
