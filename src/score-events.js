// 所有曲谱进入播放器前的唯一入口。不管谱从哪来，导入程序只要按这份约定写字段：
//   notes        这一刻真正要拨响的音（MIDI）
//   tied: [midi] 延音线后面的音：不发声，只延长前一个同音
//   legato: [midi] 或 true  击弦 / 勾弦 / 滑音：不重新拨弦，由同一根弦上一个音滑过来
//   letRing: true           let ring：不受小节线限制
import { extendTie } from './import/nier.js';

export function normalizeScoreEvents(events) {
  if (!events.some(event => event.tied?.length)) return events;
  const out = [];
  for (const source of [...events].sort((a, b) => a.at - b.at)) {
    const { tied = [], ...event } = source;
    const end = event.at + event.duration;
    for (const midi of tied) extendTie(out, midi, end);
    event.notes = (event.notes ?? []).filter(midi => !tied.includes(midi));
    if (event.notes.length || event.arrow) out.push(event);
  }
  return out;
}

// Expand only repeat passages fully present in the current selection.
export function expandScoreRepeats(bars, repeats = []) {
  return bars.flatMap((bar, index) => {
    const repeat = repeats.find(({ from, to }) => to === bar &&
      bars[index - (to - from)] === from &&
      bars.slice(index - (to - from), index + 1).every((number, offset) => number === from + offset));
    if (!repeat) return [bar];
    const passage = bars.slice(index - (repeat.to - repeat.from), index + 1);
    return [bar, ...Array.from({ length: repeat.times - 1 }, () => passage).flat()];
  });
}
