import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { openLibraryData, writeJson } from '../desktop/library-data.mjs';
import { createScoreLibrary } from '../server/scores.mjs';
import { createStore } from '../server/store.mjs';
import { emptyState } from '../src/state.js';

const achievements = { firstOpenedAt: 500, milestoneCelebrationHours: 1 };
const session = { id: 'session-1', skill: 'fitness', task: '建立基线', minutes: 35, note: '', done: true, at: 600 };
const recipe = { id: 'recipe-1', name: '测试配方', note: '', formula: { bergamot: 10 }, createdAt: 700 };
const score = {
  meta: { id: 'portable-score', title: '测试曲谱', importedAt: 800 },
  bars: [['system-01.svg', 0, 0, 10, 10]],
  events: [],
  systems: [{ name: 'system-01.svg', svg: '<svg xmlns="http://www.w3.org/2000/svg"/>' }],
};

test('旧桌面文件迁移后，完整备份可恢复到新目录，保留曲谱和恢复前的备份', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fretly-library-'));
  t.after(() => fs.rmSync(root, { force: true, recursive: true }));
  const source = path.join(root, 'source');
  const destination = path.join(root, 'destination');
  fs.mkdirSync(source);
  fs.mkdirSync(destination);
  const guitar = { updatedAt: 900, state: { ...emptyState(), daily: { '2026-11-12': { fretboard: 60_000 } } } };
  writeJson(path.join(source, 'state.json'), guitar);
  writeJson(path.join(source, 'skill-log.json'), [session]);
  createScoreLibrary(path.join(source, 'scores')).save(score, { preserveImportedAt: true });

  const library = openLibraryData(source, { ...achievements, firstOpenedAt: 500.75 });
  const store = createStore(source, { persistence: {
    get: () => library.data.guitar,
    put: guitar => library.saveGuitar(guitar),
  } });
  assert.equal(store.get().updatedAt, 900);
  assert.equal(store.put(1000, { ...store.get().state, bpm: 72, updatedAt: 1000 }).accepted, true);
  library.update({ recipes: [recipe] });
  assert.equal(openLibraryData(source, achievements).data.guitar.state.bpm, 72);
  assert.ok(fs.existsSync(path.join(source, 'state.json')));
  const backup = library.backup({ updatedAt: 1100, state: { ...store.get().state, bpm: 80 } });
  const file = path.join(root, 'portable.json');
  writeJson(file, backup);

  const target = openLibraryData(destination, { firstOpenedAt: 1200 });
  target.update({ recipes: [{ ...recipe, id: 'previous' }] });
  const restored = await target.restore(file, null, () => true);
  assert.equal(restored.guitar.state.bpm, 80);
  assert.ok(restored.guitar.updatedAt > 1100);
  assert.equal(JSON.parse(fs.readFileSync(restored.previousFile)).recipes[0].id, 'previous');
  const reopened = openLibraryData(destination, achievements);
  assert.deepEqual(reopened.data.sessions, [session]);
  assert.deepEqual(reopened.data.recipes, [recipe]);
  assert.deepEqual(reopened.data.achievements, achievements);
  assert.deepEqual(reopened.backup().scores, backup.scores);

  writeJson(file, { ...backup, scores: [score, score] });
  await assert.rejects(reopened.restore(file, null, () => assert.fail('无效备份不得进入确认')), /重复/);
  assert.deepEqual(reopened.backup().scores, backup.scores);
  assert.equal(fs.readdirSync(path.join(destination, 'score-sets')).length, 1);

  writeJson(file, backup);
  assert.equal(await reopened.restore(file, null, () => false), null);
  assert.equal(fs.readdirSync(path.join(destination, 'backups')).length, 1);
});
