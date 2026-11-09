// 绝对音感训练：按 Wong 等（2019）的做法，从少量音名开始，最近 40 题正确率 ≥ 90% 才加音。
// 回答只看音名（不问八度），这和绝对音感的定义一致：认出音的「颜色」，而不是高低。
const NAMES = [
  ['C', 'Do'], ['C♯', '升 Do'], ['D', 'Re'], ['E♭', '降 Mi'], ['E', 'Mi'], ['F', 'Fa'],
  ['F♯', '升 Fa'], ['G', 'Sol'], ['A♭', '降 La'], ['A', 'La'], ['B♭', '降 Si'], ['B', 'Si'],
];
const WHITE = [0, 2, 4, 5, 7, 9, 11];
const stage = (id, name, pitchClasses, octaves = [4], timbres = ['pluck']) => ({
  id, name, octaves, timbres,
  notes: pitchClasses.map(pc => ({ pc, name: NAMES[pc][0], solfege: NAMES[pc][1] })),
});

export const earStages = [
  stage('two', 'C、G 两个音', [0, 7]),
  stage('three', 'C、E、G', [0, 4, 7]),
  stage('five', 'C D E G A', [0, 2, 4, 7, 9]),
  stage('white', '七个白键音', WHITE),
  stage('white-wide', '白键音 · 三个八度', WHITE, [3, 4, 5]),
  stage('nine', '白键 + F♯、B♭', [...WHITE, 6, 10].sort((a, b) => a - b)),
  stage('chromatic', '十二个半音', Array.from({ length: 12 }, (_, i) => i)),
  stage('chromatic-wide', '十二音 · 三个八度 · 多音色', Array.from({ length: 12 }, (_, i) => i), [3, 4, 5], ['pluck', 'triangle', 'sine']),
];

export function randomEarQuestion(current, random = Math.random, previous = null) {
  let note;
  // 避免连续两题同音，否则可以靠「和上一题一样」作弊成相对音感
  for (let tries = 0; tries < 6; tries++) {
    note = current.notes[Math.floor(random() * current.notes.length)];
    if (!previous || note.pc !== previous.pc || current.notes.length < 2) break;
  }
  const octave = current.octaves[Math.floor(random() * current.octaves.length)];
  const timbre = current.timbres[Math.floor(random() * current.timbres.length)];
  return { ...note, octave, timbre, midi: (octave + 1) * 12 + note.pc };
}

// ---------- 首调听音（相对音感）----------
// 先放一遍 I–IV–V–I 确立调性，再放一个音，回答它是这个调的第几级。
// 每题随机换调，逼自己听「这个音在调里的感觉」，而不是记绝对音高。
const DEGREES = [
  [0, '1', 'Do'], [1, '♭2', 'Ra'], [2, '2', 'Re'], [3, '♭3', 'Me'], [4, '3', 'Mi'], [5, '4', 'Fa'],
  [6, '♯4', 'Fi'], [7, '5', 'Sol'], [8, '♭6', 'Le'], [9, '6', 'La'], [10, '♭7', 'Te'], [11, '7', 'Si'],
];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const fnStage = (id, name, semis, octaves = [0]) => ({
  id, name, octaves, timbres: ['pluck'], functional: true,
  notes: semis.map(pc => ({ pc, name: DEGREES[pc][1], solfege: DEGREES[pc][2] })),
});

export const functionalStages = [
  fnStage('fn-135', 'Do Mi Sol', [0, 4, 7]),
  fnStage('fn-12345', 'Do 到 Sol', [0, 2, 4, 5, 7]),
  fnStage('fn-seven', '七个音', MAJOR),
  fnStage('fn-wide', '七个音 · 跨八度', MAJOR, [-1, 0, 1]),
  fnStage('fn-chromatic', '十二个音', Array.from({ length: 12 }, (_, i) => i)),
];

export function randomFunctionalQuestion(stage, random = Math.random, previous = null) {
  let note;
  for (let tries = 0; tries < 6; tries++) {
    note = stage.notes[Math.floor(random() * stage.notes.length)];
    if (!previous || note.pc !== previous.pc) break;
  }
  const root = 48 + Math.floor(random() * 12); // 主音 C3–B3
  const shift = stage.octaves[Math.floor(random() * stage.octaves.length)];
  const tonic = root + 12;
  return { ...note, key: NAMES[root % 12][0], root, midi: tonic + note.pc + 12 * shift, timbre: 'pluck',
    cadence: [
      [root, tonic, tonic + 4, tonic + 7],
      [root + 5, tonic, tonic + 5, tonic + 9],
      [root + 7, tonic - 1, tonic + 2, tonic + 7],
      [root, tonic, tonic + 4, tonic + 7],
    ] };
}

/** 给 Player.playExample 的示范：四个和弦 + 停半拍 + 目标音 */
export function functionalExample(question, { cadence = true } = {}) {
  if (!cadence) return { notes: [[question.midi]], beats: [0], lengths: [1.6] };
  return { notes: [...question.cadence, [question.midi]], beats: [0, 1, 2, 3, 4.5], lengths: [0.9, 0.9, 0.9, 1.3, 1.6] };
}

// ---------- 指板认音 ----------
// 屏幕上亮一个品位，尽快说出音名。4 秒内答对才算对：练的是「看到就知道」，不是推算。
export const FRET_ANSWER_MS = 4000;
const OPEN = [64, 59, 55, 50, 45, 40]; // 1 弦到 6 弦空弦 MIDI
const NATURAL = new Set([0, 2, 4, 5, 7, 9, 11]);
const fbStage = (id, name, strings, maxFret, chromatic = false) => ({
  id, name, strings, maxFret, chromatic, fretboard: true, octaves: [0], timbres: ['pluck'],
  notes: (chromatic ? Array.from({ length: 12 }, (_, i) => i) : [...NATURAL]).map(pc => ({ pc, name: NAMES[pc][0], solfege: NAMES[pc][1] })),
});

export const fretboardStages = [
  fbStage('fb-low', '6、5 弦 · 0–5 品', [6, 5], 5),
  fbStage('fb-low12', '6、5 弦 · 0–12 品', [6, 5], 12),
  fbStage('fb-all5', '全部弦 · 0–5 品', [1, 2, 3, 4, 5, 6], 5),
  fbStage('fb-all12', '全部弦 · 0–12 品', [1, 2, 3, 4, 5, 6], 12),
  fbStage('fb-chromatic', '含升降音 · 0–12 品', [1, 2, 3, 4, 5, 6], 12, true),
];

export function randomFretQuestion(stage, random = Math.random, previous = null) {
  for (let tries = 0; tries < 50; tries++) {
    const string = stage.strings[Math.floor(random() * stage.strings.length)];
    const fret = Math.floor(random() * (stage.maxFret + 1));
    const midi = OPEN[string - 1] + fret;
    const pc = midi % 12;
    if (!stage.chromatic && !NATURAL.has(pc)) continue;
    if (previous && previous.string === string && previous.fret === fret) continue;
    return { string, fret, midi, pc, name: NAMES[pc][0], solfege: NAMES[pc][1], timbre: 'pluck', askedAt: 0 };
  }
  return { string: 6, fret: 0, midi: 40, pc: 4, name: 'E', solfege: 'Mi', timbre: 'pluck', askedAt: 0 };
}

/** 指板图：标出要认的品位 */
export function fretboardQuestionSvg(question, maxFret) {
  const frets = Math.max(5, maxFret);
  const w = 640;
  const x = fret => 40 + (fret - 0.5) * (w - 60) / (frets + 0.5);
  const fretX = fret => 40 + fret * (w - 60) / (frets + 0.5);
  const y = string => 22 + (string - 1) * 24;
  const strings = Array.from({ length: 6 }, (_, i) => `<line x1="40" x2="${w - 10}" y1="${y(i + 1)}" y2="${y(i + 1)}" style="stroke:#8a8d92;stroke-width:${1 + i * 0.35}"/>`).join('');
  const fretLines = Array.from({ length: frets + 1 }, (_, i) => `<line x1="${fretX(i)}" x2="${fretX(i)}" y1="${y(1)}" y2="${y(6)}" style="stroke:${i ? '#55585d' : '#d8d4c8'};stroke-width:${i ? 2 : 5}"/>`).join('');
  const inlays = [3, 5, 7, 9, 12].filter(f => f <= frets).map(f => `<circle cx="${x(f)}" cy="${f === 12 ? y(2) + 12 : y(3) + 12}" r="5" fill="#ffffff22"/>${f === 12 ? `<circle cx="${x(f)}" cy="${y(4) + 12}" r="5" fill="#ffffff22"/>` : ''}`).join('');
  const numbers = Array.from({ length: frets + 1 }, (_, i) => `<text x="${i ? x(i) : 26}" y="${y(6) + 26}" style="fill:#8a8d92;font:12px ui-monospace,monospace;text-anchor:middle">${i}</text>`).join('');
  const cx = question.fret === 0 ? 26 : x(question.fret);
  const dot = `<circle cx="${cx}" cy="${y(question.string)}" r="11" style="fill:var(--accent)"/><circle cx="${cx}" cy="${y(question.string)}" r="17" style="fill:none;stroke:var(--accent);stroke-width:2;opacity:.5"/>`;
  return `<svg class="fret-quiz" viewBox="0 0 ${w} 180" role="img" aria-label="${question.string} 弦 ${question.fret} 品">${inlays}${fretLines}${strings}${numbers}${dot}</svg>`;
}
