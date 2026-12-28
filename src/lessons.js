import { themeScores } from './theme-fingerstyle.js';
import { fingerstyleStudyScores } from './fingerstyle-studies.js';
import { endOfWorld } from './end-of-world-editions.js';
import { practiceScores } from './practice-songs.js';
import { easyScores } from './easy-themes.js';
import { farewellFingerstyleScore } from './farewell-fingerstyle.js';
import { internationaleEditions, internationaleSoloScore } from './internationale-fingerstyle.js';
import { yiWanCiFingerstyleScore } from './yi-wan-ci-fingerstyle.js';
import { classicScores } from './classic-scores.js';
import { bars as newYearIntermediateBars } from '../assets/scores/happy-new-year-intermediate/bars.js';
import { events as newYearIntermediateEvents } from '../assets/scores/happy-new-year-intermediate/events.js';
import { bars as twinkleIntermediateBars } from '../assets/scores/twinkle-intermediate/bars.js';
import { events as twinkleIntermediateEvents } from '../assets/scores/twinkle-intermediate/events.js';
import { bars as odeToJoyDBars } from '../assets/scores/ode-to-joy-d/bars.js';
import { events as odeToJoyDEvents } from '../assets/scores/ode-to-joy-d/events.js';
import { bars as twoTigersABars } from '../assets/scores/two-tigers-a/bars.js';
import { events as twoTigersAEvents } from '../assets/scores/two-tigers-a/events.js';
import { bars as birthdayFingerBars } from '../assets/scores/happy-birthday-fingerstyle/bars.js';
import { events as birthdayFingerEvents } from '../assets/scores/happy-birthday-fingerstyle/events.js';
import { events as silenceFingerEvents } from '../assets/scores/sound-of-silence-fingerstyle/events.js';
import { bars as silenceFingerBars } from '../assets/scores/sound-of-silence-fingerstyle/bars.js';
import { melody as internationaleMelody } from '../assets/scores/internationale/melody.js';
import { beginnerScores } from './beginner-songs.js';
import { bars as summerBars } from '../assets/scores/summer-polaroids/bars.js';
import { events as summerEvents } from '../assets/scores/summer-polaroids/events.js';
import { bars as bellsBars } from '../assets/scores/jingle-bells/bars.js';
import { events as bellsEvents } from '../assets/scores/jingle-bells/events.js';
import { melody as yiWanCiMelody } from '../assets/scores/yi-wan-ci/melody.js';
import { romanticAgeruYo } from './romantic-ageru-yo.js';
import { melodyScore } from './melody-score.js';
import { events as fingerstyleEvents } from '../assets/scores/internationale-fingerstyle/events.js';
import { bars as fingerstyleBars } from '../assets/scores/internationale-fingerstyle/bars.js';
import { events as congCongEvents } from '../assets/scores/cong-cong/events.js';
import { bars as congCongBars } from '../assets/scores/cong-cong/bars.js';
import { events as internationaleEvents } from '../assets/scores/internationale/events.js';
import { bars as internationaleBars } from '../assets/scores/internationale/bars.js';
// 以下曲谱来自有谱么（yopu.co），用 scripts/add-yopu.mjs 导入，仅供个人练习。
import { events as cityOfStarsEvents } from '../assets/scores/city-of-stars-la-la-land/events.js';
import { bars as cityOfStarsBars } from '../assets/scores/city-of-stars-la-la-land/bars.js';
import { events as yiWanCiEvents } from '../assets/scores/yi-wan-ci/events.js';
import { bars as yiWanCiBars } from '../assets/scores/yi-wan-ci/bars.js';
import { events as shijiazhuangEvents } from '../assets/scores/shijiazhuang/events.js';
import { bars as shijiazhuangBars } from '../assets/scores/shijiazhuang/bars.js';
import { events as soundOfSilenceEvents } from '../assets/scores/sound-of-silence-guistudy/events.js';
import { bars as soundOfSilenceBars } from '../assets/scores/sound-of-silence-guistudy/bars.js';
import { events as porUnaCabezaEvents } from '../assets/scores/por-una-cabeza/events.js';
import { bars as porUnaCabezaBars } from '../assets/scores/por-una-cabeza/bars.js';
import { events as septemberEvents } from '../assets/scores/september-guistudy/events.js';
import { bars as septemberBars } from '../assets/scores/september-guistudy/bars.js';
import { events as canonCEvents } from '../assets/scores/canon-guistudy/events.js';
import { bars as canonCBars } from '../assets/scores/canon-guistudy/bars.js';
import { events as kikujiroEvents } from '../assets/scores/kikujiro-guistudy/events.js';
import { bars as kikujiroBars } from '../assets/scores/kikujiro-guistudy/bars.js';
import { events as creepEvents } from '../assets/scores/creep-fingerstyle/events.js';
import { bars as creepBars } from '../assets/scores/creep-fingerstyle/bars.js';
import { events as endWorldEvents } from '../assets/scores/end-of-world-guistudy/events.js';
import { bars as endWorldBars } from '../assets/scores/end-of-world-guistudy/bars.js';
import { normalizeScoreEvents } from './score-events.js';
import { redRiver, redRiverFingerstyle } from './red-river.js';
import { odeToJoy } from './pd-songs.js';
import { addScores } from './catalog-editions.js';
import { songs, chordPositions, chordRhythmPatterns, fretboardPatterns, rhythmPatterns, pickPatterns } from './curriculum.js';
export const openStrings = [64, 59, 55, 50, 45, 40];
// String order is high e to low E. -1 indicates a muted string.
const shape = (frets, fingers, start = 1, barre = null) => ({ frets, fingers, start, barre });
export const chords = {
  Cmaj9: shape([-1, 3, 4, 2, 3, -1], [0, 3, 4, 1, 2, 0], 2),
  G13: shape([-1, 5, 4, 3, -1, 3], [0, 4, 3, 2, 0, 1], 3),
  Dm7b5: shape([-1, 6, 5, 6, 5, -1], [0, 4, 2, 3, 1, 0], 5),
  Bdim7: shape([-1, 3, 1, 3, 2, -1], [0, 4, 1, 3, 2, 0]),
  E7b9: shape([-1, 6, 7, 6, -1, 0], [0, 2, 3, 1, 0, 0], 6),
  Fadd9: shape([3, 1, 2, 3, -1, -1], [4, 1, 2, 3, 0, 0]),
  'Am/G': shape([0, 1, 2, 2, -1, 3], [0, 1, 3, 2, 0, 4]),
  'Em/B': shape([0, 0, 0, 2, 2, -1], [0, 0, 0, 3, 2, 0]),

  C: shape([0, 1, 0, 2, 3, -1], [0, 1, 0, 2, 3, 0]),
  Am: shape([0, 1, 2, 2, 0, -1], [0, 1, 3, 2, 0, 0]),
  G: shape([3, 0, 0, 0, 2, 3], [3, 0, 0, 0, 1, 2]),
  Em: shape([0, 0, 0, 2, 2, 0], [0, 0, 0, 3, 2, 0]),
  D: shape([2, 3, 2, 0, -1, -1], [2, 3, 1, 0, 0, 0]),
  'D (高三弦)': shape([2, 3, 2, -1, -1, -1], [2, 3, 1, 0, 0, 0], 2),
  'G (高三弦)': shape([3, 3, 4, -1, -1, -1], [2, 1, 3, 0, 0, 0], 2),
  'C (高三弦)': shape([3, 5, 5, -1, -1, -1], [1, 4, 3, 0, 0, 0], 2),
  'Em (高三弦)': shape([3, 5, 4, -1, -1, -1], [1, 4, 3, 0, 0, 0], 2),
  Fmaj7: shape([0, 1, 2, 3, -1, -1], [0, 1, 2, 3, 0, 0]),
  Cmaj7: shape([0, 0, 0, 2, 3, -1], [0, 0, 0, 2, 3, 0]),
  C7: shape([0, 1, 3, 2, 3, -1], [0, 1, 4, 2, 3, 0]),
  Am7: shape([0, 1, 0, 2, 0, -1], [0, 1, 0, 2, 0, 0]),
  G7: shape([1, 0, 0, 0, 2, 3], [1, 0, 0, 0, 2, 3]),
  Dm7: shape([1, 1, 2, 0, -1, -1], [1, 1, 2, 0, 0, 0]),
  Em7: shape([0, 3, 0, 2, 2, 0], [0, 4, 0, 2, 1, 0]),
  A: shape([0, 2, 2, 2, 0, -1], [0, 3, 2, 1, 0, 0]),
  'C (三把位)': shape([3, 5, 5, -1, -1, -1], [1, 4, 3, 0, 0, 0], 3),
  'Am (三把位)': shape([5, 5, 5, -1, -1, -1], [4, 3, 2, 0, 0, 0], 3),
  'F (三把位)': shape([5, 6, 5, -1, -1, -1], [3, 4, 2, 0, 0, 0], 3),
  'G (三把位)': shape([3, 3, 4, -1, -1, -1], [2, 1, 3, 0, 0, 0], 3),
  F: shape([1, 1, 2, 3, 3, 1], [1, 1, 2, 4, 3, 1], 1, { fret: 1, strings: 6 }),
  Bm: shape([2, 3, 4, 4, 2, -1], [1, 2, 4, 3, 1, 0], 2, { fret: 2, strings: 5 }),
  'F♯m': shape([2, 2, 2, 4, 4, 2], [1, 1, 1, 4, 3, 1], 2, { fret: 2, strings: 6 }),
  // 强力和弦：根音 + 五度，只弹两根弦。根音在第 6 弦用 6 弦那套，在第 5 弦用 5 弦那套。
  E5: shape([-1, -1, -1, -1, 2, 0], [0, 0, 0, 0, 1, 0]),
  F5: shape([-1, -1, -1, -1, 3, 1], [0, 0, 0, 0, 3, 1]),
  G5: shape([-1, -1, -1, -1, 5, 3], [0, 0, 0, 0, 3, 1], 3),
  'A5 (5 品)': shape([-1, -1, -1, -1, 7, 5], [0, 0, 0, 0, 3, 1], 5),
  A5: shape([-1, -1, -1, 2, 0, -1], [0, 0, 0, 1, 0, 0]),
  B5: shape([-1, -1, -1, 4, 2, -1], [0, 0, 0, 3, 1, 0], 2),
  C5: shape([-1, -1, -1, 5, 3, -1], [0, 0, 0, 3, 1, 0], 3),
  D5: shape([-1, -1, -1, 7, 5, -1], [0, 0, 0, 3, 1, 0], 5),
  // 雷鬼的高三弦小和弦：只按 1、2、3 弦，没有空弦，左手一松就停。大小和弦只差一个音。
  'Am (5 品)': shape([5, 5, 5, -1, -1, -1], [1, 1, 1, 0, 0, 0], 5, { fret: 5, strings: 3 }),
  'A (5 品)': shape([5, 5, 6, -1, -1, -1], [1, 1, 2, 0, 0, 0], 5, { fret: 5, strings: 2 }),
  'Dm (5 品)': shape([5, 6, 7, -1, -1, -1], [1, 2, 3, 0, 0, 0], 5),
  'D (5 品)': shape([5, 7, 7, -1, -1, -1], [1, 3, 4, 0, 0, 0], 5),
  'Em (7 品)': shape([7, 8, 9, -1, -1, -1], [1, 2, 3, 0, 0, 0], 7),
  'E (7 品)': shape([7, 9, 9, -1, -1, -1], [1, 3, 4, 0, 0, 0], 7),
  // 八度：中间那根弦用食指肚闷掉
  'G 八度': shape([-1, -1, -1, 5, -1, 3], [0, 0, 0, 3, 0, 1], 3),
  'A 八度': shape([-1, -1, -1, 7, -1, 5], [0, 0, 0, 3, 0, 1], 5),
  'C 八度': shape([-1, -1, 5, -1, 3, -1], [0, 0, 3, 0, 1, 0], 3),
  // 流行常用：Dm 和挂留、加九和弦
  Dm: shape([1, 3, 2, 0, -1, -1], [1, 3, 2, 0, 0, 0]),
  Csus4: shape([1, 1, 0, 3, 3, -1], [1, 1, 0, 3, 4, 0]),
  Cadd9: shape([0, 3, 0, 2, 3, -1], [0, 4, 0, 2, 3, 0]),
  Dsus4: shape([3, 3, 2, 0, -1, -1], [4, 3, 1, 0, 0, 0]),
  Dsus2: shape([0, 3, 2, 0, -1, -1], [0, 3, 1, 0, 0, 0]),
  Asus2: shape([0, 0, 2, 2, 0, -1], [0, 0, 3, 2, 0, 0]),
  Asus4: shape([0, 3, 2, 2, 0, -1], [0, 4, 2, 1, 0, 0]),
  // 属七和弦（布鲁斯）
  A7: shape([0, 2, 0, 2, 0, -1], [0, 3, 0, 2, 0, 0]),
  D7: shape([2, 1, 2, 0, -1, -1], [3, 1, 2, 0, 0, 0]),
  E7: shape([0, 0, 1, 0, 2, 0], [0, 0, 1, 0, 2, 0]),
  // 乐理进阶：和声小调的 E、减 / 增 / 六 / 九和弦（六和弦用全是空弦的 G6，C6 的常见按法缺五音）、借来的 Fm 和 B♭
  E: shape([0, 0, 1, 2, 2, 0], [0, 0, 1, 3, 2, 0]),
  Bdim: shape([-1, 3, 4, 3, 2, -1], [0, 3, 4, 2, 1, 0], 2),
  Caug: shape([-1, 1, 1, 2, 3, -1], [0, 1, 1, 2, 3, 0]),
  G6: shape([0, 0, 0, 0, 2, 3], [0, 0, 0, 0, 1, 2]),
  C9: shape([3, 3, 3, 2, 3, -1], [3, 3, 3, 1, 2, 0], 2),
  Fm: shape([1, 1, 1, 3, 3, 1], [1, 1, 1, 4, 3, 1], 1, { fret: 1, strings: 6 }),
  'B♭': shape([1, 3, 3, 3, 1, -1], [1, 3, 3, 3, 1, 0], 1, { fret: 1, strings: 5 }),
  // CAGED：同一个 C 和弦的另外四个形状（C 型就是开放的 C）
  'C (A 型)': shape([3, 5, 5, 5, 3, -1], [1, 4, 3, 2, 1, 0], 3, { fret: 3, strings: 5 }),
  'C (G 型)': shape([8, 5, 5, 5, 7, 8], [4, 1, 1, 1, 2, 3], 5, { fret: 5, strings: 4 }),
  'C (E 型)': shape([8, 8, 9, 10, 10, 8], [1, 1, 2, 4, 3, 1], 8, { fret: 8, strings: 6 }),
  'C (D 型)': shape([12, 13, 12, 10, -1, -1], [2, 4, 3, 1, 0, 0], 10),
  // 爵士骨架和弦：只留根音、三音、七音
  'Gmaj7 (骨架)': shape([-1, -1, 4, 4, -1, 3], [0, 0, 4, 3, 0, 2], 3),
  'G7 (骨架)': shape([-1, -1, 4, 3, -1, 3], [0, 0, 4, 3, 0, 2], 3),
  'Gm7 (骨架)': shape([-1, -1, 3, 3, -1, 3], [0, 0, 4, 3, 0, 2], 3),
  'Dm7 (骨架)': shape([-1, 6, 5, -1, 5, -1], [0, 4, 3, 0, 1, 0], 5),
  'Cmaj7 (骨架)': shape([-1, 5, 4, -1, 3, -1], [0, 4, 3, 0, 2, 0], 3),
  闷音: shape([-1, -1, -1, -1, -1, -1], [0, 0, 0, 0, 0, 0]),
};
const chordNotes = name => chords[name].frets.flatMap((fret, i) => fret < 0 ? [] : [openStrings[i] + fret]);
const note = (string, fret, at, duration = 1, finger = fret) => ({
  string, fret, at, duration, finger, notes: [openStrings[string - 1] + fret],
});

// path：直接给出 [弦, 品, 手指] 的一串音（音阶把位用）；没有 path 时按 fingers × strings 爬格子
function fingers({ fingers: pattern, strings, shift, subdivision = 1, pick, path }) {
  const spots = path ?? strings.flatMap((string, index) => pattern.map(finger => [string, finger + (shift ? index : 0), finger]));
  const events = spots.map(([string, fret, finger], slot) => ({
    ...note(string, fret, slot / subdivision, 1 / subdivision, finger),
    stroke: pick ? (pick === 'alternate' && slot % 2 ? '↑' : '↓') : '',
  }));
  return { length: Math.ceil(events.length / subdivision / 4) * 4, events };
}

const patterns = (items, build) => items.map(item => [item.name, build(item), item]);

function rhythm({ strokes, subdivision = 2, syllables, accents, meter = 4 }) {
  return { length: meter, events: strokes.split(' ').map((arrow, slot) => ({
    at: slot / subdivision, arrow, subdivision, syllable: syllables?.[slot], duration: 0.12,
    accent: accents && arrow !== '·' ? accents.includes(slot) : undefined,
    notes: arrow === '·' ? [] : arrow === '×' ? [48] : [48, 55, 60],
  })) };
}

function chordStroke(chord, action) {
  if (chord === '闷音') return action === '·' ? [] : action === '×' ? [48] : [48, 55, 60];
  const notes = chordNotes(chord);
  if (action === '·') return [];
  if (action === '×' || action === '低') return notes.slice(-1);
  if (action === '低2') return notes.slice(-2, -1);
  if (['1', '2', '3'].includes(action)) return [notes[Number(action) - 1]];
  return notes;
}

export function chordExercise(position, patternIndex, song) {
  const { chords: names, progression } = song ?? chordPositions[position];
  const pattern = chordRhythmPatterns[patternIndex];
  const strokes = pattern ? rhythm(pattern).events : [{ at: 0, arrow: '↓', subdivision: 1 }];
  const beats = pattern?.meter ?? 4;
  return {
    progression,
    meter: beats,
    backing: names.map((chord, bar) => ({
      at: bar * beats, midi: { C: 36, D: 38, Dm7: 38, Em: 40, F: 41, Fmaj7: 41, 'F♯m': 42, G: 43, A: 45, Am: 45, Bm: 47 }[chord.split(' ')[0]],
    })).filter(item => item.midi),
    length: names.length * beats,
    events: names.flatMap((chord, bar) => strokes.map(stroke => ({
      ...stroke, at: bar * beats + stroke.at, duration: pattern ? 1 / stroke.subdivision : beats, barBeats: beats,
      chord, next: names[(bar + 1) % names.length], rhythm: Boolean(pattern),
      notes: chordStroke(chord, stroke.arrow),
    }))),
  };
}

// 这种版式的符杆画在谱线下方，整行都要显示，不能只留谱线区域
const fullHeightBars = bars => bars.map(bar => [...bar.slice(0, 7), bar[4]]);

export function svgScore(title, directory, bars, rawEvents, meter = 4, imageBase = null, melody = null, repeats = []) {
  const events = normalizeScoreEvents(rawEvents);
  return {
    title,
    hints: ['显示原谱', '隐藏原谱'],
    levels: [[imageBase ? '导入的谱' : '用户提供的 SVG 谱', { length: bars.length * meter, events, svgBars: bars, directory, meter, imageBase, melody, repeats }]],
  };
}

export const songScores = {
  ...beginnerScores,
  ...easyScores,
  ...internationaleEditions.scores,
  ...endOfWorld.scores,
  ...practiceScores,
  ...themeScores,
  ...fingerstyleStudyScores,
  'farewell-theme': { ...easyScores['farewell-theme'], levels: [easyScores['farewell-theme'].levels[0]] },
  'farewell-mid': { ...easyScores['farewell-theme'], title: '送别 · 中级指弹', levels: [easyScores['farewell-theme'].levels[1]] },
  'farewell-fs': farewellFingerstyleScore,
  ...classicScores,
  'romantic-ageru-yo': {
    title: '献给你的罗曼蒂克 · 七龙珠',
    hints: ['显示六线谱', '隐藏六线谱'],
    levels: [['D 调指弹', { ...melodyScore(romanticAgeruYo), guitar: true }]],
  },
  'happy-new-year-intermediate': svgScore('新年好 · 中级指弹', 'happy-new-year-intermediate', fullHeightBars(newYearIntermediateBars), newYearIntermediateEvents, 3),
  'twinkle-intermediate': svgScore('小星星 · 中级弹唱', 'twinkle-intermediate', fullHeightBars(twinkleIntermediateBars), twinkleIntermediateEvents, 4),
  'ode-to-joy-d': svgScore('欢乐颂 · D 调指弹', 'ode-to-joy-d', fullHeightBars(odeToJoyDBars), odeToJoyDEvents, 4),
  'happy-birthday-fingerstyle': svgScore('生日快乐 · 指弹', 'happy-birthday-fingerstyle', fullHeightBars(birthdayFingerBars), birthdayFingerEvents, 3),
  'sound-of-silence-fs': svgScore('寂静之声 · G♭ 调指弹', 'sound-of-silence-fingerstyle', fullHeightBars(silenceFingerBars), silenceFingerEvents),
  'summer-polaroids': svgScore('夏日最美的三十张拍立得相片', 'summer-polaroids', summerBars, summerEvents),
  'jingle-bells': svgScore('铃儿响叮当 · G 调指弹', 'jingle-bells', bellsBars, bellsEvents),
  'canon-c': svgScore('卡农 · C 调指弹', 'canon-guistudy', fullHeightBars(canonCBars), canonCEvents),
  'kikujiro-chords': svgScore('菊次郎的夏天 · 原版指弹', 'kikujiro-guistudy', fullHeightBars(kikujiroBars), kikujiroEvents),
  'creep-chords': svgScore('Creep · Gabriella Quevedo 指弹', 'creep-fingerstyle', fullHeightBars(creepBars), creepEvents),
  'end-of-world-chords': svgScore('The End of the World · 原版指弹', 'end-of-world-guistudy', fullHeightBars(endWorldBars), endWorldEvents, 6),
  'city-of-stars': svgScore('City of Stars · 原版指弹', 'city-of-stars-la-la-land', fullHeightBars(cityOfStarsBars), cityOfStarsEvents, 4, null, null, [{ from: 1, to: 1, times: 4 }]),
  'yi-wan-ci': svgScore('一万次悲伤 · 弹唱', 'yi-wan-ci', yiWanCiBars, yiWanCiEvents, 4, null, yiWanCiMelody),
  'yi-wan-ci-fs': yiWanCiFingerstyleScore,
  'sound-of-silence': svgScore('寂静之声 · E 调弹唱', 'sound-of-silence-guistudy', fullHeightBars(soundOfSilenceBars), soundOfSilenceEvents),
  'por-una-cabeza': svgScore('一步之遥 · 指弹', 'por-una-cabeza', porUnaCabezaBars, porUnaCabezaEvents, 2),
  'september': svgScore('Wake Me Up When September Ends · 指弹', 'september-guistudy', fullHeightBars(septemberBars), septemberEvents, 4, null, null, [{ from: 1, to: 1, times: 3 }]),
  'internationale-solo-fs': internationaleSoloScore,
  'internationale-fingerstyle': svgScore('国际歌 · 指弹版', 'internationale-fingerstyle', fingerstyleBars, fingerstyleEvents),
  'cong-cong': svgScore('匆匆那年', 'cong-cong', congCongBars, congCongEvents, 3),
  internationale: svgScore('国际歌 · 扫弦版', 'internationale', internationaleBars, internationaleEvents, 4, null, internationaleMelody),
  'ode-to-joy': {
    title: '欢乐颂',
    hints: ['显示六线谱', '隐藏六线谱'],
    levels: [['C 调单音旋律', melodyScore(odeToJoy)]],
  },
  'red-river': {
    title: '红河谷 · 女声版',
    hints: ['显示六线谱', '隐藏六线谱'],
    levels: [['女声版 · D 指法 / Capo 2', melodyScore(redRiver)]],
  },
  'red-river-fs': {
    title: '红河谷 · 入门指弹',
    hints: ['显示六线谱', '隐藏六线谱'],
    levels: [['旋律 + 空弦低音 · D 指法 / Capo 2', { ...melodyScore(redRiverFingerstyle), guitar: true }]],
  },
};
addScores(songScores, songs);

export const lessons = [
  { title: '指板热身', description: '随拍落指。每个光点对应一根弦和一品，圆内数字是左手手指。', hints: ['整组与指法', '只看当前音', '弦与品文字', '隐藏指板'], levels: patterns(fretboardPatterns, fingers) },
  { title: '跟拍扫弦', hints: ['完整节奏型', '只看当前动作', '只看拍号', '只听节拍'], levels: patterns(rhythmPatterns, rhythm) },
  { title: '和弦节奏', hints: ['指法与下一和弦', '当前和弦图', '只看和弦名', '隐藏和弦'],
    levels: chordPositions.map((position, i) => [position.name, chordExercise(i, -1), position]) },
  { title: '曲目跟练' },
  { title: '听音认音', hints: [], levels: [['单音辨认', { length: 4, events: [] }]] },
];

export const pickWarmupLevels = patterns(pickPatterns, fingers);
