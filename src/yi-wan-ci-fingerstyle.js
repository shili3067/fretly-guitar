import { melody } from '../assets/scores/yi-wan-ci/melody.js';
import { fingerstyleEditions } from './fingerstyle-editions.js';

// 采用原弹唱谱主歌、两段副歌的实际起拍，简谱首调 1 对应 G 指法。
// 保留低八度的主歌，过门改写成三小节收束，避免接入下一段反复。
const verse = ['G:D/F#', 'Em7', 'C', 'G', 'D'];
const refrain = ['G', 'Em', 'C', 'G', 'Em7', 'C', 'G', 'D'];
const bars = ['G', 'G', ...verse, 'G', ...verse, ...refrain, ...refrain, 'D', 'C', 'G']
  .map(chord => [chord, ...Array(16).fill(0)]);

for (const { at, notes } of melody) {
  if (at >= 115.5) break;
  if (at < 7.5 && at >= 4) continue;
  bars[Math.floor(at / 4)][1 + (at % 4) * 4] = notes[0] + 7;
}
// 首句两个音位于伴奏第一次起拍之前，不能由小节尾部反推。
bars[1][1] = 57;
bars[1][2] = 59;
// 跨小节连线仅在起音处拨弦。
for (const at of [12, 20, 24, 28, 36, 44, 48, 52, 60, 64, 76, 80, 84, 88, 92, 96, 108, 112]) {
  const previous = bars[at / 4 - 1];
  const current = bars[at / 4];
  if ((previous[16] || previous[15]) === current[1]) current[1] = 0;
}
bars[29][1] = 69;
bars[29][9] = 66;
bars[30][1] = 64;
bars[30][9] = 60;
bars[31][1] = 55;

const edition = fingerstyleEditions({
  id: 'yi-wan-ci', title: '一万次悲伤', artist: '逃跑计划', key: 'G',
  meter: 4, subdivision: 4, carryLead: true, bars, tiers: [3, 6, 7], speeds: [68, 82, 96],
  url: 'https://yopu.co/view/gXg8vAKP',
});
export const yiWanCiFingerstyleSong = { ...edition.songs[2], id: 'yi-wan-ci-fs' };
export const yiWanCiFingerstyleScore = edition.scores['yi-wan-ci-hard'];
