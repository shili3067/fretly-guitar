import { expandScoreRepeats } from './score-events.js';
import 'bootstrap/dist/css/bootstrap.min.css';
import './style.css';
import { earStages, FRET_ANSWER_MS, fretboardQuestionSvg, fretboardStages, functionalExample, functionalStages, randomEarQuestion, randomFretQuestion, randomFunctionalQuestion } from './ear-curriculum.js';
import { mountStudy } from './study-view.js';
import { studyLessons } from './study-courses.js';
import { createTempo } from './tempo.js';
import { mountScore } from './score-view.js';
import { defaultSong, chordRhythmPatterns, chordPositions, MUTED, songs, TRACK_LABEL, SONG_MASTERY_MINUTES } from './curriculum.js';
import { dayKey, fillProgress, humanDuration, showRecords, sumDay, timeLabel } from './records.js';
import { Player } from './audio.js';
import { songProgress } from './progress/song.js';
import { chordExercise, lessons, pickWarmupLevels, songScores } from './lessons.js';
import { renderExercise, rhythmStrike, tab } from './views.js';
import { createStore, loadLocal } from './state.js';
import { BUDGETS, planDay, SLOTS } from './planner.js';
import { TRACKS } from './progress/tracks.js';
import { allLevels, awardXp, dailyQuests, ladderStep, minuteMultiplier, recordEarTrial, streak, XP_EVENTS } from './progress/engine.js';
import { renderChip, renderLevelDialog, renderSkillStrip, trackPill } from './ui/levels-view.js';
import { icon, SLOT_ICON } from './ui/icons.js';
import { levelUp, toast } from './ui/toast.js';
import { openChanges } from './ui/changes.js';
import { GATE_OF, renderPicker } from './ui/picker.js';
import { Mic } from './mic/mic.js';
import { loadImported } from './import/library.js';
import { songLessons } from './song-path.js';
import { expectedBeats, nearest, scoreCycle } from './progress/timing.js';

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
const fingerstyleId = 'internationale-fingerstyle';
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
$('guitarTone').value = settings.guitarTone;
$('guitarTone').onchange = event => {
  settings.guitarTone = event.target.value;
  player.setGuitarTone(settings.guitarTone);
  store.save(S);
  if (!active) player.playNote(52);
};

$('capo').replaceChildren(new Option('原调', '0'), ...Array.from({ length: 12 }, (_, i) => new Option(`${i + 1} 品`, String(i + 1))));
$('capo').onchange = event => {
  config().capo = Number(event.target.value);
  player.capo = config().capo;
  save();
};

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
const pickOpen = () => developerUnlock || songComplete(fingerstyleId);
const canPlaySong = id => allows(songById(id) ?? {}) && (songById(id)?.id !== fingerstyleId || allows({ course: 'fingerstyle' }));
let songId = S.songId && (songScores[S.songId] || songById(S.songId)) ? S.songId : defaultSong;
if (isFree(songId) || !canPlaySong(songId)) songId = canPlaySong(defaultSong) ? defaultSong : 'red-river';

const tempo = createTempo($('speedWrap'), { onChange: value => set('bpm', value) });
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
  if ($('index').firstElementChild) $('index').innerHTML = trackPill(levels.tracks.find(track => track.id === activityTrack()));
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
const levelAllowed = i => Boolean(lesson().levels[i] && allows(lesson().levels[i][2]));
let chordVariant;
let chordVariantKey;
// 右手两种：扫弦 / 分解。各自记住上次选的节奏型；闷音档只能扫弦，而且必须有节奏型。
const isArp = pattern => pattern?.kind === 'arp';
const mutedStage = () => Boolean(chordPositions[config().level]?.muted);
const handMode = () => mutedStage() ? 'strum' : config().hand ?? (isArp(chordRhythmPatterns[config().chordRhythm]) ? 'arp' : 'strum');
const firstPattern = hand => chordRhythmPatterns.findIndex(item => isArp(item) === (hand === 'arp') && allows(item));
const rhythmIndex = () => {
  const hand = handMode();
  const chosen = config().chordRhythm ?? firstPattern(hand);
  const pattern = chordRhythmPatterns[chosen];
  if (pattern && allows(pattern) && isArp(pattern) === (hand === 'arp')) return chosen;
  if (chosen === -1 && !mutedStage()) return -1;
  return firstPattern(hand);
};
const chordPattern = () => index === 2 ? chordRhythmPatterns[rhythmIndex()] ?? null : null;
const level = () => {
  const { level: selected } = config();
  const chordRhythm = rhythmIndex();
  if (!chordPattern()) return lesson().levels[selected][1];
  const key = `${selected}:${chordRhythm}`;
  if (chordVariantKey !== key) {
    chordVariant = chordExercise(selected, chordRhythm);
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
  const name = lesson().levels[config().level]?.[0];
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
const save = (options) => { if (!store.save(S, options)) $('status').textContent = '浏览器无法保存本次进度。'; };

function clock() {
  const duration = elapsed();
  const budget = target();
  const lap = Math.floor(duration / budget) + 1;
  $('ribbon').classList.toggle('overtime', lap > 1);
  fillProgress('ribbon', 'ribbonFill', duration % budget, budget);
  $('timer').textContent = lap > 1 ? '+' + timeLabel(duration - budget) : timeLabel(budget - duration, Math.ceil);
  $('timerLabel').textContent = lap === 1 ? '本项剩余' : '加练中（不限时）';
}

function choices(id, labels, selected, choose, { collapseLocked = false } = {}) {
  const buttons = labels.map((label, i) => {
    const button = document.createElement('button');
    button.className = 'btn btn-sm btn-outline-light';
    button.textContent = label;
    button.setAttribute('aria-pressed', String(Array.isArray(selected) ? selected.includes(i) : i === selected));
    button.onclick = () => choose(i);
    return button;
  });
  if (collapseLocked) {
    // 只露出第一个锁住的，其余收起来，减少一屏的 🔒
    const locked = buttons.filter(button => button.textContent.startsWith('🔒'));
    if (locked.length > 1) {
      for (const button of locked.slice(1)) button.hidden = true;
      const more = document.createElement('button');
      more.className = 'btn btn-sm btn-link more-locked';
      more.textContent = `+${locked.length - 1} 个待解锁`;
      more.onclick = () => { for (const button of locked) button.hidden = false; more.remove(); };
      buttons.push(more);
    }
  }
  $(id).replaceChildren(...buttons);
}

// ---------- 曲目选段 ----------
function sectionBounds(section = config().section ?? 0) {
  const limit = level().length / meter();
  const max = sectionCount(songId) - 1;
  const current = Math.max(0, Math.min(section, max));
  return { current, start: current * 4 + 1, end: Math.min(limit, (current + 1) * 4), max, unlockedEnd: Math.min(limit, (max + 1) * 4) };
}

function selectedBars() {
  const { bars, bar } = config();
  const { start, unlockedEnd } = sectionBounds();
  const valid = [...new Set(bars ?? [bar])].filter(n => Number.isInteger(n) && n >= 1 && n <= unlockedEnd);
  return valid.length ? valid.sort((a, b) => a - b) : [start];
}

let barsOpen = false;
function selectBars(from, to = from, toggle = false) {
  const section = Math.floor((from - 1) / 4);
  const { current, unlockedEnd } = sectionBounds(section);
  if (!Number.isInteger(from) || from < 1 || from > unlockedEnd || section !== current) {
    $('status').textContent = '请选择曲谱范围内的小节。';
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
  save();
  render();
  if (playing) start();
}

function drawFreeSong() {
  const song = songById(songId) ?? {};
  const minutes = Math.floor((P.songTime[songId] ?? 0) / 60_000);
  const ready = minutes >= SONG_MASTERY_MINUTES;
  const ratio = Math.min(1, minutes / SONG_MASTERY_MINUTES);
  $('visual').innerHTML = `<div class="free-song" data-song="${songId}"><p class="eyebrow">${TRACK_LABEL[song.track] ?? ''} · 难度 ${song.tier ?? '?'}</p>
    <h3>${song.title}</h3><p class="free-artist">${song.artist ?? ''}${song.url ? ` · <a href="${song.url}" target="_blank" rel="noopener">谱 ${icon('link', { size: 13 })}</a>` : ''}${(song.links ?? []).map(([label, href]) => ` · <a href="${href}" target="_blank" rel="noopener">${label}</a>`).join('')}</p>
    ${song.chords ? `<p class="free-chords">${song.chords.split(' ').map(chord => `<span>${chord}</span>`).join('')}</p>` : ''}
    <div class="free-meter" title="练满 ${SONG_MASTERY_MINUTES} 分钟可确认掌握">${mastered[songId] ? icon('trophy', { size: 16 }) : icon('timer', { size: 16 })}
      <div class="xp-bar"><i style="width:${ratio * 100}%"></i></div><span>${mastered[songId] ? '已掌握' : `${minutes}/${SONG_MASTERY_MINUTES}′`}</span></div>
    ${!mastered[songId] && ready ? `<button class="btn btn-warning" data-master-free>${icon('trophy', { size: 15 })} 确认掌握</button>` : ''}</div>`;
}

function drawSong(beat, hint) {
  if (isFree(songId)) { if ($('visual').querySelector('.free-song')?.dataset.song !== songId) drawFreeSong(); return; }
  const current = Math.floor(beat / meter()) + 1;
  const selection = selectedBars();
  const score = level();
  $('scorePositionText').textContent = `第 ${current} / ${score.length / meter()} 小节`;
  fillProgress('scoreProgress', 'scoreProgressFill', beat, score.length);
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
    $('visual').innerHTML = renderExercise(index, level().events, beat, hint);
  }
  const beats = beat < 0 ? 4 : meter();
  const count = (index === 1 || (index === 2 && chordPositions[config().level]?.muted)) && beat >= 0 && !rhythmStrike(level().events, beat)
    ? -1 : ((Math.floor(beat) % beats) + beats) % beats;
  $('beat').innerHTML = Array.from({ length: beats }, (_, i) => `<span class="${count === i ? 'lit' : ''}">${i + 1}</span>`).join('');
}

function playbackButton() {
  $('play').innerHTML = (active ? '暂停' : index === 4 ? (earMode() === 'fb' ? '开始认音' : '开始听音') : '开始跟练') + ' <kbd>Space</kbd>';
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
  if (message) $('status').textContent = message;
  save();
}

function set(field, value) {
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
  $('streakText').innerHTML = `${icon('flame', { size: 15 })}${days}`;
  $('streakText').title = `连续 ${days} 天 · 本周休息券 ${restLeft}（漏练一天不断）`;
  $('streakText').classList.toggle('lit', Boolean(checkIns[today]));
  $('dayTitle').textContent = checkIns[today] ? '已打卡' : '今日训练';
  fillProgress('dayRibbon', 'dayFill', done, goal);
  $('dayNote').textContent = `${Math.floor(done / 60_000)}/${S.dailyMinutes}′`;
  $('dayNote').title = `累计 ${humanDuration(total())}`;
  const plan = todayPlan();
  const rows = SLOTS.map((slot, i) => {
    if (RETIRED.has(slot)) return '';
    const item = plan.find(entry => entry.slot === slot);
    const spent = Math.floor((times[slot] ?? 0) / 60_000);
    const finished = item && spent >= item.minutes;
    const open = canOpen(i);
    const meta = !open ? icon('lock', { size: 14 }) : finished ? icon('check', { size: 15 }) : item ? `${Math.min(spent, item.minutes)}/${item.minutes}′` : '—';
    const tip = !open ? requirements(slotRules[slot]) : item ? item.reason + (item.focus ? ' · 今天重点补强' : '') : '今天不排，可自由加练';
    const ratio = item ? Math.min(1, (times[slot] ?? 0) / (item.minutes * 60_000)) : 0;
    return `<button class="slot-row ${finished ? 'slot-done' : ''} ${item?.focus ? 'slot-focus' : ''}" data-lesson="${i}" title="${tip}" ${!studyId && i === index ? 'aria-current="step"' : ''} ${!open ? 'disabled' : ''}>
      <span class="slot-icon">${icon(SLOT_ICON[slot], { size: 18 })}</span><span class="slot-name">${lessons[i].title}${item?.focus ? icon('target', { size: 13, cls: 'focus-mark' }) : ''}</span>
      <span class="slot-meta">${meta}</span><i class="slot-bar" style="width:${ratio * 100}%"></i></button>`;
  });
  $('lessons').innerHTML = rows.join('');
  const remaining = plan.find(item => (times[item.slot] ?? 0) < item.minutes * 60_000);
  $('startToday').innerHTML = `${icon('play', { size: 14 })} ${guided ? '训练中' : remaining ? (done ? '继续' : '开始今日训练') : '完成 · 自由加练'}`;
  $('startToday').disabled = !remaining;
  renderQuests();
}

function renderQuests() {
  const quests = todayQuests();
  const state = questState();
  $('quests').innerHTML = quests.map(quest => `<div class="quest ${state.done[quest.id] ? 'done' : ''}" title="+${XP_EVENTS.quest} XP">
    ${icon(state.done[quest.id] ? 'check' : 'star', { size: 14 })}<span>${quest.text}</span></div>`).join('');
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
  $('index').innerHTML = trackPill(levels.tracks.find(track => track.id === activityTrack()));
  $('title').textContent = lesson().title;
  const listening = index === 4;
  const free = index === 3 && isFree(songId);
  for (const id of ['hintWrap', 'beat', 'restart', 'demo']) $(id).hidden = listening || (free && id !== 'beat');
  $('micToggle').hidden = listening;
  renderMeter();
  $('earStagesWrap').hidden = !listening;
  $('ladder').hidden = listening;
  if (listening) renderEarStages();
  $('warmupModeWrap').hidden = index !== 0;
  if (index === 0) {
    choices('warmupModes', ['手指', pickOpen() ? '拨片' : '🔒 拨片'], Number(usingPick()), i => {
      if (i && !pickOpen()) { $('status').textContent = '完成《国际歌》指弹版后解锁拨片。'; return; }
      if (Boolean(i) === usingPick()) return;
      const playing = active;
      if (playing) stop();
      (settings.fretboard ??= { level: 0, hint: 0 }).warmupMode = i ? 'pick' : 'fingers';
      render();
      save();
      if (playing) start();
    });
  }
  $('levelWrap').hidden = lesson().levels.length === 1;
  $('levelLabel').textContent = index === 2 ? '阶段' : '练习';
  // 和弦节奏的阶段按「只练节奏 → 单和弦 → 换和弦」分组，其他练习按难度分入门 / 进阶 / 高手
  const stageGroup = info => info?.muted ? '① 节奏' : info?.chords?.every(chord => chord === info.chords[0]) ? '② 单和弦' : '③ 换和弦';
  renderPicker($('levels'), lesson().levels.map(([name, , info], i) => {
    const key = `${usingPick() ? 'pick' : slot}:${name}`;
    const open = levelAllowed(i);
    return { key: i, name, open, info, selected: i === selected, record: P.clean[key]?.bpm, gate: GATE_OF[key],
      note: info ? [info.tip, open ? '' : requirements(info)].filter(Boolean).join(' · ') : name,
      group: index === 2 ? stageGroup(info) : undefined };
  }), { onPick: i => set('level', i), onLocked: note => { $('status').textContent = note; }, sort: index !== 2 });
  $('chordRhythmWrap').hidden = $('chordTools').hidden = index !== 2;
  if (index === 2) {
    $('chordBacking').setAttribute('aria-pressed', String(config().backing !== false));
    $('singMode').setAttribute('aria-pressed', String(Boolean(config().sing)));
    $('chordProgression').textContent = level().progression;
    const muted = mutedStage();
    const hand = handMode();
    choices('chordHands', ['扫弦', '分解'], hand === 'arp' ? 1 : 0, i => {
      if (i === 1 && muted) { $('status').textContent = '闷音档只练扫弦。选「单和弦」或换和弦档就能练分解。'; return; }
      const next = i ? 'arp' : 'strum';
      if (next === hand) return;
      config().chordRhythm = firstPattern(next);
      set('hand', next);
    });
    // 只列当前右手方式的节奏型（按难度排、分档），key 是 chordRhythmPatterns 的下标
    const current = rhythmIndex();
    // 口令节奏默认收起，选中其中一个或点开后才全部显示
    const phrasesOpen = $('chordRhythms').dataset.phrases === '1' || Boolean(chordRhythmPatterns[current]?.syllables);
    renderPicker($('chordRhythms'), chordRhythmPatterns.flatMap((item, i) => {
      if (isArp(item) !== (hand === 'arp')) return [];
      if (item.syllables && !phrasesOpen) return [];
      const key = `${isArp(item) ? 'chords' : 'rhythm'}:${item.name}`;
      const open = allows(item);
      return [{ key: i, name: item.name.replace(/^分解 · /, ''), open, info: item, selected: i === current, record: P.clean[key]?.bpm, gate: GATE_OF[key],
        note: [item.tip, open ? '' : requirements(item)].filter(Boolean).join(' · '), group: item.syllables ? '口令' : undefined }];
    }), { onPick: i => set('chordRhythm', i), onLocked: note => { $('status').textContent = note; } });
    if (hand === 'strum' && !phrasesOpen) {
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'pick-more';
      more.textContent = '口令节奏（倒车请注意…）▸';
      more.onclick = () => { $('chordRhythms').dataset.phrases = '1'; render(); };
      $('chordRhythms').append(more);
    }
    $('noRhythm').hidden = muted;
    $('noRhythm').setAttribute('aria-pressed', String(current === -1));
    $('noRhythm').onclick = () => set('chordRhythm', current === -1 ? firstPattern(hand) : -1);
    // 闷音档：没有和弦，也就没有根音伴奏
    $('chordBacking').hidden = muted;
    $('chordHands').children[1].setAttribute('aria-disabled', String(muted));
  }
  const capoVisible = index === 3 && !free;
  $('capoWrap').hidden = !capoVisible;
  player.capo = capoVisible ? config().capo ?? 0 : 0;
  if (capoVisible) $('capo').value = String(player.capo);
  $('hints').replaceChildren(...lesson().hints.map((label, i) => new Option(label, String(i), false, i === hint)));
  $('hints').onchange = () => set('hint', Number($('hints').value));
  if (!lesson().hints?.length) $('hintWrap').hidden = true;
  $('barsWrap').hidden = $('songMode').hidden = $('scorePosition').hidden = index !== 3 || free;
  $('visual').parentElement.classList.toggle('has-score', index === 3 && !free && Boolean(level().svgBars) && hint === 0);
  if (index === 3 && !free) {
    const selection = selectedBars();
    const { current, start, end, max } = sectionBounds();
    const completedSections = sectionMastery[songId] ?? 0;
    const count = sectionCount(songId);
    const totalBars = level().length / meter();
    const goSection = i => selectBars(i * 4 + 1, Math.min((i + 1) * 4, totalBars));
    $('sections').replaceChildren(...Array.from({ length: count }, (_, i) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `section-pill${i < completedSections ? ' done' : ''}${i === current ? ' current' : ''}`;
      pill.disabled = i > max;
      pill.title = `第 ${i + 1} 段 · ${i * 4 + 1}–${Math.min((i + 1) * 4, totalBars)} 小节`;
      pill.setAttribute('aria-label', pill.title);
      if (i === current) pill.setAttribute('aria-current', 'true');
      pill.onclick = () => goSection(i);
      return pill;
    }));
    $('prevSection').disabled = current === 0;
    $('prevSection').onclick = () => goSection(current - 1);
    $('nextSection').disabled = current + 1 >= count || current + 1 > max;
    $('nextSection').onclick = () => goSection(current + 1);
    choices('bars', Array.from({ length: end - start + 1 }, (_, i) => String(start + i)),
      selection.map(n => n - start), i => selectBars(start + i, start + i, true));
    $('bars').hidden = !barsOpen;
    $('barsMore').setAttribute('aria-expanded', String(barsOpen));
    $('barsMore').onclick = () => { barsOpen = !barsOpen; render(); };
    $('masterSection').disabled = current !== completedSections;
    $('masterSection').textContent = current < completedSections ? '✓ 已掌握' : current > completedSections ? '待解锁' : '掌握本段';
    $('sectionNow').textContent = `第 ${current + 1} / ${count} 段`;
    $('sectionNote').textContent = selection.length === end - start + 1 ? `${start}–${end} 小节` : `已选 ${selection.length} 小节`;
  }
  const hasMelody = index === 3 && Boolean(level().chords || level().melody);
  $('melodyToggle').hidden = !hasMelody;
  $('songAccompaniment').hidden = !level().chords;
  $('melodyToggle').setAttribute('aria-pressed', String(level().melody ? config().melody !== false : config().demo));
  $('songAccompaniment').value = config().accompaniment ?? 'off';
  if (hasMelody && !level().melody) $('demo').hidden = true;
  const hasDemo = level().events.some(event => event.notes?.length);
  $('demo').setAttribute('aria-pressed', String(hasDemo && demo));
  $('demo').disabled = !hasDemo;
  $('loop').setAttribute('aria-pressed', String(loop));
  $('advance').setAttribute('aria-pressed', String(!loop));
  renderCompletion();
  renderLadder();
  clock();
  playbackButton();
  lastFrame = '';
  if (listening) renderEar();
  else draw(index === 3 ? (selectedBars()[0] - 1) * meter() : 0);
}

function collapseLockedButtons(container) {
  const locked = [...container.children].filter(button => button.getAttribute('aria-disabled') === 'true');
  if (locked.length < 2) return;
  for (const button of locked.slice(1)) button.hidden = true;
  const more = document.createElement('button');
  more.className = 'btn btn-sm btn-link more-locked';
  more.textContent = `+${locked.length - 1} 个待解锁`;
  more.onclick = () => { for (const button of locked) button.hidden = false; more.remove(); };
  container.append(more);
}

function nextPlanned() {
  return todayPlan().find(item => item.slot !== slotOf(index) && (times[item.slot] ?? 0) < item.minutes * 60_000);
}

function renderCompletion() {
  const next = nextPlanned();
  $('next').hidden = !next;
  $('next').disabled = !completed() && !developerUnlock;
  if (next) $('next').textContent = `下一项：${SLOT_TITLE[next.slot]}`;
}

function finishSlot() {
  S.history.push({ slot: slotOf(index), day: dayKey(), duration: target() });
  if (S.history.length > 200) S.history.splice(0, S.history.length - 200);
  const next = nextPlanned();
  if (guided && next) {
    let left = 5;
    $('status').textContent = `${left} 秒后 → ${SLOT_TITLE[next.slot]}（点任意处留下）`;
    toast(`${icon('check', { size: 16 })} 完成 · 下一项 ${SLOT_TITLE[next.slot]}`, { tone: 'done' });
    clearInterval(advanceTimer);
    const cancel = () => { clearInterval(advanceTimer); advanceTimer = null; $('status').textContent = '已取消自动切换，继续加练'; document.removeEventListener('pointerdown', cancel, true); };
    document.addEventListener('pointerdown', cancel, true);
    advanceTimer = setInterval(() => {
      left--;
      if (left > 0) { $('status').textContent = `${left} 秒后 → ${SLOT_TITLE[next.slot]}（点任意处留下）`; return; }
      clearInterval(advanceTimer);
      advanceTimer = null;
      document.removeEventListener('pointerdown', cancel, true);
      go(indexOf(next.slot), { keepGuided: true });
      start();
    }, 1000);
  } else {
    $('status').textContent = next ? '本项完成 · 可以去下一项，或继续加练' : '今日课表全部完成，想练什么就练什么';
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
  if (lastTick === null) $('status').textContent = wasComplete ? '加练中' : '跟练中';
  else {
    const delta = Math.min(now - lastTick, 250);
    const slot = slotOf(index);
    times[slot] = elapsed() + delta;
    const entries = daily[dayKey()] ??= {};
    entries[slot] = (entries[slot] ?? 0) + delta;
    if (index === 3) P.songTime[songId] = (P.songTime[songId] ?? 0) + delta;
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
  const best = Math.max(0, ...keys.map(key => P.clean[key]?.bpm ?? 0));
  $('ladderDots').replaceChildren(...[0, 1, 2].map(i => Object.assign(document.createElement('i'), { className: i < streakCount ? 'on' : '' })));
  $('ladderTitle').innerHTML = `${icon('trophy', { size: 16 })}<b>${best || '—'}</b><small>BPM</small>`;
  $('ladderTitle').title = best ? `干净纪录 ${best} BPM` : '还没有干净纪录';
  $('ladderTitle').classList.toggle('has-record', Boolean(best));
  $('ladderNote').title = `每弹完一遍点一下。连续 3 遍干净记录速度并建议 +4；连续 2 遍失误建议 −8。（当前 ${streakCount}/3 @${bpm}）`;
  $('ladderSuggest').hidden = !ladderSuggestion || ladderSuggestion === bpm;
  if (ladderSuggestion) $('ladderSuggest').innerHTML = `${icon(ladderSuggestion > bpm ? 'up' : 'down', { size: 14 })} ${ladderSuggestion}`;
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
    grant(track, XP_EVENTS.cleanSet + (result.record ? XP_EVENTS.cleanRecord : 0), result.record ? `新纪录：${lesson().levels[config().level]?.[0] ?? lesson().title} @${bpm}` : `连续 3 遍干净 @${bpm}`);
    completeQuest('clean');
    if (result.record) completeQuest('speedup');
  }
  ladderSuggestion = result.suggest;
  if (result.suggest && !clean) $('status').textContent = '连续两遍有失误：降一点速度，或把选段缩短。';
  else if (auto) $('status').textContent = clean ? '这一遍干净 ✓' : '这一遍有偏差';
  renderLadder();
  $('cleanRep').classList.add('pulse');
  setTimeout(() => $('cleanRep').classList.remove('pulse'), 300);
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
  const meter = $('timingMeter');
  meter.hidden = !mic.active || index === 4;
  if (meter.hidden) return;
  const dots = listen.recent.map((ms, i) => {
    const x = 50 + Math.max(-1, Math.min(1, ms / 120)) * 50;
    const tone = Math.abs(ms) <= 30 ? 'good' : Math.abs(ms) <= 60 ? 'ok' : 'bad';
    return `<i class="tm-dot ${tone}" style="left:${x}%;opacity:${0.25 + 0.75 * (i + 1) / listen.recent.length}"></i>`;
  }).join('');
  const recent = listen.recent.slice(-8);
  const mean = recent.length ? recent.reduce((a, b) => a + Math.abs(b), 0) / recent.length : null;
  const bias = recent.length ? recent.reduce((a, b) => a + b, 0) / recent.length : 0;
  const last = listen.last;
  meter.innerHTML = `<span class="tm-label">抢</span><div class="tm-track"><i class="tm-zone"></i><i class="tm-center"></i>${dots}</div><span class="tm-label">拖</span>
    <span class="tm-stat ${mean === null ? '' : mean <= 30 ? 'good' : mean <= 60 ? 'ok' : 'bad'}">${mean === null ? '— ms' : `±${Math.round(mean)} ms`}</span>
    ${mean !== null && Math.abs(bias) >= 15 ? `<span class="tm-bias">${bias < 0 ? icon('up', { size: 13 }) + '偏快' : icon('down', { size: 13 }) + '偏慢'}</span>` : ''}
    ${last ? `<span class="tm-cycle ${last.clean ? 'good' : 'bad'}">${icon(last.clean ? 'check' : 'x', { size: 14 })}${last.inTolerance}/${last.expected}</span>` : ''}
    <button class="btn btn-sm btn-outline-light" data-calibrate title="弹 8 下对齐节拍器，测出设备延迟">${icon('timer', { size: 13 })} 校准</button>`;
}

$('timingMeter').addEventListener('click', event => { if (event.target.closest('[data-calibrate]')) calibrate(); });

async function calibrate() {
  stop();
  render();
  listen.calibrating = [];
  $('status').textContent = '校准：四拍预备后，跟着节拍器每拍弹一下空弦，共 8 下';
  try {
    await player.start({ bpm: 80, length: 8, events: [], loop: () => false, demo: () => false, meter: 4,
      onFrame: () => {},
      onEnd: () => {
        const diffs = listen.calibrating.filter(beat => beat > -0.4 && beat < 8.4).map(beat => (beat - Math.round(beat)) * 750);
        listen.calibrating = null;
        player.stop();
        diffs.sort((a, b) => a - b);
        if (diffs.length < 5) { $('status').textContent = `只听到 ${diffs.length} 下，再试一次（靠近麦克风弹响一点）`; return; }
        const median = diffs[Math.floor(diffs.length / 2)];
        P.mic.latencyMs = Math.round(median);
        $('status').textContent = `校准完成：设备延迟 ${P.mic.latencyMs} ms`;
        save();
      } });
  } catch { listen.calibrating = null; $('status').textContent = '声音未启动，请重试。'; }
}

async function toggleMic() {
  if (mic.active) {
    mic.stop();
    $('micToggle').setAttribute('aria-pressed', 'false');
    renderMeter();
    return;
  }
  try {
    player.audio ??= new AudioContext();
    await player.audio.resume();
    await mic.start(player.audio);
    $('micToggle').setAttribute('aria-pressed', 'true');
    $('status').textContent = P.mic.latencyMs ? '正在听：每遍自动判定干净与否' : '正在听。第一次用建议先点「校准」';
    renderMeter();
  } catch (error) {
    $('status').textContent = error?.name === 'NotAllowedError' ? '没有麦克风权限' : `麦克风打不开：${error.message ?? error}`;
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
  choices('earModes', ['绝对音感', '首调', '指板认音'], modes.indexOf(earMode()), i => {
    if (modes[i] === earMode()) return;
    const playing = active;
    if (playing) stop();
    (settings.ear ??= { level: 0, hint: 0 }).mode = modes[i];
    ear.question = null;
    ear.correct = ear.attempted = 0;
    save();
    render();
  });
  const list = stageList();
  choices('earStages', list.map((item, i) => `${P.ear[item.id]?.passedAt ? '✓ ' : earOpen(i) ? '' : '🔒 '}${item.name}`),
    list.indexOf(stage), i => {
      if (!earOpen(i)) { $('status').textContent = '上一阶段最近 40 题正确率 ≥ 90% 后开放。'; return; }
      (settings.ear ??= { level: 0, hint: 0 })[earMode()] = list[i].id;
      ear.question = null;
      ear.correct = ear.attempted = 0;
      save();
      render();
    }, { collapseLocked: true });
  $('earStageNote').textContent = stat?.passedAt ? '已达标 ✓' : `${accuracy}% · ${recent.length}/40 题`;
  $('earStageNote').title = '最近 40 题正确率 ≥ 90% 进入下一阶段';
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
  $('visual').innerHTML = `<div class="ear-quiz"><h3>${fn ? '这是第几级？' : fb ? `${question ? `${question.string} 弦 ${question.fret} 品` : '这是什么音？'}` : '这是什么音？'}</h3>
    ${fb && question ? fretboardQuestionSvg(question, stage.maxFret) : ''}
    ${stage.octaves.length > 1 || stage.timbres.length > 1 ? `<p>${stage.octaves.length > 1 ? '跨八度' : ''}${stage.timbres.length > 1 ? ' · 多音色' : ''}</p>` : ''}
    <div class="ear-answers" style="--ear-options:${Math.min(stage.notes.length, 7)}">${stage.notes.map(note =>
      `<button class="btn btn-outline-light ${answered && note.pc === question.pc ? 'ear-correct' : answered && note.pc === ear.answer ? 'ear-wrong' : ''}"
        data-ear-answer="${note.pc}" ${!active || answered || !question ? 'disabled' : ''}>${note.name}<small>${note.solfege}</small></button>`).join('')}</div>
    <p role="status">${feedback}</p><div class="choices ear-actions">
      <button class="btn btn-outline-light" data-ear-action="replay" ${!active || !question || (fb && !answered) ? 'disabled' : ''}>${fb ? '听这个音' : '重听'}</button>
      ${fn ? `<button class="btn btn-outline-light" data-ear-action="note" ${!active || !question ? 'disabled' : ''}>只听这个音</button>` : ''}
      <button class="btn btn-warning" data-ear-action="next" ${!active || !answered ? 'disabled' : ''}>下一题 <kbd>Enter</kbd></button>
    </div><small>本次 ${ear.correct} / ${ear.attempted}</small></div>`;
}

function playEarNote({ cadence = true } = {}) {
  const sound = ear.question.cadence
    ? player.playExample(functionalExample(ear.question, { cadence }), 100)
    : player.playNote(ear.question.midi, ear.question.timbre);
  sound.catch(() => {
    if (active && index === 4) $('status').textContent = '声音未启动，请点重听。';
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
  const free = event.target.closest('[data-master-free]');
  if (free) { masterSong(songId); drawFreeSong(); return; }
  if (!active || index !== 4 || !ear.question) return;
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.dataset.earAction === 'replay') playEarNote();
  else if (button.dataset.earAction === 'note') playEarNote({ cadence: false });
  else if (button.dataset.earAction === 'next' && ear.answer !== null) nextEarQuestion();
  else if (button.dataset.earAnswer !== undefined && ear.answer === null) answerEar(Number(button.dataset.earAnswer));
});

// ---------- 播放 ----------
async function start() {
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
  const sequence = expandScoreRepeats(playbackBars, score.repeats);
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
  const accompaniment = score.chords ? sequence.flatMap((bar, i) => {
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
  $('status').textContent = '四拍预备';
  try {
    await player.start({
      bpm, length, events: [...(score.chords ? events.map(event => ({ ...event, layer: 'melody' })) : events), ...accompaniment, ...melodyEvents], melody: () => score.chords ? config().demo : config().melody !== false, accompaniment: () => config().accompaniment, backing: config().backing !== false ? score.backing : [], meter: beats, loop: () => !song || loop, demo: () => config().demo,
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
  const fromStudy = Boolean(studyId);
  if (fromStudy) { study.open(null); studyId = null; S.studyId = null; }
  stop();
  if (index !== i) for (const id of ['levels', 'chordRhythms']) { delete $(id).dataset.expanded; delete $(id).dataset.phrases; }
  index = i;
  S.slot = slotOf(i);
  ladderSuggestion = null;
  $('status').textContent = completed() ? '本项完成 · 继续加练也有经验' : '等待开始';
  render();
  save();
  if (fromStudy || matchMedia('(max-width:760px)').matches) focusWorkspace();
}

function openStudy(id) {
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
$('pickLesson').onclick = () => openStudy('pick-basics');
$('lessons').onclick = event => {
  const button = event.target.closest('[data-lesson]');
  if (button && !button.disabled) { guided = false; go(Number(button.dataset.lesson)); }
};
$('startToday').onclick = () => {
  const next = todayPlan().find(item => (times[item.slot] ?? 0) < item.minutes * 60_000);
  if (!next) return;
  guided = true;
  go(indexOf(next.slot), { keepGuided: true });
  focusWorkspace();
  start();
};
$('budget').innerHTML = BUDGETS.map(value => `<option value="${value}" ${value === S.dailyMinutes ? 'selected' : ''}>${value} 分钟</option>`).join('');
$('budget').onchange = event => { S.dailyMinutes = Number(event.target.value); save(); render(); };
$('play').onclick = () => {
  if (!active) return start();
  stop('已暂停');
  render();
};
$('restart').onclick = start;
$('next').onclick = () => {
  const next = nextPlanned();
  if (next && (completed() || developerUnlock)) go(indexOf(next.slot), { keepGuided: guided });
};
$('cleanRep').onclick = () => rep(true);
$('micToggle').onclick = toggleMic;
$('micToggle').innerHTML = `${icon('sing', { size: 15 })} 听我弹`;
$('missRep').onclick = () => rep(false);
$('ladderSuggest').onclick = () => { if (ladderSuggestion) { set('bpm', ladderSuggestion); ladderSuggestion = null; renderLadder(); } };
$('masterSection').onclick = () => {
  if (index !== 3 || isFree(songId)) return;
  const { current } = sectionBounds();
  if (current !== (sectionMastery[songId] ?? 0)) return;
  stop();
  sectionMastery[songId] = current + 1;
  const track = songById(songId)?.track === 'strum' ? 'strum' : 'finger';
  grant(track, XP_EVENTS.sectionMastered, `《${lesson().title}》第 ${current + 1} 段`);
  if (songComplete(songId)) {
    masterSong(songId);
    $('status').textContent = songId === fingerstyleId ? '全曲已掌握 · 指板热身的拨片模式已解锁' : '全曲已掌握';
    render();
    save();
  } else {
    const begin = (current + 1) * 4 + 1;
    selectBars(begin, Math.min(begin + 3, level().length / meter()));
    $('status').textContent = '已记录本段进度。下一段可以接起来练。';
  }
};
$('melodyToggle').onclick = () => {
  const field = level().melody ? 'melody' : 'demo';
  config()[field] = config()[field] === false;
  $('melodyToggle').setAttribute('aria-pressed', String(config()[field]));
  save();
};
$('songAccompaniment').onchange = event => {
  config().accompaniment = event.target.value;
  save();
};
$('demo').onclick = () => set('demo', !config().demo);
$('loop').onclick = () => set('loop', true);
$('advance').onclick = () => set('loop', false);
$('chordBacking').onclick = () => set('backing', config().backing === false);
$('singMode').onclick = () => set('sing', !config().sing);
$('openChanges').onclick = () => {
  if (active) { stop('已暂停'); render(); }
  const available = [...new Set(chordPositions.flatMap((position, i) =>
    allows(position) ? position.chords : []))].filter(name => !name.includes('(') && name !== MUTED);
  const current = [...new Set(chordPositions[config().level]?.chords.filter(name => !name.includes('(') && name !== MUTED) ?? [])];
  openChanges($('changesDialog'), {
    available: [...new Set([...available, 'C', 'G', 'D', 'Am', 'Em', 'A'])],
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

function songRow(song) {
  const row = document.createElement('article');
  row.className = 'song-row';
  row.dataset.track = song.track;
  const text = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = `${song.title}`;
  const tier = document.createElement('span');
  tier.className = 'tier';
  tier.textContent = `★ ${song.tier}`;
  tier.setAttribute('aria-label', `难度 ${song.tier} 星，满分 10 星`);
  title.append(' ', tier);
  if (song.imported) title.insertAdjacentHTML('beforeend', '<span class="imported-badge">导入</span>');
  const detail = document.createElement('small');
  detail.className = 'catalog-track';
  detail.textContent = song.artist;
  row.title = song.skill ?? '';
  if (mastered[song.id]) title.insertAdjacentHTML('afterbegin', `<span class="mastered">${icon('trophy', { size: 14 })}</span>`);
  const progress = songProgress(song, songScores[song.id]?.levels[0][1], S);
  const status = document.createElement('div');
  status.className = 'song-progress';
  const bar = document.createElement('progress');
  bar.max = 100;
  bar.value = progress.percent;
  bar.setAttribute('aria-label', `${song.title}掌握进度`);
  const caption = document.createElement('small');
  caption.textContent = `${progress.label} · ${progress.percent}% · 已练 ${progress.minutes} 分钟`;
  status.append(bar, caption);
  const facts = document.createElement('div');
  facts.className = 'song-facts';
  for (const fact of [TRACK_LABEL[song.track], song.key && `${song.key} 调`, song.bpm && `♩ ${song.bpm}`, song.capo && `变调夹 ${song.capo} 品`, song.tuning].filter(Boolean)) {
    facts.append(Object.assign(document.createElement('span'), { textContent: fact }));
  }
  text.append(title, detail, facts, status);
  const level = songScores[song.id]?.levels[0][1];
  if (level) {
    const path = songLessons(song, level, studyLessons.map(lesson => lesson.id));
    const done = path.filter(id => studyProgress[id]?.passed).length;
    const box = document.createElement('details');
    box.className = 'song-path';
    box.innerHTML = `<summary>${done === path.length ? '✓ 需要的课都学完了' : `要学的课 ${done}/${path.length}`}</summary>`;
    const list = document.createElement('div');
    list.className = 'song-path-list';
    list.append(...path.map(id => {
      const link = Object.assign(document.createElement('button'), { type: 'button', textContent: `${studyProgress[id]?.passed ? '✓ ' : ''}${courseTitle(id)}` });
      if (studyProgress[id]?.passed) link.classList.add('done');
      link.onclick = () => { $('songLibrary').close(); openStudy(id); };
      return link;
    }));
    box.append(list);
    text.append(box);
  }
  row.append(text);
  const play = document.createElement('button');
  const open = canPlaySong(song.id);
  play.className = 'btn btn-sm btn-warning';
  play.innerHTML = !open ? `${icon('lock', { size: 14 })} 未解锁` : `${icon('play', { size: 13 })} 练习`;
  play.disabled = !open;
  if (!open) {
    const lock = document.createElement('small');
    lock.textContent = requirements(songById(song.id)?.id === fingerstyleId ? { course: 'fingerstyle' } : song);
    text.append(lock);
  }
  play.onclick = () => {
    $('songLibrary').close();
    stop();
    songId = song.id;
    S.songId = song.id;
    guided = false;
    go(3);
    $('play').focus({ preventScroll: true });
  };
  row.append(play);
  return row;
}

let libraryTier = 0;
let libraryTrack = '';
function catalogFilter(label, options, selected, choose) {
  const row = document.createElement('div');
  row.className = 'catalog-filter';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', label);
  const name = document.createElement('span');
  name.textContent = label;
  row.append(name);
  for (const [value, title] of options) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = title;
    button.setAttribute('aria-pressed', String(value === selected));
    button.onclick = () => {
      choose(value);
      const updated = [...$('songList').querySelectorAll('.catalog-filter')].find(group => group.getAttribute('aria-label') === label);
      [...updated.querySelectorAll('button')].find(control => control.textContent === title)?.focus();
    };
    row.append(button);
  }
  return row;
}
const LIBRARY_BANDS = [['入门', 1, 3], ['进阶', 4, 6], ['高手', 7, 10]];
let librarySearch = '';
function renderSongs() {
  const available = songs.filter(song => songScores[song.id]?.levels[0][1].events.some(event => event.notes?.length));
  $('catalogSummary').textContent = `${available.length} 首可跟练 · ${available.filter(song => mastered[song.id]).length} 首已掌握`;
  const filters = document.createElement('div');
  filters.className = 'catalog-filters';
  const search = Object.assign(document.createElement('input'), { type: 'search', className: 'catalog-search', placeholder: '搜索歌名或歌手', value: librarySearch });
  search.setAttribute('aria-label', '搜索曲目');
  search.oninput = () => {
    const caret = search.selectionStart;
    librarySearch = search.value;
    renderSongs();
    const next = $('songList').querySelector('.catalog-search');
    next.focus();
    next.setSelectionRange(caret, caret);
  };
  filters.append(search,
    catalogFilter('类型', [['', '全部'], ...Object.entries(TRACK_LABEL)], libraryTrack, value => {
      libraryTrack = value;
      renderSongs();
    }),
    catalogFilter('难度', [[0, '全部'], ...LIBRARY_BANDS.map(([name], i) => [i + 1, name])], libraryTier, value => {
      libraryTier = value;
      renderSongs();
    }),
  );
  const query = librarySearch.trim().toLowerCase();
  const groups = LIBRARY_BANDS.flatMap(([name, low, high], band) => {
    if (libraryTier && libraryTier !== band + 1) return [];
    const pool = available.filter(song => song.tier >= low && song.tier <= high && (!libraryTrack || song.track === libraryTrack)
      && (!query || `${song.title} ${song.artist}`.toLowerCase().includes(query))).sort((a, b) => a.tier - b.tier);
    if (!pool.length) return [];
    const section = document.createElement('section');
    section.className = 'library-difficulty';
    const heading = document.createElement('h3');
    heading.innerHTML = `${name}<small>难度 ${low}–${high} · ${pool.length} 首</small>`;
    const grid = document.createElement('div');
    grid.className = 'catalog-grid';
    grid.append(...pool.map(songRow));
    section.append(heading, grid);
    return [section];
  });
  $('songList').replaceChildren(filters, ...groups);
  if (!groups.length) $('songList').append(Object.assign(document.createElement('p'), { className: 'catalog-empty', textContent: '没有符合条件的曲目。' }));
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
$('singMode').innerHTML = `${icon('sing', { size: 14 })} 弹唱`;
$('singMode').title = '边弹边唱，时长计入弹唱';
$('openChanges').innerHTML = `${icon('timer', { size: 14 })} 一分钟换和弦`;
$('cleanRep').insertAdjacentHTML('afterbegin', icon('check', { size: 16 }));
$('missRep').insertAdjacentHTML('afterbegin', icon('x', { size: 16 }));
$('ladderNote').innerHTML = icon('help', { size: 16 });
$('openSongs').onclick = () => { pauseForDialog(); renderSongs(); $('songLibrary').showModal(); refreshImported().then(() => { if ($('songLibrary').open) renderSongs(); }).catch(() => {}); };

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
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { $('status').textContent = '此窗口不支持全屏。'; }
};
document.addEventListener('keydown', event => {
  if ([...document.querySelectorAll('dialog')].some(dialog => dialog.open) || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input, textarea, select, [contenteditable]')) return;
  if (development && event.code === 'KeyP') {
    const now = performance.now();
    pCount = now - lastP > 1000 ? 1 : pCount + 1;
    lastP = now;
    if (pCount === 5) {
      developerUnlock = true;
      sessionStorage.setItem('fretly-dev-unlock', '1');
      render();
      study.render();
      $('status').textContent = '开发模式 · 已开放全部关卡';
    }
    return;
  }
  pCount = 0;
  if (studyId && event.code !== 'KeyF') return;
  if (event.code === 'Space' && !event.target.closest('button, a, summary')) {
    event.preventDefault();
    $('play').click();
  } else if (event.code === 'KeyF') $('fullscreen').click();
  else if (event.code === 'KeyR') $('restart').click();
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
  if (document.hidden) {
    study.suspend();
    if (studyId) player.stop();
    store.flush(S);
  }
  if (document.hidden && active) {
    stop('已暂停');
    render();
  } else if (!document.hidden) {
    if (refreshTimingDay()) render();
    if (studyId) study.resume();
  }
});

let lastStudyMs = studyTime();
const study = mountStudy($('studyMenu'), $('studyCourses'), {
  progress: studyProgress,
  onSelect: openStudy,
  onDemo: (example, rate) => player.playExample(example, tempo.clamp(bpm), rate),
  songsFor: id => songs.filter(song => songScores[song.id]
    && songLessons(song, songScores[song.id].levels[0][1], studyLessons.map(lesson => lesson.id)).includes(id))
    .sort((a, b) => a.tier - b.tier).map(song => song.title),
  onFilmDemo: (example, filmBpm) => player.playExample(example, filmBpm),
  onStopDemo: () => player.stop(),
  onSong: id => {
    if (!canPlaySong(id)) { toast('这首还没解锁，先去曲库看看条件'); return; }
    stop();
    songId = id;
    S.songId = id;
    guided = false;
    go(3);
  },
  allowed: item => developerUnlock || item.requires.every(id => studyProgress[id]?.passed),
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

store.onStatus(online => {
  $('syncStatus').hidden = online === null;
  $('syncStatus').innerHTML = icon(online ? 'sync' : 'cloudOff', { size: 16 });
  $('syncStatus').title = online ? '进度已同步到电脑上的数据库' : '没有连上后端，进度只存在这个浏览器里。记得定期导出备份。';
  $('syncStatus').classList.toggle('offline', !online);
});
refreshImported().then(() => refreshLevels()).catch(() => {});
store.pull(loadedStamp, S).then(remote => {
  if (!remote) return;
  stop();
  store.replaceAndReload(remote);
});

refreshLevels({ silent: true });
render();
$('status').textContent = completed() ? '本项完成 · 继续加练也有经验' : '等待开始';
save();

$('openAlphaTab').onclick = async () => {
  $('songLibrary').close();
  const dialog = $('alphaTabDialog');
  dialog.textContent = '正在加载六线谱播放器…';
  dialog.showModal();
  try {
    const { mountAlphaPractice } = await import('./alpha-practice.js');
    if (dialog.open) mountAlphaPractice(dialog);
  } catch {
    if (dialog.open) dialog.textContent = '播放器加载失败，按 Esc 返回。';
  }
};
