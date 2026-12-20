import { arrange } from './classic-scores.js';
import { chordShapes, melodyScore } from './melody-score.js';

// 低把位单音。每个音名占一拍，后缀是拍数，- 表示休止。
const notes = { lowB:47, lowC:48, lowCs:49, Ds:51, D:50, E:52, Fs:54, G:55, A:57, B:59, c:60, d:62, e:64, fs:66, g:67 };
const tuning = [64,59,55,50,45,40];

function melody(text) {
  return text.split('|').flatMap((bar, i) => {
    let beat = 0;
    const events = [];
    for (const token of bar.trim().split(/\s+/)) {
      const [name, count = '1'] = token.split(':');
      const duration = Number(count);
      if (name !== '-') {
        const midi = notes[name];
        const index = tuning.findIndex(n => n <= midi);
        if (index < 0) throw new Error('未知音名 ' + name);
        events.push({ at: i * 4 + beat, duration, notes: [midi], string: index + 1, fret: midi - tuning[index] });
      }
      beat += duration;
    }
    if (beat !== 4) throw new Error('小节拍数错误 ' + bar);
    return events;
  });
}

// 主歌简化伴奏，每小节一轮。保留 C–B–A 下行低音，右手固定四拍。
const flowers = ['C','G/B','Am','C','C','Am','Fmaj7','G','C','G/B','Am','Fmaj7','C','G','Fmaj7','C'];
const accompaniment = flowers.flatMap((name, i) => {
  const shape = chordShapes[name];
  return [6 - shape.findIndex(f => f >= 0), 3, 2, 1].map((string, beat) => {
    const fret = shape[6 - string];
    return { at: i * 4 + beat, duration: 1, string, fret, notes: [tuning[string - 1] + fret] };
  });
});

// 《送别》（John Pond Ordway 曲 · 李叔同填词）G 调 4/4 标准十六小节指弹编配
const farewellBars = [
  ['G',   62, 0, 59, 62, 67, 0,  0,  0],
  ['C:G', 64, 0, 67, 0,  62, 0,  0,  0],
  ['G',   62, 0, 55, 57, 59, 0,  57, 55],
  ['D',   57, 0, 0,  0,  0,  0,  0,  0],
  ['G',   62, 0, 59, 62, 67, 0,  0,  66],
  ['C:G', 64, 0, 67, 0,  62, 0,  0,  0],
  ['D',   62, 0, 57, 59, 60, 0,  0,  54],
  ['G',   55, 0, 0,  0,  0,  0,  0,  0],
  ['C',   64, 0, 67, 0,  67, 0,  0,  0],
  ['D:G', 66, 0, 64, 66, 67, 0,  0,  0],
  ['C:G', 64, 66, 67, 64, 64, 62, 59, 55],
  ['D',   57, 0, 0,  0,  0,  0,  0,  0],
  ['G',   62, 0, 59, 62, 67, 0,  0,  66],
  ['C:G', 64, 0, 67, 0,  62, 0,  0,  0],
  ['D',   62, 0, 57, 59, 60, 0,  0,  54],
  ['G',   55, 0, 0,  0,  0,  0,  0,  0],
];
const farewellChords = farewellBars.map(([symbol]) => {
  const parts = symbol.split(':');
  return parts.length > 1 ? parts : parts[0];
});

const themes = [
  { id:'farewell-theme', title:'送别', key:'G', artist:'奥德威曲 · 李叔同填词', tier:1, bpm:76, skill:'经典旋律 · G 调低把位与指弹',
    chords:farewellChords,
    fingerstyle:farewellBars,
    events:melody(`d B:.5 d:.5 g:2 | e g d:2 | d G:.5 A:.5 B A:.5 G:.5 | A:4 |
      d B:.5 d:.5 g:1.5 fs:.5 | e g d:2 | d A:.5 B:.5 c:1.5 Fs:.5 | G:4 |
      e g g:2 | fs e:.5 fs:.5 g:2 | e:.5 fs:.5 g:.5 e:.5 e:.5 d:.5 B:.5 G:.5 | A:4 |
      d B:.5 d:.5 g:1.5 fs:.5 | e g d:2 | d A:.5 B:.5 c:1.5 Fs:.5 | G:4`) },
];

export const easySongs = themes.map(({ events, chords, fingerstyle, ...info }) => ({ ...info, track:'finger', playable:true }));
export const easyScores = Object.fromEntries(themes.map(({ id, title, events, chords, fingerstyle }) => {
  const last = events.at(-1);
  const length = last.at + last.duration;
  const baseScore = melodyScore({ length, events, chords });
  const levels = [[chords && !fingerstyle ? '分解伴奏' : '入门旋律', fingerstyle ? { ...baseScore, guitar: true } : baseScore]];
  if (fingerstyle) levels.push(['完整指弹', arrange({ bars: fingerstyle, meter: 4, capo: 0 })]);
  return [id, { title, hints:['显示六线谱','隐藏六线谱'], levels }];
}));
