import test from 'node:test';
import assert from 'node:assert/strict';
import { PERFUMERY_LESSONS, PERFUMERY_STAGES } from '../src/perfumery/perfumery-courses.js';
import { buildScenes } from '../src/study-scenes.js';
import {
  RAW_INGREDIENTS,
  ICONIC_PERFUMES,
  CREATIVE_BRIEFS,
  PERFUMER_RANKS,
  ACHIEVEMENTS,
  getPerfumerRank,
  getLiquidBlendColor,
  matchFormula,
  analyzeScentProfile,
  generatePoeticReview,
} from '../src/perfumery/perfumery-data.js';

test('香味实验室：原料档案结构完整', () => {
  assert.ok(RAW_INGREDIENTS.length >= 20, '原料库数量充实');
  const ids = new Set();
  for (const ing of RAW_INGREDIENTS) {
    assert.ok(ing.id, '原料必须有 id');
    assert.ok(!ids.has(ing.id), `原料 id 不能重复: ${ing.id}`);
    ids.add(ing.id);
    assert.ok(ing.name, '原料必须有中文名');
    assert.ok(['top', 'heart', 'base'].includes(ing.tier), '原料必须归属前中后调');
  }
});

test('香味实验室：名香反编译库原料与配比有效', () => {
  const ingIds = new Set(RAW_INGREDIENTS.map(i => i.id));
  assert.ok(ICONIC_PERFUMES.length >= 5, '名香库至少有5款经典');

  const loewe = ICONIC_PERFUMES.find(p => p.id === 'loewe_001_man');
  assert.ok(loewe, '必须包含罗意威事后清晨');

  for (const p of ICONIC_PERFUMES) {
    assert.ok(p.name && p.house && p.perfumer, '名香基础信息健全');
    assert.ok(p.formula && Object.keys(p.formula).length > 0, '名香配方不为空');
    for (const ingId of Object.keys(p.formula)) {
      assert.ok(ingIds.has(ingId), `名香配方中的原料「${ingId}」必须存在于原料库中`);
    }
  }
});

test('香味实验室：智能反编译匹配算法能精准识别罗意威事后清晨', () => {
  const loewe = ICONIC_PERFUMES.find(p => p.id === 'loewe_001_man');
  const matches = matchFormula(loewe.formula);

  assert.ok(matches.length > 0, '必须返回匹配结果');
  const topMatch = matches[0];
  assert.equal(topMatch.perfume.id, 'loewe_001_man', '输入事后清晨配方，最佳匹配必须是事后清晨');
  assert.ok(topMatch.score >= 95, `输入原版配方契合度应该极高，当前: ${topMatch.score}`);
});

test('香味实验室：香调轮廓分析正确计算前中后调分布', () => {
  const sample = { bergamot: 20, cedarwood: 30, white_musk: 50 };
  const profile = analyzeScentProfile(sample);

  assert.equal(profile.pyramidStatus.top, 20);
  assert.equal(profile.pyramidStatus.heart, 30);
  assert.equal(profile.pyramidStatus.base, 50);
  assert.ok(profile.summary.includes('木质') || profile.summary.includes('麝香'));
});

test('香水课程保留进度 ID，史料入课，分镜和练习配方有效', () => {
  const ids = new Set(PERFUMERY_LESSONS.map(lesson => lesson.id));
  assert.equal(ids.size, PERFUMERY_LESSONS.length);
  for (let i = 1; i <= 6; i++) assert.ok(ids.has(`l${i}`));
  assert.equal(PERFUMERY_STAGES.length, 4);
  const materials = new Set(RAW_INGREDIENTS.map(item => item.id));
  for (const lesson of PERFUMERY_LESSONS) {
    assert.ok(lesson.practice && lesson.criteria);
    assert.ok(lesson.quiz.options[lesson.quiz.answer]);
    if (lesson.id.startsWith('history_')) assert.ok(lesson.sources.length > 0);
    assert.ok(Object.keys(lesson.formula ?? {}).every(id => materials.has(id)));
    const scenes = buildScenes(lesson);
    assert.ok(scenes.length >= 4 && scenes.every(scene => scene.text && scene.frames > 0));
  }
});

test('香味实验室：创作灵感命题挑战与判定有效', () => {
  assert.ok(CREATIVE_BRIEFS.length >= 4, '至少提供 4 个沙龙创作灵感命题');
  for (const brief of CREATIVE_BRIEFS) {
    assert.ok(brief.id && brief.title && brief.vibe && brief.defaultTemplate);
    const profile = analyzeScentProfile(brief.defaultTemplate);
    const pass = brief.checkPass(brief.defaultTemplate, profile);
    assert.ok(pass, `命题「${brief.title}」的默认模板配方应该能通过判定`);
  }
});

test('香味实验室：调香师段位与成就勋章系统运作正确', () => {
  assert.ok(PERFUMER_RANKS.length >= 4, '至少有 4 个调香师段位');
  assert.ok(ACHIEVEMENTS.length >= 5, '至少有 5 项调香师成就勋章');

  const rank1 = getPerfumerRank(0);
  assert.equal(rank1.level, 1);
  assert.equal(rank1.title, '调香学徒');

  const rank3 = getPerfumerRank(450);
  assert.equal(rank3.level, 3);
  assert.equal(rank3.title, '驻室调香师');

  const blendColor = getLiquidBlendColor({ bergamot: 20, cedarwood: 30 });
  assert.ok(blendColor.startsWith('rgba('));

  const review = generatePoeticReview({ bergamot: 20, cedarwood: 30 }, analyzeScentProfile({ bergamot: 20, cedarwood: 30 }));
  assert.ok(review.mood && review.pyramidDesc);
});
