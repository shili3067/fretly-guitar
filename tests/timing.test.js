import { test } from 'node:test';
import assert from 'node:assert/strict';
import { expectedBeats, nearest, scoreCycle } from '../src/progress/timing.js';

const quarter = [0, 1, 2, 3].map(at => ({ at, notes: [60] }));

test('应弹位置：跳过空挥', () => {
  const events = [{ at: 0, arrow: '↓', notes: [1] }, { at: 0.5, arrow: '·', notes: [] }, { at: 1, arrow: '↑', notes: [1] }];
  assert.deepEqual(expectedBeats(events, 4), [0, 1]);
});

test('最近位置可以跨循环（第 4 拍末尾提前弹下一个第 1 拍）', () => {
  const near = nearest(3.95, [0, 1, 2, 3], 4);
  assert.equal(near.at, 0);
  assert.ok(Math.abs(near.diff + 0.05) < 1e-9);
});

test('全部准时 = 干净；偏差 >60ms = 不干净', () => {
  const expected = expectedBeats(quarter, 4);
  const ok = scoreCycle([0.02, 1.01, 1.98, 3.03], expected, 4, 60);
  assert.equal(ok.clean, true);
  assert.ok(ok.meanAbs < 25);
  const late = scoreCycle([0.1, 1.1, 2.1, 3.1], expected, 4, 60);
  assert.equal(late.clean, false);
  assert.ok(late.bias > 90, '整体拖拍为正');
});

test('漏弹不算干净，没怎么弹不计入', () => {
  const expected = expectedBeats(quarter, 4);
  const missing = scoreCycle([0, 1, 2], expected, 4, 60);
  assert.equal(missing.clean, false);
  assert.equal(missing.played, true);
  assert.equal(scoreCycle([], expected, 4, 60).played, false);
});

test('多弹两下以上不干净', () => {
  const expected = expectedBeats(quarter, 4);
  assert.equal(scoreCycle([0, 0.5, 1, 1.5, 2, 3], expected, 4, 60).clean, false);
});
