import { fingerstyleEditions } from './fingerstyle-editions.js';

import { events } from '../assets/scores/end-of-world-guistudy/events.js';
import { normalizeScoreEvents } from './score-events.js';

// 据站内 36 小节 12/8 原谱整理。每格一个八分音符，0 延续前一个音。
// 三档共用旋律与段落。前奏、主歌、过门、副歌、回到主歌、尾声均保留。
const intro = [
  ['C:G/B', 48,0,0,60,0,0,47,0,0,59,0,0],
  ['Am:G', 45,0,0,60,0,0,43,0,0,59,0,0],
];
const verse = [
  ['C', 64,0,0,0,64,62,60,0,0,0,64,69],
  ['G', 67,0,0,0,0,0,0,0,0,0,0,0],
  ['Am',60,0,0,0,60,59,57,0,0,60,0,65],
  ['Em',64,0,0,0,0,0,0,0,0,0,0,0],
  ['Dm',62,0,0,69,0,67,69,0,0,62,67,69],
  ['Em:A7',71,0,0,0,67,64,67,0,0,0,0,64],
];
const turnaround = [
  ['Dm',69,0,0,67,0,0,65,0,64,0,62,64],
  ['F:G',65,0,0,0,0,0,0,0,0,0,0,0],
];
const cadence = [
  ['Dm:G',69,0,65,62,0,60,59,0,0,0,0,62],
  ['C',60,0,0,0,0,0,0,0,0,0,0,0],
];
const bridge = [
  ['F',57,0,57,60,0,0,65,0,65,69,0,69],
  ['C',67,0,64,0,0,0,0,0,0,0,0,64],
  ['G7',65,64,65,0,0,65,67,0,0,0,64,67],
  ['C',64,0,0,0,0,0,0,0,0,60,0,67],
  ['Em',71,0,0,67,0,64,67,0,0,0,64,67],
  ['A7',71,0,0,67,0,64,67,0,0,0,0,64],
];
const bars = [
  ...intro, ...verse, ...turnaround, ...verse, ...cadence,
  ...bridge,
  ['Dm',69,0,0,0,67,0,65,64,62,0,64,0],
  turnaround[1],
  ...verse.slice(0,2),
  ['Am',60,0,0,0,60,62,64,0,0,60,0,65],
  ...verse.slice(3), cadence[0], ...intro, cadence[1],
];

export const endOfWorld = fingerstyleEditions({
  id: 'end-of-world', title: 'The End of the World', artist: 'Skeeter Davis',
  accompaniment: normalizeScoreEvents(events),
  key: 'C', meter: 6, bars, tiers: [2, 4, 6], speeds: [96, 108, 120],
  url: 'https://guistudy.com/tabs/oOFJjnKH',
});
endOfWorld.songs[0].skill = '主旋律与长音填充 · 36 小节 · 12/8';
