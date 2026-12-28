import { beginnerScores } from './beginner-songs.js';
import { fingerstyleEditions } from './fingerstyle-editions.js';
import { melodyScore } from './melody-score.js';

const harmony = ['G', 'C', 'G', 'C', 'F', 'C', 'G', 'C:G', 'C',
  'C', 'G', 'C', 'F', 'C', 'G', 'C:G', 'C'];
const bars = harmony.map(chord => [chord, ...Array(8).fill(0)]);
for (const { at, notes } of beginnerScores['auld-lang-syne'].levels[0][1].events) {
  bars[Math.floor(at / 4)][1 + (at % 4) * 2] = notes[0];
}
const auld = fingerstyleEditions({
  id: 'auld-lang-syne', title: '友谊地久天长', artist: '苏格兰民歌',
  key: 'C', meter: 4, bars, tiers: [2, 4, 7], speeds: [66, 76, 88],
});

const tuning = [64, 59, 55, 50, 45, 40];
function pluck(at, parts, capo = 0) {
  const frets = Array(6).fill(null);
  const notes = parts.map(({ string, fret }) => {
    frets[string - 1] = fret;
    return tuning[string - 1] + fret + capo;
  });
  return { at, parts, frets, notes, string: parts[0].string, fret: parts[0].fret,
    letRing: true, scoreCapo: capo };
}

function render(song, events, { length, meter, repeats = [] }) {
  events.forEach((event, i) => {
    const end = (Math.floor(event.at / meter) + 1) * meter;
    event.duration = Math.min(end, events[i + 1]?.at ?? length) - event.at;
  });
  const score = melodyScore({ length, events }, meter);
  return { title: song.title, hints: ['显示六线谱', '隐藏六线谱'],
    levels: [[song.skill, { ...score, guitar: true, repeats }]] };
}

// 每两拍一组，按高音、低音、内声列出弦品。括号内延音不重复触弦。
// https://www.guitartabs.cc/tabs/s/sting/shape_of_my_heart_tab_ver_6.html
const motif = [
  [[2,10], [5,9], [4,11]], [[2,9], [5,7], [3,6]],
  [[2,7], [6,7], [4,9]], [[2,7], [6,7], [4,9], [3,10], [6,9]],
];
function intro(song, stage) {
  const events = [];
  for (let i = 0; i < 8; i++) {
    const [top, low, middle, turn, next] = motif[i % 4];
    const at = i * 2;
    const part = ([string, fret], role = 'melody') => ({ string, fret, role });
    const pair = (time, high, bass) => events.push(pluck(time,
      stage ? [part(high), part(bass, 'bass')] : [part(high)]));
    pair(at, top, low);
    if (turn) {
      if (stage === 2) events.push(pluck(at + .5, [part(middle, 'inner')]));
      pair(at + 1, turn, next);
    } else {
      const inner = i === 4 ? [4,12] : middle;
      if (stage === 2) events.push(pluck(at + 1, [part(inner, 'inner')]));
      events.push(pluck(at + 1.5, [part(top)]));
    }
  }
  return render(song, events, { meter: 4, length: 16 });
}

export const shape = {
  id: 'shape-of-my-heart', track: 'finger', tier: 8, title: 'Shape of My Heart',
  artist: 'Sting', key: 'F#m', bpm: 84, playable: true,
  skill: '《这个杀手不太冷》片尾曲 · 前奏节选 · 4 小节分解指弹',
  url: 'https://www.guitartabs.cc/tabs/s/sting/shape_of_my_heart_tab_ver_6.html',
};

const sources = ['sound-of-silence-fs', 'city-of-stars', 'creep-chords', 'por-una-cabeza', shape.id];
export function addEditions(songs) {
  songs.push(...auld.songs.slice(1));
  for (const id of sources) {
    const original = songs.find(song => song.id === id);
    const work = original.title.split(' · ')[0];
    for (const [stage, version] of ['简单', '中级'].entries()) {
      const focus = stage ? '高声部与低音' : '单音练习';
      songs.push({ ...original, id: id + (stage ? '-mid' : '-easy'), work, version,
        title: work + ' · ' + version + '指弹', tier: stage ? 6 : 3,
        bpm: Math.round((original.bpm ?? 96) * (stage ? .85 : .7)),
        skill: (id === shape.id ? '《这个杀手不太冷》前奏节选' : '原谱简化') + ' · ' + focus });
    }
  }
}

function simplify(song, source, stage) {
  const capo = song.capo ?? 0;
  const events = [];
  const position = (note, role) => {
    const index = tuning.findIndex(open => open + capo <= note);
    return { string: index + 1, fret: note - tuning[index] - capo, role };
  };
  for (const { at, notes, arrow } of source.events) {
    if (arrow === '×' || !notes.length) continue;
    const high = Math.max(...notes);
    const low = Math.min(...notes);
    const lead = position(high, 'melody');
    const bass = position(low, 'bass');
    const parts = [lead];
    // 快速装饰音只在中级保留。低音不得占用旋律弦或要求大跨度伸展。
    if (!stage && events.length && at - events.at(-1).at < .5 && at % .5 !== 0) continue;
    if (stage && bass.string > lead.string &&
        (!lead.fret || !bass.fret || Math.abs(lead.fret - bass.fret) <= 4)) parts.push(bass);
    events.push(pluck(at, parts, capo));
  }
  return render(song, events, source);
}

export function addScores(scores, songs) {
  for (const song of auld.songs.slice(1)) scores[song.id] = auld.scores[song.id];
  scores[shape.id] = intro(shape, 2);
  for (const id of sources) {
    for (const [stage, suffix] of ['-easy', '-mid'].entries()) {
      const song = songs.find(item => item.id === id + suffix);
      scores[song.id] = id === shape.id ? intro(song, stage)
        : simplify(song, scores[id].levels[0][1], stage);
    }
  }
}
