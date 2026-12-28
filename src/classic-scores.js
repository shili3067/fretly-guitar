import { classics } from './classic-songs.js';
import { chordShapes, melodyScore } from './melody-score.js';

const tuning = [64, 59, 55, 50, 45, 40];

// 低音按和弦图从六弦往下选。三拍子在第二拍补内声，四拍子在第三拍交替低音。
export function arrange({ bars, meter = 4, capo = 0, id }) {
  const chords = [];
  const events = [];
  let leadString;
  bars.forEach(([symbol, ...line], bar) => {
    const [first, second] = symbol.split(':');
    chords.push(second ? [first, second] : first);
    const ending = bar === bars.length - 1;
    line.forEach((pitch, i) => {
      const parts = [];
      if (pitch) {
        const index = tuning.findIndex(open => open <= pitch);
        leadString = index + 1;
        parts.push({ string: index + 1, fret: pitch - tuning[index], role: 'melody' });
      }
      const chord = second && i >= 4 ? second : first;
      const shape = chordShapes[chord];
      const available = shape.flatMap((fret, index) => fret < 0 ? [] : [{ string: 6 - index, fret }]);
      const alternate = !second && i === (meter === 3 ? 2 : 4);
      const bass = !i || (second && i === 4) || alternate;
      const fill = !pitch && i % 2 === 0 && i > 0 && !ending;
      if (bass || fill) {
        const root = !i || (second && i === 4);
        const choices = root ? available : available.slice(alternate ? 1 : 2);
        const part = choices.find(p => p.string !== leadString &&
          p.string > (id === 'butter-fly' ? leadString ?? 0 : parts[0]?.string ?? 1) &&
          (!p.fret || !parts[0]?.fret || Math.abs(parts[0].fret - p.fret) <= 4));
        if (part) parts.push({ ...part, role: bass ? 'bass' : 'inner' });
      }
      if (!parts.length) return;
      const frets = Array(6).fill(null);
      const notes = parts.map(({ string, fret }) => {
        frets[string - 1] = fret;
        return tuning[string - 1] + fret + capo;
      });
      events.push({ at: bar * meter + i / 2, string: parts[0].string, fret: parts[0].fret,
        notes, parts, frets, scoreCapo: capo, letRing: true });
    });
  });
  const length = bars.length * meter;
  events.forEach((event, i) => { event.duration = (events[i + 1]?.at ?? length) - event.at; });
  return { ...melodyScore({ length, events, chords, beatGroups: true }, meter), guitar: true };
}

export const classicScores = Object.fromEntries(classics.map(song => [song.id, {
  title: song.title, hints: ['显示六线谱', '隐藏六线谱'],
  levels: [['指弹练习版', arrange(song)]],
}]));
