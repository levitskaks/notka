// Confetti, toasts and other small effects.

export function confetti(ms = 2600) {
  const c = document.createElement('canvas');
  c.className = 'confetti';
  document.body.append(c);
  const dpr = window.devicePixelRatio || 1;
  const W = (c.width = innerWidth * dpr);
  const H = (c.height = innerHeight * dpr);
  const g = c.getContext('2d');
  const colors = ['#ff4d6d', '#ff8c1a', '#ffc400', '#2fbf71', '#22b8e8', '#4d6bff', '#a259ff'];
  const parts = Array.from({ length: 140 }, () => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.3,
    y: H * 0.45,
    vx: (Math.random() - 0.5) * 22 * dpr,
    vy: (-Math.random() * 22 - 8) * dpr,
    r: (4 + Math.random() * 6) * dpr,
    a: Math.random() * 6,
    va: (Math.random() - 0.5) * 0.4,
    c: colors[(Math.random() * colors.length) | 0],
  }));
  const t0 = performance.now();
  const step = (now) => {
    const t = now - t0;
    g.clearRect(0, 0, W, H);
    g.globalAlpha = Math.max(0, 1 - t / ms);
    for (const p of parts) {
      p.vy += 0.6 * dpr;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.a += p.va;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.fillStyle = p.c;
      g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      g.restore();
    }
    if (t < ms) requestAnimationFrame(step);
    else c.remove();
  };
  requestAnimationFrame(step);
}

export function toast(text, ms = 2500) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = text;
  document.body.append(t);
  setTimeout(() => t.classList.add('out'), ms);
  setTimeout(() => t.remove(), ms + 400);
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
