// Songs (public domain melodies) and the lesson course.
// Note format: "E4:1" = note E4 for 1 beat; duration defaults to 1; "R:1" is a rest; "|" marks bars.

export const SONGS = [
  {
    id: 'buns', title: 'Горячие булочки', icon: '🥐', level: 1, bpm: 90, beats: 4,
    lh: 'C3:4 | C3:4 | C3:2 G3:2 | C3:4',
    seq: 'E4 D4 C4:2 | E4 D4 C4:2 | C4:.5 C4:.5 C4:.5 C4:.5 D4:.5 D4:.5 D4:.5 D4:.5 | E4 D4 C4:2',
  },
  {
    id: 'mary', title: 'Мэри и барашек', icon: '🐑', level: 1, bpm: 100, beats: 4,
    lh: 'C3:4 | C3:4 | G3:4 | C3:4 | C3:4 | C3:4 | G3:4 | C3:4',
    seq: 'E4 D4 C4 D4 | E4 E4 E4:2 | D4 D4 D4:2 | E4 G4 G4:2 | E4 D4 C4 D4 | E4 E4 E4 E4 | D4 D4 E4 D4 | C4:4',
  },
  {
    id: 'ode', title: 'Ода к радости', icon: '🎉', level: 2, bpm: 100, beats: 4,
    lh: 'C3:4 | G3:4 | C3:4 | G3:4 | C3:4 | G3:4 | C3:4 | G3:2 C3:2',
    seq: 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:.5 D4:2 | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2',
  },
  {
    id: 'jingle', title: 'Бубенцы', icon: '🔔', level: 2, bpm: 110, beats: 4,
    lh: 'C3:4 | C3:4 | C3:4 | C3:4 | F3:4 | C3:4 | G3:4 | G3:4 | C3:4 | C3:4 | C3:4 | C3:4 | F3:4 | C3:4 | G3:4 | C3:4',
    seq: 'E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 | F4 F4 F4:1.5 F4:.5 | F4 E4 E4 E4:.5 E4:.5 | E4 D4 D4 E4 | D4:2 G4:2 | '
      + 'E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 | F4 F4 F4 F4 | F4 E4 E4 E4:.5 E4:.5 | G4 G4 F4 D4 | C4:4',
  },
  {
    id: 'scale', title: 'Лесенка вверх и вниз', icon: '🪜', level: 2, bpm: 90, beats: 4,
    fingers: '1 2 3 1 2 3 4 5 5 4 3 2 1 3 2 1',
    seq: 'C4 D4 E4 F4 | G4 A4 B4 C5 | C5 B4 A4 G4 | F4 E4 D4 C4',
  },
  {
    id: 'twinkle', title: 'Мерцай, звёздочка', icon: '⭐', level: 2, bpm: 100, beats: 4,
    lh: 'C3:4 | F3:2 C3:2 | F3:2 C3:2 | G3:2 C3:2 | C3:2 F3:2 | C3:2 G3:2 | C3:2 F3:2 | C3:2 G3:2 | C3:4 | F3:2 C3:2 | F3:2 C3:2 | G3:2 C3:2',
    seq: 'C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2 | G4 G4 F4 F4 | E4 E4 D4:2 | G4 G4 F4 F4 | E4 E4 D4:2 | '
      + 'C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2',
  },
  {
    id: 'london', title: 'Лондонский мост', icon: '🌉', level: 2, bpm: 100, beats: 4,
    lh: 'C3:4 | C3:4 | G3:4 | C3:4 | C3:4 | C3:4 | G3:4 | C3:4',
    seq: 'G4:1.5 A4:.5 G4 F4 | E4 F4 G4:2 | D4 E4 F4:2 | E4 F4 G4:2 | G4:1.5 A4:.5 G4 F4 | E4 F4 G4:2 | D4:2 G4:2 | E4 C4:3',
  },
  {
    id: 'frere', title: 'Братец Яков', icon: '😴', level: 3, bpm: 100, beats: 4,
    lh: 'C3:4 | C3:4 | C3:4 | C3:4 | C3:4 | C3:4 | C3:4 | C3:4',
    seq: 'C4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4:2 | E4 F4 G4:2 | G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 | G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 | '
      + 'C4 G3 C4:2 | C4 G3 C4:2',
  },
  {
    id: 'macdonald', title: 'Ферма Макдональда', icon: '🐄', level: 3, bpm: 110, beats: 4,
    lh: 'C3:4 | F3:2 C3:2 | C3:2 G2:2 | C3:4 | C3:4 | F3:2 C3:2 | C3:2 G2:2 | C3:4',
    seq: 'C4 C4 C4 G3 | A3 A3 G3:2 | E4 E4 D4 D4 | C4:3 G3 | C4 C4 C4 G3 | A3 A3 G3:2 | E4 E4 D4 D4 | C4:4',
  },
  {
    id: 'birthday', title: 'С днём рождения', icon: '🎂', level: 3, bpm: 100, beats: 3,
    seq: 'G3:.75 G3:.25 A3 G3 | C4 B3:2 | G3:.75 G3:.25 A3 G3 | D4 C4:2 | G3:.75 G3:.25 G4 E4 | C4 B3 A3 | F4:.75 F4:.25 E4 C4 | D4 C4:2',
  },
  {
    // Leontovych, 1916 (public domain). Simplified: the "bells" motif, moved to A minor so it uses white keys only.
    id: 'shchedryk', title: 'Щедрик', icon: '🐦', level: 2, bpm: 100, beats: 3,
    lh: 'A2:3 | A2:3 | A2:3 | A2:3 | A2:3 | A2:3 | A2:3 | A2:3 | A2:3 | A2:3 | A2:3',
    seq: 'C5 B4:.5 C5:.5 A4 | C5 B4:.5 C5:.5 A4 | C5 B4:.5 C5:.5 A4 | C5 B4:.5 C5:.5 A4 | '
      + 'E5 D5:.5 E5:.5 C5 | E5 D5:.5 E5:.5 C5 | E5 D5:.5 E5:.5 C5 | E5 D5:.5 E5:.5 C5 | '
      + 'C5 B4:.5 C5:.5 A4 | C5 B4:.5 C5:.5 A4 | A4:3',
  },
  {
    // "We Wish You a Merry Christmas", traditional English carol. The leading rest stands in for the pickup bar.
    id: 'merry', title: 'Весёлого Рождества', icon: '🎄', level: 3, bpm: 110, beats: 3,
    lh: 'R:3 | C3:3 | F3:3 | G2:3 | G2:3 | C3:3 | F3:3 | G2:3 | C3:3',
    seq: 'R:2 G3 | C4 C4:.5 D4:.5 C4:.5 B3:.5 | A3 A3 A3 | D4 D4:.5 E4:.5 D4:.5 C4:.5 | B3 G3 G3 | '
      + 'E4 E4:.5 F4:.5 E4:.5 D4:.5 | C4 A3 G3:.5 G3:.5 | A3 D4 B3 | C4:3',
  },
  {
    // An original tune written for Notka in a "magic school" mood (not a film theme).
    id: 'magic', title: 'Волшебная школа', icon: '🧙', level: 2, bpm: 110, beats: 3,
    seq: 'A4 B4 C5 | E5:2 D5 | C5 B4 A4 | B4:3 | A4 B4 C5 | D5:2 E5 | F5 E5 D5 | E5:3 | '
      + 'E5 D5 C5 | D5 C5 B4 | C5 B4 A4 | G4:3 | A4 B4 C5 | E5:2 D5 | B4:1.5 C5:.5 B4 | A4:3',
  },
  // ---- more public-domain songs (folk, classical, carols) ----
  {
    id: 'entchen', title: 'Мои утята', icon: '🦆', level: 1, bpm: 100, beats: 4, // "Alle meine Entchen", German folk
    lh: 'C3:4 | C3:4 | F3:4 | C3:4 | F3:4 | C3:4 | F3:4 | C3:4 | G3:4 | C3:4',
    seq: 'C4 D4 E4 F4 | G4:2 G4:2 | A4 A4 A4 A4 | G4:4 | A4 A4 A4 A4 | G4:4 | F4 F4 F4 F4 | E4:2 E4:2 | D4 D4 D4 D4 | C4:4',
  },
  {
    id: 'hanschen', title: 'Маленький Ганс', icon: '🎒', level: 1, bpm: 100, beats: 4, // "Hänschen klein" / "Lightly Row"
    lh: 'C3:4 | G3:4 | C3:4 | C3:4 | C3:4 | G3:4 | C3:4 | C3:4 | G3:4 | G3:4 | C3:4 | C3:4 | C3:4 | G3:4 | C3:4 | C3:4',
    seq: 'G4 E4 E4:2 | F4 D4 D4:2 | C4 D4 E4 F4 | G4 G4 G4:2 | G4 E4 E4:2 | F4 D4 D4:2 | C4 E4 G4 G4 | C4:4 | '
      + 'D4 D4 D4 D4 | D4 E4 F4:2 | E4 E4 E4 E4 | E4 F4 G4:2 | G4 E4 E4:2 | F4 D4 D4:2 | C4 E4 G4 G4 | C4:4',
  },
  {
    id: 'auclair', title: 'При свете луны', icon: '🌙', level: 1, bpm: 100, beats: 4, // "Au clair de la lune", French folk
    lh: 'C3:4 | C3:2 G2:2 | C3:2 G2:2 | C3:4 | C3:4 | C3:2 G2:2 | C3:2 G2:2 | C3:4 | G2:4 | D3:4 | G2:4 | G2:4 | C3:4 | C3:2 G2:2 | C3:2 G2:2 | C3:4',
    seq: 'C4 C4 C4 D4 | E4:2 D4:2 | C4 E4 D4 D4 | C4:4 | C4 C4 C4 D4 | E4:2 D4:2 | C4 E4 D4 D4 | C4:4 | '
      + 'D4 D4 D4 D4 | A3:2 A3:2 | D4 C4 B3 A3 | G3:4 | C4 C4 C4 D4 | E4:2 D4:2 | C4 E4 D4 D4 | C4:4',
  },
  {
    // "Row, Row, Row Your Boat", 6/8 counted in eighths
    id: 'row', title: 'Плывёт лодочка', icon: '🚣', level: 1, bpm: 200, beats: 6,
    seq: 'C4:3 C4:3 | C4:2 D4:1 E4:3 | E4:2 D4:1 E4:2 F4:1 | G4:6 | C5 C5 C5 G4 G4 G4 | E4 E4 E4 C4 C4 C4 | G4:2 F4:1 E4:2 D4:1 | C4:6',
  },
  {
    id: 'oldman', title: 'Этот старичок', icon: '🐕', level: 2, bpm: 110, beats: 4, // "This Old Man", English folk
    lh: 'C3:4 | C3:4 | F3:2 C3:2 | G3:4 | C3:4 | C3:2 G3:2 | G3:4 | C3:4',
    seq: 'G4 E4 G4:2 | G4 E4 G4:2 | A4 G4 F4 E4 | D4 E4 F4:2 | E4 F4 G4 C4:.5 C4:.5 | C4:.5 C4:.5 C4 D4:.5 E4:.5 F4:.5 G4:.5 | G4 D4 D4 F4 | E4 D4 C4:2',
  },
  {
    id: 'yankee', title: 'Янки Дудл', icon: '🎩', level: 2, bpm: 120, beats: 4, // American folk, 18th century
    lh: 'C3:4 | C3:2 G2:2 | C3:4 | C3:2 G2:2 | C3:4 | F3:2 C3:2 | G2:4 | C3:4',
    seq: 'C4 C4 D4 E4 | C4 E4 D4 G3 | C4 C4 D4 E4 | C4:2 B3:2 | C4 C4 D4 E4 | F4 E4 D4 C4 | B3 G3 A3 B3 | C4:2 C4:2',
  },
  {
    id: 'augustin', title: 'Ах, мой милый Августин', icon: '🎻', level: 2, bpm: 110, beats: 3, // Viennese folk
    seq: 'G4:1.5 A4:.5 G4:.5 F4:.5 | E4 C4 C4 | D4 G3 G3 | E4 C4 C4 | G4:1.5 A4:.5 G4:.5 F4:.5 | E4 C4 C4 | D4 G3 G3 | C4:3',
  },
  {
    id: 'sakura', title: 'Сакура', icon: '🌸', level: 2, bpm: 80, beats: 4, // Japanese folk
    seq: 'A4 A4 B4:2 | A4 A4 B4:2 | A4 B4 C5 B4 | A4 B4:.5 A4:.5 F4:2 | E4 C4 E4 F4 | E4 E4:.5 C4:.5 B3:2 | '
      + 'A4 B4 C5 B4 | A4 B4:.5 A4:.5 F4:2 | E4 C4 E4 F4 | E4 E4:.5 C4:.5 B3:2 | A4 A4 B4:2 | A4 A4 B4:2 | E4 F4 B4:.5 A4:.5 F4 | E4:4',
  },
  {
    id: 'brahms', title: 'Колыбельная Брамса', icon: '🌛', level: 2, bpm: 80, beats: 3, // Brahms, 1868
    lh: 'C3:3 | C3:3 | C3:3 | F3:2 C3 | G2:3 | G2:3 | G2:3 | C3:3',
    seq: 'E4:.5 E4:.5 G4:2 | E4:.5 E4:.5 G4:2 | E4:.5 G4:.5 C5 B4 | A4 A4 G4 | D4:.5 E4:.5 F4 D4 | D4:.5 E4:.5 F4:2 | D4:.5 F4:.5 B4 A4 | G4:.5 B4:.5 C5:2',
  },
  {
    id: 'clementine', title: 'Клементина', icon: '🤠', level: 2, bpm: 110, beats: 3, // American folk
    seq: 'R:2 C4:.5 C4:.5 | C4 G3 E4:.5 E4:.5 | E4 C4 C4:.5 E4:.5 | G4:1.5 G4:.5 F4:.5 E4:.5 | D4:2 D4:.5 E4:.5 | '
      + 'F4 F4 E4:.5 D4:.5 | E4 C4 C4:.5 E4:.5 | D4:1.5 G3:.5 B3:.5 D4:.5 | C4:3',
  },
  {
    id: 'saints', title: 'Когда святые маршируют', icon: '🎺', level: 2, bpm: 120, beats: 4, // spiritual
    lh: 'R:4 | C3:4 | R:4 | C3:4 | R:4 | C3:4 | C3:4 | G2:4 | R:4 | C3:4 | C3:4 | F3:4 | R:4 | C3:4 | G2:4 | C3:4',
    seq: 'R:1 C4 E4 F4 | G4:4 | R:1 C4 E4 F4 | G4:4 | R:1 C4 E4 F4 | G4:2 E4:2 | C4:2 E4:2 | D4:4 | '
      + 'R:1 E4 E4 D4 | C4:3 C4 | E4:2 G4 G4 | F4:4 | R:1 E4 F4 G4 | E4:2 C4:2 | D4:4 | C4:4',
  },
  {
    id: 'deck', title: 'Украсим зал', icon: '🎀', level: 2, bpm: 110, beats: 4, // "Deck the Halls", Welsh carol
    lh: 'C3:4 | C3:4 | G2:4 | C3:4 | C3:4 | C3:4 | G2:4 | C3:4 | C3:4 | C3:4 | F3:2 C3:2 | G2:2 C3:2',
    seq: 'G4:1.5 F4:.5 E4 D4 | C4 D4 E4 C4 | D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 | C4 B3 C4:2 | '
      + 'G4:1.5 F4:.5 E4 D4 | C4 D4 E4 C4 | D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 | C4 B3 C4:2 | '
      + 'G4:1.5 F4:.5 E4 D4 | C4 D4 E4 C4 | A4:.5 A4:.5 A4:.5 A4:.5 G4:1.5 F4:.5 | E4 D4 C4:2',
  },
  {
    // "Silent Night", Gruber 1818; 6/8 counted in eighths
    id: 'silent', title: 'Тихая ночь', icon: '✨', level: 3, bpm: 160, beats: 6,
    seq: 'G4:3 A4:1 G4:2 | E4:6 | G4:3 A4:1 G4:2 | E4:6 | D5:4 D5:2 | B4:6 | C5:4 C5:2 | G4:6 | '
      + 'A4:4 A4:2 | C5:3 B4:1 A4:2 | G4:3 A4:1 G4:2 | E4:6 | A4:4 A4:2 | C5:3 B4:1 A4:2 | G4:3 A4:1 G4:2 | E4:6 | '
      + 'D5:4 D5:2 | F5:3 D5:1 B4:2 | C5:6 | E5:6 | C5:2 G4:2 E4:2 | G4:3 F4:1 D4:2 | C4:6',
  },
  {
    id: 'cucaracha', title: 'Кукарача', icon: '💃', level: 3, bpm: 120, beats: 4, // Mexican folk
    seq: 'C4:.5 C4:.5 C4:.5 F4:1.5 A4 | C4:.5 C4:.5 C4:.5 F4:1.5 A4 | R:1 F4:.5 F4:.5 E4:.5 E4:.5 D4:.5 D4:.5 | C4:4 | '
      + 'C4:.5 C4:.5 C4:.5 E4:1.5 G4 | C4:.5 C4:.5 C4:.5 E4:1.5 G4 | R:1 C5:.5 D5:.5 C5:.5 A#4:.5 A4:.5 G4:.5 | F4:4',
  },
  {
    id: 'mountain', title: 'В пещере горного короля', icon: '🏔️', level: 3, bpm: 90, beats: 4, // Grieg, 1875
    seq: 'A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4 | D#4:.5 B3:.5 D#4 D4:.5 A#3:.5 D4 | '
      + 'A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4:.5 A4:.5 | G4:.5 E4:.5 C4:.5 E4:.5 G4:2',
  },
  {
    id: 'serenade', title: 'Маленькая ночная серенада', icon: '🌌', level: 3, bpm: 100, beats: 4, // Mozart, 1787
    seq: 'G4 R:.5 D4:.5 G4 R:.5 D4:.5 | G4:.5 D4:.5 G4:.5 B4:.5 D5:2 | C5 R:.5 A4:.5 C5 R:.5 A4:.5 | C5:.5 A4:.5 F#4:.5 A4:.5 D4:2',
  },
  {
    id: 'minuet', title: 'Менуэт', icon: '👑', level: 3, bpm: 100, beats: 3, // Minuet in G (Petzold, from Bach's notebook)
    seq: 'D5 G4:.5 A4:.5 B4:.5 C5:.5 | D5 G4 G4 | E5 C5:.5 D5:.5 E5:.5 F#5:.5 | G5 G4 G4 | C5 D5:.5 C5:.5 B4:.5 A4:.5 | '
      + 'B4 C5:.5 B4:.5 A4:.5 G4:.5 | F#4 G4:.5 A4:.5 B4:.5 G4:.5 | A4:3 | D5 G4:.5 A4:.5 B4:.5 C5:.5 | D5 G4 G4 | '
      + 'E5 C5:.5 D5:.5 E5:.5 F#5:.5 | G5 G4 G4 | C5 D5:.5 C5:.5 B4:.5 A4:.5 | B4 C5:.5 B4:.5 A4:.5 G4:.5 | A4 B4:.5 A4:.5 G4:.5 F#4:.5 | G4:3',
  },
  {
    // "Für Elise", Beethoven; 3/8 counted in sixteenths
    id: 'elise', title: 'К Элизе', icon: '💌', level: 3, bpm: 260, beats: 6,
    seq: 'R:4 E5 D#5 | E5 D#5 E5 B4 D5 C5 | A4:2 R:1 C4 E4 A4 | B4:2 R:1 E4 G#4 B4 | C5:2 R:1 E4 E5 D#5 | '
      + 'E5 D#5 E5 B4 D5 C5 | A4:2 R:1 C4 E4 A4 | B4:2 R:1 E4 C5 B4 | A4:6',
  },
  // ---- added 2026-12-01: more public-domain melodies ----
  {
    id: 'rain', title: 'Дождик, уходи', icon: '🌧️', level: 1, bpm: 100, beats: 4, // children's chant "Rain, rain, go away"
    lh: 'C3:4 | C3:4 | C3:2 F3:2 | C3:4',
    seq: 'G4 E4 G4:2 | G4 E4 G4:2 | G4 G4 E4 A4 | G4 G4 E4:2',
  },
  {
    id: 'bigben', title: 'Часы Биг-Бен', icon: '🕰️', level: 1, bpm: 80, beats: 3, // Westminster chimes, 1793
    lh: 'C3:3 | G2:3 | G2:3 | C3:3 | C3:3 | G2:3 | G2:3 | C3:3',
    seq: 'E4 C4 D4 | G3:3 | G3 D4 E4 | C4:3 | E4 D4 C4 | G3:3 | G3 D4 E4 | C4:3',
  },
  {
    id: 'alouette', title: 'Жаворонок', icon: '🐤', level: 1, bpm: 100, beats: 4, // "Alouette", French-Canadian folk
    lh: 'C3:4 | C3:2 G2:2 | C3:4 | G2:2 C3:2',
    seq: 'C4:1.5 D4:.5 E4 E4 | D4:.5 C4:.5 D4:.5 E4:.5 C4 G3 | C4:1.5 D4:.5 E4 E4 | D4:.5 C4:.5 D4:.5 E4:.5 C4:2',
  },
  {
    id: 'largo', title: 'Ларго «Новый свет»', icon: '🏡', level: 1, bpm: 70, beats: 4, // Dvořák, Symphony No. 9 (1893)
    seq: 'E4 G4 G4:2 | E4 D4 C4:2 | D4 E4 G4 E4 | D4:4 | E4 G4 G4:2 | E4 D4 C4:2 | D4 E4 D4 C4 | C4:4',
    lh: 'C3:4 | C3:2 G3:2 | G3:4 | G3:4 | C3:4 | C3:2 G3:2 | G3:4 | C3:4',
  },
  {
    // "Itsy Bitsy Spider", 6/8 counted in eighths
    id: 'spider', title: 'Паучок', icon: '🕷️', level: 2, bpm: 200, beats: 6,
    seq: 'R:5 G3 | C4:2 C4 C4:2 D4 | E4:3 E4:2 E4 | D4:2 C4 D4:2 E4 | C4:6 | E4:3 E4:2 F4 | G4:3 G4:3 | F4:2 E4 F4:2 G4 | E4:6 | '
      + 'C4:3 C4:2 D4 | E4:3 E4:3 | D4:2 C4 D4:2 E4 | C4:3 R:1 G3 G3 | C4:2 C4 C4:2 D4 | E4:3 E4:2 E4 | D4:2 C4 D4:2 E4 | C4:6',
  },
  {
    id: 'wenceslas', title: 'Добрый король Вацлав', icon: '👑', level: 2, bpm: 110, beats: 4, // English carol (1853)
    lh: 'C3:4 | C3:2 G2:2 | F3:2 G2:2 | C3:4 | C3:4 | C3:2 G2:2 | F3:2 G2:2 | C3:4 | C3:2 G2:2 | C3:4 | F3:2 G2:2 | C3:4',
    seq: 'C4 C4 C4 D4 | C4 C4 G3:2 | A3 G3 A3 B3 | C4:2 C4:2 | C4 C4 C4 D4 | C4 C4 G3:2 | A3 G3 A3 B3 | C4:2 C4:2 | '
      + 'G4 F4 E4 D4 | E4 D4 C4:2 | A3 G3 A3 B3 | C4:2 C4:2',
  },
  {
    id: 'surprise', title: 'Сюрприз', icon: '🥁', level: 2, bpm: 90, beats: 4, // Haydn, Symphony No. 94 (1791)
    lh: 'C3:4 | G2:4 | C3:4 | F3:1 G2:1 C3:2',
    seq: 'C4:.5 C4:.5 E4:.5 E4:.5 G4:.5 G4:.5 E4 | F4:.5 F4:.5 D4:.5 D4:.5 B3:.5 B3:.5 G3 | '
      + 'C4:.5 C4:.5 E4:.5 E4:.5 G4:.5 G4:.5 C5 | A4:.5 F4:.5 D4:.5 B3:.5 C4:2',
  },
  {
    // Grieg, "Morning Mood" from Peer Gynt (1875); 6/8 counted in eighths
    id: 'morning', title: 'Утро', icon: '🌅', level: 2, bpm: 180, beats: 6,
    seq: 'G4:2 E4 D4 C4 D4 | E4:2 G4 E4 D4 C4 | D4 E4 D4 E4 G4 E4 | G4 A4 E4 A4 G4 E4 | D4:2 C4:4',
  },
  {
    id: 'vltava', title: 'Влтава', icon: '🌊', level: 2, bpm: 90, beats: 4, // Smetana, "Má vlast" (1874), main theme in A minor
    lh: 'A2:4 | A2:4 | D3:4 | A2:4 | D3:4 | A2:4 | E3:4 | A2:4',
    seq: 'A4 B4 C5 D5 | E5:2 E5:2 | F5:2 F5:2 | E5:4 | D5:2 D5:2 | C5:4 | B4:2 B4:2 | A4:4',
  },
  {
    id: 'joy', title: 'Радуйся, мир', icon: '🌍', level: 2, bpm: 90, beats: 4, // "Joy to the World" (1839)
    lh: 'C3:4 | C3:2 G2:2 | C3:2 G2:2 | C3:4 | F3:4 | G3:4 | C3:4',
    seq: 'C5:2 B4:1.5 A4:.5 | G4:3 F4 | E4:2 D4:2 | C4:3 G4 | A4:3 A4 | B4:3 B4 | C5:4',
  },
  {
    // "Korobeiniki", Russian folk song (1860s)
    id: 'korobeiniki', title: 'Коробейники', icon: '🧺', level: 3, bpm: 110, beats: 4,
    seq: 'E5 B4:.5 C5:.5 D5 C5:.5 B4:.5 | A4 A4:.5 C5:.5 E5 D5:.5 C5:.5 | B4:1.5 C5:.5 D5 E5 | C5 A4 A4:2 | '
      + 'R:.5 D5 F5:.5 A5 G5:.5 F5:.5 | E5:1.5 C5:.5 E5 D5:.5 C5:.5 | B4 B4:.5 C5:.5 D5 E5 | C5 A4 A4:2',
  },
  {
    // Bach, Prelude in C major BWV 846 (1722): the right-hand broken chords of the first bars
    id: 'prelude', title: 'Прелюдия До мажор', icon: '🕯️', level: 3, bpm: 60, beats: 4,
    seq: 'C4:.5 E4:.5 G4:.5 C5:.5 E5:.5 G4:.5 C5:.5 E5:.5 | C4:.5 E4:.5 G4:.5 C5:.5 E5:.5 G4:.5 C5:.5 E5:.5 | '
      + 'C4:.5 D4:.5 A4:.5 D5:.5 F5:.5 A4:.5 D5:.5 F5:.5 | C4:.5 D4:.5 A4:.5 D5:.5 F5:.5 A4:.5 D5:.5 F5:.5 | '
      + 'B3:.5 D4:.5 G4:.5 D5:.5 F5:.5 G4:.5 D5:.5 F5:.5 | B3:.5 D4:.5 G4:.5 D5:.5 F5:.5 G4:.5 D5:.5 F5:.5 | '
      + 'C4:.5 E4:.5 G4:.5 C5:.5 E5:.5 G4:.5 C5:.5 E5:.5 | C4:.5 E4:.5 G4:.5 C5:.5 E5:.5 G4:.5 C5:.5 E5:.5',
  },
  {
    id: 'blackbuns', title: 'Булочки на чёрных клавишах', icon: '🍫', level: 3, bpm: 90, beats: 4,
    seq: 'A#4 G#4 F#4:2 | A#4 G#4 F#4:2 | F#4:.5 F#4:.5 F#4:.5 F#4:.5 G#4:.5 G#4:.5 G#4:.5 G#4:.5 | A#4 G#4 F#4:2',
  },
];

// Step types: talk, free, highlow, find, echo, read, play.
// {C}-style tokens become note names in the chosen naming style.
export const LESSONS = [
  {
    id: 'hello', title: 'Привет, пианино!', icon: '🎹', range: ['C3', 'E5'],
    steps: [
      { type: 'talk', text: 'Привет! Я сова Нота. Я научу тебя играть на пианино!' },
      { type: 'free', text: 'Нажимай на любые клавиши — послушай, как они звучат!', count: 10 },
      { type: 'talk', text: 'Слева живут низкие звуки — толстые, как слон 🐘. Справа — высокие и тонкие, как птичка 🐦.' },
      { type: 'highlow', text: 'Послушай звук. Кто это — слон или птичка?', rounds: 4 },
      { type: 'talk', text: 'Посмотри на чёрные клавиши. Они живут группами: по две и по три!', showGroups: true },
      { type: 'find', text: 'Нажми чёрную клавишу из группы «две»', label: '⚫⚫', targets: ['C#', 'D#'], any: true, count: 3, hint: true },
      { type: 'find', text: 'А теперь — из группы «три»', label: '⚫⚫⚫', targets: ['F#', 'G#', 'A#'], any: true, count: 3, hint: true },
    ],
  },
  {
    id: 'do', title: 'Нота {C}', icon: '🏠',
    steps: [
      { type: 'talk', text: 'Знакомься: это {C}! Она живёт слева от двух чёрных клавиш — как домик у двух ёлочек 🌲🌲.', show: ['C'] },
      { type: 'find', text: 'Найди {C}', targets: ['C'], count: 3, hint: true },
      { type: 'find', text: 'Найди {C} без подсказки!', targets: ['C'], count: 3, hint: false },
      { type: 'echo', text: 'Повтори за мной!', patterns: [['C4'], ['C4', 'C4'], ['C4', 'C4', 'C4']], hint: true },
      { type: 'play', text: 'Нажимай {C}, когда нотка долетит до клавиш!', notes: 'C4 C4 C4:2 | C4 C4 C4:2', bpm: 80 },
    ],
  },
  {
    id: 'remi', title: '{D} и {E}', icon: '🐞',
    steps: [
      { type: 'talk', text: 'Справа от {C} живёт {D} — между двумя чёрными клавишами. А за ней — {E}.', show: ['C4', 'D4', 'E4'] },
      { type: 'find', text: 'Найди {D}', targets: ['D'], count: 3, hint: true },
      { type: 'find', text: 'Найди {E}', targets: ['E'], count: 3, hint: true },
      { type: 'find', text: 'Найди ноту, которую я назову!', targets: ['C', 'D', 'E'], count: 6, hint: false, shuffle: true },
      { type: 'echo', text: 'Повтори мелодию!', patterns: [['C4', 'D4', 'E4'], ['E4', 'D4', 'C4'], ['C4', 'E4', 'D4'], ['E4', 'E4', 'C4']], hint: true },
      { type: 'play', text: 'Твоя первая песенка — «Горячие булочки»!', song: 'buns' },
    ],
  },
  {
    id: 'fasol', title: '{F} и {G}', icon: '🐸',
    steps: [
      { type: 'talk', text: 'Слева от трёх чёрных клавиш живёт {F}, а рядом с ней — {G}.', show: ['F4', 'G4'] },
      { type: 'find', text: 'Найди {F}', targets: ['F'], count: 3, hint: true },
      { type: 'find', text: 'Найди {G}', targets: ['G'], count: 3, hint: true },
      { type: 'find', text: 'Найди ноту, которую я назову!', targets: ['C', 'D', 'E', 'F', 'G'], count: 6, hint: false, shuffle: true },
      {
        type: 'talk', fingers: true, show: ['C4', 'D4', 'E4', 'F4', 'G4'],
        text: 'Поставь пальчики правой руки: большой — на {C}, указательный — на {D}, средний — на {E}, безымянный — на {F}, мизинчик — на {G}. Цифры подскажут, каким пальчиком играть!',
      },
      { type: 'echo', text: 'Повтори за мной!', patterns: [['C4', 'D4', 'E4', 'F4', 'G4'], ['G4', 'F4', 'E4', 'D4', 'C4'], ['C4', 'E4', 'G4'], ['G4', 'E4', 'C4']], hint: true },
      { type: 'play', text: 'Песенка «Мэри и барашек»!', song: 'mary' },
    ],
  },
  {
    id: 'ode', title: 'Пять пальчиков', icon: '✋',
    steps: [
      { type: 'talk', text: 'Пальчики стоят на {C}, {D}, {E}, {F}, {G}. Сейчас сыграем настоящую музыку композитора Бетховена!', show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: true },
      { type: 'echo', text: 'Сначала по кусочкам. Повтори!', patterns: [['E4', 'E4', 'F4', 'G4'], ['G4', 'F4', 'E4', 'D4'], ['C4', 'C4', 'D4', 'E4'], ['E4', 'D4', 'D4']], hint: true },
      { type: 'play', text: 'А теперь целиком — «Ода к радости»!', song: 'ode' },
    ],
  },
  {
    id: 'lasi', title: '{A}, {B} и снова {C}', icon: '🌈',
    steps: [
      { type: 'talk', text: 'За {G} живут {A} и {B}. А после {B} снова начинается {C} — только повыше!', show: ['G4', 'A4', 'B4', 'C5'] },
      { type: 'find', text: 'Найди {A}', targets: ['A'], count: 3, hint: true },
      { type: 'find', text: 'Найди {B}', targets: ['B'], count: 3, hint: true },
      { type: 'play', text: 'Поднимемся по лесенке и спустимся обратно!', song: 'scale' },
      { type: 'play', text: 'Песенка «Мерцай, звёздочка»!', song: 'twinkle' },
    ],
  },
  {
    id: 'staff', title: 'Ноты на линеечках', icon: '🎼',
    steps: [
      { type: 'talk', text: 'Музыку записывают на пяти линеечках. Чем выше нотка сидит, тем выше звук!', staff: ['C4', 'E4', 'G4'] },
      { type: 'talk', text: 'Нота {C} сидит под линеечками на своей маленькой чёрточке. {D} висит прямо под ними.', staff: ['C4', 'D4'] },
      { type: 'read', text: 'Какая это нота? Сыграй её!', notes: ['C4', 'D4', 'E4'], count: 6 },
      { type: 'read', text: 'Сыграй ноту с линеечек!', notes: ['C4', 'D4', 'E4', 'F4', 'G4'], count: 8 },
      { type: 'play', text: 'Сыграй песенку по нотам!', song: 'mary', view: 'staff' },
    ],
  },
  {
    id: 'rhythm', title: 'Долгие и короткие', icon: '🥁',
    steps: [
      { type: 'talk', text: 'Ноты бывают долгие и короткие. Длинная полоска — держи клавишу подольше!' },
      { type: 'talk', text: 'Теперь музыка не будет ждать. Слушай щелчки — тик, тик, тик — и нажимай, когда нотка коснётся клавиш.' },
      { type: 'play', text: 'Играем в ритме!', song: 'buns', mode: 'rhythm', bpm: 70 },
      { type: 'play', text: 'Весёлые «Бубенцы»!', song: 'jingle', mode: 'rhythm', bpm: 80 },
    ],
  },
  {
    id: 'low', title: 'Соседи снизу', icon: '🐻', range: ['F3', 'E5'],
    steps: [
      { type: 'talk', text: 'Слева от {C} тоже живут ноты: {B}, {A} и {G}. Они пониже — как голос медведя 🐻.', show: ['G3', 'A3', 'B3'] },
      { type: 'find', text: 'Найди низкую {G}', targets: ['G3'], exact: true, count: 3, hint: true },
      { type: 'echo', text: 'Повтори за мной!', patterns: [['C4', 'G3'], ['G3', 'A3', 'B3', 'C4'], ['C4', 'B3', 'A3', 'G3']], hint: true, exact: true },
      { type: 'play', text: '«Ферма Макдональда»!', song: 'macdonald' },
      { type: 'play', text: 'А теперь — «С днём рождения»!', song: 'birthday' },
    ],
  },
  {
    id: 'black', title: 'Чёрные клавиши', icon: '🍫',
    steps: [
      { type: 'talk', text: 'Чёрные клавиши — тоже ноты! Вот {F#}, {G#} и {A#}. Значок ♯ значит «чуть выше».', show: ['F#4', 'G#4', 'A#4'] },
      { type: 'find', text: 'Найди {F#}', targets: ['F#'], count: 3, hint: true },
      { type: 'find', text: 'Найди {A#}', targets: ['A#'], count: 3, hint: true },
      { type: 'play', text: '«Булочки» на чёрных клавишах!', song: 'blackbuns' },
    ],
  },
  {
    id: 'friends', title: 'Песенки-друзья', icon: '🎵', range: ['F3', 'E5'],
    steps: [
      { type: 'talk', text: 'Ты уже знаешь все белые клавиши! Сыграем любимые песенки.' },
      { type: 'play', text: '«Братец Яков»!', song: 'frere' },
      { type: 'play', text: '«Лондонский мост»!', song: 'london' },
    ],
  },
  {
    id: 'left', title: 'Левая рука', icon: '🫲', range: ['C3', 'G4'],
    steps: [
      {
        type: 'talk', show: ['C3', 'D3', 'E3', 'F3', 'G3'], fingersLeft: true,
        text: 'Теперь поиграет левая рука! Её пальчики тоже считаем от большого: большой — один, мизинчик — пять. Мизинчик ставим на нижнюю {C}, а большой пальчик — на {G}.',
      },
      { type: 'find', text: 'Найди нижнюю {C} для мизинчика', targets: ['C3'], exact: true, count: 3, hint: true },
      { type: 'find', text: 'А теперь {G} для большого пальчика', targets: ['G3'], exact: true, count: 3, hint: true },
      { type: 'echo', text: 'Повтори левой рукой!', patterns: [['C3', 'D3', 'E3'], ['E3', 'D3', 'C3'], ['C3', 'E3', 'G3'], ['G3', 'F3', 'E3', 'D3', 'C3']], hint: true, exact: true },
      { type: 'play', text: '«Горячие булочки» — левой рукой!', song: 'buns', hand: 'L' },
    ],
  },
  {
    id: 'leftsongs', title: 'Левая рука поёт', icon: '🐘', range: ['C3', 'G4'],
    steps: [
      { type: 'talk', text: 'Левая рука играет низко и мягко, как большой слон 🐘. Сыграем знакомые песенки пониже!', show: ['C3', 'D3', 'E3', 'F3', 'G3'], fingersLeft: true },
      { type: 'play', text: '«Мэри и барашек» левой рукой!', song: 'mary', hand: 'L' },
      { type: 'play', text: '«Ода к радости» левой рукой!', song: 'ode', hand: 'L' },
    ],
  },
  {
    id: 'bassclef', title: 'Басовый ключ', icon: '🗝️', range: ['C3', 'G4'],
    steps: [
      { type: 'talk', text: 'У левой руки свой ключ — басовый. Он похож на ушко с двумя точками. Между точками живёт нота {F}.', staff: ['F3'], clef: 'bass' },
      { type: 'talk', text: 'Нижняя {C} сидит во втором окошке снизу, а {G} — в самом верхнем окошке.', staff: ['C3', 'G3'], clef: 'bass' },
      { type: 'read', text: 'Какая это нота? Сыграй её левой рукой!', notes: ['C3', 'E3', 'G3'], count: 6, clef: 'bass', exact: true },
      { type: 'read', text: 'Сыграй ноту из басового ключа!', notes: ['C3', 'D3', 'E3', 'F3', 'G3'], count: 8, clef: 'bass', exact: true },
      { type: 'play', text: 'Сыграй «Булочки» по нотам левой рукой!', song: 'buns', hand: 'L', view: 'staff' },
    ],
  },
  {
    id: 'turns', title: 'Руки по очереди', icon: '🤝', range: ['C3', 'G4'],
    steps: [
      { type: 'talk', text: 'Теперь руки играют по очереди: правая спрашивает, а левая отвечает, как эхо. Правая рука — на средней {C}, левая — на нижней {C}.', show: ['C3', 'C4'] },
      { type: 'echo', text: 'Повтори: сначала правая, потом левая!', patterns: [['E4', 'D4', 'C4', 'E3', 'D3', 'C3'], ['C4', 'E4', 'G4', 'C3', 'E3', 'G3']], hint: true, exact: true },
      {
        type: 'play', text: 'Булочки с эхом!', hands: 'split',
        notes: 'E4 D4 C4:2 | E3 D3 C3:2 | E4 D4 C4:2 | E3 D3 C3:2 | C4:.5 C4:.5 C4:.5 C4:.5 C3:.5 C3:.5 C3:.5 C3:.5 | D4:.5 D4:.5 D4:.5 D4:.5 D3:.5 D3:.5 D3:.5 D3:.5 | E4 D4 C4:2 | E3 D3 C3:2',
      },
      {
        type: 'play', text: '«Ода к радости»: начинает правая, заканчивает левая!', hands: 'split',
        notes: 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:.5 D4:2 | E3 E3 F3 G3 | G3 F3 E3 D3 | C3 C3 D3 E3 | D3:1.5 C3:.5 C3:2',
      },
    ],
  },
  {
    id: 'together', title: 'Руки вместе', icon: '🙌', range: ['C3', 'G4'],
    steps: [
      { type: 'talk', text: 'А теперь руки играют вместе! Когда падают две нотки сразу — нажми обе клавиши одновременно.', show: ['C3', 'C4'] },
      { type: 'play', text: 'Нажимай две ноты вместе!', notes: 'C4 D4 E4 F4 | G4:4 | G4 F4 E4 D4 | C4:4', lh: 'C3 D3 E3 F3 | G3:4 | G3 F3 E3 D3 | C3:4' },
      { type: 'talk', text: 'Левая рука может держать долгую ноту, пока правая играет мелодию.' },
      { type: 'play', text: 'Долгий бас и мелодия!', notes: 'C4 D4 E4 F4 | G4 F4 E4 D4 | C4:4', lh: 'C3:4 | G3:4 | C3:4' },
    ],
  },
  {
    id: 'together2', title: 'Песенки двумя руками', icon: '🎶', range: ['C3', 'G4'],
    steps: [
      { type: 'talk', text: 'Ты играешь двумя руками — как настоящий пианист! Левая рука играет бас, правая — мелодию.' },
      { type: 'play', text: '«Горячие булочки» двумя руками!', song: 'buns', hand: 'B' },
      { type: 'play', text: '«Мэри и барашек» двумя руками!', song: 'mary', hand: 'B' },
    ],
  },
  {
    id: 'together3', title: 'Звёздочка двумя руками', icon: '🌟', range: ['C3', 'G4'],
    steps: [
      { type: 'play', text: '«Мерцай, звёздочка» двумя руками!', song: 'twinkle', hand: 'B' },
      { type: 'play', text: 'И «Ода к радости» двумя руками!', song: 'ode', hand: 'B' },
    ],
  },
  {
    id: 'together4', title: 'Ещё песенки двумя руками', icon: '🎼', range: ['G2', 'G4'],
    steps: [
      { type: 'talk', text: 'Левая рука умеет играть и совсем низкие ноты — ниже нижней {C}. Сыграем ещё песенки двумя руками!' },
      { type: 'play', text: '«Лондонский мост» двумя руками!', song: 'london', hand: 'B' },
      { type: 'play', text: '«Жаворонок» двумя руками!', song: 'alouette', hand: 'B' },
      { type: 'play', text: '«Братец Яков» двумя руками!', song: 'frere', hand: 'B' },
    ],
  },
  // ---- Rhythm ----
  {
    id: 'r-quarter', title: 'Четверти и половинки', icon: '⏱️',
    steps: [
      { type: 'talk', text: 'У нот бывает разная длина. Четвертная нота — один счёт, половинная — два счёта, целая — четыре!', durations: true },
      { type: 'talk', text: 'Сейчас нажимай любую клавишу точно в ритм. Длинная полоска — держи подольше!' },
      { type: 'play', text: 'Раз, два, три, четыре!', notes: 'C4 C4 C4 C4 | C4:2 C4:2 | C4 C4 C4:2 | C4:4', mode: 'rhythm', bpm: 70, anyNote: true },
      { type: 'play', text: 'А теперь чуть сложнее!', notes: 'C4:2 C4 C4 | C4:2 C4:2 | C4 C4 C4 C4 | C4:4', mode: 'rhythm', bpm: 70, anyNote: true },
    ],
  },
  {
    id: 'r-eighth', title: 'Восьмые и паузы', icon: '🐇',
    steps: [
      { type: 'talk', text: 'Восьмые ноты бегут парами, быстро-быстро: ти-ти. Две восьмые — как одна четверть.', durations: true },
      { type: 'talk', text: 'Пауза — это тишина. Когда пауза, ничего не нажимай, просто считай про себя.' },
      { type: 'play', text: 'Та, та, ти-ти, та!', notes: 'C4 C4 C4:.5 C4:.5 C4 | C4:.5 C4:.5 C4:.5 C4:.5 C4:2 | C4 R:1 C4 R:1 | C4:.5 C4:.5 C4 C4:2', mode: 'rhythm', bpm: 66, anyNote: true },
      { type: 'play', text: 'Песенка в ритме — «Этот старичок»!', song: 'oldman', mode: 'rhythm', bpm: 80 },
    ],
  },
  {
    id: 'r-waltz', title: 'Вальс на три', icon: '💃',
    steps: [
      { type: 'talk', text: 'В вальсе считаем на три: раз-два-три, раз-два-три. Первый счёт — самый сильный!' },
      { type: 'play', text: 'Раз-два-три!', notes: 'C4:2 C4 | C4:2 C4 | C4 C4 C4 | C4:3', mode: 'rhythm', bpm: 80, beats: 3, anyNote: true },
      { type: 'play', text: 'Вальс «Ах, мой милый Августин»!', song: 'augustin', mode: 'rhythm', bpm: 80 },
    ],
  },
  // ---- Hand positions ----
  {
    id: 'p-sol', title: 'Позиция {G}', icon: '🎈', range: ['C4', 'G5'],
    steps: [
      { type: 'talk', text: 'Рука может переехать! Поставь большой пальчик правой руки на {G}, а остальные — на {A}, {B}, {C} и {D}.', show: ['G4', 'A4', 'B4', 'C5', 'D5'], fingersPos: 'G4' },
      { type: 'find', text: 'Найди {G} для большого пальчика', targets: ['G4'], exact: true, count: 3, hint: true },
      { type: 'echo', text: 'Повтори в новой позиции!', patterns: [['G4', 'A4', 'B4'], ['B4', 'A4', 'G4'], ['G4', 'B4', 'D5'], ['D5', 'C5', 'B4', 'A4', 'G4']], hint: true, pos: 'G4' },
      { type: 'play', text: '«Ода к радости» в позиции {G}!', song: 'ode', transpose: 7, pos: 'G4' },
    ],
  },
  {
    id: 'p-la', title: 'Позиция {A}', icon: '🌧️', range: ['C4', 'G5'],
    steps: [
      { type: 'talk', text: 'Поставь большой пальчик на {A}. Ноты {A}, {B}, {C}, {D}, {E} звучат немного грустно и таинственно.', show: ['A4', 'B4', 'C5', 'D5', 'E5'], fingersPos: 'A4' },
      { type: 'echo', text: 'Повтори таинственную мелодию!', patterns: [['A4', 'B4', 'C5'], ['C5', 'B4', 'A4'], ['A4', 'C5', 'E5'], ['E5', 'D5', 'C5', 'B4', 'A4']], hint: true, pos: 'A4' },
      { type: 'play', text: '«Щедрик» в позиции {A}!', song: 'shchedryk', pos: 'A4' },
    ],
  },
  {
    id: 'p-move', title: 'Рука переезжает', icon: '🚗', range: ['C4', 'G5'],
    steps: [
      { type: 'talk', text: 'Сначала играем в позиции {C}, а потом рука переезжает в позицию {G}. Большой пальчик ведёт руку!', show: ['C4', 'G4'] },
      { type: 'play', text: 'Туда и обратно!', notes: 'C4 D4 E4 F4 | G4:4 | G4 A4 B4 C5 | D5:4 | D5 C5 B4 A4 | G4:4 | G4 F4 E4 D4 | C4:4', fingers: '1 2 3 4 5 1 2 3 4 5 5 4 3 2 1 5 4 3 2 1' },
      { type: 'play', text: '«Лондонский мост»!', song: 'london' },
    ],
  },
  {
    id: 'p-highc', title: 'До верхней {C}', icon: '🏔️', range: ['C4', 'G5'],
    steps: [
      { type: 'talk', text: 'Чтобы дойти до верхней {C}, большой пальчик ныряет под ладошку после {E}. Так играют гамму!', show: ['C4', 'C5'] },
      { type: 'play', text: 'Гамма вверх и вниз!', song: 'scale' },
      { type: 'play', text: '«Мерцай, звёздочка»!', song: 'twinkle' },
    ],
  },
  // ---- Chords and accompaniment ----
  {
    id: 'c-do', title: 'Аккорд {C}', icon: '🎂', range: ['C3', 'G5'],
    steps: [
      { type: 'talk', text: 'Аккорд — это несколько нот вместе. {C}, {E} и {G} вместе — весёлый аккорд {C} мажор! Нажми их первым, третьим и пятым пальчиками.', show: ['C4', 'E4', 'G4'], fingers: true },
      { type: 'play', text: 'Нажимай три ноты вместе!', notes: 'C4+E4+G4:4 | C4+E4+G4:2 C4+E4+G4:2 | C4+E4+G4 C4+E4+G4 C4+E4+G4:2 | C4+E4+G4:4', exact: true },
      { type: 'play', text: 'Аккорд по одной нотке!', notes: 'C4 E4 G4 E4 | C4 E4 G4:2 | G4 E4 C4 E4 | C4+E4+G4:4', exact: true },
    ],
  },
  {
    id: 'c-mood', title: 'Весёлый и грустный', icon: '🎭', range: ['C3', 'G5'],
    steps: [
      { type: 'talk', text: 'Аккорды бывают весёлые — мажорные, и грустные — минорные. {A}, {C} и {E} вместе — грустный аккорд {A} минор.', show: ['A3', 'C4', 'E4'] },
      { type: 'quiz', kind: 'mood', text: 'Послушай аккорд. Он весёлый или грустный?', rounds: 6 },
      { type: 'play', text: 'Весёлый, грустный, весёлый, грустный!', notes: 'C4+E4+G4:4 | A3+C4+E4:4 | C4+E4+G4:4 | A3+C4+E4:4', exact: true },
    ],
  },
  {
    id: 'c-three', title: 'Три главных аккорда', icon: '👑', range: ['B2', 'G4'],
    steps: [
      { type: 'talk', text: 'Левая рука умеет играть три главных аккорда: {C}, {F} и {G}. С ними можно сыграть очень много песенок!', show: ['C3', 'E3', 'G3'] },
      { type: 'play', text: 'Аккорд {C}: {C}, {E}, {G}.', notes: 'C3+E3+G3:4 | C3+E3+G3:4', hands: 'L', fingers: '5 3 1 5 3 1', exact: true },
      { type: 'play', text: 'Аккорд {F}: {C}, {F}, {A}.', notes: 'C3+F3+A3:4 | C3+F3+A3:4', hands: 'L', fingers: '5 2 1 5 2 1', exact: true },
      { type: 'play', text: 'Аккорд {G}: {B}, {D}, {G}.', notes: 'B2+D3+G3:4 | B2+D3+G3:4', hands: 'L', fingers: '5 3 1 5 3 1', exact: true },
      { type: 'play', text: 'Все три по очереди!', notes: 'C3+E3+G3:4 | C3+F3+A3:4 | B2+D3+G3:4 | C3+E3+G3:4', hands: 'L', fingers: '5 3 1 5 2 1 5 3 1 5 3 1', exact: true },
    ],
  },
  {
    id: 'c-accomp', title: 'Аккомпанемент', icon: '🎤', range: ['B2', 'G4'],
    steps: [
      { type: 'talk', text: 'Правая рука поёт мелодию, а левая играет аккорды — это называется аккомпанемент. Так играют настоящие пианисты!' },
      { type: 'play', text: '«Мэри и барашек» с аккордами!', notes: 'E4 D4 C4 D4 | E4 E4 E4:2 | D4 D4 D4:2 | E4 G4 G4:2 | E4 D4 C4 D4 | E4 E4 E4 E4 | D4 D4 E4 D4 | C4:4', lh: 'C3+E3+G3:4 | C3+E3+G3:4 | B2+D3+G3:4 | C3+E3+G3:4 | C3+E3+G3:4 | C3+E3+G3:4 | B2+D3+G3:4 | C3+E3+G3:4' },
      { type: 'play', text: '«Ода к радости» с аккордами!', notes: 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:.5 D4:2 | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2', lh: 'C3+E3+G3:4 | B2+D3+G3:4 | C3+E3+G3:4 | B2+D3+G3:4 | C3+E3+G3:4 | B2+D3+G3:4 | C3+E3+G3:4 | B2+D3+G3:2 C3+E3+G3:2' },
    ],
  },
  // ---- Reading music ----
  {
    id: 'n-steps', title: 'Шаг и прыжок', icon: '🐾',
    steps: [
      { type: 'talk', text: 'Если нотка переходит с линеечки в окошко — это шаг, соседняя клавиша. С линеечки на линеечку — прыжок через клавишу.', staff: ['C4', 'D4', 'E4', 'G4'] },
      { type: 'quiz', kind: 'interval', text: 'Что здесь: повтор, шаг или прыжок?', rounds: 8 },
    ],
  },
  {
    id: 'n-high', title: 'Ноты повыше', icon: '🪁', range: ['C4', 'G5'],
    steps: [
      { type: 'talk', text: 'Наверху линеечек живут {A}, {B}, {C}, {D} и {E}. Верхняя {C} сидит в третьем окошке.', staff: ['A4', 'B4', 'C5', 'D5', 'E5'] },
      { type: 'read', text: 'Сыграй ноту с верхних линеечек!', notes: ['A4', 'B4', 'C5', 'D5', 'E5'], count: 8, exact: true },
      { type: 'read', text: 'А теперь все ноты подряд!', notes: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5'], count: 10 },
    ],
  },
  {
    id: 'n-grand', title: 'Большой нотный стан', icon: '🧩', range: ['C3', 'G4'],
    steps: [
      { type: 'talk', text: 'Когда играют две руки, линеечки дружат: сверху скрипичный ключ для правой руки, снизу басовый — для левой.' },
      { type: 'read', text: 'Сыграй ноту! Скрипичный ключ — правой рукой, басовый — левой.', notes: ['C3', 'E3', 'G3', 'D3', 'F3', 'C4', 'E4', 'G4', 'D4', 'F4'], count: 10, clef: 'auto', exact: true },
      { type: 'play', text: 'Сыграй по нотам двумя руками!', song: 'buns', hand: 'B', view: 'staff' },
    ],
  },
  {
    id: 'n-dyn', title: 'Громко и тихо', icon: '🦁',
    steps: [
      { type: 'talk', text: 'Музыка бывает громкой и тихой. Буква «эф» — форте — значит громко, как лев. Буква «пэ» — пиано — значит тихо, как мышка.', cards: [['f', '🦁 громко'], ['p', '🐭 тихо']] },
      { type: 'quiz', kind: 'dynamics', text: 'Послушай. Это громко или тихо?', rounds: 6 },
      { type: 'talk', text: 'А теперь попробуй на пианино: сыграй громко, как лев, а потом тихо-тихо, как мышка!' },
    ],
  },
];

// Exercises: short practice sets, open at any time, grouped on the exercises screen.
export const EXERCISES = [
  {
    id: 'x-r5', group: 'Правая рука', title: 'Пять пальчиков', icon: '✋',
    steps: [
      { type: 'talk', text: 'Разминка для пальчиков! Каждый пальчик по очереди — вверх и вниз.', show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: true },
      { type: 'play', text: 'Вверх и вниз правой рукой!', notes: 'C4 D4 E4 F4 | G4 F4 E4 D4 | C4 D4 E4 F4 | G4 F4 E4 D4 | C4:4', bpm: 90 },
    ],
  },
  {
    id: 'x-rjump', group: 'Правая рука', title: 'Шаги и прыжки', icon: '🐸',
    steps: [
      { type: 'play', text: 'Шаг вперёд, шаг назад!', notes: 'C4 E4 D4 F4 | E4 G4 F4 D4 | C4 E4 D4 F4 | E4 D4 C4:2', bpm: 90 },
      { type: 'play', text: 'Прыжки по аккорду!', notes: 'C4 E4 G4 E4 | C4 E4 G4 E4 | C4 E4 G4:2 | C4:4', bpm: 90 },
    ],
  },
  {
    id: 'x-rscale', group: 'Правая рука', title: 'Гамма правой рукой', icon: '🪜',
    steps: [
      { type: 'talk', text: 'В гамме большой пальчик ныряет под ладошку: сыграй {C}, {D}, {E} первыми тремя пальчиками, а {F} — снова большим.', show: ['C4', 'D4', 'E4', 'F4'] },
      { type: 'play', text: 'Гамма вверх и вниз!', notes: 'C4 D4 E4 F4 | G4 A4 B4 C5 | C5 B4 A4 G4 | F4 E4 D4 C4', fingers: '1 2 3 1 2 3 4 5 5 4 3 2 1 3 2 1', bpm: 80 },
    ],
  },
  {
    id: 'x-l5', group: 'Левая рука', title: 'Пять пальчиков левой', icon: '🫲', range: ['C3', 'G4'],
    steps: [
      { type: 'talk', text: 'Разминка для левой руки! Мизинчик на нижней {C}, большой пальчик на {G}.', show: ['C3', 'D3', 'E3', 'F3', 'G3'], fingersLeft: true },
      { type: 'play', text: 'Вверх и вниз левой рукой!', notes: 'C3 D3 E3 F3 | G3 F3 E3 D3 | C3 D3 E3 F3 | G3 F3 E3 D3 | C3:4', hands: 'L', bpm: 90 },
    ],
  },
  {
    id: 'x-ljump', group: 'Левая рука', title: 'Прыжки левой', icon: '🦘', range: ['C3', 'G4'],
    steps: [
      { type: 'play', text: 'Прыжки по аккорду левой рукой!', notes: 'C3 E3 G3 E3 | C3 E3 G3 E3 | C3 E3 G3:2 | C3:4', hands: 'L', bpm: 90 },
      { type: 'play', text: 'Мизинчик дома, остальные пальчики гуляют!', notes: 'C3 D3 C3 E3 | C3 F3 C3 G3 | G3 F3 E3 D3 | C3:4', hands: 'L', bpm: 90 },
    ],
  },
  {
    id: 'x-lscale', group: 'Левая рука', title: 'Гамма левой рукой', icon: '🧗', range: ['C3', 'G4'],
    steps: [
      { type: 'talk', text: 'В гамме левой рукой средний пальчик перешагивает через большой на {A}.', show: ['G3', 'A3'] },
      { type: 'play', text: 'Гамма левой рукой!', notes: 'C3 D3 E3 F3 | G3 A3 B3 C4 | C4 B3 A3 G3 | F3 E3 D3 C3', hands: 'L', fingers: '5 4 3 2 1 3 2 1 1 2 3 1 2 3 4 5', bpm: 80 },
    ],
  },
  {
    id: 'x-both', group: 'Две руки', title: 'Руки вместе', icon: '🙌', range: ['C3', 'G4'],
    steps: [
      { type: 'play', text: 'Обе руки вместе — вверх и вниз!', notes: 'C4 D4 E4 F4 | G4 F4 E4 D4 | C4:4', lh: 'C3 D3 E3 F3 | G3 F3 E3 D3 | C3:4', bpm: 80 },
    ],
  },
  {
    id: 'x-mirror', group: 'Две руки', title: 'Зеркало', icon: '🪞', range: ['C3', 'G4'],
    steps: [
      { type: 'talk', text: 'Руки — как в зеркале: играют одинаковые пальчики. Правая идёт вверх, левая — вниз.', show: ['G3', 'C4'] },
      { type: 'play', text: 'Зеркальная разминка!', notes: 'C4 D4 E4 F4 | G4 F4 E4 D4 | C4:4', lh: 'G3 F3 E3 D3 | C3 D3 E3 F3 | G3:4', lhFingers: '1 2 3 4 5 4 3 2 1', bpm: 70 },
    ],
  },
  {
    id: 'x-bass', group: 'Две руки', title: 'Бас и мелодия', icon: '🎸', range: ['C3', 'G4'],
    steps: [
      { type: 'play', text: 'Левая держит бас, правая поёт!', notes: 'E4 D4 C4 D4 | E4 E4 E4:2 | D4 D4 E4 D4 | C4:4', lh: 'C3:4 | C3:4 | G3:4 | C3:4', bpm: 80 },
    ],
  },
  {
    id: 'x-pingpong', group: 'Две руки', title: 'Пинг-понг', icon: '🏓', range: ['C3', 'G4'],
    steps: [
      { type: 'play', text: 'Правая, левая, правая, левая!', notes: 'C4 E4 G4:2 | C3 E3 G3:2 | G4 E4 C4:2 | G3 E3 C3:2 | C4 D4 E4 F4 | C3 D3 E3 F3 | G4:4 | G3:4', hands: 'split', bpm: 90 },
    ],
  },
  {
    id: 'x-read-t', group: 'Ноты и слух', title: 'Ноты: скрипичный ключ', icon: '🎼',
    steps: [{ type: 'read', text: 'Сыграй ноту с линеечек!', notes: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], count: 10 }],
  },
  {
    id: 'x-read-b', group: 'Ноты и слух', title: 'Ноты: басовый ключ', icon: '🗝️', range: ['C3', 'G4'],
    steps: [{ type: 'read', text: 'Сыграй ноту из басового ключа!', notes: ['C3', 'D3', 'E3', 'F3', 'G3'], count: 10, clef: 'bass', exact: true }],
  },
  {
    id: 'x-ear', group: 'Ноты и слух', title: 'Слон или птичка', icon: '🐦',
    steps: [{ type: 'highlow', text: 'Послушай звук. Кто это — слон или птичка?', rounds: 6 }],
  },
  {
    id: 'x-echo', group: 'Ноты и слух', title: 'Повтори мелодию', icon: '🦜',
    steps: [{
      type: 'echo', text: 'Повтори мелодию!', hint: false,
      patterns: [['C4', 'E4', 'G4'], ['G4', 'F4', 'E4'], ['C4', 'D4', 'E4', 'C4'], ['E4', 'G4', 'E4', 'C4'], ['D4', 'F4', 'E4', 'D4', 'C4'], ['G4', 'E4', 'F4', 'D4', 'C4']],
    }],
  },
];


export const STICKERS = [
  '🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮',
  '🐷', '🐸', '🐵', '🐔', '🐧', '🦄', '🐝', '🦋', '🐞', '🐢',
  '🐙', '🦀', '🐬', '🐳', '🦒', '🦓', '🦔', '🐿️', '🦜', '🦩',
  '🐘', '🦕', '🐲', '🌈', '🍓', '🍦', '🎈', '🚀', '👑', '💎',
  '🦦', '🦥', '🐠', '🦭', '🐇', '🦚', '🐤', '🐌', '🦗', '🐊',
  '🍉', '🍩', '🧁', '🍭', '🌻', '🍄', '🌟', '🎁', '🪁', '🎠',
  '🐫', '🦙', '🦘', '🐹', '🦉', '🐥', '🦈', '🐡', '🦑', '🦖',
  '🍒', '🍋', '🥨', '🍪', '🌵', '🌼', '🪐', '⚽', '🎨', '🎺',
  '🦝', '🐆', '🐅', '🦌', '🐏', '🐓', '🦢', '🐋', '🐚', '🦐',
  '🍇', '🍑', '🥕', '🌽', '🍰', '🌷', '🌙', '☀️', '🛼', '🎯',
];

export const AVATARS = ['🐱', '🐶', '🐰', '🦊', '🐼', '🦄', '🐸', '🐯', '🐧', '🐻'];
