import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { createScoreLibrary } from '../server/scores.mjs';
import { emptyState, normalize, SCHEMA_VERSION } from '../src/state.js';

const format = 'fretly-library';
const version = 1;
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isTime = value => Number.isSafeInteger(value) && value >= 0;
const idPattern = /^[\w-]{1,64}$/;

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''), (key, value) => {
    if (['__proto__', 'constructor', 'prototype'].includes(key)) throw new Error('JSON 包含不支持的字段');
    return value;
  });
}

export function writeJson(file, data) {
  const temporary = `${file}.${randomUUID()}.tmp`;
  try {
    fs.writeFileSync(temporary, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' });
    fs.renameSync(temporary, file);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
}

function readOptional(file, fallback) {
  return fs.existsSync(file) ? readJson(file) : fallback;
}

function guitarRecord(record) {
  if (!isRecord(record) || !isTime(record.updatedAt) || (record.state !== null &&
    (!isRecord(record.state) || !isRecord(record.state.daily) ||
      ![undefined, 1, SCHEMA_VERSION].includes(record.state.version)))) throw new Error('吉他进度格式不受支持');
  if (record.state === null) return { updatedAt: record.updatedAt, state: null };
  const state = normalize(record.state);
  const maps = ['daily', 'times', 'checkIns', 'settings', 'songSettings', 'studyProgress', 'mastered', 'sectionMastery'];
  if (!maps.every(key => isRecord(state[key])) || !Array.isArray(state.history) ||
      !Object.values(state.studyProgress).every(isRecord) ||
      !Object.values(state.daily).every(day => isRecord(day) &&
        Object.values(day).every(ms => Number.isFinite(ms) && ms >= 0))) {
    throw new Error('吉他进度包含无效的练习记录');
  }
  return { updatedAt: record.updatedAt, state: { ...state, updatedAt: record.updatedAt } };
}

function uniqueList(items, valid, label) {
  if (!Array.isArray(items)) throw new Error(`${label}格式不正确`);
  const ids = new Set();
  for (const item of items) {
    if (!isRecord(item) || typeof item.id !== 'string' || !idPattern.test(item.id) || ids.has(item.id) || !valid(item)) {
      throw new Error(`${label}包含无效或重复记录`);
    }
    ids.add(item.id);
  }
  return items;
}

export function validateRecipes(items) {
  return uniqueList(items, item => typeof item.name === 'string' && item.name.trim() &&
    typeof item.note === 'string' && isTime(item.createdAt) && isRecord(item.formula) &&
    Object.values(item.formula).every(drops => Number.isFinite(drops) && drops >= 0 && drops <= 200), '香水配方');
}

function validateData(data) {
  if (data?.format !== format || data.version !== version) throw new Error('资料库 JSON 版本不受支持');
  const { firstOpenedAt, milestoneCelebrationHours } = data.achievements ?? {};
  if (!isTime(firstOpenedAt) || !(milestoneCelebrationHours === null ||
    (isTime(milestoneCelebrationHours) && milestoneCelebrationHours <= 1000))) {
    throw new Error('成就记录格式不正确');
  }
  return {
    format, version,
    guitar: guitarRecord(data.guitar),
    sessions: uniqueList(data.sessions, item => typeof item.skill === 'string' && item.skill.length > 0 &&
      typeof item.task === 'string' && typeof item.note === 'string' && typeof item.done === 'boolean' &&
      isTime(item.at) && Number.isInteger(item.minutes) && item.minutes >= 1 && item.minutes <= 1440, '训练记录'),
    recipes: data.recipes === null ? null : validateRecipes(data.recipes),
    achievements: { firstOpenedAt, milestoneCelebrationHours },
  };
}

export function openLibraryData(dir, legacyConfig) {
  const file = path.join(dir, 'library-data.json');
  const scoreSets = path.join(dir, 'score-sets');
  const saved = fs.existsSync(file) ? readJson(file) : {
    format, version,
    guitar: readOptional(path.join(dir, 'state.json'), { updatedAt: 0, state: null }),
    sessions: readOptional(path.join(dir, 'skill-log.json'), []),
    recipes: null,
    achievements: {
      firstOpenedAt: Math.trunc(legacyConfig.firstOpenedAt),
      milestoneCelebrationHours: legacyConfig.milestoneCelebrationHours ?? null,
    },
    scoreSet: null,
  };
  if (saved.scoreSet !== null && (typeof saved.scoreSet !== 'string' || !idPattern.test(saved.scoreSet))) {
    throw new Error('曲谱目录标识无效');
  }
  let data = { ...validateData(saved), scoreSet: saved.scoreSet };
  const scoreDir = key => key === null ? path.join(dir, 'scores') : path.join(scoreSets, key);
  let scores = createScoreLibrary(scoreDir(data.scoreSet));
  if (!fs.existsSync(file)) writeJson(file, data);

  function update(next) {
    const changed = { ...data, ...next };
    writeJson(file, changed);
    data = changed;
  }

  function backup(localGuitar) {
    const { scoreSet, ...contents } = data;
    const guitar = localGuitar?.updatedAt > contents.guitar.updatedAt ? guitarRecord(localGuitar) : contents.guitar;
    return { ...contents, guitar, recipes: contents.recipes ?? [], exportedAt: new Date().toISOString(),
      scores: scores.list().map(({ id }) => ({ ...scores.get(id), systems: scores.systems(id) })),
    };
  }

  return {
    get data() { return data; },
    get scores() { return scores; },
    update,
    saveGuitar(record) {
      const guitar = guitarRecord(record);
      update({ guitar });
      return guitar;
    },
    backup,
    async restore(source, localGuitar, confirm) {
      const raw = readJson(source);
      const next = validateData(raw);
      if (!Array.isArray(raw.scores)) throw new Error('曲谱列表格式不正确');
      const ids = new Set();
      const key = randomUUID();
      const folder = scoreDir(key);
      const staged = createScoreLibrary(folder);
      let committed = false;
      try {
        for (const score of raw.scores) {
          const id = score?.meta?.id;
          if (typeof id !== 'string' || !idPattern.test(id) || ids.has(id)) throw new Error('曲谱 ID 无效或重复');
          ids.add(id);
          staged.save(score, { preserveImportedAt: true });
        }
        if (!await confirm()) return null;
        const previous = backup(localGuitar);
        const backupDir = path.join(dir, 'backups');
        fs.mkdirSync(backupDir, { recursive: true });
        const previousFile = path.join(backupDir, `before-import-${Date.now()}-${key}.json`);
        writeJson(previousFile, previous);
        const updatedAt = Math.max(Date.now(), previous.guitar.updatedAt + 1);
        const guitar = { updatedAt, state: { ...(next.guitar.state ?? emptyState()), updatedAt } };
        update({ ...next, guitar, scoreSet: key });
        scores = staged;
        committed = true;
        return { guitar, previousFile };
      } finally {
        if (!committed) fs.rmSync(folder, { recursive: true, force: true });
      }
    },
  };
}
