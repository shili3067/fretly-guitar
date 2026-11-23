import assert from 'node:assert/strict';
import test from 'node:test';
import { hour, learningMilestones, reachedMilestoneHours } from '../src/learning-milestones.js';

test('阶段达成日期按练习日期累计，用时包含没有练习的日子', () => {
  const activity = {
    '2026-03-10': { fitness: 16 * hour },
    '2026-03-07': { guitar: hour },
    '2026-03-09': { guitar: 5 * hour, perfumery: 2 * hour },
  };
  const stages = learningMilestones(activity, 24 * hour);
  assert.deepEqual(stages.filter(stage => [1, 2, 8, 24].includes(stage.hours))
    .map(stage => [stage.hours, stage.date, stage.elapsedDays]), [
    [1, '2026-03-07', 0],
    [2, '2026-03-09', 2],
    [8, '2026-03-09', 2],
    [24, '2026-03-10', 3],
  ]);
  assert.equal(stages.find(stage => stage.hours === 50).reached, false);
});

test('旧存档无日期的时长计入成就，无法确定的达成日期留空', () => {
  const activity = {
    '2026-03-07': { guitar: 0.5 * hour },
    '2026-03-09': { guitar: 7.5 * hour },
  };
  const stages = learningMilestones(activity, 24 * hour);
  assert.ok(stages.filter(stage => stage.hours <= 24)
    .every(stage => stage.reached && stage.date === null && stage.elapsedDays === null));
  const confirmed = learningMilestones(activity, 8.5 * hour).find(stage => stage.hours === 8);
  assert.equal(confirmed.date, '2026-03-09');
});

test('补充的时间节点也能触发达成，并且 1000 小时是终点', () => {
  assert.equal(reachedMilestoneHours(4 * hour - 1), 2);
  assert.equal(reachedMilestoneHours(4 * hour), 4);
  assert.equal(reachedMilestoneHours(525 * hour), 500);
  assert.equal(reachedMilestoneHours(550 * hour), 550);
  assert.equal(reachedMilestoneHours(1001 * hour), 1000);
  assert.equal(learningMilestones({}, 1000 * hour).at(-1).label, '你做到了');
});
