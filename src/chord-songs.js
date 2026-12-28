import { chordRhythmPatterns } from './curriculum.js';

// 通用伴奏练习。每格一个和弦、一小节。速度为建议起练值，非录音原速。
// 追加曲目只需新增一行，id 用于恢复上次练习，不依赖排列顺序。
function song(id, title, bpm, progression, pattern, artist) {
  const chordRhythm = chordRhythmPatterns.findIndex(item => item.name === pattern);
  if (chordRhythm < 0) throw new Error(title + ' 未找到节奏型 ' + pattern);
  const { kind, strokes, meter = 4 } = chordRhythmPatterns[chordRhythm];
  return { id, title, artist, category: artist ? 'pop' : 'basic', bpm, chords: progression.split(' '), progression, pattern,
    hand: kind === 'arp' ? 'arp' : 'strum', chordRhythm, strokes, meter };
}

// 练习用常见和声循环，无原曲旋律和逐段伴奏。
const loops = { minor: 'Em C G D', descending: 'Fmaj7 Em Dm7 C', classic: 'C Am Fmaj7 G',
  canon: 'C G Am Em Fmaj7 C Fmaj7 G', fourth: 'Fmaj7 G Em Am', pop: 'C G Am Fmaj7' };
export const chordSongs = [
  song('night-star', '夜空中最亮的星', 60, loops.minor, '分解 · 低音回环', '逃跑计划'),
  song('embrace', '拥抱', 64, loops.descending, '分解 · 上下往返', '五月天'),
  song('long-time', '好久不见', 66, loops.classic, '分解 · 中间往返', '陈奕迅'),
  song('light-chaser', '追光者', 70, loops.canon, '分解 · 低音交替', '岑宁儿'),
  song('rest-of-life', '往后余生', 72, loops.fourth, '分解 · 下行', '马良'),
  song('ordinary-road', '平凡之路', 72, loops.minor, '下 下 下上 下上', '朴树'),
  song('cant-help-it', '情非得已', 76, loops.canon, '八分扫弦', '庾澄庆'),
  song('old-boys', '老男孩', 78, loops.fourth, '下 下上 下 下上', '筷子兄弟'),
  song('later', '后来', 80, loops.canon, '尾拍加花', '刘若英'),
  song('boundless', '海阔天空', 84, loops.pop, '强弱 · 重音二四', 'Beyond'),

  song('canon', '卡农', 60, 'C G Am Em Fmaj7 C Fmaj7 G', '分解 · 低音回环'),
  song('twinkle', '小星星', 64, 'C Fmaj7 Fmaj7 C C G C G', '分解 · 低音交替'),
  song('grace', '奇异恩典', 68, 'G G C G G G D D', '分解 · 三拍子'),
  song('farewell', '送别', 72, 'G C G D G C D G', '分解 · 中间往返'),
  song('auld', '友谊地久天长', 76, 'C G C Fmaj7 C G C C', '分解 · 上下往返'),
  song('bee', '小蜜蜂', 68, 'C G C G C G C C', '四分下扫'),
  song('birthday', '生日快乐', 72, 'C G G C C Fmaj7 G C', '三拍子 · 嘭嚓嚓'),
  song('new-year', '新年好', 78, 'C C C G C Fmaj7 G C', '三拍子 · 下 下上 下上'),
  song('red-river', '红河谷', 80, 'D G A D D D D A', '下 下 下上 下上'),
  song('bells', '铃儿响叮当', 86, 'G G G G C G D D', '八分扫弦'),
];

export function songSettingsFor(item) {
  return { chordSong: item.id, hand: item.hand, chordRhythm: item.chordRhythm, hint: 0 };
}

export function selectedChordSong(settings) {
  return chordSongs.find(item => item.id === settings.chordSong);
}
