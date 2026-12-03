// Song player: falling-notes or staff view; modes wait | rhythm | demo.
// Notes that start together form a chord. With the microphone (one note at a time)
// a chord counts as played when any of its notes is heard.
import * as audio from './audio.js';
import { matches, noteName, pcColor, staffStep, isBlack } from './music.js';

const LOOKAHEAD = 4;      // beats visible in the waterfall
const HIT_WINDOW = 0.3;   // seconds, rhythm mode
const EPS = 1e-6;
const LEFT_COLOR = '#ff8c1a';
const RIGHT_COLOR = '#7b5cff';

export class Player {
  /**
   * @param {object} o
   * @param {HTMLCanvasElement} o.canvas
   * @param {import('./keyboard.js').Keyboard} o.keyboard
   * @param {{midi:number,start:number,dur:number,finger?:number,hand?:'L'|'R'}[]} o.notes
   * @param {boolean} [o.exact] require the written octave (except from the microphone)
   * @param {boolean} [o.anyNote] any key counts (rhythm drills)
   */
  constructor({ canvas, keyboard, notes, bpm = 90, beats = 4, mode = 'wait', view = 'fall', exact = false, anyNote = false, settings, onDone, onHit }) {
    Object.assign(this, { canvas, keyboard, bpm, beats, mode, view, exact, anyNote, settings, onDone, onHit });
    this.notes = notes.map((n) => ({ hand: 'R', ...n, state: null })).sort((a, b) => a.start - b.start || a.midi - b.midi);
    this.end = Math.max(...this.notes.map((n) => n.start + n.dur));
    const hasL = this.notes.some((n) => n.hand === 'L');
    const hasR = this.notes.some((n) => n.hand !== 'L');
    this.clef = hasL && hasR ? 'grand' : hasL ? 'bass' : 'treble';
    this.tempo = 1;
    this.g = canvas.getContext('2d');
    this.reset();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.resize();
    this.draw();
  }

  get bps() { return (this.bpm * this.tempo) / 60; }

  reset() {
    this.stopLoop();
    this.notes.forEach((n) => { n.state = null; });
    this.idx = 0;
    this.wrong = 0;
    this.hits = 0;
    this.time = this.mode === 'wait' ? -2 : -this.beats;
    this.running = false;
    this.finished = false;
    this.hintFor = -1;
    this.keyboard.hint([]);
    this.draw?.();
  }

  setMode(mode) { this.mode = mode; this.reset(); }
  setView(view) { this.view = view; this.draw(); }

  start() {
    if (this.running) return;
    if (this.finished) this.reset();
    this.running = true;
    Player.active = this;
    this.last = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.update(dt);
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stopLoop() { this.running = false; cancelAnimationFrame(this.raf); }

  destroy() { this.stopLoop(); this.ro.disconnect(); this.keyboard.hint([]); if (Player.active === this) Player.active = null; }

  /** Notes the child should play now (for the microphone): the waiting chord, or notes due in the window. */
  expected() {
    if (!this.running || this.mode === 'demo' || this.anyNote) return [];
    if (this.mode === 'wait') return this.pending().map((n) => n.midi);
    const win = HIT_WINDOW * this.bps;
    return this.notes.filter((n) => !n.state && Math.abs(n.start - this.time) <= win).map((n) => n.midi);
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const r = this.canvas.getBoundingClientRect();
    this.W = r.width;
    this.H = r.height;
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.kbdDx = this.keyboard.el.getBoundingClientRect().left - r.left;
    if (!this.running) this.draw();
  }

  /** Notes of the chord at `idx` that still have to be played. */
  pending() {
    const first = this.notes[this.idx];
    if (!first) return [];
    return this.notes.filter((n) => !n.state && Math.abs(n.start - first.start) < EPS);
  }

  advance() {
    while (this.notes[this.idx]?.state) this.idx++;
  }

  showHint() {
    const n = this.notes[this.idx];
    if (!n || n.start - this.time > 1) {
      if (this.hintFor !== -1) { this.keyboard.hint([]); this.hintFor = -1; }
      return;
    }
    const chord = this.pending();
    const key = `${this.idx}:${chord.length}`;
    if (this.hintFor === key) return;
    this.hintFor = key;
    const fingers = {};
    if (this.settings.fingers) chord.forEach((c) => { if (c.finger) fingers[c.midi] = { f: c.finger, hand: c.hand }; });
    this.keyboard.hint(chord.map((c) => ({ midi: c.midi })), fingers);
  }

  update(dt) {
    const prev = this.time;
    if (this.mode === 'wait') {
      const n = this.notes[this.idx];
      let t = this.time + dt * this.bps;
      if (n && t >= n.start) t = n.start;
      this.time = t;
    } else {
      this.time += dt * this.bps;
      // Metronome: count-in, then every beat in rhythm mode.
      for (let b = Math.floor(prev) + 1; b <= Math.floor(this.time); b++) {
        if (b < 0 || (this.mode === 'rhythm' && b < this.end)) audio.click(((b % this.beats) + this.beats) % this.beats === 0);
      }
      if (this.mode === 'demo') {
        let n;
        while ((n = this.notes[this.idx]) && this.time >= n.start) {
          const sec = n.dur / this.bps;
          audio.playNote(n.midi, sec * 0.92);
          this.keyboard.demo(n.midi, sec * 900);
          n.state = 'hit';
          this.idx++;
        }
      } else {
        const win = HIT_WINDOW * this.bps;
        let n;
        while ((n = this.notes[this.idx]) && this.time - n.start > win) {
          if (!n.state) n.state = 'miss';
          this.idx++;
        }
        this.advance();
      }
    }
    if (this.mode !== 'demo') this.showHint();
    if (this.idx >= this.notes.length && this.time >= this.end + 0.3) this.finish();
  }

  /** Does `midi` from `source` count as note `n`? */
  fits(midi, n, source) {
    if (this.anyNote) return true; // rhythm drills: any key, only the timing counts
    if (source === 'mic') return matches(midi, n, this.settings.anyOctave || this.exact);
    return matches(midi, n, this.exact ? false : this.settings.anyOctave);
  }

  /**
   * The microphone also hears notes that are still ringing (a held bass while the melody moves on,
   * or the chord just played). Such a note is not a mistake: it was already played correctly.
   */
  stillSounding(midi) {
    return this.notes.some((n) => n.state === 'hit' && n.start <= this.time + EPS
      && this.time < n.start + n.dur + 0.5 && matches(midi, n, true));
  }

  /** A note that fits nothing: a mistake, unless the mic only heard something still ringing. */
  miss(midi, source) {
    if (source === 'mic' && this.stillSounding(midi)) return false;
    this.wrong++;
    this.keyboard.flash(midi, 'bad');
    this.onHit?.(false);
    return false;
  }

  hit(list, midi) {
    list.forEach((n) => { n.state = 'hit'; this.hits++; });
    this.keyboard.flash(midi, 'good');
    this.onHit?.(true);
  }

  input(midi, source = 'screen') {
    if (!this.running || this.mode === 'demo') return false;
    if (this.mode === 'wait') {
      const chord = this.pending();
      if (!chord.length) return false;
      const n = chord.find((c) => this.fits(midi, c, source));
      if (n) {
        this.hit(source === 'mic' ? chord : [n], midi);
        if (this.time < n.start) this.time = n.start;
        this.advance();
        this.hintFor = null; // force a hint refresh: the next chord, or no glow during a gap
        return true;
      }
      return this.miss(midi, source);
    }
    // rhythm: the first un-judged matching note inside the window
    const win = HIT_WINDOW * this.bps;
    for (let j = this.idx; j < this.notes.length; j++) {
      const n = this.notes[j];
      if (n.start - this.time > win) break;
      if (!n.state && Math.abs(n.start - this.time) <= win && this.fits(midi, n, source)) {
        for (let k = this.idx; k < j; k++) {
          if (!this.notes[k].state && this.notes[k].start < n.start - EPS) this.notes[k].state = 'miss';
        }
        const chord = source === 'mic'
          ? this.notes.filter((c) => !c.state && Math.abs(c.start - n.start) < EPS)
          : [n];
        this.hit(chord, midi);
        this.advance();
        return true;
      }
    }
    return this.miss(midi, source);
  }

  result() {
    const total = this.notes.length;
    const acc = this.mode === 'wait'
      ? total / (total + this.wrong)
      : Math.max(0, this.hits - this.wrong * 0.25) / total;
    const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1;
    return { acc, stars, hits: this.hits, wrong: this.wrong, total };
  }

  finish() {
    this.stopLoop();
    this.finished = true;
    this.keyboard.hint([]);
    this.draw();
    this.onDone?.(this.mode === 'demo' ? null : this.result());
  }

  // ---------- drawing ----------

  draw() {
    if (!this.W) return;
    const g = this.g;
    g.clearRect(0, 0, this.W, this.H);
    if (this.view === 'staff') this.drawStaff(g);
    else this.drawFall(g);
    if (this.time < 0 && this.mode !== 'wait' && this.running) {
      g.fillStyle = 'rgba(123,92,255,0.85)';
      g.font = `800 ${Math.min(this.H * 0.5, 140)}px ui-rounded, system-ui, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(String(Math.ceil(-this.time)), this.W / 2, this.H / 2);
    }
  }

  drawFall(g) {
    const { W, H } = this;
    const ppb = H / LOOKAHEAD;
    for (const [m] of this.keyboard.keys) {
      if (!isBlack(m)) continue;
      const b = this.keyboard.keyBox(m);
      g.fillStyle = 'rgba(40,30,90,0.05)';
      g.fillRect(b.x + this.kbdDx, 0, b.w, H);
    }
    g.strokeStyle = 'rgba(123,92,255,0.15)';
    g.lineWidth = 1;
    const firstBar = Math.ceil(this.time / this.beats) * this.beats;
    for (let b = firstBar; b < this.time + LOOKAHEAD; b += this.beats) {
      const y = H - (b - this.time) * ppb;
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }

    const style = this.settings.names;
    const cur = this.notes[this.idx];
    for (const n of this.notes) {
      if (n.start - this.time > LOOKAHEAD) break;
      if (n.start + n.dur - this.time < -1) continue;
      const box = this.keyboard.keyBox(n.midi);
      if (!box) continue;
      const x = box.x + this.kbdDx + 2;
      const w = box.w - 4;
      const yb = H - (n.start - this.time) * ppb;
      const h = Math.max(14, n.dur * ppb - 4);
      const y = yb - h;
      const current = cur && !n.state && Math.abs(n.start - cur.start) < EPS && this.mode !== 'demo';
      g.globalAlpha = n.state === 'miss' ? 0.3 : n.state === 'hit' ? 0.45 : 1;
      g.fillStyle = n.state === 'hit' ? '#2fbf71' : this.settings.colors ? pcColor(n.midi) : '#7b5cff';
      roundRect(g, x, y, w, h, Math.min(12, w / 3));
      g.fill();
      if (current) {
        const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 150);
        g.lineWidth = 3 + pulse * 2;
        g.strokeStyle = '#fff';
        g.stroke();
      }
      g.globalAlpha = 1;
      if (h > 22 && w > 18) {
        g.fillStyle = '#fff';
        g.font = `800 ${Math.min(16, w * 0.38)}px ui-rounded, system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'bottom';
        g.fillText(noteName(n.midi, style), x + w / 2, yb - 6);
        if (n.finger && this.settings.fingers && h > 44) {
          const r = Math.min(11, w * 0.3);
          g.fillStyle = n.hand === 'L' ? LEFT_COLOR : RIGHT_COLOR;
          g.beginPath(); g.arc(x + w / 2, y + 6 + r, r, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#fff';
          g.textBaseline = 'middle';
          g.font = `900 ${r * 1.3}px ui-rounded, system-ui, sans-serif`;
          g.fillText(String(n.finger), x + w / 2, y + 6 + r + 1);
        }
      }
    }
    g.fillStyle = 'rgba(123,92,255,0.35)';
    g.fillRect(0, H - 3, W, 3);
  }

  drawStaff(g) {
    const { W, H } = this;
    const grand = this.clef === 'grand';
    const gap = Math.max(8, Math.min(H / (grand ? 17 : 9), 22));
    const staffs = grand
      ? { R: { clef: 'treble', top: H / 2 - 7 * gap }, L: { clef: 'bass', top: H / 2 + 3 * gap } }
      : { R: { clef: this.clef, top: H / 2 - 2.6 * gap }, L: { clef: this.clef, top: H / 2 - 2.6 * gap } };
    const list = grand ? [staffs.R, staffs.L] : [staffs.R];
    const yOf = (st, step) => st.top + 4 * gap - (step * gap) / 2;

    g.strokeStyle = '#4b3f72';
    g.lineWidth = 1.5;
    for (const st of list) {
      for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(8, st.top + i * gap); g.lineTo(W - 8, st.top + i * gap); g.stroke(); }
      drawClef(g, st.clef, 10, st.top, gap, '#4b3f72');
    }
    if (grand) { g.beginPath(); g.moveTo(8, staffs.R.top); g.lineTo(8, staffs.L.top + 4 * gap); g.stroke(); }

    const cx = Math.max(gap * 6, W * 0.28);
    const ppb = Math.max(64, gap * 3.4);
    g.fillStyle = 'rgba(123,92,255,0.12)';
    const bandTop = list[0].top - gap * 3;
    g.fillRect(cx - gap * 1.4, bandTop, gap * 2.8, list[list.length - 1].top + gap * 7 - bandTop);

    const style = this.settings.names;
    const cur = this.notes[this.idx];
    for (const n of this.notes) {
      const x = cx + (n.start - this.time) * ppb;
      if (x > W + gap * 2) break;
      if (x < gap * 4) continue;
      const st = n.hand === 'L' ? staffs.L : staffs.R;
      const step = staffStep(n.midi, st.clef);
      const y = yOf(st, step);
      g.strokeStyle = '#4b3f72';
      g.lineWidth = 1.5;
      for (let s = -2; s >= step; s -= 2) { g.beginPath(); g.moveTo(x - gap, yOf(st, s)); g.lineTo(x + gap, yOf(st, s)); g.stroke(); }
      for (let s = 10; s <= step; s += 2) { g.beginPath(); g.moveTo(x - gap, yOf(st, s)); g.lineTo(x + gap, yOf(st, s)); g.stroke(); }

      const current = cur && !n.state && Math.abs(n.start - cur.start) < EPS && this.mode !== 'demo';
      const col = n.state === 'hit' ? '#2fbf71' : n.state === 'miss' ? '#b9b3cc' : this.settings.colors ? pcColor(n.midi) : '#2b2346';
      if (current) {
        g.fillStyle = 'rgba(255,196,0,0.35)';
        g.beginPath(); g.arc(x, y, gap * 1.3, 0, Math.PI * 2); g.fill();
      }
      if (n.dur < 4) {
        const up = step < 4;
        g.strokeStyle = col;
        g.lineWidth = 2;
        const sx = up ? x + gap * 0.58 : x - gap * 0.58;
        const ey = up ? y - gap * 3.4 : y + gap * 3.4;
        g.beginPath(); g.moveTo(sx, y); g.lineTo(sx, ey); g.stroke();
        if (n.dur <= 0.5) {
          g.beginPath(); g.moveTo(sx, ey); g.quadraticCurveTo(sx + gap, ey + (up ? gap : -gap), sx + gap * 0.7, ey + (up ? gap * 2 : -gap * 2)); g.stroke();
        }
      }
      g.save();
      g.translate(x, y);
      g.rotate(-0.35);
      g.beginPath();
      g.ellipse(0, 0, gap * 0.62, gap * 0.45, 0, 0, Math.PI * 2);
      if (n.dur >= 2) { g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = col; g.stroke(); }
      else { g.fillStyle = col; g.fill(); }
      g.restore();
      if ([0.75, 1.5, 3].includes(n.dur)) {
        g.fillStyle = col;
        g.beginPath(); g.arc(x + gap * 0.95, y - (step % 2 === 0 ? gap * 0.25 : 0), gap * 0.14, 0, Math.PI * 2); g.fill();
      }
      if (isBlack(n.midi)) {
        g.fillStyle = col;
        g.font = `700 ${gap * 1.3}px system-ui, sans-serif`;
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        g.fillText('♯', x - gap * 0.8, y);
      }
      if (this.settings.labels) {
        g.fillStyle = col;
        g.font = `800 ${gap * 0.85}px ui-rounded, system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        const below = grand && n.hand !== 'L' ? Math.max(yOf(st, -3.2), y + gap * 1.1) : Math.max(yOf(st, -6), y + gap * 1.2);
        g.fillText(noteName(n.midi, style), x, below);
      }
    }
  }
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** Treble clef from the music font; bass clef drawn by hand (fonts render it inconsistently). */
function drawClef(g, clef, x, top, gap, color) {
  if (clef === 'bass') {
    const yF = top + gap; // F3 line, between the two dots
    g.save();
    g.fillStyle = color;
    g.strokeStyle = color;
    g.lineWidth = gap * 0.3;
    g.lineCap = 'round';
    g.beginPath(); g.arc(x + gap * 0.4, yF, gap * 0.38, 0, Math.PI * 2); g.fill();
    g.beginPath();
    g.moveTo(x + gap * 0.1, yF - gap * 0.1);
    g.bezierCurveTo(x + gap * 0.2, yF - gap * 1.5, x + gap * 2.4, yF - gap * 1.5, x + gap * 2.3, yF + gap * 0.3);
    g.bezierCurveTo(x + gap * 2.2, yF + gap * 1.7, x + gap * 1.0, yF + gap * 2.6, x, yF + gap * 3.0);
    g.stroke();
    for (const dy of [-0.5, 0.5]) { g.beginPath(); g.arc(x + gap * 3, yF + dy * gap, gap * 0.18, 0, Math.PI * 2); g.fill(); }
    g.restore();
    return;
  }
  g.fillStyle = color;
  g.font = `${gap * 6.2}px "Noto Music", "Apple Symbols", serif`;
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.fillText('𝄞', x, top + 4 * gap + gap * 1.2);
}

function bassClefSvg(x, top, gap, color) {
  const yF = top + gap;
  const p = (dx, dy) => `${x + dx * gap} ${yF + dy * gap}`;
  return `<circle cx="${x + gap * 0.4}" cy="${yF}" r="${gap * 0.38}" fill="${color}"/>`
    + `<path d="M${p(0.1, -0.1)} C${p(0.2, -1.5)} ${p(2.4, -1.5)} ${p(2.3, 0.3)} C${p(2.2, 1.7)} ${p(1.0, 2.6)} ${p(0, 3.0)}" fill="none" stroke="${color}" stroke-width="${gap * 0.3}" stroke-linecap="round"/>`
    + `<circle cx="${x + gap * 3}" cy="${yF - gap * 0.5}" r="${gap * 0.18}" fill="${color}"/>`
    + `<circle cx="${x + gap * 3}" cy="${yF + gap * 0.5}" r="${gap * 0.18}" fill="${color}"/>`;
}

/** Static staff with one or more notes, as SVG (used in lessons). */
export function staffSvg(midis, { colors = true, labels = true, nameStyle = 'solfege', size = 1, clef = 'treble' } = {}) {
  const gap = 18 * size;
  const top = gap * 3;
  const W = gap * (6 + midis.length * 4);
  const H = gap * 12;
  const yOf = (s) => top + 4 * gap - (s * gap) / 2;
  let out = `<svg class="staff" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">`;
  for (let i = 0; i < 5; i++) out += `<line x1="4" x2="${W - 4}" y1="${top + i * gap}" y2="${top + i * gap}" stroke="#4b3f72" stroke-width="1.6"/>`;
  out += clef === 'bass'
    ? bassClefSvg(8, top, gap, '#4b3f72')
    : `<text x="6" y="${top + 4 * gap + gap * 1.2}" font-size="${gap * 6.2}" fill="#4b3f72" font-family="Noto Music, Apple Symbols, serif">𝄞</text>`;
  midis.forEach((m, i) => {
    const x = gap * 7 + i * gap * 4;
    const s = staffStep(m, clef);
    const y = yOf(s);
    const col = colors ? pcColor(m) : '#2b2346';
    for (let l = -2; l >= s; l -= 2) out += `<line x1="${x - gap}" x2="${x + gap}" y1="${yOf(l)}" y2="${yOf(l)}" stroke="#4b3f72" stroke-width="1.6"/>`;
    for (let l = 10; l <= s; l += 2) out += `<line x1="${x - gap}" x2="${x + gap}" y1="${yOf(l)}" y2="${yOf(l)}" stroke="#4b3f72" stroke-width="1.6"/>`;
    if (isBlack(m)) out += `<text x="${x - gap * 1.6}" y="${y + gap * 0.45}" font-size="${gap * 1.3}" fill="${col}">♯</text>`;
    out += `<ellipse cx="${x}" cy="${y}" rx="${gap * 0.64}" ry="${gap * 0.46}" transform="rotate(-20 ${x} ${y})" fill="${col}"/>`;
    if (labels) out += `<text x="${x}" y="${H - gap * 0.6}" text-anchor="middle" font-size="${gap * 0.95}" font-weight="800" fill="${col}">${noteName(m, nameStyle)}</text>`;
  });
  return `${out}</svg>`;
}
