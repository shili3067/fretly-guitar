import test from 'node:test';
import assert from 'node:assert/strict';
import { chapters, studyLessons } from '../src/study-courses.js';
import { neckSteps, placeNotes } from '../src/neck-layout.js';

test('every lesson is placed once and after its prerequisites', () => {
  const ids = studyLessons.map(lesson => lesson.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 228);
  assert.ok(chapters.every(chapter => chapter.lessons.every(Boolean)));
  studyLessons.forEach((lesson, i) => {
    for (const need of lesson.requires ?? []) assert.ok(ids.indexOf(need) >= 0 && ids.indexOf(need) < i, `${lesson.id} 需要先学 ${need}`);
  });
});

test('clean chords and chord changes come before barre chords and sevenths', () => {
  const at = id => studyLessons.findIndex(lesson => lesson.id === id);
  for (const early of ['open-chords', 'chord-grip', 'chord-switch', 'strum-groove']) for (const late of ['barre', 'sevenths', 'transcribe', 'position3']) assert.ok(at(early) < at(late), `${early} < ${late}`);
});

test('demo notes land on real frets, one per string', () => {
  assert.deepEqual(placeNotes([40]), [{ string: 6, fret: 0, midi: 40 }]);
  assert.deepEqual(placeNotes([65]), [{ string: 1, fret: 1, midi: 65 }]);
  const chord = placeNotes([48, 52, 55, 60, 64]); // C 和弦
  assert.deepEqual(chord.map(spot => [spot.string, spot.fret]), [[5, 3], [4, 2], [3, 0], [2, 1], [1, 0]]);
  const open = [64, 59, 55, 50, 45, 40];
  for (const spot of chord) assert.equal(open[spot.string - 1] + spot.fret, spot.midi);
  const film = neckSteps([{ at: 0, midis: [40] }, { at: 1, midis: [76] }]);
  assert.equal(film.beats, 2);
  assert.ok(film.window.last >= 12 && film.window.base <= 11);
});

test('a chord is taught before any later lesson asks you to play it', async () => {
  const { deckCards } = await import('../src/study-cards.js');
  const taughtIn = { Em: 'first-chord', D: 'first-change', C: 'open-chords', Am: 'open-chords', G: 'open-chords' };
  const at = id => studyLessons.findIndex(lesson => lesson.id === id);
  for (const lesson of studyLessons) {
    for (const card of deckCards(lesson)) {
      const text = `${card.big ?? ''} ${card.small ?? ''}`;
      // 只查要求动手的页：试一试，或者直接写「按」「弹」某个和弦
      if (card.label !== '试一试') continue;
      for (const [chord, home] of Object.entries(taughtIn)) {
        if (new RegExp(`(^|[^A-Za-z♯♭#])${chord}(?![a-z0-9♯♭#])`).test(text)) assert.ok(at(home) <= at(lesson.id), `${lesson.id} 让人弹 ${chord}，但 ${home} 在后面`);
      }
    }
  }
});

test('every lesson has its own after-class task, and practice links point at real lessons', async () => {
  const { taskFor, practiceFor } = await import('../src/study-tasks.js');
  const fallback = taskFor('__no_such_lesson__');
  for (const lesson of studyLessons) assert.notEqual(taskFor(lesson.id), fallback, `${lesson.id} 没有专属小挑战`);
  assert.deepEqual(practiceFor('chord-switch'), { slot: 'chords', label: '和弦节奏' });
  assert.equal(practiceFor('what-to-buy'), null);
  assert.ok(studyLessons.filter(lesson => practiceFor(lesson.id)).length >= 35);
});

test('advanced lessons stay locked until every basic lesson is passed', async () => {
  const { BASIC_IDS, basicLeft } = await import('../src/study-courses.js');
  const at = id => studyLessons.findIndex(lesson => lesson.id === id);
  const advanced = studyLessons.filter(lesson => lesson.advanced);
  assert.ok(advanced.length >= 6);
  assert.ok(BASIC_IDS.includes('hold') && BASIC_IDS.includes('degree') && !BASIC_IDS.includes('fingerstyle'));
  for (const lesson of advanced) for (const id of BASIC_IDS) assert.ok(at(id) < at(lesson.id), `${lesson.id} 排在基础课 ${id} 前面`);
  for (const id of BASIC_IDS) assert.ok(!studyLessons.find(lesson => lesson.id === id).advanced, id);
  const all = Object.fromEntries(BASIC_IDS.map(id => [id, { passed: true }]));
  assert.equal(basicLeft(all), 0);
  assert.equal(basicLeft({ ...all, hold: {} }), 1);
});

test('every lesson has a unique number: chapter.lesson, in menu order', () => {
  const numbers = studyLessons.map(lesson => lesson.no);
  assert.ok(numbers.every(no => /^\d+\.\d+$/.test(no)), '有课没有课号');
  assert.equal(new Set(numbers).size, numbers.length, '课号重复');
  chapters.forEach((chapter, c) => chapter.lessons.forEach((lesson, i) => assert.equal(lesson.no, `${c + 1}.${i + 1}`, lesson.id)));
  assert.equal(studyLessons[0].no, '1.1');
});
