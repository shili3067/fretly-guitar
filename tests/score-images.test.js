import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { songScores } from '../src/lessons.js';

test('every score bar points at an existing system image', () => {
  for (const [id, score] of Object.entries(songScores)) {
    for (const [, level] of score.levels) {
      if (!level.svgBars || !level.directory) continue;
      for (const [file] of level.svgBars) {
        assert.ok(existsSync(new URL(`../assets/scores/${level.directory}/${file}`, import.meta.url)), `${id}: ${file}`);
      }
    }
  }
});
