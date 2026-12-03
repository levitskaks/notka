// Music helpers: note parsing, names, colours, staff positions.

export const NAME_STYLES = {
  solfege: ['До', 'До♯', 'Ре', 'Ре♯', 'Ми', 'Фа', 'Фа♯', 'Соль', 'Соль♯', 'Ля', 'Ля♯', 'Си'],
  letters: ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
  czech: ['C', 'Cis', 'D', 'Dis', 'E', 'F', 'Fis', 'G', 'Gis', 'A', 'B', 'H'],
};

// How the speech engine (ru-RU) should pronounce each name.
const SPOKEN = {
  solfege: ['до', 'до диез', 'ре', 'ре диез', 'ми', 'фа', 'фа диез', 'соль', 'соль диез', 'ля', 'ля диез', 'си'],
  letters: ['си', 'си шарп', 'ди', 'ди шарп', 'и', 'эф', 'эф шарп', 'джи', 'джи шарп', 'эй', 'эй шарп', 'би'],
  czech: ['цэ', 'цис', 'дэ', 'дис', 'э', 'эф', 'фис', 'гэ', 'гис', 'а', 'бэ', 'ха'],
};

export const PC_COLORS = [
  '#ff4d6d', '#c9184a', // C  C#
  '#ff8c1a', '#cc6a00', // D  D#
  '#ffc400',            // E
  '#2fbf71', '#1f8a50', // F  F#
  '#22b8e8', '#167fa3', // G  G#
  '#4d6bff', '#3048c9', // A  A#
  '#a259ff',            // B
];

const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11, H: 11 };
const BLACK = new Set([1, 3, 6, 8, 10]);
const LETTER_INDEX = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6]; // sharps sit on the letter below

export const pc = (midi) => ((midi % 12) + 12) % 12;
export const isBlack = (midi) => BLACK.has(pc(midi));
export const pcColor = (midi) => PC_COLORS[pc(midi)];
export const freqOf = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

/** "C#4" -> 61, "Bb3" -> 58, "C" -> pitch class 0 with octave null. */
export function parseNote(str) {
  const m = /^([A-H])([#b]?)(-?\d)?$/.exec(str.trim());
  if (!m) throw new Error(`Bad note: ${str}`);
  let p = LETTER_PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  p = ((p % 12) + 12) % 12;
  if (m[3] === undefined) return { pc: p, midi: null };
  const midi = (Number(m[3]) + 1) * 12 + LETTER_PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return { pc: p, midi };
}

export const midiOf = (str) => parseNote(str).midi;

/** "E4:1 D4 C4:2 | R:1 | C4+E4+G4:2 ..." -> [{midi, start, dur}] (beats). Rests advance time, + joins a chord. */
export function parseSeq(seq) {
  const out = [];
  let t = 0;
  for (const tok of seq.split(/\s+/)) {
    if (!tok || tok === '|') continue;
    const [n, d] = tok.split(':');
    const dur = d ? Number(d) : 1;
    if (!(dur > 0)) throw new Error(`Bad duration in ${tok}`);
    if (n !== 'R') for (const part of n.split('+')) out.push({ midi: midiOf(part), start: t, dur }); // "C4+E4+G4" = chord
    t += dur;
  }
  return out;
}

// Five-finger C positions: right hand thumb on C4, left hand little finger on C3.
export const R_POS = { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 };
export const L_POS = { 48: 5, 50: 4, 52: 3, 53: 2, 55: 1 };

/** Finger numbers: explicit ("1 2 3 1 ...", "-" = none) or the C position when every note fits it. */
export function withFingers(notes, explicit = null) {
  if (explicit) {
    const f = explicit.trim().split(/\s+/);
    return notes.map((n, i) => ({ ...n, finger: f[i] && f[i] !== '-' ? Number(f[i]) : null }));
  }
  const pos = (n) => (n.hand === 'L' ? L_POS : R_POS);
  const ok = notes.every((n) => pos(n)[n.midi]);
  return notes.map((n) => ({ ...n, finger: ok ? pos(n)[n.midi] : null }));
}

/** Five white keys from `startMidi`: right hand fingers 1..5 upwards, left hand 5..1. */
export function positionMap(startMidi, hand = 'R') {
  const map = {};
  let m = startMidi;
  for (let i = 0; i < 5; i++) {
    while (isBlack(m)) m++;
    map[m] = hand === 'L' ? 5 - i : i + 1;
    m++;
  }
  return map;
}

/** Fingers from a hand position: only when every note of that hand fits it. */
export function fingersFromPosition(notes, posMidi) {
  const maps = { R: positionMap(posMidi, 'R'), L: positionMap(posMidi, 'L') };
  const ok = notes.every((n) => maps[n.hand || 'R'][n.midi]);
  return notes.map((n) => ({ ...n, finger: ok ? maps[n.hand || 'R'][n.midi] : null }));
}

/**
 * Notes of a song or exercise for a hand mode:
 * 'R' melody with the right hand, 'L' melody an octave lower with the left hand,
 * 'B' both hands (melody + the `lh` part).
 */
export function buildNotes({ seq, lh, fingers, lhFingers }, mode = 'R') {
  let mel = parseSeq(seq).map((n) => ({ ...n, hand: 'R' }));
  if (mode === 'L') mel = withFingers(mel.map((n) => ({ ...n, midi: n.midi - 12, hand: 'L' })));
  else mel = withFingers(mel, fingers);
  let out = mel;
  if (mode === 'B' && lh) out = mel.concat(withFingers(parseSeq(lh).map((n) => ({ ...n, hand: 'L' })), lhFingers));
  return out.sort((a, b) => a.start - b.start || a.midi - b.midi);
}

export function noteName(midi, style = 'solfege') {
  return (NAME_STYLES[style] || NAME_STYLES.solfege)[pc(midi)];
}

export function spokenName(p, style = 'solfege') {
  return (SPOKEN[style] || SPOKEN.solfege)[pc(p)];
}

/** Steps from the bottom line (treble: E4, bass: G2); one step = line to space. */
export function staffStep(midi, clef = 'treble') {
  const oct = Math.floor(midi / 12) - 1;
  return oct * 7 + LETTER_INDEX[pc(midi)] - (clef === 'bass' ? 18 : 30);
}

/** Replace {C}, {F#} ... tokens in lesson texts with display or spoken names. */
export function fillNames(text, style, spoken = false) {
  return text.replace(/\{([A-H][#b]?)\}/g, (_, n) => {
    const p = parseNote(n).pc;
    return spoken ? spokenName(p, style) : noteName(p, style).toUpperCase();
  });
}

/** True when `played` satisfies target `t` ({midi} or {pc}). */
export function matches(played, target, anyOctave) {
  if (target.midi == null) return pc(played) === target.pc;
  if (played === target.midi) return true;
  return anyOctave && pc(played) === pc(target.midi);
}
