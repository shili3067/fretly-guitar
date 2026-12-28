import { fingerstyleEditions } from './fingerstyle-editions.js';
import { chordShapes, melodyScore } from './melody-score.js';

const twinklePhrase = [
  ['C', 60,0,60,0,67,0,67,0],
  ['Fmaj7', 69,0,69,0,67,0,0,0],
  ['Fmaj7', 65,0,65,0,64,0,64,0],
  ['C', 62,0,62,0,60,0,0,0],
];
const bridge = [
  ['C', 67,0,67,0,65,0,65,0],
  ['G', 64,0,64,0,62,0,0,0],
];
const twinkle = fingerstyleEditions({
  id: 'twinkle', title: '小星星', artist: '传统旋律 · 站内编配',
  key: 'C', meter: 4, bars: [...twinklePhrase, ...bridge, ...bridge, ...twinklePhrase],
  tiers: [1,3,6], speeds: [60,60,82],
});
twinkle.songs[1].skill = '每小节第一拍齐拨 · 双声部入门 · 12 小节';
twinkle.songs[2].skill = '交替低音与高声部旋律 · 12 小节';

const studies = [
  {
    id: 'moving-bass-study', title: '下行低音 · 指弹练习曲', key: 'C', bpm: 76,
    skill: '原创 · 转位、和弦旋律、反拍',
    harmony: ['Cmaj9','Em/B','Am','Am/G','Fadd9','C/E','Dm7','G13',
      'Cmaj9','Em/B','Am','Am/G','Fadd9','C/E','G13','Cmaj9'],
    // 低音与高声部轮流接力，空档留给两根内声弦。
    patterns: [
      [[0,0,2,3],[.5,1],[1,2],[1.5,3],[2,1,2],[2.5,1],[3,3],[3.5,2]],
      [[0,0,3],[.5,2],[1.5,1,3],[2,2],[2.5,1],[3,3],[3.5,2]],
    ],
  },
  {
    id: 'altered-dominant-study', title: '半减七的回转 · 指弹练习曲', key: 'Am', bpm: 82,
    skill: '原创 · 半减七、减七、变音属七、高把位',
    harmony: ['Am','Dm7b5','G13','Cmaj9','Fadd9','Bdim7','E7b9','Am',
      'Am/G','Fadd9','Bdim7','E7b9','Am','Dm7b5','E7b9','Am'],
    patterns: [
      [[0,0,2,3],[.5,1],[1,2],[1.5,3],[2,0,2],[2.5,3],[3,1],[3.5,2]],
      [[0,0,3],[.5,1],[.75,2],[1.5,3],[2,1,2,3],[2.5,0],[3,2],[3.5,3]],
    ],
  },
];

const tuning = [64,59,55,50,45,40];
function buildStudy({ title, harmony, patterns }) {
  const events = harmony.flatMap((symbol, bar) => {
    const voicing = chordShapes[symbol].flatMap((fret, i) =>
      fret < 0 ? [] : [{ string: 6 - i, fret }]);
    const notes = [...voicing.slice(0, 3), voicing.at(-1)];
    const steps = bar === harmony.length - 1 ? [[0,0,1,2,3]] : patterns[bar % patterns.length];
    return steps.map(([beat, ...indices], index) => {
      const parts = indices.map(i => ({
        ...notes[i], role: i === 0 ? 'bass' : i === 3 ? 'melody' : 'inner',
      }));
      const frets = Array(6).fill(null);
      const pitches = parts.map(part => {
        frets[part.string - 1] = part.fret;
        return tuning[part.string - 1] + part.fret;
      });
      return {
        at: bar * 4 + beat, duration: (steps[index + 1]?.[0] ?? 4) - beat,
        string: parts[0].string, fret: parts[0].fret,
        notes: pitches, parts, frets, letRing: true,
      };
    });
  });
  const score = melodyScore({ length: harmony.length * 4, events, chords: harmony });
  return { title, hints: ['显示六线谱', '隐藏六线谱'], levels: [['和弦旋律', { ...score, guitar: true }]] };
}

export const fingerstyleStudySongs = [
  ...twinkle.songs.slice(1),
  ...studies.map(({ harmony, patterns, ...song }) => ({
    ...song, artist: '站内原创', track: 'finger', playable: true, tier: 7, version: '困难',
  })),
];
export const fingerstyleStudyScores = Object.fromEntries(
  fingerstyleStudySongs.map(song => [song.id, twinkle.scores[song.id] ?? buildStudy(studies.find(s => s.id === song.id))]),
);
