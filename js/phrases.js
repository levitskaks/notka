// Every phrase the owl says. tools/voice.mjs records each one into audio/
// with a natural voice; anything missing falls back to browser speech.
import { EXERCISES, LESSONS } from './content.js';
import { fillNames, spokenName } from './music.js';

export const NAME_STYLE_IDS = ['solfege', 'letters', 'czech'];

export const P = {
  hello: (name, hasNext) => `Привет, ${name}! ${hasNext ? 'Продолжим урок?' : 'Сыграем песенку?'}`,
  // spoken greeting: without the name, so the name is never sent to a voice service
  helloSpoken: (hasNext) => `Привет! ${hasNext ? 'Продолжим урок?' : 'Сыграем песенку?'}`,
  home: ['Во что поиграем?', 'Куда отправимся?', 'Что выберем?'],
  praise: ['Отлично!', 'Молодец!', 'Супер!', 'Здорово!', 'Ура!', 'Великолепно!', 'Так держать!'],
  listen: 'Слушай!',
  yourTurn: 'Теперь ты!',
  listenAgain: 'Почти! Послушай ещё раз.',
  glowHint: 'Почти! Смотри, клавиша светится!',
  trainLater: 'Ничего, потренируемся потом!',
  wasLow: 'Это был слон — низкий звук.',
  wasHigh: 'Это была птичка — высокий звук.',
  find: (spoken) => `Найди ${spoken}!`,
  locked: 'Сначала пройди предыдущий урок!',
  micOn: 'Играй на пианино, я слушаю!',
  pressPlay: 'Теперь ты! Нажми кнопку «Играть».',
  yourGo: 'Теперь твоя очередь!',
  result: { 3: 'Потрясающе! Три звезды!', 2: 'Отлично получилось!', 1: 'Молодец! Попробуем ещё раз?' },
  playedGreat: 'Прекрасно сыграно!',
  rest: 'Пальчикам пора отдохнуть! Приходи завтра.',
  recStart: 'Записываю! Играй.',
  recDone: 'Записано! Нажми «Слушать».',
  wasMajor: 'Это был весёлый аккорд.',
  wasMinor: 'Это был грустный аккорд.',
  wasLoud: 'Это было громко, как лев.',
  wasSoft: 'Это было тихо, как мышка.',
  wasSame: 'Это был повтор — та же самая нота.',
  wasStep: 'Это был шаг — соседняя нота.',
  wasSkip: 'Это был прыжок — через одну ноту.',
};

const flat = (v) => (Array.isArray(v) ? v : typeof v === 'object' ? Object.values(v).flat() : [v]);

/** All phrases for the recording script (never personal data such as the child's name). */
export function allPhrases() {
  const out = new Set();
  for (const v of Object.values(P)) if (typeof v !== 'function') flat(v).forEach((t) => out.add(t));
  for (const style of NAME_STYLE_IDS) {
    for (const l of [...LESSONS, ...EXERCISES]) for (const s of l.steps) if (s.text) out.add(fillNames(s.text, style, true));
    for (let pc = 0; pc < 12; pc++) out.add(P.find(spokenName(pc, style)));
  }
  out.add(P.helloSpoken(true));
  out.add(P.helloSpoken(false));
  return [...out];
}
