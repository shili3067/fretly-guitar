import test from 'node:test';
import assert from 'node:assert/strict';
import { isNew, noteUnlock, seedUnlocks } from '../src/unlocks.js';
import { chordRhythmPatterns, fretboardPatterns } from '../src/curriculum.js';

test('first run: old content is never NEW, the added batch is NEW only for someone who has practised', () => {
  const items = [{ key: 'a', open: true }, { key: 'b', open: true, fresh: true }, { key: 'c', open: false, fresh: true }];
  assert.deepEqual(seedUnlocks(items, '2026-11-10', true), { a: '', b: '2026-11-10' });
  assert.deepEqual(seedUnlocks(items, '2026-11-10', false), { a: '', b: '' });
});

test('NEW shows from the unlock day and goes after three check-ins', () => {
  const log = {};
  assert.equal(noteUnlock(log, 'x', false, '2026-11-10'), false);
  assert.equal(isNew(log, 'x', {}), false);
  assert.equal(noteUnlock(log, 'x', true, '2026-11-10'), true);
  assert.equal(noteUnlock(log, 'x', true, '2026-11-12'), false);
  assert.equal(log.x, '2026-11-10');
  const before = { '2026-11-08': true, '2026-11-09': true };
  assert.equal(isNew(log, 'x', before), true);
  assert.equal(isNew(log, 'x', { ...before, '2026-11-10': true, '2026-11-12': true }), true);
  assert.equal(isNew(log, 'x', { ...before, '2026-11-10': true, '2026-11-12': true, '2026-11-15': true }), false);
});

test('new drills are appended so saved positions still point at the same exercise', () => {
  assert.equal(fretboardPatterns[7].name, '八分蜘蛛练习');
  assert.equal(chordRhythmPatterns[8].name, '十六分扫弦');
  assert.equal(chordRhythmPatterns[9].name, '分解 · 低音交替');
  const names = [...fretboardPatterns, ...chordRhythmPatterns].map(item => item.name);
  assert.equal(new Set(names).size, names.length);
  for (const item of chordRhythmPatterns) {
    const cells = item.strokes.split(' ');
    assert.equal(cells.length, (item.meter ?? 4) * (item.subdivision ?? 2), item.name);
    for (const accent of item.accents ?? []) assert.notEqual(cells[accent], '·', `${item.name} 重音落在空拍`);
  }
  assert.equal(fretboardPatterns.filter(item => item.fingers.length === 4 && new Set(item.fingers).size === 4 && item.strings.join() === '4,3,2,3' && !item.subdivision).length >= 21, true);
});
