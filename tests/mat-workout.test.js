import test from 'node:test';
import assert from 'node:assert/strict';
import {
  byId,
  exercises,
  itemFor,
  newSession,
  timelineFor,
  updateSession,
  sessionStats,
} from '../src/fitness/mat-workout.js';
test('垫上跟练逐侧计时，每组间休息，末组直接结束', () => {
  assert.equal(exercises.length, 32);
  const phases = timelineFor([{ ...itemFor(byId.get('side-plank')), sets: 2 }]);
  assert.deepEqual(
    phases.map((p) => p.side || p.type),
    ['左', '右', 'rest', '左', '右'],
  );
  assert.equal(
    phases.reduce((sum, p) => sum + p.sec, 0),
    130,
  );
  const done = updateSession(phases, newSession(0), { type: 'tick', now: 150000 });
  assert.deepEqual(sessionStats(phases, done), { seconds: 130, sets: 2, actions: 1 });
});
test('暂停、跳过动作、返回重练、提前结束按实际完成量结算', () => {
  const phases = timelineFor([
    { exerciseId: 'plank', sec: 5, rest: 0, sets: 2 },
    { exerciseId: 'side-plank', sec: 5, rest: 0, sets: 2 },
  ]);
  let state = newSession(0);
  function send(type, now) {
    state = updateSession(phases, state, { type, now });
  }
  send('pause', 1000);
  send('pause', 21000);
  send('next', 22000);
  send('tick', 27000);
  assert.deepEqual(sessionStats(phases, state), { seconds: 7, sets: 0, actions: 1 });
  send('prev', 27000);
  send('tick', 32000);
  send('end', 33000);
  assert.deepEqual(sessionStats(phases, state), { seconds: 13, sets: 1, actions: 2 });
  assert.ok(state.ended);
});
test('五秒准备可暂停、略过或提前结束，跨过起点只记录正式用时', () => {
  const phases = timelineFor([{ exerciseId: 'plank', sec: 10, sets: 1, rest: 0 }]);
  const start = newSession(0, 5000);
  const run = (s, type, now) => updateSession(phases, s, { type, now });
  let state = run(start, 'pause', 1800);
  state = run(state, 'pause', 11800);
  assert.equal(state.readyMs, 3200);
  state = run(state, 'tick', 15600);
  assert.equal(state.elapsed, 600);
  assert.equal(state.readyMs, 0);
  const skipped = run(start, 'next', 1000);
  assert.equal(skipped.index, 0);
  assert.equal(skipped.readyMs, 0);
  assert.deepEqual(sessionStats(phases, run(start, 'end', 4000)), { seconds: 0, sets: 0, actions: 0 });
});
