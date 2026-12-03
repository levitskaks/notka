// On-screen piano keyboard: multi-touch, glissando, hints, finger numbers.
import { isBlack, noteName, pc } from './music.js';

export class Keyboard {
  constructor(parent, { low = 60, high = 76, nameStyle = 'solfege', labels = true, colors = true, onDown, onUp } = {}) {
    this.opts = { nameStyle, labels, colors, onDown, onUp };
    this.el = document.createElement('div');
    this.el.className = 'kbd';
    parent.append(this.el);
    this.keys = new Map();
    this.pointers = new Map();
    this.hinted = [];
    this.bind();
    this.setRange(low, high);
  }

  setRange(low, high) {
    while (isBlack(low)) low--;
    while (isBlack(high)) high++;
    if (low === this.low && high === this.high) return;
    this.low = low;
    this.high = high;
    this.render();
  }

  has(midi) { return midi >= this.low && midi <= this.high; }

  render() {
    this.el.innerHTML = '';
    this.keys.clear();
    this.el.classList.toggle('nocolor', !this.opts.colors);
    let whites = 0;
    for (let m = this.low; m <= this.high; m++) if (!isBlack(m)) whites++;
    const ww = 100 / whites;
    let wi = 0;
    for (let m = this.low; m <= this.high; m++) {
      const k = document.createElement('div');
      k.dataset.midi = m;
      k.style.setProperty('--c', `var(--pc${pc(m)})`);
      if (!isBlack(m)) {
        k.className = 'key white';
        k.style.left = `${wi * ww}%`;
        k.style.width = `${ww}%`;
        wi++;
      } else {
        const bw = ww * 0.62;
        k.className = 'key black';
        k.style.left = `${wi * ww - bw / 2}%`;
        k.style.width = `${bw}%`;
      }
      k.innerHTML = `<span class="fg"></span><span class="lbl">${this.opts.labels ? noteName(m, this.opts.nameStyle) : ''}</span>`;
      this.el.append(k);
      this.keys.set(m, k);
    }
  }

  bind() {
    const keyAt = (x, y) => {
      const t = document.elementFromPoint(x, y);
      const k = t && t.closest && t.closest('.key');
      return k && this.el.contains(k) ? Number(k.dataset.midi) : null;
    };
    this.el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const m = keyAt(e.clientX, e.clientY);
      if (m === null) return;
      try { this.el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      this.pointers.set(e.pointerId, m);
      this.opts.onDown?.(m);
    });
    this.el.addEventListener('pointermove', (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      const cur = this.pointers.get(e.pointerId);
      const m = keyAt(e.clientX, e.clientY);
      if (m === cur) return;
      if (cur !== null) this.opts.onUp?.(cur);
      if (m !== null) this.opts.onDown?.(m);
      this.pointers.set(e.pointerId, m);
    });
    const end = (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      const m = this.pointers.get(e.pointerId);
      this.pointers.delete(e.pointerId);
      if (m !== null) this.opts.onUp?.(m);
    };
    this.el.addEventListener('pointerup', end);
    this.el.addEventListener('pointercancel', end);
    this.el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  press(m) { this.keys.get(m)?.classList.add('down'); }
  release(m) { this.keys.get(m)?.classList.remove('down'); }

  flash(m, kind) {
    const k = this.keys.get(m);
    if (!k) return;
    k.classList.remove('good', 'bad');
    void k.offsetWidth; // restart the animation
    k.classList.add(kind);
    clearTimeout(k._ft);
    k._ft = setTimeout(() => k.classList.remove(kind), 500);
  }

  /** Light a key for `ms` as if pressed (used by demos). */
  demo(m, ms = 400) {
    const k = this.keys.get(m);
    if (!k) return;
    k.classList.add('down', 'demo');
    clearTimeout(k._dt);
    k._dt = setTimeout(() => k.classList.remove('down', 'demo'), ms);
  }

  /** Glow keys. targets: [{midi} | {pc}], fingers: optional map midi -> number or {f, hand}. */
  hint(targets = [], fingers = {}) {
    for (const k of this.hinted) { k.classList.remove('hint'); k.querySelector('.fg').textContent = ''; k.querySelector('.fg').classList.remove('left'); }
    this.hinted = [];
    for (const t of targets) {
      for (const [m, k] of this.keys) {
        const ok = t.midi != null ? m === t.midi : pc(m) === t.pc;
        if (!ok) continue;
        k.classList.add('hint');
        const v = fingers[m];
        if (v) {
          // a number, or {f, hand}; without a hand, keys below middle C belong to the left hand
          const fg = k.querySelector('.fg');
          fg.textContent = v.f ?? v;
          fg.classList.toggle('left', (v.hand ?? (m < 60 ? 'L' : 'R')) === 'L');
        }
        this.hinted.push(k);
      }
    }
  }

  /** {x, w} of a key relative to the keyboard element, in CSS px. */
  keyBox(m) {
    const k = this.keys.get(m);
    return k ? { x: k.offsetLeft, w: k.offsetWidth, black: isBlack(m) } : null;
  }
}
