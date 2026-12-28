import { LEVEL_GATES, TOTAL_LEVELS, TRACKS, XP_TO_REACH } from './tracks.js';

const DAY = 86_400_000;
const clamp01 = value => Math.max(0, Math.min(1, value));

// ---------- 考核项 ----------
// ctx: { xp, clean, changes, courses, sections, sectionCount, mastered, songs, ear, selfChecks, courseTitle, songTitle, now }
export function checkRequirement(r, ctx) {
  switch (r.type) {
    case 'course': {
      const done = Boolean(ctx.courses?.[r.id]?.passed);
      return { done, progress: done ? 1 : 0, kind: 'book', text: `《${r.label ?? ctx.courseTitle?.(r.id) ?? r.id}》` };
    }
    case 'bpm': {
      const best = ctx.clean?.[r.item]?.bpm ?? 0;
      return { done: best >= r.bpm, progress: clamp01(best / r.bpm), kind: 'rhythm',
        text: r.label, detail: `${best}/${r.bpm}` };
    }
    case 'changes': {
      const entries = Object.values(ctx.changes ?? {}).filter(entry => !r.barre || entry.barre);
      const best = Math.max(0, ...entries.map(entry => entry.best));
      return { done: best >= r.count, progress: clamp01(best / r.count), kind: 'timer',
        text: r.barre ? '横按换和弦' : '一分钟换和弦', detail: `${best}/${r.count}` };
    }
    case 'section': {
      const counts = song => ({
        need: r.sections === 'all' ? ctx.sectionCount?.(song) ?? 1 : r.sections,
        have: ctx.sections?.[song] ?? 0,
      });
      let { have, need } = counts(r.song);
      if (r.previousSong) {
        const previous = counts(r.previousSong);
        if (previous.have / previous.need > have / need) ({ have, need } = previous);
      }
      return { done: have >= need, progress: clamp01(have / need), kind: 'song', text: r.label, detail: `${Math.min(have, need)}/${need}` };
    }
    case 'songs': {
      const pool = (ctx.songs ?? []).filter(song => song.track === r.track && (song.tier ?? 1) <= r.tier);
      const have = pool.filter(song => ctx.mastered?.[song.id]).length;
      return { done: have >= r.count, progress: clamp01(have / r.count), kind: 'trophy',
        text: `${TRACK_NAME[r.track]}曲 · 难度 ≤${r.tier}`, detail: `${have}/${r.count}` };
    }
    case 'ear': {
      const stat = earStats(ctx.ear?.[r.stage]);
      return { done: Boolean(ctx.ear?.[r.stage]?.passedAt), progress: stat.window ? clamp01(stat.accuracy / EAR_PASS) * clamp01(stat.window / EAR_WINDOW) : 0,
        kind: 'ap', text: r.label, detail: `${Math.round(stat.accuracy * 100)}%/${EAR_PASS * 100}%` };
    }
    case 'ear-retain': {
      const entry = ctx.ear?.[r.stage] ?? {};
      const done = Boolean(entry.passedAt && entry.retainedAt && entry.retainedAt - entry.passedAt >= r.days * DAY);
      return { done, progress: done ? 1 : 0, kind: 'ap', text: r.label };
    }
    case 'timing': {
      const record = ctx.timing?.[r.item];
      const done = Boolean(record && record.bpm >= r.bpm && record.meanAbs <= r.ms);
      return { done, progress: done ? 1 : record ? clamp01(r.ms / record.meanAbs) * clamp01(record.bpm / r.bpm) : 0, kind: 'sing',
        text: `${r.label} @${r.bpm}`, detail: record ? `±${record.meanAbs}/${r.ms}ms` : `≤${r.ms}ms`, mic: !record };
    }
    case 'self': {
      const done = Boolean(ctx.selfChecks?.[r.id]);
      return { done, progress: done ? 1 : 0, kind: 'hand', text: r.text, self: true, mic: r.mic };
    }
    case 'soon':
      return { done: false, progress: 0, kind: 'lock', text: r.text, soon: true };
    default:
      return { done: false, progress: 0, text: '未知考核' };
  }
}

const TRACK_NAME = Object.fromEntries(TRACKS.map(track => [track.id, track.name]));

// ---------- 等级 ----------
export function trackLevel(trackId, ctx) {
  const xp = ctx.xp?.[trackId] ?? 0;
  const gates = LEVEL_GATES[trackId];
  let level = 1;
  while (level < 10) {
    const xpOk = xp >= XP_TO_REACH[level];
    const gateOk = gates[level - 1].every(r => checkRequirement(r, ctx).done);
    if (!xpOk || !gateOk) break;
    level++;
  }
  if (level === 10) return { track: trackId, level, xp, xpInto: 1, xpNeed: 0, gate: [], blockedBy: null };
  const floor = XP_TO_REACH[level - 1];
  const need = XP_TO_REACH[level];
  const gate = gates[level - 1].map(r => ({ ...r, ...checkRequirement(r, ctx) }));
  const xpOk = xp >= need;
  const gateOk = gate.every(r => r.done);
  return {
    track: trackId, level, xp,
    xpInto: clamp01((xp - floor) / (need - floor)), xpLeft: Math.max(0, Math.ceil(need - xp)),
    gate, blockedBy: !xpOk && !gateOk ? 'both' : !xpOk ? 'xp' : 'gate',
  };
}

export function totalLevel(levels) {
  const sum = levels.reduce((total, item) => total + item.level, 0);
  let level = 1;
  for (let i = 0; i < TOTAL_LEVELS.length; i++) if (sum >= TOTAL_LEVELS[i].sum) level = i + 1;
  const next = TOTAL_LEVELS[level];
  return { level, title: TOTAL_LEVELS[level - 1].title, sum, nextSum: next?.sum ?? sum,
    progress: next ? clamp01((sum - TOTAL_LEVELS[level - 1].sum) / (next.sum - TOTAL_LEVELS[level - 1].sum)) : 1 };
}

export function allLevels(ctx) {
  const tracks = TRACKS.map(track => ({ ...track, ...trackLevel(track.id, ctx) }));
  return { tracks, total: totalLevel(tracks) };
}

// ---------- 经验 ----------
// 有效练习 1 分钟 = 1 XP，再乘系数：
// · 同一练习项当天前 10 分钟 ×1，之后 ×0.5（鼓励换着练，交错练习效果更好）
// · 同一技能线当天超过 45 分钟 ×0.5（鼓励分散练习，防止过劳）
// · 还没在任何速度弹干净过的新项目 ×1.25（鼓励挑战边缘）
export function minuteMultiplier({ itemMsToday = 0, trackMsToday = 0, frontier = false }) {
  let factor = 1;
  if (itemMsToday >= 10 * 60_000) factor *= 0.5;
  if (trackMsToday >= 45 * 60_000) factor *= 0.5;
  if (frontier) factor *= 1.25;
  return factor;
}

export const XP_EVENTS = {
  cleanSet: 4,        // 连续 3 遍干净
  cleanRecord: 10,    // 刷新干净速度纪录
  changesTest: 3,     // 每完成一次一分钟换和弦（另加 次数/10）
  changesRecord: 8,
  sectionMastered: 20,
  coursePassed: 30,
  songMastered: 60,
  earSession: 10,     // 每答 20 题
  earStagePassed: 40,
  checkIn: 15,
  quest: 12,
  allQuests: 25,
};

export function awardXp(progress, track, amount, reason, now = Date.now()) {
  if (!amount || !Number.isFinite(amount)) return 0;
  progress.xp[track] = (progress.xp[track] ?? 0) + amount;
  if (reason) {
    progress.xpLog.push({ t: now, track, xp: Math.round(amount * 10) / 10, reason });
    if (progress.xpLog.length > 300) progress.xpLog.splice(0, progress.xpLog.length - 300);
  }
  return amount;
}

// ---------- 速度阶梯 ----------
// 连续 3 遍干净 → 记录干净速度，建议 +4 BPM；连续 2 遍失误 → 建议 −8 BPM。
export function ladderStep(progress, item, bpm, clean, now = Date.now()) {
  const state = progress.ladder[item] ??= { streak: 0, misses: 0, bpm };
  if (state.bpm !== bpm) Object.assign(state, { streak: 0, misses: 0, bpm });
  const result = { item, bpm, streak: 0, misses: 0, completed: false, record: false, suggest: null };
  if (clean) {
    state.streak++;
    state.misses = 0;
    if (state.streak >= 3) {
      const previous = progress.clean[item]?.bpm ?? 0;
      result.completed = true;
      result.record = bpm > previous;
      if (result.record) progress.clean[item] = { bpm, at: now };
      state.streak = 0;
      result.suggest = bpm + 4;
    }
  } else {
    state.misses++;
    state.streak = 0;
    if (state.misses >= 2) { result.suggest = Math.max(40, bpm - 8); state.misses = 0; }
  }
  result.streak = state.streak;
  result.misses = state.misses;
  return result;
}

// ---------- 听音 ----------
export const EAR_WINDOW = 40;
export const EAR_PASS = 0.9;

export function earStats(entry) {
  const trials = entry?.trials ?? [];
  const recent = trials.slice(-EAR_WINDOW);
  const correct = recent.reduce((sum, value) => sum + value, 0);
  return { window: recent.length, accuracy: recent.length ? correct / recent.length : 0 };
}

export function recordEarTrial(progress, stageId, correct, now = Date.now()) {
  const entry = progress.ear[stageId] ??= { trials: [] };
  entry.trials.push(correct ? 1 : 0);
  if (entry.trials.length > 200) {
    const drop = entry.trials.length - 200;
    entry.trials.splice(0, drop);
    if (entry.retestFrom !== undefined) entry.retestFrom = Math.max(0, entry.retestFrom - drop);
  }
  const stat = earStats(entry);
  let event = null;
  if (!entry.passedAt) {
    if (stat.window >= EAR_WINDOW && stat.accuracy >= EAR_PASS) { entry.passedAt = now; event = 'passed'; }
  } else if (!entry.retainedAt && now - entry.passedAt >= 7 * DAY) {
    // 保持测试：达标 7 天后重新累计 40 题，正确率仍 ≥ 90% 才算真正掌握
    entry.retestFrom ??= entry.trials.length - 1;
    const retest = earStats({ trials: entry.trials.slice(entry.retestFrom) });
    if (retest.window >= EAR_WINDOW && retest.accuracy >= EAR_PASS) { entry.retainedAt = now; event = 'retained'; }
  }
  return { ...stat, event };
}

// ---------- 打卡与连续天数 ----------
// 每个自然周有 1 张「休息券」：漏练一天不算断。分散练习本来就需要休息。
export function streak(checkIns, today = new Date()) {
  const key = date => date.toLocaleDateString('sv-SE');
  const cursor = new Date(today);
  if (!checkIns[key(cursor)]) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  const used = new Set();
  for (let i = 0; i < 400; i++) {
    if (checkIns[key(cursor)]) count++;
    else {
      const week = isoWeek(cursor);
      if (used.has(week) || count === 0) break;
      used.add(week);
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  const week = isoWeek(today);
  const restUsed = weekRestUsed(checkIns, today);
  return { days: count, restLeft: restUsed ? 0 : 1, week };
}

function isoWeek(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day + 3);
  const first = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  return `${d.getUTCFullYear()}-W${1 + Math.round(((d - first) / DAY - 3 + ((first.getUTCDay() + 6) % 7)) / 7)}`;
}

function weekRestUsed(checkIns, today) {
  const cursor = new Date(today);
  const weekday = (cursor.getDay() + 6) % 7;
  for (let i = 1; i <= weekday; i++) {
    cursor.setDate(cursor.getDate() - 1);
    if (!checkIns[cursor.toLocaleDateString('sv-SE')]) return true;
  }
  return false;
}

// ---------- 每日任务 ----------
// 每天 3 个小任务，按日期确定性抽取，跨不同技能线，推动交错练习。
export const QUEST_POOL = [
  { id: 'changes', track: 'strum', text: '做一次「一分钟换和弦」', needs: 'chords' },
  { id: 'clean', track: null, text: '任意练习连续 3 遍弹干净', needs: null },
  { id: 'speedup', track: null, text: '在任意练习上刷新一次干净速度', needs: null },
  { id: 'ear20', track: 'ap', text: '听音答 20 题', needs: 'ear' },
  { id: 'song10', track: 'finger', text: '曲目跟练 10 分钟', needs: 'song' },
  { id: 'study5', track: 'theory', text: '学一节必修课 5 分钟', needs: null },
  { id: 'rhythmNew', track: 'strum', text: '扫弦换一个今天没练过的节奏型练 3 分钟', needs: null },
  { id: 'fretboard5', track: 'fretboard', text: '爬格子 5 分钟', needs: null },
];

export function dailyQuests(day, open = () => true) {
  const pool = QUEST_POOL.filter(quest => !quest.needs || open(quest.needs));
  let seed = [...day].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0, 7);
  const picked = [];
  while (picked.length < Math.min(3, pool.length)) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    const quest = pool[(seed >>> 16) % pool.length];
    if (!picked.includes(quest)) picked.push(quest);
  }
  return picked;
}
