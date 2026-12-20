import { test } from 'node:test';
import assert from 'node:assert/strict';
import { melodyScore } from '../src/melody-score.js';
import { romanticAgeruYo as song } from '../src/romantic-ageru-yo.js';

const score = melodyScore(song);
const rows = Object.values(score.images).map(decodeURIComponent);
const count = (svg, name) => svg.split(`class="${name}"`).length - 1;

test('献给你的罗曼蒂克：每小节一张和弦图，末行只有一小节', () => {
  assert.equal(score.svgBars.length, 53);
  assert.equal(count(rows.join(''), 'chord-diagram'), 53);
  assert.equal(count(rows.at(-1), 'chord-diagram'), 1);
});

test('切分音用延音和符杠分拍，三连音独立标记，不增加拨弦', () => {
  assert.equal(count(rows[0], 'sustain'), 4);
  assert.equal(count(rows[0], 'beam'), 8);
  assert.doesNotMatch(rows[0], /r="1.3"/);
  assert.equal(count(rows[6], 'triplet'), 2);
  assert.equal(count(rows[11], 'triplet'), 3);
  assert.deepEqual(score.events.map(({ x, ...event }) => event), song.events);
  assert.doesNotMatch(rows.join(''), /NaN|undefined/);
});
