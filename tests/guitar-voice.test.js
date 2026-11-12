import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { assignStrings, planRing } from '../src/guitar-voice.js';
import { Player } from '../src/audio.js';
import { songScores } from '../src/lessons.js';
import { normalizeScoreEvents } from '../src/score-events.js';
import { buildScenes, demoTimeline, filmLength, sceneAt } from '../src/study-scenes.js';
import { studyLessons } from '../src/study-courses.js';
import { studyExamples } from '../src/study-examples.js';
import { CARD_ANIMS, deckCards, studyCards } from '../src/study-cards.js';
import { ANIM_NAMES, animation } from '../src/study-anim.js';
import { songFeatures, songLessons } from '../src/song-path.js';
import { cursorX } from '../src/score-cursor.js';
import { execFileSync } from 'node:child_process';
import { GUITARS, loadInstrument, STEEL_GUITAR } from '../src/sampled-tone.js';

const note = (at, midi, extra = {}) => ({ at, midi, beats: .5, layer: 'main', ...extra });

test('分解和弦：不同弦的音叠着响，同一根弦弹下一个音才停', () => {
  const [low, mid, again] = planRing([note(0, 48), note(.5, 60), note(2, 48)], { length: 4 });
  assert.equal(low.ring, 2);
  assert.equal(low.choke, true);
  assert.ok(mid.ring > .5, '八分音符不能只响八分音符那么长');
  assert.notEqual(low.string, mid.string);
  assert.equal(again.choke, false);
});

test('不会一直响：过小节线或超过 3 拍就放开，谱面更长时听谱面的', () => {
  const [late, first, long] = planRing([note(3.5, 52), note(0, 64), note(4, 67, { beats: 8 })], { length: 12 });
  assert.equal(late.ring, .5);
  assert.equal(first.ring, 3);
  assert.equal(long.ring, 8);
});

test('循环时最后一个音被下一遍的第一个音接上；闷音让所有弦停', () => {
  const [a, b] = planRing([note(0, 64), note(3, 64)], { length: 4 });
  assert.equal(b.ringLoop, 1);
  assert.equal(b.chokeLoop, true);
  assert.equal(a.ring, 3);
  const [open, mute] = planRing([note(0, 40), note(1, 64, { mute: true })], { length: 4 });
  assert.equal(open.ring, 1);
  assert.equal(mute.mute, true);
});

test('连线音只拨一次：并进前一个音，到时间才滑到新音高', () => {
  const [from, to, after] = planRing([note(0, 50), note(.5, 52, { legato: true }), note(2, 50)], { length: 4 });
  assert.equal(to.skip, true);
  assert.deepEqual(from.slides, [{ beats: .5, midi: 52 }]);
  assert.equal(from.ring, 2, '一直响到同一根弦弹下一个音');
  assert.equal(after.skip, undefined);
});

test('let ring 不受小节线限制', () => {
  const [ring] = planRing([note(3.5, 52, { letRing: true }), note(0, 64)], { length: 12 });
  assert.equal(ring.ring, 8.5);
});

test('尼龙弦音色覆盖吉他全音域', async () => {
  const file = fs.readFileSync(new URL('../public/samples/nylon-guitar.sf2', import.meta.url));
  const original = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: true, arrayBuffer: async () => file.buffer.slice(file.byteOffset, file.byteOffset + file.length) });
  try {
    const context = { createBuffer: (_, length, rate) => { const pcm = new Float32Array(length); return { duration: length / rate, getChannelData: () => pcm }; } };
    const zones = await loadInstrument(context, 0, GUITARS.nylon.file);
    assert.ok(zones.length >= 40);
    for (let midi = 36; midi <= 88; midi++) assert.ok(zones.find(zone => midi >= zone.low && midi <= zone.high), `音 ${midi}`);
  } finally { globalThis.fetch = original; }
});

test('谱上有品位时按谱分弦，和弦里每根弦只用一次', () => {
  assert.equal(assignStrings([64], [null, 5, null, null, null, null]).get(64), 1);
  const chord = assignStrings([48, 55, 60, 64, 67]);
  assert.equal(new Set(chord.values()).size, 5);
  assert.equal(assignStrings([36]).get(36), 5);
});

test('钢弦音色库：完整覆盖音域，读出真实录音长度和包络', async () => {
  const file = fs.readFileSync(new URL('../public/samples/steel-guitar.sf2', import.meta.url));
  const original = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: true, arrayBuffer: async () => file.buffer.slice(file.byteOffset, file.byteOffset + file.length) });
  try {
    const context = { createBuffer: (_, length, rate) => { const pcm = new Float32Array(length); return { duration: length / rate, getChannelData: () => pcm }; } };
    const zones = await loadInstrument(context, 25, STEEL_GUITAR);
    assert.equal(zones.length, 10);
    for (let midi = 36; midi <= 90; midi++) assert.ok(zones.find(zone => midi >= zone.low && midi <= zone.high), `音 ${midi}`);
    assert.ok(zones[0].buffer.duration > 3);
    assert.ok(Math.abs(zones[0].offset - .05) < .001, '跳过采样开头 50 ms');
    assert.ok(zones[0].decay > 10 && zones[0].sustainDb === 100);
    assert.ok(zones[0].release > .1 && zones[0].release < 2);
  } finally { globalThis.fetch = original; }
});

test('统一入口：tied 的音不发声，只延长前一个同音', () => {
  const out = normalizeScoreEvents([{ at: 0, duration: 1, notes: [55] }, { at: 1, duration: 1, notes: [55], tied: [55] }, { at: 2, duration: 1, notes: [57, 55], tied: [55] }]);
  assert.equal(out.length, 2);
  assert.equal(out[0].duration, 3);
  assert.deepEqual(out[1].notes, [57]);
});

test('站内谱的灰色延音已全部并入，不会再退回重新拨弦', () => {
  const output = execFileSync(process.execPath, ['scripts/apply-ties.mjs'], { encoding: 'utf8' });
  for (const line of output.trim().split('\n')) assert.match(line, /并入 0 个延音，连线\/let ring 标记 0/, line);
});

test('谱全了指弹谱的滑音只启动前一个拨弦采样', () => {
  const player = new Player();
  player.playTimeline = ({ items }) => items;
  const id = 'creep-chords';
  const count = 26;
  const score = songScores[id].levels[0][1];
  const items = player.start(score);
  const targets = items.filter(item => item.legato);
  assert.equal(targets.length, count, id);
  for (const target of targets) {
    assert.equal(target.skip, true, id);
    assert.ok(items.some(head => !head.skip && head.string === target.string &&
      head.slides?.some(slide => slide.midi === target.midi && head.at + slide.beats === target.at)), id);
  }
});

test('光标在两个音之间连续移动，长音时不会停住', () => {
  const events = [{ at: 0, x: 10 }, { at: 2, x: 50 }];
  const bar = { left: 0, right: 100, barStart: 0, barEnd: 4 };
  assert.equal(cursorX(events, 1, bar), 30);
  assert.equal(cursorX(events, 3, bar), 74.5);
  assert.equal(cursorX(events, 0, bar), 10);
});

test('必修课动画：每节课都能生成连续的场景，示范时长够放完', () => {
  for (const lesson of studyLessons) {
    const scenes = buildScenes(lesson, studyExamples[lesson.id]);
    assert.ok(scenes.length >= 3, lesson.id);
    assert.equal(sceneAt(scenes, 0), 0);
    assert.equal(sceneAt(scenes, filmLength(scenes) - 1), scenes.length - 1);
    for (const scene of scenes) assert.ok(scene.frames > 0 && (scene.kind === 'listen' || scene.text), `${lesson.id} ${scene.kind}`);
  }
  const timeline = demoTimeline({ notes: [[60], [], [64]], beats: [0, 1, 2.5], lengths: [1, 1, 1] });
  assert.equal(timeline.marks.length, 2);
  assert.equal(timeline.beats, 4);
});

test('卡片课程：对应真实课程，每页有内容，答案有效，每节至少一题', async () => {
  const { chords } = await import('../src/lessons.js');
  const { FIGURE_TYPES } = await import('../src/study-figures.js');
  for (const lesson of studyLessons) assert.ok(studyCards[lesson.id], `没有卡片：${lesson.id}`);
  for (const [id, cards] of Object.entries(studyCards)) {
    assert.ok(studyLessons.some(lesson => lesson.id === id), id);
    assert.ok(cards.some(card => card.quiz), id);
    for (const card of cards) {
      if (card.quiz) assert.ok(card.quiz.options[card.quiz.answer] && card.quiz.why, id);
      else assert.ok(card.big.length <= 30, `${id}: ${card.big}`);
      if (card.visual?.chord) assert.ok(chords[card.visual.chord], `${id} 缺和弦 ${card.visual.chord}`);
      if (card.visual?.fig) assert.ok(FIGURE_TYPES.includes(card.visual.fig.type), `${id} 缺插图 ${card.visual.fig.type}`);
    }
  }
});

test('卡片课程：常见错误插在选择题之前，内容不丢', () => {
  for (const lesson of studyLessons) {
    const cards = deckCards(lesson);
    const firstQuiz = cards.findIndex(card => card.quiz);
    assert.equal(cards.filter(card => card.label === '最容易犯的错').length, lesson.pitfalls.length, lesson.id);
    assert.ok(cards.slice(firstQuiz).every(card => card.quiz), lesson.id);
  }
});

test('每首有谱的曲子都有学习路径，课程都存在且按课程顺序', async () => {
  const { songs } = await import('../src/curriculum.js');
  const { songScores } = await import('../src/lessons.js');
  const order = studyLessons.map(lesson => lesson.id);
  let checked = 0;
  for (const song of songs) {
    const score = songScores[song.id]?.levels[0][1];
    if (!score) continue;
    checked++;
    const path = songLessons(song, score, order);
    assert.ok(path.includes('hold') && path.includes('open'), song.id);
    assert.deepEqual(path, order.filter(id => path.includes(id)), song.id);
  }
  assert.ok(checked > 25);
});

test('学习路径按谱面技术推导', () => {
  const order = ['pickup', 'capo', 'triplet', 'sixteenth', 'legato', 'alt-tuning', 'first-chord', 'first-tune', 'barre', 'hold', 'open'];
  const single = { meter: 4, events: [{ at: 3, duration: 1, notes: [60] }, { at: 4, duration: 1 / 3, notes: [62] }] };
  assert.deepEqual(songLessons({ track: 'finger', tier: 2 }, single, order), ['pickup', 'triplet', 'first-tune', 'hold', 'open']);
  const full = { meter: 4, events: [{ at: 0, duration: .25, notes: [60, 64], legato: [64] }] };
  assert.equal(songFeatures({}, full).legato, true);
  const path = songLessons({ track: 'finger', tier: 6, capo: 2, tuning: 'DADGAD' }, full, order);
  for (const id of ['capo', 'alt-tuning', 'sixteenth', 'legato', 'first-chord', 'barre']) assert.ok(path.includes(id), id);
});

test('动画只配给纯文字页，动画都存在且能画出来', () => {
  for (const name of ANIM_NAMES) assert.match(animation(name), /<svg/, name);
  for (const [id, pages] of Object.entries(CARD_ANIMS)) {
    assert.ok(studyCards[id], id);
    for (const [page, name] of Object.entries(pages)) {
      const card = studyCards[id][page];
      assert.ok(card?.big && !card.visual, `${id} 第 ${page} 页`);
      assert.ok(ANIM_NAMES.includes(name.split(':')[0]), name);
    }
  }
});
