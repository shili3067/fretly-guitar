// 练习选择器：按难度排序、分档（入门 / 进阶 / 高手），每项显示最好速度和对应的等级考核。
import { LEVEL_GATES } from '../progress/tracks.js';
import { studyLessons } from '../study-courses.js';

/** 练习项 ID → 第一次在哪条线、哪一级的考核里出现 */
export const GATE_OF = {};
for (const [track, rows] of Object.entries(LEVEL_GATES)) {
  rows.forEach((row, i) => row.forEach(req => {
    if (req.type === 'bpm' && !GATE_OF[req.item]) GATE_OF[req.item] = { track, level: i + 2, bpm: req.bpm };
  }));
}

const courseRank = id => {
  const i = studyLessons.findIndex(lesson => lesson.id === id);
  return i < 0 ? 0 : (i + 1) * 10;
};

/** 难度分：出现在等级考核里的按考核等级排（每级 40 分）；其余按解锁要求（累计分钟、前置课） */
export function difficulty(info = {}, gate) {
  return gate ? (gate.level - 2) * 40 : Math.max(info.minutes ?? 0, courseRank(info.course));
}

export const TIERS = [['入门', 60], ['进阶', 160], ['高手', Infinity]];
