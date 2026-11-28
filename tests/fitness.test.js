import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANATOMY_CHAPTERS, ANATOMY_LESSONS, ANATOMY_STAGES } from '../src/fitness/anatomy-courses.js';
import {
  FITNESS_MODULES,
  ANATOMICAL_MUSCLES,
  EXERCISE_LIBRARY,
  PRESET_ROUTINES,
  FITNESS_RANKS,
  FITNESS_ACHIEVEMENTS
} from '../src/fitness/fitness-data.js';

test('互动课程的 20 节课分别归入四章，且不会占用原课程进度', async () => {
  const { FITNESS_LESSONS } = await import('../src/fitness/fitness-courses.js');
  const originalIds = new Set([...FITNESS_LESSONS, ...FITNESS_MODULES].map(lesson => lesson.id));
  assert.equal(ANATOMY_LESSONS.length, 20);
  assert.equal(new Set(ANATOMY_LESSONS.map(lesson => lesson.id)).size, 20);
  assert.equal(ANATOMY_STAGES.length, 4);
  for (const chapter of ANATOMY_CHAPTERS) {
    assert.equal(chapter.lessonIds.length, 5);
    for (const id of chapter.lessonIds) {
      const lesson = ANATOMY_LESSONS.find(item => item.id === id);
      assert.equal(lesson?.stage, chapter.stage);
      assert.ok(!originalIds.has(id));
      assert.ok(lesson.points.length && lesson.sources.length && lesson.quiz.options[lesson.quiz.answer]);
      const { title, situation, steps, challenge, solution } = lesson.example;
      assert.ok(title && situation && steps.length >= 3 && challenge && solution);
    }
  }
});

test('健身模块：完整 6 模块课程结构（结构→刺激→原料→输出→整合）与 24 讲深度系统课', () => {
  assert.equal(FITNESS_MODULES.length, 6, '应包含模块 0 到模块 5 共 6 个科学单元');

  const moduleIds = FITNESS_MODULES.map(m => m.id);
  assert.deepEqual(moduleIds, ['mod_0', 'mod_1', 'mod_2', 'mod_3', 'mod_4', 'mod_5']);

  let totalLessons = 0;
  // 验证每个模块都具备费曼任务、阅读文献、自测题目以及多篇精研小课
  for (const mod of FITNESS_MODULES) {
    assert.ok(mod.title, `${mod.id} 必须有标题`);
    assert.ok(mod.feynmanTask && mod.feynmanTask.length > 10, `${mod.id} 必须有明确的费曼任务`);
    assert.ok(mod.quiz && mod.quiz.options.length >= 3, `${mod.id} 必须包含测试题`);
    assert.ok(typeof mod.quiz.answer === 'number', `${mod.id} 测验必须有正确答案索引`);
    assert.ok(Array.isArray(mod.lessons) && mod.lessons.length >= 3, `${mod.id} 必须包含至少 3 节精细小课`);
    totalLessons += mod.lessons.length;

    for (const les of mod.lessons) {
      assert.ok(les.id && les.title && les.tag && les.kicker && les.text, `小课 ${les.id} 结构必须完整`);
      assert.ok(les.kicker && les.kicker.length > 5, `小课 ${les.id} 必须包含循证提炼短评`);
    }
  }

  assert.ok(totalLessons >= 24, '全 6 模块必须包含至少 24 节循证深度课程');

  // 验证模块 5 整合因果图与一周日程
  const mod5 = FITNESS_MODULES.find(m => m.id === 'mod_5');
  assert.ok(mod5.causalFlow && mod5.causalFlow.length >= 4, '模块 5 必须包含全维因果回路');
  assert.ok(mod5.weeklyTemplate && mod5.weeklyTemplate.length === 7, '模块 5 必须包含完整周一至周日执行模板');
});

test('健身模块：3D 肌肉解剖数据库、代偿机制与深层核心四件套', () => {
  assert.ok(ANATOMICAL_MUSCLES.length >= 20, '解剖数据库应包含全身主要与深层肌群（>=20块）');

  const muscleIds = ANATOMICAL_MUSCLES.map(m => m.id);
  // 必须包含深层核心四件套
  assert.ok(muscleIds.includes('transversus_abdominis'), '必须包含腹横肌');
  assert.ok(muscleIds.includes('pelvic_floor'), '必须包含盆底肌群');
  assert.ok(muscleIds.includes('diaphragm'), '必须包含膈肌');
  assert.ok(muscleIds.includes('multifidus'), '必须包含多裂肌');
  // 必须包含髂腰肌、前锯肌、胸小肌、内收肌群等易代偿失衡肌肉
  assert.ok(muscleIds.includes('iliopsoas'), '必须包含髂腰肌');
  assert.ok(muscleIds.includes('serratus_anterior'), '必须包含前锯肌');
  assert.ok(muscleIds.includes('pectoralis_minor'), '必须包含胸小肌');
  assert.ok(muscleIds.includes('piriformis'), '必须包含梨状肌');

  // 验证肌群解剖起止点、功能、体态代偿警告与拉伸建议
  for (const muscle of ANATOMICAL_MUSCLES) {
    assert.ok(muscle.origin && muscle.insertion, `${muscle.name} 必须有起止点`);
    assert.ok(muscle.function, `${muscle.name} 必须有生物力学功能`);
    assert.ok(muscle.dysfunction || muscle.compensation, `${muscle.name} 必须有体态代偿/功能障碍提示`);
  }

  // 验证盆底肌群与性能力/静脉闭合的结构意义
  const pelvic = ANATOMICAL_MUSCLES.find(m => m.id === 'pelvic_floor');
  assert.ok(pelvic.sexualRelevance && pelvic.sexualRelevance.includes('IIEF-5'), '盆底肌必须包含性能力临床循证依据');
});

test('健身模块：动作库、三分化（PPL）与拉伸恢复套组完整性', () => {
  assert.ok(EXERCISE_LIBRARY.length >= 25, '动作库应包含丰富自重、核心与拉伸动作（>=25个）');

  const stretches = EXERCISE_LIBRARY.filter(e => e.category === 'stretch');
  assert.ok(stretches.length >= 6, '必须包含至少 6 个深度筋膜拉伸动作（青蛙趴、鸽子式、沙发拉伸等）');

  for (const ex of EXERCISE_LIBRARY) {
    assert.ok(ex.id && ex.name, '动作必须有 id 和名称');
    assert.ok(ex.defaultSec > 0, `${ex.name} 默认秒数必须大于 0`);
    assert.ok(ex.targetMuscleId, `${ex.name} 必须关联目标肌肉`);
  }

  assert.ok(PRESET_ROUTINES.length >= 7, '必须包含经典三分化 PPL、热身、深度拉伸及深层核心方案');

  // 验证三分化 PPL 涵盖 Push, Pull, Legs/Pelvic Core
  const pplRoutines = PRESET_ROUTINES.filter(r => r.category === 'ppl');
  assert.equal(pplRoutines.length, 3, '三分化应包含 A(推)、B(拉)、C(下肢与盆底) 三大方案');

  for (const routine of PRESET_ROUTINES) {
    assert.ok(routine.exercises && routine.exercises.length > 0, `${routine.name} 必须有动作流`);
    assert.ok(routine.durationTotalSec > 0, `${routine.name} 必须计算出总时长秒数`);
  }
});

test('健身模块：段位晋阶与成就勋章系统', () => {
  assert.equal(FITNESS_RANKS.length, 4, '应包含 4 个段位梯队');
  assert.equal(FITNESS_RANKS[0].level, 1);
  assert.equal(FITNESS_RANKS[3].level, 4);

  assert.ok(FITNESS_ACHIEVEMENTS.length >= 5, '必须包含成就勋章');
  for (const ach of FITNESS_ACHIEVEMENTS) {
    assert.ok(ach.id && ach.name && ach.exp > 0, '成就必须包含经验值激励');
  }
});

test('分级课程具有稳定独立 ID、完整练习与有效自测', async () => {
  const { FITNESS_CHAPTERS, FITNESS_LESSONS, FITNESS_STAGES } = await import('../src/fitness/fitness-courses.js');
  const ids = FITNESS_LESSONS.map(lesson => lesson.id);
  assert.equal(ids.length, 51);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every(id => !FITNESS_MODULES.some(module => module.id === id)), '旧专题完成记录不能直接完成新课程');
  for (const stage of FITNESS_STAGES) {
    assert.equal(FITNESS_CHAPTERS.filter(chapter => chapter.stage === stage.id).length, 3);
  }
  for (const chapter of FITNESS_CHAPTERS) {
    assert.ok(chapter.lessonIds.length > 0);
    for (const id of chapter.lessonIds) {
      assert.equal(FITNESS_LESSONS.find(lesson => lesson.id === id)?.stage, chapter.stage);
    }
  }
  for (const lesson of FITNESS_LESSONS) {
    assert.ok(lesson.practice && lesson.criteria && lesson.mistake && lesson.detail);
    assert.ok(lesson.quiz.answer >= 0 && lesson.quiz.answer < lesson.quiz.options.length);
  }
});

test('第一章骨骼与肌肉重构课程：5 个模块 · 20 课 · 完整实操与交互实验绑定', async () => {
  const { CHAPTER1_MODULES, CHAPTER1_LESSONS } = await import('../src/fitness/anatomy-chapter1-courses.js');
  assert.equal(CHAPTER1_MODULES.length, 5);
  assert.equal(CHAPTER1_LESSONS.length, 20);
  const ids = CHAPTER1_LESSONS.map(l => l.id);
  assert.equal(new Set(ids).size, 20);
  for (const mod of CHAPTER1_MODULES) {
    const modLessons = CHAPTER1_LESSONS.filter(l => l.moduleId === mod.id);
    assert.equal(modLessons.length, 4, `${mod.id} 必须恰好包含 4 课`);
  }
  for (const lesson of CHAPTER1_LESSONS) {
    assert.ok(lesson.hook && lesson.practice30s);
    assert.ok(Array.isArray(lesson.sections) && lesson.sections.length >= 2);
    assert.equal(lesson.takeaways.length, 3);
    assert.ok(lesson.quiz && lesson.quiz.answer >= 0 && lesson.quiz.answer < lesson.quiz.options.length);
  }
});

test('第二章肌肉群与动作课程：6 组 · 24 课 · 完整拆解与自测校验', async () => {
  const { CHAPTER2_GROUPS, CHAPTER2_LESSONS } = await import('../src/fitness/anatomy-chapter2-courses.js');
  assert.equal(CHAPTER2_GROUPS.length, 6);
  assert.equal(CHAPTER2_LESSONS.length, 24);
  const ids = CHAPTER2_LESSONS.map(l => l.id);
  assert.equal(new Set(ids).size, 24);
  for (const grp of CHAPTER2_GROUPS) {
    const grpLessons = CHAPTER2_LESSONS.filter(l => l.moduleId === grp.id);
    assert.ok(grpLessons.length >= 3, `${grp.id} 必须包含至少 3 课`);
  }
  for (const lesson of CHAPTER2_LESSONS) {
    assert.ok(lesson.hook && lesson.practice30s);
    assert.ok(Array.isArray(lesson.sections) && lesson.sections.length >= 1);
    assert.equal(lesson.takeaways.length, 3);
    assert.ok(lesson.quiz && lesson.quiz.answer >= 0 && lesson.quiz.answer < lesson.quiz.options.length);
  }
});
