// 把示范音排到指板上（纯函数）：每个音落在哪根弦、第几品，以及画面要显示哪几品。
// 尽量用低把位和空弦，和初学者实际按的位置一致。
export const OPEN_STRINGS = [64, 59, 55, 50, 45, 40]; // 第 1 弦 → 第 6 弦
const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
export const noteName = midi => NAMES[((midi % 12) + 12) % 12];

/** 一个时刻的几个音各放在哪根弦上：同一根弦只放一个，优先品位低的 */
export function placeNotes(midis) {
  const used = new Set();
  const placed = [];
  for (const midi of [...midis].sort((a, b) => a - b)) {
    const options = OPEN_STRINGS.map((open, i) => ({ string: i + 1, fret: midi - open, midi }))
      .filter(spot => spot.fret >= 0 && spot.fret <= 15 && !used.has(spot.string))
      .sort((a, b) => a.fret - b.fret || b.string - a.string);
    if (!options.length) continue;
    used.add(options[0].string);
    placed.push(options[0]);
  }
  return placed;
}

/** 画面显示的品位范围：base 是最左边那根品丝（0 = 琴枕），last 是最右一品 */
export function fretWindow(spots) {
  const frets = spots.map(spot => spot.fret).filter(fret => fret > 0);
  if (!frets.length || Math.max(...frets) <= 5) return { base: 0, last: 5 };
  const base = Math.min(...frets) - 1;
  return { base, last: Math.max(Math.max(...frets), base + 5) };
}

/** 整段示范：每一步在第几拍、弹哪些位置 */
export function neckSteps(steps) {
  const timeline = steps.map(step => ({ at: step.at, spots: placeNotes(step.midis) }));
  const all = timeline.flatMap(step => step.spots);
  return { timeline, window: fretWindow(all), beats: Math.max(1, Math.ceil(Math.max(0, ...steps.map(step => step.at)) + 1)), pitched: all.length > 0 };
}
