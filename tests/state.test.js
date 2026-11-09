import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, loadLocal, migrateV1, normalize, STORAGE_KEY, LEGACY_KEY } from '../src/state.js';
import { planDay } from '../src/planner.js';

const memory = (seed = {}) => {
  const data = { ...seed };
  return { getItem: key => data[key] ?? null, setItem: (key, value) => { data[key] = String(value); }, data };
};

const v1 = {
  index: 3, bpm: 62, settings: { 0: { level: 1, hint: 0 }, 5: { level: 2 } },
  times: { 0: 60_000, 5: 30_000, 3: 120_000 },
  daily: { '2026-11-01': { 0: 300_000, 5: 60_000, 3: 600_000, 4: 120_000 } },
  checkIns: { '2026-11-01': true }, studyProgress: { pulse: { ms: 240_000, passed: true } },
  sectionMastery: { 'internationale-fingerstyle': 2 }, history: [{ index: 1, day: 'x', duration: 1 }],
};

test('v1 → v2：数字下标转成练习位 ID，拨片并入指板热身', () => {
  const state = migrateV1(v1);
  assert.equal(state.version, 2);
  assert.equal(state.slot, 'song');
  assert.equal(state.bpm, 62);
  assert.deepEqual(state.times, { fretboard: 90_000, song: 120_000 });
  assert.deepEqual(state.daily['2026-11-01'], { fretboard: 360_000, song: 600_000, ear: 120_000 });
  assert.equal(state.settings.pick.level, 2);
  assert.equal(state.history[0].slot, 'rhythm');
});

test('迁移按历史补发经验', () => {
  const { xp } = migrateV1(v1).progress;
  assert.equal(xp.fretboard, 6);
  assert.equal(xp.finger, 10 + 40);
  assert.equal(xp.ap, 2);
  assert.equal(xp.theory, 34);
});

test('loadLocal 优先读 v2，没有时迁移 v1，并保留旧存档', () => {
  const legacy = memory({ [LEGACY_KEY]: JSON.stringify(v1) });
  assert.equal(loadLocal(legacy).slot, 'song');
  assert.ok(legacy.data[LEGACY_KEY]);
  const fresh = memory({ [STORAGE_KEY]: JSON.stringify({ version: 2, slot: 'ear' }) });
  const state = loadLocal(fresh);
  assert.equal(state.slot, 'ear');
  assert.deepEqual(state.progress.xp, {});
});

test('导出再导入得到同样的存档', () => {
  const store = createStore({ storage: memory(), fetchImpl: null });
  const state = normalize(migrateV1(v1));
  return store.exportJson(state).text().then(text => {
    const back = store.parseImport(text);
    assert.deepEqual(back.daily, state.daily);
    assert.throws(() => store.parseImport('{"foo":1}'));
  });
});

test('pull：服务器较新则返回服务器版本，本地较新则推送', async () => {
  const calls = [];
  const remote = { updatedAt: 200, state: { version: 2, slot: 'chords', updatedAt: 200 } };
  const fetchImpl = async (url, options = {}) => {
    calls.push(options.method ?? 'GET');
    return { ok: true, json: async () => remote };
  };
  const store = createStore({ storage: memory(), fetchImpl });
  const newer = await store.pull(100, { updatedAt: 150 });
  assert.equal(newer.slot, 'chords');
  // 加载后自动保存把 updatedAt 改大了，也不能当成「本地更新」去覆盖服务器
  assert.equal(calls.filter(c => c === 'PUT').length, 0);
  assert.equal(await store.pull(300, { updatedAt: 300, version: 2 }), null);
  assert.deepEqual(calls, ['GET', 'GET', 'PUT']);
});

test('没有后端时 pull 静默返回 null', async () => {
  const store = createStore({ storage: memory(), fetchImpl: async () => { throw new Error('offline'); } });
  assert.equal(await store.pull(1, { updatedAt: 1 }), null);
  assert.equal(store.online, false);
});

test('课表：总和等于预算，最弱项多分时间，未解锁项不排', () => {
  const levels = [{ track: 'strum', level: 1 }, { track: 'finger', level: 3 }, { track: 'fretboard', level: 3 }, { track: 'ap', level: 3 }];
  for (const budget of [20, 35, 45, 60]) {
    const plan = planDay(budget, () => true, levels);
    assert.equal(plan.reduce((sum, item) => sum + item.minutes, 0), budget);
    assert.ok(plan.every(item => item.minutes >= 3));
  }
  const plan = planDay(45, () => true, levels);
  const even = planDay(45, () => true, levels.map(item => ({ ...item, level: 2 })));
  assert.ok(plan.find(item => item.slot === 'chords').minutes > even.find(item => item.slot === 'chords').minutes);
  assert.ok(plan.every(item => item.slot !== 'rhythm'), '跟拍扫弦已并入和弦节奏');
  const locked = planDay(35, slot => !['chords', 'song'].includes(slot), levels);
  assert.deepEqual(locked.map(item => item.slot), ['fretboard', 'ear']);
  assert.equal(locked.reduce((sum, item) => sum + item.minutes, 0), 35);
});

test('pull 完成前的保存不推送，完成后补推最新一份', async () => {
  const calls = [];
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const fetchImpl = async (url, options = {}) => {
    calls.push(options.method ?? 'GET');
    if (!options.method) await gate;
    return { ok: true, json: async () => ({ updatedAt: 0, state: null }) };
  };
  const store = createStore({ storage: memory(), fetchImpl });
  const state = { version: 2, updatedAt: 0 };
  const pulling = store.pull(0, state);
  store.save(state, { immediate: true });
  assert.deepEqual(calls, ['GET']);
  release();
  await pulling;
  assert.deepEqual(calls, ['GET', 'PUT']);
});
