// 示范音和画面同步：把一段声音拆成时间步，再算出每一步该点亮图上的哪些位置。
import { staffNoteCount } from './staff-layout.js';

const OPEN_STRINGS = [64, 59, 55, 50, 45, 40];

/** 按时间排好的发声点，同一时刻的音合成一步 */
export function soundSteps(sound) {
  const steps = new Map();
  const add = (at, midis) => steps.set(at, [...(steps.get(at) ?? []), ...midis]);
  (sound.notes ?? []).forEach((notes, i) => add(sound.beats?.[i] ?? i, notes));
  (sound.hits ?? []).forEach(at => add(at, []));
  return [...steps].sort((a, b) => a[0] - b[0]).map(([at, midis]) => ({ at, midis }));
}

/** 当前拍落在第几步，还没开始是 -1 */
export function stepAt(steps, beat) {
  let found = -1;
  for (let i = 0; i < steps.length && steps[i].at <= beat + .001; i++) found = i;
  return found;
}

/** 这一步点亮图上第几项。card.sync 可以逐步指定；否则按顺序走，到头循环 */
export function syncTargets(card, step) {
  if (step < 0) return [];
  if (card.sync) return [card.sync[step] ?? []].flat();
  const visual = card.visual ?? {};
  const count = visual.seats?.length ?? visual.tab?.length ?? visual.frets?.notes.length ?? visual.box?.dots.length ?? (visual.staff ? staffNoteCount(visual.staff) : 0);
  return count ? [step % count] : [];
}

/** 这些音分别在和弦图的哪根弦上（0 = 第 1 弦） */
export function chordStrings(frets, midis) {
  return frets.flatMap((fret, i) => fret >= 0 && midis.includes(OPEN_STRINGS[i] + fret) ? [i] : []);
}
