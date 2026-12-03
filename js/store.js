// Progress and settings, kept on the device in localStorage.
import { STICKERS } from './content.js';

const KEY = 'notka.v1';

const DEFAULTS = () => ({
  v: 3,
  profile: { name: '', avatar: '🐱' },
  settings: {
    names: 'solfege',      // solfege | letters | czech
    voice: true,
    colors: true,
    labels: true,
    anyOctave: true,
    fingers: true,
    midiSound: false,      // digital pianos make their own sound
    micSensitivity: 2,     // 1..3
    instrument: 'acoustic', // acoustic (mic) | screen | midi
    tuneCents: 0,          // measured tuning of the home piano
    dailyLimit: 0,         // minutes, 0 = no limit
    dailyGoal: 10,         // minutes
    lockLessons: false,    // false = every lesson open; true = lessons unlock one by one
  },
  lessons: {},             // id -> {stars}
  songs: {},               // id -> {stars}
  exercises: {},           // id -> {stars}
  stickers: [],
  days: {},                // 'YYYY-MM-DD' -> seconds
  limitOverride: null,     // date on which a parent extended the limit
});

export const today = (d = new Date()) => {
  const z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};

export class Store {
  constructor() {
    this.state = DEFAULTS();
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        const d = DEFAULTS();
        this.state = { ...d, ...saved, settings: { ...d.settings, ...saved.settings }, profile: { ...d.profile, ...saved.profile } };
        delete this.state.settings.unlockAll; // old setting (before v3) is ignored: lessons are open
      }
    } catch { /* private mode or broken data: start fresh */ }
  }

  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch { /* ignore */ }
  }

  get s() { return this.state.settings; }

  reset() {
    const { profile, settings } = this.state;
    this.state = { ...DEFAULTS(), profile, settings };
    this.save();
  }

  addSeconds(n) {
    const d = today();
    this.state.days[d] = (this.state.days[d] || 0) + n;
  }

  secondsToday() { return this.state.days[today()] || 0; }

  streak() {
    let n = 0;
    const d = new Date();
    if (!(this.state.days[today(d)] >= 60)) d.setDate(d.getDate() - 1); // today not done yet
    while (this.state.days[today(d)] >= 60) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  totalStars() {
    const sum = (o) => Object.values(o).reduce((a, v) => a + (v.stars || 0), 0);
    return sum(this.state.lessons) + sum(this.state.songs) + sum(this.state.exercises || {});
  }

  lesson(id) { return this.state.lessons[id] || { stars: 0 }; }
  song(id) { return this.state.songs[id] || { stars: 0 }; }
  exercise(id) { return (this.state.exercises || {})[id] || { stars: 0 }; }

  /** Records a result; returns the new sticker if this was a first completion. */
  complete(kind, id, stars) {
    const bucket = (this.state[kind] ||= {});
    const first = !bucket[id];
    bucket[id] = { stars: Math.max(stars, bucket[id]?.stars || 0) };
    let sticker = null;
    if (first) sticker = STICKERS.find((s) => !this.state.stickers.includes(s)) || null;
    if (sticker) this.state.stickers.push(sticker);
    this.save();
    return sticker;
  }

  limitReached() {
    const lim = this.s.dailyLimit;
    if (!lim || this.state.limitOverride === today()) return false;
    return this.secondsToday() >= lim * 60;
  }
}
