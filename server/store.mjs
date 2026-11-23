// 存档：data/state.json 存当前进度，data/snapshots/ 每小时留一份快照。
// 零依赖，原子写入（先写临时文件再改名），断电也不会写坏。
import fs from 'node:fs';
import path from 'node:path';

const SNAPSHOT_EVERY = 3600_000;
const SNAPSHOT_KEEP = 500;

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

function writeAtomic(file, text) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, file);
}

export function createStore(dir, { now = () => Date.now(), persistence } = {}) {
  const snapDir = path.join(dir, 'snapshots');
  fs.mkdirSync(snapDir, { recursive: true });
  const file = path.join(dir, 'state.json');
  let current = persistence?.get() ?? readJson(file) ?? { updatedAt: 0, state: null };

  const list = () => fs.readdirSync(snapDir).filter(name => /^\d+\.json$/.test(name))
    .map(name => Number(name.slice(0, -5))).sort((a, b) => b - a);

  return {
    get: () => current,
    /** 只接受更新的版本（按客户端 updatedAt 比较） */
    put(updatedAt, state) {
      if (!Number.isInteger(updatedAt) || !state || typeof state !== 'object' || Array.isArray(state)) {
        throw new Error('存档格式不对');
      }
      if (updatedAt <= current.updatedAt) return { accepted: false, current };
      const next = { updatedAt, state };
      if (persistence) current = persistence.put(next) ?? next;
      else {
        writeAtomic(file, JSON.stringify(next));
        current = next;
      }
      const snaps = list();
      const t = now();
      if (!snaps.length || t - snaps[0] >= SNAPSHOT_EVERY) {
        writeAtomic(path.join(snapDir, `${t}.json`), JSON.stringify(current));
        for (const old of [t, ...snaps].slice(SNAPSHOT_KEEP)) fs.rmSync(path.join(snapDir, `${old}.json`), { force: true });
      }
      return { accepted: true, current };
    },
    snapshots: () => list().map(id => ({ id, savedAt: id, bytes: fs.statSync(path.join(snapDir, `${id}.json`)).size })),
    snapshot: id => readJson(path.join(snapDir, `${Number(id)}.json`)),
  };
}
