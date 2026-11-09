// 今日训练课表：按当天可用时间分配到各练习位，最弱的技能线多分一点时间。
// 'rhythm' 保留在数组里只为保持练习位编号不变；它已并入 chords（和弦节奏），不再排课。
export const SLOTS = ['fretboard', 'rhythm', 'chords', 'song', 'ear'];
export const PLAN_SLOTS = SLOTS.filter(slot => slot !== 'rhythm');
export const BUDGETS = [20, 35, 45, 60];

const BASE = { fretboard: 0.12, chords: 0.34, song: 0.4, ear: 0.14 };
const SLOT_OF_TRACK = { fretboard: 'fretboard', strum: 'chords', finger: 'song', sing: 'chords', ap: 'ear' };
const REASON = {
  fretboard: '热身：左手独立与右手拨弦',
  chords: '节奏 + 换和弦：闷音稳拍 → 单和弦 → 换和弦',
  song: '曲目：分段→串联→完整',
  ear: '听音：短时高频最有效',
};

/**
 * @param {number} budget 分钟
 * @param {(slot: string) => boolean} open 练习位是否已解锁
 * @param {{track: string, level: number}[]} levels 各技能线等级（找最弱项）
 */
export function planDay(budget, open, levels = []) {
  const weights = { ...BASE };
  const candidates = levels.filter(item => SLOT_OF_TRACK[item.track] && open(SLOT_OF_TRACK[item.track]));
  const weakest = candidates.sort((a, b) => a.level - b.level)[0];
  if (weakest && candidates.some(item => item.level > weakest.level)) {
    const slot = SLOT_OF_TRACK[weakest.track];
    weights[slot] += 0.08;
    weights.song -= slot === 'song' ? 0 : 0.08;
  }
  for (const slot of PLAN_SLOTS) if (!open(slot)) {
    const spare = weights[slot];
    weights[slot] = 0;
    const targets = PLAN_SLOTS.filter(other => open(other) && other !== 'ear');
    for (const other of targets) weights[other] += spare / targets.length;
  }
  const active = PLAN_SLOTS.filter(slot => weights[slot] > 0);
  const sum = active.reduce((total, slot) => total + weights[slot], 0);
  const raw = active.map(slot => ({ slot, exact: budget * weights[slot] / sum }));
  const items = raw.map(({ slot, exact }) => ({ slot, minutes: Math.max(3, Math.floor(exact)), exact }));
  let diff = budget - items.reduce((total, item) => total + item.minutes, 0);
  const order = [...items].sort((a, b) => (b.exact - b.minutes) - (a.exact - a.minutes));
  for (let i = 0; diff !== 0 && i < 100; i++) {
    const item = diff > 0 ? order[i % order.length] : [...items].sort((a, b) => b.minutes - a.minutes)[0];
    item.minutes += diff > 0 ? 1 : -1;
    diff += diff > 0 ? -1 : 1;
  }
  const focusSlot = weakest && candidates.some(item => item.level > weakest.level) ? SLOT_OF_TRACK[weakest.track] : null;
  return items.map(({ slot, minutes }) => ({ slot, minutes, focus: slot === focusSlot, reason: REASON[slot] }));
}
