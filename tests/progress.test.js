import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allLevels, ladderStep, minuteMultiplier, recordEarTrial, streak, trackLevel, dailyQuests, checkRequirement } from '../src/progress/engine.js';
import { LEVEL_GATES, TRACKS, XP_TO_REACH } from '../src/progress/tracks.js';
import { emptyProgress } from '../src/state.js';

const baseCtx = over => ({ xp: {}, clean: {}, changes: {}, courses: {}, sections: {}, sectionCount: () => 11,
  mastered: {}, songs: [], ear: {}, selfChecks: {}, ...over });

test('每条线 9 道考核、经验门槛递增', () => {
  for (const track of TRACKS) assert.equal(LEVEL_GATES[track.id].length, 9, track.id);
  for (let i = 1; i < XP_TO_REACH.length; i++) assert.ok(XP_TO_REACH[i] > XP_TO_REACH[i - 1]);
});

test('新用户全是 Lv1，总等级 1', () => {
  const { tracks, total } = allLevels(baseCtx());
  assert.ok(tracks.every(track => track.level === 1));
  assert.equal(total.level, 1);
  assert.equal(total.title, '拨弦新手');
});

test('只有经验不升级，只有考核也不升级，两者都满足才升', () => {
  const gate = { clean: { 'fretboard:单弦 1–2–3–4': { bpm: 60 } } };
  assert.equal(trackLevel('fretboard', baseCtx({ xp: { fretboard: 500 } })).level, 1);
  assert.equal(trackLevel('fretboard', baseCtx(gate)).level, 1);
  const both = trackLevel('fretboard', baseCtx({ ...gate, xp: { fretboard: 60 } }));
  assert.equal(both.level, 2);
  assert.equal(both.blockedBy, 'both');
});

test('经验够但卡考核时 blockedBy = gate，并给出进度', () => {
  const info = trackLevel('fretboard', baseCtx({ xp: { fretboard: 100 }, clean: { 'fretboard:单弦 1–2–3–4': { bpm: 45 } } }));
  assert.equal(info.blockedBy, 'gate');
  assert.equal(info.gate[0].progress, 0.75);
});

test('速度阶梯：3 遍干净记纪录并建议 +4，2 遍失误建议 −8', () => {
  const p = emptyProgress();
  assert.equal(ladderStep(p, 'x', 60, true).completed, false);
  ladderStep(p, 'x', 60, true);
  const third = ladderStep(p, 'x', 60, true);
  assert.equal(third.completed, true);
  assert.equal(third.record, true);
  assert.equal(third.suggest, 64);
  assert.equal(p.clean.x.bpm, 60);
  ladderStep(p, 'x', 64, false);
  const miss = ladderStep(p, 'x', 64, false);
  assert.equal(miss.suggest, 56);
  // 换速度会重置连击
  ladderStep(p, 'x', 70, true);
  assert.equal(ladderStep(p, 'x', 72, true).streak, 1);
});

test('经验系数：同项超 10 分钟减半，单线超 45 分钟再减半，新挑战 ×1.25', () => {
  assert.equal(minuteMultiplier({}), 1);
  assert.equal(minuteMultiplier({ itemMsToday: 11 * 60_000 }), 0.5);
  assert.equal(minuteMultiplier({ itemMsToday: 11 * 60_000, trackMsToday: 50 * 60_000 }), 0.25);
  assert.equal(minuteMultiplier({ frontier: true }), 1.25);
});

test('听音：40 题 ≥90% 才达标，7 天后复测才算保持', () => {
  const p = emptyProgress();
  const t0 = Date.parse('2026-01-01T10:00:00Z');
  for (let i = 0; i < 39; i++) assert.equal(recordEarTrial(p, 'two', true, t0).event, null);
  assert.equal(recordEarTrial(p, 'two', true, t0).event, 'passed');
  const later = t0 + 8 * 86_400_000;
  let event = null;
  for (let i = 0; i < 40; i++) event = recordEarTrial(p, 'two', i % 10 !== 0, later).event ?? event;
  assert.equal(event, 'retained');
  const ctx = baseCtx({ ear: p.ear });
  assert.equal(checkRequirement({ type: 'ear-retain', stage: 'two', days: 7 }, ctx).done, true);
});

test('听音：正确率不够不达标', () => {
  const p = emptyProgress();
  for (let i = 0; i < 40; i++) recordEarTrial(p, 'two', i % 5 !== 0);
  assert.equal(p.ear.two.passedAt, undefined);
});

test('连续天数：每周一张休息券', () => {
  const check = days => Object.fromEntries(days.map(day => [day, true]));
  // 2026-11-04(三) 没练，其余都练了
  const ins = check(['2026-11-02', '2026-11-03', '2026-11-05', '2026-11-06', '2026-11-07']);
  assert.equal(streak(ins, new Date('2026-11-07T12:00:00')).days, 5);
  // 同一周漏两天就断
  const broken = check(['2026-11-02', '2026-11-05', '2026-11-07']);
  assert.equal(streak(broken, new Date('2026-11-07T12:00:00')).days, 2);
});

test('每日任务：同一天结果稳定、3 个不重复', () => {
  const a = dailyQuests('2026-11-07');
  const b = dailyQuests('2026-11-07');
  assert.deepEqual(a.map(q => q.id), b.map(q => q.id));
  assert.equal(new Set(a.map(q => q.id)).size, 3);
});

test('曲目数量考核按难度和类别计数', () => {
  const songs = [{ id: 'a', track: 'sing', tier: 3 }, { id: 'b', track: 'sing', tier: 6 }, { id: 'c', track: 'finger', tier: 2 }];
  const r = { type: 'songs', track: 'sing', tier: 4, count: 1 };
  assert.equal(checkRequirement(r, baseCtx({ songs, mastered: { b: '2026-01-01' } })).done, false);
  assert.equal(checkRequirement(r, baseCtx({ songs, mastered: { a: '2026-01-01' } })).done, true);
});

test('麦克风节奏考核：速度够且平均偏差够小才算', () => {
  const r = { type: 'timing', item: 'x', bpm: 100, ms: 25, label: 't' };
  assert.equal(checkRequirement(r, baseCtx({ timing: { x: { bpm: 100, meanAbs: 30 } } })).done, false);
  assert.equal(checkRequirement(r, baseCtx({ timing: { x: { bpm: 90, meanAbs: 10 } } })).done, false);
  assert.equal(checkRequirement(r, baseCtx({ timing: { x: { bpm: 104, meanAbs: 20 } } })).done, true);
});

test('首调听音：答案是相对主音的级数，和调无关', async () => {
  const { functionalStages, randomFunctionalQuestion, functionalExample } = await import('../src/ear-curriculum.js');
  const stage = functionalStages[0];
  let seed = 1;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 50; i++) {
    const q = randomFunctionalQuestion(stage, random);
    assert.ok([0, 4, 7].includes(q.pc));
    assert.equal((q.midi - q.root - 12 + 120) % 12, q.pc);
    assert.equal(functionalExample(q).notes.length, 5);
  }
});

test('指板认音：音名与弦品对应，自然音阶段不出升降音', async () => {
  const { fretboardStages, randomFretQuestion } = await import('../src/ear-curriculum.js');
  const open = [64, 59, 55, 50, 45, 40];
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (const stage of fretboardStages) {
    for (let i = 0; i < 60; i++) {
      const q = randomFretQuestion(stage, random);
      assert.ok(stage.strings.includes(q.string) && q.fret <= stage.maxFret);
      assert.equal(q.pc, (open[q.string - 1] + q.fret) % 12);
      if (!stage.chromatic) assert.ok([0, 2, 4, 5, 7, 9, 11].includes(q.pc));
    }
  }
  // 6 弦 5 品是 A，5 弦 3 品是 C
  assert.equal((open[5] + 5) % 12, 9);
  assert.equal((open[4] + 3) % 12, 0);
});

test('欢乐颂：16 小节，每小节正好 4 拍', async () => {
  const { odeToJoy } = await import('../src/pd-songs.js');
  assert.equal(odeToJoy.length, 64);
  const perBar = new Map();
  for (const event of odeToJoy.events) {
    const bar = Math.floor(event.at / 4);
    perBar.set(bar, (perBar.get(bar) ?? 0) + event.duration);
    assert.equal(event.notes[0], [64, 59, 55][event.string - 1] + event.fret);
  }
  assert.equal(perBar.size, 16);
  for (const total of perBar.values()) assert.equal(total, 4);
});

test('曲库：每首标了 playable 的曲子都有谱', async () => {
  const { songs } = await import('../src/curriculum.js');
  const { songScores } = await import('../src/lessons.js');
  for (const song of songs.filter(item => item.playable)) assert.ok(songScores[song.id], song.id);
  assert.equal(new Set(songs.map(song => song.id)).size, songs.length);
});

test('必修课：每节都有费曼结构，小测答案有效，前置课存在', async () => {
  const { studyLessons } = await import('../src/study-courses.js');
  const { studyExamples } = await import('../src/study-examples.js');
  const { songs } = await import('../src/curriculum.js');
  const ids = new Set(studyLessons.map(lesson => lesson.id));
  assert.equal(ids.size, studyLessons.length);
  // 入门章只有卡片内容，由卡片测试检查
  for (const lesson of studyLessons.filter(item => !item.cardOnly)) {
    for (const key of ['hook', 'analogy', 'why']) assert.ok(lesson[key]?.length > 5, `${lesson.id}.${key}`);
    assert.ok(lesson.explain.length >= 2 && lesson.steps.length >= 3 && lesson.pitfalls.length >= 1, lesson.id);
    assert.ok(lesson.teach.prompt && lesson.teach.model && lesson.teach.keywords.length >= 3, lesson.id);
    // 参考答案自己要能点亮大部分关键词
    const hits = lesson.teach.keywords.filter(word => lesson.teach.model.includes(word)).length;
    assert.ok(hits >= lesson.teach.keywords.length - 1, `${lesson.id} 关键词`);
    assert.ok(lesson.quiz.length >= 1);
    for (const item of lesson.quiz) assert.ok(item.answer >= 0 && item.answer < item.options.length && item.why, lesson.id);
    for (const req of lesson.requires) assert.ok(ids.has(req), `${lesson.id} → ${req}`);
    if (lesson.song) assert.ok(songs.some(song => song.id === lesson.song), `${lesson.id} 曲目 ${lesson.song}`);
    assert.ok(studyExamples[lesson.id], `${lesson.id} 示范`);
  }
  const { LEVEL_GATES } = await import('../src/progress/tracks.js');
  for (const gate of Object.values(LEVEL_GATES).flat(2)) if (gate.type === 'course') assert.ok(ids.has(gate.id), gate.id);
  assert.ok(!Object.values(LEVEL_GATES.theory).flat().some(gate => gate.type === 'soon'));
});

test('节奏型强弱：重音只落在会出声的格上，闷音档能出节奏、不带和弦伴奏', async () => {
  const { chordRhythmPatterns, chordPositions } = await import('../src/curriculum.js');
  const { chordExercise } = await import('../src/lessons.js');
  for (const pattern of chordRhythmPatterns.filter(item => item.accents)) {
    const strokes = pattern.strokes.split(' ');
    for (const slot of pattern.accents) assert.ok(strokes[slot] && strokes[slot] !== '·', `${pattern.name} 第 ${slot} 格`);
  }
  const muted = chordPositions.findIndex(position => position.muted);
  assert.equal(muted, 0);
  const pattern = chordRhythmPatterns.findIndex(item => item.name === '强弱 · 重音二四');
  const exercise = chordExercise(muted, pattern);
  assert.equal(exercise.backing.length, 0);
  const firstBar = exercise.events.filter(event => event.at < 4);
  assert.deepEqual(firstBar.filter(event => event.accent).map(event => event.at), [1, 3]);
  assert.ok(firstBar.every(event => event.notes.length > 0));
  // 单和弦和换和弦档要先过「读懂六线谱」
  assert.ok(chordPositions.slice(1).every(position => position.course));
});

test('和弦分解：低2 是次低音弦，三拍子每小节 3 拍', async () => {
  const { chordRhythmPatterns, chordPositions } = await import('../src/curriculum.js');
  const { chordExercise } = await import('../src/lessons.js');
  const single = chordPositions.findIndex(position => position.name.startsWith('单和弦'));
  const travis = chordExercise(single, chordRhythmPatterns.findIndex(item => item.name === '分解 · 交替低音'));
  // C 和弦：最低 5 弦 3 品 C(48)，次低 4 弦 2 品 E(52)
  assert.deepEqual(travis.events.slice(0, 3).map(event => event.notes), [[48], [60], [52]]);
  const waltz = chordExercise(single, chordRhythmPatterns.findIndex(item => item.name === '分解 · 三拍子'));
  assert.equal(waltz.meter, 3);
  assert.equal(waltz.length, 12);
  assert.ok(waltz.events.every(event => event.at < 12));
  assert.ok(chordRhythmPatterns.filter(item => item.kind === 'arp').length >= 5);
});

test('选择器排序：有等级考核的按考核等级，从低到高', async () => {
  const { chordRhythmPatterns } = await import('../src/curriculum.js');
  const { GATE_OF, difficulty } = await import('../src/ui/picker.js');
  const strum = chordRhythmPatterns.filter(item => item.kind !== 'arp' && !item.syllables)
    .map(item => ({ item, gate: GATE_OF[`rhythm:${item.name}`] }))
    .sort((a, b) => difficulty(a.item, a.gate) - difficulty(b.item, b.gate));
  const gated = strum.filter(entry => entry.gate).map(entry => entry.gate.level);
  assert.deepEqual(gated, [...gated].sort((a, b) => a - b));
  assert.equal(strum[0].item.name, '四分下扫');
});

test('必修课插图：每张图的类型都存在，能画出来', async () => {
  const { studyLessons } = await import('../src/study-courses.js');
  const { figure, FIGURE_TYPES } = await import('../src/study-figures.js');
  const specs = studyLessons.flatMap(lesson => [lesson.cover, ...lesson.explain.map(item => item.fig)]).filter(Boolean);
  assert.ok(specs.length >= 20);
  for (const spec of specs) {
    assert.ok(FIGURE_TYPES.includes(spec.type), spec.type);
    assert.match(figure(spec), /<figure/);
  }
  // 新增的技巧课和音乐文化课都在
  for (const id of ['chord-grip', 'chord-switch', 'arpeggio', 'strum-groove', 'palm-mute', 'legato', 'origins', 'guitar-history', 'black-music', 'styles', 'emotion']) {
    assert.ok(studyLessons.some(lesson => lesson.id === id), id);
  }
});
