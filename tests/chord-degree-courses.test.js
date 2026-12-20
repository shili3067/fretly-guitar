import test from 'node:test';
import assert from 'node:assert/strict';
import { CHORD_DEGREE_LESSONS, CHORD_DEGREE_STAGES } from '../src/guitar/chord-degree-courses.js';
import { chords } from '../src/lessons.js';

test('吉他和弦级数课：6 阶段 · 36 课结构完整，和弦与经典歌曲全部有效', () => {
  assert.equal(CHORD_DEGREE_STAGES.length, 6);
  assert.equal(CHORD_DEGREE_LESSONS.length, 36);

  const ids = new Set();
  for (const lesson of CHORD_DEGREE_LESSONS) {
    assert.ok(lesson.id && !ids.has(lesson.id), `重复或缺失课程 id: ${lesson.id}`);
    ids.add(lesson.id);
    assert.ok(lesson.title && lesson.hook && lesson.practice30s, `课程基础内容缺失: ${lesson.id}`);
    assert.equal(lesson.sections.length, 3, `应包含固定 3 节费曼正文: ${lesson.id}`);
    assert.equal(lesson.takeaways.length, 3, `应包含 3 条要点: ${lesson.id}`);
    assert.ok(lesson.quiz?.options?.[lesson.quiz.answer], `自测题答案有效: ${lesson.id}`);
    assert.ok(lesson.chords.length >= 2, `每课至少关联 2 个示范和弦: ${lesson.id}`);
    for (const chordName of lesson.chords) {
      assert.ok(chords[chordName], `和弦「${chordName}」必须存在于 lessons.js 和弦库中（课程 ${lesson.id}）`);
    }
    if (lesson.lessonNum > 24) {
      assert.equal(lesson.progression, lesson.chords.join(' → '));
      assert.ok(lesson.sections.every(section => section.body && section.heading));
      continue;
    }
    assert.ok(lesson.songs.length >= 3, `每课至少包含 3 首经典应用歌曲: ${lesson.id}`);
    for (const song of lesson.songs) {
      assert.ok(song.title && song.artist && song.progression && song.tip, `歌曲字段完整: ${lesson.id}`);
    }
  }
});
