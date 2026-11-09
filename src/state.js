// 存档格式 v2：练习位用字符串 ID，新增等级进度。
// 本地 localStorage 做缓存，有后端时自动同步到 SQLite（手机和电脑共用进度）。
import { SLOTS } from './planner.js';

export const STORAGE_KEY = 'fretly-v2';
export const LEGACY_KEY = 'fretly-studio-v1';
export const SCHEMA_VERSION = 2;

const LEGACY_TRACK = { fretboard: 'fretboard', rhythm: 'strum', chords: 'strum', song: 'finger', ear: 'ap' };

export function emptyProgress() {
  return { xp: {}, xpLog: [], clean: {}, ladder: {}, changes: {}, ear: {}, selfChecks: {},
    seenLevels: {}, quests: {}, itemTime: {}, songTime: {} };
}

export function emptyState() {
  return { version: SCHEMA_VERSION, updatedAt: 0, slot: 'fretboard', studyId: null, bpm: 50,
    settings: {}, songSettings: {}, songId: null, timingDay: null, times: {}, daily: {}, checkIns: {},
    mastered: {}, sectionMastery: {}, studyProgress: {}, history: [], dailyMinutes: 35,
    progress: emptyProgress() };
}

const slotOf = index => index === 5 ? 'fretboard' : SLOTS[index] ?? null;

function remapEntries(entries = {}) {
  const out = {};
  for (const [key, value] of Object.entries(entries)) {
    const slot = /^\d+$/.test(key) ? slotOf(Number(key)) : key;
    if (slot) out[slot] = (out[slot] ?? 0) + value;
  }
  return out;
}

/** 把 v1（数字下标）存档转成 v2，并按历史时长补发经验。 */
export function migrateV1(old = {}) {
  const state = emptyState();
  state.slot = slotOf(old.index) ?? 'fretboard';
  state.studyId = old.studyId ?? null;
  state.bpm = old.bpm ?? 50;
  for (const [key, value] of Object.entries(old.settings ?? {})) {
    const id = key === '5' ? 'pick' : slotOf(Number(key));
    if (id) state.settings[id] = value;
  }
  state.songSettings = old.songSettings ?? {};
  state.songId = old.songId ?? null;
  state.timingDay = old.timingDay ?? null;
  state.times = remapEntries(old.times);
  for (const [day, entries] of Object.entries(old.daily ?? {})) state.daily[day] = remapEntries(entries);
  state.checkIns = old.checkIns ?? {};
  state.mastered = old.mastered ?? {};
  state.sectionMastery = old.sectionMastery ?? {};
  state.studyProgress = old.studyProgress ?? {};
  state.history = (old.history ?? []).map(entry => ({ ...entry, slot: slotOf(entry.index) }));
  // 补发经验：历史上每有效练习 1 分钟 = 1 XP，必修课过关 30 XP，曲目段落 20 XP。
  const xp = state.progress.xp;
  for (const entries of Object.values(state.daily)) {
    for (const [slot, ms] of Object.entries(entries)) {
      const track = LEGACY_TRACK[slot];
      if (track) xp[track] = (xp[track] ?? 0) + ms / 60_000;
    }
  }
  for (const course of Object.values(state.studyProgress)) {
    xp.theory = (xp.theory ?? 0) + (course.ms ?? 0) / 60_000 + (course.passed ? 30 : 0);
  }
  for (const [song, sections] of Object.entries(state.sectionMastery)) {
    const track = song === 'internationale' ? 'strum' : 'finger';
    xp[track] = (xp[track] ?? 0) + sections * 20;
  }
  for (const track of Object.keys(xp)) xp[track] = Math.round(xp[track]);
  state.progress.xpLog.push({ t: Date.now(), track: 'all', xp: 0, reason: '从旧版存档迁移，按历史练习补发经验' });
  state.updatedAt = Date.now();
  return state;
}

/** 补齐缺失字段，兼容未来新增字段。 */
export function normalize(raw) {
  if (!raw || typeof raw !== 'object') return emptyState();
  if (raw.version !== SCHEMA_VERSION) return migrateV1(raw);
  const base = emptyState();
  const state = { ...base, ...raw };
  state.progress = { ...emptyProgress(), ...(raw.progress ?? {}) };
  return state;
}

export function loadLocal(storage = globalThis.localStorage) {
  try {
    const current = storage.getItem(STORAGE_KEY);
    if (current) return normalize(JSON.parse(current));
    const legacy = storage.getItem(LEGACY_KEY);
    if (legacy) return migrateV1(JSON.parse(legacy));
  } catch { /* 存档损坏时从空白开始，旧存档仍保留在 LEGACY_KEY */ }
  return emptyState();
}

export function createStore({ storage = globalThis.localStorage, fetchImpl = globalThis.fetch?.bind(globalThis), api = './api/state' } = {}) {
  let pushTimer = null;
  let online = null;
  let lastPushed = 0;
  // 首次 pull 完成前不往服务器写，避免新设备的空存档覆盖服务器上的进度
  let ready = false;
  let pending = null;
  let frozen = false;
  const listeners = new Set();
  const notify = status => { online = status; for (const fn of listeners) fn(status); };

  async function push(state) {
    if (!ready) { pending = state; return; }
    if (!fetchImpl || online === false) return;
    try {
      const response = await fetchImpl(api, { method: 'PUT', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ updatedAt: state.updatedAt, state }) });
      // 409：服务器上有另一台设备写入的更新存档，下次打开页面时会自动拉取
      if (!response.ok && response.status !== 409) throw new Error(String(response.status));
      lastPushed = state.updatedAt;
      notify(true);
    } catch { notify(false); }
  }

  return {
    get online() { return online; },
    onStatus(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    /** 换成别的存档（服务器版本 / 导入）并刷新页面前调用，防止卸载时的自动保存把它覆盖掉。 */
    replaceAndReload(next) {
      frozen = true;
      clearTimeout(pushTimer);
      storage.setItem(STORAGE_KEY, JSON.stringify(next));
      globalThis.location?.reload();
    },
    save(state, { immediate = false } = {}) {
      if (frozen) return true;
      state.updatedAt = Date.now();
      try { storage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { return false; }
      clearTimeout(pushTimer);
      if (immediate) push(state);
      else pushTimer = setTimeout(() => push(state), 3000);
      return true;
    },
    flush(state) {
      clearTimeout(pushTimer);
      if (frozen || !ready || !fetchImpl || online === false || state.updatedAt === lastPushed) return;
      try {
        const body = JSON.stringify({ updatedAt: state.updatedAt, state });
        if (globalThis.navigator?.sendBeacon) navigator.sendBeacon(api.replace(/state$/, 'state/beacon'), new Blob([body], { type: 'application/json' }));
      } catch { /* 页面关闭时尽力而为 */ }
    },
    /**
     * 读服务器存档。localStamp 是页面加载时本地存档的 updatedAt（加载后的自动保存不算）。
     * 服务器更新 → 返回服务器版本；本地更新 → 把 current 推上去。没有后端时静默返回 null。
     */
    async pull(localStamp, current) {
      if (!fetchImpl) { ready = true; return null; }
      try {
        const response = await fetchImpl(api, { headers: { accept: 'application/json' } });
        if (!response.ok) throw new Error(String(response.status));
        const remote = await response.json();
        notify(true);
        if (remote?.state && (remote.updatedAt ?? 0) > (localStamp ?? 0)) return normalize(remote.state);
        ready = true;
        const latest = pending ?? current;
        pending = null;
        if (latest && (latest.updatedAt ?? 0) > (remote?.updatedAt ?? 0)) await push(latest);
        return null;
      } catch { ready = true; notify(false); return null; }
    },
    exportJson(state) {
      return new Blob([JSON.stringify({ app: 'fretly', exportedAt: new Date().toISOString(), state }, null, 1)],
        { type: 'application/json' });
    },
    parseImport(text) {
      const data = JSON.parse(text);
      const raw = data?.app === 'fretly' ? data.state : data;
      if (!raw || typeof raw !== 'object' || !('daily' in raw)) throw new Error('不是 Fretly 存档');
      return normalize(raw);
    },
  };
}
