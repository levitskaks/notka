// Notka: screens, lesson runner and wiring.
import * as audio from './audio.js';
import { InputHub } from './input.js';
import { Store, today } from './store.js';
import { Keyboard } from './keyboard.js';
import { Player, staffSvg } from './player.js';
import { L_POS, PC_COLORS, R_POS, buildNotes, fillNames, fingersFromPosition, positionMap, matches, midiOf, noteName, parseNote, parseSeq, pc, pcColor, spokenName, withFingers } from './music.js';
import { AVATARS, EXERCISES, LESSONS, SONGS, STICKERS } from './content.js';
import { confetti, sleep, toast } from './fx.js';
import { setVoiceEnabled, speak, stopSpeak } from './voice.js';
import { P } from './phrases.js';

const app = document.getElementById('app');
const store = new Store();
const input = new InputHub();
const S = () => store.s;
let cur = null;
let timbre = 'piano';
let lastActivity = 0;
let greeted = false;
let micRefused = false;

PC_COLORS.forEach((c, i) => document.documentElement.style.setProperty(`--pc${i}`, c));
setVoiceEnabled(S().voice);
input.setMicSensitivity(S().micSensitivity);
input.setTuning(S().tuneCents);

// Parent shortcut for checking content: open the app with ?unlock (or ?lock to undo).
{
  const q = new URLSearchParams(location.search);
  if (q.has('unlock') || q.has('lock')) {
    S().lockLessons = q.has('lock');
    store.save();
    history.replaceState(null, '', location.pathname);
  }
}

const fill = (t) => fillNames(t, S().names);
const say = (t) => speak(fillNames(t, S().names, true));
const pick = (a) => a[Math.floor(Math.random() * a.length)];

function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

const TRACKED = new Set(['lesson', 'song', 'free']);

function go(name, params = {}) {
  if (TRACKED.has(name) && store.limitReached()) name = 'rest';
  cur?.cleanups.forEach((f) => f());
  document.querySelectorAll('.overlay').forEach((o) => o.remove());
  stopSpeak();
  audio.allOff();
  timbre = 'piano';
  cur = SCREENS[name](params);
  cur.name = name;
  cur.tracks = TRACKED.has(name);
  app.replaceChildren(cur.el);
  cur.mounted?.();
  window.scrollTo(0, 0);
}

function screen(el) {
  return { el, cleanups: [], onNote: null, kbd: null };
}

// ---------- input wiring ----------

input.on((ev) => {
  lastActivity = performance.now();
  const kbd = cur?.kbd;
  if (ev.type === 'down') {
    const synth = ev.source === 'screen' || ev.source === 'keys' || (ev.source === 'midi' && S().midiSound);
    if (synth) audio.noteOn(ev.midi, { timbre, vel: ev.source === 'midi' ? 0.4 + ev.vel * 0.6 : 0.8 });
    kbd?.press(ev.midi);
    cur?.onNote?.(ev.midi, ev.source);
  } else {
    audio.noteOff(ev.midi);
    kbd?.release(ev.midi);
    cur?.onNoteUp?.(ev.midi);
  }
});
input.initKeyboard();
// The microphone also listens for exactly the note the running song waits for.
input.expect = () => Player.active?.expected() ?? [];
// test hook (local development only): lets automated checks feed microphone notes
if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__notkaInput = input;

let midiAsked = false;
window.addEventListener('pointerdown', () => {
  lastActivity = performance.now();
  audio.unlock();
  if (!midiAsked) { midiAsked = true; input.initMidi(); }
}, { capture: true });

let tick = 0;
setInterval(() => {
  if (!cur?.tracks || document.visibilityState !== 'visible') return;
  if (performance.now() - lastActivity > 60000) return;
  store.addSeconds(1);
  if (++tick % 10 === 0) store.save();
  if (store.limitReached()) { store.save(); go('rest'); }
}, 1000);
window.addEventListener('pagehide', () => store.save());

// ---------- shared widgets ----------

/** Mic level on a decibel scale (0..1): a quiet synth in the room must still move the meter. */
const micMeter = (level) => (level > 0 ? Math.max(0, Math.min(1, (20 * Math.log10(level) + 66) / 60)) : 0);

/** Does a played note count as `target`? `exact` asks for the written octave; the mic may be an octave off. */
function fitsTarget(m, target, exact, src) {
  if (exact && src !== 'mic') return m === target;
  return matches(m, { midi: target }, S().anyOctave || exact);
}

/** Notes for a lesson/exercise play step or a song in a hand mode. */
function stepNotes(s, song) {
  let notes;
  if (!song && s.hands) {
    const hand = (n) => (s.hands === 'split' ? (n.midi < 60 ? 'L' : 'R') : s.hands);
    notes = withFingers(parseSeq(s.notes).map((n) => ({ ...n, hand: hand(n) })), s.fingers);
  } else {
    const src = song || { seq: s.notes, lh: s.lh, fingers: s.fingers, lhFingers: s.lhFingers };
    notes = buildNotes(src, s.hand || (s.lh ? 'B' : 'R'));
  }
  if (s.transpose) notes = withFingers(notes.map((n) => ({ ...n, midi: n.midi + s.transpose })));
  if (s.pos) notes = fingersFromPosition(notes, midiOf(s.pos));
  return notes;
}

/** Small pictures for the talk step: note lengths, or symbol cards like f / p. */
function durationsSvg() {
  const items = [['whole', 'целая', '4'], ['half', 'половинная', '2'], ['quarter', 'четверть', '1'], ['eighths', 'восьмые', '½ + ½']];
  const cell = (kind) => {
    const head = (x, filled) => `<ellipse cx="${x}" cy="62" rx="11" ry="8" transform="rotate(-20 ${x} 62)" fill="${filled ? '#2b2346' : '#fff'}" stroke="#2b2346" stroke-width="3"/>`;
    const stem = (x) => `<line x1="${x + 10}" y1="60" x2="${x + 10}" y2="14" stroke="#2b2346" stroke-width="3"/>`;
    if (kind === 'whole') return head(40, false);
    if (kind === 'half') return head(40, false) + stem(40);
    if (kind === 'quarter') return head(40, true) + stem(40);
    return head(26, true) + stem(26) + head(56, true) + stem(56) + '<rect x="34" y="12" width="34" height="7" fill="#2b2346"/>';
  };
  return `<div class="dur-row">${items.map(([k, name, beats]) => `<div class="dur"><svg viewBox="0 0 80 80" width="80" height="80">${cell(k)}</svg><b>${beats}</b><span>${name}</span></div>`).join('')}</div>`;
}

/** Quiz kinds: what is played and which answers are offered. */
const QUIZ = {
  mood: {
    choices: [['maj', '🙂', 'Весёлый'], ['min', '🙁', 'Грустный']],
    make() {
      const maj = Math.random() < 0.5;
      const root = pick(maj ? [60, 65, 67] : [57, 62, 64]); // white-key triads: C F G major, A D E minor
      return { v: maj ? 'maj' : 'min', play: () => [root, root + (maj ? 4 : 3), root + 7].forEach((m) => audio.playNote(m, 1.5)), was: maj ? P.wasMajor : P.wasMinor };
    },
  },
  dynamics: {
    choices: [['loud', '🦁', 'Громко'], ['soft', '🐭', 'Тихо']],
    make() {
      const loud = Math.random() < 0.5;
      return { v: loud ? 'loud' : 'soft', play: () => [60, 64, 67, 72].forEach((m, i) => audio.playNote(m, 0.4, i * 0.25, { gain: loud ? 1.7 : 0.22 })), was: loud ? P.wasLoud : P.wasSoft };
    },
  },
  interval: {
    choices: [['same', '🔁', 'Повтор'], ['step', '👣', 'Шаг'], ['skip', '🐸', 'Прыжок']],
    make() {
      const whites = [60, 62, 64, 65, 67, 69, 71, 72];
      const kind = pick(['same', 'step', 'skip']);
      const i = Math.floor(Math.random() * 6);
      const j = i + { same: 0, step: 1, skip: 2 }[kind];
      const [a, b] = Math.random() < 0.5 ? [whites[i], whites[j]] : [whites[j], whites[i]];
      return {
        v: kind,
        visual: staffSvg([a, b], { colors: S().colors, labels: false, nameStyle: S().names, size: 1.2 }),
        play: () => { audio.playNote(a, 0.5); audio.playNote(b, 0.5, 0.6); },
        was: { same: P.wasSame, step: P.wasStep, skip: P.wasSkip }[kind],
      };
    },
  },
};

/** Finger numbers for a hint on these keys, when they sit in a five-finger C position. */
const posFingers = (midis) => Object.fromEntries(midis.filter((m) => R_POS[m] || L_POS[m]).map((m) => [m, m < 60 ? L_POS[m] : R_POS[m]]));

function makeKeyboard(parent, low, high) {
  return new Keyboard(parent, {
    low, high,
    nameStyle: S().names, labels: S().labels, colors: S().colors,
    onDown: (m) => input.down(m, 'screen'),
    onUp: (m) => input.up(m, 'screen'),
  });
}

/** Fit the keyboard to a melody: at least the base range, at least 10 white keys. */
function fitRange(notes, lo, hi) {
  let a = Math.min(lo, ...notes.map((n) => n.midi));
  let b = Math.max(hi, ...notes.map((n) => n.midi));
  while (b - a < 16) { a -= 1; if (b - a < 16) b += 1; }
  return [a, b];
}

function micButton(scr) {
  const b = h('<button class="icon-btn mic" title="Слушать настоящее пианино">🎤<i class="lvl"></i></button>');
  const lvl = b.querySelector('.lvl');
  const upd = () => b.classList.toggle('on', input.mic.on);
  b.onclick = async () => {
    if (input.mic.on) { input.stopMic(); toast('Микрофон выключен'); }
    else if (await input.startMic()) { toast('Слушаю пианино 👂🎹'); say(P.micOn); }
    else toast(input.mic.error === 'insecure' ? 'Микрофон работает только по https или на localhost' : 'Разрешите доступ к микрофону');
    upd();
  };
  upd();
  // With the acoustic piano the mic switches itself on (screens open from a tap, so iOS allows it).
  if (S().instrument === 'acoustic' && !input.mic.on && !micRefused) {
    input.startMic().then((ok) => {
      upd();
      if (!ok) {
        micRefused = true;
        toast(input.mic.error === 'insecure'
          ? 'Микрофон работает только по https — см. «Для родителей»'
          : 'Разрешите доступ к микрофону и нажмите 🎤', 4000);
      }
    });
  }
  const iv = setInterval(() => { lvl.style.transform = `scaleY(${input.mic.on ? micMeter(input.mic.level) : 0})`; }, 60);
  scr.cleanups.push(() => clearInterval(iv));
  return b;
}

function owlReact(root, good) {
  const owl = root.querySelector('.owl');
  if (!owl) return;
  owl.classList.remove('happy', 'oops');
  void owl.offsetWidth;
  owl.classList.add(good ? 'happy' : 'oops');
}

function floatNote(container, m) {
  if (!container) return;
  const s = document.createElement('span');
  s.className = 'float-note';
  s.textContent = noteName(m, S().names);
  s.style.background = pcColor(m);
  s.style.left = `${10 + Math.random() * 80}%`;
  container.append(s);
  setTimeout(() => s.remove(), 1600);
}

function stars(n) {
  return [1, 2, 3].map((i) => `<span class="${i <= n ? 'on' : ''}">★</span>`).join('');
}

function showResult({ stars: n, sticker, title, onAgain, onNext, nextLabel = 'Дальше ▶' }) {
  const o = h(`<div class="overlay"><div class="result-card">
    <div class="owl big happy">🦉</div>
    <h2>${title}</h2>
    <div class="stars-big">${[1, 2, 3].map((i) => `<span class="${i <= n ? 'on' : ''}" style="--d:${i * 0.25}s">★</span>`).join('')}</div>
    ${sticker ? `<div class="sticker-new"><span>${sticker}</span><p>Новая наклейка в альбоме!</p></div>` : ''}
    <div class="row"><button class="big-btn ghost again">🔁 Ещё раз</button><button class="big-btn next">${nextLabel}</button></div>
  </div></div>`);
  document.body.append(o);
  confetti();
  audio.sfx('win');
  say(P.result[n]);
  o.querySelector('.again').onclick = () => { o.remove(); onAgain(); };
  o.querySelector('.next').onclick = () => { o.remove(); onNext(); };
}

// ---------- screens ----------

const SCREENS = {};

SCREENS.welcome = () => {
  const p = store.state.profile;
  const el = h(`<div class="screen center welcome">
    <div class="owl huge bob">🦉</div>
    <h1>Привет! Я сова Нота.</h1>
    <p class="lead">Как тебя зовут?</p>
    <input class="name-input" maxlength="20" placeholder="Имя" autocomplete="off" value="${p.name}">
    <p class="lead">Выбери друга:</p>
    <div class="avatars">${AVATARS.map((a) => `<button class="avatar-btn ${a === p.avatar ? 'sel' : ''}" data-a="${a}">${a}</button>`).join('')}</div>
    <p class="lead">На чём будем играть?</p>
    <div class="row wrap instruments">
      <button class="instr ${S().instrument === 'acoustic' ? 'sel' : ''}" data-i="acoustic">🎹<span>Настоящее пианино</span></button>
      <button class="instr ${S().instrument === 'screen' ? 'sel' : ''}" data-i="screen">📱<span>Клавиши на экране</span></button>
    </div>
    <button class="big-btn go">Поехали! ▶</button>
  </div>`);
  const scr = screen(el);
  let avatar = p.avatar;
  el.querySelectorAll('.avatar-btn').forEach((b) => {
    b.onclick = () => {
      avatar = b.dataset.a;
      el.querySelectorAll('.avatar-btn').forEach((x) => x.classList.toggle('sel', x === b));
      audio.sfx('pop');
    };
  });
  el.querySelectorAll('.instr').forEach((b) => {
    b.onclick = () => {
      S().instrument = b.dataset.i;
      el.querySelectorAll('.instr').forEach((x) => x.classList.toggle('sel', x === b));
      audio.sfx('pop');
    };
  });
  el.querySelector('.go').onclick = () => {
    store.state.profile = { name: el.querySelector('.name-input').value.trim() || 'Музыкант', avatar };
    store.save();
    go('home');
  };
  return scr;
};

SCREENS.home = () => {
  const p = store.state.profile;
  const mins = Math.floor(store.secondsToday() / 60);
  const goal = S().dailyGoal;
  const pct = Math.min(100, Math.round((mins / goal) * 100));
  const el = h(`<div class="screen home">
    <header class="topbar">
      <button class="me"><span class="avatar">${p.avatar}</span><b>${escapeHtml(p.name)}</b></button>
      <div class="chips">
        <span class="chip" title="Звёзды">⭐ ${store.totalStars()}</span>
        <span class="chip" title="Дней подряд">🔥 ${store.streak()}</span>
        <span class="chip goal" title="Минут сегодня" style="--p:${pct}">⏱ ${mins}/${goal}</span>
      </div>
      <button class="icon-btn parents" title="Для родителей">👪</button>
    </header>
    <div class="talk"><div class="owl bob">🦉</div><div class="bubble"><p></p></div></div>
    <div class="tiles">
      <button class="tile t1" data-go="map"><span class="ti">🗺️</span><span>Уроки</span></button>
      <button class="tile t2" data-go="songs"><span class="ti">🎵</span><span>Песенки</span></button>
      <button class="tile t3" data-go="free"><span class="ti">🎹</span><span>Играть как хочу</span></button>
      <button class="tile t5" data-go="exercises"><span class="ti">💪</span><span>Упражнения</span></button>
      <button class="tile t4" data-go="stickers"><span class="ti">🏆</span><span>Наклейки</span></button>
    </div>
  </div>`);
  const scr = screen(el);
  const next = LESSONS.find((l) => !store.lesson(l.id).stars);
  const text = !greeted ? P.hello(p.name, !!next) : pick(P.home);
  el.querySelector('.bubble p').textContent = text;
  scr.mounted = () => { if (!greeted) { greeted = true; say(P.helloSpoken(!!next)); } else say(text); };
  el.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });
  el.querySelector('.me').onclick = () => go('welcome');
  el.querySelector('.parents').onclick = () => parentGate(() => go('parents'));
  return scr;
};

SCREENS.map = () => {
  const el = h(`<div class="screen map">
    <header class="topbar"><button class="icon-btn back">🏠</button><h2>Путешествие по клавишам</h2><span></span></header>
    <div class="path"></div>
  </div>`);
  const scr = screen(el);
  el.querySelector('.back').onclick = () => go('home');
  const path = el.querySelector('.path');
  let nextEl = null;
  LESSONS.forEach((L, i) => {
    const st = store.lesson(L.id).stars;
    const open = !S().lockLessons || i === 0 || store.lesson(LESSONS[i - 1].id).stars > 0;
    const isNext = open && !st;
    const n = h(`<button class="node ${open ? '' : 'locked'} ${isNext ? 'next' : ''} ${st ? 'done' : ''}" style="--x:${Math.sin(i * 1.1).toFixed(2)}">
      <span class="bubble-ic">${open ? L.icon : '🔒'}</span>
      <span class="t">${i + 1}. ${fill(L.title)}</span>
      <span class="st">${stars(st)}</span>
    </button>`);
    n.onclick = () => {
      if (!open) { audio.sfx('bad'); say(P.locked); return; }
      go('lesson', { id: L.id });
    };
    if (isNext) nextEl = n;
    path.append(n);
  });
  scr.mounted = () => nextEl?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  return scr;
};

SCREENS.songs = () => {
  const el = h(`<div class="screen songs">
    <header class="topbar"><button class="icon-btn back">🏠</button><h2>Песенки</h2><span></span></header>
    ${[[1, 'Лёгкие'], [2, 'Средние'], [3, 'Посложнее']].map(([lv, name]) => `
      <h3 class="lv-title">${'🎵'.repeat(lv)} ${name}</h3>
      <div class="cards">${SONGS.filter((s) => s.level === lv).map((s) => `<button class="song-card" data-id="${s.id}">
        <span class="ic">${s.icon}</span><span class="t">${s.title}</span>
        <span class="st">${stars(store.song(s.id).stars)}</span></button>`).join('')}</div>`).join('')}
  </div>`);
  const scr = screen(el);
  el.querySelector('.back').onclick = () => go('home');
  el.querySelectorAll('.song-card').forEach((b) => { b.onclick = () => go('song', { id: b.dataset.id }); });
  return scr;
};

SCREENS.song = ({ id }) => {
  const song = SONGS.find((s) => s.id === id);
  let hand = 'R';
  let notes = buildNotes(song, hand);
  const el = h(`<div class="screen play-screen">
    <header class="topbar">
      <button class="icon-btn back">◀</button>
      <h2>${song.icon} ${song.title}</h2>
      <div class="tb-right"></div>
    </header>
    <div class="controls">
      <div class="seg modes">
        <button data-m="demo">👂 Послушать</button>
        <button data-m="wait" class="sel">🐢 Жду тебя</button>
        <button data-m="rhythm">🥁 В ритме</button>
      </div>
      <div class="seg tempo"><button data-t="-1">−</button><span class="tv">100%</span><button data-t="1">+</button></div>
      <div class="seg views"><button data-v="fall" class="sel" title="Водопад">🌧</button><button data-v="staff" title="Ноты">🎼</button></div>
      <div class="seg hands">
        <button data-h="R" class="sel" title="Правая рука">🫱 Правая</button><button data-h="L" title="Левая рука">🫲 Левая</button>
        ${song.lh ? '<button data-h="B" title="Двумя руками">🙌 Две</button>' : ''}
      </div>
    </div>
    <main class="playcol">
      <div class="stage lane-stage"><canvas class="lane"></canvas><button class="start-btn">▶</button></div>
      <div class="kbd-wrap"></div>
    </main>
  </div>`);
  const scr = screen(el);
  el.querySelector('.tb-right').append(micButton(scr));
  el.querySelector('.back').onclick = () => go('songs');
  const range = () => (hand === 'R' ? fitRange(notes, 60, 72) : fitRange(notes, 48, 60));
  scr.kbd = makeKeyboard(el.querySelector('.kbd-wrap'), ...range());
  const startBtn = el.querySelector('.start-btn');
  let player;
  let view = 'fall';
  let mode = 'wait';

  const makePlayer = () => {
    player?.destroy();
    scr.kbd.setRange(...range());
    player = new Player({
      canvas: el.querySelector('.lane'), keyboard: scr.kbd, notes, bpm: song.bpm, beats: song.beats,
      mode, view, settings: S(), exact: hand !== 'R',
      onDone: (res) => {
        startBtn.hidden = false;
        if (!res) { say(P.yourGo); setMode('wait'); return; }
        const sticker = store.complete('songs', id, res.stars);
        showResult({
          stars: res.stars, sticker, title: `${song.icon} ${song.title}`,
          onAgain: () => { player.reset(); startBtn.hidden = false; },
          onNext: () => go('songs'), nextLabel: 'К песенкам ▶',
        });
      },
    });
  };
  scr.mounted = () => { makePlayer(); scr.cleanups.push(() => player.destroy()); };
  el.querySelectorAll('.hands button').forEach((b) => {
    b.onclick = () => {
      hand = b.dataset.h;
      el.querySelectorAll('.hands button').forEach((x) => x.classList.toggle('sel', x === b));
      const tempo = player.tempo;
      notes = buildNotes(song, hand);
      makePlayer();
      player.tempo = tempo;
      startBtn.hidden = false;
    };
  });
  const setMode = (m) => {
    mode = m;
    el.querySelectorAll('.modes button').forEach((b) => b.classList.toggle('sel', b.dataset.m === m));
    player.setMode(m);
    startBtn.hidden = false;
  };
  el.querySelectorAll('.modes button').forEach((b) => { b.onclick = () => setMode(b.dataset.m); });
  el.querySelectorAll('.views button').forEach((b) => {
    b.onclick = () => {
      el.querySelectorAll('.views button').forEach((x) => x.classList.toggle('sel', x === b));
      view = b.dataset.v;
      player.setView(view);
    };
  });
  el.querySelectorAll('.tempo button').forEach((b) => {
    b.onclick = () => {
      player.tempo = Math.round(Math.min(1.2, Math.max(0.5, player.tempo + 0.1 * Number(b.dataset.t))) * 10) / 10;
      el.querySelector('.tv').textContent = `${Math.round(player.tempo * 100)}%`;
    };
  });
  startBtn.onclick = () => { startBtn.hidden = true; player.start(); };
  scr.onNote = (m, src) => player?.input(m, src);
  return scr;
};

SCREENS.free = () => {
  const el = h(`<div class="screen play-screen free">
    <header class="topbar"><button class="icon-btn back">🏠</button><h2>Играть как хочу</h2><div class="tb-right"></div></header>
    <div class="controls">
      <div class="seg timbres">
        <button data-t="piano" class="sel">🎹 Пианино</button><button data-t="bell">🔔 Колокольчик</button>
        <button data-t="organ">🎶 Орган</button><button data-t="xylo">🪵 Ксилофон</button>
      </div>
      <div class="seg rec"><button class="rec-btn">⏺ Запись</button><button class="play-btn" disabled>▶ Слушать</button></div>
    </div>
    <main class="playcol">
      <div class="stage free-stage"><div class="big-note"></div><div class="bubbles"></div></div>
      <div class="kbd-wrap"></div>
    </main>
  </div>`);
  const scr = screen(el);
  el.querySelector('.back').onclick = () => go('home');
  el.querySelector('.tb-right').append(micButton(scr));
  scr.kbd = makeKeyboard(el.querySelector('.kbd-wrap'), midiOf('C3'), midiOf('E5'));
  const big = el.querySelector('.big-note');
  const bubbles = el.querySelector('.bubbles');
  let rec = null;      // notes being recorded
  let take = [];       // last recording
  const downAt = new Map();
  const timers = [];
  scr.cleanups.push(() => timers.forEach(clearTimeout));

  el.querySelectorAll('.timbres button').forEach((b) => {
    b.onclick = () => {
      timbre = b.dataset.t;
      el.querySelectorAll('.timbres button').forEach((x) => x.classList.toggle('sel', x === b));
      audio.playNote(72, 0.4, 0, { timbre });
    };
  });
  const recBtn = el.querySelector('.rec-btn');
  const playBtn = el.querySelector('.play-btn');
  recBtn.onclick = () => {
    if (rec) {
      take = rec; rec = null;
      recBtn.textContent = '⏺ Запись';
      recBtn.classList.remove('on');
      playBtn.disabled = take.length === 0;
      if (take.length) say(P.recDone);
    } else {
      rec = []; rec.t0 = performance.now();
      recBtn.textContent = '⏹ Стоп';
      recBtn.classList.add('on');
      say(P.recStart);
    }
  };
  playBtn.onclick = () => {
    const t0 = take[0]?.t || 0;
    for (const n of take) {
      const delay = (n.t - t0) / 1000;
      audio.playNote(n.m, Math.max(0.15, n.d / 1000), delay, { timbre: n.timbre });
      timers.push(setTimeout(() => scr.kbd.demo(n.m, Math.max(150, n.d)), delay * 1000));
    }
  };
  scr.onNote = (m) => {
    big.textContent = noteName(m, S().names);
    big.style.color = pcColor(m);
    big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop');
    floatNote(bubbles, m);
    downAt.set(m, performance.now());
    if (rec) rec.push({ m, t: performance.now() - rec.t0, d: 300, timbre });
  };
  scr.onNoteUp = (m) => {
    const t = downAt.get(m);
    if (rec && t) { const last = [...rec].reverse().find((n) => n.m === m); if (last) last.d = performance.now() - t; }
  };
  return scr;
};

SCREENS.exercises = () => {
  const groups = [...new Set(EXERCISES.map((x) => x.group))];
  const el = h(`<div class="screen songs">
    <header class="topbar"><button class="icon-btn back">🏠</button><h2>Упражнения</h2><span></span></header>
    <p class="lead center">Короткая разминка каждый день — и пальчики становятся быстрыми и ловкими!</p>
    ${groups.map((g) => `<h3 class="lv-title">${g}</h3><div class="cards">${EXERCISES.filter((x) => x.group === g).map((x) => `
      <button class="song-card" data-id="${x.id}"><span class="ic">${x.icon}</span><span class="t">${fill(x.title)}</span>
      <span class="st">${stars(store.exercise(x.id).stars)}</span></button>`).join('')}</div>`).join('')}
  </div>`);
  const scr = screen(el);
  el.querySelector('.back').onclick = () => go('home');
  el.querySelectorAll('.song-card').forEach((b) => { b.onclick = () => go('lesson', { id: b.dataset.id }); });
  return scr;
};

SCREENS.stickers = () => {
  const have = new Set(store.state.stickers);
  const el = h(`<div class="screen stickers">
    <header class="topbar"><button class="icon-btn back">🏠</button><h2>Мои наклейки · ${have.size} из ${STICKERS.length}</h2><span></span></header>
    <p class="lead center">Проходи уроки и песенки — получай новые наклейки!</p>
    <div class="album">${STICKERS.map((s) => `<button class="slot ${have.has(s) ? 'got' : ''}">${have.has(s) ? s : '❔'}</button>`).join('')}</div>
  </div>`);
  const scr = screen(el);
  el.querySelector('.back').onclick = () => go('home');
  el.querySelectorAll('.slot.got').forEach((b) => {
    b.onclick = () => { b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); audio.sfx('pop'); };
  });
  return scr;
};

SCREENS.rest = () => {
  const el = h(`<div class="screen center rest">
    <div class="owl huge bob">😴</div>
    <h1>Пальчикам пора отдохнуть!</h1>
    <p class="lead">Сегодня было отличное занятие. Приходи завтра!</p>
    <div class="row"><button class="big-btn ghost home">🏠 Домой</button><button class="icon-btn parents">👪</button></div>
  </div>`);
  const scr = screen(el);
  scr.mounted = () => say(P.rest);
  el.querySelector('.home').onclick = () => go('home');
  el.querySelector('.parents').onclick = () => parentGate(() => go('parents'));
  return scr;
};

// ---------- parents ----------

function parentGate(onPass) {
  const a = 3 + Math.floor(Math.random() * 7);
  const b = 3 + Math.floor(Math.random() * 7);
  const ok = a * b;
  const opts = new Set([ok]);
  while (opts.size < 4) opts.add(ok + (Math.floor(Math.random() * 9) - 4) * (Math.random() < 0.5 ? 1 : a));
  const o = h(`<div class="overlay"><div class="result-card gate">
    <h2>Для взрослых</h2><p class="lead">Сколько будет ${a} × ${b}?</p>
    <div class="row wrap">${[...opts].sort(() => Math.random() - 0.5).map((v) => `<button class="big-btn ghost" data-v="${v}">${v}</button>`).join('')}</div>
    <button class="link close">Отмена</button>
  </div></div>`);
  document.body.append(o);
  o.querySelectorAll('[data-v]').forEach((btn) => {
    btn.onclick = () => { o.remove(); if (Number(btn.dataset.v) === ok) onPass(); };
  });
  o.querySelector('.close').onclick = () => o.remove();
}

SCREENS.parents = () => {
  const st = store.state;
  const s = S();
  const days = [...Array(7)].map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    return { label: d.toLocaleDateString('ru-RU', { weekday: 'short' }), min: Math.round((st.days[today(d)] || 0) / 60) };
  });
  const maxMin = Math.max(s.dailyGoal, ...days.map((d) => d.min));
  const lessonsDone = LESSONS.filter((l) => store.lesson(l.id).stars).length;
  const songsDone = SONGS.filter((x) => store.song(x.id).stars).length;
  const sel = (k, opts) => `<select data-k="${k}">${opts.map(([v, t]) => `<option value="${v}" ${String(s[k]) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  const chk = (k, t) => `<label class="chk"><input type="checkbox" data-k="${k}" ${s[k] ? 'checked' : ''}> ${t}</label>`;

  const el = h(`<div class="screen parents-screen">
    <header class="topbar"><button class="icon-btn back">🏠</button><h2>Для родителей</h2><span></span></header>
    <section class="card">
      <h3>Прогресс</h3>
      <div class="stats">
        <div><b>${Math.floor(store.secondsToday() / 60)}</b><span>минут сегодня</span></div>
        <div><b>${store.streak()}</b><span>дней подряд</span></div>
        <div><b>${lessonsDone}/${LESSONS.length}</b><span>уроков</span></div>
        <div><b>${songsDone}/${SONGS.length}</b><span>песенок</span></div>
        <div><b>${store.totalStars()}</b><span>звёзд</span></div>
      </div>
      <div class="bars">${days.map((d) => `<div class="bar"><i style="height:${(d.min / maxMin) * 100}%"></i><b>${d.min}</b><span>${d.label}</span></div>`).join('')}</div>
      <p class="muted">Минуты считаются, только когда ребёнок играет (уроки, песенки, свободная игра).</p>
    </section>
    <section class="card">
      <h3>Настройки</h3>
      <label class="row-l">Имя <input class="name-input sm" data-name maxlength="20" value="${escapeHtml(st.profile.name)}"></label>
      <label class="row-l">Названия нот ${sel('names', [['solfege', 'До Ре Ми'], ['letters', 'C D E (B)'], ['czech', 'C D E (H) — чешская школа']])}</label>
      <label class="row-l">Цель на день ${sel('dailyGoal', [[5, '5 мин'], [10, '10 мин'], [15, '15 мин'], [20, '20 мин'], [30, '30 мин']])}</label>
      <label class="row-l">Лимит на день ${sel('dailyLimit', [[0, 'без лимита'], [10, '10 мин'], [15, '15 мин'], [20, '20 мин'], [30, '30 мин'], [45, '45 мин']])}</label>
      <label class="row-l">Инструмент ${sel('instrument', [['acoustic', 'акустическое пианино (микрофон)'], ['screen', 'клавиши на экране'], ['midi', 'цифровое пианино (USB, Chrome)']])}</label>
      <label class="row-l">Чувствительность микрофона ${sel('micSensitivity', [[1, 'низкая (шумно)'], [2, 'средняя'], [3, 'высокая (тихое пианино)']])}</label>
      ${chk('voice', 'Сова озвучивает задания')}
      ${chk('colors', 'Цветные ноты')}
      ${chk('labels', 'Названия нот на клавишах')}
      ${chk('fingers', 'Подсказки пальцев')}
      ${chk('anyOctave', 'Засчитывать ноту в любой октаве')}
      ${chk('midiSound', 'Озвучивать MIDI-клавиатуру (если у пианино нет своего звука)')}
      ${chk('lockLessons', 'Уроки по порядку (следующий открывается после предыдущего)')}
      <button class="big-btn ghost extend">➕ Разрешить ещё 15 минут сегодня</button>
    </section>
    <section class="card mic-check">
      <h3>Проверка микрофона</h3>
      <p class="muted">Поставьте iPad на пюпитр. Включите микрофон и сыграйте несколько нот: здесь видно, что слышит Нотка.</p>
      <div class="mc-row">
        <button class="big-btn ghost mc-toggle">🎤 Включить</button>
        <div class="mc-meter"><i></i></div>
      </div>
      <div class="mc-note">—</div>
      <div class="mc-cents"></div>
      <p class="muted">Строй пианино: <b class="mc-tune">${S().tuneCents > 0 ? '+' : ''}${S().tuneCents} центов</b>. Чтобы подстроить: нажмите «Подстроить» и 3–4 секунды играйте любые ноты по одной.</p>
      <div class="row wrap"><button class="big-btn ghost mc-cal">🎯 Подстроить под пианино</button><button class="big-btn ghost mc-zero">Сбросить строй</button></div>
    </section>
    <section class="card">
      <h3>Подключение инструмента</h3>
      <p class="muted">Для микрофона на iPad страницу нужно открывать по <b>https</b> (см. README → «iPad»). Сейчас: <b>${window.isSecureContext ? 'защищённое соединение ✅' : 'http — микрофон недоступен ❌'}</b>.</p>
      <p><b>MIDI:</b> <span class="midi-st"></span></p>
      <p><b>Микрофон:</b> нажмите 🎤 на экране урока или песни и играйте на акустическом пианино. Распознаётся одна нота за раз.</p>
      <p><b>Клавиатура компьютера:</b> A S D F G H J K — белые клавиши, W E T Y U — чёрные, Z / X — октава ниже / выше.</p>
    </section>
    <section class="card">
      <h3>Данные</h3>
      <p class="muted">Всё хранится только на этом устройстве (localStorage браузера). Ничего не отправляется в интернет.</p>
      <button class="big-btn danger reset">Сбросить прогресс</button>
    </section>
  </div>`);
  const scr = screen(el);
  el.querySelector('.back').onclick = () => go('home');
  const midiSt = el.querySelector('.midi-st');
  const showMidi = () => {
    const m = input.midi;
    midiSt.textContent = {
      off: 'ещё не проверено', unsupported: 'этот браузер не поддерживает MIDI (Safari). Используйте Chrome или Edge на компьютере.',
      denied: 'доступ запрещён', waiting: 'подключите пианино кабелем USB', connected: `подключено: ${m.names.join(', ')}`,
    }[m.status];
  };
  showMidi();
  scr.cleanups.push(input.onStatus(showMidi));
  el.querySelectorAll('[data-k]').forEach((inp) => {
    inp.onchange = () => {
      const k = inp.dataset.k;
      s[k] = inp.type === 'checkbox' ? inp.checked : Number.isNaN(Number(inp.value)) ? inp.value : Number(inp.value);
      store.save();
      if (k === 'voice') setVoiceEnabled(s.voice);
      if (k === 'micSensitivity') input.setMicSensitivity(s.micSensitivity);
      toast('Сохранено');
    };
  });
  // ---- mic check ----
  const mc = (q) => el.querySelector(q);
  const mcUpd = () => { mc('.mc-toggle').textContent = input.mic.on ? '⏹ Выключить' : '🎤 Включить'; };
  mcUpd();
  mc('.mc-toggle').onclick = async () => {
    if (input.mic.on) input.stopMic();
    else if (!(await input.startMic())) toast(input.mic.error === 'insecure' ? 'Нужен https' : 'Нет доступа к микрофону');
    mcUpd();
  };
  let cal = null;
  const mcIv = setInterval(() => {
    mc('.mc-meter i').style.width = `${micMeter(input.mic.level) * 100}%`;
    const lp = input.tracker.lastPitch;
    if (!lp || Date.now() - lp.t > 400) return;
    const m = Math.round(lp.f);
    const cents = Math.round((lp.f - m) * 100);
    mc('.mc-note').textContent = noteName(m, s.names);
    mc('.mc-note').style.color = pcColor(m);
    mc('.mc-cents').textContent = `${noteName(m, 'letters')}${Math.floor(m / 12) - 1} · ${cents > 0 ? '+' : ''}${cents} центов`;
    if (cal && lp.clarity > 0.9 && lp.t !== cal.lastT) {
      cal.lastT = lp.t;
      cal.dev.push(lp.raw - Math.round(lp.raw));
    }
  }, 50);
  scr.cleanups.push(() => clearInterval(mcIv));
  mc('.mc-cal').onclick = async () => {
    if (!input.mic.on && !(await input.startMic())) { toast('Сначала включите микрофон'); return; }
    mcUpd();
    cal = { dev: [], lastT: 0 };
    mc('.mc-cal').disabled = true;
    toast('Играйте ноты по одной… 🎹', 3500);
    setTimeout(() => {
      const d = cal.dev.sort((a, b) => a - b);
      cal = null;
      mc('.mc-cal').disabled = false;
      if (d.length < 8) { toast('Не расслышала — сыграйте громче и ещё раз'); return; }
      const median = d[Math.floor(d.length / 2)];
      s.tuneCents = Math.round(median * 100);
      store.save();
      input.setTuning(s.tuneCents);
      mc('.mc-tune').textContent = `${s.tuneCents > 0 ? '+' : ''}${s.tuneCents} центов`;
      toast(Math.abs(s.tuneCents) < 10 ? 'Пианино звучит ровно 👍' : `Готово: пианино ${s.tuneCents < 0 ? 'ниже' : 'выше'} на ${Math.abs(s.tuneCents)} центов, учтено`);
    }, 4000);
  };
  mc('.mc-zero').onclick = () => {
    s.tuneCents = 0; store.save(); input.setTuning(0);
    mc('.mc-tune').textContent = '0 центов';
  };
  el.querySelector('[data-name]').onchange = (e) => { st.profile.name = e.target.value.trim() || 'Музыкант'; store.save(); toast('Сохранено'); };
  el.querySelector('.extend').onclick = () => {
    if (s.dailyLimit) { s.dailyLimit = Math.ceil(store.secondsToday() / 60) + 15; store.save(); }
    toast('Можно поиграть ещё 15 минут');
    go('parents');
  };
  el.querySelector('.reset').onclick = () => {
    if (confirm('Удалить звёзды, наклейки и статистику? Настройки и имя останутся.')) { store.reset(); go('home'); }
  };
  return scr;
};

// ---------- lessons ----------

SCREENS.lesson = ({ id }) => {
  const isExercise = EXERCISES.some((x) => x.id === id);
  const L = (isExercise ? EXERCISES : LESSONS).find((l) => l.id === id);
  const el = h(`<div class="screen play-screen lesson">
    <header class="topbar">
      <button class="icon-btn back">✖</button>
      <div class="dots">${L.steps.map(() => '<i></i>').join('')}</div>
      <div class="tb-right"></div>
    </header>
    <main class="playcol"><div class="stage"></div><div class="kbd-wrap"></div></main>
  </div>`);
  const scr = screen(el);
  el.querySelector('.tb-right').append(micButton(scr));
  el.querySelector('.back').onclick = () => go(isExercise ? 'exercises' : 'map');
  const [lo, hi] = (L.range || ['G3', 'E5']).map(midiOf);
  scr.kbd = makeKeyboard(el.querySelector('.kbd-wrap'), lo, hi);
  const ctx = { L, isExercise, el, lo, hi, stage: el.querySelector('.stage'), kbd: scr.kbd, aborted: false, good: 0, bad: 0, handler: null };
  scr.onNote = (m, src) => ctx.handler?.(m, src);
  scr.cleanups.push(() => { ctx.aborted = true; ctx.player?.destroy(); ctx.resolve?.(); });
  scr.mounted = () => runLesson(ctx);
  return scr;
};

async function runLesson(ctx) {
  const dots = [...ctx.el.querySelectorAll('.dots i')];
  for (let i = 0; i < ctx.L.steps.length; i++) {
    if (ctx.aborted) return;
    dots.forEach((d, j) => d.classList.toggle('cur', j === i));
    ctx.kbd.hint([]);
    await STEPS[ctx.L.steps[i].type](ctx, ctx.L.steps[i]);
    if (ctx.aborted) return;
    dots[i].classList.add('done');
  }
  const acc = ctx.good / Math.max(1, ctx.good + ctx.bad);
  const n = acc >= 0.85 ? 3 : acc >= 0.65 ? 2 : 1;
  const list = ctx.isExercise ? EXERCISES : LESSONS;
  const idx = list.indexOf(ctx.L);
  const sticker = store.complete(ctx.isExercise ? 'exercises' : 'lessons', ctx.L.id, n);
  const next = list[idx + 1];
  showResult({
    stars: n, sticker, title: 'Урок пройден!',
    onAgain: () => go('lesson', { id: ctx.L.id }),
    onNext: () => (next ? go('lesson', { id: next.id }) : go(ctx.isExercise ? 'exercises' : 'map')),
    nextLabel: next ? (ctx.isExercise ? 'Следующее ▶' : 'Следующий урок ▶') : (ctx.isExercise ? 'К упражнениям ▶' : 'К карте ▶'),
  });
}

/** A promise that the step resolves with done(); leaving the screen resolves it too. */
function stepWait(ctx, setup) {
  return new Promise((resolve) => {
    const done = (v) => { ctx.handler = null; ctx.resolve = null; resolve(v); };
    ctx.resolve = done;
    setup(done);
  });
}

function talkHtml(text, extra = '') {
  return `<div class="talk"><div class="owl bob">🦉</div><div class="bubble"><p>${fill(text)}</p><button class="icon-btn say" title="Повторить">🔊</button></div></div><div class="extra">${extra}</div>`;
}

function renderTalk(ctx, text, extra) {
  ctx.stage.innerHTML = talkHtml(text, extra);
  ctx.stage.querySelector('.say').onclick = () => say(text);
}

function setBubble(ctx, text, speakIt = true) {
  const p = ctx.stage.querySelector('.bubble p');
  if (p) p.textContent = fill(text);
  return speakIt ? say(text) : Promise.resolve();
}

async function praise(ctx) {
  owlReact(ctx.stage, true);
  await say(pick(P.praise));
}

function progressSlots(n) {
  return `<div class="slots">${'<i></i>'.repeat(n)}</div>`;
}

function fillSlot(ctx, i) {
  ctx.stage.querySelectorAll('.slots i')[i]?.classList.add('on');
}

const STEPS = {
  async talk(ctx, s) {
    let extra = '';
    if (s.durations) extra += durationsSvg();
    if (s.cards) extra += `<div class="sym-row">${s.cards.map(([big, cap]) => `<div class="sym"><b>${big}</b><span>${cap}</span></div>`).join('')}</div>`;
    if (s.staff) extra += `<div class="staff-box">${staffSvg(s.staff.map(midiOf), { colors: S().colors, nameStyle: S().names, clef: s.clef })}</div>`;
    extra += '<button class="big-btn next">Дальше ▶</button>';
    renderTalk(ctx, s.text, extra);
    const targets = s.showGroups ? [1, 3, 6, 8, 10].map((p) => ({ pc: p })) : (s.show || []).map(parseNote);
    const fingers = s.fingers ? R_POS : s.fingersLeft ? L_POS : s.fingersPos ? positionMap(midiOf(s.fingersPos), 'R') : {};
    ctx.kbd.hint(targets, fingers);
    say(s.text);
    return stepWait(ctx, (done) => {
      ctx.stage.querySelector('.next').onclick = () => { ctx.kbd.hint([]); stopSpeak(); done(); };
    });
  },

  async free(ctx, s) {
    renderTalk(ctx, s.text, `${progressSlots(s.count)}<div class="bubbles"></div>`);
    say(s.text);
    let n = 0;
    return stepWait(ctx, (done) => {
      ctx.handler = (m) => {
        floatNote(ctx.stage.querySelector('.bubbles'), m);
        fillSlot(ctx, n++);
        if (n >= s.count) {
          ctx.handler = null;
          ctx.good++;
          praise(ctx).then(() => done());
        }
      };
    });
  },

  async highlow(ctx, s) {
    renderTalk(ctx, s.text, `<div class="choices">
      <button class="choice" data-v="low">🐘<span>Слон</span></button>
      <button class="icon-btn replay" title="Ещё раз">🔁</button>
      <button class="choice" data-v="high">🐦<span>Птичка</span></button>
    </div>${progressSlots(s.rounds)}`);
    await say(s.text);
    for (let r = 0; r < s.rounds; r++) {
      if (ctx.aborted) return;
      const v = Math.random() < 0.5 ? 'low' : 'high';
      const midi = v === 'low' ? 36 + Math.floor(Math.random() * 10) : 84 + Math.floor(Math.random() * 10);
      const playIt = () => audio.playNote(midi, 1.1);
      playIt();
      const answer = await stepWait(ctx, (done) => {
        ctx.stage.querySelector('.replay').onclick = playIt;
        ctx.stage.querySelectorAll('.choice').forEach((b) => { b.onclick = () => done(b.dataset.v); });
      });
      if (ctx.aborted) return;
      if (answer === v) { ctx.good++; fillSlot(ctx, r); audio.sfx('good'); await praise(ctx); }
      else {
        ctx.bad++;
        owlReact(ctx.stage, false);
        await say(v === 'low' ? P.wasLow : P.wasHigh);
        fillSlot(ctx, r);
      }
      await sleep(300);
    }
  },

  async quiz(ctx, s) {
    const Q = QUIZ[s.kind];
    renderTalk(ctx, s.text, `<div class="quiz-visual"></div><div class="choices">
      ${Q.choices.map(([v, icon, label]) => `<button class="choice" data-v="${v}">${icon}<span>${label}</span></button>`).join('')}
      <button class="icon-btn replay" title="Ещё раз">🔁</button>
    </div>${progressSlots(s.rounds)}`);
    await say(s.text);
    for (let r = 0; r < s.rounds; r++) {
      if (ctx.aborted) return;
      const q = Q.make();
      ctx.stage.querySelector('.quiz-visual').innerHTML = q.visual ? `<div class="staff-box">${q.visual}</div>` : '';
      q.play();
      const answer = await stepWait(ctx, (done) => {
        ctx.stage.querySelector('.replay').onclick = q.play;
        ctx.stage.querySelectorAll('.choice').forEach((b) => { b.onclick = () => done(b.dataset.v); });
      });
      if (ctx.aborted) return;
      fillSlot(ctx, r);
      if (answer === q.v) { ctx.good++; audio.sfx('good'); await praise(ctx); }
      else { ctx.bad++; owlReact(ctx.stage, false); await say(q.was); }
      await sleep(300);
    }
  },

  async find(ctx, s) {
    const targets = s.targets.map(parseNote);
    renderTalk(ctx, s.text, `<div class="note-card"></div>${progressSlots(s.count)}`);
    const card = ctx.stage.querySelector('.note-card');
    const ok = (m, t, src) => (t.midi == null ? pc(m) === t.pc : fitsTarget(m, t.midi, s.exact, src));
    let prev = null;
    for (let r = 0; r < s.count; r++) {
      if (ctx.aborted) return;
      let group;
      if (s.any) group = targets;
      else {
        let t = s.shuffle ? pick(targets) : targets[r % targets.length];
        if (s.shuffle && targets.length > 1) while (t === prev) t = pick(targets);
        prev = t;
        group = [t];
      }
      const name = s.any ? s.label : noteName(group[0].midi ?? group[0].pc, S().names);
      card.textContent = name;
      card.style.setProperty('--c', s.any ? '#2b2346' : pcColor(group[0].midi ?? group[0].pc));
      card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
      if (s.hint) ctx.kbd.hint(group, posFingers(group.map((t) => t.midi).filter((m) => m != null)));
      if (r === 0) say(s.text);
      else if (!s.any) say(P.find(spokenName(group[0].midi ?? group[0].pc, S().names)));
      let misses = 0;
      await stepWait(ctx, (done) => {
        ctx.handler = (m, src) => {
          if (group.some((t) => ok(m, t, src))) {
            ctx.good++;
            ctx.kbd.flash(m, 'good');
            fillSlot(ctx, r);
            owlReact(ctx.stage, true);
            audio.sfx('good');
            ctx.handler = null;
            ctx.kbd.hint([]);
            setTimeout(done, 550);
          } else {
            ctx.bad++;
            misses++;
            ctx.kbd.flash(m, 'bad');
            owlReact(ctx.stage, false);
            if (misses === 2) { ctx.kbd.hint(group); setBubble(ctx, P.glowHint); }
          }
        };
      });
    }
    if (!ctx.aborted) await praise(ctx);
  },

  async echo(ctx, s) {
    renderTalk(ctx, s.text, `<div class="echo-row"></div><button class="pill replay">🔁 Послушать ещё раз</button>${progressSlots(s.patterns.length)}`);
    const row = ctx.stage.querySelector('.echo-row');
    await say(s.text);
    for (let p = 0; p < s.patterns.length; p++) {
      const pat = s.patterns[p].map(midiOf);
      let tries = 0;
      for (;;) {
        if (ctx.aborted) return;
        row.innerHTML = pat.map((m) => `<span class="echo-dot" style="--c:${pcColor(m)}">${noteName(m, S().names)}</span>`).join('');
        const dots = [...row.children];
        await setBubble(ctx, P.listen);
        await sleep(200);
        for (let i = 0; i < pat.length; i++) {
          if (ctx.aborted) return;
          audio.playNote(pat[i], 0.45);
          ctx.kbd.demo(pat[i], 420);
          dots[i].classList.add('lit');
          await sleep(600);
        }
        dots.forEach((d) => d.classList.remove('lit'));
        setBubble(ctx, P.yourTurn);
        let pos = 0;
        const fingerMap = s.pos ? positionMap(midiOf(s.pos), 'R') : posFingers([pat[pos]]);
        const hintNext = () => (s.hint || tries > 0) && ctx.kbd.hint([{ midi: pat[pos] }], fingerMap[pat[pos]] ? { [pat[pos]]: fingerMap[pat[pos]] } : {});
        hintNext();
        const res = await stepWait(ctx, (done) => {
          ctx.stage.querySelector('.replay').onclick = () => done('replay');
          ctx.handler = (m, src) => {
            const good = fitsTarget(m, pat[pos], s.exact, src);
            if (good) {
              ctx.kbd.flash(m, 'good');
              dots[pos].classList.add('ok');
              pos++;
              if (pos === pat.length) { ctx.handler = null; ctx.kbd.hint([]); done('ok'); } else hintNext();
            } else {
              ctx.bad++;
              ctx.kbd.flash(m, 'bad');
              ctx.handler = null;
              ctx.kbd.hint([]);
              done('miss');
            }
          };
        });
        if (ctx.aborted) return;
        if (res === 'ok') { ctx.good++; fillSlot(ctx, p); audio.sfx('good'); await praise(ctx); break; }
        if (res === 'miss') {
          tries++;
          owlReact(ctx.stage, false);
          if (tries >= 3) { fillSlot(ctx, p); await say(P.trainLater); break; }
          await say(P.listenAgain);
        }
      }
    }
  },

  async read(ctx, s) {
    const pool = s.notes.map(midiOf);
    renderTalk(ctx, s.text, `<div class="staff-box"></div>${progressSlots(s.count)}`);
    const box = ctx.stage.querySelector('.staff-box');
    say(s.text);
    let prev = null;
    for (let r = 0; r < s.count; r++) {
      if (ctx.aborted) return;
      let t = pick(pool);
      while (t === prev && pool.length > 1) t = pick(pool);
      prev = t;
      const clef = s.clef === 'auto' ? (t < 60 ? 'bass' : 'treble') : s.clef;
      const draw = (labels) => { box.innerHTML = staffSvg([t], { colors: S().colors, labels, nameStyle: S().names, size: 1.3, clef }); };
      draw(false);
      let misses = 0;
      await stepWait(ctx, (done) => {
        ctx.handler = (m, src) => {
          if (fitsTarget(m, t, s.exact, src)) {
            ctx.good++;
            ctx.kbd.flash(m, 'good');
            ctx.kbd.hint([]);
            draw(true);
            fillSlot(ctx, r);
            audio.sfx('good');
            owlReact(ctx.stage, true);
            ctx.handler = null;
            setTimeout(done, 800);
          } else {
            ctx.bad++;
            misses++;
            ctx.kbd.flash(m, 'bad');
            owlReact(ctx.stage, false);
            if (misses === 2) { draw(true); ctx.kbd.hint([{ midi: t }]); }
          }
        };
      });
    }
    if (!ctx.aborted) await praise(ctx);
  },

  async play(ctx, s) {
    const song = s.song ? SONGS.find((x) => x.id === s.song) : null;
    const notes = stepNotes(s, song);
    const mode = s.mode || 'wait';
    const twoHanded = notes.some((n) => n.hand === 'L');
    const [lo, hi] = fitRange(notes, ctx.lo, ctx.hi);
    ctx.kbd.setRange(lo, hi);
    ctx.stage.innerHTML = `<div class="play-head">
        <div class="owl small">🦉</div><div class="bubble small"><p>${fill(s.text)}</p></div>
        <button class="pill listen">👂 Послушать</button><button class="pill go">▶ Играть</button>
      </div>
      <div class="lane-stage"><canvas class="lane"></canvas></div>`;
    const listenBtn = ctx.stage.querySelector('.listen');
    const goBtn = ctx.stage.querySelector('.go');
    let finish;
    const player = new Player({
      canvas: ctx.stage.querySelector('.lane'), keyboard: ctx.kbd, notes,
      bpm: s.bpm || song?.bpm || 90, beats: s.beats || song?.beats || 4, mode,
      view: s.view || 'fall', settings: S(), exact: s.exact ?? twoHanded, anyNote: !!s.anyNote,
      onDone: (res) => finish(res),
    });
    ctx.player = player;
    await say(s.text);
    if (ctx.aborted) return;
    const result = await stepWait(ctx, (done) => {
      const startPlay = () => { listenBtn.disabled = true; goBtn.disabled = true; player.setMode(mode); player.start(); };
      listenBtn.onclick = () => { listenBtn.disabled = true; goBtn.disabled = true; player.setMode('demo'); player.start(); };
      goBtn.onclick = startPlay;
      finish = (res) => {
        if (!res) { listenBtn.disabled = false; goBtn.disabled = false; player.setMode(mode); setBubble(ctx, P.pressPlay); return; }
        done(res);
      };
      ctx.handler = (m, src) => player.input(m, src);
      if (mode === 'wait') startPlay(); // waiting mode starts by itself
    });
    if (ctx.aborted) return;
    ctx.good += result.hits;
    ctx.bad += result.wrong + (result.total - result.hits);
    owlReact(ctx.stage, true);
    audio.sfx('win');
    const again = await stepWait(ctx, (done) => {
      const head = ctx.stage.querySelector('.play-head');
      head.innerHTML = `<div class="owl small happy">🦉</div><div class="mini-stars">${stars(result.stars)}</div>
        <button class="pill again">🔁 Ещё раз</button><button class="pill go">Дальше ▶</button>`;
      say(result.stars === 3 ? P.playedGreat : pick(P.praise));
      head.querySelector('.again').onclick = () => done(true);
      head.querySelector('.go').onclick = () => done(false);
    });
    player.destroy();
    ctx.player = null;
    ctx.kbd.setRange(ctx.lo, ctx.hi);
    if (again && !ctx.aborted) return STEPS.play(ctx, s);
  },
};

function escapeHtml(t) {
  return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

go(store.state.profile.name ? 'home' : 'welcome');

// Offline app: the service worker exists only in the built version (npm run build -> dist/).
if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then((reg) => reg.update()).catch(() => { /* not built: running from source */ });
  // a new version took over: reload once so the new code runs right away
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloaded) { reloaded = true; location.reload(); }
  });
}
