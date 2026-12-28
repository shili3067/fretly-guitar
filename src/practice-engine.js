import { chordSongs, selectedChordSong, songSettingsFor } from './chord-songs.js';
import { rateSong } from './song-difficulty.js';
import { groupSongs, versionName } from './song-groups.js';
import { expandScoreRepeats } from './score-events.js';
import { earStages, FRET_ANSWER_MS, fretboardQuestionSvg, fretboardStages, functionalExample, functionalStages, randomEarQuestion, randomFretQuestion, randomFunctionalQuestion } from './ear-curriculum.js';
import { mountStudy } from './study-view.js';
import { createSongLibrary } from './components/SongLibrary.jsx';
import { basicLeft, studyLessons } from './study-courses.js';
import { clampTempo } from './tempo.js';
import { actions, ui } from './components/ui-store.js';
import { mountScore } from './score-view.js';
import { defaultSong, chordRhythmPatterns, chordPositions, fretboardPatterns, pickPatterns, MUTED, songs, TRACK_LABEL, SONG_MASTERY_MINUTES } from './curriculum.js';
import { isNew, noteUnlock, seedUnlocks } from './unlocks.js';
import { dayKey, humanDuration, showRecords, sumDay, timeLabel } from './records.js';
import { Player } from './audio.js';
import { songProgress } from './progress/song.js';
import { chordExercise, chords, lessons, pickWarmupLevels, songScores } from './lessons.js';
import { renderExercise, rhythmStrike, tab } from './views.js';
import { createStore, loadLocal } from './state.js';
import { BUDGETS, planDay, SLOTS } from './planner.js';
import { TRACKS } from './progress/tracks.js';
import { allLevels, awardXp, dailyQuests, ladderStep, minuteMultiplier, recordEarTrial, streak, XP_EVENTS } from './progress/engine.js';
import { renderChip, renderLevelDialog, renderSkillStrip, trackPill } from './ui/levels-view.js';
import { icon, SLOT_ICON } from './ui/icons.js';
import { levelUp, toast } from './ui/toast.js';
import { openChanges } from './ui/changes.js';
import { GATE_OF } from './ui/picker.js';
import { Mic } from './mic/mic.js';
import { loadImported } from './import/library.js';
import { songLessons } from './song-path.js';
import { expectedBeats, nearest, scoreCycle } from './progress/timing.js';
import { minute, reachedMilestoneHours } from './learning-milestones.js';
import { celebrateMilestone } from './milestone-celebration.js';

const $ = id => document.getElementById(id);
const player = new Player();
const store = createStore();
const S = loadLocal();
const loadedStamp = S.updatedAt ?? 0;
const P = S.progress;
const settings = S.settings;
// 和弦节奏前面加了「闷音」「单和弦」两档，老存档的把位编号整体后移两位
if (!S.chordStages) {
  if (settings.chords && Number.isInteger(settings.chords.level)) settings.chords.level += 2;
  if (settings.rhythm && settings.chords && settings.chords.chordRhythm === undefined) settings.chords.chordRhythm = -1;
  S.chordStages = 1;
}
const studyProgress = S.studyProgress;
const daily = S.daily;
const checkIns = S.checkIns;
const mastered = S.mastered;
const sectionMastery = S.sectionMastery;
const songSettings = S.songSettings;
let bpm = S.bpm ?? 50;
let times = S.timingDay === dayKey() ? S.times : (S.times = {});
let timingDay = S.timingDay = dayKey();

const SLOT_TITLE = Object.fromEntries(SLOTS.map((slot, i) => [slot, lessons[i].title]));
const TRACK = Object.fromEntries(TRACKS.map(track => [track.id, track]));
const slotOf = i => SLOTS[i];
const indexOf = slot => SLOTS.indexOf(slot);
const songById = id => songs.find(song => song.id === id);
const courseTitle = id => studyLessons.find(lesson => lesson.id === id)?.title;
const studyTime = () => Object.values(studyProgress).reduce((sum, state) => sum + (state.ms ?? 0), 0);
const showStudyTime = () => { $('studyTotal').textContent = '已学 ' + humanDuration(studyTime()); };
const legacyFingerstyleId = 'internationale-fingerstyle';
const fingerstyleId = 'internationale-mid';
const isFree = id => !songScores[id];
const sectionCount = id => {
  if (!songScores[id]) return 1;
  const score = songScores[id].levels[0][1];
  return Math.ceil(score.length / (score.meter ?? 4) / 4);
};
const songComplete = id => !isFree(id) && (sectionMastery[id] ?? 0) >= sectionCount(id);
const total = () => Object.values(daily).reduce((sum, entries) => sum + sumDay(entries), 0);
const practiceMinutes = () => Math.floor(total() / 60_000);
const dailyGoal = () => (S.dailyMinutes ?? 35) * 60_000;

settings.guitarTone ??= 'nylon';
player.setGuitarTone(settings.guitarTone);
actions.guitarTone = value => {
  settings.guitarTone = value;
  player.setGuitarTone(value);
  store.save(S);
  patchPanel({ tone: value });
  if (!active) player.playNote(52);
};
actions.capo = value => {
  config().capo = Number(value);
  player.capo = config().capo;
  save();
  patchPanel({ capo: player.capo });
};

const patchPanel = changes => ui.set('panel', { ...ui.get('panel'), ...changes });
const setStatus = text => ui.set('status', text);

const development = import.meta.env.DEV && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
let developerUnlock = development && sessionStorage.getItem('fretly-dev-unlock') === '1';
let pCount = 0;
let lastP = 0;

const meets = ({ minutes = 0, course } = {}) => practiceMinutes() >= minutes && (!course || studyProgress[course]?.passed);
const allows = rule => developerUnlock || meets(rule);
const requirements = ({ minutes = 0, course } = {}) => [
  minutes ? `累计练习 ${practiceMinutes()}/${minutes} 分钟` : '',
  course ? `通过《${courseTitle(course)}》` : '',
].filter(Boolean).join(' · ');
// 「跟拍扫弦」已并入「和弦节奏」（闷音档就是原来的纯节奏练习），这个练习位不再单独出现。
const RETIRED = new Set(['rhythm']);
const slotRules = {};
const canOpen = i => Boolean(SLOTS[i] && !RETIRED.has(SLOTS[i]) && (developerUnlock || meets(slotRules[SLOTS[i]])));
// 拨片模式：学过「拨片：下上交替」就开放（以前要先练完《国际歌》指弹版，太晚了）
const pickOpen = () => developerUnlock || Boolean(studyProgress['pick-basics']?.passed) || (songComplete(fingerstyleId) || songComplete(legacyFingerstyleId));
// 带和弦名的单音谱是「唱名旋律（钢琴）+ 扫弦伴奏」；指弹谱标了 guitar，和弦名只用来画和弦图，音符仍用吉他弹
const sungChords = score => (score.chords && !score.guitar ? score.chords : null);
const canPlaySong = id => allows(songById(id) ?? {});
// 旧版《送别》的两档共用一个 ID。保留历史累计记录，续练时恢复原来的谱和选段。
if (songSettings['farewell-theme']?.level === 1) {
  songSettings['farewell-theme'].level = 0;
  songSettings['farewell-mid'] ??= { ...songSettings['farewell-theme'] };
  if (S.songId === 'farewell-theme') S.songId = 'farewell-mid';
}
let songId = S.songId && (songScores[S.songId] || songById(S.songId)) ? S.songId : defaultSong;
const replacementSong = {
  'end-of-world-chords': 'end-of-world-mid',
  'internationale': 'internationale-easy',
  'internationale-solo-fs': 'internationale-mid',
  [legacyFingerstyleId]: 'internationale-hard',
};
if (replacementSong[songId]) songId = S.songId = replacementSong[songId];
if ((isFree(songId) && !songById(songId)?.reference) || !canPlaySong(songId)) songId = canPlaySong(defaultSong) ? defaultSong : 'red-river';

const tempo = { clamp: clampTempo, render: (value, source) => ui.set('tempo', { bpm: value, source }) };
actions.setBpm = value => set('bpm', tempo.clamp(value));
if (S.slot === 'rhythm') S.slot = 'chords';
let index = canOpen(indexOf(S.slot)) ? indexOf(S.slot) : 0;
let studyId = studyLessons.some(lesson => lesson.id === S.studyId) ? S.studyId : null;
let active = false;
let run = 0;
let lastTick = null;
let lastFrame = '';
let lastSaved = 0;
let liveBar = null;
let updateScore;
let guided = false;
let advanceTimer = null;
let pendingXp = {};
let sessionXp = {};
const ear = { question: null, answer: null, correct: 0, attempted: 0, timer: null };

// ---------- 等级上下文 ----------
const levelContext = () => ({
  xp: P.xp, clean: P.clean, changes: P.changes, courses: studyProgress, sections: sectionMastery,
  sectionCount, mastered, songs, ear: P.ear, selfChecks: P.selfChecks, courseTitle, timing: P.timing,
});
let levels = allLevels(levelContext());
const weakestTrack = () => [...levels.tracks].filter(track => track.id !== 'ap')
  .sort((a, b) => a.level - b.level || a.xp - b.xp)[0].id;

function refreshLevels({ silent = false } = {}) {
  levels = allLevels(levelContext());
  const seen = P.seenLevels;
  const first = !Object.keys(seen).length;
  const ups = [];
  for (const track of levels.tracks) {
    if (!first && !silent && track.level > (seen[track.id] ?? 1)) ups.push(track);
    seen[track.id] = track.level;
  }
  const totalUp = !first && !silent && levels.total.level > (seen.total ?? 1);
  seen.total = levels.total.level;
  for (const track of ups) {
    P.xpLog.push({ t: Date.now(), track: track.id, xp: 0, reason: `${track.name}升到 Lv.${track.level}` });
    levelUp({ name: track.name, level: track.level, color: track.color, track: track.id });
  }
  if (totalUp) setTimeout(() => levelUp({ name: '总等级', level: levels.total.level, title: levels.total.title }), ups.length ? 1600 : 0);
  renderChip(levels);
  renderSkillStrip($('skillStrip'), levels);
  ui.set('pill', trackPill(levels.tracks.find(track => track.id === activityTrack())));
  if ($('levelDialog').open) openLevels();
  return ups.length > 0 || totalUp;
}

function grant(track, amount, reason, { quiet = false } = {}) {
  const value = Math.round(amount);
  if (!value) return;
  awardXp(P, track, value, reason);
  if (!quiet) toast(`<span class="toast-icon" style="color:${TRACK[track].color}">${icon(track, { size: 18 })}</span><b>+${value}</b><span>${reason}</span>`, { tone: 'xp' });
  refreshLevels();
}

// ---------- 当前练习 ----------
const usingPick = () => index === 0 && settings.fretboard?.warmupMode === 'pick' && pickOpen();
const freeLesson = id => ({ title: songById(id)?.title ?? '计时练习', hints: [], levels: [['计时练习', { length: 4, events: [] }]] });
const lesson = () => index === 3 ? (songScores[songId] ?? freeLesson(songId))
  : usingPick() ? { ...lessons[0], levels: pickWarmupLevels } : lessons[index];
const configKey = () => usingPick() ? 'pick' : slotOf(index);
const config = () => {
  const defaults = { level: 0, hint: 0 };
  const value = index === 3 ? (songSettings[songId] ??= { ...defaults }) : (settings[configKey()] ??= { ...defaults });
  value.bar ??= value.from ?? 1;
  value.demo ??= index !== 0;
  value.loop ??= index !== 3 || songId !== fingerstyleId;
  return value;
};
// ---------- 新解锁的练习：NEW 标记 ----------
// 键和速度纪录用同一套（练习位:名字）。开发模式临时开放的不算解锁。
const unlockables = () => [
  ...fretboardPatterns.map(item => ({ key: `fretboard:${item.name}`, item })),
  ...pickPatterns.map(item => ({ key: `pick:${item.name}`, item })),
  ...chordPositions.map(item => ({ key: `chords:${item.name}`, item })),
  ...chordRhythmPatterns.map(item => ({ key: `${item.kind === 'arp' ? 'chords' : 'rhythm'}:${item.name}`, item })),
];
if (!P.unlocks) {
  P.unlocks = seedUnlocks(unlockables().map(({ key, item }) => ({ key, open: meets(item), fresh: item.fresh })), dayKey(), practiceMinutes() > 0);
}
function freshNow(key, info) {
  if (!info) return false;
  if (noteUnlock(P.unlocks, key, meets(info), dayKey())) queueMicrotask(save);
  return meets(info) && isNew(P.unlocks, key, checkIns);
}
const levelAllowed = i => Boolean(lesson().levels[i] && allows(lesson().levels[i][2]));
let chordVariant;
let chordVariantKey;
// 右手两种：扫弦 / 分解。各自记住上次选的节奏型；闷音档只能扫弦，而且必须有节奏型。
const isArp = pattern => pattern?.kind === 'arp';
const practiceSong = () => index === 2 ? selectedChordSong(config()) : undefined;
const mutedStage = () => !practiceSong() && Boolean(chordPositions[config().level]?.muted);
const handMode = () => mutedStage() ? 'strum' : config().hand ?? (isArp(chordRhythmPatterns[config().chordRhythm]) ? 'arp' : 'strum');
const firstPattern = hand => chordRhythmPatterns.findIndex(item => isArp(item) === (hand === 'arp') && allows(item));
const rhythmIndex = () => {
  const hand = handMode();
  const chosen = config().chordRhythm ?? firstPattern(hand);
  const pattern = chordRhythmPatterns[chosen];
  if (pattern && (allows(pattern) || practiceSong()?.chordRhythm === chosen) && isArp(pattern) === (hand === 'arp')) return chosen;
  if (chosen === -1 && !mutedStage()) return -1;
  return firstPattern(hand);
};
const chordPattern = () => index === 2 ? chordRhythmPatterns[rhythmIndex()] ?? null : null;
const level = () => {
  const { level: selected } = config();
  const chordRhythm = rhythmIndex();
  const preset = practiceSong();
  if (!preset && !chordPattern()) return lesson().levels[selected][1];
  const key = [selected, chordRhythm, preset?.id].join(':');
  if (chordVariantKey !== key) {
    chordVariant = chordExercise(selected, chordRhythm, preset);
    chordVariantKey = key;
  }
  return chordVariant;
};
const meter = () => level().meter ?? 4;

/** 这次练习计入哪条技能线 */
function activityTrack() {
  const slot = slotOf(index);
  if (slot === 'fretboard') return 'fretboard';
  if (slot === 'rhythm') return 'strum';
  if (slot === 'ear') return { fn: 'theory', fb: 'fretboard' }[earMode()] ?? 'ap';
  if (slot === 'song') return songById(songId)?.track === 'strum' ? 'strum' : songById(songId)?.track ?? 'finger';
  if (config().sing) return 'sing';
  return isArp(chordPattern()) ? 'finger' : 'strum';
}

/** 当前练习项的 ID（速度纪录、经验递减都按它算）。和弦位叠加节奏型时两个 ID 都记。 */
function itemKeys() {
  const slot = slotOf(index);
  if (slot === 'song') return [`song:${songId}`];
  if (slot === 'ear') return [`ear:${currentEarStage().id}`];
  const preset = practiceSong();
  const name = preset?.category === 'pop' ? 'preset:' + preset.id : preset?.title ?? lesson().levels[config().level]?.[0];
  if (slot === 'chords') {
    // 扫弦型记到 rhythm:（沿用原「跟拍扫弦」的速度纪录和等级考核），分解型记到 chords:
    const pattern = chordPattern();
    if (!pattern) return [`chords:${name}`];
    return [isArp(pattern) ? `chords:${pattern.name}` : `rhythm:${pattern.name}`, `chords:${name}`];
  }
  return [`${usingPick() ? 'pick' : slot}:${name}`];
}

// ---------- 今日课表 ----------
const openSlot = slot => canOpen(indexOf(slot));
const todayPlan = () => planDay(S.dailyMinutes ?? 35, openSlot, levels.tracks.map(track => ({ track: track.id, level: track.level })));
const planFor = slot => todayPlan().find(item => item.slot === slot);
const target = () => (planFor(slotOf(index))?.minutes ?? 5) * 60_000;
const elapsed = () => times[slotOf(index)] ?? 0;
const completed = () => elapsed() >= target();
let otherSkillsMs = null;
let reportedMilestone = null;
function checkMilestone() {
  if (otherSkillsMs === null) return;
  const hours = reachedMilestoneHours(total() + studyTime() + otherSkillsMs);
  if (reportedMilestone === hours) return;
  reportedMilestone = hours;
  celebrateMilestone(hours).catch(error => {
    if (reportedMilestone === hours) reportedMilestone = null;
    console.error(error);
  });
}

const save = options => {
  if (store.save(S, options)) checkMilestone();
  else setStatus('浏览器无法保存本次进度。');
};

function clock() {
  const duration = elapsed();
  const budget = target();
  const lap = Math.floor(duration / budget) + 1;
  ui.set('clock', {
    timer: lap > 1 ? '+' + timeLabel(duration - budget) : timeLabel(budget - duration, Math.ceil),
    label: lap === 1 ? '本项剩余' : '加练中（不限时）',
    percent: Math.min(100, (duration % budget) / budget * 100),
    overtime: lap > 1,
  });
}

// ---------- 曲目选段 ----------
function sectionBounds(section = config().section ?? 0) {
  const limit = level().length / meter();
  const max = sectionCount(songId) - 1;
  const current = Math.max(0, Math.min(section, max));
  return { current, start: current * 4 + 1, end: Math.min(limit, (current + 1) * 4), max, unlockedEnd: Math.min(limit, (max + 1) * 4) };
}

function selectedBars() {
  const { bars } = config();
  const { start, end, unlockedEnd } = sectionBounds();
  // 还没选过小节的曲子，默认选中当前这一段（4 小节）。只选第 1 小节的话，弱起的曲子会只循环两个音。
  const phrase = Array.from({ length: Math.max(1, Math.min(end, unlockedEnd) - start + 1) }, (_, i) => start + i);
  const valid = [...new Set(bars ?? phrase)].filter(n => Number.isInteger(n) && n >= 1 && n <= unlockedEnd);
  return valid.length ? valid.sort((a, b) => a - b) : phrase;
}

let barsOpen = false;
function selectBars(from, to = from, toggle = false) {
  const section = Math.floor((from - 1) / 4);
  const { current, unlockedEnd } = sectionBounds(section);
  if (!Number.isInteger(from) || from < 1 || from > unlockedEnd || section !== current) {
    setStatus('请选择曲谱范围内的小节。');
    return;
  }
  const playing = active;
  if (playing) stop();
  const existing = selectedBars();
  config().section = current;
  const other = Math.min(unlockedEnd, Math.max(1, to));
  const range = Array.from({ length: Math.abs(from - other) + 1 }, (_, i) => Math.min(from, other) + i);
  config().bars = !toggle ? range : range.every(n => existing.includes(n))
    ? existing.filter(n => !range.includes(n)) : [...new Set([...existing, ...range])];
  if (!config().bars.length) config().bars = [from];
  if (!config().bars.some(n => Math.floor((n - 1) / 4) === current)) {
    config().section = Math.floor((Math.min(...config().bars) - 1) / 4);
  }
  save();
  render();
  if (playing) start();
}

function drawFreeSong() {
  const song = songById(songId) ?? {};
  const minutes = Math.floor((P.songTime[songId] ?? 0) / 60_000);
  const ready = minutes >= SONG_MASTERY_MINUTES;
  const ratio = Math.min(1, minutes / SONG_MASTERY_MINUTES);
  const links = song.links ?? (song.url ? [['查看来源', song.url]] : []);
  $('visual').innerHTML = `<div class="free-song" data-song="${songId}" data-minutes="${minutes}">
    <p class="eyebrow">${versionName(song)} · 节拍器计时</p>
    <h3>${song.title}</h3>
    <p class="free-artist">${song.artist} · ${song.skill ?? ''}</p>
    <div class="song-time">本曲累计 <output data-song-time>${timeLabel(P.songTime[songId] ?? 0)}</output></div>
    <div class="reference-links">
      ${links.map(([name, href]) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`).join('')}
      ${song.exercise ? '<button class="btn btn-outline-light" data-exercise>练和弦循环</button>' : ''}
      <button class="btn btn-outline-light" data-local-score>打开本地谱</button>
    </div>
    ${song.chords ? `<p class="free-chords">${song.chords.split(' ').map(chord => `<span>${chord}</span>`).join('')}</p>` : ''}
    <div class="free-meter" title="练满 ${SONG_MASTERY_MINUTES} 分钟可确认掌握">${mastered[songId] ? icon('trophy', { size: 16 }) : icon('timer', { size: 16 })}
      <div class="xp-bar"><i style="width:${ratio * 100}%"></i></div><span>${mastered[songId] ? '已掌握' : `${minutes}/${SONG_MASTERY_MINUTES}′`}</span></div>
    ${!mastered[songId] && ready ? `<button class="btn btn-warning" data-master-free>${icon('trophy', { size: 15 })} 确认掌握</button>` : ''}</div>`;
}

function drawSong(beat, hint) {
  if (isFree(songId)) {
    const prev = $('visual').querySelector('.free-song')?.dataset;
    if (prev?.song !== songId || Number(prev.minutes) !== Math.floor((P.songTime[songId] ?? 0) / 60000)) drawFreeSong();
    return;
  }
  const current = Math.floor(beat / meter()) + 1;
  const selection = selectedBars();
  const score = level();
  ui.set('position', { text: `第 ${current} / ${score.length / meter()} 小节`, percent: Math.min(100, Math.max(0, beat / score.length * 100)) });
  if (score.svgBars && hint === 0) {
    const key = [songId, sectionBounds().max, ...selection].join(':');
    if ($('visual').firstElementChild?.dataset.selection !== key) {
      updateScore?.destroy?.();
      updateScore = mountScore($('visual'), score, lesson().title, key, selection, sectionBounds().unlockedEnd, selectBars, config().scoreView ??= {}, save);
    }
    updateScore(beat, active);
    return;
  }
  if (score.svgBars || hint >= 2) {
    $('visual').innerHTML = score.svgBars ? `<div class="prompt">第 ${current} 小节</div>` : renderExercise(3, score.events, beat, hint);
    return;
  }
  const visible = selection.includes(current) ? selection : [current];
  const key = [songId, hint, ...visible].join(':');
  if ($('visual').firstElementChild?.dataset.selection !== key) {
    $('visual').innerHTML = `<div class="score-grid" data-selection="${key}">${visible.map(number =>
      `<div class="score-measure" data-measure="${number}"><small>第 ${number} 小节</small>${tab(score.events, (number - 1) * 4, hint)}</div>`).join('')}</div>`;
  }
  for (const card of $('visual').firstElementChild.children) {
    const playing = Number(card.dataset.measure) === current;
    card.classList.toggle('current-measure', playing);
    const playhead = card.querySelector('.playhead');
    playhead.style.visibility = playing && active ? 'visible' : 'hidden';
    if (playing) playhead.setAttribute('x', String(55 + beat % 4 * 126));
  }
}

function draw(beat = 0) {
  const { hint } = config();
  const frame = Math.floor(beat * 8);
  if (lastFrame === frame) return;
  lastFrame = frame;
  if (index === 3 && (beat >= 0 || isFree(songId) || (level().svgBars && hint === 0))) {
    drawSong(beat < 0 ? (selectedBars()[0] - 1) * meter() : beat, hint);
  } else {
    const focused = $('exerciseFocus').open;
    $(focused ? 'focusNotation' : 'visual').innerHTML = renderExercise(index, level().events, beat, focused ? 0 : hint);
  }
  const clickStep = index === 3 ? level().clickStep ?? 1 : 1;
  const beats = beat < 0 ? 4 : meter() / clickStep;
  const count = (index === 1 || (index === 2 && mutedStage())) && beat >= 0 && !rhythmStrike(level().events, beat)
    ? -1 : ((Math.floor(beat / clickStep) % beats) + beats) % beats;
  ui.set('beat', { beats, count });
}

function playbackButton() {
  ui.set('playLabel', active ? '暂停' : index === 4 ? (earMode() === 'fb' ? '开始认音' : '开始听音') : index === 3 && isFree(songId) ? '开始计时' : '开始跟练');
}

function flushSessionXp() {
  for (const [track, amount] of Object.entries(sessionXp)) {
    if (amount >= 1) P.xpLog.push({ t: Date.now(), track, xp: Math.round(amount), reason: `练习「${lesson().title}」` });
  }
  sessionXp = {};
}

function stop(message) {
  run++;
  player.stop();
  clearInterval(ear.timer);
  active = false;
  lastTick = null;
  if (liveBar !== null) {
    config().bar = liveBar;
    if (!config().loop && selectedBars().length === 1) config().bars = [liveBar];
  }
  liveBar = null;
  flushSessionXp();
  playbackButton();
  if (message) setStatus(message);
  save();
}

function chooseChordSong(item) {
  const playing = active;
  if (playing) stop();
  ladderSuggestion = null;
  Object.assign(config(), songSettingsFor(item));
  bpm = S.bpm = tempo.clamp(item.bpm);
  save();
  render();
  if (playing) start();
  $('practicePanel').scrollTop = 0;
  if (matchMedia('(max-width:760px)').matches) focusWorkspace();
}

function set(field, value) {
  if (field === 'loop' && config().loop === value) return;
  if (field === 'bpm') {
    bpm = tempo.clamp(value);
    S.bpm = bpm;
    player.setTempo(bpm);
    tempo.render(bpm, index === 3 && !studyId ? (songById(songId)?.sourceBpm ?? songById(songId)?.bpm) : undefined);
    renderLadder();
    save();
    return;
  }
  const playing = active;
  if (playing) stop();
  if (index === 2 && field === 'level') delete config().chordSong;
  config()[field] = value;
  save();
  render();
  if (playing) start();
}

// ---------- 侧栏：今日训练 ----------
function renderDay() {
  const today = dayKey();
  const done = sumDay(daily[today]);
  const goal = dailyGoal();
  const { days, restLeft } = streak(checkIns);
  const plan = todayPlan();
  const rows = SLOTS.flatMap((slot, i) => {
    if (RETIRED.has(slot)) return [];
    const item = plan.find(entry => entry.slot === slot);
    const spent = Math.floor((times[slot] ?? 0) / 60_000);
    const open = canOpen(i);
    return [{
      index: i, open, title: lessons[i].title, icon: SLOT_ICON[slot], focus: Boolean(item?.focus),
      finished: Boolean(item && spent >= item.minutes), lock: !open, current: !studyId && i === index,
      meta: item ? `${Math.min(spent, item.minutes)}/${item.minutes}′` : '—',
      tip: !open ? requirements(slotRules[slot]) : item ? item.reason + (item.focus ? ' · 今天重点补强' : '') : '今天不排，可自由加练',
      ratio: item ? Math.min(1, (times[slot] ?? 0) / (item.minutes * 60_000)) : 0,
    }];
  });
  const remaining = plan.find(item => (times[item.slot] ?? 0) < item.minutes * 60_000);
  ui.set('day', {
    title: checkIns[today] ? '已打卡' : '今日训练', checkedIn: Boolean(checkIns[today]), streak: days,
    streakTitle: `连续 ${days} 天 · 本周休息券 ${restLeft}（漏练一天不断）`,
    budget: S.dailyMinutes, budgets: BUDGETS, percent: goal > 0 ? Math.min(100, done / goal * 100) : 0,
    note: `${Math.floor(done / 60_000)}/${S.dailyMinutes}′`, noteTitle: `累计 ${humanDuration(total())}`, rows,
    startLabel: guided ? '训练中' : remaining ? (done ? '继续' : '开始今日训练') : '完成 · 自由加练', startDisabled: !remaining,
  });
  renderQuests();
}

function renderQuests() {
  const state = questState();
  ui.set('quests', todayQuests().map(quest => ({ id: quest.id, text: quest.text, done: Boolean(state.done[quest.id]), title: `+${XP_EVENTS.quest} XP` })));
}

// ---------- 每日任务 ----------
const todayQuests = () => dailyQuests(dayKey(), need => need === 'chords' ? canOpen(2) : need === 'song' ? canOpen(3) : true);
function questState() {
  const today = dayKey();
  if (P.quests.day !== today) {
    P.quests = { day: today, done: {}, ear: 0, studyStart: studyTime(), rhythmBefore: P.lastRhythm ?? null };
  }
  return P.quests;
}
function completeQuest(id) {
  const state = questState();
  const quest = todayQuests().find(item => item.id === id);
  if (!quest || state.done[id]) return;
  state.done[id] = true;
  grant(quest.track ?? weakestTrack(), XP_EVENTS.quest, `每日任务：${quest.text}`);
  if (todayQuests().every(item => state.done[item.id])) grant(weakestTrack(), XP_EVENTS.allQuests, '今日任务全部完成');
  renderQuests();
  save();
}
function checkTimeQuests() {
  const today = daily[dayKey()] ?? {};
  const state = questState();
  if ((today.song ?? 0) >= 10 * 60_000) completeQuest('song10');
  if ((today.fretboard ?? 0) >= 5 * 60_000) completeQuest('fretboard5');
  if (studyTime() - state.studyStart >= 5 * 60_000) completeQuest('study5');
  const items = P.itemTime.day === dayKey() ? P.itemTime.items : {};
  if (Object.entries(items).some(([key, ms]) => key.startsWith('rhythm:') && key !== state.rhythmBefore && ms >= 3 * 60_000)) completeQuest('rhythmNew');
}

// ---------- 主渲染 ----------
let phrasesExpanded = false;
function render() {
  bpm = tempo.clamp(bpm);
  tempo.render(bpm, index === 3 && !studyId ? (songById(songId)?.sourceBpm ?? songById(songId)?.bpm) : undefined);
  $('practicePanel').hidden = Boolean(studyId);
  $('study').hidden = !studyId;
  renderDay();
  if (studyId) { study.open(studyId); return; }
  if (!levelAllowed(config().level)) config().level = 0;
  const { hint, level: selected, demo, loop } = config();
  const slot = slotOf(index);
  ui.set('pill', trackPill(levels.tracks.find(track => track.id === activityTrack())));
  const listening = index === 4;
  const free = index === 3 && isFree(songId);
  renderMeter();
  if (listening) {
    updateScore?.destroy?.();
    updateScore = undefined;
    $('visual').replaceChildren();
    renderEarStages();
  } else {
    ui.set('earStages', null);
    ui.set('ear', null);
  }
  const warmupModes = index === 0 ? {
    labels: ['手指', pickOpen() ? '拨片' : '🔒 拨片'],
    selected: Number(usingPick()),
    choose: i => {
      if (i && !pickOpen()) { setStatus('学完《拨片：下上交替》后解锁拨片。'); return; }
      if (Boolean(i) === usingPick()) return;
      const playing = active;
      if (playing) stop();
      (settings.fretboard ??= { level: 0, hint: 0 }).warmupMode = i ? 'pick' : 'fingers';
      render();
      save();
      if (playing) start();
    },
  } : null;
  // 和弦节奏的阶段按「只练节奏 → 单和弦 → 换和弦」分组，其他练习按难度分入门 / 进阶 / 高手
  const stageGroup = info => info?.muted ? '① 节奏' : info?.chords?.every(chord => chord === info.chords[0]) ? '② 单和弦' : '③ 换和弦';
  const chordRhythmGroup = item => {
    if (item.syllables) return '口令';
    if (isArp(item)) {
      if (item.meter === 3 || item.subdivision === 3 || item.name.includes('三拍') || item.name.includes('三连音')) return '三拍与三连音';
      if (item.name.includes('交替低音') || item.subdivision === 4 || item.name.includes('切分')) return '交替低音与进阶';
      return '基础分解';
    }
    if (item.meter === 3 || item.name.includes('三拍') || item.name.includes('6/8')) return '三拍与 6/8';
    if (item.subdivision === 4 || item.subdivision === 3 || ['摇滚', '伦巴', '雷鬼', '斯卡', '乡村', '摇摆', '放克', '布鲁斯'].some(s => item.name.includes(s))) return '风格与十六分';
    if (item.name.includes('切分') || item.name.includes('反拍') || item.name.includes('闷') || item.name.includes('切音')) return '切分与律动';
    return '基础八分';
  };
  const levelItems = lesson().levels.map(([name, , info], i) => {
    const key = `${usingPick() ? 'pick' : slot}:${name}`;
    const open = levelAllowed(i);
    return { key: i, name, open, info, selected: !practiceSong() && i === selected, record: P.clean[key]?.bpm, gate: GATE_OF[key], fresh: (index === 0 || index === 2) && freshNow(key, info),
      note: info ? [info.tip, open ? '' : requirements(info)].filter(Boolean).join(' · ') : name,
      group: index === 2 ? stageGroup(info) : undefined };
  });
  const onLocked = note => setStatus(note);
  let chord = null;
  if (index === 2) {
    const muted = mutedStage();
    const hand = handMode();
    const current = rhythmIndex();
    // 口令节奏默认收起，选中其中一个或点开后才全部显示
    const phrasesOpen = phrasesExpanded || Boolean(chordRhythmPatterns[current]?.syllables);
    const preset = practiceSong();
    chord = {
      openReference: preset?.id === 'night-star' ? () => selectPracticeSong('night-star-sing') : null,
      songs: chordSongs, preset, chooseSong: chooseChordSong, hand, current,
      muted, progression: preset ? preset.title + ' · ' + preset.chords.join(' → ') : level().progression, backing: config().backing !== false, sing: Boolean(config().sing), noRhythm: current === -1,
      toggleNoRhythm: () => set('chordRhythm', current === -1 ? firstPattern(hand) : -1),
      hands: { labels: ['扫弦', '分解'], selected: hand === 'arp' ? 1 : 0, choose: i => {
        if (i === 1 && muted) { setStatus('闷音档只练扫弦。选「单和弦」或换和弦档就能练分解。'); return; }
        const next = i ? 'arp' : 'strum';
        if (next === hand) return;
        config().chordRhythm = firstPattern(next);
        set('hand', next);
      } },
      rhythms: {
        items: chordRhythmPatterns.flatMap((item, i) => {
          if (isArp(item) !== (hand === 'arp')) return [];
          if (item.syllables && !phrasesOpen) return [];
          const key = `${isArp(item) ? 'chords' : 'rhythm'}:${item.name}`;
          const open = allows(item) || preset?.chordRhythm === i;
          return [{ key: i, name: item.name.replace(/^分解 · /, ''), open, info: item, selected: i === current, record: P.clean[key]?.bpm, gate: GATE_OF[key], fresh: freshNow(key, item),
            note: [item.tip, open ? '' : requirements(item)].filter(Boolean).join(' · '), group: chordRhythmGroup(item) }];
        }),
        onPick: i => set('chordRhythm', i), onLocked,
      },
      showPhrases: hand === 'strum' && !phrasesOpen ? () => { phrasesExpanded = true; render(); } : null,
    };
  }
  const capoVisible = index === 3 && !free;
  player.capo = capoVisible ? config().capo ?? 0 : 0;
  $('visual').parentElement.classList.toggle('has-score', index === 3 && !free && Boolean(level().svgBars) && hint === 0);
  let section = null;
  if (capoVisible) {
    const selection = selectedBars();
    const { current, start: first, end, max } = sectionBounds();
    const completedSections = sectionMastery[songId] ?? 0;
    const count = sectionCount(songId);
    const totalBars = level().length / meter();
    const goSection = i => selectBars(i * 4 + 1, Math.min((i + 1) * 4, totalBars));
    const all = selection.length === totalBars;
    const selectedSections = new Set(selection.map(bar => Math.floor((bar - 1) / 4)));
    section = {
      all, selectAll: () => { if (!all) selectBars(1, totalBars); },
      now: all ? '全曲跟练' : selectedSections.size > 1 ? '跨段选区' : `第 ${current + 1} / ${count} 段`,
      note: all ? `${count} 段 · ${totalBars} 小节` : selection[0] === first && selection.at(-1) === end && selection.length === end - first + 1 ? `${first}–${end} 小节` : `已选 ${selection.length} 小节`,
      prevDisabled: !all && current === 0, prev: () => goSection(all ? count - 1 : current - 1),
      nextDisabled: !all && (current + 1 >= count || current + 1 > max), next: () => goSection(all ? 0 : current + 1),
      pills: Array.from({ length: count }, (_, i) => ({
        done: i < completedSections, selected: selectedSections.has(i), current: !all && selectedSections.size === 1 && selectedSections.has(i), disabled: i > max, go: () => goSection(i),
        title: `第 ${i + 1} 段 · ${i * 4 + 1}–${Math.min((i + 1) * 4, totalBars)} 小节`,
      })),
      bars: { labels: Array.from({ length: end - first + 1 }, (_, i) => String(first + i)), selected: selection.map(n => n - first), choose: i => selectBars(first + i, first + i, true) },
      barsOpen, toggleBars: () => { barsOpen = !barsOpen; render(); },
      masterDisabled: selectedSections.size > 1 || current !== completedSections,
      masterLabel: selectedSections.size > 1 ? `已掌握 ${completedSections}/${count} 段` : current < completedSections ? '✓ 已掌握' : current > completedSections ? '待解锁' : '掌握本段',
    };
  }
  const hasMelody = index === 3 && Boolean(sungChords(level()) || level().melody);
  const hasDemo = level().events.some(event => event.notes?.length);
  ui.set('panel', {
    slotKey: index, title: lesson().title, free, listening, levels: { items: levelItems, onPick: i => set('level', i), onLocked, sort: index !== 2 },
    levelHidden: lesson().levels.length === 1, warmupModes, chord, section,
    beatHidden: listening, restartHidden: listening || free, demoHidden: listening || free || (hasMelody && !level().melody),
    hasDemo, demoOn: hasDemo && Boolean(demo), hasMelody, hasChords: Boolean(sungChords(level())), loop: Boolean(loop),
    melodyOn: Boolean(level().melody ? config().melody !== false : config().demo), accompaniment: config().accompaniment ?? 'off',
    songVersions: index === 3 ? versionsForSong(songId) : null,
    tone: settings.guitarTone, capo: player.capo, capoVisible, song: capoVisible ? songById(songId) : null,
    hints: lesson().hints ?? [], hint: hint ?? 0, hintHidden: listening || free || !lesson().hints?.length,
    devMode: developerUnlock,
  });
  renderCompletion();
  renderLadder();
  clock();
  playbackButton();
  lastFrame = '';
  ui.flush();
  if (listening) renderEar();
  else draw(index === 3 ? (selectedBars()[0] - 1) * meter() : 0);
}

function nextPlanned() {
  return todayPlan().find(item => item.slot !== slotOf(index) && (times[item.slot] ?? 0) < item.minutes * 60_000);
}

function renderCompletion() {
  const next = nextPlanned();
  ui.set('nextButton', next ? { disabled: !completed() && !developerUnlock, text: `下一项：${SLOT_TITLE[next.slot]}` } : null);
}

function finishSlot() {
  S.history.push({ slot: slotOf(index), day: dayKey(), duration: target() });
  if (S.history.length > 200) S.history.splice(0, S.history.length - 200);
  const next = nextPlanned();
  if (guided && next) {
    let left = 5;
    setStatus(`${left} 秒后 → ${SLOT_TITLE[next.slot]}（点任意处留下）`);
    toast(`${icon('check', { size: 16 })} 完成 · 下一项 ${SLOT_TITLE[next.slot]}`, { tone: 'done' });
    clearInterval(advanceTimer);
    const cancel = () => { clearInterval(advanceTimer); advanceTimer = null; setStatus('已取消自动切换，继续加练'); document.removeEventListener('pointerdown', cancel, true); };
    document.addEventListener('pointerdown', cancel, true);
    advanceTimer = setInterval(() => {
      left--;
      if (left > 0) { setStatus(`${left} 秒后 → ${SLOT_TITLE[next.slot]}（点任意处留下）`); return; }
      clearInterval(advanceTimer);
      advanceTimer = null;
      document.removeEventListener('pointerdown', cancel, true);
      go(indexOf(next.slot), { keepGuided: true });
      start();
    }, 1000);
  } else {
    setStatus(next ? '本项完成 · 可以去下一项，或继续加练' : '今日课表全部完成，想练什么就练什么');
    if (!next) guided = false;
  }
  renderCompletion();
  renderDay();
  save();
}

function refreshTimingDay() {
  const today = dayKey();
  if (today === timingDay) return false;
  timingDay = S.timingDay = today;
  times = S.times = {};
  return true;
}

// ---------- 计时与经验 ----------
function trackTime() {
  const now = performance.now();
  const wasComplete = completed();
  if (lastTick === null) setStatus(wasComplete ? '加练中' : '跟练中');
  else {
    // 站外看谱时浏览器会降低后台计时器频率，保留短间隔，排除长时间休眠。
    const timedSong = index === 3 && isFree(songId);
    const delta = Math.min(now - lastTick, timedSong ? 2000 : 250);
    const slot = slotOf(index);
    times[slot] = elapsed() + delta;
    const entries = daily[dayKey()] ??= {};
    entries[slot] = (entries[slot] ?? 0) + delta;
    if (index === 3) P.songTime[songId] = (P.songTime[songId] ?? 0) + delta;
    if (timedSong) {
      const output = $('visual').querySelector('[data-song-time]');
      const duration = timeLabel(P.songTime[songId]);
      if (output && output.value !== duration) output.value = duration;
    }
    accrueXp(delta);
  }
  lastTick = now;
  clock();
  const today = dayKey();
  if (!wasComplete && completed()) finishSlot();
  if (!checkIns[today] && sumDay(daily[today]) >= dailyGoal()) {
    checkIns[today] = true;
    grant(weakestTrack(), XP_EVENTS.checkIn, '今日打卡');
    toast(`${icon('flame', { size: 18 })} 打卡完成 · 连续 ${streak(checkIns).days} 天`, { tone: 'done', duration: 5000 });
    renderDay();
    save();
  }
  if (now - lastSaved >= 1000) {
    lastSaved = now;
    commitPendingXp();
    checkTimeQuests();
    if (index === 4) renderEarStages();
    renderDay();
    save();
  }
}

function accrueXp(delta) {
  const today = dayKey();
  if (P.itemTime.day !== today) P.itemTime = { day: today, items: {}, tracks: {} };
  const [key] = itemKeys();
  const track = activityTrack();
  const factor = minuteMultiplier({
    itemMsToday: P.itemTime.items[key] ?? 0,
    trackMsToday: P.itemTime.tracks[track] ?? 0,
    frontier: index !== 4 && !P.clean[key],
  });
  P.itemTime.items[key] = (P.itemTime.items[key] ?? 0) + delta;
  P.itemTime.tracks[track] = (P.itemTime.tracks[track] ?? 0) + delta;
  pendingXp[track] = (pendingXp[track] ?? 0) + delta / 60_000 * factor;
  if (key.startsWith('rhythm:')) P.lastRhythm = key;
}

function commitPendingXp() {
  let changed = false;
  for (const [track, amount] of Object.entries(pendingXp)) {
    if (amount <= 0) continue;
    awardXp(P, track, amount, null);
    sessionXp[track] = (sessionXp[track] ?? 0) + amount;
    changed = true;
  }
  pendingXp = {};
  if (changed) refreshLevels();
}

// ---------- 速度阶梯 ----------
let ladderSuggestion = null;
function renderLadder() {
  if (index === 4) return;
  const keys = itemKeys();
  const state = P.ladder[keys[0]];
  const streakCount = state?.bpm === bpm ? state.streak : 0;
  ui.set('ladder', {
    bpm, streak: streakCount, best: Math.max(0, ...keys.map(key => P.clean[key]?.bpm ?? 0)),
    suggest: ladderSuggestion && ladderSuggestion !== bpm ? ladderSuggestion : null,
    note: `每弹完一遍点一下。连续 3 遍干净记录速度并建议 +4；连续 2 遍失误建议 −8。（当前 ${streakCount}/3 @${bpm}）`,
  });
}

function rep(clean, { auto = false } = {}) {
  if (index === 4 || studyId) return;
  const keys = itemKeys();
  let result;
  for (const key of keys) {
    const step = ladderStep(P, key, bpm, clean);
    if (key === keys[0]) result = step;
  }
  const track = activityTrack();
  if (result.completed) {
    grant(track, XP_EVENTS.cleanSet + (result.record ? XP_EVENTS.cleanRecord : 0), result.record ? `新纪录：${practiceSong()?.title ?? lesson().levels[config().level]?.[0] ?? lesson().title} @${bpm}` : `连续 3 遍干净 @${bpm}`);
    completeQuest('clean');
    if (result.record) completeQuest('speedup');
  }
  ladderSuggestion = result.suggest;
  if (result.suggest && !clean) setStatus('连续两遍有失误：降一点速度，或把选段缩短。');
  else if (auto) setStatus(clean ? '这一遍干净 ✓' : '这一遍有偏差');
  renderLadder();
  $(clean ? 'cleanRep' : 'missRep')?.classList.add('pulse');
  setTimeout(() => $(clean ? 'cleanRep' : 'missRep')?.classList.remove('pulse'), 300);
  save();
}

// ---------- 麦克风：听你弹 ----------
const mic = new Mic();
P.mic ??= { latencyMs: 0 };
const listen = { expected: [], length: 4, auto: false, cycle: 0, shift: 0.25, pending: [], recent: [], last: null, calibrating: null };
const quarterGrid = length => Array.from({ length }, (_, at) => ({ at, notes: [0] }));

function armListening(events, length, auto) {
  const expected = expectedBeats(events.some(event => event.notes?.length) ? events : quarterGrid(length), length);
  const gaps = expected.map((at, i) => (expected[i + 1] ?? expected[0] + length) - at).filter(gap => gap > 0);
  Object.assign(listen, { expected, length, auto, cycle: 0, pending: [], recent: [], last: null,
    shift: Math.min(0.3, Math.min(...gaps, 1) / 2) });
  renderMeter();
}

mic.onOnset(({ time }) => {
  if (listen.calibrating) {
    if (player.beatAtTime) listen.calibrating.push(player.beatAtTime(time));
    return;
  }
  if (!active || index === 4 || !player.beatAtTime) return;
  const beat = player.beatAtTime(time - (P.mic.latencyMs ?? 0) / 1000);
  if (beat < -listen.shift) return;
  const cycle = Math.floor((beat + listen.shift) / listen.length);
  listen.pending.push({ cycle, pos: beat - cycle * listen.length });
  const near = nearest(beat, listen.expected, listen.length);
  if (near) {
    listen.recent.push(near.diff * 60_000 / bpm);
    if (listen.recent.length > 16) listen.recent.shift();
    renderMeter();
  }
});

function checkCycle() {
  const now = player.beatAtTime?.(player.audio.currentTime);
  if (now === undefined || now === null) return;
  while (now - listen.shift - 0.25 >= (listen.cycle + 1) * listen.length) {
    const c = listen.cycle++;
    const hits = listen.pending.filter(hit => hit.cycle === c).map(hit => hit.pos);
    listen.pending = listen.pending.filter(hit => hit.cycle > c);
    const result = scoreCycle(hits, listen.expected, listen.length, bpm);
    if (!result.played) continue;
    listen.last = result;
    const [key] = itemKeys();
    const record = P.timing?.[key];
    if (result.meanAbs !== null && result.inTolerance === result.expected && (!record || result.meanAbs < record.meanAbs || bpm > record.bpm)) {
      (P.timing ??= {})[key] = { meanAbs: Math.round(result.meanAbs), bpm, at: Date.now() };
      refreshLevels();
    }
    if (listen.auto) rep(result.clean, { auto: true });
    renderMeter();
  }
}

function renderMeter() {
  ui.set('meter', mic.active && index !== 4 ? { recent: [...listen.recent], last: listen.last } : null);
}

actions.calibrate = calibrate;

async function calibrate() {
  stop();
  render();
  listen.calibrating = [];
  setStatus('校准：四拍预备后，跟着节拍器每拍弹一下空弦，共 8 下');
  try {
    await player.start({ bpm: 80, length: 8, events: [], loop: () => false, demo: () => false, meter: 4,
      onFrame: () => {},
      onEnd: () => {
        const diffs = listen.calibrating.filter(beat => beat > -0.4 && beat < 8.4).map(beat => (beat - Math.round(beat)) * 750);
        listen.calibrating = null;
        player.stop();
        diffs.sort((a, b) => a - b);
        if (diffs.length < 5) { setStatus(`只听到 ${diffs.length} 下，再试一次（靠近麦克风弹响一点）`); return; }
        const median = diffs[Math.floor(diffs.length / 2)];
        P.mic.latencyMs = Math.round(median);
        setStatus(`校准完成：设备延迟 ${P.mic.latencyMs} ms`);
        save();
      } });
  } catch { listen.calibrating = null; setStatus('声音未启动，请重试。'); }
}

async function toggleMic() {
  if (mic.active) {
    mic.stop();
    ui.set('micOn', false);
    renderMeter();
    return;
  }
  try {
    player.audio ??= new AudioContext();
    await player.audio.resume();
    await mic.start(player.audio);
    ui.set('micOn', true);
    setStatus(P.mic.latencyMs ? '正在听：每遍自动判定干净与否' : '正在听。第一次用建议先点「校准」');
    renderMeter();
  } catch (error) {
    setStatus(error?.name === 'NotAllowedError' ? '没有麦克风权限' : `麦克风打不开：${error.message ?? error}`);
  }
}

// ---------- 听音：绝对音感 / 首调 ----------
const earMode = () => ['fn', 'fb'].includes(settings.ear?.mode) ? settings.ear.mode : 'ap';
const stageList = () => ({ fn: functionalStages, fb: fretboardStages })[earMode()] ?? earStages;
const earOpen = i => developerUnlock || i === 0 || Boolean(P.ear[stageList()[i - 1].id]?.passedAt);
function currentEarStage() {
  const list = stageList();
  const chosen = list.findIndex(stage => stage.id === settings.ear?.[earMode()]);
  if (chosen >= 0 && earOpen(chosen)) return list[chosen];
  let highest = 0;
  list.forEach((_, i) => { if (earOpen(i)) highest = i; });
  return list[highest];
}

function renderEarStages() {
  const stage = currentEarStage();
  const stat = P.ear[stage.id];
  const recent = (stat?.trials ?? []).slice(-40);
  const accuracy = recent.length ? Math.round(recent.reduce((a, b) => a + b, 0) / recent.length * 100) : 0;
  const modes = ['ap', 'fn', 'fb'];
  const list = stageList();
  ui.set('earStages', {
    mode: earMode(),
    modes: { labels: ['绝对音感', '首调', '指板认音'], selected: modes.indexOf(earMode()), choose: i => {
      if (modes[i] === earMode()) return;
      const playing = active;
      if (playing) stop();
      (settings.ear ??= { level: 0, hint: 0 }).mode = modes[i];
      ear.question = null;
      ear.correct = ear.attempted = 0;
      save();
      render();
    } },
    stages: { labels: list.map((item, i) => `${P.ear[item.id]?.passedAt ? '✓ ' : earOpen(i) ? '' : '🔒 '}${item.name}`), selected: list.indexOf(stage), choose: i => {
      if (!earOpen(i)) { setStatus('上一阶段最近 40 题正确率 ≥ 90% 后开放。'); return; }
      (settings.ear ??= { level: 0, hint: 0 })[earMode()] = list[i].id;
      ear.question = null;
      ear.correct = ear.attempted = 0;
      save();
      render();
    } },
    note: stat?.passedAt ? '已达标 ✓' : `${accuracy}% · ${recent.length}/40 题`,
  });
}

function renderEar() {
  const answered = ear.answer !== null;
  const question = ear.question;
  const stage = currentEarStage();
  const fn = Boolean(stage.functional);
  const fb = Boolean(stage.fretboard);
  const slow = fb && answered && ear.answer === question.pc && ear.answerMs > FRET_ANSWER_MS;
  const feedback = answered
    ? (slow ? `对了，但用了 ${(ear.answerMs / 1000).toFixed(1)} 秒（目标 4 秒内） · ` : ear.answer === question.pc ? '答对了 · ' : '正确答案是 ') + question.name + (fb ? '' : ' · ' + question.solfege) + (fn ? `（${question.key} 调）` : '')
    : active ? (fn ? '先听四个和弦定调，再听最后一个音' : fb ? '看到就说，别从空弦数' : '凭音色直接认，别哼参考音') : `点「${fb ? '开始认音' : '开始听音'}」出题`;
  ui.set('ear', {
    title: fn ? '这是第几级？' : fb && question ? `${question.string} 弦 ${question.fret} 品` : '这是什么音？',
    svg: fb && question ? fretboardQuestionSvg(question, stage.maxFret) : '',
    note: stage.octaves.length > 1 || stage.timbres.length > 1 ? `${stage.octaves.length > 1 ? '跨八度' : ''}${stage.timbres.length > 1 ? ' · 多音色' : ''}` : '',
    columns: Math.min(stage.notes.length, 7),
    notes: stage.notes.map(note => ({ pc: note.pc, name: note.name, solfege: note.solfege, mark: answered && note.pc === question.pc ? 'ear-correct' : answered && note.pc === ear.answer ? 'ear-wrong' : '' })),
    locked: !active || answered || !question, feedback, functional: fn,
    replayLabel: fb ? '听这个音' : '重听', canReplay: Boolean(active && question && (!fb || answered)),
    canNote: Boolean(active && question), canNext: Boolean(active && answered), correct: ear.correct, attempted: ear.attempted,
  });
}

function playEarNote({ cadence = true } = {}) {
  const sound = ear.question.cadence
    ? player.playExample(functionalExample(ear.question, { cadence }), 100)
    : player.playNote(ear.question.midi, ear.question.timbre);
  sound.catch(() => {
    if (active && index === 4) setStatus('声音未启动，请点重听。');
  });
}

function nextEarQuestion() {
  const stage = currentEarStage();
  ear.question = (stage.functional ? randomFunctionalQuestion : stage.fretboard ? randomFretQuestion : randomEarQuestion)(stage, Math.random, ear.question);
  ear.askedAt = performance.now();
  ear.answer = null;
  renderEarStages();
  renderEar();
  if (!stage.fretboard) playEarNote();
}

function answerEar(pc) {
  const stage = currentEarStage();
  ear.answer = pc;
  ear.answerMs = performance.now() - (ear.askedAt ?? performance.now());
  ear.attempted++;
  const correct = pc === ear.question.pc && (!stage.fretboard || ear.answerMs <= FRET_ANSWER_MS);
  if (stage.fretboard) playEarNote();
  if (correct) ear.correct++;
  const result = recordEarTrial(P, stage.id, correct);
  const quests = questState();
  const track = stage.functional ? 'theory' : stage.fretboard ? 'fretboard' : 'ap';
  quests.ear++;
  if (quests.ear % 20 === 0) grant(track, XP_EVENTS.earSession, '听音 20 题', { quiet: true });
  if (quests.ear >= 20) completeQuest('ear20');
  if (result.event === 'passed') {
    grant(track, XP_EVENTS.earStagePassed, `${stage.functional ? '首调' : stage.fretboard ? '指板认音' : '听音'}「${stage.name}」达标`);
    toast('下一阶段已开放', { tone: 'done' });
  } else if (result.event === 'retained') grant('ap', XP_EVENTS.earStagePassed, '7 天保持测试通过');
  renderEar();
  renderEarStages();
  save();
}

function startEar() {
  active = true;
  lastTick = null;
  playbackButton();
  if (ear.question && ear.answer === null) { ear.askedAt = performance.now(); renderEar(); if (!ear.question.string) playEarNote(); } else nextEarQuestion();
  trackTime();
  ear.timer = setInterval(() => {
    if (refreshTimingDay()) { go(index); return; }
    trackTime();
  }, 100);
}

$('visual').addEventListener('click', event => {
  if (event.target.closest('[data-local-score]')) {
    pauseForDialog();
    openAlphaTab(songById(songId));
  }
  if (event.target.closest('[data-exercise]')) {
    const item = chordSongs.find(entry => entry.id === songById(songId)?.exercise);
    if (item) { guided = false; go(2); chooseChordSong(item); }
  }
  if (event.target.closest('[data-master-free]')) { masterSong(songId); drawFreeSong(); }
});
actions.earAnswer = pc => { if (active && index === 4 && ear.question && ear.answer === null) answerEar(pc); };
actions.earReplay = () => { if (active && index === 4 && ear.question) playEarNote(); };
actions.earNote = () => { if (active && index === 4 && ear.question) playEarNote({ cadence: false }); };
actions.earNext = () => { if (active && index === 4 && ear.question && ear.answer !== null) nextEarQuestion(); };

// ---------- 播放 ----------
// 循环练习中暂停的位置：再按开始就从这一小节接着弹（循环是个圈，从哪进都一样）。按「重来」、换选段或换歌都会清掉。
let resumePoint = null;
async function start(resume = false) {
  const resumeBar = resume === true && resumePoint?.song === songId ? resumePoint.bar : null;
  resumePoint = null;
  if (refreshTimingDay()) render();
  if (studyId || !canOpen(index)) return;
  study.stop();
  if (index === 4) { startEar(); return; }
  bpm = tempo.clamp(bpm);
  const { loop } = config();
  const song = index === 3 && !isFree(songId);
  const score = level();
  const beats = meter();
  const selection = song ? selectedBars() : [];
  const playbackBars = song && !loop && selection.length === 1
    ? Array.from({ length: sectionBounds().end - selection[0] + 1 }, (_, i) => selection[0] + i) : selection;
  const turn = song && loop ? playbackBars.indexOf(resumeBar) : -1;
  const sequence = expandScoreRepeats(turn > 0 ? [...playbackBars.slice(turn), ...playbackBars.slice(0, turn)] : playbackBars, score.repeats);
  const length = song ? sequence.length * beats : score.length;
  const events = song ? sequence.flatMap((bar, i) => {
    const begin = (bar - 1) * beats;
    return score.events.filter(event => event.at >= begin && event.at < begin + beats)
      .map(event => ({ ...event, at: event.at - begin + i * beats }));
  }) : score.events;
  const melodyEvents = score.melody ? sequence.flatMap((bar, i) => score.melody
    .filter(note => Math.floor(note.at / beats) === bar - 1)
    .map(note => ({ ...note, at: note.at - (bar - 1) * beats + i * beats, layer: 'melody' }))) : [];
  const chordNotes = { D: [52, 59, 64, 68], G: [45, 49, 52, 57, 61, 69], A: [47, 54, 59, 63, 66] };
  const accompaniment = sungChords(score) ? sequence.flatMap((bar, i) => {
    const notes = chordNotes[score.chords[bar - 1]];
    if (!notes) return [];
    return [
      ...Array.from({ length: beats }, (_, beat) => ({
        at: i * beats + beat, duration: 1, notes, layer: 'strum',
      })),
      ...Array.from({ length: beats * 2 }, (_, beat) => ({
        at: i * beats + beat / 2, duration: .5, notes: [notes[beat % notes.length]], layer: 'arp',
      })),
    ];
  }) : [];
  const currentRun = ++run;
  lastTick = null;
  active = true;
  armListening(events, length, index !== 3 || !isFree(songId));
  playbackButton();
  setStatus('四拍预备');
  try {
    await player.start({
      bpm, length, events: [...(sungChords(score) ? events.map(event => ({ ...event, layer: 'melody' })) : events), ...accompaniment, ...melodyEvents], melody: () => sungChords(score) ? config().demo : config().melody !== false, accompaniment: () => config().accompaniment, backing: config().backing !== false ? score.backing : [], meter: beats, clickStep: score.clickStep, loop: () => !song || loop, demo: () => config().demo,
      onFrame: beat => {
        if (refreshTimingDay()) { go(index); return; }
        if (beat >= 0) trackTime();
        if (mic.active) checkCycle();
        const bar = song && beat >= 0 ? sequence[Math.floor(beat / beats)] : null;
        if (bar !== null) liveBar = bar;
        draw(bar === null ? beat : (bar - 1) * beats + beat % beats);
      },
      onEnd: () => { stop('选段播放完成。'); render(); },
    });
  } catch {
    if (currentRun === run) stop('声音未启动，请重试。');
  }
}

function focusWorkspace() {
  $('workspaceContent').scrollIntoView({ block: 'start' });
}

function go(i, { keepGuided = false } = {}) {
  if (!canOpen(i)) return;
  if (!keepGuided) { clearInterval(advanceTimer); advanceTimer = null; }
  if ($('exerciseFocus').open) $('exerciseFocus').close();
  const fromStudy = Boolean(studyId);
  if (fromStudy) { study.open(null); studyId = null; S.studyId = null; }
  stop();
  $('practicePanel').scrollTop = 0;
  if (index !== i) phrasesExpanded = false;
  index = i;
  S.slot = slotOf(i);
  ladderSuggestion = null;
  setStatus(completed() ? '本项完成 · 继续加练也有经验' : '等待开始');
  render();
  save();
  if (fromStudy || matchMedia('(max-width:760px)').matches) focusWorkspace();
}

function openStudy(id) {
  if ($('exerciseFocus').open) $('exerciseFocus').close();
  if (id === studyId) { focusWorkspace(); return; }
  stop();
  guided = false;
  studyId = id;
  S.studyId = id;
  render();
  save();
  focusWorkspace();
}

function masterSong(id) {
  if (mastered[id]) return;
  mastered[id] = dayKey();
  const song = songById(id);
  grant(song?.track === 'sing' ? 'sing' : song?.track === 'strum' ? 'strum' : 'finger', XP_EVENTS.songMastered, `掌握《${song?.title ?? id}》`);
  save();
}

// ---------- 事件 ----------
actions.pickLesson = () => openStudy('pick-basics');
actions.openSlot = i => { guided = false; go(i); };
actions.startToday = () => {
  const next = todayPlan().find(item => (times[item.slot] ?? 0) < item.minutes * 60_000);
  if (!next) return;
  guided = true;
  go(indexOf(next.slot), { keepGuided: true });
  focusWorkspace();
  start();
};
actions.budget = value => { S.dailyMinutes = value; save(); render(); };
function playExercise(restart = false) {
  if (restart || !active) {
    if (!studyId && canOpen(index) && (index === 0 || index === 1 || (index === 2 && chordPattern()))) {
      const dialog = $('exerciseFocus');
      if (!dialog.open) {
        dialog.showModal();
        dialog.querySelector('[data-focus-play]').focus({ preventScroll: true });
        lastFrame = '';
        draw(-4);
      }
    }
    return start(!restart);
  }
  const bar = liveBar;
  stop('已暂停');
  resumePoint = bar === null ? null : { song: songId, bar };
  render();
}
actions.play = () => playExercise();
actions.endFocus = () => {
  if (!$('exerciseFocus').open) return;
  stop('本次跟练已结束');
  $('exerciseFocus').close();
  render();
};
actions.restart = () => playExercise(true);
actions.next = () => {
  const next = nextPlanned();
  if (next && (completed() || developerUnlock)) go(indexOf(next.slot), { keepGuided: guided });
};
actions.cleanRep = () => rep(true);
actions.micToggle = toggleMic;
actions.missRep = () => rep(false);
actions.ladderSuggest = () => { if (ladderSuggestion) { set('bpm', ladderSuggestion); ladderSuggestion = null; renderLadder(); } };
actions.masterSection = () => {
  if (index !== 3 || isFree(songId) || ui.get('panel')?.section?.masterDisabled) return;
  const { current } = sectionBounds();
  if (current !== (sectionMastery[songId] ?? 0)) return;
  stop();
  sectionMastery[songId] = current + 1;
  const track = activityTrack();
  grant(track, XP_EVENTS.sectionMastered, `《${lesson().title}》第 ${current + 1} 段`);
  if (songComplete(songId)) {
    masterSong(songId);
    setStatus(songId === fingerstyleId ? '全曲已掌握 · 指板热身的拨片模式已解锁' : '全曲已掌握');
    render();
    save();
  } else {
    const begin = (current + 1) * 4 + 1;
    selectBars(begin, Math.min(begin + 3, level().length / meter()));
    setStatus('已记录本段进度。下一段可以接起来练。');
  }
};
actions.melodyToggle = () => {
  const field = level().melody ? 'melody' : 'demo';
  config()[field] = config()[field] === false;
  patchPanel({ melodyOn: Boolean(config()[field]) });
  save();
};
actions.songAccompaniment = value => {
  config().accompaniment = value;
  patchPanel({ accompaniment: value });
  save();
};
actions.hint = value => set('hint', value);
actions.demo = () => {
  // 播放器在调度每个音时读取 demo，切换示范声不必重启倒数。
  config().demo = !config().demo;
  patchPanel({ demoOn: config().demo });
  save();
};
actions.loop = () => set('loop', true);
actions.advance = () => set('loop', false);
actions.chordBacking = () => set('backing', config().backing === false);
actions.toggleDevMode = () => {
  developerUnlock = !developerUnlock;
  if (developerUnlock) {
    sessionStorage.setItem('fretly-dev-unlock', '1');
    setStatus('开发模式 · 已开放全部关卡（再次连按 5 次 P 退出）');
  } else {
    sessionStorage.removeItem('fretly-dev-unlock');
    setStatus('已退出开发模式 · 恢复正常关卡锁定');
  }
  render();
  study.render();
};
actions.singMode = () => set('sing', !config().sing);
actions.openChanges = () => {
  if (active) { stop('已暂停'); render(); }
  const available = [...new Set(chordPositions.flatMap((position, i) =>
    allows(position) ? position.chords : []))].filter(name => !name.includes('(') && name !== MUTED);
  const current = [...new Set((practiceSong() ?? chordPositions[config().level])?.chords.filter(name => !name.includes('(') && name !== MUTED) ?? [])];
  openChanges($('changesDialog'), {
    available: [...new Set([...available, ...current, 'C', 'G', 'D', 'Am', 'Em', 'A'])],
    initial: current.length >= 2 ? [current[0], current[1]] : [],
    best: key => P.changes[key]?.best,
    onResult: ({ key, count, barre, record }) => {
      const previous = P.changes[key]?.best ?? 0;
      P.changes[key] = { best: Math.max(previous, count), last: count, barre, at: Date.now() };
      grant('strum', XP_EVENTS.changesTest + Math.floor(count / 10) + (record ? XP_EVENTS.changesRecord : 0), `一分钟换和弦 ${key} · ${count} 次`);
      completeQuest('changes');
      save();
    },
  });
};

function availableSongs() {
  return songs.filter(song => !song.archived &&
    (song.reference || songScores[song.id]?.levels[0][1].events.some(event => event.notes?.length)));
}

function ratedSong(song) {
  if (song.reference) return { ...song, version: versionName(song) };
  const difficulty = rateSong(song, songScores[song.id].levels[0][1], chords);
  return { ...song, version: versionName(song), tier: difficulty.tier, difficulty };
}

function versionsForSong(id) {
  const versions = groupSongs(availableSongs()).find(group => group.versions.some(song => song.id === id))?.versions;
  if (!versions || versions.length < 2) return null;
  return {
    current: id,
    items: versions.map(song => ({ ...ratedSong(song), locked: !canPlaySong(song.id) })),
    onPick: next => {
      if (next !== songId && versions.some(song => song.id === next) && canPlaySong(next)) selectPracticeSong(next);
    },
  };
}

function selectPracticeSong(id) {
  stop(); // 保存旧版本的练习位置，之后才切换到新版本的设置。
  resumePoint = null;
  songId = S.songId = id;
  guided = false;
  go(3);
}

const updateLibrary = createSongLibrary($('songList'));
const lessonIds = studyLessons.map(item => item.id);
const libraryApi = {
  studyProgress,
  courseTitle,
  isMastered: song => Boolean(mastered[song.id]),
  progressOf: song => songProgress(song, songScores[song.id]?.levels[0][1], S),
  pathOf: song => songScores[song.id] ? songLessons(song, songScores[song.id].levels[0][1], lessonIds) : null,
  canPlay: song => canPlaySong(song.id),
  lockText: requirements,
  onLesson: id => { $('songLibrary').close(); openStudy(id); },
  onPractice: song => {
    $('songLibrary').close();
    selectPracticeSong(song.id);
  },
};
function renderSongs() {
  const available = availableSongs();
  const groups = groupSongs(available);
  $('catalogSummary').textContent = `${groups.length} 首曲目 · ${available.length} 个版本 · 已掌握 ${available.filter(song => mastered[song.id]).length} 个版本`;
  updateLibrary({ songs: available.map(ratedSong), api: libraryApi });
}

// ---------- 导入的曲谱（有谱么） ----------
let importedLoaded = false;
async function refreshImported() {
  const list = await loadImported();
  for (let i = songs.length - 1; i >= 0; i--) if (songs[i].imported) { delete songScores[songs[i].id]; songs.splice(i, 1); }
  for (const { song, score } of list) { songs.push(song); songScores[song.id] = score; }
  if (!importedLoaded && S.songId && songScores[S.songId] && songId !== S.songId) {
    songId = S.songId;
    if (index === 3 && !studyId) render();
  }
  importedLoaded = true;
  return list;
}

function pauseForDialog() {
  study.stop();
  if (active) { stop('已暂停'); render(); }
}
function openLevels(focus) {
  renderLevelDialog($('levelBody'), levels, P.xpLog, {
    focus,
    onSelfCheck: id => {
      P.selfChecks[id] = dayKey();
      save();
      refreshLevels();
      openLevels();
    },
  });
  if (!$('levelDialog').open) $('levelDialog').showModal();
}
$('levelChip').onclick = () => { pauseForDialog(); openLevels(); };
$('skillStrip').onclick = event => {
  const button = event.target.closest('[data-track]');
  if (button) { pauseForDialog(); openLevels(button.dataset.track); }
};
$('fullscreen').innerHTML = icon('expand', { size: 18 });
$('openSongs').onclick = actions.library = () => { pauseForDialog(); renderSongs(); $('songLibrary').showModal(); refreshImported().then(() => { if ($('songLibrary').open) renderSongs(); }).catch(() => {}); };

const records = (celebrated = false) => showRecords({ daily, checkIns, goal: dailyGoal(), titles: SLOT_TITLE, streakDays: streak(checkIns).days, celebrated });
$('openRecords').onclick = () => { pauseForDialog(); records(); };
$('exportData').onclick = () => {
  const url = URL.createObjectURL(store.exportJson(S));
  const link = Object.assign(document.createElement('a'), { href: url, download: `fretly-${dayKey()}.json` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$('importData').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const imported = store.parseImport(await file.text());
    stop();
    // 导入的存档要比服务器上的新，刷新后才会推上去
    imported.updatedAt = Date.now();
    $('backupNote').textContent = '已导入，正在刷新…';
    store.replaceAndReload(imported);
  } catch (error) {
    $('backupNote').textContent = `导入失败：${error.message}`;
  }
};
$('fullscreen').onclick = async () => {
  try {
    if (window.fretlyDesktop) await window.fretlyDesktop.toggleFullscreen();
    else if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { setStatus('此窗口不支持全屏。'); }
};
// 空格永远是「开始 / 暂停」：不管焦点停在哪个按钮、下拉框还是谱面小节上。
// 在捕获阶段先拦下，免得空格去点焦点所在的按钮（比如选完歌后焦点回到「曲库」又把曲库打开）。
// 只有正在打字、弹窗开着、或在课程卡片里（那里空格是重听示范）时不接管。
const typing = target => Boolean(target.closest?.('textarea, [contenteditable]:not([contenteditable="false"])'))
  || (target.matches?.('input') && !['range', 'checkbox', 'radio', 'button', 'submit'].includes(target.type));
const selectingOption = event => event.target.closest?.('.studio-options') || document.querySelector('.studio-options[data-state="open"], .cd-modal-backdrop');
const ownsSpace = event => !selectingOption(event) && !event.target.closest?.('#songVersion[role=combobox]') && event.code === 'Space' && !studyId && !event.ctrlKey && !event.metaKey && !event.altKey && !event.isComposing
  && !typing(event.target) && ![...document.querySelectorAll('dialog')].some(dialog => dialog.open);
window.addEventListener('keydown', event => {
  // 谱面选区与编辑框的文本选区互不干扰。复用按钮，保持鼠标和键盘行为一致。
  if (selectingOption(event)) return;
  if (index === 3 && !studyId && !event.defaultPrevented && !event.isComposing &&
      !event.shiftKey && !event.altKey && !typing(event.target) &&
      !event.target.closest?.('select') && !document.querySelector('dialog[open]')) {
    const primary = event.metaKey || event.ctrlKey;
    const command = primary && event.code === 'KeyA' ? 'all'
      : !primary && ['Digit0', 'Numpad0'].includes(event.code) ? 'fit' : null;
    const button = command && $('visual').querySelector(`.score-tools [data-${command}]`);
    if (button) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) button.click();
      return;
    }
  }
  if ($('exerciseFocus')?.open && !event.isComposing && !event.altKey && !event.ctrlKey && !event.metaKey) {
    const command = {
      Space: actions.play, KeyR: actions.restart, KeyD: ui.get('panel')?.hasDemo ? actions.demo : null,
      Minus: () => actions.setBpm(bpm - 2), Equal: () => actions.setBpm(bpm + 2),
    }[event.code];
    if (!command) return;
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) command();
    return;
  }
  if (!ownsSpace(event)) return;
  event.preventDefault();
  event.stopPropagation();
  if (!event.repeat) $('play').click();
}, true);
window.addEventListener('keyup', event => {
  if (!ownsSpace(event)) return;
  event.preventDefault();
  event.stopPropagation();
}, true);
document.addEventListener('keydown', event => {
  if (selectingOption(event) || [...document.querySelectorAll('dialog')].some(dialog => dialog.open) || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input, textarea, select, [contenteditable]')) return;
  if (development && event.code === 'KeyP') {
    const now = performance.now();
    pCount = now - lastP > 1000 ? 1 : pCount + 1;
    lastP = now;
    if (pCount === 5) {
      pCount = 0;
      developerUnlock = !developerUnlock;
      if (developerUnlock) {
        sessionStorage.setItem('fretly-dev-unlock', '1');
        setStatus('开发模式 · 已开放全部关卡（再次连按 5 次 P 退出）');
      } else {
        sessionStorage.removeItem('fretly-dev-unlock');
        setStatus('已退出开发模式 · 恢复正常关卡锁定');
      }
      render();
      study.render();
    }
    return;
  }
  pCount = 0;
  if (studyId && event.code !== 'KeyF') return;
  if (event.code === 'KeyF') $('fullscreen').click();
  else if (event.code === 'KeyV') $('practiceFocus').click();
  else if (event.code === 'KeyD' && !$('demo').hidden) $('demo').click();
  else if (ui.get('panel')?.section && event.code === 'KeyL') (config().loop ? actions.advance : actions.loop)();
  else if (ui.get('panel')?.section && event.code === 'BracketLeft') $('prevSection').click();
  else if (ui.get('panel')?.section && event.code === 'BracketRight') $('nextSection').click();
  else if (event.code === 'KeyR' && !$('restart').hidden) $('restart').click();
  else if (['Minus', 'NumpadSubtract'].includes(event.code)) document.querySelector('.tempo-step[data-step="-2"]').click();
  else if (['Equal', 'NumpadAdd'].includes(event.code)) document.querySelector('.tempo-step[data-step="2"]').click();
  else if (event.code === 'KeyJ') rep(true);
  else if (event.code === 'KeyK') rep(false);
  else if (index === 4 && event.code === 'Enter' && !event.target.closest('button') && ear.answer !== null && active) nextEarQuestion();
  else if (index === 3 && !isFree(songId) && ['ArrowLeft', 'ArrowRight'].includes(event.code)) {
    // 蓝牙翻页踏板通常发送方向键
    event.preventDefault();
    const bar = (liveBar ?? selectedBars()[0]) + (event.code === 'ArrowRight' ? 1 : -1);
    if (bar >= 1 && bar <= level().length / meter()) selectBars(bar);
  }
});
window.addEventListener('pagehide', () => { study.stop(); stop(); store.flush(S); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) store.flush(S);
  else if (refreshTimingDay()) render();
});

let lastStudyMs = studyTime();
const study = mountStudy($('studyMenu'), $('studyCourses'), {
  progress: studyProgress,
  onSelect: openStudy,
  onDemo: (example, rate) => player.playExample(example, tempo.clamp(bpm), rate),
  songsFor: id => songs.filter(song => !song.archived && songScores[song.id]
    && songLessons(song, songScores[song.id].levels[0][1], studyLessons.map(lesson => lesson.id)).includes(id))
    .sort((a, b) => a.tier - b.tier).map(song => song.title),
  onFilmDemo: (example, filmBpm, follow) => player.playExample(example, filmBpm, 1, follow),
  onStopDemo: () => player.stop(),
  onSong: id => {
    if (!canPlaySong(id)) { toast('这首还没解锁，先去曲库看看条件'); return; }
    stop();
    songId = id;
    S.songId = id;
    guided = false;
    go(3);
  },
  allowed: item => developerUnlock || (item.requires.every(id => studyProgress[id]?.passed) && (!item.advanced || !basicLeft(studyProgress))),
  onPractice: slot => { guided = false; go(indexOf(slot)); },
  onStart: () => { if (active) { stop('已暂停'); render(); } },
  onSave: () => {
    const now = studyTime();
    const delta = now - lastStudyMs;
    lastStudyMs = now;
    if (delta > 0) { awardXp(P, 'theory', delta / 60_000, null); refreshLevels(); }
    checkTimeQuests();
    showStudyTime();
    save();
  },
  onPass: id => {
    grant('theory', XP_EVENTS.coursePassed, `通过《${courseTitle(id) ?? '必修课'}》`);
    render();
    save();
  },
});
showStudyTime();

actions.logChordStudy = (lessonId, deltaMs = 0, { passed = false, title = '' } = {}) => {
  const prev = studyProgress[lessonId] ?? { ms: 0, passed: false };
  const newlyPassed = passed && !prev.passed;
  const safeDelta = Math.max(0, Math.min(deltaMs, 60_000));
  studyProgress[lessonId] = {
    ...prev,
    ms: (prev.ms ?? 0) + safeDelta,
    ...(passed ? { passed: true } : {}),
  };
  if (safeDelta > 0) {
    const today = dayKey();
    const entries = daily[today] ??= {};
    entries.chords = (entries.chords ?? 0) + safeDelta;
    awardXp(P, 'theory', safeDelta / 60_000, null);
    if (!checkIns[today] && sumDay(daily[today]) >= dailyGoal()) {
      checkIns[today] = true;
      grant(weakestTrack(), XP_EVENTS.checkIn, '今日打卡');
    }
    refreshLevels();
    checkTimeQuests();
    renderDay();
  }
  if (newlyPassed) {
    grant('theory', XP_EVENTS.coursePassed, `通过和弦课《${title || lessonId}》`);
    render();
  }
  showStudyTime();
  save();
};

store.onStatus(online => {
  $('syncStatus').hidden = online === null;
  $('syncStatus').innerHTML = icon(online ? 'sync' : 'cloudOff', { size: 16 });
  $('syncStatus').title = online ? '进度已同步到电脑上的数据库' : '没有连上后端，进度只存在这个浏览器里。记得定期导出备份。';
  $('syncStatus').classList.toggle('offline', !online);
});
refreshImported().then(() => refreshLevels()).catch(() => {});
store.pull(loadedStamp, S).then(remote => {
  if (!remote) {
    window.fretlyDesktop?.overview().then(({ skillLog }) => {
      otherSkillsMs = skillLog.reduce((sum, entry) => sum + entry.minutes * minute, 0);
      checkMilestone();
    }).catch(console.error);
    return;
  }
  stop();
  store.replaceAndReload(remote);
});

refreshLevels({ silent: true });
render();
setStatus(completed() ? '本项完成 · 继续加练也有经验' : '等待开始');
save();

$('openAlphaTab').onclick = () => openAlphaTab();

// 通用播放器不归入歌曲。只有从曲目进入的本地谱实际播放时才累计。
function localPracticeClock(song) {
  let timer = null;
  const tick = () => {
    if (refreshTimingDay()) lastTick = null;
    trackTime();
  };
  return playing => {
    if (playing && timer === null && index === 3 && songId === song.id) {
      guided = false;
      lastTick = null;
      tick();
      timer = setInterval(tick, 200);
    } else if (!playing && timer !== null) {
      clearInterval(timer);
      timer = null;
      tick();
      lastTick = null;
      commitPendingXp();
      flushSessionXp();
      save();
      drawFreeSong();
      setStatus('本地谱播放已暂停');
    }
  };
}

async function openAlphaTab(song) {
  $('songLibrary').close();
  const dialog = $('alphaTabDialog');
  dialog.textContent = '正在加载六线谱播放器…';
  dialog.showModal();
  try {
    const { mountAlphaPractice } = await import('./alpha-practice.js');
    if (dialog.open) mountAlphaPractice(dialog, song && (song.title + ' · ' + song.artist), song && localPracticeClock(song));
  } catch {
    if (dialog.open) dialog.innerHTML = '<p role="alert">播放器加载失败，请重新打开。</p><form method="dialog"><button class="btn btn-outline-light">返回练习</button></form>';
  }
};
