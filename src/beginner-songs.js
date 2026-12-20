import { melodyScore } from './melody-score.js';

// Original single-note practice arrangements of traditional melodies.
// A token is a C-major scale degree, optionally followed by :beats.
// Degree 0 is a rest; 8 and 9 are the upper C and D.
const positions = [
  null, [2, 1, 60], [2, 3, 62], [1, 0, 64], [1, 1, 65], [1, 3, 67],
  [1, 5, 69], [1, 7, 71], [1, 8, 72], [1, 10, 74],
  [3, 0, 55], [3, 2, 57], [2, 0, 59],
];
const tunes = [
  ['twinkle', '小星星', 1, 4, '1 1 5 5 | 6 6 5:2 | 4 4 3 3 | 2 2 1:2 | 5 5 4 4 | 3 3 2:2 | 5 5 4 4 | 3 3 2:2 | 1 1 5 5 | 6 6 5:2 | 4 4 3 3 | 2 2 1:2'],
  ['frere-jacques', '两只老虎', 2, 4, '1 2 3 1 | 1 2 3 1 | 3 4 5:2 | 3 4 5:2 | 5:.5 6:.5 5:.5 4:.5 3 1 | 5:.5 6:.5 5:.5 4:.5 3 1 | 1 10 1:2 | 1 10 1:2'],
  ['mary-lamb', '玛丽有只小羊羔', 1, 4, '3 2 1 2 | 3 3 3:2 | 2 2 2:2 | 3 5 5:2 | 3 2 1 2 | 3 3 3 3 | 2 2 3 2 | 1:4'],
  ['happy-new-year', '新年好', 1, 3, '1:.5 1:.5 1 10 | 3:.5 3:.5 3 1 | 1:.5 3:.5 5 5 | 4:.5 3:.5 2:2 | 2:.5 3:.5 4 4 | 3:.5 2:.5 3 1 | 1:.5 3:.5 2 10 | 12:.5 2:.5 1:2'],
  ['london-bridge', '伦敦桥', 1, 4, '5 6 5 4 | 3 4 5:2 | 2 3 4:2 | 3 4 5:2 | 5 6 5 4 | 3 4 5:2 | 2:2 5:2 | 3 1:3'],
  ['row-your-boat', '划呀划小船', 3, 4, '1 1 1:.6666666667 2:.3333333333 3 | 3:.6666666667 2:.3333333333 3:.6666666667 4:.3333333333 5:2 | 8:.3333333333 8:.3333333333 8:.3333333334 5:.3333333333 5:.3333333333 5:.3333333334 3:.3333333333 3:.3333333333 3:.3333333334 1:.3333333333 1:.3333333333 1:.3333333334 | 5:.6666666667 4:.3333333333 3:.6666666667 2:.3333333333 1:2'],
  ['happy-birthday', '生日快乐', 2, 3, '0:2 10:.5 10:.5 | 11 10 1 | 12:2 10:.5 10:.5 | 11 10 2 | 1:2 10:.5 10:.5 | 5 3 1 | 12 11 4:.5 4:.5 | 3 1 2 | 1:3'],
  ['auld-lang-syne', '友谊地久天长', 2, 4, '0:3 10 | 1:1.5 1:.5 1 3 | 2:1.5 1:.5 2 3 | 1:1.5 1:.5 3 5 | 6:3 6 | 5:1.5 3:.5 3 1 | 2:1.5 1:.5 2 3 | 1:1.5 12:.5 12 10 | 1:3 6 | 5:1.5 3:.5 3 1 | 2:1.5 1:.5 2 6 | 5:1.5 3:.5 3 5 | 6:3 6 | 5:1.5 3:.5 3 1 | 2:1.5 1:.5 2 3 | 1:1.5 12:.5 12 10 | 1:4'],
];
// Lower degrees 10, 11 and 12 represent G3, A3 and B3.

export const beginnerSongs = tunes.map(([id, title, tier]) => ({
  id, title, tier, key: 'C', track: 'finger', artist: '传统旋律 · Fretly 入门编配', playable: true,
}));

export const beginnerScores = Object.fromEntries(tunes.map(([id, title, , meter, notation]) => {
  const bars = notation.split('|');
  const events = bars.flatMap((bar, index) => {
    let offset = 0;
    return bar.trim().split(/\s+/).flatMap(token => {
      const [degree, beats = '1'] = token.split(':');
      const at = index * meter + Number(offset.toFixed(8));
      const duration = Number(beats);
      offset += duration;
      const position = positions[Number(degree)];
      if (!position) return [];
      const [string, fret, midi] = position;
      return [{ at, duration, string, fret, notes: [midi] }];
    });
  });
  return [id, { title, hints: ['显示六线谱', '隐藏六线谱'],
    levels: [['入门旋律', melodyScore({ length: bars.length * meter, events }, meter)]] }];
}));
