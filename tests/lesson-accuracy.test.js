import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { CARD_ANIMS, CARD_ART, deckCards, studyCards } from '../src/study-cards.js';
import { studyLessons } from '../src/study-courses.js';
import { layoutStaff, spell, staffNoteCount, staffSound } from '../src/staff-layout.js';

const OPEN = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };
const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const FLATS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
// 同一格可以写升号也可以写降号（D♯ = E♭）
const nameOk = (name, midi) => name === NAMES[midi % 12] || name === FLATS[midi % 12];
const pages = studyLessons.filter(lesson => studyCards[lesson.id]).flatMap(lesson => deckCards(lesson).map((card, page) => ({ id: lesson.id, page, card })));

test('fret diagrams name the pitch that fret really plays', () => {
  const diagrams = pages.filter(({ card }) => card.visual?.frets);
  assert.ok(diagrams.length >= 7);
  for (const { id, page, card } of diagrams) {
    const { string, notes, ghosts = [], hops = [] } = card.visual.frets;
    const open = OPEN[string.match(/\d/)[0]];
    for (const [fret, name] of [...notes, ...ghosts]) assert.ok(nameOk(name, open + fret), `${id}:${page} 品 ${fret} 写成 ${name}`);
    for (const [from, to] of hops) assert.ok([1, 2].includes(to - from), `${id}:${page} 跨度`);
  }
});

test('scale boxes name the pitch each dot really plays, and demo notes match the dots', () => {
  const boxes = pages.filter(({ card }) => card.visual?.box);
  assert.ok(boxes.length >= 3);
  for (const { id, page, card } of boxes) {
    const { from, to, dots, root } = card.visual.box;
    assert.ok(dots.some(([, , name]) => name === root), `${id}:${page} 没画根音`);
    for (const [string, fret, name] of dots) {
      assert.ok(fret >= from && fret <= to, `${id}:${page} ${string} 弦 ${fret} 品超出范围`);
      assert.ok(nameOk(name, OPEN[string] + fret), `${id}:${page} ${string} 弦 ${fret} 品写成 ${name}`);
    }
    if (card.sound?.notes && !card.sync && card.sound.notes.length === dots.length) {
      dots.forEach(([string, fret], i) => assert.deepEqual(card.sound.notes[i], [OPEN[string] + fret], `${id}:${page} 第 ${i + 1} 个音`));
    }
  }
});

test('effect demos only use known effects, and every note points at a real setting', () => {
  const KNOWN = new Set(['pickup', 'tone', 'compress', 'wah', 'drive', 'eq', 'chorus', 'phaser', 'flanger', 'delay', 'reverb']);
  const withFx = pages.filter(({ card }) => card.sound?.fx);
  assert.ok(withFx.length >= 15);
  for (const { id, page, card } of withFx) {
    const specs = [card.sound.fx].flat();
    for (const spec of specs) for (const key of Object.keys(spec)) assert.ok(KNOWN.has(key), `${id}:${page} 不认识的效果 ${key}`);
    for (const spec of specs) if (spec.drive) assert.ok(['overdrive', 'distortion', 'fuzz'].includes(spec.drive), `${id}:${page}`);
    if (card.sound.fxOf) {
      assert.equal(card.sound.fxOf.length, card.sound.notes.length, `${id}:${page} fxOf 长度`);
      for (const index of card.sound.fxOf) assert.ok(index === -1 || (index >= 0 && index < specs.length), `${id}:${page} fxOf ${index}`);
    }
  }
});

test('single-note tab examples sound the notes they show', () => {
  for (const { id, page, card } of pages) {
    const marks = card.visual?.tab;
    if (!marks?.length || !card.sound?.notes || marks.length !== card.sound.notes.length) continue;
    marks.forEach(([string, fret], i) => assert.deepEqual(card.sound.notes[i], [OPEN[string + 1] + fret], `${id}:${page}`));
  }
});

test('page visual maps point at real pages and files', () => {
  for (const [id, map] of [...Object.entries(CARD_ANIMS), ...Object.entries(CARD_ART)]) {
    assert.ok(studyCards[id], id);
    for (const page of Object.keys(map)) assert.ok(studyCards[id][page] && !studyCards[id][page].quiz, `${id}:${page}`);
  }
  for (const map of Object.values(CARD_ART)) for (const [art] of Object.values(map)) assert.ok(existsSync(new URL(`../assets/illustrations/${art}.svg`, import.meta.url)), art);
});

test('every note that sounds has a place to light up on seats, frets and tab', async () => {
  const { soundSteps, syncTargets, stepAt, chordStrings } = await import('../src/study-sync.js');
  assert.deepEqual(chordStrings([0, 0, 0, 2, 2, 0], [47]), [4]);
  assert.equal(stepAt([{ at: 0 }, { at: 1 }], .5), 0);
  for (const { id, page, card } of pages) {
    const visual = card.visual;
    if (!card.sound || !(visual?.seats || visual?.tab?.length || visual?.frets || visual?.box || visual?.staff)) continue;
    const size = visual.seats?.length ?? visual.tab?.length ?? visual.frets?.notes.length ?? visual.box?.dots.length ?? staffNoteCount(visual.staff);
    soundSteps(card.sound).forEach((_, step) => {
      const lit = syncTargets(card, step);
      assert.ok(lit.length && lit.every(i => i >= 0 && i < size), `${id}:${page} step ${step}`);
    });
    if (card.sync) assert.equal(card.sync.length, soundSteps(card.sound).length, `${id}:${page} sync`);
  }
});

test('a chord picture plays exactly the notes of that chord shape', async () => {
  const { chords, openStrings } = await import('../src/lessons.js');
  const { studyCards } = await import('../src/study-cards.js');
  let checked = 0;
  for (const [id, cards] of Object.entries(studyCards)) {
    for (const card of cards) {
      const name = card.visual?.chord;
      const notes = card.sound?.notes;
      // 只查「一张和弦图 + 只弹这一个和弦」的页
      if (!name || !notes?.length || notes.some(chord => chord.length < 3) || new Set(notes.map(String)).size > 1) continue;
      const shape = chords[name].frets.map((fret, i) => fret < 0 ? null : openStrings[i] + fret).filter(midi => midi !== null).sort((a, b) => a - b);
      assert.deepEqual([...notes[0]].sort((a, b) => a - b), shape, `${id}：${name} 的示范音和指型对不上`);
      checked++;
    }
  }
  assert.ok(checked >= 8, `只查到 ${checked} 页`);
});

test('staff: guitar notes are written an octave up, on the right line, with the right accidentals', () => {
  // 第一线 E4 = 30：吉他第 4 弦 2 品（实际 E3）写在第一线；第 2 弦空弦 B 写在第三线；第 6 弦空弦 E 在下加三线下面
  assert.equal(spell(52).step, 30);
  assert.equal(spell(59).step, 34);
  assert.equal(spell(40).step, 23);
  assert.equal(spell(48).step, 28);
  const g = layoutStaff({ key: 1, notes: [[66, 'q'], [65, 'q', 'F']] }).items;
  assert.equal(g[0].accidental, null, 'G 大调里的 F♯ 不用再标');
  assert.equal(g[1].accidental, '♮', 'G 大调里的 F 要标还原号');
  assert.deepEqual(layoutStaff({ notes: [[40, 'q']] }).items[0].ledgers, [28, 26, 24]);
  assert.equal(layoutStaff({ key: -1, notes: [[58, 'q', 'B♭']] }).items[0].accidental, null);
});

test('staff cards: every bar adds up to the time signature, and the sound comes from the score', () => {
  const cards = pages.filter(({ card }) => card.visual?.staff);
  assert.ok(cards.length >= 15);
  for (const { id, page, card } of cards) {
    const { notes, time } = card.visual.staff;
    assert.deepEqual(card.sound.notes, staffSound(notes).notes, `${id}:${page}`);
    if (!time) continue;
    const [top, bottom] = time.split('/').map(Number);
    const full = top * 4 / bottom;
    const lengths = { w: 4, h: 2, q: 1, e: .5 };
    let bar = 0;
    const bars = [];
    for (const entry of notes) {
      if (entry === '|') { bars.push(bar); bar = 0; continue; }
      bar += lengths[entry[1][0]] * (entry[1].endsWith('.') ? 1.5 : 1);
    }
    bars.push(bar);
    bars.forEach((beats, i) => assert.ok(beats === full || (i === bars.length - 1 && beats < full), `${id}:${page} 第 ${i + 1} 小节 ${beats} 拍`));
  }
});
