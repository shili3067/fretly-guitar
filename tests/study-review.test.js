import assert from 'node:assert/strict';
import test from 'node:test';
import { addDays, dueReviews, firstReview, gradeReview } from '../src/study-review.js';
import { studyLessons } from '../src/study-courses.js';
import { studyCards } from '../src/study-cards.js';
import { taskFor } from '../src/study-tasks.js';

const lessons = [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }, { id: 'c', title: 'C' }];
const quizzes = () => [{ q: '一' }, { q: '二' }];

test('addDays crosses month ends', () => {
  assert.equal(addDays('2026-01-31', 1), '2026-02-01');
});

test('reviews stretch when correct and reset when wrong', () => {
  const first = firstReview('2026-03-01');
  assert.deepEqual(first, { step: 0, due: '2026-03-02' });
  const right = gradeReview(first, true, '2026-03-02');
  assert.deepEqual(right, { step: 1, due: '2026-03-05' });
  assert.deepEqual(gradeReview(right, false, '2026-03-05'), { step: 0, due: '2026-03-06' });
});

test('due reviews skip unpassed, future and current lessons, oldest first', () => {
  const progress = {
    a: { passed: true, review: { step: 1, due: '2026-03-04' } },
    b: { passed: true, review: { step: 0, due: '2026-03-02' } },
    c: { passed: true, review: { step: 0, due: '2026-03-09' } },
  };
  assert.deepEqual(dueReviews(progress, lessons, quizzes, '2026-03-05').map(item => item.lessonId), ['b', 'a']);
  assert.deepEqual(dueReviews(progress, lessons, quizzes, '2026-03-05', { exclude: 'b' }).map(item => item.lessonId), ['a']);
  assert.equal(dueReviews(progress, lessons, quizzes, '2026-03-05')[1].quiz.q, '二');
  assert.deepEqual(dueReviews({ a: {} }, lessons, quizzes, '2026-03-05'), []);
});

test('old passed lessons without a schedule become due, capped per session', () => {
  const progress = { a: { passed: true }, b: { passed: true }, c: { passed: true } };
  assert.equal(dueReviews(progress, lessons, quizzes, '2026-03-05').length, 2);
});

test('every card lesson has a review question and a task', () => {
  for (const lesson of studyLessons.filter(item => studyCards[item.id])) {
    assert.ok(studyCards[lesson.id].some(card => card.quiz), lesson.id);
    assert.ok(taskFor(lesson.id), lesson.id);
  }
});
