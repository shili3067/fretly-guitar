import { test } from 'node:test';
import assert from 'node:assert/strict';
import { songProgress } from '../src/progress/song.js';

test('部分掌握、末尾不足四小节和练习时间分别计算', () => {
  const score = { length: 41 * 4, meter: 4 };
  const p = songProgress({ id: 'song' }, score, { sectionMastery: { song: 3 }, progress: { songTime: { song: 125000 } } });
  assert.deepEqual([p.sections, p.total, p.percent, p.minutes], [3, 11, 27, 2]);
});
test('计时不自动变成掌握；无谱仍显示待导入，确认全曲后才满格', () => {
  const state = { progress: { songTime: { song: 3600000 } } };
  assert.equal(songProgress({id:'song'}, null, state).percent, 0);
  assert.equal(songProgress({id:'song'}, null, state).label, '待导入 SVG');
  state.mastered = {song:true};
  assert.equal(songProgress({id:'song'}, null, state).percent, 100);
});
