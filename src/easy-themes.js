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

const themes = [
  { id:'castle-theme', title:'天空之城 · 单音主题', key:'Em', artist:'久石让', tier:1, bpm:72, skill:'弱起与长音 · 前四品',
    events:melody(`-:3 E:.5 Fs:.5 | G:1.5 Fs:.5 G B | Fs:3 lowB |
      E:1.5 D:.5 E G | D:3 lowB | lowC:1.5 lowB:.5 lowC G | lowB:2 G G:.5 G:.5 |
      Fs:2 lowCs Fs | Fs:2 Ds E:.5 Fs:.5 | G:1.5 Fs:.5 G B | Fs:3 lowB |
      E:1.5 D:.5 E G | D:3 lowB | lowC G:.5 Fs:.5 E G | A:1.5 B:.5 G:2 |
      G:.5 Fs:.5 E Fs Ds | E:4`) },
  { id:'farewell-theme', title:'送别', key:'G', artist:'李叔同填词', tier:1, bpm:76, skill:'单音主题 · 二分音符与换弦',
    events:melody(`d B d g | e:.5 g:.5 d:3 | d G A B | A:.5 G:.5 A:3 |
      d B d g | e:.5 g:.5 d:3 | d A B:1.5 A:.5 | G:4 |
      e e e g | g:2 e d | d B d e | d:4 |
      d B d g | e:.5 g:.5 d:3 | d A B:1.5 A:.5 | G:4`) },
  { id:'moon-theme', title:'月亮代表我的心', key:'G', artist:'邓丽君', tier:2, bpm:68, skill:'单音主歌 · 跨弦与弱起',
    events:melody(`-:3 D | G:1.5 B:.5 d g | fs:1.5 e:.5 d:2 |
      B A G B | A:3 G:.5 A:.5 | B:1.5 A:.5 G:2 | B:1.5 A:.5 G:2 |
      B A G E | A:3 D | G:1.5 B:.5 d g | fs:1.5 e:.5 d:2 |
      B A G B | A:3 G:.5 A:.5 | B:1.5 A:.5 G:2 | B:1.5 A:.5 G:2 |
      A B A G | G:4`) },
  { id:'flowers-verse', title:'那些花儿 · 分解伴奏', key:'C', artist:'朴树', tier:2, bpm:80, skill:'主歌 · 根音与高三弦',
    url:'https://chord4.com/tabs/25911', events:accompaniment, chords:flowers },
];

export const easySongs = themes.map(({ events, chords, ...info }) => ({ ...info, track:'finger', playable:true }));
export const easyScores = Object.fromEntries(themes.map(({ id, title, events, chords }) => {
  const last = events.at(-1);
  const length = last.at + last.duration;
  return [id, { title, hints:['显示六线谱','隐藏六线谱'],
    levels:[[chords ? '分解伴奏' : '入门旋律', melodyScore({ length, events, chords })]] }];
}));
