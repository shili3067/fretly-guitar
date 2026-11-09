import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createStore } from '../server/store.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'fretly-'));

test('存档：只接受更新的版本，重启后还在', () => {
  const dir = tmp();
  const store = createStore(dir);
  assert.deepEqual(store.get(), { updatedAt: 0, state: null });
  assert.equal(store.put(100, { slot: 'song' }).accepted, true);
  assert.equal(store.put(50, { slot: 'ear' }).accepted, false);
  assert.equal(store.put(200, { 名字: '中文' }).accepted, true);
  assert.equal(createStore(dir).get().state.名字, '中文');
  assert.throws(() => store.put('x', {}));
  assert.throws(() => store.put(300, [1]));
});

test('快照：每小时最多一份', () => {
  let t = 1_000_000;
  const store = createStore(tmp(), { now: () => t });
  store.put(1, { a: 1 });
  store.put(2, { a: 2 });
  assert.equal(store.snapshots().length, 1);
  t += 3_600_000;
  store.put(3, { a: 3 });
  const snaps = store.snapshots();
  assert.equal(snaps.length, 2);
  assert.deepEqual(store.snapshot(snaps[1].id).state, { a: 1 });
});

test('HTTP 接口：读写存档、409、静态文件回退', async () => {
  const dir = tmp();
  const dist = tmp();
  fs.writeFileSync(path.join(dist, 'index.html'), '<h1>fretly</h1>');
  process.env.FRETLY_DATA = dir;
  process.env.FRETLY_DIST = dist;
  const { handle } = await import(`../server/index.mjs?${Date.now()}`);
  const server = http.createServer(handle).listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    assert.equal((await (await fetch(`${base}/api/health`)).json()).ok, true);
    const put = await fetch(`${base}/api/state`, { method: 'PUT', body: JSON.stringify({ updatedAt: 10, state: { v: 1 } }) });
    assert.equal(put.status, 200);
    const old = await fetch(`${base}/api/state/beacon`, { method: 'POST', body: JSON.stringify({ updatedAt: 5, state: { v: 0 } }) });
    assert.equal(old.status, 409);
    assert.deepEqual((await (await fetch(`${base}/api/state`)).json()).state, { v: 1 });
    assert.equal((await fetch(`${base}/api/state`, { method: 'PUT', body: 'oops' })).status, 400);
    assert.match(await (await fetch(`${base}/some/page`)).text(), /fretly/);
    assert.equal((await fetch(`${base}/ca`)).status, 404);
  } finally { server.close(); }
});

test('曲谱导入：保存、读取、SVG、删除，拒绝脚本', async () => {
  const { createScoreLibrary } = await import('../server/scores.mjs');
  const lib = createScoreLibrary(tmp());
  const payload = {
    meta: { title: '一万次悲伤', artist: '逃跑计划', track: 'sing', tier: 5, meter: 4, source: 'https://yopu.co/view/gXg8vAKP' },
    systems: [{ name: 'system-01.svg', svg: '<svg xmlns="http://www.w3.org/2000/svg"></svg>', top: 1 }],
    bars: [['system-01.svg', 0, 100, 755, 180, 80, []]],
    events: [{ at: 0, duration: 1, notes: [60] }],
  };
  const meta = lib.save(payload);
  assert.equal(meta.id, 'https-yopu-co-view-gXg8vAKP');
  assert.equal(lib.list().length, 1);
  assert.equal(lib.get(meta.id).events.length, 1);
  assert.ok(lib.file(meta.id, 'system-01.svg'));
  assert.equal(lib.file(meta.id, '../meta.json'), null);
  assert.throws(() => lib.get('../x'));
  assert.throws(() => lib.save({ ...payload, systems: [{ name: 'system-01.svg', svg: '<svg><script>alert(1)</script></svg>' }] }));
  assert.equal(lib.remove(meta.id), true);
  assert.equal(lib.list().length, 0);
});
